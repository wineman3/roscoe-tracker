"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { WrappedStats } from "@/lib/wrapped/compute";
import s from "./wrapped.module.css";
import { IntroSlide, MilesSlide, RangeSlide, StreakSlide, TugSlide } from "./slides-a";
import { BadgesSlide, ClockSlide, MonthsSlide, SummarySlide, TogetherSlide } from "./slides-b";
import { markWrappedSeen } from "@/lib/wrapped/seen";

/**
 * Slides are laid out in a frame at least this tall, then scaled down to fit.
 * Safari's toolbars leave ~630px on an iPhone (the home-screen app gets
 * ~850), and the slides' fixed-pixel art overlaps or clips below this.
 */
const DESIGN_HEIGHT = 760;

/** Full-screen, tap-to-advance story. Slides with nothing to show are skipped. */
export function WrappedStory({ stats, preview = false, startAt = 0 }: { stats: WrappedStats; preview?: boolean; startAt?: number }) {
  const router = useRouter();
  const [index, setIndex] = useState(startAt);

  const slides = useMemo(() => {
    const p = { stats };
    const hasPair = stats.people.length >= 2;
    return [
      { key: "intro", el: (next: () => void) => <IntroSlide {...p} onNext={next} /> },
      { key: "miles", el: () => <MilesSlide {...p} /> },
      { key: "range", el: () => <RangeSlide {...p} /> },
      hasPair && { key: "tug", el: () => <TugSlide {...p} /> },
      stats.streak && stats.streak.days >= 3 && { key: "streak", el: () => <StreakSlide {...p} /> },
      { key: "months", el: () => <MonthsSlide {...p} /> },
      { key: "clock", el: () => <ClockSlide {...p} /> },
      hasPair && stats.together.walks > 0 && { key: "together", el: () => <TogetherSlide {...p} /> },
      stats.badges.length > 0 && { key: "badges", el: () => <BadgesSlide {...p} /> },
      { key: "summary", el: (_: () => void, replay: () => void) => <SummarySlide {...p} onReplay={replay} /> },
    ].filter(Boolean) as { key: string; el: (next: () => void, replay: () => void) => React.ReactNode }[];
  }, [stats]);

  const last = slides.length - 1;
  if (index > last) setIndex(last);
  const next = useCallback(() => setIndex((i) => Math.min(i + 1, last)), [last]);
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);
  const replay = useCallback(() => setIndex(0), []);
  const close = useCallback(() => router.push("/"), [router]);

  // Opening it once counts as seen: from now on only the navbar button shows.
  useEffect(() => {
    if (!preview) markWrappedSeen(stats.year);
  }, [preview, stats.year]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, close]);

  const inverted = slides[index].key === "badges";

  // Fit: measure the visible area, lay out at >= DESIGN_HEIGHT, scale to fit.
  const phoneRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ w: number; h: number; k: number } | null>(null);
  useLayoutEffect(() => {
    const el = phoneRef.current;
    if (!el) return;
    const measure = () => {
      const k = Math.min(1, el.clientHeight / DESIGN_HEIGHT);
      setFit({ w: el.clientWidth / k, h: el.clientHeight / k, k });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Below the slide, Safari shows the stage until its toolbar: paint it the
  // slide's own color so it reads as one screen, not a black band.
  const frameRef = useRef<HTMLDivElement>(null);
  const [slideBg, setSlideBg] = useState<string>();
  useLayoutEffect(() => {
    const slide = frameRef.current?.querySelector(`.${s.slide}`);
    if (slide) setSlideBg(getComputedStyle(slide).backgroundColor);
  }, [index]);

  return (
    <div
      className={s.stage}
      role="dialog"
      aria-label={`Roscoe Wrapped ${stats.year}`}
      style={slideBg ? ({ "--slide-bg": slideBg } as React.CSSProperties) : undefined}
    >
      <div ref={phoneRef} className={`${s.phone} ${inverted ? s.inverted : ""}`}>
      <div
        ref={frameRef}
        className={s.frame}
        style={
          fit
            ? ({ width: fit.w, height: fit.h, transform: `scale(${fit.k})`, "--frame-h": `${fit.h}px` } as React.CSSProperties)
            : undefined
        }
      >
        <div key={slides[index].key}>{slides[index].el(next, replay)}</div>

        {index > 0 && <button type="button" className={s.tapPrev} onClick={prev} aria-label="Previous slide" />}
        {index < last && <button type="button" className={s.tapNext} onClick={next} aria-label="Next slide" />}

        <div className={s.bars} aria-hidden="true">
          {slides.map((sl, i) => (
            <div key={sl.key} className={`${s.bar} ${i <= index ? s.barOn : ""}`} />
          ))}
        </div>
        <button type="button" className={s.close} onClick={close} aria-label="Close Wrapped">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M5 5 L19 19 M19 5 L5 19" stroke="#000" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        </button>
        {preview && (
          <div style={{ position: "absolute", left: 14, top: 28, zIndex: 4, background: "#000", color: "#fff", fontSize: 11, fontWeight: 700, padding: "4px 8px", borderRadius: 4 }}>
            PREVIEW · live numbers
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
