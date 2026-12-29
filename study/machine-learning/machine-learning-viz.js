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
        return `<svg class="ml-chart" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-hidden="true">${out}</svg>`;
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
            names.forEach((name, i) => (n[name] = bad.includes(i) ? "n-out" : opt === "train" && i === 5 ? "n-idle" : i < cur ? "n-done" : i === cur ? "n-act" : "n-idle"));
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
            [fit(PTS)[0], fit(PTS)[1], "Slope <code>9.21</code> and intercept <code>419.0</code>. No other line has a smaller total: <code>64,880</code>."],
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
                flats5(s.b - (s.w * MX5) / SD5, s.w / SD5, state, `after ${k} step${k === 1 ? "" : "s"}`),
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
            const off = opt === "explode" && k >= 1;
            let note;
            if (i === 0) note = `Start at zero with <code>lr = ${lr}</code> on the ${scaled ? "standardised" : "raw"} area.`;
            else if (opt === "explode") note = `Step <code>${k}</code>: the step jumps over the bottom and lands further away. Loss <code>${show(s.mse)}</code>${off ? ", and the line has left the chart" : ""}.`;
            else if (opt === "crawl") note = `After <code>${k}</code> step${k === 1 ? "" : "s"}: <code>w</code> is <code>${show(s.w)}</code> but <code>b</code> is only <code>${show(s.b)}</code>. The goal is <code>b = 419</code>.`;
            else note = `After <code>${k}</code> step${k === 1 ? "" : "s"} the loss is <code>${show(s.mse)}</code>. Both numbers approach their goals together.`;
            return { stage: stackHTML(flats5(b, w, cls, off ? "line is off the chart" : `after ${k} step${k === 1 ? "" : "s"}`), dataGridHTML(rows, marks)), note };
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
            10: "The curve leans further: far flats drop, near ones stay close to 0.5.",
            30: "Near flats now rise above 0.5 and far ones drop. The loss keeps falling.",
            100: "The S shape appears. Far flats are now clearly <b>no</b>.",
            300: "The curve is steeper. Changes per step get smaller.",
            1000: "The loss has almost stopped moving: gradient descent has nearly converged.",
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
        const T = [[0.416, 0], [0.403, 1], [0.357, 1], [0.286, 1], [0.314, 0], [0.112, 0], [0.207, 0], [0.077, 0], [0.239, 0], [0.423, 1], [0.558, 1], [0.735, 1], [0.544, 1], [0.631, 1], [0.473, 1], [0.125, 0], [0.135, 0], [0.241, 0], [0.116, 0], [0.238, 0], [0.488, 0], [0.125, 0], [0.152, 0], [0.488, 0], [0.137, 0], [0.159, 0], [0.447, 1], [0.153, 0], [0.366, 1], [0.31, 0], [0.158, 0], [0.289, 1], [0.218, 1], [0.428, 0], [0.377, 0], [0.673, 1], [0.38, 0], [0.141, 0], [0.601, 1], [0.301, 0], [0.233, 0], [0.489, 0], [0.218, 0], [0.142, 0], [0.104, 0], [0.546, 1], [0.615, 1], [0.196, 0], [0.332, 0], [0.703, 1]];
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
            frames.push({ stage: stackHTML(chart(0.5, false), rowHTML("rule", ["cost = false alarms + 3 × missed"])), note: "Each dot is a test flat. Upper blue dots were rented fast, faint lower dots were not. The model has given each one a probability." });
            frames.push({ stage: stackHTML(chart(0.5, false), rowHTML("rule", ["predict() cuts at 0.5"])), note: "<code>predict</code> alerts only for flats right of 0.5." });
            frames.push({ stage: stackHTML(chart(0.5, true), rowHTML("colour", [{ t: "found", c: "is-done" }, { t: "mistake", c: "is-out" }])), note: "Green: a fast flat with an alert. Red: a mistake of either kind." });
            frames.push({ stage: stackHTML(chart(0.5, true), rowHTML("test", ["false alarms 0", "missed 9"])), note: "No false alarm, but <code>9</code> of the 18 fast flats get no alert." });
            frames.push({ stage: stackHTML(chart(0.5, true), res(0.5, "is-out")), note: "Cost: <code>0 + 3 × 9 = 27</code>." });
            frames.push({ stage: stackHTML(chart(0.5, true), res(0.5, "is-out"), rowHTML("why", ["0.5 treats both mistakes alike"])), note: "<b>Conclusion.</b> The default is a choice, not a law. When a miss costs more than a false alarm, look below 0.5." });
        } else {
            const ts = [0.1, 0.2, 0.3, 0.4, 0.5], vals = [25, 24, 25, 32, 28];
            const table = (n, best) => dataGridHTML([["threshold", ...ts.map(String)], ["validation cost", ...vals.map((v, i) => (i < n ? String(v) : "?"))]],
                Object.assign({ "0,0": "is-head", "1,0": "is-head" }, n && !best ? { [`1,${n}`]: "is-act" } : {}, best ? { "0,2": "is-done", "1,2": "is-done" } : {}));
            frames.push({ stage: table(0), note: "First, only the validation flats are used. The test set stays closed." });
            ts.forEach((t, i) => frames.push({ stage: table(i + 1), note: `Threshold <code>${t}</code>: validation cost <code>${vals[i]}</code>.` }));
            frames.push({ stage: table(5, true), note: "The lowest cost is 24, at <code>0.2</code> (0.1 and 0.3 are one behind). Take 0.2 and refit on all 150 training flats." });
            frames.push({ stage: stackHTML(table(5, true), chart(0.2, true), res(0.2, "is-done")), note: "Now open the test set once. Cost <code>17</code>, down from 27 at the default." });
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
        frames.push({ stage: stackHTML(ml09Forest(8, true), rowHTML("why", [{ t: "high and low misses cancel", c: "is-done" }, { t: "shared misses stay", c: "is-out" }])), note: "<b>Conclusion.</b> The eight trees shown miss by up to <code>270</code> EUR, the average of all 100 by 13. The price is 100 trees to fit, store and ask." });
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
const PRED = AREA.map((a) => 419 + 9.21 * a);
const two = (v) => Number(v.toFixed(2));
const RES = RENT.map((y, i) => y - PRED[i]);
const MEAN = 1066.25;
const TEST = [[111,1270,1352],[89,1250,1142],[82,1120,1167],[48,630,652],[46,730,806],[112,1260,1241],[50,810,795],[79,1190,1215],[32,480,536],[110,1210,1373],[71,1070,1080],[126,1650,1699],[80,1040,1169],[91,970,1080],[28,660,749],[119,1630,1585],[119,1470,1588],[103,1260,1363],[89,1300,1183],[136,1640,1619],[108,1590,1527],[139,1670,1672],[85,1000,1081],[88,1100,1083],[53,710,734],[95,1320,1225],[127,1440,1480],[36,690,630],[51,860,780],[64,940,968],[79,920,979],[97,1350,1374],[42,680,716],[122,1440,1511],[54,660,704],[125,1640,1625],[76,1100,1118],[84,1150,1086],[94,1250,1245],[134,1510,1546],[42,620,755],[61,810,858],[120,1470,1468],[29,710,611],[116,1700,1588],[103,1470,1437],[84,1150,1155],[139,1610,1694],[126,1470,1556],[91,1090,1127]];
const sum = (a) => a.reduce((s, v) => s + v, 0);
const sq = (v) => v * v;
const signed = (v) => (v > 0 ? "+" : "") + two(v);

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
            f(smallChart({ model: true, drop: "model", upto: 4 }), row("mean pile " + sst, "model pile " + miss(4).toFixed(1)), "The model's misses are much shorter. Square and add the first four."),
            f(smallChart({ model: true, drop: "model" }), row("mean pile " + sst, "model pile " + sse.toFixed(1)), `All eight residuals squared: <code>${sse.toFixed(1)}</code>. This is the top of the fraction.`),
            f(smallChart({ mean: true, model: true }), row("mean pile " + sst, "model pile " + sse.toFixed(1), "ratio " + (sse / sst).toFixed(3)), `The model keeps <code>${(sse / sst).toFixed(3)}</code> of the lazy guess's squared error.`),
            f(smallChart({ mean: true, model: true }), row("R² = 1 − " + (sse / sst).toFixed(3), "R² = " + (1 - sse / sst).toFixed(3)), `<code>R² = 1 − ${sse.toFixed(1)} / ${sst} = ${(1 - sse / sst).toFixed(3)}</code>.`),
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
            const code = ["pred = 419.0 + 9.21 * area", "mean_absolute_error(y, pred)", "median_absolute_error(y, pred)",
                "root_mean_squared_error(y, pred)", "r2_score(y, pred)", "mean_absolute_percentage_error(y, pred)"];
            const out = ["8 predictions", "MAE 80.13", "median 80.25", "RMSE 90.06", "R² 0.892", "MAPE 0.072"];
            const notes = ["First the predictions of the line, one per flat.", "<code>MAE</code>: the average size of the eight misses, in EUR.",
                "The middle miss, halfway between 74.2 and 86.3.", "RMSE: squared, averaged, rooted. Still EUR.", "R²: compared with the mean guess. No unit.", "MAPE comes back as a fraction: <code>0.072</code> means 7.2%."];
            const frames = code.map((_, i) => ({ stage: stackHTML(codeHTML(code, { [i]: "is-act" }), chipsHTML(out.slice(0, i + 1))), note: notes[i] }));
            frames.push({ stage: stackHTML(codeHTML(code, {}), chipsHTML(out, { 1: "is-done", 3: "is-done", 4: "is-done" })), note: "<b>Conclusion.</b> The library gives the numbers found by hand. These are training flats, so a test set would give a fairer score." });
            return frames;
        }
        const table = (n, hi) => {
            const rows = [["area", "rent", "pred", "residual", "|r|", "r²"]];
            AREA.forEach((a, i) => rows.push([a, RENT[i], two(PRED[i]), i < n ? signed(RES[i]) : "", i < n ? two(Math.abs(RES[i])) : "", i < n ? two(sq(RES[i])) : ""]));
            const marks = {};
            for (let c = 0; c < 6; c++) { marks["0," + c] = "is-head"; if (hi) marks[hi + "," + c] = "is-act"; }
            return dataGridHTML(rows, marks);
        };
        const totals = (n) => chipsHTML(["Σ|r| = " + two(sum(RES.slice(0, n).map(Math.abs))), "Σr² = " + two(sum(RES.slice(0, n).map(sq)))]);
        const frames = [{ stage: stackHTML(table(0, 0), totals(0)), note: "Eight flats with the real and predicted rent. The last three columns are still empty." }];
        AREA.forEach((a, i) => frames.push({
            stage: stackHTML(table(i + 1, i + 1), totals(i + 1)),
            note: `${a} m2: <code>${RENT[i]} − ${two(PRED[i])} = ${signed(RES[i])}</code>. Add its size and its square to the totals.`,
        }));
        const end = (chips, note) => frames.push({ stage: stackHTML(table(8, 0), chipsHTML(chips)), note });
        end(["MAE 641.02 / 8 = 80.13"], "MAE: divide the total size of the misses by 8.");
        end(["MAE 80.13", "RMSE √8109.95 = 90.06"], "RMSE: <code>64879.59 / 8 = 8109.95</code>, then the square root.");
        end(["MAE 80.13", "RMSE 90.06", "R² 1 − 64879.6 / 600787.5 = 0.892"], "R²: divide by the squared error of the mean guess, then subtract from 1.");
        end(["MAE 80.13 EUR", "RMSE 90.06 EUR", "R² 0.892"], "<b>Conclusion.</b> The line is about 80 EUR off. RMSE is a little higher than MAE, so no miss is wildly larger than the rest.");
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
const P12 = [[.74,1],[.70,1],[.67,1],[.63,1],[.62,1],[.60,1],[.56,1],[.55,1],[.54,1],[.49,0],[.49,0],[.49,0],[.47,1],[.449,1],[.43,0],[.42,1],[.42,0],[.40,1],[.38,0],[.38,0],[.37,1],[.36,1],[.33,0],[.31,0],[.31,0],[.30,0],[.29,1],[.29,1],[.24,0],[.24,0],[.24,0],[.23,0],[.22,1],[.22,0],[.21,0],[.20,0],[.16,0],[.16,0],[.15,0],[.15,0],[.14,0],[.14,0],[.14,0],[.14,0],[.13,0],[.12,0],[.12,0],[.11,0],[.10,0],[.08,0]];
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
        // From the unrounded means and spreads, as the pipeline computes them.
        const z = ["0.88", "0.73", "0.56", "1.08", "0.94"];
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
        draw("30 renters (every fifth one in the table). Three start centres (crosses): two among the small budgets, one in the middle. The distances use scaled features; the axes show euros and m2.");
        for (let pass = 1; pass < 12; pass++) {
            const next = Z.map((p) => nearest(p, centres));
            const moved = next.filter((l, i) => l !== labels[i]).length;
            if (!moved) break;
            labels = next;
            draw(`Pass ${pass}, <b>assign</b>: each renter joins the nearest cross. <code>${moved}</code> renters changed group. Inertia <code>${inertia().toFixed(1)}</code>.`);
            centres = centres.map((c, k) => meanOf(Z.filter((_, i) => labels[i] === k)));
            draw(`Pass ${pass}, <b>move</b>: each cross goes to the mean of its renters. Inertia falls to <code>${inertia().toFixed(1)}</code>.`);
        }
        draw(`<b>Conclusion.</b> No renter wants to switch, so the loop stops at inertia <code>${inertia().toFixed(1)}</code>. Neither step ever raises it, but a different start could stop elsewhere.`);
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
            f(stackHTML(row("PC1 weight", w, raw ? { 0: "is-act" } : { 0: "is-act", 1: "is-act", 2: "is-act" }), bars(w, raw ? { 0: "is-act" } : { 0: "is-act", 1: "is-act", 2: "is-act" })),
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

    /* ---- 18. Basic Recap */
    {
const steps18 = {
    q: { x: 10, y: 20, w: 130, h: 46, label: "question" },
    d: { x: 170, y: 20, w: 130, h: 46, label: "data" },
    s: { x: 330, y: 20, w: 130, h: 46, label: "split" },
    b: { x: 490, y: 20, w: 130, h: 46, label: "baseline" },
    p: { x: 490, y: 130, w: 130, h: 46, label: "pipeline" },
    c: { x: 330, y: 130, w: 130, h: 46, label: "CV search" },
    t: { x: 170, y: 130, w: 130, h: 46, label: "test once" },
    u: { x: 10, y: 130, w: 130, h: 46, label: "use" },
};
const order18 = ["q", "d", "s", "b", "p", "c", "t", "u"];
const stage18 = (active, sub, extra) => {
    const at = active === null ? -1 : order18.indexOf(active);
    const n = {}, e = {};
    order18.forEach((id, i) => { n[id] = i < at ? "n-done" : i === at ? "n-act" : "n-cmp"; });
    const edges = order18.slice(1).map((id, i) => ({ a: order18[i], b: id }));
    edges.forEach((ed, i) => { if (i < at) e[`${ed.a}>${ed.b}`] = "e-done"; });
    // The arrow below "baseline" leaves no room for a text under the box, so its number goes into the label.
    const { b: baseline, ...under } = sub;
    const label = baseline ? { b: baseline } : {};
    const pic = scene(630, 200, steps18, edges, { n, e, sub: under, label });
    return extra ? stackHTML(pic, extra) : pic;
};
VIZ["ml18-recipe"] = {
    title: "One first project, step by step: predicting the rent of a flat",
    legend: [["lg-cmp", "waiting"], ["lg-act", "current step"], ["lg-done", "finished"]],
    build() {
        const sub = {};
        const frames = [];
        const add = (id, text, note, extra) => {
            if (id && text) sub[id] = text;
            frames.push({ stage: stage18(id, { ...sub }, extra), note });
        };
        add(null, "", "Mia's task: estimate the rent of a flat. Eight steps, and the test flats stay unused until step 7.");
        add("q", "rent, MAE", "Step 1, question: predict <code>rent_eur</code> for one flat, and judge by MAE in EUR.");
        add("d", "200 flats", "Step 2, data: <code>load_flats(missing=True)</code> has 200 flats, with holes in age and heating.",
            rowHTML("columns", ["area", "rooms", "distance", { t: "age ?", c: "is-cmp" }, "balcony", "district", { t: "heating ?", c: "is-cmp" }]));
        add("s", "150 / 50", "Step 3, split: 150 flats to learn and choose, 50 put away with <code>random_state=42</code>.",
            panesHTML([{ title: "training: 150", items: [{ text: "steps 4 to 6", cls: "is-act" }] }, { title: "test: 50", items: [{ text: "locked", cls: "is-ghost" }] }]));
        add("b", "dummy: 300", "Step 4, baseline: always guessing the mean rent gives a cross-validated MAE of <code>300</code> EUR.");
        add("p", "fill, scale", "Step 5, pipeline: numbers are filled with the median and scaled, words are filled and one-hot encoded.",
            rowHTML("steps", ["impute", "scale / encode", "model"]));
        const cand = ["Ridge 0.1", "Ridge 1", "Ridge 10", "forest leaf 1", "forest leaf 5"];
        const mae = ["61.8", "62.1", "68.3", "82.9", "85.7"];
        const table = (best) => dataGridHTML([["candidate", ...cand], ["CV MAE", ...mae]], best ? { "0,1": "is-done", "1,1": "is-done", "0,2": "is-cmp", "1,2": "is-cmp" } : {});
        add("c", "5 × 5 fits", "Step 6, search: five candidates, five folds each, all inside the 150 training flats.", table(false));
        add("c", "Ridge wins", "Ridge with <code>alpha=0.1</code> has the lowest MAE, <code>61.8</code>. With 62.1 for <code>alpha=1</code> it is a tie.", table(true));
        add("t", "MAE 57.4", "Step 7, test once: the refitted winner scores MAE <code>57.4</code> and RMSE <code>71.5</code> on the 50 test flats.",
            panesHTML([{ title: "training: 150", items: [{ text: "winner refitted", cls: "is-done" }] }, { title: "test: 50", items: [{ text: "scored once: 57.4", cls: "is-act" }] }]));
        add("u", "save all", "Step 8, use: save the whole pipeline, send it raw flats, and keep checking as prices change.");
        sub.u = "save all";
        frames.push({ stage: stage18("u", { ...sub }, rowHTML("MAE in EUR", [{ t: "dummy 300", c: "is-out" }, { t: "CV 62", c: "is-cmp" }, { t: "test 57", c: "is-done" }])),
            note: "<b>Conclusion.</b> Baseline 300, final 57. The order protects the number: every choice was made before the test flats were opened." });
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
    vlines: [{ x: 0 }],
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

    /* ---- 20. Regularisation: Ridge, Lasso & Elastic Net */
    {
const ml20Names = ["area", "rooms", "distance", "age", "balcony"];
const ml20Alphas = [0, 1, 3, 10, 30, 60, 100, 150, 200, 300];
/* Weights of the five standardised flat features on the 150 training rows (from scikit-learn) */
const ml20Path = {
    lasso: [[323, 13, -78, -30, 34], [323, 12, -77, -29, 32], [322, 10, -75, -27, 30], [319, 4, -67, -19, 22], [298, 0, -45, 0, 0],
        [267, 0, -13, 0, 0], [226, 0, 0, 0, 0], [176, 0, 0, 0, 0], [126, 0, 0, 0, 0], [26, 0, 0, 0, 0]],
    ridge: [[323, 13, -78, -30, 34], [317, 18, -78, -30, 33], [305, 26, -77, -30, 32], [275, 48, -74, -30, 29], [224, 76, -66, -29, 23],
        [185, 87, -55, -25, 18], [155, 87, -45, -21, 13], [131, 82, -37, -17, 10], [114, 76, -31, -14, 7], [92, 65, -23, -11, 5]],
};
const ml20Bars = (names, weights, lo, hi, state, ghost) => chartHTML({
    w: 540, h: 270, x: [0, names.length], y: [lo, hi], ylabel: "weight", yticks: [0, 100, 200, 300].filter((t) => t <= hi),
    areas: weights.map((v, i) => ({ x1: i + 0.2, x2: i + 0.8, y1: 0, y2: v, s: state(v, i) })),
    hlines: [{ y: 0, s: "e-idle" }],
    lines: (ghost || []).map((v, i) => ({ x1: i + 0.15, y1: v, x2: i + 0.85, y2: v, s: "e-idle", dash: true })),
    caps: names.map((n, i) => ({ x: i + 0.5, y: lo + (hi - lo) * 0.03, text: n, anchor: "middle" }))
        .concat(weights.map((v, i) => ({ x: i + 0.5, y: Math.max(v, 0, ghost ? ghost[i] : 0) + (hi - lo) * 0.035, text: String(v), anchor: "middle" }))),
});

VIZ["ml20-reg-path"] = {
    title: "Turning up alpha on five flat features",
    legend: [["lg-act", "weight still in use"], ["lg-out", "weight exactly 0"]],
    options: [{ value: "lasso", label: "Lasso path" }, { value: "ridge", label: "Ridge path" }],
    build(opt = "lasso") {
        const data = ml20Path[opt];
        const notes = opt === "lasso" ? [
            "No penalty. These are the least-squares weights, in EUR per standard deviation.",
            "<code>alpha=1</code>: every weight moves a little towards 0.",
            "<code>alpha=3</code>: the small weights, such as <code>rooms</code>, lose the most in relative terms.",
            "<code>alpha=10</code>: <code>rooms</code> is nearly gone, at <code>4</code>.",
            "<code>alpha=30</code>: rooms, age and balcony are <b>exactly 0</b>. Only area and distance remain.",
            "<code>alpha=60</code>: distance is down to <code>-13</code>.",
            "<code>alpha=100</code>: one feature left, area.",
            "<code>alpha=150</code>: the last weight keeps falling.",
            "<code>alpha=200</code>: area is at <code>126</code>. Predictions sit close to the mean rent.",
            "<b>Conclusion.</b> Lasso removes features one by one. A larger <code>alpha</code> gives a smaller model and, past a point, a much worse one.",
        ] : [
            "No penalty. These are the least-squares weights, in EUR per standard deviation.",
            "<code>alpha=1</code>: area falls from <code>323</code> to <code>317</code>; rooms rises.",
            "<code>alpha=3</code>: Ridge moves part of the area weight onto its companion, rooms.",
            "<code>alpha=10</code>: rooms is at <code>48</code>. Nothing is 0.",
            "<code>alpha=30</code>: area <code>224</code>, rooms <code>76</code>.",
            "<code>alpha=60</code>: all five weights are still in the model.",
            "<code>alpha=100</code>: rooms peaks near <code>87</code> and starts to fall.",
            "<code>alpha=150</code>: now everything shrinks together.",
            "<code>alpha=200</code>: smaller again, still no zeros.",
            "<b>Conclusion.</b> Ridge shrinks and shares weight but never removes a feature here. Use it when all columns may matter.",
        ];
        return data.map((w, k) => ({
            stage: stackHTML(
                ml20Bars(ml20Names, w, -130, 370, (v) => "is-act", k ? data[0] : null),
                rowHTML("alpha", ml20Alphas.map((a, i) => ({ t: String(a), c: i === k ? "is-act" : i < k ? "is-done" : "" }))),
                rowHTML("set to 0", w.some((v) => v === 0) ? ml20Names.filter((n, i) => w[i] === 0).map((n) => ({ t: n, c: "is-out" })) : ["none"]),
            ),
            note: notes[k],
        }));
    },
};

/* Standardised area and distance of the eight flats, and the centred rent */
const ml20Small = (() => {
    const cols = [[30, 45, 50, 62, 70, 85, 100, 120], [2, 5, 1, 6, 3, 8, 4, 10]];
    const rent = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
    const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
    const Z = cols.map((c) => { const m = mean(c), sd = Math.sqrt(mean(c.map((v) => (v - m) ** 2))); return c.map((v) => (v - m) / sd); });
    return { Z, y: rent.map((v) => v - mean(rent)) };
})();
const ml20f = (v) => (Math.abs(v) < 0.05 ? "0" : v.toFixed(1));

VIZ["ml20-q1-coordinate"] = {
    title: "One weight at a time on the eight flats",
    legend: [["lg-act", "weight being updated"], ["lg-done", "answer"]],
    options: [{ value: "a20", label: "alpha = 20" }, { value: "a50", label: "alpha = 50" }],
    build(opt = "a20") {
        const alpha = opt === "a50" ? 50 : 20;
        const { Z, y } = ml20Small;
        const w = [0, 0];
        const trail = [[0, 0]];
        const picture = (state, rho, newW) => stackHTML(
            chartHTML({
                w: 540, h: 250, x: [-20, 340], y: [-90, 30], xlabel: "area weight", ylabel: "distance weight", xticks: [0, 100, 200, 300], yticks: [-60, -30, 0],
                hlines: [{ y: 0, s: "e-idle" }], vlines: [{ x: 0, s: "e-idle" }],
                curves: [{ pts: trail.slice(), s: "e-act" }],
                points: [{ x: w[0], y: w[1], s: state }],
            }),
            rowHTML("weights", [{ t: `area ${ml20f(w[0])}`, c: newW === 0 ? "is-act" : "" }, { t: `distance ${ml20f(w[1])}`, c: newW === 1 ? "is-act" : "" }]),
            rowHTML("rho", [rho === null ? "not computed yet" : { t: ml20f(rho), c: "is-cmp" }, `threshold ${alpha}`]),
        );
        const frames = [{ stage: picture("n-idle", null, -1), note: `Both weights start at 0. Each update computes <code>rho</code>, then pulls it towards 0 by <code>${alpha}</code>.` }];
        const names = ["area", "distance"];
        const update = (j, cycle, show) => {
            const rest = y.map((v, i) => v - Z[0][i] * w[0] - Z[1][i] * w[1] + Z[j][i] * w[j]);
            const rho = rest.reduce((s, v, i) => s + Z[j][i] * v, 0) / y.length;
            if (show) frames.push({ stage: picture("n-cmp", rho, j), note: `Cycle ${cycle}: hold the other weight fixed. For <b>${names[j]}</b>, <code>rho = ${ml20f(rho)}</code>.` });
            w[j] = Math.sign(rho) * Math.max(Math.abs(rho) - alpha, 0) + 0;
            trail.push([w[0], w[1]]);
            if (show) frames.push({ stage: picture("n-act", rho, j), note: Math.abs(rho) <= alpha
                ? `<code>|${ml20f(rho)}| ≤ ${alpha}</code>, so the ${names[j]} weight is <b>exactly 0</b>.`
                : `Soft-threshold: <code>${ml20f(rho)}</code> moves ${alpha} towards 0, giving <code>${ml20f(w[j])}</code>.` });
        };
        update(0, 1, true); update(1, 1, true); update(0, 2, true); update(1, 2, true);
        for (let c = 3; c <= 40; c++) { update(0, c, false); update(1, c, false); }
        frames.push({ stage: picture("n-done", null, -1), note: alpha === 20
            ? `<b>Conclusion.</b> After more cycles the weights settle at <code>${ml20f(w[0])}</code> and <code>${ml20f(w[1])}</code>. A small penalty keeps both features.`
            : `<b>Conclusion.</b> Nothing moves any more: <code>${ml20f(w[0])}</code> and <code>${ml20f(w[1])}</code>. A larger penalty removes distance, at the price of a smaller area weight too.` });
        return frames;
    },
};

VIZ["ml20-q2-units"] = {
    title: "The same flats, in kilometres and in metres",
    legend: [["lg-act", "current step"], ["lg-done", "same answer"], ["lg-out", "answer changes with the unit"]],
    options: [{ value: "raw", label: "Ridge on raw columns" }, { value: "scaled", label: "Scaled first" }],
    build(opt = "raw") {
        const grid = (rows, marks) => dataGridHTML([["", "in km", "in metres"], ...rows], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", ...marks });
        const rows = opt === "raw" ? [
            ["flat 1 distance", "2.0", "2000"],
            ["area weight", "9.79", "12.01"],
            ["distance weight", "-10.061", "-0.0412"],
            ["penalty on distance", "10122", "0.17"],
            ["rent, 70 m2 at 3 km", "1083", "1141"],
        ] : [
            ["flat 1 distance", "2.0", "2000"],
            ["flat 1 after scaling", "-1.01", "-1.01"],
            ["area weight (per sd)", "18.7", "18.7"],
            ["distance weight (per sd)", "8.2", "8.2"],
            ["rent, 70 m2 at 3 km", "1061", "1061"],
        ];
        const notes = opt === "raw" ? [
            "The distance column holds the same facts twice: kilometres and metres.",
            "Only the numbers differ, by a factor of 1000.",
            "Ridge fits each version with <code>alpha=100</code>. Start with the area weight.",
            "In metres the distance weight needs to be 1000 times smaller per unit.",
            "Penalty <code>alpha × w²</code>: <code>10122</code> in km, only <code>0.17</code> in metres. In metres distance is almost free.",
            "So the two models settle differently and quote <code>1083</code> and <code>1141</code> EUR.",
        ] : [
            "The distance column holds the same facts twice: kilometres and metres.",
            "Only the numbers differ, by a factor of 1000.",
            "<code>StandardScaler</code> subtracts the mean and divides by the spread. The unit cancels out.",
            "Ridge now sees identical columns, so the area weights match.",
            "The distance weights match too.",
            "Both versions quote <code>1061</code> EUR.",
        ];
        const frames = notes.map((note, k) => {
            const shown = rows.map((r, i) => (i < k ? r : [r[0], "?", "?"]));
            const marks = {};
            if (k >= 1) { marks[`${k},1`] = "is-act"; marks[`${k},2`] = "is-act"; }
            return { stage: grid(k === 0 ? [["flat 1 distance", "2.0", "?"], ...shown.slice(1)] : shown, marks), note };
        });
        const end = {};
        end["5,1"] = end["5,2"] = opt === "raw" ? "is-cmp" : "is-done";
        frames.push({
            stage: stackHTML(grid(rows, end), rowHTML("verdict", [opt === "raw" ? { t: "the unit changed the rent", c: "is-out" } : { t: "the unit does not matter", c: "is-done" }])),
            note: opt === "raw"
                ? "<b>Conclusion.</b> A penalty on raw columns makes the model depend on units. Scale before Ridge, Lasso or Elastic Net."
                : "<b>Conclusion.</b> Scaling inside the pipeline makes the penalty treat every column alike.",
        });
        return frames;
    },
};

VIZ["ml20-q3-copies"] = {
    title: "The area column twice on 200 flats: who gets the weight?",
    legend: [["lg-act", "just updated"], ["lg-done", "final"], ["lg-cmp", "waiting"]],
    options: [{ value: "lasso", label: "Lasso, alpha 5" }, { value: "ridge", label: "Ridge, alpha 10" }, { value: "enet", label: "Elastic Net, alpha 1" }],
    build(opt = "lasso") {
        const rho = 325.5; // average of (standardised area × centred rent) on the 200 flats
        const rule = {
            lasso: (o) => Math.max(rho - o - 5, 0),
            ridge: (o) => (rho - o) * 200 / 210,
            enet: (o) => Math.max(rho - o - 0.5, 0) / 1.5,
        }[opt];
        const formula = { lasso: "rho − other − 5, never below 0", ridge: "(rho − other) × 200 / 210", enet: "(rho − other − 0.5) / 1.5" }[opt];
        const w = [0, 0];
        const fmt = (v) => Math.round(v * 10) / 10;
        const stage = (active, done) => stackHTML(
            ml20Bars(["area_m2", "copy"], w.map(fmt), -30, 370, (v, i) => (done ? "is-done" : i === active ? "is-act" : "is-cmp")),
            rowHTML("update", [formula, `sum ${fmt(w[0] + w[1])}`]),
        );
        const frames = [{ stage: stage(-1, false), note: `Two identical columns, both weights at 0. Alone, the column would earn <code>rho = ${rho}</code>.` }];
        for (let k = 0; k < 8; k++) {
            const j = k % 2, other = w[1 - j], before = w[j];
            w[j] = rule(other);
            frames.push({ stage: stage(j, false), note: `Update <b>${j ? "copy" : "area_m2"}</b> with the other at <code>${fmt(other)}</code>: ${fmt(before) === fmt(w[j]) ? `it stays at <code>${fmt(w[j])}</code>` : `it goes from <code>${fmt(before)}</code> to <code>${fmt(w[j])}</code>`}.` });
        }
        for (let k = 0; k < 2000; k++) w[k % 2] = rule(w[1 - (k % 2)]);
        frames.push({ stage: stage(-1, true), note: opt === "lasso"
            ? `<b>Conclusion.</b> The first column takes <code>${fmt(w[0])}</code> and the copy stays at <code>0</code>. Order decided it, not usefulness.`
            : `<b>Conclusion.</b> After many more updates the twins settle at <code>${fmt(w[0])}</code> each. The squared term prefers two medium weights to one large one, so nothing is removed.` });
        return frames;
    },
};
    }

    /* ---- 21. Beyond Squared Error: GLMs, Robust & Quantile Regression */
    {
const AREA = [30, 45, 50, 62, 70, 85, 100, 120];
const RENT = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const lsq = (pts, w) => {
    const ws = w || pts.map(() => 1);
    const tot = ws.reduce((s, v) => s + v, 0);
    const mx = pts.reduce((s, p, i) => s + ws[i] * p[0], 0) / tot, my = pts.reduce((s, p, i) => s + ws[i] * p[1], 0) / tot;
    const slope = pts.reduce((s, p, i) => s + ws[i] * (p[0] - mx) * (p[1] - my), 0) / pts.reduce((s, p, i) => s + ws[i] * (p[0] - mx) ** 2, 0);
    return { slope, b: my - slope * mx };
};
/* Flats as points; values above the chart are drawn at the top with their typed value. */
const flatChart = (rents, states, lines) => chartHTML({
    w: 560, h: 300, x: [20, 130], y: [400, 1900], xlabel: "area in m2", ylabel: "rent in EUR",
    xticks: [30, 60, 90, 120], yticks: [600, 1000, 1400, 1800],
    lines: lines.map((l) => ({ x1: 20, y1: l.b + l.slope * 20, x2: 130, y2: l.b + l.slope * 130, s: l.s, dash: l.dash })),
    points: rents.map((r, i) => ({ x: AREA[i], y: Math.min(r, 1820), s: states[i], label: r > 1800 ? `typed ${r}` : "" })),
});

VIZ["ml21-ransac"] = {
    title: "RANSAC on eight flats with two typos (inlier if the miss is at most 100 EUR)",
    legend: [["lg-act", "sampled pair"], ["lg-done", "inlier"], ["lg-out", "outlier"], ["lg-cmp", "not judged yet"]],
    build() {
        const rents = RENT.slice();
        rents[2] = 9500; rents[6] = 15000;
        const frames = [{ stage: flatChart(rents, rents.map(() => "n-cmp"), []), note: "Eight flats. Two rents were mistyped: <code>9500</code> and <code>15000</code>. Least squares would chase them." }];
        const trials = [[0, 6], [3, 4], [1, 5], [0, 7]];
        let best = { count: 0, set: [] };
        trials.forEach(([i, j], t) => {
            const slope = (rents[j] - rents[i]) / (AREA[j] - AREA[i]), b = rents[i] - slope * AREA[i];
            const line = { slope, b, s: "e-act" };
            const set = rents.map((r, k) => Math.abs(r - (b + slope * AREA[k])) <= 100);
            const count = set.filter(Boolean).length;
            frames.push({ stage: flatChart(rents, rents.map((_, k) => (k === i || k === j ? "n-act" : "n-cmp")), [line]), note: `Trial ${t + 1}: draw a line through the flats of <code>${AREA[i]}</code> and <code>${AREA[j]}</code> m2: <code>${Math.round(b)} + ${slope.toFixed(2)} × area</code>.` });
            const better = count > best.count;
            const verdict = better ? "New best." : `Not better than ${best.count}.`;
            if (better) best = { count, set };
            frames.push({ stage: flatChart(rents, set.map((ok) => (ok ? "n-done" : "n-out")), [line]), note: `Count the flats within 100 EUR: <code>${count}</code> of 8. ${verdict}` });
        });
        const inl = AREA.map((a, i) => [a, rents[i]]).filter((_, i) => best.set[i]);
        const fit = lsq(inl);
        const states = best.set.map((ok) => (ok ? "n-done" : "n-out"));
        frames.push({ stage: flatChart(rents, states, [{ ...fit, s: "e-done" }]), note: `Refit least squares on the <code>${best.count}</code> inliers of the best trial: <code>${Math.round(fit.b)} + ${fit.slope.toFixed(2)} × area</code>.` });
        frames.push({ stage: stackHTML(flatChart(rents, states, [{ ...fit, s: "e-done" }]), rowHTML("70 m2 flat", [{ t: `${Math.round(fit.b + 70 * fit.slope)} EUR`, c: "is-done" }])), note: "<b>Conclusion.</b> Outliers get no vote in the final fit. The price: random trials, and a threshold you must choose well." });
        return frames;
    },
};

VIZ["ml21-q1-typo"] = {
    title: "One rent typed as 15000 instead of 1500",
    legend: [["lg-act", "current line"], ["lg-out", "typo"], ["lg-done", "stable line"]],
    options: [{ value: "irls", label: "Reweighting by hand" }, { value: "huber", label: "HuberRegressor" }],
    build(opt = "irls") {
        const states = RENT.map((_, i) => (i === 6 ? "n-out" : "n-cmp"));
        const clean = { slope: 9.21, b: 419, s: "e-idle", dash: true };
        const pts = (big) => AREA.map((a, i) => [a, i === 6 ? big : RENT[i]]);
        const shown = (big) => RENT.map((r, i) => (i === 6 ? big : r));
        const at = (f) => Math.round(f.b + 70 * f.slope);
        const eq = (f) => `<code>${Math.round(f.b)} + ${f.slope.toFixed(2)} × area</code>`;
        const frames = [{ stage: flatChart(RENT, RENT.map(() => "n-cmp"), [{ ...clean, s: "e-act", dash: false }]), note: "Clean data. Least squares gives <code>419 + 9.21 × area</code>, so a 70 m2 flat costs about <code>1064</code>." }];
        if (opt === "irls") {
            let w = AREA.map(() => 1);
            for (let step = 1; step <= 50; step++) {
                const f = lsq(pts(15000), w);
                w = pts(15000).map(([a, r]) => Math.min(1, 100 / Math.abs(r - (f.b + f.slope * a))));
                if ([1, 2, 3, 4, 5, 6, 50].includes(step)) {
                    frames.push({ stage: stackHTML(flatChart(shown(15000), states, [clean, { ...f, s: "e-act" }]), rowHTML("typo weight", [{ t: w[6].toFixed(3), c: "is-act" }])), note: `Step ${step}: weighted fit ${eq(f)}. New weight of the typo: <code>${w[6].toFixed(3)}</code>.` });
                }
            }
            frames.push({ stage: stackHTML(flatChart(shown(15000), states, [clean, { slope: 8.83, b: 436, s: "e-done" }]), rowHTML("70 m2", [{ t: "1054 EUR", c: "is-done" }])), note: "<b>Conclusion.</b> Far rows get small weights, so the line settles at <code>436 + 8.83 × area</code>, close to the clean one." });
        } else {
            const huber = { slope: 8.83, b: 436 };
            [1500, 15000, 150000].forEach((big) => {
                frames.push({ stage: flatChart(shown(big), states, [clean, { ...huber, s: "e-act" }]), note: `The 100 m2 rent is <code>${big}</code>. HuberRegressor fits <code>436 + 8.83 × area</code>, with noise scale <code>74</code>.` });
            });
            frames.push({ stage: flatChart(shown(150000), states, [clean, { ...huber, s: "e-done" }]), note: "Only the typo is flagged in <code>outliers_</code>. Its miss is far beyond the switch point, about <code>1.35 × 74 ≈ 100</code> EUR." });
            frames.push({ stage: stackHTML(flatChart(shown(150000), states, [clean, { ...huber, s: "e-done" }]), rowHTML("70 m2", [{ t: "1054 EUR", c: "is-done" }])), note: "<b>Conclusion.</b> Beyond the switch point a bigger typo pulls no harder. The typo still pulls a little, and Huber does not protect against bad areas." });
        }
        return frames;
    },
};

/* Per age group: [first year, flats, coverage, mean low, mean high], copied from the Python run. */
const BAND = [[0, 37, 1.0, -241, 537], [10, 34, 0.94, -122, 656], [20, 50, 0.96, -54, 724], [30, 32, 1.0, 22, 800], [40, 46, 0.76, 105, 883], [50, 51, 0.75, 208, 986]];
const QUANT = [[0, 37, 0.84, 38, 367], [10, 34, 0.85, 73, 557], [20, 50, 0.8, 92, 666], [30, 32, 0.94, 115, 788], [40, 46, 0.74, 139, 922], [50, 51, 0.82, 169, 1087]];
const rangeChart = (rows, upto) => chartHTML({
    w: 560, h: 300, x: [0, 62], y: [-300, 1200], xlabel: "flat age in years", ylabel: "repair bill in EUR",
    xticks: [0, 20, 40, 60], yticks: [-200, 0, 400, 800, 1200],
    hlines: [{ y: 0, s: "e-idle" }],
    areas: rows.slice(0, upto).map(([from, , , lo, hi], i) => ({ x1: from + 0.7, y1: lo, x2: from + 9.3, y2: hi, s: i === upto - 1 ? "is-act" : "is-done" })),
    caps: rows.slice(0, upto).map(([from, , cov, , hi]) => ({ x: from + 5, y: hi + 40, text: cov.toFixed(2), anchor: "middle" })),
});

VIZ["ml21-q2-range"] = {
    title: "Building a range for the repair bill",
    legend: [["lg-act", "current step"], ["lg-done", "finished"]],
    options: [{ value: "pinball", label: "Pinball loss" }, { value: "band", label: "Constant band" }, { value: "quantile", label: "Quantile models" }],
    build(opt = "pinball") {
        if (opt === "pinball") {
            const lossAt = (g) => RENT.reduce((s, v) => s + (v > g ? 0.9 * (v - g) : 0.1 * (g - v)), 0) / RENT.length;
            const draw = (g, done) => stackHTML(chartHTML({
                w: 560, h: 260, x: [650, 1550], y: [0, 450], xlabel: "one guess for all eight rents (EUR)", ylabel: "average pinball loss, q = 0.9",
                xticks: [700, 900, 1100, 1300, 1500], yticks: [0, 100, 200, 300, 400],
                curves: [{ pts: Array.from({ length: 81 }, (_, i) => 700 + i * 10).filter((x) => x <= g).map((x) => [x, lossAt(x)]), s: "e-act" }],
                points: [{ x: g, y: lossAt(g), s: done ? "n-done" : "n-act" }],
            }), rowHTML("rents", RENT.slice().sort((a, b) => a - b).map((v) => ({ t: String(v), c: v < g ? "is-done" : "is-cmp" }))));
            const frames = [{ stage: draw(700, false), note: "Guess <code>700</code>. All other rents are above it, and each miss upwards costs <code>0.9 × miss</code>." }];
            [900, 1000, 1150, 1300, 1450, 1500].forEach((g) => {
                const below = RENT.filter((v) => v < g).length;
                frames.push({ stage: draw(g, false), note: `Guess <code>${g}</code>: <code>${below}</code> rents below (green). Average loss <code>${lossAt(g).toFixed(1)}</code>.` });
            });
            frames.push({ stage: draw(1500, true), note: "<b>Conclusion.</b> The cheapest guess for q = 0.9 is <code>1500</code>, with 7 of 8 rents below it. Pinball loss picks a quantile, not the mean." });
            return frames;
        }
        const rows = opt === "band" ? BAND : QUANT;
        const frames = [{ stage: rangeChart(rows, 0), note: opt === "band" ? "One linear fit, then the same <code>±1.28</code> standard deviations for every flat. The goal is coverage <code>0.80</code>." : "Two fits: <code>q = 0.1</code> for the bottom and <code>q = 0.9</code> for the top. The goal is coverage <code>0.80</code>." }];
        rows.forEach(([from, n, cov, lo, hi], i) => {
            frames.push({ stage: rangeChart(rows, i + 1), note: `Ages <code>${from}</code> to <code>${from === 50 ? 60 : from + 9}</code> (${n} test flats): average range <code>${lo}</code> to <code>${hi}</code> EUR, coverage <code>${cov.toFixed(2)}</code>.` });
        });
        frames.push({ stage: stackHTML(rangeChart(rows, rows.length), rowHTML("verdict", [{ t: opt === "band" ? "same width everywhere" : "width grows with age", c: opt === "band" ? "is-out" : "is-done" }])), note: opt === "band" ? "<b>Conclusion.</b> A constant band is too wide for new flats, too narrow for old ones, and can start below zero." : "<b>Conclusion.</b> Quantile models follow the spread. Coverage still varies by group, so check it on new data." });
        return frames;
    },
};
    }

    /* ---- 22. Curves from Linear Models: Polynomials, Splines & Interactions */
    {
const range22 = (a, b, step) => Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => a + i * step);

/* Theory: the season in viewing requests as four weighted periodic bumps (cubic B-splines, knots 1,4,7,10,13). */
const W22 = [155.0, -71.2, -168.3, 84.6];
const PEAK22 = [10, 1, 4, 7];
const bump22 = (j, m) => {
    let d = Math.abs(m - PEAK22[j]) % 12;
    d = Math.min(d, 12 - d) / 3;
    if (d < 1) return (4 - 6 * d * d + 3 * d * d * d) / 6;
    return d < 2 ? Math.pow(2 - d, 3) / 6 : 0;
};
const MEANS22 = [-48, -94, -136, -100, -63, 0, 35, 111, 115, 90, 79, 10];
const sum22 = (order, k) => (m) => order.slice(0, k).reduce((s, j) => s + W22[j] * bump22(j, m), 0);
const season22 = (spec) => chartHTML({
    w: 560, h: 300, x: [0.5, 13.5], y: [-190, 170], xlabel: "month (13 = January again)", ylabel: "requests above average",
    xticks: [1, 4, 7, 10, 13], yticks: [-150, -75, 0, 75, 150], hlines: [{ y: 0 }],
    vlines: spec.knots ? [1, 4, 7, 10, 13].map((x) => ({ x })) : [],
    curves: (spec.curves || []).map(([f, s, dash]) => ({ pts: range22(1, 13, 0.15).map((m) => [m, f(m)]), s, dash })),
    points: MEANS22.map((v, i) => ({ x: i + 1, y: v, s: "n-cmp", r: 4 })).concat(spec.points || []),
});

VIZ["ml22-build-curve"] = {
    title: "Four weighted bumps add up to the season in viewing requests",
    legend: [["lg-cmp", "data"], ["lg-act", "running sum"], ["lg-done", "dashed: new bump, solid: finished"]],
    build() {
        const order = [1, 2, 3, 0];
        const frames = [];
        frames.push({ stage: season22({}), note: "Each dot is one calendar month: its average over 2023-2026 after removing the trend of <code>9</code> requests per month. No straight line fits this wave." });
        frames.push({ stage: season22({ knots: true }), note: "Place knots at months <code>1, 4, 7, 10, 13</code>. A periodic spline has one bump fewer than knots: <code>4</code> columns." });
        order.forEach((j, i) => {
            const curves = [[(m) => W22[j] * bump22(j, m), "e-done", true], [sum22(order, i + 1), "e-act", false]];
            frames.push({ stage: season22({ knots: true, curves }), note: `Bump ${i + 1} peaks at month <code>${PEAK22[j]}</code>. Its weight is <code>${W22[j]}</code>. Multiply the bump by the weight and add it to the sum.` });
        });
        const full = sum22(order, 4);
        frames.push({ stage: season22({ knots: true, curves: [[full, "e-done", false]] }), note: "All four bumps are in. Least squares chose the four weights together so that the sum runs close to the dots." });
        frames.push({ stage: season22({ curves: [[full, "e-done", false]], points: [1, 13].map((x) => ({ x, y: full(x), s: "n-done", r: 7 })) }), note: `Month <code>1</code> and month <code>13</code> both give <code>${full(1).toFixed(1)}</code>. The year closes without a gap.` });
        frames.push({ stage: season22({ knots: true, curves: [[full, "e-done", false]], points: [{ x: 9, y: full(9), s: "n-act", r: 7 }] }), note: "<b>Conclusion.</b> The model is still a weighted sum of columns. The curve comes from the columns. More knots follow the data more closely, but can start to follow the noise." });
        return frames;
    },
};

/* Question 1: the 2 x 2 table by hand */
VIZ["ml22-q1-interaction"] = {
    title: "Four flats, two models: added effects or a product column",
    legend: [["lg-act", "current flat"], ["lg-done", "exact"], ["lg-out", "missed"]],
    options: [{ value: "add", label: "Effects added up" }, { value: "prod", label: "With the product column" }],
    build(opt = "add") {
        const prod = opt === "prod";
        const flats = [[50, 0, 950, 850], [100, 0, 1450, 1550], [50, 1, 1350, 1450], [100, 1, 2250, 2150]];
        const table = (done, act) => {
            const head = ["area", "centre"].concat(prod ? ["area × centre"] : [], ["true rent", "predicted", "miss"]);
            const rows = [head];
            const marks = {};
            head.forEach((_, c) => { marks[`0,${c}`] = "is-head"; });
            flats.forEach(([a, c, rent, add], i) => {
                const pred = prod ? rent : add;
                const show = i < done;
                rows.push([a, c].concat(prod ? [a * c] : [], [rent, show ? pred : "?", show ? rent - pred : "?"]));
                const n = head.length;
                if (i === act) head.forEach((_, k) => { marks[`${i + 1},${k}`] = "is-act"; });
                else if (show) marks[`${i + 1},${n - 1}`] = rent === pred ? "is-done" : "is-cmp";
            });
            return dataGridHTML(rows, marks);
        };
        const formula = (t) => rowHTML("model", [{ t, c: "is-cmp" }]);
        const f = prod ? "450 + 10·area + 0·centre + 8·(area × centre)" : "150 + 14·area + 600·centre";
        const frames = [];
        const stage = (done, act, extra) => stackHTML(formula(f), table(done, act), extra || "");
        frames.push({ stage: stage(0, -1), note: "Four flats. In the centre a square metre costs <code>18</code> EUR, outside it <code>10</code> EUR." });
        frames.push({ stage: stage(0, -1, rowHTML("premium", ["at 50 m²: 400", "at 100 m²: 800"])), note: "The centre is worth <code>400</code> EUR on a small flat and <code>800</code> EUR on a large one. The effect of one feature depends on the other." });
        flats.forEach(([a, c, rent, add], i) => {
            const pred = prod ? rent : add;
            const how = prod ? `450 + 10×${a} + 8×${a * c}` : `150 + 14×${a} + 600×${c}`;
            frames.push({ stage: stage(i + 1, i), note: `Flat ${i + 1}: <code>${how} = ${pred}</code>. The true rent is <code>${rent}</code>, so the miss is <code>${rent - pred}</code>.` });
        });
        frames.push({ stage: stage(4, -1), note: prod ? "All four misses are <code>0</code>. The product column carries the part that depends on both features." : "The misses alternate between <code>+100</code> and <code>−100</code>. No choice of the three numbers removes this pattern." });
        frames.push({ stage: stage(4, -1, rowHTML("RMSE", [{ t: prod ? "0 EUR" : "100 EUR", c: prod ? "is-done" : "is-out" }])), note: prod ? "<b>Conclusion.</b> One extra column made the fit exact. You have to guess which pairs to multiply: with many features there are many pairs." : "<b>Conclusion.</b> An additive model gives the centre one fixed bonus. To let the bonus grow with size, add the column <code>area × centre</code>." });
        return frames;
    },
};

/* Question 2: polynomials of rising degree on 15 flats (values from scikit-learn, area 25..140 in steps of 5) */
const PTS22 = [[26, 670], [28, 340], [28, 550], [41, 770], [46, 530], [48, 590], [48, 950], [53, 810], [54, 920], [68, 1000], [98, 1230], [101, 1100], [110, 1390], [125, 1640], [136, 1550]];
const FITS22 = {
    1: [518, 567, 617, 666, 715, 765, 814, 864, 913, 962, 1012, 1061, 1110, 1160, 1209, 1259, 1308, 1357, 1407, 1456, 1505, 1555, 1604, 1654],
    3: [501, 559, 616, 670, 723, 774, 825, 874, 922, 969, 1016, 1063, 1109, 1156, 1203, 1250, 1298, 1347, 1397, 1448, 1501, 1555, 1612, 1670],
    5: [583, 506, 523, 593, 689, 787, 875, 945, 993, 1024, 1040, 1051, 1062, 1084, 1122, 1180, 1261, 1360, 1469, 1573, 1649, 1666, 1581, 1343],
    12: [765, 398, 445, 599, 722, 788, 823, 871, 957, 1079, 1209, 1306, 1337, 1296, 1216, 1162, 1205, 1379, 1625, 1781, 1641, 1212, 1289, 4562],
};
VIZ["ml22-q2-degree"] = {
    title: "Raising the degree on 15 flats: training error against cross-validation",
    legend: [["lg-act", "current fit"], ["lg-done", "chosen"], ["lg-out", "rejected"]],
    options: [{ value: "train", label: "Pick by training error" }, { value: "cv", label: "Pick by cross-validation" }],
    build(opt = "train") {
        const cv = opt === "cv";
        const info = { 1: ["127.8", "145.7"], 3: ["127.5", "207.7"], 5: ["112.6", "206.3"], 12: ["107.0", "10019.7"] };
        const degrees = [1, 3, 5, 12];
        const stage = (d, seen, win) => stackHTML(
            chartHTML({
                w: 560, h: 270, x: [20, 145], y: [200, 2000], xlabel: "area in m2", ylabel: "rent in EUR", xticks: [30, 60, 90, 120, 140], yticks: [500, 1000, 1500, 2000],
                curves: d ? [{ pts: FITS22[d].map((v, i) => [25 + 5 * i, v]), s: win ? "e-done" : "e-act" }] : [],
                points: PTS22.map(([x, y]) => ({ x, y, s: "n-cmp", r: 4 })),
            }),
            rowHTML(cv ? "CV RMSE" : "train RMSE", degrees.map((k, i) => ({
                t: `degree ${k}: ${i < seen ? (cv ? info[k][1] : info[k][0]) : "?"}`,
                c: win === k ? "is-done" : win && i < seen ? "is-out" : d === k ? "is-active" : "",
            }))),
        );
        const frames = [];
        frames.push({ stage: stage(0, 0), note: cv ? "Same 15 flats. This time each degree is scored on folds that it did not train on: 5-fold cross-validation." : "15 flats from the training set. We raise the degree and watch the error on these same flats." });
        degrees.forEach((d, i) => {
            const text = cv
                ? { 1: "The straight line scores <code>145.7</code> on unseen folds.", 3: "Degree 3 looks almost the same on the chart, but unseen folds say <code>207.7</code>.", 5: "Degree 5 starts to wiggle. CV error <code>206.3</code>, far above the straight line.", 12: "Degree 12 swings wildly. CV error <code>10019.7</code> EUR: useless on new flats." }[d]
                : { 1: "A straight line misses the training flats by <code>127.8</code> EUR (RMSE).", 3: "Degree 3 barely moves the error: <code>127.5</code>.", 5: "Degree 5 bends towards single flats. Training error <code>112.6</code>.", 12: "Degree 12 chases the points. Training error <code>107.0</code>, the lowest so far." }[d];
            frames.push({ stage: stage(d, i + 1), note: text });
        });
        if (cv) {
            frames.push({ stage: stage(1, 4, 1), note: "Cross-validation picks degree <code>1</code>. On the 50 held-out flats it scores <code>110.1</code>; degree 12 scores <code>399.6</code>." });
            frames.push({ stage: stage(1, 4, 1), note: "<b>Conclusion.</b> Choose flexibility with data the model did not train on. It costs five fits per degree." });
        } else {
            frames.push({ stage: stage(12, 4, 12), note: "The rule picks degree <code>12</code>. On the 50 held-out flats this model scores <code>399.6</code>; the straight line scores <code>110.1</code>." });
            frames.push({ stage: stage(12, 4), note: "<b>Conclusion.</b> Training error rewards flexibility, not truth. Never use it to choose the degree." });
        }
        if (frames[frames.length - 1].stage === frames[frames.length - 2].stage) {
            frames[frames.length - 1].stage = stackHTML(stage(1, 4, 1), rowHTML("decision", [{ t: "ship degree 1", c: "is-done" }]));
        }
        return frames;
    },
};

/* Question 3: the forecast with the trend held at month 48 while only the month column changes (1..13, step 0.5) */
const SEASON22 = {
    num: [1095, 1104, 1114, 1124, 1134, 1143, 1153, 1163, 1173, 1182, 1192, 1202, 1211, 1221, 1231, 1241, 1250, 1260, 1270, 1280, 1289, 1299, 1309, 1318, 1328],
    poly: [1150, 1117, 1096, 1085, 1083, 1089, 1101, 1118, 1140, 1164, 1190, 1217, 1243, 1267, 1289, 1306, 1317, 1322, 1319, 1308, 1286, 1252, 1206, 1147, 1072],
    per: [1154, 1129, 1108, 1093, 1084, 1084, 1092, 1109, 1134, 1164, 1196, 1228, 1258, 1282, 1302, 1314, 1321, 1320, 1311, 1294, 1271, 1243, 1213, 1183, 1154],
};
VIZ["ml22-q3-month"] = {
    title: "Three ways to write the month, and what happens at New Year",
    legend: [["lg-act", "forecast so far"], ["lg-done", "joins up"], ["lg-out", "gap"]],
    options: [{ value: "num", label: "Month as a number" }, { value: "poly", label: "Cubic polynomial" }, { value: "per", label: "Periodic spline" }],
    build(opt = "num") {
        const v = SEASON22[opt];
        const at = (m) => v[(m - 1) * 2];
        const chart = (upto, points, vlines) => chartHTML({
            w: 560, h: 280, x: [0.5, 13.5], y: [1000, 1400], xlabel: "month (13 = January again)", ylabel: "requests, trend held fixed",
            xticks: [1, 3, 5, 7, 9, 11, 13], yticks: [1000, 1100, 1200, 1300, 1400], vlines: vlines || [],
            curves: upto ? [{ pts: v.slice(0, (upto - 1) * 2 + 1).map((y, i) => [1 + i / 2, y]), s: "e-act" }] : [],
            points,
        });
        const dot = (m, s, label) => ({ x: m, y: at(m), s, r: 6, label });
        const rmse = { num: "64.1", poly: "36.9", per: "34.8" }[opt];
        const what = { num: "one column: the number 1 to 12", poly: "three columns: month, month², month³", per: "three periodic spline columns" }[opt];
        const frames = [];
        frames.push({ stage: chart(0, [dot(1, "n-cmp", `Jan ${at(1)}`)]), note: `The season columns here are ${what}. The trend column is held at month 48 so that only the season moves.` });
        [3, 6, 9, 12].forEach((m) => {
            const extra = { num: { 3: "Each month adds the same step.", 6: "It keeps climbing through the spring.", 9: "September is the true peak, but a line cannot peak.", 12: "December is the highest point." }, poly: { 3: "The cubic dips early in the year.", 6: "It climbs towards summer.", 9: "It peaks around late summer.", 12: "It falls towards December." }, per: { 3: "The spline dips early in the year.", 6: "It climbs towards summer.", 9: "It peaks around late summer.", 12: "It falls towards December." } }[opt][m];
            frames.push({ stage: chart(m, [dot(1, "n-cmp"), dot(m, "n-act", `${at(m)}`)]), note: `Month ${m}: <code>${at(m)}</code> requests. ${extra}` });
        });
        const good = opt === "per";
        frames.push({ stage: chart(13, [dot(1, "n-cmp", `${at(1)}`), dot(13, good ? "n-done" : "n-out")], [{ x: 12 }]), note: `Month 13 is January again, so it should give the January value. It gives <code>${at(13)}</code>; January gives <code>${at(1)}</code>.` });
        frames.push({ stage: chart(13, [dot(1, good ? "n-done" : "n-out", `Jan ${at(1)}`), dot(13, good ? "n-done" : "n-out", `${at(13)}`)]), note: good ? "The two ends meet exactly: gap <code>0</code>. December to January changes by <code>59</code>; the true seasonal step is <code>60</code>." : opt === "num" ? "December to January drops by <code>214</code> requests. The data does nothing like that: the true seasonal step is <code>60</code>." : `The curve ends <code>${at(1) - at(13)}</code> requests below where it began. Nothing ties the two ends together.` });
        frames.push({ stage: stackHTML(chart(13, [dot(1, good ? "n-done" : "n-out"), dot(13, good ? "n-done" : "n-out")]), rowHTML("test 2026", [{ t: `RMSE ${rmse}`, c: good ? "is-done" : "is-out" }])), note: good ? "<b>Conclusion.</b> A periodic spline gives the smallest test error here and no jump. You must set the knots so that the period is 12." : opt === "num" ? "<b>Conclusion.</b> A circular feature written as a straight number gives the wrong shape and a jump at the wrap." : "<b>Conclusion.</b> The cubic scores almost as well on the test year, but a score does not show the gap at New Year. Use a periodic basis." });
        return frames;
    },
};
    }

    /* ---- 23. Stochastic Gradient Descent & Online Learning */
    {
const f23 = (v, d = 0) => {
    const s = Math.abs(v).toLocaleString("en-GB", { maximumFractionDigits: d });
    return (v < 0 && s !== "0" ? "−" : "") + s;
};
const SMALL23 = [[30, 700], [45, 780], [50, 950], [62, 900], [70, 1150], [85, 1100], [100, 1500], [120, 1450]];
const ORDER23 = [6, 1, 7, 0, 4, 3, 5, 2];

VIZ["ml23-stream-line"] = {
    title: "Eight flats arrive one at a time and each nudges the line (eta = 0.5)",
    legend: [["lg-act", "flat arriving now"], ["lg-done", "already seen"], ["lg-cmp", "not seen yet"]],
    build() {
        const chart = (w, b, seen, cur, old) => {
            const line = (ww, bb, s, dash) => ({ x1: 20, y1: bb + (ww * (20 - 70)) / 50, x2: 130, y2: bb + (ww * (130 - 70)) / 50, s, dash });
            return chartHTML({
                w: 560, h: 300, x: [20, 130], y: [600, 1700], xlabel: "area in m2", ylabel: "rent in EUR", xticks: [30, 60, 90, 120], yticks: [700, 1000, 1300, 1600],
                lines: (old ? [line(old[0], old[1], "e-idle", true)] : []).concat([line(w, b, "e-act")]),
                points: SMALL23.map(([x, y], i) => ({ x, y, s: i === cur ? "n-act" : seen.includes(i) ? "n-done" : "n-cmp", r: i === cur ? 8 : 6 })),
            });
        };
        let w = 0, b = 1000;
        const seen = [];
        const frames = [{ stage: chart(w, b, seen, -1), note: "A first guess: every flat costs <code>1000</code> EUR (<code>w = 0</code>, <code>b = 1000</code>). The model is <code>rent = b + w × (area − 70) / 50</code>." }];
        ORDER23.forEach((i) => {
            const [area, rent] = SMALL23[i];
            const x = (area - 70) / 50, miss = w * x + b - rent, old = [w, b];
            w -= 0.5 * miss * x;
            b -= 0.5 * miss;
            frames.push({ stage: chart(w, b, seen, i, old), note: `Flat <code>${area} m2, ${rent}</code>: miss <code>${f23(miss)}</code>. New <code>w = ${f23(w)}</code>, <code>b = ${f23(b)}</code>. Dashed: the line before this flat.` });
            seen.push(i);
        });
        frames.push({ stage: chart(w, b, seen, -1), note: `<b>Conclusion.</b> After one pass: <code>w = ${f23(w)}</code>, <code>b = ${f23(b)}</code>. Each flat moved the line towards itself, so the last flats have the most say. A large <code>eta</code> learns fast but keeps jumping.` });
        return frames;
    },
};

VIZ["ml23-q1-by-hand"] = {
    title: "Three updates: predict, miss, step",
    legend: [["lg-act", "current flat"], ["lg-done", "finished"]],
    build() {
        const flats = [[100, 1500], [45, 780], [120, 1450]];
        const rows = [["flat", "x", "prediction", "miss", "new w", "new b"]].concat(flats.map(([a, r]) => [`${a} m2, ${r}`, "", "", "", "", ""]));
        const view = (act) => {
            const marks = {};
            rows[0].forEach((_, c) => { marks[`0,${c}`] = "is-head"; });
            for (let r = 1; r <= 3; r++) rows[r].forEach((v, c) => { if (r === act) marks[`${r},${c}`] = "is-act"; else if (r < act) marks[`${r},${c}`] = "is-done"; });
            return dataGridHTML(rows.map((r) => r.slice()), marks);
        };
        const frames = [{ stage: view(0), note: "Start with <code>w = 0</code>, <code>b = 1000</code>, <code>eta = 0.5</code>. The three flats arrive top to bottom." }];
        let w = 0, b = 1000;
        flats.forEach(([area, rent], i) => {
            const r = i + 1, x = (area - 70) / 50, pred = w * x + b, miss = pred - rent;
            rows[r][1] = f23(x, 2);
            rows[r][2] = f23(pred, 2);
            frames.push({ stage: view(r), note: `Predict: <code>${f23(w, 3)} × ${f23(x, 2)} + ${f23(b, 3)} = ${f23(pred, 2)}</code>.` });
            rows[r][3] = f23(miss, 2);
            frames.push({ stage: view(r), note: `Miss: <code>${f23(pred, 2)} − ${rent} = ${f23(miss, 2)}</code>. ${miss < 0 ? "Too low, so the step goes up." : "Too high, so the step goes down."}` });
            w -= 0.5 * miss * x;
            b -= 0.5 * miss;
            rows[r][4] = f23(w, 3);
            rows[r][5] = f23(b, 3);
            frames.push({ stage: view(r), note: `Step: <code>w</code> moves by <code>${f23(-0.5 * miss * x, 3)}</code> (miss × x × 0.5), <code>b</code> by <code>${f23(-0.5 * miss, 3)}</code>.` });
        });
        frames.push({ stage: view(4), note: "<b>Conclusion.</b> <code>w = 323.125</code>, <code>b = 1126.875</code>, the same as <code>SGDRegressor</code>. Both updates of a step use the same old miss." });
        return frames;
    },
};

VIZ["ml23-q2-scaling"] = {
    title: "The first five updates of SGDRegressor on the first five training flats",
    legend: [["lg-act", "current update"], ["lg-done", "sane"], ["lg-cmp", "exploding"], ["lg-out", "diverged weight"]],
    options: [{ value: "raw", label: "Raw columns" }, { value: "scaled", label: "Scaled first" }],
    build(opt = "raw") {
        const data = [[[26, 5.7, 29, 1], 670], [[46, 11.3, 23, 0], 530], [[125, 4, 58, 1], 1640], [[48, 4.3, 32, 1], 950], [[41, 6.5, 32, 1], 770]];
        const mean = [81.2067, 5.9173, 31.9933, 0.5333], sd = [33.9557, 3.2119, 17.5619, 0.4989];
        const raw = opt === "raw";
        const head = ["update", "prediction", "true rent", "weight of area"];
        const rows = [head].concat(data.map(([, y], i) => [String(i + 1), "", String(y), ""]));
        const view = (act) => {
            const marks = {};
            head.forEach((_, c) => { marks[`0,${c}`] = "is-head"; });
            for (let r = 1; r <= act && r <= 5; r++) marks[`${r},3`] = marks[`${r},1`] = raw && r > 1 ? "is-cmp" : "is-done";
            if (act >= 1 && act <= 5) { marks[`${act},0`] = "is-act"; marks[`${act},3`] = "is-act"; }
            return dataGridHTML(rows.map((r) => r.slice()), marks);
        };
        const bars = (w) => rowHTML("weights now (area, distance, age, balcony)", w.map((v) => ({ t: f23(v, 1), c: Math.abs(v) > 1000 ? "is-out" : "is-done" })));
        let w = [0, 0, 0, 0], b = 0;
        const frames = [{ stage: stackHTML(view(0), bars(w)), note: raw ? "All weights start at 0. The raw columns have very different sizes: area <code>26</code>, balcony <code>1</code>." : "Each column is standardised first: subtract the mean, divide by the standard deviation. All values are now small." }];
        data.forEach(([row, y], i) => {
            const x = raw ? row : row.map((v, j) => (v - mean[j]) / sd[j]);
            const t = i + 1, eta = 0.01 / Math.pow(t, 0.25), pred = x.reduce((s, v, j) => s + v * w[j], b), miss = pred - y;
            w = w.map((v, j) => v * (1 - eta * 0.0001) - eta * miss * x[j]);
            b -= eta * miss;
            rows[t][1] = f23(pred);
            rows[t][3] = f23(w[0], 1);
            const why = raw
                ? (t === 1 ? "The step is <code>0.01 × 670 × 26</code>, far too big for one flat." : "The miss is bigger than before, so the step is bigger still and flips the sign.")
                : "A small, calm step towards this flat.";
            frames.push({ stage: stackHTML(view(t), bars(w)), note: `Update ${t}: miss <code>${f23(miss)}</code>, weight of area becomes <code>${f23(w[0], 1)}</code>. ${why}` });
        });
        frames.push({ stage: stackHTML(view(6), bars(w)), note: raw ? "<b>Conclusion.</b> Each step overshoots more than the last. After a full fit the test RMSE is <code>3.7e+12</code> and nothing warns you. Scale the features." : "<b>Conclusion.</b> The weights stay small and change calmly. They need many more updates, and after a full fit the test RMSE is <code>70.1</code> EUR." });
        return frames;
    },
};

VIZ["ml23-q3-order"] = {
    title: "Test RMSE after each chunk of 500 flats",
    legend: [["lg-act", "newest chunk"], ["lg-done", "RMSE under 100"], ["lg-out", "RMSE over 100"]],
    options: [{ value: "sorted", label: "Sorted by area" }, { value: "shuffled", label: "Shuffled first" }],
    build(opt = "sorted") {
        const sorted = [1174, 1171, 1168, 1162, 1153, 1138, 1117, 1084, 1041, 987, 918, 844, 779, 731, 700, 686, 681, 684, 688, 692];
        const mixed = [326, 133, 80, 68, 66, 67, 67, 67, 67, 67, 68, 68, 68, 68, 68, 68, 68, 68, 68, 68];
        const areas = [[25, 31], [31, 36], [36, 42], [42, 47], [47, 53], [53, 59], [59, 64], [64, 70], [70, 76], [76, 81], [81, 88], [88, 94], [94, 99], [99, 105], [105, 110], [110, 116], [116, 122], [122, 128], [128, 134], [134, 140]];
        const s = opt === "sorted" ? sorted : mixed;
        const view = (k) => {
            const marks = {};
            for (let i = 0; i < k; i++) marks[i] = i === k - 1 ? "is-act" : s[i] > 100 ? "is-out" : "is-done";
            const shown = s.slice(0, k);
            const label = k === 0 ? "no chunk yet" : opt === "sorted" ? `areas ${areas[k - 1][0]} to ${areas[k - 1][1]} m2` : "areas 25 to 140 m2, all sizes mixed";
            return stackHTML(k ? barsHTML(shown, marks) : rowHTML("chunks to come", ["20 chunks of 500 flats"]), rowHTML("newest chunk", [{ t: label, c: k ? "is-act" : "" }]), rowHTML("test RMSE", [{ t: k ? `${s[k - 1]} EUR` : "none", c: k ? (s[k - 1] > 100 ? "is-out" : "is-done") : "" }]));
        };
        const frames = [{ stage: view(0), note: opt === "sorted" ? "The query returns the smallest flats first. The test set holds flats of all sizes." : "The same 10,000 flats, shuffled before chunking." }];
        [1, 2, 3, 4, 6, 9, 12, 15, 18, 20].forEach((k) => {
            let why;
            if (opt === "sorted") why = k <= 6 ? "The model has only seen small flats." : k <= 15 ? "Larger flats arrive and pull the line round, but the steps are smaller now." : "The error has stopped falling.";
            else why = k < 4 ? "Every chunk shows the whole market, so the error drops fast." : "The error sits near the noise in the rents.";
            frames.push({ stage: view(k), note: `After chunk <code>${k}</code>: RMSE <code>${s[k - 1]}</code>. ${why}` });
        });
        frames.push({ stage: stackHTML(view(20), rowHTML("final model", [{ t: opt === "sorted" ? "order broke it" : "order was fair", c: opt === "sorted" ? "is-out" : "is-done" }])), note: opt === "sorted" ? "<b>Conclusion.</b> Same rows, but the final RMSE is <code>692</code> EUR. With <code>partial_fit</code>, the order of the batches is your job." : "<b>Conclusion.</b> RMSE <code>68</code> EUR. Shuffling costs an extra step and saves the model." });
        return frames;
    },
};
    }

    /* ---- 24. Support Vector Machines & the Kernel Trick */
    {
const axes = { x: [0, 6], y: [0, 6], xlabel: "photo score", ylabel: "price score", xticks: [0, 2, 4, 6], yticks: [0, 2, 4, 6], w: 460, h: 340 };
const CLEAN = [[1, 1, -1], [2, 1, -1], [1, 2, -1], [4, 3, 1], [5, 4, 1], [4, 5, 1]];
const ALL = [...CLEAN, [3, 3, -1], [2.5, 1.5, 1]];
/* the line w0*x + w1*y + b = level, as two points (clipped by the chart) */
const level = (w, b, k, s, dash) => (Math.abs(w[1]) < 1e-9
    ? { x1: (k - b) / w[0], y1: 0, x2: (k - b) / w[0], y2: 6, s, dash }
    : { x1: 0, y1: (k - b) / w[1], x2: 6, y2: (k - b - w[0] * 6) / w[1], s, dash });
const street = (w, b) => [level(w, b, 0, "e-act"), level(w, b, -1, "e-idle", true), level(w, b, 1, "e-idle", true)];
const dot = (p, s, r) => ({ x: p[0], y: p[1], s, r: r || (p[2] > 0 ? 8 : 6) });
const classDots = (pts) => pts.map((p) => dot(p, p[2] > 0 ? "n-done" : "n-cmp"));

VIZ["ml24-c-sweep"] = {
    title: "Raising C on eight flats: the street narrows and turns",
    legend: [["lg-done", "fast (+1)"], ["lg-cmp", "slow (−1)"], ["lg-act", "on or inside the street"], ["lg-out", "wrong side"]],
    build() {
        const runs = [
            [0.01, [0.085, 0.065], -0.418, "18.69", "Violations are almost free. The street is wider than the whole picture and all 8 flats are support vectors."],
            [0.1, [0.383, 0.283], -1.95, "4.20", "The price rises tenfold. The street shrinks to <code>4.20</code> and two flats are still on the wrong side."],
            [0.3, [0.483, 0.183], -1.85, "3.87", "The street turns. Its width is now <code>3.87</code>."],
            [1, [1, 0], -3, "2.00", "At the default <code>C=1</code> the boundary is <code>photo = 3</code>. The flat at (2.5, 1.5) pays a loss of 1.5."],
            [10, [2.2, -0.6], -4.8, "0.88", "Errors are expensive now. The street is only <code>0.88</code> wide and begins to tilt towards the awkward flats."],
            [100, [12.069, -5.172], -21.414, "0.15", "A thin, steep street with width <code>0.15</code> gets all 8 training flats right."],
        ];
        const frames = [{ stage: chartHTML({ ...axes, points: classDots(ALL) }), note: "Eight flats. Six are tidy. A slow flat sits at (3, 3) and a fast one at (2.5, 1.5), each among the other class." }];
        frames.push({ stage: chartHTML({ ...axes, points: ALL.map((p, i) => dot(p, i > 5 ? "n-act" : p[2] > 0 ? "n-done" : "n-cmp")) }), note: "No wide street can put all eight on the right side. <code>C</code> sets the price of each violation." });
        runs.forEach(([C, w, b, width, text]) => {
            const points = ALL.map((p) => {
                const m = p[2] * (w[0] * p[0] + w[1] * p[1] + b);
                return dot(p, m < -0.005 ? "n-out" : m <= 1.005 ? "n-act" : p[2] > 0 ? "n-done" : "n-cmp");
            });
            frames.push({ stage: stackHTML(rowHTML("setting", [{ t: `C = ${C}`, c: "is-act" }, `width ${width}`]), chartHTML({ ...axes, lines: street(w, b), points })), note: text });
        });
        frames.push({ stage: stackHTML(rowHTML("width", ["18.69", "4.20", "3.87", "2.00", "0.88", { t: "0.15", c: "is-out" }]), chartHTML({ ...axes, lines: street([12.069, -5.172], -21.414), points: classDots(ALL) })), note: "<b>Conclusion.</b> Larger <code>C</code> buys fewer training errors with a narrower street. A thin street that bends to two odd flats is likely to fail on new ones: choose <code>C</code> by cross-validation." });
        return frames;
    },
};

VIZ["ml24-q1-by-hand"] = {
    title: "Scoring flats with f = 0.5·photo + 0.5·price − 2.5",
    legend: [["lg-done", "fast (+1)"], ["lg-cmp", "slow (−1)"], ["lg-act", "being scored"]],
    build() {
        const w = [0.5, 0.5], b = -2.5;
        const f = (p) => w[0] * p[0] + w[1] * p[1] + b;
        const show = (lines, active, extra, chips, caps = []) => stackHTML(rowHTML("f(x)", chips.length ? chips : ["not scored yet"]), chartHTML({
            ...axes, lines, caps, points: [...CLEAN.map((p, i) => dot(p, i === active ? "n-act" : p[2] > 0 ? "n-done" : "n-cmp")), ...extra],
        }));
        const frames = [{ stage: show([], -1, [], []), note: "Six flats: three slow (−1), three fast (+1)." }];
        frames.push({ stage: show([level(w, b, 0, "e-act")], -1, [], []), note: "The boundary is <code>f(x) = 0</code>, which is <code>photo + price = 5</code>." });
        const seen = [];
        CLEAN.forEach((p, i) => {
            seen.push({ t: `(${p[0]},${p[1]}) ${f(p)}`, c: Math.abs(f(p)) === 1 ? "is-done" : "" });
            if (i === 0 || i === 4) return;
            if (i === 5) seen[seen.length - 1].c = "";
            const note = i === 5 ? "All six are scored. A flat with <code>y · f = 1</code> stands on a kerb." : `Flat (${p[0]}, ${p[1]}): <code>f = ${f(p)}</code>${Math.abs(f(p)) === 1 ? ", so it stands on a kerb." : "."}`;
            frames.push({ stage: show([level(w, b, 0, "e-act")], i, [], seen.slice()), note });
        });
        frames.push({ stage: show(street(w, b), -1, [], seen.slice()), note: "The kerbs are <code>photo + price = 3</code> and <code>= 7</code>. Width <code>2 / √0.5 = 2.83</code>." });
        frames.push({ stage: show(street(w, b), -1, [{ x: 3, y: 3, s: "n-act", r: 8 }], seen.slice(), [{ x: 2.8, y: 3.2, text: "new: f = 0.5", anchor: "end" }]), note: "A new flat at (3, 3) scores <code>0.5</code>: predicted fast, but inside the street." });
        frames.push({ stage: show(street(w, b), -1, [{ x: 3, y: 3, s: "n-out", r: 8 }], seen.slice(), [{ x: 2.8, y: 3.2, text: "loss 1.5", anchor: "end" }]), note: "<b>Conclusion.</b> If it turns out slow, its loss is <code>max(0, 1 + 0.5) = 1.5</code>. A score near 0 means low confidence, and it is not a probability." });
        return frames;
    },
};

VIZ["ml24-q2-always-no"] = {
    title: "Three SVMs on the same 50 test flats",
    legend: [["lg-done", "correct"], ["lg-out", "wrong"], ["lg-act", "current step"]],
    options: [{ value: "raw", label: "Raw columns" }, { value: "scaled", label: "Scaled" }, { value: "balanced", label: "Scaled and balanced" }],
    build(opt = "raw") {
        const cm = { raw: [32, 0, 18, 0], scaled: [28, 4, 13, 5], balanced: [25, 7, 6, 12] }[opt];
        const [tn, fp, fn, tp] = cm;
        const acc = ((tn + tp) / 50).toFixed(2);
        const spread = opt === "raw" ? ["rent 346.42", "distance 3.18", "balcony 0.50"] : ["rent 1", "distance 1", "balcony 1"];
        const grid = (n, mark) => {
            const v = [n > 0 ? tn : "?", n > 1 ? fp : "?", n > 2 ? fn : "?", n > 3 ? tp : "?"];
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,0": "is-head", "2,0": "is-head" };
            ["1,1", "1,2", "2,1", "2,2"].forEach((k, i) => { if (i < n) marks[k] = i === mark ? "is-act" : i === 0 || i === 3 ? "is-done" : "is-cmp"; });
            return dataGridHTML([["", "said slow", "said fast"], ["is slow", v[0], v[1]], ["is fast", v[2], v[3]]], marks);
        };
        const top = (step) => rowHTML("step", ["columns", "kernel", "predict", "count"].map((t, i) => ({ t, c: i === step ? "is-act" : i < step ? "is-done" : "" })));
        const frames = [
            { stage: stackHTML(top(0), rowHTML("flats", ["32 slow", "18 fast"])), note: "The test set: 32 slow flats and 18 fast ones. Always saying slow would score <code>0.64</code>." },
            { stage: stackHTML(top(0), rowHTML("spread", spread)), note: opt === "raw" ? "Raw spread (standard deviation) of three columns. Rent is about 100 times wider than distance." : "After <code>StandardScaler</code> every column has spread 1, so each one can matter." },
            { stage: stackHTML(top(1), rowHTML("kernel", ["rbf", opt === "raw" ? { t: "gamma ≈ 0.0000009", c: "is-out" } : { t: "gamma ≈ 0.17", c: "is-done" }])), note: opt === "raw" ? "The huge variance of rent makes <code>gamma=\"scale\"</code> tiny. Flats that differ by 100 EUR still look almost identical." : "<code>gamma=\"scale\"</code> is now about <code>1/6</code>: similarity fades over a sensible distance." },
            { stage: stackHTML(top(1), rowHTML("C per class", opt === "balanced" ? [{ t: "slow 0.80", c: "is-cmp" }, { t: "fast 1.34", c: "is-act" }] : ["slow 1.00", "fast 1.00"])), note: opt === "balanced" ? "<code>class_weight=\"balanced\"</code> makes a violation by a fast flat more expensive." : "Both classes pay the same price per violation." },
            { stage: stackHTML(top(2), grid(0, -1)), note: "Predict all 50 test flats and sort them into four boxes." },
        ];
        const texts = [`<code>${tn}</code> slow flats correctly called slow.`, `<code>${fp}</code> slow flats wrongly called fast.`, `<code>${fn}</code> fast flats missed.`, `<code>${tp}</code> fast flats found, out of 18.`];
        texts.forEach((t, i) => frames.push({ stage: stackHTML(top(3), grid(i + 1, i)), note: t }));
        const verdict = { raw: "It never says fast: the accuracy is only the share of slow flats.", scaled: "Scaling lets it learn, yet it finds only 5 of 18 fast flats.", balanced: "It finds 12 of 18 fast flats at the price of 7 false alarms." }[opt];
        frames.push({ stage: stackHTML(rowHTML("accuracy", [{ t: acc, c: opt === "raw" ? "is-out" : "is-done" }]), grid(4, -1)), note: `<b>Conclusion.</b> ${verdict} Read the matrix, not only the accuracy.` });
        return frames;
    },
};

VIZ["ml24-q3-flat-svr"] = {
    title: "Predicted rent against real rent, 16 test flats",
    legend: [["lg-act", "new points"], ["lg-done", "plotted"], ["lg-idle", "perfect prediction"]],
    options: [{ value: "def", label: "Default SVR" }, { value: "c", label: "C = 1000" }, { value: "lin", label: "Linear, epsilon 60" }],
    build(opt = "def") {
        const real = [1270, 1250, 1120, 630, 730, 1260, 810, 1190, 480, 1210, 1070, 1650, 1040, 970, 660, 1630];
        const pred = {
            def: [1099, 1096, 1080, 1073, 1072, 1098, 1076, 1091, 1072, 1106, 1082, 1100, 1082, 1086, 1074, 1101],
            c: [1349, 1174, 1209, 616, 826, 1284, 828, 1254, 479, 1427, 1123, 1512, 1060, 1210, 921, 1397],
            lin: [1351, 1134, 1158, 655, 807, 1240, 785, 1211, 529, 1365, 1078, 1699, 1156, 1083, 744, 1578],
        }[opt];
        const rmse = { def: 336, c: 109, lin: 70 }[opt];
        const chart = (n, from) => chartHTML({
            w: 460, h: 340, x: [400, 1800], y: [400, 1800], xlabel: "real rent in EUR", ylabel: "predicted", xticks: [600, 1000, 1400, 1800], yticks: [600, 1000, 1400, 1800],
            lines: [{ x1: 400, y1: 400, x2: 1800, y2: 1800, s: "e-idle", dash: true }],
            points: real.slice(0, n).map((x, i) => ({ x, y: pred[i], s: i >= from ? "n-act" : "n-done" })),
        });
        const setting = { def: "SVR(): rbf kernel, C = 1, epsilon = 0.1.", c: "The same rbf kernel with <code>C=1000</code>.", lin: "A linear kernel, <code>C=100</code>, and a tube of <code>epsilon=60</code> EUR." }[opt];
        const frames = [
            { stage: chart(0, 0), note: `${setting} A perfect model puts every flat on the dashed line.` },
            { stage: stackHTML(rowHTML("target", ["real rents 480 to 1700 EUR"]), chart(0, 0)), note: "The target spans more than 1200 EUR, so the model must be able to move that far from the middle." },
        ];
        [2, 4, 6, 8, 12, 16].forEach((n, k, all) => {
            const from = k ? all[k - 1] : 0;
            frames.push({ stage: chart(n, from), note: `Flats ${from + 1} to ${n}: real <code>${real[n - 1]}</code> is predicted as <code>${pred[n - 1]}</code>.` });
        });
        const end = { def: "The points form a flat band near 1100: with C = 1 no flat can push a prediction by more than 1 EUR.", c: "The points now follow the line. C has to match the units of the target.", lin: "The points hug the line, close to the noise of about 60 EUR." }[opt];
        frames.push({ stage: stackHTML(rowHTML("test RMSE", [{ t: `${rmse} EUR`, c: opt === "def" ? "is-out" : "is-done" }]), chart(16, 16)), note: `<b>Conclusion.</b> ${end}` });
        return frames;
    },
};

VIZ["ml24-q4-gamma"] = {
    title: "Raising gamma on the Nestly flats",
    legend: [["lg-act", "current gamma"], ["lg-out", "memorising"], ["lg-done", "chosen by the search"]],
    build() {
        const rows = [[0.01, "0.63", "0.63", 116], [0.1, "0.73", "0.65", 122], [1, "0.94", "0.64", 144], [10, "1.00", "0.63", 150]];
        const table = (n, hi, best) => {
            const data = [["gamma", "training", "cross-val", "support vectors"], ...rows.map((r, i) => (i < n ? r : [r[0], "?", "?", "?"]))];
            if (best) data.push(["linear, C=100", "", "0.90", ""]);
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
            if (hi >= 0) for (let c = 0; c < 4; c++) marks[`${hi + 1},${c}`] = hi === 3 ? "is-cmp" : "is-act";
            if (best) { marks["5,0"] = "is-done"; marks["5,2"] = "is-done"; }
            return dataGridHTML(data, marks);
        };
        const frames = [
            { stage: table(0, -1), note: "150 training flats, scaled. Saying slow every time is right for 63% of them." },
            { stage: table(0, 0), note: "Start with <code>gamma=0.01</code>: each support vector reaches far." },
            { stage: table(1, 0), note: "Training and cross-validation are both <code>0.63</code>. Too smooth to learn anything at C = 1." },
            { stage: table(2, 1), note: "<code>gamma=0.1</code>: training rises to <code>0.73</code>, cross-validation only to <code>0.65</code>." },
            { stage: table(3, 2), note: "<code>gamma=1</code>: training <code>0.94</code>, cross-validation falls to <code>0.64</code>. The gap is overfitting." },
            { stage: table(4, 3), note: "<code>gamma=10</code>: training <code>1.00</code>, and all 150 flats are support vectors." },
            { stage: stackHTML(table(4, 3), rowHTML("test", [{ t: "0.64 = always slow", c: "is-out" }])), note: "On new flats every island is too small to reach them, so the score drops to the baseline." },
            { stage: table(4, -1, true), note: "A grid over kernel, C and gamma finds a linear kernel with <code>C=100</code>: cross-validation <code>0.90</code>." },
            { stage: stackHTML(table(4, -1, true), rowHTML("test", [{ t: "0.80", c: "is-done" }])), note: "<b>Conclusion.</b> A perfect training score says nothing. Tune C and gamma together, and let a linear kernel compete." },
        ];
        return frames;
    },
};
    }

    /* ---- 25. Kernel Ridge, Gaussian Processes & Kernel Approximation */
    {
const AREAS = [30, 45, 50, 62, 70, 85, 100, 120];
const RENTS = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const MEAN = 1066.25;
/* solve A x = b by elimination (A is symmetric with a large diagonal) */
const solve = (A, b) => {
    const M = A.map((row, i) => [...row, b[i]]), n = b.length;
    for (let c = 0; c < n; c++) {
        for (let r = 0; r < n; r++) {
            if (r === c) continue;
            const f = M[r][c] / M[c][c];
            M[r] = M[r].map((v, j) => v - f * M[c][j]);
        }
    }
    return M.map((row, i) => row[n] / row[i]);
};
/* GP with fixed values: signal std sf, length-scale l, noise std sn, prior mean MEAN */
const gpFit = (ids, l = 25, sn = 80, sf = 250) => {
    const xs = ids.map((i) => AREAS[i]);
    const sim = (a, b) => sf * sf * Math.exp(-((a - b) ** 2) / (2 * l * l));
    const K = xs.map((a, i) => xs.map((b, j) => sim(a, b) + (i === j ? sn * sn + 1e-6 : 0)));
    const w = solve(K, ids.map((i) => RENTS[i] - MEAN));
    return (x) => {
        const k = xs.map((a) => sim(a, x));
        const v = solve(K, k);
        return {
            mean: MEAN + k.reduce((s, q, i) => s + q * w[i], 0),
            std: Math.sqrt(Math.max(0, sf * sf + sn * sn - k.reduce((s, q, i) => s + q * v[i], 0))),
        };
    };
};
const axes = { w: 560, h: 310, x: [20, 230], y: [400, 1800], xlabel: "area in m2", ylabel: "rent in EUR", xticks: [30, 70, 120, 160, 220], yticks: [600, 1000, 1400, 1800] };

VIZ["ml25-gp-learns"] = {
    title: "A Gaussian process sees the eight flats one at a time",
    legend: [["lg-act", "newest flat and mean rent"], ["lg-done", "band: mean ± 2 std"], ["lg-cmp", "flats already seen"]],
    build() {
        const order = [4, 0, 7, 2, 5, 6, 1, 3];
        const draw = (ids, extra = []) => {
            const f = gpFit(ids);
            return chartHTML({
                ...axes,
                curves: [{ f: (x) => f(x).mean, s: "e-act" }, { f: (x) => f(x).mean + 2 * f(x).std, s: "e-done", dash: true }, { f: (x) => f(x).mean - 2 * f(x).std, s: "e-done", dash: true }],
                points: [...ids.map((i, n) => ({ x: AREAS[i], y: RENTS[i], s: n === ids.length - 1 && !extra.length ? "n-act" : "n-cmp" })), ...extra],
            });
        };
        const at = (ids, x) => { const p = gpFit(ids)(x); return { m: Math.round(p.mean), s: Math.round(p.std) }; };
        const frames = [{ stage: draw([]), note: `Prior, before any data: every area has mean <code>${Math.round(MEAN)}</code> and std <code>${at([], 70).s}</code>. The band is wide and flat. Kernel values are fixed here.` }];
        order.forEach((i, n) => {
            const ids = order.slice(0, n + 1);
            const here = at(ids, AREAS[i]);
            const far = at(ids, 160);
            frames.push({ stage: draw(ids), note: `Add the ${AREAS[i]} m2 flat (${RENTS[i]} EUR). At ${AREAS[i]} m2: mean <code>${here.m}</code>, std <code>${here.s}</code>. At 160 m2 the std is <code>${far.s}</code>.` });
        });
        const far = at(order, 220), mid = at(order, 70);
        frames.push({ stage: draw(order, [{ x: 220, y: far.m, s: "n-out", label: "" }]), note: `Ask about 220 m2: mean <code>${far.m}</code>, std <code>${far.s}</code>. No similar flat exists, so the answer is almost the prior again.` });
        frames.push({ stage: draw(order, [{ x: 70, y: mid.m, s: "n-done" }]), note: `<b>Conclusion.</b> At 70 m2: <code>${mid.m} ± ${mid.s}</code>. At 220 m2: <code>${far.m} ± ${far.s}</code>. The std tells you which answer to trust, as long as the kernel fits the data.` });
        return frames;
    },
};

VIZ["ml25-q1-by-hand"] = {
    title: "Kernel ridge for an 85 m2 flat from three flats",
    legend: [["lg-act", "current step"], ["lg-done", "result"], ["lg-cmp", "input"]],
    options: [{ value: "hand", label: "By hand" }, { value: "lib", label: "KernelRidge" }],
    build(opt = "hand") {
        const a = [30, 70, 120], r = [700, 1150, 1450], mean = 1100, q = 85;
        const sim = (u, v) => Math.exp(-0.001 * (u - v) ** 2);
        const K = a.map((u) => a.map((v) => sim(u, v)));
        const w = solve(K.map((row, i) => row.map((v, j) => v + (i === j ? 0.1 : 0))), r.map((v) => v - mean));
        const k = a.map((u) => sim(u, q));
        const parts = k.map((v, i) => v * w[i]);
        const sum = parts.reduce((s, v) => s + v, 0);
        const head = ["flat", "30 m2", "70 m2", "120 m2"];
        const table = (rows, mark = "") => {
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
            rows.forEach((row, i) => { if (row[0] === mark) row.forEach((_, j) => { marks[`${i + 1},${j}`] = "is-act"; }); });
            return dataGridHTML([head, ...rows], marks);
        };
        const base = [["rent", ...r.map(String)], ["centred", ...r.map((v) => String(v - mean))]];
        const wr = ["weight w", ...w.map((v) => v.toFixed(1))];
        const kr = ["sim to 85", ...k.map((v) => v.toFixed(3))];
        const pr = ["sim × w", ...parts.map((v) => v.toFixed(1))];
        const kGrid = (alpha) => dataGridHTML([["K", "30", "70", "120"], ...a.map((u, i) => [String(u), ...K[i].map((v, j) => (v + (i === j ? alpha : 0)).toFixed(3))])],
            alpha ? { "1,1": "is-act", "2,2": "is-act", "3,3": "is-act" } : { "1,2": "is-cmp", "2,1": "is-cmp" });
        const total = (mean + sum).toFixed(1);
        if (opt === "lib") {
            return [
                { stage: table([base[0]], "rent"), note: "Three flats and their rents. The model has no intercept, so we subtract the mean first." },
                { stage: table(base, "centred"), note: `Mean rent <code>${mean}</code>. Centred targets: <code>-400, 50, 350</code>.` },
                { stage: stackHTML(table(base), codeHTML(["KernelRidge(kernel='rbf', gamma=0.001, alpha=0.1)", ".fit(area, rent - rent.mean())"], { 0: "is-act" })), note: "<code>fit</code> builds the similarity table and solves for one weight per flat." },
                { stage: table([...base, wr], "weight w"), note: `<code>dual_coef_</code> holds the weights: <code>${w.map((v) => v.toFixed(1)).join(", ")}</code>.` },
                { stage: table([...base, wr, kr], "sim to 85"), note: `<code>predict([[85]])</code> first compares 85 m2 with each training flat: <code>${k.map((v) => v.toFixed(3)).join(", ")}</code>.` },
                { stage: stackHTML(table([...base, wr, kr, pr], "sim × w"), chipsHTML([`predict = ${sum.toFixed(1)}`])), note: `It returns the weighted sum, <code>${sum.toFixed(1)}</code>. That is a rent above or below the mean.` },
                { stage: stackHTML(table([...base, wr, kr, pr]), chipsHTML([`${sum.toFixed(1)} + ${mean} = ${total}`], { 0: "is-done" })), note: `<b>Conclusion.</b> Add the mean back: <code>${total} EUR</code>, the same as by hand. The library is shorter, but centring is still your job.` },
            ];
        }
        return [
            { stage: table([base[0]], "rent"), note: "Three flats and their rents. Question: what should an 85 m2 flat cost?" },
            { stage: table(base, "centred"), note: `Subtract the mean <code>${mean}</code>, because kernel ridge has no intercept.` },
            { stage: kGrid(0), note: `Similarity of each pair, <code>exp(−0.001 × distance²)</code>. 30 and 70 m2: <code>${K[0][1].toFixed(3)}</code>.` },
            { stage: kGrid(0.1), note: "Add <code>alpha = 0.1</code> to the diagonal. This stops the weights from growing without limit." },
            { stage: table([...base, wr], "weight w"), note: "Solve <code>(K + alpha I) w = centred rents</code>. Each flat now has one weight." },
            { stage: table([...base, wr, kr], "sim to 85"), note: "Compare the new 85 m2 flat with each flat. The 70 m2 flat is the most similar." },
            { stage: table([...base, wr, kr, pr], "sim × w"), note: `Multiply similarity by weight: <code>${parts.map((v) => v.toFixed(1)).join(", ")}</code>.` },
            { stage: stackHTML(table([...base, wr, kr, pr]), chipsHTML([`sum = ${sum.toFixed(1)}`])), note: `Add the three parts: <code>${sum.toFixed(1)}</code>.` },
            { stage: stackHTML(table([...base, wr, kr, pr]), chipsHTML([`${sum.toFixed(1)} + ${mean} = ${total}`], { 0: "is-done" })), note: `<b>Conclusion.</b> The rent is <code>${total} EUR</code>. It costs one similarity per training flat for every prediction.` },
        ];
    },
};

VIZ["ml25-q2-far-away"] = {
    title: "Walking away from the data with kernel ridge",
    legend: [["lg-act", "model curve"], ["lg-cmp", "training flat"], ["lg-done", "sensible answer"], ["lg-out", "misleading answer"]],
    options: [{ value: "raw", label: "Raw rents" }, { value: "centred", label: "Centred target" }],
    build(opt = "raw") {
        const centred = opt === "centred";
        const sim = (u, v) => Math.exp(-0.001 * (u - v) ** 2);
        const sd = Math.sqrt(RENTS.reduce((s, v) => s + (v - MEAN) ** 2, 0) / RENTS.length);
        const target = RENTS.map((v) => (centred ? (v - MEAN) / sd : v));
        const w = solve(AREAS.map((u, i) => AREAS.map((v, j) => sim(u, v) + (i === j ? 0.1 : 0))), target);
        const f = (x) => { const s = AREAS.reduce((t, u, i) => t + sim(u, x) * w[i], 0); return centred ? MEAN + sd * s : s; };
        const draw = (upto, q, state) => chartHTML({
            ...axes, y: [-100, 1800], yticks: [0, 600, 1200, 1800],
            curves: upto ? [{ pts: Array.from({ length: 81 }, (_, i) => { const x = 25 + ((upto - 25) * i) / 80; return [x, f(x)]; }), s: "e-act" }] : [],
            hlines: [{ y: centred ? MEAN : 0 }],
            caps: [{ x: 25, y: centred ? 1130 : 60, text: centred ? "mean rent 1066" : "0 EUR" }],
            points: [...AREAS.map((x, i) => ({ x, y: RENTS[i], s: "n-cmp" })), ...(q ? [{ x: q, y: f(q), s: state }] : [])],
        });
        const eur = (x) => Math.round(f(x));
        const frames = [
            { stage: draw(0), note: "Eight flats between 30 and 120 m2. Nothing is known about larger ones." },
            { stage: draw(120), note: centred ? "Fit on the centred, scaled rent. The curve follows the flats." : "Fit on the raw rents. Inside the data the curve looks reasonable." },
        ];
        [70, 120, 140, 160, 180, 200, 220].forEach((x) => {
            const bad = x > 120;
            frames.push({
                stage: draw(Math.max(120, x), x, bad ? (centred ? "n-act" : "n-out") : "n-done"),
                note: `At ${x} m2 the model says <code>${eur(x)}</code> EUR.` + (bad ? (centred ? " The similarity fades and the answer drifts to the mean." : " The similarity fades and nothing holds the curve up.") : " Similar flats exist here."),
            });
        });
        frames.push({ stage: draw(230, 220, centred ? "n-act" : "n-out"), note: centred ? `<b>Conclusion.</b> Centring turns 0 into <code>${eur(220)}</code>, the average rent. That is safer, but an RBF kernel still cannot continue the upward trend.` : `<b>Conclusion.</b> <code>${eur(220)}</code> EUR for a penthouse. Without an intercept, far from the data means zero. Centre the target.` });
        return frames;
    },
};

VIZ["ml25-q3-noise"] = {
    title: "What a missing noise term does, shown on the eight flats",
    legend: [["lg-act", "GP mean"], ["lg-cmp", "training flat"], ["lg-done", "good answer at a new flat"], ["lg-out", "poor answer at a new flat"]],
    options: [{ value: "none", label: "No noise term" }, { value: "white", label: "With noise" }],
    build(opt = "none") {
        const none = opt === "none";
        const all = [0, 1, 2, 3, 4, 5, 6, 7];
        const fit = none ? gpFit(all, 1, 0) : gpFit(all, 25, 80);
        const f = (x) => fit(x).mean;
        const draw = (curve, queries = []) => chartHTML({
            ...axes, x: [20, 130], xticks: [30, 50, 70, 100, 120], y: [500, 1700], yticks: [600, 1000, 1400],
            curves: curve ? [{ pts: Array.from({ length: 441 }, (_, i) => { const x = 20 + i / 4; return [x, f(x)]; }), s: "e-act" }] : [],
            hlines: [{ y: MEAN }],
            caps: [{ x: 103, y: 1090, text: "mean 1066" }],
            points: [...AREAS.map((x, i) => ({ x, y: RENTS[i], s: "n-cmp" })), ...queries.map((x) => ({ x, y: f(x), s: none ? "n-out" : "n-done" }))],
        });
        const eur = (x) => Math.round(f(x));
        const miss = Math.round(Math.sqrt(AREAS.reduce((s, x, i) => s + (f(x) - RENTS[i]) ** 2, 0) / 8));
        const frames = [
            { stage: draw(false), note: "Eight noisy rents. A 1-D picture of what happens with 150 flats and four features." },
            { stage: draw(true), note: none ? "Length-scale 1 m2, no noise: the curve spikes to every flat and drops back to the mean in between." : "Length-scale 25 m2, noise std 80 EUR: a smooth curve that passes near the flats." },
            { stage: draw(true, []) + chipsHTML([`training RMSE ${miss} EUR`], { 0: none ? "is-out" : "is-done" }), note: none ? `Training RMSE is <code>${miss}</code>. The model may not miss any flat.` : `Training RMSE is <code>${miss}</code>, about the size of the noise. That is healthy.` },
        ];
        const seen = [];
        [38, 56, 78, 92, 110].forEach((x) => {
            seen.push(x);
            frames.push({ stage: draw(true, [...seen]), note: `New flat of ${x} m2: the model says <code>${eur(x)}</code> EUR.` + (none ? " That is close to the average: no stored flat counts as similar." : " Nearby flats shape the answer.") });
        });
        frames.push({ stage: draw(true, seen) + chipsHTML([none ? "150 flats: train 0.0, test 343.8" : "150 flats: train 67.9, test 75.2"], { 0: none ? "is-out" : "is-done" }), note: none ? "<b>Conclusion.</b> A training error far below the noise means memorising. On 150 flats: RMSE <code>0.0</code> train, <code>343.8</code> test." : "<b>Conclusion.</b> A <code>WhiteKernel</code> lets the model blame noise. On 150 flats: RMSE <code>67.9</code> train, <code>75.2</code> test." });
        return frames;
    },
};
    }

    /* ---- 26. Naive Bayes & Discriminant Analysis */
    {
/* word counts (genuine, scam) from the 12 listings: 62 and 68 words, 60 different words */
const TOT = [62, 68], VOC = 60;
const th = (n, c, a) => (n + a) / (TOT[c] + a * VOC);
const f2 = (v) => (v >= 100 ? v.toFixed(0) : v.toFixed(2));

VIZ["ml26-word-score"] = {
    title: "Scoring \"cheap deposit today\" one word at a time",
    legend: [["lg-act", "current word"], ["lg-done", "counted"]],
    build() {
        const words = [["cheap", [0, 4]], ["deposit", [3, 3]], ["today", [0, 3]]];
        const frames = [];
        let odds = 1;
        const draw = (i, part, note) => {
            const rows = [["word", "in genuine", "in scam", "ratio scam/genuine"]];
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
            words.forEach(([w, n], j) => {
                const r = th(n[1], 1, 1) / th(n[0], 0, 1);
                const shown = j < i || (j === i && part > 0);
                rows.push([w, shown ? `${n[0] + 1}/122` : `${n[0]}`, shown ? `${n[1] + 1}/128` : `${n[1]}`, j < i || (j === i && part > 1) ? f2(r) : "?"]);
                for (let k = 0; k < 4; k++) marks[`${j + 1},${k}`] = j === i ? "is-act" : j < i ? "is-done" : "";
            });
            const p = odds / (1 + odds);
            frames.push({ stage: stackHTML(dataGridHTML(rows, marks), rowHTML("odds", [{ t: f2(odds), c: "is-act" }]), rowHTML("P(scam)", [{ t: (100 * p).toFixed(1) + "%", c: "is-done" }])), note });
        };
        draw(-1, 0, "Six genuine and six scam listings, so the prior odds are <code>1.00</code>. The table shows how often each word appears in each class.");
        words.forEach(([w, n], i) => {
            draw(i, 0, `Next word: <code>${w}</code>. Seen ${n[0]} times in genuine and ${n[1]} times in scam listings.`);
            draw(i, 1, `Add 1 to each count and 60 to each total: <code>${n[0] + 1}/122</code> and <code>${n[1] + 1}/128</code>. No share can be zero.`);
            const r = th(n[1], 1, 1) / th(n[0], 0, 1);
            const before = odds;
            odds *= r;
            draw(i, 2, `Ratio <code>${f2(r)}</code>: odds go from <code>${f2(before)}</code> to <code>${f2(odds)}</code>. ${r > 1 ? "This word speaks for scam." : "This word speaks slightly for genuine."}`);
        });
        draw(3, 2, `<b>Conclusion.</b> Odds <code>${f2(odds)}</code> mean <code>94.5%</code> scam. Each word was judged alone: fast to learn, but related words get counted as separate evidence.`);
        return frames;
    },
};

VIZ["ml26-q1-smoothing"] = {
    title: "\"gift card balcony\" with and without smoothing",
    legend: [["lg-act", "current word"], ["lg-out", "score is zero"], ["lg-done", "result"]],
    options: [{ value: "raw", label: "No smoothing" }, { value: "laplace", label: "Add 1" }],
    build(opt = "raw") {
        const a = opt === "laplace" ? 1 : 0;
        const words = [["gift", [0, 2]], ["card", [0, 2]], ["balcony", [1, 0]]];
        const score = [0.5, 0.5];
        const sci = (v) => (v === 0 ? "0" : v.toExponential(2));
        const frames = [];
        const draw = (i, note, last, extra) => {
            const chips = words.map(([w], j) => ({ t: w, c: j === i ? "is-act" : j < i ? "is-done" : "" }));
            const cls = (c) => (score[c] === 0 ? "is-out" : "is-cmp");
            const parts = [rowHTML("listing", chips), rowHTML("genuine", [{ t: sci(score[0]), c: cls(0) }]), rowHTML("scam", [{ t: sci(score[1]), c: cls(1) }])];
            if (last) parts.push(rowHTML("P(scam)", [{ t: last, c: a ? "is-done" : "is-out" }]));
            if (extra) parts.push(rowHTML("verdict", [{ t: extra, c: a ? "is-done" : "is-out" }]));
            frames.push({ stage: stackHTML(...parts), note });
        };
        draw(-1, "Both classes start with their prior, <code>0.5</code>. Each word multiplies both scores.");
        words.forEach(([w, n], i) => {
            draw(i, `Look up <code>${w}</code>: share <code>${n[0] + a}/${62 + 60 * a}</code> in genuine, <code>${n[1] + a}/${68 + 60 * a}</code> in scam.`);
            [0, 1].forEach((c) => { score[c] *= th(n[c], c, a); });
            const zero = score.filter((v) => v === 0).length;
            draw(i, `Multiply. Genuine <code>${sci(score[0])}</code>, scam <code>${sci(score[1])}</code>.${zero ? " A zero can never recover." : ""}`);
        });
        const sum = score[0] + score[1];
        const res = sum ? (100 * score[1] / sum).toFixed(1) + "%" : "0 / 0";
        draw(3, sum ? "Divide the scam score by the sum of both scores." : "Both scores are zero, so there is nothing to divide by.", res);
        draw(3, sum ? "<b>Conclusion.</b> Smoothing keeps every class possible: <code>79.6%</code> scam. A bigger <code>alpha</code> is more cautious but flattens real differences."
            : "<b>Conclusion.</b> Without smoothing, one unseen word per class destroys the answer. Keep <code>alpha</code> above zero.", sum ? res : "no answer: 0 / 0", sum ? "likely scam" : "no verdict");
        return frames;
    },
};

VIZ["ml26-q2-price-gap"] = {
    title: "From two overlapping columns to one column that separates",
    legend: [["lg-done", "rented"], ["lg-cmp", "not rented"], ["lg-act", "current flat"]],
    build() {
        /* [usual rent for such a flat, asked rent, rented] - training flats */
        const d = [[741,660,1],[782,730,1],[1522,1440,1],[1381,1420,0],[1011,900,1],[814,700,1],[1276,1280,0],[1492,1420,1],[1213,1320,0],[764,790,1],[1624,1740,0],[1622,1640,0],[1411,1420,1],[1549,1560,0],[596,710,0],[1020,960,0],[994,900,1],[811,820,0]];
        const frames = [];
        const raw = (hi, note) => frames.push({ stage: chartHTML({
            w: 520, h: 250, x: [400, 1900], y: [0, 3], xlabel: "asked rent in EUR", xticks: [500, 1000, 1500],
            points: d.map(([u, r, y], i) => ({ x: r, y: (y ? 2 : 1) + ((i * 7) % 9 - 4) * 0.08, s: hi.includes(i) ? "n-act" : y ? "n-done" : "n-cmp" })),
            caps: [{ x: 420, y: 2.6, text: "rented" }, { x: 420, y: 0.4, text: "not rented" }],
        }), note });
        const gap = (n, hi, note) => frames.push({ stage: chartHTML({
            w: 520, h: 250, x: [-180, 180], y: [0, 3], xlabel: "asked rent minus usual rent, EUR", xticks: [-150, -100, -50, 0, 50, 100, 150],
            vlines: [{ x: 0 }],
            points: d.slice(0, n).map(([u, r, y], i) => ({ x: r - u, y: (y ? 2 : 1) + ((i * 7) % 9 - 4) * 0.08, s: hi.includes(i) ? "n-act" : y ? "n-done" : "n-cmp" })),
            caps: [{ x: -175, y: 2.6, text: "rented" }, { x: -175, y: 0.4, text: "not rented" }],
        }), note });
        raw([], "18 training flats by asked rent. Rented and not rented flats are spread over the same range.");
        raw([1], "A flat at <code>730</code> EUR was rented. Is that cheap? The rent alone cannot say.");
        raw([15], "A flat at <code>960</code> EUR was not rented. Rented flats ask both more and less than this.");
        gap(0, [], "New column: asked rent minus the usual rent for a flat with this area, distance, age and balcony.");
        gap(2, [1], "The <code>730</code> EUR flat usually costs <code>782</code>: gap <code>−52</code>. Cheap, and rented.");
        gap(8, [], "Eight flats placed. The rented ones gather on the left.");
        gap(16, [15], "The <code>960</code> EUR flat usually costs <code>1020</code>: gap <code>−60</code>, yet not rented. Overlap remains.");
        gap(18, [], "All 18 placed. Now one column separates the groups well, though not perfectly.");
        gap(18, [], "<b>Conclusion.</b> Cross-validated naive Bayes rises from <code>0.63</code> to <code>0.845</code> with this column. It costs one extra model that must be fitted on training folds only.");
        frames[frames.length - 1].stage = stackHTML(frames[frames.length - 1].stage, rowHTML("accuracy", [{ t: "raw columns 0.63", c: "is-out" }, { t: "price gap 0.845", c: "is-done" }]));
        return frames;
    },
};

VIZ["ml26-q4-spread"] = {
    title: "Where LDA and QDA draw the line on the price gap",
    legend: [["lg-done", "genuine"], ["lg-act", "scam"]],
    options: [{ value: "lda", label: "Shared spread (LDA)" }, { value: "qda", label: "Own spread (QDA)" }],
    build(opt = "lda") {
        const pdf = (m, sd, w) => (x) => w * Math.exp(-0.5 * ((x - m) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI)) * 1000;
        /* class variances of the training data; LDA pools them by class share */
        const v = [1619.8, 40367], m = [1.8, -4.6], pr = [0.75, 0.25];
        const pooled = Math.sqrt(pr[0] * v[0] + pr[1] * v[1]);
        const sd = opt === "lda" ? [pooled, pooled] : v.map(Math.sqrt);
        const g = pdf(m[0], sd[0], pr[0]), s = pdf(m[1], sd[1], pr[1]);
        const top = opt === "lda" ? 3.6 : 8;
        const frames = [];
        const draw = (curves, x, note, cuts, verdict) => {
            const spec = {
                w: 540, h: 260, x: [-300, 300], y: [0, top], xlabel: "rent minus usual rent, EUR", xticks: [-200, -100, 0, 100, 200],
                curves: curves.map((c) => ({ f: c ? s : g, s: c ? "e-act" : "e-done" })),
                points: [], vlines: [],
            };
            if (cuts) spec.vlines = [{ x: -93, label: "−93" }, { x: 97, label: "97" }];
            const chips = [];
            if (x !== null) {
                spec.points = [{ x, y: g(x), s: "n-done" }, { x, y: s(x), s: "n-act" }];
                spec.vlines.push({ x, s: "e-idle" });
                chips.push({ t: `genuine ${g(x).toFixed(2)}`, c: g(x) >= s(x) ? "is-done" : "" }, { t: `scam ${s(x).toFixed(2)}`, c: s(x) > g(x) ? "is-act" : "" });
            } else chips.push({ t: "no gap chosen yet", c: "" });
            if (verdict) chips.splice(0, chips.length, { t: verdict, c: opt === "qda" ? "is-done" : "is-out" });
            frames.push({ stage: stackHTML(chartHTML(spec), rowHTML(verdict ? "result" : "score", chips)), note });
        };
        draw([0], null, `The genuine class: centre <code>2</code>, width <code>${sd[0].toFixed(0)}</code>, share <code>0.75</code>.`);
        draw([0, 1], null, `The scam class: centre <code>−5</code>, width <code>${sd[1].toFixed(0)}</code>, share <code>0.25</code>. ${opt === "lda" ? "LDA forces both widths to be equal." : "QDA keeps its own wide shape."}`);
        [0, 60, 120, 200, -200].forEach((x) => {
            const win = s(x) > g(x) ? "scam" : "genuine";
            draw([0, 1], x, `Gap <code>${x}</code> EUR: compare the two heights. The higher one is <code>${win}</code>.`);
        });
        if (opt === "qda") {
            draw([0, 1], null, "The curves cross twice, at <code>−93</code> and <code>97</code> EUR. Outside them the wide scam bell is higher.", true);
            draw([0, 1], null, "<b>Conclusion.</b> QDA flags both far-too-cheap and far-too-dear listings: 14 of 25 test scams, accuracy <code>0.88</code>. The price is one spread per class.", true, "14 of 25 scams flagged");
        } else {
            draw([0, 1], null, "Between −300 and 300 the genuine curve stays higher: the larger share wins when position does not differ.");
            draw([0, 1], null, "<b>Conclusion.</b> LDA flags none of the 25 test scams (accuracy <code>0.75</code>). A shared spread cannot use a difference in spread.", false, "0 of 25 scams flagged");
        }
        return frames;
    },
};
    }

    /* ---- 27. Multiclass, Multilabel, Multi-Output & Few Labels */
    {
const M27 = {"pts":[[-1.04,0.09],[0.92,0.46],[0.64,0.72],[1.2,-0.4],[0.31,-0.17],[0.22,0.15],[-0.65,0.82],[1.57,-0.22],[1.84,-0.14],[0.14,0.96],[-0.45,0.77],[1.9,-0.09],[1.52,-0.39],[-0.82,0.55],[1.89,0.14],[1.85,-0.1],[-0.1,1.18],[1.05,-0.51],[-0.97,0.61],[-0.45,0.76],[0.33,-0.09],[0.89,0.55],[0.97,-0.6],[-0.9,0.3],[-0.41,0.81],[-0.39,0.85],[-0.83,0.56],[-0.49,0.92],[0.23,-0.2],[0.36,-0.41],[1.03,0.26],[0.94,0.58],[0.05,0.99],[-0.84,0.69],[0.94,-0.42],[0.01,0.36],[0.55,-0.34],[0.58,-0.36],[1.53,-0.42],[-0.82,0.63],[-0.75,0.6],[2.05,0.58],[0.38,0.87],[0.81,0.69],[0.3,-0.06],[1.92,0.48],[0.68,0.75],[0.85,0.59],[0.8,-0.41],[-0.8,0.4],[0.2,0.15],[1.7,-0.22],[0.9,0.04],[0.33,-0.3],[0.14,-0.06],[-0.82,0.76],[0.67,-0.45],[-1.07,0],[1.78,-0.25],[-0.95,-0.01],[1.77,-0.17],[-0.89,0.13],[0.56,0.87],[1.01,0.32],[0.41,0.76],[0.11,0.07],[0.21,0.95],[1.98,0.06],[-0.88,0.38],[0.61,-0.28],[-0.15,1.15],[0.29,-0.36],[1.37,-0.27],[0.26,0.89],[0.06,-0.05],[-0.08,0],[0.8,0.84],[0.66,-0.48],[0,0.69],[0.09,0.23],[0.98,0.07],[-0.71,0.65],[-0.04,1.1],[1.88,0.3],[2.02,0.25],[-0.87,0.42],[1.32,-0.42],[0.49,0.87],[1.91,0.19],[-0.28,1.05],[0.8,0.69],[0.68,-0.39],[0.04,0.41],[0.36,0.77],[0.89,0.43],[2.11,0.31],[1.26,-0.43],[0.98,0.26],[0.61,0.83],[0.18,-0.02],[0.97,0.08],[0.68,0.93],[0.62,-0.51],[0.95,-0.59],[0.1,0.27],[0.77,-0.49],[0.78,0.45],[-0.41,0.99],[0.12,0.24],[0.85,-0.48],[1.54,-0.3],[1.09,-0.04],[1.95,0.58],[0.95,-0.37],[-0.63,0.8],[0.2,-0.17],[-0.34,0.96],[0.21,0.99],[1.3,-0.48],[0.6,0.81],[0.3,1.03],[0.07,0.25],[1.36,-0.45],[1.17,-0.33],[0.8,0.86],[0.74,0.74],[1.77,0.1],[0.91,-0.61],[-0.76,0.4],[0.17,0.97],[1.6,-0.25],[0.14,1.11],[-0.93,0.15],[1.14,-0.51],[0.23,0.89],[0.67,-0.44],[1.02,0.12],[-0.18,0.27],[-0.12,0.99],[0.52,-0.34],[1.94,-0.04],[1.76,-0.25],[1.79,0.11],[0.1,1.12],[-0.89,0.54],[0.49,1.05],[0.98,0.34],[0.06,0.28],[-0.89,0.26],[-0.96,0.46],[1.86,-0.1],[1.81,-0.07],[-1.09,0.43],[1.04,0.24],[0.93,0.23],[-0.34,1.06],[1.71,-0.25],[0.44,-0.27],[0.84,0.38],[-0.66,0.79],[1.81,-0.31],[0.52,-0.39],[1.44,-0.31],[1.93,-0.01],[-0.25,0.88],[-0.18,0.95],[-0.04,0.23],[-0.13,0.98],[2,0.22],[-0.27,0.97],[0.09,1.1],[-0.87,0.29],[0.73,0.66],[-0.28,0.87],[1.52,-0.47],[1.93,0.1],[0.46,-0.37],[0.39,1],[1.16,-0.47],[2.1,0.11],[0.93,-0.04],[-0.09,0.99],[0.9,-0.55],[0.36,-0.34],[1.07,-0.43],[0.09,0.46],[-1.07,0],[0.32,0.09],[-0.96,0.5],[-0.73,0.66],[0.33,-0.22],[1.85,0.58],[0.81,0.6],[1.91,0.14],[-0.67,0.73],[-0.01,0.28],[0.84,0.39],[-1.18,0.28],[1.84,-0.1],[0.02,0.46]],"y":"00011101100110110100101000001100001111100100110010110110101010000101010110110111000110101001100110010011110011101101001001110011001001010101111000010011000011001111001010000011101100111101001101010011","idx":[18,31,155,176,115,160],"spread":[[1,"-0--1-------------0-10------11-0----11------1--0------1---1------------1--1--------------0---------1-------0-------10----------------------1-1--0----0--0--011--11-------0------1------1----0---0-------"],[2,"-0--1--1-----0----0-10--000011-0----11-----01--0---1-11-1-1-1--0-1--0101--11-1-------0---001--0----1--1---00-------10-------------1----1--01-1--0-0--0--0--0110-11--00-0-0--00--1------1---10-1-0---00--"],[3,"000-11-11-0-10-10-0010-000001100-0--11100--01-001011-11-101-1--0-1--0101--1101---00--0---001--0--0-1--1--100--1----10-------00--0-1----1--01-1--0-0-00-10000110-111-00-0-0-000--1----0-1--010-1-0---001-"],[4,"000-11011-0110-10-0010-000001100001-11100--01-001011011010101000-1--01011-1101--000--01--001--0--001001--1001110-1010--0--1-00110-1-0--10-0111100-0-001100001100111100-0-000001-1---0011--01001-0-0-001-"],[6,"00011101100110110100101000001100001111100-001-001011011010101000010101011011010100011010100110011001001111001110-101001001110011001001010101111000010011000011001111001010000011101100111101001-01010011"],[8,"00011101100110110100101000001100001111100100110010110110101010000101010110110101000110101001100110010011110011101101001001110011001001010101111000010011000011001111001010000011101100111101001101010011"],[12,"00011101100110110100101000001100001111100100110010110110101010000101010110110101000110101001100110010011110011101101001001110011001001010101111000010011000011001111001010000011101100111101001101010011"],[16,"00011101100110110100101000001100001111100100110010110110101010000101010110110101000110101001100110010011110011101101001001110011001001010101111000010011000011001111001010000011101100111101001101010011"],[30,"00011101100110110100101000001100001111100100110010110110101010000101010110110101000110101001100110010011110011101101001001110011001001010101111000010011000011001111001010000011101100111101001101010011"]],"iter":[2,3,-1,2,3,-1,2,2,1,2,2,1,1,2,2,2,1,2,0,2,3,-1,1,2,2,2,2,1,3,2,2,0,2,2,2,-1,2,2,1,2,2,2,3,-1,4,2,-1,-1,2,2,-1,1,2,2,-1,1,2,2,1,2,1,2,-1,3,-1,-1,2,2,2,2,1,2,2,3,-1,-1,-1,2,3,-1,2,2,2,2,2,2,1,4,2,1,-1,2,-1,3,3,2,1,2,-1,-1,2,-1,2,2,-1,2,-1,1,-1,2,1,2,2,2,2,0,2,2,1,-1,2,-1,1,2,-1,-1,2,2,2,2,1,2,2,1,3,2,2,3,2,2,2,1,2,2,2,3,3,-1,2,2,2,2,2,2,2,0,1,2,3,2,0,2,2,2,2,2,-1,2,2,2,2,2,-1,2,1,2,0,3,2,2,2,2,2,2,2,-1,2,-1,2,2,3,2,-1,2,2,-1,3,2,2,3],"trans":"01-11-011001101101001-1000001110001-1110010-11--10-111-0101010-1--01010110---10-1001101010-1-01111--1-11-1-0-1111101001-0-11--110010010110011110001-001101101110111100-01000-011101110111-0-0011-10-1010","lg":[0.515,-0.966,0.04],"st":[2.841,-3.14,0.15]};

const m27Moons = (labels, wrongRed, lines = []) => chartHTML({
    w: 560, h: 320, x: [-1.4, 2.4], y: [-0.8, 1.3], xlabel: "budget (rescaled)", ylabel: "distance (rescaled)", xticks: [-1, 0, 1, 2], yticks: [-0.5, 0, 0.5, 1],
    curves: lines,
    points: M27.pts.map(([x, y], i) => {
        const known = M27.idx.includes(i), l = labels[i];
        const cls = l === "-" ? "n-idle" : wrongRed && l !== M27.y[i] ? "n-out" : l === "0" ? "n-act" : "n-cmp";
        return { x, y, s: known ? "n-done" : cls, r: known ? 7 : 3.2 };
    }),
});
const m27Border = ([a, b, c], s, dash) => ({ pts: [[-1.4, -(c - 1.4 * a) / b], [2.4, -(c + 2.4 * a) / b]], s, dash });
const m27Count = (labels) => {
    let got = 0, ok = 0;
    for (let i = 0; i < 200; i++) {
        if (M27.idx.includes(i) || labels[i] === "-") continue;
        got++;
        if (labels[i] === M27.y[i]) ok++;
    }
    return [got, ok];
};
const M27_CLASSES = ["budget", "premium", "standard"];
const m27Fmt = (v) => v.toFixed(3);

VIZ["ml27-strategies"] = {
    title: "One flat (119 m2) and three price bands: three ways to decide",
    legend: [["lg-act", "current step"], ["lg-done", "winner"], ["lg-cmp", "computed"]],
    build() {
        const z = [-4.237, 1.991, 2.246], o = [-6.297, -0.257, 1.396];
        const e = z.map(Math.exp), se = e.reduce((s, v) => s + v, 0), p = e.map((v) => v / se);
        const q = o.map((v) => 1 / (1 + Math.exp(-v))), sq = q.reduce((s, v) => s + v, 0), r = q.map((v) => v / sq);
        const grid = (title, rows, act = -1, win = false) => {
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
            rows.forEach((row, i) => {
                marks[`${i + 1},0`] = "is-head";
                [1, 2, 3].forEach((c) => { if (i === act) marks[`${i + 1},${c}`] = "is-act"; });
            });
            if (win) marks[`${rows.length},3`] = "is-done";
            return stackHTML(chipsHTML([title]), dataGridHTML([["", ...M27_CLASSES], ...rows], marks));
        };
        const rz = ["score", ...z.map(m27Fmt)], re = ["e^score", ...e.map((v) => v.toFixed(3))], rp = ["probability", ...p.map(m27Fmt)];
        const ro = ["own score", ...o.map(m27Fmt)], rq = ["sigmoid", ...q.map(m27Fmt)], rr = ["rescaled", ...r.map(m27Fmt)];
        const duel = (n) => {
            const names = [["budget", "premium", 1.855], ["budget", "standard", 6.28], ["premium", "standard", 0.253]];
            const votes = [0, 0, 0];
            names.slice(0, n).forEach(([, b]) => votes[M27_CLASSES.indexOf(b)]++);
            const rows = names.map(([a, b, s], i) => [`${a} vs ${b}`, i < n ? m27Fmt(s) : "?", i < n ? b : "?"]);
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
            if (n) [0, 1, 2].forEach((c) => (marks[`${n},${c}`] = "is-act"));
            return stackHTML(chipsHTML(["One-vs-one: one model per pair"]), dataGridHTML([["duel", "score", "vote"], ...rows], marks),
                rowHTML("votes", M27_CLASSES.map((c, i) => ({ t: `${c} ${votes[i]}`, c: n === 3 && i === 2 ? "is-done" : "" }))));
        };
        return [
            { stage: stackHTML(chipsHTML(["test flat: 119 m2", "2.5 km", "36 years", "balcony"]), rowHTML("classes", M27_CLASSES)), note: "Which price band is this flat in? The true answer is <code>standard</code>. Three strategies will decide." },
            { stage: grid("Softmax: one model, three scores", [rz], 0), note: "<b>Softmax.</b> One model gives one score per class." },
            { stage: grid("Softmax: make every score positive", [rz, re], 1), note: "Take <code>e^score</code> of each. Bigger scores grow much faster." },
            { stage: grid("Softmax: divide by the sum", [rz, re, rp], 2, true), note: `Divide by the sum <code>${se.toFixed(2)}</code>. The probabilities add to 1: <code>standard</code> wins with ${m27Fmt(p[2])}.` },
            { stage: grid("One-vs-rest: three yes/no models", [ro], 0), note: "<b>One-vs-rest.</b> Each model answers only: is it this band, or not?" },
            { stage: grid("One-vs-rest: each model alone", [ro, rq], 1), note: `Each sigmoid stands alone, so the three sum to about <code>${sq.toFixed(2)}</code>, not 1.` },
            { stage: grid("One-vs-rest: rescale to sum to 1", [ro, rq, rr], 2, true), note: `Divide each by the sum. <code>standard</code> wins again, with ${m27Fmt(r[2])}.` },
            { stage: duel(1), note: "<b>One-vs-one.</b> First duel: budget against premium. Score <code>1.855</code> is positive, so <code>premium</code> gets a vote." },
            { stage: duel(2), note: "Budget against standard: <code>6.280</code>. <code>standard</code> gets a vote." },
            { stage: duel(3), note: "Premium against standard: <code>0.253</code>, a close duel. <code>standard</code> reaches 2 votes." },
            { stage: stackHTML(chipsHTML(["same flat, same answer"]), dataGridHTML([["strategy", "models", "answer"], ["softmax", "1", "standard"], ["one-vs-rest", "3", "standard"], ["one-vs-one", "3", "standard"]], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,2": "is-done", "2,2": "is-done", "3,2": "is-done" })), note: "<b>Conclusion.</b> All three agree here, but not on every flat: test accuracy was 0.86, 0.76 and 0.88. Compare them, do not guess." },
        ];
    },
};

VIZ["ml27-q1-averaging"] = {
    title: "From a confusion matrix to one F1 number",
    legend: [["lg-act", "current class"], ["lg-done", "true positives"], ["lg-cmp", "rest of row and column"], ["lg-out", "F1 of zero"]],
    options: [{ value: "macro", label: "Count per class" }, { value: "lib", label: "What f1_score averages" }],
    build(opt = "macro") {
        const names = ["budget", "standard", "premium"], cm = [[19, 2, 0], [6, 19, 0], [0, 4, 0]];
        const f1 = [], sup = [21, 25, 4], frames = [];
        const table = (k = -1) => {
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "1,0": "is-head", "2,0": "is-head", "3,0": "is-head" };
            if (k >= 0) [0, 1, 2].forEach((j) => { marks[`${k + 1},${j + 1}`] = "is-cmp"; marks[`${j + 1},${k + 1}`] = "is-cmp"; });
            if (k >= 0) marks[`${k + 1},${k + 1}`] = "is-done";
            return dataGridHTML([["true \\ pred", ...names], ...cm.map((row, i) => [names[i], ...row])], marks);
        };
        const chips = () => rowHTML("F1", names.map((n, i) => ({ t: `${n} ${i < f1.length ? f1[i].toFixed(3) : "?"}`, c: i < f1.length ? (f1[i] === 0 ? "is-out" : "is-done") : "" })));
        const push = (k, note, extra = "") => frames.push({ stage: stackHTML(table(k), chips(), extra), note });
        push(-1, "Rows are the truth, columns the prediction. 50 test flats. Premium is never predicted.");
        for (let k = 0; k < 3; k++) {
            const tp = cm[k][k], fp = cm.reduce((s, r) => s + r[k], 0) - tp, fn = sup[k] - tp;
            push(k, `<b>${names[k]}</b>: TP <code>${tp}</code>, FP <code>${fp}</code>, FN <code>${fn}</code>.`);
            f1.push((2 * tp) / (2 * tp + fp + fn));
            push(k, `F1 = 2·${tp} / (2·${tp} + ${fp} + ${fn}) = <code>${f1[k].toFixed(3)}</code>.`);
        }
        const avg = (t, c = "is-act") => rowHTML("average", [{ t, c }]);
        if (opt === "macro") {
            const macro = f1.reduce((s, v) => s + v, 0) / 3, w = f1.reduce((s, v, i) => s + v * sup[i], 0) / 50;
            push(-1, "Macro: add the three F1 scores and divide by 3. Every class weighs the same.", avg(`macro ${macro.toFixed(3)}`));
            push(-1, "Weighted: weigh each F1 by its true rows: 21, 25 and 4. The empty premium class barely counts.", avg(`weighted ${w.toFixed(3)}`));
            push(-1, "Micro: pool everything. 38 flats of 50 are on the diagonal.", avg("micro 0.760"));
            push(-1, `<b>Conclusion.</b> Macro <code>${macro.toFixed(3)}</code>, weighted <code>${w.toFixed(3)}</code>, micro <code>0.760</code>. Only macro shouts that a class is lost.`, rowHTML("average", [{ t: `macro ${macro.toFixed(3)}`, c: "is-act" }, { t: `weighted ${w.toFixed(3)}`, c: "is-cmp" }, { t: "micro 0.760", c: "is-cmp" }]));
        } else {
            push(-1, "<code>average=None</code> returns exactly this row of three.", avg("None: 0.826, 0.760, 0.000"));
            push(-1, "<code>macro</code> takes their plain mean.", avg("(0.826 + 0.760 + 0) / 3 = 0.529"));
            push(-1, "<code>weighted</code> uses the true counts as weights.", avg("(21·0.826 + 25·0.760 + 4·0) / 50 = 0.727"));
            push(-1, "<b>Conclusion.</b> <code>micro</code> is accuracy here, <code>38/50 = 0.76</code>. Print the per-class row beside any average.", avg("micro 38/50 = 0.760"));
        }
        return frames;
    },
};

VIZ["ml27-q2-votes"] = {
    title: "Three duels, two votes to win",
    legend: [["lg-act", "current duel"], ["lg-done", "vote winner"], ["lg-cmp", "earlier duel"]],
    build() {
        const duels = [["budget", "premium", 1.855], ["budget", "standard", 6.28], ["premium", "standard", 0.253]];
        const pos = { budget: [70, 190], premium: [280, 40], standard: [490, 190] };
        const frames = [];
        const draw = (n, step, final) => {
            const votes = { budget: 0, premium: 0, standard: 0 };
            let s = "";
            duels.forEach(([a, b, sc], i) => {
                const counted = i < n;
                if (counted) votes[sc > 0 ? b : a]++;
                const cls = i === step ? "e-act" : counted ? "e-done" : "e-idle";
                const [x1, y1] = pos[a], [x2, y2] = pos[b];
                s += edgeHTML(x1, y1, x2, y2, cls);
                const mx = (x1 + x2) / 2 + (i === 0 ? -34 : i === 2 ? 34 : 0), my = (y1 + y2) / 2 + (i === 1 ? 20 : 0);
                if (i <= step || counted) s += capHTML(mx, my, sc.toFixed(3));
            });
            M27_CLASSES.forEach((c) => {
                const [x, y] = pos[c];
                const state = final && c === "standard" ? "n-done" : step >= 0 && !final && (duels[step][0] === c || duels[step][1] === c) ? "n-act" : "n-idle";
                s += boxHTML(x - 58, y - 20, 116, 40, c, state, `votes: ${votes[c]}`);
            });
            return svgHTML(560, 240, s);
        };
        frames.push({ stage: draw(0, -1), note: "Three classes need <code>3·2/2 = 3</code> pairwise models. Each line is one model." });
        duels.forEach(([a, b, sc], i) => {
            const prob = 1 / (1 + Math.exp(-sc));
            frames.push({ stage: draw(i, i), note: `Duel ${i + 1}: <code>${a}</code> against <code>${b}</code>. The model's score is <code>${sc.toFixed(3)}</code>.` });
            frames.push({ stage: draw(i + 1, i), note: `Positive, so <code>${b}</code> gets the vote. Probability <code>${prob.toFixed(3)}</code>${i === 2 ? ": nearly a coin toss" : ""}.` });
        });
        frames.push({ stage: draw(3, -1, true), note: "<b>Conclusion.</b> <code>standard</code> wins with 2 votes to 1 to 0. A vote hides how close duel 3 was; confidence only breaks ties." });
        return frames;
    },
};

VIZ["ml27-q4-few-labels"] = {
    title: "Six labels, 194 unknown: watch the labels move",
    legend: [["lg-done", "labelled by hand"], ["lg-act", "group A"], ["lg-cmp", "group B"], ["lg-out", "wrong label"]],
    options: [{ value: "base", label: "Supervised on 6 rows" }, { value: "spread", label: "Label spreading (knn)" }, { value: "self", label: "Self-training" }],
    build(opt = "spread") {
        const known = Array.from({ length: 200 }, (_, i) => (M27.idx.includes(i) ? M27.y[i] : "-")).join("");
        const frames = [{ stage: m27Moons(known), note: "200 renters in two curved groups. Only the 6 large dots have a label." }];
        if (opt === "spread") {
            M27.spread.slice(0, 6).forEach(([k, s]) => {
                const [got, ok] = m27Count(s);
                frames.push({ stage: stackHTML(m27Moons(s, true), chipsHTML([`round ${k}`, `${got} labelled`, `${got - ok} wrong`])), note: `Round ${k} on a graph of 7 neighbours: <code>${got}</code> of 194 unknown rows have a label, <code>${ok}</code> of them right.` });
            });
            frames.push({ stage: stackHTML(m27Moons(M27.spread[5][1], true), chipsHTML(["default tol, 5 rounds: 174 right, 26 unreached", "tol=1e-6, 8 rounds: 193 right"])), note: "<b>Conclusion.</b> Labels follow the shape of each group, one neighbourhood per round. Stopping early leaves rows unreached, and they silently get the first class." });
            return frames;
        }
        if (opt === "base") {
            const [a, b, c] = M27.lg;
            const guess = M27.pts.map(([x, y]) => (a * x + b * y + c > 0 ? "1" : "0"));
            const upTo = (lim) => M27.pts.map(([x], i) => (M27.idx.includes(i) ? M27.y[i] : x <= lim ? guess[i] : "-")).join("");
            const line = [m27Border(M27.lg, "e-act")];
            frames.push({ stage: stackHTML(m27Moons(known), chipsHTML(["training rows: 6", "ignored rows: 194"])), note: "The supervised model sees only the 6 labelled rows. The other 194 play no part in fitting." });
            frames.push({ stage: m27Moons(known, false, line), note: "It fits a straight line between the two groups of 3." });
            [0, 0.6, 1.2, 2.4].forEach((lim) => {
                const s = upTo(lim), [got, ok] = m27Count(s);
                frames.push({ stage: stackHTML(m27Moons(s, true, line), chipsHTML([`${got} predicted`, `${got - ok} wrong`])), note: `Predict from the left up to budget <code>${lim}</code>: <code>${got}</code> hidden rows, <code>${got - ok}</code> wrong (red).` });
            });
            frames.push({ stage: stackHTML(m27Moons(upTo(2.4), true, line), chipsHTML(["accuracy 164 / 194 = 0.845"])), note: "<b>Conclusion.</b> A straight line cannot follow two curved groups: <code>0.845</code>. This is the score any use of the unlabelled rows must beat." });
            return frames;
        }
        const first = m27Border(M27.lg, "e-idle", true);
        frames.push({ stage: m27Moons(known, false, [m27Border(M27.lg, "e-act")]), note: "A straight-line model fitted on the 6 rows. On the 194 hidden rows it scores <code>0.845</code>." });
        for (let k = 1; k <= 4; k++) {
            const s = M27.trans.split("").map((c, i) => (M27.idx.includes(i) || (M27.iter[i] > 0 && M27.iter[i] <= k) ? c : "-")).join("");
            const [got, ok] = m27Count(s);
            frames.push({ stage: stackHTML(m27Moons(s, true, [first]), chipsHTML([`round ${k}`, `${got} pseudo-labels`, `${got - ok} wrong`])), note: `Round ${k}: <code>${got}</code> rows have a guess above 0.75 so far, <code>${got - ok}</code> of them wrong. The model is fitted again on them.` });
        }
        const end = M27.trans.split("").join("");
        frames.push({ stage: stackHTML(m27Moons(end, true, [first, m27Border(M27.st, "e-act")]), chipsHTML(["dashed: first line", "solid: final line"])), note: "Round 5 adds nothing new, so it stops. The final line has moved to fit its own guesses." });
        frames.push({ stage: stackHTML(m27Moons(end, true, [first, m27Border(M27.st, "e-act")]), chipsHTML(["supervised 0.845", "self-training 0.809"])), note: "<b>Conclusion.</b> Self-training made it worse: <code>0.809</code> against <code>0.845</code>. A sure model is not a right model. Always keep the supervised baseline." });
        return frames;
    },
};
    }

    /* ---- 28. Decision Tree Internals: CART, Pruning & Missing Values */
    {
const T28 = {
    n0: { x: 250, y: 8, w: 140, h: 36 }, n1: { x: 130, y: 82, w: 140, h: 36 }, n2: { x: 430, y: 82, w: 110, h: 36 },
    n3: { x: 40, y: 156, w: 140, h: 36 }, n4: { x: 250, y: 156, w: 110, h: 36 },
    n5: { x: 10, y: 230, w: 110, h: 36 }, n6: { x: 150, y: 230, w: 110, h: 36 },
};
const t28tree = (labels, subs = {}, state = {}, edges = {}, caps = []) => {
    const nodes = {};
    Object.entries(T28).forEach(([id, p]) => { nodes[id] = { ...p, label: labels[id] }; });
    const list = [["n0", "n1"], ["n0", "n2"], ["n1", "n3"], ["n1", "n4"], ["n3", "n5"], ["n3", "n6"]].map(([a, b]) => ({ a, b }));
    return scene(620, 292, nodes, list, { n: state, e: edges, sub: subs, caps });
};
const t28labels = { n0: "area <= 92.5", n1: "area <= 66", n2: "1475", n3: "area <= 47.5", n4: "1125", n5: "740", n6: "925" };

VIZ["ml28-prune"] = {
    title: "Weakest-link pruning of the four-leaf SMALL tree",
    legend: [["lg-act", "being priced"], ["lg-out", "weakest, cut"], ["lg-done", "leaf kept"]],
    build() {
        const frames = [];
        const leaves = { n2: "n-done", n4: "n-done", n5: "n-done", n6: "n-done" };
        const push = (labels, state, subs, chips, note) => frames.push({ stage: stackHTML(t28tree(labels, subs, state), rowHTML("effective alpha", chips)), note });
        const L = { ...t28labels };
        push(L, leaves, {}, ["not priced yet"], "The full tree: <code>4</code> leaves, weighted MSE of the leaves <code>869</code>. Which inner node is worth least?");
        push(L, { ...leaves, n3: "n-act" }, { n3: "4278" }, [{ t: "47.5: 4278", c: "is-act" }], "Node <code>area &lt;= 47.5</code>: one leaf costs <code>4834</code>, its two leaves <code>556</code>. <code>(4834 − 556) / 1 = 4278</code>.");
        push(L, { ...leaves, n1: "n-act" }, { n3: "4278", n1: "9269" }, ["47.5: 4278", { t: "66: 9269", c: "is-act" }], "Node <code>area &lt;= 66</code>: <code>(19250 − 712) / 2 = 9269</code>. It has three leaves below it.");
        push(L, { ...leaves, n0: "n-act" }, { n3: "4278", n1: "9269", n0: "24743" }, ["47.5: 4278", "66: 9269", { t: "92.5: 24743", c: "is-act" }], "The root: <code>(75098 − 869) / 3 = 24743</code>. Cutting it would lose a lot per leaf.");
        push(L, { ...leaves, n3: "n-out", n5: "n-out", n6: "n-out" }, { n3: "4278", n1: "9269", n0: "24743" }, [{ t: "47.5: 4278", c: "is-out" }, "66: 9269", "92.5: 24743"], "The smallest is <code>4278</code>: the weakest link. Once <code>ccp_alpha</code> reaches it, this branch goes.");
        const L2 = { ...L, n3: "832.5" };
        const cut1 = { n2: "n-done", n3: "n-done", n4: "n-done", n5: "hide", n6: "hide" };
        push(L2, cut1, {}, ["compute again"], "<code>3</code> leaves now. The leaf <code>832.5</code> is the mean of the four smallest flats. The old alphas are out of date.");
        push(L2, { ...cut1, n1: "n-act", n0: "n-act" }, { n1: "14259", n0: "34976" }, [{ t: "66: 14259", c: "is-act" }, { t: "92.5: 34976", c: "is-act" }], "New values: <code>area &lt;= 66</code> is <code>14259</code>, the root <code>34976</code>.");
        push(L2, { ...cut1, n1: "n-out", n3: "n-out", n4: "n-out" }, { n1: "14259", n0: "34976" }, [{ t: "66: 14259", c: "is-out" }, "92.5: 34976"], "At <code>14259</code> the next branch goes.");
        const L3 = { ...L, n1: "930" };
        const cut2 = { n1: "n-done", n2: "n-done", n3: "hide", n4: "hide", n5: "hide", n6: "hide" };
        push(L3, { ...cut2, n0: "n-act" }, { n0: "55692" }, [{ t: "92.5: 55692", c: "is-act" }], "<code>2</code> leaves: <code>930</code> and <code>1475</code>. Only the root is left to price: <code>55692</code>.");
        push({ ...L, n0: "1066" }, { n0: "n-done", n1: "hide", n2: "hide", n3: "hide", n4: "hide", n5: "hide", n6: "hide" }, {}, ["no inner node left"], "At <code>55692</code> the root goes too. Every flat now gets the overall mean, <code>1066</code>.");
        push(L, leaves, {}, ["0", "4278", "14259", "55692"], "<b>Conclusion.</b> The path lists where the tree changes: <code>0, 4278, 14259, 55692</code>. Pick one by cross-validation: a bigger alpha trades fit for fewer leaves.");
        return frames;
    },
};

VIZ["ml28-q1-walk"] = {
    title: "Two flats walk through the arrays",
    options: [{ value: "walk", label: "Follow the arrays" }, { value: "path", label: "decision_path" }],
    legend: [["lg-act", "current node"], ["lg-done", "answer"], ["lg-cmp", "visited"]],
    build(opt = "walk") {
        const value = [1066.25, 930, 1475, 832.5, 1125, 740, 925];
        const frames = [];
        const flats = [
            { name: "70 m2", path: [0, 1, 4], why: ["<code>70 &lt;= 92.5</code>: go left to node <code>1</code>.", "<code>70 &lt;= 66</code> is false: go right to node <code>4</code>."] },
            { name: "no area", path: [0, 1, 3, 6], why: ["Area is missing, <code>miss_left[0] = 1</code>: go left to node <code>1</code>.", "<code>miss_left[1] = 1</code>: left again, to node <code>3</code>.", "<code>miss_left[3] = 0</code>: go <b>right</b>, to node <code>6</code>."] },
        ];
        const paths = [];
        const view = (path, done) => {
            const state = {};
            path.forEach((n, i) => { state[`n${n}`] = i === path.length - 1 ? (done ? "n-done" : "n-act") : "n-cmp"; });
            const edges = {};
            path.slice(1).forEach((n, i) => { edges[`n${path[i]}>n${n}`] = done ? "e-done" : "e-act"; });
            const subs = {};
            Object.keys(T28).forEach((id) => { subs[id] = `node ${id.slice(1)}`; });
            const below = opt === "path"
                ? stackHTML(...["70 m2", "no area"].map((name, f) => rowHTML(name, [0, 1, 2, 3, 4, 5, 6].map((n) => ({ t: `${n}:${(paths[f] || []).includes(n) ? 1 : 0}`, c: (paths[f] || []).includes(n) ? "is-done" : "" })))))
                : rowHTML("path", path.length ? path.map((n, i) => ({ t: String(n), c: i === path.length - 1 ? "is-act" : "" })) : ["start"]);
            return stackHTML(t28tree(t28labels, subs, state, edges), below);
        };
        frames.push({ stage: view([], false), note: opt === "path" ? "<code>decision_path</code> returns one row per flat with a <code>1</code> for each node it passes." : "Every flat starts at node <code>0</code>. Keep one number in your head: the current node." });
        flats.forEach((flat, f) => {
            for (let i = 0; i < flat.path.length; i++) {
                const part = flat.path.slice(0, i + 1);
                const last = i === flat.path.length - 1;
                if (opt === "path") paths[f] = part;
                const head = `Flat: ${flat.name}. `;
                const text = i === 0 ? "Start at the root, node <code>0</code>." : flat.why[i - 1];
                frames.push({ stage: view(part, last), note: head + text + (last ? ` Leaf: predict <code>${value[flat.path[i]]}</code>.` : "") });
            }
        });
        frames.push({
            stage: stackHTML(view([0, 1, 3, 6], true), rowHTML("predictions", [{ t: "70 m2: 1125", c: "is-done" }, { t: "no area: 925", c: "is-done" }])),
            note: opt === "path"
                ? "<b>Conclusion.</b> Log the path with each prediction to explain it later. The missing flat followed saved directions, not data: no area was missing in training."
                : "<b>Conclusion.</b> Predicting is one step per level. With no holes in training, a missing value follows the bigger child, right on a tie, and nothing warns you.",
        });
        return frames;
    },
};

VIZ["ml28-q2-alpha"] = {
    title: "Shrinking the 673-leaf rent tree",
    options: [{ value: "depth", label: "Cap the depth" }, { value: "alpha", label: "Prune by alpha" }],
    legend: [["lg-act", "tried now"], ["lg-cmp", "tried before"], ["lg-done", "chosen"]],
    build(opt = "alpha") {
        const runs = opt === "depth"
            ? { name: "max_depth", rows: [["none", 673, 101.0], [10, 471, 100.8], [8, 221, 95.7], [7, 124, 93.8], [6, 64, 95.5], [5, 32, 96.0], [4, 16, 99.8], [3, 8, 117.5]], best: 3, test: 99 }
            : { name: "ccp_alpha", rows: [[0, 673, 101.0], [1, 449, 100.3], [10, 185, 99.5], [30, 78, 96.7], [50, 50, 97.6], [78.5, 34, 95.1], [200, 17, 99.5], [500, 13, 106.9], [1000, 7, 119.1]], best: 5, test: 102 };
        const chart = (upto, chosen) => chartHTML({
            w: 560, h: 280, x: [-0.4, runs.rows.length - 0.6], y: [82, 125], xlabel: `${runs.name} tried (tree gets smaller →)`, ylabel: "cross-validation RMSE in EUR", yticks: [90, 100, 110, 120],
            curves: upto > 0 ? [{ pts: runs.rows.slice(0, upto + 1).map((r, i) => [i, r[2]]), s: "e-idle" }] : [],
            points: runs.rows.slice(0, upto + 1).map((r, i) => ({ x: i, y: r[2], s: chosen && i === runs.best ? "n-done" : i === upto && !chosen ? "n-act" : "n-cmp" })),
            caps: runs.rows.slice(0, upto + 1).map((r, i) => ({ x: i, y: 84.5, text: String(r[0]), anchor: "middle" })),
        });
        const frames = runs.rows.map((r, i) => ({
            stage: stackHTML(chart(i, false), rowHTML("now", [{ t: `${runs.name} ${r[0]}`, c: "is-act" }, `${r[1]} leaves`, `CV ${r[2].toFixed(1)}`])),
            note: `<code>${runs.name} = ${r[0]}</code> gives <code>${r[1]}</code> leaves and a cross-validation RMSE of <code>${r[2].toFixed(1)}</code> EUR.`,
        }));
        const best = runs.rows[runs.best];
        frames.push({
            stage: stackHTML(chart(runs.rows.length - 1, true), rowHTML("chosen", [{ t: `${runs.name} ${best[0]}`, c: "is-done" }, `${best[1]} leaves`, `CV ${best[2].toFixed(1)}`])),
            note: `The lowest point wins: <code>${runs.name} = ${best[0]}</code>. Only now is the test set opened.`,
        });
        frames.push({
            stage: stackHTML(chart(runs.rows.length - 1, true), rowHTML("test set", [{ t: `full tree 105 EUR`, c: "is-cmp" }, { t: `chosen tree ${runs.test} EUR`, c: "is-done" }, `${best[1]} leaves`])),
            note: opt === "depth"
                ? "<b>Conclusion.</b> A depth cap reaches <code>99</code> EUR with <code>124</code> leaves. It is quick, but it cuts every branch at the same level, so the tree stays large."
                : "<b>Conclusion.</b> Pruning reaches <code>102</code> EUR with <code>34</code> leaves: a little more error than depth 7, a tree 3.6 times smaller, many more fits.",
        });
        return frames;
    },
};
    }

    /* ---- 29. Bagging, Random Forests & Extra-Trees in Depth */
    {
const spread29 = (var1, rho, n) => Math.sqrt(var1 * (rho + (1 - rho) / n));
const all29 = (n) => spread29(99.8 * 99.8, 0.196, n);
const two29 = (n) => spread29(149.1 * 149.1, 0.065, n);

VIZ["ml29-averaging"] = {
    title: "Adding trees: how far the average still moves",
    legend: [["lg-act", "all 5 features per split"], ["lg-done", "2 features per split"]],
    build() {
        const chart = (n, floors) => chartHTML({
            w: 560, h: 300, x: [0, 104], y: [0, 160], xlabel: "number of trees B", ylabel: "spread in EUR", xticks: [1, 25, 50, 75, 100], yticks: [0, 40, 80, 120, 160],
            curves: [
                { pts: Array.from({ length: n }, (_, i) => [i + 1, all29(i + 1)]), s: "e-act" },
                { pts: Array.from({ length: n }, (_, i) => [i + 1, two29(i + 1)]), s: "e-done" },
            ],
            hlines: floors ? [{ y: 99.8 * Math.sqrt(0.196), s: "e-act" }, { y: 149.1 * Math.sqrt(0.065), s: "e-done" }] : [],
            points: [{ x: n, y: all29(n), s: "n-act" }, { x: n, y: two29(n), s: "n-done" }],
            caps: floors ? [{ x: 35, y: 18, text: "dashed floors: 44 (all features), 38 (2 features)" }] : [],
        });
        const frames = [{ stage: chart(1, false), note: `One tree. Across training sets its prediction has a spread of <code>${Math.round(all29(1))}</code> EUR with all features and <code>${Math.round(two29(1))}</code> with 2.` }];
        const text = {
            2: "The second tree already cancels part of the noise.",
            3: "Each tree adds less than the one before.",
            5: "The <code>(1 − ρ) / B</code> part is shrinking fast.",
            10: "Ten trees. The all-features forest is still ahead.",
            25: "The curves meet: the less alike trees have caught up.",
            50: "Now 2 features per split is steadier.",
            100: "A hundred trees. Both curves are almost flat.",
        };
        Object.entries(text).forEach(([n, t]) => frames.push({ stage: chart(+n, false), note: `B = <code>${n}</code>: <code>${Math.round(all29(+n))}</code> vs <code>${Math.round(two29(+n))}</code> EUR. ${t}` }));
        frames.push({ stage: chart(100, true), note: "The floor is <code>σ·√ρ</code>, the value as B goes to ∞. All features: <code>44</code> EUR. Two features: <code>38</code> EUR." });
        frames.push({ stage: stackHTML(chart(100, true), rowHTML("correlation ρ", [{ t: "all features 0.196", c: "is-act" }, { t: "2 features 0.065", c: "is-done" }])), note: "<b>Conclusion.</b> More trees only shrink the unshared part. To lower the floor, make trees less alike, and check that each tree does not become too weak." });
        return frames;
    },
};

const area29 = [30, 45, 50, 62, 70, 85, 100, 120];
const rooms29 = [1, 2, 2, 2, 3, 3, 4, 4];
const dist29 = [2, 5, 1, 6, 3, 8, 4, 10];
const rent29 = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const cols29 = [["area_m2", area29], ["rooms", rooms29], ["distance_km", dist29]];
const score29 = (col, t) => {
    const sides = [rent29.filter((_, i) => col[i] <= t), rent29.filter((_, i) => col[i] > t)];
    const means = sides.map((s) => s.reduce((a, r) => a + r, 0) / s.length);
    const sse = sides.reduce((sum, s, k) => sum + s.reduce((a, r) => a + (r - means[k]) ** 2, 0), 0);
    return { sse, means, n: sides[0].length };
};

VIZ["ml29-q1-cuts"] = {
    title: "Finding the root split of the eight flats",
    legend: [["lg-act", "current cut"], ["lg-cmp", "left of the cut"], ["lg-done", "chosen"]],
    options: [{ value: "best", label: "Every midpoint" }, { value: "random", label: "One random cut each" }],
    build(opt = "best") {
        const frames = [];
        const table = (col, t) => dataGridHTML([
            ["value", ...col[1].map(String)],
            ["rent", ...rent29.map(String)],
        ], Object.fromEntries([["0,0", "is-head"], ["1,0", "is-head"], ...col[1].flatMap((v, i) => (t !== null && v <= t ? [[`0,${i + 1}`, "is-cmp"], [`1,${i + 1}`, "is-cmp"]] : []))]));
        const view = (col, t, chips) => stackHTML(rowHTML("feature", [{ t: col[0], c: "is-act" }]), table(col, t), rowHTML("scores", chips));
        if (opt === "best") {
            frames.push({ stage: view(cols29[0], null, [{ t: "nothing scored yet" }]), note: "A forest with <code>max_features=1.0</code> scores every midpoint of every feature. Lower squared error is better." });
            const chips = [];
            let best = Infinity;
            const show = [[0, [37.5, 56, 77.5, 92.5, 110]], [1, [1.5, 3.5]], [2, [4.5, 9]]];
            show.forEach(([j, ts]) => ts.forEach((t) => {
                const s = score29(cols29[j][1], t);
                best = Math.min(best, s.sse);
                chips.push({ t: `${cols29[j][0].split("_")[0]} ≤ ${t}: ${Math.round(s.sse)}`, c: "is-act" });
                frames.push({ stage: view(cols29[j], t, chips.map((c) => ({ ...c }))), note: `Cut <code>${cols29[j][0]} ≤ ${t}</code>: ${s.n} flats left, squared error <code>${Math.round(s.sse)}</code>. Best so far <code>${Math.round(best)}</code>.` });
                chips[chips.length - 1].c = "";
            }));
            chips.forEach((c) => { if (c.t.includes("155250")) c.c = "is-done"; });
            frames.push({ stage: view(cols29[0], 92.5, chips), note: "<b>Conclusion.</b> After all 17 cuts (some are skipped here) <code>area_m2 ≤ 92.5</code> wins (tied with <code>rooms ≤ 3.5</code>), so a 70 m2 flat gets <code>930</code>. Thorough, but every tree on the same rows would choose it." });
            return frames;
        }
        const draws = [["A", [0.62, 0.35, 0.81]], ["B", [0.30, 0.35, 0.15]], ["C", [0.45, 0.80, 0.40]]];
        const flat = [70, 3, 3];
        const answers = [];
        const done = () => (answers.length ? answers.map(([n, v]) => ({ t: `tree ${n}: ${v}`, c: "is-done" })) : [{ t: "none yet" }]);
        frames.push({ stage: stackHTML(view(cols29[0], null, [{ t: "one draw per feature" }]), rowHTML("answers", done())), note: "Extra-trees draws <b>one</b> threshold per feature, uniformly between its minimum and maximum. Predict a 70 m2, 3 room, 3 km flat." });
        draws.forEach(([name, us]) => {
            const opts = cols29.map((col, j) => {
                const lo = Math.min(...col[1]), hi = Math.max(...col[1]);
                const t = lo + us[j] * (hi - lo);
                return { j, t, ...score29(col[1], t) };
            });
            const best = opts.reduce((a, b) => (b.sse < a.sse ? b : a));
            const chips = opts.map((o) => ({ t: `${cols29[o.j][0].split("_")[0]} ≤ ${o.t.toFixed(2)}: ${Math.round(o.sse)}`, c: "" }));
            frames.push({ stage: stackHTML(view(cols29[0], opts[0].t, [{ ...chips[0], c: "is-act" }]), rowHTML("answers", done())), note: `Tree ${name} draws <code>area_m2 ≤ ${opts[0].t.toFixed(2)}</code>: squared error <code>${Math.round(opts[0].sse)}</code>.` });
            frames.push({ stage: stackHTML(view(cols29[1], opts[1].t, [chips[0], { ...chips[1], c: "is-act" }]), rowHTML("answers", done())), note: `Its rooms cut is <code>≤ ${opts[1].t.toFixed(2)}</code>: <code>${Math.round(opts[1].sse)}</code>. The distance cut <code>≤ ${opts[2].t.toFixed(2)}</code> scores <code>${Math.round(opts[2].sse)}</code>.` });
            const value = Math.round(best.means[flat[best.j] <= best.t ? 0 : 1]);
            answers.push([name, value]);
            chips[best.j].c = "is-done";
            frames.push({ stage: stackHTML(view(cols29[best.j], best.t, chips), rowHTML("answers", done())), note: `Tree ${name} keeps the <code>${cols29[best.j][0]}</code> cut. The flat lands on a side with mean <code>${value}</code>.` });
        });
        const avg = Math.round(answers.reduce((a, [, v]) => a + v, 0) / 3);
        frames.push({ stage: stackHTML(rowHTML("answers", done()), rowHTML("average", [{ t: `${avg} EUR`, c: "is-act" }])), note: `<b>Conclusion.</b> Average <code>${avg}</code> EUR. Each tree compared only 3 cuts, one of them chose a worse one, and the trees now disagree: cheaper splits and more variety.` });
        return frames;
    },
};

VIZ["ml29-q3-oob-leak"] = {
    title: "Why OOB is fooled by a flat that appears three times",
    legend: [["lg-act", "row being judged"], ["lg-done", "honestly unseen"], ["lg-out", "leak"]],
    build() {
        const pane = (items) => items.map(([text, cls]) => ({ text, cls }));
        const view = (bag, out, chips) => stackHTML(panesHTML([
            { title: "tree's bootstrap bag", items: pane(bag), empty: "not drawn yet" },
            { title: "out of bag", items: pane(out), empty: "not drawn yet" },
        ]), rowHTML("OOB RMSE", chips));
        const none = [{ t: "?" }];
        const three = [["flat 17, copy 1", ""], ["flat 17, copy 2", ""], ["flat 17, copy 3", ""]];
        return [
            { stage: view([], three, none), note: "Flat 17 was scraped three times, so the table holds three identical rows with the same rent." },
            { stage: view([["flat 17, copy 2", "is-act"], ["flat 3, copy 1", ""], ["flat 90, copy 3", ""]], [["flat 17, copy 1", ""], ["flat 17, copy 3", ""]], none), note: "A tree draws rows with replacement. Copy 2 is drawn. Copies 1 and 3 are not." },
            { stage: view([["flat 17, copy 2", ""], ["flat 3, copy 1", ""], ["flat 90, copy 3", ""]], [["flat 17, copy 1", "is-act"], ["flat 17, copy 3", ""]], none), note: "OOB asks this tree to judge copy 1, because copy 1 itself is not in its bag." },
            { stage: view([["flat 17, copy 2", "is-out"], ["flat 3, copy 1", ""], ["flat 90, copy 3", ""]], [["flat 17, copy 1", "is-out"], ["flat 17, copy 3", ""]], [{ t: "too low", c: "is-out" }]), note: "But a full tree has a leaf built from copy 2. Copy 1 has the same features, lands there and reads back its own rent." },
            { stage: view([["flat 17, copy 2", "is-out"], ["...", ""]], [["flat 17, copy 1", "is-out"]], [{ t: "copy in the bag: 87% of cases", c: "is-out" }]), note: "This is the usual case: for <code>0.87</code> of the out-of-bag judgements, some copy of the flat was in the bag." },
            { stage: view([["many rows", ""]], [["many rows", ""]], [{ t: "reported 15", c: "is-out" }, { t: "noise about 60" }]), note: "The forest reports <code>15</code> EUR. No model can honestly go far below the noise of about 60 EUR." },
            { stage: view([["flat 3, all copies", ""], ["flat 90, all copies", ""]], [["flat 17, copy 1", "is-done"], ["flat 17, copy 2", "is-done"], ["flat 17, copy 3", "is-done"]], [{ t: "grouped CV 108", c: "is-done" }]), note: "<code>GroupKFold</code> keeps all copies of a flat on the same side. The honest error is <code>108</code> EUR." },
            { stage: view([["200 unique flats, sampled", ""]], [["unique flats", "is-done"]], [{ t: "OOB 94", c: "is-done" }, { t: "new flats 78", c: "is-done" }]), note: "Removing the copies gives OOB <code>94</code>, and error on 1000 new flats drops from <code>86</code> to <code>78</code>." },
            { stage: view([["one row per flat", "is-done"]], [["one row per flat", "is-done"]], [{ t: "15 (leak)", c: "is-out" }, { t: "108 grouped", c: "is-done" }, { t: "94 dedup OOB", c: "is-done" }]), note: "<b>Conclusion.</b> OOB assumes rows are independent. With repeats or groups, deduplicate or split by group; you pay a few extra fits for an honest number." },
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

    /* ---- 31. XGBoost & LightGBM */
    {
const x31 = [30, 45, 50, 62, 70, 85, 100, 120];
const y31 = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const sum31 = (a) => a.reduce((s, v) => s + v, 0);
const mean31 = (a) => sum31(a) / a.length;
const sse31 = (a) => sum31(a.map((v) => (v - mean31(a)) ** 2));

VIZ["ml31-growth"] = {
    title: "Four leaves on eight flats: which leaf is split next?",
    legend: [["lg-act", "split now"], ["lg-cmp", "candidate"], ["lg-done", "finished leaf"]],
    options: [{ value: "leaf", label: "Leaf-wise" }, { value: "depth", label: "Depth-wise" }],
    build(opt = "leaf") {
        const best = (l) => {
            let b = null;
            for (let k = l.i + 1; k < l.j; k++) {
                const gain = sse31(y31.slice(l.i, l.j)) - sse31(y31.slice(l.i, k)) - sse31(y31.slice(k, l.j));
                if (!b || gain > b.gain) b = { k, gain, t: (x31[k - 1] + x31[k]) / 2 };
            }
            return b;
        };
        const leafwise = opt === "leaf";
        const root = { i: 0, j: 8, d: 0, lo: 8, hi: 632 };
        let leaves = [root];
        const all = [root];
        /* x positions are fixed by the range of flats a node holds */
        const cx = (n) => 20 + ((n.i + n.j) / 2) * 75;
        const flats = (n) => x31.slice(n.i, n.j).join(", ") + " m2";
        const draw = (marks, caption) => {
            let s = "";
            all.forEach((n) => (n.kids || []).forEach((c) => { s += edgeHTML(cx(n), 20 + n.d * 70 + 32, cx(c), 20 + c.d * 70, "e-idle"); }));
            all.forEach((n) => {
                const label = n.kids ? `≤ ${n.t}` : String(Math.round(mean31(y31.slice(n.i, n.j)) * 100) / 100);
                const state = marks.get(n) || (n.kids ? "n-idle" : "n-done");
                s += boxHTML(cx(n) - 32, 20 + n.d * 70, 64, 32, label, state);
            });
            x31.forEach((a, i) => { s += capHTML(20 + (i + 0.5) * 75, 292, `${a} m2`) + capHTML(20 + (i + 0.5) * 75, 308, `${y31[i]} €`); });
            s += capHTML(320, 332, caption);
            return svgHTML(640, 342, s);
        };
        const rmse = () => Math.sqrt(sum31(leaves.map((l) => sse31(y31.slice(l.i, l.j)))) / 8).toFixed(1);
        const frames = [];
        frames.push({ stage: draw(new Map([[root, "n-idle"]]), `1 leaf · training RMSE ${rmse()}`), note: `One leaf holds all eight flats and predicts the mean, <code>${mean31(y31)}</code>. The budget is 4 leaves. ${leafwise ? "Leaf-wise always takes the largest gain." : "Depth-wise finishes a level before going deeper."}` });
        while (leaves.length < 4) {
            const cand = leaves.map((l) => ({ l, b: best(l) })).filter((c) => c.b);
            const pick = cand.slice().sort((p, q) => (leafwise ? q.b.gain - p.b.gain : p.l.d - q.l.d))[0];
            const marks = new Map(cand.map((c) => [c.l, "n-cmp"]));
            frames.push({ stage: draw(marks, `${leaves.length} ${leaves.length > 1 ? "leaves" : "leaf"} · training RMSE ${rmse()}`), note: `Best split inside each leaf that can be split, with its gain (drop in squared error): ${cand.map((c) => `${flats(c.l)}: <code>${Math.round(c.b.gain)}</code>`).join("; ")}.` });
            marks.set(pick.l, "n-act");
            frames.push({ stage: draw(marks, `choose ≤ ${pick.b.t}`), note: leafwise ? `<code>${Math.round(pick.b.gain)}</code> is the largest gain, so this leaf is next, at depth <code>${pick.l.d}</code>.` : `This leaf is on the shallowest level (depth <code>${pick.l.d}</code>), so it is next. Its gain is <code>${Math.round(pick.b.gain)}</code>.` });
            const { l, b } = pick;
            const a = { i: l.i, j: b.k, d: l.d + 1 }, c = { i: b.k, j: l.j, d: l.d + 1 };
            l.kids = [a, c];
            l.t = b.t;
            all.push(a, c);
            leaves.splice(leaves.indexOf(l), 1, a, c);
            frames.push({ stage: draw(new Map([[a, "n-act"], [c, "n-act"]]), `${leaves.length} leaves · training RMSE ${rmse()}`), note: `Split at <code>${b.t} m2</code>. There are now ${leaves.length} leaves and the training RMSE is <code>${rmse()}</code>.` });
        }
        frames.push({ stage: draw(new Map(), `4 leaves · training RMSE ${rmse()}`), note: leafwise ? "<b>Conclusion.</b> Leaf-wise reaches RMSE <code>29.5</code> on the training flats with depth 3. It fits the training flats more closely, so limit <code>num_leaves</code> and the rows per leaf." : "<b>Conclusion.</b> Depth-wise stays at depth 2 and reaches RMSE <code>70.6</code> on the training flats. It spent one split on a tiny gain, which also keeps it from going deep." });
        return frames;
    },
};

VIZ["ml31-q1-split"] = {
    title: "Scoring every threshold for XGBoost's first split",
    legend: [["lg-act", "current threshold"], ["lg-done", "best so far"]],
    options: [{ value: "0", label: "lambda = 0" }, { value: "1", label: "lambda = 1" }],
    build(opt = "0") {
        const lam = +opt;
        const m = mean31(y31);
        const g = y31.map((v) => m - v);
        const score = (p) => sum31(p) ** 2 / (p.length + lam);
        const leaf = (p) => m - sum31(p) / (p.length + lam);
        const t = (k) => (x31[k - 1] + x31[k]) / 2;
        const picture = (k, best, preds) => chartHTML({
            w: 560, h: 270, x: [20, 130], y: [600, 1600], xlabel: "area (m2)", ylabel: "rent (EUR)",
            xticks: [30, 50, 70, 100, 120], yticks: [700, 1000, 1300, 1600],
            vlines: [{ x: t(k), s: k === best ? "e-done" : "e-act", label: `≤ ${t(k)}` }],
            lines: preds ? [{ x1: 22, y1: preds[0], x2: t(k), y2: preds[0], s: "e-done" }, { x1: t(k), y1: preds[1], x2: 128, y2: preds[1], s: "e-done" }] : [],
            points: x31.map((a, i) => ({ x: a, y: y31[i], s: i < k ? "n-act" : "n-cmp" })),
        });
        const gains = [];
        const row = (best) => rowHTML("gain (thousands)", gains.map((v, i) => ({ t: `${t(i + 1)}: ${Math.round(v / 1000)}`, c: i + 1 === best ? "is-done" : "" })));
        const frames = [{ stage: stackHTML(picture(1, 0), rowHTML("gain (thousands)", ["none yet"])), note: `Start from the mean rent <code>${m}</code>. Each flat has <code>g = ${m} − rent</code> and <code>h = 1</code>. Score all seven midpoints with <code>lambda = ${lam}</code>.` }];
        let best = 1;
        for (let k = 1; k < 8; k++) {
            const L = g.slice(0, k), R = g.slice(k);
            gains.push(score(L) + score(R) - score(g));
            if (gains[k - 1] >= gains[best - 1]) best = k;
            frames.push({ stage: stackHTML(picture(k, best), row(best)), note: `<code>≤ ${t(k)}</code>: <code>G_L = ${sum31(L)}</code> over ${k}, <code>G_R = ${sum31(R)}</code> over ${8 - k}. Gain = <code>${Math.round(gains[k - 1])}</code>. ${best === k ? "New best." : `Best stays <code>≤ ${t(best)}</code>.`}` });
        }
        const preds = [leaf(g.slice(0, best)), leaf(g.slice(best))];
        frames.push({ stage: stackHTML(picture(best, best, preds), row(best)), note: `Leaf values: each side predicts <code>${m} − G / (n + ${lam})</code>, giving <code>${preds[0]}</code> and <code>${preds[1]}</code>.` });
        frames.push({ stage: stackHTML(picture(best, best, preds), row(best), chipsHTML([`${best} flats left`, `${8 - best} flats right`], { 0: "is-done", 1: "is-done" })), note: lam ? "<b>Conclusion.</b> With <code>lambda = 1</code> the split is <code>≤ 66</code>, four flats a side. The penalty fits these flats less closely and trusts small leaves less." : "<b>Conclusion.</b> Without a penalty the split is <code>≤ 92.5</code>: two expensive flats get a leaf of their own. Now compare <code>lambda = 1</code>." });
        return frames;
    },
};

VIZ["ml31-q2-stop"] = {
    title: "Which curve does early stopping watch?",
    legend: [["lg-act", "watched curve"], ["lg-cmp", "other curve"], ["lg-done", "stop point"]],
    options: [{ value: "train", label: "Training set listed last" }, { value: "valid", label: "Validation set listed last" }],
    build(opt = "train") {
        /* RMSE from evals_result() of the two fits in the question */
        const rounds = [0, 10, 25, 50, 100, 150, 180, 200, 400, 600, 999];
        const train = [331.4, 217.8, 125.5, 66.4, 36.3, 27.0, 24.3, 22.7, 13.3, 8.0, 2.6];
        const valid = [328.0, 227.6, 154.7, 115.8, 96.2, 91.8, 91.6, 91.6, 91.4, 91.5, 92.0];
        const bad = opt === "train";
        const upto = bad ? rounds.length : 8;
        const frames = [];
        const picture = (n, stop) => chartHTML({
            w: 580, h: 290, x: [0, 1150], y: [0, 340], xlabel: "trees", ylabel: "RMSE (EUR)",
            xticks: [0, 200, 400, 600, 800, 1000], yticks: [0, 100, 200, 300],
            curves: [
                { pts: rounds.slice(0, n).map((r, i) => [r, train[i]]), s: bad ? "e-act" : "e-idle" },
                { pts: rounds.slice(0, n).map((r, i) => [r, valid[i]]), s: bad ? "e-idle" : "e-act" },
            ],
            hlines: [{ y: 60, label: "noise 60" }],
            vlines: stop === undefined ? [] : [{ x: stop, s: "e-done", label: `best ${stop}` }],
            points: [{ x: rounds[n - 1], y: train[n - 1], s: bad ? "n-act" : "n-cmp", r: 5 }, { x: rounds[n - 1], y: valid[n - 1], s: bad ? "n-cmp" : "n-act", r: 5 }],
            caps: [{ x: 560, y: 300, text: `upper curve: validation · lower curve: training`, anchor: "middle" }],
        });
        frames.push({ stage: picture(1), note: `Two curves are recorded: training and validation RMSE. Early stopping watches only the <b>last</b> set in <code>eval_set</code>: here the <b>${bad ? "training" : "validation"}</b> data.` });
        for (let n = 2; n <= upto; n++) {
            frames.push({ stage: picture(n), note: `Round <code>${rounds[n - 1]}</code>: training <code>${train[n - 1]}</code>, validation <code>${valid[n - 1]}</code>. The watched score is <code>${bad ? train[n - 1] : valid[n - 1]}</code>.` });
        }
        frames.push({ stage: picture(upto, bad ? 999 : 180), note: bad ? "<b>Conclusion.</b> The training error never stopped improving, so all 1000 trees were built. Test RMSE is <code>91.5</code>. Put the validation set last." : "<b>Conclusion.</b> No improvement for 20 rounds after round <code>180</code>, so training stops and <code>predict</code> uses the trees up to it. Test RMSE is <code>88.1</code>." });
        return frames;
    },
};

VIZ["ml31-q4-harbour"] = {
    title: "A listing from Harbour meets a model that never saw it",
    legend: [["lg-act", "current step"], ["lg-done", "handled"], ["lg-out", "fails or hides a problem"]],
    options: [{ value: "raw", label: "Sent as it is" }, { value: "fixed", label: "Category list applied" }],
    build(opt = "raw") {
        const nodes = {
            req: { x: 10, y: 95, w: 120, h: 44, label: "listing" },
            enc: { x: 190, y: 95, w: 130, h: 44, label: "category list" },
            xgb: { x: 420, y: 30, w: 130, h: 44, label: "XGBoost" },
            lgb: { x: 420, y: 165, w: 130, h: 44, label: "LightGBM" },
            log: { x: 170, y: 15, w: 170, h: 40, label: "log line" },
        };
        const fixed = opt === "fixed";
        const edges = [{ a: "req", b: "enc" }, { a: "enc", b: "xgb" }, { a: "enc", b: "lgb" }, { a: "enc", b: "log" }];
        const hide = fixed ? {} : { log: "hide" };
        const frame = (n, e, sub, note) => {
            const { log, ...rest } = sub;
            return { stage: scene(640, 240, nodes, edges, { n: { ...hide, ...n }, e, sub: rest, label: log ? { log } : {} }), note };
        };
        const f = [];
        f.push(frame({}, {}, { req: "district: Harbour", enc: "not applied yet" }, "The model learned five districts: Centre, East, North, South, West. A new listing says <code>Harbour</code>."));
        f.push(frame({ req: "n-act" }, {}, { req: "district: Harbour", enc: fixed ? "5 known names" : "skipped" }, "The listing arrives as a one-row table. Its district is the only unusual value."));
        if (!fixed) {
            f.push(frame({ req: "n-done", enc: "n-ghost" }, { "req>enc": "e-act" }, { req: "Harbour", enc: "skipped" }, "The service makes <code>district</code> a category from this one request and passes it on unchecked."));
            f.push(frame({ xgb: "n-act" }, { "enc>xgb": "e-act" }, { xgb: "looks up Harbour", enc: "skipped" }, "XGBoost stored the training names with the model and looks the new one up."));
            f.push(frame({ xgb: "n-out" }, {}, { xgb: "XGBoostError", enc: "skipped" }, "It is not there. The call raises <code>XGBoostError</code> and Lena gets no estimate."));
            f.push(frame({ xgb: "n-out", lgb: "n-act" }, { "enc>lgb": "e-act" }, { xgb: "XGBoostError", lgb: "aligns names", enc: "skipped" }, "LightGBM aligns the names to the training list. <code>Harbour</code> has no code, so it becomes missing."));
            f.push(frame({ xgb: "n-out", lgb: "n-out" }, {}, { xgb: "XGBoostError", lgb: "1340 EUR, silent", enc: "skipped" }, "It answers <code>1340</code> EUR with no message. Nobody learns that a new district has appeared."));
            f.push(frame({ xgb: "n-out", lgb: "n-out", req: "n-cmp" }, {}, { req: "Harbour", xgb: "request fails", lgb: "guess hidden", enc: "skipped" }, "<b>Conclusion.</b> Unprepared input either breaks the request or is quietly guessed. Keep the category list with the model and check it first."));
            return f;
        }
        f.push(frame({ enc: "n-act" }, { "req>enc": "e-act" }, { req: "Harbour", enc: "is it known?" }, "The service compares the name with the categories saved from training."));
        f.push(frame({ log: "n-act", enc: "n-done" }, { "enc>log": "e-act" }, { enc: "Harbour → missing", log: "log: unknown Harbour" }, "Unknown: it writes a log line and replaces the value by a missing value, using the training category type."));
        f.push(frame({ enc: "n-done", log: "n-done", xgb: "n-act" }, { "enc>xgb": "e-act" }, { enc: "Harbour → missing", log: "log: unknown Harbour", xgb: "takes missing side" }, "XGBoost now receives a missing district, which it can handle."));
        f.push(frame({ enc: "n-done", log: "n-done", xgb: "n-done" }, {}, { enc: "Harbour → missing", log: "log: unknown Harbour", xgb: "1384 EUR" }, "XGBoost answers <code>1384</code> EUR."));
        f.push(frame({ enc: "n-done", log: "n-done", xgb: "n-done", lgb: "n-act" }, { "enc>lgb": "e-act" }, { enc: "Harbour → missing", log: "log: unknown Harbour", xgb: "1384 EUR", lgb: "takes missing side" }, "LightGBM receives the same prepared row."));
        f.push(frame({ enc: "n-done", log: "n-done", xgb: "n-done", lgb: "n-done" }, {}, { enc: "Harbour → missing", log: "log: unknown Harbour", xgb: "1384 EUR", lgb: "1340 EUR" }, "<b>Conclusion.</b> Both answer, and the log says why the estimate is weaker. It still knows nothing about Harbour, so collect flats there and retrain."));
        return f;
    },
};
    }

    /* ---- 32. Voting, Stacking & AdaBoost */
    {
const X32 = [1, 2, 3, 4, 5, 6, 8, 10];
const Y32 = [1, 1, -1, -1, 1, 1, -1, -1];
const PX32 = (i) => 62 + i * 74;
const R32 = [{ c: 2.5, gap: 1.5, s: 1 }, { c: 7, gap: 5.5, s: 1 }, { c: 4.5, gap: 3.5, s: -1 }];
const pred32 = (r) => X32.map((v) => (v <= r.c ? r.s : -r.s));
const flats32 = (w, opt = {}) => {
    const { h = null, cut = null, score = null } = opt;
    let s = capHTML(12, 18, "weight of each flat", "start");
    if (cut !== null) {
        const x = 62 + cut.gap * 74;
        s += edgeHTML(x, 28, x, 212, "e-act") + capHTML(x, 24, `cut ${cut.c} km: ${cut.s === 1 ? "left" : "right"} side = yes`);
    }
    X32.forEach((v, i) => {
        const height = Math.round(w[i] * 320);
        const miss = h && h[i] !== Y32[i];
        const state = h ? (miss ? "is-out" : "is-done") : "is-cmp";
        s += rectSVG(PX32(i) - 17, 140 - height, 34, height, state) + capHTML(PX32(i), 134 - height, w[i].toFixed(3));
        s += nodeHTML(PX32(i), 165, Y32[i] === 1 ? "yes" : "no", h ? (miss ? "n-out" : "n-done") : "n-cmp", 18, `${v} km`);
        if (score) s += capHTML(PX32(i), 224, (score[i] > 0 ? "+" : "−") + Math.abs(score[i]).toFixed(2));
    });
    if (score) s += capHTML(12, 240, "weighted vote: plus = yes", "start");
    return svgHTML(640, 250, s);
};
VIZ["ml32-adaboost-rounds"] = {
    title: "Three stumps on eight flats: the misses get heavier",
    legend: [["lg-done", "right this round"], ["lg-out", "missed this round"], ["lg-act", "current cut"]],
    build() {
        const frames = [];
        let w = X32.map(() => 1 / 8);
        const score = X32.map(() => 0);
        frames.push({ stage: flats32(w), note: "Eight flats by distance. <code>yes</code> means rented within 7 days (made up for this example). Each starts with weight <code>0.125</code>." });
        R32.forEach((r, k) => {
            const h = pred32(r);
            const err = w.reduce((t, wi, j) => t + (h[j] !== Y32[j] ? wi : 0), 0);
            const alpha = Math.log((1 - err) / err);
            frames.push({ stage: flats32(w, { cut: r }), note: `<b>Round ${k + 1}.</b> Pick the stump with the smallest weighted error: cut at <code>${r.c} km</code>.` });
            frames.push({ stage: flats32(w, { cut: r, h }), note: `It misses ${h.filter((p, j) => p !== Y32[j]).length === 2 ? "two" : "four"} flats. Their weights add to <code>err = ${err.toFixed(3)}</code>, so its say is <code>alpha = ${alpha.toFixed(3)}</code>.` });
            w = w.map((wi, j) => wi * Math.exp(h[j] !== Y32[j] ? alpha : 0));
            const sum = w.reduce((t, v) => t + v, 0);
            w = w.map((v) => v / sum);
            h.forEach((v, j) => (score[j] += alpha * v));
            const right = score.filter((v, j) => Math.sign(v) === Y32[j]).length;
            frames.push({ stage: flats32(w, { score }), note: `Misses are multiplied by <code>exp(alpha)</code>, then all weights are rescaled. The vote so far gets <code>${right} of 8</code> right.` });
        });
        frames.push({ stage: flats32(w, { score, h: score.map((v) => Math.sign(v)) }), note: "<b>Conclusion.</b> No single cut fits this pattern, but three weighted cuts do. The price: a fit per round, and noisy rows would also gain weight." });
        return frames;
    },
};

const P32 = [0.248, 0.571, 0.52];
const N32 = ["logistic", "knn", "forest"];
VIZ["ml32-q1-vote"] = {
    title: "One flat, three models, one decision",
    legend: [["lg-act", "being counted"], ["lg-done", "right answer"], ["lg-out", "wrong answer"]],
    options: [{ value: "hard", label: "Hard vote" }, { value: "soft", label: "Soft vote" }, { value: "weighted", label: "Weights 2,1,1" }],
    build(opt = "hard") {
        const w = opt === "weighted" ? [2, 1, 1] : [1, 1, 1];
        const soft = opt === "soft";
        const total = w.reduce((t, v) => t + v, 0);
        const view = (seen, extra, verdict = "") => stackHTML(
            panesHTML(N32.map((n, i) => ({
                title: `${n}${w[i] > 1 ? " (weight 2)" : ""}`,
                items: [{ text: `p = ${P32[i].toFixed(3)}`, cls: i === seen ? "is-act" : "" },
                    ...(i <= seen && !soft ? [{ text: P32[i] > 0.5 ? "vote: yes" : "vote: no", cls: i === seen ? "is-act" : "is-cmp" }] : []),
                    ...(i <= seen && soft ? [{ text: `adds ${P32[i].toFixed(3)}`, cls: i === seen ? "is-act" : "is-cmp" }] : [])],
            }))),
            rowHTML("tally", extra),
            verdict ? rowHTML("answer", [{ t: verdict, c: verdict.startsWith("yes") ? "is-out" : "is-done" }]) : "",
        );
        const frames = [{ stage: view(-1, ["nothing counted yet"]), note: `A flat that was <b>not</b> rented. Three models give it probabilities of being rented. Rule: <code>${soft ? "average the numbers" : "count the votes"}</code>.` }];
        let yes = 0, no = 0, sum = 0;
        let tally = [];
        P32.forEach((p, i) => {
            if (p > 0.5) yes += w[i]; else no += w[i];
            sum += w[i] * p;
            tally = soft ? [`sum ${sum.toFixed(3)}`] : [`yes ${yes}`, `no ${no}`];
            frames.push({ stage: view(i, tally), note: soft ? `<code>${N32[i]}</code> adds <code>${p.toFixed(3)}</code>. Running sum <code>${sum.toFixed(3)}</code>.` : `<code>${N32[i]}</code> says ${p > 0.5 ? "yes" : "no"} with weight <code>${w[i]}</code>. Only the side of 0.5 counts.` });
        });
        const mean = sum / total;
        const answer = soft ? (mean > 0.5 ? "yes" : "no") : yes > no ? "yes" : "no";
        const why = soft ? `mean = ${mean.toFixed(3)}` : yes === no ? `tie ${yes} : ${no}` : `${yes} : ${no}`;
        frames.push({ stage: view(2, [...tally, why]), note: soft ? `Divide by <code>${total}</code>: the mean is <code>${mean.toFixed(3)}</code>, ${mean > 0.5 ? "above" : "below"} 0.5.` : yes === no ? "The weights tie. <code>VotingClassifier</code> then takes the class that sorts first: <code>0</code>, which is no." : "Compare the two totals." });
        frames.push({ stage: view(2, [why], `${answer} (${answer === "no" ? "right" : "wrong"})`), note: `The ensemble answers <code>${answer}</code>. The flat was not rented, so this is ${answer === "no" ? "right" : "wrong"}.` });
        const end = { hard: "Two lukewarm yes votes beat one confident no. Hard voting ignores confidence.", soft: "The confident no outweighs two lukewarm yes votes. Soft voting needs trustworthy probabilities.", weighted: "Extra weight on logistic turns a yes into a tie, and the tie goes to no. Weights are a setting to validate." }[opt];
        frames.push({ stage: view(2, [why, `rule: ${opt}`], `${answer} (${answer === "no" ? "right" : "wrong"})`), note: `<b>Conclusion.</b> ${end}` });
        return frames;
    },
};

VIZ["ml32-q2-leak"] = {
    title: "Where the final model's training columns come from",
    legend: [["lg-act", "fold being predicted"], ["lg-done", "honest"], ["lg-cmp", "seen rows"], ["lg-out", "leaked result"]],
    options: [{ value: "in", label: "Predict training rows" }, { value: "oof", label: "Out of fold" }],
    build(opt = "in") {
        const oof = opt === "oof";
        const grid = (cur, done, cls) => {
            const rows = [["part of the 150 flats", "forest fitted on", "forest column"]];
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
            for (let f = 1; f <= 5; f++) {
                rows.push([`fold ${f}`, f <= done ? (oof ? "other 4 folds" : "all 5 folds") : "", f <= done ? (oof ? "unseen rows" : "seen rows") : ""]);
                if (f === cur) marks[`${f},0`] = "is-act";
                if (f <= done) marks[`${f},2`] = cls;
            }
            return dataGridHTML(rows, marks);
        };
        const view = (cur, done, chips) => stackHTML(grid(cur, done, oof ? "is-done" : "is-cmp"), rowHTML("result", chips));
        const frames = [{ stage: view(0, 0, ["no column yet"]), note: oof ? "Cut the training flats into 5 folds. Each fold will be predicted by a copy that did not train on it." : "The forest is fitted on all training flats, then asked about those same flats." }];
        for (let f = 1; f <= 5; f++) {
            frames.push({ stage: view(f, f, [`${f} of 5 folds filled`]), note: oof ? `Fit on the four other folds, predict fold <code>${f}</code>.` : `Fold <code>${f}</code> is predicted by a forest that has already seen these flats and their answers.` });
        }
        const coef = oof ? "1.22, 0.72, 0.80" : "0.28, 0.75, 5.66";
        frames.push({ stage: view(0, 5, [{ t: `weights ${coef}`, c: oof ? "is-done" : "is-out" }]), note: `The final model is fitted on the three columns. Weights for logistic, knn, forest: <code>${coef}</code>.` });
        frames.push({ stage: view(0, 5, [{ t: `weights ${coef}`, c: oof ? "is-done" : "is-out" }, { t: oof ? "train 0.66" : "train 1.00", c: oof ? "is-cmp" : "is-out" }]), note: oof ? "Training accuracy of the final model is <code>0.66</code>: modest, and believable." : "Training accuracy of the final model is <code>1.00</code>. On this noisy label that is a warning sign." });
        frames.push({ stage: view(0, 5, [{ t: `weights ${coef}`, c: oof ? "is-done" : "is-out" }, { t: oof ? "train 0.66" : "train 1.00", c: oof ? "is-cmp" : "is-out" }, { t: oof ? "test 0.72" : "test 0.66", c: oof ? "is-done" : "is-out" }]), note: oof ? "<b>Conclusion.</b> Honest columns give balanced weights and test accuracy <code>0.72</code>. The cost is 18 base fits instead of 3." : "<b>Conclusion.</b> The model trusted a column that had seen the answers, and test accuracy is only <code>0.66</code>. Use out-of-fold predictions." });
        return frames;
    },
};

VIZ["ml32-q3-average"] = {
    title: "Weighting three rent predictions for one flat",
    legend: [["lg-act", "current member"], ["lg-done", "best result"], ["lg-out", "worse than the best"]],
    options: [{ value: "vote", label: "Plain average" }, { value: "stack", label: "Stacking" }],
    build(opt = "vote") {
        const stack = opt === "stack";
        const names = ["linear", "knn", "forest"];
        const preds = [1352, 1247, 1395];
        const solo = [70.4, 133.9, 100.7];
        const w = stack ? [0.99, -0.04, 0.04] : [1 / 3, 1 / 3, 1 / 3];
        const share = stack ? ["0.99", "−0.04", "0.04"] : ["1/3", "1/3", "1/3"];
        const view = (cur, n, chips) => {
            const rows = [["model", "test RMSE", "this flat", "weight"]];
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
            names.forEach((m, i) => {
                rows.push([m, String(solo[i]), String(preds[i]), i < n ? share[i] : ""]);
                if (i === cur) marks[`${i + 1},0`] = marks[`${i + 1},3`] = "is-act";
            });
            return stackHTML(dataGridHTML(rows, marks), rowHTML("result", chips));
        };
        const frames = [{ stage: view(-1, 0, ["real rent 1270"]), note: "The first test flat. Its real rent is <code>1270</code> EUR. The linear model alone has the smallest error over 50 test flats." }];
        names.forEach((m, i) => {
            frames.push({ stage: view(i, i + 1, ["real rent 1270"]), note: stack ? `<code>RidgeCV</code> learned weight <code>${share[i]}</code> for <code>${m}</code> from out-of-fold predictions.` : `The vote gives <code>${m}</code> a share of <code>1/3</code>, however good it is.` });
        });
        const out = stack ? 1357 : 1331;
        const score = stack ? 70.5 : 89.7;
        frames.push({ stage: view(-1, 3, ["real rent 1270", `combined ${out}`]), note: stack ? `Weighted sum plus the intercept <code>8.9</code> gives <code>${out}</code> (computed with unrounded weights): close to the linear model's <code>1352</code>.` : `The mean of the three is <code>${out}</code>. For this one flat it is closer to 1270 than the linear model.` });
        frames.push({ stage: view(-1, 3, ["real rent 1270", { t: `combined ${out}`, c: "is-cmp" }, { t: `test RMSE ${score}`, c: stack ? "is-done" : "is-out" }]), note: stack ? `Over all 50 test flats the error is <code>${score}</code>, against <code>70.4</code> for linear alone.` : `One flat is not the whole story. Over all 50 test flats the error is <code>${score}</code>, against <code>70.4</code> for linear alone.` });
        frames.push({ stage: view(-1, 3, [{ t: "ship: linear alone", c: "is-done" }, `combined RMSE ${score}`]), note: stack ? "<b>Conclusion.</b> Stacking found that the linear model is enough. It costs 19 fits and adds nothing, so ship the single model." : "<b>Conclusion.</b> An equal average lets weak members dilute a strong one. Drop them, or learn the weights." });
        return frames;
    },
};
    }

    /* ---- 33. Feature Engineering: Numbers, Dates & Categories */
    {
const row33 = [
    ["listed", "2026-12-21"], ["seen", "2027-01-04"], ["area_m2", "70"], ["rooms", "3"],
    ["distance_km", "3.0"], ["views", "90"], ["street", "seen twice"],
];
const out33 = [
    { name: "area_per_room", val: "23.3", from: [2, 3], note: "A ratio: <code>70 / 3 = 23.3</code> m² per room." },
    { name: "near_centre", val: "0", from: [4], note: "A flag: <code>3.0 km</code> is more than 1 km, so the value is <code>0</code>." },
    { name: "log_views", val: "4.51", from: [5], note: "A log: <code>ln(1 + 90) = 4.51</code>. A listing with 1200 views would get <code>7.09</code>." },
    { name: "month", val: "12", from: [0], note: "A date part: the listing went online in month <code>12</code>." },
    { name: "weekday", val: "0", from: [0], note: "Another part: <code>0</code> means Monday." },
    { name: "days_online", val: "14", from: [0, 1], note: "Time since an event: from 21 December to the prediction date is <code>14</code> days." },
    { name: "month_sin", val: "-0.50", from: [0], note: "Month 12 as an angle of 330°: <code>sin = -0.50</code>." },
    { name: "month_cos", val: "0.87", from: [0], note: "The second half of the point: <code>cos = 0.87</code>. January sits close, at (0, 1)." },
    { name: "street_infrequent", val: "1", from: [6], note: "A rare street (fewer than <code>min_frequency=4</code> flats) goes to the shared column." },
];
const oneRow33 = (step) => {
    const active = step >= 0 && step < out33.length ? out33[step].from : [];
    const raw = dataGridHTML([row33.map((r) => r[0]), row33.map((r) => r[1])],
        Object.fromEntries(row33.flatMap((_, i) => [[`0,${i}`, "is-head"], [`1,${i}`, active.includes(i) ? "is-act" : ""]])));
    const made = out33.slice(0, step + 1);
    const chips = made.map((o, i) => ({ t: `${o.name} = ${o.val}`, c: i === step ? "is-act" : "is-done" }));
    return stackHTML(raw, rowHTML("model sees", chips.length ? chips : [{ t: "nothing yet", c: "is-ghost" }]));
};
VIZ["ml33-one-row"] = {
    title: "One Nestly listing turns into model columns",
    legend: [["lg-act", "current step"], ["lg-done", "finished"]],
    build() {
        const frames = [{ stage: oneRow33(-1), note: "One raw listing. The dates are text to a model, and the street is a word." }];
        out33.forEach((o, i) => frames.push({ stage: oneRow33(i), note: o.note }));
        frames.push({
            stage: stackHTML(oneRow33(out33.length - 1), rowHTML("rule", [{ t: "all known on the day of prediction", c: "is-done" }])),
            note: "<b>Conclusion.</b> Seven raw fields gave nine new columns. Each one uses only what is known at prediction time, and the same code must run in the live service.",
        });
        return frames;
    },
};

const months33 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const season33 = months33.map((_, i) => Math.round(120 * Math.cos((2 * Math.PI * (i - 8)) / 12)));
const lineChart33 = (upto, line, hi = []) => chartHTML({
    w: 540, h: 300, x: [0, 13], y: [-160, 190], xlabel: "month number", ylabel: "season effect on requests",
    xticks: [1, 3, 5, 7, 9, 12], yticks: [-120, 0, 120],
    lines: line ? [{ x1: 1, y1: -103.4, x2: 12, y2: 103.4, s: "e-act" }] : [],
    points: season33.slice(0, upto).map((v, i) => ({ x: i + 1, y: v, s: hi.includes(i) ? "n-act" : "n-cmp", label: hi.includes(i) ? months33[i] : "" })),
});
const clock33 = (upto, hi = [], link = null, waveAt = -1) => {
    const pos = (i) => [250 + 110 * Math.sin((2 * Math.PI * i) / 12), 150 - 110 * Math.cos((2 * Math.PI * i) / 12)];
    let s = "";
    if (link) { const a = pos(link[0]), b = pos(link[1]); s += edgeHTML(a[0], a[1], b[0], b[1], "e-act"); }
    for (let i = 0; i < upto; i++) {
        const [x, y] = pos(i);
        const state = i === waveAt ? "n-done" : hi.includes(i) ? "n-act" : "n-cmp";
        s += nodeHTML(Math.round(x), Math.round(y), months33[i], state, 17);
    }
    s += capHTML(250, 154, "(sin, cos)");
    if (link) s += capHTML(430, 154, `gap ${link[2]}`, "start");
    if (waveAt >= 0) s += capHTML(430, 178, `${months33[waveAt]}: +119`, "start");
    return svgHTML(540, 300, s);
};
VIZ["ml33-q2-clock"] = {
    title: "The month as a number or as a point on a clock",
    legend: [["lg-cmp", "month"], ["lg-act", "current step"], ["lg-done", "peak"]],
    options: [{ value: "raw", label: "Month as 1 to 12" }, { value: "cyc", label: "Sine and cosine" }],
    build(opt = "raw") {
        const frames = [];
        const add = (stage, note) => frames.push({ stage, note });
        if (opt === "raw") {
            add(lineChart33(3, false), "Demand has a season. Here is its effect for <code>Jan</code> to <code>Mar</code>.");
            add(lineChart33(6, false), "Spring and early summer: the effect climbs.");
            add(lineChart33(9, false, [8]), "It peaks in <code>Sep</code> at <code>+120</code> requests.");
            add(lineChart33(12, false), "Autumn: it falls again. The year is a wave.");
            add(lineChart33(12, false, [0, 11]), "<code>Dec</code> and <code>Jan</code> are one month apart, but their numbers differ by <code>11</code>.");
            add(lineChart33(12, true), "A line has one weight for the month (<code>18.8</code> per step here), so it can only rise or fall.");
            add(lineChart33(12, true, [8]), "September is the peak, yet the line gives December more than September.");
            add(lineChart33(12, true, [0]), "<b>Conclusion.</b> Test <code>MAE 52.2</code>. One column is cheap, but it forces the wrong shape on a line.");
        } else {
            add(clock33(1, [0]), "Month 1 has angle 0, so it becomes <code>(0, 1)</code>.");
            add(clock33(4, [3]), "Each month turns the hand by <code>30°</code>. April is <code>(1, 0)</code>.");
            add(clock33(8, [7]), "Keep going. One number alone would repeat, two numbers name each month.");
            add(clock33(12, [11]), "December lands right beside January.");
            add(clock33(12, [11, 0], [11, 0, "0.52"]), "The distance from <code>Dec</code> to <code>Jan</code> is <code>0.52</code>.");
            add(clock33(12, [0, 1], [0, 1, "0.52"]), "<code>Jan</code> to <code>Feb</code> is the same <code>0.52</code>: every step is equal.");
            add(clock33(12, [0, 6], [0, 6, "2.00"]), "Opposite months, <code>Jan</code> and <code>Jul</code>, are <code>2.00</code> apart.");
            add(clock33(12, [], null, 8), "The line learns <code>−108.1 × sin − 51.2 × cos</code>. It is largest in September.");
            add(stackHTML(clock33(12, [], null, 8), rowHTML("test", [{ t: "MAE 29.8", c: "is-done" }])), "<b>Conclusion.</b> Test <code>MAE 29.8</code> instead of 52.2. Two columns give one smooth wave per year.");
        }
        return frames;
    },
};

const rent33 = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const street33 = ["Mill", "Mill", "Mill", "Mill", "Park", "Park", "Harbour", "Park"];
const table33 = (codes, marks) => {
    const rows = [["flat", ...rent33.map((_, i) => i + 1)], ["street", ...street33], ["rent", ...rent33], ["code", ...rent33.map((_, i) => codes[i] ?? "?")]];
    const all = { "0,0": "is-head", "1,0": "is-head", "2,0": "is-head", "3,0": "is-head", ...marks };
    return dataGridHTML(rows, all);
};
const marks33 = (cols, rowsIdx, cls) => Object.fromEntries(cols.flatMap((c) => rowsIdx.map((r) => [`${r},${c + 1}`, cls])));
VIZ["ml33-q3-cross-fit"] = {
    title: "Encoding a street by rents: with and without the row's own answer",
    legend: [["lg-act", "being encoded"], ["lg-cmp", "used for the average"], ["lg-done", "finished"], ["lg-out", "own rent leaks in"]],
    options: [{ value: "naive", label: "Averages on all rows" }, { value: "enc", label: "TargetEncoder" }, { value: "hand", label: "Cross fitting by hand" }],
    build(opt = "naive") {
        const frames = [];
        const add = (stage, note) => frames.push({ stage, note });
        if (opt === "naive") {
            const codes = {};
            add(table33(codes, {}), "Eight flats on three streets. The plan: code = average rent of the street, using every row.");
            const groups = [["Mill", [0, 1, 2, 3], 832.5], ["Park", [4, 5, 7], 1233.3], ["Harbour", [6], 1500]];
            groups.forEach(([name, ids, mean]) => {
                add(table33(codes, marks33(ids, [2], "is-cmp")), `Collect the rents on <code>${name}</code> street.`);
                ids.forEach((i) => (codes[i] = mean));
                add(table33(codes, marks33(ids, [3], "is-act")), `Their average is <code>${mean}</code>. Each of these flats gets it, and its own rent is inside.`);
            });
            add(table33(codes, marks33([6], [2, 3], "is-out")), "Harbour has one flat. Its code is <code>1500</code>, which is exactly its own rent.");
            add(table33(codes, marks33([6], [2, 3], "is-out")) + rowHTML("200 flats", [{ t: "train R² 0.45", c: "is-cmp" }, { t: "test R² -0.16", c: "is-out" }]),
                "<b>Conclusion.</b> The column carries the answer. On 200 flats with pure noise streets it scores <code>0.45</code> in training and <code>-0.16</code> on new flats.");
        } else if (opt === "enc") {
            const folds = [1, 2, 3, 4, 5];
            const view = (act, done, extra = []) => stackHTML(
                rowHTML("150 training flats", folds.map((f) => ({ t: `fold ${f}`, c: f === act ? "is-act" : f <= done ? "is-done" : act ? "is-cmp" : "" }))),
                rowHTML("result", extra.length ? extra : [{ t: "not scored yet", c: "is-ghost" }]),
            );
            add(view(0, 0), "<code>fit_transform</code> splits the 150 training flats into 5 folds.");
            folds.forEach((f) => add(view(f, f - 1), `Fold <code>${f}</code> gets street averages learned on the other four folds, shrunk towards their mean.`));
            add(view(0, 5, [{ t: "full-training averages stored", c: "is-done" }]), "For new flats it also learns one average per street from all 150 rows. <code>transform</code> uses these.");
            add(view(0, 5, [{ t: "train R² 0.00", c: "is-done" }]), "The line finds nothing in the training column. That is correct: the streets are noise.");
            add(view(0, 5, [{ t: "train R² 0.00", c: "is-done" }, { t: "test R² -0.06", c: "is-done" }]),
                "<b>Conclusion.</b> Training and test agree: the street says nothing. The price is one extra fit per fold.");
        } else {
            const want = [1050, 1050, 926.7, 926.7, 1181.1, 1181.1, 930, 1027.5];
            const codes = {};
            add(table33(codes, {}), "Four folds of two flats. Smoothing <code>m = 2</code>.");
            const text = [
                "Other six flats average <code>1175</code>. Mill rents outside: 950, 900. Code <code>(1850 + 2 × 1175) / 4 = 1050</code>.",
                "Other six average <code>1113.3</code>. Mill rents outside: 700, 780. Code <code>926.7</code>.",
                "Other six average <code>1046.7</code>. Only one Park rent outside: 1450. Code <code>1181.1</code>.",
            ];
            for (let f = 0; f < 4; f++) {
                const held = [2 * f, 2 * f + 1];
                const others = [...rent33.keys()].filter((i) => !held.includes(i));
                const used = others.filter((i) => held.some((h) => street33[h] === street33[i]));
                const marks = { ...marks33(held, [0, 1, 2, 3], "is-act"), ...marks33(used, [2], "is-cmp") };
                add(table33(codes, marks), `Hold out fold <code>${f + 1}</code> (flats ${2 * f + 1} and ${2 * f + 2}). Their rents are hidden from their own codes.`);
                held.forEach((i) => (codes[i] = want[i]));
                add(table33(codes, marks), f < 3 ? text[f] : "Others average <code>930</code>. Flat 7 has no Harbour neighbour, so it gets <code>930</code>. Flat 8: <code>1027.5</code>.");
            }
            add(table33(codes, marks33([0, 1, 2, 3, 4, 5, 6, 7], [3], "is-done")),
                "<b>Conclusion.</b> No flat saw its own rent. Flats on one street differ a little in training, which is the price of an honest column.");
        }
        return frames;
    },
};
    }

    /* ---- 34. Text Features: Bag of Words, TF-IDF & Hashing */
    {
const tfRow = (head, rows, marks) => dataGridHTML([head, ...rows], marks);
const gmarks = (rows, cols, cls, extra = {}) => {
    const m = { ...extra };
    head4.forEach((_, c) => { m[`0,${c}`] = "is-head"; });
    rows.forEach((r) => cols.forEach((c) => { m[`${r},${c}`] = cls; }));
    return m;
};
const head4 = ["word", "tf", "df", "idf", "tf × idf", "÷ length"];
const sentence = (s) => rowHTML("text", [s]);

VIZ["ml34-tfidf"] = {
    title: "TF-IDF for listing 4, one column at a time",
    legend: [["lg-act", "computed now"], ["lg-done", "finished"]],
    build() {
        const words = ["cheap", "deposit", "flat", "wire"], df = [4, 6, 8, 3];
        const idf = df.map((d) => Math.log(13 / (1 + d)) + 1);
        const len = Math.hypot(...idf);
        const frames = [];
        const table = (stage, act = [], cols = []) => {
            const rows = words.map((w, i) => [w,
                stage[1] > i ? "1" : "", stage[2] > i ? String(df[i]) : "", stage[3] > i ? idf[i].toFixed(3) : "",
                stage[4] > i ? idf[i].toFixed(3) : "", stage[5] > i ? (idf[i] / len).toFixed(3) : ""]);
            return tfRow(head4, rows, gmarks(act, cols, "is-act"));
        };
        const put = (st, note, act, cols, foot = []) => frames.push({
            stage: stackHTML(sentence("Luxury flat very cheap, owner abroad,"), rowHTML("", ["pay deposit now by wire transfer"]), table(st, act, cols), rowHTML("row", foot.length ? foot : ["n = 12 listings"])),
            note,
        });
        const st = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        put({ ...st }, "Start: listing 4 and a vocabulary of four words: <code>cheap, deposit, flat, wire</code>.", [], []);
        st[1] = 4;
        put({ ...st }, "Count each word in this text. Every one appears once, so <code>tf = 1</code>.", [1, 2, 3, 4], [1]);
        st[2] = 4;
        put({ ...st }, "Look up <code>df</code>, the number of the 12 training listings that contain each word.", [1, 2, 3, 4], [2]);
        st[3] = 3;
        put({ ...st }, `The common words first: <code>idf = ln(13 / (1 + df)) + 1</code> gives ${idf[0].toFixed(3)}, ${idf[1].toFixed(3)} and ${idf[2].toFixed(3)}.`, [1, 2, 3], [3]);
        st[3] = 4;
        put({ ...st }, `<code>wire</code> is in only 3 listings, so it gets the largest idf: <code>ln(13/4) + 1 = ${idf[3].toFixed(3)}</code>.`, [4], [3]);
        st[4] = 4;
        put({ ...st }, "Multiply <code>tf × idf</code>. With every count equal to 1 the product equals idf.", [1, 2, 3, 4], [4]);
        put({ ...st }, `Measure the length of the row: <code>√(sum of squares) = ${len.toFixed(3)}</code>.`, [1, 2, 3, 4], [4], [{ t: `length = ${len.toFixed(3)}`, c: "is-act" }]);
        st[5] = 4;
        put({ ...st }, "Divide every value by the length. The row now has length 1.", [1, 2, 3, 4], [5], [{ t: `length = ${len.toFixed(3)}`, c: "is-done" }]);
        frames.push({
            stage: stackHTML(sentence("Final row for listing 4"), barsHTML(idf.map((v) => Number((v / len).toFixed(3))), { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-act" }), rowHTML("columns", words)),
            note: "<b>Conclusion.</b> Rare <code>wire</code> ends up heaviest (0.603) and common <code>flat</code> lightest (0.378). The price: word order is gone.",
        });
        return frames;
    },
};

VIZ["ml34-q1-by-hand"] = {
    title: "TF-IDF of listing 9 by hand",
    legend: [["lg-act", "computed now"], ["lg-done", "finished"], ["lg-out", "differs from the library"]],
    options: [{ value: "text", label: "Textbook formula" }, { value: "skl", label: "scikit-learn formula" }, { value: "lib", label: "TfidfVectorizer" }],
    build(opt = "text") {
        const words = ["contract", "deposit", "flat"], df = [4, 6, 8];
        const textbook = opt === "text";
        const idf = df.map((d) => (textbook ? Math.log(12 / (1 + d)) : Math.log(13 / (1 + d)) + 1));
        const len = Math.hypot(...idf);
        const name = textbook ? "ln(12 / (1+df))" : "ln(13 / (1+df)) + 1";
        const head = ["word", "df", "idf", "÷ length"];
        const frames = [];
        const put = (ni, nf, act, note, foot, cls = "is-act") => {
            const rows = words.map((w, i) => [w, String(df[i]), ni > i ? idf[i].toFixed(3) : "", nf > i ? (idf[i] / len).toFixed(3) : ""]);
            const m = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
            act.forEach(([r, c]) => { m[`${r},${c}`] = cls; });
            frames.push({ stage: stackHTML(rowHTML("formula", [opt === "lib" ? "library defaults" : name]), dataGridHTML([head, ...rows], m), rowHTML("status", [foot])), note });
        };
        put(0, 0, [], `Listing 9 holds <code>contract</code>, <code>deposit</code> and <code>flat</code> once each, so <code>tf = 1</code>.`, "n = 12 listings");
        if (opt === "lib") put(0, 0, [[1, 1], [2, 1], [3, 1]], "<code>fit</code> counts <code>df</code> over all 12 training listings for the three fixed columns.", "fit on 12 texts");
        words.forEach((w, i) => put(i + 1, 0, [[i + 1, 2]], `idf of <code>${w}</code> with df = ${df[i]}: <code>${idf[i].toFixed(3)}</code>.`, opt === "lib" ? "stored in idf_" : `idf = ${name}`));
        put(3, 0, [[1, 2], [2, 2], [3, 2]], `The row length is <code>√(sum of squares) = ${len.toFixed(3)}</code>.`, `length = ${len.toFixed(3)}`);
        words.forEach((w, i) => put(3, i + 1, [[i + 1, 3]], `<code>${w}</code>: ${idf[i].toFixed(3)} ÷ ${len.toFixed(3)} = <code>${(idf[i] / len).toFixed(3)}</code>.`, "normalise"));
        const out = idf.map((v) => (v / len).toFixed(3)).join(", ");
        put(3, 3, [[1, 3], [2, 3], [3, 3]], textbook
            ? `<b>Conclusion.</b> <code>${out}</code> is not what scikit-learn prints (0.678, 0.561, 0.474). Check the idf formula before suspecting the library.`
            : opt === "lib"
                ? `<b>Conclusion.</b> <code>transform</code> returns <code>${out}</code>, the same as the hand calculation. Less to get wrong, if you know the defaults.`
                : `<b>Conclusion.</b> <code>${out}</code> matches the library: idf, length, divide.`, textbook ? "no match" : "match", textbook ? "is-cmp" : "is-done");
        return frames;
    },
};

VIZ["ml34-q2-serving"] = {
    title: "What fit_transform does to the columns at serving time",
    legend: [["lg-done", "same meaning as in training"], ["lg-out", "wrong meaning"], ["lg-act", "current step"]],
    options: [{ value: "crash", label: "Refit, any size" }, { value: "silent", label: "Refit, fixed size" }, { value: "pipe", label: "One pipeline" }],
    build(opt = "crash") {
        const trained = ["by", "deposit", "flat", "the", "viewing"];
        const fresh = ["flat", "friday", "garden", "on", "viewing"];
        const nodes = {
            text: { x: 14, y: 50, w: 140, h: 46, label: "new listing" },
            vec: { x: 244, y: 50, w: 150, h: 46, label: "vectoriser" },
            model: { x: 484, y: 50, w: 140, h: 46, label: "model" },
        };
        const edges = [{ a: "text", b: "vec" }, { a: "vec", b: "model" }];
        const frames = [];
        const put = (ns, es, label, items, note, sub = {}) => frames.push({
            stage: stackHTML(scene(640, 130, nodes, edges, { n: ns, e: es, sub }), rowHTML("model expects", opt === "silent" ? trained : ["60 training words"]), rowHTML(label, items)),
            note,
        });
        const c = (list, cls) => list.map((t) => ({ t, c: cls }));
        put({}, {}, "row gets", ["nothing yet"], "Training is finished. The model has one weight for each training column.");
        put({ text: "n-act" }, {}, "row gets", ["raw text"], "A new listing arrives at the web service.");
        if (opt === "pipe") {
            put({ text: "n-done", vec: "n-act" }, { "text>vec": "e-act" }, "vocabulary", c(["frozen at fit"], "is-act"), "The pipeline calls <code>transform</code>, never <code>fit</code>.", { vec: "transform" });
            put({ text: "n-done", vec: "n-done" }, { "text>vec": "e-done" }, "row gets", c(["60 columns"], "is-done"), "The row has the 60 training columns, in the training order.", { vec: "transform" });
            put({ text: "n-done", vec: "n-done", model: "n-act" }, { "text>vec": "e-done", "vec>model": "e-act" }, "row gets", c(["60 columns"], "is-done"), "Each weight meets the word it was learned for.", { vec: "transform" });
            put({ text: "n-done", vec: "n-done", model: "n-done" }, { "text>vec": "e-done", "vec>model": "e-done" }, "answer", c(["scam"], "is-done"), "The wire transfer listing is predicted as <code>1</code> (scam).", { vec: "transform" });
            put({ text: "n-done", vec: "n-done", model: "n-done" }, { "text>vec": "e-done", "vec>model": "e-done" }, "ship", c(["one fitted pipeline"], "is-done"), "<b>Conclusion.</b> Save the vectoriser and model as one object. Unknown words are ignored, so retrain when language drifts.", { vec: "transform" });
            return frames;
        }
        put({ text: "n-done", vec: "n-out" }, { "text>vec": "e-act" }, "vocabulary", c(["learned again"], "is-out"), "The code calls <code>fit_transform</code>. The training vocabulary is thrown away.", { vec: "fit_transform" });
        if (opt === "crash") {
            const nw = ["abroad", "by", "deposit", "owner", "send", "today", "transfer", "wire"];
            put({ text: "n-done", vec: "n-out" }, { "text>vec": "e-act" }, "row gets", c(nw, "is-act"), "The new vocabulary holds only the 8 words of this one text.", { vec: "fit_transform" });
            put({ text: "n-done", vec: "n-out", model: "n-act" }, { "text>vec": "e-done", "vec>model": "e-act" }, "row gets", c(nw, "is-act"), "The model receives 8 columns and expects 60.", { vec: "fit_transform" });
            put({ text: "n-done", vec: "n-out", model: "n-out" }, { "text>vec": "e-done", "vec>model": "e-act" }, "answer", c(["ValueError"], "is-out"), "<code>X has 8 features, but LogisticRegression is expecting 60</code>.", { vec: "fit_transform" });
            put({ text: "n-done", vec: "n-out", model: "n-out" }, { "text>vec": "e-done" }, "answer", c(["request fails"], "is-out"), "<b>Conclusion.</b> Never fit on serving data. A crash is the lucky outcome, because you notice it.", { vec: "fit_transform" });
        } else {
            put({ text: "n-done", vec: "n-out" }, { "text>vec": "e-act" }, "row gets", c(fresh, "is-act"), "With <code>max_features=5</code> a batch of two new listings also gives exactly 5 columns.", { vec: "fit_transform" });
            put({ text: "n-done", vec: "n-out", model: "n-act" }, { "text>vec": "e-done", "vec>model": "e-act" }, "row gets", fresh.map((t, i) => ({ t, c: t === trained[i] ? "is-done" : "is-out" })), "Only the last column keeps its meaning. The count in <code>flat</code> is read as <code>by</code>.", { vec: "fit_transform" });
            put({ text: "n-done", vec: "n-out", model: "n-out" }, { "text>vec": "e-done", "vec>model": "e-done" }, "answer", c(["a confident wrong score"], "is-out"), "The shapes match, so no error is raised.", { vec: "fit_transform" });
            put({ text: "n-done", vec: "n-out", model: "n-out" }, { "text>vec": "e-done" }, "answer", c(["nobody notices"], "is-out"), "<b>Conclusion.</b> A matching shape proves nothing about meaning. Only <code>transform</code> with the fitted vectoriser is safe.", { vec: "fit_transform" });
        }
        return frames;
    },
};

VIZ["ml34-q3-typos"] = {
    title: "Is the disguised word dep0sit still recognised?",
    legend: [["lg-done", "piece seen in training"], ["lg-out", "unknown"], ["lg-act", "current step"]],
    options: [{ value: "word", label: "Word features" }, { value: "char", label: "Character n-grams" }],
    build(opt = "word") {
        const frames = [];
        const top = rowHTML("scam text", ["W1re transf3r, p4y dep0sit t0day"]);
        const put = (mid, note) => frames.push({ stage: stackHTML(top, ...mid), note });
        if (opt === "word") {
            const toks = ["w1re", "transf3r", "p4y", "dep0sit", "t0day"];
            put([rowHTML("tokens", ["not split yet"])], "A disguised scam listing arrives. The model learned from 60 whole words.");
            put([rowHTML("tokens", toks)], "Tokenising works as usual and gives five tokens.");
            toks.forEach((t, k) => put([rowHTML("tokens", toks.map((w, i) => ({ t: w, c: i < k ? "is-out" : i === k ? "is-act" : "" }))), rowHTML("row", ["non-zero cells: 0"])], `Is <code>${t}</code> in the vocabulary? No. It gets no column.`));
            put([rowHTML("row", [{ t: "all 60 cells are 0", c: "is-out" }])], "The row is completely empty.");
            put([rowHTML("row", [{ t: "all 60 cells are 0", c: "is-out" }]), rowHTML("score", [{ t: "0.397 → genuine", c: "is-out" }])], "<b>Conclusion.</b> Only the intercept is left: <code>0.397</code>, so the scam passes. Whole words cannot survive a swapped letter.");
            return frames;
        }
        const grams = [" d", "de", "ep", "p0", "0s", "si", "it", "t ", " de", "dep", "sit", "it "];
        const known = new Set([" d", "de", "ep", "si", "it", "t ", " de", "dep", "sit", "it "]);
        const row = (n, a = -1) => rowHTML("pieces", grams.slice(0, n).map((g, i) => ({ t: g.replace(/ /g, "␣"), c: i === a ? "is-act" : known.has(g) ? "is-done" : "is-out" })));
        put([rowHTML("word", [{ t: "␣dep0sit␣", c: "is-act" }])], "<code>char_wb</code> pads each word with a space on both sides (shown as <code>␣</code>).");
        [2, 3, 5, 7, 8].forEach((n) => put([rowHTML("word", ["␣dep0sit␣"]), row(n, n - 1)], `Cut pieces of length 2 (some shown): <code>${grams[n - 1].replace(/ /g, "␣")}</code> ${known.has(grams[n - 1]) ? "was seen in training" : "never appeared in training"}.`));
        put([rowHTML("word", ["␣dep0sit␣"]), row(10, 9)], "Longer pieces too: <code>dep</code> is shared with <code>deposit</code>.");
        put([rowHTML("word", ["␣dep0sit␣"]), row(12)], "Pieces without the zero still match. Pieces with it, such as <code>p0</code>, are ignored.");
        put([rowHTML("row", [{ t: "39 non-zero cells", c: "is-done" }]), rowHTML("score", [{ t: "0.649 → scam", c: "is-done" }])], "<b>Conclusion.</b> Across the whole text 39 known pieces remain and the score is <code>0.649</code>. The cost: 713 columns instead of 60.");
        return frames;
    },
};

VIZ["ml34-q4-stream"] = {
    title: "Learning from a stream in batches of 4",
    legend: [["lg-act", "batch in memory"], ["lg-done", "learned and thrown away"], ["lg-out", "rejected"]],
    options: [{ value: "nb", label: "Signed hash + NB" }, { value: "sgd", label: "Hash + partial_fit" }, { value: "n", label: "Column count" }],
    build(opt = "nb") {
        const frames = [];
        if (opt === "n") {
            const data = [[16, 44], [64, 19], [256, 6], [1024, 0]];
            const show = (k, note) => frames.push({
                stage: stackHTML(rowHTML("words", ["60 training words"]), dataGridHTML([["n_features", "columns lost to collisions"], ...data.map(([n, c], i) => [String(n), i < k ? String(c) : ""])], { "0,0": "is-head", "0,1": "is-head", ...(k ? { [`${k},1`]: data[k - 1][1] ? "is-act" : "is-done" } : {}) })),
                note,
            });
            show(0, "Hash the 60 known words into <code>n_features</code> columns and count how many columns are lost: words minus columns used.");
            data.forEach(([n, c], i) => show(i + 1, `With <code>n_features=${n}</code> the 60 words use <code>${60 - c}</code> columns, so <code>${c}</code> are lost to collisions.`));
            frames.push({ stage: stackHTML(rowHTML("choose", [{ t: "1024 columns", c: "is-done" }]), rowHTML("model size", ["1,024 weights"])), note: "<b>Conclusion.</b> Here 1,024 columns remove all collisions. With millions of real words use far more: more columns, fewer collisions, a bigger model." });
            return frames;
        }
        const batches = ["listings 1-4", "listings 5-8", "listings 9-12"];
        const nodes = {
            b: { x: 14, y: 40, w: 150, h: 46, label: "batch" },
            h: { x: 244, y: 40, w: 150, h: 46, label: "hasher" },
            m: { x: 484, y: 40, w: 140, h: 46, label: opt === "nb" ? "Naive Bayes" : "SGD model" },
        };
        const edges = [{ a: "b", b: "h" }, { a: "h", b: "m" }];
        const put = (ns, es, label, done, act, note, sub) => frames.push({
            stage: stackHTML(scene(640, 120, nodes, edges, { n: ns, e: es, label: { b: label }, sub }), rowHTML("stream", batches.map((t, i) => ({ t, c: i < done ? "is-done" : i === act ? "is-act" : "" })))),
            note,
        });
        if (opt === "nb") {
            const sub = { h: "signed, 16 columns" };
            put({}, {}, "batch", 0, -1, "Plan: hash each batch and train Naive Bayes on it.", sub);
            put({ b: "n-act" }, {}, "listings 1-4", 0, 0, "The first batch arrives.", sub);
            put({ b: "n-done", h: "n-act" }, { "b>h": "e-act" }, "listings 1-4", 0, 0, "Each word goes to a column. No vocabulary is stored.", sub);
            put({ b: "n-done", h: "n-act" }, { "b>h": "e-done" }, "listings 1-4", 0, 0, "<code>alternate_sign=True</code> gives some cells negative values, such as <code>today</code> = -0.447 in a short text.", sub);
            put({ b: "n-done", h: "n-done", m: "n-act" }, { "b>h": "e-done", "h>m": "e-act" }, "listings 1-4", 0, 0, "Naive Bayes reads the cells as word counts.", sub);
            put({ b: "n-done", h: "n-done", m: "n-out" }, { "b>h": "e-done", "h>m": "e-act" }, "listings 1-4", 0, 0, "<code>ValueError: Negative values in data passed to MultinomialNB</code>.", sub);
            put({ b: "n-ghost", h: "n-ghost", m: "n-out" }, {}, "listings 1-4", 0, 0, "<b>Conclusion.</b> Use <code>alternate_sign=False</code> with Naive Bayes, or a linear model that accepts signed values.", sub);
            return frames;
        }
        const sub = { h: "1024 columns", m: "1024 weights" };
        put({}, {}, "batch", 0, -1, "The hasher and the model have a fixed width before any data arrives.", sub);
        batches.forEach((t, i) => {
            put({ b: "n-act" }, {}, t, i, i, `Load <code>${t}</code> into memory.`, sub);
            put({ b: "n-done", h: "n-act" }, { "b>h": "e-act" }, t, i, i, "Hash its words. Nothing is learned or stored here.", sub);
            put({ b: "n-done", h: "n-done", m: "n-act" }, { "b>h": "e-done", "h>m": "e-act" }, t, i, i, "<code>partial_fit</code> nudges the weights, then the batch is thrown away.", sub);
        });
        put({ m: "n-done" }, {}, "no more data", 3, -1, "<b>Conclusion.</b> Memory stays one batch plus 1,024 weights. You give up word names and idf.", sub);
        return frames;
    },
};
    }

    /* ---- 35. Missing Data & Imputation in Depth */
    {
const AREA = [30, 45, 50, 62, 70, 85, 100, 120];
const ROOMS = [1, 2, 2, 2, 3, 3, 4, 4];
const KM = [2, 5, 1, 6, 3, 8, 4, 10];
const fit = (xs, ys) => {
    const mx = xs.reduce((s, v) => s + v, 0) / xs.length;
    const my = ys.reduce((s, v) => s + v, 0) / ys.length;
    const w = xs.reduce((s, v, i) => s + (v - mx) * (ys[i] - my), 0) / xs.reduce((s, v) => s + (v - mx) ** 2, 0);
    return { w, b: my - w * mx };
};

VIZ["ml35-round-robin"] = {
    title: "IterativeImputer on two columns: area and rooms take turns",
    legend: [["lg-act", "being predicted"], ["lg-cmp", "guess so far"], ["lg-done", "settled"]],
    build() {
        const meanOf = (a) => { const k = a.filter((v) => v !== null); return k.reduce((s, v) => s + v, 0) / k.length; };
        const area = AREA.map((v, i) => (i === 3 ? null : v));
        const rooms = ROOMS.map((v, i) => (i === 6 ? null : v));
        const cur = { a: area.slice(), r: rooms.slice() };
        const show = (v, d) => (v === null ? "" : Number.isInteger(v) ? v : v.toFixed(d));
        const table = (ma, mr) => dataGridHTML(
            [["flat", 1, 2, 3, 4, 5, 6, 7, 8], ["area", ...cur.a.map((v) => show(v, 1))], ["rooms", ...cur.r.map((v) => show(v, 2))]],
            Object.assign({ "0,0": "is-head", "1,0": "is-head", "2,0": "is-head" }, ma ? { "1,4": ma } : {}, mr ? { "2,7": mr } : {}));
        const chart = (target, line) => {
            const toRooms = target === "rooms";
            const pts = cur.a.map((a, i) => {
                const hole = toRooms ? i === 6 : i === 3;
                const x = toRooms ? a : cur.r[i];
                const y = toRooms ? cur.r[i] : a;
                return x === null || y === null ? null : { x, y, s: hole ? "n-act" : "n-cmp", label: "" };
            }).filter(Boolean);
            const lines = line ? [{ x1: toRooms ? 20 : 0.5, y1: line.b + line.w * (toRooms ? 20 : 0.5), x2: toRooms ? 130 : 4.5, y2: line.b + line.w * (toRooms ? 130 : 4.5), s: "e-act" }] : [];
            return chartHTML(toRooms
                ? { w: 440, h: 230, caps: [{ x: 96, y: cur.r[6] + 0.25, text: "flat 7", anchor: "end" }], x: [20, 130], y: [0, 5], xlabel: "area in m2 (input)", ylabel: "rooms (target)", xticks: [30, 60, 90, 120], yticks: [1, 2, 3, 4], points: pts, lines }
                : { w: 440, h: 230, caps: [{ x: cur.r[3] - 0.15, y: cur.a[3] === null ? 70 : cur.a[3] + 8, text: "flat 4", anchor: "end" }], x: [0, 5], y: [20, 130], xlabel: "rooms (input)", ylabel: "area in m2 (target)", xticks: [1, 2, 3, 4], yticks: [30, 60, 90, 120], points: pts, lines });
        };
        const frames = [];
        const add = (stage, note) => frames.push({ stage, note });
        add(stackHTML(table(), rowHTML("round", ["0: two holes"])), "Flat 4 lost its <code>area</code>. Flat 7 lost its <code>rooms</code>.");
        cur.a[3] = meanOf(area);
        cur.r[6] = meanOf(rooms);
        add(stackHTML(table("is-cmp", "is-cmp"), rowHTML("round", ["0: mean fill"])), `The regressor here is plain least squares. Start: each hole gets its column mean, area <code>${cur.a[3].toFixed(2)}</code> and rooms <code>${cur.r[6].toFixed(2)}</code>.`);
        for (let round = 1; round <= 3; round++) {
            const rowsA = [0, 1, 2, 4, 5, 6, 7];
            const fa = fit(rowsA.map((i) => cur.r[i]), rowsA.map((i) => cur.a[i]));
            if (round < 3) add(stackHTML(table("is-act", "is-cmp"), chart("area", fa)), `Round ${round}, target area: fit <code>area = ${fa.b.toFixed(2).replace("-", "−")} + ${fa.w.toFixed(2)} × rooms</code> on the 7 rows with a known area.`);
            cur.a[3] = fa.b + fa.w * cur.r[3];
            add(stackHTML(table("is-act", "is-cmp"), chart("area", fa)), `Round ${round}: flat 4 has 2 rooms, so its area becomes <code>${cur.a[3].toFixed(2)}</code>.`);
            const rowsR = [0, 1, 2, 3, 4, 5, 7];
            const fr = fit(rowsR.map((i) => cur.a[i]), rowsR.map((i) => cur.r[i]));
            cur.r[6] = fr.b + fr.w * cur.a[6];
            add(stackHTML(table("is-cmp", "is-act"), chart("rooms", fr)), `Round ${round}, target rooms: fit on the new areas, then flat 7 (100 m2) gets <code>${cur.r[6].toFixed(2)}</code> rooms.`);
        }
        add(stackHTML(table("is-done", "is-done"), rowHTML("change", [{ t: "round 1: 71.4 → 56.9", c: "is-cmp" }, { t: "round 2: 5 m2", c: "is-cmp" }, { t: "round 3: 0.03 m2", c: "is-done" }])),
            `<b>Conclusion.</b> The guesses settle at <code>${cur.a[3].toFixed(1)}</code> m2 and <code>${cur.r[6].toFixed(2)}</code> rooms. The truth was 62 and 4: settling is not the same as being right.`);
        return frames;
    },
};

VIZ["ml35-q1-knn"] = {
    title: "Filling the area of flat 4 from its neighbours",
    legend: [["lg-act", "flat with the hole"], ["lg-cmp", "donor"], ["lg-done", "chosen neighbour"]],
    options: [{ value: "hand", label: "By hand" }, { value: "lib", label: "Other settings" }],
    build(opt = "hand") {
        const donors = [0, 1, 2, 4, 5, 6, 7];
        const d = (i) => Math.sqrt(1.5 * ((ROOMS[i] - ROOMS[3]) ** 2 + (KM[i] - KM[3]) ** 2));
        const chart = (seen, chosen, now = -1) => chartHTML({
            w: 520, h: 300, x: [0, 5.5], y: [0, 11], xlabel: "rooms", ylabel: "km from the centre", xticks: [1, 2, 3, 4], yticks: [2, 4, 6, 8, 10],
            lines: chosen.concat(now >= 0 ? [now] : []).map((i) => ({ x1: ROOMS[3], y1: KM[3], x2: ROOMS[i], y2: KM[i], s: chosen.includes(i) ? "e-done" : "e-act", dash: true })),
            points: donors.map((i) => ({ x: ROOMS[i], y: KM[i], s: chosen.includes(i) ? "n-done" : i === now ? "n-act" : "n-cmp", label: seen.includes(i) ? `${AREA[i]} m2, d ${d(i).toFixed(2)}` : `flat ${i + 1}` }))
                .concat([{ x: ROOMS[3], y: KM[3], s: "n-act", r: 8, label: "flat 4: ? m2" }]),
        });
        const stage = (seen, chosen, now, chips) => stackHTML(chart(seen, chosen, now), rowHTML("result", chips));
        const frames = [];
        const add = (s, note) => frames.push({ stage: s, note });
        if (opt === "hand") {
            add(stage([], [], -1, ["area unknown"]), "Flat 4 has <code>2</code> rooms, <code>6</code> km, and no area. The other 7 flats can donate.");
            const seen = [];
            [1, 5, 6, 4, 2, 0, 7].forEach((i) => {
                seen.push(i);
                add(stage(seen.slice(), [], i, [`flat ${i + 1}: ${d(i).toFixed(2)}`]), `Flat ${i + 1}: <code>√(3/2 × (${(ROOMS[i] - ROOMS[3]) ** 2} + ${(KM[i] - KM[3]) ** 2})) = ${d(i).toFixed(2)}</code>.`);
            });
            add(stage(seen, [1], -1, [{ t: "45", c: "is-done" }]), "Sort the distances. Nearest: flat 2 at <code>1.22</code>, area <code>45</code>.");
            add(stage(seen, [1, 5], -1, [{ t: "45", c: "is-done" }, { t: "85", c: "is-done" }]), "Second nearest: flat 6 at <code>2.74</code>, area <code>85</code>.");
            add(stage(seen, [1, 5], -1, [{ t: "(45 + 85) / 2 = 65", c: "is-done" }]), "<b>Conclusion.</b> The fill is <code>65</code> m2; the truth was 62. Each hole costs one distance per training row.");
        } else {
            const all = donors.slice();
            add(stage([], [], -1, ["n_neighbors = 2"]), "Same hole, different settings of <code>KNNImputer</code>.");
            add(stage(all, [], -1, ["distances computed"]), "All distances are computed once; the settings only change how donors are used.");
            add(stage(all, [1, 5], -1, [{ t: "uniform: 65.0", c: "is-done" }]), "<code>uniform</code>, 2 neighbours: <code>(45 + 85) / 2 = 65</code>.");
            add(stage(all, [1], -1, [{ t: "weight 1/1.22 = 0.82", c: "is-act" }, { t: "weight 1/2.74 = 0.37", c: "is-cmp" }]), "<code>distance</code> weighting: the closer flat 2 gets more than twice the weight of flat 6.");
            add(stage(all, [1, 5], -1, [{ t: "distance: 57.36", c: "is-done" }]), "The weighted average is pulled towards 45: <code>57.36</code>.");
            add(stage(all, [1, 5, 6], -1, [{ t: "(45 + 85 + 100) / 3 = 76.67", c: "is-act" }]), "3 neighbours, uniform: flat 7 adds 100 m2 and the fill jumps to <code>76.67</code>.");
            add(stage(all, [1, 5], -1, [{ t: "65.0", c: "is-done" }, { t: "57.36", c: "is-cmp" }, { t: "76.67", c: "is-cmp" }, { t: "true 62", c: "is-act" }]), "<b>Conclusion.</b> Settings move the fill a lot on 8 flats. Choose them by the model's cross-validated score, not by one cell.");
        }
        return frames;
    },
};

VIZ["ml35-q3-new-hole"] = {
    title: "A column that never had a hole gets one in production",
    legend: [["lg-act", "current step"], ["lg-done", "visible to the team"], ["lg-out", "hidden or rejected"]],
    options: [{ value: "quiet", label: "add_indicator" }, { value: "guard", label: "Guard" }],
    build(opt = "quiet") {
        const train = (cls) => ({ title: "training table", items: [{ text: "area: no holes", cls }, { text: "age: 19 holes", cls }] });
        const frames = [];
        const add = (panes, note) => frames.push({ stage: panesHTML(panes), note });
        const empty = (title) => ({ title, items: [], empty: "waiting" });
        const row = (cls) => ({ title: "Lena's flat", items: [{ text: "area: missing", cls }, { text: "age: missing", cls }] });
        if (opt === "quiet") {
            add([train("is-act"), empty("learned"), empty("new row"), empty("model input")], "Training: every flat has an area. <code>19</code> ages are unknown.");
            add([train(), { title: "learned", items: [{ text: "median area 84", cls: "is-act" }, { text: "median age 32", cls: "is-act" }] }, empty("new row"), empty("model input")], "<code>fit</code> stores a median per column: <code>84</code> and <code>32</code>.");
            const learned = (flag) => ({ title: "learned", items: ["median area 84", "median age 32", { text: "flag for: age only", cls: flag }] });
            add([train(), learned("is-act"), empty("new row"), empty("model input")], "Only <code>age</code> had holes, so only <code>age</code> gets a flag column.");
            add([train(), learned(), row("is-act"), empty("model input")], "Lena sends a flat with neither value.");
            add([train(), learned(), row(), { title: "model input", items: [{ text: "area 84", cls: "is-out" }] }], "The area becomes <code>84</code>, the training median.");
            add([train(), learned(), row(), { title: "model input", items: [{ text: "area 84", cls: "is-out" }, { text: "age 32", cls: "is-done" }, { text: "age flag 1", cls: "is-done" }] }], "The age becomes <code>32</code> and its flag says <code>1</code>.");
            add([train(), learned("is-out"), row(), { title: "model input", items: [{ text: "84 looks measured", cls: "is-out" }, { text: "age 32", cls: "is-done" }, { text: "age flag 1", cls: "is-done" }] }], "<b>Conclusion.</b> No error and no area flag: the model treats an invented area as real. Monitor hole counts per column.");
        } else {
            const guard = (cls) => ({ title: "MissingIndicator", items: [{ text: "holes expected: age", cls }, { text: "error_on_new = True", cls }] });
            add([train("is-act"), empty("MissingIndicator"), empty("new row"), empty("outcome")], "Fit the guard on the same training table as the model.");
            add([train(), guard("is-act"), empty("new row"), empty("outcome")], "It remembers that only <code>age</code> had holes.");
            add([train(), guard(), row("is-act"), empty("outcome")], "Lena sends a flat with neither value.");
            add([train(), guard("is-act"), row("is-cmp"), empty("outcome")], "The guard compares the holes in the row with those seen at <code>fit</code>.");
            add([train(), guard(), row("is-cmp"), { title: "outcome", items: [{ text: "ValueError: features [0]", cls: "is-out" }] }], "Column <code>0</code> (area) is new, so <code>transform</code> raises.");
            add([train(), guard(), row(), { title: "outcome", items: [{ text: "log and count it", cls: "is-done" }, { text: "ask for the area", cls: "is-done" }] }], "The service catches the error, logs it and asks Lena for the area.");
            add([train(), guard("is-done"), row(), { title: "outcome", items: [{ text: "team knows", cls: "is-done" }, { text: "no silent guess", cls: "is-done" }] }], "<b>Conclusion.</b> A guard makes a new kind of hole loud. The price is a request that needs handling instead of an instant answer.");
        }
        return frames;
    },
};

VIZ["ml35-q4-leak"] = {
    title: "Where the rent sneaks into the area column",
    legend: [["lg-act", "current step"], ["lg-done", "correct"], ["lg-out", "leak"]],
    options: [{ value: "leak", label: "Fill then split" }, { value: "ok", label: "Split then fill" }],
    build(opt = "leak") {
        const frames = [];
        if (opt === "leak") {
            const nodes = {
                t: { x: 10, y: 80, w: 130, h: 46, label: "400 flats", sub: "with rent" },
                i: { x: 180, y: 80, w: 130, h: 46, label: "imputer" },
                s: { x: 350, y: 80, w: 110, h: 46, label: "split" },
                m: { x: 500, y: 80, w: 120, h: 46, label: "model" },
            };
            const edges = [{ a: "t", b: "i" }, { a: "i", b: "s" }, { a: "s", b: "m" }];
            const add = (st, note) => frames.push({ stage: scene(630, 200, nodes, edges, st), note });
            add({ n: { t: "n-act" } }, "About <code>40%</code> of the areas are empty. The table also holds <code>rent_eur</code>.");
            add({ n: { i: "n-act" }, e: { "t>i": "e-act" }, sub: { i: "sees rent" } }, "The imputer treats every column as an input, the rent included.");
            add({ n: { i: "n-out" }, sub: { i: "area from rent" }, caps: [[315, 40, "big rent → big area", "middle"]] }, "A missing area is worked out from the rent: the answer is now inside a feature.");
            add({ n: { i: "n-out", s: "n-act" }, sub: { i: "all 400 rows" }, e: { "i>s": "e-act" } }, "It also learned from the rows that will become the test set.");
            add({ n: { i: "n-out", m: "n-act" }, e: { "s>m": "e-act" }, sub: { m: "reads rent back" } }, "The model only has to undo the imputer: it turns the area back into the rent.");
            add({ n: { i: "n-out", m: "n-out" }, sub: { m: "RMSE 51.0" }, caps: [[315, 40, "noise is 60: too good", "middle"]] }, "Test RMSE <code>51.0</code> EUR, below the noise of <code>60</code>.");
            add({ n: { t: "n-out", i: "n-out", m: "n-out" }, sub: { t: "live: no rent", m: "RMSE 51.0" }, caps: [[315, 40, "a new flat has no rent to fill from", "middle"]] }, "<b>Conclusion.</b> The score came from the target. In production the rent is unknown, so the number cannot be reached.");
        } else {
            const nodes = {
                t: { x: 10, y: 80, w: 130, h: 46, label: "X, no rent", sub: "400 flats" },
                s: { x: 180, y: 80, w: 100, h: 46, label: "split" },
                tr: { x: 340, y: 20, w: 130, h: 46, label: "train 300" },
                te: { x: 340, y: 140, w: 130, h: 46, label: "test 100" },
                m: { x: 510, y: 80, w: 120, h: 46, label: "pipeline" },
            };
            const edges = [{ a: "t", b: "s" }, { a: "s", b: "tr" }, { a: "s", b: "te" }, { a: "tr", b: "m" }, { a: "te", b: "m" }];
            const add = (st, note) => frames.push({ stage: scene(640, 220, nodes, edges, st), note });
            add({ n: { t: "n-act" } }, "Remove <code>rent_eur</code> from the inputs. It is the target.");
            add({ n: { s: "n-act" }, e: { "t>s": "e-act" } }, "Split before anything learns from the data.");
            add({ n: { tr: "n-act", te: "n-cmp" }, e: { "s>tr": "e-act", "s>te": "e-act" } }, "The test flats are set aside and stay untouched.");
            add({ n: { tr: "n-act", m: "n-act", te: "n-cmp" }, e: { "tr>m": "e-act" }, sub: { m: "fit" } }, "The pipeline fits the imputer and then the model on the <code>300</code> training flats only.");
            add({ n: { te: "n-act", m: "n-act" }, e: { "te>m": "e-act" }, sub: { m: "transform" } }, "Test holes are filled by what was learned from training, without any rent.");
            add({ n: { m: "n-done", te: "n-done" }, sub: { m: "RMSE 127.9" } }, "Test RMSE <code>127.9</code> EUR.");
            add({ n: { t: "n-done", s: "n-done", tr: "n-done", te: "n-done", m: "n-done" }, sub: { m: "RMSE 127.9" } }, "<b>Conclusion.</b> <code>127.9</code> is what to expect live if about 40% of requests lack the area. Collecting the area helps more than a cleverer fill.");
        }
        return frames;
    },
};
    }

    /* ---- 36. Feature Selection */
    {
const rows36 = (cols, weights, drop, gone) => dataGridHTML(
    [["column", "weight"], ...cols.map((c, i) => [c, c === drop || !gone.includes(c) ? weights[i] : "removed"])],
    Object.fromEntries([["0,0", "is-head"], ["0,1", "is-head"],
        ...cols.flatMap((c, i) => {
            const cls = c === drop ? "is-act" : gone.includes(c) ? "is-empty" : "is-done";
            return [[`${i + 1},0`, cls], [`${i + 1},1`, cls]];
        })]),
);

VIZ["ml36-rfe-loop"] = {
    title: "RFE on eight scaled columns: fit, drop the weakest, refit",
    legend: [["lg-done", "still in"], ["lg-act", "weakest, leaves now"]],
    build() {
        const cols = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony", "country_code", "listing_id", "photo_count"];
        const fits = [
            { drop: "country_code", w: [322.9, 13.0, -78.5, -30.2, 34.5, 0.0, 6.7, -6.3] },
            { drop: "photo_count", w: [322.9, 13.0, -78.5, -30.2, 34.5, "", 6.7, -6.3] },
            { drop: "listing_id", w: [321.6, 14.3, -78.2, -30.2, 33.6, "", 6.1, ""] },
            { drop: "rooms", w: [322.9, 12.9, -78.3, -29.9, 33.5, "", "", ""] },
            { drop: "age_years", w: [333.4, "", -77.6, -29.0, 33.8, "", "", ""] },
            { drop: "has_balcony", w: [332.8, "", -78.9, "", 33.1, "", "", ""] },
            { drop: "distance_km", w: [330.2, "", -77.1, "", "", "", "", ""] },
        ];
        const rmse = { 8: 77.6, 7: 77.6, 6: 78.2, 5: 77.6, 4: 77.8, 3: 85.5, 2: 86.3, 1: 117.1 };
        const gone = [];
        const frames = [{
            stage: rows36(cols, cols.map(() => "?"), null, []),
            note: "Eight columns, scaled, target <code>rent_eur</code>. RFE fits a linear model and removes the column with the smallest <code>|weight|</code>.",
        }];
        fits.forEach((f) => {
            const left = cols.length - gone.length;
            frames.push({
                stage: stackHTML(rows36(cols, f.w, f.drop, gone), rowHTML("RFECV", [{ t: `${left} columns: RMSE ${rmse[left]}`, c: left === 5 ? "is-done" : "is-cmp" }])),
                note: `Fit with <code>${left}</code> columns. <code>${f.drop}</code> has the smallest weight and leaves. Cross-validated RMSE at this size: <code>${rmse[left]}</code> EUR.`,
            });
            gone.push(f.drop);
        });
        frames.push({
            stage: stackHTML(rows36(cols, [325.7, "", "", "", "", "", "", ""], null, gone), rowHTML("RFECV", [{ t: "1 column: RMSE 117.1", c: "is-out" }])),
            note: "Only <code>area_m2</code> is left (rank 1). The order of removal is the ranking. One column alone gives RMSE <code>117.1</code> EUR.",
        });
        frames.push({
            stage: rowHTML("RFECV keeps", ["area_m2", "rooms", "distance_km", "age_years", "has_balcony"].map((t) => ({ t, c: "is-done" }))),
            note: "<b>Conclusion.</b> RFECV picks the size with the best score: 5 columns, RMSE <code>77.6</code>. The price is many refits, and a removed column never comes back.",
        });
        return frames;
    },
};

VIZ["ml36-q1-f-score"] = {
    title: "Turning a correlation into an F score, eight flats",
    legend: [["lg-act", "current column"], ["lg-done", "kept"], ["lg-out", "dropped"]],
    build() {
        const y = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
        const data = { area_m2: [30, 45, 50, 62, 70, 85, 100, 120], distance_km: [2, 5, 1, 6, 3, 8, 4, 10] };
        const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
        const stats = (x) => {
            const mx = mean(x), my = mean(y);
            let sxy = 0, sxx = 0, syy = 0;
            x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sxx += (v - mx) ** 2; syy += (y[i] - my) ** 2; });
            const r = sxy / Math.sqrt(sxx * syy);
            return { r, r2: r * r, F: (r * r / (1 - r * r)) * (y.length - 2) };
        };
        const dots = (name, s) => {
            const x = data[name], top = name === "area_m2" ? 130 : 11;
            return chartHTML({
                w: 480, h: 240, x: [0, top], y: [500, 1700], xlabel: name, ylabel: "rent in EUR",
                xticks: name === "area_m2" ? [30, 60, 90, 120] : [2, 4, 6, 8, 10], yticks: [700, 1100, 1500],
                points: x.map((v, i) => ({ x: v, y: y[i], s })),
            });
        };
        const frames = [{ stage: dots("area_m2", "n-cmp"), note: "Question: which column alone explains more of the rent? Score each with <code>F = r² / (1 − r²) × 6</code>." }];
        Object.keys(data).forEach((name) => {
            const t = stats(data[name]);
            const row = (items) => stackHTML(dots(name, "n-act"), rowHTML(name, items));
            frames.push({ stage: row([{ t: `r = ${t.r.toFixed(3)}`, c: "is-act" }]), note: `Correlation of <code>${name}</code> with rent: <code>${t.r.toFixed(3)}</code>.` });
            frames.push({ stage: row([`r = ${t.r.toFixed(3)}`, { t: `r² = ${t.r2.toFixed(3)}`, c: "is-act" }]), note: `Square it: <code>${t.r2.toFixed(3)}</code> is the share of the spread a straight line explains.` });
            frames.push({ stage: row([`r² = ${t.r2.toFixed(3)}`, { t: `F = ${t.F.toFixed(2)}`, c: "is-act" }]), note: `<code>${t.r2.toFixed(3)} / ${(1 - t.r2).toFixed(3)} × 6 = ${t.F.toFixed(2)}</code>.` });
        });
        frames.push({
            stage: rowHTML("k = 1", [{ t: "area_m2: F 49.56", c: "is-done" }, { t: "distance_km: F 1.53", c: "is-out" }]),
            note: "<b>Conclusion.</b> <code>SelectKBest(k=1)</code> keeps area. A filter is fast, but it scores distance without knowing the area, and distance matters once area is known.",
        });
        return frames;
    },
};

VIZ["ml36-q2-leak"] = {
    title: "Where the test fold leaks in, 200 flats and 5000 noise columns",
    legend: [["lg-act", "rows the selector reads"], ["lg-cmp", "test fold"], ["lg-out", "leak"], ["lg-done", "honest"]],
    options: [{ value: "bad", label: "Select first" }, { value: "good", label: "Inside the pipeline" }],
    build(opt = "bad") {
        const bad = opt === "bad";
        const folds = (marks) => cellsHTML(["40", "40", "40", "40", "40"], marks);
        const all = { 0: "is-active", 1: "is-active", 2: "is-active", 3: "is-active", 4: "is-active" };
        const frames = [{ stage: stackHTML(folds({}), rowHTML("columns", ["5000 noise columns"])), note: "200 flats in 5 folds of 40. The columns are random, so the true AUC is <code>0.5</code>." }];
        if (bad) {
            frames.push({ stage: stackHTML(folds(all), rowHTML("selector", [{ t: "reads all 200 labels", c: "is-act" }])), note: "<code>SelectKBest</code> runs before the folds exist. It reads the labels of all 200 flats." });
            frames.push({ stage: stackHTML(folds(all), rowHTML("kept", [{ t: "20 lucky noise columns", c: "is-out" }])), note: "Among 5000 columns, some match the labels by luck. It keeps the best <code>20</code>." });
        }
        for (let k = 0; k < 5; k++) {
            const marks = Object.fromEntries([0, 1, 2, 3, 4].map((i) => [i, i === k ? (bad ? "is-out" : "is-cmp") : "is-active"]));
            frames.push({
                stage: stackHTML(folds(marks), rowHTML("columns", [bad
                    ? { t: "same 20, chosen with this test fold", c: "is-out" }
                    : { t: `new 20 from the other 160 rows`, c: "is-done" }])),
                note: bad
                    ? `Fold ${k + 1}: the model trains on 160 rows and is tested on 40. Those 40 already helped to choose the columns.`
                    : `Fold ${k + 1}: the selector sees 160 rows only. The 40 test rows had no say, so lucky matches do not carry over.`,
            });
        }
        frames.push({
            stage: rowHTML("mean AUC", [bad ? { t: "0.87 (leaked)", c: "is-out" } : { t: "0.49 (guessing)", c: "is-done" }]),
            note: bad
                ? "<b>Conclusion.</b> <code>0.87</code> from pure noise. Choosing columns outside the folds makes the score worthless."
                : "<b>Conclusion.</b> <code>0.49</code> is the truth. The selector runs once per fold, a small price for an honest number.",
        });
        return frames;
    },
};

VIZ["ml36-q3-units"] = {
    title: "Which column does RFE remove?",
    legend: [["lg-done", "still in"], ["lg-act", "weakest, leaves now"]],
    options: [{ value: "raw", label: "Raw columns" }, { value: "scaled", label: "Scaled first" }],
    build(opt = "raw") {
        const cols = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony", "country_code", "listing_id", "photo_count"];
        const raw = [
            ["country_code", [9.51, 8.81, -24.45, -1.72, 69.06, 0, 0.12, -0.98]],
            ["listing_id", [9.51, 8.81, -24.45, -1.72, 69.06, "", 0.12, -0.98]],
            ["photo_count", [9.54, 7.86, -24.47, -1.7, 68.68, "", "", -0.88]],
            ["age_years", [9.51, 8.7, -24.38, -1.7, 67.2, "", "", ""]],
            ["rooms", [9.66, 4.07, -24.68, "", 66.01, "", "", ""]],
            ["area_m2", [9.8, "", -24.57, "", 66.26, "", "", ""]],
            ["has_balcony", ["", "", -18.12, "", 14.37, "", "", ""]],
        ];
        const scaled = [
            ["country_code", [322.9, 13.0, -78.5, -30.2, 34.5, 0, 6.7, -6.3]],
            ["photo_count", [322.9, 13.0, -78.5, -30.2, 34.5, "", 6.7, -6.3]],
            ["listing_id", [321.6, 14.3, -78.2, -30.2, 33.6, "", 6.1, ""]],
            ["rooms", [322.9, 12.9, -78.3, -29.9, 33.5, "", "", ""]],
            ["age_years", [333.4, "", -77.6, -29.0, 33.8, "", "", ""]],
            ["has_balcony", [332.8, "", -78.9, "", 33.1, "", "", ""]],
            ["distance_km", [330.2, "", -77.1, "", "", "", "", ""]],
        ];
        const isRaw = opt === "raw";
        const gone = [];
        const frames = [{
            stage: rows36(cols, cols.map(() => "?"), null, []),
            note: isRaw
                ? "Weights in raw units: EUR per m², per km, per year. RFE compares them as plain numbers."
                : "Every column is scaled first, so each weight is EUR per typical step of that column.",
        }];
        (isRaw ? raw : scaled).forEach(([drop, w]) => {
            const size = w[cols.indexOf(drop)];
            frames.push({
                stage: rows36(cols, w, drop, gone),
                note: drop === "area_m2"
                    ? `<b>Area leaves</b> with <code>${size}</code> EUR per m², smaller than <code>24.57</code> per km. Over 100 m² that is far more money, but RFE only sees the number.`
                    : `<code>${drop}</code> has the smallest absolute weight, <code>${size}</code>, and leaves.`,
            });
            gone.push(drop);
        });
        frames.push({
            stage: rowHTML("kept", [isRaw ? { t: "distance_km: RMSE 354.2", c: "is-out" } : { t: "area_m2: RMSE 117.1", c: "is-done" }]),
            note: isRaw
                ? "<b>Conclusion.</b> Raw weights made RFE keep distance, RMSE <code>354.2</code> EUR. Scale before any selection that reads <code>coef_</code>."
                : "<b>Conclusion.</b> Scaled weights keep area, RMSE <code>117.1</code> EUR. Still far from <code>77.6</code> with five columns: one column is too few.",
        });
        return frames;
    },
};
    }

    /* ---- 37. Pipelines in Depth: Custom Transformers, Target Transforms & Metadata Routing */
    {
const n2 = (v) => v.toFixed(2);

VIZ["ml37-flow"] = {
    title: "A custom step inside a pipeline: fit on 150 flats, then predict one",
    legend: [["lg-act", "working now"], ["lg-done", "learned and stored"], ["lg-cmp", "data moving"]],
    build() {
        const nodes = {
            data: { x: 10, y: 92, w: 150, h: 46, label: "150 flats" },
            size: { x: 230, y: 22, w: 160, h: 46, label: "DistrictSize" },
            pass: { x: 230, y: 162, w: 160, h: 46, label: "passthrough" },
            ridge: { x: 470, y: 92, w: 150, h: 46, label: "Ridge" },
            out: { x: 470, y: 200, w: 150, h: 42, label: "rent ?" },
        };
        const edges = [{ a: "data", b: "size" }, { a: "data", b: "pass" }, { a: "size", b: "ridge" }, { a: "pass", b: "ridge" }, { a: "ridge", b: "out" }];
        const sub = {};
        const label = {};
        const frames = [];
        const push = (n, e, note) => frames.push({ stage: scene(640, 262, nodes, edges, { n: { ...n }, e: { ...e }, sub: { ...sub }, label: { ...label } }), note });
        const w = [98.96083264, 8.44314271, -24.07194363];
        const b = 455.3634289;
        const ratio = 111 / 74;
        const pred = b + w[0] * ratio + w[1] * 111 + w[2] * 7.7;
        push({}, {}, "The pipeline: <code>DistrictSize</code> makes a new column, two columns pass through, <code>Ridge</code> predicts. Nothing is learned yet.");
        sub.data = "settings only, copied";
        push({ size: "n-cmp", ridge: "n-cmp" }, {}, "A search or cross-validation first calls <code>clone</code>. It copies settings such as <code>alpha=1.0</code>, never learned values.");
        sub.data = "district, area, km";
        push({ data: "n-cmp" }, { "data>size": "e-act", "data>pass": "e-act" }, "<code>fit</code> starts. The 150 training flats enter. Both branches receive their columns.");
        sub.size = "North median 74";
        push({ size: "n-act" }, { "data>size": "e-act" }, "<code>DistrictSize.fit</code> stores <code>medians_</code>: Centre 79, North 74, East 71, South 84, West 86.");
        push({ size: "n-done", pass: "n-act" }, { "size>ridge": "e-act", "pass>ridge": "e-act" }, "The step transforms the training flats. The other branch passes <code>area_m2</code> and <code>distance_km</code> unchanged.");
        label.ridge = "Ridge fitted";
        push({ size: "n-done", ridge: "n-act" }, { "size>ridge": "e-done", "pass>ridge": "e-done" }, `<code>Ridge.fit</code> learns: intercept <code>${n2(b)}</code>, weights <code>${n2(w[0])}</code>, <code>${n2(w[1])}</code>, <code>${n2(w[2])}</code>.`);
        label.data = "1 new flat";
        sub.data = "North, 111, 7.7 km";
        push({ data: "n-cmp", size: "n-done", ridge: "n-done" }, {}, "<code>predict</code>: a new flat arrives: North, 111 m2, 7.7 km from the centre.");
        sub.size = "111 / 74 = 1.50";
        push({ size: "n-act", ridge: "n-done" }, { "data>size": "e-act" }, "<code>transform</code> looks up the stored North median. It learns nothing from this flat.");
        sub.pass = "111 and 7.7";
        push({ size: "n-done", pass: "n-act", ridge: "n-done" }, { "data>pass": "e-act" }, "The passthrough branch hands over <code>111</code> and <code>7.7</code>.");
        label.out = `rent ${Math.round(pred)}`;
        push({ size: "n-done", pass: "n-done", ridge: "n-act", out: "n-act" }, { "size>ridge": "e-act", "pass>ridge": "e-act", "ridge>out": "e-act" }, `<code>${n2(b)} + ${n2(w[0])}×${n2(ratio)} + ${n2(w[1])}×111 − ${n2(-w[2])}×7.7</code> = <code>${Math.round(pred)}</code> EUR.`);
        push({ size: "n-done", pass: "n-done", ridge: "n-done", out: "n-done" }, { "ridge>out": "e-done" }, "<b>Conclusion.</b> <code>fit</code> stores, <code>transform</code> applies. The real rent was 1270 EUR; the saved pipeline carries every stored number with it.");
        return frames;
    },
};

VIZ["ml37-q2-frozen-setting"] = {
    title: "Three candidates for q, and what fit really reads",
    legend: [["lg-act", "current step"], ["lg-done", "correct"], ["lg-out", "ignored / wrong"]],
    options: [{ value: "bad", label: "Copied in __init__" }, { value: "good", label: "Read in fit" }],
    build(opt = "bad") {
        const bad = opt === "bad";
        const code = bad
            ? ["def __init__(self, q=0.95):", "    self.q = q", "    self.level = q", "def fit(self, X, y=None):", "    quantile(X, self.level)"]
            : ["def __init__(self, q=0.95):", "    self.q = q", "", "def fit(self, X, y=None):", "    quantile(X, self.q)"];
        const scores = bad ? ["93.05", "93.05", "93.05"] : ["150.13", "93.63", "92.34"];
        const qs = [0.5, 0.9, 1.0];
        const frames = [];
        const done = ["?", "?", "?"];
        const stage = (marks, q, used, sm = {}) => stackHTML(
            codeHTML(code, marks),
            rowHTML("object", [{ t: `self.q = ${q}`, c: "is-cmp" }, bad ? { t: "self.level = 0.95", c: "is-out" } : { t: "no other copy", c: "is-done" }]),
            rowHTML("fit uses", [{ t: used, c: used === "not yet" ? "is-dim" : bad ? "is-out" : "is-done" }]),
            rowHTML("MAE for q = 0.5, 0.9, 1.0", done.map((t, i) => ({ t, c: sm[i] || "" }))),
        );
        frames.push({ stage: stage({ 0: "is-act" }, "0.95", "not yet"), note: "The step is created with the default <code>q=0.95</code>. The search will try three values." });
        frames.push({ stage: stage({ 1: "is-act", 2: bad ? "is-act" : "" }, "0.95", "not yet"), note: bad ? "<code>__init__</code> runs once and copies <code>q</code> into a second attribute, <code>level</code>." : "<code>__init__</code> only stores the argument under its own name." });
        qs.forEach((q, i) => {
            const shown = q.toFixed(1);
            frames.push({ stage: stage({ 1: "is-cmp" }, shown, "not yet", { [i]: "is-active" }), note: `The search clones the step and calls <code>set_params(q=${shown})</code>. Only <code>self.q</code> changes.` });
            done[i] = scores[i];
            frames.push({ stage: stage({ 4: bad ? "is-out" : "is-done" }, shown, bad ? "level 0.95" : `q ${shown}`, { [i]: bad ? "is-out" : "is-done" }), note: bad ? `<code>fit</code> reads <code>level</code>, still 0.95. The score is <code>${scores[i]}</code> EUR.` : `<code>fit</code> reads <code>q=${shown}</code>. The score is <code>${scores[i]}</code> EUR.` });
        });
        frames.push({
            stage: stage({}, "1.0", bad ? "level 0.95" : "q 1.0", bad ? { 0: "is-out", 1: "is-out", 2: "is-out" } : { 0: "is-cmp", 1: "is-cmp", 2: "is-done" }),
            note: bad ? "<b>Conclusion.</b> Three identical scores and no error: the parameter was never used. Store in <code>__init__</code>, compute in <code>fit</code>." : "<b>Conclusion.</b> Three different scores. <code>q=1.0</code> (no clipping) wins here, at <code>92.34</code> EUR.",
        });
        return frames;
    },
};

VIZ["ml37-q4-weights"] = {
    title: "Which step receives the weights 3, 1, 1, 1?",
    legend: [["lg-act", "receiving now"], ["lg-done", "got the weights"], ["lg-out", "did not get them"]],
    options: [{ value: "step", label: "ridge__sample_weight" }, { value: "route", label: "Routing on" }],
    build(opt = "step") {
        const routed = opt === "route";
        const areas = [30, 50, 70, 90];
        const wts = [3, 1, 1, 1];
        const used = routed ? wts : [1, 1, 1, 1];
        const total = used.reduce((s, v) => s + v, 0);
        const mean = areas.reduce((s, a, i) => s + used[i] * a, 0) / total;
        const sd = Math.sqrt(areas.reduce((s, a, i) => s + used[i] * (a - mean) ** 2, 0) / total);
        const z = areas.map((a) => ((a - mean) / sd).toFixed(3));
        const nodes = {
            call: { x: 10, y: 20, w: 180, h: 46, label: "pipe.fit(...)" },
            scale: { x: 250, y: 20, w: 160, h: 46, label: "StandardScaler" },
            ridge: { x: 470, y: 20, w: 150, h: 46, label: "Ridge" },
        };
        const edges = [{ a: "call", b: "scale" }, { a: "scale", b: "ridge" }];
        const frames = [];
        const push = (n, e, sub, k, note) => {
            const rows = [rowHTML("area", areas.map(String)), rowHTML("weight", wts.map((w) => ({ t: String(w), c: w === 3 ? "is-cmp" : "" })))];
            rows.push(rowHTML("scaled", z.map((v, i) => (i < k ? { t: v, c: "is-done" } : { t: "?", c: "is-dim" }))));
            frames.push({ stage: stackHTML(scene(640, 96, nodes, edges, { n, e, sub }), ...rows), note });
        };
        const s = {};
        push({}, {}, s, 0, "Four flats. The 30 m2 flat is in the Centre and should count three times.");
        push({ call: "n-act" }, {}, s, 0, routed ? "Routing is on. The call is <code>fit(X, y, sample_weight=w)</code>." : "Routing is off. The call is <code>fit(X, y, ridge__sample_weight=w)</code>.");
        s.scale = routed ? "asks: yes" : "not addressed";
        push({ scale: routed ? "n-act" : "n-out" }, { "call>scale": routed ? "e-act" : "e-idle" }, s, 0, routed ? "The pipeline asks each step. <code>StandardScaler</code> requests <code>sample_weight</code> by itself." : "The prefix names one step only. The scaler gets no weights.");
        s.scale = `mean ${mean.toFixed(0)}`;
        push({ scale: routed ? "n-done" : "n-out" }, {}, s, 0, `The scaler learns the mean: <code>${mean.toFixed(0)}</code> m2 ${routed ? "(weighted: 30 counts three times)." : "(every flat counts once)."}`);
        s.scale = `mean ${mean.toFixed(0)}, sd ${sd.toFixed(2)}`;
        push({ scale: routed ? "n-done" : "n-out" }, {}, s, 0, `And the spread: <code>${sd.toFixed(2)}</code>.`);
        push({ scale: routed ? "n-done" : "n-out" }, { "scale>ridge": "e-act" }, s, 2, `Scaled values: <code>${z[0]}</code> and <code>${z[1]}</code> for the first two flats.`);
        push({ scale: routed ? "n-done" : "n-out" }, { "scale>ridge": "e-act" }, s, 4, `The 70 m2 flat becomes <code>${z[2]}</code>.`);
        s.ridge = "weights 3,1,1,1";
        push({ scale: routed ? "n-done" : "n-out", ridge: "n-act" }, { "scale>ridge": "e-done" }, s, 4, "<code>Ridge</code> receives the weights in both ways of calling.");
        push({ scale: routed ? "n-done" : "n-out", ridge: "n-done" }, {}, s, 4, routed
            ? "<b>Conclusion.</b> Routing gives the weights to every object that asks, scorers too: the 70 m2 flat scales to <code>0.866</code>."
            : "<b>Conclusion.</b> Only the model was weighted. The scaler still centres on 60, so the 70 m2 flat scales to <code>0.447</code>.");
        return frames;
    },
};
    }

    /* ---- 38. Imbalanced Data */
    {
const flags38 = [
    { t: 0.5, tp: 7, fp: 0 }, { t: 0.3, tp: 12, fp: 1 }, { t: 0.2, tp: 13, fp: 5 }, { t: 0.136, tp: 13, fp: 19 },
    { t: 0.1, tp: 15, fp: 29 }, { t: 0.05, tp: 16, fp: 70 }, { t: 0.02, tp: 18, fp: 174 },
];
const pts38 = flags38.map((f) => ({ x: f.tp / 19, y: f.tp / (f.tp + f.fp), ...f }));
const matrix38 = (tp, fp) => dataGridHTML(
    [["1000 listings", "flag: no", "flag: yes"], ["genuine 981", String(981 - fp), String(fp)], ["scam 19", String(19 - tp), String(tp)]],
    { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,0": "is-head", "2,0": "is-head", "2,2": "is-done", "2,1": "is-cmp", "1,2": "is-act" },
);
const curve38 = (upto) => chartHTML({
    w: 520, h: 270, x: [0, 1], y: [0, 1.1], xlabel: "recall", ylabel: "precision",
    xticks: [0, 0.25, 0.5, 0.75, 1], yticks: [0, 0.5, 1],
    hlines: [{ y: 0.019, s: "e-idle" }],
    caps: [{ x: 0.03, y: 0.08, text: "random: 0.019" }, { x: pts38[upto].x + (upto === 6 ? 0 : 0.025), y: pts38[upto].y + (upto === 6 ? 0.08 : -0.01), text: `t = ${pts38[upto].t}`, anchor: upto === 6 ? "middle" : "start" }],
    curves: upto > 0 ? [{ pts: pts38.slice(0, upto + 1).map((p) => [p.x, p.y]), s: "e-act" }] : [],
    points: pts38.slice(0, upto + 1).map((p, i) => ({ x: p.x, y: p.y, s: i === upto ? "n-act" : "n-done" })),
});

VIZ["ml38-threshold-slide"] = {
    title: "Lowering the threshold on 1000 test listings with 19 scams",
    legend: [["lg-act", "current point, false alarms"], ["lg-done", "scams caught"], ["lg-cmp", "scams missed"]],
    build() {
        const frames = [{
            stage: stackHTML(chipsHTML(["981 genuine", "19 scams"], { 1: "is-act" }), matrix38(0, 0)),
            note: "Flag nothing: <code>981</code> right answers out of 1000, so accuracy is <code>0.981</code>. All 19 scams get through.",
        }];
        pts38.forEach((p, i) => frames.push({
            stage: stackHTML(curve38(i), matrix38(p.tp, p.fp)),
            note: `Threshold <code>${p.t}</code>: ${p.tp} scams caught, ${p.fp} false alarms. Precision <code>${p.y.toFixed(2)}</code>, recall <code>${p.x.toFixed(2)}</code>.`,
        }));
        frames.push({
            stage: stackHTML(curve38(6), rowHTML("pick by goal", [{ t: "0.5: no false alarms", c: "is-cmp" }, { t: "0.2: a balance", c: "is-done" }, { t: "0.02: miss 1 scam", c: "is-cmp" }])),
            note: "<b>Conclusion.</b> One model, many products. The threshold trades missed scams for false alarms, and no retraining is needed. Choose it on training folds, not on this test set.",
        });
        return frames;
    },
};

VIZ["ml38-q1-accuracy"] = {
    title: "Three models, one test set: what accuracy hides",
    legend: [["lg-act", "false alarms"], ["lg-done", "caught"], ["lg-cmp", "missed"]],
    options: [{ value: "acc", label: "Accuracy only" }, { value: "pr", label: "Precision and recall" }],
    build(opt = "acc") {
        const models = [["flag nothing", 0, 0], ["plain", 7, 0], ["balanced", 17, 128]];
        const frames = [{ stage: stackHTML(chipsHTML(["981 genuine", "19 scams"], { 1: "is-act" }), matrix38(0, 0)), note: "The test set: <code>981</code> genuine listings and <code>19</code> scams." }];
        const rows = [];
        models.forEach(([name, tp, fp]) => {
            const acc = ((tp + 981 - fp) / 1000).toFixed(3);
            const table = () => dataGridHTML([["model", ...(opt === "acc" ? ["accuracy"] : ["precision", "recall"])], ...rows], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" });
            frames.push({ stage: stackHTML(chipHTML(name, "is-active"), matrix38(tp, fp)), note: `<b>${name}</b>: caught ${tp}, missed ${19 - tp}, false alarms ${fp}.` });
            rows.push(opt === "acc" ? [name, acc] : [name, tp + fp ? (tp / (tp + fp)).toFixed(3) : "no flags", (tp / 19).toFixed(3)]);
            frames.push({
                stage: stackHTML(table(), matrix38(tp, fp)),
                note: opt === "acc" ? `Accuracy = (${tp} + ${981 - fp}) / 1000 = <code>${acc}</code>.` : `Recall = ${tp} / 19 = <code>${(tp / 19).toFixed(3)}</code>` + (tp + fp ? `, precision = ${tp} / ${tp + fp} = <code>${(tp / (tp + fp)).toFixed(3)}</code>.` : ". Nothing was flagged, so there is no precision."),
            });
        });
        frames.push({
            stage: dataGridHTML([["model", ...(opt === "acc" ? ["accuracy"] : ["precision", "recall"])], ...rows],
                opt === "acc" ? { "0,0": "is-head", "0,1": "is-head", "2,1": "is-act" } : { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "2,1": "is-done", "3,2": "is-done" }),
            note: opt === "acc"
                ? "<b>Conclusion.</b> Accuracy ranks the balanced model last, although it stops 17 of 19 scams. It mostly counts genuine listings."
                : "<b>Conclusion.</b> Now the choice is visible: recall <code>0.895</code> costs precision <code>0.117</code>. The business decides which error hurts more.",
        });
        return frames;
    },
};

VIZ["ml38-q3-leak"] = {
    title: "Where the copies of one scam end up",
    legend: [["lg-act", "current step"], ["lg-done", "honest"], ["lg-out", "leak"]],
    options: [{ value: "bad", label: "Copy, then split" }, { value: "good", label: "Split, then copy" }],
    build(opt = "bad") {
        const bad = opt === "bad";
        const s = (t, c) => ({ text: t, cls: c });
        const view = (all, train, test) => stackHTML(rowHTML("rows", all), panesHTML([{ title: "training folds", items: train, empty: "empty" }, { title: "validation fold", items: test, empty: "empty" }]));
        const start = ["G1", "G2", "G3", "G4", { t: "S1", c: "is-act" }, "S2"];
        const frames = [{ stage: view(start, [], []), note: "A tiny set: four genuine listings <code>G1</code> to <code>G4</code> and two scams <code>S1</code>, <code>S2</code>." }];
        if (bad) {
            const copied = ["G1", "G2", "G3", "G4", { t: "S1", c: "is-act" }, "S2", { t: "S1 copy", c: "is-act" }, "S2 copy"];
            frames.push({ stage: view(copied, [], []), note: "Oversampling runs first. Each scam now has a twin: 4 genuine and 4 scam rows." });
            frames.push({ stage: view(copied, ["G1", "G2", "G3"], []), note: "The split comes afterwards. It does not know which rows are twins." });
            frames.push({ stage: view(copied, ["G1", "G2", "G3", s("S1", "is-act"), "S2", "S2 copy"], []), note: "The original <code>S1</code> goes into the training folds." });
            frames.push({ stage: view(copied, ["G1", "G2", "G3", s("S1", "is-out"), "S2", "S2 copy"], ["G4", s("S1 copy", "is-out")]), note: "Its twin goes into the validation fold. The answer is already in the training data." });
            frames.push({ stage: view(copied, ["G1", "G2", "G3", s("S1", "is-out"), "S2", "S2 copy"], ["G4", s("S1 copy: flagged", "is-out")]), note: "The forest remembers <code>S1</code> and flags its twin. That looks like skill." });
            frames.push({ stage: rowHTML("average precision", [{ t: "validation 1.000", c: "is-out" }, { t: "test 0.335", c: "is-cmp" }]), note: "<b>Conclusion.</b> On Nestly, validation says <code>1.000</code> and real listings give <code>0.335</code>. Copies crossed the split." });
        } else {
            frames.push({ stage: view(start, ["G1", "G2", "G3"], []), note: "The split runs first, on the untouched rows." });
            frames.push({ stage: view(start, ["G1", "G2", "G3", "S2"], [s("G4", "is-cmp"), s("S1", "is-cmp")]), note: "<code>S1</code> goes into the validation fold, and only there." });
            frames.push({ stage: view(start, ["G1", "G2", "G3", "S2", s("S2 copy", "is-done"), s("S2 copy", "is-done")], ["G4", "S1"]), note: "Now the sampler runs, on the training folds only: <code>S2</code> is copied until the classes match." });
            frames.push({ stage: view(start, ["G1", "G2", "G3", "S2", "S2 copy", "S2 copy"], [s("G4", "is-done"), s("S1: new to the model", "is-done")]), note: "The validation fold keeps its real mix, and <code>S1</code> is a scam the model has never seen." });
            frames.push({ stage: rowHTML("average precision", [{ t: "validation 0.283", c: "is-done" }, { t: "test 0.335", c: "is-done" }]), note: "<b>Conclusion.</b> Validation <code>0.283</code> and test <code>0.335</code> agree. A lower score, but one you can trust." });
        }
        return frames;
    },
};
    }

    /* ---- 39. Data Leakage & Common Pitfalls */
    {
VIZ["ml39-audit"] = {
    title: "A leakage audit of Mia's \"rented in 7 days\" model",
    legend: [["lg-act", "being checked"], ["lg-done", "safe"], ["lg-out", "leak"]],
    build() {
        const checks = ["columns", "preparation", "rows", "time", "choices"];
        const bar = (act, state = {}) => rowHTML("audit", checks.map((c, i) => ({ t: c, c: i === act ? "is-act" : state[c] || "is-ghost" })));
        const panes = (ok, banned, waiting) => panesHTML([
            { title: "Still to ask", items: waiting.map((t, i) => ({ text: t, cls: i === 0 ? "is-act" : "" })), empty: "none" },
            { title: "Known at publish time", items: ok.map((t) => ({ text: t, cls: "is-done" })) },
            { title: "Written later", items: banned.map((t) => ({ text: t, cls: "is-out" })) },
        ]);
        const frames = [];
        const push = (body, act, state, note) => frames.push({ stage: stackHTML(bar(act, state), body), note });
        const cols = ["area_m2", "distance_km", "rent_eur", "contract_messages"];
        push(panes([], [], cols), -1, {}, "Moment of prediction: the advert goes online. Five checks, starting with the columns. The forest scores <code>0.96</code>.");
        push(panes(["area_m2"], [], cols.slice(1)), 0, {}, "<code>area_m2</code> is typed into the advert, so it exists at publish time. Keep it.");
        push(panes(["area_m2", "distance_km"], [], cols.slice(2)), 0, {}, "<code>distance_km</code> follows from the address. It also exists at publish time.");
        push(panes(["area_m2", "distance_km", "rent_eur"], [], cols.slice(3)), 0, {}, "<code>rent_eur</code> is safe only as the value at publish time. A rent lowered later would leak.");
        push(panes(["area_m2", "distance_km", "rent_eur"], ["contract_messages"], []), 0, {}, "<code>contract_messages</code> grows after a tenant is found. Banned: accuracy goes back from <code>0.96</code> to <code>0.76</code>.");
        const s1 = { columns: "is-out" };
        push(codeHTML(["scaler.fit(all_flats)        # sees test rows", "pipe.fit(X_train, y_train)   # training rows only"], { 0: "is-out", 1: "is-done" }), 1, s1, "Preparation: every step that learns a number is fitted inside the pipeline, on training rows only.");
        const s2 = { ...s1, preparation: "is-done" };
        push(panesHTML([
            { title: "Train", items: [{ text: "flat 12, advert a", cls: "is-out" }, { text: "flat 40, advert a" }] },
            { title: "Test", items: [{ text: "flat 12, advert b", cls: "is-out" }, { text: "flat 77, advert a" }] },
        ]), 2, s2, "Rows: flat 12 sits on both sides. Split by flat number, so that all its adverts travel together.");
        const s3 = { ...s2, rows: "is-done" };
        push(cellsHTML(["Jan", "Feb", "Mar", "Apr", "May", "Jun"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-cmp", 5: "is-cmp" }, { 0: "train", 4: "test" }), 3, s3, "Time: if the model will price future adverts, train on earlier months and test on later ones.");
        const s4 = { ...s3, time: "is-done" };
        push(barsHTML([69, 74, 66], { 1: "is-out", 0: "is-done", 2: "is-aux" }), 4, s4, "Choices: of 100 seeds the best shows <code>74</code>% on the test set, the average <code>69</code>%, and on new flats that seed gets <code>66</code>%.");
        const s5 = { ...s4, choices: "is-done" };
        push(panes(["area_m2", "distance_km", "rent_eur"], ["contract_messages"], []), -1, s5, "<b>Conclusion.</b> Audit columns, preparation, rows, time and choices. The honest score is lower, and it is the only one you can promise.");
        return frames;
    },
};

VIZ["ml39-q1-column"] = {
    title: "Finding the column that knows the answer",
    legend: [["lg-act", "current step"], ["lg-done", "correct"], ["lg-out", "wrong"]],
    options: [{ value: "trust", label: "Trust the score" }, { value: "audit", label: "Score each column alone" }],
    build(opt = "trust") {
        const frames = [];
        if (opt === "trust") {
            const scores = (items) => rowHTML("accuracy", items);
            const table = (msg, marks = {}) => dataGridHTML([["advert", "rented", "contract_messages"], ["1", "yes", msg[0]], ["2", "no", msg[1]], ["3", "no", msg[2]], ["4", "yes", msg[3]]], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", ...marks });
            const col = (cls) => ({ "1,2": cls, "2,2": cls, "3,2": cls, "4,2": cls });
            const old = ["5", "0", "1", "3"];
            const push = (t, s, note) => frames.push({ stage: stackHTML(t, scores(s)), note });
            push(table(old), [{ t: "six facts: 0.76", c: "is-done" }], "With six flat facts the forest scores <code>0.76</code>. Always saying \"not rented\" scores <code>0.64</code>.");
            push(table(old, col("is-act")), [{ t: "six facts: 0.76", c: "is-done" }], "A new column arrives. In old adverts, rented flats have many messages.");
            push(table(old, col("is-act")), [{ t: "six facts: 0.76", c: "is-done" }, { t: "with messages: 0.96", c: "is-act" }], "The score jumps to <code>0.96</code>. Test rows are old adverts too, so they agree.");
            push(table(["?", "?", "?", "?"], col("is-cmp")), [{ t: "with messages: 0.96", c: "is-act" }], "Now the model meets a new advert. Nobody has written a contract message yet.");
            push(table(["0", "0", "0", "0"], col("is-out")), [{ t: "with messages: 0.96", c: "is-act" }], "The service fills in <code>0</code> for every new advert.");
            push(table(["0", "0", "0", "0"], { "1,1": "is-out", "4,1": "is-out", ...col("is-out") }), [{ t: "1 of 18 rented found", c: "is-out" }], "Seen as new adverts, the 50 test flats include 18 rented ones. The model finds <code>1</code> of them.");
            push(table(old, col("is-out")), [{ t: "with messages: 0.96", c: "is-out" }, { t: "six facts: 0.76", c: "is-done" }], "<b>Conclusion.</b> The column is written after the outcome. Drop it and report <code>0.76</code>: lower, and real.");
            return frames;
        }
        const rented = [1, 0, 0, 1, 1, 0, 0, 0];
        const data = { distance_km: [2, 5, 1, 6, 3, 8, 4, 10], messages: [5, 0, 1, 3, 4, 0, 0, 2] };
        const grid = (name, rows) => {
            const sign = name === "messages" ? 1 : -1;
            const yes = data[name].filter((_, i) => rented[i]);
            const no = data[name].filter((_, i) => !rented[i]);
            const marks = { "0,0": "is-head" };
            no.forEach((_, c) => (marks[`0,${c + 1}`] = "is-head"));
            let wins = 0;
            const body = yes.map((a, r) => {
                marks[`${r + 1},0`] = "is-head";
                return [`rented ${a}`, ...no.map((b, c) => {
                    if (r >= rows) return "?";
                    const win = sign * a > sign * b;
                    wins += win ? 1 : 0;
                    marks[`${r + 1},${c + 1}`] = win ? "is-done" : "is-act";
                    return win ? "✓" : "✗";
                })];
            });
            return { html: dataGridHTML([[name, ...no.map((v) => `not ${v}`)], ...body], marks), wins };
        };
        const push = (name, rows, extra, note) => {
            const g = grid(name, rows);
            frames.push({ stage: stackHTML(g.html, rowHTML("AUC", extra(g.wins))), note: note(g.wins) });
        };
        const count = (w) => [{ t: `${w} of 15 pairs`, c: "is-act" }];
        push("distance_km", 0, () => [{ t: "3 rented × 5 not rented", c: "is-cmp" }], () => "Eight example adverts: 3 rented, 5 not. That makes <code>15</code> pairs. First the honest column, distance: closer should win.");
        push("distance_km", 1, count, (w) => `The rented flat at 2 km is closer than 4 of the 5 others. <code>${w}</code> wins so far.`);
        push("distance_km", 2, count, (w) => `The rented flat at 6 km beats only 2 of them. <code>${w}</code> wins so far.`);
        push("distance_km", 3, (w) => [{ t: `${w} of 15 = ${(w / 15).toFixed(2)}`, c: "is-done" }], (w) => `The flat at 3 km beats 4. AUC of distance: <code>${w}/15 = ${(w / 15).toFixed(2)}</code>. Useful, not magic.`);
        push("messages", 0, () => [{ t: "distance: 0.67", c: "is-done" }], () => "Now the same count for <code>contract_messages</code>: a rented flat should have more.");
        push("messages", 1, count, (w) => `5 messages beats all five. <code>${w}</code> wins out of 5.`);
        push("messages", 2, count, (w) => `3 messages also beats all five. <code>${w}</code> wins out of 10.`);
        push("messages", 3, (w) => [{ t: `${w} of 15 = ${(w / 15).toFixed(2)}`, c: "is-out" }], (w) => `4 messages too. AUC <code>${(w / 15).toFixed(2)}</code>: one column alone separates the classes perfectly.`);
        push("messages", 3, () => [{ t: "distance 0.67", c: "is-done" }, { t: "messages 1.00: when is it written?", c: "is-out" }], () => "<b>Conclusion.</b> A near-perfect column is a suspect, not a proof. Ask when it is filled in; here the answer is \"after the outcome\".");
        return frames;
    },
};

VIZ["ml39-q2-twins"] = {
    title: "Where the copies of a flat end up",
    legend: [["lg-act", "current test advert"], ["lg-done", "honest"], ["lg-out", "twin in training"]],
    options: [{ value: "shuffle", label: "Shuffle the adverts" }, { value: "group", label: "Keep each flat together" }],
    build(opt = "shuffle") {
        const frames = [];
        const ads = ["A1", "A2", "A3", "B1", "B2", "C1", "D1", "D2"];
        const names = (list, cls = {}) => list.map((a) => ({ text: `flat ${a[0]}, copy ${a[1]}`, cls: cls[a] || "" }));
        const view = (train, test, cls, score) => stackHTML(
            panesHTML([{ title: "Train", items: names(train, cls) }, { title: "Test", items: names(test, cls) }]),
            rowHTML("result", score));
        const push = (train, test, cls, score, note) => frames.push({ stage: view(train, test, cls, score), note });
        const wait = [{ t: "not scored yet", c: "is-ghost" }];
        push(ads, [], {}, wait, "A toy set of 8 adverts for 4 flats. Flat A was posted three times. Copies of one flat have the same rent.");
        if (opt === "shuffle") {
            push(["A1", "A3", "B1", "B2", "C1", "D2"], ["A2", "D1"], {}, wait, "A shuffled split picks single adverts. Copies 2 of flat A and 1 of flat D go to the test side.");
            push(["A1", "A3", "B1", "B2", "C1", "D2"], ["A2", "D1"], { A2: "is-act", A1: "is-out", A3: "is-out" }, wait, "Price test advert A2. Its nearest neighbour is another copy of flat A, at distance 0.");
            push(["A1", "A3", "B1", "B2", "C1", "D2"], ["A2", "D1"], { A2: "is-act", A1: "is-out", A3: "is-out" }, [{ t: "A2: miss 0 EUR", c: "is-out" }], "The model copies that rent. The miss is 0 EUR, and nothing about pricing was tested.");
            push(["A1", "A3", "B1", "B2", "C1", "D2"], ["A2", "D1"], { D1: "is-act", D2: "is-out" }, [{ t: "A2: miss 0 EUR", c: "is-out" }, { t: "D1: miss 0 EUR", c: "is-out" }], "Advert D1 has its twin D2 in training too. Another perfect answer.");
            push(["A1", "A3", "B1", "B2", "C1", "D2"], ["A2", "D1"], { A2: "is-out", D1: "is-out" }, [{ t: "MAE 15 EUR on 500 adverts", c: "is-out" }], "On the real table 82% of test adverts have a twin in a random split. 1-nearest-neighbour reports <code>15</code> EUR.");
            push(["A1", "A3", "B1", "B2", "C1", "D2"], ["A2", "D1"], { A2: "is-out", D1: "is-out" }, [{ t: "MAE 15 EUR", c: "is-out" }, { t: "rent noise about 60 EUR", c: "is-cmp" }], "<b>Conclusion.</b> An error far below the noise means the model has seen the answer. It remembers flats instead of pricing them.");
        } else {
            push(ads, [], { A1: "is-act", A2: "is-act", A3: "is-act" }, wait, "First give every advert a group: its flat number. All copies of flat A now move as one block.");
            push(["B1", "B2", "C1", "D1", "D2"], ["A1", "A2", "A3"], { A1: "is-act", A2: "is-act", A3: "is-act" }, wait, "The fold puts the whole of flat A on the test side. No copy of it stays in training.");
            push(["B1", "B2", "C1", "D1", "D2"], ["A1", "A2", "A3"], { A1: "is-act", B1: "is-cmp" }, wait, "Price advert A1. The nearest neighbour is now a different flat, here B.");
            push(["B1", "B2", "C1", "D1", "D2"], ["A1", "A2", "A3"], { A1: "is-done", B1: "is-cmp" }, [{ t: "a real miss", c: "is-done" }], "The two flats differ, so the rents differ. This is the error a new flat would get.");
            push(["A1", "A2", "A3", "C1", "D1", "D2"], ["B1", "B2"], { B1: "is-act", B2: "is-act" }, [{ t: "next fold", c: "is-cmp" }], "In another fold flat B is held out, again with all its copies.");
            push(["A1", "A2", "A3", "C1", "D1", "D2"], ["B1", "B2"], { B1: "is-done", B2: "is-done" }, [{ t: "MAE 112 EUR", c: "is-done" }, { t: "line: 58 EUR", c: "is-done" }], "On the real table the neighbour model scores <code>112</code> EUR and the line <code>58</code> EUR. The ranking flips.");
            push(ads, [], {}, [{ t: "random: 15 and 57", c: "is-out" }, { t: "by flat: 112 and 58", c: "is-done" }], "<b>Conclusion.</b> Split by the thing you must generalise to. Here that is a new flat, not a new advert.");
        }
        return frames;
    },
};

VIZ["ml39-q5-serve"] = {
    title: "One advert at a time through the service",
    legend: [["lg-act", "current value"], ["lg-done", "correct"], ["lg-out", "wrong"]],
    options: [{ value: "bad", label: "Fit on the request" }, { value: "good", label: "Saved pipeline" }],
    build(opt = "bad") {
        const good = opt === "good";
        const areas = [97, 128, 114];
        const rents = good ? [1183, 1538, 1370] : [1116, 1116, 1116];
        const frames = [];
        const table = (area, mean, z, out, marks = {}) => dataGridHTML(
            [["step", "value"], ["area_m2 in the request", area], ["mean used", mean], ["scaled area", z], ["predicted rent", out]],
            { "0,0": "is-head", "0,1": "is-head", ...marks });
        const done = (k) => rowHTML("answers", areas.map((a, i) => ({ t: i < k ? `${a} m2: ${rents[i]} EUR` : `${a} m2: ?`, c: i < k ? (good ? "is-done" : "is-out") : "is-ghost" })));
        const push = (t, k, note) => frames.push({ stage: stackHTML(t, done(k)), note });
        push(table("?", good ? "82.8" : "?", "?", "?"), 0, good
            ? "In training the pipeline stored the mean area, <code>82.8</code>, and a spread of <code>33.6</code>. The area column is shown; the other four work the same way."
            : "Training used a mean area of <code>82.8</code>. The service ignores it and fits a new scaler on each request.");
        areas.forEach((a, i) => {
            const mean = good ? "82.8" : String(a);
            const z = good ? ((a - 82.83) / 33.56).toFixed(2) : "0.00";
            push(table(String(a), mean, "?", "?", { "1,1": "is-act", "2,1": good ? "is-done" : "is-act" }), i, good
                ? `Advert ${i + 1} arrives with <code>${a}</code> m2. The stored mean stays <code>82.8</code>.`
                : `Advert ${i + 1} arrives with <code>${a}</code> m2. The mean of one value is the value: <code>${a}</code>.`);
            push(table(String(a), mean, z, String(rents[i]), { "3,1": good ? "is-done" : "is-out", "4,1": good ? "is-done" : "is-out" }), i + 1, good
                ? `Scaled area <code>(${a} − 82.8) / 33.6 = ${z}</code>. All five columns together give <code>${rents[i]}</code> EUR.`
                : `Scaled area <code>(${a} − ${a}) = 0</code>, and so for every column. The line returns its intercept, <code>1116</code> EUR.`);
        });
        push(table("any", good ? "82.8" : "the request itself", good ? "depends on the flat" : "0.00", good ? "depends on the flat" : "1116", { "4,1": good ? "is-done" : "is-out" }), 3, good
            ? "<b>Conclusion.</b> The pipeline learns once and then only applies. A row gets the same answer alone or in a batch. Test exactly that before a release."
            : "<b>Conclusion.</b> Refitting at serving time erases what makes a flat different, and raises no error. Ship the fitted pipeline instead.");
        return frames;
    },
};
    }

    /* ---- 40. Cross-Validation Strategies: Groups, Time & Nested CV */
    {
/* 12 flats: 4 landlords (A-D) with 3 flats each, listed month by month */
const FLATS40 = ["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2", "C3", "D1", "D2", "D3"];
const ROUNDS40 = {
    random: [[1, 4, 10], [0, 6, 11], [3, 8, 9], [2, 5, 7]],
    group: [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11]],
    time: [[4, 5], [6, 7], [8, 9], [10, 11]],
};

VIZ["ml40-splitters-run"] = {
    title: "Four rounds of three splitters on the same 12 flats of 4 landlords",
    options: [
        { value: "random", label: "Shuffled KFold" },
        { value: "group", label: "GroupKFold" },
        { value: "time", label: "TimeSeriesSplit" },
    ],
    legend: [["lg-act", "scored"], ["lg-cmp", "used to fit"], ["lg-out", "landlord on both sides"]],
    build(opt = "random") {
        const rounds = ROUNDS40[opt];
        const trainOf = (test) => FLATS40.map((_, i) => i).filter((i) => (opt === "time" ? i < test[0] : !test.includes(i)));
        const sharedOf = (test) => [...new Set(test.map((i) => FLATS40[i][0]))].filter((l) => trainOf(test).some((i) => FLATS40[i][0] === l));
        const row = (test, flag) => {
            const train = test ? trainOf(test) : [];
            const shared = test && flag ? sharedOf(test) : [];
            const items = FLATS40.map((f, i) => {
                if (!test) return f;
                if (test.includes(i)) return { t: f, c: "is-act" };
                if (!train.includes(i)) return { t: f, c: "is-ghost" };
                return { t: f, c: shared.includes(f[0]) ? "is-out" : "is-cmp" };
            });
            return stackHTML(rowHTML(opt === "time" ? "older" : "flats", items.slice(0, 6)), rowHTML(opt === "time" ? "newer" : "flats", items.slice(6)));
        };
        const log = [];
        const panel = () => panesHTML([{ title: "rounds so far", items: log.slice(), empty: "none yet" }]);
        const intro = {
            random: "A letter is a landlord. <code>KFold</code> with shuffling picks 3 random flats per round (one possible order is shown).",
            group: "A letter is a landlord. <code>GroupKFold</code> keeps all flats of a landlord in the same fold.",
            time: "Read the 12 flats as 12 months, oldest first. <code>TimeSeriesSplit(n_splits=4, test_size=2)</code> only looks back.",
        };
        const frames = [{ stage: stackHTML(row(null), panel()), note: intro[opt] }];
        rounds.forEach((test, k) => {
            const names = test.map((i) => FLATS40[i]).join(", ");
            const shared = sharedOf(test);
            frames.push({
                stage: stackHTML(row(test, false), panel()),
                note: opt === "time"
                    ? `Round ${k + 1}: fit on months 0 to ${test[0] - 1}, score months ${test[0]} and ${test[1]}. Later months (faded) do not exist yet.`
                    : `Round ${k + 1}: score <code>${names}</code>, fit on the other ${12 - test.length} flats.`,
            });
            log.push({
                text: opt === "time" ? `round ${k + 1}: past ${test[0]} → next 2` : `round ${k + 1}: ${shared.length} shared landlord(s)`,
                cls: opt !== "time" && shared.length ? "is-out" : "is-done",
            });
            frames.push({
                stage: stackHTML(row(test, opt !== "time"), panel()),
                note: opt === "time"
                    ? `The training window had ${test[0]} months. Nothing from the future took part.`
                    : shared.length
                        ? `Landlords <code>${shared.join(", ")}</code> are in both parts. The model has already seen their price habits.`
                        : "Every scored landlord is a stranger to the model, as a new landlord would be.",
            });
        });
        const end = {
            random: "<b>Conclusion.</b> Each flat is scored once, but never as a stranger's flat. Use this only if rows are independent.",
            group: "<b>Conclusion.</b> No landlord is ever on both sides. The price is fewer, uneven examples of what is new.",
            time: "<b>Conclusion.</b> Every score looks forward in time. The first months are never scored, and early rounds train on little data.",
        };
        frames.push({ stage: stackHTML(row(null), panel()), note: end[opt] });
        return frames;
    },
};

const WHO40 = {
    bad: [
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18],
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18],
        [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19],
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 19],
        [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19],
    ],
    good: [[4, 9, 14, 19], [3, 8, 13, 18], [2, 7, 12, 17], [1, 6, 11, 16], [0, 5, 10, 15]],
};
const MAE40 = { bad: [75.1, 77.0, 83.0, 79.5, 59.0], good: [199.6, 46.6, 139.9, 96.2, 170.6] };

VIZ["ml40-q1-landlords"] = {
    title: "Which landlords does the forest get tested on? 20 landlords, 5 folds",
    options: [{ value: "bad", label: "Shuffled KFold" }, { value: "good", label: "GroupKFold" }],
    legend: [["lg-out", "tested, but also in training"], ["lg-act", "tested, unseen"], ["lg-cmp", "training only"], ["lg-done", "fold score"]],
    build(opt = "bad") {
        const chips = (test) => {
            const items = Array.from({ length: 20 }, (_, i) => {
                const on = test && test.includes(i);
                return { t: `L${i}`, c: !test ? "" : on ? (opt === "bad" ? "is-out" : "is-act") : "is-cmp" };
            });
            return stackHTML(rowHTML("landlords", items.slice(0, 10)), rowHTML("landlords", items.slice(10)));
        };
        const scores = (n) => rowHTML("fold MAE", MAE40[opt].map((v, i) => (i < n ? { t: v.toFixed(1), c: "is-done" } : "?")));
        const frames = [{
            stage: stackHTML(chips(null), scores(0)),
            note: "200 flats, 10 per landlord. Each fold holds 40 flats. Watch which landlords those 40 come from.",
        }];
        WHO40[opt].forEach((test, k) => {
            frames.push({
                stage: stackHTML(chips(test), scores(k + 1)),
                note: opt === "bad"
                    ? `Fold ${k + 1}: the 40 test flats come from ${test.length} landlords, and all of them also have flats in training. MAE <code>${MAE40.bad[k].toFixed(1)}</code>.`
                    : `Fold ${k + 1}: ${test.length} whole landlords are held out. The forest never saw their habits. MAE <code>${MAE40.good[k].toFixed(1)}</code>.`,
            });
        });
        const mean = opt === "bad" ? "74.7" : "130.6";
        frames.push({ stage: stackHTML(chips(null), scores(5), rowHTML("mean", [{ t: `MAE ${mean}`, c: "is-act" }])), note: `The mean of the five folds is <code>${mean}</code> EUR.` });
        frames.push({
            stage: stackHTML(chips(null), scores(5), rowHTML("mean", [{ t: `MAE ${mean}`, c: opt === "bad" ? "is-out" : "is-done" }]), rowHTML("1000 new landlords", [{ t: "MAE 118.8", c: "is-done" }])),
            note: opt === "bad"
                ? "<b>Conclusion.</b> <code>74.7</code> promises far less error than the <code>118.8</code> seen on new landlords. The folds rewarded recognising a landlord."
                : "<b>Conclusion.</b> <code>130.6</code> is close to the <code>118.8</code> on new landlords. The folds swing from 46.6 to 199.6, so report the spread too.",
        });
        return frames;
    },
};

const DEMAND40 = [740, 714, 690, 696, 762, 815, 916, 1007, 977, 966, 965, 910, 851, 785, 805, 852, 844, 939, 965, 1036, 1045, 1086, 1020, 1015,
    961, 915, 838, 923, 991, 1064, 1084, 1169, 1179, 1177, 1198, 1091, 1063, 1056, 1004, 1044, 1103, 1171, 1201, 1293, 1357, 1263, 1300, 1227];
const FC40 = {
    bad: [
        { te: [4, 7, 10, 11, 26, 29, 30, 31, 32, 34, 37, 40], p: [724, 933, 956, 953, 921, 979, 995, 1090, 1112, 1119, 1032, 1062], mae: 59.1 },
        { te: [2, 15, 16, 18, 20, 22, 27, 28, 33, 41, 46, 47], p: [720, 826, 872, 958, 1046, 1066, 884, 1031, 1177, 1114, 1287, 1285], mae: 28.8 },
        { te: [1, 5, 8, 12, 13, 14, 17, 25, 35, 38, 42, 43], p: [728, 783, 989, 895, 893, 854, 884, 941, 1188, 1053, 1167, 1294], mae: 43.3 },
        { te: [0, 3, 6, 9, 19, 21, 23, 24, 36, 39, 44, 45], p: [717, 722, 873, 975, 979, 1020, 976, 906, 1053, 1033, 1271, 1287], mae: 37.5 },
    ],
    good: [
        { te: [24, 25, 26, 27, 28, 29], p: [855, 849, 847, 853, 857, 950], mae: 83.0 },
        { te: [30, 31, 32, 33, 34, 35], p: [999, 1032, 1034, 1040, 1025, 1019], mae: 125.0 },
        { te: [36, 37, 38, 39, 40, 41], p: [1002, 1002, 997, 998, 1039, 1107], mae: 49.6 },
        { te: [42, 43, 44, 45, 46, 47], p: [1051, 1113, 1131, 1136, 1137, 1119], mae: 159.1 },
    ],
};

VIZ["ml40-q2-forecast"] = {
    title: "Viewing requests over 48 months: what each test fold asks of the forest",
    options: [{ value: "bad", label: "Shuffled folds" }, { value: "good", label: "Forward, gap 3" }],
    legend: [["lg-cmp", "training month"], ["lg-act", "test month (real)"], ["lg-out", "forecast"]],
    build(opt = "bad") {
        const rounds = FC40[opt];
        const chart = (k, showPred) => {
            const f = rounds[k];
            const points = DEMAND40.map((v, i) => {
                let s = f ? "n-idle" : "n-cmp";
                if (f) {
                    if (f.te.includes(i)) s = "n-act";
                    else if (opt === "bad" || i < f.te[0] - 3) s = "n-cmp";
                }
                return { x: i, y: v, s, r: 4 };
            });
            if (f && showPred) f.te.forEach((i, j) => points.push({ x: i, y: f.p[j], s: "n-out", r: 3.5 }));
            return chartHTML({ w: 560, h: 260, x: [-1, 48], y: [600, 1450], xlabel: "month number", ylabel: "requests", xticks: [0, 12, 24, 36, 47], yticks: [700, 1000, 1300], points });
        };
        const maes = (n) => rowHTML("fold MAE", rounds.map((f, i) => (i < n ? { t: f.mae.toFixed(1), c: "is-done" } : "?")));
        const frames = [{
            stage: stackHTML(chart(-1, false), maes(0)),
            note: "48 months with a rise and a yearly season. The plan needs months that come after the data, with a 3-month delay.",
        }];
        rounds.forEach((f, k) => {
            frames.push({
                stage: stackHTML(chart(k, false), maes(k)),
                note: opt === "bad"
                    ? `Fold ${k + 1}: the 12 test months are scattered. Most have training months right next to them.`
                    : `Fold ${k + 1}: train on months 0 to ${f.te[0] - 4}, skip the next 3, test months ${f.te[0]} to ${f.te[5]}. Grey months take no part.`,
            });
            frames.push({
                stage: stackHTML(chart(k, true), maes(k + 1)),
                note: opt === "bad"
                    ? `The forecasts fill the gaps between known neighbours. MAE <code>${f.mae.toFixed(1)}</code>.`
                    : `The forest cannot go above what it saw in training. MAE <code>${f.mae.toFixed(1)}</code>.`,
            });
        });
        frames.push({
            stage: stackHTML(chart(-1, false), maes(4), rowHTML("mean", [{ t: opt === "bad" ? "MAE 42.2" : "MAE 104.2", c: opt === "bad" ? "is-out" : "is-done" }])),
            note: opt === "bad"
                ? "<b>Conclusion.</b> <code>42.2</code> measures how well holes are filled. It says little about next spring."
                : "<b>Conclusion.</b> <code>104.2</code> is the error of a real forecast with this model. The number is worse and much more useful.",
        });
        return frames;
    },
};

const BEST40 = [0.65, 0.49, 0.68, 0.51, 0.53];
const NEST40 = [0.51, 0.42, 0.58, 0.47, 0.51];

VIZ["ml40-q4-nested"] = {
    title: "Coin-flip labels: the search's own score against the nested score",
    legend: [["lg-act", "current data set"], ["lg-out", "flattering"], ["lg-done", "nested, honest"]],
    build() {
        const table = (nBest, nNest, cur, mean) => {
            const rows = [["coin flips", "best_score_", "nested CV"]];
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
            BEST40.forEach((b, i) => {
                rows.push([`set ${i + 1}`, i < nBest ? b.toFixed(2) : "", i < nNest ? NEST40[i].toFixed(2) : ""]);
                if (i === cur) marks[`${i + 1},0`] = "is-act";
                if (i < nBest) marks[`${i + 1},1`] = "is-cmp";
                if (i < nNest) marks[`${i + 1},2`] = "is-done";
            });
            if (mean) {
                rows.push(["mean", "0.572", "0.498"]);
                marks["6,1"] = "is-act";
                marks["6,2"] = "is-done";
            }
            return dataGridHTML(rows, marks);
        };
        const frames = [{
            stage: stackHTML(table(0, 0, -1, false), rowHTML("truth", [{ t: "0.50 in the long run", c: "is-done" }])),
            note: "100 flats, labels from coin flips. A grid of 15 trees is searched with 5-fold CV. No tree can learn anything real.",
        }];
        BEST40.forEach((b, i) => {
            frames.push({
                stage: stackHTML(table(i + 1, i, i, false), rowHTML("search", [{ t: "15 trees × 5 folds", c: "is-act" }])),
                note: `Set ${i + 1}: the winner of 15 candidates scores <code>${b.toFixed(2)}</code>. It was picked because it was the highest of the 15.`,
            });
            frames.push({
                stage: stackHTML(table(i + 1, i + 1, i, false), rowHTML("outer loop", [{ t: "5 searches, each scored on unseen flats", c: "is-done" }])),
                note: `Nested: the outer folds judge the whole search and give <code>${NEST40[i].toFixed(2)}</code>.`,
            });
        });
        frames.push({
            stage: stackHTML(table(5, 5, -1, true), rowHTML("truth", [{ t: "0.50 in the long run", c: "is-done" }])),
            note: "<b>Conclusion.</b> The search reports <code>0.572</code> out of nothing; nested CV says <code>0.498</code>. It costs 380 fits instead of 76.",
        });
        return frames;
    },
};
    }

    /* ---- 41. Hyper-Parameter Search: Random, Halving & Bayesian */
    {
const GRID41 = [[0, -1, 295.7], [0, 0, 295.7], [0, 1, 295.2], [2, -1, 97.7], [2, 0, 97.6], [2, 1, 96.7], [4, -1, 105.8], [4, 0, 105.7], [4, 1, 103.3]];
/* log10 C, epsilon, MAE: the nine draws of random_state=0 */
const RAND41 = [[2.2, 2.69, 89.6], [2.41, 1.23, 85.3], [1.69, 1.96, 116.8], [1.75, 6.07, 112.2], [3.85, 0.58, 101.3], [3.17, 1.14, 83.5], [2.27, 7.1, 88.1], [0.28, 1.9, 287.7], [0.08, 4.63, 293.6]];

VIZ["ml41-q1-draws"] = {
    title: "Nine trials of the rent SVR: grid against random",
    options: [{ value: "grid", label: "3 x 3 grid" }, { value: "random", label: "9 random draws" }],
    legend: [["lg-act", "newest trial"], ["lg-done", "best so far"], ["lg-cmp", "tried"]],
    build(opt = "grid") {
        const pts = opt === "grid" ? GRID41 : RAND41.map(([c, e, m]) => [c, Math.log10(e), m]);
        const stage = (n, finished) => {
            const seen = pts.slice(0, n);
            const best = seen.length ? seen.reduce((b, p, i) => (p[2] < seen[b][2] ? i : b), 0) : -1;
            const values = new Set(seen.map((p) => p[0])).size;
            const chart = chartHTML({
                w: 520, h: 270, x: [-0.4, 4.4], y: [-1.3, 1.3], xlabel: "log10 of C", ylabel: "log10 of epsilon", xticks: [0, 1, 2, 3, 4], yticks: [-1, 0, 1],
                vlines: seen.map((p) => ({ x: p[0], s: "e-idle" })),
                points: seen.map((p, i) => ({ x: p[0], y: p[1], s: i === best ? "n-done" : i === n - 1 && !finished ? "n-act" : "n-cmp", r: i === best ? 8 : 6 })),
            });
            return stackHTML(chart, rowHTML("trials", [`${n} of 9`, `${values} different C`, { t: n ? `best MAE ${seen[best][2].toFixed(1)}` : "no score yet", c: n ? "is-done" : "" }]),
                ...(finished ? [rowHTML("result", [{ t: opt === "grid" ? "6 trials repeated a C" : "every trial tried a new C", c: opt === "grid" ? "is-out" : "is-done" }])] : []));
        };
        const frames = [{ stage: stage(0, false), note: opt === "grid" ? "The grid fixes 3 values of <code>C</code> (1, 100, 10,000) and 3 of <code>epsilon</code> (0.1, 1, 10)." : "Both settings are drawn log-uniformly: <code>C</code> from 1 to 10,000, <code>epsilon</code> from 0.1 to 10. Seed 0." }];
        pts.forEach((p, i) => frames.push({ stage: stage(i + 1, false), note: `Trial ${i + 1}: <code>C = ${Math.round(10 ** p[0])}</code>, <code>epsilon = ${Number((10 ** p[1]).toFixed(2))}</code>, cross-validated MAE <code>${p[2].toFixed(1)}</code>.` }));
        frames.push({ stage: stage(9, true), note: opt === "grid" ? "<b>Conclusion.</b> Best MAE <code>96.7</code>. Only 3 values of the setting that matters were tried, so the gap between 100 and 10,000 was never explored." : "<b>Conclusion.</b> Best MAE <code>83.5</code> with the same 45 fits. Random draws cover <code>C</code> finely, though an unlucky seed can still miss the good region." });
        return frames;
    },
};

/* max_depth, min_samples_leaf, MAE of every candidate in each round (from all_cv_results_) */
const ROUNDS41 = [
    [[14, 48, 289.0], [2, 4, 111.0], [5, 40, 289.0], [11, 20, 155.2], [20, 37, 289.0], [8, 25, 155.2], [14, 59, 289.0], [3, 39, 289.0], [9, 24, 155.2], [16, 25, 155.2], [19, 38, 289.0], [15, 9, 109.6], [11, 21, 155.2], [18, 52, 289.0], [7, 16, 123.4], [17, 1, 96.4], [20, 36, 289.0], [19, 52, 289.0], [16, 40, 289.0], [2, 2, 111.0], [11, 58, 289.0], [2, 32, 153.8], [12, 53, 289.0], [5, 12, 114.2], [20, 56, 289.0], [4, 1, 107.7], [2, 37, 289.0], [7, 39, 289.0]],
    [[8, 25, 108.6], [11, 21, 103.2], [2, 32, 117.6], [7, 16, 101.4], [5, 12, 93.1], [2, 4, 118.3], [2, 2, 118.3], [15, 9, 89.9], [4, 1, 95.3], [17, 1, 96.3]],
    [[17, 1, 78.5], [4, 1, 78.5], [5, 12, 73.8], [15, 9, 70.5]],
    [[5, 12, 71.3], [15, 9, 64.1]],
];

VIZ["ml41-halving"] = {
    title: "Halving search for a rent tree: 28 candidates, factor 3",
    legend: [["lg-cmp", "in this round"], ["lg-done", "goes on"], ["lg-out", "dropped"]],
    build() {
        const rows = [80, 240, 720, 2160];
        const ids = ROUNDS41.map((r) => r.map(([d, l]) => `${d}/${l}`));
        const all = ids[0];
        const stage = (round, judged, final) => {
            const alive = ids[round];
            const next = round < 3 ? ids[round + 1] : ["15/9"];
            let body = capHTML(10, 16, "one box per candidate, in the order drawn", "start");
            all.forEach((id, i) => {
                const x = 10 + (i % 14) * 44, y = 26 + Math.floor(i / 14) * 34;
                const cls = !alive.includes(id) ? "" : !judged ? "is-cmp" : next.includes(id) ? "is-done" : "is-out";
                body += rectSVG(x, y, 38, 26, cls) + (alive.includes(id) ? textSVG(x + 19, y + 17, i + 1) : "");
            });
            const table = ROUNDS41[round].slice().sort((a, b) => a[2] - b[2]).slice(0, 4);
            const data = [["depth", "min leaf", "MAE"], ...table.map(([d, l, m]) => [String(d), String(l), judged ? m.toFixed(1) : "?"])];
            if (!judged) data.splice(1, 4, ["?", "?", "?"]);
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
            if (judged) [0, 1, 2].forEach((c) => { marks[`1,${c}`] = "is-done"; });
            return stackHTML(svgHTML(630, 96, body), rowHTML("round", [{ t: `round ${round + 1} of 4`, c: "is-act" }, `${alive.length} candidates`, `${rows[round]} rows each`, ...(final ? [{ t: "winner: depth 15, leaf 9", c: "is-done" }] : [])]), dataGridHTML(data, marks));
        };
        const frames = [{ stage: stage(0, false), note: "28 settings of <code>max_depth</code> and <code>min_samples_leaf</code> are drawn at random. The first round gives each one only <code>80</code> rows." }];
        const notes = [
            "All 28 are cross-validated on 80 rows. Settings with a leaf of 37 or more cannot split and all score <code>289.0</code>. The 4 best are listed.",
            "The 10 survivors get <code>240</code> rows. Depth 15 with leaf 9 moves from third place to first.",
            "4 candidates on <code>720</code> rows. The errors keep falling because each tree learns from more flats.",
            "The last 2 are compared on <code>2160</code> rows: <code>64.1</code> against <code>71.3</code>.",
        ];
        const cut = ["<code>ceil(28 / 3) = 10</code> candidates go on. 18 are dropped after very little work.", "<code>ceil(10 / 3) = 4</code> go on. Each will get three times as many rows.", "<code>ceil(4 / 3) = 2</code> go on to the last round.", "One winner: <code>max_depth = 15</code>, <code>min_samples_leaf = 9</code>."];
        for (let r = 0; r < 4; r++) {
            if (r > 0) frames.push({ stage: stage(r, false), note: `Round ${r + 1} starts: <code>${ids[r].length}</code> candidates, <code>${rows[r]}</code> rows each.` });
            const table = ROUNDS41[r];
            const shown = stage(r, true);
            frames.push({ stage: shown, note: notes[r] });
            if (r === 0) frames.push({ stage: stackHTML(shown, rowHTML("cut", [`keep ${ids[1].length}`, { t: `drop ${table.length - ids[1].length}`, c: "is-out" }])), note: cut[0] });
        }
        frames.push({ stage: stage(3, true, true), note: `<b>Conclusion.</b> ${cut[3]} Candidates saw 11,840 rows in total instead of 63,000. The risk: a good setting can be dropped while the sample is small.` });
        return frames;
    },
};

VIZ["ml41-q4-tpe"] = {
    title: "One simplified TPE step: which C comes next?",
    legend: [["lg-done", "good trials and curve l"], ["lg-cmp", "the rest (curve g is violet, dashed)"], ["lg-act", "trials before the split, then the candidate"]],
    build() {
        const good = [[3.17, 83.5], [2.41, 85.3], [2.27, 88.1]];
        const rest = [[2.2, 89.6], [3.85, 101.3], [1.75, 112.2], [1.69, 116.8], [0.28, 287.7], [0.08, 293.6]];
        const dens = (x, pts) => pts.reduce((s, [p]) => s + Math.exp(-0.5 * ((x - p) / 0.3) ** 2), 0) / (pts.length * 0.3 * Math.sqrt(2 * Math.PI));
        const xAxis = { w: 520, x: [-0.3, 4.3], xlabel: "log10 of C", xticks: [0, 1, 2, 3, 4] };
        const trials = (split) => chartHTML({
            ...xAxis, h: 200, y: [60, 320], ylabel: "MAE", yticks: [100, 200, 300],
            points: [...good.map(([x, y]) => ({ x, y, s: split ? "n-done" : "n-act" })), ...rest.map(([x, y]) => ({ x, y, s: split ? "n-cmp" : "n-act" }))],
        });
        const curves = (l, g, cand) => chartHTML({
            ...xAxis, h: 200, y: [0, 1], ylabel: "density", yticks: [0, 0.5, 1],
            curves: [...(l ? [{ f: (x) => dens(x, good), s: "e-done" }] : []), ...(g ? [{ f: (x) => dens(x, rest), s: "e-thread" }] : [])],
            vlines: cand === undefined ? [] : [{ x: cand, s: "e-act", label: `try ${cand.toFixed(1)}` }],
        });
        const frames = [
            { stage: stackHTML(trials(false), rowHTML("so far", ["9 random trials"])), note: "Nine trials are done. Each dot is one value of <code>C</code> and its cross-validated MAE. Lower is better." },
            { stage: stackHTML(trials(true), rowHTML("split", [{ t: "3 good", c: "is-done" }, { t: "6 rest", c: "is-cmp" }])), note: "Split them: the 3 lowest errors are the good group, the other 6 are the rest." },
            { stage: stackHTML(trials(true), curves(true, false)), note: "Put a bell curve on each good value and average them. This is <code>l</code>: where good trials were found." },
            { stage: stackHTML(trials(true), curves(true, true)), note: "Do the same for the rest (violet, dashed). This is <code>g</code>: where weaker trials were found." },
        ];
        const scored = [];
        [1.0, 2.0, 2.8, 3.6].forEach((x) => {
            const l = dens(x, good), g = dens(x, rest), r = l / g;
            scored.push({ t: `${x.toFixed(1)}: ${r.toFixed(1)}`, c: "is-act" });
            frames.push({ stage: stackHTML(curves(true, true, x), rowHTML("l / g", scored.map((s, i) => ({ t: s.t, c: i === scored.length - 1 ? "is-act" : "" })))), note: `Candidate <code>${x.toFixed(1)}</code>: <code>l = ${l.toFixed(3)}</code>, <code>g = ${g.toFixed(3)}</code>, ratio <code>${r.toFixed(1)}</code>.` });
        });
        frames.push({ stage: stackHTML(curves(true, true, 2.8), rowHTML("l / g", ["1.0: 0.0", "2.0: 1.0", { t: "2.8: 15.7 chosen", c: "is-done" }, "3.6: 1.0"])), note: "<b>Conclusion.</b> Try <code>C</code> near <code>10^2.8</code>, about 630: common among good trials and rare among the rest. The new score joins the history and the split is redone." });
        return frames;
    },
};
    }

    /* ---- 42. Metrics in Depth: ROC, Precision–Recall, Log Loss & Custom Scorers */
    {
const S = [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.1];
const T = [1, 1, 0, 1, 0, 0, 1, 0];
const rocPts = [[0, 0]], prPts = [];
let tp = 0, fp = 0;
T.forEach((t) => {
    t ? tp++ : fp++;
    rocPts.push([fp / 4, tp / 4]);
    prPts.push([tp / 4, tp / (tp + fp)]);
});

const flatRow = (k, cur) => rowHTML("flats", S.map((s, i) => ({
    t: `${s} ${T[i] ? "fast" : "slow"}`,
    c: i === cur ? "is-act" : i < k ? (T[i] ? "is-done" : "is-out") : "",
})));

const sweepCharts = (k) => {
    const roc = chartHTML({
        w: 286, h: 240, x: [-0.04, 1.04], y: [-0.04, 1.08], xlabel: "false positive rate", ylabel: "ROC: recall",
        xticks: [0, 0.5, 1], yticks: [0, 0.5, 1],
        curves: [{ pts: rocPts.slice(0, k + 1), s: "e-act" }],
        points: rocPts.slice(0, k + 1).map(([x, y], i) => ({ x, y, r: 4, s: i === k ? "n-act" : "n-done" })),
    });
    const pr = chartHTML({
        w: 286, h: 240, x: [-0.04, 1.08], y: [-0.04, 1.08], xlabel: "recall", ylabel: "PR: precision",
        xticks: [0, 0.5, 1], yticks: [0, 0.5, 1],
        /* steps, as average precision sums them: each rise in recall is drawn at the precision reached there */
        curves: [{ pts: prPts.slice(0, k).flatMap(([r, p], i) => (T[i] ? [[r - 0.25, p], [r, p]] : [])), s: "e-act" }],
        points: prPts.slice(0, k).map(([x, y], i) => ({ x, y, r: 4, s: i === k - 1 ? "n-act" : "n-done" })),
    });
    return `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px">${roc}${pr}</div>`;
};

VIZ["ml42-sweep"] = {
    title: "Lowering the threshold over eight flats draws both curves",
    legend: [["lg-act", "flat just flagged"], ["lg-done", "flagged and fast"], ["lg-out", "flagged but slow"]],
    build() {
        const frames = [{
            stage: stackHTML(flatRow(0, -1), sweepCharts(0)),
            note: "Eight flats sorted by probability: 4 fast, 4 slow. The threshold starts above <code>0.9</code>, so nothing is flagged.",
        }];
        let t = 0, f = 0, ap = 0;
        S.forEach((s, i) => {
            T[i] ? t++ : f++;
            if (T[i]) ap += 0.25 * (t / (t + f));
            const move = T[i] ? "A fast flat: ROC steps <b>up</b>, recall rises, AP gains" : "A slow flat: ROC steps <b>right</b>, precision falls, AP gains nothing";
            frames.push({
                stage: stackHTML(flatRow(i + 1, i), sweepCharts(i + 1)),
                note: `Threshold <code>${s}</code>. ${move}. TP <code>${t}</code>, FP <code>${f}</code>, precision <code>${(t / (t + f)).toFixed(2)}</code>, AP so far <code>${ap.toFixed(3)}</code>.`,
            });
        });
        frames.push({
            stage: stackHTML(flatRow(8, -1), sweepCharts(8), chipsHTML(["ROC AUC 0.75", "AP 0.830"])),
            note: "<b>Conclusion.</b> One pass down the sorted list gives both curves. ROC moves in shares of each class; PR feels every single false alarm.",
        });
        return frames;
    },
};

VIZ["ml42-q1-pairs"] = {
    title: "AUC of eight flats: pairs, or the area under the staircase",
    legend: [["lg-act", "current"], ["lg-done", "fast flat ranked higher"], ["lg-cmp", "wrong order"]],
    options: [{ value: "pairs", label: "Count the pairs" }, { value: "area", label: "Area under roc_curve" }],
    build(opt = "pairs") {
        const pos = [0.9, 0.8, 0.6, 0.3], neg = [0.7, 0.5, 0.4, 0.1];
        if (opt === "pairs") {
            const grid = (rows, cur) => {
                const data = [["fast \\ slow", ...neg.map(String)]];
                const marks = {};
                neg.forEach((_, j) => { marks[`0,${j + 1}`] = "is-head"; });
                pos.forEach((p, i) => {
                    data.push([String(p), ...neg.map((n) => (i < rows ? (p > n ? "1" : "0") : "·"))]);
                    marks[`${i + 1},0`] = i === cur ? "is-act" : "is-head";
                    if (i < rows) neg.forEach((n, j) => { marks[`${i + 1},${j + 1}`] = p > n ? "is-done" : "is-cmp"; });
                });
                return dataGridHTML(data, marks);
            };
            const frames = [{ stage: grid(0, -1), note: "Four fast flats and four slow flats give <code>4 × 4 = 16</code> pairs. A cell is 1 when the fast flat scores higher." }];
            let wins = 0;
            pos.forEach((p, i) => {
                const w = neg.filter((n) => p > n).length;
                wins += w;
                frames.push({ stage: stackHTML(grid(i + 1, i), chipsHTML([`wins so far ${wins}`])), note: `Fast flat <code>${p}</code> is above <code>${w}</code> of the 4 slow flats.` });
            });
            frames.push({ stage: stackHTML(grid(4, -1), chipsHTML(["12 / 16 = 0.75"])), note: "<b>Conclusion.</b> AUC = <code>12 / 16 = 0.75</code>. Easy to explain, but the work grows with positives × negatives." });
            return frames;
        }
        const area = (k) => {
            const pts = rocPts.slice(0, k + 1);
            const areas = [];
            for (let i = 1; i < pts.length; i++) {
                if (pts[i][0] > pts[i - 1][0]) areas.push({ x1: pts[i - 1][0], y1: 0, x2: pts[i][0], y2: pts[i][1], s: "is-done" });
            }
            return chartHTML({
                w: 420, h: 300, x: [-0.02, 1.04], y: [-0.03, 1.08], xlabel: "false positive rate", ylabel: "recall",
                xticks: [0, 0.25, 0.5, 0.75, 1], yticks: [0, 0.25, 0.5, 0.75, 1], areas,
                curves: [{ pts, s: "e-act" }],
                points: [{ x: pts[k][0], y: pts[k][1], s: "n-act" }],
            });
        };
        const frames = [{ stage: area(0), note: "<code>roc_curve</code> starts at (0, 0): the threshold is <code>inf</code> and no flat is flagged." }];
        let total = 0;
        T.forEach((t, i) => {
            if (!t) total += 0.25 * rocPts[i + 1][1];
            frames.push({
                stage: stackHTML(area(i + 1), chipsHTML([`area ${total.toFixed(4)}`])),
                note: t ? `Flat <code>${S[i]}</code> is fast: step up to recall <code>${rocPts[i + 1][1]}</code>. No area is added.` : `Flat <code>${S[i]}</code> is slow: step right and add a strip <code>0.25 × ${rocPts[i + 1][1]}</code>.`,
            });
        });
        frames.push({ stage: stackHTML(area(8), chipsHTML(["area = 0.75"])), note: "<b>Conclusion.</b> The four strips add to <code>0.75</code>, the same as the pair count. One sorted pass is enough." });
        return frames;
    },
};

VIZ["ml42-q2-labels"] = {
    title: "What the AUC metric receives on the 50 test flats",
    legend: [["lg-done", "pair in the right order"], ["lg-cmp", "tie, counts half"], ["lg-out", "wrong order"]],
    options: [{ value: "labels", label: "Default: predict" }, { value: "proba", label: "Probabilities" }],
    build(opt = "labels") {
        const out = (label, cls) => rowHTML("metric sees", [{ t: label, c: cls }]);
        const head = chipsHTML(["18 fast × 32 slow = 576 pairs"]);
        const table = (cells, hl) => {
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,0": "is-head", "2,0": "is-head" };
            Object.assign(marks, hl);
            return dataGridHTML([["pairs", "slow says 0", "slow says 1"], ["fast says 1", cells[0], cells[1]], ["fast says 0", cells[2], cells[3]]], marks);
        };
        if (opt === "labels") {
            const c = ["288", "0", "288", "0"];
            return [
                { stage: head, note: "AUC counts pairs of one fast and one slow test flat." },
                { stage: stackHTML(head, out("class: 0 or 1", "is-act")), note: "The default <code>response_method=\"predict\"</code> hands over classes, not probabilities." },
                { stage: stackHTML(head, out("class: 0 or 1", "is-act"), chipsHTML(["fast: 9 say 1, 9 say 0", "slow: 0 say 1, 32 say 0"])), note: "The model flags 9 of 18 fast flats and none of the 32 slow ones." },
                { stage: stackHTML(head, table(["288", "·", "·", "·"], { "1,1": "is-done" })), note: "<code>9 × 32 = 288</code> pairs are clearly in the right order." },
                { stage: stackHTML(head, table(c, { "1,1": "is-done", "2,1": "is-cmp" })), note: "The other <code>9 × 32 = 288</code> pairs are ties: both flats say 0. The order inside them is lost." },
                { stage: stackHTML(head, table(c, { "1,1": "is-done", "2,1": "is-cmp" }), chipsHTML(["(288 + 144) / 576 = 0.75"])), note: "A tie counts half, so the AUC is <code>0.75</code>. It equals the balanced accuracy." },
                { stage: chipsHTML(["test AUC 0.75", "cross-validated 0.756"]), note: "<b>Conclusion.</b> No error is raised, but the search ranks models by a number that ignores their ordering." },
            ];
        }
        return [
            { stage: head, note: "The same 576 pairs." },
            { stage: stackHTML(head, out("probability or score", "is-done")), note: "<code>response_method=(\"decision_function\", \"predict_proba\")</code> hands over a continuous value." },
            { stage: stackHTML(head, out("probability or score", "is-done"), chipsHTML(["0.29 vs 0.22 keeps an order"])), note: "Two flats that both get class 0 can still be told apart." },
            { stage: stackHTML(head, barsHTML([510, 66], { 0: "is-done", 1: "is-out" }), chipsHTML(["right order 510", "wrong order 66"])), note: "<code>510</code> pairs are in the right order, <code>66</code> are not." },
            { stage: stackHTML(head, chipsHTML(["510 / 576 = 0.885"])), note: "The test AUC is <code>0.885</code>." },
            { stage: chipsHTML(["test AUC 0.885", "cross-validated 0.863"]), note: "<b>Conclusion.</b> Pass a continuous output to ranking metrics, or simply use <code>scoring=\"roc_auc\"</code>." },
        ];
    },
};
    }

    /* ---- 43. Probability Calibration & Decision Thresholds */
    {
const diag43 = { x1: 0, y1: 0, x2: 1, y2: 1, s: "e-idle", dash: true };
const relChart43 = (series, caps = []) => chartHTML({
    w: 520, h: 280, x: [0, 1], y: [0, 1], xlabel: "what the model said", ylabel: "what happened",
    xticks: [0, 0.2, 0.4, 0.6, 0.8, 1], yticks: [0, 0.2, 0.4, 0.6, 0.8, 1],
    lines: [diag43],
    curves: series.filter((s) => s.pts.length > 1).map((s) => ({ pts: s.pts, s: s.e })),
    points: series.flatMap((s) => s.pts.map(([x, y], i) => ({ x, y, s: s.act === i ? "n-act" : s.n, r: 6 }))),
    caps,
});

VIZ["ml43-reliability-build"] = {
    title: "Building the reliability diagram of the over-confident Naive Bayes on 1000 test flats",
    legend: [["lg-act", "current bin"], ["lg-out", "Naive Bayes"], ["lg-done", "logistic regression"]],
    build() {
        const said = [0.03, 0.3, 0.51, 0.72, 0.96], was = [0.15, 0.4, 0.41, 0.44, 0.63], n = [451, 58, 56, 59, 376];
        const names = ["0.0-0.2", "0.2-0.4", "0.4-0.6", "0.6-0.8", "0.8-1.0"];
        const lr = [[0.06, 0.02], [0.29, 0.27], [0.5, 0.57], [0.71, 0.75], [0.91, 0.97]];
        const nb = said.map((x, i) => [x, was[i]]);
        const row = (i) => rowHTML("flats per bin", n.map((v, k) => ({ t: `${names[k]}: ${v}`, c: k === i ? "is-act" : k < i ? "is-done" : "" })));
        const view = (k, act, extra) => stackHTML(relChart43([{ pts: nb.slice(0, k), e: "e-act", n: "n-out", act }].concat(extra || [])), row(act >= 0 ? act : k));
        const frames = [{ stage: view(0, -1), note: "1000 test flats get a probability from Naive Bayes. Five bins of equal width. The dashed diagonal means said = happened." }];
        const text = ["It said very unlikely, yet about 1 in 7 rented fast.", "A small bin, so its dot is less certain.", "Close to even. The dot is already below the diagonal.", "It said 7 in 10, but fewer than half rented fast.", "The worst bin and a big one: 376 flats."];
        said.forEach((p, i) => frames.push({ stage: view(i + 1, i), note: `Bin <code>${names[i]}</code>: mean said <code>${p.toFixed(2)}</code>, rented fast <code>${was[i].toFixed(2)}</code>. ${text[i]}` }));
        frames.push({ stage: view(5, -1), note: "The Naive Bayes curve (red dots) is much flatter than the diagonal. That is <b>over-confidence</b>: the ends are too extreme." });
        const good = { pts: lr, e: "e-done", n: "n-done", act: -1 };
        frames.push({ stage: view(5, -1, good), note: "Logistic regression on the same flats stays near the diagonal. Brier score <code>0.091</code> against <code>0.237</code>." });
        frames.push({ stage: stackHTML(relChart43([{ pts: nb, e: "e-act", n: "n-out", act: -1 }, good]), rowHTML("Brier", ["logistic 0.091", "Naive Bayes 0.237", "Naive Bayes + sigmoid 0.180"])), note: "<b>Conclusion.</b> A calibrator brings Naive Bayes to <code>0.180</code>. It repairs the confidence, but cannot give the model knowledge it lacks." });
        return frames;
    },
};

VIZ["ml43-q1-brier"] = {
    title: "Ten predictions: two bins, then the Brier score flat by flat",
    legend: [["lg-act", "current flat or bin"], ["lg-done", "counted"]],
    build() {
        const p = [0.1, 0.1, 0.2, 0.2, 0.3, 0.7, 0.8, 0.8, 0.9, 0.9], y = [0, 0, 0, 1, 0, 1, 0, 1, 1, 1];
        const view = (marks, extra) => stackHTML(rowHTML("said", p.map((v, i) => ({ t: v.toFixed(1), c: marks(i) }))),
            rowHTML("rented", y.map((v, i) => ({ t: String(v), c: marks(i) }))), extra);
        const frames = [{ stage: view(() => "", rowHTML("result", ["nothing yet"])), note: "Ten flats: the probability the model gave, and whether the flat rented fast (1) or not (0)." }];
        frames.push({ stage: view((i) => (i < 5 ? "is-act" : ""), rowHTML("low bin", ["said 0.90 / 5 = 0.18", "happened 1 / 5 = 0.20"])), note: "Low bin: the five values add up to <code>0.9</code>, so the mean said is <code>0.18</code>. One of the five rented fast." });
        frames.push({ stage: view((i) => (i >= 5 ? "is-act" : "is-done"), rowHTML("high bin", ["said 4.10 / 5 = 0.82", "happened 4 / 5 = 0.80"])), note: "High bin: mean said <code>0.82</code>, four of five rented fast. Both bins are close to the diagonal." });
        let sum = 0;
        p.forEach((v, i) => {
            const sq = (v - y[i]) ** 2;
            sum += sq;
            frames.push({ stage: view((k) => (k === i ? "is-act" : k < i ? "is-done" : ""), rowHTML("squared", [`(${v.toFixed(1)} − ${y[i]})² = ${sq.toFixed(2)}`, `sum ${sum.toFixed(2)}`])),
                note: `Flat ${i + 1}: squared miss <code>${sq.toFixed(2)}</code>. ${sq > 0.5 ? "A confident miss costs the most." : "Running sum <code>" + sum.toFixed(2) + "</code>."}` });
        });
        frames.push({ stage: view(() => "is-done", rowHTML("Brier", [`model ${sum.toFixed(2)} / 10 = ${(sum / 10).toFixed(3)}`, "lazy 0.5 for all = 0.250"])), note: "<b>Conclusion.</b> Brier <code>0.158</code> beats the lazy <code>0.250</code>. Two flats with big misses make most of the score." });
        return frames;
    },
};

VIZ["ml43-q3-holdout"] = {
    title: "Which flats may the calibrator learn from?",
    legend: [["lg-act", "current step"], ["lg-done", "correct"], ["lg-out", "wrong"]],
    options: [{ value: "train", label: "Training flats (wrong)" }, { value: "hold", label: "Held-out flats" }],
    build(opt = "train") {
        const bad = opt === "train";
        const name = bad ? "the 2000 training flats" : "1000 held-out flats";
        const counts = bad ? [1069, 183, 6, 231, 511] : [318, 250, 210, 161, 61];
        const said = bad ? [0.08, 0.26, 0.58, 0.74, 0.89] : [0.11, 0.3, 0.51, 0.7, 0.85];
        const was = bad ? [0, 0, 1, 1, 1] : [0.12, 0.25, 0.54, 0.72, 0.8];
        const a = bad ? -4.5389 : -0.9847, b = bad ? -0.4989 : -0.0041;
        const map = (z) => 1 / (1 + Math.exp(a * Math.log(z / (1 - z)) + b));
        const split = (act) => panesHTML([
            { title: "2000 flats", items: [{ text: "fit the forest", cls: act === 0 ? "is-act" : "is-done" }].concat(bad && act ? [{ text: "also fit the calibrator", cls: "is-out" }] : []) },
            { title: "1000 flats", items: [bad ? { text: "unused", cls: "is-ghost" } : { text: "fit the calibrator", cls: act ? "is-act" : "is-cmp" }] },
        ]);
        const bars = barsHTML(counts, Object.fromEntries(counts.map((_, i) => [i, bad ? "is-out" : "is-done"])));
        const pts = said.map((x, i) => [x, was[i]]);
        const rel = (e, n) => relChart43([{ pts, e, n, act: -1 }]);
        const curve = (z) => chartHTML({
            w: 520, h: 260, x: [0, 1], y: [0, 1], xlabel: "forest says", ylabel: "calibrator answers", xticks: [0, 0.3, 0.5, 0.7, 1], yticks: [0, 0.5, 1],
            lines: [diag43], curves: [{ f: (v) => map(Math.min(0.999, Math.max(0.001, v))), s: bad ? "e-act" : "e-done" }],
            points: z ? [{ x: z, y: map(z), s: "n-act" }] : [], caps: z ? [{ x: z + 0.03, y: Math.max(0.06, map(z) - 0.08), text: `${z} → ${map(z).toFixed(2)}` }] : [],
        });
        const testSaid = bad ? [0.02, 0.29, 0.52, 0.71, 0.96] : [0.1, 0.3, 0.5, 0.7, 0.85];
        const testWas = bad ? [0.18, 0.29, 0.49, 0.63, 0.69] : [0.09, 0.31, 0.49, 0.7, 0.84];
        const test = relChart43([{ pts: testSaid.map((x, i) => [x, testWas[i]]), e: bad ? "e-act" : "e-done", n: bad ? "n-out" : "n-done", act: -1 }]);
        return [
            { stage: split(0), note: "A random forest learns from 2000 flats. 1000 other training flats are set aside, and 1000 test flats wait at the end." },
            { stage: split(1), note: `Now the calibrator learns from ${name}.` },
            { stage: stackHTML(bars, rowHTML("bins", ["0.0-0.2", "0.2-0.4", "0.4-0.6", "0.6-0.8", "0.8-1.0"])), note: bad ? "Forest scores on its own flats: very few near the middle. Flats it has memorised split cleanly." : "Forest scores on unseen flats: spread over all five bins, with real doubt in the middle." },
            { stage: rel("e-idle", "n-cmp"), note: bad ? "Reliability on those flats: said <code>0.26</code>, none rented; said <code>0.74</code>, all rented. The forest looks far too modest." : "Reliability on those flats: said <code>0.30</code>, rented <code>0.25</code>; said <code>0.70</code>, rented <code>0.72</code>. Already close." },
            { stage: curve(0), note: bad ? "The sigmoid learns a steep S: push every score towards 0 or 1." : "The sigmoid learns almost the diagonal: change next to nothing." },
            { stage: curve(0.3), note: `A new flat with forest score <code>0.3</code> becomes <code>${map(0.3).toFixed(2)}</code>.` },
            { stage: curve(0.7), note: `A new flat with forest score <code>0.7</code> becomes <code>${map(0.7).toFixed(2)}</code>.` },
            { stage: test, note: bad ? "On the test flats the curve is now flatter than the diagonal: the calibrated model is <b>over-confident</b>." : "On the test flats the curve stays on the diagonal." },
            { stage: stackHTML(test, rowHTML("test log loss", ["forest 0.513", { t: `calibrated ${bad ? "0.999" : "0.513"}`, c: bad ? "is-out" : "is-done" }])), note: bad ? "<b>Conclusion.</b> A calibrator fitted on training flats learns the model's memory, not its behaviour. Always use unseen flats." : "<b>Conclusion.</b> Held-out flats give an honest calibrator. It may find nothing to fix; the price is data the forest cannot use." },
        ];
    },
};

VIZ["ml43-q4-threshold"] = {
    title: "Three ways to choose where to cut: a miss costs 40 EUR, a false alarm 10 EUR",
    legend: [["lg-act", "current step"], ["lg-done", "right answer"], ["lg-cmp", "costly mistake"]],
    options: [{ value: "half", label: "Default 0.5" }, { value: "formula", label: "From the prices" }, { value: "tuned", label: "Tuned" }],
    build(opt = "half") {
        const table = (tn, fp, fn, tp, hi) => dataGridHTML(
            [["", "no booking", "booking"], ["slow flat", `${tn}`, `${fp}`], ["fast flat", `${fn}`, `${tp}`]],
            { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,0": "is-head", "2,0": "is-head",
              "1,1": hi === "tn" ? "is-act" : "is-done", "1,2": hi === "fp" ? "is-act" : "is-cmp",
              "2,1": hi === "fn" ? "is-act" : "is-cmp", "2,2": hi === "tp" ? "is-act" : "is-done" });
        const cut = (t, label) => rowHTML("rule", [{ t: label || `book if p ≥ ${t}`, c: "is-act" }]);
        const money = (items) => rowHTML("cost", items);
        const prices = rowHTML("prices", ["miss 40 EUR", "false alarm 10 EUR"]);
        const count = (t, fp, fn, total, why) => {
            const tp = 374 - fn, tn = 626 - fp;
            return [
                { stage: stackHTML(cut(t), table(tn, "?", "?", tp, "tp")), note: `At <code>${t}</code>: <code>${tp}</code> fast flats get a booking and <code>${tn}</code> slow flats are left alone. Neither costs anything.` },
                { stage: stackHTML(cut(t), table(tn, fp, "?", tp, "fp"), money([`false alarms ${fp} × 10 = ${fp * 10}`])), note: `<code>${fp}</code> slow flats are booked for nothing: <code>${fp * 10}</code> EUR.` },
                { stage: stackHTML(cut(t), table(tn, fp, fn, tp, "fn"), money([`false alarms ${fp * 10}`, `misses ${fn} × 40 = ${fn * 40}`])), note: `<code>${fn}</code> fast flats get no booking: <code>${fn * 40}</code> EUR.` },
                { stage: stackHTML(cut(t), table(tn, fp, fn, tp, ""), money([{ t: `total ${total} EUR`, c: "is-act" }])), note: `Total on the 1000 test flats: <code>${total}</code> EUR. ${why}` },
            ];
        };
        const intro = { stage: stackHTML(prices, table("?", "?", "?", "?", "")), note: "1000 test flats, 374 of them rent fast. Only the two kinds of mistake cost money." };
        if (opt === "half") {
            return [intro,
                { stage: stackHTML(prices, cut(0.5, "predict(): book if p ≥ 0.5")), note: "<code>predict()</code> books only when fast is at least as likely as slow. The prices play no part." },
                ...count(0.5, 52, 75, 3520, "Misses are most of it."),
                { stage: stackHTML(money([{ t: "0.5: 3520 EUR", c: "is-out" }, "0.2: 2200 EUR"])), note: "<b>Conclusion.</b> The default is simple, but it treats a 40 EUR mistake like a 10 EUR one." }];
        }
        if (opt === "formula") {
            const compare = (p) => {
                const miss = Math.round(p * 40), alarm = Math.round((1 - p) * 10);
                return { stage: stackHTML(prices, rowHTML("one flat", [`p = ${p}`]), rowHTML("expected cost", [{ t: `skip: ${p} × 40 = ${miss}`, c: miss > alarm ? "is-out" : "is-done" }, { t: `book: ${(1 - p).toFixed(1)} × 10 = ${alarm}`, c: alarm > miss ? "is-out" : "is-done" }])),
                    note: miss === alarm ? `At <code>p = ${p}</code> both choices cost <code>${miss}</code> EUR on average. This is the break-even point.` : `At <code>p = ${p}</code>: skipping costs <code>${miss}</code> EUR on average, booking <code>${alarm}</code>. ${miss > alarm ? "Book." : "Skip."}` };
            };
            return [intro, compare(0.1), compare(0.2), compare(0.5), ...count(0.2, 188, 8, 2200, "Far cheaper than 3520."),
                { stage: stackHTML(money(["0.5: 3520 EUR", { t: "0.2: 2200 EUR", c: "is-done" }])), note: "<b>Conclusion.</b> With known prices the threshold is <code>10 / 50 = 0.2</code>. It relies on calibrated probabilities." }];
        }
        const pts = [[0.05, 2522], [0.1, 1954], [0.2, 1520], [0.263, 1435], [0.3, 1460], [0.4, 1686], [0.5, 2300]];
        const sweep = (k, best) => chartHTML({
            w: 540, h: 260, x: [0, 0.6], y: [1000, 2800], xlabel: "threshold", ylabel: "cost per fold (EUR)", xticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], yticks: [1500, 2000, 2500],
            curves: k > 1 ? [{ pts: pts.slice(0, k), s: "e-act" }] : [],
            points: pts.slice(0, k).map(([x, y], i) => ({ x, y, s: best && i === 3 ? "n-done" : !best && i === k - 1 ? "n-act" : "n-idle" })),
        });
        const frames = [intro];
        pts.forEach(([t, c], i) => frames.push({ stage: sweep(i + 1, false), note: `Training folds only. Threshold <code>${t}</code>: mean cost <code>${c}</code> EUR per 600 validation flats.` }));
        frames.push({ stage: sweep(7, true), note: "The lowest of all 100 candidates is at <code>0.263</code>: <code>1435</code> EUR." });
        frames.push({ stage: stackHTML(table(479, 147, 16, 358, ""), money(["test: 147 × 10 + 16 × 40", { t: "2110 EUR", c: "is-done" }])), note: "<b>Conclusion.</b> The tuned cut costs <code>2110</code> EUR on the test flats, close to the <code>2200</code> of 0.2. Tuning matters most when the probabilities are poorly calibrated or the cost is not a fixed price per mistake." });
        return frames;
    },
};
    }

    /* ---- 44. Learning Curves, Validation Curves & Model Diagnosis */
    {
const sizes44 = [30, 60, 120, 240, 480];
const curves44 = {
    area: { name: "line, area only", train: [102, 113, 112, 113, 113], valid: [119, 114, 113, 113, 113] },
    line: { name: "line, all columns", train: [56, 61, 61, 61, 61], valid: [74, 65, 63, 62, 62] },
    forest: { name: "forest", train: [45, 39, 35, 31, 29], valid: [122, 103, 86, 82, 76] },
};
/* The curve of one model, drawn for the first n sizes. Sizes are spaced evenly because they double. */
const curve44 = (key, n) => {
    const c = curves44[key];
    const pts = (a) => a.slice(0, n).map((v, i) => [i + 1, v]);
    return chartHTML({
        w: 560, h: 300, x: [0.5, 5.5], y: [0, 140], ylabel: "RMSE in EUR: " + c.name, xlabel: "training rows: 30, 60, 120, 240, 480",
        yticks: [0, 30, 60, 90, 120], hlines: [{ y: 60, s: "e-done" }], caps: [{ x: 0.6, y: 14, text: "green dashes: noise floor 60" }],
        curves: n > 1 ? [{ pts: pts(c.train), s: "e-thread", dash: true }, { pts: pts(c.valid), s: "e-act" }] : [],
        points: pts(c.train).map(([x, y]) => ({ x, y, s: "n-cmp" })).concat(pts(c.valid).map(([x, y]) => ({ x, y, s: "n-act" }))),
    });
};
const read44 = (key, i) => {
    const c = curves44[key];
    return rowHTML(sizes44[i] + " rows", [{ t: "train " + c.train[i], c: "is-cmp" }, { t: "validation " + c.valid[i], c: "is-act" }, "gap " + (c.valid[i] - c.train[i])]);
};

VIZ["ml44-growing-curve"] = {
    title: "A learning curve grows one training size at a time",
    legend: [["lg-act", "validation"], ["lg-cmp", "training"], ["lg-done", "noise floor"]],
    build() {
        const frames = [{ stage: stackHTML(curve44("forest", 0), rowHTML("plan", ["5 sizes", "5 folds", "25 fits"])), note: "Each size is fitted in 5 folds. Every point is the average RMSE of those 5 fits. We start with the forest." }];
        const notes = [
            "At 30 rows the forest misses new flats by <code>122</code> but its own by only <code>45</code>.",
            "60 rows: validation drops to <code>103</code>. The training error falls a little too.",
            "120 rows: <code>86</code> on validation. The gap is still wide.",
            "240 rows: <code>82</code>. Progress is slower but not over.",
            "480 rows: <code>76</code> against <code>29</code>. A wide gap that is still closing: <b>high variance</b>.",
        ];
        notes.forEach((note, i) => frames.push({ stage: stackHTML(curve44("forest", i + 1), read44("forest", i)), note }));
        frames.push({ stage: stackHTML(curve44("area", 2), read44("area", 1)), note: "Now a line that sees only the area. By 60 rows training and validation have already met, at about <code>113</code>." });
        frames.push({ stage: stackHTML(curve44("area", 5), read44("area", 4)), note: "480 rows: still <code>113</code>, far above the floor. More rows change nothing: <b>high bias</b>." });
        frames.push({ stage: stackHTML(curve44("line", 5), read44("line", 4)), note: "The line with all five columns: <code>61</code> and <code>62</code>. It has reached the floor." });
        frames.push({ stage: stackHTML(curve44("line", 5), chipsHTML(["gap, still falling: add rows", "flat and high: add information", "flat at floor: stop"])), note: "<b>Conclusion.</b> The gap says whether rows help; the height over the floor says whether anything can. The price is 25 fits per curve." });
        return frames;
    },
};

VIZ["ml44-q1-by-hand"] = {
    title: "Fold scores to verdict: forest and line",
    legend: [["lg-act", "being averaged"], ["lg-done", "done"]],
    build() {
        const data = { forest: [[29, 28, 29, 29, 30], [81, 84, 90, 82, 71], [77, 79, 80, 74, 69]], line: [[61, 59, 61, 63, 62], [62, 69, 64, 56, 61], [61, 69, 63, 55, 60]] };
        const names = ["train 480", "valid 240", "valid 480"];
        const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
        const view = (key, shown, active, tail) => stackHTML(
            ...names.map((label, i) => rowHTML(key + " " + label, data[key][i].map((v) => ({ t: String(v), c: i === active ? "is-act" : i < shown ? "is-done" : "" }))
                .concat([i < shown ? { t: "mean " + mean(data[key][i]).toFixed(1), c: "is-done" } : "mean ?"]))),
            chipsHTML(tail));
        const frames = [{ stage: view("forest", 0, -1, ["gap = ?", "gain = ?"]), note: "Two questions per model: how wide is the gap at 480 rows, and how much did doubling the rows gain?" }];
        Object.keys(data).forEach((key) => {
            const [t, a, b] = data[key].map(mean);
            const gap = (b - t).toFixed(1), gain = (a - b).toFixed(1);
            frames.push({ stage: view(key, 1, 0, ["gap = ?", "gain = ?"]), note: `${key}: average training RMSE at 480 rows is <code>${t.toFixed(1)}</code>.` });
            frames.push({ stage: view(key, 2, 1, ["gap = ?", "gain = ?"]), note: `${key}: validation RMSE at 240 rows averages <code>${a.toFixed(1)}</code>.` });
            frames.push({ stage: view(key, 3, 2, ["gap = ?", "gain = ?"]), note: `${key}: validation RMSE at 480 rows averages <code>${b.toFixed(1)}</code>.` });
            frames.push({ stage: view(key, 3, -1, ["gap = " + gap, "gain = " + gain]), note: key === "forest" ? `Gap <code>${gap}</code> and gain <code>${gain}</code>: more rows are worth trying for the forest.` : `Gap <code>${gap}</code> and gain <code>${gain}</code>: the line has nothing left to learn from rows.` });
        });
        frames.push({ stage: rowHTML("validation RMSE", [{ t: "line 61.6", c: "is-done" }, { t: "forest 75.8", c: "is-cmp" }, "floor about 60"]), note: "<b>Conclusion.</b> Rows would help the forest, but the line is already better and at the floor. Ship the line and buy nothing." });
        return frames;
    },
};

VIZ["ml44-q4-slices"] = {
    title: "The same misses, grouped two ways",
    legend: [["lg-act", "current group"], ["lg-done", "near zero"], ["lg-out", "large average miss"]],
    options: [{ value: "true", label: "By real rent" }, { value: "pred", label: "By prediction" }],
    build(opt = "true") {
        const res = opt === "true" ? [-167, 12, 157] : [-4, 2, 2];
        const key = opt === "true" ? "real rent" : "predicted rent";
        const bands = ["cheap", "middle", "dear"];
        const view = (shown, active) => stackHTML(
            rowHTML("group by", [{ t: key, c: "is-cmp" }]),
            chartHTML({
                w: 520, h: 270, x: [0.4, 3.6], y: [-230, 200], ylabel: "average real − predicted, EUR", xlabel: "cheap, middle, dear third", yticks: [-150, 0, 150],
                hlines: [{ y: 0, s: "e-idle" }],
                areas: res.slice(0, shown).map((v, i) => ({ x1: i + 0.75, y1: 0, x2: i + 1.25, y2: v, s: Math.abs(v) > 50 ? "is-out" : "is-done" })),
                points: res.slice(0, shown).map((v, i) => ({ x: i + 1, y: v, s: i === active ? "n-act" : Math.abs(v) > 50 ? "n-out" : "n-done" })),
                caps: res.slice(0, shown).map((v, i) => ({ x: i + 1, y: v < 0 ? v - 36 : v + 18, text: (v > 0 ? "+" : "") + v, anchor: "middle" })),
            }));
        const frames = [{ stage: view(0, -1), note: `600 flats, predicted out of fold from rooms and distance. We sort them into thirds by <b>${key}</b>.` }];
        if (opt === "true") {
            frames.push({ stage: view(1, 0), note: "Cheapest third by real rent: average miss <code>−167</code>. The model says more than the landlord gets." });
            frames.push({ stage: view(2, 1), note: "Middle third: <code>+12</code>, nearly unbiased." });
            frames.push({ stage: view(3, 2), note: "Dearest third: <code>+157</code>. The model says less than the real rent." });
            frames.push({ stage: stackHTML(view(3, -1), chipsHTML(["real rent = estimate + miss"])), note: "The groups were formed from the answer. A flat lands in the cheap group partly because its miss was negative." });
            frames.push({ stage: stackHTML(view(3, -1), chipsHTML(["tilt comes from the grouping"])), note: "<b>Conclusion.</b> Grouping by the real rent builds the tilt into the table. Do not correct the model from this picture." });
        } else {
            frames.push({ stage: view(1, 0), note: "Flats the model calls cheap: average miss <code>−4</code>." });
            frames.push({ stage: view(2, 1), note: "Flats the model calls middle: <code>+2</code>." });
            frames.push({ stage: view(3, 2), note: "Flats the model calls dear: <code>+2</code>." });
            frames.push({ stage: stackHTML(view(3, -1), chipsHTML(["no tilt", "RMSE still 218"])), note: "Each group is right on average, yet single flats are far off: the RMSE is <code>218</code>." });
            frames.push({ stage: stackHTML(view(3, -1), chipsHTML(["missing column: area"])), note: "<b>Conclusion.</b> The model is not tilted, it is uninformed. Add the area; grouping by the prediction costs nothing extra." });
        }
        return frames;
    },
};
    }

    /* ---- 45. Model Interpretation: Permutation Importance, Partial Dependence & SHAP */
    {
/* ---- theory: permutation importance on six flats, model uses only the area */
const P45 = [[30, 2, 700], [45, 5, 780], [50, 1, 950], [62, 6, 900], [70, 3, 1150], [85, 8, 1100]];
const rent45 = (area) => 419 + 9.21 * area;
const mae45 = (rows) => Math.round(rows.reduce((s, r) => s + Math.abs(r[2] - rent45(r[0])), 0) / rows.length);
const shuffled45 = (col, order) => P45.map((row, i) => row.map((v, j) => (j === col ? P45[order[i]][col] : v)));

VIZ["ml45-permute"] = {
    title: "Shuffle one column, score again, compare",
    legend: [["lg-act", "shuffled column"], ["lg-cmp", "predictions"], ["lg-done", "score"]],
    build() {
        const frames = [];
        const show = (rows, col, preds, rows2, note, hot = -1) => {
            const grid = [["area m²", "km", "real rent", "predicted"]].concat(rows.map((r) => [r[0], r[1], r[2], preds ? Math.round(rent45(r[0])) : "?"]));
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
            rows.forEach((r, i) => {
                if (col >= 0) marks[`${i + 1},${col}`] = "is-act";
                if (preds) marks[`${i + 1},3`] = "is-cmp";
                if (i === hot) { marks[`${i + 1},0`] = "is-act"; marks[`${i + 1},3`] = "is-act"; }
            });
            frames.push({ stage: stackHTML(dataGridHTML(grid, marks), rowHTML("mean miss (MAE)", rows2)), note });
        };
        const base = mae45(P45);
        const chip = (label, v, c = "is-done") => ({ t: `${label} ${v}`, c });
        const orderA = [3, 5, 4, 0, 1, 2], orderB = [5, 2, 0, 1, 3, 4], orderK = [2, 0, 5, 4, 1, 3];
        const a = shuffled45(0, orderA), b = shuffled45(0, orderB), k = shuffled45(1, orderK);
        const ma = mae45(a), mb = mae45(b), mk = mae45(k), mean = Math.round((ma - base + mb - base) / 2);
        show(P45, -1, false, ["not scored yet"], "A fitted model: <code>rent = 419 + 9.21 × area</code>. It never reads the distance. Six flats to score it on.");
        show(P45, -1, true, [chip("before:", base)], `Score first. The average miss is <code>${base}</code> EUR.`);
        show(a, 0, false, [chip("before:", base)], "Shuffle the <b>area</b> column. Every flat now carries some other flat's area. Rents stay where they were.");
        show(a, 0, true, [chip("before:", base), chip("area shuffled:", ma, "is-act")], `Predict again with the same model. The average miss jumps to <code>${ma}</code> EUR.`);
        show(b, 0, true, [chip("before:", base), chip("shuffle 1:", ma, ""), chip("shuffle 2:", mb, "is-act")], `One shuffle can be lucky, so repeat. Second shuffle: <code>${mb}</code> EUR.`);
        show(P45, -1, true, [chip("before:", base), chip("area importance:", `+${mean}`)], `Importance of area = average rise in the miss: <code>+${mean}</code> EUR. Then the column is restored.`);
        show(k, 1, false, [chip("before:", base), chip("area importance:", `+${mean}`)], "Now shuffle the <b>distance</b> column instead.");
        show(k, 1, true, [chip("before:", base), chip("distance shuffled:", mk, "is-act")], `The predictions do not move. The miss is still <code>${mk}</code> EUR.`);
        show(P45, -1, true, [chip("area:", `+${mean}`), chip("distance:", `+${mk - base}`)], `<b>Conclusion.</b> Area matters to this model (<code>+${mean}</code>), distance does not (<code>+0</code>). That says nothing about whether distance matters for real rents.`);
        return frames;
    },
};

/* ---- Q1: Shapley values from both joining orders */
const M45 = { "50,8": 800, "90,8": 1100, "50,2": 900, "90,2": 1400 };

VIZ["ml45-q1-shapley"] = {
    title: "Fair shares for the flat (90 m², 2 km)",
    legend: [["lg-act", "taken from this flat"], ["lg-done", "average"]],
    options: [{ value: "hand", label: "Both orders" }, { value: "tree", label: "Check the sum" }],
    build(opt = "hand") {
        const frames = [];
        const keys = Object.keys(M45);
        const value = (known) => keys.reduce((s, k) => s + M45[k.split(",").map((v, i) => (known.includes(i) ? [90, 2][i] : v)).join()], 0) / 4;
        const table = (known) => {
            const rows = [["row", "area m²", "km", "prediction"]];
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
            keys.forEach((k, r) => {
                const mixed = k.split(",").map((v, i) => (known.includes(i) ? String([90, 2][i]) : v));
                rows.push([r + 1, mixed[0], mixed[1], M45[mixed.join()]]);
                known.forEach((i) => { marks[`${r + 1},${i + 1}`] = "is-act"; });
            });
            return dataGridHTML(rows, marks);
        };
        const add = (known, chips, note) => frames.push({
            stage: stackHTML(table(known), rowHTML("average", [{ t: String(value(known)), c: "is-done" }]), rowHTML("gains", chips)),
            note,
        });
        const c = (t, cl = "") => ({ t, c: cl });
        add([], [c("none yet", "is-ghost")], "Nothing is known. Average the model over the four background flats: <code>1050</code>. This is the base value.");
        add([0], [c("area first +200", "is-act")], "Order 1: area joins. Write 90 into every row and average again: <code>1250</code>. Area gained <code>200</code>.");
        add([0, 1], [c("area first +200"), c("then distance +150", "is-act")], "Then distance joins: every row is now this flat, <code>1400</code>. Distance gained <code>150</code>.");
        add([], [c("order 1: area 200, distance 150")], "Start again from <code>1050</code> for the second order.");
        add([1], [c("distance first +100", "is-act")], "Order 2: distance joins first. Write 2 km into every row: <code>1150</code>. Distance gained <code>100</code>.");
        add([0, 1], [c("distance first +100"), c("then area +250", "is-act")], "Then area joins: <code>1400</code>. Area gained <code>250</code>, more than before, because the flat is already central.");
        if (opt === "tree") {
            add([0, 1], [c("area 225", "is-done"), c("distance 125", "is-done")], "<code>TreeExplainer</code> returns the same shares: <code>[225, 125]</code> with base value <code>1050</code>.");
            add([], [c("1050 + 225 + 125 = 1400", "is-done")], "<b>Conclusion.</b> The shares always add up from the base value to the prediction. They depend on the background rows you chose.");
        } else {
            add([0, 1], [c("area (200 + 250) / 2 = 225", "is-done")], "Average area's two gains: <code>225</code>.");
            add([0, 1], [c("area 225", "is-done"), c("distance (150 + 100) / 2 = 125", "is-done")], "Average distance's two gains: <code>125</code>.");
            add([], [c("1050 + 225 + 125 = 1400", "is-done")], "<b>Conclusion.</b> The shares add up exactly. With <code>n</code> features there are <code>2ⁿ</code> groups to evaluate, so real tools use shortcuts.");
        }
        return frames;
    },
};

/* ---- Q2: ICE lines appear one by one, then their average */
VIZ["ml45-q2-ice"] = {
    title: "Four ICE lines and their average",
    legend: [["lg-act", "line being drawn"], ["lg-done", "PD: the average"]],
    build() {
        const frames = [];
        const flats = [[50, 1], [62, 6], [70, 3], [85, 8]];
        const grid = [50, 70, 90];
        const ice = flats.map(([, km]) => grid.map((a) => 400 + 8 * a + (km <= 3 ? 4 * a : 0)));
        const pd = grid.map((_, j) => ice.reduce((s, r) => s + r[j], 0) / 4);
        const pts = (ys, k = 3) => grid.slice(0, k).map((a, j) => [a, ys[j]]);
        const draw = (done, cur, curPts, avg, note, chips) => {
            const curves = [];
            done.forEach((i) => curves.push({ pts: pts(ice[i]), s: "e-idle" }));
            const points = [];
            if (cur >= 0) {
                if (curPts > 1) curves.push({ pts: pts(ice[cur], curPts), s: "e-act" });
                pts(ice[cur], curPts).forEach(([x, y]) => points.push({ x, y, s: "n-act", r: 5 }));
            }
            if (avg > 1) curves.push({ pts: pts(pd, avg), s: "e-done" });
            if (avg > 0) pts(pd, avg).forEach(([x, y]) => points.push({ x, y, s: "n-done", r: 6 }));
            const chart = chartHTML({ x: [45, 100], y: [700, 1600], xlabel: "area written into the flat (m²)", ylabel: "predicted rent (EUR)",
                xticks: grid, yticks: [800, 1000, 1200, 1400], curves, points,
                caps: done.length === 4 ? [{ x: 91, y: 1480, text: "central" }, { x: 91, y: 1120, text: "not central" }] : [] });
            frames.push({ stage: stackHTML(chart, rowHTML("values", chips)), note });
        };
        const nums = (ys) => ys.map(String);
        draw([], -1, 0, 0, "Grid: 50, 70 and 90 m². Each flat keeps its own distance.", ["no predictions yet"]);
        draw([], 0, 1, 0, "Flat 1 (1 km, central): write 50 m² into it and predict <code>1000</code>.", ["1000"]);
        draw([], 0, 3, 0, "Finish flat 1 with 70 and 90 m². Its line climbs <code>12</code> EUR per m².", nums(ice[0]));
        draw([0], 1, 3, 0, "Flat 2 is 6 km out: <code>800, 960, 1120</code>. Slope <code>8</code>.", nums(ice[1]));
        draw([0, 1], 2, 3, 0, "Flat 3 is 3 km out, so it counts as central. Same line as flat 1.", nums(ice[2]));
        draw([0, 1, 2], 3, 3, 0, "Flat 4 is 8 km out. Same line as flat 2.", nums(ice[3]));
        draw([0, 1, 2, 3], -1, 0, 1, "PD at 50 m² is the average of the four values: <code>900</code>.", ["(1000 + 800 + 1000 + 800) / 4 = 900"]);
        draw([0, 1, 2, 3], -1, 0, 2, "At 70 m² the average is <code>1100</code>.", ["900", "1100"]);
        draw([0, 1, 2, 3], -1, 0, 3, "At 90 m² it is <code>1300</code>. The PD line rises <code>10</code> EUR per m².", nums(pd));
        draw([0, 1, 2, 3], -1, 0, 3.5, "<b>Conclusion.</b> No flat has slope 10: the lines split into 12 and 8. PD shows the average; ICE shows the interaction.", ["PD slope 10", "ICE slopes 12 and 8"]);
        return frames;
    },
};

/* ---- Q3: two copies of the area share the credit */
VIZ["ml45-q3-twins"] = {
    title: "Two copies of the area, one piece of information",
    legend: [["lg-act", "shuffled now"], ["lg-done", "measured drop in R²"]],
    options: [{ value: "one", label: "One at a time" }, { value: "group", label: "Shuffled together" }],
    build(opt = "one") {
        const frames = [];
        const draw = (bars, hot, note) => {
            let s = capHTML(14, 22, "drop in test R² when shuffled", "start");
            bars.forEach(([label, v], i) => {
                const y = 46 + i * 46;
                s += capHTML(14, y + 18, label, "start");
                s += rectSVG(150, y, 330, 28, hot.includes(i) ? "is-act" : "");
                if (v !== null) s += rectSVG(150, y, Math.round((v / 1.8) * 330), 28, "is-done") + capHTML(496, y + 18, v.toFixed(2), "start");
                else s += capHTML(496, y + 18, "not measured", "start");
            });
            frames.push({ stage: svgHTML(590, 46 + bars.length * 46 + 6, s), note });
        };
        const solo = [["area_m2", 1.67]];
        const two = (a, b) => [["area_m2", a], ["area_sqft", b]];
        draw([["area_m2", null]], [], "The forest has one area column. Test R² is <code>0.917</code>.");
        draw([["area_m2", null]], [0], "Shuffle <code>area_m2</code>. The model has no other way to know the size.");
        draw(solo, [], "R² falls by <code>1.67</code> on average over 30 shuffles.");
        draw(two(null, null), [1], "Add <code>area_sqft</code>, the same area in another unit, and refit. Test R² stays about the same: <code>0.916</code>.");
        if (opt === "one") {
            draw(two(null, null), [0], "Shuffle only <code>area_m2</code>. Trees that split on <code>area_sqft</code> still see the true size.");
            draw(two(0.37, null), [], "The drop is only <code>0.37</code>.");
            draw(two(0.37, null), [1], "Shuffle only <code>area_sqft</code>. Now <code>area_m2</code> covers for it.");
            draw(two(0.37, 0.48), [], "The drop is <code>0.48</code>. Both columns look far weaker than area did alone.");
            draw(two(0.37, 0.48), [0, 1], "<b>Conclusion.</b> <code>0.37</code> and <code>0.48</code> do not add up to what the model gets from area. Correlated columns hide each other: check for groups first.");
        } else {
            draw(two(null, null), [0, 1], "Draw one new row order and apply it to <b>both</b> columns. No copy is left to read the size from.");
            draw([["area group", null]], [0], "Treat the two columns as one feature and score the model on the shuffled rows.");
            draw([["area group", 1.65]], [], "The drop is <code>1.65</code>, close to the <code>1.67</code> area had on its own.");
            draw([["area group", 1.65], ["(area alone)", 1.67]], [], "<b>Conclusion.</b> Shuffling a group restores the credit. The price: you must decide which columns belong together.");
        }
        return frames;
    },
};
    }

    /* ---- 46. Clustering Beyond k-Means */
    {
const NAMES = "ABCDEFGHIJK";
const DB = [[6, 3], [7, 3], [6, 4], [7, 4], [8, 4], [11, 7], [12, 7], [11, 8], [12, 8], [13, 9], [9, 11]];
const dbChart = (state, extra = []) => chartHTML({
    w: 520, h: 320, x: [5, 14], y: [2, 12], xlabel: "budget in 100 EUR", ylabel: "area in 10 m2",
    xticks: [6, 8, 10, 12, 14], yticks: [3, 5, 7, 9, 11],
    points: DB.map(([x, y], i) => ({ x, y, s: state[i] || "n-idle", label: NAMES[i], r: 7 })),
    caps: extra,
});

VIZ["ml46-q1-dbscan"] = {
    title: "DBSCAN on eleven renters: eps = 1.5, min_samples = 4",
    legend: [["lg-act", "being expanded"], ["lg-done", "group 0"], ["lg-cmp", "group 1"], ["lg-out", "noise"]],
    build() {
        const near = DB.map(([a, b]) => DB.map((_, j) => j).filter((j) => Math.hypot(a - DB[j][0], b - DB[j][1]) <= 1.5));
        const state = {};
        const tags = () => chipsHTML(DB.map((_, i) => `${NAMES[i]}:${near[i].length}`), Object.fromEntries(near.map((n, i) => [i, n.length >= 4 ? "is-done" : "is-dim"])));
        const frames = [];
        const push = (note, s = state) => frames.push({ stage: stackHTML(dbChart(s), tags()), note });
        frames.push({ stage: dbChart({}), note: "Eleven renters, no labels and no <code>k</code>. A point needs <code>4</code> points within <code>1.5</code>, itself included, to be a core point." });
        push("Count the neighbours of every point. Eight points reach 4 or more, so they are <b>core</b>. E has 3, J has 2, K has 1.");
        const spread = (start, cls, label) => {
            state[start] = "n-act";
            push(`<code>${NAMES[start]}</code> is an unused core point, so it opens <b>group ${label}</b>.`);
            const stack = [start], seen = new Set([start]);
            while (stack.length) {
                const i = stack.shift();
                const added = near[i].filter((j) => !seen.has(j));
                if (!added.length) continue;
                added.forEach((j) => { seen.add(j); state[j] = "n-act"; if (near[j].length >= 4) stack.push(j); });
                state[i] = cls;
                const names = added.map((j) => NAMES[j]).join(", ");
                const borders = added.filter((j) => near[j].length < 4).map((j) => NAMES[j]);
                push(`Core point <code>${NAMES[i]}</code> pulls in <code>${names}</code>.` + (borders.length ? ` <code>${borders.join(", ")}</code> is a <b>border</b> point: it joins but cannot pull others in.` : ""));
            }
            seen.forEach((j) => { state[j] = cls; });
            push(`Group ${label} is finished: nobody new is within reach of a core point.`);
        };
        spread(0, "n-done", 0);
        spread(5, "n-cmp", 1);
        state[10] = "n-out";
        push("<code>K</code> is within <code>1.5</code> of no core point. It is <b>noise</b>, label <code>-1</code>.");
        frames.push({ stage: stackHTML(dbChart(state), tags(), rowHTML("result", [{ t: "group 0: A B C D E", c: "is-done" }, { t: "group 1: F G H I J", c: "is-cmp" }, { t: "noise: K", c: "is-out" }])), note: "<b>Conclusion.</b> Two groups, two border points (E, J), one noise point. No <code>k</code> was needed, but the answer depends on <code>eps</code> and <code>min_samples</code>." });
        return frames;
    },
};

const SIX = [[6, 3], [7, 3], [11, 5], [10, 6], [14, 9], [13, 10]];
VIZ["ml46-merge"] = {
    title: "Ward merges six renters and draws the tree",
    legend: [["lg-act", "merging now"], ["lg-done", "merged earlier"], ["lg-act", "cut line"]],
    build() {
        // [members of the first branch, members of the second, height]
        const merges = [[[0], [1], "1.0"], [[2], [3], "1.41"], [[4], [5], "1.41"], [[0, 1], [2, 3], "6.67"], [[4, 5], [0, 1, 2, 3], "11.84"]];
        const tree = (done, cut) => {
            const lx = (i) => 70 + i * 80, ly = (h) => 170 - h * 12.5;
            const top = SIX.map((_, i) => ({ x: lx(i), h: 0 }));
            let body = "";
            merges.slice(0, done).forEach(([a, b, h], m) => {
                const na = top[a[0]], nb = top[b[0]];
                const cls = m === done - 1 && !cut ? "e-act" : "e-done";
                body += `<polyline points="${na.x},${ly(na.h)} ${na.x},${ly(h)} ${nb.x},${ly(h)} ${nb.x},${ly(nb.h)}" class="${cls}"/>`;
                body += capHTML((na.x + nb.x) / 2 - 6, ly(h) - 4, h, "end");
                const node = { x: (na.x + nb.x) / 2, h };
                [...a, ...b].forEach((i) => { top[i] = node; });
            });
            SIX.forEach((_, i) => { body += capHTML(lx(i), 188, NAMES[i]); });
            if (cut) body += `<line x1="40" y1="${ly(4)}" x2="510" y2="${ly(4)}" class="e-act" stroke-dasharray="6 5"/>` + capHTML(508, ly(4) - 5, "cut at 4", "end");
            return svgHTML(520, 196, body);
        };
        const points = (done, cut) => {
            const s = {};
            merges.slice(0, done).forEach(([a, b], m) => [...a, ...b].forEach((i) => { s[i] = m === done - 1 ? "n-act" : "n-done"; }));
            return chartHTML({
                w: 520, h: 230, x: [5, 15], y: [2, 11], xlabel: "budget in 100 EUR", ylabel: "area in 10 m2",
                xticks: [6, 8, 10, 12, 14], yticks: [3, 6, 9],
                points: SIX.map(([x, y], i) => ({ x, y, s: cut ? ["n-done", "n-cmp", "n-act"][Math.floor(i / 2)] : s[i] || "n-idle", label: NAMES[i] })),
            });
        };
        const stage = (done, cut = false) => stackHTML(points(done, cut), tree(done, cut));
        const notes = [
            "Six renters. Each one starts as its own group, so there are <code>6</code> groups.",
            "The closest pair is A and B, distance <code>1.0</code>. They merge. The tree gets a joint at height 1.0.",
            "C and D merge at <code>1.41</code>.",
            "E and F merge at <code>1.41</code> too. Three groups remain, all tight pairs.",
            "Ward now merges {A,B} with {C,D} at <code>6.67</code>: a much bigger jump than before.",
            "The last merge joins everything at <code>11.84</code>. The tree is complete.",
        ];
        const frames = notes.map((note, k) => ({ stage: stage(k), note }));
        frames.push({ stage: stage(5, true), note: "Draw a line at height <code>4</code>. It crosses three branches, so the cut gives <code>3</code> groups: {A,B}, {C,D}, {E,F}." });
        frames.push({ stage: stackHTML(points(5, true), tree(5, true), rowHTML("groups", [{ t: "A B", c: "is-done" }, { t: "C D", c: "is-cmp" }, { t: "E F", c: "is-act" }])), note: "<b>Conclusion.</b> One fit gives every number of groups; the cut chooses. A merge is never undone, and large tables without <code>connectivity</code> are costly." });
        return frames;
    },
};

const RENTS = [7.0, 7.9, 8.9, 10.0, 11.2, 12.5];
VIZ["ml46-q2-linkage"] = {
    title: "Merging six rents (in 100 EUR) with two linkage rules",
    legend: [["lg-act", "merged now"], ["lg-done", "group 1"], ["lg-cmp", "group 2"]],
    options: [{ value: "single", label: "single linkage" }, { value: "complete", label: "complete linkage" }],
    build(opt = "single") {
        const pick = opt === "single" ? Math.min : Math.max;
        const word = opt === "single" ? "closest" : "farthest";
        const dist = (a, b) => pick(...a.flatMap((i) => b.map((j) => Math.abs(RENTS[i] - RENTS[j]))));
        const pairs = (groups) => {
            const out = [];
            groups.forEach((a, i) => groups.slice(i + 1).forEach((b) => out.push({ a, b, d: dist(a, b) })));
            return out.sort((p, q) => p.d - q.d);
        };
        const name = (g) => g.map((i) => RENTS[i].toFixed(1)).join(" ");
        let groups = RENTS.map((_, i) => [i]);
        const draw = (marks, list) => stackHTML(
            rowHTML("groups", groups.map((g, i) => ({ t: name(g), c: marks[i] || "" }))),
            rowHTML("next", list.length ? list.slice(0, 3).map((p, i) => ({ t: `${name(p.a)} + ${name(p.b)} = ${p.d.toFixed(1)}`, c: i === 0 ? "is-act" : "" })) : ["stop: 2 groups"]),
        );
        const frames = [{ stage: draw({}, []).replace("stop: 2 groups", `distance = ${word} pair`), note: `Six rents. The distance between two groups is the gap of their <b>${word}</b> pair.` }];
        while (groups.length > 2) {
            const list = pairs(groups);
            const { a, b, d } = list[0];
            frames.push({ stage: draw({ [groups.indexOf(a)]: "is-act", [groups.indexOf(b)]: "is-act" }, list), note: `The smallest distance is <code>${d.toFixed(1)}</code>, between <code>${name(a)}</code> and <code>${name(b)}</code>.` });
            const merged = [...a, ...b].sort((x, y) => x - y);
            groups = groups.filter((g) => g !== a && g !== b).concat([merged]).sort((x, y) => x[0] - y[0]);
            frames.push({ stage: draw({ [groups.indexOf(merged)]: "is-act" }, groups.length > 2 ? pairs(groups) : []), note: `Merged into <code>${name(merged)}</code>. <code>${groups.length}</code> groups remain.` });
        }
        const last = opt === "single"
            ? "<b>Conclusion.</b> Single linkage chains along the small gaps and leaves <code>12.5</code> alone: 5 and 1."
            : "<b>Conclusion.</b> Complete linkage keeps groups narrow: 4 and 2. The data has no natural break, so the rule decides.";
        frames.push({ stage: draw({ 0: "is-done", 1: "is-cmp" }, []), note: last });
        return frames;
    },
};

// The 180 flats of question 3, as x*100, y*100
const PTS = [3,-3,16,3,-13,9,33,24,-18,-32,-16,1,-58,-5,-31,-18,-14,-8,10,26,-3,34,-17,9,23,2,-19,-23,-11,6,-25,-5,-4,14,5,9,-16,-3,20,37,-31,38,34,20,7,-8,36,49,45,33,9,-30,0,16,-32,10,11,17,-30,-17,-11,-29,43,-12,8,-6,40,33,16,-55,1,17,25,-15,46,-33,-17,23,1,50,5,-16,-9,-27,-32,16,15,32,-19,42,-7,39,-11,-18,6,26,4,-15,-34,-35,13,25,-4,-27,22,-32,-18,16,-56,10,-15,3,-2,5,17,-19,36,18,21,29,180,21,162,-36,157,-19,124,6,146,-26,134,7,169,33,160,26,195,29,101,31,168,11,169,10,168,-9,112,-3,140,27,153,2,139,-13,160,-37,168,-3,130,-60,173,-7,147,-6,205,-1,162,-37,201,23,187,1,183,9,175,-4,123,26,112,-6,155,-26,175,-5,149,13,148,35,169,-12,111,-33,187,-1,153,41,128,-15,148,15,143,-15,120,18,180,-12,164,-32,148,34,163,58,140,15,155,14,160,-14,138,77,158,-50,144,17,147,34,185,-4,148,-25,143,-37,190,40,129,-30,116,-24,82,-29,969,355,911,336,1029,426,750,732,758,241,826,395,939,280,905,511,713,421,692,705,708,341,661,355,799,500,721,376,616,292,1158,535,698,226,673,397,805,303,633,585,859,351,771,331,418,415,661,270,717,495,648,214,883,498,675,473,762,439,636,508,956,483,873,-90,834,397,781,318,807,454,766,340,960,256,934,423,695,362,680,488,845,328,657,439,924,385,854,351,809,362,838,204,884,370,847,356,842,261,955,179,665,431,990,436,768,215,775,397,1020,481,601,663,749,286,992,394,752,428,910,529];
const NOISE = [109, 119];
const FLATS = Array.from({ length: PTS.length / 2 }, (_, i) => [PTS[2 * i] / 100, PTS[2 * i + 1] / 100]);
const dbscan = (eps, minN = 5) => {
    const near = FLATS.map(([a, b]) => FLATS.map((_, j) => j).filter((j) => Math.hypot(a - FLATS[j][0], b - FLATS[j][1]) <= eps));
    const lab = FLATS.map(() => -1);
    let group = 0;
    FLATS.forEach((_, s) => {
        if (near[s].length < minN || lab[s] !== -1) return;
        lab[s] = group;
        const stack = [s];
        while (stack.length) {
            for (const j of near[stack.pop()]) {
                if (lab[j] !== -1) continue;
                lab[j] = group;
                if (near[j].length >= minN) stack.push(j);
            }
        }
        group += 1;
    });
    return lab;
};
const flatChart = (lab) => chartHTML({
    w: 560, h: 320, x: [-1, 12], y: [-1.5, 8], xlabel: "km east", ylabel: "km north",
    xticks: [0, 2, 4, 6, 8, 10, 12], yticks: [0, 2, 4, 6, 8],
    points: FLATS.map(([x, y], i) => ({ x, y, r: 3.5, s: lab === null ? "n-idle" : lab[i] < 0 ? "n-out" : ["n-done", "n-cmp", "n-act"][lab[i] % 3] })),
});

VIZ["ml46-q3-eps"] = {
    title: "Turning eps on two dense areas and one thin suburb",
    legend: [["lg-done", "group"], ["lg-cmp", "group"], ["lg-act", "group"], ["lg-out", "noise"]],
    build() {
        const frames = [{ stage: flatChart(null), note: "180 flats: two dense neighbourhoods on the left, a thin suburb on the right. We want <code>3</code> groups." }];
        const say = {
            0.2: "Too small: the whole suburb is noise, and some dense flats drop out too.",
            0.35: "The dense pair is separate, but <code>55</code> of the 60 suburb flats are noise.",
            0.5: "Three labels, but the wrong three: the dense pair has <b>merged</b> and the suburb is split in pieces.",
            0.65: "The pair stays merged. More suburb flats join.",
            0.8: "The suburb is mostly one group, but the dense pair is still one group.",
            1.0: "A wider radius only removes a little more noise. It can never split the pair again.",
        };
        [0.2, 0.35, 0.5, 0.65, 0.8, 1.0].forEach((eps) => {
            const lab = dbscan(eps);
            const groups = new Set(lab.filter((l) => l >= 0)).size;
            frames.push({ stage: flatChart(lab), note: `<code>eps = ${eps}</code>: ${groups} groups, ${lab.filter((l) => l < 0).length} noise. ${say[eps]}` });
        });
        // Labels from HDBSCAN(min_cluster_size=15): one group per area, two flats left as noise
        const h = FLATS.map((_, i) => (i === NOISE[0] || i === NOISE[1] ? -1 : Math.floor(i / 60)));
        frames.push({ stage: flatChart(h), note: "<code>HDBSCAN(min_cluster_size=15)</code> looks at all radii at once: groups of <code>58</code>, <code>60</code> and <code>60</code>, and <code>2</code> noise." });
        frames.push({ stage: stackHTML(flatChart(h), rowHTML("answer", [{ t: "one eps: always one short", c: "is-out" }, { t: "HDBSCAN: all three", c: "is-done" }])), note: "<b>Conclusion.</b> One radius means one density. HDBSCAN varies it, at the price of more computing and another setting to choose." });
        return frames;
    },
};
    }

    /* ---- 47. Gaussian Mixtures, EM & Density Estimation */
    {
const bell = (t, m, v) => Math.exp(-((t - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);
const RENTS = [7, 7.8, 9, 9.5, 11, 11.5, 14.5, 15];   // hundreds of EUR
const emStart = { w: [0.5, 0.5], mu: [8, 12], v: [4, 4] };
const eStep = (m) => {
    let ll = 0;
    const r = RENTS.map((t) => {
        const a = m.w[0] * bell(t, m.mu[0], m.v[0]), b = m.w[1] * bell(t, m.mu[1], m.v[1]);
        ll += Math.log(a + b);
        return [a / (a + b), b / (a + b), a, b];
    });
    return { r, ll };
};
const mStep = (r) => {
    const N = [0, 1].map((k) => r.reduce((s, q) => s + q[k], 0));
    const mu = [0, 1].map((k) => RENTS.reduce((s, t, i) => s + r[i][k] * t, 0) / N[k]);
    const v = [0, 1].map((k) => RENTS.reduce((s, t, i) => s + r[i][k] * (t - mu[k]) ** 2, 0) / N[k]);
    return { N, mu, v, w: N.map((n) => n / RENTS.length) };
};
const pair = (a, d = 2) => `${a[0].toFixed(d)} / ${a[1].toFixed(d)}`;
const emChart = (m, r) => chartHTML({
    w: 600, h: 300, x: [4, 18], y: [0, 0.2], xlabel: "rent in hundreds of EUR", ylabel: "weight × density",
    xticks: [5, 7, 9, 11, 13, 15, 17], yticks: [0, 0.05, 0.1, 0.15],
    curves: [0, 1].map((k) => ({ f: (t) => m.w[k] * bell(t, m.mu[k], m.v[k]), s: k ? "e-done" : "e-act" })),
    vlines: [{ x: m.mu[0], label: "mean A" }, { x: m.mu[1], label: "mean B" }],
    points: RENTS.map((t, i) => ({ x: t, y: 0.006, r: 7, s: !r ? "n-idle" : r[i][0] > 0.9 ? "n-act" : r[i][0] < 0.1 ? "n-done" : "n-cmp" })),
});

const shares = (chart, r, state) => stackHTML(chart, rowHTML("share of A", RENTS.map((t, i) => ({ t: `${t}: ${r ? Math.round(r[i][0] * 100) + "%" : "?"}`, c: state }))));

VIZ["ml47-em-rounds"] = {
    title: "EM fits two bells to eight rents",
    legend: [["lg-act", "component A"], ["lg-done", "component B"], ["lg-cmp", "shared (10% to 90%)"]],
    build() {
        const frames = [];
        let m = { ...emStart }, e = eStep(m);
        frames.push({ stage: shares(emChart(m), null, ""), note: `Start with two guessed bells: means <code>${pair(m.mu, 0)}</code>, variances <code>4 / 4</code>, weights <code>0.5 / 0.5</code>. Log likelihood <code>${e.ll.toFixed(2)}</code>.` });
        for (let i = 1; i <= 3; i++) {
            e = eStep(m);
            frames.push({ stage: shares(emChart(m, e.r), e.r, "is-act"), note: `<b>E step ${i}.</b> Bells stay, dots are shared out. The rent 9.5 belongs <code>${Math.round(e.r[3][0] * 100)}%</code> to A.` });
            m = mStep(e.r);
            frames.push({ stage: shares(emChart(m, e.r), e.r, ""), note: `<b>M step ${i}.</b> Shares stay, bells move. Means <code>${pair(m.mu)}</code>, variances <code>${pair(m.v)}</code>. Log likelihood <code>${eStep(m).ll.toFixed(2)}</code>.` });
        }
        for (let i = 4; i <= 80; i++) {
            m = mStep(eStep(m).r);
            if (i === 10 || i === 30 || i === 80) {
                e = eStep(m);
                frames.push({ stage: shares(emChart(m, e.r), e.r, "is-done"), note: `After <code>${i}</code> rounds: means <code>${pair(m.mu)}</code>, weights <code>${pair(m.w)}</code>, log likelihood <code>${e.ll.toFixed(3)}</code>.` });
            }
        }
        frames.push({ stage: stackHTML(shares(emChart(m, e.r), e.r, "is-done"), rowHTML("end", [{ t: "local optimum", c: "is-cmp" }])),
            note: "<b>Conclusion.</b> The likelihood rose every round and then went flat. The answer stays soft in the middle. A different start could end somewhere else." });
        return frames;
    },
};

VIZ["ml47-q1-round"] = {
    title: "One EM round, filled in row by row",
    legend: [["lg-act", "being computed"], ["lg-done", "finished"]],
    build() {
        const e = eStep(emStart), m = mStep(e.r);
        const table = (upto, act) => {
            const rows = [["rent x", "0.5 × bell A", "0.5 × bell B", "share A", "share B"]];
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "0,4": "is-head" };
            RENTS.forEach((t, i) => {
                const q = e.r[i];
                rows.push(i <= upto ? [String(t), q[2].toFixed(4), q[3].toFixed(4), q[0].toFixed(3), q[1].toFixed(3)] : [String(t), "?", "?", "?", "?"]);
                if (i <= upto) for (let c = 1; c < 5; c++) marks[`${i + 1},${c}`] = i === act ? "is-act" : "is-done";
            });
            return dataGridHTML(rows, marks);
        };
        const frames = [{ stage: table(-1, -1), note: "Bells: A has mean <code>8</code>, B has mean <code>12</code>, both variance <code>4</code>, weight <code>0.5</code>. The E step fills one row per rent." }];
        RENTS.forEach((t, i) => frames.push({ stage: table(i, i), note: `Rent <code>${t}</code>: divide each height by their sum. A gets <code>${e.r[i][0].toFixed(3)}</code>, B gets <code>${e.r[i][1].toFixed(3)}</code>.` }));
        const res = (rows) => stackHTML(table(7, -1), ...rows);
        const N = rowHTML("N (column sums)", [{ t: `A ${m.N[0].toFixed(3)}`, c: "is-act" }, { t: `B ${m.N[1].toFixed(3)}`, c: "is-act" }]);
        const mu = rowHTML("new means", [`A ${m.mu[0].toFixed(3)}`, `B ${m.mu[1].toFixed(3)}`]);
        const vw = [rowHTML("new variances", [`A ${m.v[0].toFixed(3)}`, `B ${m.v[1].toFixed(3)}`]), rowHTML("new weights", [`A ${m.w[0].toFixed(3)}`, `B ${m.w[1].toFixed(3)}`])];
        frames.push({ stage: res([N]), note: "<b>M step.</b> Add up each share column. That sum is how many flats the component holds. The two sums add to <code>8</code>." });
        frames.push({ stage: res([N, mu]), note: `New mean A = Σ share × rent / N = <code>${m.mu[0].toFixed(3)}</code>. B moves to <code>${m.mu[1].toFixed(3)}</code>.` });
        frames.push({ stage: res([N, mu, ...vw]), note: "Variances are weighted averages of squared distances to the <b>new</b> means. Weights are <code>N / 8</code>." });
        frames.push({ stage: res([N, mu, ...vw, rowHTML("log likelihood", [{ t: `before ${e.ll.toFixed(2)}`, c: "is-out" }, { t: `after ${eStep(m).ll.toFixed(2)}`, c: "is-done" }])]), note: "<b>Conclusion.</b> One round raised the log likelihood. Each formula is a plain average, weighted by the shares. More rounds keep refining the same numbers." });
        return frames;
    },
};

const KS = [1, 2, 3, 4, 5, 6];
const SCORE = [-7.2617, -6.8021, -6.6623, -6.6569, -6.6518, -6.6455];
const PARAMS = [2, 5, 8, 11, 14, 17];
const FIT = SCORE.map((s) => -2 * 150 * s);
const PRICE = PARAMS.map((p) => p * Math.log(150));
const BIC = FIT.map((f, i) => f + PRICE[i]);

VIZ["ml47-q2-bic"] = {
    title: "Fit part, price part and BIC for 1 to 6 components",
    legend: [["lg-act", "current k"], ["lg-done", "lowest BIC"], ["lg-cmp", "fit part alone"]],
    build() {
        const chart = (n, best) => chartHTML({
            w: 560, h: 300, x: [0.5, 6.5], y: [1950, 2210], xlabel: "number of components k", ylabel: "lower is better",
            xticks: KS, yticks: [2000, 2050, 2100, 2150],
            curves: n > 1 ? [{ pts: KS.slice(0, n).map((k, i) => [k, FIT[i]]), s: "e-idle", dash: true }, { pts: KS.slice(0, n).map((k, i) => [k, BIC[i]]), s: "e-act" }] : [],
            points: KS.slice(0, n).flatMap((k, i) => [
                { x: k, y: FIT[i], r: 5, s: "n-cmp" },
                { x: k, y: BIC[i], r: 7, s: best && k === 3 ? "n-done" : !best && i === n - 1 ? "n-act" : "n-idle" },
            ]),
            caps: best ? [{ x: 3, y: 2022, text: "lowest BIC", anchor: "middle" }] : [],
        });
        const frames = [{ stage: chart(0), note: "150 budgets. For each k we plot two values: the fit part <code>−2 × log likelihood</code> and BIC, which adds <code>p × log(150)</code>." }];
        KS.forEach((k, i) => frames.push({ stage: chart(i + 1), note: `k = <code>${k}</code>: fit part <code>${Math.round(FIT[i])}</code> + price of ${PARAMS[i]} parameters <code>${Math.round(PRICE[i])}</code> = BIC <code>${Math.round(BIC[i])}</code>.` }));
        frames.push({ stage: chart(6, true), note: "The fit part keeps falling, but after k = 3 it gains only a little. The price keeps rising at the same pace." });
        frames.push({ stage: stackHTML(chart(6, true), rowHTML("choose", [{ t: "likelihood alone: k = 6", c: "is-out" }, { t: "BIC: k = 3", c: "is-done" }])), note: "<b>Conclusion.</b> The likelihood alone always asks for more. BIC stops at 3. Check that the three groups make sense before acting on them." });
        return frames;
    },
};

const BUDGETS = [1384.1,1193.3,606.3,1068.1,1340.2,460.2,1003.5,1081.1,543.4,1100.6,1045.2,1034.2,509.6,1330.4,586.2,1099.1,1357.9,1441.9,588.8,636.4,1098.5,1435.2,1060.6,1397.2,1366.8,1379.3,1209.8,1067.8,1359.4,1411.5,1318.1,1093.7,662.9,1387.7,985.0,700.9,587.7,648.7,516.0,1435.5,1374.0,1030.1,1415.1,1467.2,1123.4,589.2,1154.7,1182.4,1422.3,568.9,556.6,539.9,1364.7,592.2,1505.8,1105.7,1069.1,1198.5,582.5,611.0,653.0,1103.4,1440.4,1099.5,1064.5,491.7,1558.0,614.2,514.2,1373.6,1506.7,597.7,1372.5,562.0,1022.4,1309.7,1202.2,586.8,1051.4,604.2,1331.6,1415.0,1131.8,598.3,457.5,1027.0,1305.3,578.7,1298.9,1536.7,1061.1,516.9,1146.8,583.5,1263.7,1407.7,556.3,492.9,1342.1,952.3,1292.9,1372.8,1095.7,673.6,555.1,1403.9,537.7,556.2,962.2,1367.9,1504.9,1082.4,1156.4,562.3,1468.9,607.4,602.5,1241.8,994.1,1477.8,611.5,1167.7,1078.9,1449.4,1489.6,1053.0,1345.1,567.6,1098.4,981.8,609.2,646.7,466.9,1055.8,1128.5,600.1,1315.1,1319.4,1231.5,1432.5,451.0,1381.9,1176.6,1082.8,544.4,1423.6,1126.5,1322.4,1160.3,648.3];
const kdeAt = (h, t, data = BUDGETS) => data.reduce((s, x) => s + bell(t, x, h * h), 0) / BUDGETS.length;
const kdeChart = (h, data = BUDGETS, ymax = 0.0024) => chartHTML({
    w: 580, h: 280, x: [300, 1700], y: [-0.0001, ymax], xlabel: "budget in EUR", ylabel: "density", xticks: [400, 600, 800, 1000, 1200, 1400, 1600],
    curves: h ? [{ pts: Array.from({ length: 1401 }, (_, i) => [300 + i, Math.min(kdeAt(h, 300 + i, data), ymax)]), s: "e-act" }] : [],
    points: data.map((x) => ({ x, y: 0, r: 3, s: "n-cmp" })),
});

VIZ["ml47-q4-bandwidth"] = {
    title: "Kernel density estimate of the budgets",
    legend: [["lg-cmp", "renters"], ["lg-act", "density curve"]],
    options: [{ value: "scott", label: "bandwidth=\"scott\"" }, { value: "cv", label: "Held-out choice" }],
    build(opt = "scott") {
        const frames = [];
        const chips = (items) => rowHTML("check", items);
        if (opt === "scott") {
            const h = Math.pow(150, -0.2);
            frames.push({ stage: kdeChart(0), note: "150 budgets on a line. Their standard deviation is about <code>345</code> EUR." });
            frames.push({ stage: stackHTML(kdeChart(0), chips([{ t: "150^(−1/5) = 0.367", c: "is-act" }])), note: `The rule returns <code>150^(−1/5) = ${h.toFixed(3)}</code>. The spread of the data is not in the formula.` });
            [1, 5, 20, 60].forEach((n) => frames.push({ stage: kdeChart(h, BUDGETS.slice(0, n), 0.0085), note: `Bumps of width <code>0.367</code> EUR for the first <code>${n}</code> renter${n > 1 ? "s" : ""}: each is a needle on its own.` }));
            frames.push({ stage: kdeChart(h, BUDGETS, 0.0085), note: "All 150 renters. The estimate is a comb of spikes with <code>112</code> peaks." });
            frames.push({ stage: stackHTML(kdeChart(h, BUDGETS, 0.0085), chips([{ t: "new renter between spikes: density almost 0", c: "is-out" }])), note: "A new renter almost always lands between two spikes and looks impossible." });
            frames.push({ stage: stackHTML(kdeChart(h, BUDGETS, 0.0085), chips([{ t: "no error", c: "is-out" }, { t: "no warning", c: "is-out" }, { t: "112 peaks", c: "is-out" }])), note: "<b>Conclusion.</b> A named rule is not a safe default here. It ignores the unit of the data. Standardise first, or choose the width on held-out rows." });
        } else {
            const widths = [5, 10, 20, 40, 80, 200, 400], held = [-222.5, -207.4, -203.3, -202.3, -205.1, -215.2, -222.4];
            frames.push({ stage: kdeChart(0), note: "Try seven widths. Score each by the log likelihood of renters that the fit did not see, over 5 folds." });
            widths.forEach((h, i) => frames.push({ stage: stackHTML(kdeChart(h, BUDGETS, h < 10 ? 0.0045 : 0.0028), chips([{ t: `width ${h} EUR`, c: "is-act" }, { t: `held-out ${held[i].toFixed(1)}`, c: i === 3 ? "is-done" : "is-cmp" }])), note: `Width <code>${h}</code>: ${["spiky, it follows single renters", "still jagged", "three humps, a little rough", "three smooth humps, the best held-out score", "humps get flatter", "the two upper groups melt together", "one wide hill, the groups are gone"][i]}.` }));
            frames.push({ stage: stackHTML(kdeChart(40, BUDGETS, 0.0028), chips([{ t: "chosen: 40 EUR", c: "is-done" }])), note: "<b>Conclusion.</b> The best width, <code>40</code> EUR, sits between spikes and mush. It costs 35 fits, and the answer holds only for data like this." });
        }
        return frames;
    },
};
    }

    /* ---- 48. PCA in Depth, SVD, NMF & Other Decompositions */
    {
const small48 = [[30, 1, 2, 700], [45, 2, 5, 780], [50, 2, 1, 950], [62, 2, 6, 900], [70, 3, 3, 1150], [85, 3, 8, 1100], [100, 4, 4, 1500], [120, 4, 10, 1450]];

VIZ["ml48-rank"] = {
    title: "Rebuild flat 6 from one, two, three and four directions",
    legend: [["lg-act", "current step"], ["lg-done", "used or exact"], ["lg-cmp", "original"]],
    build() {
        const s2 = [26.741, 5.042, 0.205, 0.012];
        const s = ["5.17", "2.25", "0.45", "0.11"];
        const rebuilt = [null, ["85.3", "3.1", "6.0", "1205"], ["85.3", "2.9", "8.0", "1114"], ["84.3", "3.0", "8.0", "1106"], ["85.0", "3.0", "8.0", "1100"]];
        const error = [32, 5.259, 0.216, 0.012, 0];
        const stage = (k, active) => {
            const rows = [["flat 6", "area m2", "rooms", "distance km", "rent EUR"], ["original", "85", "3", "8.0", "1100"],
                [k ? `rebuilt, k = ${k}` : "rebuilt", ...(k ? rebuilt[k] : ["", "", "", ""])]];
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "0,4": "is-head" };
            for (let c = 1; c <= 4; c++) { marks[`1,${c}`] = "is-cmp"; if (k) marks[`2,${c}`] = k === 4 ? "is-done" : "is-act"; }
            return stackHTML(
                rowHTML("strength S", s.map((v, i) => ({ t: v, c: i === active ? "is-act" : i < k ? "is-done" : "" }))),
                dataGridHTML(rows, marks),
                rowHTML("total error", [{ t: `${error[k]}`, c: k === 4 ? "is-done" : "is-cmp" }]));
        };
        const frames = [
            { stage: stage(0, -1), note: "The table is 8 flats by 4 scaled columns. SVD found 4 directions with strengths <code>5.17, 2.25, 0.45, 0.11</code>. With none of them, every flat is the average flat and the error is <code>32</code>." },
            { stage: stage(0, 0), note: "Take the strongest direction. Its strength squared is <code>26.741</code>: that much of the total 32 it will explain." },
            { stage: stage(1, -1), note: "Scores times direction, then undo the scaling. Flat 6 is now close in area and rooms, but its distance reads <code>6.0</code> and its rent <code>1205</code>." },
            { stage: stage(1, 1), note: "Add the second direction. It is worth <code>5.042</code> and mostly carries what the first one missed." },
            { stage: stage(2, -1), note: "Distance is now <code>8.0</code> and rent <code>1114</code>. The error over all flats fell from <code>5.259</code> to <code>0.216</code>." },
            { stage: stage(2, 2), note: "The third direction is weak: <code>0.205</code>." },
            { stage: stage(3, -1), note: "Flat 6 barely moves: rent <code>1106</code>. The error is <code>0.012</code>, the square of the one strength left out." },
            { stage: stage(4, -1), note: "With all 4 directions the table comes back exactly. Nothing was lost, and nothing was saved." },
            { stage: stage(2, -1), note: "<b>Conclusion.</b> Two directions keep flat 6 within 14 EUR of its real rent. Choose <code>k</code> by how much error your task can stand: each dropped <code>S²</code> adds to it." },
        ];
        return frames;
    },
};

VIZ["ml48-q1-hand"] = {
    title: "Area and rent: from correlation to singular values",
    legend: [["lg-cmp", "flat"], ["lg-act", "current step"], ["lg-done", "kept"]],
    build() {
        const x = [-1.433, -0.899, -0.721, -0.294, -0.009, 0.525, 1.059, 1.771];
        const y = [-1.336, -1.045, -0.424, -0.607, 0.306, 0.123, 1.583, 1.4];
        const chart = (axis1, axis2, proj) => chartHTML({
            w: 420, h: 300, x: [-2.2, 2.2], y: [-2.2, 2.2], xlabel: "area, scaled", ylabel: "rent, scaled", xticks: [-2, 0, 2], yticks: [-2, 0, 2],
            lines: [
                ...(axis1 ? [{ x1: -2, y1: -2, x2: 2, y2: 2, s: "e-act", label: "direction 1" }] : []),
                ...(axis2 ? [{ x1: 0.9, y1: -0.9, x2: -0.9, y2: 0.9, s: "e-idle", dash: true, label: "direction 2" }] : []),
                ...(proj ? x.map((v, i) => ({ x1: v, y1: y[i], x2: (v + y[i]) / 2, y2: (v + y[i]) / 2, s: "e-done" })) : []),
            ],
            points: x.map((v, i) => ({ x: proj === 2 ? (v + y[i]) / 2 : v, y: proj === 2 ? (v + y[i]) / 2 : y[i], s: proj === 2 ? "n-done" : "n-cmp" })),
        });
        const stage = (a1, a2, p, chips) => stackHTML(chart(a1, a2, p), rowHTML("so far", chips.length ? chips.map((t, i) => ({ t, c: i === chips.length - 1 ? "is-act" : "is-done" })) : ["nothing yet"]));
        const got = ["r = 0.944", "diagonals", "S² = 15.556, 0.444", "variance 2.222, 0.063", "error 0.444"];
        return [
            { stage: stage(false, false, 0, []), note: "Eight flats, both columns standardised. The dots lie close to a straight line." },
            { stage: stage(false, false, 0, got.slice(0, 1)), note: "Multiply the two scaled values of each flat and take the mean: <code>r = 0.944</code>." },
            { stage: stage(true, false, 0, got.slice(0, 2)), note: "With two standardised columns the first direction is the diagonal <code>(0.707, 0.707)</code>." },
            { stage: stage(true, true, 0, got.slice(0, 2)), note: "The second direction is at a right angle: <code>(0.707, −0.707)</code>." },
            { stage: stage(true, true, 0, got.slice(0, 3)), note: "Squared singular values: <code>8 × (1 + 0.944) = 15.556</code> and <code>8 × (1 − 0.944) = 0.444</code>." },
            { stage: stage(true, true, 0, got.slice(0, 4)), note: "Variance divides by <code>n − 1 = 7</code>: <code>2.222</code> and <code>0.063</code>. The first is 97.2% of the total." },
            { stage: stage(true, false, 1, got.slice(0, 4)), note: "Keep one direction. Each flat drops onto the diagonal along the short green line." },
            { stage: stage(true, false, 2, got), note: "The rebuilt flats sit on the line. The squared lengths of those moves add up to <code>0.444</code>." },
            { stage: stage(true, true, 1, got), note: "<b>Conclusion.</b> The error you pay is exactly the <code>S²</code> you dropped. One number per flat keeps 97.2% of the variance here, at the price of the other 2.8%." },
        ];
    },
};

VIZ["ml48-q2-mask"] = {
    title: "Two parts learn a rating table",
    legend: [["lg-act", "renter 1"], ["lg-done", "number for an unseen flat"], ["lg-cmp", "real rating"]],
    options: [{ value: "naive", label: "Zeros as ratings" }, { value: "masked", label: "Rated cells only" }],
    build(opt = "naive") {
        const R = [[5, 4, 0, 1, 0], [4, 5, 1, 0, 0], [5, 0, 0, 1, 4], [0, 1, 5, 4, 0], [1, 0, 4, 5, 2], [0, 1, 5, 0, 3]];
        const masked = opt === "masked";
        const M = R.map((row) => row.map((v) => (!masked || v > 0 ? 1 : 0)));
        const W = [[2, 1], [2, 1], [2, 1], [1, 2], [1, 2], [1, 2]];
        const H = [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]];
        const p = (i, j) => W[i][0] * H[0][j] + W[i][1] * H[1][j];
        const idx = (n) => Array.from({ length: n }, (_, i) => i);
        const sum = (n, f) => idx(n).reduce((a, i) => a + f(i), 0);
        const step = () => {
            const P = R.map((row, i) => row.map((_, j) => M[i][j] * p(i, j)));
            const fw = idx(6).map((i) => [0, 1].map((k) => sum(5, (j) => M[i][j] * R[i][j] * H[k][j]) / (sum(5, (j) => P[i][j] * H[k][j]) + 1e-9)));
            fw.forEach((f, i) => f.forEach((v, k) => (W[i][k] *= v)));
            const Q = R.map((row, i) => row.map((_, j) => M[i][j] * p(i, j)));
            const fh = [0, 1].map((k) => idx(5).map((j) => sum(6, (i) => W[i][k] * M[i][j] * R[i][j]) / (sum(6, (i) => W[i][k] * Q[i][j]) + 1e-9)));
            fh.forEach((f, k) => f.forEach((v, j) => (H[k][j] *= v)));
        };
        const err = () => sum(6, (i) => sum(5, (j) => M[i][j] * (R[i][j] - p(i, j)) ** 2)).toFixed(2);
        const head = ["", "flat 1", "flat 2", "flat 3", "flat 4", "flat 5"];
        const grid = (cells, predicted) => {
            const rows = [head, ...cells.map((row, i) => [`renter ${i + 1}`, ...row])];
            const marks = {};
            head.forEach((_, c) => (marks[`0,${c}`] = "is-head"));
            R.forEach((row, i) => row.forEach((v, j) => {
                const key = `${i + 1},${j + 1}`;
                if (v > 0) marks[key] = "is-cmp";
                else if (predicted) marks[key] = "is-done";
                if (i === 0 && v > 0) marks[key] = "is-act";
            }));
            return dataGridHTML(rows, marks);
        };
        const raw = R.map((row) => row.map((v) => (v ? String(v) : masked ? "?" : "0")));
        const frames = [{
            stage: stackHTML(grid(raw, false), rowHTML("error", [masked ? "counts 19 cells" : "counts 30 cells"])),
            note: masked ? "Only the <code>19</code> rated cells count. The <code>11</code> cells marked <code>?</code> are questions, not answers." : "Every empty cell holds a <code>0</code>. The model will treat those <code>11</code> zeros as real ratings.",
        }];
        let done = 0;
        [0, 1, 2, 5, 10, 25, 50, 200].forEach((n) => {
            while (done < n) { step(); done++; }
            const P = R.map((row, i) => row.map((_, j) => p(i, j).toFixed(1)));
            const unseen = `flat 3: ${p(0, 2).toFixed(1)}, flat 5: ${p(0, 4).toFixed(1)}`;
            frames.push({
                stage: stackHTML(grid(P, true), rowHTML("after", [`${n} rounds`, `error ${err()}`, { t: `renter 1 → ${unseen}`, c: "is-act" }])),
                note: n === 0 ? `Start: every part is flat, so all predictions are near 3. Error <code>${err()}</code>.` : `After <code>${n}</code> rounds the error is <code>${err()}</code>. Renter 1 on the unseen flats: <code>${unseen}</code>.`,
            });
        });
        frames.push({
            stage: stackHTML(grid(R.map((row, i) => row.map((v, j) => (v ? String(v) : p(i, j).toFixed(1)))), true), rowHTML("renter 1", [{ t: "recommend flat 5", c: "is-done" }, `predicted ${p(0, 4).toFixed(1)}`])),
            note: masked ? `<b>Conclusion.</b> With a mask the empty cells get real guesses: flat 5 at <code>${p(0, 4).toFixed(1)}</code> for renter 1. The guesses rest on few ratings, so test them on held-out ones.`
                : `<b>Conclusion.</b> The fit copied the fake zeros: renter 1 gets <code>${p(0, 2).toFixed(1)}</code> and <code>${p(0, 4).toFixed(1)}</code> on unseen flats. The order may look fine, but the numbers are not predicted ratings.`,
        });
        return frames;
    },
};
    }

    /* ---- 49. Manifold Learning: t-SNE, Isomap & Friends */
    {
const P49 = [[0, 0], [1, 0], [2, 0], [2.8, 0.6], [2.8, 1.8], [2, 2.4], [1, 2.4], [0, 2.4]];
const N49 = "ABCDEFGH";
const d49 = (i, j) => Math.hypot(P49[i][0] - P49[j][0], P49[i][1] - P49[j][1]);

/* a tiny exact t-SNE: nine flats in three groups, plain gradient descent with momentum */
const tsne49 = () => {
    const data = [[0, 0], [0.6, 0.2], [0.2, 0.7], [4, 0], [4.6, 0.3], [4.1, 0.8], [2, 4], [2.6, 4.2], [2.1, 4.8]];
    const n = data.length;
    const sq = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
    const cond = data.map((a, i) => {
        let lo = 0.01, hi = 100, row = [];
        for (let t = 0; t < 40; t++) {
            const s = (lo + hi) / 2;
            const w = data.map((b, j) => (i === j ? 0 : Math.exp(-sq(a, b) / (2 * s * s))));
            const sum = w.reduce((x, v) => x + v, 0);
            row = w.map((v) => v / sum);
            const h = -row.reduce((x, v) => x + (v > 0 ? v * Math.log2(v) : 0), 0);
            if (2 ** h > 4) hi = s; else lo = s;
        }
        return row;
    });
    const P = cond.map((r, i) => r.map((v, j) => (v + cond[j][i]) / (2 * n)));
    let Y = data.map((_, i) => [0.6 * Math.cos(i * 2.4), 0.6 * Math.sin(i * 2.4)]);
    let V = data.map(() => [0, 0]);
    const qOf = () => {
        const w = Y.map((a, i) => Y.map((b, j) => (i === j ? 0 : 1 / (1 + sq(a, b)))));
        const sum = w.reduce((x, r) => x + r.reduce((z, v) => z + v, 0), 0);
        return { w, q: w.map((r) => r.map((v) => v / sum)) };
    };
    const snaps = {};
    const save = (it) => {
        const { q } = qOf();
        let kl = 0;
        P.forEach((r, i) => r.forEach((v, j) => { if (i !== j && v > 1e-12) kl += v * Math.log(v / q[i][j]); }));
        snaps[it] = { Y: Y.map((a) => a.slice()), kl, p: P[0][1], q: q[0][1], pf: P[0][3], qf: q[0][3] };
    };
    save(0);
    for (let it = 1; it <= 400; it++) {
        const early = it <= 50;
        const { w, q } = qOf();
        const G = Y.map((a, i) => {
            const g = [0, 0];
            Y.forEach((b, j) => {
                const f = 4 * ((early ? 4 : 1) * P[i][j] - q[i][j]) * w[i][j];
                g[0] += f * (a[0] - b[0]);
                g[1] += f * (a[1] - b[1]);
            });
            return g;
        });
        V = V.map((v, i) => [(early ? 0.5 : 0.8) * v[0] - 1 * G[i][0], (early ? 0.5 : 0.8) * v[1] - 1 * G[i][1]]);
        Y = Y.map((a, i) => [a[0] + V[i][0], a[1] + V[i][1]]);
        save(it);
    }
    return { data, snaps };
};

VIZ["ml49-tsne-steps"] = {
    title: "t-SNE moving nine flats onto a map",
    legend: [["lg-act", "group 1"], ["lg-done", "group 2"], ["lg-cmp", "group 3"]],
    build() {
        const { data, snaps } = tsne49();
        const cls = (i) => ["n-act", "n-done", "n-cmp"][Math.floor(i / 3)];
        let R = 1;
        Object.values(snaps).forEach((s) => s.Y.forEach((a) => { R = Math.max(R, Math.abs(a[0]) * 1.15, Math.abs(a[1]) * 1.15); }));
        const chart = (pts, r, label) => chartHTML({
            w: 420, h: 280, x: [-r, r], y: [-r, r], ylabel: label,
            points: pts.map((a, i) => ({ x: a[0], y: a[1], s: cls(i), r: 7 })),
        });
        const frames = [{
            stage: chartHTML({ w: 420, h: 280, x: [-1, 6], y: [-1, 6], ylabel: "original columns", points: data.map((a, i) => ({ x: a[0], y: a[1], s: cls(i), r: 7 })) }),
            note: "Nine flats in three groups. t-SNE first turns their gaps into neighbour probabilities <code>p</code>, here with perplexity 4.",
        }];
        const say = {
            0: "Start: the map points sit mixed on a small circle.",
            3: "Early exaggeration: every <code>p</code> is multiplied (by 4 in this toy, 12 in scikit-learn). Friends pull hard.",
            8: "Pairs with <code>p</code> above <code>q</code> attract; pairs with <code>p</code> below <code>q</code> repel.",
            20: "Each group has pulled into a tight clump.",
            50: "End of early exaggeration: tight clumps, not all apart yet. From now on the true <code>p</code> is used.",
            60: "Ten steps later the groups are coming apart, and <code>KL</code> falls fast as <code>q</code> approaches <code>p</code>.",
            100: "The groups now sit well apart and each takes more room.",
            400: "After 400 steps the map has hardly changed since step 100: it has settled.",
        };
        Object.keys(say).map(Number).forEach((it) => {
            const s = snaps[it];
            let r = 1;
            s.Y.forEach((a) => { r = Math.max(r, Math.abs(a[0]) * 1.15, Math.abs(a[1]) * 1.15); });
            frames.push({
                stage: stackHTML(chart(s.Y, r, `map after ${it} steps (axis ±${r.toFixed(1)})`),
                    rowHTML("flats 1 and 2", [`p = ${s.p.toFixed(3)}`, `q = ${s.q.toFixed(3)}`, `KL = ${s.kl.toFixed(2)}`])),
                note: say[it],
            });
        });
        frames.push({
            stage: stackHTML(chart(snaps[400].Y, R, "same map, fixed scale"), rowHTML("kept", ["who is near whom"])),
            note: "<b>Conclusion.</b> t-SNE moves points until <code>q</code> resembles <code>p</code>. It keeps neighbourhoods; the sizes and gaps on the map are not measurements.",
        });
        return frames;
    },
};

VIZ["ml49-q1-routes"] = {
    title: "Shortest routes from stop A along the neighbour graph",
    legend: [["lg-act", "being settled"], ["lg-done", "route fixed"], ["lg-cmp", "not yet fixed"], ["lg-idle", "a join (dashed: across the gap)"]],
    options: [{ value: "two", label: "k = 2" }, { value: "three", label: "k = 3" }],
    build(opt = "two") {
        const k = opt === "three" ? 3 : 2;
        const edges = [];
        for (let i = 0; i < 8; i++) {
            [0, 1, 2, 3, 4, 5, 6, 7].sort((a, b) => d49(i, a) - d49(i, b)).slice(1, k + 1).forEach((j) => {
                const e = [Math.min(i, j), Math.max(i, j)];
                if (!edges.some((f) => f[0] === e[0] && f[1] === e[1])) edges.push(e);
            });
        }
        const D = P49.map((_, i) => (i === 0 ? 0 : 1e9));
        const done = [];
        const gapEdge = (e) => e[0] === 0 && e[1] === 7;
        const pic = (cur, showEdges) => stackHTML(chartHTML({
            w: 460, h: 290, x: [-0.6, 3.6], y: [-0.5, 3],
            lines: showEdges ? edges.map((e) => ({ x1: P49[e[0]][0], y1: P49[e[0]][1], x2: P49[e[1]][0], y2: P49[e[1]][1], s: gapEdge(e) ? "e-act" : "e-idle", dash: gapEdge(e) })) : [],
            points: P49.map((p, i) => ({ x: p[0], y: p[1], r: 9, label: N49[i], s: i === cur ? "n-act" : done.includes(i) ? "n-done" : gapEdge([0, i]) && k === 3 && showEdges ? "n-out" : "n-cmp" })),
        }), rowHTML("from A (km)", P49.map((_, i) => ({ t: `${N49[i]} ${D[i] > 1e8 ? "?" : D[i].toFixed(1)}`, c: i === cur ? "is-act" : done.includes(i) ? "is-done" : "" }))));
        const frames = [
            { stage: pic(-1, false), note: "Eight tram stops. Through the air, A and H are <code>2.4</code> km apart." },
            { stage: pic(-1, true), note: k === 2 ? "Each stop joins its 2 nearest stops. No join crosses the gap." : "Each stop joins its 3 nearest stops. Now A also picks H, straight across the gap (dashed)." },
        ];
        while (done.length < 8) {
            let cur = -1;
            for (let i = 0; i < 8; i++) if (!done.includes(i) && (cur < 0 || D[i] < D[cur])) cur = i;
            edges.forEach(([a, b]) => {
                const j = a === cur ? b : b === cur ? a : -1;
                if (j >= 0 && D[cur] + d49(cur, j) < D[j]) D[j] = D[cur] + d49(cur, j);
            });
            done.push(cur);
            frames.push({ stage: pic(cur, true), note: `Closest open stop: <b>${N49[cur]}</b> at <code>${D[cur].toFixed(1)}</code> km. Its joins may shorten the routes to its neighbours.` });
        }
        frames.push({
            stage: pic(-1, true),
            note: k === 2
                ? "<b>Conclusion.</b> A to H is <code>7.2</code> km along the line. This is the distance Isomap tries to keep on its map."
                : "<b>Conclusion.</b> A to H is now <code>2.4</code> km: one join across the gap destroyed the shape. More neighbours is not safer.",
        });
        return frames;
    },
};

VIZ["ml49-q2-perplexity"] = {
    title: "Binary search for the bell width at perplexity 2",
    legend: [["lg-act", "current try"], ["lg-done", "found"]],
    build() {
        const gaps = [12, 8, 23, 38];
        const run = (s) => {
            const w = gaps.map((d) => Math.exp(-d * d / (2 * s * s)));
            const sum = w.reduce((a, b) => a + b, 0);
            const p = w.map((v) => v / sum);
            return { p, perp: 2 ** -p.reduce((a, v) => a + (v > 0 ? v * Math.log2(v) : 0), 0) };
        };
        const pic = (p, chips, mark) => stackHTML(
            barsHTML(p.map((v) => +v.toFixed(2)), { 0: mark, 1: mark, 2: mark, 3: mark }),
            rowHTML("to flat", ["50 m²", "70 m²", "85 m²", "100 m²"]),
            rowHTML("search", chips));
        const frames = [{ stage: pic([0.25, 0.25, 0.25, 0.25], ["target perplexity 2"], "is-cmp"), note: "From the 62 m² flat the gaps are 12, 8, 23 and 38 m². Equal shares would mean perplexity 4." }];
        let lo = 0.1, hi = 100;
        for (let step = 1; step <= 9; step++) {
            const s = (lo + hi) / 2;
            const { p, perp } = run(s);
            const wide = perp > 2;
            frames.push({
                stage: pic(p, [`range ${lo.toFixed(1)} to ${hi.toFixed(1)}`, { t: `σ = ${s.toFixed(1)}`, c: "is-act" }, `perplexity ${perp.toFixed(2)}`], "is-act"),
                note: `Try <code>σ = ${s.toFixed(1)}</code>: perplexity <code>${perp.toFixed(2)}</code>, ${wide ? "too high, so the bell must be narrower." : "too low, so the bell must be wider."}`,
            });
            if (wide) hi = s; else lo = s;
        }
        for (let i = 9; i < 30; i++) { const s = (lo + hi) / 2; if (run(s).perp > 2) hi = s; else lo = s; }
        const s = (lo + hi) / 2;
        frames.push({ stage: pic(run(s).p, [{ t: `σ = ${s.toFixed(1)}`, c: "is-done" }, { t: `perplexity ${run(s).perp.toFixed(2)}`, c: "is-done" }], "is-done"), note: "<b>Conclusion.</b> <code>σ = 7.6</code> gives perplexity 2: about two flats share the probability. Each row gets its own width, so local density is evened out." });
        return frames;
    },
};

VIZ["ml49-q3-map"] = {
    title: "Three renter segments: the data and the t-SNE map",
    legend: [["lg-act", "measuring"], ["lg-done", "kept"], ["lg-out", "lost"]],
    build() {
        const groups = ["A", "B", "C"];
        const pic = (dataMarks = {}, mapOn = false, mapMarks = {}, chips = []) => {
            const row = (y, title, xs, rs, marks) => textSVG(70, y - 46, title) +
                edgeHTML(30, y, 610, y, "e-idle") +
                xs.map((x, i) => nodeHTML(x, y, groups[i], marks[i] || "n-idle", rs[i])).join("");
            /* data centres 0, 10, 60 and spreads 0.6, 0.6, 5.5; map gaps 31.4 and 33.8, spreads 1.7 */
            let body = row(80, "data", [50, 140, 590], [13, 13, 40], dataMarks);
            if (mapOn) {
                /* the map centres form a near-equal triangle: sides 31.4, 33.8 and 31.3 */
                const at = [[245, 300], [395, 300], [307, 164]];
                body += textSVG(70, 154, "t-SNE map") +
                    [[0, 1], [1, 2], [0, 2]].map(([a, b]) => edgeHTML(at[a][0], at[a][1], at[b][0], at[b][1], "e-idle")).join("") +
                    at.map((p, i) => nodeHTML(p[0], p[1], groups[i], mapMarks[i] || "n-idle", 17)).join("");
            } else body += textSVG(320, 230, "map not drawn yet");
            return stackHTML(svgHTML(640, 330, body), rowHTML("measured", chips.length ? chips : ["nothing yet"]));
        };
        const c = (t, k = "") => ({ t, c: k });
        return [
            { stage: pic(), note: "Three made-up renter segments of 50 points. Group C is far away and much more spread out." },
            { stage: pic({ 0: "n-act", 1: "n-act" }, false, {}, [c("data gap A–B 9.9", "is-act")]), note: "In the data the centres of A and B are <code>9.9</code> apart." },
            { stage: pic({ 1: "n-act", 2: "n-act" }, false, {}, [c("data gap A–B 9.9"), c("data gap B–C 48.7", "is-act")]), note: "B and C are <code>48.7</code> apart: <code>4.9</code> times as far." },
            { stage: pic({ 2: "n-act" }, false, {}, [c("gap ratio 4.9"), c("spread ratio 9.0", "is-act")]), note: "C is <code>9.0</code> times as wide as the narrowest group." },
            { stage: pic({}, true, {}, [c("data: gaps 4.9, spread 9.0")]), note: "Now run t-SNE with perplexity 30 and measure the same two things on the map." },
            { stage: pic({}, true, { 0: "n-act", 1: "n-act" }, [c("data: gaps 4.9, spread 9.0"), c("map gap A–B 31.4", "is-act")]), note: "On the map A and B are <code>31.4</code> apart." },
            { stage: pic({}, true, { 1: "n-act", 2: "n-act" }, [c("map gap A–B 31.4"), c("map gap B–C 33.8", "is-act")]), note: "B–C is <code>33.8</code> and A–C is <code>31.3</code>: nearly an equal triangle. The gap ratio B–C to A–B fell from 4.9 to <code>1.1</code>." },
            { stage: pic({ 2: "n-out" }, true, { 2: "n-out" }, [c("gap ratio 4.9 → 1.1", "is-out"), c("spread ratio 9.0 → 1.0", "is-out")]), note: "The wide group now looks the same size as the others: spread ratio <code>1.0</code>." },
            { stage: pic({ 0: "n-done", 1: "n-done", 2: "n-done" }, true, { 0: "n-done", 1: "n-done", 2: "n-done" }, [c("three separate groups", "is-done"), c("sizes and gaps lost", "is-out")]), note: "<b>Conclusion.</b> The map shows that there are three groups. It does not show how big they are or how far apart: measure that in the original columns." },
        ];
    },
};

VIZ["ml49-q5-newflat"] = {
    title: "One new flat arrives: which feature set can serve it?",
    legend: [["lg-act", "current step"], ["lg-done", "works"], ["lg-out", "fails"]],
    build() {
        const nodes = {
            flat: { x: 14, y: 108, w: 104, h: 44, label: "new flat" },
            tsne: { x: 180, y: 34, w: 130, h: 44, label: "TSNE" },
            iso: { x: 180, y: 108, w: 130, h: 44, label: "Isomap" },
            raw: { x: 180, y: 182, w: 130, h: 44, label: "5 columns" },
            lin: { x: 420, y: 108, w: 150, h: 44, label: "linear model" },
        };
        const edges = [{ a: "flat", b: "tsne" }, { a: "flat", b: "iso" }, { a: "flat", b: "raw" }, { a: "tsne", b: "lin" }, { a: "iso", b: "lin" }, { a: "raw", b: "lin" }];
        const f = (n, e, sub, note) => ({ stage: scene(600, 260, nodes, edges, { n, e, sub }), note });
        return [
            f({ flat: "n-act" }, {}, {}, "A landlord lists one new flat. The service has a model and needs its features now."),
            f({ tsne: "n-act" }, { "flat>tsne": "e-act" }, {}, "Path 1: t-SNE coordinates. The service asks <code>TSNE</code> to place the flat."),
            f({ tsne: "n-out" }, {}, { tsne: "no transform" }, "<code>TSNE</code> has no <code>transform</code>. A new run would move the old flats and the model's inputs."),
            f({ tsne: "n-out", iso: "n-act" }, { "flat>iso": "e-act" }, { tsne: "no transform" }, "Path 2: <code>Isomap</code>. It joins the new flat to its neighbours and places it."),
            f({ tsne: "n-out", iso: "n-done", lin: "n-act" }, { "flat>iso": "e-done", "iso>lin": "e-act" }, { tsne: "no transform", iso: "transform works" }, "The pipeline can serve the flat. Now ask how good the answer is."),
            f({ tsne: "n-out", iso: "n-out", lin: "n-idle" }, {}, { tsne: "no transform", iso: "MAE 173 EUR" }, "The test MAE is <code>173</code> EUR: two coordinates lost most of what predicts rent."),
            f({ tsne: "n-out", iso: "n-out", raw: "n-act" }, { "flat>raw": "e-act", "raw>lin": "e-act" }, { tsne: "no transform", iso: "MAE 173 EUR" }, "Path 3: give the model the five original columns."),
            f({ tsne: "n-out", iso: "n-out", raw: "n-done", lin: "n-done" }, { "flat>raw": "e-done", "raw>lin": "e-done" }, { tsne: "no transform", iso: "MAE 173 EUR", raw: "MAE 58 EUR" }, "<b>Conclusion.</b> The plain columns give MAE <code>58</code> EUR and serve one flat at once. Keep manifold maps for looking."),
        ];
    },
};
    }

    /* ---- 50. Anomaly & Novelty Detection */
    {
/* Topic 50 animations. The distances in DIST are printed by work/j.py. */
const DIST = {"h":[0.89,1.36,1.01,1.14,0.92,1.55,1.73,1.03,1.37,1.37,1.41,1.18,1.11,0.47,1.4,0.66,1.59,1.31,0.92,1.65,2.15,1.19,0.44,1.53,1.85,1.06,1.23,1.94,1.49,0.2,0.11,0.88,1.64,1.15,1.06,1.91,1.07,2.09,1.05,1.27,1.4,1.22,1.87,1.37,1.35,1.64,1.52,1.07,0.32,1.5,0.54,0.33,2.19,1.67,0.78,1.23,1.02,0.94,2.26,0.62,0.81,0.48,0.83,2.1,0.8,1.32,0.69,1.38,1.51,0.96,0.68,1.5,1.22,1.73,1.27,1.2,1.69,1.36,1.95,1.46,1.67,1.42,1.09,1.08,1.54,0.73,0.93,0.63,1.92,1.13,2.89,1.24,0.35,0.58,0.62,1.29,1.61,0.5,2.63,1.37,2.23,0.73,1.15,0.98,1.55,2.15,1.7,1.04,0.98,2.04,0.91,1.41,1.19,1.88,1.88,1.45,1,1.32,0.6,1.21,2.95,1.41,2.45,1.01,2.1,1.03,1.8,0.82,1.1,0.72,2.4,0.52,0.56,0.96,1.47,0.49,1.62,0.2,0.07,2.26,0.77,0.39,0.44,1.34,0.47,2.08,2.01,0.99,1.18,1.56,1.73,1.04,0.71,1.23,0.5,1.59,1.06,1.18,1.62,1.96,0.99,1.34,1.33,1.37,0.38,0.43,0.48,0.67,0.78,1.66,0.97,0.92,0.5,2.24,1.91,1.08,0.85,1.74,0.78,1.47,2.07,0.99,1.57,0.75,2.51,2.04,1.72,1.62,0.85,0.9,1.06,1.69,1.58,0.3,1.48,1.48,1.66,1.03,1.52,0.12],"w":[1.06,1.67,1.3,1.17,1.25,2.09,0.65,0.76,1.33,2.17,0.96,0.94,1.48,1.04,1.03,0.58,0.85,0.4,1.44,0.61,1.72,1.69,0.48,1.09,1.61,1.09,0.87,0.72,0.46,1.14,0.39,1.05,1.46,0.58,1.52,1,0.61,0.82,1.31,1.78,1.48,1.7,1.89,1.94,1.11,0.8,2.45,0.92,1.4,0.76,1.4,1.66,1.52,1.22,2.53,1.22,1.79,2.21,0.47,1.24,1.1,1.54,0.45,0.37,1.23,1.6,0.85,1.08,1.18,1.33,0.42,0.53,0.24,1.25,1.63,1.07,1.92,1.69,0.76,1.51,0.77,1.87,1,1.1,1.89,0.46,2.67,0.4,1.19,0.42,1.3,1.02,0.55,0.58,1.6,1.54,1.4,0.85,0.95,1.38],"s":[7.44,6.5,7.2,6.02,6.24,7.28,6.51,5.54]};
const FLATS = [[30, 700], [45, 780], [50, 950], [62, 900], [70, 1150], [85, 1100], [100, 1500], [120, 1450]];

const cutChart = ({ lines = [], dim = () => false, hot = -1, areas = [] }) => chartHTML({
    w: 560, h: 300, x: [20, 130], y: [500, 1600], xlabel: "area in m2", ylabel: "rent in EUR",
    xticks: [30, 60, 90, 120], yticks: [700, 1100, 1500], lines, areas,
    points: FLATS.concat([[110, 850]]).map(([x, y], i) => ({ x, y, s: i === hot ? (i === 8 ? "n-out" : "n-act") : dim(x, y) ? "n-idle" : "n-cmp", label: i === 8 ? "odd" : "" })),
});

VIZ["ml50-isolation"] = {
    title: "One random tree: how many cuts until a listing is alone?",
    legend: [["lg-cmp", "still in the same node"], ["lg-act", "followed flat"], ["lg-out", "odd listing"], ["lg-idle", "cut away"]],
    build() {
        const h = (y, x1 = 20, x2 = 130) => ({ x1, y1: y, x2, y2: y, s: "e-act" });
        const vl = (x, y1, y2) => ({ x1: x, y1, x2: x, y2, s: "e-act" });
        const a = h(880), b = vl(75, 500, 880), c = vl(66, 880, 1600), d = vl(55, 880, 1600);
        return [
            { stage: cutChart({ hot: 8 }), note: "Eight flats and one listing: <code>110 m2</code> for <code>850 EUR</code>. Follow it through one tree with random cuts." },
            { stage: cutChart({ hot: 8, lines: [a] }), note: "Cut 1 picks <b>rent</b> at <code>880</code>. The listing falls below the line." },
            { stage: cutChart({ hot: 8, lines: [a], dim: (x, y) => y > 880 }), note: "Only the rows in its node matter now: <code>3</code> listings. Six flats are gone." },
            { stage: cutChart({ hot: 8, lines: [a, b], dim: (x, y) => y > 880 }), note: "Cut 2 picks <b>area</b> at <code>75</code>." },
            { stage: cutChart({ hot: 8, lines: [a, b], dim: (x, y) => y > 880 || x < 75, areas: [{ x1: 75, y1: 500, x2: 130, y2: 880, s: "is-out" }] }), note: "The listing is alone. Path length <code>h = 2</code>." },
            { stage: cutChart({ hot: 3, lines: [a], dim: (x, y) => y < 880 }), note: "Now follow the flat <code>62 m2, 900 EUR</code>. The same first cut leaves it with <code>6</code> flats." },
            { stage: cutChart({ hot: 3, lines: [a, c], dim: (x, y) => y < 880 || x > 66 }), note: "A cut at area <code>66</code> leaves two flats: <code>50 m2</code> and <code>62 m2</code>." },
            { stage: cutChart({ hot: 3, lines: [a, c, d], dim: (x, y) => y < 880 || x > 66 || x < 55 }), note: "A third cut at area <code>55</code> separates them. Path length <code>h = 3</code>." },
            { stage: stackHTML(cutChart({ lines: [a, b, c, d] }), rowHTML("path length", [{ t: "odd listing: 2", c: "is-out" }, { t: "flat 62 m2: 3", c: "is-done" }])), note: "A real forest repeats this in <code>100</code> trees with new random cuts and averages the path lengths." },
            { stage: rowHTML("score", [{ t: "s = 2^(-mean h / c(n))", c: "is-act" }, { t: "short path → near 1", c: "is-out" }, { t: "long path → smaller", c: "is-done" }]), note: "<b>Conclusion.</b> Rows in empty space need few cuts, so their score is high. scikit-learn returns the negative: low <code>score_samples</code> means odd. Cuts follow the axes only." },
        ];
    },
};

const c50 = (n) => 2 * (Math.log(n - 1) + 0.5772156649) - (2 * (n - 1)) / n;
const VALUES = [23.3, 17.3, 19.0, 14.5, 16.4, 12.9, 15.0, 12.1, 4.5];
const meanPath = (node, x, depth = 0) => {
    const c = node.length <= 1 ? 0 : node.length === 2 ? 1 : c50(node.length);
    if (node.length <= 1 || depth >= 4) return depth + c;
    const s = node.slice().sort((p, q) => p - q);
    let total = 0;
    for (let i = 0; i < s.length - 1; i++) total += ((s[i + 1] - s[i]) / (s[s.length - 1] - s[0])) * meanPath(x <= s[i] ? s.slice(0, i + 1) : s.slice(i + 1), x, depth + 1);
    return total;
};

VIZ["ml50-q1-path-length"] = {
    title: "Rent per m2: where does the first random cut land?",
    legend: [["lg-act", "followed value"], ["lg-cmp", "gap being cut"], ["lg-done", "result"]],
    build() {
        const sorted = VALUES.slice().sort((p, q) => p - q);
        const range = sorted[8] - sorted[0];
        const line = (hot, gap = -1) => chartHTML({
            w: 580, h: 150, x: [3, 25], y: [0, 2], xticks: [5, 10, 15, 20], xlabel: "rent per m2 in EUR",
            areas: gap >= 0 ? [{ x1: sorted[gap], y1: 0.5, x2: sorted[gap + 1], y2: 1.5, s: "is-cmp" }] : [],
            points: sorted.map((x) => ({ x, y: 1, s: x === hot ? "n-act" : "n-cmp" })),
            caps: [{ x: 4.5, y: 1.7, text: "4.5", anchor: "middle" }, { x: 23.3, y: 1.7, text: "23.3", anchor: "middle" }, { x: 15, y: 1.7, text: "15.0", anchor: "middle" }],
        });
        const chance = (i) => ((sorted[i + 1] - sorted[i]) / range).toFixed(3);
        const res = [4.5, 23.3, 15.0].map((x) => { const h = meanPath(VALUES, x); return { x: x.toFixed(1), h: h.toFixed(2), s: (2 ** (-h / c50(9))).toFixed(3) }; });
        const rows = (k, score) => dataGridHTML([["value", "mean h", "score"]].concat(res.map((r, i) => [r.x, i < k ? r.h : "?", score && i < k ? r.s : "?"])), { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" });
        return [
            { stage: line(4.5), note: `Nine values spread over <code>${range.toFixed(1)}</code> EUR. A cut is a random point in that range.` },
            { stage: line(4.5, 0), note: `The gap from <code>4.5</code> to <code>12.1</code> has chance <code>${chance(0)}</code>. A cut there isolates the scam at once: <code>h = 1</code>.` },
            { stage: line(4.5, 7), note: `The gap from <code>19.0</code> to <code>23.3</code> has chance <code>${chance(7)}</code>. It isolates <code>23.3</code> at once.` },
            { stage: line(15.0, 3), note: `Around <code>15.0</code> the gaps are tiny: this one has chance <code>${chance(3)}</code>. Several cuts are needed.` },
            { stage: stackHTML(line(4.5), rows(1, false)), note: `Averaged over every possible tree, <code>4.5</code> needs <code>${res[0].h}</code> cuts.` },
            { stage: stackHTML(line(23.3), rows(2, false)), note: `<code>23.3</code> needs <code>${res[1].h}</code>.` },
            { stage: stackHTML(line(15.0), rows(3, false)), note: `<code>15.0</code>, in the crowd, needs <code>${res[2].h}</code>.` },
            { stage: stackHTML(line(4.5), rows(3, true)), note: `Score <code>2^(-h / c(9))</code> with <code>c(9) = ${c50(9).toFixed(2)}</code>: fewer cuts give a higher score.` },
            { stage: stackHTML(line(4.5), rows(3, true), rowHTML("verdict", [{ t: "4.5: scam", c: "is-out" }, { t: "23.3: genuine but rare", c: "is-cmp" }])), note: "<b>Conclusion.</b> The score measures rarity. <code>4.5</code> ranks first, but the genuine small flat is close behind, so a person still has to check." },
        ];
    },
};

VIZ["ml50-q2-threshold"] = {
    title: "Where to put the line on the Mahalanobis distance",
    legend: [["lg-cmp", "genuine, not flagged"], ["lg-out", "flagged"], ["lg-act", "threshold"]],
    options: [{ value: "quota", label: "contamination=0.1" }, { value: "clean", label: "1st percentile of clean scores" }],
    build(opt = "quota") {
        const t = opt === "quota" ? 2.01 : 2.63;
        const strip = (rows, line) => {
            const groups = [["h", 3, "history"], ["w", 2, "new week"], ["s", 1, "scams"]].slice(0, rows);
            const points = [];
            groups.forEach(([k, y]) => DIST[k].forEach((d, i) => points.push({ x: d, y: y + ((i * 7) % 11 - 5) * 0.05, r: 3.5, s: line && d > t ? "n-out" : "n-cmp" })));
            return chartHTML({
                w: 580, h: 270, x: [0, 8], y: [0.4, 3.8], xlabel: "Mahalanobis distance from the clean centre", xticks: [0, 2, 4, 6, 8],
                points, vlines: line ? [{ x: t, s: "e-act", label: `line ${t}` }] : [],
                caps: groups.map(([, y, name]) => ({ x: 4, y: y + 0.36, text: name, anchor: "middle" })),
            });
        };
        const count = (k) => DIST[k].filter((d) => d > t).length;
        const chips = (items) => rowHTML("flagged", items);
        return [
            { stage: strip(1, false), note: "The <code>200</code> history flats, all genuine. The ellipse is fitted on them." },
            { stage: strip(1, true), note: opt === "quota" ? `<code>contamination=0.1</code> puts the line at distance <code>${t}</code>, where 10% of history lies beyond it.` : `The 1st percentile of clean scores puts the line at distance <code>${t}</code>.` },
            { stage: stackHTML(strip(1, true), chips([{ t: `history ${count("h")}`, c: "is-out" }])), note: `<code>${count("h")}</code> genuine history flats are beyond the line, although none is a scam.` },
            { stage: stackHTML(strip(2, true), chips([{ t: `history ${count("h")}`, c: "is-out" }])), note: "A new week arrives with <code>100</code> genuine flats." },
            { stage: stackHTML(strip(2, true), chips([{ t: `history ${count("h")}`, c: "is-out" }, { t: `week ${count("w")} genuine`, c: "is-out" }])), note: `The clean week still produces <code>${count("w")}</code> alerts.` },
            { stage: stackHTML(strip(3, true), chips([{ t: `history ${count("h")}`, c: "is-out" }, { t: `week ${count("w")} genuine`, c: "is-out" }, { t: `scams ${count("s")} of 8`, c: "is-done" }])), note: `The <code>8</code> scams sit at distances from <code>${Math.min(...DIST.s)}</code> upward: <code>${count("s")}</code> are flagged.` },
            { stage: stackHTML(strip(3, true), rowHTML("review queue", [{ t: `${count("w") + count("s")} listings`, c: "is-act" }, { t: `false alarms: ${count("w")}`, c: "is-out" }])), note: opt === "quota" ? "<b>Conclusion.</b> <code>contamination</code> is a quota on the training rows. It creates false alarms even when nothing is wrong." : "<b>Conclusion.</b> A line set from clean scores matches the false alarm rate you can afford. A subtler scam might slip under a higher line." },
        ];
    },
};

VIZ["ml50-q3-self-neighbour"] = {
    title: "Judging 17.0 with 2 neighbours when it is in the training data",
    legend: [["lg-act", "row being judged"], ["lg-done", "true neighbour"], ["lg-out", "itself counted"]],
    options: [{ value: "right", label: "fit_predict" }, { value: "wrong", label: "novelty predict on training row" }],
    build(opt = "right") {
        const self = opt === "wrong";
        const values = [15.0, 15.2, 15.4, 17.0, 25, 28, 31, 34];
        const row = (marks) => cellsHTML(values.map((v) => v.toFixed(1)), marks);
        const nb = self ? { 3: "is-out", 2: "is-done" } : { 2: "is-done", 1: "is-done" };
        const names = self ? ["17.0 (itself)", "15.4"] : ["15.4", "15.2"];
        const dists = self ? [0, 1.6] : [1.6, 1.8];
        const reach = self ? [1.8, 1.6] : [1.6, 1.8];
        const dens = self ? [0.59, 3.33] : [3.33, 2.5];
        const lof = self ? "3.33" : "4.96";
        const table = (cols) => dataGridHTML([["neighbour", "distance", "reach", "its density"], ...names.map((n, i) => [n, dists[i], cols > 1 ? reach[i] : "?", cols > 2 ? dens[i] : "?"])], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" });
        return [
            { stage: row({ 3: "is-active" }), note: "Is <code>17.0</code> in a thinner spot than its neighbours? Find its <code>2</code> nearest rows." },
            { stage: stackHTML(row({ ...nb, ...(self ? {} : { 3: "is-active" }) }), table(1)), note: self ? "The search includes the training row itself, at distance <code>0</code>." : "The row itself is left out. The neighbours are <code>15.4</code> and <code>15.2</code>." },
            { stage: stackHTML(row(nb), table(2)), note: "Reachability: the larger of the distance and the neighbour's own 2nd-neighbour distance." },
            { stage: stackHTML(row(nb), table(2), rowHTML("own density", [{ t: "1 / mean(reach) = 1 / 1.7 = 0.59", c: "is-act" }])), note: "Own density is <code>1 / 1.7 = 0.59</code>." },
            { stage: stackHTML(row(nb), table(3), rowHTML("own density", [{ t: "0.59", c: "is-act" }])), note: self ? "One 'neighbour' has the row's own low density, <code>0.59</code>." : "Both neighbours are far denser: <code>3.33</code> and <code>2.5</code>." },
            { stage: stackHTML(row(nb), table(3), rowHTML("LOF", [{ t: `mean density ${self ? "1.96" : "2.92"} / 0.59 = ${lof}`, c: self ? "is-out" : "is-done" }])), note: `The factor is <code>${lof}</code>.` },
            { stage: stackHTML(row({ 3: self ? "is-out" : "is-done" }), rowHTML("factor", [{ t: "fit_predict: 4.96", c: "is-done" }, { t: "predict on itself: 3.33", c: "is-out" }])), note: self ? "<b>Conclusion.</b> A training row vouches for itself, so it looks more normal. Use <code>predict</code> only on new rows." : "<b>Conclusion.</b> For the rows you fitted, use <code>fit_predict</code>. It never counts a row as its own neighbour." },
        ];
    },
};

VIZ["ml50-q4-top-eight"] = {
    title: "The 8 alerts a reviewer would see",
    legend: [["lg-done", "confirmed scam"], ["lg-out", "genuine flat"], ["lg-idle", "not yet reviewed"]],
    options: [{ value: "forest", label: "Forest on raw columns" }, { value: "ratio", label: "Sort by rent per m2" }],
    build(opt = "forest") {
        const top = opt === "forest"
            ? [["138 m2, 1840", 0], ["29 m2, 310", 0], ["70 m2, 350", 1], ["125 m2, 700", 1], ["28 m2, 340", 0], ["120 m2, 640", 1], ["130 m2, 1820", 0], ["80 m2, 390", 1]]
            : [["110 m2, 520", 1], ["90 m2, 430", 1], ["80 m2, 390", 1], ["70 m2, 350", 1], ["95 m2, 480", 1], ["120 m2, 640", 1], ["125 m2, 700", 1], ["105 m2, 610", 1]];
        const frames = [{ stage: chipsHTML(top.map((_, i) => `alert ${i + 1}: ?`)), note: opt === "forest" ? "All <code>208</code> listings are ranked by <code>-score_samples</code> of the forest. Review from the top." : "All <code>208</code> listings are sorted by rent per m², lowest first. No model is fitted." }];
        top.forEach(([name, scam], i) => {
            const seen = top.slice(0, i + 1);
            const hits = seen.filter((t) => t[1]).length;
            frames.push({
                stage: stackHTML(chipsHTML(top.map(([n], j) => (j <= i ? n : `alert ${j + 1}: ?`)), Object.fromEntries(seen.map(([, s], j) => [j, s ? "is-done" : "is-out"]))), rowHTML("precision at " + (i + 1), [`${hits} of ${i + 1}`])),
                note: `Alert ${i + 1}: <code>${name} EUR</code> is ${scam ? "a confirmed scam" : "a genuine flat at the edge of the cloud"}.`,
            });
        });
        frames.push({ stage: rowHTML("top 8", [{ t: opt === "forest" ? "4 scams" : "8 scams", c: "is-done" }, { t: opt === "forest" ? "4 wasted checks" : "0 wasted checks", c: opt === "forest" ? "is-out" : "is-done" }, { t: opt === "forest" ? "ROC AUC 0.983" : "one column", c: "is-cmp" }]), note: opt === "forest" ? "<b>Conclusion.</b> ROC AUC 0.983 looked excellent, but half the review time is wasted. Judge a detector by precision at your review capacity." : "<b>Conclusion.</b> One well-chosen feature beats the algorithm for this scam. Keep a detector too, for kinds of scam the rule misses." });
        return frames;
    },
};
    }

    /* ---- 51. Time Series Forecasting with Machine Learning */
    {
/* Topic 51 animations. Demand values are load_demand(), months 0-47 = January 2023 to December 2026. */
const Y51 = [740, 714, 690, 696, 762, 815, 916, 1007, 977, 966, 965, 910,
    851, 785, 805, 852, 844, 939, 965, 1036, 1045, 1086, 1020, 1015,
    961, 915, 838, 923, 991, 1064, 1084, 1169, 1179, 1177, 1198, 1091,
    1063, 1056, 1004, 1044, 1103, 1171, 1201, 1293, 1357, 1263, 1300, 1227];
const range51 = (a, b) => Array.from({ length: b - a }, (_, i) => a + i);
const mean51 = (a) => a.reduce((s, v) => s + v, 0) / a.length;
/* least squares on [1, t, sin, cos], solved by Gaussian elimination */
const feat51 = (i) => [1, i, Math.sin((2 * Math.PI * ((i % 12) + 1)) / 12), Math.cos((2 * Math.PI * ((i % 12) + 1)) / 12)];
const fit51 = (rows) => {
    const n = 4;
    const A = range51(0, n).map((r) => range51(0, n + 1).map((c) =>
        rows.reduce((s, i) => s + feat51(i)[r] * (c < n ? feat51(i)[c] : Y51[i]), 0)));
    for (let p = 0; p < n; p++) {
        for (let r = 0; r < n; r++) {
            if (r === p) continue;
            const f = A[r][p] / A[p][p];
            for (let c = p; c <= n; c++) A[r][c] -= f * A[p][c];
        }
    }
    const w = A.map((row, p) => row[n] / row[p]);
    return (i) => feat51(i).reduce((s, v, k) => s + v * w[k], 0);
};
const axes51 = (x, caps = []) => ({
    w: 600, h: 290, x, y: [600, 1450], xlabel: "month number (0 = January 2023)", ylabel: "requests",
    xticks: range51(0, 5).map((k) => k * 12).filter((t) => t >= x[0] && t <= x[1]), yticks: [700, 900, 1100, 1300], caps,
});

VIZ["ml51-walk"] = {
    title: "Walking forward: fit on the past, forecast the next six months",
    legend: [["lg-done", "training months"], ["lg-act", "forecast"], ["lg-cmp", "real values"]],
    build() {
        const chart = (cut, show) => chartHTML({
            ...axes51([0, 48]),
            vlines: cut < 48 ? [{ x: cut - 0.5, label: "forecast date" }] : [],
            curves: show === 2 ? [{ pts: range51(cut, cut + 6).map((i) => [i, fit51(range51(0, cut))(i)]), s: "e-act" }] : [],
            points: range51(0, 48).map((i) => ({
                x: i, y: Y51[i], r: 4,
                s: cut === 48 ? "n-cmp" : i < cut ? "n-done" : show && i < cut + 6 ? "n-cmp" : "n-idle",
            })),
        });
        const scores = [];
        const row = () => rowHTML("fold MAE", range51(0, 4).map((k) => ({ t: scores[k] === undefined ? "?" : scores[k].toFixed(1), c: scores[k] === undefined ? "" : "is-done" })));
        const frames = [{ stage: stackHTML(chart(48, 0), row()), note: "48 months of viewing requests. A linear model uses <code>t</code>, <code>month_sin</code> and <code>month_cos</code>. Four folds will test 2025 and 2026, six months at a time." }];
        [24, 30, 36, 42].forEach((cut, k) => {
            frames.push({ stage: stackHTML(chart(cut, 1), row()), note: `Fold ${k + 1}: train on the first <code>${cut}</code> months. Everything right of the line is still unknown; the next six are the test.` });
            const f = fit51(range51(0, cut));
            scores.push(mean51(range51(cut, cut + 6).map((i) => Math.abs(Y51[i] - f(i)))));
            frames.push({ stage: stackHTML(chart(cut, 2), row()), note: `Fit, forecast six months, then compare with what happened. Fold ${k + 1} has MAE <code>${scores[k].toFixed(1)}</code>.` });
        });
        frames.push({ stage: stackHTML(chart(48, 0), row()), note: `<b>Conclusion.</b> The walk-forward score is the mean of the folds, <code>${mean51(scores).toFixed(1)}</code>. No fold ever saw its own future. The price: early folds train on less data.` });
        return frames;
    },
};

VIZ["ml51-q1-baselines"] = {
    title: "Two baselines walk through 2026",
    legend: [["lg-cmp", "real values"], ["lg-act", "naive"], ["lg-done", "seasonal naive"]],
    build() {
        const scale = mean51(range51(12, 36).map((i) => Math.abs(Y51[i] - Y51[i - 12])));
        const chart = (n) => chartHTML({
            ...axes51([24, 48]),
            vlines: [{ x: 35.5, label: "forecast date" }],
            lines: n ? [{ x1: 36, y1: Y51[35], x2: 35 + n, y2: Y51[35], s: "e-act" }] : [],
            curves: n ? [{ pts: range51(36, 36 + n).map((i) => [i, Y51[i - 12]]), s: "e-done" }] : [],
            points: range51(24, 36 + n).map((i) => ({ x: i, y: Y51[i], r: 4, s: "n-cmp" })),
        });
        const miss = (n, back) => mean51(range51(36, 36 + n).map((i) => Math.abs(Y51[i] - Y51[back(i)])));
        const table = (n) => dataGridHTML([["forecast", "months", "MAE so far"],
            ["naive", n, n ? miss(n, () => 35).toFixed(1) : "-"],
            ["seasonal naive", n, n ? miss(n, (i) => i - 12).toFixed(1) : "-"]], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" });
        const frames = [{ stage: stackHTML(chart(0), table(0)), note: "We stand at December 2025. The dots are what we know: 2025. The twelve months of 2026 are hidden." }];
        [2, 4, 6, 8, 10, 12].forEach((n) => frames.push({
            stage: stackHTML(chart(n), table(n)),
            note: `${n} months revealed. Naive stays flat at <code>${Y51[35]}</code>. Seasonal naive copies the shape of 2025 and runs below the real values.`,
        }));
        const a = miss(12, () => 35), b = miss(12, (i) => i - 12);
        frames.push({
            stage: stackHTML(chart(12), rowHTML("MASE", [{ t: `naive ${(a / scale).toFixed(2)}`, c: "is-act" }, { t: `seasonal ${(b / scale).toFixed(2)}`, c: "is-done" }])),
            note: `Divide each MAE by the training yardstick <code>${scale.toFixed(1)}</code>. Both ratios are above 1.`,
        });
        frames.push({
            stage: stackHTML(chart(12), rowHTML("MAE", [`naive ${a.toFixed(1)}`, `seasonal ${b.toFixed(1)}`, { t: "with drift 25.6", c: "is-done" }])),
            note: "<b>Conclusion.</b> Each baseline misses something: naive the season, seasonal naive the growth. Adding about 101 a year gives MAE <code>25.6</code>, the real bar to beat.",
        });
        return frames;
    },
};

VIZ["ml51-q3-splits"] = {
    title: "Where the training months sit, and what the forest scores",
    legend: [["lg-done", "training months"], ["lg-act", "test months"], ["lg-out", "not used"]],
    options: [{ value: "shuffle", label: "Shuffled K-Fold" }, { value: "time", label: "Walk-forward" }],
    build(opt = "shuffle") {
        const folds = opt === "shuffle"
            ? [[4, 7, 10, 11, 26, 29, 30, 31, 32, 34, 37, 40], [2, 15, 16, 18, 20, 22, 27, 28, 33, 41, 46, 47],
                [1, 5, 8, 12, 13, 14, 17, 25, 35, 38, 42, 43], [0, 3, 6, 9, 19, 21, 23, 24, 36, 39, 44, 45]]
            : [24, 30, 36, 42].map((c) => range51(c, c + 6));
        const mae = opt === "shuffle" ? [51.9, 25.2, 31.4, 33.7] : [69.2, 104.6, 30.2, 113.3];
        const total = opt === "shuffle" ? "35.6" : "79.3";
        const chart = (k) => chartHTML({
            ...axes51([0, 48]),
            points: range51(0, 48).map((i) => {
                let s = "n-cmp";
                if (k >= 0) s = folds[k].includes(i) ? "n-act" : opt === "shuffle" || i < folds[k][0] ? "n-done" : "n-out";
                return { x: i, y: Y51[i], r: 4, s };
            }),
        });
        const row = (n) => rowHTML("fold MAE", range51(0, 4).map((k) => ({ t: k < n ? mae[k].toFixed(1) : "?", c: k < n ? "is-done" : "" })));
        const frames = [{ stage: stackHTML(chart(-1), row(0)), note: opt === "shuffle" ? "Shuffled 4-fold: each fold picks 12 months from anywhere in the four years." : "Walk-forward: each fold tests six months that come after all its training months." }];
        folds.forEach((f, k) => {
            frames.push({ stage: stackHTML(chart(k), row(k)), note: opt === "shuffle"
                ? `Fold ${k + 1}: the test months (amber) are surrounded by training months. The forest mostly fills gaps.`
                : `Fold ${k + 1}: train on <code>${f[0]}</code> months, test the next six. ${Math.max(...f.map((i) => Y51[i])) > Math.max(...Y51.slice(0, f[0]))
                    ? `Some are higher than anything in training (top <code>${Math.max(...Y51.slice(0, f[0]))}</code>).`
                    : "All lie below the training top, but none of these months was seen."}` });
            frames.push({ stage: stackHTML(chart(k), row(k + 1)), note: `Forest MAE on fold ${k + 1}: <code>${mae[k].toFixed(1)}</code> requests.` });
        });
        frames.push({ stage: stackHTML(chart(-1), row(4), rowHTML("mean", [{ t: total, c: opt === "shuffle" ? "is-out" : "is-done" }])), note: opt === "shuffle"
            ? "<b>Conclusion.</b> Mean <code>35.6</code> looks fine, but it measures gap filling. Production asks for later months and got about 73."
            : "<b>Conclusion.</b> Mean <code>79.3</code> is close to the error seen in production. It costs training data in early folds, but it tests the real job." });
        return frames;
    },
};

VIZ["ml51-q4-horizon"] = {
    title: "Forecasting 2026 one month after another",
    legend: [["lg-cmp", "real input"], ["lg-act", "new forecast"], ["lg-done", "earlier forecast"]],
    options: [{ value: "rec", label: "Recursive" }, { value: "dir", label: "Direct" }],
    build(opt = "rec") {
        const pred = opt === "rec"
            ? [1055, 1007, 950, 988, 1055, 1138, 1180, 1245, 1267, 1269, 1276, 1204]
            : [1055, 1021, 956, 1052, 1141, 1214, 1205, 1278, 1317, 1323, 1309, 1254];
        const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const value = (i) => (i < 36 ? Y51[i] : pred[i - 36]);
        const chart = (k) => {
            const used = k === 0 ? [] : opt === "rec" ? [36 + k - 2, 36 + k - 3, 36 + k - 4, 36 + k - 13] : [35, 34, 33, 35 + k - 12];
            const marks = range51(24, 36).map((i) => ({ x: i, y: Y51[i], r: 4, s: used.includes(i) ? "n-cmp" : "n-idle" }));
            range51(36, 36 + k).forEach((i) => marks.push({ x: i, y: value(i), r: 5, s: i === 35 + k ? "n-act" : "n-done" }));
            return chartHTML({ ...axes51([24, 48]), vlines: [{ x: 35.5, label: "forecast date" }], points: marks });
        };
        const inputs = (k) => {
            const ids = opt === "rec" ? [36 + k - 2, 36 + k - 3, 36 + k - 4, 36 + k - 13] : [35, 34, 33, 35 + k - 12];
            return rowHTML(`inputs for ${names[k - 1]}`, ids.map((i) => ({ t: `${names[i % 12]} ${value(i)}${i > 35 ? " (forecast)" : ""}`, c: i > 35 ? "is-done" : "is-cmp" })));
        };
        const frames = [{ stage: stackHTML(chart(0), rowHTML("model", [opt === "rec" ? "1 model: next month" : "12 models: one per month"])), note: "We stand at December 2025. Only the months left of the line are real." }];
        [1, 2, 3, 4, 6, 9, 12].forEach((k) => frames.push({
            stage: stackHTML(chart(k), inputs(k)),
            note: opt === "rec"
                ? `${names[k - 1]} 2026: forecast <code>${pred[k - 1]}</code>, real <code>${Y51[35 + k]}</code>. ${k > 3 ? "The three newest inputs are now forecasts." : k > 1 ? "Some inputs are earlier forecasts." : "All inputs are real."}`
                : `Model ${k} forecasts ${names[k - 1]} 2026: <code>${pred[k - 1]}</code>, real <code>${Y51[35 + k]}</code>. All four inputs are real; it trained on ${25 - k} rows.`,
        }));
        const mae = mean51(pred.map((p, i) => Math.abs(p - Y51[36 + i])));
        frames.push({
            stage: stackHTML(chart(12), rowHTML("MAE 2026", [{ t: opt === "rec" ? "recursive 38.3" : "direct 27.9", c: "is-done" }])),
            note: opt === "rec"
                ? "<b>Conclusion.</b> One fit is enough, but forecasts feed forecasts, so an early miss travels on. MAE <code>38.3</code> on 2026."
                : "<b>Conclusion.</b> Twelve fits, real inputs only, MAE <code>27.9</code> on 2026. Far horizons train on fewer rows, so direct does not always win.",
        });
        return frames;
    },
};
    }

    /* ---- 52. Neural Networks: From One Neuron to the Multi-Layer Perceptron */
    {
const sig = (z) => 1 / (1 + Math.exp(-z));
const f4 = (v) => v.toFixed(4);
const H1 = sig(0.5 * 0.5 + -0.8 * -1 + 0.2), H2 = sig(-0.6 * 0.5 + 0.4 * -1 + 0.1);
const ZO = 1.2 * H1 - 0.7 * H2 - 0.3, P = sig(ZO);

const fwdNodes = {
    x1: { x: 20, y: 30, w: 90, h: 46, label: "x1", sub: "area" },
    x2: { x: 20, y: 190, w: 90, h: 46, label: "x2", sub: "distance" },
    h1: { x: 260, y: 30, w: 110, h: 46, label: "h1", sub: "?" },
    h2: { x: 260, y: 190, w: 110, h: 46, label: "h2", sub: "?" },
    p: { x: 500, y: 110, w: 110, h: 46, label: "p", sub: "?" },
};
const fwdEdges = [["x1", "h1"], ["x1", "h2"], ["x2", "h1"], ["x2", "h2"], ["h1", "p"], ["h2", "p"]].map(([a, b]) => ({ a, b }));
const fwd = (act, done, edges, sub, calc, cls = "e-act") => {
    const n = {}, e = {};
    done.forEach((id) => { n[id] = "n-done"; });
    act.forEach((id) => { n[id] = "n-act"; });
    edges.forEach((id) => { e[id] = cls; });
    return stackHTML(scene(630, 260, fwdNodes, fwdEdges, { n, e, sub }), rowHTML("now", [{ t: calc, c: "is-act" }]));
};

VIZ["ml52-forward"] = {
    title: "Forward pass: one flat (95 m², 2.0 km) through the 2-2-1 network",
    legend: [["lg-act", "being computed"], ["lg-done", "value known"]],
    build() {
        const s0 = { x1: "0.5", x2: "-1.0" };
        const s1 = { ...s0, h1: f4(H1) };
        const s2 = { ...s1, h2: f4(H2) };
        const s3 = { ...s2, p: f4(P) };
        const inp = ["x1", "x2"];
        return [
            { stage: fwd([], inp, [], s0, "inputs are scaled, nothing computed yet"), note: "The flat enters as <code>x1 = 0.5</code> (area) and <code>x2 = -1.0</code> (distance)." },
            { stage: fwd(["h1"], inp, ["x1>h1", "x2>h1"], s0, "z1 = 0.5×0.5 + (-0.8)×(-1.0) + 0.2"), note: "Neuron <code>h1</code> multiplies each input by its weight and adds the bias <code>0.2</code>." },
            { stage: fwd(["h1"], inp, ["x1>h1", "x2>h1"], { ...s0, h1: "z1 = 1.25" }, "z1 = 0.25 + 0.8 + 0.2 = 1.25"), note: "The weighted sum is <code>z1 = 1.25</code>." },
            { stage: fwd(["h1"], inp, [], s1, `h1 = sigmoid(1.25) = ${f4(H1)}`), note: `The sigmoid bends the sum: <code>h1 = ${f4(H1)}</code>.` },
            { stage: fwd(["h2"], [...inp, "h1"], ["x1>h2", "x2>h2"], { ...s1, h2: "z2 = -0.60" }, "z2 = -0.3 - 0.4 + 0.1 = -0.60"), note: "Neuron <code>h2</code> sees the same inputs with other weights: <code>z2 = -0.60</code>." },
            { stage: fwd(["h2"], [...inp, "h1"], [], s2, `h2 = sigmoid(-0.60) = ${f4(H2)}`), note: `A negative sum gives a value below 0.5: <code>h2 = ${f4(H2)}</code>.` },
            { stage: fwd(["p"], [...inp, "h1", "h2"], ["h1>p", "h2>p"], { ...s2, p: `z = ${f4(ZO)}` }, `z = 1.2×${f4(H1)} - 0.7×${f4(H2)} - 0.3`), note: `The output neuron uses the hidden values as its inputs: <code>z = ${f4(ZO)}</code>.` },
            { stage: fwd(["p"], [...inp, "h1", "h2"], [], s3, `p = sigmoid(${f4(ZO)}) = ${f4(P)}`), note: `The probability of "rented within 7 days" is <code>${f4(P)}</code>.` },
            { stage: fwd([], [...inp, "h1", "h2", "p"], [], s3, `loss = -ln(${f4(P)}) = ${f4(-Math.log(P))}`), note: `The flat was rented fast (<code>y = 1</code>), so the log loss is <code>${f4(-Math.log(P))}</code>.` },
            { stage: fwd([], [...inp, "h1", "h2", "p"], fwdEdges.map((e) => `${e.a}>${e.b}`), s3, "9 parameters: 6 weights + 3 biases", "e-done"), note: "<b>Conclusion.</b> A forward pass is only sums and bends, layer by layer. Training changes the 9 numbers so that the loss shrinks; topic 53 shows how." },
        ];
    },
};

const corners = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]];
const relu = (z) => Math.max(0, z);
const xorChart = (xs, o) => chartHTML({
    w: 460, h: 300, x: o.x, y: o.y, xlabel: o.xl, ylabel: o.yl, xticks: o.xt, yticks: [0, 1],
    lines: o.lines || [],
    points: xs.map(([x, y, s, label]) => ({ x, y, s, label, r: 9 })),
});
const inputPlot = (states, lines) => xorChart(corners.map(([a, b, y], i) => [a, b, states[i], y ? "fast" : "waits"]), { x: [-0.5, 1.6], y: [-0.5, 1.6], xl: "x1 = large", yl: "x2 = central", xt: [0, 1], lines });
const truth = ["n-cmp", "n-done", "n-done", "n-cmp"];
const rows = (items) => rowHTML("flats", items.map((t) => ({ t, c: "is-act" })));

VIZ["ml52-q2-xor"] = {
    title: "XOR: one layer against one hidden layer",
    legend: [["lg-done", "rented fast"], ["lg-cmp", "waits"], ["lg-act", "current flat or line"], ["lg-out", "wrong answer"]],
    options: [{ value: "one", label: "One layer" }, { value: "two", label: "Hidden layer" }],
    build(opt = "one") {
        const frames = [];
        const add = (stage, note) => frames.push({ stage, note });
        if (opt === "one") {
            add(stackHTML(inputPlot(truth), rows(["4 flats, 2 classes"])), "The four kinds of flat. The two <b>fast</b> corners face each other diagonally.");
            const tries = [
                [[-0.5, 0.5, 1.6, 0.5], [1, 0, 1, 0], "x2 > 0.5"],
                [[0.5, -0.5, 0.5, 1.6], [1, 1, 0, 0], "x1 > 0.5"],
                [[-0.5, 1.0, 1.0, -0.5], [0, 1, 1, 1], "x1 + x2 > 0.5"],
                [[0.0, 1.5, 1.5, 0.0], [1, 1, 1, 0], "x1 + x2 < 1.5"],
            ];
            const rules = [(a, b) => b > 0.5, (a) => a > 0.5, (a, b) => a + b > 0.5, (a, b) => a + b < 1.5];
            tries.forEach(([[x1, y1, x2, y2], , text], i) => {
                const pred = corners.map(([a, b]) => Number(rules[i](a, b)));
                const right = pred.filter((v, k) => v === corners[k][2]).length;
                const st = corners.map(([, , y], k) => (pred[k] === y ? truth[k] : "n-out"));
                add(stackHTML(inputPlot(st, [{ x1, y1, x2, y2, s: "e-act" }]), rows([`say fast if ${text}`, `${right} of 4 right`])),
                    `Line ${i + 1}: answer fast if <code>${text}</code>. It gets <code>${right}</code> of 4.`);
            });
            add(stackHTML(inputPlot(truth), rows(["w = [0, 0], b = 0", "every p = 0.5"])), "Logistic regression settles on <code>w = [0, 0]</code>: by symmetry, no line has a lower log loss than <code>p = 0.5</code> for every flat.");
            add(stackHTML(inputPlot(["n-cmp", "n-out", "n-out", "n-cmp"]), rows(["all answered 'waits'", "accuracy 0.5"])), "With <code>p = 0.5</code> for all, every flat gets class 0. The two fast ones are wrong.");
            add(stackHTML(inputPlot(truth), rows(["one neuron = one straight line"])), "<b>Conclusion.</b> No single line separates XOR. One layer is not enough, however long you train; you need a new feature or a hidden layer.");
        } else {
            const hid = corners.map(([a, b]) => [relu(a + b), relu(a + b - 1)]);
            const hidPlot = (upTo, active, line) => xorChart(
                (upTo >= 3 ? [[0, 0, "n-cmp", "waits"], [1, 0, "n-done", "fast (2 flats)"], [2, 1, "n-cmp", "waits"]]
                    : [[0, 0, "n-cmp", "waits"], [1, 0, "n-done", "fast"], [2, 1, "n-cmp", "waits"]].slice(0, upTo)).map(([x, y, s, l], k) => [x, y, k === active ? "n-act" : s, l]),
                { x: [-0.3, 2.9], y: [-0.4, 1.5], xl: "h1", yl: "h2", xt: [0, 1, 2], lines: line ? [{ x1: 0, y1: -0.25, x2: 2.9, y2: 1.2, s: "e-act", label: "h1 - 2 h2 = 0.5" }] : [] });
            add(stackHTML(inputPlot(truth), rows(["h1 = max(0, x1+x2)", "h2 = max(0, x1+x2-1)"])), "Add two ReLU neurons. Each flat gets two new numbers, <code>h1</code> and <code>h2</code>.");
            corners.forEach(([a, b, y], i) => {
                const upTo = [1, 2, 3, 3][i], active = [0, 1, 1, 2][i];
                add(stackHTML(hidPlot(upTo, active, false), rows([`flat (${a}, ${b})`, `h1 = ${hid[i][0]}`, `h2 = ${hid[i][1]}`])),
                    `Flat <code>(${a}, ${b})</code> moves to <code>(${hid[i][0]}, ${hid[i][1]})</code>.${i === 2 ? " It lands on the other fast flat." : ""}`);
            });
            add(stackHTML(hidPlot(3, -1, true), rows(["output = h1 - 2 h2", "fast if above 0.5"])), "In the new plane, one straight line has the fast point on one side and both waiting points on the other.");
            add(stackHTML(hidPlot(3, -1, true), rows(corners.map(([a, b], i) => `(${a},${b}): ${hid[i][0] - 2 * hid[i][1]}`))), "The output values are <code>0, 1, 1, 0</code>: exactly the XOR table.");
            add(stackHTML(hidPlot(3, -1, true), rows(["4 of 4 right"])), "<b>Conclusion.</b> The hidden layer built new coordinates where a line works. Set by hand it is easy; training must find such weights, and some random starts fail.");
        }
        return frames;
    },
};

const stages = (labels, act, vals) => {
    const nodes = {}, edges = [];
    labels.forEach(([id, label], i) => {
        nodes[id] = { x: 10 + i * 160, y: 20, w: 130, h: 48, label, sub: "" };
        if (i) edges.push({ a: labels[i - 1][0], b: id });
    });
    const n = {};
    if (act) n[act[0]] = act[1];
    return scene(640, 90, nodes, edges, { n, sub: vals });
};
const BAD = [["raw", 701.1], ["inputs only", 1192.6], ["both", 90.4]];
const score = (k) => rowHTML("test RMSE (EUR)", BAD.map(([name, v], i) => ({ t: i < k ? `${name}: ${v}` : `${name}: ?`, c: i < k ? (v < 100 ? "is-done" : "is-out") : "" })).concat([{ t: "linear: 70.4", c: "is-cmp" }]));
const flow = [["x", "inputs"], ["net", "network"], ["out", "output"], ["eur", "rent in EUR"]];

VIZ["ml52-q3-scaling"] = {
    title: "Why the rent network fails: inputs and target have different sizes",
    legend: [["lg-act", "current step"], ["lg-done", "works"], ["lg-out", "fails"], ["lg-cmp", "baseline"]],
    options: [{ value: "inputs", label: "Inputs only" }, { value: "both", label: "Inputs and target" }],
    build(opt = "inputs") {
        const frames = [];
        const add = (act, vals, k, note, extra) => frames.push({ stage: stackHTML(stages(flow, act, vals), rowHTML("data", extra), score(k)), note });
        if (opt === "inputs") {
            add(null, { x: "raw", out: "starts near 0", eur: "about 1100" }, 0, "Area is up to 140, distance up to 12, rent about <code>1100</code> EUR.", ["150 training flats", "200 epochs max"]);
            add(["x", "n-act"], { x: "raw", out: "starts near 0", eur: "about 1100" }, 0, "First try: nothing is scaled. Training stops at <code>max_iter</code> with a warning.", ["mean prediction 505"]);
            add(["out", "n-out"], { x: "raw", out: "mean 505", eur: "mean 505" }, 1, "Raw inputs and raw rent give an RMSE of <code>701.1</code> EUR.", ["ConvergenceWarning"]);
            add(["x", "n-done"], { x: "scaled", out: "starts near 0", eur: "about 1100" }, 1, "Now scale the inputs with <code>StandardScaler</code> and leave the rent in EUR.", ["batch = all 150 rows", "1 step per epoch"]);
            add(["net", "n-act"], { x: "scaled", net: "200 steps", out: "starts near 0", eur: "about 1100" }, 1, "An <code>adam</code> step moves a weight by roughly <code>0.001</code>, however large the error. There are just 200 steps.", ["200 epochs = 200 steps"]);
            add(["out", "n-out"], { x: "scaled", net: "200 steps", out: "mean 11", eur: "mean 11" }, 2, "After 200 steps the mean prediction is <code>11</code> EUR, not 1100. RMSE <code>1192.6</code>.", ["ConvergenceWarning"]);
            add(["net", "n-act"], { x: "scaled", net: "2000 steps", out: "mean 834", eur: "mean 834" }, 2, "Ten times more epochs still fall short: mean <code>834</code>, RMSE <code>374.6</code>.", ["max_iter = 2000: RMSE 374.6"]);
            add(["out", "n-out"], { x: "scaled", out: "far to travel", eur: "about 1100" }, 2, "<b>Conclusion.</b> Scaling the inputs alone is half a fix for regression. The output has too far to travel; scale the target too.", ["switch to 'Inputs and target'"]);
        } else {
            add(null, { x: "raw", out: "starts near 0", eur: "about 1100" }, 2, "Start from the failure: the rent is around <code>1100</code>, the output starts near 0.", ["150 training flats"]);
            add(["x", "n-act"], { x: "mean 0, sd 1", out: "starts near 0", eur: "about 1100" }, 2, "<code>StandardScaler</code> gives every input mean 0 and spread 1.", ["learned from train rows only"]);
            add(["eur", "n-act"], { x: "mean 0, sd 1", out: "starts near 0", eur: "scaled target" }, 2, "<code>TransformedTargetRegressor</code> scales the rent the same way. The target is now near 0 too.", ["target: mean 0, sd 1"]);
            add(["net", "n-act"], { x: "mean 0, sd 1", net: "learns", out: "small numbers", eur: "scaled target" }, 2, "The network only has to produce small numbers, so small <code>adam</code> steps are enough.", ["132 epochs, no warning"]);
            add(["eur", "n-done"], { x: "mean 0, sd 1", net: "learns", out: "small numbers", eur: "turned back" }, 2, "At prediction time the output is turned back into EUR.", ["inverse transform"]);
            add(["eur", "n-done"], { x: "mean 0, sd 1", net: "132 epochs", out: "small numbers", eur: "mean 1164" }, 3, "Mean prediction <code>1164</code> EUR, RMSE <code>90.4</code>.", ["test flats: 1270, 1250, 1120", "predicted: 1353, 1144, 1166"]);
            add(["net", "n-done"], { x: "scaled", net: "fitted", out: "small", eur: "EUR" }, 3, "<b>Conclusion.</b> Scale the inputs and the regression target. The network now works, yet the linear model at <code>70.4</code> is still better here.", ["next: tune size and alpha, or ship linear"]);
        }
        return frames;
    },
};
    }

    /* ---- 53. Backpropagation & Optimisers */
    {
const sig = (z) => 1 / (1 + Math.exp(-z));
const f4 = (v) => v.toFixed(4).replace("-", "−");
const T0 = [0.5, -0.8, -0.6, 0.4, 0.2, 0.1, 1.2, -0.7, -0.3];   // w11 w12 w21 w22 b1 b2 v1 v2 b3
const X = [0.5, -1.0];
const fwd = (t) => {
    const h = [0, 1].map((j) => sig(t[2 * j] * X[0] + t[2 * j + 1] * X[1] + t[4 + j]));
    return { h, p: sig(t[6] * h[0] + t[7] * h[1] + t[8]) };
};
const grads = (t, bug) => {
    const { h, p } = fwd(t), d = p - 1;
    const dh = h.map((hj, j) => d * t[6 + j] * (bug ? 1 : hj * (1 - hj)));
    return { d, dh, all: [dh[0] * X[0], dh[0] * X[1], dh[1] * X[0], dh[1] * X[1], dh[0], dh[1], d * h[0], d * h[1], d] };
};
const F = fwd(T0), G = grads(T0, false);
const T1 = T0.map((w, i) => w - G.all[i]);
const F1 = fwd(T1);

/* network picture: values above or below the neurons, one label near the start of each line */
const P53 = { x1: [70, 70], x2: [70, 210], h1: [300, 70], h2: [300, 210], p: [520, 140] };
const netSVG = (n, e, sub, lab) => {
    const lines = [["x1", "h1", 185, 62], ["x1", "h2", 126, 99], ["x2", "h1", 126, 190], ["x2", "h2", 185, 228], ["h1", "p", 410, 92], ["h2", "p", 410, 196]];
    let s = "";
    lines.forEach(([a, b, lx, ly]) => {
        const id = `${a}>${b}`, [x1, y1] = P53[a], [x2, y2] = P53[b];
        s += edgeHTML(x1, y1, x2, y2, e[id] || "e-idle");
        if (lab[id]) s += capHTML(lx, ly, lab[id], a === "h1" || a === "h2" || id === "x1>h2" || id === "x2>h1" ? "start" : "middle");
    });
    Object.entries(P53).forEach(([id, [x, y]]) => {
        s += nodeHTML(x, y, id, n[id] || "n-idle", 22);
        if (sub[id]) s += capHTML(x, id === "h2" || id === "x2" ? y + 40 : y - 30, sub[id]);
    });
    return svgHTML(600, 270, s);
};

VIZ["ml53-backward"] = {
    title: "Backward pass: the error of one flat flows back through the 2-2-1 network",
    legend: [["lg-act", "being computed"], ["lg-done", "gradient known"], ["lg-cmp", "forward value used"]],
    build() {
        const vals = { x1: "0.5", x2: "-1.0", h1: f4(F.h[0]), h2: f4(F.h[1]), p: `p = ${f4(F.p)}` };
        const dl = { ...vals };
        const lab = {};
        const n = {};
        const frames = [];
        const add = (nodes, edges, calc, note) => frames.push({
            stage: stackHTML(netSVG({ ...n, ...nodes }, edges, { ...dl }, { ...lab }), rowHTML("now", [{ t: calc, c: "is-act" }])), note,
        });
        add({}, {}, `loss = −ln(${f4(F.p)}) = ${f4(-Math.log(F.p))}`, "The forward pass is done and every value is stored. The flat was rented fast (<code>y = 1</code>), but <code>p</code> is only 0.5950.");
        dl.p = `δ = ${f4(G.d)}`;
        add({ p: "n-act" }, {}, `δ = p − y = ${f4(F.p)} − 1`, `Start at the loss. For a sigmoid with log loss, the signal at the output is <code>δ = p − y = ${f4(G.d)}</code>.`);
        n.p = "n-done";
        lab["h1>p"] = `v1: ${f4(G.all[6])}`;
        add({ h1: "n-cmp" }, { "h1>p": "e-act" }, `δ × h1 = ${f4(G.d)} × ${f4(F.h[0])}`, `Weight <code>v1</code> carried the value <code>h1</code>. Its gradient is <code>δ × h1 = ${f4(G.all[6])}</code>.`);
        lab["h2>p"] = `v2: ${f4(G.all[7])}`;
        add({ h2: "n-cmp" }, { "h1>p": "e-done", "h2>p": "e-act" }, `δ × h2 = ${f4(G.d)} × ${f4(F.h[1])};  b3: δ`, `The same for <code>v2</code>: <code>${f4(G.all[7])}</code>. The bias <code>b3</code> has input 1, so its gradient is <code>δ = ${f4(G.d)}</code>.`);
        const done = { "h1>p": "e-done", "h2>p": "e-done" };
        dl.h1 = `δ1 = ${f4(G.dh[0])}`;
        add({ h1: "n-act" }, { ...done, "h1>p": "e-act" }, "δ1 = δ × v1 × h1(1 − h1)", `Send δ back over <code>v1 = 1.2</code> and multiply by the sigmoid slope 0.1731: <code>δ1 = ${f4(G.dh[0])}</code>.`);
        n.h1 = "n-done";
        dl.h2 = `δ2 = ${f4(G.dh[1])}`;
        add({ h2: "n-act" }, { ...done, "h2>p": "e-act" }, "δ2 = δ × v2 × h2(1 − h2)", `For <code>h2</code> the weight is negative (−0.7), so the sign flips: <code>δ2 = ${f4(G.dh[1])}</code>.`);
        n.h2 = "n-done";
        lab["x1>h1"] = `w11: ${f4(G.all[0])}`;
        lab["x2>h1"] = `w12: ${f4(G.all[1])}`;
        add({}, { ...done, "x1>h1": "e-act", "x2>h1": "e-act" }, `b1: δ1 = ${f4(G.dh[0])}`, `Weights into <code>h1</code>: <code>δ1 × x1</code> and <code>δ1 × x2</code>. The bias <code>b1</code> gets <code>δ1</code> itself.`);
        Object.assign(done, { "x1>h1": "e-done", "x2>h1": "e-done" });
        lab["x1>h2"] = `w21: ${f4(G.all[2])}`;
        lab["x2>h2"] = `w22: ${f4(G.all[3])}`;
        add({}, { ...done, "x1>h2": "e-act", "x2>h2": "e-act" }, `b2: δ2 = ${f4(G.dh[1])}`, "Weights into <code>h2</code> the same way. All 9 gradients are known after one pass backwards.");
        Object.assign(done, { "x1>h2": "e-done", "x2>h2": "e-done" });
        add({}, done, "step: w = w − 1.0 × gradient", `Take one step with <code>lr = 1</code>. For example <code>v1</code> goes from 1.2 to <code>${f4(T1[6])}</code>.`);
        Object.assign(dl, { h1: f4(F1.h[0]), h2: f4(F1.h[1]), p: `p = ${f4(F1.p)}` });
        Object.keys(lab).forEach((k) => delete lab[k]);
        ["p", "h1", "h2"].forEach((k) => delete n[k]);
        add({ p: "n-done" }, {}, `loss = −ln(${f4(F1.p)}) = ${f4(-Math.log(F1.p))}`, `<b>Conclusion.</b> One forward and one backward pass, then one step: the loss falls from 0.5192 to <code>${f4(-Math.log(F1.p))}</code>. The price is keeping the forward values in memory.`);
        return frames;
    },
};

const NAMES = ["w11", "w12", "w21", "w22", "b1", "b2", "v1", "v2", "b3"];
const lossAt = (i, w) => -Math.log(fwd(T0.map((t, k) => (k === i ? w : t))).p);
const NUM = T0.map((w, i) => (lossAt(i, w + 1e-5) - lossAt(i, w - 1e-5)) / 2e-5);
const BUG = grads(T0, true).all;

VIZ["ml53-q1-gradcheck"] = {
    title: "Gradient check: nudge one weight, compare the slope with the formula",
    legend: [["lg-act", "checking now"], ["lg-done", "matches"], ["lg-out", "wrong gradient"]],
    build() {
        const frames = [];
        const chart = (pts, line, caps) => chartHTML({
            w: 520, h: 260, x: [-1.5, 2.5], y: [0.4, 0.66], xlabel: "value of w11", ylabel: "loss", xticks: [-1, 0, 1, 2], yticks: [0.45, 0.5, 0.55, 0.6],
            curves: [{ f: (w) => lossAt(0, w), s: "e-idle" }],
            lines: line ? [{ x1: -0.5, y1: lossAt(0, 0.5) - NUM[0], x2: 1.5, y2: lossAt(0, 0.5) + NUM[0], s: "e-act" }] : [],
            points: pts.map(([w, s]) => ({ x: w, y: lossAt(0, w), s })),
            caps: caps ? [{ x: 0.55, y: 0.62, text: caps }] : [],
        });
        frames.push({ stage: chart([[0.5, "n-act"]], false), note: "Loss as a function of <code>w11</code> alone, the other 8 parameters fixed. We stand at <code>w11 = 0.5</code>." });
        frames.push({ stage: chart([[0.5, "n-idle"], [-0.1, "n-act"], [1.1, "n-act"]], false, "nudge (drawn large)"), note: "Nudge <code>w11</code> down and up and measure the loss twice. The real <code>eps</code> is 0.00001; it is drawn large here." });
        frames.push({ stage: chart([[0.5, "n-done"]], true, `slope ${f4(NUM[0])}`), note: `Difference of the losses over <code>2·eps</code> gives the slope <code>${f4(NUM[0])}</code>, without any calculus.` });
        const table = (upTo, bug) => dataGridHTML(
            [["parameter", "nudge slope", bug ? "buggy formula" : "backprop"], ...NAMES.map((nm, i) => [nm, f4(NUM[i]), i <= upTo ? f4((bug ? BUG : G.all)[i]) : "?"])],
            Object.fromEntries([["0,0", "is-head"], ["0,1", "is-head"], ["0,2", "is-head"], ...NAMES.map((_, i) => [`${i + 1},2`, i > upTo ? "" : Math.abs((bug ? BUG : G.all)[i] - NUM[i]) < 1e-6 ? "is-done" : "is-act"])]),
        );
        frames.push({ stage: table(0, false), note: "The formula says the same for <code>w11</code>: <code>−0.0421</code>. One parameter checked, eight to go." });
        [[3, "All four hidden weights agree."], [5, "Both hidden biases agree."], [8, "Output weights and bias agree too. The largest gap is 0.0000."]].forEach(([k, t]) => frames.push({ stage: table(k, false), note: t }));
        const bugTable = (upTo) => dataGridHTML(
            [["parameter", "nudge slope", "buggy formula"], ...NAMES.map((nm, i) => [nm, f4(NUM[i]), i <= upTo ? f4(BUG[i]) : "?"])],
            Object.fromEntries([["0,0", "is-head"], ["0,1", "is-head"], ["0,2", "is-head"], ...NAMES.map((_, i) => [`${i + 1},2`, i > upTo ? "" : Math.abs(BUG[i] - NUM[i]) < 1e-6 ? "is-done" : "is-cmp"])]),
        );
        frames.push({ stage: bugTable(-1), note: "Now plant a bug: the backward code forgets the slope <code>h(1 − h)</code> of the hidden sigmoid." });
        frames.push({ stage: bugTable(5), note: "The hidden weights and biases are about 4 to 6 times too large. The signs are right, so training would still move downhill." });
        frames.push({ stage: bugTable(8), note: "The output layer matches, because the bug sits behind it. A check of the last layer alone would miss it." });
        frames.push({ stage: stackHTML(bugTable(8), rowHTML("largest gap", [{ t: f4(Math.max(...BUG.map((g, i) => Math.abs(g - NUM[i])))), c: "is-out" }])), note: "<b>Conclusion.</b> Check every layer numerically. It costs 2 forward passes per parameter, so use it for testing on a tiny network, never for training." });
        return frames;
    },
};

const contour = (L) => ({ s: "e-idle", pts: Array.from({ length: 121 }, (_, i) => { const a = (i / 120) * 2 * Math.PI; return [Math.sqrt(L / 0.1) * Math.cos(a), Math.sqrt(L / 2) * Math.sin(a)]; }) });
const bowl = (w) => 0.1 * w[0] * w[0] + 2 * w[1] * w[1];
const walkPath = (kind, lr, n) => {
    let w = [-5, -2], v = [0, 0], m = [0, 0], s = [0, 0];
    const out = [w];
    for (let t = 1; t <= n; t++) {
        w = w.map((wi, i) => {
            const g = [0.2, 4][i] * wi;
            if (kind === "sgd") return wi - lr * g;
            if (kind === "momentum") { v[i] = 0.9 * v[i] - lr * g; return wi + v[i]; }
            m[i] = 0.9 * m[i] + 0.1 * g;
            s[i] = 0.999 * s[i] + 0.001 * g * g;
            return wi - (lr * (m[i] / (1 - 0.9 ** t))) / (Math.sqrt(s[i] / (1 - 0.999 ** t)) + 1e-8);
        });
        out.push(w);
    }
    return out;
};
const valley = (path, k, bad) => {
    const top = bad ? 10 : 4;
    const inside = ([a, b]) => a >= -5.6 && a <= 2.6 && Math.abs(b) <= top;
    const shown = path.slice(0, k + 1).filter(inside);
    return chartHTML({
        w: 540, h: 300, x: [-5.6, 2.6], y: [-top, top], xlabel: "w1 (flat direction)", ylabel: "w2 (steep)", xticks: [-5, -3, -1, 1], yticks: bad ? [-8, -4, 0, 4, 8] : [-3, 0, 3],
        curves: [...[0.4, 1.5, 3.5, 6].map(contour), { pts: shown, s: "e-act" }],
        points: [{ x: 0, y: 0, s: "n-done", r: 5 }, ...shown.map(([x, y], i) => ({ x, y, s: i === shown.length - 1 ? (bad ? "n-out" : "n-act") : "n-cmp", r: i === shown.length - 1 ? 7 : 3 }))],
    });
};

VIZ["ml53-q2-valley"] = {
    title: "A long narrow valley: three ways down from (−5, −2)",
    legend: [["lg-act", "current weights"], ["lg-cmp", "earlier steps"], ["lg-done", "minimum"], ["lg-out", "diverging"]],
    options: [{ value: "rate", label: "SGD, lr 0.55" }, { value: "momentum", label: "Momentum, lr 0.1" }, { value: "adam", label: "Adam, lr 0.1" }],
    build(opt = "rate") {
        const kind = opt === "rate" ? "sgd" : opt;
        const bad = opt === "rate";
        const path = walkPath(kind, bad ? 0.55 : 0.1, 70);
        const ks = { rate: [0, 1, 2, 3, 4, 5, 6, 7, 8], momentum: [0, 1, 2, 4, 8, 12, 20, 30, 40], adam: [0, 1, 2, 5, 10, 20, 30, 50, 70] }[opt];
        const notes = {
            rate: { 0: "Plain SGD with <code>lr = 0.55</code>. Each step multiplies <code>w2</code> by <code>1 − 4 × 0.55 = −1.2</code>.", 1: "First step: <code>w2</code> jumps across the valley to 2.4, further out than it started." },
            momentum: { 0: "Momentum with <code>μ = 0.9</code> and <code>lr = 0.1</code>. The velocity starts at 0.", 1: "The first step equals plain SGD: <code>w1</code> moves 0.1, <code>w2</code> moves 0.8." },
            adam: { 0: "Adam with <code>lr = 0.1</code>. Each weight's gradient is divided by its own size.", 1: "Gradients are 1 and 8, yet both weights move by exactly <code>0.1</code>." },
        }[opt];
        const frames = ks.map((k) => ({
            stage: stackHTML(valley(path, k, bad), rowHTML("state", [`step ${k}`, `w1 = ${path[k][0].toFixed(2)}`, `w2 = ${path[k][1].toFixed(2)}`, { t: `loss ${bowl(path[k]).toFixed(bowl(path[k]) < 1 ? 4 : 1)}`, c: bad && k ? "is-out" : "is-act" }])),
            note: notes[k] || `Step <code>${k}</code>: the loss is <code>${bowl(path[k]).toFixed(bowl(path[k]) < 1 ? 4 : 1)}</code>.`,
        }));
        const end = ks[ks.length - 1];
        const last = {
            rate: `<b>Conclusion.</b> Above <code>lr = 0.5</code> the steep weight grows at every step (loss ${bowl(path[end]).toFixed(0)} at step ${end}). The steepest direction caps the rate of plain SGD.`,
            momentum: "<b>Conclusion.</b> Momentum reaches loss below 0.01 in 40 steps against 137 for plain SGD at the same rate. It overshoots and swings on the way.",
            adam: "<b>Conclusion.</b> Adam rescales each gradient by its own size and needs 70 steps here. It is forgiving about scale, not automatically the fastest.",
        }[opt];
        frames.push({ stage: stackHTML(valley(path, end, bad), rowHTML("result", [{ t: bad ? "diverged" : `loss < 0.01 at step ${end}`, c: bad ? "is-out" : "is-done" }])), note: last });
        return frames;
    },
};

const RATES = [["0.0001", "0.3411", "314.3"], ["0.001", "0.0535", "102.3"], ["0.01", "0.0206", "70.2"], ["0.1", "0.0170", "75.5"], ["1.0", "crash", "crash"]];
const LOSS = { epochs: [1, 2, 5, 10, 25, 50], constant: [0.609, 0.398, 0.099, 0.058, 0.025, 0.021], invscaling: [0.609, 0.425, 0.247, 0.196, 0.166, 0.143] };

VIZ["ml53-q3-rate"] = {
    title: "Learning rate and schedule on the Nestly rent network",
    legend: [["lg-act", "current"], ["lg-done", "best"], ["lg-out", "crashed or starved"], ["lg-cmp", "compared"]],
    options: [{ value: "sweep", label: "Sweep the rate" }, { value: "schedule", label: "Check the schedule" }],
    build(opt = "sweep") {
        const frames = [];
        if (opt === "sweep") {
            const table = (k, best) => dataGridHTML(
                [["lr", "train loss", "validation RMSE"], ...RATES.map((r, i) => (i <= k ? r : [r[0], "?", "?"]))],
                Object.fromEntries([["0,0", "is-head"], ["0,1", "is-head"], ["0,2", "is-head"], ...RATES.flatMap((r, i) => {
                    const c = i > k ? "" : best && i === 2 ? "is-done" : r[1] === "crash" ? "is-cmp" : i === k && !best ? "is-act" : "";
                    return [0, 1, 2].map((j) => [`${i + 1},${j}`, c]);
                })]),
            );
            frames.push({ stage: table(-1), note: "Five rates, each a factor of 10 apart. Same network, same seed, judged on validation rows." });
            [
                "<code>0.0001</code>: after 100 epochs the loss is still 0.3411. Far too slow.",
                "<code>0.001</code>: better, but the validation error 102.3 EUR is still above a linear model.",
                "<code>0.01</code>: validation RMSE <code>70.2</code> EUR.",
                "<code>0.1</code>: the training loss is lower (0.0170), the validation error higher (75.5).",
                "<code>1.0</code>: the weights overflow and scikit-learn raises a <code>ValueError</code>.",
            ].forEach((note, i) => frames.push({ stage: table(i), note }));
            frames.push({ stage: table(4, true), note: "<b>Conclusion.</b> Keep <code>0.01</code>, chosen on validation rows. Training loss alone would have picked 0.1, and the test set must stay unused until the end." });
        } else {
            const rate = (e) => 0.01 / Math.sqrt(150 * e + 1);
            const chart = (k) => chartHTML({
                w: 520, h: 280, x: [0, 52], y: [0, 0.65], xlabel: "epoch", ylabel: "training loss", xticks: [0, 10, 25, 50], yticks: [0, 0.2, 0.4, 0.6],
                curves: k ? [{ pts: LOSS.epochs.slice(0, k).map((e, i) => [e, LOSS.constant[i]]), s: "e-done" }, { pts: LOSS.epochs.slice(0, k).map((e, i) => [e, LOSS.invscaling[i]]), s: "e-act" }] : [],
                points: LOSS.epochs.slice(0, k).flatMap((e, i) => [{ x: e, y: LOSS.constant[i], s: "n-done", r: 4 }, { x: e, y: LOSS.invscaling[i], s: "n-out", r: 4 }]),
                caps: k >= 4 ? [{ x: 30, y: 0.19, text: "invscaling" }, { x: 30, y: 0.055, text: "constant" }] : [],
            });
            frames.push({ stage: stackHTML(chart(0), rowHTML("start", ["lr = 0.01 for both"])), note: "The same start rate 0.01. <code>constant</code> keeps it; <code>invscaling</code> divides it by √(rows seen + 1)." });
            LOSS.epochs.forEach((e, i) => frames.push({
                stage: stackHTML(chart(i + 1), rowHTML(`epoch ${e}`, [{ t: "constant lr 0.01", c: "is-done" }, { t: `invscaling lr ${rate(e).toExponential(1)}`, c: "is-out" }])),
                note: `After epoch <code>${e}</code>: loss <code>${LOSS.constant[i]}</code> with constant, <code>${LOSS.invscaling[i]}</code> with invscaling.`,
            }));
            frames.push({ stage: stackHTML(chart(6), rowHTML("end", [{ t: "constant: 0.020 (68 epochs)", c: "is-done" }, { t: "invscaling: 0.120 (100 epochs)", c: "is-out" }])), note: "<b>Conclusion.</b> <code>invscaling</code> counts rows, so the rate shrinks 12 times within one epoch and training starves. Print the final rate when a model stops learning." });
        }
        return frames;
    },
};
    }

    /* ---- 54. Training Deep Networks: Initialisation, Regularisation & Stability */
    {
/* Gradient length per weight table, layer 1 .. layer 11 (same numbers as the first snippet of the topic). */
const G54 = {
    sigmoid: [4.6e-7, 5.2e-6, 2.1e-5, 1.1e-4, 4.7e-4, 2.1e-3, 1.1e-2, 5.1e-2, 2.3e-1, 1.0, 2.9],
    relu: [6.6, 31, 28, 31, 45, 34, 38, 49, 70, 73, 60],
};
const sup54 = (v) => (v >= 0.1 && v < 1000 ? String(+v.toPrecision(2)) : v.toExponential(1));

VIZ["ml54-backward"] = {
    title: "The gradient walks back through 10 hidden layers",
    legend: [["lg-act", "layer just reached"], ["lg-done", "already passed"]],
    options: [{ value: "sigmoid", label: "Sigmoid, Xavier" }, { value: "relu", label: "ReLU, He" }],
    build(opt = "sigmoid") {
        const g = G54[opt];
        const chart = (from) => chartHTML({
            w: 560, h: 300, x: [0, 12], y: [-7, 3], xlabel: "weight table (1 = next to the input)", ylabel: "gradient length (log scale)",
            xticks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], yticks: [-6, -4, -2, 0, 2],
            hlines: [{ y: 0, s: "e-idle" }],
            caps: [{ x: 0.3, y: -0.7, text: "length 1" }],
            curves: from < 11 ? [{ pts: g.map((v, i) => [i + 1, Math.log10(v)]).slice(from - 1), s: "e-done" }] : [],
            points: g.map((v, i) => ({ x: i + 1, y: Math.log10(v), s: i + 1 === from ? "n-act" : "n-done" })).slice(from - 1),
        });
        const stage = (from) => stackHTML(chart(from), rowHTML("reached", [from > 11 ? "nothing yet" : { t: `table ${from}: ${sup54(g[from - 1])}`, c: "is-act" }]));
        const frames = [{ stage: stage(12), note: "A forward pass is done. Backpropagation now starts at the output and works towards the input. The vertical axis counts powers of ten: −2 means 0.01." }];
        for (let k = 11; k >= 1; k--) {
            const step = k === 11 ? "The output layer gets the first gradient" : `One layer further back, the factor is <code>× ${sup54(g[k - 1] / g[k])}</code>`;
            frames.push({ stage: stage(k), note: `${step}. Table ${k} receives a gradient of length <code>${sup54(g[k - 1])}</code>.` });
        }
        frames.push({
            stage: stackHTML(chart(1), rowHTML("layer 1 / layer 11", [opt === "sigmoid" ? { t: "about 6 million times smaller", c: "is-out" } : { t: "about 9 times smaller", c: "is-done" }])),
            note: opt === "sigmoid"
                ? "<b>Conclusion.</b> Every sigmoid layer shrinks the gradient, so the first layers barely learn while the last ones do."
                : "<b>Conclusion.</b> ReLU with a He start keeps the gradient within a factor of about 10 across the network. All layers can learn.",
        });
        return frames;
    },
};

VIZ["ml54-q1-chain"] = {
    title: "Multiplying one slope per layer",
    legend: [["lg-act", "current layer"], ["lg-done", "passed"], ["lg-cmp", "gradient below 0.001"]],
    options: [{ value: "sigmoid", label: "Sigmoid" }, { value: "relu", label: "ReLU" }],
    build(opt = "sigmoid") {
        const steps = [];
        let a = 1, grad = 1;
        for (let i = 0; i < 10; i++) {
            const prev = a;
            a = opt === "sigmoid" ? 1 / (1 + Math.exp(-a)) : Math.max(a, 0);
            const slope = opt === "sigmoid" ? a * (1 - a) : prev > 0 ? 1 : 0;
            grad *= slope;
            steps.push({ a, slope, grad });
        }
        const stage = (k) => {
            const marks = {};
            for (let i = 0; i < k; i++) marks[`${i < 5 ? 1 : 3},${i % 5}`] = i === k - 1 ? "is-act" : steps[i].grad < 1e-3 ? "is-cmp" : "is-done";
            const head = (from) => [0, 1, 2, 3, 4].map((j) => "layer " + (from + j));
            const grads = (from) => [0, 1, 2, 3, 4].map((j) => (from - 1 + j < k ? sup54(steps[from - 1 + j].grad) : "·"));
            for (let j = 0; j < 5; j++) { marks[`0,${j}`] = "is-head"; marks[`2,${j}`] = "is-head"; }
            const s = steps[k - 1];
            return stackHTML(
                dataGridHTML([head(1), grads(1), head(6), grads(6)], marks),
                rowHTML("output a", [k ? s.a.toFixed(3) : "input 1.000"]),
                rowHTML("local slope", [k ? { t: s.slope.toFixed(3), c: "is-act" } : "none yet"]),
                rowHTML("gradient", [k ? sup54(s.grad) : "1"]));
        };
        const frames = [{ stage: stage(0), note: "Ten layers, one unit each, weight 1. The boxes will hold the gradient after each layer." }];
        for (let k = 1; k <= 10; k++) frames.push({ stage: stage(k), note: `Layer ${k}: output <code>${steps[k - 1].a.toFixed(3)}</code>, slope <code>${steps[k - 1].slope.toFixed(3)}</code>. Gradient so far <code>${sup54(steps[k - 1].grad)}</code>.` });
        frames.push({
            stage: stackHTML(stage(10), rowHTML("result", [opt === "sigmoid" ? { t: "signal lost", c: "is-out" } : { t: "signal kept", c: "is-done" }])),
            note: opt === "sigmoid"
                ? "<b>Conclusion.</b> Ten slopes below 0.25 leave <code>2.8e-7</code>. The first layer would learn millions of times more slowly."
                : "<b>Conclusion.</b> ReLU passes a gradient of 1 while the value is positive. With a negative value it passes nothing, the price of this shortcut.",
        });
        return frames;
    },
};

const TWIN54 = (start) => {
    const scale = (a) => {
        const m = a.reduce((s, v) => s + v, 0) / a.length;
        const sd = Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length);
        return a.map((v) => (v - m) / sd);
    };
    const area = scale([30, 45, 50, 62, 70, 85, 100, 120]);
    const dist = scale([2, 5, 1, 6, 3, 8, 4, 10]);
    const t = scale([700, 780, 950, 900, 1150, 1100, 1500, 1450]);
    const W = start === "same" ? [[0.5, 0.5], [0.5, 0.5]] : [[0.6, 0.1], [-0.2, -0.7]];
    const v = start === "same" ? [0.5, 0.5] : [0.3, 0.8];
    const hidden = (i) => W.map(([a, d]) => Math.tanh(a * area[i] + d * dist[i]));
    const error = (i) => hidden(i).reduce((s, h, k) => s + h * v[k], 0) - t[i];
    const out = [];
    const snap = (step) => out.push({ step, W: W.map((w) => w.slice()), v: v.slice(), mse: t.reduce((s, _, i) => s + error(i) ** 2, 0) / 8 });
    snap(0);
    for (let step = 1; step <= 2000; step++) {
        const gv = [0, 0], gW = [[0, 0], [0, 0]];
        for (let i = 0; i < 8; i++) {
            const h = hidden(i), e = error(i);
            for (const k of [0, 1]) {
                const back = e * v[k] * (1 - h[k] ** 2);
                gv[k] += e * h[k] / 8;
                gW[k][0] += back * area[i] / 8;
                gW[k][1] += back * dist[i] / 8;
            }
        }
        for (const k of [0, 1]) { v[k] -= 0.1 * gv[k]; W[k][0] -= 0.1 * gW[k][0]; W[k][1] -= 0.1 * gW[k][1]; }
        if ([1, 10, 50, 100, 200, 500, 1000, 2000].includes(step)) snap(step);
    }
    return out;
};

VIZ["ml54-q2-twins"] = {
    title: "Two hidden units, step by step",
    legend: [["lg-act", "hidden unit 1"], ["lg-cmp", "hidden unit 2"]],
    options: [{ value: "same", label: "Every weight 0.5" }, { value: "random", label: "Random start" }],
    build(opt = "same") {
        const snaps = TWIN54(opt);
        const nodes = {
            a: { x: 20, y: 30, w: 100, h: 40, label: "area" }, d: { x: 20, y: 150, w: 100, h: 40, label: "distance" },
            h1: { x: 250, y: 30, w: 140, h: 40, label: "unit 1" }, h2: { x: 250, y: 150, w: 140, h: 40, label: "unit 2" },
            o: { x: 500, y: 90, w: 100, h: 40, label: "rent" },
        };
        const edges = [{ a: "a", b: "h1" }, { a: "d", b: "h1" }, { a: "a", b: "h2" }, { a: "d", b: "h2" }, { a: "h1", b: "o" }, { a: "h2", b: "o" }];
        const f = (x) => x.toFixed(3);
        const stage = (s) => stackHTML(
            scene(620, 225, nodes, edges, {
                n: { h1: "n-act", h2: "n-cmp" },
            }),
            rowHTML("unit 1 weights", [{ t: `area ${f(s.W[0][0])}, distance ${f(s.W[0][1])}`, c: "is-act" }]),
            rowHTML("unit 2 weights", [{ t: `area ${f(s.W[1][0])}, distance ${f(s.W[1][1])}`, c: "is-cmp" }]),
            rowHTML(`step ${s.step}`, [`output weights ${f(s.v[0])} and ${f(s.v[1])}`, `squared error ${s.mse.toFixed(4)}`]));
        const frames = snaps.map((s, i) => ({
            stage: stage(s),
            note: i === 0
                ? (opt === "same" ? "Every weight starts at <code>0.5</code>. The two units are copies of each other." : "The starting weights are unequal. The two units compute different things from step one.")
                : `After step <code>${s.step}</code> the error is <code>${s.mse.toFixed(4)}</code>. ${opt === "same" ? "Both units moved by exactly the same amount." : "Each unit moved its own way."}`,
        }));
        frames.push({
            stage: stackHTML(stage(snaps[snaps.length - 1]), rowHTML("verdict", [opt === "same" ? { t: "one unit paid twice", c: "is-out" } : { t: "two separate units", c: "is-done" }])),
            note: opt === "same"
                ? "<b>Conclusion.</b> Identical starts give identical gradients for ever. The layer has the power of one unit. Always start at random."
                : "<b>Conclusion.</b> A random start lets the units differ. The gain is small on this nearly straight data, but a wide layer needs it to be wide at all.",
        });
        return frames;
    },
};

VIZ["ml54-q3-stopping"] = {
    title: "Early stopping on 15 validation flats",
    legend: [["lg-act", "current epoch"], ["lg-done", "best so far"], ["lg-cmp", "earlier epochs"]],
    build() {
        const s = [0.438, 0.674, 0.816, 0.872, 0.88, 0.901, 0.913, 0.925, 0.935, 0.946, 0.957, 0.966, 0.967, 0.963, 0.962, 0.962, 0.964, 0.964, 0.958, 0.959, 0.964, 0.965, 0.957, 0.963];
        let best = -1e9, wait = 0;
        const state = s.map((v, i) => {
            wait = v < best + 0.0001 ? wait + 1 : 0;
            let at = i;
            if (v > best) best = v;
            else at = s.indexOf(best);
            return { wait, at, best };
        });
        const stage = (n) => {
            const q = state[n - 1];
            return stackHTML(
                chartHTML({
                    w: 560, h: 280, x: [0, 25], y: [0.4, 1.02], xlabel: "epoch", ylabel: "validation R²", xticks: [1, 5, 9, 13, 17, 21, 24], yticks: [0.4, 0.6, 0.8, 1],
                    vlines: [{ x: q.at + 1, s: "e-done" }],
                    curves: [{ pts: s.slice(0, n).map((v, i) => [i + 1, v]), s: "e-idle" }],
                    points: s.slice(0, n).map((v, i) => ({ x: i + 1, y: v, r: 5, s: i === n - 1 ? "n-act" : i === q.at ? "n-done" : "n-cmp" })),
                }),
                rowHTML("patience", [`best ${q.best.toFixed(3)} at epoch ${q.at + 1}`, { t: `${q.wait} epochs without gain (limit 10)`, c: q.wait > 10 ? "is-out" : "" }]));
        };
        const frames = [1, 2, 3, 6, 10, 13, 14, 16, 18, 20, 22, 23, 24].map((n) => ({
            stage: stage(n),
            note: n === 24
                ? "Epoch 24: the eleventh epoch without a gain of at least <code>0.0001</code>. That is more than <code>n_iter_no_change=10</code>, so training stops."
                : `Epoch ${n}: score <code>${s[n - 1].toFixed(3)}</code>, best <code>${state[n - 1].best.toFixed(3)}</code> at epoch ${state[n - 1].at + 1}, waiting count <code>${state[n - 1].wait}</code>.`,
        }));
        frames.push({
            stage: stackHTML(stage(24), rowHTML("kept", [{ t: "weights of epoch 13", c: "is-done" }])),
            note: "<b>Conclusion.</b> The network goes back to the epoch 13 weights. Test RMSE is <code>82.7</code> EUR instead of <code>101.1</code>, at the price of 15 flats not used for training.",
        });
        return frames;
    },
};
    }

    /* ---- 55. A Map of Deep Learning: CNNs, RNNs & Transformers */
    {
const X = [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 0, 0], [1, 1, 0, 0]];
const K = [[-1, 1], [-1, 1]];
const padded = (p) => Array.from({ length: 4 + 2 * p }, (_, i) => Array.from({ length: 4 + 2 * p }, (_, j) => X[i - p]?.[j - p] ?? 0));
const windowSum = (P, r, c) => K.reduce((s, row, a) => s + row.reduce((t, w, b) => t + w * P[r + a][c + b], 0), 0);
const sumText = (P, r, c) => [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => `${P[r + a][c + b]}×(${K[a][b]})`).join(" + ");

/* One stage: the (padded) input with the current window, and the output grid filled so far */
const convStage = (p, s, step) => {
    const P = padded(p);
    const size = Math.floor((P.length - 2) / s) + 1;
    const r = step < 0 ? 0 : Math.floor(step / size), c = step < 0 ? 0 : step % size;
    const n = P.length, u = n > 4 ? 34 : 42, x0 = 20, y0 = 34, ox = 360;
    let b = capHTML(x0 + (n * u) / 2, 20, p ? "floor plan with zero padding" : "floor plan (1 = wall ink)");
    b += capHTML(ox + (size * 46) / 2, 20, "output");
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const inWin = step >= 0 && step < size * size && i >= r * s && i < r * s + 2 && j >= c * s && j < c * s + 2;
        const pad = i < p || j < p || i >= n - p || j >= n - p;
        b += rectSVG(x0 + j * u, y0 + i * u, u - 4, u - 4, inWin ? "is-act" : P[i][j] ? "is-cmp" : "");
        b += capHTML(x0 + j * u + (u - 4) / 2, y0 + i * u + (u - 4) / 2 + 4, pad ? "pad" : String(P[i][j]));
    }
    for (let k = 0; k < size * size; k++) {
        const i = Math.floor(k / size), j = k % size;
        b += rectSVG(ox + j * 46, y0 + i * 46, 42, 42, k === step ? "is-act" : k < step ? "is-done" : "");
        if (k <= step) b += capHTML(ox + j * 46 + 21, y0 + i * 46 + 25, String(windowSum(P, i * s, j * s)));
    }
    b += capHTML(ox, y0 + 172, "kernel rows: (−1, 1) and (−1, 1)", "start");
    return svgHTML(560, Math.max(230, y0 + n * u + 8), b);
};

VIZ["ml55-conv-slide"] = {
    title: "A 2×2 edge kernel sliding over the 4×4 floor plan",
    legend: [["lg-act", "current window"], ["lg-done", "computed output"], ["lg-cmp", "wall pixel"]],
    build() {
        const frames = [{ stage: convStage(0, 1, -1), note: "The floor plan is a grid of numbers. The kernel will visit every 2×2 window: 3 across and 3 down." }];
        const P = padded(0);
        for (let k = 0; k < 9; k++) {
            const r = Math.floor(k / 3), c = k % 3, v = windowSum(P, r, c);
            const read = v > 0 ? "ink starts here" : v < 0 ? "ink ends here" : "no left-to-right change";
            frames.push({ stage: convStage(0, 1, k), note: `Window ${k + 1}: <code>${sumText(P, r, c)} = ${v}</code>, ${read}.` });
        }
        frames.push({ stage: convStage(0, 1, 9), note: "<b>Conclusion.</b> Four weights produced a 3×3 map of vertical edges. The same weights work at every position, but each output sees only a 2×2 patch." });
        return frames;
    },
};

VIZ["ml55-q1-pad-stride"] = {
    title: "Output size with and without padding and stride",
    legend: [["lg-act", "current window"], ["lg-done", "computed output"], ["lg-cmp", "wall ink"]],
    options: [{ value: "plain", label: "p = 0, s = 1" }, { value: "pad", label: "p = 1, s = 2" }],
    build(opt = "plain") {
        const [p, s] = opt === "pad" ? [1, 2] : [0, 1];
        const P = padded(p);
        const size = Math.floor((P.length - 2) / s) + 1;
        const frames = [{ stage: convStage(p, s, -1), note: `Formula: <code>(4 − 2 + 2×${p}) / ${s} + 1 = ${size}</code>, so the output is ${size}×${size}.` }];
        for (let k = 0; k < size * size; k++) {
            const r = Math.floor(k / size) * s, c = (k % size) * s;
            frames.push({ stage: convStage(p, s, k), note: `Window starts at row ${r}, column ${c}: <code>${sumText(P, r, c)} = ${windowSum(P, r, c)}</code>.` });
        }
        frames.push({ stage: convStage(p, s, size * size), note: p ? "<b>Conclusion.</b> Padding lets the border take part, stride 2 skips positions. Both runs give 3×3 here, but they look at different windows." : "<b>Conclusion.</b> No padding: the output is smaller than the input, and corner pixels take part in only one output each." });
        return frames;
    },
};

/* ---- RNN: states forward, gradient factors backward */
const REQ = [740, 714, 690, 696];
const XS = REQ.map((r) => (r - 800) / 100);
const HS = XS.reduce((a, x) => a.concat(Math.tanh(0.5 * x + 0.8 * (a.length ? a[a.length - 1] : 0))), []);
const FS = HS.map((h) => 0.8 * (1 - h * h));

VIZ["ml55-q2-vanishing"] = {
    title: "Four months forward, then the gradient back",
    legend: [["lg-act", "current step"], ["lg-done", "state computed"], ["lg-out", "gradient fading"]],
    build() {
        const draw = (done, back) => {
            let b = "";
            for (let i = 0; i < 4; i++) {
                const x = 40 + i * 150;
                const state = back >= 0 && i === back ? "n-act" : back >= 0 && i > back ? "n-out" : i === done && back < 0 ? "n-act" : i <= done ? "n-done" : "n-idle";
                b += capHTML(x + 45, 22, `month ${i + 1}: ${REQ[i]}`);
                b += arrowHTML(x + 45, 30, x + 45, 58);
                b += boxHTML(x, 62, 90, 46, i <= done ? `h = ${HS[i].toFixed(3)}` : "h = ?", state);
                if (i < 3) b += arrowHTML(x + 92, 85, x + 148, 85, i < done ? "e-done" : "e-idle");
                if (back >= 0 && i >= back) b += capHTML(x + 45, 134, `factor ${FS[i].toFixed(3)}`);
            }
            if (back >= 0) {
                const g = FS.slice(back).reduce((a, v) => a * v, 1);
                b += capHTML(320, 168, "gradient that reaches back this far");
                b += rectSVG(120, 180, 400, 18, "");
                b += rectSVG(120, 180, Math.max(3, 400 * g), 18, "is-out");
                b += capHTML(320, 218, g.toFixed(3));
            }
            return svgHTML(640, 230, b);
        };
        const frames = [{ stage: draw(-1, -1), note: "The state starts at 0. Inputs are <code>(requests − 800) / 100</code>. The weights 0.5 and 0.8 are reused every month." }];
        for (let i = 0; i < 4; i++) frames.push({ stage: draw(i, -1), note: `Month ${i + 1}: <code>h = tanh(0.5 × (${XS[i].toFixed(2)}) + 0.8 × ${i ? "(" + HS[i - 1].toFixed(3) + ")" : "0"}) = ${HS[i].toFixed(3)}</code>.` });
        for (let i = 3; i >= 0; i--) {
            const g = FS.slice(i).reduce((a, v) => a * v, 1);
            frames.push({ stage: draw(3, i), note: `Back through month ${i + 1}: factor <code>0.8 × (1 − h²) = ${FS[i].toFixed(3)}</code>. Product so far: <code>${g.toFixed(3)}</code>.` });
        }
        frames.push({ stage: draw(3, 0).replace("gradient that reaches back this far", "after 4 months only this much is left"), note: "<b>Conclusion.</b> A product of factors below 1 fades fast. Gates give the memory a path with factors near 1, at the price of more parameters." });
        return frames;
    },
};

/* ---- attention for three words */
const WORDS = ["pay", "deposit", "today"];
const E = [[1, 0], [0, 1], [1, 1]];
const softmax = (s) => { const e = s.map(Math.exp); const t = e.reduce((a, b) => a + b, 0); return e.map((v) => v / t); };
const SC = E.map((q) => E.map((k) => (2 * (q[0] * k[0] + q[1] * k[1])) / Math.SQRT2));
const W = SC.map(softmax);
const OUT = W.map((w) => [0, 1].map((c) => w.reduce((s, v, j) => s + v * 10 * E[j][c], 0)));

VIZ["ml55-q3-attention"] = {
    title: "Attention weights for pay, deposit, today",
    legend: [["lg-act", "current row"], ["lg-done", "finished"]],
    build() {
        const grid = (row, stage) => {
            const rows = [["query \\ key", ...WORDS, "new vector"]];
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "0,4": "is-head" };
            WORDS.forEach((w, i) => {
                const shown = i < row ? 3 : i === row ? stage : 0;
                const vals = shown === 0 ? ["", "", ""] : (shown === 1 ? SC[i].map((v) => v.toFixed(2)) : W[i].map((v) => v.toFixed(2)));
                rows.push([w, ...vals, shown === 3 ? `(${OUT[i][0].toFixed(1)}, ${OUT[i][1].toFixed(1)})` : ""]);
                marks[`${i + 1},0`] = "is-head";
                if (i === row && shown < 3) [1, 2, 3].forEach((c) => { marks[`${i + 1},${c}`] = "is-act"; });
                if (shown === 3) [1, 2, 3, 4].forEach((c) => { marks[`${i + 1},${c}`] = "is-done"; });
            });
            return dataGridHTML(rows, marks);
        };
        const frames = [{ stage: grid(-1, 0), note: "Each word has a query <code>2x</code>, a key <code>x</code> and a value <code>10x</code>. We fill one row per word." }];
        WORDS.forEach((w, i) => {
            frames.push({ stage: grid(i, 1), note: `"${w}": dot products of its query with the three keys, divided by <code>√2</code>.` });
            frames.push({ stage: grid(i, 2), note: `Softmax turns the row into weights that sum to 1: <code>${W[i].map((v) => v.toFixed(2)).join(", ")}</code>.` });
            frames.push({ stage: grid(i, 3), note: `Mix the values with those weights: "${w}" becomes <code>(${OUT[i][0].toFixed(1)}, ${OUT[i][1].toFixed(1)})</code>.` });
        });
        frames.push({ stage: stackHTML(grid(3, 3), rowHTML("cost", ["3 words", "9 scores", "6 words would need 36"])), note: "<b>Conclusion.</b> Every word mixes in every word, all rows at once. The price is a score for every pair, which grows with the square of the length." });
        return frames;
    },
};
    }

    /* ---- 56. Saving, Loading & Serving Models */
    {
const ml56Flow = (on = {}, sub = {}) => scene(640, 96, {
    req: { x: 6, y: 22, w: 104, h: 44, label: "request" },
    chk: { x: 140, y: 22, w: 104, h: 44, label: "check" },
    pre: { x: 274, y: 22, w: 104, h: 44, label: "encode+scale" },
    mod: { x: 408, y: 22, w: 90, h: 44, label: "ridge" },
    ans: { x: 528, y: 22, w: 106, h: 44, label: "answer" },
}, [{ a: "req", b: "chk" }, { a: "chk", b: "pre" }, { a: "pre", b: "mod" }, { a: "mod", b: "ans" }], { n: on, sub });

VIZ["ml56-serve-request"] = {
    title: "One request through the loaded pipeline: a 111 m² flat",
    legend: [["lg-act", "current step"], ["lg-done", "finished"], ["lg-out", "rejected"]],
    build() {
        const frames = [];
        const add = (stage, note) => frames.push({ stage, note });
        const done = (k) => Object.fromEntries(["req", "chk", "pre", "mod", "ans"].slice(0, k).map((id) => [id, "n-done"]));
        const show = (k, active, extra, sub = {}) => stackHTML(ml56Flow({ ...done(k), [active]: "n-act" }, sub), extra);
        const raw = rowHTML("flat", ["area 111", "rooms 4", "7.7 km", "age 50", "balcony 1", "North", "electric"]);
        add(stackHTML(ml56Flow(), rowHTML("start-up", ["model.joblib loaded once"])), "The service starts and loads the pipeline from the file <b>once</b>.");
        add(show(0, "req", raw), "A request arrives with seven raw values, exactly as a person would type them.");
        add(show(1, "chk", stackHTML(raw, rowHTML("check", [{ t: "all fields present", c: "is-done" }, { t: "ranges ok", c: "is-done" }, { t: "categories known", c: "is-done" }]))), "Our own code checks fields, ranges and categories before the model sees anything.");
        add(show(2, "pre", stackHTML(raw, rowHTML("one-hot", [{ t: "North = 1", c: "is-act" }, { t: "electric = 1", c: "is-act" }, "other 6 = 0"]))), "The encoder turns the two words into eight columns of 0 and 1.");
        add(show(2, "pre", rowHTML("scaled", [{ t: "area 0.877", c: "is-act" }, { t: "rooms 0.726", c: "is-act" }, { t: "distance 0.555", c: "is-act" }, { t: "age 1.025", c: "is-act" }, { t: "balcony 0.935", c: "is-act" }])), "The scaler applies the means and spreads it learned in training. 111 m² becomes <code>0.877</code>.");
        add(show(3, "mod", stackHTML(rowHTML("start", ["1095.3"]), rowHTML("size", [{ t: "area +274.9", c: "is-act" }, { t: "rooms +14.3", c: "is-act" }]))), "Ridge starts at its intercept and adds one term per column. Area adds the most.");
        add(show(3, "mod", stackHTML(rowHTML("start", ["1095.3"]), rowHTML("size", ["area +274.9", "rooms +14.3"]), rowHTML("rest", [{ t: "distance −44.3", c: "is-act" }, { t: "age −34.6", c: "is-act" }, { t: "balcony +23.2", c: "is-act" }, { t: "North −3.6", c: "is-act" }, { t: "electric −24.5", c: "is-act" }]))), "The other terms move the sum down and up. The total is <code>1300.8</code>.");
        add(show(4, "ans", rowHTML("response", [{ t: "rent 1301 EUR", c: "is-done" }]), { ans: "1301 EUR" }), "The service returns <code>1301</code> EUR.");
        add(show(0, "req", rowHTML("flat", [{ t: "area −70", c: "is-out" }, "rooms 4", "7.7 km", "age 50", "balcony 1", "North", "electric"])), "A second request has a typing mistake: an area of <code>−70</code>.");
        add(stackHTML(ml56Flow({ req: "n-done", chk: "n-out" }, { chk: "refused" }), rowHTML("response", [{ t: "area_m2 must be between 20 and 200", c: "is-out" }])), "The check refuses it. Without the check the pipeline would still answer, with a negative rent.");
        add(stackHTML(ml56Flow(done(5)), rowHTML("kept", [{ t: "one file", c: "is-done" }, { t: "one check", c: "is-done" }, { t: "raw input", c: "is-done" }])), "<b>Conclusion.</b> The file does the preprocessing and the maths. Your code must guard the door: the price is a few rules to keep up to date.");
        return frames;
    },
};

VIZ["ml56-q1-by-name"] = {
    title: "What the file remembers about add_log",
    legend: [["lg-act", "current step"], ["lg-done", "found"], ["lg-out", "missing"]],
    options: [{ value: "script", label: "Function in the script" }, { value: "module", label: "Function in a module" }],
    build(opt = "script") {
        const mod = opt === "module";
        const where = mod ? "features.add_log" : "__main__.add_log";
        const it = (text, cls) => (cls ? { text, cls } : text);
        const view = (train, file, serve) => panesHTML([
            { title: "training", items: train, empty: "nothing yet" },
            { title: "model.joblib", items: file, empty: "not written" },
            { title: "service", items: serve, empty: "not started" },
        ]);
        const fn = mod ? "features.py: add_log" : "script: add_log";
        const data = ["step names", "coefficients"];
        const svc = mod ? ["service.py", "features.py"] : ["service.py"];
        const frames = [];
        const add = (stage, note) => frames.push({ stage, note });
        add(view([it(fn, "is-act")], [], []), mod ? "Mia puts <code>add_log</code> in <code>features.py</code>, a file that both sides install." : "Mia writes <code>add_log</code> directly in her training script.");
        add(view([fn, it("fit pipeline", "is-act")], [], []), "She fits the pipeline. The function is one of its steps.");
        add(view([fn, "fit pipeline"], data.map((d) => it(d, "is-act")), []), "<code>joblib.dump</code> writes the step names and the learned numbers.");
        add(view([fn, "fit pipeline"], [...data, it(where, "is-act")], []), `For the function it writes only an address: <code>${where}</code>. The body is not copied.`);
        add(view([fn, "fit pipeline"], [...data, where], svc.map((s) => it(s, "is-act"))), mod ? "The service is another program. It has its own script and also <code>features.py</code>." : "The service is another program. Its <code>__main__</code> is <code>service.py</code>.");
        add(view([fn], [...data, it(where, "is-act")], svc), "<code>joblib.load</code> reads the address and goes to look it up.");
        add(view([fn], [...data, where], mod ? ["service.py", it("features.add_log found", "is-done")] : ["service.py", it("add_log not found", "is-out")]), mod ? "It imports <code>features</code> and finds the function." : "There is no <code>add_log</code> in <code>service.py</code>. Python raises <code>AttributeError</code>.");
        add(view([fn], [...data, where], [mod ? it("predict 70 m² → 1143", "is-done") : it("service does not start", "is-out")]), mod ? "<b>Conclusion.</b> A name in an importable module loads anywhere. The price: that module is now part of the release and must match the model." : "<b>Conclusion.</b> The file stores names, not code. Anything defined in the training script is missing elsewhere; move it to a module.");
        return frames;
    },
};

VIZ["ml56-q2-scaler"] = {
    title: "A 70 m² flat in the service",
    legend: [["lg-act", "current step"], ["lg-done", "correct"], ["lg-out", "wrong"]],
    options: [{ value: "alone", label: "Model saved alone" }, { value: "pipe", label: "Pipeline saved" }],
    build(opt = "alone") {
        const ok = opt === "pipe";
        const mean = 81.2067, std = 33.9557, b = 1102.33, w = 325.74, area = 70;
        const z = (area - mean) / std, x = ok ? z : area;
        const out = Math.round(b + w * x), shown = ok ? z.toFixed(3) : String(area);
        const flow = (n, sub = {}) => scene(620, 100, {
            req: { x: 8, y: 24, w: 110, h: 44, label: "area 70" },
            sc: { x: 178, y: 24, w: 120, h: 44, label: ok ? "scaler" : "no scaler" },
            mod: { x: 358, y: 24, w: 110, h: 44, label: "linear" },
            ans: { x: 508, y: 24, w: 104, h: 44, label: "rent" },
        }, [{ a: "req", b: "sc" }, { a: "sc", b: "mod" }, { a: "mod", b: "ans" }], { n: n, sub });
        const scState = ok ? "n-done" : "n-out";
        const frames = [];
        const add = (n, sub, row, note) => frames.push({ stage: stackHTML(flow(n, sub), row), note });
        add({}, {}, rowHTML("loaded", [ok ? "scaler + linear model" : "linear model only"]), ok ? "The file holds the scaler and the model together." : "The file holds only the model. The scaler stayed in the notebook.");
        add({ req: "n-act" }, {}, rowHTML("request", [{ t: "area 70 m²", c: "is-act" }]), "A request asks for a flat of <code>70</code> m².");
        add({ req: "n-done", sc: ok ? "n-act" : "n-out" }, { sc: ok ? "81.21 / 33.96" : "step skipped" }, rowHTML("value", [{ t: shown, c: ok ? "is-act" : "is-out" }]), ok ? `The scaler computes <code>(70 − 81.21) / 33.96 = ${z.toFixed(3)}</code>.` : "Nothing scales the value. It stays <code>70</code>, and no error appears.");
        add({ req: "n-done", sc: scState, mod: "n-act" }, {}, rowHTML("term", [{ t: `325.74 × ${shown} = ${(w * x).toFixed(1)}`, c: "is-act" }]), `The model multiplies what it gets by its weight: <code>${(w * x).toFixed(1)}</code>.`);
        add({ req: "n-done", sc: scState, mod: "n-act" }, {}, rowHTML("sum", [`1102.33`, { t: `${(w * x).toFixed(1)}`, c: "is-act" }, { t: `= ${out}`, c: "is-act" }]), "It adds the intercept, the rent of an average flat.");
        add({ req: "n-done", sc: scState, mod: "n-done", ans: ok ? "n-done" : "n-out" }, { ans: `${out} EUR` }, rowHTML("answer", [{ t: `${out} EUR`, c: ok ? "is-done" : "is-out" }]), ok ? `The answer is <code>${out}</code> EUR, a sensible rent.` : `The answer is <code>${out}</code> EUR. The model read 70 as 70 standard deviations above average.`);
        add({ req: "n-done", sc: scState, mod: "n-done", ans: ok ? "n-done" : "n-out" }, { ans: `${out} EUR` }, rowHTML("check", [ok ? { t: "matches the notebook", c: "is-done" } : { t: "notebook said 995", c: "is-out" }]), ok ? "A stored example row would give the same number as in training." : "A stored example row with its expected answer would have caught this at deployment.");
        add({ sc: scState, ans: ok ? "n-done" : "n-out" }, { ans: `${out} EUR` }, rowHTML("release", [ok ? { t: "one object, nothing forgotten", c: "is-done" } : { t: "two objects, one lost", c: "is-out" }]), ok ? "<b>Conclusion.</b> Save the whole pipeline and send it raw values. The price: any changed step means saving it all again." : "<b>Conclusion.</b> A model without its preprocessing fails silently. Save the whole pipeline, never the model alone.");
        return frames;
    },
};
    }

    /* ---- 57. Scaling & Performance: Parallelism, Big Data & GPUs */
    {
const rmseChart = (xr, yr, pts, ylabel = "test RMSE in EUR", yticks = [], xlabel = "chunks seen") => chartHTML({
    w: 540, h: 250, x: xr, y: yr, xlabel, ylabel, xticks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], yticks,
    hlines: [{ y: 61, s: "e-done" }],
    caps: [{ x: 5, y: yr[0] + (yr[1] - yr[0]) * 0.8, text: "dashed line: whole table, 61" }],
    curves: pts.length > 1 ? [{ pts: pts.map((v, i) => [i + 1, Math.min(v, yr[1])]), s: "e-act" }] : [],
    points: pts.map((v, i) => ({ x: i + 1, y: Math.min(v, yr[1]), s: i === pts.length - 1 ? "n-act" : "n-cmp", r: 5 })),
});
const chunkRow = (order, step) => rowHTML("file", Array.from({ length: 10 }, (_, i) => {
    const pos = order.indexOf(i);
    return { t: `c${i + 1}`, c: pos === step ? "is-act" : pos < step && pos >= 0 ? "is-done" : "" };
}));
const inOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

VIZ["ml57-stream"] = {
    title: "10,000 flats, 1,000 in memory at a time",
    legend: [["lg-act", "chunk in memory"], ["lg-done", "used and thrown away"], ["lg-cmp", "earlier result"]],
    build() {
        const e = [124.2, 63.7, 60.9, 60.9, 61.0, 61.2, 61.2, 61.3, 61.1, 61.0];
        const pic = (step, n) => stackHTML(chunkRow(inOrder, step), rmseChart([0.5, 10.5], [55, 130], e.slice(0, n), "test RMSE in EUR", [60, 80, 100, 120]));
        const frames = [{ stage: pic(-1, 0), note: "The file has 10 chunks of 1,000 flats. A first pass has fitted the scaler with <code>partial_fit</code>. The model has seen nothing yet." }];
        e.forEach((v, i) => frames.push({ stage: pic(i, i + 1), note: `Read chunk ${i + 1}, call <code>partial_fit</code>, forget the chunk. Flats seen: <code>${(i + 1) * 1000}</code>. Test RMSE: <code>${v.toFixed(1)}</code>.` }));
        frames.push({ stage: pic(10, 10), note: "<b>Conclusion.</b> One pass reaches the error of Ridge on the whole table (<code>61</code>) with a tenth of the rows in memory. It works because the file is in random order and the model is linear." });
        return frames;
    },
};

VIZ["ml57-q1-threads"] = {
    title: "8 cores, a search with worker processes",
    legend: [["lg-act", "being counted"], ["lg-done", "one thread per core"], ["lg-cmp", "waiting for a core"]],
    options: [{ value: "bad", label: "OMP_NUM_THREADS=8" }, { value: "good", label: "1 thread per worker" }],
    build(opt = "bad") {
        const per = opt === "bad" ? 8 : 1;
        const pic = (workers, verdict) => {
            const cells = [];
            for (let r = 0; r < 8; r++) {
                const row = [`worker ${r + 1}`];
                for (let c = 0; c < 8; c++) row.push(r < workers && c < per ? "T" : "");
                cells.push(row);
            }
            const marks = {};
            for (let r = 0; r < workers; r++) for (let c = 0; c < per; c++) marks[`${r},${c + 1}`] = r === workers - 1 && !verdict ? "is-act" : r * per + c < 8 ? "is-done" : "is-cmp";
            const total = workers * per;
            return stackHTML(dataGridHTML(cells, marks), rowHTML("count", [{ t: `${total} threads`, c: total > 8 ? "is-out" : "is-done" }, "8 cores"]));
        };
        const frames = [{ stage: pic(0, false), note: `The search starts 8 workers. Each worker will run <code>${per}</code> thread${per > 1 ? "s" : ""}. ${opt === "bad" ? "The variable in the shell profile decides that." : "That is <code>8 // 8 = 1</code>."}` }];
        for (let w = 1; w <= 8; w++) frames.push({ stage: pic(w, false), note: `Worker ${w} starts. Busy threads: <code>${w} × ${per} = ${w * per}</code>. ${w * per > 8 ? "More threads than cores: they take turns." : "Every thread has a core."}` });
        frames.push({ stage: pic(8, true), note: opt === "bad" ? "<b>Conclusion.</b> 64 threads share 8 cores. Time goes into switching. Unset the variable or limit the workers with <code>inner_max_num_threads</code>." : "<b>Conclusion.</b> 8 threads on 8 cores. All the work is parallel at the outer level, which suits a search with many candidates." });
        return frames;
    },
};

VIZ["ml57-q2-sorted"] = {
    title: "A file sorted by area, read in 10 chunks",
    legend: [["lg-act", "current chunk"], ["lg-done", "seen"], ["lg-cmp", "earlier result"]],
    options: [{ value: "naive", label: "File order, first-chunk scaler" }, { value: "good", label: "Full scaler, random order" }],
    build(opt = "naive") {
        const areas = ["25-36", "36-48", "48-59", "59-70", "70-83", "83-95", "95-106", "106-118", "118-129", "129-140"];
        const order = opt === "naive" ? inOrder : [4, 6, 2, 7, 3, 5, 9, 0, 8, 1];
        const e = opt === "naive" ? [85.9, 170.7, 88.6, 95.7, 93.1, 65.7, 65.3, 66.3, 67.8, 80.1] : [536.5, 343.2, 183.9, 79.4, 69.0, 67.7, 63.7, 61.9, 61.4, 61.2];
        const yr = [0, 210];
        const pic = (step, n) => stackHTML(chunkRow(order, step), rmseChart([0.5, 10.5], yr, e.slice(0, n), "test RMSE in EUR (cut at 210)", [50, 100, 150, 200]));
        const frames = [{ stage: pic(-1, 0), note: opt === "naive" ? "The scaler learns from chunk 1 only: mean area <code>31</code> m2. The true mean is <code>83</code> m2." : "A first pass fits the scaler on all chunks: mean area <code>83</code> m2. Then the chunks are visited in random order." }];
        e.forEach((v, i) => frames.push({ stage: pic(i, i + 1), note: `Step ${i + 1}: chunk c${order[i] + 1}, areas <code>${areas[order[i]]}</code> m2. Test RMSE: <code>${v.toFixed(1)}</code>${v > 210 ? " (above the chart)" : ""}.` }));
        frames.push({ stage: pic(10, 10), note: opt === "naive" ? "<b>Conclusion.</b> The error jumps with whatever the model saw last and ends at <code>80.1</code>. Order in the file became order in the model." : "<b>Conclusion.</b> One random-order pass ends at <code>61.2</code>, and five passes give <code>61.1</code>. The price is extra reads of the file." });
        return frames;
    },
};

VIZ["ml57-q4-latency"] = {
    title: "4 flats on the page, one predict call each or one for all",
    legend: [["lg-act", "running now"], ["lg-done", "done"], ["lg-cmp", "waiting"]],
    options: [{ value: "single", label: "One call per flat" }, { value: "bulk", label: "One call for all" }],
    build(opt = "single") {
        const calls = opt === "single" ? [["flat 1"], ["flat 2"], ["flat 3"], ["flat 4"]] : [["flat 1", "flat 2", "flat 3", "flat 4"]];
        const steps = [];
        calls.forEach((rows, c) => {
            steps.push({ c, label: "check input", kind: "fixed" });
            steps.push({ c, label: "set up trees", kind: "fixed" });
            rows.forEach((r) => steps.push({ c, label: `walk ${r}`, kind: "row" }));
        });
        const pic = (k) => {
            const lanes = calls.map((rows, c) => rowHTML(`call ${c + 1}`, steps.map((s, i) => ({ s, i })).filter((x) => x.s.c === c).map(({ s, i }) => ({ t: s.label, c: i === k ? "is-act" : i < k ? "is-done" : "is-cmp" }))));
            const fixed = steps.slice(0, k + 1).filter((s) => s.kind === "fixed").length;
            const rows = steps.slice(0, k + 1).filter((s) => s.kind === "row").length;
            return stackHTML(...lanes, rowHTML("so far", [`fixed-cost steps: ${fixed}`, `rows: ${rows}`]));
        };
        const frames = [{ stage: pic(-1), note: `${calls.length} call${calls.length > 1 ? "s" : ""} of <code>predict</code> for 4 flats. Each call pays for checks and set-up before it touches a row.` }];
        steps.forEach((s, i) => frames.push({ stage: pic(i), note: s.kind === "fixed" ? `Call ${s.c + 1}: <b>${s.label}</b>. This costs the same for 1 row or 1,000 rows.` : `Call ${s.c + 1}: <b>${s.label}</b> through the trees. This part grows with the rows.` }));
        frames.push({ stage: pic(steps.length), note: opt === "single" ? "<b>Conclusion.</b> 8 fixed-cost steps for 4 rows. With 1,000 flats it is 2,000, and they dominate the time." : "<b>Conclusion.</b> 2 fixed-cost steps for 4 rows, and still 2 for 1,000 rows. Same predictions, but the rows must be gathered first." });
        return frames;
    },
};
    }

    /* ---- 58. MLOps: Tracking, Reproducibility, Monitoring & Fairness */
    {
/* Topic 58: MLOps. All numbers are copied from the Python snippets of the topic. */
const BANDS = ["0-2", "2-4", "4-6", "6-8", "8-10", "10+"];
const TRAIN = [96, 220, 212, 178, 131, 163];
const NOW = [47, 119, 111, 240, 210, 273];

VIZ["ml58-life-loop"] = {
    title: "The life of one Nestly rent model, from notebook to retraining",
    legend: [["lg-act", "current step"], ["lg-done", "finished"], ["lg-out", "problem found"]],
    build() {
        const nodes = {
            train: { x: 20, y: 30, w: 130, h: 46, label: "Train" },
            track: { x: 250, y: 30, w: 130, h: 46, label: "Track run" },
            reg: { x: 480, y: 30, w: 130, h: 46, label: "Register" },
            release: { x: 480, y: 170, w: 130, h: 46, label: "Release" },
            watch: { x: 250, y: 170, w: 130, h: 46, label: "Monitor" },
            retrain: { x: 20, y: 170, w: 130, h: 46, label: "Retrain" },
        };
        const edges = [
            { a: "train", b: "track" }, { a: "track", b: "reg" }, { a: "reg", b: "release" },
            { a: "release", b: "watch" }, { a: "watch", b: "retrain" }, { a: "retrain", b: "train" },
        ];
        const order = ["train", "track", "reg", "release", "watch", "retrain"];
        const make = (at, sub, note, bad) => {
            const n = {}, e = {};
            order.forEach((id, i) => { if (i < at) n[id] = "n-done"; });
            n[order[at]] = bad ? "n-out" : "n-act";
            if (at > 0) e[`${order[at - 1]}>${order[at]}`] = "e-act";
            if (at === 0 && sub.train === "new run") { n.retrain = "n-done"; e["retrain>train"] = "e-act"; }
            const caps = [[320, 128, Object.values(sub)[0]]];
            return { stage: scene(640, 260, nodes, edges, { n, e, caps }), note };
        };
        return [
            make(0, { train: "ridge, alpha 10" }, "Mia fits a rent model on <code>load_flats</code>. The notebook score is one number on one day."),
            make(1, { track: "test MAE 55.78" }, "The run is tracked: <code>alpha=10</code>, <code>test_mae=55.78</code>. The other two runs scored 57.55 and 61.96."),
            make(2, { reg: "version + alias" }, "The model becomes a version of <code>nestly-rent</code>. The alias <code>champion</code> says which version serves."),
            make(3, { release: "shadow" }, "<b>Shadow:</b> the new version answers real requests, but only the log sees its answers."),
            make(3, { release: "canary 5%" }, "<b>Canary:</b> about 5% of listings see the new answers. Switching back means moving the alias."),
            make(4, { watch: "inputs: quiet" }, "<b>Monitor inputs:</b> PSI of the distance in a normal month is <code>0.023</code>. No labels are needed for this."),
            make(4, { watch: "PSI 0.287" }, "More far flats are listed: distance PSI jumps to <code>0.287</code>. A person checks what changed.", true),
            make(4, { watch: "MAE 136.6" }, "Signed rents arrive later. In another scenario the inputs look calm, yet the MAE is <code>136.6</code>: the rule moved.", true),
            make(5, { retrain: "recent labels" }, "Retrain on the last labelled months. On the next month the MAE is <code>63.9</code> instead of <code>136.6</code>."),
            make(0, { train: "new run" }, "<b>Conclusion.</b> The loop never ends: every retrain is a new run, a new version and a new release. The price is upkeep; the gain is that failures are seen."),
        ];
    },
};

VIZ["ml58-q1-drift-check"] = {
    title: "Has the distance feature drifted?",
    legend: [["lg-cmp", "training"], ["lg-act", "current"], ["lg-done", "counted"]],
    options: [{ value: "psi", label: "PSI by hand" }, { value: "ks", label: "KS gap" }],
    build(opt = "psi") {
        const frames = [];
        if (opt === "psi") {
            const terms = TRAIN.map((e, i) => ((NOW[i] - e) / 1000) * Math.log(NOW[i] / e));
            const table = (k) => dataGridHTML([
                ["band (km)", ...BANDS],
                ["training", ...TRAIN.map((v) => (v / 1000).toFixed(3))],
                ["this month", ...NOW.map((v) => (v / 1000).toFixed(3))],
                ["term", ...terms.map((t, i) => (i < k ? t.toFixed(3) : ""))],
            ], Object.assign({ "0,0": "is-head" }, k >= 1 && k <= 6 ? { [`1,${k}`]: "is-cmp", [`2,${k}`]: "is-act", [`3,${k}`]: "is-act" } : {}));
            const sum = (k) => terms.slice(0, k).reduce((a, b) => a + b, 0);
            frames.push({ stage: stackHTML(table(0), rowHTML("PSI so far", ["0.000"])), note: "Shares of flats per distance band, then and now. PSI adds one term per band: <code>(a − e) × ln(a / e)</code>." });
            BANDS.forEach((b, i) => {
                frames.push({
                    stage: stackHTML(table(i + 1), rowHTML("PSI so far", [{ t: sum(i + 1).toFixed(3), c: "is-act" }])),
                    note: `Band <code>${b}</code> km: share goes from <code>${(TRAIN[i] / 1000).toFixed(3)}</code> to <code>${(NOW[i] / 1000).toFixed(3)}</code>, term <code>${terms[i].toFixed(3)}</code>. It is positive whether the share rose or fell.`,
                });
            });
            frames.push({ stage: stackHTML(table(7), rowHTML("PSI", [{ t: sum(6).toFixed(3), c: "is-out" }, { t: "normal month, same bands: 0.012", c: "is-done" }])), note: `<b>Conclusion.</b> PSI <code>${sum(6).toFixed(3)}</code> is far above the noise of a normal month, so look at what changed. The value depends on the bands, so keep them fixed.` });
            return frames;
        }
        const cum = (a) => a.reduce((acc, v) => acc.concat((acc.length ? acc[acc.length - 1] : 0) + v / 1000), []);
        const ce = cum(TRAIN), ca = cum(NOW), xs = [2, 4, 6, 8, 10];
        const chart = (k, best) => chartHTML({
            w: 540, h: 280, x: [0, 11], y: [0, 1.05], xlabel: "distance in km", ylabel: "share of flats below", xticks: [0, 2, 4, 6, 8, 10], yticks: [0, 0.5, 1],
            curves: [{ pts: [[0, 0], ...xs.slice(0, k).map((x, i) => [x, ce[i]])], s: "e-done" }, { pts: [[0, 0], ...xs.slice(0, k).map((x, i) => [x, ca[i]])], s: "e-act" }],
            lines: best >= 0 ? [{ x1: xs[best], y1: ca[best], x2: xs[best], y2: ce[best], s: "e-act", dash: true }] : [],
            points: xs.slice(0, k).flatMap((x, i) => [{ x, y: ce[i], s: "n-done", r: 5 }, { x, y: ca[i], s: "n-act", r: 5 }]),
            caps: [{ x: 0.3, y: 0.98, text: "green: training" }, { x: 0.3, y: 0.89, text: "amber: this month" }],
        });
        frames.push({ stage: chart(0, -1), note: "KS compares two cumulative curves: the share of flats below each distance." });
        let best = -1;
        xs.forEach((x, i) => {
            const gap = ce[i] - ca[i];
            if (best < 0 || gap > ce[best] - ca[best]) best = i;
            frames.push({ stage: chart(i + 1, best), note: `At <code>${x}</code> km: training <code>${ce[i].toFixed(3)}</code>, now <code>${ca[i].toFixed(3)}</code>, gap <code>${gap.toFixed(3)}</code>. Largest so far: <code>${(ce[best] - ca[best]).toFixed(3)}</code>.` });
        });
        frames.push({ stage: stackHTML(chart(5, best), rowHTML("ks_2samp", [{ t: "gap 0.257 at 6.3 km", c: "is-out" }, { t: "p 2e-29" }])), note: "<b>Conclusion.</b> On raw distances the largest gap is <code>0.257</code>. No bands are needed, but with many rows even a tiny gap gets a tiny p-value, so judge the gap itself." });
        return frames;
    },
};

VIZ["ml58-q2-concept"] = {
    title: "Seven months of rising rents: inputs stay calm, errors grow",
    legend: [["lg-act", "current month"], ["lg-done", "earlier months"], ["lg-out", "old model failing"]],
    build() {
        const psi = [0.006, 0.031, 0.005, 0.023, 0.03, 0.014, 0.061];
        const mae = [47.7, 53.6, 67.2, 84.1, 99.8, 124.6, 136.6];
        const bias = [1.0, 24.9, 54.0, 72.7, 96.5, 118.4, 134.5];
        const chart = (k, extra) => chartHTML({
            w: 540, h: 260, x: [-0.4, 6.8], y: [0, 160], xlabel: "month", ylabel: "MAE in EUR", xticks: [0, 1, 2, 3, 4, 5, 6], yticks: [0, 50, 100, 150],
            hlines: [{ y: 47.6, label: "test MAE 47.6" }],
            curves: [{ pts: mae.slice(0, k).map((v, i) => [i, v]), s: "e-act" }],
            points: mae.slice(0, k).map((v, i) => ({ x: i, y: v, s: i === k - 1 ? (i >= 3 ? "n-out" : "n-act") : "n-done" })).concat(extra ? [{ x: 6, y: 63.9, s: "n-done", label: "" }] : []),
            caps: extra ? [{ x: 5.8, y: 24, text: "retrained on recent months: 63.9", anchor: "end" }] : [],
        });
        const chips = (k) => rowHTML("area PSI", psi.map((v, i) => ({ t: i < k ? v.toFixed(3) : "?", c: i === k - 1 ? "is-act" : i < k ? "is-done" : "" })));
        const frames = [{ stage: stackHTML(chart(0), chips(0)), note: "The model had a test MAE of <code>47.6</code>. Each month brings 200 flats. The area PSI needs no labels; the MAE needs the signed rents." }];
        mae.forEach((v, i) => {
            frames.push({ stage: stackHTML(chart(i + 1), chips(i + 1)), note: `Month <code>${i}</code>: area PSI <code>${psi[i].toFixed(3)}</code>, MAE <code>${v.toFixed(1)}</code>, bias <code>+${bias[i].toFixed(1)}</code>. ${i < 2 ? "Nothing looks unusual yet." : "The bias keeps growing in one direction."}` });
        });
        frames.push({ stage: stackHTML(chart(7, true), chips(7)), note: "Fit again on months 4 and 5 and predict month 6: MAE <code>63.9</code> instead of <code>136.6</code>." });
        frames.push({ stage: stackHTML(chart(7, true), chips(7), rowHTML("alarm", [{ t: "input drift: silent", c: "is-cmp" }, { t: "error with labels: loud", c: "is-out" }])), note: "<b>Conclusion.</b> Calm inputs do not prove a healthy model. Track the error when labels arrive; the price is that this alarm is as late as the labels." });
        return frames;
    },
};

VIZ["ml58-q3-skew"] = {
    title: "One flat goes through the serving code",
    legend: [["lg-act", "current step"], ["lg-done", "correct"], ["lg-out", "wrong"]],
    options: [{ value: "refit", label: "Scaler refitted per request" }, { value: "pipe", label: "One pipeline" }],
    build(opt = "refit") {
        const names = ["feature", "area", "distance", "age", "balcony"];
        const raw = ["111", "7.7", "50", "1"];
        const mean = ["81.2", "5.9", "32.0", "0.5"];
        const sd = ["34.0", "3.2", "17.6", "0.5"];
        const good = ["0.88", "0.56", "1.03", "0.94"];
        const bad = opt === "refit";
        const table = (rows) => {
            const all = [names, ["this flat", ...raw], ["mean used", ...(rows > 0 ? (bad ? raw : mean) : ["", "", "", ""])], ["scaled", ...(rows > 1 ? (bad ? ["0", "0", "0", "0"] : good) : ["", "", "", ""])]];
            const marks = { "0,0": "is-head" };
            if (rows > 0) [1, 2, 3, 4].forEach((c) => { marks[`${rows > 1 ? 3 : 2},${c}`] = "is-act"; });
            return dataGridHTML(all, marks);
        };
        const out = (t, c) => rowHTML("answer", [{ t, c }]);
        const frames = [
            { stage: stackHTML(table(0), out("waiting", "")), note: "A listing arrives: 111 m2, 7.7 km, 50 years, balcony. Its real rent is <code>1270</code> EUR." },
            { stage: stackHTML(table(1), out("waiting", "")), note: bad ? "<code>fit_transform</code> learns the mean from the request itself. With one row, the mean is the row." : "The pipeline kept the training mean: <code>81.2</code> m2, <code>5.9</code> km, <code>32</code> years, <code>0.5</code>." },
            { stage: stackHTML(table(2), out("waiting", "")), note: bad ? "Row minus mean is 0 in every column. The model cannot tell this flat from any other." : "Each value becomes its distance from the training mean, in training standard deviations." },
        ];
        if (bad) {
            frames.push({ stage: stackHTML(table(2), out("1102 EUR", "is-out")), note: "With all zeros the answer is the intercept, <code>1102</code>: the mean training rent." });
            frames.push({ stage: stackHTML(table(2), out("1102 EUR", "is-out"), rowHTML("next flats", [{ t: "1102", c: "is-out" }, { t: "1102", c: "is-out" }, { t: "1102", c: "is-out" }])), note: "Every single request gets <code>1102</code>. Nothing raises an error." });
            frames.push({ stage: stackHTML(rowHTML("batch of 1", [{ t: "MAE 291.7", c: "is-out" }]), rowHTML("batch of 5", [{ t: "MAE 146.3", c: "is-out" }]), rowHTML("batch of 50", [{ t: "MAE 73.2", c: "is-cmp" }]), rowHTML("notebook", [{ t: "MAE 57.6", c: "is-done" }])), note: "Larger batches hide the bug but do not remove it: the answer depends on the neighbours in the batch." });
            frames.push({ stage: stackHTML(codeHTML(["scaled = StandardScaler().fit_transform(request)", "rent = model.predict(scaled)"], { 0: "is-out" }), out("remove the fit", "is-cmp")), note: "<b>Conclusion.</b> Serving code must never call <code>fit</code>. A score that changes with batch size is the clue." });
        } else {
            frames.push({ stage: stackHTML(table(2), out("1354 EUR", "is-done")), note: "The model answers <code>1354</code>, the same as in the notebook. The real rent is 1270." });
            frames.push({ stage: stackHTML(table(2), out("1354 EUR", "is-done"), rowHTML("skew test", [{ t: "all close: True", c: "is-done" }])), note: "The skew test sends the test rows one by one and compares them with the batch predictions." });
            frames.push({ stage: stackHTML(rowHTML("serving", [{ t: "MAE 57.6", c: "is-done" }]), rowHTML("notebook", [{ t: "MAE 57.6", c: "is-done" }])), note: "Serving and notebook now give the same error for every batch size." });
            frames.push({ stage: stackHTML(codeHTML(["pipe = make_pipeline(StandardScaler(), LinearRegression())", "pipe.fit(X_tr, y_tr)", "rent = pipe.predict(request)"], { 2: "is-cmp" }), out("one object", "is-done")), note: "<b>Conclusion.</b> One fitted pipeline carries the training statistics. Preparation done outside it still needs its own skew test." });
        }
        return frames;
    },
};

VIZ["ml58-q4-fairness"] = {
    title: "87% accurate overall, but who gets missed?",
    legend: [["lg-act", "current district"], ["lg-done", "best"], ["lg-out", "worst"]],
    build() {
        const d = ["Centre", "North", "East", "South", "West"];
        const acc = [0.816, 0.893, 0.893, 0.84, 0.878];
        const found = [[43, 47], [25, 32], [24, 33], [28, 40], [24, 36]];
        const rec = found.map(([a, b]) => a / b);
        const grid = (k, hi) => {
            const rows = [["district", "accuracy", "found / real", "recall"]].concat(d.map((n, i) => [n, k >= 0 ? acc[i].toFixed(3) : "", i < k ? `${found[i][0]} / ${found[i][1]}` : "", i < k ? rec[i].toFixed(3) : ""]));
            const marks = { "0,0": "is-head" };
            if (hi !== undefined) [0, 1, 2, 3].forEach((c) => { marks[`${hi + 1},${c}`] = "is-act"; });
            return dataGridHTML(rows, marks);
        };
        const frames = [
            { stage: stackHTML(grid(-1), rowHTML("overall", [{ t: "accuracy 0.868" }])), note: "The model predicts which flats go within 7 days. It never sees the district. Overall accuracy is <code>0.868</code>." },
            { stage: stackHTML(grid(0), rowHTML("overall", [{ t: "accuracy 0.868", c: "is-done" }])), note: "Accuracy per district runs from <code>0.816</code> to <code>0.893</code>. It looks fairly even, and Centre is the lowest." },
        ];
        d.forEach((n, i) => {
            frames.push({ stage: stackHTML(grid(i + 1, i), rowHTML("overall", [{ t: "recall 0.766" }])), note: `<code>${n}</code>: of ${found[i][1]} flats that went fast, the model found ${found[i][0]}. Recall <code>${rec[i].toFixed(3)}</code>.` });
        });
        frames.push({ stage: stackHTML(grid(5), rowHTML("Centre", [{ t: "0.80 to 0.97", c: "is-done" }]), rowHTML("West", [{ t: "0.50 to 0.80", c: "is-out" }])), note: "95% intervals: the two ranges barely part, near <code>0.80</code>. A hint, not proof: these are the best and worst of five, and the counts are small." });
        frames.push({ stage: stackHTML(rowHTML("cut 0.5", ["recall 0.667", "precision 0.923"]), rowHTML("cut 0.4", ["recall 0.778", "precision 0.875"]), rowHTML("cut 0.3", [{ t: "recall 0.944", c: "is-act" }, { t: "precision 0.654", c: "is-out" }])), note: "A lower threshold for West finds more fast flats and raises more false flags." });
        frames.push({ stage: stackHTML(grid(5), rowHTML("decide", [{ t: "which metric?", c: "is-cmp" }, { t: "which price?", c: "is-cmp" }, { t: "allowed?", c: "is-cmp" }])), note: "<b>Conclusion.</b> Leaving out the district did not give equal recall. Measure per group, show counts and intervals, and let people choose the trade-off." });
        return frames;
    },
};
    }

    /* ---- 59. Case Study: The Nestly Rent Estimator */
    {
const C59_nodes = {
    q: { x: 8, y: 8, w: 140, h: 46, label: "1 Question" }, a: { x: 168, y: 8, w: 140, h: 46, label: "2 Audit" },
    s: { x: 328, y: 8, w: 140, h: 46, label: "3 Split" }, b: { x: 488, y: 8, w: 140, h: 46, label: "4 Baseline" },
    c: { x: 488, y: 90, w: 140, h: 46, label: "5 Compare" }, t: { x: 328, y: 90, w: 140, h: 46, label: "6 Test once" },
    r: { x: 168, y: 90, w: 140, h: 46, label: "7 Range" }, i: { x: 8, y: 90, w: 140, h: 46, label: "8 Read" },
    v: { x: 8, y: 172, w: 140, h: 46, label: "9 Save" }, m: { x: 168, y: 172, w: 140, h: 46, label: "10 Monitor" },
    p: { x: 328, y: 172, w: 300, h: 46, label: "11 Product 2: fast rent?" },
};
const C59_edges = [["q", "a"], ["a", "s"], ["s", "b"], ["b", "c"], ["c", "t"], ["t", "r"], ["r", "i"], ["i", "v"], ["v", "m"], ["m", "p"]].map(([a, b]) => ({ a, b }));

VIZ["ml59-project"] = {
    title: "The Nestly project, step by step, with the number that decides each step",
    legend: [["lg-act", "current step"], ["lg-done", "decided"]],
    build() {
        const steps = [
            ["q", "Metric: <b>MAE in EUR</b>, plus a range for 8 flats in 10.", "too high: empty flat · too low: lost rent"],
            ["a", "2000 flats: about <code>10%</code> of ages and <code>6%</code> of heating types are missing.", "holes are filled inside the pipeline"],
            ["s", "Split into <code>1500</code> training and <code>500</code> test flats. The test set is closed.", "choose on 1500 · judge on 500"],
            ["b", "Quoting the median rent gives CV MAE <code>301.5</code>.", "baseline 301.5"],
            ["c", "Same folds: forest <code>56.0</code>, boosting <code>53.1</code> (tuned <code>50.6</code>), Ridge <code>47.7</code>. Ship Ridge.", "56.0 · 50.6 · 47.7 ← Ridge"],
            ["t", "Open the test set once: MAE <code>46.7</code>. It agrees with CV.", "CV 47.7 ≈ test 46.7"],
            ["r", "Claimed 80%: boosting quantiles hold <code>62%</code>, linear ones <code>79%</code>.", "coverage is counted, not assumed"],
            ["i", "Each m² adds about <code>10</code> EUR, each km takes <code>25</code> EUR.", "signs make sense"],
            ["v", "One file holds the whole pipeline. The record beside it holds versions and scores.", "rent.joblib + record"],
            ["m", "Watch inputs daily, error and coverage monthly.", "MAE above 55? look"],
            ["p", "Calibrated logistic regression, cut at <code>0.2</code>: test cost <code>1120</code> EUR, at 0.5 it is <code>1650</code>.", "a miss 40 EUR · a false alarm 10 EUR"],
        ];
        const frames = steps.map(([id, text, cap], k) => {
            const n = {}, e = {};
            steps.slice(0, k).forEach(([d]) => { n[d] = "n-done"; });
            n[id] = "n-act";
            C59_edges.slice(0, k).forEach(({ a, b }, j) => { e[`${a}>${b}`] = j === k - 1 ? "e-act" : "e-done"; });
            return { stage: scene(640, 256, C59_nodes, C59_edges, { n, e, caps: [[320, 248, cap, "middle"]] }), note: text };
        });
        const all = {};
        steps.forEach(([d]) => { all[d] = "n-done"; });
        frames.push({ stage: scene(640, 256, C59_nodes, C59_edges, { n: all, caps: [[320, 248, "after release, step 10 never ends", "middle"]] }), note: "<b>Conclusion.</b> Every step ends in a decision backed by a number. The order matters: choose on training rows, judge once, then keep watching." });
        return frames;
    },
};

VIZ["ml59-q1-copies"] = {
    title: "Five flats, each listed three times, dealt into five folds",
    legend: [["lg-out", "validation row, copy in training"], ["lg-cmp", "its copy in training"], ["lg-done", "flat unseen in training"]],
    options: [{ value: "plain", label: "Plain KFold" }, { value: "group", label: "GroupKFold" }],
    build(opt = "plain") {
        const folds = opt === "group"
            ? ["A", "B", "C", "D", "E"].map((f) => [f, f, f])
            : [["A", "C", "D"], ["B", "A", "E"], ["E", "D", "B"], ["C", "B", "A"], ["D", "E", "C"]];
        const view = (k) => panesHTML(folds.map((fold, j) => ({
            title: j === k ? `fold ${j + 1}: validate` : `fold ${j + 1}`,
            items: fold.map((flat) => ({
                text: `flat ${flat}`,
                cls: k < 0 ? "" : j === k ? (folds.some((o, m) => m !== k && o.includes(flat)) ? "is-out" : "is-done") : folds[k].includes(flat) ? "is-cmp" : "",
            })),
        })));
        const frames = [
            { stage: rowHTML("training flats", ["A", "B", "C", "D", "E"]), note: "Start: five different flats. Each appears once." },
            { stage: view(-1), note: opt === "group" ? "Each flat now has three copies. <code>GroupKFold</code> puts all copies of a flat into <b>one</b> fold." : "Each flat now has three copies. <code>KFold</code> deals <b>rows</b> at random, so copies scatter." },
        ];
        folds.forEach((fold, k) => {
            const seen = [...new Set(fold)].filter((f) => folds.some((o, m) => m !== k && o.includes(f)));
            frames.push({ stage: view(k), note: seen.length ? `Validate on fold ${k + 1}: copies of <code>${seen.join(", ")}</code> are in the training folds too. The forest has seen the answers.` : `Validate on fold ${k + 1}: flat <code>${fold[0]}</code> is nowhere in the training folds. It is truly new.` });
        });
        frames.push({
            stage: rowHTML("2000-flat project", opt === "group" ? [{ t: "grouped CV 60.8", c: "is-done" }, { t: "test 60.9", c: "is-done" }] : [{ t: "plain CV 14.1", c: "is-out" }, { t: "test 60.9", c: "is-cmp" }]),
            note: opt === "group" ? "<b>Conclusion.</b> Grouped CV says <code>60.8</code>, the test set <code>60.9</code>. Rows that belong together must stay in one fold." : "<b>Conclusion.</b> CV says <code>14.1</code>, the test set <code>60.9</code>. The good score measured memory, not skill.",
        });
        return frames;
    },
};

VIZ["ml59-q4-paired"] = {
    title: "Old minus new error, flat by flat, then the interval for the mean gain",
    legend: [["lg-act", "current flat"], ["lg-done", "new model better"], ["lg-out", "new model worse"]],
    build() {
        const old = [62, 35, 80, 14, 55, 41, 97, 28], neu = [50, 38, 71, 15, 46, 43, 86, 27];
        const d = old.map((v, i) => v - neu[i]);
        const table = (k) => {
            const rows = [["flat", ...old.map((_, i) => i + 1)], ["old", ...old], ["new", ...neu], ["gain", ...d.map((v, i) => (i <= k ? v : "?"))]];
            const marks = {};
            for (let i = 0; i <= Math.min(k, 7); i++) marks[`3,${i + 1}`] = d[i] > 0 ? "is-done" : "is-cmp";
            if (k >= 0 && k < 8) { marks[`1,${k + 1}`] = "is-act"; marks[`2,${k + 1}`] = "is-act"; }
            return dataGridHTML(rows, marks);
        };
        const frames = [{ stage: table(-1), note: "Absolute error in EUR of both models on the same eight flats." }];
        let sum = 0;
        d.forEach((v, i) => {
            sum += v;
            frames.push({ stage: table(i), note: `Flat ${i + 1}: <code>${old[i]} − ${neu[i]} = ${v}</code>. Mean gain so far <code>${(sum / (i + 1)).toFixed(1)}</code> EUR.` });
        });
        frames.push({ stage: table(8), note: "Mean <code>4.5</code>, standard error <code>2.24</code>, ratio <code>2.01</code>. Eight flats can only hint." });
        const chart = (rows) => chartHTML({
            w: 520, h: 190, x: [-3, 5], y: [0, 3], xlabel: "mean gain in EUR", xticks: [-2, 0, 2, 4],
            vlines: [{ x: 0, s: "e-idle", label: "no gain" }],
            lines: rows.map(([, lo, hi, , y, ok]) => ({ x1: lo, y1: y, x2: hi, y2: y, s: ok ? "e-done" : "e-act" })),
            points: rows.map(([, , , m, y, ok]) => ({ x: m, y, s: ok ? "n-done" : "n-act" })),
            caps: rows.map(([text, lo, , , y]) => ({ x: lo, y: y + 0.3, text })),
        });
        const small = ["100 flats: -2.3 to 4.5", -2.3, 4.5, 1.2, 2, false], big = ["500 flats: 0.6 to 3.6", 0.6, 3.6, 2.1, 0.9, true];
        frames.push({ stage: chart([small]), note: "Real models, 100 test flats: gain <code>1.2</code>, interval <code>-2.3</code> to <code>4.5</code>. Zero is inside." });
        frames.push({ stage: chart([small, big]), note: "All 500 flats: gain <code>2.1</code>, interval <code>0.6</code> to <code>3.6</code>. Zero is outside." });
        frames.push({ stage: chart([big]), note: "<b>Conclusion.</b> The gain is small but real, and heating is cheap to use: ship it, shadow first. The interval says nothing about a changing market." });
        return frames;
    },
};

VIZ["ml59-q5-drift"] = {
    title: "Finding what made the error jump: undo one change at a time",
    legend: [["lg-act", "current test"], ["lg-out", "bad month"], ["lg-done", "healthy or repaired"], ["lg-cmp", "earlier result"]],
    build() {
        const runs = [["before", 47, 1], ["now", 101, 94], ["form fixed", 94, 87], ["old rents", 52, 8], ["retrained", 59, 4]];
        const chart = (k, act, extra = "") => chartHTML({
            w: 540, h: 270, x: [0, 5], y: [0, 120], ylabel: "MAE in EUR", yticks: [0, 50, 100],
            areas: runs.slice(0, k).map(([, m], i) => ({ x1: i + 0.18, y1: 0, x2: i + 0.82, y2: m, s: i === act ? "is-act" : i === 1 ? "is-out" : i === 0 ? "is-done" : "is-cmp" })),
            caps: runs.slice(0, k).flatMap(([name, m], i) => [{ x: i + 0.5, y: m + 5, text: String(m), anchor: "middle" }, { x: i + 0.5, y: -9, text: name, anchor: "middle" }]).concat(extra ? [{ x: 2.6, y: 116, text: extra }] : []),
        });
        const frames = [
            { stage: chart(1, 0), note: "Before: MAE <code>47</code>, signed error <code>+1</code>, ages missing <code>9%</code>." },
            { stage: chart(2, 1), note: "Six months later: MAE <code>101</code>. The alarm is real." },
            { stage: chart(2, -1, "signed +94"), note: "Signed error <code>+94</code>: rents are now higher than the model says. This is a shift, not scatter." },
            { stage: chart(2, -1, "age missing 59%"), note: "Check the inputs: missing ages went from <code>9%</code> to <code>59%</code>. A second suspect." },
            { stage: chart(3, 2), note: "Test 1: restore the ages. MAE only falls to <code>94</code>. The form is not the main cause." },
            { stage: chart(4, 3), note: "Test 2: restore old rents, keep the broken ages. MAE <code>52</code>: the market rise explains most of the jump." },
            { stage: chart(4, -1, "repair the form"), note: "Two faults, two fixes. Repair the form today. The changed rent rule needs new data." },
            { stage: chart(5, 4), note: "Retrain on 300 recent flats and test on the next 100: MAE <code>59</code>, signed <code>+4</code>." },
            { stage: chart(5, -1), note: "<b>Conclusion.</b> Diagnose before retraining. Signed error finds a shifted rule, missing shares find a broken input. They need different repairs." },
        ];
        return frames;
    },
};
    }

    /* ---- 60. How to Approach Different Kinds of Machine Learning Problems */
    {
const steps60 = ["decide", "split", "baseline", "pipeline", "diagnose", "improve", "test", "monitor"];
const stepRow60 = (now, all = false) => rowHTML("step", steps60.map((t, i) => ({ t, c: all || i < now ? "is-done" : i === now ? "is-act" : "" })));
/* bars from 0 to 1 for cross-validated accuracy */
const bars60 = (list) => chartHTML({
    w: 560, h: 240, x: [0, 5], y: [0, 1], ylabel: "accuracy, 5 folds of 150 flats", yticks: [0, 0.5, 1],
    areas: list.map(([, v, s], i) => ({ x1: i + 0.18, x2: i + 0.82, y1: 0, y2: v, s })),
    hlines: [{ y: 0.627, s: "e-idle" }],
    caps: list.flatMap(([name, v], i) => [{ x: i + 0.5, y: v + 0.14, text: name, anchor: "middle" }, { x: i + 0.5, y: v + 0.05, text: v.toFixed(3), anchor: "middle" }]),
});
const cost60 = [[0.1, 830], [0.2, 740], [0.3, 660], [0.4, 690], [0.5, 970], [0.6, 1320]];
const costChart60 = (k, best) => chartHTML({
    w: 560, h: 240, x: [0, 0.7], y: [0, 1500], xlabel: "cut-off on the probability", ylabel: "cost in EUR, training flats",
    xticks: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6], yticks: [0, 500, 1000, 1500],
    curves: [{ pts: cost60.slice(0, k), s: "e-act" }],
    points: cost60.slice(0, k).map(([x, y]) => ({ x, y, s: x === best ? "n-done" : "n-cmp" })),
    caps: cost60.slice(0, k).map(([x, y]) => ({ x, y: y + 130, text: String(y), anchor: "middle" })),
});

VIZ["ml60-workflow-walk"] = {
    title: "The workflow on one case: should Nestly pre-book a photographer?",
    legend: [["lg-act", "current step"], ["lg-done", "finished"], ["lg-cmp", "compared"], ["lg-out", "wrong / rejected"]],
    build() {
        const frames = [];
        const add = (step, detail, note, all = false) => frames.push({ stage: stackHTML(stepRow60(step, all), detail), note });
        add(-1, panesHTML([{ title: "the request", items: [{ text: "book a photographer", cls: "is-cmp" }, { text: "for fast-renting flats", cls: "is-cmp" }] }]),
            "Omar brings one sentence. It names no model, no metric and no data. The row above lists the eight steps.");
        add(0, panesHTML([
            { title: "unneeded booking", items: [{ text: "10 EUR lost", cls: "is-out" }] },
            { title: "fast flat, no booking", items: [{ text: "40 EUR lost", cls: "is-out" }] },
        ]), "<b>Decide.</b> A miss costs four times a false alarm. The target is yes or no, so this is classification, and we need a probability to cut.");
        add(1, panesHTML([
            { title: "training: 150 flats", items: [{ text: "56 rented fast", cls: "is-act" }, { text: "94 not", cls: "is-cmp" }] },
            { title: "test: 50 flats", items: [{ text: "locked", cls: "is-ghost" }] },
        ]), "<b>Split.</b> The flats are independent rows, so a stratified random split copies real use. The 50 test flats are put away.");
        add(2, bars60([["baseline", 0.627, "is-cmp"]]),
            "<b>Baseline.</b> Always answering \"not fast\" scores <code>0.627</code>. Every model has to clear this line.");
        add(3, panesHTML([
            { title: "pipeline", items: [{ text: "StandardScaler", cls: "is-act" }, { text: "logistic regr.", cls: "is-act" }] },
            { title: "columns", items: ["area_m2, rooms", "distance_km", "age_years", "has_balcony"] },
        ]), "<b>Pipeline.</b> The scaler learns again inside every fold, so no fold sees the rows that score it.");
        add(4, bars60([["baseline", 0.627, "is-cmp"], ["logistic", 0.667, "is-act"], ["forest", 0.593, "is-out"]]),
            "<b>Diagnose.</b> Logistic regression gets <code>0.667</code>, a forest <code>0.593</code>. Neither clearly beats the baseline, so a bigger model is not the answer.");
        add(5, bars60([["baseline", 0.627, "is-cmp"], ["logistic", 0.667, "is-cmp"], ["forest", 0.593, "is-cmp"], ["log.+rent", 0.793, "is-done"], ["forest+rent", 0.68, "is-act"]]),
            "<b>Improve the data.</b> The rent is set at listing time, so add it. Logistic regression jumps to <code>0.793</code>, the forest only to <code>0.680</code>.");
        add(5, costChart60(3, 0),
            "Still on training flats: score each one with a model that did not see it, then price every cut-off. <code>0.5</code> is not tested yet.");
        add(5, costChart60(6, 0.3),
            "The cheapest tested cut is <code>0.3</code> at <code>660</code> EUR. At the default <code>0.5</code> the cost is <code>970</code>. The model and the cut are now fixed.");
        add(6, dataGridHTML([["50 test flats", "booked", "not booked"], ["rented fast", "15", "3"], ["not fast", "11", "21"]],
            { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,0": "is-head", "2,0": "is-head", "1,1": "is-done", "2,2": "is-done", "1,2": "is-act", "2,1": "is-cmp" }),
            "<b>Test once.</b> Cost: <code>3 × 40 + 11 × 10 = 230</code> EUR. Never booking costs <code>720</code>, always booking <code>320</code>.");
        add(7, panesHTML([
            { title: "watch now", items: [{ text: "inputs, scores", cls: "is-act" }] },
            { title: "after 7 days", items: [{ text: "outcomes, cost", cls: "is-cmp" }] },
        ]), "<b>Monitor.</b> Save the whole pipeline with its cut-off. Inputs arrive at once, true answers a week later.");
        add(8, panesHTML([{ title: "what moved the result", items: [{ text: "costs chose the cut-off", cls: "is-done" }, { text: "data beat model size", cls: "is-done" }] }]),
            "<b>Conclusion.</b> Price the mistakes, set a bar, then fix the data before the model. The price is patience: the test set is opened only once.", true);
        return frames;
    },
};
    }

    /* ---- 61. Mental Models & Visualisation Guide */
    {
/* Topic 61: sketching one problem, one stroke at a time */
/* every fourth training flat: distance, rent per m2, rented fast */
const train = [[2.3, 23.57, 1], [11.4, 10.59, 1], [5.6, 13.89, 0], [2.0, 14.34, 1], [2.7, 14.52, 1], [0.8, 13.92, 1], [9.5, 10.83, 0], [3.3, 13.33, 0], [5.0, 13.29, 0], [4.0, 13.12, 0], [3.6, 12.18, 1], [10.2, 12.5, 0], [1.7, 14.88, 0], [2.3, 21.9, 0], [6.7, 15.28, 1], [11.5, 12.12, 0], [7.9, 13.16, 1], [1.6, 14.47, 1], [8.4, 14.11, 1], [2.2, 13.83, 0], [3.1, 20.4, 0], [1.0, 16.09, 1], [5.2, 14.69, 0], [2.4, 14.66, 0]];
/* test probabilities of the standard six-feature model (topic 6), as in the threshold diagram */
const pos = [0.218, 0.286, 0.289, 0.357, 0.366, 0.403, 0.423, 0.447, 0.473, 0.544, 0.546, 0.558, 0.601, 0.615, 0.631, 0.673, 0.703, 0.735];
const neg = [0.077, 0.104, 0.112, 0.116, 0.125, 0.125, 0.135, 0.137, 0.141, 0.142, 0.152, 0.153, 0.158, 0.159, 0.196, 0.207, 0.218, 0.233, 0.238, 0.239, 0.241, 0.301, 0.31, 0.314, 0.332, 0.377, 0.38, 0.416, 0.428, 0.488, 0.488, 0.489];

const table = (marks) => dataGridHTML([["distance_km", "rent per m2", "fast?"], ["4.8", "12.04", "0"], ["7.4", "11.47", "1"], ["0.7", "15.65", "1"], ["4.8", "16.19", "0"]], marks);

const wall = () => svgHTML(520, 150,
    boxHTML(20, 40, 270, 60, "train: 150 flats", "n-cmp") +
    `<line x1="330" y1="14" x2="330" y2="130" class="e-act" stroke-width="6"/>` +
    boxHTML(370, 40, 130, 60, "test: 50", "n-idle") +
    capHTML(155, 124, "learn here") + capHTML(435, 124, "only judge here"));

const sheet = ({ line = false, query = false, dots = true }) => chartHTML({
    x: [0, 12], y: [10, 26], xlabel: "distance in km", ylabel: "rent per m2, EUR", xticks: [0, 2, 4, 6, 8, 10, 12], yticks: [10, 14, 18, 22, 26],
    points: (dots ? train.map(([x, y, k]) => ({ x, y, s: k ? "n-done" : "n-out" })) : []).concat(query ? [{ x: 0.7, y: 15.65, s: "n-act", r: 9 }] : []),
    lines: line ? [{ x1: 0, y1: 18.45, x2: 7.49, y2: 10, s: "e-act" }] : [],
    caps: [...(line ? [{ x: 5, y: 17.5, text: "price = 18.45 − 1.128 × distance" }] : []), ...(query ? [{ x: 1.0, y: 14.4, text: "new flat" }] : [])],
});

const stacked = (list, base, s) => {
    const used = [];
    return list.map((v) => {
        let lvl = 0;
        while (used.some(([u, l]) => l === lvl && Math.abs(u - v) < 0.017)) lvl++;
        used.push([v, lvl]);
        return { x: v, y: base + lvl * 0.2, s, r: 4.5 };
    });
};
const numberLine = (bar) => chartHTML({
    h: 230, x: [0, 0.82], y: [0, 3], xlabel: "predicted probability of fast", xticks: [0, 0.2, 0.3, 0.5, 0.8],
    points: stacked(pos, 1.8, "n-done").concat(stacked(neg, 0.35, "n-out")),
    vlines: bar === null ? [] : [{ x: bar, s: "e-act" }],
    caps: [{ x: 0.66, y: 2.75, text: "18 fast" }, { x: 0.66, y: 1.1, text: "32 slow" }, ...(bar === null ? [] : [{ x: bar + 0.01, y: 2.85, text: `cut at ${bar}` }])],
});

const matrix = (tp, fp, fn, tn) => dataGridHTML([["", "says slow", "says fast", "total"], ["truly slow", `TN ${tn}`, `FP ${fp}`, "32"], ["truly fast", `FN ${fn}`, `TP ${tp}`, "18"]],
    { "1,3": "is-done", "2,3": "is-done" });

VIZ["ml61-sketch"] = {
    title: "Sketching \"rented within 7 days?\" one stroke at a time",
    legend: [["lg-done", "rented fast"], ["lg-out", "not fast"], ["lg-act", "what you draw now"]],
    build() {
        return [
            { stage: table({}), note: "Stroke 1: draw the table. One row per flat, two features and the answer. These four are test flats." },
            { stage: table({ "0,2": "is-act", "1,2": "is-act", "2,2": "is-act", "3,2": "is-act", "4,2": "is-act" }), note: "Circle the target column. It must be unknown at the moment you predict." },
            { stage: wall(), note: "Stroke 2: draw the wall. 150 flats to learn from, 50 to judge. <b>Invariant:</b> nothing learned crosses back." },
            { stage: sheet({}), note: "Stroke 3: two features, two axes. Here is every fourth training flat." },
            { stage: sheet({ line: true }), note: "Stroke 4: the boundary of a logistic regression that sees only these two features. Below the line it says fast." },
            { stage: sheet({ line: true, query: true, dots: false }), note: "A test flat at <code>0.7 km</code> and <code>15.65 EUR/m2</code> falls below the line. The two-feature model gives p = <code>0.63</code>." },
            { stage: numberLine(null), note: "Stroke 5: switch to the standard model with six features. Put all 50 test flats on a number line at its probabilities." },
            { stage: stackHTML(numberLine(0.5), matrix(9, 0, 9, 32)), note: "Stroke 6: the bar at <code>0.5</code>. Right of it is yes: 9 hits, no false alarms, 9 misses." },
            { stage: stackHTML(numberLine(0.3), matrix(15, 11, 3, 21)), note: "Change one constraint: a miss is costly, so the bar moves to <code>0.3</code>. 15 hits, 11 false alarms, 3 misses. (In real work, choose the bar on training folds.)" },
            { stage: stackHTML(rowHTML("fast", [{ t: "9 + 9 = 18", c: "is-done" }, { t: "15 + 3 = 18", c: "is-done" }]), rowHTML("slow", [{ t: "32 + 0 = 32", c: "is-done" }, { t: "21 + 11 = 32", c: "is-done" }])), note: "<b>Conclusion.</b> The picture changed, the invariant did not: each true class keeps its total, 18 and 32. A lower bar only buys hits with false alarms." },
        ];
    },
};
    }

    /* ---- 62. Tips, Heuristics & Common Pitfalls */
    {
const T62_COLS = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony", "rent_eur", "contract_messages"];
const T62_AUC = [0.57, 0.51, 0.69, 0.54, 0.55, 0.53, 0.98];
const T62_STEPS = ["baseline", "gap", "each column", "write time", "serve check", "remove, refit"];
const t62Steps = (at, bad = []) => rowHTML("checks", T62_STEPS.map((t, i) => ({ t, c: bad.includes(i) ? "is-out" : i < at ? "is-done" : i === at ? "is-act" : "" })));
const t62Scores = (rows) => dataGridHTML([["model", "test accuracy"], ...rows.map(([a, b]) => [a, b])], Object.assign({ "0,0": "is-head", "0,1": "is-head" }, ...rows.map(([, , m], i) => (m ? { [`${i + 1},1`]: m } : {}))));
const t62Cols = (n, hit, gone) => dataGridHTML([["column", "AUC alone"], ...T62_COLS.map((c, i) => [c, i < n ? T62_AUC[i].toFixed(2) : "?"])],
    Object.assign({ "0,0": "is-head", "0,1": "is-head" }, n <= T62_COLS.length && n > 0 ? { [`${n},1`]: "is-act" } : {}, hit ? { "7,0": "is-cmp", "7,1": "is-cmp" } : {}, gone ? { "7,0": "is-empty", "7,1": "is-empty" } : {}));

VIZ["ml62-too-good"] = {
    title: "A score that is too good: Mia's forest jumps from 0.76 to 0.96",
    legend: [["lg-act", "current check"], ["lg-done", "passed"], ["lg-out", "problem found"]],
    build() {
        const f = [];
        const add = (at, body, note, bad) => f.push({ stage: stackHTML(t62Steps(at, bad), body), note });
        add(-1, t62Scores([["six flat columns", "0.76"], ["+ contract_messages", "0.96", "is-act"]]), "One new column lifts a random forest from <code>0.76</code> to <code>0.96</code>. Before celebrating, run the checks from the top.");
        add(0, t62Scores([["always 'not rented'", "0.64", "is-cmp"], ["six flat columns", "0.76"], ["+ contract_messages", "0.96"]]), "<b>Baseline.</b> Ignoring every column scores <code>0.64</code>. Six columns add 0.12. The seventh adds another 0.20 on its own, which is a large jump.");
        add(1, t62Scores([["training rows", "1.00", "is-cmp"], ["test rows", "0.96", "is-done"]]), "<b>Gap.</b> Training <code>1.00</code>, test <code>0.96</code>. A small gap looks healthy. It cannot see a column that is wrong in both parts alike.");
        add(2, t62Cols(3, false), "<b>Score each column alone.</b> AUC 0.5 is a coin toss and 1.0 is perfect. Area, rooms and distance are all modest.");
        add(2, t62Cols(6, false), "Age, balcony and rent are modest too. No single honest column comes close to separating the classes.");
        add(2, t62Cols(7, true), "<code>contract_messages</code> alone scores <code>0.98</code>. One column that nearly solves the problem is the first to question.", [2]);
        add(3, panesHTML([{ title: "known when the advert goes online", items: ["area", "rooms", "distance", "age", "balcony", "rent"] }, { title: "written weeks later", items: [{ text: "contract_messages", cls: "is-out" }] }]), "<b>Ask when it is first filled in.</b> Messages arrive after publishing, mostly for flats that get rented. The column knows the outcome.", [2, 3]);
        add(4, t62Scores([["old test adverts", "0.96"], ["same adverts, 0 messages", "0.62", "is-act"]]), "<b>Send the row the service will see.</b> A new advert has 0 messages. Accuracy falls to <code>0.62</code>, below the baseline of 0.64.", [2, 3]);
        add(4, barsHTML([18, 1], { 0: "is-cmp", 1: "is-out" }) + rowHTML("bars", ["18 rented test flats", "1 found"]), "Of <code>18</code> rented test flats the forest finds <code>1</code>. The 0.96 was never available to a user.", [2, 3, 4]);
        add(5, t62Cols(7, false, true), "<b>Remove the column</b> and refit. The model may only use what exists at the moment of prediction.", [2, 3, 4]);
        add(6, t62Scores([["always 'not rented'", "0.64"], ["six flat columns", "0.76", "is-done"]]), "The honest score is <code>0.76</code>: lower on paper, but it is the one new adverts will get.", []);
        add(6, rowHTML("keep", [{ t: "moment of prediction written down", c: "is-done" }, { t: "0.76 reported", c: "is-done" }]), "<b>Conclusion.</b> A train/test gap cannot catch a leak. Score columns alone, ask when each is written, and test the row the service sees. It costs minutes and saves a failed release.");
        return f;
    },
};
    }

    /* ---- 63. Cheat Sheet, Templates & Where to Go Next */
    {
const toolSteps = ["Split", "Baseline", "Pipeline", "Threshold", "Test", "Save"];
const toolPipe = (act, subs = {}) => {
    const nodes = {}, edges = [], state = { n: {}, e: {}, sub: subs };
    toolSteps.forEach((label, i) => {
        nodes["s" + i] = { x: 6 + i * 106, y: 14, w: 88, h: 40, label, sub: " " };
        state.n["s" + i] = i < act ? "n-done" : i === act ? "n-act" : "n-ghost";
        if (i) {
            edges.push({ a: "s" + (i - 1), b: "s" + i });
            state.e[`s${i - 1}>s${i}`] = i <= act ? "e-done" : "e-idle";
        }
    });
    return scene(640, 82, nodes, edges, state);
};
/* Confusion matrix of the 50 test flats: tn, fp, fn, tp */
const toolMatrix = (tn, fp, fn, tp, mark = {}) =>
    dataGridHTML([["", "said slow", "said fast"], ["was slow", tn, fp], ["was fast", fn, tp]],
        Object.assign({ "0,1": "is-head", "0,2": "is-head", "1,0": "is-head", "2,0": "is-head" }, mark));
const toolCost = (fp, fn) => 40 * fn + 10 * fp;

VIZ["ml63-ship"] = {
    title: "The templates in order: from the fast-rental question to a saved model",
    legend: [["lg-act", "current step"], ["lg-done", "finished"], ["lg-out", "costly misses"]],
    build() {
        const done = { s0: "150 / 50", s1: "dummy", s2: "alpha 1", s3: "0.238", s4: "0.460", s5: "1.10.0" };
        const subs = (k) => Object.fromEntries(Object.entries(done).slice(0, k));
        const frames = [];
        const add = (act, known, extra, note) => frames.push({ stage: stackHTML(toolPipe(act, subs(known)), extra), note });
        add(0, 0, rowHTML("question", [{ t: "rented within 7 days?", c: "is-act" }, "200 flats", "6 numeric columns"]),
            "Nestly wants to know which new flats will be rented fast. Six facts are known when the advert goes online.");
        add(0, 1, panesHTML([{ title: "train", items: [{ text: "150 flats", cls: "is-act" }] }, { title: "test", items: [{ text: "50 flats, 18 fast", cls: "is-cmp" }] }]),
            "Split first, with <code>stratify=y</code>. The 50 test flats are locked away until every choice is made.");
        add(1, 2, rowHTML("baseline", [{ t: "guess the training share for every flat", c: "is-act" }, { t: "scored on test later", c: "is-cmp" }]),
            "A baseline ignores all features. It is learned from the training flats, and any model has to beat it.");
        add(2, 2, codeHTML(["make_pipeline(", "    StandardScaler(),", "    LogisticRegression())"], { 1: "is-act", 2: "is-cmp" }),
            "The pipeline holds the scaler and the model. The scaler learns from the training flats only.");
        add(2, 3, rowHTML("fit(X_train, y_train)", [{ t: "scaler: means and spreads", c: "is-done" }, { t: "model: 6 weights + intercept", c: "is-done" }]),
            "One <code>fit</code> call learns both steps. The default strength is <code>alpha=1.0</code>.");
        add(3, 3, rowHTML("prices", [{ t: "missed fast flat: 40 EUR", c: "is-out" }, { t: "false alarm: 10 EUR", c: "is-cmp" }]),
            "Before the test, price the mistakes. A missed fast flat costs 40 EUR, a false alarm 10 EUR, so the default threshold 0.5 is unlikely to be best.");
        add(3, 4, rowHTML("5 folds of train", [{ t: "try many cut points", c: "is-done" }, { t: "keep the cheapest: 0.238", c: "is-act" }]),
            "<code>TunedThresholdClassifierCV</code> picks the threshold by cross-validation on the 150 training flats, not on the test flats.");
        add(4, 5, rowHTML("test log loss", [{ t: "baseline 0.654", c: "is-dim" }, { t: "model 0.460", c: "is-done" }]),
            "Now open the test set. The probabilities beat the baseline: log loss <code>0.460</code> against <code>0.654</code>.");
        add(4, 5, stackHTML(toolMatrix(32, 0, 9, 9, { "2,1": "is-act" }), rowHTML("cost", [{ t: `9 × 40 EUR = ${toolCost(0, 9)} EUR`, c: "is-out" }])),
            `For comparison, the default 0.5 has accuracy <code>0.82</code> but misses 9 of the 18 fast flats: <code>${toolCost(0, 9)}</code> EUR.`);
        add(4, 5, stackHTML(toolMatrix(19, 13, 1, 17, { "2,2": "is-done", "1,2": "is-cmp" }), rowHTML("cost", [{ t: `1 × 40 + 13 × 10 = ${toolCost(13, 1)} EUR`, c: "is-done" }])),
            `With 0.238 only 1 fast flat is missed, for 13 false alarms. The cost is <code>${toolCost(13, 1)}</code> EUR instead of 360.`);
        add(5, 6, panesHTML([{ title: "model file", items: [{ text: "scaler + model + threshold", cls: "is-act" }] }, { title: "record", items: ["library versions", "feature names", "sample rows + answers"] }]),
            "Save the whole fitted object with <code>joblib</code>, and a record beside it. Load only files you trust.");
        add(6, 6, rowHTML("after release", [{ t: "replay sample rows", c: "is-done" }, { t: "watch drift", c: "is-cmp" }, { t: "score new labels", c: "is-cmp" }]),
            "<b>Conclusion.</b> Split, baseline, pipeline, threshold from costs, one test at the end, save with versions. Each shortcut saves minutes and costs trust in the number.");
        return frames;
    },
};
    }
});
