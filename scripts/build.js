#!/usr/bin/env node
// Generates, inside web/:
//   p/<id>/index.html  standalone page per pattern, with Open Graph / Twitter tags
//   og/<id>.png        1200x630 share image per pattern   (only with --og; needs Chrome)
//   sitemap.xml, robots.txt
//
//   node scripts/build.js          pages only (what Cloudflare Pages runs)
//   node scripts/build.js --og     also render share images (run locally, commit the PNGs)
//
// Absolute URL: SITE_URL, else CF_PAGES_URL (set by Cloudflare Pages), else http://localhost:8080
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { pathToFileURL } = require("url");

const WEB = path.join(__dirname, "..", "web");
const SNIPPETS = require(path.join(WEB, "data.js"));
const { highlight, esc } = require(path.join(WEB, "highlight.js"));
const BASE = (process.env.SITE_URL || process.env.CF_PAGES_URL || "http://localhost:8080").replace(/\/$/, "");
const withOG = process.argv.includes("--og");

const write = (rel, data) => {
  const f = path.join(WEB, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, data);
};

/* ---------- pattern pages ---------- */
function page(s) {
  const url = `${BASE}/p/${s.id}/`;
  const title = `${s.title} – go.evolved`;
  const desc = `${s.summary} Old Go vs. modern Go ${s.since}+, side by side.`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="go.evolved">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}/og/${s.id}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(`Old vs modern Go: ${s.title}`)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${BASE}/og/${s.id}.png">
<meta name="color-scheme" content="light dark">
<script>
(function () {
  var t = localStorage.getItem("theme");
  if (t !== "light" && t !== "dark") t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = t;
})();
</script>
<link rel="stylesheet" href="/style.css">
</head>
<body data-pattern="${s.id}">
<header class="nav">
  <div class="wrap nav-in">
    <a class="brand" href="/">go<b>.evolved</b></a>
    <button id="searchBtn" class="search-btn" aria-label="Search">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <span>Search patterns…</span><kbd id="kbd">⌘K</kbd>
    </button>
    <button id="theme" class="icon-btn" aria-label="Toggle light/dark theme" title="Toggle theme">
      <svg class="i-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
      <svg class="i-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
    </button>
  </div>
</header>
<main class="wrap single">
  <a class="back" href="/">← All patterns</a>
  <div id="list" class="grid"><noscript>Enable JavaScript to view this pattern.</noscript></div>
</main>
<div id="modal" class="modal" hidden>
  <div class="modal-box">
    <input id="search" type="search" placeholder="Search by title, API or code…" autocomplete="off">
    <div id="results"></div>
  </div>
</div>
<div id="toast" class="toast" role="status"></div>
<footer class="wrap foot">
  <span>Made with <span class="heart" aria-label="love">❤</span> by Rashik and Claude Code</span>
  <span>Inspired by <a href="https://javaevolved.dev" target="_blank" rel="noopener">java evolved</a></span>
</footer>
<script src="/highlight.js"></script>
<script src="/data.js"></script>
<script src="/app.js"></script>
</body>
</html>
`;
}

/* ---------- share image ---------- */
function ogHTML(s) {
  const lines = (c) => c.split("\n");
  const all = [...lines(s.old.code), ...lines(s.modern.code)];
  const maxLen = Math.max(...all.map((l) => l.replace(/\t/g, "    ").length));
  const maxLines = Math.max(lines(s.old.code).length, lines(s.modern.code).length);
  // Fit the longest line into a ~500px pane and the tallest snippet into ~330px.
  const fs = Math.max(11, Math.min(19, Math.floor(515 / (0.6 * maxLen)), Math.floor(330 / (1.5 * maxLines))));
  const pane = (kind, label, code) => `<div class="pane ${kind}"><div class="ph">${kind === "old" ? "✕" : "✓"} ${esc(label)}</div><pre>${highlight(code)}</pre></div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#0b1118;color:#e8eef5;font-family:-apple-system,"Segoe UI",Inter,sans-serif;padding:44px 40px;display:flex;flex-direction:column;
 background-image:radial-gradient(800px 320px at 10% -10%,rgba(53,200,238,.18),transparent 70%)}
.top{display:flex;justify-content:space-between;align-items:center;font-size:22px}
.brand{font:700 28px ui-monospace,Menlo,monospace}.brand b{color:#35c8ee}
.ver{padding:4px 14px;border-radius:99px;background:rgba(53,200,238,.14);color:#35c8ee;font-weight:700;font-size:20px}
h1{font-size:52px;letter-spacing:-.02em;margin:22px 0 22px;line-height:1.1}
.cmp{display:flex;gap:20px;flex:1;min-height:0}
.pane{flex:1;min-width:0;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;border:1.5px solid}
.pane.old{border-color:rgba(255,107,107,.4)}.pane.new{border-color:rgba(61,220,151,.45)}
.ph{padding:9px 16px;font-weight:700;font-size:17px;letter-spacing:.06em;text-transform:uppercase}
.old .ph{background:rgba(255,107,107,.12);color:#ff6b6b}.new .ph{background:rgba(61,220,151,.12);color:#3ddc97}
pre{flex:1;background:#0a1017;padding:16px 14px;font:${fs}px/1.5 ui-monospace,Menlo,monospace;white-space:pre;tab-size:4;overflow:hidden}
.k{color:#ff7b72}.s{color:#a5d6ff}.c{color:#6e7f91;font-style:italic}.n{color:#d2a8ff}.t{color:#ffb86b}.f{color:#7ee787}
.foot{margin-top:18px;display:flex;justify-content:space-between;color:#93a4b6;font-size:20px}
</style></head><body>
<div class="top"><span class="brand">go<b>.evolved</b></span><span class="ver">Go ${s.since}+ · ${esc(s.category)}</span></div>
<h1>${esc(s.title)}</h1>
<div class="cmp">${pane("old", s.old.label, s.old.code)}${pane("new", "Modern Go " + s.since + "+", s.modern.code)}</div>
<div class="foot"><span>Old Go vs. modern Go, side by side</span><span>${esc(new URL(BASE).host)}</span></div>
</body></html>`;
}
function chrome() {
  const c = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean).find((p) => fs.existsSync(p));
  if (!c) throw new Error("Chrome not found; set CHROME=/path/to/chrome");
  return c;
}
function renderImages() {
  const bin = chrome();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "goevolved-"));
  for (const s of SNIPPETS) {
    const html = path.join(tmp, s.id + ".html");
    const out = path.join(WEB, "og", s.id + ".png");
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(html, ogHTML(s));
    execFileSync(bin, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
      "--window-size=1200,630", `--screenshot=${out}`, pathToFileURL(html).href], { stdio: "ignore" });
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}

/* ---------- run ---------- */
for (const s of SNIPPETS) write(`p/${s.id}/index.html`, page(s));
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  [`${BASE}/`, ...SNIPPETS.map((s) => `${BASE}/p/${s.id}/`)].map((u) => `  <url><loc>${u}</loc></url>`).join("\n") + "\n</urlset>\n");
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
if (withOG) renderImages();
console.log(`built ${SNIPPETS.length} pattern pages for ${BASE}${withOG ? " + share images" : ""}`);
