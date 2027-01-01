"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { WrappedStats } from "@/lib/wrapped/compute";
import s from "./wrapped.module.css";
import { C, MONTHS, Paw, RoscoeFace, RoscoeWalker, fmt, hourLabel, longDate } from "./parts";

type P = { stats: WrappedStats };
const display = (size: number, extra?: CSSProperties): CSSProperties => ({ fontSize: size, ...extra });

/* ── 6 · Month by month: bars rise, Roscoe hops across their tops ── */
export function MonthsSlide({ stats }: P) {
  const miles = stats.months.map((m) => m.miles);
  const max = Math.max(...miles, 1);
  const best = miles.indexOf(max);
  const active = stats.months.map((m, i) => ({ ...m, i })).filter((m) => m.walks > 0);
  const low = active.length > 1 ? active.reduce((a, b) => (b.miles < a.miles ? b : a)) : null;

  // Roscoe steps to the next bar every 500 ms after the bars finish rising, then loops.
  const [pos, setPos] = useState(-1);
  useEffect(() => {
    let i = -1;
    const start = setTimeout(function tick() {
      i = (i + 1) % 14; // 12 bars + a short pause on the last one
      setPos(Math.min(i, 11));
      timer = setTimeout(tick, 500);
    }, 1300);
    let timer = start;
    return () => clearTimeout(timer);
  }, []);
  const at = Math.max(pos, 0);

  return (
    <div className={s.slide} style={{ background: C.blue }}>
      <h1 className={s.display} style={display(38)}>{MONTHS[best]} was Roscoe&apos;s month.</h1>
      <p className={s.lead}>{fmt(max)} miles. He hopped every bar to get there.</p>
      <div style={{ marginTop: 24, background: "#fff", border: "3px solid #000", boxShadow: "6px 6px 0 #000", borderRadius: 5, padding: "54px 9px 10px" }}>
        <div style={{ position: "relative", height: "min(240px, calc(var(--frame-h) - 500px))", minHeight: 140, borderBottom: "3px solid #000" }}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", gap: 4 }}>
            {miles.map((m, i) => (
              <div key={i} className={s.growY} style={{
                flex: "1 1 0", height: `${(m / max) * 100}%`, border: "2px solid #000", borderBottom: 0, borderRadius: "3px 3px 0 0",
                background: i === best ? C.yellow : C.blue, animationDelay: `${i * 0.08}s`,
              }} />
            ))}
          </div>
          {pos >= 0 && (
            <div className={s.hopper} style={{ left: `${((at + 0.5) / 12) * 100}%`, bottom: `${(miles[at] / max) * 100}%` }}>
              <div key={pos} className={s.hop}><RoscoeFace size={36} style={{ borderWidth: 2 }} /></div>
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
          {MONTHS.map((m, i) => (
            <div key={i} style={{ flex: "1 1 0", textAlign: "center", fontSize: 11, fontWeight: 700 }}>{m[0]}</div>
          ))}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 22 }}>
        {stats.bestWeek && (
          <div className={s.card} style={{ background: C.yellow }}>
            <div className={s.bigNum} style={{ fontSize: 22 }}>{fmt(stats.bestWeek.miles)} mi</div>
            <div className={s.small}>best week, starting {longDate(stats.bestWeek.start)}</div>
          </div>
        )}
        {low && (
          <div className={s.card} style={{ background: "#fff" }}>
            <div className={s.bigNum} style={{ fontSize: 22 }}>{fmt(low.miles)} mi</div>
            <div className={s.small}>{MONTHS[low.i]}, a.k.a. the nap month</div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── 7 · Rush hours: 24-hour clock of when walks happen ── */
export function ClockSlide({ stats }: P) {
  const h = stats.hours;
  const max = Math.max(...h, 1);
  const ranked = h.map((c, i) => ({ c, i })).sort((a, b) => b.c - a.c);
  // Two peaks at least 4 hours apart, e.g. breakfast and dinner.
  const first = ranked[0];
  const second = ranked.find((x) => Math.abs(x.i - first.i) >= 4 && x.c > 0);
  const peaks = [first, second].filter(Boolean).sort((a, b) => a!.i - b!.i) as { c: number; i: number }[];
  const peakSet = new Set(peaks.map((p) => p.i));
  const lateNight = h.slice(0, 5).reduce((a, b) => a + b, 0);
  const weekdays = ["Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays", "Sundays"];
  const busiestDay = stats.weekdays.indexOf(Math.max(...stats.weekdays));
  const CX = 160;

  return (
    <div className={s.slide} style={{ background: C.yellow }}>
      <h1 className={s.display} style={display(38)}>
        {peaks.length === 2 ? `Rush hours: ${hourLabel(peaks[0].i)} and ${hourLabel(peaks[1].i)}.` : `Rush hour: ${hourLabel(first.i)}.`}
      </h1>
      <p className={s.lead}>Breakfast walk, dinner walk. Roscoe runs a tight schedule.</p>
      <div style={{ margin: "24px auto 0", width: "min(320px, 100%, calc(var(--frame-h) - 380px))", aspectRatio: "1", flexShrink: 0, background: "#fff", border: "3px solid #000", borderRadius: "50%", boxShadow: "6px 6px 0 #000", overflow: "hidden" }}>
        <svg viewBox="0 0 320 320" style={{ display: "block", width: "100%", height: "100%" }} role="img"
          aria-label={`Walks by hour of day; busiest at ${peaks.map((p) => hourLabel(p.i)).join(" and ")}`}>
          <g className={s.sweep}>
            <defs>
              <linearGradient id="hand" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="rgba(230,57,70,0)" />
                <stop offset="1" stopColor="rgba(230,57,70,.5)" />
              </linearGradient>
            </defs>
            <rect x={CX - 2} y={CX - 150} width="4" height="150" fill="url(#hand)" />
          </g>
          {h.map((c, i) => {
            const len = c === 0 ? 4 : 6 + (c / max) * 90;
            return (
              <g key={i} transform={`rotate(${i * 15} ${CX} ${CX})`}>
                <rect className={s.growY} x={CX - 6} y={CX - 50 - len} width="12" height={len} rx="3"
                  fill={peakSet.has(i) ? C.red : C.blue} stroke="#000" strokeWidth="2"
                  style={{ transformBox: "fill-box", animationDelay: `${0.2 + i * 0.05}s` }} />
              </g>
            );
          })}
          <g className={s.wobble} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
            <circle cx={CX} cy={CX} r="40" fill="#fff" stroke="#000" strokeWidth="3" />
            <image href="/icons/cartoon_roscoe.png" x={CX - 36} y={CX - 36} width="72" height="72" style={{ clipPath: "circle(50%)" }} />
          </g>
          <text x={CX} y="18" textAnchor="middle" fontSize="11" fontWeight="700">12 AM</text>
          <text x="306" y={CX + 4} textAnchor="end" fontSize="11" fontWeight="700">6 AM</text>
          <text x={CX} y="310" textAnchor="middle" fontSize="11" fontWeight="700">12 PM</text>
          <text x="14" y={CX + 4} fontSize="11" fontWeight="700">6 PM</text>
        </svg>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 28 }}>
        <div className={s.card} style={{ background: C.red, color: "#fff" }}>
          <div className={s.bigNum} style={{ fontSize: 24 }}>{first.c}</div>
          <div className={s.small}>walks at {hourLabel(first.i)}, his favorite hour</div>
        </div>
        <div className={s.card} style={{ background: "#fff" }}>
          {lateNight > 0 ? (
            <>
              <div className={s.bigNum} style={{ fontSize: 24 }}>{lateNight}</div>
              <div className={s.small}>walks after midnight. We don&apos;t ask.</div>
            </>
          ) : (
            <>
              <div className={s.bigNum} style={{ fontSize: 24 }}>{stats.weekdays[busiestDay]}</div>
              <div className={s.small}>walks on {weekdays[busiestDay]}, his busiest day</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── 8 · Better together: both leashes, one happy dog ── */
export function TogetherSlide({ stats }: P) {
  const t = stats.together;
  if (t.walks === 0 || stats.people.length < 2) return null;
  const [a, b] = stats.people;
  const pct = (t.walks / Math.max(stats.roscoe.walks, 1)) * 100;
  const person = (p: typeof a, side: "left" | "right", delay: string) => (
    <div className={s.walkBob} style={{
      position: "absolute", [side]: 16, top: 120, width: 70, height: 150, background: p.color ?? (side === "left" ? "#05c5fa" : "#f605fa"),
      border: "3px solid #000", boxShadow: "4px 4px 0 #000", borderRadius: "35px 35px 6px 6px",
      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, animationDelay: delay,
    }}>
      <span className={s.display}>{p.name[0]}</span>
    </div>
  );
  return (
    <div className={s.slide} style={{ background: C.bg }}>
      <h1 className={s.display} style={display(38)}>{t.walks} walks, all three of you.</h1>
      <p className={s.lead}>{fmt(t.miles)} miles with both leashes in play.</p>
      <div style={{ position: "relative", height: 330, marginTop: 24, marginLeft: -24, marginRight: -24 }}>
        {[{ x: "41%", sz: 26, d: 0 }, { x: "53%", sz: 20, d: 0.8 }, { x: "47%", sz: 30, d: 1.6 }, { x: "58%", sz: 22, d: 2.3 }].map((h, i) => (
          <svg key={i} className={s.float} viewBox="0 0 24 22" width={h.sz} height={h.sz} aria-hidden="true"
            style={{ position: "absolute", left: h.x, top: 130, animationDelay: `${h.d}s` }}>
            <path d="M12 21 L2.5 11.5 A5.5 5.5 0 0 1 12 4 A5.5 5.5 0 0 1 21.5 11.5 Z" fill={C.red} stroke="#000" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        ))}
        {person(a, "left", "0s")}
        {person(b, "right", "-.25s")}
        <svg viewBox="0 0 390 330" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <path d="M86 200 Q150 250 228 232" fill="none" stroke="#000" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d="M304 200 Q280 250 228 232" fill="none" stroke="#000" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <div style={{ position: "absolute", left: "50%", marginLeft: -70, top: 200 }}><RoscoeWalker /></div>
        <div className={s.ground} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 26, borderTop: "4px solid #000" }} />
      </div>
      <div className={s.card} style={{ marginTop: 24, background: "#fff", display: "flex", alignItems: "center", gap: 14 }}>
        <div className={s.bigNum} style={{ fontSize: 30 }}>{pct < 1 ? "<1" : Math.round(pct)}%</div>
        <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.3 }}>
          of walks were together. Roscoe would like a word about {stats.year + 1}.
        </div>
      </div>
    </div>
  );
}

/* ── 9 · Badge sticker wall ── */
export function BadgesSlide({ stats }: P) {
  // Which sticker's explanation is showing: hover on desktop, tap on phones.
  const [open, setOpen] = useState<string | null>(null);
  if (stats.badges.length === 0) return null;
  const groups = new Map<string, { name: string; label: string; description: string; who: string[] }>();
  for (const b of stats.badges) {
    const g = groups.get(b.name) ?? { name: b.name, label: b.label, description: b.description, who: [] };
    if (!g.who.includes(b.who)) g.who.push(b.who);
    groups.set(b.name, g);
  }
  const people = stats.people.length;
  const stickers = [...groups.values()].sort((a, b) => b.who.length - a.who.length).slice(0, 8);
  const counts = stats.people.map((p) => ({ name: p.name, n: stats.badges.filter((b) => b.who === p.name).length }));
  const colors = [C.yellow, C.blue, C.red, "#05c5fa", "#f605fa"];
  const rots = [-4, 3, 2, -3, -2, 4, 3, -5];
  const close = counts.length === 2 && Math.abs(counts[0].n - counts[1].n) <= 1;
  const openSticker = stickers.find((b) => b.name === open);
  return (
    <div className={s.slide} style={{ background: "#000", color: "#fff" }}>
      <h1 className={s.display} style={display(44)}>{stats.badges.length} badges<br />earned.</h1>
      <p className={s.lead}>
        {counts.map((c) => `${c.name} ${c.n}`).join(", ")}.{close ? " Way too close." : ""}
      </p>
      {/* .above goes on the grid, not the buttons: each sticker's rotate() wrapper
          starts its own stacking context, which would trap a button's z-index
          below the story's tap zones. */}
      <div className={s.above} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 14px", marginTop: 26 }}>
        {stickers.map((b, i) => (
          <div key={b.name} style={{
            transform: `rotate(${rots[i % rots.length]}deg) ${open === b.name ? "translateY(-4px) scale(1.04)" : ""}`,
            transition: "transform 120ms",
          }}>
            <button
              type="button"
              className={`${s.slap} ${s.above}`}
              aria-expanded={open === b.name}
              aria-describedby="badge-explainer"
              // Hover only for a real mouse: a tap also fires enter, which then
              // made the click toggle the sticker straight back shut.
              onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(b.name)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setOpen((o) => (o === b.name ? null : o))}
              onFocus={() => setOpen(b.name)}
              onClick={() => setOpen((o) => (o === b.name ? null : b.name))}
              style={{
                width: "100%", textAlign: "left", cursor: "pointer", font: "inherit",
                animationDelay: `${0.4 + i * 0.28}s`, background: colors[i % colors.length], color: "#000",
                border: "3px solid #fff", outline: "3px solid #000", borderRadius: 10,
                boxShadow: open === b.name ? "8px 8px 0 #fff" : "6px 6px 0 #fff",
                padding: "10px 12px", display: "flex", alignItems: "center", gap: 10,
              }}>
              <div className={s.display} style={{
                flexShrink: 0, width: 46, height: 46, border: "3px solid #000", borderRadius: "50%", background: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: b.label.length > 3 ? 11 : b.label.length > 2 ? 14 : 17,
              }}>{b.label}</div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.15 }}>{b.name}</div>
                <div style={{ fontSize: 11, fontWeight: 700, marginTop: 3 }}>
                  {b.who.length === people && people > 1 ? b.who.join(" + ") : `${b.who.join(" + ")} only`}
                </div>
              </div>
            </button>
          </div>
        ))}
      </div>
      <div id="badge-explainer" aria-live="polite" className={s.above} style={{
        marginTop: 22, minHeight: 64, boxSizing: "border-box", borderRadius: 5, padding: "10px 14px",
        fontSize: 14, fontWeight: 700, lineHeight: 1.35,
        ...(openSticker
          ? { background: "#fff", color: "#000", border: "3px solid #fff", outline: "3px solid #000", boxShadow: "5px 5px 0 #fff" }
          : { border: "2px dashed rgba(255,255,255,.5)", color: "rgba(255,255,255,.75)" }),
      }}>
        {openSticker ? (
          <>
            <span className={s.display} style={{ fontSize: 15 }}>{openSticker.name}:</span> {openSticker.description}
          </>
        ) : (
          "Hover or tap a sticker to see what it's for."
        )}
      </div>
      <RoscoeFace size={110} className={s.peek} style={{ position: "absolute", left: "50%", bottom: -14, marginLeft: -55, outline: "3px solid #fff" }} />
    </div>
  );
}

/* ── 10 · Share card ── */
export function SummarySlide({ stats, onReplay }: P & { onReplay: () => void }) {
  const [copied, setCopied] = useState(false);
  const best = stats.months.reduce((bi, m, i, arr) => (m.miles > arr[bi].miles ? i : bi), 0);
  const favHour = stats.hours.indexOf(Math.max(...stats.hours));
  const top = [...stats.people].sort((a, b) => b.miles - a.miles)[0];
  const furthest = stats.milestones.passed.at(-1);
  const cells: [string, string][] = [
    [fmt(stats.roscoe.miles), "miles"],
    [String(stats.roscoe.walks), "walks"],
    [stats.streak ? `${stats.streak.days} days` : "—", "longest streak"],
    [hourLabel(favHour), "favorite hour"],
    [MONTHS[best], "best month"],
    [furthest?.city ?? "Home", "furthest stop"],
  ];
  const share = async () => {
    const url = `${window.location.origin}/wrapped?year=${stats.year}`;
    const data = { title: `Roscoe Wrapped ${stats.year}`, text: `Roscoe walked ${fmt(stats.roscoe.miles)} miles this year 🐾`, url };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {
      /* share sheet dismissed */
    }
  };
  const fills = [C.yellow, C.red, "#fff", "#05c5fa", "#f605fa"];
  return (
    <div className={s.slide} style={{ background: C.blue }}>
      {Array.from({ length: 10 }, (_, i) => (
        <Paw key={i} size={22} fill={fills[i % fills.length]} stroke="#000" className={s.fall}
          style={{ position: "absolute", left: `${3 + i * 9.5}%`, top: -30, animationDelay: `${-i * 0.53}s`, animationDuration: `${4.5 + (i % 3)}s` }} />
      ))}
      <div className={s.flip} style={{ position: "relative", background: "#fff", border: "3px solid #000", boxShadow: "8px 8px 0 #000", borderRadius: 6, overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: 16, background: C.yellow, borderBottom: "3px solid #000" }}>
          <RoscoeFace size={72} />
          <div className={s.display} style={{ fontSize: 26, lineHeight: 1 }}>
            ROSCOE<br />WRAPPED &apos;{String(stats.year).slice(-2)}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
          {cells.map(([v, l], i) => (
            <div key={l} style={{ padding: "14px 16px", borderBottom: "3px solid #000", borderRight: i % 2 === 0 ? "3px solid #000" : 0 }}>
              <div className={s.bigNum} style={{ fontSize: v.length > 8 ? 20 : 26 }}>{v}</div>
              <div style={{ fontSize: 12, fontWeight: 700, marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ padding: "12px 16px", fontSize: 13, fontWeight: 700, background: C.red, color: "#fff" }}>
          Top walker: {top?.name ?? "—"} · Longest walk: {stats.longestWalk?.by.join(" & ") ?? "—"} · MVP: Roscoe
        </div>
      </div>
      <div className={s.above} style={{ marginTop: "auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <button type="button" className={s.btn} style={{ background: "#fff" }} onClick={onReplay}>Replay</button>
        <button type="button" className={s.btn} style={{ background: "#000", color: "#fff", boxShadow: "5px 5px 0 #fff" }} onClick={share}>
          {copied ? "Link copied!" : "Share"}
        </button>
      </div>
    </div>
  );
}
