"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { hasSeenWrapped } from "@/lib/wrapped/seen";

/**
 * Navbar button for the latest published Wrapped. On a visitor's first visit
 * after it's published, it sends them straight into the full-screen story;
 * after that (cookie set by the story) only this button shows.
 */
export function WrappedButton({ takeover = false }: { takeover?: boolean }) {
  const router = useRouter();
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    supabase
      .from("wrapped")
      .select("year")
      .order("year", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled || !data) return;
        setYear(data.year);
        if (takeover && !hasSeenWrapped(data.year)) router.push("/wrapped");
      });
    return () => {
      cancelled = true;
    };
  }, [takeover, router]);

  if (!year) return null;

  return (
    <Link
      href={`/wrapped?year=${year}`}
      className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-base border-2 border-black bg-[#ffd23f] px-2.5 text-sm font-heading text-text shadow-[3px_3px_0_0_#000] transition-all duration-75 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0_0_#000]"
      aria-label={`Roscoe Wrapped ${year}`}
    >
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path d="M3 9h18v12H3z M2 6h20v3H2z M12 6v15" fill="none" stroke="#000" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M12 6 C9 1 5 3 8 6 M12 6 C15 1 19 3 16 6" fill="none" stroke="#000" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span className="hidden sm:inline">Wrapped</span> &apos;{String(year).slice(-2)}
    </Link>
  );
}
