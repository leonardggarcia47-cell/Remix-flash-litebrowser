export interface MeshConnectionConfig {
  baseUrl: string;
  apiKey?: string;
  timeoutMs?: number;
}

export interface ConnectionResult<T> {
  ok: boolean;
  source: "live" | "fallback";
  data?: T;
  error?: string;
}

export class MeshConnection {
  private readonly baseUrl: string;
  private readonly apiKey?: string;
  private readonly timeoutMs: number;
  private circuitOpenUntil = 0;

  constructor(config: MeshConnectionConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, "");
    this.apiKey = config.apiKey;
    this.timeoutMs = config.timeoutMs ?? 8000;
  }

  private isCircuitOpen(): boolean {
    return Date.now() < this.circuitOpenUntil;
  }

  private tripCircuit(cooldownMs = 30_000): void {
    this.circuitOpenUntil = Date.now() + cooldownMs;
  }

  async request<T>(
    path: string,
    init: RequestInit = {},
    fallbackData?: T
  ): Promise<ConnectionResult<T>> {
    if (this.isCircuitOpen()) {
      return {
        ok: fallbackData !== undefined,
        source: "fallback",
        data: fallbackData,
        error: "Connection circuit open; using deterministic fallback",
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(init.headers as Record<string, string> | undefined),
      };

      if (this.apiKey) {
        headers.Authorization = `Bearer ${this.apiKey}`;
      }

      const res = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers,
        signal: controller.signal,
      });

      if (res.status === 401 || res.status === 403) {
        this.tripCircuit(60_000);
        return {
          ok: fallbackData !== undefined,
          source: "fallback",
          data: fallbackData,
          error: `Authentication failed (${res.status})`,
        };
      }

      if (!res.ok) {
        const bodyText = await res.text().catch(() => "");
        return {
          ok: fallbackData !== undefined,
          source: "fallback",
          data: fallbackData,
          error: `Upstream error ${res.status}: ${bodyText || res.statusText}`,
        };
      }

      const data = (await res.json()) as T;
      return { ok: true, source: "live", data };
    } catch (err) {
      this.tripCircuit(15_000);
      return {
        ok: fallbackData !== undefined,
        source: "fallback",
        data: fallbackData,
        error: err instanceof Error ? err.message : "Network error",
      };
    } finally {
      clearTimeout(timer);
    }
  }
}
