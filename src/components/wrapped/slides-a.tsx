import { DateTime } from "luxon";
import type { CSSProperties } from "react";
import type { WrappedStats } from "@/lib/wrapped/compute";
import s from "./wrapped.module.css";
import { C, Paw, RoscoeFace, RoscoeWalker, fmt, longDate, shortDate } from "./parts";

type P = { stats: WrappedStats; onNext?: () => void };
const display = (size: number, extra?: CSSProperties): CSSProperties => ({ fontSize: size, ...extra });

/* ── 1 · Intro: title stamps in, Roscoe walks across ── */
export function IntroSlide({ stats, onNext }: P) {
  const stampBox = (bg: string, color = "#000"): CSSProperties => ({
    background: bg, color, border: "3px solid #000", boxShadow: "6px 6px 0 #000", padding: "6px 16px", fontSize: 54,
  });
  return (
    <div className={s.slide} style={{ background: C.blue }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <RoscoeFace size={36} style={{ borderWidth: 2 }} />
        <span style={{ fontWeight: 700, fontSize: 15 }}>Roscoe Tracker</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14, marginTop: 40 }}>
        <div style={{ transform: "rotate(-3deg)" }}>
          <div className={`${s.stamp} ${s.display}`} style={{ ...stampBox(C.white), animationDelay: ".2s" }}>ROSCOE</div>
        </div>
        <div style={{ transform: "rotate(2deg)", alignSelf: "flex-end" }}>
          <div className={`${s.stamp} ${s.display}`} style={{ ...stampBox(C.yellow), animationDelay: ".55s" }}>WRAPPED</div>
        </div>
        <div style={{ transform: "rotate(-1.5deg)" }}>
          <div className={`${s.stamp} ${s.display}`} style={{ ...stampBox(C.red, "#fff"), animationDelay: ".9s" }}>{stats.year}</div>
        </div>
      </div>
      <p style={{ margin: "32px 0 0", fontSize: 20, fontWeight: 700, lineHeight: 1.3 }}>
        A year of sniffs, puddles and {fmt(stats.roscoe.miles)} miles with one very good boy.
      </p>

      <div style={{ marginTop: "auto", position: "relative", height: 130, marginLeft: -24, marginRight: -24 }}>
        {Array.from({ length: 7 }, (_, i) => (
          <Paw key={i} className={s.paw} style={{ position: "absolute", left: `${4 + i * 14}%`, top: i % 2 ? 14 : 2, animationDelay: `${i * 0.75}s` }} />
        ))}
        <div className={s.cross} style={{ position: "absolute", left: 0, bottom: 6 }}>
          <RoscoeWalker />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, background: "#000" }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, marginTop: 24 }}>
        <button type="button" onClick={onNext} className={`${s.btn} ${s.above}`} style={{ width: "100%", background: C.white }}>
          LET&apos;S GO →
        </button>
        <span className={s.blink} style={{ fontSize: 13, fontWeight: 700 }}>Tap anywhere to keep going</span>
      </div>
    </div>
  );
}

/* ── 2 · Total miles: rolling odometer on a ruler treadmill ── */
export function MilesSlide({ stats }: P) {
  const chars = stats.roscoe.miles.toFixed(1).split("");
  const digitCount = chars.length - 1;
  const w = digitCount > 4 ? 52 : 66;
  const h = digitCount > 4 ? 78 : 96;
  let n = 0;
  return (
    <div className={s.slide} style={{ background: C.yellow }}>
      <p style={{ margin: "20px 0 0", fontSize: 22, fontWeight: 700 }}>This year, Roscoe walked</p>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, marginTop: 20, ["--digit-h" as string]: `${h}px` }}>
        {chars.map((ch, i) => {
          if (ch === ".") return <div key={i} style={{ width: 14, height: 14, background: "#000", marginBottom: 6 }} />;
          n++;
          const t = Number(ch);
          const col = Array.from({ length: 20 }, (_, k) => (((t - 19 + k) % 10) + 10) % 10);
          return (
            <div key={i} style={{ width: w, height: h, overflow: "hidden", background: "#fff", border: "3px solid #000", boxShadow: "5px 5px 0 #000", borderRadius: 5 }}>
              <div className={s.roll} style={{ animationDelay: `${n * 0.12}s`, animationDuration: `${1.6 + n * 0.25}s` }}>
                {col.map((d, k) => (
                  <div key={k} className={s.display} style={{ height: h, display: "flex", alignItems: "center", justifyContent: "center", fontSize: h * 0.75 }}>{d}</div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p className={s.display} style={display(44, { marginTop: 18 })}>MILES</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 28 }}>
        <div className={`${s.card} ${s.pop}`} style={{ background: "#fff", animationDelay: "2.4s" }}>
          <div className={s.bigNum} style={{ fontSize: 30 }}>{stats.roscoe.walks}</div>
          <div className={s.small}>walks</div>
        </div>
        <div className={`${s.card} ${s.pop}`} style={{ background: C.blue, animationDelay: "2.6s" }}>
          <div className={s.bigNum} style={{ fontSize: 30 }}>{stats.roscoe.daysWalked}</div>
          <div className={s.small}>days with a walk</div>
        </div>
        {stats.topDay && (
          <div className={`${s.card} ${s.pop}`} style={{ gridColumn: "span 2", background: C.red, color: "#fff", animationDelay: "2.8s", fontSize: 16, fontWeight: 700, lineHeight: 1.35 }}>
            Biggest day: {fmt(stats.topDay.miles)} miles on {longDate(stats.topDay.date)}. His paws are still recovering.
          </div>
        )}
      </div>

      <div style={{ marginTop: "auto", position: "relative", height: 150, marginLeft: -24, marginRight: -24, marginBottom: -28 }}>
        <div style={{ position: "absolute", left: "50%", marginLeft: -70, bottom: 58 }}><RoscoeWalker /></div>
        <div className={s.belt} style={{ position: "absolute", left: 0, right: 0, bottom: 20, height: 40, borderTop: "3px solid #000", borderBottom: "3px solid #000" }} />
      </div>
    </div>
  );
}

/* ── 3 · Range: a circle grows from home; cities light up as it reaches them ── */

// Rough compass bearing from home (Columbus) and which side to put the label.
// Cities not listed still show as dots, placed by a stable fallback angle.
const PLACES: Record<string, [bearing: number, label?: "l" | "r" | "u" | "dl"]> = {
  "Grove City": [200], Harrisburg: [215], Circleville: [180], Chillicothe: [170], Wilmington: [230],
  Bainbridge: [175], Hillsboro: [210], Norwalk: [5], Cincinnati: [230, "l"], "Cedar Point": [352],
  Akron: [45], Cleveland: [32, "r"], Indianapolis: [270, "u"], Detroit: [345, "r"], Louisville: [225, "l"],
  Champaign: [275], Chicago: [300, "u"], Asheville: [165, "r"], Toronto: [32, "r"], "Chapel Hill": [140],
  Philadelphia: [95, "dl"], "Green Bay": [312, "r"], "New York": [78, "dl"],
};
const SHORT: Record<string, string> = { Indianapolis: "Indy", Philadelphia: "Philly" };
const fallbackBearing = (name: string) => [...name].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 360, 7);

export function RangeSlide({ stats }: P) {
  const total = stats.roscoe.allTimeMiles;
  const next = stats.milestones.next;
  const maxMi = Math.max(total * 1.08, next ? next.miles * 1.01 : 0);
  const SIZE = 336, CX = SIZE / 2, MAXR = 158, DUR = 4;
  const r = (mi: number) => (mi / maxMi) * MAXR;
  const step = [50, 100, 200, 250, 500, 1000].find((st) => maxMi / st <= 6) ?? 2000;
  const rings = Array.from({ length: Math.floor(maxMi / step) }, (_, i) => (i + 1) * step);

  const cities = [
    ...stats.milestones.passed.filter((m) => m.miles >= 10).map((m) => ({ ...m, inRange: true })),
    ...(next ? [{ city: next.city, state: next.state, miles: next.miles, inRange: false }] : []),
  ].map((m) => {
    const [bearing, side] = PLACES[m.city] ?? [fallbackBearing(m.city)];
    const a = (bearing * Math.PI) / 180;
    const x = CX + r(m.miles) * Math.sin(a), y = CX - r(m.miles) * Math.cos(a);
    const text = `${SHORT[m.city] ?? m.city} ${Math.round(m.miles)}`;
    const w = text.length * 6.6 + 10;
    const lx = side === "u" ? x - w / 2 : side === "l" || side === "dl" ? x - 10 - w : x + 10;
    const ly = side === "u" ? y - 24 : side === "dl" ? y + 8 : y - 8;
    return { ...m, x, y, side, text, w, lx, ly, delay: 0.3 + (Math.min(m.miles, total) / total) * DUR + (m.inRange ? 0 : 0.4) };
  });

  return (
    <div className={s.slide} style={{ background: C.bg }}>
      <h1 className={s.display} style={display(34)}>Roscoe&apos;s range: {fmt(total)} miles.</h1>
      <p className={s.lead} style={{ fontSize: 15 }}>
        Laid end to end, his walks would reach every city inside the circle, starting from home.
      </p>
      <div style={{ marginTop: 18, width: "min(100%, calc(var(--frame-h) - 330px))", alignSelf: "center", flexShrink: 0, background: "#fff", border: "3px solid #000", boxShadow: "6px 6px 0 #000", borderRadius: 5, overflow: "hidden" }}>
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} style={{ display: "block", width: "100%", height: "auto" }} role="img"
          aria-label={`Map of cities within ${fmt(total)} miles of home`}>
          {rings.map((mi) => (
            <g key={mi}>
              <circle cx={CX} cy={CX} r={r(mi)} fill="none" stroke="#9aa6c2" strokeWidth="1.5" strokeDasharray="5 4" />
              <text x={CX + 4} y={CX - r(mi) + 11} fontSize="9" fontWeight="700" fill="#4a5470">{mi} mi</text>
            </g>
          ))}
          <circle className={s.ring} cx={CX} cy={CX} r={r(total)} fill="rgba(136,170,238,.45)" stroke="#000" strokeWidth="3" />
          {cities.map((c) => (
            <g key={c.city}>
              <circle className={s.dot} cx={c.x} cy={c.y} r="5.5" fill={c.inRange ? C.yellow : "#fff"} stroke="#000" strokeWidth="2"
                strokeDasharray={c.inRange ? undefined : "3 2"} style={{ animationDelay: `${c.delay}s` }} />
              {c.side && (
                <g className={s.fadeIn} style={{ animationDelay: `${c.delay}s` }}>
                  <rect x={c.lx} y={c.ly} width={c.w} height="16" rx="3" fill="#fff" stroke="#000" strokeWidth="1.5" />
                  <text x={c.lx + 4} y={c.ly + 11.5} fontSize="10" fontWeight="700">{c.text}</text>
                </g>
              )}
            </g>
          ))}
          <g className={s.pulse}>
            <circle cx={CX} cy={CX} r="20" fill="#fff" stroke="#000" strokeWidth="3" />
            <image href="/icons/cartoon_roscoe.png" x={CX - 17} y={CX - 17} width="34" height="34" style={{ clipPath: "circle(50%)" }} />
          </g>
        </svg>
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 12, fontSize: 12, fontWeight: 700, alignItems: "center" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 12, height: 12, borderRadius: "50%", border: "2px solid #000", background: C.yellow }} />in range
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 12, height: 12, borderRadius: "50%", border: "2px dashed #000", background: "#fff" }} />not yet
        </span>
        <span>Rings every {step} mi</span>
      </div>
      {next && (
        <div className={s.card} style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 12, background: C.red, color: "#fff" }}>
          <div className={s.bigNum}>{fmt(next.remaining)}</div>
          <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.3 }}>
            more miles and {next.city} is in range. That&apos;s next year&apos;s problem.
          </div>
        </div>
      )}
    </div>
  );
}

/* ── 4 · Tug-of-war: who walked Roscoe more ── */
export function TugSlide({ stats }: P) {
  const [a, b] = [...stats.people].sort((x, y) => y.miles - x.miles);
  if (!a || !b) return null;
  const totalMi = a.miles + b.miles || 1;
  const totalW = a.walks + b.walks || 1;
  const colorA = a.color ?? "#05c5fa", colorB = b.color ?? "#f605fa";
  const longest = stats.longestWalk;
  const person = (p: typeof a, side: "l" | "r") => (
    <div className={side === "l" ? s.leanL : s.leanR} style={{
      position: "absolute", zIndex: 1, [side === "l" ? "left" : "right"]: 14, bottom: 52, width: 64, height: 86, background: "#fff",
      border: "3px solid #000", boxShadow: "4px 4px 0 #000", borderRadius: 5, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30,
    }}>
      <span className={s.display}>{p.name[0]}</span>
    </div>
  );
  const split = (label: string, av: string, bv: string, pct: number, delay: string) => (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
        <span>{av}</span><span>{label}</span><span>{bv}</span>
      </div>
      <div style={{ display: "flex", height: 26, border: "3px solid #000", borderRadius: 5, overflow: "hidden", background: colorB }}>
        <div className={s.growX} style={{ width: `${pct}%`, background: colorA, borderRight: "3px solid #000", animationDelay: delay }} />
      </div>
    </div>
  );
  return (
    <div className={s.slide} style={{ background: "#fff" }}>
      <h1 className={s.display} style={display(38)}>Who walked Roscoe more?</h1>
      <div style={{ position: "relative", height: 250, marginTop: 24, marginLeft: -24, marginRight: -24, borderTop: "3px solid #000", borderBottom: "3px solid #000", display: "grid", gridTemplateColumns: "1fr 1fr" }}>
        <div style={{ background: colorA }} />
        <div style={{ background: colorB }} />
        <div style={{ position: "absolute", left: "50%", marginLeft: -2, top: 0, bottom: 0, width: 4, background: "repeating-linear-gradient(#000 0 10px, transparent 10px 18px)" }} />
        {person(a, "l")}
        {person(b, "r")}
        <div className={s.tug} style={{ position: "absolute", left: 72, right: 72, top: 92, height: 80, ["--tug-end" as string]: "-64px" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 48, height: 14, border: "3px solid #000", borderRadius: 8, background: "repeating-linear-gradient(60deg, #c8a165 0 8px, #8a6a3a 8px 14px)" }} />
          <RoscoeFace size={76} style={{ position: "absolute", left: "50%", top: 0, marginLeft: -38, boxShadow: "4px 4px 0 #000" }} />
        </div>
        <div style={{ position: "absolute", left: 14, bottom: 14, fontWeight: 700, fontSize: 15 }}>{a.name}</div>
        <div style={{ position: "absolute", right: 14, bottom: 14, fontWeight: 700, fontSize: 15 }}>{b.name}</div>
      </div>
      <p className={s.display} style={display(26, { marginTop: 24 })}>{a.name} won the leash.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 16 }}>
        {split("Miles", `${fmt(a.miles)} mi`, `${fmt(b.miles)} mi`, (a.miles / totalMi) * 100, "0s")}
        {split("Walks", `${a.walks} walks`, `${b.walks} walks`, (a.walks / totalW) * 100, ".3s")}
      </div>
      {longest && (
        <div className={s.card} style={{ marginTop: 20, background: C.yellow, fontSize: 15, fontWeight: 700, lineHeight: 1.35 }}>
          {longest.by.includes(a.name)
            ? `And the longest walk of the year, ${fmt(longest.miles)} miles on ${longDate(longest.date)}, was ${longest.by.join(" & ")}'s too.`
            : `Plot twist: ${longest.by.join(" & ")} took the longest walk of the year, ${fmt(longest.miles)} miles on ${longDate(longest.date)}.`}
        </div>
      )}
    </div>
  );
}

/* ── 5 · Streak: paw stamps on a calendar ── */
export function StreakSlide({ stats }: P) {
  const st = stats.streak;
  if (!st || st.days < 3) return null;
  const start = DateTime.fromISO(st.start);
  const lead = start.weekday - 1;
  const rows = Math.ceil((lead + st.days) / 7);
  const cellH = Math.max(22, Math.min(36, Math.floor(380 / rows) - 4));
  const stepDelay = Math.min(0.045, 2.8 / st.days);
  const restDay = DateTime.fromISO(st.end).plus({ days: 1 });
  const months = Math.round(st.days / 30);
  return (
    <div className={s.slide} style={{ background: C.red }}>
      <h1 className={s.display} style={display(44, { color: "#fff" })}>{st.days} days<br />in a row.</h1>
      <p className={s.lead} style={{ color: "#fff" }}>{shortDate(st.start)} to {shortDate(st.end)}. Not one day off.</p>
      <div style={{ marginTop: 20, background: "#fff", border: "3px solid #000", boxShadow: "6px 6px 0 #000", borderRadius: 5, padding: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 4, marginBottom: 6 }}>
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            <div key={i} style={{ textAlign: "center", fontSize: 11, fontWeight: 700 }}>{d}</div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 4 }}>
          {Array.from({ length: lead }, (_, i) => <div key={`x${i}`} />)}
          {Array.from({ length: st.days }, (_, i) => {
            const d = start.plus({ days: i });
            const first = i === 0 || d.day === 1;
            return (
              <div key={i} style={{ position: "relative", height: cellH, border: "2px solid #000", borderRadius: 4, background: first ? C.yellow : "#fff" }}>
                <span style={{ position: "absolute", left: 3, top: 1, fontSize: 9, fontWeight: 700 }}>
                  {first ? d.toFormat("LLL d").toUpperCase() : d.day}
                </span>
                <Paw size={Math.min(16, cellH - 18)} fill={C.red} className={s.stampIn}
                  style={{ position: "absolute", right: 3, bottom: 2, animationDelay: `${0.3 + i * stepDelay}s` }} />
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", gap: 14 }}>
        <div style={{ position: "relative", width: 96, height: 60, flexShrink: 0 }}>
          <svg className={s.breathe} viewBox="0 0 96 50" width="96" height="50" aria-hidden="true" style={{ position: "absolute", left: 0, bottom: 0 }}>
            <ellipse cx="48" cy="36" rx="42" ry="14" fill="#1a1a1a" stroke="#000" strokeWidth="3" />
            <path d="M60 30 L80 30 L70 44 Z" fill={C.yellow} stroke="#000" strokeWidth="2.5" />
            <circle cx="74" cy="28" r="14" fill="#1a1a1a" stroke="#000" strokeWidth="3" />
            <path d="M68 28 q4 3 8 0" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
            <circle cx="86" cy="32" r="3" fill="#000" />
          </svg>
          <span className={`${s.zz} ${s.display}`} style={{ position: "absolute", right: -6, top: 0, fontSize: 18, color: "#fff" }}>z</span>
          <span className={`${s.zz} ${s.display}`} style={{ position: "absolute", right: -14, top: -6, fontSize: 14, color: "#fff", animationDelay: "1.2s" }}>z</span>
        </div>
        <div className={s.card} style={{ background: "#fff", fontSize: 14, fontWeight: 700, lineHeight: 1.3 }}>
          {restDay.year === stats.year
            ? `${restDay.toFormat("LLL d")}: first rest day in ${months >= 2 ? `${months} months` : `${st.days} days`}. He earned it.`
            : `Still going into ${stats.year + 1}. Somebody stop him.`}
        </div>
      </div>
    </div>
  );
}
