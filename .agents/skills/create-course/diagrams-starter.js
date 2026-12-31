/* ==========================================================================
   <Topic> Course - whiteboard SVG diagrams
   Fills every <div class="cs-diagram" data-cs-diagram="key"></div>.
   Same visual language as study/dsa/dsa-my-diagrams.js. No dependencies.
   ========================================================================== */
(() => {
    const F = 'font-family="ui-monospace,SFMono-Regular,Consolas,monospace"';
    const C = { bg: "#0d1116", text: "#f3f8fc", muted: "#94a0ad" };
    /* One-letter colour key -> [stroke/label colour, fill, marker name] */
    const P = {
        b: ["#8cc8ff", "rgba(140,200,255,0.12)", "blue"],
        a: ["#e0af68", "rgba(224,175,104,0.12)", "amber"],
        g: ["#73c991", "rgba(115,201,145,0.14)", "green"],
        p: ["#c586c0", "rgba(197,134,192,0.12)", "purple"],
        r: ["#f7768e", "rgba(247,118,142,0.12)", "red"],
        s: ["#8ea0b5", C.bg, "slate"],
    };
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    /* ---- primitives */
    const box = (x, y, w, h, k = "b", rx = 7, sw = 1.6) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="${sw}"/>`;
    const txt = (x, y, s, fill = C.text, size = 11, anchor = "middle") =>
        `<text x="${x}" y="${y}" fill="${fill}" ${F} font-size="${size}" font-weight="700" text-anchor="${anchor}">${esc(s)}</text>`;
    /* Free text. k: "" muted, "w" white, or a colour key */
    const note = (x, y, s, k = "", anchor = "start", size = 10.4) => txt(x, y, s, k === "w" ? C.text : k ? P[k][0] : C.muted, size, anchor);
    const mid = (x, y, s, k = "", size = 10.4) => note(x, y, s, k, "middle", size);
    /* Box with one centred label, or a label and a coloured sub-label */
    const card = (x, y, w, h, label, k = "b", size = 11.5) => box(x, y, w, h, k) + txt(x + w / 2, y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size);
    const card2 = (x, y, w, h, label, sub, k = "b") =>
        box(x, y, w, h, k, 9, 1.8) + txt(x + w / 2, y + h / 2 - 3, label, C.text, 11.2) + txt(x + w / 2, y + h / 2 + 12, sub, P[k][0], 9.4);
    /* Titled region that groups other shapes */
    const panel = (x, y, w, h, title, k = "b") =>
        box(x, y, w, h, k, 10) + txt(x + w / 2, y + 21, title, P[k][0], 10.6) +
        `<line x1="${x + 12}" y1="${y + 30}" x2="${x + w - 12}" y2="${y + 30}" stroke="${P[k][0]}" stroke-opacity="0.35"/>`;
    const pill = (x, y, w, h, label, k = "b", size = 10.6) => box(x, y, w, h, k, 7, 1.4) + txt(x + w / 2, y + h / 2 + 4, label, P[k][0], size);

    /* ---- connectors: leave a 4px gap before the target box */
    const seg = (x1, y1, x2, y2, k = "s", dash = "", sw = 1.6) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${P[k][0]}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    const arr = (x1, y1, x2, y2, k = "s", dash = "") => seg(x1, y1, x2, y2, k, dash, 1.8).replace("/>", ` marker-end="url(#arr-${P[k][2]})"/>`);
    const curve = (d, k = "g", dash = "") =>
        `<path d="${d}" fill="none" stroke="${P[k][0]}" stroke-width="1.8"${dash ? ` stroke-dasharray="${dash}"` : ""} marker-end="url(#arr-${P[k][2]})"/>`;

    /* ---- composites */
    /* Row of cells. opts: { k, hl: { index: colour }, idx: show indices above, h } */
    const cells = (list, x, y, cw, { k = "b", hl = {}, idx = false, h = 32 } = {}) =>
        list.map((v, i) => card(x + i * cw, y, cw - 6, h, v, hl[i] || k, 11.8) + (idx ? mid(x + i * cw + (cw - 6) / 2, y - 7, i, "", 9.4) : "")).join("");
    /* nodes: { id: [x, y, label, colour] }, edges: [[from, to, colour, dash]] */
    const net = (nodes, edges, directed = false, r = 18) => edges.map(([a, b, k = "s", dash = ""]) => {
        const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
        const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        return (directed ? arr : seg)(x1 + ux * r, y1 + uy * r, x2 - ux * (r + (directed ? 4 : 0)), y2 - uy * (r + (directed ? 4 : 0)), k, dash);
    }).join("") + Object.values(nodes).map(([x, y, label, k = "b"]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x, y + 4, label, C.text, 11.4)).join("");

    /* ---- frame: 720 wide, arrow markers with unique ids, takeaway strip at the bottom */
    let uid = 0;
    const diagram = (title, H, draw, takeaway, k = "b") => ({
        title,
        render() {
            const id = `dg${++uid}-arr-`;
            const defs = Object.values(P).map(([col, , name]) =>
                `<marker id="arr-${name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${col}"/></marker>`).join("");
            const inner = `<defs>${defs}</defs>` + draw() + pill(18, H - 44, 684, 32, takeaway, k);
            return `<svg viewBox="0 0 720 ${H}" width="720" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(`${title}. ${takeaway}`)}">` +
                inner.replace(/id="arr-/g, `id="${id}`).replace(/url\(#arr-/g, `url(#${id}`) + "</svg>";
        },
    });

    /* ==== Diagrams. The three below are worked examples: replace them with the course's own. */
    const DIAGRAMS = {
        /* Mechanism: follow one concrete value from left to right */
        "hashset-lookup": diagram("HashSet — has(7) Jumps Straight to One Bucket", 268, () => {
            let s = card2(26, 88, 100, 44, "has(7)", "value", "a") + arr(128, 110, 164, 110, "a");
            s += card2(168, 88, 128, 44, "hash(7)", "7 % 5 = 2", "p") + arr(298, 110, 344, 110, "a");
            [[10], [], [12, 7], [], [24]].forEach((vals, i) => {
                const y = 14 + i * 40, k = i === 2 ? "a" : "s";
                s += box(348, y, 92, 32, k, 6) + mid(394, y + 20, `bucket ${i}`, k === "a" ? "a" : "");
                if (!vals.length) s += note(462, y + 20, "empty");
                vals.forEach((v, j) => { s += arr(442 + j * 84, y + 16, 470 + j * 84, y + 16, k) + card(474 + j * 84, y, 50, 32, v, v === 7 ? "g" : "b"); });
            });
            return s + note(616, 114, "← found", "g");
        }, "Average O(1): short chains  •  Worst O(N): every value lands in the same bucket"),

        /* Architecture: the hot path is solid, the fallback path is dashed */
        "cache-aside": diagram("Cache-Aside — A Miss Costs One Extra Trip, a Hit Skips the Database", 256, () => {
            let s = card2(24, 76, 110, 48, "Client", "GET /user/42", "b") + arr(136, 100, 222, 100, "b") + mid(179, 90, "request", "b");
            s += card2(226, 76, 120, 48, "App server", "checks cache", "p");
            s += card2(546, 18, 146, 48, "Cache", "hit: about 1 ms", "g") + arr(348, 90, 542, 42, "g") + mid(424, 50, "1. get", "g");
            s += card2(546, 136, 146, 48, "Database", "about 20 ms", "a") + arr(348, 110, 542, 158, "a", "5 4") + mid(424, 158, "2. only on a miss", "a");
            return s + arr(619, 134, 619, 70, "a", "5 4") + note(608, 105, "3. fill cache", "a", "end");
        }, "90% hits: 0.9 × 1 ms + 0.1 × 21 ms = 3 ms on average instead of 20 ms", "g"),

        /* Contrast: same input on both sides, one difference */
        "lost-update": diagram("Lost Update — Two Clients Add 1 to the Same Counter", 260, () => {
            const side = (x, title, k, rows) => panel(x, 12, 336, 190, title, k) + rows.map(([who, what, c], i) =>
                note(x + 18, 72 + i * 38, who) + card(x + 84, 52 + i * 38, 234, 30, what, c, 11)).join("");
            return side(14, "READ, THEN WRITE", "r", [["client A", "read 10", "b"], ["client B", "read 10", "b"], ["client A", "write 11", "a"], ["client B", "write 11  (A is lost)", "r"]]) +
                side(370, "ATOMIC INCREMENT", "g", [["client A", "increment 10 → 11", "b"], ["client B", "waits for A", "s"], ["client B", "increment 11 → 12", "b"], ["result", "12  (both counted)", "g"]]);
        }, "Read and write must be one step: otherwise the last writer erases the other", "p"),
    };

    /* Node: export for check-diagrams.js. Browser: fill the placeholders. */
    if (typeof document === "undefined") {
        module.exports = DIAGRAMS;
        return;
    }
    document.querySelectorAll(".cs-diagram[data-cs-diagram]").forEach((el) => {
        const spec = DIAGRAMS[el.dataset.csDiagram];
        if (!spec) return console.error(`Unknown diagram: ${el.dataset.csDiagram}`);
        el.innerHTML = `<div class="cs-diagram-title">${esc(spec.title)}</div><div class="cs-diagram-stage">${spec.render()}</div>`;
    });
})();
