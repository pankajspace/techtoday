/* ==========================================================================
   React Stack Course - whiteboard SVG diagrams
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

    /* time bar with its label inside */
    const bar = (x, y, w, label, k = "b", h = 26, size = 10.4) => box(x, y, w, h, k, 5, 1.4) + txt(x + w / 2, y + h / 2 + 4, label, C.text, size);
    /* horizontal time axis with ticks: [[x, label], ...] */
    const axis = (y, x1, x2, ticks) => arr(x1, y, x2, y, "s") + ticks.map(([x, label]) => seg(x, y - 4, x, y + 4) + mid(x, y + 17, label, "", 9.4)).join("");

    const DIAGRAMS = {
        /* ---- Basic */
        "vite-dev-build": diagram("Vite — One File on Demand, or Everything Packed Once", 268, () => {
            let s = panel(14, 12, 336, 200, "npm run dev", "a");
            s += card2(30, 62, 96, 44, "Browser", "asks", "b") + arr(128, 76, 218, 76, "b") + mid(173, 68, "main.jsx?", "b", 9.4);
            s += card2(222, 62, 112, 44, "Vite server", "JSX → JS", "p") + arr(218, 96, 130, 96, "g") + mid(173, 112, "1 file", "g", 9.4);
            s += card(30, 138, 96, 32, "Card.jsx saved", "a", 10.2) + arr(128, 154, 218, 154, "a") + card(222, 138, 112, 32, "swap this file", "g", 10.8) + mid(182, 196, "the text in your form stays", "g");
            s += panel(370, 12, 336, 200, "npm run build", "p");
            ["main.jsx", "app.jsx", "card.jsx", "..."].forEach((f, i) => { s += card(386, 54 + i * 36, 84, 28, f, i === 3 ? "s" : "b", 10.4) + seg(472, 68 + i * 36, 494, 122, "s"); });
            s += card2(496, 98, 88, 48, "Rolldown", "pack, shrink", "p") + arr(586, 122, 602, 122, "p");
            return s + card2(606, 98, 92, 48, "dist/", "2-3 files", "g") + mid(626, 172, "index-a1b2.js", "g", 9.4);
        }, "Dev is fast because it does little. The build is slow once, so that every visitor is fast", "p"),

        "keys-index-id": diagram("Keys — Ann Leaves the List. Who Keeps the Typed Text?", 282, () => {
            const side = (x, title, k, rows, foot) => panel(x, 12, 336, 214, title, k) + mid(x + 82, 60, "before") + mid(x + 250, 60, "after") + rows.map(([key, name, text, key2, name2, text2, c], i) => {
                const y = 70 + i * 40;
                return card2(x + 16, y, 132, 34, `${key} ${name}`, `"${text}"`, i ? "b" : "s") + (key2 ? arr(x + 150, y + 17, x + 182, y + 17, c) + card2(x + 186, y, 132, 34, `${key2} ${name2}`, `"${text2}"`, c) : note(x + 160, y + 21, "removed", c));
            }).join("") + mid(x + 168, 210, foot, k);
            const first = side(14, "key = index", "r", [["0", "Ann", "call mum", "0", "Bob", "call mum", "r"], ["1", "Bob", "buy milk", "1", "Cem", "buy milk", "r"], ["2", "Cem", "read", "", "", "", "r"]], "names move up, the typed text stays");
            return first + side(370, "key = id", "g", [["7", "Ann", "call mum", "", "", "", "s"], ["8", "Bob", "buy milk", "8", "Bob", "buy milk", "g"], ["9", "Cem", "read", "9", "Cem", "read", "g"]], "the right row goes, the others are untouched");
        }, "An index names the place, an ID names the thing. Things move, so use the ID", "p"),

        "copy-path": diagram("Immutable Update — Only the Path to the Change Is New", 276, () => {
            const node = (x, y, label, k) => card(x, y, 116, 32, label, k, 10.6);
            let s = panel(14, 12, 336, 206, "old state (unchanged)", "s") + panel(370, 12, 336, 206, "new state", "g");
            s += seg(182, 86, 90, 114) + seg(182, 86, 256, 114) + seg(256, 148, 152, 172) + seg(256, 148, 284, 172);
            s += node(124, 54, "state", "b") + node(32, 116, 'filter: "all"', "b") + node(198, 116, "todos", "b") + node(92, 174, "todo 1", "b") + node(222, 174, "todo 2 open", "b");
            s += seg(538, 86, 446, 114) + seg(538, 86, 612, 114, "a") + seg(612, 148, 508, 172) + seg(612, 148, 640, 172, "a");
            return s + node(480, 54, "state", "a") + node(388, 116, 'filter: "all"', "s") + node(554, 116, "todos", "a") + node(448, 174, "todo 1", "s") + node(578, 174, "todo 2 done", "a");
        }, "Amber = 3 new objects on the path  •  slate = the same objects as before, so React can skip them", "a"),

        "effect-timeline": diagram("Effects — Every Setup Gets Exactly One Cleanup", 262, () => {
            const X = [40, 232, 424, 616];
            let s = ["room = music", "same room, new text", "room = travel", "component leaves"].map((l, i) => card(X[i] - 26, 14, i === 3 ? 116 : 148, 30, l, i === 1 ? "s" : i === 3 ? "r" : "p", 10.4)).join("");
            s += note(14, 84, "music", "b") + bar(70, 68, 356, "connected to music", "b") + note(14, 124, "travel", "g") + bar(432, 108, 186, "connected to travel", "g");
            s += seg(70, 48, 70, 164, "p", "3 4") + seg(429, 48, 429, 164, "p", "3 4") + seg(620, 48, 620, 164, "r", "3 4") + seg(280, 48, 280, 66, "s", "3 4");
            s += mid(70, 180, "setup(music)", "b", 9.8) + mid(280, 180, "nothing to do", "", 9.8) + mid(429, 180, "cleanup(music)", "r", 9.8) + mid(429, 196, "setup(travel)", "g", 9.8) + mid(630, 180, "cleanup(travel)", "r", 9.8);
            return s;
        }, "Setup and cleanup are a pair, like a light switch: at any time only one light is on"),

        "ui-function-of-state": diagram("UI = f(state) — One Function, Two Values, Two Screens", 228, () => {
            let s = mid(105, 26, "state: you change it") + mid(360, 26, "component: you write it") + mid(615, 26, "page: React updates it");
            s += card2(40, 40, 130, 46, "count = 3", "now", "b") + card2(40, 122, 130, 46, "count = 12", "later", "a");
            s += card2(266, 78, 188, 52, "CartBadge(count)", 'count > 9 ? "red" : "plain"', "p");
            s += arr(172, 66, 262, 92, "b") + arr(172, 142, 262, 116, "a") + arr(456, 92, 536, 66, "b") + arr(456, 116, 536, 142, "a");
            return s + card2(540, 40, 150, 46, "3 items", 'class "plain"', "g") + card2(540, 122, 150, 46, "12 items", 'class "red"', "g");
        }, "You never touch the page. Change the state, and the same function gives the new picture", "p"),

        "react-stack-layers": diagram("The Stack — React Draws the Screen, Other Tools Do the Rest", 272, () => {
            const libs = [["React Router", "URL to page"], ["TanStack Query", "server data"], ["Zustand / Redux", "shared state"], ["Hook Form + Zod", "big forms"], ["CSS tools", "Tailwind, CSS Modules"]];
            let s = note(18, 24, "libraries: each one is added when a real problem asks for it") + libs.map(([l, q], i) => card2(18 + i * 139, 32, 128, 44, l, q, "b")).join("");
            s += card2(18, 92, 684, 50, "React 19.3 + React DOM", "describe the screen for the current state: topics 1 to 13 use only this", "a");
            s += note(18, 164, "tools around it") + card2(18, 172, 220, 44, "Vite", "starts and builds the project", "p") + card2(250, 172, 220, 44, "Tests", "Vitest, Testing Library, Playwright", "p");
            return s + card2(482, 172, 220, 44, "Next.js", "runs React on the server too", "p");
        }, "React only does the UI. The rest is your choice, and you do not need all of it", "a"),

        "jsx-values-on-page": diagram("What { } Puts on the Page — 0 Is Shown, false Is Not", 258, () => {
            const rows = [['{"Buy"} or {3}', "Buy or 3", "g", "strings and numbers: shown"], ["{0}", "0", "a", "a number, so shown too"], ["{true} {false} {null}", "", "s", "nothing at all"], ['{["a", "b"]}', "ab", "g", "arrays: item by item"], ["{{ id: 7 }}", "error", "r", "a plain object: React stops"]];
            return mid(175, 22, "in the braces") + mid(424, 22, "on the page") + rows.map(([v, out, k, why], i) => {
                const y = 30 + i * 35;
                return card(40, y, 270, 27, v, i === 1 ? "a" : "b", 10.8) + arr(312, y + 13.5, 370, y + 13.5, k) + card(374, y, 100, 27, out || "(empty)", k, 10.8) + note(486, y + 17, why, k);
            }).join("");
        }, "The trap: count && <p/> gives 0 when count is 0, and React shows it. Write count > 0 && <p/>", "a"),

        "component-tree-props": diagram("A Screen Is a Tree — Data Goes Down, Requests Go Up", 290, () => {
            let s = seg(270, 36, 110, 36, "b") + arr(110, 36, 110, 102, "b") + arr(360, 58, 360, 102, "b") + seg(450, 36, 610, 36, "s") + arr(610, 36, 610, 102, "s");
            s += arr(335, 146, 290, 188, "b") + arr(385, 146, 430, 188, "b");
            s += card2(270, 14, 180, 44, "ProductPage", "owns user and products", "b");
            s += card2(40, 106, 140, 40, "Header", "user = Ada", "b") + card2(290, 106, 140, 40, "ProductList", "products = [p1, p2]", "b") + card2(540, 106, 140, 40, "Footer", "no props", "s");
            s += card2(205, 192, 140, 40, "ProductCard", "product = p1", "b") + card2(375, 192, 140, 40, "ProductCard", "product = p2", "b");
            s += curve("M 486 188 C 486 130, 440 120, 432 66", "a", "5 4");
            return s + note(40, 190, "data goes down", "b") + note(40, 205, "as props", "b") + note(532, 190, "a request goes up:", "a") + note(532, 205, "call onAdd(p2)", "a");
        }, "Follow the lines down to see who gets what. Follow a function call up to see who changed it", "a"),

        "children-frame": diagram("children — Card Draws the Frame, the Caller Fills It", 272, () => {
            const hole = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="none" stroke="${P.a[0]}" stroke-width="1.6" stroke-dasharray="6 5"/>`;
            let s = panel(14, 12, 320, 204, "the caller writes", "b") + panel(386, 12, 320, 204, "Card renders", "p");
            s += note(30, 62, '<Card title="Notebook">', "b") + card(46, 72, 256, 30, "<PriceTag amount={9.5} sale />", "a", 10.4) + card(46, 108, 256, 30, "<button>Buy</button>", "a", 10.4) + note(30, 158, "</Card>", "b") + mid(174, 196, "between the tags = children", "a");
            s += arr(338, 105, 382, 105, "a");
            s += box(402, 50, 288, 124, "p", 9) + card(416, 60, 260, 28, "h3: Notebook", "p", 10.8) + hole(416, 96, 260, 68) + card(428, 106, 114, 30, "9.50 EUR", "a", 10.8) + card(550, 106, 114, 30, "Buy", "a", 10.8) + mid(546, 154, "{children}", "a", 9.6);
            return s + mid(546, 196, "frame and title: Card  •  inside: the caller", "p");
        }, "Card knows about borders and titles, not about prices. So it fits any content", "p"),

        "variable-vs-state": diagram("A Variable Starts Again on Every Render. State Is Kept by React", 266, () => {
            const X = [250, 410, 570];
            let s = card(20, 14, 200, 30, "Counter() runs", "p", 10.8) + X.map((x, i) => card(x, 14, 120, 30, `call ${i + 1}`, "p", 10.8) + (i ? arr(x - 36, 29, x - 4, 29, "a") + mid(x - 21, 20, "click", "a", 9.4) : "")).join("");
            s += card2(20, 64, 200, 44, "let n = 0", "gone when the call ends", "s") + card2(20, 124, 200, 44, "useState(0)", "0 is only the first value", "p");
            X.forEach((x, i) => { s += card(x, 68, 120, 36, "n = 0", "s", 11.2) + card(x, 128, 120, 36, `count = ${i}`, "g", 11.2) + arr(x + 60, 182, x + 60, 168, "g"); });
            return s + bar(250, 184, 440, "React keeps it between calls: 0, then 1, then 2", "g");
        }, "The function runs from the top each time. Only what React keeps for it survives", "p"),

        "snapshot-queue": diagram("One Photo, Three Calls — Values Repeat, Functions Add Up", 278, () => {
            const side = (x, title, k, start, cellsTxt, why, result) => {
                let s = panel(x, 12, 336, 210, title, k) + card(x + 16, 50, 304, 28, start, "b", 10.6);
                cellsTxt.forEach((c, i) => {
                    const cx = x + 16 + i * 108;
                    s += card(cx, 108, 88, 32, c, "p", 11) + (k === "r" || !i ? arr(cx + 44, 80, cx + 44, 104, "b") : arr(cx - 18, 124, cx - 4, 124, "g"));
                });
                return s + mid(x + 168, 160, why, k) + card(x + 96, 172, 144, 32, result, k, 11.4);
            };
            return side(14, "setCount(count + 1), three times", "r", "photo of this render: count = 0", ["0 + 1", "0 + 1", "0 + 1"], "three times the same request: set to 1", "next count: 1")
                + side(370, "setCount(c => c + 1), three times", "g", "state when the handler ends: 0", ["0 → 1", "1 → 2", "2 → 3"], "each gets the result of the one before", "next count: 3");
        }, "Next value from the previous one? Hand over a function, not a number", "g"),

        "derive-dont-store": diagram("One State, Everything Else Calculated — Nothing Can Disagree", 262, () => {
            let s = card2(20, 14, 160, 44, 'query = "ap"', "the only state", "a") + card2(20, 130, 160, 44, "all (a prop)", "apple, grape, pear", "b");
            s += arr(182, 34, 506, 34, "a") + mid(344, 26, "passed down as it is", "a", 9.6);
            s += arr(182, 50, 246, 88, "a") + arr(182, 146, 246, 116, "b") + card2(250, 76, 190, 50, "filter while rendering", "visible = apple, grape", "p");
            s += arr(442, 100, 506, 100, "p") + arr(442, 116, 506, 160, "p");
            s += card2(510, 14, 190, 40, "Search", 'shows "ap"', "g") + card2(510, 80, 190, 40, "visible.length", "2 found", "g") + card2(510, 146, 190, 40, "Results", "apple, grape", "g");
            return s + mid(360, 200, "visible and the count are not state: there is nothing to keep in sync");
        }, "Before you write useState, ask: can I calculate this from what I already have?", "g"),

        "lift-state-up": diagram("Lifting State — The Query Moves to the Parent Both Children Share", 282, () => {
            let s = panel(14, 12, 336, 214, "before: Search keeps it", "r") + panel(370, 12, 336, 214, "after: Page owns it", "g");
            s += seg(162, 90, 100, 146) + seg(202, 90, 264, 146) + card2(122, 48, 120, 42, "Page", "no state", "s") + card2(30, 148, 140, 42, "Search", 'query = "ap"', "a") + card2(194, 148, 140, 42, "Results", "which query?", "r") + mid(182, 212, "Results cannot reach the state of Search", "r");
            s += arr(510, 90, 474, 144, "b") + curve("M 440 144 L 488 94", "a", "5 4") + arr(558, 90, 620, 144, "b");
            s += card2(478, 48, 120, 42, "Page", 'query = "ap"', "g") + card2(386, 148, 140, 42, "Search", 'shows "ap"', "b") + card2(550, 148, 140, 42, "Results", "2 hits", "b");
            return s + note(444, 114, "onQuery", "a", "end") + note(504, 132, "query", "b") + note(600, 114, "query", "b") + mid(538, 212, "one owner, two readers", "g");
        }, "List every component that reads a value. It lives in their closest common parent, no higher", "g"),

        /* ---- How React works */
        "reconcile-trees": diagram("Reconciliation — Same Type: Keep. Other Type: Rebuild", 290, () => {
            const line = (x1, y1, x2, y2, k) => seg(x1, y1, x2, y2, k || "s");
            let s = panel(14, 12, 250, 222, "on the screen (fibers)", "b") + panel(284, 12, 250, 222, "new description", "p");
            const tree = (o, a, b, c, ks) => line(o + 125, 84, o + 60, 110) + line(o + 125, 84, o + 190, 110) + line(o + 190, 142, o + 190, 170) + card(o + 75, 52, 100, 32, "div", ks[0]) + card(o + 14, 110, 92, 32, a, ks[1], 10.6) + card(o + 144, 110, 92, 32, b, ks[2], 10.6) + card(o + 144, 170, 92, 32, c, ks[3], 10.6);
            s += tree(14, 'h1 "Cart"', "section", "Note", ["b", "b", "b", "b"]) + tree(284, 'h1 "Cart 2"', "article", "Note", ["g", "g", "r", "r"]);
            s += note(548, 72, "div = div: keep", "g") + note(548, 122, "h1 = h1: keep,", "g") + note(548, 137, "change the text", "g") + note(548, 174, "section ≠ article:", "r") + note(548, 189, "rebuild it with", "r") + note(548, 204, "Note and its state", "r");
            return s;
        }, "Two rules instead of a perfect comparison: O(n) steps. The price: moved parts are rebuilt", "p"),

        "render-commit": diagram("One Update — What Happens Before and After the User Sees It", 274, () => {
            let s = panel(14, 12, 292, 140, "RENDER PHASE: may stop and start again", "p");
            s += card2(30, 62, 120, 48, "call components", "new description", "p") + arr(152, 86, 168, 86, "p") + card2(172, 62, 120, 48, "compare", "collect changes", "p") + mid(160, 138, "nothing has changed on the page", "");
            s += panel(322, 12, 384, 140, "COMMIT PHASE: in one go", "a");
            s += arr(308, 86, 334, 86, "a") + card2(338, 62, 108, 48, "change DOM", "one text", "a") + arr(448, 86, 460, 86, "a") + card2(464, 62, 128, 48, "useLayoutEffect", "measure here", "a") + arr(594, 86, 606, 86, "g") + card2(610, 62, 86, 48, "paint", "user sees it", "g");
            s += arr(653, 156, 653, 176, "b") + card2(566, 180, 140, 34, "useEffect", "connect, log", "b") + note(550, 201, "after painting, without delaying it", "b", "end");
            return s;
        }, "Rendering calculates and can be repeated. Committing changes the page and happens once", "p"),

        "hook-list": diagram("Hooks — Found by Order, Not by Name", 268, () => {
            const calls = ['useState("Ann")', "useState(30)", "useEffect(...)"], list = ['0: "Ann"', "1: 30", "2: [deps]"];
            let s = panel(14, 12, 336, 200, "every render: same order", "g") + panel(370, 12, 336, 200, "first call skipped by an if", "r");
            calls.forEach((c, i) => { s += card(30, 58 + i * 48, 134, 32, c, "p", 10.8) + arr(166, 74 + i * 48, 222, 74 + i * 48, "g") + card(226, 58 + i * 48, 108, 32, list[i], "g", 10.8); });
            s += card(386, 58, 134, 32, calls[0], "s", 10.8) + note(530, 78, "skipped");
            s += card(386, 106, 134, 32, calls[1], "p", 10.8) + card(386, 154, 134, 32, calls[2], "p", 10.8);
            list.forEach((c, i) => { s += card(584, 58 + i * 48, 108, 32, c, i === 2 ? "s" : "r", 10.8); });
            return s + arr(522, 120, 580, 84, "r") + arr(522, 168, 580, 132, "r") + mid(538, 204, 'age reads "Ann"', "r");
        }, "React only knows \"the 2nd call\". So hooks stand at the top level, never after an if or return", "p"),

        "race-lanes": diagram("A Race — The Slow Answer Arrives Last", 274, () => {
            let s = note(20, 34, "without cleanup", "r") + note(20, 60, "re") + bar(110, 44, 400, "request 1: 40 ms", "r") + note(20, 94, "react") + bar(190, 78, 110, "2: 10 ms", "b");
            s += arr(302, 91, 330, 91, "g") + note(336, 95, 'shows "react"', "g") + arr(512, 57, 540, 57, "r") + note(546, 61, 'overwrites with "re"', "r");
            s += seg(14, 118, 706, 118, "s", "2 5");
            s += note(20, 142, "with cleanup", "g") + note(20, 168, "re") + bar(110, 152, 76, "request 1", "s") + note(196, 169, "abort() or ignore = true", "a") + note(20, 202, "react") + bar(190, 186, 110, "2: 10 ms", "b") + arr(302, 199, 330, 199, "g") + note(336, 203, 'shows "react", and nothing comes later', "g");
            return s;
        }, "Answers may come in any order. Every run of the effect needs a way to be cancelled", "p"),

        "concurrent-lanes": diagram("Main Thread — A Slow List Blocks the Next Key, or Gives Way", 280, () => {
            let s = note(20, 34, "normal update", "r");
            s += bar(20, 58, 24, "a", "a") + bar(48, 58, 260, "render list (a): 300 ms", "r") + bar(312, 58, 24, "b", "a") + bar(340, 58, 260, "render list (b)", "b");
            s += arr(130, 108, 130, 88, "a") + note(138, 106, 'user types "b" ...', "a") + arr(324, 108, 324, 88, "r") + note(332, 106, "... and sees it only here", "r");
            s += seg(14, 124, 706, 124, "s", "2 5") + note(20, 148, "list in a transition", "g");
            s += bar(20, 168, 24, "a", "a") + [0, 1, 2].map((i) => bar(48 + i * 26, 168, 23, "", "s")).join("") + bar(128, 168, 24, "b", "a") + Array.from({ length: 10 }, (_, i) => bar(156 + i * 26, 168, 23, "", "b")).join("") + bar(418, 168, 60, "done", "g");
            return s + arr(140, 218, 140, 198, "a") + note(148, 216, '"b" appears at once, list (a) is thrown away', "a") + note(486, 185, "list (b) in slices of 5 ms", "b");
        }, "The work is not smaller. It is cut into slices, and urgent updates go first", "p"),

        "suspense-boundaries": diagram("Boundaries — Each Box Waits Alone, an Error Climbs to the Next Net", 296, () => {
            let s = box(14, 14, 330, 226, "r", 10) + note(28, 34, "ErrorBoundary: page", "r") + card(28, 46, 302, 28, "Header", "g", 10.8);
            s += box(28, 84, 302, 144, "p", 9) + note(40, 103, "Suspense 1", "p") + card(40, 112, 278, 30, "Article (200 ms)", "b", 10.8);
            s += box(40, 152, 278, 64, "p", 8) + note(52, 170, "Suspense 2", "p") + card(52, 177, 254, 30, "Comments (900 ms)", "b", 10.8);
            const time = (y, t, rows) => note(372, y + 19, t, "w", "start", 10.8) + rows.map(([l, k], i) => card(440 + i * 90, y, 84, 30, l, k, 10.2)).join("");
            s += note(372, 40, "what the user sees:");
            return s + time(56, "0 ms", [["Header", "g"], ["skeleton", "s"]]) + time(104, "200 ms", [["Header", "g"], ["Article", "g"], ["loading...", "s"]]) + time(152, "900 ms", [["Header", "g"], ["Article", "g"], ["Comments", "g"]]) + note(372, 219, "error", "w", "start", 10.8) + card(440, 200, 264, 30, "Could not load the page", "r", 10.2);
        }, "Comments fail and there is one net: the whole page goes. Hang a second net around them", "p"),

        /* ---- State and data */
        "state-homes": diagram("Where Does This Value Live? The First Yes Wins", 330, () => {
            const rows = [["Can I calculate it?", "const x = ...", "cart total"], ["Does the server own it?", "query cache", "products, user"], ["Belongs in a link?", "URL", "filter, page"], ["Only near neighbours?", "useState / parent", "menu is open"], ["Changes rarely?", "context", "theme, language"]];
            let s = rows.map(([q, a, e], i) => {
                const y = 12 + i * 46;
                return card(150, y, 190, 32, q, "p", 10.8) + arr(342, y + 16, 412, y + 16, "g") + mid(376, y + 10, "yes", "g", 9.4) + card(416, y, 130, 32, a, "g", 10.8) + note(558, y + 20, e) + (i < 4 ? arr(245, y + 33, 245, y + 43, "s") + note(254, y + 43, "no", "", "start", 9.4) : "");
            }).join("");
            s += arr(245, 229, 245, 239, "s") + note(254, 239, "no", "", "start", 9.4) + card(150, 242, 190, 32, "store with selectors", "a", 10.8) + note(352, 262, "canvas selection, player") + card(20, 12, 96, 32, "a value", "b", 10.8) + arr(118, 28, 146, 28, "b");
            return s;
        }, "The store is the last answer, not the first: after five questions little is left for it", "g"),

        "redux-loop": diagram("Redux — One Circle, Always in the Same Direction", 278, () => {
            let s = card2(24, 24, 140, 50, "Component", "2 in cart", "b") + arr(166, 49, 232, 49, "a") + mid(199, 40, "dispatch", "a", 9.4);
            s += card2(236, 24, 150, 50, "Action", '"cart/added"', "a") + arr(388, 49, 424, 49, "a") + card2(428, 24, 120, 50, "Middleware", "log, requests", "p") + arr(550, 49, 584, 49, "a") + card2(588, 24, 118, 50, "Reducer", "pure function", "p");
            s += arr(647, 76, 647, 140, "g") + note(638, 112, "new state", "g", "end") + card2(560, 144, 146, 50, "Store", "items: 2", "g") + arr(556, 169, 392, 169, "g") + mid(474, 160, "calls all selectors", "g", 9.4);
            s += card2(236, 144, 152, 50, "Selector", "items.length", "p") + arr(232, 169, 98, 169, "b") + mid(170, 160, "value changed?", "b", 9.4) + seg(94, 169, 94, 80, "b") + arr(94, 100, 94, 78, "b");
            return s + mid(360, 216, "the answer is the same: the component does not render", "");
        }, "Components say what happened. The reducer decides what it means. Nobody takes a short cut", "a"),

        "query-clocks": diagram("Two Clocks — staleTime 1 min, gcTime 5 min", 254, () => {
            const x = (m) => 60 + m * 82;
            let s = bar(x(0), 60, 82, "FRESH", "g", 34, 11) + bar(x(1), 60, 82, "STALE", "a", 34, 11) + bar(x(2), 60, 410, "INACTIVE: nobody uses it", "s", 34, 11) + bar(x(7), 60, 70, "removed", "r", 34, 10.4);
            s += axis(118, 44, 700, [[x(0), "0:00"], [x(1), "1:00"], [x(2), "2:00"], [x(7), "7:00"]]);
            s += mid(x(0) + 41, 28, "new reader:", "", 9.4) + mid(x(0) + 41, 42, "0 requests", "g", 9.8) + mid(x(1) + 46, 28, "shown at once,", "", 9.4) + mid(x(1) + 46, 42, "+1 request", "a", 9.8) + mid(x(4.5), 42, "comes back in time: shown at once, +1 request", "", 9.8);
            s += note(x(2) - 12, 172, "staleTime: must I check?", "g", "end") + note(x(2) + 12, 172, "last reader leaves: gcTime starts", "p") + arr(x(2), 176, x(2), 140, "p");
            return s;
        }, "staleTime decides about requests, gcTime about memory. You will change the first one often", "p"),

        "loader-waterfall": diagram("Loaders — The URL Is Known Before the First Component Runs", 286, () => {
            const x = (ms) => 150 + ms * 0.62;
            const row = (y, l, items) => note(20, y + 17, l) + items.map(([a, b, t, k]) => bar(x(a), y, x(b) - x(a) - 3, t, k, 24)).join("");
            let s = note(20, 28, "FETCH IN COMPONENTS", "r") + row(38, "code", [[0, 200, "JavaScript", "p"]]) + row(64, "layout", [[200, 400, "user", "b"]]) + row(90, "page", [[400, 600, "project", "b"]]) + row(116, "list", [[600, 800, "tasks", "b"]]) + note(x(800) + 6, 132, "800 ms", "r", "start", 9.8);
            s += seg(14, 150, 706, 150, "s", "2 5") + note(20, 168, "LOADERS", "g") + note(100, 168, "") + row(174, "code", [[0, 200, "JavaScript", "p"]]) + bar(x(200), 174, 124 - 3, "user", "b", 16, 9.6) + bar(x(200), 192, 121, "project", "b", 16, 9.6) + bar(x(200), 210, 121, "tasks", "b", 16, 9.6);
            return s + note(x(400) + 8, 205, "400 ms: everything is there", "g");
        }, "Components find out late what they need. A router can start all requests at once", "g"),

        /* ---- Server */
        "rendering-time": diagram("When Does the User See Something? One Page, One 800 ms Query", 300, () => {
            const x = (ms) => 120 + ms * 0.34;
            const row = (y, l, items) => note(20, y + 18, l, "w") + items.map(([a, b, t, k]) => bar(x(a), y, x(b) - x(a) - 2, t, k, 28, 9.8)).join("");
            let s = row(34, "CSR", [[0, 600, "white, then spinner", "s"], [600, 1600, "spinner: the query runs in the browser", "s"], [1600, 1730, "all", "g"]]);
            s += row(80, "SSR", [[0, 900, "white: the server waits for the query", "s"], [900, 1300, "visible", "a"], [1300, 1730, "clickable", "g"]]);
            s += row(126, "Streaming", [[0, 100, "", "s"], [100, 500, "shell visible", "a"], [500, 900, "shell works", "b"], [900, 1730, "everything", "g"]]);
            s += row(172, "SSG", [[0, 50, "", "s"], [50, 400, "visible", "a"], [400, 1730, "clickable, but the same for everybody", "g"]]);
            return s + axis(222, 116, 704, [[x(0), "0"], [x(500), "500 ms"], [x(1000), "1000 ms"], [x(1500), "1500 ms"]]);
        }, "Streaming does not make the query faster. It stops the rest of the page from waiting", "p"),

        "rsc-border": diagram("What Crosses the Border from Server to Browser?", 290, () => {
            let s = panel(14, 12, 330, 222, "SERVER", "p") + panel(430, 12, 276, 222, "BROWSER", "b") + [[14, 70], [104, 172], [206, 232]].map(([a, b]) => seg(387, a, 387, b, "a", "6 5")).join("");
            s += card(30, 56, 88, 34, "database", "s", 10.6) + card(30, 98, 88, 34, "markdown lib", "s", 10.2) + arr(120, 73, 152, 86, "p") + arr(120, 115, 152, 102, "p");
            s += card2(156, 70, 172, 46, "ProductList", "Server Component", "p") + card2(156, 172, 172, 46, "AddToCart", '"use client"', "a") + arr(242, 118, 242, 168, "a") + note(232, 148, "props { id: 7 }", "a", "end");
            s += arr(330, 93, 444, 93, "g") + mid(387, 84, "result", "g") + arr(330, 195, 444, 195, "a") + mid(387, 186, "code + props", "a", 9.8);
            return s + card2(448, 70, 242, 46, "<ul><li>Book ...", "finished, 0 kB of code", "g") + card2(448, 172, 242, 46, "<button>Add to cart", "2 kB of JavaScript, reacts to clicks", "a");
        }, "Database, secrets and big libraries stay behind. Whatever crosses can be read by the user", "a"),

        "server-function-gate": diagram("A Server Function Is a Public Door with Three Checks", 280, () => {
            let s = card2(20, 28, 124, 46, "your form", 'id 1, "Atlas"', "b") + card2(20, 128, 124, 46, "curl", 'id 1, "Hacked"', "r");
            s += arr(146, 51, 186, 80, "b") + arr(146, 151, 186, 122, "r") + mid(165, 106, "POST", "", 9.4);
            const steps = [["1 who?", "login", "p"], ["2 valid?", "schema", "p"], ["3 allowed?", "this object", "p"]];
            steps.forEach(([a, b, k], i) => { s += card2(190 + i * 112, 76, 98, 50, a, b, k) + arr(290 + i * 112, 101, i < 2 ? 298 + i * 112 : 526, 101, "g"); s += arr(239 + i * 112, 128, 239 + i * 112, 172, "r"); });
            s += card(190, 176, 322, 32, "return { error }  -  nothing was changed", "r", 10.8);
            return s + card2(530, 28, 176, 46, "UPDATE product 1", "then updateTag", "g") + seg(530, 101, 618, 101, "g") + arr(618, 101, 618, 78, "g") + mid(618, 122, "only after all three", "g");
        }, "The checks stand inside the function, because the page around it can be left out", "r"),

        "ppr-anatomy": diagram("One Page, Three Strategies — /products/7", 296, () => {
            let s = box(20, 16, 300, 222, "s", 10) + card(34, 30, 272, 30, "menu, layout", "b", 10.8) + card2(34, 70, 272, 56, "Book, 9 EUR", "getProduct(7) with \"use cache\"", "g");
            s += `<rect x="34" y="138" width="272" height="48" rx="7" fill="none" stroke="${P.a[0]}" stroke-width="1.6" stroke-dasharray="6 5"/>` + mid(170, 158, "Cart: 3", "a", 11) + mid(170, 174, "reads cookies()", "a", 9.4) + card(34, 196, 272, 28, "footer", "b", 10.8);
            s += note(350, 50, "static: made while building", "b") + note(350, 95, "cached: renewed every hour,", "g") + note(350, 110, "or at once with updateTag", "g") + note(350, 158, "dynamic: a hole with a fallback,", "a") + note(350, 173, "filled for each visitor", "a");
            s += axis(214, 350, 696, [[372, "0 ms"], [440, "20 ms"], [640, "120 ms"]]) + mid(440, 203, "shell", "g") + mid(640, 203, "cart", "a");
            return s;
        }, "The shell comes from the cache at once. The personal hole follows in the same response", "g"),

        "board-layers": diagram("Task Board — What I See = Server State + My Open Moves", 276, () => {
            let s = card2(20, 24, 150, 48, "Server", "one order, versions", "p") + arr(172, 48, 246, 48, "p") + mid(209, 38, "socket", "p", 9.4);
            s += card2(250, 24, 190, 48, "query cache", "42: todo   7: review", "b") + card2(250, 128, 190, 48, "open moves", "42 → done (no answer yet)", "a");
            s += arr(442, 48, 508, 88, "b") + arr(442, 152, 508, 112, "a") + card2(512, 76, 190, 48, "I see", "42: done   7: review", "g");
            s += card2(20, 128, 150, 48, "I drag card 42", "drop", "a") + arr(172, 152, 246, 152, "a") + mid(209, 142, "1. at once", "a", 9.4);
            s += curve("M 330 126 C 300 100, 240 96, 110 78", "a", "5 4") + mid(176, 113, "2. POST /moves", "a", 9.4) + mid(345, 200, "3. confirmed or refused: the move is taken away", "");
            return s;
        }, "A reload replaces the server state only. My move lies on top, so nothing jumps back", "g"),

        /* ---- Forms, refs, hooks, context, routing, server data */
        "controlled-vs-uncontrolled": diagram('Who Remembers the Text? Type "a" Into an Input', 304, () => {
            let s = panel(14, 12, 336, 236, "controlled: state remembers", "b") + panel(370, 12, 336, 236, "uncontrolled: the browser remembers", "p");
            s += card(92, 52, 180, 30, 'you type "a"', "a") + arr(182, 84, 182, 98, "a") + card(92, 102, 180, 30, 'onChange → setName("a")', "b", 10.8);
            s += arr(182, 134, 182, 148, "b") + card(92, 152, 180, 30, 'state name = "a"', "b") + arr(182, 184, 182, 198, "b") + card(92, 202, 180, 30, 'render: value="a"', "g");
            s += card(448, 52, 180, 30, 'you type "a"', "a") + arr(538, 84, 538, 98, "a") + card(448, 102, 180, 30, 'the input keeps "a"', "p");
            s += arr(538, 134, 538, 148, "s", "5 4") + mid(590, 144, "later: submit", "") + card(448, 152, 180, 30, "new FormData(form)", "p") + arr(538, 184, 538, 198, "p") + card(448, 202, 180, 30, '{ name: "a" }', "g");
            return s;
        }, "React sees every key on the left. On the right it sees the values only when you read them", "a"),

        "ref-vs-state": diagram("Two Kinds of Memory — Only State Draws the Screen", 290, () => {
            let s = card2(20, 84, 156, 56, "Clear is clicked", "clear() runs", "a");
            s += arr(178, 98, 236, 52, "g") + arr(178, 112, 236, 115, "s") + arr(178, 126, 236, 188, "b");
            s += card2(240, 24, 196, 50, 'setText("")', "state", "g") + arr(438, 49, 492, 49, "g") + card2(496, 24, 204, 50, "new render", "the input is empty", "g");
            s += card2(240, 91, 196, 50, "clicks.current += 1", "ref: { current: 1 }", "s") + arr(438, 116, 492, 116, "s") + card2(496, 91, 204, 50, "no render", "the screen stays", "s");
            s += card2(240, 164, 196, 50, "input.current.focus()", "ref to the element", "b") + arr(438, 189, 492, 189, "b") + card2(496, 164, 204, 50, "real <input>", "the cursor is in it", "b");
            return s + mid(360, 234, "the ref box is the same object in every render, so it is always up to date", "");
        }, "The user must see it: state. Only your code needs it: ref", "a"),

        "hook-shares-logic": diagram("Custom Hook — Components Share the Code, Not the State", 286, () => {
            let s = card2(230, 18, 260, 54, "function useCounter()", "one piece of code with useState", "p");
            s += curve("M 300 74 C 290 104, 200 90, 184 118", "p") + curve("M 420 74 C 430 104, 520 90, 536 118", "p");
            s += mid(218, 90, "call", "p", 9.4) + mid(502, 90, "call", "p", 9.4);
            s += panel(60, 122, 250, 104, "<Likes />", "b") + panel(410, 122, 250, 104, "<Cart />", "g");
            s += card(100, 164, 170, 34, "its own count = 3", "b") + card(450, 164, 170, 34, "its own count = 1", "g");
            return s + mid(185, 216, "click here: 3 → 4", "a") + mid(535, 216, "stays 1", "") ;
        }, "Every call gets fresh state. To share one value, lift the state up or use context", "p"),

        "context-skips-levels": diagram('Context — The Value "dark" Reaches Button Without Props', 298, () => {
            let s = panel(14, 12, 336, 236, "props: hand it down level by level", "s") + panel(370, 12, 336, 236, "context: offer it once", "g");
            const L = [["<App>", "has theme"], ["<Page theme>", "only passes it on"], ["<Sidebar theme>", "only passes it on"], ["<Button theme>", "uses it"]];
            s += L.map(([n, w], i) => {
                const y = 52 + i * 47;
                return card2(40, y, 150, 36, n, w, i === 0 ? "b" : i === 3 ? "g" : "a") + (i < 3 ? arr(115, y + 37, 115, y + 45, "a") : "") + (i ? note(202, y + 22, 'theme="dark"', "a") : "");
            }).join("");
            const R = [['<ThemeContext value="dark">', "g", ""], ["<Page />", "s", "no theme prop"], ["<Sidebar />", "s", "no theme prop"], ["<Button />", "g", ""]];
            s += R.map(([n, k], i) => {
                const y = 52 + i * 47;
                return card(394, y, 200, 36, n, k, 10.8) + (i < 3 ? seg(494, y + 36, 494, y + 47, "s") : "");
            }).join("");
            s += curve("M 596 70 C 668 80, 668 200, 598 210", "g") + note(696, 118, '"dark"', "g", "end") + mid(494, 243, 'useContext → "dark"', "g", 9.4);
            return s;
        }, "Fewer props in the middle. But every reader renders again when the value changes", "g"),

        "nested-route-outlet": diagram("/products/7 — The Layout Stays, the Outlet Is Filled", 296, () => {
            let s = card(20, 14, 260, 32, "URL: /products/7", "a") + arr(150, 48, 150, 60, "a");
            s += panel(20, 64, 260, 178, "routes", "p");
            s += card(36, 102, 228, 28, '"/"  →  Layout', "a", 10.8) + card(60, 138, 204, 28, "index  →  Home", "s", 10.8) + card(60, 172, 204, 28, '"products/:id"  →  Product', "a", 10.8) + card(60, 206, 204, 28, '"*"  →  NotFound', "s", 10.8);
            s += panel(360, 14, 340, 228, "screen: Layout", "b") + card(382, 56, 296, 34, "menu: Home   Book", "b");
            s += box(382, 104, 296, 122, "s") + mid(530, 124, "<Outlet />", "") + card2(410, 136, 240, 62, "Product", 'useParams().id = "7"', "g");
            s += arr(266, 116, 356, 73, "a") + arr(266, 186, 406, 168, "g") + mid(320, 190, "fills", "g");
            return s;
        }, "The parent route draws the frame, the child fills the hole. The page is not reloaded", "b"),

        "query-shared-cache": diagram('Two Components, One Key ["user"], One Request', 292, () => {
            let s = card2(20, 20, 196, 46, "<Header />", 'useQuery(["user"])', "b") + card2(20, 100, 196, 46, "<Profile />", 'useQuery(["user"])', "b");
            s += arr(218, 43, 292, 72, "b") + arr(218, 123, 292, 96, "b");
            s += card2(296, 58, 160, 50, "cache", 'entry ["user"]', "a") + arr(458, 83, 552, 83, "p") + mid(505, 73, "once", "p") + card2(556, 58, 144, 50, "GET /user", "server", "p");
            s += note(20, 174, "later, you return to the browser tab:", "w");
            s += card2(20, 186, 196, 46, "1. show cached user", "at once", "g") + arr(218, 209, 258, 209, "g") + card2(262, 186, 196, 46, "2. GET /user", "in the background", "p") + arr(460, 209, 500, 209, "p") + card2(504, 186, 196, 46, "3. update the screen", "only if different", "g");
            return s;
        }, "The key is the address in the cache: same key, same data, one request", "a"),

        /* ---- Identity, memo, actions, activity */
        "state-by-place": diagram("Ann Has Score 3. Now Show Bob — Whose Score Is It?", 292, () => {
            const col = (x, title, code, k) => panel(x, 12, 222, 224, title, k) + mid(x + 111, 58, code, "", 9.4);
            let s = col(14, "one place", "isAnn ? <Score/> : <Score/>", "r") + col(249, "two places", "{a && <Score/>}{!a && …}", "g") + col(484, "one place, two keys", 'key="ann" / key="bob"', "g");
            s += card2(40, 74, 170, 44, "place 1: Ann", "score 3", "b") + arr(125, 120, 125, 160, "r") + mid(166, 144, "same type", "r", 9.4) + card2(40, 164, 170, 44, "place 1: Bob", "score 3 (Ann's!)", "r");
            s += card2(260, 74, 96, 44, "place 1: Ann", "score 3", "b") + card(364, 74, 96, 44, "place 2: -", "s", 10.4) + card(260, 164, 96, 44, "place 1: -", "s", 10.4) + card2(364, 164, 96, 44, "place 2: Bob", "score 0", "g");
            s += arr(308, 120, 308, 160, "s", "4 3") + arr(412, 120, 412, 160, "g");
            s += card2(510, 74, 170, 44, "key ann: Ann", "score 3", "b") + arr(595, 120, 595, 160, "g") + mid(636, 144, "new key", "g", 9.4) + card2(510, 164, 170, 44, "key bob: Bob", "score 0", "g");
            return s + mid(125, 226, "state is kept", "r") + mid(360, 226, "Ann removed, Bob new", "g") + mid(595, 226, "Ann removed, Bob new", "g");
        }, "State belongs to type + position + key, not to the name you pass in a prop", "a"),

        "memo-prop-compare": diagram("memo — One New Function Is Enough to Render Again", 290, () => {
            const row = (y, title, code, cmp, ck, end, ek) => note(20, y, title, "w") + card2(20, y + 10, 230, 52, "onSelect", code, ck) + arr(252, y + 36, 292, y + 36, ck) +
                card2(296, y + 10, 220, 52, "memo compares props", cmp, "p") + arr(518, y + 36, 558, y + 36, ek) + card2(562, y + 10, 138, 52, end, ek === "r" ? "work again" : "old result", ek);
            return row(24, "inline arrow: the parent renders again", "() => select(item.id)", "item same, onSelect new", "r", "Row renders", "r") +
                row(128, "useCallback or the compiler", "same function as before", "item same, onSelect same", "g", "Row skipped", "g") +
                mid(360, 214, "the comparison is Object.is, prop by prop", "") ;
        }, "memo helps only when every prop is equal: component and props work as a team", "a"),

        "action-phases": diagram("One Save — The Four Phases of an Action", 288, () => {
            let s = card2(16, 30, 150, 52, "1. click Save", "action starts", "a") + arr(168, 56, 194, 56, "a");
            s += card2(198, 30, 150, 52, "2. isPending true", '"Saving..."', "a") + arr(350, 56, 376, 56, "a");
            s += card2(380, 30, 150, 52, "3. await server", "saveToServer(data)", "p") + arr(532, 56, 558, 56, "p");
            s += card2(562, 30, 142, 52, "4. it ends", "isPending false", "g");
            s += arr(455, 84, 455, 116, "p") + mid(455, 132, "how does fn end?", "p");
            s += arr(400, 142, 260, 162, "g") + arr(510, 142, 594, 162, "r");
            s += card2(70, 166, 376, 52, "return { ok } or { error }", "it becomes state, and the form fields are reset", "g");
            s += card2(486, 166, 218, 52, "throw", "error boundary, no reset", "r");
            return s + mid(360, 234, "useActionState: a second click waits until the first call has finished", "");
        }, "Return expected errors as data. Give fields a defaultValue so typed text survives", "a"),

        "hide-three-ways": diagram("Close the Panel — What Survives?", 270, () => {
            const rows = [["{open && <Panel />}", ["lost", "r"], ["cleaned up", "g"], ["freed", "g"]], ["<div hidden={!open}>", ["kept", "g"], ["keep running", "r"], ["still used", "a"]], ['<Activity mode="hidden">', ["kept", "g"], ["cleaned up", "g"], ["still used", "a"]]];
            let s = mid(130, 26, "how you hide it", "w") + mid(324, 26, "state", "w") + mid(478, 26, "effects", "w") + mid(632, 26, "memory", "w");
            s += rows.map(([code, ...v], i) => {
                const y = 40 + i * 56;
                return card(20, y, 220, 40, code, i === 2 ? "a" : "b", 10.8) + v.map(([t, k], j) => card(254 + j * 154, y, 140, 40, t, k)).join("");
            }).join("");
            return s;
        }, "Activity is the mix you usually want: the state stays, the background work stops", "a"),

        "store-selectors": diagram("One setState — Only the Selector Whose Value Changed Renders", 290, () => {
            let s = card2(20, 96, 168, 52, "setState", "{ open: true }", "a") + arr(190, 122, 222, 122, "a");
            s += card2(226, 96, 150, 52, "store", "items, open, user", "p") + mid(301, 172, "tells every subscriber", "p");
            const rows = [["s.items.length", "0 → 0", "Badge skipped", "s", 30], ["s.open", "false → true", "Panel renders", "g", 100], ["s.user.name", "Ann → Ann", "Header skipped", "s", 170]];
            return s + rows.map(([sel, value, end, k, y]) =>
                arr(378, 122, 418, y + 26, k === "g" ? "a" : "s") + card2(422, y, 134, 52, sel, value, k === "g" ? "a" : "b") + arr(558, y + 26, 576, y + 26, k) + card(580, y + 6, 124, 40, end, k, 10.4)).join("");
        }, "Each selector runs again; a component renders only if its selected value is different", "a"),

        "immer-draft": diagram("Immer — You Change a Draft, It Builds the New State", 280, () => {
            let s = panel(14, 12, 200, 212, "state (frozen)", "b") + panel(260, 12, 200, 212, "draft (a recording)", "a") + panel(506, 12, 200, 212, "new state", "g");
            s += card(34, 58, 160, 34, "user: Ann", "b") + card(34, 112, 160, 34, "item A", "b") + card(34, 166, 160, 34, "item B: open", "b");
            s += mid(360, 66, "your line in the reducer:", "w") + card(276, 84, 168, 34, "items[1].done=true", "a", 10.4) + mid(360, 148, "Immer notes the write", "a") + mid(360, 166, "the state itself", "") + mid(360, 182, "is never touched", "");
            s += card(526, 58, 160, 34, "user: Ann (same)", "s", 10.8) + card(526, 112, 160, 34, "item A (same)", "s", 10.8) + card(526, 166, 160, 34, "item B': done", "g");
            return s + arr(216, 129, 256, 129, "a") + arr(462, 129, 502, 129, "g");
        }, "Only the changed path is copied (the object, items, item B); the rest is shared", "g"),

        "rtk-query-tags": diagram("RTK Query Tags — A Write Makes the Read Load Again", 290, () => {
            let s = card2(20, 30, 190, 52, "getTodos", 'providesTags: ["Todo"]', "b") + card2(510, 30, 190, 52, "addTodo('write')", 'invalidatesTags: ["Todo"]', "a");
            s += card2(265, 30, 190, 52, 'tag "Todo"', "the link", "p");
            s += arr(212, 56, 261, 56, "b") + arr(508, 56, 459, 56, "a") + mid(484, 46, "success", "a", 9.4);
            s += card2(510, 148, 190, 52, "server", "POST /todos", "a") + arr(605, 84, 605, 144, "a");
            s += card2(20, 148, 190, 52, "cache reloads", "GET /todos", "g") + curve("M 320 84 C 310 140 270 172 214 174", "g") + mid(354, 140, "read is stale", "g");
            return s + mid(115, 222, "['read'] → ['read', 'write']", "g") + mid(360, 222, "no component calls refetch", "");
        }, "Queries provide a tag, mutations invalidate it: the matching data reloads by itself", "g"),

        "schema-two-guards": diagram("One Zod Schema — Checked in the Browser and Again on the Server", 290, () => {
            let s = card2(245, 14, 230, 52, "schema.js", "mail: email, age: at least 18", "p");
            s += panel(14, 92, 336, 140, "browser: comfort", "b") + panel(370, 92, 336, 140, "server: safety", "g");
            s += curve("M 243 40 C 170 40 130 56 130 88", "p", "5 4") + curve("M 477 40 C 550 40 590 56 590 88", "p", "5 4");
            s += card(30, 138, 90, 36, 'age "17"', "a") + arr(122, 156, 140, 156, "a") + card(144, 138, 76, 36, "schema", "p", 10.8) + arr(222, 156, 240, 156, "r") + card(244, 138, 90, 36, "message", "r", 10.8);
            s += mid(182, 208, "quick help; can be skipped", "b");
            s += card(386, 138, 90, 36, "request", "a", 10.8) + arr(478, 156, 496, 156, "a") + card(500, 138, 76, 36, "schema", "p", 10.8) + arr(578, 156, 596, 156, "g") + card(600, 138, 90, 36, "400 / save", "g", 10.4);
            return s + mid(538, 208, "cannot be skipped", "g");
        }, "Write the rules once. The browser check helps the user, the server check protects the data", "p"),

        "offset-vs-cursor": diagram("A New Row Arrives — Offset Repeats C, the Cursor Does Not", 294, () => {
            const row = (y, list, hl) => cells(list, 190, y, 52, { hl });
            let s = note(20, 36, "page 1: offset 0", "b") + row(16, ["E", "D", "C", "B", "A"], { 0: "a", 1: "a", 2: "a" }) + note(470, 36, "you got E D C", "a");
            s += note(20, 90, "then F arrives on top", "p") + row(70, ["F", "E", "D", "C", "B", "A"], { 0: "p" });
            s += seg(20, 116, 700, 116, "s", "3 4");
            s += note(20, 150, "page 2: offset 3", "r") + row(130, ["F", "E", "D", "C", "B", "A"], { 0: "s", 1: "s", 2: "s", 3: "r", 4: "a", 5: "a" }) + note(516, 150, "C shown twice", "r");
            s += note(20, 206, 'page 2: after "C"', "g") + row(186, ["F", "E", "D", "C", "B", "A"], { 0: "s", 1: "s", 2: "s", 3: "p", 4: "g", 5: "g" }) + note(516, 206, "B A, correct", "g");
            return s + mid(372, 236, "purple C = the bookmark", "p");
        }, "An offset counts places, a cursor names a row. New rows move places, not rows", "g"),

        "union-vs-optional": diagram("Props Types — Optional Fields Allow Nonsense, a Union Does Not", 298, () => {
            let s = panel(14, 12, 336, 228, "type A: optional fields", "r") + panel(370, 12, 336, 228, "type B: discriminated union", "g");
            s += card(34, 54, 296, 30, "loading: boolean", "b") + card(34, 90, 296, 30, "error?: string", "b") + card(34, 126, 296, 30, "data?: User", "b");
            s += card2(34, 176, 296, 48, '{ loading: true, error: "x", data: ann }', "allowed: what should the screen show?", "r");
            s += card(390, 54, 296, 30, 'status: "loading"', "b") + card(390, 90, 296, 30, 'status: "error"  + error', "b") + card(390, 126, 296, 30, 'status: "ready"  + data', "b");
            return s + card2(390, 176, 296, 48, '{ status: "loading", data: ann }', "type error before the code runs", "g");
        }, "status decides which other fields exist, so impossible screens cannot be written", "g"),

        "pattern-openness": diagram("Tabs Three Ways — Who Decides, the Component or the Caller?", 280, () => {
            const rows = [[20, "one component", "<Tabs items={list} />", "content only", "easy to call, hard to adapt", "b"], [90, "compound parts", "<Tabs><TabList><Tab/>…", "order and layout", "parts share state by context", "a"], [160, "headless hook", "useTabs()", "all markup, styles", "you get behaviour only", "p"]];
            return rows.map(([y, name, code, what, sub, k]) =>
                card2(20, y, 270, 54, name, code, k) + arr(292, y + 27, 326, y + 27, k) + card2(330, y, 250, 54, "caller decides: " + what, sub, k)).join("") +
                arr(644, 30, 644, 208, "g") + mid(644, 224, "more freedom", "g") + mid(650, 20, "more work", "g");
        }, "Open the component only as far as callers need; every step gives them more to write", "a"),

        "button-variants": diagram('Variants — <Button intent="ghost" size="sm"> Picks One per Row', 290, () => {
            let s = note(20, 44, "base", "b") + card(90, 24, 440, 32, "inline-flex rounded-card font-medium", "a", 10.8) + note(548, 44, "always added", "");
            s += note(20, 104, "intent", "b") + card(90, 84, 200, 32, "primary: bg-brand text-white", "s", 10.2) + card(302, 84, 228, 32, "ghost: bg-transparent text-brand", "a", 10.2) + note(548, 104, 'intent="ghost"', "a");
            s += note(20, 164, "size", "b") + card(90, 144, 200, 32, "sm: h-8 px-3 text-sm", "a", 10.2) + card(302, 144, 228, 32, "md: h-10 px-4", "s", 10.2) + note(548, 164, 'size="sm"', "a");
            s += arr(310, 180, 310, 196, "g");
            return s + card(40, 200, 640, 32, "inline-flex rounded-card font-medium bg-transparent text-brand h-8 px-3 text-sm", "g", 10.8);
        }, "Class names are written out whole in one table, so the Tailwind build can find them", "p"),

        "a11y-div-button": diagram("Same X on Screen — A div Gives Nothing, a button Gives It All", 282, () => {
            const side = (x, title, k, code, rows, k2) => panel(x, 12, 336, 214, title, k) + card(x + 20, 52, 296, 30, code, "b", 10.4) +
                rows.map(([q, a], i) => note(x + 24, 112 + i * 32, q) + card(x + 168, 94 + i * 32, 148, 27, a, k2, 10.4)).join("");
            return side(14, "clickable div", "r", "<div onClick>X</div>", [["Tab reaches it?", "no"], ["Enter / Space?", "nothing"], ["screen reader", '"X"']], "r") +
                side(370, "real button", "g", '<button aria-label="Close dialog">X', [["Tab reaches it?", "yes"], ["Enter / Space?", "clicks"], ["screen reader", "Close dialog, button"]], "g");
        }, "Use the real element first: focus, keys and the role come free, you only add the name", "g"),

        "which-query": diagram("Testing Library — Which Query? Ask What You Expect", 290, () => {
            let s = card2(245, 16, 230, 48, "is the element there?", "choose by what you expect", "p");
            s += arr(300, 66, 130, 110, "b") + arr(360, 66, 360, 110, "a") + arr(420, 66, 590, 110, "g");
            s += mid(178, 84, "yes, now", "b") + mid(406, 96, "it must not be", "a") + mid(552, 84, "later", "g");
            s += card2(30, 114, 200, 52, "getByRole", "not found: throws", "b") + card2(260, 114, 200, 52, "queryByRole", "not found: null", "a") + card2(490, 114, 200, 52, "findByRole", "await, up to 1 second", "g");
            s += card(30, 188, 200, 32, '"Log in" button', "b", 10.8) + card(260, 188, 200, 32, "form is gone", "a", 10.8) + card(490, 188, 200, 32, '"Hello Ann" appears', "g", 10.8);
            return s + seg(130, 168, 130, 186, "b") + seg(360, 168, 360, 186, "a") + seg(590, 168, 590, 186, "g");
        }, "getBy for now, queryBy for absence, findBy for after a request", "g"),

        /* ---- Advanced: testing to tips */
        "e2e-auto-wait": diagram('Waiting — Ask Again Until "2 items" Is There', 264, () => {
            let s = note(20, 34, "page shows", "b") + bar(120, 20, 328, '"Loading..."', "s") + bar(452, 20, 248, '"2 items"  (from 60 ms)', "g");
            s += note(20, 96, "look once", "r") + card(120, 76, 118, 32, "0 ms: FAIL", "r", 10.8) + note(250, 96, "too early, never looks again");
            s += note(20, 166, "keep asking", "a");
            for (let i = 0; i < 6; i++) s += card(120 + i * 55, 146, 49, 32, `${i * 10}`, "a", 10.6) + mid(144 + i * 55, 194, "not yet", "", 9.4);
            s += card(452, 146, 88, 32, "60: PASS", "g", 10.8) + note(552, 166, "stops asking", "g");
            return s + seg(450, 52, 450, 144, "g", "4 4");
        }, "Never sleep a fixed time: assert what you expect and let Playwright retry until the limit", "a"),

        "debug-backwards": diagram('Cart Shows "1 item" — Walk Back Until the Value Is Right', 250, () => {
            let s = mid(360, 30, "data flows this way: two clicks on Add, so 2 is expected", "", 10.4) + arr(180, 44, 540, 44, "s");
            const steps = [[20, "event", "Add × 2", "right", "g"], [200, "state", "items.length 2", "right: stop here", "g"], [380, "prop", "count = 1", "wrong", "r"], [560, "screen", '"1 item"', "wrong: start here", "r"]];
            steps.forEach(([x, name, value, verdict, k]) => { s += card2(x, 72, 140, 52, name, value, k) + mid(x + 70, 144, verdict, k); });
            s += curve("M 630 154 C 610 180, 480 180, 456 154", "a") + curve("M 444 154 C 420 180, 300 180, 276 154", "a");
            return s + mid(360, 192, "the bug sits between state and prop: the code that computes count", "a");
        }, "Follow the data backwards and stop at the last place where it is still right", "a"),

        "hydration-compare": diagram("Hydration — Same First Render Keeps the HTML, Else Rebuild", 292, () => {
            const side = (x, k, title, client, verdict, act, after) => panel(x, 12, 336, 222, title, k) +
                card2(x + 20, 52, 132, 44, "server HTML", "<button>5</button>", "b") + card2(x + 184, 52, 132, 44, "client renders", client, k === "g" ? "b" : "r") +
                arr(x + 86, 98, x + 146, 118, "p") + arr(x + 250, 98, x + 190, 118, "p") + card(x + 108, 120, 120, 30, verdict, k, 11) +
                arr(x + 168, 152, x + 168, 162, k) + card(x + 30, 166, 276, 28, act, k, 10.6) + mid(x + 168, 218, after, k);
            return side(14, "g", "server 5, browser 5", "<button>5</button>", "equal", "keep the HTML, attach onClick", "after a click: 6, same button node") +
                side(370, "r", "server 5, browser 7", "<button>7</button>", "different", "throw it away, render again", "after a click: 8, a new button node");
        }, "Both sides must render the same thing first; browser-only values come afterwards", "g"),

        "app-router-nesting": diagram("/products/7 — Folders Become Nested Wrappers", 306, () => {
            let s = card2(20, 100, 150, 52, "/products/7", "the URL", "a") + arr(172, 126, 206, 126, "a");
            s += box(210, 12, 490, 238, "b", 10) + note(226, 34, "app/layout.js — html and menu, stays while navigating", "b");
            s += box(234, 46, 450, 190, "r", 9) + note(250, 68, "error.js — shown if something inside fails", "r");
            s += box(258, 80, 410, 142, "p", 9) + note(274, 102, "loading.js — shown while the page is waiting", "p");
            s += card2(282, 118, 362, 52, "[id]/page.js", 'params: { id: "7" }', "g") + mid(463, 200, "(shop) groups files but adds nothing to the URL");
            return s + mid(95, 176, "[id] is a variable") + mid(95, 192, "7 fills it in");
        }, "error.js sits inside the layout, so it cannot catch an error of that same layout", "r"),

        "virtual-list": diagram("Virtualisation — 10,000 Rows, Only 14 Are on the Page", 300, () => {
            let s = mid(110, 24, "full height 300,000px", "s");
            s += box(40, 36, 140, 200, "s", 8) + mid(110, 60, "row 0") + mid(110, 224, "row 9999") + box(40, 124, 140, 26, "a", 4) + mid(110, 141, "window", "a");
            s += arr(182, 137, 236, 137, "a") + mid(209, 126, "zoom", "a", 9.4);
            s += panel(240, 12, 270, 232, "box 300px, scrollTop 150,000", "a");
            s += card(258, 52, 234, 28, "rows 4998, 4999  (spare)", "p", 10.6) + card(258, 86, 234, 112, "rows 5000 to 5009  (seen)", "g", 11) + card(258, 204, 234, 28, "rows 5010, 5011  (spare)", "p", 10.6);
            s += note(530, 66, "first = 5000 - 2", "p") + note(530, 130, "150,000 / 30px", "g") + note(530, 148, "= row 5000", "g") + note(530, 164, "300 / 30 = 10 rows", "g") + note(530, 222, "last = 5010 + 2", "p");
            return s;
        }, "The tall empty list keeps the scrollbar honest; only the rows near the window exist", "a"),

        "attack-barriers": diagram("Security — Each Attack Meets Its Own Barrier", 300, () => {
            const rows = [["<img src=x onerror=steal()>", "typed into a comment", "escaping, DOMPurify, CSP", "no script runs"], ['"javascript:steal()"', "sent as a redirect address", "allowed protocols only", "http, https, mailto"], ["form on evil.com", "posts to your site", "SameSite cookie", "+ origin check"], ["POST /orders/8", "not your order", "server checks the owner", "for this very order"]];
            let s = mid(160, 22, "attack", "r") + mid(540, 22, "barrier", "g");
            rows.forEach(([a, b, c, d], i) => { const y = 34 + i * 54; s += card2(20, y, 280, 44, a, b, "r") + arr(302, y + 22, 398, y + 22, "r") + mid(350, y + 15, "stopped by", "", 9.4) + card2(402, y, 298, 44, c, d, "g"); });
            return s;
        }, "The browser belongs to the user: the checks that matter run on the server", "g"),

        "feature-imports": diagram("Imports Flow One Way — app → features → shared", 300, () => {
            let s = card2(260, 14, 200, 46, "app/", "router, providers", "p");
            s += arr(300, 62, 220, 104, "g") + arr(420, 62, 500, 104, "g");
            s += card2(100, 108, 200, 46, "features/cart/", "public door: index.js", "b") + card2(420, 108, 200, 46, "features/catalog/", "public door: index.js", "b");
            s += seg(304, 131, 416, 131, "r", "5 4") + mid(360, 123, "no import", "r");
            s += arr(220, 156, 300, 200, "g") + arr(500, 156, 420, 200, "g");
            s += card2(260, 204, 200, 46, "shared/", "ui, api client, format", "s");
            s += curve("M 258 227 C 150 227, 110 200, 120 158", "r", "5 4") + note(20, 234, "shared must not", "r") + note(20, 249, "know a feature", "r");
            return s + note(492, 224, "green: may import", "g") + note(492, 240, "red: not allowed", "r");
        }, "Two features that need each other are connected one level up, in app", "p"),

        "problem-types": diagram("Eight Problem Types — Each Starts With One Question", 318, () => {
            const types = [["1 wrong screen", "Where is it still right?", "b"], ["2 state location", "Who owns the truth?", "p"], ["3 server data", "How old may it be?", "g"], ["4 form", "React to every key?", "a"], ["5 outside React", "What must be undone?", "b"], ["6 too slow", "Loading or reacting?", "r"], ["7 shared component", "Who decides what?", "p"], ["8 whole feature", "How many, how fresh?", "g"]];
            let s = card(250, 12, 220, 32, "which type is this?", "a", 11.4) + seg(360, 46, 360, 244, "s");
            types.forEach(([name, ask, k], i) => {
                const left = i < 4, y = 60 + (i % 4) * 54, x = left ? 20 : 400;
                s += card2(x, y, 300, 44, name, ask, k) + seg(left ? 322 : 398, y + 22, 360, y + 22, "s");
            });
            return s;
        }, "Name the type first: the question tells you where to look before you write code", "a"),

        "five-pictures": diagram("Five of the Pictures, Drawn — and What Stays True", 406, () => {
            let s = panel(14, 10, 336, 106, "1 photo: one box per render", "b");
            ["count 0", "count 1", "count 2"].forEach((v, i) => { s += card(30 + i * 110, 50, 84, 30, v, "b", 10.6) + (i ? arr(30 + i * 110 - 24, 65, 30 + i * 110 - 4, 65, "a") : ""); });
            s += mid(182, 102, "a timer from render 1 sees 0 for ever", "a");
            s += panel(370, 10, 336, 106, "2 tree: who owns the data", "p") + card(468, 48, 140, 24, "Page: query", "p", 10.4);
            s += arr(500, 74, 462, 84, "g") + arr(576, 74, 614, 84, "g") + card(392, 86, 140, 22, "Search asks up", "b", 10) + card(544, 86, 140, 22, "Results reads", "b", 10);
            s += panel(14, 126, 336, 106, "4 light switch: on and off", "g") + note(28, 180, "music") + bar(82, 165, 150, "on ... off", "g", 22) + note(28, 212, "travel") + bar(170, 197, 150, "on ... off", "g", 22);
            s += panel(370, 126, 336, 106, "6 time line: one bar per request", "a") + note(384, 180, '"re"') + bar(440, 165, 250, "arrives last: ignore", "r", 22) + note(384, 212, '"react"') + bar(480, 197, 120, "shown", "g", 22);
            s += panel(14, 242, 692, 106, "9 state machine: exactly one state at a time", "b");
            s += card(40, 302, 80, 30, "idle", "b", 11) + arr(122, 317, 216, 317, "a") + mid(169, 310, "submit", "a");
            s += card(220, 302, 90, 30, "saving", "a", 11) + arr(312, 309, 426, 309, "r") + mid(369, 302, "fail", "r") + arr(426, 326, 314, 326, "p") + mid(369, 341, "retry", "p", 9.4);
            s += card(430, 302, 80, 30, "error", "r", 11) + curve("M 265 300 C 300 276, 560 276, 626 298", "g") + mid(560, 310, "ok", "g") + card(590, 302, 90, 30, "saved", "g", 11);
            return s;
        }, "Say the sentence that must stay true, then find the line of code that breaks it", "b"),

        "time-budgets": diagram("Numbers Worth Knowing — Time Limits Drawn to Scale", 284, () => {
            const rows = [["16 ms", 16, "one frame at 60 Hz", "p"], ["100 ms", 100, "feels immediate", "g"], ["200 ms", 200, "INP limit", "b"], ["300 ms", 300, "search debounce", "b"], ["1 s", 1000, "thoughts wander", "a"], ["2.5 s", 2500, "LCP limit", "r"]];
            return rows.map(([label, ms, what, k], i) => {
                const y = 14 + i * 36, w = Math.round(ms * 0.2);
                return note(74, y + 17, label, k, "end", 11) + box(84, y, w, 26, k, 3, 1.4) + note(84 + w + 10, y + 17, what, "w");
            }).join("");
        }, "Under 100 ms feels instant; near 1 s the user needs to see that something happens", "a"),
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
