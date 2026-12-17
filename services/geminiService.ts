import { TokenCount } from '../types';

export interface GenerationResult {
  tokenCount: TokenCount;
}

/**
 * Unified page generation — streams from /api/generate backend server
 * - If currentPageHtml is provided → edit mode (update based on prompt)
 * - If currentPageHtml is null → create mode (generate from scratch)
 * 
 * Yields HTML chunks as they stream in.
 * After the stream completes, yields __META__{...}
 */
export async function* streamPageGeneration(
  prompt: string,
  currentPageHtml: string | null = null,
  isGrounded: boolean = false,
  abortSignal?: AbortSignal,
  formState?: Array<{ name: string; type: string; value: string }>,
  isMobile: boolean = false,
): AsyncGenerator<string> {
  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt,
        currentPageHtml,
        isGrounded,
        formState,
        isMobile,
      }),
      signal: abortSignal,
    });

    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    if (!response.body) {
      throw new Error("No response body available from generation API");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      let currentEvent = "message";
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith("event:")) {
          currentEvent = trimmed.slice(6).trim();
        } else if (trimmed.startsWith("data:")) {
          const rawData = trimmed.slice(5).trim();
          try {
            const parsed = JSON.parse(rawData);
            if (currentEvent === "token") {
              yield `__TOKEN__${JSON.stringify(parsed)}`;
            } else if (currentEvent === "chunk") {
              if (parsed.text) {
                yield parsed.text;
              }
            } else if (currentEvent === "meta") {
              yield `__META__${JSON.stringify(parsed)}`;
            }
          } catch (e) {
            // raw text fallback
            if (rawData) {
              yield rawData;
            }
          }
        }
      }
    }
  } catch (error: any) {
    if (abortSignal?.aborted) {
      return;
    }
    console.warn("Gemini Stream notice:", error?.message || error);
    yield `<div class="p-8 text-amber-500 bg-zinc-900 min-h-screen">
      <h1 class="text-2xl font-bold mb-2">Connection Notice</h1>
      <p class="text-zinc-400">Stream reconnecting or fallback: ${error?.message || 'Error occurred'}</p>
    </div>`;
  }
}
