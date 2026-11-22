import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

// The AI credentials live in the project root's .env, one level above this app.
// Real environment variables win; the file only fills in what's missing.

let fileEnv: Record<string, string> | null = null;

function parse(text: string) {
  const env: Record<string, string> = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq < 1) continue;
    const key = line.slice(0, eq).trim().replace(/^export\s+/, "");
    let value = line.slice(eq + 1).trim();
    if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1);
    else value = value.replace(/\s+#.*$/, "");
    env[key] = value;
  }
  return env;
}

export function serverEnv(key: string): string | undefined {
  if (process.env[key]) return process.env[key];
  if (!fileEnv) {
    try {
      fileEnv = parse(readFileSync(path.resolve(process.cwd(), "..", ".env"), "utf8"));
    } catch {
      fileEnv = {};
    }
  }
  return fileEnv[key] || undefined;
}
