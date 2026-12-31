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
        }, "fit learns the parameters from X and y; predict needs only new features", "a"),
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
            s += card2(512, 154, 180, 46, "residual +86", "1150 − 1064", "r") + card2(512, 216, 180, 42, "8 squares: 64,880", "smallest possible", "g");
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
            return side(18, "guess the average: 1066", () => 1066.25, "s", "v = 600,788") + side(380, "use the line", (a) => 419 + 9.21 * a, "g", "u = 64,880");
        }, "R² = 1 − u / v = 1 − 64,880 / 600,788 = 0.892", "g"),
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
            const P = [[0.416, 0], [0.403, 1], [0.357, 1], [0.286, 1], [0.314, 0], [0.112, 0], [0.207, 0], [0.077, 0], [0.239, 0], [0.423, 1], [0.558, 1], [0.735, 1], [0.544, 1], [0.631, 1], [0.473, 1], [0.125, 0], [0.135, 0], [0.241, 0], [0.116, 0], [0.238, 0], [0.488, 0], [0.125, 0], [0.152, 0], [0.488, 0], [0.137, 0], [0.159, 0], [0.447, 1], [0.153, 0], [0.366, 1], [0.31, 0], [0.158, 0], [0.289, 1], [0.218, 1], [0.428, 0], [0.377, 0], [0.673, 1], [0.38, 0], [0.141, 0], [0.601, 1], [0.301, 0], [0.233, 0], [0.489, 0], [0.218, 0], [0.142, 0], [0.104, 0], [0.546, 1], [0.615, 1], [0.196, 0], [0.332, 0], [0.703, 1]];
            const X = (p) => 96 + p * 500;
            let s = mid(346, 20, "predicted probability of 50 test flats   (● rented fast, ○ not)");
            [[0.3, "found 15 of 18", "11 false alarms", 34], [0.5, "found 9 of 18", "0 false alarms", 100], [0.7, "found 2 of 18", "0 false alarms", 166]].forEach(([t, a, b, y]) => {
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
            s += tree(16, "all 150 training flats", "b", "rooms <= 4.5", "area <= 97.5");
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
            const items = [["distance_km", 0.306, "b"], ["rent_eur", 0.161, "b"], ["random_id", 0.159, "r"], ["area_m2", 0.145, "b"], ["age_years", 0.141, "b"], ["rooms", 0.058, "b"], ["has_balcony", 0.030, "b"]];
            let s = "";
            items.forEach(([name, v, k], i) => {
                const y = 14 + i * 32;
                s += note(130, y + 18, name, k === "r" ? "r" : "w", "end", 11);
                s += box(142, y + 4, Math.round(v * 1100), 22, k, 4);
                s += note(150 + Math.round(v * 1100), y + 19, v.toFixed(3), k, "start", 10.4);
            });
            s += card2(540, 56, 160, 54, "← pure noise", "ranked third", "r") + card2(540, 130, 160, 54, "test shuffling", "random_id: 0.018", "g");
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
            s += card2(526, 46, 168, 44, "real 1150", "flat of 70 m2", "b") + card2(526, 106, 168, 44, "predicted 1063.7", "on the line", "a");
            s += card2(526, 166, 168, 44, "residual +86.3", "guess too low", "g") + arr(610, 90, 610, 104, "s") + arr(610, 150, 610, 164, "s");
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
            s += note(30, 110, "model: 419.0 + 9.21 × area", "a") + box(30, 120, 56, 34, "a") + txt(58, 141, "64879.6", "#f3f8fc", 10.4);
            s += box(86, 120, 464, 34, "g", 7, 1.2) + txt(318, 141, "error removed by the model: 535907.9", "#73c991", 10.4);
            s += card2(568, 82, 128, 56, "R² = 0.892", "share removed", "g");
            s += card(30, 180, 214, 40, "1 − 64879.6 / 600787.5", "p") + arr(248, 200, 270, 200, "p") + card(274, 180, 130, 40, "= 0.892", "g");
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
            s += mid(184, 254, "to flat 1: 20.0   to flat 2: 6.4", "w") + mid(544, 254, "to flat 1: 0.79   to flat 2: 1.42", "w");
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

        /* ---- 18. Basic Recap */
        "ml18-workflow": diagram("A First Project Keeps the Test Flats Out of Every Choice", 330, () => {
            let s = "";
            s += card2(20, 20, 170, 46, "1-2 question, data", "200 flats, some holes", "b");
            s += arr(194, 43, 226, 43);
            s += card2(230, 20, 130, 46, "3 split", "25% put away", "p");
            s += arr(364, 43, 436, 43, "b") + mid(400, 34, "150", "b");
            s += panel(440, 20, 260, 228, "150 training flats only", "a");
            s += card2(456, 62, 228, 42, "4 baseline", "dummy: CV MAE 300", "s");
            s += card2(456, 122, 228, 42, "5-6 pipeline + search", "5 candidates × 5 folds", "p");
            s += arr(570, 167, 570, 190, "a");
            s += card2(456, 194, 228, 42, "winner refitted", "Ridge, CV MAE 62", "g");
            s += seg(295, 70, 295, 160, "b") + seg(295, 160, 132, 160, "b") + arr(132, 160, 132, 188, "b") + note(303, 100, "50 test flats", "b") + note(303, 115, "locked away", "b");
            s += card2(20, 192, 224, 46, "7 test once", "MAE 57, RMSE 72", "g");
            s += arr(452, 215, 248, 215, "g") + mid(350, 207, "winner", "g");
            s += mid(132, 262, "8 save the pipeline and keep checking", "w");
            return s;
        }, "Learn and choose on the training flats; the test flats only judge", "a"),
        "ml18-model-line": diagram("Five Models from Simple to Flexible, and What Each Needs", 270, () => {
            let s = "";
            const m = [["linear", "regression", "b"], ["logistic", "regression", "b"], ["k-nearest", "neighbours", "p"], ["decision", "tree", "a"], ["random", "forest", "g"]];
            const needs = [["number target", "straight effects"], ["class target", "scaled columns"], ["scaled columns", "few, useful ones"], ["no scaling", "a depth limit"], ["no scaling", "many trees"]];
            m.forEach(([a, b, k], i) => {
                const x = 16 + i * 140;
                s += box(x, 40, 126, 58, k, 9, 1.8) + txt(x + 63, 65, a, C.text, 11.4) + txt(x + 63, 82, b, C.text, 11.4);
                s += box(x, 138, 126, 56, "s") + mid(x + 63, 162, needs[i][0], "w") + mid(x + 63, 180, needs[i][1], "w");
                s += seg(x + 63, 102, x + 63, 134, "s", "3 3");
            });
            s += arr(16, 24, 700, 24, "a") + note(16, 17, "simple, easy to read", "a") + note(700, 17, "flexible, harder to read", "a", "end");
            s += note(16, 128, "needs:", "");
            s += mid(360, 214, "Roughly ordered: the k of kNN and the depth of a tree also set how flexible it is", "");
            return s;
        }, "Start on the left; move right only when cross-validation says it helps", "g"),

        /* ---- 19. Inside Least Squares: Normal Equation, SVD & Solvers */
        "ml19-two-routes": diagram("Building XᵀX Squares the Condition Number", 270, () => {
            let s = card2(24, 82, 150, 62, "X: two columns", "true weights 3, 7", "b");
            s += card2(236, 24, 150, 52, "build XᵀX", "cond 4.3e+14", "r") + card2(428, 24, 110, 52, "solve", "digits lost", "r") + card2(580, 24, 116, 52, "[2.56, 7.44]", "✗ wrong", "r");
            s += card2(236, 150, 150, 52, "SVD of X", "cond 2.1e+07", "p") + card2(428, 150, 110, 52, "divide by S", "rotate back", "p") + card2(580, 150, 116, 52, "[3, 7]", "✓ correct", "g");
            s += arr(174, 100, 232, 60, "r") + arr(386, 50, 424, 50, "r") + arr(538, 50, 576, 50, "r");
            s += arr(174, 126, 232, 166, "g") + arr(386, 176, 424, 176, "g") + arr(538, 176, 576, 176, "g");
            s += note(236, 96, "normal equation", "r") + note(236, 137, "np.linalg.lstsq", "g");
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

        /* ---- 20. Regularisation: Ridge, Lasso & Elastic Net */
        "ml20-penalty-shapes": diagram("A Circle Shrinks, a Diamond Selects", 320, () => {
            const r = 0.7145, o = [348.3, -125.2];
            /* Points of equal squared error around the least-squares weights */
            const contour = (p) => {
                const d = [p[0] - o[0], p[1] - o[1]];
                const c = d[0] * d[0] + d[1] * d[1] + 2 * r * d[0] * d[1];
                const long = Math.sqrt(c / (1 - r) / 2), short = Math.sqrt(c / (1 + r) / 2);
                return Array.from({ length: 73 }, (_, i) => {
                    const t = (i / 72) * 2 * Math.PI, a = long * Math.cos(t), b = short * Math.sin(t);
                    return [o[0] + a + b, o[1] - a + b];
                });
            };
            const side = (x0, title, k, shape, sol, label) => {
                const c = plot(x0 + 22, 50, 300, 208, { xr: [-250, 500], yr: [-280, 240] });
                let s = mid(x0 + 172, 22, title, k, 11.4);
                s += c.hline(0, "s", "") + c.vline(0, "s", "") + c.label(495, 14, "area w", "", "end") + c.label(12, 225, "distance w");
                s += c.path(shape, k, "", 2.4) + c.path(contour(sol), "p", "", 1.6);
                s += c.dot(o[0], o[1], "p") + c.dot(sol[0], sol[1], "g", "", 6);
                s += c.label(18, -268, "dot: no penalty", "p");
                s += c.label(sol[0] + 14, sol[1] + 62, label, "g");
                return s;
            };
            const circle = Array.from({ length: 73 }, (_, i) => [225.4 * Math.cos((i / 72) * 2 * Math.PI), 225.4 * Math.sin((i / 72) * 2 * Math.PI)]);
            const diamond = [[208.8, 0], [0, 208.8], [-208.8, 0], [0, -208.8], [208.8, 0]];
            return side(0, "Ridge: Σ w² stays inside a circle", "b", circle, [223.6, -28.9], "(224, −29)")
                + side(362, "Lasso: Σ |w| stays inside a diamond", "a", diamond, [208.8, 0], "corner (209, 0)");
        }, "The first contour to touch the region wins. A corner on an axis means a weight of 0", "a"),
        "ml20-shrink": diagram("Ridge Divides a Weight, Lasso Subtracts From It", 320, () => {
            const c = plot(62, 34, 380, 196, { xr: [0, 300], yr: [0, 300], xl: "weight without penalty (z)", yl: "weight with penalty", xt: [40, 100, 200, 300], yt: [100, 200, 300] });
            let s = c.frame + c.fn((z) => z, "s", "5 4") + c.fn((z) => z / 2, "p") + c.path([[0, 0], [50, 0], [300, 250]], "a");
            s += c.vline(200, "s") + c.dot(200, 150, "a") + c.dot(200, 100, "p") + c.dot(40, 20, "p") + c.dot(40, 0, "r");
            s += c.label(208, 135, "150", "a") + c.label(208, 85, "100", "p") + c.label(34, 34, "20", "p", "end") + c.label(52, 10, "0", "r");
            s += c.label(192, 236, "no penalty", "", "end") + c.label(300, 266, "lasso", "a", "end") + c.label(296, 126, "ridge", "p", "end");
            s += card2(486, 40, 208, 48, "ridge: z × 8 / (8 + 8)", "200 → 100, 40 → 20", "p");
            s += card2(486, 112, 208, 48, "lasso: z − 50, not below 0", "200 → 150, 40 → 0", "a");
            s += card2(486, 184, 208, 48, "small weights", "only lasso reaches 0", "r");
            return s;
        }, "One standardised feature, 8 rows: ridge alpha = 8, lasso alpha = 50", "a"),
        "ml20-correlated": diagram("Twin Columns: Lasso Picks One, Ridge Shares", 300, () => {
            const bar = (x, v, k, label) => {
                const h = Math.max((v / 320.5) * 140, 2);
                return box(x, 208 - h, 62, h, k, 3) + mid(x + 31, 200 - h, v, k, 11) + mid(x + 31, 225, label, "", 9.8);
            };
            const group = (x, title, k, a, b, verdict) => panel(x, 14, 220, 232, title, k)
                + bar(x + 34, a, k, "area_m2") + bar(x + 124, b, b ? k : "r", "copy")
                + seg(x + 20, 208, x + 200, 208, "s") + mid(x + 110, 240, verdict, k, 9.8);
            return group(16, "Lasso alpha = 5", "a", 320.5, 0, "one kept, one dropped")
                + group(250, "Ridge alpha = 10", "b", 158.8, 158.8, "split evenly")
                + group(484, "ElasticNet alpha = 1", "g", 130, 130, "split, shrunk more");
        }, "A zero from Lasso means 'not needed next to its twin', not 'useless'", "a"),
        "ml20-tune-flow": diagram("Cross-Validation Picks Alpha Inside the Training Rows", 300, () => {
            let s = card2(18, 30, 190, 52, "training rows", "150 × 105 columns", "b");
            s += arr(212, 56, 254, 56, "s") + card2(258, 30, 180, 52, "StandardScaler", "one unit for all", "p");
            s += arr(442, 56, 484, 56, "s") + card2(488, 30, 214, 52, "LassoCV", "100 alphas × 5 folds", "p");
            s += arr(595, 86, 595, 112, "s");
            s += note(470, 128, "validation fold", "a", "end");
            ["val", "fit", "fit", "fit", "fit"].forEach((v, i) => { s += card(488 + i * 43, 116, 39, 28, v, i ? "b" : "a", 10); });
            s += mid(595, 162, "each fold takes one turn", "", 9.8);
            s += arr(595, 170, 595, 188, "s") + card2(488, 192, 214, 48, "lowest mean error", "alpha_ = 7.53", "g");
            s += arr(484, 216, 442, 216, "g") + card2(258, 192, 180, 48, "refit on all 150", "19 weights kept", "g");
            s += arr(254, 216, 212, 216, "g") + card2(18, 192, 190, 48, "test rows, once", "RMSE 71.3 EUR", "g");
            s += card2(18, 112, 190, 48, "no penalty", "test RMSE 112.2", "r");
            return s;
        }, "The test rows never help to choose alpha", "g"),

        /* ---- 21. Beyond Squared Error: GLMs, Robust & Quantile Regression */
        "ml21-link": diagram("A Log Link Turns Any Weighted Sum into a Positive Count", 300, () => {
            let s = card2(20, 44, 150, 56, "one flat", "1 km, balcony, 50 m2", "b");
            s += arr(174, 72, 210, 72);
            s += card2(214, 44, 150, 56, "weighted sum z", "z = 2.565", "p");
            s += arr(368, 72, 404, 72, "a");
            s += card2(408, 44, 120, 56, "exp(z)", "inverse link", "a");
            s += arr(532, 72, 568, 72, "g");
            s += card2(572, 44, 128, 56, "13.0", "expected requests", "g");
            const c = plot(214, 138, 314, 68, { xr: [-3, 3], yr: [0, 20], xl: "weighted sum z (any sign)", yl: "exp(z)", xt: [-3, 0, 3], yt: [0, 10, 20] });
            s += c.frame + c.fn(Math.exp, "a") + c.dot(2.565, Math.exp(2.565), "g") + c.dot(-2.5, Math.exp(-2.5), "b");
            s += note(554, 160, "z negative: still", "b") + note(554, 176, "above zero", "b") + note(554, 204, "z = 2.565: 13.0", "g");
            return s;
        }, "Counts and costs cannot go negative: predict exp(z), not z", "a"),
        "ml21-huber": diagram("One Typo Swings Least Squares but Not Huber", 320, () => {
            const c = plot(64, 28, 420, 200, { xr: [20, 130], yr: [0, 6000], xl: "area in m2", yl: "rent in EUR", xt: [30, 60, 90, 120], yt: [0, 2000, 4000, 6000] });
            const pts = [[30, 700], [45, 780], [50, 950], [62, 900], [70, 1150], [85, 1100], [120, 1450]];
            let s = c.frame + c.fn((a) => -2362 + 72.83 * a, "r") + c.fn((a) => 436 + 8.83 * a, "g");
            pts.forEach(([a, r]) => { s += c.dot(a, r, "b"); });
            s += c.ring(100, 5900, "r") + note(c.X(100) - 12, c.Y(5900) + 4, "typed 15000 ↑", "r", "end");
            s += card2(510, 46, 186, 50, "least squares (red)", "70 m2 → 2736 EUR", "r");
            s += card2(510, 112, 186, 50, "Huber (green)", "70 m2 → 1054 EUR", "g");
            s += card2(510, 178, 186, 50, "clean data", "70 m2 → 1064 EUR", "b");
            return s;
        }, "Squared loss has no cap on one row's pull; Huber loss does", "g"),
        "ml21-pinball": diagram("The Pinball Loss Is a Tilted V", 300, () => {
            const c = plot(64, 30, 400, 174, { xr: [-100, 100], yr: [0, 90], xl: "miss = real − predicted (EUR)", yl: "cost", xt: [-100, -50, 0, 50, 100], yt: [0, 45, 90] });
            let s = c.frame + c.fn((m) => (m > 0 ? 0.9 * m : -0.1 * m), "a") + c.fn((m) => Math.abs(m) / 2, "s", "5 4");
            s += c.dot(80, 72, "a") + c.dot(-80, 8, "a") + c.vline(0);
            s += note(c.X(74), c.Y(78), "72", "a", "end") + note(c.X(-80), c.Y(16), "8", "a", "middle");
            s += card2(500, 40, 196, 50, "80 EUR too low", "0.9 × 80 = 72", "a");
            s += card2(500, 104, 196, 50, "80 EUR too high", "0.1 × 80 = 8", "b");
            s += card2(500, 168, 196, 50, "dashed: q = 0.5", "both sides equal", "s");
            return s;
        }, "q = 0.9 makes low guesses costly, so the best guess sits high", "a"),

        /* ---- 22. Curves from Linear Models: Polynomials, Splines & Interactions */
        "ml22-linear-in-weights": diagram("A Curve Is Still a Weighted Sum of Columns", 260, () => {
            let s = "";
            s += card2(20, 82, 112, 52, "area 70", "raw feature", "b");
            s += arr(136, 98, 188, 68, "p") + arr(136, 118, 188, 148, "p");
            s += card2(192, 40, 126, 50, "70", "column: area", "b") + card2(192, 126, 126, 50, "4900", "column: area²", "p");
            s += arr(322, 65, 378, 65, "a") + arr(322, 151, 378, 151, "a");
            s += card2(382, 40, 138, 50, "× 11.51", "= 805.7", "a") + card2(382, 126, 138, 50, "× −0.01527", "= −74.8", "a");
            s += arr(524, 65, 578, 98, "g") + arr(524, 151, 578, 118, "g");
            s += card2(582, 82, 118, 52, "1076 EUR", "+ 345.1", "g");
            s += mid(255, 26, "new columns", "p") + mid(451, 26, "one weight each", "a") + mid(360, 202, "prediction = 345.1 + 11.51 × area − 0.01527 × area²", "w", 11);
            return s;
        }, "The model is linear in the weights; the curve comes from the columns", "a"),

        "ml22-feature-explosion": diagram("Eight Features Turn into 1,287 Columns at Degree 5", 280, () => {
            const c = plot(70, 34, 420, 160, { xr: [0.4, 4.6], yr: [0, 1400], yl: "columns", yt: [0, 500, 1000] });
            let s = c.frame;
            [[1, 9, "9", "b"], [2, 45, "45", "b"], [3, 165, "165", "a"], [4, 1287, "1,287", "r"]].forEach(([x, v, l, k]) => { s += c.bar(x, v, 0.55, k, l); });
            ["degree 1", "degree 2", "degree 3", "degree 5"].forEach((t, i) => { s += mid(c.X(i + 1), 210, t, "", 10); });
            s += card2(526, 52, 172, 50, "100 features", "degree 3: 176,851", "r") + card2(526, 122, 172, 50, "1M rows × 165", "about 1.3 GB", "a");
            return s;
        }, "Columns = C(features + degree, degree): raise the degree with care", "r"),

        "ml22-spline-basis": diagram("Each Flat Uses Only the Bumps Near Its Own Area", 300, () => {
            const c = plot(60, 30, 450, 180, { xr: [30, 120], yr: [0, 0.8], xl: "area in m2", yl: "column value", xt: [30, 50, 70, 90, 120], yt: [0, 0.2, 0.4, 0.6, 0.8] });
            const N = (u) => { const d = Math.abs(u); return d < 1 ? (4 - 6 * d * d + 3 * d * d * d) / 6 : d < 2 ? Math.pow(2 - d, 3) / 6 : 0; };
            const u = (a) => (a - 30) / 45;
            let s = c.frame + c.vline(70, "a") + c.vline(75, "s", "2 4");
            const cols = ["s", "b", "g", "p", "s"];
            [-1, 0, 1, 2, 3].forEach((centre, i) => { s += c.fn((a) => N(u(a) - centre), cols[i], i === 0 || i === 4 ? "4 3" : ""); });
            s += c.dot(70, N(u(70) - 0), "b") + c.dot(70, N(u(70) - 1), "g") + c.dot(70, N(u(70) - 2), "p");
            s += card2(530, 34, 166, 44, "bump 2: 0.228", "peaks at 30 m2", "b") + card2(530, 88, 166, 44, "bump 3: 0.655", "peaks at 75 m2", "g") + card2(530, 142, 166, 44, "bump 4: 0.117", "peaks at 120 m2", "p");
            s += note(530, 208, "bumps 1 and 5: 0 (dashed)") + note(c.X(70) - 6, 40, "70 m2", "a", "end");
            return s;
        }, "Knots 30, 75, 120 and degree 3: five columns that always add up to 1", "g"),

        "ml22-extrapolation": diagram("Past the Last Flat, the Three Settings Part Ways", 300, () => {
            const c = plot(70, 30, 470, 180, { xr: [40, 220], yr: [500, 5000], xl: "area in m2", yl: "predicted rent", xt: [40, 80, 138, 180, 220], yt: [1000, 2000, 3000, 4000, 5000] });
            const inside = [695, 807, 907, 989, 1074, 1177, 1290, 1394, 1479, 1566].map((v, i) => [40 + 10 * i, v]);
            const tail = (vals) => [[130, 1566]].concat(vals.map((v, i) => [140 + 10 * i, v]));
            let s = c.frame + c.area(138, 500, 220, 5000, "s") + c.vline(138, "s") + c.path(inside, "b", "", 2.6);
            s += c.path(tail([1656, 1656, 1656, 1656, 1656, 1656, 1656]), "g");
            s += c.path(tail([1682, 1812, 1941, 2071, 2201, 2330, 2460]), "a");
            s += c.path(tail([1683, 1857, 2115, 2484, 2994, 3670, 4541]), "r");
            s += c.label(150, 4600, "no training flats here", "", "start");
            s += card2(556, 40, 142, 44, "continue", "4541 at 200 m2", "r") + card2(556, 100, 142, 44, "linear", "2460 at 200 m2", "a") + card2(556, 160, 142, 44, "constant", "1656 at 200 m2", "g");
            return s;
        }, "Same fit inside the data; the extrapolation setting decides everything outside", "a"),

        "ml22-tree-or-columns": diagram("Columns Win When You Know the Rule, Trees When You Do Not", 300, () => {
            let s = panel(20, 14, 334, 228, "known rule: +8 per m2 in Centre", "a") + panel(366, 14, 334, 228, "unknown thresholds", "p");
            const bars = (x, list) => list.map(([label, v, k, tag], i) => {
                const y = 60 + i * 56, w = v;
                return note(x, y, label, "w") + box(x, y + 8, w, 22, k, 4) + note(x + w + 8, y + 23, `${v.toFixed(1)}${tag}`, k);
            }).join("");
            s += bars(36, [["linear, no products", 111.4, "s", ""], ["linear + products", 60.1, "g", " ← best"], ["gradient boosting", 65.8, "b", ""]]);
            s += bars(382, [["linear, no products", 118.1, "s", ""], ["linear + products", 108.6, "r", ""], ["gradient boosting", 69.9, "g", " ← best"]]);
            return s;
        }, "Test RMSE in EUR with 2,000 flats; the noise floor is about 60", "g"),

        /* ---- 23. Stochastic Gradient Descent & Online Learning */
        "ml23-one-update": diagram("One Flat Pulls the Line Towards Itself", 300, () => {
            const c = plot(60, 26, 300, 188, { xr: [20, 130], yr: [800, 1650], xl: "area in m2", yl: "rent in EUR", xt: [40, 70, 100], yt: [900, 1000, 1250, 1500] });
            let s = c.frame + c.line(20, 1000, 130, 1000, "s", "5 4") + c.line(20, 1100, 130, 1430, "a");
            s += c.line(100, 1000, 100, 1500, "r", "3 3", 1.4) + c.dot(100, 1500, "b", "", 6) + c.ring(100, 1340, "g");
            s += c.label(24, 960, "before: 1000", "") + c.label(24, 1180, "after", "a");
            s += c.label(103, 1530, "flat 1500", "b") + c.label(103, 1290, "1340", "g");
            s += card2(430, 30, 260, 40, "miss = 1000 − 1500 = −500", "x = (100 − 70) / 50 = 0.6", "r");
            s += arr(560, 74, 560, 92, "a");
            s += card2(430, 96, 260, 40, "w: 0 + 0.5 × 500 × 0.6 = 150", "slope moves by the feature's share", "a");
            s += card2(430, 148, 260, 40, "b: 1000 + 0.5 × 500 = 1250", "intercept moves by the whole step", "a");
            s += arr(560, 192, 560, 206, "g");
            s += card(430, 210, 260, 32, "new prediction 1340", "g");
            return s;
        }, "Step = eta × miss × feature, against the miss", "a"),
        "ml23-losses": diagram("A Wrong Answer Costs Differently Under Each Loss", 310, () => {
            const c = plot(60, 26, 390, 196, { xr: [-2, 2], yr: [0, 8], xl: "margin = y × score", yl: "loss", xt: [-2, -1, 0, 1, 2], yt: [0, 2, 4, 6, 8] });
            const hinge = (m) => Math.max(0, 1 - m);
            const log = (m) => Math.log(1 + Math.exp(-m));
            const mh = (m) => (m > -1 ? Math.max(0, 1 - m) ** 2 : -4 * m);
            let s = c.frame + c.vline(0, "s") + c.fn(hinge, "a") + c.fn(log, "b", "6 4") + c.fn(mh, "p");
            s += c.dot(-2, 8, "p") + c.dot(-2, 3, "a") + c.dot(-2, log(-2), "b");
            s += c.label(-1.88, 7.7, "8.0", "p") + c.label(-1.93, 3.55, "3.0", "a") + c.label(-1.93, 1.2, "2.1", "b");
            s += c.label(-0.9, 7, "← wrong", "r") + c.label(0.15, 7, "correct →", "g");
            s += card2(490, 40, 200, 46, "modified_huber", "solid purple: steepest", "p");
            s += card2(490, 100, 200, 46, "hinge", "amber: 0 from margin 1 on", "a");
            s += card2(490, 160, 200, 46, "log_loss", "dashed blue: never exactly 0", "b");
            return s;
        }, "The loss decides how hard a wrong row pulls on the weights", "p"),
        "ml23-scaling": diagram("Unscaled Columns Make the First Steps Explode", 280, () => {
            let s = panel(20, 14, 330, 206, "raw columns", "r") + panel(370, 14, 330, 206, "StandardScaler first", "g");
            s += card2(50, 54, 270, 40, "area 26, balcony 1, rent 670", "very different sizes", "b");
            s += arr(185, 98, 185, 112, "r");
            s += card2(50, 116, 270, 40, "step 0.01 × 670 × 26 = 174", "weight of area after 1 flat", "r");
            s += arr(185, 160, 185, 174, "r");
            s += card(50, 178, 270, 30, "update 3: weight 670,994 ← diverges", "r", 11);
            s += card2(400, 54, 270, 40, "every column: mean 0, sd 1", "one eta suits all", "b");
            s += arr(535, 98, 535, 112, "g");
            s += card2(400, 116, 270, 40, "step 0.01 × 670 × −1.63 = −10.9", "weight of area after 1 flat", "g");
            s += arr(535, 160, 535, 174, "g");
            s += card(400, 178, 270, 30, "full fit: test RMSE 70 EUR ✓", "g", 11);
            return s;
        }, "Fit the scaler on training rows only, then feed SGD", "g"),
        "ml23-schedules": diagram("Schedules Differ in How Fast the Step Shrinks", 300, () => {
            const c = plot(70, 28, 390, 184, { xr: [0, 4], yr: [0, 0.012], xl: "updates made (t)", yl: "eta", yt: [0, 0.005, 0.01] });
            let s = c.frame;
            ["1", "10", "100", "1,000", "10,000"].forEach((t, i) => { s += seg(c.X(i), 212, c.X(i), 216, "s") + mid(c.X(i), 227, t, "", 9.4); });
            s += c.fn(() => 0.01, "g") + c.fn((l) => 0.01 / Math.pow(10, l * 0.25), "a");
            s += c.dot(4, 0.01, "g") + c.dot(4, 0.001, "a") + c.dot(2, 0.01 / Math.pow(100, 0.25), "a");
            s += c.label(3.95, 0.0107, "0.0100", "g", "end") + c.label(3.95, 0.0018, "0.0010", "a", "end") + c.label(2.05, 0.0038, "0.0032", "a");
            s += card2(490, 40, 200, 46, "constant", "green: eta0 = 0.01 forever", "g");
            s += card2(490, 100, 200, 46, "invscaling", "amber: eta0 / t^0.25", "a");
            s += card2(490, 160, 200, 46, "optimal", "off this chart: starts at 10", "r");
            return s;
        }, "Shrinking steps settle down; constant steps keep reacting to new data", "a"),
        "ml23-stream": diagram("A Stream Passes Through Memory One Chunk at a Time", 270, () => {
            let s = card2(20, 40, 130, 56, "file on disk", "10,000 flats", "s");
            s += arr(154, 68, 178, 68, "b") + card2(182, 40, 130, 56, "one chunk", "500 rows in RAM", "b");
            s += arr(316, 68, 340, 68, "p") + card2(344, 40, 160, 56, "scaler.partial_fit", "then transform", "p");
            s += arr(508, 68, 532, 68, "a") + card2(536, 40, 164, 56, "model.partial_fit", "weights are kept", "a");
            s += curve("M 618 100 C 618 140, 247 140, 247 102", "a", "6 4") + mid(432, 148, "drop the chunk, read the next one", "a");
            s += note(20, 186, "test RMSE:", "w");
            [["after chunk 1", "298", "r"], ["after chunk 2", "124", "a"], ["after chunk 3", "76", "a"], ["after chunk 20", "67", "g"]].forEach(([l, v, k], i) => {
                s += card2(112 + i * 150, 164, 132, 44, `${v} EUR`, l, k);
            });
            return s;
        }, "Memory holds one chunk and one set of weights, whatever the file size", "b"),

        /* ---- 24. Support Vector Machines & the Kernel Trick */
        "ml24-street": diagram("Only the Flats on the Kerbs Hold the Street", 340, () => {
            const c = plot(70, 34, 290, 222, { xr: [0, 6], yr: [0, 6], xl: "photo score", yl: "price score", xt: [0, 2, 4, 6], yt: [0, 2, 4, 6] });
            let s = c.frame + c.line(0, 5, 5, 0, "a") + c.line(0, 3, 3, 0, "s", "5 4") + c.line(1, 6, 6, 1, "s", "5 4");
            s += c.ring(2, 1, "a", "", 10) + c.ring(4, 3, "a", "", 10);
            [[1, 1], [2, 1], [1, 2]].forEach(([x, y]) => { s += c.ring(x, y, "b"); });
            [[4, 3], [5, 4], [4, 5]].forEach(([x, y]) => { s += c.dot(x, y, "g", "", 6); });
            s += card2(430, 40, 260, 40, "boundary f = 0", "photo + price = 5", "a");
            s += card2(430, 94, 260, 40, "kerbs f = −1 and +1", "photo + price = 3 and 7 (dashed)", "s");
            s += card2(430, 148, 260, 40, "width 2.83", "2 / √(0.5² + 0.5²)", "p");
            s += card2(430, 202, 260, 40, "ringed: support vectors", "(2,1) slow ○ and (4,3) fast ●", "g");
            return s;
        }, "Delete any flat that is off the kerbs and the street stays where it is", "a"),
        "ml24-hinge": diagram("The Hinge Loss Is Zero Once a Flat Is Safely Across", 310, () => {
            const c = plot(80, 34, 380, 190, { xr: [-1, 2.5], yr: [0, 2.2], xl: "margin value y · f(x)", yl: "loss", xt: [-1, 0, 1, 2], yt: [0, 1, 2] });
            let s = c.frame + c.vline(0, "r") + c.vline(1, "s") + c.path([[-1, 2], [1, 0], [2.5, 0]], "a");
            s += c.dot(-0.5, 1.5, "r", "1.5 wrong side") + c.dot(0, 1, "p", "1.0 on the line") + c.dot(1, 0, "g") + c.dot(2, 0, "g");
            s += c.label(1.04, 0.22, "0 on kerb", "g") + c.label(1.85, 0.22, "0 safe", "g");
            s += card2(500, 46, 190, 46, "y · f < 0", "wrong: loss above 1", "r");
            s += card2(500, 106, 190, 46, "0 to 1", "inside street: pays", "p");
            s += card2(500, 166, 190, 46, "1 or more", "outside: free", "g");
            return s;
        }, "Loss = max(0, 1 − y · f): safe rows cost nothing, so they do not shape the model", "a"),
        "ml24-lift": diagram("Adding x² Turns an Impossible Cut into One Straight Line", 330, () => {
            let s = panel(16, 14, 310, 262, "one column: x", "r");
            const a = plot(50, 74, 250, 150, { xr: [-5, 5], yr: [0, 2], xl: "x = (area − 70) / 10", xt: [-4, -2, 0, 2, 4] });
            s += a.frame;
            [-4, -3, 3, 4].forEach((v) => { s += a.ring(v, 0.5, "b"); });
            [-1, 0, 1].forEach((v) => { s += a.dot(v, 0.5, "g", "", 6); });
            s += mid(171, 80, "● fast sits between ○ slow", "w") + mid(171, 100, "no single cut works", "r");
            s += panel(394, 14, 310, 262, "two columns: x and x²", "g");
            const c = plot(430, 66, 250, 158, { xr: [-5, 5], yr: [0, 18], xl: "x", yl: "x²", xt: [-4, -2, 0, 2, 4], yt: [0, 5, 10, 15] });
            s += c.frame + c.hline(5, "a", "");
            [-4, -3, 3, 4].forEach((v) => { s += c.ring(v, v * v, "b"); });
            [-1, 0, 1].forEach((v) => { s += c.dot(v, v * v, "g", "", 6); });
            s += c.label(-1.6, 7, "cut: x² = 5", "a");
            s += arr(334, 145, 386, 145, "a") + mid(360, 134, "add x²", "a");
            return s;
        }, "A kernel gets this effect without ever building the new column", "a"),
        "ml24-gamma": diagram("A Large gamma Makes Similarity Vanish a Short Way Off", 310, () => {
            const c = plot(70, 34, 390, 188, { xr: [0, 4], yr: [0, 1.05], xl: "distance d between two scaled flats", yl: "similarity", xt: [0, 1, 2, 3, 4], yt: [0, 0.5, 1] });
            let s = c.frame + c.fn((d) => Math.exp(-0.1 * d * d), "g") + c.fn((d) => Math.exp(-d * d), "a") + c.fn((d) => Math.exp(-10 * d * d), "r") + c.vline(1, "s");
            s += c.dot(1, 0.905, "g") + c.dot(1, 0.368, "a") + c.dot(1, 0.00005, "r");
            s += c.label(2.6, 0.68, "gamma 0.1", "g") + c.label(1.55, 0.24, "gamma 1", "a") + c.label(0.08, 0.1, "10", "r");
            s += note(494, 54, "at distance d = 1:", "w");
            s += card2(494, 66, 196, 42, "0.90", "gamma 0.1: reaches far", "g");
            s += card2(494, 120, 196, 42, "0.37", "gamma 1: fading", "a");
            s += card2(494, 174, 196, 42, "0.00005", "gamma 10: own island", "r");
            return s;
        }, "K = exp(−gamma · d²): large gamma memorises, small gamma smooths", "a"),
        "ml24-tube": diagram("SVR Ignores Every Miss Inside the Tube", 330, () => {
            const c = plot(70, 34, 420, 208, { xr: [20, 130], yr: [500, 1700], xl: "area in m2", yl: "rent in EUR", xt: [30, 50, 70, 100, 120], yt: [700, 1100, 1500] });
            const f = (a) => 419 + 9.21 * a;
            let s = c.frame + c.fn(f, "a") + c.fn((a) => f(a) + 80, "s", "5 4") + c.fn((a) => f(a) - 80, "s", "5 4");
            [[30, 700], [45, 780], [50, 950], [120, 1450]].forEach(([a, r]) => { s += c.dot(a, r, "g"); });
            [[62, 900, 10], [70, 1150, 6], [85, 1100, 22], [100, 1500, 80]].forEach(([a, r, x]) => {
                s += c.line(a, r, a, f(a) + Math.sign(r - f(a)) * 80, "r", "", 2.4) + c.dot(a, r, "r") + (a === 70 ? c.label(a - 2, r + 25, "+" + x, "r", "end") : c.label(a + 2, r + (r > f(a) ? 25 : -75), "+" + x, "r"));
            });
            s += card2(510, 46, 186, 46, "line", "419 + 9.21 × area", "a");
            s += card2(510, 110, 186, 46, "4 inside ±80", "loss 0", "g");
            s += card2(510, 174, 186, 46, "4 outside", "pay 10 + 6 + 22 + 80", "r");
            return s;
        }, "epsilon-insensitive loss: only the part of a miss beyond epsilon counts", "a"),

        /* ---- 25. Kernel Ridge, Gaussian Processes & Kernel Approximation */
        "ml25-krr-path": diagram("One Rent Is a Weighted Sum of Similarities", 290, () => {
            let s = card2(20, 100, 110, 56, "new flat", "85 m2", "b");
            const rows = [[20, "30 m2 flat", "0.049 × −380.6", "−18.5"], [100, "70 m2 flat", "0.799 × 92.1", "73.5"], [180, "120 m2 flat", "0.294 × 311.4", "91.5"]];
            rows.forEach(([y, name, calc, part], i) => {
                s += arr(134, 128, 186, y + 25, "a") + card2(190, y, 140, 50, name, "similarity × weight", "p");
                s += arr(334, y + 25, 356, y + 25, "a") + card2(360, y, 130, 50, part, calc, i === 1 ? "a" : "s");
                s += arr(494, y + 25, 536, 128, "a");
            });
            s += card2(540, 100, 160, 56, "1246.5 EUR", "146.5 + mean 1100", "g");
            return s;
        }, "Cost of one prediction: one similarity for every stored training flat", "a"),
        "ml25-gp-band": diagram("The Band Is Narrow Among the Flats, Wide Beyond Them", 330, () => {
            const AREA = [30, 45, 50, 62, 70, 85, 100, 120], RENT = [700, 780, 950, 900, 1150, 1100, 1500, 1450], M = 1066.25;
            const sim = (a, b) => 62500 * Math.exp(-((a - b) ** 2) / 1250);
            const solve = (A, b) => {
                const m = A.map((r, i) => [...r, b[i]]);
                for (let c = 0; c < b.length; c++) for (let r = 0; r < b.length; r++) {
                    if (r === c) continue;
                    const f = m[r][c] / m[c][c];
                    m[r] = m[r].map((v, j) => v - f * m[c][j]);
                }
                return m.map((r, i) => r[b.length] / r[i]);
            };
            const K = AREA.map((a, i) => AREA.map((b, j) => sim(a, b) + (i === j ? 6400 : 0)));
            const w = solve(K, RENT.map((v) => v - M));
            const at = (x) => {
                const k = AREA.map((a) => sim(a, x)), v = solve(K, k);
                return [M + k.reduce((t, q, i) => t + q * w[i], 0), Math.sqrt(68900 - k.reduce((t, q, i) => t + q * v[i], 0))];
            };
            const c = plot(70, 24, 480, 200, { xr: [20, 230], yr: [400, 1800], xl: "area in m2", yl: "rent in EUR", xt: [30, 70, 120, 160, 220], yt: [600, 1000, 1400, 1800] });
            let s = c.frame + c.hline(M, "s") + c.fn((x) => at(x)[0], "a");
            s += c.fn((x) => at(x)[0] + 2 * at(x)[1], "g", "6 4") + c.fn((x) => at(x)[0] - 2 * at(x)[1], "g", "6 4");
            AREA.forEach((a, i) => { s += c.dot(a, RENT[i], "b"); });
            s += c.ring(70, at(70)[0], "a") + c.ring(220, at(220)[0], "r");
            s += card2(566, 44, 140, 46, "70 m2: 1048", "std 95", "g") + card2(566, 106, 140, 46, "220 m2: 1066", "std 262 ← unsure", "r");
            s += note(566, 180, "dashed: ± 2 std", "g") + note(566, 198, "solid: mean", "a");
            return s;
        }, "Far from all data the mean returns to 1066 and the std to its prior value 262", "g"),
        "ml25-kernel-shapes": diagram("A Kernel Says How Fast Similarity Fades", 300, () => {
            const c = plot(70, 24, 420, 180, { xr: [0, 3], yr: [0, 1], xl: "distance ÷ length-scale", yl: "similarity", xt: [0, 1, 2, 3], yt: [0, 0.5, 1] });
            let s = c.frame + c.vline(1, "s");
            s += c.fn((d) => Math.exp(-d * d / 2), "g") + c.fn((d) => (1 + Math.sqrt(3) * d) * Math.exp(-Math.sqrt(3) * d), "a") + c.fn((d) => Math.exp(-d), "p");
            s += c.dot(1, 0.607, "g") + c.dot(1, 0.483, "a") + c.dot(1, 0.368, "p");
            s += card2(530, 34, 170, 46, "RBF: 0.61", "very smooth curves", "g") + card2(530, 94, 170, 46, "Matern 1.5: 0.48", "rougher curves", "a") + card2(530, 154, 170, 46, "Matern 0.5: 0.37", "jagged curves", "p");
            return s;
        }, "Rougher kernels lose similarity faster at short range", "p"),
        "ml25-approx": diagram("Swap the Huge Table for a Few Columns", 280, () => {
            let s = card2(20, 90, 140, 56, "100,000 flats", "4 features", "b");
            s += arr(164, 104, 236, 56, "r") + arr(164, 132, 236, 182, "g");
            s += card2(240, 24, 200, 60, "exact kernel table", "100,000 × 100,000", "r");
            s += card2(240, 154, 200, 60, "feature map", "100,000 × 100 columns", "g");
            s += arr(444, 54, 496, 54, "r") + arr(444, 184, 496, 184, "g");
            s += card2(500, 24, 190, 60, "80 GB", "out of memory", "r");
            s += card2(500, 154, 190, 60, "80 MB", "then a linear model", "g");
            s += mid(340, 116, "Nystroem: similarity to 100 landmarks") + mid(340, 132, "RBFSampler: 100 random waves");
            return s;
        }, "Memory grows with n × n for the exact kernel, only with n × m for a map", "g"),

        /* ---- 26. Naive Bayes & Discriminant Analysis */
        "ml26-diagonal": diagram("The Signal Sits Between Columns, Not in Any One", 300, () => {
            /* 36 training flats: [usual rent for such a flat, asked rent, rented] */
            const d = [[741,660,1],[782,730,1],[1522,1440,1],[1381,1420,0],[1011,900,1],[814,700,1],[1276,1280,0],[1492,1420,1],[1213,1320,0],[764,790,1],[1624,1740,0],[1622,1640,0],[1411,1420,1],[1549,1560,0],[596,710,0],[1020,960,0],[994,900,1],[811,820,0],[1054,1040,0],[1130,1290,0],[1389,1350,1],[592,670,0],[1005,1080,0],[1200,1220,1],[968,910,0],[1619,1550,1],[712,710,0],[459,500,0],[1648,1840,0],[997,1000,0],[1383,1420,1],[1128,1100,0],[1144,1130,0],[715,770,0],[1438,1450,0],[1089,1150,0]];
            const a = plot(92, 56, 250, 150, { xr: [400, 1900], yr: [0, 3], xl: "asked rent in EUR", xt: [500, 1000, 1500] });
            const b = plot(442, 56, 250, 150, { xr: [-180, 220], yr: [0, 3], xl: "asked − usual rent", xt: [-100, 0, 100, 200] });
            let s = a.frame + b.frame + b.vline(0, "s");
            d.forEach(([u, r, y], i) => {
                const lvl = (y ? 2 : 1) + ((i * 7) % 9 - 4) * 0.07;
                s += a.dot(r, lvl, y ? "g" : "b", "", 3.6) + b.dot(r - u, lvl, y ? "g" : "b", "", 3.6);
            });
            s += note(84, a.Y(2) + 3, "rented", "g", "end") + note(84, a.Y(1) + 3, "not rented", "b", "end");
            s += note(434, b.Y(2) + 3, "rented", "g", "end", 9.4) + note(434, b.Y(1) + 3, "not rented", "b", "end", 9.4);
            s += mid(217, 28, "one column: the groups overlap", "r", 11) + mid(567, 28, "rent against usual rent: they shift", "g", 11);
            s += mid(217, 46, "averages 1140 and 1100") + mid(567, 46, "averages −62 and +37");
            return s;
        }, "Naive Bayes reads one column at a time, so it cannot see the gap", "a"),
        "ml26-word-odds": diagram("Every Word Multiplies the Odds of a Scam", 230, () => {
            let s = "";
            const steps = [["prior", "odds 1.00", "6 vs 6", "s"], ["cheap", "× 4.77", "odds 4.77", "r"], ["deposit", "× 0.95", "odds 4.54", "b"], ["today", "× 3.81", "odds 17.3", "r"]];
            steps.forEach(([a, b, c, k], i) => {
                const x = 16 + i * 140;
                s += card2(x, 56, 112, 48, a, b, k) + mid(x + 56, 126, c, "w", 11);
                s += arr(x + 115, 80, x + 137, 80, "a");
            });
            s += card2(576, 52, 128, 56, "94.5% scam", "17.3 / 18.3", "g");
            s += mid(226, 34, "above 1: speaks for scam", "r") + mid(366, 152, "below 1: speaks a little for genuine", "b");
            return s;
        }, "Multiply one ratio per word, then turn the odds into a probability", "a"),
        "ml26-covariance": diagram("Three Models, Three Ideas of a Class Shape", 260, () => {
            let s = "";
            const oval = (cx, cy, rx, ry, rot, k) =>
                `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` +
                `<circle cx="${cx}" cy="${cy}" r="3.5" fill="${P[k][0]}"/>`;
            s += panel(16, 14, 218, 194, "GaussianNB", "s") + oval(87, 110, 28, 46, 0, "b") + oval(167, 118, 48, 25, 0, "a");
            s += mid(125, 182, "never tilted", "w") + mid(125, 198, "own spread per class");
            s += panel(251, 14, 218, 194, "LDA", "p") + oval(322, 116, 56, 24, -35, "b") + oval(398, 108, 56, 24, -35, "a");
            s += seg(332, 58, 388, 166, "g", "", 2.2);
            s += mid(360, 182, "same oval, shifted", "w") + mid(360, 198, "straight boundary");
            s += panel(486, 14, 218, 194, "QDA", "g") + oval(554, 112, 56, 19, -45, "b") + oval(638, 116, 34, 42, 20, "a");
            s += `<path d="M 580 56 Q 612 106 590 162" fill="none" stroke="${P.g[0]}" stroke-width="2.2"/>`;
            s += mid(595, 182, "own oval per class", "w") + mid(595, 198, "curved boundary");
            return s;
        }, "More freedom in the shape means more values to estimate", "p"),
        "ml26-equal-means": diagram("Same Average, Different Spread: Two Cut Points", 290, () => {
            const c = plot(70, 30, 440, 170, { xr: [-300, 300], yr: [0, 8], xl: "rent minus usual rent, EUR", xt: [-200, -93, 0, 97, 200], yl: "class size × density" });
            const pdf = (m, sd, w) => (x) => w * Math.exp(-0.5 * ((x - m) / sd) ** 2) / (sd * 2.5066) * 1000;
            let s = c.area(-93, 0, 97, 8, "b") + c.frame;
            s += c.fn(pdf(1.8, 40.2, 0.75), "b", "", 160) + c.fn(pdf(-4.6, 200.9, 0.25), "r", "", 160) + c.vline(-93, "a") + c.vline(97, "a");
            s += c.label(48, 6, "genuine: narrow", "b") + c.label(150, 1.4, "scam: wide", "r");
            s += card2(540, 44, 164, 48, "QDA", "scam outside −93..97", "g") + card2(540, 108, 164, 48, "LDA", "one width: no cut here", "r");
            s += mid(622, 184, "shaded: genuine", "b");
            return s;
        }, "A difference in spread is invisible to a shared covariance", "g"),

        /* ---- 27. Multiclass, Multilabel, Multi-Output & Few Labels */
        "ml27-target-shapes": diagram("Five Shapes of y, Read by type_of_target", 318, () => {
            let s = mid(100, 22, "the question", "b") + mid(340, 22, "example y", "p") + mid(580, 22, "type_of_target says", "g");
            const rows = [
                ["rented in 7 days?", "[1, 0]", "binary"],
                ["which price band?", "[standard, budget, premium]", "multiclass"],
                ["which tags?", "[[1,0,1], [0,0,0]]", "multilabel-indicator"],
                ["district and heating?", "[[East,gas], [West,electric]]", "multiclass-multioutput"],
                ["rent and deposit?", "[[950.5, 1900], [700, 1500.5]]", "continuous-multioutput"],
            ];
            rows.forEach(([q, y, t], i) => {
                const top = 34 + i * 45;
                s += card(16, top, 168, 34, q, "b", 10.8) + arr(188, top + 17, 224, top + 17) + card(228, top, 224, 34, y, "p", 10.4) +
                    arr(456, top + 17, 492, top + 17) + card(496, top, 208, 34, t, "g", 10.8);
            });
            return s;
        }, "The name decides how a classifier treats y. Print it before the first fit."),
        "ml27-three-strategies": diagram("One Flat, Three Ways to Pick a Price Band", 334, () => {
            let s = card(250, 8, 220, 30, "flat: 119 m2, 2.5 km", "b");
            const cols = [
                [16, "Softmax: 1 model", ["scores -4.24 / 1.99 / 2.25", "e^score, divide by sum", "0.001 / 0.436 / 0.563"]],
                [250, "One-vs-rest: 3 models", ["yes/no probability each", "0.002 / 0.436 / 0.802", "rescaled: highest 0.647"]],
                [484, "One-vs-one: 3 duels", ["premium beats budget", "standard beats budget", "standard beats premium"]],
            ];
            cols.forEach(([x, title, lines], i) => {
                s += arr(360 + (i - 1) * 60, 40, x + 110, 56);
                s += panel(x, 60, 220, 170, title, "p");
                lines.forEach((l, j) => (s += card(x + 10, 100 + j * 42, 200, 32, l, j === 2 ? "a" : "b", 10.4)));
                s += arr(x + 110, 232, x + 110, 244, "g") + card(x + 30, 246, 160, 28, i === 2 ? "standard (2 votes)" : "standard", "g");
            });
            return s;
        }, "Order: budget / premium / standard. Same answer here, not on every flat.", "a"),
        "ml27-chain": diagram("A Chain Passes Each Answer Forward", 300, () => {
            let s = panel(16, 12, 336, 232, "Independent: MultiOutputClassifier", "b") + panel(368, 12, 336, 232, "Chain: ClassifierChain", "a");
            const tags = ["family?", "budget?", "fast?"];
            tags.forEach((t, i) => {
                const y = 56 + i * 62;
                s += card(32, y, 110, 34, "flat features", "b", 10.4) + arr(146, y + 17, 214, y + 17, "b") + card(218, y, 116, 34, t, "g");
                s += card(384, y, 110, 34, i === 0 ? "features" : i === 1 ? "+ family" : "+ family, budget", i === 0 ? "b" : "a", 10.4) + arr(498, y + 17, 566, y + 17, "a") + card(570, y, 116, 34, t, "g");
                if (i < 2) s += curve(`M 570 ${y + 30} C 530 ${y + 46}, 510 ${y + 44}, 480 ${y + 58}`, "a", "4 4");
            });
            return s;
        }, "A chain can use links between labels. On Nestly: 1 more flat fully right in 50."),
        "ml27-averaging": diagram("One Model, Three Averages", 300, () => {
            const c = plot(70, 30, 420, 170, { xr: [0.4, 3.6], yr: [0, 1], yl: "F1 score", yt: [0, 0.5, 1] });
            let s = c.frame + c.bar(1, 0.826, 0.6, "b", "0.826") + c.bar(2, 0.76, 0.6, "b", "0.760") + c.bar(3, 0.004, 0.6, "r", "0.000");
            [["budget, 21 flats", 1], ["standard, 25 flats", 2], ["premium, 4 flats", 3]].forEach(([l, x]) => (s += mid(c.X(x), 216, l, x === 3 ? "r" : "")));
            s += card2(520, 36, 184, 44, "micro 0.760", "38 of 50 right", "b") + card2(520, 94, 184, 44, "weighted 0.727", "weights 21, 25, 4", "a") + card2(520, 152, 184, 44, "macro 0.529", "each class counts 1/3", "r");
            return s;
        }, "A class that is never predicted shows up fully only in the macro average."),
        "ml27-self-training": diagram("Self-Training Feeds Its Own Guesses Back", 280, () => {
            let s = card2(20, 40, 180, 52, "6 labelled rows", "194 are -1", "b") + arr(204, 66, 266, 66) + card2(270, 40, 180, 52, "fit classifier", "predict_proba", "p") +
                arr(454, 66, 516, 66) + card2(520, 40, 180, 52, "probability > 0.75?", "none new: stop", "p");
            s += arr(610, 96, 610, 146, "g") + note(618, 126, "yes", "g") + card2(520, 150, 180, 52, "add pseudo-labels", "159 rows, 19 wrong", "r");
            s += arr(516, 176, 454, 176, "a") + card2(270, 150, 180, 52, "bigger training set", "6 + 159 rows", "a") + arr(360, 146, 360, 98, "a");
            s += note(372, 126, "fit again", "a");
            return s;
        }, "Wrong sure guesses become training data. Compare with the supervised baseline.", "r"),
        "ml27-label-graph": diagram("A Label Travels from Neighbour to Neighbour", 270, () => {
            const xs = [70, 205, 340, 475, 610];
            const heads = ["labelled", "round 1", "round 2", "round 3", "round 4"];
            const counts = ["6 known", "30 reached", "68 reached", "106 reached", "144 reached"];
            const nodes = {}, edges = [];
            xs.forEach((x, i) => {
                nodes["a" + i] = [x, 86, i ? "A?" : "A", i ? "a" : "g"];
                nodes["b" + i] = [x + 30, 146, i ? "A?" : "A", i ? "a" : "g"];
                edges.push(["a" + i, "b" + i]);
                if (i) edges.push(["a" + (i - 1), "a" + i, "a"], ["b" + (i - 1), "b" + i, "a"]);
            });
            let s = net(nodes, edges, false, 17);
            xs.forEach((x, i) => (s += mid(x + 15, 36, heads[i], i ? "a" : "g", 11) + mid(x + 15, 196, counts[i], "w")));
            return s;
        }, "Counts: the 7-neighbour graph of question 4. Far rows need more rounds.", "a"),

        /* ---- 28. Decision Tree Internals: CART, Pruning & Missing Values */
        "ml28-split-scan": diagram("One Sorted Pass Scores Every Threshold", 300, () => {
            const c = plot(76, 30, 420, 168, { xr: [30, 118], yr: [0, 60000], xl: "threshold on area in m2", yl: "weighted MSE after the split", yt: [0, 20000, 40000, 60000] });
            const scores = [[37.5, 55936], [47.5, 39619], [56, 35700], [66, 20459], [77.5, 26790], [92.5, 19406], [110, 54061]];
            let s = c.frame;
            scores.forEach(([t, v]) => { s += c.bar(t, v, 6.4, t === 92.5 ? "g" : "b", String(v)) + mid(c.X(t), 213, t, t === 92.5 ? "g" : "", 9.4); });
            s += card2(528, 40, 168, 46, "before any split", "MSE 75098", "s");
            s += card2(528, 100, 168, 46, "areas sorted", "one pass, 7 midpoints", "a");
            s += card2(528, 160, 168, 46, "chosen ← lowest", "area_m2 <= 92.5", "g");
            return s;
        }, "Move one flat at a time from right to left child, update sums, keep the lowest score", "a"),

        "ml28-missing-side": diagram("The Split Tries the Missing Flat on Both Sides", 290, () => {
            let s = card(240, 14, 240, 32, "area_m2 <= 92.5 ?", "p") + mid(360, 62, "one flat of 1450 EUR has no area", "a");
            s += panel(24, 76, 326, 156, "try: missing goes LEFT", "r");
            s += card2(40, 118, 140, 50, "left: 7 flats", "6 small + missing", "r") + card2(194, 118, 140, 50, "right: 1 flat", "1500", "s");
            s += mid(187, 192, "weighted MSE 48221", "r", 12) + mid(187, 214, "rejected: mixes cheap and dear", "r");
            s += panel(370, 76, 326, 156, "try: missing goes RIGHT", "g");
            s += card2(386, 118, 140, 50, "left: 6 flats", "700 to 1150", "s") + card2(540, 118, 140, 50, "right: 2 flats", "1500 + missing", "g");
            s += mid(533, 192, "weighted MSE 19406", "g", 12) + mid(533, 214, "chosen ← stored in the node", "g");
            return s;
        }, "The winning side is saved as missing_go_to_left and reused at prediction time", "g"),

        "ml28-weakest-link": diagram("The Weakest Link Is Cut First", 320, () => {
            let s = card2(270, 12, 180, 44, "area <= 92.5", "alpha_eff 24743", "b");
            s += card2(130, 86, 180, 44, "area <= 66", "alpha_eff 9269", "b") + card(470, 92, 110, 32, "1475", "s");
            s += card2(30, 160, 180, 44, "area <= 47.5", "4278 ← cut first", "r") + card(280, 166, 110, 32, "1125", "s");
            s += card(20, 236, 90, 28, "740", "r") + card(130, 236, 90, 28, "925", "r");
            s += arr(320, 58, 250, 82) + arr(400, 58, 500, 88) + arr(180, 132, 130, 156) + arr(260, 132, 320, 162);
            s += arr(90, 206, 68, 232, "r") + arr(150, 206, 172, 232, "r");
            s += note(466, 182, "R(node) = MSE × flats / 8", "p") + note(466, 204, "one leaf 4834, branch 556", "r") + note(466, 226, "(4834 − 556) / 1 = 4278", "r") + note(466, 248, "next round: 14259", "a");
            return s;
        }, "Cut the branch that removes the least error per extra leaf, then compute again", "r"),

        "ml28-tree-arrays": diagram("A Tree Is Stored as Parallel Arrays", 320, () => {
            const hl = { 0: "a", 1: "a", 3: "a", 6: "g" };
            let s = mid(70, 40, "node", "w", 11);
            const rows = [
                ["children_left", [1, 3, -1, 5, -1, -1, -1]],
                ["children_right", [2, 4, -1, 6, -1, -1, -1]],
                ["threshold", [92.5, 66, "-2", 47.5, "-2", "-2", "-2"]],
                ["value", [1066, 930, 1475, 832.5, 1125, 740, 925]],
            ];
            [0, 1, 2, 3, 4, 5, 6].forEach((i) => { s += mid(180 + i * 74 + 34, 40, i, hl[i] || "", 11); });
            rows.forEach(([name, vals], r) => {
                const y = 52 + r * 40;
                s += note(20, y + 20, name, "w");
                s += cells(vals, 180, y, 74, { k: "s", hl, h: 32 });
            });
            s += card2(20, 222, 150, 44, "missing area", "miss_left 1, 1, 0", "p") + arr(174, 244, 206, 244, "p");
            s += card(210, 228, 80, 32, "node 0", "a") + arr(292, 244, 332, 244, "a") + card(336, 228, 80, 32, "node 1", "a");
            s += arr(418, 244, 458, 244, "a") + card(462, 228, 80, 32, "node 3", "a") + arr(544, 244, 584, 244, "g") + card(588, 228, 108, 32, "leaf 6: 925", "g");
            return s;
        }, "Index i in every array is node i; -1 means no child, -2 means unused", "a"),

        /* ---- 29. Bagging, Random Forests & Extra-Trees in Depth */
        "ml29-floor": diagram("Less Alike Trees Have a Lower Floor", 330, () => {
            const c = plot(70, 30, 440, 210, { xr: [0, 100], yr: [0, 160], xl: "number of trees", yl: "spread of the average, EUR", xt: [1, 25, 50, 75, 100], yt: [0, 40, 80, 120, 160] });
            const f = (s, r) => (n) => (n < 1 ? Infinity : s * Math.sqrt(r + (1 - r) / n));
            let s = c.frame + c.hline(44, "a") + c.hline(38, "g");
            s += c.fn(f(99.8, 0.196), "a", "", 200) + c.fn(f(149.1, 0.065), "g", "", 200);
            s += c.dot(100, 45, "a") + c.dot(100, 41, "g");
            s += card2(540, 40, 156, 50, "all 5 features", "ρ 0.196, floor 44", "a");
            s += card2(540, 108, 156, 50, "2 features", "ρ 0.065, floor 38", "g");
            s += card2(540, 176, 156, 50, "at 100 trees", "45 vs 41 EUR", "b");
            return s;
        }, "Floor = σ·√ρ. More trees cannot pass it; less correlation lowers it.", "a"),
        "ml29-draws": diagram("Four Ways to Hand Each Model Part of the Table", 320, () => {
            let s = "";
            const grid = (x, title, sub, rows, cols, k) => {
                let g = panel(x, 14, 162, 254, title, k);
                const names = ["f1", "f2", "f3", "f4", "f5"];
                names.forEach((n, j) => { g += mid(x + 45 + j * 23, 60, n, "", 9.4); });
                rows.forEach((r, i) => {
                    g += note(x + 14, 82 + i * 24, "r" + r, "", "start", 9.6);
                    names.forEach((_, j) => { g += box(x + 36 + j * 23, 70 + i * 24, 19, 17, cols.includes(j) ? k : "s", 3, 1.3); });
                });
                return g + mid(x + 81, 221, sub[0], "w") + mid(x + 81, 238, sub[1], k) + mid(x + 81, 256, sub[2], "w");
            };
            s += grid(14, "Pasting", ["rows once each", "all features", "RMSE 98"], [2, 5, 7, 8], [0, 1, 2, 3, 4], "b");
            s += grid(190, "Bagging", ["rows can repeat", "all features", "RMSE 101"], [2, 2, 5, 8, 8, 7], [0, 1, 2, 3, 4], "g");
            s += grid(366, "Subspaces", ["all rows", "some features", "RMSE 129"], [1, 2, 3, 4, 5, 6], [0, 2, 4], "p");
            s += grid(542, "Patches", ["some rows", "some features", "RMSE 119"], [2, 2, 7], [0, 2, 4], "a");
            return s;
        }, "Grey cells are hidden from that model. RMSE: 100 trees on the Nestly test flats.", "b"),
        "ml29-thresholds": diagram("A Forest Tries Every Cut, Extra-Trees Draws One", 300, () => {
            const X = (a) => 150 + ((a - 30) / 90) * 540;
            const areas = [30, 45, 50, 62, 70, 85, 100, 120];
            let s = "";
            const line = (y, k) => seg(X(30), y, X(120), y, "s") + areas.map((a) => `<circle cx="${X(a)}" cy="${y}" r="5" fill="${P[k][0]}"/>` + mid(X(a), y + 22, a, "", 9.6)).join("");
            s += note(18, 66, "Random forest", "b", "start", 11.2) + note(18, 84, "7 midpoints", "");
            s += line(74, "b");
            [37.5, 47.5, 56, 66, 77.5, 110].forEach((t) => { s += seg(X(t), 60, X(t), 88, "s", "3 3"); });
            s += seg(X(92.5), 40, X(92.5), 90, "g", "", 3) + mid(X(92.5), 30, "92.5 ← best of 7", "g");
            s += note(18, 176, "Extra-trees", "a", "start", 11.2) + note(18, 194, "1 random cut", "");
            s += line(184, "a");
            s += seg(X(85.8), 150, X(85.8), 200, "a", "", 3) + mid(X(85.8), 140, "85.8 ← drawn", "a");
            s += mid(420, 232, "area_m2 of the eight flats: both cuts put 6 left and 2 right", "w");
            return s;
        }, "One draw per feature is cheaper, and each tree can cut in a different place.", "a"),
        "ml29-mdi": diagram("Useless Columns Gain Importance With More Values", 320, () => {
            const c = plot(70, 36, 420, 195, { xr: [0, 3], yr: [0, 0.2], yl: "importance", yt: [0, 0.05, 0.1, 0.15, 0.2] });
            let s = c.frame;
            [["coin (2)", 0.032, 0.003], ["digit (10)", 0.1, 0.009], ["serial (1000)", 0.177, 0.002]].forEach(([name, mdi, perm], i) => {
                s += c.bar(i + 0.34, mdi, 0.28, "r", mdi.toFixed(3)) + c.bar(i + 0.68, perm, 0.28, "g", perm.toFixed(3));
                s += mid(c.X(i + 0.51), 249, name, "w");
            });
            s += card2(520, 56, 176, 52, "MDI (red)", "rises with values", "r");
            s += card2(520, 128, 176, 52, "permutation (green)", "stays near 0", "g");
            return s;
        }, "Columns of pure chance. Check importance by permutation on unseen rows.", "r"),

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
            [["area <= 47.5", "283 838", "s"], ["area <= 66", "437 113", "s"], ["area <= 92.5 ←", "445 538", "g"]].forEach(([edge, gain, k], n) => {
                const i = n + 1;
                const x = 170 + i * 135 - 15;
                s += seg(x, 74, x, 148, k === "g" ? "g" : "s", "4 4") + card2(x - 52, 152, 104, 42, gain, edge, k === "g" ? "g" : "b");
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

        /* ---- 31. XGBoost & LightGBM */
        "ml31-reg-split": diagram("A Penalty of 1 Moves the Best Split from 92.5 to 66 m2", 320, () => {
            const y = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
            const t = ["37.5", "47.5", "56", "66", "77.5", "92.5", "110"];
            const m = y.reduce((s, v) => s + v, 0) / 8;
            const g = y.map((v) => m - v);
            const gains = (lam) => t.map((_, i) => {
                const sc = (p) => p.reduce((s, v) => s + v, 0) ** 2 / (p.length + lam);
                return sc(g.slice(0, i + 1)) + sc(g.slice(i + 1)) - sc(g);
            });
            let s = "";
            [[0, 30, "lambda = 0"], [1, 386, "lambda = 1"]].forEach(([lam, x0, title]) => {
                const v = gains(lam).map((q) => q / 1000);
                const best = v.indexOf(Math.max(...v));
                const c = plot(x0 + 34, 52, 270, 160, { xr: [-0.6, 6.6], yr: [0, 500], yt: [0, 250, 500], yl: "gain (thousands)", xl: "split at area (m2)" });
                s += c.frame;
                v.forEach((q, i) => {
                    s += c.bar(i, q, 0.7, i === best ? "g" : "s", i === best ? String(Math.round(q)) : "");
                    s += mid(c.X(i), 227, t[i], i === best ? "g" : "", 9.4);
                });
                s += mid(x0 + 169, 24, `${title}: best is ${t[best]}`, "w", 11.6);
            });
            return s;
        }, "The penalty charges small leaves more: 6 + 2 flats loses to 4 + 4", "a"),

        "ml31-leaf-wise": diagram("Same Four Leaves: Leaf-Wise Goes Deep Where the Gain Is", 330, () => {
            let s = "";
            const node = (x, y, label, k = "p", w = 76) => card(x - w / 2, y, w, 26, label, k, 10.4);
            const link = (x1, y1, x2, y2) => seg(x1, y1 + 26, x2, y2, "s");
            const side = (ox, title, leafwise) => {
                let o = mid(ox + 170, 22, title, "w", 11.8);
                const root = ox + 170, L = ox + 98, R = ox + 262;
                o += link(root, 36, L, 90) + link(root, 36, R, 90) + node(root, 36, "≤ 92.5");
                o += node(L, 90, "≤ 66");
                const a = ox + 58, b = ox + 150;
                o += link(L, 90, a, 144) + link(L, 90, b, 144);
                o += node(b, 144, "1125", "g", 60);
                if (leafwise) {
                    o += node(R, 90, "1475", "g", 60) + node(a, 144, "≤ 47.5", "a", 70);
                    o += link(a, 144, ox + 34, 198) + link(a, 144, ox + 104, 198);
                    o += node(ox + 34, 198, "740", "g", 56) + node(ox + 104, 198, "925", "g", 56);
                    o += note(ox + 138, 215, "← 3rd split: 34225", "a", "start", 10);
                } else {
                    o += node(a, 144, "832.5", "g", 60) + node(R, 90, "≤ 110", "a");
                    o += link(R, 90, ox + 224, 144) + link(R, 90, ox + 300, 144);
                    o += node(ox + 224, 144, "1500", "g", 56) + node(ox + 300, 144, "1450", "g", 56);
                    o += mid(R, 193, "↑ 3rd split: 1250", "a", 10);
                }
                o += mid(ox + 170, 252, leafwise ? "training RMSE 29.5 EUR" : "training RMSE 70.6 EUR", leafwise ? "g" : "r", 11);
                return o;
            };
            s += side(10, "Leaf-wise (LightGBM)", true) + side(370, "Depth-wise (level by level)", false);
            s += seg(360, 30, 360, 262, "s", "4 5");
            return s;
        }, "Leaf-wise fits closer and grows deeper: limit num_leaves and rows per leaf", "a"),

        "ml31-goss": diagram("GOSS Reads 600 Rows and Counts Them as 2000", 270, () => {
            let s = "";
            s += note(30, 30, "2000 flats, ordered by gradient size", "w", "start", 11.4);
            s += box(30, 42, 132, 40, "a") + mid(96, 66, "400 largest", "a", 11);
            s += box(166, 42, 524, 40, "s") + mid(428, 66, "1600 with small gradients", "", 11);
            s += arr(96, 86, 96, 138, "a") + note(106, 116, "keep all", "a", "start", 10.4);
            s += arr(428, 86, 260, 138, "b") + note(360, 116, "sample 200 of them", "b", "start", 10.4);
            s += card2(40, 142, 130, 48, "400 rows", "weight 1", "a");
            s += card2(196, 142, 130, 48, "200 rows", "weight 8", "b");
            s += arr(330, 166, 420, 166, "g");
            s += card2(426, 142, 250, 48, "400 × 1 + 200 × 8", "= 2000: totals stay right", "g");
            s += note(40, 212, "600 rows per tree instead of 2000, once sampling has started (after 1/learning_rate trees)", "", "start", 10.6);
            return s;
        }, "Well-fitted rows are sampled; the weight keeps gradient sums on scale", "b"),

        "ml31-categories": diagram("One District Against the Rest, or a Group Against the Rest", 290, () => {
            let s = "";
            const names = ["Centre", "East", "North", "South", "West"];
            const side = (ox, title, sub, chosen) => {
                let o = mid(ox + 165, 24, title, "w", 11.8) + mid(ox + 165, 42, sub, "", 10);
                names.forEach((n, i) => { o += pill(ox + 6 + i * 65, 58, 58, 28, n, chosen.includes(i) ? "a" : "s", 9.8); });
                o += arr(ox + 90, 96, ox + 90, 150, "a") + arr(ox + 240, 96, ox + 240, 150, "s");
                o += note(ox + 100, 126, "yes", "a", "start", 10) + note(ox + 250, 126, "no", "", "start", 10);
                const yes = chosen.map((i) => names[i]);
                const no = names.filter((_, i) => !chosen.includes(i));
                o += card2(ox + 20, 154, 140, 58, yes.length === 1 ? yes[0] : yes.join(" "), `${yes.length} of 5`, "a");
                o += card2(ox + 170, 154, 140, 58, `the other ${no.length}`, `${no.length} of 5`, "s");
                return o;
            };
            s += side(10, "XGBoost 3.5 default", "one-hot style: one name", [1]);
            s += side(380, "Partitioning", "LightGBM, or max_cat_to_onehot=1", [2, 3, 4]);
            s += seg(360, 20, 360, 220, "s", "4 5");
            s += mid(360, 236, "Highlighted names answer yes. Both splits shown come from XGBoost fits on Nestly.", "", 10);
            return s;
        }, "A set question can do in one split what one-name questions need several for", "a"),

        /* ---- 32. Voting, Stacking & AdaBoost */
        "ml32-hard-vs-soft": diagram("Same Three Models, Two Different Answers", 290, () => {
            let s = "";
            [["logistic", "0.248", "r", "vote: no"], ["knn", "0.571", "g", "vote: yes"], ["forest", "0.520", "g", "vote: yes"]].forEach(([n, p, k, v], i) => {
                const y = 40 + i * 64;
                s += card2(286, y, 148, 46, `${n} ${p}`, v, "b");
                s += arr(282, y + 23, 228, y + 23, "s");
                s += arr(438, y + 23, 492, y + 23, "s");
            });
            s += panel(18, 40, 206, 180, "HARD: count votes", "a") + mid(121, 100, "yes 2, no 1", "w", 12.5) + card2(40, 126, 162, 46, "rented", "wrong for this flat", "r");
            s += panel(496, 40, 206, 180, "SOFT: average", "p") + mid(599, 100, "mean = 0.446", "w", 12.5) + card2(518, 126, 162, 46, "not rented", "right for this flat", "g");
            return s;
        }, "Hard voting keeps only the side of 0.5. Soft voting keeps how sure each model is.", "a"),
        "ml32-out-of-fold": diagram("Each Flat Is Predicted by a Model That Never Saw It", 310, () => {
            let s = note(18, 24, "150 training flats in 5 folds", "w");
            for (let r = 0; r < 5; r++) {
                const y = 36 + r * 34;
                s += note(18, y + 19, `copy ${r + 1}`, "");
                for (let c = 0; c < 5; c++) {
                    s += card(78 + c * 66, y, 60, 28, c === r ? "predict" : "fit", c === r ? "a" : "s", 10.4);
                }
            }
            s += arr(410, 118, 452, 118, "g");
            s += card2(456, 92, 116, 52, "one column", "out-of-fold p", "g");
            s += arr(576, 118, 596, 118, "g");
            s += card2(600, 92, 102, 52, "final model", "learns weights", "p");
            s += card2(456, 178, 246, 46, "then refit on all 150 flats", "this copy answers new flats", "b");
            return s;
        }, "Meta-features come from unseen rows, so a model that memorises cannot look perfect.", "g"),
        "ml32-adaboost-reweight": diagram("The Misses Get Heavier After Every Stump", 320, () => {
            const km = [1, 2, 3, 4, 5, 6, 8, 10];
            const rows = [
                ["start", ".125 .125 .125 .125 .125 .125 .125 .125", [4, 5], "stump 1 misses 2"],
                ["after 1", ".083 .083 .083 .083 .250 .250 .083 .083", [2, 3], "stump 2 misses 2"],
                ["after 2", ".050 .050 .250 .250 .150 .150 .050 .050", [0, 1, 6, 7], "stump 3 misses 4"],
            ];
            let s = note(18, 22, "distance km", "");
            km.forEach((v, i) => (s += mid(128 + i * 56, 22, v, "w")));
            rows.forEach(([name, list, miss, what], r) => {
                const y = 34 + r * 68;
                s += note(18, y + 28, name, "w");
                list.split(" ").forEach((v, i) => {
                    const h = Math.round(Number(v) * 140) + 4;
                    const k = miss.includes(i) ? "r" : "b";
                    s += box(110 + i * 56, y + 40 - h, 36, h, k, 3) + mid(128 + i * 56, y + 54, v, miss.includes(i) ? "r" : "", 9.6);
                });
                s += note(568, y + 22, what, "r") + note(568, y + 38, "(red bars)", "");
            });
            return s;
        }, "Weight = attention. Each new stump is chosen to do well on the heavy rows.", "a"),
        "ml32-average-vs-stack": diagram("A Plain Average Lets Weak Members Dilute the Best", 300, () => {
            const c = plot(70, 34, 610, 180, { xr: [0.4, 5.6], yr: [0, 150], yl: "test RMSE in EUR (lower is better)", yt: [0, 50, 100, 150] });
            let s = c.frame + c.hline(70.4, "g");
            [["linear", 70.4, "g"], ["knn", 133.9, "s"], ["forest", 100.7, "s"], ["plain average", 89.7, "r"], ["stacking", 70.5, "g"]].forEach(([n, v, k], i) => {
                s += c.bar(i + 1, v, 0.6, k, String(v)) + mid(c.X(i + 1), 230, n, "w");
            });
            return s;
        }, "Equal shares cost 19 EUR of RMSE here. Stacking learned to lean on the linear model.", "a"),

        /* ---- 33. Feature Engineering: Numbers, Dates & Categories */
        "ml33-skew": diagram("Log and Ranks Pull the 1200-View Listing Back to the Crowd", 300, () => {
            const views = [12, 18, 25, 30, 41, 55, 90, 1200];
            const raw = views.map((v) => (v - 12) / 1188);
            const lg = views.map((v) => (Math.log1p(v) - Math.log1p(12)) / (Math.log1p(1200) - Math.log1p(12)));
            const rank = [0, 0.187, 0.312, 0.437, 0.563, 0.688, 0.813, 1];
            const rows = [["raw views", raw, 52, "seven crowded", "1200"], ["log1p", lg, 128, "crowd opens up", "7.09"], ["quantile rank", rank, 204, "evenly spread", "1.00"]];
            let s = "";
            rows.forEach(([name, pos, y, say, end]) => {
                s += note(24, y + 4, name, "w", "start", 11.2) + seg(160, y, 560, y, "s");
                pos.forEach((p, i) => {
                    const k = i === 7 ? "r" : "b";
                    s += `<circle cx="${160 + 400 * p}" cy="${y}" r="6" fill="${k === "r" ? "#f7768e" : "#8cc8ff"}" stroke="#0d1116" stroke-width="1.2"/>`;
                });
                s += mid(560, y - 14, end, "r", 10.4) + note(584, y + 4, say, "g", "start", 10.4);
            });
            s += mid(172, 34, "← 12", "b") + mid(360, 244, "same order in all three rows", "", 10.4);
            return s;
        }, "Order stays the same; only the distances between the listings change", "a"),
        "ml33-clock": diagram("On a Circle, December Sits Next to January", 320, () => {
            const m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            let s = panel(20, 16, 330, 240, "month as a number", "r") + panel(370, 16, 330, 240, "month as (sin, cos)", "g");
            s += seg(44, 140, 326, 140, "s");
            m.forEach((name, i) => {
                const x = 44 + i * (282 / 11), edge = i === 0 || i === 11;
                s += `<circle cx="${x}" cy="140" r="${edge ? 6 : 3.5}" fill="${edge ? "#f7768e" : "#8ea0b5"}"/>`;
                if (edge) s += mid(x + (i ? -14 : 14), 166, `${name} = ${i + 1}`, "r", 10.4);
            });
            s += seg(44, 112, 326, 112, "r", "4 4") + mid(185, 102, "gap 11", "r", 11.2) + mid(185, 214, "looks like opposite ends", "", 10.4);
            const cx = 535, cy = 148, r = 76;
            m.forEach((name, i) => {
                const a = (2 * Math.PI * i) / 12, x = cx + r * Math.sin(a), y = cy - r * Math.cos(a), edge = i === 0 || i === 11;
                s += `<circle cx="${x}" cy="${y}" r="${edge ? 6 : 3.5}" fill="${edge ? "#73c991" : "#8ea0b5"}"/>`;
                if (i % 3 === 0 || edge) s += mid(cx + (r + 18) * Math.sin(a) * (i === 11 ? 1.25 : 1), cy - (r + 14) * Math.cos(a) + 4, name, edge ? "g" : "", 10.4);
            });
            s += mid(cx, cy - 4, "gap 0.52", "g", 11.2) + mid(cx, cy + 14, "Dec ↔ Jan", "g", 10.4);
            return s;
        }, "Two columns, sine and cosine, keep every neighbouring month equally close", "g"),
        "ml33-cross-fit": diagram("Each Flat Is Encoded Without Its Own Rent", 330, () => {
            const rent = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
            const st = ["Mill", "Mill", "Mill", "Mill", "Park", "Park", "Harbour", "Park"];
            let s = "";
            for (let i = 0; i < 8; i++) {
                const x = 22 + i * 86 + Math.floor(i / 2) * 2;
                const k = i === 4 || i === 5 ? "r" : i === 7 ? "a" : "b";
                s += card2(x, 46, 74, 46, String(rent[i]), st[i], k);
            }
            [1, 2, 3, 4].forEach((f, i) => { s += mid(102 + i * 174, 34, f === 3 ? "fold 3: held out" : `fold ${f}`, f === 3 ? "r" : "", 10.4); });
            s += card2(60, 140, 250, 50, "Park rent outside fold 3", "flat 8: 1450", "a");
            s += card2(410, 140, 250, 50, "mean of the other six flats", "1046.7", "b");
            s += arr(185, 194, 300, 218, "a") + arr(535, 194, 420, 218, "b");
            s += card2(160, 222, 400, 48, "code for flats 5 and 6 = 1181.1", "(1450 + 2 × 1046.7) / (1 + 2)", "g");
            s += mid(360, 122, "rents 1150 and 1100 are not used  ← no leak", "r", 10.6);
            return s;
        }, "Cross fitting: a fold's codes come only from the other folds", "g"),
        "ml33-cardinality": diagram("74 Streets Can Become 74, 10, 6 or 1 Columns", 300, () => {
            const c = plot(70, 40, 600, 160, { xr: [0, 4], yr: [0, 82], yl: "output columns", yt: [0, 40, 80] });
            let s = c.frame;
            [[74, "r", "one-hot", "every street"], [10, "b", "max_categories=10", "9 + the rest"], [6, "a", "min_frequency=4", "5 + the rest"], [1, "g", "TargetEncoder", "one average"]].forEach(([n, k, a, b], i) => {
                s += c.bar(i + 0.5, n, 0.5, k, String(n)) + mid(c.X(i + 0.5), 218, a, "w", 10.6) + mid(c.X(i + 0.5), 234, b, k, 10);
            });
            return s;
        }, "Fewer columns save memory; grouping loses which rare street it was", "b"),

        /* ---- 34. Text Features: Bag of Words, TF-IDF & Hashing */
        "ml34-text-to-matrix": diagram("One Listing Becomes One Row of Counts", 300, () => {
            let s = card(20, 16, 680, 36, "\"No viewing possible, pay deposit by gift card today, very cheap\"", "b", 12);
            s += arr(360, 54, 360, 74, "a") + note(372, 68, "lower case, split into words", "a");
            const toks = ["no", "viewing", "possible", "pay", "deposit", "by", "gift", "card", "today", "very", "cheap"];
            let x = 20;
            toks.forEach((t) => { const w = 22 + t.length * 6.6; s += pill(x, 80, w, 26, t, "p", 10.4); x += w + 4; });
            s += arr(360, 110, 360, 132, "a") + note(372, 125, "one column per training word (60)", "a");
            const cols = [["cheap", "1"], ["deposit", "1"], ["flat", "0"], ["garden", "0"], ["no", "1"], ["pay", "1"], ["viewing", "1"], ["wire", "0"]];
            cols.forEach(([w, v], i) => {
                const cx = 20 + i * 76;
                s += mid(cx + 35, 150, w) + card(cx, 158, 70, 32, v, v === "1" ? "g" : "s", 12);
            });
            s += card2(636, 144, 64, 46, "… 52", "more", "s");
            s += mid(360, 218, "1 = the word is in this listing once, 0 = it is not", "w");
            return s;
        }, "Text in, fixed-length row out; the order of the words is not kept", "b"),
        "ml34-stop-words": diagram("The English Stop List Erases the Word \"no\"", 260, () => {
            let s = panel(20, 14, 330, 180, "no stop words", "g") + panel(370, 14, 330, 180, "stop_words=\"english\"", "r");
            const half = (x, rows, k, verdict) => {
                const names = ["needed", "no", "viewing"].filter((n) => rows[0][1][n] !== undefined);
                names.forEach((n, i) => { s += mid(x + 172 + i * 56, 64, n); });
                rows.forEach(([label, v], r) => {
                    s += note(x + 12, 93 + r * 40, label, "w");
                    names.forEach((n, i) => { s += card(x + 148 + i * 56, 74 + r * 40, 48, 30, v[n], k, 12); });
                });
                s += mid(x + 165, 174, verdict, k);
            };
            half(20, [["No viewing needed", { needed: 1, no: 1, viewing: 1 }], ["Viewing needed", { needed: 1, no: 0, viewing: 1 }]], "g", "rows differ ← model can tell");
            half(370, [["No viewing needed", { needed: 1, viewing: 1 }], ["Viewing needed", { needed: 1, viewing: 1 }]], "r", "rows identical ← clue lost");
            return s;
        }, "Read a stop list before using it: a filler word here can be the clue there", "r"),
        "ml34-tfidf-path": diagram("Rare Words End Up with the Largest Weights", 310, () => {
            let s = note(20, 24, "listing 4, four columns, each counted once", "w");
            const words = [["cheap", "df 4", "1.956", 0.541], ["deposit", "df 6", "1.619", 0.448], ["flat", "df 8", "1.368", 0.378], ["wire", "df 3", "2.179", 0.603]];
            note(0, 0, "");
            words.forEach(([w, df, idf, v], i) => {
                const y = 40 + i * 50;
                s += card2(20, y, 110, 40, w, df, "b") + arr(134, y + 20, 160, y + 20, "p");
                s += card2(164, y, 130, 40, `1 × ${idf}`, "tf × idf", "p") + arr(298, y + 20, 324, y + 20, "a");
                s += card2(328, y, 110, 40, "÷ 3.614", "row length", "a") + arr(442, y + 20, 468, y + 20, "g");
                const bw = Math.round(v * 300);
                s += box(474, y + 6, bw, 28, "g", 5) + note(474 + bw + 8, y + 25, v.toFixed(3), "g", "start", 11.5);
            });
            return s;
        }, "idf = ln((1 + n) / (1 + df)) + 1, then divide the row by its length", "g"),
        "ml34-csr": diagram("CSR Stores Only the 8 Non-Zero Cells", 300, () => {
            let s = note(20, 22, "count matrix, 3 listings × 4 words", "w");
            const words = ["deposit", "flat", "view.", "wire"];
            const m = [[0, 1, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1]];
            words.forEach((w, c) => { s += mid(106 + c * 52, 44, w); });
            m.forEach((row, r) => {
                s += note(20, 72 + r * 40, `row ${r}`, ["b", "a", "p"][r]);
                row.forEach((v, c) => { s += card(82 + c * 52, 52 + r * 40, 46, 32, v, v ? ["b", "a", "p"][r] : "s", 12); });
            });
            const ks = ["b", "b", "a", "a", "a", "p", "p", "p"];
            s += note(330, 52, "data", "w") + note(330, 100, "indices (column)", "w") + note(330, 170, "indptr (row starts)", "w");
            [1, 1, 1, 1, 1, 1, 1, 1].forEach((v, i) => { s += card(330 + i * 46, 58, 40, 28, v, ks[i], 11.5); });
            [1, 2, 0, 2, 3, 0, 1, 3].forEach((v, i) => { s += card(330 + i * 46, 108, 40, 28, v, ks[i], 11.5); });
            [0, 2, 5, 8].forEach((v, i) => { s += card(330 + i * 46, 178, 40, 28, v, "g", 11.5); });
            s += mid(514, 228, "row 1 = positions 2, 3, 4 (from 2 up to 5)", "a");
            return s;
        }, "Memory grows with the non-zero cells, not with rows × columns", "b"),
        "ml34-hashing": diagram("Two Words Collide in 16 Columns", 290, () => {
            let s = "";
            [["wire", "91242678", "mod 16 = 6, +", "a"], ["deposit", "1847147142", "mod 16 = 6, +", "a"], ["today", "negative hash", "mod 16 = 14, −", "p"]].forEach(([w, h, m, k], i) => {
                const y = 24 + i * 58;
                s += card(20, y, 110, 40, w, "b") + arr(134, y + 20, 162, y + 20, "s");
                s += card2(166, y, 150, 40, h, "hash", "s") + arr(320, y + 20, 348, y + 20, "s");
                s += card(352, y, 130, 40, m, k, 11);
            });
            s += curve("M486 44 C 530 44, 530 80, 566 80", "a") + curve("M486 102 C 530 102, 530 88, 566 88", "a") + curve("M486 160 C 530 160, 530 170, 566 170", "p");
            s += card2(570, 60, 130, 50, "column 6: +2", "two words ← collision", "r");
            s += card2(570, 146, 130, 50, "column 14: −1", "one word", "p");
            s += mid(360, 220, "after L2 normalising the row: 0.894 and −0.447", "w");
            return s;
        }, "No vocabulary to store, but words can share a column and cannot be named back", "r"),

        /* ---- 35. Missing Data & Imputation in Depth */
        "ml35-three-mechanisms": diagram("The Reason for the Hole Decides What a Fill Can Repair", 300, () => {
            let s = "";
            const rows = [
                ["MCAR: pure chance", "82.0", "82.7", "82.2", "g", "g", "both fair"],
                ["MAR: rooms explain it", "106.9", "74.3", "104.6", "r", "g", "model repairs it"],
                ["MNAR: area explains it", "109.1", "71.6", "94.8", "r", "r", "both too low"],
            ];
            rows.forEach(([name, truth, mean, model, mk, mo, verdict], i) => {
                const x = 18 + i * 231;
                s += panel(x, 14, 222, 228, name, "p");
                s += card2(x + 16, 56, 190, 46, `true mean ${truth} m²`, "of the hidden areas", "b");
                s += card2(x + 16, 112, 190, 46, `mean fill ${mean}`, mk === "g" ? "close" : "far too low", mk);
                s += card2(x + 16, 168, 190, 46, `model fill ${model}`, mo === "g" ? "close (uses rooms)" : "still 14 m² low", mo);
                s += mid(x + 111, 232, verdict, mo, 10.2);
            });
            return s;
        }, "Visible causes can be modelled away. Causes hidden in the missing value cannot.", "a"),
        "ml35-knn-donors": diagram("The Nearest Flats Donate Their Area", 320, () => {
            const c = plot(60, 34, 360, 196, { xr: [0.5, 4.8], yr: [0, 11], xl: "rooms", yl: "km from the centre", xt: [1, 2, 3, 4], yt: [2, 4, 6, 8, 10] });
            let s = c.frame;
            s += c.line(2, 6, 2, 5, "g", "4 3") + c.line(2, 6, 3, 8, "g", "4 3");
            [[1, 2, 30], [2, 1, 50], [3, 3, 70], [4, 4, 100], [4, 10, 120]].forEach(([r, k, a]) => { s += c.dot(r, k, "s", `${a} m²`); });
            s += c.dot(2, 5, "g", "") + c.dot(3, 8, "g", "85 m² (d 2.74)");
            s += c.label(2.12, 4.5, "45 m² (d 1.22)", "g");
            s += c.ring(2, 6, "a");
            s += c.label(1.88, 6.5, "flat 4: area?", "a", "end");
            s += card2(486, 46, 210, 46, "2 nearest flats", "flats 2 and 6", "g");
            s += card2(486, 112, 210, 46, "(45 + 85) / 2", "uniform weights", "p");
            s += card2(486, 178, 210, 46, "fill 65 m²", "true area 62", "g");
            s += arr(591, 94, 591, 108) + arr(591, 160, 591, 174);
            return s;
        }, "Distance uses shared columns only, scaled by all ÷ shared (here 3 ÷ 2)", "a"),
        "ml35-round-robin": diagram("Each Column Takes a Turn as the Target", 290, () => {
            let s = "";
            s += card2(20, 90, 140, 56, "mean start", "71.4 m², 2.43 rooms", "s");
            s += card2(214, 30, 210, 56, "target: area", "inputs: rooms", "a");
            s += card2(214, 166, 210, 56, "target: rooms", "inputs: area", "b");
            s += card2(540, 90, 160, 56, "settled", "51.8 m², 3.54 rooms", "g");
            s += curve("M 92 86 C 100 58, 150 58, 208 58", "s");
            s += arr(270, 90, 270, 162, "p") + note(262, 130, "new area", "p", "end");
            s += arr(370, 162, 370, 90, "p") + note(378, 130, "new rooms", "p");
            s += arr(430, 118, 534, 118, "g") + mid(482, 108, "stops early", "g");
            s += mid(319, 240, "one trip round the loop = one round (max_iter = 10)", "", 10.2);
            return s;
        }, "Fit where the target is known, predict where it is not, repeat (least squares here)", "a"),
        "ml35-native-nan": diagram("A Tree Sends the Holes Down One Side", 280, () => {
            let s = "";
            s += card2(260, 18, 200, 50, "area ≤ 72.5 m²?", "learned at fit", "p");
            s += card2(70, 152, 210, 56, "740 EUR", "30, 45 m²", "b");
            s += card2(440, 152, 210, 56, "1475 EUR", "100, 120 m² + 2 missing", "g");
            s += arr(300, 72, 190, 146, "s") + note(222, 104, "yes", "", "end");
            s += arr(420, 72, 530, 146, "a") + note(492, 104, "no, or missing", "a");
            s += mid(360, 226, "a new flat with no area → 1475 EUR", "g", 10.6);
            return s;
        }, "The split chooses the side for missing values by which gives the better split", "g"),
        "ml35-flag-scores": diagram("A Flag Pays Off When the Hole Carries a Message", 320, () => {
            let s = "";
            const panels = [["random holes (MCAR)", 40, [164.0, 166.4, 128.3, 129.4], 1], ["large values hidden (MNAR)", 400, [179.2, 122.1, 139.8, 116.4], 2]];
            panels.forEach(([title, x, vals, mode]) => {
                s += mid(x + 140, 24, title, "p", 11);
                const c = plot(x + 10, 52, 260, 160, { xr: [0, 4], yr: [0, 200], yl: "RMSE EUR", yt: [0, 100, 200] });
                s += c.frame;
                ["median", "med+flag", "iterative", "iter+flag"].forEach((name, i) => {
                    const best = mode === 1 ? i === 2 : i === 3;
                    s += c.bar(i + 0.5, vals[i], 0.62, best ? "g" : "s", vals[i].toFixed(1));
                    s += mid(c.X(i + 0.5), 228, name, best ? "g" : "", 9.4);
                });
                s += mid(x + 140, 248, mode === 1 ? "best: guess from columns" : "best: iterative fill + flag", "g", 10.2);
            });
            return s;
        }, "Lower is better. Measure on your own table before choosing an imputer.", "a"),

        /* ---- 36. Feature Selection */
        "ml36-three-families": diagram("Three Ways to Choose Columns", 290, () => {
            let s = "";
            const row = (y, name, k, a, b, c, cost) => {
                s += note(20, y + 27, name, k, "start", 12);
                s += card(120, y, 140, 44, a, "b") + arr(264, y + 22, 290, y + 22, "s");
                s += card(294, y, 140, 44, b, "p") + arr(438, y + 22, 464, y + 22, "s");
                s += card(468, y, 130, 44, c, "g") + note(612, y + 27, cost, "", "start");
            };
            row(20, "Filter", "b", "8 columns", "score each one", "keep best k", "0 models");
            row(88, "Wrapper", "a", "8 columns", "fit, then drop", "best subset", "many fits");
            row(156, "Embedded", "p", "8 columns", "fit once", "keep used ones", "1 fit");
            s += curve("M394 88 C 394 66, 334 66, 334 84", "a") + note(402, 79, "repeat", "a");
            return s;
        }, "Cheaper methods look at less: a filter never asks the model", "b"),
        "ml36-u-shape": diagram("A Straight-Line Test Misses a V-Shaped Link", 300, () => {
            const c = plot(70, 24, 400, 180, { xr: [20, 145], yr: [0, 70], xl: "area in m2", yl: "gap from 82 m2", xt: [30, 60, 82, 110, 140], yt: [0, 20, 40, 60] });
            let s = c.frame;
            [25, 33, 41, 49, 57, 65, 73, 82, 91, 99, 107, 115, 123, 131, 140].forEach((a) => { s += c.dot(a, Math.abs(a - 82), "b", "", 4); });
            s += c.hline(29, "r", "7 4") + c.label(64, 33, "best straight line", "r");
            s += card2(510, 50, 180, 50, "f_regression", "F = 0.05 ← misses it", "r");
            s += card2(510, 128, 180, 50, "mutual information", "2.89 ← finds it", "g");
            return s;
        }, "F-tests see straight lines only; mutual information sees any dependency", "a"),
        "ml36-rfecv-curve": diagram("Error Stops Falling at Five Columns", 300, () => {
            const c = plot(80, 28, 560, 176, { xr: [0.5, 8.5], yr: [60, 130], xl: "number of columns kept", yl: "CV RMSE in EUR", xt: [1, 2, 3, 4, 5, 6, 7, 8], yt: [60, 80, 100, 120] });
            const v = [117.1, 86.3, 85.5, 77.8, 77.6, 78.2, 77.6, 77.6];
            let s = c.frame + c.path(v.map((r, i) => [i + 1, r]), "a");
            v.forEach((r, i) => { s += c.dot(i + 1, r, i === 4 ? "g" : "b"); });
            s += c.ring(5, 77.6, "g", "", 9);
            s += c.label(1.15, 117.1, "117.1", "b") + c.label(2, 92, "86.3", "b", "middle") + c.label(3, 91, "85.5", "b", "middle");
            s += c.label(5, 68, "77.6 ← RFECV picks 5", "g", "middle") + c.label(8, 84, "77.6", "b", "middle");
            return s;
        }, "Three junk columns add nothing; fewer than four lose real signal", "g"),
        "ml36-twins": diagram("Twin Columns: Three Models Split the Weight Differently", 290, () => {
            let s = "";
            const col = (x, name, k, a, b, verdict) => {
                s += panel(x, 20, 216, 204, name, k);
                s += card2(x + 18, 60, 180, 46, "area_m2", a, "b") + card2(x + 18, 118, 180, 46, "area_sqft", b, "b");
                s += mid(x + 108, 200, verdict, k, 11);
            };
            col(18, "Least squares", "r", "+6049", "−5718", "wild, cancels out");
            col(252, "Ridge", "g", "+165", "+164", "shared");
            col(486, "Lasso", "a", "+325", "+4", "picks one");
            return s;
        }, "Same information twice: the weights say little about each column alone", "a"),
        "ml36-leak": diagram("Choosing Before the Split Leaks the Answers", 280, () => {
            let s = "";
            s += note(20, 24, "Wrong", "r", "start", 12);
            s += card(20, 36, 130, 46, "all 200 rows", "r") + arr(154, 59, 186, 59, "r");
            s += card(190, 36, 140, 46, "pick 20 columns", "r") + arr(334, 59, 366, 59, "r");
            s += card(370, 36, 150, 46, "cross-validate", "s") + arr(524, 59, 556, 59, "r");
            s += card2(560, 36, 140, 46, "AUC 0.87", "leak", "r");
            s += note(20, 134, "Right", "g", "start", 12);
            s += card(20, 146, 130, 46, "split in folds", "g") + arr(154, 169, 186, 169, "g");
            s += card(190, 146, 140, 46, "160 train rows", "b") + arr(334, 169, 366, 169, "g");
            s += card(370, 146, 150, 46, "pick 20, fit", "p") + arr(524, 169, 556, 169, "g");
            s += card2(560, 146, 140, 46, "AUC 0.49", "honest", "g");
            s += mid(445, 214, "scored on the other 40 rows, 5 times", "");
            return s;
        }, "Everything that reads the labels belongs inside the fold", "g"),

        /* ---- 37. Pipelines in Depth: Custom Transformers, Target Transforms & Metadata Routing */
        "ml37-transformer": diagram("fit Learns the Medians, transform Only Uses Them", 280, () => {
            let s = "";
            s += panel(16, 14, 330, 210, "fit: 150 training flats", "a");
            s += card2(36, 58, 130, 46, "district, area", "training rows", "b") + arr(170, 81, 204, 81, "a") + card2(210, 58, 118, 46, "group", "by district", "p");
            s += arr(269, 108, 269, 134, "a") + card2(120, 140, 208, 52, "medians_", "North 74, West 86 …", "g");
            s += mid(181, 212, "stored on the object", "g");
            s += panel(374, 14, 330, 210, "transform: any later flat", "b");
            s += card2(392, 58, 130, 46, "North, 111 m2", "one new flat", "b") + arr(526, 81, 556, 81, "b") + card2(562, 58, 124, 46, "look up North", "median 74", "g");
            s += arr(624, 108, 624, 134, "b") + card2(478, 140, 208, 52, "111 / 74 = 1.50", "area_vs_district", "a");
            s += mid(539, 212, "nothing is learned here", "b");
            return s;
        }, "Anything learned from data goes into fit and gets a name ending in _", "a"),
        "ml37-log-target": diagram("A Log Target Predicts Below the Mean", 290, () => {
            let s = "";
            const c = plot(70, 34, 330, 170, { xr: [600, 2200], yr: [6.4, 7.8], xl: "rent in EUR", yl: "log(rent)", xt: [800, 1000, 2000], yt: [6.5, 7, 7.5] });
            s += c.frame + c.fn((x) => Math.log(x), "p");
            [800, 1000, 2000].forEach((r) => { s += c.line(r, 6.4, r, Math.log(r), "b", "3 3", 1.2) + c.dot(r, Math.log(r), "b"); });
            s += c.line(600, 7.064, 1170, 7.064, "a", "5 4") + c.line(1170, 7.064, 1170, 6.4, "a", "5 4") + c.ring(1170, 7.064, "a");
            s += c.label(620, 7.12, "mean log 7.064", "a") + c.label(1205, 6.5, "exp → 1170", "a");
            s += card2(470, 30, 220, 48, "rents 800, 1000, 2000", "ordinary mean 1267", "b");
            s += arr(580, 82, 580, 100, "p") + card2(470, 104, 220, 48, "6.685, 6.908, 7.601", "logs, average 7.064", "p");
            s += arr(580, 156, 580, 174, "a") + card2(470, 178, 220, 48, "exp(7.064) = 1170", "97 EUR below the mean", "a");
            return s;
        }, "A model of log(y) aims at the geometric mean: compare totals before trusting it", "p"),
        "ml37-cache": diagram("A Cache Fits the Slow Step Once per Data Set", 270, () => {
            let s = "";
            const row = (y, label, k, hit) => {
                let t = note(24, y + 20, label, "w", "start", 11);
                ["fold 1", "fold 2", "fold 3", "fold 4", "fold 5", "refit"].forEach((f, i) => {
                    const x = 160 + i * 90;
                    t += card2(x, y - 4, 82, 46, f, hit ? "1 fit" : f === "refit" ? "1 fit" : "3 fits", k);
                });
                return t;
            };
            s += mid(400, 24, "grid: alpha = 0.1, 1, 10", "p", 11);
            s += row(48, "no memory", "r", false) + note(160, 112, "5 folds × 3 alphas + 1 refit = 16 fits of the slow step", "r");
            s += row(138, "memory=folder", "g", true) + note(160, 202, "other alphas reuse the saved step: 6 fits", "g");
            return s;
        }, "Cache hits need the same step settings and the same input rows", "g"),
        "ml37-routing": diagram("One sample_weight Goes to Every Object That Asks", 300, () => {
            let s = "";
            s += card2(16, 104, 180, 52, "fit(X, y,", "sample_weight=w)", "b") + arr(200, 130, 236, 130, "b");
            s += card2(242, 104, 160, 52, "Pipeline", "router: asks each", "p");
            s += card2(500, 16, 204, 48, "StandardScaler", "asks by itself → gets w", "g");
            s += card2(500, 82, 204, 48, "Ridge", "asks by itself → gets w", "g");
            s += card2(500, 148, 204, 48, "your class, set True", "set_fit_request → gets w", "a");
            s += card2(500, 206, 204, 44, "your class, unset", "error: decide first", "r");
            s += arr(406, 116, 494, 42, "g") + arr(406, 126, 494, 106, "g") + arr(406, 138, 494, 170, "a") + arr(406, 150, 494, 226, "r", "5 4");
            return s;
        }, "Routing on: each consumer says yes or no; scikit-learn's own say yes", "p"),

        /* ---- 38. Imbalanced Data */
        "ml38-pr-curve": diagram("Every Threshold Is One Point on the Curve", 320, () => {
            const c = plot(70, 28, 420, 190, { xr: [0, 1], yr: [0, 1.1], xl: "recall (scams caught)", yl: "precision", xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 0.5, 1] });
            const pts = [[0.37, 1], [0.63, 0.92], [0.68, 0.72], [0.79, 0.34], [0.84, 0.19], [0.95, 0.09]];
            let s = c.frame + c.path(pts, "a") + c.hline(0.019, "r");
            pts.forEach(([r, p], i) => { s += c.dot(r, p, i === 2 ? "g" : "b"); });
            s += c.label(0.37, 1.06, "t = 0.5", "b", "middle") + c.label(0.7, 0.75, "t = 0.2", "g") + c.label(0.81, 0.37, "t = 0.1", "b") + c.label(0.95, 0.17, "t = 0.02", "b", "middle");
            s += c.label(0.06, 0.07, "random scores: 0.019", "r");
            s += card2(520, 40, 176, 46, "t = 0.5", "7 caught, 0 false", "b") + card2(520, 102, 176, 46, "t = 0.2 ← balance", "13 caught, 5 false", "g") + card2(520, 164, 176, 46, "t = 0.02", "18 caught, 174 false", "b");
            return s;
        }, "Lower threshold: more scams caught, more false alarms", "a"),
        "ml38-weights": diagram("Balanced Weights Give Both Classes the Same Total", 290, () => {
            let s = panel(18, 16, 330, 210, "rows in training", "s") + panel(372, 16, 330, 210, "total weight", "g");
            const a = plot(70, 70, 240, 120, { xr: [0, 2], yr: [0, 3300] });
            s += a.frame + a.bar(0.55, 2941, 0.5, "b", "2941") + a.bar(1.45, 59, 0.5, "r", "59");
            const b = plot(424, 70, 240, 120, { xr: [0, 2], yr: [0, 3300] });
            s += b.frame + b.bar(0.55, 1500, 0.5, "b", "1500") + b.bar(1.45, 1500, 0.5, "r", "1500");
            s += mid(a.X(0.55), 205, "genuine", "b") + mid(a.X(1.45), 205, "scam", "r") + mid(b.X(0.55), 205, "genuine × 0.51", "b") + mid(b.X(1.45), 205, "scam × 25.42", "r");
            return s;
        }, "Weight = rows / (2 × class count). The model now sees half scams.", "g"),
        "ml38-smote": diagram("SMOTE Puts New Scams Between Old Ones", 320, () => {
            const c = plot(80, 30, 420, 185, { xr: [700, 1100], yr: [0, 160], xl: "rent in EUR", yl: "account age in days", xt: [700, 800, 900, 1000, 1100], yt: [40, 80, 120] });
            let s = c.frame + c.line(800, 40, 1000, 120, "s", "4 4", 1.6);
            s += c.dot(800, 40, "r") + c.dot(1000, 120, "r") + c.dot(930, 30, "r") + c.ring(850, 60, "a");
            s += c.label(800, 24, "scam x", "r", "middle") + c.label(1008, 134, "neighbour", "r", "middle") + c.label(930, 14, "another scam", "r", "middle") + c.label(838, 68, "new scam", "a", "end");
            s += card2(526, 46, 170, 46, "step λ = 0.25", "a quarter of the way", "p") + card2(526, 108, 170, 46, "rent 850", "800 + 0.25 × 200", "a") + card2(526, 170, 170, 46, "age 60 days", "40 + 0.25 × 80", "a");
            return s;
        }, "Invented points lie on lines between real scams: no new information", "a"),
        "ml38-train-only": diagram("Resample After the Split, Never Before", 290, () => {
            let s = panel(18, 14, 330, 218, "wrong: copy, then split", "r") + panel(372, 14, 330, 218, "right: split, then copy", "g");
            s += card(88, 54, 190, 34, "all rows", "b") + arr(183, 92, 183, 112, "r") + card(88, 116, 190, 34, "copy scams", "r") + arr(183, 154, 183, 174, "r");
            s += card2(34, 178, 144, 42, "train", "holds scam S1", "b") + card2(188, 178, 144, 42, "validation", "S1 copy ← leak", "r");
            s += card(442, 54, 190, 34, "all rows", "b") + arr(537, 92, 537, 112, "g") + card(442, 116, 190, 34, "split into folds", "p") + arr(480, 154, 462, 174, "g") + arr(594, 154, 612, 174, "g");
            s += card2(388, 178, 144, 42, "train + copies", "resampled", "g") + card2(542, 178, 144, 42, "validation", "real 2% mix", "g");
            return s;
        }, "An imblearn Pipeline samples in fit only, inside each fold", "g"),
        "ml38-calibration": diagram("After Balancing, 0.90 Means 27%", 320, () => {
            const c = plot(80, 30, 400, 185, { xr: [0, 1], yr: [0, 1], xl: "predicted probability (mean of the group)", yl: "share that are scams", xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 0.5, 1] });
            const bal = [[0.025, 0], [0.25, 0.007], [0.64, 0.022], [0.9, 0.27]];
            const plain = [[0.009, 0.004], [0.2, 0.216]];
            let s = c.frame + c.line(0, 0, 1, 1, "s", "4 4", 1.4) + c.path(plain, "g") + c.path(bal, "r");
            plain.forEach(([x, y]) => { s += c.dot(x, y, "g"); });
            bal.forEach(([x, y]) => { s += c.dot(x, y, "r"); });
            s += c.label(0.72, 0.8, "perfect", "", "end") + c.label(0.2, 0.29, "plain", "g", "middle") + c.label(0.9, 0.34, "balanced", "r", "middle");
            s += card2(510, 50, 186, 46, "says 0.90", "27% are scams", "r") + card2(510, 114, 186, 46, "says 0.20", "22% are scams", "g");
            return s;
        }, "Weights and resampling inflate probabilities: recalibrate them", "r"),

        /* ---- 39. Data Leakage & Common Pitfalls */
        "ml39-cutoff": diagram("Only What Exists Before the Advert Goes Online May Be an Input", 300, () => {
            let s = arr(30, 150, 694, 150, "s") + note(694, 172, "time", "", "end");
            s += seg(390, 40, 390, 228, "a", "6 5", 2) + mid(390, 30, "advert goes online: predict here", "a", 11.4);
            s += panel(30, 46, 300, 86, "known before: may be used", "g");
            s += pill(44, 88, 84, 30, "area_m2", "g") + pill(136, 88, 100, 30, "distance_km", "g") + pill(244, 88, 72, 30, "rent_eur", "g");
            s += panel(450, 46, 244, 86, "written later: banned", "r");
            s += pill(486, 88, 172, 30, "contract_messages", "r");
            s += card2(450, 176, 244, 46, "outcome: rented in 7 days", "the thing to predict", "p");
            s += card2(30, 176, 300, 46, "forest with the facts only", "accuracy 0.76", "g");
            s += mid(390, 244, "adding the banned column shows 0.96: a leak", "r");
            return s;
        }, "Judge every column by the time it is written, not by how much it helps", "a"),
        "ml39-twins": diagram("A Twin in the Training Set Makes 1-Nearest-Neighbour Look Perfect", 320, () => {
            const c = plot(70, 46, 400, 180, { xr: [0, 4], yr: [0, 130], yl: "MAE in EUR (500 adverts of 200 flats)", yt: [0, 30, 60, 90, 120] });
            let s = c.frame + c.hline(60, "a") + c.label(2, 66, "noise 60", "a", "middle");
            s += c.bar(0.6, 15, 0.6, "r", "15") + c.bar(1.4, 112, 0.6, "g", "112") + c.bar(2.6, 57, 0.6, "s") + c.bar(3.4, 58, 0.6, "s") + c.label(2.6, 66, "57", "w", "middle") + c.label(3.4, 66, "58", "w", "middle");
            s += mid(c.X(0.6), 241, "random", "r") + mid(c.X(1.4), 241, "by flat", "g") + mid(c.X(2.6), 241, "random") + mid(c.X(3.4), 241, "by flat");
            s += mid(c.X(1), 257, "1 neighbour", "w") + mid(c.X(3), 257, "linear model", "w");
            s += card2(510, 56, 184, 46, "random split", "82% have a twin", "r");
            s += card2(510, 122, 184, 46, "split by flat", "no flat on both sides", "g");
            s += mid(602, 196, "the line cannot memorise", "") + mid(602, 212, "single flats", "");
            return s;
        }, "An error far below the noise means the model has already seen the answer", "r"),
        "ml39-window": diagram("A Centred Window Reaches into the Future", 290, () => {
            const months = ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
            const row = (y, hl) => months.map((m, i) => card(150 + i * 78, y, 70, 32, m, hl[i] || "s", 11)).join("");
            let s = mid(x0(4), 40, "forecast this month", "a") + arr(x0(4), 46, x0(4), 64, "a");
            s += note(24, 90, "trailing", "g", "start", 11.4) + row(70, { 1: "g", 2: "g", 3: "g", 4: "a" });
            s += mid(x0(2), 122, "3 months already known: MAE 56", "g");
            s += note(24, 172, "centred", "r", "start", 11.4) + row(152, { 3: "g", 4: "r", 5: "r" });
            s += mid(x0(5) - 20, 204, "Sep itself and Oct are unknown: MAE 21", "r");
            s += mid(360, 230, "same split, same model: only the feature changed", "");
            return s;
            function x0(i) { return 185 + i * 78; }
        }, "Every value inside a feature must be older than the thing you forecast", "a"),
        "ml39-random-state": diagram("Only an Integer Repeats the Same Folds on Every Call", 300, () => {
            let s = mid(300, 30, "1st call to split", "w") + mid(476, 30, "2nd call to split", "w");
            const rows = [
                [46, "random_state=0", "g", "folds A", "folds A", "same again", "g"],
                [108, "RandomState(0)", "r", "folds A", "folds B", "differs", "r"],
                [170, "None", "r", "folds C", "folds D", "differs", "r"],
            ];
            rows.forEach(([y, label, k, a, b, verdict, v]) => {
                s += card(24, y, 160, 40, label, "b", 11.2) + arr(188, y + 20, 228, y + 20, "s");
                s += card(232, y, 136, 40, a, "p") + arr(372, y + 20, 404, y + 20, "s") + card(408, y, 136, 40, b, k === "g" ? "p" : "a");
                s += pill(564, y + 6, 128, 28, verdict, v);
            });
            s += mid(360, 232, "None also changes from one run of the program to the next", "");
            return s;
        }, "Give splitters an integer so that all models are compared on equal folds", "g"),

        /* ---- 40. Cross-Validation Strategies: Groups, Time & Nested CV */
        "ml40-splitters": diagram("Three Ways to Pick Test Flats from the Same Ten", 300, () => {
            let s = "";
            const row = (x, y, test) => Array.from({ length: 10 }, (_, i) => box(x + i * 17, y, 14, 18, test.includes(i) ? "a" : "s", 3, 1.3)).join("");
            const col = (x, title, sets, k, l1, l2) => {
                let t = panel(x, 14, 220, 230, title, k);
                sets.forEach((set, r) => { t += note(x + 10, 68 + r * 26, `r${r + 1}`) + row(x + 34, 55 + r * 26, set); });
                return t + mid(x + 110, 206, l1, "w") + mid(x + 110, 224, l2, k);
            };
            s += col(18, "KFold(5)", [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]], "g", "amber = tested", "each flat once");
            s += col(250, "ShuffleSplit(5, 0.2)", [[2, 8], [3, 5], [2, 3], [1, 6], [2, 5]], "a", "flat 2: three times", "flats 0, 4, 7, 9: never");
            s += col(482, "LeaveOneOut()", [[0], [1], [2], [3], [4]], "b", "rounds 1-5 of 10", "one fit per flat");
            return s;
        }, "Pick by the data size and by whether each row must be tested exactly once", "b"),
        "ml40-group-leak": diagram("Random Folds Let the Forest Recognise the Landlord", 320, () => {
            let s = "";
            const flats = (x, y, list) => list.map(([label, k], i) => card(x + i * 46, y, 40, 28, label, k, 11)).join("");
            s += panel(18, 14, 336, 202, "Shuffled KFold", "r");
            s += note(34, 66, "training") + flats(108, 50, [["A1", "r"], ["A2", "r"], ["B1", "b"], ["C1", "b"], ["C2", "b"]]);
            s += note(34, 122, "test") + flats(108, 106, [["A3", "r"]]);
            s += arr(128, 82, 128, 102, "r") + note(164, 124, "← same landlord: leak", "r");
            s += card2(92, 156, 188, 46, "MAE 74.7", "too hopeful", "r");
            s += panel(366, 14, 336, 202, "GroupKFold", "g");
            s += note(382, 66, "training") + flats(456, 50, [["B1", "b"], ["B2", "b"], ["C1", "b"], ["C2", "b"], ["C3", "b"]]);
            s += note(382, 122, "test") + flats(456, 106, [["A1", "g"], ["A2", "g"], ["A3", "g"]]);
            s += note(598, 124, "← unseen", "g");
            s += card2(440, 156, 188, 46, "MAE 130.6", "honest", "g");
            s += pill(172, 228, 376, 30, "1000 new landlords: the forest really gets 118.8", "a");
            return s;
        }, "If new landlords will come, no landlord may sit on both sides", "g"),
        "ml40-time-split": diagram("Train on the Past, Skip a Gap, Test What Comes Next", 300, () => {
            let s = "";
            const x0 = 96, u = 12.4;
            const X = (m) => x0 + m * u;
            [21, 27, 33, 39].forEach((end, r) => {
                const y = 38 + r * 42;
                s += note(24, y + 17, `round ${r + 1}`, "w");
                s += card(X(0), y, end * u - 2, 26, `train 0-${end - 1}`, "b", 10.6);
                s += box(X(end), y, 3 * u - 2, 26, "r", 4) + mid(X(end) + 1.5 * u - 1, y + 17, "gap", "r", 9.4);
                s += card(X(end + 3), y, 6 * u - 2, 26, `test ${end + 3}-${end + 8}`, "a", 9.4);
            });
            [0, 12, 24, 36, 48].forEach((m) => { s += seg(X(m), 204, X(m), 212, "s") + mid(X(m), 225, m, ""); });
            s += seg(X(0), 204, X(48), 204, "s") + note(24, 225, "month");
            s += note(X(0), 24, "time →") ;
            return s;
        }, "TimeSeriesSplit(n_splits=4, test_size=6, gap=3): every test month is in the future", "a"),
        "ml40-nested": diagram("The Outer Fold Never Takes Part in the Search", 320, () => {
            let s = "";
            s += note(24, 26, "outer loop: 100 flats in 5 folds (round 1 shown)", "w");
            s += card(18, 36, 132, 34, "outer test: 20", "g");
            for (let i = 0; i < 4; i++) s += card(160 + i * 136, 36, 128, 34, "20 flats", "b");
            s += arr(430, 74, 430, 96, "b") + note(442, 90, "80 flats go to the search", "b");
            s += panel(160, 100, 542, 108, "inner loop: GridSearchCV, 15 trees × 5 folds", "p");
            for (let i = 0; i < 5; i++) s += card(174 + i * 104, 140, 96, 26, i === 0 ? "scored" : "fit", i === 0 ? "a" : "b", 10.6);
            s += mid(431, 190, "pick the best tree, then refit it on all 80 flats", "p");
            s += arr(156, 236, 110, 236, "p") + card(160, 220, 270, 32, "refitted best tree", "p");
            s += arr(62, 74, 62, 216, "g") + card2(18, 220, 88, 40, "score", "on the 20", "g");
            s += note(446, 232, "5 rounds × (15 × 5 + 1)", "w") + note(446, 248, "= 380 fits", "a");
            return s;
        }, "Nested CV scores the recipe search-then-refit, not one fixed setting", "p"),
        "ml40-permutation": diagram("The Real Score Sits at the Far Edge of the Shuffled Ones", 300, () => {
            const c = plot(70, 34, 430, 170, { xr: [0.54, 0.70], yr: [0, 32], xl: "cross-validated accuracy", yl: "shuffles", xt: [0.55, 0.58, 0.61, 0.64, 0.67, 0.70], yt: [0, 10, 20, 30] });
            const counts = [0, 1, 3, 5, 13, 16, 27, 28, 19, 3, 3, 0, 1, 1];
            let s = c.frame;
            counts.forEach((n, i) => { if (n) s += c.bar(0.5525 + i * 0.01, n, 0.0085, i >= 12 ? "r" : "s"); });
            s += c.vline(0.67, "g", "5 3") + c.label(0.668, 29, "real 0.670 →", "g", "end");
            s += card2(520, 50, 180, 46, "120 shuffles", "mean 0.615", "s");
            s += card2(520, 110, 180, 46, "2 reach the real score", "red bars", "r");
            s += card2(520, 170, 180, 46, "p = 3 / 121", "≈ 0.025", "g");
            return s;
        }, "p = (C + 1) / (permutations + 1): better than guessing, not necessarily useful", "g"),

        /* ---- 41. Hyper-Parameter Search: Random, Halving & Bayesian */
        "ml41-grid-vs-random": diagram("Nine Trials: the Grid Sees 3 Values of C, Random Sees 9", 310, () => {
            const rand = [[2.2, 2.69, 89.6], [2.41, 1.23, 85.3], [1.69, 1.96, 116.8], [1.75, 6.07, 112.2], [3.85, 0.58, 101.3], [3.17, 1.14, 83.5], [2.27, 7.1, 88.1], [0.28, 1.9, 287.7], [0.08, 4.63, 293.6]];
            const opts = { xr: [-0.4, 4.4], yr: [-1.4, 1.4], xl: "log10 of C", yl: "log10 of epsilon", xt: [0, 1, 2, 3, 4], yt: [-1, 0, 1] };
            const a = plot(62, 56, 270, 150, opts), b = plot(416, 56, 270, 150, opts);
            let s = mid(197, 24, "3 x 3 grid: best MAE 96.7", "a", 11.4) + mid(551, 24, "9 random: best MAE 83.5 ← better", "g", 11.4) + a.frame + b.frame;
            [0, 2, 4].forEach((x) => {
                s += a.vline(x, "a");
                [-1, 0, 1].forEach((y) => { s += a.dot(x, y, x === 2 && y === 1 ? "g" : "a"); });
            });
            rand.forEach(([x, e, m]) => { s += b.vline(x, "s", "2 4") + b.dot(x, Math.log10(e), m === 83.5 ? "g" : "b"); });
            return s;
        }, "Same 9 trials: random draws give the important setting 9 different values", "g"),
        "ml41-halving-ladder": diagram("Halving: Fewer Candidates, More Rows Each Round", 310, () => {
            let s = "";
            [[28, 80, 420, "b"], [10, 240, 320, "b"], [4, 720, 230, "a"], [2, 2160, 140, "g"]].forEach(([n, r, w, k], i) => {
                const y = 24 + i * 56;
                s += note(20, y + 23, `round ${i + 1}`) + card(370 - w / 2, y, w, 36, `${n} candidates`, k, 11.5) + note(690, y + 23, `${r} rows each`, k, "end", 11);
                if (i < 3) s += arr(370, y + 38, 370, y + 54);
            });
            s += mid(215, 190, "keep ceil(n / 3)") + mid(525, 190, "rows × 3");
            return s;
        }, "11,840 rows seen in total, against 63,000 for a full search of 28 candidates", "a"),
        "ml41-refit-rule": diagram("The Rule Picks a Row, Not the Top of One Column", 320, () => {
            const c = plot(70, 36, 420, 190, { xr: [0.1, 0.8], yr: [0.45, 0.65], xl: "mean recall", yl: "mean precision", xt: [0.2, 0.4, 0.6, 0.8], yt: [0.45, 0.5, 0.55, 0.6, 0.65] });
            let s = c.area(0.6, 0.45, 0.8, 0.65, "g") + c.frame + c.vline(0.6, "g");
            s += c.label(0.61, 0.635, "recall ≥ 0.6", "g");
            s += c.dot(0.197, 0.613, "r") + c.label(0.215, 0.61, "highest precision", "r");
            s += c.dot(0.426, 0.578, "s") + c.label(0.426, 0.562, "two rows, same scores", "", "middle");
            s += c.dot(0.68, 0.486, "b") + c.dot(0.697, 0.493, "b") + c.dot(0.715, 0.506, "g") + c.ring(0.715, 0.506, "g", "", 9);
            s += c.label(0.715, 0.53, "chosen", "g", "middle");
            s += card2(524, 46, 172, 48, "1. drop rows", "recall under 0.6", "r") + card2(524, 110, 172, 48, "2. of the rest", "highest precision", "g") + card2(524, 174, 172, 48, "winner 0.506", "recall 0.715", "g");
            return s;
        }, "refit can be a function: it turns a business rule into the chosen row", "a"),
        "ml41-bayes-loop": diagram("Bayesian Search Is a Loop That Remembers", 310, () => {
            let s = card2(40, 36, 180, 54, "past trials", "setting → score", "b");
            s += arr(224, 63, 268, 63, "b") + card2(272, 36, 176, 54, "split them", "good | the rest", "p");
            s += arr(452, 63, 496, 63, "p") + card2(500, 36, 180, 54, "pick a candidate", "large l / g", "a");
            s += arr(590, 94, 590, 164, "a") + card2(500, 168, 180, 54, "cross-validate", "5 folds, one MAE", "a");
            s += arr(496, 195, 452, 195, "g") + card2(272, 168, 176, 54, "new result", "one more past trial", "g");
            s += curve("M 268 195 L 130 195 L 130 96", "g") + mid(190, 186, "remember", "g");
            s += mid(360, 245, "first 10 trials: random, nothing to learn from yet");
            return s;
        }, "Each trial depends on earlier ones: smarter choices, harder to run in parallel", "a"),

        /* ---- 42. Metrics in Depth: ROC, Precision–Recall, Log Loss & Custom Scorers */
        "ml42-three-outputs": diagram("One Flat, Three Outputs, Three Families of Metrics", 270, () => {
            let s = card2(20, 24, 150, 52, "one test flat", "it did rent fast", "b");
            s += arr(174, 50, 196, 50, "a");
            s += card2(200, 24, 150, 52, "score −1.28", "decision_function", "p");
            s += arr(354, 50, 376, 50, "a");
            s += card2(380, 24, 150, 52, "probability 0.22", "predict_proba", "p");
            s += arr(534, 50, 556, 50, "a");
            s += card2(560, 24, 140, 52, "class: slow", "predict (a miss)", "r");
            s += arr(275, 80, 275, 116) + arr(455, 80, 455, 116) + arr(630, 80, 630, 116);
            s += panel(200, 120, 150, 92, "ranking: order", "g") + mid(275, 172, "ROC AUC", "w") + mid(275, 192, "average precision", "w");
            s += panel(380, 120, 150, 92, "value", "g") + mid(455, 172, "log loss", "w") + mid(455, 192, "Brier score", "w");
            s += panel(560, 120, 140, 92, "answer", "g") + mid(630, 166, "precision, recall", "w") + mid(630, 184, "balanced acc.", "w") + mid(630, 202, "MCC, kappa", "w");
            s += note(20, 150, "Arrows go one way:", "w") + note(20, 170, "a class cannot be") + note(20, 186, "turned back into") + note(20, 202, "a ranking.");
            return s;
        }, "Ask which output the product uses, then pick a metric that reads it", "a"),

        "ml42-roc-steps": diagram("Each Fast Flat Is a Step Up, Each Slow Flat a Step Right", 340, () => {
            const c = plot(70, 26, 300, 225, { xr: [0, 1], yr: [0, 1], xl: "false positive rate", yl: "recall (true positive rate)", xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 0.25, 0.5, 0.75, 1] });
            const pts = [[0, 0], [0, 0.25], [0, 0.5], [0.25, 0.5], [0.25, 0.75], [0.5, 0.75], [0.75, 0.75], [0.75, 1], [1, 1]];
            let s = c.area(0, 0, 0.25, 0.5, "g") + c.area(0.25, 0, 0.75, 0.75, "g") + c.area(0.75, 0, 1, 1, "g");
            s += c.frame;
            [0.25, 0.5, 0.75].forEach((v) => { s += c.vline(v, "s", "2 4") + c.hline(v, "s", "2 4"); });
            s += c.line(0, 0, 1, 1, "s", "6 5", 1.4) + c.path(pts, "a", "", 2.6);
            pts.slice(1).forEach(([x, y]) => { s += c.dot(x, y, "a", "", 4); });
            s += c.label(0.77, 0.3, "random = 0.5", "", "start");
            s += note(420, 44, "sorted by score:", "w");
            s += cells(["1", "1", "0", "1"], 420, 54, 44, { k: "g", hl: { 2: "r" } });
            s += cells(["0", "0", "1", "0"], 420, 92, 44, { k: "r", hl: { 2: "g" } });
            s += note(420, 148, "1 = fast → up 0.25", "g") + note(420, 168, "0 = slow → right 0.25", "r");
            s += card2(420, 190, 250, 56, "12 of 16 squares shaded", "AUC = 0.75", "g");
            return s;
        }, "AUC: the share of (fast, slow) pairs that the model puts in the right order", "a"),

        "ml42-rare": diagram("Rare Positives Lower the PR Curve but Not the ROC Curve", 330, () => {
            const roc = plot(60, 56, 250, 170, { xr: [0, 1], yr: [0, 1.05], xl: "false positive rate", yl: "recall", xt: [0, 0.5, 1], yt: [0, 0.5, 1] });
            const pr = plot(420, 56, 250, 170, { xr: [0, 1.05], yr: [0, 1.05], xl: "recall", yl: "precision", xt: [0, 0.5, 1], yt: [0, 0.5, 1] });
            let s = mid(185, 24, "ROC: 4 or 40 slow flats", "w", 11.5) + mid(545, 24, "PR: 4 vs 40 slow flats", "w", 11.5);
            s += roc.frame + roc.path([[0, 0], [0, 0.5], [0.25, 0.5], [0.25, 0.75], [0.75, 0.75], [0.75, 1], [1, 1]], "g", "", 2.4);
            s += roc.label(0.4, 0.4, "same curve", "g") + roc.label(0.4, 0.27, "AUC 0.75", "g");
            s += pr.frame;
            /* step shape that average precision sums: one level per positive found */
            s += pr.path([[0, 1], [0.5, 1], [0.5, 0.75], [0.75, 0.75], [0.75, 0.571], [1, 0.571]], "b", "", 2.4);
            s += pr.path([[0, 1], [0.5, 1], [0.5, 0.231], [0.75, 0.231], [0.75, 0.118], [1, 0.118]], "r", "6 4", 2.4);
            s += pr.label(0.06, 0.82, "4 slow: AP 0.83", "b") + pr.label(0.06, 0.36, "40 slow: AP 0.59", "r");
            return s;
        }, "FPR is a share of the negatives; precision counts every false alarm", "a"),

        "ml42-penalty": diagram("A Confident Miss Costs Far More in Log Loss", 330, () => {
            const c = plot(70, 24, 400, 220, { xr: [0, 1], yr: [0, 3], xl: "probability given to a flat that did rent fast", yl: "penalty", xt: [0, 0.1, 0.5, 0.9, 1], yt: [0, 1, 2, 3] });
            let s = c.frame + c.vline(0.1, "s");
            s += c.fn((p) => -Math.log(p), "r") + c.fn((p) => (1 - p) ** 2, "b");
            s += c.dot(0.1, 2.303, "r") + c.dot(0.1, 0.81, "b");
            s += c.label(0.13, 2.36, "log loss 2.30", "r") + c.label(0.13, 0.95, "Brier 0.81", "b");
            s += card2(500, 40, 196, 56, "log loss: −ln(p)", "no upper limit", "r");
            s += card2(500, 112, 196, 56, "Brier: (1 − p)²", "never above 1", "b");
            s += card2(500, 184, 196, 56, "both are proper", "honest p scores best", "g");
            return s;
        }, "Both reward honest probabilities; log loss punishes false certainty hardest", "a"),

        "ml42-scorer": diagram("A Scorer Picks the Output, Applies the Metric and Fixes the Sign", 250, () => {
            let s = card2(20, 40, 130, 60, "fitted model", "test flats X, y", "b");
            s += arr(154, 70, 190, 70, "a");
            s += card2(194, 40, 140, 60, "response_method", "predict", "p");
            s += arr(338, 70, 374, 70, "a");
            s += card2(378, 40, 140, 60, "your metric", "cost = 2700", "p");
            s += arr(522, 70, 558, 70, "a");
            s += card2(562, 40, 138, 60, "sign flip", "score = −2700", "g");
            s += mid(264, 126, "class, score or p?") + mid(448, 126, "func(y, output)") + mid(631, 126, "greater_is_better=False");
            s += card(194, 148, 140, 36, "default: predict", "r", 10.6) + card(378, 148, 140, 36, "a loss: low is good", "s", 10.6);
            s += card(562, 148, 138, 36, "search keeps max", "g", 10.6);
            return s;
        }, "scorer(model, X, y): higher is always better, so losses come back negative", "a"),

        /* ---- 43. Probability Calibration & Decision Thresholds */
        "ml43-reliability": diagram("Naive Bayes Says 96%, Only 63% Happen", 330, () => {
            const c = plot(70, 36, 340, 208, { xr: [0, 1], yr: [0, 1], xl: "mean probability the model said", yl: "share really rented fast", xt: [0, 0.2, 0.4, 0.6, 0.8, 1], yt: [0, 0.2, 0.4, 0.6, 0.8, 1] });
            const nb = [[0.03, 0.15], [0.3, 0.4], [0.51, 0.41], [0.72, 0.44], [0.96, 0.63]];
            const lr = [[0.06, 0.02], [0.29, 0.27], [0.5, 0.57], [0.71, 0.75], [0.91, 0.97]];
            let s = c.frame + c.line(0, 0, 1, 1, "s", "5 4", 1.5) + c.path(nb, "r") + c.path(lr, "g");
            nb.forEach(([x, y]) => { s += c.dot(x, y, "r"); });
            lr.forEach(([x, y]) => { s += c.dot(x, y, "g"); });
            s += card2(450, 44, 240, 44, "logistic regression", "green: close to the diagonal", "g");
            s += card2(450, 100, 240, 44, "Naive Bayes, copied columns", "red: flatter = over-confident", "r");
            s += card2(450, 156, 240, 44, "last bin of the red curve", "said 0.96, happened 0.63", "r");
            s += card2(450, 212, 240, 44, "dashed diagonal", "said = happened", "s");
            return s;
        }, "Calibrated means the dots sit on the diagonal. Read what was said, then what happened.", "b"),
        "ml43-folds": diagram("Every Flat Calibrates a Model That Never Saw It", 340, () => {
            let s = card(230, 14, 260, 30, "3000 training flats, 5 folds", "b");
            s += arr(300, 46, 190, 60, "s") + arr(420, 46, 530, 60, "s");
            s += panel(16, 62, 336, 220, "ensemble=True", "p") + panel(368, 62, 336, 220, "ensemble=False", "a");
            s += card2(32, 102, 140, 48, "5 models", "2400 flats each", "p") + card2(196, 102, 140, 48, "5 calibrators", "600 unseen each", "p");
            s += arr(174, 126, 192, 126, "p");
            s += arr(184, 152, 184, 180, "p");
            s += card2(72, 184, 224, 48, "average of 5 pairs", "predict_proba", "g");
            s += mid(184, 262, "bigger, slower, a bit steadier", "p");
            s += card2(384, 102, 140, 48, "5 temporary models", "score unseen folds", "a") + card2(548, 102, 140, 48, "1 calibrator", "3000 scores", "a");
            s += arr(526, 126, 544, 126, "a");
            s += card2(384, 184, 140, 48, "1 final model", "all 3000 flats", "b");
            s += arr(526, 208, 544, 208, "b") + arr(618, 152, 618, 180, "a");
            s += card2(548, 184, 140, 48, "one pair", "predict_proba", "g");
            s += mid(536, 262, "smaller and faster", "a");
            return s;
        }, "The calibrator only ever learns from scores of flats its model did not train on.", "g"),
        "ml43-isotonic": diagram("Isotonic Regression Fits a Line That Never Goes Down", 320, () => {
            const c = plot(64, 36, 420, 198, { xr: [0, 0.9], yr: [-0.05, 1.1], xl: "score of the flat", yl: "rented fast (1 = yes)", xt: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8], yt: [0, 0.33, 0.67, 1] });
            let s = c.frame + c.path([[0.1, 0], [0.2, 0], [0.3, 0.33], [0.5, 0.33], [0.6, 1], [0.8, 1]], "g", "", 2.4);
            [[0.1, 0], [0.2, 0], [0.3, 1], [0.4, 0], [0.5, 0], [0.6, 1], [0.7, 1], [0.8, 1]].forEach(([x, y]) => { s += c.ring(x, y, "b"); });
            s += card2(506, 44, 190, 46, "blue rings", "the 0 or 1 answers", "b");
            s += card2(506, 104, 190, 46, "answers 1, 0, 0", "pooled to 1/3 = 0.33", "a");
            s += card2(506, 164, 190, 46, "green line", "never goes down", "g");
            return s;
        }, "Neighbours in the wrong order are merged into their average.", "g"),
        "ml43-cost": diagram("The Cheapest Threshold Is Far Below 0.5", 330, () => {
            const c = plot(78, 36, 420, 208, { xr: [0, 0.75], yr: [0, 4500], xl: "threshold", yl: "cost per validation fold (EUR)", xt: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7], yt: [0, 1000, 2000, 3000, 4000] });
            const pts = [[0.05, 2522], [0.1, 1954], [0.15, 1632], [0.2, 1520], [0.263, 1435], [0.3, 1460], [0.4, 1686], [0.5, 2300], [0.6, 2970], [0.7, 3914]];
            let s = c.frame + c.vline(0.2, "a") + c.vline(0.5, "r") + c.path(pts, "b", "", 2.2);
            pts.forEach(([x, y]) => { s += c.dot(x, y, "b", "", 3.5); });
            s += c.dot(0.263, 1435, "g", "", 6) + c.dot(0.5, 2300, "r", "", 6);
            s += card2(516, 44, 184, 46, "0.2 from the prices", "1520 EUR", "a");
            s += card2(516, 104, 184, 46, "0.263 tuned, lowest", "1435 EUR", "g");
            s += card2(516, 164, 184, 46, "0.5 default", "2300 EUR", "r");
            s += mid(608, 232, "40 EUR per miss", "w") + mid(608, 248, "10 EUR per false alarm", "w");
            return s;
        }, "Unequal prices move the threshold. The valley is flat, so small shifts cost little.", "a"),

        /* ---- 44. Learning Curves, Validation Curves & Model Diagnosis */
        "ml44-two-curves": diagram("A Flat Pair Means Bias, a Wide Gap Means Variance", 300, () => {
            let s = "";
            const draw = (x, title, train, valid, k, verdict, tEnd, vEnd) => {
                const c = plot(x, 56, 250, 150, { xr: [0.7, 5.3], yr: [0, 140], yl: "RMSE, EUR", yt: [30, 60, 90, 120] });
                let p = c.frame + c.hline(60, "g") + c.path(train.map((v, i) => [i + 1, v]), "s") + c.path(valid.map((v, i) => [i + 1, v]), k);
                train.forEach((v, i) => { p += c.dot(i + 1, v, "s", "", 3.5); });
                valid.forEach((v, i) => { p += c.dot(i + 1, v, k, "", 3.5); });
                ["30", "60", "120", "240", "480"].forEach((t, i) => { p += mid(c.X(i + 1), 220, t, "", 9.4); });
                p += mid(x + 125, 236, "training rows", "", 9.8) + mid(x + 125, 30, title, "w", 11.2) + mid(x + 125, 46, verdict, k);
                p += note(c.X(5.3) + 5, c.Y(vEnd[1]), vEnd[0], k) + note(c.X(5.3) + 5, c.Y(tEnd[1]), tEnd[0], "s");
                return p;
            };
            s += draw(50, "line, area only", [102, 113, 112, 113, 113], [119, 114, 113, 113, 113], "r", "bias: rows will not help", ["", 100], ["both 113", 113]);
            s += draw(410, "random forest", [45, 39, 35, 31, 29], [122, 103, 86, 82, 76], "a", "variance: rows may help", ["train 29", 29], ["valid 76", 76]);
            s += note(304, 156, "← floor 60", "g");
            return s;
        }, "Gap says whether rows help; height over the floor says if anything can", "a"),
        "ml44-validation-k": diagram("Pick k at the Bottom of the Validation Curve", 300, () => {
            const c = plot(70, 34, 470, 176, { xr: [0.6, 7.4], yr: [0, 160], yl: "RMSE, EUR", yt: [0, 50, 100, 150] });
            const ks = [1, 3, 5, 9, 15, 30, 60], tr = [0, 76, 83, 90, 102, 121, 143], va = [127, 107, 100, 101, 110, 126, 143];
            let s = c.frame + c.vline(3, "g") + c.path(tr.map((v, i) => [i + 1, v]), "s") + c.path(va.map((v, i) => [i + 1, v]), "a");
            ks.forEach((k, i) => { s += c.dot(i + 1, tr[i], "s", "", 4) + c.dot(i + 1, va[i], i === 2 ? "g" : "a", "", 4.5) + mid(c.X(i + 1), 224, k, "", 9.6); });
            s += mid(305, 241, "n_neighbors (k)", "", 9.8);
            s += note(c.X(1) + 8, c.Y(132), "validation", "a") + note(c.X(1) + 14, c.Y(8), "training", "s");
            s += card2(566, 40, 140, 46, "k = 1", "0 vs 127: overfit", "r") + card2(566, 102, 140, 46, "k = 5", "83 vs 100: chosen", "g") + card2(566, 164, 140, 46, "k = 60", "143 vs 143: underfit", "r");
            return s;
        }, "Best k = 5 (100 EUR); k = 9 is within the fold-to-fold noise", "g"),
        "ml44-fit-time": diagram("Doubling the Rows Costs a Kernel SVR Far More Than a Line", 280, () => {
            let s = note(24, 30, "work of one fit, compared with 1000 rows", "w", "start", 11.2);
            ["1000 rows", "2000 rows", "4000 rows", "8000 rows"].forEach((t, i) => { s += mid(286 + i * 118, 56, t, "", 10.4); });
            [["linear regression", "about n", ["1×", "2×", "4×", "8×"], "g"],
             ["kernel SVR, low end", "about n²", ["1×", "4×", "16×", "64×"], "a"],
             ["kernel SVR, high end", "about n³", ["1×", "8×", "64×", "512×"], "r"]].forEach(([name, order, vals, k], r) => {
                const y = 68 + r * 52;
                s += card2(20, y, 200, 40, name, order, k);
                vals.forEach((v, i) => { s += card(236 + i * 118, y, 100, 40, v, k, 12); });
            });
            return s;
        }, "Documented scaling, not seconds: time a few sizes on your own machine", "a"),
        "ml44-residual-shape": diagram("Good Residuals Stay Around Zero Everywhere", 300, () => {
            let s = "";
            const draw = (x, title, vals, k, verdict) => {
                const c = plot(x, 56, 270, 160, { xr: [0.4, 3.6], yr: [-110, 110], yl: "mean residual, EUR", yt: [-80, 0, 80] });
                let p = c.frame + c.hline(0, "s");
                vals.forEach((v, i) => {
                    p += c.area(i + 0.72, 0, i + 1.28, v, k) + c.line(i + 0.72, v, i + 1.28, v, k, "", 3);
                    p += mid(c.X(i + 1), v < 0 ? c.Y(v) + 14 : c.Y(v) - 7, (v > 0 ? "+" : "") + v, k);
                    p += mid(c.X(i + 1), 230, ["low", "mid", "high"][i], "", 9.6);
                });
                return p + mid(x + 135, 18, title, "w", 11.2) + mid(x + 135, 32, verdict, k) + mid(x + 135, 245, "third of the predictions", "", 9.6);
            };
            s += draw(56, "kNN, k = 40", [-88, 8, 78], "r", "tilted: misses a pattern");
            s += draw(420, "line", [-2, 2, 1], "g", "flat: nothing left");
            return s;
        }, "Residual = actual − predicted: a shape means the model misses something", "a"),
        "ml44-diagnosis-tree": diagram("Ask These Questions in This Order", 340, () => {
            const rows = [
                ["error far below the floor?", "leakage", "remove the column", "35 EUR, floor 60"],
                ["good in CV, bad live?", "train/serve shift", "compare the columns", "62 → 97 EUR"],
                ["few huge misses?", "noisy labels", "check those rows", "median 53, RMSE 141"],
                ["wide train–valid gap?", "high variance", "rows or simpler model", "29 vs 76 EUR"],
                ["both high and close?", "high bias", "columns or flexibility", "113 vs 113 EUR"],
            ];
            let s = "";
            rows.forEach(([q, name, cure, ex], i) => {
                const y = 14 + i * 55;
                s += card(20, y, 210, 38, q, "b", 11);
                s += arr(234, y + 19, 290, y + 19, "a") + mid(260, y + 12, "yes", "a");
                s += card2(296, y, 200, 38, name, cure, "a");
                s += note(512, y + 23, ex, "s");
                if (i < rows.length - 1) s += arr(125, y + 40, 125, y + 52, "s") + note(134, y + 50, "no", "s");
            });
            return s;
        }, "Stop at the first yes, fix it, then diagnose again", "b"),

        /* ---- 45. Model Interpretation: Permutation Importance, Partial Dependence & SHAP */
        "ml45-shuffle": diagram("Shuffle the Area Column and the Forest Loses Its Skill", 290, () => {
            let s = panel(18, 16, 200, 214, "test flats", "b");
            s += note(44, 66, "area m²", "b") + note(140, 66, "rent", "");
            [[111, 1270], [89, 1250], [82, 1120], [48, 630]].forEach(([a, r], i) => {
                s += pill(40, 78 + i * 34, 64, 26, String(a), "b") + note(140, 95 + i * 34, String(r), "w");
            });
            s += arr(222, 120, 262, 120, "a") + mid(242, 108, "shuffle", "a");
            s += panel(268, 16, 200, 214, "area shuffled", "a");
            s += note(294, 66, "area m²", "a") + note(390, 66, "rent", "");
            [[82, 1270], [48, 1250], [111, 1120], [89, 630]].forEach(([a, r], i) => {
                s += pill(290, 78 + i * 34, 64, 26, String(a), "a") + note(390, 95 + i * 34, String(r), "w");
            });
            s += arr(472, 120, 512, 120, "p") + mid(492, 108, "score", "p");
            s += card2(518, 24, 184, 50, "R² before: 0.913", "true areas", "g");
            s += card2(518, 96, 184, 50, "R² after: about -0.73", "mean of 30 shuffles", "r");
            s += card2(518, 168, 184, 50, "importance 1.643", "0.913 − (−0.73)", "p");
            return s;
        }, "Same model, no refit: the drop in score is the importance", "a"),
        "ml45-noise-rank": diagram("Impurity Importance Ranks a Random Code Second", 300, () => {
            const panelBars = (x, title, k, rows, max, fmt) => {
                let s = panel(x, 14, 336, 232, title, k);
                rows.forEach(([name, v, kind], i) => {
                    const y = 56 + i * 30, w = Math.max(2, Math.round((Math.max(v, 0) / max) * 150));
                    s += note(x + 14, y + 14, name, kind || "") + box(x + 122, y, w, 20, kind || k, 4) + note(x + 128 + w, y + 14, fmt(v), "w");
                });
                return s;
            };
            const f = (v) => v.toFixed(3);
            return panelBars(18, "impurity (training rows)", "p", [["distance_km", 0.278], ["listing_code", 0.212, "r"], ["area_m2", 0.211], ["age_years", 0.185], ["rooms", 0.079], ["has_balcony", 0.035]], 0.3, f) +
                panelBars(366, "permutation (test, AUC drop)", "g", [["distance_km", 0.114], ["area_m2", 0.061], ["listing_code", 0.016, "r"], ["has_balcony", 0.009], ["rooms", 0.003], ["age_years", -0.003]], 0.13, f);
        }, "listing_code is random: on test rows its drop is 0.016 ± 0.035, no real signal", "r"),
        "ml45-ice": diagram("The PD Line Is the Average of the ICE Lines", 320, () => {
            const c = plot(72, 28, 420, 200, { xr: [25, 140], yr: [400, 1750], xl: "area written into every flat (m²)", yl: "predicted rent (EUR)", xt: [28, 54, 81, 107, 134], yt: [500, 900, 1300, 1700] });
            const xs = [28, 54, 81, 107, 134];
            const line = (ys, k, sw) => c.path(xs.map((x, i) => [x, ys[i]]), k, "", sw);
            let s = c.frame;
            [[665, 873, 1119, 1409, 1663], [497, 731, 965, 1393, 1471], [653, 810, 1126, 1408, 1654], [740, 919, 1142, 1425, 1659]].forEach((ys) => { s += line(ys, "s", 1.4); });
            const pd = [635, 836, 1101, 1416, 1591];
            s += line(pd, "g", 3.2);
            pd.forEach((v, i) => { s += c.dot(xs[i], v, "g"); });
            s += card2(520, 40, 180, 50, "grey: 4 ICE lines", "one per flat (of 150)", "s");
            s += card2(520, 104, 180, 50, "green: PD line", "average of all 150", "g");
            s += card2(520, 168, 180, 50, "635 → 1591 EUR", "28 → 134 m²", "a");
            return s;
        }, "PD averages over all flats; ICE shows how single flats differ from that average", "g"),
        "ml45-waterfall": diagram("SHAP Walks from the Average Rent to Lena's Flat", 310, () => {
            const c = plot(78, 30, 610, 196, { xr: [0, 7], yr: [1050, 1480], yl: "EUR", yt: [1100, 1200, 1300, 1400] });
            const steps = [["base", 1122, 1122, "b", "1122"], ["area 111", 1122, 1428, "g", "+306"], ["distance 7.7", 1428, 1400, "r", "−28"], ["age 50", 1400, 1393, "r", "−6"], ["balcony 1", 1393, 1398, "g", "+5"], ["rooms 4", 1398, 1395, "r", "−3"], ["prediction", 1395, 1395, "a", "1395"]];
            let s = c.frame;
            steps.forEach(([name, from, to, k, label], i) => {
                const x = c.X(i + 0.18), w = c.X(i + 0.82) - x;
                const top = c.Y(Math.max(from, to)), flat = from === to;
                s += flat ? box(x, top, w, c.Y(1050) - top, k, 3) : box(x, top, w, Math.max(3, c.Y(Math.min(from, to)) - top), k, 2);
                s += mid(x + w / 2, top - 7, label, k, 11) + mid(x + w / 2, 243, name, "", 9.8);
            });
            return s;
        }, "Base value + the five SHAP values = the model's prediction for this flat", "a"),

        /* ---- 46. Clustering Beyond k-Means */
        "ml46-map": diagram("Each Method Has Its Own Idea of a Group", 320, () => {
            let s = card2(20, 112, 150, 52, "150 renters", "what is a group?", "b");
            const rows = [
                [18, "near one centre", "k-means family", "round, similar size", "g"],
                [80, "a branch of a tree", "agglomerative", "nested, by linkage", "p"],
                [142, "a crowded region", "DBSCAN, HDBSCAN, OPTICS", "any shape, noise", "a"],
                [204, "strongly linked rows", "spectral, affinity prop.", "curves, exemplars", "b"],
            ];
            rows.forEach(([y, idea, algo, shape, k]) => {
                s += arr(174, 138, 214, y + 24, "s") + card2(220, y, 168, 48, idea, "the idea", k) + arr(392, y + 24, 418, y + 24, k) +
                    card(424, y, 168, 48, algo, k, 10.4) + note(602, y + 28, shape, k, "start", 9.6);
            });
            return s;
        }, "Choose the definition of 'group' first, then the algorithm", "b"),

        "ml46-dendrogram": diagram("Cut the Tree to Choose the Groups", 320, () => {
            const c = plot(70, 34, 400, 200, { xr: [0, 7], yr: [0, 13], yl: "merge height", yt: [0, 4, 8, 12] });
            let s = c.frame;
            const join = (x1, h1, x2, h2, h, k) => c.path([[x1, h1], [x1, h], [x2, h], [x2, h2]], k);
            s += join(1, 0, 2, 0, 1, "g") + join(3, 0, 4, 0, 1.41, "g") + join(5, 0, 6, 0, 1.41, "g") + join(1.5, 1, 3.5, 1.41, 6.67, "p") + join(2.5, 6.67, 5.5, 1.41, 11.84, "p");
            s += c.hline(4, "r", "6 4") + c.label(6.05, 4.35, "cut at 4", "r");
            "ABCDEF".split("").forEach((n, i) => { s += mid(c.X(i + 1), c.Y(0) + 15, n, "w", 11); });
            s += c.label(1.4, 1.35, "1.0", "g", "end") + c.label(3.4, 1.8, "1.41", "g", "end") + c.label(5.4, 1.8, "1.41", "g", "end") + c.label(2.4, 7.05, "6.67", "p", "end") + c.label(4, 12.4, "11.84", "p", "middle");
            s += card2(520, 50, 176, 48, "below the cut", "3 groups: AB, CD, EF", "g") + card2(520, 120, 176, 48, "above the cut", "merges not made", "p") + card2(520, 190, 176, 48, "distance_threshold", "the height of the cut", "r");
            return s;
        }, "One tree holds every number of groups; the cut picks one", "g"),

        "ml46-dbscan-kinds": diagram("Core Rows Grow the Group, Border Rows Only Join", 340, () => {
            const c = plot(60, 30, 240, 220, { xr: [4, 16], yr: [1, 12], xl: "budget in 100 EUR", yl: "area in 10 m2", xt: [4, 6, 8, 10, 12, 14, 16], yt: [2, 4, 6, 8, 10, 12] });
            const R = c.X(8.5) - c.X(7), ry = c.Y(3) - c.Y(4.5);
            let s = c.frame;
            s += `<ellipse cx="${c.X(7)}" cy="${c.Y(3)}" rx="${R}" ry="${ry}" fill="rgba(224,175,104,0.07)" stroke="#e0af68" stroke-dasharray="4 4"/>`;
            [["A", 6, 3], ["B", 7, 3], ["C", 6, 4], ["D", 7, 4]].forEach(([n, x, y]) => {
                s += c.dot(x, y, "g", "", 5) + mid(c.X(x) + (x === 6 ? -12 : 0), c.Y(y) + (x === 6 ? 4 : y === 3 ? 17 : -9), n, "g");
            });
            [[11, 7], [12, 7], [11, 8], [12, 8]].forEach(([x, y]) => { s += c.dot(x, y, "b", "", 5); });
            s += c.ring(8, 4, "a", "E", 5) + c.ring(13, 9, "a", "J", 5) + c.ring(9, 11, "r", "K", 5);
            s += c.label(5, 6.2, "eps = 1.5 around B", "a") + c.label(10.6, 5.8, "F G H I: core", "b");
            s += card2(430, 40, 260, 48, "core: A B C D, F G H I", "4 or more within eps", "g") + card2(430, 118, 260, 48, "border: E and J", "too few, but near a core point", "a") +
                card2(430, 196, 260, 48, "noise: K", "no core point within eps", "r");
            return s;
        }, "min_samples = 4 counts the point itself; noise gets the label -1", "a"),

        "ml46-densities": diagram("One Radius Cannot Fit Two Densities", 300, () => {
            let s = "";
            const view = (x, title, k, pairMerged, suburb, line1, line2) => {
                let g = panel(x, 14, 220, 224, title, k);
                const dot = (cx, cy, col) => `<circle cx="${x + cx}" cy="${cy}" r="3.6" fill="${col}"/>`;
                const blue = "#8cc8ff", green = "#73c991", amber = "#e0af68", red = "#f7768e";
                [[0, 0], [8, -7], [-7, 6], [9, 7], [-8, -6], [1, 11], [2, -11]].forEach(([dx, dy]) => {
                    g += dot(45 + dx, 150 + dy, green) + dot(95 + dx, 150 + dy, pairMerged ? green : blue);
                });
                [[0, 0], [22, -14], [-20, 12], [18, 20], [-18, -18], [32, 8], [-4, 26], [4, -28], [-32, -2]].forEach(([dx, dy]) => {
                    g += dot(165 + dx, 90 + dy, suburb === "noise" ? red : amber);
                });
                return g + mid(x + 110, 199, line1, "w", 10.4) + mid(x + 110, 218, line2, k, 10);
            };
            s += view(16, "DBSCAN eps 0.35", "r", false, "noise", "2 dense groups", "suburb: 55 of 60 noise");
            s += view(250, "DBSCAN eps 0.8", "r", true, "group", "dense pair merged", "suburb: 52 of 60 grouped");
            s += view(484, "HDBSCAN", "g", false, "group", "3 groups", "58, 60, 60 and 2 noise");
            return s;
        }, "Sketch: a density method with one radius fits only one density", "p"),

        /* ---- 47. Gaussian Mixtures, EM & Density Estimation */
        "ml47-mixture": diagram("Three Bells Add Up to One Budget Density", 320, () => {
            const bell = (t, m, sd) => Math.exp(-((t - m) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
            const parts = [[575, 57, 0.33, "b"], [1092, 67, 0.33, "p"], [1390, 72, 0.34, "g"]];
            const c = plot(62, 30, 440, 190, { xr: [350, 1650], yr: [0, 0.0027], xl: "budget in EUR", yl: "density", xt: [400, 575, 1092, 1390, 1600] });
            const sum = Array.from({ length: 261 }, (_, i) => [350 + i * 5, parts.reduce((a, [m, sd, w]) => a + w * bell(350 + i * 5, m, sd), 0)]);
            let s = c.frame + c.path(sum, "a", "", 6);
            parts.forEach(([m, sd, w, k]) => { s += c.fn((t) => w * bell(t, m, sd), k, "4 3", 220); });
            s += c.vline(1250, "r");
            s += c.label(575, 0.0026, "students", "b", "middle") + c.label(1050, 0.0026, "professionals", "p", "middle") + c.label(1430, 0.0026, "families", "g", "middle");
            s += card2(526, 40, 176, 46, "thick amber line", "sum of the three", "a") + card2(526, 102, 176, 46, "renter: 1250", "red dashed line", "r");
            s += card2(526, 164, 176, 46, "1092 bell: 27%", "1390 bell: 73%", "g");
            return s;
        }, "A mixture is a weighted sum of bells; a point's share of each is its responsibility", "a"),
        "ml47-em-loop": diagram("EM Alternates Between Memberships and Bells", 300, () => {
            let s = card2(24, 84, 176, 70, "Start: two bells", "means 8 and 12", "s");
            s += card2(282, 30, 190, 66, "E step", "share out each rent", "p") + card2(282, 156, 190, 66, "M step", "weighted averages", "a");
            s += card2(540, 30, 156, 66, "Stop", "when the gain is tiny", "g");
            s += arr(202, 106, 278, 72, "s");
            s += curve("M 476 66 C 530 96 530 156 478 188", "p") + curve("M 278 188 C 224 160 224 108 278 80", "a");
            s += mid(377, 122, "rent 9.5 → 62% A", "p") + mid(377, 141, "new means 8.57, 12.44", "a");
            s += arr(474, 52, 536, 52, "g");
            s += mid(360, 244, "log likelihood: −19.57 → −18.74 after one round → about −18.66 at the end", "w");
            return s;
        }, "Each round does not lower the likelihood, but the end point depends on the start", "a"),
        "ml47-covariance": diagram("Four Covariance Types Allow Four Kinds of Shape", 270, () => {
            const ell = (x, y, rx, ry, rot, k) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="rgba(140,200,255,0.10)" stroke="${{ b: "#8cc8ff", g: "#73c991" }[k]}" stroke-width="2"/>`;
            const shapes = [
                ["full", "own shape and tilt", [52, 17, -35], [30, 24, 30]],
                ["tied", "one shared shape", [46, 18, -30], [46, 18, -30]],
                ["diag", "upright, own size", [50, 18, 0], [18, 36, 0]],
                ["spherical", "circles, own radius", [36, 36, 0], [22, 22, 0]],
            ];
            return shapes.map(([name, sub, a, b], i) => {
                const x = 20 + i * 174;
                return panel(x, 20, 158, 190, `"${name}"`, "s") + ell(x + 62, 90, ...a, "b") + ell(x + 100, 150, ...b, "g") + mid(x + 79, 200, sub, "w");
            }).join("");
        }, "Fewer allowed shapes mean fewer numbers to learn and less freedom to fit", "p"),
        "ml47-bandwidth": diagram("Bandwidth Decides Whether You See Spikes, Groups or One Hump", 270, () => {
            const data = [1384.1,1193.3,606.3,1068.1,1340.2,460.2,1003.5,1081.1,543.4,1100.6,1045.2,1034.2,509.6,1330.4,586.2,1099.1,1357.9,1441.9,588.8,636.4,1098.5,1435.2,1060.6,1397.2,1366.8,1379.3,1209.8,1067.8,1359.4,1411.5,1318.1,1093.7,662.9,1387.7,985.0,700.9,587.7,648.7,516.0,1435.5,1374.0,1030.1,1415.1,1467.2,1123.4,589.2,1154.7,1182.4,1422.3,568.9,556.6,539.9,1364.7,592.2,1505.8,1105.7,1069.1,1198.5,582.5,611.0,653.0,1103.4,1440.4,1099.5,1064.5,491.7,1558.0,614.2,514.2,1373.6,1506.7,597.7,1372.5,562.0,1022.4,1309.7,1202.2,586.8,1051.4,604.2,1331.6,1415.0,1131.8,598.3,457.5,1027.0,1305.3,578.7,1298.9,1536.7,1061.1,516.9,1146.8,583.5,1263.7,1407.7,556.3,492.9,1342.1,952.3,1292.9,1372.8,1095.7,673.6,555.1,1403.9,537.7,556.2,962.2,1367.9,1504.9,1082.4,1156.4,562.3,1468.9,607.4,602.5,1241.8,994.1,1477.8,611.5,1167.7,1078.9,1449.4,1489.6,1053.0,1345.1,567.6,1098.4,981.8,609.2,646.7,466.9,1055.8,1128.5,600.1,1315.1,1319.4,1231.5,1432.5,451.0,1381.9,1176.6,1082.8,544.4,1423.6,1126.5,1322.4,1160.3,648.3];
            const kde = (h) => (t) => data.reduce((a, x) => a + Math.exp(-((t - x) ** 2) / (2 * h * h)), 0) / (data.length * h * Math.sqrt(2 * Math.PI));
            return [[5, "width 5 EUR", "spikes: too small", "r", 0.0045], [40, "width 40 EUR", "three groups ← chosen", "g", 0.0024], [400, "width 400 EUR", "one hump: too large", "r", 0.0024]].map(([h, title, sub, k, ymax], i) => {
                const x = 20 + i * 232;
                const c = plot(x + 16, 62, 184, 110, { xr: [300, 1700], yr: [0, ymax], xt: [600, 1100, 1400] });
                return panel(x, 16, 216, 196, title, k) + c.frame + c.fn(kde(h), k, "", 360) + mid(x + 108, 204, sub, k);
            }).join("");
        }, "Choose the width on held-out data, not by eye and not by name", "g"),

        /* ---- 48. PCA in Depth, SVD, NMF & Other Decompositions */
        "ml48-svd": diagram("One Table Splits into Scores, Strengths and Directions", 260, () => {
            let s = card2(14, 66, 130, 92, "Xc", "8 flats × 4", "b");
            s += mid(165, 116, "=", "w", 18);
            s += card2(186, 66, 130, 92, "U", "8 × 4: per flat", "p");
            s += mid(336, 116, "×", "w", 16);
            s += panel(356, 40, 160, 150, "S: strengths", "a");
            ["5.17", "2.25", "0.45", "0.11"].forEach((v, i) => { s += txt(392 + i * 30, 86 + i * 26, v, i < 2 ? "#e0af68" : "#94a0ad", 11.4); });
            s += mid(536, 116, "×", "w", 16);
            s += card2(556, 66, 150, 92, "Vt", "4 × 4: directions", "g");
            s += mid(79, 180, "centred columns") + mid(251, 180, "U × S = scores") + mid(631, 180, "rows = components_");
            return s;
        }, "PCA is this split: keep the first k strengths and their directions", "a"),
        "ml48-rebuild": diagram("The Error Is What You Dropped", 304, () => {
            const c = plot(80, 34, 400, 180, { xr: [-0.6, 3.6], yr: [0, 36], yl: "reconstruction error", xl: "directions kept (k)", xt: [0, 1, 2, 3], yt: [0, 10, 20, 30] });
            let s = c.frame;
            [[0, 32, "32", "r"], [1, 5.259, "5.26", "a"], [2, 0.217, "0.22", "g"], [3, 0.012, "0.01", "g"]].forEach(([k, v, label, col]) => { s += c.bar(k, v, 0.55, col, label); });
            s += card2(520, 40, 180, 52, "keep 1", "drops 5.04+0.21+0.01", "a");
            s += card2(520, 106, 180, 52, "keep 2", "drops 0.21+0.01", "g");
            s += card2(520, 172, 180, 52, "keep 3", "drops 0.01", "g");
            return s;
        }, "Error = sum of the squared singular values you leave out", "g"),
        "ml48-solver": diagram("How svd_solver=\"auto\" Picks a Solver", 300, () => {
            const q = (y, a, b) => card2(30, y, 300, 44, a, b, "b");
            const r = (y, a, b, k) => card2(440, y, 260, 44, a, b, k);
            let s = q(16, "columns ≤ 1000 and", "rows ≥ 10 × columns?") + q(84, "rows ≤ 500 and", "columns ≤ 500?") + q(152, "k a whole number below", "80% of the smaller side?");
            s += r(16, "covariance_eigh", "200 × 7 flats", "g") + r(84, "full", "200 × 50", "p") + r(152, "randomized", "600 × 600, k = 10", "a") + r(208, "full", "600 × 600, k = 0.9", "p");
            [38, 106, 174].forEach((y) => { s += arr(334, y, 434, y, "g") + mid(384, y - 7, "yes", "g"); });
            s += arr(180, 62, 180, 80, "s") + note(188, 75, "no") + arr(180, 130, 180, 148, "s") + note(188, 143, "no");
            s += seg(180, 198, 180, 230, "s") + arr(180, 230, 434, 230, "s") + mid(300, 223, "no");
            return s;
        }, "First matching rule wins; sparse input goes to arpack instead", "a"),
        "ml48-nmf": diagram("A Renter's Ratings Are a Sum of Two Tastes", 290, () => {
            const x0 = 250, cw = 76;
            const row = (y, label, vals, k) => note(20, y + 20, label, k) + vals.map((v, i) => card(x0 + i * cw, y, cw - 8, 30, v, k)).join("");
            let s = "";
            for (let i = 0; i < 5; i++) s += mid(x0 + i * cw + 34, 24, `flat ${i + 1}`);
            s += row(34, "taste A (row 1 of H)", ["1.54", "1.59", "0.38", "0.00", "1.15"], "b");
            s += row(78, "taste B (row 2 of H)", ["0.41", "0.00", "1.65", "1.71", "0.77"], "p");
            s += mid(360, 134, "renter 3 in W: 3.08 of A and 0.58 of B", "a", 11.4);
            s += row(150, "3.08 × A + 0.58 × B", ["5.0", "4.9", "2.1", "1.0", "4.0"], "g");
            s += row(194, "renter 3 rated", ["5", "none", "none", "1", "4"], "s");
            return s;
        }, "Parts only add: rated cells are matched, empty ones get a guess", "a"),
        "ml48-pls": diagram("PLS Gets There with Fewer Directions", 320, () => {
            const c = plot(80, 34, 420, 206, { xr: [0.7, 7.3], yr: [60, 112], yl: "cross-validated MAE, EUR", xl: "number of components", xt: [1, 2, 3, 4, 5, 6, 7], yt: [70, 80, 90, 100, 110] });
            const pca = [107.5, 79.8, 75.1, 74.4, 74.1, 73.9, 69.1], pls = [94.6, 74.4, 72.8, 72.7, 70.9, 68.9, 69.1];
            let s = c.frame + c.hline(74.4, "s");
            s += c.path(pca.map((v, i) => [i + 1, v]), "r") + c.path(pls.map((v, i) => [i + 1, v]), "g");
            pca.forEach((v, i) => { s += c.dot(i + 1, v, "r", "", 4); });
            pls.forEach((v, i) => { s += c.dot(i + 1, v, "g", "", 4); });
            s += c.label(1.15, 107.5, "PCA 107.5", "r") + c.label(0.78, 79, "PLS 94.6", "g");
            s += card2(528, 56, 172, 52, "PLS (green)", "74.4 at k = 2", "g");
            s += card2(528, 122, 172, 52, "PCA (red)", "74.4 only at k = 4", "r");
            s += card2(528, 188, 172, 52, "all 7", "both 69.1", "s");
            return s;
        }, "Directions chosen with the target in view need fewer of them", "g"),

        /* ---- 49. Manifold Learning: t-SNE, Isomap & Friends */
        "ml49-horseshoe": diagram("Through the Air 2.4 km, Along the Line 7.2 km", 300, () => {
            const c = plot(70, 34, 360, 180, { xr: [-0.5, 3.5], yr: [-0.4, 2.8], xl: "km east", yl: "km north", xt: [0, 1, 2, 3], yt: [0, 1, 2] });
            const P = [[0, 0], [1, 0], [2, 0], [2.8, 0.6], [2.8, 1.8], [2, 2.4], [1, 2.4], [0, 2.4]];
            let s = c.frame + c.path(P, "a", "", 2.4) + c.line(0, 0, 0, 2.4, "r", "6 5");
            P.forEach(([x, y], i) => { s += c.dot(x, y, i === 0 || i === 7 ? "g" : "b"); });
            s += c.label(-0.32, -0.04, "A", "w") + c.label(-0.32, 2.36, "H", "w") + c.label(0.12, 1.2, "2.4 km through the air", "r");
            s += card2(480, 56, 210, 48, "along the line: 7.2 km", "1+1+1+1.2+1+1+1", "a");
            s += card2(480, 122, 210, 48, "straight: 2.4 km", "crosses empty space", "r");
            s += mid(585, 200, "Isomap keeps the orange route", "g");
            return s;
        }, "On a bent sheet, trust short hops, not long straight lines", "a"),

        "ml49-short-circuit": diagram("Too Many Neighbours Short-Circuit the Swiss Roll", 290, () => {
            const c = plot(80, 38, 420, 170, { xr: [0, 6], yr: [0, 1.15], xl: "n_neighbors", yl: "correlation with t", yt: [0, 0.5, 1] });
            const rows = [[5, 0.99], [8, 0.99], [10, 0.99], [12, 0.82], [15, 0.57], [20, 0.12]];
            let s = c.frame;
            rows.forEach(([k, v], i) => { s += c.bar(i + 0.5, v, 0.55, v > 0.9 ? "g" : "r", v.toFixed(2)) + mid(c.X(i + 0.5), 223, k, "", 9.4); });
            s += card2(530, 60, 160, 48, "5 to 10", "sheet unrolled", "g");
            s += card2(530, 130, 160, 48, "12 and more", "joins jump layers", "r");
            return s;
        }, "Check several neighbour counts: one bad join can ruin every route", "r"),

        "ml49-tails": diagram("The Heavy Tail Lets Unrelated Flats Sit Far Apart", 300, () => {
            const c = plot(70, 34, 400, 180, { xr: [0, 5], yr: [0, 1.05], xl: "distance d", yl: "similarity", xt: [0, 1, 2, 3, 4, 5], yt: [0, 0.5, 1] });
            let s = c.frame + c.fn((d) => Math.exp(-d * d / 2), "b") + c.fn((d) => 1 / (1 + d * d), "a");
            s += c.hline(0.1, "s") + c.dot(2.15, 0.1, "b") + c.dot(3, 0.1, "a");
            s += c.label(1.3, 0.72, "Student t", "a") + c.label(0.2, 0.3, "Gaussian", "b") + c.label(4.2, 0.14, "0.10", "");
            s += card2(500, 52, 196, 48, "Gaussian: d = 2.1", "original space", "b");
            s += card2(500, 120, 196, 48, "Student t: d = 3.0", "on the map", "a");
            s += mid(598, 198, "same similarity, more room", "g");
            return s;
        }, "A Gaussian measures p; a heavier-tailed t curve measures q", "a"),

        "ml49-map-lies": diagram("t-SNE Keeps the Groups but Not Their Sizes or Gaps", 300, () => {
            const dot = (x, y, r, k, label) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x, y + 4, label, C.text, 11.4);
            let s = panel(18, 16, 336, 224, "data", "b") + panel(366, 16, 336, 224, "t-SNE map", "a");
            s += dot(52, 130, 11, "b", "A") + dot(100, 130, 11, "b", "B") + dot(296, 130, 40, "b", "C");
            s += mid(76, 164, "gap 9.9") + mid(196, 120, "gap 48.7") + seg(114, 130, 252, 130, "s", "4 4");
            s += mid(186, 214, "C is 9.0 × as wide", "b");
            s += seg(492, 180, 576, 180, "s", "4 4") + seg(482, 163, 516, 88, "s", "4 4") + seg(586, 163, 533, 87, "s", "4 4");
            s += dot(474, 180, 17, "a", "A") + dot(594, 180, 17, "a", "B") + dot(524, 71, 17, "a", "C");
            s += mid(534, 196, "gap 31.4") + mid(456, 122, "gap 31.3") + mid(606, 122, "gap 33.8");
            s += mid(534, 222, "all one size ← lost", "r");
            return s;
        }, "Read a map for who belongs together; measure sizes and gaps in the data", "a"),

        /* ---- 50. Anomaly & Novelty Detection */
        "ml50-two-settings": diagram("Clean Training Data Changes What the Detector Can Find", 300, () => {
            const good = [[0, 0], [14, -10], [28, 4], [8, 16], [34, -16], [46, -4], [22, 22], [50, -24], [40, 14], [60, -14], [18, -24], [56, 8]];
            const bad = [[0, 0], [16, 10], [6, 22], [26, 0]];
            const cloud = (x, y) => good.map(([a, b]) => `<circle cx="${x + a * 1.5}" cy="${y + b}" r="4.5" fill="${P.b[0]}"/>`).join("");
            const odd = (x, y, k) => bad.map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="5" fill="${C.bg}" stroke="${P[k][0]}" stroke-width="2"/>`).join("");
            let s = panel(18, 14, 336, 230, "Outlier detection", "a") + panel(366, 14, 336, 230, "Novelty detection", "g");
            s += mid(186, 62, "training data is polluted", "a") + cloud(60, 130) + odd(250, 150, "r") + note(236, 196, "odd rows inside", "r");
            s += mid(186, 224, "fit and judge the same rows", "w");
            s += mid(450, 62, "training: clean", "g") + cloud(386, 130) + seg(530, 74, 530, 200, "s", "4 4");
            s += mid(620, 62, "new rows", "g") + odd(600, 140, "r") + note(580, 190, "judged later", "r");
            s += mid(534, 224, "fit once, judge only new rows", "w");
            return s;
        }, "Polluted data: find the core. Clean data: ask whether a new row belongs", "a"),
        "ml50-score-line": diagram("The Threshold Moves but the Scores Stay", 290, () => {
            const X = (v) => 170 + ((v + 0.65) / 0.2) * 510;
            const row = (y, name, line, verdict) => {
                let s = note(20, y + 4, name, "w") + note(20, y + 20, `offset_ = ${line === -0.5 ? "−0.5" : "−0.613"}`, "a");
                s += seg(170, y, 680, y, "s") + seg(X(line), y - 9, X(line), y + 16, "a", "5 4", 2);
                [[-0.614, "scam", "−0.614"], [-0.503, "small flat", "−0.503"], [-0.471, "normal", "−0.471"]].forEach(([v, label, t], i) => {
                    const out = v < line;
                    s += `<circle cx="${X(v)}" cy="${y}" r="7" fill="${out ? P.r[1] : P.g[1]}" stroke="${out ? P.r[0] : P.g[0]}" stroke-width="2"/>`;
                    s += mid(X(v), y - 14 - (i === 1 ? 14 : 0), `${label} ${t}`, out ? "r" : "g");
                });
                s += mid(420, y + 34, verdict);
                return s;
            };
            return note(170, 26, "← more odd", "r") + note(680, 26, "more normal →", "g", "end") +
                row(86, "\"auto\"", -0.5, "left of the line = outlier: scam and small flat flagged") +
                row(184, "0.04", -0.613, "only the scam flagged (just left of the line)");
        }, "contamination sets offset_; score_samples does not change", "a"),
        "ml50-isolation-cuts": diagram("Two Cuts Isolate an Odd Listing", 320, () => {
            const c = plot(70, 24, 420, 204, { xr: [20, 130], yr: [500, 1600], xl: "area in m2", yl: "rent in EUR", xt: [30, 60, 90, 120], yt: [700, 1100, 1500] });
            const pts = [[30, 700], [45, 780], [50, 950], [62, 900], [70, 1150], [85, 1100], [100, 1500], [120, 1450]];
            let s = c.frame + c.area(75, 500, 130, 880, "r");
            s += c.line(20, 880, 130, 880, "a", "", 2) + c.line(75, 500, 75, 880, "p", "", 2);
            pts.forEach(([a, r]) => { s += c.dot(a, r, "b"); });
            s += c.ring(110, 850, "r", "", 7) + c.label(108, 780, "110 m2, 850 EUR", "r", "middle");
            s += c.label(22, 915, "cut 1", "a") + c.label(73, 600, "cut 2", "p", "end");
            s += card2(520, 40, 180, 50, "cut 1: rent < 880", "3 listings left", "a");
            s += card2(520, 108, 180, 50, "cut 2: area > 75", "scam alone: h = 2", "r");
            s += card2(520, 176, 180, 50, "a flat in the crowd", "needs more cuts", "b");
            return s;
        }, "Short average path over many random trees = high anomaly score", "r"),
        "ml50-lof-density": diagram("LOF Judges a Point Against Its Own Neighbourhood", 270, () => {
            const X = (v) => 40 + ((v - 14) / 21) * 640;
            let s = seg(30, 130, 695, 130, "s") + note(695, 174, "rent per m2", "", "end");
            [15, 15.2, 15.4].forEach((v) => { s += `<circle cx="${X(v)}" cy="130" r="4.5" fill="${P.b[0]}"/>`; });
            [25, 28, 31, 34].forEach((v) => { s += `<circle cx="${X(v)}" cy="130" r="6" fill="${P.b[0]}"/>` + mid(X(v), 154, v); });
            s += `<circle cx="${X(17)}" cy="130" r="7" fill="${P.r[1]}" stroke="${P.r[0]}" stroke-width="2"/>` + mid(X(17), 154, "17.0", "r");
            s += mid(X(15.2), 154, "15–15.4", "b");
            s += card2(24, 30, 170, 50, "tight group", "gaps 0.2, LOF ≈ 1", "b");
            s += card2(230, 30, 190, 50, "17.0: gap 1.6", "LOF 4.96 ← outlier", "r");
            s += card2(470, 30, 220, 50, "loose group", "gaps 3, LOF 1.00", "g");
            s += arr(X(15.2), 84, X(15.2), 116, "b") + arr(X(17) + 30, 84, X(17) + 4, 117, "r") + arr(X(29.5), 84, X(29.5), 116, "g");
            s += mid(360, 196, "a single distance limit of 1.5 would also flag the whole loose group", "w");
            return s;
        }, "LOF = neighbours' density ÷ own density", "p"),
        "ml50-robust-ellipse": diagram("Outliers Stretch the Ordinary Ellipse, Not the Robust One", 340, () => {
            const c = plot(70, 24, 430, 230, { xr: [-10, 180], yr: [0, 2200], xl: "area in m2", yl: "rent in EUR", xt: [0, 50, 100, 150], yt: [500, 1000, 1500, 2000] });
            const ell = ([mx, my], [[a, b], [, d]], k, dash) => {
                const l11 = Math.sqrt(a), l21 = b / l11, l22 = Math.sqrt(d - l21 * l21);
                return c.path(Array.from({ length: 73 }, (_, i) => {
                    const t = (i / 72) * 2 * Math.PI;
                    return [mx + 2.5 * l11 * Math.cos(t), my + 2.5 * (l21 * Math.cos(t) + l22 * Math.sin(t))];
                }), k, dash, 2);
            };
            let s = c.frame;
            [[97, 1160], [125, 1640], [60, 750], [89, 1250], [50, 1020], [84, 1250], [82, 1120], [48, 590], [56, 720], [110, 1210], [67, 930], [42, 680], [95, 1320], [53, 710], [102, 1350], [122, 1440], [47, 920], [99, 1340], [29, 310], [111, 1270], [136, 1440], [65, 700], [113, 1370], [112, 1260], [27, 860], [51, 860], [134, 1390], [76, 1100], [110, 1390], [131, 1400], [54, 660], [137, 1690], [49, 800], [80, 1040], [79, 1190], [72, 1130], [130, 1390], [30, 760], [47, 790], [103, 1470]]
                .forEach(([a, r]) => { s += c.dot(a, r, "b", "", 3.2); });
            [[110, 520], [95, 480], [125, 700], [80, 390], [105, 610], [120, 640], [90, 430], [70, 350]].forEach(([a, r]) => { s += c.ring(a, r, "r", "", 4.5); });
            s += ell([85.6, 1015.5], [[1029.9, 8057.9], [8057.9, 151420.6]], "a", "6 4") + ell([83.4, 1120.9], [[1222.2, 11860.5], [11860.5, 128564.7]], "g", "");
            s += c.label(124, 330, "40 scams (8 × 5)", "r");
            s += card2(530, 50, 170, 54, "ordinary (dashed)", "scam at 2.4: inside", "a");
            s += card2(530, 124, 170, 54, "robust (solid)", "scam at 7.4: outside", "g");
            s += note(530, 210, "ellipses drawn at", "") + note(530, 226, "distance 2.5", "");
            return s;
        }, "Masking: enough outliers make themselves look normal to the plain estimate", "g"),

        /* ---- 51. Time Series Forecasting with Machine Learning */
        "ml51-series": diagram("Nestly Demand Rises Every Year and Peaks Around September", 320, () => {
            const v = [740, 714, 690, 696, 762, 815, 916, 1007, 977, 966, 965, 910, 851, 785, 805, 852, 844, 939, 965, 1036, 1045, 1086, 1020, 1015,
                961, 915, 838, 923, 991, 1064, 1084, 1169, 1179, 1177, 1198, 1091, 1063, 1056, 1004, 1044, 1103, 1171, 1201, 1293, 1357, 1263, 1300, 1227];
            const c = plot(58, 32, 640, 190, { xr: [0, 47], yr: [600, 1450], yl: "requests per month", yt: [700, 900, 1100, 1300] });
            let s = c.area(36, 600, 47, 1450, "a") + c.frame;
            s += c.path(v.slice(0, 37).map((y, i) => [i, y]), "b") + c.path(v.slice(36).map((y, i) => [i + 36, y]), "a");
            [[0, 11, 846], [12, 23, 937], [24, 35, 1049], [36, 47, 1174]].forEach(([a, b, m], k) => {
                s += c.line(a, m, b, m, "s", "5 4", 1.4) + c.label(a + 5.5, 640, `${2023 + k}: avg ${m}`, "w", "middle");
            });
            [8, 20, 32, 44].forEach((i) => { s += c.ring(i, v[i], "p", "", 5); });
            s += c.label(8, 1080, "September peak", "p", "middle") + c.label(41.5, 1420, "test year", "a", "middle");
            return s;
        }, "Trend (higher level each year) plus season (same wave each year): both must be modelled.", "b"),
        "ml51-lag-table": diagram("One Row: January 2026 Is Described Only by Earlier Months", 290, () => {
            let s = note(20, 24, "series (requests)", "b");
            const head = [["Jan 25", "961"], ["Oct 25", "1177"], ["Nov 25", "1198"], ["Dec 25", "1091"], ["Jan 26", "1063"]];
            const xs = [20, 230, 360, 490, 610];
            head.forEach(([m, val], i) => { s += card2(xs[i], 34, 90, 42, val, m, i === 4 ? "g" : "b"); });
            s += mid(170, 60, "· · ·", "", 14);
            const cols = [["lag_12", "961", 20, 90], ["roll_3", "1155.3", 360, 90], ["lag_1", "1091", 490, 90], ["target y", "1063", 610, 90]];
            s += seg(275, 82, 535, 82, "p") + seg(275, 76, 275, 82, "p") + seg(535, 76, 535, 82, "p") + seg(405, 76, 405, 82, "p");
            s += arr(65, 80, 65, 152, "b") + arr(405, 84, 405, 152, "p") + arr(562, 80, 562, 152, "b") + arr(655, 80, 655, 152, "g");
            s += note(74, 120, "shift(12)", "b") + note(398, 120, "mean of 3", "p", "end") + note(570, 120, "shift(1)", "b") + note(663, 120, "today", "g");
            cols.forEach(([name, val, x, w]) => { s += card2(x, 156, w, 46, val, name, name === "target y" ? "g" : name === "roll_3" ? "p" : "b"); });
            s += card2(130, 156, 90, 46, "36", "t", "s") + note(20, 224, "one training row of the table; every input was known on 31 December 2025", "w");
            return s;
        }, "Shift first, then roll: no input may contain the month it predicts.", "g"),
        "ml51-walk-forward": diagram("Walk Forward: Every Fold Tests the Months After Its Training", 300, () => {
            const X = (m) => 90 + m * 12.6;
            let s = "";
            [["2023", 0], ["2024", 12], ["2025", 24], ["2026", 36]].forEach(([yr, m]) => { s += mid(X(m + 6), 22, yr, "w") + seg(X(m), 30, X(m), 222, "s", "3 5", 1); });
            [24, 30, 36, 42].forEach((cut, k) => {
                const y = 40 + k * 46;
                s += note(20, y + 19, `fold ${k + 1}`, "w");
                s += card(X(0), y, cut * 12.6 - 4, 30, `train ${cut} months`, "b", 10.6);
                s += card(X(cut), y, 6 * 12.6 - 3, 30, "test 6", "a", 10.6);
                if (cut < 42) s += mid(X(cut + 6) + (48 - cut - 6) * 6.3, y + 19, "not used", "", 9.8);
            });
            s += note(90, 240, "time →", "");
            return s;
        }, "The test block is always later than the training bar: that is the real forecasting job.", "a"),
        "ml51-recursive-direct": diagram("Recursive Reuses Its Forecasts, Direct Never Does", 320, () => {
            let s = panel(14, 12, 692, 118, "recursive: one model, run again and again", "a");
            s += card2(30, 62, 130, 46, "real months", "to Dec 2025", "b") + card2(215, 62, 120, 46, "Jan 1055", "forecast", "a") +
                card2(390, 62, 120, 46, "Feb 1007", "forecast", "a") + card2(565, 62, 120, 46, "Mar 950", "forecast", "a");
            s += arr(164, 85, 211, 85, "s") + arr(339, 85, 386, 85, "a") + arr(514, 85, 561, 85, "a");
            s += mid(362, 56, "feeds", "a") + mid(537, 56, "feeds", "a");
            s += panel(14, 140, 692, 124, "direct: one model per month", "g");
            s += card2(30, 186, 130, 62, "real months", "to Dec 2025", "b");
            [["model 1", "Jan 1055", 215], ["model 2", "Feb 1021", 390], ["model 3", "Mar 956", 565]].forEach(([m, f, x]) => {
                s += card2(x, 194, 120, 46, f, m, "g");
            });
            s += seg(95, 182, 95, 176, "g") + seg(95, 176, 625, 176, "g") + arr(275, 176, 275, 190, "g") + arr(450, 176, 450, 190, "g") + arr(625, 176, 625, 190, "g");
            return s;
        }, "On 2026: recursive MAE 38.3, direct 27.9 (linear model). Direct costs 12 fits.", "g"),
        "ml51-trees-trend": diagram("A Forest Stays Flat While Demand Keeps Rising", 330, () => {
            const real = [1063, 1056, 1004, 1044, 1103, 1171, 1201, 1293, 1357, 1263, 1300, 1227];
            const level = [1055, 1027, 1012, 1024, 1043, 1114, 1154, 1169, 1173, 1172, 1167, 1113];
            const change = [1077, 1026, 939, 1038, 1112, 1184, 1204, 1288, 1301, 1295, 1323, 1190];
            const c = plot(58, 32, 500, 200, { xr: [1, 12], yr: [900, 1400], xl: "month of 2026", yl: "requests", xt: [1, 3, 6, 9, 12], yt: [900, 1000, 1100, 1200, 1300, 1400] });
            const pts = (a) => a.map((y, i) => [i + 1, y]);
            let s = c.frame + c.hline(1198, "s") + c.label(1.1, 1210, "highest training value 1198", "");
            s += c.path(pts(real), "b") + c.path(pts(level), "r") + c.path(pts(change), "g", "6 4");
            real.forEach((y, i) => { s += c.dot(i + 1, y, "b", "", 3.5); });
            s += seg(574, 70, 598, 70, "b", "", 2) + note(604, 74, "real", "b");
            s += seg(574, 100, 598, 100, "g", "6 4", 2) + note(604, 98, "forest on", "g") + note(604, 111, "yearly change", "g") + note(604, 124, "MAE 24.5", "g");
            s += seg(574, 156, 598, 156, "r", "", 2) + note(604, 154, "forest on", "r") + note(604, 167, "the level", "r") + note(604, 180, "MAE 72.9", "r");
            return s;
        }, "A tree cannot go above what it saw: give it a target without the trend.", "r"),

        /* ---- 52. Neural Networks: From One Neuron to the Multi-Layer Perceptron */
        "ml52-neuron": diagram("One Neuron: Weigh, Add, Bend", 260, () => {
            let s = card2(24, 40, 130, 48, "x1 = 0.5", "scaled area", "b") + card2(24, 134, 130, 48, "x2 = -1.0", "scaled distance", "b");
            s += arr(158, 64, 270, 100, "a") + arr(158, 158, 270, 122, "a");
            s += note(196, 64, "× 0.5", "a") + note(196, 168, "× -0.8", "a");
            s += card2(274, 86, 150, 50, "z = 1.25", "add, plus bias 0.2", "p");
            s += arr(428, 111, 466, 111, "p");
            const c = plot(486, 46, 100, 130, { xr: [-5, 5], yr: [0, 1], xt: [-5, 0, 5], yt: [0, 1], yl: "sigmoid" });
            s += c.frame + c.fn((z) => 1 / (1 + Math.exp(-z)), "p") + c.vline(1.25, "s") + c.dot(1.25, 0.7773, "g");
            s += arr(596, 80, 620, 80, "g") + card2(624, 56, 82, 48, "0.7773", "output", "g");
            return s;
        }, "A sigmoid neuron is logistic regression: weighted sum, then squash", "b"),
        "ml52-xor": diagram("A Hidden Layer Moves the Points Until One Line Works", 320, () => {
            let s = panel(16, 14, 330, 250, "inputs: no line works", "r") + panel(374, 14, 330, 250, "hidden values: one line works", "g");
            const a = plot(80, 66, 220, 150, { xr: [-0.3, 1.4], yr: [-0.3, 1.4], xl: "x1 = large", yl: "x2 = central", xt: [0, 1], yt: [0, 1] });
            s += a.frame + a.dot(0, 1, "g", "fast", 7) + a.dot(1, 0, "g", "fast", 7) + a.ring(0, 0, "r", "waits", 7) + a.ring(1, 1, "r", "waits", 7);
            const b = plot(438, 66, 220, 150, { xr: [-0.3, 2.5], yr: [-0.3, 1.4], xl: "h1 = max(0, x1+x2)", yl: "h2", xt: [0, 1, 2], yt: [0, 1] });
            s += b.frame + b.line(0.0, -0.25, 2.5, 1.0, "a", "6 4") + b.ring(0, 0, "r", "", 7) + b.dot(1, 0, "g", "fast ×2", 7) + b.ring(2, 1, "r", "", 7);
            s += b.label(0, 0.18, "waits", "r", "middle") + b.label(2, 1.18, "waits", "r", "middle");
            s += b.label(1.15, 0.85, "h1 − 2 h2 = 0.5", "a", "end");
            return s;
        }, "h2 = max(0, x1 + x2 − 1): new coordinates make the classes separable", "g"),
        "ml52-activations": diagram("Three Activations Bend the Sum, Identity Does Not", 260, () => {
            let s = "";
            [["relu", (z) => Math.max(0, z), [-1.5, 4], "a", "default"], ["tanh", Math.tanh, [-1.5, 1.5], "p", "-1 to 1"],
                ["logistic", (z) => 1 / (1 + Math.exp(-z)), [-0.25, 1.25], "g", "0 to 1"], ["identity", (z) => z, [-4, 4], "r", "no bend"]]
                .forEach(([name, f, yr, k, sub], i) => {
                    const x = 16 + i * 175;
                    s += panel(x, 14, 163, 190, `${name}: ${sub}`, k);
                    const c = plot(x + 34, 64, 112, 108, { xr: [-4, 4], yr, xl: "sum z", xt: [-4, 0, 4], yt: name === "relu" ? [0, 4] : name === "tanh" ? [-1, 1] : name === "logistic" ? [0, 1] : [-4, 4] });
                    s += c.frame + c.vline(0) + c.fn(f, k);
                });
            return s;
        }, "Without a bend, stacked layers collapse into a single linear layer", "a"),
        "ml52-forward": diagram("The Forward Pass of the 2-2-1 Network", 300, () => {
            const N = { x1: [90, 70, "x1", "b"], x2: [90, 190, "x2", "b"], h1: [340, 70, "h1", "p"], h2: [340, 190, "h2", "p"], p: [590, 130, "p", "g"] };
            let s = net(N, [["x1", "h1"], ["x1", "h2"], ["x2", "h1"], ["x2", "h2"], ["h1", "p"], ["h2", "p"]], true, 24);
            s += mid(215, 60, "w = 0.5", "a") + mid(158, 91, "-0.6", "a") + mid(158, 177, "-0.8", "a") + mid(215, 209, "w = 0.4", "a");
            s += mid(470, 80, "v1 = 1.2", "a") + mid(470, 188, "v2 = -0.7", "a");
            s += mid(90, 30, "0.5", "b", 12) + mid(90, 234, "-1.0", "b", 12) + mid(340, 30, "0.7773  (bias 0.2)", "p", 11.5);
            s += mid(340, 234, "0.3543  (bias 0.1)", "p", 11.5) + mid(590, 92, "0.5950", "g", 12.5) + mid(590, 174, "bias -0.3", "g");
            s += mid(590, 192, "loss 0.5192 (y = 1)", "", 10.4);
            return s;
        }, "Each layer uses the layer before it: 6 weights + 3 biases = 9 numbers", "p"),
        "ml52-outputs": diagram("The Question Picks the Last Layer and the Loss", 270, () => {
            let s = note(24, 24, "question") + note(250, 24, "last layer") + note(490, 24, "loss");
            [["What rent?", "a number", "identity", "z stays as it is", "squared error", "(rent − z)²", "b"],
                ["Rented fast?", "two classes", "sigmoid", "one p", "log loss", "−ln(p of truth)", "p"],
                ["How soon?", "three classes", "softmax", "0.659 0.242 0.099", "cross-entropy", "−ln 0.2424 = 1.417", "g"]]
                .forEach(([q, qs, out, outs, loss, ls, k], i) => {
                    const y = 34 + i * 62;
                    s += card2(24, y, 180, 48, q, qs, k) + arr(208, y + 24, 246, y + 24, k) + card2(250, y, 194, 48, out, outs, k) + arr(448, y + 24, 486, y + 24, k) + card2(490, y, 206, 48, loss, ls, k);
                });
            return s;
        }, "scikit-learn sets the output activation from the target: see out_activation_", "b"),

        /* ---- 53. Backpropagation & Optimisers */
        "ml53-graph": diagram("The Gradient of w11 Is a Product of Four Local Slopes", 328, () => {
            let s = note(16, 30, "forward: compute and store values →", "b");
            const xs = [16, 162, 308, 454, 600];
            [["w11", "0.5"], ["z1", "1.25"], ["h1", "0.7773"], ["z_out", "0.3847"], ["loss", "0.5192"]].forEach(([n, v], i) => {
                s += card2(xs[i], 44, 104, 46, n, v, i === 4 ? "r" : "b");
                if (i < 4) s += arr(xs[i] + 108, 67, xs[i + 1] - 4, 67, "b");
            });
            s += note(16, 122, "← backward: local slope of each step", "a");
            [["x1", "× 0.5"], ["h1(1 − h1)", "× 0.1731"], ["v1", "× 1.2"], ["p − y", "−0.4050"]].forEach(([n, v], i) => {
                const x = xs[i] + 73;
                s += card2(x, 134, 104, 46, v, n, "p");
                if (i < 3) s += arr(xs[i + 1] + 69, 157, x + 108, 157, "a");
            });
            s += note(16, 212, "gradient of the loss so far (read right to left)", "g");
            [["dL/dw11", "−0.0421"], ["dL/dz1", "−0.0841"], ["dL/dh1", "−0.4860"], ["dL/dz_out", "−0.4050"]].forEach(([n, v], i) => {
                s += card2(xs[i] + 73, 222, 104, 40, v, n, i === 0 ? "g" : "a");
            });
            return s;
        }, "Backward pass: multiply the incoming gradient by one local slope per step", "a"),
        "ml53-hand": diagram("The Error Signal Flows Back and Shrinks", 320, () => {
            const N = { x1: [70, 80], x2: [70, 196], h1: [320, 80], h2: [320, 196], p: [520, 138] };
            let s = net({ x1: [...N.x1, "x1", "b"], x2: [...N.x2, "x2", "b"], h1: [...N.h1, "h1", "a"], h2: [...N.h2, "h2", "a"], p: [...N.p, "p", "r"] },
                [["x1", "h1"], ["x2", "h2"], ["x1", "h2"], ["x2", "h1"], ["h1", "p"], ["h2", "p"]], false, 20);
            s += mid(70, 48, "0.5", "b") + mid(70, 232, "−1.0", "b");
            s += mid(195, 72, "w11: −0.0421", "g") + mid(195, 214, "w22: −0.0649", "g");
            s += note(128, 103, "w21: 0.0324", "g") + note(128, 181, "w12: 0.0841", "g");
            s += note(408, 96, "v1: −0.3148", "g") + note(408, 190, "v2: −0.1435", "g");
            s += mid(320, 48, "δ1 = −0.0841", "a") + mid(320, 232, "δ2 = 0.0649", "a");
            s += mid(520, 106, "δ = −0.4050", "r") + mid(520, 176, "p − y", "r");
            s += card2(576, 44, 130, 46, "1. output", "δ = p − y", "r") + card2(576, 116, 130, 46, "2. hidden", "δ × v × h(1−h)", "a") + card2(576, 188, 130, 46, "3. weights", "δ × input", "g");
            return s;
        }, "Each weight's gradient = input on that line × δ of the neuron it enters", "a"),
        "ml53-paths": diagram("Momentum Carries the Flat Direction", 340, () => {
            const c = plot(60, 34, 430, 215, { xr: [-5.5, 2.5], yr: [-2.5, 2.5], xl: "w1 (flat)", yl: "w2 (steep)", xt: [-5, -3, -1, 0, 2], yt: [-2, 0, 2] });
            let s = c.frame;
            [0.4, 1.5, 3.5, 6].forEach((L) => {
                let run = [];
                for (let i = 0; i <= 180; i++) {
                    const a = (i / 180) * 2 * Math.PI, x = Math.sqrt(L / 0.1) * Math.cos(a), y = Math.sqrt(L / 2) * Math.sin(a);
                    if (x >= -5.5 && x <= 2.5) run.push([x, y]);
                    else if (run.length) { s += c.path(run, "s", "", 1); run = []; }
                }
                if (run.length) s += c.path(run, "s", "", 1);
            });
            const walk = (mu) => {
                let w = [-5, -2], v = [0, 0];
                const out = [w];
                for (let t = 0; t < 30; t++) {
                    v = v.map((vi, i) => mu * vi - 0.1 * [0.2, 4][i] * w[i]);
                    w = w.map((wi, i) => wi + v[i]);
                    out.push(w);
                }
                return out;
            };
            const a = walk(0), b = walk(0.9);
            s += c.path(b, "g") + c.path(a, "a", "", 2.6);
            a.forEach(([x, y]) => (s += c.dot(x, y, "a", "", 2.6)));
            b.forEach(([x, y]) => (s += c.dot(x, y, "g", "", 2.6)));
            s += c.ring(-5, -2, "b") + c.label(-4.7, -2.3, "start (−5, −2)", "b") + c.ring(0, 0, "r") + c.label(-0.2, -0.42, "goal", "r");
            s += card2(520, 46, 180, 48, "plain SGD: amber", "loss 0.7439 at step 30", "a");
            s += card2(520, 110, 180, 48, "momentum 0.9: green", "loss 0.1311 at step 30", "g");
            s += card2(520, 174, 180, 48, "grey rings", "points of equal loss", "s");
            return s;
        }, "Same lr 0.1: velocity adds up along w1, at the price of swinging along w2", "a"),
        "ml53-schedules": diagram("Warm Up, Then Cool Down", 320, () => {
            const c = plot(70, 34, 440, 200, { xr: [0, 100], yr: [0, 0.12], xl: "step", yl: "learning rate", xt: [0, 10, 30, 60, 90, 100], yt: [0, 0.05, 0.1] });
            const cos = (t) => (t < 10 ? (0.1 * t) / 10 : 0.001 + (0.099 / 2) * (1 + Math.cos((Math.PI * (t - 10)) / 90)));
            let s = c.frame + c.hline(0.1, "s") + c.vline(10, "s");
            s += c.fn((t) => 0.1 * 0.5 ** Math.floor(t / 30), "a", "", 400) + c.fn(cos, "g", "", 200);
            s += c.label(13, 0.108, "constant 0.1", "") + c.label(32, 0.04, "step decay", "a") + c.label(62, 0.058, "warm-up + cosine", "g");
            s += card2(540, 46, 160, 46, "step 5: 0.0500", "rising (warm-up)", "g") + card2(540, 108, 160, 46, "step 55: 0.0505", "half-way down", "g") + card2(540, 170, 160, 46, "step 100: 0.0010", "step decay: 0.0125", "a");
            return s;
        }, "Big steps to travel, small steps to settle; warm-up protects the first steps", "a"),
        "ml53-batch": diagram("Four Times the Batch Halves the Noise", 300, () => {
            const c = plot(70, 34, 420, 180, { xr: [0.4, 4.6], yr: [0, 0.3], yl: "spread of the gradient of v1", yt: [0, 0.1, 0.2, 0.3] });
            let s = c.frame;
            [[1, 0.268, "1 row"], [2, 0.134, "4 rows"], [3, 0.066, "16 rows"], [4, 0.033, "64 rows"]].forEach(([x, v, l]) => {
                s += c.bar(x, v, 0.6, "b", v.toFixed(3)) + mid(c.X(x), 230, l, "", 10);
            });
            s += card2(520, 48, 180, 48, "× 4 rows", "spread ÷ 2", "g") + card2(520, 114, 180, 48, "× 64 rows", "spread ÷ 8, cost × 64", "r") + card2(520, 180, 180, 40, "20,000 random batches", "Nestly, 200 flats", "s");
            return s;
        }, "Noise falls like 1/√batch, while the work per step grows like the batch", "a"),

        /* ---- 54. Training Deep Networks: Initialisation, Regularisation & Stability */
        "ml54-vanishing": diagram("Ten Sigmoid Layers Shrink the Gradient Six Million Times", 320, () => {
            const c = plot(70, 34, 450, 188, { xr: [0.5, 11.5], yr: [-7, 3], xl: "weight table (1 = input side)", yl: "gradient length, power of ten", xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], yt: [-6, -4, -2, 0, 2] });
            const sig = [4.6e-7, 5.2e-6, 2.1e-5, 1.1e-4, 4.7e-4, 2.1e-3, 1.1e-2, 5.1e-2, 2.3e-1, 1.0, 2.9];
            const rel = [6.6, 31, 28, 31, 45, 34, 38, 49, 70, 73, 60];
            const pts = (g) => g.map((v, i) => [i + 1, Math.log10(v)]);
            let s = c.frame + c.hline(0) + c.path(pts(sig), "r") + c.path(pts(rel), "g");
            pts(sig).forEach(([x, y]) => (s += c.dot(x, y, "r", "", 4)));
            pts(rel).forEach(([x, y]) => (s += c.dot(x, y, "g", "", 4)));
            s += card2(546, 48, 150, 46, "ReLU, He start", "6.6 at table 1", "g") + card2(546, 108, 150, 46, "sigmoid, Xavier", "4.6e-7 at table 1", "r");
            s += note(546, 182, "← backpropagation", "a") + note(546, 198, "runs right to left");
            return s;
        }, "Each sigmoid layer multiplies the gradient by a small factor", "r"),
        "ml54-symmetry": diagram("Equal Starting Weights Make Twin Units", 300, () => {
            let s = panel(18, 16, 334, 224, "every weight 0.5", "r") + panel(368, 16, 334, 224, "random start", "g");
            const side = (x, k, u1, u2, foot) => {
                let q = card(x + 12, 82, 74, 34, "area", "b") + card(x + 12, 158, 74, 34, "distance", "b");
                q += card2(x + 134, 62, 100, 48, "unit 1", u1, k) + card2(x + 134, 164, 100, 48, "unit 2", u2, k);
                q += card(x + 270, 120, 52, 34, "rent", "p");
                q += arr(x + 90, 96, x + 130, 88) + arr(x + 90, 108, x + 130, 172) + arr(x + 90, 164, x + 130, 100) + arr(x + 90, 180, x + 130, 190);
                q += arr(x + 238, 90, x + 266, 124) + arr(x + 238, 188, x + 266, 150);
                return q + mid(x + 167, 232, foot, k);
            };
            s += side(18, "r", "0.636, −0.225", "0.636, −0.225", "after 2000 steps: still twins");
            s += side(368, "g", "0.629, −0.175", "0.572, −0.280", "after 2000 steps: different");
            return s;
        }, "Same start, same gradient, same unit. Randomness breaks the tie.", "a"),
        "ml54-norms": diagram("Batch Norm Reads a Column, Layer Norm Reads a Row", 300, () => {
            const rows = [[2, 4, 6, 8], [1, 2, 3, 10], [3, 6, 9, 6]];
            let s = "";
            [1, 2, 3, 4].forEach((u, i) => (s += mid(179 + i * 62, 40, "unit " + u)));
            rows.forEach((r, j) => {
                const y = 52 + j * 46;
                s += note(130, y + 23, "flat " + "ABC"[j], "", "end");
                r.forEach((v, i) => (s += card(152 + i * 62, y, 54, 36, v, i === 0 && j === 0 ? "a" : i === 0 ? "p" : j === 0 ? "g" : "s")));
            });
            s += arr(74, 62, 74, 178, "p") + note(30, 208, "batch norm: column", "p") + arr(152, 190, 386, 190, "g") + note(392, 193, "layer norm: row", "g");
            s += card2(500, 52, 196, 56, "column 2, 1, 3", "the 2 becomes 0", "p") + card2(500, 124, 196, 56, "row 2, 4, 6, 8", "the 2 becomes −1.34", "g");
            return s;
        }, "Batch norm depends on the other rows; layer norm does not", "p"),
        "ml54-dropout": diagram("Inverted Dropout Rescales in Training and Does Nothing at Prediction", 300, () => {
            const h = ["0.8", "0.2", "1.5", "0.4"];
            let s = note(20, 56, "training", "a") + note(20, 184, "prediction", "g");
            s += cells(h, 116, 36, 46, { k: "b" }) + mid(206, 88, "hidden values");
            s += arr(304, 52, 348, 52, "a") + cells(["×", "×", "keep", "keep"], 354, 36, 46, { k: "s", hl: { 2: "g", 3: "g" } }) + mid(444, 88, "mask, p = 0.5");
            s += arr(542, 52, 576, 52, "a") + card2(582, 28, 118, 48, "divide by", "1 − p = 0.5", "p");
            s += arr(641, 80, 641, 108, "a") + cells(["0", "0", "3.0", "0.8"], 516, 114, 46, { k: "a", hl: { 0: "r", 1: "r" } }) + note(506, 134, "to next layer", "a", "end");
            s += cells(h, 116, 164, 46, { k: "b" }) + arr(304, 180, 510, 180, "g") + mid(408, 170, "no mask, no scaling", "g") + cells(h, 516, 164, 46, { k: "g" });
            s += mid(360, 232, "average over many masks = 0.8, 0.2, 1.5, 0.4");
            return s;
        }, "Dividing by 1 − p keeps the average, so prediction needs no change", "a"),
        "ml54-curves": diagram("Early Stopping Keeps the Weights of Epoch 13", 320, () => {
            const v = [0.438, 0.674, 0.816, 0.872, 0.88, 0.901, 0.913, 0.925, 0.935, 0.946, 0.957, 0.966, 0.967, 0.963, 0.962, 0.962, 0.964, 0.964, 0.958, 0.959, 0.964, 0.965, 0.957, 0.963];
            const c = plot(70, 34, 440, 188, { xr: [0, 25], yr: [0.4, 1.05], xl: "epoch", yl: "validation R²", xt: [1, 5, 9, 13, 17, 21, 24], yt: [0.4, 0.6, 0.8, 1.0] });
            let s = c.frame + c.vline(13, "g") + c.vline(24, "r") + c.path(v.map((y, i) => [i + 1, y]), "b");
            v.forEach((y, i) => (s += c.dot(i + 1, y, i === 12 ? "g" : i === 23 ? "r" : "b", "", i === 12 || i === 23 ? 6 : 3.5)));
            s += c.label(13.5, 0.6, "best: 0.967", "g") + c.label(23.5, 0.5, "stop", "r", "end");
            s += card2(538, 52, 160, 48, "epoch 13", "weights kept", "g") + card2(538, 118, 160, 48, "epochs 14 to 24", "no new best", "a") + card2(538, 184, 160, 48, "epoch 24", "training ends", "r");
            return s;
        }, "Stop after more than 10 epochs without a gain, then go back to the best", "g"),

        /* ---- 55. A Map of Deep Learning: CNNs, RNNs & Transformers */
        "ml55-three-assumptions": diagram("Three Wirings, Three Assumptions About the Data", 300, () => {
            let s = panel(14, 14, 224, 228, "CNN: neighbours", "b") + panel(248, 14, 224, 228, "RNN: order", "a") + panel(482, 14, 224, 228, "Transformer: any pair", "p");
            for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
                const on = i < 2 && j > 0 && j < 3;
                s += box(72 + j * 28, 58 + i * 28, 24, 24, on ? "a" : "s", 3);
            }
            s += mid(126, 196, "floor plan window", "w") + mid(126, 214, "same weights everywhere", "b");
            ["Jan", "Feb", "Mar"].forEach((m, i) => { s += card(264 + i * 72, 96, 48, 36, m, "a"); if (i < 2) s += arr(314 + i * 72, 114, 334 + i * 72, 114, "a"); });
            s += mid(360, 196, "month after month", "w") + mid(360, 214, "same weights each step", "a");
            const n = { a: [524, 136, "pay", "p"], b: [594, 76, "now", "p"], c: [664, 136, "keys", "p"], d: [594, 170, "by", "p"] };
            s += net(n, [["a", "b", "p"], ["a", "c", "p"], ["a", "d", "p"], ["b", "c", "p"], ["b", "d", "p"], ["c", "d", "p"]], false, 17);
            s += mid(594, 206, "every word to every word", "w") + mid(594, 224, "order added separately", "p");
            return s;
        }, "Pick the wiring whose assumption is true for your data", "b"),
        "ml55-conv-window": diagram("One Window Gives One Output Number", 280, () => {
            const X = [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 0, 0], [1, 1, 0, 0]];
            let s = mid(96, 26, "floor plan", "w") + mid(320, 26, "kernel", "w") + mid(624, 26, "output", "w");
            X.forEach((row, i) => row.forEach((v, j) => { s += card(30 + j * 34, 40 + i * 34, 30, 30, v, i < 2 && j > 0 && j < 3 ? "a" : "s"); }));
            [[-1, 1], [-1, 1]].forEach((row, i) => row.forEach((v, j) => { s += card(284 + j * 38, 58 + i * 38, 34, 34, v, "p"); }));
            [[0, 2, -2], [0, 1, -1], [0, -1, 0]].forEach((row, i) => row.forEach((v, j) => { s += card(570 + j * 38, 40 + i * 38, 34, 34, v, i === 0 && j === 1 ? "g" : "s"); }));
            s += arr(176, 92, 274, 92, "a") + mid(226, 82, "window", "a");
            s += arr(368, 92, 560, 62, "g") + mid(456, 58, "multiply and add", "g");
            s += card(170, 186, 380, 34, "0×(−1) + 1×1 + 0×(−1) + 1×1 = 2", "g");
            return s;
        }, "Slide the window and repeat: 4 weights cover the whole image", "a"),
        "ml55-shared-weights": diagram("Sharing Weights Cuts 1,000,100 Parameters to 1,000", 280, () => {
            let s = panel(14, 14, 338, 212, "dense: a weight for every pixel", "r") + panel(368, 14, 338, 212, "convolution: one kernel reused", "g");
            const left = [78, 108, 138, 168], right = [90, 150];
            left.forEach((y) => right.forEach((z) => { s += seg(80, y, 270, z, "r", "", 0.9); }));
            left.forEach((y) => { s += `<circle cx="80" cy="${y}" r="9" fill="#0d1116" stroke="#8cc8ff" stroke-width="2"/>`; });
            right.forEach((z) => { s += `<circle cx="270" cy="${z}" r="12" fill="#0d1116" stroke="#f7768e" stroke-width="2"/>`; });
            s += mid(80, 196, "10,000 pixels") + mid(270, 196, "100 units") + mid(183, 216, "1,000,100 parameters", "r");
            for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) s += box(396 + j * 26, 66 + i * 26, 22, 22, i < 3 && j < 3 ? "a" : "s", 3);
            s += card2(562, 88, 124, 56, "3×3 kernel", "9 weights + 1 bias", "g") + arr(508, 116, 556, 116, "g");
            s += mid(446, 196, "slides over all") + mid(624, 172, "× 100 kernels") + mid(537, 216, "1,000 parameters", "g");
            return s;
        }, "The kernel count, not the image size, sets the number of weights", "g"),
        "ml55-rnn-unrolled": diagram("The Same Cell Repeats, and the Gradient Shrinks on the Way Back", 260, () => {
            const req = ["740", "714", "690", "696"], h = ["h = −0.29", "h = −0.58", "h = −0.77", "h = −0.81"];
            let s = "";
            req.forEach((r, i) => {
                const x = 40 + i * 180;
                s += mid(x + 50, 24, `month ${i + 1}: ${r}`, "b") + arr(x + 50, 32, x + 50, 58, "b");
                s += card2(x, 62, 100, 48, "RNN cell", h[i], "a");
                if (i < 3) s += arr(x + 106, 86, x + 174, 86, "a") + mid(x + 140, 78, "state", "a");
            });
            [["× 0.53", 0], ["× 0.33", 1], ["× 0.27", 2]].forEach(([f, i]) => {
                const x = 90 + i * 180;
                s += arr(x + 178, 142, x + 6, 142, "r", "5 4") + mid(x + 92, 162, f, "r");
            });
            s += mid(360, 194, "gradient from month 4 to month 1: 0.53 × 0.33 × 0.27 ≈ 0.047", "r", 11);
            return s;
        }, "Forward carries the state; backward multiplies one factor per step", "a"),
        "ml55-attention-row": diagram("\"pay\" Builds Its New Vector from All Three Words", 300, () => {
            let s = card2(20, 106, 120, 52, "query of pay", "(2, 0)", "a");
            const rows = [["key pay (1,0)", "0.45", "value (10,0)", 40], ["key deposit (0,1)", "0.11", "value (0,10)", 110], ["key today (1,1)", "0.45", "value (10,10)", 180]];
            rows.forEach(([k, w, v, y]) => {
                s += card(214, y, 140, 40, k, "b", 10.6) + arr(144, 132, 208, y + 20, "a");
                s += arr(358, y + 20, 408, y + 20, "p") + pill(412, y + 6, 58, 28, w, "p") + card(490, y, 100, 40, v, "s", 10.4);
                s += arr(592, y + 20, 626, 130 + (y - 110) / 6, "g");
            });
            s += card2(630, 104, 76, 52, "new pay", "(8.9, 5.5)", "g");
            s += mid(214 + 70, 26, "compare", "b") + mid(441, 26, "weight", "p") + mid(540, 26, "mix", "w");
            return s;
        }, "Scores ÷ √d, softmax, then a weighted sum of the values", "p"),
        "ml55-encoder-decoder": diagram("The Encoder Reads Everything, the Decoder Only the Past", 320, () => {
            let s = panel(30, 14, 290, 250, "encoder", "b") + panel(400, 14, 290, 250, "decoder", "a");
            s += card(60, 214, 230, 34, "input tokens + positions", "s", 10.8) + card(430, 214, 230, 34, "output so far + positions", "s", 10.8);
            s += card2(60, 130, 230, 48, "self-attention", "sees all input tokens", "b") + card(60, 62, 230, 34, "feed-forward", "b");
            s += card2(430, 150, 230, 42, "masked self-attention", "sees only the past", "a") + card2(430, 92, 230, 42, "cross-attention", "looks at the input", "p") + card(430, 48, 230, 30, "feed-forward → next token", "g", 10.6);
            s += arr(175, 212, 175, 182, "b") + arr(175, 126, 175, 100, "b");
            s += arr(545, 212, 545, 196, "a") + arr(545, 148, 545, 138, "a") + arr(545, 90, 545, 82, "g");
            s += seg(294, 79, 360, 79, "p") + seg(360, 79, 360, 113, "p") + arr(360, 113, 424, 113, "p");
            return s;
        }, "Blocks repeat; residual + layer norm wrap each part (not drawn)", "b"),
        "ml55-transfer": diagram("Keep the Trained Body, Replace the Head", 250, () => {
            let s = note(18, 48, "1. pretrain") + note(18, 134, "2. reuse");
            s += card2(110, 22, 150, 46, "large dataset", "millions of items", "b") + arr(264, 45, 298, 45, "b");
            s += card2(302, 22, 180, 46, "body", "learns edges, words", "p") + arr(486, 45, 526, 45, "p") + card(530, 22, 160, 46, "old head", "s");
            s += card2(110, 108, 150, 46, "500 floor plans", "labelled by Nestly", "b") + arr(264, 131, 298, 131, "b");
            s += card2(302, 108, 180, 46, "same body", "frozen at first", "p") + arr(486, 131, 526, 131, "g") + card2(530, 108, 160, 46, "new head", "trained: rooms", "g");
            s += arr(392, 72, 392, 102, "p") + note(402, 91, "copy weights", "p");
            s += mid(392, 180, "optional: unfreeze and fine-tune with a small learning rate", "a");
            return s;
        }, "Little data: train the head only. More data: fine-tune the body too", "g"),

        /* ---- 56. Saving, Loading & Serving Models */
        "ml56-save-load": diagram("The File Carries the Whole Pipeline to Another Process", 270, () => {
            let s = panel(16, 14, 214, 196, "training process", "b") + panel(490, 14, 214, 196, "serving process", "g");
            s += card2(34, 56, 178, 46, "fit pipeline", "encode, scale, ridge", "b") + card(34, 142, 178, 40, "joblib.dump", "a");
            s += arr(123, 105, 123, 137, "a");
            s += card2(286, 90, 148, 62, "model.joblib", "steps + numbers", "p");
            s += card(508, 56, 178, 40, "joblib.load", "a") + card2(508, 130, 178, 52, "predict a flat", "111 m² → 1301 EUR", "g");
            s += arr(216, 162, 281, 128, "a") + arr(438, 112, 503, 80, "a") + arr(597, 99, 597, 125, "g");
            s += mid(360, 178, "names classes,") + mid(360, 193, "does not copy them");
            return s;
        }, "Train once; another process loads the file and predicts without training", "a"),
        "ml56-load-runs-code": diagram("Loading a Pickle Runs What the File Says", 250, () => {
            let s = note(20, 44, "your own file", "g") + note(20, 134, "stranger's file", "r");
            const row = (y, file, call, result, k) =>
                card(130, y, 150, 44, file, k) + card2(336, y, 164, 44, "pickle.load", call, "p") + card(556, y, 148, 44, result, k) +
                arr(284, y + 22, 331, y + 22, k) + arr(504, y + 22, 551, y + 22, k);
            s += row(20, "model.joblib", "calls what it names", "model rebuilt", "g");
            s += row(110, "gift_model.pkl", "calls what it names", "command runs!", "r");
            s += mid(360, 182, "Same loader, same rights. The file chooses the function.", "w");
            return s;
        }, "Checking after loading is too late: load only files from a source you trust", "r"),
        "ml56-format-choice": diagram("Three Questions Choose the Format", 310, () => {
            let s = card2(20, 20, 240, 46, "1. only predictions?", "no Python object needed", "p");
            s += card2(20, 106, 240, 46, "2. file from outside?", "not fully trusted", "p");
            s += card2(20, 192, 240, 46, "3. share big arrays?", "memory mapping", "p");
            s += card2(440, 20, 260, 46, "ONNX", "runtime, no Python needed", "g");
            s += card2(440, 106, 260, 46, "skops.io", "review unknown types first", "g");
            s += card2(440, 192, 120, 46, "joblib", "trusted only", "a") + card2(580, 192, 120, 46, "pickle", "trusted only", "a");
            s += arr(264, 43, 435, 43, "g") + mid(350, 36, "yes", "g");
            s += arr(264, 129, 435, 129, "g") + mid(350, 122, "yes", "g");
            s += arr(264, 215, 435, 215, "a") + mid(350, 208, "yes", "a");
            s += arr(140, 69, 140, 101, "s") + note(150, 90, "no");
            s += arr(140, 155, 140, 187, "s") + note(150, 176, "no");
            s += curve("M140 242 L140 254 L640 254 L640 243", "a") + mid(390, 250, "no", "a");
            return s;
        }, "cloudpickle only if custom code will not pickle; it is pickle, so trust rules apply", "a"),
        "ml56-artefact": diagram("A Release Is the Model File Plus Its Record", 290, () => {
            let s = panel(16, 14, 290, 216, "model.joblib", "b") + panel(346, 14, 358, 216, "record.json", "p");
            ["1. one-hot: district, heating", "2. scale the numbers", "3. ridge coefficients"].forEach((t, i) => {
                s += card(34, 58 + i * 56, 254, 40, t, "b");
                if (i < 2) s += arr(161, 100 + i * 56, 161, 111 + i * 56, "b");
            });
            [["data_sha256", "8f760ecf0e17"], ["cv_mae / test_mae", "61.9 / 57.5"], ["features", "7 column names"], ["versions", "sklearn 1.10.0"]].forEach(([k, v], i) => {
                s += box(362, 54 + i * 43, 326, 34, "p") + note(374, 75 + i * 43, k, "w") + note(676, 75 + i * 43, v, "p", "end");
            });
            return s;
        }, "The file answers requests; the record lets you check it and rebuild it", "p"),
        "ml56-batch-online": diagram("Batch Answers Ahead of Time, Online Answers on Demand", 290, () => {
            let s = note(20, 30, "batch", "b") + note(20, 158, "online", "g");
            s += card2(20, 42, 160, 48, "all listed flats", "every night", "b") + card2(230, 42, 160, 48, "one predict call", "many rows", "a") +
                card2(440, 42, 160, 48, "stored rents", "read them later", "b");
            s += arr(184, 66, 225, 66, "b") + arr(394, 66, 435, 66, "b");
            s += card2(20, 170, 160, 48, "Lena's new flat", "right now", "g") + card2(230, 170, 160, 48, "check + predict", "one row", "a") +
                card2(440, 170, 160, 48, "1301 EUR", "she is waiting", "g");
            s += arr(184, 194, 225, 194, "g") + arr(394, 194, 435, 194, "g");
            s += card(250, 112, 120, 36, "model.joblib", "p") + arr(310, 110, 310, 95, "p") + arr(310, 150, 310, 165, "p");
            s += note(620, 70, "throughput", "b") + note(620, 198, "latency", "g");
            return s;
        }, "Same file for both; choose by when the input becomes known", "a"),

        /* ---- 57. Scaling & Performance: Parallelism, Big Data & GPUs */
        "ml57-growth": diagram("Twice the Rows Can Mean Eight Times the Work", 300, () => {
            const c = plot(90, 30, 430, 190, { xr: [0.5, 8.5], yr: [0, 9], xl: "rows, times the start", xt: [1, 2, 4, 8], yl: "work, as doublings (log scale)" });
            const lg = (v) => Math.log2(v);
            const line = (p, k) => c.path([1, 2, 4, 8].map((n) => [n, lg(n ** p)]), k) + [1, 2, 4, 8].map((n) => c.dot(n, lg(n ** p), k, "", 4)).join("");
            let s = c.frame + line(1, "g") + line(2, "a") + line(3, "r");
            s += card2(548, 40, 150, 46, "cube: × 512", "worst case SVC fit", "r");
            s += card2(548, 104, 150, 46, "square: × 64", "best case SVC fit", "a");
            s += card2(548, 168, 150, 46, "linear: × 8", "SGD, per pass", "g");
            return s;
        }, "Rows × 8: linear work × 8, square × 64, cube × 512", "a"),
        "ml57-three-layers": diagram("Three Kinds of Parallelism, Three Different Switches", 300, () => {
            let s = card2(20, 100, 130, 52, "GridSearchCV", "your call", "b");
            s += panel(205, 30, 200, 200, "joblib: n_jobs", "a");
            [0, 1, 2].forEach((i) => { s += card(225, 72 + i * 50, 160, 36, `worker ${i + 1}: one fit`, "a", 10.8); });
            s += arr(154, 126, 200, 126, "a");
            s += card2(480, 52, 216, 60, "OpenMP threads", "OMP_NUM_THREADS", "p");
            s += card2(480, 156, 216, 60, "BLAS threads", "OPENBLAS_NUM_THREADS", "g");
            s += arr(409, 110, 474, 84, "p") + arr(409, 150, 474, 182, "g");
            s += mid(588, 132, "both: threadpoolctl", "w");
            return s;
        }, "n_jobs sets workers only; threads inside them have their own limits", "a"),
        "ml57-oversubscribed": diagram("8 Workers Times 8 Threads Is 64 Threads on 8 Cores", 300, () => {
            const grid = (x0, per, k) => {
                let s = "";
                for (let w = 0; w < 8; w++) {
                    s += note(x0, 74 + w * 19, `worker ${w + 1}`, "", "start", 9.4);
                    for (let t = 0; t < per; t++) s += box(x0 + 62 + t * 28, 64 + w * 19, 22, 13, k, 3, 1.3);
                }
                return s;
            };
            let s = panel(20, 16, 330, 220, "OMP_NUM_THREADS=8 ← wrong", "r") + grid(36, 8, "r");
            s += panel(370, 16, 330, 220, "cores // n_jobs = 1 ← good", "g") + grid(386, 1, "g");
            s += mid(535, 130, "8 threads", "g", 12) + mid(535, 148, "one per core", "g");
            return s;
        }, "Keep jobs × threads at or below the number of cores", "r"),
        "ml57-out-of-core": diagram("Only One Chunk Is Ever in Memory", 290, () => {
            let s = panel(20, 24, 140, 180, "file on disk", "s");
            ["rows 1-1000", "rows 1001-2000", "rows 2001-3000", "…10,000 rows"].forEach((t, i) => { s += card(34, 64 + i * 33, 112, 26, t, i === 1 ? "a" : "s", 9.8); });
            s += card2(205, 82, 130, 54, "chunk 2", "1,000 rows in RAM", "a");
            s += card2(380, 82, 130, 54, "scale", "fitted earlier", "p");
            s += card2(555, 82, 140, 54, "partial_fit", "model is updated", "g");
            s += arr(150, 110, 200, 110, "a") + arr(339, 109, 375, 109, "a") + arr(514, 109, 550, 109, "a");
            s += mid(450, 180, "test RMSE after chunk 1, 2, 3:", "w") + mid(450, 200, "124.2 → 63.7 → 60.9", "g", 12);
            s += mid(270, 160, "then thrown away", "a");
            return s;
        }, "Memory is set by the chunk size, not by the length of the file", "g"),
        "ml57-csr": diagram("CSR Keeps Only the Non-Zeros", 290, () => {
            let s = mid(114, 34, "dense: 12 cells", "w");
            const m = [[0, 5, 0, 0], [0, 0, 0, 2], [7, 0, 1, 0]];
            m.forEach((row, r) => row.forEach((v, c) => { s += card(30 + c * 43, 50 + r * 40, 38, 34, v, v ? "b" : "s", 11.5); }));
            s += arr(208, 106, 262, 106, "a");
            const row = (y, name, list, k) => note(272, y + 20, name, k) + cells(list, 380, y, 46, { k, h: 30 });
            s += row(48, "values", [5, 2, 7, 1], "b") + row(94, "columns", [1, 3, 0, 2], "p") + row(140, "row starts", [0, 1, 2, 4], "a");
            s += card2(150, 190, 420, 40, "12 listings × 262,144 columns", "25,165,824 bytes dense → 1,576 bytes CSR", "g");
            return s;
        }, "Cost follows the non-zeros, not the size of the table", "g"),
        "ml57-bulk": diagram("One Big Call Pays the Fixed Cost Once", 280, () => {
            let s = note(20, 34, "4 single calls", "r");
            for (let i = 0; i < 4; i++) {
                const x = 20 + i * 172;
                s += card(x, 46, 96, 36, "check + setup", "r", 9.8) + card(x + 100, 46, 56, 36, `row ${i + 1}`, "b", 9.8);
            }
            s += note(20, 132, "1 bulk call", "g");
            s += card(20, 144, 96, 36, "check + setup", "g", 9.8);
            for (let i = 0; i < 4; i++) s += card(120 + i * 60, 144, 56, 36, `row ${i + 1}`, "b", 9.8);
            s += mid(530, 160, "1,000 flats: 1,000 set-ups", "r") + mid(530, 180, "against 1", "g");
            return s;
        }, "Same predictions; gather the rows, then call predict once", "g"),

        /* ---- 58. MLOps: Tracking, Reproducibility, Monitoring & Fairness */
        "ml58-run-record": diagram("One Run Records Everything Needed to Explain a Model", 310, () => {
            let s = "";
            const inputs = [["data", "sha 3208fba45aee", "b"], ["code", "commit id", "b"], ["libraries", "sklearn 1.10.0", "b"], ["settings", "alpha = 10", "b"]];
            inputs.forEach(([a, b, k], i) => {
                const y = 24 + i * 56;
                s += card2(20, y, 170, 44, a, b, k) + arr(194, y + 22, 268, 128, "s");
            });
            s += card2(274, 100, 160, 56, "run ridge-10", "experiment nestly-rent", "a");
            s += arr(438, 114, 520, 70, "a") + arr(438, 142, 520, 184, "a");
            s += card2(526, 44, 170, 48, "metric", "test_mae 55.78", "g") + card2(526, 160, 170, 48, "artefacts", "model + versions", "p");
            s += arr(611, 212, 500, 232, "p");
            s += card2(300, 208, 196, 48, "registry: version 1", "alias champion", "g");
            return s;
        }, "Without the record nobody can rebuild the model or say why it changed", "a"),
        "ml58-skew": diagram("A Scaler Refitted on the Request Erases the Flat", 290, () => {
            let s = "";
            s += card2(20, 100, 140, 56, "flat: 111 m2", "7.7 km, 50 years", "b");
            s += arr(164, 112, 210, 68, "g") + arr(164, 144, 210, 188, "r");
            s += card2(216, 40, 210, 54, "training statistics", "scaled 0.88 0.56 1.03 0.94", "g");
            s += card2(216, 162, 210, 54, "fit on this request", "scaled 0 0 0 0", "r");
            s += arr(430, 67, 496, 67, "g") + arr(430, 189, 496, 189, "r");
            s += card2(502, 40, 194, 54, "1354 EUR", "same as the notebook", "g");
            s += card2(502, 162, 194, 54, "1102 EUR ← wrong", "mean training rent", "r");
            s += mid(321, 116, "saved in the pipeline", "g") + mid(321, 148, "serving code bug", "r");
            return s;
        }, "Never call fit in serving code: ship preparation and model as one object", "r"),
        "ml58-two-drifts": diagram("Data Drift Moves the Flats, Concept Drift Moves the Rule", 320, () => {
            let s = panel(16, 14, 336, 250, "data drift: new inputs", "b") + panel(368, 14, 336, 250, "concept drift: new rule", "r");
            const a = plot(70, 66, 250, 150, { xr: [20, 130], yr: [500, 1900], xl: "area in m2", yl: "rent", xt: [40, 80, 120], yt: [700, 1200, 1700] });
            const b = plot(422, 66, 250, 150, { xr: [20, 130], yr: [500, 1900], xl: "area in m2", yl: "rent", xt: [40, 80, 120], yt: [700, 1200, 1700] });
            const f = (x) => 419 + 9.21 * x;
            s += a.frame + a.fn(f, "g");
            [35, 45, 55].forEach((x) => { s += a.dot(x, f(x), "s"); });
            [90, 100, 110].forEach((x) => { s += a.ring(x, f(x), "a"); });
            s += a.label(30, 1220, "before", "s") + a.label(92, 1020, "now", "a");
            s += b.frame + b.fn(f, "g") + b.fn((x) => 1.12 * f(x), "r", "6 4");
            [45, 70, 100].forEach((x) => { s += b.dot(x, f(x), "s") + b.ring(x, 1.12 * f(x), "a"); });
            s += b.label(32, 1500, "12% higher", "r") + b.label(84, 880, "old rule", "g");
            return s;
        }, "Input checks can catch the left case; only real outcomes reveal the right one", "a"),
        "ml58-release": diagram("Shadow, Canary and A/B Test Risk Different Numbers of Users", 300, () => {
            let s = "";
            const rows = [
                [28, "shadow", "old model answers all", 1, "new model: log only", "p", "no user sees it"],
                [102, "canary", "old model: 95%", 0.72, "new: 5%", "a", "few users see it"],
                [176, "A/B test", "old model: half A", 0.5, "new: half B", "g", "random halves"],
            ];
            rows.forEach(([y, name, left, share, right, k, note2]) => {
                s += card(20, y, 100, 52, name, k);
                if (name === "shadow") {
                    s += box(134, y, 400, 24, "b") + mid(334, y + 16, left, "b") + box(134, y + 28, 400, 24, "p") + mid(334, y + 44, right, "p");
                } else {
                    const w = 400 * share;
                    s += box(134, y, w - 4, 52, "b") + mid(134 + (w - 4) / 2, y + 30, left, "b") + box(134 + w, y, 400 - w, 52, k) + mid(134 + w + (400 - w) / 2, y + 30, right, k);
                }
                s += note(548, y + 30, note2, k);
            });
            return s;
        }, "Widen step by step; keep the old version ready to switch back", "g"),
        "ml58-drift-bands": diagram("This Month Has Far Fewer Near Flats and More Far Ones", 300, () => {
            const c = plot(60, 34, 480, 180, { xr: [0, 6], yr: [0, 0.32], yl: "share of flats", yt: [0, 0.1, 0.2, 0.3] });
            const train = [96, 220, 212, 178, 131, 163], now = [47, 119, 111, 240, 210, 273], names = ["0-2", "2-4", "4-6", "6-8", "8-10", "10+"];
            let s = c.frame;
            names.forEach((n, i) => {
                s += c.bar(i + 0.32, train[i] / 1000, 0.3, "s") + c.bar(i + 0.68, now[i] / 1000, 0.3, "a") + mid(c.X(i + 0.5), 230, `${n} km`);
            });
            s += card2(566, 50, 130, 44, "grey bars", "training", "s") + card2(566, 104, 130, 44, "amber bars", "this month", "a") + card2(566, 158, 130, 44, "PSI 0.275", "six bands", "r");
            return s;
        }, "PSI turns the difference between two sets of bars into one number", "a"),
        "ml58-fair-recall": diagram("Similar Accuracy Can Hide Very Different Recall", 310, () => {
            const c = plot(60, 34, 500, 190, { xr: [0, 5], yr: [0, 1.1], yl: "recall", yt: [0, 0.5, 1] });
            const names = ["Centre", "North", "East", "South", "West"], rec = [0.915, 0.781, 0.727, 0.7, 0.667];
            let s = c.frame + c.hline(0.766, "p");
            names.forEach((n, i) => {
                s += c.bar(i + 0.5, rec[i], 0.55, i === 0 ? "g" : i === 4 ? "r" : "b") + mid(c.X(i + 0.5), c.Y(rec[i]) + 18, rec[i].toFixed(3), "w") + mid(c.X(i + 0.5), 240, n);
            });
            s += note(568, c.Y(0.766) + 4, "overall 0.766", "p") + note(568, 160, "accuracy 0.868", "") + note(568, 178, "overall", "");
            return s;
        }, "Read every metric per group, with its count: West is lowest here", "r"),

        /* ---- 59. Case Study: The Nestly Rent Estimator */
        "ml59-models": diagram("The Simplest Real Model Has the Smallest Error", 300, () => {
            const x0 = 190, X = (v) => x0 + (v / 320) * 390;
            const rows = [["median rent", 301.5, "s", "baseline"], ["random forest", 56.0, "b", ""], ["boosting", 53.1, "b", ""], ["Ridge", 47.7, "g", "← chosen"]];
            let s = note(x0, 26, "CV MAE in EUR on the same 5 folds (shorter is better)", "w");
            rows.forEach(([name, v, k, tag], i) => {
                const y = 46 + i * 44;
                s += note(x0 - 12, y + 18, name, "w", "end", 11.4) + box(x0, y, X(v) - x0, 28, k, 4) +
                    note(X(v) + 10, y + 18, `${v.toFixed(1)} ${tag}`, k === "g" ? "g" : "", "start", 11.4);
            });
            s += seg(X(48), 40, X(48), 222, "r", "4 4", 1.6) + note(X(48) + 8, 240, "MAE noise floor ≈ 48: little room left", "r");
            return s;
        }, "Compare with a baseline and with the noise, not only with each other", "g"),
        "ml59-range": diagram("A Narrow Range Is Worthless If It Misses", 290, () => {
            const x0 = 200, X = (v) => x0 + v * 3.8;
            let s = note(x0, 26, "share of flats inside the range (both claim 80%)", "w");
            [["default boosting", 62, 122, "r", "too few"], ["linear quantile", 79, 152, "g", "← chosen"]].forEach(([name, cov, width, k, tag], i) => {
                const y = 56 + i * 78;
                s += note(x0 - 14, y + 16, name, "w", "end", 11.6) + note(x0 - 14, y + 34, `width ${width} EUR`, "", "end") +
                    box(x0, y, 380, 40, "s", 4) + box(x0, y, cov * 3.8, 40, k, 4) + mid(x0 + cov * 1.9, y + 25, `${cov}% inside`, "w", 11.6) +
                    note(X(100) + 14, y + 25, tag, k, "start", 11);
            });
            s += seg(X(80), 44, X(80), 186, "a", "5 4", 2.2) + mid(X(80), 206, "promise: 80%", "a", 11);
            return s;
        }, "Count how often the truth falls inside before you show a range", "a"),
        "ml59-threshold": diagram("Costs Put the Cut at 0.2, Not 0.5", 330, () => {
            const c = plot(78, 34, 420, 200, { xr: [0, 0.9], yr: [0, 4500], xl: "cut: act when p ≥ cut", yl: "cost on 500 test flats (EUR)", xt: [0, 0.25, 0.5, 0.75], yt: [1000, 2000, 3000, 4000] });
            const pts = [[0, 3120], [0.05, 1690], [0.1, 1400], [0.15, 1080], [0.2, 1120], [0.25, 1130], [0.3, 1200], [0.35, 1350], [0.4, 1490], [0.45, 1600], [0.5, 1650], [0.55, 1870], [0.6, 2160], [0.7, 2530], [0.8, 3300], [0.9, 4130]];
            let s = c.frame + c.vline(0.2, "g") + c.vline(0.5, "s") + c.path(pts, "b");
            s += c.dot(0, 3120, "s") + c.label(0.03, 3150, "always: 3120") + c.dot(0.2, 1120, "g") + c.dot(0.5, 1650, "a");
            s += card2(530, 52, 166, 46, "miss: 40 EUR", "false alarm: 10 EUR", "p") + card2(530, 116, 166, 46, "cut 0.2: 1120", "10 / (10 + 40) ← chosen", "g") + card2(530, 180, 166, 46, "cut 0.5: 1650", "the default", "a");
            return s;
        }, "With honest probabilities, the costs alone set the cut", "g"),

        /* ---- 60. How to Approach Different Kinds of Machine Learning Problems */
        "ml60-decision-tree": diagram("Two Questions Name the Kind of Problem", 340, () => {
            let s = card(230, 12, 260, 34, "1. Is there a target column?", "p");
            s += seg(300, 46, 185, 74, "s") + seg(420, 46, 535, 74, "s");
            s += note(226, 60, "no", "", "end") + note(494, 60, "yes");
            s += card(20, 76, 330, 32, "no: what do you want?", "s") + card(370, 76, 330, 32, "yes: 2. what is the answer?", "s");
            const column = (x, rows) => {
                const last = 122 + (rows.length - 1) * 40 + 16;
                let out = seg(x + 14, 108, x + 14, last, "s");
                rows.forEach(([a, b, k], i) => {
                    const y = 122 + i * 40;
                    out += seg(x + 14, y + 16, x + 28, y + 16, "s") + box(x + 30, y, 300, 32, k) +
                        note(x + 40, y + 20, a, "w", "start", 11) + note(x + 320, y + 20, b, k, "end", 10.2);
                });
                return out;
            };
            s += column(20, [["kinds of renter", "k-means, GMM", "b"], ["odd listings", "IsolationForest", "b"], ["fewer columns", "PCA", "b"]]);
            s += column(370, [["a number: rent", "regression", "g"], ["yes/no: rented fast?", "classification", "g"],
                ["rare yes: scam?", "AP + threshold", "a"], ["a list: fastest first", "rank by probability", "a"]]);
            return s;
        }, "Then check: time order? text? more columns than rows? huge data?", "p"),
        "ml60-split-mimics-use": diagram("The Split Must Copy What Will Be New", 300, () => {
            let s = mid(345, 18, "what scores the model (test) vs what it learns from (fit)", "", 10);
            const row = (y, what, cells60, how, sub, k) => {
                let out = note(18, y + 20, what, "w", "start", 11.2);
                cells60.forEach(([label, c], i) => { out += card(130 + i * 39, y, 35, 32, label, c, 10); });
                return out + card2(540, y - 6, 162, 44, how, sub, k);
            };
            const f = ["fit", "b"], t = ["test", "a"];
            s += row(40, "new flat", [f, f, t, f, f, f, t, f, f, f], "shuffled folds", "rows independent", "g");
            s += row(114, "new landlord", [["L1", "b"], ["L1", "b"], ["L2", "b"], ["L2", "b"], ["L3", "b"], ["L3", "b"], ["L4", "b"], ["L4", "b"], ["L5", "a"], ["L5", "a"]],
                "group folds", "MAE 74.7 → 130.6", "g");
            s += row(188, "next month", [["Jan", "b"], ["Feb", "b"], ["Mar", "b"], ["Apr", "b"], ["May", "b"], ["Jun", "b"], ["Jul", "a"], ["Aug", "a"], ["Sep", "s"], ["Oct", "s"]],
                "time splits", "past → future", "g");
            s += mid(408, 164, "amber L5 = a landlord held out whole", "a", 10) + mid(384, 238, "amber = scored; grey = not used yet", "a", 10);
            return s;
        }, "Shuffled folds flatter a model that must price a new landlord's flats: 74.7 is not 130.6", "a"),
        "ml60-workflow": diagram("One Loop from a Sentence to a Monitored Model", 310, () => {
            let s = "";
            const xs = [18, 194, 370, 546];
            [["1. decide", "cost of a mistake"], ["2. split", "lock the test set"], ["3. baseline", "the bar to beat"], ["4. pipeline", "no leaks"]]
                .forEach(([a, b], i) => { s += card2(xs[i], 26, 156, 52, a, b, "b"); if (i < 3) s += arr(xs[i] + 158, 52, xs[i + 1] - 4, 52, "s"); });
            [["5. diagnose", "train vs validation", "a"], ["6. improve", "data, then model", "a"], ["7. test once", "everything fixed", "g"], ["8. monitor", "inputs, then errors", "g"]]
                .forEach(([a, b, k], i) => { s += card2(xs[3 - i], 148, 156, 52, a, b, k); if (i < 3) s += arr(xs[3 - i] - 2, 174, xs[2 - i] + 160, 174, "s"); });
            s += arr(624, 78, 624, 143, "s");
            s += curve("M448 200 C448 240 624 240 624 205", "a");
            s += mid(536, 250, "not good enough: look again", "a");
            s += card(18, 96, 436, 34, "steps 2-6 never look at the test rows", "p", 11);
            return s;
        }, "Loop between diagnose and improve on training data; open the test set once", "g"),
        "ml60-data-before-model": diagram("A Missing Column Mattered More Than the Model", 320, () => {
            const c = plot(60, 34, 640, 188, { xr: [0.4, 5.6], yr: [0, 1], yl: "cross-validated accuracy, 150 training flats", yt: [0, 0.5, 1] });
            let s = c.frame;
            [[1, 0.627, "s", "baseline", "ignores columns"], [2, 0.667, "b", "logistic", "no rent"], [3, 0.593, "b", "forest", "no rent"],
                [4, 0.793, "g", "logistic", "with rent ← best"], [5, 0.68, "g", "forest", "with rent"]].forEach(([x, v, k, name, sub]) => {
                s += c.bar(x, v, 0.6, k) + mid(c.X(x), c.Y(0.34), v.toFixed(3), "w", 12) + mid(c.X(x), 238, name, "w") + mid(c.X(x), 254, sub, k);
            });
            s += c.hline(0.627, "a");
            return s;
        }, "Swap the model: 0.667 → 0.593. Add the rent column: 0.667 → 0.793", "g"),

        /* ---- 61. Mental Models & Visualisation Guide */
        "ml61-wall": diagram("Nothing Learned Crosses the Wall Backwards", 300, () => {
            let s = panel(20, 16, 300, 186, "train: 150 flats", "b");
            s += card2(40, 60, 116, 52, "area_m2", "150 values", "b") + arr(156, 86, 186, 86, "p") + card2(190, 60, 116, 52, "scaler learns", "82.4, std 33.4", "p");
            s += card2(40, 134, 116, 52, "rent answers", "150 values", "b") + arr(156, 160, 186, 160, "p") + card2(190, 134, 116, 52, "model learns", "weights", "p");
            s += seg(358, 16, 358, 210, "a", "", 7) + mid(358, 232, "the wall", "a", 11);
            s += panel(396, 16, 304, 186, "test: 50 flats", "g");
            s += card2(474, 60, 150, 52, "flat of 103 m2", "never read by fit", "g") + arr(549, 112, 549, 130, "g");
            s += card2(474, 134, 150, 52, "scaled 0.62", "(103 − 82.4) / 33.4", "g");
            s += arr(310, 86, 470, 154, "p") + mid(440, 188, "same numbers", "p");
            return s;
        }, "Learn on the left, only apply on the right", "a"),
        "ml61-valley": diagram("Round Rings Walk Straight, a Narrow Valley Zigzags", 310, () => {
            const ring = (cx, cy, rx, ry, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="${P.s[0]}" stroke-width="1.2" stroke-opacity="0.7"/>`;
            const dot = (x, y, k, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P[k][0]}"/>`;
            let s = panel(20, 14, 332, 240, "standardised area", "g") + panel(368, 14, 332, 240, "raw area", "r");
            [28, 56, 84].forEach((r) => { s += ring(214, 146, r, r); });
            const at = (k) => [214 - 117 * 0.8 ** k, 146 + 28.5 * 0.8 ** k];
            const path = [0, 1, 2, 3, 4, 5, 6].map(at);
            path.slice(1).forEach(([x, y], i) => { s += seg(path[i][0], path[i][1], x, y, "a", "", 2); });
            path.forEach(([x, y]) => { s += dot(x, y, "a", 3.5); });
            s += dot(214, 146, "g") + mid(214, 134, "bottom", "g") + note(52, 196, "start (0, 0)", "a") + mid(186, 244, "bottom: b = 1066, w = 259", "");
            [[150, 22], [106, 14], [62, 7]].forEach(([rx, ry]) => { s += ring(534, 148, rx, ry, -20); });
            const zig = [[420, 214], [442, 148], [456, 200], [470, 148], [481, 189], [492, 148], [501, 180]];
            zig.slice(1).forEach(([x, y], i) => { s += seg(zig[i][0], zig[i][1], x, y, "r", "", 2); });
            zig.forEach(([x, y]) => { s += dot(x, y, "r", 3.5); });
            s += dot(534, 148, "g") + note(541, 179, "bottom", "g") + note(386, 232, "start", "r");
            s += mid(186, 58, "steps head for the bottom", "g") + mid(534, 58, "bounce across, crawl along", "r");
            s += mid(534, 244, "shape sketched, not to scale", "");
            return s;
        }, "Invariant: each step goes against the slope. Scaling rounds the rings", "a"),
        "ml61-boxes": diagram("A Tree Cuts Boxes Where a Line Cuts Once", 340, () => {
            const opt = { xr: [0, 12], yr: [10, 26], xl: "distance in km", yl: "rent per m2, EUR", xt: [0, 2, 4, 6, 8, 10, 12], yt: [10, 14, 18, 22, 26] };
            const a = plot(50, 40, 270, 200, opt), t = plot(410, 40, 270, 200, opt);
            const pts = [[2.3, 23.57, 1], [11.4, 10.59, 1], [5.6, 13.89, 0], [2.0, 14.34, 1], [0.8, 13.92, 1], [9.5, 10.83, 0], [5.0, 13.29, 0], [3.6, 12.18, 1], [1.7, 14.88, 0], [2.3, 21.9, 0], [6.7, 15.28, 1], [11.5, 12.12, 0], [1.0, 16.09, 1], [3.1, 20.4, 0], [6.0, 19.17, 0], [8.8, 22.96, 0]];
            const dots = (c) => pts.map(([x, y, k]) => (k ? c.dot(x, y, "g", "", 4) : c.ring(x, y, "r", "", 3.5))).join("");
            let s = a.frame + dots(a) + a.line(0, 18.45, 7.49, 10, "a");
            s += t.frame + t.area(0, 10, 1.45, 26, "g") + dots(t);
            s += t.line(2.05, 10, 2.05, 26, "a") + t.line(1.45, 10, 1.45, 26, "p") + t.line(2.05, 13.29, 12, 13.29, "p");
            s += a.label(4.6, 16.5, "line: yes below", "a") + a.label(4.6, 25, "dot fast, ring slow", "");
            s += t.label(0.15, 25, "8/8", "g") + t.label(2.25, 25, "1.45-2.05 km: 5/7", "");
            s += t.label(7, 17.6, "11/69", "", "start") + t.label(7, 10.9, "32/66", "", "start");
            s += note(330, 140, "vs", "w", "middle", 12);
            s += mid(185, 16, "logistic regression", "a") + mid(545, 16, "tree of depth 2", "p");
            return s;
        }, "Box counts: fast flats / all training flats (16 of the 150 drawn)", "a"),
        "ml61-stack": diagram("Each Tree Adds a Correction to the Sum Below It", 320, () => {
            const c = plot(70, 30, 400, 196, { xr: [0.4, 4.6], yr: [950, 1180], yl: "rent in EUR", yt: [950, 1000, 1050, 1100, 1150] });
            let s = c.frame + c.hline(1150, "g") + c.label(2.5, 1158, "real rent 1150", "g", "middle");
            s += c.bar(1, 1066.25, 0.6, "b", "1066.25");
            s += c.area(1.7, 998.12, 2.3, 1066.25, "r") + c.path([[1.7, 1066.25], [2.3, 1066.25], [2.3, 998.12], [1.7, 998.12], [1.7, 1066.25]], "r");
            s += c.label(2, 1074, "−68.12", "r", "middle");
            s += c.area(2.7, 998.12, 3.3, 1080.94, "a") + c.path([[2.7, 998.12], [3.3, 998.12], [3.3, 1080.94], [2.7, 1080.94], [2.7, 998.12]], "a");
            s += c.label(3, 1089, "+82.81", "a", "middle");
            s += c.bar(4, 1080.94, 0.6, "g", "1080.94");
            ["mean", "tree 1", "tree 2", "sum"].forEach((t, i) => { s += c.label(i + 1, 936, t, "w", "middle"); });
            s += card2(500, 40, 196, 46, "tree 1: area ≤ 92.5", "70 m2 goes left", "r");
            s += card2(500, 106, 196, 46, "tree 2: area ≤ 66", "70 m2 goes right", "a");
            s += card2(500, 172, 196, 46, "still missing 69", "what tree 3 would aim at", "p");
            return s;
        }, "Prediction = first guess + learning_rate × (tree 1 + tree 2 + ...)", "a"),
        "ml61-ucurve": diagram("Read the Two Errors Together, Not One Alone", 320, () => {
            const c = plot(60, 30, 450, 200, { xr: [0.5, 10.5], yr: [0, 220], xl: "tree depth (complexity)", yl: "RMSE in EUR", xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], yt: [0, 60, 120, 180] });
            const train = [199, 136, 108, 81, 63, 41, 26, 14, 4, 2], test = [199, 125, 126, 107, 107, 127, 132, 134, 148, 133];
            let s = c.frame + c.hline(60, "s") + c.label(0.8, 47, "noise floor 60", "");
            s += c.path(train.map((v, i) => [i + 1, v]), "b") + c.path(test.map((v, i) => [i + 1, v]), "a");
            train.forEach((v, i) => { s += c.dot(i + 1, v, "b", "", 3.5) + c.dot(i + 1, test[i], "a", "", 3.5); });
            s += c.line(9, 6, 9, 146, "r", "4 3") + c.label(8.8, 80, "gap", "r", "end");
            s += c.label(7, 148, "unseen rows", "a") + c.label(3.2, 30, "training rows", "b") + c.ring(4, 107, "g", "", 8);
            s += card2(528, 36, 172, 50, "both high", "too simple", "r") + card2(528, 104, 172, 50, "depth 4", "81 and 107", "g") + card2(528, 172, 172, 50, "wide gap", "too complex", "r");
            return s;
        }, "Invariant: judge complexity on rows that were not used to fit", "a"),
        "ml61-threshold": diagram("Moving the Bar Trades Missed Flats for False Alarms", 320, () => {
            const pos = [0.218, 0.286, 0.289, 0.357, 0.366, 0.403, 0.423, 0.447, 0.473, 0.544, 0.546, 0.558, 0.601, 0.615, 0.631, 0.673, 0.703, 0.735];
            const neg = [0.077, 0.104, 0.112, 0.116, 0.125, 0.125, 0.135, 0.137, 0.141, 0.142, 0.152, 0.153, 0.158, 0.159, 0.196, 0.207, 0.218, 0.233, 0.238, 0.239, 0.241, 0.301, 0.31, 0.314, 0.332, 0.377, 0.38, 0.416, 0.428, 0.488, 0.488, 0.489];
            const c = plot(120, 34, 420, 140, { xr: [0, 0.8], yr: [0, 3], xl: "predicted probability of fast", xt: [0, 0.1, 0.3, 0.5, 0.7, 0.8] });
            const row = (list, y, k) => {
                const used = [];
                return list.map((v) => {
                    let lvl = 0;
                    while (used.some(([u, l]) => l === lvl && Math.abs(u - v) < 0.017)) lvl++;
                    used.push([v, lvl]);
                    return c.dot(v, y + lvl * 0.19, k, "", 3.6);
                }).join("");
            };
            let s = c.frame + row(pos, 1.95, "g") + row(neg, 0.45, "r");
            s += c.vline(0.3, "a", "5 4") + c.vline(0.5, "p", "");
            s += c.label(0.3, 3.1, "cut at 0.3", "a", "middle") + c.label(0.5, 3.1, "cut at 0.5", "p", "middle");
            s += note(20, 84, "18 fast", "g") + note(20, 148, "32 slow", "r");
            s += box(556, 30, 144, 70, "p") + mid(628, 50, "at 0.5", "w", 12) + mid(628, 70, "TP 9 · FN 9", "p") + mid(628, 88, "FP 0 · TN 32", "p");
            s += box(556, 120, 144, 70, "a") + mid(628, 140, "at 0.3", "w", 12) + mid(628, 160, "TP 15 · FN 3", "a") + mid(628, 178, "FP 11 · TN 21", "a");
            s += mid(330, 238, "right of the bar: the model says yes", "w");
            return s;
        }, "Invariant: TP + FN = 18 and FP + TN = 32 wherever the bar stands", "a"),

        /* ---- 62. Tips, Heuristics & Common Pitfalls */
        "ml62-shuffle": diagram("Real Labels Beat All 100 Shuffles", 300, () => {
            const bins = [2, 3, 8, 12, 18, 12, 14, 19, 8, 3, 1];
            const c = plot(70, 24, 610, 180, { xr: [0.5, 0.84], yr: [0, 24], xl: "cross-validated accuracy", yl: "shuffles", xt: [0.5, 0.6, 0.7, 0.8], yt: [0, 10, 20] });
            let s = c.frame;
            bins.forEach((n, i) => { const lo = (78 + 2 * i) / 150 + 0.001, hi = (78 + 2 * i) / 150 + 0.012; s += `<rect x="${c.X(lo)}" y="${c.Y(n)}" width="${c.X(hi) - c.X(lo)}" height="${c.Y(0) - c.Y(n)}" fill="rgba(140,200,255,0.25)" stroke="#8cc8ff"/>`; });
            s += seg(c.X(0.78), c.Y(0), c.X(0.78), c.Y(18), "g", "", 2.6);
            s += note(c.X(0.78), c.Y(20), "real labels 0.78", "g", "middle", 11);
            s += note(c.X(0.6), c.Y(22), "shuffled: mean 0.60, max 0.67", "b", "middle", 11);
            return s;
        }, "p = 1/101 = 0.010: no shuffle came near, so the columns carry some signal", "g"),

        "ml62-ladder": diagram("Read Every Error Between the Floor and the Baseline", 260, () => {
            const X = (v) => 40 + v * 1.75;
            let s = seg(40, 130, 690, 130, "s", "", 2);
            [0, 100, 200, 300].forEach((v) => { s += seg(X(v), 126, X(v), 134, "s") + mid(X(v), 148, v); });
            s += box(40, 116, X(60) - 40, 28, "r", 4) + mid((40 + X(60)) / 2, 164, "below the floor", "r");
            const mark = (v, y, label, k, x) => seg(X(v), 130, X(v), y + 6, k, "3 3") + `<circle cx="${X(v)}" cy="130" r="5" fill="#0d1116" stroke="${{ r: "#f7768e", g: "#73c991", a: "#e0af68", b: "#8cc8ff", p: "#c586c0" }[k]}" stroke-width="2"/>` + note(x, y, label, k, "middle", 11);
            s += mark(36, 36, "forest, training 36", "r", 100);
            s += mark(60, 68, "noise floor 60", "p", 150);
            /* below the axis, so that no other leader crosses the label */
            s += seg(X(70), 130, X(70), 158, "g", "3 3") + `<circle cx="${X(70)}" cy="130" r="5" fill="#0d1116" stroke="#73c991" stroke-width="2"/>` + note(X(70) + 34, 170, "line, test 70", "g", "middle", 11);
            s += mark(100, 60, "forest, test 100", "a", 290);
            s += mark(344, 90, "mean baseline 344", "b", X(344));
            s += mid(400, 190, "RMSE in EUR on 50 test flats (training error marked as such)", "", 10.6);
            return s;
        }, "Under 60 in training means memorised; under 60 on new flats means suspect a leak", "a"),

        "ml62-serve": diagram("A Pipeline Answers Bad Rows Without Complaint", 300, () => {
            let s = note(30, 26, "row sent to predict", "", "start", 10.6) + note(318, 26, "same fitted pipeline", "", "start", 10.6) + note(500, 26, "what comes back", "", "start", 10.6);
            const rows = [["normal flat", "1188 EUR", "fine", "g"], ["district = Harbour", "1185 EUR", "silently ignored", "a"], ["age missing", "1239 EUR", "silently filled", "a"], ["area = −70 m²", "−447 EUR", "nonsense", "r"]];
            rows.forEach(([a, out, why, k], i) => {
                const y = 38 + i * 50;
                s += card(30, y, 210, 38, a, k === "g" ? "g" : "b") + arr(246, y + 19, 312, y + 19, "s") + card(318, y, 120, 38, "predict", "p") + arr(444, y + 19, 494, y + 19, k) + card2(500, y, 190, 38, out, why, k);
            });
            return s;
        }, "No error in any row: check ranges and categories before you call predict", "r"),

        /* ---- 63. Cheat Sheet, Templates & Where to Go Next */
        "ml63-metric-chooser": diagram("What the Product Uses Picks the Metric", 300, () => {
            let s = card(210, 14, 300, 38, "What does the product use?", "p");
            const cols = [
                ["a number", "rent estimate", "MAE", "big miss: RMSE"],
                ["a class", "block a listing", "precision, recall", "or your cost"],
                ["a ranking", "fastest flats first", "ROC AUC", "rare: avg precision"],
                ["a probability", "\"80% rented fast\"", "log loss", "or Brier score"],
            ];
            cols.forEach(([what, eg, m, alt], i) => {
                const x = 18 + i * 174;
                s += arr(360, 52, x + 81, 90, "s");
                s += card2(x, 94, 162, 52, what, eg, "b");
                s += arr(x + 81, 146, x + 81, 178, "g");
                s += card2(x, 182, 162, 52, m, alt, "g");
            });
            return s;
        }, "Name the output first, then the metric, then compare with a baseline.", "g"),

        "ml63-cost-tiers": diagram("More Rows Rule Out the Expensive Methods", 320, () => {
            const rows = [
                ["a few thousand", 150, "all, incl. SVC, kernel ridge, GP", "g"],
                ["about 10,000 up", 250, "SGD joins; kernels get slow", "b"],
                ["tens of thousands", 350, "HistGradientBoosting; SVC impractical", "a"],
                ["hundreds of thousands", 450, "linear, Nystroem, trees", "p"],
                ["over memory", 540, "partial_fit in chunks", "r"],
            ];
            let s = note(18, 20, "rows (longer bar = more data)", "", "start");
            rows.forEach(([n, w, what, k], i) => {
                const y = 30 + i * 46;
                s += box(18, y, w, 36, k) + txt(28, y + 22, n, "#f3f8fc", 11, "start");
                s += note(w + 30, y + 22, what, k, "start", i === 4 ? 10.2 : 10.4);
            });
            return s;
        }, "Rules of thumb: time a sample before you commit to a method.", "a"),

        "ml63-template-anatomy": diagram("Every Learning Step Sits Inside the Pipeline", 300, () => {
            let s = card2(18, 100, 108, 52, "150 flats", "training only", "b");
            s += panel(158, 14, 396, 224, "search: 20 values of alpha × 5 folds", "p");
            s += card2(174, 60, 150, 52, "6 number columns", "median → scale", "b");
            s += card2(174, 140, 150, 52, "2 word columns", "mode → one-hot", "b");
            s += card2(400, 100, 136, 52, "logistic", "alpha 0.042", "a");
            s += arr(126, 116, 170, 90, "s") + arr(126, 136, 170, 164, "s");
            s += arr(324, 86, 396, 116, "s") + arr(324, 166, 396, 136, "s");
            s += mid(356, 220, "refitted inside every fold", "p");
            s += card2(590, 100, 112, 52, "50 test flats", "used once", "g");
            s += arr(540, 126, 586, 126, "g");
            s += mid(646, 176, "log loss 0.475", "g") + mid(646, 194, "baseline 0.654", "");
            return s;
        }, "Imputers, scaler, encoder and alpha are all learned without the 50 test flats.", "p"),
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
