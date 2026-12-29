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

        "plus-joins-minus-converts": diagram("With a String, + Joins — but -, * and / Convert to Numbers", 244, () => {
            const side = (x, title, k, op, hint, conv, joined, res, word) =>
                panel(x, 12, 336, 172, title, k) +
                card(x + 24, 54, 64, 30, '"5"', "b") + mid(x + 108, 74, op, "w", 13) + card(x + 128, 54, 64, 30, "3", "b") +
                note(x + 208, 73, hint, k) +
                arr(x + 108, 90, x + 108, 112, "a") +
                card(x + 24, 118, 168, 32, conv, "p") + arr(x + 192, 134, x + 216, 134, "g") + card(x + 220, 118, 92, 32, res, "g") +
                mid(x + 108, 168, joined) + mid(x + 266, 168, word, "g");
            return side(18, '"5" + 3', "a", "+", "one side is text", 'String(3) → "3"', "the number is converted", '"53"', "joined") +
                side(366, '"5" - 3', "b", "-", "numbers only", 'Number("5") → 5', "the string is converted", "2", "subtracted");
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
            "A default applies only when the value is missing or undefined — a stored null stays null", "a"),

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
        /* ---- 11. Errors */
        "throw-unwinds-to-catch": diagram("A throw Unwinds the Call Stack, Call by Call, Until a catch Takes It", 300, () =>
            panel(18, 12, 440, 232, "CALL STACK — newest call on top", "s") +
            card2(36, 52, 404, 48, "fetchUser()", 'throw new Error("ECONNREFUSED")', "r") +
            card2(36, 116, 404, 48, "loadProfile()  · catch", 'new Error("Failed to load profile", { cause: err })', "a") +
            card2(36, 180, 404, 48, "loadPage()  · catch", "err.message · err.cause.message", "g") +
            arr(496, 70, 496, 134, "r") + arr(496, 144, 496, 208, "a") +
            note(512, 80, "1. throw: fetchUser stops", "r") +
            note(512, 96, "at once") +
            note(512, 138, "2. catch, add context,", "a") +
            note(512, 154, "throw again", "a") +
            note(512, 204, "3. handled here —", "g") +
            note(512, 220, "the program goes on", "g"),
            "No catch anywhere means a crash · { cause } keeps the original error attached", "a"),

        /* ---- 12. Promises */
        "sequential-await-vs-promise-all": diagram("Two await Lines Wait in Turn — Promise.all Waits for Both at Once", 280, () =>
            panel(18, 12, 684, 108, "ONE AWAIT AFTER THE OTHER — about 400 ms", "r") +
            note(34, 66, "getUsers()", "w") + box(150, 52, 240, 22, "r") + mid(270, 67, "200 ms", "w") +
            note(34, 98, "getPosts()", "w") + box(390, 84, 240, 22, "r") + mid(510, 99, "200 ms", "w") +
            mid(270, 99, "not started yet", "s") +
            panel(18, 128, 684, 100, "AWAIT PROMISE.ALL([getUsers(), getPosts()]) — about 200 ms", "g") +
            note(34, 182, "getUsers()", "w") + box(150, 168, 240, 22, "g") + mid(270, 183, "200 ms", "w") +
            note(34, 212, "getPosts()", "w") + box(150, 198, 240, 22, "g") + mid(270, 213, "200 ms", "w") +
            note(410, 198, "← both done: the time of the slowest one", "g"),
            "await pauses only its own async function · independent work: start it all first, then await", "g"),

        /* ---- 13. Modules */
        "module-exports-and-imports": diagram("A Module Shares Only What It Exports — Everything Else Stays Private", 288, () =>
            panel(18, 12, 286, 220, "math.js", "b") +
            card(36, 56, 250, 32, "export const PI", "g") +
            card(36, 96, 250, 32, "export function area(r)", "g") +
            card(36, 136, 250, 32, "export default double", "a") +
            card(36, 184, 250, 32, "const cache  · private", "s") +
            panel(416, 12, 286, 220, "app.js", "p") +
            card(434, 76, 250, 32, "{ PI, area }", "g") +
            card(434, 136, 250, 32, "double  (any name)", "a") +
            card(434, 184, 250, 32, "cache → not reachable", "r") +
            arr(286, 72, 430, 86, "g") + arr(286, 112, 430, 98, "g") + arr(286, 152, 430, 152, "a") +
            seg(286, 200, 430, 200, "s", "5 5") + mid(360, 194, "✕ blocked", "r") +
            mid(360, 62, "named: braces", "g") + mid(360, 138, "default: no braces", "a"),
            'import double, { PI, area } from "./math.js" — one default at most, many named exports', "b"),

        /* ---- 14. DOM events */
        "click-bubbles-to-one-listener": diagram("A Click Bubbles Upward — One Listener on the List Serves Every Item", 300, () =>
            panel(18, 12, 190, 232, "THE DOM TREE", "s") +
            card(48, 52, 130, 30, "window", "s") +
            card(48, 98, 130, 30, "document", "s") +
            card2(48, 144, 130, 40, "ul#todo-list", "listener here", "g") +
            card(48, 200, 130, 30, "li  Buy milk", "a") +
            arr(113, 200, 113, 188, "a") + arr(113, 144, 113, 132, "a") + arr(113, 98, 113, 86, "a") +
            arr(350, 215, 182, 215, "a") + pill(354, 199, 180, 32, "1. click lands here", "a") +
            arr(350, 164, 182, 164, "g") + pill(354, 148, 348, 32, '2. event.target.closest("li") → that li', "g") +
            pill(354, 90, 348, 32, "3. keeps bubbling: document → window", "s") +
            note(354, 52, "Items added later work too:", "w") +
            note(354, 68, "their clicks bubble to the same ul"),
            "Event delegation: 1 listener on the parent instead of 100 listeners on 100 items", "g"),

        /* ---- 15. fetch */
        "fetch-two-awaits": diagram("fetch Needs Two awaits — and a 404 Does Not Reject", 304, () =>
            card2(18, 40, 164, 48, "await fetch(url)", "wait for headers", "b") +
            arr(182, 64, 254, 64, "a") + mid(218, 56, "reply", "a") +
            card2(258, 40, 164, 48, "res.ok ?", "status 200–299", "p") +
            arr(422, 64, 494, 64, "g") + mid(458, 56, "true", "g") +
            card2(498, 40, 204, 48, "await res.json()", "read and parse the body", "b") +
            arr(600, 88, 600, 130, "g") +
            card2(498, 134, 204, 48, "your data", "{ id: 1, active: true }", "g") +
            arr(340, 88, 340, 130, "r") + note(348, 114, "false: 404, 500", "r") +
            card2(258, 134, 164, 48, "throw yourself", "HTTP 404", "r") +
            arr(100, 88, 100, 130, "r", "5 5") + note(108, 114, "no reply", "r") +
            card2(18, 134, 164, 48, "rejects", "network failure", "r") +
            mid(360, 214, "fetch resolves as soon as the headers arrive, even for an error status", "w") +
            mid(360, 234, "a body that is not valid JSON makes res.json() reject with SyntaxError"),
            "Always check res.ok before res.json() — only a network-level failure rejects fetch itself", "a"),

        /* ---- 17. ASI */
        "asi-return-newline": diagram("A Newline After return Ends the Statement — ASI Adds the Semicolon There", 286, () =>
            panel(18, 12, 336, 218, "BRACE ON THE NEXT LINE", "r") +
            card(36, 56, 300, 30, "return", "s") + card(36, 90, 300, 30, "{ ok: true };", "s") +
            arr(186, 120, 186, 140, "r") + note(196, 135, "read as", "r") +
            card(36, 144, 300, 30, "return;  { ok: true };", "r") +
            mid(186, 202, "returns undefined", "r", 12) + mid(186, 218, "the object line is never reached") +
            panel(366, 12, 336, 218, "BRACE ON THE SAME LINE", "g") +
            card(384, 56, 300, 30, "return {", "s") + card(384, 90, 300, 30, "ok: true };", "s") +
            arr(534, 120, 534, 140, "g") + note(544, 135, "read as", "g") +
            card(384, 144, 300, 30, "return { ok: true };", "g") +
            mid(534, 202, "returns { ok: true }", "g", 12) + mid(534, 218, "the open { keeps the statement going"),
            "The other traps: a line starting with ( or [ can glue to the line above it", "a"),

        /* ---- 18. Execution contexts */
        "context-creation-then-execution": diagram("Every Context Is Built in Two Phases — Names First, Then Line by Line", 298, () => {
            const rows = [
                ["var x = 1", "undefined", "p", "1", "g"],
                ["let y = 2", "uninitialized (TDZ)", "r", "2", "g"],
                ["function f() {}", "the whole function", "g", "the same function", "g"],
            ];
            return mid(117, 34, "CODE", "w") + mid(354, 34, "1. CREATION PHASE", "p") + mid(590, 34, "2. AFTER EXECUTION", "g") +
                rows.map(([code, a, ak, b, bk], i) => {
                    const y = 50 + i * 52;
                    return card(18, y, 198, 38, code, "s") + arr(216, y + 19, 250, y + 19, "p") +
                        card(254, y, 200, 38, a, ak) + arr(454, y + 19, 486, y + 19, "g") +
                        card(490, y, 200, 38, b, bk);
                }).join("") +
                mid(360, 228, "this is also decided in the creation phase · the context is popped when the call returns");
        }, "Hoisting is just phase 1: the names already exist before the first line runs", "p"),

        /* ---- 19. Closures */
        "closure-shared-binding": diagram("Each makeCounter Call Creates One count — Its Two Functions Share It", 290, () =>
            panel(18, 12, 336, 222, "const c = makeCounter(10)", "a") +
            card(36, 58, 130, 36, "c.inc", "b") + card(206, 58, 130, 36, "c.get", "b") +
            arr(101, 94, 150, 140, "a") + arr(271, 94, 222, 140, "a") +
            card2(96, 144, 180, 48, "count: 10 → 12", "after two c.inc() calls", "a") +
            mid(186, 216, "c.get() → 12", "g", 11) +
            panel(366, 12, 336, 222, "const d = makeCounter(0)", "b") +
            card(384, 58, 130, 36, "d.inc", "b") + card(554, 58, 130, 36, "d.get", "b") +
            arr(449, 94, 498, 140, "b") + arr(619, 94, 570, 140, "b") +
            card2(444, 144, 180, 48, "count: 0", "its own, untouched", "b") +
            mid(534, 216, "d.get() → 0", "g", 11),
            "makeCounter has returned, yet count lives on: the functions hold the variable, not a copy", "a"),

        /* ---- 20. this */
        "this-four-rules": diagram("Which this? Look at the Call and Take the First Rule That Matches", 344, () => {
            const rows = [
                ['new Person("Lin")', "called with new?", "the new object"],
                ["fn.call(ctx) · apply · bind", "given explicitly?", "ctx"],
                ["user.greet()", "object before the dot?", "user"],
                ["greet()", "none of the above", "undefined (strict)"],
            ];
            return rows.map(([call, ask, ans], i) => {
                const y = 56 + i * 52;
                return card(18, y, 220, 36, call, "b") + arr(238, y + 18, 270, y + 18, "a") +
                    card(274, y, 200, 36, `${i + 1}. ${ask}`, "p") + arr(474, y + 18, 530, y + 18, "g") +
                    mid(502, y + 11, i < 3 ? "yes" : "so", "g") + card(534, y, 168, 36, ans, i < 3 ? "g" : "r") +
                    (i < 3 ? arr(374, y + 36, 374, y + 48, "s") + note(382, y + 47, "no") : "");
            }).join("") +
                mid(360, 34, "regular functions only — an arrow function skips all four and uses the outer this", "w") +
                mid(360, 272, "greet() in sloppy mode gives globalThis instead");
        }, "Precedence: new > call / apply / bind > obj.fn() > default", "p"),

        /* ---- 21. Descriptors */
        "freeze-levels-table": diagram("Three Lock Levels — Each One Forbids One More Thing", 280, () => {
            const head = ["add a property", "delete one", "change a value"];
            const rows = [
                ["plain object", ["yes", "yes", "yes"]],
                ["preventExtensions", ["no", "yes", "yes"]],
                ["seal", ["no", "no", "yes"]],
                ["freeze", ["no", "no", "no"]],
            ];
            return head.map((h, i) => mid(316 + i * 156, 26, h, "w", 11)).join("") +
                rows.map(([name, v], r) => {
                    const y = 40 + r * 40;
                    return card(18, y, 214, 32, name, "b") +
                        v.map((x, i) => card(244 + i * 156, y, 144, 32, x, x === "yes" ? "g" : "r")).join("");
                }).join("") +
                mid(360, 218, "all three are shallow: an object nested inside can still be changed", "w");
        }, "seal also sets configurable: false · freeze also sets writable: false", "a"),

        /* ---- 22. Prototypes */
        "prototype-lookup-walk": diagram("dev.greet Is Not on dev — the Lookup Follows [[Prototype]] to Find It", 270, () =>
            card2(18, 76, 150, 56, "dev", 'name: "Ada"', "a") +
            arr(168, 104, 208, 104, "a") +
            card2(212, 76, 150, 56, "proto", "greet()", "g") +
            arr(362, 104, 402, 104, "s", "5 5") +
            card2(406, 76, 170, 56, "Object.prototype", "toString() …", "s") +
            arr(576, 104, 616, 104, "s", "5 5") +
            card(620, 84, 82, 40, "null", "s") +
            mid(93, 62, "1. no greet here", "a") + mid(287, 62, "2. found, stop", "g") + mid(491, 62, "not needed", "s") +
            mid(188, 148, "[[Prototype]]") +
            curve("M 287 134 C 270 188, 120 188, 95 137", "g") +
            mid(191, 196, 'runs with this = dev → "Hello, Ada"', "g") +
            mid(530, 176, "a name found nowhere on the chain", "w") + mid(530, 192, "ends at null → undefined"),
            "Reading walks up the chain · writing dev.x = 1 normally creates the property on dev itself", "b"),
        /* ---- 23. Classes */
        "class-fields-vs-prototype": diagram("Each Instance Owns Its Fields — All Instances Share the Methods", 288, () =>
            panel(18, 14, 300, 100, 'acc = new Account("Ada", 150)', "b") +
            card(34, 56, 122, 42, 'owner: "Ada"', "b") + card(172, 56, 130, 42, "#balance: 150", "a") +
            panel(402, 14, 300, 100, 'bob = new Account("Bob", 20)', "b") +
            card(418, 56, 122, 42, 'owner: "Bob"', "b") + card(556, 56, 130, 42, "#balance: 20", "a") +
            arr(168, 114, 280, 156, "g") + arr(552, 114, 440, 156, "g") +
            mid(170, 144, "[[Prototype]]") + mid(550, 144, "[[Prototype]]") +
            panel(180, 160, 360, 70, "Account.prototype — one copy", "g") +
            pill(196, 194, 158, 28, "deposit()", "g") + pill(366, 194, 158, 28, "get balance", "g") +
            mid(96, 190, "fields: per object", "a") + mid(624, 190, "methods: shared", "g"),
            "Object.keys(acc) is ['owner'] — #balance is private and methods live on the prototype", "b"),

        /* ---- 24. Copying */
        "shallow-vs-structured-clone": diagram("push(30) Leaks Through a Shallow Copy, Not a Deep One", 290, () => {
            const side = (x, title, k) => panel(x, 12, 336, 222, title, k) +
                card(x + 16, 58, 130, 36, "orig.scores", "b");
            return side(18, "shallow = { ...orig }", "r") +
                card(208, 58, 130, 36, "shallow.scores", "a") +
                arr(99, 94, 150, 138, "b") + arr(273, 94, 222, 138, "a") +
                card(106, 142, 160, 40, "[10, 20, 30]", "r") +
                mid(186, 204, "one shared array", "r") + mid(186, 222, "orig changed too", "r") +
                side(366, "deep = structuredClone(orig)", "g") +
                card(556, 58, 130, 36, "deep.scores", "a") +
                arr(447, 94, 447, 138, "b") + arr(621, 94, 621, 138, "a") +
                card(382, 142, 130, 40, "[10, 20]", "g") + card(556, 142, 130, 40, "[10, 20, 30]", "a") +
                mid(534, 204, "two separate arrays", "g") + mid(534, 222, "orig is safe", "g");
        }, "Spread copies one level only · structuredClone copies every level (but not functions)", "a"),

        /* ---- 25. Proxy */
        "proxy-set-trap": diagram("Every Write Passes the set Trap Before It Reaches the Target", 290, () =>
            card2(18, 40, 180, 50, "validated.age = 31", "a good write", "a") +
            card2(18, 156, 180, 50, "validated.age = -5", "a bad write", "r") +
            panel(246, 14, 228, 218, "PROXY — set trap", "p") +
            card2(264, 92, 192, 54, "number and >= 0 ?", "handler checks val", "p") +
            arr(198, 65, 262, 104, "a") + arr(198, 181, 262, 134, "r") +
            card2(522, 40, 180, 50, "target.age = 31", "Reflect.set writes it", "g") +
            card2(522, 156, 180, 50, "RangeError", "target.age stays 31", "r") +
            arr(456, 104, 520, 65, "g") + arr(456, 134, 520, 181, "r") +
            mid(488, 68, "yes", "g") + mid(488, 180, "no", "r"),
            "Code holds the proxy, not the target, so no write can skip the check", "p"),

        /* ---- 26. Map vs WeakMap */
        "map-vs-weakmap-reachability": diagram("After user = null, Map Keeps the Object Alive — WeakMap Does Not", 288, () => {
            const side = (x, title, k) => panel(x, 12, 336, 220, title, k) +
                card(x + 16, 56, 110, 36, "user = null", "s") +
                mid(x + 71, 108, "variable let go", "s");
            return side(18, "map.set(user, 98)", "r") +
                card(214, 56, 124, 36, "Map entry", "b") +
                card(182, 146, 156, 44, "{ id: 1 } → 98", "r") +
                arr(276, 92, 262, 142, "r") + note(282, 122, "strong", "r") +
                mid(186, 214, "still in memory · map.size is 1", "r") +
                side(366, "weak.set(user, 98)", "g") +
                card(562, 56, 124, 36, "WeakMap entry", "b") +
                card(530, 146, 156, 44, "{ id: 1 } → 98", "s") +
                arr(624, 92, 610, 142, "s", "5 5") + note(630, 122, "weak", "s") +
                mid(534, 214, "garbage collector may free both", "g");
        }, "A weak key does not count as a reference — so WeakMap has no size and no loop", "a"),

        /* ---- 27. Symbols */
        "symbol-iterator-hook": diagram("[...range] Works Because range Has a Symbol.iterator Method", 270, () =>
            card2(18, 40, 130, 50, "[...range]", "asks for values", "a") +
            arr(148, 65, 184, 65, "a") +
            card2(188, 40, 230, 50, "range[Symbol.iterator]()", "from: 1 · to: 3", "p") +
            arr(418, 65, 454, 65, "p") +
            card2(458, 40, 244, 50, "iterator object", "has next()", "b") +
            mid(360, 122, "the spread then calls next() until done is true", "w") +
            ["value: 1", "value: 2", "value: 3", "done: true"].map((v, i) =>
                mid(105 + i * 170, 146, `next() ${i + 1}`) + card(40 + i * 170, 154, 130, 36, v, i < 3 ? "g" : "s")).join("") +
            mid(360, 214, "result: [1, 2, 3]", "g", 12),
            "for...of, spread and destructuring all look for this same symbol key", "p"),

        /* ---- 28. Generators */
        "generator-pause-resume": diagram("Each next() Runs the Generator Only Up to the Next yield", 320, () => {
            const rows = [
                ["gen = ids(100)", "no body code runs yet", "s"],
                ["gen.next()", "start → yield 100, pause", "g"],
                ["gen.next()", "resume → yield 101, pause", "g"],
                ["gen.next()", "resume → yield 102, pause", "g"],
            ];
            const back = ["a generator object", "{ value: 100, done: false }", "{ value: 101, done: false }", "{ value: 102, done: false }"];
            return mid(128, 24, "CALLER", "a", 11) + mid(550, 24, "GENERATOR ids()", "p", 11) +
                seg(128, 34, 128, 264, "s", "4 5") + seg(550, 34, 550, 264, "s", "4 5") +
                rows.map(([call, does, k], i) => {
                    const y = 42 + i * 56;
                    return box(48, y, 160, 34, "s") + box(442, y, 216, 34, "s") + card(48, y, 160, 34, call, "a") + card(442, y, 216, 34, does, k) +
                        arr(208, y + 10, 438, y + 10, "a") + arr(442, y + 28, 212, y + 28, k) +
                        mid(325, y + 43, back[i], k, 9.8);
                }).join("");
        }, "The local n stays alive between calls, so an endless while (true) is safe", "g"),

        /* ---- 29. TypedArrays */
        "arraybuffer-typed-views": diagram("One 4-Byte Buffer, Read Through Different Views", 300, () =>
            note(18, 56, "new Uint8Array", "a") + note(18, 70, "bytes[0..3]", "a") +
            cells([255, 0, 0, 0], 180, 42, 132, { k: "a", h: 40, idx: true }) +
            note(18, 118, "new Uint16Array", "p") + note(18, 132, "2 bytes each", "p") +
            card(180, 104, 258, 40, "255", "p") + card(444, 104, 258, 40, "0", "p") +
            note(18, 180, "new Int32Array", "g") + note(18, 194, "4 bytes each", "g") +
            card(180, 166, 522, 40, "255", "g") +
            mid(441, 232, "bytes[1] = 256 wrapped to 0 — one byte holds only 0 to 255", "w") +
            mid(441, 248, "values shown for a little-endian machine (the usual case)"),
            "ArrayBuffer is just bytes; the view decides how many bytes make one number", "b"),

        /* ---- 30. Regular expressions */
        "regex-named-groups": diagram("Each Named Group Catches One Piece of the Log Line", 290, () => {
            const cols = [
                [18, "2026-12-08", "(?<date>…)", "\\d{4}-\\d{2}-\\d{2}", "date"],
                [252, "ERROR", "(?<level>…)", "\\w+", "level"],
                [486, "timeout", "(?<msg>…)", ".+", "msg"],
            ];
            return mid(360, 24, 'logLine = "2026-12-08 ERROR timeout"', "w", 11.6) +
                cols.map(([x, text, group, pattern, key]) =>
                    card(x, 38, 216, 36, text, "b") + arr(x + 108, 74, x + 108, 100, "a") +
                    card2(x, 104, 216, 50, group, pattern, "p") + arr(x + 108, 154, x + 108, 180, "g") +
                    card2(x, 184, 216, 46, `groups.${key}`, `"${text}"`, "g")).join("");
        }, "Read results by name (m.groups.level), not by position (m[2])", "p"),

        /* ---- 31. Dates and Intl */
        "one-instant-many-zones": diagram("Store One UTC Instant — Format It Only When You Show It", 290, () =>
            card2(18, 92, 250, 56, "2026-12-08T12:00:00Z", "stored and sent (ISO, UTC)", "b") +
            arr(268, 120, 304, 120, "a") +
            card2(308, 92, 170, 56, "Intl.DateTimeFormat", "en-GB + timeZone", "p") +
            [["Asia/Kolkata", "8 Dec 2026, 17:30"], ["UTC", "8 Dec 2026, 12:00"], ["America/New_York", "8 Dec 2026, 07:00"]].map(([z, t], i) => {
                const y = 24 + i * 72;
                return arr(478, 120, 522, y + 24, "g") + card2(526, y, 176, 48, t, z, "g");
            }).join("") +
            mid(143, 176, "one moment in time") + mid(143, 192, "no local zone inside"),
            "Three different clock readings, one and the same moment", "g"),

        /* ---- 32. Event loop */
        "event-loop-turn-order": diagram("Sync Code, Then All Microtasks, Then One Task", 276, () => {
            const steps = [
                ["1. CALL STACK", "run the script", "1-sync, 2-sync", "a"],
                ["2. MICROTASKS", "drain them all", "3-microtask", "p"],
                ["3. RENDER", "browser may paint", "if needed", "s"],
                ["4. ONE TASK", "take the oldest", "4-macrotask", "b"],
            ];
            return steps.map(([head, does, out, k], i) => {
                const x = 18 + i * 180;
                return panel(x, 46, 144, 110, head, k) + mid(x + 72, 98, does, "w") + pill(x + 10, 112, 124, 30, out, k) +
                    (i < 3 ? arr(x + 144, 101, x + 176, 101, "a") : "");
            }).join("") +
                curve("M 630 156 C 630 208, 270 208, 270 160", "g") +
                mid(450, 214, "after that task: drain microtasks again, and repeat", "g") +
                mid(360, 28, "setTimeout(..., 0) was called before .then(), yet it runs after it", "w");
        }, "A microtask that keeps adding microtasks blocks both painting and timers", "r"),

        /* ---- 33. Callbacks */
        "callback-vs-promise-control": diagram("A Callback Hands Over Control — a Promise Takes It Back", 290, () => {
            const bad = ["called twice", "never called", "called at once (sync)"];
            const good = ["settles at most once", "then() runs later, always", "errors become rejection"];
            return panel(18, 12, 336, 220, "legacyRead(7, cb)", "r") +
                card(114, 52, 144, 34, "library holds cb", "a") + mid(186, 108, "it may be…", "r") +
                bad.map((s, i) => card(58, 118 + i * 36, 256, 30, s, "r")).join("") +
                panel(366, 12, 336, 220, "readAsync(7).then(cb)", "g") +
                card(462, 52, 144, 34, "you keep cb", "a") + mid(534, 108, "the engine promises…", "g") +
                good.map((s, i) => card(406, 118 + i * 36, 256, 30, s, "g")).join("");
        }, "Wrap the callback API once in new Promise, then use then / await everywhere", "g"),

        /* ---- 34. Promises in depth */
        "promise-chain-two-tracks": diagram("A Throw Moves the Chain to the Error Track Until .catch() Repairs It", 290, () => {
            const x = (i) => 30 + i * 136;
            const steps = ["resolve(1)", "x => x + 1", "throw fail", ".catch()", "log it"];
            return mid(360, 26, "every step returns a new Promise", "w") +
                steps.map((s, i) => card(x(i), 42, 116, 32, s, "p")).join("") +
                card2(x(0), 98, 116, 44, "1", "fulfilled", "g") + card2(x(1), 98, 116, 44, "2", "fulfilled", "g") +
                card2(x(2), 176, 116, 44, "Error: fail", "rejected", "r") +
                card2(x(3), 98, 116, 44, "recovered:fail", "fulfilled", "g") +
                card2(x(4), 98, 116, 44, "prints it", "chain: …", "g") +
                arr(146, 120, 162, 120, "g") + arr(282, 126, 320, 172, "r") + arr(418, 176, 456, 146, "g") + arr(554, 120, 570, 120, "g") +
                note(30, 170, "value track", "g") + note(30, 204, "error track", "r");
        }, "Return a value to stay green, throw to go red; .catch() returns you to green", "a"),

        /* ---- 35. async / await internals */
        "return-await-inside-try": diagram("Only return await Lets try/catch See the Rejection", 292, () => {
            const bad = [["return Promise.reject()", "a"], ["function leaves try at once", "r"], ["catch never runs", "s"], ["buggy: boom", "r"]];
            const good = [["return await Promise.reject()", "a"], ["function waits inside try", "p"], ["catch returns \"recovered\"", "g"], ["safe: recovered", "g"]];
            const col = (list, x) => list.map(([s, k], i) => card(x, 52 + i * 44, 272, 30, s, k) +
                (i < 3 ? arr(x + 136, 82 + i * 44, x + 136, 94 + i * 44, "s") : "")).join("");
            return panel(18, 12, 336, 224, "buggyCatch()", "r") + col(bad, 50) +
                panel(366, 12, 336, 224, "safeCatch()", "g") + col(good, 398);
        }, "Inside try/catch write return await, or the rejection goes straight to the caller", "a"),

        /* ---- 36. Concurrency */
        "combinators-same-three-promises": diagram("Same Three Promises, Four Combinators, Different Answers", 290, () => {
            const x = (ms) => 70 + ms * 9;
            const rows = [["A", 10, "rejects e1", "r"], ["B", 20, "gives b", "g"], ["C", 30, "gives c", "g"]];
            const res = [["all → rejects e1 at 10 ms", "r"], ["race → rejects e1 at 10 ms", "r"], ["any → fulfills b at 20 ms", "g"], ["allSettled → 3 results at 30 ms", "g"]];
            return [10, 20, 30].map((ms) => seg(x(ms), 40, x(ms), 198, "s", "3 4", 1) + mid(x(ms), 214, ms + " ms")).join("") +
                rows.map(([n, ms, label, k], i) => note(28, 69 + i * 56, n, "w", "start", 13) + box(x(0), 50 + i * 56, ms * 9, 30, k) +
                    txt(x(ms === 10 ? 5 : 15), 69 + i * 56, label, C.text, 10.6)).join("") +
                seg(x(0), 40, x(0), 198, "s", "", 1.2) + mid(x(0), 214, "start") +
                res.map(([s, k], i) => card(410, 40 + i * 44, 292, 32, s, k)).join("");
        }, "all needs every success · any needs one · race takes the first · allSettled waits for all", "b"),

        /* ---- 37. Web Workers */
        "worker-clone-vs-transfer": diagram("Cloning 32 MB Doubles the Memory — Transferring Moves It", 292, () =>
            panel(18, 12, 336, 224, "postMessage(buffer)", "r") +
            card2(82, 52, 208, 44, "main thread", "buffer: 32 MB", "b") + arr(186, 100, 186, 138, "r") + note(196, 123, "copy", "r") +
            card2(82, 142, 208, 44, "worker thread", "its own copy: 32 MB", "b") +
            mid(186, 216, "about 64 MB in RAM, slower", "r") +
            panel(366, 12, 336, 224, "postMessage(buffer, [buffer])", "g") +
            card2(430, 52, 208, 44, "main thread", "byteLength: 0", "s") + arr(534, 100, 534, 138, "g") + note(544, 123, "move", "g") +
            card2(430, 142, 208, 44, "worker thread", "buffer: 32 MB", "g") +
            mid(534, 216, "32 MB in RAM, almost instant", "g"),
        "List the ArrayBuffer as transferable; after that the sender can no longer use it", "a"),

        /* ---- 38. Modules in depth */
        "esm-live-binding-vs-cjs-copy": diagram("After inc(), an ESM Import Sees 1 — a Destructured require() Copy Keeps 0", 292, () =>
            panel(18, 12, 336, 224, "ESM: import { count, inc }", "g") +
            card2(82, 52, 208, 44, "a.js: let count", "0 → 1 after inc()", "a") + arr(186, 138, 186, 100, "g") + note(196, 123, "live link", "g") +
            card2(82, 142, 208, 44, "b.js reads count", "1", "g") +
            mid(186, 216, "one variable, two views", "g") +
            panel(366, 12, 336, 224, "CJS: const { count } = require()", "r") +
            card2(430, 52, 208, 44, "a.js: let count", "0 → 1 after inc()", "a") + arr(534, 100, 534, 138, "s", "5 4") + note(544, 123, "copied once", "r") +
            card2(430, 142, 208, 44, "b.js own count", "still 0", "r") +
            mid(534, 216, "two separate variables", "r"),
        "ESM exports are live, read-only bindings; a CommonJS destructure is a one-time copy", "b"),

        /* ---- 39. Memory and GC */
        "reachable-stays-unreachable-swept": diagram("The GC Keeps What a Root Can Reach — Even a Forgotten Listener", 290, () =>
            card2(24, 52, 132, 48, "GC root", "window", "p") + arr(156, 76, 202, 76, "a") +
            card2(206, 52, 140, 48, "resize handler", "never removed", "a") + arr(346, 76, 392, 76, "a") +
            card2(396, 52, 132, 48, "<button>", "in closure", "a") + arr(528, 76, 564, 76, "a") +
            card2(568, 52, 132, 48, "detached <div>", "kept: a leak", "r") +
            mid(360, 130, "reachable → marked alive, even if you no longer need it", "a") +
            seg(24, 146, 696, 146, "s", "4 4", 1) +
            card(206, 172, 100, 36, "object a", "s") + arr(310, 182, 402, 182, "s") + arr(406, 198, 314, 198, "s") +
            card(410, 172, 100, 36, "object b", "s") +
            mid(358, 230, "a ↔ b form a cycle, but no root leads here → swept", "g") +
            note(24, 194, "no path from root"),
        "A leak is an object you forgot about that is still reachable; cut the reference", "a"),

        /* ---- 40. DOM and fetch in depth */
        "style-change-pipeline-cost": diagram("The Property You Change Decides How Much Work the Browser Redoes", 270, () => {
            const stages = ["Style", "Layout", "Paint", "Composite"];
            const rows = [["width, top, text", [1, 1, 1, 1], "r"], ["color, box-shadow", [1, 0, 1, 1], "a"], ["transform, opacity", [1, 0, 0, 1], "g"]];
            return stages.map((s, i) => mid(256 + i * 128, 28, s, "w", 11.2)).join("") +
                rows.map(([label, on, k], r) => {
                    const y = 44 + r * 56;
                    return note(24, y + 22, label, k, "start", 11.2) + on.map((v, i) =>
                        card(206 + i * 128, y, 100, 36, v ? "runs" : "skipped", v ? k : "s", 10.6) +
                        (i < 3 ? arr(306 + i * 128, y + 18, 330 + i * 128, y + 18, "s") : "")).join("");
                }).join("");
        }, "Animate with transform and opacity: they can skip layout and paint", "g"),

        /* ---- 41. Node.js essentials */
        "node-one-thread-libuv-pool": diagram("One JavaScript Thread — libuv Hands the Waiting to the OS or a Pool", 292, () =>
            card2(24, 92, 170, 52, "your JavaScript", "one thread, V8", "a") + arr(194, 118, 236, 118, "a") +
            card2(240, 92, 140, 52, "libuv", "event loop", "p") +
            arr(380, 104, 426, 68, "b") + arr(380, 132, 426, 168, "b") +
            card2(430, 30, 272, 52, "operating system", "network sockets (no extra thread)", "b") +
            panel(430, 112, 272, 112, "THREAD POOL — 4 BY DEFAULT", "b") +
            ["fs", "crypto", "zlib", "dns.lookup"].map((s, i) => pill(444 + (i % 2) * 126, 150 + Math.floor(i / 2) * 36, 118, 28, s, "b")).join("") +
            curve("M 310 148 C 310 204, 110 204, 110 150", "g", "5 4") + mid(210, 214, "done → callback or await resumes", "g"),
        "Waiting is free for your thread, but a long synchronous call stalls every user", "a"),

        /* ---- 42. Tooling */
        "semver-range-signs": diagram("^ and ~ Decide Which Newer Versions npm May Install", 270, () => {
            const rows = [
                ["^1.4.2", [["1.4.2", 1], ["1.4.9", 1], ["1.9.0", 1], ["2.0.0", 0]]],
                ["~1.4.2", [["1.4.2", 1], ["1.4.9", 1], ["1.5.0", 0], ["2.0.0", 0]]],
                ["^0.4.2", [["0.4.2", 1], ["0.4.9", 1], ["0.5.0", 0], ["1.0.0", 0]]],
            ];
            return mid(442, 28, "a published version: ✓ allowed, ✕ refused", "w") +
                rows.map(([range, list], r) => {
                    const y = 44 + r * 56;
                    return card(24, y, 120, 36, range, "p", 12.5) + arr(144, y + 18, 178, y + 18, "s") +
                        list.map(([v, ok], i) => card(182 + i * 132, y, 120, 36, (ok ? "✓ " : "✕ ") + v, ok ? "g" : "r")).join("");
                }).join("");
        }, "Ranges say what may be installed; the lockfile and npm ci say what is installed", "b"),

        /* ---- 43. Performance patterns */
        "debounce-vs-throttle-timeline": diagram("Same Five Events, 100 ms: Debounce Waits for Quiet, Throttle Paces", 276, () => {
            const x = (ms) => 150 + ms * 1.3;
            const row = (y, list, k) => seg(x(0), y, x(400) + 20, y, "s", "", 1) +
                list.map(([ms, v]) => card(x(ms) - 15, y - 15, 30, 30, v, k)).join("");
            return note(24, 60, "events", "w") + row(56, [[0, 1], [30, 2], [60, 3], [90, 4], [300, 5]], "b") +
                note(24, 118, "debounce", "a") + row(114, [[190, 4], [400, 5]], "a") +
                note(24, 176, "throttle", "g") + row(172, [[0, 1], [100, 4], [300, 5]], "g") +
                [0, 100, 190, 300, 400].map((ms) => mid(x(ms), 212, ms + " ms")).join("");
        }, "Debounce: 2 calls, each after 100 ms of silence · Throttle: 3 calls, the first at once", "b"),

        /* ---- 45. Decision playbook */
        "value-event-or-time": diagram("First Ask: Is This About a Value, an Event or Time?", 270, () => {
            const cols = [
                [18, "data changes", "array methods", "Map · Set · array", "b"],
                [252, "a user acts", "event listeners", "long list: delegate", "a"],
                [486, "you must wait", "promises + await", "cancel: AbortController", "p"],
            ];
            return card(260, 16, 200, 36, "value, event or time?", "a") +
                arr(300, 52, 126, 88, "s") + arr(360, 52, 360, 88, "s") + arr(420, 52, 594, 88, "s") +
                cols.map(([x, when, tool, extra, k]) => card(x + 20, 92, 176, 32, when, k) + arr(x + 108, 124, x + 108, 152, k) +
                    card2(x, 156, 216, 50, tool, extra, "g")).join("");
        }, "Pick the kind of problem first, then the data structure, then make it faster", "g"),

        /* ---- Case study: live search */
        "case-search-path": diagram("Every Key Cancels Old Work; Only a Quiet, Unknown Query Is Sent", 300, () => {
            return card(14, 24, 140, 40, "key: dune", "a") + arr(154, 44, 190, 44, "a") +
                card2(194, 20, 160, 48, "abort old request", "restart timer", "p") + arr(354, 44, 390, 44, "a") +
                card2(394, 20, 130, 48, "quiet pause", "about 300 ms", "p") + arr(524, 44, 560, 44, "a") +
                card(564, 24, 140, 40, "in the cache?", "a") +
                arr(600, 64, 500, 106, "g") + note(528, 80, "yes", "g") +
                arr(644, 68, 644, 106, "a") + note(654, 90, "no", "a") +
                card2(394, 110, 140, 48, "show saved", "no request", "g") +
                card2(564, 110, 140, 48, "fetch(url)", "with a signal", "a") +
                arr(580, 158, 520, 184, "a") +
                card(394, 188, 140, 40, "res.ok?", "a") +
                arr(394, 208, 358, 208, "g") + mid(374, 200, "yes", "g") +
                arr(534, 208, 560, 208, "r") + mid(548, 200, "no", "r") +
                card2(194, 184, 160, 48, "save in the Map", "then show", "g") +
                card2(564, 184, 140, 48, "show message", "cache unchanged", "r");
        }, "A newer key always wins, and only a good answer is saved", "a"),

        /* ---- Mental models */
        "mm-two-names-one-object": diagram("Two Arrows to One Object Share Every Change", 270, () => {
            return mid(100, 26, "names", "w") + mid(500, 26, "objects in memory", "w") +
                card(50, 44, 100, 34, "a", "a") + card(50, 96, 100, 34, "b", "a") + card(50, 160, 100, 34, "c", "b") +
                card2(400, 62, 200, 50, "{ qty: 2 }", "one shared object", "a") +
                card2(400, 154, 200, 50, "{ qty: 1 }", "copy made by { ...a }", "b") +
                arr(150, 61, 396, 78, "a") + arr(150, 113, 396, 96, "a") + arr(150, 177, 396, 178, "b") +
                note(200, 130, "b.qty = 2  ->  a.qty is 2, c.qty stays 1", "w");
        }, "const b = a copies the arrow; { ...a } makes a new object, one level deep", "a"),
        "mm-closure-boxes": diagram("A Name Is Looked Up Outwards, and the Outer Box Stays Alive", 290, () => {
            return panel(20, 14, 680, 214, "global: const tick = makeCounter()", "s") +
                panel(60, 56, 600, 156, "makeCounter() call: its box stays after the return", "p") +
                card(90, 116, 150, 40, "count = 2", "g") +
                panel(380, 98, 250, 98, "tick() call: count++", "a") +
                card(430, 144, 150, 36, "no own count", "s") +
                arr(376, 136, 244, 136, "a") + mid(310, 126, "looks outward", "a");
        }, "tick keeps count alive; code outside makeCounter cannot reach it", "p"),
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
