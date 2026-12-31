/* ==========================================================================
   MERN Stack Course - whiteboard SVG diagrams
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

    /* ==== Diagrams, in the order of the course */
    /* Vertical lanes for exchanges: names on top, dashed lifelines down to y2 */
    /* Opaque patch, so that a line behind a label does not cross its letters */
    const patch = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${C.bg}"/>`;
    const solid = (x, y, w, h, label, k, size = 9.8) => patch(x, y, w, h) + pill(x, y, w, h, label, k, size);
    const lanes = (list, y2) => list.map(([x, name, k = "b"]) => pill(x - 66, 12, 132, 28, name, k) + seg(x, 42, x, y2, "s", "3 5", 1)).join("");
    /* Message between two lanes with its label above the line */
    const msg = (x1, x2, y, label, k = "b", dash = "") =>
        arr(x1 + (x2 > x1 ? 3 : -3), y, x2 + (x2 > x1 ? -5 : 5), y, k, dash) + patch((x1 + x2) / 2 - label.length * 3.1 - 6, y - 16, label.length * 6.2 + 12, 13) + mid((x1 + x2) / 2, y - 6, label, k, 10.2);
    /* Numbered circle for steps */
    const dot = (x, y, n, k = "a") => `<circle cx="${x}" cy="${y}" r="9.5" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.5"/>` + txt(x, y + 3.6, n, P[k][0], 10);

    const DIAGRAMS = {
        "three-programs": diagram("Three Programs: the Server Is the Only Door to the Data", 250, () => {
            let s = card2(24, 62, 150, 62, "Browser", "React draws the page", "b");
            s += box(272, 24, 176, 138, "p", 10) + txt(360, 46, "Server", C.text, 11.6) + mid(360, 61, "Express in Node.js", "p", 9.6);
            s += pill(288, 70, 144, 24, "1. who are you?", "a", 10) + pill(288, 99, 144, 24, "2. valid input?", "a", 10) + pill(288, 128, 144, 24, "3. allowed?", "a", 10);
            s += card2(546, 62, 150, 62, "MongoDB", "keeps the data", "g");
            s += arr(176, 84, 268, 84, "b") + mid(222, 76, "JSON request", "", 9.6) + arr(270, 108, 178, 108, "g") + mid(222, 122, "201 + JSON", "", 9.6);
            s += arr(450, 84, 542, 84, "a") + mid(496, 76, "query", "", 9.6) + arr(544, 108, 452, 108, "g") + mid(496, 122, "document", "", 9.6);
            s += `<path d="M 99 126 L 99 182 L 264 182 M 456 182 L 621 182 L 621 130" fill="none" stroke="${P.r[0]}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
            return s + pill(268, 170, 184, 24, "no direct way: refused", "r", 10);
        }, "Whatever must not be broken is checked on the server, never only in the browser", "p"),

        "one-click-path": diagram("One Click: the Server Checks the Review Before It Is Saved", 322, () => {
            const [b, sv, d] = [100, 360, 620];
            let s = lanes([[b, "Browser"], [sv, "Server", "p"], [d, "Database", "a"]], 264);
            s += msg(b, sv, 72, "POST /api/books/dune/reviews {stars: 5}", "b");
            s += solid(272, 84, 176, 24, "1. who are you?", "p") + solid(272, 112, 176, 24, "2. is 5 a valid number?", "p");
            s += msg(sv, d, 162, 'insertOne({book: "dune", stars: 5})', "a") + msg(d, sv, 190, "3. saved", "g");
            s += msg(sv, b, 218, '201 Created {stars: 5, book: "dune"}', "g");
            return s + solid(12, 232, 176, 24, "React adds the review", "b");
        }, "Step 3 never happens if step 1 or 2 says no: the checks stand before the write", "p"),

        "three-ports": diagram("Two Folders, Three Programs, Three Ports", 306, () => {
            let s = panel(14, 12, 290, 170, "bookshop/   ONE FOLDER", "b");
            s += card2(30, 52, 258, 46, "client/", "package.json: react, vite", "b") + card2(30, 124, 258, 46, "server/", "package.json: express, mongoose", "p");
            s += mid(159, 212, "MongoDB is a program, not a package", "a") + mid(159, 230, "npm install mongodb = only the driver", "", 9.8);
            s += card2(400, 52, 152, 46, "Vite", "port 5173", "b") + card2(400, 124, 152, 46, "Node + Express", "port 3000", "p") + card2(400, 196, 152, 46, "MongoDB", "port 27017", "a");
            s += arr(306, 75, 396, 75, "b") + mid(351, 67, "npm run dev", "b", 9.6) + arr(306, 147, 396, 147, "p") + mid(351, 139, "node --watch", "p", 9.6);
            s += arr(476, 100, 476, 120, "a") + note(486, 114, "/api", "a", "start", 9.8) + arr(476, 172, 476, 192, "a") + note(486, 186, "queries", "a", "start", 9.8);
            s += card2(606, 52, 100, 46, "Browser", "you open :5173", "b") + arr(602, 75, 556, 75, "b");
            return s + note(566, 216, "runs in Docker,", "", "start", 9.8) + note(566, 231, "not in the folder", "", "start", 9.8);
        }, "ECONNREFUSED 127.0.0.1:27017 means the database program is not running. Your code is fine", "a"),

        "two-drivers": diagram("Two Drivers in One Project: Mongoose Refuses the Other ObjectId", 300, () => {
            const side = (x, title, k, ver, end, foot) => {
                let s = panel(x, 12, 336, 232, title, k);
                s += card2(x + 18, 54, 138, 46, "your import", "mongodb " + ver, k) + card2(x + 180, 54, 138, 46, "Mongoose 9", "its own mongodb 7", "b");
                s += arr(x + 87, 102, x + 87, 122, "a") + pill(x + 18, 126, 138, 28, "new ObjectId()", "a") + arr(x + 158, 140, x + 176, 140, "a") + card(x + 180, 124, 138, 32, "Order.create()", "b", 10.6);
                s += arr(x + 249, 102, x + 249, 120, "b") + arr(x + 249, 158, x + 249, 174, k);
                return s + pill(x + 18, 178, 300, 28, end, k, 10.4) + mid(x + 168, 228, foot, "", 9.8);
            };
            return side(14, "npm install mongodb   (NEWEST: 8)", "r", "8", "BSONVersionError: must be bson 7.x.x", "each works alone, together they clash") +
                side(370, "npm install mongodb@7", "g", "7", "saved: both speak version 7", "or use mongoose.Types.ObjectId");
        }, "Look with npm ls mongodb: every line should show the same major version", "p"),

        "module-cache": diagram("Two Imports, One Run: Both Files Get the Same Pool", 296, () => {
            let s = card2(20, 30, 144, 50, "books.js", "imports first", "b") + arr(166, 55, 216, 55, "a") + mid(191, 47, "1st", "a", 9.8);
            s += card2(220, 30, 172, 50, "db.js runs", "openPool()", "a");
            s += card2(20, 158, 144, 50, "orders.js", "imports second", "b") + arr(166, 183, 216, 183, "g", "5 4") + mid(191, 175, "2nd", "g", 9.8);
            s += card2(220, 158, 172, 50, "module cache", "db.js is known", "p");
            s += arr(306, 82, 306, 154, "p") + note(316, 114, "stored", "p", "start", 9.8) + note(316, 129, "after the run", "p", "start", 9.8);
            s += card2(528, 90, 172, 58, "pool #1", "one object for both", "g");
            s += arr(394, 55, 524, 102, "a") + mid(478, 58, "creates", "a", 9.8) + arr(394, 183, 524, 136, "g") + mid(478, 186, "hands out", "g", 9.8);
            return s + mid(306, 228, "no second run", "g", 9.8);
        }, "Good for a connection pool. Dangerous for the data of one user: it is shared too", "a"),

        "semver-caret": diagram('What "^5.3.0" Allows: Fixes and Features, but Not 6.0.0', 232, () => {
            let s = card2(24, 40, 86, 52, "5", "major", "r") + card2(124, 40, 86, 52, "3", "minor", "a") + card2(224, 40, 86, 52, "0", "patch", "g");
            s += txt(117, 72, ".", C.text, 14) + txt(217, 72, ".", C.text, 14);
            s += mid(67, 112, "something", "r", 9.6) + mid(67, 126, "may break", "r", 9.6) + mid(167, 112, "new features,", "a", 9.6) + mid(167, 126, "old code works", "a", 9.6) + mid(267, 119, "fixes only", "g", 9.6);
            const cols = [["5.3.1", "a fix", "g"], ["5.9.0", "a feature", "a"], ["6.0.0", "a break", "r"]];
            cols.forEach(([v, what, k], j) => { s += mid(531 + j * 72, 34, v, k, 10.6) + mid(531 + j * 72, 48, what, "", 9.2); });
            [['"^5.3.0"', "the default", [1, 1, 0]], ['"~5.3.0"', "only fixes", [1, 0, 0]], ['"5.3.0"', "exactly this", [0, 0, 0]]].forEach(([range, what, yes], i) => {
                const y = 58 + i * 36;
                s += note(346, y + 18, range, "w", "start", 11) + note(418, y + 18, what, "", "start", 9.4);
                yes.forEach((ok, j) => { s += card(500 + j * 72, y, 62, 26, ok ? "yes" : "no", ok ? "g" : "s", 10.6); });
            });
            return s + seg(328, 30, 328, 160, "s", "2 5", 1);
        }, "npm install may move inside the range. npm ci takes exactly the lock file: use it on servers", "p"),

        "env-is-text": diagram('DEBUG=false Arrives as the Text "false", and Text Counts as True', 282, () => {
            let s = card2(20, 78, 130, 54, ".env", "DEBUG=false", "b") + arr(152, 105, 192, 105, "a") + card2(196, 78, 172, 54, "process.env.DEBUG", '"false"   5 letters', "a");
            s += card2(424, 24, 152, 54, 'if ("false")', "used as it is", "p") + card2(424, 132, 152, 54, "Config.parse()", "z.stringbool()", "p");
            s += arr(370, 94, 420, 60, "a") + arr(370, 116, 420, 150, "a") + arr(578, 51, 604, 51, "r") + arr(578, 159, 604, 159, "g");
            s += card2(608, 24, 98, 54, "true", "debug is ON", "r") + card2(608, 132, 98, 54, "false", "debug is off", "g");
            s += mid(565, 98, "any text that is not empty is true", "r", 9.6);
            return s + mid(360, 214, 'the same schema turns PORT "8080" into the number 8080, and stops if MONGO_URL is missing', "", 9.6);
        }, "Everything in process.env is a string. Read it in one place, convert it, then compare", "p"),

        "promise-states": diagram("A Promise Is a Receipt: Pending, Then One of Two Ends", 288, () => {
            let s = card2(20, 92, 150, 54, "loadBook(id)", "returns at once", "b") + arr(172, 119, 226, 119, "a");
            s += card2(230, 92, 150, 54, "pending", "the receipt", "a");
            s += card2(484, 28, 216, 54, "fulfilled", "{ id: 'dune', title: 'Dune' }", "g") + card2(484, 156, 216, 54, "rejected", 'Error("not found")', "r");
            s += arr(382, 108, 480, 62, "g") + note(392, 62, 'id = "dune"', "g", "start", 9.8) + arr(382, 130, 480, 176, "r") + note(392, 182, 'id = "none"', "r", "start", 9.8);
            s += mid(592, 100, "await gives you this value", "g", 9.8) + mid(592, 228, "await throws it: try / catch works", "r", 9.8);
            return s + mid(200, 196, "forgot await? you hold only the receipt:", "", 9.8) + mid(200, 212, "Promise { <pending> }", "a", 9.8);
        }, "It settles once and never changes again. await pauses this one function, not the server", "a"),

        "sequential-or-parallel": diagram("Three Calls of 100 ms: In a Row 300 ms, Together 100 ms", 262, () => {
            const X = (t) => 230 + t * 1.5;
            let s = "";
            [0, 100, 200, 300].forEach((t) => { s += seg(X(t), 38, X(t), 198, "s", "2 5", 1) + mid(X(t), 28, t + " ms", "", 9.8); });
            const bar = (y, a, b, label, k) => patch(X(a) + 2, y, X(b) - X(a) - 4, 24) + box(X(a) + 2, y, X(b) - X(a) - 4, 24, k, 6) + txt((X(a) + X(b)) / 2, y + 16, label, P[k][0], 10.4);
            s += note(18, 60, "await a; await b; await c;", "r", "start", 10.2) + note(18, 76, "each waits for the last", "", "start", 9.6);
            s += bar(48, 0, 100, "a", "b") + bar(48, 100, 200, "b", "b") + bar(48, 200, 300, "c", "r") + patch(564, 78, 118, 16) + note(674, 90, "done at 300 ms", "r", "end", 9.8);
            s += note(18, 142, "await Promise.all([a, b, c])", "g", "start", 10.2) + note(18, 158, "all start at once", "", "start", 9.6);
            s += bar(108, 0, 100, "a", "b") + bar(138, 0, 100, "b", "b") + bar(168, 0, 100, "c", "g");
            return s + patch(X(100) + 8, 140, 190, 16) + note(X(100) + 14, 152, "done at 100 ms, 200 ms saved", "g", "start", 9.8);
        }, "Calls that do not need each other start together. The longest one decides, not the sum", "g"),

        "status-who-must-act": diagram("The Status Code: First Who Must Act, Then What Exactly", 276, () => {
            let s = card(39, 14, 160, 30, "Did it work?", "p") + card(289, 14, 160, 30, "Who must act?", "p");
            s += arr(201, 29, 285, 29, "s") + mid(243, 21, "no", "", 9.8) + arr(119, 46, 119, 62, "g") + note(128, 58, "yes", "g", "start", 9.8);
            s += arr(369, 46, 369, 62, "a") + note(378, 58, "the client", "a", "start", 9.8);
            s += curve("M 451 29 L 615 29 L 615 62", "r") + mid(533, 21, "the server", "r", 9.8);
            s += panel(24, 66, 190, 142, "2xx   IT WORKED", "g") + panel(234, 66, 270, 142, "4xx   CHANGE THE REQUEST", "a") + panel(524, 66, 182, 142, "5xx   NOT YOUR FAULT", "r");
            ["200 OK", "201 Created", "204 no body"].forEach((t, i) => { s += pill(40, 106 + i * 32, 158, 25, t, "g", 10.2); });
            [["400 wrong input", "404 not found"], ["401 who are you?", "409 conflict"], ["403 not allowed", "429 slow down"]].forEach(([l, r], i) => {
                s += pill(246, 106 + i * 32, 120, 25, l, "a", 9.8) + pill(374, 106 + i * 32, 118, 25, r, "a", 9.8);
            });
            ["500 a bug", "503 not right now"].forEach((t, i) => { s += pill(538, 106 + i * 32, 154, 25, t, "r", 10.2); });
            return s + mid(615, 187, "try again later", "", 9.6);
        }, "Programs read the status first, so it must be honest: never send an error with 200", "p"),

        "repeat-twice": diagram("The Answer Got Lost: May the Client Send It Again?", 268, () => {
            let s = mid(322, 30, "after the 1st", "", 9.8) + mid(462, 30, "after the 2nd", "", 9.8) + note(546, 30, "send again?", "", "start", 9.8);
            [["GET /books/dune", "price 9.5", "b", "price 9.5", "b", "yes: nothing changes", "g"],
                ["PUT /books/dune {price: 9}", "price 9", "a", "price 9", "g", "yes: still 9", "g"],
                ["DELETE /books/dune", "gone", "a", "still gone", "g", "yes: the same end", "g"],
                ["POST /orders", "1 order", "a", "2 orders", "r", "no: a second order", "r"]].forEach(([req, one, k1, two, k2, verdict, kv], i) => {
                const y = 42 + i * 40;
                s += note(18, y + 19, req, kv === "r" ? "r" : "w", "start", 10.4) + card(262, y, 120, 30, one, k1, 10.8) + arr(384, y + 15, 398, y + 15, "s") + card(402, y, 120, 30, two, k2, 10.8);
                s += note(546, y + 19, verdict, kv, "start", 10.4);
            });
            return s;
        }, "GET is safe. PUT and DELETE are idempotent. POST is neither: topic 35 shows the fix", "a"),

        "three-inputs": diagram("One Request, Three Places Where the Input Arrives", 284, () => {
            let s = note(24, 30, 'app.post("/books/:id/reviews", handler)', "", "start", 10) + note(496, 30, "the JSON body", "", "start", 10);
            s += pill(24, 42, 52, 30, "POST", "s", 11) + pill(80, 42, 66, 30, "/books/", "s", 11) + pill(150, 42, 54, 30, "dune", "a", 11) + pill(208, 42, 78, 30, "/reviews", "s", 11) + pill(290, 42, 96, 30, "?notify=1", "p", 11);
            s += pill(496, 42, 200, 30, '{ "stars": 5 }', "b", 11);
            s += arr(172, 76, 140, 132, "a") + arr(340, 76, 354, 132, "p") + arr(596, 76, 596, 132, "b");
            s += card2(24, 136, 200, 54, "req.params.id", '"dune"', "a") + card2(260, 136, 200, 54, "req.query.notify", '"1"   text, not a number', "p") + card2(496, 136, 200, 54, "req.body.stars", "5   a real number", "b");
            return s + mid(124, 210, "the part named by :id", "", 9.8) + mid(360, 210, "everything after the ?", "", 9.8) + mid(596, 210, "only with express.json()", "", 9.8);
        }, "Everything from the URL is text. Convert it and check it before you use it", "p"),

        "router-tree": diagram("A Router Hangs Under a Path, and Its Routes Start from There", 300, () => {
            let s = card2(20, 88, 104, 50, "app", "app.js", "b");
            s += card2(196, 34, 176, 50, "books router", "mounted at /api/books", "p") + card2(196, 142, 176, 50, "orders router", "mounted at /api/orders", "s");
            s += arr(126, 104, 192, 68, "p") + arr(126, 122, 192, 158, "s", "4 4");
            s += card2(444, 12, 258, 44, 'books.get("/")', "answers GET /api/books", "g") + card2(444, 64, 258, 44, 'books.get("/:id/reviews")', "answers GET /api/books/dune/reviews", "g");
            s += card2(444, 145, 258, 44, 'orders.get("/")', "answers GET /api/orders", "s");
            s += arr(374, 52, 440, 36, "g") + arr(374, 66, 440, 84, "g") + arr(374, 167, 440, 167, "s", "4 4");
            return s + mid(360, 226, '"/api/books"  +  "/:id/reviews"  =  /api/books/:id/reviews', "p", 10.4);
        }, "One router per noun, one file per router: app.js stays a short list of mounts", "p"),

        "middleware-line": diagram("One Line of Functions, and Each One Answers or Calls next()", 262, () => {
            const names = [["json()", "reads the body"], ["findUser", "fills req.user"], ["requireAdmin", "the guard"], ["handler", "deletes book 7"]];
            const row = (y, who, stop) => {
                let s = card2(14, y, 104, 46, who, "DELETE /books/7", "b");
                names.forEach(([n, sub], i) => {
                    const x = 146 + i * 122, k = i > stop ? "s" : i === stop && stop < 3 ? "r" : i === 3 ? "g" : "a";
                    s += arr(x - 26, y + 23, x - 4, y + 23, i > stop ? "s" : "a", i > stop ? "4 4" : "") + card2(x, y, 96, 46, n, i > stop ? "never runs" : sub, k);
                });
                return s;
            };
            let s = row(26, "Ann, admin", 3) + arr(608, 49, 634, 49, "g") + pill(638, 34, 68, 30, "204", "g", 11.5);
            s += row(120, "Bob, customer", 2) + arr(438, 168, 438, 184, "r") + pill(396, 186, 84, 24, "403", "r", 11.5);
            return s + note(494, 202, "answered, so the line ends here", "r", "start", 9.8);
        }, "Order is security: a route above the guard is open to everybody", "a"),

        "role-gate": diagram('requireRole("admin"): Two Questions, Three Answers', 274, () => {
            let s = card2(18, 40, 132, 50, "DELETE", "/books/dune", "b") + arr(152, 65, 190, 65, "a");
            s += card2(194, 40, 150, 50, "req.user?", "is somebody logged in", "p") + arr(346, 65, 384, 65, "a") + mid(365, 57, "yes", "a", 9.8);
            s += card2(388, 40, 160, 50, 'role === "admin"?', "may this one do it", "p") + arr(550, 65, 588, 65, "g") + mid(569, 57, "yes", "g", 9.8);
            s += card2(592, 40, 110, 50, "next()", "handler: 204", "g") + mid(647, 108, "an admin", "", 9.8);
            s += arr(269, 92, 269, 130, "r") + note(278, 115, "no", "r", "start", 9.8) + card2(194, 134, 150, 50, "401", "Please log in", "r") + mid(269, 202, "nobody is logged in", "", 9.8);
            s += arr(468, 92, 468, 130, "r") + note(477, 115, "no", "r", "start", 9.8) + card2(388, 134, 160, 50, "403", "Only for admin", "r") + mid(468, 202, "a customer", "", 9.8);
            return s + note(18, 150, "same check,", "", "start", 9.8) + note(18, 165, "another value:", "", "start", 9.8) + note(18, 182, 'requireRole("editor")', "p", "start", 9.8);
        }, "401: I do not know you. 403: I know you, and the answer is no. Otherwise: next()", "a"),

        "validate-at-the-door": diagram("The Schema at the Door: What Comes In, and What Gets Through", 282, () => {
            let s = mid(170, 30, "sent by the visitor", "", 9.8) + mid(380, 30, "NewBook schema", "p", 9.8) + mid(600, 30, "req.body after the check", "g", 9.8);
            [["title", '"  Dune "', "b", "trim, at least 1 letter", '"Dune"', "g"], ["price", "9.5", "b", "a number above 0", "9.5", "g"],
                ["role", '"admin"', "r", "not in the schema", "removed", "s"], ["tags", "not sent", "s", "default: []", "[]", "g"]].forEach(([field, inp, ki, rule, out, ko], i) => {
                const y = 42 + i * 38;
                s += note(18, y + 18, field, "w", "start", 10.6) + card(90, y, 160, 28, inp, ki, 10.8) + arr(252, y + 14, 286, y + 14, "s") + pill(290, y, 180, 28, rule, "p", 10);
                s += arr(472, y + 14, 506, y + 14, ko === "s" ? "s" : "g", ko === "s" ? "4 4" : "") + card(510, y, 180, 28, out, ko, 10.8);
            });
            return s + mid(360, 212, '{ title: "", price: -1 }  stops at the door: 400 + the list of wrong fields', "r", 10);
        }, "Check once, at the border. After the check, the rest of the code can rely on the data", "p"),

        "error-two-kinds": diagram("Every Thrown Error Lands in One Place, Which Sorts It in Two", 288, () => {
            let s = card2(18, 38, 162, 48, "handler throws", "HttpError(404)", "a") + card2(18, 144, 162, 48, "handler throws", "a bug: null.title", "r");
            s += arr(182, 62, 296, 62, "a") + arr(182, 168, 296, 168, "r") + mid(239, 110, "normal middleware", "", 9.6) + mid(239, 124, "is skipped", "", 9.6);
            s += box(300, 22, 150, 194, "p", 10) + txt(375, 114, "errorHandler", C.text, 11.6) + mid(375, 130, "(err, req, res, next)", "p", 9.4);
            s += pill(312, 50, 126, 24, "status 404", "a", 10) + pill(312, 156, 126, 24, "no status", "r", 10);
            s += arr(452, 62, 536, 62, "a") + mid(494, 54, "expected", "a", 9.8) + arr(452, 162, 536, 158, "r") + mid(494, 150, "unexpected", "r", 9.8) + arr(452, 180, 536, 200, "b");
            s += card2(540, 38, 162, 48, "404", "Book not found", "g") + mid(621, 104, "the message goes", "", 9.6) + mid(621, 118, "to the visitor", "", 9.6);
            return s + card2(540, 134, 162, 46, "500", "Something went wrong", "r") + pill(540, 190, 162, 26, "log: all the details", "b", 10);
        }, "Decide the status where you throw. Never send the details of a bug to the visitor", "a"),

        "embed-or-reference": diagram("One Order Page, Two Ways to Store What It Shows", 282, () => {
            let s = panel(14, 12, 336, 214, "EMBED: LIVES AND DIES WITH THE ORDER", "g");
            s += box(38, 56, 288, 112, "b", 8) + note(52, 76, 'order o1', "b");
            s += card(52, 88, 118, 30, "address", "g", 10.6) + card(182, 88, 130, 30, "2 x Dune, 9.50", "g", 10.6) + card(182, 126, 130, 30, "1 x Emma, 7.00", "g", 10.6);
            s += mid(182, 194, "1 read, 1 atomic write", "g") + mid(182, 212, "the list stays short", "", 9.8);
            s += panel(370, 12, 336, 214, "REFERENCE: HAS A LIFE OF ITS OWN", "a");
            s += card2(390, 58, 130, 42, "order o1", 'customerId: "ann"', "b") + card2(390, 122, 130, 42, "order o2", 'customerId: "ann"', "b");
            s += card2(572, 84, 116, 54, "customer ann", "ann@x.io", "a") + arr(522, 80, 568, 100, "a") + arr(522, 142, 568, 122, "a");
            return s + mid(538, 194, "2 reads, but a new email changes once", "a") + mid(538, 212, "shared by many orders", "", 9.8);
        }, "Read together and limited in size: embed.  Shared or growing without end: reference", "p"),

        "proxy-or-cors": diagram("From the Page to the API: One Origin, or a Permission", 286, () => {
            let s = panel(14, 12, 336, 218, "VITE PROXY: ONE ORIGIN", "g");
            s += card2(34, 66, 88, 48, "Page", ":5173", "b") + card2(146, 66, 88, 48, "Vite", ":5173", "p") + card2(258, 66, 76, 48, "Express", ":3000", "a");
            s += arr(124, 90, 142, 90, "b") + arr(236, 90, 254, 90, "a");
            s += mid(133, 138, "/api/books", "b", 9.8) + mid(245, 138, "passes /api on", "p", 9.8);
            s += pill(52, 164, 260, 28, "same origin: nothing to ask", "g") + mid(182, 214, "in production: one server for both", "", 9.8);
            s += panel(370, 12, 336, 218, "CORS: TWO ORIGINS", "a");
            s += card2(386, 52, 92, 148, "Page", ":5173", "b") + card2(598, 52, 92, 148, "Express", ":3000", "a");
            s += arr(480, 76, 594, 76, "a") + mid(537, 69, "1. OPTIONS ?", "a", 9.8) + arr(596, 108, 482, 108, "g") + mid(537, 101, "2. allowed", "g", 9.8);
            s += arr(480, 140, 594, 140, "b") + mid(537, 133, "3. POST", "b", 9.8) + arr(596, 172, 482, 172, "g") + mid(537, 165, "4. 201", "g", 9.8);
            return s + mid(538, 218, "without 2., the browser never sends 3.", "", 9.8);
        }, "CORS is enforced by the browser and protects your users. It does not protect the API", "p"),

        "session-cookie": diagram("Check the Password Once, Then a Random Number Is Enough", 356, () => {
            const [b, sv, d] = [90, 360, 630];
            let s = lanes([[b, "Browser"], [sv, "Server", "p"], [d, "Database", "a"]], 300);
            s += msg(b, sv, 66, "POST /login  ann + password", "b") + solid(272, 76, 176, 24, "slow hash: does it match?", "p");
            s += msg(sv, d, 124, 'save session 8f3a = "ann"', "a") + msg(sv, b, 150, "Set-Cookie: sid=8f3a; HttpOnly", "g");
            s += seg(24, 170, 696, 170, "s", "2 6", 1) + mid(225, 184, "from now on, with every request", "", 9.4);
            s += msg(b, sv, 204, "GET /orders  Cookie: 8f3a", "b") + msg(sv, d, 204, "who is 8f3a?", "a") + msg(d, sv, 230, "ann, still valid", "g") + msg(sv, b, 230, "200, Ann's orders", "g");
            s += seg(24, 246, 696, 246, "s", "2 6", 1) + mid(225, 260, "logout", "", 9.4);
            return s + msg(b, sv, 280, "POST /logout", "b") + msg(sv, d, 280, "delete 8f3a: worthless now", "r");
        }, "The server stays in control: delete the entry, and the session ends at once", "g"),

        "event-loop-round": diagram("One Round of the Event Loop", 300, () => {
            const ph = [["timers", "setTimeout"], ["poll", "network, files"], ["check", "setImmediate"], ["close", "closed sockets"]];
            let s = "";
            ph.forEach(([n, sub], i) => { const x = 24 + i * 172; s += card2(x, 26, 132, 50, n, sub, i === 1 ? "a" : "b"); if (i < 3) s += arr(x + 134, 51, x + 168, 51, "b"); });
            s += `<path d="M 606 78 L 606 98 L 90 98 L 90 82" fill="none" stroke="${P.b[0]}" stroke-width="1.8" marker-end="url(#arr-blue)"/>` + mid(470, 112, "next round", "b", 9.8);
            s += box(24, 128, 420, 104, "p", 10) + note(40, 149, "after EVERY single callback, before anything else:", "p", "start", 10.2);
            s += card2(40, 164, 176, 50, "1. process.nextTick", "all of them", "p") + arr(218, 189, 248, 189, "p") + card2(252, 164, 176, 50, "2. finished promises", "after await, .then", "p");
            s += box(468, 128, 228, 104, "s", 10) + note(484, 149, "thread pool, 4 threads", "", "start", 10.2);
            ["file", "DNS", "scrypt", "zlib"].forEach((t, i) => { s += card(484 + i * 50, 164, 44, 26, t, "s", 9.4); });
            s += mid(582, 210, "ready: a callback in poll", "a", 9.8);
            return s + `<path d="M 456 128 L 456 118 L 262 118 L 262 82" fill="none" stroke="${P.a[0]}" stroke-width="1.6" stroke-dasharray="4 4" marker-end="url(#arr-amber)"/>` + seg(456, 180, 456, 128, "a", "4 4") + seg(456, 180, 466, 180, "a", "4 4");
        }, "One callback at a time, never interrupted: a long one makes every phase and every visitor wait", "a"),

        "esr-order": diagram("status = paid, total > 100, Newest First, Limit 2", 318, () => {
            const table = (x, title, k, head, rows, foot) => {
                let s = panel(x, 12, 336, 250, title, k);
                head.forEach((h, j) => { s += mid(x + 62 + j * 78, 62, h, "", 9.8); });
                rows.forEach(([cs, tag, c], i) => {
                    const y = 70 + i * 28;
                    cs.forEach((v, j) => { s += card(x + 26 + j * 78, y, 72, 23, v, c, 10.4); });
                    s += note(x + 264, y + 16, tag, c === "s" ? "" : c, "start", 9.8);
                });
                return s + mid(x + 168, 232, foot[0], k, 10.4) + mid(x + 168, 249, foot[1], "", 9.8);
            };
            return table(14, "{ status, at, total }", "g", ["status", "day", "total"], [
                [["paid", 9, 250], "hit 1", "g"], [["paid", 8, 40], "skip", "s"], [["paid", 7, 180], "hit 2, stop", "g"], [["paid", 3, 101], "not read", "s"], [["paid", 1, 300], "not read", "s"]],
            ["3 entries read, already in order", "Equality, Sort, Range"]) +
                table(370, "{ status, total, at }", "r", ["status", "total", "day"], [
                    [["paid", 40, 8], "not read", "s"], [["paid", 101, 3], "read", "a"], [["paid", 180, 7], "read", "a"], [["paid", 250, 9], "read", "a"], [["paid", 300, 1], "read", "a"]],
                ["days 3, 7, 9, 1: collect all, then sort", "Equality, Range, Sort"]);
        }, "Put the sort field before the range: then the walk can stop at the last hit you need", "g"),

        "all-or-nothing": diagram("Bob Orders Dune and Emma: Everything or Nothing", 270, () => {
            let s = panel(14, 12, 420, 200, "INSIDE BOB'S TRANSACTION", "p");
            s += card2(32, 62, 108, 48, "Dune", "stock 3", "b") + arr(142, 86, 168, 86, "a") + card2(172, 62, 108, 48, "Dune", "stock 2", "a") + arr(282, 86, 308, 86, "a") + card2(312, 62, 106, 48, "Emma", "0 left: throw", "r");
            s += curve("M 365 112 L 365 150 L 226 150 L 226 116", "r", "5 4") + mid(296, 167, "undo everything", "r");
            s += mid(224, 196, "each write needs { session }", "", 9.8);
            s += panel(454, 12, 252, 200, "WHAT ALL OTHERS SEE", "g");
            s += card2(480, 56, 200, 36, "before", "Dune 3, Emma 0, 1 order", "b") + card2(480, 104, 200, 36, "during", "Dune 3, Emma 0, 1 order", "b") + card2(480, 152, 200, 36, "after", "Dune 3, Emma 0, 1 order", "g");
            return s;
        }, "The error is the undo button, but only for the database: a mail that is sent stays sent", "a"),

        "write-concern": diagram("The Primary Dies Right After the Write", 300, () => {
            const side = (x, title, k, b, end) => {
                let s = panel(x, 12, 336, 232, title, k);
                s += note(x + 16, 66, "write", "", "start", 9.8) + card2(x + 66, 48, 80, 38, "A", "order 7", "a") + card2(x + 156, 48, 80, 38, "B", b ? "order 7" : "not yet", b ? "a" : "s") + card2(x + 246, 48, 76, 38, "C", "not yet", "s");
                s += pill(x + 66, 96, 256, 22, b ? "2 of 3 have it: client hears ok" : "1 of 3 has it: client hears ok", b ? "g" : "a", 10);
                s += note(x + 16, 152, "A dies", "r", "start", 9.8) + card2(x + 66, 132, 80, 38, "A", "dead", "r") + card2(x + 156, 132, 80, 38, "B", "PRIMARY", "g") + card2(x + 246, 132, 76, 38, "C", "votes for B", "b");
                return s + arr(x + 196, 172, x + 196, 188, b ? "g" : "r") + pill(x + 66, 192, 256, 32, end, k, 10.8);
            };
            return side(14, 'w: 1', "r", false, "order 7 is LOST") + side(370, 'w: "majority"  (default)', "g", true, "order 7 is still there");
        }, "Majority waits for one more server, about 1 ms in one region: keep it for all that matters", "g"),

        "shard-key-routing": diagram('find({ customer: "ann" }) with Two Different Shard Keys', 292, () => {
            const side = (x, title, k, labels, all, foot) => {
                let s = panel(x, 12, 336, 224, title, k) + card2(x + 16, 100, 92, 46, "mongos", "the router", "p");
                labels.forEach(([n, sub, c], i) => {
                    const y = 50 + i * 52;
                    s += card2(x + 206, y, 114, 42, n, sub, c) + arr(x + 110, 123, x + 202, y + 21, c === "s" ? "s" : c === "r" ? "r" : "a", c === "s" ? "4 4" : "");
                });
                return s + mid(x + 168, 224, foot, k);
            };
            return side(14, "KEY: customer", "g", [["Shard 1", "ann .. fred", "g"], ["Shard 2", "free for others", "s"], ["Shard 3", "free for others", "s"]], false, "1 shard asked") +
                side(370, "KEY: _id, hashed", "r", [["Shard 1", "a few of ann's", "a"], ["Shard 2", "a few of ann's", "a"], ["Shard 3", "slow today", "r"]], true, "3 shards asked, the slowest decides");
        }, "The shard key must be in your most frequent queries, or more shards make them slower", "p"),

        "layers-inwards": diagram("The Rules Stand in the Middle, Technology at the Edge", 288, () => {
            let s = card2(20, 30, 150, 48, "Route", "HTTP in, HTTP out", "b") + card2(20, 98, 150, 48, "Nightly job", "no HTTP at all", "b") + card2(20, 166, 150, 48, "Test", "0.3 ms", "b");
            s += box(270, 60, 170, 124, "p", 10) + txt(355, 92, "Service", C.text, 12.5) + mid(355, 114, "place()  cancel()", "p") + mid(355, 136, "knows no req,", "", 9.8) + mid(355, 151, "no MongoDB", "", 9.8);
            s += arr(172, 54, 266, 92, "a") + arr(172, 122, 266, 122, "a") + arr(172, 190, 266, 152, "a") + mid(219, 112, "calls", "a", 9.8);
            s += card2(546, 48, 156, 50, "Repository", "queries, MongoDB", "g") + card2(546, 146, 156, 50, "Fake", "a Map, for the test", "s");
            s += arr(442, 100, 542, 76, "g") + arr(442, 144, 542, 168, "s", "5 4") + mid(490, 60, "passed in", "g", 9.8);
            return s + mid(355, 212, "one rule, three doors", "p");
        }, "The edge may know the middle, never the other way round. So every edge can be replaced", "p"),

        "cursor-or-offset": diagram("Book H Arrives Between Page 1 and Page 2", 300, () => {
            const cw = 38, list = ["H", "G", "F", "E", "D", "C", "B", "A"];
            const strip = (x, y, ks) => list.map((v, i) => card(x + i * cw, y, cw - 5, 30, v, ks[i], 11.8)).join("");
            const side = (x, title, k, ks, cap, res, rk, foot) => panel(x, 12, 336, 232, title, k) +
                note(x + 16, 62, "page 1 was  G F E", "b") + strip(x + 18, 74, ks) + mid(x + 34, 118, "new", "p", 9.8) + mid(x + 200, 118, cap, "a", 9.8) +
                note(x + 16, 158, "page 2", "w") + res.map((v, i) => card(x + 76 + i * 50, 140, 42, 30, v, rk[i], 12)).join("") + mid(x + 168, 200, foot[0], k) + mid(x + 168, 220, foot[1], "", 9.8);
            return side(14, "OFFSET: skip 3, limit 3", "r", ["p", "s", "s", "a", "a", "a", "s", "s"], "counts positions: 3 are skipped", ["E", "D", "C"], ["r", "g", "g"], ["E appears twice", "page 5,000 reads 100,000 entries first"]) +
                side(370, 'CURSOR: "3 after E"', "g", ["p", "s", "s", "b", "a", "a", "a", "s"], "jumps to E in the index", ["D", "C", "B"], ["g", "g", "g"], ["nothing twice, nothing missing", "equally fast on every page"]);
        }, "Positions move, values do not. Sort by something unique: { createdAt: -1, _id: -1 }", "p"),

        "refresh-family": diagram("A Stolen Refresh Token Betrays Itself", 300, () => {
            const step = (x, n, who, what, sub, k) => dot(x + 12, 30, n, k) + note(x + 28, 34, who, k) + card2(x, 48, 150, 50, what, sub, k);
            let s = step(20, 1, "Ann logs in", "R1", "family 77, unused", "b") + step(196, 2, "Ann refreshes", "R1 used, R2 new", "family 77", "g");
            s += step(372, 3, "the thief comes", "R1 again!", "used twice", "r") + step(548, 4, "the server", "family 77 ends", "R1 and R2 deleted", "a");
            s += arr(172, 73, 192, 73, "b") + arr(348, 73, 368, 73, "s") + arr(524, 73, 544, 73, "r");
            s += box(20, 122, 502, 104, "s", 10) + note(36, 144, "What the server cannot know:", "w", "start", 10.4) + note(36, 166, "who of the two is the real Ann.", "", "start", 10.4) + note(36, 188, "So both lose, and Ann logs in once more.", "", "start", 10.4) + note(36, 210, "The other order works too: the thief first, then Ann.", "", "start", 10.4);
            s += pill(548, 126, 152, 40, "Thief: 401", "r", 11) + pill(548, 182, 152, 40, "Ann: 401, log in", "g", 11);
            return s + arr(623, 100, 623, 122, "a");
        }, "Each refresh token works once. A second use means that two people have it", "a"),

        "oauth-code-flow": diagram("Sign In with Google: the Browser Carries Only a Code", 366, () => {
            const [b, sv, g] = [90, 360, 630];
            let s = lanes([[b, "Browser"], [sv, "Your server", "p"], [g, "Google", "a"]], 314);
            s += msg(b, sv, 66, "GET /auth/google", "b") + solid(254, 76, 212, 24, "state, nonce, verifier: remember", "p");
            s += msg(sv, b, 122, "go to Google + state + challenge", "p");
            s += msg(b, g, 150, "password and second factor: only here", "b") + msg(g, b, 180, "back to /callback with code + state", "a");
            s += msg(b, sv, 210, "code + state", "a") + solid(276, 220, 168, 24, "state is mine? go on", "p");
            s += msg(sv, g, 264, "code + verifier + secret", "p") + msg(g, sv, 292, "ID token: sub 1098", "g");
            return s + msg(sv, b, 292, "Set-Cookie: sid (your session)", "g");
        }, "A stolen code is useless without the verifier, and tokens never pass through the browser", "g"),

        "two-upload-ways": diagram("200 Uploads of 100 MB: Who Carries the Bytes?", 286, () => {
            let s = panel(14, 12, 336, 218, "THROUGH YOUR SERVER", "r");
            s += card2(30, 84, 84, 50, "Browser", "100 MB", "b") + card2(144, 76, 84, 66, "Node", "all in RAM", "r") + card2(258, 84, 80, 50, "Storage", "S3, R2", "g");
            s += arr(116, 109, 140, 109, "r") + arr(230, 109, 254, 109, "r") + mid(182, 172, "200 x 100 MB = 20 GB", "r") + mid(182, 192, "simple, good for small images", "", 9.8);
            s += panel(370, 12, 336, 218, "PRESIGNED URL", "g");
            s += card2(386, 132, 92, 50, "Browser", "100 MB", "b") + card2(492, 52, 92, 46, "Node", "0 MB", "p") + card2(598, 132, 92, 50, "Storage", "S3, R2", "g");
            s += arr(420, 130, 488, 82, "b") + note(386, 92, "1. may I?", "b", "start", 9.8) + arr(506, 100, 462, 128, "p") + note(506, 124, "2. signed URL", "p", "start", 9.8);
            s += arr(480, 157, 594, 157, "g") + mid(537, 174, "3. PUT the file", "g", 9.8);
            return s + mid(538, 214, "4. server asks the storage: is it there?", "", 9.8);
        }, "The signature fixes the place, the size, the type and five minutes. Then check before you show it", "p"),

        "optimistic-like": diagram("Optimistic Like: Show 11 at Once, Put 10 Back If It Fails", 300, () => {
            let s = panel(18, 30, 196, 200, "onMutate (at the click)", "a");
            s += pill(32, 72, 168, 30, "1. cancel refetches", "s", 10) + pill(32, 112, 168, 30, "2. before = 10", "b", 10.4) + pill(32, 152, 168, 30, "3. cache = 11", "a", 10.4);
            s += mid(116, 208, "screen: 11 likes", "a", 11);
            s += card2(250, 101, 120, 58, "request", "about 200 ms", "p");
            s += arr(216, 130, 246, 130, "a");
            s += card2(410, 50, 134, 58, "success", "cache stays 11", "g");
            s += card2(410, 160, 134, 58, "onError", "put back 10", "r");
            s += curve("M 370 118 C 390 108 384 79 406 79", "g") + curve("M 370 142 C 390 152 384 189 406 189", "r");
            s += card2(584, 101, 118, 58, "onSettled", "ask the server", "b");
            s += curve("M 544 79 C 566 79 560 118 580 118", "g") + curve("M 544 189 C 566 189 560 142 580 142", "r");
            s += mid(643, 184, "the server's", "", 9.8) + mid(643, 198, "value wins", "", 9.8);
            return s;
        }, "Keep the old value: you need it to go back when the server refuses", "a"),

        "pubsub-two-servers": diagram("Ann Is on Server 1, Bob Is on Server 2", 270, () => {
            let s = card2(20, 34, 96, 46, "Ann", 'sends "hello"', "b") + card2(20, 146, 96, 46, "Bob", 'reads "hello"', "g");
            s += card2(214, 34, 140, 46, "Server 1", "knows only Ann", "p") + card2(214, 146, 140, 46, "Server 2", "knows only Bob", "p");
            s += box(476, 26, 214, 176, "a", 10) + txt(583, 52, "Redis channel", C.text, 12) + mid(583, 70, "chat:dune", "a") + mid(583, 170, "gives it to ALL", "") + mid(583, 186, "that listen", "");
            s += card(524, 96, 118, 34, '"hello"', "a", 12);
            s += arr(118, 50, 210, 50, "b") + arr(356, 48, 472, 48, "a") + mid(414, 40, "1. publish", "a", 9.8);
            s += arr(474, 72, 358, 72, "g") + mid(414, 87, "2. deliver", "g", 9.8) + arr(212, 70, 120, 70, "g");
            s += arr(474, 169, 358, 169, "g") + mid(414, 161, "2. deliver", "g", 9.8) + arr(212, 169, 120, 169, "g");
            return s + seg(284, 84, 284, 142, "r", "5 4") + note(294, 117, "no way without Redis", "r", "start", 9.8);
        }, "A connection belongs to one process, so an event must reach every process", "a"),

        "cache-write-order": diagram("Price from 9 to 12, and a Reader Comes in Between", 296, () => {
            const side = (x, title, k, rows, end) => panel(x, 12, 336, 228, title, k) + mid(x + 206, 60, "database", "", 9.8) + mid(x + 286, 60, "cache", "", 9.8) +
                rows.map(([what, wk, db, dk, ca, ck], i) => note(x + 16, 88 + i * 32, what, wk, "start", 10.2) + card(x + 174, 70 + i * 32, 64, 26, db, dk, 11) + card(x + 254, 70 + i * 32, 64, 26, ca, ck, 11)).join("") + mid(x + 168, 224, end, k);
            return side(14, "DELETE, THEN WRITE", "r", [["at the start", "", "9", "b", "9", "b"], ["delete the key", "a", "9", "b", "empty", "s"], ["a reader fills it", "r", "9", "b", "9", "r"], ["write the price", "a", "12", "g", "9", "r"]], "old price until the TTL ends") +
                side(370, "WRITE, THEN DELETE", "g", [["at the start", "", "9", "b", "9", "b"], ["write the price", "a", "12", "g", "9", "a"], ["delete the key", "a", "12", "g", "empty", "s"], ["a reader fills it", "g", "12", "g", "12", "g"]], "old only for a moment");
        }, "First the truth, then throw the copy away. The TTL heals what still goes wrong", "p"),

        "outbox": diagram("The Order and the Note Are Saved Together", 282, () => {
            let s = card2(18, 78, 92, 50, "API", "POST /orders", "b") + arr(112, 103, 142, 103, "a");
            s += box(146, 28, 176, 150, "a", 10) + mid(234, 48, "ONE TRANSACTION", "a", 9.8) + card2(162, 60, 144, 46, "orders", "o1 reserved", "g") + card2(162, 118, 144, 46, "outbox", "mail-o1  new", "p");
            s += arr(324, 141, 356, 141, "p") + card2(360, 116, 92, 50, "Relay", "every second", "p") + arr(454, 141, 482, 141, "p") + card2(486, 116, 92, 50, "Queue", "jobId mail-o1", "a") + arr(580, 141, 606, 141, "a") + card2(610, 116, 92, 50, "Worker", "sends the mail", "g");
            s += card2(610, 28, 92, 46, "Customer", "1 mail", "g") + arr(656, 114, 656, 78, "g");
            s += note(360, 48, "dies here? the note is still there", "r", "start", 9.8) + arr(438, 56, 408, 112, "r", "4 4");
            return s + mid(234, 202, "both or none", "a") + mid(530, 202, "may run twice: the ID stops a second mail", "", 9.8);
        }, "Never write into two systems at once: write into one, and let a relay carry it over", "a"),

        "shared-schema": diagram("One Schema in shared: Form and Route Use the Same Rule", 300, () => {
            let s = card2(262, 16, 196, 50, "shared/review.js", "NewReview (Zod)", "p");
            s += panel(18, 100, 250, 140, "client (browser)", "b") + panel(452, 100, 250, 140, "server", "g");
            s += curve("M 258 41 C 180 41 143 60 143 96", "p") + curve("M 462 41 C 540 41 577 60 577 96", "p");
            s += mid(143, 156, 'form: text "Great"', "w", 11) + mid(143, 178, '"at least 10 characters"', "r", 10) + pill(48, 196, 190, 28, "check for comfort", "b", 10.4);
            s += mid(577, 156, "POST /reviews: 400", "w", 11) + mid(577, 178, "same message", "r", 10) + pill(482, 196, 190, 28, "check for safety", "g", 10.4);
            s += arr(272, 172, 448, 172, "a", "5 5") + mid(360, 162, "POST /reviews", "a", 10.4) + mid(360, 192, "curl can skip the form", "", 9.8);
            s += mid(360, 224, "models: server only", "", 9.8);
            return s;
        }, "The form is for comfort, the route is for safety: both import the same schema", "p"),

        "test-levels": diagram("Three Kinds of Tests: Many Fast Ones Below, Few Slow Ones Above", 270, () => {
            const layer = (x, y, w, title, sub, k) => card2(x, y, w, 54, title, sub, k);
            let s = layer(150, 26, 240, "end to end", 'Ann searches, buys, "Thank you"', "a");
            s += layer(100, 90, 340, "integration", "POST /orders twice: 201 and 409", "g");
            s += layer(50, 154, 440, "unit", "30 euros: no shipping", "b");
            s += pill(522, 38, 176, 30, "about 5 s · 3 or 4", "a") + pill(522, 102, 176, 30, "about 20 ms · per route", "g") + pill(522, 166, 176, 30, "about 0.1 ms · many", "b");
            s += seg(394, 53, 518, 53, "s", "3 5") + seg(444, 117, 518, 117, "s", "3 5") + seg(494, 181, 518, 181, "s", "3 5");
            return s;
        }, "Most MERN bugs sit between the parts: integration tests with a real MongoDB find them", "g"),

        "alarm-to-cause": diagram("From Alarm to Cause: WHAT, Then WHERE, Then WHY", 290, () => {
            let s = pill(18, 20, 90, 36, "metric", "b") + card(124, 20, 456, 36, "p95 of POST /orders is 4 s since 14:05", "r") + note(596, 42, "WHAT, when", "r", "start", 11);
            s += pill(18, 72, 90, 110, "trace", "p") + box(124, 72, 456, 110, "s") + note(596, 131, "WHERE", "a", "start", 11);
            s += note(136, 92, "POST /orders  4.1 s", "w") + box(270, 82, 296, 14, "b", 3);
            s += note(136, 118, "find books") + box(270, 108, 3, 14, "s", 1) + note(280, 119, "6 ms");
            s += note(136, 144, "payment.charge", "a") + box(270, 134, 290, 14, "a", 3) + txt(415, 145, "4,020 ms", C.text, 10);
            s += note(136, 170, "insert order") + box(560, 160, 3, 14, "s", 1) + note(552, 171, "9 ms", "", "end");
            s += pill(18, 198, 90, 36, "log", "g") + card(124, 198, 456, 36, 'r-88: "payment: retry 3, timeout"', "g") + note(596, 220, "WHY", "g", "start", 11);
            return s;
        }, "One request ID ties the three together: here the payment service is the cause", "a"),

        "docker-layer-cache": diagram("Change One Letter of Code: Line Order Decides What Runs Again", 280, () => {
            let s = panel(18, 16, 336, 208, "copy everything first", "r") + panel(366, 16, 336, 208, "copy package*.json first", "g");
            s += card2(42, 56, 288, 40, "COPY . .", "your letter changed: run", "a") + card2(42, 104, 288, 40, "RUN npm ci", "runs again: about 60 s", "r");
            s += card2(390, 56, 288, 40, "COPY package*.json ./", "unchanged: cached", "g") + card2(390, 104, 288, 40, "RUN npm ci", "from the cache: about 2 s", "g") + card2(390, 152, 288, 40, "COPY . .", "your letter changed: run", "a");
            s += mid(186, 190, "every line below a change", "r") + mid(186, 208, "is built again", "r");
            s += mid(534, 212, "only the last copy is new", "g");
            return s;
        }, "Order the lines from rarely changed to often changed", "g"),

        "graceful-stop": diagram("A Container Stops Without Losing a Request", 290, () => {
            const X = (t) => 150 + t * 53;
            let s = "";
            [0, 2, 4, 6, 8, 10].forEach((t) => { s += seg(X(t), 40, X(t), 226, "s", "2 5", 1) + mid(X(t), 30, `${t} s`, "", 9.8); });
            const bar = (y, a, b, label, k) => patch(X(a), y, X(b) - X(a), 28) + box(X(a), y, X(b) - X(a), 28, k, 6) + txt((X(a) + X(b)) / 2, y + 18, label, P[k][0], 10);
            s += note(18, 66, "/ready", "w") + bar(48, 0, 10, "503: please send nobody else", "a");
            s += note(18, 104, "balancer", "w") + bar(86, 0, 5, "still sends requests", "b") + bar(86, 5.2, 10, "sends them elsewhere", "g");
            s += note(18, 142, "the door", "w") + bar(124, 0, 8, "open: late requests are still answered", "g") + bar(124, 8.2, 10, "closed", "s");
            s += note(18, 180, "request A", "w") + bar(162, 0, 3, "finished in peace", "g") + patch(X(3) + 6, 166, 222, 20) + note(X(3) + 12, 180, "it was running when the signal came", "", "start", 9.8);
            s += note(18, 216, "database", "w") + bar(200, 0, 8.8, "connected", "b") + bar(200, 9, 10, "closed", "s");
            return s;
        }, "SIGTERM at 0 s: report, wait, finish, close. Stopping at once would cut A and refuse the late ones", "g"),

        "narrow-bridge": diagram("The Smallest Number Decides", 288, () => {
            const row = (y, title, tk, vals) => {
                let s = note(18, y - 10, title, tk, "start", 10.8);
                vals.forEach(([n, v, h, k], i) => {
                    const x = 18 + i * 236, cy = y + 34;
                    s += box(x, cy - h / 2, 212, h, k, 6) + txt(x + 106, cy + 4, `${n}  ${v}/s`, h > 20 ? C.text : P[k][0], 10.6);
                    if (i < 2) s += arr(x + 214, cy, x + 232, cy, "s");
                });
                return s;
            };
            return row(32, "5 connections, 50 ms per query:  5 / 0.05 s = 100 queries per second", "r", [["Server", "2,000", 52, "b"], ["Pool", "100", 18, "r"], ["Database", "5,000", 64, "b"]]) +
                row(140, "the same pool with an index, 5 ms per query:  5 / 0.005 s = 1,000", "g", [["Server", "2,000", 52, "b"], ["Pool", "1,000", 40, "g"], ["Database", "5,000", 64, "b"]]);
        }, "More servers would not have helped. Find the narrow place, widen it, measure again", "a"),

        "symptom-map": diagram("Each Symptom Points to One First Suspect", 310, () => {
            const rows = [["all slow, Node CPU 100 %", "event loop blocked · topic 19"], ["all slow, CPUs idle", "pool full or slow service · 50"], ["only one route slow", "missing index · topic 26"],
                ["slow every full hour", "job or expired cache · 43, 44"], ["memory rises, restart", "memory leak · topic 22"], ["errors after a release", "the release: roll back · 49"]];
            let s = card2(18, 118, 128, 56, "what do", "you see?", "p");
            rows.forEach(([seen, suspect], i) => {
                const y = 16 + i * 40, last = i === 5;
                s += curve(`M 148 146 C 180 146 170 ${y + 16} 200 ${y + 16}`, last ? "r" : "s");
                s += card(204, y, 208, 32, seen, last ? "r" : "b", 10.6) + arr(414, y + 16, 440, y + 16, last ? "r" : "a") + card(444, y, 258, 32, suspect, last ? "r" : "g", 10.4);
            });
            return s;
        }, "After a release: roll back first, look for the cause afterwards", "r"),

        "problem-kinds": diagram("Eight Kinds of Tasks: the Signal Gives the First Step", 268, () => {
            const kinds = [["1. new feature", "fix data shape"], ["2. how to store?", "list the screens"], ["3. it is slow", "measure first"], ["4. sometimes wrong", "look for a race"],
                ["5. must not get lost", "what if it dies?"], ["6. who may do this?", "known? allowed?"], ["7. should be live", "how old is ok?"], ["8. more users", "run a load test"]];
            let s = mid(96, 22, "signal", "a", 11) + mid(266, 22, "first step", "g", 11) + mid(450, 22, "signal", "a", 11) + mid(620, 22, "first step", "g", 11);
            kinds.forEach(([signal, step], i) => {
                const x = i < 4 ? 18 : 372, y = 34 + (i % 4) * 46;
                s += card(x, y, 156, 36, signal, "a", 10.6) + arr(x + 158, y + 18, x + 170, y + 18, "s") + card(x + 174, y, 148, 36, step, "g", 10.6);
            });
            return s;
        }, "Say the kind of problem aloud before you write code: the name brings the way", "b"),

        "function-line": diagram("Line of Functions: Each One Answers or Calls next, Never Both", 250, () => {
            let s = mid(350, 28, "each blue arrow is a call to next()", "b");
            const parts = [[18, 84, "request", "s"], [128, 84, "json", "b"], [238, 92, "session", "b"], [356, 84, "guard", "a"], [466, 90, "handler", "a"], [590, 112, "answer", "g"]];
            parts.forEach(([x, w, label, k], i) => {
                s += card(x, 48, w, 44, label, k);
                if (i) { const [px, pw] = parts[i - 1]; s += arr(px + pw + 2, 70, x - 4, 70, i === 5 ? "g" : i === 1 ? "s" : "b"); }
            });
            s += arr(398, 94, 398, 140, "r") + card2(322, 144, 152, 48, "403", "guard answers", "r");
            s += arr(511, 94, 560, 140, "r") + note(544, 114, "throw", "r") + card2(520, 144, 182, 48, "error handler", "sends the answer", "r");
            s += mid(160, 162, "a function that answers") + mid(160, 178, "ends the line");
            return s;
        }, "Answer and also call next, and two functions try to answer one request", "a"),

        "three-boxes": diagram("Three Boxes: the Server Trusts Nothing From the Left", 232, () => {
            let s = card2(18, 30, 170, 60, "Browser", "state (a copy)", "b") + card2(275, 30, 170, 60, "Server", "rules", "p") + card2(532, 30, 170, 60, "Database", "truth", "g");
            s += arr(190, 48, 271, 48, "b") + mid(231, 40, "JSON", "b") + arr(273, 74, 192, 74, "s");
            s += arr(447, 48, 528, 48, "p") + mid(488, 40, "BSON", "p") + arr(530, 74, 449, 74, "s");
            s += card(18, 122, 170, 40, "{ stars: 99 }", "r") + arr(190, 142, 271, 142, "r") + card(275, 122, 170, 40, "400: only 1 to 5", "a");
            s += seg(449, 142, 528, 142, "s", "4 4") + card(532, 122, 170, 40, "nothing stored", "s");
            return s + mid(103, 178, "anyone can change it");
        }, "The browser holds a copy, the server decides, the database keeps the truth", "a"),

        "checkout-crash-points": diagram("Four Small Steps, and Each One May Be Repeated", 300, () => {
            const st = [["1. Reserve", "key k1, stock - 1", "a"], ["2. Pay", "at the provider", "b"], ["3. Webhook", "paid + note", "p"], ["4. Mail", "from the outbox", "g"]];
            const die = [["dies before the answer?", "same key: same order"], ["dies before the webhook?", "it is sent again"], ["dies before the mail?", "the note is still there"]];
            let s = "";
            st.forEach(([n, sub, k], i) => { const x = 18 + i * 182; s += card2(x, 24, 138, 52, n, sub, k); if (i < 3) s += arr(x + 140, 50, x + 178, 50, "s"); });
            die.forEach(([q, a], i) => { const x = 18 + i * 182 + 160; s += seg(x, 58, x, 104, "r", "4 4") + mid(x, 118, q, "r", 9.8) + mid(x, 134, a, "g", 9.8); });
            s += mid(66, 100, "never paid?", "r", 9.8);
            s += `<path d="M 66 106 L 66 170" fill="none" stroke="${P.r[0]}" stroke-width="1.6" stroke-dasharray="4 4" marker-end="url(#arr-red)"/>`;
            s += card2(18, 176, 190, 46, "cancelled after 15 min", "the books go back", "r");
            s += arr(210, 199, 282, 199, "s") + mid(246, 190, "pays late", "", 9.4) + card2(286, 176, 184, 46, "refund-k1 in the outbox", "money goes back, once", "g");
            return s + note(490, 196, "every step checks the state", "w", "start", 10.4) + note(490, 212, "in its filter: state = reserved", "w", "start", 10.4);
        }, "Ask at every arrow: what if the process dies exactly here?", "a"),

        "rows-or-document": diagram("One Book: Four Rows in Three Tables, or One Document", 296, () => {
            let s = panel(18, 14, 300, 220, "Relational: three tables", "s");
            const row = (y, name, val) => note(34, y, name, "", "start", 10) + pill(34, y + 7, 268, 26, val, "b", 10.4);
            s += row(62, "books", "1 | Dune | author_id 7") + row(116, "authors", "7 | Frank Herbert | 1920") + note(34, 170, "book_tags (2 rows)", "", "start", 10) + pill(34, 177, 130, 26, "1 | sf", "b", 10.4) + pill(172, 177, 130, 26, "1 | classic", "b", 10.4);
            s += arr(322, 124, 388, 124, "a") + mid(355, 114, "join", "a", 10);
            s += panel(392, 14, 310, 220, "MongoDB: one document in books", "g");
            ['{', '  _id: "dune",', '  title: "Dune",', '  author: { name: "Frank Herbert",', '            born: 1920 },', '  tags: ["sf", "classic"]', '}'].forEach((t, i) => { s += `<g style="white-space:pre">` + note(420, 66 + i * 23, t.replace(/ /g, "\u00a0"), "w", "start", 11) + "</g>"; });
            return s;
        }, "Read one document and you have the book, its author and its tags", "g"),

        "elemmatch-same-element": diagram("$elemMatch: One Element Must Pass Both Tests", 300, () => {
            let s = "";
            const side = (x, title, k, m0, m1, res) => {
                s += panel(x, 14, 336, 226, title, k);
                [["element 0", 'math, 40 points', m0], ["element 1", 'art, 95 points', m1]].forEach(([n, v, marks], i) => {
                    const y = 56 + i * 64;
                    s += card2(x + 14, y, 138, 48, v, n, "b");
                    marks.forEach(([t, c], j) => { s += pill(x + 168, y + j * 26 - 1, 154, 23, t, c, 10); });
                });
                s += pill(x + 14, 196, 308, 30, res, k, 10.8);
            };
            side(18, '"scores.subject", "scores.points"', "r", [["math? yes", "a"], ["> 90? no", "s"]], [["math? no", "s"], ["> 90? yes", "a"]], "found: two elements share the work (wrong)");
            side(366, "scores: { $elemMatch: {...} }", "g", [["math? yes", "g"], ["> 90? no", "r"]], [["math? no", "r"], ["> 90? yes", "g"]], "not found: no element passes both (right)");
            return s;
        }, 'Looking for "math above 90"? Put both conditions inside one $elemMatch', "a"),

        "save-or-update-one": diagram("Two Buyers, Stock 3: save() Can Lose a Sale", 322, () => {
            let s = panel(18, 14, 336, 248, "findById(), change, save()", "r");
            const step = (x, y, label, k) => pill(x, y, 308, 28, label, k, 10.4);
            s += step(32, 54, "A reads the book: stock 3", "b") + step(32, 92, "B reads the book: stock 3", "p");
            s += step(32, 130, "A saves 3 - 1: stock = 2", "b") + step(32, 168, "B saves 3 - 1: stock = 2", "p");
            s += step(32, 218, "2 books sold, stock 2: one sale lost", "r");
            s += panel(366, 14, 336, 248, "updateOne({ $inc: { stock: -1 } })", "g");
            s += step(380, 72, "A: take one away: 3 becomes 2", "b") + step(380, 130, "B: take one away: 2 becomes 1", "p");
            s += arr(534, 102, 534, 126, "g") + arr(534, 160, 534, 214, "g") + step(380, 218, "2 books sold, stock 1: correct", "g");
            return s;
        }, "Editing a form: save(). Counting and stock: updateOne(), one trip and atomic", "a"),

        "four-screen-states": diagram("Every Data Screen Is in One of Four States", 320, () => {
            let s = card2(30, 100, 160, 58, "loading", "grey placeholder", "a");
            s += card2(470, 20, 220, 54, "success", "Dune, Emma, Ubik ...", "g");
            s += card2(470, 102, 220, 54, "empty", '"No books yet" + add button', "s");
            s += card2(470, 196, 220, 54, "error", '"Could not load" + Try again', "r");
            s += curve("M 110 96 C 160 30, 320 47, 464 47", "g") + mid(300, 36, "answer with books", "g", 10.4);
            s += arr(194, 129, 464, 129, "s") + mid(330, 120, "answer with 0 books", "", 10.4);
            s += curve("M 170 162 C 240 210, 340 214, 464 214", "r") + mid(330, 196, "request fails", "r", 10.4);
            s += curve("M 500 254 C 420 290, 120 280, 100 164", "a", "5 4") + mid(300, 252, "click Try again", "a", 10.4);
            return s;
        }, "Data is not there on the first drawing: design all four faces", "b"),

        "vertical-slice": diagram("Build One Feature Through All Layers, Then the Next", 340, () => {
            const rows = [["Page", "form and list"], ["API client", "fetch()"], ["API route", "check and answer"], ["Model", "MongoDB"]];
            const one = ["type 5 stars, click Send", "POST .../dune/reviews", "Zod: 1 to 5? then 201", "Review.create()"];
            let s = mid(281, 24, "slice 1: add a review", "a", 11) + mid(495, 24, "slice 2: list reviews", "", 11) + mid(637, 24, "slice 3: delete", "", 11);
            rows.forEach(([n, sub], i) => {
                const y = 38 + i * 60;
                s += card2(18, y, 136, 44, n, sub, "b") + card(172, y, 218, 44, one[i], "a", 10.8);
                s += card(426, y, 138, 44, "later", "s", 10.6) + card(578, y, 118, 44, "later", "s", 10.6);
                if (i < 3) s += arr(281, y + 46, 281, y + 58, "a");
            });
            return s + mid(281, 280, "works from end to end after this column", "g", 10.4);
        }, "A narrow slice is small but complete: problems show up while they are cheap", "a"),

        "one-origin-routes": diagram("One Server Answers All: the Order of the Routes Decides", 350, () => {
            let s = mid(100, 24, "request", "", 10.4) + mid(342, 24, "Express tries from top to bottom", "p", 10.4) + mid(600, 24, "answer and cache rule", "", 10.4);
            const rows = [
                ["/api/books", "1. an API route?", "JSON 200", "b"],
                ["/api/nope", "2. any other /api?", "JSON 404, not a page", "r"],
                ["/assets/app-a1b2.js", "3. a file in assets?", "file, keep for 1 year", "g"],
                ["/assets/old.js", "4. any other asset?", "404, not a page", "r"],
                ["/books/dune", "5. anything else", "index.html, no-cache", "a"],
            ];
            rows.forEach(([url, rule, out, k], i) => {
                const y = 36 + i * 52;
                s += card(18, y, 166, 38, url, "b", 10.6) + card(248, y, 188, 38, rule, "p", 10.8) + card(502, y, 196, 38, out, k, 10.6);
                s += arr(186, y + 19, 244, y + 19, "s") + arr(438, y + 19, 498, y + 19, k);
            });
            return s;
        }, "Asset names change with the content; index.html does not, so ask for it every time", "a"),

        "stream-backpressure": diagram("Backpressure: a Slow Receiver Slows Down the Sender", 300, () => {
            let s = card2(18, 80, 164, 62, "readable", "MongoDB cursor", "b");
            s += panel(264, 46, 192, 130, "buffer (limited)", "a");
            [0, 1, 2, 3].forEach((i) => { s += card(278 + i * 42, 94, 36, 40, "chunk", "a", 8.6 + 0.4); });
            s += mid(360, 160, "full", "a", 10.4);
            s += card2(538, 80, 164, 62, "writable", "res, slow network", "g");
            s += arr(186, 111, 260, 111, "b") + mid(223, 102, "chunks", "", 9.6) + arr(460, 111, 534, 111, "g") + mid(497, 102, "chunks", "", 9.6);
            s += curve("M 330 180 C 300 230, 130 225, 102 146", "r") + mid(222, 232, "write() returns false: pause", "r", 10.4);
            s += curve("M 620 146 C 610 215, 500 222, 420 180", "g", "5 4") + mid(540, 232, '"drain": continue', "g", 10.4);
            return s;
        }, "pipeline() obeys both signals, so memory stays small for 1 MB or 10 GB", "g"),

        "threads-or-processes": diagram("Worker Threads Free the Loop; More Processes Use More Cores", 322, () => {
            let s = panel(18, 14, 336, 248, "one process: worker threads", "p");
            s += card2(34, 58, 130, 58, "main thread", "answers requests", "g");
            [0, 1, 2].forEach((i) => { s += card2(216, 58 + i * 62, 122, 48, `worker ${i + 1}`, "calculates", "p"); s += arr(168, 87, 212, 82 + i * 62, "p"); });
            s += mid(100, 150, "send data: copied", "", 10) + mid(100, 168, "get result back", "", 10) + mid(100, 204, "goal: loop stays free", "g", 10.4);
            s += panel(366, 14, 336, 248, "several processes: cluster", "b");
            [0, 1, 2].forEach((i) => { const x = 380 + i * 105; s += card2(x, 100, 98, 50, `server ${i + 1}`, "own memory", "b") + arr(534, 76, x + 49, 96, "b") + arr(x + 49, 154, 534, 190, "a"); });
            s += pill(448, 50, 172, 25, "one shared port", "b", 10.4) + card2(444, 194, 180, 46, "MongoDB / Redis", "sessions and caches", "a");
            return s + mid(534, 255, "goal: use all cores", "g", 10.4);
        }, "Neither one speeds up a database query: that work happens in another program", "a"),

        "heap-sawtooth": diagram("A Leak Shows in the Lowest Points, Not in the Peaks", 300, () => {
            let s = "";
            const chart = (x, title, k, pts, low) => {
                s += panel(x, 14, 336, 226, title, k);
                s += seg(x + 30, 56, x + 30, 206) + seg(x + 30, 206, x + 318, 206) + note(x + 36, 58, "heapUsed", "", "start", 9.4) + note(x + 318, 222, "time", "", "end", 9.4);
                const line = (list, col, dash) => `<polyline points="${list.map(([a, b]) => `${x + a},${b}`).join(" ")}" fill="none" stroke="${P[col][0]}" stroke-width="2"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
                s += line(pts, "b") + line(low, k, "5 4");
            };
            chart(18, "healthy", "g", [[30, 180], [100, 110], [100, 180], [170, 110], [170, 180], [240, 110], [240, 180], [310, 110]], [[30, 180], [310, 180]]);
            chart(366, "leaking", "r", [[30, 180], [100, 122], [100, 162], [170, 104], [170, 144], [240, 86], [240, 126], [310, 68]], [[30, 180], [310, 120]]);
            return s + mid(186, 197, "low points stay level", "g", 10.4) + mid(560, 190, "low points rise", "r", 10.4);
        }, "Watch the value after each cleanup: a saw that climbs means something is still held", "a"),

        "aggregation-stages": diagram("3 Orders Go In, 2 Bestseller Rows Come Out", 306, () => {
            const cols = [
                ["3 orders", "s", ["ann paid", "bob paid", "ann cancelled"], ["b", "b", "s"]],
                ["$match: 2", "p", ["ann paid", "bob paid"], ["b", "b"]],
                ["$unwind: 3", "p", ["ann: dune x2", "ann: emma x1", "bob: dune x1"], ["a", "b", "a"]],
                ["$group: 2", "p", ["dune: sold 3", "emma: sold 1"], ["a", "b"]],
                ["$sort, $limit", "p", ["1. dune 3", "2. emma 1"], ["g", "g"]],
            ];
            let s = "";
            cols.forEach(([head, hk, rows, ks], i) => {
                const x = 18 + i * 142;
                s += pill(x, 24, 116, 28, head, hk, 10.8);
                rows.forEach((r, j) => { s += card(x, 70 + j * 46, 116, 36, r, ks[j], 10.4); });
                if (i < 4) s += arr(x + 119, 38, x + 138, 38, "a");
            });
            s += mid(76, 220, "cancelled: stops", "", 10) + mid(360, 220, "1 row per book line", "a", 10) + mid(502, 220, "2 + 1 = 3 dune", "a", 10);
            return s + mid(360, 244, "each stage reads only what the stage before passed on", "", 10.4);
        }, "Filter first: fewer documents reach every later stage, and $match can use an index", "a"),

        "lookup-left-join": diagram("$lookup Is a Left Join: Every Book Stays", 296, () => {
            let s = mid(95, 24, "books (input)", "b", 11) + mid(342, 24, "authors (foreign)", "p", 11) + mid(601, 24, "after $first + $ifNull", "g", 11);
            const rows = [["dune, authorId 7", "_id 7: Herbert", '["Herbert"]', "dune: Herbert", "g"], ["emma, authorId 8", "_id 8: Austen", '["Austen"]', "emma: Austen", "g"], ["anon, authorId 99", "no _id 99", "[ ]", "anon: unknown", "a"]];
            rows.forEach(([book, author, list, out, k], i) => {
                const y = 40 + i * 62;
                s += card(18, y, 154, 40, book, "b", 11) + card(266, y, 152, 40, author, i < 2 ? "p" : "s", 11) + card(520, y, 180, 40, out, k, 11);
                s += arr(174, y + 20, 262, y + 20, i < 2 ? "p" : "s", i < 2 ? "" : "5 4") + arr(420, y + 20, 516, y + 20, k);
                s += mid(468, y + 12, list, k, 10.4);
            });
            return s + mid(360, 232, "$lookup puts an array into each book, even an empty one", "", 10.4);
        }, "No partner does not remove the book; index the foreign field to avoid a scan per book", "g"),

        "explain-three-plans": diagram("Read a Plan from the Bottom Up and Compare the Numbers", 340, () => {
            const col = (x, title, k, top, bottom, keys, docs, ret, verdict) => {
                let s = panel(x, 14, 220, 270, title, k);
                if (top) {
                    s += card(x + 30, 58, 160, 34, top, "p", 10.4) + arr(x + 110, 138, x + 110, 96, "s") + card(x + 30, 142, 160, 34, bottom, k, 10.8);
                } else {
                    s += card(x + 30, 142, 160, 34, bottom, k, 10.8);
                }
                s += mid(x + 110, 200, `keys ${keys}`, "w", 10.6) + mid(x + 110, 218, `docs ${docs}`, "w", 10.6) + mid(x + 110, 236, `returned ${ret}`, "w", 10.6);
                return s + mid(x + 110, 266, verdict, k, 10.6);
            };
            return col(18, '{ price: 7 }', "r", "", "COLLSCAN", 0, 1000, 12, "reads all to find 12") +
                col(250, '{ tag: "t7" }', "a", "FETCH", "IXSCAN", 20, 20, 20, "reads just what it returns") +
                col(482, "tag, price fields only", "g", "PROJECTION_COVERED", "IXSCAN", 20, 0, 20, "covered: no documents");
        }, "Goal: documents examined is about the same as documents returned, or even 0", "g"),

        "schema-patterns-book": diagram("One Book Page: Keep What It Shows in One Document", 344, () => {
            let s = panel(196, 14, 328, 252, "books: dune (one read)", "a");
            s += card2(214, 56, 292, 54, "author: { id: 7, name: \"Herbert\" }", "extended reference", "b");
            s += card2(214, 124, 292, 54, "ratings: { count: 3, sum: 13, avg: 4.3 }", "computed", "p");
            s += card2(214, 192, 292, 54, "latestReviews: [ newest 2 ]", "subset", "g");
            s += card2(18, 56, 138, 54, "authors", "full profile", "s");
            s += card2(564, 124, 138, 54, "new rating", "4 stars", "a");
            s += card2(564, 192, 138, 54, "reviews", "all of them", "s");
            s += arr(158, 83, 210, 83, "b", "5 4") + mid(87, 130, "copy of the name", "", 10);
            s += arr(562, 151, 510, 151, "p") + mid(633, 112, "updated on write", "p", 10);
            s += arr(562, 219, 510, 219, "g", "5 4");
            return s + mid(360, 283, "the full data stays in its own collection", "", 10.4);
        }, "Each copy saves a read or a calculation, and must be kept in step on every write", "a"),

        "save-hook-bypass": diagram('New Title "Emma": Only save() Runs the pre("save") Hook', 300, () => {
            const side = (x, k, title, call, hook, hookK, slug, verdict) => {
                let s = panel(x, 14, 336, 230, title, k);
                s += card(x + 58, 56, 220, 34, call, "b", 10.6) + arr(x + 168, 92, x + 168, 108, "s");
                s += card(x + 58, 112, 220, 34, hook, hookK, 10.8) + arr(x + 168, 148, x + 168, 164, k);
                s += card2(x + 58, 168, 220, 46, 'title "Emma"', slug, k);
                return s + mid(x + 168, 232, verdict, k, 10.6);
            };
            return side(18, "g", "document.save()", 'book.title = "Emma"; save()', "hook runs: makes slug", "p", 'slug "emma"', "title and slug agree") +
                side(366, "r", "Model.updateOne()", 'updateOne(id, { title: "Emma" })', "hook skipped", "s", 'slug "dune-messiah"', "old slug stays: stale data");
        }, "Rules in save hooks do not guard updateOne: a password would be stored unhashed", "a"),

        "rank-fusion": diagram("Hybrid Search: Add Points for Places, Not for Scores", 340, () => {
            let s = mid(108, 24, "word search", "b", 11) + mid(322, 24, "vector search", "p", 11) + mid(584, 24, "sum of 1 / (60 + place)", "g", 11);
            const words = ["1. dune", "2. desert-cooking", "3. sand-castles"], meaning = ["1. solaris", "2. dune", "3. red-mars"];
            words.forEach((w, i) => { s += card(26, 40 + i * 48, 164, 36, w, i === 0 ? "a" : "b", 10.8); });
            meaning.forEach((w, i) => { s += card(240, 40 + i * 48, 164, 36, w, i === 1 ? "a" : "p", 10.8); });
            const out = [["dune", "1/61 + 1/62 = 0.0325", "g"], ["solaris", "1/61 = 0.0164", "p"], ["desert-cooking", "1/62 = 0.0161", "b"], ["sand-castles", "1/63 = 0.0159", "b"], ["red-mars", "1/63 = 0.0159", "p"]];
            out.forEach(([n, sum, k], i) => {
                const y = 38 + i * 45;
                s += card(468, y, 118, 34, n, k, 10.4) + note(596, y + 21, sum, k === "g" ? "g" : "", "start", 9.4);
            });
            s += mid(215, 196, "dune is in both lists,", "a", 10.6) + mid(215, 214, "so it gets two parts", "a", 10.6);
            return s + mid(215, 250, "raw scores (3.75, 0.81) are never added", "", 10.4);
        }, "Places can be compared between any two sorted lists; raw scores cannot", "g"),

        "layer-walk": diagram("GET /fail: next() Walks a List of Layers", 322, () => {
            let s = card2(18, 96, 130, 54, "GET /fail", "i = 0", "b");
            const rows = [["0  use /: set X-Mini", "runs, calls next()", "a"], ["1  get /hello", "path differs: skip", "s"], ["2  get /fail", 'throws "boom"', "r"], ["3  use: (err, req, res, next)", "answers 500", "g"]];
            rows.forEach(([layer, what, k], i) => {
                const y = 18 + i * 62;
                s += card(212, y, 250, 42, layer, k, 11) + note(478, y + 25, what, k === "s" ? "" : k, "start", 10.8);
                if (i < 3) s += arr(337, y + 44, 337, y + 60, i === 2 ? "r" : "a");
            });
            s += arr(150, 110, 208, 45, "a");
            return s + note(350, 196, "next(err)", "r", "start", 10.4) + mid(360, 264, "after an error, only layers with four parameters are used", "", 10.4);
        }, "Order in the list is order of execution: a layer below the answer never runs", "a"),

        "owner-in-query": diagram("Ann Asks for Bob's Order o2", 312, () => {
            const side = (x, k, title, q1, q2, found, out, sub) => {
                let s = panel(x, 14, 336, 242, title, k);
                s += card(x + 58, 56, 220, 32, "ann: GET /orders/o2", "b", 10.8) + arr(x + 168, 90, x + 168, 104, "s");
                s += card2(x + 38, 108, 260, 46, q1, q2, "p") + arr(x + 168, 156, x + 168, 170, k);
                s += card(x + 58, 174, 220, 32, found, k, 10.6);
                return s + mid(x + 168, 226, out, k, 11) + mid(x + 168, 244, sub, "", 10);
            };
            return side(18, "r", "only logged in?", 'findOne({ _id: "o2" })', "asks: does o2 exist?", "o2: bob, total 99", "200: ann sees Bob's order", "IDOR / BOLA") +
                side(366, "g", "owner in the query", 'findOne({ _id: "o2",', 'customer: "ann" })', "null: nothing matches", "404 Not found", "nobody learns that o2 exists");
        }, "Put the ownership rule inside the query: then it cannot be forgotten in an if", "g"),

        "defence-layers": diagram("Defence in Depth: Each Layer Stops a Different Attack", 340, () => {
            let s = mid(130, 24, "attack", "r", 11) + mid(394, 24, "layer (habit)", "a", 11) + mid(622, 24, "protects", "g", 11);
            const rows = [["5 password guesses", "rate limit: 3 per minute"], ["object instead of text", "schema on every input"], ["form on a foreign page", "SameSite + origin check"], ["<img onerror=...>", "React escaping + CSP"], ["server told to fetch inside", "allow only known hosts"]];
            const goal = ["accounts", "database", "your cookie", "visitors", "internal network"];
            rows.forEach(([attack, layer], i) => {
                const y = 38 + i * 50;
                s += card(18, y, 224, 38, attack, "r", 10.6) + card(286, y, 216, 38, layer, "a", 10.8) + card(546, y, 152, 38, goal[i], "g", 10.8);
                s += arr(244, y + 19, 282, y + 19, "r") + seg(506, y + 19, 542, y + 19, "g", "4 4");
            });
            return s;
        }, "No layer is perfect: when one fails, another one should still hold", "a"),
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
