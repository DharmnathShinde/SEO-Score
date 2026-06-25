import { callClaude, parseJson, readBody, cors } from "./_lib.js";

export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  try {
    const { businesses = [], keywords = [] } = await readBody(req);
    const biz = (Array.isArray(businesses) ? businesses : []).join(", ") || "general business";
    const kws = Array.isArray(keywords) ? keywords : [];
    if (!kws.length) return res.status(400).json({ error: "At least one keyword is required" });

    const system =
      "You are a senior SEO + GEO content writer. You write helpful, accurate, non-fluffy posts optimized for Google search AND for being cited by AI answer engines (clear structure, scannable, factual, FAQ at the end). You return ONLY valid JSON, no prose, no markdown fences.";
    const prompt = `Business: ${biz}
Primary keyword: ${kws[0]}
Secondary keywords: ${kws.slice(1).join(", ") || "(none)"}

Write a complete, ready-to-publish blog post (about 750-950 words). Optimize for search intent AND generative engines: a one-line TL;DR up top, scannable H2/H3 headings, short paragraphs, at least one bullet list, concrete/citable facts, natural keyword use (no stuffing), and a 3-question FAQ at the end.

Return ONLY this JSON object:
{
 "title": string (under 60 chars, compelling),
 "slug": string (kebab-case),
 "metaDescription": string (<=155 chars),
 "tags": string[] (4-6),
 "imageAltText": string,
 "imagePrompt": string (a prompt to generate a cover image),
 "bodyHtml": string (the full article as clean semantic HTML using <h2>,<h3>,<p>,<ul>,<li>,<strong>; no <h1>, no inline styles),
 "faq": [{"q":string,"a":string}] (3 items),
 "geoTips": string[] (3 short tips on why this will perform in AI answers)
}`;

    const out = await callClaude({ system, prompt, maxTokens: 4000 });
    return res.status(200).json(parseJson(out));
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
