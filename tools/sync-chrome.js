// Copies the header and footer from index.html into websites.html and work/*.html.
// Pages built by tools/build-pages.js get the chrome there. Run from project root: node tools/sync-chrome.js
const fs = require("fs");
const lf = (x) => x.replace(/\r\n?/g, "\n");
const tpl = lf(fs.readFileSync("index.html", "utf8"));
const grab = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("marker " + a); return [i, j + b.length]; };
const HEAD = ['<header class="top">', "</header>"], FOOT = ['<footer class="foot">', "</footer>"];
const pick = (s, m) => { const [i, j] = grab(s, ...m); return s.slice(i, j); };
const prefix = (html) => html.replace(/(href|src)="(?!https?:|mailto:|tel:|#|\/)([^"]+)"/g, '$1="../$2"');
const current = (html, href, val) => html.split(`<a href="${href}"`).join(`<a href="${href}" aria-current="${val}"`);
const jobs = [["websites.html", "", "websites.html", "page"]];
if (fs.existsSync("lab")) for (const f of fs.readdirSync("lab")) if (f.endsWith(".html")) jobs.push(["lab/" + f, "../", "../lab.html", "true"]);
for (const f of fs.readdirSync("work")) if (f.endsWith(".html")) jobs.push(["work/" + f, "../", "../work.html", "true"]);
for (const [file, pre, cur, val] of jobs) {
  let s = lf(fs.readFileSync(file, "utf8"));
  for (const m of [HEAD, FOOT]) {
    let block = pick(tpl, m);
    if (pre) block = prefix(block);
    block = current(block, cur, val);
    const [i, j] = grab(s, ...m);
    s = s.slice(0, i) + block + s.slice(j);
  }
  fs.writeFileSync(file, s);
  console.log("synced", file);
}
