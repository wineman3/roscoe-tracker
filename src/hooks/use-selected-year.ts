"use client";

import { useCallback, useEffect, useState } from "react";
import { DateTime } from "luxon";
import { supabase } from "@/lib/supabase/client";
import { currentYear, parseYear, YEAR_TZ, type YearFilter } from "@/lib/year";

/**
 * The year the page is showing, kept in the URL (?year=2026 or ?year=all) so
 * it survives reloads and carries between pages. No param means this year.
 */
export function useSelectedYear() {
  const [year, setYearState] = useState<YearFilter>(currentYear);
  const [years, setYears] = useState<number[]>(() => [currentYear()]);

  useEffect(() => {
    setYearState(parseYear(new URLSearchParams(window.location.search).get("year")));
  }, []);

  // Offer every year from the first walk through this one, newest first.
  useEffect(() => {
    supabase
      .from("walks")
      .select("walked_at")
      .order("walked_at", { ascending: true })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        const now = currentYear();
        const first = data?.walked_at
          ? DateTime.fromISO(data.walked_at, { zone: "utc" }).setZone(YEAR_TZ).year
          : now;
        const list: number[] = [];
        for (let y = now; y >= Math.min(first, now); y--) list.push(y);
        setYears(list);
      });
  }, []);

  const setYear = useCallback((next: YearFilter) => {
    setYearState(next);
    const url = new URL(window.location.href);
    if (next === currentYear()) url.searchParams.delete("year");
    else url.searchParams.set("year", String(next));
    window.history.replaceState(null, "", url);
  }, []);

  return { year, years, setYear };
}
