/* ==========================================================================
   Machine Learning Course - whiteboard SVG diagrams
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

    /* ---- charts: plot() maps data values to pixels inside an axis frame.
       const c = plot(x, y, w, h, { xr: [min, max], yr: [min, max], xl, yl, xt: [ticks], yt: [ticks] });
       Draw c.frame first, then c.dot / c.ring / c.line / c.fn / c.vline / c.hline / c.area / c.bar / c.label.
       All of them take data values, not pixels. c.X(v) and c.Y(v) give the pixel for a value. */
    const plot = (x, y, w, h, { xr = [0, 1], yr = [0, 1], xl = "", yl = "", xt = [], yt = [] } = {}) => {
        const n1 = (v) => Math.round(v * 10) / 10;
        const X = (v) => n1(x + ((v - xr[0]) / (xr[1] - xr[0])) * w);
        const Y = (v) => n1(y + h - ((v - yr[0]) / (yr[1] - yr[0])) * h);
        const axis = `stroke="${C.muted}" stroke-width="1.4"`;
        let frame = `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + h}" ${axis}/><line x1="${x}" y1="${y + h}" x2="${x + w}" y2="${y + h}" ${axis}/>`;
        xt.forEach((t) => { frame += `<line x1="${X(t)}" y1="${y + h}" x2="${X(t)}" y2="${y + h + 4}" ${axis}/>` + mid(X(t), y + h + 15, t, "", 9.4); });
        yt.forEach((t) => { frame += `<line x1="${x - 4}" y1="${Y(t)}" x2="${x}" y2="${Y(t)}" ${axis}/>` + note(x - 7, Y(t) + 3, t, "", "end", 9.4); });
        if (xl) frame += mid(x + w / 2, y + h + 30, xl, "", 9.8);
        if (yl) frame += note(x - 4, y - 8, yl, "", "start", 9.8);
        const inY = (v) => v >= Math.min(...yr) && v <= Math.max(...yr);
        return {
            X, Y, frame,
            /* Filled point, optional label to its right */
            dot: (vx, vy, k = "b", label = "", r = 5) =>
                `<circle cx="${X(vx)}" cy="${Y(vy)}" r="${r}" fill="${P[k][0]}" stroke="${C.bg}" stroke-width="1.2"/>` + (label ? note(X(vx) + r + 4, Y(vy) + 4, label, k, "start", 9.8) : ""),
            /* Hollow point: a query, a prediction, or a second class */
            ring: (vx, vy, k = "a", label = "", r = 6) =>
                `<circle cx="${X(vx)}" cy="${Y(vy)}" r="${r}" fill="${C.bg}" stroke="${P[k][0]}" stroke-width="2"/>` + (label ? note(X(vx) + r + 4, Y(vy) + 4, label, k, "start", 9.8) : ""),
            line: (x1, y1, x2, y2, k = "a", dash = "", sw = 2) => seg(X(x1), Y(y1), X(x2), Y(y2), k, dash, sw),
            /* Curve of f over the x range; parts outside the y range are not drawn */
            fn: (f, k = "a", dash = "", steps = 72) => {
                const runs = [[]];
                for (let i = 0; i <= steps; i++) {
                    const vx = xr[0] + ((xr[1] - xr[0]) * i) / steps, vy = f(vx);
                    if (Number.isFinite(vy) && inY(vy)) runs[runs.length - 1].push(`${X(vx)},${Y(vy)}`);
                    else if (runs[runs.length - 1].length) runs.push([]);
                }
                return runs.filter((r) => r.length > 1).map((r) =>
                    `<polyline points="${r.join(" ")}" fill="none" stroke="${P[k][0]}" stroke-width="2"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`).join("");
            },
            /* Straight polyline through data points [[x, y], ...] */
            path: (pts, k = "a", dash = "", sw = 2) =>
                `<polyline points="${pts.map(([vx, vy]) => `${X(vx)},${Y(vy)}`).join(" ")}" fill="none" stroke="${P[k][0]}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`,
            vline: (vx, k = "s", dash = "4 4") => seg(X(vx), y, X(vx), y + h, k, dash, 1.4),
            hline: (vy, k = "s", dash = "4 4") => seg(x, Y(vy), x + w, Y(vy), k, dash, 1.4),
            /* Shaded region between two corners */
            area: (x1, y1, x2, y2, k = "b") =>
                `<path d="M${X(x1)} ${Y(y1)} L${X(x2)} ${Y(y1)} L${X(x2)} ${Y(y2)} L${X(x1)} ${Y(y2)} Z" fill="${P[k][1]}" stroke="none"/>`,
            /* Bar from the bottom of the frame up to vy, bw wide in data units, value written above it */
            bar: (vx, vy, bw, k = "b", label = "") =>
                `<path d="M${X(vx - bw / 2)} ${y + h} L${X(vx - bw / 2)} ${Y(vy)} L${X(vx + bw / 2)} ${Y(vy)} L${X(vx + bw / 2)} ${y + h} Z" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.5"/>` +
                (label !== "" ? mid(X(vx), Y(vy) - 6, label, k, 9.8) : ""),
            /* Free label at a data position */
            label: (vx, vy, s, k = "", anchor = "start", size = 9.8) => note(X(vx), Y(vy), s, k, anchor, size),
        };
    };

    /* ==== Diagrams, in topic order */
    const DIAGRAMS = {
        /* ---- 1. What Machine Learning Is */
        "ml01-rules-vs-learning": diagram("Learning Turns Known Rents into a Rule", 300, () => {
            let s = panel(20, 16, 330, 224, "Written by hand", "s");
            s += card2(40, 66, 130, 46, "rule", "12 × area", "p") + card2(40, 158, 130, 46, "flat", "80 m²", "b");
            s += card2(222, 112, 108, 46, "rent", "960 EUR", "g");
            s += arr(172, 92, 218, 124, "s") + arr(172, 178, 218, 146, "s");
            s += panel(370, 16, 330, 224, "Learned from examples", "a");
            s += card2(386, 56, 130, 46, "8 flats", "+ their rents", "b") + card2(562, 56, 122, 46, "rule", "419 + 9.21 × area", "p");
            s += arr(518, 79, 558, 79, "a") + mid(538, 69, "fit", "a");
            s += card2(386, 172, 130, 46, "new flat", "80 m²", "b") + card2(562, 172, 122, 46, "rent", "1156 EUR", "g");
            s += arr(623, 104, 623, 168, "a") + note(615, 140, "predict", "a", "end") + arr(518, 195, 558, 195, "a");
            return s;
        }, "By hand you supply the rule; in supervised learning the answers produce it", "a"),
        "ml01-table-anatomy": diagram("One Table, Split into Features X and Target y", 300, () => {
            const rows = [["30", "1", "2.0", "700"], ["45", "2", "5.0", "780"], ["50", "2", "1.0", "950"], ["62", "2", "6.0", "900"]];
            const xs = [130, 240, 350, 540], head = ["area_m2", "rooms", "distance_km", "rent_eur"];
            let s = box(122, 16, 332, 28, "b") + mid(288, 34, "X: features (inputs)", "b", 11) + box(532, 16, 116, 28, "g") + mid(590, 34, "y: target", "g", 11);
            head.forEach((h, i) => { s += mid(xs[i] + 50, 68, h, i === 3 ? "g" : "b", 11); });
            rows.forEach((r, j) => r.forEach((v, i) => { s += card(xs[i], 80 + j * 40, 100, 32, v, j === 2 ? "a" : i === 3 ? "g" : "b"); }));
            s += note(104, 181, "one sample →", "a", "end");
            return s;
        }, "First 4 of 8 flats: rows are samples, columns are features, y holds the answers", "b"),
        "ml01-fit-predict": diagram("Train Once, Then Predict Many Times", 290, () => {
            let s = note(24, 30, "1. Training (now and then)", "a", "start", 11);
            s += card2(24, 46, 160, 52, "X and y", "8 flats with rents", "b") + card2(270, 46, 150, 52, "fit", "find the numbers", "p") + card2(510, 46, 186, 52, "model", "419.0 + 9.21 × area", "a");
            s += arr(186, 72, 266, 72, "a") + arr(422, 72, 506, 72, "a");
            s += seg(24, 122, 696, 122, "s", "5 5") + note(24, 146, "2. Prediction (every new listing)", "g", "start", 11);
            s += card2(24, 164, 160, 52, "new X", "area 80, no rent", "b") + card2(270, 164, 150, 52, "predict", "apply the rule", "p") + card2(510, 164, 186, 52, "answer", "1156 EUR", "g");
            s += arr(186, 190, 266, 190, "g") + arr(422, 190, 506, 190, "g");
            s += curve("M560 100 C 560 140, 370 126, 350 158", "a", "5 4") + note(486, 140, "model reused", "a");
            return s;
        }, "fit sets the parameters from X and y; predict needs only new features", "a"),
        "ml01-kinds": diagram("The Data You Have Decides the Kind of Learning", 320, () => {
            let s = card(280, 12, 160, 34, "What data?", "p");
            s += card2(30, 90, 190, 46, "known targets", "supervised", "b") + card2(265, 90, 190, 46, "no targets", "unsupervised", "a") + card2(500, 90, 190, 46, "rewards", "reinforcement", "s");
            s += arr(300, 48, 150, 86, "b") + arr(360, 48, 360, 86, "a") + arr(420, 48, 570, 86, "s");
            const leaf = (x, k, a, b) => card2(x, 190, 112, 58, a, b, k);
            s += leaf(12, "b", "regression", "rent: EUR") + leaf(132, "b", "classification", "rented? y/n") + leaf(252, "a", "clustering", "renter groups") + leaf(372, "a", "fewer columns", "3 → 2");
            s += card2(512, 190, 168, 58, "learn by acting", "not in this course", "s");
            s += arr(100, 138, 70, 186, "b") + arr(150, 138, 186, 186, "b") + arr(336, 138, 310, 186, "a") + arr(386, 138, 424, 186, "a") + arr(595, 138, 595, 186, "s");
            return s;
        }, "Number or category → supervised; structure only → unsupervised", "b"),

        /* ---- 2. The ML Workflow & Your Toolkit */
        "ml02-project-steps": diagram("Seven Steps Take a Question to a Working Model", 280, () => {
            let s = "";
            const top = [["1 question", "rent of a flat?", "b"], ["2 data", "200 flats", "b"], ["3 split", "150 train, 50 test", "p"], ["4 train", "fit on 150", "a"]];
            top.forEach(([l, sub, k], i) => {
                s += card2(24 + i * 176, 34, 144, 52, l, sub, k);
                if (i < 3) s += arr(172 + i * 176, 60, 194 + i * 176, 60);
            });
            s += card2(552, 148, 144, 52, "5 evaluate", "test MAE 58", "p") + card2(376, 148, 144, 52, "6 improve", "features, model", "a") + card2(24, 148, 144, 52, "7 use", "predict new flats", "g");
            s += arr(624, 90, 624, 144);
            s += arr(548, 174, 524, 174);
            s += arr(448, 144, 552, 90, "a", "5 4") + note(486, 122, "try again", "a", "end");
            s += arr(400, 204, 400, 216, "s").replace(/marker-end="[^"]*"/, "") + seg(400, 216, 96, 216) + arr(96, 216, 96, 204) + mid(248, 209, "good enough", "g");
            return s;
        }, "Hide the test rows before training; loop through train and evaluate, then use", "b"),
        "ml02-array-shape": diagram("X Is a Table and y Is a List", 300, () => {
            let s = "";
            const area = [30, 45, 50], rent = [700, 780, 950];
            s += panel(20, 16, 250, 148, "1-D: shape (8,)  rejected as X", "r");
            s += cells(["30", "45", "50", "…", "120"], 36, 70, 45, { k: "r", h: 34 });
            s += mid(145, 132, "one row or one column?", "r");
            s += arr(274, 90, 372, 90, "a") + mid(323, 80, "reshape(-1, 1)", "a", 10);
            s += panel(378, 16, 180, 222, "X: (8, 1)", "g");
            area.forEach((v, i) => (s += card(420, 56 + i * 34, 96, 28, v, "b")));
            s += mid(468, 172, "…") + card(420, 184, 96, 28, 120, "b") + mid(468, 227, "1 row per flat", "g");
            s += panel(574, 16, 126, 222, "y: (8,)", "p");
            rent.forEach((v, i) => (s += card(592, 56 + i * 34, 90, 28, v, "p")));
            s += mid(637, 172, "…") + card(592, 184, 90, 28, 1450, "p") + mid(637, 227, "1 answer each", "p");
            s += note(36, 204, "X.shape[0] == y.shape[0]", "w") + note(36, 222, "8 rows, 8 answers");
            return s;
        }, "X is (n_samples, n_features), even with one feature; y is (n_samples,)", "g"),
        "ml02-fit-predict": diagram("fit Adds the Underscore Attributes", 280, () => {
            let s = "";
            s += panel(20, 20, 190, 150, "before fit", "s");
            s += pill(36, 62, 158, 30, "fit_intercept=True", "b") + mid(115, 122, "no coef_ yet") + mid(115, 142, "predict → error", "r");
            s += arr(214, 96, 306, 96, "a") + mid(260, 86, "fit(X, y)", "a") + mid(260, 116, "8 flats");
            s += panel(310, 20, 190, 150, "after fit", "g");
            s += pill(326, 62, 158, 30, "fit_intercept=True", "b") + pill(326, 98, 158, 30, "coef_ = 9.21", "g") + pill(326, 134, 158, 28, "intercept_ = 419.0", "g");
            s += arr(504, 96, 566, 96, "a") + mid(535, 86, "predict", "a");
            s += card2(570, 70, 130, 52, "1248 EUR", "for 90 m2", "a");
            s += mid(360, 204, "419.0 + 9.21 × 90 ≈ 1248", "w", 12);
            return s;
        }, "Settings exist from the start; learned values appear only after fit", "g"),
        "ml02-transform": diagram("transform Reuses What fit Learned", 300, () => {
            let s = "";
            const areas = [30, 45, 50, 62, 70, 85, 100, 120];
            const line = (y, xr, ticks, label) => {
                const X = (v) => 130 + ((v - xr[0]) / (xr[1] - xr[0])) * 520;
                let out = seg(130, y, 650, y, "s") + note(24, y + 4, label, "w");
                ticks.forEach((t) => (out += seg(X(t), y, X(t), y + 6, "s") + mid(X(t), y + 19, t, "", 9.4)));
                return [X, out];
            };
            const dot = (x, y, k, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P[k][0]}"/>`;
            const [X1, a] = line(70, [20, 130], [20, 50, 90, 130], "area in m2");
            const [X2, b] = line(190, [-2, 2], [-2, -1, 0, 1, 2], "scaled");
            s += a + b;
            areas.forEach((v) => (s += dot(X1(v), 70, "b") + dot(X2((v - 70.25) / 28.0925), 190, "b")));
            s += dot(X1(90), 70, "a", 7) + mid(X1(90), 54, "new: 90", "a") + dot(X2(0.703), 190, "a", 7) + mid(X2(0.703), 174, "0.70", "a");
            s += mid(X1(70.25), 24, "fit: mean 70.25, spread 28.09", "p", 11) + seg(X1(70.25), 32, X1(70.25), 62, "p", "4 3");
            s += arr(X1(90), 96, X2(0.703), 154, "a") + note(X1(90) + 14, 130, "(90 − 70.25) / 28.09", "a");
            return s;
        }, "fit stores two numbers from training rows; transform applies them to any row", "p"),

        /* ---- 3. Data, Features & the Train/Test Split */
        "ml03-x-and-y": diagram("One Table Becomes X and y", 290, () => {
            let s = "";
            s += mid(268, 26, "X  (3 rows × 3 features)", "b", 12) + mid(580, 26, "y  (3 values)", "g", 12);
            const head = ["area_m2", "distance_km", "district"];
            const rows = [["30", "2.0", "Centre", "700"], ["70", "3.0", "North", "1150"], ["120", "10.0", "West", "1450"]];
            head.forEach((h, i) => { s += card(118 + i * 102, 40, 96, 30, h, "s", 10.6); });
            s += card(530, 40, 100, 30, "rent_eur", "s", 10.6);
            rows.forEach((r, j) => {
                const y = 80 + j * 40;
                s += note(20, y + 21, `flat ${j + 1}`);
                r.slice(0, 3).forEach((v, i) => { s += card(118 + i * 102, y, 96, 32, v, "b"); });
                s += card(530, y, 100, 32, r[3], "g") + arr(428, y + 16, 522, y + 16, j === 1 ? "a" : "s");
            });
            s += note(478, 112, "predict", "a", "middle") + mid(169, 214, "numeric") + mid(271, 214, "numeric") + mid(373, 214, "categorical");
            return s;
        }, "Rows are flats. X holds what you know, y holds what you want to predict.", "b"),
        "ml03-seen-vs-unseen": diagram("A Perfect Training Score Can Hide a Weak Model", 310, () => {
            const c = plot(70, 34, 460, 190, { xr: [0, 6], yr: [0, 140], yl: "MAE in EUR", yt: [0, 50, 100] });
            let s = c.frame;
            s += c.bar(1, 0.8, 0.7, "a", "0") + c.bar(1.8, 118, 0.7, "r", "118") + c.bar(4, 58, 0.7, "a", "58") + c.bar(4.8, 58, 0.7, "g", "58");
            s += mid(c.X(1.4), 242, "deep tree", "w") + mid(c.X(4.4), 242, "straight line", "w");
            s += card2(552, 40, 148, 46, "seen flats", "150 training", "a") + card2(552, 102, 148, 46, "unseen: tree", "memorised ← bad", "r") + card2(552, 164, 148, 46, "unseen: line", "learned ← good", "g");
            return s;
        }, "Judge a model on rows it never saw: the tree goes from 0 to 118 EUR.", "r"),
        "ml03-stratify": diagram("Stratify Keeps the Class Share Equal", 300, () => {
            let s = "";
            const bar = (x, y, share, k, name, text) => note(x, y - 6, name, "w") + box(x, y, 270, 30, "s", 4) + box(x, y, 270 * share, 30, k, 4) + note(x + 270 * share + 8, y + 19, text, k);
            s += panel(20, 16, 330, 172, "plain random cut (seed 42)", "r") + panel(370, 16, 330, 172, "stratify=y", "g");
            s += bar(40, 70, 0.327, "a", "train, 150 flats", "32.7%") + bar(40, 130, 0.5, "r", "test, 50 flats", "50%");
            s += bar(390, 70, 0.373, "a", "train, 150 flats", "37.3%") + bar(390, 130, 0.36, "g", "test, 50 flats", "36%");
            s += mid(185, 207, "mix differs ← unlucky", "r") + mid(535, 207, "mix matches", "g");
            s += mid(360, 232, "filled part = flats rented in 7 days (37% of all 200)");
            return s;
        }, "stratify=y gives train and test about the same share of each class.", "g"),
        "ml03-three-sets": diagram("Each Part of the Data Has One Job", 280, () => {
            let s = "";
            s += card(20, 24, 680, 34, "200 flats with known rent", "s");
            s += arr(226, 62, 226, 86) + arr(500, 62, 500, 86) + arr(637, 62, 637, 86);
            s += card2(20, 92, 412, 56, "training: 120 flats", "fit the models", "b");
            s += card2(440, 92, 126, 56, "validation: 40", "choose", "a");
            s += card2(574, 92, 126, 56, "test: 40", "report", "g");
            s += mid(226, 174, "line, four trees") + mid(503, 174, "line wins: 58", "a") + mid(637, 174, "line: 55 EUR", "g");
            s += mid(226, 196, "used many times") + mid(503, 196, "used many times") + mid(637, 196, "used once", "g");
            return s;
        }, "Choose on validation, report on test. A test set used to choose is spent.", "a"),
        "ml03-leak": diagram("Split First, Then Fit", 300, () => {
            let s = "";
            s += note(20, 28, "wrong: choose columns, then split", "r") + note(20, 138, "right: split, then choose columns", "g");
            s += card2(20, 40, 150, 52, "200 rows", "noise only", "b") + arr(174, 66, 196, 66, "r") + card2(200, 40, 170, 52, "choose 20 cols", "sees test labels", "r") +
                arr(374, 66, 396, 66, "r") + card2(400, 40, 130, 52, "split", "too late", "r") + arr(534, 66, 556, 66, "r") + card2(560, 40, 140, 52, "score 0.68", "false ← leak", "r");
            s += card2(20, 150, 150, 52, "200 rows", "noise only", "b") + arr(174, 176, 196, 176, "g") + card2(200, 150, 170, 52, "split", "lock 50 away", "g") +
                arr(374, 176, 396, 176, "g") + card2(400, 150, 130, 52, "choose 20", "train only", "g") + arr(534, 176, 556, 176, "g") + card2(560, 150, 140, 52, "score 0.54", "honest", "g");
            s += mid(360, 230, "the baseline on the same split also scores 0.54");
            return s;
        }, "Anything that learns from data is fitted on the training rows only.", "r"),

        /* ---- 4. Linear Regression */
        "ml04-residuals": diagram("Least Squares Makes the Squared Misses Small", 320, () => {
            const c = plot(70, 28, 400, 196, { xr: [20, 130], yr: [500, 1700], xl: "area in m2", yl: "rent in EUR", xt: [30, 50, 70, 100, 120], yt: [700, 1100, 1500] });
            const pts = [[30, 700], [45, 780], [50, 950], [62, 900], [70, 1150], [85, 1100], [100, 1500], [120, 1450]];
            const f = (a) => 419 + 9.21 * a;
            let s = c.frame + c.fn(f, "a");
            pts.forEach(([a, r]) => { s += c.line(a, r, a, f(a), a === 70 ? "r" : "s", "3 3", 1.6) + c.dot(a, r, a === 70 ? "r" : "b"); });
            s += c.ring(70, f(70), "a") + c.label(72, 1210, "70 m2 flat", "r", "end") + c.label(122, 1620, "line", "a", "end");
            s += card2(512, 30, 180, 46, "predicted 1064", "419.0 + 9.21 × 70", "a") + card2(512, 92, 180, 46, "real 1150", "flat no. 5", "b");
            s += card2(512, 154, 180, 46, "residual +86", "1150 − 1064", "r") + card2(512, 216, 180, 42, "8 squares: 64,879", "smallest possible", "g");
            return s;
        }, "Residual = real − predicted. The fit minimises the sum of their squares", "a"),
        "ml04-r-squared": diagram("R² Is the Share of Squared Error the Line Removes", 310, () => {
            const pts = [[30, 700], [45, 780], [50, 950], [62, 900], [70, 1150], [85, 1100], [100, 1500], [120, 1450]];
            const side = (x0, title, f, k, total) => {
                const c = plot(x0 + 44, 58, 250, 128, { xr: [20, 130], yr: [500, 1700], xl: "area in m2", xt: [30, 70, 120], yt: [700, 1100, 1500] });
                let s = panel(x0, 14, 322, 246, title, k) + c.frame + c.fn(f, k);
                pts.forEach(([a, r]) => { s += c.line(a, r, a, f(a), "r", "3 3", 1.6) + c.dot(a, r, "b"); });
                return s + mid(x0 + 161, 244, total, k, 11.4);
            };
            return side(18, "guess the average: 1066", () => 1066.25, "s", "v = 600,788") + side(380, "use the line", (a) => 419 + 9.21 * a, "g", "u = 64,879");
        }, "R² = 1 − u / v = 1 − 64,879 / 600,788 = 0.892", "g"),
        "ml04-prediction-sum": diagram("A Prediction Is the Intercept Plus One Term per Feature", 320, () => {
            const Y = (v) => 224 - (v / 1700) * 180;
            const steps = [
                ["intercept", "465", 0, 464.8, "b"],
                ["area 111 m2", "+1090", 464.8, 1554.5, "a"],
                ["7.7 km out", "−186", 1554.5, 1368.4, "r"],
                ["50 years old", "−82", 1368.4, 1285.9, "r"],
                ["balcony", "+68", 1285.9, 1353.6, "a"],
                ["prediction", "1354 EUR", 0, 1353.6, "g"],
            ];
            let s = seg(40, 224, 690, 224, "s");
            steps.forEach(([name, value, from, to, k], i) => {
                const x = 52 + i * 108, top = Y(Math.max(from, to)), h = Math.max(Math.abs(Y(from) - Y(to)), 3);
                s += box(x, top, 78, h, k, 3) + mid(x + 39, top - 7, value, k, 11.4) + mid(x + 39, 241, name, "w", 10.4);
                if (i < 5) s += seg(x + 78, Y(to), x + 108, Y(to), "s", "3 3", 1.2);
            });
            s += mid(360, 260, "weights: 9.82 per m2, −24.17 per km, −1.65 per year, 67.69 for a balcony", "", 10.2);
            return s;
        }, "Real rent of this test flat: 1270 EUR, so the residual is −84", "a"),
        "ml04-residual-shapes": diagram("An Arch in the Residuals Means a Curve Is Missing", 310, () => {
            const side = (x0, title, k, pts, last) => {
                const c = plot(x0 + 46, 60, 250, 128, { xr: [20, 130], yr: [-180, 180], xl: "area in m2", xt: [30, 75, 120], yt: [-100, 0, 100] });
                let s = panel(x0, 14, 322, 246, title, k) + c.frame + c.hline(0, "s");
                pts.forEach(([a, r]) => { s += c.line(a, 0, a, r, k, "", 1.4) + c.dot(a, r, k); });
                return s + mid(x0 + 161, 244, last, k, 10.4);
            };
            const arch = [[30, -101], [45, 0], [60, 61], [75, 81], [90, 61], [105, 0], [120, -101]];
            const cloud = [[30, 5], [45, -54], [50, 70], [62, -90], [70, 86], [85, -102], [100, 160], [120, -75]];
            return side(18, "curved rents, straight line", "r", arch, "low, high, low: add area²") +
                side(380, "SMALL, straight line", "g", cloud, "no clear shape: keep the line");
        }, "Plot residuals after every fit: R² of 0.93 can still hide a bend", "r"),
        "ml04-correlated": diagram("Twin Features: Weights Swing, the Price Barely Moves", 320, () => {
            const zero = 140, k = 1.0;
            let s = seg(40, zero, 480, zero, "s") + note(40, zero - 6, "0", "", "start");
            [["sample 0", 65, -61], ["sample 1", 35, -28], ["sample 4", -69, 89]].forEach(([name, a, l], i) => {
                const x = 80 + i * 145;
                [[a, x, "b"], [l, x + 52, "p"]].forEach(([v, bx, col]) => {
                    s += box(bx, v > 0 ? zero - v * k : zero, 44, Math.abs(v) * k, col, 3) + mid(bx + 22, v > 0 ? zero - v * k - 6 : zero - v * k + 14, (v > 0 ? "+" : "−") + Math.abs(v), col, 11);
                });
                s += mid(x + 48, 252, name, "w", 10.8);
            });
            s += pill(110, 16, 130, 24, "area weight", "b") + pill(260, 16, 170, 24, "living space weight", "p");
            s += panel(512, 30, 190, 218, "price for 100 m2", "g");
            s += card(530, 74, 154, 40, "1249 EUR", "g") + card(530, 130, 154, 40, "1263 EUR", "g") + card(530, 186, 154, 40, "1297 EUR", "g");
            return s;
        }, "Do not explain weights of correlated columns: drop one, or use Ridge", "p"),

        /* ---- 5. Loss Functions & Gradient Descent */
        "ml05-mse-vs-mae": diagram("Squaring Gives the Biggest Miss a Bigger Share", 310, () => {
            const miss = [5, 53, 71, 90, 86, 102, 160, 74];
            const area = [30, 45, 50, 62, 70, 85, 100, 120];
            let s = "";
            const draw = (x0, title, vals, max, share, k) => {
                const c = plot(x0 + 46, 68, 260, 140, { xr: [0, 8], yr: [0, max] });
                s += mid(x0 + 172, 26, title, k, 11.4) + mid(x0 + 172, 44, share, "w", 10.4) + c.frame;
                vals.forEach((v, i) => {
                    s += c.bar(i + 0.5, v, 0.7, i === 6 ? "r" : "b", i === 6 ? "biggest" : "");
                    s += mid(c.X(i + 0.5), 222, area[i], i === 6 ? "r" : "", 9.4);
                });
                s += mid(x0 + 176, 238, "flat area in m2", "", 9.8);
            };
            draw(0, "|miss| in EUR → MAE 80.1", miss, 180, "100 m2 flat: 25% of the total", "a");
            draw(360, "miss² → MSE 8110", miss.map((v) => v * v), 28800, "100 m2 flat: 39% of the total", "p");
            s += seg(360, 20, 360, 244, "s", "4 4");
            return s;
        }, "MSE lets large misses steer the fit; MAE treats every euro of miss alike", "a"),
        "ml05-loss-bowl": diagram("Each Step Follows the Slope Down the Bowl", 320, () => {
            const loss = (w) => (8110 + (w - 258.82) ** 2) / 1000;
            const c = plot(70, 30, 440, 188, { xr: [-20, 540], yr: [0, 90], xl: "weight w (b fixed at 1066)", yl: "MSE in thousands", xt: [0, 100, 200, 300, 400, 500], yt: [0, 20, 40, 60, 80] });
            let s = c.frame + c.fn(loss, "b");
            const ws = [0, 51.8, 93.2, 126.3, 152.8];
            for (let i = 1; i < ws.length; i++) s += c.line(ws[i - 1], loss(ws[i - 1]), ws[i], loss(ws[i]), "a", "", 2);
            ws.forEach((w, i) => { s += c.dot(w, loss(w), "a", i < 3 ? `w = ${w}` : ""); });
            /* tangent at w = 0, slope -517.6 per unit, in thousands */
            s += c.line(-20, loss(0) + 0.5176 * 20, 112, loss(0) - 0.5176 * 112, "p", "5 4", 1.6);
            s += c.ring(258.82, loss(258.82), "g");
            s += c.label(258.82, 17, "bottom: w = 258.8", "g", "middle");
            s += card2(540, 46, 158, 46, "slope at w = 0", "-517.6 (dashed)", "p");
            s += card2(540, 106, 158, 46, "step", "0 - 0.1 × (-517.6)", "a");
            s += card2(540, 166, 158, 46, "next slope", "smaller → shorter", "g");
            return s;
        }, "Step = learning rate × slope, so steps shrink as the ground flattens", "a"),
        "ml05-learning-rate": diagram("Too Small Crawls, Too Large Flies Apart", 300, () => {
            let s = "";
            [[0.01, "lr 0.01: crawls", "p", "ends at 38.6"], [0.1, "lr 0.1: good", "g", "ends at 215.4"], [1.1, "lr 1.1: diverges", "r", "swings ever wider"]].forEach(([lr, title, k, end], n) => {
                const x0 = 58 + n * 232;
                const c = plot(x0, 56, 170, 140, { xr: [0, 8], yr: [-1000, 1500], xl: "step", yl: n === 0 ? "weight w" : "", xt: [0, 4, 8], yt: n === 0 ? [-900, 0, 900] : [] });
                const pts = Array.from({ length: 9 }, (_, t) => [t, 258.82 * (1 - (1 - 2 * lr) ** t)]);
                s += mid(x0 + 85, 24, title, k, 11.4) + mid(x0 + 85, 40, end, "w", 10) + c.frame + c.hline(258.82, "s") + c.path(pts, k);
                pts.forEach(([t, w]) => { s += c.dot(t, w, k, "", 3.4); });
                if (n === 0) s += c.label(8, 420, "best 258.8", "", "end", 9.4);
            });
            return s;
        }, "Each step multiplies the distance to the best w by (1 − 2 × lr)", "a"),
        "ml05-scaling": diagram("Scaling Turns a Narrow Valley into a Round Bowl", 310, () => {
            let s = panel(16, 14, 336, 240, "raw area in m2", "r") + panel(368, 14, 336, 240, "standardised area", "g");
            const ellipse = (cx, cy, rx, ry, rot, k) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="#8ea0b5" stroke-width="1.3"/>`;
            [[140, 40], [100, 25], [55, 12]].forEach(([rx, ry]) => { s += ellipse(184, 134, rx, ry, 22); });
            const zig = [[70, 62], [100, 122], [112, 90], [126, 126], [135, 108], [144, 126]];
            for (let i = 1; i < zig.length; i++) s += seg(zig[i - 1][0], zig[i - 1][1], zig[i][0], zig[i][1], "r", "", 2);
            s += `<circle cx="70" cy="62" r="5" fill="#f7768e"/><circle cx="184" cy="134" r="5" fill="#73c991"/>`;
            s += note(70, 54, "start", "r") + note(192, 137, "goal", "g");
            s += mid(184, 214, "zigzag, then crawl", "w") + mid(184, 236, "curvature ratio about 41,500 : 1", "r");
            [80, 55, 30].forEach((r) => { s += ellipse(536, 128, r, r, 0); });
            s += arr(452, 72, 522, 118, "g");
            s += `<circle cx="452" cy="72" r="5" fill="#e0af68"/><circle cx="536" cy="128" r="5" fill="#73c991"/>`;
            s += note(442, 64, "start", "a") + note(546, 131, "goal", "g");
            s += mid(536, 226, "one direction: straight down", "w") + mid(536, 244, "curvature ratio 1 : 1", "g");
            return s;
        }, "Shapes are a sketch: one learning rate must suit both directions", "a"),
        "ml05-batches": diagram("One Epoch Can Mean 1, 5 or 150 Updates", 290, () => {
            let s = note(20, 26, "150 training flats = 1 epoch", "w", "start", 11.4);
            const x0 = 150, W = 410;
            const row = (y, name, sub, k) => { s += note(20, y + 14, name, k, "start", 11.2) + note(20, y + 30, sub, "", "start", 9.8); };
            row(48, "full batch", "size 150", "b");
            s += card(x0, 48, W, 34, "all 150 rows", "b");
            row(108, "mini-batch", "size 32", "a");
            [32, 32, 32, 32, 22].reduce((left, n, i) => {
                const w = (W * n) / 150;
                s += card(left, 108, w - 4, 34, String(n), "a");
                return left + w;
            }, x0);
            row(168, "SGD", "size 1", "p");
            for (let i = 0; i < 50; i++) s += box(x0 + i * 8.2, 168, 5.4, 34, "p", 1, 1);
            s += mid(x0 + W / 2, 220, "150 slices of one row (50 drawn)", "", 9.8);
            s += pill(578, 50, 124, 30, "1 update", "b") + pill(578, 110, 124, 30, "5 updates", "a") + pill(578, 170, 124, 30, "150 updates", "p");
            return s;
        }, "Smaller batches: more updates per epoch, but each one is noisier", "a"),

        /* ---- 6. Logistic Regression & Classification */
        "ml06-sigmoid": diagram("The Sigmoid Turns a Score into a Probability", 300, () => {
            const c = plot(70, 34, 400, 172, { xr: [-6, 6], yr: [0, 1], xl: "score z = 0.652 − 0.218 × distance", yl: "probability", xt: [-6, -3, 0, 3, 6], yt: [0, 0.5, 1] });
            let s = c.frame + c.hline(0.5) + c.vline(0) + c.fn((z) => 1 / (1 + Math.exp(-z)), "p");
            s += c.dot(0.434, 0.607, "g", "", 6) + c.dot(-0.22, 0.445, "b", "", 6) + c.dot(-1.31, 0.212, "r", "", 6);
            s += c.label(0.8, 0.6, "1 km", "g") + c.label(-0.5, 0.45, "4 km", "b", "end") + c.label(-1.6, 0.21, "9 km", "r", "end");
            s += card2(510, 30, 186, 46, "1 km: z +0.43", "p 0.61 → yes", "g") + card2(510, 94, 186, 46, "4 km: z −0.22", "p 0.45 → no", "b") + card2(510, 158, 186, 46, "9 km: z −1.31", "p 0.21 → no", "r");
            return s;
        }, "Any score goes in, a value between 0 and 1 comes out; score 0 is 50%", "p"),
        "ml06-boundary": diagram("The Boundary Is a Straight Line Through Price and Distance", 340, () => {
            const c = plot(70, 34, 450, 206, { xr: [0, 12], yr: [9, 33], xl: "distance to the centre in km", yl: "rent in EUR per m2", xt: [0, 3, 6, 9, 12], yt: [10, 18, 25, 32] });
            const D = [[4.8, 12, 0], [7.4, 11.5, 1], [6.4, 12.2, 1], [5.3, 13.7, 1], [4.8, 16.2, 0], [10.7, 13, 0], [4.2, 25.3, 0], [11.2, 21.5, 0], [11, 11, 0], [5.3, 17.2, 1], [0.7, 15.6, 1], [2.3, 12.6, 1], [7.5, 12.3, 1], [0.6, 13.1, 1], [5.7, 11.7, 1], [8.4, 12.1, 0], [11.5, 13.1, 0], [7.9, 11.9, 0], [11.2, 13.2, 0], [6.5, 15.9, 0], [5.5, 14.6, 0], [7.8, 13.4, 0], [3.4, 31.9, 0], [1.8, 14.7, 0], [4.7, 14, 0], [10.1, 12.2, 0], [4.6, 15.1, 1], [9.5, 12.6, 0], [2.7, 13.9, 1], [8, 12.2, 0], [9, 11.6, 0], [9, 11.3, 1], [7.2, 12.7, 1], [2.8, 15.7, 0], [2.9, 19.3, 0], [4.5, 12.2, 1], [1, 28, 0], [11.1, 10.8, 0], [7.6, 11.6, 1], [6.1, 14.7, 0], [6.4, 15, 0], [6, 13.5, 0], [7.6, 12, 0], [11.4, 10.7, 0], [9, 12.3, 0], [3.5, 14.8, 1], [5.3, 12.6, 1], [8.8, 16.2, 0], [9.1, 11.8, 0], [0.7, 13.3, 1]];
            let s = c.frame + c.line(0, 18.45, 8.38, 9, "a", "", 2.4);
            D.forEach(([x, y, t]) => { s += t ? c.dot(x, y, "g", "", 4) : c.ring(x, y, "r", "", 3.5); });
            s += c.label(0.4, 22, "above: z < 0 → predicted no", "r") + c.label(0.2, 10, "below: z > 0 → yes", "g");
            s += card2(540, 46, 156, 46, "boundary: z = 0", "18.45 − 1.128 × km", "a") + card2(540, 108, 156, 46, "● rented fast", "filled dot", "g") + card2(540, 170, 156, 46, "○ not fast", "hollow ring", "r");
            return s;
        }, "Cheap and central lands below the line; the mixed dots are the errors", "a"),
        "ml06-threshold": diagram("Moving the Threshold Trades Missed Flats for False Alarms", 300, () => {
            const P = [[0.403, 0], [0.428, 1], [0.368, 1], [0.306, 1], [0.322, 0], [0.104, 0], [0.215, 0], [0.077, 0], [0.249, 0], [0.409, 1], [0.533, 1], [0.735, 1], [0.559, 1], [0.608, 1], [0.489, 1], [0.115, 0], [0.136, 0], [0.245, 0], [0.126, 0], [0.218, 0], [0.48, 0], [0.137, 0], [0.149, 0], [0.511, 0], [0.142, 0], [0.165, 0], [0.456, 1], [0.17, 0], [0.34, 1], [0.336, 0], [0.155, 0], [0.312, 1], [0.199, 1], [0.447, 0], [0.397, 0], [0.68, 1], [0.382, 0], [0.147, 0], [0.592, 1], [0.302, 0], [0.241, 0], [0.488, 0], [0.232, 0], [0.142, 0], [0.11, 0], [0.577, 1], [0.601, 1], [0.188, 0], [0.349, 0], [0.714, 1]];
            const X = (p) => 96 + p * 500;
            let s = mid(346, 20, "predicted probability of 50 test flats   (● rented fast, ○ not)");
            [[0.3, "found 17 of 18", "11 false alarms", 34], [0.5, "found 9 of 18", "1 false alarm", 100], [0.7, "found 2 of 18", "0 false alarms", 166]].forEach(([t, a, b, y]) => {
                s += box(X(t), y, X(0.8) - X(t), 50, "a", 3, 1) + note(20, y + 29, `cut ${t}`, "a", "start", 11);
                s += seg(X(0), y + 50, X(0.8), y + 50, "s");
                P.forEach(([p, f], i) => {
                    const cy = y + 9 + (i % 5) * 8;
                    s += f ? `<circle cx="${X(p).toFixed(1)}" cy="${cy}" r="3.4" fill="#73c991"/>` : `<circle cx="${X(p).toFixed(1)}" cy="${cy}" r="3" fill="none" stroke="#f7768e" stroke-width="1.4"/>`;
                });
                s += note(560, y + 20, a, "g", "start", 11) + note(560, y + 38, b, "r", "start", 11);
            });
            [0, 0.2, 0.4, 0.6, 0.8].forEach((t) => { s += mid(X(t), 232, t, "", 9.4); });
            return s;
        }, "Same model, same probabilities: only the cut moves. Shaded = flagged", "a"),
        "ml06-log-loss": diagram("Confident Wrong Answers Cost the Most", 300, () => {
            const c = plot(70, 34, 420, 172, { xr: [0, 1], yr: [0, 5], xl: "probability given to the true answer", yl: "loss", xt: [0, 0.1, 0.5, 0.9, 1], yt: [0, 1, 2, 3, 4, 5] });
            let s = c.frame + c.fn((p) => -Math.log(p), "p", "", 200);
            s += c.dot(0.9, 0.105, "g", "", 6) + c.dot(0.5, 0.693, "b", "", 6) + c.dot(0.1, 2.303, "a", "", 6) + c.dot(0.01, 4.605, "r", "", 6);
            s += c.label(0.14, 2.4, "0.1 → 2.303", "a") + c.label(0.5, 1.15, "0.5 → 0.693", "b") + c.label(0.88, 0.6, "0.9 → 0.105", "g", "middle") + c.label(0.05, 4.55, "0.01 → 4.605", "r");
            s += card2(530, 44, 166, 46, "sure and right", "almost free", "g") + card2(530, 104, 166, 46, "no idea", "a small fee", "b") + card2(530, 164, 166, 46, "sure and wrong", "a large fine", "r");
            return s;
        }, "loss = −log(probability of the true class), averaged over all flats", "p"),

        /* ---- 7. k-Nearest Neighbours */
        "ml07-distance": diagram("The Nearest Flat Is the One with the Shortest Straight Line", 320, () => {
            const c = plot(62, 34, 340, 190, { xr: [45, 75], yr: [0, 8], xl: "area in m2", yl: "km to centre", xt: [50, 55, 60, 65, 70], yt: [0, 2, 4, 6, 8] });
            let s = c.frame;
            s += c.line(66, 7, 70, 3, "s", "4 4", 1.6) + c.line(66, 7, 50, 1, "s", "4 4", 1.6);
            s += c.line(62, 6, 66, 6, "p", "", 2) + c.line(66, 6, 66, 7, "p", "", 2) + c.line(62, 6, 66, 7, "g", "", 2.6);
            s += c.dot(62, 6, "g") + c.dot(70, 3, "b") + c.dot(50, 1, "b") + c.ring(66, 7, "a", "", 7);
            s += c.label(66, 7.55, "new flat (66, 7)", "a", "middle") + c.label(61.3, 5.9, "A", "g", "end") + c.label(70.7, 2.9, "B 5.66", "b") + c.label(50.8, 0.8, "C 17.09", "b");
            s += c.label(64, 5.35, "4 m2", "p", "middle") + c.label(67.2, 6.25, "1 km", "p");
            s += card2(470, 34, 224, 46, "differences to A", "4 m2 and 1 km", "p");
            s += arr(582, 84, 582, 98, "p") + card2(470, 102, 224, 46, "square and add", "4² + 1² = 17", "p");
            s += arr(582, 152, 582, 166, "g") + card2(470, 170, 224, 46, "square root: 4.12", "shortest of the three", "g");
            return s;
        }, "Euclidean distance: square the differences, add them, take the square root", "a"),
        "ml07-weights": diagram("Distance Weights Let the Closest Flat Speak Loudest", 300, () => {
            let s = card2(18, 100, 120, 56, "new flat", "73 m2", "a");
            const rows = [["70 m2 · 1150 EUR", "3 m2 away", "33%", "66%", 30], ["62 m2 · 900 EUR", "11 m2 away", "33%", "18%", 100], ["85 m2 · 1100 EUR", "12 m2 away", "33%", "16%", 170]];
            s += mid(429, 20, "uniform share", "b") + mid(532, 20, "1/distance share", "g");
            rows.forEach(([name, away, u, w, y], i) => {
                s += arr(142, 128, 196, y + 23, "s");
                s += card2(202, y, 162, 46, name, away, "b");
                s += pill(388, y + 8, 82, 30, u, "b") + pill(492, y + 8, 82, 30, w, i === 0 ? "g" : "s");
            });
            s += card(382, 222, 94, 30, "1050", "b") + card(486, 222, 94, 30, "1097", "g");
            s += note(596, 56, "← closest", "g") + note(596, 242, "← EUR", "g");
            return s;
        }, "uniform: equal votes. distance: weight 1/distance, so near rows count more", "g"),
        "ml07-choose-k": diagram("Small k Is Noisy, Large k Is Blurry", 320, () => {
            const c = plot(70, 34, 440, 190, { xr: [0.6, 5.4], yr: [0, 400], yl: "RMSE in EUR", yt: [0, 100, 200, 300, 400] });
            const ks = [1, 5, 15, 51, 112], fit = [0, 89, 101, 176, 333], val = [153, 103, 124, 211, 380];
            let s = c.frame;
            ks.forEach((k, i) => { s += mid(c.X(i + 1), 240, `k=${k}`, "", 10); });
            s += c.path(fit.map((v, i) => [i + 1, v]), "b", "5 4") + c.path(val.map((v, i) => [i + 1, v]), "a", "", 2.4);
            fit.forEach((v, i) => { s += c.dot(i + 1, v, "b", "", 4) + mid(c.X(i + 1) + (i ? 0 : 13), c.Y(v) + (i ? 17 : -5), v, "b"); });
            val.forEach((v, i) => { s += c.dot(i + 1, v, i === 1 ? "g" : "a", "", i === 1 ? 6 : 4) + mid(c.X(i + 1) - (i > 2 ? 12 : 0), c.Y(v) - 10, v, i === 1 ? "g" : "a"); });
            s += card2(540, 34, 156, 46, "validation rows", "solid line", "a") + card2(540, 90, 156, 46, "fitting rows", "dashed line", "b");
            s += card2(540, 160, 156, 46, "best: k = 5", "lowest on new rows", "g");
            return s;
        }, "Choose k by the error on rows the model has not stored", "a"),
        "ml07-scaling": diagram("In Metres, a 45 m2 Flat Looks Like the Twin of a 100 m2 Flat", 310, () => {
            let s = card(250, 12, 220, 32, "new flat: 100 m2, 5 km", "a");
            s += panel(20, 58, 330, 194, "metres, not scaled", "r") + panel(370, 58, 330, 194, "both features scaled", "g");
            const left = [["45 m2 · 780 EUR", "r", "← too small"], ["100 m2 · 1500 EUR", "b", ""], ["62 m2 · 900 EUR", "r", "← too small"]];
            const right = [["100 m2 · 1500 EUR", "b"], ["70 m2 · 1150 EUR", "b"], ["85 m2 · 1100 EUR", "b"]];
            left.forEach(([t, k, why], i) => { s += card(34, 98 + i * 36, 196, 28, t, k, 11) + note(240, 116 + i * 36, why, "r"); });
            right.forEach(([t, k], i) => { s += card(437, 98 + i * 36, 196, 28, t, k, 11); });
            s += mid(185, 228, "mean 1060 EUR", "r", 12) + mid(535, 228, "mean 1250 EUR", "g", 12);
            return s;
        }, "Scale before measuring distance, or the unit picks your neighbours", "g"),
        "ml07-curse": diagram("With Many Features, a Neighbourhood Is Not Local Any More", 310, () => {
            const c = plot(70, 34, 430, 180, { xr: [0.4, 5.6], yr: [0, 110], yl: "% of each feature's range", yt: [0, 25, 50, 75, 100] });
            let s = c.frame;
            [[1, 10], [2, 32], [3, 46], [10, 79], [100, 98]].forEach(([d, v], i) => {
                s += c.bar(i + 1, v, 0.56, i === 0 ? "g" : i > 2 ? "r" : "b", `${v}%`) + mid(c.X(i + 1), 230, d, "", 10);
            });
            s += mid(285, 247, "number of features", "");
            s += card2(528, 40, 168, 50, "goal", "hold 10% of the rows", "p");
            s += card2(528, 104, 168, 50, "1 feature", "a narrow slice", "g");
            s += card2(528, 168, 168, 50, "100 features", "almost everything", "r");
            return s;
        }, "Range needed per feature is 0.1^(1/d): near neighbours disappear", "r"),

        /* ---- 8. Decision Trees */
        "ml08-gini-split": diagram("One Question Cuts the Gini Impurity from 0.50 to 0.20", 300, () => {
            let s = "";
            s += card2(260, 16, 200, 48, "distance_km <= 3.5 ?", "8 flats: 4 yes, 4 no · 0.50", "p");
            s += arr(300, 68, 188, 118, "g") + arr(420, 68, 532, 118, "a");
            s += note(232, 90, "yes", "g", "end") + note(488, 90, "no", "a", "start");
            s += card2(70, 122, 230, 48, "3 yes, 0 no", "pure · Gini 0.00", "g");
            s += card2(420, 122, 230, 48, "1 yes, 4 no", "nearly pure · Gini 0.32", "a");
            [1, 1, 1].forEach((_, i) => { s += card(146 + i * 28, 178, 22, 22, "Y", "g", 10); });
            [1, 0, 0, 0, 0].forEach((v, i) => { s += card(468 + i * 28, 178, 22, 22, v ? "Y" : "N", v ? "g" : "r", 10); });
            s += mid(360, 224, "after the split: 3/8 × 0.00 + 5/8 × 0.32 = 0.20", "w", 11.4);
            return s;
        }, "Pick the question with the lowest size-weighted impurity of the two children", "a"),
        "ml08-staircase": diagram("A Regression Tree Draws a Staircase, Not a Line", 320, () => {
            const c = plot(70, 28, 420, 200, { xr: [20, 210], yr: [400, 2400], xl: "area in m2", yl: "rent in EUR", xt: [25, 60, 100, 140, 200], yt: [600, 1200, 1800, 2400] });
            let s = c.frame + c.vline(138, "s") + c.label(141, 500, "largest seen: 138");
            s += c.line(25, 563, 200, 2242, "p", "6 4");
            s += c.line(25, 707.5, 56.5, 707.5, "g") + c.line(56.5, 1020, 91.5, 1020, "g") + c.line(91.5, 1299, 116.5, 1299, "g") + c.line(116.5, 1557, 200, 1557, "g");
            s += c.dot(200, 1557, "g") + c.dot(200, 2242, "p");
            s += card2(540, 46, 150, 46, "line: 2242", "keeps rising", "p") + card2(540, 134, 150, 46, "tree: 1557", "stays flat", "g");
            return s;
        }, "A leaf predicts a mean, so a tree cannot go beyond the values it has seen", "g"),
        "ml08-depth-curve": diagram("Deeper Trees Win on Training Data, Lose on New Flats", 320, () => {
            const c = plot(70, 30, 440, 196, { xr: [0.5, 6.5], yr: [0.5, 1.05], xl: "max_depth", yl: "accuracy", yt: [0.6, 0.7, 0.8, 0.9, 1.0] });
            const names = ["1", "2", "4", "8", "12", "none"];
            const train = [0.665, 0.674, 0.73, 0.824, 0.923, 1.0];
            const val = [0.633, 0.67, 0.654, 0.606, 0.569, 0.569];
            let s = c.frame;
            names.forEach((n, i) => { s += c.label(i + 1, 0.468, n, "", "middle"); });
            s += c.path(train.map((v, i) => [i + 1, v]), "b") + c.path(val.map((v, i) => [i + 1, v]), "a");
            train.forEach((v, i) => { s += c.dot(i + 1, v, "b"); });
            val.forEach((v, i) => { s += c.dot(i + 1, v, i === 1 ? "g" : "a", "", i === 1 ? 7 : 5); });
            s += card2(546, 36, 144, 46, "training", "rises to 1.00", "b") + card2(546, 100, 144, 46, "validation", "falls to 0.57", "a");
            s += card2(546, 164, 144, 46, "chosen: depth 2", "validation 0.67", "g");
            return s;
        }, "Choose the depth where the validation score peaks, not the training score", "a"),
        "ml08-unstable": diagram("Ten Fewer Flats Give Different Rules", 290, () => {
            let s = "";
            const tree = (x, title, k, left, right) => {
                let t = panel(x, 14, 336, 190, title, k);
                t += card(x + 88, 54, 160, 32, "distance <= 2.05", "p", 10.8);
                t += arr(x + 128, 90, x + 92, 128, "s") + arr(x + 208, 90, x + 244, 128, "s");
                t += note(x + 100, 108, "yes", "", "end") + note(x + 236, 108, "no", "", "start");
                t += card(x + 14, 132, 148, 32, left, k, 10.8) + card(x + 174, 132, 148, 32, right, k, 10.8);
                return t;
            };
            s += tree(16, "all 150 training flats", "b", "area <= 82", "area <= 97.5");
            s += tree(368, "140 of them", "a", "age <= 44.5", "area <= 39");
            s += mid(184, 186, "test accuracy 0.62", "b") + mid(536, 186, "test accuracy 0.66", "a");
            s += mid(360, 226, "14 of 50 test predictions differ", "r", 11.6);
            return s;
        }, "Greedy splits are fragile: change a few rows and the questions change", "r"),

        /* ---- 9. Random Forests & the Idea of Ensembles */
        "ml09-bagging": diagram("Three Samples, Three Trees, One Average", 320, () => {
            let s = card2(20, 104, 130, 56, "8 flats", "SMALL", "b");
            const rows = [["sample A", "0 1 3 4 6 6 7 7", "1410"], ["sample B", "1 2 2 2 3 3 6 6", "905"], ["sample C", "0 0 4 4 5 6 6 6", "1317"]];
            rows.forEach(([name, list, ans], i) => {
                const y = 30 + i * 80;
                s += arr(154, 132, 196, y + 25, "b");
                s += card2(200, y, 170, 50, name, list, "a");
                s += arr(374, y + 25, 400, y + 25, "a");
                s += card2(404, y, 120, 50, "one-split tree", `70 m2 → ${ans}`, "p");
                s += arr(528, y + 25, 578, 132, "p");
            });
            s += card2(582, 104, 118, 56, "average", "1211 EUR", "g");
            s += note(20, 30, "draw with replacement", "a") + note(20, 46, "(flat numbers 0-7)", "");
            return s;
        }, "Bagging: a fresh random sample per model, then average the answers", "a"),
        "ml09-feature-subset": diagram("Each Split Chooses From Its Own Short List", 300, () => {
            const names = ["area", "rooms", "distance", "age", "balcony"];
            const panelFor = (x, title, drawn, best) => {
                let s = panel(x, 18, 330, 222, title, "b");
                names.forEach((n, i) => {
                    const on = drawn.includes(n);
                    s += card(x + 20, 56 + i * 34, 104, 28, n, on ? "a" : "s", 11);
                });
                s += arr(x + 130, 138, x + 172, 138, "a");
                s += card2(x + 176, 112, 140, 52, `split on ${best}`, `best of the 2`, "g");
                s += mid(x + 246, 188, `drawn: ${drawn.join(" + ")}`, "a") + mid(x + 246, 204, "grey = not allowed here", "");
                return s;
            };
            return panelFor(20, "Tree 1, first split", ["area", "age"], "area") + panelFor(370, "Tree 2, first split", ["distance", "balcony"], "distance");
        }, "max_features: trees ask different questions, so their mistakes differ", "a"),
        "ml09-variance": diagram("Shared Mistakes Set a Floor No Number of Trees Can Pass", 320, () => {
            const c = plot(70, 34, 430, 204, { xr: [1, 50], yr: [0, 110], xl: "number of trees", yl: "spread of the average, EUR", xt: [1, 10, 20, 30, 40, 50], yt: [0, 25, 50, 71, 100] });
            let s = c.frame + c.hline(70.7, "r") + c.fn((n) => 100 * Math.sqrt(0.5 + 0.5 / n), "a", "", 196) + c.fn((n) => 100 / Math.sqrt(n), "g", "", 196);
            s += c.dot(10, 74.2, "a") + c.dot(10, 31.6, "g") + c.label(11, 82, "74", "a") + c.label(11, 37, "32", "g");
            s += card2(528, 56, 172, 52, "correlation 0.5", "stuck near 71", "a") + card2(528, 148, 172, 52, "unrelated errors", "keeps falling", "g");
            s += note(528, 130, "dashed: the floor", "r");
            return s;
        }, "Spread = σ × √(ρ + (1 − ρ)/n): more trees cannot remove ρ", "a"),
        "ml09-importance": diagram("A Random Column Beats Real Features in the Built-in Ranking", 300, () => {
            const items = [["distance_km", 0.339, "b"], ["random_id", 0.208, "r"], ["area_m2", 0.181, "b"], ["age_years", 0.172, "b"], ["rooms", 0.071, "b"], ["has_balcony", 0.029, "b"]];
            let s = "";
            items.forEach(([name, v, k], i) => {
                const y = 20 + i * 36;
                s += note(130, y + 18, name, k === "r" ? "r" : "w", "end", 11);
                s += box(142, y + 4, Math.round(v * 1100), 22, k, 4);
                s += note(150 + Math.round(v * 1100), y + 19, v.toFixed(3), k, "start", 10.4);
            });
            s += card2(540, 56, 160, 54, "← pure noise", "ranked second", "r") + card2(540, 130, 160, 54, "test shuffling", "random_id: 0.019", "g");
            return s;
        }, "Impurity importance uses training data and favours many-valued columns", "r"),
        "ml09-boosting": diagram("A Forest Averages Side by Side, Boosting Corrects in a Chain", 320, () => {
            let s = panel(20, 14, 330, 252, "Forest: independent", "b");
            s += card(135, 56, 100, 32, "flats", "b");
            [40, 140, 240].forEach((x, i) => {
                s += arr(185, 92, x + 45, 128, "b") + card(x, 132, 90, 36, `tree ${i + 1}`, "p") + arr(x + 45, 172, 185, 206, "p");
            });
            s += card2(115, 210, 140, 44, "average", "RMSE 101", "g");
            s += panel(370, 14, 330, 252, "Boosting: one after another", "a");
            [["tree 1", "first guess"], ["tree 2", "fixes errors of 1"], ["tree 3", "fixes what is left"]].forEach(([t, sub], i) => {
                const y = 52 + i * 54;
                s += card2(386, y, 160, 42, t, sub, "a");
                if (i < 2) s += arr(466, y + 45, 466, y + 52, "a");
                s += arr(550, y + 21, 578, 127, "a");
            });
            s += card2(582, 100, 106, 54, "add up", "all trees", "g");
            s += mid(535, 232, "test RMSE: 314 after 1 tree", "") + mid(535, 250, "95 after 30 trees", "g");
            return s;
        }, "Forest: average strong trees. Boosting: add up small corrections", "a"),

        /* ---- 10. Overfitting, Underfitting & the Bias–Variance Trade-off */
        "ml10-depth-curve": diagram("Deeper Trees Keep Improving on Training Flats Only", 330, () => {
            const c = plot(60, 30, 440, 210, { xr: [0.5, 10.5], yr: [0, 220], xl: "max_depth of the tree", yl: "RMSE in EUR", xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], yt: [0, 60, 100, 150, 200] });
            const train = [199.1, 135.8, 107.6, 80.7, 63.3, 40.9, 26.2, 14.2, 4.3, 1.9];
            const test = [199.4, 124.9, 126.0, 106.9, 106.9, 126.8, 132.2, 134.4, 147.5, 133.4];
            let s = c.frame + c.hline(60, "s") + c.label(1, 47, "noise floor 60", "", "start");
            s += c.path(train.map((v, i) => [i + 1, v]), "b") + c.path(test.map((v, i) => [i + 1, v]), "a");
            train.forEach((v, i) => { s += c.dot(i + 1, v, "b", "", 4) + c.dot(i + 1, test[i], "a", "", 4); });
            s += c.ring(4, 106.9, "g", "", 8) + c.label(8, 152, "test", "a") + c.label(8.3, 26, "train", "b");
            s += card2(528, 36, 172, 52, "depth 1: underfit", "train 199, test 199", "r");
            s += card2(528, 110, 172, 52, "depth 4: balance", "train 81, test 107", "g");
            s += card2(528, 184, 172, 52, "depth 10: overfit", "train 2, test 133", "r");
            return s;
        }, "The training error cannot tell you when to stop; held-out error can", "a"),
        "ml10-knn-k": diagram("In kNN a Smaller k Means a More Complex Model", 320, () => {
            const ks = [150, 50, 15, 3, 1];
            const train = [345.4, 181.1, 133.4, 93.8, 0];
            const test = [343.8, 183.9, 148.9, 127.9, 172.8];
            const c = plot(64, 34, 600, 180, { xr: [0.5, 5.5], yr: [0, 380], yl: "RMSE in EUR", yt: [0, 100, 200, 300] });
            let s = c.frame + c.path(train.map((v, i) => [i + 1, v]), "b") + c.path(test.map((v, i) => [i + 1, v]), "a");
            ks.forEach((k, i) => {
                s += c.dot(i + 1, train[i], "b", "", 4) + c.dot(i + 1, test[i], "a", "", 4) + mid(c.X(i + 1), 230, `k = ${k}`, "w", 10.6);
            });
            s += c.ring(4, 127.9, "g", "", 8);
            s += note(c.X(1) + 10, c.Y(345) - 6, "underfit: one answer for all", "r");
            s += note(c.X(5) - 4, c.Y(172.8) - 14, "test 173", "a", "end") + note(c.X(5) + 10, c.Y(0) - 4, "train 0", "b");
            s += note(c.X(4), c.Y(127.9) - 16, "lowest test 128", "g", "middle");
            s += note(c.X(4), 56, "blue: train   amber: test", "w", "middle");
            s += mid(364, 252, "simple  →  complex", "", 10.6);
            return s;
        }, "Lowest test error sits in the middle: k = 3 beats both k = 1 and k = 150", "a"),
        "ml10-bias-variance": diagram("Depth Trades Bias for Variance, and Noise Stays", 330, () => {
            const data = [["depth 1", 29228, 9905, "total 42367"], ["depth 4", 2999, 6686, "total 13331"], ["no limit", 1428, 8545, "total 13619"]];
            const k = 196 / 43000, base = 248;
            let s = seg(40, base, 520, base, "s");
            data.forEach(([name, b, v, total], i) => {
                const x = 70 + i * 150, hn = 3500 * k, hv = v * k, hb = b * k;
                s += box(x, base - hn, 70, hn, "s", 2) + box(x, base - hn - hv, 70, hv, "p", 2) + box(x, base - hn - hv - hb, 70, hb, "r", 2);
                s += mid(x + 35, base - hn - hv - hb - 8, total, "w", 10.6) + mid(x + 35, base + 16, name, "w", 11);
                s += note(x + 76, base - hn - hv - hb / 2 + 4, b, "r");
                s += note(x + 76, base - hn - hv / 2 + 1, v, "p");
                s += note(x + 76, base - hn / 2 + 6, "3500", "");
            });
            s += card2(550, 56, 150, 46, "bias²", "average is off", "r");
            s += card2(550, 116, 150, 46, "variance", "predictions jump", "p");
            s += card2(550, 176, 150, 46, "noise", "stays for every model", "s");
            return s;
        }, "Of these three, depth 4 wins: little bias left and the lowest variance", "g"),
        "ml10-more-data": diagram("More Data Helps the Tree, but the Right Shape Helps More", 320, () => {
            const ns = [25, 50, 100, 200, 400, 800, 1600, 3200];
            const tree = [165, 139, 124, 113, 107, 102, 98, 96];
            const line = [71, 67, 65, 64, 63, 63, 63, 63];
            const c = plot(64, 34, 470, 190, { xr: [-0.3, 7.3], yr: [40, 180], yl: "test RMSE in EUR", yt: [60, 100, 140, 180] });
            let s = c.frame + c.hline(60, "s") + c.label(0, 48, "noise floor 60", "", "start");
            s += c.path(tree.map((v, i) => [i, v]), "a") + c.path(line.map((v, i) => [i, v]), "g");
            ns.forEach((n, i) => { s += c.dot(i, tree[i], "a", "", 4) + c.dot(i, line[i], "g", "", 4) + mid(c.X(i), 240, n, "", 9.8); });
            s += mid(c.X(3.5), 258, "training flats (each step doubles)", "", 9.8);
            s += note(c.X(1) + 8, c.Y(139) - 8, "unlimited tree", "a") + note(c.X(2), c.Y(65) - 10, "linear regression", "g");
            s += card2(552, 54, 148, 52, "tree: 165 → 96", "high variance", "a");
            s += card2(552, 130, 148, 52, "line: 71 → 63", "right shape", "g");
            return s;
        }, "Buy data to cure variance; change the model or columns to cure bias", "a"),

        /* ---- 11. Evaluating Regression: MAE, RMSE & R² */
        "ml11-residuals": diagram("Each Residual Is a Vertical Gap to the Line", 320, () => {
            const c = plot(70, 26, 420, 190, { xr: [20, 130], yr: [600, 1600], xl: "area in m2", yl: "rent in EUR", xt: [30, 50, 70, 100, 120], yt: [700, 1000, 1300, 1600] });
            const pts = [[30, 700], [45, 780], [50, 950], [62, 900], [70, 1150], [85, 1100], [100, 1500], [120, 1450]];
            const f = (a) => 419 + 9.21 * a;
            let s = c.frame + c.fn(f, "a");
            pts.forEach(([a, r]) => { s += c.line(a, r, a, f(a), a === 70 ? "g" : "r", "", 2) + c.dot(a, r, a === 70 ? "g" : "b"); });
            s += card2(526, 46, 168, 44, "real 1150", "flat of 70 m2", "b") + card2(526, 106, 168, 44, "predicted 1064", "on the line", "a");
            s += card2(526, 166, 168, 44, "residual +86", "guess too low", "g") + arr(610, 90, 610, 104, "s") + arr(610, 150, 610, 164, "s");
            return s;
        }, "residual = real − predicted: above the line is +, below the line is −", "a"),
        "ml11-big-miss": diagram("One Big Miss Moves RMSE Much More Than MAE", 310, () => {
            const data = [[40, 40, 40], [320, 75, 119.2], [640, 115, 229.3]];
            let s = "";
            data.forEach(([last, mae, rmse], i) => {
                const x = 30 + i * 228;
                const c = plot(x + 34, 62, 160, 150, { xr: [0, 3], yr: [0, 250] });
                s += note(x + 114, 22, "last miss " + last + " EUR", i ? "r" : "b", "middle", 11.4) + mid(x + 114, 40, "other seven: 40", "", 9.8);
                s += c.frame + c.bar(0.6, mae, 0.6, "b", String(mae)) + c.bar(1.5, rmse, 0.6, "r", String(rmse)) + c.bar(2.4, 40, 0.6, "g", "40");
                s += mid(c.X(0.6), 228, "MAE", "b") + mid(c.X(1.5), 228, "RMSE", "r") + mid(c.X(2.4), 228, "median", "g");
            });
            return s;
        }, "MAE grows steadily, RMSE grows fast, the median does not notice", "r"),
        "ml11-r2-baseline": diagram("R² Compares Two Piles of Squared Error", 300, () => {
            let s = note(30, 34, "mean guess (1066.25 for every flat)", "s") + box(30, 44, 520, 34, "s") + txt(290, 65, "600787.5", "#f3f8fc", 11.5);
            s += note(30, 110, "model: 419.0 + 9.21 × area", "a") + box(30, 120, 56, 34, "a") + txt(58, 141, "64710", "#f3f8fc", 10.4);
            s += box(86, 120, 464, 34, "g", 7, 1.2) + txt(318, 141, "error removed by the model: 536077.5", "#73c991", 10.4);
            s += card2(568, 82, 128, 56, "R² = 0.892", "share removed", "g");
            s += card(30, 180, 214, 40, "1 − 64710 / 600787.5", "p") + arr(248, 200, 270, 200, "p") + card(274, 180, 130, 40, "= 0.892", "g");
            s += note(430, 196, "a pile longer than the top bar", "r") + note(430, 214, "would give R² below 0", "r");
            return s;
        }, "R² = 1 − model's squared error / mean guess's squared error", "g"),
        "ml11-residual-shapes": diagram("Look at the Shape of the Residuals", 320, () => {
            const cloud = [[1352,-82],[1142,108],[1167,-47],[652,-22],[806,-76],[1241,19],[795,15],[1215,-25],[536,-56],[1373,-163],[1080,-10],[1699,-49],[1169,-129],[1080,-110],[749,-89],[1585,45],[1588,-118],[1363,-103],[1183,117],[1619,21],[1527,63],[1672,-2],[1081,-81],[1083,17],[734,-24],[1225,95],[1480,-40],[630,60],[780,80],[968,-28],[979,-59],[1374,-24],[716,-36],[1511,-71],[704,-44],[1625,15],[1118,-18],[1086,64],[1245,5],[1546,-36],[755,-135],[858,-48],[1468,2],[611,99],[1588,112],[1437,33],[1155,-5],[1694,-84],[1556,-86],[1127,-37]];
            const byDist = [[7.7,-118],[4.7,73],[3.9,10],[11.5,-154],[4.8,-35],[9.6,-138],[6.1,7],[1.4,109],[6.4,-150],[5.1,-169],[4.6,66],[2.9,118],[2,-51],[11.4,-226],[2.3,68],[2.1,165],[2.5,5],[4.5,-51],[3.3,123],[9.5,12],[1.8,231],[5.7,13],[9.1,-139],[8.1,-68],[9.6,-122],[5.6,85],[9,-102],[6,21],[10,47],[5.2,3],[8.2,-161],[0.8,96],[4.8,-46],[3.4,-54],[11.7,-181],[0.6,118],[1.6,48],[9.6,21],[5.3,25],[6.4,-99],[3.5,-106],[7.5,-98],[6.4,-4],[4.5,108],[2.4,264],[1.5,159],[5.3,21],[7.6,-47],[4.5,-62],[11.1,-106]];
            const o = { yr: [-280, 280], yt: [-200, 0, 200] };
            const a = plot(52, 66, 170, 160, { ...o, xr: [400, 1800], xl: "predicted EUR", xt: [600, 1600] });
            const b = plot(290, 66, 170, 160, { ...o, xr: [0, 12], xl: "distance in km", xt: [2, 10] });
            const c = plot(528, 66, 170, 160, { ...o, xr: [0, 10], xl: "predicted (sketch)" });
            let s = mid(137, 24, "even cloud: fine", "g", 11.4) + mid(137, 41, "all five features", "", 9.6);
            s += mid(375, 24, "trend: add the column", "a", 11.4) + mid(375, 41, "area-only model", "", 9.6);
            s += mid(613, 24, "funnel: misses grow", "r", 11.4) + mid(613, 41, "with the price", "", 9.6);
            s += a.frame + b.frame + c.frame + a.hline(0) + b.hline(0) + c.hline(0);
            cloud.forEach(([x, y]) => { s += a.dot(x, y, "g", "", 2.8); });
            byDist.forEach(([x, y]) => { s += b.dot(x, y, "a", "", 2.8); });
            [-1, 1, -0.6, 0.7, -0.9, 0.3, 1, -1, 0.5, -0.4, 0.9, -0.8, 0.2, -1, 1, -0.2, 0.7, -0.6].forEach((k, i) => {
                const x = 0.5 + i * 0.52;
                s += c.dot(x, k * (15 + x * 24), "r", "", 2.8);
            });
            s += c.line(0, 25, 10, 265, "r", "4 4", 1.4) + c.line(0, -25, 10, -265, "r", "4 4", 1.4);
            return s;
        }, "Vertical axis: residual in EUR. You want no shape at all around zero", "b"),

        /* ---- 12. Evaluating Classification: Confusion Matrix, Precision, Recall & F1 */
        "ml12-accuracy-trap": diagram("A Filter That Catches Nothing Still Scores 99%", 260, () => {
            let s = card2(20, 70, 170, 70, "1000 listings", "990 genuine · 10 scams", "b");
            s += arr(194, 105, 256, 105, "s");
            s += card2(260, 70, 180, 70, "the filter", "always says genuine", "p");
            s += arr(444, 80, 506, 50, "g") + arr(444, 130, 506, 160, "r");
            s += card2(510, 20, 190, 60, "990 right", "accuracy 99% ← looks great", "g");
            s += card2(510, 130, 190, 60, "10 scams missed", "recall 0% ← the truth", "r");
            return s;
        }, "Compare with a do-nothing baseline before you trust accuracy", "r"),
        "ml12-matrix": diagram("The 50 Test Flats Fall into Four Boxes", 300, () => {
            let s = mid(235, 24, "model says slow", "s") + mid(385, 24, "model says fast", "a");
            s += note(150, 71, "truly slow (32)", "", "end") + note(150, 141, "truly fast (18)", "a", "end");
            s += card2(162, 36, 144, 62, "TN 32", "slow, said slow", "g") + card2(314, 36, 144, 62, "FP 0", "false alarm", "s");
            s += card2(162, 106, 144, 62, "FN 9", "missed", "r") + card2(314, 106, 144, 62, "TP 9", "fast, said fast", "g");
            s += arr(462, 137, 502, 137, "a") + card2(506, 106, 196, 62, "recall 9 / 18 = 0.50", "along the truly fast row", "a");
            s += arr(386, 172, 386, 190, "p") + card2(296, 194, 180, 52, "precision 9 / 9 = 1.00", "down the fast column", "p");
            return s;
        }, "Precision: of the alarms, how many are right. Recall: of the positives, how many found", "a"),
        "ml12-threshold": diagram("Lowering the Threshold Trades Precision for Recall", 320, () => {
            const c = plot(60, 30, 450, 200, { xr: [0.15, 0.75], yr: [0, 1.1], xl: "decision threshold", yl: "score", xt: [0.2, 0.3, 0.4, 0.5, 0.6, 0.7], yt: [0, 0.5, 1] });
            const pts = [[0.2, 0.51, 1], [0.3, 0.58, 0.83], [0.4, 0.72, 0.72], [0.5, 1, 0.5], [0.6, 1, 0.33], [0.7, 1, 0.11]];
            let s = c.frame + c.vline(0.5, "s") + c.path(pts.map(([t, p]) => [t, p]), "p") + c.path(pts.map(([t, , r]) => [t, r]), "a", "6 4");
            pts.forEach(([t, p, r]) => { s += c.dot(t, p, "p") + c.ring(t, r, "a", "", 4); });
            s += c.label(0.506, 0.64, "default 0.5");
            s += card2(540, 40, 160, 52, "precision (solid)", "0.51 → 1.00", "p");
            s += card2(540, 108, 160, 52, "recall (dashed)", "1.00 → 0.11", "a");
            s += card2(540, 176, 160, 52, "they meet at 0.4", "both 0.72", "s");
            return s;
        }, "Same model, same probabilities: only the cut-off moves", "p"),
        "ml12-roc": diagram("The ROC Curve Holds Every Threshold at Once", 340, () => {
            const c = plot(70, 30, 360, 220, { xr: [0, 1], yr: [0, 1.05], xl: "false positive rate", yl: "true positive rate (recall)", xt: [0, 0.5, 1], yt: [0, 0.5, 1] });
            const roc = [[0, 0], [0, 0.5], [0.094, 0.5], [0.094, 0.611], [0.125, 0.611], [0.125, 0.667], [0.156, 0.667], [0.156, 0.722], [0.219, 0.722], [0.219, 0.833], [0.344, 0.833], [0.344, 0.944], [0.469, 0.944], [0.469, 1], [1, 1]];
            let s = c.frame + c.line(0, 0, 1, 1, "s", "5 4", 1.4) + c.path(roc, "g", "", 2.4);
            s += c.dot(0, 0.5, "a") + c.label(0.02, 0.43, "threshold 0.5", "a");
            s += c.dot(0.344, 0.833, "p") + c.label(0.37, 0.79, "threshold 0.3", "p");
            s += c.label(0.62, 0.55, "random guessing");
            s += card2(470, 50, 220, 58, "area (AUC) = 0.885", "510 of 576 pairs in order", "g");
            s += card2(470, 124, 220, 52, "threshold 0.5", "FPR 0/32 · recall 9/18", "a");
            s += card2(470, 192, 220, 52, "threshold 0.3", "FPR 11/32 · recall 15/18", "p");
            return s;
        }, "AUC scores the ranking; it does not choose a threshold for you", "g"),
        "ml12-cost": diagram("Prices, Not Accuracy, Choose the Scam Filter", 300, () => {
            let s = panel(20, 16, 332, 222, "Filter A · accuracy 99.1%", "s") + panel(368, 16, 332, 222, "Filter B · accuracy 95.9%", "g");
            const col = (x, fn, fnCost, fp, fpCost, total, k, word) =>
                card2(x, 58, 292, 48, `${fn} missed × 900 EUR`, `= ${fnCost} EUR`, "r") +
                card2(x, 116, 292, 48, `${fp} blocked × 60 EUR`, `= ${fpCost} EUR`, "a") +
                card2(x, 174, 292, 48, `total ${total} EUR`, word, k);
            s += col(40, 4, 3600, 5, 300, 3900, "s", "600 EUR dearer");
            s += col(388, 1, 900, 40, 2400, 3300, "g", "← chosen");
            return s;
        }, "Multiply each mistake by its price; prices here are assumptions", "g"),

        /* ---- 13. Preprocessing: Scaling, Encoding & Missing Values */
        "ml13-neighbour-flip": diagram("Scaling Changes Which Flat Is the Nearest", 320, () => {
            const panelChart = (x, pts, opts) => {
                const c = plot(x, 64, 270, 140, opts);
                let s = c.frame;
                const [q, one, two] = pts;
                s += c.line(q[0], q[1], one[0], one[1], opts.win === 1 ? "g" : "s", opts.win === 1 ? "" : "4 4");
                s += c.line(q[0], q[1], two[0], two[1], opts.win === 2 ? "g" : "s", opts.win === 2 ? "" : "4 4");
                s += c.dot(q[0], q[1], "a", "flat 3") + c.dot(one[0], one[1], "b") + note(c.X(one[0]) - 9, c.Y(one[1]) + 4, "flat 1", "b", "end", 9.8) + c.dot(two[0], two[1], "p", "flat 2");
                return s;
            };
            let s = mid(184, 26, "RAW: flat 2 wins", "r", 11.5) + mid(544, 26, "STANDARDISED: flat 1 wins", "g", 11.5);
            s += panelChart(48, [[50, 1], [30, 2], [45, 5]], { xr: [25, 55], yr: [0, 15.56], xt: [30, 40, 50], yt: [0, 5, 10, 15], xl: "area in m²", yl: "km", win: 2 });
            s += panelChart(408, [[-0.72, -1.36], [-1.43, -1.01], [-0.9, 0.04]], { xr: [-3.7, 1.7], yr: [-2, 0.8], xt: [-3, -2, -1, 0, 1], yt: [-2, -1, 0], xl: "area (std units)", yl: "km (std units)", win: 1 });
            s += mid(184, 254, "to flat 1: 20.0   to flat 2: 6.4", "w") + mid(544, 254, "to flat 1: 0.79   to flat 2: 1.41", "w");
            return s;
        }, "Without scaling, the unit with the big numbers chooses the neighbours", "a"),
        "ml13-two-scalers": diagram("Two Rulers for the Same Areas", 300, () => {
            const areas = [30, 45, 50, 62, 70, 85, 100, 120];
            const X = (a) => 150 + ((a - 30) / 90) * 500;
            const line = (y, label, k) => seg(150, y, 650, y, k) + note(24, y + 4, label, k, "start", 11);
            const dots = (y, k) => areas.map((a) => `<circle cx="${X(a)}" cy="${y}" r="4.5" fill="${P[k][0]}"/>`).join("");
            const tick = (a, y, text, k = "") => seg(X(a), y - 8, X(a), y + 8, "s") + mid(X(a), y + 24, text, k);
            let s = line(54, "area in m²", "b") + dots(54, "b") + line(128, "standard", "a") + dots(128, "a") + line(202, "min-max", "g") + dots(202, "g");
            s += tick(30, 54, "30") + tick(70.25, 54, "mean 70.25") + tick(120, 54, "120");
            s += tick(30, 128, "-1.43") + tick(70.25, 128, "0 = mean", "a") + tick(120, 128, "1.77");
            s += tick(30, 202, "0 = min", "g") + tick(70.25, 202, "0.447") + tick(120, 202, "1 = max", "g");
            return s;
        }, "Same spacing between flats; only the zero point and the unit change", "a"),
        "ml13-one-hot": diagram("One-Hot Encoding Gives Each Heating Type a Column", 290, () => {
            let s = mid(100, 30, "heating (word)", "b", 11) + mid(505, 30, "three 0/1 columns", "p", 11);
            ["district", "electric", "gas"].forEach((h, i) => { s += mid(370 + i * 135, 52, h, "p"); });
            const rows = [["gas", [0, 0, 1], "b"], ["district", [1, 0, 0], "b"], ["electric", [0, 1, 0], "b"], ["heat pump ← new", [0, 0, 0], "r"]];
            rows.forEach(([word, bits, k], r) => {
                const y = 62 + r * 44;
                s += card(30, y, 140, 32, word, k) + arr(178, y + 16, 296, y + 16, k === "r" ? "r" : "s");
                bits.forEach((b, i) => { s += card(310 + i * 135, y, 120, 32, String(b), b ? "g" : k === "r" ? "r" : "s"); });
            });
            return s;
        }, "No order is invented; with handle_unknown=\"ignore\" a new word gives all zeros", "p"),
        "ml13-impute-flag": diagram("Fill the Hole and Remember That It Was One", 310, () => {
            const ages = ["3", "8", "8", "?", "49", "?"];
            const filled = ["3", "8", "8", "8", "49", "8"];
            const flag = ["0", "0", "0", "1", "0", "1"];
            const holes = { 3: "r", 5: "r" }, marked = { 3: "a", 5: "a" };
            let s = note(24, 63, "age (holes: ?)", "b") + cells(ages, 190, 42, 62, { hl: holes });
            s += card2(580, 42, 116, 50, "median 8", "of 3 8 8 49", "p");
            s += arr(375, 86, 375, 118, "p") + note(388, 106, "fill with the median", "p");
            s += note(24, 147, "age, filled", "g") + cells(filled, 190, 126, 62, { k: "g", hl: marked });
            s += note(24, 207, "was missing?", "a") + cells(flag, 190, 186, 62, { k: "s", hl: marked });
            s += mid(375, 242, "the model receives both rows", "w");
            return s;
        }, "add_indicator=True keeps the fact that a value was unknown", "g"),
        "ml13-fit-train-only": diagram("The Scaler Learns from Training Flats Only", 320, () => {
            let s = card2(24, 40, 150, 56, "training flats", "75% of rows", "b");
            s += card2(285, 40, 150, 56, "fit", "mean_, scale_", "p");
            s += card2(546, 40, 150, 56, "train, scaled", "model learns", "g");
            s += arr(178, 68, 279, 68, "b") + arr(439, 68, 540, 68, "p") + mid(490, 58, "transform", "p");
            s += card2(24, 180, 150, 56, "test and new flats", "never fitted", "b");
            s += card2(285, 180, 150, 56, "same numbers", "mean_, scale_", "p");
            s += card2(546, 180, 150, 56, "test, scaled", "model predicts", "g");
            s += arr(360, 100, 360, 174, "p") + note(372, 142, "reused", "p");
            s += arr(178, 208, 279, 208, "b") + arr(439, 208, 540, 208, "p") + mid(490, 198, "transform", "p");
            s += mid(174, 142, "✗ no fit on these rows", "r") + arr(99, 176, 99, 152, "r", "4 4");
            return s;
        }, "fit once on train; every other row only gets transform", "p"),

        /* ---- 14. Pipelines & ColumnTransformer */
        "ml14-fit-vs-predict": diagram("fit Learns at Every Step, predict Only Applies", 300, () => {
            const row = (y, name, k, start, sub, calls, subs, end, endSub) => {
                let s = note(20, y - 10, name, k, "start", 11.2);
                s += card2(20, y, 128, 52, start, sub, "b");
                [170, 320, 470].forEach((x, i) => {
                    s += arr(x - 20, y + 26, x - 3, y + 26, k) + card2(x, y, 128, 52, calls[i], subs[i], k);
                });
                s += arr(600, y + 26, 617, y + 26, "g") + card2(620, y, 80, 52, end, endSub, "g");
                return s;
            };
            return row(36, "fit: training flats", "p", "8 areas", "and 8 rents", ["fit_transform", "fit_transform", "fit"],
                ["median = 66", "mean = 70.25", "weight = 259"], "stored", "3 steps") +
                row(148, "predict: a new flat", "a", "area = ?", "unknown", ["transform", "transform", "predict"],
                    ["fills 66", "z = −0.15", "1066 − 39"], "1027", "EUR");
        }, "The new flat is filled and scaled with numbers learned from the training flats", "a"),
        "ml14-column-split": diagram("Seven Raw Columns Become Thirteen Model Columns", 300, () => {
            let s = card2(18, 98, 120, 60, "one flat", "7 columns", "b");
            s += arr(138, 112, 177, 70, "a") + arr(138, 144, 177, 186, "p");
            s += card2(180, 40, 150, 56, "5 numbers", "area, age, …", "a") + card2(180, 160, 150, 56, "2 words", "district, heating", "p");
            s += arr(332, 68, 359, 68, "a") + arr(332, 188, 359, 188, "p");
            s += card2(362, 40, 150, 56, "fill, then scale", "median, z-score", "a") + card2(362, 160, 150, 56, "fill, then encode", "one-hot", "p");
            s += arr(514, 68, 551, 110, "a") + arr(514, 188, 551, 146, "p");
            s += card2(554, 98, 148, 60, "13 columns", "5 + 5 + 3 → Ridge", "g");
            s += mid(437, 118, "gives 5 columns", "a") + mid(437, 146, "gives 8 columns", "p");
            return s;
        }, "Each kind of column gets its own branch; the outputs are glued side by side", "b"),
        "ml14-cv-leak": diagram("Choose Columns Inside the Fold or the Score Lies", 320, () => {
            let s = panel(20, 16, 330, 240, "wrong: choose, then split", "r") + panel(370, 16, 330, 240, "right: split, then choose", "g");
            s += card(60, 60, 250, 34, "all 200 flats + labels", "b") + arr(185, 96, 185, 115, "r");
            s += card(60, 118, 250, 34, "pick 20 of 5000 noise columns", "r") + arr(185, 154, 185, 173, "r");
            s += card(60, 176, 250, 34, "5 folds: test rows were seen", "r") + mid(185, 238, "score 0.78 (too good)", "r", 12.5);
            s += card(410, 60, 250, 34, "fold: 160 train | 40 test", "b") + arr(535, 96, 535, 115, "g");
            s += card(410, 118, 250, 34, "pick 20 from the 160 only", "g") + arr(535, 154, 535, 173, "g");
            s += card(410, 176, 250, 34, "score on the unseen 40", "g") + mid(535, 238, "score 0.48 (honest)", "g", 12.5);
            return s;
        }, "The columns are pure noise; always answering no would score 0.63", "r"),
        "ml14-param-names": diagram("Each Double Underscore Goes One Level Deeper", 300, () => {
            const rows = [["prep", "the ColumnTransformer", 30], ["num", "the number branch", 165], ["simpleimputer", "one step", 300], ["strategy", "the setting", 435]];
            let s = note(20, 38, "prep__num__simpleimputer__strategy", "w", "start", 12.5);
            rows.forEach(([name, what, x], i) => {
                const y = 62 + i * 44;
                s += card(x, y, 170, 32, name, i === 3 ? "g" : "p") + note(x + 182, y + 20, what, i === 3 ? "g" : "p");
                if (i < 3) s += seg(x + 40, y + 32, x + 40, y + 60, "s") + arr(x + 40, y + 60, x + 147, y + 60, "s");
            });
            s += note(20, 224, "value now: \"median\"", "g", "start", 11);
            return s;
        }, "set_params and searches use this path to reach any setting", "b"),

        /* ---- 15. Cross-Validation & Hyper-Parameter Tuning */
        "ml15-split-luck": diagram("Ten Splits Give Ten Different Errors for One Model", 280, () => {
            const c = plot(70, 34, 450, 160, { xr: [-0.6, 9.6], yr: [40, 80], xl: "random_state of the split", yl: "test MAE in EUR", xt: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], yt: [40, 50, 60, 70, 80] });
            const v = [64.3, 61.1, 63.8, 69.1, 60.5, 62.1, 51.6, 64.1, 57.7, 50.2];
            let s = c.frame;
            v.forEach((m, i) => { const k = i === 3 ? "r" : i === 9 ? "g" : "b"; s += c.line(i, 40, i, m, "s", "3 3", 1.2) + c.dot(i, m, k) + c.label(i, m + 3, m.toFixed(1), k, "middle"); });
            s += card2(552, 50, 144, 48, "worst 69.1", "seed 3", "r") + card2(552, 112, 144, 48, "best 50.2", "seed 9", "g");
            return s;
        }, "Same model, same 200 flats: only the cut changed", "a"),
        "ml15-fold-grid": diagram("Five Folds: Each Block of Flats Is Scored Exactly Once", 312, () => {
            let s = "";
            for (let f = 0; f < 5; f++) s += mid(170 + f * 90, 30, `block ${f + 1}`, "w");
            s += note(626, 30, "MAE (EUR)", "w", "middle");
            const mae = ["73.7", "54.5", "63.8", "67.4", "54.9"];
            for (let r = 0; r < 5; r++) {
                const y = 40 + r * 36;
                s += note(108, y + 18, `round ${r + 1}`, "", "end");
                for (let f = 0; f < 5; f++) s += card(128 + f * 90, y, 84, 28, f === r ? "score" : "fit", f === r ? "a" : "b", 10.6);
                s += arr(578, y + 14, 592, y + 14) + card(596, y, 62, 28, mae[r], "g", 11);
            }
            s += mid(347, 238, "150 training flats, 30 in each block") + mid(627, 238, "mean 62.9, std 7.4", "g");
            return s;
        }, "k rounds, k fits: every flat is scored once, by a model that never saw it", "b"),
        "ml15-grid-scores": diagram("k = 15 Wins, but the Spread Is Wider Than the Lead", 300, () => {
            const c = plot(70, 34, 470, 180, { xr: [0, 10], yr: [0.45, 0.85], xl: "n_neighbors tried", yl: "mean fold accuracy", yt: [0.5, 0.6, 0.7, 0.8] });
            const k = [1, 3, 5, 7, 9, 11, 15, 21, 31];
            const m = [0.633, 0.640, 0.613, 0.613, 0.653, 0.667, 0.700, 0.607, 0.580];
            const sd = [0.084, 0.090, 0.105, 0.088, 0.098, 0.082, 0.092, 0.085, 0.034];
            let s = c.frame;
            k.forEach((v, i) => {
                const x = i + 1, col = v === 15 ? "g" : "b";
                s += c.line(x, m[i] - sd[i], x, m[i] + sd[i], col, "", 1.6) + c.line(x - 0.12, m[i] - sd[i], x + 0.12, m[i] - sd[i], col) + c.line(x - 0.12, m[i] + sd[i], x + 0.12, m[i] + sd[i], col);
                s += c.dot(x, m[i], col) + mid(c.X(x), 229, v, "", 9.4);
            });
            s += card2(566, 50, 130, 48, "k = 15", "0.700 ← chosen", "g") + card2(566, 112, 130, 48, "k = 11", "0.667", "b") + card2(566, 174, 130, 40, "lines: ±1 std", "about 0.09", "s");
            return s;
        }, "Lead 0.033, spread about 0.09: do not read much into the order", "a"),
        "ml15-test-once": diagram("The Test Flats Wait Until Every Choice Is Made", 290, () => {
            let s = card2(20, 90, 110, 56, "200 flats", "split first", "b");
            s += arr(134, 104, 172, 66, "b") + arr(134, 132, 172, 190, "b");
            s += card2(176, 40, 150, 52, "150 training", "used to choose", "b");
            s += card2(176, 164, 150, 52, "50 test", "set aside", "s");
            s += arr(330, 66, 366, 66, "a") + card2(370, 40, 150, 52, "5-fold search", "9 values of k", "a");
            s += arr(524, 66, 556, 66, "a") + card2(560, 40, 136, 52, "refit k = 15", "on all 150", "p");
            s += arr(628, 96, 628, 160, "p") + card2(560, 164, 136, 52, "score 0.68", "read once", "g");
            s += arr(330, 190, 556, 190, "s", "6 5") + mid(443, 180, "untouched until here");
            return s;
        }, "Rows that helped to choose a model cannot judge it", "g"),

        /* ---- 16. Clustering with k-Means */
        "ml16-loop": diagram("Assign, Move, Repeat: the Centres Walk into the Groups", 330, () => {
            const c = plot(60, 28, 400, 214, { xr: [4, 16], yr: [1, 12], xl: "budget (100 EUR)", yl: "area (10 m2)", xt: [4, 6, 8, 10, 12, 14, 16], yt: [3, 6, 9, 12] });
            let s = c.frame;
            [["A", 6, 3, "a"], ["B", 7, 3, "a"], ["C", 11, 5, "g"], ["D", 10, 6, "g"], ["E", 14, 9, "g"], ["F", 13, 10, "g"]].forEach(([n, x, y, k]) => { s += c.dot(x, y, k) + c.label(x, y - 0.95, n, "w", "middle"); });
            s += c.path([[7, 3], [11, 6.6], [12, 7.5]], "p", "5 4");
            s += c.ring(7, 3, "p", "", 9) + c.ring(11, 6.6, "p", "", 9) + c.ring(12, 7.5, "g", "", 10);
            s += c.ring(6.5, 3, "a", "", 10);
            s += c.label(8, 2.55, "← centre 2 starts", "p") + c.label(5.2, 4.4, "centre 1", "a") + c.label(10.3, 8.1, "centre 2", "g");
            s += card2(488, 34, 208, 46, "pass 1: A | BCDEF", "c2 moves to (11, 6.6)", "p");
            s += card2(488, 100, 208, 46, "pass 2: B switches", "c2 moves to (12, 7.5)", "p");
            s += card2(488, 166, 208, 46, "pass 3: no change", "AB and CDEF, stop", "g");
            return s;
        }, "Two steps, repeated until no renter changes group", "a"),
        "ml16-starts": diagram("A Bad Start Stops at a Bad Answer", 310, () => {
            const panelPlot = (x, groups, centres) => {
                const c = plot(x + 40, 62, 270, 140, { xr: [4, 16], yr: [1, 12], xl: "budget (100 EUR)", xt: [6, 10, 14], yt: [3, 6, 9] });
                let s = c.frame;
                [["A", 6, 3], ["B", 7, 3], ["C", 11, 5], ["D", 10, 6], ["E", 14, 9], ["F", 13, 10]].forEach(([n, px, py], i) => { s += c.dot(px, py, groups[i]) + c.label(px, py - 1.3, n, "w", "middle"); });
                centres.forEach(([px, py, k]) => { s += c.ring(px, py, k, "", 10); });
                return s;
            };
            let s = panel(18, 14, 334, 244, "start A, B, C: inertia 27.0", "r");
            s += panelPlot(18, ["a", "p", "b", "b", "b", "b"], [[6, 3, "a"], [7, 3, "p"], [12, 7.5, "b"]]);
            s += panel(368, 14, 334, 244, "start A, C, E: inertia 2.5", "g");
            s += panelPlot(368, ["a", "a", "p", "p", "b", "b"], [[6.5, 3, "a"], [10.5, 5.5, "p"], [13.5, 9.5, "b"]]);
            return s;
        }, "Run several starts and keep the lowest inertia (n_init)", "a"),
        "ml16-scale": diagram("Units Decide the Groups Until You Scale", 290, () => {
            const one = (x, keys) => {
                const c = plot(x + 52, 66, 250, 120, { xr: [850, 1180], yr: [0, 10], xl: "budget in EUR", xt: [900, 1000, 1100], yt: [1, 5, 9] });
                let s = c.frame + note(x + 20, 56, "km");
                [[900, 1, "1"], [1100, 1.5, "2"], [920, 9, "3"], [1120, 8.5, "4"]].forEach(([px, py, n], i) => { s += c.dot(px, py, keys[i], `renter ${n}`, 6); });
                return s;
            };
            let s = panel(18, 14, 334, 222, "raw: groups by budget", "r") + one(18, ["a", "p", "a", "p"]);
            s += panel(368, 14, 334, 222, "scaled: groups by distance", "g") + one(368, ["a", "a", "p", "p"]);
            return s;
        }, "Same colour = same group. Scale so that each feature has a say", "a"),
        "ml16-elbow": diagram("Three Groups: the Bend and the Peak Agree", 300, () => {
            const a = plot(70, 36, 250, 172, { xr: [0.5, 6.5], yr: [0, 480], xl: "k", yl: "inertia", xt: [1, 2, 3, 4, 5, 6], yt: [0, 200, 400] });
            const inertia = [[1, 450], [2, 98.4], [3, 22.8], [4, 19.9], [5, 17.3], [6, 14.8]];
            let s = a.frame + a.path(inertia, "b");
            inertia.forEach(([k, v]) => { s += a.dot(k, v, k === 3 ? "g" : "b"); });
            s += a.label(1.2, 450, "450", "b") + a.label(2.15, 120, "98.4", "b") + a.label(3, 100, "bend", "g", "middle") + a.label(3, 55, "22.8", "g", "middle") + a.label(4, 55, "19.9", "b", "middle");
            const b = plot(420, 36, 260, 172, { xr: [1.5, 6.5], yr: [0, 1], xl: "k", yl: "silhouette", xt: [2, 3, 4, 5, 6], yt: [0, 0.5, 1] });
            s += b.frame;
            [[2, 0.708], [3, 0.747], [4, 0.588], [5, 0.443], [6, 0.311]].forEach(([k, v]) => { s += b.bar(k, v, 0.6, k === 3 ? "g" : "p", v.toFixed(3)); });
            s += b.label(3, 0.9, "peak", "g", "middle");
            return s;
        }, "Elbow of inertia and highest silhouette both say k = 3", "a"),
        "ml16-limits": diagram("k-means Cuts Long Bands the Wrong Way", 290, () => {
            const one = (x, key, centres) => {
                const c = plot(x + 30, 60, 280, 130, { xr: [0, 10], yr: [-1.5, 4.5] });
                let s = c.frame;
                for (let i = 0; i < 14; i++) [0, 1].forEach((band) => { const px = 0.4 + i * 0.7, py = band * 3 + (i % 3 - 1) * 0.3; s += c.dot(px, py, key(px, band), "", 4); });
                centres.forEach(([px, py, k]) => { s += c.ring(px, py, k, "", 9); });
                return s;
            };
            let s = panel(18, 14, 334, 222, "true groups: two bands", "g") + one(18, (px, band) => (band ? "a" : "p"), []);
            s += panel(368, 14, 334, 222, "k-means: left and right", "r") + one(368, (px) => (px < 5 ? "a" : "p"), [[2.5, 1.5, "a"], [7.8, 1.4, "p"]]);
            s += seg(533, 66, 533, 190, "r", "5 4");
            s += mid(185, 222, "colour = group") + mid(535, 222, "rings = centres, dashed = border");
            return s;
        }, "Nearest-centre borders suit round groups, not long or curved ones", "a"),

        /* ---- 17. Dimensionality Reduction with PCA */
        "ml17-new-axis": diagram("Two Size Columns Become Almost One", 340, () => {
            const za = [-1.433, -0.899, -0.721, -0.294, -0.009, 0.525, 1.059, 1.771];
            const zr = [-1.638, -0.63, -0.63, -0.63, 0.378, 0.378, 1.386, 1.386];
            const c = plot(60, 30, 220, 220, { xr: [-2.4, 2.4], yr: [-2.4, 2.4], xt: [-2, -1, 0, 1, 2], yt: [-2, -1, 0, 1, 2], yl: "rooms, scaled" });
            let s = c.frame + c.line(-2.2, -2.2, 2.2, 2.2, "a") + c.line(-0.8, 0.8, 0.8, -0.8, "s", "5 4");
            za.forEach((x, i) => { s += c.dot(x, zr[i], i === 7 ? "g" : "b"); });
            s += c.label(1.75, 1.0, "flat 8", "g") + c.label(0.9, -0.85, "axis 2") + c.label(-2.3, -1.15, "axis 1", "a");
            s += note(170, 282, "area, scaled", "", "middle", 9.8);
            s += card2(380, 40, 300, 52, "axis 1: along the cloud", "keeps 97.9% of the variance", "a");
            s += card2(380, 112, 300, 52, "axis 2: at a right angle", "keeps 2.1% of the variance", "s");
            s += card2(380, 184, 300, 52, "keep axis 1 only", "2 columns → 1 score per flat", "g");
            return s;
        }, "Columns that move together can share one axis", "a"),
        "ml17-one-flat": diagram("One Flat Goes from Two Numbers to One Score", 250, () => {
            let s = "";
            s += card2(16, 60, 140, 60, "flat 8", "120 m2, 4 rooms", "b");
            s += arr(160, 90, 190, 90, "p");
            s += card2(194, 60, 150, 60, "scaled", "1.771 and 1.386", "p");
            s += arr(348, 90, 378, 90, "p");
            s += card2(382, 60, 180, 60, "weight and add", "each × 0.707", "a");
            s += arr(566, 90, 596, 90, "g");
            s += card2(600, 60, 104, 60, "score", "2.23", "g");
            s += mid(269, 144, "(120 − 70.25) / 28.09", "p") + mid(269, 162, "(4 − 2.625) / 0.99", "p");
            s += mid(472, 144, "1.771 × 0.707 = 1.252", "a") + mid(472, 162, "1.386 × 0.707 = 0.980", "a");
            s += mid(360, 36, "mean_ and the scaler are learned by fit; components_ holds the weights", "");
            return s;
        }, "transform = subtract the mean, multiply by the weights, add", "p"),
        "ml17-scree": diagram("Two Components Are Enough to Pass 95%", 330, () => {
            const c = plot(70, 34, 420, 214, { xr: [0.4, 5.6], yr: [0, 110], yl: "% of variance", xt: [1, 2, 3, 4, 5], yt: [0, 25, 50, 75, 100] });
            let s = c.frame + c.hline(95, "r");
            [89.9, 6.3, 2.2, 1.3, 0.4].forEach((v, i) => { s += c.bar(i + 1, v, 0.6, i < 2 ? "g" : "s"); });
            s += [89.9, 6.3, 2.2, 1.3, 0.4].map((v, i) => mid(c.X(i + 1) + (i === 0 ? 0 : 0), c.Y(v) + (i === 0 ? 16 : -6), v, "w", 9.8)).join("");
            s += c.path([[1, 89.9], [2, 96.1], [3, 98.3], [4, 99.6], [5, 100]], "a");
            [89.9, 96.1, 98.3, 99.6, 100].forEach((v, i) => { s += c.dot(i + 1, v, "a", "", 4); });
            s += note(c.X(5.6) + 8, c.Y(95) + 4, "95% line", "r");
            s += card2(540, 92, 160, 52, "orange: total", "89.9 → 96.1%", "a");
            s += card2(540, 164, 160, 52, "keep 2 (green)", "drop 3 (grey)", "g");
            return s;
        }, "Read the running total: here PCA(0.95) keeps 2 of 5 size columns", "g"),
        "ml17-scale-first": diagram("Without Scaling, Budget Is the Whole First Component", 290, () => {
            const side = (x, title, k, std, w, share) => {
                let s = panel(x, 14, 336, 216, title, k);
                s += note(x + 16, 62, "column") + note(x + 160, 62, "std dev", "", "end") + note(x + 320, 62, "PC1 weight", "", "end");
                ["budget_eur", "wanted_area_m2", "max_distance_km"].forEach((n, i) => {
                    const y = 90 + i * 30;
                    s += note(x + 16, y, n, "w") + note(x + 160, y, std[i], "w", "end") + note(x + 320, y, w[i], k, "end", 11.6);
                });
                s += pill(x + 40, 184, 256, 30, share, k);
                return s;
            };
            return side(14, "raw columns: misleading", "r", ["345.9", "27.2", "2.6"], ["0.997", "0.072", "0.005"], "PC1: 99.9% (budget only)") +
                side(370, "scaled first: fair", "g", ["1", "1", "1"], ["0.573", "0.604", "0.555"], "PC1: 88.2% (all three)");
        }, "Variance depends on units, so put StandardScaler before PCA", "a"),
        "ml17-pipeline": diagram("PCA Learns from the Training Rows Only", 280, () => {
            let s = "";
            s += note(16, 50, "fit", "a") + card2(70, 24, 130, 48, "train flats", "150 rows", "b");
            s += note(16, 180, "predict", "g") + card2(70, 154, 130, 48, "test flats", "50 rows", "b");
            const step = (x, label, sub1, sub2) => card2(x, 24, 130, 48, label, sub1, "a") + card2(x, 154, 130, 48, label, sub2, "g") + arr(x + 65, 76, x + 65, 148, "p", "4 4") + note(x + 72, 116, "reused", "p");
            s += step(228, "StandardScaler", "learns mean, std", "applies them");
            s += step(386, "PCA(4)", "learns 4 axes", "6 → 4 columns");
            s += step(544, "model", "learns weights", "0 or 1 per flat");
            [[200, 224], [358, 382], [516, 540]].forEach(([a, b]) => { s += arr(a, 48, b, 48, "a") + arr(a, 178, b, 178, "g"); });
            return s;
        }, "A pipeline fits each step on training data, then only applies it", "g"),

        /* ---- 19. Inside Least Squares: Normal Equation, SVD & Solvers */
        "ml19-two-routes": diagram("Building XᵀX Squares the Condition Number", 270, () => {
            let s = card2(24, 82, 150, 62, "X: two columns", "true weights 3, 7", "b");
            s += card2(236, 24, 150, 52, "build XᵀX", "cond 4.3e+14", "r") + card2(428, 24, 110, 52, "solve", "digits lost", "r") + card2(580, 24, 116, 52, "[2.56, 7.44]", "✗ wrong", "r");
            s += card2(236, 150, 150, 52, "SVD of X", "cond 2.1e+07", "p") + card2(428, 150, 110, 52, "divide by S", "rotate back", "p") + card2(580, 150, 116, 52, "[3, 7]", "✓ correct", "g");
            s += arr(174, 100, 232, 60, "r") + arr(386, 50, 424, 50, "r") + arr(538, 50, 576, 50, "r");
            s += arr(174, 126, 232, 166, "g") + arr(386, 176, 424, 176, "g") + arr(538, 176, 576, 176, "g");
            s += note(236, 96, "normal equation", "r") + note(236, 137, "what lstsq does", "g");
            return s;
        }, "Work on X itself: the squared matrix has already thrown digits away", "a"),
        "ml19-cutoff": diagram("A Column in Tiny Units Falls Below the Cut-off", 290, () => {
            /* bar heights on a log scale from 1e-4 to 1e6 */
            const c = plot(90, 30, 360, 180, { xr: [0, 3], yr: [-4, 6], yl: "singular value (log scale)" });
            let s = c.frame;
            [-3, 0, 3, 6].forEach((e) => { s += note(c.X(0) - 8, c.Y(e) + 3, ["0.001", "1", "1000", "10⁶"][(e + 3) / 3], "", "end", 9.4); });
            s += c.bar(0.8, Math.log10(44947), 0.7, "g", "44947") + c.bar(2.1, Math.log10(0.00047), 0.7, "r", "0.00047");
            s += c.hline(Math.log10(0.045), "a", "6 4");
            s += mid(c.X(0.8), 225, "distance in m", "g") + mid(c.X(2.1), 225, "area in km²", "r");
            s += card2(500, 46, 190, 50, "cut-off 0.045", "1e-6 × 44947", "a") + card2(500, 110, 190, 50, "44947 kept", "✓ above the line", "g") + card2(500, 174, 190, 50, "0.00047 dropped", "✗ rank_ = 1", "r");
            return s;
        }, "The cut-off is relative: the unit of one column can hide another", "a"),
        "ml19-collinear-valley": diagram("Many Weight Pairs Fit the Twins Equally Well", 310, () => {
            const c = plot(70, 28, 400, 200, { xr: [-44, 4], yr: [-20, 480], xl: "weight per sq ft", yl: "weight per m2", xt: [-40, -30, -20, -10, 0], yt: [0, 100, 200, 300, 400] });
            let s = c.frame + c.line(-42, 462, 1, -0.8, "s", "5 4", 1.6);
            [[-12, 138.4], [-12.9, 148.4], [-17.5, 198.6], [-38.8, 427.4], [-15.9, 180.6]].forEach(([x, y]) => { s += c.dot(x, y, "r"); });
            s += c.label(-37, 430, "seed 2: (−39, 427)", "r") + c.label(-11, 150, "seed 7: (−12, 138)", "r");
            s += c.ring(0, 9.7, "g");
            s += card2(500, 40, 196, 50, "dashed line", "m2 + 10.76 × sqft = 10", "s") + card2(500, 106, 196, 50, "red: five samples", "pairs jump along it", "r") + card2(500, 172, 196, 50, "green: sq ft dropped", "9.7 per m2", "g");
            return s;
        }, "The data fixes the combined effect, not how two twin columns share it", "a"),
        "ml19-solver-choice": diagram("Which Solver Ridge Picks, and When to Override It", 300, () => {
            let s = card(22, 96, 130, 42, "solver=\"auto\"", "b");
            s += card(204, 96, 130, 42, "positive=True?", "p") + card(394, 96, 130, 42, "sparse X?", "p");
            s += arr(152, 117, 200, 117, "a") + arr(334, 117, 390, 117, "a") + mid(362, 109, "no");
            s += card2(204, 190, 130, 48, "lbfgs", "bounded weights", "a") + arr(269, 138, 269, 186, "a") + note(277, 166, "yes");
            s += card2(394, 190, 130, 48, "sparse_cg", "no XᵀX built", "a") + arr(459, 138, 459, 186, "a") + note(467, 166, "yes");
            s += card2(576, 93, 122, 48, "cholesky", "dense default", "g") + arr(524, 117, 572, 117, "g") + mid(548, 109, "no");
            s += panel(204, 16, 494, 62, "set by hand when you need it", "s") + mid(451, 66, "svd: shaky data   ·   lsqr: large   ·   sag, saga: huge and scaled", "w");
            s += card2(576, 190, 122, 48, "svd", "if XᵀX singular", "r") + arr(637, 141, 637, 186, "r") + note(630, 166, "fallback", "r", "end");
            return s;
        }, "Check solver_ after fit to see which routine really ran", "a"),
        "ml19-residuals": diagram("The Shape of the Residuals Names the Broken Assumption", 270, () => {
            const xs = [1, 1.7, 2.4, 3.1, 3.8, 4.5, 5.2, 5.9, 6.6, 7.3, 8, 8.7];
            const noise = [0.5, -0.8, 0.9, -0.3, -0.9, 0.7, 0.2, -0.6, 1, -0.4, -0.8, 0.6];
            const shape = [
                ["even band ✓", "g", (x, i) => noise[i] * 1.4],
                ["bend: not linear ✗", "r", (x, i) => ((x - 4.85) ** 2) / 4 - 1.5 + noise[i] * 0.4],
                ["funnel: unequal ✗", "r", (x, i) => noise[i] * x * 0.42],
            ];
            let s = "";
            shape.forEach(([name, k, f], j) => {
                const x0 = 30 + j * 232;
                const c = plot(x0 + 6, 44, 190, 140, { xr: [0, 10], yr: [-4, 4], xl: "prediction", yl: "residual" });
                s += c.frame + c.hline(0, "s") + xs.map((x, i) => c.dot(x, f(x, i), k === "g" ? "g" : "a", "", 4)).join("");
                s += mid(x0 + 101, 22, name, k, 11);
            });
            return s;
        }, "Plot residuals against predictions before you trust the weights", "a"),

        /* ---- 30. Gradient Boosting & HistGradientBoosting */
        "ml30-two-rounds": diagram("Each Stump Bends the Prediction a Little Closer to the Flats", 320, () => {
            const areas = [30, 45, 50, 62, 70, 85, 100, 120], rents = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
            const c = plot(70, 28, 450, 200, { xr: [20, 130], yr: [600, 1600], xl: "area in m2", yl: "rent in EUR", xt: [30, 50, 70, 100, 120], yt: [700, 1000, 1300, 1600] });
            let s = c.frame;
            s += c.path([[20, 1066.25], [130, 1066.25]], "s", "6 5");
            s += c.path([[20, 998.12], [92.5, 998.12], [92.5, 1270.62], [130, 1270.62]], "p", "", 1.8);
            s += c.path([[20, 915.31], [66, 915.31], [66, 1080.94], [92.5, 1080.94], [92.5, 1353.44], [130, 1353.44]], "a", "", 2.6);
            areas.forEach((a, i) => { s += c.dot(a, rents[i], "b"); });
            s += seg(540, 70, 566, 70, "s", "6 5") + note(574, 74, "start: 1066", "w") + note(574, 89, "one value");
            s += seg(540, 126, 566, 126, "p") + note(574, 130, "after round 1", "p") + note(574, 145, "split at 92.5");
            s += seg(540, 182, 566, 182, "a", "", 2.6) + note(574, 186, "after round 2", "a") + note(574, 201, "split at 66");
            return s;
        }, "Every round adds half of one stump: RMSE 183 after round 1, 113 after round 2", "a"),
        "ml30-loss-target": diagram("The Loss Turns the Same Misses into Different Targets", 320, () => {
            const res = [-366, -286, -116, -166, 84, 34, 434, 384];
            const draw = (x0, title, sub, vals, scale, k, fmt) => {
                let s = panel(x0, 12, 334, 250, title, k);
                s += mid(x0 + 167, 58, sub, "w", 10);
                const zero = 170;
                s += seg(x0 + 16, zero, x0 + 318, zero, "s");
                vals.forEach((v, i) => {
                    const x = x0 + 24 + i * 37, h = Math.abs(v) * scale;
                    s += box(x, v >= 0 ? zero - h : zero, 26, h, v >= 0 ? "g" : "r", 2, 1.4);
                    s += mid(x + 13, v >= 0 ? zero - h - 6 : zero + h + 13, fmt(v), v >= 0 ? "g" : "r", 9.4);
                });
                return s;
            };
            let s = draw(14, "squared_error", "target = rent − mean (1066)", res, 0.16, "b", (v) => (v > 0 ? "+" : "−") + Math.abs(v));
            s += draw(372, "absolute_error", "target = sign of rent − median (1025)", res.map((v) => Math.sign(v)), 55, "p", (v) => (v > 0 ? "+1" : "−1"));
            s += mid(181, 254, "large misses pull hard", "", 9.8) + mid(539, 254, "every flat pulls equally", "", 9.8);
            return s;
        }, "First tree on the eight flats: it sees sizes under one loss, only signs under the other", "p"),
        "ml30-histogram": diagram("Four Bins Leave Three Splits to Try Instead of Seven", 330, () => {
            const bins = [["30, 45", "−652.5"], ["50, 62", "−282.5"], ["70, 85", "+117.5"], ["100, 120", "+817.5"]];
            let s = note(20, 30, "flats by area (m2)", "w") + note(20, 100, "residual sum per bin", "w");
            bins.forEach(([flats, sum], i) => {
                const x = 170 + i * 135;
                s += card(x, 14, 105, 28, flats, "b") + arr(x + 52, 45, x + 52, 76, "s") + card2(x, 80, 105, 40, sum, "2 rows", "p");
            });
            s += note(20, 170, "gain at each edge", "w");
            [["47.5 < edge", "283 838", 1, "s"], ["66 edge", "437 113", 2, "s"], ["92.5 ← chosen", "445 538", 3, "g"]].forEach(([edge, gain, i, k]) => {
                const x = 170 + i * 135 - 15;
                s += seg(x, 74, x, 148, k === "g" ? "g" : "s", "4 4") + card2(x - 52, 152, 104, 42, gain, i === 1 ? "cut after bin 1" : i === 2 ? "cut after bin 2" : "area <= 92.5 ←", k === "g" ? "g" : "b");
            });
            s += mid(360, 224, "gain = (left sum)² / left rows + (right sum)² / right rows", "", 10.4);
            s += mid(360, 250, "same split as trying all 7 thresholds; real features get up to 255 bins", "a", 10.4);
            return s;
        }, "Sort once into bins, then each node only adds up rows and tries bin edges", "b"),
        "ml30-missing": diagram("The Split Learns Where the Missing Area Should Go", 300, () => {
            let s = card2(230, 14, 260, 44, "split: area <= 92.5 m2 ?", "the 120 m2 flat has no area", "a");
            s += arr(300, 60, 190, 96, "s") + arr(420, 60, 530, 96, "g");
            s += panel(30, 100, 320, 130, "try: missing goes left", "s");
            s += mid(190, 152, "left: 6 small + unknown flat", "w") + mid(190, 172, "right: 100 m2 alone", "w");
            s += mid(190, 206, "gain 215 016  (skipped)", "r", 11.4);
            s += panel(370, 100, 320, 130, "try: missing goes right  ← chosen", "g");
            s += mid(530, 152, "left: 6 small flats", "w") + mid(530, 172, "right: 100 m2 + unknown flat", "w");
            s += mid(530, 206, "gain 445 538  (larger)", "g", 11.4);
            return s;
        }, "At each split, missing rows go to the side with the larger gain, and predict follows", "g"),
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
