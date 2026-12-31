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
        /* ---- pack: rw-a */
        /* ---- rw-a: topics 1-6 */
        "editions-timeline": diagram("One Edition Every June — What the Last Five Years Added", 250, () => {
            const cols = [["ES2023", "b", ["toSorted()", "findLast()"], ""], ["ES2024", "b", ["Object.groupBy()", "withResolvers()", "regex v flag"], ""],
                ["ES2025", "b", ["iterator helpers", "Set methods", "RegExp.escape()"], ""], ["ES2026", "a", ["Map getOrInsert()", "Array.fromAsync()", "Error.isError()"], "this course"],
                ["ES2027", "s", ["Temporal", "using", "Iterator.zip()"], "finished, waiting"]];
            return arr(18, 30, 702, 30, "s") + cols.map(([year, k, items, tag], i) => {
                const x = 18 + i * 138;
                return seg(x + 65, 24, x + 65, 36, k, "", 2.4) + (tag ? mid(x + 65, 16, tag, k === "a" ? "a" : "", 9.8) : "") +
                    pill(x, 46, 130, 28, year, k, 11.4) + box(x, 82, 130, 100, k) +
                    items.map((t, j) => mid(x + 65, 108 + j * 24, t, k === "s" ? "" : "w", 9.8)).join("");
            }).join("");
        }, "A feature can be in the standard before your engine has it — test with typeof", "a"),

        "spec-engine-runtime-layers": diagram("ECMAScript Is the Rulebook — V8 Follows It — Node.js Is Built Around V8", 250, () => {
            const col = (x, tag, name, sub, k, lines) =>
                pill(x + 45, 12, 80, 22, tag, k, 9.8) + card2(x, 42, 170, 46, name, sub, k) +
                box(x, 100, 170, 86, "s") + lines.map((t, j) => mid(x + 85, 124 + j * 22, t, j === 2 && k === "g" ? "r" : "")).join("");
            return col(18, "SPEC", "ECMAScript", "a document", "g", ["syntax, types", "promises, modules", "no fetch, no files"]) +
                arr(192, 65, 271, 65, "a") + mid(231, 56, "followed by", "a", 9.4) +
                col(275, "ENGINE", "V8", "a C++ program", "p", ["parser, bytecode", "JIT compiler", "garbage collector"]) +
                arr(449, 65, 528, 65, "a") + mid(488, 56, "built into", "a", 9.4) +
                col(532, "RUNTIME", "Node.js", "V8 + libuv + APIs", "b", ["libuv event loop", "fs, http, process", "thread pool"]);
        }, "Chrome wraps the same V8 in a different runtime: it has the DOM, and no fs", "b"),

        "number-conversion-inputs": diagram('Number() Turns "" and null Into 0 — and "4x" and undefined Into NaN', 262, () => {
            const rows = [['"42"', "42", "g", "only digits: the number you expect"], ['""', "0", "a", "empty text counts as 0"], ["null", "0", "a", "null counts as 0"],
                ['"4x"', "NaN", "r", "one bad character spoils it all"], ["undefined", "NaN", "r", "nothing there to convert"]];
            return mid(95, 22, "x", "w", 11) + mid(315, 22, "Number(x)", "w", 11) +
                rows.map(([x, out, k, why], i) => {
                    const y = 32 + i * 34;
                    return card(30, y, 130, 26, x, "s", 11.4) + arr(160, y + 13, 236, y + 13, k) + card(240, y, 150, 26, out, k, 11.4) + note(408, y + 17, why, k);
                }).join("");
        }, 'Check for "" and null before Number(): both become 0, which looks like a real answer', "a"),

        "const-locks-binding": diagram("const Locks the Arrow From the Name to the Object — Not the Object", 260, () =>
            panel(18, 12, 200, 190, "NAME", "a") +
            card(40, 60, 156, 34, "const user", "a") +
            mid(118, 130, "this arrow is locked", "a") +
            panel(300, 12, 402, 190, "HEAP MEMORY", "b") +
            arr(196, 72, 326, 72, "a") +
            card2(330, 50, 200, 48, '{ name: "Grace" }', 'was "Ada"', "b") +
            note(544, 68, "user.name = …", "g") + note(544, 86, "allowed", "g") +
            arr(196, 88, 326, 150, "r", "5 4") +
            card(330, 138, 76, 34, "{ }", "s", 11) +
            note(422, 142, "user = {}", "r") + note(422, 160, "TypeError: Assignment to", "r") + note(422, 178, "constant variable.", "r"),
            "const stops reassignment only — use Object.freeze(user) when the object must not change", "a"),

        "logical-assign-options": diagram('??= Fills Only What Is Missing — ||= Also Replaces an Empty Value', 250, () => {
            const rows = [["retries: 0", "retries ??= 3", "retries: 0", "kept: 0 is a real value", "g"], ["no timeout", "timeout ??= 5000", "timeout: 5000", "set: it was missing", "a"],
                ['name: ""', 'name ||= "guest"', 'name: "guest"', 'set: "" is falsy', "a"]];
            return mid(94, 26, "before", "w", 11) + mid(306, 26, "assignment", "w", 11) + mid(591, 26, "after", "w", 11) +
                rows.map(([before, op, after, why, k], i) => {
                    const y = 38 + i * 52;
                    return card(24, y, 140, 40, before, "s", 11) + arr(164, y + 20, 192, y + 20, "s") + card(196, y, 220, 40, op, "p", 11.4) +
                        arr(416, y + 20, 482, y + 20, k) + card2(486, y, 210, 40, after, why, k);
                }).join("");
        }, 'Use ??= for defaults — ||= would also overwrite a real 0, "" or false', "g"),

        "optional-chain-stops-early": diagram("?. Stops the Chain at a Missing Value — a Plain Dot Throws There", 250, () => {
            const lane = (y, expr, what, how, res, why, k) =>
                card(18, y, 190, 42, expr, "b", 11.4) + arr(208, y + 21, 232, y + 21, "a") +
                card2(236, y, 230, 42, what, how, "p") + arr(466, y + 21, 490, y + 21, k) +
                card2(494, y, 208, 42, res, why, k);
            return note(18, 22, "cfg = { retry: { count: 0 } }     there is no cfg.timeout") +
                lane(34, "cfg.timeout.ms", "cfg.timeout is undefined", "the dot reads .ms anyway", "TypeError", "reading 'ms' of undefined", "r") +
                lane(88, "cfg.timeout?.ms", "cfg.timeout is undefined", "?. stops the chain here", "undefined", "no error", "g") +
                lane(142, "cfg?.timeout.ms", "cfg exists, timeout does not", "?. guards only cfg", "TypeError", "the guard is one step early", "r");
        }, "Put ?. right after the part that may be missing — and nowhere else", "g"),

        "safe-integer-limit": diagram("Above 2^53 − 1 a number Skips Whole Numbers — a BigInt Does Not", 232, () => {
            const ticks = [[110, "9007199254740991", "g", "MAX_SAFE_INTEGER"], [270, "9007199254740992", "a", "nearest slot"], [450, "9007199254740993", "r", "no number slot here"], [630, "9007199254740994", "s", "next slot"]];
            return card2(150, 12, 240, 46, "9007199254740991 + 2", "number: rounds to …992", "a") + arr(270, 58, 270, 90, "a") +
                card2(400, 12, 240, 46, "9007199254740991n + 2n", "BigInt: exactly …993n", "g") + arr(450, 58, 450, 90, "g") +
                arr(30, 100, 696, 100, "s") +
                ticks.map(([x, v, k, what]) => seg(x, 93, x, 107, k, k === "r" ? "2 3" : "", 2.4) + mid(x, 126, v, k === "s" ? "" : k, 9.8) + mid(x, 144, what, k === "s" ? "" : k, 9.6)).join("") +
                mid(360, 166, "from 2^53 on, a number can hold only every second whole number");
        }, "Number.isSafeInteger(id) tells you whether a whole number is still exact", "g"),

        "utf16-units-thumbs-up": diagram("One Thumbs-Up Is 1 Code Point but 2 UTF-16 Units — .length Counts Units", 240, () =>
            card2(18, 20, 176, 44, "thumbs-up emoji", "1 code point: U+1F44D", "b") + arr(194, 42, 218, 42, "a") +
            cells(["D83D", "DC4D"], 222, 26, 76, { k: "a" }) + mid(295, 78, "2 UTF-16 units", "a") +
            arr(368, 42, 400, 42, "s") +
            pill(404, 14, 298, 24, ".length → 2  (counts units)", "r") + pill(404, 46, 298, 24, "[...text].length → 1  (code points)", "g") +
            note(18, 108, "family emoji: 3 people joined by 2 invisible joiners (U+200D)") +
            cells(["1F468", "200D", "1F469", "200D", "1F467"], 18, 118, 76, { k: "b", hl: { 1: "s", 3: "s" } }) +
            mid(205, 170, "5 code points, stored as 8 UTF-16 units") +
            arr(392, 134, 426, 134, "s") +
            pill(430, 106, 272, 24, "[...text].length → 5", "r") + pill(430, 138, 272, 24, "Intl.Segmenter → 1 grapheme", "g"),
            "Count graphemes with Intl.Segmenter when the number must match what the user sees", "g"),

        "switch-fall-through": diagram("Without break, a switch Runs On Into the Next case", 250, () => {
            const rows = [['case "new":  bill(); break;', "s", "no match: skipped", ""], ['case "paid":  pack();', "a", "match: pack() runs, no break", "g"],
                ['case "shipped":  ship(); break;', "r", "runs too: ship(), then break", "r"], ['case "cancelled":  refund();', "s", "never reached", ""]];
            return card(18, 62, 136, 30, 'status = "paid"', "a", 11) + arr(154, 77, 186, 77, "a") +
                rows.map(([code, k, what, nk], i) => {
                    const y = 14 + i * 48;
                    return card(190, y, 262, 30, code, k, 11) + note(468, y + 19, what, nk);
                }).join("") +
                arr(321, 92, 321, 106, "r") + note(331, 104, "falls through", "r", "start", 9.6);
        }, 'For "paid" this runs pack() and ship() — end every case with break or return', "r"),

        "label-break-two-loops": diagram("A Plain break Leaves One Loop — break search Leaves Both", 250, () => {
            const side = (x, title, k, hl, word, wk, logs) =>
                panel(x, 12, 336, 180, title, k) +
                note(x + 20, 75, "row 0") + cells(["1", "2"], x + 76, 54, 60, { k: "b", hl: { 0: "g", 1: "a" } }) + note(x + 206, 75, "2 → break", "a") +
                note(x + 20, 123, "row 1") + cells(["3", "4"], x + 76, 102, 60, { k: "b", hl }) + note(x + 206, 123, word, wk) +
                mid(x + 168, 172, logs, k);
            return side(18, "if (cell === 2) break;", "r", { 0: "r", 1: "r" }, "still checked", "r", "logs: checked 1, checked 3, checked 4") +
                side(366, "if (cell === 2) break search;", "g", { 0: "s", 1: "s" }, "never visited", "", "logs: checked 1");
        }, "Put the label on the outer loop: search: for (const row of grid) { … }", "g"),
        /* ---- pack: rw-b */
        /* ---- rw-b: Basic units 2 and 3 */
        "array-end-vs-front": diagram("push Adds at the End and Moves Nothing — unshift Moves Every Item", 270, () => {
            const lx = (i) => 40 + i * 60, rx = (i) => 392 + i * 60;
            return panel(18, 12, 332, 200, "push(4): ADD AT THE END", "g") +
                cells(["10", "2", "30"], 40, 58, 60, { idx: true }) +
                [0, 1, 2].map((i) => arr(lx(i) + 27, 94, lx(i) + 27, 128, "s")).join("") +
                cells(["10", "2", "30", "4"], 40, 150, 60, { idx: true, hl: { 3: "g" } }) +
                mid(184, 202, "0 items moved · 4 is new", "g") +
                panel(370, 12, 332, 200, "unshift(4): ADD AT THE FRONT", "r") +
                cells(["10", "2", "30"], 392, 58, 60, { idx: true }) +
                [0, 1, 2].map((i) => arr(rx(i) + 27, 94, rx(i + 1) + 22, 128, "a")).join("") +
                cells(["4", "10", "2", "30"], 392, 150, 60, { idx: true, hl: { 0: "g", 1: "a", 2: "a", 3: "a" } }) +
                mid(536, 202, "3 items moved: O(n) · 4 is new", "r");
        }, "push and pop work at the end and move nothing · shift and unshift renumber every item", "g"),

        "fn-arrow-object-parens": diagram("After =>, Braces Mean a Function Body — Add Parentheses to Return an Object", 256, () =>
            panel(18, 12, 332, 188, "WRONG: BRACES ALONE", "r") +
            card(36, 52, 296, 34, "const make = () => { id: 1 };", "r", 11.2) +
            note(40, 110, "{ }  is read as the function body") + note(40, 128, "id:  is read as a label, 1 is unused") +
            card(36, 148, 296, 34, "make() → no value comes back", "r") +
            panel(370, 12, 332, 188, "RIGHT: PARENTHESES AROUND IT", "g") +
            card(388, 52, 296, 34, "const make = () => ({ id: 1 });", "g", 11.2) +
            note(392, 110, "( )  makes it an expression") + note(392, 128, "{ }  is now an object literal") +
            card(388, 148, 296, 34, "make() → { id: 1 }", "g"),
            "No error warns you: the wrong version runs and returns no value at all", "r"),

        "spread-copies-one-level": diagram("Spread Copies the Top Level — the Nested Object Is Still Shared", 296, () =>
            card2(30, 36, 250, 58, "order = { id: 7, book }", "the original", "b") +
            card2(30, 150, 250, 58, "copy = { ...order }", "a new top level", "g") +
            note(292, 58, ".book", "a") + note(292, 200, ".book", "a") +
            arr(280, 72, 436, 108, "a") + arr(280, 172, 436, 136, "a") +
            card2(440, 92, 250, 60, '{ title: "Emma" }', "one object, reached from both", "r") +
            note(440, 178, 'copy.book.title = "Emma"', "r") + note(440, 196, "→ order.book.title changes too", "r") +
            note(30, 232, "copy.id = 8 → order.id is still 7", "g"),
            "Copy every level you change, or call structuredClone(order) to copy all levels", "b"),

        "error-try-catch-finally-paths": diagram("finally Runs on Both Paths — After a Clean try and After a catch", 282, () =>
            note(18, 70, "no error", "g", "start", 11) + note(18, 166, "error", "r", "start", 11) +
            card2(150, 44, 160, 44, "try", "runs to the end", "g") +
            card2(340, 44, 160, 44, "catch (err)", "skipped", "s") +
            card2(530, 44, 160, 44, "finally", "cleanup ran", "g") +
            curve("M 232 40 C 300 10, 540 10, 606 38", "g") +
            card2(150, 140, 160, 44, "try", "JSON.parse throws", "r") +
            card2(340, 140, 160, 44, "catch (err)", "err.name: SyntaxError", "a") +
            card2(530, 140, 160, 44, "finally", "cleanup ran", "g") +
            arr(310, 162, 336, 162, "r") + arr(500, 162, 526, 162, "a") +
            mid(230, 206, "the rest of try is skipped", "r") + mid(610, 206, "always last", "g"),
            "finally runs whether try succeeds or throws · keep it for cleanup, never return from it", "g"),

        "error-class-instanceof-check": diagram("In catch, Handle the Errors You Know and Throw the Rest Again", 256, () =>
            card2(18, 86, 170, 52, "catch (err)", "anything thrown", "b") +
            mid(103, 160, "load(404) threw") +
            arr(188, 112, 236, 112, "a") +
            card(240, 91, 224, 42, "err instanceof HttpError ?", "p", 11) +
            arr(464, 102, 516, 70, "g") + note(468, 72, "yes", "g") +
            arr(464, 122, 516, 158, "r") + note(468, 162, "no", "r") +
            card2(520, 34, 182, 52, "handle it", "HttpError 404", "g") +
            card2(520, 140, 182, 52, "throw err", "not ours: pass it on", "r"),
            "Check the kind with instanceof or a fixed code, never with the message text", "g"),

        "promise-three-states": diagram("A Promise Starts Pending and Settles Once — Fulfilled or Rejected", 286, () =>
            mid(130, 80, 'fetch("/books")', "w", 11) +
            card2(40, 92, 180, 56, "pending", "no result yet", "a") +
            mid(130, 170, "settles once,") + mid(130, 186, "then never changes") +
            arr(220, 108, 466, 64, "g") + mid(330, 66, "the answer arrives", "g") +
            arr(220, 132, 466, 176, "r") + mid(330, 182, "the network is down", "r") +
            card2(470, 30, 220, 56, "fulfilled", "has a value: the books", "g") +
            mid(580, 104, "await gives you the value", "g") +
            card2(470, 148, 220, 56, "rejected", "has an error: offline", "r") +
            mid(580, 222, "await throws it into catch", "r"),
            "One promise, one result: once settled, it keeps its value or its error for good", "b"),

        "promise-chain-vs-await": diagram("A then Chain and await Do the Same Work — Each Step Waits for the One Before", 292, () =>
            panel(18, 12, 684, 100, "PROMISE CHAIN", "b") +
            card2(36, 52, 190, 46, "getUser(1)", '→ { id: 1, name: "Ada" }', "b") +
            card2(264, 52, 200, 46, ".then(getPosts)", '→ [ "Ada\'s post" ]', "b") +
            card2(502, 52, 182, 46, ".then(log)", "chain: Ada's post", "g") +
            arr(226, 75, 260, 75, "b") + arr(464, 75, 498, 75, "b") +
            panel(18, 124, 684, 100, "ASYNC / AWAIT", "p") +
            card2(36, 164, 190, 46, "await getUser(1)", "→ user", "p") +
            card2(264, 164, 200, 46, "await getPosts(user)", "→ posts", "p") +
            card2(502, 164, 182, 46, "console.log(...)", "await: Ada's post", "g") +
            arr(226, 187, 260, 187, "p") + arr(464, 187, 498, 187, "p"),
            "Errors: one .catch() at the end of the chain · try / catch around the await lines", "g"),

        "module-index-reexport": diagram("An index.js Passes Exports On — Callers Need One Import Path", 276, () => {
            const rows = [[56, "g"], [98, "g"], [140, "a"]];
            const col = (x, w, labels) => rows.map(([y, k], i) => card(x, y, w, 30, labels[i], k, 11)).join("");
            return panel(18, 12, 200, 206, "math.js", "b") + col(32, 172, ["export area", "export PI", "export default"]) +
                panel(262, 12, 216, 206, "index.js", "p") + col(276, 188, ["area", "PI", "default as double"]) +
                mid(370, 200, 'export … from "./math.js"') +
                panel(522, 12, 180, 206, "app.js", "b") + col(536, 152, ["area", "PI", "double"]) +
                mid(612, 200, 'from "./index.js"') +
                rows.map(([y, k]) => arr(204, y + 15, 272, y + 15, k) + arr(464, y + 15, 532, y + 15, k)).join("");
        }, "One import line in app.js · files behind index.js can move without breaking callers", "g"),

        "dom-prevent-vs-stop": diagram("preventDefault Cancels the Browser's Action — stopPropagation Stops the Bubbling", 282, () => {
            const side = (x, title, k1, s1, k2, s2, foot) =>
                panel(x, 12, 332, 210, title, "p") +
                card(x + 22, 52, 288, 32, "click on <a> inside <li>", "a") +
                arr(x + 110, 84, x + 96, 108, k1) + arr(x + 222, 84, x + 236, 108, k2) +
                card2(x + 22, 112, 136, 52, "follow the link", s1, k1) +
                card2(x + 174, 112, 136, 52, "<ul> listener", s2, k2) +
                mid(x + 166, 196, foot);
            return side(18, "event.preventDefault()", "s", "cancelled", "g", "still runs", "the browser's own action is off") +
                side(370, "event.stopPropagation()", "g", "still happens", "s", "never runs", "the bubbling is off");
        }, "Two separate switches: one for the browser's own action, one for listeners further up", "b"),

        "dom-form-submit-to-list": diagram("From submit to a New List Item — the Text Never Passes the HTML Parser", 256, () => {
            const x = (i) => 18 + i * 142;
            const steps = [["submit", "event on the form", "a"], ["preventDefault()", "the page stays", "p"], ["FormData(form)", '{ name: "Ada" }', "b"],
                ["createElement", 'textContent = "Ada"', "p"], ["append", "<li>Ada</li>", "g"]];
            return steps.map(([label, sub, k], i) => card2(x(i), 56, 116, 56, label, sub, k) + (i ? arr(x(i) - 26, 84, x(i) - 4, 84, "a") : "")).join("") +
                steps.map((_, i) => mid(x(i) + 58, 44, i + 1, "", 9.6)).join("") +
                mid(x(2) + 58, 138, "keys come from each") + mid(x(2) + 58, 154, "input's name attribute") +
                mid(x(3) + 100, 180, "plain text: <b> stays the characters <b>", "g");
        }, "Listen for submit on the form: it fires for the button and for Enter in a text field", "g"),

        "fetch-url-search-params": diagram("searchParams.set Escapes the & — a URL Joined by Hand Breaks in Two", 292, () =>
            panel(18, 12, 684, 100, "JOINED BY HAND", "r") +
            card(36, 52, 290, 32, '"?q=" + "tea & cake"', "r") + arr(326, 68, 376, 68, "r") +
            card(380, 52, 304, 32, "?q=tea & cake", "r") +
            note(36, 102, "the & ends the value of q", "r") + note(380, 102, 'server reads  q = "tea "  and  " cake" = ""', "r", "start", 10) +
            panel(18, 124, 684, 100, "WITH url.searchParams.set", "g") +
            card(36, 164, 290, 32, 'set("q", "tea & cake")', "p") + arr(326, 180, 376, 180, "g") +
            card(380, 164, 304, 32, "?q=tea+%26+cake", "g") +
            note(36, 214, "space → +  ·  & → %26", "p") + note(380, 214, 'server reads  q = "tea & cake"', "g"),
            "URLSearchParams escapes every value, so one value stays one value", "g"),

        "fetch-status-families": diagram("The First Digit of the Status Says Who Must Act — Nobody, You or the Server", 262, () => {
            const fam = (x, title, k, lines, ok, act) =>
                panel(x, 12, 216, 192, title, k) +
                lines.map((s, i) => note(x + 16, 62 + i * 18, s, "w")).join("") +
                pill(x + 14, 140, 188, 26, ok, k) + mid(x + 108, 188, act, k);
            return fam(18, "2xx: IT WORKED", "g", ["200 OK", "204 No Content: no body"], "res.ok → true", "read the data") +
                fam(252, "4xx: YOUR REQUEST IS WRONG", "a", ["401 sign in", "403 not allowed", "404 not found", "429 slow down"], "res.ok → false", "fix the request") +
                fam(486, "5xx: THE SERVER FAILED", "r", ["500 Internal Server Error", "503 Service Unavailable"], "res.ok → false", "retry later may help");
        }, "fetch fulfils for all three · only res.ok tells you that the status is 200 to 299", "b"),
        /* ---- pack: rw-c */
        /* ---- rw-c: 17. Syntax and ASI */
        "asi-leading-bracket": diagram("A Line That Starts With [ Glues to the Line Above", 286, () =>
            panel(18, 12, 336, 218, "NO SEMICOLON AFTER 1", "r") +
            card(36, 56, 300, 30, "const total = 1", "s") + card(36, 90, 300, 30, "[1, 2, 3].forEach(print)", "s") +
            arr(186, 120, 186, 140, "r") + note(196, 135, "read as", "r") +
            card(36, 144, 300, 30, "const total = 1[1, 2, 3].forEach(print)", "r", 10.4) +
            mid(186, 202, "1[3] is undefined → TypeError", "r", 12) + mid(186, 218, "the [ continues the line above") +
            panel(366, 12, 336, 218, "SEMICOLON AFTER 1", "g") +
            card(384, 56, 300, 30, "const total = 1;", "s") + card(384, 90, 300, 30, "[1, 2, 3].forEach(print)", "s") +
            arr(534, 120, 534, 140, "g") + note(544, 135, "read as", "g") +
            card(384, 144, 300, 30, "two separate statements", "g") +
            mid(534, 202, "prints 1, 2, 3", "g", 12) + mid(534, 218, "the ; ends the first statement"),
            "A line that starts with ( or [ needs a semicolon on the line above", "a"),

        /* ---- rw-c: 18. Execution contexts and the call stack */
        "callstack-frames-over-time": diagram("The Call Stack Grows With Each Call and Shrinks With Each Return", 304, () => {
            const steps = [
                ["start", ["module"]],
                ["call first()", ["module", "first"]],
                ["call second()", ["module", "first", "second"]],
                ["second returns 41", ["module", "first"]],
                ["first returns 42", ["module"]],
            ];
            return steps.map(([label, frames], i) => {
                const x = 18 + i * 138;
                return mid(x + 58, 28, String(i + 1), "w", 12) +
                    frames.map((f, j) => card(x, 176 - j * 40, 116, 32, f, j === frames.length - 1 ? "a" : "b")).join("") +
                    seg(x, 214, x + 116, 214, "s") + mid(x + 58, 234, label, "", 10) +
                    (i < 4 ? arr(x + 119, 192, x + 134, 192, "s") : "");
            }).join("") + note(18, 60, "amber = the frame that is running", "a");
        }, "Only the top frame runs; a frame leaves the stack when its function returns", "a"),

        /* ---- rw-c: 19. Scope chain and closures */
        "scope-chain-lookup": diagram("A Name Is Looked Up From the Inside Out", 312, () =>
            panel(18, 12, 400, 242, "MODULE SCOPE", "b") +
            card(34, 50, 180, 28, "shopName = \"Bookshop\"", "b", 10.4) +
            panel(34, 88, 368, 154, "makeCounter(10) SCOPE", "p") +
            card(50, 124, 120, 28, "count = 10", "p", 10.4) +
            panel(50, 162, 336, 68, "inc SCOPE: THE LOOKUP STARTS HERE", "a") +
            mid(218, 216, "no local names", "", 10.4) +
            card(440, 40, 104, 30, "count", "a") + arr(544, 55, 566, 55, "g") + card(570, 40, 132, 30, "makeCounter: 10", "g", 10.4) +
            note(440, 88, "found 1 scope out") +
            card(440, 112, 104, 30, "shopName", "a") + arr(544, 127, 566, 127, "g") + card(570, 112, 132, 30, "module: \"Bookshop\"", "g", 10.4) +
            note(440, 160, "found 2 scopes out") +
            card(440, 184, 104, 30, "discount", "a") + arr(544, 199, 566, 199, "r") + card(570, 184, 132, 30, "ReferenceError", "r", 10.4) +
            note(440, 232, "no scope has this name", "r"),
            "The search goes outwards only and stops at the first scope that has the name", "a"),

        /* ---- rw-c: 20. this */
        "this-detached-method": diagram("Copy a Method Out of Its Object and It Loses this", 282, () => {
            const rows = [
                ["user.greet()", "user", "b", "user", "g", "\"Hi, Ada\"", "g"],
                ["detached()", "nothing", "s", "undefined", "r", "TypeError", "r"],
                ["bound()", "nothing", "s", "user (fixed by bind)", "g", "\"Hi, Ada\"", "g"],
            ];
            return mid(98, 28, "the call", "w", 11) + mid(278, 28, "left of the dot", "w", 11) + mid(458, 28, "this", "w", 11) + mid(630, 28, "result", "w", 11) +
                rows.map(([call, left, lk, th, tk, res, rk], r) => {
                    const y = 40 + r * 50;
                    return card(18, y, 160, 34, call, "a") + arr(178, y + 17, 204, y + 17, "s") +
                        card(208, y, 140, 34, left, lk) + arr(348, y + 17, 374, y + 17, "s") +
                        card(378, y, 160, 34, th, tk, 10.4) + arr(538, y + 17, 564, y + 17, "s") +
                        card(568, y, 134, 34, res, rk);
                }).join("") +
                mid(360, 206, "detached = user.greet copies only the function") +
                mid(360, 222, "bound = user.greet.bind(user) fixes this for good");
        }, "this comes from the call: with no object before the dot, there is no this", "a"),

        /* ---- rw-c: 21. Property descriptors */
        "descriptor-assign-vs-define": diagram("Assignment Sets All Three Flags to true, defineProperty Sets Them to false", 288, () =>
            panel(18, 12, 336, 220, "PLAIN ASSIGNMENT", "b") +
            card(36, 54, 300, 30, "book.price = 12", "b") +
            ["writable: true", "enumerable: true", "configurable: true"].map((t, i) => card(36, 96 + i * 34, 300, 28, t, "g", 10.8)).join("") +
            mid(186, 218, "can change, is listed, can be deleted") +
            panel(366, 12, 336, 220, "Object.defineProperty", "p") +
            card(384, 54, 300, 30, "defineProperty(book, \"isbn\", { value: \"978-0\" })", "p", 9.6) +
            ["writable: false", "enumerable: false", "configurable: false"].map((t, i) => card(384, 96 + i * 34, 300, 28, t, "r", 10.8)).join("") +
            mid(534, 218, "read-only, not listed, cannot be deleted"),
            "defineProperty sets every flag you leave out to false, so write the ones you want", "a"),

        "freeze-shallow-nested": diagram("freeze Locks One Level — the Object Inside Stays Open", 284, () =>
            panel(18, 12, 310, 136, "config: FROZEN", "b") +
            card(36, 52, 274, 30, "port: 80", "b") + card(36, 92, 274, 30, "db: (link to another object)", "b", 10.4) +
            arr(312, 107, 396, 107, "a") +
            panel(400, 12, 302, 136, "config.db: NOT FROZEN", "a") +
            card(418, 52, 266, 30, "host: \"localhost\"", "a") +
            mid(551, 112, "freeze did not come this far") +
            card(18, 164, 310, 32, "config.port = 1  →  TypeError", "g", 10.8) +
            card(400, 164, 302, 32, "config.db.host = \"evil\"  →  works", "r", 10.8) +
            mid(173, 214, "blocked, as intended", "g") + mid(551, 214, "leaks through", "r"),
            "Freeze every nested object as well, for example with a deepFreeze helper", "a"),

        /* ---- rw-c: 22. Prototypes */
        "prototype-write-own": diagram("A Read Walks Up the Chain, a Write Stays on the Object", 306, () =>
            panel(18, 12, 336, 236, "READ dev.level", "b") +
            card2(60, 46, 252, 44, "proto", "level: 1, greet()", "g") +
            arr(186, 146, 186, 96, "a") + note(196, 125, "not on dev: go up", "a") +
            card2(60, 150, 252, 44, "dev", "name: \"Ada\"", "a") +
            mid(186, 222, "dev.level → 1 (inherited)", "g", 11) +
            panel(366, 12, 336, 236, "WRITE dev.level = 3", "p") +
            card2(408, 46, 252, 44, "proto", "level: 1 (unchanged)", "s") +
            seg(534, 146, 534, 94, "s", "4 4") + note(544, 125, "the write does not go up") +
            card2(408, 150, 252, 44, "dev", "name: \"Ada\", level: 3 ← new", "g") +
            mid(534, 222, "dev.level → 3, proto.level → 1", "g", 11),
            "The new own property hides the inherited one; other objects still see level: 1", "a"),

        "instanceof-walks-chain": diagram("instanceof Looks for Class.prototype on the Chain", 268, () =>
            mid(360, 28, "the [[Prototype]] chain of rex, followed from left to right") +
            card(18, 44, 70, 36, "rex", "a") + arr(88, 62, 110, 62, "a") +
            card(114, 44, 136, 36, "Dog.prototype", "b") + arr(250, 62, 272, 62, "a") +
            card(276, 44, 156, 36, "Animal.prototype", "b") + arr(432, 62, 454, 62, "a") +
            card(458, 44, 156, 36, "Object.prototype", "b") + arr(614, 62, 636, 62, "s") +
            card(640, 44, 62, 36, "null", "s") +
            mid(182, 104, "rex instanceof Dog") + pill(142, 114, 80, 26, "true", "g") +
            mid(354, 104, "rex instanceof Animal") + pill(314, 114, 80, 26, "true", "g") +
            mid(536, 104, "rex instanceof Object") + pill(496, 114, 80, 26, "true", "g") +
            card(18, 162, 250, 32, "Object.create(null)", "s") + arr(268, 178, 290, 178, "s") + card(294, 162, 62, 32, "null", "s") +
            note(372, 174, "empty chain, so", "r") + note(372, 190, "instanceof Object is false", "r"),
            "It checks links, not who built the object: true if Class.prototype is on the chain", "a"),

        /* ---- rw-c: 23. Classes */
        "class-build-order": diagram("The Parent Is Built First — the Child's Fields Come After super()", 284, () =>
            note(18, 71, "Base", "b") + note(18, 171, "Child", "a") +
            card(70, 150, 130, 34, "1 new Child()", "a") + arr(135, 146, 135, 92, "s") +
            card(70, 50, 170, 34, "2 Base constructor", "b") + arr(240, 67, 262, 67, "s") +
            card(266, 50, 170, 34, "3 this.describe()", "b") + arr(351, 88, 351, 146, "r") +
            card(246, 150, 210, 34, "4 label is undefined", "r") + arr(456, 167, 478, 167, "s") +
            card(482, 150, 220, 34, "5 label = \"ready\" is set", "g") +
            mid(351, 204, "the child's describe() runs", "r") + mid(351, 220, "before the child's fields exist", "r") +
            mid(592, 204, "only after super() returns", "g"),
            "Do not call a method that a subclass can override from a constructor", "a"),

        "class-static-vs-instance": diagram("static Members Live on the Class, Not on Each Instance", 288, () =>
            panel(18, 12, 200, 152, "t (ONE INSTANCE)", "g") +
            card(34, 52, 168, 28, "#celsius: 100", "g", 10.8) +
            arr(218, 100, 256, 100, "a") + mid(239, 90, "link", "a", 9.4) +
            panel(260, 12, 200, 152, "Temperature.prototype", "b") +
            card(276, 52, 168, 28, "get celsius", "b", 10.8) +
            panel(502, 12, 200, 152, "Temperature (THE CLASS)", "p") +
            card(518, 52, 168, 28, "static fromF()", "p", 10.8) + card(518, 86, 168, 28, "static get count", "p", 10.8) + card(518, 120, 168, 28, "static #count: 1", "p", 10.8) +
            mid(239, 188, "t.celsius → 100: found on the chain of t", "g") +
            mid(602, 188, "Temperature.fromF(212)", "g") +
            mid(360, 212, "t.fromF → undefined: the class is not on the chain of t", "r"),
            "Call static members on the class itself: Temperature.fromF(212)", "a"),

        /* ---- rw-c: 24. Copying and equality */
        "json-vs-structured-clone": diagram("The JSON Round Trip Loses Types — structuredClone Keeps Them", 304, () => {
            const rows = [
                ["new Date(0)", "a string", "r", "Date", "g"],
                ["new Set([\"a\"])", "{}", "r", "Set", "g"],
                ["NaN", "null", "r", "NaN", "g"],
                ["undefined", "key removed", "r", "undefined", "g"],
                ["a function", "key removed", "r", "throws", "r"],
            ];
            return mid(125, 26, "value in the object", "w", 11) + mid(361, 26, "JSON round trip", "w", 11) + mid(585, 26, "structuredClone", "w", 11) +
                rows.map(([v, j, jk, sc, sk], r) => {
                    const y = 38 + r * 40;
                    return card(18, y, 214, 32, v, "b") + card(254, y, 214, 32, j, jk) + card(488, y, 214, 32, sc, sk);
                }).join("");
        }, "Use structuredClone for data; neither tool can copy a function", "a"),

        "equality-nan-and-zero": diagram("The Equality Rules Disagree Only on NaN and Signed Zero", 290, () => {
            const head = ["===", "Object.is", "SameValueZero"];
            const rows = [
                ["NaN with NaN", ["false", "true", "true"]],
                ["+0 with -0", ["true", "false", "true"]],
                ["1 with 1", ["true", "true", "true"]],
                ["1 with \"1\"", ["false", "false", "false"]],
            ];
            return head.map((h, i) => mid(316 + i * 156, 26, h, "w", 11)).join("") +
                rows.map(([name, v], r) => {
                    const y = 38 + r * 40;
                    return card(18, y, 214, 32, name, r < 2 ? "a" : "s") +
                        v.map((x, i) => card(244 + i * 156, y, 144, 32, x, x === "true" ? "g" : "r")).join("");
                }).join("") +
                mid(360, 216, "SameValueZero is the rule of Map keys, Set values and includes()");
        }, "Use === by default, and Object.is when NaN or -0 must be told apart", "a"),

        /* ---- rw-c: 25. Proxy and Reflect */
        "proxy-catches-every-key": diagram("A Setter Guards One Name — a Proxy Guards Every Name", 300, () => {
            const writes = ["book.price = -1", "book.stock = -1", "book.sale = -1"];
            const side = (x, title, k, results) => panel(x, 12, 336, 232, title, k) +
                writes.map((w, i) => {
                    const y = 52 + i * 44, [label, c] = results[i];
                    return card(x + 18, y, 150, 32, w, "a", 10.4) + arr(x + 168, y + 16, x + 188, y + 16, c) + card(x + 192, y, 126, 32, label, c, 10.4);
                }).join("");
            return side(18, "SETTER ON price ONLY", "b", [["RangeError", "g"], ["written: -1", "r"], ["written: -1", "r"]]) +
                mid(186, 204, "stock has no setter") + mid(186, 220, "sale is a new key: no setter either") +
                side(366, "PROXY WITH A set TRAP", "p", [["RangeError", "g"], ["RangeError", "g"], ["RangeError", "g"]]) +
                mid(534, 204, "one trap sees every write,") + mid(534, 220, "also for keys that did not exist");
        }, "A getter or setter covers one known property; a Proxy covers all of them", "a"),
        /* ---- pack: rw-d */
        /* ---- 26. Map, Set (rw-d) */
        "set-ops-two-sets": diagram("Three Set Methods, Three Parts of the Same Two Sets", 290, () => {
            const row = (y, label, sub, list, k, kNote) =>
                note(18, y + 16, label, kNote) + note(18, y + 30, sub) +
                cells([1, 2, 3, 4].map((v) => (list.includes(v) ? v : "·")), 230, y, 118,
                    { k: "s", h: 34, hl: Object.fromEntries(list.map((v) => [v - 1, k])) });
            return row(16, "a", "new Set([1, 2, 3])", [1, 2, 3], "b", "b") +
                row(58, "b", "new Set([2, 3, 4])", [2, 3, 4], "b", "b") +
                seg(18, 102, 702, 102, "s", "4 4") +
                row(112, "a.union(b)", "in a or in b", [1, 2, 3, 4], "g", "g") +
                row(154, "a.intersection(b)", "in both", [2, 3], "g", "g") +
                row(196, "a.difference(b)", "in a, not in b", [1], "g", "g");
        }, "Each method returns a new Set — a and b stay as they were", "g"),

        "map-groupby-cities": diagram("Map.groupBy Sends Each Order to the List of Its City", 276, () =>
            [["Oslo", 5, "a"], ["Pune", 9, "b"], ["Oslo", 2, "a"]].map(([city, total, k], i) =>
                card(18, 30 + i * 54, 206, 38, `{ city: "${city}", total: ${total} }`, k, 10.6) +
                arr(224, 49 + i * 54, 262, 97 + (i - 1) * 8, k)).join("") +
            card2(266, 72, 180, 52, "order => order.city", "returns the group key", "p") +
            arr(446, 98, 482, 98, "p") +
            panel(486, 12, 216, 200, "byCity (a Map)", "g") +
            card2(502, 56, 184, 52, '"Oslo" → 2 orders', "totals 5 and 2", "g") +
            card2(502, 132, 184, 52, '"Pune" → 1 order', "total 9", "g"),
            "Groups appear in the order their key was first seen: Oslo, then Pune", "g"),

        /* ---- 27. Symbols (rw-d) */
        "symbol-for-registry": diagram('Symbol("id") Is New Every Time — Symbol.for("id") Is Shared', 292, () =>
            panel(18, 12, 336, 222, "Symbol(\"id\") — called twice", "a") +
            card(34, 56, 144, 36, 'a = Symbol("id")', "b", 10.6) + card(194, 56, 144, 36, 'b = Symbol("id")', "b", 10.6) +
            arr(106, 92, 106, 132, "a") + arr(266, 92, 266, 132, "a") +
            card(34, 136, 144, 40, "symbol no. 1", "a") + card(194, 136, 144, 40, "symbol no. 2", "a") +
            mid(186, 208, "a === b → false", "a", 11.4) +
            panel(366, 12, 336, 222, "Symbol.for(\"id\") — called twice", "g") +
            card(382, 56, 144, 36, 'a = Symbol.for("id")', "b", 9.8) + card(542, 56, 144, 36, 'b = Symbol.for("id")', "b", 9.8) +
            arr(454, 92, 500, 132, "g") + arr(614, 92, 568, 132, "g") +
            card2(426, 136, 216, 44, 'registry key "id"', "one shared symbol", "g") +
            mid(534, 208, "a === b → true", "g", 11.4),
            "Use Symbol() for a key of your own, Symbol.for() to share one across modules", "p"),

        "using-dispose-order": diagram("When the Block Ends, using Closes the Last Resource First", 262, () => {
            const steps = [
                ["open a.txt", "using a", "b"], ["open b.txt", "using b", "b"], ["working", "block body", "a"],
                ["close b.txt", "b[Symbol.dispose]()", "g"], ["close a.txt", "a[Symbol.dispose]()", "g"],
            ];
            return steps.map(([label, sub, k], i) =>
                card2(18 + i * 141, 40, 120, 50, label, sub, k) +
                (i < 4 ? arr(138 + i * 141, 65, 155 + i * 141, 65, i === 2 ? "p" : "s") : "")).join("") +
                mid(431, 26, "block ends: }", "p") + seg(431, 32, 431, 60, "p", "3 3") +
                seg(219, 94, 219, 118, "g") + seg(219, 118, 501, 118, "g") + arr(501, 118, 501, 96, "g") +
                mid(360, 136, "b: opened last, closed first", "g") +
                seg(78, 94, 78, 156, "b") + seg(78, 156, 642, 156, "b") + arr(642, 156, 642, 96, "b") +
                mid(360, 174, "a: opened first, closed last", "b") +
                mid(360, 196, "the same happens after an error or an early return");
        }, "Cleanup runs by itself, in reverse order of opening", "g"),

        /* ---- 28. Iterators and generators (rw-d) */
        "iterator-helpers-lazy": diagram("One Item Goes Through the Whole Chain Before the Next Is Made", 296, () => {
            const X = [18, 176, 340, 504], W = [124, 130, 130, 198];
            const rows = [
                [["make 1", "a"], ["odd: dropped", "s"]],
                [["make 2", "a"], ["even: passes", "p"], ["2 * 2 = 4", "p"], ["4 — result 1 of 2", "g"]],
                [["make 3", "a"], ["odd: dropped", "s"]],
                [["make 4", "a"], ["even: passes", "p"], ["4 * 4 = 16", "p"], ["16 — result 2 of 2, stop", "g"]],
                [["5 is never made", "s"]],
            ];
            return ["numbers()", ".filter(even)", ".map(n * n)", ".take(2)"].map((h, i) => mid(X[i] + W[i] / 2, 26, h, "w", 11)).join("") +
                rows.map((row, r) => row.map(([label, k], c) =>
                    card(X[c], 36 + r * 40, W[c], 30, label, k, 10.8) +
                    (c ? arr(X[c - 1] + W[c - 1], 51 + r * 40, X[c] - 4, 51 + r * 40, k === "s" ? "s" : "a") : "")).join("")).join("");
        }, "4 numbers made for 2 results — array methods would need the whole (endless) list first", "p"),

        /* ---- 29. Numbers and typed arrays (rw-d) */
        "float-gap-grows": diagram("The Gap Between Neighbouring Floats Grows With the Number", 270, () =>
            mid(108, 26, "a number", "w", 11) + mid(383, 26, "the next float after it", "w", 11) + mid(627, 26, "gap", "w", 11) +
            [["1", "1.0000000000000002", "2.2e-16", "g"], ["1000", "1000.0000000000001", "1.1e-13", "a"], ["2 ** 53", "2 ** 53 + 2", "2", "r"]].map(([n, next, gap, k], i) => {
                const y = 36 + i * 48;
                return card(18, y, 180, 36, n, "b") + arr(198, y + 18, 254, y + 18, "s") +
                    card(258, y, 250, 36, next, "b") + arr(508, y + 18, 548, y + 18, k) + card(552, y, 150, 36, gap, k);
            }).join("") +
            mid(360, 196, "Number.EPSILON is the gap at 1 only · 2 ** 53 + 1 cannot be stored at all", "w"),
            "Scale the tolerance with the numbers: EPSILON × the larger of the two", "a"),

        "typed-wrap-vs-clamp": diagram("The Same Three Values, Wrapped or Clamped", 262, () => {
            const X = 250, CW = 152;
            const under = (y, list, k) => list.map((s, i) => mid(X + i * CW + (CW - 6) / 2, y, s, k, 9.8)).join("");
            return note(18, 40, "values written", "b") + note(18, 54, "outside 0 to 255") +
                cells([256, -5, 300], X, 26, CW, { k: "b", h: 34 }) +
                note(18, 100, "Uint8Array", "a") + note(18, 114, "wraps around") +
                cells([0, 251, 44], X, 86, CW, { k: "a", h: 34 }) +
                under(134, ["256 - 256", "-5 + 256", "300 - 256"], "a") +
                note(18, 162, "Uint8ClampedArray", "g") + note(18, 176, "stops at the edge") +
                cells([255, 0, 255], X, 148, CW, { k: "g", h: 34 }) +
                under(196, ["above 255 → 255", "below 0 → 0", "above 255 → 255"], "g");
        }, "Wrap for raw byte maths, clamp for colours (canvas pixels use the clamped kind)", "b"),

        /* ---- 30. Regular expressions (rw-d) */
        "regex-escape-term": diagram("Escape the User's Text Before You Build a Pattern From It", 266, () =>
            card2(18, 88, 132, 50, 'term = "c++"', "typed by a user", "b") +
            arr(150, 100, 196, 62, "r") + arr(150, 126, 196, 164, "g") +
            card2(200, 30, 236, 52, 'new RegExp("c++", "gi")', "+ means: repeat", "r") +
            arr(436, 56, 476, 56, "r") +
            card2(480, 30, 222, 52, "SyntaxError", "Nothing to repeat", "r") +
            card2(200, 144, 236, 52, 'RegExp.escape("c++")', "gives \\x63\\+\\+", "p") +
            arr(436, 170, 476, 170, "g") +
            card2(480, 144, 222, 52, "[C++] and [c++] and cc", "2 hits · cc left alone", "g") +
            mid(318, 106, "not escaped", "r") + mid(318, 130, "escaped first", "g"),
            "After escaping, every character of the term stands only for itself", "g"),

        "regex-greedy-vs-lazy": diagram("Greedy Runs to the Last Closing Tag — Lazy Stops at the First", 252, () => {
            const parts = ["<b>", "hi", "</b>", "<b>", "ok", "</b>"];
            return note(18, 44, "/<b>.*<\\/b>/", "a", "start", 11) + note(18, 60, "greedy: as much as it can") +
                cells(parts, 216, 28, 81, { k: "a", h: 36 }) +
                mid(456, 82, "match: the whole string, up to the last </b>", "a") +
                note(18, 124, "/<b>.*?<\\/b>/", "g", "start", 11) + note(18, 140, "lazy: as little as it can") +
                cells(parts, 216, 108, 81, { k: "s", h: 36, hl: { 0: "g", 1: "g", 2: "g" } }) +
                mid(456, 162, "match: <b>hi</b> only — it stops at the first </b>", "g") +
                mid(360, 188, 'same text for both: "<b>hi</b><b>ok</b>"');
        }, "A match that is too long? Look for a .* that should be .*?", "p"),

        /* ---- 31. Dates, JSON and Intl (rw-d) */
        "date-parse-utc-or-local": diagram("The Shape of the String Decides UTC or Local Time", 256, () =>
            mid(360, 24, "new Date(text) on a machine in New York (UTC-5)", "w", 11) +
            [
                ['"2026-12-08"', "date only → UTC", "2026-12-08T00:00Z", "g"],
                ['"2026-12-08T00:00"', "time, no Z → local", "2026-12-08T05:00Z", "a"],
                ['"12/08/2026"', "not ISO → engine decides", "no guarantee", "r"],
            ].map(([text, rule, result, k], i) => {
                const y = 38 + i * 52;
                return card(18, y, 200, 38, text, "b") + arr(218, y + 19, 250, y + 19, "s") +
                    pill(254, y + 3, 216, 32, rule, "p", 10.4) + arr(470, y + 19, 502, y + 19, k) +
                    card(506, y, 196, 38, result, k);
            }).join(""),
            "Send a full ISO string with Z (or an offset) and nothing is left to guess", "g"),

        "temporal-four-types": diagram("Pick the Temporal Type That Matches What You Mean", 286, () =>
            [
                [18, 12, "AN EXACT MOMENT", "Temporal.Instant", "2026-12-08T12:00:00Z", "b"],
                [366, 12, "A CALENDAR DAY, NO TIME", "Temporal.PlainDate", "2026-12-08 (a birthday)", "g"],
                [18, 122, "A MOMENT IN A NAMED TIME ZONE", "Temporal.ZonedDateTime", "2026-12-08T17:30:00+05:30[Asia/Kolkata]", "a"],
                [366, 122, "A LENGTH OF TIME", "Temporal.Duration", "PT23H (23 hours)", "p"],
            ].map(([x, y, idea, type, value, k]) =>
                panel(x, y, 336, 100, idea, k) + mid(x + 168, y + 58, type, "w", 12.2) + mid(x + 168, y + 80, value, k, 10)).join(""),
            "Date squeezes all of these into one type — Temporal keeps them apart", "b"),
        /* ---- pack: rw-e */
        /* ---- 32. Event loop: slicing a long job */
        "eventloop-slices-let-paint": diagram("Only a Task Between Slices Lets the Browser Paint", 286, () => {
            const x0 = 226, w = 468, rows = [58, 122, 186];
            const slice = (i, gap) => x0 + i * (w + gap) / 4;
            const bw = (gap) => (w + gap) / 4 - gap;
            return mid(x0 + w / 2, 30, "100,000 items on the main thread, time runs to the right →", "w") +
                note(18, rows[0] + 15, "one long loop", "w") + note(18, rows[0] + 30, "no paint, no clicks", "r", "start", 9.6) +
                card(x0, rows[0], w, 36, "all 100,000 items in one task: the page is frozen", "r") +
                note(18, rows[1] + 15, "slices + await null", "w") + note(18, rows[1] + 30, "microtask: still no paint", "r", "start", 9.6) +
                [0, 1, 2, 3].map((i) => card(slice(i, 14), rows[1], bw(14), 36, "25,000", "r") +
                    (i < 3 ? box(slice(i, 14) + bw(14) + 3, rows[1] + 4, 8, 28, "p", 3) : "")).join("") +
                mid(x0 + w / 2, rows[1] + 52, "the purple microtasks run before any paint, so it is still one long task", "p", 9.6) +
                note(18, rows[2] + 15, "slices + setTimeout", "w") + note(18, rows[2] + 30, "a new task each time", "g", "start", 9.6) +
                [0, 1, 2, 3].map((i) => card(slice(i, 58), rows[2], bw(58), 36, "25,000", "a") +
                    (i < 3 ? pill(slice(i, 58) + bw(58) + 5, rows[2] + 4, 48, 28, "paint", "g", 9.6) : "")).join("");
        }, "await pause() with setTimeout ends the task: the browser can paint and handle clicks", "g"),

        /* ---- 33. Zalgo: one call, two orders */
        "zalgo-hit-and-miss-order": diagram("The Same Call Prints in Two Orders Until the Callback Is Always Late", 262, () => {
            const rows = [
                ["cache miss", "cb runs from a timer", ["after", "Asha"], "g", "the expected order"],
                ["cache hit", "cb(cached) called at once", ["Asha", "after"], "r", "reversed: callers break"],
                ["cache hit, fixed", "queueMicrotask(() => cb(cached))", ["after", "Asha"], "g", "same order as a miss"],
            ];
            return mid(140, 30, "getUser(console.log)", "w") + mid(140, 44, "console.log('after')", "w") +
                mid(420, 37, "console shows") +
                rows.map(([head, sub, out, k, verdict], i) => {
                    const y = 58 + i * 50;
                    return card2(18, y, 244, 40, head, sub, i === 1 ? "r" : i === 2 ? "p" : "b") + arr(266, y + 20, 336, y + 20, k) +
                        cells(out.map((s, n) => `${n + 1}. ${s}`), 342, y + 4, 82, { k }) +
                        note(514, y + 24, verdict, k, "start", 10);
                }).join("");
        }, "Call the callback always later (or always at once), never a mix of both", "p"),

        /* ---- 34. Promise.try */
        "promise-try-three-cases": diagram("Promise.try Turns a Value, a Promise and a Throw Into One Promise", 262, () => {
            const rows = [
                ["() => 1", "returns a value", "fulfilled with 1", "g"],
                ["async () => 2", "returns a promise", "fulfilled with 2", "g"],
                ['() => JSON.parse("{")', "throws at once", "rejected: SyntaxError", "r"],
            ];
            return mid(123, 28, "fn") + mid(360, 28, "one call") + mid(591, 28, "always a promise") +
                box(296, 40, 128, 152, "p", 10) + txt(360, 112, "Promise.try(fn)", C.text, 11.5) + mid(360, 130, "calls fn now", "p", 9.6) +
                rows.map(([fn, sub, out, k], i) => {
                    const y = 40 + i * 54;
                    return card2(18, y, 210, 44, fn, sub, i === 2 ? "r" : "b") + arr(232, y + 22, 290, y + 22, i === 2 ? "r" : "b") +
                        arr(428, y + 22, 486, y + 22, k) + card(492, y + 5, 210, 34, out, k);
                }).join("");
        }, "A throw becomes a rejection, so one .catch() handles all three cases", "p"),

        /* ---- 35. await: the function runs until its first await */
        "await-splits-the-function": diagram("An async Function Runs at Once Until Its First await", 322, () =>
            panel(18, 12, 312, 244, "caller", "b") + panel(390, 12, 312, 244, "async function work()", "a") +
            card(38, 52, 272, 30, "console.log(1)  prints 1", "b") +
            arr(314, 72, 404, 100, "a") + mid(360, 70, "work()", "a", 9.6) +
            card(410, 90, 272, 30, "console.log(2)  prints 2", "a") +
            arr(546, 124, 546, 134, "p") +
            card(410, 138, 272, 30, "await null  pauses here", "p") +
            arr(406, 158, 316, 176, "p") +
            card(38, 164, 272, 30, "console.log(3)  prints 3", "b") + mid(174, 150, "gets a pending promise back", "p", 9.6) +
            arr(314, 190, 404, 222, "g", "5 4") +
            card(410, 212, 272, 30, "console.log(4)  prints 4", "g") + mid(546, 198, "stack empty: the microtask resumes", "g", 9.6)
        , "Before the first await: runs now. After it: runs later, as a microtask. Output 1 2 3 4", "a"),

        /* ---- 36. Stale response */
        "stale-response-abort-old": diagram("The Last Answer Wins Unless You Abort the Older Request", 300, () => {
            const side = (x, title, k, ja, screen, verdict) => {
                const t = (ms) => x + 76 + ms * 11;
                return panel(x, 12, 336, 232, title, k) +
                    [0, 10, 20].map((ms) => seg(t(ms), 140, t(ms), 152, "s", "", 1.2) + mid(t(ms), 164, ms + " ms", "", 9.6)).join("") +
                    note(x + 16, 78, '"ja"', "w") + ja(t) +
                    note(x + 16, 124, '"java"', "w") + card(t(0), 106, 110, 28, "answers", "g", 10.4) +
                    note(x + 16, 198, "list shows", "", "start", 10) + card(x + 96, 180, 224, 30, screen, k) +
                    mid(x + 168, 232, verdict, k, 9.8);
            };
            return side(18, "without abort", "r",
                (t) => card(t(0), 60, 220, 28, "slow answer arrives last", "r", 10.4),
                "results for ja", "the box says java: wrong results") +
                side(366, "abort the old request first", "g",
                    (t) => card(t(0), 60, 96, 28, "aborted", "s", 10.4) + note(t(0) + 104, 78, "AbortError, ignored", "", "start", 9.6),
                    "results for java", "the list matches the box");
        }, "current?.abort() before each new request: an old answer can no longer overwrite a new one", "g"),

        /* ---- 37. Worker overhead against job size */
        "worker-startup-vs-job-size": diagram("A Worker Pays Off Only When the Job Is Bigger Than Its Start-Up Cost", 296, () => {
            const x0 = 172, px = 2.2;
            return note(18, 34, "a 2 ms job", "w", "start", 11.5) +
                note(18, 60, "on the main thread") + box(x0, 46, 2 * px, 22, "g", 2) + note(x0 + 14, 61, "2 ms", "g") +
                note(18, 90, "in a new worker") + card(x0, 76, 20 * px, 22, "start", "r", 9.6) + box(x0 + 20 * px + 3, 76, 2 * px, 22, "a", 2) +
                note(x0 + 20 * px + 18, 91, "about 22 ms: slower than doing it here", "r") +
                seg(18, 114, 702, 114, "s", "3 4", 1) +
                note(18, 140, "a 200 ms job", "w", "start", 11.5) +
                note(18, 166, "on the main thread") + card(x0, 152, 200 * px, 22, "200 ms: the page is frozen", "r", 10.4) +
                note(18, 196, "in a new worker") + card(x0, 182, 20 * px, 22, "start", "s", 9.6) +
                card(x0 + 20 * px + 3, 182, 200 * px, 22, "200 ms in the worker: the page stays free", "g", 10.4) +
                mid(360, 228, "bars are drawn to scale · start-up of about 20 ms was measured on Node.js 26.15.1");
        }, "Reuse a small pool of workers, and send them only jobs longer than about one frame", "b"),
        /* ---- pack: rw-f */
        /* ---- 38. Modules in depth (rw-f) */
        "modules-esm-three-phases": diagram("ESM Links Every Import Before the First Line Runs", 282, () => {
            const X = [200, 372, 544], W = 150, files = ["app.js", "cart.js", "prices.js"];
            const row = (y, k, head, sub, subs, back) =>
                note(24, y + 19, head, k) + note(24, y + 35, sub, "", "start", 9.6) +
                files.map((f, i) => card2(X[i], y, W, 44, f, subs[i], k)).join("") +
                (back
                    ? arr(X[2] - 1, y + 22, X[1] + W + 4, y + 22, k) + arr(X[1] - 1, y + 22, X[0] + W + 4, y + 22, k)
                    : arr(X[0] + W + 1, y + 22, X[1] - 4, y + 22, k) + arr(X[1] + W + 1, y + 22, X[2] - 4, y + 22, k));
            return row(26, "b", "1 LOAD AND PARSE", "follow every import", ["entry file", "found via import", "found via import"], false) +
                row(96, "p", "2 LINK", "join import to export", ["needs total", "has total, needs price", "has price"], false) +
                row(166, "g", "3 RUN", "deepest module first", ["runs third", "runs second", "runs first"], true);
        }, "No line of app.js runs before every import is found and linked", "b"),

        "modules-interop-node": diagram("Both Module Systems Can Load Each Other — Except One Case", 276, () => {
            const rows = [
                ['import pkg from "old-lib"', "CommonJS file", "module.exports = ...", "module.exports", "as the default import", "g"],
                ['require("./price.mjs")', "ES module", "no top-level await", "its exports", "no flag since Node 22.12", "g"],
                ['require("./load.mjs")', "ES module", "has top-level await", "error", "ERR_REQUIRE_ASYNC_MODULE", "r"],
            ];
            return mid(128, 24, "YOU WRITE", "") + mid(380, 24, "THE FILE IS", "") + mid(607, 24, "YOU GET", "") +
                rows.map(([code, file, fsub, res, rsub, k], i) => {
                    const y = 36 + i * 62;
                    return card(18, y, 220, 44, code, "a", 10.6) + arr(238, y + 22, 286, y + 22, "s") +
                        card2(290, y, 180, 44, file, fsub, i === 0 ? "b" : "p") + arr(470, y + 22, 508, y + 22, k) +
                        card2(512, y, 190, 44, res, rsub, k);
                }).join("");
        }, "A module with top-level await cannot be loaded by require(). Use import() for it", "b"),

        /* ---- 39. Memory and GC (rw-f) */
        "gc-young-to-old": diagram("New Objects Start Young — Survivors of Two Collections Move to the Old Area", 296, () =>
            panel(18, 12, 456, 226, "YOUNG GENERATION — EVERY OBJECT STARTS HERE", "b") +
            panel(492, 12, 210, 226, "OLD GENERATION", "g") +
            note(32, 80, "new objects", "w") + cells(["cart", "tmp1", "tmp2"], 190, 60, 92) +
            note(32, 136, "after Scavenger 1", "w") + cells(["cart", "freed", "freed"], 190, 116, 92, { hl: { 0: "a", 1: "s", 2: "s" } }) +
            note(32, 192, "after Scavenger 2", "w") + card(190, 172, 86, 32, "cart", "a", 11.8) +
            mid(376, 182, "survived twice", "a") + arr(280, 188, 516, 188, "a") +
            card(520, 172, 160, 32, "cart", "g", 11.8) +
            mid(597, 72, "cleaned less often,", "") + mid(597, 88, "by the major collector", "") +
            mid(597, 150, "long-lived objects", "g"),
        "Most objects die young, so the quick collector frees them without scanning the whole heap", "b"),

        /* ---- 40. DOM performance (rw-f) */
        "dom-read-write-batching": diagram("Three Boxes: Mixing Writes and Reads Costs Three Layouts, Batching Costs One", 284, () => {
            const side = (x, title, k, list, marks, total) =>
                panel(x, 12, 336, 212, title, k) +
                cells(list, x + 20, 58, 50, { hl: Object.fromEntries(list.map((v, i) => [i, v === "read" ? "a" : "b"])), h: 30 }) +
                marks.map(([i, s, c]) => mid(x + 20 + i * 50 + 22, 108, s, c, 9.6)).join("") +
                pill(x + 48, 170, 240, 32, total, k);
            return side(18, "MIXED — WRITE, THEN READ, IN ONE LOOP", "r", ["write", "read", "write", "read", "write", "read"],
                [[1, "layout", "r"], [3, "layout", "r"], [5, "layout", "r"]], "3 forced layouts") +
                mid(186, 140, "each read needs a fresh layout", "") +
                side(366, "BATCHED — ALL READS, THEN ALL WRITES", "g", ["read", "read", "read", "write", "write", "write"],
                    [[1, "nothing changed yet", "g"], [4, "no read follows", "g"]], "1 layout, at the next frame") +
                mid(534, 140, "the writes wait for the frame", "");
        }, "A read after a write forces a layout now. Read everything first, then write", "b"),

        "cors-preflight-exchange": diagram("A JSON POST to Another Origin Makes Two Round Trips: Ask First, Then Send", 304, () => {
            const msg = (y, s, k, toServer) => mid(360, y - 8, s, k) +
                (toServer ? arr(134, y, 582, y, k) : arr(586, y, 138, y, k));
            return card2(34, 12, 200, 44, "browser", "page from app.example.com", "b") +
                card2(486, 12, 200, 44, "server", "api.example.com", "b") +
                seg(134, 56, 134, 240, "s", "4 4") + seg(586, 56, 586, 240, "s", "4 4") +
                msg(96, "1  OPTIONS /orders — may I POST JSON from this origin?", "p", true) +
                msg(138, "2  204 — Access-Control-Allow-Origin, -Methods, -Headers", "p", false) +
                msg(184, "3  POST /orders — Content-Type: application/json", "a", true) +
                msg(226, "4  201 — Access-Control-Allow-Origin", "g", false);
        }, "Steps 1 and 2 are the preflight. Access-Control-Max-Age lets the browser skip it next time", "b"),

        /* ---- 41. Node.js essentials (rw-f) */
        "node-release-lines-2026": diagram("31 December 2026: Node.js 26 Is Active LTS — 24 and 22 Are in Maintenance", 300, () => {
            const X = (y, m, d = 1) => 110 + ((y - 2026) * 12 + (m - 1) + (d - 1) / 30.5) * 10.9;
            const bar = (x1, x2, y, label, k) => box(x1, y, x2 - x1 - 2, 26, k, 5, 1.4) + mid((x1 + x2) / 2 - 1, y + 17, label, k, 10);
            const name = (y, s) => note(18, y + 17, s, "w", "start", 11);
            const today = X(2026, 12, 31);
            return mid(today, 24, "today: 31 Dec 2026", "r") + seg(today, 30, today, 150, "r", "4 3") +
                name(40, "22 Jod") + bar(X(2026, 1), X(2027, 4, 30), 40, "maintenance", "a") + note(X(2027, 4, 30) + 6, 57, "ends 30 Apr 2027", "") +
                name(80, "24 Krypton") + bar(X(2026, 1), X(2026, 10, 20), 80, "active LTS", "g") +
                bar(X(2026, 10, 20), X(2028, 4, 30), 80, "maintenance", "a") + note(X(2028, 4, 30) + 6, 97, "ends 30 Apr 2028", "") +
                name(120, "26 Lithium") + bar(X(2026, 5, 5), X(2026, 10, 28), 120, "current", "b") +
                bar(X(2026, 10, 28), X(2027, 10, 20), 120, "active LTS", "g") +
                bar(X(2027, 10, 20), X(2029, 4, 30), 120, "maintenance", "a") + note(X(2029, 4, 30) + 6, 137, "ends 30 Apr 2029", "") +
                name(166, "27") + bar(X(2026, 10, 28), X(2027, 4, 22), 166, "alpha", "p") +
                bar(X(2027, 4, 22), X(2027, 10, 20), 166, "current", "b") +
                bar(X(2027, 10, 20), X(2030, 4, 30), 166, "active LTS until 30 Apr 2030", "g") +
                seg(110, 206, 702, 206, "s", "", 1) +
                [2026, 2027, 2028, 2029, 2030].map((y) => seg(X(y, 1), 202, X(y, 1), 210, "s", "", 1) + mid(X(y, 1), 226, y, "")).join("");
        }, "Start new projects on 26. Leave 22 before 30 April 2027. Do not run the 27 alpha in production", "g"),

        /* ---- 42. Tooling (rw-f) */
        "ts-strip-types": diagram("Node.js Erases the Types and Runs the Rest — It Never Checks Them", 262, () =>
            card2(18, 74, 236, 50, 'const price: number = "12";', "app.ts", "b") +
            arr(254, 88, 290, 60, "p") + arr(254, 110, 290, 138, "p") +
            pill(294, 38, 160, 32, "node app.ts", "p") + arr(454, 54, 488, 54, "g") +
            card2(492, 29, 210, 50, 'const price         = "12";'.replace(/ {2,}/, (m) => "\u00a0".repeat(m.length)), "types became spaces: it runs", "g") +
            pill(294, 128, 160, 32, "tsc --noEmit", "p") + arr(454, 144, 488, 144, "r") +
            card2(492, 119, 210, 50, "type error", '"12" is not a number', "r") +
            mid(360, 198, "same file, two tools: one runs it, the other checks it", ""),
        "Running proves nothing about the types. Keep tsc --noEmit in CI", "b"),

        /* ---- 43. Performance patterns (rw-f) */
        "perf-nested-find-vs-map": diagram("10,000 Orders, 10,000 Users: a find per Order Does 100,000,000 Steps, a Map 20,000", 236, () =>
            note(18, 30, "orders.map((o) => users.find((u) => u.id === o.userId))", "w", "start", 11) +
            box(18, 42, 684, 32, "r") + mid(360, 63, "10,000 × 10,000 = up to 100,000,000 comparisons", "r", 11) +
            note(18, 116, "userById = new Map(...)   then   orders.map((o) => userById.get(o.userId))", "w", "start", 11) +
            box(18, 128, 3, 32, "g", 1) +
            note(32, 142, "10,000 to build + 10,000 lookups = 20,000 steps", "g") +
            note(32, 158, "5,000 times fewer: drawn to the same scale, this bar is thinner than one pixel", "", "start", 9.6),
        "A search inside a loop multiplies the two sizes. An index adds them", "b"),

        /* ---- 44. Case study (rw-f) */
        "case-abort-old-request": diagram("Typing \"dune\" at 40 ms Aborts the Request for \"du\" — Only One Answer Is Shown", 292, () => {
            const x = (ms) => 150 + ms * 6.2;
            const bar = (a, b, y, label, k, dash) => (dash
                ? `<rect x="${x(a)}" y="${y}" width="${x(b) - x(a) - 2}" height="26" rx="5" fill="none" stroke="#8ea0b5" stroke-width="1.4" stroke-dasharray="5 4"/>` + mid((x(a) + x(b)) / 2, y + 17, label, "", 9.8)
                : box(x(a), y, x(b) - x(a) - 2, 26, k, 5, 1.4) + mid((x(a) + x(b)) / 2 - 1, y + 17, label, k, 9.8));
            return note(18, 49, "typed", "w") + card(x(0) - 2, 32, 44, 26, "du", "b", 11) + card(x(40) - 2, 32, 56, 26, "dune", "b", 11) +
                seg(x(40), 62, x(40), 104, "r", "4 3") +
                note(18, 107, 'query "du"', "w") + bar(0, 20, 90, "wait 20 ms", "b") + bar(20, 40, 90, "fetch, aborted", "r") +
                bar(40, 80, 90, "would have answered at 80 ms", "", true) +
                note(18, 163, 'query "dune"', "w") + bar(40, 60, 146, "wait 20 ms", "b") + bar(60, 70, 146, "fetch", "a") +
                arr(x(70) + 2, 159, x(70) + 22, 159, "g") + pill(x(70) + 26, 144, 92, 30, "shown at 70", "g", 10) +
                seg(x(0), 200, x(80), 200, "s", "", 1) +
                [0, 20, 40, 60, 80].map((ms) => seg(x(ms), 196, x(ms), 204, "s", "", 1) + mid(x(ms), 220, ms + " ms", "")).join("");
        }, "Without the abort, \"du\" would answer at 80 ms, after \"dune\", and overwrite the list", "b"),

        /* ---- 45. How to approach (rw-f) */
        "approach-six-steps-loop": diagram("Six Steps — a Failed Check Sends You Back to the Bottleneck, Not to the Start", 252, () => {
            const steps = [
                ["1 clarify", "limits, examples", "b"], ["2 classify", "value/event/time", "b"], ["3 baseline", "simple, correct", "b"],
                ["4 measure", "find bottleneck", "p"], ["5 choose", "the right tool", "a"], ["6 check", "edges, speed", "g"],
            ];
            const X = (i) => 18 + i * 116.8;
            return mid(360, 34, "do not make it faster before step 3 gives the right answer", "") +
                steps.map(([a, b, k], i) => card2(X(i), 56, 100, 52, a, b, k) + (i < 5 ? arr(X(i) + 101, 82, X(i + 1) - 4, 82, "s") : "")).join("") +
                curve(`M ${X(5) + 50} 110 C ${X(5) + 50} 168, ${X(3) + 50} 168, ${X(3) + 50} 114`, "r", "5 4") +
                mid((X(3) + X(5)) / 2 + 50, 178, "still slow or wrong? back to step 4", "r");
        }, "Correct first, measured second, fast third", "b"),

        /* ---- 48. Cheat sheet (rw-f) */
        "cheat-promise-helper-choice": diagram("Two Questions Choose the Promise Helper", 292, () =>
            card(260, 14, 200, 34, "what do you need?", "b") +
            arr(310, 48, 204, 86, "s") + note(238, 64, "every result", "", "end") +
            arr(410, 48, 516, 86, "s") + note(478, 64, "only the first", "") +
            card(70, 90, 220, 34, "may some fail?", "p") + card(430, 90, 220, 34, "the first what?", "p") +
            arr(140, 124, 98, 174, "s") + note(106, 150, "no", "", "end") +
            arr(220, 124, 266, 174, "s") + note(254, 150, "yes", "") +
            arr(500, 124, 456, 174, "s") + note(464, 150, "first success", "", "end") +
            arr(580, 124, 622, 174, "s") + note(610, 150, "first to finish", "") +
            card2(18, 178, 160, 46, "Promise.all", "first failure rejects", "g") +
            card2(190, 178, 160, 46, "Promise.allSettled", "reports each one", "g") +
            card2(376, 178, 160, 46, "Promise.any", "skips failures", "g") +
            card2(548, 178, 154, 46, "Promise.race", "success or failure", "g"),
        "The promises are already running. The helper decides when you get an answer, and which one", "b"),
        /* ---- pack: q-unit56 */
        /* ---- pack q-unit56: topics 27, 28, 29, 31 */
        "await-using-timeline": diagram("The Block Ends, Then Cleanups Run Last-Declared First", 272, () => {
            const steps = [
                ["open db", "await using db", "b"], ["take lock", "using lock", "b"], ["save order", "block body", "a"],
                ["unlock", "lock disposed", "p"], ["close db", "awaited: 10 ms", "p"], ["return \"saved\"", "caller goes on", "g"],
            ];
            return steps.map(([label, sub, k], i) =>
                card2(18 + i * 116, 40, 104, 50, label, sub, k) + (i < 5 ? arr(122 + i * 116, 65, 131 + i * 116, 65, "s") : "")).join("") +
                mid(128, 26, "declared: db, then lock") + mid(476, 26, "disposed: lock, then db", "p") +
                curve("M 186 94 C 186 150, 418 150, 418 97", "a") + mid(302, 156, "lock: declared last, released first", "a") +
                curve("M 70 94 C 70 222, 534 222, 534 97", "p") + mid(302, 208, "db: declared first, closed last", "p");
        }, "Resources nest like brackets: the one opened last is closed first", "p"),

        "disposable-stack-order": diagram("A DisposableStack Runs Its Cleanups Last-In, First-Out", 284, () => {
            const rows = [
                ["stack.defer(deleteTemp)", "added 3rd · top", "delete temp file", "runs 1st", "a"],
                ["stack.adopt(timer, stop)", "added 2nd", "stop timer", "runs 2nd", "b"],
                ["stack.use(db)", "added 1st · bottom", "close db", "runs 3rd", "b"],
            ];
            return panel(18, 12, 300, 210, "THE STACK FILLS UPWARDS", "b") +
                panel(402, 12, 300, 210, "WHEN THE BLOCK ENDS", "g") +
                rows.map(([left, lsub, right, rsub, k], i) =>
                    card2(34, 52 + i * 56, 268, 46, left, lsub, k) +
                    arr(322, 75 + i * 56, 396, 75 + i * 56, i === 0 ? "a" : "s") +
                    card2(418, 52 + i * 56, 268, 46, right, rsub, i === 0 ? "a" : "g")).join("");
        }, "use, adopt and defer only add — nothing runs until the stack is disposed", "a"),

        "suppressed-error-shape": diagram("A SuppressedError Keeps Both Errors: the Newer in error, the Older in suppressed", 244, () =>
            card2(18, 54, 250, 46, "1. the block throws", "Error: payment failed", "r") +
            card2(18, 122, 250, 46, "2. the cleanup throws", "Error: printer jammed", "r") +
            panel(400, 12, 302, 172, "SuppressedError", "p") +
            card2(416, 54, 270, 46, "suppressed", "payment failed · the older one", "b") +
            card2(416, 122, 270, 46, "error", "printer jammed · the newer one", "a") +
            arr(268, 77, 412, 77, "b") + arr(268, 145, 412, 145, "a") +
            mid(336, 68, "not lost", "b") + mid(336, 136, "on top", "a"),
            "try...finally would keep only the second error — using keeps both", "p"),

        /* ---- 28. Iterator.concat */
        "iterator-concat-lazy": diagram("Iterator.concat Opens the Next Source Only When the Current One Ends", 272, () =>
            pill(30, 14, 230, 26, "page 1 · fetched", "g") + pill(300, 14, 130, 26, "page 2 · fetched", "g") +
            pill(470, 14, 232, 26, "page 3 · never fetched", "s") +
            card(30, 52, 110, 34, "Dune", "b") + card(150, 52, 110, 34, "Emma", "b") +
            card(300, 52, 130, 34, "Ulysses", "b") + card(470, 52, 130, 34, "Hamlet", "s") +
            arr(264, 69, 296, 69, "a") + arr(434, 69, 466, 69, "s", "5 5") +
            arr(85, 90, 85, 150, "g") + arr(205, 90, 205, 150, "g") + arr(365, 90, 365, 150, "g") +
            note(93, 124, "1st") + note(213, 124, "2nd") + note(373, 124, "3rd") +
            card(30, 154, 110, 34, "Dune", "g") + card(150, 154, 110, 34, "Emma", "g") + card(300, 154, 130, 34, "Ulysses", "g") +
            note(470, 120, "take(3) has its 3 values,", "s") + note(470, 136, "so page 3 is never asked", "s") +
            note(470, 176, "← .take(3).toArray()", "g"),
            "Lazy joining: no source is opened, and no array is built, before it is needed", "g"),

        /* ---- 29. Float16Array, base64, resizable buffers */
        "float16-size-vs-precision": diagram("Fewer Bytes per Number Means Fewer Correct Digits of 12.99", 232, () => {
            const rows = [
                ["Float16Array", 2, "12.9921875 · off by 0.002", "r"],
                ["Float32Array", 4, "12.989999771118164 · off by 0.0000002", "a"],
                ["Float64Array", 8, "12.99 · as written", "g"],
            ];
            return note(18, 24, "the price 12.99, stored as one element of each type") +
                rows.map(([name, bytes, stored, k], i) =>
                    note(18, 61 + i * 46, name, "w", "start", 11) +
                    card(130, 40 + i * 46, bytes * 30, 32, `${bytes} bytes`, k) +
                    note(142 + bytes * 30, 61 + i * 46, stored, k)).join("");
        }, "Pick the smallest type whose error your data can live with — never for money", "a"),

        "base64-three-bytes-four-chars": diagram("Base64 Regroups 3 Bytes (24 Bits) Into 4 Characters of 6 Bits Each", 274, () =>
            note(18, 46, "8 bits", "", "start", 9.6) + note(18, 136, "6 bits", "", "start", 9.6) +
            [["01000100", "D = 68"], ["01110101", "u = 117"], ["01101110", "n = 110"]].map(([bits, sub], i) =>
                card2(63 + i * 200, 18, 194, 48, bits, sub, "b")).join("") +
            mid(360, 90, "the same 24 bits, cut every 6 bits instead of every 8", "p") +
            [["010001", "17", "R"], ["000111", "7", "H"], ["010101", "21", "V"], ["101110", "46", "u"]].map(([bits, value, ch], i) =>
                card2(63 + i * 150, 106, 144, 48, bits, `= ${value}`, "p") +
                arr(135 + i * 150, 158, 135 + i * 150, 176, "g") +
                card(105 + i * 150, 180, 60, 32, ch, "g")).join(""),
            "3 bytes in, 4 characters out: base64 text is about a third longer than the bytes", "g"),

        "arraybuffer-resize-in-place": diagram("resize(8) Grows the Same Buffer — a View Without a Length Follows It", 254, () => {
            const before = [1, 2, 3, 4].concat(Array(12).fill(""));
            const after = [1, 2, 3, 4, 0, 0, 0, 0].concat(Array(8).fill(""));
            const slate = (from) => Object.fromEntries(Array.from({ length: 16 - from }, (_, i) => [from + i, "s"]));
            return note(18, 60, "before") + note(18, 160, "after") +
                cells(before, 66, 40, 40, { hl: slate(4), idx: true }) +
                note(66, 90, "byteLength 4 · view.length 4") + note(698, 90, "reserved up to maxByteLength 16", "s", "end") +
                pill(286, 100, 148, 26, "buffer.resize(8)", "p") + arr(360, 128, 360, 136, "p") +
                cells(after, 66, 140, 40, { hl: { ...slate(8), 4: "a", 5: "a", 6: "a", 7: "a" } }) +
                note(66, 190, "byteLength 8 · view.length 8", "g") + note(698, 190, "4 new bytes, all 0", "a", "end");
        }, "No copy and no new object — but only up to the maxByteLength chosen at creation", "p"),

        /* ---- 31. JSON source text access */
        "json-source-text-bigint": diagram("The Reviver Reads the Original Digits, So the Order Id Stays Exact", 262, () =>
            card2(18, 92, 204, 50, "9007199254740993", "orderId in the JSON text", "b") +
            card2(270, 30, 190, 50, "value", "a 64-bit float", "r") +
            card2(512, 30, 190, 50, "9007199254740992", "off by one", "r") +
            card2(270, 150, 190, 50, "context.source", "the digits as text", "p") +
            card2(512, 150, 190, 50, "9007199254740993n", "BigInt · exact", "g") +
            arr(222, 104, 266, 64, "r") + arr(222, 130, 266, 168, "p") +
            arr(460, 55, 508, 55, "r") + arr(460, 175, 508, 175, "g") +
            mid(486, 46, "rounds", "r", 9.6) + mid(486, 166, "BigInt()", "g", 9.6) +
            mid(365, 120, "one piece of text, two ways to read it"),
            "Above 9007199254740991 a number cannot hold every integer — the source text can", "p"),
        /* ---- pack: q-unit7 */
        "worker-copy-transfer-share": diagram("Copy Makes Two Blocks, Transfer Moves One, Share Lets Both Threads Use One", 318, () => {
            const col = (x, title, k, top, topSub, topK, mid1, bottom, bottomSub, bottomK, foot) =>
                panel(x, 12, 220, 244, title, k) +
                card2(x + 22, 52, 176, 44, "main thread", topSub, topK) +
                mid1 +
                card2(x + 22, 166, 176, 44, "worker thread", bottomSub, bottomK) +
                mid(x + 110, 238, foot, k);
            return col(18, "postMessage(buffer)", "r", "", "its own 8 bytes", "b",
                    arr(128, 100, 128, 162, "r") + note(138, 135, "copy", "r"), "", "its own 8 bytes", "b", "two blocks, 16 bytes") +
                col(250, "postMessage(buffer, [buffer])", "a", "", "byteLength: 0", "s",
                    arr(360, 100, 360, 162, "a") + note(370, 135, "move", "a"), "", "the 8 bytes", "b", "one block, one owner") +
                col(482, "postMessage(sharedBuffer)", "g", "", "view[0] = 2", "g",
                    card(524, 116, 136, 30, "one block: 8 bytes", "p", 10.6) + arr(592, 100, 592, 112, "g") + arr(592, 162, 592, 150, "g"),
                    "", "view[0] = 2", "g", "one block, two views");
        }, "A SharedArrayBuffer is not copied or moved: a write in one thread is seen by the other", "g"),

        "atomics-lost-update-lanes": diagram("Two Threads Run view[0]++ and One Sale Is Lost; Atomics.add Counts Both", 322, () => {
            const lane = (x, ...parts) => parts.map(([y1, y2]) => seg(x, y1, x, y2, "s", "4 4")).join("");
            const step = (x, y, label, k) => card(x - 66, y, 132, 28, label, k, 11);
            return panel(18, 12, 336, 250, "view[0]++ in both workers", "r") +
                pill(40, 50, 132, 26, "worker A", "b") + pill(200, 50, 132, 26, "worker B", "b") +
                lane(106, [120, 152], [188, 222]) + lane(266, [80, 118], [154, 186]) +
                step(106, 88, "read 0", "a") + step(266, 122, "read 0", "a") +
                step(106, 156, "write 0 + 1", "p") + step(266, 190, "write 0 + 1", "r") +
                note(24, 139, "time ↓", "", "start", 9.4) +
                mid(186, 246, "view[0] = 1, one sale lost", "r") +
                panel(366, 12, 336, 250, "Atomics.add(view, 0, 1) in both", "g") +
                pill(388, 50, 132, 26, "worker A", "b") + pill(548, 50, 132, 26, "worker B", "b") +
                lane(454, [120, 222]) + lane(614, [80, 152], [188, 222]) +
                step(454, 88, "add: 0 → 1", "g") + step(614, 156, "add: 1 → 2", "g") +
                mid(534, 140, "B waits for A", "", 9.6) +
                mid(534, 246, "view[0] = 2, both counted", "g");
        }, "++ is read, add, write: another thread can run in between. An atomic add is one step.", "r"),
        /* ---- pack: q-unit8 */
        /* ---- 42. Source maps */
        "tools-source-map-lookup": diagram("A Source Map Turns cart.min.js:1:32 Back Into cart.js:3:15", 290, () => {
            return card2(18, 18, 150, 48, "cart.js", "the file you wrote", "b") + arr(168, 42, 202, 42, "s") +
                card2(206, 18, 130, 48, "bundler", "joins, shortens", "p") + arr(336, 42, 370, 42, "s") +
                card2(374, 18, 150, 48, "cart.min.js", "one long line", "s") +
                note(374, 84, "last line: //# sourceMappingURL=cart.min.js.map", "", "start", 9.6) +
                arr(271, 66, 300, 118, "p", "5 4") + note(150, 98, "also writes the map", "p", "start", 9.6) +
                card2(18, 122, 186, 52, "cart.min.js:1:32", "where the error points", "r") + arr(204, 148, 242, 148, "a") +
                card2(246, 122, 196, 52, "cart.min.js.map", "mappings: AACA,SAAS…", "p") + arr(442, 148, 480, 148, "g") +
                card2(484, 122, 218, 52, "cart.js:3:15", "return book.price * book.qty", "g") +
                mid(111, 196, "line 1, column 32", "r", 9.6) +
                mid(344, 196, "sources: [\"cart.js\"]", "p", 9.6) + mid(344, 212, "names: [\"book\"]", "p", 9.6) +
                mid(593, 196, "line 3, column 15", "g", 9.6) + mid(593, 212, "← your own code", "g", 9.6);
        }, "A map is a lookup table: a built position goes in, your file, line and column come out", "p"),

        /* ---- 41. Built-in tools */
        "node-builtin-tools-jobs": diagram("Eight Everyday Jobs That Node.js 26 Does Without a Package", 274, () => {
            const rows = [
                ["restart on save", "node --watch app.js", "stable", "g"],
                ["read a .env file", "--env-file=.env", "stable", "g"],
                ["run a script", "node --run test", "no pre/post scripts", "g"],
                ["parse options", "util.parseArgs()", "stable", "g"],
                ["colour text", "util.styleText()", "stable", "g"],
                ["HTTP + sockets", "fetch, WebSocket", "stable", "g"],
                ["SQL database", "node:sqlite", "release candidate", "a"],
                ["limit access", "node --permission", "stable", "g"],
            ];
            return rows.map(([job, tool, state, k], i) => {
                const x = i < 4 ? 18 : 368, y = 16 + (i % 4) * 50;
                return card(x, y, 128, 40, job, "b", 10.8) + arr(x + 128, y + 20, x + 152, y + 20, k) + card2(x + 156, y, 178, 40, tool, state, k);
            }).join("");
        }, "Try the built-in first: fewer packages to update. Only node:sqlite is not final yet", "g"),
        /* ---- pack: t-functional */
        /* ---- functional patterns */
        "fp-pure-vs-impure": diagram("A Pure Function Returns a New Book — an Impure One Changes Yours", 292, () =>
            panel(18, 12, 336, 222, "sellImpure(dune) — impure", "r") +
            card(36, 54, 300, 34, 'dune = { title: "Dune", stock: 3 }', "b", 10.8) +
            arr(120, 88, 120, 116, "r") + note(132, 106, "book.stock -= 1", "r") +
            card2(36, 120, 300, 46, 'dune = { title: "Dune", stock: 2 }', "the same object, changed", "r") +
            pill(36, 182, 300, 32, "outer variable sold: 0 → 1", "r") +
            panel(366, 12, 336, 222, "sell(dune) — pure", "g") +
            card(384, 54, 300, 34, 'dune = { title: "Dune", stock: 3 }', "b", 10.8) +
            arr(468, 88, 468, 116, "p") + note(480, 106, "{ ...book, stock: 2 }", "p") +
            card2(384, 120, 300, 46, 'after = { title: "Dune", stock: 2 }', "a new object is returned", "g") +
            pill(384, 182, 300, 32, "dune.stock still 3 · sold untouched", "g"),
            "pure: read the arguments, return a result, change nothing that existed before the call", "g"),

        "fp-curry-collects": diagram("A Curried Function Collects One Argument per Call and Runs When It Has All Three", 286, () => {
            const rows = [
                ["total(25)", ["25", "·", "·"], 1, "a function, waits for 2", "b"],
                ["total(25)(2)", ["25", "2", "·"], 2, "a function, waits for 1", "b"],
                ["total(25)(2)(12)", ["25", "2", "12"], 3, "runs lineTotal → 18", "g"],
            ];
            return note(18, 28, "the call") + note(232, 28, "collected (fn.length = 3)") + note(478, 28, "what comes back") +
                rows.map(([call, args, n, back, k], i) => {
                    const y = 40 + i * 54;
                    const hl = {};
                    args.forEach((v, j) => { hl[j] = j < n ? (j === n - 1 ? "a" : "b") : "s"; });
                    return card(18, y, 180, 36, call, "b", 11) + arr(198, y + 18, 226, y + 18, "a") +
                        cells(args, 232, y + 2, 70, { hl }) + arr(438, y + 18, 472, y + 18, k === "g" ? "g" : "s") +
                        pill(478, y + 2, 224, 32, back, k);
                }).join("") +
                mid(360, 216, "lineTotal(25, 2, 12) = 2 × 12 × (100 − 25) / 100 = 18", "p");
        }, "each call adds to the collected arguments; the real function runs only when none is missing", "a"),

        "fp-pipe-flow": diagram("pipe Sends One Value Through the Steps From Left to Right", 296, () => {
            const vals = [["cart", "b", "Dune ×2, Emma ×1"], ["32", "a", "2×12 + 1×8"], ["24", "a", "32 minus 25%"], ["27", "a", "24 + 3"], ['"$27.00"', "g", "toFixed(2)"]];
            const fns = ["subtotal", "discountBy(25)", "addShipping(3)", "format"];
            const vx = (i) => 68 + i * 146;
            let s = "";
            fns.forEach((f, i) => {
                const fx = (vx(i) + vx(i + 1)) / 2;
                s += card(fx - 62, 38, 124, 36, f, "p", 10.8);
                s += arr(vx(i) + 6, 124, fx - 26, 78, "a") + arr(fx + 26, 74, vx(i + 1) - 6, 120, "a");
            });
            vals.forEach(([v, k, sub], i) => { s += card(vx(i) - 50, 126, 100, 36, v, k) + mid(vx(i), 180, sub, "", 9.6); });
            return s + note(18, 24, "pipe(subtotal, discountBy(25), addShipping(3), format)(cart)", "w", 10.6) +
                mid(360, 216, "compose(format, addShipping(3), discountBy(25), subtotal) runs the same steps: last listed, first run");
        }, "each step takes one value and returns one value; its output must be what the next step expects", "a"),

        "fp-tag-call": diagram("A Tagged Template Calls the Tag With the Text Parts and the Values Kept Apart", 296, () =>
            card(18, 14, 684, 36, "show`\\t${book.title} costs $\u0024{book.price}\\n`", "a", 12) +
            arr(244, 50, 244, 74, "a") + arr(592, 50, 592, 74, "a") +
            panel(18, 78, 452, 156, "strings — the text you typed (3 parts, frozen)", "b") +
            note(32, 137, "strings", "b") + cells(['"\\t"', '" costs $"', '"\\n"'], 124, 118, 112, { k: "b", h: 30 }) +
            note(32, 177, "strings.raw", "p") + cells(['"\\\\t"', '" costs $"', '"\\\\n"'], 124, 158, 112, { k: "p", h: 30 }) +
            mid(244, 216, "strings[0] is one tab · strings.raw[0] is \\ and t", "", 9.8) +
            panel(482, 78, 220, 156, "...values (2)", "g") +
            cells(['"Dune"', "12"], 502, 118, 94, { k: "g", h: 30 }) +
            mid(592, 176, "real values, not text yet", "", 9.8) +
            mid(592, 198, "3 parts = 2 values + 1", "g", 10)
            , "tag`…` is the call tag(strings, ...values): the tag decides how the parts are joined", "a"),

        "fp-tag-cache": diagram("One Place in the Code Gets One strings Array, However Often It Runs", 300, () =>
            panel(18, 12, 300, 128, "place 1 — the template inside label()", "a") +
            card(34, 52, 268, 32, 'label("Dune")', "a") + card(34, 94, 268, 32, 'label("Emma")', "a") +
            panel(18, 152, 300, 86, "place 2 — the same text, typed again", "b") +
            card(34, 192, 268, 32, 'tag`Now:\\t${"Emma"}`', "b") +
            card2(462, 52, 240, 54, "array A (frozen)", "built on the first run, then reused", "g") +
            card2(462, 180, 240, 54, "array B (frozen)", "its own array", "b") +
            arr(302, 68, 458, 72, "a") + arr(302, 110, 458, 90, "a") + arr(302, 208, 458, 208, "b") +
            mid(380, 52, "same array", "a") + mid(380, 198, "new array", "b") +
            mid(582, 134, "seen[0] === seen[1] → true", "g") + mid(582, 158, "seen[2] === seen[0] → false", "r"),
            "the key is the place in the source code, not the text and not the values", "g"),
        /* ---- pack: t-engine */
        /* ---- engine internals */
        "engine-tier-ladder": diagram("Each Tier Costs More to Compile and Runs Faster — a Failed Guard Drops Back Down", 340, () => {
            const steps = [
                [24, 196, "Parser", "lazy: body skipped", "b"],
                [160, 160, "Ignition", "bytecode + feedback", "p"],
                [296, 124, "Sparkplug", "machine code, 1 pass", "p"],
                [432, 88, "Maglev", "uses feedback", "a"],
                [568, 52, "TurboFan", "fastest code", "g"],
            ];
            return steps.map(([x, y, label, sub, k], i) =>
                card2(x, y, 128, 46, label, sub, k) +
                (i < 4 ? arr(x + 64, y - 4, steps[i + 1][0] - 6, steps[i + 1][1] + 23, i < 1 ? "s" : "a") : "")).join("") +
                note(24, 36, "lineTotal(book)") + note(24, 52, "book.price * book.qty", "w") +
                mid(88, 262, "first call: full parse") +
                mid(496, 154, "bets + guards", "a") +
                mid(632, 118, "bets + guards", "g") +
                curve("M 632 130 C 632 270, 300 290, 228 214", "r", "5 4") +
                mid(470, 280, 'price is "9": a guard fails → deoptimise, back to bytecode', "r");
        }, "The answer is the same in every tier — only compile cost and speed change", "a"),

        "engine-shape-transition-tree": diagram("Same Keys in a Different Order End in a Different Shape", 300, () => {
            return card2(24, 104, 110, 46, "shape 0", "no keys", "s") +
                arr(134, 118, 196, 82, "a") + mid(156, 86, "+ title", "a") +
                arr(134, 136, 196, 174, "s") + mid(156, 176, "+ price", "") +
                card2(200, 50, 130, 46, "shape A", "title → slot 0", "b") +
                arr(330, 73, 396, 73, "a") + mid(364, 64, "+ price", "a") +
                card2(400, 50, 140, 46, "shape B", "title 0 · price 1", "g") +
                card2(200, 160, 130, 46, "shape C", "price → slot 0", "b") +
                arr(330, 183, 396, 183, "s") + mid(364, 174, "+ title", "") +
                card2(400, 160, 140, 46, "shape D", "price 0 · title 1", "r") +
                seg(540, 62, 566, 46, "g") + seg(540, 84, 566, 100, "g") +
                card(570, 30, 132, 30, '"Dune", 12', "g", 11) +
                card(570, 86, 132, 30, '"Emma", 9', "g", 11) +
                note(570, 132, "2 books, 1 shape", "g") +
                seg(540, 183, 566, 183, "r") +
                card(570, 168, 132, 30, '30, "Ulysses"', "r", 11) +
                note(570, 214, "same keys, own shape", "r") +
                note(24, 236, "{ title, price } twice  vs  { price, title } once — the object stores only the values");
        }, "One factory or class that sets every key in one order keeps every object on one path", "g"),

        "engine-inline-cache-states": diagram("One Read, Five Calls — the Cache Grows to Four Shapes, Then Gives Up", 322, () => {
            const rows = [
                ["1", "{ price }", ["S1"], "MONOMORPHIC", "g"],
                ["2", "{ title, price }", ["S1", "S2"], "POLYMORPHIC", "a"],
                ["3", "{ id, price }", ["S1", "S2", "S3"], "POLYMORPHIC", "a"],
                ["4", "{ stock, price }", ["S1", "S2", "S3", "S4"], "POLYMORPHIC", "a"],
                ["5", "{ isbn, price }", [], "MEGAMORPHIC", "r"],
            ];
            return note(24, 30, "call") + note(76, 30, "book passed to priceOf") + note(262, 30, "cache of the read book.price") + note(560, 30, "state") +
                rows.map(([n, shape, cache, state, k], i) => {
                    const y = 42 + i * 42;
                    return card(24, y, 36, 30, n, "s", 11) + card(72, y, 170, 30, shape, "b", 11) +
                        arr(242, y + 15, 256, y + 15, "s") +
                        (cache.length ? cache.map((c, j) => card(262 + j * 70, y, 62, 30, c, j === cache.length - 1 ? k : "b", 11)).join("")
                            : card(262, y, 272, 30, "own list dropped → shared table", "r", 10.6)) +
                        pill(552, y, 144, 30, state, k, 10.4);
                }).join("");
        }, "1 shape: one compare. 2–4: compare each in turn. 5 or more: slow shared lookup", "a"),

        "engine-guard-check": diagram("Optimised Code Checks Its Bet First — a Wrong Guess Costs One Deoptimisation", 300, () => {
            return card2(24, 96, 132, 46, "lineTotal(book)", "optimised code", "b") +
                arr(156, 119, 186, 119, "a") +
                card2(190, 96, 150, 46, "shape = seen one?", "guard 1", "p") +
                arr(340, 119, 370, 119, "a") + mid(355, 110, "yes", "g") +
                card2(374, 96, 150, 46, "small integers?", "guard 2", "p") +
                arr(524, 119, 554, 119, "g") + mid(539, 110, "yes", "g") +
                card2(558, 96, 144, 46, "load 2 slots, ×", "12 × 2 = 24", "g") +
                arr(265, 146, 265, 190, "r") + note(273, 172, "no", "r") +
                arr(449, 146, 449, 190, "r") + note(457, 172, 'no: "9"', "r") +
                card2(190, 194, 334, 46, "deoptimise → run the bytecode", '"9" × 2 = 18, feedback gets wider', "r") +
                note(24, 40, "bet from feedback:") + note(24, 56, "one shape, SignedSmall", "w") +
                mid(630, 176, "fast path:", "g") + mid(630, 192, "no lookup by name", "g");
        }, "A guard is cheap, a deoptimisation is not — keep shapes and types stable in hot code", "a"),

        "engine-elements-kind-lattice": diagram("Elements Kinds Only Move Right and Down, Never Back", 312, () => {
            const xs = [24, 270, 516], names = ["SMI", "DOUBLE", "ELEMENTS"];
            const subs = [["[3, 5, 0]", "[3, 5, 0, 2.5]", '[3, 5, 0, 2, "many"]'], ["new Array(3)", "[3, , 2.5]", "stock[9] = 1"]];
            const cols = [["g", "a", "a"], ["s", "s", "r"]];
            return [0, 1].map((r) => xs.map((x, c) =>
                card2(x, 54 + r * 112, 180, 46, (r ? "HOLEY_" : "PACKED_") + names[c], subs[r][c], cols[r][c]) +
                (c < 2 ? arr(x + 180, 77 + r * 112, x + 242, 77 + r * 112, r ? "s" : "a") : "") +
                (r === 0 ? arr(x + 90, 104, x + 90, 162, c === 2 ? "a" : "s") : "")).join("")).join("") +
                mid(235, 68, "2.5", "a") + mid(481, 68, '"many"', "a") +
                note(614, 136, "a hole", "a") +
                note(24, 34, "most specific, fastest paths") + note(696, 34, "anything", "", "end") +
                note(24, 242, "holes: every read also checks the prototype chain") +
                note(696, 242, "most general", "r", "end");
        }, "Build arrays packed and keep one kind of value — the kind does not move back", "a"),
        /* ---- pack: t-storage */
        /* ---- Browser storage & realtime */
        "storage-which-store": diagram("Which Store? Ask What the Data Is and Who Must Read It", 306, () => {
            const rows = [["the server must read it?", "cookie — HttpOnly + Secure for the login session"],
                ["small text for all tabs?", "localStorage — strings, about 5 MiB"],
                ["only for this one tab?", "sessionStorage — gone when the tab closes"],
                ["many records, search, files?", "IndexedDB — async, transactions, whole objects"],
                ["whole HTTP responses, offline?", "Cache API, filled by a service worker"]];
            return rows.map(([q, a], i) => {
                const y = 12 + i * 42;
                return card(24, y, 250, 28, q, "p", 11) + arr(274, y + 14, 322, y + 14, "g") + mid(298, y + 8, "yes", "g", 9.6) +
                    card(326, y, 370, 28, a, "g", 11) + arr(149, y + 28, 149, y + 38, "s") + note(157, y + 38, "no", "", "start", 9.6);
            }).join("") +
                card(24, 222, 250, 28, "none of these", "s", 11) + arr(274, 236, 322, 236, "a") +
                card(326, 222, 370, 28, "a variable in memory — store nothing", "a", 11);
        }, "The server must see it: cookie. Small text: Web Storage. Real data: IndexedDB", "g"),

        "storage-token-xss-reach": diagram("An Injected Script Reads localStorage but Never an HttpOnly Cookie", 300, () =>
            panel(18, 12, 336, 232, "token in localStorage", "r") +
            card2(82, 46, 208, 44, "injected script (XSS)", "runs inside the shop page", "a") +
            arr(186, 94, 186, 132, "r") + note(196, 117, "getItem(\"token\")", "r") +
            card2(82, 136, 208, 44, "localStorage", "token: eyJhbGciOi.ada.sig", "b") +
            mid(186, 206, "the token leaves the page", "r") +
            mid(186, 224, "it works anywhere until it expires", "r") +
            panel(366, 12, 336, 232, "session in an HttpOnly cookie", "g") +
            card2(430, 46, 208, 44, "injected script (XSS)", "runs inside the shop page", "a") +
            arr(534, 94, 534, 132, "g") + note(544, 117, "document.cookie", "g") +
            card2(430, 136, 208, 44, "cookies it can see", "theme=dark", "g") +
            mid(534, 206, "sid is not in the list: nothing to steal", "g") +
            mid(534, 224, "the browser still sends it: add SameSite"),
        "If your code can read the token, so can an injected script: use an HttpOnly cookie", "a"),

        "idb-open-upgrade-transaction": diagram("An IndexedDB Transaction Commits by Itself When No Request Is Pending", 322, () =>
            note(18, 24, "1  open the database", "w") +
            card2(18, 34, 176, 46, "open(\"bookshop\", 1)", "asks for version 1", "b") +
            arr(194, 57, 262, 57, "a") + mid(228, 49, "0 → 1", "a") +
            card2(266, 34, 196, 46, "upgradeneeded", "create stores and indexes", "p") +
            arr(462, 57, 522, 57, "g") +
            card2(526, 34, 176, 46, "success", "db is open, version 1", "g") +
            mid(364, 100, "upgradeneeded runs only when the version goes up", "p") +
            note(18, 130, "2  work in a transaction", "w") +
            card2(18, 140, 176, 46, "db.transaction(…)", "\"books\", \"readwrite\"", "b") +
            arr(194, 163, 262, 163, "a") +
            card2(266, 140, 196, 46, "put / get requests", "alive while one is pending", "a") +
            arr(462, 163, 522, 163, "g") + mid(492, 155, "idle", "g") +
            card2(526, 140, 176, 46, "complete", "all writes are saved", "g") +
            arr(364, 190, 364, 216, "r") + note(372, 207, "error or abort()", "r") +
            card2(266, 220, 196, 42, "abort", "every write is undone", "r") +
            mid(614, 228, "await fetch() in between?", "r") + mid(614, 245, "the transaction is over", "r"),
        "No commit call: when no request is pending the transaction commits, so never await other work", "a"),

        "storage-sw-cache-first": diagram("A Service Worker Answers from the Cache and Uses the Network Only on a Miss", 280, () =>
            card2(18, 34, 156, 46, "page", "fetch(\"/books.json\")", "b") +
            arr(174, 57, 228, 57, "a") +
            card2(232, 34, 170, 46, "service worker", "fetch event", "p") +
            arr(402, 57, 462, 57, "a") +
            card2(466, 34, 236, 46, "caches.match(request)", "looks in the cache shop-v1", "p") +
            arr(500, 84, 500, 130, "g") + note(508, 112, "hit", "g") +
            card2(380, 134, 190, 46, "cached response", "no network needed", "g") +
            arr(646, 84, 646, 130, "a") + note(654, 112, "miss", "a") +
            card2(590, 134, 112, 46, "network", "fetch(request)", "a") +
            curve("M 376 157 C 220 157, 96 150, 96 86", "g") + mid(214, 178, "respondWith(response)", "g") +
            mid(360, 212, "what is in the cache also loads with no connection at all", "w"),
        "The service worker sits between page and network; the Cache API holds the responses it serves", "g"),

        "realtime-sse-vs-websocket": diagram("SSE Is One Long Response That Reconnects by Itself — a WebSocket Talks Both Ways", 330, () => {
            const lane = (x0, title, k, msgs, foot, fk) => {
                const a = x0 + 52, b = x0 + 284, c = x0 + 168;
                return panel(x0, 12, 336, 252, title, k) + mid(a, 56, "page", "w") + mid(b, 56, "server", "w") +
                    seg(a, 62, a, 236, "s") + seg(b, 62, b, 236, "s") +
                    msgs.map(([dir, text, col], i) => {
                        const y = 84 + i * 30;
                        return (dir === ">" ? arr(a + 4, y, b - 4, y, col) : dir === "<" ? arr(b - 4, y, a + 4, y, col) : "") + mid(c, y - 6, text, col);
                    }).join("") + mid(c, 254, foot, fk);
            };
            return lane(18, "SSE: new EventSource(\"/stock\")", "b", [
                [">", "GET /stock", "b"], ["<", "id: 7   data: {\"stock\":2}", "g"], ["<", "id: 8   data: {\"stock\":1}", "g"],
                ["", "connection drops", "r"], [">", "GET /stock   Last-Event-ID: 8", "a"], ["<", "id: 9   data: {\"stock\":0}", "g"],
            ], "the browser reconnects and resumes", "g") +
                lane(366, "WebSocket: new WebSocket(url)", "p", [
                    [">", "GET /live   Upgrade: websocket", "b"], ["<", "101 Switching Protocols", "g"], [">", "{\"watch\":[1]}", "a"],
                    ["<", "{\"id\":1,\"stock\":2}", "g"], ["", "connection drops", "r"], ["", "close event, code 1006", "r"],
                ], "your code must reconnect", "r");
        }, "One-way updates: SSE resumes with Last-Event-ID. Two-way: WebSocket, and you write the reconnect", "a"),

        "storage-tab-sync-two-ways": diagram("Two Ways to Tell the Other Tabs — a storage Event or a BroadcastChannel", 300, () =>
            note(18, 22, "1  storage event: localStorage only", "w") +
            card2(18, 32, 170, 46, "tab A", "setItem(\"cart:v2\", …)", "a") +
            arr(188, 55, 268, 55, "a") + mid(228, 47, "write", "a") +
            card2(272, 32, 176, 46, "localStorage", "cart:v2 = \"[1,2]\"", "b") +
            arr(448, 55, 528, 55, "g") + mid(488, 47, "storage", "g") +
            card2(532, 32, 170, 46, "tab B", "oldValue, newValue", "g") +
            mid(360, 100, "the value stays stored; the event carries it as text", "") +
            note(18, 128, "2  BroadcastChannel: any data", "w") +
            card2(18, 148, 170, 46, "tab A", "postMessage({ … })", "a") +
            arr(188, 171, 268, 171, "a") + mid(228, 163, "post", "a") +
            card2(272, 148, 176, 46, "BroadcastChannel", "name: \"cart\"", "p") +
            arr(448, 165, 528, 152, "g") + arr(448, 177, 528, 192, "g") +
            card2(532, 130, 170, 40, "tab B", "message event", "g") +
            card2(532, 176, 170, 40, "a worker", "message event", "g") +
            mid(360, 234, "a structured clone of any value; nothing is stored", ""),
        "Both reach every other tab of the origin, never the sender. Only localStorage keeps the value", "g"),
        /* ---- pack: t-security */
        /* ---- Security */
        "sec-xss-source-to-sink": diagram("The Same Query Is Code in innerHTML and Text in textContent", 292, () =>
            card2(18, 96, 196, 52, "?q=<img src=x onerror=…>", "SOURCE · the URL", "a") +
            arr(214, 122, 260, 122, "a") +
            card2(264, 96, 132, 52, "query", "untrusted string", "p") +
            arr(396, 112, 446, 66, "r") +
            arr(396, 132, 446, 178, "g") +
            card2(450, 30, 252, 52, "results.innerHTML = …", "SINK · parsed as HTML", "r") +
            mid(576, 100, "<img> is built → onerror runs", "r") +
            card2(450, 158, 252, 52, "results.textContent = …", "SAFE SINK · plain text", "g") +
            mid(576, 228, "page shows the 30 characters", "g"),
        "Same data, two sinks: innerHTML parses it as markup, textContent shows it as text.", "g"),

        "sec-pollution-reach": diagram("One Write to Object.prototype Shows Up in Every Plain Object", 300, () =>
            card2(18, 18, 176, 50, "__proto__.isAdmin", "the attacker's path", "a") +
            arr(194, 43, 236, 43, "a") +
            card2(240, 18, 240, 50, "Object.prototype", "isAdmin: true  ← polluted", "r") +
            arr(105, 148, 296, 73, "s") +
            arr(275, 148, 340, 73, "s") +
            arr(445, 148, 400, 73, "s") +
            mid(360, 116, "inherit", "") +
            card2(30, 152, 150, 48, "settings", "{ theme }", "b") +
            card2(200, 152, 150, 48, "lin", "{ name: \"Lin\" }", "b") +
            card2(370, 152, 150, 48, "cart", "{ items }", "b") +
            mid(105, 220, "isAdmin → true", "r") +
            mid(275, 220, "isAdmin → true", "r") +
            mid(445, 220, "isAdmin → true", "r") +
            card2(548, 18, 154, 50, "Object.create(null)", "no prototype", "g") +
            mid(625, 86, "dict.isAdmin → not found", "g", 9.6) +
            card2(548, 152, 154, 48, "new Map()", "keys are data", "g") +
            mid(625, 220, "get(\"isAdmin\") → not found", "g", 9.4),
        "Pollution reaches every object that inherits. Keep user keys in a Map or a null-prototype object.", "r"),

        "sec-redos-growth": diagram("Each Extra Letter Doubles the Work of /^(a+)+$/", 296, () => {
            const rows = [["aa!", 3], ["aaa!", 7], ["aaaa!", 15], ["aaaaa!", 31], ["aaaaaa!", 63]];
            const scale = 420 / 63;
            return rows.map(([input, steps], i) => {
                const y = 18 + i * 34, w = Math.round(steps * scale), k = i === rows.length - 1 ? "r" : "a";
                return note(24, y + 16, input, "w", "start", 11.4) + box(150, y, w, 24, k, 5) + note(150 + w + 10, y + 16, steps + " steps", k);
            }).join("") +
                note(24, 18 + 5 * 34 + 16, "/^a+$/ aaaaaa!", "w", "start", 11.4) + box(150, 18 + 5 * 34, 47, 24, "g", 5) +
                note(207, 18 + 5 * 34 + 16, "one pass · about 7 steps", "g");
        }, "n letters cost 2^n − 1 steps: 20 letters take 1,048,575. Rewrite the pattern, cap the length.", "r"),

        "sec-supply-chain-gates": diagram("Four Gates Between a Stranger's Package and Your Data", 262, () =>
            card2(18, 56, 120, 52, "npm registry", "code by strangers", "s") +
            arr(138, 82, 154, 82, "s") +
            [["npm ci", "exact lockfile", "a swapped version", "p"],
                ["--ignore-scripts", "no install code", "a postinstall script", "p"],
                ["npm audit", "known holes", "a known vulnerability", "p"],
                ["--permission", "limited process", "file + network reach", "p"]].map(([label, sub, stops, k], i) => {
                const x = 158 + i * 138;
                return mid(x + 61, 22, "stops", "") + mid(x + 61, 38, stops, "r", 9.4) + card2(x, 56, 122, 52, label, sub, k) +
                    (i < 3 ? arr(x + 122, 82, x + 134, 82, "s") : "");
            }).join("") +
            arr(633, 108, 633, 146, "g") +
            card(434, 150, 260, 36, "your files, secrets and network", "g", 11),
        "No single gate is enough: lock versions, skip scripts, audit, and limit the process.", "p"),

        "sec-timing-compare": diagram("An Early Exit Tells the Attacker How Many Characters Were Right", 284, () =>
            panel(18, 12, 684, 100, "EARLY-EXIT COMPARE · STOPS AT THE FIRST DIFFERENCE", "r") +
            cells([..."DUNE-XXXX-XXX"], 34, 56, 40, { k: "s", hl: { 0: "g", 1: "g", 2: "g", 3: "g", 4: "g", 5: "r" }, h: 30 }) +
            note(562, 70, "6 compared", "r") + note(562, 86, "5 were right", "r", "start", 9.6) +
            mid(294, 104, "guess DUNE-XXXX-XXX against the secret DUNE-2026-ADA", "", 9.6) +
            panel(18, 122, 684, 100, "timingSafeEqual ON TWO HMAC DIGESTS · EVERY BYTE, EVERY TIME", "g") +
            cells(Array(16).fill("··"), 34, 166, 32, { k: "g", h: 30 }) +
            note(562, 180, "32 compared", "g") + note(562, 196, "always", "g", "start", 9.6) +
            mid(290, 214, "16 of the 32 digest bytes shown · the count never depends on the guess", "", 9.6),
        "Work that depends on the secret leaks it. Compare fixed-length digests in constant time.", "g"),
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
