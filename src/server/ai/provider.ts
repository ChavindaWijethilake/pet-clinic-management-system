import "server-only";
import Anthropic from "@anthropic-ai/sdk";

/**
 * Provider-independent text generation used by the AI features.
 * The provider is chosen with environment variables, so it can be changed
 * without touching the features. Keys never leave the server.
 */

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface GenerateRequest {
  system: string;
  messages: ChatMessage[];
  maxTokens?: number;
}

export type GenerateResult =
  | { ok: true; text: string }
  | { ok: false; reason: "UNAVAILABLE" | "REFUSED" | "RATE_LIMITED" | "ERROR" };

export interface AiProvider {
  generate(request: GenerateRequest): Promise<GenerateResult>;
}

class AnthropicProvider implements AiProvider {
  private client: Anthropic;
  constructor(
    apiKey: string,
    private model: string,
  ) {
    this.client = new Anthropic({ apiKey, timeout: 60_000, maxRetries: 2 });
  }

  async generate({ system, messages, maxTokens = 8000 }: GenerateRequest): Promise<GenerateResult> {
    try {
      const response = await this.client.beta.messages.create({
        model: this.model,
        max_tokens: maxTokens,
        system,
        messages,
        output_config: { effort: "medium" },
        // If a safety classifier declines, the API retries on a suitable fallback model.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
      });
      if (response.stop_reason === "refusal") return { ok: false, reason: "REFUSED" };
      const text = response.content
        .flatMap((block) => (block.type === "text" ? [block.text] : []))
        .join("\n")
        .trim();
      return text ? { ok: true, text } : { ok: false, reason: "ERROR" };
    } catch (error) {
      if (error instanceof Anthropic.RateLimitError) return { ok: false, reason: "RATE_LIMITED" };
      if (error instanceof Anthropic.APIError) {
        console.error("AI provider error", { status: error.status });
      } else {
        console.error("AI provider request failed", error instanceof Error ? error.message : error);
      }
      return { ok: false, reason: "ERROR" };
    }
  }
}

let cached: AiProvider | null | undefined;

/** Returns the configured provider, or null when AI is not configured. */
export function getAiProvider(): AiProvider | null {
  if (cached !== undefined) return cached;
  const provider = process.env.AI_PROVIDER?.trim().toLowerCase();
  const apiKey = process.env.AI_API_KEY?.trim();
  if (provider === "anthropic" && apiKey) {
    cached = new AnthropicProvider(apiKey, process.env.AI_MODEL?.trim() || "claude-opus-5-5");
  } else {
    cached = null;
  }
  return cached;
}
