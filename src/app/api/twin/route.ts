import { serverEnv } from "@/lib/server-env";
import { systemPrompt } from "@/lib/twin-prompt";

// Leaves headroom over TIMEOUT_MS so serverless hosts (Vercel) never cut a reply short.
export const maxDuration = 60;

// Any OpenAI-compatible chat endpoint. Configured from the project root .env:
// OPENAI_API_KEY + OPENAI_API_BASE + DDR_ROUTER_MODEL, with OpenRouter as a fallback.
function provider() {
  const env = serverEnv;
  const openaiKey = env("OPENAI_API_KEY");
  if (openaiKey) {
    return {
      name: "OpenAI-compatible API",
      key: openaiKey,
      base: env("OPENAI_API_BASE") || "https://api.openai.com/v1",
      model: env("TWIN_MODEL") || env("DDR_ROUTER_MODEL") || "gpt-4o-mini",
      keyVar: "OPENAI_API_KEY",
    };
  }
  const openrouterKey = env("OPENROUTER_API_KEY");
  if (openrouterKey) {
    return {
      name: "OpenRouter",
      key: openrouterKey,
      base: env("OPENROUTER_BASE_URL") || "https://openrouter.ai/api/v1",
      model: env("TWIN_MODEL") || env("OPENROUTER_MODEL") || "anthropic/claude-haiku-5.5",
      keyVar: "OPENROUTER_API_KEY",
    };
  }
  return null;
}

const MAX_TURNS = 16;
const MAX_CHARS = 1500;
const TIMEOUT_MS = 45_000;

// Simple per-IP limit so a public deployment can't drain the key.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 30;
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_REQUESTS;
}

type Turn = { role: "user" | "assistant"; content: string };

function parseTurns(body: unknown): Turn[] | null {
  const messages = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(messages) || messages.length === 0) return null;
  const turns: Turn[] = [];
  for (const m of messages.slice(-MAX_TURNS)) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") return null;
    const content = m.content.trim().slice(0, MAX_CHARS);
    if (content) turns.push({ role: m.role, content });
  }
  if (turns.at(-1)?.role !== "user") return null;
  return turns;
}

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const api = provider();
  if (!api) return fail(503, "The twin is offline: no OPENAI_API_KEY is set on the server.");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (limited(ip)) return fail(429, "That's a lot of questions. Wait a few minutes and try again.");

  const turns = parseTurns(await req.json().catch(() => null));
  if (!turns) return fail(400, "Send a question to ask the twin.");

  const upstream = await fetch(`${api.base.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${api.key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: api.model,
      stream: true,
      temperature: 0.2,
      max_tokens: 700,
      messages: [{ role: "system", content: systemPrompt() }, ...turns],
    }),
    // Stop if the visitor leaves or the provider stalls.
    signal: AbortSignal.any([req.signal, AbortSignal.timeout(TIMEOUT_MS)]),
  }).catch(() => null);

  if (!upstream) return fail(504, `The ${api.name} didn't respond. Try again in a moment.`);
  if (!upstream.ok || !upstream.body) {
    console.error(`${api.name} error`, upstream.status, await upstream.text().catch(() => ""));
    if (upstream.status === 401) return fail(502, `The ${api.name} rejected the key. Check ${api.keyVar}.`);
    if (upstream.status === 402) return fail(502, "The AI account is out of credits.");
    if (upstream.status === 429) return fail(429, "The model is busy right now. Try again in a moment.");
    return fail(502, "The twin couldn't answer that. Try again.");
  }

  // Re-emit the SSE stream as plain text deltas. This drains the upstream in one loop:
  // many chunks carry no text (avalai opens with `"choices": []`), and a pull() that
  // returns without enqueueing is never called again, which stalls the stream.
  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let cancelled = false;

  // Returns false once the answer is complete.
  const relay = (line: string, emit: (text: string) => void) => {
    // Lines starting with ":" are keep-alive comments.
    if (!line.startsWith("data:")) return true;
    const data = line.slice(5).trim();
    if (data === "[DONE]") return false;
    try {
      const chunk = JSON.parse(data);
      if (chunk.error) {
        console.error(`${api.name} stream error`, chunk.error);
        emit("\n\n(The connection dropped mid-answer. Ask again to retry.)");
        return false;
      }
      const choice = chunk.choices?.[0];
      if (choice?.delta?.content) emit(choice.delta.content);
      return !choice?.finish_reason;
    } catch {
      return true; // Partial or non-JSON line.
    }
  };

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (text: string) => controller.enqueue(encoder.encode(text));
      let buffer = "";
      try {
        read: for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) if (!relay(line, emit)) break read;
        }
      } catch (e) {
        if (cancelled) return;
        console.error(`${api.name} stream failed`, e);
        emit("\n\n(The answer timed out. Ask again to retry.)");
      }
      if (cancelled) return;
      controller.close();
      reader.cancel().catch(() => {});
    },
    cancel() {
      cancelled = true;
      return reader.cancel();
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
