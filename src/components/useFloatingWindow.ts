"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

// Geometry for a desktop window the visitor can drag, resize and expand.
// On small screens the panel is a full-screen sheet and none of this applies.

export type Rect = { x: number; y: number; w: number; h: number };
export type Dir = { n?: boolean; s?: boolean; e?: boolean; w?: boolean };

const MIN_W = 340;
const MIN_H = 420;
const MARGIN = 12;
const GAP = 24;
const STORAGE_KEY = "twin-window";
const DESKTOP = "(min-width: 640px)";

const viewport = () => ({ vw: window.innerWidth, vh: window.innerHeight });

function clamp(r: Rect): Rect {
  const { vw, vh } = viewport();
  const w = Math.min(Math.max(r.w, MIN_W), vw - MARGIN * 2);
  const h = Math.min(Math.max(r.h, MIN_H), vh - MARGIN * 2);
  return {
    w,
    h,
    x: Math.min(Math.max(r.x, MARGIN), vw - w - MARGIN),
    y: Math.min(Math.max(r.y, MARGIN), vh - h - MARGIN),
  };
}

function docked(): Rect {
  const { vw, vh } = viewport();
  const w = Math.min(480, vw - GAP * 2);
  const h = Math.min(740, vh - GAP * 2);
  return clamp({ x: vw - w - GAP, y: vh - h - GAP, w, h });
}

function expandedRect(): Rect {
  const { vw, vh } = viewport();
  const w = Math.min(1040, vw - GAP * 2);
  return { x: (vw - w) / 2, y: GAP, w, h: vh - GAP * 2 };
}

function load(): Rect | null {
  try {
    const r = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return r && [r.x, r.y, r.w, r.h].every((n) => typeof n === "number") ? clamp(r) : null;
  } catch {
    return null;
  }
}

function save(r: Rect) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
  } catch {
    // Storage blocked: position just won't persist.
  }
}

const subscribe = (cb: () => void) => {
  const m = window.matchMedia(DESKTOP);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

export function useFloatingWindow() {
  const desktop = useSyncExternalStore(subscribe, () => window.matchMedia(DESKTOP).matches, () => true);
  const [rect, setRect] = useState<Rect | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(false);

  const latest = useRef<Rect | null>(null);
  const beforeExpand = useRef<Rect | null>(null);
  const gesture = useRef<{ dir: Dir | null; x0: number; y0: number; start: Rect } | null>(null);

  const apply = useCallback((r: Rect) => {
    latest.current = r;
    setRect(r);
  }, []);

  // When the window opens: last saved geometry, or docked bottom-right.
  const prepare = useCallback(() => {
    if (expanded) return apply(expandedRect());
    apply(latest.current ? clamp(latest.current) : (load() ?? docked()));
  }, [apply, expanded]);

  const reset = () => {
    setExpanded(false);
    const r = docked();
    apply(r);
    save(r);
  };

  const toggleExpanded = () => {
    if (expanded) {
      setExpanded(false);
      apply(beforeExpand.current ? clamp(beforeExpand.current) : docked());
    } else {
      beforeExpand.current = latest.current;
      setExpanded(true);
      apply(expandedRect());
    }
  };

  useEffect(() => {
    const onResize = () => {
      if (!latest.current) return;
      apply(expanded ? expandedRect() : clamp(latest.current));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [apply, expanded]);

  const end = () => {
    if (!gesture.current) return;
    gesture.current = null;
    setActive(false);
    if (latest.current) save(latest.current);
  };

  // dir = null moves the window; otherwise it resizes from those edges.
  const bind = (dir: Dir | null) => ({
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (!desktop || e.button !== 0 || !latest.current) return;
      if (!dir && (e.target as HTMLElement).closest("button")) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      gesture.current = { dir, x0: e.clientX, y0: e.clientY, start: latest.current };
      setActive(true);
      setExpanded(false);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const g = gesture.current;
      if (!g) return;
      const dx = e.clientX - g.x0;
      const dy = e.clientY - g.y0;
      const s = g.start;
      let { x, y, w, h } = s;
      if (!g.dir) {
        x += dx;
        y += dy;
      } else {
        if (g.dir.e) w = s.w + dx;
        if (g.dir.s) h = s.h + dy;
        if (g.dir.w) {
          w = Math.max(MIN_W, s.w - dx);
          x = s.x + s.w - w;
        }
        if (g.dir.n) {
          h = Math.max(MIN_H, s.h - dy);
          y = s.y + s.h - h;
        }
      }
      apply(clamp({ x, y, w, h }));
    },
    onPointerUp: end,
    onPointerCancel: end,
  });

  // Keyboard equivalent: arrows move, Shift + arrows resize.
  const onKeyNudge = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!step || !latest.current) return;
    e.preventDefault();
    const [sx, sy] = step.map((v) => v * 24);
    const r = latest.current;
    const next = e.shiftKey ? { ...r, w: r.w + sx, h: r.h + sy } : { ...r, x: r.x + sx, y: r.y + sy };
    const r2 = clamp(next);
    setExpanded(false);
    apply(r2);
    save(r2);
  };

  const style: React.CSSProperties | undefined =
    desktop && rect ? { left: rect.x, top: rect.y, width: rect.w, height: rect.h } : undefined;

  return { desktop, style, expanded, active, prepare, reset, toggleExpanded, bind, onKeyNudge };
}
