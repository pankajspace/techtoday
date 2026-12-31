/* ==========================================================================
   TechToday - Web Security Course whiteboard SVG diagrams
   Fills every <div class="cs-diagram" data-cs-diagram="key"></div>.
   Same visual language as the other TechToday courses. No dependencies.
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

    /* Vertical lanes with time going down. names: [[x, label, colour]] */
    const lanes = (names, y, bottom, w = 150) => names.map(([x, label, k]) =>
        seg(x, y + 30, x, bottom, "s", "3 4", 1.2) + card(x - w / 2, y, w, 30, label, k, 11)).join("");
    /* Dark outline, so that a lane behind the text does not cross the letters */
    const halo = (text) => text.replace(/<text /g, `<text paint-order="stroke" stroke="${C.bg}" stroke-width="5" `);
    /* One message between two lanes with its text above the line */
    const msg = (x1, x2, y, label, k = "b", dash = "") => {
        const d = x2 > x1 ? 1 : -1;
        return arr(x1 + 4 * d, y, x2 - 4 * d, y, k, dash) + halo(mid((x1 + x2) / 2, y - 8, label, k, 10));
    };

    const DIAGRAMS = {
        "cert-lifetimes": diagram("A Public Certificate Lives Shorter Every Year", 246, () =>
            [["before March 2026", 398, "s"], ["since 15 March 2026", 200, "a"], ["from 15 March 2027", 100, "b"], ["from 15 March 2029", 47, "g"]]
                .map(([label, days, k], i) => {
                    const y = 20 + i * 42;
                    return note(186, y + 18, label, k === "s" ? "" : k, "end", 11) + box(200, y, days, 28, k, 5) + note(210 + days, y + 18, `${days} days`, "w", "start", 11);
                }).join(""), "Renew with a program at two thirds of the life: day 133, day 66, day 31", "g"),

        "sop-send-read": diagram("The Same-Origin Policy Blocks Reading, Not Sending", 262, () => {
            let s = card2(24, 40, 150, 140, "blog.example", "a foreign script", "r") + card2(284, 20, 150, 176, "Your browser", "logged in at the bank", "b");
            s += card2(546, 82, 150, 52, "bank.example", "sees your cookie", "g");
            s += arr(176, 62, 280, 62, "a") + mid(228, 52, "1. send", "a") + arr(436, 62, 542, 92, "a") + mid(502, 60, "passes", "a");
            s += arr(542, 128, 438, 158, "g") + mid(500, 164, "2. answer", "g");
            s += seg(280, 158, 236, 158, "r", "5 4") + txt(224, 163, "×", P.r[0], 18) + mid(228, 184, "3. read: blocked", "r");
            return s;
        }, "The request has already arrived at the bank: that is why CSRF needs its own defence", "p"),

        "cookie-scope": diagram("Who Receives the Cookie of shop.example?", 262, () => {
            const side = (x, title, k, rows) => panel(x, 12, 336, 194, title, k) + rows.map(([host, get], i) =>
                card(x + 18, 56 + i * 36, 176, 28, host, get ? "b" : "s", 10.8) + arr(x + 198, 70 + i * 36, x + 222, 70 + i * 36, get ? k : "s", get ? "" : "4 4") +
                note(x + 232, 74 + i * 36, get ? "gets it" : "nothing", get ? k : "")).join("");
            const hosts = ["shop.example", "api.shop.example", "blog.shop.example", "evil.example"];
            return side(14, "NO DOMAIN, WITH __Host-", "g", hosts.map((h, i) => [h, i === 0])) + side(370, "Domain=shop.example", "r", hosts.map((h, i) => [h, i < 3]));
        }, "With Domain, one hole in the old blog is enough to receive every session", "a"),

        "cors-preflight": diagram("CORS: The Browser Asks First and Decides Last", 306, () => {
            let s = lanes([[110, "Page script", "b"], [360, "Browser", "p"], [610, "api.example", "g"]], 12, 250);
            s += msg(110, 360, 68, "fetch PUT, JSON", "b") + msg(360, 610, 96, "OPTIONS: may app.example PUT?", "a");
            s += msg(610, 360, 126, "yes: this origin, this method", "g") + msg(360, 610, 158, "PUT /orders/5", "b") + msg(610, 360, 190, "200 + Allow-Origin", "g");
            return s + msg(360, 110, 222, "origin fits: script may read", "g") + mid(485, 236, "no header: the answer stays hidden", "r", 9.8);
        }, "The server writes the rule, the browser applies it. curl never asks", "p"),

        "key-rotation": diagram("Change a Key Without an Outage", 256, () => {
            const X = (t) => 150 + t * 130;
            let s = ["1. create new", "2. apps change", "3. old key off", "4. clean up"].map((t, i) => mid(X(i) + 65, 26, t, "", 10.4) + seg(X(i), 34, X(i), 46, "s", "", 1.1)).join("");
            s += note(24, 68, "old key", "a") + box(X(0) - 6, 50, 266, 28, "a", 5) + mid(X(1), 68, "valid", "a") + pill(X(2) + 6, 50, 246, 28, "worthless", "s");
            s += note(24, 114, "new key", "g") + box(X(0) + 30, 96, 486, 28, "g", 5) + mid(X(2), 114, "valid", "g");
            s += note(24, 160, "apps use", "b") + pill(X(0) - 6, 142, 130, 28, "old", "a") + pill(X(1) + 4, 142, 122, 28, "old and new", "b") + pill(X(2) + 6, 142, 246, 28, "new", "g");
            return s;
        }, "Both keys are valid for a while, so there is no moment without a working key", "g"),

        "csp-nonce": diagram("A Nonce Marks the Scripts That Are Yours", 264, () => {
            let s = card2(20, 84, 166, 50, "Header", "nonce-r7Qx", "p");
            [["<script nonce=\"r7Qx\">", "from your server", "g", "runs"], ["<script>", "came with a comment", "r", "blocked: no word"], ["<script nonce=\"k3Jx\">", "copied from yesterday", "r", "blocked: old word"]].forEach(([tag, sub, k, res], i) => {
                const y = 20 + i * 62;
                s += card2(258, y, 226, 48, tag, sub, k === "g" ? "b" : "s") + arr(188, 109, 254, y + 24, k === "g" ? "g" : "s", k === "g" ? "" : "5 4") + arr(486, y + 24, 524, y + 24, k) + note(534, y + 28, res, k, "start", 11);
            });
            return s;
        }, "The browser does not look for bad code: it runs only what carries today's word", "p"),

        "who-touches-whom": diagram("Four Kinds of Contact, Four Headers", 292, () => {
            let s = panel(16, 10, 150, 226, "FOREIGN SITE", "r") + panel(554, 10, 150, 226, "YOUR SITE", "g");
            [["sends a request", "check Sec-Fetch-Site", "API"], ["touches the window", "COOP", "window"], ["loads your file", "CORP", "images"], ["its file in your page", "COEP and CSP", "page"]].forEach(([how, header, part], i) => {
                const y = 52 + i * 46, back = i === 3;
                s += arr(172, y + 16, 256, y + 16, "a") + pill(260, y, 200, 32, header, "p", 11) + arr(464, y + 16, 548, y + 16, "g", "5 4");
                s += mid(91, y + 20, how.length > 20 ? "its file for you" : how, "r", 9.8) + mid(629, y + 20, part, "g", 10.6);
                if (back) s += "";
            });
            return s;
        }, "First ask who starts the contact, then the header is easy to choose", "p"),

        "xss-places": diagram("One Value, Four Places, Four Rules", 296, () => {
            let s = card2(18, 104, 128, 52, "user text", "unknown", "a");
            [["<p>HERE</p>", "text", "escape & and <"], ["value=\"HERE\"", "attribute", "quotes + escape"], ["href=\"HERE\"", "link", "allow https only"], ["innerHTML", "real HTML", "sanitizer"]].forEach(([place, name, rule], i) => {
                const y = 14 + i * 58;
                s += arr(148, 130, 216, y + 23, "a") + card2(220, y, 170, 46, place, name, "b") + arr(392, y + 23, 442, y + 23, "p") + pill(446, y + 6, 176, 34, rule, "p", 11) + note(634, y + 27, "safe", "g", "start", 11);
            });
            return s;
        }, "Escaping alone does not stop javascript: in a link. Ask first where the value lands", "r"),

        "csrf-two-senders": diagram("CSRF: The Cookie Is the Same, the Sender Is Not", 262, () => {
            let s = card2(20, 30, 156, 50, "shop.example", "your form", "g") + card2(20, 136, 156, 50, "evil.example", "hidden form", "r");
            s += card2(266, 83, 130, 50, "Browser", "adds the cookie", "b") + arr(178, 58, 262, 98, "g") + arr(178, 160, 262, 120, "r");
            s += arr(398, 108, 440, 108, "b") + card2(444, 70, 124, 76, "Your server", "who started it?", "p");
            s += arr(570, 90, 606, 60, "g") + pill(560, 24, 146, 32, "same-origin: ok", "g", 10.4) + arr(570, 128, 606, 156, "r") + pill(560, 160, 146, 32, "cross-site: 403", "r", 10.4);
            return s;
        }, "The cookie proves who the user is, not that the user wanted this", "p"),

        "sql-two-ways": diagram("The Same Input as Text and as a Parameter", 278, () => {
            const side = (x, title, k, rows, out) => panel(x, 12, 336, 212, title, k) + rows.map(([l, t, c], i) =>
                note(x + 16, 64 + i * 42, l) + card(x + 84, 46 + i * 42, 238, 28, t, c, 10.4)).join("") + arr(x + 203, 158, x + 203, 180, k) + pill(x + 84, 184, 238, 28, out, k, 11);
            return side(14, "JOINED STRING", "r", [["input", "' OR 1=1 --", "a"], ["SQL text", "owner = '' OR 1=1 --'", "r"], ["meaning", "a new question", "r"]], "2 rows: everything") +
                side(370, "PARAMETER", "g", [["input", "' OR 1=1 --", "a"], ["SQL text", "owner = ?", "g"], ["value", "' OR 1=1 --", "b"]], "0 rows: no such owner");
        }, "The database reads the question before it sees the value, so the value cannot change it", "g"),

        "ssrf-inside": diagram("SSRF: Your Server Stands Behind the Wall", 290, () => {
            let s = card2(18, 100, 120, 50, "Stranger", "gives a URL", "r") + box(268, 12, 438, 224, "s", 12) + mid(487, 32, "YOUR NETWORK", "", 10.6);
            s += card2(292, 100, 130, 50, "Your server", "opens the URL", "b") + arr(140, 118, 288, 118, "a") + mid(203, 108, "/preview?url=", "a", 9.8);
            s += card2(534, 50, 154, 46, "Admin page", "localhost:9000", "s") + card2(534, 112, 154, 46, "Metadata service", "169.254.169.254", "s") + card2(534, 174, 154, 46, "Database", "10.0.0.5", "s");
            s += arr(424, 112, 530, 76, "r") + arr(424, 125, 530, 135, "r") + arr(424, 140, 530, 192, "r");
            return s + seg(78, 152, 78, 208, "r", "5 4") + arr(78, 208, 262, 208, "r", "5 4") + txt(172, 200, "× directly: closed", P.r[0], 10.4);
        }, "Check the IP address of the connection, or do not accept a URL at all", "r"),

        "upload-steps": diagram("Five Gates Between an Upload and Another User", 252, () => {
            const g = [["1. Size", "max 5 MB", "50 GB", "p"], ["2. Type", "first bytes", "HTML as .png", "p"], ["3. New name", "9b1c.bin", "../../app.js", "p"], ["4. Store", "private", "web folder", "b"], ["5. Serve", "other site", "your origin", "g"]];
            return g.map(([t, sub, bad, k], i) => {
                const x = 18 + i * 140;
                return card2(x, 34, 112, 56, t, sub, k) + (i < 4 ? arr(x + 115, 62, x + 136, 62, "g") : "") + arr(x + 56, 94, x + 56, 128, "r", "5 4") + pill(x, 132, 112, 30, bad, "r", 10);
            }).join("") + mid(360, 186, "stopped at this gate", "r", 10.4);
        }, "Name, type and size are claims of the sender. The server decides all three again", "g"),

        "passkey-login": diagram("A Passkey Signs the Site, Not Only the Challenge", 292, () => {
            let s = lanes([[110, "Server", "g"], [360, "Browser", "b"], [610, "Device", "p"]], 12, 236);
            s += msg(110, 360, 70, "challenge: 81f2", "b") + msg(360, 610, 100, "sign 81f2 + shop.example", "a") + halo(mid(610, 124, "finger or PIN", "p", 9.8));
            s += msg(610, 110, 152, "signature (the private key stays in the device)", "g") + halo(mid(110, 178, "public key fits: welcome", "g", 9.8));
            return s + halo(mid(420, 206, "copy at evil.example: the browser offers no passkey", "r", 10.4) + mid(420, 224, "there is no word that the user could type in", "r", 10.4));
        }, "Nothing secret is sent and nothing secret is stored, so there is nothing to steal", "g"),

        "session-life": diagram("A Session Gets a New Id at Every Change of Rights", 262, () => {
            let s = card2(18, 44, 120, 50, "Visitor", "id abc", "s") + arr(140, 69, 220, 69, "a") + mid(180, 58, "login", "a");
            s += card2(224, 44, 130, 50, "User", "new id K81...", "b") + arr(356, 69, 446, 69, "a") + mid(400, 58, "admin mode", "a", 9.8);
            s += card2(450, 44, 120, 50, "Admin", "new id Q27...", "p") + arr(510, 98, 510, 142, "r") + note(520, 124, "logout", "r");
            s += arr(289, 98, 440, 158, "r") + mid(296, 164, "30 min idle or 12 h", "r", 9.8) + card2(444, 146, 132, 46, "Deleted", "on the server", "r");
            return s + pill(18, 146, 170, 32, "abc: opens nothing", "s", 10.6) + arr(78, 98, 78, 142, "s", "5 4");
        }, "An id from before the login must be worthless after it (session fixation)", "p"),

        "oauth-code": diagram("OAuth Code Flow: The Browser Carries Only a Code", 326, () => {
            let s = lanes([[110, "Browser", "b"], [360, "Your app", "p"], [610, "Login server", "g"]], 12, 270);
            s += msg(360, 110, 66, "redirect + state + challenge", "b") + msg(110, 610, 98, "user logs in and agrees", "a") + msg(610, 110, 130, "code c-12", "a");
            s += msg(110, 360, 162, "code c-12 + state", "a") + msg(360, 610, 194, "code + verifier", "p") + msg(610, 360, 226, "ID token, access token", "g");
            return s + msg(360, 110, 258, "own session cookie", "b") + mid(485, 246, "hash(verifier) = challenge?", "", 9.8);
        }, "A stolen code is useless: the thief does not have the verifier (PKCE)", "g"),

        "authz-levels": diagram("Three Checks for One Request", 282, () => {
            const rows = [["1. Function", "may customers call this?", "DELETE /users/8", "403"], ["2. Object", "is it Ann's invoice?", "GET /invoices/992", "404"], ["3. Field", "may Ann see this field?", "internalNote", "left out"]];
            let s = card2(18, 88, 104, 52, "Ann", "logged in", "b");
            rows.forEach(([t, q, bad, res], i) => {
                const x = 160 + i * 188;
                s += arr(i ? x - 24 : 124, 114, x - 4, 114, "g") + box(x, 60, 160, 108, "p", 9) + txt(x + 80, 90, t, C.text, 12) + mid(x + 80, 118, q, "p", 9.6);
                s += arr(x + 80, 172, x + 80, 194, "r", "5 4") + mid(x + 80, 210, bad, "r", 10) + mid(x + 80, 226, res, "", 10);
            });
            return s + mid(440, 40, "yes, yes, yes  →  200 with invoice 991", "g", 11);
        }, "Most serious holes are a missing check number 2", "r"),

        "api-gates": diagram("Five Gates in Front of Every API Route", 240, () => {
            const g = [["Shape", "schema", "400"], ["Caller", "session, key", "401"], ["Rate", "points", "429"], ["Permission", "owner?", "404"], ["Output", "chosen fields", "200"]];
            return g.map(([t, sub, code], i) => {
                const x = 40 + i * 134, k = i === 4 ? "g" : "p";
                return card2(x, 36, 106, 60, t, sub, k) + (i < 4 ? arr(x + 109, 66, x + 130, 66, "g") : "") + arr(x + 53, 100, x + 53, 132, i === 4 ? "g" : "r", i === 4 ? "" : "5 4") + pill(x + 18, 136, 70, 30, code, i === 4 ? "g" : "r", 11.5);
            }).join("") + arr(12, 66, 36, 66, "a");
        }, "Cheap checks first, and nobody reaches the route without passing all of them", "p"),

        "coupon-race": diagram("Race Condition: Both Requests Read the Old Value", 300, () => {
            const side = (x, title, k, rows) => panel(x, 12, 336, 232, title, k) + rows.map(([who, what, c], i) =>
                note(x + 16, 72 + i * 38, who) + card(x + 96, 52 + i * 38, 224, 30, what, c, 10.8)).join("");
            return side(14, "READ, DECIDE, WRITE", "r", [["request A", "read: unused", "b"], ["request B", "read: unused", "b"], ["request A", "write: used", "a"], ["request B", "write: used", "a"], ["result", "2 x 10 EUR off", "r"]]) +
                side(370, "ONE CONDITIONAL UPDATE", "g", [["request A", "set used if unused", "b"], ["database", "1 row changed", "g"], ["request B", "set used if unused", "b"], ["database", "0 rows changed", "s"], ["result", "1 x 10 EUR off", "g"]]);
        }, "Put the condition into the write, then look at the number of changed rows", "g"),

        "ai-triangle": diagram("A Leak Needs All Three Corners", 290, () => {
            let s = seg(360, 70, 176, 170, "r", "", 2) + seg(360, 70, 544, 170, "r", "", 2) + seg(248, 196, 472, 196, "r", "", 2);
            s += card2(270, 22, 180, 48, "Private data", "mails, orders, files", "b") + card2(68, 172, 180, 48, "Foreign text", "mail, web page, review", "a") + card2(472, 172, 180, 48, "A way out", "send, link, image", "p");
            return s + mid(360, 130, "all three: leak possible", "r", 11) + mid(360, 150, "two of three: fine", "g", 11) + mid(360, 216, "or ask the user here", "g", 10.4);
        }, "You cannot make the model obey. You can take away one corner in your code", "g"),

        "stride-flow": diagram("STRIDE on One Drawing: Upload a Profile Photo", 296, () => {
            let s = card2(20, 84, 116, 50, "Browser", "Ann", "b") + card2(262, 84, 116, 50, "API", "checks", "p") + card2(420, 14, 116, 46, "Log", "who, when", "s") + card2(440, 156, 126, 50, "Storage", "files", "b") + card2(584, 84, 120, 50, "Other users", "see the photo", "g");
            s += arr(138, 109, 258, 109, "a") + seg(198, 20, 198, 222, "r", "6 5", 1.6) + mid(198, 238, "trust boundary", "r", 10);
            s += arr(380, 96, 430, 64, "s") + arr(380, 122, 436, 160, "b") + arr(568, 166, 616, 138, "g");
            s += mid(78, 74, "S: really Ann?", "a", 10) + mid(78, 156, "T: really a photo?", "a", 10) + mid(320, 74, "D: 10,000 uploads?", "a", 10) + note(546, 40, "R: can we prove it?", "a") + mid(350, 188, "E: whose folder?", "a", 10) + mid(666, 156, "I: public?", "a", 10);
            return s;
        }, "One question per arrow and box. The answers become requirements", "p"),

        "supply-chain-points": diagram("Five Stations, Five Attacks, Five Defences", 290, () => {
            const g = [["Author", "stolen token", "2nd factor"], ["Pipeline", "foreign code", "two jobs"], ["Registry", "similar name", "own scope"], ["Install", "install script", "blocked"], ["Your app", "known hole", "audit"]];
            return note(18, 26, "attack", "r") + note(18, 218, "defence", "g") + g.map(([t, bad, good], i) => {
                const x = 18 + i * 140;
                return pill(x, 38, 118, 30, bad, "r", 10.2) + arr(x + 59, 71, x + 59, 94, "r", "5 4") + card(x, 98, 118, 44, t, "b", 12) + (i < 4 ? arr(x + 121, 120, x + 136, 120, "s") : "") + arr(x + 59, 169, x + 59, 146, "g") + pill(x, 172, 118, 30, good, "g", 10.2);
            }).join("");
        }, "A lockfile, 3 days of waiting and no stored tokens cover most of this picture", "g"),

        "two-jobs": diagram("Foreign Code and Secrets Never Meet", 262, () => {
            let s = panel(16, 14, 280, 184, "JOB: TEST", "a") + panel(424, 14, 280, 184, "JOB: RELEASE", "g");
            s += [["pull request of a stranger", "a"], ["rights: read the code", "b"], ["secrets: none", "g"]].map(([t, k], i) => card(34, 58 + i * 44, 244, 34, t, k, 11)).join("");
            s += [["only merged code from main", "g"], ["rights: publish one package", "b"], ["credential: 10 minutes, OIDC", "p"]].map(([t, k], i) => card(442, 58 + i * 44, 244, 34, t, k, 11)).join("");
            return s + arr(300, 119, 420, 119, "g") + mid(360, 108, "a person", "g") + mid(360, 138, "reviews", "g");
        }, "Worst case on the left: a red build. Worst case on the right needs a second person", "p"),

        "log-path": diagram("From a Refused Request to a Person", 246, () => {
            let s = card2(18, 44, 124, 50, "App", "refuses user 7", "b") + card2(206, 44, 130, 50, "Log store", "another system", "b") + card2(400, 44, 124, 50, "Rule", "20 per minute", "p") + card2(588, 44, 116, 50, "Person", "with a task", "g");
            s += arr(144, 69, 202, 69, "a") + arr(338, 69, 396, 69, "a") + arr(526, 69, 584, 69, "g") + mid(555, 58, "alert", "g");
            s += arr(80, 98, 80, 138, "s", "5 4") + card2(18, 142, 124, 46, "Local file", "can be deleted", "r") + arr(462, 98, 462, 138, "s") + pill(372, 142, 180, 32, "1 per minute: no call", "s", 10.4);
            return s;
        }, "Log many things, alert on few, and keep the copy where an attacker cannot reach it", "g"),

        "fail-open-closed": diagram("The Same Fault, Two Endings", 266, () => {
            const side = (x, title, k, rows) => panel(x, 12, 336, 196, title, k) + rows.map(([who, what, c], i) =>
                note(x + 16, 72 + i * 38, who) + card(x + 96, 52 + i * 38, 224, 30, what, c, 11)).join("");
            return side(14, "FAIL OPEN", "r", [["start", "allowed = true", "r"], ["ask", "service is down", "a"], ["catch", "{ } empty", "s"], ["result", "everybody is in", "r"]]) +
                side(370, "FAIL CLOSED", "g", [["start", "allowed = false", "g"], ["ask", "service is down", "a"], ["catch", "log + alert", "b"], ["result", "nobody is in", "g"]]);
        }, "Write the \"no\" first. Every other path has to earn its \"yes\"", "g"),

        "shop-trust-boundaries": diagram("The Price From the Browser Stops at the Boundary", 290, () => {
            let s = panel(14, 12, 224, 218, "ATTACKER CAN CHANGE", "r");
            s += pill(28, 52, 196, 28, "HTML, JavaScript", "s") + pill(28, 86, 196, 28, "cookies, form fields", "s") + pill(28, 120, 196, 28, "URL, headers, body", "s");
            s += card2(28, 164, 196, 52, "2 lamps, price 0.01", "sent by the browser", "a");
            s += seg(272, 36, 272, 230, "r", "6 5", 2) + mid(272, 24, "boundary 1", "r") + arr(228, 190, 328, 134, "a");
            s += card2(332, 98, 156, 64, "server: check", "lamp: 2 x 45 = 90", "g") + card2(560, 40, 146, 52, "database", "stores total 90", "b") + card2(560, 166, 146, 52, "payment company", "replies are input", "r");
            s += arr(490, 112, 556, 70, "g") + arr(474, 166, 556, 182, "b") + arr(556, 206, 456, 168, "r", "5 4");
            return s + seg(522, 162, 522, 230, "r", "6 5", 2) + mid(466, 224, "boundary 2", "r") + mid(410, 30, "YOU CONTROL", "g", 10.6);
        }, "Check data each time it changes owner. The server looks the price up itself", "g"),

        "proxy-app-path-gap": diagram("Proxy and App Read One Path Differently", 278, () => {
            const row = (y, req, proxy, pk, app, ak, out, ok) => card(14, y, 128, 40, req, "a", 11) + card(186, y, 160, 40, proxy, pk, 10.8) +
                card(390, y, 160, 40, app, ak, 10.8) + card(594, y, 112, 40, out, ok, 11) +
                arr(144, y + 20, 182, y + 20, "a") + arr(348, y + 20, 386, y + 20, ak === "s" ? "s" : "a", ak === "s" ? "4 4" : "") + arr(552, y + 20, 590, y + 20, ak === "s" ? "s" : ok, ak === "s" ? "4 4" : "");
            return mid(266, 22, "proxy blocks /admin", "p") + mid(470, 22, "app ignores upper case", "p") +
                row(34, "GET /admin", "match: stop here", "g", "not reached", "s", "403", "g") +
                row(90, "GET /ADMIN", "no match: pass", "r", "same as /admin", "r", "admin page", "r") +
                mid(360, 155, "the fix: the app checks the permission itself", "g") +
                row(168, "GET /ADMIN", "no match: pass", "s", "app checks user", "g", "403", "g");
        }, "Put the permission check into the app, behind all the parsers", "g"),

        "headers-safe-default": diagram("With a Safe Default, a Forgotten Route Is Still Safe", 260, () => {
            let s = panel(14, 12, 336, 190, "OPT-IN: EACH ROUTE ADDS THEM", "r") + panel(370, 12, 336, 190, "ONE CENTRAL DEFAULT", "g");
            s += [["/home", "headers on", "b"], ["/cart", "headers on", "b"], ["/report (new)", "forgotten: open", "r"]].map(([r, v, k], i) =>
                card(30, 56 + i * 46, 130, 34, r, "s", 11) + arr(162, 73 + i * 46, 188, 73 + i * 46, k) + card(192, 56 + i * 46, 142, 34, v, k, 10.8)).join("");
            s += card2(386, 76, 122, 74, "middleware", "adds headers", "p");
            return s + ["/home", "/cart", "/report (new)"].map((r, i) => card(566, 56 + i * 46, 126, 34, r, "g", 11) + arr(510, 113, 562, 73 + i * 46, "g")).join("");
        }, "Set headers in one place, so that forgetting leaves the page protected", "g"),

        "trusted-types-gate": diagram("With Trusted Types, innerHTML Refuses a Plain String", 290, () => {
            let s = card2(14, 92, 176, 56, "text from outside", "<img src=x onerror=…>", "a");
            s += arr(192, 100, 250, 52, "r") + arr(192, 120, 250, 120, "g") + arr(192, 140, 250, 192, "b");
            s += card2(254, 26, 178, 52, "el.innerHTML = text", "a plain string", "r") + card2(254, 94, 178, 52, "policy.createHTML(text)", "removes onerror", "p") + card2(254, 166, 178, 52, "el.textContent = text", "never builds HTML", "b");
            s += arr(434, 52, 512, 52, "r") + card2(516, 26, 190, 52, "TypeError", "nothing is inserted", "r");
            s += arr(434, 120, 512, 120, "g") + mid(473, 110, "typed", "g") + card2(516, 94, 190, 52, "el.innerHTML accepts", 'result: <img src="x">', "g");
            return s + arr(434, 192, 512, 192, "b") + card2(516, 166, 190, 52, "shown as characters", "no script can run", "b");
        }, "The browser closes every plain-string door. You review only the policy", "g"),

        "incident-contain-first": diagram("A Leaked Key Does Damage Until You Contain It", 258, () => {
            let s = seg(60, 92, 390, 92, "r", "", 8) + seg(390, 92, 660, 92, "g", "", 8) + mid(225, 76, "anyone can use the key", "r") + mid(525, 76, "key is dead", "g");
            s += [[60, "09:00", "key leaks", "r"], [225, "14:00", "notice", "a"], [390, "14:10", "contain", "a"], [525, "15:00", "recover", "b"], [660, "next day", "learn", "p"]].map(([x, t, l, k]) =>
                `<circle cx="${x}" cy="92" r="8" fill="${C.bg}" stroke="${P[k][0]}" stroke-width="2.4"/>` + mid(x, 118, t, "w") + pill(x - 46, 128, 92, 26, l, k)).join("");
            s += mid(225, 176, "judge: how bad?") + mid(390, 176, "switch key off") + mid(390, 192, "copy the logs") + mid(525, 176, "close the hole") + mid(660, 176, "why possible?");
            return s + pill(60, 14, 600, 30, "before all this, on a calm day: contacts, rights, backups, a plan", "s", 10.6);
        }, "Stop the damage and keep the evidence first. Repair and explain after that", "a"),

        "review-six-questions": diagram("One Review: Six Questions About GET /invoices/42", 270, () => {
            const step = (x, y, n, sub, k) => card2(x, y, 196, 58, n, sub, k);
            let s = step(20, 24, "1. Asset", "the invoices of Ann", "b") + step(262, 24, "2. Data way", "browser → API → database", "b") + step(504, 24, "3. Check", "logged in? yes. owner? no", "a");
            s += step(504, 134, "4. Default", "Bob gets invoice 42", "r") + step(262, 134, "5. Fix", "add owner to the query", "g") + step(20, 134, "6. Prove", "test: Bob gets 404", "g");
            s += arr(218, 53, 258, 53, "a") + arr(460, 53, 500, 53, "a") + arr(602, 84, 602, 130, "a") + arr(502, 163, 462, 163, "a") + arr(260, 163, 220, 163, "g");
            return s + mid(360, 213, "second layer: log and alert on refused requests");
        }, "Ask the same questions every time. A fix is done when a test says \"refused\"", "g"),

        "layers-foreign-text": diagram("One Hole in One Wall Is Not Enough", 262, () => {
            const wall = (x, name, sub, k) => box(x, 40, 112, 120, k, 9, 1.8) + txt(x + 56, 62, name, C.text, 11.2) + txt(x + 56, 148, sub, P[k][0], 9.6);
            let s = card2(14, 74, 112, 56, "foreign text", "<script>", "a");
            s += wall(166, "escaping", "forgotten here", "r") + wall(306, "strict CSP", "blocks script", "g") + wall(446, "HttpOnly", "hides cookie", "s") + wall(586, "alert", "tells you", "s");
            s += arr(128, 102, 302, 102, "a") + mid(222, 92, "passes", "a") + mid(362, 106, "STOP", "g", 13);
            s += arr(420, 102, 442, 102, "s", "3 3") + arr(560, 102, 582, 102, "s", "3 3");
            return s + mid(222, 24, "first layer missed it", "r") + mid(502, 184, "next walls wait in case the CSP fails too") + seg(446, 170, 698, 170, "s", "4 4");
        }, "Use layers with different holes, so that one mistake is not a disaster", "g"),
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
