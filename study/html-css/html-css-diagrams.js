/* ==========================================================================
   HTML & CSS Course - whiteboard SVG diagrams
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

    const DIAGRAMS = {
        "pipeline-cost": diagram("What You Change Decides Which Stages Run Again", 244, () => {
            const cols = ["Style", "Layout", "Paint", "Composite"];
            let s = cols.map((c, i) => mid(268 + i * 124, 24, c, "w", 11.5)).join("");
            [["width: 320px", "a", [1, 1, 1, 1]], ["color: teal", "a", [1, 0, 1, 1]], ["transform: ...", "g", [1, 0, 0, 1]]].forEach(([label, k, run], r) => {
                const y = 38 + r * 52;
                s += card(24, y, 150, 38, label, "b") + arr(176, y + 19, 208, y + 19, "s");
                run.forEach((on, i) => { s += card(212 + i * 124, y, 112, 38, on ? "runs" : "skipped", on ? k : "s", 11); });
            });
            return s;
        }, "Animate transform and opacity: layout and paint of the page are not repeated", "g"),

        "cascade-filter": diagram("The Cascade Removes Losers Step by Step Until One Rule Is Left", 292, () => {
            const rules = [["#nav a", "in @layer base", 118], ["nav a.link", "(0, 1, 2)", 268], [".nav .link", "(0, 2, 0)", 418], [".menu .link", "(0, 2, 0), later", 568]];
            let s = rules.map(([a, b, x]) => card2(x, 14, 134, 44, a, b, "b")).join("");
            const step = (y, name, marks) => note(20, y + 21, name, "p") + marks.map((m, i) => {
                const x = rules[i][2];
                return m === 1 ? arr(x + 67, y - 12, x + 67, y - 3, "a") + card(x, y, 134, 32, "stays", "a", 11) : m === 0 ? arr(x + 67, y - 12, x + 67, y - 3, "s") + card(x, y, 134, 32, "out", "r", 11) : "";
            }).join("");
            s += step(74, "1. layers", [0, 1, 1, 1]) + step(122, "2. weight", [2, 0, 1, 1]) + step(170, "3. order", [2, 2, 0, 1]);
            return s + arr(635, 204, 635, 212, "g") + mid(635, 228, "winner", "g", 11.5);
        }, "The ID in @layer base loses first: layers are compared before specificity", "p"),

        "box-sizing": diagram("width: 300px Means Two Different Things", 262, () => {
            const side = (x, title, k, outer, inner, sum) => {
                let s = panel(x, 12, 336, 196, title, k);
                const w = outer * 0.84, bx = x + 168 - w / 2;
                s += box(bx, 60, w, 92, "a", 3, 2) + mid(x + 168, 74, "padding 20 + border 2", "a", 9.6);
                s += box(bx + 18, 82, w - 36, 50, "b", 3) + mid(x + 168, 111, `content ${inner}px`, "w", 11.4);
                return s + seg(bx, 166, bx + w, 166, k) + seg(bx, 161, bx, 171, k) + seg(bx + w, 161, bx + w, 171, k) + mid(x + 168, 188, sum, k, 11);
            };
            return side(14, "content-box (default)", "r", 344, 300, "300 + 40 + 4 = 344px on screen") + side(370, "border-box", "g", 300, 256, "300px on screen, content shrinks");
        }, "border-box: the number you write is the size you see", "g"),

        /* ---- Topics 1-7: document, semantics, media, forms, cascade, box model */
        "render-tree-filter": diagram("display: none Never Enters the Render Tree, visibility: hidden Does", 270, () => {
            const rows = [["h1.banner", ".banner { padding: 16px }", "box, 16px padding"], ["p.secret", ".secret { display: none }", ""], ["span.ghost", ".ghost { visibility: hidden }", "box kept, not painted"]];
            let s = mid(132, 24, "DOM: all 3 nodes", "w", 11.5) + mid(348, 24, "CSSOM rule", "w", 11.5) + mid(560, 24, "Render tree: 2 boxes", "w", 11.5);
            s += card(24, 36, 70, 28, "body", "b") + seg(40, 64, 40, 196, "b") + card(630, 36, 70, 28, "body", "g") + seg(684, 64, 684, 196, "g");
            rows.forEach(([node, rule, out], i) => {
                const y = 84 + i * 48;
                s += seg(40, y + 16, 60, y + 16, "b") + card(62, y, 140, 32, node, "b") + arr(204, y + 16, 244, y + 16, "s") + pill(248, y, 200, 32, rule, "p");
                s += out ? arr(450, y + 16, 494, y + 16, "g") + card(498, y, 164, 32, out, "g", 11) + seg(664, y + 16, 684, y + 16, "g")
                    : arr(450, y + 16, 494, y + 16, "r", "5 4") + note(504, y + 20, "no box: left out", "r");
            });
            return s;
        }, "3 nodes in the DOM, 2 boxes in the render tree. A hidden box still takes its space", "p"),

        "viewport-meta": diagram("Without the Viewport Tag a 390px Phone Draws a 980px Page and Shrinks It", 298, () => {
            const phone = (x, title, k, tiny, msg) => {
                let s = panel(x, 12, 336, 230, title, k) + box(x + 24, 54, 110, 172, "s", 12, 2);
                if (tiny) {
                    s += box(x + 32, 66, 94, 8, "b", 2, 1.2) + [0, 1, 2].map((i) => box(x + 32 + i * 33, 80, 28, 30, "b", 2, 1.2)).join("");
                    s += [118, 124, 130].map((y) => seg(x + 32, y, x + 126, y, "s", "", 1.2)).join("") + mid(x + 79, 160, "whole desktop", "", 9.6) + mid(x + 79, 174, "page, tiny", "", 9.6);
                } else {
                    s += card(x + 32, 66, 94, 26, "Menu", "b", 10.6) + box(x + 32, 98, 94, 56, "b", 4) + mid(x + 79, 122, "16px text,", "w", 10) + mid(x + 79, 137, "one column", "w", 10) + box(x + 32, 160, 94, 56, "b", 4) + mid(x + 79, 192, "next card", "", 10);
                }
                return s + msg.map((m, i) => note(x + 150, 92 + i * 26, m, i === 3 ? k : "")).join("");
            };
            return phone(14, "no viewport tag", "r", true, ["layout: 980px wide", "zoom: 390 / 980 = 0.4", "16px text looks 6px", "pinch and scroll to read"]) +
                phone(370, "width=device-width, initial-scale=1", "g", false, ["layout: 390px wide", "zoom: 1", "16px text stays 16px", "readable at once"]);
        }, "Never add user-scalable=no: people with low vision must be able to zoom", "g"),

        "script-loading-timelines": diagram("A Plain Script Stops the Parser, async Interrupts It, defer Waits", 268, () => {
            const bar = (x1, x2, y, label, k) => box(x1, y, x2 - x1 - 2, 22, k, 4, 1.4) + mid((x1 + x2) / 2 - 1, y + 15, label, k === "s" ? "" : k, 9.8);
            const row = (y, title, sub, k, parser, script, end) => note(20, y + 15, title, "w", "start", 11) + note(20, y + 41, sub, k) +
                parser.map((p) => bar(p[0], p[1], y, p[2], p[3])).join("") + script.map((p) => bar(p[0], p[1], y + 26, p[2], "s")).join("") + end;
            return note(150, 20, "time →") +
                row(30, "<script>", "parser stops", "r", [[150, 230, "parse", "b"], [230, 430, "parser waits", "r"], [430, 670, "parse the rest", "b"]], [[230, 370, "fetch"]], bar(370, 430, 56, "run", "a") + note(440, 71, "body is not parsed yet", "r")) +
                row(96, "<script async>", "pause on arrival", "a", [[150, 370, "parse", "b"], [370, 430, "waits", "r"], [430, 530, "parse", "b"]], [[230, 370, "fetch"]], bar(370, 430, 122, "run", "a") + note(440, 137, "order = who arrives first", "a")) +
                row(162, "<script defer>", "parser never stops", "g", [[150, 470, "parse everything", "b"]], [[230, 370, "fetch"]], mid(420, 203, "waits") + bar(470, 530, 188, "run", "a") + pill(538, 188, 132, 22, "DOMContentLoaded", "g", 9.8));
        }, "defer: no pause, scripts run in document order, and the whole DOM already exists", "g"),

        "landmark-tree": diagram("Semantic Tags Become Landmarks a Screen Reader Can Jump To", 292, () => {
            const n = { header: [48, 60, 140, "<header>", "banner", "g"], main: [290, 60, 140, "<main>", "main", "g"], footer: [532, 60, 140, "<footer>", "contentinfo", "g"],
                nav: [48, 128, 140, "<nav>", "navigation \"Main\"", "g"], h1: [206, 128, 116, "<h1>", "heading 1", "p"], article: [334, 128, 116, "<article>", "article", "b"], aside: [462, 128, 116, "<aside>", "complementary", "g"], div: [590, 128, 100, "<div>", "no role", "s"],
                h2: [334, 196, 116, "<h2>", "heading 2", "p"] };
            const link = (a, b) => { const [ax, ay, aw] = a ? n[a] : [320, 0, 80], [bx, by, bw] = n[b]; return seg(ax + aw / 2, ay + (a ? 42 : 40), bx + bw / 2, by - 2, "s"); };
            let s = card(320, 12, 80, 26, "<body>", "b") + [[0, "header"], [0, "main"], [0, "footer"], ["header", "nav"], ["main", "h1"], ["main", "article"], ["main", "aside"], ["footer", "div"], ["article", "h2"]].map(([a, b]) => link(a, b)).join("");
            s += Object.values(n).map(([x, y, w, label, sub, k]) => card2(x, y, w, 40, label, sub, k)).join("");
            return s + note(48, 208, "green: landmark, a jump target", "g") + note(48, 226, "purple: heading in the outline", "p") + note(590, 186, "skipped by", "") + note(590, 202, "both lists", "");
        }, "5 landmarks and 2 headings to jump to. A <div> appears in neither list", "g"),

        "article-section-div": diagram("article, section or div? Two Questions Decide", 286, () => {
            const q = (y, l1, l2) => box(30, y, 230, 46, "p", 9, 1.8) + mid(145, y + 20, l1, "w", 11) + mid(145, y + 35, l2, "w", 11);
            const yes = (y, tag, sub) => arr(264, y + 23, 440, y + 23, "g") + mid(352, y + 16, "yes", "g") + card2(444, y, 236, 46, tag, sub, "g");
            let s = q(24, "Makes sense on its own,", "in a feed or a share card?") + yes(24, "<article>", "blog post, comment, product card");
            s += arr(145, 72, 145, 100, "s") + note(154, 90, "no") + q(104, "A chapter of this page", "with its own heading?") + yes(104, "<section>", "titled part of a larger document");
            s += arr(145, 152, 145, 180, "s") + note(154, 170, "no") + card2(30, 184, 230, 46, "<div>", "only a wrapper for styling or layout", "b");
            return s + note(276, 204, "no role and no meaning:") + note(276, 220, "correct for a layout wrapper");
        }, "Choose the tag by meaning and set the size in CSS. Tags are never chosen for looks", "p"),

        "srcset-pick": diagram("srcset: Slot Width × Pixel Ratio Picks the Smallest File That Is Big Enough", 262, () => {
            let s = note(14, 28, "srcset=\"hero-400.avif 400w, hero-800.avif 800w, hero-1600.avif 1600w\"") + note(14, 46, "sizes=\"(min-width: 960px) 720px, 100vw\"");
            s += card2(14, 98, 124, 46, "phone", "360px wide, 2x", "a") + arr(142, 121, 164, 121, "a") + mid(241, 86, "360 < 960, so 100vw") + card2(168, 98, 146, 46, "sizes: 100vw", "slot = 360px", "p");
            s += arr(318, 121, 340, 121, "a") + card2(344, 98, 128, 46, "360 × 2", "needs 720px", "p") + arr(476, 121, 500, 121, "a");
            [["hero-400", "400w", "s", "too small"], ["hero-800", "800w", "g", "← picked"], ["hero-1600", "1600w", "s", "not needed"]].forEach(([f, w, k, why], i) => {
                s += card2(504, 36 + i * 64, 110, 42, f, w, k) + note(624, 61 + i * 64, why, k === "g" ? "g" : "");
            });
            return s;
        }, "Laptop 1440px wide, 2x: slot 720px × 2 = 1440px needed, so hero-1600 is picked", "p"),

        "img-size-reserve": diagram("width and height Reserve the Image Box Before the File Arrives", 282, () => {
            const side = (x, title, k, sized) => {
                const a = x + 22, b = x + 184;
                let s = panel(x, 12, 336, 214, title, k) + box(a, 50, 130, 146, "s", 8) + box(b, 50, 130, 146, "s", 8) + arr(x + 156, 123, x + 180, 123, "s");
                s += mid(a + 65, 212, "before the file") + mid(b + 65, 212, "after the file");
                if (sized) {
                    s += box(a + 8, 60, 114, 73, "s", 4) + mid(a + 65, 94, "reserved") + mid(a + 65, 109, "360 × 202") + card(a + 8, 137, 114, 28, "text", "b", 11) + mid(a + 65, 184, "box is known", "", 9.8);
                    s += card(b + 8, 60, 114, 73, "image", "g") + card(b + 8, 137, 114, 28, "text", "b", 11) + mid(b + 65, 184, "text moved 0px", "g", 9.8);
                } else {
                    s += box(a + 8, 60, 114, 3, "r", 1, 1) + card(a + 8, 67, 114, 28, "text", "b", 11) + mid(a + 65, 114, "img is 0px high", "r", 9.8);
                    s += card(b + 8, 60, 114, 73, "image", "b") + card(b + 8, 137, 114, 28, "text", "r", 11) + mid(b + 65, 184, "pushed down 202px", "r", 9.8);
                }
                return s;
            };
            return side(14, "<img> without width and height", "r", false) + side(370, "width=\"1600\" height=\"900\"", "g", true);
        }, "1600 / 900 = 16:9, so a 360px wide slot is 202px high before any image byte arrives", "g"),

        "formdata-gate": diagram("Only Named, Enabled, Checked Controls Reach the Server", 296, () => {
            const rows = [["name=\"email\"", "email=ada%40example.com"], ["id=\"note\" (no name)", "", "no name"], ["name=\"plan\" disabled", "", "disabled"], ["name=\"org\" readonly", "org=Acme"], ["name=\"tos\" checked", "tos=on"], ["name=\"promo\" unchecked", "", "not checked"]];
            let s = mid(125, 24, "control in the form", "w", 11.5) + mid(328, 24, "submit", "p", 11.5) + mid(535, 24, "sent to the server", "w", 11.5) + box(320, 34, 16, 206, "p", 5);
            rows.forEach(([control, sent, why], i) => {
                const y = 38 + i * 34;
                s += card(20, y, 210, 28, control, "b", 11) + (sent ? arr(234, y + 14, 316, y + 14, "a") + arr(340, y + 14, 436, y + 14, "g") + card(440, y, 190, 28, sent, "g", 11)
                    : arr(234, y + 14, 316, y + 14, "r", "5 4") + note(350, y + 18, `stopped: ${why}`, "r"));
            });
            return s;
        }, "id only links the label. name is the key in the payload: email, org and tos", "p"),

        "specificity-compare": diagram("Specificity Is Compared Column by Column, Never as One Number", 244, () => {
            const block = (x, title, a, b, hlA, hlB, verdict, rest, k = "g") => {
                let s = panel(x, 12, 224, 176, title, "p") + ["A", "B", "C"].map((c, i) => mid(x + 113 + i * 40, 56, c, "", 9.8)).join("");
                s += note(x + 10, 84, a[0], "w") + cells(a.slice(1), x + 96, 64, 40, { hl: hlA, k: "s", h: 30 }) + note(x + 10, 122, b[0], "w") + cells(b.slice(1), x + 96, 102, 40, { hl: hlB, k: "s", h: 30 });
                return s + note(x + 10, 154, verdict, k) + note(x + 10, 172, rest);
            };
            return block(14, "1 ID vs 12 classes", ["#nav", 1, 0, 0], ["12 classes", 0, 12, 0], { 0: "g" }, { 0: "r" }, "A: 1 > 0, first rule wins", "B and C are not checked") +
                block(246, "tie in A, B decides", [".card.active", 0, 2, 0], ["[data-open] p", 0, 1, 1], { 0: "b", 1: "g" }, { 0: "b", 1: "r" }, "B: 2 > 1, first rule wins", "C is not checked") +
                block(478, "all three columns tie", [".a p (first)", 0, 1, 1], [".b p (later)", 0, 1, 1], { 0: "b", 1: "b", 2: "b" }, { 0: "g", 1: "g", 2: "g" }, "tie: the later rule wins", "source order decides");
        }, "(1, 0, 0) beats (0, 12, 0): one ID outweighs any number of classes", "p"),

        "margin-collapse": diagram("Touching Vertical Margins Do Not Add Up: 24px and 40px Give 40px", 246, () => {
            const L = 14, R = 370;
            let s = panel(L, 12, 336, 178, "siblings: the margins overlap", "p") + card(L + 20, 50, 120, 30, "<p>", "b") + box(L + 20, 82, 58, 36, "a", 2) + mid(L + 49, 104, "24", "a") + box(L + 82, 82, 58, 60, "p", 2) + mid(L + 111, 116, "40", "p") + card(L + 20, 144, 120, 30, "<h2>", "b");
            s += note(L + 156, 70, "margin-bottom: 24px", "a") + note(L + 156, 106, "gap = max(24, 40)", "g") + note(L + 156, 122, "= 40px, not 64px", "g") + note(L + 156, 164, "margin-top: 40px", "p");
            s += panel(R, 12, 336, 178, "first child: the margin leaks out", "r") + box(R + 20, 50, 150, 48, "r", 2) + mid(R + 95, 78, "32px", "r") + box(R + 20, 100, 150, 74, "b", 6) + card(R + 28, 104, 134, 28, "<h1>", "a") + mid(R + 95, 158, "section.hero", "", 9.8);
            return s + note(R + 186, 62, "gap above the parent", "r") + note(R + 186, 78, "comes from the child", "r") + note(R + 186, 122, "h1 margin-top: 32px", "a") + note(R + 186, 150, "fix on the parent:", "w") + note(R + 186, 166, "display: flow-root", "g");
        }, "Only vertical margins in normal block flow collapse. Flex and grid items never do", "p"),

        "viewport-heights": diagram("100vh Ignores the Browser Bar, 100dvh Does Not", 336, () => {
            const phone = (x, title, k, fits, msg) => {
                let s = panel(x, 12, 336, 268, title, k) + box(x + 24, 54, 130, 178, "s", 12, 2);
                s += box(x + 32, 62, 114, fits ? 88 : 122, "b", 4) + mid(x + 89, fits ? 110 : 126, "messages");
                s += box(x + 24, 192, 130, 40, "s", 8) + mid(x + 89, 216, "browser bar");
                s += box(x + 32, fits ? 156 : 240, 114, 28, fits ? "g" : "r", 4, 2) + mid(x + 89, fits ? 174 : 258, "Send", fits ? "g" : "r", 11);
                return s + msg.map((m, i) => note(x + 172, 92 + i * 24, m, i === 2 ? k : "")).join("") + (fits ? "" : note(x + 172, 258, "← below the screen", "r"));
            };
            return phone(14, "height: 100vh", "r", false, ["measured without", "the browser bar", "input is hidden"]) +
                phone(370, "height: 100dvh", "g", true, ["measured with", "the bar on screen", "input is visible"]);
        }, "svh: bar visible  •  lvh: bar hidden  •  dvh: whatever is true right now", "p"),

        "containing-block": diagram("An Absolute Box Climbs Up to the First Positioned Ancestor", 288, () => {
            let s = box(20, 14, 452, 214, "s", 8) + note(34, 34, "main { position: static }");
            s += box(48, 48, 396, 164, "g", 8, 2.2) + note(62, 68, "article.card { position: relative }", "g");
            s += box(76, 84, 330, 104, "s", 8) + note(90, 104, "div.body { position: static }");
            s += card(360, 54, 72, 26, "badge", "a", 11);
            s += curve("M 396 84 C 396 150, 330 150, 330 132", "a", "5 4").replace(/ marker-end="[^"]*"/, "") + box(296, 122, 66, 26, "s", 5) + mid(329, 139, "in HTML", "", 9.8);
            s += note(492, 70, "1. div.body: static, skip") + note(492, 100, "2. article: relative", "g") + note(492, 118, "   stop, measure from here", "g") + note(492, 152, "top: 8px; right: 8px", "a") + note(492, 170, "counts from the inner", "") + note(492, 186, "edge of the card border", "");
            return s;
        }, "No positioned ancestor at all: the box is placed relative to the whole page", "p"),

        "flex-basis-compare": diagram("flex: 1 Makes Equal Tabs, flex: auto Keeps Content Differences", 268, () => {
            const row = (y, title, parts) => note(24, y, title, "p", "start", 11) + parts.map(([x, w, label, k]) => box(24 + x * 1.1, y + 12, w * 1.1 - 4, 44, k, 5) + mid(24 + x * 1.1 + w * 0.55 - 2, y + 38, label, "w", 11)).join("");
            let s = row(28, "flex: 1  (start from 0, share 600px)", [[0, 300, "Home: 300px", "g"], [300, 300, "Security settings: 300px", "g"]]);
            s += row(122, "flex: auto  (start from content 60 and 240, share the rest: 300px)", [[0, 210, "Home: 60 + 150 = 210px", "a"], [210, 390, "Security settings: 240 + 150 = 390px", "a"]]);
            return s + note(24, 208, "same container: 600px, same two items");
        }, "Same grow factor, different start: the basis decides who ends up larger", "p"),

        "autofill-autofit": diagram("Two Cards in 960px: auto-fill Keeps Empty Columns, auto-fit Closes Them", 262, () => {
            const u = 0.7, x0 = 24;
            const row = (y, title, tracks) => { let x = x0; return note(x0, y, title, "p", "start", 11) + tracks.map(([w, label, k]) => { const r = box(x, y + 12, w * u, 56, k, 5) + mid(x + w * u / 2, y + 45, label, k === "s" ? "" : "w", 11); x += (w + 16) * u; return r; }).join(""); };
            return row(28, "repeat(auto-fill, minmax(220px, 1fr))", [[228, "card 1: 228px", "b"], [228, "card 2: 228px", "b"], [228, "empty", "s"], [228, "empty", "s"]]) +
                row(126, "repeat(auto-fit, minmax(220px, 1fr))", [[472, "card 1: 472px", "g"], [472, "card 2: 472px", "g"]]);
        }, "4 columns fit: 4 × 220 + 3 × 16 = 928px. With 4 or more cards both rows look the same", "p"),

        "overlay-choice": diagram("Dialog, Popover or Details? Three Questions Are Enough", 300, () => {
            let s = card(24, 26, 270, 38, "Must the user answer first?", "p", 11.4) + arr(296, 45, 410, 45, "g") + mid(352, 37, "yes", "g") + card2(414, 22, 282, 46, "<dialog> + showModal()", "page behind it is inert, Escape closes", "g");
            s += arr(159, 66, 159, 96, "s") + note(168, 86, "no") + card(24, 100, 270, 38, "Does it float over the page?", "p", 11.4) + arr(296, 119, 410, 119, "g") + mid(352, 111, "yes", "g") + card2(414, 96, 282, 46, "popover", "menu, tooltip: a click outside closes it", "g");
            s += arr(159, 140, 159, 170, "s") + note(168, 160, "no") + card(24, 174, 270, 38, "Does it open in the text flow?", "p", 11.4) + arr(296, 193, 410, 193, "g") + mid(352, 185, "yes", "g") + card2(414, 170, 282, 46, "<details>", "FAQ, filters: pushes content down", "g");
            return s;
        }, "Dialog and popover live in the Top Layer: no z-index and no overflow can hide them", "p"),

        "layer-inversion": diagram("!important Turns the Layer Order Upside Down", 312, () => {
            const side = (x, title, items) => panel(x, 12, 336, 244, title, "p") + items.map(([l, k], i) => card(x + 40, 54 + i * 38, 256, 30, l, k, 11)).join("") + arr(x + 20, 236, x + 20, 56, "a");
            return side(14, "normal   (top wins)", [["style attribute", "g"], ["unlayered CSS", "b"], ["@layer utilities", "b"], ["@layer components", "b"], ["@layer reset", "s"]]) +
                side(370, "!important   (top wins)", [["style attribute", "g"], ["@layer reset", "a"], ["@layer components", "a"], ["@layer utilities", "a"], ["unlayered CSS", "s"]]);
        }, "Declared order: @layer reset, components, utilities;", "p"),

        "stacking-tree": diagram("z-index 99999 Loses Because It Is Compared Only Inside Its Own Card", 288, () => {
            let s = card2(270, 14, 180, 44, "page", "root stacking context", "s") + arr(310, 60, 190, 90, "s") + arr(410, 60, 530, 90, "s");
            s += card2(70, 94, 240, 46, "card A", "transform → own context, level 0", "r") + card2(410, 94, 240, 46, "card B", "z-index: 1", "g");
            s += arr(190, 142, 190, 168, "s") + card2(90, 172, 200, 46, "tooltip", "z-index: 99999", "a");
            s += seg(312, 117, 406, 117, "p", "5 4") + mid(359, 108, "0 < 1", "p", 11.5) + mid(530, 166, "paints over card A", "g") + mid(530, 184, "and everything inside it", "g");
            return s;
        }, "Compare the parents first: 99999 never meets 1. A popover leaves this tree completely", "p"),

        "subgrid-rows": diagram("subgrid: The Cards Share the Row Heights of Their Parent", 292, () => {
            const cards = (x, rows, k) => rows.map((hs, c) => { let y = 52; return hs.map((h, r) => { const b = card(x + 20 + c * 152, y, 140, h, ["title", "text", "price"][r], [k, "b", "s"][r], 10.8); y += h + 6; return b; }).join(""); }).join("");
            let s = panel(14, 12, 336, 226, "separate grids", "r") + cards(14, [[28, 60, 28], [66, 60, 28]], "r") + panel(370, 12, 336, 226, "grid-template-rows: subgrid", "g") + cards(370, [[66, 60, 28], [66, 60, 28]], "g");
            return s + mid(182, 230, "text starts at different heights", "r") + mid(538, 230, "every row lines up", "g");
        }, "Card: grid-row: span 3 + display: grid + grid-template-rows: subgrid", "g"),

        "container-query": diagram("One Screen, Two Slots: Only a Container Query Sees the Difference", 296, () => {
            let s = box(20, 14, 680, 226, "s", 10) + note(34, 34, "browser window: 1440px, so @media (width >= 48rem) is true for both cards");
            s += box(38, 48, 420, 176, "b", 8) + note(52, 68, "main slot: 860px", "b") + card(58, 84, 110, 116, "image", "g") + box(176, 84, 262, 116, "g", 7) + mid(307, 136, "title and text beside it", "w", 11) + mid(307, 156, "860px >= 420px", "g");
            s += box(476, 48, 206, 176, "b", 8) + note(490, 68, "sidebar slot: 280px", "b") + card(496, 80, 166, 58, "image", "a") + box(496, 144, 166, 56, "a", 7) + mid(579, 168, "title below", "w", 11) + mid(579, 186, "280px < 420px", "a");
            return s;
        }, "container-type goes on the slot, the @container rule styles the card inside it", "p"),

        "position-area": diagram("position-area: Nine Cells Around the Button", 312, () => {
            let s = "";
            const cx = [24, 172, 320], cy = [18, 98, 178];
            const lab = [["block-start", "inline-start"], ["block-start", ""], ["block-start", "inline-end"], ["", "inline-start"], null, ["", "inline-end"], ["block-end", "inline-start"], null, null];
            lab.forEach((l, i) => { if (l) { const x = cx[i % 3], y = cy[Math.floor(i / 3)]; s += box(x, y, 140, 72, "s", 5) + mid(x + 70, y + 32, l[0] || "center") + mid(x + 70, y + 50, l[1] || "center"); } });
            s += card2(172, 98, 140, 72, "button", "the anchor", "p") + box(172, 178, 288, 72, "g", 5, 2.2) + mid(316, 206, "menu", "w", 12) + mid(316, 228, "block-end span-inline-end", "g");
            s += note(480, 60, "no room below?", "a") + note(480, 80, "flip-block moves the", "") + note(480, 96, "menu to the top row", "") + arr(500, 210, 500, 112, "a") + note(512, 200, "span-inline-end:", "g") + note(512, 216, "center + end cell", "g");
            return s;
        }, "The gap is a normal margin: margin-block: 6px works in both directions", "p"),

        "discrete-timeline": diagram("Closing a Dialog: display and overlay Must Wait for the Fade", 292, () => {
            const x0 = 150, w = 400, row = (y, name, ok) => note(20, y + 20, name, "w", "start", 11) + ok;
            let s = mid(x0, 22, "0ms") + mid(x0 + w, 22, "200ms") + seg(x0, 30, x0, 232, "s", "3 5") + seg(x0 + w, 30, x0 + w, 232, "s", "3 5");
            s += row(38, "opacity", `<path d="M ${x0} 40 L ${x0 + w} 68 L ${x0} 68 z" fill="${P.b[1]}" stroke="${P.b[0]}" stroke-width="1.6"/>` + note(x0 + w + 12, 58, "1 → 0", "b"));
            s += row(86, "display", card(x0, 90, w, 26, "block  (allow-discrete)", "g", 11) + note(x0 + w + 12, 107, "then none", "g"));
            s += row(128, "overlay", card(x0, 132, w, 26, "stays in the Top Layer", "g", 11) + note(x0 + w + 12, 149, "then leaves", "g"));
            s += row(184, "without it", card(x0, 188, 14, 26, "", "r", 11) + note(x0 + 26, 205, "display: none at 0ms, nothing is left to fade", "r"));
            return s;
        }, "Opening needs the other half: @starting-style gives opacity a value to start from", "p"),

        "view-timeline": diagram("animation-timeline: view() Follows the Card Through the Window", 322, () => {
            let s = box(20, 62, 680, 150, "s", 6, 2.2) + note(30, 80, "visible area of the scroll container");
            [[60, 214, "a", "entry 0%"], [220, 164, "a", "entry 100%"], [430, 62, "g", "exit 0%"], [590, 12, "g", "exit 100%"]].forEach(([x, y, k, l]) => { s += box(x, y, 84, 46, k, 5, 2) + mid(x + 42, y + 20, "card", "w", 11) + mid(x + 42, y + 36, l, k, 9.8); });
            s += arr(148, 232, 214, 196, "a") + arr(308, 180, 424, 96, "s") + arr(518, 78, 584, 44, "g");
            return s + note(170, 236, "entering", "a") + note(520, 100, "leaving", "g") + mid(436, 164, "fully visible", "", 10.4);
        }, "cover = from entry 0% to exit 100%. Scroll back and the animation runs backwards", "p"),

        "layout-thrashing": diagram("Mixing Reads and Writes Forces One Layout per Item", 272, () => {
            let s = note(24, 28, "read, write, read, write", "r", "start", 11);
            const cell = (x, y, w, l, k) => card(x, y, w, 34, l, k, 10.4);
            [0, 1, 2].forEach((i) => { const x = 24 + i * 224; s += cell(x, 38, 50, "read", "b") + cell(x + 54, 38, 54, "write", "a") + (i < 2 ? cell(x + 112, 38, 106, "forced layout", "r") : cell(x + 112, 38, 106, "...", "s")); });
            s += note(24, 112, "first all reads, then all writes", "g", "start", 11);
            ["read", "read", "read"].forEach((l, i) => { s += cell(24 + i * 58, 122, 54, l, "b"); });
            ["write", "write", "write"].forEach((l, i) => { s += cell(206 + i * 60, 122, 56, l, "a"); });
            s += cell(394, 122, 120, "one layout", "g") + arr(516, 139, 552, 139, "s") + note(560, 143, "frame painted");
            return s + note(24, 192, "150 items: 149 forced layouts in the first loop, 0 in the second");
        }, "offsetHeight after a style change cannot wait: the browser must calculate now", "p"),

        "token-tiers": diagram("Themes Change Only the Middle Row of Design Tokens", 304, () => {
            let s = note(20, 44, "1. primitive", "", "start", 11) + note(20, 134, "2. semantic", "a", "start", 11) + note(20, 224, "3. component", "", "start", 11);
            s += card2(150, 18, 150, 46, "--teal-700", "#0f766e", "b") + card2(330, 18, 150, 46, "--teal-400", "#2dd4bf", "b") + card2(510, 18, 150, 46, "--slate-900", "#0f172a", "b");
            s += card2(150, 108, 330, 46, "--accent-action", "light: teal-700, dark: teal-400", "a") + card2(510, 108, 150, 46, "--surface-card", "dark: slate-900", "a");
            s += arr(225, 66, 225, 104, "s") + arr(405, 66, 405, 104, "s") + arr(585, 66, 585, 104, "s") + arr(315, 156, 315, 194, "s") + arr(585, 156, 585, 194, "s");
            return s + card2(150, 198, 330, 46, ".btn background", "var(--btn-bg, var(--accent-action))", "g") + card2(510, 198, 150, 46, ".card background", "var(--surface-card)", "g");
        }, "Components never use a primitive directly, so a new theme needs no component change", "g"),

        "shadow-boundary": diagram("What Crosses the Shadow DOM Boundary", 296, () => {
            let s = panel(20, 12, 250, 226, "page CSS", "b") + box(450, 12, 250, 226, "p", 10) + txt(575, 33, "inside <acme-card>", P.p[0], 10.6);
            [["button { color: red }", "r", 0], ["font, color (inherited)", "g", 1], ["--card-accent: teal", "g", 1], ["::part(cta) { ... }", "g", 1]].forEach(([l, k, ok], i) => {
                const y = 54 + i * 46;
                s += card(36, y, 218, 32, l, k === "r" ? "r" : "b", 11) + arr(258, y + 16, ok ? 462 : 352, y + 16, k, ok ? "" : "5 4");
                s += ok ? card(466, y, 218, 32, ["", "text looks like the page", "var(--card-accent)", "<button part=\"cta\">"][i], "g", 11) : note(362, y + 20, "blocked", "r") + card(466, y, 218, 32, "<button> unchanged", "s", 11);
            });
            return s + seg(440, 20, 440, 230, "p", "6 5");
        }, "The component decides what is open: custom properties and named parts", "p"),
        "concentric-radius": diagram("Inner Radius = Outer Radius Minus Padding", 312, () => {
            const half = (x, title, k, rOut, rIn, label, verdict) => panel(x, 12, 330, 240, title, k) +
                box(x + 65, 52, 200, 144, "b", rOut) + box(x + 95, 82, 140, 84, k, rIn) +
                mid(x + 165, 128, label, "w", 11) + mid(x + 165, 71, "padding 12px") + mid(x + 165, 222, verdict, k, 11);
            return half(20, "same radius: 16px and 16px", "r", 40, 40, "inner 16px", "corner gap is uneven: looks pinched") +
                half(370, "concentric: 20px and 8px", "g", 50, 20, "inner 8px", "both curves share one centre");
        }, "inner radius = max(0px, outer radius - padding): 20px - 12px = 8px", "g"),

        "line-height-inherit": diagram("A px line-height Is Inherited as px, a Number as a Factor", 312, () => {
            /* drawn to scale (1px = 1.3 units): grey = 36px glyph height, coloured = line box */
            const half = (x, title, k, passed, lh, verdict) => {
                let s = panel(x, 12, 330, 240, title, k) + mid(x + 165, 62, passed, "w", 11);
                const h = lh * 1.3, g = 36 * 1.3, top = 140 - h;
                [0, 1].forEach((i) => {
                    const y = top + i * h, gy = y + (h - g) / 2;
                    s += box(x + 30, y, 270, h, k, 2, 1.4) + box(x + 60, gy, 210, g, "s", 2, 1).replace(`fill="${C.bg}"`, 'fill="none"');
                });
                [0, 1].forEach((i) => { s += txt(x + 165, top + i * h + h / 2 + 4 + (lh < 36 ? (i ? 7 : -7) : 0), `h1 line ${i + 1} (36px text)`, C.text, 11); });
                return s + mid(x + 165, 232, verdict, k);
            };
            return half(20, "body: line-height 24px", "r", "h1 gets a 24px line box", 24, "letters are taller than the box: lines collide") +
                half(370, "body: line-height 1.5", "g", "h1 gets 36 x 1.5 = 54px", 54, "9px of space above and below the letters");
        }, "Unitless line-height: each child multiplies the number by its own font size", "g"),

        "media-query-gap": diagram("At 767.6px the Old px Pair Matches Neither Query", 288, () => {
            const x = (px) => 190 + (px - 766.5) * 200;
            const row = (y, title, k) => note(20, y + 4, title, k, "start", 11);
            const band = (y, a, b, l, k) => card(x(a), y - 16, x(b) - x(a), 32, l, k, 10.6);
            let s = row(72, "old pair", "r") + band(72, 766.5, 767, "max 767px", "b") + band(72, 768, 769, "min-width: 768px", "b") + band(72, 767, 768, "", "r") + mid(x(767.3), 76, "no match", "r", 10.6);
            s += row(160, "range pair", "g") + band(160, 766.5, 768, "width < 48rem", "g") + band(160, 768, 769, "width >= 48rem", "b");
            s += seg(x(767.6), 34, x(767.6), 196, "a", "5 4", 2) + mid(x(767.6), 28, "window 767.6px", "a", 11);
            [767, 768].forEach((v) => { s += seg(x(v), 196, x(v), 204, "s") + mid(x(v), 218, `${v}px`); });
            return s + mid(360, 234, "48rem = 768px with a 16px default font");
        }, "Use (width < 48rem) and (width >= 48rem): exactly one of them always matches", "g"),

        "custom-prop-scope": diagram("var(--accent) Takes the Value From the Nearest Ancestor", 300, () => {
            let s = card2(210, 14, 300, 46, ":root", "--accent: #0284c7 (sky blue)", "b");
            s += arr(280, 62, 180, 102, "b") + arr(440, 62, 530, 102, "a");
            s += card2(50, 106, 260, 46, "<button class=\"btn\">", "no own --accent: inherits", "b") +
                card2(390, 106, 280, 46, "<section class=\"callout-danger\">", "--accent: #f43f5e (rose)", "a");
            s += arr(530, 154, 530, 190, "a") + arr(180, 154, 180, 190, "b");
            s += card2(390, 194, 280, 46, "<button class=\"btn\">", "var(--accent) = #f43f5e, rose", "a");
            return s + card2(50, 194, 260, 46, "button colour", "var(--accent) = #0284c7, blue", "b") +
                mid(360, 210, "same CSS rule", "p") + mid(360, 226, ".btn", "p");
        }, "One override on a parent re-themes its whole subtree, with no new button rule", "p"),

        "p-div-autoclose": diagram("A <div> Inside <p> Gives Three Sibling Nodes", 304, () => {
            let s = note(20, 36, "source", "", "start", 11);
            [["<p>", "b"], ["Intro", "b"], ["<div>", "a"], ["Box", "b"], ["</div>", "b"], ["</p>", "r"]].forEach(([l, k], i) => { s += card(90 + i * 102, 16, 90, 32, l, k, 11); });
            s += mid(339, 68, "closes the open <p> first", "a") + mid(645, 68, "no <p> is open", "r");
            s += card(285, 88, 150, 34, "<body>", "s");
            s += arr(300, 124, 150, 166, "s") + arr(360, 124, 360, 166, "s") + arr(420, 124, 570, 166, "s");
            s += card2(60, 170, 180, 50, "<p>", "\"Intro \" only", "b") + card2(270, 170, 180, 50, "<div>", "\"Box\", a sibling", "a") +
                card2(480, 170, 180, 50, "<p></p>", "empty, made by </p>", "r");
            return s + mid(360, 244, "p > div matches nothing: the div is not a child of the p");
        }, "<p> holds phrasing content only. The parser rewrites the tree and shows no error", "a"),

        "accname-ladder": diagram("The First Source That Exists Gives the Accessible Name", 338, () => {
            let s = mid(360, 24, "<button aria-labelledby=\"hdr action\" aria-label=\"Ignored\">×</button>", "w", 11.5);
            [["1. aria-labelledby", "\"Billing Plan\" + \"Close\"", "g", "used"], ["2. aria-label", "\"Ignored\"", "s", "not reached"],
             ["3. <label> or alt", "none on this button", "s", "not reached"], ["4. inner text", "\"×\"", "s", "not reached"], ["5. title", "none", "s", "not reached"]].forEach(([a, b, k, c], i) => {
                const y = 40 + i * 42;
                s += card(60, y, 180, 32, a, k === "g" ? "a" : "s", 11) + card(264, y, 230, 32, b, k, 11) + note(510, y + 20, c, k === "g" ? "g" : "");
            });
            return s + arr(34, 50, 34, 238, "p") + mid(34, 256, "lower", "p") + arr(560, 56, 590, 56, "g") + card2(594, 32, 112, 54, "name:", "Billing Plan Close", "g");
        }, "aria-labelledby beats aria-label and the visible text, even from hidden elements", "g"),

        "roving-tabindex": diagram("Roving tabindex: One Tab Stop, Arrows Move Inside It", 280, () => {
            const names = ["Overview", "Metrics", "Logs", "Alerts"];
            const row = (y, on, title) => note(20, y + 27, title, "w", "start", 11) +
                names.map((n, i) => card2(160 + i * 136, y, 122, 46, n, `tabindex="${i === on ? 0 : -1}"`, i === on ? "a" : "s")).join("");
            let s = row(30, 0, "Tab enters here") + row(150, 1, "after the key");
            s += curve("M 221 80 C 221 122, 357 108, 357 145", "a") + note(386, 118, "ArrowRight: swap 0 and -1, call focus()", "a");
            return s + mid(360, 220, "the next Tab leaves the tab list and goes to the tab panel");
        }, "Only the active tab has 0, so 4 tabs (or 20) cost one Tab press", "a"),

        "submit-validation-flow": diagram("Submit: checkValidity() Picks One of Two Paths", 320, () => {
            let s = card2(20, 100, 150, 54, "Submit click", "<form novalidate>", "b") + arr(172, 127, 202, 127, "a");
            s += card2(206, 100, 170, 54, "checkValidity()", "password \"abc\", min 8", "p");
            s += arr(291, 98, 291, 50, "g") + note(300, 80, "true", "g") + arr(291, 156, 291, 204, "r") + note(300, 184, "false (tooShort)", "r");
            s += card(206, 14, 170, 34, "all fields valid", "g", 11);
            s += arr(378, 31, 408, 31, "g") + card2(412, 10, 288, 44, "send the request", "button: aria-disabled=\"true\"", "g");
            s += card(206, 208, 170, 40, "preventDefault()", "r") + arr(378, 228, 408, 228, "r");
            s += card2(412, 76, 288, 44, "1. message in #err-password", "read from el.validity", "a") +
                card2(412, 142, 288, 44, "2. aria-invalid=\"true\"", "plus aria-describedby", "a") +
                card2(412, 208, 288, 44, "3. focus the first invalid field", "user lands on error 1", "a");
            return s + seg(394, 98, 394, 228, "a") + arr(394, 98, 408, 98, "a") + arr(394, 164, 408, 164, "a");
        }, "Client checks are for comfort only: the server must check every value again", "a"),

        "viewbox-mapping": diagram("viewBox Maps Its Own Units Onto the CSS Box", 324, () => {
            const axes = (cx, cy, h, k) => box(cx - h, cy - h, h * 2, h * 2, k, 2) + seg(cx - h, cy, cx + h, cy, "s", "4 4", 1) + seg(cx, cy - h, cx, cy + h, "s", "4 4", 1);
            const ring = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${P.a[0]}" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="3.5" fill="${P.g[0]}"/>`;
            let s = mid(170, 24, "viewBox=\"-50 -50 100 100\"", "p", 11) + axes(170, 144, 70, "p") + ring(170, 144, 56);
            s += note(92, 66, "-50,-50", "", "end") + note(248, 228, "50,50") + note(176, 138, "0,0", "g") + mid(170, 234, "circle r=40 units");
            s += arr(286, 144, 396, 144, "a") + mid(341, 132, "1 unit = 2px", "a", 11);
            s += mid(530, 24, "<svg width=\"200\" height=\"200\">", "b", 11) + axes(530, 144, 100, "b") + ring(530, 144, 80);
            s += note(424, 52, "0,0 px", "", "end") + note(536, 138, "100,100 px", "g") + mid(530, 196, "r = 80px", "a", 11);
            return s + mid(341, 172, "200px / 100 units");
        }, "width and height size the screen; viewBox chooses which part of the drawing fills it", "p"),

        "has-direction": diagram(":has() Lets the Condition Look Down or Ahead", 312, () => {
            let s = panel(20, 12, 330, 240, ".card > img  vs  .card:has(> img)", "b") + panel(370, 12, 330, 240, "h2 + p.lead  vs  h2:has(+ p.lead)", "p");
            s += card(100, 62, 170, 40, ".card", "g") + arr(185, 104, 185, 160, "s") + card(100, 164, 170, 40, "img", "a");
            s += note(280, 86, "← :has", "g") + note(280, 188, "← >", "a");
            s += mid(185, 230, ":has selects the parent, .card", "g");
            s += card(440, 62, 170, 40, "h2", "g") + arr(525, 104, 525, 160, "s") + card(440, 164, 170, 40, "p.lead", "a");
            s += note(620, 86, "← :has", "g") + note(620, 188, "← +", "a") + note(532, 136, "next sibling");
            s += note(192, 136, "child");
            return s + mid(535, 230, ":has selects the earlier h2", "g");
        }, "The selected element is the one before :has(); the argument is only the test", "g"),

        "fit-content-bars": diagram("fit-content Follows the Space, Between Two Limits", 300, () => {
            let s = note(24, 28, "min-content = 90px (longest word), max-content = 420px (one line)", "w", "start", 11);
            const sc = 0.85;
            [[600, 420, "stops at max-content", "g"], [260, 260, "fills the space, text wraps", "a"], [60, 90, "stops at min-content, overflows", "r"]].forEach(([avail, w, why, k], i) => {
                const y = 52 + i * 62;
                s += note(24, y + 21, `space ${avail}px`, "", "start", 11) + box(130, y, avail * sc, 34, "s", 4) + box(130, y + 4, w * sc, 26, k, 4) +
                    (w > avail ? note(130 + w * sc + 10, y + 21, `${w}px wide`, "w", "start", 11) : txt(130 + w * sc / 2, y + 21, `${w}px`, C.text, 11)) + note(130, y + 48, why, k);
            });
            return s + note(696, 28, "grey box = space", "", "end");
        }, "fit-content = min(max-content, max(min-content, available space))", "g"),

        "transform-order": diagram("The Same Two Transforms in a Different Order End Apart", 324, () => {
            const half = (x, title, k) => panel(x, 12, 330, 240, title, k);
            const dot = (cx, cy, k) => `<circle cx="${cx}" cy="${cy}" r="7" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="2"/>`;
            let s = half(20, "translateX(100px) rotate(90deg)", "b") + half(370, "rotate(90deg) translateX(100px)", "a");
            s += dot(100, 100, "s") + mid(100, 128, "start (0,0)") + arr(110, 100, 232, 100, "b") + mid(170, 90, "1. move +100 on X", "b") + dot(244, 100, "g") +
                curve("M 254 112 C 282 140, 232 156, 226 120", "p") + mid(248, 168, "2. spin 90deg in place", "p") + mid(185, 222, "ends at (100, 0)", "g", 11.5);
            s += dot(450, 80, "s") + note(442, 62, "start (0,0)") + curve("M 464 80 C 506 82, 508 116, 468 124", "p") + note(512, 104, "1. turn: local X now points down", "p", "start", 9.6) +
                arr(450, 92, 450, 182, "a") + note(462, 156, "2. move +100 on local X", "a") + dot(450, 194, "g") + mid(535, 222, "ends at (0, 100)", "g", 11.5);
            return s;
        }, "Read functions left to right: each one works in the axes the earlier ones left behind", "p"),

        "shadow-after-clip": diagram("clip-path Cuts Off a Shadow Drawn on the Same Element", 300, () => {
            const bubble = (x, y, fill, k, dash = "") => `<path d="M ${x} ${y} h 120 v 60 h -70 l -16 22 v -22 h -34 z" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8" fill-opacity="${fill}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
            const col = (x, title, k) => panel(x, 12, 222, 224, title, k);
            let s = col(14, "box-shadow + ::after tail", "r") + col(249, "same element", "r") + col(484, "wrapper + child", "g");
            s += box(78, 72, 120, 82, "s", 3) + bubble(66, 60, 1, "b") + mid(125, 180, "shadow = border box,", "r") + mid(125, 196, "a plain rectangle", "r");
            s += bubble(312, 72, 1, "s", "4 4") + bubble(300, 60, 1, "b") + mid(360, 180, "filter draws shadow,", "w") + mid(360, 196, "then clip-path cuts it off", "r") + mid(360, 214, "dashed = lost shadow");
            s += bubble(547, 72, 1, "g") + bubble(535, 60, 1, "b") + mid(595, 180, "parent: drop-shadow()", "p") + mid(595, 196, "child: clip-path", "a") + mid(595, 214, "shadow follows the shape", "g");
            return s;
        }, "Order on one element: filter, then clip-path, then mask. Put drop-shadow on a wrapper", "g"),

        "import-waterfall": diagram("@import Makes the Second Stylesheet Wait for the First", 280, () => {
            const bar = (x, y, w, label, k) => box(x, y, w, 26, k, 4, 1.4) + mid(x + w / 2, y + 17, label, k, 10.4);
            let s = note(20, 30, "@import inside main.css", "r", "start", 11.5) + note(20, 140, "two <link> tags in <head>", "g", "start", 11.5);
            s += bar(20, 42, 96, "HTML", "b") + bar(120, 42, 190, "main.css", "a") + bar(314, 76, 190, "tokens.css", "r") + bar(508, 76, 120, "first paint", "g");
            s += arr(300, 68, 318, 76, "r") + note(20, 93, "found only after main.css is read", "r");
            s += bar(20, 152, 96, "HTML", "b") + bar(120, 152, 190, "main.css", "a") + bar(120, 184, 190, "tokens.css", "a") + bar(314, 152, 120, "first paint", "g");
            s += seg(508, 140, 508, 214, "s", "4 4") + seg(314, 214, 508, 214, "g") + mid(411, 228, "1 round trip saved", "g", 11);
            return s + note(630, 30, "time →", "", "start");
        }, "Use <link> tags: the browser sees both files at once and downloads them in parallel", "g"),

        "hsl-vs-oklch-contrast": diagram("Same HSL Lightness, Very Different Contrast; OKLCH Stays Even", 306, () => {
            const sc = 24, x0 = 186;
            const row = (y, label, v, k, text) => note(20, y + 15, label, "w", "start", 10.6) + box(x0, y, v * sc, 21, k, 4, 1.4) + note(x0 + v * sc + 10, y + 15, text, k, "start", 10.6);
            let s = note(20, 24, "contrast on a #0f172a card", "", "start", 11) + note(20, 50, "hsl(H 100% 50%)", "r", "start", 11);
            s += row(60, "yellow  H=60", 16.6, "a", "16.6 : 1 glares") + row(86, "blue    H=240", 2.08, "r", "2.08 : 1 fails");
            s += note(20, 132, "oklch(0.76 0.14 H)", "g", "start", 11);
            [["amber   H=85", 8.25], ["emerald H=155", 8.81], ["blue    H=250", 8.25], ["violet  H=305", 7.92]].forEach(([l, v], i) => { s += row(142 + i * 26, l, v, "g", `${v} : 1`); });
            return s + seg(x0 + 4.5 * sc, 44, x0 + 4.5 * sc, 83, "p", "4 4") + seg(x0 + 4.5 * sc, 110, x0 + 4.5 * sc, 248, "p", "4 4") + note(x0 + 4.5 * sc + 6, 50, "4.5 : 1 minimum", "p");
        }, "In OKLCH, L follows what the eye sees, so you can change hue and keep contrast", "g"),

        "font-weight-range": diagram("One Weight in @font-face Makes the Browser Fake Bold", 262, () => {
            const row = (y, decl, k, result, sub) => card2(20, y, 200, 52, "@font-face", decl, k) + arr(222, y + 26, 252, y + 26, "a") +
                card2(256, y, 170, 52, "<strong>", "asks for weight 700", "b") + arr(428, y + 26, 458, y + 26, k) + card2(462, y, 238, 52, result, sub, k);
            return note(20, 26, "one variable .woff2 file, two ways to declare it", "", "start", 11) +
                row(44, "font-weight: 400", "r", "faux bold", "400 glyphs smeared thicker") +
                row(122, "font-weight: 100 900", "g", "real bold", "the font's own 700 design");
        }, "Declare the full range in @font-face, and any weight such as 540 works too", "g"),

        "fluid-type-clamp": diagram("clamp() Grows the h1 Smoothly Between Two Screen Widths", 306, () => {
            const x = (w) => 100 + (w - 200) * 0.4, y = (px) => 210 - (px - 27.6) * 9;
            let s = seg(100, 232, 660, 232, "s") + seg(100, 40, 100, 232, "s") + note(108, 46, "h1 font size") + note(660, 252, "viewport width", "", "end");
            s += seg(x(360), y(27.6), x(360), 232, "s", "4 4", 1) + seg(x(1280), y(42.6), x(1280), 232, "s", "4 4", 1);
            s += seg(100, y(27.6), x(360), y(27.6), "b", "", 3) + seg(x(360), y(27.6), x(1280), y(42.6), "a", "", 3) + seg(x(1280), y(42.6), 660, y(42.6), "g", "", 3);
            s += `<circle cx="${x(360)}" cy="${y(27.6)}" r="5" fill="${P.b[0]}"/><circle cx="${x(1280)}" cy="${y(42.6)}" r="5" fill="${P.g[0]}"/>`;
            s += mid(x(360), 248, "360px", "b") + mid(x(1280), 248, "1280px", "g");
            s += note(108, y(27.6) - 10, "min 1.728rem", "b") + note(x(1280) - 10, y(42.6) - 10, "max 2.665rem", "g", "end") + note(378, 164, "rem + vw slope", "a");
            return s;
        }, "--step-3: one clamp() token, about 27.6px on phones and 42.6px on desktop", "a"),

        "forced-colors-survival": diagram("Forced Colors Removes box-shadow; Outlines and Borders Stay", 292, () => {
            const col = (x, title, k) => panel(x, 12, 336, 216, title, k);
            let s = col(20, "outline: none + box-shadow", "r") + col(364, "outline: 2px solid transparent", "g");
            [[20, false], [364, true]].forEach(([x, ok]) => {
                s += note(x + 16, 66, "normal theme") + box(x + 16, 76, 140, 40, "b", 9, 4) + card(x + 22, 82, 128, 28, "Save", "b") + mid(x + 86, 138, "blue glow", "b");
                s += note(x + 178, 66, "forced colors") + (ok ? box(x + 178, 76, 140, 40, "a", 9, 3) : "") + card(x + 184, 82, 128, 28, "Save", "s") + mid(x + 248, 138, ok ? "system ring" : "nothing", ok ? "g" : "r");
                s += mid(x + 168, 180, ok ? "the OS repaints transparent" : "the shadow is stripped and", ok ? "g" : "r") + mid(x + 168, 198, ok ? "in a visible system color" : "keyboard focus is invisible", ok ? "g" : "r");
            });
            return s;
        }, "Cards too: border: 1px solid transparent is invisible normally, visible in forced colors", "a"),

        "print-scroll-clip": diagram("A Screen-High Scroll Box Prints Only What Is in View", 300, () => {
            const page = (x, y, w, h, label, k) => box(x, y, w, h, k, 4) + mid(x + w / 2, y + h / 2 + 4, label, k === "s" ? "" : "w", 10.4);
            let s = panel(20, 12, 330, 224, "height: 100dvh; overflow-y: auto", "r") + panel(370, 12, 330, 224, "@media print: height: auto", "g");
            s += page(50, 56, 110, 140, "invoice 1-20", "b") + mid(105, 216, "printed page 1", "w");
            s += page(210, 56, 110, 66, "rows 21-40", "r") + page(210, 130, 110, 66, "rows 41-60", "r") + mid(265, 216, "not printed", "r") + arr(162, 90, 206, 90, "r", "5 4");
            [0, 1, 2].forEach((i) => { s += page(388 + i * 102, 56, 90, 140, `rows ${i * 20 + 1}-${i * 20 + 20}`, "g") + mid(433 + i * 102, 216, `page ${i + 1}`, "g"); });
            return s;
        }, "In print styles, undo fixed heights and scrolling so content can flow onto more pages", "g"),

        "css-exfiltration": diagram("Injected CSS Can Leak a Token Without Any JavaScript", 318, () => {
            let s = note(20, 24, "no strict CSP", "r", "start", 11.5);
            s += card2(20, 34, 200, 56, "<input value=\"a9f3...\">", "secret in an attribute", "b") + arr(222, 62, 252, 62, "a");
            s += card2(256, 34, 220, 56, "[value^=\"a9f3\"]", "injected rule matches", "p") + arr(478, 62, 508, 62, "r");
            s += card2(512, 34, 188, 56, "attacker.example", "gets ?prefix=a9f3", "r") + mid(494, 108, "url()", "r");
            s += note(20, 134, "with strict CSP", "g", "start", 11.5);
            s += card2(20, 146, 200, 56, "injected <style>", "has no nonce", "b") + arr(222, 174, 252, 174, "r", "5 4");
            s += card2(256, 146, 220, 56, "stage 1: refused", "style-src 'self' 'nonce-…'", "g");
            s += card2(20, 212, 200, 56, "even if a rule runs", "url(attacker.example)", "b") + arr(222, 240, 252, 240, "r", "5 4");
            s += card2(256, 212, 220, 56, "stage 2: request blocked", "img-src 'self' data:", "g");
            return s + mid(590, 204, "nothing reaches", "g", 11.5) + mid(590, 222, "the attacker", "g", 11.5);
        }, "Never put untrusted CSS on a signed-in page; CSP is the second line of defence", "a"),

        "devtools-triage": diagram("Start From the Symptom and Open the One Tool That Answers It", 324, () => {
            const rows = [["rule is not applied", "Computed tab", "rules in winning order"], ["sideways page scroll", "Console rect scan", "right > clientWidth"], ["tooltip disappears", "Styles :hov", "pin :hover, :focus-within"], ["columns not equal", "[grid] badge", "track sizes: minmax(0,1fr)?"], ["animation stutters", "Paint flashing", "green = repaint"]];
            let s = mid(120, 22, "symptom", "", 11) + mid(354, 22, "tool", "", 11) + mid(580, 22, "what to read", "", 11);
            rows.forEach(([a, b, c], i) => {
                const y = 32 + i * 48;
                s += card(20, y, 200, 36, a, "r", 11) + arr(222, y + 18, 260, y + 18, "a") + card(264, y, 180, 36, b, "a", 11) + arr(446, y + 18, 480, y + 18, "g") + card(484, y, 216, 36, c, "g", 10.6);
            });
            return s;
        }, "Do not guess with random CSS changes: every symptom has a tool that shows the cause", "p"),

        "supports-coupled-fallback": diagram("Lower the Alpha Only When the Blur Really Works", 298, () => {
            let s = card2(20, 88, 180, 56, ".nav base rule", "background alpha 0.95", "b") + arr(202, 116, 232, 116, "a");
            s += card2(236, 88, 200, 56, "@supports", "backdrop-filter: blur(12px)?", "p");
            s += curve("M 438 104 C 462 104, 456 62, 478 62", "g") + curve("M 438 128 C 462 128, 456 170, 478 170", "s");
            s += card2(482, 34, 218, 56, "yes: alpha 0.68 + blur", "frosted and readable", "g") + card2(482, 142, 218, 56, "no: alpha stays 0.95", "solid and readable", "g");
            return s + card2(20, 180, 416, 56, "alpha 0.4 outside @supports, blur unsupported", "page text shows through the header: unreadable", "r");
        }, "Write the fallback first, then change both linked properties together inside @supports", "g"),

        "defensive-card-header": diagram("German Text Breaks a Fixed Header; a Defensive One Wraps", 300, () => {
            let s = panel(20, 12, 330, 224, "height: 48px", "r") + panel(370, 12, 330, 224, "wrap + gap + min-block-size", "g");
            s += box(36, 70, 262, 48, "s", 6) + card(44, 78, 236, 32, "Abrechnungseinstellungen (org_9f8a", "r", 10) + card(258, 82, 82, 32, "Bearbeiten", "a", 10);
            s += mid(185, 156, "title runs into the button", "r") + mid(185, 174, "0px gap, spills past the card", "r") + mid(185, 208, "justify-content: space-between only");
            s += box(386, 56, 298, 100, "s", 6) + card(396, 66, 278, 40, "Abrechnungseinstellungen (org_9f8a…)", "g", 10) + card(396, 114, 90, 32, "Bearbeiten", "a", 10);
            s += note(496, 134, "← moved to row 2", "g") + mid(535, 182, "gap: 0.75rem 1rem", "p") + mid(535, 208, "the box grows with its content", "g");
            return s;
        }, "Design for long words and zoom: let rows wrap and heights grow", "g"),

        "app-shell-stack": diagram("Each Layer of the App Shell Has One Job", 348, () => {
            const rows = [["1. HTML spine", "skip link, header, nav, main, dialog, popover, status", "b"], ["2. @layer stack", "reset, tokens, base, vendor, components, utilities", "p"], ["3. outer shell", "grid 240px minmax(0, 1fr) from 56rem, min 100dvh", "a"], ["4. inner cards", "auto-fit grid, container queries, subgrid", "g"], ["5. motion, speed", "transform, reduced motion, content-visibility", "b"]];
            let s = "";
            rows.forEach(([name, what, k], i) => {
                const y = 14 + i * 56;
                s += box(20, y, 680, 42, k, 8) + note(36, y + 26, name, k, "start", 11.5) + note(184, y + 26, what, "w", "start", 11);
                if (i < 4) s += arr(100, y + 44, 100, y + 54, "s");
            });
            return s;
        }, "Meaning first, then cascade order, page layout, components, and last motion and speed", "p"),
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
