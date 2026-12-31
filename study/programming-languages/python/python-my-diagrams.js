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
        /* ---- python-my: basics 1-10 */
        "casting-makes-new-value": diagram("int(), str() and float() Build a New Value — the Original Stays", 270, () => {
            const rows = [["user_age", "30", "int", "str(user_age)", '"30"', "str"], ["user_height", "5.1", "float", "int(user_height)", "5", "int, .1 is cut off"],
                ["user_age", "30", "int", "float(user_age)", "30.0", "float"], ["user_session", "None", "NoneType", "bool(user_session)", "False", "bool"]];
            return mid(160, 24, "stored value (unchanged)") + mid(380, 24, "explicit conversion", "p") + mid(580, 24, "new value", "g") +
                rows.map(([n, v, t, f, r, rt], i) => {
                    const y = 36 + i * 44;
                    return note(130, y + 20, n, "w", "end") + card(140, y, 80, 32, v, "b") + note(228, y + 20, t, "", "start", 9.6) +
                        arr(282, y + 16, 300, y + 16, "p") + card(304, y, 152, 32, f, "p", 11) + arr(456, y + 16, 506, y + 16, "g") +
                        card(510, y, 72, 32, r, "g") + note(590, y + 20, rt, "g", "start", 9.6);
                }).join("");
        }, 'Python never converts on its own: "Score: " + 10 raises TypeError, so write str(10) yourself', "b"),

        "type-hint-runtime-vs-checker": diagram('greet(42) Breaks the Hint name: str — Only a Checker Complains', 268, () =>
            card2(230, 12, 260, 48, "greet(42)", "def greet(name: str) -> str", "a") +
            curve("M 228 36 C 180 36, 180 50, 180 80", "a") + curve("M 492 36 C 540 36, 540 50, 540 80", "p") +
            panel(14, 84, 338, 126, "python app.py  (RUN TIME)", "a") +
            mid(183, 134, "hint is stored, never checked") +
            card(73, 146, 220, 32, 'returns "Hello, 42!"', "a") + mid(183, 198, "no error at all", "a", 9.8) +
            panel(368, 84, 338, 126, "mypy app.py  (BEFORE RUNNING)", "p") +
            mid(537, 134, "reads the hint, compares types") +
            card(407, 146, 260, 32, "error: int is not str", "r") + mid(537, 198, "caught without executing code", "g", 9.8),
        "Hints guide tools, not the interpreter. Validate untrusted input with isinstance or Pydantic", "b"),

        "keyword-name-check": diagram("Can This Word Be a Variable Name? Python Checks Two Lists", 280, () =>
            card2(20, 30, 130, 48, "word = 1", "try it as a name", "a") + arr(150, 54, 206, 54, "a") +
            card2(210, 30, 210, 48, "in keyword.kwlist?", "35 reserved words", "p") +
            arr(420, 54, 496, 54, "r") + mid(458, 45, "yes", "r", 9.8) +
            card2(500, 30, 200, 48, "SyntaxError", "class, True, def", "r") +
            arr(315, 78, 315, 122, "a") + note(325, 104, "no", "a", "start", 9.8) +
            card2(210, 126, 210, 48, "a soft keyword?", "match, case, type, _", "p") +
            arr(420, 150, 496, 150, "b") + mid(458, 141, "yes", "b", 9.8) +
            card2(500, 126, 200, 48, "allowed", "special only in context", "b") +
            arr(315, 174, 315, 190, "g") + note(325, 186, "no", "g", "start", 9.8) +
            card(210, 194, 210, 30, "ordinary name: allowed", "g") + note(432, 213, "total, true (lowercase t)", "g"),
        "Keywords are case-sensitive: True is reserved, true is just a name that Python does not know", "b"),

        "equal-vs-identical": diagram("== Compares the Values, is Asks Whether It Is the Same Object", 268, () =>
            pill(24, 36, 80, 30, "list_a", "b", 11.4) + pill(24, 100, 80, 30, "list_c", "b", 11.4) + pill(24, 170, 80, 30, "list_b", "a", 11.4) +
            mid(232, 58, "object 1") + cells(["1", "2", "3"], 162, 68, 48) +
            arr(104, 51, 158, 76, "b") + arr(104, 115, 158, 92, "b") +
            mid(232, 160, "object 2", "a") + cells(["1", "2", "3"], 162, 170, 48, { k: "a" }) + arr(104, 185, 158, 186, "a") +
            mid(232, 218, "built separately", "", 9.8) +
            card(360, 30, 180, 34, "list_a == list_b", "p") + arr(540, 47, 576, 47, "g") + card(580, 30, 90, 34, "True", "g") +
            mid(450, 80, "same items, one by one", "", 9.8) +
            card(360, 94, 180, 34, "list_a is list_c", "p") + arr(540, 111, 576, 111, "g") + card(580, 94, 90, 34, "True", "g") +
            mid(450, 144, "both names point to object 1", "", 9.8) +
            card(360, 164, 180, 34, "list_a is list_b", "p") + arr(540, 181, 576, 181, "r") + card(580, 164, 90, 34, "False", "r") +
            mid(450, 214, "object 1 is not object 2", "", 9.8),
        "Use == for values. Keep is and is not for singletons such as None", "b"),

        "split-join-roundtrip": diagram('split Cuts a String Into a List — join Glues a List Into a String', 272, () => {
            const items = ['"laptop"', '"electronics"', '"999"'];
            return note(20, 40, "one str", "b") + card(200, 20, 320, 32, '"laptop,electronics,999"', "b") +
                arr(360, 52, 360, 90, "p") + note(374, 76, 'csv_row.split(",")  cuts at each comma', "p") +
                note(20, 114, "list of 3 str", "a") + items.map((v, i) => card(174 + i * 126, 94, 120, 32, v, "a")).join("") +
                arr(360, 126, 360, 164, "p") + note(374, 150, '" -> ".join(parts)  puts it between', "p") +
                note(20, 188, "new str", "g") + card(200, 168, 320, 32, '"laptop -> electronics -> 999"', "g") +
                mid(360, 216, "join needs str items: map(str, [10, 20]) first", "r", 9.8);
        }, "Both calls return new objects; the separator is the argument of split and the owner of join", "b"),

        "list-slice-new-list": diagram("numbers[1:3] Copies Indexes 1 and 2 Into a New List", 270, () => {
            const X = (i) => 200 + i * 66;
            return note(20, 58, "numbers", "w") + cells(["10", "20", "30", "40", "50"], 200, 38, 66, { idx: true, hl: { 1: "a", 2: "a" } }) +
                [-5, -4, -3, -2, -1].map((v, i) => mid(X(i) + 30, 86, v, "", 9.4)).join("") +
                note(540, 58, "stop 3 is left out", "r") +
                arr(X(1) + 62, 92, X(1) + 62, 128, "a") + note(X(1) + 74, 114, "part = numbers[1:3]", "a") +
                note(20, 153, "part", "w") + cells(["99", "30"], 266, 132, 66, { hl: { 0: "g", 1: "a" } }) +
                note(410, 153, "after part[0] = 99", "g") +
                mid(360, 192, "numbers still holds 20 at index 1", "g") + mid(360, 210, "numbers[-2:] → [40, 50]  ·  numbers[::-1] → reversed copy", "", 9.8);
        }, "A slice is a new shallow copy: changing its slots never changes the original list", "b"),

        "dict-bracket-vs-get": diagram('A Missing Key: user["location"] Crashes, .get() Gives a Fallback', 268, () => {
            const table = (x) => [["name", '"Sarah Connor"'], ["role", '"Engineer"'], ["level", "3"]].map(([k, v], i) =>
                card(x, 50 + i * 30, 86, 26, k, "b", 10.6) + card(x + 92, 50 + i * 30, 122, 26, v, "b", 10.6)).join("");
            return panel(14, 12, 338, 198, 'user["location"]', "r") + table(76) +
                arr(183, 138, 183, 156, "r") + card(73, 160, 220, 32, "KeyError: 'location'", "r") + mid(183, 204, "the program stops", "r", 9.8) +
                panel(368, 12, 338, 198, 'user.get("location", "Remote")', "g") + table(430) +
                arr(537, 138, 537, 156, "g") + card(427, 160, 220, 32, 'returns "Remote"', "g") + mid(537, 204, "the dict is not changed", "g", 9.8);
        }, "Use [] when the key must exist, and get(key, fallback) for optional or external data", "b"),

        "set-drops-duplicates": diagram("set(raw_roles) Keeps One Copy of Each Value", 270, () => {
            const raw = ['"admin"', '"editor"', '"admin"', '"viewer"', '"editor"'], dup = [false, false, true, false, true];
            return note(20, 36, "raw_roles: a list of 5, order kept") +
                raw.map((v, i) => card(64 + i * 120, 46, 112, 32, v, dup[i] ? "r" : "b") + (dup[i] ? mid(120 + i * 120, 94, "repeat: dropped", "r", 9.6) : "")).join("") +
                arr(360, 100, 360, 130, "p") + note(374, 120, "set(...) hashes each value", "p") +
                box(150, 134, 420, 54, "g", 12) + ['"admin"', '"viewer"', '"editor"'].map((v, i) => card(170 + i * 132, 145, 116, 32, v, "g")).join("") +
                mid(360, 208, 'unique_roles: 3 items, no fixed order  ·  "admin" in unique_roles → True');
        }, "Sets remove repeats and test membership with one hash lookup, but they do not keep your order", "b"),

        "star-unpack-middle": diagram("highest, *others, lowest — the Ends Go First, the Star Takes the Rest", 268, () => {
            const X = (i) => 190 + i * 70;
            return note(20, 40, "sorted(scores, reverse=True)", "w") +
                cells(["98", "91", "88", "85", "78"], 214, 20, 70, { hl: { 0: "g", 1: "a", 2: "a", 3: "a", 4: "p" } }) +
                arr(246, 52, 118, 116, "g") + arr(386, 52, 360, 116, "a") + arr(526, 52, 602, 116, "p") +
                card2(50, 120, 136, 48, "highest", "98", "g") + card2(260, 120, 200, 48, "others", "[91, 88, 85]  (a list)", "a") +
                card2(534, 120, 136, 48, "lowest", "78", "p") +
                mid(360, 192, "without the *, 3 names for 5 values raises ValueError", "r");
        }, "One starred name per assignment; it always gets a list, even an empty one", "b"),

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
        }, "No build step for you: each launch compiles your script, then runs it. Imports reuse .pyc", "b"),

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
                card(166, Y(0), 200, 34, "200 <= status < 300", "a") + seg(366, Y(0) + 17, 456, Y(0) + 17, "s", "4 4") + pill(456, Y(0) + 3, 150, 28, '"success"', "s") +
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
        "The first match wins. acct.x = ... stores on the object, not the class, unless x is a property", "b"),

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
        "signature-slot-binding": diagram('request("GET", "/items", 10, ...): Where Each Value Lands', 268, () => {
            const col = (i, param, value, rule, k) => {
                const x = 14 + i * 117;
                return card(x, 58, 107, 32, param, "b", 11) + arr(x + 53, 90, x + 53, 120, k) + card(x, 124, 107, 34, value, k, 9.2) + mid(x + 53, 178, rule, k, 9.6);
            };
            return pill(14, 14, 224, 28, "before /  position only", "p") + pill(248, 14, 224, 28, "either way, extras to *", "a") + pill(482, 14, 224, 28, "after *  keyword only", "g") +
                col(0, "method", "'GET'", "1st value", "p") + col(1, "url", "'/items'", "2nd value", "p") +
                col(2, "timeout=5", "10", "3rd value", "a") + col(3, "*headers", "('Accept: json',)", "extra values", "a") +
                col(4, "retries=1", "3", "by name", "g") + col(5, "**query", "{'page': 2}", "extra names", "g") +
                mid(360, 206, "/ is only a marker; *headers collects extras, so later parameters are keyword only");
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

        /* ---- Topics 32-41: regex, time, files, concurrency, tooling, testing, idioms, playbook */
        "greedy-vs-lazy-span": diagram(".* Takes All It Can — .*? Stops at the First </b>", 262, () => {
            const chars = [..."<b>one</b>·and·<b>two</b>"];
            const row = (y, colour) => chars.map((c, i) => card(60 + i * 24, y, 22, 32, c, colour(i), 11.8)).join("");
            const span = (a, b, y, label, k) => seg(60 + a * 24, y, 60 + b * 24 - 2, y, k, "", 2) + mid(60 + (a + b) * 12, y + 17, label, k);
            return note(60, 32, "<b>.*</b>   greedy", "a", "start", 11.4) + note(658, 32, "· marks a space", "", "end") +
                row(42, () => "a") + span(0, 25, 84, "one match: runs to the end, then backs up to the LAST </b>", "a") +
                note(60, 132, "<b>.*?</b>  lazy", "g", "start", 11.4) +
                row(142, (i) => i < 10 || i > 14 ? "g" : "s") +
                span(0, 10, 184, "match 1", "g") + span(10, 15, 184, "skipped", "s") + span(15, 25, 184, "match 2", "g");
        }, "A lazy quantifier grows one character at a time and stops as soon as the rest fits", "b"),

        "utc-store-local-show": diagram("One Stored UTC Instant, a Different Wall Clock in Each Zone", 270, () =>
            card2(30, 56, 210, 60, "2026-12-08 12:00+00:00", "stored: aware UTC", "b") +
            card2(470, 24, 220, 50, "17:30 IST", "Asia/Kolkata · UTC+05:30", "g") +
            card2(470, 98, 220, 50, "07:00 EST", "America/New_York · UTC-05:00", "g") +
            arr(240, 74, 466, 49, "p") + arr(240, 98, 466, 123, "p") +
            mid(355, 90, "astimezone(ZoneInfo(...))", "p") +
            card2(30, 162, 210, 46, "2026-12-08 12:00", "naive: tzinfo is None", "s") +
            arr(240, 185, 466, 185, "r") + mid(353, 176, "< or - with aware UTC", "r") +
            card(470, 166, 220, 38, "TypeError", "r"),
            "Store and calculate in aware UTC; convert to a local zone only when you show it", "b"),

        "json-vs-pickle-loads": diagram("Bytes From a Stranger: json Reads Data, pickle Can Run Code", 300, () => {
            const side = (x, title, k, a, b, c, d) => panel(x, 70, 338, 172, title, k) +
                card(x + 24, 112, 290, 34, a, "p", 10.8) + mid(x + 169, 166, b, "") +
                arr(x + 169, 172, x + 169, 188, k) + card2(x + 24, 192, 290, 40, c, d, k);
            return card(250, 16, 220, 34, "untrusted bytes", "a") +
                arr(268, 50, 183, 66, "a") + arr(452, 50, 537, 66, "a") +
                side(14, "json.loads(bytes)", "g", "parse text into values", "dict, list, str, number, bool, None", "worst case: an error", "or data you did not expect") +
                side(368, "pickle.loads(bytes)", "r", "follow the opcodes in the bytes", "an opcode can name any function", "that function is called", "the attacker's code runs on your machine");
        }, "Never unpickle data that crossed a trust boundary: use json for it", "r"),

        "gather-overlapping-waits": diagram("gather Waits for Three Fetches Side by Side: 20 ms, Not 40", 268, () => {
            const X = (ms) => 190 + ms * 12;
            const bar = (from, to, y, label, k) => box(X(from), y, X(to) - X(from) - 3, 24, k, 5) + mid((X(from) + X(to)) / 2, y + 16, label, "w");
            return [0, 10, 20, 30, 40].map((ms) => seg(X(ms), 30, X(ms), 196, "s", "3 4", 1) + mid(X(ms), 22, `${ms} ms`)).join("") +
                note(20, 54, "gather(...)", "g", "start", 11.2) +
                bar(0, 20, 38, "item 1 · 20 ms", "g") + bar(0, 10, 68, "item 2 · 10 ms", "g") + bar(0, 10, 98, "item 3 · 10 ms", "g") +
                note(X(20) + 10, 84, "done at 20 ms", "g") +
                note(20, 170, "await one by one", "a", "start", 11.2) +
                bar(0, 20, 154, "item 1", "a") + bar(20, 30, 154, "item 2", "a") + bar(30, 40, 154, "item 3", "a") +
                mid(X(40), 208, "done at 40 ms", "a");
        }, "Concurrent waits cost about the longest delay; one after another they cost the sum", "g"),

        "pick-concurrency-model": diagram("Pick the Tool by Where the Time Goes: Waiting or Computing", 290, () =>
            card(230, 14, 260, 40, "where does the time go?", "p") +
            arr(280, 54, 196, 94, "b") + mid(196, 72, "waiting on I/O", "b") +
            arr(440, 54, 595, 178, "a") + mid(586, 92, "Python computing", "a") +
            card(76, 98, 240, 40, "async libraries available?", "p") +
            arr(136, 138, 110, 178, "g") + mid(96, 160, "yes", "g") +
            arr(256, 138, 340, 178, "g") + mid(326, 160, "no", "g") +
            card2(14, 182, 190, 50, "asyncio", "thousands of connections", "g") +
            card2(234, 182, 224, 50, "ThreadPoolExecutor", "tens to hundreds of calls", "g") +
            card2(488, 182, 214, 50, "ProcessPoolExecutor", "one GIL per process", "g") +
            mid(626, 134, "pure Python,", "") + mid(626, 150, "one core is full", ""),
            "With the GIL, threads and asyncio overlap waiting; processes compute on more cores", "b"),

        "circular-import-leaf": diagram("Two Modules Importing Each Other Fail — a Leaf Module Breaks the Loop", 296, () =>
            panel(14, 12, 338, 224, "CYCLE:  import orders", "r") +
            card2(34, 58, 298, 44, "orders.py  (half built)", "1. from billing import charge", "a") +
            card2(34, 154, 298, 44, "billing.py", "2. from orders import Order", "b") +
            arr(92, 102, 92, 150, "a") + arr(274, 154, 274, 106, "r") +
            mid(183, 132, "Order not defined yet", "r") + mid(183, 221, "3. ImportError", "r", 11.4) +
            panel(368, 12, 338, 224, "FIXED:  shared class moved out", "g") +
            card2(388, 52, 298, 44, "orders.py", "imports charge and Order", "b") +
            card2(388, 112, 190, 44, "billing.py", "from models import Order", "b") +
            card2(388, 180, 298, 44, "models.py", "class Order  (imports neither)", "g") +
            arr(483, 96, 483, 108, "s") + arr(483, 156, 483, 176, "g") + arr(632, 96, 632, 176, "g"),
            "Imports should point one way: put what both need in a module that imports neither", "b"),

        "patch-where-looked-up": diagram('app.py Did "from requests import get" — So Patch app.get', 278, () => {
            const side = (x, title, k, reqSub, reqK, appSub, appK, out) => panel(x, 12, 338, 204, title, k) +
                card2(x + 20, 56, 132, 44, "requests.get", "name", "s") + arr(x + 152, 78, x + 188, 78, reqK) + card(x + 192, 60, 126, 36, reqSub, reqK, 11) +
                card2(x + 20, 122, 132, 44, "app.get", "the name app.py calls", "a") + arr(x + 152, 144, x + 188, 144, appK) + card(x + 192, 126, 126, 36, appSub, appK, 11) +
                mid(x + 169, 196, out, k, 11);
            return side(14, 'patch("requests.get")', "r", "Mock", "p", "real get", "r", "app.py still calls the network") +
                side(368, 'patch("app.get")', "g", "real get", "s", "Mock", "g", "app.py calls the fake");
        }, "from x import y makes a second name: patch the name where the code looks it up", "b"),

        "scan-in-loop-vs-set": diagram("500 Orders, 10,000 Banned IDs — a set Removes the Inner Scan", 276, () =>
            note(20, 30, "banned is a list:  if order.user in banned", "a", "start", 11.4) +
            card(20, 44, 120, 34, "1 order", "b") + arr(140, 61, 166, 61, "a") +
            cells(["id 1", "id 2", "id 3", "…", "id 10000"], 170, 45, 70, { k: "a" }) +
            mid(612, 58, "up to 10,000 checks", "a") + mid(612, 74, "× 500 = 5,000,000", "r") +
            note(20, 124, "banned = set(banned)  (built once, before the loop)", "g", "start", 11.4) +
            card(20, 140, 120, 34, "1 order", "b") + arr(140, 157, 166, 157, "a") +
            card(170, 140, 134, 34, "hash(user)", "p") + arr(304, 157, 344, 157, "a") +
            card(348, 140, 168, 34, "one bucket", "g") +
            mid(612, 154, "about 1 check", "g") + mid(612, 170, "× 500 = 500", "g") +
            mid(360, 208, "both versions still loop over all 500 orders"),
            "Measure first, then fix the algorithm: it usually beats any small code tweak", "b"),

        "pick-data-structure": diagram("Choose the Data Structure by What You Do With the Data Most", 296, () => {
            const rows = [["find a value by its key", "dict", "O(1) average"], ["ask: have I seen this?", "set", "O(1) average"],
                ["keep order, read by position", "list", "a[i] is O(1)"], ["add and remove at both ends", "deque", "O(1) at each end"],
                ["always take the smallest", "heapq", "push/pop O(log n)"]];
            return card2(16, 100, 150, 56, "your data", "what happens most?", "p") +
                rows.map(([need, name, cost], i) => {
                    const y = 16 + i * 46;
                    return arr(166, 128, 212, y + 18, "s") + card(216, y, 240, 36, need, "b", 11) +
                        arr(456, y + 18, 486, y + 18, "g") + card(490, y, 90, 36, name, "g") + note(594, y + 22, cost);
                }).join("");
        }, "Pick the structure before writing the code: it decides how fast the code can be", "b"),
        /* ---- python-my: topics 11-20 */
        "sort-vs-sorted": diagram("sort() Changes Your List — sorted() Leaves It and Returns a New One", 270, () => {
            const before = [45, 12, 89], after = [12, 45, 89];
            return panel(14, 12, 338, 200, "x = scores.sort()", "a") + panel(368, 12, 338, 200, "x = sorted(scores)", "g") +
                note(34, 76, "scores before", "") + cells(before, 150, 56, 58, { k: "b" }) +
                arr(234, 92, 234, 126, "a") + mid(280, 114, "same list", "a") +
                note(34, 150, "scores after") + cells(after, 150, 130, 58, { k: "a" }) +
                note(34, 192, "x = None", "r") + note(150, 192, "← nothing comes back", "r") +
                note(388, 76, "scores") + cells(before, 504, 56, 58, { k: "b" }) +
                arr(588, 92, 588, 126, "g") + mid(636, 114, "new list", "g") +
                note(388, 150, "x") + cells(after, 504, 130, 58, { k: "g" }) +
                note(388, 192, "scores is still [45, 12, 89]", "g");
        }, "Never write x = my_list.sort(). Tuples, sets, strings and dicts need sorted()", "b"),

        "args-kwargs-pack": diagram('fn(1, 2, 3, 4, mode="fast") — Extras Are Packed Into args and kwargs', 280, () => {
            const col = (x, value, param, got, k) => card(x, 58, 108, 32, value, k, 11) + arr(x + 54, 90, x + 54, 126, k) +
                card2(x, 130, 108, 50, param, got, k);
            return mid(360, 28, "def fn(x, y=10, *args, flag=True, **kwargs):", "w", 11.4) +
                col(20, "1", "x", "1", "b") + col(137, "2", "y", "2 (not 10)", "b") +
                col(254, "3, 4", "*args", "(3, 4)", "a") + col(371, "not passed", "flag", "True", "s") +
                col(488, 'mode="fast"', "**kwargs", "{'mode': 'fast'}", "g") +
                mid(74, 204, "by position", "b") + mid(191, 204, "by position", "b") + mid(308, 204, "spare values: tuple", "a") +
                mid(425, 204, "keeps default") + mid(542, 204, "unknown names: dict", "g") +
                note(608, 78, "in the call") + note(608, 158, "inside fn");
        }, "Calling with fn(*items, **opts) does the reverse: it spreads them back into arguments", "b"),

        "copier-mro-chain": diagram("Copier's super() Calls Follow One Line — Device Runs Only Once", 308, () => {
            const chain = [["Copier", "takes is_color", "a"], ["Scanner", "takes resolution_dpi", "b"], ["Printer", "takes print_speed_ppm", "b"], ["Device", "takes device_id", "g"], ["object", "nothing left", "s"]];
            return panel(14, 12, 290, 236, "THE CLASS DIAMOND", "p") +
                card(107, 54, 104, 32, "Device", "g") + card(34, 122, 104, 32, "Scanner", "b") + card(180, 122, 104, 32, "Printer", "b") + card(107, 190, 104, 32, "Copier", "a") +
                arr(86, 122, 132, 90, "s") + arr(232, 122, 186, 90, "s") + arr(132, 190, 86, 158, "s") + arr(186, 190, 232, 158, "s") +
                mid(159, 240, "arrows point to the parent") +
                mid(450, 24, "Copier.__mro__", "w") +
                chain.map(([n, sub, k], i) => {
                    const y = 34 + i * 45;
                    return card(384, y, 132, 30, n, k) + note(530, y + 19, sub, k === "s" ? "" : k) +
                        (i < 4 ? arr(450, y + 30, 450, y + 41, "a") : "");
                }).join("") +
                note(330, 99, "super()", "a") + note(330, 114, "goes to", "a") + note(330, 129, "the next", "a");
        }, "super() means the next class in this list, so Scanner calls Printer, not Device", "b"),

        "main-guard-two-ways": diagram('One File, Two Uses: __name__ Decides Whether run_app() Runs', 270, () => {
            const half = (x, k, title, value, test, out, sub) => panel(x, 12, 338, 200, title, k) +
                card(x + 69, 54, 200, 32, value, k) + arr(x + 169, 86, x + 169, 108, k) +
                card(x + 49, 112, 240, 32, test, "p", 10.6) + arr(x + 169, 144, x + 169, 166, k) +
                card2(x + 69, 170, 200, 36, out, sub, k);
            return half(14, "g", "python app.py  (RUN IT)", '__name__ = "__main__"', '__name__ == "__main__" → True', "run_app() runs", "acts as a script") +
                half(368, "s", "import app  (REUSE IT)", '__name__ = "app"', '__name__ == "__main__" → False', "run_app() is skipped", "only defines names");
        }, "Keep code that does things behind the guard, so importing a module stays quiet", "b"),

        "env-to-settings": diagram("Settings Arrive as Strings — the Shell Beats .env, Then You Convert", 286, () =>
            mid(93, 24, "where it is set") + mid(355, 24, "os.environ (all str)", "p") + mid(625, 24, "your settings", "g") +
            card2(14, 36, 158, 50, "shell", "MODEL_NAME=gpt-5.4", "a") +
            card2(14, 110, 158, 50, ".env file", "MODEL_NAME=…-mini", "s") +
            card2(14, 166, 158, 50, ".env file", "MAX_RETRIES=5", "b") +
            panel(262, 34, 186, 184, "load_dotenv()", "p") +
            card(274, 74, 162, 30, "'gpt-5.4'", "a") + card(274, 130, 162, 30, "'5'", "b") + card(274, 178, 162, 30, "TEMPERATURE unset", "s", 10.4) +
            arr(172, 66, 270, 86, "a") + arr(172, 186, 270, 148, "b") +
            seg(172, 135, 226, 135, "r", "4 4") + mid(217, 126, "ignored", "r") +
            arr(436, 89, 540, 89, "g") + mid(488, 80, "getenv", "") +
            arr(436, 145, 540, 145, "g") + mid(488, 136, "int()", "p") +
            arr(436, 193, 540, 193, "g") + mid(488, 184, 'float("0.2")', "p") +
            card(544, 74, 162, 30, "model 'gpt-5.4'", "g") + card(544, 130, 162, 30, "max_retries 5", "g") + card(544, 178, 162, 30, "temperature 0.2", "g"),
        "Read and convert once at startup; a required value that is missing should stop the program", "b"),

        "log-level-two-handlers": diagram("The Logger Level Drops Records First, Then Each Handler Filters Again", 270, () => {
            const rows = [["debug()", "s"], ["info()", "b"], ["error()", "r"]];
            return mid(70, 26, "log call") + mid(262, 26, "logger level: INFO", "p") + mid(451, 26, "console handler") + mid(625, 26, "app.log: WARNING+") +
                rows.map(([n, k], i) => {
                    const y = 40 + i * 56, pass = i > 0, file = i === 2;
                    return card(20, y, 100, 36, n, k) + arr(120, y + 18, 186, y + 18, pass ? k : "s") +
                        card(190, y, 144, 36, pass ? "passes" : "dropped", pass ? "p" : "s") +
                        (pass ? arr(334, y + 18, 382, y + 18, k) + card(386, y, 130, 36, "printed", "g") +
                            arr(516, y + 18, 556, y + 18, file ? k : "s", file ? "" : "4 4") + card(560, y, 130, 36, file ? "written" : "skipped", file ? "g" : "s")
                            : mid(451, y + 22, "never gets here") + mid(625, y + 22, "never gets here"));
                }).join("") + mid(360, 210, "rag.retriever has no handler of its own: the record travels up to the root's handlers");
        }, "Set the level on the logger to silence noise; set it on a handler to limit one destination", "b"),

        "deque-maxlen-window": diagram("deque(maxlen=3): a Fourth Message Pushes the Oldest Out", 288, () => {
            const rows = [['append("hi")', ["hi"]], ['append("what is RAG?")', ["hi", "what is RAG?"]], ['append("show code")', ["hi", "what is RAG?", "show code"]],
                ['append("thanks")', ["what is RAG?", "show code", "thanks"]]];
            return mid(324, 26, "oldest") + mid(584, 26, "newest") +
                rows.map(([call, items], i) => {
                    const y = 36 + i * 48;
                    return note(20, y + 21, call, "a") + [0, 1, 2].map((j) => card(262 + j * 130, y, 124, 34, items[j] || "empty",
                        items[j] === undefined ? "s" : (j === items.length - 1 ? "a" : "b"), 10.8)).join("") +
                        (i === 3 ? arr(258, y + 17, 232, y + 17, "r") + card(148, y, 80, 34, "'hi'", "r") + mid(188, y - 7, "dropped", "r") : "");
                }).join("") + mid(360, 232, "no error and no if statement: the buffer trims itself");
        }, 'Use it for "last N" data: chat memory, recent log lines, rolling averages', "b"),

        /* ---- python-my: topics 21-28 */
        "sequence-abc-free-methods": diagram("Write 2 Methods in Batches — Sequence Gives You the Rest", 282, () => {
            const free = [["for b in batches", "__iter__"], ['["c", "d"] in batches', "__contains__"], ["reversed(batches)", "__reversed__"], ["batches.index(['e'])", "index(), count()"]];
            return panel(14, 14, 250, 216, "YOU WRITE", "a") +
                card2(34, 66, 210, 50, "__getitem__", "return batch number i", "a") + card2(34, 142, 210, 50, "__len__", "5 items, size 2: 3", "a") +
                arr(264, 122, 300, 122, "p") + mid(283, 108, "inherit", "p", 9.4) + card(304, 100, 92, 44, "Sequence", "p") +
                mid(569, 24, "YOU GET FOR FREE", "g") +
                free.map(([use, m], i) => {
                    const y = 34 + i * 50;
                    return arr(396, 122, 434, y + 21, "g") + card2(438, y, 264, 42, use, m, "g");
                }).join("");
        }, "Forget a required method and Broken() raises TypeError as soon as you create it", "g"),

        "generic-t-per-call": diagram("The Same T Links Input to Output, Filled In Afresh at Each Call", 262, () => {
            const row = (y, call, t, out) => card(14, y, 224, 40, call, "b", 11) + arr(238, y + 20, 270, y + 20, "p") +
                card(274, y, 130, 40, t, "p") + arr(404, y + 20, 436, y + 20, "g") + card(440, y, 176, 40, out, "g", 11) + note(628, y + 24, "or None");
            return mid(360, 26, "def first[T](items: Sequence[T], default: T | None = None) -> T | None", "w", 11.4) +
                mid(126, 58, "the call", "b") + mid(339, 58, "the checker solves", "p") + mid(528, 58, "result type", "g") +
                row(68, 'first(["ada", "linus"])', "T = str", "str") +
                row(118, "first((0.9, 0.7))", "T = float", "float") +
                mid(360, 190, "with -> Any instead, both results would lose their type", "r");
        }, "Only the type checker reads T. At runtime Python does not enforce it", "b"),

        "generator-pause-resume": diagram("countdown(3) Runs Only When next() Asks, Then Pauses at yield", 318, () => {
            const step = (y, call, body, back, k) => card(40, y, 190, 34, call, "b", 11) + arr(230, y + 10, 436, y + 10, "a") +
                card(440, y, 240, 34, body, "a", 10.8) + arr(436, y + 26, 234, y + 26, k) + mid(335, y + 39, back, k);
            return mid(135, 24, "caller", "b") + mid(560, 24, "generator body", "a") +
                step(36, "gen = countdown(3)", "nothing runs yet", "a generator object", "s") +
                step(90, "next(gen)", "run to yield n, with n = 3", "3, then pause", "g") +
                step(144, "next(gen)", "resume: n = 2, yield", "2, then pause", "g") +
                step(198, "list(gen)", "n = 1: yield, then n = 0 ends", "[1], StopIteration ends it", "g");
        }, "n survives each pause. A second list(gen) gives [] because the generator is used up", "b"),

        "decorator-rebinds-name": diagram("@log_calls Points the Name add at wrapper, Which Keeps the Original", 290, () =>
            note(14, 30, "BEFORE decorating", "") + pill(14, 42, 90, 34, "add", "b", 12) + arr(104, 59, 186, 59, "b") + card(190, 42, 200, 34, "original add(a, b)", "b") +
            mid(560, 63, "add = log_calls(add)", "p", 12) +
            note(14, 108, "AFTER decorating", "") + pill(14, 140, 90, 34, "add", "a", 12) + arr(104, 157, 186, 157, "a") +
            panel(190, 98, 516, 132, "wrapper(*args, **kwargs)", "a") +
            card(206, 140, 134, 34, "print -> add(2, 3)", "p", 10.2) + arr(340, 157, 362, 157, "a") +
            card(366, 140, 160, 34, "fn: original add", "g", 11) + arr(526, 157, 548, 157, "g") +
            card(552, 140, 138, 34, "print returned 5", "p", 10.2) +
            mid(448, 208, "@functools.wraps(fn) keeps __name__ = 'add' and the docstring", "g"),
        "The call add(2, 3) enters wrapper first; wrapper calls the original and returns 5", "b"),

        "search-match-fullmatch": diagram("search, match and fullmatch Differ in Where [A-Z]{1,5} May Sit", 268, () => {
            const rows = [["re.search", "anywhere", ["MSFT", "g"], ["MSFT", "g"]], ["re.match", "at the start only", ["None", "r"], ["MSFT", "g"]], ["re.fullmatch", "the whole string", ["None", "r"], ["None", "r"]]];
            return mid(120, 30, "function: where it may match", "p") + mid(365, 30, 'text "id MSFT123"', "b") + mid(590, 30, 'text "MSFT123"', "b") +
                rows.map(([fn, where, a, b], i) => {
                    const y = 42 + i * 58;
                    return card2(20, y, 200, 46, fn, where, "p") + arr(220, y + 23, 260, y + 23, "s") +
                        card(264, y + 6, 202, 34, a[0] === "None" ? "None" : 'finds "MSFT"', a[1]) +
                        card(489, y + 6, 202, 34, b[0] === "None" ? "None" : 'finds "MSFT"', b[1]);
                }).join("");
        }, "To validate input use fullmatch: it rejects any extra text before or after", "b"),

        "three-fetches-one-thread": diagram("gather Overlaps Three Waits on One Thread: About 50 ms, Not 90", 290, () => {
            const X = (ms) => 190 + ms * 9;
            const bar = (y, name, ms) => note(20, y + 17, name, "b") + box(X(0), y, X(ms) - X(0), 26, "a", 5) + mid((X(0) + X(ms)) / 2, y + 17, `sleep ${ms} ms`, "w", 10) +
                note(X(ms) + 8, y + 17, "done", "g");
            return [0, 10, 30, 50].map((ms) => seg(X(ms), 30, X(ms), 176, "s", "3 4", 1) + mid(X(ms), 22, `${ms} ms`)).join("") +
                bar(42, "auth-service", 50) + bar(86, "billing-service", 30) + bar(130, "analytics-service", 10) +
                mid(360, 200, "each await hands the thread back to the event loop, so the next coroutine can start", "p") +
                mid(360, 224, "gather returns auth, billing, analytics: the order passed, not the order finished", "g");
        }, "Waits overlap, so the total is about the longest one. time.sleep() would block them all", "g"),

        /* ---- python: closing topics (case study and mental models) */
        "case-import-pipeline": diagram("Each Batch Is All or Nothing, So a Rerun Only Adds What Is Missing", 312, () => {
            const lines = [["A1 north 1200", "b"], ["A2 south 800", "b"], ["oops", "r"], ["A3 north 500", "b"], ["A4 south 950", "b"]];
            return mid(105, 24, "the file, line by line") + mid(335, 24, "batches of 2", "p") + mid(575, 24, "database (on disk)", "g") +
                lines.map(([s, k], i) => card(20, 36 + i * 40, 170, 30, s, k, 11)).join("") +
                arr(190, 51, 246, 62, "g") + arr(190, 91, 246, 80, "g") + arr(190, 131, 246, 131, "r") +
                arr(190, 171, 246, 182, "a") + arr(190, 211, 246, 200, "a") +
                card2(250, 46, 170, 50, "batch 1", "commit", "g") + card(250, 116, 170, 30, "rejects: line 3", "r", 11) +
                card2(250, 166, 170, 50, "batch 2", "crash before commit", "a") +
                arr(420, 71, 456, 71, "g") + seg(420, 191, 456, 191, "r", "4 4") + mid(438, 184, "lost", "r") +
                panel(460, 36, 240, 94, "after the crash", "a") + mid(580, 90, "A1  A2", "w", 12) + mid(580, 114, "batch 2 left no trace", "a") +
                panel(460, 146, 240, 94, "after the second run", "g") + mid(580, 200, "A1  A2  A3  A4", "w", 12) + mid(580, 224, "A1, A2 skipped, A3, A4 added", "g");
        }, "order_id is the primary key, so stored orders are skipped on the next run", "g"),

        "mm-names-arrows": diagram("b = a Adds a Second Arrow to One List; a.copy() Makes a New List", 270, () => {
            return panel(14, 14, 340, 200, "b = a ; b.append(3)", "r") + panel(366, 14, 340, 200, "c = a.copy() ; c.append(3)", "g") +
                pill(34, 70, 50, 32, "a", "b", 12) + pill(34, 140, 50, 32, "b", "b", 12) +
                card(190, 104, 140, 36, "[1, 2, 3]", "r", 12) + arr(84, 86, 186, 114, "r") + arr(84, 156, 186, 130, "r") +
                mid(184, 196, "a changed too", "r") +
                pill(386, 70, 50, 32, "a", "b", 12) + pill(386, 140, 50, 32, "c", "b", 12) +
                card(542, 68, 140, 36, "[1, 2]", "b", 12) + card(542, 138, 140, 36, "[1, 2, 3]", "g", 12) +
                arr(436, 86, 538, 86, "b") + arr(436, 156, 538, 156, "g") + mid(536, 196, "a stays as it was", "g");
        }, "Count the arrows into a box: two arrows mean one change is seen through both names", "b"),

        "mm-text-boundary": diagram("Text Is str Inside the Program and bytes Only at the Edges", 240, () => {
            return panel(228, 24, 264, 150, "inside: str only", "g") +
                card2(264, 78, 192, 50, "'caf\u00e9'", "len 4 (characters)", "g") +
                card2(14, 78, 160, 50, "b'caf\\xc3\\xa9'", "len 5 (bytes)", "b") + card2(546, 78, 160, 50, "b'caf\\xc3\\xa9'", "len 5 (bytes)", "b") +
                arr(174, 103, 260, 103, "p") + arr(456, 103, 542, 103, "p") +
                mid(202, 66, "decode", "p") + mid(518, 66, "encode", "p") +
                mid(94, 150, "file, socket", "b") + mid(626, 150, "file, socket", "b");
        }, "Decode once on the way in, encode once on the way out, and name the encoding: utf-8", "b"),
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
