/* ==========================================================================
   DSA 108 Course - whiteboard SVG diagrams
   Fills every <div class="cs-diagram" data-cs-diagram="key"></div>.
   Same visual language as dsa-my-diagrams.js. No dependencies.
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

    /* ==== Diagrams, one group per chapter */
    const H = { C, P, esc, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram };
    const DIAGRAMS = {};

    /* chapter 1 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    /* pointer label above or below a cell row: x is the cell centre */
    const ptr = (x, y, label, k, up = true) => (up ? mid(x, y, label, k, 11) + arr(x, y + 5, x, y + 22, k) : arr(x, y - 16, x, y - 30, k) + mid(x, y, label, k, 11));
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    return {
        "tp-predictable": diagram("Sorted Order Tells You the Direction Before You Move", 238, () => {
            const side = (x, title, k, v, words, res) => panel(x, 12, 336, 170, title, k) + cells(v, x + 54, 82, 58, { hl: { 1: "a", 2: k }, idx: false }) +
                ptr(at(x + 54, 1, 58), 58, "i", "a") + curve(`M ${at(x + 54, 1, 58)} 118 C ${at(x + 54, 1, 58)} 136, ${at(x + 54, 2, 58)} 136, ${at(x + 54, 2, 58)} 120`, k) + mid(x + 168, 150, words, "w", 11) + mid(x + 168, 169, res, k, 11);
            return side(14, "SORTED", "g", [2, 5, 8, 11], "one step right from 5", "must be 5 or more") + side(370, "NOT SORTED", "r", [5, 2, 11, 8], "one step right from 2", "could be anything");
        }, "Two pointers work when each move changes the result in a known direction", "a"),

        "tp-strategies": diagram("Three Ways to Move Two Pointers", 300, () => {
            const row = (y, name, sub, hl, body) => note(20, y + 14, name, "w", "start", 12) + note(20, y + 31, sub, "", "start", 10) + cells([..."•••••••"], 250, y, 62, { k: "s", hl }) + body;
            const c = (i) => at(250, i, 62);
            let s = row(38, "Inward", "ends to the middle", { 0: "a", 6: "b" }, mid(c(0), 30, "left", "a") + mid(c(6), 30, "right", "b") + arr(c(0), 84, c(2), 84, "a") + arr(c(6), 84, c(4), 84, "b"));
            s += row(118, "Unidirectional", "write here, read there", { 1: "a", 4: "b" }, mid(c(1), 110, "left", "a") + mid(c(4), 110, "right", "b") + arr(c(1), 164, c(2), 164, "a") + arr(c(4), 164, c(6), 164, "b"));
            s += row(198, "Staged", "find first, then second", { 2: "a", 5: "g" }, mid(c(2), 190, "1. first stops", "a") + mid(c(5), 190, "2. second starts", "g") + arr(c(6), 244, c(5) + 6, 244, "g") + arr(c(0), 244, c(2) - 6, 244, "a"));
            return s;
        }, "No pointer ever goes back, so all three take O(N) moves"),

        "tp-choose": diagram("Which Two-Pointer Strategy?", 246, () => {
            let s = card2(250, 14, 220, 46, "What does the answer need?", "linear data, predictable moves", "p");
            const col = (x, q1, q2, name, ex) => seg(360, 60, x + 100, 82, "s") + box(x, 82, 200, 44, "b") + mid(x + 100, 101, q1, "w") + mid(x + 100, 116, q2, "w") + arr(x + 100, 128, x + 100, 144, "g") + card2(x, 148, 200, 44, name, ex, "g");
            s += col(20, "two values from", "opposite ends", "Inward", "pair sum, palindrome");
            s += col(260, "read, and rewrite", "in the same array", "Unidirectional", "shift zeros");
            s += col(500, "find one element, then", "another relative to it", "Staged", "next arrangement");
            return s;
        }, "No sorted order, symmetry or other rule for the moves? Then use a hash map or a window", "a"),

        "tp-compaction": diagram("Memory Compaction Is \"Shift Zeros\" on a Heap", 234, () => {
            const a = ["A", "dead", "B", "dead", "dead", "C"], b = ["A", "B", "C", "free", "free", "free"];
            let s = note(20, 67, "before", "w") + cells(a, 120, 46, 94, { k: "b", hl: { 1: "r", 3: "r", 4: "r" } }) + note(20, 157, "after", "w") + cells(b, 120, 136, 94, { k: "g", hl: { 3: "s", 4: "s", 5: "s" } });
            s += mid(at(120, 1, 94), 36, "free", "a") + mid(at(120, 2, 94), 36, "scan", "b");
            [[0, 0], [2, 1], [5, 2]].forEach(([i, j]) => { s += arr(at(120, i, 94), 81, at(120, j, 94), 131, "g"); });
            return s;
        }, "scan finds live objects, free marks where the next one goes", "g"),

        "tp-pair-elimination": diagram("One Comparison Rules Out a Whole Element", 262, () => {
            const v = [-4, -1, 2, 5, 9], c = (i) => at(40, i, 66);
            let s = cells(v, 40, 48, 66, { hl: { 0: "a", 4: "a" } }) + ptr(c(0), 22, "left", "a") + ptr(c(4), 22, "right", "a");
            s += card2(400, 40, 130, 46, "-4 + 9 = 5", "5 < 7", "p") + arr(534, 63, 566, 63, "a") + card2(570, 40, 130, 46, "drop -4", "left moves", "g");
            s += note(40, 118, "Why -4 is finished: 9 was its best partner", "w", "start", 11);
            [[9, 5], [5, 1], [2, -2], [-1, -5]].forEach(([p, r], i) => { s += card(40 + i * 166, 134, 150, 30, `-4 + ${p < 0 ? `(${p})` : p} = ${r}`, i ? "s" : "a", 11.4) + mid(115 + i * 166, 182, i ? "smaller still" : "too small", i ? "" : "a"); });
            return s;
        }, "Too small → left moves  •  Too large → right moves  •  Each step removes one value", "g"),

        "tp-triplet-dups": diagram("Sorting Puts the Duplicates Side by Side", 296, () => {
            const v = [-2, -2, 0, 1, 1, 2];
            let s = note(20, 53, "first a = -2", "w") + cells(v, 190, 32, 66, { hl: { 0: "a", 2: "g", 5: "g" } }) + note(596, 53, "-2 + 0 + 2", "g");
            s += note(20, 113, "still a = -2", "w") + cells(v, 190, 92, 66, { hl: { 0: "a", 3: "g", 4: "g" } }) + note(596, 113, "-2 + 1 + 1", "g");
            s += note(20, 173, "next a = -2 again", "w") + cells(v, 190, 152, 66, { k: "s", hl: { 1: "r" } }) + note(596, 173, "skip: repeat", "r");
            s += mid(at(190, 0, 66), 22, "a", "a") + mid(at(190, 2, 66), 22, "b", "g") + mid(at(190, 5, 66), 22, "c", "g");
            return s + note(190, 222, "a and b are compared with the value before them; c = -(a + b) follows", "", "start", 10.6);
        }, "Unique a and unique b make every triplet unique: no set needed", "a"),

        "tp-palindrome-stop": diagram("Why the Loop Runs While left < right", 262, () => {
            const side = (x, title, w, cw, k, l1, l2, m) => panel(x, 12, 336, 196, title, k) + cells([...w], x + (336 - w.length * cw + 6) / 2, 74, cw, { hl: m.hl }) + m.body + mid(x + 168, 172, l1, "w", 11) + mid(x + 168, 192, l2, k, 11);
            const a = (i) => at(14 + (336 - 5 * 56 + 6) / 2, i, 56), b = (i) => at(370 + (336 - 4 * 56 + 6) / 2, i, 56);
            const arc = (x1, x2, d, k) => `<path d="M ${x1} 110 C ${x1} ${110 + d}, ${x2} ${110 + d}, ${x2} 110" fill="none" stroke="${P[k][0]}" stroke-width="1.6"/>`;
            return side(14, "ODD LENGTH", "level", 56, "g", "the pointers meet on v", "left = right: no check needed", { hl: { 2: "s" }, body: arc(a(0), a(4), 44, "b") + arc(a(1), a(3), 24, "b") }) +
                side(370, "EVEN LENGTH", "noon", 56, "a", "the pointers pass each other", "left > right: they never meet", { hl: {}, body: arc(b(0), b(3), 44, "b") + arc(b(1), b(2), 20, "b") });
        }, "left < right is correct for both; waiting for left = right fails on even lengths", "a"),

        "tp-container": diagram("Keep the Short Line and the Water Can Only Shrink", 300, () => {
            const H = [3, 6, 7, 2, 8, 5], side = (x, title, k, l, r, words) => {
                let s = panel(x, 12, 336, 232, title, k); const base = 200, u = 15, X = (i) => x + 58 + i * 44, w = Math.min(H[l], H[r]) * u;
                s += `<rect x="${X(l)}" y="${base - w}" width="${X(r) - X(l)}" height="${w}" fill="${P[k][1]}" stroke="none"/>` + seg(x + 40, base, x + 296, base, "s");
                H.forEach((h, i) => { s += seg(X(i), base, X(i), base - h * u, i === l || i === r ? k : "s", "", i === l || i === r ? 4 : 2) + mid(X(i), base + 15, h, i === l || i === r ? k : "", 10.4); });
                return s + mid(x + 168, 235, words, k, 11);
            };
            return side(14, "WIDEST: 3 AND 5", "a", 0, 5, "min(3, 5) × 5 = 15") + side(370, "KEEP 3, MOVE THE OTHER", "r", 0, 4, "min(3, 8) × 4 = 12, even with 8");
        }, "The shorter line is finished: every closer partner gives less. Move past it", "g"),

        "tp-shift-zeros": diagram("left Waits at the First Zero While right Finds the Next Value", 306, () => {
            const rows = [[[0, 4, 0, 7, 5], 0, 1, "swap 0 and 4"], [[4, 0, 0, 7, 5], 1, 3, "swap 0 and 7"], [[4, 7, 0, 0, 5], 2, 4, "swap 0 and 5"], [[4, 7, 5, 0, 0], 3, -1, "done"]];
            return rows.map(([v, l, r, w], i) => { const y = 34 + i * 58, hl = {}; v.forEach((x, j) => { if (j < l) hl[j] = "g"; else if (x === 0) hl[j] = "s"; }); if (r >= 0) { hl[l] = "a"; hl[r] = "b"; }
                return note(20, y + 21, `step ${i + 1}`, "w") + cells(v, 130, y, 72, { hl }) + (r >= 0 ? mid(at(130, l, 72), y - 6, "left", "a") + mid(at(130, r, 72), y - 6, "right", "b") : "") + note(520, y + 21, w, r >= 0 ? "a" : "g", "start", 11.4); }).join("");
        }, "Everything before left is final; everything from left to right is zero", "g"),

        "tp-next-permutation": diagram("Four Steps to the Next Arrangement of \"abcedda\"", 306, () => {
            const rows = [["abcedda", { 2: "a", 3: "s", 4: "s", 5: "s", 6: "s" }, "1. pivot c", "\"edda\" cannot grow", "a"], ["abcedda", { 2: "a", 5: "g" }, "2. successor d", "first letter > c from the right", "g"], ["abdedca", { 2: "g", 5: "a" }, "3. swap", "\"edca\" is still non-increasing", "p"], ["abdacde", { 2: "g", 3: "p", 4: "p", 5: "p", 6: "p" }, "4. reverse the ending", "now it is as small as possible", "p"]];
            return rows.map(([w, hl, a, b, k], i) => { const y = 16 + i * 60; return cells([...w], 24, y, 56, { hl }) + note(446, y + 14, a, k, "start", 11.6) + note(446, y + 31, b, "", "start", 10); }).join("");
        }, "Raise one letter as far right as possible, by as little as possible, then reset the rest", "g"),
    };
})(H));

    /* chapter 2 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    /* pointer label above a cell row: x is the cell centre */
    const ptr = (x, y, label, k) => mid(x, y, label, k, 11) + arr(x, y + 5, x, y + 22, k);
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    /* square matrix; hl: { "r,c": colour } */
    const grid = (m, x, y, cw, hl = {}, k = "b", h = cw) => m.map((row, r) => row.map((v, c) => card(x + c * cw, y + r * h, cw - 4, h - 4, v, hl[`${r},${c}`] || k, 11.4)).join("")).join("");
    return {
        "hm-lookup": diagram("A List Is Searched, a Map Is Asked", 286, () => {
            const rows = [["fig", 7], ["mango", 4], ["cherry", 9], ["kiwi", 1], ["plum", 3]];
            let s = panel(14, 12, 336, 218, "LIST: price of \"plum\"?", "r");
            rows.forEach(([n, p], i) => { const y = 52 + i * 34, k = i === 4 ? "g" : "s"; s += card(36, y, 110, 28, n, k) + card(150, y, 50, 28, p, k) + note(216, y + 18, `check ${i + 1}${i === 4 ? ": found" : ""}`, i === 4 ? "g" : "r", "start", 10.6); });
            s += panel(370, 12, 336, 218, "HASH MAP: price of \"plum\"?", "g");
            s += card2(386, 118, 84, 44, "\"plum\"", "key", "a") + arr(472, 140, 504, 140, "a") + card2(508, 118, 78, 44, "hash", "compute", "p") + arr(588, 140, 624, 140, "p") + card2(628, 118, 62, 44, "3", "value", "g");
            return s + mid(538, 88, "one computation, one place to look", "w", 11) + mid(538, 196, "the other prices are never touched", "", 10.4);
        }, "List: up to N checks  •  Map: about 1 step, however many prices there are", "g"),

        "hm-collision": diagram("One Computation Picks One Bucket", 290, () => {
            let s = card2(22, 172, 96, 44, "get(\"plum\")", "key", "a") + arr(120, 194, 146, 194, "a") + card2(150, 172, 120, 44, "4 letters", "4 % 5 = 4", "p") + arr(272, 194, 312, 194, "a");
            const b = [["mango: 4"], ["cherry: 9"], [], ["fig: 7"], ["kiwi: 1", "plum: 3"]];
            b.forEach((v, i) => { const y = 14 + i * 41, k = i === 4 ? "a" : "s"; s += box(316, y, 84, 32, k, 6) + mid(358, y + 20, `bucket ${i}`, k === "a" ? "a" : ""); if (!v.length) s += note(424, y + 20, "empty");
                v.forEach((w, j) => { s += arr(j ? 534 : 402, y + 16, j ? 558 : 426, y + 16, k) + card(j ? 562 : 430, y, 102, 32, w, j ? "g" : k === "a" ? "b" : "s", 11); }); });
            return s + mid(481, 226, "not equal, go on", "a", 10) + mid(613, 226, "equal: found", "g", 10);
        }, "Buckets 0 to 3 are never opened. The stored key shows which entry is yours", "a"),

        "hm-chaining": diagram("Two Ways to Store Two Keys With the Same Place", 306, () => {
            const slots = (x, v) => v.map(([t, k], i) => note(x + 22, 72 + i * 36, i, "", "middle") + card(x + 38, 54 + i * 36, 100, 29, t, k, 11)).join("");
            let s = panel(14, 12, 336, 238, "CHAINING", "b") + slots(14, [["mango", "b"], ["cherry", "b"], ["", "s"], ["fig", "b"], ["kiwi", "a"]]) + arr(154, 212, 194, 212, "a") + card(198, 198, 100, 29, "plum", "g", 11) + mid(248, 186, "added to the list", "g", 10);
            s += panel(370, 12, 336, 238, "OPEN ADDRESSING", "p") + slots(370, [["plum", "g"], ["cherry", "b"], ["", "s"], ["fig", "b"], ["kiwi", "a"]]);
            s += note(528, 208, "1. slot 4 is taken", "a", "start", 10.4) + curve("M 612 194 C 612 140, 612 68, 514 68", "g") + note(528, 58, "2. next slot is 0: free", "g", "start", 10.4);
            return s;
        }, "Lists grow beside the array  •  Or: every entry lives inside the array", "a"),

        "hm-rehash": diagram("More Buckets, New Places", 262, () => {
            const row = (y, n, cw, m, hl, name, sub) => { let s = note(20, y + 14, name, "w", "start", 12) + note(20, y + 31, sub, "", "start", 10); for (let i = 0; i < n; i++) s += card(160 + i * cw, y, cw - 6, 38, m[i] || "", hl[i] || "s", 12) + mid(160 + i * cw + (cw - 6) / 2, y - 7, i, "", 9.6); return s; };
            let s = row(34, 4, 68, { 1: "5", 2: "10", 3: "3, 7" }, { 1: "b", 2: "b", 3: "r" }, "4 buckets", "key % 4");
            s += row(152, 8, 68, { 2: "10", 3: "3", 5: "5", 7: "7" }, { 2: "b", 3: "b", 5: "g", 7: "g" }, "8 buckets", "key % 8");
            s += card2(460, 30, 230, 46, "load factor 4 / 4 = 1", "over the limit of 0.75: grow", "r");
            const c = (i) => 160 + i * 68 + 31;
            s += arr(c(1), 74, c(5), 131, "g") + arr(c(3), 74, c(7), 131, "g") + note(540, 96, "5 and 7 move", "g");
            return s;
        }, "New load factor 4 / 8 = 0.5. Every key is placed again: O(N) now, rare later", "g"),

        "hm-choose": diagram("Map or Set? Ask What You Need to Know", 288, () => {
            let s = card2(215, 14, 290, 46, "What do I need after a key is found?", "the key is what I search for", "p");
            s += seg(360, 62, 187, 88, "s") + seg(360, 62, 533, 88, "s");
            const col = (x, q, name, sub, k, list) => card(x, 88, 326, 30, q, k, 11.2) + arr(x + 163, 120, x + 163, 136, k) + card2(x + 83, 140, 160, 42, name, sub, k) + list.map((t, i) => mid(x + 163, 202 + i * 17, t, i ? "" : "", 10.6)).join("");
            s += col(24, "nothing more: is it there?", "Hash set", "keys only", "g", ["Sudoku board, zero striping,", "longest chain"]);
            s += col(370, "a fact about it: where, how many?", "Hash map", "key → value", "b", ["pair sum: value → index", "geometric triplets: value → count"]);
            return s;
        }, "The key is what you search for; the value is what you want to learn", "a"),

        "hm-cache": diagram("The Browser Asks Its Map Before It Asks the Network", 262, () => {
            let s = card2(18, 28, 120, 44, "/logo.png", "address = key", "g") + card2(18, 134, 120, 44, "/new.css", "address = key", "a");
            s += panel(238, 14, 214, 178, "CACHE (HASH MAP)", "b") + card(252, 56, 90, 28, "/logo.png", "g", 10.6) + card(348, 56, 90, 28, "image", "g", 10.6) + card(252, 92, 90, 28, "/home", "s", 10.6) + card(348, 92, 90, 28, "page", "s", 10.6);
            s += `<rect x="252" y="142" width="186" height="28" rx="7" fill="none" stroke="${P.a[0]}" stroke-width="1.6" stroke-dasharray="5 4"/>` + mid(345, 160, "/new.css: missing", "a", 10.6);
            s += arr(140, 58, 232, 66, "g") + arr(140, 156, 232, 156, "a") + arr(454, 70, 534, 70, "g") + card2(538, 48, 160, 44, "use saved copy", "hit: no network", "g") + arr(454, 150, 534, 150, "a") + card2(538, 128, 160, 44, "download it", "miss: slow, once", "a");
            return s + curve("M 600 176 C 590 206, 345 216, 345 176", "a", "5 4") + mid(640, 200, "then store it", "a", 10.4);
        }, "Second visit: /new.css is a hit too", "g"),

        "hm-complement": diagram("Ask the Map for the Partner, Then Store Yourself", 292, () => {
            const v = [5, 8, -2, 6, 1], rows = [["5", "4 - 5 = -1", "empty", "no → store 5: 0", "s"], ["8", "4 - 8 = -4", "5: 0", "no → store 8: 1", "s"], ["-2", "4 - (-2) = 6", "5: 0, 8: 1", "no → store -2: 2", "s"], ["6", "4 - 6 = -2", "5: 0, 8: 1, -2: 2", "yes → [2, 3]", "g"]];
            let s = note(20, 36, "nums, target 4", "w", "start", 11.4) + cells(v, 190, 24, 66, { idx: true, hl: { 2: "g", 3: "g", 4: "s" } });
            s += mid(48, 88, "x", "a") + mid(150, 88, "partner needed", "p") + mid(372, 88, "map before this step", "b") + mid(600, 88, "partner in the map?", "w");
            rows.forEach(([x, n, m, r, k], i) => { const y = 98 + i * 36; s += card(24, y, 48, 29, x, "a") + card(82, y, 136, 29, n, "p", 11) + card(228, y, 288, 29, m, i ? "b" : "s", 11) + card(526, y, 172, 29, r, k === "g" ? "g" : "s", 10.8); });
            return s;
        }, "The map holds only what stands to the left, so x is never paired with itself", "g"),

        "hm-subgrid": diagram("Divide by 3 to Find the Box of a Cell", 330, () => {
            let s = "", x0 = 46, y0 = 32, u = 25;
            for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const inBox = r >= 3 && r < 6 && c >= 6, on = r === 4 && c === 7; s += box(x0 + c * u + Math.floor(c / 3) * 5, y0 + r * u + Math.floor(r / 3) * 5, u - 3, u - 3, on ? "g" : inBox ? "a" : "s", 3, on ? 2.4 : 1); }
            for (let i = 0; i < 9; i++) s += mid(x0 + i * u + Math.floor(i / 3) * 5 + 11, y0 - 6, i, i === 7 ? "g" : "", 9.6) + mid(x0 - 12, y0 + i * u + Math.floor(i / 3) * 5 + 14, i, i === 4 ? "g" : "", 9.6);
            s += card2(326, 32, 150, 46, "cell (4, 7)", "row 4, column 7", "g") + arr(478, 55, 510, 55, "a") + card2(514, 32, 180, 46, "box (1, 2)", "4 // 3 = 1, 7 // 3 = 2", "a");
            s += note(326, 112, "whole division by 3", "p", "start", 11);
            [["0 1 2", "0"], ["3 4 5", "1"], ["6 7 8", "2"]].forEach(([a, b], i) => { const x = 326 + i * 126; s += card(x, 122, 112, 30, a, "s", 12) + arr(x + 56, 154, x + 56, 172, "p") + card(x + 34, 176, 44, 28, b, "p", 12); });
            s += note(326, 236, "this cell is checked in", "w", "start", 11) + pill(326, 246, 112, 28, "rows[4]", "b") + pill(448, 246, 112, 28, "cols[7]", "b") + pill(570, 246, 124, 28, "boxes[1][2]", "a");
            return s;
        }, "Each cell belongs to 3 groups, and each group has its own set: 27 sets", "a"),

        "hm-zero-sets": diagram("Two Sets Decide About Every Cell", 290, () => {
            const a = [[3, 1, 0, 2], [4, 5, 6, 7], [8, 0, 9, 1], [2, 3, 4, 5]], b = [[0, 0, 0, 0], [4, 0, 0, 7], [0, 0, 0, 0], [2, 0, 0, 5]], hl = {};
            b.forEach((r, i) => r.forEach((v, j) => { hl[`${i},${j}`] = v ? "g" : "a"; }));
            const lab = (x) => [0, 1, 2, 3].map((i) => mid(x + i * 44 + 20, 38, i, "", 9.6) + mid(x - 12, 46 + i * 44 + 24, i, "", 9.6)).join("");
            let s = lab(36) + grid(a, 36, 46, 44, { "0,2": "r", "2,1": "r" }) + mid(122, 22, "pass 1: find the zeros", "w");
            s += arr(218, 90, 250, 90, "r") + card2(254, 62, 200, 46, "zeroRows = {0, 2}", "zeroCols = {1, 2}", "r") + arr(456, 90, 488, 90, "a");
            s += note(254, 142, "(1, 2): column 2 is in the set", "a", "start", 9.8) + note(254, 158, "→ becomes 0", "a", "start", 9.8) + note(254, 190, "(1, 3): neither is in a set", "g", "start", 9.8) + note(254, 206, "→ keeps 7", "g", "start", 9.8);
            return s + lab(512) + grid(b, 512, 46, 44, hl) + mid(598, 22, "pass 2: rewrite", "w");
        }, "A cell becomes 0 when its row or its column is in a set: two O(1) questions", "a"),

        "hm-zero-markers": diagram("The First Row and Column Store the Marks", 306, () => {
            const Z = [["1. set the flags", [[3, 1, 0, 2], [4, 5, 6, 7], [8, 0, 9, 1], [2, 3, 4, 5]], { "0,2": "r" }, "row 0 has a zero", "column 0 has none"],
                ["2. mark", [[3, 0, 0, 2], [4, 5, 6, 7], [0, 0, 9, 1], [2, 3, 4, 5]], { "0,1": "a", "2,0": "a", "2,1": "r", "0,2": "a" }, "zero at (2, 1)", "marks (2, 0) and (0, 1)"],
                ["3. fill the inside", [[3, 0, 0, 2], [4, 0, 0, 7], [0, 0, 0, 0], [2, 0, 0, 5]], { "0,1": "a", "0,2": "a", "2,0": "a", "1,1": "g", "1,2": "g", "2,1": "g", "2,2": "g", "2,3": "g", "3,1": "g", "3,2": "g" }, "read the marks", "never write them"],
                ["4. finish the edges", [[0, 0, 0, 0], [4, 0, 0, 7], [0, 0, 0, 0], [2, 0, 0, 5]], { "0,0": "g", "0,1": "g", "0,2": "g", "0,3": "g" }, "flag is true: clear row 0", "column 0 stays"]];
            return Z.map(([t, m, hl, a, b], i) => { const x = 20 + i * 175; return mid(x + 76, 28, t, "w", 11.2) + grid(m, x, 42, 38, hl, "s") + mid(x + 76, 220, a, "a", 10) + mid(x + 76, 237, b, "", 10); }).join("");
        }, "In step 2 the zeros of row 0 look alike: only the flag knows one was original", "a"),

        "hm-chain-start": diagram("Only a Number Without a Left Neighbour Starts a Chain", 290, () => {
            const v = [12, 4, 10, 3, 5, 20, 11, 2], hl = {}; v.forEach((x, i) => { hl[i] = [2, 10, 20].includes(x) ? "a" : "s"; });
            let s = note(20, 41, "nums", "w", "start", 12) + cells(v, 100, 20, 70, { hl }) + note(100, 74, "amber: x - 1 is missing, so x is a start", "a", "start", 10.4);
            [[[2, 3, 4, 5], "1 is missing", "length 4: longest", "g"], [[10, 11, 12], "9 is missing", "length 3", "b"], [[20], "19 is missing", "length 1", "b"]].forEach(([c, w, l, k], i) => { const y = 94 + i * 48; s += note(20, y + 20, w, "a") + c.map((n, j) => (j ? arr(114 + j * 90, y + 16, 136 + j * 90, y + 16, k) : "") + card(160 + (j - 0) * 90 - 20, y, 60, 32, n, j ? k : "a")).join("") + note(540, y + 20, l, k, "start", 11); });
            return s;
        }, "4 + 3 + 1 = 8 numbers: each one is walked over once, so O(N) in total", "g"),

        "hm-geo-middle": diagram("Stand on the Middle Number and Multiply the Counts", 292, () => {
            const v = [1, 3, 9, 3, 9, 27, 27], x0 = 112;
            let s = cells(v, x0, 46, 72, { idx: false, hl: { 0: "s", 2: "s", 1: "b", 3: "b", 4: "a", 5: "g", 6: "g" } }) + ptr(at(x0, 4, 72), 20, "x = 9", "a");
            s += note(20, 67, "r = 3", "w", "start", 12);
            s += seg(at(x0, 1, 72), 82, 210, 118, "b") + seg(at(x0, 3, 72), 82, 270, 118, "b") + seg(at(x0, 5, 72), 82, 520, 118, "g") + seg(at(x0, 6, 72), 82, 560, 118, "g");
            s += card2(130, 122, 220, 46, "left[9 / 3] = left[3] = 2", "3s before x", "b") + card2(420, 122, 220, 46, "right[9 × 3] = right[27] = 2", "27s after x", "g");
            s += arr(240, 170, 310, 192, "b") + arr(530, 170, 450, 192, "g") + card2(270, 196, 220, 40, "2 × 2 = 4 triplets", "each 3 pairs with each 27", "p");
            return s;
        }, "Left and right of x are separate maps, so the order i < j < k is always right", "a"),
    };
})(H));

    /* chapter 3 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    /* tree of labelled boxes: nodes { id: [cx, y, label, colour, width] }, edges [[a, b, colour, dash]] */
    const tree = (nodes, edges, h = 30) => edges.map(([a, b, k = "s", d = ""]) => seg(nodes[a][0], nodes[a][1] + h, nodes[b][0], nodes[b][1], k, d)).join("") +
        Object.values(nodes).map(([x, y, l, k = "b", w = 70]) => card(x - w / 2, y, w, h, l, k, 11.4)).join("");
    return {
        "re-promise": diagram("Solve One Step, Trust the Same Function With the Rest", 236, () => {
            let s = note(20, 41, "total of", "w") + cells([4, 1, 6, 2], 130, 20, 66, { hl: { 0: "a" } }) + note(420, 41, "this function returns the total", "p");
            s += arr(160, 56, 160, 92, "a") + arr(292, 56, 292, 92, "p");
            s += card2(110, 96, 100, 48, "4", "my own step", "a") + mid(226, 125, "+", "w", 16) + card2(242, 96, 180, 48, "total([1, 6, 2]) = 9", "trusted, not followed", "p");
            return s + arr(426, 120, 470, 120, "g") + card2(474, 96, 150, 48, "4 + 9 = 13", "the promise holds", "g") + mid(332, 172, "base case: total([]) = 0, nothing to trust", "", 10.6);
        }, "Check the base case and one step: like dominoes, the rest follows", "a"),

        "re-stack": diagram("Down to the Base Case, Then the Answers Come Back", 306, () => {
            const v = [[0, "4", 13, "4 + 9"], [1, "1", 9, "1 + 8"], [2, "6", 8, "6 + 2"], [3, "2", 2, "2 + 0"], [4, "end", 0, "base case"]];
            let s = mid(150, 20, "calls go down", "a", 11.4) + mid(560, 20, "answers come back", "g", 11.4);
            v.forEach(([i, x, r, how], k) => { const y = 30 + k * 45; s += card2(230, y, 200, 34, `total(nums, ${i})`, i < 4 ? `nums[${i}] = ${x}` : "nothing left", i < 4 ? "b" : "p") + card(500, y, 120, 34, how, i < 4 ? "s" : "p", 11) + card(640, y, 60, 34, String(r), "g", 12.6) + arr(434, y + 17, 496, y + 17, "s") + mid(630, y + 21, "=", "w", 12); if (k < 4) s += arr(214, y + 17, 214, y + 58, "a") + arr(710, y + 58, 710, y + 20, "g"); });
            return s + mid(108, 110, "each call", "", 10.4) + mid(108, 126, "waits for", "", 10.4) + mid(108, 142, "the next one", "", 10.4);
        }, "5 frames at the deepest point: the space is the depth, not the number of all calls", "g"),

        "re-before-after": diagram("The Line Above the Call Runs Going Down, the Line Below Coming Back", 268, () => {
            let s = ""; [3, 2, 1].forEach((n, i) => { const y = 16 + i * 56; s += card(150 + i * 40, y, 130, 32, `down ${n}`, "a", 11.6) + card(460 - i * 40, y, 130, 32, `up ${n}`, "g", 11.6) + mid(120 + i * 40, y + 21, i + 1, "a", 12) + mid(612 - i * 40, y + 21, 6 - i, "g", 12); if (i < 2) s += arr(215 + i * 40, y + 34, 247 + i * 40, y + 54, "a") + arr(493 - i * 40, y + 54, 525 - i * 40, y + 34, "g"); });
            s += card(310, 178, 120, 30, "visit(0): stop", "p", 11) + arr(304, 162, 330, 174, "a") + arr(410, 174, 436, 162, "g");
            return s + note(20, 38, "before", "a", "start", 12) + note(20, 56, "the call", "a", "start", 10.4) + note(652, 38, "after", "g", "start", 12) + note(652, 56, "the call", "g", "start", 10.4);
        }, "Same function, two orders: 3, 2, 1 on the way down and 1, 2, 3 on the way back", "p"),

        "re-shapes": diagram("Count the Calls and You Know the Cost", 300, () => {
            const dot = (x, y, k, r = 5) => box(x - r, y - r, 2 * r, 2 * r, k, r, 1.4);
            const col = (x, t, u, k, body, n) => panel(x, 12, 166, 230, t, k) + body + mid(x + 83, 214, n, k, 12) + mid(x + 83, 232, u, "", 10);
            let a = ""; for (let i = 0; i < 8; i++) { if (i) a += seg(99, 56 + (i - 1) * 18, 99, 56 + i * 18, "b"); } for (let i = 0; i < 8; i++) a += dot(99, 56 + i * 18, "b");
            let h = ""; [0, 1, 2].forEach((i) => { if (i) h += seg(273, 66 + (i - 1) * 40, 273, 66 + i * 40, "g"); }); [8, 4, 2].forEach((n, i) => { h += dot(273, 66 + i * 40, "g", 7) + note(288, 70 + i * 40, `size ${n}`, ""); });
            const tr = (cx, k, y0, dy, w, lv) => { let s = "", d = ""; for (let l = 0; l < lv; l++) for (let i = 0; i < 2 ** l; i++) { const X = cx + ((i + 0.5) / 2 ** l - 0.5) * w; if (l) s += seg(cx + ((Math.floor(i / 2) + 0.5) / 2 ** (l - 1) - 0.5) * w, y0 + (l - 1) * dy, X, y0 + l * dy, k, "", 1.2); d += dot(X, y0 + l * dy, k, l > 3 ? 2.6 : 4.4); } return s + d; };
            return col(16, "ONE, SIZE N - 1", "O(N)", "b", a, "8 calls") + col(190, "ONE, HALF", "O(log N)", "g", h, "3 calls") + col(364, "TWO, HALF EACH", "O(N)", "a", tr(447, "a", 62, 36, 140, 4), "15 calls") + col(538, "TWO, SIZE N - 1", "O(2^N)", "r", tr(621, "r", 62, 20, 150, 5) + mid(621, 166, "and 3 more levels", "", 9.6), "255 calls");
        }, "N = 8 each time. Two innocent calls in one line can make the difference between 8 and 255", "p"),

        "re-choose": diagram("Recursion or Loop?", 262, () => {
            const row = (y, q, s, a, u, k) => card2(20, y, 300, 46, q, s, "p") + arr(324, y + 23, 396, y + 23, k) + mid(358, y + 15, "yes", k) + card2(400, y, 300, 46, a, u, k);
            return row(12, "One straight chain of calls?", "sum, count, search in a list", "Write a loop", "shorter, and no stack limit", "b") + row(76, "The same smaller problem twice?", "fib(5) needs fib(3) twice", "Recursion with a memo", "each part is solved once", "a") + row(140, "Nested data or several branches?", "brackets, trees, all choices", "Plain recursion", "a loop would need its own stack", "g") + arr(170, 60, 170, 72, "s") + arr(170, 124, 170, 136, "s") + note(182, 71, "no", "", "start", 9.6) + note(182, 135, "no", "", "start", 9.6);
        }, "Very deep input? Keep your own stack, whatever the shape", "r"),

        "re-json": diagram("One Call per Nested Part", 284, () => {
            const N = { o: [330, 14, '{ id: 7, tags: [...] }', "a", 200], n: [190, 78, "7", "g", 60], l: [440, 78, '["a", ["b"]]', "a", 130], a: [360, 142, '"a"', "g", 60], m: [520, 142, '["b"]', "a", 80], b: [520, 188, '"b"', "g", 60] };
            return tree(N, [["o", "n", "b"], ["o", "l", "b"], ["l", "a", "b"], ["l", "m", "b"], ["m", "b", "b"]], 28) + note(20, 34, "amber: makes calls", "a") + note(20, 52, "green: base case", "g") + mid(220, 64, "id", "") + note(600, 34, "depth unknown:", "w") + note(600, 50, "no fixed number", "") + note(600, 66, "of loops", "");
        }, "write(value): a plain value is written, a container calls write for each part", "g"),

        "re-power": diagram("Halve the Power, Square the Answer", 262, () => {
            const v = [[13, "64 × 64 × 2", 8192, "odd"], [6, "8 × 8", 64, "even"], [3, "2 × 2 × 2", 8, "odd"], [1, "1 × 1 × 2", 2, "odd"], [0, "base case", 1, ""]];
            return v.map(([p, how, r, w], i) => { const x = 18 + i * 140; return card2(x, 30, 116, 44, `2^${p}`, w ? `${p} is ${w}` : "power 0", i === 4 ? "p" : "a") + card2(x, 134, 116, 48, String(r), how, i ? "b" : "g") + (i < 4 ? arr(x + 118, 52, x + 136, 52, "a") + arr(x + 136, 158, x + 118, 158, "g") : arr(x + 58, 76, x + 58, 130, "p")); }).join("") + mid(300, 20, "down: half of the power, rounded down", "a", 11) + mid(300, 204, "back: square it, and multiply by 2 once more if the power is odd", "g", 11);
        }, "13 → 6 → 3 → 1 → 0: 5 calls instead of 14. For a billion: about 30", "g"),

        "re-flatten": diagram("The Calls Have the Shape of the Data", 262, () => {
            let s = note(20, 37, "input", "w") + [["4", 90, "g", 50], ["[ 7, [ 1, 9 ] ]", 150, "a", 190], ["[ ]", 350, "s", 60], ["3", 420, "g", 50]].map(([l, x, k, w]) => card(x, 18, w, 32, l, k, 12)).join("");
            s += arr(245, 54, 245, 84, "a") + note(256, 74, "call 2", "a") + card(170, 88, 50, 32, "7", "g", 12) + card(230, 88, 110, 32, "[ 1, 9 ]", "a", 12) + arr(285, 124, 285, 150, "a") + note(296, 142, "call 3", "a") + card(230, 154, 50, 32, "1", "g", 12) + card(290, 154, 50, 32, "9", "g", 12);
            s += arr(380, 54, 380, 84, "s") + note(391, 74, "call 4: nothing to do", "");
            return s + note(520, 110, "result", "w") + cells([4, 7, 1, 9, 3], 520, 120, 37, { k: "g" }) + note(520, 176, "written in the order", "") + note(520, 192, "in which it is met", "") + note(520, 39, "call 1: the outer list", "a");
        }, "A call for an inner list is finished before the loop goes on, so the order is right", "g"),

        "re-grammar": diagram("Ask Only the Parent, Not the Whole Row", 296, () => {
            const R = ["0", "01", "0110", "01101001"], path = [0, 1, 2, 5];
            let s = ""; const X = (r, i) => 60 + ((i + 0.5) / 2 ** r) * 400;
            for (let r = 1; r < 4; r++) [...R[r]].forEach((_, i) => { const on = path[r] === i; s += seg(X(r - 1, i >> 1), 20 + (r - 1) * 58 + 30, X(r, i), 20 + r * 58, on ? "a" : "s", on ? "" : "3 4", on ? 2.4 : 1.2); });
            R.forEach((row, r) => { s += note(18, 40 + r * 58, `row ${r + 1}`, ""); [...row].forEach((c, i) => { s += card(X(r, i) - 18, 20 + r * 58, 36, 30, c, path[r] === i ? "a" : "s", 12.6); }); });
            [["row 1", "always 0", "p"], ["2nd child", "opposite: 1", "a"], ["1st child", "a copy: 1", "b"], ["2nd child", "opposite: 0", "g"]].forEach(([a, b, k], r) => { s += note(500, 33 + r * 58, a, "") + note(500, 49 + r * 58, b, k, "start", 11.4); });
            return s;
        }, "Position 6 → parent 3 → parent 2 → parent 1: 4 calls instead of 8 symbols", "a"),

        "re-hanoi": diagram("Everything Turns Around the Largest Disk", 262, () => {
            const peg = (x, l, disks) => seg(x, 58, x, 168, "s", "", 3) + seg(x - 23, 168, x + 23, 168, "s", "", 3) + mid(x, 186, l, "w", 11) + disks.map(([w, k], i) => box(x - w / 2, 152 - i * 16, w, 14, k, 5)).join("");
            const S = [[28, "b"], [16, "b"]], big = [42, "a"];
            const scene = (x, t, a, b, c, w, k) => mid(x + 84, 20, t, k, 11) + mid(x + 84, 38, w, "", 10) + peg(x + 32, "A", a) + peg(x + 84, "B", b) + peg(x + 136, "C", c);
            return scene(8, "start", [big, ...S], [], [], "n disks on A", "p") + scene(186, "1. small tower", [big], S, [], "n - 1 disks, A → B", "b") + scene(364, "2. largest disk", [], S, [big], "one move, A → C", "a") + scene(542, "3. small tower", [], [], [big, ...S], "n - 1 disks, B → C", "g") + [181, 359, 537].map((x) => seg(x, 14, x, 190, "s", "3 5", 1)).join("");
        }, "Steps 1 and 3 are the same problem with n - 1 disks: M(n) = 2 × M(n - 1) + 1 = 2^n - 1", "a"),

        "re-decode": diagram("An Opening Bracket Starts a Call, a Closing Bracket Ends It", 300, () => {
            const ch = [..."2[ab3[c]]d"], lv = [0, 1, 1, 1, 1, 2, 2, 2, 1, 0], K = ["b", "a", "p"];
            let s = ch.map((c, i) => card(140 + i * 44, 16, 38, 32, c, c === "[" || c === "]" ? K[i === 1 || i === 8 ? 1 : 2] : K[lv[i]], 12.6)).join("") + note(20, 37, "input", "w");
            const row = (y, l, x1, x2, k, reads, back) => note(20, y + 14, l, k, "start", 11.4) + seg(x1, y + 10, x2, y + 10, k, "", 3) + note(590, y + 6, reads, "") + note(590, y + 22, back, k, "start", 11);
            s += row(72, "call 1", 140, 574, "b", "2, then d", "abcccabcccd") + row(122, "call 2", 228, 530, "a", "ab, 3", "abccc") + row(172, "call 3", 404, 486, "p", "c", "c");
            s += arr(203, 86, 224, 124, "a") + arr(385, 136, 400, 174, "p") + arr(490, 174, 508, 140, "g") + arr(534, 124, 552, 90, "g");
            return s + mid(330, 224, "back in call 2:  \"ab\" + 3 × \"c\"", "p", 11) + mid(330, 242, "back in call 1:  2 × \"abccc\" + \"d\"", "a", 11);
        }, "All calls share one read position: after ] the caller goes on right behind it", "g"),

        "re-parens": diagram("Two Rules, and No Path Ends in a Dead End", 314, () => {
            const N = { r: [330, 12, "start", "p", 70], x: [560, 66, ")", "r", 60], a: [270, 66, "(", "b", 60], b: [170, 120, "((", "b", 70], c: [370, 120, "()", "b", 70], d: [170, 174, "(()", "b", 80], e: [370, 174, "()(", "b", 80], f: [170, 222, "(())", "g", 90], g: [370, 222, "()()", "g", 90] };
            return tree(N, [["r", "a", "a"], ["r", "x", "r", "4 4"], ["a", "b", "a"], ["a", "c", "a"], ["b", "d", "a"], ["c", "e", "a"], ["d", "f", "a"], ["e", "g", "a"]], 26) + mid(646, 83, "nothing is open", "r") + note(20, 137, "2 opened: no", "") + note(20, 151, "third ( allowed", "") + note(430, 137, "0 open: ) is", "") + note(430, 151, "not allowed", "") + note(520, 192, "( while opened < n", "a", "start", 11) + note(520, 212, ") while closed < opened", "a", "start", 11);
        }, "n = 2: 8 calls lead to 2 results. Testing at the end would build 16 texts", "g"),

        "re-ways": diagram("Choose the Operator That Comes Last, Then Solve Both Sides", 290, () => {
            const row = (y, i, l, r, res, k) => { const t = ["2", "*", "3", "-", "4", "*", "5"]; return cells(t, 20, y, 36, { k: "s", h: 34, hl: { [i]: "a" } }) + arr(274, y + 17, 300, y + 17, k) + card2(304, y - 4, 110, 42, l[0], l[1], "b") + mid(428, y + 22, t[i], "a", 15) + card2(442, y - 4, 110, 42, r[0], r[1], "b") + arr(556, y + 17, 580, y + 17, "g") + card(584, y - 4, 120, 42, res, "g", 12); };
            return mid(146, 24, "amber: carried out last", "a") + mid(359, 24, "left side", "w") + mid(497, 24, "right side", "w") + mid(644, 24, "results", "g") + row(46, 1, ["2", "one result"], ["-17, -5", "3-4*5: two ways"], "-34, -10", "a") + row(112, 3, ["6", "2*3"], ["20", "4*5"], "-14", "a") + row(178, 5, ["-2, 2", "2*3-4: two ways"], ["5", "one result"], "-10, 10", "a");
        }, "Every result on the left with every result on the right: 2 + 1 + 2 = 5 results", "g"),
    };
})(H));

    /* chapter 4 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    const W = 44, HH = 32;
    /* chain of nodes joined by arrows. v: values, o: { k, hl, gap, end, cut, w } ; cut: indexes whose arrow is not drawn; ah: arrow colours */
    const chain = (v, x, y, { k = "b", hl = {}, gap = 30, end = false, cut = [], ah = {}, w = W } = {}) => v.map((n, i) => card(x + i * (w + gap), y, w, HH, n, hl[i] || k, 12) +
        ((i < v.length - 1 || end) && !cut.includes(i) ? arr(x + i * (w + gap) + w + 2, y + 16, x + (i + 1) * (w + gap) - 4, y + 16, ah[i] || "s") : "")).join("") + (end ? note(x + v.length * (w + gap), y + 20, "null") : "");
    const cx = (x, i, gap = 30, w = W) => x + i * (w + gap) + w / 2;
    /* label with an arrow down to a node whose top is y */
    const down = (x, y, label, k) => mid(x, y - 26, label, k, 11) + arr(x, y - 21, x, y - 4, k);
    const up = (x, y, label, k) => arr(x, y + HH + 21, x, y + HH + 4, k) + mid(x, y + HH + 34, label, k, 11);
    /* two-way links between neighbours */
    const both = (v, x, y, { hl = {}, gap = 38, w = 62, k = "b", lk = {} } = {}) => v.map((n, i) => card(x + i * (w + gap), y, w, HH, n, hl[i] || k, 11.4) +
        (i < v.length - 1 ? arr(x + i * (w + gap) + w + 2, y + 10, x + (i + 1) * (w + gap) - 4, y + 10, lk[i] || "s") + arr(x + (i + 1) * (w + gap) - 2, y + 22, x + i * (w + gap) + w + 4, y + 22, lk[i] || "s") : "")).join("");
    const cross = (x, y) => seg(x - 6, y - 6, x + 6, y + 6, "r", "", 2.4) + seg(x - 6, y + 6, x + 6, y - 6, "r", "", 2.4);
    return {
        "ll-memory": diagram("An Array Is One Block, a List Is Held Together by Arrows", 290, () => {
            let s = note(20, 53, "array", "w", "start", 12) + note(20, 69, "one block", "", "start", 10);
            [["4", 100], ["7", 104], ["1", 108], ["9", 112]].forEach(([v, a], i) => { s += card(150 + i * 74, 38, 72, 36, v, "b", 12) + mid(186 + i * 74, 30, a, "", 9.8); });
            s += note(470, 53, "address of item i:", "g", "start", 11) + note(470, 70, "100 + 4 × i, one step", "g", "start", 11);
            s += note(20, 138, "linked list", "w", "start", 12) + note(20, 154, "scattered", "", "start", 10);
            const n = (x, y, v, a, nx, k) => box(x, y, 92, 38, k, 7) + seg(x + 36, y, x + 36, y + 38, k) + txt(x + 18, y + 23, v, C.text, 12) + txt(x + 64, y + 23, nx, P.a[0], 10.6) + mid(x + 46, y - 7, a === 200 ? "head: 200" : a, a === 200 ? "a" : "", 9.8);
            s += n(150, 124, "4", 200, "→ 372", "a") + n(318, 184, "7", 372, "→ 140", "b") + n(440, 124, "1", 140, "→ 516", "b") + n(600, 184, "9", 516, "null", "b");
            s += arr(244, 148, 314, 196, "a") + arr(412, 198, 440, 166, "a") + arr(534, 148, 596, 196, "a");
            return s;
        }, "Array: jump to any index  •  List: follow the arrows, but insert without shifting", "a"),

        "ll-insert": diagram("Attach the New Node First, Then Cut the Old Arrow", 268, () => {
            const side = (x, title, k) => panel(x, 12, 336, 200, title, k) + card(x + 44, 142, W, HH, 2, "b", 12) + card(x + 240, 142, W, HH, 8, "b", 12) + arr(x + 286, 158, x + 306, 158, "s") + mid(x + 318, 162, "…", "w", 12) + card(x + 142, 72, W, HH, 5, "a", 12) + mid(x + 66, 194, "prev", "a", 11);
            let s = side(14, "RIGHT ORDER", "g") + arr(202, 98, 258, 138, "g") + note(238, 104, "1. 5 → 8", "g") + arr(102, 142, 152, 102, "a") + note(116, 104, "2. 2 → 5", "a", "end") + seg(104, 158, 248, 158, "s", "5 4") + cross(176, 158);
            s += side(370, "WRONG ORDER", "r") + arr(458, 142, 508, 102, "r") + note(472, 104, "1. 2 → 5", "r", "end") + seg(460, 158, 604, 158, "s", "5 4") + cross(532, 158) + note(562, 92, "2. 5 → ?", "r") + mid(632, 194, "8 is lost", "r", 11);
            return s;
        }, "node.next = prev.next saves the way to the rest; only then prev.next = node", "g"),

        "ll-doubly": diagram("A Node That Knows Both Neighbours Can Remove Itself", 296, () => {
            const x = 250;
            let s = note(20, 56, "doubly", "g", "start", 12) + note(20, 73, "remove 7: 2 changes", "", "start", 10) + both([4, 7, 1], x, 46, { hl: { 1: "r" }, w: 56, gap: 80 });
            s += curve(`M ${x + 28} 44 C ${x + 50} 10, ${x + 278} 10, ${x + 300} 40`, "g") + mid(x + 164, 14, "4.next = 1", "g") + curve(`M ${x + 300} 80 C ${x + 278} 114, ${x + 50} 114, ${x + 28} 84`, "g") + mid(x + 164, 122, "1.prev = 4", "g");
            s += seg(20, 142, 700, 142, "s", "3 5", 1) + note(20, 190, "singly", "a", "start", 12) + note(20, 207, "7 cannot see 4", "", "start", 10);
            s += chain(["…", 4, 7, 1], x - 136 + 0, 180, { w: 56, gap: 80, hl: { 2: "r", 0: "s" } }) + down(x + 28 - 136, 180, "head", "a") + mid(x + 28, 232, "walk from the head to find 4", "a") + mid(x + 164, 172, "no arrow back", "r");
            return s;
        }, "Doubly linked: remove in O(1)  •  Singly linked: O(N) to find the node before it", "g"),

        "ll-dummy": diagram("With a Dummy Node the Head Is a Normal Node", 278, () => {
            let s = note(20, 60, "without", "r", "start", 12) + note(20, 77, "remove the head 3", "", "start", 10) + chain([3, 6, 9], 300, 48, { hl: { 0: "r" }, end: true, gap: 40 }) + mid(236, 60, "nothing", "r") + mid(236, 75, "points to 3", "r") + note(300, 104, "special case: head = head.next", "r");
            s += note(20, 188, "with dummy", "g", "start", 12) + note(20, 205, "the same code as always", "", "start", 10) + chain(["D", 3, 6, 9], 216, 176, { hl: { 0: "p", 1: "r" }, end: true, gap: 40, cut: [0] });
            s += seg(262, 192, 298, 192, "s", "5 4") + curve("M 240 174 C 262 146, 384 146, 406 171", "g") + mid(323, 144, "dummy.next = dummy.next.next", "g", 10.4);
            return s;
        }, "Return dummy.next, not head: the old head may be gone", "g"),

        "ll-choose": diagram("Three Kinds of Linked List Problems", 268, () => {
            let s = card2(240, 14, 240, 46, "What does the question ask?", "draw the arrows before and after", "p");
            const col = (x, q, a, b, k, e1, e2) => seg(360, 62, x + 105, 84, "s") + box(x, 84, 210, 30, "s") + mid(x + 105, 103, q, "w", 11) + arr(x + 105, 116, x + 105, 132, k) + card2(x, 136, 210, 44, a, b, k) + mid(x + 105, 196, e1, "", 10) + mid(x + 105, 211, e2, "", 10);
            s += col(20, "only read the list", "place two pointers", "equal distance, middle", "b", "intersection, palindrome", "");
            s += col(255, "change the arrows", "save, redirect, advance", "dummy if the head can change", "a", "reversal, k-th last node,", "flatten");
            s += col(490, "remove any node in O(1)", "doubly linked list", "plus a map to find the node", "g", "LRU cache", "");
            return s;
        }, "Whatever you still need after an overwrite must be in a variable before it", "a"),

        "ll-playlist": diagram("Moving a Song Changes Arrows, Not Songs", 238, () => {
            const x = 170;
            let s = note(20, 70, "before", "w", "start", 12) + both(["song A", "song B", "song C", "song D"], x, 50, { w: 84, gap: 44, hl: { 3: "a" } }) + note(20, 158, "after", "w", "start", 12) + both(["song A", "song D", "song B", "song C"], x, 138, { w: 84, gap: 44, hl: { 1: "a" }, lk: { 0: "g", 1: "g" } });
            s += arr(x + 3 * 128 + 30, 86, x + 128 + 52, 133, "a", "5 4") + note(478, 120, "move D behind A", "a");
            return s;
        }, "A few references are rewritten; no song is copied in memory", "g"),

        "ll-reverse": diagram("Save, Flip, Advance: One Step of the Reversal", 352, () => {
            const x = 200, g = 60, c = (i) => cx(x, i, g), row = (y, t, sub, k) => note(20, y + 14, t, k, "start", 12) + note(20, y + 31, sub, "", "start", 10);
            const bk = (i, y, k = "g") => arr(x + i * (W + g) - 2, y + 16, x + (i - 1) * (W + g) + W + 4, y + 16, k);
            let y = 40, s = row(y, "start of a step", "3 is already done", "w") + chain([3, 8, 5, 6], x, y, { gap: g, hl: { 0: "g", 1: "a" }, cut: [0] }) + down(c(0), y, "prev", "g") + down(c(1), y, "curr", "a");
            y = 120; s += row(y, "1. save", "next = curr.next", "b") + chain([3, 8, 5, 6], x, y, { gap: g, hl: { 0: "g", 1: "a", 2: "p" }, cut: [0] }) + down(c(2), y, "next", "p");
            y = 184; s += row(y, "2. flip", "curr.next = prev", "g") + chain([3, 8, 5, 6], x, y, { gap: g, hl: { 0: "g", 1: "a", 2: "p" }, cut: [0, 1] }) + bk(1, y) + mid(c(1) + 52, y + 12, "cut", "r", 10);
            y = 246; s += row(y - 6, "3. advance", "both one node on", "a") + chain([3, 8, 5, 6], x, y - 6, { gap: g, hl: { 0: "g", 1: "g", 2: "a" }, cut: [0, 1] }) + bk(1, y - 6) + note(c(1) - 14, y + 38, "prev", "g", "start", 11) + note(c(2) - 14, y + 38, "curr", "a", "start", 11);
            return s;
        }, "Left of curr: reversed. From curr on: untouched. Without next, 5 and 6 would be lost", "g"),

        "ll-reverse-rec": diagram("Trust the Recursive Call, Then Fix Two Arrows", 278, () => {
            const x = 250, g = 60, c = (i) => cx(x, i, g), row = (y, t, sub, k) => note(20, y + 14, t, k, "start", 12) + note(20, y + 31, sub, "", "start", 10);
            const bk = (i, y, k = "s") => arr(x + i * (W + g) - 2, y + 16, x + (i - 1) * (W + g) + W + 4, y + 16, k);
            let y = 42, s = row(y, "1. after the call", "8, 5, 6 are reversed", "p") + chain([3, 8, 5, 6], x, y, { gap: g, hl: { 0: "a", 1: "p", 2: "p", 3: "p" }, cut: [1, 2] }) + bk(2, y, "p") + bk(3, y, "p") + down(c(0), y, "head", "a") + down(c(3), y, "newHead", "p");
            y = 116; s += row(y, "2. head.next.next = head", "8 points back to 3", "g") + card(x, y, W, HH, 3, "a", 12) + [8, 5, 6].map((v, i) => card(x + (i + 1) * (W + g), y, W, HH, v, "p", 12)).join("") + bk(2, y, "p") + bk(3, y, "p") + arr(x + W + 2, y + 9, x + W + g - 4, y + 9, "r") + arr(x + W + g - 2, y + 23, x + W + 4, y + 23, "g");
            y = 180; s += row(y, "3. head.next = null", "3 is the new tail", "g") + [3, 8, 5, 6].map((v, i) => card(x + i * (W + g), y, W, HH, v, "g", 12)).join("") + bk(1, y, "g") + bk(2, y, "g") + bk(3, y, "g") + arr(x - 2, y + 16, x - 18, y + 16, "g") + note(x - 22, y + 20, "null", "", "end", 10);
            return s;
        }, "head.next still points to 8, the tail of the reversed part: that is how you reach it", "p"),

        "ll-kth": diagram("Keep a Distance of k, and the End Tells You the Place", 312, () => {
            const x = 190, g = 34, v = ["D", 6, 2, 9, 4, 8], c = (i) => cx(x, i, g), row = (y, t, sub, k) => note(20, y + 14, t, k, "start", 12) + note(20, y + 31, sub, "", "start", 10);
            let y = 40, s = row(y, "1. open the gap", "leader goes k = 3 steps", "a") + chain(v, x, y, { gap: g, hl: { 0: "b", 3: "a" } }) + down(c(0), y, "trailer", "b") + down(c(3), y, "leader", "a");
            y = 128; s += row(y, "2. move together", "until leader is last", "w") + chain(v, x, y, { gap: g, hl: { 2: "b", 3: "r", 5: "a" } }) + down(c(2), y, "trailer", "b") + down(c(5), y, "leader", "a");
            y = 208; s += row(y, "3. skip one node", "9 is the 3rd last", "g") + chain(v, x, y, { gap: g, hl: { 2: "b", 3: "r" }, cut: [2, 3] }) + curve(`M ${c(2) + 8} ${y - 2} C ${c(2) + 30} ${y - 26}, ${c(4) - 30} ${y - 26}, ${c(4) - 6} ${y - 4}`, "g") + mid(c(3), y + 50, "removed", "r");
            return s;
        }, "leader on the last node → trailer stands just before the k-th last node", "g"),

        "ll-intersect": diagram("A Then B Is as Long as B Then A", 292, () => {
            const A = [3, 5, 2, 7, 1, "–", 9, 7], B = [9, 7, 1, "–", 3, 5, 2, 7], x = 150, w = 66, kA = ["b", "b", "b", "s", "s", "s", "p", "g"], kB = ["p", "s", "s", "s", "b", "b", "b", "g"];
            const hl = (k) => Object.fromEntries(k.map((v, i) => [i, v]));
            let s = note(20, 38, "list A", "b", "start", 12) + chain([3, 5, 2], 150, 22, { k: "b", gap: 28 }) + note(20, 84, "list B", "p", "start", 12) + chain([9], 294, 68, { k: "p" }) + chain([7, 1], 420, 44, { k: "a", gap: 28, end: true }) + arr(340, 38, 416, 54, "b") + arr(340, 84, 416, 66, "p") + mid(478, 98, "shared nodes", "a", 10.4);
            s += note(20, 154, "ptrA: A → B", "b", "start", 11.4) + cells(A, x, 134, w, { hl: hl(kA) }) + note(20, 204, "ptrB: B → A", "p", "start", 11.4) + cells(B, x, 184, w, { hl: hl(kB) });
            s += A.map((_, i) => mid(x + i * w + 30, 126, i + 1, "", 9.6)).join("") + note(690, 180, "same", "g", "end", 10.6) + note(20, 236, "step 1 to 8; the dash is null", "", "start", 10);
            return s;
        }, "5 + 3 = 3 + 5: both pointers have made up the difference and meet on node 7", "g"),

        "ll-lru": diagram("The Map Finds the Node, the List Knows the Age", 270, () => {
            const x = 30, w = 104, g = 34;
            let s = both(["head", "5 | 50", "8 | 80", "3 | 30", "tail"], x, 46, { w, gap: g, hl: { 0: "s", 4: "s", 2: "a" } });
            const c = (i) => x + i * (w + g) + w / 2;
            s += mid(c(0), 32, "dummy", "", 10) + mid(c(1), 32, "least recently used", "r", 10) + mid(c(3), 32, "most recently used", "g", 10) + mid(c(4), 32, "dummy", "", 10);
            s += box(30, 146, 512, 64, "b", 10) + note(48, 174, "hash map", "b", "start", 11.4) + note(48, 191, "key → node", "", "start", 10);
            [5, 8, 3].forEach((k, i) => { s += card(c(i + 1) - 26, 164, 52, 28, k, k === 8 ? "a" : "b", 12) + arr(c(i + 1), 162, c(i + 1), 82, k === 8 ? "a" : "s", k === 8 ? "" : "5 4"); });
            return s + note(30, 116, "get(8): one jump, no walk", "a", "start", 10.4);
        }, "Map: O(1) access to a node  •  Doubly linked list: O(1) removal and O(1) append", "a"),

        "ll-append": diagram("Four Arrows Put a New Node Before the Tail", 268, () => {
            const node = (x, y, t, k) => card(x, y, 96, 36, t, k, 12);
            let s = node(60, 150, "5 | 50", "b") + arr(158, 162, 196, 162, "s") + arr(198, 174, 160, 174, "s") + node(200, 150, "8 | 80", "b") + node(540, 150, "tail", "s") + node(370, 50, "3 | 30", "a") + mid(248, 206, "last", "b", 11) + mid(588, 206, "dummy", "", 10) + mid(418, 40, "node", "a", 11);
            s += seg(300, 168, 536, 168, "s", "5 4") + mid(418, 190, "old links, replaced by 3 and 4", "", 10);
            s += arr(366, 62, 236, 146, "g") + note(282, 92, "1. node.prev", "g", "end") + arr(470, 62, 600, 146, "g") + note(554, 92, "2. node.next", "g");
            s += arr(272, 146, 382, 90, "a") + note(322, 140, "3. last.next", "a") + arr(564, 146, 454, 90, "a");
            return s + note(514, 140, "4. tail.prev", "a", "end");
        }, "First the two arrows of the new node: they destroy nothing. Then the two old ones", "g"),

        "ll-lru-ops": diagram("What get and put Do to the Order (Capacity 3)", 306, () => {
            const x = 260, w = 92, rows = [["full cache", "", ["5|50", "8|80", "3|30"], {}, "", ""], ["get(5) → 50", "5 moves to the recent end", ["8|80", "3|30", "5|50"], { 2: "a" }, "returned 50", "a"], ["put(9, 90)", "full: the oldest leaves", ["3|30", "5|50", "9|90"], { 2: "g" }, "8 evicted", "r"], ["put(3, 33)", "key exists: new value", ["5|50", "9|90", "3|33"], { 2: "a" }, "nobody evicted", "g"]];
            let s = mid(x + 43, 24, "oldest", "r", 10) + mid(x + 2 * w + 43, 24, "newest", "g", 10);
            rows.forEach(([a, b, v, hl, r, k], i) => { const y = 34 + i * 56; s += note(20, y + 14, a, "w", "start", 12) + note(20, y + 31, b, "", "start", 10) + cells(v, x, y, w, { hl }) + (r ? note(560, y + 20, r, k, "start", 11) : ""); });
            return s;
        }, "Every use sends the pair to the newest end, so the oldest end is always the victim", "a"),

        "ll-palindrome": diagram("Reverse the Second Half, Then Walk Inward From Both Ends", 288, () => {
            const x = 210, g = 46, v = [4, 9, 2, 9, 4], c = (i) => cx(x, i, g), row = (y, t, sub, k) => note(20, y + 14, t, k, "start", 12) + note(20, y + 31, sub, "", "start", 10);
            let y = 40, s = row(y, "1. find the middle", "slow and fast pointer", "a") + chain(v, x, y, { gap: g, hl: { 2: "a" }, end: true }) + down(c(2), y, "mid", "a");
            y = 134; s += row(y, "2. reverse from mid", "arrows turn around", "p") + chain(v, x, y, { gap: g, hl: { 2: "p", 3: "p", 4: "p" }, cut: [2, 3] }) + [3, 4].map((i) => arr(x + i * (W + g) - 2, y + 16, x + (i - 1) * (W + g) + W + 4, y + 16, "p")).join("") + down(c(0), y, "ptr1", "b") + down(c(4), y, "ptr2", "p");
            y = 190; s += row(y, "3. compare in step", "4 = 4, 9 = 9, 2 = 2", "g") + ["4 = 4", "9 = 9", "2 = 2"].map((t, i) => card(x + i * 110, y + 4, 96, 28, t, "g", 11.4)).join("") + note(x + 344, y + 22, "all equal: true", "g", "start", 11);
            return s;
        }, "The middle node 2 belongs to both halves. Three walks, no copy: O(N) time, O(1) space", "g"),

        "ll-flatten": diagram("Append Each Child List to the Tail; curr Finds It Later", 354, () => {
            const x = 150, g = 34, c = (i) => cx(x, i, g), lab = (y, t) => note(20, y + 20, t, "w", "start", 11.4);
            let y = 16, s = lab(y, "level 1") + chain([1, 2, 3], x, y, { gap: g, k: "b" }) + lab(y + 58, "level 2") + chain([4, 5], x, y + 58, { gap: g, k: "a" }) + chain([6], c(2) + 56, y + 58, { k: "a" }) + lab(y + 116, "level 3") + chain([7, 8], c(1) - 22, y + 116, { gap: g, k: "p" }) + chain([9], c(2) + 134, y + 116, { k: "p" });
            s += arr(c(0), y + 34, c(0), y + 54, "a") + arr(c(2) + 14, y + 34, c(2) + 68, y + 54, "a") + arr(c(1), y + 92, c(1), y + 112, "p") + arr(c(2) + 92, y + 92, c(2) + 144, y + 112, "p") + note(548, y + 20, "down: child", "", "start", 10.4) + note(548, y + 36, "right: next", "", "start", 10.4);
            const F = (yy, v, hl, t, sub, cu, ta) => note(20, yy + 14, t, "w", "start", 11.4) + note(20, yy + 31, sub, "", "start", 10) + chain(v, x, yy, { gap: 18, hl }) + down(cx(x, cu, 18), yy, "curr", "g") + down(cx(x, ta, 18), yy, "tail", "a");
            s += F(200, [1, 2, 3, 4, 5], { 3: "a", 4: "a" }, "after node 1", "4, 5 appended", 0, 4) + F(266, [1, 2, 3, 4, 5, 6, 7, 8, 9], { 3: "a", 4: "a", 5: "a", 6: "p", 7: "p", 8: "p" }, "after node 6", "9 appended", 5, 8);
            return s;
        }, "curr reads, tail writes: the list itself works as the queue, so no extra memory", "g"),
    };
})(H));

    /* chapter 5 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    /* linked list as a row of circles: hl maps position to colour */
    const row = (v, x, y, gap, hl = {}, r = 18) => net(Object.fromEntries(v.map((t, i) => [i, [x + i * gap, y, t, hl[i] || "s"]])), v.slice(1).map((_, i) => [i, i + 1, "s"]), true, r);
    return {
        "fs-speeds": diagram("Fast Has Always Travelled Twice as Far", 330, () => {
            const X = (i) => 170 + i * 78;
            return [0, 1, 2, 3].map((t) => {
                const y = 50 + t * 66, hl = { [t]: "b", [2 * t]: "a" };
                return note(20, y + 4, `round ${t}`, "w", "start", 11.4) + row([..."ABCDEFG"], X(0), y, 78, hl, 16) + (t ? mid(X(t), y - 23, "slow", "b", 11) + mid(X(2 * t), y - 23, "fast", "a", 11) : mid(X(0), y - 23, "slow, fast", "a", 11));
            }).join("");
        }, "After i rounds: slow has taken i steps, fast has taken 2i", "g"),

        "fs-gap": diagram("The Gap Shrinks by One in Every Round", 286, () => {
            const st = [[3, 0], [4, 2], [0, 4], [1, 1]];
            return st.map(([s, f], t) => {
                const cx = 92 + t * 172, cy = 118, R = 46, p = (i, q = R) => { const a = (-90 + 72 * i) * Math.PI / 180; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; };
                const nodes = Object.fromEntries([..."ABCDE"].map((c, i) => [i, [...p(i), c, i === s && i === f ? "g" : i === s ? "b" : i === f ? "a" : "s"]]));
                const lab = (i, w, k) => { const [x, y] = p(i, R + 32); return mid(x, y + (i === 0 ? 8 : 4), w, k, 11); };
                return mid(cx, 22, `round ${t}`, "w", 11.4) + net(nodes, [0, 1, 2, 3, 4].map((i) => [i, (i + 1) % 5, "s"]), true, 14) + (s === f ? mid(cx + 78, 122, "both", "g", 11) : lab(s, "slow", "b") + lab(f, "fast", "a")) + pill(cx - 44, 192, 88, 28, `gap ${3 - t}`, t === 3 ? "g" : "p");
            }).join("");
        }, "slow gains 1, fast gains 2: the gap goes 3, 2, 1, 0 and can never skip 0", "g"),

        "fs-uses": diagram("Three Jobs for Two Speeds", 246, () => {
            let s = card2(230, 14, 260, 46, "slow: 1 step, fast: 2 steps", "what does their position tell you?", "p");
            [["do the two", "ever meet?", "Cycle detection", "Q1 linked list loop"], ["where is slow when", "fast is at the end?", "Point at a fraction", "Q2 linked list midpoint"], ["does a next-value", "rule repeat itself?", "Sequence analysis", "Q3 happy number"]].forEach(([a, b, n, q], i) => {
                const x = 20 + i * 240; s += seg(360, 60, x + 100, 82, "s") + box(x, 82, 200, 44, "b") + mid(x + 100, 101, a, "w") + mid(x + 100, 116, b, "w") + arr(x + 100, 128, x + 100, 144, "g") + card2(x, 148, 200, 44, n, q, "g");
            });
            return s;
        }, "No index is needed: only a way to get from one element to the next", "a"),

        "fs-symlinks": diagram("A Loop of Symlinks Is a Linked List Loop", 262, () => {
            const line = (y, v, ks) => v.map((t, i) => card(120 + i * 146, y, 104, 34, t, ks[i]) + (i ? arr(120 + i * 146 - 40, y + 17, 120 + i * 146 - 4, y + 17, "s") : "")).join("");
            let s = note(20, 61, "good chain", "g", "start", 11.4) + line(40, ["current", "live", "v3", "app.js"], ["b", "b", "b", "g"]) + mid(610, 28, "a real file: stop", "g");
            s += note(20, 141, "bad chain", "r", "start", 11.4) + line(120, ["current", "live", "v2"], ["b", "r", "r"]);
            s += curve("M 464 156 C 464 200, 318 200, 318 160", "r") + mid(391, 207, "v2 points back to live", "r") + note(546, 134, "slow and fast", "w") + note(546, 150, "meet: loop found", "w");
            return s;
        }, "next = read the target of the link  •  no list of visited paths is needed", "a"),

        "fs-loop": diagram("Fast Enters First, Then Catches Slow From Behind", 300, () => {
            const v = ["5", "3", "8", "6", "9"], st = [[0, 0], [1, 2], [2, 4], [3, 3]];
            return st.map(([s, f], t) => {
                const x = 14 + (t % 2) * 356, y = 14 + Math.floor(t / 2) * 118, hl = { [s]: "b", [f]: "a" }; if (s === f) hl[s] = t ? "g" : "a";
                const X = (i) => x + 106 + i * 50, cy = y + 48;
                return box(x, y, 336, 108, t === 3 ? "g" : "s", 9, 1.2) + note(x + 14, cy + 4, `round ${t}`, "w") + row(v, X(0), cy, 50, hl, 14) + curve(`M ${X(4)} ${cy + 16} C ${X(4)} ${cy + 46}, ${X(2)} ${cy + 46}, ${X(2)} ${cy + 19}`, "s") +
                    (s === f ? mid(X(s), cy - 22, t ? "meet" : "slow, fast", t ? "g" : "a") : mid(X(s), cy - 22, "slow", "b") + mid(X(f), cy - 22, "fast", "a"));
            }).join("");
        }, "Same node after a move → cycle  •  fast finds null → no cycle", "g"),

        "fs-middle": diagram("Two Ways for fast to End, One Middle for slow", 262, () => {
            const side = (x, title, k, v, f, a, b) => {
                const X = (i) => x + 44 + i * 62, y = 104;
                return panel(x, 12, 336, 196, title, k) + row(v, X(0), y, 62, { 2: "g", 4: "a" }, 16) + mid(X(2), y - 26, "slow", "g", 11) + mid(X(4), y - 26, "fast", "a", 11) + mid(x + 168, 160, a, "w", 11) + mid(x + 168, 184, b, k, 11);
            };
            return side(14, "ODD: 5 NODES", "b", ["6", "1", "9", "4", "3"], 4, "stop: fast.next is null", "slow is on the only middle") + side(370, "EVEN: 4 NODES", "p", ["6", "1", "9", "4", "null"], 4, "stop: fast is null", "slow is on the second middle");
        }, "while (fast && fast.next) covers both endings", "g"),

        "fs-first-middle": diagram("Stop One Round Earlier to Get the First Middle", 256, () => {
            const X = (i) => 210 + i * 78, line = (y, s, f, k) => row(["6", "1", "9", "4", "null"], X(0), y, 78, { [s]: k, [f]: "a" }, 17) + mid(X(s), y - 25, "slow", k, 11) + mid(X(f), y - 25, "fast", "a", 11);
            let s = note(20, 58, "after 1 round", "w") + note(20, 74, "first middle", "g") + line(62, 1, 2, "g") + note(566, 58, "fast.next.next", "g") + note(566, 74, "is null: stop", "g");
            return s + note(20, 150, "after 2 rounds", "w") + note(20, 166, "second middle", "p") + line(154, 2, 4, "p") + note(566, 150, "fast is null:", "p") + note(566, 166, "stop", "p");
        }, "Look two nodes ahead for the first middle, check fast itself for the second", "a"),

        "fs-happy": diagram("The Number Chain Is a Linked List in Disguise", 324, () => {
            let s = note(20, 44, "19: happy", "g", "start", 11.6) + row(["19", "82", "68", "100", "1"], 170, 40, 90, { 0: "a", 4: "g" }, 19) + note(566, 44, "ends at 1", "g");
            s += seg(20, 80, 700, 80, "s", "4 5", 1) + note(20, 184, "61: not happy", "r", "start", 11.6);
            const ring = ["37", "58", "89", "145", "42", "20", "4", "16"], cx = 384, cy = 180, n = { s: [170, 180, "61", "a"] };
            ring.forEach((v, i) => { const a = Math.PI + i * Math.PI / 4; n[i] = [cx + 126 * Math.cos(a), cy + 70 * Math.sin(a), v, "r"]; });
            s += net(n, [["s", 0, "s"], ...ring.map((_, i) => [i, (i + 1) % 8, "s"])], true, 17);
            return s + mid(cx, cy + 4, "8 numbers, no end", "r", 11) + note(546, 176, "16 leads back", "w") + note(546, 192, "to 37", "w");
        }, "next(x) = sum of the squared digits, so \"is it happy?\" means \"is there no cycle?\"", "a"),

        "fs-happy-bound": diagram("From Three Digits On, the Next Number Is Always Smaller", 300, () => {
            let s = note(20, 24, "largest number", "w") + note(180, 24, "largest next number = 81 × digits", "w");
            [["9", 81, "can grow", "a"], ["99", 162, "can grow", "a"], ["999", 243, "always smaller", "g"], ["9999", 324, "always smaller", "g"], ["99999", 405, "always smaller", "g"]].forEach(([n, m, w, k], i) => {
                const y = 38 + i * 40; s += card(20, y, 120, 28, n, "s") + box(180, y, m * 0.8, 28, k, 4) + note(180 + m * 0.8 + 10, y + 18, m, k, "start", 11.4) + note(590, y + 18, w, k);
            });
            return s;
        }, "Every chain falls to 243 or less and stays there: at most 243 more values", "g"),
    };
})(H));

    /* chapter 6 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    /* frame around cells l..r of a row that starts at (x, y) */
    const win = (x, y, cw, l, r, k = "a") => box(x + l * cw - 5, y - 5, (r - l + 1) * cw + 4, 42, k, 9, 1.8);
    /* row of cells: the window cells are blue, the others slate; hl overrides */
    const line = (v, x, y, cw, l, r, k = "a", hl = {}) => { const m = {}; for (let i = l; i <= r; i++) m[i] = "b"; return win(x, y, cw, l, r, k) + cells(v, x, y, cw, { k: "s", hl: { ...m, ...hl } }); };
    return {
        "sw-moves": diagram("Expand, Shrink, Slide", 330, () => {
            const v = [..."•••••••"], X = 190, cw = 56, rows = [["window", "positions 1 to 3", 1, 3, {}, "s", ""], ["expand", "right++", 1, 4, { 4: "g" }, "g", "one comes in"], ["shrink", "left++", 2, 3, { 1: "r" }, "r", "one goes out"], ["slide", "left++, right++", 2, 4, { 1: "r", 4: "g" }, "a", "one in, one out"]];
            return rows.map(([a, b, l, r, hl, k, w], i) => { const y = 34 + i * 66; return note(20, y + 14, a, "w", "start", 12) + note(20, y + 31, b, k === "s" ? "" : k) + line(v, X, y, cw, l, r, "a", hl) + mid(at(X, l, cw), y - 11, "left", "a") + mid(at(X, r, cw), y - 11, "right", "a") + note(596, y + 20, w, k === "s" ? "" : k); }).join("");
        }, "slide = expand + shrink  •  length = right - left + 1", "b"),

        "sw-fixed": diagram("A Fixed Window Grows Once, Then Only Slides", 268, () => {
            const v = [2, 7, 1, 8, 3], X = 150, cw = 60;
            return [["grow to k = 3", 0, 2, {}, "2 + 7 + 1 = 10", "p"], ["slide", 1, 3, { 0: "r", 3: "g" }, "10 + 8 - 2 = 16", "g"], ["slide", 2, 4, { 1: "r", 4: "g" }, "16 + 3 - 7 = 12", "p"]].map(([n, l, r, hl, w, k], i) => { const y = 28 + i * 66; return note(20, y + 21, n, "w") + line(v, X, y, cw, l, r, "a", hl) + card(486, y - 1, 200, 34, w, k); }).join("");
        }, "Every part of length 3 is seen once, and each sum is repaired in two steps", "g"),

        "sw-dynamic": diagram("A Dynamic Window Breathes", 330, () => {
            const v = [4, 2, 3, 1, 1, 5], X = 130, cw = 56;
            return [["expand", 0, 1, {}, "sum 6: valid, length 2", "b"], ["expand", 0, 2, { 2: "a" }, "sum 9: too large", "r"], ["shrink, expand", 1, 4, { 0: "r" }, "sum 7: valid, length 4", "g"], ["expand", 1, 5, { 0: "s", 5: "a" }, "sum 12: too large", "r"], ["shrink", 3, 5, { 1: "r", 2: "r" }, "sum 7: valid, length 3", "b"]].map(([n, l, r, hl, w, k], i) => { const y = 20 + i * 53; return note(18, y + 21, n, "w") + line(v, X, y, cw, l, r, k === "r" ? "r" : "a", hl) + note(492, y + 21, w, k, "start", 11); }).join("");
        }, "Sum at most 8: grow while valid, drop from the left while not. Best length = 4", "g"),

        "sw-safe": diagram("Dropping the Left Element Must Never Lose an Answer", 262, () => {
            const side = (x, title, k, v, a, b, c) => { const X0 = x + 72; return panel(x, 12, 336, 196, title, k) + line(v, X0, 66, 66, 0, 1, "a", { 0: "r" }) + mid(x + 168, 128, a, "w", 11) + mid(x + 168, 154, b, "w", 11) + mid(x + 168, 186, c, k, 11); };
            return side(14, "POSITIVE NUMBERS", "g", [5, 4, 3], "5 + 4 = 9, over 6: drop 5", "longer from 5: 5 + 4 + 3 = 12", "worse still, nothing is lost") + side(370, "WITH A NEGATIVE NUMBER", "r", [5, 4, -3], "5 + 4 = 9, over 6: drop 5", "longer from 5: 5 + 4 - 3 = 6", "this was valid, and it is lost");
        }, "Limit 6. The window needs a condition that more elements can only make worse", "a"),

        "sw-choose": diagram("Fixed or Dynamic?", 260, () => {
            let s = card2(240, 14, 240, 46, "Contiguous part wanted", "subarray or substring", "p");
            s += seg(360, 60, 190, 84, "s") + seg(360, 60, 530, 84, "s");
            const col = (x, q1, q2, n, sub, l) => box(x, 84, 260, 34, "b") + mid(x + 130, 105, q1, "w", 11) + arr(x + 130, 120, x + 130, 136, "g") + card2(x, 140, 260, 44, n, sub, "g") + mid(x + 130, 203, l, "", 10.4) + q2;
            s += col(60, "the length is given", "", "Fixed window", "grow to k, then slide", "Q1 substring anagrams");
            s += col(400, "longest or shortest is asked", "", "Dynamic window", "expand if valid, shrink if not", "Q2 unique characters  •  Q3 uniform substring");
            return s;
        }, "May the elements be spread out (subset, subsequence)? Then it is not a window", "a"),

        "sw-buffer": diagram("A Video Buffer Is a Dynamic Window", 224, () => {
            const v = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], X = 34, cw = 66, y = 78;
            let s = line(v, X, y, cw, 3, 6, "g", { 0: "s", 1: "s", 2: "s" });
            s += mid(at(X, 3, cw), 34, "left: now playing", "a") + arr(at(X, 3, cw), 40, at(X, 3, cw), 68, "a") + mid(at(X, 6, cw), 34, "right: last download", "a") + arr(at(X, 6, cw), 40, at(X, 6, cw), 68, "a");
            return s + mid(at(X, 1, cw), 138, "played, memory freed", "") + mid((at(X, 4, cw) + at(X, 5, cw)) / 2, 138, "buffer", "g", 11) + mid(at(X, 8, cw), 138, "not loaded yet", "") + mid(360, 162, "playing moves left  •  downloading moves right  •  the network decides the size", "w", 10.4);
        }, "If left catches up with right, the buffer is empty and the video has to wait", "a"),

        "sw-anagram": diagram("One Letter In, One Letter Out, Then Compare the Counts", 286, () => {
            const v = [..."tactca"], X = 24, cw = 48; let s = "";
            const tab = (y, c, k) => ["a", "c", "t"].map((ch, i) => mid(376 + i * 50, y - 9, ch, "") + card(354 + i * 50, y, 44, 32, c[i], k[i])).join("");
            s += note(24, 28, "t = \"act\"", "w", "start", 11.6) + note(236, 53, "expected", "p") + tab(32, [1, 1, 1], ["p", "p", "p"]);
            s += line(v, X, 104, cw, 1, 3, "a") + arr(at(X, 5, cw) + 28, 120, 346, 120, "s") + tab(104, [1, 1, 1], ["b", "b", "b"]) + note(526, 124, "equal: count it", "g");
            s += line(v, X, 184, cw, 2, 4, "a", { 1: "r", 4: "g" }) + arr(at(X, 5, cw) + 28, 200, 346, 200, "s") + tab(184, [0, 2, 1], ["r", "r", "b"]) + note(526, 204, "different: skip", "r");
            return s + mid(at(X, 1, cw), 232, "a out", "r") + mid(at(X, 4, cw), 232, "c in", "g");
        }, "Two counts change per slide, and comparing 26 counts is constant work", "g"),

        "sw-unique-jump": diagram("Jump Only When the Old Copy Is Inside the Window", 318, () => {
            const v = [..."wordrobe"], X = 40, cw = 56, c = (i) => at(X, i, cw);
            const block = (y, l, r, old, t1, t2, k, hl) => cells(v, X, y, cw, { k: "s", hl }) + win(X, y, cw, l, r, "a") + mid(c(l), y - 12, "left", "a") + mid(c(r), y - 12, "right", "a") + curve(`M ${c(r)} ${y + 40} C ${c(r)} ${y + 62}, ${c(old)} ${y + 62}, ${c(old)} ${y + 43}`, k) + note(506, y + 14, t1, "w", "start", 11) + note(506, y + 32, t2, k, "start", 11);
            let s = block(40, 0, 4, 2, "old r at 2 ≥ left 0", "inside: left jumps to 3", "g", { 0: "b", 1: "b", 2: "r", 3: "b", 4: "g" });
            return s + mid(c(3), 116, "left lands here", "g") + block(166, 3, 5, 1, "old o at 1 < left 3", "outside: left stays", "r", { 1: "r", 3: "b", 4: "b", 5: "g" }) + note(X, 254, "then b and e are new: the window \"drobe\" has length 5", "w");
        }, "if (previous >= left) left = previous + 1: the window never moves backwards", "g"),

        "sw-uniform-cost": diagram("Keep the Most Frequent Letter, Replace the Rest", 250, () => {
            const w = [..."xyxxz"], X = 150, cw = 56;
            return [["x", "3 stay, 2 change", "g"], ["y", "1 stays, 4 change", "r"], ["z", "1 stays, 4 change", "r"]].map(([c, t, k], i) => {
                const y = 40 + i * 50, hl = {}; w.forEach((ch, j) => { hl[j] = ch === c ? "g" : "s"; });
                return note(24, y + 21, `make it all ${c}`, "w") + cells(w, X, y, cw, { hl }) + note(456, y + 21, t, k, "start", 11.4) + (i ? "" : note(600, y + 21, "cheapest", "g", "start", 11.4));
            }).join("") + mid(290, 24, "green = keep, grey = replace", "");
        }, "cost = length - highest count = 5 - 3 = 2, affordable when k ≥ 2", "g"),

        "sw-uniform-slide": diagram("The Window Grows Only When the Highest Count Rises", 382, () => {
            const v = [..."mmopppop"], X = 96, cw = 46;
            const rows = [["expand", 0, 2, "highest 2", "length 3", "b"], ["slide", 1, 3, "still 2", "length 3", "s"], ["slide", 2, 4, "still 2", "length 3", "s"], ["expand", 2, 5, "highest 3", "length 4", "g"], ["slide", 3, 6, "still 3", "length 4", "s"], ["expand", 3, 7, "highest 4", "length 5", "g"]];
            return rows.map(([a, l, r, h, len, k], i) => { const y = 16 + i * 53, c = k === "s" ? "" : k; return note(20, y + 21, a, c || "w") + line(v, X, y, cw, l, r, k === "s" ? "s" : "a") + note(490, y + 21, h, c, "start", 11) + pill(596, y + 2, 100, 28, len, k); }).join("");
        }, "s = \"mmopppop\", k = 1: slides keep the length, so the last length 5 is the answer", "g"),
    };
})(H));

    /* chapter 7 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    /* small pointer label with an arrow down to a cell row at y */
    const ptr = (x, y, label, k) => mid(x, y - 22, label, k, 10.6) + arr(x, y - 17, x, y - 5, k);
    const out = (v, l, r) => Object.fromEntries(v.map((_, i) => [i, i]).filter(([i]) => i < l || i > r).map(([i]) => [i, "s"]));
    return {
        "bs-halving": diagram("Every Look Throws Away Half", 270, () => {
            const v = [3, 6, 8, 11, 15, 19, 24, 30], X = 128, cw = 52;
            return [[0, 7, 3, "11 < 24: go right", "8 candidates"], [4, 7, 5, "19 < 24: go right", "4 candidates"], [6, 7, 6, "24 = 24: found", "2 candidates"]].map(([l, r, m, w, n], i) => {
                const y = 38 + i * 68, k = i === 2 ? "g" : "a"; return note(18, y + 20, n, "w") + ptr(at(X, m, cw), y, "mid", k) + cells(v, X, y, cw, { hl: { ...out(v, l, r), [m]: k } }) + note(560, y + 20, w, k, "start", 11);
            }).join("");
        }, "target 24  •  grey = thrown away without being looked at one by one", "g"),

        "bs-keep-mid": diagram("Can mid Itself Be the Answer?", 330, () => {
            const cw = 44, one = (x, y, side, keep) => {
                const v = [..."•••••••"], hl = {}, k = keep ? "g" : "r"; v.forEach((_, i) => { hl[i] = i === 3 ? k : (side === "r" ? i > 3 : i < 3) ? "b" : "s"; });
                const code = side === "r" ? (keep ? "left = mid" : "left = mid + 1") : keep ? "right = mid" : "right = mid - 1";
                const p = side === "r" ? (keep ? 3 : 4) : keep ? 3 : 2;
                return mid(at(x, 3, cw), y - 9, "mid", k) + cells(v, x, y, cw, { hl }) + arr(at(x, p, cw), y + 56, at(x, p, cw), y + 37, "a") + mid(at(x, p, cw), y + 70, code, "a", 11);
            };
            let s = panel(14, 12, 336, 262, "NO: DROP IT", "r") + panel(370, 12, 336, 262, "MAYBE: KEEP IT", "g");
            s += note(30, 64, "answer is on the right", "w") + one(30, 88, "r", false) + note(30, 178, "answer is on the left", "w") + one(30, 193, "l", false);
            return s + note(386, 64, "on the right, or mid", "w") + one(386, 88, "r", true) + note(386, 178, "on the left, or mid", "w") + one(386, 193, "l", true);
        }, "Ask two questions: which side, and is mid still possible? The code follows", "a"),

        "bs-stop": diagram("Meet or Cross", 270, () => {
            const cw = 44, v = [..."•••••••"];
            const side = (x, title, k, l, r, hl, a, b, c) => { const X = x + 17; return panel(x, 12, 336, 204, title, k) + (l === r ? ptr(at(X, l, cw), 96, "left = right", "a") : ptr(at(X, l, cw), 96, "left", "a") + ptr(at(X, r, cw), 96, "right", "a")) + cells(v, X, 96, cw, { k: "s", hl }) + mid(x + 168, 154, a, "w", 11) + mid(x + 168, 176, b, "w", 11) + mid(x + 168, 200, c, k, 11); };
            return side(14, "while (left < right)", "g", 3, 3, { 3: "g" }, "the pointers meet", "one candidate is left", "return it (check it if it may be wrong)") + side(370, "while (left <= right)", "b", 4, 3, {}, "the last candidate was checked inside", "the pointers cross, nothing is left", "return \"not found\"");
        }, "Border wanted → left < right  •  Exact value wanted → left <= right", "a"),

        "bs-bounds": diagram("First yes, Last yes", 270, () => {
            const cw = 60, X = 180, row = (y, v, m, ans, name, sub, code, k) => note(20, y + 14, name, "w", "start", 12) + note(20, y + 31, sub, "") + ptr(at(X, m, cw), y, "mid", "a") + cells(v, X, y, cw, { hl: Object.fromEntries(v.map((t, i) => [i, i === ans ? "g" : t === "yes" ? "b" : "s"])) }) + mid(at(X, ans, cw), y + 50, "answer", "g") + note(554, y + 14, code, k, "start", 11.4) + note(554, y + 31, "mid may be it", "");
            return row(50, ["no", "no", "yes", "yes", "yes", "yes"], 3, 2, "Lower bound", "first yes", "right = mid", "a") + row(154, ["yes", "yes", "yes", "yes", "no", "no"], 2, 3, "Upper bound", "last yes", "left = mid", "a");
        }, "A no is always dropped  •  left = mid needs the middle rounded up", "g"),

        "bs-uses": diagram("Where Does the Order Come From?", 270, () => {
            const items = [["Sorted array", "the array itself", "Q1 insertion, Q2 first and last"], ["Partly sorted array", "one half is always sorted", "Q4 rotated array"], ["Two arrays", "one cut fixes the other", "Q5 median"], ["Matrix", "rows continue each other", "Q6 matrix search"], ["Possible answers", "yes … yes no … no", "Q3 cutting wood"], ["Hidden order", "a slope, or running totals", "Q7 maxima, Q8 weights"]];
            return items.map(([a, b, c], i) => { const x = 20 + (i % 3) * 232, y = 18 + Math.floor(i / 3) * 102; return card2(x, y, 216, 50, a, b, i < 4 ? "b" : "p") + mid(x + 108, y + 72, c, "g", 10.2); }).join("");
        }, "Sorted input is not required: you only need a test that tells you which side to keep", "a"),

        "bs-transactions": diagram("\"Since 10:00\" Is a Lower Bound", 210, () => {
            const v = ["08:10", "08:55", "09:30", "10:05", "10:40", "11:15"], X = 78, cw = 96;
            let s = mid(360, 26, "is the time at or after 10:00?", "p", 11.4) + v.map((_, i) => mid(at(X, i, cw), 54, i < 3 ? "no" : "yes", i < 3 ? "" : "g", 11)).join("") + cells(v, X, 66, cw, { hl: { 0: "s", 1: "s", 2: "s", 3: "g" } });
            return s + mid(at(X, 3, cw), 118, "first yes", "g", 11) + arr(at(X, 3, cw), 134, at(X, 5, cw) + 40, 134, "g") + note(at(X, 3, cw) - 14, 138, "read on from here", "w", "end", 10.6);
        }, "One search for the start, then read forward: about 30 looks for a billion entries", "g"),

        "bs-insertion": diagram("One Question Covers Both Cases: the First Value ≥ Target", 280, () => {
            const v = [3, 6, 8, 11, 15, 19], X = 170, cw = 58;
            const row = (y, t, f, w, sub) => note(20, y + 14, `target ${t}`, "a", "start", 12) + note(20, y + 31, sub, "") + v.map((x, i) => mid(at(X, i, cw), y - 10, x >= t ? "yes" : "no", x >= t ? "g" : "")).join("") + mid(at(X, 6, cw), y - 10, "end", "") + cells([...v, ""], X, y, cw, { hl: { ...Object.fromEntries(v.map((x, i) => [i, x >= t ? "b" : "s"])), 6: "s", [f]: "g" } }) + mid(at(X, f, cw), y + 50, w, "g", 10.6) + [...v, ""].map((_, i) => i === f ? "" : mid(at(X, i, cw), y + 50, i, "")).join("");
            return row(42, 8, 2, "index 2", "it exists") + row(154, 9, 3, "index 3", "it is missing") + note(600, 60, "8 is there", "g") + note(600, 172, "9 goes here,", "g") + note(600, 188, "before 11", "g");
        }, "Index 6, behind the last element, is a possible answer too: search 0 to n", "a"),

        "bs-bias": diagram("Two Candidates Left: Round Up or Loop For Ever", 286, () => {
            const side = (x, title, k, m, l1, l2, l3) => { const X = x + 104, cw = 68, y = 108; return panel(x, 12, 336, 220, title, k) + mid(x + 168, 62, m === 0 ? "mid = floor((6 + 7) / 2) = 6" : "mid = floor((6 + 7) / 2) + 1 = 7", "p", 11) + mid(at(X, m, cw), y - 10, "mid", k, 11) + cells([5, 8], X, y, cw, { hl: { [m]: k } }) + mid(at(X, 0, cw), y + 50, "left 6", "a") + mid(at(X, 1, cw), y + 50, "right 7", "a") + mid(x + 168, 186, l1, "w", 11) + mid(x + 168, 204, l2, "w", 11) + mid(x + 168, 223, l3, k, 11); };
            return side(14, "ROUNDED DOWN", "r", 0, "5 = 5, so left = mid = 6", "left was 6 already", "nothing changes: endless loop") + side(370, "ROUNDED UP", "g", 1, "8 > 5, so right = mid - 1 = 6", "left and right meet on 6", "the last 5 is at index 6");
        }, "If the code contains left = mid, round the middle up", "a"),

        "bs-wood": diagram("A Higher Setting Gives Less Wood", 304, () => {
            const T = [5, 9, 4, 7], u = 17, base = 210;
            const side = (x, k, H, sum, v) => {
                let s = panel(x, 12, 336, 236, `H = ${H}`, k); const X = (i) => x + 66 + i * 66;
                T.forEach((h, i) => { const keep = Math.min(h, H), cut = h - keep; s += box(X(i) - 17, base - keep * u, 34, keep * u, "s", 2); if (cut) s += box(X(i) - 17, base - h * u, 34, cut * u, k, 2) + mid(X(i), base - keep * u - cut * u / 2 + 4, cut, k, 11); s += mid(X(i), base + 14, h, ""); });
                return s + seg(x + 26, base - H * u, x + 310, base - H * u, "a", "6 4") + mid(x + 168, 241, `${sum} metres: ${v}`, k, 11);
            };
            return side(14, "g", 4, "1 + 5 + 0 + 3 = 9", "enough for 8") + side(370, "r", 5, "0 + 4 + 0 + 2 = 6", "not enough");
        }, "One setting is easy to test, and the wood never grows when H rises", "a"),

        "bs-wood-search": diagram("The Search Space Is a Row of Settings, Not the Trees", 296, () => {
            const v = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], X = 128, cw = 44; let s = note(18, 45, "enough?", "w") + v.map((i) => card(X + i * cw, 26, cw - 6, 30, i < 5 ? "yes" : "no", i < 5 ? "g" : "r", 10.6)).join("");
            [[0, 9, 5, "6 metres: no", "right = 4", "r"], [0, 4, 3, "13 metres: yes", "left = 3", "g"], [3, 4, 4, "9 metres: yes", "left = 4", "g"]].forEach(([l, r, m, a, b, k], i) => { const y = 88 + i * 54; s += note(18, y + 20, `test H = ${m}`, k) + cells(v, X, y, cw, { hl: { ...out(v, l, r), [m]: k } }) + note(582, y + 13, a, k, "start", 10.8) + note(582, y + 29, b, "w", "start", 10.8); });
            return s;
        }, "Three tests instead of ten: the last yes is H = 4", "g"),

        "bs-rotated": diagram("One Side of mid Is Always Sorted: Ask That Side", 300, () => {
            const v = [12, 15, 18, 2, 5, 7, 9], base = 206, X = (i) => 60 + i * 56, u = 7.4;
            let s = v.map((h, i) => box(X(i), base - h * u, 40, h * u, i === 3 ? "a" : i > 3 ? "g" : "s", 3) + mid(X(i) + 20, base - h * u - 7, h, i === 3 ? "a" : i > 3 ? "g" : "", 11) + mid(X(i) + 20, base + 15, i, "")).join("") + mid(X(3) + 20, base + 32, "mid", "a", 11);
            s += note(X(2) + 48, 88, "the only drop", "r", "start", 11) + mid(X(1) + 20, base + 32, "left part", "", 11) + mid(X(5) + 20, base + 32, "sorted: 2 to 9", "g", 11);
            return s + note(474, 66, "12 > 2: the drop is left,", "w", "start", 11) + note(474, 82, "so the right is sorted", "w", "start", 11) + card2(474, 104, 226, 46, "target 5", "2 < 5 ≤ 9: inside, go right", "g") + card2(474, 164, 226, 46, "target 15", "not in 2 to 9: go left", "b");
        }, "The sorted side can say yes or no for sure. No means: it is on the other side", "g"),

        "bs-median-cut": diagram("Cut Both Arrays So That Four Values Are on the Left", 318, () => {
            const cw = 56, X = 146, col = (n, i) => (i < n ? "b" : "a");
            let s = note(20, 67, "merged", "w", "start", 11.4) + mid(X + 2 * cw - 3, 28, "left half", "b", 11) + mid(X + 6 * cw + 15, 28, "right half", "a", 11);
            const M = [1, 3, 4, 6, 9, 10, 12, 15]; M.forEach((v, i) => { s += card(X + i * cw + (i > 3 ? 18 : 0), 46, cw - 6, 32, v, col(4, i), 11.8); });
            s += seg(X + 4 * cw + 6, 38, X + 4 * cw + 6, 86, "g", "5 4") + note(630, 60, "(6 + 9) / 2", "g", "start", 11) + note(630, 76, "= 7.5", "g", "start", 11);
            const cut = X + 4 * cw + 6, line = (y, v, n, name, a, b) => note(20, y + 21, name, "w", "start", 11.4) + v.map((t, i) => card(cut - 12 - (n - i) * cw + 6 + (i >= n ? 18 : 0), y, cw - 6, 32, t, col(n, i), 11.8)).join("") + mid(cut - 12 - cw + 6 + 25, y + 48, a, "b") + mid(cut + 12 + 25, y + 48, b, "a");
            s += line(128, [1, 4, 9, 12, 15], 2, "nums1", "L1 = 4", "R1 = 9") + line(206, [3, 6, 10], 2, "nums2", "L2 = 6", "R2 = 10") + seg(cut, 120, cut, 262, "g", "5 4");
            return s + note(606, 176, "4 ≤ 10  ok", "g", "start", 11.4) + note(606, 196, "6 ≤ 9  ok", "g", "start", 11.4);
        }, "Two values from each array make the left half. The test: L1 ≤ R2 and L2 ≤ R1", "g"),

        "bs-median-direction": diagram("The Crosswise Test Shows Which Way to Move the Cut", 330, () => {
            const A = [3, 6, 10], B = [1, 4, 9, 12, 15], cw = 42, cut = 310;
            return [[1, "L2 = 9 > R1 = 6", "too few from A: go right", "r", 1, 0], [2, "6 ≤ 9 and 4 ≤ 10", "correct cut", "g", -1, -1], [3, "L1 = 10 > R2 = 4", "too many from A: go left", "r", 0, 1]].map(([n, a, b, k, lr, rr], t) => {
                const y = 14 + t * 92; const line = (yy, v, m, r) => v.map((q, i) => { const bad = k === "r" && ((i === m - 1 && lr === r) || (i === m && rr === r)); return card(cut - 7 - (m - i) * cw + 3 + (i >= m ? 8 : 0), yy, cw - 6, 28, q, bad ? "r" : i < m ? "b" : "a", 11); }).join("");
                return note(18, y + 24, `cut1 = ${n}`, "w", "start", 11.4) + note(18, y + 42, `cut2 = ${4 - n}`, "") + note(118, y + 20, "A", "") + note(118, y + 56, "B", "") + line(y + 2, A, n, 0) + line(y + 38, B, 4 - n, 1) + seg(cut, y - 2, cut, y + 70, k, "5 4") + note(540, y + 26, a, k, "start", 11) + note(540, y + 46, b, "w", "start", 10.6);
            }).join("");
        }, "Always four values on the left. A wrong cut tells you the direction: binary search", "g"),

        "bs-median-odd": diagram("Odd Length: the Extra Value on the Right Is the Median", 240, () => {
            const cw = 60, X = 130, v = [1, 3, 4, 6, 9, 12, 15];
            let s = mid(X + 1.5 * cw - 3, 34, "left half: 3 values", "b", 11) + mid(X + 5 * cw + 15, 34, "right half: 4 values", "a", 11) + v.map((t, i) => card(X + i * cw + (i > 2 ? 18 : 0), 52, cw - 6, 34, t, i < 3 ? "b" : i === 3 ? "g" : "a", 12)).join("");
            s += seg(X + 3 * cw + 6, 42, X + 3 * cw + 6, 96, "s", "5 4") + mid(X + 3 * cw + 45, 110, "median", "g", 11.4);
            return s + card2(80, 128, 250, 46, "half = floor(7 / 2) = 3", "the left half is rounded down", "p") + arr(334, 151, 386, 151, "g") + card2(390, 128, 250, 46, "min(R1, R2) = min(6, 9) = 6", "smallest value on the right", "g");
        }, "Even: average of max(L1, L2) and min(R1, R2)  •  Odd: only min(R1, R2)", "a"),

        "bs-matrix": diagram("Position 9 Is Row 2, Column 1, Without Building the Array", 296, () => {
            const M = [[1, 4, 6, 9], [9, 12, 15, 18], [20, 23, 27, 30]], X = 84, Y = 44, cw = 58, ch = 44; let s = "";
            [0, 1, 2, 3].forEach((c) => { s += mid(at(X, c, cw), 32, `c ${c}`, c === 1 ? "g" : "", 10.6); });
            M.forEach((row, r) => { s += note(38, Y + r * ch + 21, `r ${r}`, r === 2 ? "p" : "", "start", 10.6) + cells(row, X, Y + r * ch, cw, { hl: r === 2 ? { 1: "g" } : {} }); });
            s += card2(400, 48, 270, 44, "r = floor(9 / 4) = 2", "two full rows of 4 come before it", "p") + card2(400, 108, 270, 44, "c = 9 % 4 = 1", "one more step into the row", "g");
            const F = M.flat(); s += F.map((v, i) => card(30 + i * 55, 204, 49, 28, v, i === 9 ? "g" : "s", 11) + mid(30 + i * 55 + 24, 197, i, i === 9 ? "g" : "", 9.6)).join("");
            return s;
        }, "The long row exists only in your head: i = r × columns + c", "a"),

        "bs-peak": diagram("The Slope at mid Points to a Maximum", 282, () => {
            const v = [2, 7, 9, 5, 4, 8];
            const side = (x, title, l, r, m, k, a, b) => {
                const X = (i) => x + 48 + i * 48, Y = (q) => 178 - q * 11; let s = panel(x, 12, 336, 216, title, "s") + box(X(l) - 16, 52, (r - l) * 48 + 32, 142, k, 6, 1);
                v.slice(1).forEach((q, i) => { s += seg(X(i), Y(v[i]), X(i + 1), Y(q), i === m ? "a" : "s", "", i === m ? 3 : 1.6); });
                v.forEach((q, i) => { s += `<circle cx="${X(i)}" cy="${Y(q)}" r="4.5" fill="${P[i === m ? "a" : i < l || i > r ? "s" : "b"][0]}"/>` + mid(X(i), Y(q) + (i === 4 || i === 0 || i === 3 ? 17 : -9), q, i === m ? "a" : "w", 10.6) + (i === m ? mid(X(i), 207, `mid ${i}`, "a", 10.4) : mid(X(i), 207, i, "")); });
                return s + mid(x + 168, 222, a, "w", 10.6);
            };
            return side(14, "STEP 1: KEEP INDEX 0 TO 2", 0, 2, 2, "g", "9 > 5, downhill: it is at mid or to the left") + side(370, "STEP 2: KEEP INDEX 2", 2, 2, 1, "g", "7 < 9, uphill: it is to the right of mid");
        }, "Uphill, then downhill: somewhere in between there must be a top", "g"),

        "bs-weighted-line": diagram("A Long Segment Is Hit More Often", 282, () => {
            const w = [2, 5, 1, 4], k = ["b", "g", "p", "a"], X = 78, u = 48; let s = "", n = 0;
            w.forEach((len, i) => { s += box(X + n * u + 2, 54, len * u - 4, 40, k[i], 5) + mid(X + (n + len / 2) * u, 78, len > 1 ? `index ${i}` : `i ${i}`, "w", 11) + mid(X + (n + len / 2) * u, 40, `weight ${len}`, k[i], len > 1 ? 10.4 : 9.4); n += len; const e = X + (n - 0.5) * u; s += arr(e, 146, e, 126, k[i]) + card(e - 21, 150, 42, 28, n, k[i]); });
            for (let i = 1; i <= 12; i++) s += mid(X + (i - 0.5) * u, 114, i, i === 6 ? "g" : "w", i === 6 ? 13 : 10.6);
            return s + note(18, 78, "line", "") + note(18, 114, "1 to 12", "") + note(18, 168, "ends", "") + mid(360, 208, "random number 6 → first end that is ≥ 6 → 7 → index 1", "g", 11.6);
        }, "The ends 2, 7, 8, 12 are prefix sums: sorted, so a lower bound finds the segment", "a"),
    };
})(H));

    /* chapter 8 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    const ptr = (x, y, label, k, up = true) => (up ? mid(x, y, label, k, 11) + arr(x, y + 5, x, y + 22, k) : arr(x, y - 16, x, y - 30, k) + mid(x, y, label, k, 11));
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    /* a stack as a box that is open at the top: base is the y of the floor, v from bottom to top */
    const pile = (x, base, v, { w = 60, h = 26, slots = 4, k = "b", hl = {}, wall = "s" } = {}) => {
        const top = base - slots * (h + 4) - 6;
        return seg(x, top, x, base, wall) + seg(x, base, x + w + 12, base, wall) + seg(x + w + 12, top, x + w + 12, base, wall) +
            v.map((t, i) => card(x + 6, base - (i + 1) * (h + 4), w, h, t, hl[i] || k, 11.6)).join("");
    };
    return {
        "st-lifo": diagram("The Last Value In Is the First Value Out", 238, () => {
            const S = [["push 3", [3], "b"], ["push 8", [3, 8], "b"], ["push 5", [3, 8, 5], "b"], ["pop → 5", [3, 8], "g"], ["pop → 8", [3], "g"]];
            return S.map(([op, v, k], i) => {
                const x = 34 + i * 136, cx = x + 46;
                let s = mid(cx, 24, op, k, 12) + pile(x, 162, v, { w: 80, slots: 3, hl: { [v.length - 1]: k === "b" ? "a" : "b" } });
                return s + mid(cx, 180, i ? (i === 3 ? "8 is the top again" : i === 4 ? "3 is still there" : "") : "first in", i > 2 ? "g" : "", 9.6) + (i < 4 ? arr(x + 98, 116, x + 128, 116, "s") : "");
            }).join("");
        }, "Every operation touches only the top, so each one is O(1)", "a"),

        "st-call-stack": diagram("Each Call Waits Until the Call Above It Returns", 268, () => {
            const S = [[["main"], "main runs", "b"], [["main", "order"], "order() called", "a"], [["main", "order", "price"], "price() called", "a"], [["main", "order", "price", "tax"], "tax() called", "a"], [["main", "order", "price"], "tax returns", "g"], [["main", "order"], "price returns", "g"]];
            return S.map(([v, w, k], i) => {
                const x = 18 + i * 116; return mid(x + 48, 26, w, k, 10.4) + pile(x, 178, v, { w: 84, h: 28, slots: 4, k: "s", hl: { [v.length - 1]: k } });
            }).join("") + note(18, 204, "The bright frame is running. The grey frames wait, each with its own variables and return address.", "", "start", 10.4);
        }, "Called last, finished first: that is why nested calls always return in the right order", "a"),

        "st-monotonic": diagram("A New Value Pops Everything It Beats", 262, () => {
            const col = (x, t, v, hl, sub, k) => mid(x + 52, 26, t, k, 11.6) + pile(x, 182, v, { w: 92, slots: 4, hl }) + mid(x + 52, 202, sub, k, 10.4);
            let s = col(24, "5 arrives", [9, 6, 4, 2], { 3: "r", 2: "r" }, "2 ≤ 5 and 4 ≤ 5", "r");
            s += arr(136, 120, 184, 120, "r") + mid(160, 110, "pop", "r");
            s += col(194, "stop at 6", [9, 6], { 1: "a" }, "6 > 5, it stays", "a") + arr(306, 120, 354, 120, "g") + mid(330, 110, "push", "g");
            s += col(364, "push 5", [9, 6, 5], { 2: "g" }, "still decreasing", "g");
            return s + card2(504, 70, 196, 44, "bottom to top", "always larger to smaller", "p") + card2(504, 126, 196, 44, "one push, one pop", "per value: O(N) in total", "p");
        }, "After the pops, the top is the nearest earlier value that is larger than the new one", "g"),

        "st-queue-deque": diagram("Three Structures, Three Sets of Doors", 276, () => {
            const v = ["A", "B", "C", "D"], x0 = 250, cw = 58, y = [40, 112, 184], L = x0 - 8, R = x0 + 4 * cw + 2;
            const row = (yy, n, d, hl) => note(20, yy + 14, n, "w", "start", 12.4) + note(20, yy + 31, d, "", "start", 10) + cells(v, x0, yy, cw, { hl });
            let s = row(y[0], "Stack", "last in, first out", { 3: "a" }) + seg(L, y[0] - 6, L, y[0] + 38, "s", "", 3) + arr(R + 50, y[0] + 8, R + 6, y[0] + 8, "b") + note(R + 56, y[0] + 12, "push", "b") + arr(R + 6, y[0] + 25, R + 50, y[0] + 25, "g") + note(R + 56, y[0] + 29, "pop", "g");
            s += mid(at(x0, 3, cw), y[0] - 10, "top", "a") + mid(at(x0, 0, cw), y[0] - 10, "oldest");
            s += row(y[1], "Queue", "first in, first out", { 0: "a" }) + arr(L - 4, y[1] + 16, L - 48, y[1] + 16, "g") + mid(L - 26, y[1] + 6, "dequeue", "g", 9.6) + arr(R + 50, y[1] + 16, R + 6, y[1] + 16, "b") + note(R + 56, y[1] + 20, "enqueue", "b");
            s += mid(at(x0, 0, cw), y[1] - 10, "front", "a") + mid(at(x0, 3, cw), y[1] - 10, "back");
            const y2 = y[2] - 8;
            s += row(y2, "Deque", "both ends", { 0: "a", 3: "a" }) + arr(L - 48, y2 + 8, L - 4, y2 + 8, "b") + arr(L - 4, y2 + 25, L - 48, y2 + 25, "g") + arr(R + 50, y2 + 8, R + 6, y2 + 8, "b") + arr(R + 6, y2 + 25, R + 50, y2 + 25, "g");
            return s + note(R + 56, y2 + 12, "add", "b") + note(R + 56, y2 + 29, "remove", "g");
        }, "Newest element → stack  •  Oldest element → queue  •  Both → deque", "a"),

        "st-choose": diagram("Which Element Do You Need Next?", 246, () => {
            let s = card2(250, 14, 220, 46, "Which element do you need?", "say it in one sentence", "p");
            const col = (x, q1, q2, name, ex) => seg(360, 60, x + 78, 82, "s") + box(x, 82, 156, 44, "b") + mid(x + 78, 101, q1, "w") + mid(x + 78, 116, q2, "w") + arr(x + 78, 128, x + 78, 144, "g") + card2(x, 148, 156, 44, name, ex, "g");
            s += col(18, "the newest one", "that is still open", "Plain stack", "Q1, Q3, Q4");
            s += col(194, "the nearest larger", "or smaller value", "Monotonic stack", "Q2");
            s += col(370, "the oldest one", "that is waiting", "Queue", "Q5");
            return s + col(546, "the newest and", "the oldest one", "Deque", "Q6");
        }, "The operations you need choose the data structure, not the other way round", "a"),

        "st-parentheses": diagram("A Closing Bracket Must Match the Top of the Stack", 262, () => {
            const s0 = ["{", "[", "(", "]", ")", "}"];
            let s = cells(s0, 30, 60, 56, { hl: { 3: "a", 4: "s", 5: "s" } }) + ptr(at(30, 3, 56), 32, "read ]", "a");
            s += note(30, 124, "waiting to be closed: {  [  (", "b", "start", 11) + note(30, 148, "opened last, so ( must close first", "", "start", 10.4);
            s += pile(404, 172, ["{", "[", "("], { w: 70, slots: 4, hl: { 2: "r" } }) + mid(445, 192, "stack", "");
            s += mid(445, 40, "top", "r", 11) + arr(445, 45, 445, 76, "r");
            s += card2(536, 52, 160, 44, "( needs )", "closes[top] = \")\"", "p") + arr(616, 98, 616, 120, "r") + card2(536, 124, 160, 44, "but ] arrives", "no match: invalid", "r");
            return s;
        }, "Wrong top, empty stack, or leftovers at the end: three ways to be invalid", "r"),

        "st-next-greater": diagram("A Taller Bar Hides the Shorter Bars Behind It", 292, () => {
            const v = [3, 1, 2, 5, 4], X = (i) => 60 + i * 62, base = 208, u = 28, k = ["a", "r", "r", "g", "s"];
            let s = seg(40, base, 370, base, "s");
            v.forEach((h, i) => { s += box(X(i), base - h * u, 36, h * u, k[i], 3) + mid(X(i) + 18, base + 17, h, k[i], 12); });
            s += mid(X(0) + 18, 114, "now", "a") + arr(X(0) + 40, 134, X(3) - 5, 134, "g") + mid(172, 122, "first larger bar", "g");
            s += note(40, 28, "read from right to left", "", "start", 10.4) + arr(232, 24, 194, 24, "s");
            s += note(400, 28, "candidates when 3 arrives (top right)", "w", "start", 10.6) + cells([5, 2, 1], 400, 40, 62, { hl: { 0: "g", 1: "r", 2: "r" } });
            s += note(400, 104, "1 ≤ 3 and 2 ≤ 3: pop", "r", "start", 10.8) + note(400, 124, "5 > 3: answer for 3 is 5", "g", "start", 10.8);
            s += note(400, 164, "afterwards, with 3 pushed", "w", "start", 10.6) + cells([5, 3], 400, 176, 62, { hl: { 1: "a", 0: "g" } });
            return s;
        }, "Whoever stands left of 3 meets 3 before 1 and 2: they can never be an answer again", "g"),

        "st-expression": diagram("\"(\" Saves the Outer Work, \")\" Brings It Back", 328, () => {
            const e = [..."20-(9+(3-8))"], cw = 44, x0 = 98;
            let s = cells(e, x0, 16, cw, { h: 28, hl: { 3: "a", 6: "a", 10: "g", 11: "g" } });
            const cols = [[20, "at the first (", ["20", "sign -"], "a", "res = 0, start again"], [196, "at the second (", ["20", "sign -", "9", "sign +"], "a", "res = 0, start again"], [372, "at the first )", ["20", "sign -"], "g", "inside: 3 - 8 = -5"], [548, "at the second )", [], "g", "inside: 9 + -5 = 4"]];
            cols.forEach(([x, t, v, k, sub], i) => {
                s += mid(x + 76, 80, t, k, 11.4) + pile(x + 22, 226, v, { w: 96, slots: 4, k: "b", hl: { 1: i ? "b" : "a", 0: i ? "b" : "a", 2: "a", 3: "a" } }) + mid(x + 76, 248, sub, k, 10.6);
                if (i < 3) s += arr(x + 142, 160, x + 186, 160, "s");
            });
            return s + mid(76 + 372, 268, "+1 × -5 + 9 = 4", "w") + mid(76 + 548, 268, "-1 × 4 + 20 = 16", "w") + mid(76 + 20, 268, "saved: 20 and -", "") + mid(76 + 196, 268, "saved: 9 and +", "");
        }, "The sign was pushed last, so it is popped first: multiply, then add the outer result", "g"),

        "st-duplicates": diagram("A Removal Can Create the Next Pair", 238, () => {
            const S = [["b", ["b"], "push", "b"], ["c", ["b", "c"], "push", "b"], ["c", ["b"], "pop c", "r"], ["b", [], "pop b", "r"], ["a", ["a"], "push", "b"], ["a", [], "pop a", "r"], ["d", ["d"], "push", "g"]];
            return note(14, 28, "read", "w") + S.map(([c, v, w, k], i) => {
                const x = 66 + i * 92; return card(x + 16, 12, 40, 28, c, i === 6 ? "g" : "a") + arr(x + 36, 44, x + 36, 64, k) + mid(x + 36, 80, w, k, 10.8) + pile(x, 162, v, { w: 60, slots: 2, hl: i === 6 ? { 0: "g" } : {} });
            }).join("") + note(14, 140, "stack", "w") + note(250, 182, "with cc gone, b meets b", "a", "start", 10.4);
        }, "The top is always the left neighbour in the result, so new pairs are noticed at once", "g"),

        "st-two-stacks": diagram("Pouring One Stack Into Another Puts the Oldest on Top", 272, () => {
            let s = mid(100, 30, "inbox", "b", 12) + pile(50, 178, [5, 8, 2], { w: 88, slots: 4, hl: { 0: "a" } }) + mid(100, 198, "enqueue 5, 8, 2", "", 10.4);
            s += arr(168, 112, 236, 112, "p") + mid(202, 100, "pour", "p", 11) + mid(202, 132, "2, 8, 5", "p", 10.4);
            s += mid(300, 30, "outbox", "g", 12) + pile(250, 178, [2, 8, 5], { w: 88, slots: 4, k: "g", hl: { 2: "a" } }) + mid(300, 198, "oldest on top", "a", 10.4);
            s += panel(394, 20, 310, 176, "NEXT CALLS", "g");
            [["dequeue() → 5", "one pop", "g"], ["enqueue(4)", "goes to inbox, not here", "b"], ["dequeue() → 8", "one pop", "g"], ["dequeue() → 2", "one pop, outbox is empty", "g"]].forEach(([a, b, k], i) => { s += note(410, 78 + i * 30, a, k, "start", 11.2) + note(530, 78 + i * 30, b, "", "start", 10); });
            return s;
        }, "Pour only when the outbox is empty: each element is poured once, so O(1) on average", "a"),

        "st-window-deque": diagram("Small Values Leave at the Back, Old Values Leave at the Front", 300, () => {
            const v = [4, 6, 2, 5, 3, 1, 2], x0 = 118, cw = 70, wx = x0 + 4 * cw;
            let s = note(18, 45, "nums", "w") + cells(v, x0, 24, cw, { k: "s", idx: true, hl: { 3: "r", 4: "b", 5: "b", 6: "a" } });
            s += seg(wx, 66, wx + 3 * cw - 6, 66, "a", "", 3) + mid(wx + 102, 84, "window: index 4 to 6", "a") + mid(at(x0, 3, cw), 76, "outside", "r");
            const y = 122, dx = 220, dw = 92, step = (yy, t, u) => note(18, yy + 14, t, "w") + note(18, yy + 30, u);
            s += step(y, "2 arrives", "value (index)") + cells(["5 (3)", "3 (4)", "1 (5)"], dx, y, dw, { hl: { 0: "r", 1: "g", 2: "r" } });
            s += mid(dx + 43, y + 50, "leaves at the front", "r", 9.8) + mid(dx + 2 * dw + 43, y + 50, "leaves at the back", "r", 9.8) + note(dx + 3 * dw + 8, y + 13, "1 ≤ 2: beaten by 2", "r") + note(dx + 3 * dw + 8, y + 29, "index 3 < 4: too old", "r");
            s += step(200, "afterwards", "decreasing order") + cells(["3 (4)", "2 (6)"], dx + dw, 200, dw, { hl: { 0: "g", 1: "a" } }) + note(dx + 3 * dw + 8, 221, "maximum = front = 3", "g", "start", 11);
            return s;
        }, "Decreasing from front to back, so the first candidate is always the window maximum", "g"),
    };
})(H));

    /* chapter 9 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    /* a heap as a tree: v in array order, (x, y) is the root, w the distance of the two children, flip draws it upside down */
    const tree = (v, x, y, w, { k = "b", hl = {}, eh = {}, dy = 48, r = 17, flip = 1 } = {}) => {
        const pos = (i) => { const d = Math.floor(Math.log2(i + 1)), n = i + 1 - 2 ** d; return [x + (n - (2 ** d - 1) / 2) * (w / 2 ** (d - 1)), y + flip * d * dy]; };
        const nodes = {}; v.forEach((t, i) => { nodes[i] = [i ? pos(i)[0] : x, pos(i)[1], t, hl[i] || k]; });
        return net(nodes, v.slice(1).map((_, i) => [(i) >> 1, i + 1, eh[i + 1] || "s"]), false, r);
    };
    return {
        "hp-min-max": diagram("Same Values, Two Priorities", 266, () => {
            const side = (x, title, k, v, a) => panel(x, 12, 336, 196, title, k) + tree(v, x + 150, 70, 130, { k, hl: { 0: "a" }, dy: 50 }) + note(x + 178, 66, a, "a", "start", 10.6);
            return side(14, "MIN-HEAP: parent ≤ children", "b", [3, 6, 4, 9, 8, 10], "smallest on top") + side(370, "MAX-HEAP: parent ≥ children", "g", [10, 9, 8, 3, 6, 4], "largest on top");
        }, "The rule links parents and children only: left and right have no fixed order", "a"),

        "hp-array": diagram("The Tree Is Only a Way to Read the Array", 290, () => {
            const v = [3, 6, 4, 9, 8, 10], x0 = 60, cw = 64;
            let s = cells(v, x0, 182, cw, { idx: true, hl: { 0: "p", 1: "a", 3: "g", 4: "g" } });
            s += tree(v, 200, 28, 150, { hl: { 0: "p", 1: "a", 3: "g", 4: "g" }, dy: 52, eh: { 1: "p", 3: "g", 4: "g" } });
            s += panel(470, 20, 232, 196, "FOR INDEX i = 1", "a");
            [["parent", "(1 - 1) / 2 = 0", "p", "value 3"], ["left child", "2 × 1 + 1 = 3", "g", "value 9"], ["right child", "2 × 1 + 2 = 4", "g", "value 8"]].forEach(([a, b, k, c], i) => { s += note(486, 76 + i * 48, a, "w", "start", 11) + note(486, 94 + i * 48, b, k, "start", 11) + note(686, 94 + i * 48, c, k, "end", 10.4); });
            return s;
        }, "Level by level without gaps, so positions are computed and no pointers are stored", "a"),

        "hp-push-pop": diagram("One Broken Place, One Path to Repair", 360, () => {
            const row = (y, t, k, steps) => steps.map(([v, hl, w, eh], i) => { const x = 160 + i * 214; return tree(v, x, y + 32, 100, { hl, eh, dy: 44, r: 15 }) + mid(x, y + 8, w, i ? k : "", 10.6) + (i < 2 ? arr(x + 96, y + 76, x + 122, y + 76, k) : ""); }).join("") + note(14, y + 26, t, k, "start", 12);
            let s = row(16, "push 4", "a", [[[3, 6, 10, 9, 8, 4], { 5: "a" }, "4 at the end", { 5: "r" }], [[3, 6, 4, 9, 8, 10], { 2: "a" }, "4 < 10: swap", {}], [[3, 6, 4, 9, 8, 10], { 0: "g", 2: "g" }, "3 ≤ 4: stop", {}]]);
            s += seg(20, 158, 700, 158, "s", "3 5", 1);
            s += row(170, "pop → 3", "g", [[["10", 6, 4, 9, 8], { 0: "a" }, "10 at the root", { 1: "r", 2: "r" }], [[4, 6, 10, 9, 8], { 2: "a" }, "4 is smaller: swap", {}], [[4, 6, 10, 9, 8], { 0: "g", 2: "g" }, "no child: stop", {}]]);
            return s + "";
        }, "Push climbs toward the root, pop sinks to the smaller child: at most log N swaps", "a"),

        "hp-heapify": diagram("Most Elements Are Near the Bottom and Barely Move", 270, () => {
            const rows = [[1, "3 levels", 3, "r"], [2, "2 levels", 4, "a"], [4, "1 level", 4, "b"], [8, "0 levels", 0, "g"]];
            let s = note(446, 22, "can sink", "", "middle", 10) + note(610, 22, "swaps at most", "", "middle", 10);
            const pos = (d, i) => 30 + (i + 0.5) * (344 / 2 ** d);
            rows.forEach(([n], d) => { if (d) for (let i = 0; i < n; i++) s += seg(pos(d - 1, i >> 1), 48 + (d - 1) * 48 + 13, pos(d, i), 48 + d * 48 - 13, "s", "", 1.2); });
            rows.forEach(([n, w, t, k], d) => {
                const y = 48 + d * 48;
                for (let i = 0; i < n; i++) s += `<circle cx="${pos(d, i)}" cy="${y}" r="13" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>`;
                s += mid(446, y + 4, w, k, 11.4) + mid(610, y + 4, `${n} × ${3 - d} = ${t}`, k, 11.4);
            });
            return s;
        }, "15 elements, at most 3 + 4 + 4 + 0 = 11 swaps: heapify is O(N), not O(N log N)", "g"),

        "hp-choose": diagram("What Should Be on Top of the Heap?", 246, () => {
            let s = card2(250, 14, 220, 46, "What do you need?", "that element goes on top", "p");
            const col = (x, q1, q2, name, ex) => seg(360, 60, x + 100, 82, "s") + box(x, 82, 200, 44, "b") + mid(x + 100, 101, q1, "w") + mid(x + 100, 116, q2, "w") + arr(x + 100, 128, x + 100, 144, "g") + card2(x, 148, 200, 44, name, ex, "g");
            s += col(20, "the k best", "of many elements", "Heap of size k", "weakest of the best on top: Q1");
            s += col(260, "the next value", "in sorted order", "Min-heap of candidates", "small and moving: Q2, Q4");
            return s + col(500, "the middle value", "of a growing set", "Two heaps", "top against top: Q3");
        }, "Count pushes and pops, then multiply by the log of the heap size, not of the input size", "a"),

        "hp-top-k": diagram("For the k Best, Keep the Weakest on Top", 262, () => {
            const S = [["sun 2", ["sun 2"], "push", "b", ""], ["moon 3", ["sun 2", "moon 3"], "push", "b", "size 2 = k"], ["star 2", ["star 2", "moon 3"], "pop sun 2", "r", "tie: sun is later"], ["sky 1", ["star 2", "moon 3"], "pop sky 1", "r", "lowest frequency"]];
            return note(16, 36, "next", "w") + note(16, 118, "top", "a") + note(16, 158, "heap", "w") + S.map(([n, h, w, k, why], i) => {
                const x = 76 + i * 160;
                return card(x + 14, 16, 100, 30, n, "a") + arr(x + 64, 48, x + 64, 66, k) + mid(x + 64, 82, w, k, 11) + h.map((t, j) => card(x + 14, 98 + j * 40, 100, 32, t, j ? "b" : "a")).join("") + mid(x + 64, 196, why, k === "r" ? "r" : "", 10);
            }).join("");
        }, "k = 2: whoever is on top when a third string arrives can never be in the answer", "g"),

        "hp-merge-lists": diagram("The Heap Holds One Candidate per List", 282, () => {
            const L = [["A", [2, 7], 0], ["B", [1, 4, 9], 1], ["C", [3, 4], 0]];
            let s = "";
            L.forEach(([n, v, cur], j) => {
                const y = 18 + j * 54; s += note(18, y + 20, `list ${n}`, "w");
                v.forEach((x, i) => { s += card(84 + i * 72, y, 44, 32, x, i < cur ? "s" : i === cur ? "a" : "b") + (i < v.length - 1 ? arr(130 + i * 72, y + 16, 152 + i * 72, y + 16, "s") : ""); });
                s += mid(106 + cur * 72, y + 45, "candidate", "a", 9.4);
            });
            s += arr(304, 86, 352, 86, "a") + panel(356, 18, 150, 152, "MIN-HEAP", "p") + card(406, 60, 50, 30, "2 A", "g") + card(376, 118, 50, 30, "3 C", "b") + card(436, 118, 50, 30, "4 B", "b") + seg(425, 92, 405, 116, "s") + seg(437, 92, 457, 116, "s");
            s += arr(510, 75, 552, 75, "g") + mid(531, 65, "pop", "g") + card(556, 59, 60, 32, "2", "g") + note(556, 110, "then push 7,", "a") + note(556, 126, "its successor", "a");
            return s + note(18, 210, "result", "w") + card(84, 190, 44, 32, 1, "g") + arr(130, 206, 152, 206, "g") + card(156, 190, 44, 32, 2, "g") + note(214, 210, "1 came from list B, so B moved on to 4", "");
        }, "Only one candidate changes per step, so one O(log K) update replaces K comparisons", "g"),

        "hp-median": diagram("The Median Sits Where the Two Tops Meet", 268, () => {
            let s = note(18, 37, "sorted", "w") + cells([2, 4, 7, 9], 226, 16, 70, { hl: { 1: "a", 2: "a" } });
            s += panel(20, 72, 320, 134, "LOWER: MAX-HEAP", "b") + panel(380, 72, 320, 134, "UPPER: MIN-HEAP", "g");
            s += card(270, 134, 54, 34, 4, "a") + card(170, 134, 54, 34, 2, "b") + seg(228, 151, 266, 151, "s") + mid(297, 186, "top: largest", "a") + note(36, 155, "smaller half", "b");
            s += card(396, 134, 54, 34, 7, "a") + card(496, 134, 54, 34, 9, "g") + seg(454, 151, 492, 151, "s") + mid(434, 186, "top: smallest", "a") + note(684, 155, "larger half", "g", "end");
            return s + seg(326, 52, 300, 130, "a", "4 4") + seg(400, 52, 421, 130, "a", "4 4");
        }, "Even count: (4 + 7) / 2 = 5.5  •  Odd count: lower has one more, and its top is the median", "a"),

        "hp-median-balance": diagram("Too Many on One Side? Move the Top Across", 290, () => {
            const row = (y, t, lo, up, w, k, hl = {}, hu = {}) => note(18, y + 21, t, "w", "start", 11.6) + lo.map((x, i) => card(292 - i * 56, y, 48, 32, x, hl[i] || "b")).join("") + seg(362, y - 6, 362, y + 38, "s", "4 3") + up.map((x, i) => card(384 + i * 56, y, 48, 32, x, hu[i] || "g")).join("") + note(570, y + 21, w, k, "start", 10.8);
            let s = mid(230, 18, "lower (top on the right)", "b") + mid(464, 18, "upper (top on the left)", "g");
            s += row(32, "start", [4, 2], [7, 9], "2 and 2", "");
            s += row(84, "add 3", [4, 3, 2], [7, 9], "3 and 2: fine", "g", { 1: "a" });
            s += row(136, "add 1", [4, 3, 2, 1], [7, 9], "4 and 2: too many", "r", { 0: "r", 3: "a" });
            return s + curve("M 316 170 C 316 186, 402 172, 406 184", "a") + row(192, "4 moves", [3, 2, 1], [4, 7, 9], "3 and 3: fine", "g", { 0: "b" }, { 0: "a" });
        }, "The top is next to the middle, so moving it keeps lower ≤ upper", "a"),

        "hp-k-sorted": diagram("The Next Value Is Never More Than k Steps Away", 292, () => {
            const x0 = 130, cw = 66, v = [6, 2, 4, 9, 7, 8];
            const row = (y, t, u, w, hl, i0, i1, heap, res) => note(18, y + 14, t, "w", "start", 11.4) + note(18, y + 31, u, "", "start", 10) + cells(w, x0, y, cw, { k: "s", hl }) + seg(x0 + i0 * cw, y + 40, x0 + (i1 + 1) * cw - 6, y + 40, "a", "", 3) + note(544, y + 14, heap, "a", "start", 11) + note(544, y + 31, res, "g", "start", 11);
            let s = [0, 1, 2, 3, 4, 5].map((i) => mid(at(x0, i, cw), 24, i, "", 9.4)).join("");
            s += row(34, "index 0", "from 0 to 0 + 2", v, { 0: "a", 1: "g", 2: "a" }, 0, 2, "heap 2 4 6", "minimum 2");
            s += row(100, "index 1", "9 enters", v, { 0: "a", 1: "s", 2: "g", 3: "a" }, 1, 3, "heap 4 6 9", "minimum 4");
            s += row(166, "index 2", "7 enters", v, { 0: "g", 3: "a", 4: "a" }, 2, 4, "heap 6 7 9", "minimum 6");
            return s + note(x0, 226, "The 6 from index 0 waits in the heap. Grey cells: used already, or too far away.", "", "start", 10.2);
        }, "One value leaves, one enters: a heap of k + 1 elements is enough", "g"),
    };
})(H));

    /* chapter 10 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    /* an interval as a bar with end marks: X maps a value to an x position; ends "cc" closed, "co" half-open, "oo" open */
    const span = (X, a, b, y, k, label = "", ends = "") => {
        const dot = (x, c) => `<circle cx="${x}" cy="${y}" r="5" fill="${c === "c" ? P[k][0] : C.bg}" stroke="${P[k][0]}" stroke-width="2"/>`;
        const cap = (x) => seg(x, y - 7, x, y + 7, k, "", 2.4);
        return seg(X(a), y, X(b), y, k, "", 3) + (ends ? dot(X(a), ends[0]) + dot(X(b), ends[1]) : cap(X(a)) + cap(X(b))) + (label ? mid((X(a) + X(b)) / 2, y - 8, label, k, 10.4) : "");
    };
    const axis = (X, a, b, y, step = 1) => { let s = seg(X(a), y, X(b), y, "s", "", 1.2); for (let i = a; i <= b; i += step) s += seg(X(i), y - 3, X(i), y + 3, "s", "", 1.2) + mid(X(i), y + 17, i, "", 10); return s; };
    return {
        "iv-boundaries": diagram("Do the End Points Belong to the Interval?", 262, () => {
            const X = (v) => 190 + (v - 3) * 24; let s = "";
            [["closed", "[3, 8]", "cc", "b", "3 in, 8 in"], ["open", "(3, 8)", "oo", "p", "3 out, 8 out"], ["half-open", "[3, 8)", "co", "g", "3 in, 8 out"]].forEach(([n, t, e, k, w], i) => {
                const y = 44 + i * 58; s += note(20, y - 3, n, "w", "start", 12) + note(20, y + 14, t, k, "start", 11.4) + span(X, 3, 8, y, k, "", e) + mid(X(3), y + 22, 3, "", 10) + mid(X(8), y + 22, 8, "", 10) + mid(X(5.5), y + 22, w, k, 10);
            });
            const T = (v) => 420 + (v - 1) * 62;
            s += panel(394, 16, 310, 84, "CLOSED, TOUCHING AT 3", "a") + span(T, 1, 3, 66, "b", "", "cc") + span(T, 3, 5, 80, "a", "", "cc") + note(T(3) + 12, 70, "3 is in both", "a", "start", 10);
            return s + panel(394, 114, 310, 84, "HALF-OPEN, TOUCHING AT 3", "g") + span(T, 1, 3, 164, "b", "", "co") + span(T, 3, 5, 178, "g", "", "co") + note(T(3) + 12, 168, "no common point", "g", "start", 10);
        }, "Filled circle: the point belongs to it  •  Empty circle: it does not  •  Ask before you code", "a"),

        "iv-overlap-test": diagram("One Comparison Decides: Has A Ended Before B Starts?", 292, () => {
            const S = [["GAP", [6, 8], "r", "4 < 6: no overlap"], ["PARTLY", [3, 6], "g", "4 ≥ 3: overlap"], ["B INSIDE A", [2, 3], "g", "4 ≥ 2: overlap"], ["TOUCHING", [4, 7], "a", "4 ≥ 4: overlap"]];
            return S.map(([t, [a, b], k, w], i) => {
                const x = 14 + (i % 2) * 356, y = 12 + Math.floor(i / 2) * 114, X = (v) => x + 34 + (v - 1) * 28; let s = panel(x, y, 336, 102, t, k) + span(X, 1, 4, y + 56, "b") + note(X(1) - 14, y + 60, "A", "b", "middle", 11) + span(X, a, b, y + 82, k) + note(X(a) - 14, y + 86, "B", k, "middle", 11);
                const lo = Math.min(4, a), hi = Math.max(4, a); if (a <= 4) s += `<rect x="${X(a) - (a === 4 ? 2 : 0)}" y="${y + 46}" width="${a === 4 ? 4 : X(Math.min(4, b)) - X(a)}" height="46" fill="${P[k][1]}" stroke="none"/>`; void lo; void hi;
                return s + note(x + 324, y + 60, w, k, "end", 10.6);
            }).join("");
        }, "A = [1, 4] starts first. Closed intervals overlap exactly when A.end ≥ B.start", "a"),

        "iv-events": diagram("Take the Intervals Apart and Keep Only the Events", 320, () => {
            const X = (v) => 150 + (v - 1) * 58; let s = note(18, 30, "intervals", "w");
            [[1, 5, 26], [2, 4, 46], [6, 9, 26], [8, 10, 46]].forEach(([a, b, y]) => { s += span(X, a, b, y, "b"); });
            const E = [[1, 1], [2, 1], [4, -1], [5, -1], [6, 1], [8, 1], [9, -1], [10, -1]]; let c = 0;
            s += axis(X, 1, 10, 76) + note(18, 126, "events", "w") + note(18, 176, "active now", "w");
            E.forEach(([t, d], i) => {
                const k = d > 0 ? "g" : "r"; s += card(X(t) - 18, 108, 36, 28, d > 0 ? "+1" : "-1", k, 11.4); c += d;
                const nx = E[i + 1]?.[0] ?? t; if (nx > t) { const h = c * 26; s += (c ? box(X(t), 224 - h, X(nx) - X(t), h, "a", 0, 1.2) : "") + mid((X(t) + X(nx)) / 2, 218, c, c ? "w" : "", 11.4); }
            });
            return s + seg(X(1), 224, X(10), 224, "s") + note(18, 250, "Which start belongs to which end is not needed any more.", "", "start", 10.4);
        }, "Starts and ends are sorted on their own: the running sum is the number of open intervals", "a"),

        "iv-choose": diagram("Which Interval Technique?", 246, () => {
            let s = card2(250, 14, 220, 46, "What is asked about overlaps?", "clarify the end points first", "p");
            const col = (x, q1, q2, name, ex) => seg(360, 60, x + 100, 82, "s") + box(x, 82, 200, 44, "b") + mid(x + 100, 101, q1, "w") + mid(x + 100, 116, q2, "w") + arr(x + 100, 128, x + 100, 144, "g") + card2(x, 148, 200, 44, name, ex, "g");
            s += col(20, "join them, or", "detect a conflict", "Sort by start", "compare with the last: Q1");
            s += col(260, "shared parts of", "two sorted lists", "Two pointers", "first to end moves on: Q2");
            return s + col(500, "how many at", "the same time?", "Sweep line", "+1 at start, -1 at end: Q3");
        }, "All three handle the points in order of time, so nothing on the left is looked at again", "a"),

        "iv-merge": diagram("Only the Last Block Can Still Grow", 292, () => {
            const X = (v) => 130 + (v - 1) * 40; let s = note(18, 46, "sorted", "w") + note(18, 62, "by start");
            [[1, 3, 30, "b", "1, 3"], [2, 4, 56, "a", "2, 4"], [5, 9, 30, "b", "5, 9"], [6, 7, 56, "a", "6, 7"], [12, 14, 30, "b", "12, 14"], [14, 15, 56, "a", "14, 15"]].forEach(([a, b, y, k, l]) => { s += span(X, a, b, y, k, l); });
                        s += axis(X, 1, 15, 84) + note(18, 160, "result", "w");
            [[1, 4], [5, 9], [12, 15]].forEach(([a, b]) => { s += seg(X(a), 106, X(a), 140, "s", "3 4", 1.2) + seg(X(b), 106, X(b), 140, "s", "3 4", 1.2) + box(X(a), 144, X(b) - X(a), 26, "g", 5) + mid((X(a) + X(b)) / 2, 161, `${a}, ${b}`, "w", 11.4); });
            s += mid(X(2.5), 190, "3 ≥ 2: join", "g") + mid(X(2.5), 206, "end 4", "g") + mid(X(7), 190, "9 ≥ 6: join", "g") + mid(X(7), 206, "max(9, 7) = 9", "g") + mid(X(13.5), 190, "14 ≥ 14: join", "g") + mid(X(13.5), 206, "end 15", "g");
            return s + mid(X(10.5), 152, "9 < 12:", "a") + mid(X(10.5), 166, "gap", "a") + mid(X(4.5), 232, "4 < 5: gap", "a");
        }, "Same block while last.end ≥ next.start; the new end is the larger of the two ends", "g"),

        "iv-intersections": diagram("The Interval That Ends First Is Finished", 286, () => {
            const X = (v) => 118 + (v - 1) * 40; let s = note(18, 42, "first", "w") + note(18, 88, "second", "w") + note(18, 176, "overlaps", "w");
            s += span(X, 1, 5, 38, "b", "1, 5") + span(X, 7, 9, 38, "b", "7, 9") + span(X, 12, 15, 38, "b", "12, 15") + span(X, 3, 8, 84, "a", "3, 8") + span(X, 9, 13, 84, "a", "9, 13") + axis(X, 1, 15, 114);
            [[3, 5, "3, 5"], [7, 8, "7, 8"], [12, 13, "12, 13"]].forEach(([a, b, l]) => { s += `<rect x="${X(a)}" y="30" width="${X(b) - X(a)}" height="62" fill="${P.g[1]}" stroke="none"/>` + box(X(a), 158, X(b) - X(a), 26, "g", 4) + mid((X(a) + X(b)) / 2, b - a > 1 ? 175 : 200, l, "g", 10.6); });
            s += seg(X(9), 30, X(9), 92, "g", "3 3") + box(X(9) - 3, 158, 6, 26, "g", 2) + mid(X(9), 200, "9, 9", "g", 10.6);
            return s + note(18, 226, "5 < 8: [1, 5] is done, [3, 8] stays and meets [7, 9] too. Then 8 < 9: [3, 8] is done.", "", "start", 10.4);
        }, "Overlap = later start to earlier end; then move on in the list whose interval ended first", "g"),

        "iv-sweep": diagram("The Counter Changes Only at Starts and Ends", 330, () => {
            const X = (v) => 170 + (v - 1) * 78; let s = "";
            [[1, 4], [2, 6], [3, 5], [4, 7]].forEach(([a, b], i) => { s += note(18, 32 + i * 28, `[${a}, ${b})`, "w") + span(X, a, b, 28 + i * 28, "b", "", "co"); });
            s += axis(X, 1, 7, 136) + note(18, 178, "change", "w") + note(18, 232, "active", "w");
            const ch = [[1, "+1", "g"], [2, "+1", "g"], [3, "+1", "g"], [4, "-1 +1", "p"], [5, "-1", "r"], [6, "-1", "r"], [7, "-1", "r"]], ac = [1, 2, 3, 3, 2, 1];
            ch.forEach(([t, w, k]) => { s += card(X(t) - 28, 162, 56, 26, w, k, 11); });
            ac.forEach((c, i) => { s += box(X(i + 1), 270 - c * 20, 78, c * 20, c === 3 ? "g" : "a", 0, 1.2) + mid(X(i + 1.5), 264, c, "w", 11.4); });
            return s + seg(X(3), 14, X(3), 126, "g", "4 4") + seg(X(5), 14, X(5), 126, "g", "4 4");
        }, "Between two events nothing changes, so the maximum 3 is found at an event", "g"),

        "iv-sweep-tie": diagram("At the Same Time, Ends Go First", 246, () => {
            const side = (x, title, k, steps, w) => {
                let s = panel(x, 12, 336, 178, title, k); const ck = { "+1": "g", "-1": "r" };
                const xs = [x + 56, x + 168, x + 280];
                s += steps.v.map((v, i) => card(xs[i] - 26, 92, 52, 38, v, i === 1 ? k : "b", 14)).join("");
                s += steps.o.map(([d, l], i) => arr(xs[i] + 30, 111, xs[i + 1] - 30, 111, ck[d]) + mid((xs[i] + xs[i + 1]) / 2, 82, d, ck[d], 11.4) + mid((xs[i] + xs[i + 1]) / 2, 66, l, "", 9.6)).join("");
                return s + mid(xs[0], 148, "before 4", "") + mid(xs[2], 148, "after 4", "") + mid(x + 168, 174, w, k, 11);
            };
            return side(14, "START FIRST", "r", { v: [3, 4, 3], o: [["+1", "[4, 7) starts"], ["-1", "[1, 4) ends"]] }, "maximum 4: never true") + side(370, "END FIRST", "g", { v: [3, 2, 3], o: [["-1", "[1, 4) ends"], ["+1", "[4, 7) starts"]] }, "maximum 3: correct");
        }, "Half-open: ends before starts  •  Closed intervals: starts before ends", "a"),
    };
})(H));

    /* chapter 11 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    return {
        "ps-build": diagram("Each Total Is the Previous Total Plus One Number", 300, () => {
            const v = [12, 7, 15, 9, 4], x0 = 150, cw = 104, u = 2.7, base = 226; let t = 0, s = note(18, 37, "nums", "w") + cells(v, x0, 16, cw, { k: "a" }) + note(18, 160, "prefix sum", "w") + note(18, 176, "grows by nums[i]");
            v.forEach((x, i) => {
                const X = x0 + i * cw, w = cw - 6, h0 = t * u, h1 = x * u; t += x;
                s += (h0 ? box(X, base - h0, w, h0, "b", 2, 1.2) : "") + box(X, base - h0 - h1, w, h1, "a", 2, 1.2) + mid(X + w / 2, base + 18, t, "g", 13);
                if (h0) s += mid(X + w / 2, base - h0 / 2 + 4, t - x, "b", 11); if (h1 > 14) s += mid(X + w / 2, base - h0 - h1 / 2 + 4, `+${x}`, "a", 10.4);
            });
            return s + seg(x0 - 8, base, x0 + 5 * cw, base, "s");
        }, "One addition per element: O(N) to build, and every total is stored once", "g"),

        "ps-range": diagram("A Range Is a Long Prefix Minus a Short One", 262, () => {
            const v = [12, 7, 15, 9, 4], x0 = 150, u = 11; let s = "", t = 0;
            const bar = (y, a, b, k, label) => { const sum = (n) => v.slice(0, n).reduce((p, q) => p + q, 0) * u; return box(x0 + sum(a), y, sum(b) - sum(a), 30, k, 3) + mid(x0 + (sum(a) + sum(b)) / 2, y + 19, label, "w", 11); };
            s += note(18, 36, "used per day", "w"); v.forEach((x, i) => { s += bar(17, i, i + 1, i > 0 && i < 4 ? "g" : "s", x); });
            s += note(18, 88, "days 1 to 4", "w") + bar(69, 0, 4, "b", "prefix 43") + note(18, 138, "minus day 1", "w") + bar(119, 0, 1, "r", "prefix 12") + note(18, 188, "days 2 to 4", "w") + bar(169, 1, 4, "g", "43 - 12 = 31");
            return s + seg(x0 + 12 * u, 52, x0 + 12 * u, 165, "s", "3 4", 1.2) + seg(x0 + 43 * u, 104, x0 + 43 * u, 165, "s", "3 4", 1.2);
        }, "sum(i to j) = prefix[j] - prefix[i - 1]: the subtracted part ends just before the range", "g"),

        "ps-leading-zero": diagram("Put a 0 in Front and Every Range Uses the Same Formula", 266, () => {
            const v = [12, 7, 15, 9, 4], p = [0, 12, 19, 34, 43, 47], x0 = 160, d = 100, X = (i) => x0 + i * d; let s = note(18, 68, "nums", "w") + note(18, 118, "prefix", "w") + note(18, 134, "length N + 1");
            v.forEach((x, i) => { s += card(X(i) + 24, 48, d - 48, 32, x, "b") + mid(X(i) + d / 2, 38, `index ${i}`, "", 9.6); });
            p.forEach((x, i) => { s += seg(X(i), 34, X(i), 98, "s", "", 1.6) + card(X(i) - 20, 100, 40, 30, x, i ? "p" : "a") + (i ? "" : mid(X(0), 146, "sum of nothing", "a", 9.8)); });
            const br = (a, b, y, k, w) => seg(X(a), y, X(b), y, k, "", 2.4) + seg(X(a), y - 6, X(a), y + 6, k, "", 2.4) + seg(X(b), y - 6, X(b), y + 6, k, "", 2.4) + mid((X(a) + X(b)) / 2, y + 17, w, k, 10.8);
            return s + br(0, 3, 164, "a", "index 0 to 2: 34 - 0 = 34") + br(1, 4, 194, "g", "") + note(X(4) + 14, 198, "1 to 3: 43 - 12 = 31", "g", "start", 10.8);
        }, "sum(i to j) = prefix[j + 1] - prefix[i]: the posts before and behind the range", "a"),

        "ps-choose": diagram("What Do You Know About the Two Prefixes?", 246, () => {
            let s = card2(230, 14, 260, 46, "What do you know, what do you search?", "sums of connected parts", "p");
            const col = (x, q1, q2, name, ex) => seg(360, 60, x + 100, 82, "s") + box(x, 82, 200, 44, "b") + mid(x + 100, 101, q1, "w") + mid(x + 100, 116, q2, "w") + arr(x + 100, 128, x + 100, 144, "g") + card2(x, 148, 200, 44, name, ex, "g");
            s += col(20, "both ends given,", "find the sum", "Subtract two totals", "sum between range: Q1");
            s += col(260, "the sum is given,", "find the ends", "Map of earlier totals", "k-sum subarrays: Q2");
            return s + col(500, "all elements", "except one", "Prefix and suffix", "product array: Q3");
        }, "All of them replace a loop over the range by one running value", "a"),

        "ps-subtract": diagram("Cut Off the Part in Front of the Range", 276, () => {
            const v = [4, -2, 5, 1, -3, 6], pf = [4, 2, 7, 8, 5, 11], x0 = 150, cw = 72; const hl = (a, b, k, rest = {}) => { const o = { ...rest }; for (let i = a; i <= b; i++) o[i] = k; return o; };
            let s = note(18, 45, "nums", "w") + cells(v, x0, 24, cw, { k: "s", idx: true, hl: hl(2, 4, "g") }) + note(18, 93, "prefix sum", "w") + cells(pf, x0, 72, cw, { k: "s", hl: { 1: "r", 4: "b" } });
            const br = (a, b, y, k, w) => box(x0 + a * cw, y, (b - a + 1) * cw - 6, 26, k, 5) + mid(x0 + (a + b + 1) * cw / 2 - 3, y + 17, w, "w", 11);
            s += note(18, 138, "0 to 4", "b") + br(0, 4, 121, "b", "prefix[4] = 5") + note(18, 172, "0 to 1", "r") + br(0, 1, 155, "r", "prefix[1] = 2") + note(18, 206, "2 to 4", "g") + br(2, 4, 189, "g", "5 - 2 = 3");
            return s + note(596, 172, "i - 1 = 1", "r") + note(596, 138, "j = 4", "b") + note(596, 206, "= 5 + 1 - 3", "g");
        }, "Two reads and one subtraction, however long the range is", "g"),

        "ps-ksum-levels": diagram("Count the Pairs That Are k Apart", 330, () => {
            const p = [0, 2, 3, 2, 3, 6], n = [2, 1, -1, 1, 3], X = (i) => 90 + i * 76, Y = (v) => 226 - v * 30; let s = "";
            for (let g = 0; g <= 6; g++) s += seg(66, Y(g), 486, Y(g), "s", "2 5", 0.7) + note(56, Y(g) + 4, g, "", "end", 10);
            p.forEach((v, i) => { if (i) s += seg(X(i - 1), Y(p[i - 1]), X(i), Y(v), "s", "", 1.8); });
            const kk = { 0: "b", 2: "a", 4: "a", 5: "g" };
            p.forEach((v, i) => { s += `<circle cx="${X(i)}" cy="${Y(v)}" r="13" fill="${C.bg}" stroke="${P[kk[i] || "s"][0]}" stroke-width="2"/>` + txt(X(i), Y(v) + 4, v, C.text, 11.4); });
            n.forEach((v, i) => { s += mid((X(i) + X(i + 1)) / 2, 262, v > 0 ? `+${v}` : v, "a", 11); });
            s += note(14, 262, "nums", "w");
            const L = [["0 → 3", "the first 3", "[2, 1]"], ["0 → 3", "the second 3", "[2, 1, -1, 1]"], ["3 → 6", "from the first 3", "[-1, 1, 3]"], ["3 → 6", "from the second 3", "[3]"]];
            s += note(514, 34, "k = 3: four pairs", "w", "start", 11.4);
            L.forEach(([a, b, c], i) => { s += note(514, 66 + i * 48, a, i < 2 ? "a" : "g", "start", 11.6) + note(570, 66 + i * 48, b, "", "start", 10) + note(514, 83 + i * 48, c, "w", "start", 11); });
            return s;
        }, "At the value 6, ask only: how often did 6 - 3 = 3 appear before? Twice", "g"),

        "ps-left-right": diagram("Everything Except i Is a Left Part Times a Right Part", 262, () => {
            const v = [3, 1, 4, 2, 5], x0 = 130, cw = 84, c = (i) => at(x0, i, cw); let s = note(18, 47, "nums", "w") + cells(v, x0, 26, cw, { idx: true, hl: { 0: "a", 1: "a", 2: "s", 3: "p", 4: "p" } });
            s += mid(c(2), 76, "left out", "");
            s += seg(x0, 68, x0 + 2 * cw - 6, 68, "a", "", 2.4) + seg(x0 + 3 * cw, 68, x0 + 5 * cw - 6, 68, "p", "", 2.4);
            s += arr((c(0) + c(1)) / 2, 72, (c(0) + c(1)) / 2, 92, "a") + arr((c(3) + c(4)) / 2, 72, (c(3) + c(4)) / 2, 92, "p");
            s += card2((c(0) + c(1)) / 2 - 70, 96, 140, 44, "left: 3 × 1 = 3", "prefix product", "a") + card2((c(3) + c(4)) / 2 - 70, 96, 140, 44, "right: 2 × 5 = 10", "suffix product", "p");
            s += arr((c(0) + c(1)) / 2 + 40, 144, c(2) - 58, 164, "a") + arr((c(3) + c(4)) / 2 - 40, 144, c(2) + 58, 164, "p") + card(c(2) - 80, 168, 160, 34, "res[2] = 3 × 10 = 30", "g", 11.6);
            return s + note(574, 40, "index 0 has no", "") + note(574, 55, "left part: use 1", "a") + note(574, 100, "index 4 has no", "") + note(574, 115, "right part: use 1", "p");
        }, "The product of nothing is 1, so both products start with 1 and never with 0", "a"),

        "ps-in-place": diagram("One Variable Replaces the Array of Right Products", 372, () => {
            const x0 = 150, cw = 70, left = [1, 3, 3, 12, 24], res = [40, 120, 30, 60, 24], R = [40, 40, 10, 5, 1], n = [3, 1, 4, 2, 5]; const cur = [...left];
            let s = note(18, 45, "nums", "w") + cells(n, x0, 24, cw, { k: "s", idx: true }) + note(18, 89, "res, first pass", "w") + cells(left, x0, 68, cw, { k: "b" }) + note(514, 45, "right", "a") + note(590, 45, "new value", "g") + note(514, 89, "left products only", "b");
            for (let i = 4; i >= 0; i--) {
                const y = 116 + (4 - i) * 40; cur[i] = res[i]; const hl = {}; for (let j = i + 1; j < 5; j++) hl[j] = "s"; hl[i] = "g";
                s += note(18, y + 20, `i = ${i}`, "w") + cells([...cur], x0, y, cw, { k: "b", hl, h: 30 }) + note(514, y + 20, R[i], "a", "start", 11.4) + note(560, y + 20, `${left[i]} × ${R[i]} = ${res[i]}`, "g", "start", 11);
            }
            return s;
        }, "First multiply res[i] by right, then multiply right by nums[i]", "a"),
    };
})(H));

    /* chapter 12 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    /* binary tree from [label, colour, left, right] at the centre x, spread dx */
    const T = (t, x, y, dx, dy, { r = 16, shrink = 0.5, k = "b" } = {}) => {
        const nodes = {}, edges = [];
        const go = (n, px, py, d, id) => {
            nodes[id] = [px, py, n[0], n[1] || k];
            [[2, -1, "L"], [3, 1, "R"]].forEach(([j, s, c]) => { if (n[j]) { edges.push([id, id + c, n[j][4] || "s", n[j][5] || ""]); go(n[j], px + s * d, py + dy, d * shrink, id + c); } });
        };
        go(t, x, y, dx, "o");
        return { svg: net(nodes, edges, false, r), at: nodes };
    };
    const strip = (list, x, y, cw, o) => cells(list, x, y, cw, { h: 26, ...o });
    const base = (o = {}) => { const k = (v) => o[v] || "b"; return [7, k(7), [3, k(3), [1, k(1)], [5, k(5)]], [9, k(9), [8, k(8)]]]; };
    return {
        "tr-parts": diagram("Every Node Is the Root of Its Own Smaller Tree", 292, () => {
            let s = box(152, 88, 176, 138, "p", 12, 1.4) + mid(240, 220, "left subtree of 7", "p");
            const t = T(base({ 7: "a", 1: "g", 5: "g", 8: "g" }), 330, 44, 90, 66);
            s += t.svg + note(356, 40, "root: no parent", "a") + note(440, 114, "intermediate node", "b") + note(410, 180, "leaf: no children", "g");
            [[44, "depth 0"], [110, "depth 1"], [176, "depth 2"]].forEach(([y, l]) => { s += note(24, y + 4, l, "w") + seg(84, y, 140, y, "s", "3 4", 1); });
            s += seg(640, 28, 640, 192, "a", "", 1.6) + seg(632, 28, 648, 28, "a") + seg(632, 192, 648, 192, "a") + note(630, 106, "height = 3", "a", "end") + note(630, 122, "(nodes)", "", "end", 9.6);
            return s;
        }, "Depth counts edges from the root  •  Height counts nodes on the longest way down"),

        "tr-dfs-orders": diagram("One Walk, Three Moments to Process a Node", 250, () => {
            const t = T(base(), 146, 40, 72, 62); let s = t.svg;
            [["preorder", "node, left, right", [7, 3, 1, 5, 9, 8], "a", "root comes first"], ["inorder", "left, node, right", [1, 3, 5, 7, 8, 9], "g", "left to right"], ["postorder", "left, right, node", [1, 5, 3, 8, 9, 7], "p", "root comes last"]].forEach(([n, r, v, k, w], i) => {
                const y = 22 + i * 58; s += note(290, y + 11, n, k, "start", 12) + note(290, y + 27, r, "", "start", 9.8) + strip(v, 416, y, 32, { k, h: 28 }) + note(612, y + 18, w, "", "start", 9.4);
            });
            return s;
        }, "The route is always the same; only the moment of processing changes", "a"),

        "tr-bubble": diagram("Each Call Returns One Answer About Its Own Subtree", 266, () => {
            const t = T(base({ 7: "a" }), 240, 48, 110, 66); let s = t.svg; const A = t.at;
            [["oL", "2"], ["oR", "2"], ["oLL", "1"], ["oLR", "1"], ["oRL", "1"]].forEach(([id, v]) => {
                const [x, y] = A[id], [px, py] = A[id.slice(0, -1)], left = id.endsWith("L"), o = left ? -13 : 13, d = Math.hypot(px - x, py - y), ux = (px - x) / d, uy = (py - y) / d;
                s += arr(x + o + ux * 17, y - 5 + uy * 17, px + o - ux * 20, py - 5 - uy * 20 + 4, "g") + note((x + px) / 2 + o * 1.7, (y + py) / 2 - 2, v, "g", left ? "end" : "start", 12);
            });
            s += arr(240, 28, 240, 12, "g") + note(250, 20, "3", "g", "start", 12);
            s += card2(440, 40, 250, 44, "height = 1 + max(left, right)", "written once, used by every node", "p");
            s += note(440, 112, "leaf 1:  1 + max(0, 0) = 1", "w", "start", 11) + note(440, 136, "node 3:  1 + max(1, 1) = 2", "w", "start", 11) + note(440, 160, "node 9:  1 + max(1, 0) = 2", "w", "start", 11) + note(440, 184, "node 7:  1 + max(2, 2) = 3", "g", "start", 11);
            return s;
        }, "An empty tree returns 0; the answers travel from the leaves up to the root", "g"),

        "tr-bfs-queue": diagram("At the Start of a Level, the Queue Holds Exactly That Level", 262, () => {
            const t = T(base({ 7: "a", 3: "g", 9: "g", 1: "p", 5: "p", 8: "p" }), 150, 44, 76, 66); let s = "";
            [[44, "a"], [110, "g"], [176, "p"]].forEach(([y, k]) => { s += `<rect x="16" y="${y - 24}" width="270" height="48" rx="10" fill="${P[k][1]}" stroke="none"/>`; });
            s += t.svg + note(320, 18, "start of level", "") + note(430, 18, "queue", "") + note(590, 18, "nodes to process", "");
            [["1", [7], "a", 1], ["2", [3, 9], "g", 2], ["3", [1, 5, 8], "p", 3]].forEach(([l, q, k, n], i) => { const y = 28 + i * 66; s += note(320, y + 20, `level ${l}`, k, "start", 12) + strip(q, 430, y, 46, { k, h: 32 }) + note(590, y + 20, `size = ${n}`, "w", "start", 11); });
            return s;
        }, "Read the length first, then process that many nodes; their children form the next level", "a"),

        "tr-costs": diagram("The Shape Decides Which Traversal Needs Memory", 272, () => {
            const mini = (x, y, d, dx) => { const nodes = {}, edges = []; const go = (px, py, dd, w, id) => { nodes[id] = [px, py, "", dd === 0 ? "b" : id.replace(/L/g, "") === "o" ? "a" : "s"]; if (dd) ["L", "R"].forEach((c, i) => { edges.push([id, id + c]); go(px + (i ? w : -w), py + 34, dd - 1, w / 2, id + c); }); else if (id === "oLLL") nodes[id][3] = "a"; }; go(x, y, d, dx, "o"); return net(nodes, edges, false, 7); };
            let s = panel(14, 12, 336, 200, "FULL TREE, 15 NODES", "b") + mini(182, 60, 3, 76) + mid(182, 184, "DFS keeps 4 (one route)", "a", 11) + mid(182, 201, "BFS keeps 8 (the last level)", "b", 11);
            s += panel(370, 12, 336, 200, "CHAIN, 15 NODES", "a"); const n = {}, e = [];
            for (let i = 0; i < 15; i++) { n[i] = [420 + i * 17, 58 + i * 7.6, "", i === 14 ? "b" : "a"]; if (i) e.push([i - 1, i]); }
            return s + net(n, e, false, 6) + mid(538, 184, "DFS keeps 15 (every node)", "a", 11) + mid(538, 201, "BFS keeps 1", "b", 11);
        }, "DFS: O(H), the longest route  •  BFS: O(W), the fullest level  •  Both are O(N) at worst"),

        "tr-choose": diagram("Where Does the Information Come From?", 256, () => {
            let s = card2(240, 12, 240, 46, "What must one node know?", "to decide its part of the answer", "p");
            [[20, "something from above", "a limit, a depth", "DFS, pass it down", "valid search tree"], [260, "answers from below", "a height, a sum", "DFS, return it up", "balanced, path sum"], [500, "the rest of its row", "first, last, count", "BFS, level by level", "rightmost, widest"]].forEach(([x, a, b, c, d]) => {
                s += seg(360, 58, x + 100, 84, "s") + card2(x, 84, 200, 46, a, b, "b") + arr(x + 100, 132, x + 100, 148, "g") + card2(x, 152, 200, 46, c, d, "g");
            });
            return s;
        }, "Binary search tree? Then also use its sorted order: inorder traversal", "a"),

        "tr-invert": diagram("Swap Whole Subtrees, Then Repeat Inside Each One", 256, () => {
            const g = (n, k) => [n[0], k[n[0]] || "b", n[1] && g(n[1], k), n[2] && g(n[2], k)], dr = (t, x, k) => T(g(t, k), x, 70, 52, 56, { r: 15 }).svg;
            let s = dr([4, [9, 0, [6]], [2, [7], [3]]], 118, { 4: "a", 9: "p", 6: "p" }) + dr([4, [2, [7], [3]], [9, 0, [6]]], 360, { 4: "a", 9: "p", 6: "p" }) + dr([4, [2, [3], [7]], [9, [6]]], 602, { 4: "g", 9: "g", 6: "g", 2: "g", 3: "g", 7: "g" });
            s += mid(118, 32, "original", "w", 11.4) + mid(360, 32, "swap at 4", "a", 11.4) + mid(602, 32, "swap at 2 and at 9", "g", 11.4);
            return s + arr(212, 92, 262, 92, "a") + arr(454, 92, 504, 92, "g") + mid(360, 48, "9 takes its 6 along", "", 9.6);
        }, "The references are swapped, not the values: everything below a child moves with it", "a"),

        "tr-balanced": diagram("One Unbalanced Node Is Enough, Even When the Root Looks Fine", 290, () => {
            const t = T([6, "a", [4, "r", [2, "b", [1, "b"]]], [9, "b", [8, "b"], [10, "b"]]], 214, 46, 84, 60, { shrink: 0.55 });
            let s = t.svg; const A = t.at, h = { oLLL: "1", oLL: "2", oL: "-1", oRL: "1", oRR: "1", oR: "2", o: "-1" };
            Object.entries(h).forEach(([id, v]) => { const [x, y] = A[id]; s += note(x + (id.endsWith("R") || id === "oRL" ? 22 : -22), y - 9, v, v === "-1" ? "r" : "g", id.endsWith("R") || id === "oRL" ? "start" : "end", 12.4); });
            s += note(390, 38, "node 4:  left 2, right 0", "w", "start", 11.4) + note(390, 56, "difference 2, so it returns -1", "r", "start", 11.4);
            s += note(390, 92, "node 6 with plain heights:", "w", "start", 11.4) + note(390, 110, "left 3, right 2: looks balanced", "a", "start", 11.4);
            s += note(390, 146, "node 6 with the signal:", "w", "start", 11.4) + note(390, 164, "left is -1, so it returns -1 too", "r", "start", 11.4);
            return s + note(390, 204, "green: height   red: signal", "", "start", 10);
        }, "-1 can never be a height, so it can carry \"unbalanced\" all the way up", "r"),

        "tr-rightmost": diagram("The Right Branch Ends Early, but the Left Side Goes Deeper", 282, () => {
            const t = T([8, "g", [3, "b", [1, "b", 0, [2, "g"]], [6, "b"]], [5, "g", 0, [9, "g"]]], 170, 34, 76, 56, { r: 15 });
            let s = t.svg; [["level 1", "8", [8]], ["level 2", "3  5", [3, 5]], ["level 3", "1  6  9", [1, 6, 9]], ["level 4", "2", [2]]].forEach(([l, w, v], i) => { const y = 18 + i * 56; s += note(330, y + 21, l, "w") + strip(v, 410, y, 48, { hl: { [v.length - 1]: "g" }, h: 32 }) + note(580, y + 21, `last: ${v[v.length - 1]}`, "g", "start", 11.4); });
            return s;
        }, "Following only the right branch gives 8, 5, 9 and misses the 2 on level 4", "g"),

        "tr-width-index": diagram("Numbered Places Turn a Gap into a Subtraction", 304, () => {
            const X = (d, i) => 40 + (i + 0.5) * (400 / 2 ** d), Y = (d) => 32 + d * 62, N = { 0: 3, 1: 1, 2: 7, 3: 5, 6: 2, 7: 6, 14: 4 }; let s = "";
            const pos = (i) => { const d = Math.floor(Math.log2(i + 1)); return [X(d, i + 1 - 2 ** d), Y(d)]; }, nodes = {}, edges = [];
            for (let i = 0; i < 15; i++) { const [x, y] = pos(i); if (N[i]) { nodes[i] = [x, y, N[i], "b"]; if (i) edges.push([(i - 1) >> 1, i]); } else s += `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="${P.s[0]}" stroke-width="1.2" stroke-dasharray="3 3"/>`; }
            s += net(nodes, edges, false, 14); for (let i = 0; i < 15; i++) { const [x, y] = pos(i); s += mid(x, y + 27, i, N[i] ? "a" : "", 9.6); }
            [["0 - 0 + 1 = 1"], ["2 - 1 + 1 = 2"], ["6 - 3 + 1 = 4"], ["14 - 7 + 1 = 8"]].forEach(([w], d) => { s += note(480, Y(d) + 4, "width", "") + note(524, Y(d) + 4, w, d === 3 ? "g" : "w", "start", 12); });
            return s;
        }, "Children of place i: left 2i + 1, right 2i + 2  •  Empty places keep their number", "a"),

        "tr-bst-bounds": diagram("Every Step Down Narrows the Allowed Range", 290, () => {
            const t = T([8, "b", [4, "b", [2, "b"], [5, "b"]], [12, "b", [6, "r"], [15, "s"]]], 360, 40, 170, 74, { r: 17 }); let s = t.svg;
            const w = { o: ["(-∞, +∞)", "g"], oL: ["(-∞, 8)", "g"], oR: ["(8, +∞)", "g"], oLL: ["(-∞, 4)", "g"], oLR: ["(4, 8)", "g"], oRL: ["(8, 12)", "r"], oRR: ["not checked", ""] };
            Object.entries(w).forEach(([id, [l, k]]) => { const [x, y] = t.at[id]; s += id.length === 3 ? mid(x, y + 32, l, k, 10.8) : id === "oL" ? note(x - 24, y - 2, l, k, "end", 10.8) : note(x + 24, y - 6, l, k, "start", 10.8); });
            return s + mid(t.at.oRL[0], 236, "8 < 6 is false", "r") + note(20, 30, "left:  new upper limit", "a") + note(20, 48, "right: new lower limit", "a");
        }, "6 is a fine left child for 12, but the older limit from 8 still counts", "r"),

        "tr-lca-cases": diagram("The LCA Is Where p and q Are Found in Two Different Places", 284, () => {
            const pic = (x, title, k, ks, tags, res) => { let s = panel(x, 12, 164, 212, title, k); const t = T([2, ks[0], [4, ks[1], 0, [8, ks[2]]], [1, ks[3], [3, ks[4]]]], x + 82, 74, 36, 44, { r: 13, shrink: 0.4 }); s += t.svg; Object.entries(tags).forEach(([id, l]) => { const [a, b] = t.at[id]; s += id === "o" ? note(a + 18, b + 2, l, "p", "start", 11.4) : mid(a + (id === "oL" ? -22 : 0), id === "oL" ? b + 4 : b + 25, l, "p", 11.4); }); return s + mid(x + 82, 210, res, k, 10.4); };
            return pic(14, "LEFT + RIGHT", "g", ["a", "b", "p", "b", "p"], { oLR: "p", oRL: "q" }, "2 is the LCA") + pic(190, "NODE + LEFT", "g", ["a", "b", "p", "b", "b"], { o: "p", oLR: "q" }, "2 is the LCA") +
                pic(366, "NODE + RIGHT", "g", ["a", "b", "b", "b", "p"], { o: "p", oRL: "q" }, "2 is the LCA") + pic(542, "BOTH ON THE LEFT", "r", ["s", "a", "p", "b", "b"], { oL: "p", oLR: "q" }, "4 is lower than 2");
        }, "Three places: the node itself, its left side, its right side. Two hits mark the LCA", "a"),

        "tr-build-why": diagram("One Order Alone Fits Several Trees", 262, () => {
            const p = (t, x, dx) => T(t, x, 78, dx, 42, { r: 13, shrink: 1 }).svg;
            let s = panel(14, 12, 410, 194, "INORDER 1 2 3", "b") + p([1, "b", 0, [2, "b", 0, [3, "b"]]], 56, 28) + p([2, "b", [1, "b"], [3, "b"]], 218, 30) + p([3, "b", [2, "b", [1, "b"]]], 372, 28) + mid(143, 124, "or", "a", 12) + mid(286, 124, "or", "a", 12);
            s += panel(440, 12, 266, 194, "PREORDER 4 7", "p") + p([4, "p", [7, "p"]], 520, 30) + p([4, "p", 0, [7, "p"]], 624, 30) + mid(573, 124, "or", "a", 12);
            return s;
        }, "Preorder names the root, inorder names the sides: you need both", "a"),

        "tr-build-split": diagram("Preorder Names the Root, Inorder Splits the Rest", 266, () => {
            let s = note(20, 53, "preorder", "w") + cells([4, 7, 1, 2, 6, 3], 110, 32, 46, { hl: { 0: "a", 1: "g", 2: "g", 3: "p", 4: "p", 5: "p" } }) + mid(130, 24, "root", "a");
            s += note(20, 143, "inorder", "w") + cells([7, 1, 4, 6, 2, 3], 110, 122, 46, { hl: { 0: "g", 1: "g", 2: "a", 3: "p", 4: "p", 5: "p" } });
            s += arr(130, 66, 222, 118, "a") + seg(110, 162, 196, 162, "g") + mid(153, 178, "left of 4", "g") + seg(248, 162, 380, 162, "p") + mid(314, 178, "right of 4", "p") + note(196, 86, "find the root", "a");
            s += arr(396, 100, 440, 100, "a") + T([4, "a", [7, "g", 0, [1, "g"]], [2, "p", [6, "p"], [3, "p"]]], 574, 44, 66, 62).svg;
            return s;
        }, "Left part [7, 1] and right part [6, 2, 3] are the same problem again, only smaller", "a"),

        "tr-path-return": diagram("Record Both Sides, but Return Only One", 304, () => {
            const e = (n, k) => [n[0], n[1], n[2], n[3], k, k === "s" ? "4 4" : ""];
            const side = (x, title, k, tree, a, b) => panel(x, 12, 336, 236, title, k) + T(tree, x + 130, 62, 58, 40, { r: 14 }).svg + mid(x + 168, 218, a, "w", 11) + mid(x + 168, 236, b, k, 11);
            const L = [2, "a", 0, e([5, "r", e([4, "r"], "r"), e([6, "r", 0, e([7, "r"], "r")], "r")], "r")], R = [2, "g", 0, e([5, "g", e([4, "s"], "s"), e([6, "g", 0, e([7, "g"], "g")], "g")], "g")];
            return side(14, "RETURN BOTH SIDES: 22", "r", L, "5 is joined to 4, to 6 and to 2", "three connections: not a path") + side(370, "RETURN ONE SIDE: 18", "g", R, "5 + max(4, 13) = 18", "2 - 5 - 6 - 7 is one line");
        }, "Record 4 + 5 + 13 = 22 at node 5, but hand 18 to the parent", "a"),

        "tr-symmetry": diagram("Mirror Partners: Outer with Outer, Inner with Inner", 304, () => {
            const t = T([6, "s", [3, "a", [1, "g"], [8, "p", [5, "b"]]], [3, "a", [8, "p", 0, [5, "b"]], [1, "g"]]], 360, 40, 150, 58, { r: 16, shrink: 0.52 }), A = t.at;
            const arc = (a, b, d, k) => { const [x1, y1] = A[a], [x2, y2] = A[b]; return `<path d="M ${x1} ${y1 + 17} C ${x1} ${y1 + d}, ${x2} ${y2 + d}, ${x2} ${y2 + 17}" fill="none" stroke="${P[k][0]}" stroke-width="1.5" stroke-dasharray="5 4"/>`; };
            let s = seg(360, 110, 360, 238, "s", "3 5", 1.2) + t.svg;
            s += note(20, 40, "a", "w", "start", 12) + note(20, 58, "walks in the left half", "", "start", 10) + note(700, 40, "b", "w", "end", 12) + note(700, 58, "walks in the right half", "", "end", 10);
            s += note(20, 220, "outer pair", "g") + note(20, 237, "a.left, b.right", "g") + note(700, 220, "inner pair", "p", "end") + note(700, 237, "a.right, b.left", "p", "end");
            s += arr(A.oL[0] + 18, 98, A.oR[0] - 20, 98, "a").replace("/>", ` marker-start="url(#arr-amber)"/>`) + mid(360, 90, "same value?", "a");
            return s + arr(A.oLR[0] + 18, 156, A.oRL[0] - 20, 156, "p").replace("/>", ` marker-start="url(#arr-purple)"/>`) + arc("oLL", "oRR", 126, "g");
        }, "When a goes left, b goes right: the two walkers always stand at mirrored places", "a"),

        "tr-columns": diagram("Column Numbers: Left Is -1, Right Is +1", 316, () => {
            const X = (c) => 134 + c * 82, Y = (r) => 58 + r * 59; let s = "";
            [-1, 0, 1, 2].forEach((c, i) => { s += `<rect x="${X(c) - 32}" y="16" width="64" height="238" rx="8" fill="${P[i % 2 ? "b" : "s"][1]}" stroke="${P.s[0]}" stroke-opacity="0.35"/>` + mid(X(c), 32, c > 0 ? `+${c}` : c, "a", 11.4); });
            s += net({ a: [X(0), Y(0), 4], b: [X(-1), Y(1), 2], c: [X(1), Y(1), 6], d: [X(0) - 17, Y(2), 5], e: [X(0) + 17, Y(2), 1], f: [X(2), Y(2), 8], g: [X(1), Y(3), 9] }, [["a", "b"], ["a", "c"], ["b", "d"], ["c", "e"], ["c", "f"], ["d", "g"]], false, 13);
            s += note(370, 36, "column +1 holds 6 (row 1) and 9 (row 3)", "w", "start", 11);
            const row = (y, n, v, o, k, w) => note(370, y, n, k, "start", 11.4) + cells(v, 370, y + 12, 34, { h: 28, hl: { [v.indexOf(6)]: "a", [v.indexOf(9)]: "a" } }) + note(370, y + 58, w, k, "start", 11);
            return s + row(70, "DFS visits", [4, 2, 5, 9, 6, 1, 8], "", "r", "column +1 = [9, 6]: wrong order") + row(158, "BFS visits", [4, 2, 6, 5, 1, 8, 9], "", "g", "column +1 = [6, 9]: top to bottom");
        }, "BFS goes row by row, from left to right: each column list is filled in the right order", "g"),

        "tr-kth": diagram("Inorder Is a Sorted List You Can Stop Reading", 282, () => {
            const t = T([9, "s", [4, "s", [2, "a"], [7, "g", [5, "a"]]], [11, "s", [10, "s"], [15, "s"]]], 200, 40, 92, 56, { r: 16, shrink: 0.5 }), A = t.at; let s = t.svg;
            [["oLL", 1], ["oL", 2], ["oLRL", 3], ["oLR", 4]].forEach(([id, n]) => { const [x, y] = A[id]; s += note(x + (id === "oLR" ? 21 : -21), y - 9, n, id === "oLR" ? "g" : "a", id === "oLR" ? "start" : "end", 12); });
            s += note(400, 40, "inorder, k = 4", "w", "start", 11.4) + cells([2, 4, 5, 7, 9, 10, 11, 15], 400, 52, 38, { h: 30, k: "s", hl: { 0: "a", 1: "a", 2: "a", 3: "g" } }) + mid(400 + 3 * 38 + 16, 100, "stop", "g");
            s += note(400, 138, "stack while standing on 5", "w", "start", 11.4) + cells([9, 7, 5], 400, 150, 46, { h: 30, hl: { 2: "a" }, k: "b" }) + note(546, 170, "← top", "a");
            return s + note(400, 212, "4 was popped before: its left side", "", "start", 10) + note(400, 227, "was finished", "", "start", 10);
        }, "9, 10, 11 and 15 are never processed: O(H + K) instead of O(N)", "g"),

        "tr-serialize": diagram("Without the Empty Places, One Text Fits Many Trees", 274, () => {
            const v = [6, 2, "#", 4, "#", "#", 9, 7, "#", "#", "#"], hl = {}; v.forEach((x, i) => { hl[i] = x === "#" ? "s" : "b"; }); hl[0] = "a";
            let s = panel(14, 12, 300, 206, "TEXT \"6,2\"", "r") + T([6, "r", [2, "r"]], 104, 82, 34, 56).svg + T([6, "r", 0, [2, "r"]], 214, 82, 34, 56).svg + mid(159, 114, "or", "w", 12) + mid(164, 190, "left or right child? unknown", "r", 11);
            s += panel(330, 12, 376, 206, "TEXT WITH # FOR NO NODE", "g") + T([6, "a", [2, "b", ["#", "s"], [4, "b", ["#", "s"], ["#", "s"]]], [9, "b", [7, "b", ["#", "s"], ["#", "s"]], ["#", "s"]]], 518, 58, 92, 34, { r: 11, shrink: 0.5 }).svg;
            return s + cells(v, 349, 181, 31, { h: 26, hl });
        }, "5 nodes always leave 6 empty places; writing them down fixes the shape", "g"),
/*MORE*/
    };
})(H));

    /* chapter 13 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    /* trie of the words; marks: { prefix: colour }, a ring marks the end of a word */
    const trie = (words, x0, y0, dx, dy, { marks = {}, k = "b", r = 13, ends = words, dash = {} } = {}) => {
        const root = { p: "", c: [] }, at = {}, nodes = {}, edges = []; let leaf = 0;
        words.forEach((w) => { let n = root; for (let i = 1; i <= w.length; i++) { const p = w.slice(0, i); let c = n.c.find((q) => q.p === p); if (!c) n.c.push(c = { p, c: [] }); n = c; } });
        const place = (n) => { n.x = n.c.length ? (n.c.map(place), (n.c[0].x + n.c[n.c.length - 1].x) / 2) : x0 + dx * leaf++; const y = y0 + dy * n.p.length; at[n.p] = [n.x, y]; nodes[`_${n.p}`] = [n.x, y, n.p.slice(-1), n.p ? marks[n.p] || k : marks[""] || "s"]; n.c.forEach((c) => edges.push([`_${n.p}`, `_${c.p}`, marks[c.p] || "s", dash[c.p] || ""])); };
        place(root);
        const ring = ends.filter((w) => at[w]).map((w) => `<circle cx="${at[w][0]}" cy="${at[w][1]}" r="${r + 3.5}" fill="none" stroke="${P[marks[w] || k][0]}" stroke-width="1.3"/>`).join("");
        return { svg: net(nodes, edges, false, r) + ring, at };
    };
    const F = ["car", "cart", "cat", "do", "dog"];
    const grid = (rows, x, y, cw, hl = {}) => rows.map((r, i) => cells([...r], x, y + i * cw, cw, { h: cw - 6, k: "s", hl: hl[i] || {} })).join("");
    const cen = (x, y, cw, r, c) => [x + c * cw + (cw - 6) / 2, y + r * cw + (cw - 6) / 2];
    return {
        "tri-share": diagram("Words That Begin Alike Share Their Nodes", 312, () => {
            let s = note(20, 30, "stored one by one: 15 letters", "w", "start", 11.4);
            F.forEach((w, i) => { const c = w[0] === "c"; s += cells([...w], 40, 46 + i * 42, 40, { h: 30, k: c ? "a" : "g" }); });
            s += arr(226, 146, 290, 146, "p") + mid(258, 136, "share", "p");
            const t = trie(F, 400, 40, 84, 50, { r: 15, marks: { c: "a", ca: "a", car: "a", cart: "a", cat: "a", d: "g", do: "g", dog: "g" } });
            s += t.svg + note(t.at[""][0] + 22, 34, "root: empty prefix", "", "start", 10) + note(t.at.car[0] - 24, t.at.car[1] - 12, "car", "a", "end") + note(t.at.cart[0] - 24, t.at.cart[1] + 4, "cart", "a", "end") + note(t.at.cat[0] + 24, t.at.cat[1] + 4, "cat", "a") + note(t.at.do[0] + 24, t.at.do[1] + 4, "do", "g") + note(t.at.dog[0] + 24, t.at.dog[1] + 4, "dog", "g");
            return s + note(620, 240, "8 nodes", "w", "start", 11.4);
        }, "A double ring marks the end of a word: without it, car would be invisible inside cart", "a"),

        "tri-node": diagram("A Node Knows Its Next Letters and Whether a Word Ends Here", 270, () => {
            const t = trie(["car", "cat"], 60, 40, 80, 54, { r: 15, marks: { ca: "a" } });
            let s = t.svg + note(t.at.ca[0] + 24, t.at.ca[1] + 4, "node \"ca\"", "a");
            s += panel(220, 12, 230, 196, "HASH MAP", "g") + card(240, 58, 60, 32, "r", "a") + arr(304, 74, 346, 74, "a") + card(350, 58, 80, 32, "node car", "b", 10.6) + card(240, 104, 60, 32, "t", "a") + arr(304, 120, 346, 120, "a") + card(350, 104, 80, 32, "node cat", "b", 10.6) + mid(335, 166, "end = false", "w", 11.4) + mid(335, 192, "2 entries, any alphabet", "g");
            s += panel(466, 12, 240, 196, "ARRAY OF 26 SLOTS", "b");
            const L = "abcdefghijklmnopqrstuvwxyz"; for (let i = 0; i < 26; i++) { const x = 479 + (i % 7) * 31, y = 54 + Math.floor(i / 7) * 25, on = i === 17 || i === 19; s += box(x, y, 27, 21, on ? "a" : "s", 4, on ? 1.8 : 0.9) + mid(x + 13.5, y + 14.5, on ? L[i] : "·", on ? "w" : "", 10.4); }
            return s + mid(586, 172, "r = slot 17, t = slot 19", "a") + mid(586, 192, "fast, but 24 slots stay empty", "b");
        }, "Boolean end marker: \"a word stops here\"  •  Or store the word itself, to know which one"),

        "tri-autocomplete": diagram("Walk to the Prefix, Then Everything Below Is an Answer", 330, () => {
            const t = trie(F, 60, 38, 84, 52, { r: 15, marks: { "": "a", c: "a", ca: "a", car: "g", cart: "g", cat: "g", d: "s", do: "s", dog: "s" } }), A = t.at;
            let s = `<rect x="${A.cart[0] - 34}" y="${A.car[1] - 26}" width="${A.cat[0] - A.cart[0] + 68}" height="${A.cart[1] - A.car[1] + 50}" rx="12" fill="${P.g[1]}" stroke="${P.g[0]}" stroke-dasharray="4 4" stroke-width="1.2"/>` + t.svg;
            s += card2(330, 26, 170, 46, "typed: c, a", "one step per letter", "a") + arr(504, 49, 536, 49, "a") + card2(540, 26, 160, 46, "node \"ca\"", "found in 2 steps", "a");
            s += note(330, 116, "collect the subtree with DFS", "w", "start", 11.4) + pill(330, 130, 80, 30, "car", "g", 12) + pill(424, 130, 80, 30, "cart", "g", 12) + pill(518, 130, 80, 30, "cat", "g", 12);
            return s + note(330, 200, "the branch of do and dog is never visited", "", "start", 10.6);
        }, "The cost depends on the prefix and the answers, not on how many words are stored", "g"),

        "tri-delete": diagram("Remove a Node Only If No Other Word Needs It", 292, () => {
            const side = (x, title, k, m, a, b, ends, d) => { const t = trie(["cart"], x + 80, 64, 60, 38, { r: 13, marks: m, ends, dash: d }), A = t.at; let s = panel(x, 12, 220, 224, title, k) + t.svg; a.forEach(([p, l, c]) => { s += note(A[p][0] + 24, A[p][1] + 4, l, c); }); return s; };
            return side(14, "STORED: car, cart", "b", {}, [["car", "end of car"], ["cart", "end of cart"]], 0, ["car", "cart"]) +
                side(250, "DELETE cart", "a", { cart: "r", car: "g" }, [["cart", "removed", "r"], ["car", "end of car: stays", "g"]], 0, ["car"], { cart: "4 4" }) +
                side(486, "DELETE car INSTEAD", "a", { car: "a", cart: "g" }, [["car", "marker removed", "a"], ["cart", "still needs r", "g"]], 0, ["cart"]);
        }, "On the way back: no children and not the end of a word → cut it off, otherwise stop", "a"),

        "tri-choose": diagram("Hash Set or Trie?", 260, () => {
            let s = card2(240, 12, 240, 46, "What do you ask about the words?", "many words, one dictionary", "p");
            [[60, "whole words only", "is \"cart\" stored?", "Hash set", "simple, O(K) per lookup", "b"], [400, "parts of words", "starts with, wildcard, letter by letter", "Trie", "O(K) for a prefix, stops early", "g"]].forEach(([x, a, b, c, d, k]) => { s += seg(360, 58, x + 130, 84, "s") + card2(x, 84, 260, 46, a, b, "a") + arr(x + 130, 132, x + 130, 152, k) + card2(x, 156, 260, 42, c, d, k); });
            return s;
        }, "Without prefix questions a trie is only more code and more memory", "a"),

        "tri-insert": diagram("Reuse the Path, Then Grow a Branch", 300, () => {
            const t = trie(["cart", "cats"], 80, 40, 90, 46, { r: 14, marks: { "": "a", c: "a", ca: "a", cat: "g", cats: "g" }, dash: { cat: "5 4", cats: "5 4" } });
            let s = t.svg + mid(125, 18, "insert \"cats\"", "w", 11.4);
            [["c", "child exists", "step to it", "a"], ["a", "child exists", "step to it", "a"], ["t", "missing", "create it, step to it", "g"], ["s", "missing", "create it, mark the end", "g"]].forEach(([l, a, b, k], i) => { const y = 22 + i * 52; s += card(280, y, 38, 34, l, k, 12.4) + arr(322, y + 17, 350, y + 17, k) + card(354, y, 130, 34, a, k === "a" ? "b" : "s") + arr(488, y + 17, 516, y + 17, k) + card(520, y, 180, 34, b, k); });
            return s;
        }, "4 letters, 4 steps, but only 2 new nodes", "g"),

        "tri-search-vs-prefix": diagram("Same Walk, Different Last Check", 300, () => {
            const side = (x, title, k, l1, l2, res) => { const t = trie(["cart", "dog"], x + 60, 62, 76, 38, { r: 13, k: "s", marks: { "": "a", c: "a", ca: "a", car: k, cart: "b", dog: "b" } }), [a, b] = t.at.car; return panel(x, 12, 336, 232, title, k) + t.svg + note(a - 20, b + 4, "?", k, "end", 13) + card2(x + 184, 72, 136, 46, l1, l2, "p") + arr(x + 252, 121, x + 252, 141, k) + card(x + 184, 146, 136, 34, res, k); };
            return side(14, "search(\"car\")", "r", "marker at r?", "not set", "false") + side(370, "hasPrefix(\"car\")", "g", "reached r?", "yes, that is enough", "true");
        }, "A path proves that some word begins like this; only the marker proves that a word ends here", "a"),

        "tri-wildcard": diagram("A Dot Tries Every Child, a Letter Tries One", 330, () => {
            const t = trie(["bat", "cold", "cot"], 90, 44, 104, 52, { r: 15, k: "s", marks: { "": "a", b: "r", c: "g", co: "g", cot: "g" } }), A = t.at;
            let s = t.svg + mid(A[""][0], 18, "search \".ot\"", "w", 11.4) + note(A.b[0] - 24, A.b[1] + 4, "no o below", "r", "end", 9.8) + note(A.cot[0] + 26, A.cot[1] + 4, "word ends", "g");
            [[".", "try b and c", "every child, one call each", "a"], ["o", "b: missing, c: found", "the call at b returns false", "b"], ["t", "found below c, o", "end marker is set: true", "g"]].forEach(([l, a, b, k], i) => { const y = 30 + i * 66; s += card(446, y, 38, 44, l, k, 13) + card2(496, y, 206, 44, a, b, k); });
            return s;
        }, "Two dots: up to 26 × 26 branches. K dots: up to 26^K, but never more than all nodes", "a"),

        "tri-board": diagram("Walk the Board and the Trie Together", 300, () => {
            const g = grid(["sea", "tor", "nip"], 40, 50, 60, { 0: { 0: "a", 1: "a", 2: "g" }, 1: { 2: "p" } });
            const [x0, y0] = cen(40, 50, 60, 0, 0);
            let s = g + mid(124, 34, "board", "w", 11.4) + arr(x0 + 12, y0 - 14, x0 + 47, y0 - 14, "a") + arr(x0 + 72, y0 - 14, x0 + 107, y0 - 14, "a") + arr(x0 + 134, y0 + 14, x0 + 134, y0 + 44, "p");
            const t = trie(["sear", "stop", "into", "tot"], 330, 34, 82, 50, { r: 14, k: "s", ends: ["sea", "sear", "stop", "into", "tot"], marks: { "": "a", s: "a", se: "a", sea: "g", sear: "p" } }), A = t.at;
            s += t.svg + note(A.sea[0] - 24, A.sea[1] + 4, "record sea", "g", "end") + note(A.sear[0] - 24, A.sear[1] + 4, "then sear", "p", "end");
            return s;
        }, "One path on the board serves every word with the same beginning; no child, no step", "a"),

        "tri-board-visited": diagram("Without a Mark, \"tot\" Would Use the Same t Twice", 268, () => {
            const cw = 46, side = (x, title, k, rows, hl, a, b, back) => { const gx = x + 46, gy = 56; const [tx, ty] = cen(gx, gy, cw, 1, 0), [ox] = cen(gx, gy, cw, 1, 1); return panel(x, 12, 336, 200, title, k) + grid(rows, gx, gy, cw, hl) + arr(tx + 8, ty - 11, ox - 8, ty - 11, "a") + arr(ox - 8, ty + 11, tx + 8, ty + 11, k, back) + note(x + 204, 96, "t → o → ?", "w", "start", 11.4) + note(x + 204, 120, a, k) + note(x + 204, 138, b, k); };
            return side(14, "NOTHING MARKED", "r", ["sea", "tor", "nip"], { 1: { 0: "r", 1: "a" } }, "finds the old t:", "\"tot\" is wrong", "") + side(370, "CELL REPLACED BY #", "g", ["sea", "#or", "nip"], { 1: { 0: "g", 1: "a" } }, "# is no letter:", "this way is closed", "4 4");
        }, "Mark the cell before the four calls, restore the letter after them", "g"),
    };
})(H));

    /* chapter 14 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    /* pointer label above or below a cell row: x is the cell centre */
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    /* matrix of cells: k(r, c, v) gives the colour */
    const grid = (m, x, y, cw, k, h = 32) => m.map((row, r) => row.map((v, c) => card(x + c * cw, y + r * (h + 6), cw - 6, h, v, k(r, c, v), 12)).join("")).join("");
    return {
        "gr-kinds": diagram("Three Questions Before You Choose an Algorithm", 262, () => {
            const side = (x, title, sub, k, dir, cyc, w) => {
                const N = { 0: [x + 112, 66, 0, cyc ? k : "b"], 1: [x + 52, 114, 1, cyc ? k : "b"], 2: [x + 172, 114, 2, cyc ? k : "b"], 3: [x + 112, 162, 3, "b"] };
                const E = cyc ? [[0, 1, k], [1, 2, k], [2, 0, k], [2, 3]] : [[0, 1], [0, 2], [1, 3], [2, 3]].map((e) => [...e, dir ? k : "s"]);
                return panel(x, 12, 224, 190, title, k) + net(N, E, dir, 15) + (w ? note(x + 72, 84, 4, k, "end", 12) + note(x + 152, 84, 1, k, "start", 12) + note(x + 72, 150, 2, k, "end", 12) + note(x + 152, 150, 7, k, "start", 12) : "") + mid(x + 112, 193, sub, "w", 10.4);
            };
            return side(10, "DIRECTED?", "arrows allow one way only", "a", true) + side(248, "WEIGHTED?", "each edge has a cost", "p", false, false, true) + side(486, "CYCLIC?", "0-1-2 leads back to 0", "r", false, true);
        }, "Direction → order  •  Weights → Dijkstra  •  Cycles → mark what you visit", "a"),

        "gr-store": diagram("One Graph, Two Ways to Store It", 292, () => {
            const N = { 0: [92, 60, 0], 1: [44, 116, 1], 2: [140, 116, 2], 3: [92, 172, 3], 4: [92, 222, 4] };
            const E = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]], L = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]];
            let s = mid(92, 26, "5 nodes, 5 edges", "w", 11) + net(N, E, false, 16);
            s += note(212, 26, "adjacency list", "g", "start", 11);
            L.forEach((v, i) => { const y = 42 + i * 38; s += card(212, y, 32, 28, i, "a") + arr(248, y + 14, 266, y + 14, "s") + v.map((x, j) => card(272 + j * 38, y, 32, 28, x, "g")).join(""); });
            s += note(466, 26, "adjacency matrix", "p", "start", 11);
            for (let r = 0; r < 5; r++) { s += mid(452, 60 + r * 38, r, "a", 11) + mid(483 + r * 44, 238, r, "a", 11); for (let c = 0; c < 5; c++) s += card(464 + c * 44, 42 + r * 38, 38, 28, L[r].includes(c) ? 1 : 0, L[r].includes(c) ? "p" : "s"); }
            return s;
        }, "List: 10 entries, neighbours at once  •  Matrix: 25 cells, one edge check in O(1)", "g"),

        "gr-dfs-bfs": diagram("DFS Goes Deep, BFS Goes Wide", 326, () => {
            const side = (x, title, k, order, sub, extra) => {
                const N = { 0: [x + 168, 66, 0, k], 1: [x + 92, 114, 1, k], 2: [x + 244, 114, 2, k], 3: [x + 168, 162, 3, k], 4: [x + 168, 214, 4, k] };
                const lab = { 0: [30, 4], 1: [-28, 4], 2: [28, 4], 3: [30, 4], 4: [30, 4] };
                return panel(x, 12, 336, 258, title, k) + net(N, [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]], false, 17) + order.map((n, i) => mid(N[n][0] + lab[n][0], N[n][1] + 4, `${extra ? "" : "#"}${extra ? `+${extra[n]}` : i + 1}`, "w", 11.4)).join("") + mid(x + 168, 258, sub, "w", 11);
            };
            return side(14, "DFS: # = POSITION IN THE VISIT", "a", [0, 1, 3, 2, 4], "0, 1, 3, 2, 4: node 2 is found from 3") + side(370, "BFS: + = DISTANCE FROM 0", "b", [0, 1, 2, 3, 4], "0, 1, 2, 3, 4: ring by ring", { 0: 0, 1: 1, 2: 1, 3: 2, 4: 3 });
        }, "Same nodes, same O(N + E) cost: only the order differs. BFS order is distance order", "g"),

        "gr-matrix": diagram("Four Direction Vectors Replace the Adjacency List", 276, () => {
            const cw = 78, h = 48, X = (c) => 52 + c * cw, Y = (r) => 28 + r * (h + 16);
            let s = "";
            for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const near = Math.abs(r - 1) + Math.abs(c - 1); s += card(X(c), Y(r), 58, h, `${r},${c}`, near === 0 ? "a" : near === 1 ? "g" : "s"); }
            s += arr(X(1) + 29, Y(1) - 1, X(1) + 29, Y(0) + h + 3, "a") + arr(X(1) + 29, Y(1) + h + 1, X(1) + 29, Y(2) - 3, "a") + arr(X(1) - 1, Y(1) + 24, X(0) + 61, Y(1) + 24, "a") + arr(X(1) + 59, Y(1) + 24, X(2) - 3, Y(1) + 24, "a");
            [["up", "(-1, 0)", "(1-1, 1) = (0, 1)"], ["down", "(+1, 0)", "(1+1, 1) = (2, 1)"], ["left", "(0, -1)", "(1, 1-1) = (1, 0)"], ["right", "(0, +1)", "(1, 1+1) = (1, 2)"]].forEach(([d, v, e], i) => { const y = 28 + i * 46; s += note(320, y + 21, d, "w", "start", 11.4) + card(376, y, 86, 34, v, "a") + arr(466, y + 17, 488, y + 17, "s") + card(494, y, 200, 34, e, "g"); });
            return s;
        }, "From corner (0, 0), up and left leave the matrix: check the bounds first", "a"),

        "gr-choose": diagram("The Question Picks the Algorithm", 300, () => {
            const rows = [["Explore, copy, count, colour", "DFS", "islands, bipartite", "b"], ["Fewest steps, even spreading", "BFS by levels", "infection, words", "a"], ["An order with \"before\" rules", "Topological sort", "prerequisites", "p"], ["Cheapest route, weights ≥ 0", "Dijkstra", "shortest path", "g"], ["Groups that keep merging", "Union-Find", "communities, dots", "r"]];
            return rows.map(([q, a, e, k], i) => { const y = 14 + i * 47; return card(22, y, 262, 36, q, "s", 11.4).replace(C.muted, C.text) + arr(290, y + 18, 330, y + 18, k) + card(336, y, 170, 36, a, k, 12) + note(526, y + 22, e, k, "start", 10.8); }).join("");
        }, "First say what the nodes and the edges are, then read what the question wants"),

        "gr-social": diagram("Contact Suggestions Are the Second BFS Ring", 264, () => {
            const N = { a: [120, 112, "Ada", "a"], b: [300, 62, "Ben", "b"], c: [300, 162, "Cleo", "b"], d: [480, 62, "Dev", "g"], e: [480, 162, "Eli", "g"] };
            let s = net(N, [["a", "b"], ["a", "c"], ["b", "d"], ["c", "d"], ["c", "e"]], false, 26);
            s += mid(120, 26, "you", "a", 11) + mid(300, 26, "ring 1: contacts", "b", 11) + mid(480, 26, "ring 2: suggestions", "g", 11);
            return s + note(520, 58, "2 shared contacts", "w") + note(520, 74, "suggest first", "g") + note(520, 158, "1 shared contact", "w") + note(520, 174, "suggest later", "");
        }, "Two BFS levels are enough: ring 2 minus the people you already know", "g"),

        "gr-clone-map": diagram("The Map Turns \"Clone It\" into \"Clone It Once\"", 290, () => {
            const side = (x, k) => ({ 1: [x, 66, 1, k], 2: [x + 90, 66, 2, k], 3: [x, 160, 3, k], 4: [x + 90, 160, 4, k] });
            const O = side(52, "b"); O[4][3] = "a";
            const D = side(566, "g"); D[3][3] = "s"; D[4][3] = "a";
            let s = mid(97, 28, "original", "b", 11) + net(O, [[1, 2], [1, 3], [2, 4, "a"], [3, 4, "a"]]);
            s += mid(611, 28, "copy so far", "g", 11) + net(D, [[1, 2, "g"], [2, 4, "g"], [3, 4, "s", "4 4"]]);
            s += mid(354, 28, "copying node 4: look up its neighbours", "a", 11);
            s += panel(222, 42, 264, 78, "neighbour 2: in the map", "g") + mid(354, 96, "return the clone that exists", "w", 11);
            s += panel(222, 132, 264, 78, "neighbour 3: not in the map", "a") + mid(354, 186, "create a clone, store it, go on", "w", 11);
            return s + mid(354, 232, "map: 1 → 1'   2 → 2'   4 → 4'", "p", 11.4);
        }, "Store the clone before visiting its neighbours, or a cycle never ends", "a"),

        "gr-islands": diagram("Each New Start Is a New Island", 272, () => {
            const m = [[1, 1, 0, 0], [0, 1, 0, 1], [0, 0, 0, 1], [1, 0, 0, 1]], col = { "0,0": "a", "0,1": "a", "1,1": "a", "1,3": "g", "2,3": "g", "3,3": "g", "3,0": "p" };
            let s = ""; [0, 1, 2, 3].forEach((i) => { s += mid(at(60, i, 62), 28, i) + mid(42, 58 + i * 44, i); });
            s += grid(m, 60, 36, 62, (r, c) => col[`${r},${c}`] || "s", 38);
            [["a", "start at (0, 0)", "marks (0,1) and (1,1)", 1], ["g", "start at (1, 3)", "marks (2,3) and (3,3)", 2], ["p", "start at (3, 0)", "no land beside it", 3]].forEach(([k, a, b, n], i) => { s += card2(350, 38 + i * 58, 210, 46, a, b, k) + arr(566, 61 + i * 58, 600, 61 + i * 58, k) + card(606, 41 + i * 58, 94, 40, `count = ${n}`, k); });
            return s;
        }, "The scan meets 7 land cells, but only 3 of them are still unmarked", "g"),

        "gr-infection": diagram("All Sources Start in Level 0", 236, () => {
            const t = [[0, 1, 2, ""], ["", 2, "", 1], [4, 3, "", 0]], k = (r, c, v) => (v === "" ? "s" : v === 0 ? "r" : v < 3 ? "a" : "p");
            let s = note(40, 28, "second in which each cell is infected", "w", "start", 11) + grid(t, 40, 40, 76, k, 40);
            [["level 0", "(0,0) (2,3)", "r"], ["level 1", "(0,1) (1,3)", "a"], ["level 2", "(0,2) (1,1)", "a"], ["level 3", "(2,1)", "p"], ["level 4", "(2,0)", "p"]].forEach(([a, b, c], i) => { s += note(396, 36 + i * 34, a, c, "start", 11.4) + card(470, 18 + i * 34, 170, 27, b, c); });
            return s;
        }, "One level = one second. The last level that infects a cell is the answer: 4", "g"),

        "gr-bipartite": diagram("An Even Cycle Works, an Odd Cycle Breaks", 284, () => {
            const ring = (x, n, cols) => { const N = {}; for (let i = 0; i < n; i++) N[i] = [x + 78 * Math.sin((2 * Math.PI * i) / n), 122 - 58 * Math.cos((2 * Math.PI * i) / n), i, cols[i]]; return N; };
            const side = (x, title, k) => panel(x, 12, 336, 216, title, k);
            const A = ring(182, 4, ["b", "a", "b", "a"]), B = ring(538, 5, ["b", "a", "b", "a", "r"]);
            return side(14, "4 NODES IN A RING", "g") + net(A, [[0, 1], [1, 2], [2, 3], [3, 0, "g"]]) + mid(182, 217, "3 is orange, 0 is blue: fits", "g", 11) +
                side(370, "5 NODES IN A RING", "r") + net(B, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0, "r"]]) + mid(538, 218, "4 must be blue, but 0 is blue", "r", 11);
        }, "Every colour after the first is forced, so one conflict means: not bipartite", "a"),

        "gr-increasing": diagram("Every Cell Knows Its Best Path, So Nobody Asks Twice", 272, () => {
            const m = [[9, 8, 2], [1, 5, 3], [6, 7, 4]], L = [[1, 2, 5], [4, 3, 4], [2, 1, 2]], on = ["0,2", "1,2", "1,1", "0,1", "0,0"], k = (r, c) => (on.includes(`${r},${c}`) ? "a" : "s");
            const G = (M, x) => M.map((row, r) => row.map((v, c) => card(x + c * 84, 42 + r * 62, 52, 40, v, k(r, c), 13)).join("")).join("");
            const X = (c) => 60 + c * 84 + 26, Y = (r) => 42 + r * 62 + 20;
            let s = mid(170, 26, "values", "w", 11) + G(m, 60) + mid(530, 26, "longest path that starts here", "w", 11) + G(L, 420);
            s += arr(X(2), Y(0) + 21, X(2), Y(1) - 24, "a") + arr(X(2) - 27, Y(1), X(1) + 30, Y(1), "a") + arr(X(1), Y(1) - 21, X(1), Y(0) + 24, "a") + arr(X(1) - 27, Y(0), X(0) + 30, Y(0), "a");
            return s + arr(326, 124, 396, 124, "p") + mid(361, 114, "DFS", "p", 11);
        }, "Start at 2: 2 → 3 → 5 → 8 → 9. Its length is 1 + 4, the best of its larger neighbours", "g"),

        "gr-words": diagram("The Dictionary Is a Graph and BFS Reaches dog in Ring 3", 296, () => {
            const N = { cat: [80, 126, "cat", "a"], cut: [240, 66, "cut", "b"], cot: [240, 126, "cot", "g"], hat: [240, 186, "hat", "b"], cog: [410, 96, "cog", "g"], dot: [410, 176, "dot", "b"], dog: [580, 126, "dog", "g"] };
            let s = net(N, [["cat", "cut"], ["cat", "cot", "g"], ["cat", "hat"], ["cut", "cot"], ["cot", "cog", "g"], ["cot", "dot"], ["cog", "dog", "g"], ["dot", "dog"]], false, 23);
            [["ring 0", 80], ["ring 1", 240], ["ring 2", 410], ["ring 3", 580]].forEach(([t, x], i) => { s += mid(x, 28, t, "w", 11) + mid(x, 232, i ? `${i + 1} words` : "1 word", i === 3 ? "g" : "", 11); });
            return s;
        }, "The ring number counts changes, the answer counts words: 3 + 1 = 4", "g"),

        "gr-bidirectional": diagram("Two Small Searches Instead of One Large One", 296, () => {
            const fan = (x, y0, h, dir, depth, k) => { let s = "", prev = [[x, y0]]; for (let d = 1; d <= depth; d++) { const cur = [], n = 2 ** d; for (let i = 0; i < n; i++) cur.push([x + dir * d * 54, y0 - h / 2 + (h / n) * (i + 0.5)]); cur.forEach(([a, b], i) => { const p = prev[i >> 1]; s += seg(p[0], p[1], a, b, "s", "", 1.2); }); prev = cur; s += "@" + JSON.stringify(cur) + "@"; } return s.replace(/@([^@]*)@/g, (m, j) => JSON.parse(j).map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4.5" fill="${P[k][0]}"/>`).join("")); };
            const dot = (x, y, t, k) => `<circle cx="${x}" cy="${y}" r="8" fill="${P[k][0]}"/>` + mid(x, y + 24, t, k, 10.4);
            return panel(14, 12, 336, 222, "ONE SEARCH, 4 LEVELS", "r") + fan(50, 126, 150, 1, 4, "a") + dot(50, 126, "start", "a") + dot(308, 126, "end", "b") + mid(182, 224, "2 + 4 + 8 + 16 = 30 nodes", "r", 11) +
                panel(370, 12, 336, 222, "TWO SEARCHES, 2 LEVELS EACH", "g") + fan(410, 126, 110, 1, 2, "a") + fan(666, 126, 110, -1, 2, "b") + dot(410, 126, "start", "a") + dot(666, 126, "end", "b") + mid(538, 60, "they meet here", "g", 11) + mid(538, 224, "2 × (2 + 4) = 12 nodes", "g", 11);
        }, "Each ring is larger than the one before: half the depth saves most of the work", "g"),

        "gr-union-size": diagram("Attach the Small Group and Few People Move Down", 292, () => {
            const side = (x, title, k, bUnder) => {
                const N = bUnder ? { 0: [x + 130, 74, 0, "a"], 1: [x + 40, 136, 1], 2: [x + 100, 136, 2], 3: [x + 160, 136, 3], 4: [x + 240, 136, 4, k], 5: [x + 240, 198, 5, k] } : { 4: [x + 200, 74, 4, "a"], 5: [x + 280, 136, 5], 0: [x + 120, 136, 0, k], 1: [x + 50, 198, 1, k], 2: [x + 120, 198, 2, k], 3: [x + 190, 198, 3, k] };
                return panel(x, 12, 336, 222, title, k) + net(N, bUnder ? [[1, 0], [2, 0], [3, 0], [4, 0, k], [5, 4, k]] : [[5, 4], [0, 4, k], [1, 0, k], [2, 0, k], [3, 0, k]], true, 16);
            };
            return side(14, "SMALL {4, 5} UNDER LARGE", "g", true) + side(370, "LARGE {0, 1, 2, 3} UNDER SMALL", "r", false);
        }, "Coloured people are one step further away: 2 of them on the left, 4 on the right", "g"),

        "gr-path-compression": diagram("One find(3) Flattens the Whole Chain", 252, () => {
            let s = note(24, 30, "before", "w", "start", 11.4) + net({ 3: [70, 74, 3, "a"], 2: [180, 74, 2], 1: [290, 74, 1], 0: [400, 74, 0, "g"] }, [[3, 2], [2, 1], [1, 0]], true, 18);
            s += curve("M 400 98 C 400 134, 290 134, 290 100", "g", "5 4") + curve("M 290 98 C 290 134, 180 134, 180 100", "g", "5 4") + curve("M 180 98 C 180 134, 70 134, 70 100", "g", "5 4") + mid(235, 148, "each call returns \"the root is 0\"", "g", 11) + mid(235, 172, "and writes it into parent[x]", "", 10.6);
            s += seg(478, 24, 478, 190, "s", "4 5") + note(506, 30, "after", "w", "start", 11.4) + net({ 0: [600, 66, 0, "g"], 1: [530, 150, 1, "g"], 2: [600, 150, 2, "g"], 3: [670, 150, 3, "g"] }, [[1, 0, "g"], [2, 0, "g"], [3, 0, "g"]], true, 18);
            return s;
        }, "The first find walks 3 steps, every later find for these people takes one", "g"),

        "gr-kahn": diagram("Take What Is Free, and New Courses Become Free", 330, () => {
            const E = [[0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5]];
            const rows = [[0, 0, 2, 1, 1, 2], ["✓", "✓", 0, 1, 1, 2], ["✓", "✓", "✓", 0, 0, 2], ["✓", "✓", "✓", "✓", "✓", 0]];
            const N = { 0: [80, 42, 0, "g"], 1: [80, 116, 1, "g"], 2: [190, 79, 2, "b"], 3: [300, 42, 3, "b"], 4: [300, 116, 4, "b"], 5: [410, 79, 5, "b"] };
            let s = net(N, E, true, 17);
            s += note(470, 46, "in-degree =", "w", "start", 11.4) + note(470, 64, "arrows that come in", "", "start", 10.6) + note(470, 92, "course 2 has 2", "w", "start", 11) + note(470, 116, "courses 0 and 1 have 0", "g", "start", 11);
            const w = ["take 0 and 1", "2 is free now", "3 and 4 are free", "5 is free, done"];
            rows.forEach((v, i) => { const y = 150 + i * 33, hl = {}; v.forEach((x, j) => { hl[j] = x === "✓" ? "s" : x === 0 ? "g" : "b"; }); s += note(24, y + 18, i ? `after step ${i}` : "at the start", "", "start", 10.4) + cells(v, 124, y, 62, { hl, h: 27 }) + note(512, y + 18, w[i], "g", "start", 11); });
            return s;
        }, "If nothing has in-degree 0 but courses remain, they wait for each other in a cycle", "a"),

        "gr-dijkstra": diagram("The Nearest Open Node Is Always Final", 296, () => {
            const N = { 0: [44, 128, 0, "a"], 1: [140, 62, 1], 2: [140, 194, 2], 3: [250, 62, 3], 4: [250, 194, 4], 5: [44, 218, 5, "s"] };
            let s = net(N, [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]], false, 17);
            [[78, 86, 7], [78, 178, 2], [152, 132, 3], [195, 54, 1], [195, 212, 8], [262, 132, 2]].forEach(([x, y, t]) => { s += mid(x, y, t, "p", 12); });
            const I = "∞", rows = [["0", [0, 7, 2, I, I, I]], ["2", [0, 5, 2, I, 10, I]], ["1", [0, 5, 2, 6, 10, I]], ["3", [0, 5, 2, 6, 8, I]], ["4", [0, 5, 2, 6, 8, I]]], done = [0, 2, 1, 3, 4];
            s += note(312, 26, "finish", "w", "start", 11); [0, 1, 2, 3, 4, 5].forEach((i) => { s += mid(at(376, i, 56), 26, i); });
            rows.forEach(([n, v], r) => { const y = 36 + r * 41, hl = {}; v.forEach((x, i) => { const ch = r ? rows[r - 1][1][i] !== x : x !== I && i > 0; hl[i] = done.slice(0, r + 1).includes(i) ? "g" : ch ? "a" : x === I ? "s" : "b"; }); s += note(318, y + 21, `node ${n}`, "g", "start", 11) + cells(v, 376, y, 56, { hl, h: 33 }); });
            return s;
        }, "Green is final, amber has just improved  •  Node 5 stays at ∞ and becomes -1", "g"),

        "gr-kruskal": diagram("Cheapest First, but Never Inside One Group", 296, () => {
            const X = (x) => 24 + x * 40, Y = (y) => 246 - y * 36, pts = { A: [1, 1], B: [2, 3], C: [4, 2], D: [8, 3], E: [5, 6] }, N = {};
            Object.entries(pts).forEach(([k, [x, y]]) => { N[k] = [X(x), Y(y), k, "b"]; });
            let s = net(N, [["A", "B", "g"], ["B", "C", "g"], ["A", "C", "r", "5 4"], ["C", "D", "g"], ["C", "E", "g"]], false, 15);
            s += mid(66, 170, 3, "g", 12) + mid(146, 144, 3, "g", 12) + mid(136, 210, 4, "r", 12) + mid(262, 174, 5, "g", 12) + mid(192, 110, 5, "g", 12);
            [["A-B", 3, "buy", "{A B}", "g"], ["B-C", 3, "buy", "{A B C}", "g"], ["A-C", 4, "skip", "same group: a cycle", "r"], ["C-D", 5, "buy", "{A B C D}", "g"], ["C-E", 5, "buy", "4 edges: done", "g"]].forEach(([e, c, w, t, k], i) => { const y = 20 + i * 44; s += card(392, y, 54, 32, e, k) + mid(466, y + 21, c, "w", 12) + card(486, y, 54, 32, w, k) + note(554, y + 21, t, k, "start", 10.8); });
            return s;
        }, "3 + 3 + 5 + 5 = 16. Five points need exactly four edges", "g"),
    };
})(H));

    /* chapter 15 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    /* rectangular tree node, centred on x; edge between two nodes */
    const nd = (x, y, w, t, k = "b", h = 28) => card(x - w / 2, y, w, h, t, k, 11.2);
    const ed = (x1, y1, x2, y2, k = "s", dash = "") => seg(x1, y1, x2, y2, k, dash, 1.6);
    /* chess board: q[r] = column of the queen, bad = rows without a safe square */
    const board = (x, y, s, q, k, bad = -1) => { let o = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const on = q[r] === c, no = r === bad; o += box(x + c * s, y + r * s, s - 3, s - 3, on ? k : no ? "r" : "s", 4, on ? 2 : 1) + (on ? txt(x + c * s + (s - 3) / 2, y + r * s + s / 2 + 3, "Q", C.text, 13) : no ? mid(x + c * s + (s - 3) / 2, y + r * s + s / 2 + 3, "×", "r", 13) : ""); } return o; };
    return {
        "bt-maze": diagram("Going Back Means Returning to the Last Junction", 296, () => {
            let s = ed(330, 44, 160, 92, "r") + ed(330, 44, 330, 92, "g") + ed(330, 44, 500, 92, "s", "4 4") + ed(160, 122, 80, 172, "r") + ed(160, 122, 240, 172, "r");
            s += nd(330, 16, 110, "entrance", "a") + nd(160, 94, 110, "room 2", "r") + nd(330, 94, 90, "exit", "g") + nd(500, 94, 110, "not opened", "s") + nd(80, 174, 100, "dead end", "r") + nd(240, 174, 100, "dead end", "r");
            s += note(212, 62, "red", "r", "end", 11) + note(342, 74, "blue", "g", "start", 11) + note(448, 62, "green", "", "start", 11) + note(104, 144, "D", "r", "end", 11) + note(218, 144, "E", "r", "start", 11);
            s += note(586, 36, "order of steps", "w", "start", 11); ["1. red, D: wall", "2. back, E: wall", "3. back, back", "4. blue: exit"].forEach((t, i) => { s += note(586, 60 + i * 24, t, i === 3 ? "g" : "", "start", 10.6); });
            return s + mid(330, 226, "after a dead end: go up one level and take the next door", "", 10.8);
        }, "Node = situation  •  Edge = decision  •  Leaf = solution or dead end", "a"),

        "bt-template": diagram("Choose, Explore, Undo", 236, () => {
            let s = card2(24, 72, 130, 50, "state [a]", "before", "b") + card2(294, 72, 130, 50, "state [a, b]", "one letter more", "a") + card2(564, 72, 130, 50, "state [a]", "as it was before", "g");
            s += arr(158, 97, 288, 97, "a") + mid(223, 86, "choose: push b", "a", 11) + arr(428, 97, 558, 97, "g") + mid(493, 86, "undo: pop", "g", 11);
            s += curve("M 340 68 C 326 20, 392 20, 380 66", "p") + mid(360, 24, "explore: call, return", "p", 11);
            s += mid(359, 154, "The call may push a hundred letters. When it returns, all of them are gone again.", "", 10.8);
            return s;
        }, "Same state before the choice and after the undo: the next option starts clean", "g"),

        "bt-shapes": diagram("Which Choices Does a Node Have?", 270, () => {
            const side = (x, title, k, sub, node, kids, l1, l2) => panel(x, 12, 224, 198, title, k) + kids.map(([t, c, d], i) => { const X = x + 112 + (i - (kids.length - 1) / 2) * 72; return ed(x + 112, 88, X, 112, c === "s" ? "s" : k, d) + nd(X, 114, 62, t, c); }).join("") + nd(x + 112, 58, 74, node, "a") + mid(x + 112, 166, l1, "w", 10.6) + mid(x + 112, 184, l2, "", 10.2) + sub;
            return side(10, "PERMUTATION", "b", "", "[2]", [["[2,1]", "b"], ["[2,3]", "b"]], "any number not used yet", "order counts") +
                side(248, "SUBSET", "g", "", "[1]", [["[1,2]", "g"], ["[1]", "g"]], "take 2, or leave it", "one question per level") +
                side(486, "COMBINATION", "p", "", "[2]", [["[2,1]", "s", "4 4"], ["[2,2]", "p"], ["[2,3]", "p"]], "from the start index on", "never back to 1");
        }, "Name the family first: it tells you the loop and the state", "a"),

        "bt-growth": diagram("Why Backtracking Is for Small Inputs", 252, () => {
            const X = [40, 130, 330, 530], rows = [["5", "32", "120"], ["10", "1,024", "about 3.6 million"], ["15", "32,768", "about 1.3 × 10^12"], ["20", "about 1 million", "about 2.4 × 10^18"]];
            let s = mid(70, 28, "N", "w", 12) + mid(236, 28, "subsets: 2^N", "g", 12) + mid(486, 28, "permutations: N!", "r", 12);
            rows.forEach(([n, a, b], i) => { const y = 40 + i * 39; s += card(44, y, 52, 31, n, "a", 12) + card(136, y, 200, 31, a, "g") + card(366, y, 240, 31, b, i > 1 ? "r" : i ? "a" : "g") + (i > 1 ? note(620, y + 20, "hopeless", "r", "start", 11) : i ? note(620, y + 20, "fine", "", "start", 11) : note(620, y + 20, "instant", "g", "start", 11)); });
            return s;
        }, "All subsets: N up to about 20  •  All permutations: N up to about 10", "a"),

        "bt-prune": diagram("One Check Near the Root Removes a Whole Subtree", 280, () => {
            let s = ""; const cut = (a) => a === 0, cut2 = (a, b) => a === 1 && b === 2, X3 = (a, b, c) => 42 + (a * 9 + b * 3 + c) * 20 + a * 16 + b * 4, X2 = (a, b) => X3(a, b, 1), X1 = (a) => X2(a, 1), R = X1(1);
            const dot = (x, y, k, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k === "s" ? C.bg : P[k][0]}" stroke="${P[k][0]}" stroke-width="1.6"/>`;
            for (let a = 0; a < 3; a++) { s += ed(R, 30, X1(a), 84, cut(a) ? "r" : "b", cut(a) ? "5 4" : ""); for (let b = 0; b < 3; b++) { const d = cut(a), e = cut2(a, b); s += ed(X1(a), 84, X2(a, b), 138, d ? "s" : e ? "r" : "b", d || e ? "5 4" : ""); for (let c = 0; c < 3; c++) s += ed(X2(a, b), 138, X3(a, b, c), 188, d || e ? "s" : "b", d || e ? "3 4" : ""); } }
            for (let a = 0; a < 3; a++) { s += dot(X1(a), 84, cut(a) ? "r" : "b"); for (let b = 0; b < 3; b++) { const d = cut(a), e = cut2(a, b); s += dot(X2(a, b), 138, d ? "s" : e ? "r" : "b", 6); for (let c = 0; c < 3; c++) s += dot(X3(a, b, c), 188, d || e ? "s" : "g", 5); } }
            s += dot(R, 30, "a", 8) + note(X1(0) - 14, 76, "cut here", "r", "end", 11) + mid(X1(0), 218, "9 leaves gone", "r", 11) + mid(X2(1, 2), 218, "3 gone", "r", 11) + mid(X1(2), 218, "still searched", "g", 11);
            return s;
        }, "27 leaves without checks, 15 with two checks: test before you go down, not at the leaf", "g"),

        "bt-game": diagram("A Game Program Tries a Move and Takes It Back", 278, () => {
            let s = ed(246, 48, 126, 90, "g") + ed(246, 48, 390, 90, "r") + ed(126, 122, 72, 166, "g") + ed(126, 122, 180, 166, "g") + ed(390, 122, 336, 166, "r") + ed(390, 122, 444, 166, "s", "4 4");
            s += nd(246, 18, 130, "my position", "a") + nd(126, 92, 100, "move A", "g") + nd(390, 92, 100, "move B", "r") + nd(72, 168, 96, "equal", "g") + nd(180, 168, 96, "pawn won", "g") + nd(336, 168, 96, "queen lost", "r") + nd(444, 168, 96, "not checked", "s");
            s += note(526, 38, "level 1: my move", "w", "start", 11) + note(526, 58, "level 2: the best answer", "w", "start", 11) + note(526, 98, "A first: equal at worst", "g", "start", 10.6) + note(526, 118, "B: loses the queen", "r", "start", 10.6) + note(526, 158, "keep A", "g", "start", 12);
            return s + mid(258, 218, "one board: make the move, look deeper, take it back", "", 10.8);
        }, "One bad answer proves that B is worse than A: its other answers are pruned", "a"),

        "bt-permutations": diagram("Each Level Fills One Place", 286, () => {
            let s = ""; const V = [1, 2, 3], hot = (p) => ["1", "12", "123", "13", "132"].includes(p.join(""));
            const X1 = (i) => 132 + i * 220, X2 = (i, j) => X1(i) + (j ? 52 : -52);
            V.forEach((a, i) => { const o = V.filter((x) => x !== a); s += ed(352, 44, X1(i), 76, hot([a]) ? "a" : "s"); o.forEach((b, j) => { const c = o[1 - j]; s += ed(X1(i), 104, X2(i, j), 136, hot([a, b]) ? "a" : "s") + ed(X2(i, j), 164, X2(i, j), 194, hot([a, b, c]) ? "a" : "s"); s += nd(X2(i, j), 136, 66, `[${a}, ${b}]`, hot([a, b]) ? "a" : "b") + nd(X2(i, j), 194, 90, `[${a}, ${b}, ${c}]`, "g"); }); s += nd(X1(i), 76, 56, `[${a}]`, hot([a]) ? "a" : "b"); });
            s += nd(352, 16, 56, "[]", "a") + note(690, 34, "3 options", "", "end") + note(690, 124, "2 options", "", "end") + note(690, 184, "1 option", "", "end");
            return s;
        }, "Amber: [1, 2, 3] is done, go back to [1], and 3 is the option not tried yet", "a"),

        "bt-subsets": diagram("Two Answers for Each Number Give 2^N Leaves", 292, () => {
            const Y = [16, 74, 132, 190], num = [3, 6, 8], X = (l, i) => 96 + (596 / 2 ** l) * (i + 0.5); let e = "", s = "";
            const path = [0, 0, 1, 2], name = (l, i) => { const v = []; for (let k = 0; k < l; k++) if (!((i >> (l - 1 - k)) & 1)) v.push(num[k]); return v.length ? `[${v.join(",")}]` : "[]"; };
            for (let l = 0; l < 4; l++) { for (let i = 0; i < 2 ** l; i++) { const on = path[l] === i; s += nd(X(l, i), Y[l], l === 3 ? 66 : 60, name(l, i), on ? "a" : l === 3 ? "g" : "b"); if (l < 3) [0, 1].forEach((d) => { e += ed(X(l, i), Y[l] + 28, X(l + 1, 2 * i + d), Y[l + 1], on && path[l + 1] === 2 * i + d ? "a" : "s"); }); } }
            [0, 1, 2].forEach((l) => { s += note(16, Y[l] + 48, `i = ${l}`, "w", "start", 11) + note(16, Y[l] + 63, `is ${num[l]} in?`, "p", "start", 10.6); });
            return e + s + mid(394, 238, "left branch: take it  •  right branch: leave it", "", 10.8);
        }, "The amber path answers in, out, in: the subset [3, 8]", "a"),

        "bt-queens": diagram("When a Row Has No Safe Square, an Earlier Queen Must Move", 270, () => {
            const b = (x, q, k, bad, t, u) => board(x, 40, 38, q, k, bad) + mid(x + 74, 28, t, k, 11) + mid(x + 74, 208, u, bad >= 0 ? "r" : "g", 10.8);
            return b(36, [0, 2], "a", 2, "columns 0, 2", "row 2 is blocked") + arr(200, 114, 276, 114, "b") + mid(238, 98, "move the", "b") + mid(238, 134, "queen of row 1", "b") +
                b(292, [0, 3, 1], "a", 3, "columns 0, 3, 1", "row 3 is blocked") + arr(456, 114, 532, 114, "b") + mid(494, 98, "move the", "b") + mid(494, 134, "queen of row 0", "b") + b(548, [1, 3, 0, 2], "g", -1, "columns 1, 3, 0, 2", "all four are safe");
        }, "One queen per row: the tree has at most n options per level, and most are cut at once", "g"),

        "bt-diagonals": diagram("Two Numbers Name the Two Diagonals of a Square", 296, () => {
            const g = (x, title, f, v, k) => { let s = panel(x, 12, 336, 226, title, k); for (let r = 0; r < 4; r++) { s += mid(x + 44, 83 + r * 40, r) + mid(x + 87 + r * 58, 60, r); for (let c = 0; c < 4; c++) s += card(x + 62 + c * 58, 66 + r * 40, 50, 32, f(r, c), r === 2 && c === 1 ? "a" : f(r, c) === v ? k : "s", 12); } return s; };
            return g(14, "DIAGONAL: r - c", (r, c) => r - c, 1, "b") + g(370, "ANTI-DIAGONAL: r + c", (r, c) => r + c, 3, "p");
        }, "Queen on (2, 1): column 1, diagonal 1, anti-diagonal 3. Three set entries describe her", "a"),

        "bt-combinations": diagram("The Start Index Cuts Off Every Repeated Spelling", 322, () => {
            let s = ed(350, 60, 150, 92) + ed(350, 60, 410, 92) + ed(350, 60, 620, 92, "g") + ed(150, 136, 56, 172) + ed(150, 136, 150, 172, "g") + ed(150, 136, 244, 172, "r") + ed(410, 136, 342, 172, "s", "4 4") + ed(410, 136, 440, 172, "r") + ed(410, 136, 538, 172, "r");
            const n = (x, y, a, b, k, w = 86) => card2(x - w / 2, y, w, 44, a, b, k);
            s += n(350, 16, "[ ]", "missing 5", "a") + n(150, 92, "[2]", "missing 3", "b") + n(410, 92, "[3]", "missing 2", "b") + n(620, 92, "[5]", "missing 0", "g");
            s += n(56, 172, "[2, 2]", "missing 1", "r") + n(150, 172, "[2, 3]", "missing 0", "g") + n(244, 172, "[2, 5]", "missing -2", "r") + n(342, 172, "[3, 2]", "never built", "s") + n(440, 172, "[3, 3]", "missing -1", "r") + n(538, 172, "[3, 5]", "missing -3", "r");
            s += mid(56, 234, "2 is too large", "", 9.8) + mid(150, 234, "saved", "g", 10.6) + mid(342, 234, "2 is before start", "", 9.8) + mid(620, 154, "saved", "g", 10.6);
            return s + mid(360, 260, "start index:  after 2 → 2, 3, 5  •  after 3 → 3, 5  •  after 5 → 5", "p", 10.8);
        }, "Choose from the current number on, never back: one spelling for each combination", "g"),

        "bt-keypad": diagram("One Level for Each Digit", 256, () => {
            let s = ""; const A = "ghi", B = "pqrs", X1 = (i) => 204 + i * 200, X2 = (i, j) => X1(i) + (j - 1.5) * 48;
            [...A].forEach((a, i) => { s += ed(404, 44, X1(i), 84, i === 1 ? "a" : "s"); [...B].forEach((b, j) => { const on = i === 1 && j === 2; s += ed(X1(i), 112, X2(i, j), 156, on ? "a" : "s") + nd(X2(i, j), 156, 40, a + b, on ? "a" : "g"); }); s += nd(X1(i), 84, 44, a, i === 1 ? "a" : "b"); });
            s += nd(404, 16, 44, "\"\"", "a") + note(20, 64, "digit 4", "w", "start", 11.4) + note(20, 80, "g h i", "p", "start", 11) + note(20, 134, "digit 7", "w", "start", 11.4) + note(20, 150, "p q r s", "p", "start", 11);
            return s;
        }, "3 × 4 = 12 leaves. The amber path: h for 4, r for 7, gives \"hr\"", "a"),
    };
})(H));

    /* chapter 16 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    /* 2D table: rows of values, cell size cw x ch, colour from hl["r,c"], row and column labels */
    const grid = (rows, x, y, cw, ch, { hl = {}, k = "b", rl = [], cl = [] } = {}) =>
        rows.map((row, r) => row.map((v, c) => card(x + c * cw, y + r * ch, cw - 5, ch - 5, v, hl[`${r},${c}`] || k, 11.4)).join("") + (rl[r] !== undefined ? note(x - 10, y + r * ch + ch / 2 + 1, rl[r], "", "end", 10) : "")).join("") +
        cl.map((v, c) => mid(x + c * cw + (cw - 5) / 2, y - 8, v, "", 10)).join("");
    return {
        "dp-overlap": diagram("Two Branches Ask for the Same Subproblem", 300, () => {
            let s = net({ a: [300, 34, "f(5)", "b"], b: [190, 92, "f(4)", "b"], c: [430, 92, "f(3)", "r"], d: [110, 154, "f(3)", "a"], e: [270, 154, "f(2)", "g"], f: [380, 154, "f(2)", "s"], g: [480, 154, "f(1)", "s"], h: [60, 216, "f(2)", "g"], i: [160, 216, "f(1)", "g"] },
                [["a", "b"], ["a", "c"], ["b", "d"], ["b", "e"], ["c", "f", "s", "4 4"], ["c", "g", "s", "4 4"], ["d", "h"], ["d", "i"]], false, 21);
            s += note(462, 88, "same call again: solved before,", "r", "start", 10.4) + note(462, 103, "take it from the memory", "r", "start", 10.4);
            s += note(142, 150, "solved here", "a", "start", 10.4) + note(142, 164, "and stored", "a", "start", 10.4);
            return s + note(512, 158, "this subtree is skipped", "", "start", 10.4);
        }, "Plain recursion repeats whole subtrees. DP solves each subproblem at most once", "a"),

        "dp-directions": diagram("Same Table, Two Directions", 292, () => {
            const v = ["f(1)", "f(2)", "f(3)", "f(4)", "f(5)"];
            let s = note(20, 44, "Top-down", "w", "start", 12.4) + note(20, 62, "recursion + memo", "", "start", 10) + cells(v, 210, 36, 98, { k: "b", hl: { 0: "g", 1: "g", 4: "a" } });
            s += arr(at(210, 4, 98), 26, at(210, 1, 98) + 4, 26, "a") + mid(at(210, 2, 98) + 40, 18, "1. ask for smaller problems", "a");
            s += arr(at(210, 1, 98), 80, at(210, 4, 98), 80, "g") + mid(at(210, 2, 98) + 40, 98, "2. store the answers on the way back", "g");
            s += seg(20, 118, 700, 118, "s", "3 5", 1);
            s += note(20, 164, "Bottom-up", "w", "start", 12.4) + note(20, 182, "loop + dp array", "", "start", 10) + cells(["1", "2", "3", "5", "8"], 210, 156, 98, { k: "b", hl: { 0: "g", 1: "g", 4: "a" } });
            v.forEach((_, i) => { s += mid(at(210, i, 98), 148, `dp[${i + 1}]`); });
            s += arr(at(210, 1, 98), 200, at(210, 4, 98), 200, "g") + mid(at(210, 2, 98) + 40, 218, "fill from small to large, one pass", "g") + mid(at(210, 0, 98) + 10, 218, "base cases", "g");
            return s;
        }, "memo[i] and dp[i] hold the same answer: only the order of the work differs"),

        "dp-dimensions": diagram("The Arrows Tell You the Order, the Base Cases and the Space", 300, () => {
            let s = panel(14, 12, 336, 232, "1D: ONE NUMBER PER SUBPROBLEM", "b") + panel(370, 12, 336, 232, "2D: TWO NUMBERS", "p");
            const a = (i) => at(40, i, 58);
            s += cells(["", "", "", "", ""], 40, 98, 58, { k: "s", hl: { 0: "g", 1: "g", 2: "b", 3: "b", 4: "a" } });
            ["base", "base", "i-2", "i-1", "i"].forEach((x, i) => { s += mid(a(i), 150, x, i < 2 ? "g" : i === 4 ? "a" : "b"); });
            s += curve(`M ${a(3)} 94 C ${a(3)} 78, ${a(4) - 6} 78, ${a(4) - 6} 92`, "a") + curve(`M ${a(2)} 94 C ${a(2)} 58, ${a(4) + 8} 58, ${a(4) + 8} 92`, "a");
            s += mid(182, 190, "reads two values back", "w") + mid(182, 210, "keep 2 variables, not the array", "g");
            const X = 420, Y = 58, hl = {};
            for (let c = 0; c < 5; c++) hl[`0,${c}`] = "g"; for (let r = 0; r < 4; r++) hl[`${r},0`] = "g";
            for (let r = 1; r < 4; r++) for (let c = 1; c < 5; c++) hl[`${r},${c}`] = r === 1 || (r === 2 && c < 3) ? "b" : "s";
            hl["2,3"] = "a";
            s += grid([0, 1, 2, 3].map(() => ["", "", "", "", ""]), X, Y, 50, 32, { hl });
            s += arr(X + 172, Y + 60 - 12, X + 172, Y + 76, "a") + arr(X + 130, Y + 78, X + 158, Y + 78, "a");
            return s + mid(538, 204, "reads above and left", "w") + mid(538, 224, "keep 2 rows, not the table", "g");
        }, "green = base cases (the formula would read outside)  •  amber = the cell you fill now", "g"),

        "dp-segmentation": diagram("Two Splits Meet at the Same Position", 276, () => {
            const X = (i) => 40 + i * 54, y = 112;
            let s = [..."hotelsinrome"].map((ch, i) => card(X(i), y, 48, 30, ch, "b", 12) + mid(X(i) - 3, y + 45, i, [0, 5, 6, 8].includes(i) ? "a" : "", 9.6)).join("") + mid(X(12) - 3, y + 45, 12, "g", 9.6);
            const word = (i, j, top, lab, k) => curve(`M ${X(i) - 1} ${top ? y - 6 : y + 54} C ${X(i) + 14} ${top ? y - 52 : y + 86}, ${X(j) - 22} ${top ? y - 52 : y + 86}, ${X(j) - 5} ${top ? y - 6 : y + 54}`, k) + mid((X(i) + X(j)) / 2, top ? y - 50 : y + 96, lab, k, 11.4);
            s += word(0, 5, true, "hotel", "a") + word(5, 8, true, "sin", "a") + word(0, 6, false, "hotels", "p") + word(6, 8, false, "in", "p") + word(8, 12, true, "rome", "g");
            return s + mid(X(8) - 3, 40, "8: solved once,", "g", 10.6) + mid(X(8) - 3, 54, "used twice", "g", 10.6);
        }, "Subproblem: how can the text from position i to the end be split?", "g"),

        "dp-stairs": diagram("The Last Move Came From One of Two Steps", 284, () => {
            const ways = [1, 2, 3, 5, 8]; let s = "";
            const X = (i) => 60 + i * 120, Y = (i) => 184 - i * 32;
            ways.forEach((w, i) => { const k = i === 4 ? "a" : i >= 2 ? "b" : "g"; s += box(X(i), Y(i), 114, 226 - Y(i), k, 3) + mid(X(i) + 57, Y(i) + 19, `${w} ${w === 1 ? "way" : "ways"}`, "w", 12) + mid(X(i) + 57, 220, `step ${i + 1}`, "", 9.6); });
            s = s.replace(/step 1/, "step 1 (base)").replace(/step 2/, "step 2 (base)");
            s += curve(`M ${X(3) + 40} ${Y(3) - 6} C ${X(3) + 44} ${Y(4) - 12}, ${X(4) - 24} ${Y(4) - 14}, ${X(4) + 18} ${Y(4) - 5}`, "a") + note(X(3) + 34, 48, "+1", "a", "end", 12);
            s += curve(`M ${X(2) + 40} ${Y(2) - 6} C ${X(2) + 40} 8, ${X(3) + 60} 4, ${X(4) + 50} ${Y(4) - 6}`, "p") + note(X(2) + 48, 66, "+2", "p", "end", 12);
            return s + note(26, 44, "ways(5) = ways(4) + ways(3)", "w", "start", 12) + note(26, 64, "8 = 5 + 3", "a", "start", 12);
        }, "Different last moves never overlap, so the two counts can be added"),

        "dp-coins": diagram("Every Coin Leaves a Smaller Target", 280, () => {
            let s = card2(24, 92, 120, 50, "target 8", "1 + best rest", "a");
            [["use coin 1", "target 7", "needs 3: 5 + 1 + 1", "1 + 3 = 4", "b"], ["use coin 4", "target 4", "needs 1: 4", "1 + 1 = 2", "g"], ["use coin 5", "target 3", "needs 3: 1 + 1 + 1", "1 + 3 = 4", "b"]].forEach(([c, t, n, r, k], i) => {
                const y = 18 + i * 74;
                s += arr(148, 117, 286, y + 24, k) + mid([196, 216, 196][i], [66, 108, 176][i], c, k) + card2(290, y, 190, 48, t, n, k) + arr(484, y + 24, 520, y + 24, k) + card(524, y + 7, 110, 34, r, k, 12.4);
            });
            return s + note(646, 121, "← min", "g", "start", 11);
        }, "minCoins(t) = 1 + the smallest minCoins(t - coin)  •  largest coin first would need 4", "g"),

        "dp-paths": diagram("Paths to a Cell = Paths From Above + Paths From the Left", 262, () => {
            const hl = { "2,3": "a", "1,3": "p", "2,2": "p" }; for (let c = 0; c < 4; c++) hl[`0,${c}`] = "g"; hl["1,0"] = hl["2,0"] = "g";
            let s = grid([["1", "1", "1", "1"], ["1", "2", "3", "4"], ["1", "3", "6", "10"]], 70, 42, 84, 54, { hl, rl: [0, 1, 2], cl: [0, 1, 2, 3] });
            s += arr(70 + 3 * 84 + 54, 42 + 54 + 40, 70 + 3 * 84 + 54, 42 + 108 - 1, "a") + arr(70 + 2 * 84 + 64, 186, 70 + 3 * 84 - 1, 186, "a");
            s += card2(446, 34, 238, 44, "edge cells = 1", "only straight down or straight right", "g") + card2(446, 90, 238, 44, "above 4  +  left 6", "last move: down, or right", "p") + card2(446, 146, 238, 44, "10 paths", "dp[2][3], the bottom right corner", "a");
            return s;
        }, "Fill row by row, left to right: above and left are always ready"),

        "dp-burglary": diagram("Taking the Richest House First Costs Its Neighbours", 290, () => {
            const v = [20, 50, 40, 10, 30], house = (x, y, m, k, w) => `<path d="M ${x} ${y + 22} L ${x + 30} ${y} L ${x + 60} ${y + 22} z" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.6"/>` + box(x + 5, y + 22, 50, 34, k, 2) + mid(x + 30, y + 44, m, k === "s" ? "" : "w", 12.4) + mid(x + 30, y + 74, w, k === "s" ? "" : k, 10.4);
            const row = (y, name, sub, take, res, k) => note(24, y + 32, name, "w", "start", 12.4) + note(24, y + 50, sub, "", "start", 10) + v.map((m, i) => house(190 + i * 76, y, m, take.includes(i) ? k : "s", take.includes(i) ? "rob" : "skip")).join("") + card(590, y + 22, 106, 34, res, k, 12);
            return row(20, "Greedy", "richest first", [1, 4], "80", "r") + seg(24, 118, 696, 118, "s", "3 5", 1) + row(138, "Best", "compare skip and rob", [0, 2, 4], "90", "g");
        }, "dp[i] = max( skip: dp[i - 1] ,  rob: houses[i] + dp[i - 2] )", "g"),

        "dp-lcs": diagram("Match: Go Diagonal. No Match: Take the Better Neighbour", 344, () => {
            const a = "bdcab", b = "abcb", D = Array.from({ length: 6 }, () => Array(5).fill(0)), hl = {};
            for (let i = 4; i >= 0; i--) for (let j = 3; j >= 0; j--) D[i][j] = a[i] === b[j] ? 1 + D[i + 1][j + 1] : Math.max(D[i + 1][j], D[i][j + 1]);
            for (let i = 0; i < 6; i++) hl[`${i},4`] = "s"; for (let j = 0; j < 5; j++) hl[`5,${j}`] = "s";
            ["0,1", "2,2", "4,3"].forEach((x) => { hl[x] = "g"; }); hl["0,0"] = "a";
            const X = 84, Y = 34, cw = 62, ch = 43;
            let s = grid(D, X, Y, cw, ch, { hl, rl: ["b", "d", "c", "a", "b", "\"\""], cl: ["a", "b", "c", "b", "\"\""] });
            s += panel(430, 26, 268, 82, "SAME LETTER", "g") + mid(564, 78, "1 + the diagonal below right", "w", 11) + mid(564, 96, "c = c: 1 + 1 = 2", "g", 10.6);
            s += panel(430, 120, 268, 82, "DIFFERENT LETTERS", "a") + mid(564, 172, "max(below, right)", "w", 11) + mid(564, 190, "dp[0][0]: max(2, 3) = 3", "a", 10.6);
            return s + card2(430, 214, 268, 50, "zeros in last row and column", "an empty string shares nothing", "s") + note(434, 284, "green cells: the letters b, c, b", "g", "start", 10.6);
        }, "Every cell reads below and right, so fill from the bottom right corner to dp[0][0]"),

        "dp-palindrome": diagram("Equal Ends and a Palindrome Inside", 352, () => {
            const w = "cdabbac", n = 7, X = 70, Y = 34, cw = 46, ch = 36; let s = "";
            const ok = (i, j) => { while (i < j) if (w[i++] !== w[j--]) return false; return true; };
            for (let i = 0; i < n; i++) { s += note(X - 12, Y + i * ch + 19, `${w[i]} ${i}`, "", "end", 10) + mid(X + i * cw + 20, Y - 9, `${w[i]} ${i}`, "", 10); for (let j = i; j < n; j++) { const t = ok(i, j), k = i === 2 && j === 5 ? "a" : t ? "g" : i === 0 && j === 6 ? "r" : "s"; s += card(X + j * cw, Y + i * ch, cw - 5, ch - 5, t ? "T" : "F", k, 11); } }
            s += arr(X + 4 * cw + 26, Y + 3 * ch + 2, X + 5 * cw + 1, Y + 2 * ch + ch - 7, "a");
            s += card2(430, 38, 268, 46, "(2, 5) \"abba\": true", "a = a, and inside (3, 4) \"bb\" is true", "a") + card2(430, 98, 268, 46, "(0, 6) whole string: false", "c = c, but inside (1, 5) is false", "r") + card2(430, 158, 268, 46, "base cases", "length 1: true   length 2: equal letters", "g");
            return s + note(70, 262, "row = start i", "", "start", 10) + note(70, 278, "column = end j", "", "start", 10) + note(434, 232, "each cell reads the one below left", "", "start", 10.4);
        }, "The inner part is 2 letters shorter, so fill by length: 1, 2, 3, ... up to N", "g"),

        "dp-expand": diagram("One Letter or Two Equal Letters: Grow From Each Center", 286, () => {
            const side = (x, title, k, w, steps) => panel(x, 12, 336, 220, title, k) + steps.map(([l, r, words], i) => { const hl = {}; for (let j = 0; j < 7; j++) hl[j] = j >= l && j <= r ? (i === 0 ? "a" : "g") : "s"; if (i === 2) { hl[l - 1] = "r"; hl[r + 1] = "r"; }
                return cells([...w], x + 26, 54 + i * 58, 41, { hl, h: 30 }) + mid(x + 168, 54 + i * 58 + 43, words, i === 0 ? "a" : i === 2 ? "r" : "g", 10); }).join("");
            return side(14, "ODD LENGTH", "b", "xlevely", [[3, 3, "center v"], [2, 4, "e = e: grow to eve"], [1, 5, "l = l: level.  x and y differ: stop"]]) +
                side(370, "EVEN LENGTH", "p", "cdabbac", [[3, 4, "center bb"], [2, 5, "a = a: grow to abba"], [2, 5, "d and c differ: stop"]]);
        }, "Fewer than 2N centers, up to N / 2 steps each: O(N^2) time and no table", "g"),

        "dp-kadane": diagram("Continue or Restart, Whichever Is Larger", 270, () => {
            const v = [2, 1, -5, 4, -1, 3, -7], X = 150, cw = 78, c = (i) => at(X, i, cw), cont = ["2", "3", "-2", "2", "3", "6", "-1"], hlv = { 3: "g", 4: "g", 5: "g" };
            let s = note(20, 51, "nums", "w", "start", 11.4) + cells(v, X, 30, cw, { hl: hlv });
            [["continue", cont, 92], ["restart", v, 132]].forEach(([n, vals, y], t) => { s += note(20, y + 4, n, "w", "start", 11.4) + vals.map((x, i) => { const win = i === 0 ? t === 1 : t === 0 ? cont[i] >= v[i] : v[i] > Number(cont[i]); return mid(c(i), y + 4, i === 0 && t === 0 ? "-" : x, win ? "a" : "", 12.4) + (win ? `<circle cx="${c(i)}" cy="${y}" r="15" fill="none" stroke="${P.a[0]}" stroke-width="1.5"/>` : ""); }).join(""); });
            s += note(20, 187, "currSum", "w", "start", 11.4) + cells([2, 3, -2, 4, 3, 6, -1], X, 166, cw, { hl: { 3: "a", 5: "g" } });
            return s + mid(c(3), 214, "new block", "a") + mid(c(5), 214, "maxSum = 6", "g");
        }, "Restart when the sum so far is negative: it can only pull the next block down", "a"),

        "dp-knapsack-choice": diagram("Take It or Leave It: Two Smaller Bags", 278, () => {
            let s = card2(20, 88, 170, 54, "best(0, 6)", "item 0: weight 4, value 50", "a");
            s += arr(194, 106, 268, 58, "p") + mid(222, 72, "take", "p", 11) + arr(194, 124, 268, 172, "b") + mid(222, 168, "leave", "b", 11);
            s += card2(272, 30, 200, 56, "50 + best(1, 2)", "2 units left: only item 3 fits", "p") + card2(272, 146, 200, 56, "best(1, 6)", "6 units left: items 1 and 2 fit", "b");
            s += arr(476, 58, 530, 58, "p") + card(534, 40, 160, 36, "50 + 5 = 55", "p", 12.4) + arr(476, 174, 530, 174, "g") + card(534, 156, 160, 36, "30 + 35 = 65", "g", 12.4);
            return s + mid(614, 121, "max = 65", "g", 13);
        }, "A subproblem needs two numbers: the next item and the capacity that is left", "p"),

        "dp-knapsack-table": diagram("Each Row Adds One Item to the Choice", 316, () => {
            const w = [4, 3, 3, 1], v = [50, 30, 35, 5], D = Array.from({ length: 5 }, () => Array(7).fill(0)), hl = {};
            for (let i = 3; i >= 0; i--) for (let c = 1; c < 7; c++) D[i][c] = Math.max(D[i + 1][c], w[i] <= c ? v[i] + D[i + 1][c - w[i]] : 0);
            for (let i = 0; i < 5; i++) hl[`${i},0`] = "s"; for (let c = 0; c < 7; c++) hl[`4,${c}`] = "s";
            hl["0,6"] = "a"; hl["1,6"] = "g"; hl["1,2"] = "p";
            const X = 236, Y = 44, cw = 62, ch = 42;
            let s = grid(D, X, Y, cw, ch, { hl, cl: [0, 1, 2, 3, 4, 5, 6] }) + note(X - 14, 36, "capacity", "", "end", 10);
            [["items 0 to 3", "+ weight 4, value 50"], ["items 1 to 3", "+ weight 3, value 30"], ["items 2 to 3", "+ weight 3, value 35"], ["item 3", "+ weight 1, value 5"], ["no items", "base case"]].forEach(([a, b], i) => { s += note(24, Y + i * ch + 15, a, i === 0 ? "a" : "w", "start", 11) + note(24, Y + i * ch + 29, b, "", "start", 9.6); });
            return s;
        }, "a cell = max( leave: green 65 straight below ,  take: 50 + purple 5 = 55 )", "g"),

        "dp-square": diagram("The Smallest of Three Neighbours Is the Limit", 300, () => {
            const side = (x, title, k, M, D, words, res) => { const g = (m, gx, hl) => m.map((r, i) => r.map((v, j) => card(gx + j * 40, 78 + i * 38, 35, 33, v, hl(i, j, v), 11.4)).join("")).join("");
                return panel(x, 12, 336, 232, title, k) + mid(x + 78, 64, "matrix", "", 10) + mid(x + 254, 64, "side length", "", 10) + g(M, x + 20, (i, j, v) => (v === 0 ? "r" : "b")) + g(D, x + 196, (i, j) => (i === 2 && j === 2 ? k : (i > 0 && j > 0) ? "p" : "s")) + mid(x + 168, 212, words, "w", 11) + mid(x + 168, 232, res, k, 11.4); };
            return side(14, "ALL THREE ARE 2", "g", [[1, 1, 1], [1, 1, 1], [1, 1, 1]], [[1, 1, 1], [1, 2, 2], [1, 2, 3]], "1 + min(2, 2, 2) = 3", "3 × 3 square") +
                side(370, "ONE 0 MAKES ONE NEIGHBOUR SMALLER", "a", [[1, 1, 1], [1, 1, 1], [0, 1, 1]], [[1, 1, 1], [1, 2, 2], [0, 1, 2]], "1 + min(2, 2, 1) = 2", "only a 2 × 2 square");
        }, "above, diagonal and left must all be large enough, so take the smallest and add 1", "p"),
    };
})(H));

    /* chapter 17 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    return {
        "gr-stages": diagram("Independent Stages: the Best Trail Each Day Gives the Best Tour", 254, () => {
            const X = [60, 260, 460, 660], T = [[90, 70, 80], [60, 45], [50, 65]]; let s = "";
            T.forEach((ts, d) => { const best = Math.min(...ts), a = X[d] + 24, b = X[d + 1] - 28; ts.forEach((t, i) => { const y = ts.length === 3 ? [58, 110, 162][i] : [72, 148][i], k = t === best ? "g" : "s";
                s += `<path d="M ${a} 110 C ${a + 30} ${y}, ${b - 30} ${y}, ${b} 110" fill="none" stroke="${P[k][0]}" stroke-width="${t === best ? 3 : 1.4}"/>`; const my = 110 + (y - 110) * 0.75; s += mid((a + b) / 2, my + (y > 110 ? 17 : -8), `${t} min`, k === "g" ? "g" : "", 11.4); }); });
            X.forEach((x, i) => { s += net({ a: [x, 110, "ABCD"[i], "a"] }, [], false, 22); });
            return s + mid(360, 194, "70 + 45 + 50 = 165 minutes", "g", 12.4) + mid(360, 28, "7 trails to look at, instead of 12 complete tours", "w", 11.4);
        }, "Safe because today's trail does not change tomorrow's options", "g"),

        "gr-vs-dp": diagram("Greedy Follows One Path, DP Compares All of Them", 290, () => {
            const n = (id, x, y, l, k) => ({ [id]: [x, y, l, k] });
            let s = panel(14, 12, 336, 222, "GREEDY: LARGEST COIN FIRST", "r") + panel(370, 12, 336, 222, "DP: EVERY COIN", "g");
            const chain = [8, 3, 2, 1, 0], cs = [5, 1, 1, 1];
            chain.forEach((v, i) => { s += net({ a: [54 + i * 64, 116, v, i === 0 ? "a" : i === 4 ? "r" : "b"] }, [], false, 17); if (i < 4) s += arr(54 + i * 64 + 19, 116, 54 + (i + 1) * 64 - 21, 116, "r") + mid(54 + i * 64 + 32, 104, `-${cs[i]}`, "r", 10); });
            s += mid(182, 182, "one path, never questioned", "w", 11) + mid(182, 204, "4 coins", "r", 12.4);
            s += net({ a: [538, 68, 8, "a"], b: [440, 124, 7, "s"], c: [538, 124, 4, "g"], d: [636, 124, 3, "s"], e: [538, 180, 0, "g"], f: [440, 180, "...", "s"], g: [636, 180, "...", "s"] }, [["a", "b"], ["a", "c", "g"], ["a", "d"], ["c", "e", "g"], ["b", "f", "s", "4 4"], ["d", "g", "s", "4 4"]], false, 17);
            s += mid(474, 88, "-1", "", 10) + note(546, 99, "-4", "g", "start", 10) + mid(604, 88, "-5", "", 10) + note(546, 155, "-4", "g", "start", 10);
            return s + mid(538, 222, "2 coins", "g", 12.4);
        }, "Pay 8 with coins 1, 4, 5: the best first step is not the largest one", "a"),

        "gr-huffman": diagram("Merge the Two Rarest, Again and Again", 330, () => {
            let s = net({ r: [230, 40, "11", "a"], a: [110, 104, "a 5", "g"], x: [330, 104, "6", "p"], cd: [230, 168, "2", "p"], br: [430, 168, "4", "p"], c: [180, 236, "c 1", "g"], d: [280, 236, "d 1", "g"], b: [380, 236, "b 2", "g"], e: [480, 236, "r 2", "g"] },
                [["r", "a"], ["r", "x"], ["x", "cd"], ["x", "br"], ["cd", "c"], ["cd", "d"], ["br", "b"], ["br", "e"]], false, 21);
            [[160, 62, 0], [292, 62, 1], [270, 128, 0], [390, 128, 1], [194, 198, 0], [266, 198, 1], [394, 198, 0], [466, 198, 1]].forEach(([x, y, v]) => { s += mid(x, y, v, "a", 11); });
            s += mid(180, 274, "100", "w", 11) + mid(280, 274, "101", "w", 11) + mid(380, 274, "110", "w", 11) + mid(480, 274, "111", "w", 11) + mid(110, 142, "0", "w", 11);
            [["1. c + d", "1 + 1 = 2"], ["2. b + r", "2 + 2 = 4"], ["3. cd + br", "2 + 4 = 6"], ["4. a + rest", "5 + 6 = 11"]].forEach(([a, b], i) => { s += card2(556, 22 + i * 52, 140, 42, a, b, i === 3 ? "a" : "p"); });
            return s + mid(626, 250, "23 bits, not 33", "g", 11);
        }, "Frequent letters stay near the top: short codes. Rare letters sink: long codes", "g"),

        "gr-jump-nearest": diagram("The Nearest Index That Reaches the Goal Is a Safe New Goal", 280, () => {
            const v = [2, 4, 2, 2, 0, 3], X = 90, cw = 92, c = (i) => at(X, i, cw); let s = cells(v, X, 110, cw, { hl: { 1: "p", 3: "a", 5: "g" } }) + v.map((_, i) => mid(c(i), 158, i, "", 10)).join("");
            s += curve(`M ${c(3)} 106 C ${c(3) + 20} 66, ${c(5) - 30} 66, ${c(5) - 6} 104`, "a") + mid(c(4), 66, "3 + 2 = 5", "a", 11);
            s += curve(`M ${c(1)} 106 C ${c(1) + 30} 10, ${c(5) - 20} 10, ${c(5) + 8} 104`, "p") + mid(c(3), 26, "1 + 4 = 5", "p", 11);
            s += curve(`M ${c(1)} 166 C ${c(1) + 30} 206, ${c(3) - 30} 206, ${c(3)} 168`, "p", "5 4") + mid(c(2), 214, "a shorter jump also reaches 3", "p", 11);
            return s + mid(c(5), 178, "goal", "g", 11) + mid(c(3) + 44, 178, "new goal", "a", 11);
        }, "Whoever can jump over index 3 can also land on it, so no path is lost", "a"),

        "gr-jump-backward": diagram("The Destination Moves Left Until It Reaches the Start", 318, () => {
            const v = [2, 4, 2, 2, 0, 3], X = 130, cw = 62;
            return [[4, 5, "4 + 0 = 4  <  5", "no change"], [3, 5, "3 + 2 = 5  ≥  5", "goal = 3"], [2, 3, "2 + 2 = 4  ≥  3", "goal = 2"], [1, 2, "1 + 4 = 5  ≥  2", "goal = 1"], [0, 1, "0 + 2 = 2  ≥  1", "goal = 0"]].map(([i, g, t, r], n) => { const y = 34 + n * 45, hl = {}; for (let j = g + 1; j < 6; j++) hl[j] = "s"; hl[g] = "g"; hl[i] = n ? "a" : "r";
                return note(24, y + 20, `index ${i}`, "w", "start", 11) + cells(v, X, y, cw, { hl }) + note(518, y + 14, t, "", "start", 10.6) + note(518, y + 29, r, n ? "a" : "r", "start", 10.6); }).join("") + v.map((_, i) => mid(at(X, i, cw), 24, i, "", 10)).join("");
        }, "green = goal before the step  •  goal 0 at the end means: the start reaches the end", "g"),

        "gr-gas-skip": diagram("A Failed Start Also Rules Out Every Station in Between", 280, () => {
            const X = 220, cw = 120, c = (i) => at(X, i, cw), net3 = ["+2", "+1", "-4"];
            let s = note(24, 63, "net gain", "w", "start", 11.4) + cells(net3, X, 42, cw, { hl: { 2: "r" } }) + [2, 3, 4].map((n, i) => mid(c(i), 30, `station ${n}`, "", 10)).join("");
            s += note(24, 127, "start at station 2", "a", "start", 11.4) + cells(["tank 2", "tank 3", "tank -1"], X, 106, cw, { k: "a", hl: { 2: "r" } }) + note(590, 127, "fails at 4", "r", "start", 11);
            s += note(24, 191, "start at station 3", "p", "start", 11.4) + cells(["tank 1", "tank -3"], X + cw, 170, cw, { k: "p", hl: { 1: "r" } }) + note(590, 191, "fails at 4 too", "r", "start", 11);
            return s + mid(c(0) - 8, 192, "misses these 2 units", "p", 9.6) + arr(c(0) + 20, 142, c(0) + 20, 178, "p", "4 3");
        }, "You always arrive with 0 or more, so starting in between is never better: go on at 5", "r"),

        "gr-gas-tank": diagram("Two Restarts, Then the Tank Stays Above Zero", 318, () => {
            const net7 = [1, -2, 2, 1, -4, 3, 1], tank = [1, -1, 2, 3, -1, 3, 4], X = 130, cw = 80, c = (i) => at(X, i, cw), base = 178, u = 24; let s = seg(X - 10, base, X + 7 * cw, base, "s") + note(24, base + 4, "tank = 0", "", "start", 10);
            tank.forEach((t, i) => { const k = t < 0 ? "r" : i >= 5 ? "g" : "b"; s += box(c(i) - 24, t < 0 ? base : base - t * u, 48, Math.abs(t) * u, k, 2) + mid(c(i), t < 0 ? base + 42 : base - t * u - 7, t, k, 12) + mid(c(i), 254, net7[i] > 0 ? `+${net7[i]}` : net7[i], "w", 11.4) + mid(c(i), 240, `st. ${i}`, "", 9.6); });
            s += note(24, 254, "net gain", "w", "start", 11);
            [[0, 1, "start 0", "b"], [2, 4, "start 2", "b"], [5, 6, "start 5", "g"]].forEach(([a, b, t, k]) => { s += seg(c(a) - 30, 58, c(b) + 30, 58, k, "", 2) + mid((c(a) + c(b)) / 2, 46, t, k, 11.4); });
            return s;
        }, "Total 2 ≥ 0, so a start exists. 0 to 4 are ruled out, so the answer is 5", "g"),

        "gr-candies": diagram("One Pass for Each Neighbour, Keep the Larger", 330, () => {
            const R = [1, 2, 4, 3, 5, 4, 2, 2], L = [1, 2, 3, 1, 2, 1, 1, 1], F = [1, 2, 3, 1, 3, 2, 1, 1], X = 170, cw = 64, c = (i) => at(X, i, cw), base = 98; let s = "";
            R.forEach((r, i) => { s += box(c(i) - 20, base - r * 13, 40, r * 13, "b", 2) + mid(c(i), base + 15, r, "w", 11); });
            s += note(24, 70, "ratings", "w", "start", 11.4);
            s += note(24, 145, "left pass", "a", "start", 11.4) + note(24, 160, "vs. left neighbour", "", "start", 9.4) + cells(L, X, 134, cw, { k: "s", hl: { 1: "a", 2: "a", 4: "a" } }) + arr(X, 176, X + 120, 176, "a");
            s += note(24, 207, "right pass", "p", "start", 11.4) + note(24, 222, "vs. right neighbour", "", "start", 9.4) + cells(F, X, 196, cw, { k: "s", hl: { 2: "g", 4: "p", 5: "p" } }) + arr(X + 8 * cw - 6, 238, X + 8 * cw - 126, 238, "p");
            s += mid(c(2), 246, "max(3, 2) = 3", "g", 10) + mid(c(4), 246, "max(2, 3) = 3", "p", 10);
            return s + note(24, 270, "sum = 14", "g", "start", 12.4);
        }, "Each child gets the larger of two lower bounds, so nobody can get less", "g"),
    };
})(H));

    /* chapter 18 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    /* pointer label above a cell row: x is the cell centre */
    const ptr = (x, y, label, k) => mid(x, y, label, k, 11) + arr(x, y + 5, x, y + 22, k);
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    /* linked list: circles joined by arrows */
    const chain = (vals, x, y, gap, k = "b", hl = {}, r = 17) => vals.map((v, i) => (i < vals.length - 1 ? arr(x + i * gap + r + 1, y, x + (i + 1) * gap - r - 4, y, "s") : "") + `<circle cx="${x + i * gap}" cy="${y}" r="${r}" fill="${P[hl[i] || k][1]}" stroke="${P[hl[i] || k][0]}" stroke-width="1.8"/>` + txt(x + i * gap, y + 4, v, C.text, 11.4)).join("");
    return {
        "ss-stable": diagram("A Stable Sort Keeps the Earlier Order Among Equals", 312, () => {
            const row = (y, list, hl) => list.map(([n, p, r], i) => card2(170 + i * 132, y, 120, 44, `${n} ${p}`, `rating ${r}`, hl[i])).join("");
            const pen = ["pen", "$2", 4], mug = ["mug", "$5", 3], cap = ["cap", "$9", 4], bag = ["bag", "$20", 3];
            let s = note(20, 37, "input", "w") + note(20, 53, "sorted by price") + row(20, [pen, mug, cap, bag], ["b", "a", "b", "a"]);
            s += note(20, 125, "stable", "g") + note(20, 141, "best rating first") + row(108, [pen, cap, mug, bag], ["b", "b", "a", "a"]) + mid(296, 170, "$2 before $9", "g") + mid(560, 170, "$5 before $20", "g");
            s += note(20, 213, "not stable", "r") + note(20, 229, "best rating first") + row(196, [cap, pen, bag, mug], ["b", "b", "a", "a"]) + mid(296, 257, "price order lost", "r") + mid(560, 257, "price order lost", "r");
            return s;
        }, "Both results are sorted by rating; only the stable one still respects the price", "g"),

        "ss-lower-bound": diagram("Six Possible Orders Need Three Questions", 296, () => {
            const q = (x, y, t) => pill(x - 38, y, 76, 28, t, "p", 11.4), leaf = (x, y, t) => pill(x - 40, y, 80, 28, t, "g", 11);
            const e = (x1, y1, x2, y2, t) => seg(x1, y1 + 28, x2, y2, "s") + mid((x1 + x2) / 2 + (x2 < x1 ? -24 : 24), (y1 + y2 + 28) / 2 + 1, t, "", 9.8);
            let s = e(360, 16, 200, 80, "yes") + e(360, 16, 520, 80, "no");
            s += e(200, 80, 110, 144, "yes") + e(200, 80, 280, 144, "no") + e(520, 80, 430, 144, "yes") + e(520, 80, 600, 144, "no");
            s += e(280, 144, 225, 208, "yes") + e(280, 144, 335, 208, "no") + e(600, 144, 545, 208, "yes") + e(600, 144, 655, 208, "no");
            s += q(360, 16, "a < b?") + q(200, 80, "b < c?") + q(520, 80, "a < c?") + leaf(110, 144, "a b c") + q(280, 144, "a < c?") + leaf(430, 144, "b a c") + q(600, 144, "b < c?");
            return s + leaf(225, 208, "a c b") + leaf(335, 208, "c a b") + leaf(545, 208, "b c a") + leaf(655, 208, "c b a");
        }, "h comparisons separate at most 2^h orders, so 2^h ≥ N! and h grows like N log N", "p"),

        "ss-growth": diagram("Work for 16 Elements: Compare All, Halve, or Count", 236, () => {
            const rows = [["N^2", "insertion, bubble, selection", 256, "r"], ["N log N", "merge, quick, heap", 64, "b"], ["N + K", "counting, 10 possible values", 26, "g"]];
            return rows.map(([a, b, v, k], i) => { const y = 24 + i * 54, w = v * 1.5; return note(20, y + 13, a, "w", "start", 12) + note(20, y + 29, b, "", "start", 9.8) + box(230, y, w, 32, k, 4) + note(230 + w + 10, y + 20, `${v} steps`, k, "start", 11.4); }).join("");
        }, "16 × 16 = 256  •  16 × 4 levels = 64  •  16 + 10 = 26  •  the gap grows with N", "b"),

        "ss-radix": diagram("Radix Sort Works Only Because Each Pass Is Stable", 272, () => {
            const row = (y, a, b, v, hl) => note(20, y + 14, a, "w", "start", 11.4) + note(20, y + 30, b) + cells(v, 270, y, 100, { hl });
            let s = row(18, "input", "", [32, 13, 31, 12], { 0: "a", 2: "a" });
            s += row(98, "pass 1: last digit", "1, 2, 2, 3", [31, 32, 12, 13], { 0: "a", 1: "a" });
            s += row(178, "pass 2: first digit", "ties keep the order of pass 1", [12, 13, 31, 32], { 0: "g", 1: "g", 2: "a", 3: "a" });
            const l = (y, m) => m.map(([i, j, k]) => arr(at(270, i, 100), y + 34, at(270, j, 100), y + 76, k)).join("");
            return s + l(18, [[0, 1, "a"], [1, 3, "s"], [2, 0, "a"], [3, 2, "s"]]) + l(98, [[0, 2, "a"], [1, 3, "a"], [2, 0, "g"], [3, 1, "g"]]);
        }, "31 and 32 share the first digit: pass 2 must not undo what pass 1 decided", "a"),

        "ss-choose": diagram("Which Sort Fits?", 318, () => {
            const rows = [["Only one position, or the top k?", "Quickselect or a heap", "O(N) average, O(N log K)"], ["Integers from a small range?", "Counting sort", "O(N + K)"], ["Linked list, or must it be stable?", "Merge sort", "O(N log N) guaranteed"]];
            let s = "";
            rows.forEach(([q, a, c], i) => { const y = 14 + i * 66; s += card(30, y, 300, 40, q, "p") + arr(332, y + 20, 416, y + 20, "g") + mid(374, y + 12, "yes", "g") + card2(420, y - 2, 270, 44, a, c, "g") + arr(180, y + 42, 180, y + 62, "s") + note(190, y + 57, "no"); });
            return s + card2(30, 212, 300, 44, "Quicksort, random pivot", "in place, O(N log N) on average", "g") + note(420, 238, "the general choice for arrays");
        }, "Let the data structure, the value range and the required result choose the algorithm", "a"),

        "ss-merge-tree": diagram("Split Down to Single Nodes, Then Merge Back Up", 446, () => {
            const g = (v, cx, y, k) => { const w = v.length * 34; return box(cx - w / 2 - 6, y, w + 12, 34, k, 8) + v.map((x, i) => mid(cx - w / 2 + 17 + i * 34, y + 22, x, "w", 12)).join(""); };
            const e = (a, b, y1, y2, k) => arr(a, y1, b, y2, k);
            let s = g([7, 2, 9, 4, 1], 330, 12, "b") + g([7, 2, 9], 220, 72, "b") + g([4, 1], 490, 72, "b") + g([7, 2], 150, 132, "b") + g([9], 290, 132, "s") + g([4], 440, 132, "s") + g([1], 540, 132, "s") + g([7], 100, 188, "s") + g([2], 200, 188, "s");
            s += e(300, 220, 48, 68, "b") + e(380, 480, 48, 68, "b") + e(200, 156, 108, 128, "b") + e(250, 286, 108, 128, "b") + e(478, 444, 108, 128, "b") + e(504, 536, 108, 128, "b") + e(136, 106, 168, 184, "b") + e(166, 194, 168, 184, "b");
            s += g([2, 7], 150, 244, "g") + g([2, 7, 9], 220, 300, "g") + g([1, 4], 490, 300, "g") + e(106, 138, 224, 240, "g") + e(194, 162, 224, 240, "g") + e(156, 196, 280, 296, "g") + e(290, 244, 168, 296, "g") + e(440, 478, 168, 296, "g") + e(540, 502, 168, 296, "g");
            s += note(610, 34, "split", "b", "start", 12) + arr(626, 44, 626, 180, "b") + note(610, 238, "merge", "g", "start", 12) + arr(626, 248, 626, 384, "g");
            s += g([1, 2, 4, 7, 9], 350, 356, "g") + e(236, 300, 336, 352, "g") + e(478, 400, 336, 352, "g");
            return s;
        }, "About log2(N) levels down and up, and each level touches N nodes once: O(N log N)", "g"),

        "ss-split": diagram("slow Must Stop at the First Middle Node", 252, () => {
            const side = (x, title, k, si, fi, a, b, w) => { const X = (i) => x + 54 + i * 76;
                return panel(x, 12, 336, 184, title, k) + chain([7, 2, 9, 4], x + 54, 96, 76, "b", { [si]: "a", ...(fi < 0 ? {} : { [fi]: "p" }) }) + ptr(X(si), 56, "slow", "a") + (fi < 0 ? "" : ptr(X(fi), 56, "fast", "p")) + seg(X(si) + 38, 76, X(si) + 38, 118, k, "4 3", 2) + mid(x + 168, 150, a, "w", 11) + mid(x + 168, 170, b, "w", 11) + mid(x + 168, 188, w, k, 10.6); };
            return side(14, "STOP AT THE FIRST MIDDLE", "g", 1, 2, "first half: 7 2", "second half: 9 4", "equal halves") + side(370, "ONE STEP TOO FAR", "r", 2, -1, "first half: 7 2 9", "second half: 4", "with 2 nodes the second half is empty");
        }, "Stop when fast.next or fast.next.next is null, then set slow.next to null", "a"),

        "ss-merge-lists": diagram("Compare Two Heads, Attach the Smaller", 316, () => {
            const row = (y, a, b, res, c, k) => note(20, y + 21, c, k, "start", 11) + cells(a.concat(Array(3 - a.length).fill("")), 150, y, 42, { hl: Object.fromEntries([0, 1, 2].map((i) => [i, i < a.length ? "b" : "s"])) }) + cells(b.concat(Array(2 - b.length).fill("")), 296, y, 42, { hl: Object.fromEntries([0, 1].map((i) => [i, i < b.length ? "p" : "s"])) }) + arr(390, y + 16, 446, y + 16, "g") + cells(res, 454, y, 48, { k: "g" });
            let s = mid(210, 20, "first half", "b") + mid(335, 20, "second half", "p") + mid(570, 20, "result after this step", "g");
            s += row(30, [2, 7, 9], [1, 4], [1], "1 < 2: take 1", "p") + row(80, [2, 7, 9], [4], [1, 2], "2 < 4: take 2", "b") + row(130, [7, 9], [4], [1, 2, 4], "4 < 7: take 4", "p") + row(180, [7, 9], [], [1, 2, 4, 7, 9], "one is empty", "b");
            return s + note(150, 238, "each row shows what is left of both lists before the step", "", "start", 10.4);
        }, "Both lists are sorted, so the smallest value left is always at one of the two heads", "g"),

        "ss-partition": diagram("One Pass Puts the Pivot in Its Final Place", 318, () => {
            const X = (i) => at(200, i, 60), row = (y, v, hl, a, k) => note(20, y + 21, a, k, "start", 11) + cells(v, 200, y, 60, { hl });
            const lab = (y, i, t, k) => mid(X(i), y - 6, t, k);
            let s = row(30, [5, 1, 6, 2, 4, 3], { 0: "s", 1: "a", 5: "p" }, "1 < 3: swap", "a") + lab(30, 0, "lo", "g") + lab(30, 1, "i", "a") + lab(30, 5, "pivot", "p") + note(580, 51, "slot 0 gets 1", "a");
            s += row(90, [1, 5, 6, 2, 4, 3], { 0: "g", 3: "a", 5: "p" }, "2 < 3: swap", "a") + lab(90, 1, "lo", "g") + lab(90, 3, "i", "a") + note(580, 111, "slot 1 gets 2", "a");
            s += row(150, [1, 2, 6, 5, 4, 3], { 0: "g", 1: "g", 5: "p" }, "end of the pass", "p") + lab(150, 2, "lo", "g") + note(580, 171, "swap 6 and 3", "p") + curve(`M ${X(5)} 184 C ${X(5)} 204, ${X(2)} 192, ${X(2)} 206`, "p");
            s += row(212, [1, 2, 3, 5, 4, 6], { 0: "g", 1: "g", 2: "p", 3: "r", 4: "r", 5: "r" }, "3 is final", "p") + mid((X(0) + X(1)) / 2, 260, "smaller", "g") + mid(X(4), 260, "not smaller, still unsorted", "r");
            return s;
        }, "Before lo: smaller than the pivot  •  from lo to i: not smaller  •  one pass, no extra array", "p"),

        "ss-pivot-depth": diagram("A Sorted Array Is the Worst Input for a Last-Element Pivot", 340, () => {
            const g = (v, cx, y, p) => { const w = v.length * 30; return v.map((x, i) => card(cx - w / 2 + i * 30 + 2, y, 26, 28, x, x === p ? "p" : "b", 11)).join(""); };
            let s = panel(14, 12, 336, 274, "PIVOT = LAST ELEMENT", "r") + panel(370, 12, 336, 274, "PIVOTS NEAR THE MIDDLE", "g");
            [6, 5, 4, 3, 2].forEach((n, i) => { const y = 52 + i * 44, v = Array.from({ length: n }, (_, j) => j + 1); s += g(v, 40 + n * 15, y, n) + note(240, y + 18, `${n - 1} left, 0 right`, "r") + (i < 4 ? arr(54, y + 30, 54, y + 41, "s") : ""); });
            s += g([1, 2, 3, 4, 5, 6], 538, 52, 4) + arr(500, 82, 460, 106, "s") + arr(570, 82, 616, 106, "s") + g([1, 2, 3], 452, 110, 2) + g([5, 6], 624, 110, 5) + arr(440, 140, 416, 164, "s") + arr(464, 140, 490, 164, "s") + arr(630, 140, 640, 164, "s") + g([1], 412, 168) + g([3], 494, 168) + g([6], 644, 168);
            return s + mid(538, 232, "3 levels instead of 6", "g", 11.4) + mid(538, 252, "a random pivot gets close to this", "", 10.4);
        }, "Chain: 5 + 4 + 3 + 2 + 1 = 15 comparisons, like N^2  •  balanced: about log2(N) levels", "a"),

        "ss-counting": diagram("Counting Sort Never Compares Two Elements", 296, () => {
            const c = [1, 2, 0, 2, 1], X = (i) => at(200, i, 80);
            let s = note(20, 41, "input", "w") + cells([3, 1, 4, 1, 0, 3], 200, 20, 66, { hl: { 0: "a", 5: "a" } }) + note(20, 122, "counts", "w") + note(20, 138, "index = value") + cells(c, 200, 106, 80, { k: "p", hl: { 2: "s", 3: "a" }, idx: true });
            s += arr(at(200, 0, 66), 54, X(3) - 12, 88, "a") + arr(at(200, 5, 66), 54, X(3) + 8, 88, "a") + note(620, 127, "two 3s", "a");
            s += note(20, 217, "write out", "w") + cells([0, 1, 1, 3, 3, 4], 200, 196, 66, { k: "g", hl: { 3: "a", 4: "a" } });
            [[0, [0]], [1, [1, 2]], [3, [3, 4]], [4, [5]]].forEach(([i, js]) => js.forEach((j) => { s += arr(X(i), 141, at(200, j, 66), 191, i === 3 ? "a" : "g"); }));
            return s + mid(X(2), 156, "none", "");
        }, "O(N + K): one step per element plus one per possible value. Fine for K = 1000, not for K = 10^9", "g"),

        "ss-topk-heap": diagram("The Smallest of the Top 3 Guards the Door", 258, () => {
            const heap = (cx, a, b, c, k, kt) => net({ t: [cx, 70, a, kt], l: [cx - 46, 136, b, k], r: [cx + 46, 136, c, k] }, [["t", "l"], ["t", "r"]]);
            let s = heap(110, 5, 7, 9, "b", "a") + mid(110, 38, "k = 3", "w", 11) + mid(110, 184, "top 5 is the weakest");
            s += card2(210, 32, 130, 44, "next: 1", "1 < 5, skip", "s") + card2(210, 132, 130, 44, "next: 8", "8 > 5, replace", "g") + arr(275, 80, 275, 128, "s");
            s += arr(344, 154, 412, 120, "g") + heap(480, 7, 9, 8, "b", "g") + mid(480, 38, "5 left, 8 came in", "w", 11);
            return s + arr(502, 70, 566, 70, "g") + card2(570, 48, 130, 44, "answer: 7", "3rd largest", "g");
        }, "At most one pop and one push per number on a heap of size K: O(N log K)", "g"),

        "ss-quickselect": diagram("Quickselect Follows Only the Side That Holds the Target", 280, () => {
            const X = (i) => at(170, i, 64), row = (y, v, hl, a, b, k) => note(20, y + 14, a, "w", "start", 11) + note(20, y + 30, b, k) + cells(v, 170, y, 64, { hl });
            let s = mid(X(3), 16, "target index 3", "g") + seg(X(3), 22, X(3), 32, "g", "3 3");
            s += row(36, [3, 1, 5, 8, 7, 9], { 0: "s", 1: "s", 2: "p" }, "pivot 5", "lands at index 2", "p") + note(570, 57, "2 < 3: go right", "a");
            s += row(106, [3, 1, 5, 7, 8, 9], { 0: "s", 1: "s", 2: "s", 4: "p", 5: "s" }, "pivot 8", "lands at index 4", "p") + note(570, 127, "4 > 3: go left", "a");
            s += row(176, [3, 1, 5, 7, 8, 9], { 0: "s", 1: "s", 2: "s", 3: "g", 4: "s", 5: "s" }, "one element", "it must be the answer", "g") + note(570, 197, "answer: 7", "g");
            return s + seg(X(3), 72, X(3), 102, "g", "3 3") + seg(X(3), 142, X(3), 172, "g", "3 3") + note(170, 226, "grey = thrown away without sorting it (3 and 1 are still out of order)");
        }, "Average work: N + N/2 + N/4 + … < 2N, because one side is dropped each round", "g"),

        "ss-dnf-regions": diagram("Four Regions, and Only the Unchecked One Shrinks", 218, () => {
            const v = [0, 0, 1, 1, 1, "?", "?", "?", 2, 2], X = (i) => at(30, i, 66), hl = { 0: "r", 1: "r", 5: "s", 6: "s", 7: "s", 8: "b", 9: "b", 2: "g", 3: "g", 4: "g" };
            const lab = (a, b, t, k) => seg(X(a) - 26, 116, X(b) + 26, 116, k) + mid((X(a) + X(b)) / 2, 134, t, k, 11);
            return cells(v, 30, 70, 66, { hl }) + ptr(X(2), 42, "left", "r") + ptr(X(5), 42, "i", "a") + ptr(X(7), 42, "right", "b") + lab(0, 1, "0s, finished", "r") + lab(2, 4, "1s", "g") + lab(5, 7, "unchecked", "s") + lab(8, 9, "2s, finished", "b");
        }, "0 → swap with left, move left and i  •  1 → move i  •  2 → swap with right, i stays", "a"),

        "ss-dnf-trace": diagram("One Pass over [1, 2, 0, 2, 1, 0]", 398, () => {
            const rows = [[[1, 2, 0, 2, 1, 0], 0, 0, 5, "1: move i"], [[1, 2, 0, 2, 1, 0], 0, 1, 5, "2: swap with right, i stays"], [[1, 0, 0, 2, 1, 2], 0, 1, 4, "0: swap with left, move both"], [[0, 1, 0, 2, 1, 2], 1, 2, 4, "0: swap with left, move both"], [[0, 0, 1, 2, 1, 2], 2, 3, 4, "2: swap with right, i stays"], [[0, 0, 1, 1, 2, 2], 2, 3, 3, "1: move i, now i > right: done"]];
            return rows.map(([v, l, i, r, w], n) => { const y = 28 + n * 54, hl = {}; v.forEach((x, j) => { hl[j] = j < l ? "r" : j > r ? "b" : j < i ? "g" : "s"; }); hl[i] = "a"; const names = {}; [["L", l], ["i", i], ["R", r]].forEach(([t, j]) => { names[j] = names[j] ? `${names[j]} ${t}` : t; });
                return cells(v, 30, y, 60, { hl, h: 28 }) + Object.entries(names).map(([j, t]) => mid(at(30, Number(j), 60), y - 6, t, Number(j) === i ? "a" : "")).join("") + note(410, y + 18, w, "w", "start", 11); }).join("");
        }, "Red and blue cells are finished, green is the 1s, grey is not checked yet", "g"),
    };
})(H));

    /* chapter 19 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    /* a row of bits: one = colour of the 1s, zero = colour of the 0s */
    const bits = (s, x, y, cw, { one = "b", zero = "s", hl = {}, h = 28 } = {}) => cells([...s], x, y, cw, { k: "s", h, hl: Object.fromEntries([...s].map((c, i) => [i, hl[i] || (c === "1" ? one : zero)])) });
    const pos = (n, x, y, cw) => Array.from({ length: n }, (_, i) => mid(at(x, i, cw), y, n - 1 - i, "", 9.6)).join("");
    return {
        "bm-places": diagram("A Number Is a Row of Switches", 224, () => {
            const X = (i) => at(200, i, 84);
            let s = note(20, 33, "position", "", "start", 11) + pos(4, 200, 33, 84) + note(20, 67, "13 in binary", "w", "start", 11) + bits("1101", 200, 46, 84, { one: "g", h: 34 }) + note(20, 119, "worth", "", "start", 11);
            [["8", 1], ["4", 1], ["2", 0], ["1", 1]].forEach(([v, on], i) => { s += mid(X(i), 98, `2^${3 - i}`) + card(200 + i * 84, 104, 78, 30, on ? v : "off", on ? "p" : "s"); });
            s += mid(X(3), 160, "LSB: 13 is odd", "a", 11);
            return s + arr(530, 119, 566, 119, "g") + card2(570, 98, 126, 44, "13", "8 + 4 + 1", "g");
        }, "Bit i is worth 2^i. Positions are counted from the right and start at 0"),

        "bm-operators": diagram("The Same Two Inputs, Three Different Questions", 246, () => {
            const col = (x, name, r, k, q) => panel(x, 12, 216, 174, name, k) + note(x + 16, 72, "a") + bits("1100", x + 44, 54, 40) + note(x + 16, 104, "b") + bits("1010", x + 44, 86, 40) + seg(x + 40, 121, x + 200, 121, "s") + bits(r, x + 44, 128, 40, { one: k }) + mid(x + 108, 175, q, k, 10.6);
            return col(18, "AND  a & b", "1000", "b", "1 if both are 1") + col(252, "OR  a | b", "1110", "g", "1 if at least one is 1") + col(486, "XOR  a ^ b", "0110", "p", "1 if they differ");
        }, "AND keeps and tests  •  OR switches on and merges  •  XOR flips and cancels", "a"),

        "bm-shifts": diagram("A Shift Multiplies or Divides by a Power of Two", 260, () => {
            const L = 24, R = 384, cw = 42;
            let s = panel(14, 12, 340, 190, "LEFT SHIFT   6 << 2", "g") + panel(366, 12, 340, 190, "RIGHT SHIFT   22 >> 2", "a");
            s += note(L + 8, 83, "6", "w") + bits("110", L + 40 + 2 * cw, 64, cw) + note(L + 4, 163, "24", "g") + bits("11000", L + 40, 144, cw, { one: "g" });
            [0, 1, 2].forEach((i) => { s += arr(at(L + 40, i + 2, cw), 94, at(L + 40, i, cw), 140, "g"); });
            s += mid(at(L + 40, 3.5, cw), 190, "0s come in", "") + note(284, 163, "6 × 4", "g");
            s += note(R - 6, 83, "22", "w") + bits("10110", R + 20, 64, cw, { hl: { 3: "r", 4: "r" } }) + note(R, 163, "5", "a") + bits("101", R + 20 + 2 * cw, 144, cw, { one: "a" });
            [0, 1, 2].forEach((i) => { s += arr(at(R + 20, i, cw), 94, at(R + 20, i + 2, cw), 140, "a"); });
            return s + note(618, 83, "fall off", "r") + note(618, 163, "22 / 4 = 5", "a");
        }, "a << n is a × 2^n  •  a >> n is a / 2^n, rounded down", "p"),

        "bm-mask-tricks": diagram("One Mask, Four Operations", 322, () => {
            const rows = [["set bit 1", "x | mask", "00010", "10110", 3, "g", "0 → 1"], ["clear bit 2", "x & ~mask", "11011", "10000", 2, "r", "1 → 0"], ["toggle bit 2", "x ^ mask", "00100", "10000", 2, "p", "1 → 0"], ["check bit 2", "x & mask", "00100", "00100", 2, "a", "not 0: it is set"]];
            let s = mid(273, 20, "x = 20", "w", 11) + mid(427, 20, "mask", "w", 11) + mid(581, 20, "result", "w", 11) + pos(5, 210, 38, 26) + pos(5, 364, 38, 26) + pos(5, 518, 38, 26);
            rows.forEach(([a, b, m, r, i, k, w], n) => { const y = 48 + n * 56; s += note(20, y + 12, a, k, "start", 11.4) + note(20, y + 28, b, "w", "start", 10.4) + bits("10100", 210, y, 26, { hl: { [i]: k } }) + bits(m, 364, y, 26, { one: "s", hl: { [i]: k } }) + arr(498, y + 14, 512, y + 14, k) + bits(r, 518, y, 26, { hl: { [i]: k } }) + mid(581, y + 43, w, k, 9.8); });
            return s + note(364, 147, "~mask: 0 only at bit 2", "", "start", 9.4);
        }, "mask = 1 << i. Only the marked column changes; for the check only it survives", "a"),

        "bm-lowbit": diagram("x & (x - 1) Removes the Lowest Set Bit", 252, () => {
            const side = (x, title, k, n, a, b, r, w1, w2, hl, w) => panel(x, 12, 336, 182, title, k) + note(x + 20, 72, w1, "w") + bits(a, x + 74, 54, 38, { hl: { [hl]: "a" } }) + note(x + 20, 106, w2, "w") + bits(b, x + 74, 88, 38) + seg(x + 20, 122, x + 316, 122, "s") + note(x + 20, 147, "AND", k) + bits(r, x + 74, 129, 38, { one: k }) + mid(x + 168, 182, w, k, 10.8);
            return side(14, "x = 40", "b", 6, "101000", "100111", "100000", "40", "39", 2, "bit 3 is gone, bit 5 stays: 32") + side(370, "x = 16", "g", 6, "010000", "001111", "000000", "16", "15", 1, "0: there was only one set bit");
        }, "Minus 1 flips the lowest 1 and everything below it. Result 0 (and x > 0) → power of 2", "a"),

        "bm-boolean-set": diagram("One Integer Holds Up to 32 Yes/No Answers", 218, () => {
            const p = [31, 30, 29, "…", 2, 1, 0], t = ["T", "F", "F", "…", "T", "T", "F"], b = ["1", "0", "0", "…", "1", "1", "0"], X = (i) => at(150, i, 78);
            let s = note(20, 24, "position") + note(20, 58, "booleans", "w") + note(20, 137, "one integer", "w");
            p.forEach((x, i) => { s += mid(X(i), 24, x) + (x === "…" ? mid(X(i), 58, "…", "w", 14) + mid(X(i), 137, "…", "w", 14) : card(150 + i * 78, 38, 72, 30, t[i], t[i] === "T" ? "g" : "s") + arr(X(i), 72, X(i), 112, t[i] === "T" ? "g" : "s") + card(150 + i * 78, 117, 72, 30, b[i], t[i] === "T" ? "g" : "s")); });
            return s;
        }, "Add i: seen |= 1 << i   •   Is i in the set?  (seen & (1 << i)) !== 0", "g"),

        "bm-subnet": diagram("One AND Tells If Two Devices Share a Network", 268, () => {
            const col = (x, name, d, b, r, rd, k, w) => mid(x + 98, 24, name, "w", 11.4) + bits(b, x, 34, 25, { h: 26 }) + bits("11100000", x, 66, 25, { one: "p", h: 26 }) + seg(x, 99, x + 194, 99, "s") + bits(r, x, 106, 25, { one: k, h: 26 }) + arr(x + 97, 138, x + 97, 158, k) + card2(x + 24, 162, 146, 42, `network ${rd}`, w, k);
            let s = note(14, 51, "device") + note(14, 83, "mask", "p") + note(14, 123, "AND");
            return s + col(76, "10.0.0.37", 37, "00100101", "00100000", 32, "g", "same network") + col(290, "10.0.0.60", 60, "00111100", "00100000", 32, "g", "same network") + col(504, "10.0.0.70", 70, "01000110", "01000000", 64, "r", "another network");
        }, "The mask keeps the network bits and removes the device bits. Shown: the last byte of each address", "p"),

        "bm-count-shift": diagram("Look at the Last Bit, Then Shift It Away", 330, () => {
            const rows = [["10110", 22, 0, 0], ["1011", 11, 1, 1], ["101", 5, 1, 2], ["10", 2, 0, 2], ["1", 1, 1, 3]];
            return mid(82, 22, "x", "w", 11) + mid(310, 22, "bits of x", "w", 11) + mid(500, 22, "x & 1", "w", 11) + mid(626, 22, "count so far", "w", 11) + rows.map(([b, x, l, c], i) => { const y = 34 + i * 48; return mid(82, y + 19, x, "w", 12) + bits(b, 180 + (5 - b.length) * 52, y, 52, { hl: { [b.length - 1]: "a" } }) + arr(442, y + 14, 468, y + 14, "a") + card(476, y, 48, 28, l, l ? "g" : "s") + mid(626, y + 19, c, l ? "g" : "", 12) + (i < 4 ? note(20, y + 42, "x >> 1", "p", "start", 9.8) + arr(82, y + 26, 82, y + 46, "p") : ""); }).join("");
        }, "22 has three set bits. The loop stops at x = 0, so leading zeros cost nothing", "g"),

        "bm-dp-shift": diagram("Every Number Reuses the Answer of Its Half", 258, () => {
            let s = card2(290, 20, 140, 44, "6 = 110", "dp[6] = 2", "b");
            const side = (x, n, b, l, k, r) => { const X = (i) => at(x + 60, i, 46); return arr(x + 152, 116, x < 300 ? 330 : 390, 68, "s") + mid(x + 152 + (x < 300 ? -26 : 26), 92, `${n} >> 1`, "p", 11) + note(x + 20, 139, n, "w", "start", 12) + bits(b, x + 60, 120, 46, { h: 30, hl: { 3: k } }) + mid(X(3), 166, "LSB", k) + mid(x + 130, 188, r, k, 11.4); };
            return s + side(50, 12, "1100", 0, "s", "dp[12] = 2 + 0 = 2") + side(390, 13, "1101", 1, "g", "dp[13] = 2 + 1 = 3");
        }, "dp[x] = dp[x >> 1] + (x & 1): only the last bit is new", "g"),

        "bm-xor-columns": diagram("Pairs Cancel in Every Column", 316, () => {
            const rows = [[4, "0100", "b"], [9, "1001", "p"], [7, "0111", "g"], [9, "1001", "p"], [4, "0100", "b"]], X = (i) => at(180, i, 70);
            let s = rows.map(([n, b, k], i) => mid(140, 33 + i * 34, n, k, 12.4) + bits(b, 180, 14 + i * 34, 70, { one: k })).join("");
            s += seg(120, 186, 460, 186, "s") + note(20, 206, "how many 1s?") + [2, 3, 1, 3].map((c, i) => mid(X(i), 206, `${c}: ${c % 2 ? "odd" : "even"}`, c % 2 ? "g" : "", 10.4)).join("") + mid(140, 236, "7", "g", 12.4) + bits("0111", 180, 218, 70, { one: "g" }) + note(20, 236, "XOR", "w");
            s += `<path d="M 470 28 C 520 28, 520 164, 470 164" fill="none" stroke="${P.b[0]}" stroke-width="1.6"/>` + `<path d="M 470 62 C 494 62, 494 130, 470 130" fill="none" stroke="${P.p[0]}" stroke-width="1.6"/>`;
            return s + note(522, 76, "4 ^ 4 = 0", "b", "start", 11) + note(522, 100, "9 ^ 9 = 0", "p", "start", 11) + note(522, 124, "only 7 is left", "g", "start", 11);
        }, "A column of the XOR is 1 exactly when it holds an odd number of 1s. Order does not matter", "g"),

        "bm-swap-flow": diagram("Split, Shift, Merge", 372, () => {
            const cw = 44, X = (x, i) => at(x, i, cw), hlE = { 1: "b", 3: "b", 5: "b" }, hlO = { 0: "a", 2: "a", 4: "a" }, M = 230, L = 56, R = 408;
            let s = note(20, 41, "n = 38", "w", "start", 11.4) + pos(6, M, 16, cw) + bits("100110", M, 22, cw, { hl: { ...hlE, ...hlO } }) + note(510, 41, "blue: even, amber: odd");
            s += arr(300, 56, 230, 84, "b") + arr(420, 56, 490, 84, "a") + note(214, 74, "n & evenMask", "b", "end") + note(508, 74, "n & oddMask", "a");
            s += bits("000100", L, 90, cw, { hl: hlE }) + bits("100010", R, 90, cw, { hl: hlO });
            [1, 3, 5].forEach((i) => { s += arr(X(L, i), 121, X(L, i - 1), 158, "b"); }); [0, 2, 4].forEach((i) => { s += arr(X(R, i), 121, X(R, i + 1), 158, "a"); });
            s += note(L + 6 * cw + 6, 144, "<< 1", "b", "start", 11.4) + note(R - 8, 144, ">> 1", "a", "end", 11.4) + bits("001000", L, 164, cw, { hl: { 0: "b", 2: "b", 4: "b" } }) + bits("010001", R, 164, cw, { hl: { 1: "a", 3: "a", 5: "a" } });
            s += arr(230, 198, 300, 244, "b") + arr(490, 198, 420, 244, "a") + card(330, 206, 60, 26, "OR", "g") + bits("011001", M, 250, cw, { hl: { 0: "b", 2: "b", 4: "b", 1: "a", 3: "a", 5: "a" } });
            return s + pos(6, M, 294, cw) + note(510, 269, "= 25", "g", "start", 12);
        }, "After the shifts the two groups stand on different positions, so OR loses nothing", "g"),

        "bm-swap-masks": diagram("One Hex Digit Describes Four Positions", 230, () => {
            const side = (x, title, b, d, k, pp, full) => panel(x, 12, 336, 160, title, k) + pos(4, x + 30, 62, 44) + bits(b, x + 30, 68, 44, { one: k, h: 32 }) + arr(x + 212, 84, x + 242, 84, k) + card(x + 248, 66, 60, 36, d, k, 15) + mid(x + 115, 122, pp, k, 10.6) + mid(x + 168, 152, full, "w", 12.4);
            return side(14, "EVEN MASK", "0101", "5", "b", "positions 2 and 0", "0x55555555") + side(370, "ODD MASK", "1010", "A", "a", "positions 3 and 1", "0xAAAAAAAA");
        }, "Eight hex digits × 4 bits = 32 bits. Position 3 is worth 8, position 1 is worth 2: 8 + 2 = 10 = A", "p"),
    };
})(H));

    /* chapter 20 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    const rect = (x, y, w, h, k, sw = 1.6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="${sw}"/>`;
    const dot = (x, y, k, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P[k][0]}" stroke="none"/>`;
    const poly = (pts, k, dash = "") => `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${dash ? "none" : P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    /* coordinate system with origin (x, y) and unit u: returns the drawing and the mapping */
    const axes = (x, y, u, nx, ny) => ({ X: (a) => x + a * u, Y: (b) => y - b * u, s: arr(x - 8, y, x + nx * u + 14, y, "s") + arr(x, y + 8, x, y - ny * u - 14, "s") + Array.from({ length: nx }, (_, i) => mid(x + (i + 1) * u, y + 15, i + 1, "", 9.4)).join("") + Array.from({ length: ny }, (_, i) => mid(x - 13, y - (i + 1) * u + 4, i + 1, "", 9.4)).join("") });
    /* seats on a circle */
    const ring = (n, cx, cy, R, f, r = 17) => Array.from({ length: n }, (_, i) => { const t = -Math.PI / 2 + (2 * Math.PI * i) / n, x = cx + R * Math.cos(t), y = cy + R * Math.sin(t), [label, k] = f(i); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x.toFixed(1), (y + 4).toFixed(1), label, k === "s" ? C.muted : C.text, 11.6); }).join("");
    const pt = (n, cx, cy, R, i) => { const t = -Math.PI / 2 + (2 * Math.PI * i) / n; return [cx + R * Math.cos(t), cy + R * Math.sin(t)]; };
    return {
        "mg-gcd": diagram("The Largest Square Tile That Fits Exactly", 268, () => {
            const u = 12, x = 40, y = 38;
            let s = rect(x, y, 144, 144, "b") + rect(x + 144, y, 144, 144, "b") + rect(x + 288, y, 72, 72, "g") + rect(x + 288, y + 72, 72, 72, "g");
            s += mid(x + 72, y + 76, "12 × 12", "b", 12) + mid(x + 216, y + 76, "12 × 12", "b", 12) + mid(x + 324, y + 40, "6 × 6", "g", 12) + mid(x + 324, y + 112, "6 × 6", "g", 12) + mid(x + 180, 26, "30", "w", 12) + mid(x - 18, y + 76, "12", "w", 12) + mid(x + 324, 200, "30 % 12 = 6", "a", 10.4);
            [["30 % 12 = 6", "two squares, 6 left", "a"], ["12 % 6 = 0", "nothing left", "a"], ["gcd = 6", "last tile size", "g"]].forEach(([a, b, k], i) => { s += card2(470, 34 + i * 58, 220, 42, a, b, k) + (i < 2 ? arr(580, 78 + i * 58, 580, 89 + i * 58, "s") : ""); });
            return s;
        }, "Cut off the largest squares, continue with the rest: gcd(30, 12) = gcd(12, 6) = gcd(6, 0) = 6", "g"),

        "mg-mod-circle": diagram("Modulo Walks Around a Circle", 292, () => {
            const cx = 190, cy = 126, R = 82;
            let s = ring(8, cx, cy, R, (i) => [i, i === 6 ? "a" : i === 3 ? "g" : [7, 0, 1, 2].includes(i) ? "p" : "s"]);
            for (let i = 6; i < 11; i++) { const [x, y] = pt(8, cx, cy, R + 27, i + 0.5); s += mid(x.toFixed(1), (y + 4).toFixed(1), `+${i - 5}`, i === 10 ? "g" : "p", 11); }
            s += note(74, 178, "start", "a", "end") + mid(cx, cy - 2, "8 seats", "w", 11) + mid(cx, cy + 14, "0 to 7");
            return s + card2(360, 40, 320, 44, "(6 + 5) % 8 = 3", "11 is one full round of 8 plus 3", "g") + card2(360, 100, 320, 44, "((3 - 5) % 8 + 8) % 8 = 6", "back again, safe for negative numbers", "p") + card2(360, 160, 320, 44, "-2 % 8", "-2 in JavaScript, 6 in Python", "r");
        }, "The remainder removes full rounds. Add n once more when a step can go below 0", "p"),

        "mg-float": diagram("Two Different Fractions, One Stored Number", 252, () => {
            const row = (y, f, d) => card(20, y, 230, 36, f, "b", 11.4) + arr(252, y + 18, 288, y + 18, "s") + note(296, y + 22, d, "w", "start", 11);
            let s = mid(135, 20, "exact fraction") + note(296, 20, "true decimal value") + row(30, "999999999 / 1000000000", "0.999999999") + row(90, "999999998 / 999999999", "0.999999998999999999");
            s += arr(490, 48, 536, 66, "r") + arr(490, 108, 536, 90, "r") + card2(540, 56, 160, 44, "0.999999999", "stored for both", "r");
            return s + note(20, 172, "as integer pairs", "g", "start", 11.4) + card(170, 154, 220, 30, "(999999999, 1000000000)", "g", 11) + mid(410, 173, "≠", "g", 14) + card(430, 154, 220, 30, "(999999998, 999999999)", "g", 11);
        }, "About 16 digits are stored; the two values differ only in the 18th. Keep ratios as integers", "a"),

        "mg-transform": diagram("Moving, Scaling and Turning Are Small Formulas", 306, () => {
            const T = [[0, 0], [2, 0], [2, 1]], u = 26;
            const col = (x, name, form, res, f, ox, oy, k) => { const m = ([a, b]) => [x + ox + a * u, oy - b * u]; return panel(x, 12, 220, 236, name, k) + arr(x + ox - (ox > 60 ? 70 : 8), oy, x + 206, oy, "s") + arr(x + ox, oy + 8, x + ox, 58, "s") + poly(T.map(m), "s", "4 3") + poly(T.map(f).map(m), k) + mid(x + 110, 220, form, "w", 11) + mid(x + 110, 238, res, k, 10.6); };
            return col(14, "TRANSLATE", "(x + 1, y + 2)", "(2, 1) → (3, 3)", ([a, b]) => [a + 1, b + 2], 50, 190, "b") + col(250, "SCALE", "(2x, 2y)", "(2, 1) → (4, 2)", ([a, b]) => [2 * a, 2 * b], 50, 190, "p") + col(486, "QUARTER TURN LEFT", "(-y, x)", "(2, 1) → (-1, 2)", ([a, b]) => [-b, a], 96, 190, "g");
        }, "Dashed: before. The same small formula is applied to every corner of an object", "a"),

        "mg-spiral-bounds": diagram("Each Side You Finish Moves One Boundary Inward", 304, () => {
            const cw = 66, x0 = 60, y0 = 48, V = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], K = [["b", "b", "b", "b"], ["r", "s", "s", "a"], ["p", "p", "p", "a"]];
            let s = V.map((r, i) => r.map((v, j) => card(x0 + j * cw, y0 + i * 52, 60, 44, v, K[i][j], 12)).join("")).join("");
            s += arr(x0 + 10, 38, x0 + 4 * cw - 16, 38, "b") + arr(x0 + 4 * cw + 6, 108, x0 + 4 * cw + 6, 192, "a") + arr(x0 + 3 * cw - 16, 208, x0 + 10, 208, "p") + arr(48, 140, 48, 108, "r");
            s += mid(x0 + 2 * cw, 26, "1", "b", 12) + mid(x0 + 4 * cw + 22, 154, "2", "a", 12) + mid(x0 + 1.5 * cw, 228, "3", "p", 12) + mid(34, 128, "4", "r", 12);
            [["1. right along the top row", "top++", "b"], ["2. down the right column", "right--", "a"], ["3. left along the bottom row", "bottom--", "p"], ["4. up the left column", "left++", "r"]].forEach(([a, b, k], i) => { s += note(392, 61 + i * 40, a, k, "start", 11.2) + card(610, 43 + i * 40, 88, 28, b, k, 11); });
            return s + note(392, 224, "left over: 6 7, a smaller rectangle", "w", "start", 11.2);
        }, "The unvisited cells always form the rectangle top..bottom × left..right", "g"),

        "mg-spiral-guard": diagram("One Row Left: Without the Check It Is Read Twice", 268, () => {
            const side = (x, title, k, third, out, w) => panel(x, 12, 336, 200, title, k) + note(x + 20, 81, "row 1") + cells([6, 7], x + 90, 60, 70, { k: "b", h: 34 }) + arr(x + 96, 108, x + 218, 108, "b") + note(x + 238, 112, "1. right", "b") + third + note(x + 20, 172, "output") + note(x + 90, 172, out, "w", "start", 12.4) + mid(x + 168, 198, w, k, 11);
            return side(14, "NO CHECK", "r", arr(154, 134, 110, 134, "r") + note(14 + 238, 138, "3. left", "r"), "… 6 7 6", "6 appears twice") + side(370, "if (top <= bottom)", "g", note(370 + 90, 138, "top = 2, bottom = 1", "g") + note(370 + 238, 138, "skip", "g"), "… 6 7", "the row was finished in step 1");
        }, "Steps 1 and 2 move the boundaries, so steps 3 and 4 must test them again", "a"),

        "mg-reverse-digits": diagram("Take the Last Digit, Append It to the Result", 266, () => {
            const X = [70, 230, 390, 580];
            let s = ["n", "digit = n % 10", "n / 10", "result × 10 + digit"].map((t, i) => mid(X[i] + (i === 3 ? 20 : 0), 24, t, "w", 11)).join("");
            [["573", 3, "57", "0 × 10 + 3", "3"], ["57", 7, "5", "3 × 10 + 7", "37"], ["5", 5, "0", "37 × 10 + 5", "375"]].forEach(([n, d, q, e, r], i) => { const y = 40 + i * 58;
                s += card(X[0] - 40, y, 80, 34, n, "b", 12.4) + arr(114, y + 17, 206, y + 17, "a") + card(X[1] - 20, y, 40, 34, d, "a", 12.4) + arr(254, y + 17, 346, y + 17, "s") + card(X[2] - 40, y, 80, 34, q, q === "0" ? "s" : "b", 12.4) + note(456, y + 21, e, "", "start", 11) + arr(552, y + 17, 578, y + 17, "g") + card(584, y, 80, 34, r, "g", 12.4) + (i < 2 ? curve(`M ${X[2]} ${y + 36} C ${X[2]} ${y + 50}, ${X[0]} ${y + 40}, ${X[0]} ${y + 54}`, "s", "4 3") : ""); });
            return s;
        }, "Stop at n = 0. One round per digit, so O(log N) rounds", "g"),

        "mg-reverse-limit": diagram("Ask Before Multiplying by 10", 286, () => {
            const row = (y, c, e, w, res, k) => card(20, y, 210, 44, c, k, 11.6) + arr(232, y + 22, 262, y + 22, k) + note(270, y + 18, e, "w", "start", 11) + note(270, y + 36, w) + pill(596, y + 6, 104, 32, res, k, 11.4);
            let s = note(20, 24, "MAX = 2147483647", "w", "start", 11.4) + note(270, 24, "MAX / 10 = 214748364, the remainder 7 is dropped");
            s += row(40, "result < 214748364", "214748363 × 10 + 9 = 2147483639", "even the digit 9 fits", "go on", "g") + row(104, "result = 214748364", "× 10 + 1 = 2147483641", "digit 2 would need n = 2463847412: impossible", "go on", "g") + row(168, "result > 214748364", "214748365 × 10 + 0 = 2147483650", "already above MAX with digit 0", "return 0", "r");
            return s;
        }, "The test uses only numbers that fit into 32 bits. The negative side: result < -214748364", "a"),

        "mg-same-slope": diagram("Equal Slope Is Not Enough, a Shared Point Is Needed", 318, () => {
            const a = axes(64, 214, 38, 5, 3), b = axes(420, 214, 38, 5, 3);
            let s = panel(14, 12, 336, 250, "SLOPE 1 TWICE, TWO LINES", "r") + panel(370, 12, 336, 250, "SLOPE 1 FROM ONE FOCAL POINT", "g") + a.s + b.s;
            s += seg(a.X(0.6), a.Y(0.6), a.X(3.2), a.Y(3.2), "b", "", 2) + seg(a.X(2.6), a.Y(0.6), a.X(5), a.Y(3), "a", "", 2) + [[1, 1], [2, 2]].map(([x, y]) => dot(a.X(x), a.Y(y), "b")).join("") + [[3, 1], [4, 2]].map(([x, y]) => dot(a.X(x), a.Y(y), "a")).join("");
            s += seg(b.X(0.6), b.Y(0.6), b.X(3.2), b.Y(3.2), "g", "", 2) + [[1, 1], [3, 3]].map(([x, y]) => dot(b.X(x), b.Y(y), "g")).join("") + dot(b.X(2), b.Y(2), "a", 8) + note(b.X(2) + 14, b.Y(2) + 6, "focal point", "a") + dot(b.X(4), b.Y(1), "s");
            return s + mid(182, 250, "4 points, but never more than 2 on a line", "r", 10.6) + mid(538, 250, "2 + the focal point = 3 on one line", "g", 10.6);
        }, "Same slope through the same point = same line. So count slopes per focal point", "g"),

        "mg-focal": diagram("One Focal Point, One Slope Counter", 352, () => {
            const a = axes(56, 268, 44, 5, 5);
            let s = a.s + seg(a.X(-0.1), a.Y(0.9), a.X(4.4), a.Y(5.4), "g", "", 2) + seg(a.X(1), a.Y(2), a.X(1), a.Y(0), "p", "4 3") + seg(a.X(1), a.Y(2), a.X(3), a.Y(1), "b", "4 3");
            s += [[0, 1], [2, 3], [4, 5]].map(([x, y]) => dot(a.X(x), a.Y(y), "g")).join("") + dot(a.X(1), a.Y(0), "p") + dot(a.X(3), a.Y(1), "b") + dot(a.X(1), a.Y(2), "a", 8) + note(a.X(1) - 8, a.Y(2) - 16, "(1, 2)", "a", "middle", 11);
            s += note(370, 36, "slopes from (1, 2)", "w", "start", 11.6);
            [["1/1", "(0, 1)  (2, 3)  (4, 5)", 3, "g"], ["vertical", "(1, 0)", 1, "p"], ["-1/2", "(3, 1)", 1, "b"]].forEach(([t, p, n, k], i) => { const y = 52 + i * 48; s += card(370, y, 90, 34, t, k) + note(474, y + 21, p, "w", "start", 11) + card(660, y, 40, 34, n, k, 12.4); });
            return s + card2(370, 206, 330, 46, "3 + 1 = 4 points", "largest count, plus the focal point itself", "a");
        }, "Repeat with every point as focal point and keep the largest count", "g"),

        "mg-slope-key": diagram("Four Steps to One Key per Slope", 300, () => {
            const row = (y, a, b, c, d, k1, k2) => card(20, y, 110, 34, a, "b", 11.6) + arr(132, y + 17, 288, y + 17, "p") + mid(208, y + 10, b, "p", 10.4) + card(292, y, 110, 34, c, k1, 11.6) + (d ? arr(404, y + 17, 556, y + 17, "a") + mid(478, y + 10, d, "a", 10.4) : arr(404, y + 17, 556, y + 17, "s")) + card(560, y, 130, 34, k2, "g", 11.6);
            let s = mid(75, 24, "(rise, run)", "w", 11) + mid(208, 24, "divide by GCD", "w", 11) + mid(478, 24, "run must be > 0", "w", 11) + mid(625, 24, "key", "w", 11);
            s += row(36, "(2, 4)", "÷ 2", "(1, 2)", "", "s", "(1, 2)") + row(86, "(13, 26)", "÷ 13", "(1, 2)", "", "s", "(1, 2)") + row(136, "(3, -6)", "÷ 3", "(1, -2)", "change both signs", "s", "(-1, 2)");
            return s + card(20, 192, 110, 34, "(3, 0)", "r", 11.6) + arr(132, 209, 556, 209, "r") + mid(344, 202, "run = 0: vertical, never divide", "r", 10.4) + card(560, 192, 130, 34, "(1, 0)", "g", 11.6);
        }, "Integers never round, the GCD removes multiples, the sign rule removes the last doubt", "g"),

        "mg-josephus-shift": diagram("After One Removal It Is the Same Game with New Numbers", 312, () => {
            const c1 = 130, c2 = 380, cy = 142, R = 74, old = [0, 1, 2, 3, 4], nw = { 3: 0, 4: 1, 0: 2, 1: 3 };
            let s = mid(c1, 26, "circle of 5, k = 3", "w", 11.4) + ring(5, c1, cy, R, (i) => [old[i], i === 2 ? "r" : "b"]) + mid(c1, cy - 4, "count 0, 1, 2") + mid(c1, cy + 14, "2 leaves", "r", 11);
            const [x2, y2] = pt(5, c1, cy, R, 2); s += seg(x2 - 12, y2 - 12, x2 + 12, y2 + 12, "r", "", 2.2) + seg(x2 - 12, y2 + 12, x2 + 12, y2 - 12, "r", "", 2.2);
            s += arr(236, cy, 278, cy, "g") + mid(c2, 26, "circle of 4: new numbers", "w", 11.4) + ring(5, c2, cy, R, (i) => (i === 2 ? ["", "s"] : [nw[i], i === 3 ? "a" : "g"])) + mid(c2, cy - 4, "3 is the new") + mid(c2, cy + 14, "start: 0", "a", 11);
            s += note(500, 50, "new", "g", "start", 11.4) + note(560, 50, "old = (new + 3) % 5", "b", "start", 11.4);
            [[0, 3], [1, 4], [2, 0], [3, 1]].forEach(([n, o], i) => { s += card(500, 62 + i * 40, 36, 30, n, i ? "g" : "a", 12) + arr(540, 77 + i * 40, 574, 77 + i * 40, "s") + card(578, 62 + i * 40, 36, 30, o, "b", 12) + (n + 3 >= 5 ? note(624, 81 + i * 40, "wraps", "p") : ""); });
            return s + mid(255, 250, "the smaller game ends with its number 0, which is person 3 here", "w", 11);
        }, "josephus(5, 3) = (josephus(4, 3) + 3) % 5 = (0 + 3) % 5 = 3", "g"),

        "mg-josephus-grow": diagram("Follow the Survivor Back Through the Circle Sizes", 318, () => {
            const S = [0, 1, 1, 0, 3], calc = ["base case", "(0 + 3) % 2", "(1 + 3) % 3", "(1 + 3) % 4", "(0 + 3) % 5"];
            return mid(70, 22, "size i", "w", 11) + mid(330, 22, "positions in the circle", "w", 11) + mid(610, 22, "survivor", "w", 11) + S.map((v, r) => { const y = 32 + r * 48; return mid(70, y + 20, r + 1, "w", 12.4) + cells(Array.from({ length: r + 1 }, (_, i) => i), 190, y, 58, { k: "s", hl: { [v]: "g" } }) + note(500, y + 20, calc[r], "", "start", 10.6) + card(626, y, 40, 32, v, "g", 12.4) + (r < 4 ? arr(646, y + 34, 646, y + 46, "g") : ""); }).join("");
        }, "Green is always the same person; only the numbering changes. One variable is enough", "g"),

        "mg-triangle-parity": diagram("Write 0 for Even and the Pattern Appears", 372, () => {
            const V = [[1, 2, 3, 2], [1, 3, 6, 7], [1, 4, 10, 16], [1, 5, 15, 30], [1, 6, 21, 50], [1, 7, 28, 77], [1, 8, 36, 112], [1, 9, 45, 156]];
            let s = mid(40, 24, "row", "w", 11) + mid(186, 24, "first four values", "w", 11) + mid(444, 24, "even = 0, odd = 1", "w", 11) + mid(640, 24, "first even", "w", 11);
            V.forEach((r, i) => { const y = 34 + i * 35, f = r.findIndex((x) => x % 2 === 0), k = i < 4 ? "b" : "p"; s += mid(40, y + 18, i + 3, k, 12) + cells(r, 82, y, 54, { k: "s", h: 27 }) + arr(306, y + 14, 334, y + 14, "s") + cells(r.map((x) => x % 2), 342, y, 54, { k, h: 27, hl: { [f]: "a" } }) + mid(640, y + 18, `position ${f + 1}`, "a", 11); });
            return s + seg(570, 38, 570, 170, "b", "", 2) + seg(570, 178, 570, 310, "p", "", 2);
        }, "Rows 7 to 10 repeat rows 3 to 6: positions 2, 3, 2, 4 and then again", "a"),

        "mg-triangle-cycle": diagram("Four Values Decide the Next Four, So the Cycle Never Breaks", 330, () => {
            const X = (i) => at(40, i, 64);
            let s = mid(165, 26, "row 3 decides row 4", "w", 11.4) + cells([1, 0, 1, 0], 40, 42, 64, { k: "b" }) + cells([1, 1, 0, 1], 40, 150, 64, { k: "g" });
            for (let j = 0; j < 4; j++) for (let i = Math.max(0, j - 2); i <= j; i++) s += arr(X(i) + (j - i) * 5, 77, X(j) - (j - i) * 12, 146, j === 3 ? "a" : "s");
            s += mid(165, 208, "position 4: 0 + 1 + 0 = 1, odd", "a", 10.6) + mid(165, 228, "no arrow comes from further right") + mid(165, 248, "first 0 at position 3", "g", 10.6);
            const N = [[500, 20, "1010", "rows 3, 7, 11", "position 2"], [572, 108, "1101", "rows 4, 8, 12", "position 3"], [500, 196, "1000", "rows 5, 9, 13", "position 2"], [356, 108, "1110", "rows 6, 10, 14", "position 4"]].map(([x, y, b, r, p], i) => box(x - 10, y, 132, 58, i % 2 ? "p" : "b", 9) + txt(x + 56, y + 19, b, C.text, 13) + mid(x + 56, y + 35, r) + mid(x + 56, y + 50, p, "a", 10.4)).join("");
            return s + N + arr(610, 80, 628, 104, "g") + arr(628, 168, 610, 192, "g") + arr(502, 192, 470, 170, "g") + arr(470, 104, 502, 82, "g");
        }, "n odd → 2  •  n a multiple of 4 → 3  •  other even n → 4", "g"),
    };
})(H));

    /* chapter 21 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => ({
    "rc-map": diagram("Twenty Patterns, Five Ways to Save Work", 330, () => {
        const col = (i, title, k, list, why) => { const x = 14 + i * 140; return panel(x, 12, 132, 262, title, k) + list.map((t, j) => card(x + 8, 54 + j * 36, 116, 29, t, k, 10.4)).join("") + why.map((w, j) => mid(x + 66, 248 + j * 15, w, "", 9.6)).join(""); };
        return col(0, "SKIP", "a", ["two pointers", "fast and slow", "binary search", "greedy"], ["the rest", "cannot matter"]) + col(1, "REMEMBER", "b", ["hash map", "prefix sums", "sliding window", "trie", "DP"], ["already", "computed"]) + col(2, "KEEP AN ORDER", "g", ["linked list", "stack", "heap", "intervals", "sorting"], ["the next one", "is at hand"]) + col(3, "EXPLORE", "p", ["recursion", "trees", "graphs", "backtracking"], ["one step,", "then the rest"]) + col(4, "USE A RULE", "r", ["bits", "math"], ["no simulation", "needed"]);
    }, "Name the repeated work first: the pattern follows from it", "p"),
    "rc-confuse": diagram("One Question Separates Each Pair", 300, () => {
        const row = (y, q, a1, b1, a2, b2) => card(20, y, 270, 40, q, "p", 11) + arr(294, y + 20, 322, y + 20, "s") + card2(326, y - 2, 182, 44, b1, a1, "b") + card2(518, y - 2, 182, 44, b2, a2, "g");
        return row(18, "Can numbers be negative?", "no", "sliding window", "yes", "prefix sums and a map") + row(76, "Can the best step now hurt later?", "never, with a reason", "greedy", "yes, one example is enough", "dynamic programming") + row(134, "What is wanted?", "all solutions", "backtracking", "the number or the best", "dynamic programming") + row(192, "Does every step cost the same?", "yes", "BFS", "no, but never negative", "Dijkstra");
    }, "Not sure? Try both ideas on an input of four elements", "a"),
    "rc-tradeoff": diagram("One Problem, Three Prices: Pair With a Given Sum", 262, () => {
        const row = (y, name, need, t, k, m, mk) => card2(18, y, 160, 46, name, need, k) + note(196, y + 19, "time") + note(196, y + 39, "memory") + box(250, y + 6, t[0], 14, k, 4) + note(258 + t[0], y + 18, t[1], k) + (m[0] ? box(250, y + 27, m[0], 14, mk, 4) : "") + note((m[0] ? 258 : 250) + m[0], y + 39, m[1], m[0] ? mk : "g");
        return row(16, "Nested loops", "any array", [340, "N^2 = 1,000,000"], "r", [0, "none"], "s") + row(80, "Hash map", "any array", [34, "N = 1,000"], "g", [34, "up to N = 1,000 entries"], "a") + row(144, "Two pointers", "sorted array", [34, "N = 1,000"], "g", [0, "none"], "s");
    }, "For N = 1,000 (bars not to scale). Order in the input is worth as much as memory", "a"),
}))(H));

    /* chapter 22 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => ({
    "ap-routine": diagram("The Slow Solution Is a Step, Not a Failure", 256, () => {
        const a = [["1 Restate", "one example", "b"], ["2 Clarify", "empty? sorted?", "b"], ["3 Limits", "how large is N?", "b"], ["4 Slow way", "and its cost", "a"]], z = [["5 Repeated work", "name it", "a"], ["6 Pattern", "and invariant", "p"], ["7 Trace", "edge cases too", "g"]];
        let s = a.map(([t, u, k], i) => card2(18 + i * 176, 26, 148, 48, t, u, k) + (i < 3 ? arr(168 + i * 176, 50, 190 + i * 176, 50, "s") : "")).join("");
        s += arr(620, 76, 620, 122, "a") + z.map(([t, u, k], i) => card2(546 - i * 176, 126, 148, 48, t, u, k) + (i < 2 ? arr(544 - i * 176, 150, 522 - i * 176, 150, k === "g" ? "g" : "s") : "")).join("");
        return s + curve("M 268 178 C 268 204, 620 204, 620 179", "r", "5 4") + mid(120, 154, "an example breaks it?", "r") + mid(120, 170, "back to step 5", "r");
    }, "Say steps 1 to 6 aloud before you write the first line of code", "g"),
    "ap-limits": diagram("The Input Size Points to the Pattern", 306, () => {
        const rows = [["10", "N!", "permutations", "r"], ["20", "2^N", "subsets, backtracking", "r"], ["500", "N^3", "three loops, interval DP", "a"], ["5,000", "N^2", "all pairs, 2D DP", "a"], ["100,000", "N log N", "sorting, heap", "b"], ["1,000,000", "N", "one pass: window, map, stack", "g"], ["1,000,000,000", "log N", "binary search, bits, formula", "g"]];
        return mid(88, 22, "N up to", "w") + mid(256, 22, "you can afford", "w") + mid(520, 22, "think of", "w") + rows.map(([n, c, t, k], i) => card(18, 32 + i * 31, 140, 25, n, "s", 11) + arr(162, 44 + i * 31, 192, 44 + i * 31, k) + card(196, 32 + i * 31, 120, 25, c, k, 11.4) + arr(320, 44 + i * 31, 350, 44 + i * 31, k) + card(354, 32 + i * 31, 346, 25, t, k, 11)).join("");
    }, "Rule of thumb: about 100 million simple steps fit into one second", "p"),
    "ap-tree": diagram("Four Questions That Find the Pattern", 316, () => {
        const rows = [["Neighbours in a row?", "subarray, substring", [["window", "condition grows"], ["prefix sums", "sums, any sign"], ["stack", "next larger"]], "b"], ["Two values or a position?", "pair, search", [["hash map", "unsorted"], ["two pointers", "sorted pair"], ["binary search", "yes/no flips once"]], "a"], ["Things that are connected?", "grid, tree, network", [["BFS", "fewest steps"], ["DFS / union-find", "groups"], ["Dijkstra", "different costs"]], "p"], ["A choice at each step?", "take it or leave it", [["backtracking", "list them all"], ["DP", "count or best"], ["greedy", "provably safe"]], "g"]];
        return rows.map(([q, s, l, k], i) => { const y = 14 + i * 62; return card2(18, y, 210, 46, q, s, k) + arr(232, y + 23, 262, y + 23, k) + l.map(([a, b], j) => card2(266 + j * 148, y, 138, 46, a, b, k)).join(""); }).join("");
    }, "Smallest or largest again and again while data changes: add a heap to any of them", "a"),
}))(H));

    /* chapter 23 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => {
    const at = (x0, i, cw) => x0 + i * cw + (cw - 6) / 2;
    return {
        "mm-border": diagram("Binary Search Looks for a Border, Not for a Value", 250, () => {
            const v = ["no", "no", "no", "no", "yes", "yes", "yes"], c = (i) => at(130, i, 78);
            const row = (y, l, r, m, w) => note(18, y + 21, w, "w") + cells(v, 130, y, 78, { k: "s", hl: Object.fromEntries(v.map((x, i) => [i, i < l || i > r ? "s" : i === m ? "a" : x === "yes" ? "g" : "b"])) }) + (l === m ? "" : mid(c(l), y + 47, "left", "b")) + mid(c(m), y + 47, l === m ? "left, mid" : "mid", "a") + mid(c(r), y + 47, "right", "g");
            return row(10, 0, 6, 3, "mid = no") + row(74, 4, 6, 5, "mid = yes") + row(138, 4, 5, 4, "mid = yes");
        }, "Next step: right = mid, so left = right = the first yes. Only the yes/no question changes", "g"),
        "mm-report": diagram("One Tree Node Asks Two Questions and Gives One Report", 262, () => {
            const N = { r: [360, 50, "A", "a"], l: [250, 122, "B", "b"], q: [470, 122, "C", "b"], x: [190, 184, "D", "s"] };
            return net(N, [["r", "l"], ["r", "q"], ["l", "x"]], false, 20) + arr(232, 98, 318, 44, "g") + arr(488, 98, 402, 44, "g") + mid(226, 70, "height 2", "g", 11) + mid(494, 70, "height 1", "g", 11) + arr(360, 28, 360, 10, "g") + note(376, 20, "report: 1 + max(2, 1) = 3", "g", "start", 11) + note(30, 126, "B: one level below it", "") + note(506, 126, "C: a leaf", "") + mid(480, 186, "difference 2 - 1 = 1: still balanced", "p", 11);
        }, "Trust the two reports, combine them, pass one on: never follow the calls down", "a"),
        "mm-wave": diagram("BFS Is a Wave, DFS Is a Finger", 262, () => {
            const g = (x, t, k, m, w) => panel(x, 12, 336, 194, t, k) + m.map((r, i) => r.map((v, j) => card(x + 72 + j * 50, 50 + i * 36, 44, 30, String(v), v === 0 || v === 1 && k === "g" ? "a" : v <= (k === "b" ? 2 : 6) ? k : "s", 12)).join("")).join("") + mid(x + 168, 201, w, "", 10);
            return g(14, "BFS: DISTANCE FROM THE START", "b", [[0, 1, 2, 3], [1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6]], "all 1s before any 2") + g(370, "DFS: ORDER OF VISITS", "g", [[1, 2, 3, 4], [8, 7, 6, 5], [9, 10, 11, 12], [16, 15, 14, 13]], "one path until it is stuck");
        }, "Fewest steps → wave  •  Full exploration, paths, undoing → finger", "p"),
        "mm-dp-arrows": diagram("Arrows Into One DP Cell Give You Formula, Order and Memory", 246, () => {
            const T = [[1, 1, 1, 1], [1, 2, 3, 4], [1, 3, 6, ""]];
            let s = T.map((r, i) => r.map((v, j) => card(24 + j * 74, 22 + i * 58, 62, 40, String(v), i === 2 && j === 2 ? "g" : (i === 1 && j === 2) || (i === 2 && j === 1) ? "a" : "s", 13)).join("")).join("");
            s += arr(203, 122, 203, 134, "a") + arr(161, 158, 169, 158, "a");
            [["Formula", "above + left: 3 + 3 = 6", "g"], ["Order", "top to bottom, left to right", "p"], ["Memory", "only the row above: keep one row", "b"]].forEach(([a, b, k], i) => { s += card(346, 22 + i * 58, 96, 40, a, k, 11.6) + note(456, 46 + i * 58, b, "w", "start", 10.8); });
            return s;
        }, "Cannot draw the arrows? Then the state is missing a piece of information", "a"),
        "mm-negative": diagram("One Negative Number Breaks the Window", 276, () => {
            const side = (x, t, k, n, words) => { let h = 0; const pts = [0, ...n.map((v) => (h += v))], X = (i) => x + 60 + i * 72, Y = (v) => 178 - v * 11; let s = panel(x, 12, 336, 206, t, k) + seg(x + 40, 180, x + 300, 180, "s"); pts.forEach((v, i) => { if (i) s += seg(X(i - 1), Y(pts[i - 1]), X(i), Y(v), pts[i] < pts[i - 1] ? "r" : k, "", 2.4); }); pts.forEach((v, i) => { s += box(X(i) - 4, Y(v) - 4, 8, 8, k, 4) + mid(X(i), Y(v) - 10, v, "w", 11); }); return s + mid(x + 168, 205, words, k, 10.8); };
            return side(14, "[3, 2, 4]", "g", [3, 2, 4], "only up: larger window, larger sum") + side(370, "[3, -2, 4]", "a", [3, -2, 4], "up and down: no direction to trust");
        }, "Heights are prefix sums. When they can fall, look the needed height up in a map", "p"),
    };
})(H));

    /* chapter 24 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => ({
    "tt-mid": diagram("left = mid Needs the Upper Middle", 256, () => {
        const side = (x, t, k, m, f, a, b) => panel(x, 12, 336, 190, t, k) + mid(x + 168, 62, f, "p", 11.4) + card(x + 98, 88, 64, 36, "4", m === 4 ? "a" : "b", 13) + card(x + 174, 88, 64, 36, "5", m === 5 ? "a" : "b", 13) + mid(x + 130, 82, "left", "b") + mid(x + 206, 82, "right", "b") + mid(m === 4 ? x + 130 : x + 206, 142, "mid", "a", 11) + mid(x + 168, 168, a, "w", 11) + mid(x + 168, 188, b, k, 11.4);
        return side(14, "LOWER MIDDLE", "r", 4, "(4 + 5) / 2 = 4.5 → 4", "left = mid = 4", "nothing changed: endless loop") + side(370, "UPPER MIDDLE", "g", 5, "(4 + 5 + 1) / 2 = 5", "left = mid = 5", "left = right: the loop ends");
    }, "right = mid goes with the lower middle, left = mid with the upper one", "a"),
    "tt-debug": diagram("The First Wrong Line Is the Bug, Not the Last One", 232, () => {
        const v = [["1", "0 0  sum 2", "0 0  sum 2"], ["2", "0 1  sum 3", "0 1  sum 3"], ["3", "0 2  sum 7", "1 2  sum 5"], ["4", "0 3  sum 8", "1 3  sum 6"], ["5", "0 4  sum 9", "2 4  sum 6"]];
        return note(18, 44, "step", "") + note(18, 88, "printed", "w") + note(18, 140, "drawing", "w") + v.map(([n, a, b], i) => { const x = 100 + i * 122, k = i < 2 ? "g" : i === 2 ? "r" : "s"; return mid(x + 56, 44, n, "w", 11.4) + card(x, 66, 112, 36, a, k, 11) + card(x, 118, 112, 36, b, i < 2 ? "g" : i === 2 ? "a" : "s", 11) + mid(x + 56, 174, i < 2 ? "same" : i === 2 ? "the bug is here" : "consequence", i < 2 ? "g" : i === 2 ? "r" : "", 10); }).join("");
    }, "Here [2, 1, 4, 1, 1] with limit 6: the window did not shrink in step 3", "r"),
}))(H));

    /* chapter 26 */
    Object.assign(DIAGRAMS, (({ C, P, box, txt, note, mid, card, card2, panel, pill, seg, arr, curve, cells, net, diagram }) => ({
    "nx-repeat": diagram("Four Short Repeats Beat One Long Evening", 246, () => {
        const v = [[0, 20, 60, "b"], [1, 10, 130, "a"], [3, 5, 230, "a"], [7, 5, 390, "a"], [21, 5, 640, "g"]];
        return seg(30, 156, 690, 156, "s") + note(30, 24, "minutes", "") + v.map(([d, m, x, k], i) => box(x - 22, 156 - m * 5, 44, m * 5, k, 5) + mid(x, 148 - m * 5, m, k, 12) + mid(x, 174, `day ${d}`, "w", 11) + mid(x, 190, i ? `repeat ${i}` : "solve", "", 10)).join("");
    }, "45 minutes in total, spread over three weeks, instead of forgetting it after two days", "g"),
}))(H));

    /* Node: export for check-diagrams.js. Browser: fill the placeholders. */
    if (typeof document === "undefined") {
        module.exports = DIAGRAMS;
        return;
    }
    const lazy = document.body.dataset.lazy === "topics";
    const draw = (root) => root.querySelectorAll(".cs-diagram[data-cs-diagram]").forEach((el) => {
        const spec = DIAGRAMS[el.dataset.csDiagram];
        if (!spec && (el.childElementCount || lazy)) return undefined; // drawn by another diagram file on the same page
        if (!spec) return console.error(`Unknown diagram: ${el.dataset.csDiagram}`);
        el.innerHTML = `<div class="cs-diagram-title">${esc(spec.title)}</div><div class="cs-diagram-stage">${spec.render()}</div>`;
    });
    /* dsa-study.js draws the diagrams of a topic when the topic is opened */
    if (lazy) (window.DSA_DIAGRAM_HYDRATORS ||= []).push(draw);
    else draw(document);
})();
