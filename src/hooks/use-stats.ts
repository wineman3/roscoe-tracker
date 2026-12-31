"use client";

import { useState, useEffect, useCallback } from "react";
import { DateTime } from "luxon";
import { supabase } from "@/lib/supabase/client";
import { fetchAll } from "@/lib/wrapped/compute";
import { yearRange, YEAR_TZ, type YearFilter } from "@/lib/year";
import type { UserStats } from "@/lib/types";

type WalkRow = { id: string; user_id: string; miles: number; session_id: string | null; walked_at: string | null };

/**
 * Per-person stats and Roscoe's combined miles for one year (or all time).
 * Computed from walks rather than the user_stats view, which is all-time only.
 * allTimeMiles always covers every walk: the journey map never resets.
 */
export function useStats(year: YearFilter) {
  const [stats, setStats] = useState<UserStats[]>([]);
  const [combinedMiles, setCombinedMiles] = useState(0);
  const [allTimeMiles, setAllTimeMiles] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const range = yearRange(year);
    const [walks, profilesRes, allTimeRes] = await Promise.all([
      fetchAll<WalkRow>((a, b) => {
        let q = supabase.from("walks").select("id, user_id, miles, session_id, walked_at");
        if (range) q = q.gte("walked_at", range.start).lt("walked_at", range.end);
        return q.order("walked_at", { ascending: true }).range(a, b);
      }),
      supabase.from("profiles").select("id, display_name, avatar_color"),
      supabase.from("combined_miles").select("total").single(),
    ]);

    const now = DateTime.now().setZone(YEAR_TZ);
    const weekStart = now.startOf("week").toMillis();
    const monthStart = now.startOf("month").toMillis();

    const byUser = new Map<string, UserStats>(
      (profilesRes.data || []).map((p) => [
        p.id,
        {
          id: p.id,
          display_name: p.display_name ?? "Unknown",
          avatar_color: p.avatar_color ?? "#3B82F6",
          total_miles: 0,
          total_walks: 0,
          last_walk_date: null,
          week_miles: 0,
          month_miles: 0,
          longest_walk: 0,
        },
      ])
    );

    // Roscoe's miles: a walk taken together (same session_id) counts once, at its max.
    const sessions = new Map<string, number>();

    for (const w of walks) {
      const miles = Number(w.miles);
      const key = w.session_id ?? w.id;
      sessions.set(key, Math.max(sessions.get(key) ?? 0, miles));

      const s = byUser.get(w.user_id);
      if (!s) continue;
      s.total_miles += miles;
      s.total_walks += 1;
      s.longest_walk = Math.max(s.longest_walk, miles);
      if (w.walked_at) {
        s.last_walk_date = w.walked_at;
        const t = DateTime.fromISO(w.walked_at).toMillis();
        if (t >= weekStart) s.week_miles += miles;
        if (t >= monthStart) s.month_miles += miles;
      }
    }

    setStats([...byUser.values()]);
    setCombinedMiles([...sessions.values()].reduce((a, b) => a + b, 0));
    setAllTimeMiles(Number(allTimeRes.data?.total ?? 0));
    setLoading(false);
  }, [year]);

  useEffect(() => {
    load().catch((e) => console.error("Error loading stats:", e));

    const channel = supabase
      .channel(`stats-updates-${year}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "walks" }, () => {
        load().catch((e) => console.error("Error loading stats:", e));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [load, year]);

  return { stats, loading, combinedMiles, allTimeMiles, reload: load };
}
