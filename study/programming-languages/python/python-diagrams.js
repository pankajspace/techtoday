/* ==========================================================================
   Python Course - whiteboard SVG diagrams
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
        /* ---- Topic 1: Hello Python & how it runs */
        "py-source-to-bytecode": diagram("python3 app.py — One Line Becomes Bytecode, Then the VM Runs It", 276, () => {
            const ops = ["LOAD_NAME price", "LOAD_CONST 2", "BINARY_OP *", "STORE_NAME total"];
            return card2(27, 85, 132, 48, "total = price * 2", "app.py source", "b") + mid(93, 152, "price is 10 here") +
                arr(159, 109, 195, 109, "a") + mid(177, 100, "parse", "a", 9.6) +
                card2(199, 85, 112, 48, "AST", "Assign(BinOp *)", "p") +
                arr(311, 109, 351, 109, "a") + mid(331, 100, "compile", "a", 9.6) +
                panel(355, 18, 176, 178, "BYTECODE", "p") +
                ops.map((op, i) => pill(367, 58 + i * 33, 152, 26, op, "p", 10.2)).join("") +
                arr(531, 109, 567, 109, "a") + mid(549, 100, "run", "a", 9.6) +
                card2(571, 85, 122, 48, "CPython VM", "one step at a time", "a") +
                arr(632, 133, 632, 158, "g") + card(571, 162, 122, 32, "total = 20", "g") +
                mid(443, 214, "imported modules keep this in __pycache__/*.pyc");
        }, "No separate compile step: parse, compile and run happen every time you launch, top to bottom", "b"),

        "indentation-blocks": diagram("Indentation Is the Block — Step In to Enter, Step Back Out to Leave", 272, () => {
            const line = (x, y, s) => note(x, y, s, "w", "start", 11.6);
            return box(60, 18, 600, 192, "s", 10) + box(92, 54, 552, 112, "b", 9) + box(124, 86, 504, 34, "a", 8) +
                line(74, 40, "def greet(name):") + note(646, 40, "0 spaces · module level", "", "end") +
                line(106, 76, "if name:") + note(630, 76, "4 spaces · inside greet", "b", "end") +
                line(138, 107, 'return f"Hello, {name}!"') + note(614, 107, "8 spaces · inside if", "a", "end") +
                line(106, 148, 'return "Hello!"') + note(630, 148, "back to 4 · the if is over", "b", "end") +
                line(74, 194, 'print(greet("Python"))') + note(646, 194, "back to 0 · the def is over", "", "end");
        }, "No braces: a colon opens a block and the indent level decides which lines belong to it", "b"),

        /* ---- Topic 2: Variables, names & core types */
        "alias-vs-copy": diagram("b = a Shares One List — b = a.copy() Makes a Second One", 274, () =>
            panel(14, 12, 338, 202, "b = a  (ALIAS)", "a") +
            pill(34, 66, 64, 30, "a", "b", 12) + pill(34, 142, 64, 30, "b", "b", 12) +
            mid(244, 86, "one list, two names") +
            cells(["1", "2", "3"], 178, 100, 48, { hl: { 2: "a" } }) +
            arr(98, 84, 172, 108, "a") + arr(98, 154, 172, 126, "a") +
            mid(244, 156, "b.append(3)", "a") + mid(244, 176, "a sees [1, 2, 3] too", "a") +
            mid(183, 202, "a is b → True") +
            panel(368, 12, 338, 202, "b = a.copy()  (COPY)", "g") +
            pill(388, 62, 64, 30, "a", "b", 12) + pill(388, 138, 64, 30, "b", "b", 12) +
            cells(["1", "2"], 524, 61, 48) + arr(452, 77, 518, 77, "s") +
            note(626, 81, "unchanged") +
            cells(["1", "2", "3"], 500, 137, 48, { hl: { 2: "g" } }) + arr(452, 153, 494, 153, "g") +
            mid(569, 188, "b.append(3) touches only the copy", "g") +
            mid(537, 116, "a is b → False"),
        "Assignment never copies an object, it adds a name. Call a.copy() when you need a second list", "b"),

        /* ---- Topic 3: Operators & expressions */
        "floor-division-number-line": diagram("// Always Rounds Down the Number Line: 7 // 2 = 3 but -7 // 2 = -4", 272, () => {
            const X = (v) => 360 + v * 72;
            let s = seg(X(-4) - 30, 120, X(4) + 30, 120, "s");
            for (let v = -4; v <= 4; v++) s += seg(X(v), 114, X(v), 126, "s") + mid(X(v), 144, v, v === 3 || v === -4 ? "g" : "", 10.6);
            const dot = (v) => `<circle cx="${X(v)}" cy="120" r="5" fill="${P.a[0]}"/>`;
            return s + arr(440, 30, 280, 30, "p") + mid(360, 20, "// moves this way: toward minus infinity", "p") +
                dot(3.5) + mid(X(3.5), 70, "7 / 2 = 3.5", "a") + curve(`M ${X(3.5)} 110 C ${X(3.5) - 4} 86, ${X(3) + 6} 86, ${X(3) + 1} 108`, "g") +
                dot(-3.5) + mid(X(-3.5), 70, "-7 / 2 = -3.5", "a") + curve(`M ${X(-3.5)} 110 C ${X(-3.5) - 4} 86, ${X(-4) + 6} 86, ${X(-4) + 1} 108`, "g") +
                card(X(3) - 62, 164, 124, 30, "7 // 2 = 3", "g") + card(X(-4) - 30, 164, 134, 30, "-7 // 2 = -4", "g") +
                note(X(-4) + 114, 183, "not -3: it does not chop toward zero", "r");
        }, "/ always returns a float (6 / 2 is 3.0). // floors, so a negative result moves away from zero", "b"),

        "or-precedence-tree": diagram("x == 1 or 2 Is Read as (x == 1) or 2 — Always Truthy", 274, () =>
            panel(14, 12, 400, 202, "WHAT YOU WROTE:  x == 1 or 2   (x = 5)", "r") +
            seg(204, 86, 136, 108, "s") + seg(224, 86, 308, 108, "s") + seg(114, 138, 82, 160, "s") + seg(134, 138, 166, 160, "s") +
            card(184, 58, 60, 28, "or", "p") + card(94, 110, 60, 28, "==", "p") + card(290, 110, 60, 28, "2", "b") +
            card(44, 162, 60, 28, "x = 5", "b", 10.6) + card(144, 162, 60, 28, "1", "b") +
            note(162, 128, "→ False", "s") + note(254, 76, "→ returns 2", "r") +
            mid(308, 180, "2 is truthy, so the", "r") + mid(308, 196, "if always runs", "r") +
            panel(430, 12, 276, 202, "WHAT YOU MEANT:  x in (1, 2)", "g") +
            seg(554, 86, 504, 122, "s") + seg(582, 86, 632, 122, "s") +
            card(518, 58, 100, 28, "in", "p") + card(468, 124, 64, 28, "x = 5", "b", 10.6) + card(600, 124, 70, 28, "(1, 2)", "b") +
            mid(568, 184, "→ False, as intended", "g"),
        "Comparisons bind before not, then and, then or. For one-of-several, write x in (1, 2)", "b"),

        /* ---- Topic 4: Strings & formatting */
        "string-index-slice": diagram("word[1:4] Takes Indexes 1, 2 and 3 — the Stop Index Is Left Out", 250, () => {
            const X = (i) => 144 + i * 72;
            let s = note(132, 44, "from the start", "", "end", 9.8) + note(132, 108, "from the end", "", "end", 9.8);
            "Python".split("").forEach((ch, i) => {
                s += mid(X(i) + 33, 44, i, i >= 1 && i <= 3 ? "a" : "", 10) + card(X(i), 54, 66, 36, ch, i >= 1 && i <= 3 ? "a" : i === 4 ? "r" : "b", 13) + mid(X(i) + 33, 108, i - 6, "", 10);
            });
            return s + seg(X(1), 120, X(3) + 66, 120, "a") + seg(X(1), 114, X(1), 120, "a") + seg(X(3) + 66, 114, X(3) + 66, 120, "a") +
                mid(X(4) + 33, 132, "stop 4: left out", "r") + mid(X(1) + 12, 138, "start 1", "a") +
                arr(X(2) + 33, 122, X(2) + 33, 150, "g") + card(X(2) - 17, 154, 100, 32, '"yth"', "g", 12.5) +
                note(X(2) + 95, 174, "a new string; word is unchanged", "g");
        }, "s[start:stop:step] is half-open: word[1:4] has 4 - 1 = 3 characters, and overshooting never raises", "b"),

        "fstring-format-spec": diagram('f"{total:,.2f}" — Each Part After the Colon Does One Job', 252, () =>
            note(206, 46, 'f"{', "w", "end", 13) + card(212, 24, 86, 34, "total", "b", 12.5) + mid(310, 46, ":", "w", 13) +
            card(322, 24, 40, 34, ",", "p", 13) + card(368, 24, 48, 34, ".2", "p", 12.5) + card(422, 24, 40, 34, "f", "p", 12.5) + note(468, 46, '}"', "w", "start", 13) +
            seg(255, 58, 125, 94, "b") + seg(342, 58, 297, 94, "p") + seg(392, 58, 449, 94, "p") + seg(442, 58, 603, 94, "p") +
            pill(40, 96, 170, 28, "value 1234567.891", "b") + pill(222, 96, 150, 28, "thousands commas", "p") +
            pill(384, 96, 130, 28, "2 decimals", "p") + pill(526, 96, 154, 28, "fixed-point, rounded", "p", 10.2) +
            arr(360, 128, 360, 156, "g") + card(260, 160, 200, 34, "1,234,567.89", "g", 13) + note(472, 181, "← what gets printed", "g"),
        "Shape: {value:fill align width , .precision type}. :>8 aligns, :05d zero-pads, :.1% is percent", "b"),

        /* ---- Topic 5: Control flow */
        "if-elif-first-match": diagram("classify_http(404): The First True Test Wins, the Rest Are Never Checked", 276, () => {
            const Y = (i) => 20 + i * 52;
            return card2(22, 13, 104, 48, "status", "404", "b") + arr(126, 37, 162, 37, "a") +
                card(166, Y(0), 200, 34, "200 <= status < 300", "a") + mid(410, Y(0) + 10, "False", "s", 9.6) +
                arr(366, Y(0) + 17, 452, Y(0) + 17, "s", "4 4") + pill(456, Y(0) + 3, 150, 28, '"success"', "s") +
                arr(266, Y(0) + 34, 266, Y(1) - 4, "a") + note(276, Y(1) - 7, "False: try the next test", "a", "start", 9.6) +
                card(166, Y(1), 200, 34, "400 <= status < 500", "a") + mid(410, Y(1) + 10, "True", "g", 9.6) +
                arr(366, Y(1) + 17, 452, Y(1) + 17, "g") + card(456, Y(1), 150, 34, '"client_error"', "g") + note(616, Y(1) + 21, "← returned", "g") +
                seg(266, Y(1) + 34, 266, Y(2), "s", "4 4") + note(276, Y(2) - 7, "never tested", "", "start", 9.6) +
                card(166, Y(2), 200, 34, "status >= 500", "s") + seg(366, Y(2) + 17, 456, Y(2) + 17, "s", "4 4") + pill(456, Y(2) + 3, 150, 28, '"server_error"', "s") +
                seg(266, Y(2) + 34, 266, Y(3), "s", "4 4") + note(276, Y(3) - 7, "never tested", "", "start", 9.6) +
                card(166, Y(3), 200, 34, "else", "s") + seg(366, Y(3) + 17, 456, Y(3) + 17, "s", "4 4") + pill(456, Y(3) + 3, 150, 28, '"other"', "s");
        }, "Tests run top to bottom and stop at the first True, so put the most specific condition first", "b"),

        /* ---- Topic 6: Loops & iteration */
        "for-else-break": diagram("for / else: A break Skips the else, a Clean Finish Runs It", 272, () =>
            panel(14, 12, 338, 198, "NO BREAK:  nums = [2, 4, 6, 8]", "g") +
            cells(["2", "4", "6", "8"], 58, 68, 64) + ["even", "even", "even", "even"].map((w, i) => mid(87 + i * 64, 116, w, "", 9.8)).join("") +
            mid(183, 58, "if n % 2 != 0 is never True", "", 9.8) +
            arr(183, 124, 183, 142, "g") + card(73, 146, 220, 32, 'else runs → "All even"', "g") +
            mid(183, 196, "the loop ended on its own", "g", 9.8) +
            panel(368, 12, 338, 198, "BREAK:  nums = [2, 4, 5, 8]", "a") +
            cells(["2", "4", "5", "8"], 412, 68, 64, { hl: { 2: "a", 3: "s" } }) +
            ["even", "even", "odd", "not visited"].map((w, i) => mid(441 + i * 64, 116, w, i === 2 ? "a" : "", 9.8)).join("") +
            mid(537, 58, "5 % 2 != 0 is True at the third item", "", 9.8) +
            arr(569, 124, 569, 142, "a") + card(437, 146, 240, 32, 'break → "Found odd: 5"', "a") +
            mid(537, 196, "the else block is skipped", "s", 9.8),
        'Read a loop\'s else as "no break": it runs only when the loop finishes without hitting break', "b"),

        "range-number-line": diagram("range(2, 10, 3) Yields 2, 5, 8 — It Never Reaches the Stop", 270, () => {
            const X = (v) => 85 + v * 50;
            let s = seg(X(0) - 20, 124, X(11) + 20, 124, "s");
            for (let v = 0; v <= 11; v++) s += seg(X(v), 118, X(v), 130, "s") + mid(X(v), 148, v, [2, 5, 8].includes(v) ? "g" : v === 10 ? "r" : "", 10.4);
            const hop = (a, b, k, dash) => curve(`M ${X(a) + 3} 112 C ${X(a) + 22} 84, ${X(b) - 24} 84, ${X(b) - 3} 110`, k, dash);
            return card2(270, 12, 180, 44, "range(2, 10, 3)", "start, stop, step", "p") + s +
                hop(2, 5, "a") + hop(5, 8, "a") + hop(8, 11, "r", "5 4") +
                mid(X(3.5), 82, "+3", "a") + mid(X(6.5), 82, "+3", "a") + mid(X(9.5), 80, "+3 = 11: past stop", "r") +
                [2, 5, 8].map((v) => `<circle cx="${X(v)}" cy="124" r="6" fill="${P.g[0]}"/>`).join("") +
                seg(X(10), 100, X(10), 136, "r", "3 3") +
                mid(X(2), 166, "start", "g", 9.8) + mid(X(10), 166, "stop: left out", "r", 9.8) +
                card(250, 178, 220, 30, "list(...) → [2, 5, 8]", "g");
        }, "A range stores only start, stop and step, so range(10**9) uses almost no memory", "b"),

        /* ---- Topic 7: Lists & tuples */
        "append-vs-insert-front": diagram("append Touches One Slot — insert(0, x) Shifts Every Item", 272, () =>
            panel(14, 12, 338, 198, "tasks.append(40)  ·  O(1)", "g") +
            cells(["10", "20", "30", "·"], 58, 58, 64, { hl: { 3: "s" } }) + note(318, 53, "spare", "", "end", 9.4) +
            cells(["10", "20", "30", "40"], 58, 136, 64, { hl: { 3: "g" } }) +
            arr(279, 94, 279, 132, "g") + note(268, 118, "40 drops into the spare slot", "g", "end", 9.8) +
            mid(183, 194, "1 write, nothing else moves", "g", 9.8) +
            panel(368, 12, 338, 198, "tasks.insert(0, 5)  ·  O(n)", "r") +
            cells(["10", "20", "30", "·"], 412, 58, 64, { hl: { 3: "s" } }) +
            cells(["5", "10", "20", "30"], 412, 136, 64, { hl: { 0: "g", 1: "a", 2: "a", 3: "a" } }) +
            [0, 1, 2].map((i) => arr(445 + i * 64, 94, 495 + i * 64, 131, "a")).join("") +
            mid(537, 194, "3 items shift right before 5 fits", "r", 9.8),
        "Right end is cheap: append and pop are O(1). The front is costly: insert(0) and pop(0) are O(n)", "b"),

        "shared-rows-trap": diagram("[[0] * 3] * 3 Makes Three Names for One Row", 272, () => {
            const names = (x) => [0, 1, 2].map((i) => pill(x, 56 + i * 44, 80, 28, `grid[${i}]`, "b")).join("");
            return panel(14, 12, 338, 198, "grid = [[0] * 3] * 3", "r") + names(30) +
                [0, 1, 2].map((i) => arr(110, 70 + i * 44, 194, 108 + i * 6, "r")).join("") +
                mid(263, 88, "one inner list", "", 9.8) + cells(["1", "0", "0"], 198, 98, 46, { hl: { 0: "r" } }) +
                mid(263, 152, "grid[0][0] = 1", "r", 9.8) + mid(263, 168, "shows in all 3 rows", "r", 9.8) +
                mid(183, 198, "[[1, 0, 0], [1, 0, 0], [1, 0, 0]]", "r", 9.8) +
                panel(368, 12, 338, 198, "grid = [[0] * 3 for _ in range(3)]", "g") + names(384) +
                [0, 1, 2].map((i) => arr(464, 70 + i * 44, 546, 70 + i * 44, "g") +
                    cells(i ? ["0", "0", "0"] : ["1", "0", "0"], 550, 55 + i * 44, 46, { hl: i ? {} : { 0: "g" }, h: 30 })).join("") +
                mid(537, 198, "[[1, 0, 0], [0, 0, 0], [0, 0, 0]]", "g", 9.8);
        }, "* repeats references, not copies. Build each row inside a comprehension to get separate lists", "b"),

        "sort-key-tuple": diagram("sorted(people, key=...) Compares the Keys, Then Returns the Items", 270, () => {
            const Y = (i) => 48 + i * 44;
            const people = ['("Ana", 30)', '("Bob", 25)', '("Cy", 30)'], keys = ['(-30, "Ana")', '(-25, "Bob")', '(-30, "Cy")'], to = [0, 2, 1];
            const out = ['("Ana", 30)', '("Cy", 30)', '("Bob", 25)'];
            return mid(105, 34, "people (input order)") + mid(345, 34, "key: (-age, name)", "p") + mid(605, 34, "sorted result", "g") +
                people.map((p, i) => card(30, Y(i), 150, 32, p, "b") + arr(180, Y(i) + 16, 266, Y(i) + 16, "p") +
                    card(270, Y(i), 150, 32, keys[i], "p") + arr(420, Y(i) + 16, 526, Y(to[i]) + 16, "a") +
                    card(530, Y(i), 150, 32, out[i], "g")).join("") +
                mid(223, Y(0) + 8, "key(p)", "p", 9.6) +
                mid(105, 198, "original list unchanged", "", 9.8) + mid(345, 198, "called once per item", "p", 9.8) +
                mid(605, 198, "tie at -30: name decides", "g", 9.8);
        }, "Return a tuple to sort by several fields; negate a number to reverse just that field", "b"),

        /* ---- Topic 8: Dictionaries & sets */
        "dict-hash-to-slot": diagram('user["role"] Hashes the Key and Jumps Straight to One Slot', 240, () => {
            const Y = (i) => 16 + i * 40;
            let s = card2(20, 88, 122, 48, 'user["role"]', "lookup key", "a") + arr(142, 112, 176, 112, "a") +
                card2(180, 88, 152, 48, 'hash("role") % 4', "= 2 in this run", "p") + arr(332, 112, 370, 112, "a");
            [0, 1, 2, 3].forEach((i) => {
                s += pill(374, Y(i), 86, 32, `slot ${i}`, i === 2 ? "a" : "s");
                if (i === 1 || i === 3) s += note(474, Y(i) + 20, "empty");
            });
            return s + arr(460, Y(0) + 16, 490, Y(0) + 16, "s") + card(494, Y(0), 86, 32, '"name"', "b") + arr(580, Y(0) + 16, 604, Y(0) + 16, "s") + card(608, Y(0), 92, 32, '"Ana"', "b") +
                arr(460, Y(2) + 16, 490, Y(2) + 16, "a") + card(494, Y(2), 86, 32, '"role"', "a") + arr(580, Y(2) + 16, 604, Y(2) + 16, "g") + card(608, Y(2), 92, 32, '"admin"', "g") +
                mid(600, Y(2) + 48, "key matches → value returned", "g", 9.6);
        }, "Average O(1) for 10 keys or 10 million, which is why every key must be hashable", "b"),

        "set-algebra-venn": diagram("Two Sets, Four Questions: a = {1, 2, 3} and b = {3, 4, 5}", 248, () => {
            const ring = (cx, k) => `<circle cx="${cx}" cy="104" r="78" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>`;
            const num = (x, y, v) => txt(x, y, v, C.text, 14);
            const rows = [["a | b", "{1, 2, 3, 4, 5}", "in either"], ["a & b", "{3}", "in both"], ["a - b", "{1, 2}", "only in a"], ["a ^ b", "{1, 2, 4, 5}", "in exactly one"]];
            return ring(150, "b") + ring(250, "a") + note(84, 36, "a", "b", "middle", 13) + note(316, 36, "b", "a", "middle", 13) +
                num(118, 92, 1) + num(118, 128, 2) + num(200, 109, 3) + num(282, 92, 4) + num(282, 128, 5) +
                rows.map(([op, res, why], i) => pill(372, 20 + i * 46, 66, 30, op, "p", 11.4) + arr(438, 35 + i * 46, 462, 35 + i * 46, "g") +
                    card(466, 20 + i * 46, 132, 30, res, "g") + note(606, 39 + i * 46, why, "", "start", 9.8)).join("");
        }, "A set has no order and no duplicates; these operators compare whole groups in one expression", "b"),

        /* ---- Topic 9: Comprehensions */
        "comprehension-anatomy": diagram("[n * n for n in nums if n % 2 == 0] — Read It as Source, Filter, Then Expression", 254, () => {
            const X = (i) => 186 + i * 60;
            let s = note(176, 40, "[", "w", "end", 14) + card(184, 18, 90, 32, "n * n", "a", 12) + card(282, 18, 134, 32, "for n in nums", "b", 12) +
                card(424, 18, 134, 32, "if n % 2 == 0", "p", 12) + note(566, 40, "]", "w", "start", 14) +
                mid(229, 66, "3. shape it", "a", 9.8) + mid(349, 66, "1. take each item", "b", 9.8) + mid(491, 66, "2. keep or drop", "p", 9.8) +
                note(174, 112, "nums", "", "end") + note(174, 180, "result", "g", "end");
            [1, 2, 3, 4, 5, 6].forEach((n, i) => {
                s += card(X(i), 92, 52, 32, n, n % 2 ? "s" : "b", 12);
                if (n % 2 === 0) s += arr(X(i) + 26, 124, X(i) + 26, 156, "a") + card(X(i), 160, 52, 32, n * n, "g", 12);
            });
            return s + note(X(6) + 2, 112, "odd: dropped", "", "start", 9.8) + note(X(6) + 2, 144, "n * n", "a", "start", 9.8) + note(X(6) + 2, 180, "→ [4, 16, 36]", "g");
        }, "Same as a for loop with an if and .append(), written as one expression that returns a new list", "b"),

        "comprehension-if-position": diagram("if After for Drops Items — if/else Before for Keeps Every Item", 274, () => {
            const half = (x, k, title, code, outs, foot) => panel(x, 12, 338, 200, title, k) + mid(x + 169, 58, code, "", 9.4) +
                [1, 2, 3, 4].map((n, i) => card(x + 44 + i * 64, 70, 58, 32, n, outs[i] === null ? "s" : "b", 12) +
                    (outs[i] === null ? "" : arr(x + 73 + i * 64, 102, x + 73 + i * 64, 132, k) + card(x + 44 + i * 64, 136, 58, 32, outs[i], "g", 11.4))).join("") +
                mid(x + 169, 196, foot, k, 9.8);
            return half(14, "a", "if AFTER for  =  FILTER", "[n * n for n in nums if n % 2 == 0]", [null, 4, null, 16], "4 items in, 2 out: [4, 16]") +
                half(368, "p", "if / else BEFORE for  =  CHOOSE A VALUE", '["even" if n % 2 == 0 else "odd" for n in nums]', ["odd", "even", "odd", "even"], "4 items in, 4 out");
        }, "After for it filters (fewer items). Before for it is a conditional expression (same count)", "b"),

        /* ---- Topic 10: Functions */
        "mutable-default-shared": diagram("A Default List Is Built Once at def — Every Call Shares It", 272, () =>
            panel(14, 12, 338, 198, "def add(item, bucket=[])", "r") +
            pill(30, 62, 84, 28, "add(1)", "b") + pill(30, 134, 84, 28, "add(2)", "b") +
            mid(72, 106, "returns [1]", "", 9.6) + mid(72, 178, "returns [1, 2]", "r", 9.6) +
            mid(264, 82, "one list, made at def", "", 9.6) + card(204, 92, 120, 36, "[1, 2]", "r", 12.5) +
            arr(114, 78, 200, 102, "r") + arr(114, 146, 200, 120, "r") +
            mid(264, 148, "both calls append here", "r", 9.6) +
            mid(183, 198, "call 2 sees what call 1 added", "r", 9.8) +
            panel(368, 12, 338, 198, "def add(item, bucket=None)", "g") +
            pill(384, 62, 84, 28, "add(1)", "b") + pill(384, 134, 84, 28, "add(2)", "b") +
            arr(468, 76, 556, 76, "g") + arr(468, 148, 556, 148, "g") +
            mid(512, 68, "new list", "g", 9.6) + mid(512, 140, "new list", "g", 9.6) +
            card(560, 59, 120, 34, "[1]", "g", 12.5) + card(560, 131, 120, 34, "[2]", "g", 12.5) +
            mid(426, 106, "returns [1]", "", 9.6) + mid(426, 178, "returns [2]", "g", 9.6) +
            mid(537, 198, "bucket = [] runs inside each call", "g", 9.8),
        "Defaults are evaluated once, when def runs. Use None and create the list inside the function", "b"),

        "call-binds-arguments": diagram("apply_discount(99.99, round_to=1) — Each Parameter Gets Its Value One Way", 254, () =>
            note(20, 36, "apply_discount(99.99, round_to=1)", "w", "start", 10.2) +
            pill(20, 58, 150, 28, "99.99", "b", 11.4) + pill(20, 104, 150, 28, "nothing passed", "s") + pill(20, 150, 150, 28, "round_to=1", "a", 11.4) +
            arr(170, 72, 262, 72, "b") + mid(216, 64, "by position", "b", 9.6) +
            arr(170, 118, 262, 118, "s", "4 4") + mid(216, 110, "use default", "", 9.6) +
            arr(170, 164, 262, 164, "a") + mid(216, 156, "by name", "a", 9.6) +
            panel(254, 14, 196, 182, "A FRESH CALL FRAME", "b") +
            card(266, 58, 172, 28, "price = 99.99", "b") + card(266, 104, 172, 28, "rate = 0.10", "s") + card(266, 150, 172, 28, "round_to = 1", "a") +
            arr(450, 106, 484, 106, "p") + card2(488, 82, 134, 48, "round(89.991, 1)", "price * (1 - rate)", "p") +
            arr(622, 106, 640, 106, "g") + card(644, 90, 60, 32, "90.0", "g") +
            mid(596, 156, "return hands back", "g", 9.6) + mid(596, 171, "one value", "g", 9.6),
        "Positional first, then keyword; the rest take their defaults. After * only keywords are allowed", "b"),


        /* ---- Topic 11: Classes */
        "attribute-lookup-path": diagram("acct.currency: Check the Object, Then Its Class, Then the Parent", 260, () =>
            card2(14, 80, 118, 52, "acct.currency", "read", "a") + arr(132, 106, 166, 106, "a") +
            panel(170, 34, 156, 144, "acct.__dict__", "s") +
            mid(248, 90, "owner = 'Ana'", "w") + mid(248, 112, "balance = 157.5", "w") + mid(248, 134, "rate = 0.05", "w") + mid(248, 163, "no currency") +
            arr(326, 106, 360, 106, "a") +
            panel(364, 34, 156, 144, "SavingsAccount", "s") +
            mid(442, 90, "__init__", "w") + mid(442, 112, "apply_interest", "w") + mid(442, 163, "no currency") +
            arr(520, 106, 554, 106, "a") +
            panel(558, 34, 148, 144, "BankAccount", "g") +
            mid(632, 90, "currency = 'USD'", "g") + mid(632, 112, "deposit", "w") + mid(632, 134, "__repr__", "w") + mid(632, 163, "← found", "g") +
            mid(360, 200, "acct.deposit is found the same way: not on the object, not on SavingsAccount, then BankAccount"),
        "The first match wins. Writing acct.x = ... always stores on the object itself, never the class", "b"),

        /* ---- Topic 12: Error handling */
        "try-except-else-finally": diagram("Three Calls to parse_port, Three Routes — finally Runs on All of Them", 282, () => {
            const head = (x, label, k) => pill(x, 14, 100, 28, label, k, 11.2);
            const row = (y, raw, t, ex, el, out, outK) =>
                card(14, y, 104, 34, raw, "b", 11) +
                card(138, y, 100, 34, t[0], t[1], 10.4) + card(258, y, 100, 34, ex[0], ex[1], 10.4) +
                card(378, y, 100, 34, el[0], el[1], 10.4) + card(498, y, 100, 34, "runs", "p", 10.4) +
                card(618, y, 88, 34, out, outK, 10.4) +
                [[118, 138], [238, 258], [358, 378], [478, 498], [598, 618]].map(([a, b]) => arr(a, y + 17, b - 3, y + 17, "s")).join("");
            return head(138, "try", "a") + head(258, "except", "a") + head(378, "else", "a") + head(498, "finally", "p") +
                mid(66, 33, "argument") + mid(662, 33, "outcome") +
                row(54, "'8080'", ["int ok", "g"], ["skipped", "s"], ["port ok", "g"], "8080", "g") +
                row(108, "'abc'", ["ValueError", "r"], ["caught", "a"], ["skipped", "s"], "'invalid…'", "a") +
                row(162, "'70000'", ["int ok", "g"], ["skipped", "s"], ["raise", "r"], "crashes", "r") +
                mid(360, 218, "an error raised inside else is not caught by the except above it", "r");
        }, "except handles errors from try, else runs only on success, finally runs every time", "b"),

        /* ---- Topic 13: Imports */
        "import-cache-decision": diagram("import tax Runs the File Once — Later Imports Reuse the Cached Module", 282, () =>
            card2(14, 34, 116, 50, "import tax", "a statement", "a") + arr(130, 59, 172, 59, "a") +
            card2(176, 34, 164, 50, "in sys.modules?", "the cache", "p") +
            arr(340, 59, 468, 59, "g") + mid(404, 50, "yes: 2nd time", "g") +
            card2(472, 34, 234, 50, "bind the name tax", "same object, nothing re-runs", "g") +
            arr(258, 84, 258, 140, "a") + note(266, 116, "no: 1st time", "a") +
            card2(176, 144, 164, 50, "find tax.py", "search sys.path in order", "b") + arr(340, 169, 376, 169, "a") +
            card2(380, 144, 148, 50, "run tax.py", "top to bottom, once", "a") + arr(528, 169, 564, 169, "a") +
            card2(568, 144, 138, 50, "store module", "sys.modules['tax']", "b") +
            arr(637, 144, 637, 88, "g") +
            mid(360, 218, "while tax.py is imported, __name__ is 'tax', so its __main__ block is skipped"),
        "Module-level code runs on the first import only. Keep side effects behind the __main__ guard", "b"),

        /* ---- Topic 14: Context managers */
        "with-always-closes": diagram("with open(...) as f: Both Ways Out of the Block Close the File", 274, () =>
            card2(14, 76, 132, 52, "open the file", "__enter__ gives f", "b") + arr(146, 102, 186, 102, "a") +
            card2(190, 76, 132, 52, "run the body", "json.load(f)", "a") +
            arr(322, 90, 402, 52, "g") + mid(346, 56, "finishes", "g") +
            arr(322, 114, 402, 152, "r") + mid(346, 152, "raises", "r") +
            card2(406, 24, 132, 52, "__exit__", "f.close()", "p") +
            card2(406, 128, 132, 52, "__exit__", "f.close()", "p") +
            arr(538, 50, 574, 50, "g") + card2(578, 24, 128, 52, "next line", "file is closed", "g") +
            arr(538, 154, 574, 154, "r") + card2(578, 128, 128, 52, "error goes on", "file is closed", "r") +
            mid(360, 212, "without with, an error before f.close() skips the close line"),
        "with puts the cleanup in __exit__, so it cannot be forgotten or jumped over", "b"),

        /* ---- Topic 15: Virtual environments */
        "venv-two-projects": diagram("One .venv per Project Lets Two Versions of requests Live Side by Side", 276, () =>
            panel(14, 12, 338, 204, "ONE GLOBAL PYTHON", "r") +
            card(44, 58, 126, 30, "project shop-a", "b", 10.6) + card(196, 58, 126, 30, "project shop-b", "b", 10.6) +
            arr(107, 88, 160, 124, "r") + arr(259, 88, 206, 124, "r") +
            card2(92, 128, 182, 48, "one site-packages", "room for one requests", "r") +
            mid(183, 202, "installing 2.32 replaces 2.28", "r") +
            panel(368, 12, 338, 204, "A .venv IN EACH PROJECT", "g") +
            card(398, 58, 126, 30, "project shop-a", "b", 10.6) + card(550, 58, 126, 30, "project shop-b", "b", 10.6) +
            arr(461, 88, 461, 124, "g") + arr(613, 88, 613, 124, "g") +
            card2(398, 128, 126, 48, "shop-a/.venv", "requests 2.28", "g") + card2(550, 128, 126, 48, "shop-b/.venv", "requests 2.32", "g") +
            mid(537, 202, "neither can see the other", "g"),
        "A venv is just a folder: delete it and recreate it from requirements.txt at any time", "b"),

        /* ---- Topic 17: Object model */
        "shallow-vs-deep-copy": diagram("After orig[0].append(99): the Shallow Copy Changes Too, the Deep One Does Not", 286, () =>
            pill(30, 26, 90, 28, "orig", "b", 11.4) + pill(30, 108, 90, 28, "shallow", "a", 11.4) + pill(30, 190, 90, 28, "deep", "g", 11.4) +
            card(176, 24, 96, 32, "outer list", "b", 10.6) + card(176, 106, 96, 32, "outer list", "a", 10.6) + card(176, 188, 96, 32, "outer list", "g", 10.6) +
            arr(120, 40, 172, 40, "b") + arr(120, 122, 172, 122, "a") + arr(120, 204, 172, 204, "g") +
            card(432, 24, 130, 32, "[1, 2, 99]", "a") + card(432, 106, 130, 32, "[3, 4]", "b") +
            arr(272, 34, 428, 34, "b") + arr(272, 48, 428, 112, "b") +
            arr(272, 114, 428, 48, "a") + arr(272, 128, 428, 128, "a") +
            card(432, 170, 130, 28, "[1, 2]", "g") + card(432, 208, 130, 28, "[3, 4]", "g") +
            arr(272, 198, 428, 184, "g") + arr(272, 210, 428, 222, "g") +
            note(576, 44, "shared, so both", "a") + note(576, 60, "see the 99", "a") +
            note(576, 126, "shared") + note(576, 201, "its own copies", "g"),
        "a.copy() copies only the outer list. copy.deepcopy(a) copies the inner objects too", "b"),

        /* ---- Topic 18: Closures */
        "late-binding-cells": diagram("Lambdas Made in a Loop Share One i — a Default Argument Saves Each Value", 276, () => {
            const Y = [58, 100, 142];
            return panel(14, 12, 338, 204, "lambda: i", "r") +
                Y.map((y, n) => card(34, y, 86, 30, `fn ${n}`, "b", 11) + arr(120, y + 15, 224, 115, "r")).join("") +
                card2(228, 90, 104, 50, "cell i", "now 2", "r") +
                mid(183, 202, "calls give [2, 2, 2]", "r") +
                panel(368, 12, 338, 204, "lambda i=i: i", "g") +
                Y.map((y, n) => card(388, y, 86, 30, `fn ${n}`, "b", 11) + arr(474, y + 15, 578, y + 15, "g") + card(582, y, 104, 30, `i = ${n}`, "g", 11)).join("") +
                mid(537, 202, "calls give [0, 1, 2]", "g");
        }, "A closure looks the variable up when it is called; a default is evaluated when it is made", "b"),

        /* ---- Topic 19: Parameters */
        "signature-slot-binding": diagram('request("GET", "/items", 10, "Accept: json", retries=3, page=2)', 268, () => {
            const col = (i, param, value, rule, k) => {
                const x = 14 + i * 117;
                return card(x, 58, 107, 32, param, "b", 11) + arr(x + 53, 90, x + 53, 120, k) + card(x, 124, 107, 34, value, k, 9.2) + mid(x + 53, 178, rule, k, 9.6);
            };
            return pill(14, 14, 224, 28, "before /  position only", "p") + pill(248, 14, 224, 28, "either way, extras to *", "a") + pill(482, 14, 224, 28, "after *  keyword only", "g") +
                col(0, "method", "'GET'", "1st value", "p") + col(1, "url", "'/items'", "2nd value", "p") +
                col(2, "timeout=5", "10", "3rd value", "a") + col(3, "*headers", "('Accept: json',)", "extra values", "a") +
                col(4, "retries=1", "3", "by name", "g") + col(5, "**query", "{'page': 2}", "extra names", "g") +
                mid(360, 206, "/ and the * before headers are markers in the signature, not arguments you pass");
        }, "Positions fill from the left, *args takes extra values, **kwargs takes unknown names", "b"),

        /* ---- Topic 20: Pattern matching */
        "match-first-case-wins": diagram("describe(Point(5, 5)): Cases Are Tried Top to Bottom Until One Fits", 312, () => {
            const row = (y, pat, why, k) => card(196, y, 256, 30, pat, k, 10.6) + note(466, y + 19, why, k === "s" ? "" : k);
            return card2(14, 74, 130, 52, "Point(5, 5)", "the value", "a") + arr(144, 90, 192, 36, "a") +
                row(20, 'case {"type": "click", ...}', "not a dict: no", "r") +
                arr(324, 50, 324, 62, "a") +
                row(66, "case Point(x=0, y=0)", "x is 5, not 0: no", "r") +
                arr(324, 96, 324, 108, "a") +
                row(112, "case Point(x=x, y=y) if x == y", "binds 5 and 5, guard true", "g") +
                row(158, 'case ["quit" | "exit", *rest]', "never checked", "s") +
                row(204, "case _", "never checked", "s") +
                arr(196, 127, 144, 160, "g") + card2(14, 150, 130, 52, "'Diagonal at 5'", "returned", "g") +
                mid(360, 254, "a case fits only when the shape matches and the if guard is true");
        }, "Only the first matching case runs. Put narrow patterns first and case _ last", "b"),

        /* ---- Topic 21: Encoding */
        "str-encode-utf8-bytes": diagram('"café 🐍" Is 6 Code Points but 10 Bytes in UTF-8', 270, () => {
            const groups = [["c", ["63"], "b"], ["a", ["61"], "b"], ["f", ["66"], "b"], ["é", ["c3", "a9"], "a"], ["space", ["20"], "b"], ["🐍", ["f0", "9f", "90", "8d"], "p"]];
            let x = 112, s = note(14, 48, "str", "w") + note(14, 64, "len 6") + note(14, 156, "bytes", "w") + note(14, 172, "len 10");
            for (const [ch, bytes, k] of groups) {
                const w = bytes.length * 52 - 6;
                s += card(x, 34, w, 36, ch, k, 12) + arr(x + w / 2, 70, x + w / 2, 140, k) +
                    bytes.map((b, i) => card(x + i * 52, 144, 46, 34, b, k, 11.2)).join("");
                x += w + 14;
            }
            return s + pill(14, 92, 82, 28, ".encode()", "g") + mid(360, 204, "decode() with the same codec turns the 10 bytes back into the 6 code points");
        }, "Keep str inside the program; encode when text leaves it and decode when bytes come in", "b"),

        /* ---- Topic 22: OOP in depth */
        "method-kinds-first-arg": diagram("Three Method Kinds — Each Gets a Different First Argument", 268, () => {
            const row = (y, call, kind, gets, res, k) => card2(14, y, 250, 46, call, kind, "b") + arr(264, y + 23, 300, y + 23, k) +
                card(304, y, 190, 46, gets, k, 11) + arr(494, y + 23, 530, y + 23, "g") + card(534, y, 172, 46, res, "g", 10.6);
            return mid(139, 24, "you call", "b") + mid(399, 24, "Python passes first", "p") + mid(620, 24, "typical use", "g") +
                row(36, "t.is_freezing()", "instance method", "self = t", "read one object", "a") +
                row(96, "Temperature.from_fahrenheit(212)", "@classmethod", "cls = Temperature", "cls(100.0) builds one", "p") +
                row(156, "Temperature.c_to_f(100)", "@staticmethod", "nothing extra", "plain helper: 212.0", "s");
        }, "Alternative constructor? Use @classmethod, so a subclass gets back its own type", "b"),

        /* ---- Topic 23: Dunder methods */
        "mutated-key-lost": diagram("Change a Hashed Object and the Set Can No Longer Find It", 296, () => {
            return panel(14, 14, 214, 222, "1. ADD", "b") + panel(253, 14, 214, 222, "2. MUTATE", "a") + panel(492, 14, 214, 222, "3. LOOK UP", "r") +
                card2(36, 58, 170, 46, "s = {v1}", "v1 = Vector(1, 2)", "b") + arr(121, 104, 121, 134, "p") +
                card2(36, 138, 170, 46, "slot for hash((1, 2))", "holds v1", "g") + mid(121, 210, "placed by its hash") +
                arr(228, 120, 249, 120, "a") +
                card(275, 58, 170, 46, "v1.x = 9", "a") + arr(360, 104, 360, 134, "a") +
                card2(275, 138, 170, 46, "same old slot", "v1 is now (9, 2)", "s") + mid(360, 210, "the set does not move it") +
                arr(467, 120, 488, 120, "a") +
                card2(514, 58, 170, 46, "v1 in s  ->  False", "searches slot for (9, 2)", "r") +
                card2(514, 138, 170, 46, "Vector(1, 2) in s", "False: eq fails on (9, 2)", "r") + mid(599, 210, "yet len(s) is still 1");
        }, "Hash and == must use values that never change while the object is in a set or dict", "r"),

        /* ---- Topic 24: Descriptors */
        "descriptor-shared-state-on-obj": diagram("One Descriptor on the Class, One Value per Instance", 296, () => {
            return panel(160, 14, 400, 82, "class Order (shared)", "p") +
                card(178, 52, 176, 32, "price = PositiveNumber()", "p", 10.2) + card(366, 52, 176, 32, "qty = PositiveNumber()", "p", 10.2) +
                card2(14, 156, 220, 50, "o.__dict__", "_price: 12.5, _qty: 4", "b") +
                card2(250, 156, 220, 50, "o2.__dict__", "_price: 3, _qty: 10", "b") +
                arr(230, 96, 130, 152, "g") + arr(360, 96, 360, 152, "g") + mid(124, 116, "__set__(o, ...)", "g") + mid(414, 130, "__set__(o2, ...)", "g") +
                card2(500, 156, 206, 50, "o.qty = -2", "__set__ raises ValueError", "r") + arr(520, 96, 590, 152, "r", "5 4") +
                mid(603, 228, "o._qty stays 4", "r") + mid(242, 228, "setattr(obj, ...) keeps the values apart");
        }, "Store values on obj, never on self: self is the one descriptor that every instance shares", "p"),

        /* ---- Topic 25: Dataclasses */
        "pick-record-type": diagram("Which Record Type? Answer Three Questions in Order", 316, () => {
            const q = (y, s) => card(40, y, 290, 40, s, "p", 11);
            const a = (y, s, sub) => card2(438, y, 266, 46, s, sub, "g");
            const yes = (y) => arr(330, y + 20, 434, y + 20, "g") + mid(382, y + 12, "yes", "g");
            const no = (y) => arr(185, y + 40, 185, y + 64, "a") + note(196, y + 56, "no", "a");
            return q(16, "Just typing a plain JSON dict?") + yes(16) + a(13, "TypedDict", "still a dict at run time") + no(16) +
                q(84, "Need tuple unpacking: x, y = pt?") + yes(84) + a(81, "typing.NamedTuple", "small immutable tuple") + no(84) +
                q(152, "Must be a dict key or never change?") + yes(152) + a(149, "@dataclass(frozen=True, slots=True)", "immutable value object") + no(152) +
                card2(40, 218, 290, 46, "@dataclass(slots=True)", "mutable model with methods", "g");
        }, "Start with @dataclass(slots=True) and add frozen=True when the value must not change", "b"),

        /* ---- Topic 26: Generators */
        "generator-pipeline-pull": diagram('list(only("ERROR", read(log))) Pulls One Line at a Time', 284, () => {
            const row = (y, n, raw, line, ok, out) => note(14, y + 21, n) + card(70, y, 140, 32, raw, "b", 10.6) + arr(210, y + 16, 240, y + 16, "a") +
                card(244, y, 130, 32, line, "p", 10.6) + arr(374, y + 16, 404, y + 16, "a") +
                card(408, y, 110, 32, ok ? "keep" : "skip", ok ? "g" : "r", 10.6) +
                (ok ? arr(518, y + 16, 548, y + 16, "g") + card(552, y, 154, 32, out, "g", 10) : mid(629, y + 21, "pull the next line", "r"));
            return mid(140, 30, "log line", "b") + mid(309, 30, "read() yields", "p") + mid(463, 30, 'only("ERROR")', "a") + mid(629, 30, "list so far", "g") +
                row(42, "pull 1", '"ERROR disk\\n"', "ERROR disk", true, "['ERROR disk']") +
                row(88, "pull 2", '"INFO ok\\n"', "INFO ok", false, "") +
                row(134, "", '"ERROR net\\n"', "ERROR net", true, "[..., 'ERROR net']") +
                mid(360, 206, "no lines left: StopIteration travels up and list() finishes");
        }, "Nothing is stored between stages, so memory stays flat however long the log is", "b"),

        /* ---- Topic 27: Decorators */
        "stacked-decorator-order": diagram("@outer Over @inner — a Call Passes Through outer First", 296, () => {
            return panel(120, 14, 480, 222, "outer wrapper", "p") + panel(210, 54, 300, 144, "inner wrapper", "a") +
                card(300, 102, 120, 48, "fn()", "g", 12) +
                arr(14, 112, 116, 112, "b") + mid(62, 103, "call f()", "b") +
                arr(120, 112, 206, 112, "b") + mid(165, 103, "1. before", "p") +
                arr(210, 112, 296, 112, "b") + mid(254, 103, "2. before", "a") +
                mid(360, 168, "3. runs", "g") +
                arr(296, 140, 214, 140, "g") + mid(254, 158, "4. after", "a") +
                arr(206, 140, 124, 140, "g") + mid(165, 158, "5. after", "p") +
                arr(116, 140, 18, 140, "g") + mid(62, 158, "result", "g") +
                mid(360, 220, "f = outer(inner(fn)): inner wraps first, so it sits inside");
        }, "Read decorators bottom-up to see the wrapping, and top-down to see the call", "b"),

        /* ---- Topic 28: Context managers */
        "contextmanager-try-finally": diagram("An Error in the with Block Is Raised at the yield Line", 304, () => {
            const side = (x, title, k, code, last, sub, lk) => panel(x, 14, 336, 230, title, k) +
                card(x + 30, 50, 276, 32, "lock.acquire()", "b") + arr(x + 168, 82, x + 168, 94, "a") +
                card(x + 30, 98, 276, 32, code, "p") + arr(x + 168, 130, x + 168, 142, "r") +
                card(x + 30, 146, 276, 32, "RuntimeError comes out of yield", "r", 11) + arr(x + 168, 178, x + 168, 194, lk) +
                card2(x + 30, 200, 276, 36, last, sub, lk);
            return side(14, "PLAIN yield", "r", "yield  (with block runs)", "lock.release() is skipped", "the lock stays held", "r") +
                side(370, "try: yield  finally:", "g", "try: yield  (with block runs)", "finally: lock.release()", "runs, then the error carries on", "g");
        }, "Always write try: yield ... finally: cleanup() inside a @contextmanager", "g"),

        /* ---- Topic 29: Functional tools */
        "map-filter-reduce-flow": diagram("map Changes Items, a Filter Drops Some, reduce Folds Into One", 286, () => {
            return note(14, 28, "map, then filter", "w") + cells(['"10"', '"20"', '"30"'], 14, 40, 52) +
                arr(170, 56, 244, 56, "p") + mid(207, 47, "map(int)", "p") +
                cells(["10", "20", "30"], 248, 40, 52, { k: "p" }) +
                arr(404, 56, 530, 56, "a") + mid(467, 47, "keep n > 15", "a") +
                cells(["20", "30"], 534, 40, 52, { k: "g" }) +
                seg(14, 100, 706, 100, "s", "4 4", 1) +
                note(14, 128, "reduce(mul, [2, 3, 4, 5])", "w") +
                card(14, 156, 70, 40, "2", "b", 12) + arr(84, 176, 160, 176, "a") + mid(122, 167, "x 3", "a") +
                card(164, 156, 90, 40, "6", "p", 12) + arr(254, 176, 340, 176, "a") + mid(297, 167, "x 4", "a") +
                card(344, 156, 90, 40, "24", "p", 12) + arr(434, 176, 520, 176, "a") + mid(477, 167, "x 5", "a") +
                card(524, 156, 90, 40, "120", "g", 12) +
                mid(360, 224, "each step feeds the running result back in with the next item");
        }, "For simple totals prefer sum() or math.prod(); use a comprehension instead of lambda", "b"),

        /* ---- Topic 30: Type hints */
        "protocol-vs-abc": diagram("FakeConn Has close() but No Base Class — Who Accepts It?", 290, () => {
            const side = (x, title, k, rule, ruleSub, res, resSub) => panel(x, 14, 336, 220, title, k) +
                card2(x + 40, 54, 256, 44, "class FakeConn", "def close(self), no parent", "b") + arr(x + 168, 98, x + 168, 116, "a") +
                card2(x + 40, 120, 256, 44, rule, ruleSub, "p") + arr(x + 168, 164, x + 168, 182, k) +
                card2(x + 40, 186, 256, 40, res, resSub, k);
            return side(14, "Closable is a Protocol", "g", "has close() -> None?", "structural: look at the shape", "accepted", "shutdown(FakeConn()) type-checks") +
                side(370, "if Closable were an ABC", "r", "inherits from Closable?", "nominal: look at the parents", "rejected", "the checker reports a type error");
        }, "Protocol suits classes you do not own; ABC when you want subclasses to opt in by name", "b"),

        /* ---- Topic 31: collections and itertools */
        "groupby-adjacent-only": diagram('groupby Starts a New Group Every Time the Key Changes', 280, () => {
            const g = (x, y, w, label, k) => card(x, y, w, 36, label, k, 11);
            return panel(14, 14, 336, 204, 'UNSORTED  ["a", "b", "a"]', "r") + panel(370, 14, 336, 204, 'SORTED  ["a", "a", "b"]', "g") +
                cells(["a", "b", "a"], 110, 56, 50, { hl: { 1: "a" } }) + cells(["a", "a", "b"], 466, 56, 50, { hl: { 2: "a" } }) +
                arr(182, 90, 182, 126, "r") + arr(538, 90, 538, 126, "g") +
                g(40, 130, 88, "a: [a]", "r") + g(138, 130, 88, "b: [b]", "a") + g(236, 130, 88, "a: [a]", "r") +
                g(428, 130, 106, "a: [a, a]", "g") + g(544, 130, 90, "b: [b]", "a") +
                mid(182, 196, '3 groups: key "a" appears twice', "r") + mid(538, 196, "2 groups, one per key", "g");
        }, "Sort by the same key before groupby, or collect into a defaultdict(list)", "b"),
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
