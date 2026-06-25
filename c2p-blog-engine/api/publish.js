import { readBody, cors } from "./_lib.js";

// Commits a file to the configured GitHub repo using the Contents API.
// The token never leaves the server.
export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  try {
    const { path, content, message } = await readBody(req);
    const token = process.env.GITHUB_TOKEN;
    const repo = process.env.GITHUB_REPO;            // "owner/repo"
    const branch = process.env.GITHUB_BRANCH || "main";

    if (!token || !repo) throw new Error("Server missing GITHUB_TOKEN or GITHUB_REPO");
    if (!path || !content) throw new Error("path and content are required");

    const safePath = String(path).replace(/^\/+/, "").replace(/\.\.+/g, "");
    const base = `https://api.github.com/repos/${repo}/contents/${safePath}`;
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "code2project-blog-engine",
      "X-GitHub-Api-Version": "2022-11-28",
    };

    // If the file already exists we need its sha to update it.
    let sha;
    const existing = await fetch(`${base}?ref=${encodeURIComponent(branch)}`, { headers });
    if (existing.ok) {
      const j = await existing.json();
      sha = j.sha;
    }

    const put = await fetch(base, {
      method: "PUT",
      headers: { ...headers, "content-type": "application/json" },
      body: JSON.stringify({
        message: message || `Add post: ${safePath}`,
        content: Buffer.from(content, "utf8").toString("base64"),
        branch,
        sha,
      }),
    });
    const pj = await put.json();
    if (!put.ok) throw new Error(pj.message || "GitHub API " + put.status);

    return res.status(200).json({
      ok: true,
      updated: Boolean(sha),
      url: pj.content && pj.content.html_url,
      commit: pj.commit && pj.commit.html_url,
    });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
