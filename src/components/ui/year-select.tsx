"use client";

import type { YearFilter } from "@/lib/year";

interface YearSelectProps {
  year: YearFilter;
  years: number[];
  onChange: (year: YearFilter) => void;
}

export function YearSelect({ year, years, onChange }: YearSelectProps) {
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">Year</span>
      <select
        value={String(year)}
        onChange={(e) => onChange(e.target.value === "all" ? "all" : Number(e.target.value))}
        className="appearance-none cursor-pointer rounded-base border-2 border-border bg-blank pl-3 pr-8 py-1.5 font-heading text-sm text-text shadow-shadow focus:outline-none"
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
        <option value="all">All time</option>
      </select>
      <span className="pointer-events-none absolute right-2.5 text-xs text-text/70">▼</span>
    </label>
  );
}
