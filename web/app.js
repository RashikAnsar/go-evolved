const $ = (s) => document.querySelector(s);
const state = { q: "", cat: "All", since: "" };
const minor = (v) => Number(v.split(".")[1]);
const cmpVer = (a, b) => minor(a) - minor(b);
const SITE = "go.evolved";

/* ---------- theme ---------- */
$("#theme").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("theme", next);
});
// Follow the OS only until the user makes an explicit choice.
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
  if (!localStorage.getItem("theme")) document.documentElement.dataset.theme = e.matches ? "dark" : "light";
});

/* ---------- share ---------- */
const ICON = {
  x: '<svg viewBox="0 0 24 24"><path d="M18.2 2.3h3.3l-7.2 8.3 8.5 11.2h-6.7l-5.2-6.8-6 6.8H1.6l7.7-8.8L1.2 2.3H8l4.7 6.2zm-1.2 17.5h1.8L7 4.2H5.1z"/></svg>',
  li: '<svg viewBox="0 0 24 24"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM10 9.5h3.800v1.600h.1c.5-1 1.800-1.900 3.700-1.900 4 0 4.700 2.600 4.700 6V21h-4v-5c0-1.200 0-2.800-1.700-2.800s-2 1.300-2 2.700V21h-4z"/></svg>',
  rd: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm5.600 11.100c.1.300.1.600.1.900 0 3-3.400 5.300-7.700 5.300S2.300 17 2.300 14c0-.3 0-.6.100-.9a1.700 1.700 0 1 1 2-2.700c1.200-.8 2.800-1.300 4.600-1.400l.9-4.100 2.900.6a1.300 1.300 0 1 1-.1.600l-2.200-.5-.7 3.400c1.700.1 3.300.6 4.500 1.400a1.700 1.700 0 1 1 2.200 2.700zM8.700 13a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200zm6.600 0a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200zm-.5 3.300a.4.400 0 0 0-.6 0c-.6.600-1.500.8-2.200.8s-1.600-.2-2.200-.8a.4.400 0 0 0-.6.600c.8.800 1.900 1 2.800 1s2-.2 2.800-1a.4.400 0 0 0 0-.6z"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10.600 13.400a1 1 0 0 1 0-1.400l3-3a3 3 0 0 1 4.200 4.200l-1.500 1.500a1 1 0 1 1-1.400-1.400l1.500-1.500a1 1 0 0 0-1.400-1.400l-3 3a1 1 0 0 1-1.400 0zm2.800-2.800a1 1 0 0 1 0 1.400l-3 3a3 3 0 0 1-4.200-4.200l1.500-1.500a1 1 0 0 1 1.400 1.400l-1.500 1.500a1 1 0 0 0 1.400 1.400l3-3a1 1 0 0 1 1.400 0z"/></svg>',
};
function shareLinks(url, text) {
  const u = encodeURIComponent(url), t = encodeURIComponent(text);
  return [
    ["X", ICON.x, `https://x.com/intent/tweet?url=${u}&text=${t}`],
    ["LinkedIn", ICON.li, `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
    ["Reddit", ICON.rd, `https://www.reddit.com/submit?url=${u}&title=${t}`],
  ];
}
function shareHTML(url, text) {
  const links = shareLinks(url, text).map(([n, i, h]) =>
    `<a class="sbtn" href="${h}" target="_blank" rel="noopener noreferrer" aria-label="Share on ${n}">${i}${n}</a>`).join("");
  return `<span class="share-l">Share</span>${links}<button class="sbtn" data-link="${esc(url)}">${ICON.link}Copy link</button>`;
}
const siteURL = () => location.origin + "/";
const patternURL = (id) => `${location.origin}/p/${id}/`;

/* ---------- toast + clipboard ---------- */
let toastT;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 1600);
}
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); } catch { toast("Copy failed"); }
}

/* ---------- cards ---------- */
function pane(kind, label, code) {
  return `<div class="pane ${kind}"><div class="pane-h"><span>${kind === "old" ? "✕" : "✓"} ${esc(label)}</span>
    <button class="copy" data-code="${encodeURIComponent(code)}">Copy</button></div>
    <pre><code>${highlight(code)}</code></pre></div>`;
}
function card(s) {
  const url = patternURL(s.id);
  return `<article class="card" id="${s.id}">
    <div class="card-top"><div class="tags"><span class="cat">${s.category}</span><span class="ver">Go ${s.since}+</span></div></div>
    <h2><a href="#${s.id}">${esc(s.title)}</a></h2>
    <p class="summary">${esc(s.summary)}</p>
    <div class="cmp">${pane("old", s.old.label, s.old.code)}${pane("new", "Modern Go " + s.since + "+", s.modern.code)}</div>
    <div class="why"><b>Why switch?</b><span>${esc(s.why)}</span></div>
    <div class="card-foot share">${shareHTML(url, `${s.title} – ${SITE}`)}</div>
  </article>`;
}
function matches(s, q) {
  return !q || [s.title, s.summary, s.why, s.old.code, s.modern.code, s.category].join(" ").toLowerCase().includes(q);
}
function render() {
  const rows = SNIPPETS.filter((s) =>
    (state.cat === "All" || s.category === state.cat) &&
    (!state.since || cmpVer(s.since, state.since) <= 0));
  $("#list").innerHTML = rows.map(card).join("");
  $("#empty").hidden = rows.length > 0;
  $("#count").textContent = `${rows.length} of ${SNIPPETS.length} patterns`;
}

/* ---------- search modal ---------- */
let sel = 0, hits = [];
function openSearch() { $("#modal").hidden = false; $("#search").value = ""; runSearch(); $("#search").focus(); }
function closeSearch() { $("#modal").hidden = true; }
function runSearch() {
  const q = $("#search").value.trim().toLowerCase();
  hits = SNIPPETS.filter((s) => matches(s, q)).slice(0, 30);
  sel = 0; paintResults();
}
function paintResults() {
  $("#results").innerHTML = hits.length
    ? hits.map((s, i) => `<a class="res${i === sel ? " sel" : ""}" href="#${s.id}" data-i="${i}"><span>${esc(s.title)}</span><small>${s.category} · Go ${s.since}+</small></a>`).join("")
    : '<div class="res-none">No matches</div>';
  $("#results .sel")?.scrollIntoView({ block: "nearest" });
}
function go(i) {
  const s = hits[i]; if (!s) return;
  closeSearch();
  if (document.body.dataset.pattern) { location.href = "/#" + s.id; return; }
  // Reset filters so the target card is guaranteed to be rendered.
  state.cat = "All"; state.since = ""; $("#since").value = ""; syncChips(); render();
  location.hash = s.id;
  document.getElementById(s.id)?.scrollIntoView({ block: "center" });
}

/* ---------- init ---------- */
function syncChips() {
  document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c.dataset.cat === state.cat));
}
function initPattern(id) {
  const s = SNIPPETS.find((x) => x.id === id);
  if (s) $("#list").innerHTML = card(s);
}
function init() {
  if (document.body.dataset.pattern) return initCommon(), initPattern(document.body.dataset.pattern);
  initCommon();
  initIndex();
}
function initCommon() {
  $("#searchBtn").addEventListener("click", openSearch);
  $("#search").addEventListener("input", runSearch);
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeSearch(); });
  $("#results").addEventListener("click", (e) => {
    const r = e.target.closest(".res"); if (!r) return;
    e.preventDefault(); go(Number(r.dataset.i));
  });
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) $("#kbd").textContent = "Ctrl K";
  document.body.addEventListener("click", (e) => {
    const c = e.target.closest(".copy");
    if (c) return copy(decodeURIComponent(c.dataset.code), "Code copied");
    const l = e.target.closest("[data-link]");
    if (l) copy(l.dataset.link, "Link copied");
  });
  document.addEventListener("keydown", (e) => {
    const open = !$("#modal").hidden;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open ? closeSearch() : openSearch(); }
    else if (e.key === "/" && !open && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
    else if (open && e.key === "Escape") closeSearch();
    else if (open && e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(sel + 1, hits.length - 1); paintResults(); }
    else if (open && e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(sel - 1, 0); paintResults(); }
    else if (open && e.key === "Enter") { e.preventDefault(); go(sel); }
  });
}
function initIndex() {
  const cats = ["All", ...new Set(SNIPPETS.map((s) => s.category))];
  $("#cats").innerHTML = cats.map((c) => `<button class="chip" data-cat="${c}">${c}</button>`).join("");
  const vers = [...new Set(SNIPPETS.map((s) => s.since))].sort(cmpVer);
  $("#since").insertAdjacentHTML("beforeend", vers.map((v) => `<option value="${v}">Go ${v}</option>`).join(""));
  $("[data-share=site]").innerHTML = shareHTML(siteURL(), `${SITE} – Every old Go pattern next to its modern replacement, side by side`);

  $("#since").addEventListener("change", (e) => { state.since = e.target.value; render(); });
  $("#cats").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    state.cat = b.dataset.cat; syncChips(); render();
  });
  syncChips(); render();
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
init();
