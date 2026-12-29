/* ==========================================================================
   Web Performance Course - whiteboard SVG diagrams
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

    /* Horizontal bar on a time scale: from/to in units, x0 = pixel of 0, f = pixels per unit */
    const bar = (x0, f, from, to, y, label, k = "b", h = 26, size = 10.4) => {
        const x = x0 + from * f, w = (to - from) * f;
        return box(+x.toFixed(1), y, +w.toFixed(1), h, k, 4, 1.4) + (label ? txt(+(x + w / 2).toFixed(1), y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size) : "");
    };
    const axis = (x0, f, y, ticks, unit = "") => seg(x0, y, x0 + ticks[ticks.length - 1] * f, y, "s", "", 1) +
        ticks.map((t) => seg(x0 + t * f, y - 3, x0 + t * f, y + 3, "s", "", 1) + mid(x0 + t * f, y + 16, t + (t ? "" : unit), "", 9.4)).join("");

    /* ==== Diagrams */
    const DIAGRAMS = {
    /* ---- basic topics: speed, waterfall, lab/field, bytes, images, code, main thread, rendering */
    "same-total-time": diagram("Both pages finish at 3 s, but B feels far faster", 250, () => {
        const x0 = 90, f = 180;
        return note(18, 49, "Page A", "r") + bar(x0, f, 0, 3, 32, "white screen", "s") + bar(x0, f, 3, 3.2, 32, "all", "r") +
            mid(x0 + 2.85 * f, 24, "everything at 3.0 s", "r") +
            note(18, 115, "Page B", "g") + bar(x0, f, 0, 0.6, 98, "white", "s") + bar(x0, f, 0.6, 1.2, 98, "header", "b") +
            bar(x0, f, 1.2, 2.2, 98, "+ photo, price", "g") + bar(x0, f, 2.2, 3, 98, "+ reviews", "b") + bar(x0, f, 3, 3.2, 98, "ads", "s") +
            seg(x0 + 1.2 * f, 90, x0 + 1.2 * f, 148, "g", "4 3") +
            mid(x0 + 1.2 * f, 160, "1.2 s: I see what I came for", "g") + axis(x0, f, 174, [0, 1, 2, 3], " s");
    }, "People judge when the useful content appears, not only when loading ends", "g"),

    "waterfall-shapes": diagram("The shape of a waterfall points to the cause", 330, () => {
        const row = (x, y, w, k = "b") => box(x, y, w, 11, k, 3, 1.3);
        const wait = (x, y, w) => seg(x, y + 5.5, x + w, y + 5.5, "p", "3 3", 3);
        return panel(18, 14, 165, 214, "Stairs", "a") + [0, 1, 2, 3].map((i) => row(30 + i * 34, 60 + i * 27, 36, "a")).join("") +
            mid(100, 188, "chain of finds", "w") + mid(100, 210, "flatten it", "g") +
            panel(191, 14, 165, 214, "Long wait", "p") + [70, 110].map((y) => wait(203, y, 112) + row(317, y, 26, "p")).join("") +
            mid(273, 188, "slow server", "w") + mid(273, 210, "cache, closer", "g") +
            panel(364, 14, 165, 214, "Long download", "r") + wait(376, 70, 14) + row(392, 70, 122, "r") + wait(376, 110, 14) + row(392, 110, 100, "r") +
            mid(446, 188, "big files", "w") + mid(446, 210, "compress, resize", "g") +
            panel(537, 14, 165, 214, "Gap", "s") + row(549, 60, 40) + row(549, 84, 40) + box(596, 60, 58, 92, "s", 5, 1) + mid(625, 110, "idle", "") + row(661, 141, 30) +
            mid(619, 188, "script is busy", "w") + mid(619, 210, "do less, ask sooner", "g") +
            mid(360, 252, "one row per file, time runs to the right  ·  dotted = waiting, solid = downloading", "");
    }, "Look at the shape first, then at the single bars", "a"),

    "lab-vs-field": diagram("One lab run cannot show what real visitors get", 290, () => {
        const x0 = 60, f = 120;
        const dots = [1.3, 1.5, 1.7, 1.9, 2.1, 2.3, 2.5, 2.7, 3.0, 3.2, 3.4, 3.9, 4.4, 4.9];
        return note(18, 32, "Lab: one test, fast device", "p") + `<circle cx="${x0 + 1.9 * f}" cy="58" r="8" fill="${P.p[1]}" stroke="${P.p[0]}" stroke-width="2"/>` +
            note(x0 + 1.9 * f + 16, 62, "LCP 1.9 s  \u2190 \"all green\"", "p") +
            note(18, 108, "Field: many real visitors (each dot is a group)", "b") +
            dots.map((v) => `<circle cx="${x0 + v * f}" cy="136" r="7" fill="${P[v > 2.5 ? "r" : "g"][1]}" stroke="${P[v > 2.5 ? "r" : "g"][0]}" stroke-width="1.8"/>`).join("") +
            seg(x0 + 3.4 * f, 120, x0 + 3.4 * f, 166, "a", "", 2) + note(x0 + 3.4 * f, 181, "p75 = 3.4 s", "a", "middle") +
            seg(x0 + 2.5 * f, 88, x0 + 2.5 * f, 194, "g", "4 3") + mid(x0 + 2.5 * f, 82, "good \u2264 2.5 s", "g") +
            axis(x0, f, 200, [0, 1, 2, 3, 4, 5], " s") + mid(360, 234, "slower phones, far countries, cookie banners: the lab saw none of them", "");
    }, "The field says what is wrong and for whom. The lab says why.", "a"),

    "compress-journey": diagram("Fewer bytes travel, but all the code is unpacked again", 270, () => (
        card2(18, 62, 130, 52, "source", "900 KB", "s") + arr(148, 88, 188, 88, "p") +
        card2(192, 62, 130, 52, "minified", "420 KB", "p") + arr(322, 88, 362, 88, "p") +
        card2(366, 62, 130, 52, "server: Brotli", "112 KB", "a") + arr(496, 88, 568, 88, "a") +
        card2(572, 62, 130, 52, "browser", "420 KB to run", "r") +
        mid(170, 40, "build: minify", "p") + mid(532, 80, "network", "a") +
        curve("M 620 120 C 600 170, 470 170, 440 122", "b") + mid(535, 182, "Accept-Encoding: gzip, br, zstd", "b") +
        mid(532, 46, "Content-Encoding: br", "a") + mid(170, 148, "drops spaces, comments, long names", "") + mid(170, 168, "example sizes", "")
    ), "Compression shortens the download. Only less code shortens the work.", "a"),

    "srcset-pick": diagram("The browser takes the smallest file that is wide enough", 280, () => {
        const x0 = 110, f = 0.33;
        const row = (w, y, k, why) => note(18, y + 17, `${w}w`, k === "s" ? "" : k) + bar(x0, f, 0, w, y, "", k) + note(x0 + w * f + 10, y + 17, why, k === "s" ? "" : k);
        return mid(360, 26, "phone: 390 px slot \u00d7 density 2 = 780 pixels needed", "p", 11.2) +
            row(400, 50, "r", "too small: blurred") + row(800, 90, "g", "\u2190 chosen") + row(1600, 130, "s", "skipped") +
            seg(x0 + 780 * f, 40, x0 + 780 * f, 178, "a", "5 3", 2) + mid(x0 + 780 * f, 194, "need 780", "a") +
            mid(360, 218, "srcset lists the files, sizes tells the shown width, the screen gives the density", "");
    }, "You offer and describe, the browser decides: it knows the screen", "g"),

    "split-by-page": diagram("Code splitting: the home page loads 190 KB, not 600 KB", 306, () => {
        const x0 = 140, f = 0.88;
        return note(18, 50, "before", "r") + note(18, 66, "home page") + bar(x0, f, 0, 600, 38, "shared + home + checkout + editor: 600 KB", "r", 32) +
            note(18, 128, "after", "g") + note(18, 144, "home page") + bar(x0, f, 0, 190, 118, "shared+home 190", "g", 32) +
            note(18, 192, "go to checkout", "b") + bar(x0, f, 190, 310, 176, "+120 KB", "b", 32) + note(x0 + 320 * f, 197, "only the new part", "b") +
            note(18, 230, "click \"edit\"", "a") + bar(x0, f, 310, 600, 214, "editor 290 KB, on demand", "a", 32);
    }, "Load what this page needs now. The rest comes when somebody asks for it.", "g"),

    "tap-three-parts": diagram("INP counts the whole wait, from tap to new screen", 250, () => {
        const x0 = 60, f = 1.9;
        return mid(x0, 30, "tap", "a") + arr(x0, 38, x0, 62, "a") +
            mid(x0 + 310 * f, 30, "new screen", "g") + arr(x0 + 310 * f, 38, x0 + 310 * f, 62, "g") +
            bar(x0, f, 0, 180, 66, "input delay 180 ms", "r", 36) + bar(x0, f, 180, 270, 66, "processing 90", "a", 36) + bar(x0, f, 270, 310, 66, "40 ms", "p", 36) +
            mid(x0 + 90 * f, 122, "another task still runs", "r") + mid(x0 + 225 * f, 122, "your handlers", "a") + mid(x0 + 290 * f, 140, "layout + paint", "p") +
            seg(x0, 158, x0 + 310 * f, 158, "s") + mid(x0 + 155 * f, 178, "INP of this tap = 180 + 90 + 40 = 310 ms  (good is up to 200 ms)", "w", 11.2);
    }, "Find the longest of the three parts first: each has its own cure", "a"),

    "change-cost": diagram("transform and opacity skip layout and paint", 270, () => {
        const col = [250, 390, 530];
        const row = (y, name, on, verdict, k) => card(18, y, 200, 34, name, k) +
            col.map((x, i) => (i >= 3 - on ? card(x, y, 116, 34, "runs", k, 10.6) : card(x, y, 116, 34, "skipped", "s", 10.6))).join("") +
            note(656, y + 21, verdict, k);
        return mid(308, 32, "1 layout", "w") + mid(448, 32, "2 paint", "w") + mid(588, 32, "3 composite", "w") +
            row(46, "width, top, margin", 3, "slow", "r") + row(96, "color, box-shadow", 2, "medium", "a") + row(146, "transform, opacity", 1, "cheap", "g") +
            mid(360, 204, "the whole chain must fit into one frame: 16.7 ms at 60 Hz", "");
    }, "Animate transform or opacity whenever they can give the same effect", "g"),

    "sw-four-strategies": diagram("Each kind of request asks in a different order", 320, () => {
        const row = (y, name, a, ak, how, b, bk, use) => card(18, y, 176, 40, name, "p", 10.6) + arr(194, y + 20, 214, y + 20, "a") +
            card(218, y, 100, 40, a, ak) + (b ? arr(318, y + 20, 408, y + 20, "s", how === "also" ? "" : "5 3") + mid(363, y + 13, how, "") + card(412, y, 100, 40, b, bk) : "") +
            note(530, y + 24, use, "g");
        return mid(268, 28, "asked first", "a") + mid(462, 28, "then", "") + note(530, 28, "good for") +
            row(40, "cache first", "cache", "g", "if empty", "network", "b", "hashed files, fonts") +
            row(90, "network first", "network", "b", "if offline", "cache", "g", "account, prices") +
            row(140, "stale-while-revalidate", "cache", "g", "also", "network", "b", "avatars, lists") +
            row(190, "network only", "network", "b", "", "", "", "payment") +
            mid(360, 254, "stale while revalidate answers from the cache and refreshes it for next time", "");
    }, "Choose a strategy per type of request, never one for all", "p"),

    "stream-timeline": diagram("Streaming shows the header while the database still works", 310, () => {
        const x0 = 100, f = 0.7;
        return note(18, 57, "at once", "r") + bar(x0, f, 0, 600, 40, "database work 600 ms", "p") + bar(x0, f, 600, 640, 40, "", "b") + bar(x0, f, 640, 790, 40, "CSS", "b") +
            mid(x0 + 620 * f, 30, "HTML", "b") + mid(x0 + 790 * f, 30, "first paint 790", "r") + seg(x0 + 790 * f, 36, x0 + 790 * f, 72, "r", "", 2) +
            note(18, 133, "streaming", "g") + bar(x0, f, 10, 30, 116, "", "g") + bar(x0, f, 30, 180, 116, "CSS", "b") +
            mid(x0 + 20 * f, 106, "head", "g") + mid(x0 + 180 * f + 80, 133, "header painted 180", "g") + seg(x0 + 180 * f, 100, x0 + 180 * f, 146, "g", "", 2) +
            bar(x0, f, 0, 600, 154, "same database work 600 ms", "p") + bar(x0, f, 600, 640, 154, "", "g") +
            mid(x0 + 640 * f, 198, "rest of HTML: content at 640", "g") + axis(x0, f, 210, [0, 200, 400, 600, 800], " ms") +
            mid(360, 244, "TTFB: at once 600 ms, streaming 10 ms (example values)", "");
    }, "The server is not faster. The visitor just waits less for the first thing.", "g"),

        "round-trips": diagram("First Visit — Four Round Trips Before the First Byte", 372, () => {
            const B = 200, S = 560, y = (ms) => 48 + ms * 0.46;
            let s = pill(B - 60, 12, 120, 26, "Browser", "b") + pill(S - 60, 12, 120, 26, "Server side", "p");
            s += seg(B, 42, B, 312, "s", "3 5", 1.2) + seg(S, 42, S, 312, "s", "3 5", 1.2);
            [["DNS", 0, "Which address?"], ["TCP", 100, "Hello?"], ["TLS 1.3", 200, "Agree on keys"]].forEach(([name, t, q]) => {
                s += arr(B + 4, y(t), S - 6, y(t + 50), "a") + arr(S - 4, y(t + 50), B + 6, y(t + 100), "s");
                s += note(36, y(t + 50) + 4, name, "a", "start", 11) + mid(380, y(t) + 4, q, "", 10);
            });
            s += arr(B + 4, y(300), S - 6, y(350), "a") + note(36, y(325) + 4, "Request", "a", "start", 11) + mid(380, y(300) + 4, "GET /", "", 10);
            s += box(S - 13, y(350), 26, y(500) - y(350), "p", 4) + note(S + 24, y(425) + 4, "150 ms work", "p");
            s += arr(S - 15, y(500), B + 6, y(550), "g") + mid(380, y(525) + 20, "first byte", "g");
            [0, 100, 200, 300, 550].forEach((t) => { s += note(B - 12, y(t) + 4, t + " ms", t === 550 ? "g" : "", "end", 9.8); });
            return s;
        }, "TTFB 550 ms = 4 round trips x 100 ms + 150 ms of work: distance costs more than the server", "g"),

        "vitals-limits": diagram("Core Web Vitals — One Bad Value Is Enough to Fail", 270, () => {
            const X = 96, W = 186;
            const row = (y, name, a, b, at, value, ok) => {
                let s = note(24, y + 20, name, "w", "start", 12.5);
                s += box(X, y, W, 28, "g", 4) + box(X + W, y, W, 28, "a", 4) + box(X + 2 * W, y, W, 28, "r", 4);
                s += mid(X + W, y + 43, a, "", 9.8) + mid(X + 2 * W, y + 43, b, "", 9.8);
                s += seg(X + at, y - 6, X + at, y + 34, ok ? "g" : "a", "", 3) + note(X + at + 8, y + 18, value, ok ? "g" : "a", "start", 10.6);
                return s;
            };
            return mid(X + W / 2, 18, "good", "g") + mid(X + W * 1.5, 18, "needs improvement", "a") + mid(X + W * 2.5, 18, "poor", "r") +
                row(34, "LCP", "2.5 s", "4 s", 104, "2.4 s", true) + row(96, "INP", "200 ms", "500 ms", 96, "150 ms", true) + row(158, "CLS", "0.1", "0.25", 212, "0.12", false) +
                note(668, 52, "ok", "g", "start", 11) + note(668, 114, "ok", "g", "start", 11) + note(668, 176, "fails", "a", "start", 11);
        }, "The marks are p75 of real visits: 75% of them were at least this good. All three must be green", "a"),

        "script-loading": diagram("One Script, Three Attributes — Who Has to Wait?", 306, () => {
            const X = 130, f = 0.6;
            const block = (y, name, sub, html, load, run, ready) => {
                let s = note(20, y + 17, name, "w", "start", 12) + note(20, y + 44, sub, "", "start", 9.8);
                html.forEach(([a, b, l, k]) => { s += bar(X, f, a, b, y, l, k); });
                return s + bar(X, f, load[0], load[1], y + 30, "load", "s", 20, 9.8) + bar(X, f, run[0], run[1], y + 30, "run", "p", 20, 9.8) +
                    seg(X + ready * f, y - 4, X + ready * f, y + 54, "g", "4 3", 1.6) + note(X + ready * f + 6, y + 44, "DOM ready " + ready, "g", "start", 9.8);
            };
            return block(18, "<script>", "blocks", [[0, 200, "HTML", "b"], [200, 600, "parser waits", "r"], [600, 900, "HTML", "b"]], [200, 500], [500, 600], 900).replace(/DOM ready 900/, "900") +
                block(90, "async", "interrupts", [[0, 500, "HTML", "b"], [500, 600, "wait", "r"], [600, 700, "HTML", "b"]], [200, 500], [500, 600], 700) +
                block(162, "defer", "never blocks", [[0, 600, "HTML", "b"]], [200, 500], [600, 700], 700) + axis(X, f, 230, [0, 200, 400, 600, 800], " ms");
        }, "Own code: defer, the order is kept  •  Independent code: async  •  Neither: everybody waits"),

        "cache-decision": diagram("HTTP Cache — Three Questions, Three Prices", 290, () => {
            let s = card2(20, 30, 126, 46, "Copy there?", "app.js", "a") + card2(204, 30, 126, 46, "Still fresh?", "age < max-age", "a") + card2(388, 126, 126, 46, "Changed?", "If-None-Match", "a");
            s += arr(148, 53, 200, 53, "a") + mid(174, 44, "yes", "a") + arr(332, 53, 566, 53, "g") + mid(450, 44, "yes", "g");
            s += card2(570, 30, 134, 46, "Use the copy", "0 ms, no request", "g");
            s += curve("M 267 78 L 267 149 L 384 149", "a") + note(276, 112, "no: ask the server", "a");
            s += arr(516, 149, 566, 149, "b") + mid(541, 140, "no", "b") + card2(570, 126, 134, 46, "304, copy is good", "1 round trip", "b");
            s += curve("M 83 78 L 83 208 L 566 208", "r") + note(94, 200, "no copy", "r") + seg(451, 174, 451, 206, "r") + note(460, 194, "yes", "r");
            return s + card2(570, 185, 134, 46, "200, full file", "round trip + bytes", "r");
        }, "Hash in the name: always the top line  •  HTML with no-cache: always the middle line", "g"),

        "font-timeline": diagram("font-display — What the Visitor Sees While the Font Loads", 286, () => {
            const X = 120, f = 0.28;
            const row = (y, name, parts, end) => note(20, y + 18, name, "w", "start", 12) + parts.map(([a, b, l, k]) => bar(X, f, a, b, y, l, k)).join("") + end;
            let s = row(34, "block", [[0, 1200, "nothing to read", "r"], [1200, 2000, "brand font", "g"]], "");
            s += row(78, "swap", [[0, 1200, "replacement font", "a"], [1200, 2000, "brand font", "g"]], "");
            s += row(122, "fallback", [[0, 100, "", "r"], [100, 1200, "replacement font", "a"], [1200, 2000, "brand font", "g"]], "");
            s += row(166, "optional", [[0, 100, "", "r"], [100, 2000, "", "a"]], mid(X + 650 * f, 184, "replacement font", "w") + mid(X + 1600 * f, 184, "stays for this page view", "w"));
            s += seg(X + 1200 * f, 24, X + 1200 * f, 198, "p", "4 3") + mid(X + 1200 * f, 16, "font arrives, 1.2 s", "p");
            return s + axis(X, f, 206, [0, 500, 1000, 1500, 2000], " ms");
        }, "Every change of colour at 1.2 s can move the lines: adjust the replacement with size-adjust", "p"),

        "cdn-distance": diagram("CDN — The Same Page for a Visitor in Sydney", 246, () => {
            const X = 150, f = 0.52;
            const row = (y, name, sub, parts, total, k) => note(20, y + 12, name, "w", "start", 11.6) + note(20, y + 27, sub, "", "start", 9.6) +
                parts.map(([a, b, l, c]) => bar(X, f, a, b, y, l, c)).join("") + note(X + parts[parts.length - 1][1] * f + 10, y + 18, total, k, "start", 12);
            return row(16, "no CDN", "server in Frankfurt", [[0, 280, "TCP", "r"], [280, 560, "TLS", "r"], [560, 840, "request", "r"], [840, 960, "work", "p"]], "960 ms", "r") +
                row(66, "CDN, miss", "edge asks Frankfurt", [[0, 30, "", "g"], [30, 310, "edge to origin", "a"], [310, 430, "work", "p"]], "430 ms", "a") +
                row(116, "CDN, hit", "copy in Sydney", [[0, 30, "", "g"]], "30 ms", "g") + axis(X, f, 164, [0, 200, 400, 600, 800, 1000], " ms");
        }, "Even a miss is twice as fast: only one of three round trips crosses the ocean", "g"),

        "shift-score": diagram("Layout Shift — A 120 px Banner Costs 0.131", 330, () => {
            const phone = (x, title) => mid(x + 65, 20, title, "w", 11) + box(x, 30, 130, 200, "s", 10, 1.8);
            let s = phone(24, "before") + phone(238, "after");
            s += box(30, 55, 118, 171, "b", 4) + mid(89, 145, "article", "w");
            s += box(244, 55, 118, 30, "r", 4) + mid(303, 74, "banner", "r") + box(244, 85, 118, 141, "b", 4) + mid(303, 160, "article", "w");
            s += arr(212, 58, 212, 84, "a") + note(204, 104, "120", "a", "end", 10.4) + arr(162, 145, 234, 145, "s");
            s += note(400, 52, "Touched area (old + new position)", "p", "start", 11) + note(400, 70, "y = 100 to 800 of 800 px") + pill(400, 80, 200, 28, "impact 700 / 800 = 0.875", "p");
            s += note(400, 134, "How far did it move?", "p", "start", 11) + pill(400, 144, 200, 28, "distance 120 / 800 = 0.15", "p");
            return s + pill(400, 194, 290, 34, "0.875 x 0.15 = 0.131   limit 0.1", "r", 11.4) + note(24, 262, "Same banner with position: fixed at the bottom: nothing moves, score 0", "g", "start", 11);
        }, "Keep the space free from the beginning, or lay late things on top", "g"),

        "slow-start": diagram("Slow Start — The Window Doubles With Every Round Trip", 314, () => {
            const base = 212;
            let s = "";
            [[14, 14], [28, 42], [56, 98], [112, 210]].forEach(([kb, sum], i) => {
                const x = 40 + i * 116, h = kb * 1.5;
                s += box(x, base - h, 78, h, i === 0 ? "a" : "b", 4) + mid(x + 39, base - h - 8, kb + " KB", i === 0 ? "a" : "b", 11) + mid(x + 39, base + 16, "trip " + (i + 1)) + mid(x + 39, base + 32, "total " + sum, "", 9.6);
            });
            s += seg(30, base, 490, base, "s");
            s += panel(520, 26, 182, 202, "HTML, RTT 200 ms", "p");
            [["13 KB", "1 trip", "200 ms", "g"], ["16 KB", "2 trips", "400 ms", "r"], ["40 KB", "2 trips", "400 ms", "g"], ["44 KB", "3 trips", "600 ms", "r"]].forEach(([a, b, c, k], i) => {
                s += note(534, 82 + i * 38, a, "w", "start", 11) + note(584, 82 + i * 38, b) + note(690, 82 + i * 38, c, k, "end", 11);
            });
            return s;
        }, "Three KB more can cost a full round trip: put the head and the first content into trip 1", "a"),

        "lost-packet-lanes": diagram("One Lost Packet — TCP Stops All Files, QUIC Stops One", 280, () => {
            const P1 = (x, title, k) => panel(x, 12, 336, 208, title, k);
            let s = P1(14, "HTTP/2 OVER TCP: ONE LINE", "r") + P1(370, "HTTP/3 OVER QUIC: ONE LINE PER FILE", "g");
            [["A1", "g"], ["B1", "g"], ["C1", "g"], ["A2 x", "r"], ["B2", "s"], ["C2", "s"]].forEach(([l, k], i) => { s += card(28 + i * 52, 66, 46, 32, l, k, 11); });
            s += curve("M 207 102 C 207 130 262 130 262 104", "r") + note(28, 146, "B2 and C2 have arrived, but they", "") + note(28, 162, "stand behind A2 and must wait", "") + note(28, 196, "A 150 ms   B 150 ms   C 150 ms", "r", "start", 11.4);
            [["file A", ["A1", "A2 x"], ["g", "r"], "150 ms", "r"], ["file B", ["B1", "B2"], ["g", "g"], "50 ms", "g"], ["file C", ["C1", "C2"], ["g", "g"], "50 ms", "g"]].forEach(([n, c, ks, t, k], i) => {
                const y = 58 + i * 50;
                s += note(386, y + 20, n) + card(446, y, 52, 32, c[0], ks[0], 11) + card(504, y, 52, 32, c[1], ks[1], 11) + arr(562, y + 16, 606, y + 16, k) + note(614, y + 20, t, k, "start", 11.4);
            });
            return s;
        }, "Same packets, same loss (sent again after 100 ms): only the rule of delivery is different"),

        "early-hints-lanes": diagram("103 Early Hints — Two Waits at the Same Time", 292, () => {
            const X = 120, f = 0.72;
            let s = note(20, 24, "WITHOUT", "r", "start", 11) + note(20, 52, "server") + bar(X, f, 0, 500, 34, "builds the page", "p") + note(20, 86, "browser") + bar(X, f, 500, 700, 68, "CSS", "b") + bar(X, f, 700, 750, 68, "", "g");
            s += note(X + 750 * f + 8, 86, "750 ms", "r", "start", 10.6);
            s += note(20, 132, "WITH 103", "g", "start", 11) + note(20, 160, "server") + bar(X, f, 0, 30, 142, "", "a") + bar(X, f, 30, 500, 142, "builds the page", "p") + note(20, 194, "browser") + bar(X, f, 30, 230, 176, "CSS", "b") + bar(X, f, 500, 550, 176, "", "g");
            return s + note(X + 550 * f + 8, 194, "550 ms: first paint", "g", "start", 12) + arr(X + 15 * f, 170, X + 28 * f, 180, "a") + axis(X, f, 216, [0, 100, 200, 300, 400, 500, 600, 700], " ms");
        }, "The saving is the shorter one of the two waits: here the 200 ms of the CSS", "g"),

        "cache-layers": diagram("Cache Layers — 1000 Requests, 10 Reach the Database", 292, () => {
            const cols = [["Visitors", "1000 requests", "b"], ["Edge", "90% hits", "g"], ["Shield", "90% hits", "g"], ["Origin", "builds the page", "p"]];
            let s = "";
            cols.forEach(([a, b, k], i) => { s += card2(20 + i * 186, 24, 122, 48, a, b, k); });
            [["1000", "a"], ["100", "a"], ["10", "a"]].forEach(([n, k], i) => { s += arr(144 + i * 186, 48, 202 + i * 186, 48, k) + mid(173 + i * 186, 38, n, k, 11.4); });
            const rows = [["Key", "URL + Vary", "URL + Vary", "your choice"], ["Lifetime", "s-maxage", "s-maxage", "your choice"], ["Delete", "purge", "purge", "in code"]];
            rows.forEach((r, i) => {
                const y = 104 + i * 40;
                s += note(20, y + 18, r[0], "w", "start", 11.4);
                r.slice(1).forEach((c, j) => { s += card(206 + j * 186, y, 122, 28, c, "s", 10.6); });
            });
            return s + note(90, 122, "browser: URL") + note(90, 162, "max-age") + note(90, 202, "impossible!", "r");
        }, "Ask three questions at every layer: which key, how long, who deletes it?", "p"),

        "dictionary-delta": diagram("Shared Dictionary — Only the Changed Line Travels", 262, () => {
            let s = note(20, 44, "v1, in the", "", "start", 10.4) + note(20, 58, "browser", "", "start", 10.4) + note(20, 114, "v2, on the", "", "start", 10.4) + note(20, 128, "server", "", "start", 10.4);
            for (let i = 0; i < 8; i++) {
                const x = 110 + i * 74, hit = i === 4;
                s += card(x, 32, 68, 34, hit ? "item200" : "lines " + (i + 1), hit ? "a" : "b", 10.4) + card(x, 102, 68, 34, hit ? "renamed" : "the same", hit ? "a" : "s", 10.4);
                if (!hit) s += seg(x + 34, 68, x + 34, 100, "s", "3 3", 1.2);
            }
            s += arr(440, 138, 440, 162, "a") + pill(330, 166, 220, 30, "copy, copy, new word, copy", "a");
            return s + note(20, 186, "Compressed alone: 8737 bytes", "r", "start", 11) + note(566, 186, "212 bytes", "g", "start", 12.4);
        }, "Content-Encoding dcb or dcz: both sides know v1, so the server sends only the news", "g"),

        "bfcache-life": diagram("bfcache — The Page Is Frozen, Not Closed", 288, () => {
            let s = card2(20, 40, 128, 48, "Page A", "cart: 0", "b") + arr(150, 64, 236, 64, "a") + mid(193, 54, "pagehide", "a") + card2(240, 40, 150, 48, "Frozen", "memory is kept", "p");
            s += arr(392, 64, 526, 64, "g") + mid(459, 54, "back button", "g") + card2(530, 40, 170, 48, "Page A, after 0 ms", "persisted: true", "g");
            s += curve("M 315 90 L 315 156 L 526 156", "r", "5 4") + note(324, 118, "a reason against it,", "r") + note(324, 132, "or it took too long", "r") + card2(530, 132, 170, 48, "Normal load", "persisted: false", "r");
            s += note(20, 132, "While it is frozen nothing runs:", "w", "start", 10.8) + note(20, 150, "no timers, no WebSocket,") + note(20, 166, "no new cart number");
            return s + pill(20, 196, 680, 30, "pageshow with persisted = true: refresh the cart, open the WebSocket again", "a", 11);
        }, "The visitor sees the page at once, and your code repairs only what may be old", "g"),

        "read-write-order": diagram("Four Cards — The Order Decides About the Layouts", 274, () => {
            const w = 44, X = 150;
            const cell = (i, y, t) => card(X + i * w, y, w - 6, 32, t, t === "W" ? "a" : t === "L" ? "r" : "b", 12);
            let s = note(20, 44, "one loop", "w", "start", 11.6) + note(20, 60, "R W R W ...");
            ["R", "W", "L", "R", "W", "L", "R", "W", "L", "R", "W", "L"].forEach((t, i) => { s += cell(i, 32, t); });
            s += note(X, 86, "every read behind a write forces a layout: 3 in the loop, 1 before the paint", "r");
            s += note(20, 134, "two phases", "w", "start", 11.6) + note(20, 150, "R R R R, W W W W");
            ["R", "R", "R", "R", "W", "W", "W", "W", "L"].forEach((t, i) => { s += cell(i, 122, t); });
            s += note(X, 176, "1 layout, at the normal time before the paint", "g");
            return s + note(20, 204, "R = read a size", "b") + note(180, 204, "W = write a style", "a") + note(356, 204, "L = the browser calculates the layout", "r");
        }, "With 500 cards: about 500 layouts against 1. First read everything, then write everything", "g"),

        "virtual-window": diagram("Virtual List — 25 Rows Stand In for 10 000", 350, () => {
            let s = box(60, 20, 200, 250, "s", 6, 1.8);
            s += mid(160, 50, "row 0 ... 1994", "") + mid(160, 66, "not created", "", 9.6) + mid(160, 236, "row 2020 ... 9999", "") + mid(160, 252, "not created", "", 9.6);
            s += box(66, 90, 188, 26, "p", 4) + mid(160, 107, "5 spare rows", "p") + box(66, 118, 188, 62, "g", 4) + mid(160, 146, "15 visible rows", "g", 11) + mid(160, 162, "2000 to 2014", "g", 9.6) + box(66, 182, 188, 26, "p", 4) + mid(160, 199, "5 spare rows", "p");
            s += seg(44, 20, 44, 270, "s") + note(20, 292, "box: 400 000 px", "", "start", 10);
            s += arr(330, 128, 262, 128, "a") + note(338, 132, "scrollTop = 80 000 px", "a", "start", 11.4);
            s += pill(338, 30, 344, 28, "first = 80 000 / 40 - 5 = 1995", "p", 11) + pill(338, 66, 344, 28, "last = 80 600 / 40 + 5 = 2020", "p", 11);
            return s + note(338, 176, "moved down by", "", "start", 10.8) + note(338, 194, "1995 x 40 = 79 800 px", "w", "start", 11.4) + note(338, 230, "The empty box keeps the scroll bar right.") + note(338, 246, "The rows are reused while you scroll.");
        }, "The work depends on the window (600 px), not on the length of the list", "g"),

        "event-loop-turn": diagram("Event Loop — A Click Can Only Enter Between Two Turns", 316, () => {
            let s = card2(24, 84, 130, 52, "1. One task", "click, timer, script", "b") + arr(156, 110, 210, 110, "s");
            s += card2(214, 84, 150, 52, "2. All microtasks", "await, then", "a") + arr(366, 110, 420, 110, "s");
            s += card2(424, 84, 160, 52, "3. Frame due?", "rAF, layout, paint", "g") + curve("M 586 110 L 660 110 L 660 206 L 89 206 L 89 140", "s");
            s += mid(374, 198, "next turn: choose a new task", "");
            s += curve("M 262 82 C 262 40 316 40 316 80", "a") + mid(289, 34, "new microtasks run in the same turn", "a");
            s += pill(556, 228, 146, 26, "click waits here", "p") + arr(628, 226, 628, 210, "p") + note(24, 240, "await Promise.resolve(): stays inside step 2, no pause", "r", "start", 10.8);
            return s;
        }, "scheduler.yield() and setTimeout end the turn. A finished Promise does not", "g"),

        "pipeline-entry": diagram("Rendering Pipeline — The Later a Change Enters, the Cheaper It Is", 270, () => {
            const xs = [24, 200, 376, 552], names = [["Style", "which rules?", "b"], ["Layout", "where, how big?", "r"], ["Paint", "which pixels?", "a"], ["Composite", "stack the layers", "g"]];
            let s = "";
            names.forEach(([a, b, k], i) => { s += card2(xs[i], 30, 140, 50, a, b, k); if (i < 3) s += arr(xs[i] + 142, 55, xs[i + 1] - 4, 55, "s"); });
            [["width, top, font-size", 1, "r", "3 steps from here"], ["color, box-shadow", 2, "a", "2 steps from here"], ["transform, opacity", 3, "g", "1 step"]].forEach(([l, i, k, n]) => {
                s += arr(xs[i] + 70, 128, xs[i] + 70, 84, k) + pill(xs[i] - 8, 132, 156, 28, l, k, 10.4) + mid(xs[i] + 70, 178, n, k, 10);
            });
            return s + note(24, 132, "Style runs for", "", "start", 10.4) + note(24, 148, "every change.", "", "start", 10.4) + note(24, 206, "Everything to the right of the entry has to run again, in every frame of an animation.");
        }, "Animate transform and opacity: with a layer of its own the element skips layout and paint", "g"),

        "leak-path": diagram("Leak — The Dialog Is Closed, but Somebody Still Holds It", 256, () => {
            let s = card2(24, 84, 110, 48, "window", "root, always there", "b");
            s += arr(136, 98, 216, 50, "r") + card2(220, 24, 140, 48, "listener", "resize", "r") + arr(362, 48, 436, 48, "r") + card2(440, 24, 110, 48, "Dialog", "closed", "r") + arr(552, 48, 596, 48, "r") + card2(600, 24, 100, 48, "DOM tree", "20 divs", "r");
            s += arr(136, 118, 216, 164, "g") + card2(220, 142, 140, 48, "app", "needed", "g") + arr(362, 166, 436, 166, "g") + card2(440, 142, 110, 48, "user", "needed", "g");
            s += seg(330, 140, 470, 76, "s", "5 4") + note(424, 116, "app has forgotten the dialog", "") + note(24, 50, "this arrow is the leak", "r", "start", 10.8);
            return s;
        }, "Reachable means kept: abort the listener, and dialog and DOM tree disappear together", "g"),

        "lcp-before-after": diagram("LCP — 2.6 of 3.8 Seconds Were Only Waiting", 252, () => {
            const X = 90, f = 0.15;
            let s = note(20, 52, "before", "w", "start", 12) + bar(X, f, 0, 700, 34, "TTFB 700", "b", 30) + bar(X, f, 700, 2300, 34, "load delay 1600", "r", 30, 11) + bar(X, f, 2300, 2800, 34, "load 500", "b", 30) + bar(X, f, 2800, 3800, 34, "render delay 1000", "r", 30);
            s += note(X + 700 * f, 84, "image is found late", "r") + note(X + 2800 * f, 84, "a script blocks", "r");
            s += note(20, 128, "after", "w", "start", 12) + bar(X, f, 0, 700, 110, "TTFB 700", "b", 30) + bar(X, f, 700, 1200, 110, "load 500", "b", 30) + bar(X, f, 1200, 1300, 110, "", "g", 30);
            s += note(X + 1300 * f + 10, 130, "LCP 1300 ms, 100 ms of it for the paint", "g", "start", 11) + mid(X + 3800 * f, 26, "3800", "r", 11);
            return s + axis(X, f, 164, [0, 500, 1000, 1500, 2000, 2500, 3000, 3500, 4000], "");
        }, "img in the HTML removes the first red part, defer the second one. No file became smaller", "g"),

        "inp-owners": diagram("INP 420 ms — Three Parts, Three Owners, Three Cures", 262, () => {
            const X = 24, f = 1.6;
            let s = bar(X, f, 0, 180, 46, "input delay 180", "r", 36, 11.4) + bar(X, f, 180, 370, 46, "processing 190", "a", 36, 11.4) + bar(X, f, 370, 420, 46, "50", "b", 36, 11.4);
            s += note(X, 34, "click", "w", "start", 11) + note(X + 420 * f, 34, "next paint", "w", "end", 11);
            [[90, "a timer in tagmanager.js", "somebody else is working", "delay or cut that task", "r"], [275, "applyFilter in app.js", "120 ms are forced layouts", "read first, then write", "a"]].forEach(([c, a, b, d, k]) => {
                const x = X + c * f;
                s += arr(x, 84, x, 108, k) + mid(x, 126, a, "w", 11) + mid(x, 144, b) + pill(x - 104, 158, 208, 28, d, k, 10.8);
            });
            return s + arr(X + 395 * f, 84, X + 395 * f, 108, "b") + mid(632, 126, "900 rows", "w", 11) + mid(632, 144, "layout, paint") + pill(574, 158, 126, 28, "fewer rows", "b", 10.8);
        }, "First ask which part is long. A faster handler does not help against a busy thread", "a"),

        "long-tail-histogram": diagram("1000 Visits — Percentiles Are Places in the Histogram", 324, () => {
            const base = 206, X = 40, W = 84;
            let s = "";
            [["0-1 s", 180, "b"], ["1-2 s", 420, "b"], ["2-3 s", 230, "b"], ["3-4 s", 90, "b"], ["4-6 s", 50, "r"], ["6+ s", 30, "r"]].forEach(([l, n, k], i) => {
                const h = n * 0.36, x = X + i * W;
                s += box(x, +(base - h).toFixed(1), W - 8, h, k, 4) + mid(x + (W - 8) / 2, base - h - 7, n, k === "r" ? "r" : "b", 11) + mid(x + (W - 8) / 2, base + 16, l);
            });
            s += seg(30, base, 550, base, "s");
            [["p50", 1, "visit number 500", "g"], ["p75", 2, "visit number 750", "a"], ["p95", 4, "visit number 950", "r"]].forEach(([l, i, n, k], j) => {
                s += arr(X + i * W + 38, 250, X + i * W + 38, 228, k) + mid(X + i * W + 38, 256 + 6, l, k, 12);
                s += note(572, 60 + j * 44, l, k, "start", 12.4) + note(572, 76 + j * 44, n, "", "start", 10);
            });
            return s;
        }, "Store the six counters, not the finished percentile: counters can be added later", "p"),

        "visible-usable-bars": diagram("Four Ways to Make the HTML — When Is It Visible, When Usable?", 300, () => {
            const X = 130, f = 0.42;
            const row = (y, name, vis, use, note1) => note(20, y + 18, name, "w", "start", 11.6) + bar(X, f, 0, vis, y, vis > 200 ? "white page" : "", "s") + (use > vis ? bar(X, f, vis, use, y, use - vis > 200 ? "visible, buttons do not work yet" : "", "r") : "") +
                note(X + use * f + 8, y + 18, note1, "g", "start", 10.8);
            return row(20, "CSR", 1240, 1240, "1240") + row(64, "SSR", 300, 1200, "1200") + row(108, "SSG", 90, 990, "990") + row(152, "SSG + islands", 90, 180, "180: usable") +
                axis(X, f, 196, [0, 200, 400, 600, 800, 1000, 1200], " ms") + note(X, 234, "grey: nothing to see", "") + note(X + 190, 234, "red: looks finished, but is dead", "r");
        }, "The place of rendering decides the grey part, the amount of JavaScript decides the red one", "p"),

        "v8-hidden-class-history": diagram("Same Properties, Different History — a Different Hidden Class", 344, () => {
            const row = (y, code, s1, s2, map, who, k) =>
                card2(24, y, 176, 44, code, who, k) + arr(204, y + 22, 244, y + 22, k) +
                card(248, y, 130, 44, s1, k, 11) + (s2 ? arr(382, y + 22, 422, y + 22, k) + card(426, y, 130, 44, s2, k, 11) : seg(382, y + 22, 560, y + 22, k)) +
                arr(560, y + 22, 588, y + 22, k) + pill(592, y + 6, 104, 32, map, k, 11);
            return note(24, 20, "code", "") + note(248, 20, "what the engine sees, step by step", "") + note(592, 20, "hidden class", "") +
                row(32, "{ x: 1, y: 2 }", "has x, then y", "", "plan 1", "a and b", "g") +
                row(88, "{ y: 2, x: 1 }", "has y, then x", "", "plan 2", "c: other order", "a") +
                row(144, "{ x: 1 }; d.y = 2", "starts with x", "gets y later", "plan 3", "d: added later", "a") +
                row(200, "delete e.x", "had x and y", "x removed", "plan 4", "e: after delete", "r") +
                mid(360, 272, "one place in the code that only sees plan 1 reads x in a single step", "g", 11);
        }, "Create objects completely and in the same order; then they share one plan", "g"),

        "worker-copy-vs-transfer": diagram("postMessage Copies the Bytes — Transfer Hands Them Over", 290, () => {
            const side = (x, title, k, after, afterK, recv, label, foot) =>
                panel(x, 14, 334, 218, title, k) +
                mid(x + 66, 64, "main thread", "", 10) + mid(x + 268, 64, "worker", "", 10) +
                card2(x + 14, 74, 104, 48, "image", "8,000,000 bytes", "b") + arr(x + 122, 98, x + 212, 98, k) + mid(x + 167, 90, label, k, 10) +
                mid(x + 66, 140, "after sending", "", 9.6) +
                card2(x + 14, 148, 104, 48, "sender", after, afterK) + card2(x + 216, 148, 104, 48, "receiver", recv, "g") +
                card2(x + 216, 74, 104, 48, "message", "arrives", k) + arr(x + 268, 126, x + 268, 144, k) +
                mid(x + 167, 218, foot, k, 10.2);
            return side(18, "COPY (structured clone)", "a", "8,000,000 bytes", "a", "8,000,000 bytes", "copy", "two copies: costs time on both sides") +
                side(368, "TRANSFER [image.buffer]", "g", "0 bytes: lost", "s", "8,000,000 bytes", "hand over", "one copy of the data, new owner");
        }, "Transfer large buffers; the sender must not need them any more", "g"),

        "cls-session-windows": diagram("CLS Is the Worst Window, Not the Sum of All Shifts", 300, () => {
            const shift = (x, t, v, k) => box(x, 150 - v * 1400, 34, v * 1400, k, 3) + mid(x + 17, 142 - v * 1400, v.toFixed(2), k, 10.6) + mid(x + 17, 168, t + " s", "", 10);
            const win = (x, w, name, sum, k) => box(x, 180, w, 46, k, 9) + mid(x + w / 2, 199, name, "w", 11) + mid(x + w / 2, 216, sum, k, 10.4);
            return seg(30, 150, 690, 150, "s") +
                shift(62, "0.4", 0.02, "r") + shift(112, "0.9", 0.05, "r") + shift(162, "1.5", 0.03, "r") +
                shift(352, "7.0", 0.04, "b") + shift(538, "20.0", 0.06, "b") + shift(588, "20.6", 0.02, "b") +
                mid(279, 128, "gap 5.5 s", "", 10) + mid(279, 143, "over 1 s: new window", "", 9.6) +
                mid(462, 128, "gap 13 s", "", 10) + mid(462, 143, "new window", "", 9.6) +
                win(54, 150, "window 1", "sum 0.10: the worst", "r") + win(314, 110, "window 2", "sum 0.04", "b") + win(525, 110, "window 3", "sum 0.08", "b") +
                mid(360, 246, "added up: 0.22 — but the page reports CLS = 0.10", "a", 11);
        }, "A window goes on while gaps stay under 1 s, and lasts 5 s at most", "a"),

        "rum-measure-to-report": diagram("One Measurement — Collect, Send When Hidden, Report p75", 314, () => {
            return panel(18, 14, 236, 226, "BROWSER", "b") + panel(296, 14, 180, 226, "YOUR SERVER", "p") + panel(518, 14, 184, 226, "REPORT", "g") +
                card2(36, 58, 200, 42, "PerformanceObserver", "gets each entry", "b") + arr(136, 104, 136, 120, "b") +
                box(36, 124, 200, 98, "a", 9) + mid(136, 144, "queue: newest value wins", "a", 10) +
                mid(136, 166, "LCP 1900 -> 2300 ms", "w", 11) + mid(136, 186, "INP 180 ms", "w", 11) + mid(136, 206, "CLS 0.05", "w", 11) +
                arr(258, 173, 308, 173, "a") + mid(276, 161, "send", "a", 9.6) + mid(276, 192, "once", "a", 9.6) +
                card2(312, 70, 148, 44, "check", "reject bad data", "p") + arr(386, 118, 386, 132, "p") +
                card2(312, 136, 148, 44, "shorten", "page type only", "p") + arr(386, 184, 386, 198, "p") +
                card(312, 202, 148, 28, "store", "p", 11) +
                arr(464, 216, 532, 216, "p") +
                mid(610, 68, "p75 by:", "w", 11.4) +
                pill(542, 80, 136, 28, "page type", "g") + pill(542, 114, 136, 28, "device", "g") + pill(542, 148, 136, 28, "country", "g") + pill(542, 182, 136, 28, "release", "g") +
                mid(360, 260, "send = navigator.sendBeacon(\"/rum\", body), on visibilitychange to hidden", "a", 10.4);
        }, "Send when the page is hidden: values change until then, and unload is not reliable", "a"),

        "flame-chart-self-time": diagram("Width Is Total Time — What Is Left Uncovered Is Self Time", 300, () => {
            const X = 60, f = 6;
            return note(X, 22, "onClick: total 100 ms, self 5 ms", "b", "start", 11) +
                bar(X, f, 0, 100, 32, "onClick 100", "b", 34, 11.4) +
                bar(X, f, 0, 30, 70, "filter 30", "b", 34, 11.4) + bar(X, f, 30, 95, 70, "render 65", "a", 34, 11.4) +
                bar(X, f, 30, 70, 108, "createRow 40", "r", 34, 11.4) +
                seg(X + 70 * f, 122, X + 95 * f, 122, "a", "4 3") + mid(X + 82.5 * f, 138, "render self 25", "a", 10.4) +
                mid(X + 50 * f, 160, "createRow: total 40, self 40 — the real work", "r", 11) +
                axis(X, f, 180, [0, 25, 50, 75, 100], " ms") +
                mid(360, 226, "total: saved if it is never called — self: where the processor really works", "", 10.6);
        }, "Start at the wide bar, then go down until the self time is large", "a"),

        "soft-nav-three-conditions": diagram("A Soft Navigation Needs All Three, From One Interaction", 310, () => {
            const step = (x, n, sub) => card2(x, 56, 140, 58, n, sub, "p");
            const no = (x, a, b) => arr(x + 70, 118, x + 70, 164, "r", "5 4") + note(x + 78, 144, "no", "r") + card2(x - 4, 168, 148, 56, a, b, "r");
            return mid(108, 36, "1. interaction?", "p") + mid(304, 36, "2. new URL?", "p") + mid(500, 36, "3. new paint?", "p") +
                step(38, "click or key", "by the visitor") + arr(182, 85, 230, 85, "g") + mid(206, 75, "yes", "g", 10) +
                step(234, "URL changes", "pushState etc.") + arr(378, 85, 426, 85, "g") + mid(402, 75, "yes", "g", 10) +
                step(430, "content shows", "from this click") + arr(574, 85, 602, 85, "g") + card2(606, 56, 96, 58, "soft", "navigation", "g") +
                no(38, "redirect by timer", "nobody did anything") + no(234, "dialog opens", "same URL") + no(430, "URL only", "nothing painted") +
                mid(360, 250, "each red case is not counted", "r", 11);
        }, "User action + URL change + visible paint: only then Chrome reports a soft navigation", "g"),

        "barrel-vs-direct-import": diagram("One Button Through a Barrel Can Pull In Everything", 300, () => {
            return panel(18, 14, 440, 228, "import { Button } from \"./components\"", "r") +
                card2(34, 108, 112, 50, "index.js", "barrel, 40 files", "a") +
                arr(150, 120, 186, 76, "r") + arr(150, 133, 186, 133, "g") + arr(150, 146, 186, 190, "r") +
                card(190, 58, 104, 34, "table.js", "r") + card(190, 116, 104, 34, "button.js", "g") + card(190, 174, 104, 34, "chart.js", "r") +
                arr(298, 191, 326, 191, "r") + card2(330, 166, 112, 50, "chart library", "180 KB", "r") +
                mid(382, 130, "wanted: 1", "g") + mid(382, 80, "not wanted", "r") +
                panel(476, 14, 226, 228, "from \"./components/button\"", "g") +
                card(524, 108, 130, 50, "button.js", "g", 12) + mid(589, 190, "nothing else", "g", 11) + mid(589, 208, "is read", "g", 11);
        }, "In development always; in the build if the other files have side effects", "r"),

        "react-move-state-down": diagram("5 Clicks — Where the State Lives Decides What Renders", 310, () => {
            const side = (x, title, k) => panel(x, 14, 334, 228, title, k);
            return side(18, "PageBefore: state in the page", "r") +
                card2(115, 56, 140, 46, "Page", "state: open", "r") + arr(160, 106, 110, 150, "r") + arr(210, 106, 260, 150, "r") +
                card2(40, 154, 130, 46, "button", "uses open", "a") + card2(200, 154, 130, 46, "SlowList", "rendered 6 times", "r") +
                mid(185, 226, "1 first + 5 clicks", "r") +
                side(368, "PageAfter: state in Menu", "g") +
                card2(465, 56, 140, 46, "Page", "no state", "s") + arr(510, 106, 460, 150, "s") + arr(560, 106, 610, 150, "s") +
                card2(390, 154, 130, 46, "Menu", "state: open", "a") + card2(550, 154, 130, 46, "SlowList", "rendered once", "g") +
                mid(535, 226, "clicks render only Menu", "g");
        }, "Keep state next to the code that uses it, before you reach for memo", "g"),

        "third-party-load-levels": diagram("Four Levels of Loading — Push Every Script as Far Down as You Can", 310, () => {
            const row = (y, level, what, x, k) => note(20, y + 22, level, k, "start", 11) + box(x, y, 702 - x, 36, k, 7) + mid((x + 702) / 2, y + 22, what, "w", 10.6);
            return note(190, 24, "page starts", "") + note(702, 24, "time ->", "", "end") + seg(190, 32, 702, 32, "s") +
                row(44, "1. before content", "almost nothing: page is useless without it", 190, "r") +
                row(90, "2. async / defer", "analytics, error reports", 270, "a") +
                row(136, "3. when idle", "chat, surveys, ads below the first screen", 370, "b") +
                row(182, "4. on interaction", "video, map, comments (facade)", 480, "g") +
                mid(360, 244, "level 4 costs nothing until somebody clicks", "g", 11);
        }, "Nobody loads before the content; a script that nobody uses gets removed", "g"),

        "data-waterfall-vs-parallel": diagram("Three Levels, RTT 100 ms — Order Decides the Waiting", 310, () => {
            const X = 190, f = 1.4;
            return note(20, 38, "waterfall", "r", "start", 11.6) + bar(X, f, 0, 100, 20, "user", "r") + bar(X, f, 100, 200, 20, "orders", "r") + bar(X, f, 200, 300, 20, "details", "r") + note(X + 300 * f + 10, 38, "300 ms", "r") +
                note(20, 82, "parallel", "a", "start", 11.6) + bar(X, f, 0, 100, 64, "user", "a") + bar(X, f, 0, 100, 94, "orders", "a") + bar(X, f, 0, 100, 124, "details", "a") + note(X + 100 * f + 10, 112, "100 ms, only if all IDs are known", "a") +
                note(20, 180, "one request", "g", "start", 11.6) + bar(X, f, 0, 100, 162, "page-data", "g") + note(X + 100 * f + 10, 180, "100 ms, joined on the server", "g") +
                axis(X, f, 206, [0, 100, 200, 300], " ms") + mid(360, 244, "server thinking time comes on top of each bar", "");
        }, "Count the round trips that happen one after the other, then remove them", "a"),

    /* ---- advanced topics 44-51 */
    "abr-quality-per-piece": diagram("Adaptive Bitrate — Each Video Piece Gets the Quality the Network Can Carry", 280, () => {
        const net = [4, 8, 8, 2, 2], buf = [0, 8, 14, 10, 3], pick = [2, 0, 0, 2, 2], X = 140, w = 108;
        const row = ["1080p", "720p", "480p"];
        return note(20, 38, "piece") + note(20, 62, "network") + row.map((r, i) => note(20, 96 + i * 36, r, "w", "start", 11)).join("") + note(20, 208, "buffer") +
            net.map((n, i) => {
                const x = X + i * w, weak = n < 4;
                return mid(x + 46, 38, i + 1, "w") + mid(x + 46, 62, n + " Mbit/s", weak ? "r" : "g") +
                    row.map((r, j) => pick[i] === j ? card(x, 78 + j * 36, 92, 28, r, weak ? "a" : "g") : card(x, 78 + j * 36, 92, 28, "·", "s")).join("") +
                    mid(x + 46, 208, buf[i] + " s", buf[i] === 3 ? "r" : "b");
            }).join("") + mid(X + 3 * w + 46, 224, "tunnel: the buffer bridges it", "a", 9.6);
    }, "Begin low, go up while the buffer fills, drop fast when the network gets worse", "a"),

    "progressive-enhancement-layers": diagram("Progressive Enhancement — Every Layer Works Without the One Above It", 290, () => {
        const layer = (y, name, what, when, k) => box(110, y, 400, 48, k, 8) + txt(126, y + 21, name, P[k][0], 11.6, "start") + note(126, y + 38, what, "w") + note(496, y + 29, when, k, "end");
        return layer(24, "3. JavaScript", "suggestions while typing, result without reload", "optional", "a") +
            layer(82, "2. CSS", "looks good, large buttons", "optional", "b") +
            layer(140, "1. HTML", '<form action="/search"> + input + button', "always works", "g") +
            note(528, 45, "fails or too slow?", "r") + note(528, 61, "search still works", "r") +
            curve("M 616 74 C 616 140 570 164 518 164", "r", "5 4") +
            mid(310, 218, "build from the bottom up  ·  the visitor still finds shoes with layer 1 alone", "");
    }, "The core task must work with HTML; everything above it is a bonus", "g"),

    "budget-three-nets": diagram("Three Nets — Quick and Exact First, Slow and True Last", 270, () => {
        const net = (x, when, what, speed, act, k) => panel(x, 46, 204, 160, when, k) + mid(x + 102, 101, what[0], "w", 11) + mid(x + 102, 117, what[1], "w", 11) +
            mid(x + 102, 146, speed, "") + pill(x + 14, 164, 176, 28, act, k);
        return note(18, 28, "a change travels this way ->", "") + note(702, 28, "later = closer to the truth", "", "end") +
            net(18, "COMMIT", ["lint rules,", "bundle size"], "seconds, exact", "blocks", "g") +
            net(258, "PULL REQUEST", ["Lighthouse,", "5 runs, median"], "minutes, noisy", "warns or blocks", "a") +
            net(498, "PRODUCTION", ["p75 of your own", "visitors, hourly"], "hours, true", "wakes somebody up", "r") +
            arr(224, 126, 254, 126, "a") + arr(464, 126, 494, 126, "a");
    }, "Block on exact numbers; use noisy and late numbers to warn and to alarm", "b"),

    "ab-test-slowdown": diagram("Slow One Group by 200 ms — Chance Makes Speed the Only Difference", 330, () => {
        return card2(260, 16, 200, 46, "400 000 visits", "split by chance", "p") +
            arr(310, 66, 210, 100, "a") + arr(410, 66, 510, 100, "a") +
            card2(90, 104, 220, 52, "normal", "200 000 visits, 4 800 orders", "b") +
            card2(410, 104, 220, 52, "+200 ms", "200 000 visits, 4 610 orders", "r") +
            arr(200, 160, 200, 180, "b") + arr(520, 160, 520, 180, "r") +
            pill(140, 184, 120, 28, "2.400%", "b", 12) + pill(460, 184, 120, 28, "2.305%", "r", 12) +
            arr(264, 204, 292, 224, "a") + arr(456, 204, 428, 224, "a") +
            card2(266, 228, 188, 46, "0.095 points", "what 200 ms cost", "a") +
            arr(458, 251, 500, 251, "g") + card2(504, 228, 198, 46, "22 800 orders", "a year, at 24M visits", "g") +
            note(18, 248, "both groups are equal") + note(18, 264, "in everything else");
    }, "Correlation hints; only a random split proves that speed changes what people do", "a"),

    "case-study-waterfall": diagram("Product Page: the Photo Waits 2.7 s Before It Even Starts to Load", 340, () => {
        const X = 130, f = 0.094;
        const row = (y, name, from, to, label, k) => note(20, y + 15, name, "w") + bar(X, f, from, to, y, label, k, 22, 9.6);
        return row(20, "HTML (TTFB)", 0, 1400, "1400 ms", "p") +
            row(48, "CSS", 1400, 1800, "css", "b") +
            row(76, "vendor.js", 1400, 2300, "900 ms", "b") +
            row(104, "tag manager", 1400, 3000, "in the head", "r") +
            row(132, "run JS", 3000, 3600, "run", "p") +
            row(160, "API call", 3600, 4100, "500 ms", "b") +
            row(188, "photo", 4100, 5100, "1.1 MB JPEG", "a") +
            note(X + 5200 * f + 8, 203, "LCP 5.2 s", "r", "start", 11.4) +
            seg(X + 5200 * f, 188, X + 5200 * f, 232, "r", "4 3") +
            bar(X, f, 0, 1400, 222, "TTFB 1400", "p", 22, 9.6) + bar(X, f, 1400, 4100, 222, "load delay 2700: photo not known yet", "r", 22, 9.6) +
            bar(X, f, 4100, 5100, 222, "load 1000", "a", 22, 9.6) + note(X + 5200 * f + 8, 237, "+ render 100", "") +
            axis(X, f, 256, [0, 1000, 2000, 3000, 4000, 5000], " ms");
    }, "Fix the largest avoidable part first: here the load delay, not the image size", "r"),

    "problem-type-ladder": diagram("Check in Order — the First Number Over Its Limit Names the Type", 350, () => {
        const rows = [["TTFB > 800 ?", "300: no", "1: starts late", "s"], ["FCP - TTFB > 1000 ?", "600: no", "2: nothing visible", "s"],
            ["LCP > 2500 ?", "3900: yes", "3: main content last", "g"], ["INP > 200 ?", "skipped", "4: does not react", "s"], ["CLS > 0.1 ?", "skipped", "5: it jumps", "s"]];
        return note(20, 24, "page: TTFB 300, FCP 900, LCP 3900", "a", "start", 11) + rows.map(([q, a, t, k], i) => {
            const y = 40 + i * 52, on = i < 3;
            return card(170, y, 190, 34, q, on ? "a" : "s", 11) + note(372, y + 13, a, on ? "a" : "") +
                arr(366, y + 20, 456, y + 20, k === "g" ? "g" : "s", k === "g" ? "" : "4 3") + card(460, y, 190, 34, t, k, 11) +
                (i < 4 ? arr(265, y + 37, 265, y + 49, i < 2 ? "a" : "s") : "");
        }).join("");
    }, "Types 6-8 (stutter, slower over time, only some people) need other data", "b"),

    "single-lane-tap-waits": diagram("The Single Lane — a Tap Waits Until the Long Task Is Over", 230, () => {
        return note(20, 98, "main thread", "w") + card(120, 78, 90, 34, "parse", "b") + card(216, 78, 250, 34, "long task", "r") +
            card(472, 78, 110, 34, "click handler", "g", 11) + card(588, 78, 90, 34, "paint", "g") +
            mid(290, 26, "the finger taps here", "a") + arr(290, 34, 290, 74, "a") +
            seg(290, 130, 472, 130, "r") + seg(290, 122, 290, 138, "r") + seg(472, 122, 472, 138, "r") +
            mid(381, 152, "the tap waits", "r") + arr(120, 172, 678, 172, "s") + note(678, 164, "time", "", "end");
    }, "Only one block at a time, and nobody can interrupt it", "a"),

    "warehouse-chain-first-copy": diagram("Chain of Warehouses — You Wait Only as Far as the First Copy", 230, () => {
        const stop = [["browser", "0 ms", "no copy", "a"], ["edge", "20 ms", "has a copy", "g"], ["shield", "60 ms", "not asked", "s"], ["server", "200 ms", "not asked", "s"], ["database", "...", "not asked", "s"]];
        return stop.map(([n, t, s, k], i) => card2(18 + i * 143, 72, 112, 50, n, t, k) + mid(74 + i * 143, 142, s, k === "s" ? "" : k) +
            (i ? arr(134 + (i - 1) * 143, 97, 157 + (i - 1) * 143, 97, i === 1 ? "a" : "s", i === 1 ? "" : "4 3") : "")).join("") +
            curve("M 217 68 C 217 24 74 24 74 66", "g") + mid(146, 24, "answer after 20 ms", "g");
    }, "Every cache has a key and a lifetime; a nearer copy makes the visit faster", "g"),

    "two-clocks-dead-buttons": diagram("The Two Clocks — Visible Comes First, Usable Comes Later", 220, () => {
        return note(20, 52, "visible", "b", "start", 11.6) + box(120, 36, 130, 26, "s", 4) + mid(185, 53, "blank") + box(250, 36, 440, 26, "b", 4) + mid(470, 53, "page is on the screen", "w") +
            note(20, 100, "usable", "g", "start", 11.6) + box(120, 84, 370, 26, "s", 4) + mid(305, 101, "not ready") + box(490, 84, 200, 26, "g", 4) + mid(590, 101, "buttons work", "w") +
            seg(250, 28, 250, 132, "r", "4 3") + seg(490, 28, 490, 132, "r", "4 3") + seg(250, 130, 490, 130, "r") +
            mid(370, 152, "dead buttons: it looks ready but does not react", "r", 11);
    }, "The distance between the two lines is the time in which the page lies", "r"),

    "less-later-faster-questions": diagram("First Less, Then Later, Then Faster — 600 KB Down to 150 KB", 300, () => {
        const q = (y, question, ans, result, sub) => card(150, y, 210, 40, question, "p") + arr(364, y + 20, 446, y + 20, "g") + mid(404, y + 13, ans, "g") + card2(450, y - 3, 220, 46, result, sub, "g");
        return pill(18, 30, 100, 28, "600 KB JS", "r") + arr(122, 44, 146, 44, "a") +
            q(24, "1. needed at all?", "no", "leave it out", "old library: 600 -> 430") +
            arr(255, 68, 255, 100, "a") + note(265, 88, "yes", "a") +
            q(104, "2. needed now?", "no", "load it later", "editor, charts: 430 -> 190") +
            arr(255, 148, 255, 180, "a") + note(265, 168, "yes", "a") +
            q(184, "3. can it be smaller?", "yes", "make it faster", "better compression: 190 -> 150");
    }, "In this order, each step leaves less work for the next one", "g"),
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
