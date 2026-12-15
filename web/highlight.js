// Tiny Go syntax highlighter. Used by the site (browser) and scripts/build.js (Node, for share images).
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const KW = "break|case|chan|const|continue|default|defer|else|fallthrough|for|func|go|goto|if|import|interface|map|package|range|return|select|struct|switch|type|var";
const TYPES = "string|int|int64|uint64|bool|error|any|byte|rune|float64|comparable";
const TOKEN = new RegExp(
  "(\\/\\/[^\\n]*)|(\"(?:\\\\.|[^\"\\\\])*\"|`[^`]*`)|\\b(" + KW + ")\\b|\\b(" + TYPES + ")\\b|\\b(nil|true|false|iota)\\b|\\b([A-Za-z_]\\w*)(?=\\()", "g");
function highlight(code) {
  let out = "", last = 0, m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(code))) {
    out += esc(code.slice(last, m.index));
    const cls = m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : m[4] ? "t" : m[5] ? "n" : "f";
    out += `<span class="${cls}">${esc(m[0])}</span>`;
    last = TOKEN.lastIndex;
  }
  return out + esc(code.slice(last));
}
if (typeof module !== "undefined") module.exports = { highlight, esc };
