export interface SnapPlanResult {
  title: string | null;
  date: string | null; // YYYY-MM-DD
  start_time: string | null; // HH:MM
  end_time: string | null; // HH:MM
  location: string | null;
  description: string | null;
  confidence: number;
  missing_fields: string[];
  raw_text?: string;
}

const GEMINI_KEY_STORAGE = "lifeos_gemini_api_key";
const GEMINI_MODEL = "gemini-flash-latest";

export function getSavedGeminiKey(): string {
  if (typeof window === "undefined") return "";
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) || "";
  } catch {
    return "";
  }
}

export function saveGeminiKey(key: string): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
    } else {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    }
  } catch {
    // ignore storage errors
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const idx = result.indexOf(",");
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(reader.error || new Error("Failed to read image"));
    reader.readAsDataURL(file);
  });
}

function parseJsonResponse(raw: string): SnapPlanResult | null {
  let cleaned = raw.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
  }
  try {
    const parsed = JSON.parse(cleaned) as Partial<SnapPlanResult>;
    return {
      title: parsed.title ?? null,
      date: parsed.date ?? null,
      start_time: parsed.start_time ?? null,
      end_time: parsed.end_time ?? null,
      location: parsed.location ?? null,
      description: parsed.description ?? null,
      confidence: typeof parsed.confidence === "number" ? parsed.confidence : 0,
      missing_fields: Array.isArray(parsed.missing_fields) ? parsed.missing_fields : [],
      raw_text: parsed.raw_text || "",
    };
  } catch {
    return null;
  }
}

export async function chatWithGemini(
  prompt: string,
  context: Record<string, unknown>
): Promise<{ reply: string | null; source: "gemini-direct" | "none"; error?: string }> {
  const apiKey = getSavedGeminiKey().trim();
  if (!apiKey) {
    return { reply: null, source: "none" };
  }

  try {
    const systemPrompt = [
      "You are LifeAI, a concise, helpful personal operating system assistant inside LifeOS.",
      "Use the user's real workspace context JSON below to give practical, grounded answers.",
      "Never invent tasks, events, or transactions that are not in the context.",
      "",
      `USER_CONTEXT:\n${JSON.stringify(context, null, 2)}`,
    ].join("\n");

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!resp.ok) {
      const errBody = await resp.text();
      return {
        reply: null,
        source: "gemini-direct",
        error: `Gemini API error (${resp.status}). ${errBody.slice(0, 140)}`,
      };
    }

    const data = await resp.json();
    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text || "")
        .join("\n")
        .trim() || "";

    return {
      reply: reply || "I didn't receive a response from Gemini. Please try again.",
      source: "gemini-direct",
    };
  } catch (err) {
    return {
      reply: null,
      source: "gemini-direct",
      error: err instanceof Error ? err.message : "Network error calling Gemini API.",
    };
  }
}

export async function extractEventFromImage(file: File): Promise<{
  result: SnapPlanResult | null;
  source: "backend" | "gemini-direct" | "none";
  error?: string;
}> {
  // 1. Try local/configured FastAPI backend first
  const apiBase =
    (typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_URL) ||
    "http://localhost:8000";

  try {
    const form = new FormData();
    form.append("file", file);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4000);
    const resp = await fetch(`${apiBase}/api/v1/snapplan/extract`, {
      method: "POST",
      body: form,
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (resp.ok) {
      const data = (await resp.json()) as SnapPlanResult;
      if (data && (data.title || data.date || data.location || data.confidence > 0)) {
        return { result: data, source: "backend" };
      }
    }
  } catch {
    // Backend unavailable (e.g., static Cloudflare deployment) — try browser Gemini key
  }

  // 2. Fallback: Direct Gemini Vision call using user's browser-local key
  const apiKey = getSavedGeminiKey().trim();
  if (!apiKey) {
    return { result: null, source: "none" };
  }

  try {
    const base64 = await fileToBase64(file);
    const instruction = [
      "Extract calendar event details from this screenshot/ticket/poster.",
      "Carefully read ALL visible text including dates like '24 Dec 2026', venues, titles, pass codes, etc.",
      "Convert any clearly visible date into YYYY-MM-DD format.",
      "IMPORTANT: Never invent or guess missing times or fields. If a field is not visibly shown, return null for it and list it in missing_fields.",
      "Respond ONLY with valid JSON matching this exact schema:",
      '{"title": string|null, "date": "YYYY-MM-DD"|null, "start_time": "HH:MM"|null, "end_time": "HH:MM"|null, "location": string|null, "description": string|null, "confidence": number (0.0 to 1.0), "missing_fields": string[], "raw_text": string}',
    ].join(" ");

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                { text: instruction },
                { inlineData: { mimeType: file.type || "image/png", data: base64 } },
              ],
            },
          ],
        }),
      }
    );

    if (!resp.ok) {
      const errBody = await resp.text();
      return {
        result: null,
        source: "gemini-direct",
        error: `Gemini API error (${resp.status}). Check your API key. ${errBody.slice(0, 120)}`,
      };
    }

    const data = await resp.json();
    const rawText =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text || "")
        .join("\n") || "";

    const parsed = parseJsonResponse(rawText);
    if (!parsed) {
      return {
        result: null,
        source: "gemini-direct",
        error: "Could not parse structured event JSON from Gemini response.",
      };
    }
    return { result: parsed, source: "gemini-direct" };
  } catch (err) {
    return {
      result: null,
      source: "gemini-direct",
      error: err instanceof Error ? err.message : "Network error calling Gemini API.",
    };
  }
}
