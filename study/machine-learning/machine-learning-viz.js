/* ==========================================================================
   TechToday - Machine Learning Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before machine-learning-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const {
        VIZ, esc, clone, cellsHTML, barsHTML, gridHTML, dataGridHTML, svgHTML, nodeHTML, edgeHTML, boxHTML, capHTML, bandHTML,
        pathHTML, arrowHTML, seqHTML, codeHTML, panesHTML, timelineHTML, linkHTML, classHTML, headlineHTML, scene, chipHTML,
        chipsHTML, rowHTML, stackHTML, rectSVG, textSVG,
    } = api;

    /* chartHTML(spec): a small data chart for one animation frame. Everything is given in data values.
       spec = {
         w: 520, h: 300,                      size in pixels
         x: [min, max], y: [min, max],        data ranges of the two axes
         xlabel, ylabel, xticks: [], yticks: [],
         areas:  [{ x1, y1, x2, y2, s: "is-act" | "is-cmp" | "is-done" | "is-out" }],   shaded regions
         vlines: [{ x, s: "e-idle", label }], hlines: [{ y, s: "e-idle", label }],
         lines:  [{ x1, y1, x2, y2, s: "e-act", dash: true, label }],
         curves: [{ f: (x) => y, s: "e-act", dash: true }] or [{ pts: [[x, y], ...], s }],
         points: [{ x, y, s: "n-idle" | "n-act" | "n-cmp" | "n-done" | "n-out", label, r: 6 }],
         caps:   [{ x, y, text, anchor: "start" | "middle" | "end" }]                    free labels
       }
       Marks outside the axis ranges are clipped. */
    const chartHTML = (spec) => {
        const { w = 520, h = 300, x: xr = [0, 1], y: yr = [0, 1], xlabel = "", ylabel = "", xticks = [], yticks = [] } = spec;
        const L = 52, R = 16, T = ylabel ? 26 : 14, B = xlabel ? 44 : 28;
        const pw = w - L - R, ph = h - T - B;
        const n1 = (v) => Math.round(v * 10) / 10;
        const X = (v) => n1(((v - xr[0]) / (xr[1] - xr[0])) * pw);
        const Y = (v) => n1(ph - ((v - yr[0]) / (yr[1] - yr[0])) * ph);
        const dash = (d) => (d ? ' stroke-dasharray="6 5"' : "");
        let inner = "";
        (spec.areas || []).forEach((a) => {
            const x0 = Math.min(X(a.x1), X(a.x2)), y0 = Math.min(Y(a.y1), Y(a.y2));
            inner += `<rect x="${x0}" y="${y0}" width="${n1(Math.abs(X(a.x2) - X(a.x1)))}" height="${n1(Math.abs(Y(a.y2) - Y(a.y1)))}" rx="0" class="vz-rect ${a.s || "is-cmp"}" stroke-width="0"/>`;
        });
        (spec.vlines || []).forEach((v) => { inner += `<line x1="${X(v.x)}" y1="0" x2="${X(v.x)}" y2="${ph}" class="${v.s || "e-idle"}" stroke-dasharray="4 5"/>`; });
        (spec.hlines || []).forEach((v) => { inner += `<line x1="0" y1="${Y(v.y)}" x2="${pw}" y2="${Y(v.y)}" class="${v.s || "e-idle"}" stroke-dasharray="4 5"/>`; });
        (spec.curves || []).forEach((c) => {
            const pts = c.pts || Array.from({ length: 81 }, (_, i) => { const vx = xr[0] + ((xr[1] - xr[0]) * i) / 80; return [vx, c.f(vx)]; });
            const ok = pts.filter(([, vy]) => Number.isFinite(vy));
            inner += `<polyline points="${ok.map(([vx, vy]) => `${X(vx)},${Y(vy)}`).join(" ")}" class="${c.s || "e-act"}"${dash(c.dash)}/>`;
        });
        (spec.lines || []).forEach((l) => { inner += `<line x1="${X(l.x1)}" y1="${Y(l.y1)}" x2="${X(l.x2)}" y2="${Y(l.y2)}" class="${l.s || "e-act"}"${dash(l.dash)}/>`; });
        (spec.points || []).forEach((p) => { inner += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.r || 6}" class="${p.s || "n-idle"}" stroke-width="2"/>`; });
        let out = `<line x1="${L}" y1="${T}" x2="${L}" y2="${T + ph}" class="e-idle"/><line x1="${L}" y1="${T + ph}" x2="${L + pw}" y2="${T + ph}" class="e-idle"/>`;
        xticks.forEach((t) => { out += `<line x1="${L + X(t)}" y1="${T + ph}" x2="${L + X(t)}" y2="${T + ph + 5}" class="e-idle"/>` + capHTML(L + X(t), T + ph + 18, t); });
        yticks.forEach((t) => { out += `<line x1="${L - 5}" y1="${T + Y(t)}" x2="${L}" y2="${T + Y(t)}" class="e-idle"/>` + capHTML(L - 8, T + Y(t) + 3, t, "end"); });
        if (xlabel) out += capHTML(L + pw / 2, h - 8, xlabel);
        if (ylabel) out += capHTML(L - 6, 14, ylabel, "start");
        out += `<svg x="${L}" y="${T}" width="${pw}" height="${ph}" viewBox="0 0 ${pw} ${ph}">${inner}</svg>`;
        const lab = (px, py, text, anchor = "start") => capHTML(L + px, T + py, text, anchor);
        (spec.points || []).forEach((p) => { if (p.label) out += lab(X(p.x) + (p.r || 6) + 5, Y(p.y) + 4, p.label); });
        (spec.lines || []).forEach((l) => { if (l.label) out += lab(X(l.x2) - 6, Y(l.y2) - 8, l.label, "end"); });
        (spec.vlines || []).forEach((v) => { if (v.label) out += lab(X(v.x) + 5, 12, v.label); });
        (spec.hlines || []).forEach((v) => { if (v.label) out += lab(pw - 4, Y(v.y) - 6, v.label, "end"); });
        (spec.caps || []).forEach((c) => { out += lab(X(c.x), Y(c.y), c.text, c.anchor || "start"); });
        return svgHTML(w, h, out);
    };

    /* ---- 1. What Machine Learning Is */
    {
const X1 = [30, 45, 50, 62, 70, 85, 100, 120];
const Y1 = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const rmse1 = (f) => Math.sqrt(X1.reduce((s, a, i) => s + (f(a) - Y1[i]) ** 2, 0) / X1.length);

VIZ["ml01-learn-and-predict"] = {
    title: "From eight known rents to a rent for a new 80 m² flat",
    legend: [["lg-cmp", "training flat"], ["lg-act", "current step"], ["lg-done", "new flat"]],
    build() {
        const chart = ({ shown = 8, line = null, miss = false, query = false, answer = false, hi = -1 }) => {
            const points = X1.slice(0, shown).map((x, i) => ({ x, y: Y1[i], s: i === hi ? "n-act" : "n-cmp" }));
            const lines = [];
            if (line) lines.push({ x1: 20, y1: line[0] + line[1] * 20, x2: 130, y2: line[0] + line[1] * 130, s: "e-act" });
            if (miss) X1.forEach((x, i) => lines.push({ x1: x, y1: Y1[i], x2: x, y2: line[0] + line[1] * x, s: "e-idle", dash: true }));
            if (answer) points.push({ x: 80, y: 419 + 9.21 * 80, s: "n-done", r: 8, label: "1156" });
            return chartHTML({
                w: 540, h: 300, x: [20, 130], y: [500, 1800], xlabel: "area in m²", ylabel: "rent in EUR",
                xticks: [30, 50, 70, 80, 100, 120], yticks: [600, 900, 1200, 1500, 1800],
                points, lines, vlines: query ? [{ x: 80, s: "e-act", label: "new flat: 80 m²" }] : [],
            });
        };
        const f = (b, w) => Math.round(rmse1((a) => b + w * a));
        return [
            { stage: chart({ shown: 1, hi: 0 }), note: "One <b>sample</b>: a flat with feature <code>area_m2 = 30</code> and target <code>rent_eur = 700</code>." },
            { stage: chart({ shown: 4, hi: 3 }), note: "Each further flat adds one point. Four are shown." },
            { stage: chart({}), note: "All eight samples. The features form <code>X</code>, the rents form <code>y</code>." },
            { stage: chart({ line: [0, 12] }), note: `A hand guess <code>12 × area</code> lies under every dot. Typical miss: <code>${f(0, 12)} EUR</code>.` },
            { stage: chart({ line: [419, 9.21] }), note: "<b>Training</b> (<code>fit</code>) sets two parameters: <code>419.0 + 9.21 × area</code>." },
            { stage: chart({ line: [419, 9.21], miss: true }), note: `The dashed gaps are the misses. Typical miss (RMSE): <code>${f(419, 9.21)} EUR</code>.` },
            { stage: chart({ line: [419, 9.21], query: true }), note: "<b>Prediction</b>: a new flat of <code>80 m²</code> arrives. It has a feature but no rent." },
            { stage: chart({ line: [419, 9.21], query: true, answer: true }), note: "<code>predict</code> reads the line at 80 m²: about <code>1156 EUR</code>." },
            { stage: stackHTML(chart({ line: [419, 9.21], answer: true }), rowHTML("the model keeps", [{ t: "intercept 419.0", c: "is-done" }, { t: "slope 9.21", c: "is-done" }])), note: "<b>Conclusion.</b> Training turned eight examples into two numbers. Prediction needs only those and the new feature. The answer is an estimate: the training flats were missed too." },
        ];
    },
};

VIZ["ml01-q1-price-per-m2"] = {
    title: "Turning the knob w in rent = w × area",
    legend: [["lg-cmp", "flat"], ["lg-act", "current rule"], ["lg-done", "best found"]],
    options: [{ value: "guess", label: "Guess by hand" }, { value: "learn", label: "Data chooses w" }],
    build(opt = "guess") {
        const chart = (b, w, hi = -1, best = false) => chartHTML({
            w: 540, h: 290, x: [0, 130], y: [0, 2000], xlabel: "area in m²", ylabel: "rent in EUR",
            xticks: [0, 30, 60, 90, 120], yticks: [0, 500, 1000, 1500, 2000],
            points: X1.map((x, i) => ({ x, y: Y1[i], s: i === hi ? "n-act" : "n-cmp" })),
            lines: [{ x1: 0, y1: b, x2: 130, y2: b + w * 130, s: best ? "e-done" : "e-act" }]
                .concat(hi >= 0 ? [{ x1: X1[hi], y1: Y1[hi], x2: X1[hi], y2: b + w * X1[hi], s: "e-act", dash: true }] : []),
        });
        const err = (b, w) => Math.round(rmse1((a) => b + w * a));
        if (opt === "guess") {
            const frames = [{ stage: chart(0, 12), note: "Omar guesses <code>w = 12</code>. Now check the guess flat by flat." }];
            X1.forEach((a, i) => frames.push({ stage: chart(0, 12, i), note: `Flat ${i + 1}: <code>12 × ${a} = ${12 * a}</code>, real rent <code>${Y1[i]}</code>. Too low by <code>${Y1[i] - 12 * a}</code>.` }));
            frames.push({ stage: chart(0, 12), note: `<b>Conclusion.</b> All eight flats are priced too low. RMSE <code>${err(0, 12)} EUR</code>. A guess costs nothing, but nothing corrects it.` });
            return frames;
        }
        const tries = [10, 12, 14, 16, 18, 15];
        const frames = [{ stage: chart(0, 10), note: `Start with <code>w = 10</code>: RMSE <code>${err(0, 10)}</code>. The data will judge each value.` }];
        tries.slice(1).forEach((w) => frames.push({ stage: chart(0, w), note: `Try <code>w = ${w}</code>: RMSE <code>${err(0, w)}</code>.` }));
        const best = X1.reduce((s, a, i) => s + a * Y1[i], 0) / X1.reduce((s, a) => s + a * a, 0);
        frames.push({ stage: chart(0, best, -1, true), note: `The formula gives the best value directly: <code>w = ${best.toFixed(2)}</code>, RMSE <code>${err(0, best)}</code>.` });
        frames.push({ stage: stackHTML(chart(0, best, -1, true), rowHTML("RMSE", ["w=12: 253", { t: "w=14.36: 180", c: "is-done" }, "w=16: 219"])), note: "<b>Conclusion.</b> Training picked the <code>w</code> with the smallest squared misses. A line through zero still cannot do better than 180." });
        return frames;
    },
};

VIZ["ml01-q2-name-the-task"] = {
    title: "Five requests, sorted by what the data holds",
    legend: [["lg-act", "current request"], ["lg-done", "answered"]],
    build() {
        const names = ["A rent", "B 7 days?", "C groups", "D 2-D chart", "E deposit"];
        const nodes = {
            rule: { x: 20, y: 20, w: 170, h: 48, label: "Exact rule?" },
            no: { x: 420, y: 20, w: 190, h: 48, label: "No ML: write it" },
            tgt: { x: 20, y: 120, w: 170, h: 48, label: "Known target?" },
            num: { x: 250, y: 120, w: 160, h: 48, label: "Number?" },
            reg: { x: 470, y: 90, w: 140, h: 44, label: "Regression" },
            cls: { x: 470, y: 160, w: 140, h: 44, label: "Classification" },
            goal: { x: 20, y: 230, w: 170, h: 48, label: "What is wanted?" },
            clu: { x: 250, y: 230, w: 160, h: 48, label: "Clustering", sub: "groups" },
            red: { x: 250, y: 310, w: 160, h: 48, label: "Dim. reduction", sub: "fewer columns" },
        };
        const edges = [
            { a: "rule", b: "no", label: "yes" }, { a: "rule", b: "tgt", label: "no" }, { a: "tgt", b: "num", label: "yes" },
            { a: "num", b: "reg", label: "yes" }, { a: "num", b: "cls", label: "no" }, { a: "tgt", b: "goal", label: "no" },
            { a: "goal", b: "clu" }, { a: "goal", b: "red" },
        ];
        const paths = [["rule", "tgt", "num", "reg"], ["rule", "tgt", "num", "cls"], ["rule", "tgt", "goal", "clu"], ["rule", "tgt", "goal", "red"], ["rule", "no"]];
        const done = [];
        const draw = (path, req, upto) => {
            const n = {}, e = {};
            path.slice(0, upto).forEach((id, i) => {
                n[id] = i === upto - 1 ? "n-act" : "n-done";
                if (i) e[`${path[i - 1]}>${id}`] = "e-act";
            });
            return stackHTML(
                rowHTML("requests", names.map((t, i) => ({ t, c: i === req ? "is-act" : done.includes(i) ? "is-done" : "" }))),
                scene(640, 385, nodes, edges, { n, e }),
            );
        };
        const frames = [{ stage: draw([], -1, 0), note: "Five requests and one chart of questions. Start each request at <code>Exact rule?</code>" }];
        const say = [
            ["A: no exact rule, past flats have <code>rent_eur</code>.", "A: the target is a number, so it is <b>regression</b>."],
            ["B: no exact rule, past flats have <code>rented_in_7_days</code>.", "B: the target is yes or no, so it is <b>classification</b>."],
            ["C: no rule, and no column names a renter's group.", "C: we want groups, so it is <b>clustering</b>."],
            ["D: no rule and nothing to predict.", "D: we want fewer columns, so it is <b>dimensionality reduction</b>."],
        ];
        say.forEach(([first, second], i) => {
            frames.push({ stage: draw(paths[i], i, 3), note: first });
            frames.push({ stage: draw(paths[i], i, 4), note: second });
            done.push(i);
        });
        frames.push({ stage: draw(paths[4], 4, 2), note: "E: the contract gives an exact rule, <code>3 × rent</code>. Stop at once." });
        done.push(4);
        frames.push({ stage: draw([], -1, 0), note: "<b>Conclusion.</b> First look for an exact rule, then for a target column and its type. The request's wording matters less than the data you hold." });
        return frames;
    },
};

VIZ["ml01-q3-deposit"] = {
    title: "Deposit = 3 × rent: learned tree vs written rule",
    legend: [["lg-cmp", "training pair"], ["lg-act", "asked"], ["lg-done", "correct"], ["lg-out", "wrong"]],
    options: [{ value: "tree", label: "Decision tree" }, { value: "rule", label: "Written rule" }],
    build(opt = "tree") {
        const tree = opt === "tree";
        const train = tree ? Y1.map((r) => ({ x: r, y: 3 * r, s: "n-cmp" })) : [];
        const chart = (asked = [], truth = false) => chartHTML({
            w: 540, h: 290, x: [600, 2100], y: [1800, 6600], xlabel: "rent in EUR", ylabel: "deposit in EUR",
            xticks: [700, 900, 1000, 1500, 2000], yticks: [2000, 3000, 4500, 6000],
            points: train.concat(asked.map(([x, y]) => ({ x, y, s: y === 3 * x ? "n-done" : "n-out", r: 8, label: x === 900 ? "" : `${y}` }))),
            caps: asked.length ? [{ x: 880, y: 3000, text: "2700", anchor: "end" }] : [],
            lines: truth ? [{ x1: 600, y1: 1800, x2: 2100, y2: 6300, s: "e-done", dash: true }] : [],
        });
        const ans = tree ? [[900, 2700], [1000, 2850], [2000, 4500]] : [[900, 2700], [1000, 3000], [2000, 6000]];
        const frames = [
            { stage: chart(), note: tree ? "Eight training pairs <code>(rent, 3 × rent)</code>. The largest deposit seen is <code>4500</code>." : "No training data at all. The program is <code>return 3 * rent_eur</code>." },
            { stage: chart([], true), note: "The dashed line is the contract. Every answer should lie on it." },
        ];
        const notes = tree
            ? ["Rent <code>900</code> was in the data. The tree answers <code>2700</code>: correct.", "Rent <code>1000</code> is new. The tree answers <code>2850</code>, the value for a rent of 950. It should be <code>3000</code>.", "Rent <code>2000</code> is beyond the data. The tree answers <code>4500</code>, its largest value. It should be <code>6000</code>."]
            : ["Rent <code>900</code>: <code>3 × 900 = 2700</code>.", "Rent <code>1000</code>: <code>3 × 1000 = 3000</code>.", "Rent <code>2000</code>: <code>3 × 2000 = 6000</code>."];
        ans.forEach((_, i) => frames.push({ stage: chart(ans.slice(0, i + 1), true), note: notes[i] }));
        frames.push({
            stage: stackHTML(chart(ans, true), rowHTML("error in EUR", tree ? [{ t: "900: 0", c: "is-done" }, { t: "1000: 150", c: "is-out" }, { t: "2000: 1500", c: "is-out" }] : [{ t: "900: 0", c: "is-done" }, { t: "1000: 0", c: "is-done" }, { t: "2000: 0", c: "is-done" }])),
            note: tree ? "<b>Conclusion.</b> The tree scored 1.0 on its training rows and is still wrong on new rents. Do not learn what you can write down." : "<b>Conclusion.</b> A written rule is exact for every rent and needs no data. Use ML only when you cannot write the rule.",
        });
        return frames;
    },
};
    }

    /* ---- 2. The ML Workflow & Your Toolkit */
    {
const ml02Areas = [30, 45, 50, 62, 70, 85, 100, 120];
const ml02Rents = [700, 780, 950, 900, 1150, 1100, 1500, 1450];

VIZ["ml02-estimator-life"] = {
    title: "One estimator: settings, fit, learned attributes, predict, score",
    legend: [["lg-act", "current step"], ["lg-done", "learned"], ["lg-cmp", "data"]],
    build() {
        const view = (cur, fitted, extra = {}) => {
            const points = ml02Areas.map((x, i) => ({ x, y: ml02Rents[i], s: "n-cmp" }));
            if (extra.new) points.push({ x: 90, y: extra.pred ? 1248 : 500, s: "n-act", label: extra.pred ? "1248" : "90 m2", r: 7 });
            const chart = chartHTML({
                w: 520, h: 250, x: [20, 130], y: [400, 1700], xlabel: "area in m2", ylabel: "rent in EUR",
                xticks: [30, 60, 90, 120], yticks: [500, 900, 1300, 1700],
                lines: fitted ? [{ x1: 20, y1: 419.02 + 9.2132 * 20, x2: 130, y2: 419.02 + 9.2132 * 130, s: "e-done" }] : [],
                vlines: extra.new ? [{ x: 90, s: "e-act" }] : [],
                points,
            });
            const code = codeHTML([
                "model = LinearRegression()",
                "model.fit(X, y)",
                "model.coef_, model.intercept_",
                "model.predict(new)",
                "model.score(X, y)",
            ], { [cur]: "is-act" });
            const box = stackHTML(
                rowHTML("settings", [{ t: "fit_intercept=True", c: "is-cmp" }]),
                rowHTML("learned", fitted ? [{ t: "coef_ = 9.21", c: "is-done" }, { t: "intercept_ = 419.0", c: "is-done" }] : ["nothing yet"]),
            );
            return stackHTML(code, box, chart);
        };
        return [
            { stage: view(0, false), note: "<code>LinearRegression()</code> only stores settings. It has seen no flat, so nothing is learned." },
            { stage: view(1, false, { data: true }), note: "<code>fit(X, y)</code> receives the eight flats: <code>X</code> has shape <code>(8, 1)</code>, <code>y</code> has shape <code>(8,)</code>." },
            { stage: view(1, true, { data: true }), note: "Inside <code>fit</code>, the model finds the line with the smallest squared misses." },
            { stage: view(2, true), note: "The result is stored in attributes that end with <code>_</code>: <code>coef_</code> is 9.21 and <code>intercept_</code> is 419.0." },
            { stage: view(3, true, { new: true }), note: "A new flat of 90 m2 arrives. <code>predict</code> does not look at the training rows again." },
            { stage: view(3, true, { new: true, pred: true }), note: "It reads the stored numbers: <code>419.0 + 9.21 × 90</code>, about <code>1248</code> EUR." },
            { stage: view(4, true, { data: true }), note: "<code>score(X, y)</code> returns R² = <code>0.89</code>. Here these are the training flats, so it flatters the model." },
            { stage: view(1, true, { data: true, new: true, pred: true }), note: "<b>Conclusion.</b> Settings go in the constructor, learning happens in <code>fit</code>, and the other methods only use what <code>fit</code> stored." },
        ];
    },
};

VIZ["ml02-q1-seven-steps"] = {
    title: "The rent question, step by step",
    legend: [["lg-act", "current step"], ["lg-done", "finished"], ["lg-out", "misleading"]],
    options: [{ value: "train", label: "Judge on training rows" }, { value: "test", label: "Split and compare" }],
    build(opt = "test") {
        const names = ["question", "data", "split", "train", "evaluate", "improve", "use"];
        const pos = [[10, 20], [170, 20], [330, 20], [490, 20], [490, 120], [330, 120], [170, 120]];
        const nodes = {};
        names.forEach((n, i) => (nodes[n] = { x: pos[i][0], y: pos[i][1], w: 120, h: 44, label: n }));
        const edges = names.slice(1).map((n, i) => ({ a: names[i], b: n }));
        const frame = (cur, rows, note, bad = []) => {
            const n = {};
            names.forEach((name, i) => (n[name] = bad.includes(i) ? "n-out" : i < cur ? "n-done" : i === cur ? "n-act" : "n-idle"));
            return { stage: stackHTML(scene(620, 180, nodes, edges, { n }), ...rows), note };
        };
        const q = rowHTML("question", [{ t: "rent for a flat?", c: "is-cmp" }]);
        const d = rowHTML("data", ["200 flats", "5 features", "target rent_eur"]);
        const s = rowHTML("split", [{ t: "train 150", c: "is-done" }, { t: "test 50", c: "is-cmp" }]);
        const start = [
            frame(0, [q], "Start with the question: what rent should a flat have?"),
            frame(1, [q, d], "<code>load_flats()</code> gives 200 past flats. Five numeric columns form <code>X</code>; <code>rent_eur</code> is <code>y</code>."),
            frame(2, [q, d, s], "<code>train_test_split</code> puts 50 flats aside. The model must not learn from them."),
        ];
        if (opt === "train") {
            const t = rowHTML("forest", [{ t: "fit on 150", c: "is-act" }]);
            const m1 = rowHTML("MAE", [{ t: "train 29.7", c: "is-out" }]);
            const m2 = rowHTML("MAE", [{ t: "train 29.7", c: "is-out" }, { t: "test 81.9", c: "is-done" }]);
            return start.concat([
                frame(3, [s, t], "A random forest learns from the 150 training flats."),
                frame(4, [s, t, m1], "Mia measures the miss on the same 150 flats: <code>29.7</code> EUR. It looks excellent.", [4]),
                frame(4, [s, t, m2], "On the 50 hidden flats the miss is <code>81.9</code> EUR, almost three times larger."),
                frame(6, [s, t, m2, rowHTML("report", [{ t: "29.7 promised", c: "is-out" }, { t: "81.9 delivered", c: "is-act" }])], "If the report had said 29.7, users would meet much larger misses on new flats.", [4, 6]),
                frame(6, [s, m2], "<b>Conclusion.</b> Training error says how well the model fits what it saw. Judge it on rows it has not seen.", [4, 6]),
            ]);
        }
        const res = (k) => rowHTML("test MAE", [{ t: "dummy 291.7", c: "is-cmp" }, { t: "linear 58.0", c: k > 1 ? "is-done" : "is-act" }, { t: "forest 81.9", c: "is-cmp" }].slice(0, k));
        return start.concat([
            frame(3, [s, rowHTML("baseline", [{ t: "DummyRegressor", c: "is-act" }])], "First fit a baseline that ignores every feature and always predicts the average training rent."),
            frame(4, [s, res(1)], "The baseline misses by <code>291.7</code> EUR on the test flats. Any real model must beat this."),
            frame(3, [s, res(1), rowHTML("models", [{ t: "LinearRegression", c: "is-act" }, { t: "RandomForest", c: "is-act" }])], "Now fit two real models on the same 150 rows."),
            frame(4, [s, res(3)], "On the same 50 test rows: linear <code>58.0</code>, forest <code>81.9</code> EUR."),
            frame(5, [s, res(3), rowHTML("choose", [{ t: "linear model", c: "is-done" }])], "Keep the simpler and better model. Further tuning needs cross-validation, not more looks at the test set."),
            frame(6, [s, res(3), rowHTML("use", ["70 m2, 3 km, 20 years", { t: "about 1119 EUR", c: "is-done" }])], "Predict for a new flat: 70 m2, 3 rooms, 3 km, 20 years old, balcony."),
            frame(7, [s, res(3)], "<b>Conclusion.</b> A baseline and a hidden test set turn a number into evidence. The linear model misses by about 58 EUR."),
        ]);
    },
};

VIZ["ml02-q2-shapes"] = {
    title: "Why a 1-D list is rejected",
    legend: [["lg-act", "current step"], ["lg-done", "accepted"], ["lg-out", "rejected"]],
    options: [{ value: "bad", label: "Flat list" }, { value: "good", label: "Table" }],
    build(opt = "bad") {
        const list = (marks) => rowHTML("area", ml02Areas.map((a) => ({ t: String(a), c: marks })));
        const table = (rows, mark) => dataGridHTML([["row", "area_m2"], ...rows.map((v, i) => [String(i), String(v)])], Object.fromEntries([["0,0", "is-head"], ["0,1", "is-head"], ...rows.map((_, i) => [`${i + 1},1`, mark])]));
        const code = (line, cls) => codeHTML([line], { 0: cls });
        if (opt === "bad") {
            const fit = 'model.fit(SMALL["area_m2"].to_numpy(), y)';
            return [
                { stage: stackHTML(list("")), note: "Eight areas in a row. NumPy calls this shape <code>(8,)</code>." },
                { stage: stackHTML(code(fit, "is-act"), list("is-act")), note: "Mia passes the 1-D array to <code>fit</code>." },
                { stage: stackHTML(code(fit, "is-act"), list("is-cmp"), rowHTML("meaning", ["8 flats × 1 feature?", "1 flat × 8 features?"])), note: "A flat list could mean two things. scikit-learn does not guess." },
                { stage: stackHTML(code(fit, "is-out"), list("is-out")), note: "<code>ValueError</code>: expected a 2D array, got a 1D array." },
                { stage: stackHTML(code("model.predict([90])", "is-out"), rowHTML("new flat", [{ t: "90", c: "is-out" }])), note: "<code>predict([90])</code> has the same problem: a list of one number is still 1-D." },
                { stage: stackHTML(code("area.reshape(-1, 1)", "is-act"), list("is-cmp")), note: "The message suggests <code>reshape(-1, 1)</code> for a single feature." },
                { stage: stackHTML(code("area.reshape(-1, 1)", "is-done"), table(ml02Areas.slice(0, 4), "is-done"), rowHTML("shape", [{ t: "(8, 1)", c: "is-done" }])), note: "Now each flat is a row (the first four are shown)." },
                { stage: stackHTML(rowHTML("rule", [{ t: "X is 2-D", c: "is-done" }, { t: "y is 1-D", c: "is-cmp" }])), note: "<b>Conclusion.</b> <code>X</code> is always a table, even with one column. Say what the rows are and the error goes away." },
            ];
        }
        const all = ml02Areas;
        const build = 'X = SMALL[["area_m2"]]';
        const nw = 'new = pd.DataFrame({"area_m2": [90]})';
        const stored = rowHTML("learned", [{ t: "coef_ 9.21", c: "is-done" }, { t: "intercept_ 419.0", c: "is-done" }]);
        return [
            { stage: stackHTML(code(build, "is-act"), table(all.slice(0, 3), "is-act")), note: "Double brackets keep a table. The first three of eight rows are shown." },
            { stage: stackHTML(code(build, "is-done"), table(all, "is-done"), rowHTML("shape", [{ t: "(8, 1)", c: "is-done" }])), note: "Shape <code>(8, 1)</code>: eight flats, one feature." },
            { stage: stackHTML(code("model.fit(X, y)", "is-act"), table(all, "is-cmp")), note: "<code>fit</code> accepts it and also remembers the column name <code>area_m2</code>." },
            { stage: stackHTML(code("model.fit(X, y)", "is-done"), stored), note: "The line is learned: <code>coef_</code> 9.21 and <code>intercept_</code> 419.0." },
            { stage: stackHTML(code(nw, "is-act"), table([90], "is-act"), stored), note: "The new flat is also a table: one row and the same column name, shape <code>(1, 1)</code>." },
            { stage: stackHTML(code("model.predict(new)", "is-act"), table([90], "is-cmp"), stored), note: "<code>predict</code> applies the stored line to that row." },
            { stage: stackHTML(code("model.predict(new)", "is-done"), rowHTML("rent", [{ t: "1248 EUR", c: "is-done" }]), stored), note: "The answer is an array with one value per row: about <code>1248</code> EUR." },
            { stage: stackHTML(rowHTML("rule", [{ t: "same columns", c: "is-done" }, { t: "same order", c: "is-done" }, { t: "2-D", c: "is-done" }])), note: "<b>Conclusion.</b> Give <code>predict</code> a table shaped like the training table. Named columns catch mix-ups early." },
        ];
    },
};
    }

    /* ---- 3. Data, Features & the Train/Test Split */
    {
const panes3 = (train, valid, test) => panesHTML([
    { title: "Train (learn)", items: train, empty: "empty" },
    { title: "Validation (choose)", items: valid, empty: "empty" },
    { title: "Test (report once)", items: test, empty: "empty" },
]);
const it = (text, cls = "") => ({ text, cls });

VIZ["ml03-three-sets-flow"] = {
    title: "200 flats: learn, choose, then report once",
    legend: [["lg-act", "current step"], ["lg-done", "finished"], ["lg-cmp", "waiting"], ["lg-out", "rejected"]],
    build() {
        const L = "Line", T = (d) => `Tree, ${d}`;
        const locked = [it("40 flats, locked", "is-ghost")];
        const tr = (cls) => [it("120 flats", cls)];
        const results = [[T("depth 2"), 125], [T("depth 4"), 99], [T("depth 6"), 111], ["Full tree", 108], [L, 58]];
        const frames = [
            { stage: stackHTML(panes3([], [], []), rowHTML("data", [{ t: "200 flats, not split", c: "is-cmp" }])), note: "Nestly has <code>200</code> flats with known rents. All five models below predict the rent from five numeric features." },
            { stage: panes3([it("160 flats left", "is-cmp")], [], [it("40 flats", "is-act")]), note: "First cut: <code>test_size=0.2</code> takes <code>40</code> flats away. Nobody looks at them again until the end." },
            { stage: panes3(tr("is-act"), [it("40 flats", "is-act")], locked), note: "Second cut: <code>0.25</code> of the remaining 160 is <code>40</code> flats for validation. <code>120</code> stay for training." },
        ];
        results.forEach(([name, mae], i) => {
            const rows = results.slice(0, i + 1).map(([n, m], j) => it(`${n}: ${m} EUR`, j === i ? "is-act" : "is-cmp"));
            frames.push({ stage: panes3(tr("is-done"), rows, locked), note: `<b>${name}</b> learns from the 120 training flats. On the validation flats its average miss (MAE) is <code>${mae} EUR</code>.` });
        });
        const final = results.map(([n, m]) => it(`${n}: ${m} EUR`, n === L ? "is-done" : "is-out"));
        frames.push({ stage: panes3(tr("is-done"), final, locked), note: "The line has the smallest validation miss: <code>58 EUR</code>. It is chosen. The four trees are dropped." });
        frames.push({ stage: panes3(tr("is-done"), final, [it("Line only: 55 EUR", "is-done")]), note: "<b>Conclusion.</b> Only now open the test set: the line misses by <code>55 EUR</code>. Choosing on validation keeps this number honest, at the price of fewer training flats." });
        return frames;
    },
};

const flats8 = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
VIZ["ml03-q1-baseline"] = {
    title: "Eight flats: split, baseline, line",
    legend: [["lg-act", "current step"], ["lg-done", "training"], ["lg-cmp", "test"]],
    options: [{ value: "mean", label: "Training mean" }, { value: "line", label: "Line on area" }],
    build(opt = "mean") {
        const area = [30, 45, 50, 62, 70, 85, 100, 120];
        const order = [0, 7, 2, 4, 3, 6];
        const test = [1, 5];
        const marks = (n, act = -1, t = true) => {
            const m = {};
            if (t) test.forEach((i) => { m[i] = "is-cmp"; });
            order.slice(0, n).forEach((i) => { m[i] = "is-done"; });
            if (act >= 0) m[act] = "is-active";
            return m;
        };
        const view = (m, chips) => stackHTML(cellsHTML(flats8, m, { 1: "test", 5: "test" }), rowHTML("so far", chips));
        const frames = [
            { stage: view({}, [{ t: "rents in EUR, flats 0-7", c: "" }]), note: "Eight flats, rents shown in the boxes. <code>random_state=42</code> puts flats <code>1</code> and <code>5</code> in the test set." },
            { stage: view(marks(6), [{ t: "6 train", c: "is-done" }, { t: "2 test", c: "is-cmp" }]), note: "Six flats train the model. The two test rents stay hidden from <code>fit</code>." },
        ];
        if (opt === "mean") {
            let sum = 0;
            order.forEach((i, k) => {
                sum += flats8[i];
                frames.push({ stage: view(marks(6, i), [{ t: `sum = ${sum}`, c: "is-act" }, { t: `${k + 1} of 6`, c: "" }]), note: `Add training flat <code>${i}</code>: <code>${flats8[i]}</code> EUR.` });
            });
            frames.push({ stage: view(marks(6), [{ t: "guess = 6650 / 6 = 1108.33", c: "is-done" }]), note: "The baseline guesses <code>1108.33</code> for every flat, whatever its size." });
            frames.push({ stage: view(marks(6, 1), [{ t: "miss = 1108.33 - 780 = 328.33", c: "is-act" }]), note: "Test flat 1 rents for <code>780</code>. The miss is <code>328.33</code>." });
            frames.push({ stage: view(marks(6, 5), [{ t: "miss = 328.33", c: "is-cmp" }, { t: "miss = 1108.33 - 1100 = 8.33", c: "is-act" }]), note: "Test flat 5 rents for <code>1100</code>. The miss is only <code>8.33</code>." });
            frames.push({ stage: view(marks(6), [{ t: "MAE = (328.33 + 8.33) / 2 = 168.33", c: "is-done" }]), note: "<b>Conclusion.</b> The baseline MAE is <code>168 EUR</code>. A model that uses the area has to beat this number." });
        } else {
            const b = 446.57, w = 9.19;
            const chart = (show, hi, preds) => chartHTML({
                w: 520, h: 270, x: [20, 130], y: [400, 1700], xlabel: "area in m2", ylabel: "rent in EUR", xticks: [30, 60, 90, 120], yticks: [600, 900, 1200, 1500],
                lines: show ? [{ x1: 20, y1: b + w * 20, x2: 130, y2: b + w * 130, s: "e-act" }] : [],
                vlines: hi >= 0 ? [{ x: area[hi], s: "e-act" }] : [],
                points: area.map((a, i) => ({ x: a, y: flats8[i], s: test.includes(i) ? "n-cmp" : "n-done", r: i === hi ? 9 : 6 }))
                    .concat(preds.map((i) => ({ x: area[i], y: b + w * area[i], s: "n-act", r: 5 }))),
            });
            const add = (show, hi, preds, label, note) => frames.push({ stage: stackHTML(chart(show, hi, preds), rowHTML("so far", [{ t: label, c: "is-act" }])), note });
            frames.length = 0;
            add(false, -1, [], "8 flats", "Eight flats by area and rent. The split with <code>random_state=42</code> puts flats <code>1</code> and <code>5</code> (blue) in the test set.");
            add(false, -1, [], "6 green = train, 2 blue = test", "The line may learn from the six green flats only.");
            add(true, -1, [], "rent = 446.57 + 9.19 × area", "Least squares on the six training flats gives <code>446.57 + 9.19 × area</code>.");
            add(true, 1, [], "flat 1: area 45", "Ask the line about test flat 1, with <code>45</code> m2.");
            add(true, 1, [1], "predict 860.17, real 780, miss 80.17", "The line says <code>860.17</code>. The real rent is <code>780</code>, so the miss is <code>80.17</code>.");
            add(true, 5, [1], "flat 5: area 85", "Now test flat 5, with <code>85</code> m2.");
            add(true, 5, [1, 5], "predict 1227.82, real 1100, miss 127.82", "The line says <code>1227.82</code>. The real rent is <code>1100</code>, so the miss is <code>127.82</code>.");
            add(true, -1, [1, 5], "MAE = (80.17 + 127.82) / 2 = 104.0", "<b>Conclusion.</b> The line misses by <code>104 EUR</code>, the baseline by <code>168 EUR</code>. The area helps, but two test flats are too few to be sure by how much.");
        }
        return frames;
    },
};

VIZ["ml03-q2-leak"] = {
    title: "Pure noise: where does 0.68 come from?",
    legend: [["lg-act", "current step"], ["lg-done", "finished"], ["lg-out", "leak"], ["lg-cmp", "held out"]],
    options: [{ value: "leak", label: "Choose, then split" }, { value: "clean", label: "Split, then choose" }],
    build(opt = "leak") {
        const leak = opt === "leak";
        const nodes = {
            data: { x: 10, y: 70, w: 130, h: 48, label: "200 rows", sub: "5000 noise cols" },
            a: { x: 175, y: 70, w: 130, h: 48, label: leak ? "choose 20" : "split" },
            b: { x: 340, y: 70, w: 130, h: 48, label: leak ? "split" : "choose 20" },
            fit: { x: 505, y: 70, w: 125, h: 48, label: "fit, score" },
            test: { x: leak ? 340 : 175, y: 180, w: 130, h: 48, label: "50 test rows" },
        };
        const edges = [{ a: "data", b: "a" }, { a: "a", b: "b" }, { a: "b", b: "fit" }, { a: leak ? "b" : "a", b: "test", dash: true }];
        const mk = (n, sub, e, caps, note) => ({ stage: scene(640, 270, nodes, edges, { n, sub, e, caps: [[320, 40, caps]] }), note });
        const hide = { test: "hide" };
        const k1 = "data>a", k2 = "a>b", k3 = "b>fit";
        if (leak) {
            return [
                mk({ ...hide, data: "n-act" }, {}, {}, "values and labels are random", "200 listings, 5,000 columns of random numbers, random labels. No model can do better than guessing."),
                mk({ ...hide, data: "n-done", a: "n-act" }, { a: "sees 200 labels" }, { [k1]: "e-act" }, "SelectKBest reads every label", "<code>SelectKBest</code> gets all 200 rows. It compares each column with all 200 labels."),
                mk({ ...hide, data: "n-done", a: "n-out" }, { a: "20 lucky cols" }, { [k1]: "e-done" }, "best of 5000 chance matches", "With 5,000 columns, some match the labels by pure luck. The 20 best ones are kept."),
                mk({ data: "n-done", a: "n-out", b: "n-act", test: "n-cmp" }, { a: "20 lucky cols", test: "already seen" }, { [k2]: "e-act" }, "the split comes too late", "Now the data is split. The 50 test rows already helped to choose the columns."),
                mk({ data: "n-done", a: "n-out", b: "n-done", test: "n-out", fit: "n-act" }, { a: "20 lucky cols", test: "already seen" }, { [k2]: "e-done", [k3]: "e-act" }, "fit on 150 rows", "The classifier learns on 150 rows. Its columns were picked to agree with the other 50 as well."),
                mk({ data: "n-done", a: "n-out", b: "n-done", test: "n-out", fit: "n-out" }, { fit: "0.68", test: "already seen" }, { [k3]: "e-done" }, "accuracy 0.68 on noise", "The score is <code>0.68</code>. The baseline on the same split gets <code>0.54</code>."),
                mk({ data: "n-done", a: "n-out", b: "n-done", test: "n-out", fit: "n-out" }, { a: "leak is here", fit: "0.68", test: "already seen" }, { [k3]: "e-done" }, "the gain is false", "<b>Conclusion.</b> The extra <code>0.14</code> comes from the leak, not from the listings. Any step that learns from data must come after the split."),
            ];
        }
        return [
            mk({ ...hide, data: "n-act" }, {}, {}, "values and labels are random", "200 listings, 5,000 columns of random numbers, random labels. No model can do better than guessing."),
            mk({ data: "n-done", a: "n-act", test: "n-cmp" }, { test: "locked away" }, { [k1]: "e-act" }, "split first", "Split first: 150 training rows go on, 50 test rows are set aside."),
            mk({ data: "n-done", a: "n-done", b: "n-act", test: "n-cmp" }, { b: "sees 150 labels", test: "locked away" }, { [k2]: "e-act" }, "SelectKBest reads train labels", "<code>SelectKBest</code> picks 20 columns using the 150 training rows only."),
            mk({ data: "n-done", a: "n-done", b: "n-done", test: "n-cmp", fit: "n-act" }, { b: "20 cols", test: "locked away" }, { [k3]: "e-act" }, "fit on 150 rows", "The classifier learns on the same 150 rows."),
            mk({ data: "n-done", a: "n-done", b: "n-done", test: "n-act", fit: "n-act" }, { b: "20 cols", test: "same 20 cols" }, { [k3]: "e-done" }, "apply, do not refit", "The test rows are cut down to the same 20 columns with <code>transform</code>. Nothing is learned from them."),
            mk({ data: "n-done", a: "n-done", b: "n-done", test: "n-done", fit: "n-done" }, { b: "20 cols", fit: "0.54", test: "never seen" }, { [k3]: "e-done" }, "accuracy 0.54 on noise", "The score is <code>0.54</code>, the same as the baseline that ignores all columns."),
            mk({ data: "n-done", a: "n-done", b: "n-done", test: "n-done", fit: "n-done" }, { b: "train only", fit: "0.54", test: "never seen" }, { [k3]: "e-done" }, "an honest result", "<b>Conclusion.</b> The honest score says the columns are useless, which is true. It is lower than 0.68 and it is the one that holds on new listings."),
        ];
    },
};

/* every 4th flat of the file sorted by rent: [area, rent, in test if not shuffled, in test if shuffled] */
const sortedPts = [[29,310,0,0],[26,500,0,0],[29,560,0,0],[38,600,0,0],[48,630,0,1],[28,660,0,0],[36,690,0,1],[53,710,0,0],[46,730,0,0],[43,760,0,0],[56,790,0,0],[54,800,0,0],[32,810,0,0],[44,850,0,0],[71,870,0,1],[84,910,0,1],[68,920,0,0],[64,940,0,1],[76,960,0,0],[74,990,0,1],[68,1000,0,0],[93,1020,0,1],[85,1050,0,0],[71,1070,0,0],[101,1100,0,0],[72,1130,0,0],[93,1150,0,1],[97,1160,0,0],[93,1200,0,0],[98,1230,0,0],[94,1240,0,0],[84,1250,0,1],[103,1260,0,1],[98,1290,0,1],[116,1330,0,0],[97,1350,0,0],[130,1390,0,0],[109,1400,0,1],[97,1410,1,1],[97,1420,1,0],[122,1440,1,0],[119,1470,1,1],[126,1470,1,0],[126,1530,1,0],[117,1560,1,0],[108,1590,1,0],[119,1630,1,0],[125,1640,1,0],[134,1680,1,0],[132,1740,1,0]];

VIZ["ml03-q3-sorted"] = {
    title: "Which flats end up in the test set?",
    legend: [["lg-done", "training flat"], ["lg-act", "test flat"], ["lg-cmp", "not yet split"]],
    options: [{ value: "sorted", label: "shuffle=False" }, { value: "mixed", label: "shuffle=True" }],
    build(opt = "sorted") {
        const sorted = opt === "sorted";
        const k = sorted ? 2 : 3;
        const chart = (stateOf, hlines = []) => chartHTML({
            w: 520, h: 270, x: [20, 145], y: [200, 1900], xlabel: "area in m2", ylabel: "rent in EUR", xticks: [30, 60, 90, 120], yticks: [500, 1000, 1500],
            hlines, points: sortedPts.map((p, i) => ({ x: p[0], y: p[1], s: stateOf(p, i), r: 5 })),
        });
        const frame = (stateOf, chips, note, hlines) => ({ stage: stackHTML(chart(stateOf, hlines), rowHTML("result", chips)), note });
        const all = () => "n-cmp";
        const upTo = (n) => (p, i) => (i < n ? (p[k] ? "n-act" : "n-done") : "n-cmp");
        const done = upTo(sortedPts.length);
        const frames = [
            frame(all, [{ t: "file sorted by rent", c: "is-cmp" }], "The export is sorted by rent. The chart shows every 4th of the 200 flats."),
            frame(all, [{ t: sorted ? "shuffle=False" : "shuffle=True, seed 42", c: "is-act" }], sorted ? "<code>shuffle=False</code> keeps the order: the last quarter of the file becomes the test set." : "The default <code>shuffle=True</code> mixes the rows before the cut."),
            frame(upTo(13), [{ t: "rows 1-50 assigned", c: "" }], sorted ? "The cheap flats come first in the file. All of them go to training." : "Cheap flats land on both sides."),
            frame(upTo(26), [{ t: "rows 1-100 assigned", c: "" }], sorted ? "Middle rents also go to training." : "Middle rents land on both sides too."),
            frame(upTo(38), [{ t: "rows 1-150 assigned", c: "" }], sorted ? "Row 150 is the last training row. Its rent is <code>1410</code> EUR." : "So far the two sides look alike."),
            frame(done, [{ t: "150 train", c: "is-done" }, { t: "50 test", c: "is-act" }], sorted ? "Every test flat costs at least <code>1410</code> EUR. Every training flat costs at most that." : "Train rents run from <code>310</code> to <code>1840</code>, test rents from <code>580</code> to <code>1770</code>."),
        ];
        const mean = sorted ? 969 : 1114;
        const line = [{ y: mean, s: "e-act", label: `training mean ${mean}` }];
        frames.push(frame(done, [{ t: sorted ? "baseline MAE 587" : "baseline MAE 277", c: sorted ? "is-out" : "is-cmp" }], `The baseline predicts the training mean, <code>${mean}</code> EUR, for every test flat. Its MAE is <code>${sorted ? 587 : 277}</code>.`, line));
        frames.push(frame(done, [{ t: sorted ? "baseline MAE 587" : "baseline MAE 277", c: "is-cmp" }, { t: sorted ? "line MAE 74" : "line MAE 60", c: sorted ? "is-out" : "is-done" }], sorted ? "The line can reach higher rents than it saw, but it is still judged only on the dearest flats: MAE <code>74</code>." : "The line misses by <code>60</code> EUR, about the noise that no model can remove.", line));
        frames.push(frame(done, [{ t: sorted ? "unfair test" : "fair test", c: sorted ? "is-out" : "is-done" }], sorted ? "<b>Conclusion.</b> The order of a file is not random. Cutting a sorted file tests a different kind of flat from the kind you trained on. Shuffle, unless time order matters." : "<b>Conclusion.</b> Shuffling gives both sides the same mix of flats. Do not shuffle time series: there the test rows must come later than the training rows.", line));
        return frames;
    },
};
    }

    /* ---- 4. Linear Regression */
    {
const PTS = [[30, 700], [45, 780], [50, 950], [62, 900], [70, 1150], [85, 1100], [100, 1500], [120, 1450]];
const MX = 70.25, MY = 1066.25;
const sse = (pts, w, b) => pts.reduce((s, [a, r]) => s + (r - b - w * a) ** 2, 0);
const fmt = (v) => Math.round(v).toLocaleString("en-US");
const fit = (pts) => {
    const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const w = pts.reduce((s, [a, r]) => s + (a - mx) * (r - my), 0) / pts.reduce((s, [a]) => s + (a - mx) ** 2, 0);
    return [w, my - w * mx];
};
/* one scatter frame: line (w, b) or none, residual sticks, point states */
const lineChart = ({ pts = PTS, w, b, sticks = true, hi = {}, done = false, yr = [200, 1800], yt = [400, 800, 1200, 1600], caps = [], extra = [] }) => {
    const lines = [];
    if (w !== undefined) {
        if (sticks) pts.forEach(([a, r], i) => lines.push({ x1: a, y1: r, x2: a, y2: b + w * a, s: "e-act", dash: true }));
        const lo = w > 20 ? (yr[0] - b) / w : 20, x1 = Math.max(20, lo);
        lines.push({ x1, y1: b + w * x1, x2: 130, y2: b + w * 130, s: done ? "e-done" : "e-act" });
    }
    return chartHTML({
        w: 540, h: 300, x: [20, 130], y: yr, xlabel: "area in m2", ylabel: "rent in EUR", xticks: [30, 60, 90, 120], yticks: yt,
        lines: lines.concat(extra), caps, points: pts.map(([x, y], i) => ({ x, y, s: hi[i] || "n-cmp" })),
    });
};

VIZ["ml04-fit-line"] = {
    title: "Tilt a line through the eight flats until the squared misses are smallest",
    legend: [["lg-cmp", "flat"], ["lg-act", "current line"], ["lg-done", "best fit"]],
    build() {
        const frames = [];
        const panel = (total) => rowHTML("sum of squared residuals", [{ t: total, c: "is-act" }]);
        frames.push({ stage: stackHTML(lineChart({}), panel("no line yet")), note: "Eight flats. We look for <code>rent = b + w × area</code> with the smallest sum of squared residuals." });
        const tries = [
            [0, MY, "Start flat: always predict the average rent, <code>1066</code>. Total: <code>600,788</code>."],
            [3, MY - 3 * MX, "Tilt it about the average point to slope <code>3</code>. The dashed misses shrink."],
            [6, MY - 6 * MX, "Slope <code>6</code>. Each extra square metre now adds 6 EUR."],
            [12, MY - 12 * MX, "Slope <code>12</code> is too steep. Small flats are now guessed too low, large ones too high."],
            [fit(PTS)[0], fit(PTS)[1] + 150, "Best slope <code>9.21</code>, but the line sits 150 EUR too high. Height matters too."],
            [fit(PTS)[0], fit(PTS)[1] - 150, "150 EUR too low is just as bad: the total is the same as when it was too high."],
            [fit(PTS)[0], fit(PTS)[1], "Slope <code>9.21</code> and intercept <code>419.0</code>. No other line has a smaller total: <code>64,879</code>."],
        ];
        tries.forEach(([w, b, note]) => frames.push({ stage: stackHTML(lineChart({ w, b }), panel(fmt(sse(PTS, w, b)))), note }));
        const [w, b] = fit(PTS);
        frames.push({ stage: stackHTML(lineChart({ w, b, hi: { 4: "n-act" } }), panel(fmt(sse(PTS, w, b)))), note: "The 70 m2 flat: predicted <code>1064</code>, real <code>1150</code>, residual <code>+86</code>. The best line still misses it." });
        frames.push({ stage: stackHTML(lineChart({ w, b, done: true, hi: { 4: "n-done" } }), panel(fmt(sse(PTS, w, b)))), note: "<b>Conclusion.</b> Least squares picks slope and height together. It balances all misses, so no single flat has to be hit exactly." });
        return frames;
    },
};

VIZ["ml04-q1-by-hand"] = {
    title: "Price a 70 m2 flat: two sums, then one line",
    legend: [["lg-act", "current step"], ["lg-done", "finished"]],
    options: [{ value: "sums", label: "Two sums by hand" }, { value: "lib", label: "LinearRegression" }],
    build(opt = "sums") {
        const [w, b] = fit(PTS);
        const frames = [];
        if (opt === "lib") {
            const code = ["model = LinearRegression()", "model.fit(X, y)", "model.coef_, model.intercept_", "model.predict(new_flat)"];
            const table = (marks) => dataGridHTML([["area_m2"].concat(PTS.map((p) => String(p[0]))), ["rent_eur"].concat(PTS.map((p) => String(p[1])))], marks);
            const col = (c) => Object.fromEntries([0, 1].flatMap((r) => [[`${r},${c}`, "is-act"]]));
            const heads = { "0,0": "is-head", "1,0": "is-head" };
            const add = (marks, part, note) => frames.push({ stage: stackHTML(codeHTML(code, marks), part), note });
            add({}, table(heads), "Four lines do the work. <code>X</code> is the area column, <code>y</code> the rent column.");
            add({ 0: "is-act" }, table(heads), "Create the model. It has learned nothing yet.");
            add({ 0: "is-done", 1: "is-act" }, table({ ...heads, ...col(1) }), "<code>fit</code> reads the rows: the first is 30 m2 for 700 EUR.");
            add({ 0: "is-done", 1: "is-act" }, table({ ...heads, ...col(8) }), "It uses every row at once, up to 120 m2 for 1450 EUR. There are no rounds to repeat.");
            add({ 0: "is-done", 1: "is-done", 2: "is-act" }, rowHTML("learned", [{ t: "coef_ = [9.21]", c: "is-act" }, { t: "intercept_ = 419.0", c: "is-act" }]), "The two learned values: <code>9.21</code> EUR per m2 and a start of <code>419.0</code> EUR.");
            add({ 2: "is-done", 3: "is-act" }, rowHTML("new flat", [{ t: "area 70", c: "is-act" }, "419.0 + 9.21 × 70"]), "<code>predict</code> puts the new area into the same sum.");
            add({ 3: "is-done" }, rowHTML("prediction", [{ t: "1064 EUR", c: "is-done" }]), "The model answers <code>1064</code> EUR.");
            frames.push({ stage: stackHTML(codeHTML(code, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }), lineChart({ w, b, done: true, hi: { 4: "n-done" } })), note: "<b>Conclusion.</b> The library gives the same line as the hand sums, and the same code works with many columns." });
            return frames;
        }
        const head = ["area", "rent", "dx", "dy", "dx·dy", "dx·dx"];
        const rows = PTS.map(([a, r]) => [a, r, a - MX, r - MY, (a - MX) * (r - MY), (a - MX) ** 2]);
        const show = (n, act) => {
            const body = rows.map((row, i) => row.map((v, c) => (c < 2 ? String(v) : i < n ? String(Math.round(v * 100) / 100) : "")));
            const marks = {};
            head.forEach((_, c) => { marks[`0,${c}`] = "is-head"; });
            if (act !== undefined) head.forEach((_, c) => { marks[`${act + 1},${c}`] = "is-act"; });
            return dataGridHTML([head].concat(body), marks);
        };
        const sum = (n, c) => rows.slice(0, n).reduce((s, r) => s + r[c], 0);
        const totals = (n, c = "is-cmp") => rowHTML("running sums", [{ t: `dx·dy ${fmt(sum(n, 4) * 10 / 10)}`, c }, { t: `dx·dx ${fmt(sum(n, 5))}`, c }]);
        frames.push({ stage: stackHTML(show(0), rowHTML("averages", [{ t: "area 70.25", c: "is-act" }, { t: "rent 1066.25", c: "is-act" }])), note: "First the averages. <code>dx</code> is area minus 70.25, <code>dy</code> is rent minus 1066.25." });
        [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => frames.push({
            stage: stackHTML(show(i + 1, i), totals(i + 1)),
            note: `Flat ${i + 1}: <code>dx = ${rows[i][2]}</code>, <code>dy = ${rows[i][3]}</code>. ${rows[i][4] > 0 ? "Same side of both averages, so it pushes the slope up." : "Opposite sides, so it pushes the slope down."}`,
        }));
        frames.push({ stage: stackHTML(show(8), rowHTML("slope", [{ t: "58167.5 / 6313.5 = 9.21", c: "is-act" }])), note: "Slope <code>w</code> is the first sum divided by the second: <code>9.21</code> EUR per m2." });
        frames.push({ stage: stackHTML(show(8), rowHTML("intercept", [{ t: "1066.25 − 9.21 × 70.25 = 419.0", c: "is-act" }])), note: "The line goes through the average point, which gives the intercept <code>419.0</code>." });
        frames.push({ stage: stackHTML(show(8), rowHTML("70 m2 flat", [{ t: "419.0 + 9.21 × 70 = 1064 EUR", c: "is-done" }])), note: "<b>Conclusion.</b> Two sums give the whole model. This short formula only works for one feature; use the library for more." });
        return frames;
    },
};

VIZ["ml04-q3-typo"] = {
    title: "One rent typed as 4500 instead of 1450",
    legend: [["lg-cmp", "flat"], ["lg-out", "wrong row"], ["lg-act", "fitted line"], ["lg-done", "repaired"]],
    options: [{ value: "trust", label: "Fit and trust" }, { value: "check", label: "Check residuals" }],
    build(opt = "trust") {
        const BAD = PTS.map((p, i) => (i === 7 ? [120, 4500] : p));
        const [gw, gb] = fit(PTS), [bw, bb] = fit(BAD);
        const view = (o) => lineChart({ pts: BAD, yr: [-500, 5000], yt: [0, 1000, 2000, 3000, 4000, 5000], ...o });
        const row = (label, t, c = "is-act") => rowHTML(label, [{ t, c }]);
        const frames = [];
        const add = (chart, part, note) => frames.push({ stage: stackHTML(chart, part), note });
        add(view({}), row("data", "120 m2 flat: 4500", "is-out"), "One rent has an extra-large value: <code>4500</code>. The other seven flats are correct.");
        add(view({ w: gw, b: gb, sticks: false }), row("line without the typo", "w 9.21, b 419", "is-cmp"), "With the right value, the line would be <code>419.0 + 9.21 × area</code>.");
        add(view({ w: gw, b: gb, hi: { 7: "n-out" } }), row("its residual", "4500 − 1525 = 2975", "is-out"), "Against that line the typo misses by <code>2975</code> EUR. Squared, it dwarfs all the other misses.");
        add(view({ w: (gw + bw) / 2, b: (gb + bb) / 2, hi: { 7: "n-out" } }), row("line while being pulled", "tilting up"), "To shrink that one huge square, the line tilts towards the bad point, even though the other flats get worse.");
        add(view({ w: bw, b: bb, hi: { 7: "n-out" } }), row("fitted", "w 33.2, b −888"), "The fit lands on slope <code>33.2</code> and intercept <code>−888</code>. No error, no warning.");
        if (opt === "trust") {
            add(view({ w: bw, b: bb, sticks: false, hi: { 0: "n-act", 7: "n-out" } }), row("30 m2 flat", "predicted 109, real 700", "is-out"), "The smallest flat is now priced at <code>109</code> EUR instead of about 700.");
            add(view({ w: bw, b: bb, sticks: false, hi: { 5: "n-act", 7: "n-out" } }), row("85 m2 flat", "predicted 1938, real 1100", "is-out"), "An 85 m2 flat is priced at <code>1938</code> EUR. The damage reaches every prediction.");
            add(view({ w: bw, b: bb, hi: { 7: "n-out" } }), row("result", "wrong rents for all flats", "is-out"), "<b>Conclusion.</b> A fit always returns an answer. Without checking the data and the residuals, one typo becomes the price of every flat.");
            return frames;
        }
        add(view({ w: bw, b: bb, hi: { 7: "n-act" } }), row("largest |residual|", "row 7: 1398", "is-act"), "Print the residuals. Row 7 has the largest, <code>1398</code>, although the line has already moved towards it.");
        add(view({ w: bw, b: bb, hi: { 7: "n-out" } }), row("check the source", "contract says 1450"), "Look the flat up. The contract says <code>1450</code>, so this is a typing error.");
        add(lineChart({ yr: [-500, 5000], yt: [0, 1000, 2000, 3000, 4000, 5000], done: true, w: gw, b: gb, hi: { 7: "n-done" } }), row("refit", "w 9.21, b 419.0", "is-done"), "<b>Conclusion.</b> Correct the value and refit: the line is back. Remove or change a row only when you know why it is wrong.");
        return frames;
    },
};
    }

    /* ---- 5. Loss Functions & Gradient Descent */
    {
const X5 = [30, 45, 50, 62, 70, 85, 100, 120];
const Y5 = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const mean5 = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const MX5 = mean5(X5);
const SD5 = Math.sqrt(mean5(X5.map((v) => (v - MX5) ** 2)));
const Z5 = X5.map((v) => (v - MX5) / SD5);
const num5 = (v, d = 0) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
/* all states of batch gradient descent: history[k] is the state after k steps */
const gd5 = (xs, lr, steps) => {
    let b = 0, w = 0;
    const history = [];
    for (let k = 0; k <= steps; k++) {
        const error = xs.map((v, i) => b + w * v - Y5[i]);
        const gb = 2 * mean5(error), gw = 2 * mean5(error.map((e, i) => e * xs[i]));
        history.push({ b, w, gb, gw, mse: mean5(error.map((e) => e * e)) });
        b -= lr * gb;
        w -= lr * gw;
    }
    return history;
};
/* line through the flats; b and w are in raw units (EUR, EUR per m2) */
const flats5 = (b, w, state, label) => chartHTML({
    w: 560, h: 290, x: [20, 130], y: [-100, 1800], xlabel: "area in m2", ylabel: "rent in EUR",
    xticks: [30, 60, 90, 120], yticks: [0, 500, 1000, 1500],
    lines: [
        ...X5.map((x, i) => ({ x1: x, y1: Y5[i], x2: x, y2: b + w * x, s: "e-idle", dash: true })),
        { x1: 20, y1: b + w * 20, x2: 130, y2: b + w * 130, s: state },
    ],
    points: X5.map((x, i) => ({ x, y: Y5[i], s: "n-cmp" })),
    caps: [{ x: 22, y: 1700, text: label }],
});

VIZ["ml05-descent"] = {
    title: "Gradient descent moving the rent line over eight flats (lr = 0.1)",
    legend: [["lg-cmp", "flat"], ["lg-act", "current line"], ["lg-done", "settled line"]],
    build() {
        const h = gd5(Z5, 0.1, 40);
        const steps = [0, 1, 2, 3, 5, 8, 12, 20, 30];
        const view = (k, state) => {
            const s = h[k];
            return stackHTML(
                flats5(s.b - (s.w * MX5) / SD5, s.w / SD5, state, `after ${k} steps`),
                rowHTML("state", [`b = ${num5(s.b, 1)}`, `w = ${num5(s.w, 1)}`, { t: `MSE = ${num5(s.mse)}`, c: state === "e-done" ? "is-done" : "is-act" }]),
                rowHTML("slope", [`for b: ${num5(s.gb, 1)}`, `for w: ${num5(s.gw, 1)}`]),
            );
        };
        const frames = steps.map((k, i) => ({
            stage: view(k, "e-act"),
            note: i === 0
                ? "Start at <code>b = 0</code>, <code>w = 0</code>: the line lies on the floor. Both slopes are negative, so both numbers must grow."
                : `After <code>${k}</code> step${k > 1 ? "s" : ""} the loss is <code>${num5(h[k].mse)}</code>. The slopes have shrunk, so the next step is shorter.`,
        }));
        frames.push({
            stage: view(40, "e-done"),
            note: `<b>Conclusion.</b> The loss settles at <code>${num5(h[40].mse)}</code>, the least-squares line. Big steps first and tiny steps later: cheap to compute, but it takes many of them.`,
        });
        return frames;
    },
};

VIZ["ml05-q1-one-step"] = {
    title: "One step of gradient descent by hand on the eight flats",
    legend: [["lg-act", "new column"], ["lg-done", "result"], ["lg-cmp", "used"]],
    build() {
        const s1 = gd5(Z5, 0.1, 1)[1];
        const g = gd5(Z5, 0.1, 0)[0];
        const pred1 = Z5.map((z) => s1.b + s1.w * z);
        const table = (cols, act) => {
            const all = [
                ["z", Z5.map((z) => z.toFixed(2))],
                ["rent", Y5.map(String)],
                ["pred", Y5.map(() => "0")],
                ["error", Y5.map((y) => String(-y))],
                ["error × z", Y5.map((y, i) => (-y * Z5[i]).toFixed(1))],
                ["new pred", pred1.map((p) => p.toFixed(1))],
            ].filter(([name]) => cols.includes(name));
            const rows = [all.map((c) => c[0]), ...X5.map((_, i) => all.map((c) => c[1][i]))];
            const marks = {};
            rows.forEach((r, i) => r.forEach((_, c) => {
                marks[`${i},${c}`] = i === 0 ? "is-head" : all[c][0] === act ? "is-act" : "";
            }));
            return dataGridHTML(rows, marks);
        };
        const state = (items) => rowHTML("now", items);
        const zero = ["b = 0", "w = 0", "lr = 0.1"];
        const after = [{ t: `b = ${s1.b.toFixed(2)}`, c: "is-done" }, { t: `w = ${s1.w.toFixed(2)}`, c: "is-done" }, "lr = 0.1"];
        const base = ["z", "rent"];
        const upto = [...base, "pred", "error", "error × z"];
        return [
            { stage: stackHTML(table(base, ""), state(zero)), note: "Eight flats. <code>z</code> is the standardised area and the model starts with <code>b = 0</code>, <code>w = 0</code>." },
            { stage: stackHTML(table([...base, "pred"], "pred"), state(zero)), note: "Predict with <code>b + w × z</code>. Every prediction is <code>0</code>." },
            { stage: stackHTML(table([...base, "pred", "error"], "error"), state(zero)), note: "The error is prediction minus rent. All are negative: the line is far too low." },
            { stage: stackHTML(table([...base, "pred", "error"], "error"), state(zero), rowHTML("slope", [{ t: `for b: ${g.gb.toFixed(1)}`, c: "is-act" }])), note: `Slope for <code>b</code> = 2 × mean(error) = <code>${g.gb.toFixed(1)}</code>.` },
            { stage: stackHTML(table(upto, "error × z"), state(zero), rowHTML("slope", [`for b: ${g.gb.toFixed(1)}`])), note: "For <code>w</code>, each error is first multiplied by the flat's <code>z</code>. Small and big flats pull in different directions." },
            { stage: stackHTML(table(upto, ""), state(zero), rowHTML("slope", [`for b: ${g.gb.toFixed(1)}`, { t: `for w: ${g.gw.toFixed(1)}`, c: "is-act" }])), note: `Slope for <code>w</code> = 2 × mean(error × z) = <code>${g.gw.toFixed(1)}</code>.` },
            { stage: stackHTML(table(upto, ""), state(after), rowHTML("step", [`b: 0 - 0.1 × (${g.gb.toFixed(1)})`, `w: 0 - 0.1 × (${g.gw.toFixed(1)})`])), note: `Update against the slope: <code>b = ${s1.b.toFixed(2)}</code>, <code>w = ${s1.w.toFixed(2)}</code>.` },
            { stage: stackHTML(table([...upto, "new pred"], "new pred"), state(after)), note: "Predict again. The predictions have moved a fifth of the way towards the rents." },
            { stage: stackHTML(table([...upto, "new pred"], ""), state(after), rowHTML("MSE", [num5(g.mse), "→", { t: num5(s1.mse), c: "is-done" }])), note: `The loss fell from <code>${num5(g.mse)}</code> to <code>${num5(s1.mse)}</code> in one step.` },
            { stage: stackHTML(table([...base, "new pred"], ""), state(after), rowHTML("goal", [{ t: "b = 1066.25", c: "is-cmp" }, { t: "w = 258.82", c: "is-cmp" }])), note: "<b>Conclusion.</b> One step is four small calculations. Repeating it 100 times reaches the exact least-squares numbers, which a formula would give at once." },
        ];
    },
};

VIZ["ml05-q2-explode"] = {
    title: "Why the loss exploded, and two fixes",
    legend: [["lg-act", "current line"], ["lg-out", "diverging"], ["lg-done", "fitted"]],
    options: [
        { value: "explode", label: "Raw area, lr = 0.001" },
        { value: "crawl", label: "Raw area, lr = 0.0001" },
        { value: "scaled", label: "Scaled area, lr = 0.1" },
    ],
    build(opt = "explode") {
        const scaled = opt === "scaled";
        const lr = opt === "explode" ? 0.001 : opt === "crawl" ? 0.0001 : 0.1;
        const steps = opt === "explode" ? [0, 1, 2, 3, 4, 5] : opt === "crawl" ? [0, 1, 2, 10, 100, 1000, 10000, 100000] : [0, 1, 2, 5, 10, 20, 50];
        const h = gd5(scaled ? Z5 : X5, lr, steps[steps.length - 1]);
        const show = (v) => (Math.abs(v) >= 1e7 ? v.toExponential(1) : num5(v, Math.abs(v) < 100 ? 2 : 0));
        const frames = steps.map((k, i) => {
            const s = h[k];
            const b = scaled ? s.b - (s.w * MX5) / SD5 : s.b;
            const w = scaled ? s.w / SD5 : s.w;
            const cls = "e-act";
            const rows = [["steps", "b", "w", "MSE"], ...steps.slice(0, i + 1).map((j) => [String(j), show(h[j].b), show(h[j].w), show(h[j].mse)])];
            const marks = {};
            rows.forEach((r, ri) => r.forEach((_, c) => {
                marks[`${ri},${c}`] = ri === 0 ? "is-head" : ri === rows.length - 1 ? (opt === "explode" && k > 0 ? "is-cmp" : "is-act") : "";
            }));
            const off = opt === "explode" && k >= 2;
            let note;
            if (i === 0) note = `Start at zero with <code>lr = ${lr}</code> on the ${scaled ? "standardised" : "raw"} area.`;
            else if (opt === "explode") note = `Step <code>${k}</code>: the step jumps over the bottom and lands further away. Loss <code>${show(s.mse)}</code>${off ? ", and the line has left the chart" : ""}.`;
            else if (opt === "crawl") note = `After <code>${k}</code> steps: <code>w</code> is <code>${show(s.w)}</code> but <code>b</code> is only <code>${show(s.b)}</code>. The goal is <code>b = 419</code>.`;
            else note = `After <code>${k}</code> steps the loss is <code>${show(s.mse)}</code>. Both numbers approach their goals together.`;
            return { stage: stackHTML(flats5(b, w, cls, off ? "line is off the chart" : `after ${k} steps`), dataGridHTML(rows, marks)), note };
        });
        const last = h[steps[steps.length - 1]];
        const bFinal = scaled ? last.b - (last.w * MX5) / SD5 : last.b;
        const wFinal = scaled ? last.w / SD5 : last.w;
        const verdict = {
            explode: "<b>Conclusion.</b> A loss that grows at every step means the step is too long. Lower the learning rate or, better, scale the input.",
            crawl: `<b>Conclusion.</b> Stable, but after 100,000 epochs <code>b</code> is <code>${num5(last.b)}</code>, not 419. The steep direction sets the limit and the flat one crawls.`,
            scaled: `<b>Conclusion.</b> After 50 steps the loss is <code>${num5(last.mse)}</code>, the best possible. The price is storing the mean and standard deviation.`,
        }[opt];
        frames.push({
            stage: stackHTML(
                flats5(bFinal, wFinal, opt === "scaled" ? "e-done" : "e-act", opt === "explode" ? "line is off the chart" : "final line"),
                rowHTML("result", [{ t: opt === "explode" ? "diverged" : opt === "crawl" ? "stable but slow" : "fitted", c: opt === "explode" ? "is-out" : opt === "crawl" ? "is-cmp" : "is-done" }]),
            ),
            note: verdict,
        });
        return frames;
    },
};
    }

    /* ---- 6. Logistic Regression & Classification */
    {
const sig = (z) => 1 / (1 + Math.exp(-z));
const fx = (v, d = 3) => (Object.is(+v.toFixed(d), -0) ? 0 : v).toFixed(d);
const sgn = (v, d = 3) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(d);

VIZ["ml06-training"] = {
    title: "Gradient descent bends the S-curve to fit ten flats",
    legend: [["lg-done", "rented fast"], ["lg-out", "not rented fast"], ["lg-act", "current curve"]],
    build() {
        const F = [[0.7, 1], [1.0, 1], [1.8, 1], [2.3, 0], [2.8, 1], [4.5, 0], [5.3, 1], [7.2, 0], [9.0, 0], [11.2, 0]];
        const loss = (b, w) => F.reduce((a, [x, y]) => a - Math.log(y ? sig(b + w * x) : 1 - sig(b + w * x)), 0) / F.length;
        const chart = (b, w, half) => chartHTML({
            w: 560, h: 300, x: [0, 12], y: [-0.08, 1.08], xlabel: "distance to the centre in km", ylabel: "probability of renting fast",
            xticks: [0, 3, 6, 9, 12], yticks: [0, 0.5, 1],
            hlines: [{ y: 0.5 }],
            vlines: half ? [{ x: -b / w, s: "e-done" }] : [],
            caps: half ? [{ x: -b / w + 0.2, y: 0.75, text: `50% at ${(-b / w).toFixed(1)} km` }] : [],
            curves: [{ f: (x) => sig(b + w * x), s: "e-act" }],
            points: F.map(([x, y]) => ({ x, y, s: y ? "n-done" : "n-out" })),
        });
        const show = [0, 1, 3, 10, 30, 100, 300, 1000];
        const text = {
            0: "Ten flats: green were rented fast, red were not. Both weights start at 0, so every flat gets <code>p = 0.5</code>.",
            1: "One step: the weight turns negative. Far flats now get a lower probability than near ones.",
            3: "The intercept starts to move too.",
            10: "The curve leans further: near flats rise above 0.5, far ones drop.",
            30: "The S shape appears. The loss keeps falling.",
            100: "Far flats are now clearly <b>no</b>.",
            300: "The curve is steeper. Changes per step get smaller.",
            1000: "The loss has almost stopped moving: the solver has converged.",
        };
        const frames = [];
        let b = 0, w = 0;
        for (let k = 0; k <= 1000; k++) {
            if (show.includes(k)) {
                frames.push({
                    stage: stackHTML(chart(b, w, false), rowHTML("state", [`step ${k}`, `b = ${fx(b, 2)}`, `w = ${fx(w, 2)}`, { t: `log loss ${loss(b, w).toFixed(3)}`, c: "is-act" }])),
                    note: text[k],
                });
            }
            let gb = 0, gw = 0;
            for (const [x, y] of F) {
                const e = sig(b + w * x) - y;
                gb += e / F.length;
                gw += (e * x) / F.length;
            }
            if (k < 1000) {
                b -= 0.1 * gb;
                w -= 0.1 * gw;
            }
        }
        frames.push({
            stage: stackHTML(chart(b, w, true), rowHTML("result", [`b = ${fx(b, 2)}`, `w = ${fx(w, 2)}`, { t: `log loss ${loss(b, w).toFixed(3)}`, c: "is-done" }])),
            note: `<b>Conclusion.</b> The loss fell from 0.693 to ${loss(b, w).toFixed(3)}. The 50% point is the decision boundary. Two flats stay on the wrong side: one S-curve on one feature cannot separate mixed data.`,
        });
        return frames;
    },
};

VIZ["ml06-q1-by-hand"] = {
    title: "Three flats: score, probability, decision",
    legend: [["lg-act", "current step"], ["lg-done", "finished"]],
    options: [{ value: "hand", label: "By hand" }, { value: "lib", label: "With the library" }],
    build(opt = "hand") {
        const km = [1.0, 4.0, 9.0], b = 0.652, w = -0.218;
        const z = km.map((d) => b + w * d), p = z.map(sig);
        const grid = (cols, act) => {
            const rows = [["distance", "score z", "p", "answer"]].concat(km.map((d, i) => [
                `${d.toFixed(1)} km`, i < act || (i === act && cols >= 1) ? sgn(z[i]) : "?",
                i < act || (i === act && cols >= 2) ? p[i].toFixed(3) : "?",
                i < act || (i === act && cols >= 3) ? (p[i] > 0.5 ? "yes (1)" : "no (0)") : "?",
            ]));
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
            for (let i = 0; i < 3; i++) {
                for (let c = 1; c <= 3; c++) if (i < act) marks[`${i + 1},${c}`] = "is-done";
                if (i === act && cols) marks[`${i + 1},${cols}`] = "is-act";
            }
            return dataGridHTML(rows, marks);
        };
        const frames = [];
        if (opt === "hand") {
            const head = rowHTML("model", [`b = ${b}`, `w = ${w}`, "threshold 0.5"]);
            frames.push({ stage: stackHTML(head, grid(0, -1)), note: "Three flats to score. Each goes through score, sigmoid, threshold." });
            km.forEach((d, i) => {
                frames.push({ stage: stackHTML(head, grid(1, i)), note: `Score: <code>0.652 − 0.218 × ${d.toFixed(1)} = ${sgn(z[i])}</code>.` });
                frames.push({ stage: stackHTML(head, grid(2, i)), note: `Sigmoid: <code>1 / (1 + e^(−z)) = ${p[i].toFixed(3)}</code>.` });
                frames.push({ stage: stackHTML(head, grid(3, i)), note: `<code>${p[i].toFixed(3)}</code> is ${p[i] > 0.5 ? "above" : "below"} 0.5, so the answer is <b>${p[i] > 0.5 ? "yes" : "no"}</b>.` });
            });
            frames.push({ stage: stackHTML(head, grid(0, 3)), note: "<b>Conclusion.</b> A positive score means more than 50%. Distance alone pushes the probability down as the flat gets further out." });
        } else {
            const code = ["model = LogisticRegression().fit(X_train, y_train)", "model.intercept_, model.coef_", "p = model.predict_proba(new)[:, 1]", "model.predict(new)"];
            const pic = (line, cols) => {
                const rows = [["distance", "score z", "p", "answer"]].concat(km.map((d, i) => [
                    `${d.toFixed(1)} km`, cols >= 1 ? sgn(z[i]) : "?", cols >= 2 ? p[i].toFixed(3) : "?", cols >= 3 ? (p[i] > 0.5 ? "yes (1)" : "no (0)") : "?"]));
                const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
                for (let i = 1; i <= 3; i++) if (cols) marks[`${i},${cols}`] = "is-act";
                return stackHTML(codeHTML(code, line < 0 ? {} : { [line]: "is-act" }), dataGridHTML(rows, marks));
            };
            frames.push({ stage: pic(-1, 0), note: "The same three flats, now with scikit-learn." });
            frames.push({ stage: pic(0, 0), note: "<code>fit</code> learns the intercept and weight from 150 training flats." });
            frames.push({ stage: pic(1, 0), note: "They are <code>0.652</code> and <code>−0.218</code>, the numbers used by hand." });
            frames.push({ stage: pic(1, 1), note: "Inside, each flat first gets its score <code>z</code> (also shown by <code>decision_function</code>)." });
            frames.push({ stage: pic(2, 2), note: "<code>predict_proba</code> applies the sigmoid. Column 1 is class <code>1</code>." });
            frames.push({ stage: pic(3, 3), note: "<code>predict</code> says 1 only where the probability is above 0.5." });
            frames.push({ stage: stackHTML(rowHTML("test accuracy", [{ t: "model 0.66", c: "is-done" }, { t: "always no 0.64", c: "is-cmp" }])), note: "<b>Conclusion.</b> The library matches the hand work. But one feature barely beats always answering no." });
        }
        return frames;
    },
};

VIZ["ml06-q2-threshold"] = {
    title: "Cost of each threshold on 45 validation flats, then the test set",
    legend: [["lg-cmp", "rented fast"], ["lg-act", "alert zone"], ["lg-done", "correct or chosen"], ["lg-out", "mistake"]],
    options: [{ value: "default", label: "Default 0.5" }, { value: "tuned", label: "Chosen on validation" }],
    build(opt = "default") {
        /* [probability, rented fast] of the 50 test flats */
        const T = [[0.403, 0], [0.428, 1], [0.368, 1], [0.306, 1], [0.322, 0], [0.104, 0], [0.215, 0], [0.077, 0], [0.249, 0], [0.409, 1], [0.533, 1], [0.735, 1], [0.559, 1], [0.608, 1], [0.489, 1], [0.115, 0], [0.136, 0], [0.245, 0], [0.126, 0], [0.218, 0], [0.48, 0], [0.137, 0], [0.149, 0], [0.511, 0], [0.142, 0], [0.165, 0], [0.456, 1], [0.17, 0], [0.34, 1], [0.336, 0], [0.155, 0], [0.312, 1], [0.199, 1], [0.447, 0], [0.397, 0], [0.68, 1], [0.382, 0], [0.147, 0], [0.592, 1], [0.302, 0], [0.241, 0], [0.488, 0], [0.232, 0], [0.142, 0], [0.11, 0], [0.577, 1], [0.601, 1], [0.188, 0], [0.349, 0], [0.714, 1]];
        const count = (t) => {
            const fa = T.filter(([p, y]) => p > t && !y).length, miss = T.filter(([p, y]) => p <= t && y).length;
            return { fa, miss, cost: fa + 3 * miss };
        };
        const chart = (t, lit) => chartHTML({
            w: 560, h: 210, x: [0, 0.8], y: [0, 1], xlabel: "probability (upper dots: rented fast, lower dots: not)", xticks: [0, 0.2, 0.4, 0.6, 0.8],
            areas: [{ x1: t, y1: 0, x2: 0.8, y2: 1, s: "is-act" }],
            vlines: [{ x: t, label: `alert if above ${t}`, s: "e-act" }],
            points: T.map(([p, y], i) => ({ x: p, y: (y ? 0.6 : 0.2) + (i % 4) * 0.07, r: 4, s: lit ? (p > t ? (y ? "n-done" : "n-out") : y ? "n-out" : "n-idle") : y ? "n-cmp" : "n-idle" })),
        });
        const res = (t, c) => {
            const r = count(t);
            return rowHTML("test", [`false alarms ${r.fa}`, `missed ${r.miss}`, { t: `cost ${r.cost}`, c }]);
        };
        const frames = [];
        if (opt === "default") {
            frames.push({ stage: stackHTML(chart(0.5, false), rowHTML("rule", ["cost = false alarms + 3 × missed"])), note: "Each dot is a test flat. Blue dots were rented fast. The model has given each one a probability." });
            frames.push({ stage: stackHTML(chart(0.5, false), rowHTML("rule", ["predict() cuts at 0.5"])), note: "<code>predict</code> alerts only for flats right of 0.5." });
            frames.push({ stage: stackHTML(chart(0.5, true), rowHTML("colour", [{ t: "found", c: "is-done" }, { t: "mistake", c: "is-out" }])), note: "Green: a fast flat with an alert. Red: a mistake of either kind." });
            frames.push({ stage: stackHTML(chart(0.5, true), rowHTML("test", ["false alarms 1", "missed 9"])), note: "Only <code>1</code> false alarm, but <code>9</code> of the 18 fast flats get no alert." });
            frames.push({ stage: stackHTML(chart(0.5, true), res(0.5, "is-out")), note: "Cost: <code>1 + 3 × 9 = 28</code>." });
            frames.push({ stage: stackHTML(chart(0.5, true), res(0.5, "is-out"), rowHTML("why", ["0.5 treats both mistakes alike"])), note: "<b>Conclusion.</b> The default is a choice, not a law. When a miss costs more than a false alarm, look below 0.5." });
        } else {
            const ts = [0.1, 0.2, 0.3, 0.4, 0.5], vals = [25, 21, 27, 21, 28];
            const table = (n, best) => dataGridHTML([["threshold", ...ts.map(String)], ["validation cost", ...vals.map((v, i) => (i < n ? String(v) : "?"))]],
                Object.assign({ "0,0": "is-head", "1,0": "is-head" }, n && !best ? { [`1,${n}`]: "is-act" } : {}, best ? { "0,2": "is-done", "1,2": "is-done" } : {}));
            frames.push({ stage: table(0), note: "First, only the validation flats are used. The test set stays closed." });
            ts.forEach((t, i) => frames.push({ stage: table(i + 1), note: `Threshold <code>${t}</code>: validation cost <code>${vals[i]}</code>.` }));
            frames.push({ stage: table(5, true), note: "The lowest cost is 21, at <code>0.2</code> (0.4 ties). Take 0.2 and refit on all 150 training flats." });
            frames.push({ stage: stackHTML(table(5, true), chart(0.2, true), res(0.2, "is-done")), note: "Now open the test set once. Cost <code>20</code>, down from 28 at the default." });
            frames.push({ stage: stackHTML(chart(0.2, true), res(0.2, "is-done")), note: "<b>Conclusion.</b> More false alarms, far fewer misses. With few validation flats the exact value is rough: the direction, below 0.5, is the safer lesson." });
        }
        return frames;
    },
};
    }

    /* ---- 7. k-Nearest Neighbours */
    {
const flats7 = [[30, 2, 700], [45, 5, 780], [50, 1, 950], [62, 6, 900], [70, 3, 1150], [85, 8, 1100], [100, 4, 1500], [120, 10, 1450]];
/* The nine training flats closest to (45 m2, 2 km) after scaling: area, km, rented, scaled distance */
const near7 = [[43, 1.7, 1, 0.11], [42, 2.3, 0, 0.13], [47, 2.4, 0, 0.14], [43, 1.4, 1, 0.2], [47, 2.7, 1, 0.23],
    [46, 1.0, 1, 0.32], [50, 3.1, 0, 0.38], [54, 3.0, 0, 0.41], [31, 2.4, 0, 0.44]];

VIZ["ml07-neighbours"] = {
    title: "Will a 45 m2 flat, 2 km out, be rented? Watch the vote as k grows",
    legend: [["lg-act", "new flat"], ["lg-done", "rented in 7 days"], ["lg-cmp", "not rented"]],
    build() {
        const frame = (k, measured, verdict) => stackHTML(
            chartHTML({
                w: 560, h: 320, x: [28, 58], y: [0.5, 3.5], xlabel: "area in m2", ylabel: "distance to centre, km",
                xticks: [30, 35, 40, 45, 50, 55], yticks: [1, 2, 3],
                lines: near7.slice(0, k).map(([a, d]) => ({ x1: 45, y1: 2, x2: a, y2: d, s: "e-act" })),
                points: near7.map(([a, d, r]) => ({ x: a, y: d, s: measured ? (r ? "n-done" : "n-cmp") : "n-idle" }))
                    .concat([{ x: 45, y: 2, s: "n-act", r: 8 }]),
            }),
            rowHTML("votes", k ? near7.slice(0, k).map(([, , r]) => ({ t: r ? "yes" : "no", c: r ? "is-done" : "is-cmp" })) : ["none yet"]),
            rowHTML("answer", [{ t: verdict, c: "is-act" }]),
        );
        const frames = [];
        const add = (k, measured, verdict, note) => frames.push({ stage: frame(k, measured, verdict), note });
        add(0, false, "not known", "A new flat: <code>45 m2</code>, <code>2 km</code> out. The dots are the nine closest of 150 training flats.");
        add(0, true, "not known", "Each stored flat has a label: rented within 7 days, or not. Distances are measured on <b>scaled</b> features.");
        add(1, true, "k=1: rented (1 of 1)", "Nearest flat: <code>43 m2, 1.7 km</code>, scaled distance <code>0.11</code>. With <code>k=1</code> it decides alone: rented.");
        add(2, true, "k=2: a tie, 1 of 2", "The second is <code>42 m2, 2.3 km</code> at <code>0.13</code>. It was not rented. Two voters can tie.");
        add(3, true, "k=3: not rented (1 of 3 yes)", "The third, at <code>0.14</code>, was not rented. With <code>k=3</code> the answer flips to <b>not rented</b>.");
        add(4, true, "k=4: a tie, 2 of 4", "The fourth, at <code>0.20</code>, was rented. An even <code>k</code> ties again.");
        add(5, true, "k=5: rented (3 of 5 yes)", "The fifth, at <code>0.23</code>, was rented. With <code>k=5</code> the share is <code>0.6</code>: <b>rented</b>.");
        add(7, true, "k=7: rented (4 of 7 yes)", "Two more voters: one yes, one no. With <code>k=7</code> the share is <code>0.57</code>.");
        add(9, true, "k=9: not rented (4 of 9 yes)", "Two farther flats both say no. With <code>k=9</code> the share is <code>0.44</code> and the answer flips again.");
        add(5, true, "a close call: 0.6 at k=5", "<b>Conclusion.</b> <code>k</code> can change the answer. A share near <code>0.5</code> means unsure. Choose <code>k</code> on validation rows, never to get the answer you like.");
        return frames;
    },
};

VIZ["ml07-q1-by-hand"] = {
    title: "kNN by hand: a 66 m2 flat, 7 km out, k = 3",
    legend: [["lg-act", "current row"], ["lg-done", "one of the 3 nearest"]],
    build() {
        const dist = flats7.map(([a, d]) => Math.hypot(a - 66, d - 7));
        const sorted = flats7.map((_, i) => i).sort((a, b) => dist[a] - dist[b]);
        const table = (order, filled, act, chosen) => {
            const rows = [["m2", "km", "rent", "distance"]].concat(order.map((i) => [...flats7[i], filled > i ? dist[i].toFixed(2) : "?"]));
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
            order.forEach((i, r) => {
                const cls = chosen.includes(i) ? "is-done" : i === act ? "is-act" : "";
                if (cls) for (let c = 0; c < 4; c++) marks[`${r + 1},${c}`] = cls;
            });
            return dataGridHTML(rows, marks);
        };
        const ids = flats7.map((_, i) => i);
        const frames = [{ stage: table(ids, 0, -1, []), note: "Eight stored flats. New flat: <code>66 m2</code>, <code>7 km</code>. No model was trained; the rows are all we have." }];
        ids.forEach((i) => {
            const [a, d] = flats7[i];
            frames.push({ stage: table(ids, i + 1, i, []), note: `Flat ${a} m2, ${d} km: <code>√(${Math.abs(a - 66)}² + ${Math.abs(d - 7)}²) = ${dist[i].toFixed(2)}</code>.` });
        });
        frames.push({ stage: table(sorted, 8, -1, []), note: "Sort the rows by distance, shortest first." });
        frames.push({ stage: table(sorted, 8, -1, sorted.slice(0, 3)), note: "Keep the first three: <code>4.12</code>, <code>5.66</code> and <code>17.09</code>. The other five have no say." });
        frames.push({
            stage: stackHTML(table(sorted, 8, -1, sorted.slice(0, 3)), rowHTML("mean rent", [{ t: "(900 + 1150 + 950) / 3 = 1000", c: "is-done" }])),
            note: "<b>Conclusion.</b> kNN predicts <code>1000 EUR</code>. Simple to check, but each new flat costs one pass over all stored rows.",
        });
        return frames;
    },
};

VIZ["ml07-q2-units"] = {
    title: "Which flats are nearest to a 100 m2 flat, 5 km out?",
    legend: [["lg-act", "current step"], ["lg-done", "3 nearest"], ["lg-out", "wrong neighbour"]],
    options: [{ value: "raw", label: "Metres, not scaled" }, { value: "scaled", label: "Scaled first" }],
    build(opt = "raw") {
        const raw = opt === "raw";
        const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
        const sd = (v) => Math.sqrt(mean(v.map((x) => (x - mean(v)) ** 2)));
        const sa = sd(flats7.map((f) => f[0]));
        const sk = sd(flats7.map((f) => f[1]));
        const gap = flats7.map(([a, k]) => (raw ? [Math.abs(a - 100), Math.abs(k - 5) * 1000] : [Math.abs(a - 100) / sa, Math.abs(k - 5) / sk]));
        const dist = gap.map(([a, k]) => Math.hypot(a, k));
        const nearest = flats7.map((_, i) => i).sort((a, b) => dist[a] - dist[b]).slice(0, 3);
        const fmt = (v) => (raw ? String(Math.round(v)) : v.toFixed(2));
        const table = (step, chosen) => {
            const head = ["m2", "km", "rent", "area gap", "km gap", "distance"];
            const rows = [head].concat(flats7.map(([a, k, r], i) => [a, raw ? k * 1000 : k, r,
                step > 0 ? fmt(gap[i][0]) : "?", step > 1 ? fmt(gap[i][1]) : "?", step > 2 ? fmt(dist[i]) : "?"]));
            if (raw) rows[0] = ["m2", "metres", "rent", "area gap", "m gap", "distance"];
            const marks = {};
            head.forEach((_, c) => { marks[`0,${c}`] = "is-head"; });
            if (step >= 1 && step <= 3) flats7.forEach((_, i) => { marks[`${i + 1},${step + 2}`] = "is-act"; });
            chosen.forEach((i) => { for (let c = 0; c < 6; c++) marks[`${i + 1},${c}`] = "is-done"; });
            return dataGridHTML(rows, marks);
        };
        const frames = [];
        const add = (step, chosen, note, extra = "") => frames.push({ stage: stackHTML(table(step, chosen), extra), note });
        add(0, [], raw
            ? "The eight <code>SMALL</code> flats, distance stored in <b>metres</b>. New flat: <code>100 m2</code>, <code>5000 m</code>."
            : `New flat: <code>100 m2</code>, <code>5 km</code>. Scaling divides each gap by the column's spread: <code>${sa.toFixed(1)}</code> m2 and <code>${sk.toFixed(2)}</code> km.`);
        add(1, [], raw ? "Area gaps are small numbers: <code>0</code> to <code>70</code>." : "Area gaps in spread units: <code>0.00</code> to <code>2.49</code>.");
        add(2, [], raw ? "Metre gaps are huge: <code>0</code> to <code>5000</code>." : "Distance gaps in spread units: <code>0.00</code> to <code>1.76</code>. Both columns now have a similar size.");
        add(3, [], raw ? "Squared and added, the metre gap drowns the area gap. The distance is nearly the metre gap alone." : "Square, add, square root. Both gaps count.");
        nearest.forEach((i, n) => add(3, nearest.slice(0, n + 1),
            `Neighbour ${n + 1}: <code>${flats7[i][0]} m2</code>, rent <code>${flats7[i][2]}</code>, distance <code>${fmt(dist[i])}</code>.`));
        const total = nearest.map((i) => flats7[i][2]);
        const avg = Math.round(mean(total));
        const line = rowHTML("mean rent", [{ t: `(${total.join(" + ")}) / 3 = ${avg}`, c: raw ? "is-out" : "is-done" }]);
        add(3, nearest, "Average the three rents.", line);
        add(3, nearest, raw
            ? `<b>Conclusion.</b> A <code>45 m2</code> flat counts as the closest match for a <code>100 m2</code> one, so the answer is <code>${avg} EUR</code>. Units decided the neighbours.`
            : `<b>Conclusion.</b> The neighbours are all large flats: <code>${avg} EUR</code>. Scaling removes the unit, but it also gives every column an equal say.`,
            line + rowHTML("neighbours", nearest.map((i) => ({ t: `${flats7[i][0]} m2`, c: raw && flats7[i][0] < 70 ? "is-out" : "is-done" }))));
        return frames;
    },
};
    }

    /* ---- 8. Decision Trees */
    {
        /* The eight flats of SMALL with the made-up "rented within 7 days" label */
        const AREA = [30, 45, 50, 62, 70, 85, 100, 120];
        const DIST = [2, 5, 1, 6, 3, 8, 4, 10];
        const RENT = [1, 0, 1, 0, 1, 1, 0, 0];
        const gini = (ids) => {
            if (!ids.length) return 0;
            const p = ids.filter((i) => RENT[i]).length / ids.length;
            return 1 - p * p - (1 - p) * (1 - p);
        };
        const all = AREA.map((_, i) => i);
        const splitOf = (values, t) => {
            const left = all.filter((i) => values[i] <= t), right = all.filter((i) => values[i] > t);
            return { left, right, score: (left.length * gini(left) + right.length * gini(right)) / 8 };
        };
        const plane = ({ areas = [], lines = [], caps = [], hi = [], extra = null }) => chartHTML({
            w: 520, h: 290, x: [20, 135], y: [0, 11], xlabel: "area in m2", ylabel: "distance in km", xticks: [30, 60, 90, 120], yticks: [2, 4, 6, 8, 10],
            areas, lines, caps,
            points: all.map((i) => ({ x: AREA[i], y: DIST[i], s: RENT[i] ? "n-done" : "n-out", r: hi.includes(i) ? 9 : 6 })).concat(extra ? [extra] : []),
        });
        const hline = (y, x1 = 20, x2 = 135, s = "e-done") => ({ x1, y1: y, x2, y2: y, s });
        const vline = (x, y1, y2, s = "e-done") => ({ x1: x, y1, x2: x, y2, s });

        VIZ["ml08-grow-tree"] = {
            title: "Growing a tree on eight flats, one cut at a time",
            legend: [["lg-done", "rented fast / leaf"], ["lg-out", "not rented fast"], ["lg-act", "cut being tried"]],
            build() {
                const low = { x1: 20, y1: 0, x2: 135, y2: 3.5, s: "is-done" };
                const mid = { x1: 20, y1: 3.5, x2: 135, y2: 7, s: "is-out" };
                const farL = { x1: 20, y1: 7, x2: 102.5, y2: 11, s: "is-done" };
                const farR = { x1: 102.5, y1: 7, x2: 135, y2: 11, s: "is-out" };
                const s = (v) => v.toFixed(2);
                const tryA = splitOf(AREA, 92.5).score, best = splitOf(DIST, 3.5).score;
                const rest = splitOf(DIST, 3.5).right;
                const f = (stage, note) => ({ stage, note });
                return [
                    f(plane({}), `Eight flats, 4 rented fast and 4 not. Root impurity <code>${s(gini(all))}</code>.`),
                    f(plane({ lines: [vline(92.5, 0, 11, "e-act")] }), `Try <code>area &lt;= 92.5</code>. Weighted Gini <code>${tryA.toFixed(3)}</code>: better than 0.50, but the left side is still mixed.`),
                    f(plane({ lines: [hline(3.5, 20, 135, "e-act")] }), `Try <code>distance &lt;= 3.5</code>. Weighted Gini <code>${s(best)}</code>, the lowest of all candidates.`),
                    f(plane({ areas: [low], lines: [hline(3.5)] }), "Keep that cut. The 3 flats below it are all rented fast: a <b>pure leaf</b>, nothing left to ask."),
                    f(plane({ areas: [low], lines: [hline(3.5)], hi: rest }), `The 5 flats above are still mixed: 1 yes, 4 no, Gini <code>${s(gini(rest))}</code>. Search again, inside this group only.`),
                    f(plane({ areas: [low], lines: [hline(3.5), hline(7, 20, 135, "e-act")], hi: rest }), "Best cut here: <code>distance &lt;= 7</code>."),
                    f(plane({ areas: [low, mid], lines: [hline(3.5), hline(7)] }), "Between 3.5 and 7 km: 3 flats, none rented fast. A second pure leaf."),
                    f(plane({ areas: [low, mid], lines: [hline(3.5), hline(7), vline(102.5, 7, 11, "e-act")] }), "Beyond 7 km two flats disagree. The cut <code>area &lt;= 102.5</code> separates them."),
                    f(plane({ areas: [low, mid, farL, farR], lines: [hline(3.5), hline(7), vline(102.5, 7, 11)] }), "All four rectangles are pure, so training accuracy is <code>100%</code>. Two leaves rest on a single flat each."),
                    f(plane({ areas: [low, mid, farL, farR], lines: [hline(3.5), hline(7), vline(102.5, 7, 11)], extra: { x: 75, y: 9, s: "n-act", r: 8, label: "new: yes" } }), "A new flat (75 m2, 9 km) falls in the top-left box, so the tree says <b>rented fast</b>, on the evidence of one flat."),
                    f(plane({ areas: [low, mid], lines: [hline(3.5), hline(7)], caps: [{ x: 40, y: 9, text: "leaf: 1 yes, 1 no" }] }), "<b>Conclusion.</b> A tree cuts until the boxes are pure. Stopping earlier (depth 2) leaves a mixed box, but avoids rules built on one flat."),
                ];
            },
        };

        VIZ["ml08-q1-first-split"] = {
            title: "Searching for the first split",
            legend: [["lg-act", "threshold now"], ["lg-done", "rented fast / best"], ["lg-out", "not rented fast"]],
            options: [{ value: "hand", label: "Gini by hand" }, { value: "lib", label: "The library's tree" }],
            build(opt = "hand") {
                if (opt === "lib") {
                    const code = ["|--- distance_km <= 3.50", "|   |--- class: 1", "|--- distance_km >  3.50", "|   |--- distance_km <= 7.00", "|   |   |--- class: 0",
                        "|   |--- distance_km >  7.00", "|   |   |--- area_m2 <= 102.50", "|   |   |   |--- class: 1", "|   |   |--- area_m2 >  102.50", "|   |   |   |--- class: 0"];
                    const steps = [
                        [[0], {}, "Line 1 is the root question, the same one we found by hand."],
                        [[1], { areas: [{ x1: 20, y1: 0, x2: 135, y2: 3.5, s: "is-done" }] }, "Yes side: a leaf, class 1. Three flats."],
                        [[2], { hi: [1, 3, 5, 6, 7] }, "No side: five flats still to sort out."],
                        [[3, 4], { areas: [{ x1: 20, y1: 3.5, x2: 135, y2: 7, s: "is-out" }] }, "Up to 7 km: class 0. Three flats."],
                        [[5], { hi: [5, 7] }, "Beyond 7 km: two flats with different answers."],
                        [[6, 7], { areas: [{ x1: 20, y1: 7, x2: 102.5, y2: 11, s: "is-done" }] }, "Up to 102.5 m2: class 1. One flat."],
                        [[8, 9], { areas: [{ x1: 102.5, y1: 7, x2: 135, y2: 11, s: "is-out" }] }, "Above 102.5 m2: class 0. One flat."],
                    ];
                    let areas = [];
                    const frames = steps.map(([lines, view, note]) => {
                        areas = areas.concat(view.areas || []);
                        const marks = {};
                        lines.forEach((l) => { marks[l] = "is-act"; });
                        return { stage: stackHTML(codeHTML(code, marks), plane({ areas, hi: view.hi || [] })), note };
                    });
                    frames.push({ stage: stackHTML(codeHTML(code, { 0: "is-done" }), plane({ areas, lines: [hline(3.5)] })), note: "<b>Conclusion.</b> The library agrees on the root. Its lower rules rest on very few flats, so limit the depth on real data." });
                    return frames;
                }
                const tries = [["distance_km", 1.5], ["distance_km", 2.5], ["distance_km", 3.5], ["distance_km", 4.5], ["distance_km", 7], ["area_m2", 37.5], ["area_m2", 92.5]];
                let bestScore = 1, bestText = "none yet";
                const frames = [{ stage: stackHTML(plane({}), rowHTML("best so far", ["none yet"])), note: "Root: 4 yes, 4 no, Gini <code>0.50</code>. Some of the 14 candidate thresholds follow." }];
                tries.forEach(([name, t]) => {
                    const isD = name === "distance_km";
                    const r = splitOf(isD ? DIST : AREA, t);
                    const better = r.score < bestScore;
                    if (better) { bestScore = r.score; bestText = `${name} <= ${t}: ${r.score.toFixed(3)}`; }
                    const yes = (ids) => `${ids.filter((i) => RENT[i]).length} yes ${ids.filter((i) => !RENT[i]).length} no`;
                    frames.push({
                        stage: stackHTML(plane({ lines: [isD ? hline(t, 20, 135, "e-act") : vline(t, 0, 11, "e-act")] }), rowHTML("best so far", [{ t: bestText, c: better ? "is-done" : "" }])),
                        note: `<code>${name} &lt;= ${t}</code>: left ${yes(r.left)}, right ${yes(r.right)}. Weighted Gini <code>${r.score.toFixed(3)}</code>${better ? ", a new best." : ", not better."}`,
                    });
                });
                frames.push({ stage: stackHTML(plane({ areas: [{ x1: 20, y1: 0, x2: 135, y2: 3.5, s: "is-done" }], lines: [hline(3.5)] }), rowHTML("first split", [{ t: bestText, c: "is-done" }])), note: "<b>Conclusion.</b> <code>distance_km &lt;= 3.5</code> wins with <code>0.200</code>. The tree takes it and repeats the search inside each side." });
                return frames;
            },
        };

        VIZ["ml08-q2-depth"] = {
            title: "Accuracy as the tree gets deeper (750 training flats)",
            legend: [["lg-cmp", "training"], ["lg-act", "not used for fitting"], ["lg-done", "chosen"], ["lg-out", "overfitted"]],
            options: [{ value: "full", label: "Grow with no limit" }, { value: "val", label: "Pick depth on validation" }],
            build(opt = "full") {
                const depth = [1, 2, 3, 4, 5, 6, 8, 10];
                const train = [0.665, 0.674, 0.699, 0.73, 0.754, 0.769, 0.824, 0.872];
                const val = [0.633, 0.67, 0.665, 0.654, 0.617, 0.612, 0.606, 0.585];
                const chart = (n, showVal, mark = -1) => {
                    const pts = [];
                    depth.slice(0, n).forEach((d, i) => {
                        pts.push({ x: d, y: train[i], s: "n-cmp" });
                        if (showVal) pts.push({ x: d, y: val[i], s: i === mark ? "n-done" : "n-act", r: i === mark ? 9 : 6 });
                    });
                    const curves = [{ pts: depth.slice(0, n).map((d, i) => [d, train[i]]), s: "e-idle" }];
                    if (showVal) curves.push({ pts: depth.slice(0, n).map((d, i) => [d, val[i]]), s: "e-act" });
                    return chartHTML({ w: 520, h: 280, x: [0, 20], y: [0.5, 1.05], xlabel: "depth of the tree", ylabel: "accuracy", xticks: [1, 4, 8, 12, 16, 19], yticks: [0.6, 0.7, 0.8, 0.9, 1.0], curves, points: pts });
                };
                if (opt === "val") {
                    const frames = [{ stage: chart(1, true), note: "Fit on 562 flats, score on the other 188. Depth 1: validation <code>0.63</code>." }];
                    for (let i = 1; i < depth.length; i++) {
                        frames.push({ stage: chart(i + 1, true), note: `Depth ${depth[i]}: training <code>${train[i].toFixed(2)}</code>, validation <code>${val[i].toFixed(2)}</code>.` });
                    }
                    frames.push({ stage: chart(8, true, 1), note: "Depth 2 has the highest validation score of depths 1 to 10." });
                    frames.push({ stage: stackHTML(chart(8, true, 1), rowHTML("refit on 750", [{ t: "4 leaves", c: "is-done" }, { t: "test 0.70", c: "is-done" }])), note: "<b>Conclusion.</b> Refit depth 2 on all training flats and test once: <code>0.70</code>. Better than the full tree, and readable." });
                    return frames;
                }
                /* Full tree fitted on all 750 training flats: depth 19, 219 leaves */
                const view = (items, pts) => stackHTML(chartHTML({
                    w: 520, h: 280, x: [0, 20], y: [0.5, 1.05], xlabel: "depth of the tree", ylabel: "accuracy", xticks: [1, 4, 8, 12, 16, 19], yticks: [0.6, 0.7, 0.8, 0.9, 1.0], points: pts,
                    hlines: [{ y: 0.57, label: "always 'no': 0.57" }],
                }), rowHTML("tree", items));
                const d2tr = { x: 2, y: 0.673, s: "n-cmp" };
                const ftr = { x: 19, y: 1.0, s: "n-cmp" };
                const fte = { x: 19, y: 0.668, s: "n-out", r: 8 };
                return [
                    { stage: view(["no limits set"], []), note: "Defaults: <code>max_depth=None</code>, <code>min_samples_leaf=1</code>. The tree splits until leaves are pure." },
                    { stage: view(["depth 2", "4 leaves"], [d2tr]), note: "After two levels: 4 leaves, training accuracy <code>0.67</code>." },
                    { stage: view(["keeps splitting"], [d2tr, { x: 8, y: 0.82, s: "n-cmp" }]), note: "Deeper levels keep raising the training score by cutting out small groups of flats." },
                    { stage: view(["depth 19", "219 leaves"], [d2tr, ftr]), note: "It stops at depth 19 with <code>219</code> leaves for 750 flats." },
                    { stage: view([{ t: "train 1.00", c: "is-cmp" }], [ftr]), note: "Training accuracy <code>1.00</code>. Every training flat is remembered." },
                    { stage: view([{ t: "train 1.00", c: "is-cmp" }, { t: "test 0.67", c: "is-out" }], [ftr, fte]), note: "On 250 new flats: <code>0.67</code>. A third of the answers are wrong." },
                    { stage: view([{ t: "gap 0.33", c: "is-out" }, { t: "baseline 0.57" }], [ftr, fte]), note: "<b>Conclusion.</b> The gap between 1.00 and 0.67 is memorised noise. Limit the depth or the leaf size." },
                ];
            },
        };
    }

    /* ---- 9. Random Forests & the Idea of Ensembles */
    {
const ml09Trees = [1590, 1630, 1430, 1740, 1420, 1560, 1420, 1420];
const ml09Seen = [94, 100, 98, 96, 95, 94, 95, 101];
const ml09Forest = (k, all = false) => {
    const sofar = ml09Trees.slice(0, k);
    const avg = k ? sofar.reduce((s, v) => s + v, 0) / k : 0;
    const shown = all ? 1483 : avg;
    return stackHTML(
        chartHTML({
            w: 560, h: 270, x: [0, 9], y: [1300, 1800], xlabel: "tree number", ylabel: "predicted rent in EUR",
            xticks: [1, 2, 3, 4, 5, 6, 7, 8], yticks: [1300, 1400, 1500, 1600, 1700, 1800],
            hlines: [{ y: 1470, s: "e-done" }].concat(shown ? [{ y: shown, s: "e-act" }] : []),
            caps: [{ x: 8.9, y: 1340, text: "green line: real rent 1470", anchor: "end" }],
            points: sofar.map((y, i) => ({ x: i + 1, y, s: !all && i === k - 1 ? "n-act" : "n-cmp" })),
        }),
        rowHTML("so far", [
            all ? { t: "100 trees: 1483", c: "is-done" } : k ? { t: `newest tree: ${ml09Trees[k - 1]}`, c: "is-act" } : "no trees yet",
            all ? { t: "miss 13", c: "is-done" } : k ? { t: `average: ${Math.round(avg)}`, c: "is-act" } : "average: -",
        ])
    );
};
VIZ["ml09-forest-vote"] = {
    title: "A forest prices one test flat: 119 m2, 2.5 km, real rent 1470 EUR",
    legend: [["lg-act", "newest tree and average"], ["lg-cmp", "earlier trees"], ["lg-done", "real rent"]],
    build() {
        const frames = [{ stage: ml09Forest(0), note: "The flat was not used in training. Each tree was grown on its own bootstrap sample of <code>150</code> training flats." }];
        ml09Trees.forEach((v, i) => {
            const avg = Math.round(ml09Trees.slice(0, i + 1).reduce((s, x) => s + x, 0) / (i + 1));
            const miss = v - 1470;
            frames.push({ stage: ml09Forest(i + 1), note: `Tree ${i + 1} saw <code>${ml09Seen[i]}</code> different flats and says <code>${v}</code> (${miss > 0 ? "+" : "−"}${Math.abs(miss)}). The average (amber line) is now <code>${avg}</code>.` });
        });
        frames.push({ stage: ml09Forest(8, true), note: "All <code>100</code> trees together say <code>1483</code>, only 13 EUR above the real rent." });
        frames.push({ stage: stackHTML(ml09Forest(8, true), rowHTML("why", [{ t: "high and low misses cancel", c: "is-done" }, { t: "shared misses stay", c: "is-out" }])), note: "<b>Conclusion.</b> Single trees miss by up to <code>270</code> EUR here, the average by 13. The price is 100 trees to fit, store and ask." });
        return frames;
    },
};

const ml09Samples = [
    { name: "A", rows: [0, 1, 3, 4, 6, 6, 7, 7], t: 66, left: 793, right: 1410, ans: 1410 },
    { name: "B", rows: [1, 2, 2, 2, 3, 3, 6, 6], t: 81, left: 905, right: 1500, ans: 905 },
    { name: "C", rows: [0, 0, 4, 4, 5, 6, 6, 6], t: 50, left: 700, right: 1317, ans: 1317 },
];
const ml09Area = [30, 45, 50, 62, 70, 85, 100, 120];
const ml09Stump = (i, step, done) => {
    const s = i < 0 ? null : ml09Samples[i];
    const tags = {};
    const marks = {};
    ml09Area.forEach((a, j) => {
        const n = s ? s.rows.filter((r) => r === j).length : 1;
        tags[j] = `×${n}`;
        marks[j] = !s ? "" : n === 0 ? "is-out" : step > 1 && a > s.t ? "is-done" : step > 1 ? "is-cmp" : "is-active";
    });
    return stackHTML(
        rowHTML(s ? `sample ${s.name}` : "all flats", cellsHTML(ml09Area, marks, tags)),
        rowHTML("tree", s && step > 1 ? [{ t: `area ≤ ${s.t}: ${s.left}`, c: "is-cmp" }, { t: `area > ${s.t}: ${s.right}`, c: "is-done" }] : ["not fitted"]),
        rowHTML("70 m2", done.length ? done.map((v, k) => ({ t: `${ml09Samples[k].name}: ${v}`, c: "is-act" })) : ["no answers yet"])
    );
};
VIZ["ml09-q1-stumps"] = {
    title: "Three one-split trees estimate a 70 m2 flat",
    legend: [["lg-act", "drawn into the sample"], ["lg-out", "left out"], ["lg-cmp", "left side"], ["lg-done", "right side"]],
    build() {
        const frames = [{ stage: ml09Stump(-1, 0, []), note: "Eight flats, shown by area in m2. The tag says how often each flat is used." }];
        const done = [];
        ml09Samples.forEach((s, i) => {
            const out = 8 - new Set(s.rows).size;
            frames.push({ stage: ml09Stump(i, 1, done.slice()), note: `Draw sample <code>${s.name}</code>: 8 picks with replacement. <code>${out}</code> flats are left out.` });
            frames.push({ stage: ml09Stump(i, 2, done.slice()), note: `The best split is at <code>${s.t}</code> m2. Each side predicts its mean rent.` });
            done.push(s.ans);
            frames.push({ stage: ml09Stump(i, 2, done.slice()), note: `A flat of 70 m2 falls on the <code>${70 > s.t ? "right" : "left"}</code> side: <code>${s.ans}</code> EUR.` });
        });
        frames.push({ stage: stackHTML(ml09Stump(2, 2, done), rowHTML("average", [{ t: "(1410 + 905 + 1317) / 3 = 1211", c: "is-done" }])), note: "<b>Conclusion.</b> The trees disagree widely (905 to 1410). Their average <code>1211</code> is steadier than any one of them, at the cost of three fits." });
        return frames;
    },
};

/* Training flat 0: in the bag of trees 1-10 (1 = yes) and each tree's answer (1 = rented fast) */
const ml09Bag = [1, 1, 0, 1, 1, 1, 1, 0, 0, 1];
const ml09Vote = [1, 1, 0, 1, 1, 1, 1, 1, 0, 1];
VIZ["ml09-q2-oob"] = {
    title: "Who is allowed to judge training flat 0? (truth: rented fast)",
    legend: [["lg-act", "counted now"], ["lg-done", "counted, says yes"], ["lg-out", "counted, says no"]],
    options: [{ value: "train", label: "All trees vote" }, { value: "oob", label: "Only unseen trees vote" }],
    build(opt = "train") {
        const oob = opt === "oob";
        const picture = (k, total) => {
            const chips = ml09Bag.map((b, i) => {
                const t = `${i + 1} ${b ? "seen" : "unseen"}: ${ml09Vote[i] ? "yes" : "no"}`;
                if (i >= k) return { t, c: "" };
                if (oob && b) return { t, c: "is-ghost" };
                return { t, c: i === k - 1 && !total ? "is-act" : ml09Vote[i] ? "is-done" : "is-out" };
            });
            const used = ml09Bag.map((b, i) => i).filter((i) => i < k && (!oob || !ml09Bag[i]));
            const yes = used.filter((i) => ml09Vote[i]).length;
            return stackHTML(
                rowHTML("trees 1-5", chips.slice(0, 5)),
                rowHTML("trees 6-10", chips.slice(5)),
                rowHTML("tally", [{ t: `${yes} yes of ${used.length} counted`, c: "is-cmp" }]),
                rowHTML("all 100", total ? [{ t: oob ? "8 yes of 33 unseen = 0.24 → no" : "probability 0.75 → yes", c: oob ? "is-out" : "is-done" }] : ["not yet"])
            );
        };
        const frames = [{ stage: picture(0, false), note: oob ? "Out of bag: a tree may judge this flat only if the flat was <code>not</code> in its sample." : "Plain training score: every tree judges the flat, including trees that learned from it." }];
        for (let k = 1; k <= 10; k++) {
            const seen = ml09Bag[k - 1];
            const says = ml09Vote[k - 1] ? "yes" : "no";
            frames.push({ stage: picture(k, false), note: `Tree ${k} ${seen ? "saw" : "never saw"} the flat and says <code>${says}</code>. ${oob && seen ? "Its vote is ignored." : "Its vote counts."}` });
        }
        frames.push({ stage: picture(10, true), note: oob ? "<b>Conclusion.</b> Unseen trees get this flat wrong. That is the honest picture: it uses fewer trees per row, but no memorised answers." : "<b>Conclusion.</b> With trees that memorised it, the forest is right. This score is easy to get and says nothing about new flats." });
        return frames;
    },
};
    }

    /* ---- 10. Overfitting, Underfitting & the Bias–Variance Trade-off */
    {
const ofTrain = [[26, 670], [46, 530], [125, 1640], [48, 950], [41, 770], [101, 1100], [110, 1390], [28, 340], [98, 1230], [28, 550], [136, 1550], [68, 1000], [53, 810], [54, 920]];
const ofTest = [[111, 1270], [89, 1250], [82, 1120], [48, 630], [46, 730], [112, 1260], [50, 810], [79, 1190], [32, 480], [110, 1210]];
const ofMean = (rows) => rows.reduce((s, p) => s + p[1], 0) / rows.length;
const ofSse = (rows) => { const m = ofMean(rows); return rows.reduce((s, p) => s + (p[1] - m) ** 2, 0); };
/* A tiny regression tree on area alone: returns leaves [from, to, value] */
const ofLeaves = (rows, depth, lo, hi) => {
    const xs = [...new Set(rows.map((p) => p[0]))].sort((a, b) => a - b);
    if (!depth || xs.length < 2) return [[lo, hi, ofMean(rows)]];
    let best = null;
    for (let i = 1; i < xs.length; i++) {
        const t = (xs[i - 1] + xs[i]) / 2;
        const l = rows.filter((p) => p[0] <= t), r = rows.filter((p) => p[0] > t);
        const c = ofSse(l) + ofSse(r);
        if (!best || c < best.c) best = { t, l, r, c };
    }
    return [...ofLeaves(best.l, depth - 1, lo, best.t), ...ofLeaves(best.r, depth - 1, best.t, hi)];
};
const ofRmse = (leaves, rows) => Math.round(Math.sqrt(rows.reduce((s, [x, y]) => s + (y - leaves.find(([a, b]) => x > a && x <= b)[2]) ** 2, 0) / rows.length));
const ofChart = (leaves, showTest) => chartHTML({
    w: 540, h: 290, x: [20, 140], y: [300, 1800], xlabel: "area in m2", ylabel: "rent in EUR", xticks: [30, 60, 90, 120], yticks: [500, 1000, 1500],
    lines: leaves.flatMap(([a, b, v], i) => [
        { x1: a, y1: v, x2: b, y2: v, s: "e-act" },
        ...(i ? [{ x1: a, y1: leaves[i - 1][2], x2: a, y2: v, s: "e-act" }] : []),
    ]),
    points: [...ofTrain.map(([x, y]) => ({ x, y, s: "n-cmp", r: 5 })), ...(showTest ? ofTest.map(([x, y]) => ({ x, y, s: "n-done", r: 5 })) : [])],
});

VIZ["ml10-depth-fit"] = {
    title: "A tree learns rent from area: 14 training flats, then 10 new ones",
    legend: [["lg-cmp", "training flat"], ["lg-done", "new flat"], ["lg-act", "tree's prediction"]],
    build() {
        const frames = [];
        const fits = [0, 1, 2, 3, 4, 8].map((d) => {
            const leaves = ofLeaves(ofTrain, d, 20, 140);
            return { d, leaves, train: ofRmse(leaves, ofTrain), test: ofRmse(leaves, ofTest) };
        });
        const tags = (tr, te) => rowHTML("RMSE", [{ t: `train ${tr}`, c: "is-cmp" }, { t: te === null ? "new flats: ?" : `new flats ${te}`, c: te === null ? "" : "is-done" }]);
        fits.forEach((f) => {
            const name = f.d === 0 ? "No question yet" : `Depth ${f.d}`;
            frames.push({ stage: stackHTML(ofChart(f.leaves, false), tags(f.train, null)), note: `<b>${name}.</b> ${f.leaves.length} leaf value${f.leaves.length > 1 ? "s" : ""}. Training error is <code>${f.train}</code> EUR.` });
            const verdict = f.d <= 1 ? "Both errors are high: underfit." : f.test > f.train * 1.6 ? "New flats do clearly worse than training flats: the gap is wide." : "The two errors are still fairly close.";
            frames.push({ stage: stackHTML(ofChart(f.leaves, true), tags(f.train, f.test)), note: `Now add the new flats. Error <code>${f.test}</code> EUR against <code>${f.train}</code> on training. ${verdict}` });
        });
        const best = fits.reduce((a, b) => (b.test < a.test ? b : a));
        const last = fits[fits.length - 1];
        frames.push({ stage: stackHTML(ofChart(best.leaves, true), tags(best.train, best.test)), note: `<b>Conclusion.</b> Training error fell to <code>${last.train}</code>, but new flats were best at depth <code>${best.d}</code> with <code>${best.test}</code> EUR. Extra depth mostly learned luck.` });
        return frames;
    },
};

VIZ["ml10-q1-zero-error"] = {
    title: "Where the flats go when choosing a depth",
    legend: [["lg-act", "in use now"], ["lg-done", "honest score"], ["lg-out", "misleading"]],
    options: [{ value: "bad", label: "Training score" }, { value: "good", label: "Validation set" }],
    build(opt = "bad") {
        const panes = (items) => panesHTML(items.map(([title, text, cls]) => ({ title, items: [{ text, cls }] })));
        const scores = [[1, 225.5], [2, 159.8], [3, 131.6], [4, 127.2], [5, 115.3], [6, 132.5], [8, 131.4]];
        const frames = [];
        if (opt === "bad") {
            const flow = (a, b, c) => stackHTML(panes([["200 flats", a[0], a[1]]]), rowHTML("tree", [{ t: b[0], c: b[1] }]), rowHTML("score", [{ t: c[0], c: c[1] }]));
            frames.push({ stage: flow(["all rows together", ""], ["not fitted", ""], ["?", ""]), note: "Mia has 200 flats and an unlimited tree. No flat is held back." });
            frames.push({ stage: flow(["all used to fit", "is-act"], ["learning", "is-act"], ["?", ""]), note: "The tree keeps splitting as long as it can." });
            frames.push({ stage: flow(["all used to fit", "is-act"], ["a leaf for almost every flat", "is-act"], ["?", ""]), note: "Each leaf ends up holding flats with the same rent. The tree has stored the answers." });
            frames.push({ stage: flow(["asked again", "is-cmp"], ["looks up its leaf", "is-act"], ["?", ""]), note: "Now it predicts the very same flats. Every flat lands in its own old leaf." });
            frames.push({ stage: flow(["asked again", "is-cmp"], ["looks up its leaf", ""], ["RMSE 0.0", "is-out"]), note: "The score is <code>0.0</code> EUR, although rents carry about <code>60</code> EUR of luck." });
            frames.push({ stage: flow(["no unseen rows", "is-out"], ["memory", "is-out"], ["RMSE 0.0", "is-out"]), note: "<b>Conclusion.</b> The number measures memory. It costs nothing to compute and tells nothing about new flats." });
            return frames;
        }
        const state = (a, b, c, k = -1, tail = "") => stackHTML(
            panes([["fit: 112", a[0], a[1]], ["validation: 38", b[0], b[1]], ["test: 50", c[0], c[1]]]),
            rowHTML("depth: RMSE", scores.map(([d, v], i) => ({ t: `${d}: ${i <= k ? v : "?"}`, c: tail && i === 4 ? "is-done" : !tail && i === k ? "is-act" : "" }))),
            rowHTML("result", [{ t: tail || "test still closed", c: tail.startsWith("test") ? "is-done" : "" }]));
        frames.push({ stage: state(["waiting", ""], ["waiting", ""], ["locked", "is-ghost"]), note: "Split first: <code>50</code> test flats are locked away, then 150 become <code>112</code> to fit and <code>38</code> to compare." });
        scores.forEach(([d, v], i) => {
            frames.push({ stage: state(["fit this depth", "is-act"], ["score it", "is-cmp"], ["locked", "is-ghost"], i), note: `Depth <code>${d}</code>: validation RMSE <code>${v}</code> EUR.` });
        });
        frames.push({ stage: state(["refit: 150 rows", "is-act"], ["joins the fit", "is-act"], ["locked", "is-ghost"], 6, "winner: depth 5"), note: "Depth <code>5</code> has the lowest value, <code>115.3</code>. Refit it on all 150 training flats." });
        frames.push({ stage: state(["model ready", "is-done"], ["model ready", "is-done"], ["opened once", "is-done"], 6, "test RMSE 106.9"), note: "<b>Conclusion.</b> The honest score is <code>106.9</code> EUR. It costs some training rows, and 38 flats make a jumpy curve." });
        return frames;
    },
};

VIZ["ml10-q2-by-hand"] = {
    title: "Five predictions for one flat with fair rent 1095 EUR",
    legend: [["lg-act", "current step"], ["lg-done", "finished"]],
    options: [{ value: "d1", label: "Depth 1" }, { value: "full", label: "Unlimited" }],
    build(opt = "d1") {
        const preds = opt === "d1" ? [894, 780, 783, 773, 905] : [970, 990, 1120, 960, 1080];
        const mean = preds.reduce((s, p) => s + p, 0) / preds.length;
        const sq = preds.map((p) => (p - mean) ** 2);
        const variance = sq.reduce((s, v) => s + v, 0) / sq.length;
        const bias2 = (1095 - mean) ** 2;
        const total = bias2 + variance + 3600;
        const view = (n, meanShown, nsq, sums) => stackHTML(
            chartHTML({
                w: 540, h: 190, x: [0.5, 6.3], y: [700, 1200], xlabel: "training set", xticks: [1, 2, 3, 4, 5], yticks: [700, 900, 1100],
                hlines: [{ y: 1095, s: "e-done", label: "fair 1095" }, ...(meanShown ? [{ y: mean, s: "e-act", label: `mean ${Math.round(mean)}` }] : [])],
                points: preds.slice(0, n).map((y, i) => ({ x: i + 1, y, s: "n-cmp" })),
            }),
            rowHTML("(p − mean)²", sq.map((v, i) => ({ t: i < nsq ? String(Math.round(v)) : "·", c: i < nsq ? "is-done" : "" }))),
            rowHTML("parts", sums.length ? sums : [{ t: "not yet" }]));
        const frames = [{ stage: view(0, false, 0, []), note: "The green line is the fair rent, <code>1095</code> EUR. Each training set will give one dot." }];
        frames.push({ stage: view(2, false, 0, []), note: `Sets 1 and 2 predict <code>${preds[0]}</code> and <code>${preds[1]}</code>.` });
        frames.push({ stage: view(5, false, 0, []), note: `All five: <code>${preds.join(", ")}</code>.` });
        frames.push({ stage: view(5, true, 0, []), note: `Their mean is <code>${Math.round(mean)}</code>.` });
        frames.push({ stage: view(5, true, 2, []), note: "Square each distance from the mean, one by one." });
        frames.push({ stage: view(5, true, 5, []), note: `Average of the five squares: variance = <code>${Math.round(variance)}</code>.` });
        const b = { t: `bias² ${Math.round(bias2)}`, c: "is-act" }, v = { t: `variance ${Math.round(variance)}`, c: "is-cmp" };
        frames.push({ stage: view(5, true, 5, [b, v]), note: `Bias = <code>${Math.round(mean)} − 1095 = ${Math.round(mean - 1095)}</code>, so bias² is <code>${Math.round(bias2)}</code>.` });
        frames.push({ stage: view(5, true, 5, [b, v, { t: "noise 3600" }, { t: `total ${Math.round(total)}`, c: "is-done" }]), note: `Add the noise <code>60²</code>. Total is <code>${Math.round(total)}</code>.` });
        frames.push({ stage: view(5, true, 5, [b, v, { t: "noise 3600" }, { t: `typical miss ${Math.sqrt(total).toFixed(1)}`, c: "is-done" }]), note: `<b>Conclusion.</b> The typical miss is <code>${Math.sqrt(total).toFixed(1)}</code> EUR. ${opt === "d1" ? "Almost all of it is bias: a more flexible tree is needed." : "Bias is small; noise and variance are what is left."}` });
        return frames;
    },
};
    }

    /* ---- 11. Evaluating Regression: MAE, RMSE & R² */
    {
const AREA = [30, 45, 50, 62, 70, 85, 100, 120];
const RENT = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const PRED = [695, 833, 880, 990, 1064, 1202, 1340, 1524];
const RES = RENT.map((y, i) => y - PRED[i]);
const MEAN = 1066.25;
const TEST = [[111,1270,1352],[89,1250,1142],[82,1120,1167],[48,630,652],[46,730,806],[112,1260,1241],[50,810,795],[79,1190,1215],[32,480,536],[110,1210,1373],[71,1070,1080],[126,1650,1699],[80,1040,1169],[91,970,1080],[28,660,749],[119,1630,1585],[119,1470,1588],[103,1260,1363],[89,1300,1183],[136,1640,1619],[108,1590,1527],[139,1670,1672],[85,1000,1081],[88,1100,1083],[53,710,734],[95,1320,1225],[127,1440,1480],[36,690,630],[51,860,780],[64,940,968],[79,920,979],[97,1350,1374],[42,680,716],[122,1440,1511],[54,660,704],[125,1640,1625],[76,1100,1118],[84,1150,1086],[94,1250,1245],[134,1510,1546],[42,620,755],[61,810,858],[120,1470,1468],[29,710,611],[116,1700,1588],[103,1470,1437],[84,1150,1155],[139,1610,1694],[126,1470,1556],[91,1090,1127]];
const sum = (a) => a.reduce((s, v) => s + v, 0);
const sq = (v) => v * v;
const signed = (v) => (v > 0 ? "+" : "") + v;

const smallChart = ({ mean = false, model = false, drop = null, upto = 8, bad = false }) => chartHTML({
    w: 540, h: 300, x: [20, 135], y: [500, 1700], xlabel: "area in m2", ylabel: "rent in EUR", xticks: [30, 60, 90, 120], yticks: [600, 900, 1200, 1500],
    hlines: mean ? [{ y: MEAN, s: "e-done", label: "mean 1066.25" }] : [],
    lines: [
        ...(model ? [{ x1: 20, y1: 419 + 9.21 * 20, x2: 135, y2: 419 + 9.21 * 135, s: "e-act" }] : []),
        ...(bad ? [{ x1: 20, y1: 1600, x2: 135, y2: 600, s: "e-thread" }] : []),
        ...(drop ? AREA.slice(0, upto).map((a, i) => ({
            x1: a, y1: RENT[i], x2: a, y2: drop === "mean" ? MEAN : drop === "model" ? PRED[i] : 1600 - ((a - 20) * 1000) / 115,
            s: drop === "model" ? "e-act" : drop === "bad" ? "e-thread" : "e-done",
        })) : []),
    ],
    points: AREA.map((a, i) => ({ x: a, y: RENT[i], s: "n-cmp" })),
});

VIZ["ml11-r2-build"] = {
    title: "Building R² from two piles of squared error, eight flats",
    legend: [["lg-cmp", "real rent"], ["lg-done", "mean guess"], ["lg-act", "model line"]],
    build() {
        const sst = sum(RENT.map((y) => sq(y - MEAN)));
        const sse = sum(RES.map(sq));
        const badSse = sum(RENT.map((y, i) => sq(y - (1600 - ((AREA[i] - 20) * 1000) / 115))));
        const row = (a, b, c) => chipsHTML([a, b, c].filter(Boolean));
        const f = (chart, chips, note) => ({ stage: stackHTML(chart, chips), note });
        const part = (n) => sum(RENT.slice(0, n).map((y) => sq(y - MEAN)));
        const miss = (n) => sum(RES.slice(0, n).map(sq));
        return [
            f(smallChart({}), row("8 flats"), "Eight flats, their area and real rent. How good is a model that uses the area?"),
            f(smallChart({ mean: true }), row("guess = 1066.25"), "First the lazy guess: every flat gets the mean rent, <code>1066.25</code> EUR."),
            f(smallChart({ mean: true, drop: "mean", upto: 4 }), row("mean pile " + part(4).toFixed(1)), "Measure each miss of the lazy guess, square it and add it up. Four flats done."),
            f(smallChart({ mean: true, drop: "mean" }), row("mean pile " + sst), `All eight: the squared error of the mean guess is <code>${sst}</code>. This is the bottom of the fraction.`),
            f(smallChart({ mean: true, model: true }), row("mean pile " + sst), "Now the model: <code>rent = 419.0 + 9.21 × area</code>."),
            f(smallChart({ model: true, drop: "model", upto: 4 }), row("mean pile " + sst, "model pile " + miss(4)), "The model's misses are much shorter. Square and add the first four."),
            f(smallChart({ model: true, drop: "model" }), row("mean pile " + sst, "model pile " + sse), `All eight residuals squared: <code>${sse}</code>. This is the top of the fraction.`),
            f(smallChart({ mean: true, model: true }), row("mean pile " + sst, "model pile " + sse, "ratio " + (sse / sst).toFixed(3)), `The model keeps <code>${(sse / sst).toFixed(3)}</code> of the lazy guess's squared error.`),
            f(smallChart({ mean: true, model: true }), row("R² = 1 − " + (sse / sst).toFixed(3), "R² = " + (1 - sse / sst).toFixed(3)), `<code>R² = 1 − ${sse} / ${sst} = ${(1 - sse / sst).toFixed(3)}</code>.`),
            f(smallChart({ mean: true, bad: true }), row("a line that falls with area"), "Try a broken model (violet) whose rent <b>falls</b> as the flat grows."),
            f(smallChart({ bad: true, drop: "bad" }), row("bad pile " + Math.round(badSse), "R² = " + (1 - badSse / sst).toFixed(2)), `Its pile is bigger than the mean guess's pile, so <code>R² = ${(1 - badSse / sst).toFixed(2)}</code>: below zero.`),
            f(smallChart({ mean: true, model: true }), row("1 = perfect", "0 = mean guess", "below 0 = worse"), "<b>Conclusion.</b> R² compares your squared error with the mean guess. It needs no unit, so report the error in EUR beside it."),
        ];
    },
};

VIZ["ml11-q1-by-hand"] = {
    title: "Scoring the line on eight flats",
    legend: [["lg-act", "current"], ["lg-done", "done"]],
    options: [{ value: "hand", label: "From the definitions" }, { value: "lib", label: "With sklearn.metrics" }],
    build(opt = "hand") {
        if (opt === "lib") {
            const code = ["pred = (419.0 + 9.21 * area).round()", "mean_absolute_error(y, pred)", "median_absolute_error(y, pred)",
                "root_mean_squared_error(y, pred)", "r2_score(y, pred)", "mean_absolute_percentage_error(y, pred)"];
            const out = ["8 predictions", "MAE 80.0", "median 80.0", "RMSE 89.94", "R² 0.892", "MAPE 0.072"];
            const notes = ["First the predictions of the line, rounded to whole euros.", "<code>MAE</code>: the average size of the eight misses, in EUR.",
                "The middle miss, halfway between 74 and 86.", "RMSE: squared, averaged, rooted. Still EUR.", "R²: compared with the mean guess. No unit.", "MAPE comes back as a fraction: <code>0.072</code> means 7.2%."];
            const frames = code.map((_, i) => ({ stage: stackHTML(codeHTML(code, { [i]: "is-act" }), chipsHTML(out.slice(0, i + 1))), note: notes[i] }));
            frames.push({ stage: stackHTML(codeHTML(code, {}), chipsHTML(out, { 1: "is-done", 3: "is-done", 4: "is-done" })), note: "<b>Conclusion.</b> The library gives the numbers found by hand. These are training flats, so a test set would give a fairer score." });
            return frames;
        }
        const table = (n, hi) => {
            const rows = [["area", "rent", "pred", "residual", "|r|", "r²"]];
            AREA.forEach((a, i) => rows.push([a, RENT[i], PRED[i], i < n ? signed(RES[i]) : "", i < n ? Math.abs(RES[i]) : "", i < n ? sq(RES[i]) : ""]));
            const marks = {};
            for (let c = 0; c < 6; c++) { marks["0," + c] = "is-head"; if (hi) marks[hi + "," + c] = "is-act"; }
            return dataGridHTML(rows, marks);
        };
        const totals = (n) => chipsHTML(["Σ|r| = " + sum(RES.slice(0, n).map(Math.abs)), "Σr² = " + sum(RES.slice(0, n).map(sq))]);
        const frames = [{ stage: stackHTML(table(0, 0), totals(0)), note: "Eight flats with the real and predicted rent. The last three columns are still empty." }];
        AREA.forEach((a, i) => frames.push({
            stage: stackHTML(table(i + 1, i + 1), totals(i + 1)),
            note: `${a} m2: <code>${RENT[i]} − ${PRED[i]} = ${signed(RES[i])}</code>. Add its size and its square to the totals.`,
        }));
        const end = (chips, note) => frames.push({ stage: stackHTML(table(8, 0), chipsHTML(chips)), note });
        end(["MAE 640 / 8 = 80"], "MAE: divide the total size of the misses by 8.");
        end(["MAE 80", "RMSE √8088.75 = 89.94"], "RMSE: <code>64710 / 8 = 8088.75</code>, then the square root.");
        end(["MAE 80", "RMSE 89.94", "R² 1 − 64710 / 600787.5 = 0.892"], "R²: divide by the squared error of the mean guess, then subtract from 1.");
        end(["MAE 80 EUR", "RMSE 89.94 EUR", "R² 0.892"], "<b>Conclusion.</b> The line is about 80 EUR off. RMSE is a little higher than MAE, so no miss is wildly larger than the rest.");
        return frames;
    },
};

VIZ["ml11-q2-two-models"] = {
    title: "Model A (every miss 60) against model B (one miss 300)",
    legend: [["lg-act", "current flat"], ["lg-out", "big miss"], ["lg-done", "winner"]],
    options: [{ value: "mae", label: "Rank by MAE" }, { value: "rmse", label: "Rank by RMSE" }],
    build(opt = "mae") {
        const A = [60, 60, 60, 60, 60, 60, 60, 60], B = [20, 20, 20, 20, 20, 20, 20, 300];
        const rm = opt === "rmse";
        const val = (v) => (rm ? sq(v) : v);
        const pane = (name, m, n, win) => {
            const marks = {};
            m.forEach((v, i) => { marks[i] = i >= n ? "is-ghost" : i === n - 1 && !win ? "is-active" : v === 300 ? "is-out" : win === name ? "is-done" : ""; });
            const total = sum(m.slice(0, n).map(val));
            return stackHTML(rowHTML("model " + name, cellsHTML(m, marks)), chipsHTML([(rm ? "squared total " : "total ") + total]));
        };
        const show = (n, extra, win) => stackHTML(pane("A", A, n, win), pane("B", B, n, win), chipsHTML(extra));
        const frames = [{ stage: show(0, ["misses in EUR"]), note: rm ? "RMSE: square every miss, add, divide by 8, take the root." : "MAE: add up the sizes of the misses, then divide by 8." }];
        for (let n = 1; n <= 8; n++) {
            frames.push({ stage: show(n, ["flat " + n]), note: rm
                ? `Flat ${n}: A adds <code>${sq(A[n - 1])}</code>, B adds <code>${sq(B[n - 1])}</code>.` + (n === 8 ? " One miss is now most of B's total." : "")
                : `Flat ${n}: A adds <code>${A[n - 1]}</code>, B adds <code>${B[n - 1]}</code>.` });
        }
        const a = rm ? "60.0" : "60", b = rm ? "107.7" : "55", win = rm ? "A" : "B";
        frames.push({ stage: show(8, [(rm ? "RMSE " : "MAE ") + "A = " + a, (rm ? "RMSE " : "MAE ") + "B = " + b]), note: rm ? "Divide by 8 and take the root: A stays at <code>60.0</code>, B jumps to <code>107.7</code>." : "Divide by 8: A has <code>60</code>, B has <code>440 / 8 = 55</code>." });
        frames.push({ stage: show(8, ["model " + win + " ranks first"], win), note: rm
            ? "<b>Conclusion.</b> RMSE picks A, because one 300 EUR miss outweighs seven small ones. Right choice when a disaster loses a landlord."
            : "<b>Conclusion.</b> MAE picks B, because it counts every euro the same. Right choice only if one 300 EUR miss costs like fifteen 20 EUR misses." });
        return frames;
    },
};

VIZ["ml11-q3-spread"] = {
    title: "Same model, two groups of test flats",
    legend: [["lg-cmp", "flat in the group"], ["lg-done", "group mean rent"], ["lg-act", "perfect guess"]],
    options: [{ value: "alone", label: "Read R² alone" }, { value: "eur", label: "Compare errors in EUR" }],
    build(opt = "alone") {
        const isMid = (r) => r[0] >= 70 && r[0] < 100;
        const stats = (rows) => {
            const y = rows.map((r) => r[1]), m = sum(y) / y.length;
            const sse = sum(rows.map((r) => sq(r[1] - r[2]))), sst = sum(y.map((v) => sq(v - m)));
            return { n: rows.length, m, mae: sum(rows.map((r) => Math.abs(r[1] - r[2]))) / rows.length, sd: Math.sqrt(sst / rows.length), rmse: Math.sqrt(sse / rows.length), r2: 1 - sse / sst };
        };
        const all = stats(TEST), mid = stats(TEST.filter(isMid));
        const chart = (only, mean) => chartHTML({
            w: 540, h: 300, x: [400, 1800], y: [400, 1800], xlabel: "predicted rent in EUR", ylabel: "real rent in EUR", xticks: [600, 900, 1200, 1500], yticks: [600, 900, 1200, 1500],
            lines: [{ x1: 400, y1: 400, x2: 1800, y2: 1800, s: "e-act" }],
            hlines: mean ? [{ y: mean, s: "e-done", label: "mean " + Math.round(mean) }] : [],
            points: TEST.filter((r) => !only || isMid(r)).map((r) => ({ x: r[2], y: r[1], s: "n-cmp", r: 4 })),
        });
        const f = (only, mean, chips, note) => ({ stage: stackHTML(chart(only, mean), chipsHTML(chips)), note });
        const A = all.r2.toFixed(3), M = mid.r2.toFixed(3);
        if (opt === "alone") return [
            f(false, 0, ["50 test flats"], "All test flats, predicted against real rent. A perfect guess lies on the diagonal."),
            f(false, 0, ["all: R² " + A], `R² on all 50 flats is <code>${A}</code>.`),
            f(true, 0, ["70-99 m2: 17 flats"], "Keep only the flats of 70 to 99 m2. The model is unchanged."),
            f(true, 0, ["all: R² " + A, "70-99 m2: R² " + M], `Now R² is <code>${M}</code>. Read alone, it looks like a much worse model.`),
            f(true, mid.m, ["mean guess for this group"], "But R² measures against this group's own mean, and these rents sit close to it."),
            f(true, mid.m, ["all: R² " + A, "70-99 m2: R² " + M, "not comparable"], "<b>Conclusion.</b> Two R² values from different groups have different baselines. Comparing them raises a false alarm."),
        ];
        return [
            f(false, 0, ["50 test flats"], "All test flats, predicted against real rent."),
            f(false, all.m, ["spread " + Math.round(all.sd) + " EUR"], `The real rents spread widely: standard deviation <code>${Math.round(all.sd)}</code> EUR around the mean.`),
            f(false, all.m, ["spread " + Math.round(all.sd), "MAE " + Math.round(all.mae), "R² " + A], `The model misses by <code>${Math.round(all.mae)}</code> EUR on average, far less than the spread.`),
            f(true, 0, ["70-99 m2: 17 flats"], "Now only the flats of 70 to 99 m2."),
            f(true, mid.m, ["spread " + Math.round(mid.sd) + " EUR"], `Similar flats have similar rents: the spread is only <code>${Math.round(mid.sd)}</code> EUR.`),
            f(true, mid.m, ["spread " + Math.round(mid.sd), "MAE " + Math.round(mid.mae), "R² " + M], `The miss is <code>${Math.round(mid.mae)}</code> EUR, about the same as before.`),
            f(true, mid.m, ["MAE: " + Math.round(all.mae) + " → " + Math.round(mid.mae), "spread: " + Math.round(all.sd) + " → " + Math.round(mid.sd)], "<b>Conclusion.</b> The model did not get worse. The spread shrank, so R² fell. Compare groups in EUR, and remember that 17 flats is a small sample."),
        ];
    },
};
    }

    /* ---- 12. Evaluating Classification: Confusion Matrix, Precision, Recall & F1 */
    {
// test flats of the topic's model: [probability of "fast", truth], highest first
const P12 = [[.74,1],[.70,1],[.67,1],[.63,1],[.62,1],[.60,1],[.56,1],[.55,1],[.54,1],[.49,0],[.49,0],[.49,0],[.47,1],[.45,1],[.43,0],[.42,1],[.42,0],[.40,1],[.38,0],[.38,0],[.37,1],[.36,1],[.33,0],[.31,0],[.31,0],[.30,0],[.29,1],[.29,1],[.24,0],[.24,0],[.24,0],[.23,0],[.22,1],[.22,0],[.21,0],[.20,0],[.16,0],[.16,0],[.15,0],[.15,0],[.14,0],[.14,0],[.14,0],[.14,0],[.13,0],[.12,0],[.12,0],[.11,0],[.10,0],[.08,0]];
const matrix12 = (tp, fp, fn, tn, hi = "") => dataGridHTML(
    [["", "says slow", "says fast"], ["was slow", `TN ${tn}`, `FP ${fp}`], ["was fast", `FN ${fn}`, `TP ${tp}`]],
    { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,0": "is-head", "2,0": "is-head",
      "1,1": hi === "tn" ? "is-act" : "is-done", "1,2": hi === "fp" ? "is-act" : fp ? "is-cmp" : "",
      "2,1": hi === "fn" ? "is-act" : fn ? "is-cmp" : "", "2,2": hi === "tp" ? "is-act" : "is-done" });

VIZ["ml12-threshold-slide"] = {
    title: "Sliding the threshold over the 50 test flats",
    legend: [["lg-done", "right answer"], ["lg-out", "wrong answer"], ["lg-act", "threshold"]],
    build() {
        const stage = (t) => {
            let tp = 0, fp = 0, fn = 0, tn = 0;
            const seen = [0, 0];
            const points = P12.map(([p, y]) => {
                const says = p >= t ? 1 : 0;
                if (says && y) tp++; else if (says) fp++; else if (y) fn++; else tn++;
                const lift = (seen[y]++ % 4) * 0.1 - 0.15;
                return { x: p, y: y + lift, s: says === y ? "n-done" : "n-out", r: 4.5 };
            });
            const chart = chartHTML({
                w: 540, h: 230, x: [0, 0.9], y: [-0.45, 1.5], xlabel: "probability of fast", xticks: [0, 0.2, 0.4, 0.6, 0.8],
                vlines: [{ x: t, s: "e-act", label: `threshold ${t.toFixed(2)}` }], points,
                caps: [{ x: 0.01, y: 1, text: "really fast" }, { x: 0.01, y: -0.35, text: "really slow" }],
            });
            const pr = tp + fp ? (tp / (tp + fp)).toFixed(2) : "none";
            const re = (tp / (tp + fn)).toFixed(2);
            return { tp, fp, fn, tn, pr, re, html: stackHTML(chart, matrix12(tp, fp, fn, tn), rowHTML("scores", [`precision ${pr}`, `recall ${re}`])) };
        };
        const steps = [
            [0.75, "No flat reaches this threshold, so the model never says fast. Precision is 0 / 0."],
            [0.7, "The two surest flats are called fast, both correctly."],
            [0.6, "Six flats pass. Still no false alarm."],
            [0.5, "The default. Nine fast flats found, nine missed."],
            [0.45, "Three slow flats at 0.49 are now called fast: the first false alarms."],
            [0.4, "Precision and recall meet here."],
            [0.3, "Recall is high, but 11 of the 26 flats called fast are slow."],
            [0.2, "Every fast flat is found. The price is 17 false alarms."],
        ];

        const frames = steps.map(([t, text]) => {
            const s = stage(t);
            return { stage: s.html, note: `Threshold <code>${t.toFixed(2)}</code>: ${text} TP <code>${s.tp}</code>, FP <code>${s.fp}</code>.` };
        });
        frames.push({ stage: stage(0.4).html, note: "<b>Conclusion.</b> Lowering the threshold buys recall with precision. The model is the same; only the decision changes." });
        return frames;
    },
};

VIZ["ml12-q1-count"] = {
    title: "Filling the four boxes, one flat at a time",
    legend: [["lg-act", "current flat"], ["lg-done", "correct"], ["lg-cmp", "mistake"]],
    build() {
        const truth = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0], model = [1, 1, 1, 0, 1, 1, 0, 0, 0, 0];
        const c = { tp: 0, fp: 0, fn: 0, tn: 0 };
        const view = (i, hi, extra = []) => {
            const chips = (values) => values.map((v, k) => ({ t: String(v), c: k === i ? "is-act" : k < i ? (truth[k] === model[k] ? "is-done" : "is-cmp") : "" }));
            return stackHTML(rowHTML("truth", chips(truth)), rowHTML("model", chips(model)),
                matrix12(c.tp, c.fp, c.fn, c.tn, hi), rowHTML("scores", extra.length ? extra : ["not yet"]));
        };
        const frames = [{ stage: view(-1, ""), note: "Ten flats, the truth above the answer of the model. All four counters start at <code>0</code>." }];
        truth.forEach((y, i) => {
            const key = y ? (model[i] ? "tp" : "fn") : (model[i] ? "fp" : "tn");
            c[key]++;
            frames.push({ stage: view(i, key), note: `Flat ${i}: truth <code>${y}</code>, model <code>${model[i]}</code>. Add one to <b>${key.toUpperCase()}</b>.` });
        });
        frames.push({ stage: view(10, "", ["precision 3/5 = 0.60", "recall 3/4 = 0.75"]), note: "Precision reads the <code>says fast</code> column. Recall reads the <code>was fast</code> row." });
        frames.push({ stage: view(10, "", ["F1 = 0.667", "accuracy 7/10 = 0.70"]), note: "<b>Conclusion.</b> F1 <code>0.667</code> sits between precision and recall, nearer the smaller one. Four counts give every score." });
        return frames;
    },
};

VIZ["ml12-q2-accuracy"] = {
    title: "What hides behind 99% accuracy",
    legend: [["lg-act", "current step"], ["lg-done", "correct"], ["lg-out", "failure"]],
    options: [{ value: "acc", label: "Accuracy only" }, { value: "matrix", label: "Matrix and recall" }],
    build(opt = "acc") {
        const grid = (marks) => dataGridHTML([["", "says genuine", "says scam"], ["genuine", "990", "0"], ["scam", "10", "0"]],
            { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,0": "is-head", "2,0": "is-head", ...marks });
        const data = rowHTML("data", ["1000 listings", "990 genuine", { t: "10 scams", c: "is-cmp" }]);
        const says = rowHTML("filter", [{ t: "says genuine to all 1000", c: "is-act" }]);
        const f = (parts, note) => ({ stage: stackHTML(...parts), note });
        const frames = [
            f([data], "Omar tests the filter on <code>1000</code> listings. Only <code>10</code> are scams."),
            f([data, says], "Look at what the filter does: it calls every listing genuine."),
        ];
        if (opt === "acc") {
            frames.push(
                f([data, says, rowHTML("check", [{ t: "990 correct", c: "is-done" }])], "Accuracy counts correct answers: all <code>990</code> genuine listings."),
                f([data, says, rowHTML("check", [{ t: "990 correct", c: "is-done" }, { t: "10 wrong", c: "is-out" }])], "The <code>10</code> wrong answers are only 1% of the rows."),
                f([data, says, rowHTML("score", [{ t: "accuracy 99%", c: "is-act" }])], "The single number is <code>0.99</code>. It looks ready to ship."),
                f([data, says, rowHTML("score", [{ t: "accuracy 99%", c: "is-act" }]), rowHTML("release", [{ t: "shipped", c: "is-out" }])], "Released. Every scam now reaches renters."),
                f([data, says, rowHTML("score", [{ t: "accuracy 99%", c: "is-out" }]), rowHTML("release", [{ t: "10 of 10 scams online", c: "is-out" }])], "<b>Conclusion.</b> Accuracy alone hid a filter that does nothing. It costs one line, and it can mislead completely."),
            );
        } else {
            frames.push(
                f([data, says, grid({ "1,1": "is-done" })], "Build the matrix. <code>990</code> genuine listings are true negatives."),
                f([data, says, grid({ "1,1": "is-done", "2,1": "is-out" })], "All <code>10</code> scams are false negatives: missed."),
                f([data, says, grid({ "1,1": "is-done", "2,1": "is-out", "1,2": "is-cmp", "2,2": "is-out" })], "The <code>says scam</code> column is empty. TP is <code>0</code>."),
                f([data, says, grid({ "2,1": "is-out", "2,2": "is-out" }), rowHTML("scores", [{ t: "recall 0 / 10 = 0.0", c: "is-out" }])], "Recall of the scam class is <code>0.0</code>."),
                f([data, says, grid({ "2,1": "is-out", "2,2": "is-out" }), rowHTML("scores", [{ t: "recall 0.0", c: "is-out" }, { t: "balanced accuracy 0.5", c: "is-out" }])], "Balanced accuracy is the mean of recall 1.0 and 0.0: <code>0.5</code>, the value of guessing."),
                f([data, says, grid({ "2,1": "is-out", "2,2": "is-out" }), rowHTML("release", [{ t: "do not ship", c: "is-done" }])], "<b>Conclusion.</b> The matrix shows the failure at once. Report the rare class and compare with a do-nothing baseline."),
            );
        }
        return frames;
    },
};
    }

    /* ---- 13. Preprocessing: Scaling, Encoding & Missing Values */
    {
const AREAS13 = [30, 45, 50, 62, 70, 85, 100, 120];
const KM13 = [2, 5, 1, 6, 3, 8, 4, 10];
const MEAN13 = AREAS13.reduce((s, v) => s + v, 0) / AREAS13.length;
const STD13 = Math.sqrt(AREAS13.reduce((s, v) => s + (v - MEAN13) ** 2, 0) / AREAS13.length);

VIZ["ml13-fit-transform"] = {
    title: "StandardScaler: learn from eight flats, then reuse on a new one",
    legend: [["lg-act", "current step"], ["lg-done", "finished"], ["lg-out", "wrong way"]],
    build() {
        const z = (x) => (x - MEAN13) / STD13;
        const raw = (marks) => rowHTML("area m²", AREAS13.map((v, i) => ({ t: String(v), c: marks(i) })));
        const scaled = (upto, act = -1) => rowHTML("scaled", AREAS13.map((v, i) => ({ t: i < upto ? z(v).toFixed(2) : "?", c: i === act ? "is-act" : i < upto ? "is-done" : "" })));
        const memory = (mean, std, cls) => rowHTML("stored", [{ t: `mean_ = ${mean}`, c: cls }, { t: `scale_ = ${std}`, c: cls }]);
        const fresh = (text, cls) => rowHTML("new flat", [{ t: "150 m²", c: "is-act" }, { t: text, c: cls }]);
        const frames = [];
        const add = (note, ...parts) => frames.push({ stage: stackHTML(...parts), note });
        add("Eight training flats. The scaler has learned nothing yet.", raw(() => ""), memory("?", "?", ""), scaled(0));
        add("<code>fit</code> adds the areas: 562. Divided by 8 the mean is <code>70.25</code>.", raw(() => "is-act"), memory("70.25", "?", "is-act"), scaled(0));
        add("<code>fit</code> then measures the spread around that mean: <code>std = 28.09</code>.", raw(() => "is-act"), memory("70.25", "28.09", "is-act"), scaled(0));
        add("<code>transform</code>, first flat: <code>(30 − 70.25) / 28.09 = -1.43</code>.", raw((i) => (i === 0 ? "is-act" : "")), memory("70.25", "28.09", "is-done"), scaled(1, 0));
        add("The 70 m² flat is almost average: <code>-0.01</code>.", raw((i) => (i === 4 ? "is-act" : i < 4 ? "is-done" : "")), memory("70.25", "28.09", "is-done"), scaled(5, 4));
        add("All eight are transformed. Their mean is now 0 and their std is 1.", raw(() => "is-done"), memory("70.25", "28.09", "is-done"), scaled(8));
        add("A new flat of 150 m² arrives. It was not used in <code>fit</code>.", raw(() => "is-done"), memory("70.25", "28.09", "is-done"), scaled(8), fresh("?", ""));
        add(`<code>transform</code> with the stored numbers: <code>(150 − 70.25) / 28.09 = ${z(150).toFixed(2)}</code>. Clearly a large flat.`, raw(() => "is-done"), memory("70.25", "28.09", "is-act"), scaled(8), fresh(z(150).toFixed(2), "is-done"));
        add("Wrong way: <code>fit_transform</code> on the new flat alone. Its mean is 150, so the result is <code>0</code>.", raw(() => "is-done"), memory("150", "1 (std was 0)", "is-out"), scaled(8), fresh("0.00", "is-out"));
        add("<b>Conclusion.</b> <code>fit</code> once on training data, then only <code>transform</code>. The price: the stored numbers must travel with the model.", raw(() => "is-done"), memory("70.25", "28.09", "is-done"), scaled(8), fresh(z(150).toFixed(2), "is-done"));
        return frames;
    },
};

VIZ["ml13-q1-neighbour"] = {
    title: "Searching the nearest neighbour of flat 3 (50 m², 1 km)",
    legend: [["lg-act", "being measured"], ["lg-done", "nearest so far"], ["lg-cmp", "other flats"]],
    options: [{ value: "raw", label: "Raw numbers" }, { value: "scaled", label: "Standardised" }],
    build(opt = "raw") {
        const scaled = opt === "scaled";
        const kmMean = KM13.reduce((s, v) => s + v, 0) / 8;
        const kmStd = Math.sqrt(KM13.reduce((s, v) => s + (v - kmMean) ** 2, 0) / 8);
        const P = AREAS13.map((a, i) => (scaled ? [(a - MEAN13) / STD13, (KM13[i] - kmMean) / kmStd] : [a, KM13[i]]));
        const d = P.map((p) => Math.hypot(p[0] - P[2][0], p[1] - P[2][1]));
        const fmt = (v) => v.toFixed(2);
        const chart = (cur, best) => chartHTML({
            x: scaled ? [-2, 2.3] : [20, 130], y: scaled ? [-2, 2.3] : [0, 11],
            xlabel: scaled ? "area (standardised)" : "area in m²", ylabel: scaled ? "distance (standardised)" : "distance in km",
            xticks: scaled ? [-2, -1, 0, 1, 2] : [30, 60, 90, 120], yticks: scaled ? [-2, -1, 0, 1, 2] : [0, 5, 10],
            lines: cur >= 0 ? [{ x1: P[2][0], y1: P[2][1], x2: P[cur][0], y2: P[cur][1], s: "e-act" }] : [],
            points: P.map(([x, y], i) => ({ x, y, s: i === cur ? "n-act" : i === best ? "n-done" : i === 2 ? "n-out" : "n-cmp", label: i === 2 ? "3 ← query" : String(i + 1) })),
        });
        const row = (best) => rowHTML("nearest", [best < 0 ? "none yet" : { t: `flat ${best + 1} at ${fmt(d[best])}`, c: "is-done" }]);
        const frames = [{ stage: stackHTML(chart(-1, -1), row(-1)), note: scaled ? "The same flats after <code>StandardScaler</code>: both axes now count standard deviations." : "Flat 3 is the query. Area is in m² and distance in km, used as they are. The chart stretches km to fit; the sums use the plain numbers." }];
        let best = -1;
        [0, 1, 3, 4, 5, 6, 7].forEach((i) => {
            const better = best < 0 || d[i] < d[best];
            if (better) best = i;
            frames.push({ stage: stackHTML(chart(i, best), row(best)), note: `Flat ${i + 1}: distance <code>${fmt(d[i])}</code>. ${better ? "Nearest so far." : "Not nearer, skip it."}` });
        });
        frames.push({ stage: stackHTML(chart(-1, best), row(best)), note: scaled ? "<b>Conclusion.</b> Standardised, the nearest is <code>flat 1</code>. Both columns now get a say, at the price of storing means and stds." : "<b>Conclusion.</b> Raw, the nearest is <code>flat 2</code>. A 5 m² gap hides a 4 km gap: the units chose the neighbour." });
        return frames;
    },
};

VIZ["ml13-q2-unknown"] = {
    title: "Three listings pass through a fitted OneHotEncoder",
    legend: [["lg-act", "current listing"], ["lg-done", "encoded"], ["lg-out", "failed or unknown"]],
    options: [{ value: "error", label: "Default: error" }, { value: "ignore", label: "handle_unknown=ignore" }],
    build(opt = "error") {
        const cats = ["district", "electric", "gas"];
        const words = ["gas", "district", "heat pump"];
        const out = [];
        const table = (act, hit = -1, bad = false) => {
            const rows = [["listing", ...cats], ...words.map((w, i) => [w, ...(out[i] || ["", "", ""])])];
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
            if (act >= 0) marks[`${act + 1},0`] = bad ? "is-cmp" : "is-act";
            if (act >= 0 && hit >= 0) marks[`${act + 1},${hit + 1}`] = "is-done";
            return dataGridHTML(rows, marks);
        };
        const state = (t, c) => rowHTML("service", [{ t, c }]);
        const frames = [];
        const add = (note, grid, st) => frames.push({ stage: stackHTML(grid, st), note });
        add(`<code>fit</code> saw three words and made one column for each. <code>handle_unknown="${opt}"</code>.`, table(-1), state("ready", "is-done"));
        words.slice(0, 2).forEach((w, i) => {
            add(`Listing ${i + 1}: <code>${w}</code>. The encoder looks the word up in its list.`, table(i), state("looking up", "is-act"));
            out[i] = cats.map((c) => (c === w ? "1" : "0"));
            add(`Found. A <code>1</code> goes into the <code>${w}</code> column, zeros elsewhere.`, table(i, cats.indexOf(w)), state("ok", "is-done"));
        });
        add("Listing 3: <code>heat pump</code>. It is not in the list.", table(2, -1, true), state("unknown word", "is-out"));
        if (opt === "error") {
            out[2] = ["✗", "✗", "✗"];
            add("<code>transform</code> raises <code>ValueError</code>. No row, no prediction.", table(2, -1, true), state("request failed", "is-out"));
            add("<b>Conclusion.</b> The default is loud: good for catching bad data, bad for a live site where new words are normal.", table(-1), state("needs a decision", "is-out"));
        } else {
            out[2] = ["0", "0", "0"];
            add("The row becomes <code>0 0 0</code> and the model predicts.", table(2, -1, true), state("ok, but log it", "is-act"));
            add("<b>Conclusion.</b> No crash, but the model knows nothing about heat pumps. Count such rows and retrain.", table(-1), state("running", "is-done"));
        }
        return frames;
    },
};
    }

    /* ---- 14. Pipelines & ColumnTransformer */
    {
const chips = (label, list, cls) => rowHTML(label, list.map((t) => ({ t, c: cls })));

VIZ["ml14-flat-journey"] = {
    title: "One North flat travels through the fitted pipeline",
    legend: [["lg-act", "current step"], ["lg-done", "finished"], ["lg-cmp", "learned in fit"]],
    build() {
        const nodes = {
            raw: { x: 10, y: 70, w: 100, h: 40, label: "raw flat" },
            num: { x: 160, y: 14, w: 130, h: 40, label: "fill + scale" },
            cat: { x: 160, y: 126, w: 130, h: 40, label: "fill + encode" },
            glue: { x: 350, y: 70, w: 100, h: 40, label: "13 columns" },
            ridge: { x: 510, y: 70, w: 100, h: 40, label: "Ridge" },
        };
        const edges = [{ a: "raw", b: "num" }, { a: "raw", b: "cat" }, { a: "num", b: "glue" }, { a: "cat", b: "glue" }, { a: "glue", b: "ridge" }];
        const pic = (n, e = {}) => scene(620, 182, nodes, edges, { n, e });
        const raw = ["area 111", "rooms 4", "km 7.7", "age 50", "balcony 1", "North", "electric"];
        const mean = [81.21, 2.93, 5.92, 32.07, 0.53], sd = [33.96, 1.48, 3.21, 16.57, 0.5];
        const z = [111, 4, 7.7, 50, 1].map((v, i) => ((v - mean[i]) / sd[i]).toFixed(2));
        const base = 1096.6;
        const parts = [["area", 277.3], ["rooms", 12.1], ["km", -43.8], ["age", -34.8], ["balcony", 22.4], ["North", -7.6], ["electric", -20.5]];
        const total = parts.reduce((s, p) => s + p[1], base);
        const oneHot = ["0", "0", "1", "0", "0", "0", "1", "0"];
        const done = { raw: "n-done", num: "n-done", cat: "n-done" };
        const f = [];
        const push = (n, e, extra, note) => f.push({ stage: stackHTML(pic(n, e), extra), note });
        push({ raw: "n-act" }, {}, chips("raw row", raw, "is-act"), "A new flat arrives with <code>7</code> raw values. The pipeline was fitted on <code>150</code> training flats.");
        push({ raw: "n-done", num: "n-act", cat: "n-act" }, { "raw>num": "e-act", "raw>cat": "e-act" }, stackHTML(chips("numbers", raw.slice(0, 5), "is-act"), chips("words", raw.slice(5), "is-cmp")), "The <code>ColumnTransformer</code> splits the row: five numbers go up, two words go down.");
        push({ raw: "n-done", num: "n-act" }, { "raw>num": "e-done", "raw>cat": "e-done" }, chips("filled", raw.slice(0, 5), "is-done"), "The imputer checks for holes. This flat has none, so the stored medians are not needed.");
        push({ raw: "n-done", num: "n-act" }, { "raw>num": "e-done" }, stackHTML(chips("stored means", mean.map(String), "is-cmp"), chips("scaled", z, "is-act")), `The scaler applies the stored mean and spread. Area: <code>(111 − 81.21) / 33.96 = ${z[0]}</code>.`);
        push({ raw: "n-done", num: "n-done", cat: "n-act" }, { "raw>cat": "e-act" }, stackHTML(chips("district: C E N S W", oneHot.slice(0, 5), "is-act"), chips("heating: distr elec gas", oneHot.slice(5), "is-act")), "The encoder uses the categories it learned. <code>North</code> and <code>electric</code> each get a single <code>1</code>.");
        push({ ...done, glue: "n-act" }, { "num>glue": "e-act", "cat>glue": "e-act" }, stackHTML(chips("5 scaled", z, "is-done"), chips("8 one-hot", oneHot, "is-done")), "The two outputs are glued side by side: <code>5 + 8 = 13</code> numbers.");
        push({ ...done, glue: "n-done", ridge: "n-act" }, { "glue>ridge": "e-act" }, chips("start", [`intercept ${base}`], "is-cmp"), `Ridge starts from its intercept, <code>${base}</code> EUR, and adds weight × value for each column.`);
        push({ ...done, glue: "n-done", ridge: "n-act" }, { "glue>ridge": "e-done" }, chips("number parts", parts.slice(0, 5).map(([k, v]) => `${k} ${v}`), "is-act"), "The scaled numbers contribute most. Area alone adds <code>277.3</code> EUR.");
        push({ ...done, glue: "n-done", ridge: "n-act" }, { "glue>ridge": "e-done" }, chips("word parts", parts.slice(5).map(([k, v]) => `${k} ${v}`), "is-act"), "North takes off <code>7.6</code> EUR and electric heating takes off <code>20.5</code> EUR.");
        push({ ...done, glue: "n-done", ridge: "n-done" }, { "glue>ridge": "e-done" }, chips("prediction", [`${total.toFixed(0)} EUR`, "real rent 1270 EUR"], "is-done"), `<b>Conclusion.</b> One <code>predict</code> call gives <code>${total.toFixed(0)}</code> EUR. Every step reused what <code>fit</code> learned; nothing was learned from this flat.`);
        return f;
    },
};

VIZ["ml14-q1-mini"] = {
    title: "Median, scale, line on the eight flats",
    legend: [["lg-act", "current step"], ["lg-done", "finished"], ["lg-cmp", "stored number"]],
    options: [{ value: "hand", label: "By hand" }, { value: "lib", label: "make_pipeline" }],
    build(opt = "hand") {
        const areas = [30, 45, 50, 62, 70, 85, 100, 120];
        const hand = opt === "hand";
        const names = hand ? ["median", "mean, std", "base, weight"] : ["pipe[0]", "pipe[1]", "pipe[2]"];
        const stored = ["66", "70.25, 28.09", "1066.25, 258.82"];
        const mem = (k, act = -1) => rowHTML("stored", names.map((n, i) => ({ t: i < k ? `${n}: ${stored[i]}` : `${n}: ?`, c: i === act ? "is-act" : i < k ? "is-cmp" : "is-ghost" })));
        const f = [];
        const push = (cells, marks, row, note) => f.push({ stage: stackHTML(cellsHTML(cells, marks), row), note });
        push(areas, {}, mem(0), hand ? "Three things must be learned from the eight areas before any prediction." : "<code>make_pipeline</code> builds three steps. They are empty until <code>fit</code>.");
        push(areas, { 3: "is-active", 4: "is-active" }, mem(1, 0), "<code>fit</code> step 1: the median is halfway between 62 and 70, so <code>66</code>.");
        push(areas, {}, mem(2, 1), "<code>fit</code> step 2: the mean is <code>70.25</code> and the spread is <code>28.09</code>.");
        const z = areas.map((a) => ((a - 70.25) / 28.092481).toFixed(2));
        push(z, {}, mem(2), "The scaler hands the scaled areas to the next step.");
        push(z, {}, mem(3, 2), "<code>fit</code> step 3: the line on scaled areas is <code>1066.25 + 258.82 × z</code>.");
        push(["?", "90"], { 0: "is-active", 1: "is-cmp" }, mem(3), "<code>predict</code>: two new flats arrive. One has no area. Nothing stored may change now.");
        push(["66", "90"], { 0: "is-active" }, mem(3, 0), "Step 1 fills the hole with the stored median <code>66</code>.");
        push(["-0.15", "0.70"], { 0: "is-active", 1: "is-active" }, mem(3, 1), "Step 2 scales with the stored mean and spread: <code>−0.15</code> and <code>0.70</code>.");
        push(["1027", "1248"], { 0: "is-done", 1: "is-done" }, mem(3, 2), "Step 3 applies the line: <code>1027</code> and <code>1248</code> EUR.");
        push(["1027", "1248"], { 0: "is-done", 1: "is-done" }, mem(3), hand ? "<b>Conclusion.</b> A pipeline is stored numbers plus an order. By hand, you must keep both right yourself." : "<b>Conclusion.</b> The library keeps the same numbers inside its steps, so one <code>predict</code> call cannot skip or reorder them.");
        return f;
    },
};

VIZ["ml14-q2-leak"] = {
    title: "Picking 20 noise columns: before the folds or inside them",
    legend: [["lg-act", "used to pick columns"], ["lg-cmp", "test fold"], ["lg-out", "leaked test fold"], ["lg-done", "honest score"]],
    options: [{ value: "wrong", label: "Choose first" }, { value: "right", label: "Inside the pipeline" }],
    build(opt = "wrong") {
        const bad = opt === "wrong";
        const scores = bad ? [0.725, 0.725, 0.825, 0.725, 0.9] : [0.4, 0.45, 0.45, 0.425, 0.675];
        const folds = ["F1", "F2", "F3", "F4", "F5"];
        const shown = (k) => rowHTML("scores", folds.map((_, i) => (i < k ? { t: String(scores[i]), c: bad ? "is-out" : "is-done" } : { t: "?", c: "is-ghost" })));
        const f = [];
        const push = (marks, extra, note) => f.push({ stage: stackHTML(cellsHTML(folds, marks), extra), note });
        push({}, shown(0), "200 flats in 5 folds of 40. The 5000 columns are random noise.");
        if (bad) {
            push({ 0: "is-active", 1: "is-active", 2: "is-active", 3: "is-active", 4: "is-active" }, shown(0), "Before any split, the 20 best columns are picked using <b>all</b> labels, test folds included.");
        } else {
            push({ 0: "is-cmp", 1: "is-active", 2: "is-active", 3: "is-active", 4: "is-active" }, shown(0), "First fold 1 is set aside. Only then are 20 columns picked, from the other <code>160</code> flats.");
        }
        folds.forEach((_, i) => {
            const marks = {};
            folds.forEach((__, j) => { marks[j] = j === i ? (bad ? "is-out" : "is-cmp") : "is-active"; });
            push(marks, shown(i + 1), bad
                ? `Test on fold ${i + 1}: <code>${scores[i]}</code>. Its labels helped to pick the columns.`
                : `Fold ${i + 1}: pick again from the training folds, then test: <code>${scores[i]}</code>.`);
        });
        const mean = (scores.reduce((a, b) => a + b, 0) / 5).toFixed(2);
        const result = chips("mean", [`model ${mean}`, "always no 0.63"], bad ? "is-out" : "is-done");
        push({}, stackHTML(shown(5), result), `The mean is <code>${mean}</code>. Always answering "no" scores <code>0.63</code>.`);
        push({}, result, bad
            ? "<b>Conclusion.</b> Noise looks like skill because the choice saw the test rows. The number is fast to get and worthless."
            : "<b>Conclusion.</b> Inside the pipeline, noise scores like noise. The price is repeating the selection in every fold.");
        return f;
    },
};
    }

    /* ---- 15. Cross-Validation & Hyper-Parameter Tuning */
    {
const KS15 = [1, 3, 5, 7, 9, 11, 15, 21, 31];
const FOLDS15 = [
    [0.567, 0.700, 0.700, 0.500, 0.700], [0.633, 0.700, 0.700, 0.467, 0.700], [0.600, 0.700, 0.600, 0.433, 0.733],
    [0.567, 0.700, 0.633, 0.467, 0.700], [0.633, 0.700, 0.633, 0.500, 0.800], [0.633, 0.733, 0.667, 0.533, 0.767],
    [0.667, 0.767, 0.667, 0.567, 0.833], [0.633, 0.600, 0.600, 0.467, 0.733], [0.567, 0.567, 0.633, 0.533, 0.600],
];
const MEAN15 = [0.633, 0.640, 0.613, 0.613, 0.653, 0.667, 0.700, 0.607, 0.580];

VIZ["ml15-grid-search"] = {
    title: "Grid search over k for kNN: 9 candidates, 5 folds each",
    legend: [["lg-act", "candidate being scored"], ["lg-done", "best mean so far"], ["lg-cmp", "scored"]],
    build() {
        const table = (row, best) => {
            const rows = [["k", "fold 1", "fold 2", "fold 3", "fold 4", "fold 5", "mean"]];
            const marks = {};
            for (let c = 0; c < 7; c++) marks[`0,${c}`] = "is-head";
            KS15.forEach((k, i) => {
                rows.push(i <= row ? [String(k), ...FOLDS15[i].map((v) => v.toFixed(3)), MEAN15[i].toFixed(3)] : [String(k), "", "", "", "", "", ""]);
                for (let c = 0; c < 7; c++) if (i <= row) marks[`${i + 1},${c}`] = i === best ? "is-done" : i === row ? "is-act" : "is-cmp";
            });
            return dataGridHTML(rows, marks);
        };
        const frames = [{ stage: stackHTML(table(-1, -1), rowHTML("fits done", ["0 of 45"])), note: "The grid lists 9 values of <code>n_neighbors</code>. Each is scored on the same 5 folds of the 150 training flats. The test flats are not used." }];
        let best = 0;
        KS15.forEach((k, i) => {
            const isNew = i === 0 || MEAN15[i] > MEAN15[best];
            if (isNew) best = i;
            frames.push({
                stage: stackHTML(table(i, best), rowHTML("fits done", [`${5 * (i + 1)} of 45`]), rowHTML("best so far", [{ t: `k = ${KS15[best]} (${MEAN15[best].toFixed(3)})`, c: "is-done" }])),
                note: `<code>k = ${k}</code>: five fits, mean accuracy <code>${MEAN15[i].toFixed(3)}</code>. ${isNew ? "This is the best mean so far." : `The best stays <code>k = ${KS15[best]}</code>.`}`,
            });
        });
        frames.push({
            stage: stackHTML(table(9, 6), rowHTML("refit", [{ t: "k = 15 on all 150 flats", c: "is-done" }]), rowHTML("test, once", [{ t: "accuracy 0.68", c: "is-act" }])),
            note: "<b>Conclusion.</b> <code>refit</code> trains <code>k = 15</code> on all training flats and the test set is read once: <code>0.68</code>. The price was 45 fits plus 1.",
        });
        return frames;
    },
};

VIZ["ml15-q1-folds"] = {
    title: "4-fold cross-validation of the rent line on eight flats",
    options: [{ value: "hand", label: "By hand" }, { value: "lib", label: "cross_val_score" }],
    legend: [["lg-act", "held out"], ["lg-cmp", "used to fit"], ["lg-done", "fold finished"]],
    build(opt = "hand") {
        const areas = [30, 45, 50, 62, 70, 85, 100, 120], rents = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
        const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
        const folds = [0, 1, 2, 3].map((k) => {
            const held = [2 * k, 2 * k + 1];
            const train = [...areas.keys()].filter((i) => !held.includes(i));
            const mx = mean(train.map((i) => areas[i])), my = mean(train.map((i) => rents[i]));
            const w = train.reduce((s, i) => s + (areas[i] - mx) * (rents[i] - my), 0) / train.reduce((s, i) => s + (areas[i] - mx) ** 2, 0);
            const b = my - w * mx;
            return { held, w, b, mae: mean(held.map((i) => Math.abs(rents[i] - b - w * areas[i]))) };
        });
        const stage = (k, fitted, done, ...extra) => {
            const f = folds[k];
            const marks = {};
            areas.forEach((_, i) => { marks[i] = k < 0 ? "is-cmp" : f && f.held.includes(i) ? "is-active" : "is-cmp"; });
            const lines = fitted && f ? [{ x1: 20, y1: f.b + f.w * 20, x2: 130, y2: f.b + f.w * 130, s: "e-act" }] : [];
            const chart = chartHTML({
                w: 520, h: 230, x: [20, 130], y: [500, 1700], xlabel: "area in m2", ylabel: "rent in EUR", xticks: [30, 60, 90, 120], yticks: [700, 1100, 1500],
                lines, points: areas.map((x, i) => ({ x, y: rents[i], s: f && f.held.includes(i) ? "n-act" : "n-cmp" })),
            });
            const maes = folds.map((g, i) => (i < done ? { t: `fold ${i + 1}: ${g.mae.toFixed(1)}`, c: "is-done" } : `fold ${i + 1}: ?`));
            return stackHTML(chart, cellsHTML(areas, marks), rowHTML("MAE", maes), ...extra);
        };
        const frames = [{ stage: stage(-1, false, 0), note: opt === "hand" ? "Eight flats, sorted by area, cut into four blocks of two. Each block is held out once." : "<code>KFold(4)</code> does not shuffle, so it cuts the eight rows into four blocks in file order." }];
        folds.forEach((f, k) => {
            frames.push({ stage: stage(k, false, k), note: `Fold ${k + 1}: hold out the flats of <code>${areas[f.held[0]]}</code> and <code>${areas[f.held[1]]}</code> m2. Six flats remain for fitting.` });
            frames.push({ stage: stage(k, true, k + 1), note: opt === "hand" ? `Fit on the six: <code>rent = ${f.b.toFixed(1)} + ${f.w.toFixed(2)} × area</code>. Mean miss on the two held-out flats: <code>${f.mae.toFixed(1)}</code>.` : `<code>cross_val_score</code> fits a fresh copy and records <code>${(-f.mae).toFixed(1)}</code>, the negative MAE of this fold.` });
        });
        frames.push({ stage: stage(-1, false, 4, rowHTML("mean", [{ t: `${mean(folds.map((f) => f.mae)).toFixed(1)} EUR`, c: "is-done" }])), note: `<b>Conclusion.</b> Mean MAE <code>${mean(folds.map((f) => f.mae)).toFixed(1)}</code> EUR from 4 fits. The folds differ a lot (55.0 to 117.1), so one split could have told either story.` });
        return frames;
    },
};

VIZ["ml15-q2-leak"] = {
    title: "Choosing k: with the test flats or with folds of the training flats",
    options: [{ value: "leak", label: "Pick by test score" }, { value: "cv", label: "Search with CV" }],
    legend: [["lg-act", "being scored"], ["lg-done", "chosen on CV"], ["lg-out", "leaked choice"]],
    build(opt = "leak") {
        const ks = [1, 5, 6, 15, 21, 31];
        const test = { 1: 0.56, 5: 0.60, 6: 0.72, 15: 0.68, 21: 0.70, 31: 0.66 };
        const cv = { 1: 0.633, 5: 0.613, 6: 0.647, 15: 0.700, 21: 0.607, 31: 0.580 };
        const leak = opt === "leak";
        const src = leak ? test : cv;
        const winner = leak ? 6 : 15;
        const panes = (n, chosen, extra) => stackHTML(
            panesHTML([
                { title: "training flats (150)", items: [{ text: leak ? "fit each k" : "5-fold scoring", cls: n < ks.length && !leak ? "is-act" : "" }] },
                { title: "test flats (50)", items: [{ text: leak ? (chosen ? "choose + report" : "score each k") : (extra ? "read once" : "sealed"), cls: leak ? (chosen ? "is-out" : "is-act") : extra ? "is-done" : "is-ghost" }] },
            ]),
            rowHTML(leak ? "test score" : "CV mean", ks.map((k, i) => ({ t: `k=${k}: ${i < n ? src[k].toFixed(leak ? 2 : 3) : "?"}`, c: chosen && k === winner ? (leak ? "is-out" : "is-done") : i === n - 1 && !chosen ? "is-act" : "" }))),
            extra ? rowHTML("result", extra) : "");
        const frames = [{ stage: panes(0, false), note: `The code tries 40 values of <code>k</code>; six of them are shown here. ${leak ? "Each model is scored on the 50 test flats." : "Each is scored on folds of the training flats only."}` }];
        ks.forEach((k, i) => frames.push({ stage: panes(i + 1, false), note: `<code>k = ${k}</code>: ${leak ? "test accuracy" : "mean accuracy of 5 folds"} <code>${src[k].toFixed(leak ? 2 : 3)}</code>.` }));
        frames.push({ stage: panes(6, true), note: `The highest is <code>k = ${winner}</code>. ${leak ? "It ties with k = 8 and 9, and won because these 50 flats favour it." : "The test flats have not been looked at yet."}` });
        if (leak) {
            frames.push({ stage: panes(6, true, [{ t: "reported 0.72", c: "is-out" }]), note: "The report says <code>0.72</code>. That number was used to choose, so it is no longer a test." });
            frames.push({ stage: panes(6, true, [{ t: "reported 0.72", c: "is-out" }, { t: "5000 new flats 0.641", c: "is-act" }]), note: "<b>Conclusion.</b> New flats get <code>0.641</code>, about 8 points below the promise. Never choose with the test set." });
        } else {
            frames.push({ stage: panes(6, true, [{ t: "test 0.680", c: "is-done" }]), note: "Refit <code>k = 15</code> on all 150 training flats, then read the test set once: <code>0.680</code>." });
            frames.push({ stage: panes(6, true, [{ t: "test 0.680", c: "is-done" }, { t: "5000 new flats 0.645", c: "is-act" }]), note: "<b>Conclusion.</b> New flats get <code>0.645</code>, near the report. The model is weak, but you know it. The search cost 200 fits plus 1." });
        }
        return frames;
    },
};
    }

    /* ---- 16. Clustering with k-Means */
    {
const SIX = [[6, 3], [7, 3], [11, 5], [10, 6], [14, 9], [13, 10]];
const NAMES = ["A", "B", "C", "D", "E", "F"];
const GS = ["n-act", "n-done", "n-cmp"];
const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const nearest = (p, cs) => cs.reduce((best, c, i) => (d2(p, c) < d2(p, cs[best]) ? i : best), 0);
const meanOf = (rows) => [0, 1].map((j) => rows.reduce((s, r) => s + r[j], 0) / rows.length);
const fmt = (v) => String(Math.round(v * 100) / 100);
const pair = (c) => `(${fmt(c[0])}, ${fmt(c[1])})`;

/* The six renters with their group colour and the centres drawn as crosses */
const sixChart = (labels, centres, mark = -1) => {
    const lines = [];
    centres.forEach(([x, y]) => {
        lines.push({ x1: x - 0.3, y1: y - 0.45, x2: x + 0.3, y2: y + 0.45, s: "e-act" });
        lines.push({ x1: x - 0.3, y1: y + 0.45, x2: x + 0.3, y2: y - 0.45, s: "e-act" });
    });
    return chartHTML({
        w: 520, h: 300, x: [4, 16], y: [1, 12], xlabel: "budget (100 EUR)", ylabel: "wanted area (10 m2)",
        xticks: [4, 6, 8, 10, 12, 14, 16], yticks: [2, 4, 6, 8, 10, 12], lines,
        points: SIX.map(([x, y], i) => ({ x, y, s: labels[i] < 0 ? "n-idle" : GS[labels[i]], r: i === mark ? 10 : 7 })),
        caps: SIX.map(([x, y], i) => ({ x: x - 0.15, y: y + 0.75, text: NAMES[i], anchor: "middle" })),
    });
};
const centreRow = (centres, inertia) => rowHTML("centres", centres.map((c, k) => `c${k + 1} ${pair(c)}`).concat(inertia === undefined ? [] : [{ t: `inertia ${fmt(inertia)}`, c: "is-act" }]));
const inertiaOf = (labels, centres) => SIX.reduce((s, p, i) => s + d2(p, centres[labels[i]]), 0);

/* Run k-means on the six renters and record one frame per step */
const sixRun = (start) => {
    let centres = start.map((i) => SIX[i].slice());
    let labels = SIX.map(() => -1);
    const frames = [];
    const push = (note, mark) => frames.push({ stage: stackHTML(sixChart(labels, centres, mark), centreRow(centres, labels[0] < 0 ? undefined : inertiaOf(labels, centres))), note });
    push(`Six renters, <code>k = ${start.length}</code>. The start centres (crosses) sit on renters <code>${start.map((i) => NAMES[i]).join(", ")}</code>.`);
    for (let pass = 1; pass < 8; pass++) {
        const next = SIX.map((p) => nearest(p, centres));
        const changed = NAMES.filter((_, i) => next[i] !== labels[i]);
        if (!changed.length) {
            push(`Pass ${pass}, assign: nobody changes group. The loop stops.`);
            frames[frames.length - 1].stage += rowHTML("state", [{ t: "no change: stop", c: "is-done" }]);
            break;
        }
        labels = next;
        push(`Pass ${pass}, <b>assign</b>: each renter takes the colour of the nearest cross. Changed: <code>${changed.join(", ")}</code>.`);
        centres = centres.map((c, k) => meanOf(SIX.filter((_, i) => labels[i] === k)));
        push(`Pass ${pass}, <b>move</b>: each cross goes to the mean of its group: <code>${centres.map(pair).join(" ")}</code>.`);
    }
    return { frames, labels, centres };
};

VIZ["ml16-lloyd"] = {
    title: "Three centres walk into three groups of renters",
    legend: [["lg-act", "group 1"], ["lg-done", "group 2"], ["lg-cmp", "group 3"]],
    build() {
        const P = [[1384.1, 90.5], [460.2, 23.2], [1045.2, 57.1], [1099.1, 60], [1098.5, 41.8], [1379.3, 88.2], [1318.1, 94.7], [700.9, 29.6], [1374, 90.9], [589.2, 35.8], [556.6, 32.9], [1105.7, 53.3], [653, 24.9], [491.7, 35.2], [1506.7, 96.6], [1309.7, 94.7], [1331.6, 100.1], [1027, 58.1], [1061.1, 52.7], [1407.7, 85.4], [1292.9, 95], [1403.9, 84.9], [1504.9, 90.3], [607.4, 24.4], [611.5, 43.5], [1053, 48.7], [609.2, 20.8], [600.1, 31.8], [451, 35.1], [1423.6, 88.7]];
        const stats = [0, 1].map((j) => {
            const m = P.reduce((s, p) => s + p[j], 0) / P.length;
            return [m, Math.sqrt(P.reduce((s, p) => s + (p[j] - m) ** 2, 0) / P.length)];
        });
        const Z = P.map((p) => p.map((v, j) => (v - stats[j][0]) / stats[j][1]));
        const raw = (c) => c.map((v, j) => v * stats[j][1] + stats[j][0]);
        let centres = [1, 3, 24].map((i) => Z[i]);
        let labels = Z.map(() => -1);
        const frames = [];
        const inertia = () => Z.reduce((s, p, i) => s + d2(p, centres[labels[i]]), 0);
        const draw = (note) => {
            const lines = [];
            centres.map(raw).forEach(([x, y]) => {
                lines.push({ x1: x - 30, y1: y - 4, x2: x + 30, y2: y + 4, s: "e-act" });
                lines.push({ x1: x - 30, y1: y + 4, x2: x + 30, y2: y - 4, s: "e-act" });
            });
            const chart = chartHTML({
                w: 540, h: 310, x: [400, 1600], y: [10, 110], xlabel: "budget in EUR", ylabel: "wanted area in m2",
                xticks: [400, 700, 1000, 1300, 1600], yticks: [20, 40, 60, 80, 100], lines,
                points: P.map(([x, y], i) => ({ x, y, s: labels[i] < 0 ? "n-idle" : GS[labels[i]], r: 5 })),
            });
            const sizes = [0, 1, 2].map((k) => labels.filter((l) => l === k).length);
            const chips = labels[0] < 0 ? ["not assigned yet"] : [`sizes ${sizes.join(" / ")}`, { t: `inertia ${inertia().toFixed(1)}`, c: "is-act" }];
            frames.push({ stage: stackHTML(chart, rowHTML("now", chips)), note });
        };
        draw("30 renters. Three start centres (crosses): two among the small budgets, one in the middle. The distances use scaled features; the axes show euros and m2.");
        for (let pass = 1; pass < 12; pass++) {
            const next = Z.map((p) => nearest(p, centres));
            const moved = next.filter((l, i) => l !== labels[i]).length;
            if (!moved) break;
            labels = next;
            draw(`Pass ${pass}, <b>assign</b>: each renter joins the nearest cross. <code>${moved}</code> renters changed group. Inertia <code>${inertia().toFixed(1)}</code>.`);
            centres = centres.map((c, k) => meanOf(Z.filter((_, i) => labels[i] === k)));
            draw(`Pass ${pass}, <b>move</b>: each cross goes to the mean of its renters. Inertia falls to <code>${inertia().toFixed(1)}</code>.`);
        }
        draw(`<b>Conclusion.</b> No renter wants to switch, so the loop stops at inertia <code>${inertia().toFixed(1)}</code>. Both steps only ever lower it, but a different start could stop elsewhere.`);
        frames[frames.length - 1].stage += rowHTML("state", [{ t: "stopped", c: "is-done" }]);
        return frames;
    },
};

VIZ["ml16-q1-by-hand"] = {
    title: "k = 2 on six renters, step by step",
    legend: [["lg-act", "group 1"], ["lg-done", "group 2"]],
    build() {
        const { frames, labels, centres } = sixRun([0, 1]);
        const terms = SIX.map((p, i) => d2(p, centres[labels[i]]));
        frames.push({ stage: stackHTML(sixChart(labels, centres), rowHTML("squared", terms.map((t, i) => `${NAMES[i]} ${fmt(t)}`)), rowHTML("total", [{ t: `inertia ${fmt(inertiaOf(labels, centres))}`, c: "is-done" }])), note: "Add the squared distance of every renter to its own centre. This sum is the inertia." });
        frames.push({ stage: stackHTML(sixChart(labels, centres), rowHTML("group 1", ["A", "B"]), rowHTML("group 2", ["C", "D", "E", "F"])), note: `<b>Conclusion.</b> Groups <code>AB</code> and <code>CDEF</code>, inertia <code>${fmt(inertiaOf(labels, centres))}</code>. Renter B started as a centre of the other group and still moved: the start is only a first guess.` });
        return frames;
    },
};

VIZ["ml16-q2-starts"] = {
    title: "Same renters, same k, two different starts",
    legend: [["lg-act", "group 1"], ["lg-done", "group 2"], ["lg-cmp", "group 3"]],
    options: [{ value: "bad", label: "Start A, B, C" }, { value: "good", label: "Start A, C, E" }],
    build(opt = "bad") {
        const { frames, labels, centres } = sixRun(opt === "good" ? [0, 2, 4] : [0, 1, 2]);
        const total = fmt(inertiaOf(labels, centres));
        const terms = SIX.map((p, i) => d2(p, centres[labels[i]]));
        frames.push({ stage: stackHTML(sixChart(labels, centres), rowHTML("squared", terms.map((t, i) => ({ t: `${NAMES[i]} ${fmt(t)}`, c: t > 5 ? "is-out" : "" }))), rowHTML("total", [{ t: `inertia ${total}`, c: opt === "good" ? "is-done" : "is-out" }])), note: opt === "good" ? "Every renter is close to its own centre." : "C, D, E and F share one centre and all sit far from it." });
        frames.push({
            stage: stackHTML(sixChart(labels, centres), rowHTML("compare", [{ t: "start A,B,C: 27", c: opt === "bad" ? "is-out" : "" }, { t: "start A,C,E: 2.5", c: opt === "good" ? "is-done" : "" }])),
            note: opt === "good"
                ? "<b>Conclusion.</b> Inertia <code>2.5</code>: three pairs. Run several starts and keep the lowest inertia. It costs more time and protects against bad luck."
                : "<b>Conclusion.</b> The loop stopped at inertia <code>27</code>, a local minimum. No step can improve it, yet another start reaches <code>2.5</code>. One run is not enough.",
        });
        return frames;
    },
};
    }

    /* ---- 17. Dimensionality Reduction with PCA */
    {
const AREA17 = [30, 45, 50, 62, 70, 85, 100, 120];
const ROOMS17 = [1, 2, 2, 2, 3, 3, 4, 4];
const mean17 = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const scale17 = (a) => {
    const m = mean17(a), sd = Math.sqrt(mean17(a.map((v) => (v - m) ** 2)));
    return a.map((v) => (v - m) / sd);
};
const ZA17 = scale17(AREA17), ZR17 = scale17(ROOMS17);

/* Square chart: equal pixels per unit on both axes, so right angles look right. */
const axis17 = (deg, { drop = false, second = false, flat = false } = {}) => {
    const t = (deg * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
    const scores = ZA17.map((x, i) => x * c + ZR17[i] * s);
    const lines = [{ x1: -2.3 * c, y1: -2.3 * s, x2: 2.3 * c, y2: 2.3 * s, s: "e-act" }];
    if (second) lines.push({ x1: 1.1 * s, y1: -1.1 * c, x2: -1.1 * s, y2: 1.1 * c, s: "e-done" });
    if (drop) scores.forEach((v, i) => lines.push({ x1: ZA17[i], y1: ZR17[i], x2: v * c, y2: v * s, s: "e-idle", dash: true }));
    const points = flat ? [] : ZA17.map((x, i) => ({ x, y: ZR17[i], s: "n-cmp" }));
    if (drop || flat) scores.forEach((v) => points.push({ x: v * c, y: v * s, s: "n-act", r: 4 }));
    return chartHTML({ w: 368, h: 370, x: [-2.4, 2.4], y: [-2.4, 2.4], xlabel: "area, scaled", ylabel: "rooms, scaled", xticks: [-2, -1, 0, 1, 2], yticks: [-2, -1, 0, 1, 2], lines, points });
};
const spread17 = (deg) => mean17(ZA17.map((x, i) => (x * Math.cos((deg * Math.PI) / 180) + ZR17[i] * Math.sin((deg * Math.PI) / 180)) ** 2));

VIZ["ml17-turn-axis"] = {
    title: "Turning an axis through eight flats until their spread on it is largest",
    legend: [["lg-cmp", "flat"], ["lg-act", "axis and positions on it"], ["lg-done", "second axis"]],
    build() {
        const chips = (deg) => rowHTML("on the axis", [{ t: `angle ${deg}°` }, { t: `variance ${spread17(deg).toFixed(2)}`, c: "is-act" }, { t: `share ${Math.round((spread17(deg) / 2) * 100)}%`, c: "is-done" }]);
        const frame = (deg, note, opts = { drop: true }) => ({ stage: stackHTML(axis17(deg, opts), chips(deg)), note });
        return [
            { stage: stackHTML(axis17(0, {}), rowHTML("data", [{ t: "8 flats" }, { t: "total variance 2.00" }])), note: "Eight flats, with area and rooms scaled. Each column has variance <code>1</code>, so the total is <code>2</code>. The orange line is a trial axis." },
            frame(0, `Axis flat along area. Each flat drops straight onto it. The variance of the dots on the axis is <code>${spread17(0).toFixed(2)}</code>: half of the total.`),
            frame(20, `Turn the axis to 20°. The dots on it spread further apart: variance <code>${spread17(20).toFixed(2)}</code>.`),
            frame(45, `At 45° the variance is <code>${spread17(45).toFixed(2)}</code>, the largest possible here. This direction is <b>component 1</b>.`),
            frame(70, `Turn further, to 70°. The spread shrinks again to <code>${spread17(70).toFixed(2)}</code>.`),
            frame(135, `At 135°, across the cloud, the dots almost pile up: <code>${spread17(135).toFixed(2)}</code>. This is the worst direction.`),
            frame(45, "Go back to 45°. Component 2 must be at a right angle to it (green). It gets what is left: <code>2.00 − 1.96 = 0.04</code>.", { second: true, drop: true }),
            frame(45, "Drop component 2. Each flat keeps one number: its position on the orange axis. These are the <b>scores</b>.", { flat: true }),
            frame(45, "<b>Conclusion.</b> PCA picks the direction with the largest spread. One column now holds <code>98%</code> of the variance; the other <code>2%</code> is given up.", { drop: true }),
        ];
    },
};

VIZ["ml17-q1-by-hand"] = {
    title: "Building one size score for eight flats",
    legend: [["lg-act", "current step"], ["lg-done", "finished"]],
    build() {
        const score = ZA17.map((x, i) => (x + ZR17[i]) / Math.SQRT2);
        const table = (cols, rows, active) => {
            const grid = [["flat", "area", "rooms", "z area", "z rooms", "score"]];
            const marks = {};
            grid[0].forEach((_, c) => (marks[`0,${c}`] = "is-head"));
            AREA17.forEach((a, i) => {
                const full = [i + 1, a, ROOMS17[i], ZA17[i].toFixed(2), ZR17[i].toFixed(2), score[i].toFixed(2)];
                grid.push(full.map((v, c) => (c < 3 || c < cols || (c === cols && i < rows) ? v : "")));
                if (cols === active && i < rows) marks[`${i + 1},${cols}`] = "is-act";
                for (let c = 3; c < cols; c++) marks[`${i + 1},${c}`] = "is-done";
            });
            return dataGridHTML(grid, marks);
        };
        const info = (items) => rowHTML("result", items);
        const f = (cols, rows, items, note) => ({ stage: stackHTML(table(cols, rows, cols), info(items)), note });
        const r = mean17(ZA17.map((v, i) => v * ZR17[i]));
        return [
            f(3, 0, [{ t: "not scaled yet" }], "Eight flats with two size columns. Goal: one number per flat."),
            f(3, 8, [{ t: "mean 70.25 m2" }, { t: "std 28.09" }], "Scale area: subtract <code>70.25</code>, divide by <code>28.09</code>."),
            f(4, 8, [{ t: "mean 2.625 rooms" }, { t: "std 0.99" }], "Scale rooms the same way: subtract <code>2.625</code>, divide by <code>0.99</code>."),
            f(5, 0, [{ t: `r = ${r.toFixed(3)}`, c: "is-act" }], `Average the products of the two scaled columns: <code>r = ${r.toFixed(3)}</code>. The columns rise together.`),
            f(5, 0, [{ t: "direction (0.707, 0.707)", c: "is-act" }], "With <code>r</code> above 0, the first axis is the diagonal. Each column gets weight <code>0.707</code>."),
            f(5, 1, [{ t: `(${ZA17[0].toFixed(2)} + ${ZR17[0].toFixed(2)}) × 0.707 = ${score[0].toFixed(2)}`, c: "is-act" }], `Flat 1 is small on both, so its score is strongly negative: <code>${score[0].toFixed(2)}</code>.`),
            f(5, 4, [{ t: "flats 1 to 4: below average" }], "Flats 2 to 4 are below average on both columns."),
            f(5, 8, [{ t: `flat 8 score ${score[7].toFixed(2)}`, c: "is-act" }], `Flats 5 to 8 score above 0. The largest flat gets <code>${score[7].toFixed(2)}</code>.`),
            f(6, 0, [{ t: `(1 + ${r.toFixed(3)}) / 2 = ${((1 + r) / 2).toFixed(3)}`, c: "is-done" }], "<b>Conclusion.</b> One score keeps <code>97.9%</code> of the variance. The price: it is no longer in m2 or rooms."),
        ];
    },
};

VIZ["ml17-q2-scaling"] = {
    title: "The same renter table with and without scaling",
    legend: [["lg-act", "current step"], ["lg-done", "fair result"], ["lg-out", "misleading"]],
    options: [{ value: "raw", label: "Raw columns" }, { value: "scaled", label: "Scaled first" }],
    build(opt = "raw") {
        const raw = opt === "raw";
        const cols = ["budget", "area", "distance"];
        const std = raw ? [345.9, 27.2, 2.6] : [1, 1, 1];
        const w = raw ? [0.997, 0.072, 0.005] : [0.573, 0.604, 0.555];
        const share = raw ? [99.9, 0.1, 0] : [88.2, 10.1, 1.7];
        const good = raw ? "is-out" : "is-done";
        const bars = (vals, marks) => barsHTML(vals, marks);
        const row = (label, vals, c = {}) => rowHTML(label, vals.map((v, i) => ({ t: `${cols[i]} ${v}`, c: c[i] || "" })));
        const pct = (vals, marks = {}) => rowHTML("share", vals.map((v, i) => ({ t: `PC${i + 1} ${v}%`, c: marks[i] || "" })));
        const f = (stage, note) => ({ stage, note });
        return [
            f(row("columns", ["EUR", "m2", "km"]), "150 renters, three columns in three different units."),
            f(stackHTML(row("std dev", std), bars(std, { 0: raw ? "is-out" : "is-done", 1: raw ? "" : "is-done", 2: raw ? "" : "is-done" })),
                raw ? "Raw standard deviations: <code>345.9</code>, <code>27.2</code>, <code>2.6</code>. Euros are simply big numbers." : "After <code>StandardScaler</code>, each column has standard deviation <code>1</code>. No unit is favoured."),
            f(stackHTML(row("std dev", std), row("PC1 weight", ["?", "?", "?"], { 0: "is-act", 1: "is-act", 2: "is-act" })),
                "PCA now looks for the direction with the largest variance."),
            f(stackHTML(row("PC1 weight", w, raw ? { 0: "is-act" } : { 0: "is-act", 1: "is-act", 2: "is-act" }), bars(w, { 0: "is-act" })),
                raw ? "The first component is almost only budget: weight <code>0.997</code>." : "The first component uses all three: <code>0.573</code>, <code>0.604</code>, <code>0.555</code>."),
            f(stackHTML(row("PC1 weight", w), pct(share, { 0: good })),
                raw ? "Its share is <code>99.9%</code>. That looks like a great compression." : "Its share is <code>88.2%</code>. The second adds <code>10.1%</code>."),
            f(stackHTML(pct(share, { 0: good }), bars(share, { 0: good })),
                raw ? "But the other two columns have nearly vanished. Their variation is small only because of their units." : "Two components together hold <code>98.3%</code>, enough for an honest scatter plot."),
            f(stackHTML(row("PC1 weight", w, { 0: good }), pct(share, { 0: good }), rowHTML("verdict", [{ t: raw ? "a budget column in disguise" : "one broad renter size", c: good }])),
                raw ? "<b>Conclusion.</b> The <code>99.9%</code> describes the unit of budget, not the renters. Scale before PCA." : "<b>Conclusion.</b> Renters differ mostly in one way, with <code>88%</code> of the variance. A smaller number, but a true one."),
        ];
    },
};

VIZ["ml17-q3-threshold"] = {
    title: "Rent error as more components are kept",
    legend: [["lg-act", "current"], ["lg-out", "chosen by the 90% rule"], ["lg-done", "chosen by cross-validation"]],
    build() {
        const cv = [107.5, 79.8, 75.1, 74.4, 74.1, 73.9, 69.1];
        const cum = [64.7, 79.8, 93.4, 97.4, 98.9, 99.7, 100];
        const view = (k, marks, extra) => stackHTML(
            barsHTML(cv.slice(0, k), marks),
            rowHTML("kept", [{ t: `${k} component${k > 1 ? "s" : ""}` }, { t: `variance ${cum[k - 1]}%` }, { t: `CV MAE ${cv[k - 1]} EUR`, c: "is-act" }, ...extra]));
        const notes = [
            "One component is mostly size. Cross-validated error: <code>107.5</code> EUR.",
            "Two components add distance and age. The error falls to <code>79.8</code>.",
            "Three pass 90% of the variance. The error is <code>75.1</code>, and the threshold rule stops here.",
            "Four: <code>74.4</code> EUR.",
            "Five: <code>74.1</code> EUR.",
            "Six: <code>73.9</code> EUR. Only 0.3% of the variance is still unused.",
            "Seven: <code>69.1</code> EUR. The last, tiny component lowers the error by almost 5 EUR.",
        ];
        const frames = [{ stage: rowHTML("columns", ["area", "rooms", "windows", "radiators", "walls", "distance", "age"]), note: "Seven columns. Five of them describe size. Bars will show the rent error in EUR: lower is better." }];
        notes.forEach((note, i) => frames.push({ stage: view(i + 1, { [i]: i === 2 ? "is-out" : i === 6 ? "is-done" : "is-act" }, []), note }));
        frames.push({ stage: view(7, { 2: "is-out", 6: "is-done" }, [{ t: "remove PCA", c: "is-done" }]), note: "<b>Conclusion.</b> Variance is not usefulness. Tune <code>n_components</code> on the target score. Here all 7 win, so PCA is not needed." });
        return frames;
    },
};
    }

    /* ---- 19. Inside Least Squares: Normal Equation, SVD & Solvers */
    {
const AREA = [30, 45, 50, 62, 70, 85, 100, 120];
const RENT = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const meanOf = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const MX = meanOf(AREA), MY = meanOf(RENT);
const SXX = AREA.reduce((s, x) => s + (x - MX) ** 2, 0);
const SXY = AREA.reduce((s, x, i) => s + (x - MX) * (RENT[i] - MY), 0);
const SLOPE = SXY / SXX;
const SV = Math.sqrt(SXX);

const rawChart = (opts = {}) => chartHTML({
    w: 520, h: 270, x: [20, 130], y: [400, 1700], xlabel: "area in m2", ylabel: "rent in EUR",
    xticks: [30, 60, 90, 120], yticks: [600, 1000, 1400],
    points: AREA.map((x, i) => ({ x, y: RENT[i], s: opts.hi === i ? "n-act" : "n-cmp" })).concat(opts.mean ? [{ x: MX, y: MY, s: "n-act", r: 8, label: "means" }] : []),
    lines: opts.line ? [{ x1: 20, y1: MY + SLOPE * (20 - MX), x2: 130, y2: MY + SLOPE * (130 - MX), s: "e-done" }] : [],
});
const centred = (line = false, cls = "n-cmp") => chartHTML({
    w: 520, h: 270, x: [-50, 55], y: [-450, 500], xlabel: "area − mean", ylabel: "rent − mean",
    xticks: [-40, -20, 0, 20, 40], yticks: [-400, 0, 400],
    vlines: [{ x: 0 }], hlines: [{ y: 0 }],
    points: AREA.map((x, i) => ({ x: x - MX, y: RENT[i] - MY, s: cls })),
    lines: line ? [{ x1: -45, y1: -45 * SLOPE, x2: 52, y2: 52 * SLOPE, s: "e-done" }] : [],
});
const withRow = (pic, items) => stackHTML(pic, rowHTML("values", items));

VIZ["ml19-lstsq-steps"] = {
    title: "How lstsq finds the line through the eight flats",
    legend: [["lg-cmp", "flat"], ["lg-act", "current step"], ["lg-done", "kept or solved"], ["lg-out", "cut off"]],
    build() {
        const sv = SV.toFixed(2), uty = (SXY / SV).toFixed(2), w = SLOPE.toFixed(3), b = (MY - SLOPE * MX).toFixed(2);
        return [
            { stage: withRow(rawChart(), ["8 flats", "1 column"]), note: "Eight flats. We want the slope and intercept with the smallest sum of squared misses." },
            { stage: withRow(rawChart({ mean: true }), [{ t: `mean area ${MX}`, c: "is-act" }, { t: `mean rent ${MY}`, c: "is-act" }]), note: `Take the means: <code>${MX}</code> m2 and <code>${MY}</code> EUR. The best line always passes through this point.` },
            { stage: withRow(centred(), [{ t: "centred", c: "is-done" }]), note: "<b>Centre.</b> Subtract the means from every flat. The intercept drops out, so only the slope is left to find." },
            { stage: withRow(centred(false, "n-act"), [{ t: `singular value s = ${sv}`, c: "is-act" }]), note: `<b>SVD.</b> With one column the singular value is its length: <code>√${SXX} = ${sv}</code>. It measures the spread in this direction.` },
            { stage: withRow(centred(), [{ t: `s = ${sv}`, c: "is-done" }, { t: `cut-off ${(1e-6 * SV).toFixed(6)}`, c: "is-cmp" }, { t: "keep", c: "is-done" }]), note: `<b>Check.</b> A value below <code>tol × largest</code> is cut. Here the only value is the largest, so it stays: <code>rank_ = 1</code>.` },
            { stage: withRow(centred(), [{ t: `Uᵀy = ${uty}`, c: "is-act" }, { t: `s = ${sv}`, c: "is-done" }]), note: `<b>Project.</b> Measure how much of the centred rent points along that direction: <code>Uᵀy = ${SXY} / ${sv} = ${uty}</code>.` },
            { stage: withRow(centred(true), [{ t: `w = ${uty} / ${sv} = ${w}`, c: "is-done" }]), note: `<b>Divide.</b> <code>w = Uᵀy / s = ${w}</code> EUR per m2. No learning rate and no repeated steps.` },
            { stage: withRow(rawChart({ mean: true, line: true }), [{ t: `b = ${MY} − ${w} × ${MX} = ${b}`, c: "is-done" }]), note: `<b>Intercept.</b> Move back to real units: <code>b = ${b}</code>.` },
            { stage: withRow(rawChart({ line: true }), [{ t: "column 1: area" }, { t: "column 2: area again", c: "is-act" }]), note: "Now add an exact copy of the area column. The data cannot tell the two columns apart." },
            { stage: withRow(rawChart({ line: true }), [{ t: `s1 = ${(SV * Math.SQRT2).toFixed(2)}`, c: "is-done" }, { t: "s2 = 0", c: "is-out" }, { t: "rank_ = 1", c: "is-cmp" }]), note: "The second singular value is zero: there is no second direction. It is skipped instead of being divided by." },
            { stage: withRow(rawChart({ line: true }), [{ t: `w1 = ${(SLOPE / 2).toFixed(3)}`, c: "is-done" }, { t: `w2 = ${(SLOPE / 2).toFixed(3)}`, c: "is-done" }, { t: `sum ${w}`, c: "is-cmp" }]), note: `<b>Conclusion.</b> The shortest answer shares the slope equally and the line does not move. SVD solves what the data determines and leaves out the rest, without a warning: check <code>rank_</code>.` },
        ];
    },
};

VIZ["ml19-q1-weights"] = {
    title: "Flat 5 counts three times",
    legend: [["lg-act", "current step"], ["lg-done", "finished"], ["lg-cmp", "flat 5"]],
    options: [{ value: "hand", label: "Weighted sums" }, { value: "copies", label: "Repeated rows" }],
    build(opt = "hand") {
        const s = AREA.map((_, i) => (i === 4 ? 3 : 1));
        const n = s.reduce((a, v) => a + v, 0);
        const mx = AREA.reduce((a, x, i) => a + s[i] * x, 0) / n;
        const my = RENT.reduce((a, y, i) => a + s[i] * y, 0) / n;
        const sxx = AREA.reduce((a, x, i) => a + s[i] * (x - mx) ** 2, 0);
        const sxy = AREA.reduce((a, x, i) => a + s[i] * (x - mx) * (RENT[i] - my), 0);
        const w = sxy / sxx, b = my - w * mx;
        const rows = opt === "copies" ? [0, 1, 2, 3, 4, 4, 4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
        const table = (mark, extra = {}) => {
            const head = ["flat", ...rows.map((i) => String(i + 1))];
            const data = [head, ["area", ...rows.map((i) => AREA[i])], ["rent", ...rows.map((i) => RENT[i])]];
            if (opt === "hand") data.push(["weight", ...s]);
            const marks = { ...extra };
            data.forEach((r, y) => { marks[`${y},0`] = "is-head"; rows.forEach((i, x) => { if (i === 4 && mark) marks[`${y},${x + 1}`] = mark; }); });
            return dataGridHTML(data, marks);
        };
        const line = (show) => chartHTML({
            w: 520, h: 230, x: [20, 130], y: [500, 1700], xlabel: "area in m2", ylabel: "rent in EUR", xticks: [30, 60, 90, 120], yticks: [700, 1100, 1500],
            points: AREA.map((x, i) => ({ x, y: RENT[i], s: i === 4 ? "n-act" : "n-cmp", r: i === 4 ? 9 : 6 })),
            lines: [{ x1: 20, y1: 419.02 + 9.2132 * 20, x2: 130, y2: 419.02 + 9.2132 * 130, s: "e-idle", dash: true }].concat(show ? [{ x1: 20, y1: b + w * 20, x2: 130, y2: b + w * 130, s: "e-done" }] : []),
        });
        const view = (mark, chips, show = false) => stackHTML(table(mark), rowHTML("so far", chips), line(show));
        const c = (t, cls = "is-done") => ({ t, c: cls });
        const T = `${opt === "copies" ? "rows" : "total weight"} ${n}`;
        const MXT = `mean area ${mx.toFixed(1)}`, MYT = `mean rent ${my.toFixed(0)}`, XX = `Sxx ${sxx.toFixed(1)}`, XY = `Sxy ${sxy.toFixed(0)}`;
        return [
            { stage: view("is-cmp", [c("dashed = unweighted line", "is-cmp")]), note: opt === "copies" ? "Write flat 5 three times. The table grows from 8 to 10 rows." : "Flat 5 gets weight <code>3</code>. The dashed line is the unweighted fit, <code>419.0 + 9.213 × area</code>." },
            { stage: view("is-act", [c(T, "is-act")]), note: opt === "copies" ? `Count the rows: <code>${n}</code>.` : `Add the weights: <code>${n}</code>. This replaces the row count.` },
            { stage: view("is-act", [c(T), c(MXT, "is-act")]), note: `Mean area: <code>702 / ${n} = ${mx.toFixed(1)}</code>. Flat 5 is near the middle, so it barely moves.` },
            { stage: view("is-act", [c(T), c(MXT), c(MYT, "is-act")]), note: `Mean rent: <code>10830 / ${n} = ${my.toFixed(0)}</code>. The unweighted mean was 1066.25.` },
            { stage: view("", [c(MXT), c(MYT), c(XX, "is-act")]), note: `Sum the squared area distances: <code>${sxx.toFixed(1)}</code>.` },
            { stage: view("", [c(MXT), c(MYT), c(XX), c(XY, "is-act")]), note: `Sum the area distance times the rent distance: <code>${sxy.toFixed(0)}</code>.` },
            { stage: view("", [c(XX), c(XY), c(`slope ${w.toFixed(3)}`, "is-act")]), note: `Slope: <code>${sxy.toFixed(0)} / ${sxx.toFixed(1)} = ${w.toFixed(3)}</code>.` },
            { stage: view("", [c(`slope ${w.toFixed(3)}`), c(`intercept ${b.toFixed(1)}`, "is-act")], true), note: `Intercept: <code>${my.toFixed(0)} − ${w.toFixed(3)} × ${mx.toFixed(1)} = ${b.toFixed(1)}</code>. The green line is the new fit.` },
            { stage: view("is-done", [c(`70 m2 → ${(b + 70 * w).toFixed(0)} EUR`)], true), note: `<b>Conclusion.</b> The prediction rises from 1064 to <code>${(b + 70 * w).toFixed(0)}</code>. ${opt === "copies" ? "Repeating rows gives the same line, but costs memory." : "A weight gives the same line as repeated rows, without the copies."}` },
        ];
    },
};

const PAIRS = [[7, -12.0, 138.4], [0, -12.9, 148.4], [1, -17.5, 198.6], [2, -38.8, 427.4], [3, -15.9, 180.6]];
const plane = (count, extra = [], valley = true) => chartHTML({
    w: 520, h: 270, x: [-44, 16], y: [-60, 480], xlabel: "weight per sq ft", ylabel: "weight per m2",
    xticks: [-40, -30, -20, -10, 0], yticks: [0, 100, 200, 300, 400],
    hlines: [{ y: 0 }], vlines: [{ x: 0 }],
    lines: valley ? [{ x1: -42, y1: 10 + 10.7639 * 42, x2: 3, y2: 10 - 10.7639 * 3, s: "e-idle", dash: true }] : [],
    points: PAIRS.slice(0, count).map(([, x, y], i) => ({ x, y, s: i === count - 1 && !extra.length ? "n-act" : "n-cmp" })).concat(extra),
});

VIZ["ml19-q2-twins"] = {
    title: "Twin columns: area in m2 and in square feet",
    legend: [["lg-cmp", "earlier fit"], ["lg-act", "current fit"], ["lg-done", "stable answer"], ["lg-out", "wrong reading"]],
    options: [{ value: "read", label: "Read the weights" }, { value: "measure", label: "Measure collinearity" }, { value: "fix", label: "Drop or penalise" }],
    build(opt = "read") {
        const chips = (items) => rowHTML("", items);
        const c = (t, cls = "is-cmp") => ({ t, c: cls });
        if (opt === "measure") {
            const cols = (marks, vals) => dataGridHTML([["column", "VIF"], ["area_m2", vals[0]], ["area_sqft", vals[1]], ["distance_km", vals[2]]],
                { "0,0": "is-head", "0,1": "is-head", ...marks });
            return [
                { stage: stackHTML(cols({}, ["?", "?", "?"]), chips([c("3 columns, 200 flats")])), note: "Do not guess from the weights. Measure how much each column repeats the others." },
                { stage: stackHTML(cols({ "1,0": "is-act", "2,0": "is-act" }, ["?", "?", "?"]), chips([c("cond 14183", "is-act")])), note: "Condition number of the two centred area columns: <code>14183</code>. A perfect pair of unrelated, equally spread columns gives 1." },
                { stage: stackHTML(cols({ "1,0": "is-act", "1,1": "is-act" }, ["?", "?", "?"]), chips([c("regress area_m2 on the rest", "is-act")])), note: "VIF predicts one column from all the others. The better that works, the larger the VIF." },
                { stage: stackHTML(cols({ "1,1": "is-act" }, ["1709278.5", "?", "?"]), chips([c("rule of thumb: above 5 is trouble")])), note: "<code>area_m2</code>: VIF <code>1709278.5</code>. Square feet predict it almost exactly." },
                { stage: stackHTML(cols({ "2,1": "is-act" }, ["1709278.5", "1709279.8", "?"]), chips([c("rule of thumb: above 5 is trouble")])), note: "<code>area_sqft</code>: VIF <code>1709279.8</code>. The problem is the pair, not one bad column." },
                { stage: stackHTML(cols({ "3,1": "is-done" }, ["1709278.5", "1709279.8", "1.0"]), chips([c("distance is fine", "is-done")])), note: "<code>distance_km</code>: VIF <code>1.0</code>. Its weight can be trusted as far as the data goes." },
                { stage: stackHTML(cols({ "1,1": "is-out", "2,1": "is-out", "3,1": "is-done" }, ["1709278.5", "1709279.8", "1.0"]), chips([c("remove one twin", "is-act")])), note: "<b>Conclusion.</b> VIF and the condition number point at the twins. Remove one. The cost of the check is one regression per column." },
            ];
        }
        if (opt === "fix") {
            const drop = { x: 0, y: 9.7, s: "n-done", r: 8, label: "drop sq ft: 9.7" };
            const ridge = { x: 0.45, y: 4.85, s: "n-done", r: 8 };
            return [
                { stage: stackHTML(plane(5, [{ x: -12, y: 138.4, s: "n-out" }]), chips([c("5 samples, 5 different pairs")])), note: "Plain least squares: the pair moves with every sample of flats." },
                { stage: stackHTML(plane(5, [{ x: 0, y: 9.7, s: "n-act", r: 8, label: "(0, 9.7)" }]), chips([c("choose sq ft = 0", "is-act")])), note: "All good pairs lie on one line. Dropping <code>area_sqft</code> means: take the point where its weight is zero." },
                { stage: stackHTML(plane(5, [drop]), chips([c("9.7 EUR per m2", "is-done")])), note: "With one area column the weight is <code>9.7</code> EUR per m2, close to the true 10." },
                { stage: stackHTML(plane(5, [drop]), chips([c("both columns must stay?", "is-act"), c("scale them", "is-act")])), note: "If both columns must stay, standardise them so the penalty treats them alike." },
                { stage: stackHTML(plane(5, [drop, ridge]), chips([c("Ridge: 4.85 per m2", "is-done"), c("0.45 per sq ft", "is-done")])), note: "<code>Ridge(alpha=1.0)</code> picks the small pair <code>4.85</code> and <code>0.45</code>: a second green dot on the same line, right beside the drop point." },
                { stage: stackHTML(plane(5, [drop, ridge]), chips([c("4.85 + 10.76 × 0.45 = 9.7", "is-done")])), note: "<b>Conclusion.</b> Drop the twin when you can. Ridge keeps both and stays stable, at the price of a small bias." },
            ];
        }
        const frames = [{ stage: stackHTML(plane(0, [], false), chips([c("x = sq ft weight, y = m2 weight")])), note: "Each fit gives a pair of weights. Plot the pair as one point." }];
        PAIRS.forEach(([seed, x, y], i) => frames.push({
            stage: stackHTML(plane(i + 1, [], false), chips([c(`seed ${seed}`, "is-act"), c(`m2 ${y}`), c(`sq ft ${x}`)])),
            note: i === 0 ? `The reported fit: <code>${y}</code> per m2 and <code>${x}</code> per sq ft.` : `Another sample of 200 flats (seed ${seed}): <code>${y}</code> and <code>${x}</code>.`,
        }));
        frames.push({ stage: stackHTML(plane(5, [], true), chips([c("m2 + 10.76 × sq ft ≈ 10", "is-done")])), note: "All five points lie close to one line: the combined effect per m2 is about 10 every time." });
        frames.push({ stage: stackHTML(plane(5, [{ x: -12, y: 138.4, s: "n-out", r: 9, label: "138 per m2?" }], true), chips([c("do not report this", "is-out")])), note: "<b>Conclusion.</b> Only the combination is determined by the data. A single weight from twin columns says nothing about a flat." });
        return frames;
    },
};

VIZ["ml19-q3-units"] = {
    title: "Singular values against the cut-off",
    legend: [["lg-act", "current step"], ["lg-done", "kept"], ["lg-out", "cut off"], ["lg-cmp", "cut-off"]],
    options: [{ value: "raw", label: "Raw units" }, { value: "scaled", label: "Scaled first" }],
    build(opt = "raw") {
        const raw = opt === "raw";
        const s = raw ? ["44947", "0.00047"] : ["14.24", "14.04"];
        const cut = raw ? "0.045" : "0.0000142";
        const spread = raw ? ["0.000034", "3186"] : ["1", "1"];
        const table = (step, marks = {}) => dataGridHTML(
            [["column", raw ? "area, km²" : "area, scaled", raw ? "distance, m" : "distance, scaled"],
                ["spread (std)", step > 0 ? spread[0] : "?", step > 0 ? spread[1] : "?"]],
            { "0,0": "is-head", "1,0": "is-head", ...marks });
        const values = (step, verdict) => rowHTML("singular values", [
            { t: step > 1 ? `largest ${s[0]}` : "?", c: verdict ? "is-done" : step === 2 ? "is-act" : "" },
            { t: step > 1 ? `second ${s[1]}` : "?", c: verdict ? (raw ? "is-out" : "is-done") : step === 2 ? "is-act" : "" },
        ]);
        const rule = (step) => rowHTML("cut-off", [{ t: step > 2 ? `1e-6 × ${s[0]} = ${cut}` : "tol × largest", c: step > 2 ? "is-cmp" : "" }]);
        const out = (chips) => rowHTML("result", chips);
        const view = (step, verdict, chips, marks) => stackHTML(table(step, marks), values(step, verdict), rule(step), out(chips));
        const res = (t, c) => ({ t, c });
        const wait = [res("not solved yet", "")];
        const rank = raw ? res("rank_ = 1", "is-out") : res("rank_ = 2", "is-done");
        const r2 = raw ? res("R² 0.044", "is-out") : res("R² 0.941", "is-done");
        return [
            { stage: view(0, false, wait), note: raw ? "Area is stored in km², distance in metres. Both columns go in as they are." : "A <code>StandardScaler</code> runs first. The same two columns go in." },
            { stage: view(1, false, wait, { "1,1": "is-act", "1,2": "is-act" }), note: raw ? "The spreads differ by a factor of about 100 million." : "After scaling, both columns have spread <code>1</code>." },
            { stage: view(2, false, wait), note: `The SVD finds the singular values <code>${s[0]}</code> and <code>${s[1]}</code>.` },
            { stage: view(3, false, wait), note: `The cut-off is <code>tol × largest</code> = <code>${cut}</code>.` },
            { stage: view(3, true, [rank]), note: raw ? "<code>0.00047</code> is below <code>0.045</code>, so that direction counts as zero." : "Both values are far above the cut-off, so both directions are kept." },
            { stage: view(3, true, [rank, res(raw ? "area ignored" : "area used", raw ? "is-out" : "is-done")]), note: raw ? "The area column is, in effect, ignored. Its weight is almost zero." : "Area keeps a normal weight." },
            { stage: view(3, true, [rank, r2]), note: raw ? "<b>Conclusion.</b> R² is <code>0.044</code> with no warning. A tiny unit made real information look like noise: scale first, and check <code>rank_</code>." : "<b>Conclusion.</b> R² is <code>0.941</code>. Scaling costs one extra pass and makes the result independent of the units." },
        ];
    },
};
    }

    /* ---- 30. Gradient Boosting & HistGradientBoosting */
    {
const AREAS = [30, 45, 50, 62, 70, 85, 100, 120];
const RENTS = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const avg = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const rmseOf = (p) => Math.round(Math.sqrt(avg(RENTS.map((r, i) => (r - p[i]) ** 2))));
const bestStump = (res) => {
    let best = null;
    for (let k = 1; k < AREAS.length; k++) {
        const l = avg(res.slice(0, k)), r = avg(res.slice(k));
        const sse = res.reduce((s, v, i) => s + (v - (i < k ? l : r)) ** 2, 0);
        if (!best || sse < best.sse) best = { k, l, r, sse, t: (AREAS[k - 1] + AREAS[k]) / 2 };
    }
    return best;
};
const signed = (v) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(0);

/* the step function of a list of per-flat predictions */
const stepsOf = (pred, s) => {
    const pts = [[20, pred[0]]];
    for (let i = 1; i < 8; i++) {
        const mid = (AREAS[i - 1] + AREAS[i]) / 2;
        pts.push([mid, pred[i - 1]], [mid, pred[i]]);
    }
    pts.push([130, pred[7]]);
    return { pts, s };
};
const boostChart = (pred, { split, misses } = {}) => chartHTML({
    w: 540, h: 310, x: [20, 130], y: [600, 1600], xlabel: "area in m2", ylabel: "rent in EUR",
    xticks: [30, 50, 70, 100, 120], yticks: [700, 1000, 1300, 1600],
    curves: [stepsOf(pred, "e-act")],
    vlines: split ? [{ x: split, s: "e-act", label: `split ${split}` }] : [],
    lines: misses ? AREAS.map((a, i) => ({ x1: a, y1: pred[i], x2: a, y2: RENTS[i], s: "e-idle", dash: true })) : [],
    points: AREAS.map((a, i) => ({ x: a, y: RENTS[i], s: "n-cmp" })),
});

VIZ["ml30-boosting-rounds"] = {
    title: "Six rounds of boosting on the eight flats (stumps, learning_rate 0.5)",
    legend: [["lg-cmp", "flat"], ["lg-act", "sum of trees so far"]],
    build() {
        let pred = RENTS.map(() => avg(RENTS));
        const frames = [
            { stage: boostChart(pred), note: "Start: every flat gets the mean rent, <code>1066.25</code> EUR." },
            { stage: boostChart(pred, { misses: true }), note: `The dashed lines are the residuals. RMSE is <code>${rmseOf(pred)}</code>. The first tree will study these misses.` },
        ];
        for (let round = 1; round <= 6; round++) {
            const best = bestStump(RENTS.map((r, i) => r - pred[i]));
            if (round <= 2) frames.push({ stage: boostChart(pred, { split: best.t, misses: true }), note: `Round ${round}: the stump splits at <code>${best.t}</code> m2. Mean residual left <code>${signed(best.l)}</code>, right <code>${signed(best.r)}</code>.` });
            pred = pred.map((p, i) => p + 0.5 * (i < best.k ? best.l : best.r));
            frames.push({ stage: boostChart(pred, { misses: true }), note: `Add half of tree ${round}${round > 2 ? ` (split at <code>${best.t}</code>)` : ""}. RMSE falls to <code>${rmseOf(pred)}</code>.` });
        }
        frames.push({ stage: boostChart(pred), note: "<b>Conclusion.</b> A staircase that follows the flats, built from tiny steps. More rounds hug the points ever closer, including their noise, so stop using validation data." });
        return frames;
    },
};

VIZ["ml30-q1-two-rounds"] = {
    title: "Two rounds by hand, column by column",
    legend: [["lg-act", "being computed"], ["lg-done", "finished"], ["lg-cmp", "split side"]],
    build() {
        const f0 = RENTS.map(() => avg(RENTS));
        const r0 = RENTS.map((v, i) => v - f0[i]);
        const s1 = bestStump(r0);
        const f1 = f0.map((p, i) => p + 0.5 * (i < s1.k ? s1.l : s1.r));
        const r1 = RENTS.map((v, i) => v - f1[i]);
        const s2 = bestStump(r1);
        const f2 = f1.map((p, i) => p + 0.5 * (i < s2.k ? s2.l : s2.r));
        const rows = [
            ["area m2", ...AREAS], ["rent", ...RENTS], ["start", ...f0.map((v) => v.toFixed(0))],
            ["residual 0", ...r0.map(signed)], ["after 1", ...f1.map((v) => v.toFixed(0))],
            ["residual 1", ...r1.map(signed)], ["after 2", ...f2.map((v) => v.toFixed(0))],
        ];
        const table = (upto, marks = {}) => {
            const shown = rows.map((row, r) => (r <= upto ? row : [row[0], ...AREAS.map(() => "")]));
            const m = {};
            for (let c = 0; c <= 8; c++) m[`0,${c}`] = "is-head";
            return dataGridHTML(shown, Object.assign(m, marks));
        };
        const rowMarks = (r, cls) => Object.fromEntries(AREAS.map((_, i) => [`${r},${i + 1}`, cls]));
        const sides = (r, k) => Object.fromEntries(AREAS.map((_, i) => [`${r},${i + 1}`, i < k ? "is-cmp" : "is-act"]));
        const say = (text) => chipsHTML([text]);
        return [
            { stage: stackHTML(table(1), say("goal: predict rent from area")), note: "Eight flats. Each round adds one stump, scaled by <code>0.5</code>. Rounded values are shown." },
            { stage: stackHTML(table(2, rowMarks(2, "is-act")), say("mean rent 1066.25")), note: "Start with the mean rent for every flat: <code>1066.25</code>." },
            { stage: stackHTML(table(3, rowMarks(3, "is-act")), say("residual = rent − start")), note: "Residual 0 is what the start gets wrong. Small flats are negative, large flats positive." },
            { stage: stackHTML(table(3, sides(3, s1.k)), say("split: area <= 92.5")), note: `The best split is <code>92.5</code>. Six flats average <code>${s1.l.toFixed(2)}</code>, two average <code>${s1.r.toFixed(2)}</code>.` },
            { stage: stackHTML(table(4, rowMarks(4, "is-act")), say("add 0.5 × leaf value")), note: `New predictions: <code>998.12</code> and <code>1270.62</code>. RMSE is <code>${rmseOf(f1)}</code>.` },
            { stage: stackHTML(table(5, rowMarks(5, "is-act")), say("residual = rent − after 1")), note: "Compute the misses again, from the new predictions." },
            { stage: stackHTML(table(5, sides(5, s2.k)), say("split: area <= 66")), note: `Now the best split is <code>66</code>. The leaves average <code>${s2.l.toFixed(3)}</code> and <code>+${s2.r.toFixed(3)}</code>.` },
            { stage: stackHTML(table(6, rowMarks(6, "is-done")), say("three different values now")), note: `After round 2: <code>915.31</code>, <code>1080.94</code> and <code>1353.44</code>. RMSE is <code>${rmseOf(f2)}</code>.` },
            { stage: stackHTML(table(6, Object.assign(rowMarks(1, "is-cmp"), rowMarks(6, "is-done"))), say("same as scikit-learn")), note: "<b>Conclusion.</b> Each tree only explains what is left over. Both scikit-learn families return these eight numbers when tree size and rate match." },
        ];
    },
};

/* test RMSE after n trees, from staged_predict on the 200 flats (random_state=0) */
const STAGES = [1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 50, 83, 100];
const CURVES = {
    fast: {
        rate: "1.0",
        train: [121.1, 99.2, 91.7, 85.4, 76.7, 69.2, 61.2, 56.7, 47.2, 40.8, 32.8, 22.0, 13.3, 9.7],
        test: [124.4, 118.4, 111.9, 114.9, 102.7, 97.7, 100.3, 104.3, 104.8, 109.6, 112.9, 113.5, 115.9, 116.0],
    },
    slow: {
        rate: "0.1",
        train: [315.3, 288.9, 264.7, 243.0, 223.4, 206.2, 176.8, 153.7, 115.4, 94.1, 72.9, 57.1, 47.7, 44.6],
        test: [315.3, 289.3, 265.8, 245.8, 227.0, 210.8, 183.1, 160.7, 125.6, 107.3, 93.6, 85.8, 83.5, 84.5],
    },
};

VIZ["ml30-q3-learning-rate"] = {
    title: "Train and test RMSE as trees are added",
    legend: [["lg-cmp", "training flats"], ["lg-act", "test flats"]],
    options: [{ value: "fast", label: "learning_rate 1.0" }, { value: "slow", label: "learning_rate 0.1" }],
    build(opt = "fast") {
        const c = CURVES[opt];
        const chart = (n) => chartHTML({
            w: 540, h: 310, x: [0, 100], y: [0, 320], xlabel: "number of trees", ylabel: "RMSE in EUR",
            xticks: [0, 20, 40, 60, 80, 100], yticks: [0, 100, 200, 300],
            hlines: [{ y: 60, s: "e-idle", label: "noise 60" }],
            curves: [
                { pts: STAGES.slice(0, n).map((t, i) => [t, c.train[i]]), s: "e-done", dash: true },
                { pts: STAGES.slice(0, n).map((t, i) => [t, c.test[i]]), s: "e-act" },
            ],
            points: [
                { x: STAGES[n - 1], y: c.train[n - 1], s: "n-cmp", r: 4 },
                { x: STAGES[n - 1], y: c.test[n - 1], s: "n-act", r: 5 },
            ],
        });
        const frames = [1, 3, 5, 6, 8, 9, 10, 11, 12, 14].map((n) => ({
            stage: stackHTML(chart(n), chipsHTML([`trees ${STAGES[n - 1]}`, `train ${c.train[n - 1]}`, `test ${c.test[n - 1]}`])),
            note: `Rate <code>${c.rate}</code>, <code>${STAGES[n - 1]}</code> trees: training RMSE <code>${c.train[n - 1]}</code>, test RMSE <code>${c.test[n - 1]}</code>.`,
        }));
        frames.push({
            stage: stackHTML(chart(14), chipsHTML(opt === "fast" ? ["best test 97.7 at 6 trees", "end 116"] : ["best test 83.5 at 83 trees", "end 84.5"])),
            note: opt === "fast"
                ? "<b>Conclusion.</b> Full steps reach their best test error after 6 trees, then only memorise. Training error below the noise of 60 EUR is the alarm."
                : "<b>Conclusion.</b> Small steps need many more trees but end far lower on new flats, 84.5 against 116. The price is training time.",
        });
        return frames;
    },
};

/* estimates for one test flat (rooms 4, 7.7 km, 50 years, balcony, North, electric), min_samples_leaf=5 */
const SWEEP = Array.from({ length: 23 }, (_, i) => 30 + 5 * i);
const EST = {
    free: [549, 570, 567, 726, 757, 783, 783, 791, 991, 999, 1055, 1048, 1047, 1205, 1225, 1359, 1359, 1359, 1376, 1505, 1485, 1518, 1526],
    rising: [545, 568, 589, 653, 763, 763, 804, 809, 966, 974, 1037, 1040, 1057, 1223, 1239, 1389, 1390, 1390, 1410, 1530, 1530, 1557, 1560],
};

VIZ["ml30-q4-monotonic"] = {
    title: "One flat, only the area changes",
    legend: [["lg-act", "current estimate"], ["lg-out", "estimate fell"], ["lg-done", "rose or stayed"]],
    options: [{ value: "free", label: "No constraint" }, { value: "rising", label: "monotonic_cst: rising" }],
    build(opt = "free") {
        const e = EST[opt];
        const fell = (i) => i > 0 && e[i] < e[i - 1];
        const chart = (n) => chartHTML({
            w: 540, h: 300, x: [25, 145], y: [400, 1700], xlabel: "area in m2", ylabel: "estimate in EUR",
            xticks: [30, 60, 90, 120, 140], yticks: [500, 900, 1300, 1700],
            curves: [{ pts: SWEEP.slice(0, n).map((a, i) => [a, e[i]]), s: "e-act" }],
            points: SWEEP.slice(0, n).map((a, i) => ({ x: a, y: e[i], s: fell(i) ? "n-out" : i === n - 1 ? "n-act" : "n-done", r: fell(i) ? 6 : 4 })),
        });
        const stops = opt === "free" ? [1, 3, 4, 8, 12, 13, 17, 21, 23] : [1, 3, 5, 8, 12, 14, 17, 21, 23];
        const frames = stops.map((n) => {
            const drops = e.slice(0, n).filter((_, i) => fell(i)).length;
            return {
                stage: stackHTML(chart(n), chipsHTML([`area ${SWEEP[n - 1]} m2`, `estimate ${e[n - 1]}`, `drops so far ${drops}`])),
                note: `At <code>${SWEEP[n - 1]}</code> m2 the estimate is <code>${e[n - 1]}</code> EUR.${fell(n - 1) ? ` It was <code>${e[n - 2]}</code> at 5 m2 less: a bigger flat became cheaper.` : ""}`,
            };
        });
        frames.push({
            stage: stackHTML(chart(23), chipsHTML(opt === "free" ? ["test RMSE 104", "50 of 50 flats drop"] : ["test RMSE 92", "0 of 50 flats drop"])),
            note: opt === "free"
                ? "<b>Conclusion.</b> The free model copies noise as small dips. All 50 test flats have at least one."
                : "<b>Conclusion.</b> The constraint removes every dip and here lowers test RMSE from 104 to 92. It helps only because rent really does rise with area.",
        });
        return frames;
    },
};
    }
});
