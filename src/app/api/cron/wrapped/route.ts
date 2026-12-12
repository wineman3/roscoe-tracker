import { NextRequest, NextResponse } from "next/server";
import { DateTime } from "luxon";
import { createServiceClient } from "@/lib/supabase/service";
import { computeWrapped, WRAPPED_TZ } from "@/lib/wrapped/compute";
import { sendEmail, wrappedEmail } from "@/lib/wrapped/email";
import type { Json } from "@/lib/types/database";

export const dynamic = "force-dynamic";

/**
 * Runs from Vercel Cron on Jan 1 (see vercel.json). Computes the year that
 * just ended, saves it to `wrapped`, then emails every user once.
 *
 * Safe to re-run: an existing year is not recomputed unless ?recompute=1,
 * and anyone already in `wrapped_emails` is skipped.
 * Manual run: curl -H "Authorization: Bearer $CRON_SECRET" <app>/api/cron/wrapped?year=2026
 * Add &dry=1 to compute and return the stats without saving or emailing.
 * Add &testTo=you@example.com&name=Keaton to send one test email only.
 */
export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const params = req.nextUrl.searchParams;
  const year = Number(params.get("year")) || DateTime.now().setZone(WRAPPED_TZ).year - 1;
  const sb = createServiceClient();

  if (params.get("dry") === "1") {
    return NextResponse.json({ dryRun: true, stats: await computeWrapped(sb, year) });
  }

  // Test send: one email to the given address. Saves nothing and logs nothing,
  // so the real Jan 1 run still emails everyone.
  const testTo = params.get("testTo");
  if (testTo) {
    const stats = await computeWrapped(sb, year);
    const appUrl = process.env.APP_URL ?? "https://roscoe-tracker.keatonwineman.com";
    await sendEmail(testTo, wrappedEmail(stats, params.get("name") ?? "there", appUrl));
    return NextResponse.json({ test: true, sentTo: testTo });
  }

  const { data: existing } = await sb.from("wrapped").select("stats").eq("year", year).maybeSingle();
  let stats = existing?.stats as unknown as Awaited<ReturnType<typeof computeWrapped>> | undefined;
  if (!stats || params.get("recompute") === "1") {
    stats = await computeWrapped(sb, year);
    const { error } = await sb
      .from("wrapped")
      .upsert({ year, stats: stats as unknown as Json, computed_at: new Date().toISOString() });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const appUrl = process.env.APP_URL ?? "https://roscoe-tracker.keatonwineman.com";
  const { data: sent } = await sb.from("wrapped_emails").select("user_id").eq("year", year);
  const alreadySent = new Set((sent ?? []).map((r) => r.user_id));
  const { data: users, error: usersError } = await sb.auth.admin.listUsers();
  if (usersError) return NextResponse.json({ error: usersError.message }, { status: 500 });

  const results: { user: string; status: string }[] = [];
  for (const u of users.users) {
    const person = stats.people.find((p) => p.id === u.id);
    if (!u.email || !person) continue;
    if (alreadySent.has(u.id)) {
      results.push({ user: person.name, status: "already sent" });
      continue;
    }
    try {
      await sendEmail(u.email, wrappedEmail(stats, person.name, appUrl));
      await sb.from("wrapped_emails").insert({ year, user_id: u.id });
      results.push({ user: person.name, status: "sent" });
    } catch (e) {
      results.push({ user: person.name, status: `failed: ${(e as Error).message}` });
    }
  }

  return NextResponse.json({ year, miles: stats.roscoe.miles, emails: results });
}
