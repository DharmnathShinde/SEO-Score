# code2project — SEO + GEO Blog Engine

A small web tool + backend that:

1. Takes your business type(s),
2. Suggests keyword opportunities (search + AI-answer-engine friendly),
3. Generates a ready-to-publish, SEO/GEO-optimized blog post (with regenerate + version history),
4. Publishes it straight to your GitHub repo — **with both secrets kept server-side**.

The browser never sees your Anthropic key or GitHub token. That's the whole point.

---

## How it's wired

```
index.html              → the UI (static)
api/keywords.js         → POST /api/keywords  → keyword ideas
api/generate.js         → POST /api/generate  → full blog post JSON
api/publish.js          → POST /api/publish   → commits a file to your repo
api/_lib.js             → shared helpers (not a route)
```

Generation uses the Anthropic Messages API server-side. Publishing uses the GitHub Contents API server-side.

---

## Deploy on Vercel (simplest)

1. Push this folder to a GitHub repo.
2. On [vercel.com](https://vercel.com) → **New Project** → import that repo. No build settings needed (zero-config: static `index.html` + `/api` functions).
3. In **Project → Settings → Environment Variables**, add:

   | Name | Value |
   |---|---|
   | `ANTHROPIC_API_KEY` | your key from console.anthropic.com |
   | `ANTHROPIC_MODEL` | `claude-sonnet-4-6` (optional) |
   | `GITHUB_TOKEN` | fine-grained token, **Contents: Read & Write** on the target repo only |
   | `GITHUB_REPO` | `vicky-autade/code2project` |
   | `GITHUB_BRANCH` | `main` (optional) |

4. **Deploy.** Open the URL, pick a business, generate, publish.

### Run locally

```bash
npm i -g vercel
cp .env.example .env   # fill in your real values
vercel dev             # serves index.html + /api on localhost
```

> Opening `index.html` directly from disk (file://) won't work — it needs the `/api` functions. Use `vercel dev` or the deployed URL. The **Try with demo data** button works offline for previewing the flow.

---

## The GitHub token (read this)

- Use a **fine-grained** personal access token scoped to the **single** `code2project` repo with **Contents: Read & Write** only. Not a classic token with full access.
- It lives **only** as a Vercel/server env var. Never commit it. `.env` is gitignored.
- If a token ever leaks, revoke it at GitHub → Settings → Developer settings immediately and issue a new one.

---

## Post format

Publishing writes `posts/<slug>.md` with YAML front-matter:

```yaml
---
title: "..."
slug: "..."
date: "2026-06-25"
description: "..."
tags: ["...", "..."]
image: "/images/<slug>.svg"
imageAlt: "..."
---
(markdown body)
```

If your `code2project` admin folder expects a different shape (different field names, an `index.json`, HTML instead of Markdown, a different directory), change two spots:

- `toMarkdown()` in `index.html` — the file contents/front-matter.
- the `path` in the publish call (search for `"posts/"` in `index.html`) — the destination folder/filename.

Paste one of your existing post files and these become a 2-line change.

---

## Keyword data — important caveat

The keyword volume/difficulty values are **AI estimates**, good for picking topics — not live Google data. Scraping Google SERPs breaks their terms. For real numbers, call a keyword API inside `api/keywords.js` (Google Keyword Planner, DataForSEO, SerpApi, Ahrefs, or Semrush) and merge the metrics into the response.

---

## Cover images

Each post gets an auto-generated SVG cover (no external service). It's committed only if you wire it in — currently you download the `.svg` and place it in your images folder, or extend `api/publish.js` to commit a second file at `images/<slug>.svg`.

For photographic covers, each post also returns an `imagePrompt` you can feed to an image model.
