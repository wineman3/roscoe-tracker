import { DateTime } from "luxon";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types";

/** Wrapped years end, and the Jan 1 job runs (05:05 UTC = 12:05am EST), at midnight Eastern. */
export const WRAPPED_TZ = "America/New_York";

export interface WrappedPerson {
  id: string;
  name: string;
  color: string | null;
  walks: number;
  miles: number;
  longestWalk: number;
}

export interface WrappedStats {
  year: number;
  people: WrappedPerson[];
  /** Roscoe's view: walks shared by both people (same session_id) count once. */
  roscoe: { walks: number; miles: number; daysWalked: number; allTimeMiles: number };
  together: { walks: number; miles: number };
  /** Index 0 = January. */
  months: { miles: number; walks: number }[];
  /** Index 0 = Monday. */
  weekdays: number[];
  /** Index 0 = midnight, Eastern time. */
  hours: number[];
  topDay: { date: string; miles: number } | null;
  streak: { days: number; start: string; end: string } | null;
  bestWeek: { start: string; miles: number } | null;
  longestWalk: { miles: number; date: string; by: string[] } | null;
  /** label: short text for the sticker, e.g. "100" or "10/wk". */
  badges: { who: string; name: string; label: string; description: string; earnedAt: string }[];
  milestones: {
    passed: { city: string; state: string; miles: number }[];
    next: { city: string; state: string; miles: number; remaining: number } | null;
  };
}

type Client = SupabaseClient<Database>;
type WalkRow = Pick<Database["public"]["Tables"]["walks"]["Row"], "id" | "user_id" | "miles" | "session_id" | "walked_at">;

function badgeLabel(type: string | undefined, value: number) {
  if (type === "total_miles") return value < 1 ? "1st" : String(value);
  if (type === "weekly_miles") return `${value}/wk`;
  if (type === "monthly_miles") return `${value}/mo`;
  if (type === "streak_days") return `${value}d`;
  return "★";
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const sumMiles = (list: { miles: number }[]) => list.reduce((s, w) => s + Number(w.miles), 0);

export async function fetchAll<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await page(from, from + 999);
    if (error) throw error;
    out.push(...(data ?? []));
    if (!data || data.length < 1000) return out;
  }
}

/** Matches the combined_miles view: one walk per session (max miles), plus every solo walk. */
function dedupeSessions(walks: WalkRow[]) {
  const bySession = new Map<string, WalkRow & { people: Set<string> }>();
  for (const w of walks) {
    const key = w.session_id ?? w.id;
    const prev = bySession.get(key);
    if (!prev) bySession.set(key, { ...w, miles: Number(w.miles), people: new Set([w.user_id]) });
    else {
      prev.people.add(w.user_id);
      prev.miles = Math.max(prev.miles, Number(w.miles));
    }
  }
  return [...bySession.values()];
}

/**
 * Computes a year's Wrapped from every walk, badge and milestone.
 * Needs a service-role client: it reads all users' data.
 */
export async function computeWrapped(sb: Client, year: number): Promise<WrappedStats> {
  const [profiles, walks, badges, milestones] = await Promise.all([
    fetchAll((a, b) => sb.from("profiles").select("id, display_name, avatar_color").range(a, b)),
    fetchAll<WalkRow>((a, b) => sb.from("walks").select("id, user_id, miles, session_id, walked_at").range(a, b)),
    fetchAll((a, b) =>
      sb
        .from("user_badges")
        .select("user_id, earned_at, badge_definitions(name, description, threshold_type, threshold_value)")
        .range(a, b)
    ),
    fetchAll((a, b) =>
      sb.from("destination_milestones").select("to_city, state, cumulative_miles").order("order_index").range(a, b)
    ),
  ]);

  const nameOf = new Map(profiles.map((p) => [p.id, p.display_name]));
  const local = (iso: string | null) => DateTime.fromISO(iso ?? "", { zone: "utc" }).setZone(WRAPPED_TZ);
  const inYear = (iso: string | null) => local(iso).year === year;

  const yearWalks = walks.filter((w) => inYear(w.walked_at));
  const roscoe = dedupeSessions(walks);
  const roscoeYear = roscoe.filter((w) => inYear(w.walked_at));
  const milesBefore = sumMiles(roscoe.filter((w) => local(w.walked_at).year < year));
  const yearMiles = sumMiles(roscoeYear);

  const people = profiles.map((p) => {
    const mine = yearWalks.filter((w) => w.user_id === p.id);
    return {
      id: p.id,
      name: p.display_name,
      color: p.avatar_color,
      walks: mine.length,
      miles: round1(sumMiles(mine)),
      longestWalk: round1(Math.max(0, ...mine.map((w) => Number(w.miles)))),
    };
  });

  const months = Array.from({ length: 12 }, () => ({ miles: 0, walks: 0 }));
  const weekdays = Array(7).fill(0) as number[];
  const hours = Array(24).fill(0) as number[];
  const days = new Map<string, number>();
  const weeks = new Map<string, number>();
  for (const w of roscoeYear) {
    const d = local(w.walked_at);
    months[d.month - 1].miles += w.miles;
    months[d.month - 1].walks++;
    weekdays[d.weekday - 1]++;
    hours[d.hour]++;
    const day = d.toISODate()!;
    days.set(day, (days.get(day) ?? 0) + w.miles);
    const week = d.startOf("week").toISODate()!;
    weeks.set(week, (weeks.get(week) ?? 0) + w.miles);
  }

  let streak: WrappedStats["streak"] = null;
  let run: { days: number; start: string; end: string } | null = null;
  for (const day of [...days.keys()].sort()) {
    const yesterday = DateTime.fromISO(day).minus({ days: 1 }).toISODate();
    run =
      run !== null && run.end === yesterday
        ? { days: run.days + 1, start: run.start, end: day }
        : { days: 1, start: day, end: day };
    if (streak === null || run.days > streak.days) streak = { days: run.days, start: run.start, end: run.end };
  }

  const top = <K>(m: Map<K, number>) => [...m.entries()].sort((a, b) => b[1] - a[1])[0];
  const topDay = top(days);
  const bestWeek = top(weeks);
  const longest = [...roscoeYear].sort((a, b) => b.miles - a.miles)[0];
  const together = roscoeYear.filter((w) => w.people.size > 1);

  const totalAfter = milesBefore + yearMiles;
  const next = milestones.find((m) => Number(m.cumulative_miles) > totalAfter);

  return {
    year,
    people,
    roscoe: {
      walks: roscoeYear.length,
      miles: round1(yearMiles),
      daysWalked: days.size,
      allTimeMiles: round1(totalAfter),
    },
    together: { walks: together.length, miles: round1(sumMiles(together)) },
    months: months.map((m) => ({ miles: round1(m.miles), walks: m.walks })),
    weekdays,
    hours,
    topDay: topDay ? { date: topDay[0], miles: round1(topDay[1]) } : null,
    streak,
    bestWeek: bestWeek ? { start: bestWeek[0], miles: round1(bestWeek[1]) } : null,
    longestWalk: longest
      ? {
          miles: round1(longest.miles),
          date: local(longest.walked_at).toISODate()!,
          by: [...longest.people].map((id) => nameOf.get(id) ?? "Someone"),
        }
      : null,
    badges: badges
      .filter((b) => b.earned_at && inYear(b.earned_at))
      .map((b) => {
        const def = b.badge_definitions as
          | { name: string; description: string; threshold_type: string; threshold_value: number }
          | null;
        return {
          who: nameOf.get(b.user_id) ?? "Someone",
          name: def?.name ?? "Badge",
          label: badgeLabel(def?.threshold_type, Number(def?.threshold_value ?? 0)),
          description: def?.description ?? "",
          earnedAt: local(b.earned_at).toISODate()!,
        };
      }),
    milestones: {
      passed: milestones
        .filter((m) => Number(m.cumulative_miles) > milesBefore && Number(m.cumulative_miles) <= totalAfter)
        .map((m) => ({ city: m.to_city, state: m.state, miles: Number(m.cumulative_miles) })),
      next: next
        ? {
            city: next.to_city,
            state: next.state,
            miles: Number(next.cumulative_miles),
            remaining: round1(Number(next.cumulative_miles) - totalAfter),
          }
        : null,
    },
  };
}
