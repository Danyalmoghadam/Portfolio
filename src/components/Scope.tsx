"use client";

import { useEffect, useRef } from "react";

// Three-phase oscilloscope. Each phase is one strand of the work, 120° apart.
const CHANNELS = [
  { id: "L1", label: "Power systems", color: "#ff5a36", shift: 0 },
  { id: "L2", label: "Machine learning", color: "#ffd21f", shift: (2 * Math.PI) / 3 },
  { id: "L3", label: "Teaching", color: "#3d9bff", shift: (4 * Math.PI) / 3 },
];

const CYCLES = 2.5; // 50 Hz over 10 divisions = 5 ms / div
const AMPLITUDE = 0.36; // fraction of the screen height
const SPEED = 0.55; // cycles per second, slowed down so it reads as 50 Hz without strobing
const SWEEP_MS = 1500;

export function Scope() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readoutRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const sumRef = useRef<HTMLSpanElement>(null);
  const cursor = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    const start = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const grid = () => {
      ctx.strokeStyle = "rgba(140, 170, 155, 0.12)";
      ctx.lineWidth = 1;
      const cols = 10;
      const rows = 8;
      ctx.beginPath();
      for (let i = 1; i < cols; i++) {
        const x = Math.round((w / cols) * i) + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let j = 1; j < rows; j++) {
        const y = Math.round((h / rows) * j) + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Minor ticks along the centre axes.
      ctx.strokeStyle = "rgba(140, 170, 155, 0.28)";
      ctx.beginPath();
      const cx = Math.round(w / 2) + 0.5;
      const cy = Math.round(h / 2) + 0.5;
      for (let x = 0; x < w; x += w / 50) {
        ctx.moveTo(x, cy - 3);
        ctx.lineTo(x, cy + 3);
      }
      for (let y = 0; y < h; y += h / 40) {
        ctx.moveTo(cx - 3, y);
        ctx.lineTo(cx + 3, y);
      }
      ctx.stroke();
    };

    const value = (x: number, t: number, shift: number) =>
      Math.sin(2 * Math.PI * (CYCLES * (x / w) - SPEED * t) - shift);

    const draw = (now: number) => {
      const t = reduce ? 0 : (now - start) / 1000;
      const sweep = reduce ? 1 : Math.min(1, (now - start) / SWEEP_MS);
      const eased = 1 - Math.pow(1 - sweep, 3);
      const mid = h / 2;
      const amp = h * AMPLITUDE;

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#0d1210";
      ctx.fillRect(0, 0, w, h);
      grid();

      ctx.globalCompositeOperation = "lighter";
      const limit = w * eased;
      for (const ch of CHANNELS) {
        ctx.beginPath();
        for (let x = 0; x <= limit; x += 2) {
          const y = mid - value(x, t, ch.shift) * amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        // Phosphor bloom, then the crisp beam.
        ctx.strokeStyle = ch.color;
        ctx.globalAlpha = 0.18;
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.75;
        ctx.stroke();
      }

      // Beam head during the opening sweep.
      if (sweep < 1) {
        for (const ch of CHANNELS) {
          const y = mid - value(limit, t, ch.shift) * amp;
          ctx.fillStyle = ch.color;
          ctx.beginPath();
          ctx.arc(limit, y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalCompositeOperation = "source-over";
      const probe = cursor.current;
      if (probe !== null && sweep >= 1) {
        const x = probe * w;
        ctx.strokeStyle = "rgba(232, 236, 230, 0.55)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
        ctx.stroke();
        ctx.setLineDash([]);
        let sum = 0;
        CHANNELS.forEach((ch, i) => {
          const v = value(x, t, ch.shift);
          sum += v;
          const y = mid - v * amp;
          ctx.fillStyle = "#0d1210";
          ctx.strokeStyle = ch.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          const el = readoutRefs.current[i];
          if (el) el.textContent = `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(2)} pu`;
        });
        // A balanced three-phase system always sums to zero.
        if (sumRef.current) sumRef.current.textContent = `Σ ${Math.abs(sum).toFixed(2)} pu`;
      } else {
        if (sumRef.current) sumRef.current.textContent = "Hover to probe";
        // Without a probe, show RMS: the steady-state reading.
        readoutRefs.current.forEach((el) => {
          if (el) el.textContent = "0.71 pu rms";
        });
      }
    };

    const loop = (now: number) => {
      if (visible) draw(now);
      raf = requestAnimationFrame(loop);
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(canvas);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const probe = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    cursor.current = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  };

  return (
    <figure className="screws relative rounded-[10px] bg-[#1b1e1c] p-3 pt-8 text-[#c9d3cc] shadow-[0_1px_0_rgba(255,255,255,0.5)_inset,0_30px_60px_-30px_rgba(18,20,23,0.6)] sm:p-4 sm:pt-9">
      <div className="label absolute inset-x-7 top-2.5 flex justify-between gap-4 whitespace-nowrap text-[0.6rem] text-[#7f8c84]">
        <span className="flex gap-4">
          <span>50 Hz</span>
          <span>120° apart</span>
          <span className="hidden sm:inline lg:hidden xl:inline">5 ms / div</span>
        </span>
        <span ref={sumRef} className="hidden text-[#a9b5ad] [@media(hover:hover)]:inline">
          Hover to probe
        </span>
      </div>
      <div className="overflow-hidden rounded-[4px] ring-1 ring-black">
        <canvas
          ref={canvasRef}
          className="block aspect-[16/10] w-full cursor-crosshair touch-none"
          onPointerMove={probe}
          onPointerDown={probe}
          onPointerLeave={() => (cursor.current = null)}
          role="img"
          aria-label="Animated oscilloscope showing three sine waves, 120 degrees apart, labelled power systems, machine learning and teaching."
        />
      </div>
      <figcaption className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
        {CHANNELS.map((ch, i) => (
          <div key={ch.id} className="min-w-0 border-t-2 pt-2" style={{ borderColor: ch.color }}>
            <div className="label flex items-center gap-1.5 text-[0.6rem]" style={{ color: ch.color }}>
              {ch.id}
            </div>
            <div className="truncate text-[0.8rem] font-medium leading-tight text-[#e8ece6] sm:text-sm">
              {ch.label}
            </div>
            <span
              ref={(el) => {
                readoutRefs.current[i] = el;
              }}
              className="label block text-[0.6rem] tabular-nums text-[#7f8c84]"
            >
              0.71 pu rms
            </span>
          </div>
        ))}
      </figcaption>
    </figure>
  );
}
