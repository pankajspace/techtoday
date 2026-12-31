/* Usage: node check-diagrams.js <slug>-diagrams.js [<slug>-course.html]
   Finds clipped text, labels wider than their box, overlapping labels, text under
   9px, broken values, a key defined twice (the second silently replaces the first),
   and keys that do not match the page. Exits 1 on any problem.
   It cannot see arrows crossing labels or poor balance: look at a screenshot too. */
const fs = require("fs");
const path = require("path");
const [file, page] = process.argv.slice(2);
if (!file) { console.error("Usage: node check-diagrams.js <slug>-diagrams.js [<slug>-course.html]"); process.exit(1); }

const DIAGRAMS = require(path.resolve(file));
const problems = [];
const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));

/* An object keeps only the last of two equal keys, so look for repeats in the source text */
const seen = new Set();
for (const [, key] of fs.readFileSync(file, "utf8").matchAll(/^\s*(?:"([\w-]+)"|'[\w-]+'|[\w$]+)\s*:\s*diagram\(/gm)) {
    if (key && seen.has(key)) problems.push(`${key}: defined twice, so the first one is never shown`);
    if (key) seen.add(key);
}

for (const [key, spec] of Object.entries(DIAGRAMS)) {
    const bad = (msg) => problems.push(`${key}: ${msg}`);
    const svg = spec.render();
    if (/undefined|NaN|\[object/.test(svg)) bad("contains undefined, NaN or [object]");
    const [, W, H] = svg.match(/viewBox="0 0 (\S+) ([^"]+)"/).map(Number);
    const rects = [...svg.matchAll(/<rect ([^>]*)>/g)].map((m) => attrs(m[1])).map((a) => ({ x: +a.x, y: +a.y, w: +a.width, h: +a.height }));
    rects.forEach((r) => { if (r.x < 0 || r.y < 0 || r.x + r.w > W || r.y + r.h > H) bad(`box at ${r.x},${r.y} leaves the canvas`); });

    const labels = [...svg.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)].map((m) => {
        const a = attrs(m[1]), text = decode(m[2]), size = +a["font-size"], w = [...text].length * size * 0.602;
        const x = +a.x - (a["text-anchor"] === "middle" ? w / 2 : a["text-anchor"] === "end" ? w : 0);
        return { text, size, x, w, y: +a.y - size * 0.75, h: size * 0.95 };
    });
    labels.forEach((t, i) => {
        if (t.size < 9) bad(`"${t.text}" is ${t.size}px, minimum is 9`);
        if (t.x < 0 || t.y < 0 || t.x + t.w > W || t.y + t.h > H) bad(`"${t.text}" is clipped by the canvas`);
        /* Its container is the smallest box around the label's centre */
        const cx = t.x + t.w / 2, cy = t.y + t.h / 2;
        const home = rects.filter((r) => cx > r.x && cx < r.x + r.w && cy > r.y && cy < r.y + r.h).sort((a, b) => a.w * a.h - b.w * b.h)[0];
        if (home && (t.x < home.x + 3 || t.x + t.w > home.x + home.w - 3)) bad(`"${t.text}" is too wide for its box`);
        labels.slice(i + 1).forEach((u) => {
            if (t.x < u.x + u.w && u.x < t.x + t.w && t.y < u.y + u.h && u.y < t.y + t.h) bad(`"${t.text}" overlaps "${u.text}"`);
        });
    });
}

if (page) {
    const used = new Set([...fs.readFileSync(page, "utf8").matchAll(/data-cs-diagram=["']?([\w-]+)/g)].map((m) => m[1]));
    used.forEach((k) => { if (!DIAGRAMS[k]) problems.push(`${k}: used in the page but not defined`); });
    Object.keys(DIAGRAMS).forEach((k) => { if (!used.has(k)) problems.push(`${k}: defined but never used in the page`); });
}
console.log(problems.length ? problems.join("\n") : `OK: ${Object.keys(DIAGRAMS).length} diagrams`);
process.exit(problems.length ? 1 : 0);
