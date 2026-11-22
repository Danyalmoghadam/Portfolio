import { systemPrompt } from "@/lib/twin-prompt";

const OPENROUTER_URL = `${process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1"}/chat/completions`;
const DEFAULT_MODEL = "anthropic/claude-haiku-5.5";

const MAX_TURNS = 16;
const MAX_CHARS = 1500;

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
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return fail(503, "The twin is offline: OPENROUTER_API_KEY isn't set on the server.");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (limited(ip)) return fail(429, "That's a lot of questions. Wait a few minutes and try again.");

  const turns = parseTurns(await req.json().catch(() => null));
  if (!turns) return fail(400, "Send a question to ask the twin.");

  const upstream = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "HTTP-Referer": req.headers.get("origin") ?? "http://localhost:3000",
      "X-Title": "Danyal Moghadam Doust - Digital Twin",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || DEFAULT_MODEL,
      stream: true,
      temperature: 0.4,
      max_tokens: 700,
      messages: [{ role: "system", content: systemPrompt() }, ...turns],
    }),
    signal: req.signal,
  }).catch(() => null);

  if (!upstream) return fail(502, "Couldn't reach OpenRouter. Check the server's connection and try again.");
  if (!upstream.ok || !upstream.body) {
    console.error("OpenRouter error", upstream.status, await upstream.text().catch(() => ""));
    if (upstream.status === 401) return fail(502, "OpenRouter rejected the API key. Check OPENROUTER_API_KEY.");
    if (upstream.status === 402) return fail(502, "The OpenRouter account is out of credits.");
    if (upstream.status === 429) return fail(429, "The model is busy right now. Try again in a moment.");
    return fail(502, "The twin couldn't answer that. Try again.");
  }

  // Re-emit OpenRouter's SSE stream as plain text deltas.
  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";

  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) {
        controller.close();
        return;
      }
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        // Lines starting with ":" are OpenRouter keep-alive comments.
        if (!line.startsWith("data: ")) continue;
        const data = line.slice(6).trim();
        if (data === "[DONE]") {
          controller.close();
          await reader.cancel();
          return;
        }
        try {
          const chunk = JSON.parse(data);
          if (chunk.error) {
            console.error("OpenRouter stream error", chunk.error);
            controller.enqueue(encoder.encode("\n\n(The connection dropped mid-answer. Ask again to retry.)"));
            controller.close();
            await reader.cancel();
            return;
          }
          const delta = chunk.choices?.[0]?.delta?.content;
          if (delta) controller.enqueue(encoder.encode(delta));
        } catch {
          // Ignore partial or non-JSON lines.
        }
      }
    },
    cancel() {
      return reader.cancel();
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
