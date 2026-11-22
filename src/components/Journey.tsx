"use client";

import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { journey, resumeAsOf, type Stop, type Track } from "@/content/profile";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const FILTERS: { id: Track | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "industry", label: "Industry" },
  { id: "academia", label: "Teaching" },
  { id: "education", label: "Education" },
];

const parse = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return { y, m };
};

const fmt = (ym: string) => {
  const { y, m } = parse(ym);
  return `${MONTHS[m - 1]} ${y}`;
};

const monthsBetween = (a: string, b: string) => {
  const s = parse(a);
  const e = parse(b);
  return Math.max(1, (e.y - s.y) * 12 + (e.m - s.m));
};

const noop = () => () => {};
const currentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const tenure = (n: number) => {
  const y = Math.floor(n / 12);
  const m = n % 12;
  return [y && `${y} yr`, m && `${m} mo`].filter(Boolean).join(" ");
};

function Device({ stop }: { stop: Stop }) {
  const live = !stop.end;
  const stroke = live ? "var(--ink)" : "var(--graphite)";
  // Feeder from the busbar out to the device.
  return (
    <svg viewBox="0 0 64 40" className="h-10 w-16 shrink-0 overflow-visible" aria-hidden>
      <line x1="0" y1="20" x2="64" y2="20" stroke={stroke} strokeWidth="2" />
      {live && <line x1="0" y1="20" x2="64" y2="20" stroke="var(--signal)" strokeWidth="2" className="energized" />}
      {stop.track === "industry" && (
        // Circuit breaker: filled when closed (current role).
        <rect
          x="22"
          y="10"
          width="20"
          height="20"
          fill={live ? "var(--ink)" : "var(--cabinet-2)"}
          stroke={stroke}
          strokeWidth="2"
        />
      )}
      {stop.track === "academia" && (
        // Disconnector: blade swung open.
        <>
          <rect x="20" y="12" width="26" height="16" fill="var(--cabinet-2)" />
          <circle cx="22" cy="20" r="2.5" fill={stroke} />
          <line x1="22" y1="20" x2="42" y2="10" stroke={stroke} strokeWidth="2" />
          <circle cx="44" cy="20" r="2.5" fill={stroke} />
        </>
      )}
      {stop.track === "education" && (
        // Two-winding transformer.
        <>
          <circle cx="27" cy="20" r="9" fill="var(--cabinet-2)" stroke={stroke} strokeWidth="2" />
          <circle cx="38" cy="20" r="9" fill="none" stroke={stroke} strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

export function Journey({ intro }: { intro: ReactNode }) {
  const [filter, setFilter] = useState<Track | "all">("all");
  // Ongoing tenures use the visitor's clock; the prerendered HTML uses the résumé date.
  const now = useSyncExternalStore(noop, currentMonth, () => resumeAsOf);

  const stops = useMemo(
    () => [...journey].sort((a, b) => b.start.localeCompare(a.start)),
    [],
  );

  return (
    <div className="grid gap-12 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-14 xl:grid-cols-[26rem_minmax(0,1fr)] xl:gap-16">
      <div className="lg:sticky lg:top-24 lg:self-start">
        {intro}
        <div role="group" aria-label="Filter the journey" className="mt-8 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              className="label rounded-full border border-ink px-3.5 py-1.5 transition-colors hover:bg-ink/10 aria-pressed:bg-ink aria-pressed:text-cabinet"
            >
              {f.label}
            </button>
          ))}
        </div>
        <ul className="label mt-8 grid gap-3 border-t border-rule pt-6 text-[0.62rem] text-graphite" aria-label="Legend">
          <li className="flex items-center gap-3">
            <span className="inline-block size-2.5 bg-ink" /> Breaker · industry role
          </li>
          <li className="flex items-center gap-3">
            <svg viewBox="0 0 14 10" className="h-2.5 w-3.5" aria-hidden>
              <line x1="1" y1="9" x2="13" y2="1" stroke="currentColor" strokeWidth="2" />
            </svg>
            Disconnector · teaching
          </li>
          <li className="flex items-center gap-3">
            <svg viewBox="0 0 18 10" className="h-2.5 w-4" aria-hidden>
              <circle cx="6" cy="5" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="12" cy="5" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            Transformer · education
          </li>
          <li className="flex items-center gap-3">
            <span className="inline-block h-0.5 w-4 bg-signal" /> Energized · current role
          </li>
        </ul>
      </div>

      {/* The busbar runs the full height; every stop is a feeder off it. */}
      <ol className="relative border-l-[6px] border-ink pl-0">
        {stops.map((stop) => {
          const dim = filter !== "all" && filter !== stop.track;
          const end = stop.end ?? now;
          const isEdu = stop.track === "education";
          return (
            <li
              key={`${stop.org}-${stop.start}`}
              className={`group grid grid-cols-[auto_1fr] items-start gap-x-3 py-5 transition-opacity duration-300 md:grid-cols-[auto_10.5rem_1fr] md:gap-x-5 ${
                dim ? "opacity-25" : "opacity-100"
              }`}
            >
              <div className="pt-1">
                <Device stop={stop} />
              </div>
              <div className="label col-start-2 pt-3 text-graphite md:col-start-auto">
                {isEdu ? `${parse(stop.start).y} — ${parse(end).y}` : `${fmt(stop.start)} — ${stop.end ? fmt(stop.end) : "Present"}`}
                {!isEdu && <span className="block text-[0.62rem] opacity-70">{tenure(monthsBetween(stop.start, end))}</span>}
              </div>
              <div className="col-start-2 md:col-start-auto md:pt-2">
                <h3 className="font-display text-xl font-bold leading-tight [font-variation-settings:'wdth'_112] md:text-2xl">
                  {stop.role}
                  {!stop.end && (
                    <span className="label ml-3 inline-flex translate-y-[-3px] items-center gap-1.5 rounded-sm bg-ink px-2 py-0.5 align-middle text-[0.6rem] text-signal">
                      <span className="live-dot size-1.5 rounded-full bg-signal" /> Live
                    </span>
                  )}
                </h3>
                <p className="mt-1 text-[0.95rem] font-medium">
                  {stop.org} <span className="text-graphite">· {stop.place}</span>
                </p>
                {stop.note && <p className="mt-2 max-w-xl text-[0.95rem] text-graphite">{stop.note}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
