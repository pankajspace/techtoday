/* ==========================================================================
   JavaScript Course - whiteboard SVG diagrams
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

    /* ==== Diagrams: "key": diagram(title, height, draw, takeaway, colour) */
    const DIAGRAMS = {
        /* ---- 1. What JavaScript is */
        "engine-inside-runtime": diagram("The Engine Runs Your Code — the Runtime Adds fetch, Timers and the DOM", 304, () =>
            panel(18, 12, 684, 236, "RUNTIME — BROWSER OR NODE.JS", "b") +
            card2(34, 52, 208, 44, "Web / Node APIs", "fetch · setTimeout · DOM · fs", "b") +
            card2(256, 52, 208, 44, "Event loop", "runs the next waiting job", "a") +
            card2(478, 52, 208, 44, "Task + microtask queues", "callbacks wait here", "b") +
            panel(34, 110, 652, 126, "JAVASCRIPT ENGINE — V8, SPIDERMONKEY, JAVASCRIPTCORE", "p") +
            card(50, 152, 92, 36, "Parser", "p") + arr(142, 170, 160, 170, "p") +
            card(164, 152, 100, 36, "Bytecode", "p") + arr(264, 170, 282, 170, "p") +
            card(286, 152, 140, 36, "JIT machine code", "g") +
            card(456, 152, 100, 36, "Call stack", "b") +
            card(568, 152, 104, 36, "Heap + GC", "b") +
            mid(238, 212, "your code: text → bytecode → fast machine code") +
            mid(564, 212, "where calls and objects live"),
            "setTimeout, fetch and the DOM come from the runtime — the engine alone only knows pure ECMAScript", "b"),

        "source-to-machine-code": diagram("From Text to Machine Code — Hot Functions Get Compiled, Surprises Fall Back", 222, () => {
            const xs = [24, 164, 304, 444, 584];
            const steps = [["add(1, 2)", "source text", "b"], ["Parse", "syntax tree", "p"], ["Bytecode", "starts quickly", "p"], ["Run + watch", "hot? which types?", "a"], ["Machine code", "assumes numbers", "g"]];
            return steps.map(([label, sub, k], i) =>
                card2(xs[i], 40, 112, 46, label, sub, k) + (i < 4 ? arr(xs[i] + 112, 63, xs[i] + 136, 63, i === 3 ? "g" : "a") : "")).join("") +
                mid(220, 28, "syntax error? the file stops here", "r") +
                mid(640, 28, "only for hot code", "g") +
                curve("M 640 90 C 640 142, 360 142, 360 94", "r", "5 4") +
                mid(500, 152, 'add("1", 2): a string arrives → deoptimise, fall back', "r");
        }, "Keep a function's argument types stable — the fast machine code is valid only while they are", "a"),

        /* ---- 2. Values and types */
        "primitive-or-object-typeof": diagram("Every Value Is a Primitive or an Object — and typeof Is Wrong Twice", 270, () => {
            const cell = (x, y, w, v, t, k = "b") => card(x, y, w, 26, v, k, 11) + mid(x + w / 2, y + 40, t, k === "r" ? "r" : "");
            return card(310, 12, 100, 28, "a value", "a") + arr(322, 42, 240, 58, "s") + arr(398, 42, 566, 58, "s") +
                note(30, 30, "under each value: what typeof returns") +
                panel(18, 62, 424, 150, "7 PRIMITIVES — IMMUTABLE", "b") +
                cell(30, 102, 94, '"hi"', '"string"') + cell(132, 102, 94, "42", '"number"') + cell(234, 102, 94, "42n", '"bigint"') + cell(336, 102, 94, "true", '"boolean"') +
                cell(30, 156, 94, "undefined", '"undefined"') + cell(132, 156, 118, 'Symbol("id")', '"symbol"') + cell(258, 156, 70, "null", '"object" ✗', "r") +
                note(338, 173, "use x === null", "g") +
                panel(456, 62, 246, 150, "OBJECTS — MUTABLE", "b") +
                cell(468, 102, 100, "{ }", '"object"') + cell(580, 102, 110, "() => {}", '"function"') +
                cell(468, 156, 100, "[1, 2]", '"object" ✗', "r") +
                note(580, 173, "use Array.isArray", "g");
        }, 'typeof null and typeof [] both say "object" — check x === null and Array.isArray(x) instead', "r"),

        "plus-joins-minus-converts": diagram("With a String, + Joins — Every Other Operator Converts to Numbers", 244, () => {
            const side = (x, title, k, op, hint, conv, res, word) =>
                panel(x, 12, 336, 172, title, k) +
                card(x + 24, 54, 64, 30, '"5"', "b") + mid(x + 108, 74, op, "w", 13) + card(x + 128, 54, 64, 30, "3", "b") +
                note(x + 208, 73, hint, k) +
                arr(x + 108, 90, x + 108, 112, "a") +
                card(x + 24, 118, 168, 32, conv, "p") + arr(x + 192, 134, x + 216, 134, "g") + card(x + 220, 118, 92, 32, res, "g") +
                mid(x + 108, 168, "the other side is converted") + mid(x + 266, 168, word, "g");
            return side(18, '"5" + 3', "a", "+", "one side is text", 'String(3) → "3"', '"53"', "joined") +
                side(366, '"5" - 3', "b", "-", "numbers only", 'Number("5") → 5', "2", "subtracted");
        }, '1 + 2 + "3" gives "33": + works left to right, so 1 + 2 = 3 first, then 3 + "3" joins', "p"),

        /* ---- 3. Variables and scope */
        "var-function-let-block": diagram("let and const Stay Inside Their Block — var Leaks to the Whole Function", 270, () =>
            panel(18, 12, 684, 202, "FUNCTION SCOPE — function check() { … }", "b") +
            panel(40, 54, 290, 146, "BLOCK SCOPE — if (true) { … }", "p") +
            pill(60, 98, 250, 30, "var a = 1", "a", 11.4) + pill(60, 146, 250, 30, "let b = 2", "b", 11.4) +
            arr(312, 113, 414, 113, "a") +
            note(420, 86, "a belongs to the whole function", "a") +
            card(420, 98, 262, 30, "console.log(a)  →  1", "g") +
            card(420, 146, 262, 30, "console.log(b)  →  ReferenceError", "r") +
            note(420, 194, "b ended with the block's }", "r"),
            "Use const by default and let when you must reassign — both are block-scoped; avoid var", "g"),

        "tdz-timeline": diagram("Hoisted but Not Ready — let Sits in the Dead Zone Until Its Line Runs", 242, () =>
            note(18, 62, "var nick", "w", "start", 11.4) + note(18, 118, "let age", "w", "start", 11.4) +
            card(130, 40, 294, 36, "undefined — a silent wrong value", "a", 11) + card(436, 40, 264, 36, "'Ada'", "g") +
            card(130, 96, 294, 36, "dead zone — ReferenceError", "r", 11) + card(436, 96, 264, 36, "36", "g") +
            seg(430, 30, 430, 150, "s", "4 4") +
            arr(130, 156, 698, 156, "s") +
            note(130, 174, "scope starts: both names exist") + mid(430, 174, "declaration line runs", "w") + note(700, 174, "time →", "", "end"),
            "Both names exist from the first line of the scope — only var lets you read one too early", "a"),

        /* ---- 4. Operators and equality */
        "strict-vs-loose-steps": diagram('5 == "5" Is true Because == Converts First — === Stops at the Type Check', 240, () => {
            const lane = (y, name, first, k) =>
                note(18, y + 27, name, k, "start", 11.4) +
                card2(96, y, 124, 44, first, "number vs string", "b") + arr(220, y + 22, 244, y + 22, "a") +
                card2(248, y, 124, 44, "same type?", "no", "p") + arr(372, y + 22, 396, y + 22, "a");
            return lane(20, "strict", '5 === "5"', "g") +
                card2(400, 20, 124, 44, "false", "stops here", "g") + note(540, 46, "nothing is converted", "g") +
                lane(92, "loose", '5 == "5"', "a") +
                card2(400, 92, 124, 44, 'Number("5")', "string → 5", "a") + arr(524, 114, 548, 114, "a") +
                card2(552, 92, 150, 44, "5 == 5", "true", "g") +
                mid(360, 166, 'other == rules: null == undefined is true · true → 1 · [] → ""');
        }, 'Use === everywhere. The one useful == is x == null, which means "null or undefined"', "g"),

        "or-vs-nullish-table": diagram("|| Replaces Every Falsy Value — ?? Replaces Only null and undefined", 252, () => {
            const rows = [["0", '"fallback" — the 0 is lost', "r", "0 — kept", "g"], ['""', '"fallback" — the "" is lost', "r", '"" — kept', "g"],
                ["null", '"fallback"', "b", '"fallback"', "b"], ["undefined", '"fallback"', "b", '"fallback"', "b"]];
            return mid(105, 32, "x", "w", 11) + mid(315, 32, 'x || "fallback"', "w", 11) + mid(575, 32, 'x ?? "fallback"', "w", 11) +
                rows.map(([x, or, ok, nn, nk], i) => {
                    const y = 44 + i * 38;
                    return card(40, y, 130, 30, x, "s", 11.4) + card(200, y, 230, 30, or, ok, 11) + card(460, y, 230, 30, nn, nk, 11);
                }).join("");
        }, "For a default value use ?? — count || 10 turns a real 0 into 10", "g"),

        /* ---- 5. Strings and numbers */
        "float-nearest-slot": diagram("0.1 + 0.2 Lands One Slot Above 0.3 — a Float Can Hold Only Certain Values", 234, () => {
            const ticks = [[140, "0.299999999999999933"], [360, "0.299999999999999989"], [580, "0.300000000000000044"]];
            return card2(296, 16, 128, 44, "0.3", "is stored here", "b") + arr(360, 60, 360, 94, "b") +
                card2(516, 16, 128, 44, "0.1 + 0.2", "is rounded to here", "a") + arr(580, 60, 580, 94, "a") +
                mid(140, 84, "next slot down") +
                arr(40, 104, 684, 104, "s") +
                ticks.map(([x, v], i) => seg(x, 97, x, 111, i === 2 ? "a" : i === 1 ? "b" : "s", "", 2.4) + mid(x, 128, v, i === 2 ? "a" : i === 1 ? "b" : "", 9.8)).join("") +
                seg(360, 146, 580, 146, "r") + seg(360, 141, 360, 151, "r") + seg(580, 141, 580, 151, "r") +
                mid(470, 166, "one slot apart, so 0.1 + 0.2 === 0.3 is false", "r");
        }, "Store money as whole cents: 10 + 20 === 30 is always exact", "g"),

        "slice-report-pdf": diagram('Slicing "report-2026.pdf" — Count From the Front, or From the End With a Minus', 232, () => {
            const chars = [..."report-2026.pdf"];
            const hl = { 6: "p" };
            for (let i = 0; i < 6; i++) hl[i] = "a";
            for (let i = 11; i < 15; i++) hl[i] = "g";
            const bracket = (a, b, k) => seg(30 + a * 44, 122, 30 + b * 44 + 38, 122, k) + seg(30 + a * 44, 117, 30 + a * 44, 122, k) + seg(30 + b * 44 + 38, 117, 30 + b * 44 + 38, 122, k);
            return note(30, 22, "index from the front") + note(688, 22, "index from the end", "", "end") +
                cells(chars, 30, 48, 44, { k: "b", hl, idx: true, h: 34 }) +
                chars.map((_, i) => mid(49 + i * 44, 100, i - 15, "", 9.4)).join("") +
                bracket(0, 5, "a") + mid(159, 142, 'slice(0, 6) → "report"', "a") + mid(159, 160, "end index 6 is left out") +
                mid(313, 142, 'indexOf("-") → 6', "p") +
                bracket(11, 14, "g") + mid(599, 142, 'slice(-4) → ".pdf"', "g") + mid(599, 160, 'at(-1) → "f"', "g");
        }, "Strings never change: every method returns a new string and leaves the original alone", "b"),

        /* ---- 6. Control flow and loops */
        "for-of-values-for-in-keys": diagram("for...of Gives the Values — for...in Gives Every Key, as a String", 252, () =>
            note(196, 50, "songs", "w", "end", 11.4) +
            mid(256, 22, "0", "", 9.4) + mid(362, 22, "1", "", 9.4) + mid(490, 22, "added later", "", 9.4) +
            card(206, 30, 100, 30, '"Track A"', "b", 11) + card(312, 30, 100, 30, '"Track B"', "b", 11) + card(430, 30, 120, 30, 'note: "live"', "s", 11) +
            arr(290, 64, 200, 82, "g") + arr(430, 64, 520, 82, "r") +
            panel(18, 86, 336, 110, "for (const s of songs)", "g") +
            pill(64, 128, 118, 28, '"Track A"', "g", 11) + pill(190, 128, 118, 28, '"Track B"', "g", 11) +
            mid(186, 180, "2 rounds: the values you wanted", "g") +
            panel(366, 86, 336, 110, "for (const k in songs)", "r") +
            pill(390, 128, 90, 28, '"0"', "r", 11) + pill(488, 128, 90, 28, '"1"', "r", 11) + pill(586, 128, 92, 28, '"note"', "r", 11) +
            mid(534, 180, "3 rounds: keys, all strings", "r"),
            "Arrays: for...of. Objects: for...of over Object.entries(obj). Skip for...in on arrays", "g"),

        "which-loop-decision": diagram("Which Loop? Ask What You Need Out of It", 286, () => {
            const rows = [["making a new array?", "map  /  filter"], ["walking an object?", "for (const [key, value] of Object.entries(obj))"],
                ["repeat until something changes?", "while (condition)"], ["need the index too?", "for (const [i, item] of items.entries())"]];
            return rows.map(([q, a], i) => {
                const y = 14 + i * 46;
                return card(24, y, 250, 30, q, "p", 11) + arr(274, y + 15, 322, y + 15, "g") + mid(298, y + 9, "yes", "g", 9.6) +
                    card(326, y, 370, 30, a, "g", 11) + arr(149, y + 30, 149, y + 42, "s") + note(157, y + 41, "no", "", "start", 9.6);
            }).join("") +
                card(24, 198, 250, 30, "none of these", "s", 11) + arr(274, 213, 322, 213, "a") +
                card(326, 198, 370, 30, "for (const item of items)", "a", 11);
        }, "for...of is the everyday loop: unlike forEach it can break, continue and await", "a"),

        /* ---- 7. Objects and references */
        "two-names-one-object": diagram("const b = a Copies the Reference — Both Names Lead to One Object", 266, () =>
            panel(18, 12, 190, 198, "NAMES", "a") +
            card(40, 58, 146, 30, "a", "a") + card(40, 102, 146, 30, "b", "a") +
            mid(113, 162, "const b = a") + mid(113, 178, "copies the arrow,") + mid(113, 194, "not the object") +
            panel(300, 12, 402, 198, "HEAP MEMORY", "b") +
            arr(186, 73, 324, 86, "a") + arr(186, 117, 324, 100, "a") +
            card2(328, 64, 196, 58, '{ name: "Grace" }', "one object", "b") +
            note(540, 82, 'a.name → "Grace"', "g") + note(540, 102, "a === b → true", "g") +
            card(328, 154, 96, 34, "{ x: 1 }", "s", 11) + mid(438, 175, "===", "r", 11) + card(452, 154, 96, 34, "{ x: 1 }", "s", 11) +
            note(562, 168, "two objects,", "r") + note(562, 184, "so this is false", "r"),
            "For a real copy, ask for one: { ...a } copies the top level, structuredClone(a) copies it all", "b"),

        "object-key-order": diagram("Object.keys Puts Number-Like Keys First — Then the Rest in the Order Added", 258, () => {
            const x = (i) => 170 + i * 130;
            const wrote = ["b: 1", '10: "ten"', "a: 2", '2: "two"'], keys = ['"2"', '"10"', '"b"', '"a"'];
            const moves = [[0, 2, "b"], [1, 1, "p"], [2, 3, "b"], [3, 0, "p"]];
            return note(18, 61, "you wrote", "w", "start", 11) + note(18, 161, "Object.keys", "w", "start", 11) +
                wrote.map((v, i) => card(x(i), 40, 124, 34, v, i % 2 ? "p" : "b", 11.4)).join("") +
                moves.map(([from, to, k]) => arr(x(from) + 62, 78, x(to) + 62, 136, k)).join("") +
                keys.map((v, i) => card(x(i), 140, 124, 34, v, i < 2 ? "p" : "b", 11.4)).join("") +
                mid(x(0) + 127, 194, "number-like: small to large", "p") + mid(x(2) + 127, 194, "other strings: order added", "b");
        }, "If the order matters and the keys are numeric ids, use a Map — it always keeps insertion order", "g"),

        /* ---- 8. Arrays and methods */
        "map-filter-reduce-shapes": diagram("Same nums, Three Shapes Out — map Keeps the Length, filter Shrinks, reduce Folds", 286, () => {
            const row = (y, call, vals, word, k) =>
                note(18, y + 21, call, "p", "start", 10.6) + cells(vals, 270, y, 64, { k: "g" }) + note(540, y + 21, word, k);
            return note(250, 43, "const nums =", "w", "end", 11) + cells([10, 2, 30, 4], 270, 22, 64, { k: "b" }) +
                arr(395, 58, 395, 72, "s") +
                row(78, "nums.map((n) => n * 2)", [20, 4, 60, 8], "same length: 4", "g") +
                row(124, "nums.filter((n) => n >= 10)", [10, 30], "shorter: 2 kept", "g") +
                row(170, "nums.reduce((sum, n) => sum + n, 0)", [46], "one value", "g") +
                mid(360, 224, "afterwards nums is still [10, 2, 30, 4]");
        }, "None of the three changes nums — each returns something new, so they are safe to chain", "b"),

        "sort-vs-tosorted": diagram("sort() Rearranges Your Array — toSorted() Leaves It Alone and Returns a Copy", 246, () => {
            const side = (x, title, k, top, bottom, word) =>
                panel(x, 12, 336, 178, title, k) +
                note(x + 18, 76, top) + cells([10, 2, 30, 4], x + 96, 56, 56, { k: "b" }) +
                arr(x + 205, 92, x + 205, 112, k) +
                note(x + 18, 136, bottom, k) + cells([2, 4, 10, 30], x + 96, 116, 56, { k }) +
                mid(x + 168, 174, word, k);
            return side(18, "nums.sort((a, b) => a - b)", "r", "before", "nums now", "the same array, changed in place") +
                side(366, "nums.toSorted((a, b) => a - b)", "g", "nums", "new array", "nums is still [10, 2, 30, 4]");
        }, "Changes the array: push, pop, shift, unshift, splice, sort, reverse, fill. Most others copy", "a"),

        /* ---- 9. Functions and arrows */
        "declaration-vs-arrow-table": diagram("Declaration or Arrow? Four Differences Decide It", 248, () => {
            const rows = [["call it before its line?", "yes — it is hoisted", "no — ReferenceError"], ["has its own this?", "yes — set by the caller", "no — uses the outer this"],
                ["has arguments?", "yes", "no — use ...args"], ["works with new?", "yes", "no — TypeError"]];
            return mid(333, 32, "function add(a, b) { }", "b", 11) + mid(579, 32, "const add = (a, b) => a + b", "a", 11) +
                rows.map(([q, d, a], i) => {
                    const y = 44 + i * 38;
                    return note(204, y + 19, q, "w", "end", 10.8) + card(220, y, 226, 30, d, "b", 11) + card(462, y, 234, 30, a, "a", 11);
                }).join("");
        }, "Arrows for callbacks: they keep the outer this. Declarations for named, reusable functions", "g"),

        "multiply-by-factory": diagram("multiplyBy(2) Returns a New Function That Remembers factor = 2", 258, () =>
            card2(24, 82, 178, 50, "multiplyBy(factor)", "returns (n) => n * factor", "p") +
            arr(202, 96, 250, 66, "a") + arr(202, 118, 250, 148, "a") +
            mid(349, 26, "remembers factor = 2", "a") +
            card2(254, 36, 190, 50, "double", "(n) => n * 2", "b") + arr(444, 61, 496, 61, "g") +
            card2(500, 36, 196, 50, "double(21)", "42", "g") +
            card2(254, 128, 190, 50, "multiplyBy(10)", "(n) => n * 10", "b") + arr(444, 153, 496, 153, "g") +
            card2(500, 128, 196, 50, "[1, 2, 3].map(…)", "[10, 20, 30]", "g") +
            mid(349, 196, "remembers factor = 10", "a"),
            "A function is a value: pass it in, get it back, keep it in a variable", "b"),

        /* ---- 10. Destructuring, rest and spread */
        "destructure-rename-default": diagram("Destructuring Matches by Key — a Missing Key Gets the Default", 224, () =>
            panel(18, 12, 200, 152, "THE OBJECT", "b") + panel(246, 12, 228, 152, "THE PATTERN", "p") + panel(502, 12, 200, 152, "NEW VARIABLES", "g") +
            pill(30, 56, 176, 30, 'name: "Lin"', "b", 11) + arr(206, 71, 254, 71, "a") +
            pill(258, 56, 204, 30, "name: userName", "p", 11) + arr(462, 71, 510, 71, "a") +
            pill(514, 56, 176, 30, 'userName = "Lin"', "g", 11) +
            pill(30, 100, 176, 30, "role: (missing)", "s", 11) + arr(206, 115, 254, 115, "s", "5 4") +
            pill(258, 100, 204, 30, 'role: userRole = "viewer"', "p", 10.4) + arr(462, 115, 510, 115, "a") +
            pill(514, 100, 176, 30, 'userRole = "viewer"', "g", 10.4) +
            mid(118, 152, "no role key here") + mid(360, 152, "key: newName = default") + mid(602, 152, "default was used", "a"),
            "A default is used only when the value is missing — a stored null stays null", "a"),

        "rest-gathers-spread-expands": diagram("Same Three Dots, Opposite Jobs — Rest Gathers, Spread Expands", 264, () =>
            panel(18, 12, 336, 196, "REST — ON THE LEFT SIDE", "p") +
            mid(186, 60, "const [first, ...rest] = [10, 20, 30, 40]", "w") +
            card(42, 72, 58, 32, "10", "a", 11.8) + cells([20, 30, 40], 128, 72, 64, { k: "b" }) +
            arr(71, 108, 71, 134, "a") + arr(221, 108, 221, 134, "b") +
            card(32, 138, 78, 30, "first = 10", "g", 10.6) + card(128, 138, 186, 30, "rest = [20, 30, 40]", "g", 11) +
            mid(186, 192, "gathers what is left into a new array") +
            panel(366, 12, 336, 196, "SPREAD — ON THE RIGHT SIDE", "b") +
            mid(534, 60, "{ ...{ a: 1, b: 2 }, b: 99, c: 3 }", "w") +
            card(388, 72, 68, 32, "a: 1", "b", 11) + card(462, 72, 68, 32, "b: 2", "s", 11) + card(536, 72, 68, 32, "b: 99", "a", 11) + card(610, 72, 68, 32, "c: 3", "b", 11) +
            arr(534, 108, 534, 134, "g") +
            card(424, 138, 220, 30, "{ a: 1, b: 99, c: 3 }", "g", 11) +
            mid(534, 192, "expands the keys — the later b: 99 wins", "a"),
            "Spread copies one level only — nested objects inside the copy are still shared", "a"),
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
