import { notFound } from "next/navigation";
import { DateTime } from "luxon";
import { Archivo_Black, Space_Grotesk } from "next/font/google";
import { createServiceClient } from "@/lib/supabase/service";
import { computeWrapped, WRAPPED_TZ, type WrappedStats } from "@/lib/wrapped/compute";
import { WrappedStory } from "@/components/wrapped/wrapped-story";

const displayFont = Archivo_Black({ weight: "400", subsets: ["latin"], variable: "--font-wrapped-display" });
const bodyFont = Space_Grotesk({ weight: ["500", "700"], subsets: ["latin"], variable: "--font-wrapped-body" });

export const dynamic = "force-dynamic";
export const metadata = { title: "Roscoe Wrapped" };

/**
 * /wrapped            → the latest published year (from the Jan 1 job)
 * /wrapped?year=2026  → a specific published year
 * /wrapped?preview=1  → live numbers for the current year, before it's published
 *                       (&slide=N opens slide N, for checking one slide)
 */
export default async function WrappedPage({ searchParams }: { searchParams: Promise<{ year?: string; preview?: string; slide?: string }> }) {
  const params = await searchParams;
  const sb = createServiceClient();
  const preview = params.preview === "1";
  let stats: WrappedStats | null = null;

  if (preview) {
    const year = Number(params.year) || DateTime.now().setZone(WRAPPED_TZ).year;
    stats = await computeWrapped(sb, year);
  } else {
    const query = sb.from("wrapped").select("stats");
    const { data } = params.year
      ? await query.eq("year", Number(params.year)).maybeSingle()
      : await query.order("year", { ascending: false }).limit(1).maybeSingle();
    stats = (data?.stats as unknown as WrappedStats) ?? null;
  }

  if (!stats || stats.roscoe.walks === 0) notFound();

  return (
    <div className={`${displayFont.variable} ${bodyFont.variable}`}>
      <WrappedStory stats={stats} preview={preview} startAt={preview ? Number(params.slide) || 0 : 0} />
    </div>
  );
}
