import { DateTime } from "luxon";

/** A calendar year, or every walk ever. */
export type YearFilter = number | "all";

/**
 * Years roll over at midnight in the viewer's own time zone, matching the
 * calendar and Insights, which also group walks by local date.
 */
export const YEAR_TZ = "local";

export function currentYear() {
  return DateTime.now().setZone(YEAR_TZ).year;
}

/** ISO bounds [start, end) for a year, or null for all time. */
export function yearRange(year: YearFilter): { start: string; end: string } | null {
  if (year === "all") return null;
  const start = DateTime.fromObject({ year, month: 1, day: 1 }, { zone: YEAR_TZ });
  return { start: start.toUTC().toISO()!, end: start.plus({ years: 1 }).toUTC().toISO()! };
}

export function inYear(walkedAt: string | null, year: YearFilter) {
  if (year === "all") return true;
  if (!walkedAt) return false;
  return DateTime.fromISO(walkedAt, { zone: "utc" }).setZone(YEAR_TZ).year === year;
}

export function parseYear(raw: string | null): YearFilter {
  if (raw === "all") return "all";
  const n = Number(raw);
  return Number.isInteger(n) && n > 2000 && n < 3000 ? n : currentYear();
}

export function yearLabel(year: YearFilter) {
  return year === "all" ? "All time" : String(year);
}
