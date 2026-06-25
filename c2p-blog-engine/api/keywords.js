import { callClaude, parseJson, readBody, cors } from "./_lib.js";

export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  try {
    const { businesses = [] } = await readBody(req);
    const biz = (Array.isArray(businesses) ? businesses : []).join(", ") || "general business";

    const system =
      "You are an SEO and GEO (generative engine optimization) strategist. You return ONLY valid JSON, no prose, no markdown fences.";
    const prompt = `For a business in: ${biz}.
Return a JSON array of 12 blog keyword opportunities that (a) a new/growing blog could realistically rank for on Google and (b) AI answer engines (ChatGPT, Perplexity, Google AI Overviews) would cite. Mix informational and commercial intent, include long-tail and a couple of local-intent terms.
Each item: {"keyword":string,"intent":"informational"|"commercial"|"local","volume_hint":"low"|"medium"|"high","difficulty_hint":"low"|"medium"|"high","geo_note":string (one short line on why an AI engine would surface this)}.
Return ONLY the JSON array.`;

    const out = await callClaude({ system, prompt, maxTokens: 1600 });
    return res.status(200).json({ keywords: parseJson(out) });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
