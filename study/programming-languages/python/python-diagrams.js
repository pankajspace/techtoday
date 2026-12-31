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

    /* ---- course helpers: shapes a Python course draws many times */
    const fail = (message) => {
        throw new Error(message);
    };
    const STAGE = "#080a0d"; /* the colour behind the drawing */
    const wide = (s, size) => [...String(s)].length * size * 0.602;
    /* Text on a patch of the stage colour, for a label that sits on a line */
    const tag = (x, y, s, k = "", size = 10.4) => {
        const w = wide(s, size) + 10;
        return `<rect x="${(x - w / 2).toFixed(1)}" y="${y - 11}" width="${w.toFixed(1)}" height="15" fill="${STAGE}"/>` + mid(x, y, s, k, size);
    };
    /* Names pointing at objects. names: [[name, object id or null, colour]], objects: [[id, value, note, colour]].
       Height: rows * step */
    const refs = (names, objects, x, y, W, { nameW = 96, objW = 210, step = 50 } = {}) => {
        const rows = Math.max(names.length, objects.length);
        const ny = (i) => y + i * step + ((rows - names.length) * step) / 2;
        const oy = (i) => y + i * step + ((rows - objects.length) * step) / 2;
        const ox = x + W - objW;
        const at = Object.fromEntries(objects.map(([id], i) => [id, i]));
        return names.map(([name, id, k = "b"], i) => card(x, ny(i), nameW, 34, name, k) +
            (id === null ? "" : at[id] === undefined ? fail(`refs: no object "${id}"`) : arr(x + nameW + 4, ny(i) + 17, ox - 5, oy(at[id]) + 17, k))).join("") +
            objects.map(([, value, sub = "", k = "g"], i) => (sub ? card2(ox, oy(i), objW, 38, value, sub, k) : card(ox, oy(i), objW, 34, value, k))).join("");
    };
    /* Message lanes, time runs down. actors: [[label, colour], …] numbered from 0.
       rows: [from, to, text, colour, dash] or ["at", actor, text, colour]. Height: 46 + rows * step */
    const lanes = (actors, rows, { x = 90, X = 630, y = 12, step = 32, w = 140 } = {}) => {
        const at = (i) => (actors[i] ? x + ((X - x) * i) / Math.max(1, actors.length - 1) : fail(`lanes: no actor ${i}`));
        let s = actors.map(([label, k = "b"], i) => seg(at(i), y + 34, at(i), y + 46 + rows.length * step, "s", "3 5") + card(at(i) - w / 2, y, w, 32, label, k)).join("");
        rows.forEach((row, r) => {
            const ry = y + 64 + r * step;
            if (row[0] === "at") {
                const [, who, text, k = "p"] = row, bw = wide(text, 10.6) + 18;
                s += `<rect x="${at(who) - bw / 2}" y="${ry - 15}" width="${bw}" height="24" rx="7" fill="${STAGE}"/>` + pill(at(who) - bw / 2, ry - 15, bw, 24, text, k);
                return;
            }
            const [from, to, text, k = "b", dash = ""] = row, dir = at(to) > at(from) ? 1 : -1;
            s += arr(at(from) + 3 * dir, ry, at(to) - 5 * dir, ry, k, dash) + tag((at(from) + at(to)) / 2, ry - 6, text, k);
        });
        return s;
    };
    /* Horizontal bars to scale. rows: [label, number, colour, text at the end]. Height: rows * step */
    const bars = (rows, x, y, W, { labelW = 130, step = 34, h = 22, max = Math.max(...rows.map((r) => r[1])), endW = 110 } = {}) =>
        rows.map(([label, value, k = "b", text = value], i) => {
            const len = Math.max(2, ((W - labelW - endW) * value) / max), by = y + i * step;
            return note(x + labelW - 10, by + h / 2 + 4, label, "w", "end", 11) + box(x + labelW, by, +len.toFixed(1), h, k, 4) + note(x + labelW + len + 8, by + h / 2 + 4, text, k, "start", 11);
        }).join("");

    /* ==== Diagrams, topic by topic */
    const DIAGRAMS = {};

    /* Topic 1: How Python Runs Your Code */
    Object.assign(DIAGRAMS, {
"t01-pipeline": diagram("Python Compiles the Whole File, Then Runs It", 250, () => {
    let s = card2(14, 58, 130, 46, "spendbook.py", "source text", "b");
    s += arr(144, 81, 184, 81, "a");
    s += card2(188, 58, 120, 46, "compiler", "reads all of it", "p");
    s += arr(308, 81, 348, 81, "a");
    s += card2(352, 58, 120, 46, "bytecode", "small steps", "p");
    s += arr(472, 81, 512, 81, "a");
    s += card2(516, 58, 92, 46, "VM", "runs them", "a");
    s += arr(608, 81, 640, 81, "g");
    s += card(644, 65, 62, 32, "output", "g");
    s += mid(378, 40, "both steps happen inside CPython", "", 10.4);
    s += arr(248, 104, 248, 140, "r", "5 4");
    s += card2(166, 144, 164, 46, "SyntaxError", "nothing runs", "r");
    s += note(352, 162, "a grammar fault anywhere in the file", "r");
    s += note(352, 180, "stops here, even if it is on the last line");
    return s;
}, "Compile first, run second: a file with a grammar fault never starts", "a"),
"t01-four-ways": diagram("Four Ways In, One Interpreter", 278, () => {
    const rows = [["python3", "type at >>>", "b"], ["python3 spendbook.py", "a file", "g"], ["python3 -m calendar", "a module by name", "p"], ["python3 -c \"...\"", "text on the line", "a"]];
    let s = "";
    rows.forEach(([cmd, what, k], i) => {
        const y = 40 + i * 46;
        s += card(16, y, 190, 34, cmd, k);
        s += note(218, y + 21, what);
        s += arr(336, y + 17, 448, 108 + i * 2 + 1, k);
    });
    s += card2(452, 82, 116, 58, "CPython", "compile, run", "a");
    s += arr(568, 111, 604, 111, "g");
    s += card(608, 94, 96, 34, "result", "g");
    s += mid(510, 170, "the same language and");
    s += mid(510, 186, "the same rules each time");
    return s;
}, "Pick the way in by the job; what Python does with the code is the same", "g"),
"t01-blocks": diagram("Indentation Says What Belongs Where", 250, () => {
    let s = panel(14, 14, 420, 178, "spendbook.py", "b");
    const line = (y, t, x = 34) => note(x, y, t, "w", "start", 12);
    s += line(66, "total = 0");
    s += line(90, "for price in (3.20, 3.20):");
    s += box(52, 100, 350, 50, "a");
    s += line(120, "total = total + price", 70);
    s += line(140, "print(\"added\", price)", 70);
    s += line(176, "print(\"total\", total)");
    s += arr(468, 125, 408, 125, "a");
    s += note(476, 122, "indented block", "a");
    s += note(476, 140, "runs twice", "a");
    s += arr(468, 172, 408, 172, "g");
    s += note(476, 176, "not indented: runs once", "g");
    s += note(476, 90, "the colon opens a block");
    return s;
}, "Four spaces per level: the indentation is the block, not decoration", "b"),
"t01-releases": diagram("A Python Version Lives About Five Years", 290, () => {
    const x = (year) => 100 + (year - 2022) * 62;
    let s = "";
    for (let y = 2022; y <= 2031; y++) {
        for (let g = 0; g < 5; g++) s += seg(x(y), 75 + g * 31, x(y), 82 + g * 31, "s", "", 1);
        s += mid(x(y), 38, String(y));
    }
    const rows = [["3.11", 2022.8, 2024.3], ["3.12", 2023.75, 2025.3], ["3.13", 2024.75, 2026.75], ["3.14", 2025.75, 2027.75], ["3.15", 2026.77, 2028.77]];
    rows.forEach(([v, a, b], i) => {
        const y = 52 + i * 31;
        s += note(16, y + 15, "Python " + v, v === "3.15" ? "a" : "w", "start", 11);
        s += pill(x(a), y, x(b) - x(a), 22, "bugfix", "g", 10);
        s += pill(x(b) + 2, y, x(a + 5) - x(b) - 2, 22, "security only", "a", 10);
    });
    for (let g = -1; g < 5; g++) s += seg(x(2027), 75 + g * 31, x(2027), 82 + g * 31, "r", "", 3);
    s += mid(x(2027), 228, "end of 2026", "r");
    return s;
}, "A new version each October; each gets bugfixes first, then security fixes", "g"),
    });

    /* Topic 2: Names, Objects and Assignment */
    Object.assign(DIAGRAMS, {
"t02-object-parts": diagram("Every Object Has an Identity, a Type and a Value", 270, () => {
    let s = card(40, 100, 110, 34, "price", "b") + mid(95, 154, "a name") + arr(154, 117, 238, 117, "a") + tag(196, 108, "refers to", "a");
    s += panel(244, 14, 440, 196, "one object", "g");
    const rows = [["identity", "id(price)", "never changes", "p"], ["type", "float", "fixed", "p"], ["value", "3.2", "fixed: floats are immutable", "p"]];
    rows.forEach(([label, v, why, k], i) => {
        const y = 58 + i * 48;
        s += note(262, y + 21, label, "w") + card(340, y, 100, 34, v, k) + note(456, y + 21, why);
    });
    return s;
}, "Mutable objects may change their value. Identity and type stay put.", "g"),

"t02-bind-not-box": diagram("Assignment Adds a Label, It Does Not Copy", 260, () => {
    let s = panel(14, 12, 326, 190, "NOT THIS: two boxes", "r");
    s += note(30, 66, "amounts", "w") + card(120, 50, 200, 30, "[950.0, 42.5]", "r");
    s += note(30, 126, "backup", "w") + card(120, 110, 200, 30, "[950.0, 42.5]", "r");
    s += note(30, 180, "no second list is ever made", "r");
    s += panel(356, 12, 350, 190, "THIS: two labels, one list", "g");
    s += card(372, 56, 90, 32, "amounts", "b") + card(372, 116, 90, 32, "backup", "a");
    s += card2(540, 82, 150, 42, "[950.0, 42.5]", "one list", "g");
    s += arr(466, 72, 535, 95, "b") + arr(466, 132, 535, 111, "a");
    s += note(372, 180, "backup = amounts", "a");
    return s;
}, "b = a gives the same object a second name. Ask for a copy if you need one.", "a"),

"t02-equal-vs-same": diagram("Equal Values Do Not Mean One Object", 270, () => {
    let s = card(60, 26, 100, 32, "first", "b") + card(60, 80, 100, 32, "third", "b") + card(60, 160, 100, 32, "second", "a");
    s += card2(260, 48, 180, 42, "[42.5, 64.9]", "list 1", "g") + card2(260, 155, 180, 42, "[42.5, 64.9]", "list 2", "g");
    s += arr(164, 42, 255, 62, "b") + arr(164, 96, 255, 76, "b") + arr(164, 176, 255, 176, "a");
    s += note(480, 54, "first is third → True", "g") + note(480, 72, "same object");
    s += note(480, 124, "first == second → True", "g") + note(480, 142, "same value");
    s += note(480, 180, "first is second → False", "r") + note(480, 198, "two objects");
    return s;
}, "== compares values. is compares identity: are both sides one object?", "b"),

"t02-plus-equals": diagram("+= Changes a List but Replaces a Number", 270, () => {
    let s = panel(14, 12, 340, 200, "list: items += ['coffee']", "g");
    s += card(30, 64, 80, 32, "items", "b") + card(30, 126, 80, 32, "also", "b");
    s += card2(180, 90, 160, 44, "['rent','coffee']", "same list, grown", "g");
    s += arr(114, 80, 175, 104, "b") + arr(114, 142, 175, 120, "b");
    s += note(30, 196, "both names see the change", "g");
    s += panel(366, 12, 340, 200, "int: n += 1", "a");
    s += card(382, 64, 80, 32, "n", "a") + card(382, 134, 80, 32, "old", "b");
    s += card2(556, 58, 130, 44, "6", "new object", "a") + card2(556, 128, 130, 44, "5", "unchanged", "s");
    s += arr(466, 80, 551, 80, "a") + arr(466, 150, 551, 150, "b");
    s += note(382, 196, "only n moves", "a");
    return s;
}, "In place if the object can change; otherwise a new object and a new binding.", "g"),

"t02-swap": diagram("A Swap Reads Both Objects Before Moving a Label", 270, () => {
    let s = "";
    const col = (x, title, na, nb) => {
        let out = panel(x, 12, 218, 200, title, "b");
        out += card(x + 14, 62, 50, 32, "a", "b") + card(x + 14, 138, 50, 32, "b", "a");
        out += card(x + 140, 62, 62, 32, "2.8", "g") + card(x + 140, 138, 62, 32, "3.2", "g");
        out += arr(x + 68, 78, x + 135, na, "b") + arr(x + 68, 154, x + 135, nb, "a");
        return out;
    };
    s += col(14, "1. before", 78, 154);
    s += panel(251, 12, 218, 200, "2. right side: b, a", "p");
    s += note(267, 66, "objects picked up, in order", "");
    s += card(267, 82, 90, 34, "3.2", "p") + card(365, 82, 90, 34, "2.8", "p");
    s += mid(312, 134, "goes to a", "p") + mid(410, 134, "goes to b", "p");
    s += note(267, 178, "no name has moved yet", "a");
    s += col(488, "3. bind a, then b", 150, 82);
    return s;
}, "a, b = b, a: evaluate the whole right side first, then bind left to right.", "p"),
    });

    /* Topic 3: Numbers and Arithmetic */
    Object.assign(DIAGRAMS, {
"t03-floor": diagram("Floor Division Always Steps to the Left", 262, () => {
    const X = (v) => 90 + (v + 5) * 180;
    let s = seg(50, 130, 670, 130, "s", "", 2);
    [-5, -4, -3, -2].forEach((v) => {
        s += seg(X(v), 122, X(v), 138, "s", "", 2) + mid(X(v), 156, String(v), "w", 12);
    });
    s += card(X(-3.4) - 62, 26, 124, 30, "-17 / 5 = -3.4", "b") + arr(X(-3.4), 58, X(-3.4), 124, "b");
    s += curve(`M${X(-3.4) - 6} 118 Q${X(-3.7)} 76 ${X(-4) + 4} 118`, "a");
    s += card(40, 26, 170, 30, "-17 // 5 = -4", "a") + mid(125, 72, "rounds down", "a");
    s += curve(`M${X(-3.4) + 6} 118 Q${X(-3.2)} 76 ${X(-3) - 4} 118`, "r");
    s += card(510, 26, 170, 30, "int(-17 / 5) = -3", "r") + mid(595, 72, "cuts off decimals", "r");
    s += card(230, 172, 260, 30, "-17 % 5 = 3, never negative here", "g", 11);
    return s;
}, "Check: (-4) * 5 + 3 = -17. The quotient and remainder always fit together", "g"),

"t03-round-even": diagram("A Tie Goes to the Even Neighbour", 236, () => {
    const X = (v) => 60 + v * 150;
    let s = seg(40, 112, 680, 112, "s", "", 2);
    [0, 1, 2, 3, 4].forEach((v) => {
        s += seg(X(v), 104, X(v), 120, "s", "", 2);
        s += v % 2 === 0 ? card(X(v) - 24, 134, 48, 30, String(v), "g", 12) : card(X(v) - 24, 134, 48, 30, String(v), "s", 12);
    });
    [[0.5, 0], [1.5, 2], [2.5, 2], [3.5, 4]].forEach(([from, to]) => {
        s += pill(X(from) - 28, 30, 56, 26, String(from), "a", 11.5);
        const end = X(to) + (to > from ? -5 : 5);
        s += curve(`M${X(from)} 60 Q${X(from)} 94 ${end} 101`, "a");
    });
    return s;
}, "round(2.5) is 2 and round(3.5) is 4: green (even) numbers win every tie", "g"),

"t03-to-int": diagram("Four Ways to Make a Float Whole", 260, () => {
    let s = note(128, 30, "rule", "", "start") + mid(470, 30, "x = 3.7", "w", 12) + mid(610, 30, "x = -3.7", "w", 12);
    [
        ["int(x)", "toward zero", "3", "-3", "b"],
        ["math.floor(x)", "down", "3", "-4", "p"],
        ["math.ceil(x)", "up", "4", "-3", "a"],
        ["round(x)", "nearest, ties to even", "4", "-4", "g"],
    ].forEach(([fn, rule, a, b, k], i) => {
        const y = 40 + i * 41;
        s += card(14, y, 104, 32, fn, k) + note(128, y + 21, rule, k);
        s += card(420, y, 100, 32, a, k, 13) + card(560, y, 100, 32, b, k, 13);
    });
    return s;
}, "int() is not floor(): they differ for negative numbers", "a"),

"t03-tenths": diagram("0.1 Is Stored as a Close Neighbour", 250, () => {
    let s = card2(14, 34, 140, 48, "0.1", "what you write", "b");
    s += arr(158, 58, 236, 58, "a") + mid(197, 50, "nearest", "a");
    s += card2(240, 34, 280, 48, "3602879701896397 / 2**55", "what the machine keeps", "a");
    s += arr(524, 58, 596, 58, "g") + mid(560, 50, "print", "g");
    s += card2(600, 34, 106, 48, "0.1", "short form", "g");
    s += note(380, 108, "exact decimal value of what is kept:", "", "middle");
    s += card(150, 118, 460, 32, "0.1000000000000000055511151231257827...", "a", 12);
    s += mid(380, 174, "a tiny bit more than one tenth", "r", 11);
    return s;
}, "The screen shows 0.1, but arithmetic uses the stored value", "a"),
    });

    /* Topic 4: Strings and f-strings */
    Object.assign(DIAGRAMS, {
"t04-slice-edges": diagram("A Slice Cuts Between Characters", 262, () => {
    const x = 60, w = 54, y = 64;
    let s = note(14, 30, 's = "Flat white"', "w") + note(706, 30, "· is a space", "", "end");
    s += cells(["F", "l", "a", "t", "·", "w", "h", "i", "t", "e"], x, y, w, { hl: { 0: "a", 1: "a", 2: "a", 3: "a", 5: "g", 6: "g", 7: "g", 8: "g", 9: "g" } });
    for (let i = 0; i <= 10; i++) s += mid(x + i * w, y - 8, String(i), "b") + seg(x + i * w, y - 4, x + i * w, y + 36, "b");
    for (let i = 0; i < 10; i++) s += mid(x + i * w + w / 2, y + 50, String(i - 10));
    s += note(14, y - 8, "edge") + note(14, y + 50, "from end");
    s += card(x, 140, 4 * w, 30, 's[0:4] is "Flat"', "a") + card(x + 5 * w, 140, 5 * w, 30, 's[-5:] is "white"', "g");
    s += mid(x + 5 * w, 194, "s[20:] is an empty string, s[20] raises IndexError", "r");
    return s;
}, "Start is included, stop is not: the slice is what lies between the two edges", "b"),

"t04-new-string": diagram("A Method Returns a New String", 240, () => {
    let s = panel(14, 14, 338, 164, "Result thrown away", "r");
    s += card(30, 54, 306, 30, "raw.strip()", "r");
    s += card2(30, 100, 140, 42, "' tea '", "raw, unchanged", "b") + card2(196, 100, 140, 42, "'tea'", "no name: lost", "s");
    s += note(30, 164, "raw still has its spaces", "r");
    s += panel(368, 14, 338, 164, "Result kept", "g");
    s += card(384, 54, 306, 30, "clean = raw.strip()", "g");
    s += card2(384, 100, 140, 42, "' tea '", "raw, unchanged", "b") + card2(550, 100, 140, 42, "'tea'", "clean", "g");
    s += note(384, 164, "two strings, two names", "g");
    return s;
}, "Strings never change: give the result a name, or it is gone", "a"),

"t04-format-spec": diagram("A Format Spec Reads Left to Right", 250, () => {
    let s = card2(14, 20, 150, 44, "total", "1347.0", "b") + arr(168, 42, 214, 42, "a");
    s += card(218, 26, 270, 32, 'f"{total:>10,.2f}"', "p", 13);
    const parts = [[">", "align right", "a"], ["10", "at least 10 wide", "p"], [",", "group thousands", "b"], [".2f", "2 decimals", "g"]];
    parts.forEach(([t, d, k], i) => { s += card2(14 + i * 176, 80, 164, 44, t, d, k); });
    s += note(14, 156, "result (· is a space):", "w");
    s += cells(["·", "·", "1", ",", "3", "4", "7", ".", "0", "0"], 230, 140, 40, { hl: { 0: "s", 1: "s", 3: "b", 8: "g", 9: "g" } });
    s += mid(270, 190, "padding") + mid(470, 190, "8 characters of number + 2 spaces = 10");
    return s;
}, "Width is a minimum: short values are padded, long values are never cut", "p"),

"t04-join-copies": diagram("join Copies Each Piece Once", 272, () => {
    let s = panel(14, 14, 420, 196, "s += piece", "r");
    const row = (y, label, vals, hl, text) => note(30, y + 20, label) + cells(vals, 120, y, 50, { hl }) + note(290, y + 20, text, "r");
    s += row(54, "step 1", ["ab"], { 0: "a" }, "writes 2 chars");
    s += row(96, "step 2", ["ab", "cd"], { 0: "r", 1: "a" }, "writes 4 chars");
    s += row(138, "step 3", ["ab", "cd", "ef"], { 0: "r", 1: "r", 2: "a" }, "writes 6 chars");
    s += note(30, 196, "12 characters written, red ones are copies again", "r");
    s += panel(450, 14, 256, 196, '"".join(parts)', "g");
    s += cells(["ab", "cd", "ef"], 503, 90, 50, { hl: { 0: "g", 1: "g", 2: "g" } });
    s += mid(578, 74, "one new string") + mid(578, 154, "6 characters written", "g") + mid(578, 196, "once, at the end");
    return s;
}, "Without CPython's shortcut, += work grows with the square of the pieces; join does not", "r"),
    });

    /* Topic 5: Conditions, Truthiness and Comparisons */
    Object.assign(DIAGRAMS, {
"t05-ladder": diagram("The First True Condition Wins", 312, () => {
    let s = card(20, 18, 190, 32, "total = 1347.00", "b") + note(226, 38, "budget = 1400.00");
    s += arr(115, 50, 115, 68, "a");
    const rows = [
        [72, "total > 1400.00", "False", "s", "print over budget", "skipped", "s"],
        [124, "total > 1260.00", "True", "a", "print close to the limit", "runs", "g"],
        [176, "total > 0", "not tested", "s", "print fine", "skipped", "s"],
    ];
    rows.forEach(([y, test, answer, k, body, fate, bk]) => {
        s += card(20, y, 190, 34, test, k === "a" ? "a" : "s");
        s += arr(210, y + 17, 366, y + 17, bk === "g" ? "g" : "s", bk === "g" ? "" : "5 4");
        s += mid(288, y + 11, answer, k === "a" ? "g" : "");
        s += card(370, y, 220, 34, body, bk);
        s += note(604, y + 21, fate, bk === "g" ? "g" : "");
    });
    s += arr(115, 106, 115, 120, "a") + note(126, 117, "False: go on");
    s += card(20, 228, 190, 30, "else", "s") + arr(210, 243, 366, 243, "s", "5 4") + card(370, 228, 220, 30, "print nothing spent", "s") + note(604, 247, "skipped");
    return s;
}, "One chain runs one block at most. Later tests are not even evaluated.", "a"),

"t05-truth": diagram("Empty and Zero Count as False", 262, () => {
    let s = panel(14, 12, 340, 196, "bool(x) is False", "r") + panel(366, 12, 340, 196, "bool(x) is True", "g");
    const grid = (values, x0, k) => values.map((v, i) => pill(x0 + (i % 3) * 106, 56 + Math.floor(i / 3) * 36, 98, 26, v, k, 11.5)).join("");
    s += grid(["None", "False", "0", "0.0", "0j", "Decimal(0)", '""', "[]", "()", "{}", "set()", "range(0)"], 28, "r");
    s += grid(['"0"', '"False"', '" "', "-1", "0.001", "[0]", "(0,)", "[None]", "[[]]"], 380, "g");
    s += mid(536, 180, "not empty, not zero", "g");
    return s;
}, "Python asks \"zero or empty?\", not \"does it look like no?\"", "b"),

"t05-chain": diagram("A Chain Is Two Tests Sharing the Middle", 250, () => {
    let s = card(260, 18, 200, 34, "0 < x < 10", "p", 13) + note(478, 39, "x = 7", "w");
    s += arr(300, 52, 190, 88, "b") + arr(420, 52, 530, 88, "b");
    s += card2(100, 92, 180, 46, "0 < x", "0 < 7 is True", "b") + card2(440, 92, 180, 46, "x < 10", "7 < 10 is True", "b");
    s += card(326, 100, 68, 30, "and", "a");
    s += arr(280, 115, 322, 115, "a") + arr(440, 115, 398, 115, "a");
    s += arr(360, 130, 360, 154, "g") + card(300, 158, 120, 30, "True", "g");
    s += mid(360, 46 + 30, "x is read once", "a");
    s += note(442, 172, "left False: right is skipped");
    return s;
}, "a op b op c means (a op b) and (b op c), with b evaluated only once", "g"),

"t05-operand": diagram("and / or Hand Back One of the Operands", 290, () => {
    let s = panel(14, 12, 340, 222, "x or y", "b") + panel(366, 12, 340, 222, "x and y", "p");
    const side = (x0, question, yes, no, ex1, ex2) => {
        let t = card(x0 + 70, 56, 180, 32, question, "a");
        t += arr(x0 + 110, 88, x0 + 80, 122, "g") + arr(x0 + 210, 88, x0 + 240, 122, "s");
        t += note(x0 + 58, 108, "yes", "g") + note(x0 + 248, 108, "no", "");
        t += card2(x0 + 10, 126, 140, 46, yes[0], yes[1], "g") + card2(x0 + 170, 126, 140, 46, no[0], no[1], "s");
        t += mid(x0 + 160, 196, ex1, "w") + mid(x0 + 160, 216, ex2, "w");
        return t;
    };
    s += side(24, "is x true?", ["return x", "y never runs"], ["evaluate y", "and return it"], '"tea" or "n/a"  gives  "tea"', '"" or "n/a"  gives  "n/a"');
    s += side(376, "is x false?", ["return x", "y never runs"], ["evaluate y", "and return it"], '0 and "milk"  gives  0', '"tea" and "milk"  gives  "milk"');
    return s;
}, "The result is the operand that settled the question, not True or False", "a"),
    });

    /* Topic 6: Loops: for, while and range */
    Object.assign(DIAGRAMS, {
"t06-for-takes-items": diagram("A for Loop Asks for the Next Item", 250, () => {
    let s = note(24, 34, "for amount in coffees:", "w");
    s += card2(20, 72, 150, 52, "coffees", "[3.2, 3.2, 3.5]", "b");
    s += arr(174, 98, 236, 98, "s") + mid(205, 88, "once");
    s += card2(240, 72, 140, 52, "iterator", "keeps the place", "p");
    s += arr(384, 98, 446, 98, "a") + mid(415, 88, "next", "a");
    s += card2(450, 72, 106, 52, "amount", "3.2", "a");
    s += arr(560, 98, 596, 98, "a");
    s += card(600, 82, 100, 32, "run block", "a");
    s += curve("M650 118 Q480 190 312 128", "a") + mid(482, 172, "ask again", "a");
    s += arr(290, 128, 190, 160, "g");
    s += card2(40, 146, 146, 44, "nothing left", "the loop ends", "g");
    return s;
}, "You never manage a position: the loop asks until there is no item left", "a"),

"t06-range-stop": diagram("The Stop Value Is Never Produced", 232, () => {
    let s = note(24, 34, "range(2, 11, 3)", "w") + note(150, 34, "start 2, stop 11, step 3");
    const X = (n) => 50 + (n - 2) * 68;
    for (let n = 2; n < 11; n++) s += seg(X(n) + 21, 112, X(n + 1) - 21, 112, "s");
    for (let n = 2; n <= 11; n++) {
        const k = [2, 5, 8].includes(n) ? "g" : n === 11 ? "r" : "s";
        s += card(X(n) - 19, 96, 38, 32, String(n), k, 12);
    }
    for (const a of [2, 5, 8]) {
        s += curve(`M${X(a)} 92 Q${X(a) + 102} 40 ${X(a + 3)} 92`, a === 8 ? "r" : "g") + mid(X(a) + 102, 58, "+3", a === 8 ? "r" : "g", 11);
    }
    s += mid(X(2), 148, "start: in", "g") + mid(X(5), 148, "in", "g") + mid(X(8), 148, "in", "g") + mid(X(11), 148, "stop: out", "r");
    s += mid(360, 172, "numbers produced: 2, 5, 8", "w", 11.5);
    return s;
}, "start is included and stop is not: range(n) gives 0 to n - 1, which is n numbers", "g"),

"t06-loop-exits": diagram("else Runs Only When No break Happened", 280, () => {
    let s = card(20, 90, 130, 40, "next item?", "b", 12);
    s += arr(154, 110, 256, 110, "a") + mid(205, 100, "yes", "a");
    s += card(260, 90, 130, 40, "a match?", "p", 12);
    s += arr(394, 110, 496, 110, "a") + mid(445, 100, "yes", "a");
    s += card2(500, 88, 110, 44, "break", "leave now", "r");
    s += curve("M325 86 Q205 20 92 86", "b") + mid(208, 44, "no: next pass", "b");
    s += arr(85, 134, 85, 168, "g") + note(94, 156, "none left", "g");
    s += card2(20, 172, 130, 44, "else block", "runs", "g");
    s += arr(555, 136, 555, 168, "r") + note(564, 156, "skips else", "r");
    s += card2(260, 172, 440, 44, "after the loop", "both paths arrive here", "s");
    s += arr(154, 194, 256, 194, "g");
    return s;
}, "Read the loop's else as: no break happened", "g"),

"t06-remove-skips": diagram("Removing an Item Makes the Loop Skip One", 274, () => {
    let s = panel(14, 12, 338, 200, "Pass 1: position 0", "a");
    s += cells(["3.2", "3.2", "42.5"], 70, 74, 74, { hl: { 0: "a" }, idx: true });
    s += mid(183, 136, "3.2 is under 10", "a") + mid(183, 158, "remove(3.2) takes this one out", "r");
    s += mid(183, 188, "the others move left");
    s += panel(368, 12, 338, 200, "Pass 2: position 1", "r");
    s += cells(["3.2", "42.5"], 463, 74, 74, { hl: { 0: "r", 1: "a" }, idx: true });
    s += mid(500, 136, "skipped", "r") + mid(574, 136, "read now", "a");
    s += mid(537, 172, "the second 3.2 is never tested", "w");
    return s;
}, "The position moves right while the items move left: build a new list instead", "r"),
    });

    /* Topic 7: Lists */
    Object.assign(DIAGRAMS, {
"t07-references": diagram("A List Slot Holds an Arrow, Not the Value", 262, () => {
    let s = note(40, 34, "kinds = [\"rent\", \"coffee\", \"books\"]", "w", "start", 11.5) + note(440, 34, "then: kinds[1] = \"dining\"", "a", "start", 11.5);
    [40, 250, 460].forEach((x, i) => {
        s += txt(x + 60, 60, `index ${i}`, C.muted, 10) + card(x, 68, 120, 34, `slot ${i}`, "b");
    });
    s += arr(100, 104, 100, 146, "b") + card(40, 150, 120, 32, "\"rent\"", "g");
    s += arr(520, 104, 520, 146, "b") + card(460, 150, 120, 32, "\"books\"", "g");
    s += arr(280, 104, 246, 146, "s", "5 4") + card(190, 150, 112, 32, "\"coffee\"", "s");
    s += arr(340, 104, 374, 146, "a") + card(318, 150, 112, 32, "\"dining\"", "a");
    s += mid(246, 200, "old arrow, gone") + mid(374, 200, "new arrow", "a");
    return s;
}, "Replacing an item moves one arrow. The old object itself is not edited", "b"),

"t07-slice-assign": diagram("Reading a Slice Copies; Assigning to It Replaces", 278, () => {
    let s = panel(14, 12, 338, 208, "part = letters[1:3]", "b") + panel(368, 12, 338, 208, "letters[1:3] = [X, Y, Z]", "a");
    s += note(30, 64, "letters (unchanged)") + cells(["a", "b", "c", "d"], 30, 72, 44, { hl: { 1: "a", 2: "a" }, idx: false });
    s += arr(96, 108, 96, 142, "g") + note(108, 130, "copy 2 items", "g");
    s += note(30, 162, "part (a new list)") + cells(["b", "c"], 30, 170, 44, { k: "g" });
    s += note(384, 64, "letters before") + cells(["a", "b", "c", "d"], 384, 72, 44, { hl: { 1: "r", 2: "r" } });
    s += arr(450, 108, 450, 142, "a") + note(462, 130, "2 out, 3 in", "a");
    s += note(384, 162, "the same list after") + cells(["a", "X", "Y", "Z", "d"], 384, 170, 44, { hl: { 1: "a", 2: "a", 3: "a" } });
    return s;
}, "On the right of = a slice builds a list; on the left it edits the list", "a"),

"t07-shallow-copy": diagram("A Shallow Copy Shares the Inner Lists", 270, () => {
    let s = note(24, 46, "week", "w", "start", 11.5) + note(24, 190, "shallow", "w", "start", 11.5);
    [[150, "[\"coffee\", 3.20]", 0], [400, "[\"rent\", 950.0]", 1]].forEach(([x, label, i]) => {
        s += card(x + 45, 26, 100, 32, `slot ${i}`, "b") + arr(x + 95, 60, x + 95, 100, "b");
        s += card(x, 104, 190, 32, label, "g");
        s += arr(x + 95, 168, x + 95, 140, "a") + card(x + 45, 172, 100, 32, `slot ${i}`, "a");
    });
    s += note(606, 118, "shared by", "g") + note(606, 134, "both lists", "g");
    return s;
}, "copy() duplicates the outer slots only; use deepcopy for the inside", "a"),

"t07-grid-trap": diagram("Repeating a Row Repeats the Arrow", 268, () => {
    let s = panel(14, 12, 338, 198, "[[0] * 3] * 3", "r") + panel(368, 12, 338, 198, "[[0] * 3 for _ in range(3)]", "g");
    [0, 1, 2].forEach((i) => {
        const y = 58 + i * 46;
        s += card(30, y, 74, 30, `row ${i}`, "r") + card(384, y, 74, 30, `row ${i}`, "g");
        s += arr(108, y + 15, 196, 104 + (i - 1) * 9 + 15, "r") + arr(462, y + 15, 548, y + 15, "g");
        s += cells(i === 0 ? ["7", "0", "0"] : ["0", "0", "0"], 552, y, 44, { hl: i === 0 ? { 0: "a" } : {}, h: 30 });
    });
    s += cells(["7", "0", "0"], 200, 104, 44, { hl: { 0: "a" }, h: 30 });
    s += note(200, 156, "one row object", "r") + note(200, 172, "3 arrows to it", "r");
    return s;
}, "* never copies items. Run the inner expression once for every row", "r"),

"t07-front-cost": diagram("The Front of a List Is Expensive", 268, () => {
    let s = panel(14, 12, 338, 198, "append(18)", "g") + panel(368, 12, 338, 198, "insert(0, 18)", "r");
    s += note(30, 66, "before") + cells(["950", "42", "3", ""], 30, 74, 52);
    s += note(30, 134, "after") + cells(["950", "42", "3", "18"], 30, 142, 52, { hl: { 3: "g" } });
    s += note(30, 196, "1 write, 0 items move", "g");
    s += note(384, 66, "before") + cells(["950", "42", "3", ""], 384, 74, 52);
    [0, 1, 2].forEach((i) => { s += arr(410 + i * 52, 108, 410 + (i + 1) * 52, 140, "r"); });
    s += note(384, 134, "after") + cells(["18", "950", "42", "3"], 384, 144, 52, { hl: { 0: "a" } });
    s += note(384, 196, "all 3 items move, then 1 write", "r");
    return s;
}, "End: constant work. Front: work grows with the length of the list", "g"),
    });

    /* Topic 8: Tuples and Unpacking */
    Object.assign(DIAGRAMS, {
"t08-comma-makes": diagram("The Comma Makes the Tuple, Not the Brackets", 236, () => {
    let s = panel(14, 12, 338, 164, 'word = ("rent")', "s");
    s += note(34, 62, "brackets only group") + cells(["r", "e", "n", "t"], 74, 82, 54, { k: "s", idx: true });
    s += mid(183, 152, "a str of 4 characters", "w", 11);
    s += panel(368, 12, 338, 164, 'one = ("rent",)', "g");
    s += note(388, 62, "the comma builds a tuple") + cells(['"rent"'], 482, 82, 110, { k: "g", idx: true });
    s += mid(537, 152, "a tuple with 1 item", "g", 11);
    return s;
}, "One item needs a trailing comma; only the empty tuple () needs brackets", "g"),

"t08-fixed-slots": diagram("The Slots Are Frozen, the Objects Are Not", 262, () => {
    let s = card(30, 76, 90, 34, "entry", "b");
    s += arr(122, 93, 176, 93, "b");
    s += panel(180, 36, 170, 154, "tuple: 2 slots", "p");
    s += card(200, 80, 130, 34, "slot 0", "p") + card(200, 138, 130, 34, "slot 1", "p");
    s += arr(332, 97, 446, 68, "p") + arr(332, 155, 446, 155, "a");
    s += card(450, 50, 180, 36, '"groceries"', "b") + note(450, 104, "a str never changes");
    s += cells(["42.5", "64.9", "55.1"], 450, 139, 62, { hl: { 2: "a" } });
    s += note(450, 190, "a list can grow: append(55.1)", "a");
    s += note(30, 212, "entry[0] = \"food\"  would move an arrow: TypeError", "r", "start", 11);
    return s;
}, "Immutable means the arrows cannot move; the objects follow their own rules", "a"),

"t08-star-unpack": diagram("One Star Takes Everything Left Over", 268, () => {
    let s = note(30, 30, "first, *middle, last = amounts", "w", "start", 12.5);
    s += cells(["950.0", "42.5", "3.2", "18.0", "64.9"], 150, 46, 84, { hl: { 0: "g", 1: "a", 2: "a", 3: "a", 4: "g" } });
    s += note(30, 66, "the tuple", "b");
    s += arr(192, 80, 112, 146, "g") + arr(360, 80, 360, 146, "a") + arr(528, 80, 608, 146, "g");
    s += card2(50, 150, 124, 44, "first", "950.0", "g");
    s += card2(248, 150, 224, 44, "middle  (a list)", "[42.5, 3.2, 18.0]", "a");
    s += card2(546, 150, 124, 44, "last", "64.9", "g");
    return s;
}, "Plain names take one item each; the starred name gets a list, maybe empty", "g"),

"t08-star-call": diagram("A Star Spreads One Tuple into Separate Arguments", 268, () => {
    let s = note(30, 30, "show(*row)", "w", "start", 12.5);
    s += note(30, 70, "row", "b") + cells(["3", '"coffee"', "3.2"], 186, 50, 116, {});
    s += arr(244, 86, 244, 146, "a") + arr(360, 86, 360, 146, "a") + arr(476, 86, 476, 146, "a");
    s += tag(360, 120, "* hands out the items one by one", "a");
    s += card2(190, 150, 108, 44, "eid", "3", "g") + card2(306, 150, 108, 44, "category", '"coffee"', "g") + card2(422, 150, 108, 44, "amount", "3.2", "g");
    s += note(30, 176, "parameters", "g");
    s += note(560, 68, "without the star:", "r") + note(560, 86, "1 argument, so") + note(560, 104, "TypeError", "r");
    return s;
}, "* spreads by position; ** spreads a dictionary by name", "a"),

"t08-tuple-or-list": diagram("Fixed Shape Means Tuple, Changing Collection Means List", 296, () => {
    let s = card2(210, 14, 300, 42, "Will items be added,", "removed or reordered?", "p");
    s += arr(300, 58, 160, 112, "a") + tag(222, 86, "yes", "a");
    s += arr(420, 58, 540, 112, "g") + tag(486, 86, "no", "g");
    s += card2(40, 116, 240, 44, "list", "[950.0, 42.5, 3.2]", "a");
    s += card2(420, 116, 240, 44, "Hard to remember what", "each position means?", "p");
    s += arr(480, 162, 420, 192, "g") + tag(428, 172, "no", "g");
    s += arr(600, 162, 640, 192, "b") + tag(642, 172, "yes", "b");
    s += card2(270, 196, 250, 44, "tuple", '(3, "coffee", 3.2)', "g");
    s += card2(536, 196, 170, 44, "named tuple", "row.amount", "b");
    return s;
}, "A list is a collection of like items; a tuple is one record with fixed fields", "b"),
    });

    /* Topic 9: Dictionaries */
    Object.assign(DIAGRAMS, {
"t09-read-choices": diagram("A Missing Key: Four Different Answers", 268, () => {
    let s = panel(14, 12, 206, 204, "spent", "b") + card(30, 62, 174, 32, '"rent": 95000', "b") + card(30, 102, 174, 32, '"coffee": 320', "b") + card(30, 142, 174, 32, 'no "books" key', "s");
    const rows = [['spent["books"]', "KeyError: 'books'", "r"], ['spent.get("books")', "None", "a"], ['spent.get("books", 0)', "0", "g"], ['"books" in spent', "False", "p"]];
    rows.forEach(([code, out, k], i) => {
        const y = 16 + i * 52;
        s += card(280, y, 206, 36, code, "b") + arr(490, y + 18, 532, y + 18, k) + card(536, y, 168, 36, out, k);
    });
    return s;
}, "Use [] when the key must exist, get() when a missing key is normal", "a"),

"t09-views": diagram("A View Follows the Dictionary, a List Does Not", 268, () => {
    let s = panel(14, 12, 220, 196, "spent (after add)", "b") + card(30, 62, 188, 30, '"rent": 95000', "b") + card(30, 100, 188, 30, '"coffee": 320', "b") + card(30, 138, 188, 30, '"transport": 1800', "a") + note(30, 192, "added last", "a");
    s += panel(330, 12, 376, 90, "names = spent.keys()   view", "g") + cells(["rent", "coffee", "transport"], 350, 54, 108, { k: "g", hl: { 2: "a" } });
    s += panel(330, 118, 376, 90, "frozen = list(spent)   copy", "s") + cells(["rent", "coffee"], 350, 160, 108, { k: "s" });
    s += arr(238, 58, 324, 58, "g") + mid(281, 48, "looks in", "g") + arr(238, 160, 324, 160, "s", "5 4") + mid(281, 150, "copied once", "");
    return s;
}, "keys(), values() and items() are windows; list() takes a photo", "g"),

"t09-merge": diagram("In a Merge the Right Side Wins", 268, () => {
    let s = panel(14, 12, 214, 134, "defaults", "b") + card(28, 58, 186, 30, "groceries: 15000", "b") + card(28, 96, 186, 30, "coffee: 1000", "r");
    s += panel(254, 12, 214, 134, "trial", "p") + card(268, 58, 186, 30, "coffee: 1200", "a") + card(268, 96, 186, 30, "dining: 6000", "p");
    s += txt(241, 84, "|", C.text, 18) + txt(481, 84, "=", C.text, 18);
    s += panel(494, 12, 212, 172, "merged", "g") + card(508, 58, 184, 30, "groceries: 15000", "b") + card(508, 96, 184, 30, "coffee: 1200", "a") + card(508, 134, 184, 30, "dining: 6000", "p");
    s += note(14, 176, "1000 is not in the result, but defaults still holds it", "r");
    s += note(14, 196, "coffee keeps the place it had on the left", "");
    return s;
}, "a | b is a new dictionary: same key, the value from b", "a"),

"t09-lookup": diagram("A Lookup Jumps, a List Search Walks", 300, () => {
    let s = panel(14, 12, 692, 112, "dict: d[\"coffee\"]", "g");
    s += card(32, 60, 110, 34, '"coffee"', "a") + arr(146, 77, 196, 77, "a") + card(200, 60, 120, 34, "hash(key)", "p") + arr(324, 77, 374, 77, "a");
    s += card2(378, 55, 130, 44, "one slot", "chosen by hash", "a") + arr(512, 77, 562, 77, "g") + card2(566, 55, 124, 44, "320", "key matches", "g");
    s += panel(14, 136, 692, 108, 'list of pairs: search for "coffee"', "r");
    ['rent', 'groceries', 'transport', 'coffee'].forEach((name, i) => {
        const x = 32 + i * 168;
        s += card(x, 182, 118, 32, name, i === 3 ? "g" : "s");
        if (i < 3) s += arr(x + 122, 198, x + 164, 198, "r");
    });
    s += note(32, 234, "4 comparisons here, and more as the list grows", "r");
    return s;
}, "The hash says where to look, so dictionary size hardly matters", "g"),

"t09-group": diagram("Grouping Puts Each Item Under Its Key", 300, () => {
    const rows = [["rent", "95000", "p"], ["groceries", "4250", "a"], ["coffee", "320", "b"], ["transport", "1800", "s"], ["groceries", "6490", "a"]];
    let s = panel(14, 12, 250, 232, "rows, in order", "b");
    rows.forEach(([name, cents, k], i) => { s += card(30, 52 + i * 37, 218, 30, name + "  " + cents, k); });
    s += arr(272, 128, 340, 128, "a") + mid(306, 116, "by key", "a");
    s += panel(348, 12, 358, 232, "groups", "g");
    [["rent", "[95000]", "p"], ["groceries", "[4250, 6490]", "a"], ["coffee", "[320]", "b"], ["transport", "[1800]", "s"]].forEach(([name, list, k], i) => {
        const y = 56 + i * 44;
        s += card(362, y, 130, 32, name, k) + arr(496, y + 16, 528, y + 16, k) + card(532, y, 160, 32, list, k);
    });
    return s;
}, "A repeated key extends its list; a new key starts one", "g"),
    });

    /* Topic 10: Sets */
    Object.assign(DIAGRAMS, {
"t10-duplicates-collapse": diagram("A Set Keeps One of Each Value", 270, () => {
    const items = ["rent", "groceries", "coffee", "transport", "groceries"];
    let s = note(20, 24, "categories: a list, 5 items", "w");
    s += cells(items, 20, 34, 104, { hl: { 4: "r" } });
    s += arr(280, 72, 280, 124, "a") + mid(330, 102, "set()", "a", 11.5);
    s += note(20, 142, "used: a set, 4 items", "w");
    ["coffee", "transport", "rent", "groceries"].forEach((v, i) => {
        s += card(20 + i * 130, 154, 112, 36, v, "g");
    });
    s += note(556, 98, "second groceries:", "r") + note(556, 114, "already there", "r");
    return s;
}, "Equal values collapse into one item, and no position is kept", "g"),

"t10-list-walk-set-jump": diagram("A List Walks, a Set Jumps", 270, () => {
    const items = ["rent", "groceries", "coffee", "transport", "dining"];
    let s = panel(14, 10, 692, 92, "list:  \"dining\" in items", "r");
    items.forEach((v, i) => {
        s += card(30 + i * 104, 50, 96, 34, v, i === 4 ? "g" : "a");
    });
    s += note(562, 64, "5 comparisons", "r", "start", 11) + note(562, 80, "from the front", "");
    s += panel(14, 114, 692, 100, "set:  \"dining\" in used", "g");
    s += card2(30, 158, 96, 42, "\"dining\"", "value", "b");
    s += arr(130, 179, 188, 179, "a");
    s += card(192, 163, 100, 32, "hash()", "p") + arr(296, 179, 440, 179, "a") + mid(368, 170, "go to slot", "a");
    s += box(444, 160, 40, 38, "s") + box(488, 160, 96, 38, "g") + box(588, 160, 40, 38, "s") + box(632, 160, 40, 38, "s");
    s += txt(536, 183, "dining", C.text, 11.5);
    return s;
}, "List: work grows with its length. Set: a fixed few steps on average", "b"),

"t10-four-operations": diagram("Four Ways to Combine Two Sets", 318, () => {
    let s = note(20, 24, "spent    = rent, groceries, coffee, transport", "w", "start", 11.5);
    s += note(20, 44, "budgeted = groceries, coffee, dining", "w", "start", 11.5);
    const names = ["rent", "transport", "groceries", "coffee", "dining"];
    const x = (i) => 210 + i * 100;
    names.forEach((v, i) => { s += mid(x(i) + 46, 76, v, "w", 11); });
    const rows = [
        ["spent | budgeted", [1, 1, 1, 1, 1], "either"],
        ["spent & budgeted", [0, 0, 1, 1, 0], "both"],
        ["spent - budgeted", [1, 1, 0, 0, 0], "spent only"],
        ["spent ^ budgeted", [1, 1, 0, 0, 1], "exactly one"],
    ];
    rows.forEach(([op, keep, words], r) => {
        const y = 88 + r * 44;
        s += note(20, y + 14, op, "a", "start", 11.5) + note(20, y + 29, words, "");
        keep.forEach((k, i) => {
            s += k ? card(x(i), y, 92, 34, "in", "g") : card(x(i), y, 92, 34, "out", "s");
        });
    });
    return s;
}, "| either,  & both,  - left only,  ^ exactly one", "p"),

"t10-subset-disjoint": diagram("Compare Whole Sets: Inside or Apart", 270, () => {
    let s = panel(14, 12, 338, 200, "drinks <= food  is True", "g");
    s += box(34, 58, 298, 134, "b") + note(46, 78, "food", "w", "start", 11.5);
    s += card(46, 94, 112, 34, "groceries", "b") + card(46, 140, 112, 34, "dining", "b");
    s += box(182, 84, 136, 96, "g") + note(194, 104, "drinks", "g", "start", 11.5);
    s += card(194, 122, 112, 34, "coffee", "g");
    s += panel(368, 12, 338, 200, "food.isdisjoint(bills)  is True", "a");
    s += box(384, 58, 146, 134, "b") + note(396, 78, "food", "w", "start", 11.5);
    s += card(396, 86, 122, 30, "groceries", "b") + card(396, 122, 122, 30, "coffee", "b") + card(396, 156, 122, 30, "dining", "b");
    s += box(544, 58, 146, 134, "a") + note(556, 78, "bills", "a", "start", 11.5);
    s += card(556, 98, 122, 30, "rent", "a") + card(556, 138, 122, 30, "utilities", "a");
    return s;
}, "Subset: every item is inside the other. Disjoint: no item is shared", "g"),

"t10-order-keepers": diagram("Removing Duplicates: Pick the Order", 294, () => {
    let s = note(20, 24, "rent, groceries, coffee, transport, groceries", "w", "start", 11.5);
    const rows = [
        ["set(categories)", ["coffee", "rent", "groceries", "transport"], "r", "no promised order", "one possible run"],
        ["sorted(set(categories))", ["coffee", "groceries", "rent", "transport"], "b", "sorted order", "same every run"],
        ["dict.fromkeys(categories)", ["rent", "groceries", "coffee", "transport"], "g", "first-seen order", "same every run"],
    ];
    rows.forEach(([code, vals, k, what, sub], r) => {
        const y = 40 + r * 66;
        s += note(20, y + 14, code, "a", "start", 11.5);
        vals.forEach((v, i) => { s += card(20 + i * 120, y + 22, 112, 32, v, k); });
        s += note(520, y + 36, what, k, "start", 11) + note(520, y + 52, sub, "");
    });
    return s;
}, "Need an order? Ask for it: sorted() or dict.fromkeys()", "g"),
    });

    /* Topic 11: Comprehensions and Looping Idioms */
    Object.assign(DIAGRAMS, {
"t11-anatomy": diagram("A Comprehension Is a Loop, Rearranged", 270, () => {
    let s = note(20, 30, "one line", "w");
    s += card(20, 44, 90, 34, "[ a", "g", 12.5) + card(122, 44, 210, 34, "for a in amounts", "b", 12.5) + card(344, 44, 150, 34, "if a >= 40 ]", "a", 12.5);
    s += note(20, 112, "the same code as a loop", "w");
    s += card(20, 124, 210, 26, "for a in amounts:", "b", 11.5);
    s += card(56, 156, 210, 26, "if a >= 40:", "a", 11.5);
    s += card(92, 162 + 26, 210, 26, "large.append(a)", "g", 11.5);
    s += note(330, 141, "1. take one item", "b") + note(330, 173, "2. test it; false means skip", "a") + note(330, 205, "3. add the result (written first in the line)", "g");
    return s;
}, "Read for and if from left to right; the front part runs in the innermost block", "b"),

"t11-if-place": diagram("A Filter Drops Items, a Choice Keeps Them All", 250, () => {
    let s = panel(14, 12, 340, 180, "FILTER: if after for", "b") + panel(366, 12, 340, 180, "CHOICE: if else before for", "p");
    s += mid(184, 58, "a for a in amounts if a >= 40", "w") + mid(536, 58, '"big" if a >= 40 else "small"', "w");
    s += cells(["950.0", "42.5", "3.2"], 76, 74, 72, { hl: { 2: "r" } });
    s += cells(["950.0", "42.5", "3.2"], 428, 74, 72);
    s += arr(184, 112, 184, 138, "g") + arr(536, 112, 536, 138, "g");
    s += cells(["950.0", "42.5"], 112, 144, 72, { k: "g" });
    s += cells(['"big"', '"big"', '"small"'], 428, 144, 72, { k: "g" });
    s += note(266, 164, "3.2 dropped", "r");
    return s;
}, "Filter: 3 in, 2 out. Choice: 3 in, 3 out, and else is required", "a"),

"t11-nested-order": diagram("The First for Is the Outer Loop", 292, () => {
    let s = mid(360, 26, "[a for week in weeks for a in week]", "w", 12);
    s += note(40, 54, "step") + note(150, 54, "week (outer, slow)", "b") + note(360, 54, "a (inner, fast)", "a") + note(520, 54, "result so far", "g");
    const rows = [["1", "[950.0, 42.5]", "950.0", "[950.0]"], ["2", "[950.0, 42.5]", "42.5", "[950.0, 42.5]"], ["3", "[3.2, 18.0]", "3.2", "[950.0, 42.5, 3.2]"], ["4", "[3.2, 18.0]", "18.0", "[950.0, 42.5, 3.2, 18.0]"]];
    rows.forEach((r, i) => {
        const y = 66 + i * 44;
        s += card(36, y, 40, 32, r[0], "s") + card(130, y, 170, 32, r[1], "b") + card(360, y, 90, 32, r[2], "a") + card(500, y, 200, 32, r[3], "g");
    });
    return s;
}, "The inner loop runs to its end before the outer loop takes its next item", "a"),

"t11-unpack": diagram("The Star Adds the Items, Not the List", 236, () => {
    let s = note(20, 34, "weeks", "w") + card(130, 18, 150, 32, "[950.0, 42.5]", "b") + card(294, 18, 90, 32, "[3.2]", "b") + card(398, 18, 60, 32, "[]", "s");
    s += note(20, 96, "[w for w in weeks]", "r") + box(190, 74, 330, 40, "r") + card(200, 80, 140, 28, "[950.0, 42.5]", "r") + card(348, 80, 70, 28, "[3.2]", "r") + card(426, 80, 50, 28, "[]", "r") + note(536, 98, "3 lists inside", "r");
    s += note(20, 156, "[*w for w in weeks]", "g") + cells(["950.0", "42.5", "3.2"], 190, 136, 80, { k: "g" }) + note(446, 156, "3 numbers, [] adds none", "g");
    return s;
}, "Python 3.15: * removes one level of nesting, like calling extend each time", "g"),

"t11-lazy": diagram("A List Holds Everything, a Generator Holds Its Place", 316, () => {
    let s = panel(14, 12, 340, 244, "sum([a * 2 for a in data])", "a") + panel(366, 12, 340, 244, "sum(a * 2 for a in data)", "g");
    const data = ["1", "2", "3", "4"];
    s += note(30, 76, "data") + cells(data, 90, 56, 56) + note(382, 76, "data") + cells(data, 442, 56, 56, { hl: { 1: "a" } });
    s += arr(202, 94, 202, 122, "a") + arr(526, 94, 526, 122, "g");
    s += note(30, 146, "list") + cells(["2", "4", "6", "8"], 90, 126, 56, { k: "a" });
    s += note(382, 146, "gen") + card2(468, 124, 116, 40, "4", "one value now", "g");
    s += arr(202, 164, 202, 190, "a") + arr(526, 168, 526, 190, "g");
    s += card(142, 194, 120, 30, "sum: 20", "p") + card(466, 194, 120, 30, "total: 6", "p");
    s += note(30, 244, "all 4 results stored first", "a") + note(382, 244, "shown after 2 of 4 items", "g");
    return s;
}, "Use a list to reuse results; use a generator to pass them through once", "g"),
    });

    /* Topic 12: Functions */
    Object.assign(DIAGRAMS, {
"t12-bind-args": diagram("Each Parameter Is Filled Exactly Once", 270, () => {
    let s = mid(360, 26, 'def entry(amount, category, note="-")', "w", 12.5);
    s += mid(360, 50, 'entry(3.20, note="Flat white", category="coffee")', "a", 12.5);
    const cols = [[30, "amount", "3.20", "1. by position", "a"], [265, "category", '"coffee"', "2. by name", "b"], [500, "note", '"Flat white"', "2. by name", "b"]];
    cols.forEach(([x, name, value, how, k]) => {
        s += arr(x + 95, 66, x + 95, 94, k);
        s += card2(x, 98, 190, 46, name, value, k);
        s += mid(x + 95, 164, how, k);
    });
    s += mid(360, 196, '3. A default is used only for a parameter left empty: here "-" is not used');
    return s;
}, "Two values for one parameter, or none and no default: TypeError", "b"),
"t12-default-once": diagram("A Default Is Built Once, at def", 288, () => {
    let s = panel(14, 12, 340, 218, "notes=[]", "r") + panel(366, 12, 340, 218, "notes=None", "g");
    s += card(30, 56, 120, 30, "call 1", "b") + card(30, 140, 120, 30, "call 2", "b");
    s += card2(222, 90, 116, 46, "one list", "made by def", "r");
    s += arr(154, 72, 218, 104, "r") + arr(154, 154, 218, 122, "r");
    s += mid(184, 206, "both calls change it", "r");
    s += card(382, 56, 120, 30, "call 1", "b") + card(382, 140, 120, 30, "call 2", "b");
    s += card2(574, 48, 116, 46, "new list", "call 1", "g") + card2(574, 132, 116, 46, "new list", "call 2", "g");
    s += arr(506, 71, 570, 71, "g") + arr(506, 155, 570, 155, "g");
    s += mid(536, 206, "nothing is shared", "g");
    return s;
}, "Use None as the default, then build the list or dict inside the body", "a"),
"t12-collect": diagram("Stars Collect Extras in def", 262, () => {
    let s = mid(360, 26, 'log("add", 3.20, "coffee", note="Flat white")', "a", 12.5);
    s += mid(360, 50, "def log(action, *args, **kwargs)", "w", 12.5);
    const cols = [[20, 160, "action", '"add"', "first position", "b"], [204, 210, "args", '(3.2, "coffee")', "tuple: extra positions", "p"], [438, 262, "kwargs", '{"note": "Flat white"}', "dict: extra names", "g"]];
    cols.forEach(([x, w, name, value, how, k]) => {
        s += arr(x + w / 2, 64, x + w / 2, 92, k);
        s += card2(x, 96, w, 48, name, value, k);
        s += mid(x + w / 2, 164, how, k);
    });
    s += mid(360, 196, "In a call the stars do the reverse: *row and **extra spread a list and a dict");
    return s;
}, "*args is a tuple, **kwargs is a dict; both are empty if nothing is extra", "p"),
"t12-mutate-rebind": diagram("Mutating Reaches the Caller, Rebinding Does Not", 268, () => {
    let s = panel(14, 12, 340, 198, "amounts.append(3.50)", "a") + panel(366, 12, 340, 198, "amounts = []", "b");
    s += card(30, 62, 88, 30, "coffee", "b") + card(30, 126, 88, 30, "amounts", "a");
    s += card2(176, 84, 164, 46, "[3.2, 3.2, 3.5]", "one list", "a");
    s += arr(122, 77, 172, 98, "b") + arr(122, 141, 172, 118, "a");
    s += mid(184, 188, "the caller sees 3.5", "a");
    s += card(382, 62, 88, 30, "coffee", "b") + card(382, 126, 88, 30, "amounts", "a");
    s += card2(528, 54, 164, 46, "[3.2, 3.2]", "the caller's", "b") + card2(528, 118, 164, 46, "[]", "new, local only", "s");
    s += arr(474, 77, 524, 77, "b") + arr(474, 141, 524, 141, "a");
    s += mid(536, 188, "the caller sees no change", "b");
    return s;
}, "A call shares the object: change it and all see it; rebind and only you do", "a"),
    });

    /* Topic 13: Scope and Namespaces */
    Object.assign(DIAGRAMS, {
"t13-legb": diagram("Python Takes the First Match, Searching Outward", 292, () => {
    let s = "";
    const col = [[14, "1  Local: line()", "left = 53", "b"], [190, "2  Enclosing: report()", "spent = 1347", "p"],
        [366, "3  Global: module", "budget, currency", "a"], [542, "4  Built-in", "print, len, ...", "g"]];
    col.forEach(([x, title, inside, k], i) => {
        s += panel(x, 12, 164, 80, title, k) + mid(x + 82, 68, inside, "w", 11);
        if (i < 3) s += arr(x + 165, 52, x + 174, 52, "s");
    });
    const row = (y, name, hit, k) => {
        s += txt(14, y - 8, "look up " + name, C.text, 11, "start");
        col.forEach(([x], i) => {
            if (i > hit) s += pill(x + 22, y, 120, 28, "not searched", "s");
            else if (i === hit) s += pill(x + 22, y, 120, 28, "found: stop", k);
            else s += pill(x + 22, y, 120, 28, "not here", "r");
        });
    };
    row(124, "currency", 2, "g");
    row(192, "print", 3, "g");
    return s;
}, "The search runs Local, Enclosing, Global, Built-in and stops at the first hit", "b"),

"t13-local-decided": diagram("One Assignment Makes the Name Local Everywhere", 270, () => {
    let s = panel(14, 12, 338, 196, "READ ONLY", "g") + panel(368, 12, 338, 196, "ASSIGNED LATER IN THE BODY", "r");
    s += card(34, 56, 298, 30, "global   total = 100", "a") + card(388, 56, 298, 30, "global   total = 100", "a");
    s += card2(34, 116, 130, 44, "show()", "print(total)", "b");
    s += card2(388, 116, 130, 58, "show()", "print(total)", "b") + note(398, 189, "then: total = 0", "r");
    s += arr(99, 114, 99, 90, "g") + note(112, 106, "finds 100", "g");
    s += card2(548, 116, 138, 58, "local total", "no value yet", "r") + arr(520, 138, 544, 138, "r");
    s += note(34, 189, "prints 100", "g") + note(548, 189, "UnboundLocalError", "r");
    return s;
}, "Python decides local or not from the whole function text, before it runs", "r"),

"t13-rebind": diagram("Three Kinds of Assignment Land in Three Places", 286, () => {
    let s = card(14, 24, 196, 34, "module:  count", "a") + card(14, 110, 196, 34, "outer():  count", "p") + card(14, 196, 196, 34, "inner():  count", "b");
    s += card(470, 24, 236, 34, "global count;  count = 9", "a") + card(470, 110, 236, 34, "nonlocal count;  count = 9", "p") + card(470, 196, 236, 34, "count = 9", "b");
    s += arr(466, 41, 214, 41, "a") + mid(340, 33, "writes the module's name", "a");
    s += arr(466, 127, 214, 127, "p") + mid(340, 119, "writes outer's name", "p");
    s += arr(466, 213, 214, 213, "b") + mid(340, 205, "writes a new local name", "b");
    s += note(588, 90, "all three lines sit inside inner()", "", "middle");
    return s;
}, "Without a statement, assignment always stays in the current function", "a"),

"t13-closure": diagram("Each Call of the Outer Function Keeps Its Own rate", 270, () => {
    let s = card2(14, 28, 210, 48, "make_converter(0.90)", "call 1, has returned", "s") + card2(14, 130, 210, 48, "make_converter(1.20)", "call 2, has returned", "s");
    s += card2(290, 28, 150, 48, "from_usd", "a to_euro function", "b") + card2(290, 130, 150, 48, "from_gbp", "a to_euro function", "b");
    s += card2(520, 28, 180, 48, "rate = 0.90", "kept alive", "g") + card2(520, 130, 180, 48, "rate = 1.20", "kept alive", "g");
    s += arr(226, 52, 286, 52, "s") + arr(226, 154, 286, 154, "s") + mid(256, 44, "returns") + mid(256, 146, "returns");
    s += arr(442, 52, 516, 52, "g") + arr(442, 154, 516, 154, "g") + mid(478, 44, "uses", "g") + mid(478, 146, "uses", "g");
    s += mid(365, 100, "from_usd(12.00) gives 10.80", "w") + mid(365, 202, "from_gbp(40.00) gives 48.00", "w");
    return s;
}, "The outer call ends, but the variables its inner function uses stay", "g"),

"t13-lifetime": diagram("A Local Table Ends With Its Call", 290, () => {
    let s = note(14, 30, "namespace") + note(170, 30, "interpreter starts") + note(706, 30, "program ends", "", "end");
    const rows = [["built-in", 48], ["global (module)", 92], ["call 1 locals", 136], ["call 2 locals", 180]];
    rows.forEach(([label, y]) => { s += txt(14, y + 19, label, C.text, 11.5, "start"); });
    s += card(170, 48, 536, 30, "print, len, ...", "g") + card(226, 92, 480, 30, "make_converter, from_usd", "a");
    s += card(256, 136, 150, 30, "rate = 0.90", "b") + card(470, 180, 150, 30, "rate = 1.20", "b");
    s += note(416, 155, "returns: table is gone", "r") + note(462, 199, "returns: gone", "r", "end");
    s += note(170, 230, "An object still in use, such as a kept rate, outlives the table that named it.", "g");
    return s;
}, "Built-ins and globals last; every call gets a fresh local table", "b"),
    });

    /* Topic 14: Exceptions: try, except, raise */
    Object.assign(DIAGRAMS, {
"t14-unwind": diagram("An Exception Climbs Until a Handler Matches", 280, () => {
    let s = note(24, 30, "call stack, newest at the bottom", "", "start", 11);
    s += card2(24, 42, 250, 46, "module code", "try ... except ValueError", "g");
    s += card2(24, 108, 250, 46, "add_row()", "no handler: it ends here", "s");
    s += card2(24, 174, 250, 46, "parse_amount(\"3,20\")", "raise ValueError", "r");
    s += arr(130, 92, 130, 104, "s") + arr(130, 158, 130, 170, "s");
    s += curve("M278 197 Q330 190 278 134", "a") + curve("M278 130 Q330 120 278 68", "a");
    s += note(322, 180, "1. no try here: go to the caller", "a", "start", 11);
    s += note(322, 116, "2. no try here either", "a", "start", 11);
    s += note(322, 56, "3. except ValueError matches", "g", "start", 11);
    s += note(322, 74, "the program goes on after the try", "", "start", 11);
    return s;
}, "Lines after the raising call are skipped in every function on the way", "a"),

"t14-clauses": diagram("What Happened Decides Which Clauses Run", 288, () => {
    let s = "";
    const xs = [250, 360, 470, 580];
    ["try", "except", "else", "finally"].forEach((h, i) => { s += txt(xs[i] + 48, 34, h, C.text, 12.5); });
    const rows = [
        ["no error", ["runs", "skipped", "runs", "runs"]],
        ["error, except matches", ["stops early", "runs", "skipped", "runs"]],
        ["error, no match", ["stops early", "skipped", "skipped", "runs"]],
        ["return inside try", ["runs", "skipped", "skipped", "runs"]],
    ];
    const col = { "runs": "g", "skipped": "s", "stops early": "r" };
    rows.forEach(([label, cells4], r) => {
        const y = 46 + r * 46;
        s += note(24, y + 22, label, "w", "start", 11.5);
        cells4.forEach((v, i) => { s += card(xs[i], y, 96, 34, v, col[v], 11); });
    });
    return s;
}, "finally always runs; after an unmatched error it lets the error travel on", "b"),

"t14-family": diagram("Catching a Class Catches Its Children", 330, () => {
    let s = "";
    s += card(262, 14, 150, 30, "BaseException", "s");
    s += card(24, 74, 150, 30, "KeyboardInterrupt", "r") + card(188, 74, 100, 30, "SystemExit", "r");
    s += card(420, 74, 120, 30, "Exception", "a");
    s += seg(337, 44, 99, 72) + seg(337, 44, 238, 72) + seg(337, 44, 480, 72);
    const kids = [[24, 138, "ValueError", "b"], [178, 138, "TypeError", "b"], [332, 138, "LookupError", "g"], [530, 138, "OSError", "p"]];
    kids.forEach(([x, y, l, k]) => { s += card(x, y, 130, 30, l, k) + seg(480, 104, x + 65, 136); });
    s += card(262, 202, 100, 30, "KeyError", "g") + card(378, 202, 110, 30, "IndexError", "g");
    s += seg(397, 168, 312, 200, "g") + seg(397, 168, 433, 200, "g");
    s += card(552, 202, 150, 30, "FileNotFoundError", "p") + card(552, 238, 150, 30, "PermissionError", "p");
    s += seg(540, 168, 540, 253, "p") + seg(540, 217, 552, 217, "p") + seg(540, 253, 552, 253, "p");
    s += note(24, 222, "except LookupError", "g", "start", 11.5) + note(24, 240, "takes both of its children", "", "start", 11);
    return s;
}, "except Exception leaves Ctrl+C and sys.exit() alone; a bare except does not", "a"),

"t14-chain": diagram("raise from Keeps the Original Error", 256, () => {
    let s = card2(24, 40, 200, 46, "Decimal(\"3,20\")", "cannot convert", "b");
    s += card2(24, 138, 200, 46, "InvalidOperation", "hard to read", "r");
    s += card2(430, 138, 260, 46, "ValueError", "bad amount: '3,20'", "g");
    s += arr(124, 90, 124, 134, "s") + note(136, 116, "raises");
    s += arr(228, 161, 426, 161, "a") + mid(327, 152, "raise ... from error", "a", 11);
    s += mid(327, 182, "stored as __cause__", "", 11);
    s += note(430, 56, "The report prints both:", "w", "start", 11);
    s += note(430, 76, "first InvalidOperation,", "", "start", 11);
    s += note(430, 94, "then \"direct cause of\",", "", "start", 11);
    s += note(430, 112, "then ValueError", "", "start", 11);
    return s;
}, "The caller sees a clear error, and the reader still sees where it began", "g"),

"t14-check-gap": diagram("A Check Can Go Stale Before You Act", 300, () => {
    let s = panel(14, 12, 338, 228, "LOOK FIRST", "r") + panel(368, 12, 338, 228, "TRY FIRST", "g");
    s += card(40, 54, 286, 30, "if path.exists():  True", "b");
    s += card(40, 114, 286, 30, "another program deletes it", "a");
    s += card(40, 174, 286, 30, "open(path)  raises anyway", "r");
    s += arr(183, 86, 183, 110) + arr(183, 146, 183, 170);
    s += note(183, 228, "two steps, a gap between", "r", "middle", 11);
    s += card(394, 54, 286, 30, "try: open(path)", "b");
    s += card(394, 114, 286, 30, "except FileNotFoundError:", "g");
    s += card(394, 174, 286, 30, "handle the missing file", "g");
    s += arr(537, 86, 537, 110) + arr(537, 146, 537, 170);
    s += note(537, 228, "one step, one answer", "g", "middle", 11);
    return s;
}, "If the action can fail, handle the failure even when a check passed", "b"),
    });

    /* Topic 15: Files, Paths and Text Encoding */
    Object.assign(DIAGRAMS, {
"t15-buffer": diagram("A Small Write Waits in a Buffer", 250, () => {
    let s = card2(20, 56, 170, 56, "your program", 'f.write("rent\\n")', "b");
    s += arr(194, 84, 266, 84, "a") + mid(230, 74, "write", "a");
    s += card2(270, 56, 170, 56, "buffer", "holds 'rent\\n'", "a");
    s += arr(444, 84, 526, 84, "g") + mid(485, 74, "flush", "g");
    s += card2(530, 56, 170, 56, "the file", "empty until then", "s");
    s += mid(105, 140, "Python code") + mid(355, 140, "memory, lost if the", "w") + mid(355, 156, "process is killed", "w") + mid(615, 140, "stays after the", "") + mid(615, 156, "program ends");
    s += pill(270, 170, 430, 26, "flush happens at f.flush(), at close, or when full", "g");
    return s;
}, "Leaving the with block closes the file, and closing writes out what is left", "g"),

"t15-modes": diagram("The Mode Decides What Happens to Old Content", 290, () => {
    let s = txt(100, 30, "old file", C.muted, 10.6) + txt(286, 30, "open and write", C.muted, 10.6) + txt(560, 30, "file afterwards", C.muted, 10.6);
    const row = (y, mode, code, after, k, why) => {
        s += card(40, y, 120, 32, "rent\\n", "s");
        s += arr(164, y + 16, 208, y + 16, k);
        s += card2(212, y - 3, 150, 40, mode, code, k);
        s += arr(366, y + 16, 410, y + 16, k);
        s += card(414, y, 150, 32, after, k);
        s += note(576, y + 20, why, k);
    };
    row(44, 'mode "a"', 'write "bus\\n"', "rent\\nbus\\n", "g", "added at end");
    row(92, 'mode "w"', 'write "bus\\n"', "bus\\n", "r", "old text gone");
    row(140, 'mode "r+"', 'write "RE"', "REnt\\n", "a", "overwritten");
    row(188, 'mode "x"', "open only", "rent\\n", "b", "FileExistsError");
    return s;
}, 'Use "a" to keep, "w" to replace, "x" to refuse an existing file', "a"),

"t15-read-ways": diagram("A Loop Holds One Line, read() Holds Everything", 268, () => {
    let s = panel(14, 12, 338, 196, "for line in f", "g");
    s += card(32, 58, 130, 28, "rent", "s") + card(32, 92, 130, 28, "groceries", "a") + card(32, 126, 130, 28, "coffee", "s");
    s += mid(97, 176, "file on disk");
    s += arr(166, 106, 208, 106, "a");
    s += card2(212, 84, 122, 46, "in memory", "groceries\\n", "g");
    s += mid(273, 152, "one line", "g") + mid(273, 168, "at a time", "g");
    s += panel(368, 12, 338, 196, "text = f.read()", "b");
    s += card(386, 58, 110, 28, "rent", "a") + card(386, 92, 110, 28, "groceries", "a") + card(386, 126, 110, 28, "coffee", "a");
    s += mid(441, 176, "file on disk");
    s += arr(500, 106, 538, 106, "a");
    s += box(542, 58, 146, 96, "b");
    s += mid(615, 84, "in memory", "w") + mid(615, 104, "rent\\n", "b") + mid(615, 120, "groceries\\n", "b") + mid(615, 136, "coffee\\n", "b");
    s += mid(615, 176, "every line");
    return s;
}, "Loop for large files; read() only when you need the whole text at once", "g"),

"t15-encoding": diagram("A File Holds Bytes, So Reader and Writer Must Agree", 262, () => {
    let s = card2(20, 80, 120, 50, "str in Python", "'é'", "b");
    s += arr(144, 105, 232, 105, "a") + mid(188, 95, "encode", "a") + mid(188, 122, "UTF-8");
    s += txt(304, 66, "bytes on disk", C.muted, 10.6);
    s += cells(["C3", "A9"], 236, 89, 68, { k: "p" });
    s += arr(378, 98, 470, 56, "g") + note(386, 46, "decode UTF-8", "g");
    s += arr(378, 112, 470, 172, "r") + note(360, 178, "decode cp1252", "r");
    s += card2(474, 30, 150, 46, "right", "'é'", "g");
    s += card2(474, 154, 150, 46, "wrong, no error", "'Ã©'", "r");
    s += note(636, 58, "1 character", "g") + note(636, 182, "2 characters", "r");
    return s;
}, 'The bytes carry no label: name the codec with encoding="utf-8"', "a"),

"t15-path-parts": diagram("One Path, Several Named Parts", 270, () => {
    let s = card(40, 34, 130, 34, "data", "b") + txt(190, 57, "/", C.text, 16) + card(210, 34, 130, 34, "2026", "b") + txt(360, 57, "/", C.text, 16);
    s += card(380, 34, 150, 34, "expenses", "g") + card(532, 34, 80, 34, ".csv", "a");
    s += seg(40, 80, 340, 80, "p") + mid(190, 98, "parent = data/2026", "p");
    s += seg(380, 80, 530, 80, "g") + mid(455, 98, "stem = expenses", "g");
    s += seg(532, 80, 612, 80, "a") + mid(572, 98, "suffix = .csv", "a");
    s += seg(380, 112, 612, 112, "b") + mid(496, 130, "name = expenses.csv", "b");
    s += txt(40, 168, "parts", C.muted, 11, "start");
    s += cells(["'data'", "'2026'", "'expenses.csv'"], 100, 148, 130, { k: "b" });
    s += note(100, 204, 'built with  Path("data") / "2026" / "expenses.csv"', "w");
    return s;
}, "These attributes read only the text: the file need not exist", "b"),
    });

    /* Topic 16: Modules, Imports and the Standard Library */
    Object.assign(DIAGRAMS, {
"t16-two-forms": diagram("The Two Forms Bind Different Names", 262, () => {
    let s = panel(14, 12, 340, 192, "import money", "b");
    s += card(30, 74, 90, 30, "money", "a") + arr(124, 89, 176, 89, "a");
    s += card2(180, 62, 156, 54, "module money", "RATES, to_eur", "b");
    s += note(30, 152, "you write money.to_eur(12, \"USD\")", "w") + note(30, 176, "the name to_eur is not created");
    s += panel(366, 12, 340, 192, "from money import to_eur", "p");
    s += card(382, 74, 90, 30, "to_eur", "a") + arr(476, 89, 528, 89, "a");
    s += card2(532, 62, 156, 54, "function", "money.to_eur", "p");
    s += note(382, 152, "you write to_eur(12, \"USD\")", "w") + note(382, 176, "the name money is not created");
    return s;
}, "Both forms run the whole file once. They differ only in the name you get.", "b"),

"t16-once": diagram("Only the First Import Runs the File", 286, () => {
    let s = card(24, 34, 140, 34, "import rates", "b") + arr(168, 51, 204, 51, "a");
    s += card2(208, 28, 156, 46, "in sys.modules?", "look up \"rates\"", "p");
    s += arr(368, 51, 524, 51, "g") + tag(444, 45, "yes: reuse it", "g");
    s += card(528, 34, 168, 34, "bind the name", "g");
    s += arr(286, 78, 286, 116, "a") + note(296, 100, "no: first time", "a");
    s += card2(208, 120, 156, 46, "find the file", "rates.py", "a") + arr(368, 143, 404, 143, "a");
    s += card2(408, 120, 130, 46, "store module", "still empty", "a") + arr(542, 143, 562, 143, "a");
    s += card2(566, 120, 130, 46, "run the file", "top to bottom", "a");
    s += arr(631, 116, 631, 72, "g");
    s += note(24, 196, "1st import rates  → prints \"running rates.py\"", "w");
    s += note(24, 218, "2nd import rates  → prints nothing", "w");
    return s;
}, "One module name, one module object, for the whole program run.", "g"),

"t16-main-guard": diagram("A File Can Tell How It Was Started", 270, () => {
    let s = panel(14, 12, 340, 198, "python report.py", "g");
    s += card(30, 56, 308, 30, "__name__ is \"__main__\"", "g") + arr(184, 90, 184, 116, "g");
    s += card(30, 120, 308, 30, "if __name__ == \"__main__\":  True", "g") + arr(184, 154, 184, 166, "g");
    s += card(30, 170, 308, 28, "main() runs and prints", "g");
    s += panel(366, 12, 340, 198, "import report", "s");
    s += card(382, 56, 308, 30, "__name__ is \"report\"", "b") + arr(536, 90, 536, 116, "s");
    s += card(382, 120, 308, 30, "if __name__ == \"__main__\":  False", "r") + arr(536, 154, 536, 166, "s");
    s += card(382, 170, 308, 28, "only the functions are defined", "s");
    return s;
}, "Definitions at the top, actions under the guard: safe to import.", "g"),

"t16-search": diagram("The First Match Wins", 276, () => {
    let s = note(24, 32, "import random, when your folder holds a random.py", "w");
    const step = (x, label, sub, k) => card2(x, 56, 138, 52, label, sub, k);
    s += step(24, "sys.modules", "not loaded yet", "s") + arr(166, 82, 198, 82, "a");
    s += step(202, "built-in, frozen", "not there", "s") + arr(344, 82, 376, 82, "a");
    s += step(380, "your folder", "random.py found", "r") + arr(522, 82, 554, 82, "s", "5 4");
    s += step(558, "stdlib folder", "never reached", "s");
    s += note(380, 132, "search stops here", "r");
    s += note(24, 166, "sys.path, in order:", "w");
    s += cells(["script folder", "PYTHONPATH", "stdlib", "site-packages"], 24, 176, 168, { hl: { 0: "a" } });
    return s;
}, "Never name your file after a standard module.", "r"),

"t16-package": diagram("A Dot in the Name Follows a Folder", 262, () => {
    let s = card(30, 34, 160, 32, "project/", "s");
    s += seg(60, 66, 60, 172) + seg(60, 98, 94, 98) + seg(60, 172, 94, 172);
    s += card(98, 82, 140, 32, "book/", "p");
    s += seg(128, 114, 128, 164, "s") + seg(128, 130, 158, 130) + seg(128, 164, 158, 164);
    s += card(162, 116, 140, 28, "__init__.py", "b") + card(162, 150, 140, 28, "money.py", "g");
    s += card(98, 180, 140, 24, "spendbook.py", "s");
    s += note(360, 58, "import book.money", "w");
    s += card2(360, 72, 156, 46, "1. book", "runs __init__.py", "b") + arr(520, 95, 544, 95, "a");
    s += card2(548, 72, 148, 46, "2. book.money", "runs money.py", "g");
    s += note(360, 150, "binds the name book, so you write", "");
    s += card(360, 162, 336, 32, "book.money.USD  → 0.90", "g");
    return s;
}, "The parent package is loaded first, then the module inside it.", "p"),

"t16-toolbox": diagram("Pick the Module by the Job", 290, () => {
    const rows = [
        ["numbers", "math  statistics  decimal  random", "a"],
        ["dates", "datetime", "b"],
        ["files and data", "pathlib  csv  json", "g"],
        ["containers", "collections  itertools  functools", "p"],
        ["text", "re", "b"],
        ["system", "os  sys", "s"],
    ];
    let s = "";
    rows.forEach(([job, mods, k], i) => {
        const y = 16 + i * 37;
        s += card(30, y, 180, 28, job, "s") + arr(214, y + 14, 266, y + 14, k) + card(270, y, 420, 28, mods, k);
    });
    return s;
}, "Look in the standard library before you write your own helper.", "g"),
    });

    /* Topic 17: Classes and Objects */
    Object.assign(DIAGRAMS, {
"t17-construct": diagram("Calling a Class Builds, Then Fills", 228, () => {
    let s = card2(20, 62, 180, 52, 'Expense(3, "3.20",', 'and "coffee")', "a");
    s += arr(204, 88, 260, 88, "a");
    s += note(266, 30, "1. a new, empty object", "w");
    s += card2(264, 62, 130, 52, "Expense", "no attributes", "s");
    s += arr(398, 88, 478, 88, "a") + mid(438, 80, "__init__", "a");
    s += note(482, 30, "2. __init__ fills self", "w");
    s += panel(482, 42, 218, 126, "Expense object", "g");
    s += note(496, 92, "id        3") + note(496, 114, "amount    Decimal('3.20')") + note(496, 136, "category  'coffee'");
    s += note(20, 150, "3. the call hands you the filled object", "g");
    return s;
}, "__init__ does not create the object. It receives it as self and fills it.", "a"),

"t17-lookup": diagram("A Read Falls Back to the Class", 280, () => {
    let s = card2(270, 16, 190, 50, "class Budget", "warn_at = 90", "p");
    s += card2(60, 130, 190, 50, "food", "warn_at = 75", "g");
    s += card2(470, 130, 190, 50, "cup", "(nothing stored)", "s");
    s += arr(196, 126, 290, 70, "s", "5 4") + arr(534, 126, 440, 70, "a");
    s += mid(155, 200, "food.warn_at → 75", "g") + mid(155, 216, "found on the object");
    s += mid(565, 200, "cup.warn_at → 90", "a") + mid(565, 216, "not on cup, so ask the class");
    return s;
}, "The object's own value wins. The class answers only when the object cannot.", "b"),

"t17-bound": diagram("A Bound Method Remembers Its Object", 238, () => {
    let s = card2(20, 24, 180, 50, "class Expense", "function label", "p");
    s += card2(20, 116, 180, 50, "coffee", "amount = '3.20'", "b");
    s += panel(282, 40, 190, 118, "coffee.label", "a");
    s += note(298, 92, "__func__ = label", "p") + note(298, 114, "__self__ = coffee", "b") + note(298, 136, "nothing runs yet");
    s += arr(204, 50, 278, 82, "p") + arr(204, 140, 278, 118, "b");
    s += arr(476, 98, 526, 98, "a") + mid(501, 90, "()", "a");
    s += card2(530, 72, 170, 52, "label(coffee)", "'3.20 EUR'", "g");
    return s;
}, "obj.method(x) runs the class's function with obj put in front of x", "a"),

"t17-repr-str": diagram("One Object, Two Text Views", 250, () => {
    let s = card(20, 40, 150, 40, "print(a)", "b") + card(20, 92, 150, 40, 'f"{a}"', "b");
    s += card(20, 158, 150, 36, "print([a])", "a");
    s += card2(300, 62, 120, 50, "__str__", "for readers", "g");
    s += card2(300, 148, 120, 50, "__repr__", "for developers", "p");
    s += arr(174, 60, 296, 78, "g") + arr(174, 112, 296, 96, "g") + arr(174, 176, 296, 174, "a");
    s += arr(424, 87, 488, 87, "g") + arr(424, 173, 488, 173, "p");
    s += card(492, 68, 208, 38, "3.20 EUR", "g") + card(492, 154, 208, 38, "[Money('3.20', 'EUR')]", "p");
    s += arr(360, 116, 360, 144, "s", "5 4") + note(372, 134, "if __str__ is missing");
    return s;
}, "Write __repr__ first: it also serves str() until you add __str__", "p"),

"t17-super": diagram("The Search Goes Up, Child First", 296, () => {
    let s = card2(30, 20, 250, 44, "object", "default __repr__, __eq__", "s");
    s += card2(30, 100, 250, 48, "Expense", "__init__  cost  summary", "b");
    s += card2(30, 188, 250, 48, "SharedExpense", "__init__  cost  summary", "a");
    s += arr(155, 184, 155, 152, "s") + arr(155, 96, 155, 68, "s");
    s += note(330, 204, "1. share.summary() starts here", "a") + arr(326, 200, 284, 208, "a");
    s += note(330, 112, "2. super().summary() jumps here", "b") + arr(326, 108, 284, 116, "b");
    s += note(330, 146, "3. it calls self.cost()", "w") + note(330, 164, "self is still the SharedExpense,");
    s += note(330, 180, "so the child's cost runs: 13.90", "g");
    return s;
}, "super() moves one step up. self never changes on the way.", "a"),

"t17-property": diagram("A Setter Guards Every Write", 262, () => {
    let s = panel(14, 12, 338, 194, "book.amount = 40", "g");
    s += card(34, 58, 120, 34, "setter", "p") + arr(158, 75, 208, 75, "g") + card2(212, 52, 122, 46, "_amount", "40", "g");
    s += note(34, 124, "40 > 0, so it is stored") + note(34, 146, "book.amount reads _amount", "g");
    s += panel(368, 12, 338, 194, "book.amount = -5", "r");
    s += card(388, 58, 120, 34, "setter", "p") + arr(512, 75, 562, 75, "r") + card2(566, 52, 122, 46, "ValueError", "raised", "r");
    s += note(388, 124, "-5 <= 0, so nothing is stored") + note(388, 146, "_amount still holds 40", "g");
    return s;
}, "Callers write plain assignment. The check runs every time, even from __init__.", "g"),

"t17-compose": diagram("Inheriting Exposes Everything", 270, () => {
    let s = panel(14, 12, 338, 202, "class Ledger(list)", "r");
    s += card(34, 58, 190, 32, 'append("oops")', "r") + card(34, 98, 190, 32, "clear()", "r") + card(34, 138, 190, 32, "add(3.20)", "g");
    s += note(240, 78, "gets in", "r") + note(240, 118, "gets in", "r") + note(240, 158, "checked", "g");
    s += note(34, 196, "every list method is public");
    s += panel(368, 12, 338, 202, "Ledger has a list", "g");
    s += card(388, 58, 150, 32, "add(3.20)", "g") + card(388, 100, 150, 32, "total()", "g");
    s += card2(566, 74, 122, 46, "_amounts", "a list", "s");
    s += arr(542, 74, 562, 88, "g") + arr(542, 116, 562, 106, "g");
    s += note(388, 164, "no append(), no clear()", "g") + note(388, 196, "only what you wrote is offered");
    return s;
}, "Use 'has a' to borrow an object. Use 'is a' only when it can stand in fully.", "g"),
    });

    /* Topic 18: Dataclasses and Enums */
    Object.assign(DIAGRAMS, {
"t18-generated-methods": diagram("Three Fields, Three Methods Written for You", 256, () => {
    let s = panel(14, 12, 224, 182, "class Expense", "b");
    s += card(30, 56, 192, 30, "id: int", "b") + card(30, 94, 192, 30, "amount: Decimal", "b") + card(30, 132, 192, 30, 'note: str = ""', "b");
    s += card(286, 88, 116, 44, "@dataclass", "p") + arr(242, 110, 282, 110, "a");
    const rows = [[14, "__init__", "Expense(3, Decimal('3.20'))"], [80, "__repr__", "Expense(id=3, amount=..."], [146, "__eq__", "a == b, field by field"]];
    rows.forEach(([y, name, sub]) => {
        s += arr(406, 110, 458, y + 23, "a") + card2(462, y, 244, 48, name, sub, "g");
    });
    return s;
}, "You list the fields once; the three methods follow the same order", "g"),

"t18-default-factory": diagram("A Factory Builds a New Dict for Every Object", 272, () => {
    let s = panel(14, 12, 336, 204, "one default object", "r");
    s += card(32, 66, 100, 32, "mira", "b") + card(32, 130, 100, 32, "draft", "b");
    s += card2(212, 94, 122, 46, "{'coffee': 10}", "shared", "r");
    s += arr(136, 82, 208, 110, "r") + arr(136, 146, 208, 124, "r");
    s += mid(182, 196, "draft changed without asking", "r");
    s += panel(370, 12, 336, 204, "default_factory=dict", "g");
    s += card(388, 66, 100, 32, "mira", "b") + card(388, 130, 100, 32, "draft", "b");
    s += card2(568, 59, 122, 46, "{'coffee': 10}", "its own", "g") + card2(568, 123, 122, 46, "{}", "its own", "g");
    s += arr(492, 82, 564, 82, "g") + arr(492, 146, 564, 146, "g");
    s += mid(538, 196, "dict() ran once per object", "g");
    return s;
}, "A value is made once; a factory is called each time", "g"),

"t18-frozen-hash": diagram("Only a Frozen Record Can Go in a Set", 272, () => {
    let s = card(20, 84, 140, 36, "eq=True ?", "p");
    s += arr(90, 124, 90, 160, "s") + tag(90, 146, "no", "w");
    s += card2(14, 164, 186, 48, "hash by identity", "== means same object", "s");
    s += arr(164, 102, 266, 102, "a") + tag(214, 94, "yes", "w");
    s += card(270, 84, 160, 36, "frozen=True ?", "p");
    s += arr(434, 92, 490, 52, "s") + tag(452, 60, "no", "w");
    s += arr(434, 112, 490, 152, "a") + tag(452, 148, "yes", "w");
    s += card2(494, 24, 212, 50, "__hash__ = None", "set(rows): TypeError", "r");
    s += card2(494, 132, 212, 50, "hash of the fields", "works in a set", "g");
    return s;
}, "A value that can change must not serve as a key", "a"),

"t18-enum-lookup": diagram("Two Ways to Reach One Member", 236, () => {
    let s = card2(20, 24, 190, 48, '"coffee"', "a value, from a file", "b");
    s += card2(20, 116, 190, 48, '"COFFEE"', "a name, from code", "b");
    s += card2(494, 70, 212, 52, "Category.COFFEE", "one object", "g");
    s += arr(214, 48, 490, 86, "a") + tag(346, 66, "Category(...)", "a");
    s += arr(214, 140, 490, 106, "a") + tag(346, 124, "Category[...]", "a");
    s += note(20, 94, "unknown value: ValueError", "r") + note(20, 182, "unknown name: KeyError", "r");
    return s;
}, "Call it with a value, index it with a name", "b"),

"t18-string-vs-enum": diagram("A Typo Is Silent as a String", 258, () => {
    let s = card2(14, 76, 150, 48, '"cofee"', "expense id 7", "a");
    s += arr(168, 90, 250, 50, "r") + arr(168, 110, 250, 154, "g");
    s += card2(254, 24, 180, 48, "totals[word]", "any string is a key", "r");
    s += card2(254, 130, 180, 48, "Category(word)", "listed values only", "g");
    s += arr(438, 48, 514, 48, "r") + arr(438, 154, 514, 154, "g");
    s += card2(518, 24, 188, 48, "coffee 6.70", "cofee 3.20", "r");
    s += card2(518, 130, 188, 48, "ValueError", "at the bad row", "g");
    s += mid(612, 92, "report is wrong", "r") + mid(612, 198, "file gets fixed", "g");
    return s;
}, "Check words where they enter the program, not where they are used", "a"),
    });

    /* Topic 19: Virtual Environments and pip */
    Object.assign(DIAGRAMS, {
"t19-shared-vs-own": diagram("One Folder per Project Ends the Version Fight", 262, () => {
    let s = panel(14, 12, 336, 196, "ONE SHARED FOLDER", "r");
    s += card2(30, 62, 130, 44, "spendbook", "needs 1.x", "b") + card2(204, 62, 130, 44, "old script", "needs 2.x", "p");
    s += arr(95, 108, 150, 142, "s") + arr(269, 108, 214, 142, "s");
    s += card2(100, 144, 164, 44, "site-packages", "tinyrates 2.0.0", "r");
    s += mid(182, 204, "spendbook breaks", "r");
    s += panel(370, 12, 336, 196, "ONE ENVIRONMENT EACH", "g");
    s += card2(386, 62, 130, 44, "spendbook", "needs 1.x", "b") + card2(560, 62, 130, 44, "old script", "needs 2.x", "p");
    s += arr(451, 108, 451, 140, "g") + arr(625, 108, 625, 140, "g");
    s += card2(386, 144, 130, 44, ".venv", "tinyrates 1.3.0", "g") + card2(560, 144, 130, 44, ".venv", "tinyrates 2.0.0", "g");
    s += mid(538, 204, "both run", "g");
    return s;
}, "A folder holds one version of a name, so give each project its own folder", "g"),
"t19-inside-venv": diagram("An Environment Is a Small Folder That Points Back", 282, () => {
    let s = panel(14, 12, 430, 214, "spendbook/.venv/", "b");
    s += card(30, 56, 190, 32, "pyvenv.cfg", "a") + note(234, 76, "home = where the base is");
    s += card(30, 96, 190, 32, "bin/python", "p") + note(234, 116, "link to the base python");
    s += card(30, 136, 190, 32, "bin/pip  bin/activate", "p") + note(234, 156, "commands");
    s += card(30, 176, 190, 32, "lib/.../site-packages", "g") + note(234, 196, "your installs", "g");
    s += panel(510, 12, 196, 214, "BASE PYTHON", "s");
    s += card(526, 74, 164, 32, "interpreter", "s") + card(526, 120, 164, 32, "standard library", "s") + card2(526, 166, 164, 44, "site-packages", "not seen by .venv", "s");
    s += arr(446, 72, 506, 72, "a") + mid(476, 64, "home", "a");
    return s;
}, "The interpreter and standard library are shared; installed packages are not", "b"),
"t19-path-lookup": diagram("Activation Only Changes Which python Comes First", 270, () => {
    let s = note(20, 30, "PATH is searched left to right. You typed: python", "w");
    s += note(20, 66, "before activate");
    s += card2(150, 48, 200, 44, "/usr/local/bin", "python: first match", "a") + arr(354, 70, 396, 70, "s") + card2(400, 48, 200, 44, "/usr/bin", "not reached", "s");
    s += note(20, 146, "after activate");
    s += card2(150, 128, 170, 44, ".venv/bin", "first match", "g") + arr(324, 150, 356, 150, "s") + card2(360, 128, 170, 44, "/usr/local/bin", "not reached", "s") + arr(534, 150, 556, 150, "s") + card2(560, 128, 146, 44, "/usr/bin", "not reached", "s");
    s += note(150, 200, "activate adds this one entry at the front; deactivate removes it", "g");
    return s;
}, "Or skip activation: .venv/bin/python names the environment directly", "g"),
"t19-install-flow": diagram("One Install Can Bring Several Packages", 262, () => {
    let s = card2(14, 78, 150, 48, "you", "install tinyreport", "a");
    s += arr(168, 102, 236, 102, "a");
    s += panel(240, 12, 200, 196, "INDEX (PyPI)", "p");
    s += card2(256, 56, 168, 48, "tinyreport 1.0.0", "Requires: tinyrates", "p") + card(256, 144, 168, 40, "tinyrates 1.3.0", "p");
    s += arr(340, 106, 340, 140, "p") + note(348, 128, "needs");
    s += arr(444, 102, 512, 102, "g") + mid(478, 94, "pip", "g");
    s += panel(516, 12, 190, 196, "site-packages", "g");
    s += card(532, 72, 158, 34, "tinyreport 1.0.0", "g") + card(532, 122, 158, 34, "tinyrates 1.3.0", "g");
    return s;
}, "Uninstalling tinyreport later would leave tinyrates behind", "a"),
"t19-specifiers": diagram("Each Specifier Draws a Range, and pip Takes the Newest", 300, () => {
    const xs = [250, 340, 430, 530, 640];
    const names = ["1.2.0", "1.2.5", "1.3.0", "2.0.0", "2.1.0a1"];
    let s = "";
    names.forEach((v, i) => { s += mid(xs[i], 28, v, i === 4 ? "" : "w"); });
    s += mid(640, 44, "pre-release");
    const rows = [["~=1.2.0", 2, 1], ["~=1.2", 3, 2], [">=1.2,<2", 3, 2], [">=1.2", 4, 3]];
    rows.forEach(([spec, count, pick], r) => {
        const y = 56 + r * 46;
        s += txt(20, y + 19, spec, C.text, 12, "start");
        xs.forEach((x, i) => {
            if (i === 4) s += card(x - 38, y, 76, 30, "skipped", "s", 10);
            else if (i === pick) s += card(x - 38, y, 76, 30, "picked", "g", 10.6);
            else if (i < count) s += card(x - 38, y, 76, 30, "fits", "b", 10.6);
            else s += card(x - 38, y, 76, 30, "out", "r", 10.6);
        });
    });
    return s;
}, "~= stops at the next step up; a bare >= has no ceiling", "a"),
"t19-two-files": diagram("pyproject.toml Says What Fits, requirements.txt Says What You Got", 270, () => {
    let s = panel(14, 12, 320, 200, "pyproject.toml", "b");
    s += card(30, 62, 288, 34, "tinyrates>=1.2,<2", "b") + note(30, 122, "written by you") + note(30, 142, "a range: room to upgrade") + note(30, 162, "describes the project");
    s += panel(386, 12, 320, 200, "requirements.txt", "g");
    s += card(402, 62, 288, 34, "tinyrates==1.3.0", "g") + note(402, 122, "written by pip freeze") + note(402, 142, "an exact pin: same again") + note(402, 162, "describes one environment");
    s += arr(336, 80, 382, 80, "a") + mid(360, 70, "pip", "a");
    return s;
}, "Commit these files to Git, never the .venv folder", "g"),
"t19-refusal": diagram("pip Refuses Only Outside an Environment with a Marker", 280, () => {
    let s = card(14, 96, 130, 40, "pip install", "b");
    s += arr(148, 116, 196, 116, "a");
    s += card2(200, 94, 180, 44, "in a virtual env?", "prefix differs?", "p");
    s += arr(384, 116, 452, 116, "a") + mid(418, 108, "no", "a");
    s += card2(456, 94, 180, 44, "marker file?", "EXTERNALLY-MANAGED", "p");
    s += arr(290, 92, 290, 56, "g") + note(300, 78, "yes", "g");
    s += card(200, 16, 180, 36, "install", "g");
    s += arr(546, 92, 546, 56, "g") + note(556, 78, "no", "g");
    s += card(456, 16, 180, 36, "install", "g");
    s += arr(546, 140, 546, 180, "r") + note(556, 164, "yes", "r");
    s += card2(426, 182, 240, 44, "refuse", "externally-managed-environment", "r");
    return s;
}, "The answer to the refusal is a virtual environment, not sudo", "r"),
    });

    /* Topic 20: Reading Tracebacks and Debugging */
    Object.assign(DIAGRAMS, {
"t20-anatomy": diagram("Read a Traceback from the Last Line Upwards", 300, () => {
    let s = box(16, 12, 446, 228, "s");
    const line = (y, text, fill, size = 11) => txt(30, y, text, fill, size, "start");
    s += line(34, "Traceback (most recent call last):", C.muted);
    s += line(58, "File \"spendbook.py\", line 13, in <module>", C.text);
    s += line(76, "    print(total(rows))", C.muted);
    s += line(104, "File \"spendbook.py\", line 8, in total", C.text);
    s += line(122, "    result += read_amount(row[\"amount\"])", C.muted);
    s += line(150, "File \"spendbook.py\", line 2, in read_amount", C.text);
    s += line(168, "    return float(text)", C.muted);
    s += line(204, "ValueError: could not convert string to", C.text, 12);
    s += line(222, "float: '42,50'", C.text, 12);
    s += pill(530, 193, 174, 32, "1  what, and which value", "r") + arr(526, 209, 470, 209, "r");
    s += pill(530, 144, 174, 32, "2  line that raised", "a") + arr(526, 160, 470, 160, "a");
    s += pill(530, 98, 174, 32, "3  who called it", "b") + arr(526, 114, 470, 114, "b");
    s += pill(530, 52, 174, 32, "4  where it began", "b") + arr(526, 68, 470, 68, "b");
    return s;
}, "Bottom line first, then go up one call at a time", "a"),

"t20-two-times": diagram("A Syntax Error Stops the File Before Line 1 Runs", 262, () => {
    let s = panel(14, 12, 336, 190, "WHILE READING THE FILE", "r");
    s += card(30, 56, 180, 28, "print(\"start\")", "s") + card(30, 92, 180, 28, "if total > 1400", "r");
    s += pill(230, 92, 104, 28, "no colon", "r");
    s += note(30, 148, "SyntaxError: expected ':'", "r");
    s += note(30, 174, "output: nothing at all", "w");
    s += panel(370, 12, 336, 190, "WHILE RUNNING IT", "a");
    s += card(386, 56, 180, 28, "print(\"start\")", "g") + card(386, 92, 180, 28, "amounts[3]", "r");
    s += pill(586, 56, 104, 28, "ran", "g") + pill(586, 92, 104, 28, "raised", "r");
    s += note(386, 148, "IndexError: list index ...", "r");
    s += note(386, 174, "output: start", "w");
    return s;
}, "Earlier output appears only when the whole file could be read", "a"),

"t20-repr": diagram("Only the repr Shows Quotes and Spaces", 250, () => {
    let s = note(24, 28, "the value", "w") + note(268, 28, "print(x) shows", "w") + note(478, 28, "f\"{x=}\" shows", "w");
    const row = (y, what, plain, rep, k) => card(24, y, 200, 32, what, "s") + card(268, y, 166, 32, plain, "b") + card(478, y, 218, 32, rep, k);
    s += row(42, "a float", "3.2", "x=3.2", "g");
    s += row(86, "text, not a number", "3.2", "x='3.2'", "a");
    s += row(130, "text with a space", "3.2", "x='3.2 '", "a");
    s += mid(351, 186, "all three look alike", "r") + mid(587, 186, "all three differ", "g");
    return s;
}, "When two values look equal but act differently, print them with =", "b"),

"t20-moves": diagram("n, s and c Differ in How Far They Run", 290, () => {
    let s = card2(250, 14, 220, 46, "line 10: print(total(coffee))", "you are paused here", "a");
    s += arr(290, 64, 130, 112, "b") + arr(360, 64, 360, 112, "p") + arr(430, 64, 590, 112, "g");
    s += tag(196, 90, "n  next", "b") + tag(360, 90, "s  step", "p") + tag(524, 90, "c  continue", "g");
    s += card2(20, 116, 210, 50, "after the whole call", "total() runs unseen", "b");
    s += card2(255, 116, 210, 50, "inside total()", "stops at line 1", "p");
    s += card2(490, 116, 210, 50, "next breakpoint", "or the program ends", "g");
    s += mid(125, 192, "use when you trust the call") + mid(360, 192, "use when you doubt it") + mid(595, 192, "use when you have seen enough");
    return s;
}, "Next goes over a call, step goes into it", "b"),

"t20-method": diagram("Each Step Narrows Where the Bug Can Be", 292, () => {
    let s = card2(20, 24, 196, 50, "1 reproduce", "same input, same crash", "b");
    s += card2(262, 24, 196, 50, "2 read", "'42,50' is rejected", "b");
    s += card2(504, 24, 196, 50, "3 shrink", "12 rows down to 1", "b");
    s += card2(504, 132, 196, 50, "4 check", "print(f\"{text=}\")", "p");
    s += card2(262, 132, 196, 50, "5 fix", "one change only", "a");
    s += card2(20, 132, 196, 50, "6 test", "assert it stays fixed", "g");
    s += arr(220, 49, 258, 49, "b") + arr(462, 49, 500, 49, "b") + arr(602, 78, 602, 128, "b");
    s += arr(500, 157, 462, 157, "a") + arr(258, 157, 220, 157, "g");
    s += curve("M360 186 Q470 226 586 188", "r", "5 4") + mid(470, 228, "still failing? check again", "r");
    return s;
}, "Change code only after you have seen the wrong value", "g"),
    });

    /* Topic 21: Basic Recap */
    Object.assign(DIAGRAMS, {
"t21-map": diagram("Each Unit of Basic Stands on the One Before", 290, () => {
    const units = [
        ["1. First Steps", "b", ["run a file", "names, objects", "numbers, text", "if and loops"], "topics 1-6"],
        ["2. Collections", "p", ["list", "tuple", "dict, set", "comprehension"], "topics 7-11"],
        ["3. Programs", "a", ["functions, scope", "exceptions", "files", "modules"], "topics 12-16"],
        ["4. Own Types", "g", ["class", "dataclass, enum", "venv and pip", "traceback"], "topics 17-20"],
    ];
    let s = "";
    units.forEach(([title, k, items, range], i) => {
        const x = 14 + i * 179;
        s += panel(x, 12, 155, 222, title, k);
        items.forEach((item, j) => { s += card(x + 10, 54 + j * 36, 135, 28, item, k); });
        s += mid(x + 77, 218, range, k);
        if (i < 3) s += arr(x + 157, 123, x + 176, 123, "s");
    });
    return s;
}, "Stuck in a later unit? Check the idea it rests on, one step to the left.", "b"),

"t21-names": diagram("One Append, and Only Some Names See It", 344, () => {
    let s = note(20, 28, "backup = ledger", "a") + note(20, 44, "separate = ledger.copy()", "a") + note(20, 60, "ledger.append(3.20)", "a");
    s += card(20, 80, 100, 32, "ledger", "b") + card(20, 122, 100, 32, "backup", "b");
    s += card(20, 236, 100, 32, "separate", "a");
    const X = [300, 420, 540];
    s += note(248, 80, "list 1: three slots", "g");
    s += box(248, 90, 348, 46, "g");
    X.forEach((x, i) => { s += card(x - 40, 98, 80, 32, "slot " + i, i === 2 ? "a" : "g"); });
    s += arr(124, 96, 244, 107, "b") + arr(124, 138, 244, 121, "b");
    s += box(248, 229, 228, 46, "p");
    X.slice(0, 2).forEach((x, i) => { s += card(x - 40, 236, 80, 32, "slot " + i, "p"); });
    s += note(248, 291, "list 2: two slots", "p");
    s += arr(124, 252, 244, 252, "a");
    ["950.00", "42.50", "3.20"].forEach((v, i) => {
        s += pill(X[i] - 40, 168, 80, 28, v, i === 2 ? "a" : "b");
        s += arr(X[i], 133, X[i], 164, i === 2 ? "a" : "g");
        if (i < 2) s += arr(X[i], 233, X[i], 200, "p");
    });
    s += note(608, 111, "ledger, backup", "g") + note(608, 127, "see 3 items", "g");
    s += note(592, 250, "separate", "p") + note(592, 266, "sees 2 items", "p");
    return s;
}, "A shallow copy makes new slots, not new items. = makes neither.", "a"),
    });

    /* Topic 22: Namespaces, Scopes and Closures in Depth */
    Object.assign(DIAGRAMS, {
"t22-name-kinds": diagram("The Compiler Gives Each Name One Kind", 318, () => {
    let s = panel(14, 12, 214, 180, "the source", "s");
    const code = ["def outer():", "    a = 1", "    b = 2", "    def inner():", "        c = a + x"];
    code.forEach((line, i) => { s += txt(30 + (line.length - line.trim().length) * 7, 66 + i * 22, line.trim(), C.text, 11.5, "start"); });
    s += note(30, 182, "read as text, not run", "");
    s += arr(232, 102, 276, 102, "a") + mid(254, 92, "sort", "a");
    const rows = [
        ["b  in outer", "local", "bound here only", "b"],
        ["a  in outer", "cell", "bound here, inner uses it", "a"],
        ["a  in inner", "free", "bound in outer", "p"],
        ["x  in inner", "global", "no function binds it", "g"],
    ];
    rows.forEach(([name, kind, why, k], i) => {
        const y = 14 + i * 50;
        s += card(280, y, 116, 36, name, "s") + arr(400, y + 18, 436, y + 18, k) + card2(440, y, 266, 38, kind, why, k);
    });
    s += note(30, 232, "c is also local to inner: inner binds it.", "");
    return s;
}, "The kind is fixed at compile time. The value is found when the line runs.", "b"),

"t22-cell": diagram("Two Functions Share One Cell", 262, () => {
    let s = card2(26, 24, 150, 46, "inc", "__closure__[0]", "a") + card2(26, 134, 150, 46, "get", "__closure__[0]", "b");
    s += panel(292, 50, 150, 104, "cell for n", "p") + card(316, 98, 102, 36, "2", "g", 15);
    s += arr(180, 48, 288, 84, "a") + arr(180, 156, 288, 120, "b");
    s += mid(236, 46, "writes", "a") + mid(236, 168, "reads", "b");
    s += arr(446, 102, 516, 102, "s", "5 4") + card2(520, 79, 180, 46, "outer call", "already returned", "s");
    s += mid(481, 92, "made by", "");
    s += note(26, 208, "inc.__closure__[0] is get.__closure__[0]  ->  True", "g");
    return s;
}, "A closure holds the cell, so every holder sees the current value", "g"),

"t22-late-binding": diagram("Three Lambdas, One Variable", 290, () => {
    let s = panel(14, 12, 338, 220, "lambda: category", "r") + panel(368, 12, 338, 220, "lambda c=category: c", "g");
    const names = ["rent", "groceries", "coffee"];
    names.forEach((n, i) => {
        const y = 58 + i * 46;
        s += card(30, y, 92, 30, `f[${i}]`, "r") + arr(126, y + 15, 208, 119, "r");
        s += card(386, y, 92, 30, `f[${i}]`, "g") + arr(482, y + 15, 564, y + 15, "g") + card(568, y, 122, 30, `c = ${n}`, "g");
    });
    s += card2(212, 100, 126, 40, "category", "coffee", "a");
    s += mid(183, 214, "all three print coffee", "r") + mid(537, 214, "each prints its own", "g");
    return s;
}, "A free variable is read at call time; a default is stored at def time", "a"),

"t22-class-skip": diagram("A Method's Lookup Steps Over the Class", 292, () => {
    let s = card2(24, 40, 150, 46, "method()", "reads unit", "a");
    s += card2(214, 40, 150, 46, "class Report", 'unit = "class"', "s");
    s += card2(214, 130, 150, 46, "build()", 'unit = "function"', "g");
    s += card2(404, 130, 130, 46, "global", 'unit = "global"', "b");
    s += card2(570, 130, 130, 46, "built-in", "len, print", "b");
    s += mid(289, 28, "SKIPPED", "r");
    s += curve("M99 90 Q99 153 208 153", "a");
    s += mid(94, 176, "1. found here", "g");
    s += arr(368, 153, 400, 153, "s", "5 4") + arr(538, 153, 566, 153, "s", "5 4");
    s += note(404, 56, "to reach the class value:", "") + pill(404, 66, 190, 28, "self.unit", "p", 11.5);
    s += note(404, 208, "dashed: searched only if not found before", "");
    return s;
}, "Functions nest scopes; class bodies only hold attributes", "p"),

"t22-snapshot": diagram("In a Function, locals() Is a Copy", 266, () => {
    let s = panel(252, 60, 216, 130, "frame of demo()", "b") + card(282, 112, 156, 40, "slot v = 1", "b");
    s += card2(20, 40, 164, 46, "snapshot", '{"v": 99}', "a");
    s += card2(536, 40, 164, 46, "proxy", "frame.f_locals", "g");
    s += curve("M278 126 Q236 66 190 63", "s") + mid(214, 34, "1. locals() copies", "");
    s += note(20, 108, "2. snapshot['v'] = 99", "a") + note(20, 124, "slot stays 1", "a");
    s += arr(532, 72, 444, 116, "g") + note(542, 108, "proxy['v'] = 2", "g") + note(542, 124, "slot becomes 2", "g");
    return s;
}, "Writes to locals() are lost; f_locals writes through (3.13)", "a"),
    });

    /* Topic 23: The Data Model: Special Methods */
    Object.assign(DIAGRAMS, {
"t23-type-lookup": diagram("len() Looks Only at the Type", 300, () => {
    let s = panel(14, 12, 338, 232, "p.__len__()  you ask", "b");
    const steps = [["type(p).__getattribute__", "b"], ["instance and class dicts", "b"], ["not found: __getattr__", "a"], ["list answers: 3", "g"]];
    steps.forEach(([t, k], i) => {
        const y = 56 + i * 46;
        s += card(48, y, 270, 30, t, k);
        if (i < 3) s += arr(183, y + 30, 183, y + 42, "a");
    });
    s += panel(368, 12, 338, 232, "len(p)  Python asks", "p");
    s += card(402, 56, 270, 30, "type(p) is Proxy: no __len__", "p") + arr(537, 86, 537, 98, "a");
    s += card(402, 102, 270, 30, "base object: no __len__", "p") + arr(537, 132, 537, 144, "a");
    s += card(402, 148, 270, 30, "TypeError: has no len()", "r");
    s += mid(537, 204, "instance dict: skipped", "") + mid(537, 222, "__getattr__: never called", "r");
    return s;
}, "A special method must be defined in the class, not on the object", "a"),

"t23-text-forms": diagram("repr Is the Fallback of str and format", 268, () => {
    let s = "";
    s += card(14, 30, 180, 34, "print(m), str(m)", "b") + card(14, 100, 180, 34, "f\"{m}\", format(m)", "b") + card(14, 170, 180, 34, "repr(m), [m], {m!r}", "b");
    s += card2(270, 30, 170, 42, "__str__", "for readers", "p") + card2(270, 96, 170, 42, "__format__", "gets the spec", "p") + card2(510, 166, 170, 42, "__repr__", "for developers", "g");
    s += arr(194, 47, 266, 47, "a") + arr(194, 117, 266, 117, "a") + arr(194, 187, 506, 187, "g");
    s += arr(355, 96, 355, 76, "s", "5 4") + note(364, 89, "default");
    s += curve("M440 51 Q580 60 592 162", "s", "5 4") + note(588, 92, "if missing");
    return s;
}, "Write __repr__ first: str() and print() borrow it when __str__ is missing", "g"),

"t23-eq-hash": diagram("Equal Objects Must Share One Hash", 288, () => {
    let s = panel(14, 12, 338, 218, "__eq__ and __hash__", "g");
    s += card(30, 56, 140, 30, "Tag(\"Coffee\")", "b") + card(196, 56, 140, 30, "Tag(\"coffee\")", "b");
    s += mid(183, 106, "== is True", "g");
    s += arr(100, 86, 150, 134, "g") + arr(266, 86, 216, 134, "g");
    s += card(70, 138, 226, 32, "hash(\"coffee\")", "p") + arr(183, 170, 183, 184, "g");
    s += card(100, 188, 166, 30, "set: 1 entry", "g");
    s += panel(368, 12, 338, 218, "__eq__ only", "r");
    s += card(430, 56, 214, 30, "class Tag: def __eq__", "b") + arr(537, 86, 537, 104, "a");
    s += card(430, 108, 214, 30, "__hash__ = None", "a") + arr(537, 138, 537, 156, "a");
    s += card(430, 160, 214, 30, "{Tag(\"coffee\")}", "b") + arr(537, 190, 537, 200, "r");
    s += card(430, 204, 214, 22, "TypeError", "r");
    return s;
}, "Hash exactly what __eq__ compares, and only fields that never change", "g"),

"t23-reflected": diagram("NotImplemented Hands Over the Turn", 300, () => {
    let s = card(225, 12, 270, 30, "x OP y  (types differ)", "b");
    s += arr(360, 42, 360, 58, "a");
    s += card(225, 62, 270, 32, "x's method: x.__lt__(y)", "p");
    s += arr(360, 94, 360, 124, "a") + note(370, 113, "NotImplemented", "a");
    s += card(225, 128, 270, 32, "reflected: y.__gt__(x)", "p");
    s += arr(300, 160, 190, 206, "a") + arr(420, 160, 530, 206, "a");
    s += mid(360, 190, "NotImplemented again", "a");
    s += card2(60, 210, 250, 40, "< <= > >=", "TypeError", "r");
    s += card2(410, 210, 250, 40, "== and !=", "compare identity", "g");
    s += card2(544, 62, 162, 44, "any other value", "is the result", "g") + arr(495, 78, 540, 78, "g");
    return s;
}, "Return NotImplemented, never raise it, so the other operand gets a turn", "a"),

"t23-iadd": diagram("+= Changes a List, Replaces a Tuple", 260, () => {
    let s = panel(14, 12, 338, 192, "list: a += [3]", "a");
    s += card(32, 64, 60, 30, "a", "b") + card(32, 130, 60, 30, "b", "b");
    s += card2(190, 92, 144, 44, "[1, 2, 3]", "same object", "a");
    s += arr(92, 79, 186, 106, "a") + arr(92, 145, 186, 122, "a");
    s += mid(183, 188, "__iadd__ returns self", "a");
    s += panel(368, 12, 338, 192, "tuple: t += (3,)", "p");
    s += card(386, 64, 60, 30, "t", "b") + card(386, 130, 60, 30, "u", "b");
    s += card2(544, 56, 144, 44, "(1, 2, 3)", "new object", "g") + card2(544, 124, 144, 44, "(1, 2)", "unchanged", "s");
    s += arr(446, 79, 540, 79, "g") + arr(446, 145, 540, 145, "s");
    s += mid(537, 188, "no __iadd__: t = t + (3,)", "p");
    return s;
}, "x += y always rebinds x, to whatever the method returned", "a"),

"t23-fallbacks": diagram("Missing Methods Fall Back to Others", 280, () => {
    const row = (y, op, cells_) => {
        let s = card(14, y, 120, 34, op, "b") + arr(134, y + 17, 160, y + 17, "a");
        cells_.forEach(([t, k], i) => {
            const x = 164 + i * 188;
            s += card(x, y, 156, 34, t, k);
            if (i < cells_.length - 1) s += arr(x + 156, y + 17, x + 184, y + 17, "s", "5 4");
        });
        return s;
    };
    let s = note(164, 24, "1st choice", "g") + note(352, 24, "2nd") + note(540, 24, "3rd");
    s += row(34, "x in obj", [["__contains__", "g"], ["__iter__", "a"], ["__getitem__ 0,1,..", "a"]]);
    s += row(96, "for x in obj", [["__iter__", "g"], ["__getitem__ 0,1,..", "a"]]);
    s += row(158, "reversed(obj)", [["__reversed__", "g"], ["__len__ + getitem", "a"]]);
    s += note(352, 214, "none of them: TypeError", "r");
    return s;
}, "A fallback scans item by item: add __contains__ when you can do better", "a"),
    });

    /* Topic 24: Numbers in Depth: int, float, Decimal and Fraction */
    Object.assign(DIAGRAMS, {
"t24-int-digits": diagram("A Big int Is a Row of 30-Bit Digits", 236, () => {
    let s = card(230, 34, 260, 32, "n = 2**60 + 5", "a", 12.5);
    const cols = [[60, "digit 2", "1", "1 × 2**60", "b"], [280, "digit 1", "0", "0 × 2**30", "s"], [500, "digit 0", "5", "5 × 1", "b"]];
    cols.forEach(([x, name, v, worth, k]) => {
        s += mid(x + 80, 96, name) + card2(x, 104, 160, 46, v, worth, k);
    });
    s += arr(360, 68, 360, 82, "a");
    s += mid(360, 172, "n = 1 × 2**60 + 0 × 2**30 + 5", "g", 11);
    return s;
}, "Longer numbers need more digits: more memory and more work, never overflow", "b"),

"t24-digit-limit": diagram("Only Slow Conversions Have a Digit Limit", 250, () => {
    let s = card(280, 70, 160, 60, "int in memory", "b", 12);
    s += panel(14, 30, 190, 156, "base 10 text", "a");
    s += card(30, 82, 158, 30, "int(text), str(n)", "a") + note(30, 140, "over 4300 digits:", "r") + note(30, 158, "ValueError", "r");
    s += panel(516, 30, 190, 156, "base 2, 8, 16, bytes", "g");
    s += card(532, 82, 158, 30, "hex(n), to_bytes()", "g", 10.6) + note(532, 140, "linear time:", "g") + note(532, 158, "no limit", "g");
    s += arr(208, 100, 274, 100, "a") + mid(242, 90, "checked", "a");
    s += arr(512, 100, 446, 100, "g") + mid(478, 90, "free", "g");
    return s;
}, "The limit protects a service from one very long number sent by a stranger", "a"),

"t24-float-bits": diagram("A float Is a Sign, a Power of Two and a Fraction", 252, () => {
    let s = card(280, 32, 160, 30, "x = 0.1", "a", 12.5) + arr(360, 64, 360, 80, "a");
    s += card2(20, 86, 90, 46, "0", "1 bit", "s");
    s += card2(122, 86, 170, 46, "01111111011", "11 bits", "p");
    s += card2(304, 86, 396, 46, "1001 1001 1001 ... 1001 1010", "52 bits", "b");
    s += mid(65, 150, "sign: plus") + mid(207, 150, "power: 2**-4", "") + mid(502, 150, "fraction: 999999999999a in hex");
    s += mid(360, 176, "(0.1).hex() → 0x1.999999999999ap-4", "w", 11.5);
    s += mid(360, 194, "the last digit was rounded up: a, not 9", "a");
    return s;
}, "The leading 1 is not stored: 52 stored bits give 53 bits of precision", "p"),

"t24-float-gaps": diagram("Floats Get Sparser as Numbers Grow", 280, () => {
    let s = "";
    const rows = [["near 1.0", "gap 2.2e-16", 44, "g"], ["near 1347.0", "gap 2.3e-13", 90, "b"], ["near 2**53", "gap 2.0", 176, "r"]];
    rows.forEach(([name, gap, step, k], i) => {
        const y = 56 + i * 62;
        s += note(20, y + 4, name, "w", "start", 11) + seg(130, y, 640, y, "s");
        for (let x = 140; x <= 640; x += step) s += seg(x, y - 10, x, y + 10, k, "", 2);
        s += note(130, y + 28, gap, k);
    });
    s += note(400, 208, "2**53 + 1 falls between two marks", "r");
    return s;
}, "From 2**53 on, the gap is 2 or more: a float cannot hold every whole number", "r"),

"t24-decimal-context": diagram("The Context Rounds the Result, Not the Inputs", 244, () => {
    let s = card2(18, 62, 130, 48, "1 and 7", "kept exactly", "b");
    s += card2(206, 62, 150, 48, "1 ÷ 7", "0.14285714...", "p");
    s += card2(414, 62, 120, 48, "prec = 6", "half even", "a");
    s += card2(592, 62, 112, 48, "0.142857", "result", "g");
    s += arr(150, 86, 202, 86, "a") + arr(358, 86, 410, 86, "a") + arr(536, 86, 588, 86, "a");
    s += arr(474, 114, 474, 140, "p");
    s += card(394, 144, 160, 30, "flags: Inexact, Rounded", "p", 9.8);
    s += note(568, 156, "trap on?", "r") + note(568, 174, "raise instead", "r");
    return s;
}, "prec counts significant digits; quantize sets decimal places", "a"),

"t24-tower": diagram("Each Level of the Tower Adds Operations", 320, () => {
    const rows = [["Number", "any number", "Decimal", "s"], ["Complex", "+ - * / abs ==", "complex", "p"], ["Real", "< float() round", "float", "b"], ["Rational", "numerator, denominator", "Fraction", "a"], ["Integral", "<< >> & | ^ ~", "int, bool", "g"]];
    let s = "";
    rows.forEach(([name, ops, types, k], i) => {
        const y = 14 + i * 50;
        s += card2(40 + i * 24, y, 250, 40, name, ops, k);
        s += seg(294 + i * 24, y + 20, 516, y + 20, "s", "3 5") + pill(520, y + 6, 150, 28, types, k);
    });
    return s;
}, "A type gets its own level and all above it; Decimal is only a Number", "b"),

"t24-pick-type": diagram("Choose the Type by What Must Be Exact", 312, () => {
    let s = "";
    const q = [["Is it a whole count?", "int", "ids, items, cents", "g"], ["Decimal places and a rounding rule?", "Decimal", "money, tax, rates", "a"], ["Must a ratio like 1/3 stay exact?", "Fraction", "shares, proofs", "p"]];
    q.forEach(([ask, type, use, k], i) => {
        const y = 16 + i * 66;
        s += card(40, y, 300, 40, ask, "b", 11.5);
        s += arr(344, y + 20, 452, y + 20, k) + tag(398, y + 24, "yes", k);
        s += card2(456, y, 210, 40, type, use, k);
        s += arr(190, y + 42, 190, y + 62, "s") + note(200, y + 56, "no");
    });
    s += card2(40, 214, 300, 40, "float", "measurements, science, graphics", "b");
    return s;
}, "Pick the first type that answers yes; float is for approximate data", "g"),
    });

    /* Topic 25: Text, Unicode and Bytes */
    Object.assign(DIAGRAMS, {
"t25-two-types": diagram("Six Characters Became Nine Bytes", 262, () => {
    let s = txt(14, 30, "str: 6 code points", C.muted, 11, "start");
    s += cells(["C", "a", "f", "é", "␣", "€"], 14, 40, 56, { k: "b", hl: { 3: "a", 5: "a" } });
    s += arr(188, 78, 188, 126, "a") + note(200, 106, 'encode("utf-8")', "a");
    s += arr(380, 126, 380, 78, "g") + note(392, 106, 'decode("utf-8")', "g");
    s += txt(14, 148, "bytes: 9 numbers from 0 to 255", C.muted, 11, "start");
    s += cells(["43", "61", "66", "c3", "a9", "20", "e2", "82", "ac"], 14, 158, 56, { k: "p", hl: { 3: "a", 4: "a", 6: "a", 7: "a", 8: "a" } });
    s += mid(182, 207, "é = 2 bytes", "a") + mid(434, 207, "€ = 3 bytes", "a");
    s += note(540, 60, "text lives here") + note(540, 178, "files and sockets");
    return s;
}, "Text and bytes are two types, joined only by a named encoding", "a"),

"t25-utf8-bits": diagram("UTF-8 Spreads One Number over Several Bytes", 298, () => {
    let s = card2(14, 24, 150, 46, "€", "U+20AC", "b") + arr(168, 47, 214, 47, "a");
    s += txt(218, 26, "the 16 bits, split 4 + 6 + 6", C.muted, 10.6, "start");
    s += card(218, 34, 80, 30, "0010", "a") + card(306, 34, 100, 30, "000010", "p") + card(414, 34, 100, 30, "101100", "g");
    s += arr(258, 68, 196, 122, "a") + arr(356, 68, 356, 122, "p") + arr(464, 68, 520, 122, "g");
    s += card2(116, 126, 160, 46, "1110 0010", "lead: 3 bytes", "a") + card2(286, 126, 160, 46, "10 000010", "continuation", "p") + card2(456, 126, 160, 46, "10 101100", "continuation", "g");
    s += arr(196, 176, 196, 196, "s") + arr(366, 176, 366, 196, "s") + arr(536, 176, 536, 196, "s");
    s += card(156, 200, 80, 30, "e2", "a") + card(326, 200, 80, 30, "82", "p") + card(496, 200, 80, 30, "ac", "g");
    s += note(20, 154, "marker bits", "") + note(20, 219, "bytes (hex)", "");
    return s;
}, "The first bits of the lead byte say how many bytes belong together", "a"),

"t25-handlers": diagram("One Bad Byte, Five Outcomes", 302, () => {
    let s = card2(14, 100, 156, 52, 'b"Caf\\xe9"', "read as UTF-8", "a");
    const row = (y, name, out, k, why) => {
        s += curve(`M174 126 C 210 126, 206 ${y + 16}, 246 ${y + 16}`, k);
        s += card(250, y, 170, 32, name, k) + arr(424, y + 16, 460, y + 16, k);
        s += card(464, y, 120, 32, out, k) + note(596, y + 20, why, k);
    };
    row(14, "strict", "raises", "r", "default");
    row(62, "replace", "'Caf�'", "a", "marked");
    row(110, "ignore", "'Caf'", "r", "lost");
    row(158, "backslashreplace", "'Caf\\\\xe9'", "g", "readable");
    row(206, "surrogateescape", "'Caf\\udce9'", "p", "reversible");
    return s;
}, "Only strict tells you at once that the data is wrong", "r"),

"t25-find-cause": diagram("The Exception Type Says Which Side to Check", 322, () => {
    let s = card(260, 14, 200, 32, "which UnicodeError?", "p");
    s += arr(300, 50, 182, 80, "a") + arr(420, 50, 538, 80, "b");
    s += card2(52, 84, 260, 44, "UnicodeDecodeError", "bytes → str failed", "a") + card2(408, 84, 260, 44, "UnicodeEncodeError", "str → bytes failed", "b");
    s += arr(182, 132, 182, 156, "a") + arr(538, 132, 538, 156, "b");
    s += card(52, 160, 260, 32, "bytes[start:end]", "a") + card(408, 160, 260, 32, "str[start:end]", "b");
    s += arr(182, 196, 182, 218, "a") + arr(538, 196, 538, 218, "b");
    s += card2(52, 222, 260, 40, "wrong source codec?", "or a character cut in half", "g") + card2(408, 222, 260, 40, "target too small?", "use UTF-8 if you can", "g");
    return s;
}, "Read err.encoding, err.start and err.reason before changing any code", "g"),

"t25-nfc-nfd": diagram("Same Look, Different Code Points", 270, () => {
    let s = txt(20, 30, "one code point (NFC)", C.muted, 10.8, "start") + txt(20, 112, "two code points (NFD)", C.muted, 10.8, "start");
    s += card2(20, 40, 150, 44, "é", "U+00E9", "b");
    s += card2(20, 122, 74, 44, "e", "U+0065", "p") + card2(100, 122, 74, 44, "◌́", "U+0301", "p");
    s += pill(230, 40, 150, 30, "== is False", "r") + arr(174, 62, 226, 56, "r") + arr(178, 144, 260, 76, "r");
    s += arr(174, 76, 396, 124, "a") + arr(178, 156, 396, 140, "a");
    s += card2(400, 112, 130, 48, "NFC both", "compose", "a");
    s += arr(534, 136, 576, 136, "g") + card2(580, 112, 120, 48, "U+00E9", "== is True", "g");
    s += note(20, 196, 'len("é") is 1 for the first and 2 for the second');
    return s;
}, "Normalise text before you compare it or use it as a dictionary key", "a"),

"t25-graphemes": diagram("One Symbol, Five Code Points, Eighteen Bytes", 268, () => {
    let s = txt(14, 38, "seen", C.muted, 11, "start") + card(120, 18, 580, 32, "👨‍👩‍👧   1 grapheme cluster", "g");
    s += txt(14, 100, "len(str)", C.muted, 11, "start");
    const parts = [["MAN", "4 bytes", "b"], ["ZWJ", "3 bytes", "s"], ["WOMAN", "4 bytes", "b"], ["ZWJ", "3 bytes", "s"], ["GIRL", "4 bytes", "b"]];
    parts.forEach((p, i) => {
        const x = 120 + i * 118;
        s += arr(x + 54, 54, x + 54, 72, "s") + card2(x, 76, 108, 44, p[0], "code point", p[2]);
        s += arr(x + 54, 124, x + 54, 142, "s") + card(x, 146, 108, 32, p[1], p[2]);
    });
    s += txt(14, 166, "UTF-8", C.muted, 11, "start");
    s += mid(410, 204, "4 + 3 + 4 + 3 + 4 = 18 bytes, and len() is 5", "a");
    return s;
}, "len() counts code points; iter_graphemes() counts what the reader sees", "a"),

"t25-view": diagram("A Slice Copies, a View Looks", 270, () => {
    let s = panel(14, 12, 340, 206, "buf[2:5]", "a") + panel(366, 12, 340, 206, "memoryview(buf)[2:5]", "g");
    const data = ["i", "d", "=", "7", ";", "a"];
    s += cells(data, 40, 60, 46, { k: "b", hl: { 2: "a", 3: "a", 4: "a" } });
    s += arr(201, 96, 201, 138, "a") + note(214, 122, "copies", "a");
    s += cells(["=", "7", ";"], 132, 142, 46, { k: "a" });
    s += mid(184, 202, "new memory, own contents", "a");
    s += cells(data, 392, 60, 46, { k: "b", hl: { 2: "g", 3: "g", 4: "g" } });
    s += card(484, 142, 138, 32, "view: 2 to 5", "g");
    s += arr(553, 138, 553, 96, "g") + note(566, 122, "points at", "g");
    s += mid(536, 202, "same memory, sees changes", "g");
    return s;
}, "A view saves the copy, and blocks resizing until it is released", "g"),

"t25-storage": diagram("One Wide Character Widens the Whole String", 262, () => {
    let s = txt(14, 26, "sys.getsizeof() in bytes, CPython 3.15 on x86-64", C.muted, 10.8, "start");
    s += bars([['"a" * 1000', 1041, "g", "1041"], ['"é" * 1000', 1057, "g", "1057"], ['"€" * 1000', 2058, "a", "2058"], ['"😀" * 1000', 4060, "r", "4060"], ['"a" * 1000 + "😀"', 4064, "r", "4064"]], 14, 40, 690, { labelW: 160, step: 33, max: 4064, endW: 60 });
    return s;
}, "The largest code point picks 1, 2 or 4 bytes for every character", "a"),
    });

    /* Topic 26: String Formatting and Template Strings */
    Object.assign(DIAGRAMS, {
"t26-pipeline": diagram("A Field Is Converted, Then Formatted", 232, () => {
    let s = note(20, 24, "f\"[{note!r:>8}]\"   with   note = \"Café\"", "w", "start", 11.5);
    s += card2(20, 58, 120, 48, "note", "'Café' (str)", "b");
    s += arr(144, 82, 206, 82, "a") + mid(175, 72, "!r", "a");
    s += card2(210, 58, 134, 48, "repr(note)", "6 characters", "p");
    s += arr(348, 82, 410, 82, "a") + mid(379, 72, ">8", "a");
    s += card2(414, 58, 140, 48, "format(…, '>8')", "__format__", "p");
    s += arr(558, 82, 596, 82, "a");
    s += card2(600, 58, 104, 48, "text", "␣␣'Café'", "g");
    s += mid(175, 130, "conversion (optional)") + mid(484, 130, "the value's type reads the spec");
    s += note(20, 156, "No colon → the spec is \"\"  → usually the same text as str(value)");
    return s;
}, "Order: evaluate, convert, format. The object you started with is not changed", "a"),

"t26-spec-anatomy": diagram("Each Part of a Spec Has One Job", 268, () => {
    let s = note(20, 24, "format(1347.0, \"*>+12,.2f\")", "w", "start", 12);
    const parts = [["*", "fill", "b"], [">", "align", "b"], ["+", "sign", "a"], ["12", "width", "p"], [",", "grouping", "a"], [".2", "precision", "p"], ["f", "type", "g"]];
    parts.forEach((q, i) => {
        const x = 30 + i * 96;
        s += card(x, 40, 76, 36, q[0], q[2], 14) + mid(x + 38, 94, q[1], q[2]);
    });
    s += note(20, 132, "1. f, .2  →  1347.00") + note(250, 132, "2.  ,  →  1,347.00") + note(470, 132, "3.  +  →  +1,347.00");
    s += note(20, 162, "4. width 12, align >, fill *  →  three * on the left:", "w");
    s += cells(["*", "*", "*", "+", "1", ",", "3", "4", "7", ".", "0", "0"], 140, 176, 36, { k: "g", hl: { 0: "s", 1: "s", 2: "s" } });
    return s;
}, "The order of the parts is fixed: [[fill]align][sign][z][#][0][width][,][.prec][type]", "b"),

"t26-template-parts": diagram("A t-String Keeps Text and Values Apart", 274, () => {
    let s = note(20, 24, "t\"Paid {amount:.2f} by {who!r}.\"", "w", "start", 12);
    s += note(20, 62, "strings") + note(20, 132, "interpolations");
    s += card(130, 44, 120, 32, "'Paid '", "b") + card(346, 44, 120, 32, "' by '", "b") + card(562, 44, 120, 32, "'.'", "b");
    s += card2(214, 112, 168, 48, "value 13.9", "expression amount", "a") + note(236, 178, "format_spec '.2f'", "a") + note(236, 194, "conversion None", "a");
    s += card2(430, 112, 168, 48, "value 'Leo'", "expression who", "a") + note(452, 178, "format_spec ''", "a") + note(452, 194, "conversion 'r'", "a");
    s += arr(214, 80, 252, 108, "s") + arr(344, 108, 384, 80, "s") + arr(430, 80, 468, 108, "s") + arr(560, 108, 600, 80, "s");
    s += note(20, 216, "f\"…\" would give one str:  Paid 13.90 by 'Leo'.");
    return s;
}, "Always one more string than fields. Nothing is formatted until your code does it", "a"),

"t26-sql-paths": diagram("The Processor Sends Values Beside the Query", 286, () => {
    let s = note(20, 22, "note = \"x' OR '1'='1\"", "w", "start", 11.5);
    s += panel(14, 34, 340, 192, "f-string", "r");
    s += card(34, 74, 300, 30, "one str: query + value", "r") + arr(184, 108, 184, 130, "r");
    s += card(34, 134, 300, 30, "… WHERE note = 'x' OR '1'='1'", "r", 11);
    s += mid(184, 188, "the database parses the value as SQL", "r") + mid(184, 208, "returns every row", "r");
    s += panel(366, 34, 340, 192, "t-string + run()", "g");
    s += card(386, 74, 300, 30, "Template: text | value | text", "p") + arr(536, 108, 536, 130, "g");
    s += card(386, 134, 300, 30, "… WHERE note = ?", "g", 11);
    s += card(386, 176, 300, 30, "params: [\"x' OR '1'='1\"]", "a", 11);
    return s;
}, "Fixed strings are code. Values are data and never become part of the query text", "g"),

"t26-choose": diagram("Who Writes What Picks the Tool", 300, () => {
    let s = card(240, 14, 240, 34, "Who writes the template?", "p");
    s += arr(300, 52, 130, 92, "a") + arr(420, 52, 540, 92, "a");
    s += tag(196, 74, "you", "a") + tag(500, 74, "a user", "a");
    s += card(20, 96, 260, 34, "Do values enter SQL or HTML?", "p") + card2(430, 96, 260, 44, "string.Template", "dict of plain strings", "g");
    s += arr(80, 134, 80, 184, "a") + tag(80, 162, "no", "a");
    s += arr(220, 134, 360, 184, "a") + tag(290, 162, "yes", "a");
    s += card2(20, 188, 220, 44, "f-string", "str.format if stored", "g");
    s += card2(270, 188, 220, 44, "? or t-string", "processor keeps data apart", "g");
    s += note(516, 206, "Log message:", "w") + note(516, 224, "log.info(\"%s\", x)", "a");
    return s;
}, "Never .format() a user's string, and never f-string a user's value into SQL", "r"),
    });

    /* Topic 27: Sequences in Depth: Slicing, Sorting and Copying */
    Object.assign(DIAGRAMS, {
"t27-sequence-abc": diagram("Two Methods Buy Five More", 252, () => {
    let s = panel(16, 14, 220, 176, "you write", "a");
    s += card(36, 66, 180, 34, "__getitem__(i)", "a") + card(36, 116, 180, 34, "__len__()", "a");
    s += card2(284, 80, 150, 52, "Sequence", "collections.abc", "p");
    s += arr(236, 106, 280, 106, "a") + arr(434, 106, 478, 106, "g");
    s += panel(482, 14, 222, 176, "you get free", "g");
    ["x in s", "for x in s", "reversed(s)", "s.index(x)", "s.count(x)"].forEach((t, i) => {
        s += card(502, 50 + i * 27, 182, 23, t, "g", 11);
    });
    s += mid(359, 164, "no slicing, no ==", "r", 11);
    return s;
}, "Slicing and equality are still your job", "a"),

"t27-slice-indices": diagram("A Slice Becomes Three Exact Numbers", 250, () => {
    let s = card(24, 30, 150, 34, "slice(-3, None)", "a");
    s += arr(178, 47, 262, 47, "p") + mid(220, 36, ".indices(5)", "p");
    s += card(266, 30, 130, 34, "(2, 5, 1)", "g", 12);
    s += note(418, 44, "-3 + 5 = 2", "a") + note(418, 60, "missing stop = 5", "");
    s += cells(["950.0", "42.5", "3.2", "18.0", "64.9"], 160, 118, 80, { hl: { 2: "g", 3: "g", 4: "g" }, idx: true });
    s += mid(440, 176, "range(2, 5, 1) → positions 2, 3, 4", "g", 11);
    return s;
}, "range(*s.indices(n)) lists the positions a slice picks", "g"),

"t27-slice-assign": diagram("A Longer Block Pushes the Tail", 260, () => {
    let s = note(30, 40, "a", "w", "start", 12);
    s += cells(["0", "1", "2", "3", "4", "5"], 90, 36, 70, { hl: { 1: "r", 2: "r", 3: "a", 4: "a", 5: "a" }, idx: true });
    s += note(30, 108, "a[1:3] = \"xyz\": 2 items out, 3 in", "", "start", 11);
    s += cells(["0", "x", "y", "z", "3", "4", "5"], 90, 150, 70, { hl: { 1: "g", 2: "g", 3: "g", 4: "a", 5: "a", 6: "a" }, idx: true });
    s += note(600, 56, "red: removed", "r") + note(600, 172, "3, 4, 5 move", "a") + note(600, 188, "one slot right", "a");
    return s;
}, "Cost grows with the number of items behind the start of the slice", "a"),

"t27-list-layout": diagram("A List Is an Array of References With Spare Room", 270, () => {
    let s = card2(20, 40, 120, 56, "list object", "length 5", "p");
    s += arr(140, 68, 186, 68, "p");
    const vals = ["950.0", "42.5", "3.2", "18.0", "64.9"];
    for (let i = 0; i < 8; i += 1) {
        const x = 190 + i * 62;
        s += card(x, 52, 58, 32, i < 5 ? "ref" : "spare", i < 5 ? "b" : "s", 10.6);
        s += mid(x + 29, 44, String(i), "");
        if (i < 5) {
            s += arr(x + 29, 84, x + 29, 138, "b");
            s += card(x + 2, 142, 54, 30, vals[i], "g", 10.6);
        }
    }
    s += mid(345, 194, "float objects, anywhere in memory", "g");
    s += mid(593, 112, "8 slots allocated", "") + mid(593, 128, "3 not used yet", "");
    return s;
}, "a[i] is one address calculation; append usually fills a spare slot", "b"),

"t27-timsort-runs": diagram("Sorting Merges the Order That Is Already There", 270, () => {
    let s = note(20, 44, "find runs", "w", "start", 11);
    s += card(130, 28, 220, 30, "run A: 400 items", "b") + card(354, 28, 165, 30, "run B: 300", "a") + card(523, 28, 165, 30, "run C: 300", "a");
    s += note(20, 104, "merge 1", "w", "start", 11);
    s += card(130, 88, 220, 30, "run A: 400 items", "b") + card(354, 88, 334, 30, "B + C: 600, in order", "p");
    s += arr(436, 60, 480, 84, "a") + arr(604, 60, 562, 84, "a");
    s += note(20, 164, "merge 2", "w", "start", 11);
    s += card(130, 148, 558, 30, "all 1000 items in order", "g");
    s += arr(240, 120, 300, 144, "b") + arr(521, 120, 470, 144, "p");
    s += mid(409, 202, "each already sorted run is read, not sorted again", "", 11);
    return s;
}, "powersort picks which neighbours to merge first", "p"),

"t27-none-key": diagram("A Two-Part Key Puts None Last", 262, () => {
    let s = note(40, 34, "item", "") + note(280, 34, "key = (is None, value or 0)", "") + note(560, 34, "sorted order", "");
    const rows = [["(\"rent\", None)", "(True, 0)", "a"], ["(\"coffee\", 10)", "(False, 10)", "b"], ["(\"groceries\", 150)", "(False, 150)", "b"]];
    rows.forEach((r, i) => {
        const y = 46 + i * 50;
        s += card(30, y, 170, 34, r[0], r[2]) + arr(200, y + 17, 274, y + 17, "p") + card(278, y, 170, 34, r[1], "p");
    });
    ["coffee", "groceries", "rent"].forEach((t, i) => {
        s += card(550, 46 + i * 50, 140, 34, (i + 1) + ". " + t, i < 2 ? "g" : "a");
    });
    s += mid(499, 106, "False < True", "g", 11);
    return s;
}, "The first part decides; None is never compared with a number", "g"),

"t27-bisect-points": diagram("Left and Right Bracket the Equal Items", 236, () => {
    let s = cells(["3.2", "3.2", "3.5", "18.0"], 220, 76, 80, { hl: { 0: "a", 1: "a" }, idx: true, h: 38 });
    s += card(141, 24, 150, 30, "bisect_left → 0", "b") + arr(218, 54, 218, 72, "b");
    s += card(305, 24, 150, 30, "bisect_right → 2", "g") + arr(380, 54, 380, 72, "g");
    s += mid(300, 144, "x = 3.2 found at positions 0 and 1", "a", 11);
    s += mid(360, 168, "count = right - left = 2", "g", 11.5);
    return s;
}, "O(log n) to find the place; inserting there is still O(n)", "b"),

"t27-heap-tree": diagram("A Heap Is a Tree Written Flat", 290, () => {
    let s = net({
        a: [190, 40, "3.2", "g"], b: [110, 104, "18.0", "b"], c: [270, 104, "12.0", "b"],
        d: [70, 168, "42.5", "b"], e: [150, 168, "64.9", "b"], f: [230, 168, "950", "b"],
    }, [["a", "b"], ["a", "c"], ["b", "d"], ["b", "e"], ["c", "f"]], false, 22);
    s += cells(["3.2", "18.0", "12.0", "42.5", "64.9", "950"], 350, 90, 58, { hl: { 0: "g", 1: "a", 3: "p", 4: "p" }, idx: true });
    s += note(350, 156, "children of k: 2k+1 and 2k+2", "w", "start", 11);
    s += note(350, 176, "k = 1 (18.0) → positions 3 and 4", "a", "start", 11);
    s += mid(190, 214, "parent ≤ each child", "g", 11);
    return s;
}, "Only position 0 is guaranteed to be the smallest", "g"),

"t27-deepcopy-memo": diagram("A Deep Copy Keeps the Sharing Pattern", 264, () => {
    let s = panel(14, 12, 340, 194, "original", "b");
    s += card(34, 62, 110, 34, "outer[0]", "b") + card(34, 134, 110, 34, "outer[1]", "b");
    s += card(230, 98, 100, 34, "[1, 2]", "b");
    s += arr(144, 79, 226, 108, "b") + arr(144, 151, 226, 122, "b");
    s += panel(366, 12, 340, 194, "deepcopy(outer)", "g");
    s += card(386, 62, 110, 34, "new[0]", "g") + card(386, 134, 110, 34, "new[1]", "g");
    s += card(582, 98, 100, 34, "[1, 2]", "g");
    s += arr(496, 79, 578, 108, "g") + arr(496, 151, 578, 122, "g");
    s += mid(536, 190, "memo: copy each object once", "g");
    return s;
}, "One shared list before, one shared new list after", "g"),

"t27-array-memory": diagram("An Array Holds Numbers, a List Holds Addresses", 266, () => {
    let s = panel(14, 12, 340, 196, "list of 1000 floats", "a");
    for (let i = 0; i < 3; i += 1) {
        const x = 42 + i * 100;
        s += card(x, 56, 80, 30, "ref", "a") + arr(x + 40, 86, x + 40, 118, "a") + card(x, 122, 80, 30, (i + 0.5).toFixed(1), "b");
    }
    s += mid(184, 176, "24000 bytes of float objects", "b", 11) + mid(184, 194, "plus about 8000 for the refs", "a", 11);
    s += panel(366, 12, 340, 196, "array('d') of 1000", "g");
    for (let i = 0; i < 3; i += 1) {
        s += card(392 + i * 96, 80, 94, 36, (i + 0.5).toFixed(1), "g", 12);
    }
    s += mid(536, 144, "raw 8-byte values, side by side", "");
    s += mid(536, 176, "8000 bytes of values", "g", 11);
    return s;
}, "One type only, and each read builds a Python float again", "g"),
    });

    /* Topic 28: Hashing: How dict and set Work Inside */
    Object.assign(DIAGRAMS, {
"t28-compact-layout": diagram("Small Slots Point into an Ordered Array", 318, () => {
    let s = note(20, 24, "d = {1: \"950.00\", 4: \"18.00\", 9: \"55.10\"}", "w", "start", 11.5);
    s += note(20, 54, "index table: 8 slots, 1 byte each", "");
    s += cells(["-", "0", "-", "-", "1", "-", "2", "-"], 20, 80, 44, { idx: true, k: "s", hl: { 1: "a", 4: "b", 6: "b" } });
    s += note(400, 94, "9 starts at slot 1, which is taken,", "a") + note(400, 110, "so its entry number sits in slot 6", "a");
    s += card(20, 188, 200, 36, "0 · key 1 · \"950.00\"", "a");
    s += card(250, 188, 200, 36, "1 · key 4 · \"18.00\"", "b");
    s += card(480, 188, 200, 36, "2 · key 9 · \"55.10\"", "b");
    s += arr(86, 116, 110, 184, "a") + arr(218, 116, 330, 184, "b") + arr(318, 116, 560, 184, "b");
    s += note(20, 248, "entries: one row per key, in arrival order. Iteration reads left to right here.", "g");
    return s;
}, "The index table finds a key; the entries array remembers the order", "b"),
"t28-probe-path": diagram("A Collision Takes One More Step", 270, () => {
    let s = card2(16, 70, 150, 48, "d[9] = \"55.10\"", "hash(9) is 9", "b");
    s += arr(170, 94, 246, 94, "a") + mid(208, 84, "9 & 7 = 1", "a");
    s += card2(250, 70, 170, 48, "slot 1: taken", "key 1, not equal", "r");
    s += arr(424, 94, 516, 94, "a") + mid(470, 84, "probe", "a");
    s += card2(520, 70, 170, 48, "slot 6: empty", "store entry here", "g");
    s += note(16, 160, "next slot = (5 * slot + extra + 1) % 8", "w", "start", 11.5);
    s += note(16, 180, "extra = higher bits of the hash, 9 >> 5 = 0, so (5 * 1 + 1) % 8 = 6");
    s += note(16, 200, "a later lookup of 9 walks the same two slots: 1, then 6", "g");
    return s;
}, "Same start slot is not a problem: the probe path is fixed by the hash", "a"),
"t28-worst-case": diagram("One Shared Hash Turns a Table into a List", 240, () => {
    let s = note(20, 26, "calls to __eq__ while building a dictionary of n keys", "w", "start", 11.5);
    s += bars([["n=100, own hash", 0, "g", "0"], ["n=100, one hash", 4950, "r", "4950"], ["n=200, own hash", 0, "g", "0"], ["n=200, one hash", 19900, "r", "19900"]], 20, 40, 680, { max: 19900 });
    return s;
}, "Twice the keys, four times the work: n(n-1)/2 comparisons", "r"),
"t28-growth": diagram("A Dictionary Grows in Jumps", 290, () => {
    let s = note(20, 26, "string keys added one at a time: sys.getsizeof(d) on CPython 3.15.3, 64-bit", "w", "start", 11.5);
    s += bars([["8 slots: 1-5 keys", 184, "b", "184 bytes"], ["16 slots: 6-10", 272, "b", "272 bytes"], ["32 slots: 11-21", 464, "a", "464 bytes"], ["64 slots: 22-42", 832, "a", "832 bytes"], ["128 slots: 43-85", 1584, "p", "1584 bytes"]], 20, 40, 680, { max: 1584, labelW: 150 });
    s += note(20, 228, "each jump places every key again, using the hash it already has");
    return s;
}, "Space is added ahead of need, so most inserts never move anything", "b"),
"t28-shared-keys": diagram("Instances of One Class Share the Key Names", 262, () => {
    let s = card2(260, 18, 200, 48, "keys of class Row", "id, amount, currency", "p");
    s += card2(40, 130, 250, 50, "values of row 1", "1000, 1000, \"EUR\"", "b");
    s += card2(430, 130, 250, 50, "values of row 2", "1001, 1001, \"EUR\"", "b");
    s += arr(165, 126, 280, 72, "p") + arr(555, 126, 440, 72, "p");
    s += mid(360, 110, "names stored once", "g");
    s += mid(360, 204, "measured: 136 bytes per instance, 224 per plain dict");
    return s;
}, "Set all attributes in __init__ so that every instance can share", "g"),
"t28-proxy-or-frozen": diagram("A Proxy Follows Changes, a frozendict Does Not", 290, () => {
    let s = card2(250, 16, 220, 48, "budget (a dict)", "coffee: 10, then 12", "a");
    s += panel(20, 100, 320, 130, "MappingProxyType(budget)", "b");
    s += card(50, 148, 260, 30, "view[\"coffee\"] is 12", "b") + note(50, 204, "a window: no copy, not writable");
    s += panel(380, 100, 320, 130, "frozendict(budget)", "g");
    s += card(410, 148, 260, 30, "frozen[\"coffee\"] is 10", "g") + note(410, 204, "a snapshot: copied, can be hashed");
    s += arr(246, 46, 180, 96, "b") + tag(190, 66, "looks at", "b");
    s += arr(474, 46, 540, 96, "g", "5 4") + tag(532, 66, "copied once", "g");
    return s;
}, "Use a proxy to share read-only access, a frozendict to fix a value", "p"),
    });

    /* Topic 29: The collections Module */
    Object.assign(DIAGRAMS, {
"t29-counter-ops": diagram("Counter Operators Work Key by Key", 296, () => {
    let s = "";
    const xs = [176, 296], w = 100;
    s += txt(95, 30, "operation", C.muted, 10.4) + txt(xs[0] + 50, 30, "tea", C.text, 11.5) + txt(xs[1] + 50, 30, "milk", C.text, 11.5) + txt(430, 30, "rule per key", C.muted, 10.4, "start");
    const rows = [["a", "3", "1", "b", "input"], ["b", "1", "2", "b", "input"], ["a + b", "4", "3", "g", "add"], ["a - b", "2", "dropped", "g", "subtract, keep > 0"],
        ["a & b", "1", "1", "g", "smaller"], ["a | b", "3", "2", "g", "larger"], ["a ^ b", "2", "1", "g", "larger - smaller"]];
    rows.forEach((r, i) => {
        const y = 40 + i * 28 + (i > 1 ? 8 : 0);
        s += card(40, y, 110, 24, r[0], i < 2 ? "b" : "p");
        [r[1], r[2]].forEach((v, k) => { s += card(xs[k], y, w, 24, v, v === "dropped" ? "r" : r[3]); });
        s += note(430, y + 16, r[4]);
    });
    return s;
}, "Every operator returns a new Counter with only the positive counts", "g"),
"t29-missing-path": diagram("Only Square Brackets Reach __missing__", 280, () => {
    let s = card(16, 40, 130, 36, "d[\"dining\"]", "a") + card(190, 40, 130, 36, "key stored?", "p");
    s += arr(146, 58, 186, 58, "a") + arr(320, 58, 398, 58, "g") + mid(360, 50, "yes", "g") + card(402, 40, 160, 36, "return value", "g");
    s += arr(255, 76, 255, 110, "a") + note(263, 98, "no", "a");
    s += card(170, 114, 170, 36, "__missing__(key)", "a") + arr(340, 132, 398, 132, "a");
    s += card2(402, 112, 160, 42, "factory()", "Decimal(\"0\")", "p") + arr(482, 154, 482, 172, "a") + card2(402, 176, 160, 42, "store it", "then return it", "r");
    s += card(16, 176, 130, 36, "d.get(\"dining\")", "b") + arr(146, 194, 186, 194, "b") + card2(190, 172, 170, 44, "None", "nothing is stored", "s");
    return s;
}, "d[key] may write to the dictionary; get and in only look", "r"),
"t29-ends": diagram("Removing the Front Moves a List, Not a Deque", 272, () => {
    let s = panel(14, 12, 338, 200, "list.pop(0)", "r") + panel(368, 12, 338, 200, "deque.popleft()", "g");
    s += note(30, 78, "before") + cells(["10", "20", "30", "40"], 90, 58, 54, { hl: { 0: "r" } });
    s += note(30, 136, "after") + cells(["20", "30", "40"], 90, 116, 54, { hl: { 0: "a", 1: "a", 2: "a" } });
    s += note(30, 176, "every item left moves one slot", "r") + note(30, 194, "cost grows with length: O(n)", "r");
    s += note(384, 78, "before") + cells(["10", "20", "30", "40"], 444, 58, 54, { hl: { 0: "r" } });
    s += note(384, 136, "after") + cells(["20", "30", "40"], 498, 116, 54);
    s += note(384, 176, "only the left end moves", "g") + note(384, 194, "cost does not grow: O(1)", "g");
    return s;
}, "Taking from the front again and again is a job for a deque", "g"),
"t29-chain": diagram("Reads Fall Through, Writes Stay on Top", 256, () => {
    let s = "";
    const layer = (y, name, body, k) => card(200, y, 320, 40, body, k) + note(530, y + 24, name, k === "s" ? "" : k);
    s += layer(30, "maps[0] flags", "{}", "a") + layer(88, "maps[1] file", "monthly_budget: 1400", "b") + layer(146, "maps[2] defaults", "base_currency: \"EUR\"", "g");
    s += card(16, 30, 120, 40, "write color", "a") + arr(136, 50, 196, 50, "a");
    s += card2(16, 120, 120, 66, "read", "base_currency", "g");
    s += arr(136, 130, 196, 60, "s", "5 4") + arr(136, 146, 196, 112, "s", "5 4") + arr(136, 166, 196, 166, "g");
    return s;
}, "A read takes the first layer with the key; writes and deletes hit maps[0]", "a"),
"t29-userdict": diagram("A dict Subclass Is Bypassed, a UserDict Is Not", 244, () => {
    let s = panel(14, 12, 338, 172, "class Rates(dict)", "r") + panel(368, 12, 338, 172, "class Rates(UserDict)", "g");
    s += card(100, 52, 166, 30, "update(inr=...)", "b") + arr(183, 82, 183, 132, "r") + card(100, 136, 166, 34, "dict table: 'inr'", "r");
    s += note(196, 104, "your __setitem__", "r") + note(196, 120, "is not called", "r");
    s += card(380, 52, 140, 30, "update(inr=...)", "b") + arr(520, 67, 548, 67, "g") + card(552, 52, 142, 30, "__setitem__", "a");
    s += arr(623, 82, 623, 132, "g") + note(612, 112, "'INR'", "g", "end") + card(552, 136, 142, 34, "data: 'INR'", "g");
    return s;
}, "To change how every write behaves, start from UserDict or MutableMapping", "g"),
"t29-topo": diagram("A Task Is Ready When All Its Inputs Are Done", 268, () => {
    let s = "";
    ["batch 1", "batch 2", "batch 3", "batch 4"].forEach((t, i) => { s += mid(84 + i * 184, 28, t, "a"); });
    s += card(30, 58, 108, 36, "load", "b") + card(30, 140, 108, 36, "rates", "b");
    s += card(214, 99, 108, 36, "convert", "p");
    s += card(398, 58, 108, 36, "total", "p") + card(398, 140, 108, 36, "by_category", "p");
    s += card(582, 99, 108, 36, "report", "g");
    s += arr(138, 76, 210, 108, "s") + arr(138, 158, 210, 126, "s") + arr(322, 108, 394, 76, "s") + arr(322, 126, 394, 158, "s") + arr(506, 76, 578, 108, "s") + arr(506, 158, 578, 126, "s");
    s += mid(360, 204, "items in one batch do not depend on each other");
    return s;
}, "get_ready() hands out one batch; done() unlocks the next", "g"),
    });

    /* Topic 30: Structural Pattern Matching */
    Object.assign(DIAGRAMS, {
"t30-flow": diagram("The First Case That Passes Wins", 300, () => {
    let s = card2(16, 100, 130, 46, "subject", "503", "a");
    const rows = [
        ["case 200:", "503 == 200 ?  no", "r"],
        ["case 401 | 403 | 404:", "no alternative fits", "r"],
        ["case code if code >= 500:", "code = 503, guard yes", "g"],
        ["case _:", "never tried", "s"],
    ];
    rows.forEach(([p, why, k], i) => {
        const y = 16 + i * 58;
        s += card(230, y, 220, 36, p, k) + pill(520, y + 4, 180, 28, why, k);
        s += arr(454, y + 18, 516, y + 18, k, i === 3 ? "5 4" : "");
        if (i < 2) s += arr(340, y + 40, 340, y + 54, "a");
    });
    s += seg(150, 116, 188, 116, "a") + seg(188, 116, 188, 34, "a") + arr(188, 34, 226, 34, "a");
    s += note(352, 185, "stop here: run this block", "g");
    return s;
}, "Cases are tried top to bottom; one block runs and there is no fall-through", "b"),

"t30-names": diagram("A Dot Turns Capture into Compare", 250, () => {
    let s = panel(14, 12, 340, 180, "case COFFEE_BUDGET:", "r");
    s += card2(34, 62, 110, 44, "subject", "9.90", "a") + arr(148, 84, 214, 84, "r") + mid(182, 76, "bind", "r");
    s += card2(218, 62, 116, 44, "new local", "9.90", "r");
    s += note(34, 140, "always succeeds", "r") + note(34, 160, "the constant 10.00 is not read", "r");
    s += panel(366, 12, 340, 180, "case Budgets.COFFEE:", "g");
    s += card2(386, 62, 110, 44, "subject", "9.90", "a") + arr(500, 84, 566, 84, "g") + mid(534, 76, "==", "g");
    s += card2(570, 62, 116, 44, "looked up", "10.00", "b");
    s += note(386, 140, "9.90 == 10.00 is false", "g") + note(386, 160, "so the next case is tried", "g");
    return s;
}, "A bare name stores the subject; only a dotted name is compared", "a"),

"t30-star": diagram("A Star Takes What the Fixed Slots Leave", 262, () => {
    let s = note(16, 30, "subject: a list of 5 words", "w");
    const words = ['"add"', '"3.20"', '"coffee"', '"--note"', '"Flat white"'];
    words.forEach((w, i) => { s += card(16 + i * 138, 42, 130, 34, w, i === 0 ? "a" : i === 4 ? "g" : "b"); });
    s += arr(81, 80, 81, 134, "a") + arr(357, 80, 357, 134, "p") + arr(633, 80, 633, 134, "g");
    s += seg(150, 92, 564, 92, "p");
    s += card2(16, 138, 130, 46, "command", '"add"', "a");
    s += card2(154, 138, 406, 46, "*middle  (a new list)", '["3.20", "coffee", "--note"]', "p");
    s += card2(568, 138, 130, 46, "note", '"Flat white"', "g");
    s += mid(360, 204, "pattern: [command, *middle, note]  needs at least 2 items");
    return s;
}, "One star per pattern; in CPython, *_ skips the middle without building a list", "p"),

"t30-mapping": diagram("A Mapping Pattern Checks Only the Keys It Names", 304, () => {
    let s = note(16, 26, "subject (dict)", "w") + note(330, 26, 'pattern {"currency": code, "rate": rate, **rest}', "w");
    const rows = [
        ['"currency": "USD"', 'code = "USD"', "g"],
        ['"rate": "0.90"', 'rate = "0.90"', "g"],
        ['"base": "EUR"', "goes into rest", "s"],
        ['"cached": True', "goes into rest", "s"],
    ];
    rows.forEach(([key, to, k], i) => {
        const y = 40 + i * 50;
        s += card(16, y, 220, 36, key, k === "g" ? "a" : "b") + arr(240, y + 18, 436, y + 18, k, k === "s" ? "5 4" : "");
        s += card(440, y, 190, 36, to, k);
    });
    s += note(644, 84, "named", "g") + note(644, 184, "extra: OK", "");
    return s;
}, "Extra keys never make the case fail; without **rest they are just ignored", "g"),

"t30-class": diagram("Positions Become Attribute Names", 270, () => {
    let s = card(16, 24, 240, 36, 'Money(amount, "EUR")', "b") + arr(260, 42, 350, 42, "p");
    s += card2(354, 20, 350, 44, "Money.__match_args__", '("amount", "currency")', "p");
    s += arr(529, 68, 529, 98, "p");
    s += card(354, 102, 350, 36, 'Money(amount=amount, currency="EUR")', "a");
    s += arr(350, 120, 262, 120, "a");
    s += card2(16, 98, 240, 44, "1. isinstance(s, Money)", "type test first", "b");
    s += arr(136, 146, 136, 170, "a");
    s += card2(16, 174, 240, 44, "2. s.amount", "captured as amount", "g");
    s += arr(260, 196, 350, 196, "a");
    s += card2(354, 174, 350, 44, '3. s.currency == "EUR"', "a literal to compare", "g");
    return s;
}, "Your class without __match_args__ takes no positional sub-patterns: TypeError", "p"),

"t30-choose": diagram("Let the Question Pick the Tool", 300, () => {
    let s = card(230, 14, 260, 36, "What decides the branch?", "p");
    s += seg(360, 50, 360, 70, "s") + seg(126, 70, 594, 70, "s");
    [126, 360, 594].forEach((x) => { s += arr(x, 70, x, 98, "s"); });
    s += card2(16, 102, 220, 46, "the shape of a value", "and you need parts", "b");
    s += card2(250, 102, 220, 46, "one exact key", "value or function", "b");
    s += card2(484, 102, 220, 46, "ranges, mixed tests", "several variables", "b");
    [126, 360, 594].forEach((x) => { s += arr(x, 152, x, 184, "g"); });
    s += card(16, 188, 220, 40, "match", "g") + card(250, 188, 220, 40, "dict lookup", "g") + card(484, 188, 220, 40, "if / elif", "g");
    return s;
}, "Use match for structure, not as a longer way to write a lookup", "g"),
    });

    /* Topic 31: Iterators and itertools */
    Object.assign(DIAGRAMS, {
"t31-iterable-iterator": diagram("One List Can Feed Many Iterators", 270, () => {
    let s = txt(150, 40, "iterable: the data", C.muted, 11);
    s += cells(["3.2", "3.2", "3.5"], 54, 100, 64, { idx: true });
    s += txt(56, 156, "prices", C.text, 12, "start");
    s += card2(420, 40, 270, 48, "first: at position 2", "next(first) gives 3.5", "a");
    s += card2(420, 140, 270, 48, "second: at position 1", "next(second) gives 3.2", "g");
    s += arr(416, 64, 230, 103, "a") + arr(416, 164, 166, 136, "g");
    s += mid(330, 62, "iter(prices)", "a") + mid(330, 176, "iter(prices)", "g");
    return s;
}, "The list keeps the items. Each iterator keeps only its own position.", "b"),
"t31-hidden-reads": diagram("A Search Also Moves the Position", 216, () => {
    let s = note(40, 34, "numbers = iter([1, 2, 3, 4, 5, 6])", "w", "start", 11.5);
    s += cells(["1", "2", "3", "4", "5", "6"], 40, 62, 70, { k: "g", hl: { 0: "s", 1: "s", 2: "a" } });
    s += note(40, 118, "read and gone", "a") + note(250, 118, "still available", "g");
    s += card(500, 58, 190, 40, "3 in numbers: True", "a");
    s += card(500, 118, 190, 40, "list(numbers): 4 5 6", "g");
    return s;
}, "in, zip, any and unpacking all read items. Nothing puts them back.", "a"),
"t31-lazy-pipeline": diagram("A Lazy Pipeline Moves One Item at a Time", 270, () => {
    let s = card2(24, 50, 130, 48, "count(1)", "1, 2, 3, ...", "b");
    s += card2(204, 50, 150, 48, "map(square)", "1, 4, 9, ...", "p");
    s += card2(404, 50, 150, 48, "takewhile(<10)", "stops at 16", "p");
    s += card2(604, 50, 92, 48, "list", "[1, 4, 9]", "g");
    s += arr(158, 74, 200, 74, "a") + arr(358, 74, 400, 74, "a") + arr(558, 74, 600, 74, "a");
    s += note(24, 34, "items flow to the right, one at a time", "a");
    const rows = [["pull 1", "1", "1", "kept"], ["pull 2", "2", "4", "kept"], ["pull 3", "3", "9", "kept"], ["pull 4", "4", "16", "stop"]];
    rows.forEach((r, i) => {
        const y = 118 + i * 24;
        s += note(24, y + 12, r[0]) + mid(89, y + 12, r[1], "w", 11) + mid(279, y + 12, r[2], "w", 11) + mid(479, y + 12, r[3], r[3] === "stop" ? "r" : "g", 11);
    });
    return s;
}, "count never ends, yet the program does: only four numbers are ever made", "g"),
"t31-groupby-runs": diagram("groupby Splits at Every Key Change", 250, () => {
    let s = panel(14, 12, 336, 180, "AS IT COMES", "r") + panel(370, 12, 336, 180, "SORTED FIRST", "g");
    s += cells(["a", "a", "b", "a", "a"], 62, 58, 48, { hl: { 2: "a" } });
    s += card(62, 116, 94, 32, "a × 2", "r") + card(160, 116, 44, 32, "b", "a") + card(208, 116, 94, 32, "a × 2", "r");
    s += mid(182, 178, "3 runs: a comes twice", "r", 11);
    s += cells(["a", "a", "a", "a", "b"], 418, 58, 48, { hl: { 4: "a" } });
    s += card(418, 116, 190, 32, "a × 4", "g") + card(612, 116, 46, 32, "b", "a");
    s += mid(538, 178, "2 groups: one per key", "g", 11);
    return s;
}, "groupby compares neighbours only: sort by the same key to get one group per key", "a"),
"t31-combinatorics-size": diagram("Output Size Explodes With Input Size", 240, () => {
    let s = note(24, 32, "picking 3 from 10 items", "w", "start", 11.5);
    s += bars([["product", 1000, "r", "1,000"], ["permutations", 720, "a", "720"], ["combinations", 120, "g", "120"]], 24, 52, 660, { labelW: 120, step: 38, h: 24, max: 1000, endW: 70 });
    s += note(24, 180, "all orders of 10 items: permutations gives 3,628,800 tuples", "r");
    return s;
}, "Compute the size with math.perm or math.comb before you loop", "r"),
"t31-tee-buffer": diagram("tee Stores the Gap Between Its Branches", 260, () => {
    let s = note(24, 34, "source items", "w", "start", 11.5);
    s += cells(["10", "20", "30", "40", "50"], 150, 46, 72, { hl: { 1: "a", 2: "a", 3: "a" } });
    s += card(24, 140, 150, 40, "branch b", "g") + card(420, 140, 170, 40, "branch a", "b");
    s += arr(99, 136, 250, 84, "g") + arr(505, 136, 478, 84, "b");
    s += note(24, 198, "b has read 1 item, next is 20", "g") + note(420, 198, "a has read 4 items, next is 50", "b");
    s += mid(294, 108, "held for b: 20, 30, 40", "a", 11.5);
    return s;
}, "The further one branch runs ahead, the more memory tee holds", "a"),
    });

    /* Topic 32: Generators */
    Object.assign(DIAGRAMS, {
"t32-pause-resume": diagram("A yield Pauses the Function and Keeps Its Locals", 290, () => {
    let s = lanes([["caller", "b"], ["running(rows)", "a"]], [
        [0, 1, "next(gen)", "a"],
        [1, 0, "yield 320", "g"],
        ["at", 1, "paused: total = 320", "p"],
        [0, 1, "next(gen)", "a"],
        [1, 0, "yield 640", "g"],
        ["at", 1, "paused: total = 640", "p"],
    ], { x: 180, X: 540, w: 170, step: 30 });
    return s;
}, "The call keeps its frame: the next request starts from the saved total", "a"),

"t32-four-states": diagram("A Generator Moves Through Four States", 280, () => {
    let s = card2(20, 84, 150, 46, "GEN_CREATED", "no line has run", "s");
    s += card2(285, 84, 150, 46, "GEN_RUNNING", "body executing", "a");
    s += card2(550, 16, 150, 46, "GEN_SUSPENDED", "paused at yield", "p");
    s += card2(550, 176, 150, 46, "GEN_CLOSED", "final: no way back", "r");
    s += arr(174, 107, 281, 107, "a") + mid(227, 99, "next()", "a");
    s += curve("M390 80 Q450 24 546 30", "g") + tag(440, 42, "yield", "g");
    s += curve("M546 54 Q480 66 439 92", "a") + tag(520, 90, "next() / send()", "a");
    s += curve("M390 134 Q440 200 546 200", "r") + tag(440, 184, "return / raise", "r");
    s += curve("M95 134 Q110 214 546 214", "s", "5 4") + tag(220, 200, "close() before start");
    return s;
}, "Only a suspended or new generator can be resumed", "p"),

"t32-yield-from": diagram("yield from Connects the Caller to the Inner Generator", 250, () => {
    let s = card2(20, 76, 150, 54, "caller", "for line in report()", "b");
    s += card2(285, 76, 150, 54, "report()", "waits at yield from", "p");
    s += card2(550, 76, 150, 54, "section()", "runs the loop", "a");
    s += curve("M625 72 Q360 -4 95 72", "g") + tag(360, 42, "yielded 320, 320, 350 pass through", "g");
    s += curve("M95 134 Q360 196 625 134", "a", "5 4") + tag(360, 164, "send() and throw() pass in", "a");
    s += arr(546, 103, 439, 103, "g") + mid(492, 95, "return 990", "g");
    return s;
}, "The returned 990 becomes the value of the yield from expression", "g"),

"t32-close-cleanup": diagram("close() Raises GeneratorExit at the Paused yield", 250, () => {
    let s = panel(14, 12, 336, 172, "Before: GEN_SUSPENDED", "p");
    s += card(34, 54, 296, 28, "try:", "s") + card(34, 90, 296, 28, "    yield \"a\"   <- paused here", "a");
    s += card(34, 126, 296, 28, "finally: print(\"close\")", "s");
    s += panel(370, 12, 336, 172, "After gen.close()", "g");
    s += card(390, 54, 296, 28, "GeneratorExit raised at the yield", "r");
    s += arr(538, 85, 538, 103, "r");
    s += card(390, 108, 296, 28, "finally runs, prints close", "g");
    s += note(538, 162, "state is GEN_CLOSED", "w", "middle", 11);
    return s;
}, "Put cleanup in finally or with: it runs on close as well as on normal end", "g"),

"t32-one-row-pipeline": diagram("A Pipeline Holds One Row, a List Holds Them All", 300, () => {
    let s = panel(14, 12, 336, 222, "Lists: every result is stored", "r");
    [["read", ["id 3", "id 6", "id 7", "id 11"]],
        ["filter", ["id 3", "id 7", "id 11"]],
        ["convert", ["3.20", "3.20", "3.50"]]].forEach(([name, values], i) => {
        const y = 56 + i * 56;
        s += note(30, y + 20, name, "w", "start", 11) + cells(values, 116, y, 54, { k: "r" });
    });
    s += panel(370, 12, 336, 222, "Generators: one row moves", "g");
    ["read", "filter", "convert"].forEach((name, i) => {
        const y = 56 + i * 56;
        s += card(400, y, 120, 32, name, "p");
        if (i < 2) s += arr(460, y + 35, 460, y + 53, "a");
    });
    s += card2(570, 106, 116, 44, "id 3", "the only row", "g");
    s += note(628, 176, "then id 6, ...", "", "middle", 10.6);
    return s;
}, "Memory follows what is stored at once, not the number of rows", "g"),
    });

    /* Topic 33: Functions in Depth: Signatures, Defaults and Introspection */
    Object.assign(DIAGRAMS, {
"t33-parameter-kinds": diagram("Two Markers Make Five Kinds", 236, () => {
    let s = mid(360, 28, "def f(a, b, /, c, d=4, *args, e, g=7, **kw)", "w", 13);
    const zones = [["a, b", "positional-only", "f(1, 2)", "p"], ["c, d=4", "either way", "f(.., 3, d=5)", "b"], ["*args", "extra positions", "a tuple", "a"], ["e, g=7", "keyword-only", "e=6", "g"], ["**kw", "extra names", "a dict", "a"]];
    zones.forEach(([names, kind, use, k], i) => {
        const x = 14 + i * 140;
        s += card2(x, 70, 132, 48, names, kind, k) + mid(x + 66, 140, use);
    });
    s += mid(150, 58, "/  ends position-only", "p") + mid(360, 170, "* or *args starts keyword-only", "g");
    s += seg(150, 64, 150, 126, "p", "4 4") + arr(360, 156, 430, 124, "g");
    return s;
}, "Before / no names; after * only names; in between the caller chooses", "b"),

"t33-binding-slots": diagram("Position First, Then Name, Then Default", 286, () => {
    let s = mid(360, 26, 'add(3.20, "coffee", note="Flat white")', "w", 12.5);
    const xs = [150, 290, 430, 570];
    ["amount", "category", "currency", "note"].forEach((n, i) => { s += mid(xs[i] + 60, 52, n, "w", 11.5); });
    const rows = [["1 position", ["3.20", "coffee", "", ""], ["a", "a", "s", "s"]], ["2 name", ["3.20", "coffee", "", "Flat white"], ["b", "b", "s", "a"]], ["3 default", ["3.20", "coffee", "EUR", "Flat white"], ["b", "b", "a", "b"]]];
    rows.forEach(([label, vals, ks], r) => {
        const y = 64 + r * 54;
        s += note(20, y + 24, label, "w", "start", 11.5);
        vals.forEach((v, i) => { s += card(xs[i], y, 120, 38, v || "empty", v ? ks[i] : "s"); });
    });
    s += mid(360, 228, "amber = filled in this pass", "a");
    return s;
}, "A slot filled twice, or left empty, is a TypeError and the body never runs", "a"),

"t33-default-once": diagram("One def, One Default Object", 262, () => {
    let s = panel(14, 12, 300, 192, "when def runs (once)", "p") + panel(406, 12, 300, 192, "each later call", "b");
    s += card2(34, 58, 260, 44, "evaluate []", "one list is built", "p");
    s += arr(164, 106, 164, 136, "p") + card2(34, 140, 260, 44, "remember.__defaults__", "([],) keeps that list", "g");
    s += card(426, 58, 260, 34, 'remember("rent")', "b") + card(426, 104, 260, 34, 'remember("coffee")', "b");
    s += card2(426, 150, 260, 44, "seen", "['rent', 'coffee']", "r");
    s += curve("M298 162 Q360 215 422 176", "g") + tag(360, 134, "same list", "g");
    return s;
}, "A default is an object made at def time, not a recipe run at each call", "a"),

"t33-sentinel-choice": diagram("Pick the Default by What None Means", 292, () => {
    let s = card(220, 14, 280, 36, "may the caller omit it?", "b");
    s += arr(220, 32, 130, 80, "s") + tag(160, 56, "no", "r") + card2(20, 84, 200, 44, "no default", "required argument", "s");
    s += arr(360, 54, 360, 80, "a") + tag(380, 70, "yes", "g") + card(250, 84, 220, 44, "is one value always right?", "b");
    s += arr(474, 106, 540, 106, "g") + tag(507, 96, "yes", "g") + card2(544, 84, 160, 44, 'currency="EUR"', "immutable value", "g");
    s += arr(360, 132, 360, 160, "a") + tag(380, 148, "no", "r") + card(220, 164, 280, 40, "is None a real input?", "b");
    s += arr(216, 184, 172, 184, "g") + tag(194, 174, "no", "r") + card2(20, 164, 148, 44, "seen=None", "test with is", "g");
    s += arr(504, 184, 540, 184, "a") + tag(522, 174, "yes", "g") + card2(544, 164, 160, 44, "note=KEEP", "sentinel('KEEP')", "a");
    return s;
}, "Use a sentinel only when None itself is something a caller may want to pass", "g"),

"t33-bound-method": diagram("A Method Is a Function Plus Its Object", 252, () => {
    let s = card2(20, 30, 180, 48, "mira", "an Owner instance", "b") + card2(20, 130, 180, 48, "Owner.label", "plain function", "p");
    s += panel(270, 22, 200, 164, "mira.label", "a");
    s += card2(290, 62, 160, 44, "__self__", "mira", "b") + card2(290, 126, 160, 44, "__func__", "Owner.label", "p");
    s += arr(204, 54, 286, 80, "b") + arr(204, 154, 286, 148, "p");
    s += arr(474, 104, 522, 104, "a") + mid(498, 92, "call", "a");
    s += card2(526, 82, 180, 44, 'label(mira, "rent")', "self is added", "g");
    s += mid(616, 154, 'you wrote ("rent")');
    return s;
}, "Reading through the instance binds it; the call then passes it as self", "b"),

"t33-recursion-stack": diagram("Deep Recursion Fills the Call Stack", 280, () => {
    let s = panel(14, 12, 336, 210, "recursion: one frame per level", "r") + panel(370, 12, 336, 210, "loop: one frame, a list", "g");
    ["depth 1000: RecursionError", "... more frames ...", "deep_total(level 3)", "deep_total(level 2)", "deep_total(level 1)"].forEach((t, i) => {
        s += card(40, 54 + i * 32, 284, 26, t, i === 0 ? "r" : "b");
    });
    s += card(396, 58, 284, 30, "deep_total(data): one frame", "g") + mid(538, 118, "pending, in ordinary memory", "w");
    s += cells(["node", "1", "1", "1"], 434, 132, 52, { hl: { 0: "a" } });
    s += mid(538, 196, "5000 levels are no problem", "g");
    return s;
}, "The limit guards the call stack; a list of pending work does not use it", "g"),
    });

    /* Topic 34: Decorators and functools */
    Object.assign(DIAGRAMS, {
"t34-def-time": diagram("One Call, Made When def Runs", 254, () => {
    let s = panel(14, 12, 420, 180, "WHEN def RUNS (import)", "a");
    s += card2(30, 62, 110, 46, "def add", "make function", "b");
    s += arr(144, 85, 188, 85, "a") + card2(192, 62, 120, 46, "command(add)", "stores it", "p");
    s += arr(252, 112, 252, 140, "a") + card2(192, 144, 120, 38, "name add", "same object", "g");
    s += card2(326, 62, 94, 46, "COMMANDS", "\"add\"", "g") + arr(315, 85, 322, 85, "p");
    s += panel(450, 12, 256, 180, "LATER, ANY NUMBER OF TIMES", "b");
    s += card(470, 64, 216, 32, "add()", "b") + arr(578, 100, 578, 128, "g") + card(470, 132, 216, 32, "runs the body", "g");
    s += mid(578, 182, "the decorator does not run again");
    return s;
}, "The @ line costs one call at definition time, before anyone calls the function", "a"),

"t34-wraps": diagram("wraps Copies the Label, Not the Behaviour", 276, () => {
    let s = panel(14, 12, 250, 200, "ORIGINAL total", "b");
    s += panel(456, 12, 250, 200, "WRAPPER", "g");
    ["__name__  total", "__doc__  Sum a list…", "annotations", "__dict__ entries"].forEach((t, i) => {
        const y = 52 + i * 32;
        s += card(34, y, 210, 26, t, "b") + arr(250, y + 13, 468, y + 13, "a") + card(476, y, 210, 26, t, "g");
    });
    s += tag(360, 50, "copied once by wraps", "a");
    s += card(34, 180, 210, 26, "body: sum(amounts)", "s") + card(476, 180, 210, 26, "body: time, then call", "p");
    s += arr(470, 204, 250, 204, "g", "5 4") + tag(360, 221, "__wrapped__", "g");
    return s;
}, "The name now runs the wrapper body; __wrapped__ leads back to the original", "g"),

"t34-three-layers": diagram("Each Layer Runs at a Different Time", 268, () => {
    let s = "";
    const rows = [
        ["retry(times=3)", "factory", "when the @ line is read", "once", "p"],
        ["decorate(usd_rate)", "decorator", "right after def", "once", "a"],
        ["wrapper()", "wrapper", "when somebody calls usd_rate()", "every call", "g"],
    ];
    rows.forEach(([name, role, when, often, k], i) => {
        const y = 18 + i * 66;
        s += card2(20 + i * 24, y, 190, 46, name, role, k);
        s += mid(400, y + 27, when, "w", 11) + pill(590, y + 9, 100, 28, often, k);
        if (i < 2) s += arr(70 + i * 24, y + 48, 70 + i * 24, y + 62, k);
    });
    s += mid(360, 214, "each layer returns the next one; times, on and delay live on in the closure");
    return s;
}, "Settings go in the factory, the function in the decorator, call data in the wrapper", "p"),

"t34-stack": diagram("The Top Decorator Is the Outer Layer", 250, () => {
    let s = panel(122, 16, 584, 170, "logged  (written on top)", "a");
    s += panel(290, 56, 400, 114, "cache  (written below)", "p");
    s += card2(520, 100, 150, 46, "to_eur", "the function", "g");
    s += card(14, 108, 70, 30, "call", "b");
    s += arr(88, 116, 516, 116, "a") + tag(205, 107, "1. logs first", "a") + tag(400, 107, "2. looks up", "p");
    s += arr(516, 134, 88, 134, "g") + tag(205, 153, "4. back out", "g") + tag(400, 153, "3. result", "g");
    return s;
}, "f = logged(cache(f)): a cache hit turns back at the middle layer, after the log", "a"),

"t34-lru": diagram("A Full LRU Cache Drops the Oldest Use", 292, () => {
    let s = mid(160, 24, "call") + mid(350, 24, "oldest", "w") + mid(462, 24, "newest", "w") + mid(620, 24, "result");
    const rows = [
        ["rate(\"USD\")", ["USD", null], ["a", "s"], "miss: store", "r"],
        ["rate(\"GBP\")", ["USD", "GBP"], ["b", "a"], "miss: store", "r"],
        ["rate(\"USD\")", ["GBP", "USD"], ["b", "g"], "hit: now newest", "g"],
        ["rate(\"INR\")", ["USD", "INR"], ["b", "a"], "miss: GBP out", "r"],
        ["rate(\"GBP\")", ["INR", "GBP"], ["b", "a"], "miss: USD out", "r"],
    ];
    rows.forEach(([call, slots, ks, res, k], i) => {
        const y = 34 + i * 40;
        s += card(90, y, 140, 30, call, "b");
        slots.forEach((v, j) => { s += card(300 + j * 112, y, 100, 30, v || "empty", ks[j]); });
        s += pill(550, y + 1, 140, 28, res, k);
    });
    return s;
}, "maxsize=2: a hit protects an entry; 1 hit and 4 misses in these five calls", "a"),

"t34-method-leak": diagram("A Class-Wide Cache Holds Every Instance", 262, () => {
    let s = panel(14, 12, 336, 196, "lru_cache ON A METHOD", "r");
    s += card2(30, 58, 130, 44, "Report.total", "one cache", "p") + arr(164, 80, 214, 80, "r") + card2(218, 58, 116, 44, "key", "(self,)", "a");
    s += arr(276, 106, 276, 146, "r") + card2(218, 150, 116, 44, "report", "stays alive", "r");
    s += note(30, 176, "del report:", "w") + note(30, 192, "not freed", "r");
    s += panel(370, 12, 336, 196, "cached_property", "g");
    s += card2(590, 58, 100, 44, "report", "instance", "b") + arr(640, 106, 640, 146, "g") + card2(560, 150, 130, 44, "__dict__", "total: 9.90", "g");
    s += card2(386, 58, 130, 44, "Report.total", "holds no data", "s");
    s += note(386, 176, "del report:", "w") + note(386, 192, "value goes too", "g");
    return s;
}, "Keep per-object results on the object, or the cache decides how long it lives", "r"),

"t34-dispatch": diagram("Dispatch Walks the MRO to the Nearest Match", 252, () => {
    let s = card(20, 40, 130, 32, "show(True)", "b") + arr(154, 56, 188, 56, "a") + card2(192, 34, 120, 46, "bool", "not registered", "s");
    s += arr(316, 56, 366, 56, "a") + tag(341, 44, "next", "a") + card2(370, 34, 120, 46, "int", "registered", "g");
    s += arr(494, 56, 544, 56, "s", "5 4") + card2(548, 34, 150, 46, "object", "never reached", "s");
    s += arr(430, 84, 430, 118, "g") + card(350, 122, 160, 32, "int version", "g") + arr(430, 158, 430, 176, "g") + mid(430, 192, "int: True", "g", 11.5);
    s += mid(170, 130, "bool.__mro__ is", "w") + mid(170, 150, "bool, int, object", "a", 11.5) + mid(170, 170, "first registered one wins");
    return s;
}, "Only the first argument's type is used; object is the fallback at the end", "g"),
    });

    /* Topic 35: Context Managers and contextlib */
    Object.assign(DIAGRAMS, {
"t35-with-steps": diagram("as Receives What __enter__ Returns", 264, () => {
    let s = card2(14, 40, 138, 46, "Batch(ledger)", "1. evaluated", "b") + arr(156, 63, 190, 63, "a");
    s += card2(194, 40, 138, 46, "manager", "a Batch object", "b") + arr(336, 63, 370, 63, "a");
    s += card2(374, 40, 138, 46, "__enter__()", "2. returns a list", "p") + arr(516, 63, 550, 63, "a");
    s += card2(554, 40, 152, 46, "rows = []", "3. bound by as", "g");
    s += arr(630, 90, 630, 140, "a");
    s += card2(554, 144, 152, 46, "body", "4. rows.append", "a") + arr(550, 167, 516, 167, "a");
    s += card2(374, 144, 138, 46, "__exit__(...)", "5. on manager", "p") + arr(370, 167, 336, 167, "a");
    s += card2(194, 144, 138, 46, "after block", "or error goes on", "s");
    s += arr(300, 90, 400, 140, "s", "5 4") + note(246, 118, "same object", "", "start");
    return s;
}, "The manager does the work; rows is only what __enter__ handed back", "b"),
"t35-exit-verdict": diagram("Only an Error Listens to the Return Value", 270, () => {
    let s = panel(14, 12, 220, 196, "NO ERROR", "g") + panel(250, 12, 220, 196, "ERROR + false", "r") + panel(486, 12, 220, 196, "ERROR + true", "a");
    s += card(32, 56, 184, 30, "exit(None, None, None)", "b", 10.6) + card(268, 56, 184, 30, "exit(ValueError, ...)", "b", 10.6) + card(504, 56, 184, 30, "exit(ValueError, ...)", "b", 10.6);
    s += arr(124, 90, 124, 112, "g") + arr(360, 90, 360, 112, "r") + arr(596, 90, 596, 112, "a");
    s += pill(32, 116, 184, 28, "result ignored", "s") + pill(268, 116, 184, 28, "returns None", "r") + pill(504, 116, 184, 28, "returns True", "a");
    s += arr(124, 148, 124, 166, "g") + arr(360, 148, 360, 166, "r") + arr(596, 148, 596, 166, "a");
    s += card(32, 170, 184, 28, "carry on", "g") + card(268, 170, 184, 28, "error raised again", "r") + card(504, 170, 184, 28, "error is gone", "a");
    return s;
}, "A true value hides every error, Ctrl+C included: check exc_type first", "a"),
"t35-nesting": diagram("Managers Close in Reverse Order", 250, () => {
    let s = card(20, 24, 110, 34, "enter a", "b") + card(162, 76, 110, 34, "enter b", "b");
    s += card(304, 128, 110, 34, "body", "a");
    s += card(446, 76, 110, 34, "exit b", "g") + card(588, 24, 110, 34, "exit a", "g");
    s += arr(132, 50, 160, 80, "a") + arr(274, 102, 302, 132, "a") + arr(416, 132, 444, 102, "a") + arr(558, 80, 586, 50, "a");
    s += seg(134, 41, 584, 41, "s", "3 5") + tag(359, 45, "a is open all this time", "");
    s += seg(276, 93, 442, 93, "s", "3 5") + tag(359, 97, "b is open", "");
    s += mid(359, 184, "One line with a, b behaves like with b nested inside with a", "w");
    return s;
}, "Last entered is first exited, so b may safely depend on a", "g"),
"t35-generator-halves": diagram("yield Splits the Function in Two", 292, () => {
    let s = card(200, 14, 260, 30, "old = settings['dry_run']", "b") + card(200, 50, 260, 30, "settings['dry_run'] = True", "b");
    s += card(200, 100, 260, 34, "yield", "a", 12.5);
    s += card(200, 154, 260, 30, "finally:", "g") + card(200, 190, 260, 30, "settings['dry_run'] = old", "g");
    s += seg(184, 14, 184, 80, "b", "", 2.4) + seg(184, 154, 184, 220, "g", "", 2.4);
    s += card2(24, 24, 146, 46, "__enter__", "runs to yield", "b") + card2(24, 164, 146, 46, "__exit__", "resumes after", "g");
    s += card2(530, 94, 176, 46, "the with block", "runs while paused", "a") + arr(464, 117, 526, 117, "a");
    s += note(476, 172, "an error in the block", "r") + note(476, 188, "is raised AT yield", "r");
    return s;
}, "Without try, a failed block skips the lines after yield", "g"),
"t35-exitstack": diagram("ExitStack Unwinds Like Nested with", 266, () => {
    let s = panel(14, 12, 214, 196, "1. REGISTER", "b") + panel(253, 12, 214, 196, "2. THE STACK", "p") + panel(492, 12, 214, 196, "3. LEAVE BLOCK", "g");
    ["close 01", "close 02", "close 03"].forEach((t, i) => {
        s += card(36, 56 + i * 46, 170, 32, "+ " + t, "b");
        s += card(275, 56 + (2 - i) * 46, 170, 32, t, "p");
        s += card(514, 56 + i * 46, 170, 32, (i + 1) + ". close 0" + (3 - i), "g");
    });
    s += arr(230, 110, 250, 110, "a") + arr(469, 110, 489, 110, "a");
    return s;
}, "Last registered runs first; pop_all() empties the stack and runs nothing", "b"),
"t35-reuse": diagram("How Many Times Can One Manager Be Used?", 256, () => {
    let s = mid(330, 24, "used once", "w") + mid(478, 24, "again, after", "w") + mid(626, 24, "inside itself", "w");
    const rows = [
        ["single use", "@contextmanager object", ["g", "r", "r"], ["works", "fails", "fails"]],
        ["reusable", "Lock, ExitStack", ["g", "g", "r"], ["works", "works", "wrong"]],
        ["reentrant", "RLock, suppress", ["g", "g", "g"], ["works", "works", "works"]],
    ];
    rows.forEach(([name, ex, ks, words], i) => {
        const y = 40 + i * 54;
        s += card2(20, y, 226, 44, name, ex, "b");
        ks.forEach((k, j) => { s += pill(268 + j * 148, y + 7, 124, 30, words[j], k); });
    });
    return s;
}, "When in doubt, create a new manager in each with line", "a"),
"t35-what-exit-does": diagram("Same Keyword, Different Cleanup", 306, () => {
    let s = "";
    const rows = [
        ["open(path)", "close the file", "closed", "g"],
        ["threading.Lock()", "release()", "unlocked", "g"],
        ["localcontext()", "restore settings", "as before", "g"],
        ["TemporaryDirectory()", "delete the tree", "gone", "g"],
        ["sqlite3 connection", "commit or roll back", "STILL OPEN", "r"],
    ];
    rows.forEach(([obj, act, after, k], i) => {
        const y = 14 + i * 47;
        s += card(30, y, 210, 34, obj, "b") + arr(246, y + 17, 286, y + 17, "a");
        s += card(290, y, 210, 34, act, "p") + arr(506, y + 17, 546, y + 17, "a");
        s += card(550, y, 140, 34, after, k);
    });
    return s;
}, "with promises that __exit__ runs, not that the object is closed", "r"),
    });

    /* Topic 36: Exceptions in Depth */
    Object.assign(DIAGRAMS, {
"t36-tree": diagram("Stop Requests Sit Beside Exception, Not Under It", 300, () => {
    let s = card(270, 40, 180, 32, "BaseException", "p", 12);
    s += seg(360, 72, 360, 86) + seg(100, 86, 608, 86);
    [100, 298, 454, 608].forEach((x) => { s += seg(x, 86, x, 102); });
    s += card(30, 102, 140, 32, "Exception", "b", 12);
    s += card(220, 102, 156, 32, "KeyboardInterrupt", "r");
    s += card(394, 102, 120, 32, "SystemExit", "r");
    s += card(536, 102, 144, 32, "GeneratorExit", "r");
    s += mid(298, 154, "Ctrl-C", "r") + mid(454, 154, "sys.exit()", "r") + mid(608, 154, "close()", "r");
    s += seg(100, 134, 100, 170) + seg(74, 170, 196, 170, "b") + seg(74, 170, 74, 180, "b") + seg(196, 170, 196, 180, "b");
    s += card(18, 180, 112, 28, "ValueError", "b") + card(140, 180, 112, 28, "OSError", "b");
    s += card(18, 214, 112, 28, "LookupError", "b") + card(140, 214, 112, 28, "TypeError", "b");
    s += note(300, 198, "except Exception catches the blue side", "b");
    s += note(300, 218, "and lets the red requests pass", "r");
    return s;
}, "Catch Exception: a request to stop still gets through", "b"),

"t36-unwind": diagram("Each Frame Left Behind Adds One Traceback Link", 290, () => {
    let s = note(24, 44, "call stack") + note(330, 44, "error.__traceback__ (linked by tb_next)");
    const rows = [[56, "<module>  line 10", "has except", "g"], [116, "load  line 7", "no handler", "b"], [176, "parse  line 4", "raises here", "r"]];
    rows.forEach(([y, a, b, k]) => { s += card2(24, y, 170, 42, a, b, k); });
    s += arr(214, 196, 214, 80, "a") + note(222, 108, "search", "a") + note(222, 122, "goes up", "a");
    s += card2(330, 56, 190, 42, "tb: <module>", "tb_lineno 10", "g");
    s += card2(330, 116, 190, 42, "tb: load", "tb_lineno 7", "b");
    s += card2(330, 176, 190, 42, "tb: parse", "tb_lineno 4", "r");
    s += arr(425, 100, 425, 112) + arr(425, 160, 425, 172);
    s += note(540, 80, "head: added last", "g") + note(540, 200, "tail: added first", "r");
    return s;
}, "The list runs from the catching frame down to the line that raised", "a"),

"t36-chain": diagram("The from Clause Chooses What the Report Shows", 270, () => {
    const cols = [[14, "raise New()", "context", "KeyError", "None", "shows both:", "\"During handling\"", "a"],
        [250, "raise New() from e", "cause", "KeyError", "KeyError", "shows both:", "\"direct cause\"", "g"],
        [486, "raise New() from None", "none", "KeyError", "None", "shows New only", "context is kept", "b"]];
    let s = "";
    cols.forEach(([x, title, , ctx, cause, l1, l2, k]) => {
        s += panel(x, 12, 220, 200, title, k);
        s += note(x + 14, 66, "__context__") + card(x + 110, 52, 96, 24, ctx, "b");
        s += note(x + 14, 100, "__cause__") + card(x + 110, 86, 96, 24, cause, cause === "None" ? "s" : "g");
        s += note(x + 14, 134, "suppress") + card(x + 110, 120, 96, 24, x === 14 ? "False" : "True", x === 14 ? "s" : "p");
        s += mid(x + 110, 174, l1, k) + mid(x + 110, 192, l2, k);
    });
    return s;
}, "Wrap with from e; hide with from None only when the old error says nothing", "g"),

"t36-hierarchy": diagram("One Base Class, One Subclass per Reaction", 270, () => {
    let s = card(280, 38, 160, 30, "Exception", "s", 12) + arr(360, 70, 360, 88);
    s += card(260, 92, 200, 32, "SpendbookError", "p", 12);
    s += seg(360, 124, 360, 138) + seg(122, 138, 598, 138);
    [122, 360, 598].forEach((x) => { s += arr(x, 138, x, 154); });
    s += card2(24, 158, 196, 42, "ParseError", ".line  .text", "b");
    s += card2(262, 158, 196, 42, "UnknownCurrencyError", ".code", "b");
    s += card2(500, 158, 196, 42, "BudgetExceededError", ".category  .over", "b");
    s += mid(122, 216, "fix the input") + mid(360, 216, "add a rate") + mid(598, 216, "warn the user");
    s += note(484, 112, "catch all: except SpendbookError", "p");
    return s;
}, "Add a class only when the caller would do something different", "p"),

"t36-finally": diagram("finally Runs Last, and Can Overrule the Result", 270, () => {
    let s = card2(20, 96, 170, 50, "pending", "KeyError in flight", "r");
    const rows = [[40, "ends normally", "KeyError goes on", "g"], [100, "raises OSError", "OSError, context KeyError", "a"], [160, "runs return 0", "caller gets 0, error gone", "r"]];
    rows.forEach(([y, how, out, k]) => {
        s += curve(`M192 121 C 224 121, 224 ${y + 21}, 256 ${y + 21}`, k);
        s += card2(260, y, 170, 42, "finally", how, k);
        s += arr(434, y + 21, 470, y + 21, k);
        s += card(474, y + 4, 226, 34, out, k);
    });
    return s;
}, "Keep return, break and continue out of finally", "r"),

"t36-split": diagram("split() Keeps the Shape of the Tree", 300, () => {
    let s = note(24, 46, "group.split(ValueError)", "w");
    const tree = (x, k, title, top, inner) => {
        let t = panel(x, 58, 220, 180, title, k);
        t += card(x + 50, 98, 120, 26, "import", "p");
        t += seg(x + 110, 124, x + 110, 134) + seg(x + 58, 134, x + 162, 134) + seg(x + 58, 134, x + 58, 144) + seg(x + 162, 134, x + 162, 144);
        t += card(x + 10, 144, 96, 26, top[0], top[1]) + card(x + 114, 144, 96, 26, "nested", "p");
        t += seg(x + 162, 170, x + 162, 188);
        t += card(x + 114, 188, 96, 26, inner[0], inner[1]);
        return t;
    };
    let body = panel(14, 58, 240, 180, "one group", "b");
    body += card(74, 98, 120, 26, "import", "p");
    body += seg(134, 124, 134, 134) + seg(58, 134, 194, 134) + seg(58, 134, 58, 144) + seg(194, 134, 194, 144);
    body += card(20, 144, 92, 26, "Value 1", "a") + card(148, 144, 92, 26, "nested", "p");
    body += seg(194, 170, 194, 180) + seg(134, 180, 230, 180) + seg(134, 180, 134, 188) + seg(212, 180, 212, 188);
    body += card(88, 188, 80, 26, "Key 2", "b") + card(174, 188, 72, 26, "Value 3", "a", 10.6);
    s += body;
    const side = (x, k, title, a, b) => {
        let t = panel(x, 58, 206, 180, title, k);
        t += card(x + 43, 98, 120, 26, "import", "p");
        t += seg(x + 103, 124, x + 103, 134) + seg(x + 55, 134, x + 151, 134) + seg(x + 55, 134, x + 55, 144) + seg(x + 151, 134, x + 151, 144);
        t += card(x + 10, 144, 90, 26, a, k) + card(x + 106, 144, 90, 26, "nested", "p");
        t += seg(x + 151, 170, x + 151, 188) + card(x + 106, 188, 90, 26, b, k);
        return t;
    };
    s += side(268, "a", "match", "Value 1", "Value 3");
    let rest = panel(486, 58, 220, 180, "rest", "b");
    rest += card(536, 98, 120, 26, "import", "p") + seg(596, 124, 596, 144);
    rest += card(548, 144, 96, 26, "nested", "p") + seg(596, 170, 596, 188) + card(548, 188, 96, 26, "Key 2", "b");
    return s + rest;
}, "Both halves keep the group names, traceback and notes", "a"),

"t36-warn": diagram("The First Matching Filter Decides the Fate", 290, () => {
    let s = card2(14, 112, 176, 46, "warn() in lib.py", "DeprecationWarning", "a");
    s += arr(192, 135, 222, 135, "a");
    s += panel(226, 36, 280, 190, "filters, top down", "b");
    s += card(240, 74, 252, 30, "default, only for __main__", "s");
    s += card(240, 112, 252, 30, "ignore DeprecationWarning", "a");
    s += card(240, 150, 252, 30, "ignore ResourceWarning", "s");
    s += note(240, 200, "no filter matches: default", "");
    s += arr(496, 127, 534, 127, "a");
    s += card2(538, 104, 168, 46, "silent", "module is not __main__", "r");
    s += note(538, 180, "-W default: print it", "g") + note(538, 198, "-W error: raise it", "r");
    return s;
}, "-W and PYTHONWARNINGS put your filters above the built-in ones", "b"),
    });

    /* Topic 37: Attribute Lookup, Properties and __slots__ */
    Object.assign(DIAGRAMS, {
"t37-lookup-order": diagram("The First Match Wins, and the Class Is Asked First", 382, () => {
    const rows = [
        ["1  class: data descriptor?", "call its __get__", "p"],
        ["2  name in obj.__dict__?", "return that value", "b"],
        ["3  class: has __get__?", "call it (method)", "p"],
        ["4  class: plain value?", "return it as it is", "b"],
        ["5  class: __getattr__?", "call it as fallback", "a"],
    ];
    let s = "";
    rows.forEach((r, i) => {
        const y = 40 + i * 50;
        s += card(40, y, 250, 32, r[0], r[2]) + arr(294, y + 16, 446, y + 16, "g") + tag(370, y + 12, "yes", "g") + card(450, y, 220, 32, r[1], "g");
        if (i < 4) s += arr(120, y + 34, 120, y + 48, "s") + note(132, y + 45, "no");
    });
    s += arr(120, 274, 120, 290, "r") + note(132, 288, "no", "r") + card(40, 294, 250, 28, "AttributeError", "r");
    s += note(450, 30, "stops at the first yes", "g");
    return s;
}, "The class decides how a name behaves; the instance only holds values", "g"),

"t37-data-vs-nondata": diagram("Same Name in Two Places: Who Wins?", 286, () => {
    let s = panel(14, 34, 340, 190, "total is a property", "p") + panel(366, 34, 340, 190, "describe is a method", "b");
    s += card2(30, 82, 150, 46, "class", "property total", "g") + card2(188, 82, 150, 46, "e.__dict__", "'total': ...", "s");
    s += card2(382, 82, 150, 46, "class", "def describe", "s") + card2(540, 82, 150, 46, "e.__dict__", "'describe': ...", "g");
    s += arr(105, 132, 105, 166, "g") + arr(615, 132, 615, 166, "g");
    s += card(30, 170, 210, 32, "e.total → class wins", "g") + card(480, 170, 210, 32, "instance wins", "g");
    s += note(254, 190, "data", "g") + note(382, 190, "non-data", "a");
    return s;
}, "A property beats the instance dict; the instance dict beats a method", "p"),

"t37-shadowing": diagram("Assigning Through an Instance Hides, It Does Not Change", 280, () => {
    let s = card2(240, 40, 240, 46, "class Budget", "limit = 1400.00", "p");
    s += card2(60, 150, 230, 46, "april.__dict__", "'limit': 950.00", "a") + card2(430, 150, 230, 46, "march.__dict__", "{}  (empty)", "s");
    s += arr(545, 146, 440, 90, "g") + note(512, 112, "march.limit reads 1400.00", "g");
    s += arr(175, 146, 280, 90, "s", "5 4") + note(36, 108, "not reached:") + note(36, 124, "april has its own");
    s += mid(175, 216, "april.limit reads 950.00", "a") + mid(545, 216, "nothing was assigned here");
    return s;
}, "del april.limit removes the key, and 1400.00 shows through again", "a"),

"t37-two-hooks": diagram("One Hook Sees Every Read, the Other Only Misses", 270, () => {
    let s = card(14, 52, 180, 36, "s.base_currency", "b") + card(14, 156, 180, 36, "s.theme", "b");
    s += card2(254, 46, 200, 48, "__getattribute__", "every read", "p") + card2(254, 150, 200, 48, "__getattribute__", "every read", "p");
    s += arr(198, 70, 250, 70, "a") + arr(198, 174, 250, 174, "a");
    s += arr(458, 70, 530, 70, "g") + tag(494, 62, "found", "g") + card(534, 52, 172, 36, "'EUR'", "g");
    s += arr(458, 174, 530, 174, "r") + tag(494, 166, "raises", "r") + card2(534, 150, 172, 48, "__getattr__", "misses only", "a");
    s += mid(354, 122, "AttributeError is the signal for the fallback");
    return s;
}, "__getattribute__ runs always; __getattr__ runs only after AttributeError", "b"),

"t37-property-write": diagram("A Property Puts a Checkpoint in Front of the Value", 262, () => {
    let s = card2(14, 92, 176, 48, "march.limit = x", "looks like data", "b") + card2(262, 92, 170, 48, "limit setter", "value < 0 ?", "p");
    s += arr(194, 116, 258, 116, "a");
    s += arr(436, 104, 530, 66, "g") + note(444, 66, "no", "g") + card2(534, 40, 172, 48, "march.__dict__", "'_limit': x", "g");
    s += arr(436, 128, 530, 166, "r") + note(446, 172, "yes", "r") + card2(534, 144, 172, 48, "ValueError", "nothing stored", "r");
    s += mid(102, 164, "caller code") + mid(347, 164, "your code");
    return s;
}, "Every assignment passes the check, including the one in __init__", "g"),

"t37-slots-memory": diagram("Slots Drop the Per-Object Dictionary", 232, () => {
    let s = bars([["plain, dict used", 168, "r", "168 bytes"], ["plain", 104, "a", "104 bytes"], ["__slots__", 64, "g", "64 bytes"]], 30, 42, 660, { labelW: 140, step: 36, max: 168 });
    s += note(30, 168, "bytes per object, 4 attributes, 100,000 objects, 64-bit CPython 3.15.3");
    return s;
}, "Worth it for very many small objects; measure before you decide", "g"),
    });

    /* Topic 38: Descriptors */
    Object.assign(DIAGRAMS, {
"t38-binding": diagram("__get__ Glues the Instance to the Function", 262, () => {
    let s = panel(14, 12, 206, 190, "class Expense", "b") + card2(30, 62, 174, 46, "describe", "a plain function", "p") + note(30, 134, "has __get__, no __set__") + note(30, 154, "so: non-data") + note(30, 174, "one for all instances");
    s += panel(500, 12, 206, 190, "instance e", "b") + card2(516, 62, 174, 46, "note", "'Flat white'", "b") + note(516, 134, "no 'describe' in here") + note(516, 154, "so the class answers");
    s += card2(270, 62, 180, 46, "bound method", "__func__ + __self__", "a");
    s += arr(208, 85, 266, 85, "a") + arr(496, 85, 454, 85, "a");
    s += mid(360, 40, "e.describe runs", "a") + mid(360, 54, "describe.__get__(e)", "w");
    s += arr(360, 112, 360, 146, "g") + note(370, 133, "call ()", "g") + card(270, 150, 180, 34, "describe(e)", "g");
    return s;
}, "self is the instance that __get__ stored: e.describe() is describe(e)", "g"),

"t38-set-name": diagram("One Field Object, One Value per Instance", 276, () => {
    let s = panel(14, 12, 300, 204, "class Expense (one)", "p") + card2(32, 62, 264, 46, "amount = PositiveAmount()", "public 'amount', private '_amount'", "a");
    s += note(32, 134, "__set_name__(Expense, 'amount')", "w") + note(32, 154, "ran once, when the class was built") + note(32, 178, "holds names only, no money");
    s += panel(480, 12, 226, 96, "groceries", "b") + card(498, 58, 190, 32, "_amount = 42.50", "g");
    s += panel(480, 120, 226, 96, "coffee", "b") + card(498, 166, 190, 32, "_amount = 3.20", "g");
    s += arr(318, 74, 476, 62, "a") + arr(318, 94, 476, 172, "a") + mid(398, 46, "__set__ writes", "a") + mid(380, 170, "into obj", "a");
    return s;
}, "The descriptor is shared, so each value must live in its instance", "g"),

"t38-cached": diagram("The First Read Fills the Instance Dict", 282, () => {
    let s = panel(14, 12, 338, 212, "first r.total", "a") + card(34, 56, 298, 30, "vars(r): no 'total'", "s") + arr(183, 88, 183, 104, "a");
    s += card2(34, 108, 298, 44, "__get__ on the class runs", "adds 950 + 42 + 3", "a") + arr(183, 154, 183, 170, "g") + card(34, 174, 298, 32, "store vars(r)['total'] = 995", "g");
    s += panel(368, 12, 338, 212, "second r.total", "g") + card(388, 56, 298, 30, "vars(r): 'total' is 995", "g") + arr(537, 88, 537, 170, "g");
    s += note(549, 134, "dict wins", "g") + card(388, 174, 298, 32, "995, no function call", "g");
    return s;
}, "Non-data: once the dict has the name, __get__ is never asked again", "a"),
    });

    /* Topic 39: Inheritance, super() and the MRO */
    Object.assign(DIAGRAMS, {
"t39-diamond": diagram("A Diamond Becomes One Straight List", 290, () => {
    let s = panel(14, 10, 330, 224, "class statements", "s");
    s += arr(122, 122, 156, 90, "s") + arr(236, 122, 202, 90, "s") + arr(154, 188, 122, 156, "s") + arr(204, 188, 236, 156, "s");
    s += card(139, 58, 80, 30, "Line", "p") + card(46, 124, 88, 30, "Money", "b") + card(224, 124, 88, 30, "Shared", "b") + card(125, 188, 108, 30, "SharedMoney", "a");
    s += panel(362, 10, 344, 224, "SharedMoney.__mro__", "g");
    const rows = [["1  SharedMoney", "a"], ["2  Money", "b"], ["3  Shared", "b"], ["4  Line", "p"], ["5  object", "s"]];
    rows.forEach(([label, k], i) => { s += card(440, 48 + i * 36, 188, 28, label, k); });
    s += note(380, 66, "search", "g") + arr(400, 76, 400, 216, "g");
    return s;
}, "Child before parents, parents left to right, each class exactly once", "g"),

"t39-merge": diagram("A Head Waits While It Is in a Tail", 300, () => {
    let s = note(24, 28, "merging for SharedMoney: the three lists still to do", "w");
    const cols = [["L[Money]", 90], ["L[Shared]", 250], ["parents", 410], ["take", 600]];
    cols.forEach(([t, x]) => { s += mid(x, 50, t, "w", 11); });
    const rows = [
        ["Money Line object", "Shared Line object", "Money Shared", "Money", "g"],
        ["Line object", "Shared Line object", "Shared", "Shared", "a"],
        ["Line object", "Line object", "empty", "Line", "g"],
        ["object", "object", "empty", "object", "g"],
    ];
    rows.forEach(([a, b, c, take, k], i) => {
        const y = 60 + i * 40;
        s += card(18, y, 144, 30, a, i === 1 ? "r" : "b", 10.6) + card(178, y, 144, 30, b, i === 1 ? "a" : "b", 10.6);
        s += card(338, y, 144, 30, c, c === "empty" ? "s" : "b", 10.6) + arr(490, y + 15, 544, y + 15, k) + card(550, y, 100, 30, take, k);
    });
    s += note(24, 236, "Row 2: head Line is in the tail of Shared Line object, so the next list is tried.", "a");
    return s;
}, "Result: SharedMoney, Money, Shared, Line, object", "g"),

"t39-reject": diagram("Two Opposite Orders Cannot Be Merged", 250, () => {
    let s = panel(14, 10, 220, 116, "class A(Money, Shared)", "b");
    s += card(28, 58, 84, 32, "Money", "g") + arr(116, 74, 134, 74, "s") + card(138, 58, 84, 32, "Shared", "b");
    s += panel(486, 10, 220, 116, "class B(Shared, Money)", "p");
    s += card(498, 58, 84, 32, "Shared", "b") + arr(586, 74, 604, 74, "s") + card(608, 58, 84, 32, "Money", "g");
    s += mid(124, 112, "Money first", "g") + mid(596, 112, "Shared first", "p");
    s += card2(270, 46, 180, 46, "class C(A, B)", "needs both orders", "r");
    s += arr(238, 68, 266, 68, "a") + arr(482, 68, 454, 68, "a") + arr(360, 96, 360, 134, "r");
    s += card2(170, 138, 380, 46, "TypeError: no good head", "Money is behind Shared, Shared is behind Money", "r");
    return s;
}, "Python refuses the class rather than guess which parent should win", "r"),

"t39-next": diagram("super() in Money Goes to the Next Class in the List", 250, () => {
    let s = note(20, 34, "obj = Money()", "w", "start", 11.5);
    s += card(150, 16, 110, 30, "Money", "a") + card(316, 16, 110, 30, "Line", "g") + card(482, 16, 110, 30, "object", "s");
    s += arr(264, 31, 312, 31, "a") + arr(430, 31, 478, 31, "s") + mid(288, 62, "super()", "a");
    s += note(20, 122, "obj = SharedMoney()", "w", "start", 11.5);
    s += card(170, 104, 108, 30, "SharedMoney", "b") + card(300, 104, 82, 30, "Money", "a") + card(416, 104, 82, 30, "Shared", "g") + card(532, 104, 76, 30, "Line", "b") + card(636, 104, 70, 30, "object", "s");
    s += arr(281, 119, 297, 119, "s") + arr(385, 119, 413, 119, "a") + arr(501, 119, 529, 119, "b") + arr(611, 119, 633, 119, "s");
    s += mid(399, 150, "super()", "a") + mid(457, 172, "a sibling, not a parent of Money", "g");
    return s;
}, "The line of code is the same: the object's MRO decides who is next", "a"),

"t39-cell": diagram("One Name Is Fixed, One Follows the Call", 236, () => {
    let s = card2(20, 62, 210, 48, "super()", "inside Money.text", "a");
    s += arr(234, 76, 296, 46, "p") + arr(234, 96, 296, 128, "b");
    s += card2(300, 20, 196, 48, "__class__", "from the class body: Money", "p");
    s += card2(300, 108, 196, 48, "self", "from the call: any object", "b");
    s += arr(500, 44, 552, 76, "p") + arr(500, 132, 552, 100, "b");
    s += card2(556, 62, 148, 52, "search", "after Money", "g");
    s += mid(630, 136, "in type(self).__mro__", "g");
    return s;
}, "super() means super(__class__, self): the class never changes, self does", "p"),

"t39-kwargs": diagram("Each Class Takes Its Own Argument and Passes the Rest", 214, () => {
    let s = "";
    const boxes = [[14, "Expense", "no __init__", "s"], [198, "Dated", "keeps day", "b"], [382, "Priced", "keeps amount", "p"], [586, "object", "gets nothing", "g"]];
    boxes.forEach(([x, a, b, k]) => { s += card2(x, 54, 120, 48, a, b, k); });
    s += arr(138, 78, 194, 78, "a") + arr(322, 78, 378, 78, "a") + arr(506, 78, 582, 78, "a");
    s += mid(166, 40, "day, amount", "a") + mid(350, 40, "amount", "a") + mid(544, 40, "nothing left", "g");
    s += note(20, 140, "A name that no class takes reaches object and raises TypeError.", "r");
    return s;
}, "Keyword-only parameters remove your values; **kwargs carries the others", "b"),

"t39-builtin": diagram("update() Does Not Call Your __setitem__", 250, () => {
    let s = card(20, 30, 190, 34, "d['Dining'] = 60", "b");
    s += card(20, 130, 190, 34, "d.update(Coffee=10)", "r");
    s += card2(286, 23, 172, 48, "your __setitem__", "name.lower()", "a");
    s += card2(530, 60, 174, 74, "dict storage", "'dining', 'Coffee'", "g");
    s += arr(214, 47, 282, 47, "a") + arr(462, 47, 526, 80, "a");
    s += curve("M214 147 Q400 168 526 120", "r");
    s += mid(372, 184, "CPython writes directly: your rule is skipped", "r");
    return s;
}, "In CPython, dict.update() skips your method. UserDict.update() calls it.", "r"),

"t39-delegate": diagram("The Inner Object Never Sees the Wrapper", 262, () => {
    let s = panel(14, 10, 338, 196, "Monthly(Report): inherits", "g");
    s += card(30, 56, 200, 30, "Report.render", "b") + arr(130, 90, 130, 106, "g") + card(30, 110, 200, 30, "self.title()", "a");
    s += arr(130, 144, 130, 160, "g") + card(30, 164, 200, 30, "Monthly.title", "g");
    s += note(244, 129, "self: Monthly", "w") + note(244, 183, "March 2026", "g");
    s += panel(368, 10, 338, 196, "Wrapped(Report()): holds", "r");
    s += card(384, 56, 200, 30, "Report.render", "b") + arr(484, 90, 484, 106, "r") + card(384, 110, 200, 30, "self.title()", "a");
    s += arr(484, 144, 484, 160, "r") + card(384, 164, 200, 30, "Report.title", "r");
    s += note(598, 129, "self: Report", "w") + note(598, 183, "report", "r");
    return s;
}, "A wrapper changes calls made on it, not calls the inner object makes on itself", "a"),
    });

    /* Topic 40: Class Creation: __new__, __init_subclass__ and Metaclasses */
    Object.assign(DIAGRAMS, {
"t40-classmethod": diagram("A Class Method Builds the Class You Called", 250, () => {
    let s = panel(14, 12, 340, 178, "@classmethod from_text(cls)", "g");
    s += card(30, 62, 250, 30, "SharedExpense.from_text(...)", "b") + arr(155, 96, 155, 122, "a") + note(166, 113, "cls = SharedExpense", "a");
    s += card(30, 126, 250, 30, "a SharedExpense", "g") + note(30, 178, "follows the caller", "g");
    s += panel(366, 12, 340, 178, "@staticmethod blank()", "r");
    s += card(382, 62, 250, 30, "SharedExpense.blank()", "b") + arr(507, 96, 507, 122, "r") + note(518, 113, "no cls passed", "r");
    s += card(382, 126, 250, 30, "an Expense", "r") + note(382, 178, "the name is written in the body", "r");
    return s;
}, "Alternative constructors use cls(...), never the class name", "g"),
"t40-new-init": diagram("__init__ Runs Only on the Right Kind of Object", 270, () => {
    let s = card(20, 86, 120, 38, "Maybe(value)", "b") + arr(144, 105, 190, 105, "a");
    s += card2(194, 82, 150, 46, "__new__(cls, v)", "returns obj", "p") + arr(348, 105, 394, 105, "a");
    s += card2(398, 82, 160, 46, "obj is a Maybe?", "isinstance test", "a");
    s += arr(478, 78, 478, 52, "g") + note(490, 68, "yes: Maybe(5)", "g") + card(398, 16, 160, 34, "__init__(obj, 5)", "g");
    s += arr(562, 33, 598, 33, "g") + card(602, 16, 100, 34, "obj", "g");
    s += arr(478, 132, 478, 166, "r") + note(490, 153, "no: Maybe(None)", "r") + card(398, 170, 160, 34, "skip __init__", "r");
    s += arr(562, 187, 598, 187, "r") + card(602, 170, 100, 34, "'nothing'", "r");
    return s;
}, "__new__ decides what the call returns; __init__ only fills it", "a"),
"t40-class-steps": diagram("A Class Is Built in a Fixed Order", 290, () => {
    let s = note(16, 22, "class Child(Base, tag=\"x\"):", "w");
    const top = [["1 bases", "MRO entries", "b"], ["2 metaclass", "type", "b"], ["3 namespace", "__prepare__", "b"], ["4 body", "runs now", "a"]];
    top.forEach(([a, b, k], i) => { s += card2(16 + i * 178, 36, 150, 46, a, b, k); if (i < 3) s += arr(170 + i * 178, 59, 190 + i * 178, 59, "a"); });
    s += curve("M625 86 C625 112 91 92 91 122", "a");
    s += card2(16, 126, 150, 46, "5 call", "type(...)", "p") + arr(170, 149, 190, 149, "a");
    s += card2(194, 126, 150, 46, "6 set_name", "descriptors", "p") + arr(348, 149, 368, 149, "a");
    s += card2(372, 126, 190, 46, "7 init_subclass", "on the parent", "p");
    s += curve("M466 176 C466 200 91 182 91 200", "a");
    s += card2(16, 204, 150, 38, "8 decorators", "bottom first", "g") + arr(170, 223, 190, 223, "g") + card2(194, 204, 150, 38, "9 bind name", "Child", "g");
    s += note(372, 218, "steps 6 and 7 happen inside") + note(372, 233, "type.__new__, before it returns");
    return s;
}, "The class object appears at step 5, after the whole body has run", "a"),
"t40-registry": diagram("Each Subclass Files Itself in the Registry", 250, () => {
    let s = card(16, 34, 270, 32, "class CsvImporter(..., ext=\"csv\")", "b", 10.6) + card(16, 130, 270, 32, "class JsonImporter(..., ext=\"json\")", "b", 10.6);
    s += card2(340, 72, 170, 52, "__init_subclass__", "runs on Importer", "p");
    s += arr(290, 52, 336, 84, "a") + arr(290, 144, 336, 112, "a");
    s += panel(560, 26, 146, 146, "registry", "g");
    s += card(572, 74, 122, 30, "csv → Csv…", "g") + card(572, 120, 122, 30, "json → Json…", "g");
    s += arr(514, 98, 556, 98, "g");
    s += note(16, 190, "An importer whose module is never imported adds nothing.", "r");
    return s;
}, "The class line is the registration: no list to keep in step by hand", "g"),
"t40-conflict": diagram("Unrelated Metaclasses Cannot Share a Child", 290, () => {
    let s = panel(14, 12, 340, 218, "no winner", "r");
    s += card(34, 62, 130, 32, "Meta", "p") + card(204, 62, 130, 32, "ABCMeta", "p");
    s += card(34, 126, 130, 32, "Stored", "b") + card(204, 126, 130, 32, "ABC", "b") + card(114, 190, 140, 30, "Ledger ?", "r");
    s += seg(99, 96, 99, 124, "p", "4 3") + seg(269, 96, 269, 124, "p", "4 3") + arr(99, 160, 150, 186, "r") + arr(269, 160, 218, 186, "r");
    s += panel(366, 12, 340, 218, "one winner", "g");
    s += card(386, 58, 130, 30, "Meta", "p") + card(556, 58, 130, 30, "ABCMeta", "p") + card(466, 120, 140, 32, "StoredABC", "g");
    s += arr(451, 92, 510, 116, "g") + arr(621, 92, 562, 116, "g");
    s += arr(536, 156, 536, 186, "g") + note(546, 175, "metaclass=", "g") + card(466, 190, 140, 30, "Ledger", "g");
    return s;
}, "The winner must be a subclass of every other candidate metaclass", "r"),
"t40-choose": diagram("Take the First Tool That Can Do the Job", 290, () => {
    const rows = [["one chosen class to change?", "class decorator", 22], ["one attribute needs its name?", "__set_name__", 76], ["every subclass to check or file?", "__init_subclass__", 130], ["namespace or class behaviour?", "metaclass", 184]];
    let s = "";
    rows.forEach(([q, a, y], i) => {
        const k = i === 3 ? "r" : "g";
        s += card(40, y, 300, 34, q, "a") + arr(344, y + 17, 446, y + 17, k) + note(378, y + 10, "yes", k) + card(450, y, 220, 34, a, k);
        if (i < 3) s += arr(190, y + 36, 190, y + 51, "s") + note(200, y + 49, "no");
    });
    return s;
}, "A metaclass is the last row: it is inherited and does not combine", "a"),
    });

    /* Topic 41: Abstract Base Classes, Protocols and Duck Typing */
    Object.assign(DIAGRAMS, {
"t41-three-checks": diagram("Asking for a Behaviour Accepts More Than Asking for a Type", 292, () => {
    let s = card(14, 100, 150, 46, "a StringIO", "a") + note(14, 166, "has write()", "a") + note(14, 182, "is not a TextIOWrapper");
    const rows = [[20, "type(x) is TextIOWrapper", "rejected", "r"], [100, "isinstance(x, TextIOBase)", "accepted: a member", "g"], [180, "x.write(text)", "accepted: it works", "g"]];
    for (const [y, q, a, k] of rows) {
        s += arr(168, 123, 222, y + 20, "a");
        s += card(226, y, 240, 40, q, "p") + arr(470, y + 20, 514, y + 20, k) + card(518, y, 188, 40, a, k);
    }
    s += note(226, 76, "exact type") + note(226, 156, "ABC check (goose typing)") + note(226, 236, "duck typing");
    return s;
}, "Test for the ability you use, not for one concrete class", "g"),

"t41-abstract-set": diagram("An Object Is Created Only When Nothing Is Missing", 250, () => {
    const col = (x, title, sub, items, res, k) => {
        let s = panel(x, 14, 218, 176, title, k) + note(x + 14, 62, sub);
        items.forEach(([t, c], i) => { s += card(x + 14, 72 + i * 34, 190, 28, t, c); });
        return s + mid(x + 109, 172, res, k);
    };
    return col(14, "Exporter", "missing: 2 names", [["render", "r"], ["suffix", "r"]], "TypeError", "r")
        + col(251, "CsvExporter", "sets suffix", [["render", "r"], ["suffix = '.csv'", "g"]], "TypeError", "r")
        + col(488, "FullCsv(CsvExporter)", "adds render()", [["def render", "g"], ["suffix = '.csv'", "g"]], "object created", "g");
}, "__abstractmethods__ must be empty before the class can be instantiated", "b"),

"t41-subclass-order": diagram("issubclass(Feed, Closer) Stops at the First Yes", 300, () => {
    let s = card(14, 24, 150, 40, "class Feed", "a") + note(14, 82, "defines close()", "a") + note(14, 98, "no base, not registered");
    const q = [["__subclasshook__", "True / False ends"], ["Closer in MRO?", "real inheritance"], ["registered base?", "register()"], ["subclass of Closer?", "indirect"]];
    q.forEach(([a, b], i) => {
        const y = 16 + i * 58;
        s += card2(236, y, 210, 38, a, b, i === 0 ? "a" : "s");
        if (i < 3) s += arr(341, y + 40, 341, y + 54, "s");
    });
    s += arr(168, 40, 232, 40, "a");
    s += arr(450, 39, 540, 39, "g") + mid(495, 30, "True", "g") + card(544, 19, 162, 40, "answer: True", "g");
    s += note(466, 92, "asked only if the hook") + note(466, 108, "says NotImplemented");
    s += note(466, 205, "every answer no:") + note(466, 222, "False", "r");
    return s;
}, "The hook is asked first, so its True or False overrides inheritance", "a"),

"t41-sequence-mixins": diagram("Two Methods Give a Sequence Five More", 270, () => {
    let s = panel(14, 14, 250, 194, "You write", "a") + card(34, 62, 210, 40, "__getitem__", "a") + card(34, 118, 210, 40, "__len__", "a");
    s += note(34, 186, "IndexError ends it", "a");
    s += panel(420, 14, 286, 194, "Sequence adds", "g");
    [["x in s", "__contains__"], ["for x in s", "__iter__"], ["reversed(s)", "__reversed__"], ["s.index(x)", "index"], ["s.count(x)", "count"]].forEach(([a, b], i) => {
        s += txt(440, 66 + i * 29, a, C.text, 11.5, "start") + txt(686, 66 + i * 29, b, C.muted, 10.6, "end");
    });
    s += arr(270, 110, 414, 110, "g") + mid(342, 98, "inherit", "g") + mid(342, 132, "calls yours", "");
    return s;
}, "Mixins call your methods: a slow __getitem__ makes every mixin slow", "g"),

"t41-iterable-test": diagram("isinstance() and iter() Can Disagree", 270, () => {
    let s = card2(14, 84, 170, 52, "Ledger()", "only __getitem__", "a");
    s += arr(188, 96, 262, 58, "s") + arr(188, 124, 262, 164, "a");
    s += card2(266, 30, 220, 52, "isinstance(x, Iterable)", "looks for __iter__", "p");
    s += card2(266, 138, 220, 52, "iter(x)", "also tries __getitem__", "p");
    s += arr(490, 56, 552, 56, "r") + card(556, 36, 150, 40, "False", "r");
    s += arr(490, 164, 552, 164, "g") + card2(556, 138, 150, 52, "an iterator", "950.0, 42.5, 3.2", "g");
    s += note(266, 208, "a for loop does what iter() does", "a");
    return s;
}, "To know whether something can be looped over, call iter() on it", "a"),

"t41-nominal-structural": diagram("An ABC Reads the Declaration, a Protocol Reads the Shape", 260, () => {
    let s = panel(14, 14, 340, 184, "NOMINAL (ABC)", "b") + panel(366, 14, 340, 184, "STRUCTURAL (Protocol)", "g");
    s += card(34, 62, 130, 40, "Exporter", "b") + card(34, 140, 130, 40, "CsvExporter", "a");
    s += arr(99, 136, 99, 106, "b") + note(112, 126, "class X(Exporter)", "b");
    s += card2(386, 60, 150, 44, "RateSource", "rate(str) -> str", "g") + card2(386, 138, 150, 44, "FixedRates", "rate(str) -> str", "a");
    s += seg(461, 108, 461, 134, "g", "4 4") + note(476, 126, "same members", "g");
    s += note(550, 82, "no import") + note(550, 98, "no base class");
    return s;
}, "Nominal: you must say it. Structural: you only have to match", "g"),

"t41-who-checks": diagram("Each Check Sees a Different Part of the Method", 290, () => {
    let s = card2(14, 20, 260, 46, "Wrong.save(self)", "the protocol wants save(rows)", "a");
    const rows = [[88, "mypy, before the run", "name and signature", "reports the mismatch", "g"], [138, "isinstance(), runtime", "name only", "True", "r"], [188, "the call itself", "real arguments", "TypeError", "r"]];
    for (const [y, who, sees, out, k] of rows) {
        s += card(14, y, 200, 38, who, "p") + arr(218, y + 19, 262, y + 19, "s") + card(266, y, 200, 38, sees, "b") + arr(470, y + 19, 514, y + 19, k) + card(518, y, 188, 38, out, k);
    }
    return s;
}, "@runtime_checkable compares member names, never signatures or types", "r"),

"t41-number-tower": diagram("Decimal Stops at the Root of the Numeric Tower", 320, () => {
    let s = "";
    ["Number", "Complex", "Real", "Rational", "Integral"].forEach((n, i) => {
        const y = 14 + i * 52;
        s += card(250, y, 180, 30, n, i === 0 ? "a" : "b");
        if (i < 4) s += arr(340, y + 50, 340, y + 34, "s");
    });
    const tag_ = (y, t, k) => arr(530, y, 436, y, k) + card(534, y - 15, 172, 30, t, k);
    s += tag_(29, "Decimal", "a") + tag_(81, "complex", "s") + tag_(133, "float", "g") + tag_(185, "Fraction", "g") + tag_(237, "int, bool", "g");
    s += note(14, 36, "each level is a") + note(14, 52, "subclass of the one") + note(14, 68, "above it");
    return s;
}, "isinstance(Decimal('3.20'), Real) is False: test for Number, or no test", "a"),
    });

    /* Topic 42: Dataclasses, Enums and Named Tuples in Depth */
    Object.assign(DIAGRAMS, {
"t42-build-pipeline": diagram("The Decorator Writes Source, Then Compiles It", 246, () => {
    let s = card2(16, 24, 150, 52, "class Expense", "id: int, note: str", "b");
    s += arr(170, 50, 214, 50, "a") + card2(218, 24, 130, 52, "field list", "id, note", "p");
    s += arr(352, 50, 396, 50, "a") + panel(400, 14, 306, 116, "source text (CPython)", "a");
    s += note(416, 64, "def __init__(self, id, note=…):", "w") + note(432, 80, "self.id = id", "w");
    s += note(416, 100, "def __repr__(self): …", "w") + note(416, 118, "def __eq__(self, other): …", "w");
    s += arr(553, 134, 553, 154, "a") + pill(498, 158, 110, 30, "exec", "p", 12);
    s += arr(494, 173, 368, 173, "a");
    s += card2(178, 150, 186, 46, "setattr on Expense", "same class object", "g");
    s += note(16, 164, "Runs once, when the", "") + note(16, 180, "class statement ends.", "");
    return s;
}, "Building an object later only calls the functions; nothing is generated again", "a"),

"t42-hash-table": diagram("Two Flags Decide Whether a Record Is Hashable", 300, () => {
    let s = card(20, 28, 150, 40, "unsafe_hash=True?", "p");
    s += arr(174, 48, 516, 48, "g") + tag(340, 48, "yes", "g") + card(520, 28, 180, 40, "hash from fields", "g");
    s += arr(95, 72, 95, 102, "s") + note(105, 92, "no");
    s += card(20, 106, 150, 40, "eq=True?", "p");
    s += arr(174, 126, 516, 126, "s") + tag(340, 126, "no", "") + card(520, 106, 180, 40, "keep parent's hash", "b");
    s += arr(95, 150, 95, 180, "g") + note(105, 170, "yes", "g");
    s += card(20, 184, 150, 40, "frozen=True?", "p");
    s += arr(174, 194, 516, 180, "g") + tag(340, 188, "yes", "g") + card(520, 162, 180, 32, "hash from fields", "g");
    s += arr(174, 214, 516, 222, "r") + tag(340, 218, "no", "r") + card(520, 206, 180, 32, "__hash__ = None", "r");
    return s;
}, "The default @dataclass is eq and not frozen, so it cannot go in a set", "r"),

"t42-field-order": diagram("Field Order and Signature Order Can Differ", 236, () => {
    let s = note(16, 38, "fields(Bill)", "w");
    s += card2(130, 18, 130, 46, "id", "from Base", "b") + card2(270, 18, 130, 46, "currency", "from Base, redefined", "a");
    s += card2(410, 18, 130, 46, "note", "keyword-only", "p") + card2(550, 18, 130, 46, "amount", "from Bill", "g");
    s += note(16, 144, "__init__", "w");
    s += card(130, 122, 130, 36, "id", "b") + card(270, 122, 130, 36, "currency", "a");
    s += card(410, 122, 116, 36, "amount", "g") + card(534, 122, 30, 36, "*", "s") + card(572, 122, 108, 36, "note", "p");
    s += arr(475, 68, 620, 118, "p") + arr(615, 68, 468, 118, "g");
    s += mid(335, 178, "keeps position 2", "a") + mid(626, 178, "moved behind *", "p");
    return s;
}, "Keyword-only fields move to the end of the signature, not of the field list", "p"),

"t42-slots-new-class": diagram("slots=True Hands Back a Different Class", 232, () => {
    let s = card2(20, 76, 150, 50, "class Coffee", "has a __dict__", "b");
    s += arr(174, 101, 244, 101, "a") + card2(248, 76, 150, 50, "@register", "runs first", "p");
    s += arr(402, 101, 482, 101, "a") + mid(442, 92, "then", "a");
    s += card2(486, 76, 214, 50, "@dataclass(slots=True)", "builds a second class", "a");
    s += curve("M323 130 Q260 170 96 132", "r") + tag(214, 172, "registry keeps the old one", "r");
    s += arr(593, 130, 593, 148, "g") + card(486, 152, 214, 30, "name Coffee → new class", "g");
    s += note(20, 34, "Decorators apply from the bottom up.", "w") + note(20, 54, "Two class objects exist afterwards.", "");
    return s;
}, "Put a registering decorator above @dataclass(slots=True), never below it", "a"),

"t42-flag-bits": diagram("A Flag Value Is a Row of Bits", 244, () => {
    const row = (y, label, bits, k, val) => {
        let r = note(20, y + 20, label, "w");
        r += cells(bits, 300, y, 96, { k: "s", h: 30, hl: Object.fromEntries(bits.map((b, i) => [i, b === "1" ? k : "s"])) });
        return r + note(606, y + 20, val, "");
    };
    let s = mid(348, 24, "TAXABLE 4", "p") + mid(444, 24, "RECURRING 2", "p") + mid(540, 24, "SHARED 1", "p");
    s += row(34, "Mark.SHARED", ["0", "0", "1"], "b", "= 1");
    s += row(72, "Mark.RECURRING", ["0", "1", "0"], "b", "= 2");
    s += row(120, "SHARED | RECURRING", ["0", "1", "1"], "g", "= 3");
    s += row(158, "~(SHARED | RECURRING)", ["1", "0", "0"], "a", "= 4");
    s += seg(20, 112, 700, 112, "s", "3 5");
    return s;
}, "| sets bits, in tests them, ~ flips only the bits that have a member", "g"),

"t42-choose-record": diagram("Pick the Record Type From How It Is Used", 288, () => {
    let s = card(20, 20, 250, 38, "is the data already a dict?", "p");
    s += arr(274, 39, 466, 39, "g") + tag(370, 39, "yes", "g") + card2(470, 18, 230, 42, "TypedDict", "a plain dict at run time", "g");
    s += arr(145, 62, 145, 86, "s") + note(155, 78, "no");
    s += card(20, 90, 250, 38, "do callers unpack or index it?", "p");
    s += arr(274, 109, 466, 109, "g") + tag(370, 109, "yes", "g") + card2(470, 88, 230, 42, "NamedTuple", "it is a tuple", "g");
    s += arr(145, 132, 145, 156, "s") + note(155, 148, "no");
    s += card(20, 160, 250, 38, "is it mostly named values?", "p");
    s += arr(274, 179, 466, 179, "g") + tag(370, 179, "yes", "g") + card2(470, 158, 230, 42, "dataclass", "Expense, Budget", "g");
    s += arr(145, 202, 145, 224, "s") + note(165, 224, "no → plain class: behaviour and hidden state", "w");
    return s;
}, "Rule out the dict and tuple cases first; then a dataclass is the usual answer", "b"),
    });

    /* Topic 43: Object Lifetime: Reference Counting, Garbage Collection and weakref */
    Object.assign(DIAGRAMS, {
"t43-count-steps": diagram("The Count Follows the Holders", 262, () => {
    let s = "";
    const rows = [
        ["amounts = [950.0, 42.5]", ["amounts"], "1", "b"],
        ["backup = amounts", ["amounts", "backup"], "2", "b"],
        ["report = {\"march\": amounts}", ["amounts", "backup", "report[\"march\"]"], "3", "a"],
        ["del backup, report", ["amounts"], "1", "b"],
    ];
    s += note(20, 22, "statement") + note(250, 22, "holders of the one list") + mid(668, 22, "count");
    rows.forEach((r, i) => {
        const y = 32 + i * 43;
        s += card(14, y, 214, 32, r[0], "p", 10.6);
        r[1].forEach((h, j) => { s += pill(250 + j * 122, y + 2, 112, 28, h, i === 2 && j === 2 ? "a" : "b"); });
        s += card(640, y, 56, 32, r[2], r[3], 13);
    });
    return s;
}, "Each holder adds one. At zero, CPython frees the object at once", "b"),
"t43-subtract-refs": diagram("Only References From Outside Count", 318, () => {
    let s = "";
    s += panel(14, 12, 336, 250, "PAIR WITH A NAME", "g") + panel(370, 12, 336, 250, "PAIR WITHOUT A NAME", "r");
    const pair = (x, a, b) => {
        s += card(x, 104, 90, 34, a, "b") + card(x + 190, 104, 90, 34, b, "b");
        s += arr(x + 94, 112, x + 186, 112, "a") + arr(x + 186, 130, x + 94, 130, "a");
    };
    pair(42, "A", "B");
    pair(398, "C", "D");
    s += pill(44, 52, 86, 24, "name x", "g") + arr(87, 78, 87, 100, "g");
    s += mid(87, 158, "count 2") + mid(277, 158, "count 1") + mid(443, 158, "count 1") + mid(633, 158, "count 1");
    s += note(30, 186, "minus references inside the set:") + note(386, 186, "minus references inside the set:");
    s += card(42, 194, 90, 28, "2 - 1 = 1", "g") + card(232, 194, 90, 28, "1 - 1 = 0", "s");
    s += card(398, 194, 90, 28, "1 - 1 = 0", "r") + card(588, 194, 90, 28, "1 - 1 = 0", "r");
    s += mid(182, 248, "A held outside, A holds B: keep", "g") + mid(538, 248, "nothing outside: free both", "r");
    return s;
}, "A cycle is garbage only when no reference enters it from outside", "g"),
"t43-generations": diagram("Survivors Move to an Older Generation", 236, () => {
    let s = "";
    const gen = (x, title, sub, k) => { s += card2(x, 70, 176, 56, title, sub, k); };
    gen(84, "generation 0", "new objects", "a");
    gen(304, "generation 1", "survived once", "b");
    gen(524, "generation 2", "long-lived", "p");
    s += arr(14, 98, 80, 98, "a") + tag(44, 88, "new", "a");
    s += arr(264, 98, 300, 98, "g") + arr(484, 98, 520, 98, "g");
    s += mid(282, 62, "survive", "g") + mid(502, 62, "survive", "g");
    s += mid(172, 150, "allocations - frees > 2000") + mid(172, 166, "examined often");
    s += mid(392, 150, "after gen 0 more than 10 times") + mid(392, 166, "examined less often");
    s += mid(612, 150, "rarely: a full collection") + mid(612, 166, "costs the most");
    s += mid(360, 34, "ledger = []  starts on the left and moves right only if still reachable", "w");
    return s;
}, "Most objects die young, so the youngest are checked most often", "a"),
"t43-isolate-order": diagram("The Collector Takes a Cycle Apart in Order", 258, () => {
    let s = "";
    s += card2(14, 40, 208, 50, "1. weakref callbacks", "cleared, then called", "b");
    s += card2(256, 40, 208, 50, "2. run __del__", "once per object", "a");
    s += card2(498, 40, 208, 50, "3. check again", "did one come back?", "p");
    s += arr(226, 65, 252, 65, "s") + arr(468, 65, 494, 65, "s");
    s += card2(498, 144, 208, 50, "4. other weakrefs", "cleared: now None", "b");
    s += card2(256, 144, 208, 50, "5. break links", "counts fall to zero", "b");
    s += card2(14, 144, 208, 50, "6. memory freed", "isolate gone", "g");
    s += arr(602, 94, 602, 140, "s") + tag(602, 120, "no", "g");
    s += arr(494, 169, 468, 169, "s") + arr(252, 169, 226, 169, "s");
    s += note(322, 120, "yes: resurrected objects are kept", "r");
    return s;
}, "Finalisers see whole objects: links are cut only after they have run", "p"),
"t43-strong-weak": diagram("A Weak Reference Does Not Hold the Object", 262, () => {
    let s = "";
    s += panel(14, 12, 336, 190, "BEFORE del usd", "g") + panel(370, 12, 336, 190, "AFTER del usd", "r");
    s += card(34, 64, 90, 30, "usd", "b") + card(34, 134, 90, 30, "weak", "s");
    s += card2(232, 92, 100, 46, "Rate", "\"0.90\"", "g");
    s += arr(128, 79, 228, 104, "a") + tag(178, 82, "strong", "a");
    s += arr(128, 149, 228, 124, "s", "5 4") + tag(178, 152, "weak");
    s += mid(182, 188, "count 1, weak() returns Rate", "g");
    s += card(390, 134, 90, 30, "weak", "s") + box(588, 92, 100, 46, "s") + txt(638, 120, "freed", C.muted, 11);
    s += arr(484, 149, 584, 124, "s", "5 4") + tag(534, 152, "dead");
    s += mid(538, 188, "count 0, weak() returns None", "r");
    return s;
}, "Only strong references are counted", "g"),
"t43-shallow-size": diagram("getsizeof Stops at the First Object", 224, () => {
    let s = "";
    s += note(24, 36, "getsizeof([long_note])") + note(400, 36, "getsizeof(long_note)");
    s += card2(24, 50, 230, 58, "list object", "one slot  →  64 bytes", "a");
    s += card2(400, 50, 296, 58, "str \"xxx…x\"", "1000 characters  →  1041 bytes", "b");
    s += arr(258, 79, 396, 79, "s") + tag(327, 69, "slot 0");
    s += mid(139, 134, "counted: 64", "a") + mid(548, 134, "not counted unless you follow the slot");
    s += mid(360, 160, "deep_size([long_note]) = 64 + 1041 = 1105", "g");
    return s;
}, "A container's size is its own slots, not what they point at", "a"),
    });

    /* Topic 44: Type Hints Fundamentals */
    Object.assign(DIAGRAMS, {
"t44-two-readers": diagram("One File, Two Readers", 250, () => {
    let s = card2(20, 76, 150, 52, "spend.py", "line 10: to_eur(\"12.00\")", "b");
    s += arr(174, 90, 262, 52, "a") + arr(174, 114, 262, 156, "p");
    s += panel(268, 14, 432, 76, "python spend.py  (runs it)", "a");
    s += card(284, 48, 180, 30, "lines 1-9 run", "g") + arr(468, 63, 500, 63, "r") + card(504, 48, 180, 30, "line 10: TypeError", "r");
    s += panel(268, 110, 432, 82, "mypy spend.py  (only reads it)", "p");
    s += card(284, 146, 180, 32, "reads every line", "p") + arr(468, 162, 500, 162, "p") + card(504, 146, 180, 32, "line 10: [arg-type]", "g");
    return s;
}, "Python finds a bad type when the line runs; a checker finds it before any line runs", "p"),

"t44-narrowing": diagram("A Test Removes None From the Type", 262, () => {
    let s = card2(235, 14, 250, 44, "note: str | None", "on entry to label()", "b");
    s += arr(360, 62, 360, 80, "a") + card(260, 84, 200, 32, "if note is None:", "p");
    s += arr(256, 100, 180, 100, "a") + mid(218, 92, "True", "a") + card2(26, 78, 150, 44, "note: None", "return \"-\"", "s");
    s += arr(360, 120, 360, 148, "g") + note(372, 138, "False", "g");
    s += card2(235, 152, 250, 44, "note: str", "rest of the function", "g");
    s += arr(489, 174, 530, 174, "g") + card(534, 158, 160, 32, "note.upper()  OK", "g");
    return s;
}, "After a test that returns or raises, only the other types remain", "g"),

"t44-accept-wide": diagram("Accept Wide, Return Exact", 254, () => {
    let s = card(20, 26, 150, 32, "list[int]", "b") + card(20, 80, 150, 32, "tuple[int, ...]", "b") + card(20, 134, 150, 32, "a generator", "b");
    s += arr(174, 42, 264, 86, "a") + arr(174, 96, 264, 96, "a") + arr(174, 150, 264, 106, "a");
    s += card2(268, 72, 180, 48, "rows: Iterable[int]", "needs only a loop", "p");
    s += arr(452, 96, 530, 96, "g") + mid(491, 86, "keep()", "g");
    s += card2(534, 72, 164, 48, "list[int]", "has append, len, [i]", "g");
    s += mid(95, 188, "many kinds fit", "a") + mid(616, 144, "one known class", "g");
    return s;
}, "Ask a parameter for the least you need; promise the caller exactly what you build", "a"),

"t44-any-object": diagram("object Is Checked, Any Is Trusted", 250, () => {
    let s = panel(14, 14, 336, 178, "x: object", "g") + panel(370, 14, 336, 178, "x: Any", "r");
    const lines = ["x.upper()", "x + 1", "n: int = x"];
    lines.forEach((t, i) => {
        const y = 56 + i * 38;
        s += card(30, y, 150, 30, t, "b") + pill(194, y + 1, 140, 28, "error", "g");
        s += card(386, y, 150, 30, t, "b") + pill(550, y + 1, 140, 28, "not checked", "r");
    });
    s += mid(182, 180, "prove the type first", "g") + mid(538, 180, "runs, and may crash", "r");
    return s;
}, "Both accept any value; only object still protects you afterwards", "g"),

"t44-deferred": diagram("Annotations Are Built When Someone Asks", 270, () => {
    let s = card2(14, 90, 150, 48, "def add(", "item: Expense)", "b");
    s += arr(168, 114, 210, 114, "a");
    s += card2(214, 90, 160, 48, "__annotate__", "saved, not called", "p");
    s += arr(378, 100, 444, 50, "g") + arr(378, 114, 444, 114, "g") + arr(378, 128, 444, 178, "g");
    s += card2(448, 22, 250, 50, "VALUE", "the class, or NameError", "g");
    s += card2(448, 90, 250, 50, "FORWARDREF", "ForwardRef('Expense')", "g");
    s += card2(448, 158, 250, 50, "STRING", "'Expense'", "g");
    s += mid(89, 158, "nothing is evaluated", "a") + mid(294, 158, "runs on first read");
    return s;
}, "def never fails on a missing name; reading with VALUE can", "a"),

"t44-escape-hatches": diagram("Three Ways Past a Type Error", 236, () => {
    let s = "";
    const rows = [
        ["isinstance(raw, str)", "tests the value at run time", "proof", "g"],
        ["cast(str, raw)", "returns raw, tests nothing", "claim", "a"],
        ["# type: ignore[code]", "hides the report on that line", "silence", "r"],
    ];
    rows.forEach(([a, b, c, k], i) => {
        const y = 18 + i * 56;
        s += card(20, y, 210, 40, a, k) + arr(234, y + 20, 290, y + 20, k);
        s += card(294, y, 270, 40, b, "b") + arr(568, y + 20, 604, y + 20, k) + pill(608, y + 6, 92, 28, c, k);
    });
    return s;
}, "Prefer proof; a cast or an ignore keeps the bug and removes the warning", "a"),
    });

    /* Topic 45: Generics: TypeVar, ParamSpec and Variance */
    Object.assign(DIAGRAMS, {
"t45-link": diagram("A Type Parameter Carries the Input Type to the Output", 262, () => {
    let s = panel(14, 12, 340, 196, "Any: the link is lost", "r");
    s += card(30, 58, 130, 34, "list[float]", "b") + arr(164, 75, 204, 75, "s") + card2(208, 56, 130, 38, "first_any", "-> Any", "s");
    s += arr(273, 98, 273, 126, "r") + card(208, 130, 130, 32, "result: Any", "r");
    s += note(30, 150, "result + \"x\"", "w") + note(30, 168, "not checked", "r") + note(30, 194, "mistakes slip through", "r");
    s += panel(366, 12, 340, 196, "T: the link is kept", "g");
    s += card(382, 58, 130, 34, "list[float]", "b") + arr(516, 75, 556, 75, "g") + card2(560, 56, 130, 38, "first[T]", "T = float", "p");
    s += arr(625, 98, 625, 126, "g") + card(560, 130, 130, 32, "result: float", "g");
    s += note(382, 150, "result + \"x\"", "w") + note(382, 168, "rejected by mypy", "g") + note(382, 194, "same code at run time", "g");
    return s;
}, "T ties what comes out to what went in, for this one call", "g"),
"t45-invariant": diagram("A Writable List Cannot Pass as a List of the Base Class", 270, () => {
    let s = note(20, 24, "1. the caller has", "w") + card2(20, 34, 170, 44, "dogs: list[Dog]", "[Dog()]", "b");
    s += note(280, 24, "2. the function sees", "w") + card2(280, 34, 170, 44, "zoo: list[Animal]", "same object", "a");
    s += arr(194, 56, 276, 56, "a") + mid(235, 48, "passed", "a");
    s += note(540, 24, "3. allowed for zoo", "w") + card2(540, 34, 160, 44, "zoo.append(Cat())", "a Cat is an Animal", "p");
    s += arr(454, 56, 536, 56, "a");
    s += note(20, 118, "4. the one list now holds", "w") + cells(["Dog", "Cat"], 20, 128, 80, { hl: { 1: "r" } });
    s += arr(620, 82, 620, 144, "r") + seg(620, 144, 188, 144, "r") + arr(200, 144, 186, 144, "r");
    s += note(280, 168, "dogs promises only Dog items", "w") + note(280, 186, "dog.bark() on the Cat raises AttributeError", "r");
    return s;
}, "If the receiver can write, only the exact item type is safe: list is invariant", "r"),
"t45-variance": diagram("Reading, Writing and Consuming Give Three Directions", 300, () => {
    let s = "";
    const col = (x, title, k, top, bottom, verdict, why) => {
        s += panel(x, 12, 222, 232, title, k);
        s += card(x + 16, 54, 190, 34, top, "b") + card(x + 16, 148, 190, 34, bottom, "b");
        s += mid(x + 111, 210, verdict, k) + mid(x + 111, 228, why, "w");
    };
    col(14, "Covariant", "g", "Sequence[Animal]", "Sequence[Dog]", "Dog list fits above", "you only read");
    s += arr(125, 144, 125, 92, "g") + tag(125, 122, "fits as", "g");
    col(249, "Invariant", "r", "list[Animal]", "list[Dog]", "neither fits", "you read and write");
    s += seg(360, 92, 360, 144, "r", "4 4") + tag(360, 122, "no", "r");
    col(484, "Contravariant", "p", "handler of Animal", "handler of Dog", "Animal handler fits below", "you only pass in");
    s += arr(595, 92, 595, 144, "p") + tag(595, 122, "fits as", "p");
    return s;
}, "Out keeps the direction, in reverses it, both allows neither", "b"),
"t45-paramspec": diagram("ParamSpec Passes the Whole Parameter List Through a Wrapper", 260, () => {
    let s = note(14, 28, "the function", "w") + card2(14, 40, 214, 46, "to_eur", "(amount: float, currency: str)", "b");
    s += arr(232, 63, 270, 63, "a");
    s += note(274, 28, "logged[**P, R] solves", "w") + card2(274, 40, 176, 46, "P = the parameters", "R = float", "p");
    s += arr(454, 63, 492, 63, "a");
    s += note(496, 28, "the decorated name", "w") + card2(496, 40, 210, 46, "Callable[P, R]", "(amount: float, currency: str)", "g");
    s += panel(14, 110, 692, 94, "With Callable[..., Any] instead", "r");
    s += card2(30, 152, 214, 40, "to_eur", "any arguments -> Any", "r");
    s += note(264, 170, "to_eur(\"12\", \"USD\") passes the checker", "w") + note(264, 188, "and raises TypeError when it runs", "r");
    return s;
}, "P copies names, kinds and types; R copies the result", "g"),
"t45-runtime": diagram("The Type Argument Stays on the Alias, Not on the Class", 272, () => {
    let s = card2(14, 46, 170, 48, "Box[int]", "alias: origin, args", "p") + arr(188, 70, 268, 70, "a") + mid(228, 60, "call", "a");
    s += card2(272, 46, 180, 48, "object of class Box", "item = \"rent\"", "b");
    s += note(478, 62, "type(box) is Box", "w") + note(478, 80, "int is not on the class", "w");
    s += arr(99, 98, 99, 138, "p") + tag(99, 122, "origin", "p") + card2(14, 142, 170, 48, "class Box", "__type_params__", "p");
    s += arr(188, 166, 268, 166, "p") + mid(228, 156, "lists", "p");
    s += card2(272, 142, 180, 48, "T", "bound, default: lazy", "a");
    s += note(478, 158, "\"rent\" was never checked", "r") + note(478, 176, "the checker would reject it", "g");
    s += note(14, 212, "isinstance(box, Box[int]) raises TypeError", "r");
    return s;
}, "Generics describe code for the checker; validate real data yourself", "a"),
    });

    /* Topic 46: Typed Structures and Narrowing: TypedDict, Literal, Protocol and overload */
    Object.assign(DIAGRAMS, {
"t46-two-readers": diagram("The Checker Reads the Shape, Python Sees a dict", 260, () => {
    let s = card2(16, 92, 190, 56, "class Row(TypedDict)", "id: int", "b");
    s += arr(210, 108, 282, 62, "p") + arr(210, 132, 282, 176, "a");
    s += panel(286, 14, 420, 84, "CHECKER (before the run)", "p") + note(302, 64, 'Row(id="three", ...)', "w") + note(302, 84, "error: id must be int", "r");
    s += pill(596, 56, 92, 28, "rejects", "r");
    s += panel(286, 116, 420, 84, "PYTHON (while running)", "a") + note(302, 166, 'Row(id="three", ...)', "w") + note(302, 186, "builds {'id': 'three', ...}");
    s += pill(596, 158, 92, 28, "runs", "a");
    return s;
}, "A TypedDict adds no run-time test: the value is a plain dict", "a"),

"t46-openness": diagram("Openness Decides What Extra Keys Mean", 262, () => {
    let s = mid(360, 22, 'value: {"owner": "Mira", "coffee": 3}  ·  class declares owner: str', "w", 11.5);
    const col = (x, title, k, head, l1, l2, verdict, vk) => {
        let t = panel(x, 36, 220, 166, title, k);
        t += mid(x + 110, 82, head, "w", 11);
        t += mid(x + 110, 112, l1) + mid(x + 110, 130, l2);
        t += pill(x + 30, 156, 160, 30, verdict, vk);
        return t;
    };
    s += col(16, "OPEN (default)", "b", "class T(TypedDict)", "more keys may exist", "their type: unknown", "in a literal: error", "r");
    s += col(250, "CLOSED", "p", "closed=True", "no other keys exist", "coffee cannot be there", "rejected", "r");
    s += col(484, "EXTRA ITEMS", "g", "extra_items=int", "any other key is fine", "if its value is an int", "accepted", "g");
    return s;
}, "Open forbids extras in a literal; a passed-in value may still carry them", "b"),

"t46-narrow-rows": diagram("Each Test Removes Types from the Set", 270, () => {
    const names = ["int", "str", "list[str]", "None"];
    const rows = [["on entry", [1, 1, 1, 1]], ["after  is None: return", [1, 1, 1, 0]], ["after  isinstance int: return", [0, 1, 1, 0]], ["inside  case str()", [0, 1, 0, 0]], ["inside  case _", [0, 0, 0, 0]]];
    let s = "";
    rows.forEach(([label, on], r) => {
        const y = 14 + r * 40;
        s += note(18, y + 20, label, r === 4 ? "g" : "w", "start", 11);
        names.forEach((n, i) => {
            const x = 250 + i * 92;
            s += on[i] ? pill(x, y, 82, 30, n, "b", 11) : pill(x, y, 82, 30, "-", "s", 11);
        });
    });
    s += pill(626, 174, 80, 30, "Never", "g", 11);
    return s;
}, "When nothing is left the type is Never: assert_never accepts only that", "g"),

"t46-overload-pick": diagram("The First Overload That Fits Decides the Return Type", 258, () => {
    let s = card2(16, 76, 180, 50, "parse_cell(\"3.20\")", "argument: str", "a");
    s += arr(200, 90, 266, 52, "s") + arr(200, 112, 266, 128, "a");
    s += card2(270, 28, 220, 46, "1. (text: None)", "str does not fit", "r");
    s += card2(270, 106, 220, 46, "2. (text: str)", "fits", "g");
    s += arr(494, 129, 560, 129, "g") + card2(564, 106, 140, 46, "Decimal", "call's type", "g");
    s += box(270, 168, 220, 32, "s") + mid(380, 188, "implementation: not matched");
    return s;
}, "Calls are matched against the @overload lines only, top to bottom", "g"),

"t46-guards": diagram("TypeIs Narrows Both Branches, TypeGuard Only One", 252, () => {
    const side = (x, title, k, t, f, fk) => {
        let s = panel(x, 14, 336, 186, title, k);
        s += card(x + 93, 56, 150, 32, "value: str | int", "b");
        s += arr(x + 130, 92, x + 86, 136, "g") + arr(x + 206, 92, x + 250, 136, "a");
        s += note(x + 82, 112, "True", "g", "end") + note(x + 254, 112, "False", "a");
        s += card(x + 22, 140, 128, 36, t, "g") + card(x + 186, 140, 128, 36, f, fk);
        return s;
    };
    return side(16, "-> TypeIs[str]", "g", "str", "int", "g") + side(368, "-> TypeGuard[str]", "a", "str", "str | int", "a");
}, "TypeIs must be true for every str and false for everything else", "a"),

"t46-boundary": diagram("Validate Once, Where Data Enters", 250, () => {
    let s = card2(16, 66, 150, 56, "spendbook.toml", "monthly_budget = \"1400\"", "s");
    s += arr(170, 94, 230, 94, "s") + card2(234, 66, 150, 56, "loads()", "dict of anything", "a");
    s += arr(388, 94, 448, 94, "a") + card2(452, 66, 120, 56, "read_config", "tests types", "p");
    s += arr(576, 94, 620, 94, "g") + card2(624, 66, 80, 56, "Config", "trusted", "g");
    s += arr(512, 126, 512, 156, "r") + card(422, 160, 180, 32, "ValueError", "r");
    s += mid(159, 34, "outside: no promises", "a", 11) + mid(608, 34, "inside: types hold", "g", 11);
    s += seg(512, 14, 512, 60, "s", "4 4");
    return s;
}, "cast() skips the middle box and lets the bad value travel inward", "r"),

"t46-stub-order": diagram("Where the Checker Looks for Types", 300, () => {
    const rows = [["1  stubs on your own path (MYPYPATH)", "p"], ["2  the code being checked", "b"], ["3  standard library stubs (typeshed)", "b"], ["4  stub package: oldrates-stubs", "g"], ["5  installed package with py.typed", "g"], ["6  third-party stubs the checker carries", "s"]];
    let s = "";
    rows.forEach(([t, k], i) => { s += card(150, 12 + i * 39, 420, 31, t, k, 11.5); });
    s += arr(116, 20, 116, 232, "a") + note(104, 24, "first", "a", "end") + note(104, 232, "last", "a", "end");
    s += note(590, 144, "a stub package beats", "g") + note(590, 160, "hints inside the", "g") + note(590, 176, "package", "g");
    return s;
}, "No marker and no stubs: the import becomes Any, and mypy reports it", "b"),
    });

    /* Topic 47: The Import System */
    Object.assign(DIAGRAMS, {
"t47-steps": diagram("A Cached Name Skips All the Loading", 270, () => {
    let s = card2(16, 40, 150, 46, "sys.modules", "name cached?", "b");
    s += arr(170, 63, 214, 63, "a") + mid(192, 54, "no", "a");
    s += card2(218, 40, 150, 46, "sys.meta_path", "find_spec()", "p");
    s += arr(372, 63, 416, 63, "a") + mid(394, 54, "spec", "a");
    s += card2(420, 40, 150, 46, "new module", "empty", "b");
    s += arr(495, 90, 495, 130, "a");
    s += card2(420, 134, 150, 46, "sys.modules", "stored first", "g");
    s += arr(416, 157, 372, 157, "a");
    s += card2(218, 134, 150, 46, "loader", "runs the file", "p");
    s += arr(214, 157, 170, 157, "a");
    s += card2(16, 134, 150, 46, "bind", "in parent + here", "g");
    s += arr(91, 90, 91, 130, "g") + note(100, 114, "yes: hit, skip to binding", "g");
    s += note(16, 204, "import spendbook.report runs this twice: for spendbook, then for spendbook.report");
    return s;
}, "A module is stored in sys.modules before its code runs", "g"),
"t47-syspath": diagram("The First Match on sys.path Wins", 290, () => {
    let s = card(16, 40, 150, 34, "import random", "a", 12);
    s += note(16, 96, "searched top down", "a");
    const rows = [["[0] script folder", "random.py  (yours)", "g"], ["[1] PYTHONPATH", "no random here", "s"], ["[2] standard library", "random.py  (never read)", "r"], ["[3] site-packages", "not reached", "s"]];
    rows.forEach(([a, b, k], i) => {
        const y = 40 + i * 44;
        s += card(220, y, 190, 34, a, k === "g" ? "a" : "s") + card(424, y, 210, 34, b, k);
    });
    s += arr(170, 57, 216, 57, "a");
    s += pill(644, 43, 62, 28, "wins", "g") + pill(644, 131, 62, 28, "hidden", "r");
    s += note(220, 228, "-P removes entry [0]; print(random.__file__) shows the winner");
    return s;
}, "Same name, two files: position on the path decides which one you get", "a"),
"t47-packages": diagram("A Namespace Package Can Span Folders", 260, () => {
    let s = panel(14, 12, 336, 188, "REGULAR: has __init__.py", "b");
    s += card(32, 58, 200, 30, "app/spendbook/", "b") + card(62, 100, 200, 30, "__init__.py  (runs)", "g") + card(62, 138, 200, 30, "report.py", "b");
    s += note(32, 188, "first hit ends the search");
    s += panel(370, 12, 336, 188, "NAMESPACE: no __init__.py", "p");
    s += card(388, 54, 140, 30, "core/plugins/", "p") + card(548, 54, 142, 30, "extra/plugins/", "p");
    s += card(388, 96, 140, 30, "csv_in.py", "b") + card(548, 96, 142, 30, "ofx_in.py", "b");
    s += arr(458, 130, 510, 148, "a") + arr(620, 130, 568, 148, "a");
    s += card(440, 152, 200, 30, "one package: plugins", "g");
    s += note(388, 193, "__path__ holds both folders");
    return s;
}, "Add __init__.py unless you mean to share one package name between folders", "p"),
"t47-circle": diagram("The Second Import Sees a Half-Built Module", 300, () => {
    return lanes([["report.py", "b"], ["sys.modules", "g"], ["storage.py", "p"]], [
        [0, 1, "store report (empty)", "g"],
        [0, 2, "line 1: import storage", "a"],
        [2, 1, "report cached?", "b"],
        [1, 2, "yes, still empty", "g", "5 4"],
        ["at", 2, "wants total: missing", "r"],
        ["at", 2, "ImportError", "r"],
    ], { x: 110, X: 610, step: 32, w: 140 });
}, "No endless loop, but names defined later are not there yet", "r"),
"t47-lazy": diagram("A Lazy Import Pays at First Use", 270, () => {
    let s = panel(14, 12, 336, 200, "import json", "s") + panel(370, 12, 336, 200, "lazy import json", "g");
    s += card(32, 56, 300, 30, "import line: find and run json", "a") + card(32, 98, 300, 30, "other work", "b") + card(32, 140, 300, 30, "json.dumps(...)", "b");
    s += note(32, 194, "paid at the top, used or not");
    s += card(388, 56, 300, 30, "import line: bind a proxy", "g") + card(388, 98, 300, 30, "other work", "b") + card(388, 140, 300, 30, "json.dumps: find, run, call", "a");
    s += note(388, 194, "never used: never loaded");
    return s;
}, "Laziness moves cost and errors to the first use; it does not remove them", "a"),
    });

    /* Topic 48: Packaging and Dependency Management */
    Object.assign(DIAGRAMS, {
"t48-two-names": diagram("You Install One Name and Import Another", 232, () => {
    let s = "";
    [["you type", "what pip knows", "what Python knows"]].forEach(h => {
        s += mid(130, 26, h[0]) + mid(370, 26, h[1], "b") + mid(590, 26, h[2], "g");
    });
    [["pip install Pillow", "Pillow", "import PIL"], ["pip install attrs", "attrs", "import attr, attrs"]].forEach((r, i) => {
        const y = 40 + i * 66;
        s += card(30, y, 200, 40, r[0], "s") + arr(234, y + 20, 296, y + 20, "a") + card2(300, y, 140, 40, r[1], "distribution", "b")
            + arr(444, y + 20, 506, y + 20, "g") + card2(510, y, 160, 40, r[2], "import package", "g");
    });
    return s;
}, "Read the project's instructions: an import line does not name the package to install", "a"),

"t48-src-layout": diagram("The src Layout Makes You Test What You Ship", 300, () => {
    let s = panel(14, 10, 340, 232, "flat layout: import works", "r") + panel(366, 10, 340, 232, "src layout: import fails", "g");
    s += note(30, 54, "searched 1st: project folder", "w") + card2(30, 62, 308, 44, "spendbook/", "has report.py", "a");
    s += note(30, 136, "searched later: site-packages", "w") + card2(30, 144, 308, 44, "spendbook/", "report.py missing", "s");
    s += mid(184, 216, "the broken copy is never used", "r");
    s += note(382, 54, "searched 1st: project folder", "w") + card2(382, 62, 308, 44, "src/ , tests/", "no spendbook here", "s");
    s += note(382, 136, "searched later: site-packages", "w") + card2(382, 144, 308, 44, "spendbook/", "report.py missing", "r");
    s += mid(536, 216, "ModuleNotFoundError, before release", "g");
    return s;
}, "Same broken wheel: only the src layout tells you before your users do", "g"),

"t48-build-flow": diagram("One Source Folder, Two Archives, One Install", 252, () => {
    let s = card2(16, 82, 130, 54, "source folder", "pyproject.toml", "b");
    s += arr(150, 109, 210, 109, "a") + mid(180, 100, "build", "a");
    s += card2(214, 82, 130, 54, "sdist", ".tar.gz", "p");
    s += arr(348, 109, 408, 109, "a") + mid(378, 100, "build", "a");
    s += card2(412, 82, 130, 54, "wheel", ".whl (zip)", "a");
    s += arr(546, 109, 596, 109, "g") + mid(571, 100, "copy", "g");
    s += card2(600, 82, 106, 54, "site-packages", "installed", "g");
    s += mid(279, 40, "source + PKG-INFO") + mid(477, 40, "files to copy + dist-info");
    s += mid(378, 166, "python -m build does both steps", "w") + mid(378, 184, "in temporary isolated environments");
    return s;
}, "The wheel is built from the sdist, so a file missing from the sdist shows at once", "a"),

"t48-wheel-name": diagram("A Wheel's Name Says Where It Can Be Installed", 262, () => {
    let s = note(16, 26, "pure wheel", "g");
    const row = (y, parts) => parts.map((p, i) => {
        const x = [16, 140, 224, 336, 448][i], w = [120, 80, 108, 108, 256][i];
        return card(x, y, w, 36, p, ["b", "s", "p", "p", "a"][i]);
    }).join("");
    s += row(36, ["spendbook", "0.3.0", "py3", "none", "any"]);
    s += note(16, 100, "platform wheel", "a");
    s += row(110, ["fastsum", "2.0", "cp315", "cp315", "manylinux_2_28_x86_64"]);
    s += mid(76, 170, "name", "b") + mid(180, 170, "version") + mid(278, 170, "Python", "p") + mid(390, 170, "ABI", "p") + mid(576, 170, "platform", "a");
    s += mid(360, 196, "abi3 in the ABI field: one wheel for this CPython version and later ones", "w");
    return s;
}, "py3-none-any fits any Python 3 and platform; compiled code needs a wheel per target", "b"),

"t48-venv-prefix": diagram("One File Moves sys.prefix", 272, () => {
    let s = card2(16, 30, 190, 46, ".venv/bin/python", "starts here", "b");
    s += arr(210, 53, 262, 53, "a") + card2(266, 30, 190, 46, "pyvenv.cfg nearby?", "beside or one up", "p");
    s += arr(460, 53, 526, 53, "g") + mid(493, 44, "yes", "g") + card2(530, 30, 174, 46, "sys.prefix", ".venv", "g");
    s += arr(361, 80, 361, 134, "r") + note(372, 112, "no", "r") + card2(266, 138, 190, 46, "sys.prefix", "the base Python", "s");
    s += mid(617, 108, "site-packages of .venv", "g") + mid(617, 126, "import finds your packages");
    s += mid(361, 204, "sys.base_prefix always names the base Python", "w");
    return s;
}, "Test for a virtual environment with sys.prefix != sys.base_prefix", "g"),

"t48-specifiers": diagram("A Specifier Is a Fence Around Versions", 262, () => {
    const vs = ["1.4.0", "1.4.5", "1.5.0", "2.0.0", "2.1.0rc1"];
    const xs = i => 214 + i * 100;
    let s = vs.map((v, i) => mid(xs(i) + 40, 28, v, "w")).join("");
    [["~=1.4.5", [1]], ["~=1.4", [0, 1, 2]], [">=2.0", [3]], [">=2.0.1", [4]]].forEach((r, k) => {
        const y = 40 + k * 40;
        s += card(30, y, 150, 30, r[0], "p");
        vs.forEach((v, i) => {
            const ok = r[1].includes(i);
            s += card(xs(i), y, 80, 30, ok ? "yes" : "no", ok ? "g" : "s");
        });
    });
    s += mid(360, 208, "2.1.0rc1 passes >=2.0.1 only because no final release fits", "a");
    return s;
}, "A pre-release is skipped while any final release satisfies the specifier", "a"),

"t48-range-lock": diagram("Ranges Say What Fits, the Lock Says What You Got", 250, () => {
    let s = panel(14, 12, 210, 176, "pyproject.toml", "b") + card(30, 62, 178, 32, "charts>=1", "b") + card(30, 104, 178, 32, "rates<2", "b");
    s += note(30, 166, "what you accept", "b");
    s += arr(228, 98, 284, 98, "a") + card2(288, 74, 130, 48, "resolver", "picks versions", "p") + arr(422, 98, 478, 98, "a");
    s += panel(482, 12, 224, 176, "pylock.toml", "g") + card2(498, 56, 192, 44, "charts 1.0", "sha256 c66a42f1…", "g") + card2(498, 110, 192, 44, "rates 1.0", "sha256 30a94a02…", "g");
    s += note(498, 176, "what you install", "g");
    return s;
}, "Change ranges when your needs change; change the lock only on purpose", "g"),
    });

    /* Topic 49: The Interpreter: Command Line, Environment and Startup */
    Object.assign(DIAGRAMS, {
"t49-launch-forms": diagram("How You Start It Decides What Imports Find", 318, () => {
    const rows = [["python app/tool.py", "'app/tool.py'", "app/", "b"], ["python -m pkg.tool", "'/…/pkg/tool.py'", "current folder", "a"], ["python -c \"code\"", "'-c'", "current folder", "p"], ["python -", "'-'", "current folder", "p"], ["python app.pyz", "'app.pyz'", "app.pyz itself", "g"]];
    let s = txt(120, 24, "you type", C.muted, 11) + txt(372, 24, "sys.argv[0]", C.muted, 11) + txt(600, 24, "searched first", C.muted, 11);
    rows.forEach(([cmd, argv, path, k], i) => {
        const y = 34 + i * 45;
        s += card(22, y, 196, 32, cmd, k) + arr(222, y + 16, 280, y + 16, "s") + card(284, y, 176, 32, argv, "s") + arr(464, y + 16, 512, y + 16, "s") + card(516, y, 182, 32, path, k);
    });
    return s;
}, "The first match on sys.path wins, so the first folder matters most", "a"),
"t49-isolation": diagram("Each Switch Closes a Different Door", 310, () => {
    const cols = ["PYTHON* vars", "script / cwd folder", "user site", "site-packages"];
    const rows = [["-E", [1, 0, 0, 0]], ["-P", [0, 1, 0, 0]], ["-s", [0, 0, 1, 0]], ["-I", [1, 1, 1, 0]], ["-S", [0, 0, 1, 1]]];
    let s = "";
    cols.forEach((c, j) => { s += txt(186 + j * 140, 26, c, C.text, 11.5); });
    rows.forEach(([name, shut], i) => {
        const y = 38 + i * 42;
        s += card(22, y, 70, 32, name, name === "-I" ? "a" : "b", 12.5);
        shut.forEach((v, j) => { s += card(124 + j * 140, y, 124, 32, v ? "closed" : "open", v ? "g" : "s"); });
    });
    return s;
}, "-I is -E + -P + -s. Startup files in site-packages still run; only -S stops them", "a"),
"t49-pth-start": diagram("A .start File Takes Over From the import Line", 300, () => {
    let s = panel(14, 12, 338, 228, "only z.pth", "a") + panel(368, 12, 338, 228, "z.pth + z.start", "g");
    [32, 386].forEach((x, i) => {
        s += card(x, 58, 302, 30, "lib", "b") + card(x, 94, 302, 30, "import meter; meter.start()", i ? "s" : "a");
    });
    s += note(32, 148, "1. lib is appended to sys.path") + note(32, 170, "2. the import line is executed") + note(32, 192, "3. deprecated since 3.15", "a");
    s += card(386, 130, 302, 30, "z.start:  meter:start", "g") + note(386, 182, "1. lib is appended to sys.path") + note(386, 204, "2. the import line is ignored") + note(386, 226, "3. meter.start() is called", "g");
    return s;
}, "Path lines stay in .pth; code moves to a .start entry point", "g"),
"t49-exit-status": diagram("The Exit Status Is the Program's Answer", 330, () => {
    const rows = [["script reaches the end", "0", "g"], ["sys.exit(main()), main returns 1", "1", "a"], ["uncaught exception", "1", "r"], ["unknown option, missing file", "2", "r"], ["final flush fails", "120", "r"], ["Ctrl-C not caught", "130 in a shell", "p"]];
    let s = txt(180, 24, "how it ends", C.muted, 11) + txt(548, 24, "caller sees", C.muted, 11);
    rows.forEach(([how, code, k], i) => {
        const y = 34 + i * 40;
        s += card(30, y, 300, 30, how, "b") + arr(334, y + 15, 452, y + 15, k) + card(456, y, 184, 30, code, k, 12.5);
    });
    return s;
}, "Only 0 means success: scripts and CI read this number, not your messages", "a"),
"t49-zipapp": diagram("A .pyz Is a Zip File With a Front Door", 296, () => {
    let s = panel(22, 12, 330, 224, "spendbook.pyz", "b");
    s += card(42, 54, 290, 32, "#!/usr/bin/env python3", "a") + card(42, 100, 290, 32, "__main__.py  (at the root)", "g") + card(42, 140, 290, 32, "spendbook/__init__.py", "s") + card(42, 180, 290, 32, "spendbook/cli.py", "s");
    s += card(456, 54, 242, 32, "OS picks the interpreter", "a") + arr(336, 70, 452, 70, "a");
    s += card(456, 100, 242, 32, "Python starts here", "g") + arr(336, 116, 452, 116, "g");
    s += card(456, 160, 242, 32, "spendbook.pyz is sys.path[0]", "p") + arr(356, 176, 452, 176, "p");
    s += note(456, 214, "Python itself is not inside");
    return s;
}, "One file to copy, but the target machine still needs a suitable Python", "b"),
    });

    /* Topic 50: Files and the File System in Depth */
    Object.assign(DIAGRAMS, {
"t50-layers": diagram("Text Mode Is Three Objects Stacked", 262, () => {
    let s = "";
    const row = (y, name, job, k) => card2(200, y, 210, 40, name, job, k);
    s += row(14, "TextIOWrapper", "encode, translate newlines", "p");
    s += row(78, "BufferedWriter", "collect in a buffer", "a");
    s += row(142, "FileIO", "raw: descriptor, write call", "b");
    s += arr(305, 56, 305, 74, "a") + arr(305, 120, 305, 138, "a");
    s += card(20, 20, 130, 28, "\"Café\\n\"  str", "g") + arr(154, 34, 196, 34, "a");
    s += note(20, 102, "f.buffer", "", "start", 11) + arr(92, 98, 196, 98, "s", "5 4");
    s += note(20, 166, "f.buffer.raw", "", "start", 11) + arr(112, 162, 196, 162, "s", "5 4");
    s += note(430, 36, "43 61 66 c3 a9 0a", "a") + note(430, 52, "6 bytes from 5 characters");
    s += note(430, 102, "binary mode starts here") + note(430, 190, "buffering=0 starts here");
    s += card(590, 148, 110, 28, "the OS", "s") + arr(414, 162, 586, 162, "a");
    return s;
}, "Each layer does one job and passes the data down", "a"),

"t50-flush-levels": diagram("Three Places Your Bytes Can Be", 250, () => {
    let s = "";
    s += card2(24, 30, 170, 46, "Python buffer", "inside your process", "r");
    s += card2(275, 30, 170, 46, "OS memory", "visible to other programs", "a");
    s += card2(526, 30, 170, 46, "disk", "the storage device", "g");
    s += arr(198, 53, 271, 53, "a") + arr(449, 53, 522, 53, "a");
    s += mid(234, 22, "flush()", "a", 11) + mid(485, 22, "os.fsync()", "a", 11);
    s += mid(109, 100, "process is killed:", "r") + mid(109, 116, "lost", "r");
    s += mid(360, 100, "process is killed: kept", "g") + mid(360, 116, "power cut: may be lost", "r");
    s += mid(611, 100, "power cut: kept", "g");
    s += pill(150, 140, 420, 28, "close() does the first step only", "b");
    return s;
}, "flush() makes data visible; fsync() makes it durable", "a"),

"t50-newline": diagram("newline Decides What the Text Layer Changes", 286, () => {
    let s = "";
    s += panel(14, 12, 336, 122, "READING the bytes a \\r \\n b \\n", "b");
    s += note(30, 68, "newline=None", "w") + card(150, 52, 80, 26, "\"a\\n\"", "g") + card(240, 52, 80, 26, "\"b\\n\"", "g");
    s += note(30, 108, "newline=\"\"", "w") + card(150, 92, 80, 26, "\"a\\r\\n\"", "a") + card(240, 92, 80, 26, "\"b\\n\"", "g");
    s += panel(370, 12, 336, 122, "WRITING 3,3.20 \\r\\n (csv)", "p");
    s += note(386, 68, "newline=\"\"", "w") + card(500, 52, 190, 26, "3,3.20 \\r\\n", "g");
    s += note(386, 108, "\"\\r\\n\"", "w") + card(500, 92, 190, 26, "3,3.20 \\r\\r\\n", "r");
    s += mid(182, 160, "None hides the difference between files", "");
    s += mid(538, 160, "the \\n inside \\r\\n was translated again", "r");
    s += mid(360, 196, "newline=None on Windows writes like \"\\r\\n\"", "a", 11);
    return s;
}, "Open CSV files with newline=\"\" and let csv write the line endings", "a"),

"t50-resolve": diagram("A Text Check Cannot See Where a Path Leads", 254, () => {
    let s = "";
    s += card(160, 14, 400, 30, "Path(\"data\") / \"../secret.txt\"", "b");
    s += arr(270, 48, 190, 76, "s") + arr(450, 48, 530, 76, "a");
    s += panel(14, 78, 336, 110, "compare the text", "r");
    s += mid(182, 138, "data / .. / secret.txt", "w", 12) + mid(182, 164, "starts with data: True", "r", 11.5);
    s += panel(370, 78, 336, 110, "resolve(), then compare", "g");
    s += mid(538, 138, "/app/secret.txt", "w", 12) + mid(538, 164, "inside /app/data: False", "g", 11.5);
    return s;
}, "Resolve both paths first, then call is_relative_to()", "g"),

"t50-atomic": diagram("Write Beside the File, Then Swap the Name", 268, () => {
    let s = "";
    s += note(16, 30, "open(path, \"w\")", "r", "start", 11.5);
    s += card(16, 42, 150, 34, "old: 1400", "b") + card(276, 42, 150, 34, "empty", "r") + card(536, 42, 166, 34, "new: 1500", "g");
    s += arr(170, 59, 272, 59, "r") + arr(430, 59, 532, 59, "r");
    s += mid(221, 50, "truncate", "r") + mid(481, 50, "write", "r");
    s += mid(351, 94, "a crash here loses the data", "r");
    s += note(16, 122, "temporary file + os.replace", "g", "start", 11.5);
    s += note(16, 150, "target") + card(100, 134, 326, 28, "old: 1400, untouched", "b") + card(536, 134, 166, 28, "new: 1500", "g");
    s += note(16, 192, ".tmp") + card(100, 176, 150, 28, "empty", "s") + card(276, 176, 150, 28, "new: 1500", "a");
    s += arr(254, 190, 272, 190, "a") + arr(430, 186, 532, 160, "g");
    s += note(486, 194, "os.replace", "g");
    return s;
}, "A reader of the target sees old or new, never a part", "g"),
    });

    /* Topic 51: Data Formats: JSON, CSV, TOML and XML */
    Object.assign(DIAGRAMS, {
"t51-json-trip": diagram("JSON Has Fewer Types than Python", 300, () => {
    let s = note(112, 22, "Python value", "w", "middle") + note(360, 22, "JSON text", "w", "middle") + note(600, 22, "loaded back", "w", "middle");
    const row = (y, a, b, c, k) => card(32, y, 160, 32, a, "b") + arr(196, y + 16, 274, y + 16, k) + card(278, y, 164, 32, b, k) + arr(446, y + 16, 516, y + 16, k) + card(520, y, 160, 32, c, k);
    s += row(34, "'Flat white'", '"Flat white"', "'Flat white'", "g");
    s += row(78, "(2026, 3)", "[2026, 3]", "[2026, 3]", "a");
    s += row(122, "{7: True}", '{"7": true}', "{'7': True}", "a");
    s += row(166, "None", "null", "None", "g");
    s += card(32, 210, 160, 32, "Decimal('3.20')", "b") + arr(196, 226, 274, 226, "r") + card(278, 210, 164, 32, "TypeError", "r") + note(456, 230, "nothing is written by dumps", "r");
    return s;
}, "Green survives, amber changes type silently, red is refused", "a"),

"t51-hooks": diagram("Each Hook Sees One Kind of JSON Value", 290, () => {
    let s = card(130, 14, 460, 34, 'text: {"id": 3, "money": {"amount": 3.20}}', "b");
    s += arr(220, 52, 220, 82, "a") + arr(500, 52, 500, 82, "s");
    s += card2(100, 86, 240, 44, "3.20 has a fraction", "parse_float(\"3.20\")", "a");
    s += card2(380, 86, 240, 44, "3 is a whole number", "parse_int(\"3\"), default int", "s");
    s += arr(220, 134, 220, 162, "a") + arr(500, 134, 500, 162, "s");
    s += card2(100, 166, 240, 44, "inner object closes", "object_hook call 1", "p");
    s += card2(380, 166, 240, 44, "outer object closes", "object_hook call 2", "p");
    s += arr(344, 188, 374, 188, "p");
    s += mid(360, 232, "inner objects are finished first, so the outer hook sees their results", "g");
    return s;
}, "Each number is converted as it is read; objects are finished from the inside out", "p"),

"t51-csv-quoting": diagram("Quotes Keep a Comma Inside One Field", 266, () => {
    let s = card(130, 12, 460, 32, 'dining,"Pizza, with Leo"', "b", 12.5);
    s += panel(14, 58, 340, 144, "line.split(\",\")", "r") + panel(366, 58, 340, 144, "csv.reader([line])", "g");
    s += card(30, 102, 90, 32, "dining", "s") + card(130, 102, 90, 32, '"Pizza', "r") + card(230, 102, 108, 32, ' with Leo"', "r");
    s += note(30, 160, "3 pieces: the note is cut in two", "r") + note(30, 182, "quote marks stay in the text", "r");
    s += card(382, 102, 90, 32, "dining", "s") + card(484, 102, 204, 32, "Pizza, with Leo", "g");
    s += note(382, 160, "2 fields: the note stays whole", "g") + note(382, 182, "quote marks are removed", "g");
    return s;
}, "Only a parser that tracks quotes knows which commas separate fields", "g"),

"t51-bom": diagram("A BOM Hides in the First Column Name", 262, () => {
    let s = note(30, 24, "first bytes of the file", "w");
    s += cells(["EF", "BB", "BF", "69", "64"], 200, 8, 60, { hl: { 0: "a", 1: "a", 2: "a" } });
    s += note(514, 28, "BOM, then i d");
    s += panel(14, 56, 340, 140, "encoding=\"utf-8\"", "r") + panel(366, 56, 340, 140, "encoding=\"utf-8-sig\"", "g");
    s += card(60, 100, 248, 32, "key: '\\ufeffid'", "r") + note(184, 158, "row[\"id\"] raises KeyError", "r", "middle") + note(184, 180, "the mark is kept as a character", "", "middle");
    s += card(412, 100, 248, 32, "key: 'id'", "g") + note(536, 158, "row[\"id\"] gives '3'", "g", "middle") + note(536, 180, "the mark is skipped", "", "middle");
    return s;
}, "Same bytes, different codec: utf-8-sig also reads files with no BOM", "a"),

"t51-choose": diagram("Pick a Format by Who Writes and Who Reads", 312, () => {
    let s = card(240, 12, 240, 34, "data leaves the program", "b");
    const q = (y, ask, ans, k) => card(150, y, 250, 34, ask, "p") + arr(404, y + 17, 486, y + 17, "g") + tag(445, y + 12, "yes", "g") + card(490, y, 200, 34, ans, k);
    s += arr(275, 50, 275, 62, "s");
    s += q(64, "a person edits settings?", "TOML", "g");
    s += arr(275, 102, 275, 114, "s") + note(286, 112, "no");
    s += q(116, "search or update often?", "SQLite database", "g");
    s += arr(275, 154, 275, 166, "s") + note(286, 164, "no");
    s += q(168, "flat rows for a sheet?", "CSV", "g");
    s += arr(275, 206, 275, 218, "s") + note(286, 216, "no");
    s += card(150, 220, 250, 34, "nested data: JSON", "a");
    s += note(416, 241, "one record per line: JSON Lines", "a");
    return s;
}, "Choose by the reader and the shape of the data, not by habit", "g"),
    });

    /* Topic 52: Persistence: sqlite3, pickle and Archives */
    Object.assign(DIAGRAMS, {
"t52-injection": diagram("A Placeholder Keeps a Value a Value", 262, () => {
    let s = card2(14, 92, 176, 52, "typed by a visitor", "x' OR '1'='1", "a");
    s += panel(236, 10, 470, 92, "PASTED INTO THE SQL (f-string)", "r");
    s += card(252, 46, 300, 26, "category = 'x' OR '1'='1'", "r", 11);
    s += note(252, 90, "the quote ends the string: OR becomes SQL", "r");
    s += pill(590, 45, 100, 28, "3 of 3 rows", "r");
    s += panel(236, 112, 470, 92, "BOUND TO A ? PLACEHOLDER", "g");
    s += card(252, 148, 130, 26, "category = ?", "p", 11) + mid(400, 165, "+", "w", 13) + card(418, 148, 134, 26, "one text value", "g", 11);
    s += note(252, 192, "the whole text is compared, nothing runs", "g");
    s += pill(590, 147, 100, 28, "0 rows", "g");
    s += arr(192, 108, 232, 70, "r") + arr(192, 128, 232, 158, "g");
    return s;
}, "Build SQL from fixed text; pass every value separately", "g"),

"t52-transaction": diagram("A Transaction Is All or Nothing", 250, () => {
    let s = panel(14, 10, 340, 180, "BOTH INSERTS SUCCEED", "g");
    s += card(30, 46, 150, 28, "insert id 1", "b") + card(30, 84, 150, 28, "insert id 2", "b");
    s += arr(105, 116, 105, 136, "g") + card(30, 140, 150, 30, "COMMIT", "g");
    s += card2(216, 80, 122, 50, "table", "2 rows", "g") + arr(184, 154, 212, 122, "g");
    s += panel(366, 10, 340, 180, "SECOND INSERT FAILS", "r");
    s += card(382, 46, 150, 28, "insert id 1", "b") + card(382, 84, 150, 28, "insert id 1 again", "r");
    s += arr(457, 116, 457, 136, "r") + card(382, 140, 150, 30, "ROLLBACK", "r");
    s += card2(568, 80, 122, 50, "table", "0 rows", "r") + arr(536, 154, 564, 122, "r");
    return s;
}, "with con: commits on success and rolls back on an exception", "b"),

"t52-pickle-name": diagram("pickle Stores Names, Not Code", 232, () => {
    let s = panel(14, 10, 196, 160, "OBJECT IN MEMORY", "b");
    s += card(28, 46, 168, 30, "Expense object", "b") + note(30, 100, "id = 3", "w") + note(30, 118, "amount = Decimal('3.20')", "w") + note(30, 148, "class code stays here");
    s += panel(262, 10, 196, 160, "BYTES", "p");
    s += card(276, 46, 168, 30, "module name", "p") + card(276, 84, 168, 30, "class name", "p") + card(276, 122, 168, 30, "attribute values", "p");
    s += panel(510, 10, 196, 160, "loads()", "a");
    s += card(524, 46, 168, 30, "import the module", "a") + card(524, 84, 168, 30, "look up the class", "a") + card(524, 122, 168, 30, "restore values", "a");
    s += arr(214, 90, 258, 90, "p") + arr(462, 90, 506, 90, "a");
    return s;
}, "Rename or remove the class and old pickles no longer load", "a"),

"t52-traversal": diagram("A Member Name Must Stay Inside the Target", 250, () => {
    let s = card2(14, 74, 150, 50, "upload.tar.gz", "3 members", "b");
    s += card(214, 30, 150, 30, "a.txt", "g") + card(214, 84, 150, 30, "../evil.txt", "r") + card(214, 138, 150, 30, "b.txt", "s");
    s += arr(168, 90, 210, 48, "g") + arr(168, 99, 210, 99, "r") + arr(168, 108, 210, 152, "s", "5 4");
    s += panel(456, 10, 250, 90, "inbox/ (the target)", "g") + card(470, 48, 222, 30, "a.txt written", "g");
    s += panel(456, 116, 250, 72, "outside the target", "r") + note(470, 172, "nothing is written here", "r");
    s += arr(368, 45, 452, 56, "g") + arr(368, 99, 434, 140, "r") + mid(438, 158, "✕", "r", 16);
    s += note(214, 188, "never reached after the refusal");
    return s;
}, "filter='data' refuses the bad name; earlier files are already on disk", "r"),
    });

    /* Topic 53: Dates, Times and Time Zones */
    Object.assign(DIAGRAMS, {
"t53-replace": diagram("replace() Relabels, astimezone() Converts", 260, () => {
    let s = card2(250, 14, 220, 44, "08:00 +00:00", "saved, aware, UTC", "b");
    s += panel(14, 92, 336, 108, "astimezone(paris)", "g") + card2(38, 136, 288, 46, "09:00 +01:00", "same instant, new reading", "g");
    s += panel(370, 92, 336, 108, "replace(tzinfo=paris)", "r") + card2(394, 136, 288, 46, "08:00 +01:00", "07:00 UTC: one hour earlier", "r");
    s += arr(300, 60, 190, 90, "g") + arr(420, 60, 530, 90, "r");
    return s;
}, "Convert with astimezone. Use replace only to label a reading that lacks a zone", "a"),

"t53-instant": diagram("One Instant, Three Wall Clocks", 250, () => {
    let s = card2(24, 72, 190, 50, "08:00 UTC", "28 March 2026", "a");
    const rows = [[20, "Europe/Paris", "09:00 CET +01:00"], [76, "Europe/London", "08:00 GMT +00:00"], [132, "Asia/Tokyo", "17:00 JST +09:00"]];
    for (const [y, zone, shown] of rows) {
        s += card(330, y, 150, 40, zone, "p") + card(540, y, 160, 40, shown, "g");
        s += arr(218, 97, 326, y + 20, "a") + arr(484, y + 20, 536, y + 20, "g");
    }
    return s;
}, "The zone changes what the clock shows, never which instant it is", "b"),

"t53-gap-fold": diagram("Spring Skips an Hour, Autumn Repeats One", 290, () => {
    let s = note(20, 26, "29 March 2026, Paris", "w");
    s += cells(["01:00", "01:30", "02:00", "02:30", "03:00", "03:30"], 20, 38, 86, { hl: { 2: "r", 3: "r" }, k: "b" });
    s += mid(235, 90, "never shown: a gap", "r") + note(560, 58, "+01:00 before", "", "start") + note(560, 74, "+02:00 after", "", "start");
    s += note(20, 126, "25 October 2026, Paris", "w");
    s += cells(["02:00", "02:30", "02:00", "02:30", "03:00", "03:30"], 20, 138, 86, { hl: { 0: "a", 1: "a", 2: "p", 3: "p" }, k: "b" });
    s += mid(106, 190, "fold=0  +02:00", "a") + mid(278, 190, "fold=1  +01:00", "w");
    s += note(20, 218, "25 October cells are in real time order, left to right");
    return s;
}, "A local reading can name no instant, or two. fold says which of the two", "a"),

"t53-arith": diagram("One Calendar Day Can Be 23 Real Hours", 260, () => {
    let s = note(20, 24, "Paris wall clock", "w");
    s += card2(20, 36, 200, 46, "28 Mar 09:00", "+01:00", "b") + card2(500, 36, 200, 46, "29 Mar 09:00", "+02:00", "b");
    s += arr(224, 59, 496, 59, "g") + mid(360, 50, "+ timedelta(days=1)", "g");
    s += note(20, 122, "The same two instants in UTC", "w");
    s += card2(20, 134, 200, 46, "28 Mar 08:00", "UTC", "s") + card2(500, 134, 200, 46, "29 Mar 07:00", "UTC", "s");
    s += arr(224, 157, 496, 157, "a") + mid(360, 148, "23 hours elapsed", "a");
    s += arr(210, 86, 210, 130, "s", "5 4") + arr(510, 86, 510, 130, "s", "5 4");
    s += mid(360, 110, "clocks jump at 02:00", "r");
    return s;
}, "Same-zone arithmetic moves the reading. Convert to UTC to count real hours", "a"),

"t53-edges": diagram("Convert at the Edges, Keep UTC Inside", 250, () => {
    let s = panel(210, 14, 300, 168, "INSIDE: aware UTC", "g");
    s += card2(250, 60, 220, 46, "2026-03-28 08:00", "compare, sort, subtract", "g") + card(250, 126, 220, 38, "store +00:00", "p");
    s += arr(360, 110, 360, 122, "g");
    s += card2(14, 60, 148, 46, "09:00 Paris", "user types", "b") + card2(558, 60, 148, 46, "17:00 Tokyo", "reader sees", "b");
    s += arr(166, 83, 246, 83, "a") + tag(186, 74, "to UTC", "a");
    s += arr(474, 83, 554, 83, "a") + mid(534, 74, "local", "a");
    return s;
}, "A zone belongs to input and output, not to the data in the middle", "g"),

"t53-clocks": diagram("Pick the Clock by the Question", 280, () => {
    const rows = [
        [16, "When did it happen?", "datetime.now(UTC)", "can be set back", "b"],
        [68, "Has the timeout passed?", "monotonic()", "never goes back", "g"],
        [120, "How long did it take?", "perf_counter()", "counts sleep too", "g"],
        [172, "How much CPU did it use?", "process_time()", "sleep not counted", "p"],
    ];
    let s = "";
    for (const [y, question, clock, fact, k] of rows) {
        s += card(16, y, 220, 40, question, "s") + card(300, y, 180, 40, clock, k) + note(500, y + 24, fact, k === "b" ? "r" : "g");
        s += arr(240, y + 20, 296, y + 20, k);
    }
    return s;
}, "Calendar clocks name moments. Monotonic clocks measure durations", "b"),
    });

    /* Topic 54: Regular Expressions and Text Processing */
    Object.assign(DIAGRAMS, {
"t54-quantifiers": diagram("Three Ways to Repeat", 286, () => {
    const chars = ["<", "a", ">", " ", "b", " ", "<", "c", ">"];
    const row = (y, name, pattern, count, k, result) => {
        const hl = {};
        for (let i = 0; i < count; i++) hl[i] = k;
        return note(20, y + 14, name, "w", "start", 11.5) + note(20, y + 30, pattern, "", "start", 11)
            + cells(chars, 150, y, 36, { hl }) + note(492, y + 21, result, k, "start", 11);
    };
    let s = row(20, "greedy", "<.*>", 9, "a", "ends at the last >");
    s += row(84, "lazy", "<.*?>", 3, "g", "ends at the first >");
    s += row(148, "possessive", "<.*+>", 9, "r", "no > left: fails");
    s += note(150, 204, "coloured: what the pattern consumed from the first <");
    return s;
}, "Greedy gives back, lazy takes more, possessive never returns a character", "a"),

"t54-groups": diagram("Groups Are Numbered by Their Opening Bracket", 286, () => {
    let s = card(150, 16, 420, 34, "(\\d{4})-(?P<month>\\d\\d)", "p", 13);
    s += note(34, 80, "text", "w") + cells(["2", "0", "2", "6", "-", "0", "3"], 234, 62, 36, { hl: { 0: "a", 1: "a", 2: "a", 3: "a", 5: "g", 6: "g" } });
    s += arr(306, 98, 210, 128, "a") + arr(450, 98, 510, 128, "g");
    s += card2(130, 132, 160, 44, "group 1", "'2026'", "a") + card2(430, 132, 160, 44, "group 2 = month", "'03'", "g");
    s += card2(234, 184, 252, 42, "group 0: the whole match", "'2026-03'", "b");
    return s;
}, "Count the ( that capture, left to right; (?:...) is not counted", "g"),

"t54-lookaround": diagram("A Lookaround Checks a Neighbour but Keeps Only the Middle", 250, () => {
    let s = card(190, 14, 340, 32, "(?<=EUR )\\d+(?=\\.)", "p", 13);
    s += cells(["E", "U", "R", " ", "9", "5", "0", ".", "0", "0"], 180, 84, 36, { hl: { 0: "b", 1: "b", 2: "b", 3: "b", 4: "g", 5: "g", 6: "g", 7: "b" } });
    s += mid(252, 72, "must be before", "b") + mid(378, 72, "consumed", "g") + mid(459, 72, "must follow", "b");
    s += arr(378, 120, 378, 146, "g") + card(318, 150, 120, 34, "'950'", "g", 13);
    s += note(180, 164, "checked,", "b") + note(180, 180, "not returned", "b");
    return s;
}, "Lookarounds match a position: the checked text stays outside the result", "b"),

"t54-anchoring": diagram("Three Functions, Three Places the Match May Sit", 252, () => {
    let s = card(280, 12, 160, 30, "pattern \\d\\d", "p", 12);
    const col = (x, name, where, text, k, verdict) => card(x, 64, 190, 30, name, "b", 11.5) + mid(x + 95, 116, where)
        + card(x + 30, 126, 130, 32, text, "s", 13) + pill(x + 30, 166, 130, 26, verdict, k);
    s += col(30, "fullmatch", "the whole string", "ab12cd", "r", "None");
    s += col(265, "prefixmatch", "at the start", "ab12cd", "r", "None");
    s += col(500, "search", "anywhere", "ab12cd", "g", "finds 12");
    return s;
}, "Only search scans: prefixmatch would take 12cd, fullmatch only 12", "a"),

"t54-unicode": diagram("\\d Means Any Script's Digit Unless You Ask for ASCII", 232, () => {
    let s = panel(14, 14, 338, 160, "default (str pattern)", "a") + panel(368, 14, 338, 160, "with re.ASCII", "g");
    s += card(34, 60, 140, 30, "42", "b", 13) + pill(192, 62, 140, 26, "\\d+ matches", "g");
    s += card(34, 106, 140, 30, "٤٢", "b", 14) + pill(192, 108, 140, 26, "\\d+ matches", "a");
    s += card(388, 60, 140, 30, "42", "b", 13) + pill(546, 62, 140, 26, "\\d+ matches", "g");
    s += card(388, 106, 140, 30, "٤٢", "b", 14) + pill(546, 108, 140, 26, "no match", "r");
    s += note(34, 158, "int() reads both as 42", "a");
    return s;
}, "To accept only 0-9, write [0-9] or pass re.ASCII", "a"),

"t54-explosion": diagram("Every Extra Letter Doubles the Ways to Fail", 236, () => {
    let s = note(20, 24, "ways to cut n letters with (a+)+ before the failing !", "w", "start", 11.5);
    s += bars([["n = 4", 8, "g", "8"], ["n = 8", 128, "b", "128"], ["n = 12", 2048, "a", "2,048"], ["n = 16", 32768, "r", "32,768"]], 20, 40, 680, { labelW: 90, step: 34 });
    return s;
}, "2^(n-1) cuts: a pattern with one way to cut has nothing to retry", "r"),
    });

    /* Topic 55: Command-Line Programs with argparse */
    Object.assign(DIAGRAMS, {
"t55-argv-path": diagram("One Line Becomes Typed Values", 252, () => {
    let s = card(20, 14, 680, 30, "$ spendbook add 3.20 coffee --note \"Flat white\"", "s", 12);
    s += arr(360, 46, 360, 68, "a") + note(374, 61, "the shell splits and removes quotes");
    s += note(20, 93, "sys.argv[1:]", "w") + cells(["'add'", "'3.20'", "'coffee'", "'--note'", "'Flat white'"], 130, 72, 114, { k: "b" });
    s += arr(360, 108, 360, 128, "a") + note(374, 122, "parse_args(): match, convert, check");
    s += note(20, 156, "Namespace", "w");
    s += card2(130, 132, 130, 48, "command", "'add'", "g") + card2(270, 132, 150, 48, "amount", "Decimal('3.20')", "g");
    s += card2(430, 132, 120, 48, "category", "'coffee'", "g") + card2(560, 132, 140, 48, "note", "'Flat white'", "g");
    return s;
}, "Every word arrives as a string; your types turn it into values", "g"),
"t55-nargs": diagram("nargs Decides the Shape of the Value", 262, () => {
    let s = note(20, 24, "declared", "w") + note(230, 24, "typed", "w") + note(490, 24, "args.out", "w");
    const rows = [["(no nargs)", "--out a", "'a'", "b"], ["nargs=2", "--out a b", "['a', 'b']", "p"],
        ["nargs='+'", "--out a b c", "['a', 'b', 'c']", "p"], ["nargs='?', const='r'", "--out", "'r'  (const)", "a"]];
    rows.forEach((r, i) => {
        const y = 34 + i * 42;
        s += card(20, y, 180, 30, r[0], r[3]) + card(230, y, 180, 30, r[1], "s") + arr(414, y + 15, 482, y + 15, "g") + card(486, y, 214, 30, r[2], "g");
    });
    return s;
}, "One word gives a value; an integer, '*' or '+' gives a list", "p"),
"t55-dispatch": diagram("Each Subcommand Carries Its Own Function", 272, () => {
    let s = card(240, 12, 240, 34, "spendbook  (main parser)", "b");
    s += arr(300, 48, 178, 84, "a") + arr(420, 48, 542, 84, "s");
    s += tag(216, 66, "add", "a") + tag(504, 66, "report");
    s += card2(58, 88, 240, 44, "add parser", "amount, category", "a") + card2(422, 88, 240, 44, "report parser", "--month", "s");
    s += arr(178, 134, 178, 160, "a") + arr(542, 134, 542, 160, "s");
    s += card(58, 164, 240, 32, "set_defaults(func=add)", "p") + card(422, 164, 240, 32, "set_defaults(func=report)", "s");
    s += arr(302, 180, 356, 180, "g") + card(360, 164, 56, 32, "run", "g");
    s += mid(178, 214, "args.func(args) calls add(args)", "g") + mid(542, 214, "not selected: adds nothing");
    return s;
}, "The chosen word picks the parser, and the parser picks the function", "a"),
"t55-streams": diagram("Data Goes Down the Pipe, Messages Do Not", 262, () => {
    let s = card2(24, 66, 170, 52, "spendbook list", "your program", "b");
    s += arr(198, 92, 398, 92, "g") + tag(298, 82, "stdout: rows", "g");
    s += card2(402, 66, 140, 52, "sort", "next program", "p");
    s += arr(546, 92, 596, 92, "g") + card(600, 76, 100, 32, "result", "g");
    s += arr(109, 122, 109, 164, "a") + note(122, 147, "stderr: warnings, errors", "a");
    s += card(24, 168, 260, 32, "terminal: you read them", "a");
    s += card2(196, 12, 260, 38, "exit status 0, 1 or 2", "read by the shell", "s");
    s += seg(160, 64, 160, 31) + arr(160, 31, 192, 31, "s");
    return s;
}, "Print results to stdout and everything else to stderr", "g"),
"t55-layers": diagram("The First Layer That Has the Key Wins", 290, () => {
    let s = note(20, 22, "layer (searched top down)", "w") + note(300, 22, "monthly_budget", "w") + note(510, 22, "base_currency", "w");
    const rows = [["1. flags", "not typed", "s", "not typed", "s"], ["2. environment", "1500  ← used", "g", "not set", "s"],
        ["3. spendbook.toml", "1400  (hidden)", "s", "EUR  ← used", "g"], ["4. defaults", "1000  (hidden)", "s", "EUR  (hidden)", "s"]];
    rows.forEach((r, i) => {
        const y = 32 + i * 46;
        s += card(20, y, 230, 34, r[0], "b") + card(300, y, 180, 34, r[1], r[2]) + card(510, y, 190, 34, r[3], r[4]);
    });
    s += arr(275, 34, 275, 200, "a") ;
    return s;
}, "A flag the user did not type must be absent, not filled with a default", "a"),
    });

    /* Topic 56: Logging */
    Object.assign(DIAGRAMS, {
"t56-record-flow": diagram("Two Gates at the Logger, Two at Each Handler", 300, () => {
    let s = "";
    s += note(20, 22, "log.info(\"saved %d\", 12)  on spendbook.storage", "w");
    s += card2(20, 40, 150, 46, "logger level", "INFO ≥ DEBUG", "a") + arr(174, 63, 196, 63, "a");
    s += card2(200, 40, 140, 46, "logger filters", "all pass", "a") + arr(344, 63, 366, 63, "a");
    s += card2(370, 40, 150, 46, "LogRecord", "msg + args", "p");
    s += arr(445, 90, 445, 122, "a");
    s += panel(20, 126, 680, 110, "FOR EACH HANDLER ON THIS LOGGER", "b");
    s += card2(34, 170, 140, 46, "handler level", "INFO ≥ INFO", "a") + arr(178, 193, 198, 193, "a");
    s += card2(202, 170, 140, 46, "handler filters", "all pass", "a") + arr(346, 193, 366, 193, "a");
    s += card2(370, 170, 140, 46, "formatter", "saved 12", "p") + arr(514, 193, 544, 193, "g");
    s += card2(548, 170, 138, 46, "destination", "spendbook.log", "g");
    s += card2(548, 40, 138, 46, "then the parent", "if propagate", "s");
    s += arr(617, 124, 617, 90, "s", "5 4");
    return s;
}, "The parent's handlers are used; its level and filters are not checked", "a"),

"t56-hierarchy": diagram("A Logger Without a Level Borrows Its Parent's", 290, () => {
    let s = "";
    s += card2(270, 16, 180, 46, "root", "WARNING", "b");
    s += card2(100, 100, 180, 46, "spendbook", "DEBUG (set)", "a");
    s += card2(440, 100, 180, 46, "urllib", "NOTSET → WARNING", "s");
    s += card2(14, 184, 200, 46, "spendbook.storage", "NOTSET → DEBUG", "g");
    s += card2(234, 184, 200, 46, "spendbook.rates", "NOTSET → DEBUG", "g");
    s += arr(190, 96, 320, 66, "s") + arr(530, 96, 400, 66, "s");
    s += arr(114, 180, 170, 150, "a") + arr(334, 180, 220, 150, "a");
    s += note(470, 196, "arrow = parent,") + note(470, 212, "the way a record climbs");
    return s;
}, "Effective level: the first level set, walking from the logger up to root", "a"),

"t56-basicconfig": diagram("The First Setup Wins", 270, () => {
    let s = "";
    s += panel(14, 12, 338, 200, "IGNORED", "r");
    s += card(30, 52, 306, 30, "logging.warning(\"rates file is old\")", "b");
    s += arr(183, 86, 183, 104, "r");
    s += card2(30, 108, 306, 40, "root: stderr handler", "added automatically", "a");
    s += card(30, 162, 306, 30, "basicConfig(level=DEBUG)  does nothing", "r");
    s += panel(368, 12, 338, 200, "REPLACED", "g");
    s += card2(384, 52, 306, 40, "root: stderr handler", "already there", "s");
    s += arr(537, 96, 537, 116, "g");
    s += card(384, 120, 306, 30, "basicConfig(..., force=True)", "g");
    s += card2(384, 162, 306, 40, "root: your handler", "level DEBUG", "g");
    return s;
}, "basicConfig() acts only on a root with no handlers, unless force=True", "r"),

"t56-rotation": diagram("Rotation Renames Files and Drops the Oldest", 262, () => {
    let s = "";
    s += note(20, 24, "backupCount=2, the file is full, row 07 arrives", "w");
    s += note(20, 56, "before") + note(20, 154, "after");
    s += card2(90, 36, 180, 46, "spendbook.log", "rows 05, 06", "a");
    s += card2(290, 36, 180, 46, "spendbook.log.1", "rows 03, 04", "b");
    s += card2(490, 36, 180, 46, "spendbook.log.2", "rows 01, 02", "r");
    s += card2(90, 134, 180, 46, "spendbook.log", "row 07", "g");
    s += card2(290, 134, 180, 46, "spendbook.log.1", "rows 05, 06", "a");
    s += card2(490, 134, 180, 46, "spendbook.log.2", "rows 03, 04", "b");
    s += arr(200, 86, 350, 130, "a") + arr(400, 86, 550, 130, "b");
    s += arr(674, 59, 704, 59, "r");
    s += note(600, 100, "01, 02 deleted", "r");
    s += note(90, 196, "new, empty file");
    return s;
}, "Disk use stays near maxBytes × (backupCount + 1); old rows are lost", "b"),

"t56-queue": diagram("One Writer Owns the File", 262, () => {
    let s = "";
    s += card2(14, 24, 170, 46, "worker w1", "QueueHandler", "b");
    s += card2(14, 90, 170, 46, "worker w2", "QueueHandler", "b");
    s += card2(14, 156, 170, 46, "worker w3", "QueueHandler", "b");
    s += card2(270, 90, 140, 46, "queue", "records wait", "a");
    s += card2(470, 90, 120, 46, "listener", "one thread", "p");
    s += card2(620, 90, 86, 46, "file", ".log", "g");
    s += arr(188, 47, 266, 100, "a") + arr(188, 113, 266, 113, "a") + arr(188, 179, 266, 126, "a");
    s += arr(414, 113, 466, 113, "a") + arr(594, 113, 616, 113, "g");
    s += mid(226, 40, "put, return", "a") + mid(530, 160, "slow work happens here");
    return s;
}, "Callers only enqueue; one listener writes the file, so lines never clash", "g"),
    });

    /* Topic 57: Subprocesses and the Operating System */
    Object.assign(DIAGRAMS, {
"t57-run-path": diagram("run() Sends a List and Gets Back One Object", 236, () => {
    let s = panel(14, 12, 214, 168, "parent: your script", "b");
    s += card(26, 58, 190, 30, '"python", "-c", code', "b") + card(26, 96, 190, 30, '"Pizza with Leo"', "b") + card(26, 134, 190, 30, '"27.80"', "b");
    s += panel(290, 12, 176, 168, "child process", "p");
    s += card2(304, 70, 148, 46, "sys.argv[1:]", "2 arguments", "p") + mid(378, 144, "prints them") + mid(378, 160, "exits with 0");
    s += panel(528, 12, 178, 168, "CompletedProcess", "g");
    s += card2(540, 56, 154, 38, "returncode", "0", "g") + card2(540, 98, 154, 38, "stdout", "the printed list", "g") + card2(540, 140, 154, 34, "stderr", "''", "s");
    s += arr(230, 111, 286, 111, "a") + mid(258, 101, "args", "a");
    s += arr(468, 111, 524, 111, "g") + mid(496, 101, "bytes", "g");
    return s;
}, "No shell reads the list, so a space stays inside its argument", "g"),

"t57-outcomes": diagram("Each Kind of Failure Has Its Own Signal", 320, () => {
    let s = card(16, 24, 180, 36, "program found?", "b") + arr(200, 42, 456, 42, "r") + tag(328, 46, "no", "r") + card(460, 24, 244, 36, "FileNotFoundError", "r");
    s += arr(106, 64, 106, 100, "g") + note(116, 86, "yes", "g");
    s += card(16, 104, 180, 36, "done in time?", "b") + arr(200, 122, 456, 122, "r") + tag(328, 126, "no: child killed", "r") + card(460, 104, 244, 36, "TimeoutExpired", "r");
    s += arr(106, 144, 106, 180, "g") + note(116, 166, "yes", "g");
    s += card(16, 184, 180, 36, "returncode is 0?", "b") + arr(200, 202, 456, 202, "a") + tag(328, 206, "no: 3, or -15", "a") + card2(460, 182, 244, 42, "CalledProcessError", "only with check=True", "a");
    s += arr(200, 214, 456, 244, "g") + tag(328, 232, "yes", "g") + card(460, 230, 244, 28, "CompletedProcess", "g");
    return s;
}, "Without check=True a non-zero status raises nothing at all", "r"),

"t57-env-copy": diagram("env= Replaces the Environment, It Does Not Add", 270, () => {
    const col = (x, title, k, call, rows) => {
        let s = panel(x, 12, 222, 200, title, k) + mid(x + 111, 60, call, "w");
        rows.forEach((r, i) => { s += card(x + 14, 72 + i * 42, 194, 32, r[0], r[1]); });
        return s;
    };
    return col(14, "not given", "b", "env=None", [["PATH, HOME, ...", "b"], ["SPENDBOOK_BASE=EUR", "b"]])
        + col(249, "hand built", "r", 'env={"BUDGET": "1400"}', [["BUDGET=1400", "a"], ["PATH: gone", "r"], ["SPENDBOOK_BASE: gone", "r"]])
        + col(484, "copy and add", "g", "env=dict(os.environ, ...)", [["PATH, HOME, ...", "g"], ["SPENDBOOK_BASE=EUR", "g"], ["BUDGET=1400", "a"]]);
}, "To add one variable, copy os.environ first", "g"),

"t57-shell-split": diagram("A Shell Reads Data as Code", 290, () => {
    let s = card(190, 12, 340, 30, "name = 'march.csv; echo INJECTED'", "a");
    s += panel(14, 56, 340, 178, "shell=True", "r");
    s += card(28, 100, 312, 30, "echo report for march.csv; echo INJECTED", "s", 10.6);
    s += arr(100, 134, 100, 164, "r") + arr(264, 134, 264, 164, "r") + mid(182, 153, "split at ;", "r");
    s += card2(28, 168, 146, 48, "command 1", "echo report ...", "b") + card2(194, 168, 146, 48, "command 2", "echo INJECTED", "r");
    s += panel(366, 56, 340, 178, "a list, no shell", "g");
    s += card(380, 100, 74, 30, "echo", "b") + card(460, 100, 80, 30, "report for", "b", 10.6) + card(546, 100, 146, 30, "march.csv; ...", "a");
    s += arr(536, 134, 536, 164, "g") + card2(420, 168, 232, 48, "one command", "the ; is an ordinary letter", "g");
    return s;
}, "Keep outside text in its own list item, never in a shell string", "g"),

"t57-deadlock": diagram("One Full Pipe Freezes Both Processes", 270, () => {
    let s = card2(16, 82, 160, 60, "parent", "stdout.read()", "b");
    s += card2(544, 82, 160, 60, "child", "stderr.write()", "p");
    s += card2(270, 34, 180, 54, "stdout pipe", "empty, not closed", "s");
    s += card2(270, 142, 180, 54, "stderr pipe", "full: 65,536 bytes", "r");
    s += arr(266, 61, 180, 94, "s", "5 4") + note(150, 56, "waits for data", "a");
    s += arr(540, 130, 454, 164, "r") + note(474, 180, "blocked", "r");
    s += arr(544, 94, 454, 62, "s", "5 4") + note(498, 62, "never written");
    s += mid(100, 172, "never reads stderr", "r");
    return s;
}, "communicate() reads both pipes, so neither one can stay full", "g"),

"t57-signal-flag": diagram("A Signal Only Sets a Flag", 294, () => {
    let s = lanes([["kernel", "s"], ["Python core", "p"], ["main thread", "b"]], [
        [0, 1, "SIGTERM", "a"],
        ["at", 1, "set a flag", "a"],
        ["at", 2, "finish an instruction", "b"],
        [1, 2, "call on_term", "g"],
        ["at", 2, "stop = True", "g"],
        ["at", 2, "loop sees it, exits", "g"],
    ], { x: 110, X: 610, step: 28, w: 150 });
    return s;
}, "Your handler runs later, between instructions, in the main thread", "b"),

"t57-exit-paths": diagram("Only an Orderly Exit Runs Your Cleanup", 290, () => {
    const head = (x, t) => mid(x, 26, t, "w", 11.5);
    let s = head(120, "how it ends") + head(350, "finally") + head(480, "atexit") + head(620, "parent sees");
    const rows = [["sys.exit(2)", true, true, "2"], ["Ctrl+C, not caught", true, true, "-2"], ["SIGTERM, default", false, false, "-15"], ["SIGKILL", false, false, "-9"], ["os._exit(0)", false, false, "0"]];
    rows.forEach(([name, f, a, code], i) => {
        const y = 40 + i * 38;
        s += card(20, y, 200, 30, name, "b") + pill(300, y, 100, 30, f ? "runs" : "skipped", f ? "g" : "r") + pill(430, y, 100, 30, a ? "runs" : "skipped", a ? "g" : "r") + card(580, y, 80, 30, code, "s");
    });
    return s;
}, "Handle SIGTERM if the cleanup matters; nothing can handle SIGKILL", "a"),
    });

    /* Topic 58: Networking and HTTP from the Standard Library */
    Object.assign(DIAGRAMS, {
"t58-layers": diagram("Each Module Sits on the One Below", 316, () => {
    let s = "";
    [["urllib.request", "open a URL: redirects, error codes", "g"], ["http.client", "one HTTP connection", "b"], ["ssl", "TLS: encrypt, check the certificate", "p"], ["socket", "send and receive bytes", "b"], ["TCP (operating system)", "bytes delivered in order", "s"]].forEach((r, i) => {
        const y = 14 + i * 50;
        s += card(40, y, 230, 38, r[0], r[2], 12) + note(290, y + 23, r[1], i === 0 ? "g" : "");
        if (i < 4) s += arr(155, y + 39, 155, y + 49, "a");
    });
    s += pill(560, 114, 120, 28, "only for https", "p") + seg(526, 133, 556, 130, "p", "3 4");
    return s;
}, "Use the highest layer that fits; drop down only for what it hides", "b"),

"t58-accept": diagram("accept() Hands Out a New Socket", 298, () => {
    return lanes([["client", "b"], ["listening socket", "s"], ["new socket", "g"]], [
        ["at", 1, "create_server, port bound", "s"],
        [0, 1, "create_connection", "a"],
        [1, 2, "accept()", "p"],
        [0, 2, "sendall(data)", "b"],
        [2, 0, "sendall(reply)", "g"],
        ["at", 1, "still waits for the next", "s"],
    ], { x: 110, X: 610, step: 30, w: 160 });
}, "The listening socket only produces connections; data uses the new one", "b"),

"t58-stream": diagram("Send Borders Are Lost on the Way", 262, () => {
    let s = note(20, 38, "sent", "w") + card(120, 20, 196, 30, 'sendall(b"abcde")', "b") + card(324, 20, 196, 30, 'sendall(b"fghij")', "p");
    s += note(20, 106, "on the wire", "w") + cells("abcdefghij".split(""), 120, 86, 40, { k: "s" }) + arr(320, 54, 320, 80, "a");
    s += note(20, 174, "recv(4)", "w") + card(120, 156, 156, 30, "b'abcd'", "g") + card(284, 156, 156, 30, "b'efgh'", "a") + card(448, 156, 72, 30, "b'ij'", "g");
    s += arr(320, 122, 320, 150, "a") + note(536, 168, "one result holds", "a") + note(536, 184, "parts of both sends", "a");
    return s;
}, "recv(n) gives at most n bytes, cut anywhere: mark message ends yourself", "a"),

"t58-url-parts": diagram("urlsplit Cuts a URL at Its Delimiters", 232, () => {
    let s = "";
    const parts = [["scheme", "http", 20, 70, "b"], ["netloc", "localhost:8000", 122, 150, "a"], ["path", "/rates/USD", 292, 130, "g"], ["query", "day=2026-03-09", 450, 140, "p"], ["fragment", "top", 624, 76, "s"]];
    parts.forEach(([name, value, x, w, k]) => { s += mid(x + w / 2, 30, name, k === "s" ? "" : k) + card(x, 42, w, 34, value, k); });
    s += mid(106, 63, "://", "w") + mid(437, 63, "?", "w") + mid(607, 63, "#", "w");
    s += arr(197, 80, 197, 112, "a") + card(122, 116, 150, 32, "hostname  localhost", "a", 10.4) + card(284, 116, 100, 32, "port  8000", "a", 10.4);
    s += note(400, 136, "the netloc is split further", "a");
    return s;
}, "Nothing is decoded or validated: check scheme and host before you trust them", "b"),

"t58-urljoin": diagram("urljoin Replaces the Last Path Segment", 250, () => {
    let s = panel(14, 12, 340, 180, "NO FINAL SLASH", "r") + panel(366, 12, 340, 180, "FINAL SLASH", "g");
    [[30, "/api/v1", "/api/rates/USD", "r", "v1 is replaced"], [382, "/api/v1/", "/api/v1/rates/USD", "g", "v1 is kept"]].forEach(([x, base, out, k, why]) => {
        s += note(x, 70, "base path") + card(x + 90, 54, 216, 28, base, "b");
        s += note(x, 108, "join") + card(x + 90, 92, 216, 28, "rates/USD", "p");
        s += arr(x + 198, 122, x + 198, 134, k) + card(x + 90, 138, 216, 28, out, k) + note(x + 90, 182, why, k);
    });
    return s;
}, "Keep a final slash on a base URL; a leading slash discards the base path", "a"),

"t58-errors": diagram("Three Failures, Three Exceptions", 270, () => {
    let s = card(270, 14, 180, 34, "opener.open(url)", "b", 12);
    [[30, "cannot connect", "URLError", ".reason says why", "a"], [270, "status 404 or 500", "HTTPError", "subclass of URLError", "r"], [510, "no reply in time", "TimeoutError", "not wrapped", "p"]].forEach(([x, when, name, sub, k]) => {
        s += arr(360, 50, x + 90, 98, k) + card(x, 102, 180, 32, when, "s") + arr(x + 90, 136, x + 90, 156, k) + card2(x, 160, 180, 46, name, sub, k);
    });
    return s;
}, "Catch HTTPError before URLError, and catch TimeoutError as well", "a"),
    });

    /* Topic 59: Concurrency Models and the GIL */
    Object.assign(DIAGRAMS, {
"t59-concurrent-parallel": diagram("Taking Turns Is Not Running Together", 262, () => {
    let s = panel(14, 12, 340, 194, "CONCURRENT: 1 core", "a") + panel(366, 12, 340, 194, "PARALLEL: 2 cores", "g");
    s += note(28, 80, "core 1", "w");
    ["A", "B", "A", "B"].forEach((t, i) => { s += card(84 + i * 64, 62, 58, 30, "task " + t, t === "A" ? "a" : "b"); });
    s += mid(210, 122, "time →") + note(28, 154, "both tasks are in progress,") + note(28, 172, "one runs at any instant");
    s += note(380, 80, "core 1", "w") + card(436, 62, 250, 30, "task A", "a");
    s += note(380, 118, "core 2", "w") + card(436, 100, 250, 30, "task B", "b");
    s += mid(561, 150, "time →") + note(380, 172, "both run at the same instant", "g");
    return s;
}, "Concurrency helps tasks that wait. Parallelism is needed for tasks that compute.", "a"),

"t59-waits-overlap": diagram("Waiting Threads Overlap, Computing Threads Queue", 334, () => {
    const names = ["USD", "GBP", "INR", "EUR"];
    let s = panel(14, 12, 340, 264, "WAIT: sleep 0.2 s", "g") + panel(366, 12, 340, 264, "COMPUTE: Python loop", "r");
    names.forEach((n, i) => {
        const y = 62 + i * 36;
        s += note(28, y + 18, n, "w") + card(70, y, 150, 28, "waiting 0.2 s", "g");
        s += note(380, y + 18, "batch " + (i + 1), "w") + card(440 + i * 62, y, 58, 28, "runs", "a");
    });
    s += note(28, 228, "no thread holds the GIL") + note(28, 246, "while it sleeps");
    s += note(28, 266, "total: about one wait", "g");
    s += note(380, 228, "a row runs only while") + note(380, 246, "it holds the GIL");
    s += note(380, 266, "total: about four batches", "r");
    return s;
}, "In the default build, threads overlap waiting but not Python computing", "b"),

"t59-what-is-shared": diagram("What Each Model Shares", 318, () => {
    let s = panel(14, 12, 222, 248, "threads / asyncio", "b") + panel(249, 12, 222, 248, "subinterpreters", "p") + panel(484, 12, 222, 248, "processes", "g");
    s += card2(34, 58, 182, 46, "one interpreter", "one GIL", "b");
    s += card(34, 120, 86, 30, "task 1", "a") + card(130, 120, 86, 30, "task 2", "a");
    s += card2(34, 168, 182, 46, "same objects", "all shared", "a");
    [0, 1].forEach((i) => {
        const y = 58 + i * 82;
        s += card2(269, y, 182, 46, "interpreter " + (i + 1), "own GIL, own objects", "p");
        s += card2(504, y, 182, 46, "process " + (i + 1), "own GIL, own memory", "g");
    });
    s += mid(125, 244, "one memory space") + mid(360, 126, "data is sent", "a") + mid(360, 244, "one process") + mid(595, 126, "data is pickled", "a") + mid(595, 244, "several processes");
    return s;
}, "More isolation means more safety and more copying", "p"),

"t59-check-act": diagram("The Turn Can Pass Between Check and Act", 340, () => {
    let s = lanes([["thread A", "a"], ["spent", "g"], ["thread B", "b"]], [
        [0, 1, "check: reads 6.40", "a"],
        [2, 1, "check: reads 6.40", "b"],
        ["at", 0, "9.90 fits"],
        ["at", 2, "9.90 fits"],
        [0, 1, "add 3.50 → 9.90", "a"],
        [2, 1, "add 3.50 → 13.40", "r"],
    ], { x: 110, X: 610, y: 14, step: 34, w: 150 });
    s += note(360, 278, "limit 10.00 is broken", "r", "middle");
    return s;
}, "Each step is fine alone. Lock the check and the act together.", "r"),

"t59-choose-model": diagram("Start From Where the Time Goes", 330, () => {
    let s = card(250, 16, 220, 36, "where does time go?", "p");
    s += arr(300, 54, 182, 100, "a") + tag(222, 76, "waiting", "a");
    s += arr(420, 54, 538, 100, "a") + tag(498, 76, "computing", "a");
    s += card(70, 104, 220, 36, "how many waits at once?", "b") + card(430, 104, 220, 36, "who does the work?", "b");
    s += arr(130, 142, 95, 196) + tag(92, 168, "tens") + arr(230, 142, 265, 196) + tag(272, 168, "thousands");
    s += arr(490, 142, 455, 196) + tag(442, 168, "Python code") + arr(590, 142, 625, 196) + tag(640, 168, "C code");
    s += card2(16, 200, 158, 52, "thread pool", "blocking calls", "g") + card2(186, 200, 158, 52, "asyncio", "async libraries", "g");
    s += card2(376, 200, 158, 52, "process pool", "or interpreters", "g") + card2(546, 200, 158, 52, "try threads", "if it frees GIL", "g");
    s += mid(360, 274, "nothing slow? stay sequential", "w");
    return s;
}, "Measure first. Pick by the bottleneck, then check that it helped.", "g"),
    });

    /* Topic 60: Threads, Locks and Queues */
    Object.assign(DIAGRAMS, {
"t60-lifecycle": diagram("A Thread Runs Only Between start() and the End of run()", 236, () => {
    let s = card2(16, 58, 130, 46, "Thread(...)", "not started", "s");
    s += arr(150, 81, 208, 81, "a") + mid(179, 72, "start()", "a");
    s += card2(212, 58, 130, 46, "running", "is_alive() True", "a");
    s += arr(346, 81, 440, 81, "a") + mid(393, 72, "run() ends", "a");
    s += card2(444, 58, 130, 46, "finished", "is_alive() False", "g");
    s += note(16, 30, "main thread: rate-6 = Thread(target=convert, ...)", "w");
    s += card(212, 130, 130, 32, "join() blocks", "b") + arr(277, 126, 277, 108, "s", "5 4");
    s += card(444, 130, 130, 32, "join() returns", "g") + arr(509, 108, 509, 126, "g");
    s += note(590, 76, "start() again", "r") + note(590, 92, "RuntimeError", "r");
    return s;
}, "A thread object is used once: start it once, join it as often as you like", "a"),
"t60-lost-update": diagram("Two Writers Read the Same Old Total and One Addition Vanishes", 300, () => {
    return lanes([["thread A", "b"], ["total", "p"], ["thread B", "a"]], [
        [1, 0, "reads 320", "b"],
        [1, 2, "reads 320", "a"],
        [0, 1, "writes 320 + 320", "b"],
        ["at", 1, "total = 640", "p"],
        [2, 1, "writes 320 + 350", "a"],
        ["at", 1, "total = 670, not 990", "r"],
    ], { x: 130, X: 590, y: 12, step: 30, w: 130 });
}, "Read, add, write is three steps: another thread can run between them", "r"),
"t60-deadlock": diagram("Opposite Lock Order Makes a Waiting Circle", 288, () => {
    let s = panel(14, 12, 338, 216, "A and B lock in opposite order", "r");
    s += card2(40, 92, 120, 42, "thread A", "holds dining", "b") + card2(206, 92, 120, 42, "thread B", "holds groceries", "a");
    s += curve("M120 138 Q183 178 246 138", "r") + mid(183, 178, "A wants groceries", "r");
    s += curve("M246 88 Q183 64 124 88", "r") + mid(183, 66, "B wants dining", "r");
    s += mid(183, 212, "a circle: nobody moves", "r");
    s += panel(368, 12, 338, 216, "Both lock dining first", "g");
    s += card2(392, 92, 130, 42, "thread A", "holds dining", "b") + card2(566, 92, 120, 42, "thread B", "holds nothing", "s");
    s += card(392, 174, 130, 32, "groceries: free", "g") + arr(457, 138, 457, 170, "g") + note(466, 158, "A takes it", "g");
    s += arr(562, 113, 527, 113, "s", "5 4") + mid(605, 158, "B waits for dining", "w");
    s += mid(537, 222, "no circle: A finishes, then B", "g");
    return s;
}, "Give the locks one fixed order and every thread follows it", "g"),
"t60-condition": diagram("wait() Gives the Lock Back While It Sleeps", 306, () => {
    return lanes([["reader", "b"], ["condition lock", "p"], ["writer", "a"]], [
        [0, 1, "takes the lock", "b"],
        [0, 1, "wait_for: releases, sleeps", "b"],
        [2, 1, "takes the lock", "a"],
        ["at", 2, "rates changed", "a"],
        [2, 0, "notify_all()", "a", "5 4"],
        [2, 1, "releases the lock", "a"],
        [0, 1, "takes it again, tests", "g"],
    ], { x: 110, X: 610, y: 12, step: 27, w: 140 });
}, "A woken thread runs only after it has the lock again, then it re-checks", "b"),
"t60-queue": diagram("A Bounded Queue Makes the Fast Side Wait", 262, () => {
    let s = card2(16, 84, 120, 46, "producer", "put(amount)", "b");
    s += arr(140, 107, 214, 107, "a") + mid(177, 98, "put", "a");
    s += panel(218, 54, 214, 110, "Queue(maxsize=2)", "p");
    s += cells(["4250", "320"], 253, 100, 72, { k: "a" });
    s += mid(325, 150, "full: put() blocks", "r");
    s += arr(436, 100, 514, 66, "g") + arr(436, 116, 514, 150, "g") + mid(468, 68, "get", "g");
    s += card2(518, 44, 180, 44, "consumer 1", "handle, task_done()", "g");
    s += card2(518, 128, 180, 44, "consumer 2", "handle, task_done()", "g");
    s += note(16, 30, "five amounts in cents, each taken by one consumer only", "w");
    s += note(16, 192, "shutdown(): no new items; queued ones are still handed out") + note(16, 208, "join(): returns when every item put has had its task_done()");
    return s;
}, "maxsize limits memory: a fast producer pauses until a slot is free", "a"),
    });

    /* Topic 61: concurrent.futures: Thread and Process Pools */
    Object.assign(DIAGRAMS, {
"t61-future-states": diagram("A Future Ends in One of Three Ways", 270, () => {
    let s = card2(24, 92, 130, 46, "pending", "in the queue", "s");
    s += card2(284, 92, 130, 46, "running", "a worker has it", "a");
    s += card2(544, 36, 152, 46, "value", "result() returns it", "g");
    s += card2(544, 150, 152, 46, "exception", "result() raises it", "r");
    s += card2(284, 170, 130, 46, "cancelled", "CancelledError", "p");
    s += arr(156, 115, 280, 115, "a") + mid(219, 105, "worker free", "a");
    s += arr(416, 104, 540, 62, "g") + tag(478, 74, "returns", "g");
    s += arr(416, 126, 540, 170, "r") + tag(478, 154, "raises", "r");
    s += curve("M89 142 Q120 193 280 193", "p") + mid(178, 214, "cancel() returns True", "p");
    s += mid(349, 70, "cancel() returns False", "r");
    return s;
}, "Only a pending call can be cancelled. A finished future never changes.", "b"),

"t61-map-order": diagram("map Keeps Input Order, as_completed Keeps Finish Order", 270, () => {
    let s = note(24, 26, "3 workers; the calls finish as GBP, then INR, then USD", "w", "start", 11.5);
    const row = (y, label, list, k) => {
        let out = note(24, y + 21, label, k, "start", 11.5);
        list.forEach((v, i) => { out += card(200 + i * 122, y, 96, 32, v, k); if (i < 2) out += arr(298 + i * 122, y + 16, 318 + i * 122, y + 16, "s"); });
        return out;
    };
    s += row(46, "input order", ["USD", "GBP", "INR"], "b");
    s += row(102, "map yields", ["USD", "GBP", "INR"], "a");
    s += row(158, "as_completed", ["GBP", "INR", "USD"], "g");
    s += note(570, 123, "waits for USD", "a");
    s += note(570, 179, "no waiting", "g");
    return s;
}, "map: simple and ordered. as_completed: each result as soon as it exists.", "g"),

"t61-self-deadlock": diagram("A Worker Must Not Wait on Its Own Pool", 260, () => {
    let s = panel(16, 14, 330, 176, "Pool of 1 worker", "b");
    s += card2(40, 66, 282, 46, "worker runs report()", "waits for inner.result()", "a");
    s += note(40, 160, "no second worker to start", "r");
    s += panel(430, 14, 274, 176, "Queue", "s");
    s += card2(454, 66, 226, 46, "load()", "waits for a free worker", "s");
    s += arr(326, 78, 450, 78, "r") + mid(388, 68, "needs", "r");
    s += arr(450, 102, 326, 102, "r") + mid(388, 122, "needs", "r");
    return s;
}, "Each waits for the other, so neither moves. Wait from outside the pool.", "r"),

"t61-process-boundary": diagram("Arguments and Results Cross as Copies", 276, () => {
    let s = panel(14, 12, 216, 200, "Parent process", "b");
    s += panel(490, 12, 216, 200, "Worker process", "p");
    s += card2(30, 60, 184, 44, "bill", "[1200], unchanged", "b");
    s += card2(506, 60, 184, 44, "cents (a copy)", "[1200, 100]", "p");
    s += card2(30, 148, 184, 44, "result()", "[1200, 100], new list", "g");
    s += card2(506, 148, 184, 44, "return value", "[1200, 100]", "p");
    s += arr(218, 82, 502, 82, "a") + tag(360, 70, "pickle → bytes → rebuild", "a");
    s += arr(502, 170, 218, 170, "g") + tag(360, 158, "pickle → bytes → rebuild", "g");
    s += arr(598, 108, 598, 144, "p") + note(606, 130, "add_fee", "p");
    return s;
}, "Changes in a worker stay there. Only the return value comes back.", "a"),

"t61-chunksize": diagram("Small Tasks Drown in Messages", 264, () => {
    let s = panel(14, 12, 340, 184, "chunksize=1", "r");
    for (let i = 0; i < 4; i++) s += card(34, 56 + i * 26, 70, 20, i < 3 ? "1 call" : "...", "r", 10.6);
    s += arr(112, 92, 196, 92, "r") + mid(154, 82, "send", "r");
    s += card2(200, 70, 136, 44, "worker", "tiny job each", "s");
    s += note(34, 180, "4000 calls → 4000 messages", "r");
    s += panel(366, 12, 340, 184, "chunksize=100", "g");
    s += card2(386, 70, 90, 44, "chunk", "100 calls", "g");
    s += arr(480, 92, 550, 92, "g") + mid(515, 82, "send", "g");
    s += card2(554, 70, 134, 44, "worker", "100 jobs each", "s");
    s += note(386, 180, "4000 calls → 40 messages", "g");
    return s;
}, "Each message costs time: give a process pool big chunks of small calls.", "a"),
    });

    /* Topic 62: multiprocessing */
    Object.assign(DIAGRAMS, {
"t62-start-methods": diagram("Three Ways to Make a Child", 318, () => {
    let s = card2(220, 34, 280, 46, "parent: rate = 90 at import", "later, while running: rate = 95", "a");
    const col = (x, title, k, how, sees, seeK) => {
        let t = panel(x, 112, 220, 146, title, k);
        t += mid(x + 110, 156, how[0]) + mid(x + 110, 172, how[1]);
        t += card(x + 30, 192, 160, 30, sees, seeK);
        t += mid(x + 110, 244, seeK === "a" ? "copy of the live parent" : "built by importing");
        return t;
    };
    s += arr(270, 82, 130, 108, "a") + arr(360, 82, 360, 108, "s") + arr(450, 82, 590, 108, "s");
    s += col(14, "fork", "a", ["duplicates the", "running parent"], "child: rate = 95", "a");
    s += col(250, "spawn", "b", ["new interpreter", "imports your file"], "child: rate = 90", "b");
    s += col(486, "forkserver", "g", ["forked from a helper", "that imported your file"], "child: rate = 90", "g");
    return s;
}, "Only fork hands over what the parent changed at run time", "a"),

"t62-main-guard": diagram("The Guard Stops Children Starting Children", 296, () => {
    let s = panel(14, 12, 336, 226, "NO GUARD", "r") + panel(370, 12, 336, 226, "WITH THE GUARD", "g");
    s += card(80, 56, 204, 30, "parent: p.start()", "b") + arr(182, 90, 182, 108, "r");
    s += card2(80, 112, 204, 42, "child imports main.py", "reaches p.start() again", "r") + arr(182, 158, 182, 178, "r");
    s += card(80, 182, 204, 32, "RuntimeError", "r");
    s += card(436, 56, 204, 30, "parent: p.start()", "b") + arr(538, 90, 538, 108, "g");
    s += card2(436, 112, 204, 42, "child imports main.py", "__name__ is __mp_main__", "g") + arr(538, 158, 538, 178, "g");
    s += card2(436, 182, 204, 42, "guarded block skipped", "runs only the target", "g");
    return s;
}, "Define functions at top level; start processes only under the guard", "g"),

"t62-pickle-boundary": diagram("An Object Crosses as Bytes and Arrives as a Copy", 250, () => {
    let s = panel(14, 12, 224, 180, "parent process", "b") + panel(482, 12, 224, 180, "worker process", "p");
    s += card(31, 60, 190, 34, "[320, 320, 350]", "b") + card(499, 60, 190, 34, "[320, 320, 350]", "p");
    s += mid(126, 112, "the original") + mid(594, 112, "a new, equal list");
    s += card(300, 60, 120, 34, "bytes", "a") + arr(225, 77, 296, 77, "a") + arr(424, 77, 495, 77, "a");
    s += mid(269, 66, "pickle", "a") + mid(451, 66, "unpickle", "a");
    s += card2(31, 132, 190, 44, "def convert", "sent as module + name", "b") + card2(499, 132, 190, 44, "def convert", "found by import", "p");
    s += arr(225, 154, 495, 154, "s") + tag(360, 154, "__main__.convert");
    return s;
}, "Data is copied; functions travel by name, so the child must import them", "a"),

"t62-feeder": diagram("put() Returns Before the Data Has Left", 224, () => {
    let s = panel(14, 12, 420, 148, "child process", "b") + panel(560, 12, 146, 148, "parent", "p");
    s += card(32, 76, 100, 34, "q.put(text)", "b") + card(176, 76, 80, 34, "buffer", "s") + card(300, 76, 120, 34, "feeder thread", "a");
    s += arr(136, 93, 172, 93, "a") + arr(260, 93, 296, 93, "a");
    s += card(458, 76, 80, 34, "pipe", "a") + arr(424, 93, 454, 93, "a") + arr(542, 93, 578, 93, "a");
    s += card(582, 76, 104, 34, "q.get()", "p");
    s += mid(82, 134, "returns at once") + mid(316, 134, "writes in the background") + mid(633, 134, "drains the pipe");
    return s;
}, "The child cannot exit until the buffer is flushed: read before you join", "a"),

"t62-share-options": diagram("Where the Data Lives Decides the Cost", 292, () => {
    let s = panel(14, 12, 220, 224, "send it: a copy each", "b") + panel(250, 12, 220, 224, "shared memory", "g") + panel(486, 12, 220, 224, "manager server", "a");
    s += card(64, 56, 120, 30, "parent [320]", "b");
    s += arr(96, 90, 70, 140, "b") + arr(152, 90, 178, 140, "b");
    s += card(28, 144, 90, 30, "copy [320]", "b") + card(130, 144, 90, 30, "copy [320]", "b");
    s += mid(124, 202, "changes stay local") + mid(124, 218, "cost: pickle per send");
    s += card(300, 56, 120, 30, "block: 320", "g");
    s += card(264, 144, 90, 30, "worker 1", "b") + card(366, 144, 90, 30, "worker 2", "b");
    s += arr(309, 140, 340, 90, "g") + arr(411, 140, 380, 90, "g");
    s += mid(360, 202, "both see one value") + mid(360, 218, "raw numbers and bytes");
    s += card(536, 56, 120, 30, "dict in server", "a");
    s += card(500, 144, 90, 30, "proxy 1", "b") + card(602, 144, 90, 30, "proxy 2", "b");
    s += arr(545, 140, 576, 90, "a") + arr(647, 140, 616, 90, "a");
    s += mid(596, 202, "any Python object") + mid(596, 218, "a message per access", "r");
    return s;
}, "Copy by default; share memory for big numbers; a manager for small shared state", "g"),

"t62-chunks": diagram("Bigger Chunks Mean Fewer Messages", 208, () => {
    let s = note(16, 28, "1000 items, 4 workers: messages sent to the workers", "w", "start", 11.5);
    s += bars([["imap, chunk 1", 1000, "r", "1000 messages"], ["map, chunk 63", 16, "g", "16 messages"], ["chunk 100", 10, "g", "10 messages"]], 20, 48, 680, { endW: 120 });
    return s;
}, "Each message costs a pickle and a wake-up: set chunksize for tiny tasks", "a"),

"t62-log-queue": diagram("Many Processes, One Log Writer", 246, () => {
    let s = card2(20, 24, 180, 44, "worker 1", "QueueHandler", "b") + card2(20, 88, 180, 44, "worker 2", "QueueHandler", "b") + card2(20, 152, 180, 40, "worker 3", "QueueHandler", "b");
    s += card(276, 90, 110, 40, "queue", "a");
    s += arr(204, 46, 272, 98, "a") + arr(204, 110, 272, 110, "a") + arr(204, 172, 272, 122, "a");
    s += card2(440, 88, 130, 44, "QueueListener", "in the parent", "g") + arr(390, 110, 436, 110, "a");
    s += card(608, 90, 98, 40, "log file", "g") + arr(574, 110, 604, 110, "g");
    return s;
}, "Only one process touches the file, so lines cannot mix", "g"),
    });

    /* Topic 63: asyncio: Coroutines, Tasks and the Event Loop */
    Object.assign(DIAGRAMS, {
"t63-call-vs-run": diagram("Calling Builds an Object, Driving It Runs the Body", 250, () => {
    let s = card2(20, 30, 150, 46, "rate(\"USD\")", "a call", "b") + arr(174, 53, 266, 53, "a") + mid(220, 45, "builds", "a");
    s += card2(270, 30, 180, 46, "coroutine object", "body not started", "s") + arr(454, 53, 546, 53, "a") + mid(500, 45, "await", "a");
    s += card2(550, 30, 150, 46, "body runs", "looking up USD", "a");
    s += arr(625, 80, 625, 122, "g") + card2(550, 126, 150, 46, "value", "\"0.90\"", "g");
    s += arr(360, 80, 360, 122, "r", "5 4") + mid(402, 104, "never", "r") + card2(270, 126, 180, 46, "RuntimeWarning", "was never awaited", "r");
    s += note(20, 126, "Also drives it:") + note(20, 144, "create_task(coro)") + note(20, 162, "asyncio.run(coro)");
    return s;
}, "async def changes what a call does: you get a paused job, not a result", "a"),

"t63-loop-cycle": diagram("A Waiting Task Is Off the Thread", 304, () => {
    let s = panel(16, 14, 180, 190, "Ready queue", "b") + card(34, 62, 144, 32, "task GBP", "b") + card(34, 102, 144, 32, "task AUDIT", "b") + note(34, 160, "first in, first run");
    s += panel(270, 14, 180, 190, "The one thread", "a") + card2(288, 70, 144, 48, "task USD", "running", "a") + note(288, 160, "until await or end");
    s += panel(524, 14, 180, 190, "Waiting", "p") + card2(542, 62, 144, 44, "timer", "sleep(2)", "p") + card2(542, 114, 144, 44, "socket", "reply due", "p");
    s += arr(200, 94, 266, 94, "a") + mid(233, 86, "take", "a");
    s += arr(454, 94, 520, 94, "p") + mid(487, 86, "await", "p");
    s += curve("M614 208 C614 236 106 236 106 208", "g") + tag(360, 232, "result arrives: back in line", "g");
    return s;
}, "The loop never interrupts a task: the task gives up the thread at await", "a"),

"t63-sequential-concurrent": diagram("Tasks Overlap Their Waits", 300, () => {
    const x = (t) => 96 + t * 96;
    const bar = (y, a, b, label, k) => card(x(a), y, (b - a) * 96 - 4, 24, label, k);
    let s = note(20, 24, "await one by one", "w");
    s += note(20, 52, "one task") + bar(36, 0, 3, "USD 3 s", "s") + bar(36, 3, 5, "GBP 2 s", "s") + bar(36, 5, 6, "INR 1 s", "s");
    s += note(20, 92, "one task per lookup", "w");
    s += note(20, 118, "USD") + bar(102, 0, 3, "waits 3 s", "g");
    s += note(20, 148, "GBP") + bar(132, 0, 2, "waits 2 s", "g");
    s += note(20, 178, "INR") + bar(162, 0, 1, "1 s", "g");
    s += seg(x(0), 204, x(6), 204, "s");
    for (let t = 0; t <= 6; t++) s += seg(x(t), 200, x(t), 208, "s") + mid(x(t), 224, t + " s");
    s += seg(x(3), 96, x(3), 196, "a", "4 4") + note(x(3) + 8, 134, "done at 3 s", "a") + note(x(6) - 4, 24, "done at 6 s", "r", "end");
    return s;
}, "Sequential time is the sum of the waits; concurrent time is about the longest one", "g"),

"t63-group-vs-gather": diagram("One Failure: gather Leaves Siblings Running", 272, () => {
    const side = (x, title, k, fate, fk, end1, end2) => {
        let s = panel(x, 12, 338, 200, title, k);
        s += card2(x + 16, 56, 92, 46, "CHF", "raises", "r");
        s += card2(x + 122, 56, 96, 46, "USD", fate, fk);
        s += card2(x + 232, 56, 90, 46, "GBP", fate, fk);
        s += arr(x + 62, 106, x + 62, 136, "r");
        s += card(x + 16, 140, 306, 28, end1, k) + note(x + 16, 192, end2);
        return s;
    };
    return side(16, "gather()", "b", "runs on", "a", "the error reaches the caller", "other results are thrown away")
        + side(366, "TaskGroup", "g", "cancelled", "s", "ExceptionGroup after all stopped", "nothing is left running");
}, "A group owns its tasks: none of them outlives the async with block", "g"),

"t63-blocking-thread": diagram("A Blocking Call Freezes Every Task", 286, () => {
    let s = panel(16, 12, 688, 92, "time.sleep(1) inside a coroutine", "r");
    s += note(32, 76, "loop thread") + card(124, 60, 400, 26, "main: time.sleep, 1 s", "r") + card(532, 60, 156, 26, "heartbeat, late", "s");
    s += panel(16, 116, 688, 112, "await to_thread(time.sleep, 1)", "g");
    s += note(32, 180, "loop thread") + card(124, 164, 110, 26, "heartbeat", "g") + card(242, 164, 282, 26, "free for other tasks", "s") + card(532, 164, 156, 26, "main resumes", "g");
    s += note(32, 212, "worker") + card(124, 196, 400, 24, "time.sleep, 1 s", "p");
    return s;
}, "Only a pause lets others run: move blocking calls off the loop thread", "r"),

"t63-await-chain": diagram("A yield Passes Through Every await", 292, () => {
    let s = lanes([["task", "p"], ["outer()"], ["job()"], ["__await__", "a"]], [
        [0, 1, "send(None)", "s"],
        [1, 2, "await", "s"],
        [2, 3, "await", "s"],
        [3, 0, "yield: pause here", "a"],
        [0, 3, "later: send(result)", "g"],
        [3, 2, "return result", "g"],
    ], { x: 90, X: 630, y: 12, step: 32, w: 130 });
    return s;
}, "await delegates downward; only a yield at the bottom gives the thread back", "p"),
    });

    /* Topic 64: asyncio in Practice: Cancellation, Timeouts, Queues and Streams */
    Object.assign(DIAGRAMS, {
"t64-cancel-path": diagram("Cancel Is a Request, Delivered at an await", 250, () => {
    let s = lanes([["main", "p"], ["event loop"], ["import task", "a"]], [
        ["at", 2, "paused at await sleep(10)", "b"],
        [0, 1, "task.cancel()", "a"],
        [1, 2, "raise CancelledError", "r"],
        ["at", 2, "finally: close file", "a"],
        [2, 0, "await task raises", "r"],
    ], { x: 110, X: 610, y: 10, step: 29, w: 140 });
    return s;
}, "Nothing stops at the call to cancel(): the task runs its own cleanup first", "a"),

"t64-timeout-translate": diagram("A Timeout Is a Cancel That Gets Renamed", 232, () => {
    let s = panel(14, 12, 440, 164, "async with asyncio.timeout(0.05):", "b");
    s += card2(34, 70, 150, 46, "timer fires", "task.cancel()", "a");
    s += card2(264, 70, 170, 46, "await sleep(5)", "CancelledError", "r");
    s += arr(188, 93, 260, 93, "a");
    s += note(34, 146, "inside the block you see CancelledError", "w");
    s += card2(536, 70, 168, 46, "except TimeoutError", "outside the block", "g");
    s += arr(438, 93, 532, 93, "g") + mid(495, 84, "renamed", "g");
    return s;
}, "Catch TimeoutError outside the block, and never swallow CancelledError inside", "g"),

"t64-queue-pool": diagram("A Small Queue Slows the Producer Down", 232, () => {
    let s = card2(20, 66, 132, 50, "producer", "await put()", "a");
    s += panel(228, 30, 232, 116, "Queue(maxsize=2)", "b");
    s += cells(["3.20", "18.00"], 254, 78, 90, { k: "b" });
    s += mid(344, 134, "full: put(64.90) waits", "a");
    s += card2(560, 40, 140, 46, "worker 1", "950.00", "g");
    s += card2(560, 114, 140, 46, "worker 2", "42.50", "g");
    s += arr(156, 91, 224, 91, "a");
    s += arr(464, 80, 556, 63, "g") + arr(464, 108, 556, 134, "g");
    s += mid(510, 56, "get()", "g");
    return s;
}, "Workers set the concurrency, maxsize sets the memory the backlog can use", "b"),

"t64-drain": diagram("drain() Makes a Fast Writer Wait", 250, () => {
    let s = card2(20, 76, 130, 50, "writer.write", "never waits", "a");
    s += panel(216, 14, 250, 176, "write buffer", "b");
    s += box(236, 58, 210, 118, "b");
    s += seg(236, 86, 446, 86, "r", "5 4") + mid(341, 78, "high mark: drain() pauses", "r");
    s += seg(236, 144, 446, 144, "g", "5 4") + mid(341, 160, "low mark: it resumes", "g");
    s += mid(341, 119, "bytes not yet sent", "w");
    s += card2(560, 76, 140, 50, "slow reader", "takes bytes", "g");
    s += arr(154, 101, 232, 101, "a") + arr(450, 101, 556, 101, "g");
    s += mid(506, 92, "network", "g");
    return s;
}, "Without await drain() the buffer grows in memory as fast as you write", "r"),

"t64-thread-bridges": diagram("Cross the Thread Border Only Through These", 250, () => {
    let s = panel(14, 12, 210, 180, "event loop thread", "b") + panel(496, 12, 210, 180, "other thread", "p");
    s += card(34, 62, 170, 32, "await the result", "b") + card(516, 62, 170, 32, "blocking call", "p");
    s += card(34, 110, 170, 32, "runs a coroutine", "b") + card(516, 110, 170, 32, "has a coroutine", "p");
    s += card(34, 150, 170, 32, "runs a function", "b") + card(516, 150, 170, 32, "has a function", "p");
    s += arr(208, 78, 512, 78, "a") + tag(360, 74, "to_thread", "a");
    s += arr(512, 126, 208, 126, "g") + tag(360, 122, "run_coroutine_threadsafe", "g");
    s += arr(512, 166, 208, 166, "g") + tag(360, 162, "call_soon_threadsafe", "g");
    return s;
}, "asyncio objects are not thread-safe: never touch them from outside directly", "p"),
    });

    /* Topic 65: Free Threading and Subinterpreters */
    Object.assign(DIAGRAMS, {
"t65-biased-refcount": diagram("The Owner Counts Cheaply, Others Pay More", 300, () => {
    let s = card2(26, 26, 190, 46, "thread 1", "created the list", "a");
    s += card2(26, 176, 190, 46, "thread 2", "borrows the list", "p");
    s += panel(404, 14, 300, 224, "one list object", "b");
    s += card2(426, 62, 256, 46, "owner", "ob_tid = thread 1", "s");
    s += card2(426, 118, 256, 46, "local count", "ob_ref_local", "a");
    s += card2(426, 174, 256, 46, "shared count", "ob_ref_shared", "p");
    s += arr(220, 52, 420, 136, "a") + tag(312, 80, "plain add: cheap", "a");
    s += arr(220, 199, 420, 199, "p") + tag(318, 188, "atomic add: costs more", "p");
    return s;
}, "Most objects are touched by one thread, so the cheap path is the usual one", "a"),

"t65-lost-update": diagram("Two Safe Steps Make One Unsafe Update", 290, () => {
    let s = lanes([["thread A", "a"], ["total", "b"], ["thread B", "p"]], [
        [1, 0, "read 0.00", "a"],
        [1, 2, "read 0.00", "p"],
        [0, 1, "write 0.00 + 3.20", "a"],
        [2, 1, "write 0.00 + 3.20", "p"],
        ["at", 1, "ends at 3.20, not 6.40", "r"],
    ], { x: 110, X: 610, y: 14, step: 34 });
    return s;
}, "Hold one lock from the read to the write", "r"),

"t65-gil-returns": diagram("One Undeclared Extension Brings the GIL Back", 280, () => {
    let s = card2(22, 90, 170, 50, "import oldext", "free-threaded build", "b");
    s += card2(262, 90, 190, 50, "declares support?", "Py_mod_gil", "p");
    s += card2(530, 30, 170, 50, "GIL stays off", "threads in parallel", "g");
    s += card2(530, 154, 170, 50, "GIL turned on", "plus a warning", "r");
    s += arr(196, 115, 258, 115, "a");
    s += arr(456, 100, 526, 58, "g") + tag(482, 66, "yes", "g");
    s += arr(456, 130, 526, 176, "r") + tag(482, 166, "no", "r");
    s += mid(360, 212, "the switch affects every thread of the process", "r");
    return s;
}, "Check sys._is_gil_enabled() after the imports, not before", "r"),

"t65-boundary": diagram("Lists Cross as Copies, a memoryview Shares Bytes", 300, () => {
    let s = panel(14, 12, 252, 232, "main interpreter", "b");
    s += panel(454, 12, 252, 232, "worker interpreter", "p");
    s += card2(34, 68, 212, 48, "rows", "[3.2, 3.2]", "b");
    s += card2(474, 68, 212, 48, "its own list", "[3.2, 3.2]", "p");
    s += arr(250, 92, 470, 92, "a") + tag(360, 82, "copy (pickle)", "a");
    s += card2(34, 164, 212, 48, "bytearray", "one buffer: abc", "g");
    s += card2(474, 164, 212, 48, "memoryview", "no bytes of its own", "s");
    s += arr(470, 188, 250, 188, "g", "5 4") + tag(360, 178, "same memory", "g");
    return s;
}, "Copies cannot race; shared bytes can, and nothing locks them for you", "b"),

"t65-choose": diagram("Pick the Model From the Job", 330, () => {
    let s = card(270, 14, 180, 36, "why is it slow?", "p");
    s += card2(40, 92, 210, 46, "it waits", "network, disk", "b");
    s += card2(420, 92, 210, 46, "it computes", "one core is full", "a");
    s += arr(300, 54, 160, 88, "b") + arr(420, 54, 520, 88, "a");
    s += card2(40, 196, 210, 46, "threads or asyncio", "any build", "g");
    s += arr(145, 142, 145, 192, "b");
    s += card2(290, 196, 196, 46, "free threads", "python3.15t", "g");
    s += card2(506, 196, 196, 46, "interpreters", "or processes", "g");
    s += arr(478, 142, 400, 192, "a") + tag(412, 160, "big shared data", "a");
    s += arr(572, 142, 602, 192, "a") + tag(636, 166, "separate parts", "a");
    s += mid(388, 264, "check extensions", "w") + mid(604, 264, "data is copied", "w");
    return s;
}, "Measure first: many programs need no parallel work at all", "g"),
    });

    /* Topic 66: Testing with unittest, doctest and mock */
    Object.assign(DIAGRAMS, {
"t66-lifecycle": diagram("Cleanups Still Run When setUp Fails", 250, () => {
    let s = note(20, 30, "setUp succeeds", "g");
    s += card2(20, 40, 120, 44, "setUp", "prepare", "b") + arr(140, 62, 176, 62, "a");
    s += card2(180, 40, 150, 44, "test_total", "pass or fail", "p") + arr(330, 62, 366, 62, "a");
    s += card2(370, 40, 120, 44, "tearDown", "tidy up", "b") + arr(490, 62, 526, 62, "a");
    s += card2(530, 40, 170, 44, "cleanups", "newest first", "g");
    s += note(20, 124, "setUp raises", "r");
    s += card2(20, 134, 120, 44, "setUp", "raises", "r");
    s += card2(180, 134, 150, 44, "test_total", "not run", "s");
    s += card2(370, 134, 120, 44, "tearDown", "not run", "s");
    s += card2(530, 134, 170, 44, "cleanups", "still run", "g");
    s += seg(80, 178, 80, 192, "r") + seg(80, 192, 615, 192, "r") + arr(615, 192, 615, 182, "r");
    return s;
}, "Register the undo step with addCleanup right after the step it undoes", "g"),

"t66-discovery": diagram("Discovery Keeps Only What Matches All Four Rules", 292, () => {
    let s = panel(14, 10, 226, 224, "1. and 2. files", "b");
    s += pill(28, 54, 198, 28, "tests/test_a.py", "g") + pill(28, 90, 198, 28, "tests/check_c.py", "r");
    s += pill(28, 126, 198, 28, "tests/test-e.py", "r") + pill(28, 162, 198, 28, "loose/test_d.py", "r");
    s += note(28, 212, "loose/ has no __init__.py");
    s += arr(242, 68, 256, 68, "g");
    s += panel(260, 10, 210, 224, "3. classes", "p");
    s += pill(274, 54, 182, 28, "class T(TestCase)", "g") + pill(274, 90, 182, 28, "class Helper", "r");
    s += note(274, 144, "Helper does not") + note(274, 160, "inherit TestCase");
    s += arr(458, 68, 486, 68, "g");
    s += panel(490, 10, 216, 224, "4. methods", "g");
    s += pill(504, 54, 188, 28, "test_coffees", "g") + pill(504, 90, 188, 28, "check_total", "r") + pill(504, 126, 188, 28, "setUp", "s");
    s += note(504, 178, "setUp is a fixture,") + note(504, 194, "not a test");
    return s;
}, "Green is collected, red is passed over without a message", "b"),

"t66-where-patched": diagram("Patch the Name That the Code Reads", 300, () => {
    let s = panel(14, 10, 340, 232, 'patch("rates.fetch_rate")', "r");
    s += card(30, 60, 132, 30, "rates.fetch_rate", "s", 10.6) + card(30, 160, 132, 30, "report.fetch_rate", "a", 10.6);
    s += card(232, 60, 106, 30, "mock", "p") + card(232, 160, 106, 30, "real function", "r", 10.6);
    s += arr(162, 75, 228, 75, "a") + arr(162, 175, 228, 175, "r");
    s += note(30, 124, "report reads its own name") + note(30, 222, "result: ConnectionError", "r");
    s += panel(366, 10, 340, 232, 'patch("report.fetch_rate")', "g");
    s += card(382, 60, 132, 30, "rates.fetch_rate", "s", 10.6) + card(382, 160, 132, 30, "report.fetch_rate", "a", 10.6);
    s += card(584, 60, 106, 30, "real function", "s", 10.6) + card(584, 160, 106, 30, "mock", "g");
    s += arr(514, 75, 580, 75, "s") + arr(514, 175, 580, 175, "g");
    s += note(382, 124, "report reads its own name") + note(382, 222, "result: 10.80 EUR", "g");
    return s;
}, "from rates import fetch_rate makes a second name: patch that one", "a"),

"t66-spec-levels": diagram("Each Level of spec Catches One More Mistake", 236, () => {
    let s = note(20, 34, "double") + mid(330, 34, "client.fetsh('USD')", "w") + mid(575, 34, "client.fetch('USD', 5, 'x')", "w");
    const row = (y, name, a, ak, b, bk) => card(20, y, 180, 34, name, "b") + pill(250, y + 3, 160, 28, a, ak) + pill(495, y + 3, 160, 28, b, bk);
    s += row(48, "Mock()", "accepted", "r", "accepted", "r");
    s += row(92, "Mock(spec=C)", "AttributeError", "g", "accepted", "r");
    s += row(136, "create_autospec(C)", "AttributeError", "g", "TypeError", "g");
    return s;
}, "Only autospec checks the arguments against the real signature", "g"),

"t66-doctest-text": diagram("doctest Compares Text, Not Values", 226, () => {
    let s = card2(20, 40, 160, 46, ">>> 100 * 0.011", "the example", "b") + arr(180, 63, 226, 63, "a");
    s += card2(230, 40, 170, 46, "a float object", "run by Python", "p") + arr(400, 63, 446, 63, "a") + mid(423, 30, "repr", "a");
    s += card2(450, 40, 250, 46, "1.0999999999999999", "printed text: got", "r");
    s += card2(450, 116, 250, 46, "1.1", "written text: expected", "b");
    s += seg(575, 90, 575, 112, "r", "4 4") + note(588, 105, "not equal", "r");
    s += note(20, 134, "No tolerance for numbers:") + note(20, 152, "every character must match.", "w");
    return s;
}, "Write round(x, 2) in the example, or return a Decimal", "a"),
    });

    /* Topic 67: Testing with pytest */
    Object.assign(DIAGRAMS, {
"t67-discovery": diagram("pytest Collects Tests by Name Alone", 270, () => {
    let s = panel(14, 12, 222, 196, "Files", "b");
    s += card2(28, 54, 194, 44, "test_report.py", "matches test_*.py", "g");
    s += card2(28, 104, 194, 44, "rates_test.py", "matches *_test.py", "g");
    s += card2(28, 154, 194, 44, "report_checks.py", "ignored", "s");
    s += panel(290, 12, 416, 196, "Inside test_report.py", "p");
    s += card2(304, 54, 188, 44, "def test_total()", "collected", "g");
    s += card2(504, 54, 188, 44, "def check_total()", "ignored", "s");
    s += card2(304, 104, 188, 44, "class TestReport", "its test_ methods run", "g");
    s += card2(504, 104, 188, 44, "class Report", "ignored", "s");
    s += card2(304, 154, 188, 44, "class TestBroken", "has __init__: warned", "r");
    s += arr(240, 76, 286, 76, "g");
    return s;
}, "A misnamed test never runs: watch the collected count go up", "a"),

"t67-rewrite": diagram("Rewriting Keeps the Values an assert Would Lose", 268, () => {
    let s = card2(14, 24, 200, 46, "your file", "assert total(rows) == 990", "b");
    s += arr(218, 47, 256, 47, "a");
    s += card2(260, 24, 200, 46, "import hook", "rewrites the syntax tree", "p");
    s += arr(464, 47, 502, 47, "a");
    s += card2(506, 24, 200, 46, "bytecode", "keeps each value", "g");
    s += panel(14, 96, 336, 116, "Plain Python assert", "s");
    s += card(30, 140, 304, 30, "AssertionError", "s", 11.5);
    s += note(30, 194, "no values: you must print them yourself");
    s += panel(370, 96, 336, 116, "pytest", "g");
    s += card(386, 140, 304, 30, "assert 350 == 990", "g", 11.5);
    s += note(386, 194, "both sides, and where each came from", "g");
    return s;
}, "Only test files, conftest.py and plugins are rewritten", "a"),

"t67-scope": diagram("Scope Decides How Many Tests Share One Value", 280, () => {
    let s = panel(14, 12, 692, 100, "scope=\"function\" (default)", "g");
    s += card2(28, 52, 216, 46, "test_add", "list A: 320 320 350 400", "b");
    s += card2(252, 52, 216, 46, "test_total", "list B: 320 320 350", "g");
    s += card2(476, 52, 216, 46, "result", "sum is 990: passes", "g");
    s += panel(14, 122, 692, 100, "scope=\"module\"", "r");
    s += card2(28, 162, 216, 46, "test_add", "list M: appends 400", "a");
    s += card2(252, 162, 216, 46, "test_total", "same list M", "a");
    s += card2(476, 162, 216, 46, "result", "sum is 1390: fails", "r");
    return s;
}, "A wider scope saves setup time and lets one test change the next one's data", "a"),

"t67-exit": diagram("Only Exit Code 0 Means the Tests Ran and Passed", 280, () => {
    let s = card(14, 36, 190, 40, "read options, conftest", "b");
    s += arr(208, 56, 262, 56, "a");
    s += card(266, 36, 190, 40, "collect tests", "b");
    s += arr(460, 56, 514, 56, "a");
    s += card(518, 36, 190, 40, "run tests", "b");
    s += arr(109, 80, 109, 122, "r") + arr(361, 80, 361, 122, "r") + arr(613, 80, 613, 122, "g");
    s += card2(14, 126, 190, 46, "4: usage error", "bad option or conftest", "r");
    s += card2(266, 126, 190, 46, "2: import failed", "no test runs", "r");
    s += card2(266, 180, 190, 46, "5: nothing collected", "no tests there, or -k", "a");
    s += card2(518, 126, 190, 46, "1: a test failed", "fix the code", "r");
    s += card2(518, 180, 190, 46, "0: all passed", "the only success", "g");
    return s;
}, "In CI, treat every non-zero code as a failure, 5 included", "a"),

"t67-pyramid": diagram("Many Small Tests, Few Big Ones", 268, () => {
    let s = card2(250, 20, 220, 50, "end to end", "spendbook report, whole run", "r");
    s += card2(170, 80, 380, 50, "integration", "storage.py with a real SQLite file", "a");
    s += card2(60, 140, 600, 50, "unit", "parse_amount, to_eur, total: one function each", "g");
    s += note(14, 40, "slower", "r") + arr(30, 184, 30, 52, "s");
    s += note(706, 40, "few", "r", "end") + note(706, 208, "many", "g", "end");
    return s;
}, "The higher the test, the slower it is and the less it says about the fault", "a"),
    });

    /* Topic 68: Debugging and Introspection in Depth */
    Object.assign(DIAGRAMS, {
"t68-stack": diagram("A Stopped Program Is a Stack of Frames", 280, () => {
    let s = note(24, 24, "one thread, newest frame at the bottom");
    s += card2(24, 36, 300, 48, "<module>", "print(total([(10, 1.0), ...]))", "s");
    s += arr(174, 86, 174, 104, "s");
    s += card2(24, 108, 300, 48, "total()", "result = 0   amount = 10", "b");
    s += arr(174, 158, 174, 176, "s");
    s += card2(24, 180, 300, 48, "convert()   ← stopped here", "amount = 10   rate = 1.0", "a");
    s += note(380, 24, "who reads this stack");
    [["pdb", "walk it: w, u, d", "p"], ["traceback", "turn it into text", "b"], ["faulthandler", "print it when stuck", "r"], ["inspect", "hand it to your code", "g"]].forEach((r, i) => {
        s += card2(380, 36 + i * 49, 316, 42, r[0], r[1], r[2]);
    });
    return s;
}, "A name means something only inside one frame: check which frame you read", "a"),

"t68-pick-tool": diagram("The Symptom Chooses the Tool", 290, () => {
    let s = card(260, 14, 200, 34, "What do you see?", "p", 12);
    const cols = [["it raises", "post-mortem", "pdb.pm(), -c c", "a"], ["wrong value", "breakpoint", "b line, condition", "b"], ["never ends", "dump stacks", "asyncio ps", "g"], ["dies silently", "faulthandler", "-X faulthandler", "r"]];
    cols.forEach((c, i) => {
        const x = 20 + i * 175;
        s += arr(360, 50, x + 78, 112, "s");
        s += tag(x + 78, 132, c[0], c[3], 11);
        s += arr(x + 78, 142, x + 78, 160, c[3]);
        s += card2(x, 164, 156, 50, c[1], c[2], c[3]);
    });
    s += note(360, 236, "only on a server? log more, look without stopping", "", "middle", 11);
    return s;
}, "Do not step through a hang or a crash: dump the stacks", "g"),

"t68-step-commands": diagram("Four Ways to Leave One Line", 300, () => {
    let s = panel(14, 12, 340, 232, "the program", "s");
    const lines = ["def convert(amount, rate):", "    eur = amount * rate", "    return eur", "def total(rows):", "    result = 0", "    for amount, rate in rows:", "        result += convert(amount, rate)", "    return result"];
    lines.forEach((t, i) => {
        const y = 60 + i * 20 + (i > 2 ? 6 : 0);
        if (i === 6) s += box(24, y - 14, 316, 20, "a", 4);
        s += txt(30, y, t.replace(/ /g, "\u00a0"), C.text, 11, "start");
    });
    s += note(30, 232, "stopped on the amber line", "a");
    [["n  (next)", "next line of total: the for line", "b"], ["s  (step)", "goes inside convert", "p"], ["r  (return)", "stops when total returns", "g"], ["unt", "first line below: return result", "a"]].forEach((r, i) => {
        s += card2(378, 14 + i * 59, 328, 48, r[0], r[1], r[2]);
    });
    return s;
}, "n stays in this function, s goes in, r gets out, unt gets past a loop", "b"),

"t68-postmortem": diagram("Post-Mortem Walks a Failed Run", 310, () => {
    let s = panel(14, 12, 334, 218, "1 ValueError (you start here)", "r");
    s += card2(34, 56, 294, 46, "<module>", "print(convert(40.0, \"GBP\"))", "s");
    s += arr(181, 104, 181, 124, "s");
    s += card2(34, 128, 294, 46, "convert()  line 10", "currency = 'GBP'", "r");
    s += note(34, 200, "raise ... from err", "r", "start", 11);
    s += panel(372, 12, 334, 218, "0 KeyError (the cause)", "a");
    s += card2(392, 56, 294, 46, "convert()  line 8", "rate = rate_for(currency)", "s");
    s += arr(539, 104, 539, 124, "s");
    s += card2(392, 128, 294, 46, "rate_for()  line 4", "return RATES[currency]", "a");
    s += note(392, 200, "u and d move inside one traceback", "", "start", 11);
    s += tag(360, 248, "type: exceptions 0  to jump from 1 to 0", "g", 11);
    return s;
}, "The first exception of the chain is usually the real cause", "a"),

"t68-attach": diagram("Attaching Runs a File Inside the Target", 340, () => {
    return lanes([["pdb -p 29388", "p"], ["worker 29388", "b"]], [
        [0, 1, "request: run this script", "p"],
        ["at", 1, "finishes its instruction", "s"],
        ["at", 1, "safe point: runs it", "a"],
        [1, 0, "connects back", "g"],
        [0, 1, "p done", "p"],
        [1, 0, "16", "g"],
        [0, 1, "q: detach", "p"],
    ], { x: 150, X: 560, w: 170 });
}, "The target answers only when it reaches a safe point", "a"),

"t68-deadlock": diagram("A Stack Dump Shows the Cycle", 270, () => {
    let s = card2(40, 40, 190, 52, "thread adder", "line 9: with log", "b");
    s += card2(490, 40, 190, 52, "thread reporter", "line 15: with ledger", "p");
    s += card(40, 156, 190, 44, "lock ledger", "g", 12);
    s += card(490, 156, 190, 44, "lock log", "g", 12);
    s += arr(135, 96, 135, 152, "g") + note(146, 130, "holds", "g", "start", 11);
    s += arr(585, 96, 585, 152, "g") + note(574, 130, "holds", "g", "end", 11);
    s += arr(232, 80, 486, 164, "r") + tag(290, 82, "waits for", "r", 11);
    s += arr(488, 80, 234, 164, "r") + tag(430, 82, "waits for", "r", 11);
    return s;
}, "Follow holds and waits-for: if you come back to the start, it is a deadlock", "r"),

"t68-hooks": diagram("Monitoring Watches Only What You Ask For", 270, () => {
    let s = panel(14, 12, 334, 200, "sys.settrace", "a");
    ["main()", "total()", "convert()"].forEach((f, i) => {
        s += card(34, 56 + i * 48, 140, 34, f, "s");
        s += arr(178, 73 + i * 48, 236, 121, "a");
    });
    s += card(240, 104, 90, 34, "tool", "a");
    s += panel(372, 12, 334, 200, "sys.monitoring", "g");
    ["main()", "total()", "convert()"].forEach((f, i) => {
        s += card(392, 56 + i * 48, 140, 34, f, i === 1 ? "g" : "s");
    });
    s += card(598, 104, 90, 34, "tool", "g");
    s += arr(536, 121, 594, 121, "g") + note(566, 112, "LINE", "g", "middle");
    return s;
}, "settrace calls you everywhere; monitoring only for chosen code and events", "g"),
    });

    /* Topic 69: Profiling and Performance */
    Object.assign(DIAGRAMS, {
"t69-loop": diagram("Pick the Tool From the Question", 300, () => {
    let s = card(240, 12, 240, 34, "What do you need to know?", "p", 12);
    const col = [[16, "one expression", "which is faster?", "timeit", "b"], [192, "whole program", "where is the time?", "sampling", "a"], [368, "call counts", "how many times?", "tracing", "g"], [544, "memory", "who holds it?", "tracemalloc", "b"]];
    col.forEach(([x, q, sub, tool, k]) => {
        s += arr(360, 48, x + 80, 92, "s") + card2(x, 96, 160, 44, q, sub, k) + arr(x + 80, 142, x + 80, 172, k) + card(x + 10, 176, 140, 34, tool, k, 12);
    });
    s += note(360, 232, "then: change one thing, run the tests, measure the same way again", "w", "middle", 11);
    return s;
}, "A tool answers one question: choose the question first", "a"),
"t69-min-repeat": diagram("Read the Best Run, Not the Average", 268, () => {
    let s = note(20, 24, "five repeats of the same statement (made-up times)", "w", "start", 11);
    s += bars([["run 1", 21, "b", "21 ms"], ["run 2", 20, "g", "20 ms  ← min"], ["run 3", 22, "b", "22 ms"], ["run 4", 58, "r", "58 ms  disturbed"], ["run 5", 21, "b", "21 ms"]], 20, 38, 680, { labelW: 60, step: 30, h: 20, max: 60, endW: 160 });
    s += note(20, 204, "mean = 28.4 ms: one busy moment moved it", "r", "start", 11);
    s += note(420, 204, "min = 20 ms: close to the real cost", "g", "start", 11);
    return s;
}, "Interference only adds time, so compare the minimum of each version", "g"),
"t69-tot-cum": diagram("tottime Is Own Work, cumtime Includes Children", 300, () => {
    let s = card2(270, 14, 180, 46, "report()", "tot 1 · cum 46", "b");
    s += arr(320, 62, 196, 108, "a") + arr(400, 62, 524, 108, "s");
    s += card2(100, 112, 180, 46, "load()", "tot 30 · cum 30", "a") + card2(440, 112, 180, 46, "total()", "tot 5 · cum 15", "b");
    s += arr(530, 160, 530, 190, "s") + card2(440, 194, 180, 46, "convert() × 5", "tot 10 · cum 10", "b");
    s += note(20, 190, "milliseconds", "", "start", 11) + note(20, 210, "report cum = 1 + 30 + 15", "w", "start", 11) + note(20, 230, "total cum = 5 + 10", "w", "start", 11);
    return s;
}, "The big cumtime at the top is a path; the big tottime is the place to fix", "a"),
"t69-samples": diagram("Samples Estimate Time", 300, () => {
    let s = note(20, 24, "program timeline, 46 ms", "w", "start", 11);
    const x = (t) => 20 + t * 14.7;
    [[1, 31, "load", "a"], [31, 36, "total", "b"], [36, 46, "convert ×5", "g"]].forEach(([a, b, label, k]) => { s += card(x(a), 52, (b - a) * 14.7 - 3, 34, label, k, 11); });
    for (let t = 2.5; t < 45; t += 5) s += arr(x(t), 118, x(t), 90, "p");
    s += note(20, 138, "one snapshot every 5 ms: 9 samples", "p", "start", 11);
    s += bars([["load", 6, "a", "6 of 9 = 67%"], ["total", 1, "b", "1 of 9 = 11%"], ["convert", 2, "g", "2 of 9 = 22%"]], 20, 156, 680, { labelW: 70, step: 28, h: 18, max: 6, endW: 130 });
    return s;
}, "Share of samples is close to share of time; very short calls can be missed", "b"),
"t69-snapshots": diagram("Two Snapshots Show What Grew", 274, () => {
    let s = card2(16, 30, 180, 56, "snapshot: before", "records so far", "b") + arr(200, 58, 264, 58, "a") + card2(268, 30, 184, 56, "run the code", "builds 10,000 str", "a") + arr(456, 58, 520, 58, "a") + card2(524, 30, 180, 56, "snapshot: after", "records so far", "b");
    s += curve("M106 90 Q106 140 232 140", "p") + curve("M614 90 Q614 140 488 140", "p");
    s += card(236, 122, 248, 36, "after.compare_to(before)", "p", 11.5);
    s += arr(360, 160, 360, 184, "g") + card(140, 188, 440, 34, "line 5: about 10,000 more blocks", "g", 12);
    return s;
}, "Compare two moments: one snapshot alone cannot show growth", "g"),
"t69-membership": diagram("A List Walks, a Set Jumps", 262, () => {
    let s = note(20, 24, "list: 9999 in ids", "r", "start", 11.5);
    s += cells(["0", "1", "2", "3", "…", "9999"], 20, 36, 64, { hl: { 0: "a", 1: "a", 2: "a", 3: "a", 4: "a", 5: "g" } });
    s += note(424, 56, "10,000 compares", "r", "start", 11.5);
    s += note(20, 108, "set: 9999 in lookup", "g", "start", 11.5);
    s += card(20, 122, 130, 34, "hash(9999)", "p", 11.5) + arr(154, 139, 232, 139, "g") + cells(["", "", "9999", "", ""], 236, 123, 48, { hl: { 2: "g" } });
    s += note(492, 143, "1 compare here", "g", "start", 11.5);
    s += note(20, 196, "building the set costs n steps once; it pays off after repeated lookups", "w", "start", 11);
    return s;
}, "x in list grows with n; x in set stays flat on average", "g"),
    });

    /* Topic 70: CPython Internals: Bytecode, Frames and the Evaluation Loop */
    Object.assign(DIAGRAMS, {
"t70-pipeline": diagram("One Line Passes Through Four Forms Before It Runs", 320, () => {
    const rows = [
        ["source text", "total = price * 2  # doubled", "s", ""],
        ["tokens", "total  =  price  *  2  # doubled", "b", "tokenize"],
        ["syntax tree", "Assign(total, BinOp(price, Mult, 2))", "p", "ast.parse"],
        ["symbol table", "total: local     price: global", "p", "symtable"],
        ["bytecode", "LOAD_NAME, LOAD_SMALL_INT, BINARY_OP, STORE_NAME", "g", "compile"],
    ];
    let s = "";
    rows.forEach(([name, value, k, tool], i) => {
        const y = 14 + i * 50;
        s += pill(24, y, 110, 32, name, k) + card(150, y, 390, 32, value, k, 11);
        if (tool) s += note(558, y + 20, tool, "w");
        if (i) s += arr(79, y - 16, 79, y - 3, "a");
    });
    return s;
}, "A syntax error stops at the early stages, so no line of the file runs", "a"),

"t70-code-frames": diagram("One Code Object Serves Many Frames", 300, () => {
    let s = card2(20, 40, 150, 48, "function add", "globals, defaults", "b");
    s += panel(230, 14, 190, 150, "code object", "p") + note(248, 62, "co_code", "w") + note(248, 82, "co_consts") + note(248, 102, "co_names") + note(248, 122, "co_varnames ('a','b')") + note(248, 142, "never changes", "");
    s += arr(172, 64, 226, 64, "a") + mid(200, 56, "__code__", "a", 9.4);
    s += panel(490, 14, 210, 96, "frame: add(1200, 80)", "g") + note(508, 62, "a = 1200   b = 80", "w") + note(508, 84, "own value stack");
    s += panel(490, 126, 210, 96, "frame: add(3, 4)", "g") + note(508, 174, "a = 3   b = 4", "w") + note(508, 196, "own value stack");
    s += arr(488, 62, 424, 62, "g") + arr(488, 162, 424, 124, "g") + mid(455, 54, "f_code", "g", 9.4);
    s += card(230, 188, 190, 34, "next call: new frame", "s") + note(20, 208, "locals live in the frame");
    return s;
}, "The code is shared and fixed; each call owns its locals and stack", "g"),

"t70-value-stack": diagram("Every Instruction Pushes, Pops or Both", 300, () => {
    const steps = [
        ["LOAD x2", ["1200", "0.9"], "a"],
        ["BINARY_OP", ["1080.0"], "p"],
        ["STORE_FAST", [], "s"],
        ["LOAD_GLOBAL", ["round", "NULL"], "b"],
        ["LOAD_FAST", ["round", "NULL", "1080.0"], "a"],
        ["CALL 1", ["1080"], "p"],
        ["RETURN", [], "g"],
    ];
    let s = "";
    steps.forEach(([name, items, k], i) => {
        const x = 18 + i * 99;
        s += mid(x + 45, 28, name, "w", 10.6);
        s += seg(x + 6, 160, x + 84, 160, "s", "", 2);
        items.forEach((v, j) => { s += card(x + 10, 126 - j * 36, 70, 30, v, k, 11); });
        if (!items.length) s += mid(x + 45, 146, "empty");
    });
    s += mid(216, 186, "euros = 1080.0 is stored", "p") + seg(216, 164, 216, 174, "p");
    s += mid(664, 186, "1080 goes back", "g") + seg(664, 164, 664, 174, "g");
    s += card(150, 202, 420, 32, "tallest column: 3 entries = co_stacksize", "a", 11.5);
    return s;
}, "to_cents(1200, 0.9): operands meet on the stack, results replace them", "b"),

"t70-specialise": diagram("An Instruction Adapts to the Types It Sees", 270, () => {
    let s = card2(20, 76, 170, 52, "BINARY_OP", "general, any types", "b");
    s += card2(275, 76, 170, 52, "BINARY_OP_ADD_INT", "fast path for ints", "g");
    s += card2(530, 76, 170, 52, "..._ADD_UNICODE", "fast path for str", "g");
    s += arr(192, 102, 271, 102, "a") + mid(232, 92, "ints seen", "a");
    s += arr(447, 102, 526, 102, "a") + mid(487, 92, "many str", "a");
    s += curve("M360 74 Q360 20 320 40 Q295 55 320 73", "s", "5 4") + note(375, 34, "one str call: guard fails,");
    s += note(375, 50, "general add runs, no rewrite");
    s += card(150, 160, 420, 34, "a counter in the inline cache decides when to rewrite", "p", 11.5);
    s += seg(360, 130, 360, 158, "p", "4 4");
    return s;
}, "A wrong guess costs speed, never a wrong answer", "g"),

"t70-pyc-header": diagram("A pyc Header Says How to Check Freshness", 270, () => {
    const row = (y, label, flags, third, k) => {
        let s = note(20, y - 10, label, "w", "start", 11);
        s += card2(20, y, 110, 46, "magic", "bytes 0-3", "p") + card2(134, y, 110, 46, flags, "bytes 4-7", "a");
        s += third(y);
        s += card2(560, y, 140, 46, "code object", "from byte 16", k);
        return s;
    };
    let s = row(36, "default: timestamp", "flags = 0", (y) => card2(248, y, 152, 46, "source mtime", "bytes 8-11", "b") + card2(404, y, 152, 46, "source size", "bytes 12-15", "b"), "g");
    s += row(122, "hash-based: checked (3) or unchecked (1)", "flags = 3 / 1", (y) => card2(248, y, 308, 46, "hash of the source", "bytes 8-15", "b"), "g");
    s += note(20, 198, "Same mtime and size, new content: the timestamp check does not notice", "r", "start", 11);
    return s;
}, "16 header bytes, then the marshalled code object", "b"),
    });

    /* Topic 71: Security Pitfalls in Python Code */
    Object.assign(DIAGRAMS, {
"t71-trust-boundary": diagram("Every Input Crosses One Gate", 318, () => {
    let s = "";
    const rows = [["form field", "coffee"], ["file name", "march.csv"], ["archive", "a.zip"], ["network reply", "rate 0.90"]];
    rows.forEach(([label, value], i) => {
        const y = 20 + i * 56;
        s += card2(20, y, 140, 42, label, value, "s") + arr(164, y + 21, 266, 130, "a");
    });
    s += card2(270, 100, 140, 60, "THE CHECK", "allow list, limit", "a");
    s += arr(414, 118, 536, 62, "g") + card2(540, 38, 160, 48, "your code", "uses the value", "g");
    s += arr(414, 142, 536, 198, "r") + card2(540, 176, 160, 48, "refused", "clear error", "r");
    s += mid(340, 184, "one place to read", "a") + mid(340, 200, "and to test", "a");
    return s;
}, "Input may choose a value, never what the program does", "a"),

"t71-data-or-code": diagram("literal_eval Reads, eval Runs", 270, () => {
    let s = mid(120, 22, "text from outside", "w", 11.5) + mid(360, 22, "literal_eval", "w", 11.5) + mid(590, 22, "eval", "w", 11.5);
    const rows = [["[42.50, 3.20]", "a list", "g", "a list", "g"], ["10 ** 10", "ValueError", "r", "computes it", "a"], ["len('abc')", "ValueError", "r", "calls len", "r"]];
    rows.forEach(([text, lit, k1, ev, k2], i) => {
        const y = 36 + i * 54;
        s += card(30, y, 180, 38, text, "b") + arr(214, y + 19, 276, y + 19) + card(280, y, 160, 38, lit, k1);
        s += card(510, y, 160, 38, ev, k2);
    });
    s += mid(360, 204, "literals only, yet can still be crashed", "a") + mid(590, 204, "runs any expression", "r");
    return s;
}, "Neither is a parser for hostile data: use json or your format's parser", "r"),

"t71-shell-vs-list": diagram("A List Has No Shell to Fool", 284, () => {
    let s = panel(14, 12, 336, 212, "shell=True", "r");
    s += card(34, 56, 296, 30, "\"echo march.csv; echo INJECTED\"", "s", 11) + arr(182, 90, 182, 108, "r");
    s += card(112, 112, 140, 30, "shell splits at ;", "r", 11) + arr(150, 146, 112, 166, "r") + arr(214, 146, 254, 166, "r");
    s += card(34, 170, 140, 34, "echo march.csv", "b", 11) + card(192, 170, 138, 34, "echo INJECTED", "r", 11);
    s += panel(370, 12, 336, 212, "a list", "g");
    s += card(390, 56, 296, 30, "[\"echo\", \"march.csv; echo INJECTED\"]", "s", 10.6) + arr(538, 90, 538, 164, "g");
    s += tag(538, 128, "no shell", "g");
    s += card(390, 170, 296, 34, "echo gets one argument", "g", 11);
    return s;
}, "Pass a list; if a Unix shell is unavoidable, quote with shlex.quote", "g"),

"t71-password-store": diagram("Store a Salt and a Slow Hash", 270, () => {
    let s = card2(20, 30, 140, 44, "password", "flat white", "b") + card2(20, 100, 140, 44, "salt", "16 random bytes", "a");
    s += arr(164, 52, 256, 78, "a") + arr(164, 122, 256, 96, "a");
    s += card2(260, 62, 150, 52, "scrypt", "n=2**14 r=8 p=1", "p") + arr(414, 88, 496, 88, "g");
    s += panel(500, 24, 200, 132, "stored record", "g") + card(516, 66, 168, 26, "salt", "a") + card(516, 96, 168, 26, "n, r, p", "s") + card(516, 126, 168, 22, "64-byte key", "g", 10.6);
    s += card(20, 172, 200, 32, "login: same password", "b", 11) + arr(224, 188, 306, 188) + card(310, 172, 170, 32, "scrypt with that salt", "p", 11);
    s += arr(484, 188, 536, 188) + card(540, 172, 160, 32, "compare_digest", "g", 11);
    return s;
}, "Never store the password; a new salt per user, a slow function on purpose", "g"),

"t71-path-escape": diagram("Resolve First, Then Ask", 270, () => {
    let s = card2(20, 22, 200, 44, "base", "/app/data", "b") + card2(20, 92, 200, 44, "name from outside", "../secret.txt", "r");
    s += arr(224, 44, 276, 72, "a") + arr(224, 114, 276, 88, "a");
    s += card2(280, 56, 200, 48, "joined", "/app/data/../secret.txt", "a");
    s += arr(484, 70, 516, 46, "r") + card2(520, 20, 180, 48, "is_relative_to", "True: text only", "r");
    s += arr(380, 108, 380, 150, "g") + tag(380, 134, "resolve()", "g");
    s += card2(280, 154, 200, 48, "real path", "/app/secret.txt", "g");
    s += arr(484, 178, 516, 178, "g") + card2(520, 154, 180, 48, "is_relative_to", "False: refuse", "g");
    return s;
}, "The text test is only meaningful on a resolved path", "g"),

"t71-import-order": diagram("The First Folder Wins", 280, () => {
    let s = card(20, 22, 160, 34, "import secrets", "a");
    s += mid(330, 20, "python main.py", "w", 11.5) + mid(590, 20, "python -I main.py", "w", 11.5);
    s += card2(240, 40, 180, 50, "1. script's folder", "has secrets.py", "r") + card2(240, 120, 180, 50, "2. standard library", "never reached", "s");
    s += arr(184, 39, 236, 60, "r") + arr(330, 94, 330, 116, "s", "5 4");
    s += card2(500, 40, 180, 50, "script's folder", "not added", "s") + card2(500, 120, 180, 50, "standard library", "real secrets", "g");
    s += arr(590, 94, 590, 116, "g");
    s += note(20, 196, "-P or PYTHONSAFEPATH also removes the first step", "w") + note(20, 214, "-I adds: no PYTHON* variables, no user site-packages");
    return s;
}, "Run tools isolated in folders that others can write", "a"),
    });

    /* Topic 72: Style, Idioms and Project Layout */
    Object.assign(DIAGRAMS, {
"t72-name-shapes": diagram("The Shape of a Name Says What It Is", 306, () => {
    let s = "";
    const rows = [
        ["spendbook", "lowercase", "module or package", "b"],
        ["Expense", "CapWords", "class", "p"],
        ["to_eur", "lower_case", "function or variable", "b"],
        ["MONTHLY_BUDGET", "UPPER_CASE", "constant", "g"],
        ["_cents", "_leading", "internal: may change", "s"],
    ];
    rows.forEach((r, i) => {
        const y = 16 + i * 42;
        s += card(40, y, 190, 32, r[0], r[3], 12) + arr(236, y + 16, 296, y + 16, "s")
            + pill(302, y + 2, 140, 28, r[1], r[3]) + arr(446, y + 16, 506, y + 16, "s")
            + card(512, y, 170, 32, r[2], r[3], 11);
    });
    s += note(40, 242, "name in the code", "") + note(372, 242, "shape", "", "middle") + note(597, 242, "what the reader learns", "", "middle");
    return s;
}, "A reader knows the kind of thing before looking up its definition", "b"),
"t72-eafp-gap": diagram("A Check Leaves a Gap Before the Use", 276, () => {
    let s = panel(14, 12, 340, 208, "LBYL: two steps", "r");
    s += card(34, 56, 300, 32, "if \"USD\" in rates:", "b") + arr(184, 90, 184, 112, "r")
        + card(34, 116, 300, 32, "another thread: del rates[\"USD\"]", "a") + arr(184, 150, 184, 172, "r")
        + card(34, 176, 300, 32, "rates[\"USD\"] raises KeyError", "r");
    s += panel(366, 12, 340, 208, "EAFP: one step", "g");
    s += card(386, 56, 300, 32, "try: rate = rates[\"USD\"]", "b")
        + arr(470, 90, 470, 144, "g") + arr(602, 90, 602, 144, "a")
        + tag(470, 120, "found", "g") + tag(602, 120, "missing", "a")
        + card(386, 148, 144, 44, "use rate", "g") + card(542, 148, 144, 44, "except KeyError", "a");
    return s;
}, "Try the operation, catch the specific error: there is no gap in between", "g"),
"t72-star-import": diagram("__all__ Decides What a Star Import Copies", 270, () => {
    let s = panel(14, 12, 214, 200, "money.py defines", "b");
    ["floor (imported)", "to_eur", "_cents"].forEach((n, i) => { s += card(34, 58 + i * 46, 174, 34, n, i === 2 ? "s" : "b"); });
    s += panel(252, 12, 214, 200, "no __all__", "a");
    s += card(272, 58, 174, 34, "floor", "r") + card(272, 104, 174, 34, "to_eur", "g") + pill(272, 150, 174, 34, "_cents stays out", "s");
    s += panel(490, 12, 216, 200, "__all__ = ['to_eur']", "g");
    s += pill(510, 58, 176, 34, "floor stays out", "s") + card(510, 104, 176, 34, "to_eur", "g") + pill(510, 150, 176, 34, "_cents stays out", "s");
    return s;
}, "Without __all__, even your imports leak out of a star import", "a"),
"t72-src-layout": diagram("The src Layout Makes You Test the Installed Copy", 284, () => {
    let s = panel(14, 12, 340, 212, "Flat layout, python -m", "r");
    s += card(34, 56, 300, 30, "import spendbook", "b") + arr(184, 88, 184, 110, "r")
        + card2(34, 112, 300, 40, "./spendbook/", "current directory, searched first", "r")
        + card2(34, 174, 300, 42, "installed spendbook", "never reached", "s");
    s += panel(366, 12, 340, 212, "src layout, python -m", "g");
    s += card(386, 56, 300, 30, "import spendbook", "b") + arr(536, 88, 536, 110, "g")
        + card2(386, 112, 300, 40, "./  has no spendbook/", "it sits in ./src/", "s")
        + arr(536, 154, 536, 172, "g")
        + card2(386, 174, 300, 42, "installed spendbook", "what your users get", "g");
    return s;
}, "If a file is missing from the install, the src layout lets your tests notice", "g"),
    });

    /* Topic 73: Beyond Pure Python: ctypes, C Extensions and the Stable ABI */
    Object.assign(DIAGRAMS, {
"t73-ladder": diagram("Take the First Step That Works", 318, () => {
    const steps = [
        ["1. Standard library", "sum, sorted, itertools", "nothing to build", "g"],
        ["2. A PyPI package", "someone owns the C", "add a dependency", "g"],
        ["3. ctypes", "call a shared library", "you declare types", "a"],
        ["4. Binding tool", "cffi, Cython, pybind11, PyO3", "needs a compiler", "p"],
        ["5. C extension by hand", "PyObject* and refcounts", "you own every bug", "r"],
    ];
    let s = note(20, 24, "slow code, or a C library you need? try in this order", "w");
    steps.forEach(([name, how, cost, k], i) => {
        const x = 20 + i * 36, y = 36 + i * 44;
        s += card2(x, y, 236, 38, name, how, k);
        s += seg(x + 236, y + 19, 520, y + 19, "s", "3 5") + pill(526, y + 5, 174, 28, cost, k);
        if (i < 4) s += arr(x + 18, y + 38, x + 36, y + 56, "s");
    });
    return s;
}, "Each step down gives more control and hands you more ways to fail", "a"),

"t73-ctypes-call": diagram("restype Decides How the Answer Is Read", 300, () => {
    let s = card2(14, 40, 190, 44, "-5_000_000_000", "a Python int", "b");
    s += arr(208, 62, 262, 62, "a") + tag(236, 54, "argtypes", "a");
    s += card2(266, 40, 150, 44, "llabs()", "C: long long", "p");
    s += arr(420, 62, 486, 62, "a");
    s += card2(490, 40, 216, 44, "5000000000", "64 result bits", "b");
    s += note(20, 108, "the same 64 bits, two readings", "w");
    s += note(20, 140, "high 32 bits") + note(360, 140, "low 32 bits");
    s += cells(["0x00000001", "0x2A05F200"], 20, 148, 340, { hl: { 0: "r", 1: "a" }, h: 34 });
    s += arr(190, 186, 190, 204, "g") + arr(530, 186, 530, 204, "r");
    s += card2(20, 208, 340, 42, "restype = c_longlong", "reads all 64 bits: 5000000000", "g");
    s += card2(360 + 10, 208, 330, 42, "restype left as c_int", "reads low 32 bits: 705032704", "r");
    return s;
}, "No error is raised: the wrong declaration simply returns a wrong number", "r"),

"t73-struct-layout": diagram("The Compiler's Padding Is Part of the Layout", 232, () => {
    const x = 24, w = 28, y = 70;
    const part = (from, n, label, k) => box(x + from * w + 1, y, n * w - 2, 44, k) + mid(x + from * w + n * w / 2, y + 27, label, "w", n < 5 ? 10 : 11.5);
    let s = note(24, 30, "Row(3, 3.20, b\"EUR\"): one struct in memory, byte by byte", "w");
    s += part(0, 4, "id = 3", "b") + part(4, 4, "padding", "s") + part(8, 8, "amount = 3.20", "g") + part(16, 4, "EUR\\0", "a") + part(20, 4, "padding", "s");
    [0, 4, 8, 16, 20, 24].forEach((n) => { s += seg(x + n * w, y + 48, x + n * w, y + 56, "s") + mid(x + n * w, y + 70, String(n)); });
    s += note(24, 164, "Row.amount.offset = 8, because a double starts on a multiple of 8");
    s += note(24, 182, "sizeof(Row) = 24, although the three fields hold only 16 bytes");
    return s;
}, "Declare fields in the C order with the C types, or every later field shifts", "b"),

"t73-zero-copy": diagram("Three Names, One Block of Memory", 270, () => {
    let s = card2(20, 30, 200, 44, "cents", "array('q'), owner", "b");
    s += card2(260, 30, 200, 44, "tail", "memoryview(cents)[1:]", "p");
    s += card2(500, 30, 200, 44, "shared", "ctypes from_buffer", "a");
    s += note(152, 136, "24 bytes:", "w");
    s += cells(["95000", "4250", "999"], 228, 114, 110, { hl: { 2: "a" }, h: 38 });
    s += arr(120, 78, 250, 110, "b") + arr(360, 78, 394, 110, "p") + arr(600, 78, 520, 110, "a");
    s += mid(283, 170, "8 bytes") + mid(393, 170, "8 bytes") + mid(503, 170, "8 bytes");
    s += note(228, 194, "tail starts at byte 8 and ends at byte 24", "p");
    s += note(228, 210, "shared[2] = 999 is seen by all three", "a");
    return s;
}, "A view costs no copy, and it blocks resizing while it lives", "g"),

"t73-refcounts": diagram("Every New Reference Needs One Release", 270, () => {
    let s = panel(14, 12, 340, 200, "WITH Py_DECREF", "g") + panel(366, 12, 340, 200, "WITHOUT IT", "r");
    const column = (x, last, k, a, b) => {
        let t = card2(x, 52, 300, 40, "item = PyIter_Next(it)", "new reference: count + 1", "b");
        t += arr(x + 150, 94, x + 150, 108, "s") + card(x, 110, 300, 28, "PyLong_AsLongLong(item)", "p");
        t += arr(x + 150, 140, x + 150, 154, "s") + card2(x, 156, 300, 40, last, a, k);
        return t;
    };
    s += column(34, "Py_DECREF(item)", "g", "count - 1: back where it was");
    s += column(386, "(forgotten)", "r", "1000 calls: the count grew by 1000");
    return s;
}, "A forgotten release leaks; one release too many crashes later", "r"),

"t73-gil-release": diagram("A C Call Can Let Other Threads Run", 276, () => {
    let s = note(20, 28, "CDLL, or Py_BEGIN_ALLOW_THREADS: the GIL is released", "g");
    s += note(20, 62, "thread A") + note(20, 94, "thread B");
    s += card(96, 44, 110, 28, "Python", "b") + card(210, 44, 330, 28, "slow C call, no GIL", "a") + card(544, 44, 150, 28, "Python", "b");
    s += card(96, 76, 110, 28, "waits", "s") + card(210, 76, 330, 28, "runs Python", "g") + card(544, 76, 150, 28, "waits", "s");
    s += seg(20, 122, 700, 122, "s", "3 5");
    s += note(20, 146, "PyDLL, or an extension that keeps the GIL", "r");
    s += note(20, 180, "thread A") + note(20, 212, "thread B");
    s += card(96, 162, 110, 28, "Python", "b") + card(210, 162, 330, 28, "slow C call, holds GIL", "r") + card(544, 162, 150, 28, "Python", "b");
    s += card(96, 194, 110, 28, "waits", "s") + card(210, 194, 330, 28, "blocked the whole time", "s") + card(544, 194, 150, 28, "waits", "s");
    return s;
}, "Release the GIL only around code that touches no Python object", "a"),

"t73-abi-tags": diagram("Each Interpreter Accepts Only Some Files", 270, () => {
    const cols = [["3.14 GIL", 214], ["3.15 GIL", 338], ["3.15t", 462], ["3.16 GIL", 586]];
    let s = note(20, 34, "wheel ABI tag", "w");
    cols.forEach(([name, x]) => { s += card(x, 18, 114, 28, name, "b"); });
    [["cp315", [0, 1, 0, 0]], ["cp315t", [0, 0, 1, 0]], ["cp312-abi3", [1, 1, 0, 1]], ["cp315-abi3.abi3t", [0, 1, 1, 1]]].forEach(([tagName, row], i) => {
        const y = 58 + i * 40;
        s += note(20, y + 20, tagName, "w", "start", 11.5);
        row.forEach((yes, j) => { s += card(cols[j][1], y, 114, 30, yes ? "loads" : "no", yes ? "g" : "s"); });
    });
    return s;
}, "Version tags fit one build; abi3 and abi3t also fit later releases", "b"),
    });

    /* Topic 74: Python Versions and Upgrading: 3.10 to 3.15 */
    Object.assign(DIAGRAMS, {
"t74-support-windows": diagram("Each Release Lives Five Years", 318, () => {
    // x axis: Oct 2021 at 96, one year = 56px
    const X = (year) => 96 + (year - 2021.75) * 58;
    let s = "";
    [2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031].forEach((y) => {
        s += seg(X(y), 32, X(y), 38, "s", "", 1) + mid(X(y), 26, String(y), "", 10);
    });
    const rows = [["3.10", 2021.75, 1.5], ["3.11", 2022.8, 1.5], ["3.12", 2023.75, 1.5], ["3.13", 2024.75, 2], ["3.14", 2025.75, 2], ["3.15", 2026.77, 2]];
    rows.forEach(([name, start, fix], i) => {
        const y = 42 + i * 32;
        const gone = name === "3.10";
        s += note(26, y + 15, name, "w", "start", 11.5);
        s += card(X(start), y, fix * 58, 22, "bugfix", gone ? "s" : "g", 10);
        s += card(X(start + fix) + 2, y, (5 - fix) * 58 - 4, 22, gone ? "ended" : "security only", gone ? "r" : "b", 10);
    });
    // the "today" line is drawn only in the gaps, so it crosses no label
    s += seg(X(2027), 32, X(2027), 41, "a", "", 2);
    for (let i = 0; i < 6; i++) s += seg(X(2027), 65 + i * 32, X(2027), 73 + i * 32, "a", "", 2);
    s += tag(X(2027), 250, "today: 31 Dec 2026", "a", 10.4);
    return s;
}, "At the end of 2026, 3.11 to 3.15 get fixes; 3.10 gets none", "b"),

"t74-deprecation-path": diagram("The Module cgi Warned for Two Releases, Then Went", 250, () => {
    let s = card2(20, 50, 148, 52, "Python 3.10", "import cgi works", "g");
    s += card2(206, 50, 148, 52, "Python 3.11", "works, warns", "a");
    s += card2(392, 50, 148, 52, "Python 3.12", "works, warns", "a");
    s += card2(578, 50, 122, 52, "Python 3.13", "import fails", "r");
    s += arr(172, 76, 202, 76, "s") + arr(358, 76, 388, 76, "s") + arr(544, 76, 574, 76, "s");
    s += card(20, 126, 148, 30, "no sign yet", "s", 10.6);
    s += card(206, 126, 334, 30, "DeprecationWarning: your time to move", "a", 10.6);
    s += card(578, 126, 122, 30, "removed", "r", 10.6);
    s += note(20, 182, "after the move: urllib.parse, email.message or a package from PyPI", "g", "start", 11);
    return s;
}, "PEP 387: at least two releases of warning before removal", "a"),

"t74-warning-visibility": diagram("Where the Call Sits Decides Whether You Hear It", 292, () => {
    let s = card2(20, 100, 170, 52, "warnings.warn(...)", "DeprecationWarning", "p");
    s += card2(270, 36, 190, 48, "call in __main__", "the file you run", "b");
    s += card2(270, 102, 190, 48, "call in a module", "textutil.py", "b");
    s += card2(270, 180, 190, 48, "any call", "with -W error", "b");
    s += arr(194, 114, 264, 62, "g") + arr(194, 126, 264, 126, "r") + arr(194, 138, 264, 202, "a");
    s += arr(464, 60, 524, 60, "g") + arr(464, 126, 524, 126, "r") + arr(464, 204, 524, 204, "a");
    s += card(528, 40, 172, 40, "printed once", "g");
    s += card(528, 106, 172, 40, "ignored: silence", "r");
    s += card(528, 184, 172, 40, "raised: you stop", "a");
    return s;
}, "Run tests with -W error so no module stays silent", "a"),

"t74-upgrade-gates": diagram("One Minor Version Passes Four Gates", 248, () => {
    let s = card(20, 46, 120, 40, "on 3.14, green", "g", 11);
    const gates = [["1. notes", "read Porting"], ["2. wheels", "all deps have one"], ["3. tests", "warnings fail"], ["4. real run", "same results"]];
    gates.forEach(([a, b], i) => {
        const x = 20 + i * 172;
        s += card2(x, 118, 150, 52, a, b, i === 2 ? "a" : "b");
        if (i < 3) s += arr(x + 154, 144, x + 168, 144, "s");
    });
    s += arr(80, 90, 80, 114, "g");
    s += card(560, 46, 140, 40, "on 3.15, green", "g", 11);
    s += arr(611, 114, 611, 90, "g");
    s += note(20, 192, "a gate fails → fix it, or stay on the old version a while longer", "r", "start", 11);
    return s;
}, "Change one minor version per step, so a failure has few causes", "g"),

"t74-requires-python": diagram("An Older Python Gets an Older Release", 250, () => {
    let s = panel(20, 16, 270, 170, "releases of spendbook", "b");
    s += card2(36, 62, 238, 48, "0.3.0", "requires-python >=3.15", "r");
    s += card2(36, 124, 238, 48, "0.2.0", "requires-python >=3.12", "g");
    s += card2(530, 74, 170, 52, "Python 3.14", "pip install spendbook", "p");
    s += arr(526, 90, 282, 86, "r", "5 4") + tag(408, 78, "3.14 < 3.15: skip", "r");
    s += arr(526, 114, 282, 146, "g") + tag(408, 148, "fits: install", "g");
    return s;
}, "The floor steers the installer; it does not test your code", "b"),
    });

    /* Topic 75: Case Study: Building Spendbook End to End */
    Object.assign(DIAGRAMS, {
"t75-architecture": diagram("Imports Point One Way, Down to the Models", 334, () => {
    let s = card2(260, 16, 200, 48, "cli.py", "arguments, output, status", "a");
    [[24, "storage.py", "CSV and SQLite", "expenses.csv, spendbook.db"], [260, "report.py", "totals, layout", "no files, no network"], [496, "rates.py", "currency to EUR", "rate service, optional"]].forEach(([x, name, sub, out], i) => {
        s += card2(x, 112, 200, 48, name, sub, "b") + mid(x + 100, 176, out, i === 1 ? "g" : "");
        s += arr(300 + i * 60, 66, x + 100 + (1 - i) * 20, 108, "a") + arr(x + 100, 184, 300 + i * 60, 216, "s");
    });
    s += card2(240, 220, 240, 48, "models.py", "Expense, Category, errors", "g");
    s += note(500, 240, "arrow = imports") + note(500, 258, "models.py imports none of them", "g");
    return s;
}, "No arrow points up, so there is no import cycle and each part is tested alone", "g"),

"t75-import-flow": diagram("Every Check Comes Before the First Write", 296, () => {
    let s = card2(14, 54, 118, 48, "expenses.csv", "12 rows of text", "s") + arr(134, 78, 154, 78, "a");
    s += card2(158, 54, 144, 48, "load_expenses", "text → Expense", "p") + arr(304, 78, 324, 78, "a");
    s += card2(328, 54, 124, 48, "only_new", "skip stored ids", "p") + arr(454, 78, 474, 78, "a");
    s += card2(478, 54, 124, 48, "add_expenses", "one transaction", "a") + arr(604, 78, 624, 78, "g");
    s += card2(628, 54, 78, 48, "database", "12 rows", "g");
    s += mid(305, 34, "checks: nothing is written", "p", 11) + mid(592, 34, "writes: all or none", "a", 11);
    s += seg(465, 22, 465, 206, "s", "3 5");
    [230, 390, 540].forEach((x) => { s += arr(x, 104, x, 134, "r"); });
    s += card(150, 138, 160, 30, "line 8: bad amount", "r", 11) + card(318, 138, 140, 30, "id 3 differs", "r", 11) + card(474, 138, 132, 30, "insert fails", "r", 11);
    s += arr(230, 170, 230, 200, "r") + arr(388, 170, 388, 200, "r") + arr(540, 170, 540, 200, "r");
    s += card(150, 204, 456, 30, "error message, status 1, stored rows unchanged", "s", 11.5);
    return s;
}, "Decide first, write last: whatever goes wrong, half an import cannot stay behind", "g"),

"t75-rates-overlap": diagram("Four Slots Turn Six Waits into Two", 336, () => {
    const names = ["A", "B", "C", "D", "E", "F"], x0 = 130, u = 90;
    let s = note(16, 30, "one by one", "w", "start", 11.5);
    names.forEach((n, i) => { s += card(x0 + i * u, 14, u - 6, 26, "ask " + n, "r", 10.6); });
    s += seg(16, 58, 704, 58, "s", "3 5") + note(16, 84, "4 slots", "w", "start", 11.5);
    [["A", 0, 0], ["B", 1, 0], ["C", 2, 0], ["D", 3, 0], ["E", 0, 1], ["F", 1, 1]].forEach(([n, row, t]) => {
        s += (t ? "" : note(76, 87 + row * 34, "slot " + (row + 1))) + card(x0 + t * u, 70 + row * 34, u - 6, 26, "ask " + n, t ? "a" : "g", 10.6);
    });
    s += note(330, 87, "E waited 1 s for a free slot", "a") + note(330, 121, "F too");
    s += seg(x0, 212, x0 + 6 * u, 212, "s");
    for (let t = 0; t <= 6; t += 1) s += seg(x0 + t * u, 208, x0 + t * u, 216, "s") + mid(x0 + t * u, 232, t + " s");
    s += note(16, 262, "done after 6 s one by one, after 2 s with 4 slots", "g", "start", 11);
    return s;
}, "Waiting overlaps, work on one CPU does not: this helps because lookups only wait", "a"),

"t75-layers": diagram("The Strongest Layer with a Value Wins", 288, () => {
    let s = "";
    [["1  flag", "--budget", "not typed", "s"], ["2  environment", "SPENDBOOK_MONTHLY_BUDGET", "1500", "g"], ["3  file", "spendbook.toml", "1400", "b"], ["4  default", "in cli.py", "1000", "b"]].forEach(([layer, where, value, k], i) => {
        const y = 16 + i * 52;
        s += card(20, y, 130, 38, layer, k, 11.5) + card(158, y, 210, 38, where, k, 11) + card(376, y, 100, 38, value, k, 12);
    });
    s += curve("M500 24 Q524 50 502 78", "a") + note(526, 52, "nothing here: go down", "a");
    s += arr(480, 91, 546, 91, "g") + card2(550, 70, 150, 42, "budget = 1500", "search stops", "g");
    s += note(500, 144, "never looked at for this key") + note(500, 196, "never looked at for this key");
    return s;
}, "ChainMap(flags, env, file, defaults) returns the first hit, one key at a time", "g"),

"t75-pyramid": diagram("Half of the Tests Need No File and No Network", 290, () => {
    let s = "";
    [[250, 100, "1 process", "python -m spendbook", "r"], [190, 220, "8 commands", "main([...]), status, output", "a"], [110, 380, "17 parts", "a real SQLite file, a fake rate server", "b"], [20, 560, "26 unit tests", "parse_amount, total, by_category, to_eur", "g"]].forEach(([, w, label, sub, k], i) => {
        const y = 14 + i * 54, x = 300 - w / 2;
        s += i ? card2(x, y, w, 46, label, sub, k) : card(x, y, w, 46, label, k, 11.5) + note(362, y + 27, sub);
    });
    s += arr(676, 220, 676, 24, "s") + note(664, 124, "slower", "", "end");
    return s;
}, "The wide base finds the fault; the top proves that the parts start together", "g"),

"t75-slow-import": diagram("One Dict Replaces Half a Million Rebuilds", 290, () => {
    let s = panel(14, 12, 338, 134, "BEFORE: read the stored rows per id", "r") + panel(368, 12, 338, 134, "AFTER: read them once", "g");
    [["row 1", 0], ["row 2", 1], ["row 3", 2], ["row 1000", 999]].forEach(([t, n], i) => {
        s += note(30, 60 + i * 22, t, "w") + box(104, 50 + i * 22, i < 3 ? 6 + n * 8 : 130, 12, "r", 3) + note(i < 3 ? 146 : 242, 60 + i * 22, i < 3 ? "rebuilds " + n : "rebuilds 999", "r");
    });
    s += card2(384, 60, 130, 46, "stored = {...}", "0 rows to rebuild", "p") + arr(516, 83, 548, 83, "g") + card2(552, 60, 138, 46, "1,000 lookups", "one step each", "g");
    s += note(384, 130, "a dict jumps to the id", "g");
    s += bars([["before", 500500, "r", "500,500 calls"], ["after", 1000, "g", "1,000 calls"]], 20, 164, 680, { labelW: 70, step: 32, h: 20, max: 500500, endW: 120 });
    return s;
}, "0 + 1 + 2 + … + 999 = 499,500: a loop inside a loop hides in a small helper", "r"),
    });

    /* Topic 76: How to Approach Different Kinds of Python Problems */
    Object.assign(DIAGRAMS, {
"t76-workflow": diagram("Six Steps, With Two Ways Back", 290, () => {
    let s = "";
    const top = [["1 Restate", "got 1288.20"], ["2 Reproduce", "two rows"], ["3 Baseline", "a failing check"]];
    const bot = [["6 Verify", "edges, keep test"], ["5 Change", "one thing"], ["4 Find cause", "look mid-path"]];
    top.forEach((t, i) => { s += card2(30 + i * 240, 24, 180, 46, t[0], t[1], "b"); });
    bot.forEach((t, i) => { s += card2(30 + i * 240, 160, 180, 46, t[0], t[1], i === 0 ? "g" : i === 2 ? "a" : "p"); });
    s += arr(214, 47, 266, 47, "a") + arr(454, 47, 506, 47, "a") + arr(600, 74, 600, 156, "a");
    s += arr(506, 183, 454, 183, "a") + arr(266, 183, 214, 183, "a");
    s += curve("M120 210 Q120 232 360 232 Q600 232 600 212", "r");
    s += tag(360, 232, "check still fails: back to 4", "r");
    s += arr(510, 156, 414, 76, "s", "5 4") + note(330, 126, "cause not found?", "", "end") + note(330, 142, "shrink the case again", "", "end");
    return s;
}, "Change code only after you can show the problem", "a"),

"t76-triage": diagram("The Symptom Picks the Playbook", 300, () => {
    let s = card(20, 100, 130, 44, "what do you see?", "a");
    const rows = [["a traceback", "read it bottom-up", "b"], ["wrong value", "halve the path", "a"], ["no answer", "dump the stacks", "r"], ["too slow", "profile first", "p"], ["design choice", "list operations", "g"]];
    rows.forEach((r, i) => {
        const y = 14 + i * 46;
        s += card(270, y, 170, 34, r[0], r[2]) + card(510, y, 190, 34, r[1], r[2]);
        s += arr(154, 122, 266, y + 17, r[2]) + arr(444, y + 17, 506, y + 17, r[2]);
    });
    return s;
}, "Spend a minute on the symptom before you open the code", "b"),

"t76-structure": diagram("Choose by the Operation You Repeat", 320, () => {
    let s = txt(150, 24, "repeated question", C.muted, 11) + txt(500, 24, "container", C.muted, 11);
    const rows = [["item number 3?", "list", "b"], ["rent for this name?", "dict", "g"], ["seen this id?", "set", "g"], ["oldest, then next?", "deque", "a"], ["smallest so far?", "heapq on a list", "p"], ["all days 2 to 5?", "sorted list + bisect", "p"]];
    rows.forEach((r, i) => {
        const y = 36 + i * 38;
        s += card(40, y, 220, 30, r[0], "s") + arr(264, y + 15, 376, y + 15, r[2]) + card(380, y, 240, 30, r[1], r[2]);
    });
    return s;
}, "Name the operation first; the container follows from it", "g"),

"t76-stream": diagram("A Pipeline Holds One Row at a Time", 256, () => {
    let s = card2(20, 46, 110, 46, "file", "12 rows", "s") + card2(170, 46, 110, 46, "DictReader", "one row", "b")
        + card2(320, 46, 110, 46, "filter", "coffee only", "a") + card2(470, 46, 100, 46, "Decimal", "3.20", "p") + card2(610, 46, 90, 46, "sum", "9.90", "g");
    s += arr(134, 69, 166, 69, "a") + arr(284, 69, 316, 69, "a") + arr(434, 69, 466, 69, "a") + arr(574, 69, 606, 69, "a");
    s += note(20, 132, "read() or list():", "r") + cells(["row 1", "row 2", "row 3", "row 4", "...", "row n"], 170, 116, 62, { k: "r" });
    s += note(20, 178, "pipeline:", "g") + cells(["row i"], 170, 162, 62, { k: "g" }) + note(246, 182, "plus one running total");
    return s;
}, "Memory follows what you keep, not what you read", "g"),

"t76-state": diagram("Use the Smallest Holder That Fits", 300, () => {
    let s = panel(14, 12, 340, 228, "WHO HOLDS THE VALUE", "b");
    s += card2(34, 56, 300, 42, "parameter", "differs per call", "g") + card2(34, 116, 300, 42, "partial or closure", "fixed once", "a") + card2(34, 176, 300, 42, "class", "several values change", "p");
    s += arr(184, 100, 184, 112, "s") + arr(184, 160, 184, 172, "s");
    s += panel(368, 12, 338, 228, "WHERE A SETTING COMES FROM", "a");
    const layers = [["command-line flag", "g"], ["environment variable", "a"], ["spendbook.toml: 1400", "b"], ["built-in default", "s"]];
    layers.forEach((l, i) => { s += card(400, 54 + i * 44, 240, 34, l[0], l[1]); });
    s += arr(668, 218, 668, 60, "g") + note(540, 232, "higher wins", "g", "start");
    return s;
}, "Add machinery only when the simpler holder stops working", "b"),

"t76-wait-compute": diagram("Waiting Overlaps, Computing Does Not", 310, () => {
    let s = "";
    const bar = (x, y, w, k, t) => card(x, y, w, 24, t, k, 10.6);
    s += note(20, 28, "3 threads, waiting", "g") + bar(200, 14, 140, "g", "wait 1") + bar(206, 42, 140, "g", "wait 2") + bar(212, 70, 140, "g", "wait 3") + note(370, 58, "total: about one wait", "g");
    s += seg(20, 102, 700, 102, "s", "3 5");
    s += note(20, 128, "3 threads, computing", "r") + bar(200, 112, 150, "r", "calc 1") + bar(354, 112, 150, "r", "calc 2") + bar(508, 112, 150, "r", "calc 3") + note(200, 152, "GIL: one runs Python at a time", "r");
    s += seg(20, 164, 700, 164, "s", "3 5");
    s += note(20, 190, "3 processes, free cores", "p") + bar(200, 174, 150, "p", "calc 1") + bar(200, 202, 150, "p", "calc 2") + bar(200, 230, 150, "p", "calc 3") + note(370, 216, "about one calculation, plus copying data", "p");
    return s;
}, "Find out where the time goes before you pick a model", "a"),

"t76-hang": diagram("A Deadlock Is a Circle of Waiting", 290, () => {
    let s = panel(14, 12, 400, 218, "OPPOSITE ORDER", "r");
    s += card(34, 62, 110, 38, "thread A", "b") + card(284, 62, 110, 38, "thread B", "a");
    s += card(34, 170, 110, 38, "lock 1", "s") + card(284, 170, 110, 38, "lock 2", "s");
    s += arr(70, 104, 70, 166, "g") + note(78, 140, "holds");
    s += arr(360, 104, 360, 166, "g") + note(352, 140, "holds", "", "end");
    s += arr(130, 104, 300, 166, "r") + tag(160, 116, "wants", "r");
    s += arr(298, 104, 128, 166, "r") + tag(268, 116, "wants", "r");
    s += panel(428, 12, 278, 218, "ONE ORDER", "g");
    s += card(470, 62, 194, 38, "A: lock 1, then 2", "b") + card(470, 120, 194, 38, "B: lock 1, then 2", "a") + mid(567, 186, "B waits at lock 1,", "g") + mid(567, 204, "holding nothing", "g");
    return s;
}, "Take locks in one order everywhere, and give waits a timeout", "r"),

"t76-border": diagram("Convert Once, at the Border", 280, () => {
    let s = panel(14, 14, 180, 204, "OUTSIDE", "s");
    s += card(34, 62, 140, 30, "b'Caf\\xc3\\xa9'", "s") + card(34, 108, 140, 30, "\"42.50\"", "s") + card(34, 154, 140, 30, "\"23:30 UTC\"", "s");
    s += card2(246, 80, 136, 90, "border", "decode, parse", "a");
    s += arr(198, 125, 242, 125, "a");
    s += panel(434, 14, 272, 204, "INSIDE", "g");
    s += card(454, 62, 232, 30, "str 'Café'", "g") + card(454, 108, 232, 30, "Decimal('42.50')", "g") + card(454, 154, 232, 30, "aware datetime", "g");
    s += arr(386, 125, 430, 125, "g");
    s += mid(314, 192, "bad input stops here", "r");
    return s;
}, "Inside the program, every value already has the right type", "g"),
    });

    /* Topic 77: Mental Models & Visualisation Guide */
    Object.assign(DIAGRAMS, {
"t77-pick": diagram("Start from the Symptom, Then Draw", 410, () => {
    const rows = [
        ["value changed by itself", "arrows", "which box was mutated?", "a"],
        ["wrong or unbound name", "scope boxes", "where is it bound?", "g"],
        ["second pass is empty", "cursor", "did the arrow move on?", "b"],
        ["wrong method runs", "a line", "who comes first?", "p"],
        ["dict key is lost", "slots", "did its hash change?", "b"],
        ["hang or overlap", "lanes", "who holds the thread?", "r"],
        ["garbled text or time", "a gate", "which side am I on?", "g"],
    ];
    let s = note(28, 22, "SYMPTOM") + note(292, 22, "DRAW") + note(480, 22, "ASK");
    rows.forEach((r, i) => {
        const y = 30 + i * 46;
        s += card(24, y, 210, 34, r[0], "s") + arr(238, y + 17, 284, y + 17, r[3]) + card(288, y, 130, 34, r[1], r[3]) + arr(422, y + 17, 472, y + 17, r[3]) + note(480, y + 21, r[2], "w");
    });
    return s;
}, "The symptom names the picture, and the picture names the question", "a"),
"t77-arrows": diagram("A Name Is an Arrow, Not a Box", 232, () => {
    let s = panel(14, 12, 336, 170, "backup = amounts", "b");
    s += refs([["amounts", "l", "b"], ["backup", "l", "a"]], [["l", "[950.0, 42.5]", "one list", "g"]], 30, 66, 300, { nameW: 80, objW: 140, step: 52 });
    s += panel(370, 12, 336, 170, "amounts = amounts + [3.2]", "a");
    s += refs([["amounts", "n", "a"], ["backup", "o", "b"]], [["n", "[950.0, 42.5, 3.2]", "new list", "a"], ["o", "[950.0, 42.5]", "unchanged", "g"]], 386, 62, 300, { nameW: 80, objW: 150, step: 56 });
    return s;
}, "name = value moves an arrow; it never changes or copies an object", "a"),
"t77-copy-levels": diagram("Each Copy Depth Draws a Different Picture", 270, () => {
    const col = (x, title, k, outer, inner, a, b) => panel(x, 12, 224, 202, title, k) + card(x + 30, 58, 164, 32, outer, a) + arr(x + 112, 94, x + 112, 132, a) + card(x + 30, 136, 164, 32, inner, b) + mid(x + 112, 192, a === "r" ? "both levels shared" : (b === "r" ? "inner list shared" : "nothing shared"), b);
    let s = col(14, "same = rows", "r", "rows' outer list", "rows' inner list", "r", "r");
    s += col(248, "rows[:]", "a", "new outer list", "rows' inner list", "g", "r");
    s += col(482, "deepcopy(rows)", "g", "new outer list", "new inner list", "g", "g");
    return s;
}, "Ask how deep the copy goes: every shared box can surprise you", "a"),
"t77-legb": diagram("Lookup Follows Where Code Is Written", 268, () => {
    let s = panel(14, 12, 460, 200, "Built-in: print, len", "s");
    s += panel(32, 54, 424, 144, "Global (module): currency = 'EUR'", "g");
    s += card2(54, 104, 170, 70, "show()", "no local currency", "a");
    s += card2(264, 104, 170, 70, "caller()", "currency = 'USD'", "s");
    s += arr(139, 101, 139, 90, "a");
    s += panel(496, 12, 210, 200, "Call stack", "b");
    s += card(512, 68, 178, 34, "show", "a") + card(512, 112, 178, 34, "caller", "b") + card(512, 156, 178, 34, "module", "b");
    return s;
}, "The stack says who called; the nested boxes say where a name is found", "g"),
"t77-cell": diagram("Three Lambdas, One Drawer", 260, () => {
    let s = panel(14, 12, 340, 192, "lambda: n", "r");
    [0, 1, 2].forEach(i => { s += card(30, 56 + i * 46, 90, 32, "f" + (i + 1), "b") + arr(124, 72 + i * 46, 216, 118, "r"); });
    s += card2(220, 96, 110, 44, "cell n", "holds 3", "r");
    s += panel(366, 12, 340, 192, "lambda n=n: n", "g");
    [0, 1, 2].forEach(i => { s += card(382, 56 + i * 46, 90, 32, "f" + (i + 1), "b") + arr(476, 72 + i * 46, 568, 72 + i * 46, "g") + card(572, 56 + i * 46, 110, 32, "n = " + (i + 1), "g"); });
    return s;
}, "A closure reads the cell now; a default value is fixed when defined", "r"),
"t77-cursor": diagram("The Cursor Never Goes Back", 260, () => {
    const row = (y, label, used, text) => note(20, y + 21, label, "w") + cells(["3.2", "3.2", "3.5"], 190, y, 66, { hl: used }) + note(410, y + 21, text);
    let s = row(30, "it = iter(rows)", {}, "cursor before item 1");
    s += row(90, "next(it)", { 0: "s" }, "gives 3.2, one item used");
    s += row(150, "list(it) twice", { 0: "s", 1: "s", 2: "s" }, "[3.2, 3.5], then []");
    s += mid(223, 80, "next ▲", "a") + mid(289, 140, "next ▲", "a") + mid(410, 200, "cursor at the end", "r");
    return s;
}, "An iterator is one pass; ask the list again for a new one", "b"),
"t77-frame": diagram("A Generator Keeps Its Place and Its Locals", 270, () => {
    let s = panel(14, 12, 330, 200, "body of running()", "b");
    ["total = 0", "for cents in amounts:", "    total += cents", "    yield total"].forEach((t, i) => { s += card(34, 56 + i * 36, 260, 28, t, i === 3 ? "a" : "s"); });
    s += arr(332, 178, 298, 178, "a");
    s += panel(390, 12, 316, 200, "saved frame", "p");
    s += card(410, 60, 276, 30, "total = 99250", "g") + card(410, 100, 276, 30, "cents = 4250", "g") + card(410, 140, 276, 30, "paused at yield", "a") + note(410, 196, "after two next() calls");
    return s;
}, "Between two requests it rests on one yield, with its locals intact", "a"),
"t77-lookup": diagram("The First Place That Has the Name Wins", 250, () => {
    const steps = [["data", "descriptor", "p"], ["instance", "__dict__", "b"], ["rest of", "the class", "g"], ["__getattr__", "if present", "s"]];
    let s = note(20, 30, "read obj.x", "w") + note(200, 30, "asks left to right and stops at the first hit");
    steps.forEach((st, i) => {
        const x = 20 + i * 178;
        s += card2(x, 56, 146, 52, st[0], st[1], st[2]);
        if (i < 3) s += arr(x + 150, 82, x + 174, 82, "a");
    });
    s += note(20, 134, "b.currency", "w") + mid(93, 154, "property: EUR", "g") + mid(271, 154, "'USD' is ignored", "r");
    s += note(20, 182, "b.limit", "w") + mid(271, 182, "1500: found here", "g") + mid(449, 182, "1400: never reached", "r") + mid(627, 154, "last resort", "");
    return s;
}, "A property beats the instance dictionary; a plain class value does not", "p"),
"t77-mro": diagram("super() Means Next in Line", 206, () => {
    const names = ["Report", "Stamped", "Csv", "Exporter", "object"];
    let s = note(20, 30, "Report.__mro__", "w");
    names.forEach((n, i) => {
        const x = 20 + i * 140;
        s += card(x, 50, 112, 40, n, i === 0 ? "a" : (i === 4 ? "s" : "b"));
        if (i < 4) s += arr(x + 116, 70, x + 136, 70, "a");
    });
    s += mid(216, 118, "adds 'date'", "g") + mid(356, 118, "adds 'csv'", "g") + mid(496, 118, "adds 'total'", "g");
    s += mid(360, 144, "Stamped's super() reaches Csv, its sibling, not Exporter");
    return s;
}, "The line belongs to the object's class, and lookup only moves forward", "b"),
"t77-slots": diagram("The Hash Picks a Slot, Equality Confirms", 282, () => {
    let s = note(20, 26, "index table (8 slots)", "w");
    s += cells(["", "0", "", "", "1", "", "2", ""], 20, 52, 48, { idx: true, hl: { 1: "a", 4: "b", 6: "g" } });
    s += note(20, 112, "ids 1 and 9 both start at slot 1") + note(20, 132, "id 9 probes on and lands in slot 6", "g");
    s += note(450, 26, "entries, in insertion order", "w");
    s += card(450, 44, 250, 32, "0: key 1, '950.00'", "a") + card(450, 84, 250, 32, "1: key 4, '18.00'", "b") + card(450, 124, 250, 32, "2: key 9, '55.10'", "g");
    s += arr(406, 68, 444, 68, "p") + mid(425, 92, "number", "p");
    s += card(20, 170, 680, 34, "change a stored key's hash and the search can start in the wrong slot", "r");
    return s;
}, "Keys must keep their hash and equality while they are in the table", "r"),
"t77-import": diagram("The Cache Answers First", 270, () => {
    let s = card(20, 70, 130, 40, "import x", "b") + arr(154, 90, 196, 90, "a") + card2(200, 68, 160, 44, "sys.modules?", "the desk", "p");
    s += arr(364, 90, 556, 90, "g") + tag(460, 84, "yes: use it", "g") + card(560, 70, 140, 40, "bind name x", "g");
    s += arr(280, 116, 280, 156, "a") + note(290, 140, "no", "a");
    s += card2(200, 160, 160, 44, "finders", "meta_path", "a") + arr(364, 182, 396, 182, "a") + card2(400, 160, 124, 44, "store it", "on the desk", "b") + arr(528, 182, 556, 182, "a") + card2(560, 160, 140, 44, "run its code", "top to bottom", "b");
    s += arr(630, 156, 630, 114, "g");
    return s;
}, "Stored before it runs: a cycle meets a half-built module", "a"),
"t77-unwind": diagram("An Error Climbs to the First Matching Handler", 262, () => {
    let s = card2(230, 20, 260, 46, "parse('abc')", "int() raises ValueError", "r");
    s += arr(360, 70, 360, 90, "r") + card2(230, 94, 260, 46, "load()", "finally runs, no except", "a");
    s += arr(360, 144, 360, 164, "r") + card2(230, 168, 260, 46, "caller", "except ValueError takes it", "g");
    s += note(20, 46, "newest call", "w") + note(20, 194, "oldest call", "w") + note(510, 120, "cleanup on the way", "a") + note(510, 194, "search stops here", "g");
    return s;
}, "The error travels to callers and never returns to the failed line", "r"),
"t77-bracket": diagram("Every Way Out Passes Through Exit", 256, () => {
    let s = card(280, 18, 160, 34, "__enter__", "g") + arr(360, 56, 360, 76, "g");
    s += box(60, 80, 600, 60, "b") + pill(90, 96, 150, 30, "normal end", "g") + pill(285, 96, 150, 30, "return", "b") + pill(480, 96, 150, 30, "exception", "r");
    s += arr(165, 144, 300, 170, "g") + arr(360, 144, 360, 170, "b") + arr(555, 144, 420, 170, "r");
    s += card(280, 174, 160, 34, "__exit__", "a");
    return s;
}, "If enter returned, exit runs once, however the block ends", "a"),
"t77-lane": diagram("One Blocking Call Empties the Other Lane", 250, () => {
    let s = panel(14, 12, 340, 184, "await asyncio.sleep", "g");
    s += note(28, 76, "first") + card(84, 58, 60, 28, "start", "a") + card(148, 58, 126, 28, "asleep", "s") + card(278, 58, 62, 28, "end", "a");
    s += note(28, 130, "second") + card(160, 112, 90, 28, "runs", "g");
    s += mid(184, 172, "the gap is used", "g");
    s += panel(366, 12, 340, 184, "time.sleep", "r");
    s += note(380, 76, "first") + card(436, 58, 60, 28, "start", "a") + card(500, 58, 126, 28, "asleep", "r") + card(630, 58, 62, 28, "end", "a");
    s += note(380, 130, "second") + card(622, 112, 70, 28, "runs", "s");
    s += mid(536, 172, "second must wait", "r");
    return s;
}, "Only an await that pauses lets another task have the thread", "g"),
"t77-baton": diagram("The Kind of Work Decides the Picture", 288, () => {
    const lane = (y, label, k) => note(20, y + 19, label, "w");
    let s = lane(30, "I/O wait, GIL") + card(170, 30, 250, 24, "thread 1 waiting", "s") + card(200, 58, 250, 24, "thread 2 waiting", "s") + note(470, 62, "waits overlap", "g");
    s += lane(108, "compute, GIL") + card(170, 108, 130, 24, "thread 1", "a") + card(304, 136, 130, 24, "thread 2", "b") + note(470, 140, "take turns", "a");
    s += lane(186, "compute, free") + card(170, 186, 130, 24, "thread 1", "g") + card(170, 214, 130, 24, "thread 2", "g") + note(470, 218, "side by side", "g");
    return s;
}, "Changing one constraint redraws the rows: locks are still your job", "b"),
"t77-rooms": diagram("A Child Changes Its Own Copy", 232, () => {
    let s = panel(14, 12, 270, 164, "parent room", "b") + card(34, 62, 230, 34, "rows = ['rent']", "b") + card(34, 122, 230, 34, "gets back 2", "g");
    s += panel(436, 12, 270, 164, "child room", "p") + card(456, 62, 230, 34, "copy: ['rent']", "p") + card(456, 122, 230, 34, "['rent', 'coffee']", "a");
    s += arr(290, 79, 430, 79, "a") + mid(360, 70, "pickled bytes", "a") + arr(430, 139, 290, 139, "g") + mid(360, 130, "result", "g");
    s += arr(571, 100, 571, 118, "a");
    return s;
}, "Messages are copies: the parent's list still holds only 'rent'", "p"),
"t77-gate": diagram("Only the Gate Turns One World into the Other", 244, () => {
    let s = panel(14, 12, 190, 176, "str (text)", "g") + card(34, 70, 150, 36, "'€3'", "g") + mid(109, 136, "len 2");
    s += panel(516, 12, 190, 176, "bytes", "b") + card(532, 70, 158, 36, "e2 82 ac 33", "b") + mid(611, 136, "len 4");
    s += arr(210, 74, 510, 74, "a") + mid(360, 64, "encode('utf-8')", "a");
    s += arr(510, 102, 210, 102, "g") + mid(360, 120, "decode('utf-8')", "g");
    s += card(230, 144, 260, 34, "latin-1: 4 chars, wrong text", "r");
    return s;
}, "Decode on the way in and encode on the way out, naming the encoding", "a"),
"t77-strip": diagram("One Real Hour, Two Clock Hours", 232, () => {
    let s = note(20, 62, "UTC", "w") + note(20, 132, "Paris", "w");
    s += card(120, 42, 170, 34, "00:30", "b") + arr(296, 59, 444, 59, "a") + tag(370, 52, "+1 hour", "a") + card(450, 42, 170, 34, "01:30", "b");
    s += card(120, 112, 170, 34, "01:30 +0100", "g") + card(450, 112, 170, 34, "03:30 +0200", "g");
    s += arr(205, 80, 205, 108, "s") + arr(535, 80, 535, 108, "s");
    s += mid(370, 134, "02:30 never happens", "r");
    return s;
}, "The UTC strip is steady; only local labels jump or repeat", "g"),
    });

    /* Topic 78: Tips, Heuristics & Common Pitfalls */
    Object.assign(DIAGRAMS, {
"t78-silent": diagram("The Worst Traps Raise No Error", 296, () => {
    let s = txt(150, 22, "this line runs", C.muted, 10.4) + txt(392, 22, "you get", C.muted, 10.4) + txt(592, 22, "write instead", C.muted, 10.4);
    [["x = amounts.sort()", "x is None", "sorted(amounts)"],
     ["price = 3.20,", "a tuple", "price = 3.20"],
     ["seen = {}", "a dict", "seen = set()"],
     ["int(4.35 * 100)", "434", "round(4.35 * 100)"],
     ["[[0] * 2] * 3", "one row, 3 times", "a comprehension"]].forEach((r, i) => {
        const y = 34 + i * 40;
        s += card(30, y, 240, 30, r[0], "b") + arr(274, y + 15, 312, y + 15, "r") + card(316, y, 152, 30, r[1], "r") + arr(472, y + 15, 498, y + 15, "g") + card(502, y, 180, 30, r[2], "g");
    });
    return s;
}, "No traceback will point here: check the value, not only that it ran", "r"),
"t78-symptom": diagram("The Symptom Picks the First Command", 270, () => {
    let s = txt(140, 22, "what you see", C.muted, 10.4) + txt(500, 22, "try first", C.muted, 10.4);
    [["it raises", "read bottom up, then pdb.pm()", "r"],
     ["wrong value", "breakpoint() just before use", "a"],
     ["it hangs", "faulthandler stack dump", "p"],
     ["wrong module imported", "print module.__file__", "b"],
     ["slow", "measure: timeit or a profiler", "g"]].forEach((r, i) => {
        const y = 34 + i * 36;
        s += card(40, y, 200, 28, r[0], r[2]) + arr(244, y + 14, 312, y + 14, r[2]) + card(316, y, 370, 28, r[1], r[2]);
    });
    return s;
}, "Choose the tool from the symptom, not from your first guess", "a"),
"t78-perf-order": diagram("Check in This Order Before You Optimise", 246, () => {
    const steps = [["1 correct?", "right total", "g"], ["2 measured?", "find the slow part", "b"], ["3 less work?", "avoid repeats", "p"], ["4 container?", "set for lookups", "p"]];
    let s = "";
    steps.forEach((r, i) => {
        const x = 16 + i * 176;
        s += card2(x, 34, 148, 48, r[0], r[1], r[2]);
        if (i < 3) s += arr(x + 152, 58, x + 172, 58, "a");
    });
    s += arr(618, 86, 618, 122, "a");
    s += card2(544, 126, 148, 48, "5 tune lines", "last, and small", "a") + arr(540, 150, 366, 150, "a") + card2(214, 126, 148, 48, "measure again", "same input", "b");
    s += note(16, 144, "no gain, or output differs?", "r") + note(16, 160, "undo the change", "r");
    return s;
}, "Most of the gain comes from doing less work, so tune single lines last", "g"),
"t78-edges": diagram("One Short Function, Five Surprises", 306, () => {
    let s = card(16, 112, 200, 44, "sum(a) / len(a)", "p", 12) + mid(116, 176, "the naive average()", "");
    [["[]", "ZeroDivisionError", "r"],
     ["a generator", "TypeError: no len()", "r"],
     ["[Decimal, None]", "TypeError", "r"],
     ["[0.1, 0.2]", "0.15000000000000002", "a"],
     ["[1, Decimal nan]", "nan, no error", "a"],
     ["[Decimal 3.20]", "3.20", "g"]].forEach((r, i) => {
        const y = 16 + i * 39;
        s += card(300, y, 170, 30, r[0], "b") + arr(220, 134, 296, y + 15, "s") + arr(474, y + 15, 510, y + 15, r[2]) + card(514, y, 190, 30, r[1], r[2]);
    });
    return s;
}, "Loud failures are easy to find; drift and nan travel on silently", "a"),
    });

    /* Topic 79: Cheat Sheet, Templates & Where to Go Next */
    Object.assign(DIAGRAMS, {
"t79-pick-container": diagram("The Question You Ask Picks the Container", 308, () => {
    let s = card(20, 126, 190, 44, "What do you ask it?", "p");
    const rows = [["item number i?", "list", "amounts[2]", "b"], ["value for key k?", "dict", "totals['rent']", "g"], ["seen x before?", "set", "'tea' in seen", "a"], ["add, remove at ends?", "deque", "popleft()", "b"], ["smallest next?", "heapq", "heappop(h)", "g"]];
    rows.forEach((r, i) => {
        const y = 14 + i * 49;
        s += curve("M214 148 C250 148 240 " + (y + 18) + " 276 " + (y + 18), "s");
        s += card(280, y, 180, 36, r[0], "s") + arr(464, y + 18, 494, y + 18, r[3]);
        s += card(498, y, 80, 36, r[1], r[3]) + note(590, y + 22, r[2], "w");
    });
    return s;
}, "Start from the operation you repeat most, not from the data you have", "g"),
"t79-pick-concurrency": diagram("Waiting or Computing Picks the Tool", 290, () => {
    let s = card(250, 14, 220, 40, "Where does time go?", "p");
    s += arr(300, 56, 182, 98, "b") + tag(214, 76, "waiting", "b");
    s += arr(420, 56, 538, 98, "a") + tag(508, 76, "computing", "a");
    s += panel(14, 102, 336, 128, "Network, disk, another program", "b");
    s += card2(30, 146, 146, 46, "asyncio", "many waits", "b") + card2(188, 146, 146, 46, "threads", "blocking calls", "b");
    s += mid(182, 214, "set a limit and a timeout");
    s += panel(370, 102, 336, 128, "Pure Python loops", "a");
    s += card2(386, 146, 100, 46, "measure", "profile", "s") + arr(488, 169, 506, 169, "a") + card2(510, 146, 180, 46, "processes", "one per core", "a");
    s += mid(538, 214, "data is pickled across");
    return s;
}, "On the default build the GIL stops threads from computing in parallel", "a"),
"t79-command-path": diagram("One Install Turns a Folder into a Command", 270, () => {
    let s = panel(14, 14, 214, 150, "Your folder", "b");
    s += card(30, 62, 182, 34, "pyproject.toml", "b") + card(30, 112, 182, 34, "src/spendbook/", "b");
    s += arr(232, 89, 292, 89, "a") + mid(262, 76, "pip", "a");
    s += panel(296, 14, 190, 150, "In .venv", "p");
    s += card2(312, 62, 158, 46, "bin/spendbook", "small launcher", "p");
    s += mid(391, 138, "pip install -e .");
    s += arr(490, 85, 534, 85, "g");
    s += card2(538, 62, 168, 46, "cli.main()", "returns an int", "g");
    s += arr(622, 112, 622, 158, "g");
    s += card(538, 162, 168, 36, "exit status 0", "g");
    s += note(30, 194, "[project.scripts] names the command:");
    s += note(30, 212, 'spendbook = "spendbook.cli:main"', "w");
    return s;
}, "Editable install: change the source and the command sees it at once", "b"),
    });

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
