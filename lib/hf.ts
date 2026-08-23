/** Thin client for Hugging Face's router (OpenAI-compatible chat completions).
 *  Used only for the human-readable rationale layered on top of the classifier's
 *  score — the score itself never depends on this call succeeding. */
import { hfFetch } from "@/lib/hfPool";

const HF_ROUTER_URL = "https://router.huggingface.co/v1/chat/completions";
const DEFAULT_MODEL = process.env.HF_CHAT_MODEL || "meta-llama/Llama-3.1-8B-Instruct:novita";
const DEFAULT_VISION_MODEL = process.env.HF_VISION_MODEL || "Qwen/Qwen2.5-VL-72B-Instruct";

/** Set whenever an HF call fails after exhausting every token in the pool —
 *  lets a caller distinguish "every account's shared credit is empty" from
 *  a genuine content/parsing problem. */
export type HfFailureReason = "credits" | "error" | null;
let lastFailureReason: HfFailureReason = null;
export function getLastHfFailureReason(): HfFailureReason {
  return lastFailureReason;
}

export async function hfChat(
  messages: { role: "system" | "user" | "assistant"; content: string }[],
  opts: { maxTokens?: number; temperature?: number; model?: string } = {}
): Promise<string | null> {
  try {
    const res = await hfFetch(HF_ROUTER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: opts.model || DEFAULT_MODEL,
        messages,
        max_tokens: opts.maxTokens ?? 220,
        temperature: opts.temperature ?? 0.4,
      }),
      signal: AbortSignal.timeout(20_000),
    });

    if (!res.ok) {
      console.error("HF router error", res.status, await res.text());
      lastFailureReason = res.status === 402 ? "credits" : "error";
      return null;
    }

    const data = await res.json();
    lastFailureReason = null;
    return data?.choices?.[0]?.message?.content?.trim() ?? null;
  } catch (err) {
    console.error("HF router call failed", err);
    lastFailureReason = "error";
    return null;
  }
}

/** OCR/transcription via a vision-capable chat model — for scanned or
 *  photographed resumes with no text layer to extract directly. */
export async function hfVisionExtract(
  base64Image: string,
  mimeType: string,
  opts: { model?: string } = {}
): Promise<string | null> {
  try {
    const res = await hfFetch(HF_ROUTER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: opts.model || DEFAULT_VISION_MODEL,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Transcribe every word of this resume image exactly as written, preserving section structure. Output only the transcribed text, no commentary.",
              },
              { type: "image_url", image_url: { url: `data:${mimeType};base64,${base64Image}` } },
            ],
          },
        ],
        max_tokens: 1800,
        temperature: 0.1,
      }),
      signal: AbortSignal.timeout(45_000),
    });

    if (!res.ok) {
      console.error("HF vision router error", res.status, await res.text());
      lastFailureReason = res.status === 402 ? "credits" : "error";
      return null;
    }

    const data = await res.json();
    lastFailureReason = null;
    return data?.choices?.[0]?.message?.content?.trim() ?? null;
  } catch (err) {
    console.error("HF vision router call failed", err);
    lastFailureReason = "error";
    return null;
  }
}
