import { DateTime } from "luxon";
import s from "./wrapped.module.css";

export const C = {
  blue: "#88aaee",
  bg: "#dfe5f2",
  yellow: "#ffd23f",
  red: "#e63946",
  white: "#fff",
  black: "#000",
};

export const ROSCOE_IMG = "/icons/cartoon_roscoe.png";

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-07-26" → "July 26" */
export const longDate = (iso: string) => DateTime.fromISO(iso).toFormat("LLLL d");
/** "2026-07-26" → "Jul 26" */
export const shortDate = (iso: string) => DateTime.fromISO(iso).toFormat("LLL d");
/** 17 → "5 PM" */
export const hourLabel = (h: number) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? "AM" : "PM"}`;
export const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });

/** Roscoe, side view, mid-walk: legs swing, tail wags, body bobs. */
export function RoscoeWalker({ size = 140 }: { size?: number }) {
  const leg = (x: number, fill: string, alt: boolean) => (
    <g className={`${s.leg} ${alt ? s.legAlt : ""}`}>
      <rect x={x} y="54" width="11" height="30" rx="5" fill={fill} stroke="#000" strokeWidth="2.5" />
    </g>
  );
  return (
    <svg viewBox="0 0 140 100" width={size} height={(size * 100) / 140} aria-hidden="true">
      <g className={s.bob}>
        <path className={s.tail} d="M24 40 Q8 30 12 12" stroke="#111" strokeWidth="8" fill="none" strokeLinecap="round" />
        {leg(30, "#2b2b2b", true)}
        {leg(86, "#2b2b2b", false)}
        {leg(42, "#141414", false)}
        {leg(98, "#141414", true)}
        <rect x="20" y="30" width="90" height="36" rx="18" fill="#1a1a1a" stroke="#000" strokeWidth="3" />
        <path d="M94 40 L122 40 L106 64 Z" fill={C.red} stroke="#000" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="112" cy="30" r="18" fill="#1a1a1a" stroke="#000" strokeWidth="3" />
        <ellipse cx="126" cy="37" rx="10" ry="8" fill="#1a1a1a" stroke="#000" strokeWidth="3" />
        <path d="M100 14 Q90 22 96 40 Q104 30 104 16 Z" fill="#000" />
        <circle cx="117" cy="25" r="4" fill="#fff" />
        <circle cx="118.5" cy="25" r="2.2" fill="#000" />
        <circle cx="134" cy="34" r="4" fill="#000" />
        <path d="M124 44 Q125 54 131 52 Q132 47 129 44 Z" fill="#ff8fa3" stroke="#000" strokeWidth="2" />
      </g>
    </svg>
  );
}

export function Paw({ size = 20, fill = "#000", stroke, className, style }: {
  size?: number; fill?: string; stroke?: string; className?: string; style?: React.CSSProperties;
}) {
  const p = { fill, stroke, strokeWidth: stroke ? 1.5 : undefined };
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className} style={style}>
      <ellipse cx="12" cy="15" rx="6" ry="5" {...p} />
      <circle cx="5" cy="8" r="2.6" {...p} />
      <circle cx="10" cy="4.5" r="2.6" {...p} />
      <circle cx="15" cy="4.5" r="2.6" {...p} />
      <circle cx="20" cy="8" r="2.6" {...p} />
    </svg>
  );
}

/** Round Roscoe face with a thick border. */
export function RoscoeFace({ size, className, style }: { size: number; className?: string; style?: React.CSSProperties }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={ROSCOE_IMG}
      alt="Roscoe"
      width={size}
      height={size}
      className={className}
      style={{ width: size, height: size, borderRadius: "50%", border: "3px solid #000", background: "#fff", boxSizing: "border-box", ...style }}
    />
  );
}
