import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { users, type Role } from "@/db/schema";

type Handler<P> = (req: Request, ctx: { params: Promise<P> }) => Promise<Response>;

/** A minimal browser stand-in: keeps cookies between calls to route handlers. */
export class Client {
  private cookies = new Map<string, string>();

  async call<P = Record<string, never>>(
    handler: Handler<P>,
    opts: { method?: string; body?: unknown; rawBody?: string; params?: P; url?: string; headers?: Record<string, string> } = {},
  ): Promise<{ status: number; data: any; headers: Headers }> {
    const method = opts.method ?? (opts.body !== undefined || opts.rawBody !== undefined ? "POST" : "GET");
    const headers: Record<string, string> = { host: "likya.test", ...opts.headers };
    if (this.cookies.size) headers.cookie = [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; ");
    let body: string | undefined;
    if (opts.rawBody !== undefined) body = opts.rawBody;
    else if (opts.body !== undefined) body = JSON.stringify(opts.body);
    if (body !== undefined) headers["content-type"] = "application/json";

    const res = await handler(new Request(opts.url ?? "http://likya.test/api/test", { method, headers, body }), {
      params: Promise.resolve((opts.params ?? {}) as P),
    });
    for (const line of res.headers.getSetCookie()) {
      const [pair] = line.split(";");
      const idx = pair.indexOf("=");
      const name = pair.slice(0, idx);
      const value = pair.slice(idx + 1);
      if (/Max-Age=0/.test(line) || value === "") this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
    const text = await res.text();
    let data: any = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    return { status: res.status, data, headers: res.headers };
  }

  cookie(name: string): string | undefined {
    return this.cookies.get(name);
  }

  setCookie(name: string, value: string): void {
    this.cookies.set(name, value);
  }
}

let counter = 0;
export const uniqueEmail = (label = "player") => `${label}-${Date.now()}-${++counter}@likya.test`;
export const TEST_PASSWORD = "integration-test-passphrase";

export async function setRole(userId: string, role: Role): Promise<void> {
  await getDb().update(users).set({ role }).where(eq(users.id, userId));
}
