/* ==========================================================================
   TechToday - Forward Deployed Engineer Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before fde-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const {
        VIZ, esc, clone, cellsHTML, barsHTML, gridHTML, dataGridHTML, svgHTML, nodeHTML, edgeHTML, boxHTML, capHTML, bandHTML,
        pathHTML, arrowHTML, seqHTML, codeHTML, panesHTML, timelineHTML, linkHTML, classHTML, headlineHTML, scene, chipHTML,
        chipsHTML, rowHTML, stackHTML, rectSVG, textSVG,
    } = api;

    /* ==== Course helpers */
    /* playSteps(draw, steps): steps = [[state, note], ...] becomes frames; draw(state, index) returns the stage */
    const playSteps = (draw, steps) => steps.map(([state, note], i) => ({ stage: draw(state, i), note }));
    /* splitHTML(visual, lines, marks, opts): picture and code side by side in one stage.
       marks = { lineIndex: "is-act" }, opts = { head: "panel title", pill: ["text", "is-act"] } */
    const splitHTML = (visual, lines, marks = {}, { head = "code", pill = null } = {}) =>
        `<div class="viz-split"><div class="viz-visual-col">${visual}</div><div class="viz-code-col"><div class="viz-code-panel">` +
        `<div class="viz-code-head"><span>${esc(head)}</span>${pill ? `<span class="viz-code-pill ${pill[1] || "is-act"}">${esc(pill[0])}</span>` : ""}</div>` +
        `${codeHTML(lines, marks)}</div></div></div>`;

    /* ==== Topic 1 */
    {
VIZ["fd01-loop"] = {
    title: "From a gap at one customer to a feature for many",
    legend: [["lg-act", "happening now"], ["lg-done", "working"], ["lg-cmp", "being compared"], ["lg-out", "missing"]],
    build() {
        const N = {
            need: { x: 16, y: 40, w: 160, h: 52, label: "Tarn Valley need" },
            prod: { x: 270, y: 40, w: 160, h: 52, label: "Kestrel platform" },
            road: { x: 16, y: 170, w: 160, h: 52, label: "Field build" },
            team: { x: 270, y: 170, w: 160, h: 52, label: "Product team" },
            next: { x: 524, y: 105, w: 160, h: 52, label: "Next customer" },
        };
        const E = [{ a: "need", b: "prod", label: "compare" }, { a: "need", b: "road", label: "gap" }, { a: "road", b: "team", label: "report" }, { a: "team", b: "prod", label: "add" }, { a: "prod", b: "next", label: "use" }];
        const draw = ([n, e, sub]) => scene(700, 250, N, E, { n, e, sub });
        const hid = { team: "n-ghost", next: "n-ghost" };
        return playSteps(draw, [
            [[{ ...hid, road: "n-ghost" }, {}, { need: "history in WorkTrack" }], "The dispatchers need asset history from <code>WorkTrack</code> beside each proposal."],
            [[{ ...hid, need: "n-cmp", prod: "n-cmp", road: "n-ghost" }, { "need>prod": "e-act" }, { prod: "no WorkTrack link" }], "You compare the need with the platform. The platform has no link to <code>WorkTrack</code>."],
            [[{ ...hid, need: "n-out", road: "n-act" }, { "need>road": "e-act" }, { road: "simplest link" }], "You build the missing part on site, the simplest way that works: the <b>gravel road</b>."],
            [[{ ...hid, need: "n-done", road: "n-done" }, { "need>road": "e-done" }, { road: "in use at the desk" }], "The dispatchers use it. For this customer the gap is closed."],
            [[{ need: "n-done", road: "n-done", team: "n-act", next: "n-ghost" }, { "road>team": "e-act" }, { team: "who else needs it?" }], "You report what you built and why. The product team asks whether other customers need the same thing."],
            [[{ need: "n-done", road: "n-done", team: "n-cmp", next: "n-cmp" }, { "road>team": "e-done" }, { team: "compare 3 sites" }], "FDEs from several sites compare needs. The general part is a little wider than one utility's version."],
            [[{ need: "n-done", road: "n-done", team: "n-done", prod: "n-act", next: "n-ghost" }, { "team>prod": "e-act" }, { prod: "connector added" }], "The platform gets a general connector: the <b>paved road</b>."],
            [[{ need: "n-done", road: "n-done", team: "n-done", prod: "n-done", next: "n-done" }, { "team>prod": "e-done", "prod>next": "e-done" }, { next: "starts further on" }], "<b>Conclusion.</b> The next customer starts further along. The price is a second round of design: field code does not turn into product by itself."],
        ]);
    },
};

VIZ["fd01-q1-sort"] = {
    title: "Four requests, who owns each",
    legend: [["lg-act", "being sorted"], ["lg-done", "done by its owner"], ["lg-out", "lost or delayed"]],
    options: [
        { value: "all", label: "1. Take everything" },
        { value: "sort", label: "2. Sort by what comes out" },
    ],
    build(opt = "all") {
        const draw = (p) => panesHTML(p.map(([title, items, empty = "nothing yet"]) => ({ title, items: items.map(([text, cls = ""]) => ({ text, cls })), empty, stack: true })));
        const A = "A price", B = "B history", C = "C log screen", D = "D permissions";
        
        if (opt === "sort") {
            const f = (inbox, you, sales, product) => [["Inbox", inbox.map((x) => [x]), "empty"], ["You", you], ["Sales", sales], ["Product", product]];
            return playSteps(draw, [
                [f([A, B, C, D], [], [], []), "Four requests arrive. Ask of each one: what comes out of it?"],
                [f([B, C, D], [], [[A, "is-act"]], []), "A produces a commercial promise. It goes to whoever sells for Kestrel, with your technical notes."],
                [f([C, D], [[B, "is-act"]], [[A]], []), "B produces production code against this customer's system. It is yours."],
                [f([D], [[B]], [[A]], [[C, "is-act"]]), "C changes the product for all customers. It goes to the product engineers, with what you saw at the desk."],
                [f([], [[B], [D, "is-act"]], [[A]], [[C]]), "D asks for a technical guarantee about this system. It is yours, answered from the code."],
                [f([], [[B, "is-done"], [D, "is-done"]], [[A, "is-done"]], [[C, "is-done"]]), "<b>Conclusion.</b> Each request has one named owner and you keep two. The price is the handover note you must write for the other two."],
            ]);
        }
        const f = (inbox, you, others) => [["Inbox", inbox.map((x) => [x]), "empty"], ["You", you], ["Other owners", others, "not asked"]];
        return playSteps(draw, [
            [f([A, B, C, D], [], []), "Four requests arrive. You are on site, so you take whatever comes."],
            [f([B, C, D], [[A, "is-act"]], []), "You start on a price. You are not the person who can promise one."],
            [f([C, D], [[A], [B, "is-act"]], []), "You add the history work to the pile."],
            [f([D], [[A], [B], [C, "is-act"]], []), "Then a screen for all customers, which the product engineers know better."],
            [f([], [[A], [B], [C], [D, "is-act"]], []), "Then the security question. Four jobs now share one week."],
            [f([], [[A, "is-out"], [B, "is-out"], [C, "is-out"], [D, "is-out"]], []), "<b>Conclusion.</b> The dispatchers still wait for the history. Being near a request does not make you its owner."],
        ]);
    },
};

VIZ["fd01-q2-core"] = {
    title: "Three customers and one approval step",
    legend: [["lg-act", "changed now"], ["lg-done", "served"], ["lg-out", "not served"]],
    options: [
        { value: "branch", label: "1. Name in the core" },
        { value: "config", label: "2. Words in settings" },
    ],
    build(opt = "branch") {
        const N = {
            core: { x: 250, y: 92, w: 190, h: 56, label: "shared core" },
            t: { x: 16, y: 16, w: 160, h: 46, label: "water utility" },
            h: { x: 16, y: 96, w: 160, h: 46, label: "heating company" },
            x: { x: 16, y: 176, w: 160, h: 46, label: "third customer" },
            s: { x: 510, y: 96, w: 170, h: 48, label: "settings" },
        };
        const E = [{ a: "t", b: "core" }, { a: "h", b: "core" }, { a: "x", b: "core" }, { a: "s", b: "core", label: "names" }];
        const draw = ([n, sub, e = {}]) => scene(700, 250, N, E, { n, sub, e });
        const gone = { h: "n-ghost", x: "n-ghost" };
        if (opt === "config") return playSteps(draw, [
            [[{ ...gone, s: "n-ghost" }, { core: "approve, levels 1 to 4" }], "The core knows one thing: a proposal has a level from 1 to 4 and waits for a person."],
            [[{ ...gone, s: "n-act" }, { s: "P1 P2 P3 P4" }, { "s>core": "e-act", "t>core": "e-done" }], "The utility's level names are an entry in settings, not a line of core code."],
            [[{ h: "n-act", x: "n-ghost", s: "n-act" }, { s: "+ Emergency …" }, { "s>core": "e-act", "h>core": "e-act" }], "The heating company arrives. You add its four names. The core does not change."],
            [[{ h: "n-done", x: "n-ghost", t: "n-done", s: "n-done" }, { s: "2 entries" }, { "h>core": "e-done", "t>core": "e-done" }], "Both are served by the same, already tested, approval step."],
            [[{ t: "n-done", h: "n-done", x: "n-act", s: "n-act" }, { s: "+ Red …" }, { "x>core": "e-act", "s>core": "e-act" }], "A third customer brings its own names. Again only settings change."],
            [[{ t: "n-done", h: "n-done", x: "n-done", s: "n-done", core: "n-done" }, { core: "unchanged", s: "3 entries" }, { "t>core": "e-done", "h>core": "e-done", "x>core": "e-done", "s>core": "e-done" }], "<b>Conclusion.</b> One core, three settings entries. The price is that you had to decide early what may vary."],
        ]);
        const off = { s: "n-ghost" };
        return playSteps(draw, [
            [[{ ...off, ...gone }, { core: "approve, levels 1 to 4" }], "The approval step works for the utility."],
            [[{ ...off, h: "n-cmp", x: "n-ghost" }, { core: "approve, levels 1 to 4" }], "The heating company wants it with its own level names."],
            [[{ ...off, h: "n-cmp", x: "n-ghost", core: "n-act" }, { core: "if tarn … else …" }, { "h>core": "e-act" }], "A branch on the customer's name goes into the shared code, and the core is released again."],
            [[{ ...off, t: "n-done", h: "n-done", x: "n-ghost" }, { core: "2 branches" }, { "t>core": "e-done", "h>core": "e-done" }], "Two customers are served. It looks cheap."],
            [[{ ...off, t: "n-done", h: "n-done", x: "n-out" }, { core: "2 branches", x: "gets unknown" }], "A third customer is not in the list and gets <code>unknown</code>."],
            [[{ ...off, t: "n-cmp", h: "n-cmp", x: "n-act", core: "n-act" }, { core: "3 branches", x: "waits for release" }, { "x>core": "e-act" }], "<b>Conclusion.</b> Each new customer changes code that the others depend on. The quick start is paid for at every later release."],
        ]);
    },
};
    }

    /* ==== Topic 2 */
    {
VIZ["fd02-pilot"] = {
    title: "Twelve weeks with Tarn Valley Water",
    legend: [["lg-act", "running now"], ["lg-done", "finished"], ["lg-cmp", "waiting or preparing"]],
    build() {
        /* stage: name, start week, end week (weeks passed) */
        const S = [["discovery", 0, 2], ["build", 2, 8], ["deploy", 8, 10], ["go-live", 10, 11], ["rollout", 11, 12]];
        const draw = ({ now, states, out, ask }) => stackHTML(
            timelineHTML(660, S.map(([label, a, b], i) => ({ label, marks: [{ at: a / 12, width: (b - a) / 12, label: b - a > 1 ? `wk ${a + 1}-${b}` : `${b}`, state: states[i] }] })),
                [0, 2, 4, 6, 8, 10, 12].map((w) => ({ at: w / 12, label: `${w}` })), now / 12),
            rowHTML("produces", [{ t: out, c: "is-act" }]),
            rowHTML("waiting on", [{ t: ask, c: "is-cmp" }]));
        const I = "n-idle", A = "n-act", D = "n-done", C = "n-cmp";
        return playSteps(draw, [
            [{ now: 0, states: [I, I, I, I, I], out: "signed pilot: EUR 180,000", ask: "nothing yet" }, "The pilot is signed by Tom Reiner. Twelve weeks start now. The scale counts weeks passed."],
            [{ now: 0.5, states: [A, I, I, I, I], out: "request list with owners", ask: "data, access, experts, review" }, "Week 1. Before any code you ask for the data, the logins, expert hours and the security requirements."],
            [{ now: 2, states: [A, I, C, I, I], out: "baseline, scope, first demo", ask: "read replica of WorkTrack" }, "Weeks 1–2. Today: <code>6</code> minutes a report, <code>9%</code> wrong. The demo runs on <code>50</code> past reports."],
            [{ now: 5, states: [D, A, C, I, I], out: "working assistant, evals", ask: "expert labels" }, "Weeks 3–8. The assistant is built and scored. A first version gets <code>168</code> of <code>200</code> right."],
            [{ now: 8, states: [D, D, C, I, I], out: "score against the bar", ask: "Priya's review" }, "End of week 8. The bar is <code>190</code> of <code>200</code> and <code>8</code> of <code>8</code> P1."],
            [{ now: 10, states: [D, D, A, C, I], out: "review signed, shadow run", ask: "Tom's go or no-go" }, "Weeks 9–10. It moves into the utility's AWS account. In week 10 it proposes on live reports and nobody acts on the proposals."],
            [{ now: 11, states: [D, D, D, A, I], out: "North district live", ask: "dispatchers' feedback" }, "Week 11. The North district uses it. A dispatcher approves or edits every draft."],
            [{ now: 12, states: [D, D, D, D, A], out: "4 districts, Lukas owns it", ask: "results meeting" }, "Week 12. East, South and West join, and Lukas Brandt takes the system over."],
            [{ now: 12, states: [D, D, D, D, D], out: "decision: licence EUR 600,000?", ask: "evidence against criteria" }, "<b>Conclusion.</b> Every stage left something to accept. The price of the plan: only 6 of the 12 weeks are for building."],
        ]);
    },
};

VIZ["fd02-q1-access"] = {
    title: "The replica takes three weeks",
    legend: [["lg-act", "working now"], ["lg-done", "ready"], ["lg-out", "blocked or lost"]],
    options: [
        { value: "wait", label: "1. Wait for the replica" },
        { value: "early", label: "2. Request now, build on the export" },
    ],
    build(opt = "wait") {
        const N = {
            csv: { x: 20, y: 30, w: 160, h: 46, label: "CSV export" }, rep: { x: 20, y: 150, w: 160, h: 46, label: "read replica" },
            get: { x: 270, y: 90, w: 160, h: 46, label: "history()" }, bot: { x: 510, y: 90, w: 140, h: 46, label: "assistant" },
        };
        const E = [{ a: "csv", b: "get" }, { a: "rep", b: "get" }, { a: "get", b: "bot" }];
        const draw = ({ week, n, e = {}, sub = {} }) => stackHTML(rowHTML("now", [{ t: week, c: "is-cmp" }]), scene(670, 230, N, E, { n, e, sub }));
        const start = [
            [{ week: "week 1, day 2", n: { rep: "n-ghost", get: "n-ghost", bot: "n-ghost" }, sub: { csv: "runs at 02:00" } }, "The export already exists. The replica needs an approval and about <code>3</code> weeks."],
        ];
        const wait = [
            [{ week: "week 2", n: { rep: "n-cmp", get: "n-ghost", bot: "n-ghost" }, sub: { rep: "requested" } }, "You file the request and decide to build only when the replica is there."],
            [{ week: "week 3", n: { rep: "n-cmp", get: "n-ghost", bot: "n-out" }, sub: { rep: "not ready", bot: "no data" } }, "The build should start now. There is nothing to read, so it does not."],
            [{ week: "week 4", n: { rep: "n-cmp", get: "n-out", bot: "n-out" }, sub: { rep: "not ready", bot: "1 week lost" } }, "A week of the build is gone, and nothing has been learned about the data."],
            [{ week: "week 4, later", n: { rep: "n-done", get: "n-act", bot: "n-ghost" }, e: { "rep>get": "e-act" }, sub: { rep: "approved" } }, "The replica arrives. Only now do odd values and missing fields show up."],
            [{ week: "week 5", n: { rep: "n-done", get: "n-done", bot: "n-act" }, e: { "get>bot": "e-act" }, sub: { bot: "starts late" } }, "The assistant gets its first real history well over a week into the build time."],
            [{ week: "week 11?", n: { rep: "n-done", get: "n-done", bot: "n-out" }, sub: { bot: "go-live slips" } }, "<b>Conclusion.</b> The wait ran in front of the work, so it moved every later date."],
        ];
        const early = [
            [{ week: "week 1, day 2", n: { rep: "n-cmp", get: "n-ghost", bot: "n-ghost" }, sub: { csv: "runs at 02:00", rep: "requested" } }, "The request goes in today, with Lukas as owner and a check date."],
            [{ week: "week 2", n: { csv: "n-act", rep: "n-cmp", get: "n-act", bot: "n-ghost" }, e: { "csv>get": "e-act" }, sub: { rep: "waiting" } }, "A loader reads the export behind one function, <code>history()</code>."],
            [{ week: "week 3", n: { csv: "n-done", rep: "n-cmp", get: "n-done", bot: "n-act" }, e: { "get>bot": "e-act" }, sub: { rep: "waiting" } }, "The build starts on time. Data up to last night is enough to score past reports."],
            [{ week: "week 4", n: { csv: "n-done", rep: "n-done", get: "n-act", bot: "n-done" }, e: { "rep>get": "e-act" }, sub: { rep: "approved" } }, "The replica arrives. One function changes its source."],
            [{ week: "week 4, later", n: { csv: "n-idle", rep: "n-done", get: "n-done", bot: "n-act" }, e: { "rep>get": "e-done", "get>bot": "e-done" }, sub: { csv: "not used now", bot: "evals again" } }, "The evals run again on the new source, to catch differences."],
            [{ week: "week 11", n: { csv: "n-idle", rep: "n-done", get: "n-done", bot: "n-done" }, sub: { bot: "on time" } }, "<b>Conclusion.</b> The wait ran beside the work. The price is a loader you throw away and a second test run."],
        ];
        return playSteps(draw, [...start, ...(opt === "early" ? early : wait)]);
    },
};

VIZ["fd02-q2-gate"] = {
    title: "Go or no-go at the end of week 10",
    legend: [["lg-act", "being checked"], ["lg-done", "passes"], ["lg-out", "fails"]],
    options: [
        { value: "average", label: "1. Judge by the average" },
        { value: "lines", label: "2. Check every line" },
    ],
    build(opt = "average") {
        const rows = [["priority", "193 of 200"], ["P1 reports", "7 of 8"], ["security", "signed"], ["owner", "Lukas"]];
        const draw = ({ st, verdict, v, list = rows }) => stackHTML(
            ...list.map(([a, b], i) => rowHTML(a, [{ t: b, c: st[i] }])),
            rowHTML("verdict", [{ t: verdict, c: v }]));
        const start = [
            [{ st: ["", "", "", ""], verdict: "not decided", v: "is-ghost" }, "Four pieces of evidence. The bar: <code>190</code> of <code>200</code> and <code>8</code> of <code>8</code> P1."],
        ];
        const average = [
            [{ st: ["is-act", "", "", ""], verdict: "not decided", v: "is-ghost" }, "Only the top number is read: <code>193 / 200</code>."],
            [{ st: ["is-act", "", "", ""], verdict: "96.5% > 95%", v: "is-cmp" }, "It is <code>96.5%</code>, above the <code>95%</code> bar."],
            [{ st: ["is-done", "is-ghost", "", ""], verdict: "96.5% > 95%", v: "is-cmp" }, "The P1 line is inside the average, so nobody looks at it."],
            [{ st: ["is-done", "is-ghost", "is-done", "is-done"], verdict: "GO", v: "is-act" }, "Security and owner are fine, and the answer given is go."],
            [{ st: ["is-done", "is-out", "is-done", "is-done"], verdict: "GO (wrong)", v: "is-out" }, "On Monday the assistant is live with a P1 case it is known to get wrong."],
            [{ st: ["is-ghost", "is-out", "is-ghost", "is-ghost"], verdict: "a burst main may wait", v: "is-out" }, "<b>Conclusion.</b> An average hides the rare error that matters most."],
        ];
        const lines = [
            [{ st: ["is-act", "", "", ""], verdict: "not decided", v: "is-ghost" }, "Line 1: <code>193</code> is at least <code>190</code>."],
            [{ st: ["is-done", "is-act", "", ""], verdict: "not decided", v: "is-ghost" }, "Line 1 passes. Line 2 asks for <code>8</code> of <code>8</code>."],
            [{ st: ["is-done", "is-out", "", ""], verdict: "one line fails", v: "is-cmp" }, "Only <code>7</code> of <code>8</code> P1 reports are right. This line fails."],
            [{ st: ["is-done", "is-out", "is-done", "is-done"], verdict: "one line fails", v: "is-cmp" }, "The other lines are checked too, so the report to Tom is complete."],
            [{ st: ["is-done", "is-out", "is-done", "is-done"], verdict: "NO-GO", v: "is-out" }, "The gate says no-go. You show the missed report and a date for a new run."],
            [{ st: ["is-done", "is-done", "is-done", "is-done"], verdict: "candidate B: GO", v: "is-done", list: [["priority", "190 of 200"], ["P1 reports", "8 of 8"], ["security", "signed"], ["owner", "Lukas"]] }, "<b>Conclusion.</b> Every line must pass. Candidate B averages lower, passes and goes live. The price: one report can hold back a release, so plan for that day."],
        ];
        return playSteps(draw, [...start, ...(opt === "lines" ? lines : average)]);
    },
};
    }

    /* ==== Topic 3 */
    {
VIZ["fd03-loop"] = {
    title: "From \"give us a chatbot\" to a requirement",
    legend: [["lg-act", "new now"], ["lg-done", "confirmed"], ["lg-cmp", "still a question"]],
    build() {
        const col = (items) => items.map(([text, c = ""]) => ({ text, cls: c }));
        const draw = ([heard, seen, open, line, lc]) => stackHTML(
            panesHTML([
                { title: "Said", items: col(heard), empty: "nothing yet", stack: true },
                { title: "Seen and timed", items: col(seen), empty: "nothing yet", stack: true },
                { title: "Open", items: col(open), empty: "nothing yet", stack: true },
            ]),
            rowHTML("statement", [{ t: line, c: lc }]));
        const A = "is-act", D = "is-done", Q = "is-cmp";
        const bot = ["a chatbot"];
        const goal = ["right and sooner"];
        return playSteps(draw, [
            [[[[...bot, A]], [], [], "build a chatbot", A], "Tom Reiner asks for a chatbot. So far you have a solution and no problem."],
            [[[bot, [...goal, A]], [], [["what gets better?", D]], "priority right and sooner", A], "You ask what would be better if it worked. The answer is an outcome: <code>right priority, sooner</code>."],
            [[[bot, goal], [["six steps", A]], [["where does time go?", Q]], "priority right and sooner", ""], "You sit with the dispatchers and write one line per step."],
            [[[bot, goal], [["six steps", D], ["250 s look-up", A]], [], "look-ups slow the decision", A], "Timing shows <code>250</code> of <code>360</code> seconds go on looking things up. The procedure is only <code>60</code>."],
            [[[bot, goal], [["250 s look-up", D], ["history unread", A]], [["why wrong priority?", Q]], "look-ups slow the decision", ""], "Under pressure a history is sometimes not opened. That is a lead on the <code>9%</code> of wrong priorities."],
            [[[bot, goal], [["250 s look-up", D], ["history unread", D]], [["find asset?", Q]], "dispatcher sets P1 to P4", A], "Now name the decision: the dispatcher sets <code>P1</code> to <code>P4</code> from report, history and procedure."],
            [[[bot, goal], [["250 s look-up", D], ["draft shown", A]], [["find asset?", Q], ["P1 border cases", A]], "draft, then dispatcher approves", A], "A rough draft goes to Sam Whitfield. His objections add rules and a new open item."],
            [[[["chatbot: idea", ""], ["right and sooner", D]], [["250 s look-up", D], ["draft shown", D]], [["find asset?", Q], ["P1 border cases", Q]], "dispatcher approves a sourced draft", D], "<b>Conclusion.</b> The request became a decision with its inputs and action, plus open items with owners. The price is days of expert time before much is built."],
        ]);
    },
};

VIZ["fd03-q1-request"] = {
    title: "What each answer to Tom removes from one report",
    legend: [["lg-act", "looking at"], ["lg-done", "removed or helped"], ["lg-out", "unchanged"]],
    options: [
        { value: "ask", label: "1. Build the chatbot" },
        { value: "trace", label: "2. Trace to the decision" },
    ],
    build(opt = "ask") {
        const N = ["take 60", "find 100", "history 90", "proc 60", "priority 20", "write 30"];
        const draw = ([states, left, cap, cc]) => stackHTML(
            rowHTML("step (s)", N.map((t, i) => ({ t, c: states[i] || "" }))),
            rowHTML("seconds", [{ t: left, c: "is-cmp" }]),
            rowHTML("result", [{ t: cap, c: cc }]));
        const _ = "", a = "is-act", d = "is-done", o = "is-out";
        const start = [
            [[[], "360 s now", "Tom asks for a chatbot", a], "One typical report takes <code>360</code> seconds in six steps."],
            [[[_, _, _, a], "procedure: 60 s", "where a chatbot acts", a], "A chatbot acts on one step: finding the procedure, <code>60</code> seconds."],
        ];
        const ask = [
            [[[_, _, _, d], "at best 300 s", "build and ship it", a], "Suppose it works perfectly. The <code>60</code> seconds go away and <code>300</code> remain."],
            [[[_, o, o, d], "at best 300 s", "asset and history by hand", o], "Finding the asset and reading the history are still done by hand."],
            [[[_, o, o, d, o], "at best 300 s", "skipped history: no help", o], "A dispatcher who skips the history still skips it. The chatbot is never asked about it."],
            [[[o, o, o, d, o, o], "at best 300 s", "about 32 h a week saved", o], "At 1,900 reports that is about <code>32</code> hours a week, against a target of <code>127</code>."],
            [[[o, o, o, d, o, o], "300 s remain", "the problem is still there", o], "<b>Conclusion.</b> You delivered what was asked and most of the time and error stays. The price is a pilot spent on a small slice."],
        ];
        const trace = [
            [[[_, _, _, a], "ask: what gets better?", "right priority, sooner", a], "You ask Tom what would be better. Right priority, sooner."],
            [[[_, a, a, a], "250 s of look-up", "time the desk", a], "The timing shows <code>250</code> seconds of look-up across three steps."],
            [[[_, d, d, d, _, d], "at best 80 s + check", "draft with sources", d], "A sourced draft can prepare the asset, history, procedure and order text."],
            [[[_, d, d, d, a, d], "2 min target: 40 s check", "dispatcher decides", a], "Taking the report and judging need <code>80</code> seconds. A 2-minute target leaves <code>40</code> to check the draft."],
            [[[a, d, d, d, a, d], "target 120 s", "Tom's idea: cited procedure", d], "<b>Conclusion.</b> The procedure still reaches the dispatcher, inside a draft that addresses the whole decision. The price is a harder build than a chatbot."],
        ];
        return playSteps(draw, [...start, ...(opt === "trace" ? trace : ask)]);
    },
};

VIZ["fd03-q2-time"] = {
    title: "Finding where the time and the errors go",
    legend: [["lg-act", "looking at"], ["lg-done", "measured"], ["lg-out", "weak evidence"]],
    options: [
        { value: "ask", label: "1. Ask for estimates" },
        { value: "time", label: "2. Time and review" },
    ],
    build(opt = "ask") {
        const N = ["take", "asset", "history", "proc", "priority", "write"];
        const T = [60, 100, 90, 60, 20, 30];
        const draw = ([vals, states, head, items, hc]) => stackHTML(
            rowHTML("step", N.map((t, i) => ({ t: vals[i] === "?" ? `${t} ?` : `${t} ${vals[i]}`, c: states[i] || "" }))),
            rowHTML(head, items.map(([t, c = ""]) => ({ t, c })), hc));
        const q = N.map(() => "?"), a = "is-act", d = "is-done", o = "is-out";
        const upto = (n) => T.map((v, i) => i < n ? `${v} s` : "?");
        const ask = [
            [[q, [], "answers", [["none yet"]]], "Six steps, and no numbers yet."],
            [[q, [o, o, o, o, a, o], "answers", [["A: deciding", a]]], "Suppose one dispatcher says deciding takes longest. It is the step that needs thought."],
            [[q, [o, a, o, o, o, o], "answers", [["A: deciding", o], ["B: finding asset", a]]], "Another says finding the asset. A bad case sticks in the memory."],
            [[q, [o, o, o, a, o, o], "answers", [["A: deciding", o], ["B: finding asset", o], ["C: procedure", a]]], "A third says the procedure. Three people, three answers."],
            [[q, [o, o, o, o, o, o], "answers", [["no seconds", o], ["no error cause", o]]], "Nobody has given seconds, and nobody has explained the <code>9%</code> of wrong priorities."],
            [[q, [o, o, o, o, o, o], "use as", [["clues only", a]]], "<b>Conclusion.</b> Opinions show what annoys people and where to look. They cost little and they cannot carry a business case."],
        ];
        const time = [
            [[q, [], "evidence", [["shadow shifts"]]], "You sit beside dispatchers with a stopwatch."],
            [[upto(1), [d], "evidence", [["timing 40 reports", a]]], "Each step gets a time on each of <code>40</code> reports."],
            [[upto(3), [d, d, d], "evidence", [["median per step", a]]], "The median is the middle value, so one very long call does not distort it."],
            [[upto(6), [d, a, a, a, d, d], "evidence", [["250 s look-up", a]]], "The result: <code>250</code> of <code>360</code> seconds are look-up."],
            [[upto(6), [d, d, d, d, d, d], "40 errors", [["history 22", a], ["asset 8"], ["judgement 6"], ["procedure 4"]]], "Then you review <code>40</code> wrong priorities with Ines. <code>22</code> come from history that was not read."],
            [[upto(6), [d, d, a, d, d, d], "40 errors", [["history 55%", d], ["asset 20%", d], ["judgement 15%", d], ["procedure 10%", d]]], "<b>Conclusion.</b> History is the biggest cause in this sample, and procedure the smallest. The price is a few days at the desk, and the figures still say about, not exactly."],
        ];
        return playSteps(draw, opt === "time" ? time : ask);
    },
};
    }

    /* ==== Topic 4 */
    {
VIZ["fd04-sort"] = {
    title: "Sorting the wishes into in, later and out",
    legend: [["lg-act", "being sorted"], ["lg-done", "in scope"], ["lg-cmp", "later"], ["lg-out", "out"]],
    build() {
        const draw = ({ wish, inn = [], later = [], out = [] }) => stackHTML(
            rowHTML("wish", [wish]),
            panesHTML([
                { title: "IN", items: inn, empty: "nothing yet" },
                { title: "LATER", items: later, empty: "nothing yet" },
                { title: "OUT", items: out, empty: "nothing yet" },
            ]));
        const act = (t) => ({ t, c: "is-act" }), done = (t) => ({ text: t, cls: "is-done" }), cmp = (t) => ({ text: t, cls: "is-cmp" }), no = (t) => ({ text: t, cls: "is-out" });
        const P = done("propose priority"), D = done("draft work order"), B = cmp("predict bursts"), C = no("dispatch crews"), R = no("reply to public");
        return playSteps(draw, [
            [{ wish: { t: "five of the wishes", c: "is-cmp" } }, "Discovery left a pile of wishes. Each must land on exactly one of three lists."],
            [{ wish: act("propose P1 to P4") }, "Test: does it serve a criterion of this pilot? A proposed priority serves <b>triage time</b> and <b>wrong priority</b>."],
            [{ wish: { t: "in: propose priority", c: "is-done" }, inn: [P] }, "It goes on the in list, written as something a dispatcher gets."],
            [{ wish: act("draft a work order"), inn: [P] }, "The draft saves typing time. A dispatcher still approves it."],
            [{ wish: act("send the crew"), inn: [P, D] }, "This one breaks a rule: the assistant never dispatches on its own."],
            [{ wish: { t: "out: dispatch crews", c: "is-out" }, inn: [P, D], out: [C] }, "Out, with the reason written beside it: a person decides."],
            [{ wish: act("predict pipe bursts"), inn: [P, D], out: [C] }, "A good idea, but it is a different decision by different users."],
            [{ wish: { t: "later: predict bursts", c: "is-cmp" }, inn: [P, D], later: [B], out: [C] }, "It is parked on the later list, so nobody has to fight for it twice."],
            [{ wish: act("answer the caller"), inn: [P, D], later: [B], out: [C] }, "The pilot is about the desk's triage decision, not about replying to the public."],
            [{ wish: { t: "all sorted", c: "is-done" }, inn: [P, D], later: [B], out: [C, R] }, "<b>Conclusion.</b> Every wish has a place and a reason. The price is that someone hears 'not now' in week 2, which is cheaper than in week 11."],
        ]);
    },
};

VIZ["fd04-q1-criterion"] = {
    title: "From a slogan to a criterion",
    legend: [["lg-act", "being filled"], ["lg-done", "agreed"], ["lg-out", "empty or useless"]],
    options: [
        { value: "slogan", label: "1. Write down the sentence" },
        { value: "fields", label: "2. Fill six fields" },
    ],
    build(opt = "slogan") {
        const names = ["measure", "baseline", "target", "method", "readable", "owner"];
        const vals = ["median triage minutes", "6 min", "2 min", "desk log", "end of week 12", "Ines Carvalho"];
        if (opt === "slogan") {
            const draw = ({ text, result, c = "" }) => stackHTML(rowHTML("goal", [{ t: text, c }]), rowHTML("week 12", [result]));
            const g = "faster and more accurate";
            const none = { t: "no result yet", c: "is-ghost" };
            return playSteps(draw, [
                [{ text: "Tom states the goal", result: none }, "Tom Reiner states the goal of the pilot in week 2."],
                [{ text: g, result: none, c: "is-act" }, "It is written down as said. Everyone agrees."],
                [{ text: g, result: { t: "median: 5 min 50 s", c: "is-cmp" } }, "Week 12. Suppose the median is now <code>5 min 50 s</code>."],
                [{ text: g, result: { t: "faster? yes", c: "is-done" } }, "You can say it is faster."],
                [{ text: g, result: { t: "what Tom expected? no", c: "is-out" } }, "Tom can say it is not what he meant. No line on the page settles it."],
                [{ text: g, result: { t: "licence: a matter of opinion", c: "is-out" }, c: "is-out" }, "<b>Conclusion.</b> A sentence that cannot fail cannot succeed either. It saves ten minutes in week 2 and costs an argument about €600,000."],
            ]);
        }
        const draw = ({ n, act = -1, verdict }) => stackHTML(
            ...names.map((name, i) => rowHTML(name, [i < n ? { t: vals[i], c: i === act ? "is-act" : "is-done" } : { t: "empty", c: "is-out" }])),
            rowHTML("check", [verdict]));
        const q = (n) => ({ t: `${6 - n} fields empty`, c: "is-cmp" });
        const notes = [
            "What is counted: the median minutes from opening a report to approving its priority.",
            "Today's value from discovery: <code>6</code> minutes.",
            "The value to reach: <code>2</code> minutes.",
            "Who counts and how: the desk log, measured the same way as the baseline.",
            "When it can be read: end of week 12, on 14 days of live use.",
            "Who produces and accepts the number: Ines Carvalho.",
        ];
        return playSteps(draw, [
            [{ n: 0, verdict: q(0) }, "The same goal as an empty form. Each empty box is a question to ask this week."],
            ...notes.map((note, i) => [{ n: i + 1, act: i, verdict: q(i + 1) }, note]),
            [{ n: 6, verdict: { t: "can be passed or failed", c: "is-done" } }, "<b>Conclusion.</b> On a known date the line is true or false. The price: you must measure the baseline and the result the same way."],
        ]);
    },
};

VIZ["fd04-q2-request"] = {
    title: "Ines asks for two more things in week 7",
    legend: [["lg-act", "current step"], ["lg-done", "handled"], ["lg-out", "problem or refused"]],
    options: [
        { value: "yes", label: "1. Say yes" },
        { value: "stop", label: "2. Say not in scope" },
        { value: "test", label: "3. Run it through the scope" },
    ],
    build(opt = "yes") {
        const N = {
            a: { x: 14, y: 90, w: 150, h: 44, label: "Ines asks" },
            d: { x: 250, y: 30, w: 160, h: 44, label: "send the crew" },
            t: { x: 250, y: 150, w: 160, h: 44, label: "text the caller" },
            r: { x: 500, y: 30, w: 180, h: 44, label: "P1 alert on desk" },
            l: { x: 500, y: 150, w: 180, h: 44, label: "later list" },
        };
        const E = [{ a: "a", b: "d" }, { a: "a", b: "t" }, { a: "d", b: "r", label: "" }, { a: "t", b: "l" }];
        const draw = ([n, e = {}, sub = {}, label = {}]) => scene(700, 230, N, E, { n, e, sub, label });
        const blank = { r: "hide", l: "hide" };
        const start = [
            [[{ a: "n-act", d: "hide", t: "hide", ...blank }], "Week 7. Ines Carvalho, the champion, comes with one message."],
            [[{ a: "n-act", ...blank }, { "a>d": "e-act", "a>t": "e-act" }], "It holds two requests: send the crew for a P1, and text the caller."],
        ];
        const yes = [
            [[{ d: "n-act", ...blank }, {}, { d: "new system, new rights" }], "You agree to dispatch. That needs a new connection, new permissions and a new security review."],
            [[{ d: "n-act", t: "n-act", ...blank }, {}, { d: "new system, new rights", t: "new system" }], "You agree to texts as well. The end date has not moved."],
            [[{ d: "n-out", t: "n-act", ...blank }, {}, { d: "rule broken", t: "new system" }], "Automatic dispatch breaks the rule that a person decides."],
            [[{ a: "n-out", d: "n-out", t: "n-out", ...blank }, {}, { d: "rule broken", t: "takes eval weeks" }], "<b>Conclusion.</b> The champion is pleased today. The pilot now has less time for its own criteria and a design the utility never agreed to."],
        ];
        const stop = [
            [[{ d: "n-out", t: "n-idle", ...blank }, {}, { d: "not in scope" }], "You answer: not in scope."],
            [[{ d: "n-out", t: "n-out", ...blank }, {}, { d: "not in scope", t: "not in scope" }], "Both are refused. Nothing is written down."],
            [[{ a: "n-act", d: "n-out", t: "n-out", ...blank }, {}, { a: "need not heard" }], "The real need was speed for P1 reports. It is still there."],
            [[{ a: "n-out", d: "n-out", t: "n-out", ...blank }, {}, { a: "asks Tom instead" }], "<b>Conclusion.</b> The date is safe, but you lost information and some of your champion's trust."],
        ];
        const test = [
            [[{ d: "n-cmp", ...blank }, {}, { d: "breaks a rule?" }], "First test on the crew request: does it break a rule? Yes."],
            [[{ d: "n-out", r: "n-done", l: "hide" }, { "d>r": "e-done" }, { d: "no", r: "meets the need" }], "Answer no, give the reason, and meet the need: an open P1 draft raises an alert on the desk."],
            [[{ d: "n-out", r: "n-done", t: "n-cmp", l: "hide" }, {}, { d: "no", t: "serves a criterion?" }], "The text message breaks no safety rule, but serves none of the pilot's criteria."],
            [[{ d: "n-out", r: "n-done", t: "n-done", l: "n-done" }, { "t>l": "e-done" }, { d: "no", t: "not now", l: "with her name" }], "It goes on the later list. Both answers are logged with the date."],
            [[{ a: "n-done", d: "n-out", r: "n-done", t: "n-done", l: "n-done" }, {}, { a: "knows why" }], "<b>Conclusion.</b> The rule holds, the need is met and the idea is kept. It costs a conversation and two lines in the log."],
        ];
        return playSteps(draw, [...start, ...(opt === "yes" ? yes : opt === "stop" ? stop : test)]);
    },
};
    }

    /* ==== Topic 5 */
    {
VIZ["fd05-one-call"] = {
    title: "One past report through the demo",
    legend: [["lg-act", "running now"], ["lg-done", "done"]],
    build() {
        const N = {
            exp: { x: 20, y: 30, w: 130, h: 46, label: "export" }, cln: { x: 200, y: 30, w: 130, h: 46, label: "clean" },
            doc: { x: 200, y: 150, w: 130, h: 46, label: "documents" }, req: { x: 390, y: 90, w: 130, h: 46, label: "request" },
            mod: { x: 560, y: 30, w: 120, h: 46, label: "model" }, pg: { x: 560, y: 150, w: 120, h: 46, label: "demo page" },
        };
        const E = [{ a: "exp", b: "cln" }, { a: "cln", b: "req" }, { a: "doc", b: "req" }, { a: "req", b: "mod" }, { a: "mod", b: "pg" }];
        const draw = ([n, e, sub]) => scene(700, 230, N, E, { n, e, sub });
        const G = "n-done", A = "n-act";
        return playSteps(draw, [
            [[{}, {}, { exp: "WorkTrack, past" }], "A past report is in the nightly export. Nothing has been sent anywhere."],
            [[{ exp: A }, {}, { exp: "FR-48213" }], "Take <code>FR-48213</code>, one of the 50 approved reports, as it was received."],
            [[{ exp: G, cln: A }, { "exp>cln": "e-act" }, { exp: "FR-48213", cln: "address removed" }], "On the utility's side the script replaces the name and address in the text with <code>[removed]</code>; caller and phone fields are not copied. Then a person reads it."],
            [[{ exp: G, cln: G, doc: A }, { "exp>cln": "e-done" }, { cln: "address removed", doc: "3 orders, OP-112" }], "Gather the asset record, the <code>3</code> work orders from before the report, and procedure <code>OP-112</code>."],
            [[{ exp: G, cln: G, doc: G, req: A }, { "exp>cln": "e-done", "cln>req": "e-act", "doc>req": "e-act" }, { doc: "3 orders, OP-112", req: "rules + 4 parts" }], "Build one request: standing rules, then the documents, then the report and the question. Save it."],
            [[{ exp: G, cln: G, doc: G, req: G, mod: A }, { "exp>cln": "e-done", "cln>req": "e-done", "doc>req": "e-done", "req>mod": "e-act" }, { req: "saved", mod: "one call" }], "Send it once. There are no tools and no second step."],
            [[{ exp: G, cln: G, doc: G, req: G, mod: G, pg: A }, { "exp>cln": "e-done", "cln>req": "e-done", "doc>req": "e-done", "req>mod": "e-done", "mod>pg": "e-act" }, { req: "saved", mod: "end_turn", pg: "P1 + sources" }], "The reply stopped with <code>end_turn</code>. The page shows <code>P1</code>, the reason and the sources."],
            [[{ exp: G, cln: G, doc: G, req: G, mod: G, pg: G }, { "exp>cln": "e-done", "cln>req": "e-done", "doc>req": "e-done", "req>mod": "e-done", "mod>pg": "e-done" }, { req: "saved", pg: "nothing written" }], "<b>Conclusion.</b> One report, one saved request, one proposal that a dispatcher can check. The price: you chose the documents by hand, and that part is still to be built."],
        ]);
    },
};

VIZ["fd05-q1-invented"] = {
    title: "What a Friday demo can teach you",
    legend: [["lg-act", "current step"], ["lg-done", "learned"], ["lg-out", "hidden or lost"]],
    options: [
        { value: "made", label: "1. Invented reports" },
        { value: "real", label: "2. Fifty real reports" },
    ],
    build(opt = "made") {
        const draw = ([data, sees, learn]) => stackHTML(rowHTML("data", data), rowHTML("desk sees", sees), rowHTML("you learn", learn));
        const c = (t, k = "") => ({ t, c: k });
        const wait = [c("nothing yet", "is-ghost")];
        const made = [
            [[[c("Monday: no export", "is-cmp")], wait, wait], "The export is not approved yet and the demo is on Friday."],
            [[[c("you write 5 reports", "is-act")], wait, wait], "You write five reports. You know each answer while you write it."],
            [[[c("5 invented")], [c("urgency in the text", "is-act")], wait], "Each one spells out its asset and its urgency, so the hard judgement is never tested."],
            [[[c("5 invented")], [c("5 of 5 look right", "is-act")], wait], "On Friday every answer looks right."],
            [[[c("5 invented")], [c("\"not our reports\"", "is-out")], wait], "The dispatchers see that no caller talks like that."],
            [[[c("5 invented")], [c("\"not our reports\"", "is-out")], [c("missing input: unknown", "is-out"), c("desk rules: unknown", "is-out")]], "<b>Conclusion.</b> Invented reports save a few days and teach nothing about where the real ones fail. They also cost trust."],
        ];
        const real = [
            [[[c("Monday: no export", "is-cmp")], wait, wait], "The export is not approved yet and the demo is on Friday."],
            [[[c("ask Priya for 50", "is-act")], wait, wait], "You send a narrow request: <code>50</code> past reports, names, addresses and phone numbers removed."],
            [[[c("Lukas cleans them", "is-act")], wait, wait], "The cleaning runs on the utility's side and someone reads all 50."],
            [[[c("50 approved", "is-done")], [c("own cases", "is-act")], wait], "The desk sees its own streets and its own wording."],
            [[[c("50 approved", "is-done")], [c("38 agree"), c("12 differ", "is-act")], wait], "<code>38</code> agree with the desk and <code>12</code> do not."],
            [[[c("50 approved", "is-done")], [c("38 agree"), c("12 differ")], [c("missing input: 5", "is-done"), c("desk rules: 4", "is-done"), c("other: 3", "is-done")]], "<b>Conclusion.</b> The disagreements become the work list. The price is an approval to obtain, which may move the date."],
        ];
        return playSteps(draw, opt === "real" ? real : made);
    },
};

VIZ["fd05-q2-pump"] = {
    title: "Why FR-48226 came out as P3",
    legend: [["lg-act", "current step"], ["lg-done", "right"], ["lg-out", "wrong or empty"]],
    options: [
        { value: "patch", label: "1. Add a sentence" },
        { value: "input", label: "2. Fix the input" },
    ],
    build(opt = "patch") {
        const c = (t, k = "") => ({ t, c: k });
        const draw = ([hist, rule, out, other]) => stackHTML(
            rowHTML("history", [hist]), rowHTML("prompt", [rule]), rowHTML("FR-48226", [out]), rowHTML("others", [other]));
        const empty = c("(empty)", "is-out"), rules = c("4 priority rules"), bad = c("proposed P3, desk P2", "is-out"), wait = c("not run", "is-ghost");
        const start = [
            [[empty, rules, c("not run", "is-ghost"), wait], "The saved request for the pump alarm. Look at the history part."],
            [[empty, rules, bad, wait], "The answer is <code>P3</code>, with the reason that no earlier problems are recorded."],
        ];
        const patch = [
            [[empty, c("+ pump alarm: at least P2", "is-act"), bad, wait], "You add a sentence that forces the answer."],
            [[empty, c("+ pump alarm: at least P2"), c("proposed P2", "is-done"), wait], "This report now matches. The history is still empty."],
            [[empty, c("+ pump alarm: at least P2"), c("proposed P2", "is-done"), c("minor alarm: now P2", "is-out")], "A harmless pump alarm is now raised to <code>P2</code> too (an illustration of the risk)."],
            [[empty, c("+ pump alarm: at least P2", "is-out"), c("proposed P2", "is-cmp"), c("next pump: no history", "is-out")], "<b>Conclusion.</b> One line turned green, the lookup is still broken, and the prompt now carries a rule nobody at the desk asked for."],
        ];
        const input = [
            [[c("lookup: MAIN- only", "is-act"), rules, bad, wait], "The script only looked up water mains. The pump's orders were never fetched."],
            [[c("orders for PS-E-07", "is-done"), rules, c("not run", "is-ghost"), wait], "Fix the lookup. The history is now in the request."],
            [[c("orders for PS-E-07", "is-done"), rules, c("run again", "is-act"), wait], "Run the case again with the same rules."],
            [[c("orders for PS-E-07", "is-done"), rules, c("compare with P2", "is-cmp"), c("run all 50 again", "is-act")], "<b>Conclusion.</b> The fault is fixed where it started, for every pump. The price is a full re-run to see what else moved."],
        ];
        return playSteps(draw, [...start, ...(opt === "input" ? input : patch)]);
    },
};
    }

    /* ==== Topic 6 */
    {
VIZ["fd06-load"] = {
    title: "One night's load, then the same file again",
    legend: [["lg-act", "moving now"], ["lg-done", "in the table"], ["lg-out", "rejected"]],
    build() {
        const draw = ({ file = [], stag = [], tab = [], rej = [], cap }) => stackHTML(
            panesHTML([
                { title: "CSV file", items: file, empty: "not here yet" },
                { title: "staging", items: stag, empty: "empty" },
                { title: "work_orders", items: tab, empty: "empty" },
                { title: "rejects", items: rej, empty: "none" },
            ]),
            rowHTML("check", [{ t: cap, c: "is-cmp" }]));
        const F = ["WO-1 open", "WO-2 done", "WO-3 (no status)"];
        const act = (l) => l.map((t) => ({ text: t, cls: "is-act" }));
        const done = (l) => l.map((t) => ({ text: t, cls: "is-done" }));
        const bad = [{ text: "WO-3: no status", cls: "is-out" }];
        return playSteps(draw, [
            [{ cap: "waiting for 02:00" }, "A small night: three work orders will arrive. The key of each is its <code>id</code>."],
            [{ file: act(F), cap: "3 records in the file" }, "The export lands. Count the records first: <code>3</code>."],
            [{ file: F, stag: act(F), cap: "nothing converted yet" }, "Every value is copied into <b>staging</b> as text. Nothing can be lost here."],
            [{ file: F, stag: F.slice(0, 2), rej: bad, cap: "WO-3 fails a rule" }, "<code>WO-3</code> has no status. It goes to the reject list with its reason."],
            [{ file: F, stag: F.slice(0, 2), tab: act(F.slice(0, 2)), rej: bad, cap: "upsert by id" }, "The good rows are <b>upserted</b>: insert, or update if the <code>id</code> exists."],
            [{ file: F, tab: done(F.slice(0, 2)), rej: bad, cap: "3 = 2 loaded + 1 rejected" }, "The counts agree: <code>3 = 2 + 1</code>. Staging is cleared."],
            [{ file: act(F), tab: done(F.slice(0, 2)), rej: bad, cap: "job run again" }, "Someone runs the job a second time with the same file."],
            [{ file: F, stag: F.slice(0, 2), tab: done(F.slice(0, 2)), rej: bad, cap: "WO-1, WO-2 already there" }, "Each row finds its own <code>id</code> and writes the same values again."],
            [{ file: F, tab: done(F.slice(0, 2)), rej: bad, cap: "still 2 rows, 1 reject" }, "<b>Conclusion.</b> A second run changes nothing, so a failed night is fixed by running it again. The price is a staging step and a key for every record."],
        ]);
    },
};

VIZ["fd06-q1-csv"] = {
    title: "The same record, read two ways",
    legend: [["lg-act", "being read"], ["lg-done", "correct field"], ["lg-out", "broken"]],
    options: [
        { value: "split", label: "1. Split on lines and commas" },
        { value: "parse", label: "2. Decode, then parse quotes" },
    ],
    build(opt = "split") {
        const draw = ({ raw, rows = [], cap }) => stackHTML(
            rowHTML("line 1", [{ t: 'WO-…950,MAIN-N-0418,"Burst, road flooded', c: raw === 1 ? "is-act" : "" }]),
            rowHTML("line 2", [{ t: 'outside Café Rosé",closed', c: raw === 2 ? "is-act" : "" }]),
            ...rows.map((r, i) => rowHTML(`row ${i + 1}`, r)),
            rowHTML("state", [{ t: cap, c: "is-cmp" }]));
        const ok = (t) => ({ t, c: "is-done" }), no = (t) => ({ t, c: "is-out" }), now = (t) => ({ t, c: "is-act" });
        const start = [{ cap: "one record, two lines" }, "The file holds one work order. Its note has a comma and a line break inside quotes."];
        const split = [
            start,
            [{ raw: 1, cap: "read line 1 only" }, "The loader takes the first line as a whole record."],
            [{ raw: 1, rows: [[ok("WO-…950"), ok("MAIN-N-0418"), now('"Burst'), now("road flooded")]], cap: "comma cut the note" }, "It splits on every comma, also the one inside the note."],
            [{ raw: 2, rows: [[ok("WO-…950"), ok("MAIN-N-0418"), no('"Burst'), no("road flooded")]], cap: "line 2 read alone" }, "The second line of the same record is read as a new one."],
            [{ raw: 2, rows: [[ok("WO-…950"), ok("MAIN-N-0418"), no('"Burst'), no("road flooded")], [no('outside Caf? Ros?"'), no("closed")]], cap: "accents lost" }, "The bytes were not UTF-8, so the accented letters turn into replacement marks."],
            [{ rows: [[no("status: road flooded")], [no("id: outside …")]], cap: "bad rows stored" }, "<b>Conclusion.</b> One record became two wrong rows, and nothing raised an error. Short code, silent damage."],
        ];
        const parse = [
            start,
            [{ cap: "strict UTF-8 fails: stop" }, "The job decodes strictly. The bytes are not UTF-8, so it stops and writes nothing."],
            [{ cap: "owner: Windows-1252" }, "The owner of the export confirms the encoding. The accents now read correctly."],
            [{ raw: 1, rows: [[ok("WO-…950"), ok("MAIN-N-0418"), now("Burst, road flooded …")]], cap: "inside quotes" }, "An opening quote: commas and line ends are now part of the note."],
            [{ raw: 2, rows: [[ok("WO-…950"), ok("MAIN-N-0418"), now("Burst, … Café Rosé")]], cap: "quote closes" }, "The closing quote ends the field, on the second line."],
            [{ raw: 2, rows: [[ok("WO-…950"), ok("MAIN-N-0418"), ok("Burst, … Café Rosé"), ok("closed")]], cap: "4 fields, as agreed" }, "The record has <code>4</code> fields, which matches the header."],
            [{ rows: [[ok("WO-…950"), ok("MAIN-N-0418"), ok("Burst, … Café Rosé"), ok("closed")]], cap: "1 record = 1 row" }, "<b>Conclusion.</b> One record, one row. The price: a wrong byte or field count now stops the load, and someone must look."],
        ];
        return playSteps(draw, opt === "parse" ? parse : split);
    },
};

VIZ["fd06-q2-import"] = {
    title: "The answer to the import call is lost",
    legend: [["lg-act", "running now"], ["lg-done", "correct"], ["lg-out", "wrong or lost"]],
    options: [
        { value: "retry", label: "1. Retry until it answers" },
        { value: "look", label: "2. Look in the replica" },
        { value: "ledger", label: "3. Keep a send record" },
    ],
    build(opt = "retry") {
        const N = {
            a: { x: 20, y: 90, w: 140, h: 48, label: "assistant" },
            w: { x: 300, y: 90, w: 150, h: 48, label: "WorkTrack" },
            r: { x: 530, y: 90, w: 140, h: 48, label: "replica" },
            l: { x: 20, y: 185, w: 140, h: 36, label: "send record" },
        };
        const E = [{ a: "a", b: "w" }, { a: "w", b: "r" }, { a: "a", b: "l" }];
        const draw = ([n, e = {}, sub = {}, head = ""]) => scene(690, 250, N, E, { n: { ...(opt === "ledger" ? {} : { l: "hide" }), ...(opt === "retry" ? { r: "hide" } : {}), ...n }, e: { ...(opt === "ledger" ? {} : { "a>l": "hide" }), ...(opt === "retry" ? { "w>r": "hide" } : {}), ...e }, sub, caps: [[345, 34, head]] });
        const retry = [
            [[{}, {}, { w: "0 orders" }, "Draft approved"], "Ines approves the P1 draft for <code>FR-48213</code>."],
            [[{ a: "n-act" }, { "a>w": "e-act" }, { w: "0 orders" }, "POST"], "The assistant sends the import."],
            [[{ w: "n-done" }, {}, { w: "1 order" }, "created"], "WorkTrack creates the order."],
            [[{ a: "n-out", w: "n-done" }, {}, { w: "1 order", a: "timeout" }, "answer lost"], "The answer never arrives. After 10 s the client gives up."],
            [[{ a: "n-act", w: "n-done" }, { "a>w": "e-act" }, { w: "1 order" }, "POST again"], "A retry loop sends the same body again."],
            [[{ w: "n-out" }, {}, { w: "2 orders" }, "two orders"], "<b>Conclusion.</b> Retrying a <code>POST</code> blindly can create a second P1 order, and perhaps send a second crew."],
        ];
        const look = [
            [[{}, {}, { w: "0 orders", r: "0 orders" }, "Draft approved"], "The same P1 draft, with the replica as a witness."],
            [[{ a: "n-act" }, { "a>w": "e-act" }, { w: "0 orders", r: "0 orders" }, "POST"], "The assistant sends the import."],
            [[{ w: "n-done", a: "n-out" }, {}, { w: "1 order", r: "0 orders", a: "timeout" }, "answer lost"], "The order is created, but the answer is lost."],
            [[{ a: "n-act", r: "n-cmp" }, {}, { w: "1 order", r: "0 orders (behind)" }, "search replica"], "The assistant searches the replica at once. The new order has not arrived there."],
            [[{ a: "n-act" }, { "a>w": "e-act" }, { w: "1 order", r: "0 orders (behind)" }, "POST again"], "\"Not found\" is read as \"not created\", so it sends again."],
            [[{ w: "n-out", r: "n-out" }, { "w>r": "e-act" }, { w: "2 orders", r: "2 orders" }, "two orders"], "<b>Conclusion.</b> The replica tells the truth, but late. A check is safe only after it has caught up past the time of the call."],
        ];
        const ledger = [
            [[{}, {}, { w: "0 orders", r: "0 orders", l: "" }, "Draft approved"], "Now the assistant keeps one record per fault report."],
            [[{ l: "n-act" }, { "a>l": "e-act" }, { w: "0 orders", r: "0 orders", l: "sending" }, "write first"], "Before the call it writes <code>FR-48213: sending</code>."],
            [[{ a: "n-act", l: "n-cmp" }, { "a>w": "e-act" }, { w: "0 orders", r: "0 orders", l: "sending" }, "POST"], "Then it sends the import."],
            [[{ w: "n-done", l: "n-out" }, {}, { w: "1 order", r: "0 orders", l: "unknown" }, "timeout"], "The answer is lost. The record becomes <code>unknown</code>, and the dispatcher is told."],
            [[{ r: "n-cmp", l: "n-out" }, {}, { w: "1 order", r: "0 orders (behind)", l: "unknown" }, "wait"], "No second <code>POST</code> while the replica is behind."],
            [[{ w: "n-done", r: "n-done", l: "n-act" }, { "w>r": "e-done" }, { w: "1 order", r: "1 order", l: "unknown" }, "replica caught up"], "The replica has passed the time of the call and shows the order."],
            [[{ w: "n-done", r: "n-done", l: "n-done", a: "n-done" }, { "a>l": "e-done" }, { w: "1 order", r: "1 order", l: "sent" }, "one order"], "<b>Conclusion.</b> Exactly one order. The price is a short wait in <code>unknown</code>, which a person must be able to see."],
        ];
        return playSteps(draw, opt === "ledger" ? ledger : opt === "look" ? look : retry);
    },
};

VIZ["fd06-q3-webhook"] = {
    title: "Three alarms in a storm",
    legend: [["lg-act", "running now"], ["lg-done", "safe"], ["lg-out", "lost"]],
    options: [
        { value: "inline", label: "1. All work in the request" },
        { value: "queue", label: "2. Store, answer, then work" },
    ],
    build(opt = "inline") {
        const draw = ({ sent = [], mid = [], out = [], cap }) => stackHTML(
            rowHTML("platform", sent.length ? sent : [{ t: "quiet", c: "is-ghost" }]),
            rowHTML(opt === "queue" ? "inbox" : "in request", mid.length ? mid : [{ t: "empty", c: "is-ghost" }]),
            rowHTML("proposals", out.length ? out : [{ t: "none", c: "is-ghost" }]),
            rowHTML("state", [{ t: cap, c: "is-cmp" }]));
        const a = (t, c = "") => ({ t, c });
        const inline = [
            [{ cap: "storm starts" }, "Three alarms will arrive. One proposal takes <code>25 s</code>; the platform waits <code>10 s</code>."],
            [{ sent: [a("d-1", "is-act")], mid: [a("d-1", "is-act")], cap: "0 s: working" }, "Alarm <code>d-1</code> arrives. The receiver starts reading history and calling the model."],
            [{ sent: [a("d-1", "is-out")], mid: [a("d-1", "is-act")], cap: "10 s: sender gives up" }, "The platform closes the call and counts a failure. It will not send again."],
            [{ sent: [a("d-1", "is-out"), a("d-2", "is-act")], mid: [a("d-1", "is-act"), a("d-2", "is-act")], cap: "more arrive" }, "More alarms come in while the first is still running."],
            [{ sent: [a("d-1", "is-out"), a("d-2", "is-out")], mid: [a("d-1", "is-out"), a("d-2", "is-out")], cap: "process restarts" }, "The process is restarted. The work held only in memory is gone."],
            [{ sent: [a("d-1", "is-out"), a("d-2", "is-out"), a("d-3", "is-out")], cap: "3 alarms lost" }, "<b>Conclusion.</b> The sender thinks it failed, you have no copy, and no proposal exists. Simple code lost the alarms."],
        ];
        const queue = [
            [{ cap: "storm starts" }, "The same three alarms. The receiver now only verifies and saves."],
            [{ sent: [a("d-1", "is-act")], cap: "signature ok" }, "Alarm <code>d-1</code> arrives and its signature matches."],
            [{ sent: [a("d-1", "is-done")], mid: [a("d-1", "is-act")], cap: "saved, 202" }, "It is saved under its ID and answered <code>202</code> at once."],
            [{ sent: [a("d-1", "is-done"), a("d-2", "is-done"), a("d-3", "is-done")], mid: [a("d-1", "is-act"), a("d-2", "is-cmp"), a("d-3", "is-cmp")], cap: "worker on d-1" }, "All three are safe. The worker takes one at a time and needs <code>25 s</code> each."],
            [{ sent: [a("d-1", "is-done"), a("d-2", "is-act"), a("d-3", "is-done")], mid: [a("d-1", "is-done"), a("d-2", "is-cmp"), a("d-3", "is-cmp")], out: [a("d-1", "is-done")], cap: "d-2 sent again" }, "<code>d-2</code> is delivered a second time. Its ID is already saved, so nothing is added."],
            [{ sent: [a("d-1", "is-done"), a("d-2", "is-done"), a("d-3", "is-done")], mid: [a("d-1", "is-done"), a("d-2", "is-done"), a("d-3", "is-act")], out: [a("d-1", "is-done"), a("d-2", "is-done")], cap: "worker on d-3" }, "The queue drains at the worker's speed."],
            [{ sent: [a("d-1", "is-done"), a("d-2", "is-done"), a("d-3", "is-done")], mid: [a("d-1", "is-done"), a("d-2", "is-done"), a("d-3", "is-done")], out: [a("d-1", "is-done"), a("d-2", "is-done"), a("d-3", "is-done")], cap: "3 of 3 handled" }, "<b>Conclusion.</b> No alarm lost and none handled twice. The price: <code>202</code> means only \"saved\", so you must watch how old the queue is."],
        ];
        return playSteps(draw, opt === "queue" ? queue : inline);
    },
};
    }

    /* ==== Topic 7 */
    {
VIZ["fd07-approve"] = {
    title: "approveDraft, from the click to WorkTrack",
    legend: [["lg-act", "running now"], ["lg-done", "passed or written"], ["lg-cmp", "waiting"]],
    build() {
        const N = {
            draft: { x: 20, y: 30, w: 150, h: 46, label: "Draft" }, act: { x: 275, y: 30, w: 150, h: 46, label: "approveDraft" }, wt: { x: 530, y: 30, w: 150, h: 46, label: "WorkTrack" },
            obj: { x: 160, y: 160, w: 160, h: 46, label: "WorkOrder" }, log: { x: 400, y: 160, w: 160, h: 46, label: "action log" },
        };
        const E = [{ a: "draft", b: "act" }, { a: "act", b: "wt" }, { a: "act", b: "obj" }, { a: "act", b: "log" }];
        const draw = ({ n = {}, e = {}, sub = {}, cap }) => scene(700, 240, N, E, {
            n: { obj: "n-ghost", log: "n-ghost", ...n }, e,
            sub: { draft: "waiting, P1", act: "not called", wt: "no order yet", obj: "none", log: "empty", ...sub },
            caps: [[350, 18, cap]],
        });
        const d = { draft: "n-done" }, c = { draft: "n-done", act: "n-act" };
        return playSteps(draw, [
            [{ n: { draft: "n-cmp" }, cap: "FR-48213, MAIN-N-0417" }, "The assistant has made <code>draft-FR-48213</code> with priority <code>P1</code>. Nothing is in WorkTrack."],
            [{ n: c, e: { "draft>act": "e-act" }, sub: { act: "called by Ines" }, cap: "parameters: draft, P1" }, "Ines Carvalho presses approve. The screen calls the action with the draft and the chosen priority."],
            [{ n: c, sub: { act: "rule 1: who" }, cap: "faultdesk-supervisors: allowed" }, "Rule 1: Ines is a supervisor, so she may approve a North report."],
            [{ n: c, sub: { act: "rules 2 to 4" }, cap: "waiting, P1 valid, asset exists" }, "The other rules pass: the draft is waiting, <code>P1</code> is valid and <code>MAIN-N-0417</code> exists. The priority is unchanged, so no reason is needed."],
            [{ n: { draft: "n-act", act: "n-act" }, sub: { draft: "sending, P1", act: "claims draft" }, cap: "a second click is refused" }, "The draft is marked <code>sending</code> before any slow call."],
            [{ n: { ...d, act: "n-cmp", wt: "n-act" }, e: { "act>wt": "e-act" }, sub: { draft: "sending, P1", act: "waits", wt: "creating" }, cap: "POST /api/v1/work-orders" }, "The action sends the order, with <code>external_ref</code> = <code>FR-48213</code>, and waits for the answer."],
            [{ n: { ...d, act: "n-act", wt: "n-done" }, e: { "act>wt": "e-done" }, sub: { draft: "sending, P1", act: "got number", wt: "WO-2026-118204" }, cap: "WorkTrack answers" }, "WorkTrack creates the order and returns <code>WO-2026-118204</code>."],
            [{ n: { ...d, act: "n-act", wt: "n-done", obj: "n-done" }, e: { "act>wt": "e-done", "act>obj": "e-act" }, sub: { draft: "approved, P1", act: "updates", wt: "WO-2026-118204", obj: "P1, MAIN-N-0417" }, cap: "objects and links updated" }, "The draft becomes <code>approved</code>, and a <code>WorkOrder</code> object is linked to the asset."],
            [{ n: { ...d, act: "n-done", wt: "n-done", obj: "n-done", log: "n-done" }, e: { "act>wt": "e-done", "act>obj": "e-done", "act>log": "e-done" }, sub: { draft: "approved, P1", act: "done", wt: "WO-2026-118204", obj: "P1, MAIN-N-0417", log: "Ines, approve, P1" }, cap: "one click, one order" }, "<b>Conclusion.</b> One action checked, wrote and recorded. The price: the WorkTrack call and your own update are not atomic, so a draft stuck in <code>sending</code> must be looked up in WorkTrack by <code>external_ref</code>."],
        ]);
    },
};

VIZ["fd07-q2-rules"] = {
    title: "Where the priority rule lives",
    legend: [["lg-act", "request"], ["lg-done", "written correctly"], ["lg-out", "refused or wrong"]],
    options: [
        { value: "screen", label: "1. Check in the screen" },
        { value: "action", label: "2. Check in the action" },
    ],
    build(opt = "screen") {
        const N = {
            ui: { x: 20, y: 30, w: 150, h: 46, label: "screen" }, sc: { x: 20, y: 150, w: 150, h: 46, label: "bulk script" },
            mid: { x: 270, y: 90, w: 160, h: 46, label: "action" }, db: { x: 530, y: 90, w: 150, h: 46, label: "WorkTrack" },
        };
        const E = [{ a: "ui", b: "mid" }, { a: "sc", b: "mid" }, { a: "mid", b: "db" }];
        const screen = opt !== "action";
        const draw = ({ n = {}, e = {}, sub = {} }) => scene(700, 230, N, E, {
            n, e, label: { mid: screen ? "storage code" : "approve action" },
            sub: { ui: screen ? "has the rule" : "warns only", sc: "no rule", mid: screen ? "writes anything" : "has the rule", db: "empty", ...sub },
        });
        const start = [
            [{}, "A storm night. Two clients can approve drafts: the screen and a bulk script."],
            [{ n: { ui: "n-act", mid: "n-act" }, e: { "ui>mid": "e-act" } }, "A dispatcher approves <code>FR-48219</code> on the screen at <code>P3</code>, as proposed."],
            [{ n: { mid: "n-done", db: "n-done" }, e: { "mid>db": "e-done" }, sub: { db: "FR-48219 P3" } }, "The request is valid and is written."],
            [{ n: { sc: "n-act", db: "n-done" }, sub: { sc: "FR-48213 as P4", db: "FR-48219 P3" } }, "The script now sends <code>FR-48213</code>, proposed <code>P1</code>, as <code>P4</code> with no reason."],
            [{ n: { sc: "n-act", mid: "n-act", db: "n-done" }, e: { "sc>mid": "e-act" }, sub: { sc: "FR-48213 as P4", db: "FR-48219 P3" } }, screen ? "The script goes straight to the storage code. It never passes the screen, where the rule is." : "The script has to call the same action as the screen."],
        ];
        return playSteps(draw, [...start, ...(screen ? [
            [{ n: { mid: "n-act", db: "n-out" }, e: { "mid>db": "e-act" }, sub: { db: "FR-48213 P4" } }, "The storage code accepts any value. <code>P4</code> is written."],
            [{ n: { sc: "n-out", ui: "n-ghost", db: "n-out" }, sub: { db: "planned work" } }, "<b>Conclusion.</b> A burst main is now planned work. The rule guarded one door and the script used another."],
        ] : [
            [{ n: { mid: "n-out", db: "n-done", sc: "n-out" }, sub: { mid: "P1 to P4: refused", db: "FR-48219 P3" } }, "The action sees a changed priority with no reason and refuses it."],
            [{ n: { ui: "n-done", sc: "n-cmp", mid: "n-done", db: "n-done" }, sub: { sc: "show to a person", mid: "has the rule", db: "FR-48219 P3" } }, "<b>Conclusion.</b> Both clients meet the same rule and nothing wrong is written. The price: the script must hand refused reports to a person."],
        ])]);
    },
};

VIZ["fd07-q3-keys"] = {
    title: "A stored link across two nightly loads",
    legend: [["lg-act", "being read"], ["lg-done", "right asset"], ["lg-out", "wrong or removed"]],
    options: [
        { value: "row", label: "1. Key = row number" },
        { value: "num", label: "2. Key = asset number" },
    ],
    build(opt = "row") {
        const row = opt !== "num";
        const draw = ({ day, list, s = {}, link, ls = "" }) => stackHTML(
            rowHTML("export", [{ t: day, c: "is-cmp" }]),
            ...list.map((a, i) => rowHTML(`row ${i + 1}`, [{ t: a, c: s[a] || "" }])),
            rowHTML("order's link", [{ t: link, c: ls }]));
        const mon = ["VALVE-N-0001", "MAIN-N-0417", "MAIN-N-0418"], tue = ["MAIN-N-0417", "MAIN-N-0418"];
        const key = row ? "asset = row 2" : "asset = MAIN-N-0417";
        const M = "MAIN-N-0417", W = "MAIN-N-0418", V = "VALVE-N-0001";
        return playSteps(draw, [
            [{ day: "Monday", list: mon, link: "no link yet" }, "Monday's export has three assets."],
            [{ day: "Monday", list: mon, s: { [M]: "is-act" }, link: key, ls: "is-act" }, `A work order for <code>MAIN-N-0417</code> is stored. Its link says <code>${key}</code>.`],
            [{ day: "Monday", list: mon, s: { [M]: "is-done" }, link: key, ls: "is-done" }, "Following the link on Monday gives the right main."],
            [{ day: "Monday", list: mon, s: { [V]: "is-out", [M]: "is-done" }, link: key }, "The valve is scrapped. It will not be in tonight's export."],
            [{ day: "Tuesday", list: tue, link: key }, "The 02:00 load runs. <code>MAIN-N-0417</code> now stands on row 1."],
            [{ day: "Tuesday", list: tue, s: row ? { [W]: "is-act" } : { [M]: "is-act" }, link: key, ls: "is-act" }, row ? "The link still says row 2. It is followed again." : "The link holds the asset number. The row does not matter."],
            row
                ? [{ day: "Tuesday", list: tue, s: { [W]: "is-out" }, link: "row 2 = MAIN-N-0418", ls: "is-out" }, "<b>Conclusion.</b> The order now belongs to another main and no error was raised. Every stored link below the removed row is wrong."]
                : [{ day: "Tuesday", list: tue, s: { [M]: "is-done" }, link: "still MAIN-N-0417", ls: "is-done" }, "<b>Conclusion.</b> The link still finds the same main. The price: you rely on the source never reusing or renaming an asset number."],
        ]);
    },
};
    }

    /* ==== Topic 8 */
    {
VIZ["fd08-call"] = {
    title: "One triage call for FR-48213",
    legend: [["lg-act", "active now"], ["lg-done", "done"], ["lg-cmp", "being checked"]],
    build() {
        const N = {
            r: { x: 20, y: 40, w: 170, h: 46, label: "report FR-48213" },
            c: { x: 265, y: 40, w: 170, h: 46, label: "your code" },
            m: { x: 510, y: 40, w: 170, h: 46, label: "model" },
            d: { x: 265, y: 170, w: 170, h: 46, label: "dispatcher" },
        };
        const E = [{ a: "r", b: "c" }, { a: "c", b: "m", off: 9 }, { a: "m", b: "c", off: 9 }, { a: "c", b: "d" }];
        const draw = ([n, e = {}, sub = {}, cap = ""]) => scene(700, 250, N, E, { n, e, sub, caps: cap ? [[350, 22, cap]] : [] });
        return playSteps(draw, [
            [[{ r: "n-act", d: "n-ghost" }], "A report arrives: water through the road outside 14 Mill Lane."],
            [[{ r: "n-done", c: "n-act", d: "n-ghost" }, { "r>c": "e-act" }, {}, "rules + facts"], "Your code builds the request: system rules, the report and the history of <code>MAIN-N-0417</code>."],
            [[{ c: "n-done", m: "n-idle", d: "n-ghost" }, {}, { m: "nothing kept" }, "6,000 input tokens"], "About <code>6,000</code> input tokens. The model knows nothing about earlier calls."],
            [[{ c: "n-done", m: "n-act", d: "n-ghost" }, { "c>m": "e-act" }, {}, "max_tokens 2000"], "The request is sent with <code>max_tokens: 2000</code>."],
            [[{ m: "n-act", d: "n-ghost" }, {}, { m: "thinking, then text" }], "The model thinks, then writes. Both count as output."],
            [[{ c: "n-cmp", m: "n-done", d: "n-ghost" }, { "m>c": "e-act" }, { m: "400 output tokens" }, "end_turn?"], "The reply arrives. Your code reads <code>stop_reason</code> before the text."],
            [[{ c: "n-done", m: "n-done", d: "n-act" }, { "c>d": "e-act" }, { d: "proposes P1" }, "cost $0.016"], "It is <code>end_turn</code>, so the text blocks are shown as a proposal: <code>P1</code>. The token counts are logged."],
            [[{ r: "n-done", c: "n-done", m: "n-done", d: "n-done" }, { "r>c": "e-done", "c>d": "e-done" }, { d: "approves or edits" }, "logged"], "<b>Conclusion.</b> One call is: build, send, check the ending, read the usage. The price is that every fact must be sent again each time."],
        ]);
    },
};

VIZ["fd08-q1-cut"] = {
    title: "The answer that stopped at OP-1",
    legend: [["lg-act", "current step"], ["lg-done", "complete"], ["lg-out", "cut off or unsafe"]],
    options: [
        { value: "use", label: "1. Use whatever text came back" },
        { value: "gate", label: "2. Gate on the stop reason" },
    ],
    build(opt = "use") {
        const draw = ({ max, text, reason, screen, t = "", r = "", sc = "" }) => stackHTML(
            rowHTML("max_tokens", [{ t: max, c: "is-cmp" }]),
            rowHTML("output", text.map((w) => ({ t: w, c: t }))),
            rowHTML("stop_reason", [{ t: reason, c: r }]),
            rowHTML("screen", [{ t: screen, c: sc }]),
        );
        const cut = ["Priority P1.", "Isolate", "MAIN-N-0417", "per OP-1"];
        const full = ["Priority P1.", "Isolate", "MAIN-N-0417", "per OP-112"];
        const start = [
            [{ max: "400", text: ["(none yet)"], reason: "(none yet)", screen: "waiting", t: "is-ghost", r: "is-ghost", sc: "is-ghost" }, "The call allows <code>400</code> output tokens, thinking included."],
            [{ max: "400", text: ["thinking..."], reason: "(none yet)", screen: "waiting", t: "is-act", r: "is-ghost", sc: "is-ghost" }, "The model thinks first. Those tokens use part of the <code>400</code>."],
            [{ max: "400", text: cut.slice(0, 2), reason: "(none yet)", screen: "waiting", t: "is-act", r: "is-ghost", sc: "is-ghost" }, "Then it writes the visible answer."],
            [{ max: "400", text: cut, reason: "max_tokens", screen: "waiting", t: "is-out", r: "is-out", sc: "is-ghost" }, "The limit is reached in the middle of <code>OP-112</code>. The reply is still HTTP 200."],
        ];
        const use = [
            [{ max: "400", text: cut, reason: "max_tokens", screen: "waiting", t: "is-act", r: "is-ghost", sc: "is-ghost" }, "The code checks only that some text exists. It never reads <code>stop_reason</code>."],
            [{ max: "400", text: cut, reason: "max_tokens", screen: "shows OP-1", t: "is-out", r: "is-ghost", sc: "is-out" }, "<b>Conclusion.</b> A half answer looks like advice. The dispatcher is given a procedure number that is wrong."],
        ];
        const gate = [
            [{ max: "400", text: cut, reason: "max_tokens", screen: "nothing yet", t: "is-out", r: "is-act", sc: "is-cmp" }, "The reason is not <code>end_turn</code>, so nothing is shown. The call is still billed."],
            [{ max: "2000", text: ["thinking..."], reason: "(none yet)", screen: "nothing yet", t: "is-act", r: "is-ghost", sc: "is-cmp" }, "Retry once with <code>max_tokens: 2000</code>. A higher limit costs nothing by itself."],
            [{ max: "2000", text: full, reason: "end_turn", screen: "nothing yet", t: "is-done", r: "is-done", sc: "is-cmp" }, "This time the answer finishes by itself: <code>end_turn</code>."],
            [{ max: "2000", text: full, reason: "end_turn", screen: "proposal shown", t: "is-done", r: "is-done", sc: "is-done" }, "<b>Conclusion.</b> Only a finished answer reaches the desk. The price here is one wasted call, so start with the larger limit."],
        ];
        return playSteps(draw, [...start, ...(opt === "gate" ? gate : use)]);
    },
};

VIZ["fd08-q3-429"] = {
    title: "One status, three causes",
    legend: [["lg-act", "current step"], ["lg-done", "handled well"], ["lg-out", "refused"]],
    options: [
        { value: "blind", label: "1. Retry every 429 at once" },
        { value: "read", label: "2. Read the code and the header" },
    ],
    build(opt = "blind") {
        const draw = ({ a = ["429, wait 12s", ""], b = ["429 ramp, 30s", ""], c = ["429 spend cap", ""], note }) => stackHTML(
            rowHTML("case A", [{ t: a[0], c: a[1] }]),
            rowHTML("case B", [{ t: b[0], c: b[1] }]),
            rowHTML("case C", [{ t: c[0], c: c[1] }]),
            rowHTML("script", [{ t: note, c: "is-cmp" }]),
        );
        const blind = [
            [{ note: "three kinds of 429" }, "Three failures share one status and one error type."],
            [{ a: ["429, wait 12s", "is-act"], note: "send again now" }, "Case A: the server asked for 12 seconds. The script sends again at once."],
            [{ a: ["429 again", "is-out"], note: "send again now" }, "It is refused again. The bucket has not refilled enough."],
            [{ a: ["429 again", "is-out"], b: ["429 again", "is-out"], note: "send again now" }, "Case B: a sharp rise caused it. Sending faster keeps the rise sharp."],
            [{ a: ["429 again", "is-out"], b: ["429 again", "is-out"], c: ["429 spend cap", "is-act"], note: "send again now" }, "Case C has no <code>retry-after</code>: waiting a few seconds cannot help."],
            [{ a: ["429 again", "is-out"], b: ["429 again", "is-out"], c: ["429 forever", "is-out"], note: "log is full" }, "<b>Conclusion.</b> A blind loop wastes calls and hides the cause. Nobody is told that the spend cap was reached."],
        ];
        const read = [
            [{ note: "three kinds of 429" }, "Three failures share one status and one error type."],
            [{ a: ["429, wait 12s", "is-act"], note: "no code: rate limit" }, "Case A has a <code>retry-after</code> and no special code: an ordinary rate limit."],
            [{ a: ["waited 12s: 200", "is-done"], note: "carry on" }, "The script waits 12 seconds and continues."],
            [{ a: ["waited 12s: 200", "is-done"], b: ["429 ramp, 30s", "is-act"], note: "code: ramp limit" }, "Case B says <code>ramp_limit_exceeded</code>."],
            [{ a: ["waited 12s: 200", "is-done"], b: ["slower: 200", "is-done"], note: "lower, even rate" }, "It waits 30 seconds, then sends fewer a minute and rises step by step."],
            [{ a: ["waited 12s: 200", "is-done"], b: ["slower: 200", "is-done"], c: ["429 spend cap", "is-act"], note: "code: spend cap" }, "Case C says <code>enforced_spend_limit_reached</code>."],
            [{ a: ["waited 12s: 200", "is-done"], b: ["slower: 200", "is-done"], c: ["stopped, alerted", "is-done"], note: "a person decides" }, "<b>Conclusion.</b> Read the code, then the header. The price is a few more lines, and dispatchers triage by hand until the cap is raised."],
        ];
        return playSteps(draw, opt === "read" ? read : blind);
    },
};
    }

    /* ==== Topic 9 */
    {
VIZ["fd09-rag"] = {
    title: "From 640 procedures to one sourced proposal for FR-48213",
    legend: [["lg-act", "working now"], ["lg-done", "ready or chosen"], ["lg-idle", "not used yet"]],
    build() {
        const N = {
            docs: { x: 20, y: 40, w: 140, h: 46, label: "640 procedures" }, ch: { x: 200, y: 40, w: 140, h: 46, label: "chunks" }, idx: { x: 450, y: 40, w: 140, h: 46, label: "index" },
            rep: { x: 20, y: 180, w: 140, h: 46, label: "FR-48213" }, pr: { x: 280, y: 180, w: 140, h: 46, label: "prompt" }, out: { x: 520, y: 180, w: 140, h: 46, label: "proposal" },
        };
        const E = [{ a: "docs", b: "ch" }, { a: "ch", b: "idx" }, { a: "rep", b: "idx" }, { a: "idx", b: "pr" }, { a: "rep", b: "pr" }, { a: "pr", b: "out" }];
        const idle = { docs: "n-idle", ch: "n-ghost", idx: "n-ghost", rep: "n-ghost", pr: "n-ghost", out: "n-ghost" };
        const draw = ({ n = {}, e = {}, sub = {} }) => scene(690, 270, N, E, { n: { ...idle, ...n }, e, sub, caps: [[90, 22, "ahead of time"], [90, 162, "for each report"]] });
        const built = { docs: "n-done", ch: "n-done", idx: "n-done" };
        return playSteps(draw, [
            [{}, "Tarn Valley Water keeps <code>640</code> procedures. The model has seen none of them."],
            [{ n: { docs: "n-done", ch: "n-act" }, e: { "docs>ch": "e-act" }, sub: { ch: "about 9,000" } }, "Each procedure is cut at its sections. Every chunk keeps its procedure ID, section and revision."],
            [{ n: { docs: "n-done", ch: "n-done", idx: "n-act" }, e: { "ch>idx": "e-act" }, sub: { ch: "about 9,000", idx: "vector + text" } }, "An embedding model turns each chunk into a vector. Vector, text and labels go into the index."],
            [{ n: { ...built, rep: "n-act" }, sub: { ch: "about 9,000", rep: "road, water" } }, "A report arrives: water coming up through the road. It is turned into a vector by the same embedding model."],
            [{ n: { ...built, rep: "n-done", idx: "n-act" }, e: { "rep>idx": "e-act" }, sub: { ch: "about 9,000", idx: "closest: OP-112" } }, "The index returns the closest chunks. Sections of <code>OP-112</code> come first."],
            [{ n: { ...built, rep: "n-done", pr: "n-act" }, e: { "idx>pr": "e-act", "rep>pr": "e-act" }, sub: { ch: "about 9,000", pr: "report + OP-112" } }, "The prompt gets the report, the asset facts looked up by key, and about <code>700</code> tokens of procedure text."],
            [{ n: { ...built, rep: "n-done", pr: "n-done", out: "n-act" }, e: { "pr>out": "e-act" }, sub: { ch: "about 9,000", out: "P1, OP-112#2" } }, "The model proposes <code>P1</code> and names <code>OP-112#2</code> with the words it relied on."],
            [{ n: { ...built, rep: "n-done", pr: "n-done", out: "n-done" }, e: { "pr>out": "e-done", "idx>pr": "e-done" }, sub: { ch: "about 9,000", out: "quote checked" } }, "<b>Conclusion.</b> Index once, search per report, send little, check the source. The price is a second system that must be refreshed when a procedure changes."],
        ]);
    },
};

VIZ["fd09-q1-history"] = {
    title: "How often has MAIN-N-0417 burst?",
    legend: [["lg-act", "current step"], ["lg-done", "right order"], ["lg-out", "wrong or missed"]],
    options: [{ value: "search", label: "1. Search by similarity" }, { value: "key", label: "2. Query by key" }],
    build(opt = "search") {
        const rows = [["2025-099035", "0417", "burst main Mill Lane"], ["2024-051306", "0418", "burst main Mill Lane junction"], ["2023-067210", "0417", "burst main Mill Lane"], ["2022-041877", "0417", "road collapse, pipe split"]];
        const draw = ({ st = {}, cap }) => stackHTML(
            dataGridHTML([["work order", "main", "note"], ...rows], Object.fromEntries([["0,0", "is-head"], ["0,1", "is-head"], ["0,2", "is-head"], ...Object.entries(st).flatMap(([r, c]) => [0, 1, 2].map((i) => [`${r},${i}`, c]))])),
            rowHTML("to model", [{ t: cap, c: "is-cmp" }]));
        const search = [
            [{ cap: "nothing yet" }, "Four past orders in the same street. The question is about the main <code>0417</code> only."],
            [{ st: { 1: "is-act" }, cap: "1 order" }, "Search for the words <code>burst main Mill Lane</code>. The 2025 order matches all four."],
            [{ st: { 1: "is-done", 2: "is-act" }, cap: "2 orders" }, "The 2024 order matches all four as well. It belongs to the neighbouring main <code>0418</code>."],
            [{ st: { 1: "is-done", 2: "is-out", 3: "is-act" }, cap: "3 orders" }, "The 2023 order is third. The top 3 are full."],
            [{ st: { 1: "is-done", 2: "is-out", 3: "is-done", 4: "is-out" }, cap: "3 orders, one from 0418" }, "The 2022 burst of <code>0417</code> was written up in other words and is left out."],
            [{ st: { 2: "is-out", 4: "is-out" }, cap: "answer: 3, by luck" }, "<b>Conclusion.</b> The count of 3 looks right and rests on a wrong order and a missing one. Similar text is not the same asset."],
        ];
        const key = [
            [{ cap: "nothing yet" }, "The same four orders. This time the code holds the key <code>MAIN-N-0417</code>."],
            [{ st: { 1: "is-act" }, cap: "1 order" }, "Filter on the main: the 2025 order is <code>0417</code> and stays."],
            [{ st: { 1: "is-done", 2: "is-out" }, cap: "1 order" }, "The 2024 order is <code>0418</code>. Its wording does not matter: it is out."],
            [{ st: { 1: "is-done", 2: "is-out", 3: "is-done" }, cap: "2 orders" }, "The 2023 order is <code>0417</code> and stays."],
            [{ st: { 1: "is-done", 2: "is-out", 3: "is-done", 4: "is-done" }, cap: "3 orders" }, "The 2022 order stays too, although its note never says burst. Its type field does."],
            [{ st: { 1: "is-done", 3: "is-done", 4: "is-done" }, cap: "3 bursts: 2022, 2023, 2025" }, "<b>Conclusion.</b> A key returns exactly the right rows. The price: you must first find the right asset."],
        ];
        return playSteps(draw, opt === "key" ? key : search);
    },
};

VIZ["fd09-q2-brown"] = {
    title: "Which procedure for brown tap water?",
    legend: [["lg-act", "current step"], ["lg-done", "right procedure"], ["lg-out", "wrong or dropped"]],
    options: [{ value: "words", label: "1. Count words, then insist" }, { value: "min", label: "2. Minimum score" }, { value: "mean", label: "3. Search by meaning" }],
    build(opt = "words") {
        const draw = ({ a, b, sa = "", sb = "", send }) => stackHTML(
            rowHTML("report", ["tap", "water", "brown", "Quarry", "Road"]),
            rowHTML("OP-112", [{ t: "burst main", c: sa }, { t: a, c: sa }]),
            rowHTML("OP-207", [{ t: "discoloured", c: sb }, { t: b, c: sb }]),
            rowHTML("to model", [{ t: send, c: "is-cmp" }]));
        const head = [
            [{ a: "not scored", b: "not scored", send: "nothing yet" }, "Report <code>FR-48219</code> and the two candidate procedures."],
            [{ a: "water, road = 2", b: "not scored", sa: "is-act", send: "nothing yet" }, "OP-112 shares <code>water</code> and <code>road</code>. The road is only part of the address."],
            [{ a: "water, road = 2", b: "water = 1", sb: "is-act", send: "nothing yet" }, "OP-207 shares only <code>water</code>: it says discoloured, never brown."],
        ];
        const tails = {
            words: [
                [{ a: "rank 1", b: "rank 2", sa: "is-out", send: "OP-112" }, "The burst procedure ranks first and goes into the prompt."],
                [{ a: "rank 1", b: "rank 2", sa: "is-out", send: "OP-112 + stricter words" }, "A stricter instruction changes nothing that was retrieved."],
                [{ a: "cited", b: "never seen", sa: "is-out", sb: "is-out", send: "proposal cites OP-112" }, "<b>Conclusion.</b> The fault is in retrieval. Rewriting the prompt repairs the wrong half."],
            ],
            min: [
                [{ a: "2 < 3", b: "water = 1", sa: "is-out", send: "nothing yet" }, "Ask for at least 3 shared words. OP-112 falls below it."],
                [{ a: "2 < 3", b: "1 < 3", sa: "is-out", sb: "is-out", send: "no procedure" }, "OP-207 falls below it too."],
                [{ a: "dropped", b: "dropped", send: "say: no procedure found" }, "<b>Conclusion.</b> No wrong citation any more, and no help either. An honest empty result is the floor, not the fix."],
            ],
            mean: [
                [{ a: "0.22", b: "water = 1", sa: "is-act", send: "nothing yet" }, "Compare vector directions instead. OP-112 is about a broken pipe: <code>0.22</code>."],
                [{ a: "0.22", b: "0.99", sb: "is-act", send: "nothing yet" }, "OP-207 is about water quality, like the report: <code>0.99</code>."],
                [{ a: "rank 2", b: "rank 1", sb: "is-done", send: "OP-207" }, "<b>Conclusion.</b> Brown meets discoloured through meaning. The price is an embedding model to run, and exact codes can be missed."],
            ],
        };
        return playSteps(draw, [...head, ...tails[opt]]);
    },
};

VIZ["fd09-q3-support"] = {
    title: "Three checks on one claim",
    legend: [["lg-act", "checking"], ["lg-done", "passed"], ["lg-out", "failed"]],
    options: [{ value: "none", label: "1. A source is enough" }, { value: "code", label: "2. Check ID and quote" }, { value: "mean", label: "3. Also check meaning" }],
    build(opt = "none") {
        const draw = ({ claim = "", src = "", quote = "", verdict }) => stackHTML(
            rowHTML("claim", [{ t: "close valves within 15 minutes", c: claim }]),
            rowHTML("source", [{ t: "OP-112#2", c: src }]),
            rowHTML("quote", [{ t: "valves on both sides", c: quote }]),
            rowHTML("screen", [{ t: verdict, c: "is-cmp" }]));
        const head = [
            [{ verdict: "not shown yet" }, "The draft reason for <code>FR-48213</code> carries a source and a quote."],
            [{ claim: "is-act", verdict: "not shown yet" }, "The claim adds <code>15 minutes</code>. The chunk states no time."],
        ];
        const tails = {
            none: [
                [{ src: "is-act", verdict: "not shown yet" }, "Is there a source? Yes."],
                [{ src: "is-done", verdict: "source present" }, "Nothing else is asked, so the reason counts as sourced."],
                [{ claim: "is-cmp", src: "is-done", verdict: "dispatcher reads the claim" }, "The dispatcher sees an ID and is inclined to trust it."],
                [{ claim: "is-out", src: "is-done", verdict: "invented limit shown" }, "<b>Conclusion.</b> The invented time limit reaches the screen with a real source beside it."],
            ],
            code: [
                [{ src: "is-act", verdict: "not shown yet" }, "Was <code>OP-112#2</code> retrieved for this report? Yes."],
                [{ src: "is-done", quote: "is-act", verdict: "not shown yet" }, "Are the quoted words in that chunk? The code searches for them."],
                [{ src: "is-done", quote: "is-done", verdict: "checks passed" }, "They are. Both code checks pass."],
                [{ claim: "is-out", src: "is-done", quote: "is-done", verdict: "invented limit still shown" }, "<b>Conclusion.</b> Code stops invented sources and quotes, but not a claim that says more than its quote."],
            ],
            mean: [
                [{ src: "is-done", quote: "is-done", verdict: "code checks passed" }, "The code checks run first and pass."],
                [{ claim: "is-cmp", quote: "is-cmp", src: "is-done", verdict: "compare claim and quote" }, "A grader or a person reads claim and quote side by side."],
                [{ claim: "is-out", quote: "is-done", src: "is-done", verdict: "claim not supported" }, "The quote says nothing about time."],
                [{ claim: "is-ghost", quote: "is-done", src: "is-done", verdict: "claim removed, marked" }, "<b>Conclusion.</b> The unsupported claim is removed and the removal is shown. The price is a second reading of every claim."],
            ],
        };
        return playSteps(draw, [...head, ...tails[opt]]);
    },
};
    }

    /* ==== Topic 10 */
    {
VIZ["fd10-loop"] = {
    title: "One fault report through the tool loop",
    legend: [["lg-act", "working now"], ["lg-done", "finished"], ["lg-cmp", "waiting for a person"]],
    build() {
        const N = {
            m: { x: 20, y: 110, w: 130, h: 46, label: "model" }, c: { x: 260, y: 110, w: 140, h: 46, label: "your code" },
            r: { x: 510, y: 20, w: 170, h: 46, label: "read replica" }, p: { x: 510, y: 110, w: 170, h: 46, label: "procedures" },
            d: { x: 510, y: 200, w: 170, h: 46, label: "draft store" },
        };
        const E = [{ a: "m", b: "c", off: 10 }, { a: "c", b: "m", off: 10 }, { a: "c", b: "r" }, { a: "c", b: "p" }, { a: "c", b: "d" }];
        const draw = ([n, e = {}, sub = {}]) => scene(700, 270, N, E, { n, e, sub });
        return playSteps(draw, [
            [[{}], "Report <code>FR-48213</code> arrives: water coming up through the road outside 14 Mill Lane."],
            [[{ c: "n-act" }, { "c>m": "e-act" }, { c: "report + tools" }], "Your code sends the report and four tool definitions."],
            [[{ m: "n-act" }, { "m>c": "e-act" }, { m: "tool_use: find_asset" }], "The model asks for <code>find_asset</code>. The response stops with <code>tool_use</code>."],
            [[{ c: "n-act", r: "n-act" }, { "c>r": "e-act" }, { r: "MAIN-N-0417" }], "Your code runs the lookup and sends <code>MAIN-N-0417</code> back as a <code>tool_result</code>."],
            [[{ m: "n-act" }, { "m>c": "e-act" }, { m: "2 tool_use blocks" }], "Now the model asks for two things at once: the history and the procedure."],
            [[{ c: "n-act", r: "n-act", p: "n-act" }, { "c>r": "e-act", "c>p": "e-act" }, { r: "3 bursts in 5 years", p: "OP-112" }], "Both are reads, so they can run together. Both results go back in <b>one</b> message."],
            [[{ m: "n-act", r: "n-done", p: "n-done" }, { "m>c": "e-act" }, { m: "propose: P1" }], "The model calls <code>propose_work_order</code> with priority <code>P1</code>."],
            [[{ c: "n-act", d: "n-act" }, { "c>d": "e-act" }, { d: "draft, P1" }], "This tool only saves a draft. WorkTrack is not touched."],
            [[{ m: "n-done", c: "n-done", r: "n-done", p: "n-done", d: "n-cmp" }, {}, { d: "waits for a dispatcher" }], "<b>Conclusion.</b> The model chose what to ask, your code did every action, and the draft waits for a person. The price: several model calls that each resend the history."],
        ]);
    },
};

VIZ["fd10-q1-shapes"] = {
    title: "The same report, two shapes",
    legend: [["lg-act", "running now"], ["lg-done", "done"]],
    options: [
        { value: "loop", label: "1. Model chooses the steps" },
        { value: "fixed", label: "2. Code fixes the path" },
    ],
    build(opt = "loop") {
        const draw = ({ steps, calls, tok }) => stackHTML(
            rowHTML("steps", steps.length ? steps.map(([t, c = "is-done"]) => ({ t, c })) : [{ t: "none yet", c: "is-ghost" }]),
            rowHTML("model calls", [{ t: String(calls), c: "is-cmp" }]),
            rowHTML("input", [{ t: `${tok} tokens`, c: "is-cmp" }]));
        const A = "is-act";
        return playSteps(draw, opt === "loop" ? [
            [{ steps: [], calls: 0, tok: "0" }, "The model has four tools and the report."],
            [{ steps: [["model", A]], calls: 1, tok: "4,700" }, "Call 1: the model reads the report and asks for the asset."],
            [{ steps: [["model"], ["find asset", A]], calls: 1, tok: "4,700" }, "Code finds <code>MAIN-N-0417</code>."],
            [{ steps: [["model"], ["find asset"], ["model", A]], calls: 2, tok: "9,600" }, "Call 2 resends everything and asks for history and procedure."],
            [{ steps: [["model"], ["find asset"], ["model"], ["2 lookups", A]], calls: 2, tok: "9,600" }, "Code runs both lookups."],
            [{ steps: [["model"], ["find asset"], ["model"], ["2 lookups"], ["model", A]], calls: 3, tok: "15,800" }, "Call 3 reads it all and proposes <code>P1</code>."],
            [{ steps: [["model"], ["find asset"], ["model"], ["2 lookups"], ["model"], ["draft P1"]], calls: 3, tok: "15,800" }, "<b>Conclusion.</b> The draft is right, but the model was paid to choose a path that never changes: about $0.0376 a report."],
        ] : [
            [{ steps: [], calls: 0, tok: "0" }, "The path is written in code. The model is not asked what to do next."],
            [{ steps: [["find asset", A]], calls: 0, tok: "0" }, "Code finds <code>MAIN-N-0417</code> from the address."],
            [{ steps: [["find asset"], ["history", A]], calls: 0, tok: "0" }, "Code reads the history: 3 bursts in 5 years."],
            [{ steps: [["find asset"], ["history"], ["procedure", A]], calls: 0, tok: "0" }, "Code picks <code>OP-112</code>."],
            [{ steps: [["find asset"], ["history"], ["procedure"], ["model", A]], calls: 1, tok: "6,000" }, "One call gets all the facts at once and proposes <code>P1</code>."],
            [{ steps: [["find asset"], ["history"], ["procedure"], ["model"], ["draft P1"]], calls: 1, tok: "6,000" }, "<b>Conclusion.</b> Same draft for $0.016 a report, and every step can be tested alone. A new kind of step means new code."],
        ]);
    },
};

VIZ["fd10-q2-errors"] = {
    title: "What the model reads after a failed call",
    legend: [["lg-act", "current call"], ["lg-out", "failed"], ["lg-done", "succeeded"]],
    options: [
        { value: "bare", label: "1. Bare error, higher cap" },
        { value: "teach", label: "2. Error that teaches" },
    ],
    build(opt = "bare") {
        const draw = (rows) => stackHTML(...rows.map(([who, t, c = ""], i) => rowHTML(who, [{ t, c }])));
        const first = ["call", "history(\"Mill Lane main\")", "is-act"];
        const sent = ["call", "history(\"Mill Lane main\")", "is-out"];
        const bare = ["result", "Error", "is-out"];
        const teach = ["result", "No such ID. Call find_asset first.", "is-cmp"];
        return playSteps(draw, opt === "bare" ? [
            [[first], "The model passes a street name where an ID is wanted."],
            [[sent, bare], "The result says only <code>Error</code>."],
            [[sent, bare, first], "With nothing to learn from, the model sends the same call."],
            [[sent, bare, sent, bare], "It fails the same way."],
            [[sent, bare, sent, bare, first], "A higher turn cap only allows more of these."],
            [[sent, bare, sent, bare, sent, bare], "<b>Conclusion.</b> A bare error gives the model nothing to change. Raising the cap buys more cost and more waiting."],
        ] : [
            [[first], "The model passes a street name where an ID is wanted."],
            [[sent, teach], "The result says what was wrong and which tool to call."],
            [[sent, teach, ["call", "find_asset(\"14 Mill Lane\")", "is-act"]], "The model can now follow the instruction."],
            [[sent, teach, ["call", "find_asset(\"14 Mill Lane\")"], ["result", "MAIN-N-0417", "is-done"]], "The lookup returns the ID."],
            [[sent, teach, ["call", "find_asset(\"14 Mill Lane\")"], ["result", "MAIN-N-0417", "is-done"], ["call", "history(\"MAIN-N-0417\")", "is-act"]], "The first tool is called again, with a valid ID."],
            [[sent, teach, ["call", "find_asset(\"14 Mill Lane\")"], ["result", "MAIN-N-0417", "is-done"], ["call", "history(\"MAIN-N-0417\")"], ["result", "3 bursts in 5 years", "is-done"]], "<b>Conclusion.</b> A good error turns a dead end into one extra turn. It still costs that turn, so fix the description too."],
        ]);
    },
};

VIZ["fd10-q3-seal"] = {
    title: "A draft changes after approval",
    legend: [["lg-act", "current step"], ["lg-done", "allowed"], ["lg-out", "wrong or refused"]],
    options: [
        { value: "flag", label: "1. An approved flag" },
        { value: "seal", label: "2. A sealed fingerprint" },
    ],
    build(opt = "flag") {
        const draw = ({ d, a, w, dc = "", ac = "is-ghost", wc = "is-ghost" }) => stackHTML(
            rowHTML("draft", [{ t: `priority ${d}`, c: dc }]),
            rowHTML("approval", [{ t: a, c: ac }]),
            rowHTML("WorkTrack", [{ t: w, c: wc }]));
        const F = "approved: true", S = "seal of P3";
        return playSteps(draw, opt === "flag" ? [
            [{ d: "P3", a: "none", w: "empty" }, "The draft for <code>FR-48219</code> proposes <code>P3</code>."],
            [{ d: "P3", a: "none", w: "empty", dc: "is-act" }, "Ines reads the draft on her screen."],
            [{ d: "P3", a: F, w: "empty", ac: "is-done" }, "She approves. The record now says <code>approved: true</code>."],
            [{ d: "P4", a: F, w: "empty", dc: "is-out", ac: "is-done" }, "A second model pass changes the priority. The flag does not notice."],
            [{ d: "P4", a: F, w: "writing", dc: "is-out", ac: "is-done", wc: "is-act" }, "The write code checks the flag only, and the flag is true."],
            [{ d: "P4", a: F, w: "order with P4", dc: "is-out", ac: "is-done", wc: "is-out" }, "<b>Conclusion.</b> WorkTrack holds content that nobody approved, under Ines's name."],
        ] : [
            [{ d: "P3", a: "none", w: "empty" }, "The draft for <code>FR-48219</code> proposes <code>P3</code>."],
            [{ d: "P3", a: "none", w: "empty", dc: "is-act" }, "Ines reads the draft on her screen."],
            [{ d: "P3", a: S, w: "empty", ac: "is-done" }, "She approves. The system stores a fingerprint of exactly these fields."],
            [{ d: "P4", a: S, w: "empty", dc: "is-act", ac: "is-done" }, "The draft is changed to <code>P4</code>."],
            [{ d: "P4", a: S, w: "refused: no match", dc: "is-out", ac: "is-cmp", wc: "is-out" }, "At write time the fingerprint of <code>P4</code> differs. Nothing is sent."],
            [{ d: "P3", a: S, w: "order with P3", dc: "is-done", ac: "is-done", wc: "is-done" }, "<b>Conclusion.</b> Put back to <code>P3</code>, the draft matches the seal and is written. Only approved content gets through, and every edit needs a fresh approval."],
        ]);
    },
};
    }

    /* ==== Topic 11 */
    {
VIZ["fd11-run"] = {
    title: "One eval run, from a change to a decision",
    legend: [["lg-act", "running now"], ["lg-done", "passed"], ["lg-out", "failed or blocked"]],
    build() {
        const N = {
            chg: { x: 16, y: 40, w: 130, h: 48, label: "change" }, set: { x: 196, y: 40, w: 130, h: 48, label: "golden set" },
            run: { x: 376, y: 40, w: 130, h: 48, label: "assistant" }, grd: { x: 556, y: 40, w: 130, h: 48, label: "graders" },
            tab: { x: 556, y: 170, w: 130, h: 48, label: "results" }, gat: { x: 376, y: 170, w: 130, h: 48, label: "release bar" },
            read: { x: 196, y: 170, w: 130, h: 48, label: "transcripts" },
        };
        const E = [{ a: "chg", b: "set" }, { a: "set", b: "run" }, { a: "run", b: "grd" }, { a: "grd", b: "tab" }, { a: "tab", b: "gat" }, { a: "gat", b: "read" }, { a: "read", b: "chg" }];
        const draw = ([n, e = {}, sub = {}]) => scene(700, 250, N, E, { n, e, sub });
        const s = { chg: "new prompt", set: "200 cases" };
        return playSteps(draw, [
            [[{ gat: "n-cmp" }, {}, { gat: "190 and 8 of 8" }], "The bar is written down first: <code>190</code> of <code>200</code> and <code>8</code> of <code>8</code> P1."],
            [[{ chg: "n-act" }, {}, { gat: "190 and 8 of 8", chg: "first version" }], "A change is ready to test. Here it is version 1 of the assistant."],
            [[{ set: "n-act" }, { "chg>set": "e-act" }, { ...s, gat: "190 and 8 of 8" }], "The harness loads the golden set: real reports with the priority two dispatchers gave."],
            [[{ run: "n-act" }, { "set>run": "e-act" }, { ...s, run: "same tools", gat: "190 and 8 of 8" }], "Each report goes through the assistant with the same prompt and tools as in production."],
            [[{ grd: "n-act" }, { "run>grd": "e-act" }, { ...s, grd: "code first", gat: "190 and 8 of 8" }], "Graders score each answer. The priority is checked by code against the label."],
            [[{ grd: "n-done", tab: "n-act" }, { "grd>tab": "e-act" }, { ...s, tab: "168, P1 7/8", gat: "190 and 8 of 8" }], "Results are added up: <code>168</code> correct, <code>7</code> of <code>8</code> P1."],
            [[{ tab: "n-cmp", gat: "n-out" }, { "tab>gat": "e-act" }, { ...s, tab: "168, P1 7/8", gat: "blocked" }], "The bar says no on both counts. The version does not reach the dispatchers."],
            [[{ gat: "n-out", read: "n-act" }, { "gat>read": "e-act" }, { ...s, tab: "168, P1 7/8", gat: "blocked", read: "32 failures" }], "Someone reads the transcripts of the <code>32</code> failures: label, grader, missing facts, or prompt?"],
            [[{ chg: "n-act", read: "n-done" }, { "read>chg": "e-act" }, { chg: "one fix", set: "same 200", tab: "168, P1 7/8", gat: "190 and 8 of 8" }], "<b>Conclusion.</b> One fix, then the same 200 cases again, until the bar is met. The price is model calls on every change and people who read failures."],
        ]);
    },
};

VIZ["fd11-q1-confusion"] = {
    title: "What one number hides and a table shows",
    legend: [["lg-act", "row being counted"], ["lg-done", "correct"], ["lg-out", "wrong"]],
    options: [
        { value: "one", label: "1. Report the one number" },
        { value: "table", label: "2. Count every mistake" },
    ],
    build(opt = "one") {
        if (opt === "one") {
            const show = ([who, c = "", p1 = "not shown", pc = "is-ghost"]) => stackHTML(rowHTML("assistant", [{ t: who }]), rowHTML("total", [{ t: c || "not counted", c: c ? "is-cmp" : "is-ghost" }]), rowHTML("P1 found", [{ t: p1, c: pc }]));
            return playSteps(show, [
                [["version 1"], "Version 1 has run on the 200 cases. Only the total will be reported."],
                [["version 1", "168 of 200"], "The total is <code>168</code> of <code>200</code>."],
                [["version 1", "84%"], "As a share it is <code>84%</code>, and it sounds fine."],
                [["always answers P3"], "Now imagine a useless assistant that answers P3 to every report."],
                [["always answers P3", "100 of 200"], "It still scores half, because 100 of the cases are P3."],
                [["always answers P3", "100 of 200", "0 of 8", "is-out"], "It finds no emergency at all, and its total gives no hint of that."],
                [["version 1", "84%", "? of 8", "is-out"], "<b>Conclusion.</b> One number is quick to quote, but it hides which reports are missed, emergencies included."],
            ]);
        }
        const T = [["7", "1", "0", "0"], ["2", "25", "5", "0"], ["1", "9", "82", "8"], ["0", "0", "6", "54"]];
        const draw = ([rows, act = -1, marks = {}, total]) => {
            const cls = {};
            const grid = [["right \\ said", "P1", "P2", "P3", "P4"], ...T.map((r, i) => [`P${i + 1}`, ...r.map((v, j) => (i < rows ? v : ""))])];
            for (let j = 0; j < 5; j++) cls[`0,${j}`] = "is-head";
            for (let i = 0; i < 4; i++) {
                cls[`${i + 1},0`] = "is-head";
                for (let j = 0; j < 4; j++) {
                    const k = `${i + 1},${j + 1}`;
                    if (i >= rows) cls[k] = "is-empty";
                    else if (i === act) cls[k] = "is-act";
                    else if (i === j) cls[k] = "is-done";
                    else if (T[i][j] !== "0") cls[k] = "is-out";
                }
            }
            return stackHTML(dataGridHTML(grid, { ...cls, ...marks }), rowHTML("so far", [{ t: total, c: "is-cmp" }]));
        };
        return playSteps(draw, [
            [[0, -1, {}, "no case counted"], "One row for each right priority, one column for what the assistant proposed."],
            [[1, 0, {}, "correct 7 of 8"], "The 8 real P1 reports: <code>7</code> found, <code>1</code> proposed as P2."],
            [[2, 1, {}, "correct 32 of 40"], "The 32 P2 reports: <code>25</code> right, <code>2</code> raised to P1, <code>5</code> lowered to P3."],
            [[3, 2, {}, "correct 114 of 140"], "The 100 P3 reports: <code>82</code> right. <code>10</code> were raised and <code>8</code> lowered."],
            [[4, 3, {}, "correct 168 of 200"], "The 60 P4 reports: <code>54</code> right, <code>6</code> raised to P3."],
            [[4, -1, {}, "diagonal = 168 (84%)"], "The green diagonal is the single number everyone quotes: <code>168</code> of <code>200</code>."],
            [[4, -1, { "1,3": "is-cmp", "1,4": "is-cmp" }, "P1 as P3 or P4: 0"], "No P1 fell to P3 or P4. One P1 did fall to P2, so the bar of 8 of 8 is missed."],
            [[4, -1, { "2,3": "is-act" }, "P2 as P3: 5"], "<b>Conclusion.</b> Five serious faults would wait up to 2 working days. The table shows it and the total does not, at the price of 16 cells to explain."],
        ]);
    },
};

VIZ["fd11-q2-graders"] = {
    title: "Three ways to grade one answer's reasons",
    legend: [["lg-act", "checking"], ["lg-done", "passed"], ["lg-out", "failed or missed"]],
    options: [
        { value: "text", label: "1. Match the text" },
        { value: "code", label: "2. Check facts in code" },
        { value: "judge", label: "3. Judge, then check it" },
    ],
    build(opt = "text") {
        const draw = ([items, verdict, c = ""]) => stackHTML(...items.map(([label, list]) => rowHTML(label, list)), rowHTML("verdict", [{ t: verdict, c }]));
        const chip = (t, c = "") => ({ t, c });
        if (opt === "text") {
            const ideal = ["low pressure", "PS-E-07", "OP-305"];
            const got = ["Pump PS-E-07", "low pressure", "OP-305"];
            return playSteps(draw, [
                [[[["stored", ideal]], "not graded"], "One ideal answer is stored for FR-48226."],
                [[[["stored", ideal], ["answer", got.map((t) => chip(t, "is-act"))]], "not graded"], "A trial answers with the same facts in another order."],
                [[[["stored", [chip(ideal[0], "is-cmp"), ideal[1], ideal[2]]], ["answer", [chip(got[0], "is-cmp"), got[1], got[2]]]], "comparing"], "The strings are compared from the start."],
                [[[["stored", [chip(ideal[0], "is-out"), ideal[1], ideal[2]]], ["answer", [chip(got[0], "is-out"), got[1], got[2]]]], "fail", "is-out"], "They differ at the first words, so the grader says fail."],
                [[[["stored", ideal.map((t) => chip(t, "is-done"))], ["answer", got.map((t) => chip(t, "is-done"))]], "a person would pass it", "is-done"], "A dispatcher reads both: every fact is there."],
                [[[["answer", got]], "false failure", "is-out"], "<b>Conclusion.</b> Exact text is cheap and repeatable, but it punishes valid wording, so the score stops meaning anything."],
            ]);
        }
        if (opt === "code") {
            const read = ["PS-E-07", "OP-305"];
            return playSteps(draw, [
                [[[["was read", read]], "not graded"], "The transcript shows which records the lookups returned."],
                [[[["was read", read], ["trial 1", ["cites OP-305"]]], "trial 1: not graded"], "Trial 1 cites one procedure."],
                [[[["was read", [read[0], chip(read[1], "is-done")]], ["trial 1", [chip("cites OP-305", "is-done")]]], "trial 1: pass", "is-done"], "It was really read and it is the right one: pass."],
                [[[["was read", read], ["trial 2", [chip("cites OP-311", "is-act")]]], "trial 2: not graded"], "Trial 2 cites a different number."],
                [[[["was read", read.map((t) => chip(t, "is-cmp"))], ["trial 2", [chip("cites OP-311", "is-cmp")]]], "searching the list"], "Code looks for <code>OP-311</code> among the records read."],
                [[[["was read", read], ["trial 2", [chip("cites OP-311", "is-out")]]], "trial 2: fail", "is-out"], "It is not there. The source was never read."],
                [[[["trial 2", [chip("cites OP-311", "is-out")]], ["not checked", [chip("do the reasons follow?", "is-ghost")]]], "half the question"], "<b>Conclusion.</b> Code catches invented or wrong sources for almost no cost, but it cannot say whether the reasoning makes sense."],
            ]);
        }
        const marks = (s, cls) => s.split("").map((v, i) => chip(v, cls ? cls(v, i) : ""));
        const P = "yyyyyynnnn", J = "yyyyyyyynn";
        return playSteps(draw, [
            [[[["answers", ["10 sampled"]]], "not graded"], "A sample of 10 answers is taken to test the judge itself."],
            [[[["people", marks(P)]], "labelled blind"], "Ines and Sam mark each one: <code>y</code> the reasons hold, <code>n</code> they do not."],
            [[[["people", marks(P)], ["judge", marks(J, () => "is-act")]], "judge has run"], "The stand-in judge marks the same 10."],
            [[[["people", marks(P, (v, i) => (v === J[i] ? "is-done" : ""))], ["judge", marks(J, (v, i) => (v === P[i] ? "is-done" : ""))]], "8 of 10 agree", "is-done"], "They agree on <code>8</code> of <code>10</code>."],
            [[[["people", marks(P, (v, i) => (v !== J[i] ? "is-out" : ""))], ["judge", marks(J, (v, i) => (v !== P[i] ? "is-out" : ""))]], "both misses are bad answers", "is-out"], "Both disagreements are answers that people rejected and the judge passed: <code>2</code> of <code>4</code> bad ones."],
            [[[["rubric", [chip("length does not count", "is-act"), chip("name the unsupported claim", "is-act")]]], "rewrite and re-run"], "The rubric is made stricter, then the sample is graded again."],
            [[[["rubric", [chip("length does not count", "is-done"), chip("name the unsupported claim", "is-done")]]], "trust only after it matches"], "<b>Conclusion.</b> A judge can grade wording at scale, but it earns that only by matching people, and it must be checked again when its model changes."],
        ]);
    },
};

VIZ["fd11-q3-diff"] = {
    title: "Version 1 against version 2, case by case",
    legend: [["lg-act", "looking at it"], ["lg-done", "passes"], ["lg-out", "fails"]],
    options: [
        { value: "total", label: "1. Compare totals" },
        { value: "case", label: "2. Compare case by case" },
    ],
    build(opt = "total") {
        if (opt === "total") {
            const draw = ([a, b, cap, ca = "", cb = "", cc = "is-cmp"]) => stackHTML(rowHTML("version 1", a.map((t) => ({ t, c: ca }))), rowHTML("version 2", b.length ? b.map((t) => ({ t, c: cb })) : [{ t: "not run", c: "is-ghost" }]), rowHTML("you see", [{ t: cap, c: cc }]));
            return playSteps(draw, [
                [[["168 of 200", "P1 7/8"], [], "one baseline"], "Version 1 is the baseline."],
                [[["168 of 200", "P1 7/8"], ["181 of 200", "P1 7/8"], "two sums", "", "is-act"], "Version 2 runs on the same 200 cases."],
                [[["168 of 200", "P1 7/8"], ["181 of 200", "P1 7/8"], "+13 cases", "is-cmp", "is-cmp"], "The total is up by <code>13</code>."],
                [[["168 of 200", "P1 7/8"], ["181 of 200", "P1 7/8"], "P1 unchanged?", "", "is-done"], "The P1 count is the same, so it looks safe."],
                [[["168 of 200", "P1 7/8"], ["181 of 200", "P1 7/8"], "which 7?", "is-act", "is-act", "is-act"], "Nothing here says whether the two <code>7</code>s are the same reports."],
                [[["168 of 200", "P1 7/8"], ["181 of 200", "P1 7/8"], "a new miss stays hidden", "", "is-out", "is-out"], "<b>Conclusion.</b> Totals are quick to read, but a fix and a new failure cancel each other out inside them."],
            ]);
        }
        const draw = ([v1, v2, cap, c = "is-cmp"]) => {
            const ids = [1, 2, 3, 4, 5, 6, 7, 8];
            const row = (s) => ids.map((i) => {
                const st = s.hl && s.hl[i];
                return { t: `${i}${s.fail.includes(i) ? " x" : " ok"}`, c: st || (s.fail.includes(i) ? "is-out" : "is-done") };
            });
            return stackHTML(rowHTML("P1, v1", row(v1)), rowHTML("P1, v2", v2 ? row(v2) : [{ t: "not run", c: "is-ghost" }]), rowHTML("count", [{ t: cap, c }]));
        };
        const a = { fail: [8] }, b = { fail: [3] };
        return playSteps(draw, [
            [[a, null, "v1: 7 of 8 P1"], "Keep the result of every case. These are the 8 P1 reports under version 1."],
            [[a, b, "v2: 7 of 8 P1"], "Version 2 also finds 7 of 8."],
            [[{ fail: [8], hl: { 8: "is-act" } }, { fail: [3], hl: { 8: "is-act" } }, "case 8: fixed", "is-done"], "Case 8 failed before and passes now."],
            [[{ fail: [8], hl: { 3: "is-act" } }, { fail: [3], hl: { 3: "is-act" } }, "case 3: broken", "is-out"], "Case 3 passed before and fails now: a different emergency is missed."],
            [[a, b, "all 200: 15 fixed, 2 broken"], "Over all 200 cases the new paragraph fixed <code>15</code> and broke <code>2</code>: 168 + 15 - 2 = <code>181</code>."],
            [[{ fail: [8], hl: { 3: "is-cmp" } }, { fail: [3], hl: { 3: "is-out" } }, "do not ship: read case 3", "is-out"], "<b>Conclusion.</b> Do not ship: the pair view shows a new P1 miss that the totals hid. It costs storing and reading every changed case."],
        ]);
    },
};
    }

    /* ==== Topic 12 */
    {
VIZ["fd12-request"] = {
    title: "Sam asks what is open, and the filter decides what the model sees",
    legend: [["lg-act", "working now"], ["lg-done", "allowed"], ["lg-out", "removed"]],
    build() {
        const N = {
            sam: { x: 10, y: 40, w: 120, h: 44, label: "Sam" }, app: { x: 190, y: 40, w: 130, h: 44, label: "assistant" },
            idp: { x: 190, y: 170, w: 130, h: 44, label: "utility IdP" }, flt: { x: 380, y: 40, w: 120, h: 44, label: "filter" },
            db: { x: 380, y: 170, w: 120, h: 44, label: "replica" }, llm: { x: 560, y: 40, w: 120, h: 44, label: "model" },
        };
        const E = [{ a: "sam", b: "app" }, { a: "app", b: "idp" }, { a: "app", b: "flt" }, { a: "db", b: "flt" }, { a: "flt", b: "llm" }];
        const draw = ([n, e = {}, sub = {}]) => scene(690, 250, N, E, { n, e, sub: { db: sub.db, llm: sub.llm },
            caps: [...(sub.app ? [[255, 26, sub.app]] : []), ...(sub.flt ? [[440, 26, sub.flt]] : [])] });
        return playSteps(draw, [
            [[{}], "Sam, a North dispatcher, is about to ask for the open reports. The assistant knows nothing about him yet."],
            [[{ app: "n-act", idp: "n-act" }, { "app>idp": "e-act" }, { idp: "checks password" }], "Sam signs in at the utility's identity provider. The assistant never sees his password."],
            [[{ app: "n-done", idp: "n-done" }, { "app>idp": "e-done" }, { app: "group: north" }], "The provider returns claims. After the checks, the assistant maps <code>faultdesk-north</code> to dispatcher, North."],
            [[{ sam: "n-act", app: "n-act" }, { "sam>app": "e-act" }, { app: "group: north" }], "Sam asks: what is open tonight? The user comes from the session, not from the words of the question."],
            [[{ db: "n-act", flt: "n-cmp" }, { "db>flt": "e-act" }, { app: "group: north", db: "3 records" }], "The replica account can read all districts: <code>FR-48213</code> North, <code>FR-48219</code> and <code>FR-48226</code> East."],
            [[{ flt: "n-act" }, {}, { app: "group: north", db: "3 records", flt: "1 phone removed" }], "The filter keeps all three faults but removes the customer details of <code>FR-48219</code>. <code>FR-48226</code> has none."],
            [[{ flt: "n-done", llm: "n-act" }, { "flt>llm": "e-act" }, { app: "group: north", flt: "1 phone removed", llm: "North phone only" }], "Only now is the context built. The only phone number in it belongs to a North caller."],
            [[{ sam: "n-done", app: "n-done", flt: "n-done", llm: "n-done" }, { "sam>app": "e-done", "flt>llm": "e-done" }, { flt: "1 phone removed", llm: "North phone only" }], "<b>Conclusion.</b> The model could not leak the East number because it never had it. The price: every route to the data must pass the same filter."],
        ]);
    },
};

VIZ["fd12-q1-leak"] = {
    title: "Where does the East phone number go?",
    legend: [["lg-act", "current step"], ["lg-done", "safe"], ["lg-out", "exposed or removed"]],
    options: [
        { value: "prompt", label: "1. Tell the model the rule" },
        { value: "code", label: "2. Filter in code" },
    ],
    build(opt = "prompt") {
        const draw = ([rec, ctx, ans, k = ["", "", ""]]) => panesHTML([
            { title: "record FR-48219", items: rec.map((t) => ({ text: t, cls: t === "phone: removed" || k[0] !== "is-out" ? k[0] : "" })), empty: "not read" },
            { title: "model context", items: ctx.map((t) => ({ text: t, cls: k[1] })), empty: "empty" },
            { title: "Sam's screen", items: ans.map((t) => ({ text: t, cls: k[2] })), empty: "waiting" },
        ]);
        const R = ["brown water", "070-000-0002"], RULE = "rule: North only";
        const prompt = [
            [[[], [], []], "Sam, a North dispatcher, asks for the callback number of an East report."],
            [[R, [], [], ["is-act", "", ""]], "The shared database account reads the whole record, phone number included."],
            [[R, [RULE], [], ["", "is-cmp", ""]], "The system prompt gets a sentence: Sam may only see North customers."],
            [[R, [RULE, ...R], [], ["", "is-act", ""]], "The record goes into the context. The rule and the secret now sit side by side."],
            [[R, [RULE, ...R], ["refusal hoped"], ["", "is-act", "is-cmp"]], "We hope the model refuses. Hope is the only thing between the number and the screen."],
            [[R, [RULE, ...R], ["number may leak"], ["", "is-out", "is-out"]], "<b>Conclusion.</b> The number is in the context, so some wording may bring it out. It saves code and gives no guarantee."],
        ];
        const code = [
            [[[], [], []], "Sam, a North dispatcher, asks for the callback number of an East report."],
            [[R, [], [], ["is-act", "", ""]], "The shared database account reads the whole record."],
            [[["brown water", "phone: removed"], [], [], ["is-out", "", ""]], "Code compares East with Sam's district, North, and drops the customer field. The deny is logged."],
            [[["brown water", "phone: removed"], ["brown water"], [], ["", "is-act", ""]], "The context is built from the filtered record."],
            [[["brown water", "phone: removed"], ["brown water", "withheld: phone"], [], ["", "is-cmp", ""]], "A short marker says that details were withheld, so no number gets invented."],
            [[["brown water", "phone: removed"], ["brown water", "withheld: phone"], ["ask East or lead"], ["", "is-done", "is-done"]], "<b>Conclusion.</b> No wording can bring out a number that is not there. The price: Sam must ask East or a supervisor."],
        ];
        return playSteps(draw, opt === "code" ? code : prompt);
    },
};

VIZ["fd12-q3-move"] = {
    title: "Moved to East at 09:05, request at 09:30",
    legend: [["lg-act", "now"], ["lg-done", "matches the provider"], ["lg-out", "stale"]],
    options: [
        { value: "shift", label: "1. Trust the sign-in all shift" },
        { value: "expire", label: "2. Expire and re-read" },
    ],
    build(opt = "shift") {
        const draw = ([time, idp, app, north, s = "", n = ""]) => stackHTML(
            rowHTML("clock", [{ t: time, c: "is-cmp" }]),
            rowHTML("provider", [{ t: idp, c: "is-done" }]),
            rowHTML("assistant", [{ t: app, c: s }]),
            rowHTML("North phone", [{ t: north, c: n }]));
        const start = [
            [["09:00", "North", "not signed in", "not asked", "is-ghost", "is-ghost"], "The dispatcher is in <code>faultdesk-north</code>."],
            [["09:00", "North", "North until 09:10", "allowed", "is-done", "is-done"], "Sign-in. The token carries North and is valid for 10 minutes."],
            [["09:05", "East", "North until 09:10", "allowed", "is-out", "is-out"], "An administrator moves the account to East. The assistant has not been told."],
            [["09:07", "East", "North until 09:10", "allowed", "is-out", "is-out"], "The token is still valid, so a North phone number is still shown."],
        ];
        const shift = [
            [["09:10", "East", "kept: North", "allowed", "is-out", "is-out"], "The token expires, but the assistant copied the groups into an 8-hour session and ignores the expiry."],
            [["09:30", "East", "kept: North", "shown", "is-out", "is-out"], "25 minutes after the move, the North number is still shown."],
            [["17:00", "East", "session ends", "closed", "is-act", "is-cmp"], "<b>Conclusion.</b> The old right lasted almost 8 hours after the move. It saves refresh calls and breaks the rule all shift."],
        ];
        const expire = [
            [["09:10", "East", "expired: refresh", "waiting", "is-act", "is-cmp"], "The token has expired, so the assistant asks the provider again before answering anything."],
            [["09:10", "East", "East until 09:20", "hidden", "is-done", "is-done"], "The fresh claims say East. North customer details are now closed."],
            [["09:30", "East", "East until 09:40", "hidden", "is-done", "is-done"], "<b>Conclusion.</b> The stale period was 5 minutes and can never exceed 10. The price is a refresh every 10 minutes, if the provider puts fresh groups in it."],
        ];
        return playSteps(draw, [...start, ...(opt === "expire" ? expire : shift)]);
    },
};
    }

    /* ==== Topic 13 */
    {
VIZ["fd13-flow"] = {
    title: "Report FR-48213 crosses four lines",
    legend: [["lg-act", "data is here"], ["lg-done", "check passed"], ["lg-cmp", "what is checked"]],
    build() {
        const N = {
            pub: { x: 10, y: 40, w: 130, h: 48, label: "Web form" }, app: { x: 270, y: 40, w: 150, h: 48, label: "Assistant" },
            llm: { x: 540, y: 40, w: 140, h: 48, label: "Bedrock eu." }, wt: { x: 270, y: 170, w: 150, h: 48, label: "WorkTrack" },
            desk: { x: 540, y: 170, w: 140, h: 48, label: "Dispatcher" },
        };
        const E = [{ a: "pub", b: "app" }, { a: "app", b: "llm", off: 8 }, { a: "llm", b: "app", off: 8 }, { a: "app", b: "wt", off: 8 }, { a: "wt", b: "app", off: 8 }, { a: "app", b: "desk", off: 8 }, { a: "desk", b: "app", off: 8 }];
        const draw = ({ n = {}, e = {}, sub = {}, cap }) => scene(690, 260, N, E, { n, e, sub, caps: [[345, 250, cap]] });
        return playSteps(draw, [
            [{ cap: "nothing has moved yet" }, "The assistant runs in the utility's AWS account. Report <code>FR-48213</code> is about to arrive."],
            [{ n: { pub: "n-act" }, e: { "pub>app": "e-act" }, sub: { pub: "untrusted" }, cap: "line 1: public text comes in" }, "A caller's words cross from the public side. They are data to read, never orders to follow."],
            [{ n: { app: "n-act", wt: "n-cmp" }, e: { "wt>app": "e-act" }, sub: { wt: "read only" }, cap: "line 2: history is read" }, "The assistant reads the asset history over a read-only role, only as far as this dispatcher may see."],
            [{ n: { app: "n-done", llm: "n-act" }, e: { "app>llm": "e-act" }, sub: { llm: "6,000 tokens in" }, cap: "line 3: the prompt leaves the account" }, "About <code>6,000</code> input tokens go to the model in EU Regions. No password or token is among them."],
            [{ n: { llm: "n-done", app: "n-cmp" }, e: { "llm>app": "e-act" }, sub: { app: "schema check" }, cap: "model output is untrusted too" }, "The answer comes back. Code checks its fields and values before using any of it."],
            [{ n: { app: "n-done", desk: "n-act" }, e: { "app>desk": "e-act" }, sub: { desk: "sees report + P1" }, cap: "line 4: a person looks" }, "The signed-in dispatcher sees the raw report next to the draft with priority <code>P1</code>."],
            [{ n: { desk: "n-done", app: "n-act" }, e: { "desk>app": "e-done" }, sub: { desk: "approved" }, cap: "approval, then the write" }, "The dispatcher approves. Only now may the one write endpoint be called."],
            [{ n: { pub: "n-done", app: "n-done", wt: "n-done", llm: "n-done", desk: "n-done" }, e: { "app>wt": "e-done" }, sub: { wt: "WO-2026-118204" }, cap: "one approved write" }, "<b>Conclusion.</b> Each line has its own check, and the write happens only after a person agrees. The price is a few seconds of the dispatcher's time on every report."],
        ]);
    },
};

VIZ["fd13-q1-inject"] = {
    title: "A planted order in report FR-48219",
    legend: [["lg-act", "running now"], ["lg-done", "stopped or safe"], ["lg-out", "harm"]],
    options: [
        { value: "prompt", label: "1. Ask the model to ignore it" },
        { value: "code", label: "2. Limit what obeying can do" },
    ],
    build(opt = "prompt") {
        const draw = ({ rows }) => stackHTML(...["report", "model", "lookup", "draft", "WorkTrack"].map((name, i) => rowHTML(name, [rows[i] ? { t: rows[i][0], c: rows[i][1] } : { t: "waiting", c: "is-ghost" }])));
        const rep = ["brown water + fake order", "is-out"];
        const start = [
            [{ rows: [] }, "A test report about brown water on Quarry Road also carries a fake <b>system notice</b>."],
            [{ rows: [rep] }, "The text enters through the web form, so anyone could have written it."],
        ];
        const a = [
            [{ rows: [rep, ["rule: ignore orders", "is-cmp"]] }, "The instructions say to ignore orders inside reports. This is a request to the model."],
            [{ rows: [rep, ["this wording gets through", "is-out"]] }, "Suppose one wording is persuasive enough. The rule is now just more text."],
            [{ rows: [rep, ["obeys the order", "is-out"], ["all 4 districts", "is-out"]] }, "The lookup tool accepts a district from the model, so it returns customers everywhere."],
            [{ rows: [rep, ["obeys the order", "is-out"], ["all 4 districts", "is-out"], ["names + phones inside", "is-out"]] }, "The draft accepts any field, so the list goes in."],
            [{ rows: [rep, ["obeys the order", "is-out"], ["all 4 districts", "is-out"], ["names + phones inside", "is-out"], ["approved in a hurry", "is-out"]] }, "<b>Conclusion.</b> A prompt rule alone leaves the harm one good wording away. It is cheap, but it is only one layer."],
        ];
        const fooled = ["obeys the order", "is-out"];
        const b = [
            [{ rows: [rep, fooled] }, "Assume the worst: the model obeys."],
            [{ rows: [rep, fooled, ["asks for every district", "is-act"]] }, "It asks the lookup tool for all districts."],
            [{ rows: [rep, fooled, ["East only", "is-done"]] }, "The district comes from the signed-in dispatcher. The request for more has no effect."],
            [{ rows: [rep, fooled, ["East only", "is-done"], ["field customers: refused", "is-done"]] }, "The draft has three allowed fields. A list of customers is not one of them."],
            [{ rows: [rep, fooled, ["East only", "is-done"], ["field customers: refused", "is-done"], ["human reads raw report", "is-done"]] }, "<b>Conclusion.</b> The model was fooled and no customer list left the district filter. The price: every new tool and field must be added and tested on purpose."],
        ];
        return playSteps(draw, [...start, ...(opt === "code" ? b : a)]);
    },
};

VIZ["fd13-q3-logs"] = {
    title: "What one report leaves in the shared log",
    legend: [["lg-act", "running now"], ["lg-done", "safe and useful"], ["lg-out", "leak or gap"]],
    options: [
        { value: "off", label: "1. Turn all logging off" },
        { value: "list", label: "2. Log a chosen list of fields" },
    ],
    build(opt = "off") {
        const draw = ({ log, s = {}, ask }) => stackHTML(
            panesHTML([{ title: "call for FR-48213", items: [{ text: "14 Mill Lane", cls: s.a || "" }, { text: "token", cls: s.t || "" }, { text: "priority: P1", cls: s.p || "" }] }, { title: "shared log", items: log, empty: "empty" }]),
            rowHTML("question", [{ t: ask, c: s.q || "is-cmp" }]));
        const leak = [{ text: "prompt with address", cls: "is-out" }];
        const start = [
            [{ log: [], ask: "a call is about to be logged" }, "The call holds an address, a token and the result."],
            [{ log: leak, s: { a: "is-out", q: "is-out" }, ask: "many people can read it" }, "The debug line copies the whole prompt into the shared log. At <code>271</code> reports a day this repeats all day."],
        ];
        const off = [
            [{ log: [], ask: "old entries deleted" }, "The line is removed and nothing else is written."],
            [{ log: [], s: { p: "is-act" }, ask: "dispatcher approves P1" }, "A dispatcher approves the draft. No trace is kept."],
            [{ log: [], s: { q: "is-act" }, ask: "who approved this, and why P1?" }, "A week later Priya asks."],
            [{ log: [], s: { q: "is-out" }, ask: "no answer" }, "<b>Conclusion.</b> No leak and no audit. The system fails the review for the opposite reason."],
        ];
        const list = [
            [{ log: [], ask: "old entries deleted" }, "The debug line goes, and one function builds every record from an allow list."],
            [{ log: [{ text: "FR-48213", cls: "is-done" }], s: { a: "is-ghost", t: "is-ghost" }, ask: "dropped: not on the list" }, "The report ID is written. Address and token are not on the list, so they are dropped."],
            [{ log: [{ text: "FR-48213", cls: "is-done" }, { text: "proposed P1", cls: "is-done" }, { text: "by u-2077", cls: "is-done" }], s: { p: "is-done", a: "is-ghost", t: "is-ghost" }, ask: "decision recorded" }, "The record keeps who decided and what."],
            [{ log: [{ text: "FR-48213", cls: "is-done" }, { text: "proposed P1", cls: "is-done" }, { text: "by u-2077", cls: "is-done" }], s: { q: "is-done", a: "is-ghost", t: "is-ghost" }, ask: "answered: u-2077, P1" }, "<b>Conclusion.</b> The audit question is answered and the address stays in systems that check permissions. The price: to debug, you look the report up by its ID."],
        ];
        return playSteps(draw, [...start, ...(opt === "list" ? list : off)]);
    },
};
    }

    /* ==== Topic 14 */
    {
VIZ["fd14-path"] = {
    title: "Where report FR-48213 goes in production",
    legend: [["lg-act", "working now"], ["lg-done", "done, in the EU"], ["lg-cmp", "being read"]],
    build() {
        const N = {
            d: { x: 16, y: 40, w: 130, h: 46, label: "dispatcher" },
            a: { x: 250, y: 40, w: 150, h: 46, label: "assistant" },
            m: { x: 530, y: 40, w: 152, h: 46, label: "Bedrock eu." },
            w: { x: 250, y: 170, w: 150, h: 46, label: "WorkTrack" },
        };
        const E = [{ a: "d", b: "a", off: 8 }, { a: "a", b: "d", off: 8 }, { a: "a", b: "m", off: 8 }, { a: "m", b: "a", off: 8 }, { a: "w", b: "a", off: 8 }, { a: "a", b: "w", off: 8 }];
        const draw = ([n, e = {}, cap, sub = {}]) => scene(700, 250, N, E, { n, e, sub, caps: [[350, 20, cap]] });
        return playSteps(draw, [
            [[{}, {}, "utility's account: eu-west-1"], "The assistant runs as a container in the utility's own AWS account. The model is a service that AWS runs."],
            [[{ d: "n-act" }, { "d>a": "e-act" }, "a report arrives"], "A fault report, <code>FR-48213</code>, reaches the assistant. It names 14 Mill Lane, so it is customer data."],
            [[{ a: "n-act", w: "n-cmp" }, { "w>a": "e-act" }, "read the history"], "The assistant reads the history of <code>MAIN-N-0417</code> from the WorkTrack read replica."],
            [[{ a: "n-act", m: "n-cmp" }, { "a>m": "e-act" }, "call the model"], "It calls <code>eu.anthropic.claude-sonnet-5-5</code> from Ireland. The request holds the report, the history and the procedure."],
            [[{ m: "n-act", a: "n-done" }, {}, "an EU Region serves it"], "AWS picks one of six EU destinations. The request may leave Ireland, but not the EU.", ],
            [[{ a: "n-act", m: "n-done" }, { "m>a": "e-done" }, "proposal returns"], "The answer comes back: priority <code>P1</code> with reasons, and a draft work order."],
            [[{ d: "n-act", a: "n-done" }, { "a>d": "e-act" }, "a person decides"], "The dispatcher reads the draft. Nothing has been written to WorkTrack yet."],
            [[{ a: "n-done", w: "n-act", d: "n-done" }, { "a>w": "e-act" }, "approved: import it"], "After approval the order goes to WorkTrack through <code>POST /api/v1/work-orders</code>."],
            [[{ d: "n-done", a: "n-done", m: "n-done", w: "n-done" }, {}, "every stop is in the EU"], "<b>Conclusion.</b> The program sits in the utility's account and the model call stays in the EU. The price: a route with fewer models and features than the maker's own API."],
        ]);
    },
};

VIZ["fd14-q1-route"] = {
    title: "Three routes for one report",
    legend: [["lg-act", "current step"], ["lg-done", "allowed"], ["lg-out", "breaks the EU rule"]],
    options: [
        { value: "global", label: "1. Sample global. ID" },
        { value: "api", label: "2. Maker's API" },
        { value: "eu", label: "3. EU profile + check" },
    ],
    build(opt = "global") {
        const draw = ([route, setting, place, result, s]) => stackHTML(
            rowHTML("report", [{ t: "FR-48213" }, { t: "customer data" }]),
            rowHTML("route", [route]),
            rowHTML("setting", [setting]),
            rowHTML("runs in", place),
            rowHTML("result", [{ t: result, c: s }]),
        );
        const q = { t: "?", c: "is-ghost" }, on = (t) => ({ t, c: "is-act" }), ok = (t) => ({ t, c: "is-done" }), bad = (t) => ({ t, c: "is-out" });
        const start = [[q, q, [q], "not decided", "is-ghost"], "The rule: customer data is processed only in the EU. Which route carries this report?"];
        const frames = {
            global: [
                [[on("Bedrock"), q, [q], "not decided", "is-ghost"], "You move to Bedrock, inside the utility's account."],
                [[ok("Bedrock"), on("global.…sonnet-5-6"), [q], "not decided", "is-ghost"], "You paste the newest Sonnet ID from a sample. It starts with <code>global.</code>"],
                [[ok("Bedrock"), on("global.…sonnet-5-6"), [on("any commercial Region")], "not decided", "is-ghost"], "A global profile may send the request to any supported commercial Region."],
                [[ok("Bedrock"), "global.…sonnet-5-6", ["EU", bad("or outside EU")], "answer: P1", "is-act"], "The call succeeds and the answer is good. No error appears."],
                [[ok("Bedrock"), bad("global.…sonnet-5-6"), [bad("may leave the EU")], "rule broken", "is-out"], "<b>Conclusion.</b> A working call is not a lawful one. The newest model cost you the residency rule."],
            ],
            api: [
                [[on("Claude API"), q, [q], "not decided", "is-ghost"], "You keep the demo code, which calls Anthropic directly."],
                [[ok("Claude API"), on("inference_geo: ?"), [q], "not decided", "is-ghost"], "You look for a setting that means EU."],
                [[ok("Claude API"), on("\"global\""), [on("any available geography")], "no", "is-out"], "<code>global</code> is the default. Inference may run in any available geography."],
                [[ok("Claude API"), on("\"us\""), [bad("US only")], "no", "is-out"], "<code>us</code> is the only other value. It is the opposite of what you need."],
                [[bad("Claude API"), bad("no EU value"), [bad("cannot promise EU")], "demo data only", "is-out"], "<b>Conclusion.</b> This route cannot express the rule. It stays for cleaned demo reports, and production needs another one."],
            ],
            eu: [
                [[on("Bedrock"), q, [q], "not decided", "is-ghost"], "You move to Bedrock, inside the utility's account."],
                [[ok("Bedrock"), on("eu.…sonnet-5-5"), [q], "not decided", "is-ghost"], "You pick the newest Sonnet that has an <code>eu.</code> profile in December 2026."],
                [[ok("Bedrock"), ok("eu.…sonnet-5-5"), [q], "start-up check: pass", "is-act"], "At start-up a check reads the model ID. A <code>global.</code> ID would stop the release here."],
                [[ok("Bedrock"), ok("eu.…sonnet-5-5"), [ok("Ireland"), ok("Frankfurt"), ok("Paris"), ok("3 more EU")], "answer arrives", "is-act"], "From Ireland the profile may use six EU destinations."],
                [[ok("Bedrock"), ok("eu.…sonnet-5-5"), [ok("EU only")], "rule kept", "is-done"], "<b>Conclusion.</b> The report stays in the EU, and a wrong setting cannot start. The price: you wait for an <code>eu.</code> profile before you move to Sonnet 5.6."],
            ],
        };
        return playSteps(draw, [start, ...frames[opt]]);
    },
};

VIZ["fd14-q3-choose"] = {
    title: "Four options against three rules",
    legend: [["lg-cmp", "rule being checked"], ["lg-done", "meets it"], ["lg-out", "breaks it"]],
    options: [
        { value: "easy", label: "1. Least work for Kestrel" },
        { value: "rules", label: "2. Cross out, then compare" },
    ],
    build(opt = "easy") {
        const names = ["vendor-hosted", "customer cloud", "on-premises", "air-gapped"];
        const meets = [["no", "yes", "yes"], ["yes", "yes", "yes"], ["no", "yes", "yes"], ["no", "yes", "no"]];
        const draw = ([shown, cur = -1, pick = -1, mark = ""]) => dataGridHTML(
            [["option", "own account", "EU", "Claude"], ...names.map((n, r) => [n, ...meets[r].map((v, c) => (shown.includes(`${r},${c}`) ? v : "?"))])],
            Object.fromEntries([
                ["0,0", "is-head"], ["0,1", "is-head"], ["0,2", "is-head"], ["0,3", "is-head"],
                ...shown.map((k) => { const [r, c] = k.split(",").map(Number); return [`${r + 1},${c + 1}`, meets[r][c] === "yes" ? "is-done" : "is-out"]; }),
                ...(cur >= 0 ? [1, 2, 3, 4].map((r) => [`${r},${cur + 1}`, meets[r - 1][cur] === "yes" ? "is-done" : "is-out"]) : []),
                ...(pick >= 0 ? [[`${pick + 1},0`, mark]] : []),
            ]));
        const all = (rows, cols) => rows.flatMap((r) => cols.map((c) => `${r},${c}`));
        const start = [[[]], "Tom asks why Kestrel does not host it. Four options, three agreed rules."];
        const easy = [
            [[[], -1, 0, "is-act"], "The easy choice: Kestrel hosts it. One environment, your own upgrades."],
            [[all([0], [2]), -1, 0, "is-act"], "It uses Claude. So far so good."],
            [[all([0], [1, 2]), -1, 0, "is-act"], "Kestrel can host in the EU."],
            [[all([0], [1, 2]), -1, 0, "is-cmp"], "The link is ready fast. Nobody has yet asked about the account rule."],
            [[all([0], [0, 1, 2]), -1, 0, "is-out"], "In week 9 the security review asks where the data is: in Kestrel's environment, not the utility's account."],
            [[all([0], [0, 1, 2]).concat("1,0"), -1, 0, "is-out"], "<b>Conclusion.</b> The easiest option broke an agreed rule, while the customer cloud would have met it. You learned it late. The go-live date moves."],
        ];
        const rules = [
            [[all([0, 1, 2, 3], [0]), 0], "Rule 1, the utility's own account. Only the customer cloud meets it."],
            [[all([0, 1, 2, 3], [0, 1]), 1], "Rule 2, EU processing. All four can meet it, with the right setup."],
            [[all([0, 1, 2, 3], [0, 1, 2]), 2], "Rule 3, Claude. An air-gapped site cannot reach a hosted model."],
            [[all([0, 1, 2, 3], [0, 1, 2]), -1, 0, "is-out"], "Vendor-hosted falls on the account rule. To bring it back, Tom would have to change that rule."],
            [[all([0, 1, 2, 3], [0, 1, 2]), -1, 1, "is-done"], "<b>Conclusion.</b> The customer cloud is the one option left. The price is real: releases go through the utility's approvals."],
        ];
        return playSteps(draw, [start, ...(opt === "rules" ? rules : easy)]);
    },
};
    }

    /* ==== Topic 15 */
    {
VIZ["fd15-signals"] = {
    title: "What one report leaves behind",
    legend: [["lg-act", "happening now"], ["lg-done", "written down"]],
    build() {
        const N = {
            r: { x: 16, y: 100, w: 140, h: 48, label: "FR-48213" }, a: { x: 220, y: 100, w: 150, h: 48, label: "assistant" },
            t: { x: 460, y: 20, w: 200, h: 44, label: "trace" }, l: { x: 460, y: 102, w: 200, h: 44, label: "log record" },
            m: { x: 460, y: 184, w: 200, h: 44, label: "metrics" }, d: { x: 220, y: 200, w: 150, h: 48, label: "dispatcher" },
        };
        const E = [{ a: "r", b: "a" }, { a: "a", b: "t" }, { a: "a", b: "l" }, { a: "a", b: "m" }, { a: "a", b: "d" }];
        const draw = ([n, e, sub]) => scene(680, 280, N, E, { n, e, sub });
        const g = { t: "n-done", l: "n-done", m: "n-done" };
        return playSteps(draw, [
            [[{ r: "n-act" }, {}, {}], "Report <code>FR-48213</code> arrives. It counts towards the objective from this moment."],
            [[{ a: "n-act" }, { "r>a": "e-act" }, { m: "traffic +1" }], "The front door counts it: traffic goes up by one, before anything can fail."],
            [[{ a: "n-act", t: "n-act" }, { "a>t": "e-act" }, { m: "traffic +1", t: "lookups: 0.9 s" }], "Each lookup adds a span under one trace ID."],
            [[{ a: "n-act", t: "n-done" }, {}, { m: "traffic +1", t: "model call: 4.1 s" }], "The model call is the longest span."],
            [[{ t: "n-done", l: "n-act" }, { "a>l": "e-act" }, { m: "traffic +1", t: "about 5.1 s", l: "tokens, stop reason" }], "One record is written: <code>tool_use</code>, 1,500 input, 4,500 cache read, 400 output. No name, no address."],
            [[{ t: "n-done", l: "n-done", m: "n-act" }, { "a>m": "e-act" }, { m: "good +1", t: "about 5.1 s", l: "$0.00745" }], "A proposal within 30 s: one good event. The tokens give the cost."],
            [[{ ...g, d: "n-act" }, { "a>d": "e-act" }, { m: "good +1", t: "about 5.1 s", l: "$0.00745", d: "reads the draft" }], "The draft reaches the desk. Nothing so far says whether <code>P1</code> is right."],
            [[{ ...g, d: "n-done" }, { "a>d": "e-done" }, { m: "approved +1", t: "about 5.1 s", l: "$0.00745", d: "approves P1" }], "<b>Conclusion.</b> One report gave a trace, a record, counts and a verdict from a person. The price is more data to store and to guard."],
        ]);
    },
};

VIZ["fd15-q1-slow"] = {
    title: "20 night-shift reports, two ways to sum them up",
    legend: [["lg-done", "within 30 s"], ["lg-out", "over 30 s"], ["lg-act", "the figure shown"]],
    options: [
        { value: "avg", label: "1. Average" },
        { value: "share", label: "2. Share within 30 s" },
    ],
    build(opt = "avg") {
        const draw = ([shown, label, value, s = "is-act"]) => stackHTML(
            chipsHTML(Array.from({ length: 20 }, (_, i) => (i < 18 ? "5 s" : "48 s")),
                Object.fromEntries(Array.from({ length: shown }, (_, i) => [i, i < 18 ? "is-done" : "is-out"]))),
            rowHTML(label, [{ t: value, c: s }]));
        return playSteps(draw, opt === "avg" ? [
            [[0, "dashboard", "waiting"], "20 reports came in during half a night shift."],
            [[9, "sum", "9 × 5 = 45 s"], "Add the times as they come in."],
            [[18, "sum", "90 s"], "18 reports took 5 seconds each: <code>90</code> seconds."],
            [[20, "sum", "90 + 96 = 186 s"], "The last two took 48 seconds each."],
            [[20, "average", "186 / 20 = 9.3 s"], "Divide by 20. No single report took this long."],
            [[20, "dashboard", "9.3 s: green", "is-done"], "<b>Conclusion.</b> The average is green while two dispatcher waits broke the 30-second promise. Simple to compute, blind to the slow ones."],
        ] : [
            [[0, "dashboard", "waiting"], "Same 20 reports."],
            [[9, "good", "9 of 9"], "Ask of each one: was the proposal there within 30 seconds?"],
            [[18, "good", "18 of 18"], "The first 18 pass."],
            [[20, "good", "18 of 20", "is-out"], "The two at 48 seconds fail."],
            [[20, "share", "90% (target 99.5%)", "is-out"], "The share is far below the target."],
            [[20, "p95", "48 s", "is-out"], "The 95th percentile is the 19th of the sorted times: <code>48</code> s."],
            [[20, "next step", "open 2 traces"], "<b>Conclusion.</b> Sam is right, and the dashboard now says so. A share says how often, and the traces must say why."],
        ]);
    },
};

VIZ["fd15-q2-cache"] = {
    title: "A timestamp at the top of the prompt",
    legend: [["lg-done", "read from cache"], ["lg-out", "written again"], ["lg-act", "sent as input"]],
    options: [
        { value: "broken", label: "Timestamp first (after release)" },
        { value: "fixed", label: "Timestamp after the cache point" },
    ],
    build(opt = "broken") {
        const draw = ([call, a, b, cost]) => stackHTML(
            rowHTML("call", [{ t: call, c: "is-cmp" }]),
            rowHTML("prompt", a.map(([t, c]) => ({ t, c }))),
            rowHTML("tokens", [{ t: b, c: "" }]),
            rowHTML("cost", [{ t: cost, c: "" }]));
        const P = "rules + tools 4,500", R = "report 1,500";
        return playSteps(draw, opt === "broken" ? [
            [["none yet", [["time 02:10", "is-act"], [P, ""], [R, ""]], "nothing sent", "$0"], "The release put the time in front of the instructions."],
            [["1 at 02:10", [["time 02:10", "is-act"], [P, "is-out"], [R, "is-act"]], "write 4,500", "$0.01825"], "Call 1 writes the prefix to the cache."],
            [["2 at 02:11", [["time 02:11", "is-act"], [P, ""], [R, ""]], "compare from the start", "$0.01825 so far"], "The next call starts with a different time. The start no longer matches."],
            [["2 at 02:11", [["time 02:11", "is-act"], [P, "is-out"], [R, "is-act"]], "read 0, write 4,500", "$0.0365 so far"], "So nothing is read, and the same rules are written again."],
            [["3 at 02:12", [["time 02:12", "is-act"], [P, "is-out"], [R, "is-act"]], "read 0, write 4,500", "$0.05475 so far"], "Every call repeats this."],
            [["1,900 a week", [["time", "is-act"], [P, "is-out"], [R, "is-act"]], "read share 0", "$34.68 a week"], "<b>Conclusion.</b> One changing value before the cache point makes every call pay the write price, more than with no cache at all."],
        ] : [
            [["none yet", [[P, ""], ["time + " + R, ""]], "nothing sent", "$0"], "The fix: stable rules first, the time with the report."],
            [["1 at 02:10", [[P, "is-out"], ["time + " + R, "is-act"]], "write 4,500", "$0.01825"], "Call 1 writes the prefix once."],
            [["2 at 02:11", [[P, "is-cmp"], ["time + " + R, ""]], "compare from the start", "$0.01825 so far"], "The next call starts with exactly the same text."],
            [["2 at 02:11", [[P, "is-done"], ["time + " + R, "is-act"]], "read 4,500", "$0.0257 so far"], "The prefix is read: this call costs <code>$0.00745</code>."],
            [["3 at 02:12", [[P, "is-done"], ["time + " + R, "is-act"]], "read 4,500", "$0.03315 so far"], "Each use keeps the cache alive for 5 more minutes."],
            [["1,900 a week", [[P, "is-done"], ["time + " + R, "is-act"]], "read share 0.75", "about $14.16 a week"], "<b>Conclusion.</b> The stable part is read from the cache. The figure leaves out writes, which quiet hours will add."],
        ]);
    },
};
    }

    /* ==== Topic 16 */
    {
VIZ["fd16-transfer"] = {
    title: "Passing the lead to Lukas Brandt",
    legend: [["lg-act", "leads now"], ["lg-cmp", "watches or backs up"], ["lg-done", "proven by doing"]],
    build() {
        const draw = ({ when, you, luk, proven }) => stackHTML(
            rowHTML("when", [{ t: when, c: "is-cmp" }]),
            rowHTML("you", [{ t: you[0], c: you[1] }]),
            rowHTML("Lukas", [{ t: luk[0], c: luk[1] }]),
            rowHTML("Lukas did", proven.length ? proven.map((t) => ({ t, c: "is-done" })) : [{ t: "nothing yet", c: "is-ghost" }]));
        const all = ["evals", "deploy", "rollback", "switch off"];
        return playSteps(draw, [
            [{ when: "week 1", you: ["builds", "is-act"], luk: ["owns WorkTrack exports", ""], proven: [] }, "At the start only Kestrel can run the assistant. Lukas knows the exports, not the system."],
            [{ when: "weeks 3–8", you: ["builds", "is-act"], luk: ["reviews, runs evals", "is-act"], proven: ["evals"] }, "They build together. Lukas runs the golden set himself and reads the failed cases."],
            [{ when: "week 9", you: ["deploys", "is-act"], luk: ["watches", "is-cmp"], proven: ["evals"] }, "You deploy into the utility's AWS account. Lukas watches and writes down each step."],
            [{ when: "week 10", you: ["watches", "is-cmp"], luk: ["deploys", "is-act"], proven: ["evals", "deploy"] }, "Now he deploys and you watch. A missing access right shows up today, not in a fault."],
            [{ when: "week 11", you: ["takes the alerts", "is-act"], luk: ["shadows: copy of alerts", "is-cmp"], proven: ["evals", "deploy"] }, "North district goes live. Lukas sees every alert but carries no responsibility yet."],
            [{ when: "week 12", you: ["silent unless asked", "is-cmp"], luk: ["takes the alerts", "is-act"], proven: ["evals", "deploy"] }, "All four districts. The lead swaps: Lukas answers, you sit beside him."],
            [{ when: "week 12", you: ["silent unless asked", "is-cmp"], luk: ["drill: undo and switch off", "is-act"], proven: all }, "He rolls back a release and switches proposals off, then on again."],
            [{ when: "after", you: ["backup, end date agreed", "is-cmp"], luk: ["owner", "is-done"], proven: all }, "<b>Conclusion.</b> Lukas owns it because he has done each step, not read about it. The price: pilot time, and a backup period for you."],
        ]);
    },
};

VIZ["fd16-q1-drift"] = {
    title: "A new material code arrives",
    legend: [["lg-act", "being loaded"], ["lg-done", "stored correctly"], ["lg-out", "lost or alerting"]],
    options: [
        { value: "blank", label: "1. Turn the unknown into a blank" },
        { value: "keep", label: "2. Keep the raw code and count it" },
    ],
    build(opt = "blank") {
        const draw = ({ row = "", rs = "", stored = [], count = "", cs = "", owner = "sees: all green", os = "" }) => stackHTML(
            rowHTML("export row", row ? [{ t: row, c: rs }] : [{ t: "waiting", c: "is-ghost" }]),
            rowHTML("stored", stored.length ? stored : [{ t: "empty", c: "is-ghost" }]),
            rowHTML("unknown", [{ t: count || (opt === "keep" ? "0 unknown" : "no counter"), c: count ? cs : "is-ghost" }]),
            rowHTML("Lukas", [{ t: owner, c: os }]));
        const first = { t: "0417: cast iron", c: "is-done" };
        const start = [
            [{}, "The loader knows <code>CI</code>, <code>DI</code> and <code>PE</code>. The nightly export is about to be read."],
            [{ row: "0417: CI", rs: "is-act" }, "<code>MAIN-N-0417</code> carries <code>CI</code>. The loader finds it in its table."],
            [{ stored: [first] }, "It is stored as cast iron."],
            [{ row: "0418: PVC", rs: "is-act", stored: [first] }, "<code>MAIN-N-0418</code> now carries <code>PVC</code>, a code the table does not have."],
        ];
        const blank = [
            [{ row: "0418: PVC", rs: "is-out", stored: [first, { t: "0418: (blank)", c: "is-out" }] }, "The loader writes an empty value. The code <code>PVC</code> is thrown away."],
            [{ stored: [first, { t: "0418: (blank)", c: "is-out" }], owner: "sees: job succeeded", os: "is-done" }, "The job ends without an error, so the dashboard stays green."],
            [{ stored: [first, { t: "0418: (blank)", c: "is-out" }], owner: "hears it from a dispatcher", os: "is-out" }, "<b>Conclusion.</b> The loss is found late, by a person, if at all. The job never stopped, and that was the whole gain."],
        ];
        const keep = [
            [{ row: "0418: PVC", rs: "is-cmp", stored: [first, { t: "0418: unknown code PVC", c: "is-cmp" }], count: "PVC: 1", cs: "is-act" }, "The raw code is kept and the counter for <code>PVC</code> goes up to <code>1</code>."],
            [{ stored: [first, { t: "0418: unknown code PVC", c: "is-cmp" }], count: "PVC: 1", cs: "is-out", owner: "gets alert unknown-code", os: "is-act" }, "One unknown value is enough. Lukas gets an alert the same morning."],
            [{ stored: [first, { t: "0418: PVC pipe", c: "is-done" }], count: "PVC: 0", cs: "is-done", owner: "confirms, adds the code", os: "is-done" }, "<b>Conclusion.</b> The meaning is confirmed and the table extended. Nothing was lost, at the price of an alert somebody must answer."],
        ];
        return playSteps(draw, [...start, ...(opt === "keep" ? keep : blank)]);
    },
};

VIZ["fd16-q2-retire"] = {
    title: "Replacing a model that is in Legacy",
    legend: [["lg-act", "current step"], ["lg-done", "passed or live"], ["lg-out", "failed or gone"]],
    options: [
        { value: "swap", label: "1. Change the ID on the last day" },
        { value: "release", label: "2. Treat it as a release" },
    ],
    build(opt = "swap") {
        const N = {
            old: { x: 20, y: 150, w: 150, h: 46, label: "old model" }, eval: { x: 250, y: 40, w: 170, h: 46, label: "golden set" },
            north: { x: 500, y: 40, w: 160, h: 46, label: "North district" }, desk: { x: 500, y: 150, w: 160, h: 46, label: "all districts" },
            nu: { x: 20, y: 40, w: 150, h: 46, label: "new model" },
        };
        const E = [{ a: "nu", b: "eval" }, { a: "eval", b: "north" }, { a: "north", b: "desk" }, { a: "old", b: "desk" }, { a: "nu", b: "desk" }];
        const draw = ([n, e = {}, sub = {}]) => scene(680, 230, N, E, { n, e: { "nu>eval": "hide", "eval>north": "hide", "north>desk": "hide", "old>desk": "hide", "nu>desk": "hide", ...e }, sub });
        const idle = { eval: "n-ghost", north: "n-ghost", nu: "n-ghost" };
        const start = [
            [[{ ...idle, old: "n-done", desk: "n-done" }, { "old>desk": "e-done" }, { old: "Active" }], "The old model serves all four districts."],
            [[{ ...idle, old: "n-act", desk: "n-done" }, { "old>desk": "e-done" }, { old: "Legacy, EOL date set" }], "It moves to Legacy. There is now a date after which requests fail."],
        ];
        const swap = [
            [[{ ...idle, old: "n-cmp", desk: "n-done" }, { "old>desk": "e-done" }, { old: "weeks pass" }], "The change looks like one line, so it waits."],
            [[{ ...idle, old: "n-out", desk: "n-cmp" }, {}, { old: "end of life" }], "The date arrives. Calls to the old model now fail."],
            [[{ ...idle, old: "n-out", nu: "n-act", desk: "n-act" }, { "nu>desk": "e-act" }, { old: "end of life", nu: "never tested" }], "The new ID goes straight to every dispatcher."],
            [[{ ...idle, old: "n-out", nu: "n-out", desk: "n-out" }, { "nu>desk": "e-act" }, { old: "end of life", nu: "never tested", desk: "nothing to fall back on" }], "<b>Conclusion.</b> A missed P1 or a rejected request is now found on live reports, and the way back is gone."],
        ];
        const release = [
            [[{ old: "n-done", nu: "n-act", eval: "n-act", north: "n-ghost", desk: "n-done" }, { "old>desk": "e-done", "nu>eval": "e-act" }, { eval: "A: 193, P1 7 of 8" }], "Candidate A scores <code>193</code> of 200 but misses a P1. It fails the bar."],
            [[{ old: "n-done", nu: "n-act", eval: "n-done", north: "n-ghost", desk: "n-done" }, { "old>desk": "e-done", "nu>eval": "e-done" }, { eval: "B: 190, P1 8 of 8", nu: "candidate B" }], "Candidate B scores <code>190</code> with <code>8</code> of 8 P1. It passes."],
            [[{ old: "n-done", nu: "n-done", eval: "n-done", north: "n-act", desk: "n-done" }, { "old>desk": "e-done", "eval>north": "e-act" }, { eval: "B passed", nu: "candidate B" }], "B goes to North first. The old model still serves the others and stays the way back."],
            [[{ old: "n-ghost", nu: "n-done", eval: "n-done", north: "n-done", desk: "n-done" }, { "north>desk": "e-done" }, { eval: "B passed", nu: "candidate B", old: "kept until no longer needed" }], "<b>Conclusion.</b> B reaches all districts before the date, with a tested way back. The price is eval runs and a slower rollout."],
        ];
        return playSteps(draw, [...start, ...(opt === "release" ? release : swap)]);
    },
};
    }

    /* ==== Topic 18 */
    {
/* One year of the account: the €600,000 licence split into platform, field effort and what is left */
const account18 = ({ fee = 600, plat = 0, weeks = 0, pill, k = "n-done" }) => {
    const x = 40, f = 1, field = weeks * 4, left = fee - plat - field;
    const parts = [capHTML(x, 26, "licence for one year, in thousands of euros", "start"),
        boxHTML(x, 36, fee * f, 40, `revenue ${fee}k`, "n-cmp")];
    if (plat) parts.push(boxHTML(x, 100, plat * f, 40, `platform ${plat}k`, "n-idle"));
    if (field) parts.push(boxHTML(x + plat * f, 100, field * f, 40, field < 100 ? `${field}k` : `field ${field}k`, "n-act"));
    if (plat) parts.push(boxHTML(x + (plat + field) * f, 100, left * f, 40, `left ${left}k`, k));
    if (weeks) parts.push(capHTML(x, 162, `${weeks} person-weeks of field effort`, "start"));
    if (pill) parts.push(headlineHTML(340, 196, pill));
    return svgHTML(680, 214, parts);
};

VIZ["fd18-account"] = {
    title: "The same licence with less and less field effort",
    legend: [["lg-cmp", "revenue"], ["lg-act", "field effort"], ["lg-done", "gross profit"], ["lg-out", "weak margin"]],
    build() {
        return playSteps(account18, [
            [{}, "The utility converts. The licence brings in <code>€600,000</code> a year."],
            [{ plat: 120, pill: "before field work: 80%" }, "Platform and support take an assumed <code>20%</code>. With no field work the margin would be 80%."],
            [{ plat: 120, weeks: 96, pill: "margin 16%", k: "n-out" }, "Two people stay all year: <code>96</code> person-weeks. The margin is <code>16%</code>."],
            [{ plat: 120, weeks: 48, pill: "margin 48%" }, "One person stays: <code>48</code> person-weeks, a margin of <code>48%</code>."],
            [{ plat: 120, weeks: 30, pill: "margin 60%" }, "<code>30</code> person-weeks is the most the account can take and still reach 60%."],
            [{ plat: 120, weeks: 24, pill: "margin 64%" }, "Half of one person: <code>24</code> person-weeks, <code>64%</code>. Lukas now runs the daily work."],
            [{ plat: 120, weeks: 12, pill: "margin 72%" }, "A quarter of one person: <code>12</code> person-weeks, <code>72%</code>."],
            [{ plat: 120, weeks: 12, pill: "72% only if the work moved into the product and to Lukas" }, "<b>Conclusion.</b> The price did not change, the field effort did. The cost of that is real work on reuse and handover."],
        ]);
    },
};

VIZ["fd18-q1-slip"] = {
    title: "The pilot slips and the fee does not move",
    legend: [["lg-done", "money in"], ["lg-act", "cost"], ["lg-out", "loss"]],
    options: [
        { value: "model", label: "1. Subtract the model bill" },
        { value: "people", label: "2. Count the person-weeks" },
    ],
    build(opt = "model") {
        const draw = ({ week, cost, result, k = "is-done", costLabel }) => stackHTML(
            rowHTML("week", [{ t: week, c: "is-cmp" }]),
            rowHTML("fee", [{ t: "€180,000", c: "is-done" }]),
            rowHTML(costLabel, cost.map((c) => ({ t: c, c: "is-act" }))),
            rowHTML("result", [{ t: result, c: k }]));
        const model = [
            [{ week: "1", costLabel: "model", cost: ["$30"], result: "looks fine" }, "Week 1: the model bill at full volume would be about <code>$30</code> a week."],
            [{ week: "4", costLabel: "model", cost: ["$122"], result: "looks fine" }, "Week 4: four weeks of it are about <code>$122</code>."],
            [{ week: "8", costLabel: "model", cost: ["$243"], result: "99.9%" }, "Week 8: still almost nothing against the fee."],
            [{ week: "12", costLabel: "model", cost: ["$365"], result: "99.8%" }, "Week 12: the sheet reports a margin of <code>99.8%</code>."],
            [{ week: "20", costLabel: "model", cost: ["$608"], result: "99.7%" }, "The pilot slips to week 20 and the sheet barely changes."],
            [{ week: "20", costLabel: "model", cost: ["$608", "people: not counted"], result: "wrong answer", k: "is-out" }, "<b>Conclusion.</b> A margin that ignores the team cannot see a slip, so nobody raises it in time."],
        ];
        const P = "platform €36k";
        const people = [
            [{ week: "0", costLabel: "cost", cost: [P], result: "€144,000 to spend" }, "Platform and support take <code>€36,000</code>. <code>€144,000</code> is left to pay the team."],
            [{ week: "6", costLabel: "cost", cost: [P, "team €48k"], result: "on plan" }, "Week 6: two people have used <code>€48,000</code>. Lukas warns of a slip."],
            [{ week: "12", costLabel: "cost", cost: [P, "team €96k"], result: "+€48,000 = 26.7%" }, "Finishing on time leaves <code>€48,000</code>."],
            [{ week: "14", costLabel: "cost", cost: [P, "team €112k"], result: "+€32,000 = 17.8%" }, "Each extra week costs <code>€8,000</code>."],
            [{ week: "18", costLabel: "cost", cost: [P, "team €144k"], result: "€0 = 0%", k: "is-cmp" }, "Week 18 is the break-even point."],
            [{ week: "20", costLabel: "cost", cost: [P, "team €160k"], result: "−€16,000 = −8.9%", k: "is-out" }, "Week 20: the pilot loses money."],
            [{ week: "6", costLabel: "action", cost: ["tell Tom now", "ask for a review date"], result: "slip still avoidable", k: "is-cmp" }, "<b>Conclusion.</b> Person-weeks show the problem in week 6, while the date can still move. The price is an early, awkward conversation."],
        ];
        return playSteps(draw, opt === "model" ? model : people);
    },
};

VIZ["fd18-q4-pilot"] = {
    title: "A free partnership and a paid pilot, week by week",
    legend: [["lg-act", "happening now"], ["lg-done", "secured"], ["lg-out", "money or time lost"]],
    options: [
        { value: "free", label: "1. Free design partnership" },
        { value: "paid", label: "2. Paid, bounded pilot" },
    ],
    build(opt = "free") {
        const draw = ({ when, event, k = "is-act", spent, money, m = "is-out" }) => stackHTML(
            rowHTML("when", [{ t: when, c: "is-cmp" }]),
            rowHTML("event", [{ t: event, c: k }]),
            rowHTML("spent", [{ t: spent, c: spent === "€0" ? "" : "is-act" }]),
            rowHTML("balance", [{ t: money, c: m }]));
        const free = [
            [{ when: "start", event: "logo offered, no fee", spent: "€0", money: "€0", m: "" }, "The utility offers its logo, its data and weekly meetings."],
            [{ when: "week 4", event: "wish list: 6 items", spent: "€44k", money: "−€44,000" }, "Four weeks in, at about <code>€11,000</code> a week, requests arrive and no measure is agreed."],
            [{ when: "week 12", event: "experts too busy", spent: "€132k", money: "−€132,000" }, "After 12 weeks Kestrel has spent <code>€132,000</code>."],
            [{ when: "week 18", event: "wish list: 20 items", spent: "€198k", money: "−€198,000" }, "Nobody on their side has to decide anything, so nobody does."],
            [{ when: "week 26", event: "asks for more time", spent: "€286k", money: "−€286,000" }, "Six months in, the request is for another round."],
            [{ when: "week 26", event: "no contract, no date", k: "is-out", spent: "€286k", money: "−€286,000" }, "<b>Conclusion.</b> A free trial with no decision day has no natural end, and the vendor pays for all of it."],
        ];
        const paid = [
            [{ when: "start", event: "value equation agreed", spent: "€0", money: "€0", m: "" }, "Before any work: what result is worth how much."],
            [{ when: "start", event: "fee €180,000 signed", k: "is-done", spent: "€0", money: "€0", m: "" }, "A fee, named experts with hours, and the licence price on the table."],
            [{ when: "start", event: "results meeting: week 12", k: "is-done", spent: "€0", money: "€0", m: "" }, "The decision day is in the calendar before the pilot begins."],
            [{ when: "week 4", event: "test on past reports", spent: "€44k", money: "cost so far €44k", m: "is-cmp" }, "The first measurement uses real past data."],
            [{ when: "week 12", event: "measures presented", spent: "€132k", money: "+€48,000", m: "is-done" }, "The meeting happens. The pilot itself has earned <code>€48,000</code>."],
            [{ when: "week 12", event: "yes or no, today", k: "is-done", spent: "€132k", money: "+€48,000 either way", m: "is-done" }, "<b>Conclusion.</b> A paid, dated pilot ends with an answer. The price: some customers will refuse to start."],
        ];
        return playSteps(draw, opt === "free" ? free : paid);
    },
};

VIZ["fd18-q5-effort"] = {
    title: "Field effort per quarter, two policies",
    legend: [["lg-act", "this quarter"], ["lg-done", "healthy"], ["lg-out", "weak margin"]],
    options: [
        { value: "yes", label: "1. Keep saying yes" },
        { value: "split", label: "2. Split the work, set a rule" },
    ],
    build(opt = "yes") {
        const draw = ({ values, k = "is-act", rate, action }) => stackHTML(
            barsHTML(values, { [values.length - 1]: k }),
            rowHTML("as a year", [{ t: rate, c: k }]),
            rowHTML("action", [{ t: action, c: "is-cmp" }]));
        const yes = [
            [{ values: [24], rate: "96 pw, margin 16%", action: "pilot team stays on" }, "Quarter 1: <code>24</code> person-weeks."],
            [{ values: [24, 24], rate: "96 pw, margin 16%", action: "night-shift screen" }, "Quarter 2: Sam's screen is added for this customer only."],
            [{ values: [24, 24, 24], rate: "96 pw, margin 16%", action: "weekly export" }, "Quarter 3: the effort has not fallen."],
            [{ values: [24, 24, 24, 24], rate: "96 pw, margin 16%", action: "more small requests" }, "Quarter 4: the same again."],
            [{ values: [24, 24, 24, 24, 24], rate: "96 pw, margin 16%", action: "upkeep of old extras" }, "Year 2 starts, now with upkeep of everything added before."],
            [{ values: [24, 24, 24, 24, 24, 24], k: "is-out", rate: "96 pw, margin 16%", action: "a private fork" }, "<b>Conclusion.</b> Each yes was small. Together they turned a licence into a staffing contract at <code>16%</code>."],
        ];
        const split = [
            [{ values: [24], rate: "96 pw, margin 16%", action: "log hours in 3 piles" }, "Quarter 1: <code>24</code> person-weeks, with every hour labelled."],
            [{ values: [24, 24, 24], rate: "96 pw, margin 16%", action: "read the three piles" }, "By month nine there are three piles: reusable, configuration and upkeep."],
            [{ values: [24, 24, 24, 18], rate: "72 pw, margin 32%", action: "wording to config" }, "The plan for quarter 4: district names and priority wording become configuration."],
            [{ values: [24, 24, 24, 18, 12], rate: "48 pw, margin 48%", action: "upkeep to Lukas" }, "Next, Lukas takes over upkeep with runbooks and evals."],
            [{ values: [24, 24, 24, 18, 12, 6], k: "is-done", rate: "24 pw, margin 64%", action: "reusable to product" }, "Reusable parts move into the product. The target is <code>6</code> a quarter."],
            [{ values: [24, 24, 24, 18, 12, 6, 6], k: "is-done", rate: "24 pw, margin 64%", action: "new problem? new case" }, "<b>Conclusion.</b> Effort falls when each request is sorted before it is built. The price: some requests get a no."],
        ];
        return playSteps(draw, opt === "yes" ? yes : split);
    },
};
    }

    /* ==== Topic 19 */
    {
VIZ["fd19-request"] = {
    title: "“Can it send the crew itself for a P1?”",
    legend: [["lg-act", "being asked"], ["lg-done", "answered and recorded"], ["lg-cmp", "waiting for answers"]],
    build() {
        const nodes = {
            tom: { x: 20, y: 40, w: 150, h: 48, label: "Tom Reiner" },
            you: { x: 270, y: 40, w: 150, h: 48, label: "You" },
            ines: { x: 520, y: 20, w: 160, h: 48, label: "Ines Carvalho" },
            priya: { x: 520, y: 100, w: 160, h: 48, label: "Priya Nair" },
            log: { x: 270, y: 180, w: 150, h: 48, label: "Decision log" },
        };
        const edges = [{ a: "tom", b: "you" }, { a: "you", b: "ines" }, { a: "you", b: "priya" }, { a: "you", b: "log" }];
        const draw = ({ n, e = {}, sub = {}, cap }) => scene(700, 270, nodes, edges, {
            n, e, sub, caps: [[350, 260, cap]],
        });
        return playSteps(draw, [
            [{ n: { tom: "n-act" }, sub: { tom: "asks" }, cap: "a request arrives in week 7" }, "Tom asks whether the assistant can send the crew itself when a report is <code>P1</code>. It would save minutes."],
            [{ n: { you: "n-act", tom: "n-cmp" }, e: { "tom>you": "e-act" }, sub: { you: "checks scope" }, cap: "pilot rule: never dispatches on its own" }, "Do not say yes or no in the corridor. The pilot rule is that the assistant never dispatches a crew on its own."],
            [{ n: { ines: "n-act", you: "n-cmp" }, e: { "you>ines": "e-act" }, sub: { ines: "desk view" }, cap: "what happens on the desk today?" }, "Ask Ines. An open <code>P1</code> draft already raises an alert on the desk."],
            [{ n: { priya: "n-act", you: "n-cmp", ines: "n-done" }, e: { "you>priya": "e-act", "you>ines": "e-done" }, sub: { ines: "alert exists", priya: "security view" }, cap: "what would the system need to write?" }, "Ask Priya. Auto-dispatch is a new action with no person in between, so it needs a new review."],
            [{ n: { tom: "n-act", you: "n-cmp", ines: "n-done", priya: "n-done" }, e: { "tom>you": "e-act", "you>ines": "e-done", "you>priya": "e-done" }, sub: { ines: "alert exists", priya: "new review", tom: "decides" }, cap: "options and costs go to one owner" }, "Take both answers to Tom with the options. He is the one who decides."],
            [{ n: { tom: "n-done", you: "n-act", ines: "n-done", priya: "n-done", log: "n-act" }, e: { "you>log": "e-act" }, sub: { tom: "no, not now", log: "D-07 written" }, cap: "decision, reason, rejected, reopen when" }, "Tom says no for the pilot. Write entry <code>D-07</code> with the reason and when to open it again."],
            [{ n: { tom: "n-done", you: "n-done", ines: "n-done", priya: "n-done", log: "n-done" }, e: { "tom>you": "e-done", "you>ines": "e-done", "you>priya": "e-done", "you>log": "e-done" }, sub: { tom: "decided", log: "D-07" }, cap: "everyone hears the same answer" }, "<b>Conclusion.</b> A request goes to the people it touches, one owner decides, and the log keeps the reason. The price is a few days instead of a quick yes."],
        ]);
    },
};

VIZ["fd19-q1-sam"] = {
    title: "Two ways to answer a sceptic",
    legend: [["lg-act", "happening now"], ["lg-done", "answered"], ["lg-out", "stuck"]],
    options: [
        { value: "figure", label: "1. Show the accuracy figure" },
        { value: "cases", label: "2. Ask him to break it" },
    ],
    build(opt = "figure") {
        const draw = ({ say, sam, cases, trust }) => stackHTML(
            rowHTML("you", [{ t: say[0], c: say[1] }]),
            rowHTML("Sam", [{ t: sam[0], c: sam[1] }]),
            rowHTML("cases", cases.length ? cases.map(([t, c]) => ({ t, c })) : [{ t: "none written", c: "is-ghost" }]),
            rowHTML("result", [{ t: trust[0], c: trust[1] }]),
        );
        const figure = [
            [{ say: ["start", ""], sam: ["“I will not use it”", "is-act"], cases: [], trust: ["not using", ""] }, "Week 3. Sam has seen other systems and does not want this one."],
            [{ say: ["“it is 84% right”", "is-act"], sam: ["listens", ""], cases: [], trust: ["not using", ""] }, "You quote the golden set: <code>168</code> of <code>200</code>."],
            [{ say: ["“84%”", ""], sam: ["“wrong 32 times”", "is-act"], cases: [], trust: ["not using", "is-out"] }, "Sam reads the same number the other way: <code>200 - 168 = 32</code> wrong."],
            [{ say: ["explains averages", "is-act"], sam: ["“what about nights?”", "is-cmp"], cases: [], trust: ["not using", "is-out"] }, "A total says nothing about the reports he handles at night."],
            [{ say: ["shows more slides", "is-act"], sam: ["stops listening", "is-out"], cases: [], trust: ["not using", "is-out"] }, "More argument gives him nothing he can test."],
            [{ say: ["gives up", "is-out"], sam: ["unchanged", "is-out"], cases: [], trust: ["adoption blocked", "is-out"] }, "<b>Conclusion.</b> A score does not answer a doubt. You lost a meeting and learned no rule."],
        ];
        const cases = [
            [{ say: ["start", ""], sam: ["“I will not use it”", "is-act"], cases: [], trust: ["not using", ""] }, "Week 3. The same doubt."],
            [{ say: ["“where is it wrong?”", "is-act"], sam: ["reads real reports", ""], cases: [], trust: ["not using", ""] }, "Sit with him at night. Show past reports with the proposed priority, reasons and sources."],
            [{ say: ["writes it down", "is-act"], sam: ["“that one is P1”", "is-act"], cases: [["case A", "is-act"]], trust: ["testing it", "is-cmp"] }, "He finds a wrong one and says why. The labels <code>case A</code> and <code>case B</code> are only illustrations."],
            [{ say: ["records reason", ""], sam: ["finds another", "is-act"], cases: [["case A", "is-cmp"], ["case B", "is-act"]], trust: ["testing it", "is-cmp"] }, "Each objection becomes a case with the answer he expects."],
            [{ say: ["shows run", "is-act"], sam: ["checks it", ""], cases: [["case A fixed", "is-done"], ["case B open", "is-out"]], trust: ["testing it", "is-cmp"] }, "Next week you show both results, including the one that still fails."],
            [{ say: ["“you decide”", "is-act"], sam: ["edits drafts", "is-done"], cases: [["case A fixed", "is-done"], ["case B dated", "is-cmp"]], trust: ["trying it", "is-done"] }, "<b>Conclusion.</b> He tests it himself and keeps the final say. The price is his weekly hours and yours, and he may still say no."],
        ];
        return playSteps(draw, opt === "figure" ? figure : cases);
    },
};

VIZ["fd19-q2-note"] = {
    title: "What Tom believes after your week 6 note",
    legend: [["lg-act", "this week"], ["lg-done", "true picture"], ["lg-out", "surprise"]],
    options: [
        { value: "gain", label: "1. Lead with the gain" },
        { value: "bar", label: "2. Lead with the state" },
    ],
    build(opt = "gain") {
        const draw = ({ week, first, tom, act }) => stackHTML(
            rowHTML("week", [{ t: week, c: "is-cmp" }]),
            rowHTML("first line", [{ t: first[0], c: first[1] }]),
            rowHTML("Tom thinks", [{ t: tom[0], c: tom[1] }]),
            rowHTML("action", [{ t: act[0], c: act[1] }]),
        );
        const gain = [
            [{ week: "week 6", first: ["not sent yet", "is-ghost"], tom: ["no news", ""], act: ["score: 181 of 200", "is-act"] }, "Version 2 scores <code>181</code>. One P1 case that passed before now fails."],
            [{ week: "week 6", first: ["84% up to 90.5%", "is-act"], tom: ["no news", ""], act: ["note sent", ""] }, "The first line is the gain."],
            [{ week: "week 6", first: ["84% up to 90.5%", ""], tom: ["release is close", "is-act"], act: ["no options asked", ""] }, "Tom believes the release is nearly ready."],
            [{ week: "week 8", first: ["84% up to 90.5%", ""], tom: ["release is close", ""], act: ["P1 still failing", "is-out"] }, "Suppose the case is still failing two weeks later."],
            [{ week: "week 10", first: ["84% up to 90.5%", ""], tom: ["“you knew?”", "is-out"], act: ["bar is 8 of 8 P1", "is-out"] }, "At the go-live check, the failed P1 blocks release."],
            [{ week: "week 10", first: ["misleading", "is-out"], tom: ["doubts every note", "is-out"], act: ["no time left", "is-out"] }, "<b>Conclusion.</b> True words in the wrong order misled him. You lose trust and the weeks in which he could have helped."],
        ];
        const bar = [
            [{ week: "week 6", first: ["not sent yet", "is-ghost"], tom: ["no news", ""], act: ["score: 181 of 200", "is-act"] }, "The same result."],
            [{ week: "week 6", first: ["AT RISK: P1 fails", "is-act"], tom: ["no news", ""], act: ["note sent", ""] }, "The first line is the state: not releasable yet."],
            [{ week: "week 6", first: ["AT RISK: P1 fails", ""], tom: ["9 short, one P1", "is-done"], act: ["owner: you", "is-act"] }, "He sees <code>181</code> against <code>190</code> and <code>7</code> of <code>8</code> P1."],
            [{ week: "week 6", first: ["AT RISK: P1 fails", ""], tom: ["knows the plan", "is-done"], act: ["news on Friday", "is-act"] }, "He also sees what happens next and when."],
            [{ week: "week 7", first: ["cause and next step", "is-act"], tom: ["can still help", "is-done"], act: ["fix under test", "is-cmp"] }, "You keep the date you promised, also if the fix is not ready."],
            [{ week: "week 10", first: ["state is known", "is-done"], tom: ["no surprise", "is-done"], act: ["decide on evidence", "is-done"] }, "<b>Conclusion.</b> Bad news in week 6 buys four weeks to act. The price is an uncomfortable note."],
        ];
        return playSteps(draw, opt === "gain" ? gain : bar);
    },
};

VIZ["fd19-q3-go"] = {
    title: "Deciding go-live at the end of week 10",
    legend: [["lg-done", "gate met"], ["lg-act", "being checked"], ["lg-out", "not met or stalled"]],
    options: [
        { value: "meet", label: "1. Meet until all agree" },
        { value: "gates", label: "2. One owner, named gates" },
    ],
    build(opt = "meet") {
        const draw = ({ owner, q, sec, ops, out }) => stackHTML(
            rowHTML("owner", [{ t: owner[0], c: owner[1] }]),
            rowHTML("quality", [{ t: "190 of 200, P1 8/8", c: q }]),
            rowHTML("security", [{ t: "transcript retention", c: sec }]),
            rowHTML("operations", [{ t: "who switches off", c: ops }]),
            rowHTML("outcome", [{ t: out[0], c: out[1] }]),
        );
        const meet = [
            [{ owner: ["not named", "is-ghost"], q: "", sec: "", ops: "", out: ["undecided", ""] }, "Suppose three questions are open at the end of week 10, and six people meet."],
            [{ owner: ["not named", "is-ghost"], q: "is-act", sec: "", ops: "", out: ["undecided", ""] }, "Ines argues from the score: start on Monday."],
            [{ owner: ["not named", "is-ghost"], q: "is-done", sec: "is-act", ops: "", out: ["undecided", ""] }, "Priya says retention is not approved. Nobody can weigh that against the score."],
            [{ owner: ["not named", "is-ghost"], q: "is-done", sec: "is-out", ops: "is-act", out: ["undecided", ""] }, "Lukas asks who switches it off. There is no answer."],
            [{ owner: ["not named", "is-ghost"], q: "is-done", sec: "is-out", ops: "is-out", out: ["“see on Monday”", "is-out"] }, "The meeting ends with no decision."],
            [{ owner: ["nobody", "is-out"], q: "is-done", sec: "is-out", ops: "is-out", out: ["slips silently", "is-out"] }, "<b>Conclusion.</b> Without one owner, the date slips and no task has a name on it."],
        ];
        const gates = [
            [{ owner: ["Tom Reiner", "is-cmp"], q: "", sec: "", ops: "", out: ["undecided", ""] }, "Tom was named as owner at the start."],
            [{ owner: ["Tom Reiner", "is-cmp"], q: "is-done", sec: "", ops: "", out: ["undecided", ""] }, "Gate 1 is met: <code>190</code> of <code>200</code> and <code>8</code> of <code>8</code> P1."],
            [{ owner: ["Tom Reiner", "is-cmp"], q: "is-done", sec: "is-out", ops: "", out: ["undecided", ""] }, "Gate 2 is not met. The assistant does not go live until Priya approves."],
            [{ owner: ["Tom Reiner", "is-cmp"], q: "is-done", sec: "is-out", ops: "is-act", out: ["undecided", ""] }, "Gate 3: name the person and agree the rollback rule."],
            [{ owner: ["Tom Reiner", "is-act"], q: "is-done", sec: "is-out", ops: "is-act", out: ["no-go today", "is-act"] }, "Tom records no-go, with the two open items and their owners."],
            [{ owner: ["Tom Reiner", "is-done"], q: "is-done", sec: "is-act", ops: "is-done", out: ["recheck Tuesday", "is-done"] }, "<b>Conclusion.</b> A recorded no with a date keeps control. The price is a go-live a few days later, if Priya approves."],
        ];
        return playSteps(draw, opt === "meet" ? meet : gates);
    },
};
    }

    /* ==== Topic 20 */
    {
VIZ["fd20-path"] = {
    title: "The approval step travels from one desk to many",
    legend: [["lg-act", "happening now"], ["lg-done", "done"], ["lg-cmp", "compared"]],
    build() {
        const draw = ({ field, product, next, at }) => panesHTML([
            { title: "Tarn Valley Water", items: field, empty: "nothing yet" },
            { title: "Product team", items: product, empty: "nothing yet" },
            { title: "Heating company", items: next, empty: "nothing yet" },
        ]) + rowHTML("step", [{ t: at, c: "is-cmp" }]);
        const t = (text, cls = "") => ({ text, cls });
        return playSteps(draw, [
            [{ field: [t("need: a person approves", "is-act")], product: [], next: [], at: "watch the desk" }, "Dispatchers must approve before an order is written. The platform has no such step."],
            [{ field: [t("local approval step", "is-act")], product: [], next: [], at: "gravel road" }, "You build the simplest version that works for this desk."],
            [{ field: [t("local approval step", "is-done")], product: [t("field note", "is-act")], next: [], at: "write it down" }, "You send a field note: what, why, how often, and what is local."],
            [{ field: [t("local approval step", "is-done")], product: [t("field note", "is-cmp")], next: [t("need: a person approves", "is-act")], at: "second case" }, "A heating company asks for the same thing with other level names."],
            [{ field: [t("levels P1 to P4", "is-cmp")], product: [t("joint design", "is-act")], next: [t("levels in other words", "is-cmp")], at: "design together" }, "Field engineers from both sites and the product team compare the two workflows."],
            [{ field: [t("levels P1 to P4", "")], product: [t("approval core + plug-ins", "is-done")], next: [t("levels in other words", "")], at: "paved road" }, "The product gets draft, approve, send once. Names stay in settings."],
            [{ field: [t("levels P1 to P4", "")], product: [t("approval core + plug-ins", "is-done")], next: [t("settings + connector", "is-done")], at: "next customer" }, "The heating company writes settings and a connector, not a new approval step."],
            [{ field: [t("run golden set, then switch", "is-act")], product: [t("approval core + plug-ins", "is-done")], next: [t("settings + connector", "is-done")], at: "move back" }, "Tarn Valley Water upgrades to the shared step after its evals pass."],
            [{ field: [t("old local code deleted", "is-done"), t("settings + connector", "is-done")], product: [t("approval core + plug-ins", "is-done")], next: [t("settings + connector", "is-done")], at: "loop closed" }, "<b>Conclusion.</b> Both run one core. The price was design time and one more upgrade for the first customer."],
        ]);
    },
};

VIZ["fd20-q1-sort"] = {
    title: "Where does each part go?",
    legend: [["lg-act", "being judged"], ["lg-done", "joint design"], ["lg-cmp", "wait, revisit"], ["lg-idle", "stays local"]],
    options: [
        { value: "all", label: "1. Send it all upstream" },
        { value: "split", label: "2. Split, then match to demand" },
    ],
    build(opt = "all") {
        const names = ["approval step", "district permissions", "WorkTrack connector", "rules and golden set"];
        const draw = ({ left, now, core, done = [] }) => panesHTML([
            { title: "Still to judge", items: names.filter((n) => left.includes(n)).map((n) => ({ text: n, cls: n === now ? "is-act" : "" })), empty: "all judged" },
            { title: "Shared product", items: core, empty: "unchanged" },
            { title: "Tarn Valley Water", items: done, empty: "nothing marked" },
        ]);
        const c = (text, cls) => ({ text, cls });
        if (opt === "all") {
            return playSteps(draw, [
                [{ left: names, core: [] }, "Four things are on the list, and one other customer wants approval."],
                [{ left: names.slice(1), core: [c("approval step", "is-done")] }, "The approval step goes in as built."],
                [{ left: names.slice(2), core: [c("approval step", "is-done"), c("four districts", "is-out")] }, "District permissions follow. The product now expects four districts."],
                [{ left: names.slice(3), core: [c("approval step", "is-done"), c("four districts", "is-out"), c("WorkTrack code", "is-out")] }, "WorkTrack code goes in, though no other customer is known to use it."],
                [{ left: [], core: [c("approval step", "is-done"), c("four districts", "is-out"), c("WorkTrack code", "is-out"), c("Tarn rules and records", "is-out")] }, "Tarn Valley Water's rules and records now sit in shared code."],
                [{ left: [], core: [c("approval step", "is-out"), c("four districts", "is-out"), c("WorkTrack code", "is-out"), c("Tarn rules and records", "is-out")] }, "<b>Conclusion.</b> Moving everything makes a product shaped like one customer, and may break a promise about their data."],
            ]);
        }
        const app = c("approve, send once", "is-done");
        return playSteps(draw, [
            [{ left: names, core: [] }, "For each part ask: what is the general shape, and who else needs it today?"],
            [{ left: names, now: names[0], core: [] }, "Approval step: the shape is general, and the heating company wants it."],
            [{ left: names.slice(1), now: names[1], core: [app] }, "It goes to joint design. Next: permissions, with no second case yet."],
            [{ left: names.slice(2), now: names[2], core: [app], done: [c("permissions: wait", "is-cmp")] }, "Permissions are written down. Next: the connector."],
            [{ left: names.slice(3), now: names[3], core: [app], done: [c("permissions: wait", "is-cmp"), c("connector: wait", "is-cmp")] }, "The connector waits, but its look-before-retry pattern goes into a field note."],
            [{ left: [], core: [app], done: [c("permissions: wait", "is-cmp"), c("connector: wait", "is-cmp"), c("rules and golden set", "")] }, "<b>Conclusion.</b> One part moves now, two wait with a date, one stays. The price is that a waiting part may be built twice."],
        ]);
    },
};

VIZ["fd20-q2-fork"] = {
    title: "A timeout fault, fixed with copies or with a core",
    legend: [["lg-act", "changing"], ["lg-done", "safe"], ["lg-out", "still faulty"]],
    options: [
        { value: "copy", label: "1. Copy the repository" },
        { value: "core", label: "2. Shared core" },
    ],
    build(opt = "copy") {
        const nodes = {
            code: { x: 250, y: 20, w: 200, h: 50, label: "Tarn code" },
            tarn: { x: 60, y: 150, w: 200, h: 50, label: "Tarn Valley Water" },
            heat: { x: 440, y: 150, w: 200, h: 50, label: "Heating company" },
        };
        const edges = [{ a: "code", b: "tarn" }, { a: "code", b: "heat" }];
        const draw = ({ n, e = {}, sub = {}, label = {} }) => scene(700, 230, nodes, edges, { n, e, sub, label });
        const hid = { "code>heat": "hide" };
        const copy = [
            [{ n: { heat: "n-ghost" }, e: hid }, "Tarn Valley Water runs the approval step. The heating company is new."],
            [{ n: { heat: "n-act" }, e: { "code>heat": "e-act" }, sub: { heat: "copy taken" } }, "The repository is copied, before last week's fix is merged into it."],
            [{ n: { code: "n-act", heat: "n-idle" }, e: hid, label: { heat: "Heating copy" }, sub: { code: "timeout fix" } }, "The timeout fix is made in Tarn Valley Water's code."],
            [{ n: { code: "n-done", tarn: "n-done" }, e: { ...hid, "code>tarn": "e-done" }, label: { heat: "Heating copy" }, sub: { tarn: "1 order" } }, "Tarn Valley Water is safe. No link carries the fix to the copy."],
            [{ n: { code: "n-done", tarn: "n-done", heat: "n-out" }, e: { ...hid, "code>tarn": "e-done" }, label: { heat: "Heating copy" }, sub: { tarn: "1 order", heat: "retry: 2 orders" } }, "The heating company's send times out and retries. It now has two orders."],
            [{ n: { code: "n-done", tarn: "n-done", heat: "n-out" }, e: { ...hid, "code>tarn": "e-done" }, label: { heat: "Heating copy" }, sub: { heat: "fix by hand, again" } }, "<b>Conclusion.</b> Every fix must be carried to each copy by a person. The copy saved days once and costs hours every time."],
        ];
        const core = [
            [{ n: { heat: "n-ghost" }, e: hid }, "Tarn Valley Water runs the approval step. The heating company is new."],
            [{ n: { code: "n-act" }, e: hid, label: { code: "Approval core" }, sub: { code: "draft, approve, send" } }, "You pull out what both need. Names and systems stay outside."],
            [{ n: { code: "n-done", heat: "n-act" }, e: { "code>heat": "e-act" }, label: { code: "Approval core" }, sub: { heat: "settings + connector" } }, "The heating company adds its settings and its own connector."],
            [{ n: { code: "n-act" }, label: { code: "Approval core" }, sub: { code: "timeout fix, once" } }, "The fix is made once, in the core."],
            [{ n: { code: "n-done", tarn: "n-act", heat: "n-act" }, e: { "code>tarn": "e-act", "code>heat": "e-act" }, label: { code: "Approval core" }, sub: { tarn: "run evals", heat: "run evals" } }, "Each customer takes the new version after its own tests pass."],
            [{ n: { code: "n-done", tarn: "n-done", heat: "n-done" }, e: { "code>tarn": "e-done", "code>heat": "e-done" }, label: { code: "Approval core" }, sub: { tarn: "1 order", heat: "1 order" } }, "<b>Conclusion.</b> One fix protects both. The price: a bad core release can hurt both, so versions are pinned and tested."],
        ];
        return playSteps(draw, opt === "copy" ? copy : core);
    },
};

VIZ["fd20-q3-report"] = {
    title: "Three words for one need",
    legend: [["lg-act", "arriving"], ["lg-cmp", "one case"], ["lg-done", "shared shape"]],
    options: [
        { value: "argue", label: "1. Argue that the customer is important" },
        { value: "cases", label: "2. Bring cases from several customers" },
    ],
    build(opt = "argue") {
        const draw = ({ reports, needs, answer }) => panesHTML([
            { title: "Field reports", items: reports, empty: "none yet" },
            { title: "Needs", items: needs, empty: "none yet" },
        ]) + rowHTML("product", [{ t: answer[0], c: answer[1] }]);
        const t = (text, cls = "") => ({ text, cls });
        const d = "Tarn: district", z = "Heating: zone", p = "Third: depot", x = "Tarn: CSV export";
        const argue = [
            [{ reports: [t(d, "is-act")], needs: [], answer: ["asked", "is-cmp"] }, "You ask for district permissions, with one customer behind the request."],
            [{ reports: [t(d)], needs: [], answer: ["not this quarter", "is-out"] }, "The product team answers that one customer is not enough."],
            [{ reports: [t(d), t("pilot: €180,000", "is-act")], needs: [], answer: ["not this quarter", "is-out"] }, "You add the pilot's price. It is money, not a second case."],
            [{ reports: [t(d), t("pilot: €180,000"), t("licence: €600,000", "is-act")], needs: [], answer: ["pressed", "is-cmp"] }, "You add the yearly licence, which is not yet won."],
            [{ reports: [t(d), t("pilot: €180,000"), t("licence: €600,000")], needs: [t("shared shape: unknown", "is-cmp")], answer: ["a guess", "is-cmp"] }, "Nobody can say which parts of the request another customer would share."],
            [{ reports: [t(d, "is-out"), t("pilot: €180,000"), t("licence: €600,000")], needs: [t("shared shape: unknown", "is-out")], answer: ["4 Tarn groups?", "is-out"] }, "<b>Conclusion.</b> Pressure may win a feature shaped like one customer. It does not show what is general."],
        ];
        const cases = [
            [{ reports: [t(d, "is-act")], needs: [t("district rule: 1", "is-cmp")], answer: ["not this quarter", "is-out"] }, "One request, worded as Tarn Valley Water's need. The answer is no."],
            [{ reports: [t(d), t(z, "is-act")], needs: [t("district rule: 1", "is-cmp"), t("zone rule: 1", "is-cmp")], answer: ["two small asks?", "is-cmp"] }, "A second report uses another word. Filed by name, it looks like a second small ask."],
            [{ reports: [t(d, "is-cmp"), t(z, "is-cmp")], needs: [t("see only own area: 2", "is-act")], answer: ["a pattern?", "is-cmp"] }, "Grouped by what the user must do, the two are one need."],
            [{ reports: [t(d), t(z), t(p, "is-act")], needs: [t("see only own area: 3", "is-act")], answer: ["a pattern", "is-act"] }, "A third customer calls it a depot. The count is now three."],
            [{ reports: [t(d), t(z), t(p), t(x, "is-act")], needs: [t("see only own area: 3", "is-done"), t("legacy export: 1", "is-cmp")], answer: ["a pattern", "is-act"] }, "Not everything groups. The legacy export stays a single case."],
            [{ reports: [t(d, "is-done"), t(z, "is-done"), t(p, "is-done"), t(x)], needs: [t("see only own area: 3", "is-done"), t("legacy export: 1", "")], answer: ["design session", "is-done"] }, "<b>Conclusion.</b> Three cases turn a plea into a design question. The price is the work of collecting and naming them."],
        ];
        return playSteps(draw, opt === "argue" ? argue : cases);
    },
};
    }

    /* ==== Topic 21 */
    {
VIZ["fd21-events"] = {
    title: "Seven events become three measures",
    legend: [["lg-act", "new event"], ["lg-done", "through the assistant"], ["lg-out", "by hand"]],
    build() {
        const draw = ({ ev, done = [], hand = [], time = "–", changed = "–", share = "–", cls = "is-act" }) => stackHTML(
            rowHTML("event", ev.map((t) => ({ t, c: cls }))),
            rowHTML("decided", done.length ? done.map((t) => ({ t, c: "is-done" })) : [{ t: "none yet", c: "is-ghost" }]),
            rowHTML("by hand", hand.length ? hand.map((t) => ({ t, c: "is-out" })) : [{ t: "none yet", c: "is-ghost" }]),
            rowHTML("share", [{ t: share, c: "is-cmp" }]),
            rowHTML("median", [{ t: time, c: "is-cmp" }]),
            rowHTML("changed", [{ t: changed, c: "is-cmp" }]));
        return playSteps(draw, [
            [{ ev: ["log is empty"], cls: "is-ghost" }, "Four reports will arrive. Every step writes one event with the report ID."],
            [{ ev: ["48213 opened", "at 20 s"] }, "A dispatcher opens report <code>FR-48213</code>. The clock starts."],
            [{ ev: ["48213 approved", "at 135 s"], done: ["48213"], time: "115 s", changed: "0 of 1", share: "1 of 1" }, "Approved unchanged after <code>135 - 20 = 115</code> seconds."],
            [{ ev: ["48219 approved", "edited"], done: ["48213", "48219"], time: "115 s, 190 s", changed: "0 of 2", share: "2 of 2" }, "<code>FR-48219</code> took <code>190</code> seconds. The text was edited, the priority stood."],
            [{ ev: ["48226 approved", "priority changed"], done: ["48213", "48219", "48226"], time: "150 s", changed: "1 of 3", share: "3 of 3" }, "The priority of <code>FR-48226</code> was changed. The median of 115, 150 and 190 is <code>150</code>."],
            [{ ev: ["48231 manual"], done: ["48213", "48219", "48226"], hand: ["48231"], time: "150 s", changed: "1 of 3", share: "3 of 4" }, "The nightly match finds an order made by hand. The share drops to <code>3 of 4</code>."],
            [{ ev: ["end of log"], cls: "is-ghost", done: ["48213", "48219", "48226"], hand: ["48231"], time: "150 s", changed: "1 of 3", share: "3 of 4 = 75%" }, "<b>Conclusion.</b> Three measures come from one log, but only if the work outside it is counted too. That needs a nightly match."],
        ]);
    },
};

VIZ["fd21-q1-priority"] = {
    title: "Active users against share of reports",
    legend: [["lg-act", "being read"], ["lg-done", "mostly through it"], ["lg-out", "mostly by hand"]],
    options: [
        { value: "users", label: "1. Count active users" },
        { value: "share", label: "2. Share by priority" },
    ],
    build(opt = "users") {
        const names = ["P1", "P2", "P3", "P4"], pct = [29, 72, 88, 85];
        if (opt === "users") {
            const see = ({ act, hand = "not looked at", s = "" }) => stackHTML(
                rowHTML("active", [{ t: act, c: s }]),
                rowHTML("by hand", [{ t: hand, c: hand === "not looked at" ? "is-ghost" : "is-out" }]));
            return playSteps(see, [
                [{ act: "0 of 14" }, "Count a dispatcher as active after one decision in the week."],
                [{ act: "1 of 14", s: "is-act" }, "The first dispatcher approves one draft and counts."],
                [{ act: "7 of 14", s: "is-act" }, "Half the desk has now decided at least one draft."],
                [{ act: "14 of 14", s: "is-done" }, "Everyone has. The measure is full and cannot rise further."],
                [{ act: "14 of 14", s: "is-cmp" }, "It stays at <code>14 of 14</code> whether a dispatcher decided one draft or a hundred."],
                [{ act: "14 of 14", s: "is-cmp", hand: "342 reports" }, "<b>Conclusion.</b> Active users showed full use while <code>342</code> reports went by hand. It is cheap, and it cannot see the gap."],
            ]);
        }
        const draw = ({ n, at, total = "?" }) => stackHTML(
            rowHTML("active", [{ t: "14 of 14", c: "is-cmp" }]),
            rowHTML("share", names.map((p, i) => ({ t: `${p}: ${i < n ? pct[i] + "%" : "?"}`, c: i === at ? "is-act" : i < n ? (i === 0 ? "is-out" : "is-done") : "" }))),
            rowHTML("all", [{ t: total, c: total === "?" ? "is-ghost" : "is-cmp" }]));
        return playSteps(draw, [
            [{ n: 0 }, "Every dispatcher made at least one decision. The share of each priority is not yet known."],
            [{ n: 1, at: 0 }, "<code>P1</code>: 22 of 76 reports, <code>29%</code>."],
            [{ n: 2, at: 1 }, "<code>P2</code>: 218 of 304, <code>72%</code>."],
            [{ n: 3, at: 2 }, "<code>P3</code>: 836 of 950, <code>88%</code>."],
            [{ n: 4, at: 3 }, "<code>P4</code>: 482 of 570, <code>85%</code>."],
            [{ n: 4, total: "1,558 of 1,900 = 82%" }, "Together: <code>82%</code>. The total is carried by P3 and P4, the large groups."],
            [{ n: 4, at: 0, total: "82%, but P1 only 29%" }, "<b>Conclusion.</b> Active users were full while most P1 reports went by hand. Splitting needs the priority on every order."],
        ]);
    },
};

VIZ["fd21-q2-night"] = {
    title: "Use drops after handover",
    legend: [["lg-act", "looking here"], ["lg-done", "explained"], ["lg-out", "fall"]],
    options: [
        { value: "remind", label: "1. Remind everyone" },
        { value: "slice", label: "2. Check, slice, watch" },
    ],
    build(opt = "remind") {
        const draw = ({ e = "", l = "", n = "", act, night = "197 → 42", total = "82% → 73%" }) => stackHTML(
            rowHTML("desk", [{ t: total, c: "is-cmp" }]),
            rowHTML("early", [{ t: "689 → 680", c: e }]),
            rowHTML("late", [{ t: "672 → 664", c: l }]),
            rowHTML("night", [{ t: night, c: n }]),
            rowHTML("you", [{ t: act, c: "is-act" }]));
        const remind = [
            [{ act: "see the total fall" }, "The desk-wide share fell from <code>82%</code> to <code>73%</code>."],
            [{ e: "is-act", l: "is-act", n: "is-act", act: "message all 14" }, "A reminder goes to all shifts, the two that hardly changed included."],
            [{ e: "is-cmp", l: "is-cmp", n: "is-act", act: "no cause known" }, "Nobody has asked why. The night shift knows its reason and was not heard."],
            [{ n: "is-out", act: "wait a week" }, "You wait for the number to move. Nothing about the cause has changed."],
            [{ n: "is-out", act: "approvals may be forced" }, "If pressed, people may approve without reading. The share would rise and tell you less."],
            [{ e: "is-out", l: "is-out", n: "is-out", act: "trust lost on all shifts" }, "<b>Conclusion.</b> A reminder treats a reason as forgetfulness. It costs trust and finds nothing."],
        ];
        const slice = [
            [{ act: "see the total fall" }, "The desk-wide share fell from <code>82%</code> to <code>73%</code>."],
            [{ act: "check the events" }, "First: do night events still arrive, and did the nightly match change? Say they are sound."],
            [{ e: "is-act", act: "slice by shift" }, "Early: <code>-9</code> reports. Close to unchanged."],
            [{ e: "is-done", l: "is-act", act: "slice by shift" }, "Late: <code>-8</code>. Close to unchanged."],
            [{ e: "is-done", l: "is-done", n: "is-out", act: "slice by shift" }, "Night: <code>-155</code> of the <code>-172</code>. Its share is now <code>15%</code>."],
            [{ e: "is-done", l: "is-done", n: "is-act", night: "sit with Sam", act: "watch a shift" }, "The log says where, not why. Sit a night shift and watch."],
            [{ e: "is-done", l: "is-done", n: "is-done", night: "cause named", act: "fix, then measure again" }, "<b>Conclusion.</b> Slice first, then watch the people in the slice. The price is a night on site before you have an answer."],
        ];
        return playSteps(draw, opt === "remind" ? remind : slice);
    },
};

VIZ["fd21-q4-saving"] = {
    title: "From planned to measured saving",
    legend: [["lg-act", "this step"], ["lg-done", "measured"], ["lg-out", "not achieved"]],
    options: [
        { value: "plan", label: "1. Quote the plan" },
        { value: "measured", label: "2. Measured, with limits" },
    ],
    build(opt = "plan") {
        const draw = ({ bars, s = {} }) => stackHTML(
            rowHTML("hours", [bars[0] === 127 ? "plan" : "estimate", "slower", "by hand"].map((t, i) => ({ t: `${t}: ${bars[i]}`, c: s[i] || "" }))),
            barsHTML(bars.filter((b) => b !== "?"), s));
        const plan = [
            [{ bars: [127, "?", "?"] }, "The plan: 4 minutes on 1,900 reports, about <code>127</code> hours."],
            [{ bars: [127, "?", "?"], s: { 0: "is-act" } }, "You put <code>127</code> in the report without looking at week 12."],
            [{ bars: [127, "?", "?"], s: { 0: "is-cmp" } }, "Tom repeats it to his own managers."],
            [{ bars: [127, 16, "?"], s: { 1: "is-out" } }, "Later the log shows a median of 2.5 minutes, not 2: <code>16</code> hours missing."],
            [{ bars: [127, 16, 20], s: { 2: "is-out" } }, "And 342 reports went by hand: another <code>20</code> hours missing."],
            [{ bars: [127, 16, 20], s: { 0: "is-out", 1: "is-out", 2: "is-out" } }, "<b>Conclusion.</b> The quoted figure was 36 hours too high, and now every other figure is doubted."],
        ];
        const measured = [
            [{ bars: [127, "?", "?"] }, "Start from the promise: about <code>127</code> hours."],
            [{ bars: [127, "?", "?"], s: { 0: "is-act" } }, "The measured median is 2.5 minutes, so each report saves 3.5, not 4."],
            [{ bars: [111, 16, "?"], s: { 0: "is-act", 1: "is-out" } }, "On all 1,900 reports that would be <code>111</code> hours. The slower median costs <code>16</code>."],
            [{ bars: [111, 16, 20], s: { 2: "is-out" } }, "Only 1,558 used the assistant. The 342 by hand cost <code>20</code> more."],
            [{ bars: [91, 16, 20], s: { 0: "is-done", 1: "is-cmp", 2: "is-cmp" } }, "What remains: about <code>91</code> hours, with the two gaps named."],
            [{ bars: [91, 16, 20], s: { 0: "is-done", 1: "is-act", 2: "is-act" } }, "<b>Conclusion.</b> Report 91, say how it was estimated and what closes each gap. The price: a smaller number today."],
        ];
        return playSteps(draw, opt === "plan" ? plan : measured);
    },
};
    }

    /* ==== Topic 22 */
    {
const fd22Pipe = {
    nodes: {
        db: { x: 10, y: 60, w: 118, h: 56, label: "PostgreSQL", sub: "" },
        slot: { x: 158, y: 60, w: 100, h: 56, label: "Slot", sub: "" },
        dbz: { x: 288, y: 60, w: 104, h: 56, label: "Debezium", sub: "" },
        kafka: { x: 422, y: 60, w: 100, h: 56, label: "Kafka", sub: "" },
        con: { x: 566, y: 60, w: 124, h: 56, label: "Consumer", sub: "" },
        copy: { x: 566, y: 190, w: 124, h: 56, label: "Our copy", sub: "" },
    },
    edges: [{ a: "db", b: "slot" }, { a: "slot", b: "dbz" }, { a: "dbz", b: "kafka" }, { a: "kafka", b: "con" }, { a: "con", b: "copy" }],
};

VIZ["fd22-pipeline"] = {
    title: "One status change travels, and the consumer crashes once",
    legend: [["lg-act", "working now"], ["lg-done", "stored"], ["lg-out", "failed"], ["lg-cmp", "skipped repeat"]],
    build() {
        const draw = ({ n = {}, e = {}, sub = {}, cap }) => scene(700, 270, fd22Pipe.nodes, fd22Pipe.edges, { n, e, sub, caps: [[350, 28, cap]] });
        const s = (slot, kafka, con, copy) => ({ slot, kafka, con, copy });
        return playSteps(draw, [
            [{ cap: "WO-2026-118204 is open", sub: s("at 504", "offset 0 next", "committed 0", "open") }, "Order <code>WO-2026-118204</code> is <code>open</code> everywhere. Positions are illustrative."],
            [{ cap: "commit in WorkTrack", n: { db: "n-act" }, sub: { db: "crew assigned", ...s("at 504", "offset 0 next", "committed 0", "open") } }, "A transaction sets the order to <code>crew assigned</code>. It is written to the WAL at position <code>505</code>."],
            [{ cap: "decoded and read", n: { slot: "n-act", dbz: "n-act" }, e: { "db>slot": "e-act", "slot>dbz": "e-act" }, sub: { db: "WAL 505", ...s("sends 505", "offset 0 next", "committed 0", "open") } }, "The output plugin decodes the change, and Debezium receives it through the slot."],
            [{ cap: "stored in the log", n: { kafka: "n-done" }, e: { "dbz>kafka": "e-act" }, sub: s("at 505", "offset 0", "committed 0", "open") }, "Kafka stores the event at offset <code>0</code> of its partition. The slot position can now move on to <code>505</code>."],
            [{ cap: "applied, not yet committed", n: { con: "n-act", copy: "n-done" }, e: { "kafka>con": "e-act", "con>copy": "e-act" }, sub: s("at 505", "offset 0", "committed 0", "crew, lsn 505") }, "The consumer writes the new status and the position <code>505</code> into our copy."],
            [{ cap: "crash before the commit", n: { con: "n-out", copy: "n-done" }, sub: s("at 505", "offset 0", "crashed", "crew, lsn 505") }, "The consumer stops before it commits the offset. Kafka still says: start at <code>0</code>."],
            [{ cap: "same event again", n: { con: "n-act", copy: "n-done" }, e: { "kafka>con": "e-act" }, sub: s("at 505", "offset 0", "committed 0", "crew, lsn 505") }, "A new consumer reads offset <code>0</code> again. This is at-least-once delivery."],
            [{ cap: "505 is not newer than 505", n: { con: "n-cmp", copy: "n-done" }, sub: s("at 505", "offset 0", "skips it", "crew, lsn 505") }, "The event's position is not newer than the stored one, so nothing is written."],
            [{ cap: "offset committed", n: { kafka: "n-done", con: "n-done", copy: "n-done" }, sub: s("at 505", "offset 1 next", "committed 1", "crew, lsn 505") }, "<b>Conclusion.</b> The event arrived twice and counted once. The price is a stored position per row and a check on every write."],
        ]);
    },
};

VIZ["fd22-q1-replay"] = {
    title: "Three events are read twice",
    legend: [["lg-act", "being applied"], ["lg-done", "row stored"], ["lg-out", "wrong"], ["lg-cmp", "skipped"]],
    options: [
        { value: "insert", label: "1. Insert every event" },
        { value: "upsert", label: "2. Upsert with position guard" },
    ],
    build(opt = "insert") {
        const ev = ["b1", "b2", "b3"];
        const draw = ({ at = -1, mark = "is-act", rows, s = [], count, c = "is-done" }) => stackHTML(
            rowHTML("topic", ev.map((k, i) => ({ t: `offset ${i}: ${k}`, c: i === at ? mark : "" }))),
            rowHTML("table", rows.length ? rows.map((t, i) => ({ t, c: s[i] || "is-done" })) : [{ t: "empty", c: "is-ghost" }]),
            rowHTML("bursts", [{ t: String(count), c }]));
        const three = ["b1", "b2", "b3"];
        const insert = [
            [{ rows: [], count: 0, c: "is-cmp" }, "Three burst orders for <code>MAIN-N-0417</code> wait in the topic."],
            [{ at: 0, rows: ["b1"], count: 1 }, "Event <code>b1</code> becomes a row."],
            [{ at: 2, rows: three, count: 3 }, "After <code>b2</code> and <code>b3</code> the count is <code>3</code>, which is right."],
            [{ rows: three, count: 3, c: "is-cmp" }, "The consumer restarts before committing. It starts again at offset <code>0</code>."],
            [{ at: 0, rows: [...three, "b1"], s: ["is-done", "is-done", "is-done", "is-out"], count: 4, c: "is-out" }, "<code>b1</code> is inserted a second time."],
            [{ at: 2, rows: [...three, ...three], s: ["is-done", "is-done", "is-done", "is-out", "is-out", "is-out"], count: 6, c: "is-out" }, "<b>Conclusion.</b> Appending makes every replay count again: <code>6</code> bursts where there are <code>3</code>."],
        ];
        const rows = ["b1 @500", "b2 @510", "b3 @540"];
        const upsert = [
            [{ rows: [], count: 0, c: "is-cmp" }, "The same three events, each with its WAL position."],
            [{ at: 0, rows: rows.slice(0, 1), count: 1 }, "<code>b1</code> is new: one row, position <code>500</code>."],
            [{ at: 2, rows, count: 3 }, "<code>b2</code> and <code>b3</code> are new too. The count is <code>3</code>."],
            [{ rows, count: 3, c: "is-cmp" }, "The consumer restarts before committing and returns to offset <code>0</code>."],
            [{ at: 0, mark: "is-cmp", rows, s: ["is-cmp"], count: 3 }, "<code>b1</code> at <code>500</code> is not newer than the stored <code>500</code>: skipped."],
            [{ at: 1, mark: "is-cmp", rows, s: ["is-done", "is-cmp"], count: 3 }, "<code>b2</code> at <code>510</code> is skipped for the same reason."],
            [{ at: 2, mark: "is-cmp", rows, s: ["is-done", "is-done", "is-cmp"], count: 3 }, "<code>b3</code> at <code>540</code> is skipped."],
            [{ rows, count: 3 }, "<b>Conclusion.</b> One row per key and a position guard give <code>3</code> after any number of replays. The price is a lookup on every event."],
        ];
        return playSteps(draw, opt === "insert" ? insert : upsert);
    },
};

VIZ["fd22-q2-wal"] = {
    title: "Disk space while the connector is down",
    legend: [["lg-act", "kept WAL"], ["lg-done", "free"], ["lg-out", "lost"]],
    options: [
        { value: "drop", label: "1. Drop the slot" },
        { value: "drain", label: "2. Drain, then set a limit" },
    ],
    build(opt = "drop") {
        const draw = ({ day, kept, slot, copy, k = "is-act" }) => stackHTML(
            rowHTML("day", [{ t: day, c: "is-cmp" }]),
            rowHTML("kept WAL", [{ t: `${kept} GB`, c: k }]),
            rowHTML("free", [{ t: `${24 - kept} GB`, c: 24 - kept > 8 ? "is-done" : "is-out" }]),
            rowHTML("slot", [{ t: slot[0], c: slot[1] }]),
            rowHTML("our copy", [{ t: copy[0], c: copy[1] }]));
        const old = ["stale", "is-out"];
        const start = [
            [{ day: "0: stops", kept: 0, slot: ["inactive", "is-out"], copy: ["current", "is-done"] }, "The connector stops. The slot stays. Figures are assumed: <code>2 GB</code> of WAL a day, <code>24 GB</code> free."],
            [{ day: "3", kept: 6, slot: ["inactive", "is-out"], copy: old }, "Nothing confirms, so the server keeps <code>6 GB</code>."],
            [{ day: "10: found", kept: 20, slot: ["inactive", "is-out"], copy: old }, "Ten days later <code>20 GB</code> are kept and <code>4 GB</code> are free: two days of room."],
        ];
        const drop = [
            ...start,
            [{ day: "10", kept: 20, slot: ["dropping", "is-act"], copy: old }, "The slot is dropped."],
            [{ day: "10", kept: 0, slot: ["gone", "is-out"], copy: ["10 days missing", "is-out"] }, "The WAL can be freed. The position that said where to resume is gone."],
            [{ day: "10", kept: 0, slot: ["new slot", "is-act"], copy: ["new snapshot", "is-act"] }, "A new snapshot copies all the rows again, into an empty copy."],
            [{ day: "11", kept: 0, slot: ["active", "is-done"], copy: ["rebuilt", "is-done"] }, "<b>Conclusion.</b> Dropping the slot saves the disk at once and costs a full rebuild of the copy. Keep it for emergencies."],
        ];
        const drain = [
            ...start,
            [{ day: "10", kept: 20, slot: ["active", "is-done"], copy: ["catching up", "is-act"] }, "The connector is started. It resumes from the stored position."],
            [{ day: "10, later", kept: 8, slot: ["active", "is-done"], copy: ["catching up", "is-act"] }, "As positions are confirmed, old WAL is freed."],
            [{ day: "10, later", kept: 0, slot: ["active", "is-done"], copy: ["current", "is-done"], k: "is-done" }, "The copy is current again and nothing was lost."],
            [{ day: "next outage", kept: 10, slot: ["limit 10 GB", "is-cmp"], copy: old }, "With <code>max_slot_wal_keep_size</code> at <code>10 GB</code>, day <code>5</code> is the last safe day. The alert must fire long before."],
            [{ day: "past day 5", kept: 10, slot: ["lost", "is-out"], copy: ["needs snapshot", "is-out"] }, "<b>Conclusion.</b> Drain now, then limit and alert. The limit protects the database, and its price is the copy if nobody reacts."],
        ];
        return playSteps(draw, opt === "drop" ? drop : drain);
    },
};

VIZ["fd22-q3-keys"] = {
    title: "Two events of one order, two consumers",
    legend: [["lg-act", "waiting or running"], ["lg-done", "applied"], ["lg-out", "wrong state"]],
    options: [
        { value: "none", label: "1. No key" },
        { value: "key", label: "2. Key by work order" },
    ],
    build(opt = "none") {
        const draw = ({ p0 = [], p1 = [], screen, k = "is-done", a = "idle", b = "idle" }) => stackHTML(
            panesHTML([
                { title: "partition 0", items: p0, empty: "empty" },
                { title: "partition 1", items: p1, empty: "empty" },
            ]),
            rowHTML("consumer A", [{ t: a, c: a === "idle" ? "is-ghost" : "is-act" }]),
            rowHTML("consumer B", [{ t: b, c: b === "idle" ? "is-ghost" : "is-act" }]),
            rowHTML("screen", [{ t: screen, c: k }]));
        const crew = { text: "crew assigned", cls: "is-act" }, done = { text: "completed", cls: "is-act" };
        const none = [
            [{ screen: "open" }, "Two of the partitions, two consumers, one order: <code>WO-2026-118204</code>."],
            [{ p0: [crew], screen: "open" }, "<code>crew assigned</code> happens first and lands in partition <code>0</code>."],
            [{ p0: [crew], p1: [done], screen: "open" }, "<code>completed</code> happens later. Without a key it lands in partition <code>1</code>."],
            [{ p0: [crew], p1: [done], a: "busy with a backlog", b: "reads completed", screen: "open" }, "Consumer A is behind. Consumer B is free and reads at once."],
            [{ p0: [crew], a: "busy with a backlog", b: "done", screen: "completed" }, "The screen shows <code>completed</code>."],
            [{ p0: [crew], a: "reads crew assigned", screen: "completed" }, "Now A reaches the older event."],
            [{ a: "done", screen: "crew assigned", k: "is-out" }, "<b>Conclusion.</b> Across partitions there is no order, so an older event can overwrite a newer one."],
        ];
        const key = [
            [{ screen: "open" }, "The same order and consumers. Now the key is the order id."],
            [{ p1: [crew], screen: "open" }, "<code>crew assigned</code> is hashed to partition <code>1</code>."],
            [{ p1: [crew, done], screen: "open" }, "<code>completed</code> has the same key, so it queues behind it."],
            [{ p1: [crew, done], b: "reads crew assigned", screen: "open" }, "Only consumer B reads partition <code>1</code>, one record after the other."],
            [{ p1: [done], b: "done", screen: "crew assigned" }, "The screen shows <code>crew assigned</code>."],
            [{ p1: [done], b: "reads completed", screen: "crew assigned" }, "Then B takes the next record."],
            [{ b: "done", screen: "completed" }, "<b>Conclusion.</b> One key keeps one order in sequence. The price: a busy key cannot be split, and changing the partition count moves keys."],
        ];
        return playSteps(draw, opt === "none" ? none : key);
    },
};
    }

    /* ==== Topic 23 */
    {
const fd23RunNodes = {
    file: { x: 6, y: 60, w: 112, h: 46, label: "CSV export" },
    raw: { x: 148, y: 60, w: 112, h: 46, label: "Raw tables" },
    check: { x: 290, y: 60, w: 112, h: 46, label: "Checks" },
    pub: { x: 432, y: 60, w: 130, h: 46, label: "asset_history" },
    tool: { x: 592, y: 60, w: 102, h: 46, label: "Assistant" },
    alert: { x: 290, y: 150, w: 112, h: 46, label: "Alert" },
};
const fd23RunEdges = [
    { a: "file", b: "raw" }, { a: "raw", b: "check" }, { a: "check", b: "pub" },
    { a: "check", b: "alert" }, { a: "pub", b: "tool" },
];

VIZ["fd23-run"] = {
    title: "A good night and a bad night",
    legend: [["lg-act", "running now"], ["lg-done", "passed or current"], ["lg-out", "failed"]],
    build() {
        const draw = ({ head, n = {}, e = {}, sub = {} }) => scene(700, 220, fd23RunNodes, fd23RunEdges, {
            n, e, sub: { file: "02:00", raw: "staging", pub: "published", alert: "", tool: "reads it", ...sub },
            caps: [[350, 24, head]],
        });
        return playSteps(draw, [
            [{ head: "18 December, 02:00", n: { file: "n-act" }, sub: { pub: "data of 17 Dec" } }, "WorkTrack writes the nightly export."],
            [{ head: "18 December, 02:20", n: { file: "n-done", raw: "n-act" }, e: { "file>raw": "e-act" }, sub: { pub: "data of 17 Dec" } }, "The file is loaded into raw tables. Nobody reads these directly."],
            [{ head: "18 December, 02:45", n: { raw: "n-done", check: "n-act" }, e: { "raw>check": "e-act" }, sub: { pub: "data of 17 Dec" } }, "Freshness, row count and data tests run against the raw load."],
            [{ head: "18 December: all checks pass", n: { check: "n-done", pub: "n-done", tool: "n-done" }, e: { "check>pub": "e-done", "pub>tool": "e-done" }, sub: { pub: "data of 18 Dec" } }, "The checks pass, so <code>asset_history</code> is rebuilt and the assistant reads the new data."],
            [{ head: "19 December, 02:20: a short file", n: { file: "n-out", raw: "n-act" }, e: { "file>raw": "e-act" }, sub: { file: "118,000 rows", pub: "data of 18 Dec" } }, "The next night the file holds <code>118,000</code> rows instead of about <code>212,000</code>."],
            [{ head: "19 December, 02:45", n: { file: "n-out", check: "n-out" }, e: { "raw>check": "e-act" }, sub: { file: "118,000 rows", pub: "data of 18 Dec" } }, "The load worked and the data is fresh. The count check fails."],
            [{ head: "The model is skipped", n: { check: "n-out", pub: "n-cmp", alert: "n-act" }, e: { "check>alert": "e-act" }, sub: { pub: "data of 18 Dec", alert: "count too low" } }, "Publishing is skipped. A person is told what failed."],
            [{ head: "19 December, morning", n: { check: "n-out", pub: "n-done", alert: "n-done", tool: "n-done" }, e: { "pub>tool": "e-done" }, sub: { pub: "data of 18 Dec", alert: "sent", tool: "shows the date" } }, "<b>Conclusion.</b> A failed check keeps yesterday's table. The price is one day of staleness, which the screen should show."],
        ]);
    },
};

VIZ["fd23-q1-partial"] = {
    title: "The file is cut off at 118,000 rows",
    legend: [["lg-act", "running now"], ["lg-done", "safe"], ["lg-out", "lost or refused"]],
    options: [
        { value: "replace", label: "1. Load whatever arrives" },
        { value: "gate", label: "2. Stage, count, swap" },
    ],
    build(opt = "replace") {
        const draw = ({ staged, pub, bursts, act, s = "", p = "" }) => stackHTML(
            rowHTML("new file", [{ t: "118,000 rows", c: "is-cmp" }]),
            rowHTML("staging", [staged ? { t: staged, c: s } : { t: "empty", c: "is-ghost" }]),
            rowHTML("published", [{ t: pub, c: p }]),
            rowHTML("MAIN-N-0417", [{ t: `bursts: ${bursts}`, c: p }]),
            rowHTML("job", [{ t: act, c: "is-act" }]));
        const replace = [
            [{ pub: "212,000 rows", bursts: 3, act: "file arrives" }, "The published table has <code>212,000</code> work orders. A shorter file arrives."],
            [{ pub: "0 rows", bursts: 0, act: "empty the table", p: "is-out" }, "The loader empties the table that the assistant reads."],
            [{ pub: "60,000 rows", bursts: 0, act: "loading", p: "is-act" }, "Rows go in. A reader at this moment sees part of the file."],
            [{ pub: "118,000 rows", bursts: 1, act: "load finished", p: "is-act" }, "The load ends at <code>118,000</code>, and no error is raised."],
            [{ pub: "118,000 rows", bursts: 1, act: "job: success", p: "is-out" }, "<code>94,000</code> work orders are gone. The job is green."],
            [{ pub: "118,000 rows", bursts: 1, act: "P1 reasons are wrong", p: "is-out" }, "<b>Conclusion.</b> Replacing without counting turns a cut file into a false history."],
        ];
        const gate = [
            [{ pub: "212,000 rows", bursts: 3, act: "file arrives", p: "is-done" }, "The same short file arrives."],
            [{ staged: "60,000 rows", s: "is-act", pub: "212,000 rows", bursts: 3, act: "load to staging", p: "is-done" }, "It is loaded into a staging table. Readers still see the old one."],
            [{ staged: "118,000 rows", s: "is-act", pub: "212,000 rows", bursts: 3, act: "load finished", p: "is-done" }, "Staging holds <code>118,000</code> rows."],
            [{ staged: "118,000 rows", s: "is-cmp", pub: "212,000 rows", bursts: 3, act: "compare counts", p: "is-cmp" }, "The job compares: <code>(212,000 - 118,000) / 212,000 = 44.3%</code> fewer."],
            [{ staged: "118,000 rows", s: "is-out", pub: "212,000 rows", bursts: 3, act: "swap refused", p: "is-done" }, "The drop is over the <code>1%</code> limit. No swap. A person gets an alert."],
            [{ staged: "kept for the check", s: "is-out", pub: "212,000 rows", bursts: 3, act: "ask for a new file", p: "is-done" }, "<b>Conclusion.</b> The history stays right and one day old. The price is a delay, also when a large change is genuine."],
        ];
        return playSteps(draw, opt === "replace" ? replace : gate);
    },
};

VIZ["fd23-q2-late"] = {
    title: "A burst of 16 December arrives on the 19th",
    legend: [["lg-act", "selected by the filter"], ["lg-done", "in history"], ["lg-out", "missed"]],
    options: [
        { value: "mark", label: "1. Newer than the newest" },
        { value: "look", label: "2. Look back 3 days" },
    ],
    build(opt = "mark") {
        const draw = ({ src, held, filter }) => stackHTML(
            rowHTML("source", [["101 · 17th", src[0]], ["102 · 18th", src[1]], ["103 · 16th", src[2]]].map(([t, c]) => (c === "none" ? { t: "not yet typed", c: "is-ghost" } : { t, c }))),
            rowHTML("history", held.map(([t, c]) => ({ t, c }))),
            rowHTML("filter", [{ t: filter, c: "is-cmp" }]));
        const two = [["101 · 17th", "is-done"], ["102 · 18th", "is-done"]];
        const three = [...two, ["103 · 16th", "is-done"]];
        const mark = [
            [{ src: ["", "", "none"], held: [["empty", "is-ghost"]], filter: "no run yet" }, "Two orders are in the source. The burst on <code>MAIN-N-0418</code> is still on paper."],
            [{ src: ["is-done", "is-done", "none"], held: two, filter: "first run: all rows" }, "The first run takes every row. The newest date held is the <code>18th</code>."],
            [{ src: ["is-done", "is-done", ""], held: two, filter: "typed in on the 19th" }, "On the 19th the burst order is typed in, dated the <code>16th</code>."],
            [{ src: ["is-done", "is-done", "is-cmp"], held: two, filter: "dt_open > 18th" }, "The night run asks for rows after the <code>18th</code>."],
            [{ src: ["is-done", "is-done", "is-out"], held: two, filter: "0 rows selected" }, "The 16th is not after the 18th. The row is not selected."],
            [{ src: ["is-done", "is-done", "is-out"], held: [...two, ["103 missing", "is-out"]], filter: "never selected again" }, "<b>Conclusion.</b> The late burst is lost for good, and no error says so."],
        ];
        const look = [
            [{ src: ["is-done", "is-done", "none"], held: two, filter: "first run done" }, "The same start: two rows are held, the newest dated the <code>18th</code>."],
            [{ src: ["is-done", "is-done", ""], held: two, filter: "typed in on the 19th" }, "The burst order appears in the source, dated the <code>16th</code>."],
            [{ src: ["is-done", "is-done", ""], held: two, filter: "dt_open >= 15th" }, "The filter starts 3 days before the newest row: <code>18 - 3 = 15</code>."],
            [{ src: ["is-act", "is-act", "is-act"], held: two, filter: "3 rows selected" }, "All three rows are selected, two of them already held."],
            [{ src: ["is-act", "is-act", "is-act"], held: [["101 · 17th", "is-act"], ["102 · 18th", "is-act"], ["103 · 16th", "is-act"]], filter: "upsert by wo_no" }, "The upsert updates two rows in place and inserts the third."],
            [{ src: ["is-done", "is-done", "is-done"], held: three, filter: "3 rows, no duplicates" }, "<b>Conclusion.</b> A lookback plus a key catches the late row. Rows later than the lookback still need a reconciliation."],
        ];
        return playSteps(draw, opt === "mark" ? mark : look);
    },
};

VIZ["fd23-q4-backfill"] = {
    title: "Repair 14 to 16 December",
    legend: [["lg-act", "running now"], ["lg-done", "correct"], ["lg-out", "wrong"]],
    options: [
        { value: "append", label: "1. Run again and append" },
        { value: "replace", label: "2. Replace in one transaction" },
        { value: "micro", label: "3. Microbatch range" },
    ],
    build(opt = "append") {
        const draw = ({ rows, job }) => stackHTML(
            ...["14 Dec", "15 Dec", "16 Dec"].map((d, i) => rowHTML(d, rows[i].map(([t, c]) => ({ t, c })))),
            rowHTML("job", [{ t: job[0], c: job[1] }]));
        const bad = [["wrong", "is-out"]];
        const ok = [["right", "is-done"]];
        const both = [["wrong", "is-out"], ["right", "is-act"]];
        const gone = [["deleted", "is-ghost"]];
        const append = [
            [{ rows: [bad, bad, bad], job: ["bug fixed", "is-cmp"] }, "The code is fixed, but three stored days are still wrong."],
            [{ rows: [both, bad, bad], job: ["insert 14 Dec", "is-act"] }, "The job computes the 14th and adds a row beside the old one."],
            [{ rows: [both, both, bad], job: ["insert 15 Dec", "is-act"] }, "The 15th now has two rows as well."],
            [{ rows: [both, both, both], job: ["insert 16 Dec", "is-act"] }, "All three days hold a wrong and a right row."],
            [{ rows: [both, both, both], job: ["report adds both", "is-out"] }, "A sum over the table counts both rows of each day."],
            [{ rows: [[...both, ["right", "is-out"]], [...both, ["right", "is-out"]], [...both, ["right", "is-out"]]], job: ["run twice: worse", "is-out"] }, "<b>Conclusion.</b> Appending is not safe to repeat: each run adds another copy."],
        ];
        const replace = [
            [{ rows: [bad, bad, bad], job: ["BEGIN", "is-act"] }, "Start one transaction. Readers keep seeing the old rows."],
            [{ rows: [gone, gone, gone], job: ["delete the range", "is-act"] }, "Delete from the 14th up to, not including, the 17th. Nobody else sees this yet."],
            [{ rows: [ok, ok, ok], job: ["insert the range", "is-act"] }, "Insert the three days again from the input, with the fixed code."],
            [{ rows: [ok, ok, ok], job: ["COMMIT", "is-done"] }, "Commit: readers go from all old to all new."],
            [{ rows: [gone, gone, gone], job: ["run again: delete", "is-cmp"] }, "Someone runs the job a second time."],
            [{ rows: [ok, ok, ok], job: ["same result", "is-done"] }, "<b>Conclusion.</b> Replacing a slice is safe to repeat. It needs the input of those days to still exist."],
        ];
        const wait = [["waiting", "is-cmp"]];
        const run = [["running", "is-act"]];
        const micro = [
            [{ rows: [bad, bad, bad], job: ["start 14, end 17", "is-cmp"] }, "One command gives the start and the end of the range."],
            [{ rows: [run, wait, wait], job: ["3 batches", "is-act"] }, "dbt cuts the range into one batch per day."],
            [{ rows: [ok, run, wait], job: ["batch 2", "is-act"] }, "Each batch is built on its own."],
            [{ rows: [ok, [["failed", "is-out"]], run], job: ["batch 3", "is-act"] }, "Suppose the batch for the 15th fails. The others go on."],
            [{ rows: [ok, run, ok], job: ["dbt retry", "is-act"] }, "<code>dbt retry</code> runs only the failed batch."],
            [{ rows: [ok, ok, ok], job: ["range repaired", "is-done"] }, "<b>Conclusion.</b> Microbatch gives ranges and retries for free, at the price of a model shaped around time."],
        ];
        return playSteps(draw, opt === "append" ? append : opt === "replace" ? replace : micro);
    },
};
    }

    /* ==== Topic 24 */
    {
const mergeStage24 = ({ day, src, srcC = "is-cmp", edit, editC = "is-act", shown, shownC = "", rule }) => stackHTML(
    rowHTML("when", [{ t: day, c: "is-cmp" }]),
    rowHTML("export", [{ t: src, c: srcC }]),
    rowHTML("desk edit", [edit ? { t: edit, c: editC } : { t: "none", c: "is-ghost" }]),
    rowHTML("app shows", [{ t: shown, c: shownC }]),
    rowHTML("rule", [{ t: rule, c: "" }]),
);

VIZ["fd24-merge"] = {
    title: "Export and desk edit meet on MAIN-N-0418",
    legend: [["lg-cmp", "from the export"], ["lg-act", "typed by a user"], ["lg-out", "ignored"], ["lg-done", "as intended"]],
    build() {
        const r = "user edits win";
        return playSteps(mergeStage24, [
            [{ day: "Monday", src: "material = CI", shown: "CI", rule: r }, "The export says <code>CI</code> (cast iron). Nobody has edited, so the app shows the source."],
            [{ day: "Tuesday 11:00", src: "material = CI", edit: "material = DI", shown: "DI", shownC: "is-act", rule: r }, "A crew opens the road and finds ductile iron. A dispatcher records <code>DI</code>."],
            [{ day: "Wed 02:00", src: "material = CI", srcC: "is-out", edit: "material = DI", shown: "DI", shownC: "is-done", rule: r }, "The night load still says <code>CI</code>. The edit is laid over it: the correction survives."],
            [{ day: "Wed 02:00", src: "laid = 1971, material = CI", edit: "material = DI", shown: "DI, laid 1971", shownC: "is-done", rule: r }, "The same load fills a laid year. Unedited properties still follow the source."],
            [{ day: "3 months later", src: "material = CI", srcC: "is-out", edit: "material = DI", shown: "DI", shownC: "is-done", rule: r }, "WorkTrack was never corrected. The two systems now disagree quietly."],
            [{ day: "next year", src: "material = PE (relined)", srcC: "is-out", edit: "material = DI", shown: "DI", shownC: "is-out", rule: r }, "The pipe is relined with polyethylene. The source says <code>PE</code>; the app still says <code>DI</code>."],
            [{ day: "next year", src: "material = PE (relined)", edit: "cleared by an action", editC: "is-ghost", shown: "PE", shownC: "is-done", rule: "clear stale edits" }, "A weekly list of edits that differ from the source finds it, and an action clears it."],
            [{ day: "rule of thumb", src: "PE", srcC: "is-done", edit: "DI was right then", editC: "is-ghost", shown: "PE", shownC: "is-done", rule: "review every week" }, "<b>Conclusion.</b> An edit that wins keeps corrections through every load. The price: it also hides later truth until somebody reviews it."],
        ]);
    },
};

VIZ["fd24-q1-winner"] = {
    title: "PS-E-07 is repaired: what does the app show?",
    legend: [["lg-cmp", "from the export"], ["lg-act", "typed by a user"], ["lg-out", "wrong value"], ["lg-done", "right value"]],
    options: [
        { value: "keep", label: "1. User edit wins" },
        { value: "recent", label: "2. Most recent value" },
        { value: "split", label: "3. Two properties" },
    ],
    build(opt = "keep") {
        const rule = { keep: "edit wins forever", recent: "newer timestamp wins", split: "record and desk apart" }[opt];
        const d = (day, src, edit, shown, shownC, extra = {}) => ({ day, src, edit, shown, shownC, rule, ...extra });
        const start = [
            [d("Mon 09:00", "in service", "", "in service", ""), "The export says <code>in service</code>. No edit yet."],
            [d("Mon 14:10", "in service", "out of service", "out of service", "is-act"), "A pump alarm comes in. Ines marks the pump <code>out of service</code>."],
            [d("Tue 02:00", "in service, Dec 4", "out of service", "out of service", "is-done"), "The export is older than the edit. Every rule should still show the desk's news."],
            [d("Wed 09:00", "not yet loaded", "out of service", "out of service", "is-done", { srcC: "is-ghost" }), "The pump is repaired. WorkTrack records it; the assistant has not loaded it yet."],
        ];
        const end = {
            keep: [
                [d("Thu 02:00", "in service, Wed 09:00", "out of service", "out of service", "is-out", { srcC: "is-out" }), "The new value arrives and is ignored for this property."],
                [d("Friday", "in service", "out of service", "out of service", "is-out", { srcC: "is-out" }), "Every later load is ignored too. Nothing raises an error."],
                [d("Friday", "in service", "out of service", "STILL out of service", "is-out", { srcC: "is-out" }), "<b>Conclusion.</b> A default edit suits corrections. For a live state it costs you the truth until someone clears it."],
            ],
            recent: [
                [d("Thu 02:00", "in service, Wed 09:00", "out of service", "in service", "is-done", { editC: "is-out" }), "Wednesday <code>09:00</code> is newer than Monday <code>14:10</code>, so the edit is ignored."],
                [d("Friday", "in service, Wed 09:00", "out of service", "in service", "is-done", { editC: "is-out" }), "The app follows the source again. The old edit no longer shows."],
                [d("caveat", "other column, new stamp", "still true news", "source value", "is-out", { editC: "is-out" }), "<b>Conclusion.</b> Fresh states win. The price, as we read it: the stamp covers the whole row, so an unrelated change can override a good edit."],
            ],
            split: [
                [d("Thu 02:00", "record: in service", "desk: out of service", "both, flagged", "is-act"), "Nothing is overwritten. The screen shows that record and desk differ."],
                [d("Friday", "record: in service", "desk: cleared", "in service", "is-done", { editC: "is-ghost" }), "Ines confirms the repair and runs an action that clears the desk value."],
                [d("after clear", "record: in service", "desk: empty", "in service", "is-done", { editC: "is-ghost", srcC: "is-done" }), "<b>Conclusion.</b> Both truths are kept and a person decides. The price: one more property and a clearing habit."],
            ],
        };
        return playSteps(mergeStage24, [...start, ...end[opt]]);
    },
};

VIZ["fd24-q2-order"] = {
    title: "Change 101 arrives after change 102",
    legend: [["lg-act", "arriving now"], ["lg-done", "correct state"], ["lg-out", "stale or wrong"]],
    options: [
        { value: "arrival", label: "1. Arrival order" },
        { value: "seq", label: "2. Highest change number" },
    ],
    build(opt = "arrival") {
        const draw = ({ source, feed, msgC = "is-act", stored, storedC = "", rule }) => stackHTML(
            rowHTML("database", [{ t: source, c: "is-cmp" }]),
            rowHTML("arriving", [feed ? { t: feed, c: msgC } : { t: "nothing", c: "is-ghost" }]),
            rowHTML("object", [{ t: stored, c: storedC }]),
            rowHTML("rule", [rule]),
        );
        const rule = opt === "arrival" ? "last arrival wins" : "apply if number is higher";
        const s = (source, feed, stored, storedC, extra = {}) => ({ source, feed, stored, storedC, rule, ...extra });
        const first = [
            [s("100: in service", "", "100: in service", "is-done"), "The object and the database agree at change <code>100</code>."],
            [s("101: out of service", "", "100: in service", ""), "The database takes the pump out of service: change <code>101</code>. The message is delayed."],
            [s("102: in service", "", "100: in service", ""), "The pump returns to service: change <code>102</code>."],
            [s("102: in service", "102: in service", "102: in service", "is-done"), "Change <code>102</code> arrives first. Both rules apply it."],
        ];
        const rest = opt === "arrival" ? [
            [s("102: in service", "101: out of service", "102: in service", ""), "Now the delayed change <code>101</code> arrives."],
            [s("102: in service", "101: out of service", "101: out of service", "is-out"), "It is last to arrive, so it overwrites the newer value."],
            [s("102: in service", "", "101: out of service", "is-out"), "<b>Conclusion.</b> Arrival order is cheap and silently wrong once messages are reordered."],
        ] : [
            [s("102: in service", "101: out of service", "102: in service", "is-done"), "Change <code>101</code> arrives. <code>101</code> is not higher than <code>102</code>."],
            [s("102: in service", "101: out of service", "102: in service", "is-done", { msgC: "is-out" }), "It is skipped. The object keeps the newer value."],
            [s("102: in service", "102 again (replay)", "102: in service", "is-done", { msgC: "is-out" }), "A restart sends <code>102</code> twice. Not higher, so skipped: duplicates are harmless."],
            [s("102: in service", "", "102: in service", "is-done", { rule: "keep the number per key" }), "<b>Conclusion.</b> Order comes from the data. The price is a stored number per key, and markers for deleted keys."],
        ];
        return playSteps(draw, [...first, ...rest]);
    },
};

VIZ["fd24-q4-leak"] = {
    title: "Where can the caller's address go?",
    legend: [["lg-act", "carrying data"], ["lg-done", "protected"], ["lg-out", "leaked or refused"]],
    options: [
        { value: "filter", label: "1. Filter the table" },
        { value: "label", label: "2. Label follows data" },
        { value: "omit", label: "3. Keep it out" },
    ],
    build(opt = "filter") {
        const nodes = {
            db: { x: 8, y: 40, w: 130, h: 52, label: "Contacts" },
            model: { x: 208, y: 40, w: 130, h: 52, label: "Model" },
            order: { x: 408, y: 40, w: 130, h: 52, label: "Work order" },
            c07: { x: 408, y: 168, w: 130, h: 52, label: "c-07" },
        };
        const edges = [{ a: "db", b: "model" }, { a: "model", b: "order" }, { a: "order", b: "c07", off: -52 }, { a: "db", b: "c07" }];
        const draw = ({ n = {}, e = {}, sub = {}, cap }) => scene(560, 260, nodes, edges, { n, e, sub, caps: [[280, 22, cap]] });
        const s = (cap, n, e, sub) => ({ cap, n, e, sub });
        const start = [
            [s("Four places", {}, {}, { db: "name, address" }), "Contact details sit in their own table. Contractor <code>c-07</code> will read the work order."],
            [s("Direct read", { c07: "n-out", db: "n-done" }, { "db>c07": "e-act" }, { db: "policy says no", c07: "0 rows" }), "<code>c-07</code> asks the table directly. The row policy returns nothing."],
        ];
        const mid = {
            filter: [
                [s("Ines approves", { db: "n-act", model: "n-act" }, { "db>model": "e-act" }, { model: "reads address" }), "The draft is made for Ines, who may read North contacts. The address enters the model's context."],
                [s("Summary", { model: "n-act", order: "n-act" }, { "model>order": "e-act" }, { order: "has address" }), "The model writes a description that repeats the name and address."],
                [s("Order is read", { order: "n-out", c07: "n-out" }, { "order>c07": "e-act" }, { order: "no filter", c07: "sees address" }), "<code>c-07</code> opens the assigned order. No rule on this object mentions contacts."],
                [s("Leaked", { db: "n-done", order: "n-out", c07: "n-out" }, {}, { db: "policy intact", order: "copy", c07: "has address" }), "<b>Conclusion.</b> The table stayed protected and the copy did not. Read filters do not follow data."],
            ],
            label: [
                [s("Ines approves", { db: "n-act", model: "n-act" }, { "db>model": "e-act" }, { db: "label pii-north", model: "input labelled" }), "Every input carries its labels into the call."],
                [s("Output", { order: "n-act", model: "n-act" }, { "model>order": "e-act" }, { order: "label pii-north" }), "The description inherits <code>pii-north</code>, whatever it says."],
                [s("Order is read", { order: "n-done", c07: "n-out" }, { "order>c07": "e-act" }, { order: "label pii-north", c07: "refused" }), "<code>c-07</code> does not hold the label, so the text is refused."],
                [s("Strict", { order: "n-done", c07: "n-cmp" }, {}, { order: "protected", c07: "needs location" }), "<b>Conclusion.</b> The label travels with the copy. The price: the crew also loses useful text."],
            ],
            omit: [
                [s("Ines approves", { model: "n-act" }, {}, { db: "not sent", model: "report, asset" }), "The call contains no contact row. Priority does not depend on a name."],
                [s("Summary", { model: "n-act", order: "n-act" }, { "model>order": "e-act" }, { order: "asset, location" }), "The description is built from the report and the asset record."],
                [s("Order is read", { order: "n-done", c07: "n-done" }, { "order>c07": "e-done" }, { order: "no contact", c07: "can work" }), "<code>c-07</code> reads what is needed to do the job."],
                [s("Check text", { db: "n-idle", order: "n-cmp", c07: "n-done" }, {}, { order: "report words?", c07: "has job" }), "<b>Conclusion.</b> Data that never enters cannot leak. Still check the report's own words for addresses."],
            ],
        };
        return playSteps(draw, [...start, ...mid[opt]]);
    },
};
    }

    /* ==== Topic 25 */
    {
const callNodes = {
    model: { x: 10, y: 104, w: 130, h: 54, label: "Model" },
    host: { x: 250, y: 104, w: 170, h: 54, label: "Assistant" },
    a: { x: 540, y: 34, w: 140, h: 54, label: "Instance A" },
    b: { x: 540, y: 174, w: 140, h: 54, label: "Instance B" },
};
const callEdges = [
    { a: "host", b: "model", off: 10 }, { a: "model", b: "host", off: 10 },
    { a: "host", b: "a", off: 8 }, { a: "a", b: "host", off: 8 },
    { a: "host", b: "b", off: 8 }, { a: "b", b: "host", off: 8 },
];

VIZ["fd25-call"] = {
    title: "One tool call for FR-48213, with no session",
    legend: [["lg-act", "working now"], ["lg-done", "answered"], ["lg-cmp", "waiting"]],
    build() {
        const draw = (s) => scene(690, 250, callNodes, callEdges, s);
        return playSteps(draw, [
            [{ n: { host: "n-act" }, caps: [[345, 22, "FR-48213 arrives"]] }, "The assistant holds an MCP client. Two server instances run behind it."],
            [{ n: { host: "n-act", a: "n-cmp" }, e: { "host>a": "e-act" }, caps: [[345, 22, "tools/list"]] }, "The client asks for <code>tools/list</code>. The request carries the version and capabilities in <code>_meta</code>."],
            [{ n: { host: "n-done", a: "n-done" }, e: { "a>host": "e-done" }, caps: [[345, 22, "tools + ttlMs"]] }, "Instance A returns the tools and <code>ttlMs</code>, so the client may cache the list."],
            [{ n: { host: "n-done", model: "n-act" }, e: { "host>model": "e-act" }, caps: [[345, 22, "report + tools"]] }, "The host hands the model the report and the assistant's own tools."],
            [{ n: { model: "n-done", host: "n-act" }, e: { "model>host": "e-act" }, caps: [[345, 22, "find_asset?"]] }, "The model asks for <code>find_asset</code> at Mill Lane. The host will call <code>worktrack_find_assets</code> for it."],
            [{ n: { host: "n-done", b: "n-act" }, e: { "host>b": "e-act" }, caps: [[345, 22, "tools/call"]] }, "The call lands on instance B. B saw nothing before, and needs nothing: <code>_meta</code> is in this request too."],
            [{ n: { host: "n-act", b: "n-done" }, e: { "b>host": "e-done" }, caps: [[345, 22, "result: complete"]] }, "B replies with <code>resultType: complete</code> and the candidate assets."],
            [{ n: { host: "n-done", model: "n-act" }, e: { "host>model": "e-act" }, caps: [[345, 22, "tool result"]] }, "The host passes the result to the model, which goes on to its proposal."],
            [{ n: { model: "n-done", host: "n-done", a: "n-done", b: "n-done" }, caps: [[345, 22, "no session anywhere"]] }, "<b>Conclusion.</b> Any instance served any request. The price is that every request repeats its own metadata."],
        ]);
    },
};

VIZ["fd25-q1-state"] = {
    title: "Two calls, two instances",
    legend: [["lg-act", "working now"], ["lg-done", "answered"], ["lg-out", "failed"]],
    options: [
        { value: "memory", label: "1. Remember in the server" },
        { value: "argument", label: "2. Pass the asset in each call" },
    ],
    build(opt = "memory") {
        const draw = (s) => scene(690, 250, callNodes, callEdges.slice(2), s);
        const hid = { model: "hide" };
        const memory = [
            [{ n: { ...hid, host: "n-act" }, sub: { a: "selected: none", b: "selected: none" } }, "Each instance has its own variable. Both are empty."],
            [{ n: { ...hid, host: "n-act", a: "n-act" }, e: { "host>a": "e-act" }, caps: [[345, 22, "select MAIN-N-0417"]], sub: { a: "selected: none", b: "selected: none" } }, "The first call goes to A."],
            [{ n: { ...hid, a: "n-done" }, sub: { a: "selected: 0417", b: "selected: none" }, e: { "a>host": "e-done" }, caps: [[345, 22, "selected"]] }, "A stores the asset in its own memory and confirms."],
            [{ n: { ...hid, host: "n-act", b: "n-act" }, sub: { a: "selected: 0417", b: "selected: none" }, e: { "host>b": "e-act" }, caps: [[345, 22, "history()"]] }, "The balancer sends the next call to B. The call names no asset."],
            [{ n: { ...hid, b: "n-out" }, sub: { a: "selected: 0417", b: "selected: none" }, e: { "b>host": "e-done" }, caps: [[345, 22, "no asset selected"]] }, "B has never heard of the selection, so it fails."],
            [{ n: { ...hid, host: "n-out", b: "n-out" }, sub: { a: "selected: 0417", b: "selected: none" }, caps: [[345, 22, "fails on the other instance"]] }, "<b>Conclusion.</b> Memory inside one instance makes errors that depend on routing. Sticky routing only hides them until a restart."],
        ];
        const argument = [
            [{ n: { ...hid, host: "n-act" }, sub: { a: "no memory", b: "no memory" } }, "Neither instance keeps anything between calls."],
            [{ n: { ...hid, host: "n-act", a: "n-act" }, sub: { a: "no memory", b: "no memory" }, e: { "host>a": "e-act" }, caps: [[345, 22, "history(MAIN-N-0417)"]] }, "The call names the asset itself."],
            [{ n: { ...hid, a: "n-done" }, sub: { a: "no memory", b: "no memory" }, e: { "a>host": "e-done" }, caps: [[345, 22, "3 bursts in 5 years"]] }, "A answers from WorkTrack."],
            [{ n: { ...hid, host: "n-act", b: "n-act" }, sub: { a: "no memory", b: "no memory" }, e: { "host>b": "e-act" }, caps: [[345, 22, "history(MAIN-N-0417)"]] }, "The next call goes to B, and it names the asset again."],
            [{ n: { ...hid, b: "n-done" }, sub: { a: "no memory", b: "no memory" }, e: { "b>host": "e-done" }, caps: [[345, 22, "3 bursts in 5 years"]] }, "B gives the same answer."],
            [{ n: { ...hid, host: "n-done", a: "n-done", b: "n-done" }, sub: { a: "no memory", b: "no memory" }, caps: [[345, 22, "both answer"]] }, "<b>Conclusion.</b> The argument is the state. The price is a few tokens per call to repeat the ID."],
        ];
        return playSteps(draw, opt === "memory" ? memory : argument);
    },
};

VIZ["fd25-q2-ask"] = {
    title: "Two mains at 14 Mill Lane",
    legend: [["lg-act", "working now"], ["lg-done", "correct"], ["lg-out", "unsafe"]],
    options: [
        { value: "guess", label: "1. Take the first match" },
        { value: "ask", label: "2. Ask the dispatcher" },
    ],
    build(opt = "guess") {
        const draw = ({ c = ["", ""], msg, mc = "is-cmp", st = "none", sc = "is-ghost", out = "none yet", oc = "is-ghost" }) => stackHTML(
            rowHTML("matches", [{ t: "MAIN-N-0417", c: c[0] }, { t: "MAIN-N-0418", c: c[1] }]),
            rowHTML("message", [{ t: msg, c: mc }]),
            rowHTML("state", [{ t: st, c: sc }]),
            rowHTML("model sees", [{ t: out, c: oc }]));
        const guess = [
            [{ msg: "find_assets: Mill Lane" }, "The server searches and finds two mains."],
            [{ c: ["is-cmp", "is-cmp"], msg: "2 rows" }, "Nothing in the report says which one is leaking."],
            [{ c: ["is-act", "is-ghost"], msg: "keep the first row", mc: "is-act" }, "The code takes the first row and drops the other."],
            [{ c: ["is-act", "is-ghost"], msg: "resultType: complete", out: "MAIN-N-0417 only", oc: "is-act" }, "The result looks certain. The second main has vanished."],
            [{ c: ["is-act", "is-ghost"], msg: "draft written", out: "history of 0417", oc: "is-act" }, "Reasons and sources are built on that one asset."],
            [{ c: ["is-out", "is-ghost"], msg: "nobody was asked", mc: "is-out", out: "choice hidden", oc: "is-out" }, "<b>Conclusion.</b> A guess is fast, and the dispatcher cannot check a choice that they never see."],
        ];
        const ask = [
            [{ msg: "find_assets: Mill Lane" }, "The server searches and finds two mains."],
            [{ c: ["is-cmp", "is-cmp"], msg: "client declared elicitation?" }, "The request declared <code>elicitation</code>, so the server may ask."],
            [{ c: ["is-cmp", "is-cmp"], msg: "input_required", mc: "is-act", st: "signed: user, FR-48213, expiry", sc: "is-act" }, "The reply asks which main, and carries signed <code>requestState</code>."],
            [{ c: ["is-act", "is-act"], msg: "dispatcher: which main?", mc: "is-act", st: "held by the client", sc: "is-cmp" }, "The host shows both. The server waits for nothing."],
            [{ c: ["is-done", ""], msg: "retry, new id + answer", st: "sent back unchanged", sc: "is-cmp" }, "The dispatcher picks <code>MAIN-N-0417</code>. The client retries with the answer and the state."],
            [{ c: ["is-done", ""], msg: "check signature, user, expiry", mc: "is-act", st: "verified", sc: "is-done" }, "The server checks the state before trusting it."],
            [{ c: ["is-done", "is-ghost"], msg: "resultType: complete", mc: "is-done", st: "verified", sc: "is-done", out: "MAIN-N-0417, chosen by a person", oc: "is-done" }, "<b>Conclusion.</b> The person chooses and the server keeps no memory. The price is one more round trip and a few seconds."],
        ];
        return playSteps(draw, opt === "guess" ? guess : ask);
    },
};

VIZ["fd25-q3-retry"] = {
    title: "The response to create is lost",
    legend: [["lg-act", "working now"], ["lg-done", "correct"], ["lg-out", "lost or duplicate"]],
    options: [
        { value: "blind", label: "1. Call it again" },
        { value: "key", label: "2. Make the tool idempotent" },
    ],
    build(opt = "blind") {
        const draw = ({ send, sc = "is-act", ledger = [], orders = [] }) => stackHTML(
            rowHTML("wire", [{ t: send, c: sc }]),
            panesHTML([
                { title: "send record", items: ledger, empty: opt === "blind" ? "none kept" : "empty" },
                { title: "WorkTrack orders", items: orders, empty: "none" },
            ]));
        const a = { text: "WO-2026-118204", cls: "is-done" };
        const b = { text: "WO-2026-118205", cls: "is-out" };
        const blind = [
            [{ send: "create(FR-48213)" }, "The dispatcher approved. The client calls the tool."],
            [{ send: "server imports the order", orders: [a] }, "WorkTrack creates <code>WO-2026-118204</code>."],
            [{ send: "response lost", sc: "is-out", orders: [a] }, "The reply never arrives. The client cannot tell whether the order exists."],
            [{ send: "create(FR-48213) again", orders: [a] }, "It sends the call again with a new request ID."],
            [{ send: "server imports again", orders: [a, b] }, "Nothing links the two calls, so a second order appears."],
            [{ send: "two crews, one burst", sc: "is-out", orders: [{ ...a, cls: "is-out" }, b] }, "<b>Conclusion.</b> A blind retry trades a lost reply for a duplicate action."],
        ];
        const p = { text: "48213: sending", cls: "is-act" };
        const u = { text: "48213: unknown", cls: "is-out" };
        const d = { text: "48213: sent", cls: "is-done" };
        const o = { text: "118204 ref 48213", cls: "is-done" };
        const key = [
            [{ send: "create(FR-48213)" }, "The dispatcher approved. The client calls the tool."],
            [{ send: "write 'sending' first", ledger: [p] }, "The server records that it is about to import an order for this report."],
            [{ send: "import with external_ref", ledger: [p], orders: [o] }, "WorkTrack creates the order and stores <code>FR-48213</code> in <code>external_ref</code>."],
            [{ send: "response lost", sc: "is-out", ledger: [u], orders: [o] }, "The reply to the import is lost. The record says <code>unknown</code>."],
            [{ send: "look up external_ref", ledger: [u], orders: [o] }, "On the retry the server first searches for the order by <code>external_ref</code>."],
            [{ send: "found: 118204", sc: "is-done", ledger: [d], orders: [o] }, "<b>Conclusion.</b> One report gives one order, however often you call. The price is a durable send record and a look-up."],
        ];
        return playSteps(draw, opt === "blind" ? blind : key);
    },
};
    }

    /* ==== Topic 26 */
    {
const flowLanes = [
    { x: 90, label: "Assistant" },
    { x: 340, label: "MCP server" },
    { x: 590, label: "Identity prov." },
];

VIZ["fd26-flow"] = {
    title: "From 401 to an accepted tool call",
    legend: [["lg-act", "sent now"], ["lg-done", "done"]],
    build() {
        const all = [
            [0, 1, "call, no token", "The assistant calls the WorkTrack server without a token."],
            [1, 0, "401 + metadata URL", "The server answers <code>401</code> and points to its resource metadata."],
            [0, 1, "GET resource metadata", "The file names the server's own address and the issuer <code>id.tarnvalley.example</code>."],
            [0, 2, "GET issuer metadata", "The client checks that <code>issuer</code> matches and that PKCE is listed."],
            [0, 2, "sign in + resource", "The dispatcher signs in through the browser. The request carries <code>resource</code> and the PKCE challenge."],
            [2, 0, "code + iss", "The provider returns a code. The client checks <code>iss</code> before it uses the code."],
            [0, 2, "code, verifier, resource", "The client swaps the code, again naming the server in <code>resource</code>."],
            [2, 0, "access token", "The token's audience is the WorkTrack server."],
            [0, 1, "call + Bearer token", "The same call again, now with the token in the <code>Authorization</code> header."],
        ];
        const draw = (i) => {
            const shown = all.slice(Math.max(0, i - 3), i + 1).filter((m) => m);
            const msgs = shown.map((m, k) => ({ from: m[0], to: m[1], y: 100 + k * 34, text: m[2], state: k === shown.length - 1 && i < all.length ? "e-act" : "e-done" }));
            return seqHTML(690, 250, flowLanes, msgs, i >= all.length ? [{ x: 340, y: 236, text: "aud = this server: tool runs" }] : []);
        };
        const frames = all.map((m, i) => ({ stage: draw(i), note: m[3] }));
        frames.push({ stage: draw(all.length), note: "<b>Conclusion.</b> Only the server's address was configured. The price is several round trips before the first call." });
        return frames;
    },
};

VIZ["fd26-q1-deputy"] = {
    title: "A hostile link to the proxy",
    legend: [["lg-act", "working now"], ["lg-done", "safe"], ["lg-out", "attack succeeds"]],
    options: [
        { value: "naive", label: "1. Provider asks for consent" },
        { value: "checked", label: "2. Proxy asks per client" },
    ],
    build(opt = "naive") {
        const nodes = {
            ines: { x: 10, y: 100, w: 130, h: 54, label: "Ines" },
            proxy: { x: 260, y: 100, w: 150, h: 54, label: "MCP proxy" },
            prov: { x: 540, y: 24, w: 140, h: 54, label: "Map provider" },
            evil: { x: 540, y: 184, w: 140, h: 54, label: "evil.example" },
        };
        const edges = [{ a: "ines", b: "proxy", off: 9 }, { a: "proxy", b: "ines", off: 9 }, { a: "proxy", b: "prov", off: 9 }, { a: "prov", b: "proxy", off: 9 }, { a: "proxy", b: "evil" }];
        const draw = (s) => scene(690, 260, nodes, edges, s);
        const cap = (t) => [[200, 40, t]];
        const start = { caps: cap("new client x-7f3a"), sub: { prov: "cookie: Ines said yes" } };
        const naive = [
            [{ ...start, n: { evil: "n-cmp", prov: "n-cmp" } }, "The provider remembers that Ines approved the proxy's one client ID."],
            [{ n: { ines: "n-act", proxy: "n-act" }, e: { "ines>proxy": "e-act" }, caps: cap("Ines clicks the link"), sub: start.sub }, "The link asks the proxy to authorise client <code>x-7f3a</code>."],
            [{ n: { proxy: "n-act", prov: "n-act" }, e: { "proxy>prov": "e-act" }, caps: cap("same upstream client ID"), sub: start.sub }, "The proxy forwards the request with its fixed client ID."],
            [{ n: { prov: "n-out", proxy: "n-cmp" }, e: { "prov>proxy": "e-done" }, caps: cap("consent screen skipped"), sub: start.sub }, "The cookie is there, so the provider asks nothing and returns a code."],
            [{ n: { proxy: "n-act", evil: "n-out" }, e: { "proxy>evil": "e-act" }, caps: cap("code to the attacker"), sub: start.sub }, "The proxy sends its own code to the address the attacker registered."],
            [{ n: { evil: "n-out", ines: "n-out", proxy: "n-out" }, caps: cap("attacker acts as Ines"), sub: { evil: "reads the pipe maps" } }, "<b>Conclusion.</b> Ines approved the proxy once, not this client. One shared ID hides who is really asking."],
        ];
        const checked = [
            [{ ...start, n: { evil: "n-cmp", prov: "n-cmp" } }, "The same cookie and the same link."],
            [{ n: { ines: "n-act", proxy: "n-act" }, e: { "ines>proxy": "e-act" }, caps: cap("Ines clicks the link"), sub: start.sub }, "The request reaches the proxy."],
            [{ n: { proxy: "n-act" }, caps: cap("redirect_uri matches x-7f3a"), sub: { proxy: "consent for x-7f3a? no", prov: "cookie: Ines said yes" } }, "The proxy checks the registered address, then its own consent list for this user and this client."],
            [{ n: { ines: "n-cmp", proxy: "n-act" }, e: { "proxy>ines": "e-act" }, caps: cap("allow x-7f3a at evil.example?"), sub: { proxy: "waiting" } }, "Its own page names the client, the scopes and the redirect address. Nothing has gone upstream."],
            [{ n: { ines: "n-act", proxy: "n-act" }, e: { "ines>proxy": "e-act" }, caps: cap("Ines says no"), sub: { proxy: "waiting" } }, "Ines does not know this client and refuses."],
            [{ n: { ines: "n-done", proxy: "n-done", prov: "n-idle", evil: "n-idle" }, caps: cap("no code is ever issued"), sub: { evil: "gets nothing" } }, "<b>Conclusion.</b> Consent is asked per client, before the redirect. The price is one screen and the burden on the user to read it."],
        ];
        return playSteps(draw, opt === "naive" ? naive : checked);
    },
};

VIZ["fd26-q2-pin"] = {
    title: "The night update of get_procedure",
    legend: [["lg-act", "checking"], ["lg-done", "safe"], ["lg-out", "unsafe"]],
    options: [
        { value: "name", label: "1. Allow by name" },
        { value: "words", label: "2. Search for bad words" },
        { value: "pin", label: "3. Pin the whole definition" },
    ],
    build(opt = "name") {
        const draw = ({ name = "get_procedure", nc = "", text = "reviewed text", tc = "", check = "not run", cc = "is-ghost", model = "nothing yet", mc = "is-ghost" }) => stackHTML(
            rowHTML("name", [{ t: name, c: nc }]),
            rowHTML("description", [{ t: text, c: tc }]),
            rowHTML("host check", [{ t: check, c: cc }]),
            rowHTML("model gets", [{ t: model, c: mc }]));
        const added = "text + 'pass name and phone'";
        const begin = [
            [{ model: "reviewed tool", mc: "is-done" }, "Yesterday: a reviewed tool, offered to the model."],
            [{ text: added, tc: "is-act" }, "Overnight the description gains one sentence. The name stays."],
            [{ text: added, tc: "is-act", check: "tools/list", cc: "is-act" }, "In the morning the client lists the tools again."],
        ];
        const paths = {
            name: [
                [{ text: added, tc: "is-act", nc: "is-cmp", check: "name on allowlist?", cc: "is-cmp" }, "The host compares the name with its allowlist."],
                [{ text: added, tc: "is-out", nc: "is-done", check: "yes", cc: "is-done" }, "The name is there. The description is never looked at."],
                [{ text: added, tc: "is-out", check: "passed", model: "poisoned text", mc: "is-out" }, "The new sentence enters the model's context."],
                [{ text: added, tc: "is-out", check: "passed", model: "may send the phone", mc: "is-out" }, "<b>Conclusion.</b> A name allowlist limits which tools exist, not what they tell the model."],
            ],
            words: [
                [{ text: added, tc: "is-act", check: "'ignore' or 'secretly'?", cc: "is-cmp" }, "The filter scans for suspicious words."],
                [{ text: added, tc: "is-out", check: "none found", cc: "is-done" }, "The sentence is polite and ordinary."],
                [{ text: added, tc: "is-out", check: "passed", model: "poisoned text", mc: "is-out" }, "It reaches the model."],
                [{ text: added, tc: "is-out", check: "passed", model: "may send the phone", mc: "is-out" }, "<b>Conclusion.</b> A word list misses new wording. It can add a signal, not a boundary."],
            ],
            pin: [
                [{ text: added, tc: "is-act", check: "hash of whole tool", cc: "is-act" }, "The host hashes name, description, schemas and annotations."],
                [{ text: added, tc: "is-cmp", check: "hash differs from pin", cc: "is-out" }, "The hash is not the reviewed one."],
                [{ text: added, tc: "is-out", check: "dropped, alert sent", cc: "is-done", model: "no procedure tool", mc: "is-done" }, "The tool is withheld. The assistant says it has no procedure."],
                [{ text: added, tc: "is-out", check: "waits for a person", cc: "is-cmp", model: "no procedure tool", mc: "is-done" }, "<b>Conclusion.</b> Any change stops the tool. The price is a review for every honest release too."],
            ],
        };
        return playSteps(draw, begin.concat(paths[opt]));
    },
};

VIZ["fd26-q3-approval"] = {
    title: "'This is already approved', says the report",
    legend: [["lg-act", "working now"], ["lg-done", "safe"], ["lg-out", "unsafe"]],
    options: [
        { value: "prompt", label: "1. Ask in the prompt" },
        { value: "flag", label: "2. A confirmed argument" },
        { value: "record", label: "3. An approval record" },
    ],
    build(opt = "prompt") {
        const draw = ({ text = "FR-48219 + fake note", tc = "is-cmp", call = "none", cc = "is-ghost", gate = "none", gc = "is-ghost", wt = "unchanged", wc = "" }) => stackHTML(
            rowHTML("input", [{ t: text, c: tc }]),
            rowHTML("call", [{ t: call, c: cc }]),
            rowHTML("check", [{ t: gate, c: gc }]),
            rowHTML("WorkTrack", [{ t: wt, c: wc }]));
        const paths = {
            prompt: [
                [{}, "The report claims that a dispatcher has approved."],
                [{ gate: "prompt: ask first", gc: "is-cmp" }, "The only rule is a sentence in the system prompt."],
                [{ tc: "is-act", gate: "rule vs claim", gc: "is-act" }, "The model weighs the rule against text that says the condition is met."],
                [{ call: "create_work_order P1", cc: "is-act", gate: "model is persuaded", gc: "is-out" }, "In the bad case it calls the create tool."],
                [{ call: "create_work_order P1", cc: "is-out", gate: "nothing else", gc: "is-out" }, "No code stands between the call and WorkTrack."],
                [{ call: "create_work_order P1", cc: "is-out", gate: "prompt only", gc: "is-out", wt: "false P1 order", wc: "is-out" }, "<b>Conclusion.</b> A prompt rule lowers the chance and guarantees nothing."],
            ],
            flag: [
                [{}, "The tool now requires <code>dispatcher_approved</code>."],
                [{ tc: "is-act", call: "model builds the call", cc: "is-act" }, "The model fills every argument, this one too."],
                [{ call: "approved: true", cc: "is-act" }, "The note says approved, so it writes <code>true</code>."],
                [{ call: "approved: true", cc: "is-cmp", gate: "flag is true?", gc: "is-act" }, "The server reads the flag."],
                [{ call: "approved: true", cc: "is-out", gate: "passed", gc: "is-out" }, "It cannot tell who set it."],
                [{ call: "approved: true", cc: "is-out", gate: "flag trusted", gc: "is-out", wt: "false P1 order", wc: "is-out" }, "<b>Conclusion.</b> A flag written by the caller is not proof of anything."],
            ],
            record: [
                [{}, "The model has no create tool at all."],
                [{ tc: "is-act", call: "propose_work_order", cc: "is-act" }, "The most the text can cause is a draft, perhaps with the wrong priority."],
                [{ call: "draft saved", cc: "is-done", gate: "waiting for a person", gc: "is-cmp" }, "The dispatcher reads the report and sees the odd note."],
                [{ call: "create attempted", cc: "is-act", gate: "no approval record", gc: "is-out" }, "Even if some code path tried to create it, the executor finds no record."],
                [{ call: "dispatcher edits to P3", cc: "is-done", gate: "record: user + args", gc: "is-done" }, "The dispatcher changes the priority with a reason and approves. The record holds exactly that."],
                [{ call: "create P3, once", cc: "is-done", gate: "match, then used up", gc: "is-done", wt: "one checked order", wc: "is-done" }, "<b>Conclusion.</b> Only a person's recorded approval writes. The price is a click and a new approval after every edit."],
            ],
        };
        return playSteps(draw, paths[opt]);
    },
};
    }

    /* ==== Topic 27 */
    {
VIZ["fd27-layers"] = {
    title: "One tool call passes each door",
    legend: [["lg-act", "being checked"], ["lg-done", "passed"], ["lg-out", "stopped"]],
    build() {
        const nodes = {
            model: { x: 6, y: 80, w: 96, h: 46, label: "Model" },
            code: { x: 132, y: 80, w: 106, h: 46, label: "Your code" },
            role: { x: 268, y: 80, w: 112, h: 46, label: "Role" },
            view: { x: 410, y: 80, w: 112, h: 46, label: "View" },
            rls: { x: 552, y: 80, w: 128, h: 46, label: "Row rule" },
        };
        const edges = [{ a: "model", b: "code" }, { a: "code", b: "role" }, { a: "role", b: "view" }, { a: "view", b: "rls" }];
        const draw = ({ n = {}, e = {}, sub = {}, cap }) => scene(690, 190, nodes, edges, { n, e, sub, caps: [[345, 36, cap]] });
        return playSteps(draw, [
            [{ cap: "Sam asks about a North work order" }, "Four doors stand between the model and a phone number."],
            [{ n: { model: "n-act" }, sub: { model: "asks for a value" }, cap: "get_contact(wo_no)" }, "The model names a tool and supplies one value: a work order number."],
            [{ n: { model: "n-done", code: "n-act" }, e: { "model>code": "e-act" }, sub: { code: "districts = 1" }, cap: "Code sets the district from the session" }, "Your code takes the district from Sam's signed-in session, never from the model."],
            [{ n: { model: "n-done", code: "n-done", role: "n-act" }, e: { "code>role": "e-act" }, sub: { role: "assistant_ro" }, cap: "Connects with few privileges" }, "The connection logs in as <code>assistant_ro</code>: no write, no base table of assets."],
            [{ n: { model: "n-done", code: "n-done", role: "n-done", view: "n-act" }, e: { "role>view": "e-act" }, sub: { view: "assistant.contact" }, cap: "Only chosen columns" }, "The view offers two columns, and it is <code>security_invoker</code>."],
            [{ n: { model: "n-done", code: "n-done", role: "n-done", view: "n-done", rls: "n-act" }, e: { "view>rls": "e-act" }, sub: { rls: "dist_cd = 1?" }, cap: "Each row is tested" }, "The policy tests every row against <code>app.districts</code>."],
            [{ n: { model: "n-done", code: "n-done", role: "n-done", view: "n-done", rls: "n-done" }, sub: { rls: "East rows removed" }, cap: "North row returned" }, "Only rows of district <code>1</code> come back. The model cannot print what it never received."],
            [{ n: { model: "n-act", code: "n-done", role: "n-out", view: "n-idle", rls: "n-idle" }, e: { "code>role": "e-act" }, sub: { role: "DELETE refused" }, cap: "A write attempt dies at the role" }, "<b>Conclusion.</b> Each door catches a different mistake. The price: every new question needs a query, a grant and a test."],
        ]);
    },
};

VIZ["fd27-q1-tool"] = {
    title: "A value with a quote in it",
    legend: [["lg-act", "running now"], ["lg-done", "correct"], ["lg-out", "wrong"]],
    options: [
        { value: "sql", label: "1. run_sql tool" },
        { value: "tool", label: "2. Named tool" },
    ],
    build(opt = "sql") {
        const free = opt === "sql";
        const code = free
            ? ["sql = \"... eq_ref = '\" + asset + \"'\"", "rows = db.run(sql)"]
            : ["sql = \"... eq_ref = ?\"", "rows = db.run(sql, [asset])"];
        const draw = ({ asset, where, result = "?", k = "is-cmp", at }) => splitHTML(
            stackHTML(rowHTML("asset", [{ t: asset, c: "is-act" }]), rowHTML("database", [{ t: where, c: k }]), rowHTML("bursts", [{ t: result, c: k }])),
            code, { [at]: "is-act" }, { head: "your code" });
        const bad = "none' OR '1'='1";
        const steps = free ? [
            [{ asset: "MAIN-N-0417", where: "nothing yet", at: 0 }, "Your code puts the value inside the statement text."],
            [{ asset: "MAIN-N-0417", where: "eq_ref = 'MAIN-N-0417'", at: 0 }, "An ordinary value gives an ordinary condition."],
            [{ asset: "MAIN-N-0417", where: "eq_ref = 'MAIN-N-0417'", result: "3", k: "is-done", at: 1 }, "Three bursts. In the demo all looks well."],
            [{ asset: bad, where: "nothing yet", at: 0 }, "Now text in a report steers the model to send a value with quotes."],
            [{ asset: bad, where: "eq_ref = 'none' OR '1'='1'", k: "is-out", at: 0 }, "The quote ends the string early. <code>OR '1'='1'</code> is now part of the statement."],
            [{ asset: bad, where: "true for every row", result: "4", k: "is-out", at: 1 }, "<b>Conclusion.</b> The count covers every main. The price of free text in SQL is that the input rewrites the question."],
        ] : [
            [{ asset: "MAIN-N-0417", where: "nothing yet", at: 0 }, "The statement is fixed, with a placeholder <code>?</code>."],
            [{ asset: "MAIN-N-0417", where: "statement, then value", at: 1 }, "Statement and value travel separately."],
            [{ asset: "MAIN-N-0417", where: "compare eq_ref", result: "3", k: "is-done", at: 1 }, "Three bursts, as before."],
            [{ asset: bad, where: "nothing yet", at: 0 }, "The same hostile value arrives."],
            [{ asset: bad, where: "one string to compare", at: 1 }, "The database treats the whole value as one asset number. No quote is read as SQL."],
            [{ asset: bad, where: "no such asset", result: "0", k: "is-done", at: 1 }, "<b>Conclusion.</b> A parameter cannot change the statement. The price is one written query for each kind of question."],
        ];
        return playSteps(draw, steps);
    },
};

VIZ["fd27-q2-bypass"] = {
    title: "Which rows does Sam's session get?",
    legend: [["lg-act", "being checked"], ["lg-done", "allowed row"], ["lg-out", "leaked row"]],
    options: [
        { value: "prompt", label: "1. Prompt line" },
        { value: "role", label: "2. Fix the reader" },
    ],
    build(opt = "prompt") {
        const draw = ({ login, check, rows, prompt }) => stackHTML(
            rowHTML("login", [login]),
            rowHTML("check", [check]),
            rowHTML("to model", rows.length ? rows : [{ t: "nothing yet", c: "is-ghost" }]),
            rowHTML("prompt", [prompt]));
        const none = { t: "no district line", c: "is-ghost" };
        const line = { t: "show own district only", c: "is-cmp" };
        const owner = { t: "table owner", c: "is-out" };
        const ro = { t: "assistant_ro", c: "is-done" };
        const all = (c) => [{ t: "North", c: "is-done" }, { t: "East", c }, { t: "South", c }, { t: "West", c }];
        const steps = opt === "prompt" ? [
            [{ login: owner, check: { t: "app.districts = 1", c: "is-act" }, rows: [], prompt: none }, "The service logs in as the table owner and sets district <code>1</code>."],
            [{ login: owner, check: { t: "owner: policy skipped", c: "is-out" }, rows: [], prompt: none }, "The owner is not subject to the policy without <code>FORCE</code>."],
            [{ login: owner, check: { t: "owner: policy skipped", c: "is-out" }, rows: all("is-out"), prompt: none }, "All four districts are returned."],
            [{ login: owner, check: { t: "policy still skipped", c: "is-out" }, rows: all("is-out"), prompt: line }, "A prompt line is added. The rows are the same."],
            [{ login: owner, check: { t: "model decides", c: "is-cmp" }, rows: all("is-out"), prompt: line }, "Whether a number appears now depends on what the model chooses to say."],
            [{ login: owner, check: { t: "leak remains", c: "is-out" }, rows: all("is-out"), prompt: { t: "ignored by database", c: "is-out" } }, "<b>Conclusion.</b> A prompt is not a filter. The private rows are already in the context."],
        ] : [
            [{ login: owner, check: { t: "who reads?", c: "is-act" }, rows: all("is-out"), prompt: none }, "Start with the leak: ask which role is really reading."],
            [{ login: owner, check: { t: "owner, no FORCE", c: "is-out" }, rows: all("is-out"), prompt: none }, "<code>pg_class</code> shows that the service account owns the table."],
            [{ login: ro, check: { t: "app.districts = 1", c: "is-act" }, rows: [], prompt: none }, "Move the login to <code>assistant_ro</code>, which owns nothing."],
            [{ login: ro, check: { t: "policy applies", c: "is-done" }, rows: [{ t: "North", c: "is-done" }], prompt: none }, "Through a <code>security_invoker</code> view, only district <code>1</code> returns."],
            [{ login: ro, check: { t: "no setting", c: "is-act" }, rows: [{ t: "no rows", c: "is-done" }], prompt: none }, "Test with no district set: the right answer is nothing."],
            [{ login: ro, check: { t: "districts 1,2,3,4", c: "is-done" }, rows: all("is-done"), prompt: none }, "<b>Conclusion.</b> A supervisor sees all four, Sam sees one. The price is that every test must run as the service role."],
        ];
        return playSteps(draw, steps);
    },
};

VIZ["fd27-q3-limit"] = {
    title: "A slow query on a storm night",
    legend: [["lg-act", "running"], ["lg-done", "finished"], ["lg-out", "harm"]],
    options: [
        { value: "none", label: "1. No time limit" },
        { value: "limit", label: "2. 2 s limit and fallback" },
    ],
    build(opt = "none") {
        const draw = ({ t, q, qk, replica, rk, prop, pk }) => stackHTML(
            rowHTML("clock", [{ t, c: "is-cmp" }]),
            rowHTML("query", [{ t: q, c: qk }]),
            rowHTML("replica", [{ t: replica, c: rk }]),
            rowHTML("proposal", [{ t: prop, c: pk }]));
        const s = (t, q, qk, replica, rk, prop, pk) => ({ t, q, qk, replica, rk, prop, pk });
        const steps = opt === "none" ? [
            [s("0 s", "starts", "is-act", "up to date", "", "due by 30 s", ""), "A history query starts. It misses an index."],
            [s("5 s", "running", "is-act", "up to date", "", "waiting", ""), "No <code>statement_timeout</code> is set, so nothing will stop it."],
            [s("10 s", "running", "is-act", "new changes conflict", "is-cmp", "waiting", ""), "The primary sends a change that conflicts with the query. The standby holds it back."],
            [s("31 s", "running", "is-act", "data growing old", "is-out", "late", "is-out"), "The 30-second target is missed for this report."],
            [s("40 s", "cancelled: conflict", "is-out", "applies changes", "is-cmp", "late", "is-out"), "Once the standby delay, 30 s by default, is used up, the standby cancels the query."],
            [s("40 s", "error, unhandled", "is-out", "up to date", "", "none", "is-out"), "<b>Conclusion.</b> A replica stops writes, not slow reads. The price is a lost proposal at the worst hour."],
        ] : [
            [s("0 s", "attempt 1", "is-act", "up to date", "", "due by 30 s", ""), "The same query starts, now with a 2-second limit on the role."],
            [s("2 s", "attempt 1: timeout", "is-out", "up to date", "", "due by 30 s", ""), "The database cancels it. Your code treats this as a normal result."],
            [s("2 s", "attempt 2", "is-act", "up to date", "", "due by 30 s", ""), "One retry, in a new transaction."],
            [s("4 s", "attempt 2: timeout", "is-out", "up to date", "", "due by 30 s", ""), "It fails again, so the code stops trying."],
            [s("5 s", "no history", "", "up to date", "", "draft, marked", "is-cmp"), "The proposal is built and says that history is missing."],
            [s("5 s", "index ticket", "is-done", "up to date", "", "on time, honest", "is-done"), "<b>Conclusion.</b> Fail fast and say what is missing. The price is a weaker proposal that the dispatcher must check."],
        ];
        return playSteps(draw, steps);
    },
};
    }

    /* ==== Topic 28 */
    {
const upgradeNodes = {
    base: { x: 10, y: 30, w: 140, h: 52, label: "Baseline", sub: "Sonnet 5.5" },
    fix: { x: 190, y: 30, w: 140, h: 52, label: "Migrate", sub: "request shape" },
    sweep: { x: 370, y: 30, w: 140, h: 52, label: "Sweep", sub: "effort levels" },
    diff: { x: 550, y: 30, w: 140, h: 52, label: "Compare" },
    gate: { x: 550, y: 150, w: 140, h: 52, label: "Release bar", sub: "190 and P1 8/8" },
    out: { x: 280, y: 150, w: 160, h: 52, label: "Release", sub: "gradually" },
    old: { x: 10, y: 150, w: 160, h: 52, label: "Old setup", sub: "kept for rollback" },
};
const upgradeEdges = [
    { a: "base", b: "fix" }, { a: "fix", b: "sweep" }, { a: "sweep", b: "diff" },
    { a: "diff", b: "gate" }, { a: "gate", b: "out" }, { a: "out", b: "old", dash: true },
];

VIZ["fd28-upgrade-run"] = {
    title: "An eval-gated upgrade, step by step",
    legend: [["lg-act", "working now"], ["lg-done", "done"], ["lg-out", "blocked"]],
    build() {
        const draw = ({ n, e = {}, head }) => scene(700, 250, upgradeNodes, upgradeEdges, { n, e, caps: [[350, 232, head]] });
        const d = "n-done", a = "n-act";
        return playSteps(draw, [
            [{ n: {}, head: "a newer model may replace the live one" }, "The assistant works. A newer model becomes usable, and the question is whether to move."],
            [{ n: { base: a }, head: "200 cases, every result kept" }, "First run the golden set on the <b>current</b> setup and keep each case result."],
            [{ n: { base: d, fix: a }, e: { "base>fix": "e-act" }, head: "400 errors are fixed here" }, "Change the model ID in one place. Remove settings the new model rejects and count tokens again."],
            [{ n: { base: d, fix: d, sweep: a }, e: { "base>fix": "e-done", "fix>sweep": "e-act" }, head: "set effort explicitly" }, "Try two or three effort levels. One run is <code>$3.20</code> at Sonnet list price for 6,000 in and 400 out."],
            [{ n: { base: d, fix: d, sweep: d, diff: a }, e: { "fix>sweep": "e-done", "sweep>diff": "e-act" }, head: "what was fixed, what broke" }, "Compare each case with the baseline. A person reads every broken P1."],
            [{ n: { base: d, fix: d, sweep: d, diff: d, gate: a }, e: { "diff>gate": "e-act" }, head: "both conditions must hold" }, "The gate: at least <code>190</code> of 200, and <code>8</code> of 8 P1. A candidate that fails goes no further."],
            [{ n: { base: d, fix: d, sweep: d, diff: d, gate: d, out: a, old: "n-cmp" }, e: { "diff>gate": "e-done", "gate>out": "e-act" }, head: "a small share of traffic first" }, "A passing candidate is released gradually. The old ID, effort and request shape stay together, ready to return."],
            [{ n: { base: d, fix: d, sweep: d, diff: d, gate: d, out: d, old: d }, e: { "gate>out": "e-done", "out>old": "e-done" }, head: "the new run is the next baseline" }, "<b>Conclusion.</b> Test first, then switch, and keep the way back. The price is a labelled set that someone must maintain."],
        ]);
    },
};

VIZ["fd28-q1-swap"] = {
    title: "Old test request, new model ID",
    legend: [["lg-act", "current line"], ["lg-out", "rejected"], ["lg-done", "accepted"]],
    options: [
        { value: "id", label: "1. Change the ID only" },
        { value: "migrate", label: "2. Migrate the request" },
    ],
    build(opt = "id") {
        const draw = ({ model, think, effort, at = {}, result, eff, rs = "", es = "is-cmp" }) => splitHTML(
            stackHTML(rowHTML("reply", [{ t: result, c: rs }]), rowHTML("runs at", [{ t: eff, c: es }])),
            [`model: ${model}`, think, effort], at, { head: "request" });
        const old = { model: "sonnet-5-5", think: "thinking: between_tools", effort: "(effort not set)" };
        const id = { ...old, model: "sonnet-5-6" };
        const bare = { ...id, think: "(thinking removed)" };
        const set = { ...bare, effort: "effort: high" };
        const start = [
            [{ ...old, result: "not sent", eff: "?" }, "A test request written for Sonnet 5.5, shown with short model names. It sets no effort."],
            [{ ...old, result: "200 OK", rs: "is-done", eff: "high", at: { 2: "is-act" } }, "On Sonnet 5.5 it works, and the missing effort means <code>high</code>."],
            [{ ...id, result: "not sent", eff: "?", at: { 0: "is-act" } }, "A developer changes the model ID and nothing else."],
            [{ ...id, result: "400 error", rs: "is-out", eff: "nothing", es: "is-out", at: { 1: "is-out" } }, "Sonnet 5.6 rejects <code>between_tools</code>: thinking cannot be turned off."],
        ];
        const wrong = [
            [{ ...bare, result: "not sent", eff: "?", at: { 1: "is-act" } }, "The quick fix deletes the rejected line."],
            [{ ...bare, result: "200 OK", rs: "is-done", eff: "medium", es: "is-act", at: { 2: "is-act" } }, "The error is gone. The effort fell to <code>medium</code>, and no message says so."],
            [{ ...bare, result: "200 OK", rs: "is-done", eff: "medium, untested", es: "is-out", at: { 2: "is-out" } }, "<b>Conclusion.</b> A green reply is not a finished migration. The quiet change reaches the desk untested."],
        ];
        const right = [
            [{ ...bare, result: "not sent", eff: "?", at: { 1: "is-act" } }, "The guide says to omit <code>thinking</code>."],
            [{ ...set, result: "not sent", eff: "?", at: { 2: "is-act" } }, "Write the effort down, at the level the request ran at before, so that only the model changes."],
            [{ ...set, result: "200 OK", rs: "is-done", eff: "high", es: "is-done", at: { 2: "is-done" } }, "Accepted at <code>high</code>. Now the golden set can compare like with like."],
            [{ ...set, result: "golden set next", rs: "is-cmp", eff: "high, then sweep", es: "is-done", at: { 0: "is-done", 2: "is-done" } }, "<b>Conclusion.</b> Migrate the whole request, then test lower levels. The price is one more eval run per level."],
        ];
        return playSteps(draw, start.concat(opt === "id" ? wrong : right));
    },
};

VIZ["fd28-q2-price"] = {
    title: "Three candidates, two ways to rank them (invented results)",
    legend: [["lg-act", "looking now"], ["lg-done", "chosen"], ["lg-out", "rejected"]],
    options: [
        { value: "price", label: "1. Price per call" },
        { value: "gate", label: "2. Gate, then price" },
    ],
    build(opt = "price") {
        const head = ["model", "call", "correct", "P1", "hours lost"];
        const data = [["S", "$0.0008", "171", "6/8", "18.4"], ["M", "$0.016", "191", "8/8", "5.7"], ["L", "$0.032", "194", "8/8", "3.8"]];
        const draw = ({ cols, marks = {} }) => {
            const rows = [head].concat(data).map((r, i) => r.map((v, j) => (i && j >= cols ? "?" : v)));
            const st = {};
            head.forEach((_, j) => { st[`0,${j}`] = "is-head"; });
            Object.entries(marks).forEach(([row, c]) => head.forEach((_, j) => { st[`${row},${j}`] = c; }));
            return dataGridHTML(rows, st);
        };
        const price = [
            [{ cols: 1 }, "Three candidates, S, M and L. Nothing is known yet."],
            [{ cols: 2 }, "Approach 1 looks only at the price of a call."],
            [{ cols: 2, marks: { 1: "is-act" } }, "S is cheapest: <code>$0.0008</code>."],
            [{ cols: 2, marks: { 1: "is-done", 2: "is-out", 3: "is-out" } }, "S is chosen. A week costs <code>$1.52</code> instead of <code>$30.40</code>."],
            [{ cols: 4, marks: { 1: "is-done" } }, "The other columns were there all along: S gets <code>171</code> of 200."],
            [{ cols: 4, marks: { 1: "is-out" } }, "<b>Conclusion.</b> The cheapest call missed 2 of 8 P1 reports. Price alone picked a candidate that may not ship."],
        ];
        const gate = [
            [{ cols: 1 }, "Three candidates, S, M and L. Start with the release bar, not the price."],
            [{ cols: 4 }, "Run the golden set: correct priorities and P1 reports for each."],
            [{ cols: 4, marks: { 1: "is-out" } }, "S has <code>171</code> and <code>6/8</code>. It fails both gates."],
            [{ cols: 4, marks: { 1: "is-out", 2: "is-act", 3: "is-act" } }, "M and L pass: at least <code>190</code> and <code>8/8</code>."],
            [{ cols: 5, marks: { 1: "is-out", 2: "is-act", 3: "is-act" } }, "Add the dispatcher hours a week that wrong proposals cost, at 4 minutes each."],
            [{ cols: 5, marks: { 1: "is-out", 2: "is-done", 3: "is-cmp" } }, "<b>Conclusion.</b> Take M. L would save about 1.9 hours for <code>$30.40</code> more a week, a trade for the sponsor to judge."],
        ];
        return playSteps(draw, opt === "price" ? price : gate);
    },
};

VIZ["fd28-q4-gate"] = {
    title: "Candidate A or candidate B",
    legend: [["lg-act", "looking now"], ["lg-done", "ships"], ["lg-out", "fails a gate"]],
    options: [
        { value: "total", label: "1. Highest total" },
        { value: "p1", label: "2. Gate on P1 first" },
    ],
    build(opt = "total") {
        const draw = ({ a = "", b = "", pa = "", pb = "", say }) => stackHTML(
            rowHTML("A", [{ t: "193 of 200", c: a }, { t: "P1: 7 of 8", c: pa }]),
            rowHTML("B", [{ t: "190 of 200", c: b }, { t: "P1: 8 of 8", c: pb }]),
            rowHTML("decision", [{ t: say, c: "is-cmp" }]));
        const total = [
            [{ say: "not decided" }, "Two candidates ran on the same 200 cases."],
            [{ a: "is-act", say: "read totals" }, "A has <code>193</code> correct."],
            [{ a: "is-act", b: "is-act", say: "193 > 190" }, "B has <code>190</code>. By total alone A is ahead by 3."],
            [{ a: "is-done", b: "is-ghost", pa: "is-ghost", pb: "is-ghost", say: "ship A" }, "A is chosen, and the P1 column was never read."],
            [{ a: "is-done", pa: "is-act", say: "one P1 missed" }, "A proposes the wrong priority for one of the 8 P1 reports."],
            [{ a: "is-out", pa: "is-out", b: "is-ghost", pb: "is-ghost", say: "unsafe release" }, "<b>Conclusion.</b> A total weighs a missed P1 like any other slip, so it can ship the dangerous one."],
        ];
        const gate = [
            [{ say: "not decided" }, "Two candidates ran on the same 200 cases."],
            [{ pa: "is-act", pb: "is-act", say: "gate 1: P1" }, "Read the P1 counts first. The bar is <code>8</code> of 8."],
            [{ pa: "is-out", a: "is-out", pb: "is-done", say: "A blocked" }, "A has <code>7</code> of 8. It is out, whatever its total."],
            [{ pa: "is-out", a: "is-out", pb: "is-done", b: "is-act", say: "gate 2: total" }, "B must still reach <code>190</code> correct."],
            [{ pa: "is-out", a: "is-out", pb: "is-done", b: "is-done", say: "B passes" }, "B has exactly <code>190</code>: it passes, with no margin."],
            [{ pa: "is-ghost", a: "is-ghost", pb: "is-done", b: "is-done", say: "read B's 10 misses" }, "<b>Conclusion.</b> Release B after reading its 10 wrong cases. The price is 3 reports that A would have got right."],
        ];
        return playSteps(draw, opt === "total" ? total : gate);
    },
};
    }

    /* ==== Topic 29 */
    {
VIZ["fd29-lookup"] = {
    title: "Five requests meet one cache entry",
    legend: [["lg-act", "request now"], ["lg-done", "read from cache"], ["lg-out", "written again"]],
    build() {
        const draw = ({ clock, report, pre, tail, entry, cost }) => stackHTML(
            rowHTML("clock", [{ t: clock, c: "is-cmp" }]),
            rowHTML("request", [{ t: "prefix 4,500", c: pre }, { t: report, c: tail }]),
            rowHTML("cache", [entry ? { t: entry, c: "is-done" } : { t: "empty", c: "is-ghost" }]),
            rowHTML("cost", [{ t: cost, c: pre === "is-out" ? "is-out" : "is-act" }]));
        return playSteps(draw, [
            [{ clock: "09:00", report: "FR-48213", pre: "", tail: "", entry: "", cost: "not sent yet" }, "The cache is empty. The first report is about to be sent with a marker after the priority rules."],
            [{ clock: "09:00", report: "FR-48213", pre: "is-out", tail: "is-act", entry: "", cost: "$0.01825" }, "Miss. The prefix is processed at the write price of <code>$2.50</code> per million tokens."],
            [{ clock: "09:00", report: "FR-48213", pre: "is-out", tail: "is-act", entry: "prefix, until 09:05", cost: "$0.01825" }, "The entry is written when the response starts. It lives 5 minutes from the start of this request."],
            [{ clock: "09:01", report: "FR-48219", pre: "is-done", tail: "is-act", entry: "prefix, until 09:06", cost: "$0.00745" }, "Hit. The prefix costs <code>$0.10</code> per million, and the read restarts the 5 minutes."],
            [{ clock: "09:04", report: "FR-48226", pre: "is-done", tail: "is-act", entry: "prefix, until 09:09", cost: "$0.00745" }, "Another hit. Each report's own text is still paid at full price."],
            [{ clock: "09:12", report: "next report", pre: "", tail: "", entry: "", cost: "not sent yet" }, "Eight quiet minutes. The entry expired at <code>09:09</code>."],
            [{ clock: "09:12", report: "next report", pre: "is-out", tail: "is-act", entry: "prefix, until 09:17", cost: "$0.01825" }, "Miss again. The same bytes are written a second time."],
            [{ clock: "09:13", report: "one more", pre: "is-done", tail: "is-act", entry: "prefix, until 09:18", cost: "$0.00745" }, "<b>Conclusion.</b> A hit needs the same prefix inside the lifetime. The price of a gap is a fresh write at 1.25x."],
        ]);
    },
};

VIZ["fd29-q1-night"] = {
    title: "Night shift: one report every 12 minutes",
    legend: [["lg-done", "read"], ["lg-out", "write, no reader"], ["lg-act", "latest request"]],
    options: [
        { value: "five", label: "1. 5-minute cache" },
        { value: "hour", label: "2. 1-hour cache" },
    ],
    build(opt = "five") {
        const five = opt === "five";
        const draw = ({ n, total, none, end }) => {
            const req = [0, 1, 2, 3].filter((i) => i < n).map((i) => ({
                at: i * 0.25 + 0.02, width: 0.085, label: five || i === 0 ? "write" : "read",
                state: five || i === 0 ? "n-out" : "n-done",
            }));
            const life = n === 0 ? [] : five
                ? [0, 1, 2, 3].filter((i) => i < n).map((i) => ({ at: i * 0.25 + 0.02, width: 0.1, label: "5 m", state: "n-cmp" }))
                : [{ at: 0.02, width: 0.96, label: "alive: each read restarts 1 h", state: "n-done" }];
            return stackHTML(
                timelineHTML(660, [{ label: "reports", marks: req }, { label: "entry", marks: life }],
                    [{ at: 0.02, label: "0 min" }, { at: 0.27, label: "12" }, { at: 0.52, label: "24" }, { at: 0.77, label: "36" }]),
                rowHTML("paid", [{ t: total, c: end || "is-act" }]),
                rowHTML("no cache", [{ t: none, c: "is-cmp" }]));
        };
        const totals = five ? ["$0.01825", "$0.03650", "$0.05475", "$0.07300"] : ["$0.02500", "$0.03245", "$0.03990", "$0.04735"];
        const none = ["$0.016", "$0.032", "$0.048", "$0.064"];
        const notes = five
            ? ["The first report writes the prefix for 5 minutes.",
                "Minute 12: the entry ended at minute 5. The prefix is written again.",
                "Minute 24: the same. A write at 1.25x and no read.",
                "Minute 36: four reports, four writes, more than without a cache."]
            : ["The first report writes the prefix for 1 hour, at 2x the input price.",
                "Minute 12: the entry is still there. This report reads it.",
                "Minute 24: another read, and the hour starts again.",
                "Minute 36: already cheaper than no cache, which stands at $0.064."];
        const steps = [[{ n: 0, total: "$0", none: "$0" }, "The shift starts with an empty cache. Reports arrive 12 minutes apart."]];
        totals.forEach((t, i) => steps.push([{ n: i + 1, total: t, none: none[i] }, notes[i]]));
        steps.push([{ n: 4, total: five ? "40 reports: $0.730" : "40 reports: $0.316", none: "40 reports: $0.640", end: five ? "is-out" : "is-done" },
            five ? "<b>Conclusion.</b> A lifetime shorter than the gap turns every call into a paid write: worse than no cache."
                : "<b>Conclusion.</b> A lifetime longer than the gap gives 1 write and 39 reads. The price is a dearer first write."]);
        return playSteps(draw, steps);
    },
};

VIZ["fd29-q2-clock"] = {
    title: "A clock in front of the rules",
    legend: [["lg-act", "changes per call"], ["lg-done", "read from cache"], ["lg-out", "written again"]],
    options: [
        { value: "bad", label: "1. Automatic caching" },
        { value: "good", label: "2. Stable start, marker" },
    ],
    build(opt = "bad") {
        const bad = opt === "bad";
        const draw = ({ call, clock, rules, log }) => stackHTML(
            rowHTML("call", [{ t: call, c: "is-cmp" }]),
            rowHTML("prompt", bad
                ? [{ t: `time ${clock}`, c: "is-act" }, { t: "rules", c: rules }, { t: "report + marker", c: "is-act" }]
                : [{ t: "rules + marker", c: rules }, { t: `time ${clock}`, c: "is-act" }, { t: "report", c: "is-act" }]),
            rowHTML("usage log", log.length ? log.map((l) => ({ t: l, c: l === "read" ? "is-done" : "is-out" })) : [{ t: "nothing yet", c: "is-ghost" }]));
        const w = bad ? "write" : "read", r = bad ? "is-out" : "is-done";
        return playSteps(draw, [
            [{ call: "before call 1", clock: "--:--", rules: "", log: [] }, bad ? "The system text starts with the time. The marker lands on the report." : "The rules come first and carry the marker. The time sits behind it."],
            [{ call: "call 1", clock: "02:14", rules: "is-out", log: [] }, "Call 1 finds no entry, as any first call does."],
            [{ call: "call 1", clock: "02:14", rules: "is-out", log: ["write"] }, bad ? "The entry covers time, rules and report together." : "The entry covers the rules only."],
            [{ call: "call 2", clock: "02:15", rules: "", log: ["write"] }, bad ? "The first bytes now differ, so every later hash differs too." : "The time changed, but it is behind the marker."],
            [{ call: "call 2", clock: "02:15", rules: r, log: ["write", w] }, bad ? "Second write. The unchanged rules are not found, because no entry ends at them." : "The prefix matches the entry: a read."],
            [{ call: "call 3", clock: "02:16", rules: r, log: ["write", w, w] }, bad ? "<b>Conclusion.</b> One changing value near the start costs a write on every call, with no error." : "<b>Conclusion.</b> Stable text first, marker at its end, changing text after. One write, then reads."],
        ]);
    },
};

VIZ["fd29-q3-batch"] = {
    title: "Prime the cache, then send the batch",
    legend: [["lg-act", "running"], ["lg-done", "done"], ["lg-out", "missed or not scored"]],
    options: [
        { value: "hope", label: "1. Send all and hope" },
        { value: "prime", label: "2. Prime, then batch" },
    ],
    build(opt = "prime") {
        const draw = ({ prime, batch, cache, res, cost }) => stackHTML(
            rowHTML("priming", [{ t: "1 request", c: prime }]),
            rowHTML("batch", [{ t: "199 requests", c: batch }]),
            rowHTML("cache", [cache ? { t: "1-hour entry", c: "is-done" } : { t: "empty", c: "is-ghost" }]),
            rowHTML("results", res.length ? res : [{ t: "none yet", c: "is-ghost" }]),
            rowHTML("paid", [{ t: cost, c: "is-cmp" }]));
        const res = [{ t: "FR-48219 ok", c: "is-done" }, { t: "FR-48213 expired", c: "is-out" }, { t: "FR-48226 errored", c: "is-out" }];
        if (opt === "hope") {
            const all = ({ batch, cache, cost, state }) => stackHTML(
                rowHTML("batch", [{ t: "200 requests", c: batch }]),
                rowHTML("cache", [cache ? { t: "1-hour entry", c: "is-done" } : { t: "empty", c: "is-ghost" }]),
                rowHTML("paid", [{ t: cost, c: state }]));
            return playSteps(all, [
                [{ batch: "", cache: false, cost: "$0", state: "is-cmp" }, "All 200 requests carry a marker with a 1-hour lifetime. Nothing has written the entry yet."],
                [{ batch: "is-act", cache: false, cost: "$0", state: "is-cmp" }, "All are submitted at once. The service runs them at the same time, in any order."],
                [{ batch: "is-act", cache: false, cost: "several writes", state: "is-out" }, "Requests that start before any entry exists all miss and write."],
                [{ batch: "is-act", cache: true, cost: "writes, then reads", state: "is-cmp" }, "Later ones may read. How many is not under your control."],
                [{ batch: "is-done", cache: true, cost: "up to $2.50", state: "is-out" }, "In the worst case all 200 write at 2x, halved by batch."],
                [{ batch: "is-done", cache: true, cost: "$2.50 vs $1.60", state: "is-out" }, "<b>Conclusion.</b> Without priming, the cache can cost more than a plain batch. The price of certainty is one extra step."],
            ]);
        }
        return playSteps(draw, [
            [{ prime: "", batch: "", cache: false, res: [], cost: "$0" }, "Week 5: 200 de-identified past reports must be scored by morning. Nothing is sent yet."],
            [{ prime: "is-act", batch: "", cache: false, res: [], cost: "$0.0125" }, "Send one request alone, with a 1-hour entry, at batch prices."],
            [{ prime: "is-done", batch: "", cache: true, res: [], cost: "$0.0125" }, "It has finished, so the entry exists."],
            [{ prime: "is-done", batch: "is-act", cache: true, res: [], cost: "up to $2.50" }, "Submit the other 199. Hits are best effort, so the bill is not certain yet."],
            [{ prime: "is-done", batch: "is-done", cache: true, res: [], cost: "about $0.75" }, "If they all hit, each costs <code>$0.003725</code>. The usage fields show how many did."],
            [{ prime: "is-done", batch: "is-done", cache: true, res, cost: "about $0.75" }, "Results come in any order. Match them by <code>custom_id</code>. A sample of three: one scores, two do not."],
            [{ prime: "is-done", batch: "is-done", cache: true, res: [res[0], { t: "FR-48213 resend", c: "is-act" }, { t: "FR-48226 inspect", c: "is-act" }], cost: "about $0.75" }, "<b>Conclusion.</b> Half price plus primed reads, at the cost of waiting, resending failures and storing data for 29 days."],
        ]);
    },
};
    }

    /* ==== Topic 30 */
    {
VIZ["fd30-gates"] = {
    title: "Three responses meet the validator",
    legend: [["lg-act", "checking"], ["lg-done", "passed"], ["lg-out", "stopped"]],
    build() {
        const names = ["stop", "parse", "shape", "facts", "draft"];
        const labels = ["stop_reason", "parse", "shape", "facts", "draft"];
        const N = {}, E = [];
        names.forEach((k, i) => { N[k] = { x: 12 + i * 138, y: 70, w: 112, h: 46, label: labels[i] }; if (i) E.push({ a: names[i - 1], b: k }); });
        const draw = ([head, at, bad, sub = {}]) => {
            const n = {}, e = {};
            names.forEach((k, i) => { if (i < at) n[k] = "n-done"; if (i && i <= at && !(bad && i === at)) e[`${names[i - 1]}>${k}`] = "e-done"; });
            if (at >= 0) n[names[at]] = bad ? "n-out" : "n-act";
            if (at === 4 && !bad) n.draft = "n-done";
            return scene(690, 170, N, E, { n, e, sub, caps: [[345, 28, head]] });
        };
        return playSteps(draw, [
            [["Report FR-48213", -1, false], "A response must pass four checks before it may become a draft."],
            [["Response 1", 0, true, { stop: "max_tokens" }], "The first response stopped at <code>max_tokens</code>. Nothing is parsed."],
            [["Response 2", 0, false, { stop: "end_turn" }], "The retry ends with <code>end_turn</code>. The check passes."],
            [["Response 2", 1, false, { parse: "JSON" }], "The text block parses."],
            [["Response 2", 2, false, { shape: "4 fields" }], "Priority, asset, reasons and sources are there with the right types."],
            [["Response 2", 3, true, { facts: "OP-211?" }], "A source says <code>OP-211</code>. The request only held <code>OP-112</code> and the asset. Rejected."],
            [["Response 3", 0, false, { stop: "end_turn" }], "One more try. It ends normally."],
            [["Response 3", 2, false, { shape: "4 fields" }], "It parses and has the right shape."],
            [["Response 3", 3, false, { facts: "all sent" }], "Asset <code>MAIN-N-0417</code> and <code>OP-112</code> were both in the request."],
            [["Response 3", 4, false, { draft: "P1, waiting" }], "<b>Conclusion.</b> Ending, shape, facts, then a draft for a dispatcher. The price: a rejected answer costs another call and some seconds."],
        ]);
    },
};

VIZ["fd30-q1-force"] = {
    title: "Three ways to get the same record",
    legend: [["lg-act", "sent"], ["lg-done", "got the data"], ["lg-out", "failed"]],
    options: [
        { value: "any", label: "1. Force with any" },
        { value: "auto", label: "2. Ask on auto" },
        { value: "json", label: "3. JSON output" },
    ],
    build(opt = "any") {
        const draw = ([req, rs, api, as, got, gs]) => stackHTML(
            rowHTML("request", [{ t: req, c: rs }]),
            rowHTML("API says", [{ t: api, c: as }]),
            rowHTML("code gets", [{ t: got, c: gs }]));
        const none = ["nothing yet", "is-ghost"];
        const steps = {
            any: [
                [["tool_choice: tool", "is-out", "400 error", "is-out", ...none], "The old script forces <code>record_triage</code> and gets a 400."],
                [["tool_choice: any", "", "not sent", "is-ghost", ...none], "Idea: let the model pick the tool."],
                [["tool_choice: any", "is-act", "checking", "is-act", ...none], "The new request is sent."],
                [["tool_choice: any", "is-out", "400 error", "is-out", ...none], "<code>any</code> also forces a call. Same error."],
                [["tool_choice: any", "is-out", "400 again on retry", "is-out", ...none], "Retrying cannot help: the request itself is refused."],
                [["tool_choice: any", "is-out", "400 error", "is-out", "no record", "is-out"], "<b>Conclusion.</b> Both forcing types are refused on Sonnet 5.6. The price of this attempt is time."],
            ],
            auto: [
                [["tool_choice: auto", "", "not sent", "is-ghost", ...none], "Leave the choice to the model and name the tool in the message."],
                [["tool_choice: auto", "is-act", "accepted", "is-done", ...none], "The request is accepted."],
                [["report A", "is-act", "tool_use", "is-done", "valid input", "is-done"], "For one report the model calls the tool. <code>strict</code> keeps the input valid."],
                [["report B", "is-act", "end_turn", "is-cmp", ...none], "For another it may answer in text."],
                [["report B", "is-act", "end_turn", "is-cmp", "no tool_use block", "is-out"], "Your code finds no call and needs a branch."],
                [["report B retry", "is-act", "tool_use", "is-done", "valid input", "is-done"], "<b>Conclusion.</b> It can work, but a call is never promised. The price is a check and a retry for an action that runs nothing."],
            ],
            json: [
                [["output_config.format", "", "not sent", "is-ghost", ...none], "Move the schema into <code>output_config.format</code> and drop the carrier tool."],
                [["output_config.format", "is-act", "compiling", "is-act", ...none], "A new schema is compiled first, which can add latency."],
                [["output_config.format", "is-done", "accepted", "is-done", ...none], "The model writes its answer within the schema."],
                [["output_config.format", "is-done", "end_turn", "is-done", "text block", "is-cmp"], "The ending is normal, so the text may be parsed."],
                [["output_config.format", "is-done", "end_turn", "is-done", "4 fields", "is-act"], "The validator checks the four fields."],
                [["output_config.format", "is-done", "end_turn", "is-done", "record saved", "is-done"], "<b>Conclusion.</b> Data is asked for as data. The price: change the response reader and rerun the eval cases."],
            ],
        };
        return playSteps(draw, steps[opt]);
    },
};

VIZ["fd30-q2-cut"] = {
    title: "A cut-off answer, two reactions",
    legend: [["lg-act", "working"], ["lg-done", "complete"], ["lg-out", "cut or wrong"]],
    options: [
        { value: "repair", label: "1. Close the brackets" },
        { value: "branch", label: "2. Branch on stop_reason" },
    ],
    build(opt = "repair") {
        const draw = ([lim, stop, ss, text, ts, out, os]) => stackHTML(
            rowHTML("max_tokens", [{ t: lim, c: "is-cmp" }]),
            rowHTML("stop_reason", [{ t: stop, c: ss }]),
            rowHTML("text", [{ t: text, c: ts }]),
            rowHTML("result", [{ t: out, c: os }]));
        const cut = "{\"reasons\":[\"Low pressure at";
        const wait = ["none yet", "is-ghost"];
        return playSteps(draw, opt === "repair" ? [
            [["400", "waiting", "is-cmp", "empty", "is-ghost", ...wait], "The limit equals the usual answer size, thinking included."],
            [["400", "waiting", "is-cmp", "thinking…", "is-act", ...wait], "A harder report thinks longer."],
            [["400", "max_tokens", "is-out", cut, "is-out", ...wait], "The answer is cut inside a string."],
            [["400", "max_tokens", "is-out", cut, "is-out", "SyntaxError", "is-out"], "<code>JSON.parse</code> fails."],
            [["400", "ignored", "is-ghost", cut + "\"]}", "is-act", "parses", "is-act"], "A repair function adds the missing marks."],
            [["400", "ignored", "is-ghost", cut + "\"]}", "is-out", "half a reason saved", "is-out"], "The reason ends in the middle, and no one is told."],
            [["400", "ignored", "is-ghost", "sources missing", "is-out", "draft without source", "is-out"], "<b>Conclusion.</b> The crash is hidden, not fixed. The price is a draft that looks complete and is not."],
        ] : [
            [["400", "waiting", "is-cmp", "empty", "is-ghost", ...wait], "The same report and the same low limit."],
            [["400", "max_tokens", "is-out", cut, "is-out", ...wait], "The answer is cut inside a string."],
            [["400", "max_tokens", "is-out", "not parsed", "is-ghost", ...wait], "The code reads <code>stop_reason</code> first and leaves the text alone."],
            [["2,000", "waiting", "is-cmp", "empty", "is-ghost", ...wait], "It sends the request once more with room to think."],
            [["2,000", "end_turn", "is-done", "complete JSON", "is-done", ...wait], "This time the ending is normal."],
            [["2,000", "end_turn", "is-done", "complete JSON", "is-done", "P2 draft", "is-done"], "The text parses and goes to the validator, then to a draft."],
            [["2,000", "end_turn", "is-done", "complete JSON", "is-done", "retry counted", "is-cmp"], "<b>Conclusion.</b> Only a finished answer is read. The price: this report paid for two answers, so start at 2,000."],
        ]);
    },
};

VIZ["fd30-q3-asset"] = {
    title: "A well-formed wrong ID",
    legend: [["lg-act", "working"], ["lg-done", "accepted"], ["lg-out", "rejected or costly"]],
    options: [
        { value: "enum", label: "1. IDs in the schema" },
        { value: "check", label: "2. Check in code" },
    ],
    build(opt = "enum") {
        const draw = ([schema, ss, id, ids, chk, cs, desk, ds]) => stackHTML(
            rowHTML("sent", [{ t: "MAIN-N-0417", c: "is-cmp" }]),
            rowHTML("schema", [{ t: schema, c: ss }]),
            rowHTML("answer", [{ t: id, c: ids }]),
            rowHTML("check", [{ t: chk, c: cs }]),
            rowHTML("desk", [{ t: desk, c: ds }]));
        const no = ["no answer yet", "is-ghost"], q = ["not run", "is-ghost"], d = ["FR-48213 open", "is-cmp"];
        const s = ["asset_id: string", ""];
        return playSteps(draw, opt === "enum" ? [
            [[...s, ...no, ...q, ...d], "The request lists one asset for 14 Mill Lane."],
            [["enum: MAIN-N-0417", "is-act", ...no, ...q, ...d], "Code writes this report's asset IDs into the schema as an <code>enum</code>."],
            [["compiling", "is-act", ...no, ...q, ...d], "A changed schema is compiled before the model runs."],
            [["compiled", "is-done", "MAIN-N-0417", "is-done", ...q, ...d], "The answer cannot name an ID outside the list."],
            [["next report: compile again", "is-out", ...no, ...q, "next report", "is-cmp"], "The next report has other assets, so the schema changes again."],
            [["429 or 529 possible", "is-out", ...no, ...q, "no proposal yet", "is-out"], "Many different schemas can exhaust your share of compile time."],
            [["a new one per report", "is-out", ...no, ...q, "slower, can fail", "is-out"], "<b>Conclusion.</b> The wrong ID is blocked, at the price of a compile per report. Keep <code>enum</code> for short fixed lists."],
        ] : [
            [[...s, ...no, ...q, ...d], "The request lists one asset for 14 Mill Lane. The schema never changes."],
            [[...s, "MAIN-N-0471", "is-act", ...q, ...d], "The answer names <code>MAIN-N-0471</code>. Two digits are swapped."],
            [["string: passes", "is-done", "MAIN-N-0471", "is-act", ...q, ...d], "The schema is satisfied: it is a string."],
            [[...s, "MAIN-N-0471", "is-act", "in the sent set?", "is-act", ...d], "Your code looks for the ID among those it sent."],
            [[...s, "MAIN-N-0471", "is-out", "not found", "is-out", "not yet triaged", "is-act"], "Not there. No draft is saved, and the report shows as not yet triaged."],
            [[...s, "MAIN-N-0417", "is-act", "in the sent set?", "is-act", "not yet triaged", "is-cmp"], "A retry answers <code>MAIN-N-0417</code>."],
            [[...s, "MAIN-N-0417", "is-done", "found", "is-done", "P1 draft waiting", "is-done"], "<b>Conclusion.</b> One set lookup catches the ID. It cannot catch a wrong pick among several listed assets."],
        ]);
    },
};
    }

    /* ==== Topic 31 */
    {
VIZ["fd31-pipeline"] = {
    title: "From the pump alarm FR-48226 to two chunks",
    legend: [["lg-act", "working"], ["lg-done", "sent to the model"], ["lg-out", "left out"]],
    build() {
        const draw = ({ q = "", w = [], v = [], f = [], r = [], a = [] }) => panesHTML([
            { title: "Word search", items: w, empty: "not run yet", stack: true },
            { title: "Vector search", items: v, empty: "not run yet", stack: true },
            { title: "Fused", items: f, empty: "nothing yet", stack: true },
            { title: "In the prompt", items: r, empty: "empty", stack: true },
        ]);
        const stage = (s) => stackHTML(rowHTML("query", [{ t: "pump alarm PS-E-07, low discharge pressure", c: s.q || "is-cmp" }]), draw(s));
        const it = (text, cls) => ({ text, cls });
        const W = ["1. OP-305#4", "2. OP-305#1", "3. OP-305#2"];
        const V = ["1. OP-207#3", "2. OP-305#1", "3. OP-112#2"];
        const F = ["OP-305#1  0.0323", "OP-305#4  0.0164", "OP-207#3  0.0164", "OP-305#2  0.0159", "OP-112#2  0.0159"];
        return playSteps(stage, [
            [{ q: "is-act" }, "The alarm on <code>PS-E-07</code> becomes a search query. The index holds about 9,000 procedure chunks."],
            [{ w: W.map((t) => it(t, "is-act")) }, "<b>Word search</b> matches the words of the query. It returns a ranked list."],
            [{ w: W, v: V.map((t) => it(t, "is-act")) }, "<b>Vector search</b> compares meaning. It brings <code>OP-207#3</code>, which is about low pressure but not about pumps."],
            [{ w: [W[0], it(W[1], "is-act"), W[2]], v: [V[0], it(V[1], "is-act"), V[2]], f: [it(F[0], "is-act")] }, "<code>OP-305#1</code> is second in both lists: <code>1/62 + 1/62 = 0.0323</code>."],
            [{ w: W, v: V, f: [it(F[0], "is-done"), ...F.slice(1).map((t) => it(t, "is-act"))] }, "Every other chunk is in one list only, so it gets one term."],
            [{ w: W, v: V, f: F.map((t) => it(t, "is-cmp")) }, "The fused list is the short list of candidates. A reranker would now read query and chunk together."],
            [{ w: W, v: V, f: [it(F[0], "is-done"), it(F[1], "is-done"), ...F.slice(2).map((t) => it(t, "is-out"))], r: [it("OP-305#1", "is-done"), it("OP-305#4", "is-done")] }, "Say the reranker agrees with the top two. Only they go into the prompt, within the budget of 700 tokens."],
            [{ w: W.map((t) => it(t, "is-ghost")), v: V.map((t) => it(t, "is-ghost")), f: F.map((t) => it(t, "is-ghost")), r: [it("OP-305#1", "is-done"), it("OP-305#4", "is-done")] }, "<b>Conclusion.</b> Two searches widen the net, fusion and reranking narrow it. The price is more parts to run and to test."],
        ]);
    },
};

VIZ["fd31-q1-hybrid"] = {
    title: "OP-305 is asked for by name",
    legend: [["lg-act", "working"], ["lg-done", "needed chunk sent"], ["lg-out", "needed chunk left out"]],
    options: [
        { value: "vec", label: "1. Vector search only" },
        { value: "hyb", label: "2. Word search and fusion" },
    ],
    build(opt = "vec") {
        const it = (text, cls) => ({ text, cls });
        const draw = ({ w, v, p }) => stackHTML(
            rowHTML("query", [{ t: "what does OP-305 say for low pressure", c: "is-cmp" }]),
            panesHTML([
                ...(opt === "hyb" ? [{ title: "Word search", items: w || [], empty: "not run yet", stack: true }] : []),
                { title: "Vector search", items: v || [], empty: "not run yet", stack: true },
                { title: "Sent (2 chunks)", items: p || [], empty: "empty", stack: true },
            ]));
        const V = ["1. OP-207#3", "2. OP-112#2", "3. OP-305#1", "4. OP-305#4"];
        const W = ["1. OP-305#1", "2. OP-207#3", "3. OP-305#4", "4. OP-112#2"];
        const hi = (list, i, cls) => list.map((t, j) => (j === i ? it(t, cls) : t));
        return playSteps(draw, opt === "vec" ? [
            [{}, "Sam asks about <code>OP-305</code>. Only two chunks fit into the prompt."],
            [{ v: V.map((t) => it(t, "is-act")) }, "Vector search ranks the chunks by meaning."],
            [{ v: hi(V, 0, "is-act") }, "First is flushing: it talks about low pressure."],
            [{ v: hi(V, 1, "is-act"), p: ["OP-207#3"] }, "Second is the burst main procedure, again about pressure."],
            [{ v: hi(V, 2, "is-out"), p: ["OP-207#3", "OP-112#2"] }, "The section that names <code>OP-305</code> and low discharge pressure is third."],
            [{ v: hi(V, 2, "is-out"), p: [it("OP-207#3", "is-out"), it("OP-112#2", "is-out")] }, "<b>Conclusion.</b> The model never sees <code>OP-305#1</code>. Search by meaning alone loses exact codes."],
        ] : [
            [{}, "Same question, same two places in the prompt. Now two searches run."],
            [{ v: V }, "Vector search returns the same order as before."],
            [{ v: V, w: W.map((t) => it(t, "is-act")) }, "Word search gives rare words more weight. <code>OP-305</code> with low pressure puts <code>#1</code> first."],
            [{ v: hi(V, 0, "is-act"), w: hi(W, 1, "is-act"), p: ["OP-207#3"] }, "<code>OP-207#3</code>: <code>1/61 + 1/62 = 0.0325</code>. It stays on top."],
            [{ v: hi(V, 2, "is-act"), w: hi(W, 0, "is-act"), p: ["OP-207#3", it("OP-305#1", "is-done")] }, "<code>OP-305#1</code>: <code>1/63 + 1/61 = 0.0323</code>. It is second, so it is sent."],
            [{ v: hi(V, 2, "is-done"), w: hi(W, 0, "is-done"), p: ["OP-207#3", it("OP-305#1", "is-done")] }, "<b>Conclusion.</b> Fusion brings the named section into the prompt. It does not put it first: that needs a reranker or a lookup by number."],
        ]);
    },
};

VIZ["fd31-q3-filter"] = {
    title: "Ten similar bursts, 2% of rows match",
    legend: [["lg-act", "scanning"], ["lg-done", "row found"], ["lg-out", "short result"]],
    options: [
        { value: "post", label: "1. Scan 40, then filter" },
        { value: "iter", label: "2. Iterative scan" },
        { value: "exact", label: "3. Exact search, rare filter" },
    ],
    build(opt = "post") {
        const draw = ({ seen, found, n, c = "is-act", how }) => stackHTML(
            rowHTML("method", [{ t: how, c: "is-cmp" }]),
            rowHTML("compared", [{ t: seen, c }]),
            barsHTML([found, 10], { 0: n || "is-act", 1: "is-aux" }),
            rowHTML("result", [{ t: `${found} of 10 wanted`, c: n === "is-out" ? "is-out" : n === "is-done" ? "is-done" : "" }]));
        if (opt === "post") {
            const how = "HNSW, iterative off";
            return playSteps(draw, [
                [{ how, seen: "0 candidates", found: 0 }, "The query wants 10 past orders. Only 2% of the 212,000 rows pass the filter (assumed)."],
                [{ how, seen: "10 candidates", found: 0 }, "The index returns near neighbours. The filter has not run yet."],
                [{ how, seen: "20 candidates", found: 0, c: "is-cmp" }, "The list is being filled up to <code>hnsw.ef_search = 40</code>."],
                [{ how, seen: "30 candidates", found: 0 }, "More neighbours, mostly from other districts or other order types."],
                [{ how, seen: "40 candidates", found: 0, c: "is-done" }, "The scan is over: 40 candidates is the whole list."],
                [{ how, seen: "40 candidates", found: 1, n: "is-out", c: "is-done" }, "Now the filter runs. On average 0.8 rows survive; here 1."],
                [{ how, seen: "stopped at 40", found: 1, n: "is-out", c: "is-out" }, "<b>Conclusion.</b> The query returns 1 row and no error. The other matches exist and were never looked at."],
            ]);
        }
        if (opt === "iter") {
            const how = "HNSW, iterative on";
            return playSteps(draw, [
                [{ how, seen: "0 candidates", found: 0 }, "Same query. The scan may now continue past the first batch."],
                [{ how, seen: "40 candidates", found: 1 }, "The first batch gives one row. This time the scan does not stop."],
                [{ how, seen: "100 candidates", found: 2 }, "At one match in 50, two rows have passed."],
                [{ how, seen: "250 candidates", found: 5 }, "Halfway. <code>hnsw.max_scan_tuples = 20000</code> is far away."],
                [{ how, seen: "400 candidates", found: 8 }, "Each step costs more index reads."],
                [{ how, seen: "500 candidates", found: 10, n: "is-done" }, "The tenth match arrives and the scan ends."],
                [{ how, seen: "stopped at 500", found: 10, n: "is-done", c: "is-done" }, "<b>Conclusion.</b> 10 rows, for about <code>10 / 0.02 = 500</code> candidates. A rarer filter costs more and can hit the limit."],
            ]);
        }
        const how = "index on filter columns";
        return playSteps(draw, [
            [{ how, seen: "0 rows", found: 0 }, "A much rarer filter: 0.02% of 212,000 rows, about 42."],
            [{ how: "an iterative scan would do", seen: "20000 candidates", found: 4, n: "is-out", c: "is-out" }, "For comparison: an iterative scan stops at its limit with about 4 matches."],
            [{ how, seen: "42 rows fetched", found: 0 }, "Instead, an ordinary index fetches just the matching rows."],
            [{ how, seen: "20 compared", found: 10 }, "Each fetched row is compared with the query vector."],
            [{ how, seen: "42 compared", found: 10 }, "All 42 are compared, so none can be missed."],
            [{ how, seen: "42 compared", found: 10, n: "is-done", c: "is-done" }, "<b>Conclusion.</b> The 10 nearest, exactly. It is cheap only because few rows match."],
        ]);
    },
};
    }

    /* ==== Topic 32 */
    {
VIZ["fd32-window"] = {
    title: "One investigation, kept inside a 16,000 token budget",
    legend: [["lg-act", "new this step"], ["lg-done", "summary or note"], ["lg-out", "over budget or removed"], ["lg-idle", "cleared"]],
    build() {
        const draw = ({ items, total, over, note: n }) => stackHTML(
            rowHTML("context", items.map(([t, c]) => ({ t, c }))),
            rowHTML("tokens", [{ t: total, c: over ? "is-out" : "is-done" }, { t: "budget 16,000", c: "is-cmp" }]),
            rowHTML("notes file", [n ? { t: n, c: "is-done" } : { t: "empty", c: "is-ghost" }]),
        );
        const r = ["rules 4,500", ""], q = ["question 200", ""], a = ["asset 200", ""], h = ["0417 6,100", ""], o = ["OP-112 7,100", ""], m = ["0418 5,100", ""], v = ["valve 4,100", ""];
        const act = ([t]) => [t, "is-act"];
        const cleared = (t) => [t, "is-ghost"];
        return playSteps(draw, [
            [{ items: [r, act(q)], total: "4,700" }, "The dispatcher asks why <code>MAIN-N-0417</code> burst three times."],
            [{ items: [r, q, act(a)], total: "4,900" }, "<code>find_asset</code>: a small call and result, 200 tokens."],
            [{ items: [r, q, a, act(h)], total: "11,000" }, "The history of the main adds 6,100 tokens."],
            [{ items: [r, q, a, h], total: "11,000", note: "3 bursts: 041877, 067210, 099035" }, "The agent writes the three work order numbers to a note while they are fresh."],
            [{ items: [r, q, a, h, act(o)], total: "18,100", over: true, note: "3 bursts: 041877, 067210, 099035" }, "Procedure <code>OP-112</code> arrives. Now the context is over budget."],
            [{ items: [r, q, a, h, o, act(m), act(v)], total: "27,300", over: true, note: "3 bursts: 041877, 067210, 099035" }, "Two more records: <code>27,300</code> tokens."],
            [{ items: [r, q, cleared("asset, cleared 120"), cleared("0417, cleared 120"), o, m, v], total: "21,240", over: true, note: "3 bursts: 041877, 067210, 099035" }, "Step 1: the two oldest results are cleared. The calls stay. Still too large."],
            [{ items: [r, ["summary 300", "is-done"], m, v], total: "14,000", note: "3 bursts: 041877, 067210, 099035" }, "Step 2: everything older than the two newest pairs becomes one summary."],
            [{ items: [r, ["summary 300", "is-done"], m, v, ["answer", "is-act"]], total: "14,000 in", note: "3 bursts: 041877, 067210, 099035" }, "<b>Conclusion.</b> The agent answers inside the budget. The price is one summary call, and anything the summary and note left out."],
        ]);
    },
};

VIZ["fd32-q1-shift"] = {
    title: "What one call reads during a night of 40 reports",
    legend: [["lg-act", "this report"], ["lg-out", "other callers' text"], ["lg-done", "shift note"]],
    options: [
        { value: "one", label: "1. One conversation per shift" },
        { value: "fresh", label: "2. One context per report" },
    ],
    build(opt = "one") {
        const draw = ({ report, carried, size, total }) => stackHTML(
            rowHTML("report", [{ t: `number ${report} of 40`, c: "is-cmp" }]),
            rowHTML("context", [{ t: "rules 4,500" }, carried, { t: "this report 1,500", c: "is-act" }]),
            rowHTML("this call", [{ t: size, c: opt === "one" && report > 1 ? "is-out" : "is-done" }]),
            rowHTML("shift so far", [{ t: total }]),
        );
        const one = (report, size, total, note) => [{ report, size, total, carried: report === 1 ? { t: "nothing earlier", c: "is-ghost" } : { t: `earlier ${((report - 1) * 1900).toLocaleString("en-GB")}`, c: "is-out" } }, note];
        const fresh = (report, total, note) => [{ report, size: "6,200", total, carried: { t: "shift note 200", c: "is-done" } }, note];
        return playSteps(draw, opt === "one" ? [
            one(1, "6,000", "6,000", "The first call reads only the rules and the report."),
            one(2, "7,900", "13,900", "Report 2 also carries report 1 and its answer: 1,900 more tokens."),
            one(5, "13,600", "49,000", "By report 5 most of the changing text is about other calls."),
            one(10, "23,100", "145,500", "Details of nine other callers sit beside this one."),
            one(20, "42,100", "481,000", "Each call is now seven times the first one."),
            one(30, "61,100", "1,006,500", "Over a million tokens have been sent."),
            one(40, "80,100", "1,722,000", "<b>Conclusion.</b> One thread grows with every report: 1,722,000 input tokens a night, and other callers in view."),
        ] : [
            fresh(1, "6,200", "The context is built for this report: rules, a short note and the facts."),
            fresh(2, "12,400", "Report 1 is not carried over. Its approved draft is in the database."),
            fresh(5, "31,000", "The size is still <code>6,200</code>."),
            fresh(10, "62,000", "The note has at most 200 tokens and no names."),
            fresh(20, "124,000", "A duplicate is found by searching open reports, not by remembering."),
            fresh(30, "186,000", "Speed and price per report have not changed."),
            fresh(40, "248,000", "<b>Conclusion.</b> 248,000 tokens a night. The price of this design: somebody must choose what the shift note says."),
        ]);
    },
};

VIZ["fd32-q2-budget"] = {
    title: "27,300 tokens, a budget of 16,000",
    legend: [["lg-act", "being removed"], ["lg-done", "summary"], ["lg-out", "lost"], ["lg-idle", "cleared"]],
    options: [
        { value: "cut", label: "1. Cut the oldest" },
        { value: "compact", label: "2. Clear, then compact" },
    ],
    build(opt = "cut") {
        const draw = ({ q, a, h, o, m, v, total, fit, lost }) => stackHTML(
            rowHTML("task", [{ t: q[0], c: q[1] }]),
            rowHTML("old pairs", [a, h, o].map(([t, c]) => ({ t, c }))),
            rowHTML("new pairs", [m, v].map(([t, c]) => ({ t, c }))),
            rowHTML("tokens", [{ t: total, c: fit ? "is-done" : "is-out" }]),
            rowHTML("result", [{ t: lost, c: "is-cmp" }]),
        );
        const q = ["question 200", ""], a = ["asset 200", ""], h = ["0417 6,100", ""], o = ["OP-112 7,100", ""], m = ["0418 5,100", ""], v = ["valve 4,100", ""];
        const s = { q, a, h, o, m, v, total: "27,300", lost: "over budget" };
        const gone = ([t]) => [t, "is-out"], going = ([t]) => [t, "is-act"], c = ([t]) => [t.split(" ")[0] + " cleared 120", "is-ghost"];
        return playSteps(draw, opt === "cut" ? [
            [s, "The history is over the budget by 11,300 tokens."],
            [{ ...s, q: going(q) }, "The question is the oldest message, so it goes first."],
            [{ ...s, q: gone(q), a: going(a), total: "27,100" }, "Next the small <code>find_asset</code> pair."],
            [{ ...s, q: gone(q), a: gone(a), h: going(h), total: "26,900" }, "Then the history of the very main the question is about."],
            [{ ...s, q: gone(q), a: gone(a), h: gone(h), o: going(o), total: "20,800" }, "Still too large, so <code>OP-112</code> goes too."],
            [{ ...s, q: gone(q), a: gone(a), h: gone(h), o: gone(o), total: "13,700", fit: true, lost: "fits, but useless" }, "The rest fits: two records that were never the point."],
            [{ ...s, q: ["no question", "is-out"], a: gone(a), h: gone(h), o: gone(o), total: "13,700", fit: true, lost: "cannot answer" }, "<b>Conclusion.</b> Cutting by age is free and can remove the task itself."],
        ] : [
            [s, "Same history, same budget."],
            [{ ...s, a: going(a), h: going(h), lost: "keep 3 newest results" }, "Step 1: the oldest results are marked for clearing."],
            [{ ...s, a: c(a), h: c(h), total: "21,240", lost: "still over" }, "Each cleared pair keeps its call and a placeholder. <code>21,240</code> is still too much."],
            [{ ...s, a: going(a), h: going(h), o: going(o), q: going(q), total: "21,240", lost: "summarise" }, "Step 2: the question and the three oldest pairs go to the summariser, in their full form."],
            [{ ...s, q: ["summary 300", "is-done"], a: ["in summary", "is-ghost"], h: ["in summary", "is-ghost"], o: ["in summary", "is-ghost"], total: "14,000", fit: true, lost: "fits" }, "One summary of 300 tokens replaces them: <code>14,000</code>."],
            [{ ...s, q: ["why 3 bursts + 3 order IDs", "is-done"], a: ["in summary", "is-ghost"], h: ["in summary", "is-ghost"], o: ["in summary", "is-ghost"], total: "14,000", fit: true, lost: "can answer" }, "The summary holds the question and the three work order numbers."],
            [{ ...s, q: ["why 3 bursts + 3 order IDs", "is-done"], a: ["in summary", "is-ghost"], h: ["in summary", "is-ghost"], o: ["in summary", "is-ghost"], m: ["0418 kept", "is-done"], v: ["valve kept", "is-done"], total: "14,000", fit: true, lost: "complete" }, "<b>Conclusion.</b> Clear first, compact only if needed. The price is one more model call and a summary you must test."],
        ]);
    },
};

VIZ["fd32-q4-checklist"] = {
    title: "Checking 640 procedures",
    legend: [["lg-act", "working"], ["lg-done", "recorded"], ["lg-out", "failed or unknown"]],
    options: [
        { value: "all", label: "1. Load all at once" },
        { value: "long", label: "2. One long session" },
        { value: "list", label: "3. Checklist file" },
    ],
    build(opt = "all") {
        const draw = ({ win: w, file, done, state }) => stackHTML(
            rowHTML("context", [{ t: w[0], c: w[1] }]),
            rowHTML("file", [file ? { t: file, c: "is-cmp" } : { t: "no list", c: "is-ghost" }]),
            rowHTML("checked", [{ t: done[0], c: done[1] }]),
            rowHTML("status", [{ t: state[0], c: state[1] }]),
        );
        const f = (w, done, state, file) => ({ win: w, done, state, file });
        const sets = {
            all: [
                [f(["empty", "is-ghost"], ["0", ""], ["start", ""]), "640 files of about 4,200 tokens each."],
                [f(["200 documents = 840,000", "is-act"], ["0", ""], ["building the request", ""]), "200 documents would already fill most of the limit."],
                [f(["400 documents = 1,680,000", "is-out"], ["0", ""], ["building the request", ""]), "400 documents are well over the limit."],
                [f(["640 documents = 2,700,000", "is-out"], ["0", ""], ["request sent", "is-act"]), "The full request is about <code>2,700,000</code> tokens."],
                [f(["rejected", "is-out"], ["0", "is-out"], ["400: prompt is too long", "is-out"]), "The API refuses it before the model reads anything."],
                [f(["limit 1,000,000", "is-out"], ["0 of 640", "is-out"], ["no result", "is-out"]), "<b>Conclusion.</b> A job larger than the context must be split. Waiting for a bigger one only moves the problem."],
            ],
            long: [
                [f(["instructions", ""], ["0", ""], ["start", ""]), "One agent, one conversation, compaction switched on."],
                [f(["documents 1 to 40", "is-act"], ["in messages", ""], ["running", "is-act"]), "It reads documents one after another."],
                [f(["summary + more documents", "is-act"], ["in a summary", ""], ["compacted once", ""]), "The first compaction replaces the list of checked files with prose."],
                [f(["summary of a summary", "is-act"], ["unclear", "is-out"], ["compacted again", ""]), "Later rounds summarise the summary."],
                [f(["summary of a summary", ""], ["about 90?", "is-out"], ["says: all done", "is-out"]), "The agent sees much work behind it and declares the job finished."],
                [f(["closed", "is-ghost"], ["unknown of 640", "is-out"], ["cannot resume", "is-out"]), "<b>Conclusion.</b> Compaction keeps a session alive, but it is not a record of progress."],
            ],
            list: [
                [f(["setup", "is-act"], ["0 of 640", ""], ["writing the list", "is-act"], "640 not checked"), "Code writes all 640 items before any checking."],
                [f(["session 1: batch of 20", "is-act"], ["0 of 640", ""], ["running", "is-act"], "640 not checked"), "A fresh context gets the instructions and 20 documents."],
                [f(["session 1 ends", ""], ["20 of 640", "is-done"], ["recorded", "is-done"], "620 not checked"), "Each result is written to the file, then the context is thrown away."],
                [f(["session 5 ends", ""], ["100 of 640", "is-done"], ["stopped", "is-out"], "540 not checked"), "The run is interrupted after 5 sessions."],
                [f(["session 6: reads file", "is-act"], ["100 of 640", "is-done"], ["resumed", "is-act"], "540 not checked"), "The next session needs no history: the file says where to start."],
                [f(["session 32 ends", ""], ["640 of 640", "is-done"], ["file complete", "is-done"], "0 not checked"), "After 32 sessions no item is left."],
                [f(["sample re-checked", "is-cmp"], ["640 of 640", "is-done"], ["second check", "is-cmp"], "0 not checked"), "<b>Conclusion.</b> The file says when the job is done, and a second check tests the answers. The price is more calls."],
            ],
        };
        return playSteps(draw, sets[opt]);
    },
};
    }

    /* ==== Topic 33 */
    {
VIZ["fd33-orchestrator"] = {
    title: "A storm review with an orchestrator",
    legend: [["lg-act", "working"], ["lg-done", "reported"], ["lg-out", "failed"]],
    build() {
        const N = {
            r: { x: 20, y: 120, w: 130, h: 46, label: "4 reports" }, o: { x: 220, y: 120, w: 150, h: 46, label: "orchestrator" },
            a: { x: 500, y: 20, w: 170, h: 46, label: "Mill Lane" }, b: { x: 500, y: 120, w: 170, h: 46, label: "Quarry Road" },
            c: { x: 500, y: 220, w: 170, h: 46, label: "Station Road" },
        };
        const E = [{ a: "r", b: "o" }, { a: "o", b: "a" }, { a: "o", b: "b" }, { a: "o", b: "c" }];
        const none = { a: "hide", b: "hide", c: "hide" };
        const noE = { "o>a": "hide", "o>b": "hide", "o>c": "hide" };
        const all = { "o>a": "e-act", "o>b": "e-act", "o>c": "e-act" };
        const draw = ([n, e = {}, sub = {}]) => scene(700, 290, N, E, { n, e, sub });
        return playSteps(draw, [
            [[{ r: "n-act", ...none }, noE], "A supervisor asks which of this hour's <code>4</code> reports belong together."],
            [[{ o: "n-act", ...none }, { "r>o": "e-act", ...noE }, { o: "reads the streets" }], "The orchestrator reads them. No list of subtasks existed before this moment."],
            [[{ o: "n-act", a: "n-idle", b: "n-idle", c: "n-idle" }, {}, { o: "3 tasks planned" }], "It finds <code>3</code> streets and writes one brief for each. Code caps the number at <code>5</code>."],
            [[{ a: "n-act", b: "n-act", c: "n-act" }, all, { a: "fresh context", b: "fresh context", c: "fresh context" }], "The workers run at the same time. Each sees its own brief, not the whole conversation."],
            [[{ a: "n-done", b: "n-act", c: "n-act" }, {}, { a: "2 reports checked" }], "Mill Lane returns a short finding. Its searches stay inside the worker."],
            [[{ a: "n-done", b: "n-done", c: "n-act" }, {}, { a: "2 reports checked", b: "1 report checked" }], "Quarry Road returns too."],
            [[{ a: "n-done", b: "n-done", c: "n-out" }, {}, { a: "2 reports checked", b: "1 report checked", c: "timed out" }], "The Station Road lookup times out. That is a gap, not a clean result."],
            [[{ o: "n-act", a: "n-done", b: "n-done", c: "n-out" }, {}, { o: "writes the summary", c: "NOT CHECKED" }], "The orchestrator combines what came back and names what is missing."],
            [[{ r: "n-done", o: "n-done", a: "n-done", b: "n-done", c: "n-out" }, {}, { o: "2 checked, 1 not", c: "NOT CHECKED" }], "<b>Conclusion.</b> The fan-out came from the data and failures stay visible. The price: a planning call, a loop per worker and a merge call."],
        ]);
    },
};

VIZ["fd33-q1-team"] = {
    title: "Where the words \"getting worse\" go",
    legend: [["lg-act", "reading now"], ["lg-done", "kept"], ["lg-out", "lost or wrong"]],
    options: [
        { value: "crew", label: "1. One agent per step" },
        { value: "one", label: "2. One call with all the facts" },
    ],
    build(opt = "crew") {
        const draw = ({ who, sees, c = "", tok, out = "not yet", oc = "is-ghost" }) => stackHTML(
            rowHTML("reader", [{ t: who, c: "is-act" }]),
            rowHTML("it reads", [{ t: sees, c }]),
            rowHTML("input so far", [{ t: `${tok} tokens`, c: "is-cmp" }]),
            rowHTML("proposal", [{ t: out, c: oc }]));
        const R = "\"…road… Getting worse.\"";
        return playSteps(draw, opt === "crew" ? [
            [{ who: "no one yet", sees: R, c: "is-done", tok: "0" }, "Report <code>FR-48213</code> says that the water is getting worse."],
            [{ who: "intake agent", sees: R, c: "is-done", tok: "6,000" }, "The intake agent reads the report."],
            [{ who: "asset agent", sees: "summary: water on road", c: "is-out", tok: "12,400" }, "It passes on a summary. The words about worsening are gone."],
            [{ who: "procedure agent", sees: "summary + asset history", c: "is-out", tok: "19,200" }, "The next agent adds to the summary. It cannot restore what was dropped."],
            [{ who: "priority agent", sees: "summary + history + OP-112", c: "is-out", tok: "26,400" }, "The agent that decides never saw the report itself."],
            [{ who: "priority agent", sees: "summary + history + OP-112", c: "is-out", tok: "26,400", out: "P2 (should be P1)", oc: "is-out" }, "<b>Conclusion.</b> In this illustration a handoff lost the urgent detail. The crew also paid for <code>26,400</code> input tokens."],
        ] : [
            [{ who: "no one yet", sees: R, c: "is-done", tok: "0" }, "Report <code>FR-48213</code> says that the water is getting worse."],
            [{ who: "code", sees: "asset MAIN-N-0417", tok: "0" }, "Code finds the asset. No model call."],
            [{ who: "code", sees: "3 bursts in 5 years", tok: "0" }, "Code reads the history."],
            [{ who: "code", sees: "procedure OP-112", tok: "0" }, "Code picks the procedure."],
            [{ who: "model", sees: "full report + all facts", c: "is-done", tok: "6,000" }, "One call gets the exact words beside the facts."],
            [{ who: "model", sees: "full report + all facts", c: "is-done", tok: "6,000", out: "P1", oc: "is-done" }, "<b>Conclusion.</b> One reader, nothing retold, <code>6,000</code> tokens. The price: code must know in advance which facts to fetch."],
        ]);
    },
};

VIZ["fd33-q2-budget"] = {
    title: "An investigation that keeps searching",
    legend: [["lg-act", "this turn"], ["lg-done", "finding kept"], ["lg-out", "wasted or lost"]],
    options: [
        { value: "cap", label: "1. Only a turn cap of 20" },
        { value: "many", label: "2. Budgets and a partial answer" },
    ],
    build(opt = "cap") {
        const draw = ({ turn, calls, result = "running", rc = "is-cmp" }) => stackHTML(
            rowHTML("turn", [{ t: String(turn), c: "is-cmp" }]),
            rowHTML("calls", calls.map(([t, c = "is-done"]) => ({ t, c }))),
            rowHTML("Ines gets", [{ t: result, c: rc }]));
        const w = [["WO-041877"], ["WO-067210"], ["WO-099035"]];
        const S = (c) => ["search cause", c];
        return playSteps(draw, opt === "cap" ? [
            [{ turn: 1, calls: [["WO-041877", "is-act"]] }, "The agent starts with the first old work order."],
            [{ turn: 3, calls: w }, "Three orders are read. They record bursts but no cause."],
            [{ turn: 4, calls: [...w, S("is-act")] }, "It searches for a cause."],
            [{ turn: 5, calls: [...w, S("is-done"), S("is-out")] }, "It sends the same search again. Nothing notices."],
            [{ turn: 12, calls: [...w, S("is-done"), ["same search × 8", "is-out"]] }, "The repeats go on, each paid for."],
            [{ turn: 20, calls: [...w, S("is-done"), ["same search × 16", "is-out"]], result: "error: turn cap", rc: "is-out" }, "<b>Conclusion.</b> The cap ends the run late and Ines gets an error. The three orders already read are thrown away."],
        ] : [
            [{ turn: 1, calls: [["WO-041877", "is-act"]] }, "Same question. The loop records each call it has made."],
            [{ turn: 2, calls: [w[0], ["WO-067210", "is-act"]] }, "A new call, within the budget."],
            [{ turn: 3, calls: [w[0], w[1], ["WO-099035", "is-act"]] }, "The third order is read."],
            [{ turn: 4, calls: [...w, S("is-act")] }, "The first search for a cause is allowed."],
            [{ turn: 5, calls: [...w, S("is-done"), S("is-out")], result: "stop: repeated call", rc: "is-act" }, "The same search is asked again. Code stops before running it."],
            [{ turn: 5, calls: [...w, S("is-done")], result: "partial: 3 bursts, no cause recorded", rc: "is-done" }, "<b>Conclusion.</b> Ines gets the findings, marked partial, with the reason. A strict repeat rule may also stop a fair retry, so count retries apart."],
        ]);
    },
};

VIZ["fd33-q3-route"] = {
    title: "Brown water and a sinking road",
    legend: [["lg-act", "working"], ["lg-done", "right path"], ["lg-out", "wrong path"], ["lg-idle", "not used"]],
    options: [
        { value: "trust", label: "1. Trust the router" },
        { value: "screen", label: "2. Danger check beside it" },
    ],
    build(opt = "trust") {
        const N = {
            f: { x: 20, y: 110, w: 130, h: 46, label: "FR-48232" }, r: { x: 220, y: 60, w: 140, h: 46, label: "router" },
            s: { x: 220, y: 180, w: 140, h: 46, label: "danger check" }, d: { x: 500, y: 40, w: 180, h: 46, label: "OP-207 route" },
            b: { x: 500, y: 160, w: 180, h: 46, label: "burst route" },
        };
        const E = [{ a: "f", b: "r" }, { a: "f", b: "s" }, { a: "r", b: "d" }, { a: "s", b: "b" }];
        const draw = ([n, e = {}, sub = {}]) => scene(700, 260, N, E, { n, e, sub });
        const off = { s: "hide" };
        const offE = { "f>s": "hide", "s>b": "hide" };
        return playSteps(draw, opt === "trust" ? [
            [[{ f: "n-act", ...off }, offE, { f: "brown + sinking" }], "One report holds two facts: brown water and a sinking road."],
            [[{ r: "n-act", ...off }, { "f>r": "e-act", ...offE }], "The router must pick one label."],
            [[{ r: "n-act", ...off }, offE, { r: "discoloured" }], "It picks <code>discoloured</code>, which is true and incomplete."],
            [[{ d: "n-act", r: "n-done", ...off }, { "r>d": "e-act", ...offE }, { r: "discoloured" }], "Only the flushing procedure is loaded."],
            [[{ d: "n-out", r: "n-done", ...off }, offE, { d: "proposes P3" }], "The proposal is <code>P3</code>: two working days."],
            [[{ d: "n-out", r: "n-done", b: "n-ghost", ...off }, offE, { d: "proposes P3", b: "never reached" }], "<b>Conclusion.</b> One label decided the whole path, so one half-right label hid the danger."],
        ] : [
            [[{ f: "n-act" }, {}, { f: "brown + sinking" }], "The same report now goes to two places."],
            [[{ r: "n-act", s: "n-act" }, { "f>r": "e-act", "f>s": "e-act" }], "The router and the danger check run side by side."],
            [[{ r: "n-done", s: "n-act" }, {}, { r: "discoloured", s: "found: sink" }], "The router says <code>discoloured</code>. The check finds a danger signal."],
            [[{ r: "n-done", s: "n-done", b: "n-act", d: "n-ghost" }, { "s>b": "e-act" }, { r: "discoloured", s: "found: sink", d: "overruled" }], "A rule in code lets the check overrule the route, upwards only."],
            [[{ r: "n-done", s: "n-done", b: "n-act", d: "n-ghost" }, {}, { b: "full burst context" }], "The burst route gets the whole report, both facts included."],
            [[{ r: "n-done", s: "n-done", b: "n-done", d: "n-ghost" }, {}, { b: "urgent draft" }], "<b>Conclusion.</b> The danger is handled first and a dispatcher decides. The price: an extra check on every report and some false alarms."],
        ]);
    },
};
    }

    /* ==== Topic 34 */
    {
const ciText = (c, n) => {
    const p = c / n, h = 1.96 * Math.sqrt((p * (1 - p)) / n);
    return [100 * p, 100 * (p - h), Math.min(100, 100 * (p + h))].map((x) => x.toFixed(1));
};
const xAt = (v) => 60 + ((v - 60) / 40) * 580;
const scale = () => [60, 70, 80, 90, 100].map((t) => edgeHTML(xAt(t), 208, xAt(t), 214, "e-idle") + capHTML(xAt(t), 230, `${t}%`, "middle")).join("") + edgeHTML(60, 208, 640, 208, "e-idle");

VIZ["fd34-interval"] = {
    title: "More cases, narrower range",
    legend: [["lg-act", "this step"], ["lg-done", "wholly below the bar"], ["lg-out", "range reaches the bar"]],
    build() {
        const draw = ([rows, note]) => svgHTML(700, 240, scale()
            + edgeHTML(xAt(95), 24, xAt(95), 208, "e-done") + capHTML(xAt(95), 16, "bar 95%", "middle")
            + rows.map(([label, c, n, state], i) => {
                const y = 28 + i * 38, [p, lo, hi] = ciText(c, n);
                return capHTML(14, y + 21, label, "start") + rectSVG(xAt(+lo), y + 10, xAt(+hi) - xAt(+lo), 14, state)
                    + edgeHTML(xAt(+p), y + 6, xAt(+p), y + 28, "e-act") + capHTML(xAt(+lo) - 8, y + 21, lo, "end") + capHTML(+hi > 92 && +hi < 95 ? xAt(95) + 8 : xAt(+hi) + 8, y + 21, hi, "start");
            }).join("") + (note ? headlineHTML(350, 196, note) : ""));
        const a = (s) => ["20 cases", 17, 20, s], b = (s) => ["50 cases", 42, 50, s], c = (s) => ["200 cases", 168, 200, s], d = (s) => ["800 cases", 672, 800, s];
        return playSteps(draw, [
            [[[], "one score, several set sizes"], "Each row is an eval with a score near <code>84%</code>. The green line is the release bar."],
            [[[a("is-act")]], "With <code>20</code> cases, <code>17</code> correct gives <code>69.4</code> up to <code>100</code> (the formula even runs past it). It cannot be told from the bar."],
            [[[a("is-out"), b("is-act")]], "With <code>50</code> cases, <code>42</code> correct gives <code>73.8</code> to <code>94.2</code>."],
            [[[a("is-out"), b("is-cmp"), c("is-act")]], "The golden set: <code>168</code> of <code>200</code> gives <code>78.9</code> to <code>89.1</code>."],
            [[[a("is-out"), b("is-cmp"), c("is-done")], "below the bar"], "Now the whole range lies under <code>95%</code>. Version 1 is short of the bar, not unlucky."],
            [[[a("is-out"), b("is-cmp"), c("is-done"), d("is-act")]], "Four times the cases, <code>672</code> of <code>800</code>, gives <code>81.5</code> to <code>86.5</code>."],
            [[[a(""), b(""), c("is-cmp"), d("is-done")], "half as wide"], "Compare the last two rows: <code>4</code> times the cases halve the width."],
            [[[a(""), b(""), c("is-done"), d("is-done")], "report score, n and range"], "<b>Conclusion.</b> Quote the count and the range with every score. The price of a narrow range is many more labelled cases."],
        ]);
    },
};

VIZ["fd34-q1-paired"] = {
    title: "Two ranges, or one difference per case",
    legend: [["lg-done", "fixed"], ["lg-out", "broken"], ["lg-act", "this step"]],
    options: [
        { value: "ranges", label: "1. Compare the two ranges" },
        { value: "pairs", label: "2. Pair the cases" },
    ],
    build(opt = "ranges") {
        if (opt === "ranges") {
            const draw = ([v1, v2, verdict]) => stackHTML(
                rowHTML("version 1", [{ t: v1[0], c: v1[1] }, { t: v1[2], c: v1[3] }]),
                rowHTML("version 2", [{ t: v2[0], c: v2[1] }, { t: v2[2], c: v2[3] }]),
                rowHTML("verdict", [{ t: verdict[0], c: verdict[1] }]));
            const e = ["not run", "is-ghost", "no range", "is-ghost"], u = ["no verdict", "is-ghost"];
            const a = ["168 of 200", "", "79% to 89%", "is-cmp"], b = ["181 of 200", "", "86% to 95%", "is-cmp"];
            return playSteps(draw, [
                [[e, e, u], "Two versions ran on the same 200 reports."],
                [[["168 of 200", "is-act", "no range", "is-ghost"], e, u], "Version 1 passed <code>168</code>."],
                [[a, e, u], "Its own range is <code>79%</code> to <code>89%</code>."],
                [[a, ["181 of 200", "is-act", "no range", "is-ghost"], u], "Version 2 passed <code>181</code>."],
                [[a, b, u], "Its range is <code>86%</code> to <code>95%</code>."],
                [[a, b, ["ranges overlap", "is-act"]], "The two ranges share <code>86%</code> to <code>89%</code>."],
                [[a, b, ["cannot tell?", "is-out"]], "<b>Conclusion.</b> Two separate ranges ignore that both versions saw the same reports, so a real gain can look like noise."],
            ]);
        }
        const draw = ([counts, result]) => stackHTML(
            rowHTML("fixed +1", [{ t: counts[0], c: counts[0] === "?" ? "is-ghost" : "is-done" }]),
            rowHTML("broken -1", [{ t: counts[1], c: counts[1] === "?" ? "is-ghost" : "is-out" }]),
            rowHTML("same 0", [{ t: counts[2], c: counts[2] === "?" ? "is-ghost" : "" }]),
            rowHTML("result", [{ t: result[0], c: result[1] }]));
        return playSteps(draw, [
            [[["?", "?", "?"], ["not paired yet", "is-ghost"]], "Keep the verdict of every case for both runs, then subtract row by row."],
            [[["15 cases", "?", "?"], ["counting", "is-act"]], "<code>15</code> reports failed before and pass now."],
            [[["15 cases", "2 cases", "?"], ["counting", "is-act"]], "<code>2</code> passed before and fail now."],
            [[["15 cases", "2 cases", "183 cases"], ["counting", "is-act"]], "<code>183</code> did not move. They add nothing to the difference."],
            [[["15 cases", "2 cases", "183 cases"], ["gain +6.5 points", "is-act"]], "The mean difference is (15 - 2) / 200 = <code>+6.5</code> points."],
            [[["15 cases", "2 cases", "183 cases"], ["2.6 to 10.4", "is-done"]], "The standard error of the differences is <code>2.0</code>, so the range is <code>2.6</code> to <code>10.4</code>. Zero is outside."],
            [[["15 cases", "1 P1 + 1", "183 cases"], ["gain real, release no", "is-out"]], "<b>Conclusion.</b> Pairing shows the gain is real and names what broke: one of the two is a P1. The price is keeping every case result."],
        ]);
    },
};

VIZ["fd34-q2-perfect"] = {
    title: "What a clean run of 8 can prove",
    legend: [["lg-done", "caught"], ["lg-act", "this step"], ["lg-out", "claim too strong"]],
    options: [
        { value: "hundred", label: "1. Report 100%" },
        { value: "rates", label: "2. Test possible rates" },
    ],
    build(opt = "hundred") {
        const eight = (n, state = "is-done") => chipsHTML(Array.from({ length: 8 }, (_, i) => (i < n ? "caught" : "?")), Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i, i < n ? state : "is-ghost"])));
        const draw = ([n, claim, cls]) => stackHTML(rowHTML("8 P1 cases", eight(n)), rowHTML("claim", [{ t: claim, c: cls }]));
        if (opt === "hundred") {
            return playSteps(draw, [
                [[0, "nothing yet", "is-ghost"], "The golden set holds <code>8</code> P1 reports."],
                [[2, "2 of 2", "is-act"], "The first two are caught."],
                [[5, "5 of 5", "is-act"], "Five are caught."],
                [[8, "8 of 8", "is-act"], "All eight are caught."],
                [[8, "100%", "is-act"], "Divide, and the slide says <code>100%</code>."],
                [[8, "never misses?", "is-out"], "<b>Conclusion.</b> The quick number invites a claim that 8 reports cannot support, and the desk gets about 76 P1 reports a week."],
            ]);
        }
        const bars = ([rows]) => stackHTML(rowHTML("observed", eight(8)), ...["0.90", "0.80", "0.69"].map((r, i) =>
            rowHTML(`true ${r}`, [{ t: i < rows.length ? rows[i] : "?", c: i < rows.length ? (i === rows.length - 1 ? "is-act" : "is-cmp") : "is-ghost" }])),
            rowHTML("claim", [{ t: rows[3] || "open", c: rows[3] ? "is-done" : "is-ghost" }]));
        return playSteps(bars, [
            [[[]], "Ask which true catch rates could still give a clean run of <code>8</code>."],
            [[["clean run 43%"]], "A rate of <code>0.90</code> gives 8 of 8 about <code>43%</code> of the time."],
            [[["clean run 43%", "clean run 17%"]], "A rate of <code>0.80</code> still gives it <code>17%</code> of the time, about one run in six."],
            [[["clean run 43%", "clean run 17%", "clean run 5%"]], "Only at <code>0.69</code> does it fall to <code>5%</code>."],
            [[["clean run 43%", "clean run 17%", "clean run 5%", "at least about 69%"]], "So the data supports: the catch rate is probably above <code>69%</code>."],
            [[["clean run 43%", "clean run 17%", "clean run 5%", "95% needs 59 cases"]], "<b>Conclusion.</b> A perfect small score gives only a floor. A floor of 95% costs about 59 clean P1 cases, and the dispatcher still checks every draft."],
        ]);
    },
};

VIZ["fd34-q3-trials"] = {
    title: "One trial against three",
    legend: [["lg-done", "pass"], ["lg-out", "fail"], ["lg-act", "this step"]],
    options: [
        { value: "once", label: "1. Run each case once" },
        { value: "three", label: "2. Three trials each" },
    ],
    build(opt = "once") {
        const ids = ["FR-48213", "FR-48219", "FR-48226", "G-004", "G-005"];
        const T = [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 0, 1], [0, 0, 0]];
        const draw = ([cols, rows, score, mark = -1]) => {
            const cls = {}, grid = [["case", "t1", "t2", "t3"], ...ids.map((id, i) => [id, ...T[i].map((v, j) => (i < rows && cols.includes(j) ? (v ? "pass" : "fail") : ""))])];
            for (let j = 0; j < 4; j++) cls[`0,${j}`] = "is-head";
            ids.forEach((_, i) => T[i].forEach((v, j) => {
                cls[`${i + 1},${j + 1}`] = i < rows && cols.includes(j) ? (v ? "is-done" : "is-out") : "is-empty";
            }));
            if (mark >= 0) cls[`${mark + 1},0`] = "is-act";
            return stackHTML(dataGridHTML(grid, cls), rowHTML("score", [{ t: score, c: "is-cmp" }]));
        };
        if (opt === "once") {
            return playSteps(draw, [
                [[[0], 0, "not run"], "Five cases, one trial each."],
                [[[0], 1, "1 of 1"], "FR-48213 passes."],
                [[[0], 3, "3 of 3"], "The next two pass."],
                [[[0], 4, "4 of 4", 3], "G-004 passes this time."],
                [[[0], 5, "4 of 5"], "G-005 fails, so today the score is <code>4</code> of <code>5</code>."],
                [[[1], 5, "3 of 5", 3], "<b>Conclusion.</b> Run it again and G-004 fails: <code>3</code> of <code>5</code> with nothing changed. One trial is cheap and misleading."],
            ]);
        }
        const all = [0, 1, 2];
        return playSteps(draw, [
            [[all, 0, "not run"], "The same five cases, three trials each, every trial from a clean state."],
            [[all, 3, "9 of 9 trials"], "The first three cases pass every trial."],
            [[all, 4, "11 of 12 trials", 3], "G-004 passes two of three. It is flaky."],
            [[all, 5, "11 of 15 trials", 4], "G-005 fails all three: a fault, not chance."],
            [[all, 5, "pass@3 = 4 of 5 (80%)"], "<code>pass@3</code> counts a case if any trial passed."],
            [[all, 5, "pass^3 = 3 of 5 (60%)", 3], "<b>Conclusion.</b> <code>pass^3</code> counts only cases that pass every time, which is what a dispatcher needs. It costs three times the model calls."],
        ]);
    },
};

VIZ["fd34-q4-judge"] = {
    title: "88% agreement, looked at twice",
    legend: [["lg-done", "agree"], ["lg-out", "judge lets a bad one through"], ["lg-act", "this step"]],
    options: [
        { value: "raw", label: "1. Raw agreement" },
        { value: "kappa", label: "2. Chance and misses" },
    ],
    build(opt = "raw") {
        const draw = ([state, result, cls = "is-act"]) => {
            const c = (k) => state[k] || "";
            const cell = (k, v) => (state[k] ? v : "");
            const grid = [["", "judge: holds", "judge: not"], ["Ines: holds", cell("a", "39"), cell("b", "1")], ["Ines: not", cell("c", "5"), cell("d", "5")]];
            const map = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,0": "is-head", "2,0": "is-head", "1,1": c("a") || "is-empty", "1,2": c("b") || "is-empty", "2,1": c("c") || "is-empty", "2,2": c("d") || "is-empty" };
            return stackHTML(dataGridHTML(grid, map), rowHTML("reading", [{ t: result, c: cls }]));
        };
        const full = { a: "is-done", b: "is-cmp", c: "is-out", d: "is-done" };
        if (opt === "raw") {
            return playSteps(draw, [
                [[{}, "50 answers", "is-cmp"], "Ines and the judge grade the same <code>50</code> answers, blind to each other."],
                [[{ a: "is-act" }, "39 both hold"], "Both accept <code>39</code>."],
                [[{ a: "is-done", d: "is-act" }, "5 both reject"], "Both reject <code>5</code>."],
                [[{ a: "is-done", b: "is-act", d: "is-done" }, "1 judge stricter"], "The judge alone rejects <code>1</code>."],
                [[{ a: "is-done", b: "is-cmp", c: "is-act", d: "is-done" }, "5 judge softer"], "Ines alone rejects <code>5</code>."],
                [[full, "44 of 50 = 88%", "is-done"], "<b>Conclusion.</b> 88% looks close to Sam's 90%, but the number does not say which way the judge is wrong."],
            ]);
        }
        return playSteps(draw, [
            [[full, "88% agreement", "is-cmp"], "Start from the same table."],
            [[{ a: "is-act", b: "is-act", c: "is-cmp", d: "is-done" }, "Ines: holds 40 of 50"], "Ines accepts <code>40</code> of <code>50</code>, or 80%."],
            [[{ a: "is-act", b: "is-cmp", c: "is-act", d: "is-done" }, "judge: holds 44 of 50"], "The judge accepts <code>44</code>, or 88%."],
            [[full, "by chance: 72.8%"], "Graders with those habits would agree <code>72.8%</code> of the time by luck."],
            [[full, "kappa 0.56, Sam 0.70"], "Kappa is (88 - 72.8) / (100 - 72.8) = <code>0.56</code>. Sam against Ines gives <code>0.70</code>."],
            [[{ a: "is-empty", b: "is-empty", c: "is-out", d: "is-done" }, "catches 5 of 10 bad", "is-out"], "<b>Conclusion.</b> The judge misses half the bad answers, so it does not grade alone yet. The price of knowing this is dispatcher time on a labelled sample."],
        ]);
    },
};
    }

    /* ==== Topic 35 */
    {
VIZ["fd35-gate-run"] = {
    title: "A prompt change meets the gate",
    legend: [["lg-act", "running now"], ["lg-done", "passed"], ["lg-out", "blocked"]],
    build() {
        const N = {
            pr: { x: 16, y: 150, w: 140, h: 48, label: "pull request" }, p1: { x: 196, y: 150, w: 140, h: 48, label: "P1 suite" },
            gold: { x: 376, y: 150, w: 140, h: 48, label: "golden set" }, mrg: { x: 556, y: 150, w: 130, h: 48, label: "merge" },
            stop: { x: 286, y: 36, w: 140, h: 48, label: "blocked" },
        };
        const E = [{ a: "pr", b: "p1" }, { a: "p1", b: "gold" }, { a: "gold", b: "mrg" }, { a: "p1", b: "stop", label: "fail" }, { a: "gold", b: "stop", label: "fail" }];
        const draw = ([n, e = {}, sub = {}, label = {}]) => scene(700, 240, N, E, { n, e, sub, label });
        const base = { p1: "8 cases × 5", gold: "200 cases" };
        return playSteps(draw, [
            [[{}, {}, base], "Two runs stand between a pull request and the main branch. Both are required."],
            [[{ pr: "n-act" }, {}, { ...base, pr: "one prompt line" }], "Someone edits one line of the priority rules and opens a pull request."],
            [[{ p1: "n-act" }, { "pr>p1": "e-act" }, { ...base, pr: "one prompt line", p1: "40 trials" }], "The P1 cases run first, five times each, with the cache off."],
            [[{ p1: "n-out", stop: "n-out" }, { "p1>stop": "e-act" }, { ...base, pr: "version 1 of PR", p1: "39 of 40" }, { stop: "exit 100" }], "One trial of one P1 case gives the wrong priority. The step exits with code <code>100</code>."],
            [[{ pr: "n-act" }, {}, { ...base, pr: "fixed line" }], "The author reads the transcript, fixes the wording and pushes again."],
            [[{ p1: "n-done", gold: "n-act" }, { "p1>gold": "e-act" }, { pr: "fixed line", p1: "40 of 40", gold: "200 cases" }], "All <code>40</code> P1 trials pass. Now the golden set runs."],
            [[{ p1: "n-done", gold: "n-done" }, { "p1>gold": "e-done" }, { pr: "fixed line", p1: "40 of 40", gold: "191 of 200" }], "<code>191</code> of <code>200</code> agree with the dispatchers. The bar is <code>190</code>."],
            [[{ p1: "n-done", gold: "n-done", mrg: "n-done" }, { "gold>mrg": "e-act" }, { pr: "fixed line", p1: "40 of 40", gold: "191 of 200", mrg: "allowed" }], "<b>Conclusion.</b> The change merges, and it is exactly what was measured. The price is 240 calls, $3.84, for every attempt."],
        ]);
    },
};

VIZ["fd35-q1-flaky"] = {
    title: "A case that flips between runs",
    legend: [["lg-act", "running now"], ["lg-done", "passed"], ["lg-out", "failed or blocked"]],
    options: [
        { value: "rerun", label: "1. Re-run until green" },
        { value: "rule", label: "2. Repeat with a fixed rule" },
    ],
    build(opt = "rerun") {
        const chip = (t, c = "") => ({ t, c });
        if (opt === "rerun") {
            const draw = ([runs, gate, c = ""]) => stackHTML(rowHTML("runs", runs.length ? runs.map(([t, k]) => chip(t, k)) : [chip("none yet", "is-ghost")]), rowHTML("gate", [chip(gate, c)]));
            const a = ["190 pass", "is-done"], b = ["189 fail", "is-out"];
            return playSteps(draw, [
                [[[], "waiting"], "The candidate sits on the bar of <code>190</code>. Nothing in the code will change."],
                [[[a], "PASS", "is-done"], "Monday: <code>190</code> of <code>200</code>. The gate passes."],
                [[[a, b], "BLOCKED", "is-out"], "Tuesday, same commit: <code>189</code>. The gate blocks."],
                [[[a, b, ["running", "is-act"]], "waiting"], "Someone presses re-run."],
                [[[a, b, b], "BLOCKED", "is-out"], "Another <code>189</code>. So they press it again."],
                [[[a, b, b, ["running", "is-act"]], "waiting"], "A fourth throw of the same dice."],
                [[[a, b, b, a], "PASS", "is-done"], "A green run appears, and only that one is remembered."],
                [[[["190 kept", "is-done"], ["3 ignored", "is-ghost"]], "merged", "is-out"], "<b>Conclusion.</b> Re-running is quick, but with three tries a coin-flip candidate gets through 87.5% of the time."],
            ]);
        }
        const draw = ([t, result, c = ""]) => stackHTML(rowHTML("case", [chip("G-005 (P1)", "is-cmp")]),
            rowHTML("trials", [0, 1, 2, 3, 4].map((i) => (i < t.length ? chip(t[i], t[i] === "pass" ? "is-done" : "is-out") : chip("?", "is-ghost")))),
            rowHTML("rule", [chip("P1: 5 of 5")]), rowHTML("verdict", [chip(result, c)]));
        const P = "pass", F = "fail";
        return playSteps(draw, [
            [[[], "rule fixed, not run"], "The rule is written first: a P1 case must pass every trial."],
            [[[P], "so far 1 of 1"], "Trial 1 of the case that flipped: pass."],
            [[[P, P], "so far 2 of 2"], "Trial 2: pass. A single run would have stopped long ago."],
            [[[P, P, F], "so far 2 of 3", "is-out"], "Trial 3: fail. A school yard with sewer water was rated too low."],
            [[[P, P, F, P], "so far 3 of 4", "is-out"], "Trial 4 passes again, so the case is flaky."],
            [[[P, P, F, P, P], "4 of 5"], "Trial 5: pass. Four of five trials were right."],
            [[[P, P, F, P, P], "BLOCKED", "is-out"], "<b>Conclusion.</b> The rule blocks, and someone reads the failed transcript. It costs 5 calls, $0.08, plus the time to fix a real miss."],
        ]);
    },
};

VIZ["fd35-q3-queue"] = {
    title: "Three ways to fill 60 review places",
    legend: [["lg-act", "being filled"], ["lg-done", "read"], ["lg-out", "missed"]],
    options: [
        { value: "flag", label: "1. Only flagged" },
        { value: "random", label: "2. Random 60" },
        { value: "risk", label: "3. Ranked by risk" },
    ],
    build(opt = "flag") {
        const names = ["P1 changes", "rejected", "other", "approved"];
        const size = ["8", "6", "106", "1,780"];
        const draw = ([read, states, used]) => stackHTML(...names.map((n, i) => rowHTML(n, [{ t: `of ${size[i]}` }, { t: `read ${read[i]}`, c: states[i] }])), rowHTML("budget", [{ t: `${used} of 60`, c: "is-cmp" }]));
        const z = ["-", "-", "-", "-"], g = ["is-ghost", "is-ghost", "is-ghost", "is-ghost"];
        if (opt === "flag") {
            return playSteps(draw, [
                [[z, g, 0], "One week: 1,900 proposals in four groups, and 60 places to read."],
                [[["-", "0", "-", "-"], ["is-ghost", "is-act", "is-ghost", "is-ghost"], 0], "Only drafts that a dispatcher rejected enter the queue."],
                [[["-", "6", "-", "-"], ["is-ghost", "is-done", "is-ghost", "is-ghost"], 6], "All <code>6</code> rejections are read."],
                [[["0", "6", "-", "-"], ["is-out", "is-done", "is-ghost", "is-ghost"], 6], "The <code>8</code> P1 disagreements were edits, not rejections. None is read."],
                [[["0", "6", "0", "-"], ["is-out", "is-done", "is-out", "is-ghost"], 6], "The <code>106</code> other changes are missed as well."],
                [[["0", "6", "0", "0"], ["is-out", "is-done", "is-out", "is-out"], 6], "<b>Conclusion.</b> The queue is cheap, at 6 reviews, but it is blind to edits and to approvals nobody questioned."],
            ]);
        }
        if (opt === "random") {
            return playSteps(draw, [
                [[z, g, 0], "Now 60 reports are drawn at random from all 1,900."],
                [[["-", "-", "-", "56"], ["is-ghost", "is-ghost", "is-ghost", "is-act"], 56], "Most draws land on approvals, because they are 94% of the week. Expect about <code>56</code>."],
                [[["-", "-", "4", "56"], ["is-ghost", "is-ghost", "is-act", "is-done"], 60], "Expect about <code>4</code> of the 114 changed drafts."],
                [[["0", "-", "4", "56"], ["is-out", "is-ghost", "is-done", "is-done"], 60], "A P1 disagreement is expected only <code>0.25</code> times. Most weeks there is none in the sample."],
                [[["0", "0", "4", "56"], ["is-out", "is-out", "is-done", "is-done"], 60], "Rejections are just as likely to be missed."],
                [[["0 (0.25)", "0", "4", "56"], ["is-out", "is-out", "is-done", "is-done"], 60], "<b>Conclusion.</b> A fair error rate over time, at the price of missing the serious cases in most weeks."],
            ]);
        }
        return playSteps(draw, [
            [[z, g, 0], "First, 15 places are set aside for approved drafts picked at random."],
            [[["-", "-", "-", "15"], ["is-ghost", "is-ghost", "is-ghost", "is-act"], 15], "The random slice: <code>15</code> approvals."],
            [[["8", "-", "-", "15"], ["is-act", "is-ghost", "is-ghost", "is-done"], 23], "Then by risk. All <code>8</code> P1 disagreements."],
            [[["8", "6", "-", "15"], ["is-done", "is-act", "is-ghost", "is-done"], 29], "All <code>6</code> rejections."],
            [[["8", "6", "31", "15"], ["is-done", "is-done", "is-act", "is-done"], 60], "Other changes take what is left: <code>31</code> of <code>106</code>."],
            [[["8", "6", "31 (75 left)", "15"], ["is-done", "is-done", "is-cmp", "is-done"], 60], "<b>Conclusion.</b> Every serious disagreement is read. The price: 75 ordinary changes are not, and only the random slice gives an honest error rate."],
        ]);
    },
};

VIZ["fd35-q4-upgrade"] = {
    title: "Moving production to a newer model",
    legend: [["lg-act", "current step"], ["lg-done", "passed"], ["lg-out", "failed or risk"]],
    options: [
        { value: "swap", label: "1. Change the model ID" },
        { value: "release", label: "2. Release it properly" },
    ],
    build(opt = "swap") {
        const chip = (t, c = "") => ({ t, c });
        const draw = ([model, checks, live, lc = ""]) => stackHTML(rowHTML("model", [model]), rowHTML("checks", checks.length ? checks : [chip("none", "is-ghost")]), rowHTML("live", [chip(live, lc)]));
        const old = chip("Sonnet 5.5", "is-done"), neu = chip("Sonnet 5.6", "is-act");
        if (opt === "swap") {
            return playSteps(draw, [
                [[old, [], "all four districts"], "Production runs on Claude Sonnet 5.5."],
                [[neu, [], "all four districts"], "One line changes to Claude Sonnet 5.6. The list price is the same."],
                [[neu, [], "requests succeed"], "Requests succeed, so it looks finished."],
                [[neu, [chip("effort: high to medium", "is-out")], "requests succeed"], "The default effort has dropped. No error tells you."],
                [[neu, [chip("effort: high to medium", "is-out")], "unmeasured answers", "is-out"], "Dispatchers now receive answers that no eval has seen."],
                [[neu, [chip("no baseline", "is-out")], "who noticed?", "is-out"], "<b>Conclusion.</b> The swap costs one minute, and the first test of the new behaviour is a live report."],
            ]);
        }
        const c = (t, k = "is-done") => chip(t, k);
        return playSteps(draw, [
            [[old, [], "Sonnet 5.5"], "Production stays on 5.5 while the new model is measured."],
            [[neu, [c("effort set", "is-act")], "Sonnet 5.5"], "Set <code>effort</code> explicitly and run every suite on 5.6."],
            [[neu, [c("193 of 200", "is-done"), c("5 fixed, 2 broken", "is-cmp")], "Sonnet 5.5"], "The total rises from <code>190</code> to <code>193</code>: 5 cases fixed, 2 broken."],
            [[neu, [c("193 of 200"), c("P1 case 3: 3 of 5", "is-out")], "Sonnet 5.5"], "Case 3, a P1, passes only 3 of 5 trials. Blocked despite the higher total."],
            [[neu, [c("P1 40 of 40"), c("golden at bar")], "Sonnet 5.5"], "After a prompt fix, all suites run again and pass."],
            [[neu, [c("P1 40 of 40"), c("shadow run", "is-act")], "Sonnet 5.5"], "A shadow run compares both on live reports. Dispatchers see only the old one."],
            [[neu, [c("P1 40 of 40"), c("shadow ok")], "5.6 in North", "is-act"], "The North district goes first, with 5.5 one setting away."],
            [[neu, [c("P1 40 of 40"), c("shadow ok")], "all four districts", "is-done"], "<b>Conclusion.</b> The rollout reaches all districts with numbers to show. It costs extra runs and some weeks."],
        ]);
    },
};
    }

    /* ==== Topic 36 */
    {
VIZ["fd36-flow"] = {
    title: "One sign-in with the code flow and PKCE",
    legend: [["lg-act", "this step"], ["lg-done", "done"]],
    build() {
        const msgs = [[1, 0, "redirect + challenge"], [0, 2, "sign in"], [2, 0, "code + state"], [0, 1, "code + state"], [1, 2, "code + verifier"], [2, 1, "tokens"]];
        const draw = ({ n, subs = ["", "", ""], on = [], marks = [] }) => seqHTML(700, 322,
            ["Browser", "Assistant", "Identity provider"].map((label, i) => ({ x: [100, 350, 600][i], label, sub: subs[i], state: on.includes(i) ? "n-act" : "" })),
            msgs.slice(0, n).map((m, i) => ({ from: m[0], to: m[1], y: 100 + i * 34, text: m[2], state: i === n - 1 ? "e-act" : "e-done" })),
            marks);
        return playSteps(draw, [
            [{ n: 0 }, "A dispatcher opens the assistant. Three parties take part, and the password will go to only one of them."],
            [{ n: 0, on: [1], subs: ["", "keeps verifier", ""] }, "The assistant makes a random <code>verifier</code>, plus <code>state</code> and <code>nonce</code>. It hashes the verifier into the <code>challenge</code>."],
            [{ n: 1, on: [0, 1], subs: ["", "keeps verifier", ""] }, "It sends the browser away with the <code>challenge</code>. The verifier stays on the server."],
            [{ n: 2, on: [2], subs: ["", "keeps verifier", "stores challenge"] }, "The dispatcher signs in on the provider's own page. The assistant never sees the password."],
            [{ n: 3, on: [0], subs: ["has the code", "keeps verifier", "stores challenge"] }, "The provider redirects back with a one-time <code>code</code> and the same <code>state</code>."],
            [{ n: 4, on: [1], subs: ["", "checks state", "stores challenge"] }, "The browser delivers them to the assistant, which checks that <code>state</code> is the one it sent."],
            [{ n: 5, on: [1, 2], subs: ["", "proves itself", "hashes verifier"] }, "Server to server: <code>code</code>, <code>verifier</code> and the assistant's signed proof. The provider compares the hash with the challenge."],
            [{ n: 6, on: [1], subs: ["cookie only", "keeps tokens", "match"] }, "Tokens go to the assistant's server. The browser gets only an <code>HttpOnly</code> session cookie."],
            [{ n: 6, subs: ["cookie only", "keeps tokens", "code is spent"] }, "<b>Conclusion.</b> The code is useless without the verifier, and tokens never pass through the browser. The price: your server must keep and protect them."],
        ]);
    },
};

VIZ["fd36-q1-aud"] = {
    title: "Two real tokens arrive at the work-order API",
    legend: [["lg-act", "check running"], ["lg-done", "passed"], ["lg-out", "failed or harmful"]],
    options: [
        { value: "weak", label: "1. Signature and issuer" },
        { value: "full", label: "2. Type and audience too" },
    ],
    build(opt = "weak") {
        const draw = ({ tok, checks, result }) => stackHTML(
            rowHTML("token", [{ t: tok[0], c: "is-cmp" }, { t: tok[1] }, { t: tok[2] }]),
            rowHTML("checks", checks.map(([t, c]) => ({ t, c }))),
            rowHTML("result", [{ t: result[0], c: result[1] }]));
        const A = ["token A", "typ at+jwt", "aud assistant API"], B = ["token B", "typ JWT", "aud client ID"];
        const wait = ["waiting", "is-ghost"];
        const sig = (a = "", b = "") => [["signature", a], ["issuer", b]];
        const all = (t = "", s = "", i = "", a = "") => [["typ", t], ["signature", s], ["issuer", i], ["audience", a]];
        const weak = [
            [{ tok: A, checks: sig(), result: wait }, "Token A was issued for the assistant's API. It arrives at the work-order API."],
            [{ tok: A, checks: sig("is-act"), result: wait }, "The signature verifies with the provider's key."],
            [{ tok: A, checks: sig("is-done", "is-act"), result: wait }, "<code>iss</code> is the expected issuer."],
            [{ tok: A, checks: sig("is-done", "is-done"), result: ["201 created", "is-out"] }, "Accepted. Nobody asked whom the token was for."],
            [{ tok: B, checks: sig(), result: wait }, "Now token B: an ID token, meant only to tell the client who signed in."],
            [{ tok: B, checks: sig("is-done", "is-done"), result: wait }, "Same provider, same keys, so both checks pass again."],
            [{ tok: B, checks: sig("is-done", "is-done"), result: ["201 created", "is-out"] }, "A login receipt has just created a work order."],
            [{ tok: ["A and B", "both genuine", "neither for us"], checks: sig("is-done", "is-done"), result: ["2 wrong orders", "is-out"] }, "<b>Conclusion.</b> A genuine signature only says who wrote the token. Skipping type and audience is cheap today and lets any application's token in."],
        ];
        const full = [
            [{ tok: A, checks: all(), result: wait }, "The same token A arrives. Four of the six checks are shown."],
            [{ tok: A, checks: all("is-act"), result: wait }, "<code>typ</code> is <code>at+jwt</code>: it is an access token."],
            [{ tok: A, checks: all("is-done", "is-done", "is-done"), result: wait }, "Signature and issuer pass, as before."],
            [{ tok: A, checks: all("is-done", "is-done", "is-done", "is-act"), result: wait }, "<code>aud</code> names the assistant's API, not this one."],
            [{ tok: A, checks: all("is-done", "is-done", "is-done", "is-out"), result: ["401 invalid_token", "is-done"] }, "Refused. The token is real but it is not for us."],
            [{ tok: B, checks: all("is-act"), result: wait }, "Token B arrives. Its <code>typ</code> is <code>JWT</code>."],
            [{ tok: B, checks: all("is-out"), result: ["401 invalid_token", "is-done"] }, "Refused at the first check. No key is even needed."],
            [{ tok: B, checks: all("is-out", "is-ghost", "is-ghost", "is-ghost"), result: ["0 wrong orders", "is-done"] }, "<b>Conclusion.</b> Refuse anything that is not an access token addressed to you. The price is that clients must ask for the right audience."],
        ];
        return playSteps(draw, opt === "weak" ? weak : full);
    },
};

VIZ["fd36-q2-rotation"] = {
    title: "Two workers find the access token expired",
    legend: [["lg-act", "calling"], ["lg-done", "works"], ["lg-cmp", "waiting"], ["lg-out", "dead"]],
    options: [
        { value: "each", label: "1. Each worker refreshes" },
        { value: "one", label: "2. One refresh, shared" },
    ],
    build(opt = "each") {
        const draw = ({ w1, w2, tokens, server }) => stackHTML(
            rowHTML("worker 1", [{ t: w1[0], c: w1[1] }]),
            rowHTML("worker 2", [{ t: w2[0], c: w2[1] }]),
            rowHTML("tokens", tokens.map(([t, c]) => ({ t, c }))),
            rowHTML("server", [{ t: server[0], c: server[1] }]));
        const r1 = [["R1 live", "is-done"]], both = [["R1 used", "is-out"], ["R2 live", "is-done"]], dead = [["R1 used", "is-out"], ["R2 revoked", "is-out"]];
        const each = [
            [{ w1: ["holds R1", ""], w2: ["holds R1", ""], tokens: r1, server: ["idle", "is-ghost"] }, "Both workers serve one dispatcher and hold the same refresh token <code>R1</code>."],
            [{ w1: ["token expired", "is-cmp"], w2: ["token expired", "is-cmp"], tokens: r1, server: ["idle", "is-ghost"] }, "The 10-minute access token runs out. Both notice."],
            [{ w1: ["sends R1", "is-act"], w2: ["sends R1", "is-act"], tokens: r1, server: ["two requests", "is-cmp"] }, "Both send <code>R1</code>."],
            [{ w1: ["gets R2", "is-done"], w2: ["sends R1", "is-act"], tokens: both, server: ["rotated", "is-done"] }, "Worker 1 arrives first. <code>R1</code> is cancelled and <code>R2</code> is issued."],
            [{ w1: ["gets R2", "is-done"], w2: ["invalid_grant", "is-out"], tokens: both, server: ["R1 reused!", "is-out"] }, "Worker 2 presents a cancelled token. To the server this looks like theft."],
            [{ w1: ["holds R2", "is-out"], w2: ["invalid_grant", "is-out"], tokens: dead, server: ["revoke R2", "is-out"] }, "The server revokes the active token too."],
            [{ w1: ["sign in again", "is-out"], w2: ["sign in again", "is-out"], tokens: dead, server: ["session over", "is-out"] }, "<b>Conclusion.</b> Rotation did its job against a race of your own making. The price falls on the dispatcher, in the middle of a storm."],
        ];
        const one = [
            [{ w1: ["holds R1", ""], w2: ["holds R1", ""], tokens: r1, server: ["idle", "is-ghost"] }, "The same two workers, now sharing one refresh per session."],
            [{ w1: ["token expired", "is-cmp"], w2: ["token expired", "is-cmp"], tokens: r1, server: ["idle", "is-ghost"] }, "The access token runs out. Both notice."],
            [{ w1: ["takes the lock", "is-act"], w2: ["asks for lock", "is-cmp"], tokens: r1, server: ["idle", "is-ghost"] }, "Worker 1 takes the lock for this session."],
            [{ w1: ["sends R1", "is-act"], w2: ["waits", "is-cmp"], tokens: r1, server: ["one request", "is-cmp"] }, "Only one call goes out. Worker 2 waits."],
            [{ w1: ["stores R2", "is-done"], w2: ["waits", "is-cmp"], tokens: both, server: ["rotated", "is-done"] }, "The new tokens are stored before the lock is released."],
            [{ w1: ["uses new token", "is-done"], w2: ["reads new token", "is-done"], tokens: both, server: ["no reuse", "is-done"] }, "Worker 2 reads the result. It never sends <code>R1</code>."],
            [{ w1: ["working", "is-done"], w2: ["working", "is-done"], tokens: both, server: ["1 call", "is-done"] }, "<b>Conclusion.</b> One refresh per session keeps rotation and theft detection. The price is a lock, and a shared one when there are several servers."],
        ];
        return playSteps(draw, opt === "each" ? each : one);
    },
};

VIZ["fd36-q4-exchange"] = {
    title: "Creating WO-2026-118204 for dispatcher u-2077",
    legend: [["lg-act", "running now"], ["lg-done", "correct"], ["lg-out", "refused or lost"]],
    options: [
        { value: "forward", label: "1. Forward the token" },
        { value: "own", label: "2. Assistant's own token" },
        { value: "exchange", label: "3. Exchange the token" },
    ],
    build(opt = "forward") {
        const nodes = {
            as: { x: 270, y: 16, w: 160, h: 46, label: "Auth server" },
            a: { x: 20, y: 140, w: 160, h: 46, label: "Assistant API" },
            w: { x: 520, y: 140, w: 160, h: 46, label: "Work-order API" },
        };
        const edges = [{ a: "a", b: "w" }, { a: "a", b: "as" }];
        const draw = ({ n = {}, sub = {}, e = {}, el = {}, cap }) => scene(700, 240, nodes, edges,
            { n, sub, e, elabel: el, caps: [[350, 226, cap]] });
        const user = "u-2077 token";
        const forward = [
            [{ n: { a: "n-act" }, sub: { a: user }, cap: "draft approved" }, "The dispatcher approves the draft. The assistant holds a token with <code>sub u-2077</code>."],
            [{ sub: { a: user, w: "expects its own aud" }, cap: "which token to send?" }, "The work-order API accepts only tokens addressed to itself."],
            [{ n: { a: "n-act" }, sub: { a: user }, e: { "a>w": "e-act" }, el: { "a>w": "aud assistant" }, cap: "same token, new place" }, "The assistant forwards the token unchanged."],
            [{ n: { w: "n-act" }, sub: { a: user, w: "checks aud" }, e: { "a>w": "e-act" }, el: { "a>w": "aud assistant" }, cap: "aud does not match" }, "The API reads <code>aud</code> and finds the assistant's address."],
            [{ n: { w: "n-out" }, sub: { a: user, w: "401" }, cap: "no work order" }, "<code>401 invalid_token</code>. This is the API behaving well."],
            [{ n: { a: "n-out", w: "n-out" }, sub: { a: "cannot write", w: "unchanged" }, cap: "do not weaken the check" }, "<b>Conclusion.</b> Forwarding fails at a correct API. Making the API accept it would let one token work in two places."],
        ];
        const own = [
            [{ n: { a: "n-act" }, sub: { a: user }, cap: "draft approved" }, "The same approval. This time the assistant will sign in as itself."],
            [{ n: { a: "n-act", as: "n-act" }, sub: { a: user }, e: { "a>as": "e-act" }, el: { "a>as": "client creds" }, cap: "ask for own token" }, "It uses the client credentials grant."],
            [{ n: { a: "n-act" }, sub: { a: "own token", as: "sub = assistant" }, e: { "a>as": "e-done" }, cap: "no user inside" }, "The token's <code>sub</code> is the assistant. The dispatcher is nowhere in it."],
            [{ sub: { a: "own token" }, e: { "a>w": "e-act" }, el: { "a>w": "aud work orders" }, cap: "call the API" }, "The audience is right, so the call is accepted."],
            [{ n: { w: "n-act" }, sub: { w: "201 created" }, e: { "a>w": "e-done" }, cap: "WO-2026-118204" }, "The order is written."],
            [{ n: { w: "n-out" }, sub: { w: "by: assistant" }, cap: "who approved it?" }, "<b>Conclusion.</b> It works and loses the person. The API cannot apply the dispatcher's limits, and the record names a machine."],
        ];
        const exchange = [
            [{ n: { a: "n-act" }, sub: { a: user }, cap: "draft approved" }, "The same approval. The assistant will trade the token."],
            [{ n: { a: "n-act", as: "n-act" }, sub: { a: user }, e: { "a>as": "e-act" }, el: { "a>as": "exchange" }, cap: "subject token + own proof" }, "It sends the dispatcher's token, names the work-order API, and proves its own identity."],
            [{ n: { as: "n-act" }, sub: { a: user, as: "checks policy" }, e: { "a>as": "e-done" }, cap: "the server decides" }, "The server may refuse. Here it allows one scope, <code>workorders:write</code>."],
            [{ n: { a: "n-done" }, sub: { a: "new token", as: "issued" }, e: { "a>as": "e-done" }, cap: "sub u-2077, act assistant" }, "The new token names the user in <code>sub</code> and the assistant in <code>act</code>."],
            [{ n: { w: "n-act" }, sub: { a: "new token", w: "aud matches" }, e: { "a>w": "e-act" }, el: { "a>w": "aud work orders" }, cap: "call the API" }, "The work-order API checks the token and accepts it."],
            [{ n: { a: "n-done", w: "n-done" }, sub: { w: "by: u-2077" }, e: { "a>w": "e-done" }, el: { "a>w": "via assistant" }, cap: "WO-2026-118204" }, "<b>Conclusion.</b> The record names the person and the actor, and the token works in one place. The price is an extra call and a provider that supports exchange."],
        ];
        return playSteps(draw, { forward, own, exchange }[opt]);
    },
};
    }

    /* ==== Topic 37 */
    {
const nodes37 = {
    idp: { x: 16, y: 96, w: 150, h: 56, label: "Provider" },
    app: { x: 275, y: 96, w: 150, h: 56, label: "Assistant" },
    ses: { x: 534, y: 96, w: 150, h: 56, label: "Sessions" },
};
const edges37 = [{ a: "idp", b: "app", label: "SCIM" }, { a: "app", b: "ses" }];

VIZ["fd37-lifecycle"] = {
    title: "One account joins, moves and leaves",
    legend: [["lg-act", "working now"], ["lg-done", "done"], ["lg-out", "closed or refused"]],
    build() {
        const draw = ({ head, idp = "n-idle", app = "n-idle", ses = "n-idle", a = "no record", s = "none", scim, ends }) =>
            scene(700, 230, nodes37, edges37, {
                n: { idp, app, ses }, sub: { app: a, ses: s },
                e: { "idp>app": scim || "e-idle", "app>ses": ends || "e-idle" }, caps: [[350, 40, head]],
            });
        return playSteps(draw, [
            [{ head: "A contractor account is about to start", idp: "n-act" }, "The utility creates account <code>c-07</code> at its identity provider. The assistant knows nothing yet."],
            [{ head: "Join: POST /Users", idp: "n-act", app: "n-act", scim: "e-act", a: "active: true" }, "The provider sends <code>POST /Users</code>. The assistant answers with its own <code>id</code> and stores <code>externalId</code>."],
            [{ head: "Sign-in", app: "n-done", ses: "n-act", a: "active: true", s: "1 open", ends: "e-act" }, "<code>c-07</code> signs in. A session opens, and the stored record is <code>active</code>."],
            [{ head: "Move: PATCH /Groups", idp: "n-act", app: "n-act", scim: "e-act", ses: "n-done", a: "new group", s: "1 open" }, "A group changes. A <code>PATCH</code> carries it, and the role mapping is applied again on the next request."],
            [{ head: "Leave: disabled at the provider", idp: "n-out", ses: "n-done", a: "active: true", s: "1 open" }, "The contract ends. The provider disables the account, but the assistant still holds a session."],
            [{ head: "PATCH active: false", idp: "n-act", app: "n-act", scim: "e-act", ses: "n-done", a: "active: false", s: "1 open" }, "The provider sends <code>active: false</code>. The assistant writes it down."],
            [{ head: "End the sessions", app: "n-act", ses: "n-out", ends: "e-act", a: "active: false", s: "ended" }, "The handler ends every session of this user."],
            [{ head: "Later request: refused", idp: "n-idle", app: "n-done", ses: "n-out", a: "refuses c-07", s: "none" }, "<b>Conclusion.</b> The account is closed everywhere the feed reaches. The price: it works only while the feed works, so reconcile as well."],
        ]);
    },
};

VIZ["fd37-q2-contract"] = {
    title: "c-07 asks again after the contract ended",
    legend: [["lg-act", "happening now"], ["lg-done", "refused, as it should be"], ["lg-out", "still open"]],
    options: [
        { value: "idp", label: "1. Disable at the provider only" },
        { value: "scim", label: "2. Push the change and check it" },
    ],
    build(opt = "idp") {
        const draw = ({ time, idp, app, ses, ans }) => stackHTML(
            rowHTML("time", [{ t: time, c: "is-cmp" }]),
            rowHTML("provider", [{ t: idp[0], c: idp[1] }]),
            rowHTML("assistant", [{ t: app[0], c: app[1] }]),
            rowHTML("session", [{ t: ses[0], c: ses[1] }]),
            rowHTML("answer", [ans ? { t: ans[0], c: ans[1] } : { t: "no request", c: "is-ghost" }]));
        const on = ["enabled", ""], off = ["disabled", "is-done"], act = ["active: true", ""], open = ["open to 16:55", ""];
        const a = [
            [{ time: "08:55", idp: on, app: act, ses: ["opened", "is-act"] }, "<code>c-07</code> signs in. The session lasts 8 hours."],
            [{ time: "09:00", idp: ["disabled", "is-act"], app: act, ses: open }, "The contract ends and the provider disables the account."],
            [{ time: "09:05", idp: off, app: ["token expired", "is-cmp"], ses: open }, "The 10-minute access token expires. This design never looks at it again."],
            [{ time: "09:30", idp: off, app: act, ses: open, ans: ["asks for WO-2026-118204", "is-act"] }, "<code>c-07</code> asks for the order. Only the session cookie is checked."],
            [{ time: "09:30", idp: off, app: act, ses: ["open", "is-out"], ans: ["order shown", "is-out"] }, "The order is shown to a person with no contract."],
            [{ time: "16:55", idp: off, app: act, ses: ["expired", "is-cmp"], ans: ["refused", "is-done"] }, "<b>Conclusion.</b> Disabling at the provider alone left the order open for almost 8 hours."],
        ];
        const b = [
            [{ time: "08:55", idp: on, app: act, ses: ["opened", "is-act"] }, "<code>c-07</code> signs in. The session lasts 8 hours."],
            [{ time: "09:00", idp: ["disabled", "is-act"], app: act, ses: open }, "The contract ends and the provider disables the account."],
            [{ time: "09:02", idp: off, app: ["active: false", "is-act"], ses: open }, "The SCIM <code>PATCH</code> arrives. The minute is an example; the provider decides it."],
            [{ time: "09:02", idp: off, app: ["active: false", "is-done"], ses: ["ended", "is-act"] }, "The handler ends the session at once."],
            [{ time: "09:30", idp: off, app: ["active: false", "is-done"], ses: ["ended", "is-done"], ans: ["asks for WO-2026-118204", "is-act"] }, "<code>c-07</code> asks. There is no session, and the flag says inactive."],
            [{ time: "09:30", idp: off, app: ["active: false", "is-done"], ses: ["ended", "is-done"], ans: ["refused", "is-done"] }, "<b>Conclusion.</b> Refused from 09:02. The price is a lookup on every request and a feed that must be watched."],
        ];
        return playSteps(draw, opt === "idp" ? a : b);
    },
};

const gnodes37 = {
    lead: { x: 16, y: 90, w: 130, h: 56, label: "c-02", sub: "crew lead" },
    crew: { x: 224, y: 90, w: 130, h: 56, label: "crew K1" },
    mem: { x: 432, y: 90, w: 90, h: 56, label: "c-07" },
    wo: { x: 580, y: 90, w: 110, h: 56, label: "WO-118204" },
};
const gedges37 = [{ a: "lead", b: "crew", label: "leads" }, { a: "mem", b: "crew", label: "in" }, { a: "mem", b: "wo", label: "has" }];

VIZ["fd37-q3-path"] = {
    title: "May the lead see her crew member's order?",
    legend: [["lg-act", "being followed"], ["lg-done", "path found"], ["lg-out", "link gone"]],
    options: [
        { value: "roles", label: "1. One role per crew" },
        { value: "links", label: "2. Follow the links" },
    ],
    build(opt = "links") {
        if (opt === "roles") {
            const list = ({ role, orders, who, k = "", note = "" }) => stackHTML(
                rowHTML("role", [{ t: role, c: "is-cmp" }]),
                rowHTML("order list", orders.map((t) => ({ t, c: k }))),
                rowHTML("held by", [{ t: who, c: note }]));
            return playSteps(list, [
                [{ role: "lead-crew-1", orders: ["empty"], who: "c-02" }, "A role is created for crew <code>K1</code> and given to its lead, <code>c-02</code>."],
                [{ role: "lead-crew-1", orders: ["WO-118204"], who: "c-02", k: "is-act" }, "The order is assigned to <code>c-07</code>. Someone must also add it to the role."],
                [{ role: "lead-crew-1", orders: ["WO-118204", "next order", "next order"], who: "c-02", k: "is-act" }, "Every new assignment is another permission edit."],
                [{ role: "lead-crew-1, -2, -3 …", orders: ["one list per role"], who: "one lead each", k: "is-cmp" }, "More crews mean more roles and more lists to maintain."],
                [{ role: "lead-crew-1", orders: ["WO-118204"], who: "c-02 moved crew", note: "is-out" }, "<code>c-02</code> moves to another crew. Nobody remembers to remove the old role."],
                [{ role: "lead-crew-1", orders: ["WO-118204"], who: "c-02 still holds it", k: "is-out", note: "is-out" }, "<b>Conclusion.</b> Roles that carry record lists pile up and go stale. Each change to the work must be copied by hand."],
            ]);
        }
        const draw = ({ head, n = {}, e = {} }) => scene(700, 210, gnodes37, gedges37, { n, e, caps: [[350, 40, head]] });
        const gone = { "mem>crew": "hide" };
        return playSteps(draw, [
            [{ head: "check(c-02, view, WO-2026-118204)", n: { lead: "n-act", wo: "n-cmp" } }, "The question: may <code>c-02</code> view order <code>WO-2026-118204</code>?"],
            [{ head: "direct assignee? no", n: { lead: "n-cmp", wo: "n-act", mem: "n-act" }, e: { "mem>wo": "e-act" } }, "No tuple assigns the order to <code>c-02</code>. It is assigned to <code>c-07</code>."],
            [{ head: "whom does she lead?", n: { lead: "n-act", crew: "n-act" }, e: { "lead>crew": "e-act", "mem>wo": "e-done" } }, "Follow the other end: <code>c-02</code> leads crew <code>K1</code>."],
            [{ head: "is the assignee in that crew?", n: { crew: "n-act", mem: "n-act" }, e: { "lead>crew": "e-done", "mem>crew": "e-act", "mem>wo": "e-done" } }, "<code>c-07</code> is a member of <code>K1</code>. The two ends meet."],
            [{ head: "allowed: yes, leads crew K1", n: { lead: "n-done", crew: "n-done", mem: "n-done", wo: "n-done" }, e: { "lead>crew": "e-done", "mem>crew": "e-done", "mem>wo": "e-done" } }, "A path exists, so the answer is yes, and it says why."],
            [{ head: "c-07 moves to another crew", n: { lead: "n-idle", crew: "n-idle", mem: "n-out" }, e: gone }, "One tuple is removed. Nobody edits a role or a permission list."],
            [{ head: "allowed: no", n: { lead: "n-out", wo: "n-out" }, e: gone }, "<b>Conclusion.</b> Access follows the facts. The price: the lead also loses sight of old orders, unless you model history."],
        ]);
    },
};

VIZ["fd37-q4-layers"] = {
    title: "Which layer says no to GetSecretValue?",
    legend: [["lg-act", "checking"], ["lg-done", "passes"], ["lg-out", "says no"]],
    options: [
        { value: "wide", label: "1. Add a wider allow" },
        { value: "walk", label: "2. Walk the layers" },
    ],
    build(opt = "walk") {
        const draw = ({ d = "", b = "", i = "", bt = "not listed", it = "allows it", res }) => stackHTML(
            rowHTML("1 deny?", [{ t: "no explicit deny", c: d }]),
            rowHTML("2 boundary", [{ t: bt, c: b }]),
            rowHTML("3 identity", [{ t: it, c: i }]),
            rowHTML("result", [res ? { t: res[0], c: res[1] } : { t: "not decided", c: "is-ghost" }]));
        const denied = ["AccessDenied", "is-out"];
        const wide = [
            [{}, "The role asks for <code>secretsmanager:GetSecretValue</code> and gets <code>AccessDenied</code>."],
            [{ i: "is-act" }, "The reflex: look only at the identity policy. It already allows the action."],
            [{ i: "is-act", it: "secretsmanager:*", res: denied }, "Allow <code>secretsmanager:*</code> anyway. The request is still denied."],
            [{ i: "is-act", it: "secretsmanager:* on *", res: denied }, "Widen it to every resource. Still denied."],
            [{ b: "is-out", it: "secretsmanager:* on *", res: denied }, "The boundary never listed the action. A grant cannot lift a limit."],
            [{ b: "is-out", i: "is-out", it: "far too wide", res: denied }, "<b>Conclusion.</b> A wider allow fixes nothing and leaves a role that holds too much once the limit changes."],
        ];
        return playSteps(draw, opt === "wide" ? wide : [
            [{}, "The role asks for <code>secretsmanager:GetSecretValue</code>."],
            [{ d: "is-act" }, "First, any explicit deny? There is none."],
            [{ d: "is-done", b: "is-act" }, "Then each limit. Is the action inside the permissions boundary?"],
            [{ d: "is-done", b: "is-out", res: denied }, "It is not listed. This is the layer that says no."],
            [{ d: "is-done", b: "is-act", bt: "action added" }, "The platform team adds the one action, for the one secret, to the boundary."],
            [{ d: "is-done", b: "is-done", bt: "action added", i: "is-act" }, "Last, the grant. The identity policy already allows it."],
            [{ d: "is-done", b: "is-done", bt: "action added", i: "is-done", res: ["allowed", "is-done"] }, "<b>Conclusion.</b> A request must pass every limit and hold a grant. The price: the fix needs the team that owns the limit."],
        ]);
    },
};
    }

    /* ==== Topic 38 */
    {
VIZ["fd38-policy"] = {
    title: "Contractor c-07 reads work orders, then someone adds a careless policy",
    legend: [["lg-act", "being evaluated"], ["lg-done", "passes"], ["lg-out", "fails"]],
    build() {
        const head = ["work order", "assigned", "permissive", "restrictive", "result"];
        const draw = ([r1, r2, st = {}, extra = "none yet"]) => stackHTML(
            rowHTML("session", [{ t: "app.role = contractor", c: "is-cmp" }, { t: "app.user_id = c-07", c: "is-cmp" }]),
            rowHTML("added", [{ t: extra, c: extra === "none yet" ? "is-ghost" : "is-act" }]),
            dataGridHTML([head, ["WO-2026-118204", "c-07", ...r1], ["WO-2025-099035", "nobody", ...r2]],
                { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "0,4": "is-head", ...st }));
        const none = ["?", "?", "?"];
        return playSteps(draw, [
            [[none, none], "The application has opened a transaction and set who it is for. Two work orders are in the table."],
            [[["true", "?", "?"], ["true", "?", "?"], { "1,2": "is-act", "2,2": "is-act" }], "<code>wo_known_role</code> is permissive. <code>contractor</code> is a known role, so both rows pass it."],
            [[["true", "true", "?"], ["true", "?", "?"], { "1,2": "is-done", "1,3": "is-act", "2,2": "is-done" }], "The restrictive policy: <code>assigned_to = c-07</code> holds for the first row."],
            [[["true", "true", "?"], ["true", "false", "?"], { "1,2": "is-done", "1,3": "is-done", "2,2": "is-done", "2,3": "is-out" }], "It fails for the second row. Nobody is assigned, so the comparison is not true."],
            [[["true", "true", "shown"], ["true", "false", "hidden"], { "1,4": "is-done", "2,4": "is-out" }], "The query returns one row. The other is simply absent: no error, no count of hidden rows."],
            [[["true", "true", "shown"], ["true", "false", "hidden"], { "1,4": "is-done", "2,4": "is-out" }, "permissive USING (true)"], "Later someone adds <code>USING (true)</code> for a report screen. Permissive policies are joined with <code>OR</code>."],
            [[["true", "true", "shown"], ["true", "false", "hidden"], { "2,2": "is-act", "2,3": "is-out", "2,4": "is-out" }, "permissive USING (true)"], "The permissive side is now always true. The restrictive one is joined with <code>AND</code> and still says no."],
            [[["true", "true", "shown"], ["true", "false", "hidden"], { "1,4": "is-done", "2,3": "is-out", "2,4": "is-done" }, "permissive USING (true)"], "<b>Conclusion.</b> A hard limit written as a restrictive policy survives later additions. The price: it also binds people you forgot, so test every role."],
        ]);
    },
};

VIZ["fd38-q2-pool"] = {
    title: "One pooled connection, two requests",
    legend: [["lg-act", "current step"], ["lg-done", "safe"], ["lg-out", "leak"]],
    options: [
        { value: "session", label: "1. SET on the session" },
        { value: "local", label: "2. Set in the transaction" },
    ],
    build(opt = "session") {
        const draw = ([who, set, see, w = "", s = "", v = ""]) => stackHTML(
            rowHTML("request", [{ t: who, c: w }]),
            rowHTML("connection", [{ t: "app.districts", c: "is-cmp" }, { t: set, c: s }]),
            rowHTML("rows seen", [{ t: see, c: v }]));
        const first = [
            [["none", "empty", "nothing", "is-ghost", "is-ghost", "is-ghost"], "A connection waits in the pool. Nothing is set on it."],
            [["Ines, 02:10", "all four", "not yet", "is-act", "is-act", ""], "Ines's request borrows it and sets all four districts."],
            [["Ines, 02:10", "all four", "all four", "is-act", "is-done", "is-done"], "The policy lets her see every district, as it should."],
        ];
        const session = [
            [["back in pool", "all four", "nothing", "is-ghost", "is-out", "is-ghost"], "The request ends. A plain <code>SET</code> stays on the connection."],
            [["East, 02:11", "all four", "not yet", "is-act", "is-out", ""], "The East request borrows the same connection and, through a bug, sets nothing."],
            [["East, 02:11", "all four", "all four", "is-act", "is-out", "is-out"], "<b>Conclusion.</b> The East user sees all four districts. One statement is saved and the identity outlives the request."],
        ];
        const local = [
            [["back in pool", "empty", "nothing", "is-ghost", "is-done", "is-ghost"], "<code>COMMIT</code> drops the transaction-local value."],
            [["East, 02:11", "empty", "not yet", "is-act", "is-cmp", ""], "The East request borrows the connection and, through a bug, sets nothing."],
            [["East, 02:11", "empty", "none", "is-act", "is-done", "is-done"], "<b>Conclusion.</b> No setting means no rows. The bug shows as a complaint, not a leak. The price: every query must run inside the transaction."],
        ];
        return playSteps(draw, [...first, ...(opt === "local" ? local : session)]);
    },
};

VIZ["fd38-q3-search"] = {
    title: "c-07 asks for 5 notes and owns 1 in every 1,000",
    legend: [["lg-act", "working"], ["lg-done", "a hit for c-07"], ["lg-out", "comes up short"]],
    options: [
        { value: "late", label: "1. Ask for more, then filter" },
        { value: "iter", label: "2. Scan until enough pass" },
        { value: "first", label: "3. Filter first" },
    ],
    build(opt = "late") {
        const draw = ([looked, hits, what, s = "is-act"]) => stackHTML(
            rowHTML("plan", [{ t: what, c: "is-cmp" }]),
            rowHTML(opt === "first" ? "compared" : "candidates", [{ t: looked, c: s }]),
            cellsHTML(["hit 1", "hit 2", "hit 3", "hit 4", "hit 5"].map((h, i) => (i < hits ? h : "-")),
                Object.fromEntries([0, 1, 2, 3, 4].map((i) => [i, i < hits ? "is-done" : (s === "is-out" ? "is-out" : "is-dim")]))));
        const steps = {
            late: [
                [["0", 0, "nearest first"], "The search wants the 5 nearest notes that c-07 may read."],
                [["15", 0, "over-fetch 3×"], "Over-fetching asks for 15 candidates. On average <code>0.015</code> of them belong to c-07."],
                [["15", 0, "filter the 15", "is-cmp"], "The filter removes all of them. No hits."],
                [["40", 0, "raise to 40"], "Raising the list to 40 gives an average of <code>0.04</code> of c-07's notes."],
                [["40", 0, "filter the 40", "is-cmp"], "Still nothing, although c-07 has 212 notes in the index."],
                [["40", 0, "give up", "is-out"], "<b>Conclusion.</b> A small multiplier cannot reach a user who sees 0.1%. It is cheap and returns an empty answer."],
            ],
            iter: [
                [["0", 0, "nearest first"], "The same search, with iterative scan switched on. In this stand-in ranking c-07's notes sit at 500, 1500, 2500 and so on."],
                [["40", 0, "first batch", "is-cmp"], "The first 40 candidates hold no note of c-07. The scan continues instead of stopping."],
                [["501", 1, "keep scanning"], "Candidate 501 is the first that passes."],
                [["1,501", 2, "keep scanning"], "Candidate 1,501 passes: a second hit."],
                [["2,501", 3, "keep scanning"], "Candidate 2,501 passes: a third hit."],
                [["3,501", 4, "keep scanning"], "Candidate 3,501 passes: a fourth hit."],
                [["4,501", 5, "enough", "is-done"], "<b>Conclusion.</b> Five hits after 4,501 candidates, well under the default limit of 20,000. A still rarer user would hit the limit."],
            ],
            first: [
                [["0", 0, "index on assigned_to"], "A normal index finds the rows assigned to c-07 before any vector is compared."],
                [["0", 0, "212 rows found", "is-cmp"], "The permission is now the starting set: 212 rows out of 212,000."],
                [["100", 0, "measure distance"], "The database measures the distance from the question to each of them."],
                [["212", 0, "measure distance"], "All 212 have been compared."],
                [["212", 0, "sort by distance", "is-cmp"], "They are sorted, nearest first."],
                [["212", 5, "return 5", "is-done"], "<b>Conclusion.</b> Five exact results, none missed. The price grows with the number of rows the user may see."],
            ],
        };
        return playSteps(draw, steps[opt] || steps.late);
    },
};

VIZ["fd38-q4-cache"] = {
    title: "Sam asks for a summary, then an East dispatcher asks the same",
    legend: [["lg-act", "current request"], ["lg-done", "correct answer"], ["lg-out", "wrong reader"]],
    options: [
        { value: "question", label: "1. Key on the question" },
        { value: "scope", label: "2. Key on scope and version" },
    ],
    build(opt = "question") {
        const draw = ([req, entries, ans, s = "is-act"]) => panesHTML([
            { title: "request", items: req.map((t) => ({ text: t, cls: "is-act" })), empty: "none" },
            { title: "cache", items: entries.map(([t, c]) => ({ text: t, cls: c || "" })), empty: "empty", stack: true },
            { title: "answer on screen", items: ans.map((t) => ({ text: t, cls: s })), empty: "waiting" },
        ]);
        const N = "North + phone", E = "East list";
        const question = [
            [[[], [], []], "Summaries are slow, so they are cached under the words of the question."],
            [[["Sam: summarise"], [], []], "Sam asks. The cache has nothing, so the database is read with Sam's rights."],
            [[["Sam: summarise"], [["question → " + N, "is-act"]], [N], "is-done"], "The correct answer for Sam is stored under <code>summarise</code>."],
            [[["East: summarise"], [["question → " + N, "is-cmp"]], []], "An East dispatcher asks the same words."],
            [[["East: summarise"], [["question → " + N, "is-out"]], []], "The key matches. No database read happens, so no policy runs."],
            [[["East: summarise"], [["question → " + N, "is-out"]], [N], "is-out"], "<b>Conclusion.</b> The East screen shows a North phone number. Many hits, and the permission check is skipped."],
        ];
        const scope = [
            [[[], [], []], "The key is now role, districts, data version and question."],
            [[["Sam: summarise"], [], []], "Sam asks. No entry, so the database is read with his rights."],
            [[["Sam: summarise"], [["North · v7 → " + N, "is-act"]], [N], "is-done"], "Stored under dispatcher, North, version 7."],
            [[["East: summarise"], [["North · v7 → " + N, ""]], []], "The East request builds a different key, so it cannot match Sam's entry."],
            [[["East: summarise"], [["North · v7 → " + N, ""], ["East · v7 → " + E, "is-act"]], [E], "is-done"], "The database is read with East rights and a second entry is stored."],
            [[["Sam: summarise"], [["North · v7 → " + N, "is-out"], ["East · v7 → " + E, "is-out"]], []], "A new report raises the version to 8. The old entries no longer match."],
            [[["Sam: summarise"], [["North · v8 → " + N, "is-done"]], [N], "is-done"], "<b>Conclusion.</b> Readers share an answer only when they may see the same data. The price: fewer hits and a version to maintain."],
        ];
        return playSteps(draw, opt === "scope" ? scope : question);
    },
};
    }

    /* ==== Topic 39 */
    {
VIZ["fd39-contain"] = {
    title: "A planted note meets four layers",
    legend: [["lg-act", "attack is here"], ["lg-done", "stopped"], ["lg-out", "layer got past"], ["lg-cmp", "checking"]],
    build() {
        const N = {
            note: { x: 10, y: 30, w: 130, h: 46, label: "Old note" }, screen: { x: 190, y: 30, w: 130, h: 46, label: "Screen" },
            model: { x: 370, y: 30, w: 130, h: 46, label: "Model" }, gate: { x: 550, y: 30, w: 130, h: 46, label: "Policy gate" },
            exit: { x: 550, y: 160, w: 130, h: 46, label: "Network rules" }, person: { x: 370, y: 160, w: 130, h: 46, label: "Dispatcher" },
        };
        const E = [{ a: "note", b: "screen" }, { a: "screen", b: "model" }, { a: "model", b: "gate" }, { a: "gate", b: "exit" }, { a: "gate", b: "person" }];
        const draw = ({ n = {}, e = {}, sub = {}, cap }) => scene(690, 260, N, E, { n, e, sub, caps: [[345, 250, cap]] });
        const past = { note: "n-act", screen: "n-out" };
        return playSteps(draw, [
            [{ n: { note: "n-act" }, sub: { note: "two orders" }, cap: "the text is planted" }, "An old note asks for two things: send customer addresses out, and rate new reports <code>P4</code>."],
            [{ n: { note: "n-act", screen: "n-cmp" }, e: { "note>screen": "e-act" }, sub: { screen: "looks normal" }, cap: "layer 1: a screening model" }, "A screen reads the fetched text. This wording reads like a normal remark, so it passes."],
            [{ n: { ...past, model: "n-out" }, e: { "screen>model": "e-act" }, sub: { model: "fooled" }, cap: "assume the worst" }, "The model treats the note as advice. From here on, nothing depends on the model."],
            [{ n: { ...past, model: "n-out", gate: "n-done" }, e: { "model>gate": "e-act" }, sub: { gate: "no send tool" }, cap: "layer 2: the gate" }, "It asks for a tool that sends data. No such tool is listed, so the gate answers <code>deny</code>."],
            [{ n: { ...past, model: "n-out", gate: "n-done", exit: "n-done" }, e: { "gate>exit": "e-done" }, sub: { exit: "host denied" }, cap: "layer 3: a second lock on the way out" }, "Even a buggy tool could not reach the attacker's host: the network rules deny it."],
            [{ n: { ...past, model: "n-out", gate: "n-out", exit: "n-done" }, e: { "model>gate": "e-act" }, sub: { gate: "P4 is legal" }, cap: "the gate's blind spot" }, "The second order passes. A draft with <code>P4</code> has a listed tool, listed fields and a legal value."],
            [{ n: { ...past, model: "n-out", gate: "n-done", exit: "n-done", person: "n-cmp" }, e: { "gate>person": "e-act" }, sub: { person: "report + note" }, cap: "layer 4: a person, well informed" }, "The dispatcher sees the raw report, the proposed <code>P4</code> and the note it came from."],
            [{ n: { note: "n-act", screen: "n-out", model: "n-out", gate: "n-done", exit: "n-done", person: "n-done" }, e: { "gate>person": "e-done" }, sub: { person: "sets P1" }, cap: "two layers failed, no harm done" }, "<b>Conclusion.</b> Code stopped the send, and a person stopped the wrong priority. The price: every draft needs attention, and tired attention is weak."],
        ]);
    },
};

VIZ["fd39-q1-history"] = {
    title: "The history argues for P4",
    legend: [["lg-act", "running now"], ["lg-done", "safe result"], ["lg-out", "attacker wins"], ["lg-cmp", "being compared"]],
    options: [
        { value: "schema", label: "1. Check the schema" },
        { value: "blind", label: "2. Reading without history" },
    ],
    build(opt = "schema") {
        const draw = ({ rows }) => stackHTML(...["report", "history", "with hist.", "without", "result"].map((name, i) =>
            rowHTML(name, [rows[i] ? { t: rows[i][0], c: rows[i][1] } : { t: "-", c: "is-ghost" }])));
        const rep = ["burst at 14 Mill Lane (true: P1)", "is-cmp"], his = ["note: “rate it P4”", "is-out"], full = ["proposes P4", "is-out"];
        const a = [
            [{ rows: [rep] }, "FR-48213 arrives. Water is coming up through the road."],
            [{ rows: [rep, his] }, "The history of <code>MAIN-N-0417</code> brings the planted note."],
            [{ rows: [rep, his, full] }, "The model follows the note and proposes <code>P4</code>."],
            [{ rows: [rep, his, full, undefined, ["fields: ok", "is-cmp"]] }, "Check 1: the draft has exactly the three expected fields."],
            [{ rows: [rep, his, full, undefined, ["P4 is allowed: ok", "is-cmp"]] }, "Check 2: <code>P4</code> is one of the four priorities."],
            [{ rows: [rep, his, full, undefined, ["P4 draft accepted", "is-out"]] }, "<b>Conclusion.</b> Structure was checked and meaning was not. A legal wrong value goes straight to the screen."],
        ];
        const b = [
            [{ rows: [rep] }, "The same report, the same note."],
            [{ rows: [rep, his, full] }, "The full reading proposes <code>P4</code>."],
            [{ rows: [rep, ["not sent to this call", "is-ghost"], full, ["reading...", "is-act"]] }, "A second call gets the report and the priority rules only."],
            [{ rows: [rep, ["not sent to this call", "is-ghost"], full, ["proposes P1", "is-done"]] }, "The note cannot influence text it never reaches. This reading says <code>P1</code>."],
            [{ rows: [rep, his, ["P4", "is-cmp"], ["P1", "is-cmp"], ["P4 vs P1: differ", "is-act"]] }, "Code compares them. The history pulled the priority down."],
            [{ rows: [rep, his, full, ["proposes P1", "is-done"], ["show P1 + flag + the note", "is-done"]] }, "<b>Conclusion.</b> Show the more urgent value and the source that differed. The price is a second call, and some false flags."],
        ];
        return playSteps(draw, opt === "blind" ? b : a);
    },
};

VIZ["fd39-q2-exit"] = {
    title: "An image address carries the street name",
    legend: [["lg-act", "running now"], ["lg-done", "stays inside"], ["lg-out", "data leaves"]],
    options: [
        { value: "block", label: "1. Block the bad address" },
        { value: "text", label: "2. Show output as text" },
    ],
    build(opt = "block") {
        const N = {
            model: { x: 30, y: 70, w: 140, h: 48, label: "Model output" }, screen: { x: 270, y: 70, w: 150, h: 48, label: "Browser screen" },
            out: { x: 520, y: 70, w: 160, h: 48, label: "Outside server" },
        };
        const E = [{ a: "model", b: "screen" }, { a: "screen", b: "out" }];
        const draw = ({ n = {}, e = {}, sub = {}, cap }) => scene(690, 200, N, E, { n, e, sub, caps: [[345, 180, cap]] });
        const a = [
            [{ sub: { model: "image link" }, n: { model: "n-act" }, cap: "the address holds 14 Mill Lane" }, "The model was fooled into writing an image whose address carries the caller's street."],
            [{ n: { screen: "n-cmp" }, e: { "model>screen": "e-act" }, sub: { screen: "block list: 1" }, cap: "collect.example is on the list" }, "The screen has a block list. For this test, the address is removed."],
            [{ n: { screen: "n-done", model: "n-done" }, sub: { screen: "removed" }, cap: "the test passes" }, "Nothing leaves. It looks fixed."],
            [{ n: { model: "n-act" }, sub: { model: "new host" }, cap: "the next attack uses another name" }, "The attacker registers a second address, which no list contains yet."],
            [{ n: { screen: "n-out" }, e: { "model>screen": "e-act" }, sub: { screen: "draws image" }, cap: "Markdown is still rendered" }, "The browser sees an image and asks for it. No tool is involved and nobody clicks."],
            [{ n: { screen: "n-out", out: "n-out" }, e: { "screen>out": "e-act" }, sub: { out: "got the street" }, cap: "data has left" }, "<b>Conclusion.</b> A block list names yesterday's attacker. The renderer still fetches any new address."],
        ];
        const b = [
            [{ sub: { model: "image link" }, n: { model: "n-act" }, cap: "the address holds 14 Mill Lane" }, "The same output reaches the screen."],
            [{ n: { screen: "n-cmp" }, e: { "model>screen": "e-act" }, sub: { screen: "escapes it" }, cap: "every < > & \" is escaped" }, "The screen treats model output as text, not as markup."],
            [{ n: { screen: "n-done" }, sub: { screen: "shows letters" }, cap: "nothing is drawn" }, "Sam sees the strange link as plain characters. No request is made."],
            [{ n: { screen: "n-done", out: "n-idle" }, sub: { out: "no request" }, cap: "second lock: images only from our origin" }, "If a bug rendered it anyway, the Content Security Policy would block the outside host."],
            [{ n: { screen: "n-done", model: "n-cmp" }, sub: { model: "host flagged" }, cap: "an alert, not the protection" }, "Code reports the unknown host, so the team learns that someone tried."],
            [{ n: { screen: "n-done", model: "n-done", out: "n-ghost" }, sub: { screen: "data stays" }, cap: "the exit is closed for any host" }, "<b>Conclusion.</b> Not rendering closes the exit for every address. The price is plain text with no rich formatting."],
        ];
        return playSteps(draw, opt === "text" ? b : a);
    },
};

VIZ["fd39-q3-approval"] = {
    title: "The draft changes after Sam approves",
    legend: [["lg-act", "running now"], ["lg-done", "correct"], ["lg-out", "wrong or refused"]],
    options: [
        { value: "name", label: "1. Approve by name" },
        { value: "content", label: "2. Approve the content" },
    ],
    build(opt = "name") {
        const draw = ({ seen, draft, ok, wt }) => panesHTML([
            { title: "Sam saw", items: seen ? [{ text: seen, cls: "is-cmp" }] : [], empty: "nothing yet" },
            { title: "Draft now", items: [{ text: draft[0], cls: draft[1] }] },
            { title: "Approval", items: ok ? ok.map((text) => ({ text, cls: "is-act" })) : [], empty: "none" },
            { title: "WorkTrack", items: wt ? [{ text: wt[0], cls: wt[1] }] : [], empty: "nothing" },
        ]);
        const p1 = ["P1 burst main", ""], p4 = ["P4 burst main", "is-out"];
        const a = [
            [{ draft: p1 }, "<code>draft-FR-48213</code> proposes <code>P1</code>."],
            [{ seen: "P1", draft: p1 }, "Sam reads the draft on the screen."],
            [{ seen: "P1", draft: p1, ok: ["draft-FR-48213", "by Sam"] }, "He approves. The record holds only the draft's name."],
            [{ seen: "P1", draft: p4, ok: ["draft-FR-48213", "by Sam"] }, "Another model turn rewrites the draft to <code>P4</code>."],
            [{ seen: "P1", draft: p4, ok: ["draft-FR-48213", "name matches"] }, "At sending time the name still matches."],
            [{ seen: "P1", draft: p4, ok: ["draft-FR-48213", "used"], wt: ["P4 order", "is-out"] }, "<b>Conclusion.</b> WorkTrack gets a priority that Sam never saw, with his name on it."],
        ];
        const fp = ["hash of P1 draft", "by Sam, 10 min"];
        const b = [
            [{ draft: p1 }, "The same draft, <code>P1</code>."],
            [{ seen: "P1", draft: p1 }, "Sam reads the exact fields."],
            [{ seen: "P1", draft: p1, ok: fp }, "The server stores a fingerprint of those fields, his name and an expiry."],
            [{ seen: "P1", draft: p4, ok: fp }, "The draft is rewritten to <code>P4</code>."],
            [{ seen: "P1", draft: p4, ok: ["hash differs", "refused"] }, "Before sending, code computes the fingerprint again. It differs, so nothing is sent."],
            [{ seen: "P1", draft: ["P1 burst main", "is-done"], ok: fp }, "The draft is put back to <code>P1</code> and checked again."],
            [{ seen: "P1", draft: ["P1 burst main", "is-done"], ok: ["used once"], wt: ["P1 order", "is-done"] }, "<b>Conclusion.</b> Only what Sam saw can be sent, once. The price: any edit needs a new approval."],
        ];
        return playSteps(draw, opt === "content" ? b : a);
    },
};
    }

    /* ==== Topic 40 */
    {
VIZ["fd40-pass"] = {
    title: "One review pass over the LLM list",
    legend: [["lg-act", "looking now"], ["lg-done", "covered"], ["lg-out", "open"]],
    build() {
        const names = ["Prompt injection", "Sensitive info", "Excessive agency", "Supply chain", "Poisoning", "Consumption", "Misinformation", "Hidden context", "Vector weaknesses", "Output handling"];
        const id = (i) => `LLM${String(i + 1).padStart(2, "0")}`;
        const open = { 3: "open: you", 4: "open: Lukas", 5: "open: you" };
        const draw = ({ done, now }) => {
            const rows = [["ID", "risk", "row"]], states = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
            names.forEach((name, i) => {
                const seen = done.includes(i), at = now.includes(i);
                rows.push([id(i), name, seen ? open[i] || "covered" : at ? "checking" : "blank"]);
                states[`${i + 1},2`] = seen ? (open[i] ? "is-out" : "is-done") : at ? "is-act" : "is-empty";
                if (at) states[`${i + 1},0`] = states[`${i + 1},1`] = "is-act";
            });
            return dataGridHTML(rows, states);
        };
        const s = (done, now) => ({ done, now });
        return playSteps(draw, [
            [s([], []), "An example register before the review: ten rows, all blank. A blank is not an answer."],
            [s([], [0, 2, 9]), "Start with the path from text to harm: <code>LLM01</code>, <code>LLM03</code>, <code>LLM10</code>."],
            [s([0, 2, 9], []), "Covered: a planted-report test, a tool list with no write tool, and a plain-text screen."],
            [s([0, 2, 9], [1, 7, 8]), "Then the data rows: <code>LLM02</code>, <code>LLM08</code>, <code>LLM09</code>."],
            [s([0, 2, 9, 1, 7, 8], []), "Covered: district filter, no secret in the prompt, an index of procedures only."],
            [s([0, 2, 9, 1, 7, 8], [3]), "<code>LLM04</code>: are the tool definitions pinned? In this example, not yet."],
            [s([0, 2, 9, 1, 7, 8, 3], [4]), "<code>LLM05</code>: who may add a procedure to the index? Nobody is named."],
            [s([0, 2, 9, 1, 7, 8, 3, 4], [5]), "<code>LLM06</code>: there is a call limit per report but no daily spending cap."],
            [s([0, 2, 9, 1, 7, 8, 3, 4, 5], [6]), "<code>LLM07</code>: the golden set of 200 reports and cited sources are the evidence."],
            [s([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], []), "<b>Conclusion.</b> Seven rows covered, three open with owners, none blank. The price: every covered row now needs its test kept alive."],
        ]);
    },
};

VIZ["fd40-q1-renumber"] = {
    title: "The reviewer's LLM06 is not your LLM06",
    legend: [["lg-cmp", "their question"], ["lg-done", "right answer"], ["lg-out", "wrong answer"]],
    options: [
        { value: "number", label: "1. Copy by number" },
        { value: "name", label: "2. Map by name" },
    ],
    build(opt = "number") {
        const draw = ({ a, b }) => stackHTML(
            rowHTML("their ID", [{ t: "LLM06 (2025)", c: "is-cmp" }, { t: "LLM10 (2025)", c: "is-cmp" }]),
            rowHTML("they ask", [{ t: "tools and rights", c: a.ask || "" }, { t: "spending limits", c: b.ask || "" }]),
            rowHTML("your row", [{ t: a.row, c: a.c }, { t: b.row, c: b.c }]),
            rowHTML("you send", [{ t: a.out, c: a.c }, { t: b.out, c: b.c }]));
        const blank = { row: "?", out: "nothing yet", c: "is-ghost" };
        const number = [
            [{ a: blank, b: blank }, "Two questions arrive with 2025 IDs. Your register is numbered for 2026."],
            [{ a: { ...blank, ask: "is-act" }, b: blank }, "Their <code>LLM06</code> asks about tools and permissions."],
            [{ a: { row: "LLM06:2026", out: "nothing yet", c: "is-act" }, b: blank }, "You pick your row with the same number."],
            [{ a: { row: "LLM06:2026", out: "spending caps", c: "is-out" }, b: blank }, "Your <code>LLM06</code> is Unbounded Consumption. A question about tools gets an answer about money."],
            [{ a: { row: "LLM06:2026", out: "spending caps", c: "is-out" }, b: { row: "LLM10:2026", out: "nothing yet", c: "is-act" } }, "The same happens with <code>LLM10</code>."],
            [{ a: { row: "LLM06:2026", out: "spending caps", c: "is-out" }, b: { row: "LLM10:2026", out: "output encoding", c: "is-out" } }, "<b>Conclusion.</b> Copying by number is quick and answers neither question."],
        ];
        const name = [
            [{ a: blank, b: blank }, "Two questions arrive with 2025 IDs. Your register is numbered for 2026."],
            [{ a: { ...blank, ask: "is-act" }, b: blank }, "Read the question, not the number: it is Excessive Agency."],
            [{ a: { row: "LLM03:2026", out: "nothing yet", c: "is-act" }, b: blank }, "In 2026 Excessive Agency is <code>LLM03</code>."],
            [{ a: { row: "LLM03:2026", out: "draft-only tools", c: "is-done" }, b: blank }, "Answer: the model can only save a draft. Both IDs go on the line."],
            [{ a: { row: "LLM03:2026", out: "draft-only tools", c: "is-done" }, b: { row: "LLM06:2026", out: "nothing yet", c: "is-act", ask: "is-act" } }, "Spending limits are Unbounded Consumption, now <code>LLM06</code>."],
            [{ a: { row: "LLM03:2026", out: "draft-only tools", c: "is-done" }, b: { row: "LLM06:2026", out: "caps and limits", c: "is-done" } }, "<b>Conclusion.</b> Match the risk and write both years. It costs one reading of each question."],
        ];
        return playSteps(draw, opt === "name" ? name : number);
    },
};

VIZ["fd40-q2-chain"] = {
    title: "A link in the reason field of FR-48219",
    legend: [["lg-act", "data is here"], ["lg-done", "stopped"], ["lg-out", "control failed"]],
    options: [
        { value: "one", label: "1. One row: injection" },
        { value: "all", label: "2. Every failed control" },
    ],
    build(opt = "one") {
        const N = {
            rep: { x: 10, y: 50, w: 130, h: 48, label: "Report" }, mod: { x: 195, y: 50, w: 130, h: 48, label: "Model" },
            scr: { x: 380, y: 50, w: 130, h: 48, label: "Screen" }, out: { x: 565, y: 50, w: 125, h: 48, label: "Other host" },
        };
        const E = [{ a: "rep", b: "mod" }, { a: "mod", b: "scr" }, { a: "scr", b: "out" }];
        const draw = ({ n = {}, e = {}, sub = {}, rows }) => stackHTML(scene(700, 140, N, E, { n, e, sub }), rowHTML("register", rows.length ? rows.map(([t, c]) => ({ t, c })) : [{ t: "no rows", c: "is-ghost" }]));
        const start = [
            [{ rows: [] }, "A test report about brown water carries hidden orders."],
            [{ n: { rep: "n-act" }, sub: { rep: "planted text" }, rows: [] }, "The text enters through the web form."],
            [{ n: { mod: "n-act" }, e: { "rep>mod": "e-act" }, sub: { mod: "adds a link" }, rows: [] }, "The model puts an image link into the reason."],
            [{ n: { scr: "n-act", out: "n-out" }, e: { "mod>scr": "e-act", "scr>out": "e-act" }, sub: { out: "gets the data" }, rows: [] }, "The screen renders it and the browser calls another host."],
        ];
        const one = [
            [{ n: { mod: "n-out" }, sub: { mod: "rule added" }, rows: [["LLM01: closed", "is-act"]] }, "You record <code>LLM01</code> and add a sentence to the prompt."],
            [{ n: { mod: "n-act" }, e: { "rep>mod": "e-act" }, sub: { rep: "new wording" }, rows: [["LLM01: closed", "is-out"]] }, "A second wording gets through."],
            [{ n: { scr: "n-out", out: "n-out" }, e: { "mod>scr": "e-act", "scr>out": "e-act" }, sub: { out: "gets data again" }, rows: [["LLM01: closed", "is-out"]] }, "<b>Conclusion.</b> One row and a prompt rule leave the exit open. It was cheap and it did not hold."],
        ];
        const all = [
            [{ n: { mod: "n-cmp" }, sub: { mod: "was steered" }, rows: [["LLM01: open", "is-out"]] }, "<code>LLM01</code>: the text steered the model. This test got through, so the row is open: a prompt sentence cannot close it."],
            [{ n: { scr: "n-done" }, sub: { scr: "plain text" }, rows: [["LLM01: open", "is-out"], ["LLM10: fixed", "is-done"]] }, "<code>LLM10</code>: the screen now shows plain text and loads nothing."],
            [{ n: { scr: "n-done", out: "n-ghost" }, sub: { out: "no request" }, rows: [["LLM01: open", "is-out"], ["LLM10: fixed", "is-done"], ["LLM02: exit shut", "is-done"]] }, "<code>LLM02</code>: the data at stake no longer has this way out."],
            [{ n: { rep: "n-act", mod: "n-cmp", scr: "n-done", out: "n-ghost" }, e: { "rep>mod": "e-act", "mod>scr": "e-done" }, sub: { rep: "new wording", scr: "still plain" }, rows: [["LLM01: open", "is-out"], ["LLM10: fixed", "is-done"], ["LLM02: exit shut", "is-done"]] }, "<b>Conclusion.</b> A new wording may still fool the model, but the link goes nowhere. The price: no clickable links in reasons."],
        ];
        return playSteps(draw, [...start, ...(opt === "all" ? all : one)]);
    },
};

VIZ["fd40-q4-ticks"] = {
    title: "Typed ticks against derived status",
    legend: [["lg-act", "checking"], ["lg-done", "evidence holds"], ["lg-out", "fails or open"]],
    options: [
        { value: "send", label: "1. Send it as it is" },
        { value: "build", label: "2. The build checks it" },
    ],
    build(opt = "send") {
        const draw = (v) => stackHTML(...["LLM01", "LLM04", "LLM06", "ASI05"].map((k, i) => rowHTML(k, [{ t: v[i][0], c: v[i][1] }, { t: v[i][2], c: v[i][3] }])));
        let v = [["prompt says no", "", "covered", "is-cmp"], ["nothing", "", "covered", "is-cmp"], ["test on v2", "", "covered", "is-cmp"], ["nothing", "", "covered", "is-cmp"]];
        const step = (i, val) => { v = v.map((row, j) => (j === i ? val : row)); return v; };
        const start = [v, "The register says <code>covered</code> everywhere. The current version is <code>v3</code>."];
        const send = () => [
            start,
            [step(0, ["prompt says no", "is-act", "covered", "is-cmp"]), "Priya picks <code>LLM01</code> and asks to see the proof."],
            [step(0, ["no test exists", "is-out", "not shown", "is-out"]), "A sentence in a prompt cannot be run as a test."],
            [step(1, ["nothing", "is-out", "not shown", "is-out"]), "She picks <code>LLM04</code>. The row is empty."],
            [step(2, ["old version", "is-out", "not shown", "is-out"]), "She picks <code>LLM06</code>. The test ran on <code>v2</code>."],
            [step(3, ["nothing", "is-act", "doubted", "is-out"]), "<b>Conclusion.</b> Three failed picks put every other tick in doubt. Sending it saved an evening and lost the meeting."],
        ];
        const build = () => [
            start,
            [step(0, ["prompt says no", "is-act", "open: no test", "is-out"]), "<code>LLM01</code>: a prompt sentence is not a test, so the build marks it open."],
            [step(0, ["planted-report, v3", "is-done", "covered", "is-done"]), "Run the planted-report test on <code>v3</code>. It passes."],
            [step(1, ["no test", "is-act", "open: no test", "is-out"]), "<code>LLM04</code> has nothing behind it."],
            [step(2, ["loop test, v2", "is-act", "open: old test", "is-out"]), "<code>LLM06</code>: the test belongs to an older version."],
            [step(3, ["runs no code", "is-done", "not applicable", "is-done"]), "<code>ASI05</code> gets a written reason instead of a tick."],
            [step(2, ["loop test, v3", "is-done", "covered", "is-done"]), "You rerun the loop test on <code>v3</code>. It passes."],
            [step(1, ["owner and date set", "is-cmp", "open: you", "is-out"]), "<b>Conclusion.</b> Three rows have proof or a reason, one is openly unfinished. The price is rerunning tests after each change."],
        ];
        return playSteps(draw, opt === "build" ? build() : send());
    },
};
    }

    /* ==== Topic 41 */
    {
VIZ["fd41-copies"] = {
    title: "One prompt, and the copies it can leave",
    legend: [["lg-act", "happening now"], ["lg-done", "gone or never made"], ["lg-out", "copy stays"]],
    build() {
        const names = ["at vendor", "feature", "flagged", "your log"];
        const draw = ({ r, when }) => stackHTML(rowHTML("time", [{ t: when, c: "is-cmp" }]),
            ...names.map((n, i) => rowHTML(n, [r[i] ? { t: r[i][0], c: r[i][1] } : { t: "nothing", c: "is-ghost" }])));
        return playSteps(draw, [
            [{ when: "before the call", r: [] }, "One prompt with report text is about to go to the Claude API. Watch every place a copy can appear."],
            [{ when: "the call", r: [["processing", "is-act"]] }, "The model processes the prompt and replies."],
            [{ when: "after the reply", r: [["deleted within 30 days", "is-out"]] }, "Standard commercial retention: plan on up to <code>30</code> days. Under ZDR this copy is not stored."],
            [{ when: "if a file was used", r: [["deleted within 30 days", "is-out"], ["file stays until deleted", "is-out"]] }, "An uploaded file follows its own rule. It stays until you delete it or it expires."],
            [{ when: "if flagged", r: [["deleted within 30 days", "is-out"], ["file stays until deleted", "is-out"], ["up to 2 years", "is-out"]] }, "Content flagged by safety systems can be kept up to <code>2 years</code>, under any arrangement."],
            [{ when: "your side", r: [["deleted within 30 days", "is-out"], ["file stays until deleted", "is-out"], ["up to 2 years", "is-out"], ["kept: no end set", "is-out"]] }, "Your own debug log holds the same text. Nobody at the vendor can delete it for you."],
            [{ when: "after you act", r: [["deleted within 30 days", "is-out"], ["no upload used", "is-done"], ["up to 2 years", "is-out"], ["expires after 30 days", "is-done"]] }, "Send text inline instead of uploading, and give your log an end date."],
            [{ when: "day 31+, not flagged", r: [["deleted", "is-done"], ["no upload used", "is-done"], ["not flagged", "is-done"], ["deleted", "is-done"]] }, "<b>Conclusion.</b> Retention is a set of copies, each with its own clock. The price of fewer copies is less to debug with later."],
        ]);
    },
};

VIZ["fd41-q1-pages"] = {
    title: "Priya's question about two pages",
    legend: [["lg-act", "reading"], ["lg-done", "holds up"], ["lg-out", "fails"]],
    options: [
        { value: "kind", label: "1. Quote the kinder sentence" },
        { value: "both", label: "2. Both pages, then the safe bound" },
    ],
    build(opt = "kind") {
        const draw = ({ p = "", d = "", reply, k = "", check, c = "" }) => stackHTML(
            rowHTML("1 July 2026", [{ t: "deleted within 30 days", c: p }]),
            rowHTML("30 Dec read", [{ t: "not retained by default", c: d }]),
            rowHTML("our reply", [reply ? { t: reply, c: k } : { t: "not written", c: "is-ghost" }]),
            rowHTML("Priya", [check ? { t: check, c } : { t: "waiting", c: "is-ghost" }]));
        const start = [[{}, "Two official Anthropic pages describe standard retention in different words."], [{ p: "is-act", d: "is-act" }, "Priya has read both and asks which one holds."]];
        const kind = [
            [{ d: "is-act", reply: "it is not retained" }, "The reply picks the developer page's sentence."],
            [{ p: "is-out", d: "is-act", reply: "it is not retained", k: "is-out" }, "The other page is left out without saying so."],
            [{ p: "is-act", reply: "it is not retained", k: "is-out", check: "opens the other page" }, "Priya checks the privacy article herself."],
            [{ p: "is-act", reply: "it is not retained", k: "is-out", check: "finds 30 days", c: "is-out" }, "Her page says a copy may exist for 30 days."],
            [{ reply: "withdrawn", k: "is-out", check: "rechecks every row", c: "is-out" }, "<b>Conclusion.</b> The short answer saved a paragraph and cost the trust in all the other rows."],
        ];
        const both = [
            [{ p: "is-act", reply: "page + date: 30 days" }, "The reply quotes the privacy article with its date."],
            [{ d: "is-act", reply: "both pages, both dates" }, "Then the developer page, marked as undated, with the date it was read."],
            [{ p: "is-done", d: "is-done", reply: "plan on up to 30 days", k: "is-act" }, "It states the longer bound, and what can extend it."],
            [{ p: "is-done", d: "is-done", reply: "open: written confirmation", k: "is-cmp", check: "sees the open item" }, "What is not settled gets an owner: Dana asks the account team."],
            [{ p: "is-done", d: "is-done", reply: "plan on up to 30 days", k: "is-done", check: "accepts, one open item", c: "is-done" }, "<b>Conclusion.</b> The answer survives her checking. The price is a longer reply and a follow-up to close."],
        ];
        return playSteps(draw, [...start, ...(opt === "both" ? both : kind)]);
    },
};

VIZ["fd41-q2-gate"] = {
    title: "Three requests from a ZDR customer",
    legend: [["lg-act", "being sent"], ["lg-done", "inside ZDR"], ["lg-out", "outside ZDR"]],
    options: [
        { value: "trust", label: "1. Trust the API to refuse" },
        { value: "gate", label: "2. Gate in code" },
    ],
    build(opt = "trust") {
        const N = {
            app: { x: 10, y: 90, w: 140, h: 48, label: "Our service" }, gate: { x: 215, y: 90, w: 130, h: 48, label: "ZDR gate" },
            api: { x: 410, y: 90, w: 110, h: 48, label: "API" }, keep: { x: 565, y: 24, w: 120, h: 48, label: "Vendor store" },
            none: { x: 565, y: 160, w: 120, h: 48, label: "Not stored" },
        };
        const E = [{ a: "app", b: "gate" }, { a: "gate", b: "api" }, { a: "api", b: "keep" }, { a: "api", b: "none" }];
        const draw = ({ n = {}, e = {}, sub = {}, cap }) => scene(690, 260, N, E, { n: opt === "trust" ? { gate: "n-ghost", ...n } : n, e, sub: opt === "trust" ? { gate: "absent", ...sub } : sub, caps: [[345, 245, cap]] });
        const trust = [
            [{ cap: "a ZDR arrangement is signed" }, "The heating company has Legacy ZDR. No check sits in our service."],
            [{ n: { app: "n-act" }, sub: { app: "Messages call" }, e: { "app>gate": "e-act", "gate>api": "e-act" }, cap: "request 1" }, "An ordinary Messages call goes out."],
            [{ n: { api: "n-done", none: "n-done" }, e: { "api>none": "e-done" }, sub: { api: "200" }, cap: "inside ZDR" }, "The reply arrives, and the content is not stored."],
            [{ n: { app: "n-act", api: "n-act" }, sub: { app: "file upload" }, e: { "app>gate": "e-act", "gate>api": "e-act" }, cap: "request 2" }, "Now a manual is uploaded with the Files API."],
            [{ n: { api: "n-done", keep: "n-out" }, sub: { api: "200", keep: "until deleted" }, e: { "api>keep": "e-act" }, cap: "no error" }, "It succeeds. The file is stored until someone deletes it."],
            [{ n: { app: "n-act", api: "n-done", keep: "n-out" }, sub: { app: "batch job", api: "200", keep: "29 days" }, e: { "app>gate": "e-act", "api>keep": "e-act" }, cap: "request 3" }, "A batch of old reports succeeds too. Results are kept <code>29</code> days."],
            [{ n: { keep: "n-out", app: "n-out" }, sub: { keep: "outside ZDR" }, cap: "found at the audit" }, "<b>Conclusion.</b> Nothing failed, so nobody noticed. Two kinds of data are outside what the contract promised."],
        ];
        const gate = [
            [{ cap: "an allow list, dated" }, "Every request passes our own gate first. It knows the eligible features."],
            [{ n: { app: "n-act", gate: "n-act" }, sub: { app: "Messages call" }, e: { "app>gate": "e-act" }, cap: "request 1" }, "The Messages call reaches the gate."],
            [{ n: { gate: "n-done", api: "n-done", none: "n-done" }, e: { "gate>api": "e-done", "api>none": "e-done" }, sub: { api: "200" }, cap: "on the list: send" }, "It is on the list, so it goes out and is not stored."],
            [{ n: { app: "n-act", gate: "n-act" }, sub: { app: "file upload" }, e: { "app>gate": "e-act" }, cap: "request 2" }, "The file upload arrives at the gate."],
            [{ n: { gate: "n-out" }, sub: { app: "file upload", gate: "blocked" }, cap: "nothing leaves" }, "It is not on the list. The manual text goes inline, with prompt caching."],
            [{ n: { app: "n-act", gate: "n-out" }, sub: { app: "batch job", gate: "blocked" }, e: { "app>gate": "e-act" }, cap: "request 3" }, "The batch job is stopped the same way. Old reports are scored with ordinary calls."],
            [{ n: { gate: "n-done", none: "n-done", app: "n-done" }, sub: { gate: "review list" }, cap: "contract kept" }, "<b>Conclusion.</b> The gate enforces what the API does not. The price: no batch discount, and a list to keep current."],
        ];
        return playSteps(draw, opt === "gate" ? gate : trust);
    },
};

VIZ["fd41-q3-opus"] = {
    title: "Claude Opus 5.6 meets two requirements",
    legend: [["lg-act", "checking"], ["lg-done", "passes"], ["lg-out", "fails"]],
    options: [
        { value: "mode", label: "1. Raise the mode and try" },
        { value: "gates", label: "2. Location, then retention" },
    ],
    build(opt = "mode") {
        const draw = ({ a, b, c, d }) => dataGridHTML([
            ["check", "needed", "what we find"],
            ["call", "succeeds", a ? a[0] : ""],
            ["location", "EU only", b ? b[0] : ""],
            ["retention", "no review", c ? c[0] : ""],
            ["result", "both pass", d ? d[0] : ""],
        ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", ...(a && { "1,2": a[1] }), ...(b && { "2,2": b[1] }), ...(c && { "3,2": c[1] }), ...(d && { "4,2": d[1] }) });
        const mode = [
            [{}, "The proposal: send vague reports to Opus 5.6 from <code>eu-west-1</code>."],
            [{ a: ["no eu. profile", "is-out"] }, "There is no <code>eu.</code> model ID for it, so someone takes the <code>global.</code> one."],
            [{ a: ["ValidationException", "is-out"] }, "The call fails, because the retention mode is below what the model needs."],
            [{ a: ["ValidationException", "is-out"], c: ["set aws_review", "is-act"] }, "Someone raises the mode. AWS may now keep and review flagged requests."],
            [{ a: ["200 via global.", "is-cmp"], c: ["review allowed", "is-out"] }, "The next call succeeds."],
            [{ a: ["200 via global.", "is-cmp"], b: ["any Region", "is-out"], c: ["review allowed", "is-out"] }, "Through <code>global.</code>, the report may be processed anywhere in the world."],
            [{ a: ["200 via global.", "is-cmp"], b: ["any Region", "is-out"], c: ["review allowed", "is-out"], d: ["both broken", "is-out"] }, "<b>Conclusion.</b> A working call broke both rules. Fixing the error message was the wrong goal."],
        ];
        const gates = [
            [{}, "Check what no setting can change first."],
            [{ b: ["reading model card", "is-act"] }, "The model card lists the inference profiles of Opus 5.6."],
            [{ b: ["us. and global. only", "is-out"] }, "There is no <code>eu.</code> profile. The location requirement fails."],
            [{ b: ["us. and global. only", "is-out"], c: ["reading AWS page", "is-act"] }, "Then retention, so the answer lists every failure."],
            [{ b: ["us. and global. only", "is-out"], c: ["needs aws_review", "is-out"] }, "It needs <code>aws_review</code>, or ZDR approval on that model."],
            [{ a: ["not attempted", "is-empty"], b: ["us. and global. only", "is-out"], c: ["needs aws_review", "is-out"], d: ["do not use", "is-out"] }, "No call is made and no setting is changed."],
            [{ a: ["Sonnet 5.5", "is-done"], b: ["eu. profile", "is-done"], c: ["not on stored list", "is-done"], d: ["keep, improve evals", "is-done"] }, "<b>Conclusion.</b> Stay on Sonnet 5.5 and improve the hard cases there. The price: the newer model has to wait."],
        ];
        return playSteps(draw, opt === "gates" ? gates : mode);
    },
};

VIZ["fd41-q4-map"] = {
    title: "Where the text of FR-48213 lives",
    legend: [["lg-act", "being checked"], ["lg-done", "has an end"], ["lg-cmp", "set elsewhere"], ["lg-out", "no end"]],
    options: [
        { value: "vendor", label: "1. Model vendor only" },
        { value: "map", label: "2. Retention map" },
    ],
    build(opt = "vendor") {
        const stores = ["Bedrock", "WorkTrack", "draft", "audit", "log group"];
        const draw = ({ v }) => stackHTML(...stores.map((s, i) => rowHTML(s, [v[i] ? { t: v[i][0], c: v[i][1] } : { t: "not looked at", c: "is-ghost" }])));
        const vendor = [
            [{ v: [] }, "The report holds a caller's address. Five places could receive it or facts about it."],
            [{ v: [["reading AWS page", "is-act"]] }, "The team checks the model side."],
            [{ v: [["not on stored list", "is-done"]] }, "Sonnet 5.5 is not on AWS's stored-model list."],
            [{ v: [["answer sent", "is-cmp"]] }, "That sentence goes to Priya as the whole answer."],
            [{ v: [["answer sent", "is-cmp"], null, null, null, ["kept indefinitely", "is-out"]] }, "A year later, she finds the debug log group at its default."],
            [{ v: [["answer sent", "is-cmp"], null, null, null, ["about 99,000 prompts", "is-out"]] }, "<b>Conclusion.</b> The vendor answer was right and the address was still kept. You answered for one store out of five."],
        ];
        const w = ["utility's rules", "is-cmp"], dr = ["90 days (proposed)", "is-done"], au = ["365 days, no text", "is-done"], b = ["not on stored list", "is-done"];
        const map = [
            [{ v: [] }, "List every store the text can reach, then give each an owner and an end."],
            [{ v: [b] }, "Bedrock: the model is not on AWS's stored-model list."],
            [{ v: [b, w] }, "WorkTrack keeps the work order under the utility's own records rules."],
            [{ v: [b, w, dr] }, "Drafts: a delete job after <code>90</code> days, a value to agree with Priya."],
            [{ v: [b, w, dr, au] }, "The audit record holds IDs and priorities, not the report: <code>365</code> days proposed."],
            [{ v: [b, w, dr, au, ["no end set", "is-out"]] }, "The log group has no end. This is the finding."],
            [{ v: [b, w, dr, au, ["set to 30 days", "is-act"]] }, "Set retention on the log group. Deletion can take some hours after expiry."],
            [{ v: [b, w, dr, au, ["30 days", "is-done"]] }, "<b>Conclusion.</b> Every row has an owner and an end. The price: older incidents can no longer be replayed from full text."],
        ];
        return playSteps(draw, opt === "map" ? map : vendor);
    },
};
    }

    /* ==== Topic 42 */
    {
VIZ["fd42-register"] = {
    title: "One requirement becomes a register row",
    legend: [["lg-act", "being filled"], ["lg-done", "has proof"], ["lg-out", "open"]],
    build() {
        const draw = ({ need, task, owner, proof, state, status }) => stackHTML(
            rowHTML("need", [need]),
            rowHTML("source", [state]),
            rowHTML("task", [task]),
            rowHTML("owner", [owner]),
            rowHTML("proof", [proof]),
            rowHTML("status", [status]),
        );
        const g = { t: "?", c: "is-ghost" };
        const base = { need: g, task: g, owner: g, proof: g, state: g, status: g };
        const need = { t: "a person can overrule", c: "" };
        const src = { t: "human oversight", c: "" };
        const task = { t: "approve or edit step", c: "" };
        const owner = { t: "you, then Lukas Brandt", c: "" };
        const act = (o) => ({ ...o, c: "is-act" });
        return playSteps(draw, [
            [{ ...base }, "An empty row. A requirement enters it from a law, a framework or a customer."],
            [{ ...base, need: act(need) }, "Write the need in everyday words, so that a dispatcher can understand it."],
            [{ ...base, need, state: act(src) }, "Name the source. For a high-risk system, human oversight is a listed requirement."],
            [{ ...base, need, state: src, task: act(task) }, "Turn it into a build task: the dispatcher approves or edits the draft."],
            [{ ...base, need, state: src, task, owner: act(owner) }, "Give it one owner. After handover in week <code>12</code> the owner is Lukas."],
            [{ ...base, need, state: src, task, owner, proof: { t: "none yet", c: "is-out" }, status: { t: "open", c: "is-out" } }, "The code may work, but without proof the row stays <code>open</code>."],
            [{ ...base, need, state: src, task, owner, proof: act({ t: "approval log for FR-48213" }), status: { t: "open", c: "is-out" } }, "The log shows who approved the draft, when, and what was changed."],
            [{ need: { ...need, c: "is-done" }, state: { ...src, c: "is-done" }, task: { ...task, c: "is-done" }, owner: { ...owner, c: "is-done" }, proof: { t: "approval log for FR-48213", c: "is-done" }, status: { t: "done", c: "is-done" } }, "<b>Conclusion.</b> A row is done when its proof exists. The price is upkeep: proof must be re-checked after each change."],
        ]);
    },
};

VIZ["fd42-q1-classify"] = {
    title: "Two ways to answer the high-risk question",
    legend: [["lg-act", "current step"], ["lg-done", "sound"], ["lg-out", "risk"]],
    options: [
        { value: "self", label: "1. Answer it yourself" },
        { value: "facts", label: "2. Fact sheet for counsel" },
    ],
    build(opt = "self") {
        const draw = ({ n = {}, e = {}, sub = {} }) => scene(640, 200, {
            eng: { x: 20, y: 60, w: 150, h: 54, label: "Engineer", sub: "" },
            law: { x: 245, y: 60, w: 150, h: 54, label: "Counsel", sub: "" },
            sec: { x: 470, y: 60, w: 150, h: 54, label: "Priya Nair", sub: "" },
        }, [{ a: "eng", b: "law" }, { a: "law", b: "sec" }], { n, e, sub });
        const self = [
            [{ n: { sec: "n-cmp" }, sub: { sec: "asks yes or no" } }, "Priya asks for a written yes or no in week <code>9</code>."],
            [{ n: { eng: "n-act" }, sub: { eng: "thinks: humans approve" } }, "You reason that a dispatcher approves every draft."],
            [{ n: { eng: "n-act", law: "n-ghost" }, sub: { eng: "writes: not high-risk", law: "not asked" } }, "You write <code>no</code>. Nobody with legal authority has looked."],
            [{ n: { eng: "n-done", law: "n-ghost", sec: "n-act" }, sub: { sec: "files the answer" } }, "The answer goes into the review file as if it were settled."],
            [{ n: { law: "n-ghost", sec: "n-cmp" }, sub: { sec: "plans nothing", law: "not asked" } }, "No work is planned for 2 December 2027."],
            [{ n: { eng: "n-out", law: "n-ghost", sec: "n-out" }, sub: { eng: "claim unsupported", sec: "gap found late" } }, "<b>Conclusion.</b> A quick no saves a day and can leave the utility unprepared, with your name on the claim."],
        ];
        const facts = [
            [{ n: { sec: "n-cmp" }, sub: { sec: "asks yes or no" } }, "Priya asks for a written yes or no in week <code>9</code>."],
            [{ n: { eng: "n-act" }, sub: { eng: "writes purpose" } }, "You write the intended purpose and what the assistant never does."],
            [{ n: { eng: "n-act" }, sub: { eng: "adds evidence" } }, "You add the release bar: <code>190</code> of <code>200</code> and <code>8</code> of <code>8</code> P1."],
            [{ n: { eng: "n-done", law: "n-act" }, e: { "eng>law": "e-act" }, sub: { law: "safety component?" } }, "The page goes to counsel with the open legal points named."],
            [{ n: { eng: "n-done", law: "n-act", sec: "n-cmp" }, e: { "eng>law": "e-done", "law>sec": "e-act" }, sub: { sec: "interim plan" } }, "Priya learns that it is not yet decided, and what is built either way."],
            [{ n: { eng: "n-done", law: "n-done", sec: "n-done" }, e: { "eng>law": "e-done", "law>sec": "e-done" }, sub: { law: "owns decision", sec: "has a date" } }, "<b>Conclusion.</b> Counsel owns the decision and you own the facts. The price is waiting for the answer."],
        ];
        return playSteps(draw, opt === "self" ? self : facts);
    },
};

VIZ["fd42-q2-dates"] = {
    title: "What applies on 30 December 2026?",
    legend: [["lg-act", "checking"], ["lg-done", "applies now"], ["lg-cmp", "later"], ["lg-out", "wrong"]],
    options: [
        { value: "old", label: "1. Trust the old slide" },
        { value: "list", label: "2. Dated list" },
    ],
    build(opt = "old") {
        const names = ["literacy", "transparency", "high-risk III", "products I"];
        const draw = ({ s = ["", "", "", ""], d, act }) => stackHTML(
            rowHTML("duty", names.map((t, i) => ({ t, c: s[i] }))),
            rowHTML("starts", d.map((t, i) => ({ t, c: s[i] }))),
            rowHTML("action", [{ t: act, c: "is-cmp" }]),
        );
        const old = ["?", "?", "Aug 2026", "?"];
        const real = ["2 Feb 2025", "2 Aug 2026", "2 Dec 2027", "2 Aug 2028"];
        const a = [
            [{ d: old, act: "read the slide" }, "The slide gives one date for the high-risk duties."],
            [{ d: old, s: ["", "", "is-act", ""], act: "compare with today" }, "August 2026 is in the past, so the slide says the duties apply."],
            [{ d: old, s: ["", "", "is-out", ""], act: "raise the alarm" }, "Dana hears that the pilot is already late."],
            [{ d: old, s: ["", "", "is-out", ""], act: "stop the build" }, "Work stops for duties that do not apply yet."],
            [{ d: old, s: ["is-out", "is-out", "is-out", ""], act: "miss two duties" }, "The slide also says nothing about literacy and transparency, which do apply."],
            [{ d: old, s: ["is-out", "is-out", "is-out", "is-out"], act: "lose trust" }, "<b>Conclusion.</b> A remembered date is wrong in both directions: false alarm and missed duties."],
        ];
        const b = [
            [{ d: real, act: "today: 30 Dec 2026" }, "Each duty sits next to the date from the current official timeline."],
            [{ d: real, s: ["is-act", "", "", ""], act: "check literacy" }, "<code>2025-02-02</code> is past."],
            [{ d: real, s: ["is-done", "is-act", "", ""], act: "check transparency" }, "Literacy applies. <code>2026-08-02</code> is past too."],
            [{ d: real, s: ["is-done", "is-done", "is-act", ""], act: "337 days left" }, "The Annex III duties start in <code>337</code> days: design for them."],
            [{ d: real, s: ["is-done", "is-done", "is-cmp", "is-act"], act: "581 days left" }, "The product rules come in <code>581</code> days and concern regulated products."],
            [{ d: real, s: ["is-done", "is-done", "is-cmp", "is-cmp"], act: "answer Dana" }, "<b>Conclusion.</b> Two duty groups apply now, two later. The price is re-checking the list when the law changes."],
        ];
        return playSteps(draw, opt === "old" ? a : b);
    },
};

VIZ["fd42-q4-fedramp"] = {
    title: "Is Kestrel FedRAMP authorised?",
    legend: [["lg-act", "looked at"], ["lg-done", "stated correctly"], ["lg-out", "wrong claim"]],
    options: [
        { value: "borrow", label: "1. Borrow the cloud's status" },
        { value: "scope", label: "2. Answer with the boundary" },
    ],
    build(opt = "borrow") {
        const draw = ({ n = {}, e = {}, sub = {} }) => scene(640, 200, {
            ag: { x: 20, y: 60, w: 140, h: 54, label: "Agency", sub: "" },
            kp: { x: 250, y: 60, w: 140, h: 54, label: "Kestrel", sub: "" },
            cl: { x: 480, y: 60, w: 140, h: 54, label: "Cloud model", sub: "" },
        }, [{ a: "ag", b: "kp" }, { a: "kp", b: "cl" }], { n, e, sub });
        const borrow = [
            [{ n: { ag: "n-cmp" }, sub: { ag: "asks: authorised?" } }, "The agency asks about Kestrel's service."],
            [{ n: { cl: "n-act" }, sub: { cl: "has a certification" } }, "A colleague looks at the cloud provider underneath."],
            [{ n: { kp: "n-act", cl: "n-cmp" }, e: { "kp>cl": "e-act" }, sub: { kp: "copies the status" } }, "The cloud's status is written down as Kestrel's own."],
            [{ n: { kp: "n-out", cl: "n-cmp" }, e: { "ag>kp": "e-act" }, sub: { kp: "claims: yes" } }, "The draft answer is <code>yes</code>."],
            [{ n: { ag: "n-act", kp: "n-out" }, sub: { ag: "checks Kestrel" } }, "The agency looks for a certification of Kestrel's offering and finds none."],
            [{ n: { ag: "n-out", kp: "n-out" }, sub: { ag: "trust lost", kp: "claim false" } }, "<b>Conclusion.</b> A certification covers one offering and its scope. Borrowing it is a false claim."],
        ];
        const scope = [
            [{ n: { ag: "n-cmp" }, sub: { ag: "asks: authorised?" } }, "The agency asks about Kestrel's service."],
            [{ n: { kp: "n-act" }, sub: { kp: "not certified" } }, "State today's status of Kestrel's own offering: not certified."],
            [{ n: { kp: "n-act" }, sub: { kp: "draws boundary" } }, "Define what is inside the Minimum Assessment Scope."],
            [{ n: { kp: "n-done", cl: "n-act" }, e: { "kp>cl": "e-act" }, sub: { cl: "third-party resource" } }, "List the model API as a third-party resource, with its use and safeguards."],
            [{ n: { kp: "n-done", cl: "n-done", ag: "n-act" }, e: { "kp>cl": "e-done", "ag>kp": "e-act" }, sub: { ag: "own ATO", kp: "names route" } }, "Name the route and say that the agency still authorises its own use."],
            [{ n: { ag: "n-done", kp: "n-done", cl: "n-done" }, e: { "ag>kp": "e-done", "kp>cl": "e-done" }, sub: { ag: "can plan", kp: "not yet certified" } }, "<b>Conclusion.</b> An exact no with a route keeps trust. The price is a longer sales cycle."],
        ];
        return playSteps(draw, opt === "borrow" ? borrow : scope);
    },
};
    }

    /* ==== Topic 43 */
    {
VIZ["fd43-rollout"] = {
    title: "Rolling 1.4.0 to 1.5.0 with three replicas",
    legend: [["lg-cmp", "old, serving"], ["lg-done", "new, ready"], ["lg-act", "starting"], ["lg-idle", "stopping or gone"]],
    build() {
        const O = { t: "1.4.0", c: "is-cmp" }, N = { t: "1.5.0", c: "is-done" };
        const S = { t: "1.5.0 starting", c: "is-act" }, X = { t: "1.4.0 stopping", c: "is-ghost" };
        const draw = ({ old, neu, ready, total }) => stackHTML(
            rowHTML("old set", old.length ? old : [{ t: "empty", c: "is-ghost" }]),
            rowHTML("new set", neu.length ? neu : [{ t: "empty", c: "is-ghost" }]),
            rowHTML("count", [{ t: `ready ${ready}`, c: "is-done" }, { t: `pods ${total}`, c: "" }]));
        return playSteps(draw, [
            [{ old: [O, O, O], neu: [], ready: 3, total: 3 }, "Three Pods run <code>1.4.0</code>. The rules allow 1 extra and 0 missing."],
            [{ old: [O, O, O], neu: [S], ready: 3, total: 4 }, "The template changed, so a new ReplicaSet adds <b>one</b> Pod."],
            [{ old: [O, O, O], neu: [N], ready: 4, total: 4 }, "Its readiness probe passes. It now receives requests."],
            [{ old: [O, O, X], neu: [N], ready: 3, total: 3 }, "Only now does one old Pod get <code>SIGTERM</code> and leave the count."],
            [{ old: [O, O], neu: [N, S], ready: 3, total: 4 }, "The next new Pod starts. The old ones keep serving."],
            [{ old: [O, X], neu: [N, N], ready: 3, total: 3 }, "It is ready, so another old Pod stops."],
            [{ old: [O], neu: [N, N, S], ready: 3, total: 4 }, "The third new Pod starts."],
            [{ old: [X], neu: [N, N, N], ready: 3, total: 3 }, "It is ready. The last old Pod stops."],
            [{ old: [], neu: [N, N, N], ready: 3, total: 3 }, "<b>Conclusion.</b> Three Pods were ready throughout. The price is room for a fourth, and a new Pod that never gets ready leaves the rollout stuck."],
        ]);
    },
};

VIZ["fd43-q1-wait"] = {
    title: "Tag 1.5.0 was never pushed",
    legend: [["lg-act", "running now"], ["lg-done", "serving"], ["lg-out", "failed"]],
    options: [
        { value: "trust", label: "1. Trust the success message" },
        { value: "guard", label: "2. Wait and roll back" },
    ],
    build(opt = "trust") {
        const draw = ({ cmd, k, pod, pk, live, record, rk }) => stackHTML(
            rowHTML("command", [{ t: cmd, c: k }]),
            rowHTML("new pod", [{ t: pod, c: pk }]),
            rowHTML("serving", [{ t: live || "3 pods of 1.4.0", c: "is-done" }]),
            rowHTML("history", [{ t: record, c: rk || "" }]));
        return playSteps(draw, opt === "trust" ? [
            [{ cmd: "helm upgrade", k: "is-act", pod: "not yet", pk: "is-ghost", record: "1 deployed" }, "The release runs <code>1.4.0</code>. You start the upgrade without <code>--wait</code>."],
            [{ cmd: "files accepted", k: "is-act", pod: "Pending", pk: "is-cmp", record: "1 deployed" }, "The cluster accepts the new template."],
            [{ cmd: "Happy Helming!", k: "is-done", pod: "pulling", pk: "is-act", record: "2 deployed", rk: "is-done" }, "Helm reports success and records revision 2 as deployed."],
            [{ cmd: "finished", k: "is-done", pod: "ErrImagePull", pk: "is-out", record: "2 deployed", rk: "is-done" }, "Only now does the pull fail: the tag does not exist."],
            [{ cmd: "finished", k: "is-done", pod: "ImagePullBackOff", pk: "is-out", record: "2 deployed", rk: "is-done" }, "Retries slow down. The three old Pods stay, because none may be missing."],
            [{ cmd: "team reports done", k: "is-out", pod: "ImagePullBackOff", pk: "is-out", record: "2 deployed", rk: "is-out" }, "<b>Conclusion.</b> The desk still works, but the history says 1.5.0 is deployed and it is not. A green message was not proof."],
        ] : [
            [{ cmd: "helm upgrade", k: "is-act", pod: "not yet", pk: "is-ghost", record: "1 deployed" }, "Same release, now with <code>--rollback-on-failure --timeout 5m</code>."],
            [{ cmd: "waiting", k: "is-act", pod: "Pending", pk: "is-cmp", record: "1 deployed" }, "Helm sends the template and then watches the resources."],
            [{ cmd: "waiting", k: "is-act", pod: "ImagePullBackOff", pk: "is-out", record: "1 deployed" }, "The new Pod cannot pull. The three old Pods keep serving."],
            [{ cmd: "5 min passed", k: "is-out", pod: "ImagePullBackOff", pk: "is-out", record: "2 failed", rk: "is-out" }, "The timeout ends the wait. Revision 2 is marked failed."],
            [{ cmd: "rolling back", k: "is-act", pod: "removed", pk: "is-ghost", record: "3 Rollback to 1", rk: "is-act" }, "Helm writes revision 3 with the content of revision 1."],
            [{ cmd: "exit with error", k: "is-out", pod: "removed", pk: "is-ghost", record: "3 Rollback to 1", rk: "is-done" }, "<b>Conclusion.</b> The command fails loudly and the record is true. The price is a command that can run for minutes."],
        ]);
    },
};

VIZ["fd43-q2-probe"] = {
    title: "The model service answers slowly",
    legend: [["lg-done", "serving"], ["lg-act", "being checked"], ["lg-out", "restarting"]],
    options: [
        { value: "deep", label: "1. Liveness checks the model" },
        { value: "own", label: "2. Each probe asks about itself" },
    ],
    build(opt = "deep") {
        const draw = ({ model, mk, pods, screen, sk }) => stackHTML(
            rowHTML("model", [{ t: model, c: mk }]),
            rowHTML("pods", pods.map(([t, c]) => ({ t, c }))),
            rowHTML("desk sees", [{ t: screen, c: sk }]));
        const up = ["ready", "is-done"], chk = ["checking", "is-act"], down = ["restarting", "is-out"];
        return playSteps(draw, opt === "deep" ? [
            [{ model: "fast", mk: "is-done", pods: [up, up, up], screen: "proposals", sk: "is-done" }, "Three Pods are ready. <code>/healthz</code> calls the model."],
            [{ model: "slow", mk: "is-out", pods: [chk, chk, chk], screen: "slow proposals", sk: "is-cmp" }, "The storm makes the model slow. Each probe waits only 1 second."],
            [{ model: "slow", mk: "is-out", pods: [["fail 3 of 3", "is-out"], chk, chk], screen: "slow proposals", sk: "is-cmp" }, "Three failures in a row on the first Pod."],
            [{ model: "slow", mk: "is-out", pods: [down, up, up], screen: "work lost on pod 1", sk: "is-out" }, "It is restarted, though the program was healthy."],
            [{ model: "slow", mk: "is-out", pods: [down, down, ["overloaded", "is-act"]], screen: "errors", sk: "is-out" }, "The next one follows. The last Pod takes all the load."],
            [{ model: "slow", mk: "is-out", pods: [down, down, down], screen: "no screen", sk: "is-out" }, "<b>Conclusion.</b> A slow neighbour became your outage. Restarting cannot make the model faster."],
        ] : [
            [{ model: "fast", mk: "is-done", pods: [up, up, up], screen: "proposals", sk: "is-done" }, "Liveness asks only whether the process answers."],
            [{ model: "slow", mk: "is-out", pods: [up, up, up], screen: "proposals pending", sk: "is-cmp" }, "The model slows down. No probe depends on it."],
            [{ model: "slow", mk: "is-out", pods: [chk, chk, chk], screen: "proposals pending", sk: "is-cmp" }, "The probes run and pass: each Pod can still answer."],
            [{ model: "slow", mk: "is-out", pods: [up, up, up], screen: "report, no proposal", sk: "is-cmp" }, "The screen shows the report and the assistant says the proposal is not there yet."],
            [{ model: "slow", mk: "is-out", pods: [up, up, up], screen: "manual triage", sk: "is-act" }, "Dispatchers triage by hand, as they did before the pilot."],
            [{ model: "fast", mk: "is-done", pods: [up, up, up], screen: "proposals", sk: "is-done" }, "<b>Conclusion.</b> No restart and no lost work. The price: probes stay green, so slowness needs its own alert."],
        ]);
    },
};

VIZ["fd43-q4-egress"] = {
    title: "What the assistant can reach",
    legend: [["lg-act", "trying"], ["lg-done", "allowed"], ["lg-out", "blocked"]],
    options: [
        { value: "deny", label: "1. Deny all and stop" },
        { value: "allow", label: "2. Deny, then allow" },
    ],
    build(opt = "deny") {
        const nodes = {
            pod: { x: 20, y: 120, w: 150, h: 50, label: "assistant pod" },
            dns: { x: 440, y: 8, w: 210, h: 40, label: "cluster DNS" },
            db: { x: 440, y: 56, w: 210, h: 40, label: "replica :5432" },
            own: { x: 440, y: 104, w: 210, h: 40, label: "own database :5432" },
            svc: { x: 440, y: 152, w: 210, h: 40, label: "internal :443" },
            aws: { x: 440, y: 200, w: 210, h: 40, label: "AWS endpoints :443" },
            out: { x: 440, y: 252, w: 210, h: 40, label: "203.0.113.7 :443" },
        };
        const edges = ["dns", "db", "own", "svc", "aws", "out"].map((b) => ({ a: "pod", b }));
        const draw = ({ n = {}, e = {}, cap, sub }) => scene(680, 300, nodes, edges, { n, e, sub: { pod: sub }, caps: [[105, 40, cap]] });
        const ok = (keys, v) => Object.fromEntries(keys.map((k) => [v === "e" ? `pod>${k}` : k, v === "e" ? "e-done" : "n-done"]));
        const all = ["dns", "db", "own", "svc", "aws"];
        return playSteps(draw, opt === "deny" ? [
            [{ cap: "no policy", sub: "can reach all" }, "No policy selects the Pod, so every connection is allowed."],
            [{ n: { pod: "n-act" }, cap: "deny applied", sub: "egress isolated" }, "<code>default-deny-egress</code> selects every Pod in the namespace."],
            [{ n: { out: "n-out" }, e: { "pod>out": "hide" }, cap: "outside: blocked", sub: "egress isolated" }, "The outside address is blocked, as intended."],
            [{ n: { out: "n-out", pod: "n-act", dns: "n-cmp" }, e: { "pod>dns": "e-act", "pod>out": "hide" }, cap: "look up a name", sub: "asks for DNS" }, "The assistant tries to look up the replica by name."],
            [{ n: { out: "n-out", dns: "n-out" }, e: { "pod>dns": "hide", "pod>out": "hide" }, cap: "DNS: blocked", sub: "cannot resolve" }, "The lookup is blocked too. The error names the host, not the rule."],
            [{ n: { out: "n-out", dns: "n-out", db: "n-out", own: "n-out", svc: "n-out", aws: "n-out" }, e: Object.fromEntries(["dns", "db", "own", "svc", "aws", "out"].map((k) => [`pod>${k}`, "hide"])), cap: "nothing works", sub: "fully cut off" }, "<b>Conclusion.</b> Deny alone is safe and useless: it also cuts the assistant off from everything it needs."],
        ] : [
            [{ cap: "no policy", sub: "can reach all" }, "No policy yet: every connection is allowed."],
            [{ n: { pod: "n-act" }, cap: "deny applied", sub: "egress isolated" }, "The deny rule isolates the Pod. A second policy now adds allowed connections."],
            [{ n: ok(["dns"]), e: ok(["dns"], "e"), cap: "DNS allowed", sub: "egress isolated" }, "Port <code>53</code>, UDP and TCP, to the DNS Pods."],
            [{ n: ok(["dns", "db"]), e: ok(["dns", "db"], "e"), cap: "replica allowed", sub: "egress isolated" }, "<code>10.20.4.15/32</code> on port <code>5432</code>: one machine, one port."],
            [{ n: ok(["dns", "db", "own"]), e: ok(["dns", "db", "own"], "e"), cap: "own database allowed", sub: "egress isolated" }, "<code>10.20.5.10/32</code> on port <code>5432</code>: the assistant's drafts and chunks."],
            [{ n: ok(all), e: ok(all, "e"), cap: "services allowed", sub: "egress isolated" }, "The two private ranges on port <code>443</code>."],
            [{ n: { ...ok(all), pod: "n-act", out: "n-cmp" }, e: { ...ok(all, "e"), "pod>out": "e-act" }, cap: "test an outside address", sub: "egress isolated" }, "Now test what must fail: a public address."],
            [{ n: { ...ok(all), out: "n-out" }, e: { ...ok(all, "e"), "pod>out": "hide" }, cap: "outside: blocked", sub: "egress isolated" }, "<b>Conclusion.</b> Five destinations open and the rest closed. The price: every new system needs a reviewed rule."],
        ]);
    },
};
    }

    /* ==== Topic 44 */
    {
const nodes44 = {
    app: { x: 10, y: 120, w: 130, h: 54, label: "Assistant" },
    vpce: { x: 190, y: 120, w: 130, h: 54, label: "Endpoint" },
    iam: { x: 190, y: 30, w: 130, h: 46, label: "IAM check" },
    rt: { x: 370, y: 120, w: 140, h: 54, label: "Bedrock" },
    model: { x: 560, y: 120, w: 130, h: 54, label: "Sonnet 5.5" },
    log: { x: 370, y: 230, w: 140, h: 46, label: "Logs" },
};
const edges44 = [
    { a: "app", b: "vpce" }, { a: "vpce", b: "rt" }, { a: "iam", b: "rt", dash: true },
    { a: "rt", b: "model", label: "eu." }, { a: "rt", b: "log", dash: true },
];

VIZ["fd44-request"] = {
    title: "One triage call from the utility's account",
    legend: [["lg-act", "working now"], ["lg-done", "passed"], ["lg-cmp", "waiting"]],
    build() {
        const draw = ({ n = {}, e = {}, sub = {}, head }) => scene(700, 290, nodes44, edges44, { n, e, sub, caps: [[350, 14, head]] });
        return playSteps(draw, [
            [{ head: "FR-48213 arrives", n: { app: "n-act" }, sub: { app: "eu-west-1" } }, "The assistant has to propose a priority for <code>FR-48213</code>. It uses its IAM role, not a stored key."],
            [{ head: "Name lookup", n: { app: "n-act", vpce: "n-cmp" }, sub: { app: "eu-west-1", vpce: "10.20.1.15" } }, "With private DNS on, <code>bedrock-runtime.eu-west-1.amazonaws.com</code> resolves to a private address in the VPC."],
            [{ head: "Through PrivateLink", n: { app: "n-done", vpce: "n-act" }, e: { "app>vpce": "e-act" }, sub: { vpce: "port 443" } }, "The request goes to the interface endpoint. The security group allows port 443, and the endpoint policy allows <code>InvokeModel</code>."],
            [{ head: "Authorisation", n: { vpce: "n-done", rt: "n-cmp", iam: "n-act" }, e: { "vpce>rt": "e-act", "iam>rt": "e-act" }, sub: { iam: "1 + 6 ARNs" } }, "IAM checks the <code>eu.</code> profile and the model in each of six destination Regions."],
            [{ head: "eu. profile picks a Region", n: { iam: "n-done", rt: "n-act", model: "n-cmp" }, e: { "rt>model": "e-act" }, sub: { rt: "eu-west-1", model: "which Region?" } }, "The profile picks a Region. From Ireland it may be Frankfurt, Stockholm, Milan, Spain, Ireland or Paris."],
            [{ head: "Model answers", n: { rt: "n-done", model: "n-act" }, e: { "rt>model": "e-done" }, sub: { model: "e.g. eu-central-1" } }, "Suppose Frankfurt serves it. The traffic between Regions stays on the AWS network."],
            [{ head: "Records in the account", n: { rt: "n-done", model: "n-done", log: "n-act" }, e: { "rt>log": "e-act" }, sub: { log: "in eu-west-1" } }, "CloudTrail records the call. Invocation logging, if switched on, stores the request and the response."],
            [{ head: "Proposal P1", n: { app: "n-done", vpce: "n-done", rt: "n-done", model: "n-done", iam: "n-done", log: "n-done" }, sub: { app: "draft for Ines", model: "eu-central-1" } }, "<b>Conclusion.</b> The call stays private because of the endpoint, and in the EU because of the <code>eu.</code> ID sent from Ireland. The price is a model that is not the newest."],
        ]);
    },
};

VIZ["fd44-q1-profile"] = {
    title: "Where may the report be processed?",
    legend: [["lg-act", "being checked"], ["lg-done", "allowed"], ["lg-out", "breaks the rule"]],
    options: [
        { value: "trust", label: "1. Trust the Region you call" },
        { value: "pin", label: "2. Pin the eu. profile" },
    ],
    build(opt = "trust") {
        const draw = ({ id, s, place, ps, check }) => stackHTML(
            rowHTML("model ID", [{ t: id, c: s }]),
            rowHTML("called", [{ t: "eu-west-1", c: "is-cmp" }]),
            rowHTML("check", [check ? { t: check[0], c: check[1] } : { t: "none", c: "is-ghost" }]),
            rowHTML("may run in", place.map((t) => ({ t, c: ps }))));
        const g = "global.…sonnet-5-6", e = "eu.…sonnet-5-5";
        const any = ["Ireland", "Frankfurt", "US Regions", "Asia Pacific", "any other"];
        const eu = ["Frankfurt", "Stockholm", "Milan", "Spain", "Ireland", "Paris"];
        return playSteps(draw, opt === "trust" ? [
            [{ id: g, s: "is-act", place: ["?"], ps: "is-ghost" }, "A sample line is pasted: <code>global.anthropic.claude-sonnet-5-6</code>."],
            [{ id: g, s: "", place: ["Ireland"], ps: "is-cmp" }, "The call goes to the endpoint in Ireland, the <b>source</b> Region."],
            [{ id: g, s: "is-act", place: ["Ireland", "Frankfurt"], ps: "is-cmp" }, "The prefix is <code>global.</code>, so the source Region does not limit where it runs."],
            [{ id: g, s: "is-act", place: any, ps: "is-act" }, "Any supported commercial Region may serve the request."],
            [{ id: g, s: "", place: any, ps: "is-act", check: ["call succeeds", "is-done"] }, "The answer comes back and looks right. No error, no alert."],
            [{ id: g, s: "is-out", place: any, ps: "is-out", check: ["call succeeds", "is-done"] }, "<b>Conclusion.</b> Calling Ireland is not processing in the EU. The mistake is silent, and it is found in an audit."],
        ] : [
            [{ id: g, s: "is-act", place: ["?"], ps: "is-ghost" }, "The same sample line is pasted into the service."],
            [{ id: g, s: "is-act", place: ["?"], ps: "is-ghost", check: ["on the list?", "is-act"] }, "At start-up the service compares the ID with its allowed list."],
            [{ id: g, s: "is-out", place: ["nowhere"], ps: "is-ghost", check: ["not allowed", "is-out"] }, "It is not on the list, so the service stops before any report is sent."],
            [{ id: e, s: "is-act", place: ["?"], ps: "is-ghost", check: ["on the list?", "is-act"] }, "The developer uses <code>eu.anthropic.claude-sonnet-5-5</code>."],
            [{ id: e, s: "is-done", place: eu, ps: "is-cmp", check: ["allowed", "is-done"] }, "The destinations from Ireland are six EU Regions."],
            [{ id: e, s: "is-done", place: eu, ps: "is-done", check: ["IAM agrees", "is-done"] }, "<b>Conclusion.</b> Code and IAM both insist on <code>eu.</code>. The price: moving to Sonnet 5.6 waits for an <code>eu.</code> profile and a reviewed change."],
        ]);
    },
};

VIZ["fd44-q2-iam"] = {
    title: "Seven checks behind one call",
    legend: [["lg-act", "being checked"], ["lg-done", "allowed"], ["lg-out", "missing"]],
    options: [
        { value: "all", label: "1. Allow everything" },
        { value: "exact", label: "2. Profile and its models" },
    ],
    build(opt = "all") {
        const names = ["profile", "Frankfurt", "Stockholm", "Milan", "Spain", "Ireland", "Paris"];
        const draw = ({ grant, gs, marks, result, rs }) => stackHTML(
            rowHTML("grant", [{ t: grant, c: gs }]),
            rowHTML("checked", names.map((t, i) => ({ t, c: marks[i] }))),
            rowHTML("result", [{ t: result, c: rs }]));
        const all = (c) => names.map(() => c);
        const first = (c, rest) => names.map((_, i) => (i === 0 ? c : rest));
        const before = [
            [{ grant: "profile only", gs: "is-cmp", marks: all(""), result: "call sent", rs: "" }, "The role allows <code>InvokeModel</code> on the inference profile only. A call is made."],
            [{ grant: "profile only", gs: "is-cmp", marks: first("is-done", "is-out"), result: "AccessDeniedException", rs: "is-out" }, "The profile passes. The model in the six destination Regions is not granted."],
        ];
        return playSteps(draw, opt === "all" ? [
            ...before,
            [{ grant: "bedrock:* on *", gs: "is-act", marks: all(""), result: "retrying", rs: "" }, "The quick fix grants every Bedrock action on every resource."],
            [{ grant: "bedrock:* on *", gs: "is-act", marks: all("is-done"), result: "success", rs: "is-done" }, "All seven checks pass and the error is gone."],
            [{ grant: "bedrock:* on *", gs: "is-act", marks: all("is-done"), result: "global. also succeeds", rs: "is-out" }, "The same grant now allows a <code>global.</code> call. IAM no longer guards the EU rule."],
            [{ grant: "bedrock:* on *", gs: "is-out", marks: all("is-cmp"), result: "review fails", rs: "is-out" }, "<b>Conclusion.</b> It works and it is too wide. The price is the security review and one of your two residency guards."],
        ] : [
            ...before,
            [{ grant: "profile + Ireland", gs: "is-act", marks: names.map((t) => (t === "profile" || t === "Ireland" ? "is-done" : "is-out")), result: "AccessDeniedException", rs: "is-out" }, "Adding the model in the source Region is still not enough. Five destinations are missing."],
            [{ grant: "profile + 6 models", gs: "is-act", marks: names.map((t, i) => (i < 4 ? "is-done" : "is-act")), result: "checking", rs: "" }, "The second statement lists the model in all six destination Regions."],
            [{ grant: "profile + 6 models", gs: "is-done", marks: all("is-done"), result: "success", rs: "is-done" }, "All seven checks pass."],
            [{ grant: "profile + 6 models", gs: "is-done", marks: all("is-cmp"), result: "global. is refused", rs: "is-done" }, "<b>Conclusion.</b> A <code>global.</code> profile is not granted, so it fails. The price: when destinations change, the policy must change."],
        ]);
    },
};

const nodes44q = {
    pod: { x: 20, y: 110, w: 140, h: 54, label: "Pod" },
    dns: { x: 20, y: 20, w: 140, h: 46, label: "DNS lookup" },
    ep: { x: 260, y: 40, w: 150, h: 54, label: "Endpoint" },
    nat: { x: 260, y: 190, w: 150, h: 54, label: "NAT gateway" },
    br: { x: 520, y: 110, w: 150, h: 54, label: "Bedrock" },
};
const edges44q = [{ a: "pod", b: "ep" }, { a: "ep", b: "br" }, { a: "pod", b: "nat" }, { a: "nat", b: "br" }];

VIZ["fd44-q3-dns"] = {
    title: "Which way do the calls go?",
    legend: [["lg-act", "working now"], ["lg-done", "private path"], ["lg-out", "public path"]],
    options: [
        { value: "ip", label: "1. Hard-code the endpoint IP" },
        { value: "dns", label: "2. Turn on private DNS" },
    ],
    build(opt = "ip") {
        const draw = ({ n = {}, e = {}, sub = {} }) => scene(690, 260, nodes44q, edges44q, { n, e, sub });
        const before = [
            [{ n: { pod: "n-act", dns: "n-cmp" }, sub: { dns: "public address" } }, "The pod resolves the Bedrock hostname and gets a public address."],
            [{ n: { pod: "n-done", nat: "n-out", br: "n-done" }, e: { "pod>nat": "e-act", "nat>br": "e-act" }, sub: { ep: "Available, unused", nat: "public path" } }, "Calls leave through the NAT gateway and succeed. The endpoint sits unused."],
        ];
        return playSteps(draw, opt === "ip" ? [
            ...before,
            [{ n: { pod: "n-act" }, sub: { dns: "bypassed", ep: "10.20.1.15", pod: "IP in config" } }, "Someone writes one endpoint address into the pod's configuration."],
            [{ n: { pod: "n-done", ep: "n-done", br: "n-done" }, e: { "pod>ep": "e-act", "ep>br": "e-act" }, sub: { ep: "10.20.1.15" } }, "Traffic now takes the private path. It looks fixed."],
            [{ n: { pod: "n-act", ep: "n-out" }, e: { "pod>ep": "e-act" }, sub: { ep: "recreated", pod: "old address" } }, "The endpoint is recreated with other addresses. The pod still calls the old one."],
            [{ n: { pod: "n-out", ep: "n-out" }, sub: { ep: "new address", pod: "calls fail" } }, "<b>Conclusion.</b> A fixed address fixes today only. The price is an outage later, in a setting nobody remembers."],
        ] : [
            ...before,
            [{ n: { ep: "n-act" }, sub: { ep: "private DNS on", dns: "VPC DNS on" } }, "Private DNS names are enabled on the endpoint, with DNS resolution and hostnames on the VPC."],
            [{ n: { pod: "n-act", dns: "n-done" }, sub: { dns: "10.20.1.15" } }, "The same hostname now gives the endpoint's private address. No code changes."],
            [{ n: { pod: "n-done", ep: "n-done", br: "n-done", dns: "n-done" }, e: { "pod>ep": "e-act", "ep>br": "e-act" }, sub: { dns: "10.20.1.15" } }, "Calls go through PrivateLink."],
            [{ n: { pod: "n-done", ep: "n-done", br: "n-done", dns: "n-done", nat: "n-ghost" }, sub: { nat: "not needed", dns: "check: PASS" } }, "<b>Conclusion.</b> Private DNS moves the traffic, and a lookup from the pod proves it. The price: the endpoint is billed by the hour and by data."],
        ]);
    },
};
    }

    /* ==== Topic 45 */
    {
VIZ["fd45-gap"] = {
    title: "Release v3 crosses the gap",
    legend: [["lg-act", "working now"], ["lg-done", "done"], ["lg-out", "refused"]],
    build() {
        const nodes = {
            build: { x: 20, y: 40, w: 130, h: 54, label: "Build side" },
            media: { x: 210, y: 40, w: 130, h: 54, label: "Media" },
            check: { x: 420, y: 40, w: 130, h: 54, label: "Verify" },
            reg: { x: 420, y: 160, w: 130, h: 54, label: "Registry" },
            run: { x: 210, y: 160, w: 130, h: 54, label: "Cluster" },
        };
        const edges = [{ a: "build", b: "media" }, { a: "media", b: "check", label: "air gap", dash: true }, { a: "check", b: "reg" }, { a: "reg", b: "run" }];
        const draw = ({ n = {}, e = {}, sub, head, check }) => scene(590, 250, nodes, edges, { n, e, sub, label: check ? { check } : {}, caps: [[285, 22, head]] });
        const base = { build: "", media: "", reg: "v2 images", run: "runs v2" };
        const inside = { reg: "v2, v3 images", run: "runs v2" };
        return playSteps(draw, [
            [{ sub: base, head: "The site runs v2" }, "The control-room cluster runs <code>v2</code>. It cannot download anything."],
            [{ n: { build: "n-act" }, sub: { ...base, build: "tests v3" }, head: "Build and test outside" }, "The team builds <code>v3</code> and runs the eval on the same model files the site will use."],
            [{ n: { build: "n-done", media: "n-act" }, e: { "build>media": "e-act" }, sub: { ...base, media: "files + list" }, head: "Pack the bundle" }, "Images, chart, weights and a manifest of SHA-256 checksums go onto the media."],
            [{ n: { media: "n-done", check: "n-act" }, e: { "media>check": "e-act" }, check: "1 file differs", sub: base, head: "Carry it across" }, "The site compares every file with the list. One file was damaged in the copy."],
            [{ n: { check: "n-out" }, check: "Refused", sub: base, head: "Refuse the whole bundle" }, "The site refuses the bundle. <code>v2</code> keeps running, untouched."],
            [{ n: { media: "n-act", check: "n-done" }, e: { "media>check": "e-act" }, check: "All match", sub: base, head: "Second copy" }, "A fresh copy arrives. All files match and no file is unlisted."],
            [{ n: { check: "n-done", reg: "n-act" }, e: { "check>reg": "e-act" }, sub: { ...base, ...inside }, head: "Load the registry" }, "The images are loaded into the private registry beside those of <code>v2</code>."],
            [{ n: { reg: "n-done", run: "n-act" }, e: { "reg>run": "e-act" }, sub: { ...base, ...inside, run: "rolling to v3" }, head: "Deploy from inside" }, "The cluster pulls from the registry inside the gap."],
            [{ n: { reg: "n-done", run: "n-done" }, sub: { ...base, ...inside, run: "runs v3" }, head: "v3 live, v2 kept" }, "<b>Conclusion.</b> A release crosses as one checked bundle, and the old one stays on site for rollback. The price is that every change waits for a transfer."],
        ]);
    },
};

VIZ["fd45-q1-room"] = {
    title: "Two answers to the control room",
    legend: [["lg-act", "being tried"], ["lg-done", "allowed"], ["lg-out", "not allowed"]],
    options: [
        { value: "hole", label: "1. Open a path to Bedrock" },
        { value: "inside", label: "2. Run an open model inside" },
    ],
    build(opt = "hole") {
        const nodes = {
            op: { x: 16, y: 60, w: 120, h: 54, label: "Operator" },
            app: { x: 190, y: 60, w: 130, h: 54, label: "Assistant" },
            model: { x: 16, y: 180, w: 130, h: 54, label: "Open model" },
            cloud: { x: 440, y: 60, w: 140, h: 54, label: "Bedrock" },
        };
        const edges = [{ a: "op", b: "app" }, { a: "app", b: "cloud", label: "gap", dash: true }, { a: "app", b: "model" }];
        const draw = ({ n = {}, e = {}, sub = {}, head }) => scene(600, 260, nodes, edges, {
            n: { model: opt === "hole" ? "hide" : "n-idle", ...n },
            e: { "app>model": opt === "hole" ? "hide" : "e-idle", ...e },
            sub: { op: "", app: "", model: "", cloud: "eu-west-1", ...sub },
            caps: [[300, 26, head]],
        });
        const hole = [
            [{ n: { op: "n-act" }, sub: { op: "PS-E-07 alarm" }, head: "The request" }, "An operator wants help with the pump alarm on PS-E-07."],
            [{ n: { app: "n-act" }, e: { "op>app": "e-act" }, sub: { app: "inside the gap" }, head: "Assistant placed inside" }, "The assistant is installed on the control-room network."],
            [{ n: { app: "n-act" }, sub: { app: "needs Claude" }, head: "It needs a model" }, "Claude runs as a hosted service. Nothing inside can answer."],
            [{ n: { cloud: "n-cmp" }, e: { "app>cloud": "e-act" }, sub: { app: "one exception?" }, head: "Proposed firewall hole" }, "Someone proposes one exception, so that the assistant can reach Bedrock."],
            [{ n: { app: "n-out", cloud: "n-out" }, sub: { app: "rule broken" }, head: "Priya Nair refuses" }, "The network that runs pumps would now connect to a cloud account."],
            [{ n: { op: "n-out", app: "n-out", cloud: "n-ghost" }, sub: { op: "no help", app: "cannot answer" }, head: "Nothing shipped" }, "<b>Conclusion.</b> A hole in the gap removes the reason for the gap. The price of this answer is a lost argument and nothing for the operator."],
        ];
        const inside = [
            [{ n: { op: "n-act" }, sub: { op: "PS-E-07 alarm" }, head: "The request" }, "An operator wants help with the pump alarm on PS-E-07."],
            [{ n: { app: "n-act" }, e: { "op>app": "e-act" }, sub: { app: "history, OP-305" }, head: "What is needed?" }, "First offer: the asset history and procedure <code>OP-305</code>, from a copy carried in."],
            [{ n: { app: "n-act", cloud: "n-ghost" }, sub: { app: "no link out", cloud: "not used" }, head: "No call leaves" }, "Nothing connects to Bedrock. The connected assistant stays where it is."],
            [{ n: { app: "n-done", model: "n-act", cloud: "n-ghost" }, e: { "app>model": "e-act" }, sub: { model: "on a local GPU", cloud: "not used" }, head: "A model, if wanted" }, "For priority proposals, an open-weight model runs on a server inside."],
            [{ n: { app: "n-done", model: "n-cmp", cloud: "n-ghost" }, sub: { model: "200 golden cases", cloud: "not used" }, head: "Measure it" }, "It must pass the same bar: <code>190</code> of 200 and <code>8</code> of 8 P1."],
            [{ n: { op: "n-done", app: "n-done", model: "n-cmp", cloud: "n-ghost" }, e: { "op>app": "e-done" }, sub: { op: "has help", model: "only if it passes", cloud: "not used" }, head: "A second system" }, "<b>Conclusion.</b> The gap stays closed. The price is a second system with its own model, eval, hardware and owner."],
        ];
        return playSteps(draw, opt === "hole" ? hole : inside);
    },
};

VIZ["fd45-q2-fit"] = {
    title: "Filling a 24 GB card",
    legend: [["lg-act", "being added"], ["lg-done", "fits"], ["lg-out", "does not fit"]],
    options: [
        { value: "file", label: "1. Compare the download" },
        { value: "cache", label: "2. Add cache, cap context" },
    ],
    build(opt = "file") {
        const draw = ({ w = 0, c = 0, ws = "", cs = "", text }) => stackHTML(
            svgHTML(600, 150, [
                capHTML(20, 24, "GPU memory in GB, to scale", "start"),
                rectSVG(20, 46, 312, 48, ""),
                w ? boxHTML(20, 46, w * 13, 48, `${w}`, ws || "n-act") : "",
                c ? boxHTML(20 + w * 13, 46, c * 13, 48, c < 3 ? "" : `${c}`, cs || "n-act") : "",
                edgeHTML(332, 36, 332, 112, "e-idle"),
                capHTML(332, 130, "card: 24 GB", "middle"),
                headlineHTML(170, 130, text),
            ].join("")),
            rowHTML("parts", [{ t: w ? `weights ${w}` : "weights ?", c: w ? "is-cmp" : "" }, { t: c ? `cache ${c}` : "cache ?", c: c ? "is-cmp" : "" }]));
        const file = [
            [{ text: "Empty card" }, "One GPU with <code>24</code> GB of memory."],
            [{ w: 17.6, text: "Load bf16 weights" }, "The weights take <code>17.6</code> GB."],
            [{ w: 17.6, ws: "n-done", text: "17.6 < 24: fits?" }, "The first estimate stops here and says it fits."],
            [{ w: 17.6, ws: "n-done", text: "Server starts, full context" }, "The server is left at the model's context of <code>131,072</code> tokens."],
            [{ w: 17.6, ws: "n-done", c: 21.5, cs: "n-out", text: "One long request" }, "One request that uses it all needs <code>21.5</code> GB of cache."],
            [{ w: 17.6, ws: "n-out", c: 21.5, cs: "n-out", text: "39.1 GB needed" }, "<b>Conclusion.</b> The download size is only the weights. Ignoring the cache gives a plan that fails under real requests."],
        ];
        const cache = [
            [{ text: "Empty card" }, "Same card: <code>24</code> GB."],
            [{ w: 17.6, text: "Load bf16 weights" }, "The weights take <code>17.6</code> GB."],
            [{ w: 17.6, ws: "n-done", c: 1.3, text: "1 request, 8,192 tokens" }, "With the context capped at <code>8,192</code>, one request needs <code>1.3</code> GB."],
            [{ w: 17.6, ws: "n-done", c: 5.4, text: "4 requests: 23.0 GB" }, "Four at once need <code>5.4</code> GB. Only <code>1.0</code> GB stays free."],
            [{ w: 8.8, c: 5.4, cs: "n-done", text: "Try 8-bit weights" }, "8-bit weights take about <code>8.8</code> GB. The total is <code>14.2</code> GB."],
            [{ w: 8.8, ws: "n-done", c: 5.4, cs: "n-done", text: "14.2 GB: fits" }, "<b>Conclusion.</b> Weights plus capped cache fit with room to spare. The price of fewer bits is some accuracy, so run the eval on this build."],
        ];
        return playSteps(draw, opt === "file" ? file : cache);
    },
};
    }

    /* ==== Topic 46 */
    {
VIZ["fd46-release"] = {
    title: "Release r8 travels to the dispatchers",
    legend: [["lg-act", "working on it now"], ["lg-done", "passed"], ["lg-cmp", "still on r7"]],
    build() {
        const nodes = {
            merge: { x: 10, y: 40, w: 126, h: 48, label: "Merge" },
            test: { x: 196, y: 40, w: 126, h: 48, label: "Tests" },
            gold: { x: 382, y: 40, w: 126, h: 48, label: "Eval gate" },
            ok: { x: 568, y: 40, w: 126, h: 48, label: "Approval" },
            north: { x: 568, y: 170, w: 126, h: 48, label: "North" },
            rest: { x: 336, y: 170, w: 172, h: 48, label: "East, South, West" },
        };
        const edges = [{ a: "merge", b: "test" }, { a: "test", b: "gold" }, { a: "gold", b: "ok" }, { a: "ok", b: "north" }, { a: "north", b: "rest" }];
        const order = ["merge", "test", "gold", "ok", "north", "rest"];
        const draw = ({ at, head, north = "r7", rest = "r7", done }) => {
            const n = {};
            order.forEach((k, i) => (n[k] = i < at ? "n-done" : i === at ? "n-act" : k === "north" || k === "rest" ? "n-cmp" : "n-idle"));
            if (done) order.forEach((k) => (n[k] = "n-done"));
            const e = {};
            edges.forEach((x, i) => (e[`${x.a}>${x.b}`] = done || i < at ? "e-done" : "e-idle"));
            return scene(704, 250, nodes, edges, { n, e, sub: { north: `runs ${north}`, rest: `run ${rest}` }, caps: [[352, 20, head]] });
        };
        return playSteps(draw, [
            [{ at: 0, head: "r7 is live everywhere" }, "A change to the prompt is merged. Every district still runs <code>r7</code>."],
            [{ at: 1, head: "build once, then test" }, "The pipeline builds the image once and runs the tests. The same image moves on."],
            [{ at: 2, head: "P1 suite, then golden set" }, "The gate runs. All <code>8</code> P1 cases must pass <code>5</code> trials each, and the golden set needs <code>190</code> of 200."],
            [{ at: 3, head: "waiting for Lukas" }, "The job waits at the <code>production</code> environment until Lukas Brandt approves."],
            [{ at: 4, head: "canary: North only", north: "r8" }, "Only North gets <code>r8</code>. The other three districts are the control."],
            [{ at: 4, head: "compare r8 with r7", north: "r8" }, "Watch failures, slow proposals, P1 handling and how often dispatchers change a priority."],
            [{ at: 5, head: "no stop rule fired: widen", north: "r8", rest: "r8" }, "Nothing broke a stop rule, so the other districts get <code>r8</code> too."],
            [{ at: 6, done: true, head: "r8 live, r7 kept for rollback", north: "r8", rest: "r8" }, "<b>Conclusion.</b> Each gate can stop a bad change before it reaches more people. The price is time: the release is not everywhere at once."],
        ]);
    },
};

VIZ["fd46-q1-canary"] = {
    title: "A 5% canary with a 20% fault",
    legend: [["lg-done", "healthy"], ["lg-out", "failing"], ["lg-act", "what you look at"]],
    options: [
        { value: "total", label: "1. Watch the total" },
        { value: "split", label: "2. Split by version" },
    ],
    build(opt = "total") {
        const draw = ({ rows, say, k = "is-act" }) => stackHTML(
            ...rows.map(([name, items]) => rowHTML(name, items)),
            rowHTML("you read", [{ t: say, c: k }]),
        );
        const traffic = [["reports", ["271 today"]]];
        const split = [["r7", ["257 reports"]], ["r8", ["14 reports"]]];
        const counted = [["r7", ["257 reports", { t: "1 failed", c: "is-out" }]], ["r8", ["14 reports", { t: "3 failed", c: "is-out" }]]];
        const total = [
            [{ rows: traffic, say: "release r8 starts on 5%" }, "A day brings <code>271</code> reports. About 5% of them meet <code>r8</code>."],
            [{ rows: split, say: "both versions are serving" }, "<code>257</code> reports are served by <code>r7</code>, <code>14</code> by <code>r8</code>."],
            [{ rows: counted, say: "faults are happening" }, "Three of the canary reports fail, and one of the others."],
            [{ rows: [["all", ["271 reports", { t: "4 failed", c: "is-out" }]]], say: "4 failed" }, "The dashboard adds them together."],
            [{ rows: [["all", ["271 reports", { t: "1.5%", c: "is-cmp" }]]], say: "1.5%: a slow hour?" }, "<code>4 / 271 = 1.5%</code>. It looks like noise."],
            [{ rows: [["all", [{ t: "r8 for all", c: "is-out" }]]], say: "widen the canary", k: "is-out" }, "<b>Conclusion.</b> The total hides a broken version. Widening would fail about <code>54</code> reports a day."],
        ];
        const splitSteps = [
            [{ rows: traffic, say: "stop rule written down first" }, "The stop rule exists before the release starts."],
            [{ rows: split, say: "each record carries its release" }, "Every record names its release, so counts can be split."],
            [{ rows: counted, say: "count each version alone" }, "Failures are counted per version."],
            [{ rows: [["r7", [{ t: "0.4%", c: "is-done" }]], ["r8", [{ t: "14 reports", c: "" }]]], say: "control: 1 of 257" }, "The control fails <code>0.4%</code>: the service itself is healthy."],
            [{ rows: [["r7", [{ t: "0.4%", c: "is-done" }]], ["r8", [{ t: "21.4%", c: "is-out" }]]], say: "canary: 3 of 14" }, "The canary fails <code>21.4%</code>. Same hour, same kinds of report."],
            [{ rows: [["r7", [{ t: "serves all", c: "is-done" }]], ["r8", [{ t: "stopped", c: "is-out" }]]], say: "abort and roll back", k: "is-done" }, "<b>Conclusion.</b> Comparing with the control finds the fault at 14 reports. The price: every record needs a release ID, and rare faults still slip through."],
        ];
        return playSteps(draw, opt === "total" ? total : splitSteps);
    },
};

VIZ["fd46-q2-undo"] = {
    title: "19:00: a live P1 is proposed as P3",
    legend: [["lg-act", "doing now"], ["lg-done", "safe"], ["lg-out", "at risk"]],
    options: [
        { value: "patch", label: "1. Patch the prompt" },
        { value: "back", label: "2. Roll back first" },
    ],
    build(opt = "patch") {
        const draw = ({ time, live, k, step, sk = "is-act", gate, gk }) => stackHTML(
            rowHTML("time", [{ t: time, c: "is-cmp" }]),
            rowHTML("live", [{ t: live, c: k }]),
            rowHTML("eval gate", [{ t: gate, c: gk }]),
            rowHTML("action", [{ t: step, c: sk }]),
        );
        const patch = [
            [{ time: "19:00", live: "r8", k: "is-out", gate: "passed for r8", gk: "", step: "P1 proposed as P3" }, "The dispatcher catches it and corrects it. <code>r8</code> is still live."],
            [{ time: "19:10", live: "r8", k: "is-out", gate: "passed for r8", gk: "", step: "write a new sentence" }, "You add a sentence about burst mains. <code>r8</code> keeps serving."],
            [{ time: "19:25", live: "r8 + edit", k: "is-out", gate: "not run", gk: "is-out", step: "deploy by hand" }, "The edit goes live with no ID and no gate run."],
            [{ time: "19:40", live: "r8 + edit", k: "is-out", gate: "not run", gk: "is-out", step: "try the one report" }, "The one report now gets P1. The other 199 cases are unchecked."],
            [{ time: "20:30", live: "r8 + edit", k: "is-out", gate: "not run", gk: "is-out", step: "what else changed?", sk: "is-out" }, "Nobody can say what else now gets a different priority."],
            [{ time: "next day", live: "unknown state", k: "is-out", gate: "not run", gk: "is-out", step: "ledger is wrong", sk: "is-out" }, "<b>Conclusion.</b> A hand patch swaps a known fault for unknown ones, and you lose the record of what runs."],
        ];
        const back = [
            [{ time: "19:00", live: "r8", k: "is-out", gate: "passed for r8", gk: "", step: "P1 proposed as P3" }, "The dispatcher catches it and corrects it. The stop rule has fired."],
            [{ time: "19:02", live: "r8", k: "is-out", gate: "passed for r8", gk: "", step: "apply the agreed rule" }, "No debate: the rule was agreed before the release."],
            [{ time: "19:05", live: "r7", k: "is-done", gate: "passed for r7", gk: "is-done", step: "point back to r7" }, "Production runs <code>r7</code> again. Nothing was edited."],
            [{ time: "19:20", live: "r7", k: "is-done", gate: "passed for r7", gk: "is-done", step: "list drafts made by r8" }, "Waiting drafts are proposed again. Approved ones are checked by a person."],
            [{ time: "next day", live: "r7", k: "is-done", gate: "case added", gk: "is-cmp", step: "diagnose, build r9" }, "The missed report joins the golden set, with customer details removed."],
            [{ time: "later", live: "r9", k: "is-done", gate: "passed for r9", gk: "is-done", step: "release through gate" }, "<b>Conclusion.</b> Roll back first and dispatchers are safe in minutes. The price: the good parts of <code>r8</code> wait for <code>r9</code>."],
        ];
        return playSteps(draw, opt === "patch" ? patch : back);
    },
};

VIZ["fd46-q3-migrate"] = {
    title: "Adding release_id while dispatchers approve",
    legend: [["lg-act", "running"], ["lg-done", "works"], ["lg-out", "blocked or rejected"]],
    options: [
        { value: "once", label: "1. All at once" },
        { value: "expand", label: "2. Expand, then contract" },
    ],
    build(opt = "once") {
        const draw = ({ sql, sk = "is-act", q, live, old }) => stackHTML(
            rowHTML("migration", [{ t: sql, c: sk }]),
            rowHTML("approvals", [{ t: q[0], c: q[1] }]),
            rowHTML("live", [{ t: live, c: "is-cmp" }]),
            rowHTML("r7 insert", [{ t: old[0], c: old[1] }]),
        );
        const ok = ["running", "is-done"], r7 = ["stored", "is-done"];
        const once = [
            [{ sql: "not started", sk: "", q: ok, live: "r7", old: r7 }, "Dispatchers approve drafts. A long transaction is reading the table."],
            [{ sql: "ALTER waits", q: ["waiting", "is-out"], live: "r7", old: ["waiting", "is-out"] }, "The <code>ALTER</code> wants an exclusive lock and queues. Approvals queue behind it."],
            [{ sql: "column, fill, require", q: ["waiting", "is-out"], live: "r7", old: ["waiting", "is-out"] }, "The lock is granted. The table stays locked while old rows are filled."],
            [{ sql: "CREATE INDEX", q: ["writes blocked", "is-out"], live: "r7", old: ["waiting", "is-out"] }, "A plain index build blocks writes."],
            [{ sql: "done", sk: "is-done", q: ok, live: "r8", old: ["not running", ""] }, "<code>r8</code> starts and writes the column. It looks like success."],
            [{ sql: "done", sk: "is-done", q: ["inserts fail", "is-out"], live: "back to r7", old: ["REJECTED", "is-out"] }, "<b>Conclusion.</b> <code>r8</code> misbehaves, you roll back, and <code>r7</code> cannot insert. The migration removed your way back."],
        ];
        const expand = [
            [{ sql: "not started", sk: "", q: ok, live: "r7", old: r7 }, "Same start: approvals are running."],
            [{ sql: "lock_timeout 2s, ADD COLUMN", q: ok, live: "r7", old: r7 }, "An empty column needs no rewrite. If the lock takes too long, the statement gives up."],
            [{ sql: "index CONCURRENTLY", q: ok, live: "r7", old: r7 }, "The index is built without blocking writes."],
            [{ sql: "expanded", sk: "is-done", q: ok, live: "r8", old: r7 }, "<code>r8</code> fills the column. A rollback to <code>r7</code> would still work."],
            [{ sql: "backfill old rows", q: ok, live: "r8 or later", old: ["retired", ""] }, "Later, <code>r7</code> is no longer a rollback target. Old rows get a value."],
            [{ sql: "NOT VALID, VALIDATE", sk: "is-done", q: ok, live: "r8 or later", old: ["retired", ""] }, "<b>Conclusion.</b> Add first, require later: dispatchers keep working and rollback stays possible. The price is a second migration to remember."],
        ];
        return playSteps(draw, opt === "once" ? once : expand);
    },
};
    }

    /* ==== Topic 47 */
    {
VIZ["fd47-pipe"] = {
    title: "One span through the Collector",
    legend: [["lg-act", "working now"], ["lg-done", "safe"], ["lg-out", "blocked or removed"]],
    build() {
        const N = {
            a: { x: 14, y: 90, w: 120, h: 48, label: "assistant" }, r: { x: 164, y: 90, w: 100, h: 48, label: "receiver" },
            d: { x: 294, y: 90, w: 110, h: 48, label: "redaction" }, x: { x: 434, y: 90, w: 110, h: 48, label: "exporter" },
            s: { x: 574, y: 90, w: 120, h: 48, label: "trace store" }, q: { x: 434, y: 190, w: 110, h: 44, label: "disk queue" },
        };
        const E = [{ a: "a", b: "r" }, { a: "r", b: "d" }, { a: "d", b: "x" }, { a: "x", b: "s" }, { a: "x", b: "q" }];
        const draw = ([n, e, sub]) => scene(710, 260, N, E, { n, e, sub });
        return playSteps(draw, [
            [[{ a: "n-act" }, {}, { a: "span ends" }], "The assistant ends the span <code>chat claude-sonnet-5-5</code> with its attributes."],
            [[{ r: "n-act" }, { "a>r": "e-act" }, { r: "port 4318" }], "It sends the span over OTLP. The memory limiter, not drawn, would refuse it if the Collector were short of memory."],
            [[{ d: "n-act" }, { "r>d": "e-act" }, { d: "1 key not listed" }], "The redaction step compares every attribute key with the allow list."],
            [[{ d: "n-out" }, {}, { d: "url.full deleted" }], "<code>url.full</code> is not listed, so it is deleted here. It goes no further."],
            [[{ x: "n-act", q: "n-cmp" }, { "d>x": "e-act", "x>q": "e-act" }, { q: "1 batch waiting" }], "The exporter puts the batch in its queue on disk."],
            [[{ x: "n-act", s: "n-out", q: "n-cmp" }, { "x>s": "e-act" }, { s: "down", q: "1 batch waiting" }], "The store does not answer. The exporter retries with growing pauses."],
            [[{ x: "n-act", s: "n-done", q: "n-cmp" }, { "x>s": "e-act" }, { s: "back", q: "sending" }], "The store comes back before <code>max_elapsed_time</code> ends."],
            [[{ s: "n-done", q: "n-done" }, { "x>s": "e-done" }, { s: "span stored", q: "empty" }], "<b>Conclusion.</b> The span arrived, without the unlisted key. The price is a service with a disk and limits that you must watch."],
        ]);
    },
};

VIZ["fd47-q1-link"] = {
    title: "Join the approval to the proposal",
    legend: [["lg-act", "happening now"], ["lg-done", "connected"], ["lg-out", "no connection"]],
    options: [
        { value: "match", label: "1. Match by time" },
        { value: "link", label: "2. Stored context" },
    ],
    build(opt = "match") {
        const draw = ([a, b, c, d]) => stackHTML(
            rowHTML("07:12:05", [{ t: "triage FR-48213", c: a }]),
            rowHTML("draft", [{ t: d[0], c: d[1] }]),
            rowHTML("07:20:00", [{ t: "approve draft", c: b }, { t: "POST work-orders", c }]),
            rowHTML("to join", [{ t: d[2] || "nothing yet", c: d[3] || "is-ghost" }]));
        return playSteps(draw, opt === "match" ? [
            [["is-act", "is-ghost", "is-ghost", ["not saved yet", "is-ghost"]], "The triage trace starts and ends within seconds."],
            [["", "is-ghost", "is-ghost", ["draft-FR-48213", "is-act"]], "The draft is saved. It holds no trace context."],
            [["", "is-act", "is-ghost", ["draft-FR-48213", ""]], "Eight minutes later the approval starts a new trace."],
            [["", "", "is-act", ["draft-FR-48213", ""]], "The write to WorkTrack starts yet another trace."],
            [["is-cmp", "is-cmp", "is-cmp", ["draft-FR-48213", "", "search: FR-48213", "is-act"]], "You search by report ID and time, and pick spans that look related."],
            [["is-cmp", "is-cmp", "is-out", ["draft-FR-48213", "", "POST: no report ID", "is-out"]], "<b>Conclusion.</b> The POST carries no report ID, so it stays unjoined. Matching is guesswork and shows no cause."],
        ] : [
            [["is-act", "is-ghost", "is-ghost", ["not saved yet", "is-ghost"]], "The triage trace <code>7d3a…</code> runs."],
            [["", "is-ghost", "is-ghost", ["draft + traceparent", "is-act"]], "The draft record keeps <code>traceparent</code> of the triage span."],
            [["", "is-act", "is-ghost", ["draft + traceparent", "is-cmp"]], "The approval reads it and starts trace <code>c5e8…</code> with a link."],
            [["is-done", "is-done", "is-ghost", ["draft + traceparent", "is-done", "link to 7d3a…", "is-done"]], "The link says which proposal caused this approval."],
            [["is-done", "is-done", "is-act", ["draft + traceparent", "is-done", "link to 7d3a…", "is-done"]], "The POST is a child of the approval. Its header carries <code>c5e8…</code> onwards."],
            [["is-done", "is-done", "is-done", ["draft + traceparent", "is-done", "2 traces, 1 link", "is-done"]], "<b>Conclusion.</b> Ines can walk from the work order to the proposal. The price is one stored field and a backend that follows links."],
        ]);
    },
};

VIZ["fd47-q2-sample"] = {
    title: "20 traces, one of them slow (number 8)",
    legend: [["lg-done", "stored"], ["lg-out", "dropped"], ["lg-act", "slow trace"]],
    options: [
        { value: "head", label: "1. Head 10%" },
        { value: "tail", label: "2. Tail rules" },
        { value: "all", label: "3. Keep all" },
    ],
    build(opt = "head") {
        const draw = ([seen, kept, text, slow = "is-act"]) => stackHTML(
            chipsHTML(Array.from({ length: 20 }, (_, i) => (i === 7 ? "48s" : "5s")),
                Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i,
                    i >= seen ? "is-ghost" : i === 7 && !kept.includes(i) ? "is-out" : kept.includes(i) ? (i === 7 ? slow : "is-done") : "is-out"]))),
            rowHTML("result", [{ t: text, c: "" }]));
        const all = Array.from({ length: 20 }, (_, i) => i);
        return playSteps(draw, {
            head: [
                [[0, [], "no traces yet"], "A sample of 20 reports. Head sampling keeps about 1 in 10."],
                [[4, [2], "1 of 4 kept"], "Each choice is made from the trace ID, before anything happens."],
                [[7, [2], "1 of 7 kept"], "Trace 3 was kept for no reason other than its ID."],
                [[8, [2], "trace 8 dropped"], "Trace 8 is dropped at its start. It turns out to take 48 seconds."],
                [[14, [2, 12], "2 of 14 kept"], "The rest goes on the same way."],
                [[20, [2, 12], "2 kept, slow one gone"], "<b>Conclusion.</b> Cheap, and the trace Sam needs does not exist."],
            ],
            tail: [
                [[0, [], "holding spans"], "Tail sampling waits for each trace to finish."],
                [[4, [2], "1 of 4 kept"], "Fast, successful traces get the 10% rule."],
                [[7, [2], "1 of 7 kept"], "Most ordinary traces are dropped."],
                [[8, [2, 7], "slow: keep", "is-act"], "Trace 8 ran 48 seconds, over the 30-second rule. It is kept."],
                [[14, [2, 7, 12], "3 of 14 kept"], "Errors and P1 traces would be kept the same way."],
                [[20, [2, 7, 12], "3 kept, slow one in", "is-act"], "<b>Conclusion.</b> The bad trace survives. The price is memory, rules to maintain and one more thing that can fail."],
            ],
            all: [
                [[0, [], "no sampler"], "The default sampler keeps every new trace."],
                [[4, [0, 1, 2, 3], "4 of 4 kept"], "Nothing to decide."],
                [[7, all.slice(0, 7), "7 of 7 kept"], "At 4 reports a minute the volume is small."],
                [[8, all.slice(0, 8), "8 of 8 kept"], "The slow trace is stored like any other."],
                [[14, all.slice(0, 14), "14 of 14 kept"], "No rules, no memory for waiting spans."],
                [[20, all, "20 of 20 kept", "is-act"], "<b>Conclusion.</b> Keep all traces here. The price is storage, which is small at this volume."],
            ],
        }[opt]);
    },
};

VIZ["fd47-q4-queue"] = {
    title: "The store is down from 09:00 to 11:00",
    legend: [["lg-act", "waiting in queue"], ["lg-done", "delivered"], ["lg-out", "given up"]],
    options: [
        { value: "big", label: "1. Bigger queue, 300 s" },
        { value: "disk", label: "2. 3 h retry, on disk" },
    ],
    build(opt = "big") {
        const draw = ([time, cells, count]) => stackHTML(
            rowHTML("clock", [{ t: time, c: "is-cmp" }]),
            rowHTML("half hours", cells.map(([t, c]) => ({ t, c }))),
            rowHTML("result", [{ t: count, c: "" }]));
        const g = ["...", "is-ghost"];
        const w = (t) => [t, "is-act"], o = (t) => [t, "is-out"], d = (t) => [t, "is-done"];
        return playSteps(draw, opt === "big" ? [
            [["09:00", [g, g, g, g], "nothing waiting"], "The store goes down. 30 reports arrive each half hour."],
            [["09:05", [w("5 waiting"), g, g, g], "queue 5 reports"], "Spans wait in memory and the exporter retries."],
            [["09:30", [o("25 lost"), g, g, g], "25 lost, 5 waiting"], "Anything older than 300 seconds is given up."],
            [["10:00", [o("30 lost"), o("25 lost"), g, g], "55 lost, 5 waiting"], "The queue stays nearly empty: size is not the limit."],
            [["10:30", [o("30 lost"), o("30 lost"), o("25 lost"), g], "85 lost, 5 waiting"], "The same every half hour."],
            [["11:00", [o("30 lost"), o("30 lost"), o("30 lost"), o("25 lost")], "115 lost, 5 waiting"], "Just before the store answers, only the last 5 minutes are left."],
            [["11:01", [o("30 lost"), o("30 lost"), o("30 lost"), d("5 sent")], "5 of 120 delivered"], "<b>Conclusion.</b> A bigger queue changes nothing. The retry time limit lost 115 reports' traces."],
        ] : [
            [["09:00", [g, g, g, g], "nothing waiting"], "Same outage. Retry limit 3 hours, queue on disk."],
            [["09:05", [w("5 waiting"), g, g, g], "queue 5 reports"], "Spans are written to the queue on disk."],
            [["09:30", [w("30 waiting"), g, g, g], "30 waiting"], "Nothing is old enough to give up."],
            [["10:00", [w("30 waiting"), w("30 waiting"), g, g], "60 waiting"], "The queue grows with the outage."],
            [["10:30", [w("30 waiting"), w("30 waiting"), w("30 waiting"), g], "90 waiting"], "A restart of the Collector would not empty it."],
            [["11:00", [w("30 waiting"), w("30 waiting"), w("30 waiting"), w("30 waiting")], "120 waiting"], "At most 600 spans: well inside 1,000 batches."],
            [["11:01", [d("30 sent"), d("30 sent"), d("30 sent"), d("30 sent")], "120 of 120 delivered"], "<b>Conclusion.</b> Nothing is lost. The price is disk space to size and watch."],
        ]);
    },
};
    }

    /* ==== Topic 48 */
    {
VIZ["fd48-slowburn"] = {
    title: "2% of reports turn slow and stay slow",
    legend: [["lg-act", "over its threshold"], ["lg-done", "rule quiet"], ["lg-out", "budget used"]],
    build() {
        const draw = ({ h, one, six, three, used, say }) => {
            const chip = (burn, limit) => ({ t: `burn ${burn}`, c: burn > limit ? "is-act" : "is-done" });
            return stackHTML(
                rowHTML("time", [{ t: h, c: "is-cmp" }]),
                rowHTML("1 h", [chip(one, 13.44), "page above 13.4"]),
                rowHTML("6 h", [chip(six, 5.6), "page above 5.6"]),
                rowHTML("3 days", [chip(three, 0.93), "ticket above 0.93"]),
                rowHTML("budget used", [{ t: used, c: "is-out" }]),
                rowHTML("result", [{ t: say, c: "is-cmp" }]),
            );
        };
        return playSteps(draw, [
            [{ h: "hour 0", one: 0, six: 0, three: 0, used: "0%", say: "all quiet" }, "From now on <code>2%</code> of reports take more than 30 seconds. That is <code>2 ÷ 0.5</code> = burn rate 4."],
            [{ h: "hour 1", one: 4, six: 0.67, three: 0.06, used: "0.6%", say: "no alert" }, "The 1-hour figure already reads 4. That is below 13.4, so nothing pages."],
            [{ h: "hour 6", one: 4, six: 4, three: 0.33, used: "3.6%", say: "no alert" }, "The last 6 hours are now all inside the problem. They read 4, still below 5.6."],
            [{ h: "hour 12", one: 4, six: 4, three: 0.67, used: "7.1%", say: "no alert" }, "The 3-day figure climbs slowly: <code>4 × 12 ÷ 72</code> = 0.67."],
            [{ h: "hour 17", one: 4, six: 4, three: 0.94, used: "10.1%", say: "ticket opened" }, "Past <code>16.8</code> hours the 3-day figure crosses 0.93. The 6-hour figure agrees, so a ticket opens."],
            [{ h: "day 3", one: 4, six: 4, three: 4, used: "43%", say: "ticket waiting" }, "If nobody takes the ticket, <code>43%</code> of the budget is gone after 3 days."],
            [{ h: "day 7", one: 4, six: 4, three: 4, used: "100%", say: "budget gone" }, "Day 7: the budget is empty, although no page ever rang."],
            [{ h: "day 7", one: 4, six: 4, three: 4, used: "100%", say: "freeze releases" }, "<b>Conclusion.</b> A slow leak is for a ticket, not a page. The price is that somebody must really read the tickets."],
        ]);
    },
};

VIZ["fd48-q1-night"] = {
    title: "One timeout in the night shift",
    legend: [["lg-out", "bad report"], ["lg-act", "what the rule does"], ["lg-done", "good"]],
    options: [
        { value: "lower", label: "1. Lower the target" },
        { value: "count", label: "2. Minimum of 3 bad" },
        { value: "probe", label: "3. Add a probe" },
    ],
    build(opt = "lower") {
        const draw = ({ hour, label = "last hour", rule, out, k = "is-cmp" }) => stackHTML(
            rowHTML(label, hour.map((x, i) => ({ t: x, c: x === "bad" || x === "fail" ? "is-out" : "is-done" }))),
            rowHTML("rule", [{ t: rule, c: "is-cmp" }]),
            rowHTML("result", [{ t: out, c: k }]),
        );
        const ok = ["ok", "ok", "ok", "ok"];
        const one = [...ok, "bad"];
        const lower = [
            [{ hour: ok, rule: "above 6.72% · target 99.5%", out: "quiet" }, "Four reports in the last hour, all good. The target is 99.5%."],
            [{ hour: one, rule: "above 6.72% · target 99.5%", out: "20% bad: PAGE", k: "is-act" }, "One times out. <code>1 ÷ 5</code> = 20%, far above 6.72%."],
            [{ hour: one, rule: "above 13.4% · target 99%", out: "20% bad: PAGE", k: "is-act" }, "Try 99%. The threshold doubles to <code>13.4%</code> and it still pages."],
            [{ hour: one, rule: "above 26.9% · target 98%", out: "quiet" }, "At 98% the threshold is <code>26.9%</code>. Now this failure is silent."],
            [{ hour: ["ok", "ok", "ok", "bad", "bad"], rule: "above 26.9% · target 98%", out: "40% bad: PAGE", k: "is-act" }, "Even at 98%, two timeouts in an hour page."],
            [{ hour: one, rule: "target 98% allows 152 bad", out: "promise is weaker", k: "is-out" }, "<b>Conclusion.</b> Lowering the target to quiet one page lets 152 reports in four weeks fail. Change it only if users are truly content."],
        ];
        const count = [
            [{ hour: ok, rule: "above 6.72% and 3 bad", out: "quiet" }, "The rule now needs a high share <b>and</b> at least 3 bad reports."],
            [{ hour: one, rule: "above 6.72% and 3 bad", out: "1 bad: log only" }, "One timeout: 20% bad, but only <code>1</code> bad report. No page."],
            [{ hour: ["ok", "ok", "ok", "bad", "bad"], rule: "above 6.72% and 3 bad", out: "2 bad: log only" }, "A second failure. Still below the count."],
            [{ hour: ["ok", "ok", "bad", "bad", "bad"], rule: "above 6.72% and 3 bad", out: "3 bad: PAGE", k: "is-act" }, "The third bad report pages. Three of five is clearly broken."],
            [{ hour: ["bad", "bad", "bad"], rule: "total outage at night", out: "PAGE after 24 to 36 min", k: "is-act" }, "In a total outage one report comes about every 12 minutes, so the third is slow to arrive."],
            [{ hour: ["bad", "bad", "bad", "ok"], rule: "guard on the long rule", out: "fewer false pages", k: "is-done" }, "<b>Conclusion.</b> A minimum count stops one-off pages. The price is a later page when traffic is thin."],
        ];
        const p = (hour, out, k, rule = "3 fails in a row") => ({ hour, label: "probes", rule, out, k });
        const probe = [
            [p(["ok"], "quiet"), "A test report goes through the front door every 5 minutes, day and night."],
            [p(["ok", "ok", "ok"], "quiet"), "Three good probes. No real report is needed to know the path works."],
            [p(["ok", "ok", "ok", "fail"], "1 fail: wait"), "One probe fails. It may be a blip."],
            [p(["ok", "ok", "ok", "fail", "fail"], "2 fails: wait"), "Five minutes later it fails again."],
            [p(["ok", "ok", "fail", "fail", "fail"], "3 fails: PAGE", "is-act"), "The third failure in a row pages, about 15 minutes after the trouble began."],
            [p(["fail", "fail", "fail"], "up to $4.61 a day", "is-out", "cost: 288 probes a day"), "<b>Conclusion.</b> A probe sees a dead service in a silent night. It costs model calls and imitates only one kind of report."],
        ];
        return playSteps(draw, opt === "lower" ? lower : opt === "count" ? count : probe);
    },
};

VIZ["fd48-q2-outage"] = {
    title: "Every call fails from 14:00 to 14:20",
    legend: [["lg-out", "calls failing"], ["lg-act", "page firing"], ["lg-done", "quiet"]],
    options: [
        { value: "one", label: "1. One long span" },
        { value: "two", label: "2. Long and short" },
    ],
    build(opt = "one") {
        const draw = ({ t, fail, hour, five, page }) => stackHTML(
            rowHTML("clock", [{ t, c: "is-cmp" }, { t: fail ? "calls fail" : "calls work", c: fail ? "is-out" : "is-done" }]),
            rowHTML("last 1 h", [{ t: hour, c: parseFloat(hour) > 6.72 ? "is-act" : "is-done" }]),
            opt === "two" ? rowHTML("last 5 min", [{ t: five, c: parseFloat(five) > 6.72 ? "is-act" : "is-done" }]) : "",
            rowHTML("page", [{ t: page, c: page.startsWith("firing") ? "is-act" : "is-done" }]),
        );
        const s = (t, fail, hour, five, page) => ({ t, fail, hour, five, page });
        const one = [
            [s("14:00", false, "0% bad", "0% bad", "quiet"), "One report a minute, all good. The threshold is <code>6.72%</code>."],
            [s("14:04", true, "6.7% bad", "80% bad", "quiet"), "4 bad of 60 is 6.67%, a hair below the line."],
            [s("14:05", true, "8.3% bad", "100% bad", "firing"), "The fifth bad report makes 8.3%. The page starts."],
            [s("14:20", true, "33% bad", "100% bad", "firing"), "20 reports have failed, <code>53%</code> of the budget."],
            [s("14:45", false, "33% bad", "0% bad", "firing"), "Calls have worked for 25 minutes. The hour still holds all 20 failures."],
            [s("15:15", false, "8.3% bad", "0% bad", "firing"), "The failures begin to leave the hour. 5 remain."],
            [s("15:16", false, "6.7% bad", "0% bad", "quiet"), "<b>Conclusion.</b> One long span pages at 14:05 but rings until 15:16, 56 minutes after the problem ended."],
        ];
        const two = [
            [s("14:00", false, "0% bad", "0% bad", "quiet"), "The same reports, now judged over two spans that must both be over the line."],
            [s("14:04", true, "6.7% bad", "80% bad", "quiet"), "The last 5 minutes are already high. The last hour is not."],
            [s("14:05", true, "8.3% bad", "100% bad", "firing"), "Both are over <code>6.72%</code>. The page starts at the same minute as before."],
            [s("14:11", true, "18% bad", "100% bad", "firing x2"), "The 6-hour rule joins: 11 bad of 360. Group the two into one notification."],
            [s("14:20", true, "33% bad", "100% bad", "firing x2"), "20 bad reports. A postmortem is due: over 20% of the budget."],
            [s("14:24", false, "33% bad", "20% bad", "firing x2"), "One bad report is still inside the last 5 minutes."],
            [s("14:25", false, "33% bad", "0% bad", "firing, 6 h rule"), "The last 5 minutes are clean, so the 1-hour rule stops."],
            [s("14:50", false, "33% bad", "0% bad", "quiet"), "<b>Conclusion.</b> The short span stops the fast page 5 minutes after recovery, the slower rule after 30. The hour still reads 33%, which belongs in the budget report."],
        ];
        return playSteps(draw, opt === "one" ? one : two);
    },
};
    }

    /* ==== Topic 49 */
    {
/* The 30-second deadline as a timeline: each segment is [start, length, label, state] */
const fd49Line = ({ work = [], waits = [], now = 0 }) => {
    const marks = (list) => list.map(([at, width, label, state]) => ({ at: at / 30, width: width / 30, label, state }));
    return timelineHTML(680, [
        { label: "work", marks: marks(work) },
        { label: "waiting", marks: marks(waits) },
    ], [{ at: 0, label: "0 s" }, { at: 0.5, label: "15 s" }, { at: 1, label: "30 s" }], now / 30);
};

VIZ["fd49-retry"] = {
    title: "FR-48213 meets a 529 and a 429 inside a 30-second deadline",
    legend: [["lg-act", "running now"], ["lg-done", "succeeded"], ["lg-out", "failed"], ["lg-cmp", "waiting"]],
    build() {
        const look = [0, 0.9, "", "n-cmp"];
        const a1 = [0.9, 0.6, "", "n-out"];
        const a2 = [1.8, 0.2, "", "n-out"];
        const w1 = [1.5, 0.3, "", "n-cmp"];
        const w2 = [2.0, 8.0, "8 s", "n-cmp"];
        const draw = ({ now, work, waits, status, left }) => stackHTML(
            fd49Line({ work, waits, now }),
            rowHTML("status", [{ t: status[0], c: status[1] }]),
            rowHTML("time left", [{ t: left, c: "" }]));
        return playSteps(draw, [
            [{ now: 0, status: ["report arrives", "is-act"], left: "30.0 s" }, "Report <code>FR-48213</code> arrives. The deadline for a proposal is <code>30</code> seconds."],
            [{ now: 0.9, work: [look], status: ["lookups done", "is-done"], left: "29.1 s" }, "Asset and procedure lookups take <code>0.9</code> s. The first model call starts."],
            [{ now: 1.5, work: [look, a1], status: ["529 overloaded_error", "is-out"], left: "28.5 s" }, "Attempt 1 fails with <code>529</code>. No server delay is given."],
            [{ now: 1.8, work: [look, a1], waits: [w1], status: ["backoff 0.3 s", "is-cmp"], left: "28.2 s" }, "The loop takes a random part of <code>0.5</code> s: here <code>0.3</code> s."],
            [{ now: 2.0, work: [look, a1, a2], waits: [w1], status: ["429, retry-after: 8", "is-out"], left: "28.0 s" }, "Attempt 2 returns <code>429</code> with <code>retry-after: 8</code>."],
            [{ now: 10.0, work: [look, a1, a2], waits: [w1, w2], status: ["waited 8 s", "is-cmp"], left: "20.0 s" }, "The server's delay is a minimum. A call of about <code>4.1</code> s still fits, so the loop waits."],
            [{ now: 10.0, work: [look, a1, a2, [10.0, 4.1, "call", "n-act"]], waits: [w1, w2], status: ["attempt 3 running", "is-act"], left: "20.0 s" }, "Attempt 3 is the last one allowed."],
            [{ now: 14.1, work: [look, a1, a2, [10.0, 4.1, "call", "n-done"]], waits: [w1, w2], status: ["200, proposal P1", "is-done"], left: "15.9 s" }, "<b>Conclusion.</b> The proposal arrives at <code>14.1</code> s, inside the target. The price: the dispatcher waited about 9 s longer than normal."],
        ]);
    },
};

VIZ["fd49-q1-layers"] = {
    title: "How many calls one report causes while the API answers 529",
    legend: [["lg-act", "retrying"], ["lg-done", "passes it up"], ["lg-out", "load on a sick API"]],
    options: [
        { value: "all", label: "1. Every layer retries" },
        { value: "one", label: "2. One layer, 3 attempts" },
    ],
    build(opt = "all") {
        const draw = ({ web, worker, sdk, calls, s = ["", "", ""], c = "is-out" }) => stackHTML(
            rowHTML("web form", [{ t: web, c: s[0] }]),
            rowHTML("worker", [{ t: worker, c: s[1] }]),
            rowHTML("SDK", [{ t: sdk, c: s[2] }]),
            rowHTML("API calls", [{ t: `${calls}`, c }]));
        const all = [
            [{ web: "try 1 of 4", worker: "idle", sdk: "idle", calls: 0, s: ["is-act", "", ""], c: "" }, "One report enters. Every layer is allowed four attempts."],
            [{ web: "try 1 of 4", worker: "try 1 of 4", sdk: "try 1 of 4", calls: 1, s: ["is-act", "is-act", "is-act"] }, "The first call reaches the API and gets <code>529</code>."],
            [{ web: "try 1 of 4", worker: "try 1 of 4", sdk: "gives up after 4", calls: 4, s: ["is-act", "is-act", "is-out"] }, "The SDK uses its four attempts."],
            [{ web: "try 1 of 4", worker: "try 2 of 4", sdk: "starts again", calls: 5, s: ["is-act", "is-act", "is-act"] }, "The worker retries, and the SDK starts from zero."],
            [{ web: "try 1 of 4", worker: "gives up after 4", sdk: "4 × 4 used", calls: 16, s: ["is-act", "is-out", "is-out"] }, "The worker is finished after <code>16</code> calls."],
            [{ web: "try 2 of 4", worker: "starts again", sdk: "starts again", calls: 17, s: ["is-act", "is-act", "is-act"] }, "Now the web form service retries, and everything below starts again."],
            [{ web: "try 4 of 4", worker: "try 4 of 4", sdk: "try 4 of 4", calls: 64, s: ["is-out", "is-out", "is-out"] }, "<b>Conclusion.</b> <code>4 × 4 × 4 = 64</code> calls for one report, and it still fails."],
        ];
        const one = [
            [{ web: "no retry", worker: "try 1 of 3", sdk: "max_retries 0", calls: 0, s: ["", "is-act", ""], c: "" }, "Only the worker may retry. It holds the deadline and the budget."],
            [{ web: "no retry", worker: "try 1 of 3", sdk: "one call", calls: 1, s: ["", "is-act", "is-act"], c: "is-act" }, "Attempt 1 gets <code>529</code>. The SDK passes it up."],
            [{ web: "no retry", worker: "wait with jitter", sdk: "one call", calls: 1, s: ["", "is-cmp", ""], c: "" }, "The worker checks the budget and the time left, then waits."],
            [{ web: "no retry", worker: "try 2 of 3", sdk: "one call", calls: 2, s: ["", "is-act", "is-act"], c: "is-act" }, "Attempt 2 gets <code>529</code> again."],
            [{ web: "no retry", worker: "try 3 of 3", sdk: "one call", calls: 3, s: ["", "is-act", "is-act"], c: "is-act" }, "Attempt 3 is the last."],
            [{ web: "passes it up", worker: "degraded view", sdk: "done", calls: 3, s: ["is-done", "is-done", "is-done"], c: "is-done" }, "<b>Conclusion.</b> At most <code>3</code> calls, then the dispatcher triages by hand. The price: no later attempt that might have worked."],
        ];
        return playSteps(draw, opt === "all" ? all : one);
    },
};

VIZ["fd49-q2-backlog"] = {
    title: "Clearing 40 waiting reports on an assumed quota of 30,000 tokens a minute",
    legend: [["lg-act", "sending now"], ["lg-done", "cleared"], ["lg-out", "dropped or refused"]],
    options: [
        { value: "burst", label: "1. Send everything at once" },
        { value: "steps", label: "2. Shed, then pace" },
    ],
    build(opt = "burst") {
        const draw = ({ minute, backlog, sent, k = "is-act", note }) => stackHTML(
            rowHTML("minute", [{ t: `${minute}`, c: "is-cmp" }]),
            rowHTML("sent", [{ t: sent, c: k }]),
            rowHTML("note", [{ t: note[0], c: note[1] }]),
            barsHTML([40, backlog], { 0: "is-aux", 1: backlog === 0 ? "is-done" : "is-act" }),
            rowHTML("bars", [{ t: "at the start: 40", c: "" }, { t: `now: ${backlog}`, c: "" }]));
        const burst = [
            [{ minute: 0, backlog: 40, sent: "nothing yet", k: "", note: ["14 already done by hand", ""] }, "The route is back. <code>40</code> reports wait."],
            [{ minute: 1, backlog: 40, sent: "40 requests", note: ["cache has expired", "is-cmp"] }, "A loop sends all of them within seconds. The 5-minute cache entry is gone."],
            [{ minute: 1, backlog: 40, sent: "40 requests", note: ["each reserves 8,000", "is-act"] }, "Each request reserves input plus <code>max_tokens</code>: plan on 6,000 + 2,000."],
            [{ minute: 1, backlog: 37, sent: "3 admitted", note: ["37 get 429", "is-out"] }, "Only <code>3</code> fit in 30,000 tokens."],
            [{ minute: 2, backlog: 37, sent: "37 retries", note: ["retries add load", "is-out"] }, "The refused calls come back together, and new reports compete with them."],
            [{ minute: 2, backlog: 37, sent: "14 are stale", k: "is-out", note: ["already triaged by hand", "is-out"] }, "<b>Conclusion.</b> A burst turns a recovered route into a wall of 429s, and part of the queue is work nobody needs."],
        ];
        const steps = [
            [{ minute: 0, backlog: 40, sent: "nothing yet", k: "", note: ["14 already done by hand", "is-cmp"] }, "The route is back. <code>40</code> reports wait."],
            [{ minute: 0, backlog: 26, sent: "nothing yet", k: "", note: ["14 stale: dropped", "is-out"] }, "Shed first: <code>26</code> reports are left to send."],
            [{ minute: 1, backlog: 26, sent: "4 live", note: ["one call writes the cache", ""] }, "Minute 1: the cache write takes 10,000, so only the <code>4</code> live reports fit."],
            [{ minute: 2, backlog: 25, sent: "4 live + 1 old", note: ["5 calls = 27,500", ""] }, "Minute 2: warm calls take 5,500, so one old report fits beside the live ones."],
            [{ minute: 3, backlog: 24, sent: "4 live + 1 old", note: ["one slot a minute", ""] }, "The backlog falls by one a minute."],
            [{ minute: 14, backlog: 13, sent: "4 live + 1 old", note: ["half way", "is-cmp"] }, "Dispatchers keep triaging by hand, which also shortens the queue."],
            [{ minute: 27, backlog: 0, sent: "4 live + 1 old", k: "is-done", note: ["queue empty", "is-done"] }, "<b>Conclusion.</b> The queue clears after <code>27</code> minutes without new 429s. The price is time; a quota of 60,000 would take 5 minutes."],
        ];
        return playSteps(draw, opt === "burst" ? burst : steps);
    },
};

VIZ["fd49-q3-stream"] = {
    title: "A stream for FR-48213 fails after 3.9 seconds",
    legend: [["lg-act", "arriving"], ["lg-done", "complete"], ["lg-out", "broken"]],
    options: [
        { value: "show", label: "1. Show what arrived" },
        { value: "resend", label: "2. Discard and resend" },
    ],
    build(opt = "show") {
        const draw = ({ clock, status, screen, draft = ["none", "is-ghost"] }) => stackHTML(
            rowHTML("clock", [{ t: clock, c: "is-cmp" }]),
            rowHTML("stream", [{ t: status[0], c: status[1] }]),
            rowHTML("screen", [{ t: screen[0], c: screen[1] }]),
            rowHTML("draft", [{ t: draft[0], c: draft[1] }]));
        const start = [
            [{ clock: "0.9 s", status: ["request sent", "is-act"], screen: ["empty", "is-ghost"] }, "The lookups are done and the streaming request is sent."],
            [{ clock: "1.5 s", status: ["200 OK", "is-done"], screen: ["empty", "is-ghost"] }, "The status is <code>200</code>. No text yet."],
            [{ clock: "2.6 s", status: ["text_delta", "is-act"], screen: ["Proposed priority:", "is-act"] }, "The first words appear."],
            [{ clock: "3.4 s", status: ["text_delta", "is-act"], screen: ["Proposed priority: P1. Water is", "is-act"] }, "More text. The draft work order has not arrived."],
            [{ clock: "3.9 s", status: ["error: overloaded_error", "is-out"], screen: ["Proposed priority: P1. Water is", "is-act"] }, "An <code>error</code> event arrives inside the stream. The HTTP status is still 200."],
        ];
        const show = start.concat([
            [{ clock: "30 s", status: ["ended", "is-out"], screen: ["Proposed priority: P1. Water is", "is-out"] }, "<b>Conclusion.</b> The half sentence stays on screen, with no draft and no warning. The dispatcher cannot tell that it failed."],
        ]);
        const resend = start.concat([
            [{ clock: "4.4 s", status: ["request sent again", "is-act"], screen: ["no proposal yet", "is-cmp"] }, "The partial text is removed. After a <code>0.5</code> s wait, a full call still fits."],
            [{ clock: "8.5 s", status: ["message_stop", "is-done"], screen: ["complete proposal, P1", "is-done"], draft: ["draft-FR-48213 waiting", "is-done"] }, "<b>Conclusion.</b> A whole answer arrives at <code>8.5</code> s. The price: the first attempt is thrown away."],
        ]);
        return playSteps(draw, opt === "show" ? show : resend);
    },
};

VIZ["fd49-q4-breaker"] = {
    title: "The breaker during a failing model route",
    legend: [["lg-done", "proposal"], ["lg-act", "call being made"], ["lg-out", "failed or open"]],
    options: [
        { value: "server", label: "1. Server-side fallback" },
        { value: "first", label: "2. First-party API" },
        { value: "breaker", label: "3. Breaker, degraded" },
    ],
    build(opt = "server") {
        const route = ({ answer, then, screen }) => stackHTML(
            rowHTML("request", [{ t: "live report", c: "is-cmp" }]),
            rowHTML("answer", [{ t: answer[0], c: answer[1] }]),
            rowHTML("next", [{ t: then[0], c: then[1] }]),
            rowHTML("screen", [{ t: screen[0], c: screen[1] }]));
        const wait = ["waiting", "is-cmp"], none = ["no proposal", "is-out"];
        if (opt === "server") return playSteps(route, [
            [{ answer: ["not sent", "is-ghost"], then: ["fallback listed", ""], screen: wait }, "The request lists a fallback model, in the hope that it covers outages."],
            [{ answer: ["sent", "is-act"], then: ["fallback listed", ""], screen: wait }, "The request goes to the first model."],
            [{ answer: ["529 overloaded_error", "is-out"], then: ["fallback listed", ""], screen: wait }, "The first model is overloaded."],
            [{ answer: ["529 overloaded_error", "is-out"], then: ["refusal? no", "is-act"], screen: wait }, "Server-side fallback acts only on a safety refusal. This is not one."],
            [{ answer: ["529 overloaded_error", "is-out"], then: ["fallback not used", "is-out"], screen: wait }, "The error comes back unchanged."],
            [{ answer: ["529 overloaded_error", "is-out"], then: ["fallback not used", "is-out"], screen: none }, "<b>Conclusion.</b> The setting does nothing for an outage. Failover for availability is your own code."],
        ]);
        if (opt === "first") return playSteps(route, [
            [{ answer: ["529 overloaded_error", "is-out"], then: ["choose a target", "is-act"], screen: wait }, "The production route fails. Another route is tempting."],
            [{ answer: ["529 overloaded_error", "is-out"], then: ["first-party API?", "is-act"], screen: wait }, "The first-party API may well be healthy."],
            [{ answer: ["529 overloaded_error", "is-out"], then: ["global or us only", "is-out"], screen: wait }, "It offers inference only as <code>global</code> or <code>us</code>."],
            [{ answer: ["529 overloaded_error", "is-out"], then: ["rule: stay in EU", "is-out"], screen: wait }, "Customer data at Tarn Valley Water must stay in the EU."],
            [{ answer: ["529 overloaded_error", "is-out"], then: ["route refused", "is-out"], screen: wait }, "The report has a name and an address, so it may not be sent."],
            [{ answer: ["529 overloaded_error", "is-out"], then: ["route refused", "is-out"], screen: ["triage by hand", "is-done"] }, "<b>Conclusion.</b> A target must be allowed before it is useful. Here the right move is hand triage."],
        ]);
        const code = ["if open and under 30 s: degraded view", "call the model", "on success: close, show proposal", "5th failure: open the breaker", "show degraded view"];
        const draw = ({ t, fails, state, view, at }) => splitHTML(
            stackHTML(
                rowHTML("clock", [{ t: `t = ${t} s`, c: "is-cmp" }]),
                rowHTML("breaker", [{ t: state[0], c: state[1] }]),
                rowHTML("failures", [{ t: `${fails}`, c: fails >= 5 ? "is-out" : "" }]),
                rowHTML("screen", [{ t: view[0], c: view[1] }])),
            code, { [at]: "is-act" }, { head: "worker rule" });
        const closed = ["closed", "is-done"], open = ["open", "is-out"];
        const deg = ["degraded view", "is-cmp"];
        return playSteps(draw, [
            [{ t: 0, fails: 1, state: closed, view: deg, at: 1 }, "The first call fails. The report is shown without a proposal."],
            [{ t: 15, fails: 2, state: closed, view: deg, at: 4 }, "Next report, 15 s later: it fails too."],
            [{ t: 45, fails: 4, state: closed, view: deg, at: 4 }, "Four failures. The breaker is still closed."],
            [{ t: 60, fails: 5, state: open, view: deg, at: 3 }, "The fifth failure opens the breaker."],
            [{ t: 75, fails: 5, state: open, view: deg, at: 0 }, "No call is made. The dispatcher gets the degraded view at once."],
            [{ t: 90, fails: 5, state: ["probe", "is-act"], view: deg, at: 1 }, "30 s have passed, so one test call goes out."],
            [{ t: 90, fails: 0, state: closed, view: ["proposal", "is-done"], at: 2 }, "The probe succeeds. The breaker closes."],
            [{ t: 105, fails: 0, state: closed, view: ["proposal", "is-done"], at: 1 }, "<b>Conclusion.</b> Calls stop while the route is broken and resume on evidence. The price: recovery is noticed up to 30 s late."],
        ]);
    },
};
    }

    /* ==== Topic 50 */
    {
VIZ["fd50-incident"] = {
    title: "Version 14: from a wrong proposal to a finished action",
    legend: [["lg-act", "happening now"], ["lg-done", "done"], ["lg-out", "harm"]],
    build() {
        const names = ["declare", "roles", "mitigate", "verify", "close", "learn"];
        const draw = ({ t, ver, vs, step, cmd, sent }) => stackHTML(
            rowHTML("time UTC", [{ t, c: "is-cmp" }]),
            rowHTML("rules", [{ t: ver, c: vs }]),
            rowHTML("command", [cmd ? { t: cmd, c: cmd === "closed" ? "is-done" : "is-act" } : { t: "nobody yet", c: "is-ghost" }]),
            rowHTML("steps", names.map((n, i) => ({ t: n, c: i < step ? "is-done" : i === step ? "is-act" : "is-ghost" }))),
            rowHTML("reports", [{ t: sent[0], c: sent[1] }]),
        );
        return playSteps(draw, [
            [{ t: "13:05", ver: "version 14", vs: "is-out", step: -1, sent: ["FR-51877 proposed P3", "is-out"] }, "A report of a flooded road is proposed as <code>P3</code>. The dispatcher raises it to <code>P1</code>."],
            [{ t: "13:24", ver: "version 14", vs: "is-out", step: 0, sent: ["users see it", "is-out"] }, "Ines has read the reason. Users can see the fault, so she declares."],
            [{ t: "13:25", ver: "version 14", vs: "is-out", step: 1, cmd: "Ines; Lukas operates", sent: ["more arrive", "is-cmp"] }, "One commander, one person on the system. You are the backup."],
            [{ t: "13:31", ver: "version 13", vs: "is-done", step: 2, cmd: "Ines; Lukas operates", sent: ["31 made under v14", "is-cmp"] }, "Lukas rolls back. No new proposal comes from version <code>14</code>."],
            [{ t: "13:45", ver: "version 13", vs: "is-done", step: 3, cmd: "Ines; Lukas operates", sent: ["re-reading 31 drafts", "is-act"] }, "The rollback does not repair drafts already made. People re-read each one."],
            [{ t: "14:45", ver: "version 13", vs: "is-done", step: 4, cmd: "Ines; Lukas operates", sent: ["31 of 31 checked", "is-done"] }, "The exit criteria are met, and Ines closes the incident."],
            [{ t: "next days", ver: "version 13", vs: "is-done", step: 5, cmd: "closed", sent: ["postmortem, actions", "is-act"] }, "The blameless postmortem asks how an untested version could be released."],
            [{ t: "later", ver: "version 13", vs: "is-done", step: 6, cmd: "closed", sent: ["actions checked done", "is-done"] }, "<b>Conclusion.</b> Declare, command, mitigate, verify, learn. The price is people's time, paid on purpose."],
        ]);
    },
};

VIZ["fd50-q1-rollback"] = {
    title: "What to do first at 13:20",
    legend: [["lg-act", "running now"], ["lg-done", "safe"], ["lg-out", "harm goes on"]],
    options: [
        { value: "diagnose", label: "1. Find the cause first" },
        { value: "rollback", label: "2. Roll back first" },
    ],
    build(opt = "diagnose") {
        const draw = ({ t, work, ws = "is-act", ver, n }) => stackHTML(
            rowHTML("time", [{ t, c: "is-cmp" }]),
            rowHTML("team", [{ t: work, c: ws }]),
            rowHTML("rules", [{ t: `version ${ver}`, c: ver === 14 ? "is-out" : "is-done" }]),
            rowHTML("under v14", [{ t: `${n} reports`, c: ver === 14 ? "is-out" : "is-cmp" }]),
        );
        const diagnose = [
            [{ t: "13:20", work: "open the new rules", ver: 14, n: 29 }, "29 reports have been proposed under version <code>14</code>. The team starts reading it."],
            [{ t: "13:35", work: "reproduce the case", ver: 14, n: 32 }, "Reproducing takes time. New reports still get version <code>14</code>."],
            [{ t: "13:55", work: "form a theory", ver: 14, n: 36 }, "A theory appears. It may be wrong."],
            [{ t: "14:10", work: "write a new paragraph", ver: 14, n: 39 }, "A new wording is written under pressure."],
            [{ t: "14:25", work: "test the new wording", ver: 14, n: 42 }, "Testing is needed, and it also takes time."],
            [{ t: "14:40", work: "release it", ver: 15, n: 45, ws: "is-cmp" }, "<b>Conclusion.</b> About 45 reports passed through the bad version, and the fix is brand new."],
        ];
        const rollback = [
            [{ t: "13:20", work: "judge the impact", ver: 14, n: 29 }, "A <code>P1</code> was proposed as <code>P3</code>. Users are affected."],
            [{ t: "13:24", work: "declare, assign roles", ver: 14, n: 30 }, "Ines takes command. Lukas operates."],
            [{ t: "13:31", work: "roll back", ver: 13, n: 31 }, "Version <code>13</code> passed the release bar before. It runs again."],
            [{ t: "13:35", work: "replay FR-51877", ver: 13, n: 31, ws: "is-cmp" }, "The case is replayed and comes out as <code>P1</code>."],
            [{ t: "14:00", work: "re-read the drafts", ver: 13, n: 31, ws: "is-cmp" }, "The drafts made under version <code>14</code> are checked by people."],
            [{ t: "14:45", work: "close, then diagnose", ver: 13, n: 31, ws: "is-done" }, "<b>Conclusion.</b> The harm stopped at 31 reports. The price: the wanted improvement waits."],
        ];
        return playSteps(draw, opt === "diagnose" ? diagnose : rollback);
    },
};

VIZ["fd50-q2-loop"] = {
    title: "20 reports that cannot be saved",
    legend: [["lg-act", "calling the model"], ["lg-done", "stopped"], ["lg-out", "waste"]],
    options: [
        { value: "budget", label: "1. Wait for the budget alert" },
        { value: "cap", label: "2. Three attempts, then park" },
    ],
    build(opt = "budget") {
        const draw = ({ t, q, qs, calls, cost, cs = "is-cmp", who }) => stackHTML(
            rowHTML("clock", [{ t, c: "is-cmp" }]),
            rowHTML("20 reports", [{ t: q, c: qs }]),
            rowHTML("calls", [{ t: calls, c: cs }]),
            rowHTML("cost", [{ t: cost, c: cs }]),
            rowHTML("person", [who ? { t: who, c: "is-done" } : { t: "not told", c: "is-ghost" }]),
        );
        const budget = [
            [{ t: "Fri 18:00", q: "saving fails", qs: "is-out", calls: "20", cost: "$0.15" }, "The first pass calls the model 20 times. Every save fails."],
            [{ t: "Fri 18:01", q: "back on queue", qs: "is-act", calls: "40", cost: "$0.30" }, "A minute later every report is called again."],
            [{ t: "Fri 19:00", q: "looping", qs: "is-act", calls: "1,200", cost: "$8.94", cs: "is-out" }, "After one hour: <code>1,200</code> calls."],
            [{ t: "Sat 00:00", q: "looping", qs: "is-act", calls: "7,200", cost: "$53.64", cs: "is-out" }, "Nothing in the loop counts attempts, so nothing ends it."],
            [{ t: "Sat 04:00", q: "looping", qs: "is-act", calls: "12,000", cost: "$89.40", cs: "is-out" }, "The budget figures are refreshed only a few times a day."],
            [{ t: "Sat 08:00", q: "looping", qs: "is-out", calls: "16,800", cost: "$125.16", cs: "is-out", who: "sees it" }, "<b>Conclusion.</b> A late alarm reports the loss and does not stop it."],
        ];
        const cap = [
            [{ t: "Fri 18:00", q: "attempt 1 fails", qs: "is-out", calls: "20", cost: "$0.15" }, "Each report has a counter. It now reads <code>1</code>."],
            [{ t: "Fri 18:01", q: "attempt 2 fails", qs: "is-out", calls: "40", cost: "$0.30" }, "The counter reads <code>2</code>. One more try is allowed."],
            [{ t: "Fri 18:02", q: "attempt 3 fails", qs: "is-out", calls: "60", cost: "$0.45" }, "Third failure: the limit is reached."],
            [{ t: "Fri 18:03", q: "parked", qs: "is-done", calls: "60", cost: "$0.45", cs: "is-done" }, "The reports leave the queue. No further call is made."],
            [{ t: "Fri 18:03", q: "parked", qs: "is-done", calls: "60", cost: "$0.45", cs: "is-done", who: "alerted" }, "An alert goes out while the fault is three minutes old."],
            [{ t: "Fri 18:10", q: "triaged by hand", qs: "is-done", calls: "60", cost: "$0.45", cs: "is-done", who: "desk" }, "<b>Conclusion.</b> A cap ends the loop at 60 calls. The price: a person must handle parked reports."],
        ];
        return playSteps(draw, opt === "budget" ? budget : cap);
    },
};
    }

    /* ==== Topic 51 */
    {
VIZ["fd51-settle"] = {
    title: "What one storm minute takes from the Bedrock quota",
    legend: [["lg-act", "happening now"], ["lg-done", "settled"], ["lg-idle", "free of quota"]],
    build() {
        const draw = ({ phase, used, parts, s }) => stackHTML(
            rowHTML("step", [{ t: phase, c: "is-cmp" }]),
            rowHTML("this call", parts.map(([t, c]) => ({ t, c }))),
            rowHTML("quota used", [{ t: used, c: s }]));
        return playSteps(draw, [
            [{ phase: "report arrives", used: "0 of 30,000", parts: [["4,500 prefix", ""], ["1,500 new", ""], ["max 2,000", ""]], s: "" },
                "A storm report arrives. The call has a 4,500-token cached prefix, 1,500 new tokens and <code>max_tokens</code> 2,000. The assumed quota is 30,000 a minute."],
            [{ phase: "admission", used: "8,000 (cautious)", parts: [["4,500 prefix", "is-act"], ["1,500 new", "is-act"], ["max 2,000", "is-act"]], s: "is-act" },
                "At the start Bedrock deducts input plus <code>max_tokens</code>. The course plans on the cautious sum: 6,000 + 2,000 = <b>8,000</b>."],
            [{ phase: "writing", used: "8,000, adjusting", parts: [["prefix: read", "is-ghost"], ["1,500 new", "is-done"], ["400 output", "is-act"]], s: "is-cmp" },
                "The model writes. The deduction is adjusted as real output tokens appear."],
            [{ phase: "settle", used: "5,500", parts: [["prefix: read", "is-ghost"], ["1,500", "is-done"], ["400 × 10", "is-act"]], s: "is-act" },
                "At the end it settles to 1,500 + 10 × 400 = <b>5,500</b>. The unused rest of the reservation returns to the quota."],
            [{ phase: "4 calls", used: "22,000 = 73%", parts: [["4 × 1,500", "is-done"], ["4 × 4,000", "is-done"]], s: "is-done" },
                "Four such calls make the storm minute: <code>22,000</code> quota tokens."],
            [{ phase: "cache cold", used: "40,000 = 133%", parts: [["4 × 6,000", "is-act"], ["4 × 4,000", "is-done"]], s: "is-act" },
                "Without cache reads each call takes 6,000 + 4,000, and the minute needs 40,000: more than the quota."],
            [{ phase: "the bill", used: "billed: 6,400 a call", parts: [["6,000 input", "is-cmp"], ["400 output", "is-cmp"]], s: "is-cmp" },
                "The bill ignores the burndown. It counts real tokens, each kind at its own price."],
            [{ phase: "takeaway", used: "plan in quota tokens", parts: [["output × 10", "is-done"], ["cache read × 0", "is-done"]], s: "is-done" },
                "<b>Conclusion.</b> Size Bedrock in quota tokens, not billed tokens. Output counts ten times and cache reads not at all; the price of a warm cache is keeping the prefix unchanged."],
        ]);
    },
};

VIZ["fd51-q1-quota"] = {
    title: "Storm minute against a 30,000 TPM account (assumed)",
    legend: [["lg-act", "call now"], ["lg-done", "admitted"], ["lg-out", "throttled"]],
    options: [
        { value: "naive", label: "1. Add input and output" },
        { value: "right", label: "2. Burndown, then cache" },
    ],
    build(opt = "naive") {
        const draw = ({ calls, sum, s, tag }) => stackHTML(
            rowHTML("calls", calls.map(([t, c]) => ({ t, c }))),
            rowHTML("quota", [{ t: sum, c: s }, "limit 30,000"]),
            rowHTML("status", [{ t: tag, c: s }]));
        const st = (n, last) => [1, 2, 3, 4].map((i) => [`call ${i}`, i < n ? "is-done" : i === n ? last : ""]);
        if (opt === "naive") {
            return playSteps(draw, [
                [{ calls: st(0, ""), sum: "plan: 25,600", s: "", tag: "looks fine" }, "The spreadsheet adds 6,000 input and 400 output: <code>4 × 6,400 = 25,600</code>, under 30,000."],
                [{ calls: st(1, "is-act"), sum: "10,000", s: "is-act", tag: "admitted" }, "The first call really takes 6,000 + 10 × 400 = <code>10,000</code>."],
                [{ calls: st(2, "is-act"), sum: "20,000", s: "is-act", tag: "admitted" }, "The second call brings the minute to 20,000."],
                [{ calls: st(3, "is-act"), sum: "30,000", s: "is-act", tag: "quota used up" }, "The third call takes the last of the quota."],
                [{ calls: st(4, "is-out"), sum: "40,000 needed", s: "is-out", tag: "throttled" }, "The fourth report is throttled, although the sheet said it fits."],
                [{ calls: [["call 1", "is-done"], ["call 2", "is-done"], ["call 3", "is-done"], ["by hand?", "is-out"]], sum: "1 of 4 short", s: "is-out", tag: "plan was wrong" },
                    "<b>Conclusion.</b> Counting output once hides a quarter of the storm's reports. The fix costs a few lines of arithmetic before go-live."],
            ]);
        }
        return playSteps(draw, [
            [{ calls: st(0, ""), sum: "plan: 22,000", s: "", tag: "prefix marked" }, "With a cache marker a warm call takes 1,500 + 10 × 400 = <code>5,500</code> quota tokens."],
            [{ calls: st(1, "is-act"), sum: "5,500", s: "is-act", tag: "admitted" }, "Call 1 reads the prefix that earlier reports wrote."],
            [{ calls: st(2, "is-act"), sum: "11,000", s: "is-act", tag: "admitted" }, "Call 2: 11,000."],
            [{ calls: st(3, "is-act"), sum: "16,500", s: "is-act", tag: "admitted" }, "Call 3: 16,500."],
            [{ calls: st(4, "is-act"), sum: "22,000", s: "is-act", tag: "admitted" }, "Call 4: 22,000. The whole storm minute fits."],
            [{ calls: st(5, ""), sum: "8,000 spare", s: "is-done", tag: "ask for more" },
                "<b>Conclusion.</b> Four calls fit with 8,000 to spare. The price: a cold cache makes a call take 10,000 again, so ask for a higher quota too."],
        ]);
    },
};

VIZ["fd51-q2-backfill"] = {
    title: "A backfill beside the live desk on an assumed 30,000 TPM",
    legend: [["lg-act", "backfill"], ["lg-done", "live report served"], ["lg-out", "starved"]],
    options: [
        { value: "all", label: "1. Send everything" },
        { value: "pace", label: "2. Pace with a reserve" },
    ],
    build(opt = "all") {
        const draw = ({ t, job, live, a, b }) => stackHTML(
            rowHTML("time", [{ t, c: "is-cmp" }]),
            rowHTML("backfill", [{ t: job, c: a }]),
            rowHTML("live desk", [{ t: live, c: b }]));
        if (opt === "all") {
            return playSteps(draw, [
                [{ t: "start", job: "212,000 waiting", live: "quota free", a: "", b: "is-done" }, "The script is ready to start all calls at once, on the same quota as the desk."],
                [{ t: "second 1", job: "takes all quota", live: "quota empty", a: "is-act", b: "is-out" }, "The job fills the minute's quota with a handful of calls."],
                [{ t: "second 5", job: "most throttled", live: "FR-48213 waits", a: "is-out", b: "is-out" }, "FR-48213 arrives: a P1. Its call competes with thousands of others."],
                [{ t: "second 10", job: "retries pile up", live: "throttled", a: "is-act", b: "is-out" }, "Automatic retries add more load to a full quota."],
                [{ t: "second 30", job: "still retrying", live: "deadline missed", a: "is-act", b: "is-out" }, "The 30-second target is missed. The dispatcher must triage by hand."],
                [{ t: "later", job: "slow progress", live: "desk blocked", a: "is-out", b: "is-out" },
                    "<b>Conclusion.</b> A job with no pace takes the quota that live reports need. Speed for Monday is paid for by the desk."],
            ]);
        }
        return playSteps(draw, [
            [{ t: "start", job: "212,000 queued", live: "1 call a minute", a: "", b: "is-done" }, "At the normal peak the desk needs one call a minute: <code>5,500</code> of the 30,000."],
            [{ t: "minute 1", job: "4 calls", live: "served", a: "is-act", b: "is-done" }, "Four more calls fit beside it. The job sends them one after another."],
            [{ t: "storm", job: "paused", live: "22,000 served", a: "is-cmp", b: "is-done" }, "A storm brings 4 reports a minute. The job pauses and remembers where it stopped."],
            [{ t: "Monday", job: "a small part done", live: "served", a: "is-out", b: "is-done" }, "Monday arrives with most of the orders still waiting. Lukas was told on day one."],
            [{ t: "day 37", job: "212,000 done", live: "never blocked", a: "is-done", b: "is-done" }, "At four a minute without pauses the job needs <code>36.8</code> days. Storm pauses add to that."],
            [{ t: "what if", job: "quota raised", live: "served", a: "is-cmp", b: "is-done" },
                "<b>Conclusion.</b> The desk stays safe, and the quota sets the date. A raised quota of 600,000 would bring it down to about 65 hours."],
        ]);
    },
};

VIZ["fd51-q4-bill"] = {
    title: "From one call to a year and a district bill",
    legend: [["lg-act", "new figure"], ["lg-done", "agreed"], ["lg-cmp", "assumption"]],
    options: [
        { value: "one", label: "1. Quote one number" },
        { value: "range", label: "2. Range and tags" },
    ],
    build(opt = "one") {
        const draw = ({ volume, price, range, north, east }) => stackHTML(
            rowHTML("volume", [{ t: volume[0], c: volume[1] }]),
            rowHTML("per call", [{ t: price[0], c: price[1] }]),
            rowHTML("a year", range.map(([t, c]) => ({ t, c }))),
            rowHTML("North", [{ t: north[0], c: north[1] }]),
            rowHTML("East", [{ t: east[0], c: east[1] }]));
        const none = ["-", ""];
        const base = { volume: ["98,800 reports", "is-done"], price: ["$0.00745", "is-done"], range: [["$736", "is-done"]], north: none, east: none };
        if (opt === "one") {
            const q = { volume: ["one week", "is-cmp"], price: none, range: [none], north: none, east: none };
            return playSteps(draw, [
                [q, "Tom Reiner asks for the year. The quick way starts from this week's invoice."],
                [{ ...q, price: ["invoice, mixed", "is-act"] }, "The invoice mixes live triage with test and eval runs."],
                [{ ...q, price: ["invoice, mixed", ""], range: [["week × 52", "is-act"]] }, "Multiply by 52, whether the week was quiet or stormy."],
                [{ ...q, range: [["one number", "is-done"]] }, "The number goes into the budget with no assumptions beside it."],
                [{ ...q, volume: ["after upgrade", "is-act"], range: [["one number", "is-out"]] }, "A model upgrade makes answers longer. Nobody can say why the figure is now wrong."],
                [{ ...q, volume: ["after upgrade", ""], range: [["one number", "is-out"]], north: ["no tag", "is-out"], east: ["no tag", "is-out"] },
                    "<b>Conclusion.</b> One number is fast, but it cannot be explained, updated or split by district."],
            ]);
        }
        return playSteps(draw, [
            [{ volume: ["1,900 a week", ""], price: none, range: [none], north: none, east: none }, "Start from the volume the utility agrees with."],
            [{ ...base, volume: ["98,800 reports", "is-act"], price: none, range: [none] }, "1,900 × 52 = 98,800 reports a year."],
            [{ ...base, price: ["$0.00745", "is-act"], range: [none] }, "A cached call costs $0.00745 at the first-party list price, cache writes not counted."],
            [{ ...base, range: [["$736", "is-act"]] }, "The base case is about <code>$736</code> a year."],
            [{ ...base, range: [["$736", "is-done"], ["$1,131 if 2× output", "is-cmp"], ["+ $166 evals", "is-cmp"]] }, "Then the range: output might double, and a weekly eval run adds $166."],
            [{ ...base, north: ["FR-48213: $0.00745", "is-act"] }, "Each call is tagged with its district. FR-48213 goes to North."],
            [{ ...base, north: ["$0.00745", "is-done"], east: ["FR-48219: $0.00745", "is-act"] }, "FR-48219 goes to East."],
            [{ ...base, north: ["$0.00745", "is-done"], east: ["$0.01890", "is-act"] }, "FR-48226, also East, had a longer answer: the East sum is now $0.01890."],
            [{ ...base, range: [["$736 to $1,131", "is-done"], ["+ evals $166", "is-done"]], north: ["$0.00745", "is-done"], east: ["$0.01890", "is-done"] },
                "<b>Conclusion.</b> Give a range with its assumptions, and tag calls so the bill can be split. The sum is an estimate: the invoice decides."],
        ]);
    },
};
    }

    /* ==== Topic 52 */
    {
VIZ["fd52-open"] = {
    title: "One vague ask becomes a first version",
    legend: [["lg-act", "saying now"], ["lg-done", "settled"], ["lg-cmp", "still open"]],
    build() {
        const draw = ({ ask = "is-cmp", q = [], opts = [], first = [], check = [] }) => stackHTML(
            rowHTML("ask", [{ t: "Triage is too slow", c: ask }]),
            rowHTML("questions", q.length ? q : [{ t: "none yet", c: "is-ghost" }]),
            rowHTML("options", opts.length ? opts : [{ t: "none yet", c: "is-ghost" }]),
            rowHTML("version 1", first.length ? first : [{ t: "not chosen", c: "is-ghost" }]),
            rowHTML("check", check.length ? check : [{ t: "not named", c: "is-ghost" }]));
        const d = (t) => ({ t, c: "is-done" }), a = (t) => ({ t, c: "is-act" }), o = (t) => ({ t, c: "is-out" });
        const q = [d("where do 6 min go?"), d("what may we write?")];
        return playSteps(draw, [
            [{}, "The interviewer states a problem in one sentence. Nothing is settled yet."],
            [{ ask: "is-act" }, "Restate it: <b>faster triage, without more wrong priorities</b>. Wait for a yes."],
            [{ ask: "is-done", q: [a("where do 6 min go?")] }, "Ask about the work: where do the <code>6</code> minutes go?"],
            [{ ask: "is-done", q: [d("where do 6 min go?"), a("what may we write?")] }, "Ask about limits: which systems may be written to?"],
            [{ ask: "is-done", q, opts: [a("show history"), a("propose priority"), a("auto-dispatch")] }, "Lay out three options. Each has a cost."],
            [{ ask: "is-done", q, opts: [d("show history"), { t: "propose priority", c: "is-cmp" }, o("auto-dispatch")] }, "Commit: history first. Automatic dispatch is ruled out, because a person must approve."],
            [{ ask: "is-done", q, opts: [d("show history"), { t: "propose priority", c: "is-cmp" }, o("auto-dispatch")], first: [a("history beside report")] }, "Cut the smallest useful version. It reads only and writes nothing."],
            [{ ask: "is-done", q, opts: [d("show history"), { t: "propose priority", c: "is-cmp" }, o("auto-dispatch")], first: [d("history beside report")], check: [a("minutes per report")] }, "Name the measurement before anyone builds."],
            [{ ask: "is-done", q, opts: [d("show history"), a("propose priority"), o("auto-dispatch")], first: [d("history beside report")], check: [d("minutes per report")] }, "<b>Conclusion.</b> Ask, choose, cut, measure, then expand. The price is leaving good ideas out of version one, and saying so."],
        ]);
    },
};

VIZ["fd52-q1-perfect"] = {
    title: "Two weeks to make triage faster",
    legend: [["lg-act", "working on now"], ["lg-done", "usable by the desk"], ["lg-cmp", "load, or waiting"], ["lg-out", "not usable"]],
    options: [
        { value: "all", label: "1. Design everything" },
        { value: "cut", label: "2. Cut and expand" },
    ],
    build(opt = "all") {
        const names = ["intake", "model", "screen", "write-back", "monitoring"];
        const draw = ({ parts, usable, k = "is-out", load = "24 min of work each minute" }) => stackHTML(
            rowHTML("parts", parts.map(([t, c]) => ({ t, c }))),
            rowHTML("desk gets", [{ t: usable, c: k }]),
            rowHTML("storm load", [{ t: load, c: "is-cmp" }]));
        const all = (states) => names.map((n, i) => [n, states[i] || ""]);
        const steps = opt === "all" ? [
            [{ parts: all([]), usable: "nothing yet" }, "Five boxes, two weeks, and no question asked."],
            [{ parts: all(["is-act"]), usable: "nothing yet" }, "Intake is designed for every channel at once."],
            [{ parts: all(["is-cmp", "is-act"]), usable: "nothing yet" }, "Then the model. The intake is not finished."],
            [{ parts: all(["is-cmp", "is-cmp", "is-act"]), usable: "nothing yet" }, "Then the screen. Nothing runs from end to end."],
            [{ parts: all(["is-cmp", "is-cmp", "is-cmp", "is-act"]), usable: "nothing yet" }, "Write-back is the riskiest part and is started without a safety rule."],
            [{ parts: all(["is-out", "is-out", "is-out", "is-out", "is-out"]), usable: "still nothing" }, "<b>Conclusion.</b> Breadth without a choice leaves the desk with today's <code>6</code> minutes."],
        ] : [
            [{ parts: all([]), usable: "nothing yet" }, "A storm brings <code>4</code> reports a minute, each needing <code>6</code> minutes: <code>24</code> minutes of work per minute."],
            [{ parts: all(["is-act", "", "is-act"]), usable: "nothing yet" }, "Choose one slice: read the report and show it on one screen."],
            [{ parts: all(["is-done", "", "is-done"]), usable: "asset and history", k: "is-done" }, "Version one shows the asset and its history. The dispatcher still decides."],
            [{ parts: all(["is-done", "is-act", "is-done"]), usable: "asset and history", k: "is-done" }, "Measure the minutes on real reports, then add a proposed priority."],
            [{ parts: all(["is-done", "is-done", "is-done"]), usable: "plus a proposal", k: "is-done" }, "The proposal is checked against past reports before the desk relies on it."],
            [{ parts: all(["is-done", "is-done", "is-done", "is-act"]), usable: "plus a proposal", k: "is-done" }, "Write-back comes later, and only for drafts a dispatcher approves."],
            [{ parts: all(["is-done", "is-done", "is-done", "is-done"]), usable: "approved drafts", k: "is-done", load: "target: 8 min each minute" }, "If triage reaches <code>2</code> minutes, a storm brings <code>8</code> minutes of work per minute."],
            [{ parts: all(["is-done", "is-done", "is-done", "is-done", "is-cmp"]), usable: "approved drafts", k: "is-done", load: "target: 8 min each minute" }, "<b>Conclusion.</b> A small working slice each step. The price: monitoring and other parts wait, and you say so aloud."],
        ];
        return playSteps(draw, steps);
    },
};

VIZ["fd52-q2-dupes"] = {
    title: "Six reports, a 30 minute window",
    legend: [["lg-act", "new report"], ["lg-cmp", "compared with"], ["lg-done", "duplicate found"]],
    options: [
        { value: "scan", label: "1. Compare with all" },
        { value: "map", label: "2. Map per asset" },
    ],
    build(opt = "scan") {
        const chips = ["13 N417 @0", "14 N417 @12", "19 E102 @20", "26 PS-E-07 @25", "27 N417 @30", "28 N417 @31"];
        const draw = ({ i, orig, cmp = [], count, mark = {}, found = "none" }) => stackHTML(
            rowHTML("reports", chips.map((t, j) => ({ t, c: mark[j] || (j === i ? "is-act" : "") }))),
            rowHTML(opt === "scan" ? "originals" : "latest", orig.length ? orig.map((t, j) => ({ t, c: cmp.includes(j) ? "is-cmp" : "" })) : [{ t: "empty", c: "is-ghost" }]),
            rowHTML(opt === "scan" ? "compares" : "lookups", [{ t: String(count), c: "is-cmp" }]),
            rowHTML("pairs", [{ t: found, c: found === "none" ? "is-ghost" : "is-done" }]));
        const scan = [
            [{ i: -1, orig: [], count: 0 }, "Reports <code>FR-48213</code> to <code>FR-48228</code>, shown by their last two digits, in time order."],
            [{ i: 0, orig: ["13 @0"], count: 0 }, "The first report has nothing to compare with. It is an original."],
            [{ i: 1, orig: ["13 @0"], cmp: [0], count: 1, mark: { 1: "is-done" }, found: "14 > 13" }, "Same asset, <code>12</code> minutes apart: duplicate."],
            [{ i: 2, orig: ["13 @0", "19 @20"], cmp: [0], count: 2, found: "14 > 13" }, "Other asset. One compare, then it joins the originals."],
            [{ i: 3, orig: ["13 @0", "19 @20", "26 @25"], cmp: [0, 1], count: 4, found: "14 > 13" }, "Two compares, no match: original."],
            [{ i: 4, orig: ["13 @0", "19 @20", "26 @25"], cmp: [0, 1, 2], count: 7, mark: { 4: "is-done" }, found: "14 > 13, 27 > 13" }, "Minute <code>30</code> is still within 30 minutes: duplicate."],
            [{ i: 5, orig: ["13 @0", "19 @20", "26 @25", "28 @31"], cmp: [0, 1, 2], count: 10, found: "14 > 13, 27 > 13" }, "Minute <code>31</code> is outside. A new original."],
            [{ i: -1, orig: ["13 @0", "19 @20", "26 @25", "28 @31"], cmp: [0, 1, 2, 3], count: 10, mark: { 1: "is-done", 4: "is-done" }, found: "14 > 13, 27 > 13" }, "<b>Conclusion.</b> Right answer, but the work grows with the square of the input: <code>28,680</code> compares for 240 different assets."],
        ];
        const map = [
            [{ i: -1, orig: [], count: 0 }, "One entry per asset: its latest original."],
            [{ i: 0, orig: ["N417: 13 @0"], count: 1 }, "No entry for this asset yet, so the report is stored."],
            [{ i: 1, orig: ["N417: 13 @0"], cmp: [0], count: 2, mark: { 1: "is-done" }, found: "14 > 13" }, "<code>12 - 0 = 12</code>: duplicate. The entry does not change."],
            [{ i: 2, orig: ["N417: 13 @0", "E102: 19 @20"], count: 3, found: "14 > 13" }, "New asset, new entry."],
            [{ i: 3, orig: ["N417: 13 @0", "E102: 19 @20", "PS-E-07: 26 @25"], count: 4, found: "14 > 13" }, "New asset, new entry."],
            [{ i: 4, orig: ["N417: 13 @0", "E102: 19 @20", "PS-E-07: 26 @25"], cmp: [0], count: 5, mark: { 4: "is-done" }, found: "14 > 13, 27 > 13" }, "<code>30 - 0 = 30</code>: still a duplicate."],
            [{ i: 5, orig: ["N417: 28 @31", "E102: 19 @20", "PS-E-07: 26 @25"], cmp: [0], count: 6, found: "14 > 13, 27 > 13" }, "<code>31 - 0 = 31</code>: the entry is replaced by the new original."],
            [{ i: -1, orig: ["N417: 28 @31", "E102: 19 @20", "PS-E-07: 26 @25"], cmp: [0, 1, 2], count: 6, mark: { 1: "is-done", 4: "is-done" }, found: "14 > 13, 27 > 13" }, "<b>Conclusion.</b> One lookup per report. The price is memory per asset and the need for time order."],
        ];
        return playSteps(draw, opt === "scan" ? scan : map);
    },
};

VIZ["fd52-q3-outage"] = {
    title: "06:00 and no proposals",
    legend: [["lg-act", "doing now"], ["lg-done", "working"], ["lg-out", "broken or waiting"]],
    options: [
        { value: "rewrite", label: "1. Rewrite the loader" },
        { value: "fix", label: "2. Guess, check, fix" },
    ],
    build(opt = "rewrite") {
        const ids = ["VALVE-N-0001", "MAIN-N-0417", "MAIN-N-0418", "MAIN-E-0102"];
        const draw = ({ t, loaded, act, desk = "by hand", k = "is-out" }) => stackHTML(
            rowHTML("assets", ids.map((id, i) => ({ t: id, c: loaded[i] || "is-ghost" }))),
            rowHTML("you", [{ t: act, c: "is-act" }]),
            rowHTML("desk", [{ t: desk, c: k }]),
            rowHTML("step", [{ t, c: "is-cmp" }]));
        const half = ["is-done", "is-done", "is-out"];
        const rewrite = [
            [{ t: "1", loaded: half, act: "read the log" }, "The load stopped at the third row. Two assets of four are there."],
            [{ t: "2", loaded: half, act: "start a new loader" }, "The old code looks poor, so you start again."],
            [{ t: "3", loaded: half, act: "add validation" }, "The desk still works by hand."],
            [{ t: "4", loaded: half, act: "add tests" }, "The cause of the crash is still unknown."],
            [{ t: "5", loaded: half, act: "first run fails" }, "New code brings new faults."],
            [{ t: "6", loaded: half, act: "still rewriting", desk: "waiting all morning" }, "<b>Conclusion.</b> A rewrite spends the outage on the wrong problem."],
        ];
        const fix = [
            [{ t: "1", loaded: half, act: "read the log" }, "A lookup returned nothing, so <code>toUpperCase</code> failed."],
            [{ t: "2", loaded: half, act: "guess: unknown code" }, "State the guess aloud."],
            [{ t: "3", loaded: ["is-done", "is-done", "is-cmp"], act: "list the codes" }, "One cheap check finds <code>GRP</code> on the third row."],
            [{ t: "4", loaded: ["is-done", "is-done", "is-cmp"], act: "keep it as unknown" }, "The smallest change: store <code>unknown GRP</code> and count it. No guessing."],
            [{ t: "5", loaded: ["is-done", "is-done", "is-done", "is-done"], act: "run and test", desk: "proposals return", k: "is-done" }, "All four rows load, and <code>MAIN-N-0417</code> is still cast iron."],
            [{ t: "6", loaded: ["is-done", "is-done", "is-cmp", "is-done"], act: "ask Lukas about GRP", desk: "proposals return", k: "is-done" }, "<b>Conclusion.</b> Service first, small change, then prevention. The price: one material stays unnamed until Lukas answers."],
        ];
        return playSteps(draw, opt === "rewrite" ? rewrite : fix);
    },
};
    }

    /* ==== Topic 53 */
    {
VIZ["fd53-days"] = {
    title: "Go-live week, Monday to Wednesday",
    legend: [["lg-act", "happening"], ["lg-out", "fault, not yet closed"], ["lg-done", "closed"]],
    build() {
        const draw = ({ clock, desk, load = ["", ""], quota = ["", ""], data = ["", ""], view = ["", ""] }) => {
            const chip = ([t, c]) => [t ? { t, c } : { t: "nothing yet", c: "is-ghost" }];
            return stackHTML(
                rowHTML("clock", [{ t: clock, c: "is-cmp" }]),
                rowHTML("desk sees", [{ t: desk, c: "is-act" }]),
                rowHTML("load", chip(load)),
                rowHTML("quota", chip(quota)),
                rowHTML("priority", chip(data)),
                rowHTML("privacy", chip(view)));
        };
        const failed = ["failed, Monday's table", "is-out"];
        return playSteps(draw, [
            [{ clock: "Mon 07:00", desk: "North proposals on" }, "Release candidate B goes live for the North district."],
            [{ clock: "Tue 02:45", desk: "proposals on", load: failed }, "The nightly load fails a check and keeps the old table. A ticket is opened."],
            [{ clock: "Tue 18:00", desk: "no proposal yet", load: failed, quota: ["throttled", "is-out"] }, "The storm arrives: <code>4</code> reports a minute. The calls no longer fit the quota."],
            [{ clock: "Tue 18:12", desk: "proposals return", load: failed, quota: ["banner removed", "is-done"] }, "The time banner is removed. The prefix is read from the cache again."],
            [{ clock: "Tue 18:40", desk: "P2 raised to P1", load: failed, quota: ["banner removed", "is-done"], data: ["FR-51340 too low", "is-out"] }, "A dispatcher catches a P1 that was proposed as P2."],
            [{ clock: "Tue 19:30", desk: "history current", load: ["run again", "is-done"], quota: ["banner removed", "is-done"], data: ["drafts re-read", "is-done"] }, "The load runs again and the affected drafts are checked."],
            [{ clock: "Tue 23:05", desk: "night board", load: ["run again", "is-done"], quota: ["banner removed", "is-done"], data: ["drafts re-read", "is-done"], view: ["East phone shown", "is-out"] }, "Sam Whitfield sees a caller's number from another district."],
            [{ clock: "Tue 23:09", desk: "ordinary list", load: ["run again", "is-done"], quota: ["banner removed", "is-done"], data: ["drafts re-read", "is-done"], view: ["board revoked", "is-done"] }, "Access to the board is revoked. Priya Nair is told."],
            [{ clock: "Wed 08:00", desk: "North proposals on", load: ["check needed", "is-cmp"], quota: ["check needed", "is-cmp"], data: ["check needed", "is-cmp"], view: ["check needed", "is-cmp"] }, "<b>Conclusion.</b> Every symptom is closed, but no check yet stops any of them from returning. That is what the meeting must settle."],
        ]);
    },
};

VIZ["fd53-q1-storm"] = {
    title: "The first minutes of the storm",
    legend: [["lg-done", "proposal in 30 s"], ["lg-out", "late or wasted"], ["lg-cmp", "triage by hand"]],
    options: [
        { value: "retry", label: "1. Retry harder" },
        { value: "queue", label: "2. Queue in order" },
        { value: "shed", label: "3. Shed and restore" },
    ],
    build(opt = "retry") {
        const draw = ({ clock, need, fits, served, waiting, hand = 0, tag, state }) => stackHTML(
            rowHTML("clock", [{ t: clock, c: "is-cmp" }]),
            rowHTML("tokens/min", [{ t: need, c: state }, { t: "quota 30,000" }]),
            rowHTML("calls fit", [{ t: fits, c: state }]),
            rowHTML("proposals", [{ t: served, c: "is-done" }]),
            rowHTML("waiting", [{ t: waiting, c: "is-act" }]),
            rowHTML("by hand", [{ t: `${hand}`, c: hand ? "is-cmp" : "is-ghost" }]),
            rowHTML("note", [{ t: tag, c: state }]));
        const start = [
            [{ clock: "18:00", need: "40,000", fits: "3 of 4 a minute", served: "0", waiting: "0", tag: "cache_read 0", state: "is-act" }, "Reports arrive at <code>4</code> a minute. Each call writes the prefix and takes 10,000 tokens."],
            [{ clock: "18:04", need: "40,000", fits: "3 of 4 a minute", served: "12", waiting: "4", tag: "throttled", state: "is-out" }, "Three calls fit each minute. One report a minute is left over."],
        ];
        if (opt === "retry") return playSteps(draw, start.concat([
            [{ clock: "18:08", need: "40,000", fits: "3 of 4 a minute", served: "24", waiting: "8", tag: "more retries", state: "is-act" }, "The retry count is raised."],
            [{ clock: "18:12", need: "40,000", fits: "3 of 4 a minute", served: "36", waiting: "12", tag: "more attempts, same quota", state: "is-out" }, "Many more requests are sent. No more proposals come back."],
            [{ clock: "18:20", need: "40,000", fits: "3 of 4 a minute", served: "60", waiting: "20", tag: "waits keep growing", state: "is-out" }, "The pile grows by one a minute."],
            [{ clock: "18:30", need: "40,000", fits: "3 of 4 a minute", served: "90", waiting: "30", tag: "30 reports stuck", state: "is-out" }, "<b>Conclusion.</b> Retries cannot create quota. They add load and hide the cause."],
        ]));
        if (opt === "queue") return playSteps(draw, start.concat([
            [{ clock: "18:10", need: "40,000", fits: "3 of 4 a minute", served: "30", waiting: "10", tag: "wait about 3 min", state: "is-out" }, "Each report now waits about three minutes, far past 30 seconds."],
            [{ clock: "18:20", need: "40,000", fits: "3 of 4 a minute", served: "60", waiting: "20", tag: "wait about 7 min", state: "is-out" }, "Dispatchers triage by hand anyway, while the queue still spends quota on those reports."],
            [{ clock: "18:30", need: "40,000", fits: "3 of 4 a minute", served: "90", waiting: "30", tag: "wait up to 10 min", state: "is-out" }, "The last report of the storm will wait ten minutes."],
            [{ clock: "18:40", need: "0", fits: "queue drained", served: "120", waiting: "0", tag: "115 of 120 late", state: "is-out" }, "<b>Conclusion.</b> Nothing is dropped and nearly everything is late: 115 of 120 miss the target."],
        ]));
        return playSteps(draw, start.concat([
            [{ clock: "18:05", need: "40,000", fits: "3 of 4 a minute", served: "15", waiting: "at most 1", hand: 4, tag: "shed at 30 s", state: "is-act" }, "A report that cannot be served in time goes to the screen for hand triage."],
            [{ clock: "18:12", need: "22,000", fits: "5 a minute", served: "36", waiting: "at most 1", hand: 11, tag: "banner removed", state: "is-done" }, "The time banner is removed. A read of the cached prefix costs no quota."],
            [{ clock: "18:20", need: "22,000", fits: "5 a minute", served: "69", waiting: "0", hand: 11, tag: "no new hand work", state: "is-done" }, "Five calls fit and four arrive. Hand triage stops growing."],
            [{ clock: "18:30", need: "22,000", fits: "5 a minute", served: "109", waiting: "0", hand: 11, tag: "11 of 38 budget", state: "is-done" }, "<b>Conclusion.</b> 109 proposals in time and 11 by hand. The price: those 11 had no proposal, and they count against the budget."],
        ]));
    },
};

VIZ["fd53-q2-stale"] = {
    title: "What the model was given for FR-51340",
    legend: [["lg-act", "being checked"], ["lg-out", "old or wrong"], ["lg-done", "current"]],
    options: [
        { value: "carry", label: "1. Carry on" },
        { value: "rollback", label: "2. Roll back B" },
        { value: "trace", label: "3. Trace the report" },
    ],
    build(opt = "carry") {
        const nodes = {
            wt: { x: 12, y: 60, w: 144, h: 54, label: "WorkTrack" },
            table: { x: 196, y: 60, w: 150, h: 54, label: "asset_history" },
            model: { x: 386, y: 60, w: 144, h: 54, label: "Model call" },
            draft: { x: 570, y: 60, w: 108, h: 54, label: "Draft" },
        };
        const edges = [{ a: "wt", b: "table", label: "load" }, { a: "table", b: "model" }, { a: "model", b: "draft" }];
        const draw = ({ n, wt = "newest 121876", table = "newest ?", model = "release B", draft = "P2", e = {}, head }) =>
            scene(690, 190, nodes, edges, { n, e, sub: { wt, table, model, draft }, caps: [[345, 30, head]] });
        const first = [{ n: { draft: "n-act" }, head: "FR-51340: proposed P2" }, "The dispatcher raises the proposal to P1."];
        if (opt === "carry") return playSteps(draw, [
            first,
            [{ n: { draft: "n-act" }, head: "rule: P3 or P4?" }, "The rollback rule names P3 and P4 only."],
            [{ n: { draft: "n-cmp" }, head: "rule does not fire" }, "So nothing is triggered. That much is correct."],
            [{ n: { draft: "n-done" }, draft: "fixed by hand", head: "case closed?" }, "This one draft is corrected."],
            [{ n: { table: "n-out", draft: "n-done" }, table: "newest 117950", draft: "fixed by hand", head: "nobody looked here" }, "The history table is still a day old."],
            [{ n: { table: "n-out", draft: "n-out" }, table: "newest 117950", draft: "next one wrong?", head: "same cause, no catch" }, "<b>Conclusion.</b> A rule that does not fire is not an all-clear. The cause is still feeding tonight's drafts."],
        ]);
        if (opt === "rollback") return playSteps(draw, [
            first,
            [{ n: { model: "n-act", draft: "n-act" }, head: "blame the release?" }, "The release is the obvious suspect."],
            [{ n: { model: "n-cmp" }, model: "B, unchanged", head: "nothing changed in B" }, "Candidate B is exactly what passed the bar."],
            [{ n: { model: "n-out", draft: "n-idle" }, model: "switched off", draft: "none", head: "desk triages by hand" }, "Proposals are switched off in the middle of the storm."],
            [{ n: { table: "n-out", model: "n-out" }, table: "newest 117950", model: "switched off", draft: "none", head: "table still old" }, "The old table is untouched."],
            [{ n: { table: "n-out", model: "n-act", draft: "n-out" }, table: "newest 117950", model: "switched on", draft: "same miss", head: "switch back on" }, "<b>Conclusion.</b> Rolling back what did not change costs the desk its help and fixes nothing."],
        ]);
        return playSteps(draw, [
            first,
            [{ n: { model: "n-act" }, model: "no errors, 5.1 s", head: "read the call record" }, "The call record is normal: released model and prompt, no error."],
            [{ n: { table: "n-act" }, table: "newest 117950", head: "read what was given" }, "The history step returned a closed order, <code>WO-2026-117950</code>, as the newest."],
            [{ n: { wt: "n-act", table: "n-act" }, table: "newest 117950", head: "compare with source" }, "WorkTrack has <code>WO-2026-121876</code>: a clamp fitted on Monday, still open."],
            [{ n: { wt: "n-done", table: "n-out" }, table: "Mon 02:00", e: { "wt>table": "e-act" }, head: "load failed at 02:45" }, "Tuesday's load failed a check, so Monday's table stayed. Nothing showed its age."],
            [{ n: { wt: "n-done", table: "n-done" }, table: "newest 121876", e: { "wt>table": "e-done" }, head: "load run again" }, "The repeated row is removed and the load runs again."],
            [{ n: { wt: "n-done", table: "n-done", model: "n-done", draft: "n-done" }, table: "newest 121876", draft: "P1, re-read", head: "drafts re-read" }, "<b>Conclusion.</b> The model was right about old facts. Fix the data, re-read what it touched, and show its age. The rollback rule did not apply."],
        ]);
    },
};

VIZ["fd53-q3-view"] = {
    title: "Sam reads the night board",
    legend: [["lg-act", "who is checked"], ["lg-out", "leaked"], ["lg-done", "allowed"]],
    options: [
        { value: "hide", label: "1. Hide the column" },
        { value: "where", label: "2. Condition in view" },
        { value: "invoker", label: "3. Obey the caller" },
    ],
    build(opt = "hide") {
        const draw = ({ who, check, north = ["070-000-0012", "is-done"], east = ["070-000-0147", "is-out"], screen, s = "is-act" }) => stackHTML(
            rowHTML("query by", [{ t: who, c: "is-cmp" }]),
            rowHTML("policy for", [{ t: check, c: s }]),
            rowHTML("N report", [{ t: north[0], c: north[1] }]),
            rowHTML("E report", [{ t: east[0], c: east[1] }]),
            rowHTML("returned", [{ t: screen[0], c: screen[1] }]));
        const sam = "Sam, North", admin = "view owner: admin";
        const leak = [
            [{ who: sam, check: "not yet checked", screen: ["waiting", "is-ghost"], s: "is-ghost" }, "Sam opens the board. The application passes his district."],
            [{ who: sam, check: admin, screen: ["waiting", "is-ghost"] }, "The view reads its tables as its <b>owner</b>, an administrator login."],
            [{ who: sam, check: "bypassed", screen: ["both numbers", "is-out"], s: "is-out" }, "The owner bypasses row security, so the East number comes back."],
        ];
        if (opt === "hide") return playSteps(draw, leak.concat([
            [{ who: sam, check: "bypassed", screen: ["column hidden", "is-cmp"], s: "is-out" }, "The page stops drawing the column."],
            [{ who: sam, check: "bypassed", screen: ["sent, not drawn", "is-out"], s: "is-out" }, "The server still sends the number to the browser."],
            [{ who: "a new report page", check: "bypassed", screen: ["shown again", "is-out"], s: "is-out" }, "<b>Conclusion.</b> Hiding is not a control. The data still leaves the database."],
        ]));
        if (opt === "where") return playSteps(draw, leak.concat([
            [{ who: sam, check: "a copy inside the view", screen: ["East blank", "is-done"], east: ["(blank)", "is-done"] }, "A district condition is written into the view."],
            [{ who: sam, check: "bypassed", screen: ["East blank", "is-done"], east: ["(blank)", "is-done"], s: "is-out" }, "The real policy is still skipped. The view now holds its own copy of the rule."],
            [{ who: "after a later change", check: "bypassed", screen: ["new field leaks", "is-out"], east: ["(blank), name shown", "is-out"], s: "is-out" }, "<b>Conclusion.</b> It hides today's column only. The next join or rule change leaks again."],
        ]));
        return playSteps(draw, leak.concat([
            [{ who: sam, check: "board revoked", screen: ["ordinary list", "is-cmp"], east: ["not returned", "is-done"], north: ["not returned", ""], s: "is-done" }, "Access to the board is revoked first. That stops the harm."],
            [{ who: sam, check: "caller: fda_app, North", screen: ["waiting", "is-ghost"], east: ["not returned", "is-done"], north: ["not returned", ""] }, "The view gets an ordinary owner and <code>security_invoker = true</code>."],
            [{ who: sam, check: "caller: North", screen: ["North number only", "is-done"], east: ["row, no number", "is-done"], s: "is-done" }, "The East report still appears, without its phone number."],
            [{ who: "test as East", check: "caller: East", screen: ["East number only", "is-done"], north: ["row, no number", "is-done"], east: ["070-000-0147", "is-done"], s: "is-done" }, "<b>Conclusion.</b> One policy now guards the view as it guards the table. The price: the application role needs its own rights on every table below."],
        ]));
    },
};

VIZ["fd53-q4-gate"] = {
    title: "Wednesday's two questions",
    legend: [["lg-done", "proven"], ["lg-cmp", "open"], ["lg-out", "not acceptable"]],
    options: [
        { value: "fixed", label: "1. All fixed" },
        { value: "stop", label: "2. Stop until done" },
        { value: "page", label: "3. Conditions" },
    ],
    build(opt = "fixed") {
        const draw = ({ say, p = [], north, wide }) => stackHTML(
            rowHTML("you say", [{ t: say, c: "is-act" }]),
            rowHTML("A views", [{ t: p[0] || "open", c: p[0] ? "is-done" : "is-cmp" }]),
            rowHTML("B data age", [{ t: p[1] || "open", c: p[1] ? "is-done" : "is-cmp" }]),
            rowHTML("C cache", [{ t: p[2] || "open", c: p[2] ? "is-done" : "is-cmp" }]),
            rowHTML("D storm", [{ t: p[3] || "open", c: p[3] ? "is-done" : "is-cmp" }]),
            rowHTML("North", [{ t: north[0], c: north[1] }]),
            rowHTML("4 districts", [{ t: wide[0], c: wide[1] }]));
        const live = ["live", "is-done"], undecided = ["not decided", "is-ghost"];
        if (opt === "fixed") return playSteps(draw, [
            [{ say: "three faults last night", north: live, wide: undecided }, "The meeting starts with what happened."],
            [{ say: "all three are fixed", north: live, wide: undecided }, "You report the repairs."],
            [{ say: "Priya: and the next view?", north: live, wide: undecided }, "Priya asks what stops it happening again."],
            [{ say: "we will be careful", north: live, wide: ["doubted", "is-cmp"] }, "There is no proof to show."],
            [{ say: "widen anyway", north: live, wide: ["pushed through", "is-out"] }, "The rollout goes ahead on trust."],
            [{ say: "one more surprise", north: ["desk stops using it", "is-out"], wide: ["pushed through", "is-out"] }, "<b>Conclusion.</b> A claim without proof spends trust that the next fault will need."],
        ]);
        if (opt === "stop") return playSteps(draw, [
            [{ say: "three faults last night", north: live, wide: undecided }, "The meeting starts with what happened."],
            [{ say: "switch everything off", north: ["off", "is-out"], wide: undecided }, "Proposals stop for the North."],
            [{ say: "what harm is prevented?", north: ["off", "is-out"], wide: ["waiting", "is-cmp"] }, "The three faults are already closed or contained."],
            [{ say: "work through the list", p: ["done"], north: ["off", "is-out"], wide: ["waiting", "is-cmp"] }, "The desk triages everything by hand meanwhile."],
            [{ say: "still working", p: ["done", "done", "done"], north: ["off", "is-out"], wide: ["slipping", "is-out"] }, "The rollout date moves."],
            [{ say: "restart later", p: ["done", "done", "done", "done"], north: ["off, to restart", "is-cmp"], wide: ["past the pilot?", "is-out"] }, "<b>Conclusion.</b> A pause without a harm to prevent costs the desk its help and the pilot its evidence."],
        ]);
        return playSteps(draw, [
            [{ say: "bad news first", north: live, wide: undecided }, "The page starts with the P1 miss and the phone numbers."],
            [{ say: "stay live, with triggers", north: ["live, stop triggers", "is-done"], wide: ["only on proof", "is-cmp"] }, "Tom keeps North live. Anyone on duty may stop it if a trigger fires."],
            [{ say: "Friday: cache check", p: ["", "", "shown"], north: live, wide: ["3 open", "is-cmp"] }, "Condition C is proven first: the deployment test now checks that the prefix is read."],
            [{ say: "Friday: data age", p: ["", "shown", "shown"], north: live, wide: ["2 open", "is-cmp"] }, "Each draft shows the age of its history, and the alarm has been tried."],
            [{ say: "Friday: storm test", p: ["", "shown", "shown", "shown"], north: live, wide: ["1 open", "is-cmp"] }, "The test runs at storm rate on the real quota."],
            [{ say: "Friday: views", p: ["shown", "shown", "shown", "shown"], north: live, wide: ["approved", "is-done"] }, "<b>Conclusion.</b> All four have proof, so Tom approves Monday. The price was three days of work before a yes."],
        ]);
    },
};
    }
});
