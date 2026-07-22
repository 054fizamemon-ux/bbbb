// Server-only Groq client. Never import this from client components — the API
// key must stay on the server.

import type { Report } from "@/lib/types";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export class GroqError extends Error {
  status: number;
  detail?: string;
  constructor(status: number, message: string, detail?: string) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

// Pull a JSON object out of the model's text, tolerating stray fences/prose.
function parseModelJson(text: string): Report {
  if (!text) throw new Error("Empty model response");
  let t = text.trim();
  t = t.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  try {
    return JSON.parse(t) as Report;
  } catch {
    const first = t.indexOf("{");
    const last = t.lastIndexOf("}");
    if (first !== -1 && last !== -1 && last > first) {
      return JSON.parse(t.slice(first, last + 1)) as Report;
    }
    throw new Error("Model did not return valid JSON");
  }
}

export async function runGroqCheck(systemPrompt: string, userMessage: string): Promise<Report> {
  const apiKey = process.env.GROQ_API_KEY || "";
  const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

  if (!apiKey) {
    throw new GroqError(
      500,
      "No GROQ_API_KEY set. Copy .env.example to .env.local and add your key, then restart the dev server."
    );
  }

  let res: Response;
  try {
    res = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
        temperature: 0.1,
        max_tokens: 4096,
        response_format: { type: "json_object" },
      }),
    });
  } catch {
    throw new GroqError(502, "Could not reach Groq. Check your network connection.");
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    const message =
      res.status === 401
        ? "Your API key looks invalid."
        : res.status === 404
        ? `Model "${model}" may not exist — check console.groq.com/docs/models and set GROQ_MODEL.`
        : res.status === 429
        ? "Rate limit hit — wait a moment and try again."
        : "See server logs for details.";
    throw new GroqError(502, `Groq returned ${res.status}. ${message}`, detail.slice(0, 500));
  }

  try {
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content || "";
    const report = parseModelJson(content);
    report.model = model;
    return report;
  } catch {
    throw new GroqError(
      502,
      "The model's response could not be parsed. Try again — if it keeps happening, try a different GROQ_MODEL."
    );
  }
}
