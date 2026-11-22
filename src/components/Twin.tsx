"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { useFloatingWindow, type Dir } from "./useFloatingWindow";

type Turn = { role: "user" | "assistant"; content: string };
type Status = "idle" | "streaming";

const OPEN_EVENT = "twin:open";

const SUGGESTIONS = [
  "What are you working on now?",
  "Tell me about your EV charging research",
  "Which power-system tools do you use?",
  "What did you do at MAPNA?",
  "What's on your GitHub?",
];

// Invisible grab zones on every edge and corner of the desktop window.
const HANDLES: { dir: Dir; className: string }[] = [
  { dir: { n: true }, className: "inset-x-4 -top-1 h-2.5 cursor-ns-resize" },
  { dir: { s: true }, className: "inset-x-4 -bottom-1 h-2.5 cursor-ns-resize" },
  { dir: { w: true }, className: "inset-y-4 -left-1 w-2.5 cursor-ew-resize" },
  { dir: { e: true }, className: "inset-y-4 -right-1 w-2.5 cursor-ew-resize" },
  { dir: { n: true, w: true }, className: "-left-1 -top-1 size-5 cursor-nwse-resize" },
  { dir: { n: true, e: true }, className: "-right-1 -top-1 size-5 cursor-nesw-resize" },
  { dir: { s: true, w: true }, className: "-bottom-1 -left-1 size-5 cursor-nesw-resize" },
  { dir: { s: true, e: true }, className: "-bottom-1 -right-1 size-5 cursor-nwse-resize" },
];

const iconButton =
  "grid size-8 place-items-center rounded-[4px] text-[#a9b5ad] transition-colors hover:bg-white/10 hover:text-white";

export function openTwin(question?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: question }));
}

export function OpenTwinButton({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" onClick={() => openTwin()} className={className}>
      {children}
    </button>
  );
}

// Just enough markdown for model replies: paragraphs, "- " bullets, **bold** and links.
const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;
const link = "font-medium text-signal underline decoration-signal/40 underline-offset-2 hover:decoration-signal";

function inline(text: string) {
  return text.split(TOKEN).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const md = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    const href = md ? md[2] : /^https?:\/\//.test(part) ? part.replace(/[.,;:]+$/, "") : null;
    if (href) {
      return (
        <Fragment key={i}>
          <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
            {md ? md[1] : href.replace(/^https?:\/\//, "")}
          </a>
          {md ? "" : part.slice(href.length)}
        </Fragment>
      );
    }
    if (/^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(part)) {
      return (
        <a key={i} href={`mailto:${part}`} className={link}>
          {part}
        </a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function Rich({ text }: { text: string }) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^\s*[-*•]\s+/.test(l))) {
          return (
            <ul key={i} className="my-2 space-y-1 ps-4">
              {lines.map((l, j) => (
                <li key={j} className="list-[square] marker:text-signal">
                  {inline(l.replace(/^\s*[-*•]\s+/, ""))}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="my-2 first:mt-0 last:mb-0">
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {inline(l)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}

export function Twin() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const turnsRef = useRef<Turn[]>([]);
  const win = useFloatingWindow();

  const show = () => {
    win.prepare();
    setOpen(true);
  };

  useEffect(() => {
    turnsRef.current = turns;
  }, [turns]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || abortRef.current) return;
    const history: Turn[] = [...turnsRef.current, { role: "user", content: question }];
    setTurns([...history, { role: "assistant", content: "" }]);
    setInput("");
    setError(null);
    setStatus("streaming");

    const controller = new AbortController();
    abortRef.current = controller;
    const append = (chunk: string) =>
      setTurns((t) => {
        const next = t.slice();
        const last = next[next.length - 1];
        next[next.length - 1] = { ...last, content: last.content + chunk };
        return next;
      });

    try {
      const res = await fetch("/api/twin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "The twin couldn't answer that. Try again.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        append(decoder.decode(value, { stream: true }));
      }
    } catch (e) {
      if (!controller.signal.aborted) {
        setError(e instanceof Error ? e.message : "The twin couldn't answer that. Try again.");
        // Drop the empty answer so the question can be retried cleanly.
        setTurns((t) => (t.at(-1)?.content ? t : t.slice(0, -1)));
      }
    } finally {
      abortRef.current = null;
      setStatus("idle");
    }
  };

  const stop = () => abortRef.current?.abort();

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  };

  // Opened from elsewhere on the page, optionally with a question.
  const openWith = useRef<(q?: string) => void>(() => {});
  useEffect(() => {
    openWith.current = (q) => {
      show();
      if (q) void send(q);
    };
  });
  useEffect(() => {
    const onOpen = (e: Event) => openWith.current((e as CustomEvent<string | undefined>).detail);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [turns, error]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(input);
    }
  };

  const streaming = status === "streaming";

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={show}
        aria-expanded={open}
        aria-controls="twin-panel"
        className={`fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-full bg-ink py-2.5 pl-3 pr-5 text-cabinet shadow-[0_18px_40px_-16px_rgba(18,20,23,0.7)] transition-[transform,opacity] duration-300 hover:-translate-y-0.5 sm:bottom-6 sm:right-6 ${
          open ? "pointer-events-none translate-y-3 opacity-0" : "opacity-100"
        }`}
      >
        <span className="grid size-8 place-items-center rounded-full bg-signal text-ink">
          <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
            <path d="M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0 3.5-4 5-2" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </span>
        <span className="text-[0.95rem] font-medium">
          Ask my digital twin
        </span>
      </button>

      <div
        id="twin-panel"
        role="dialog"
        aria-label="Chat with Danyal's digital twin"
        aria-hidden={!open}
        inert={!open}
        onKeyDown={(e) => e.key === "Escape" && close()}
        style={win.style}
        className={`screws fixed inset-0 z-50 flex flex-col bg-[#1b1e1c] text-[#e8ece6] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)] sm:inset-auto sm:rounded-[10px] sm:shadow-[0_50px_100px_-30px_rgba(18,20,23,0.85),0_0_0_1px_rgba(0,0,0,0.6)] ${
          open ? "opacity-100" : "pointer-events-none translate-y-4 scale-[0.98] opacity-0"
        } ${win.active ? "select-none" : ""}`}
      >
        {win.desktop &&
          HANDLES.map((h, i) => <div key={i} aria-hidden {...win.bind(h.dir)} className={`absolute z-10 touch-none ${h.className}`} />)}

        <header
          {...win.bind(null)}
          onDoubleClick={(e) => !(e.target as HTMLElement).closest("button") && win.toggleExpanded()}
          className={`flex items-center justify-between gap-3 px-5 pb-3 pt-7 ${
            win.desktop ? (win.active ? "cursor-grabbing" : "cursor-grab") : ""
          } touch-none select-none`}
        >
          <div>
            <p className="font-display text-lg font-bold leading-none [font-variation-settings:'wdth'_112]">Digital twin</p>
            <p className="label mt-1.5 flex items-center gap-2 text-[0.58rem] text-[#7f8c84]">
              <span className={`size-1.5 rounded-full ${streaming ? "live-dot bg-phase-2" : "bg-[#5fd38d]"}`} />
              {streaming ? "Thinking" : "Online · trained on my résumé"}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {win.desktop && (
              <>
                <button
                  type="button"
                  onKeyDown={win.onKeyNudge}
                  aria-label="Move or resize the chat window. Arrow keys move it; Shift and arrow keys resize it."
                  title="Drag the title bar to move · arrow keys to nudge"
                  className={`${iconButton} cursor-grab`}
                >
                  <svg viewBox="0 0 24 24" className="size-4" aria-hidden fill="currentColor">
                    {[7, 12, 17].flatMap((y) => [9, 15].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />))}
                  </svg>
                </button>
                <button type="button" onClick={win.reset} aria-label="Dock to the corner" title="Dock to the corner" className={iconButton}>
                  <svg viewBox="0 0 24 24" className="size-4" aria-hidden fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
                    <rect x="12" y="12" width="6" height="6" fill="currentColor" stroke="none" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={win.toggleExpanded}
                  aria-label={win.expanded ? "Restore window size" : "Expand window"}
                  title={win.expanded ? "Restore" : "Expand"}
                  className={iconButton}
                >
                  <svg viewBox="0 0 24 24" className="size-4" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    {win.expanded ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
                  </svg>
                </button>
              </>
            )}
            <button type="button" onClick={close} aria-label="Close chat" title="Close" className={iconButton}>
              <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </header>

        <div
          ref={logRef}
          aria-live="polite"
          aria-busy={streaming}
          className="mx-3 flex-1 overflow-y-auto overscroll-contain rounded-[4px] bg-[#0d1210] px-4 py-5 ring-1 ring-black [background-image:linear-gradient(to_right,rgba(140,170,155,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(140,170,155,0.06)_1px,transparent_1px)] [background-size:24px_24px]"
        >
          {turns.length === 0 ? (
            <div className="mx-auto max-w-3xl">
              <p className="label mb-2 text-[0.58rem] text-signal">Twin</p>
              <p className="text-[0.95rem] leading-relaxed">
                I&apos;m Danyal&apos;s digital twin, built from my résumé. Ask about my roles, research, tools or
                education.
              </p>
              <div className="mt-6 flex flex-col items-start gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void send(s)}
                    className="rounded-[3px] border border-white/15 px-3 py-2 text-left text-sm text-[#c9d3cc] transition-colors hover:border-signal hover:text-white"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ol className="mx-auto max-w-3xl space-y-5">
              {turns.map((t, i) => {
                const pending = streaming && i === turns.length - 1 && t.role === "assistant";
                return (
                  <li key={i}>
                    <p className={`label mb-1.5 text-[0.58rem] ${t.role === "user" ? "text-[#7f8c84]" : "text-signal"}`}>
                      {t.role === "user" ? "You" : "Twin"}
                    </p>
                    <div
                      dir="auto"
                      className={`text-[0.95rem] leading-relaxed ${
                        t.role === "user" ? "border-s-2 border-white/20 ps-3 text-[#c9d3cc]" : ""
                      }`}
                    >
                      {t.role === "assistant" ? <Rich text={t.content} /> : t.content}
                      {pending && (
                        <span aria-hidden className="live-dot ms-0.5 inline-block h-[1em] w-[0.5em] translate-y-[0.15em] bg-signal" />
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
          {error && (
            <p role="alert" className="mx-auto mt-5 max-w-3xl rounded-[3px] border border-phase-1/50 bg-phase-1/10 px-3 py-2 text-sm text-[#ffb4a2]">
              {error}
            </p>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
          className="px-3 pb-3 pt-3"
        >
          <div className="flex items-end gap-2 rounded-[4px] bg-[#0d1210] p-2 ring-1 ring-black focus-within:ring-signal">
            <label htmlFor="twin-input" className="sr-only">
              Ask a question
            </label>
            <textarea
              id="twin-input"
              ref={inputRef}
              dir="auto"
              rows={1}
              value={input}
              maxLength={1500}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Ask about my career…"
              className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-[0.95rem] text-white placeholder:text-[#7f8c84] focus-visible:shadow-none focus-visible:outline-none [field-sizing:content]"
            />
            {streaming ? (
              <button
                type="button"
                onClick={stop}
                className="label shrink-0 rounded-[3px] border border-white/25 px-3 py-2.5 text-[0.62rem] text-white hover:bg-white/10"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="label shrink-0 rounded-[3px] bg-signal px-3.5 py-2.5 text-[0.62rem] text-ink transition-opacity disabled:opacity-40"
              >
                Ask
              </button>
            )}
          </div>
          <p className="label mt-2.5 px-1 text-[0.54rem] leading-relaxed text-[#7f8c84]">
            AI answers from my résumé and can be wrong. For anything important, email me.
          </p>
        </form>
        {win.desktop && (
          <svg aria-hidden viewBox="0 0 10 10" className="pointer-events-none absolute bottom-1.5 right-1.5 size-2.5 text-[#5c665f]">
            <path d="M9 1L1 9M9 5L5 9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        )}
      </div>
    </>
  );
}
