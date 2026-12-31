/* ==========================================================================
   TechToday - JavaScript Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before javascript-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { progress, main, VIZ, cellsHTML, svgHTML, nodeHTML, clone, boxHTML, capHTML,
        dataGridHTML, arrowHTML, codeHTML, panesHTML, timelineHTML, splitHTML, lineMarks } = api;

/* ---- synced(): a code-synced widget from a short list of steps -------------------------
   Every step names the line that runs, what the panes show, and why the step went that way.

   synced("q-21-seal-vs-freeze", {
       title: "…",                         // widget title
       codeTitle: "seal vs freeze",        // head of the code panel
       code: ["const a = 1;", "…"],        // 3-25 lines, the core logic only
       panes: ["Variables", "Console"],    // titles of the panes in the picture column
       steps: [
           { l: 1,                         // 1-based line: 3 | [3, 5] (first runs, rest involved) | { 3: "is-out" }
             v: { Variables: ["*a = 1"] }, // pane -> items; a pane left out keeps its last items
             t: [["L1", "a = 1", "bound"]],// trace rows: [line, live expression or values, verdict, cls?]
             p: ["Declare", "is-act"],     // optional pill; default comes from the marks
             n: "note as HTML" },
       ],
   });
   Item prefixes: "*" running now (amber), "~" involved or waiting (blue), "+" done or correct
   (green), "!" failed, rejected or slow (red), none = idle. `h` on a step is raw HTML drawn
   above the panes (an SVG scene, cells, a timeline). With `options` + `variants`, each variant
   has its own codeTitle, code and steps. */
const ITEM_CLS = { "*": "is-act", "~": "is-cmp", "+": "is-done", "!": "is-out" };
const TRACE_CLS = { true: "is-true", yes: "is-true", false: "is-false", no: "is-false" };
const toItem = (it) => {
    if (typeof it !== "string") return it;
    return ITEM_CLS[it[0]] ? { text: it.slice(1), cls: ITEM_CLS[it[0]] } : { text: it, cls: "" };
};
const fade = (it) => (it.cls === "is-done" ? it : { text: it.text, cls: "" });

const syncedFrames = ({ codeTitle, code, panes = [], steps, empty = {} }) => {
    const state = Object.fromEntries(panes.map((t) => [t, []]));
    return steps.map((st, index) => {
        panes.forEach((t) => {
            if (st.v && st.v[t] !== undefined) state[t] = [].concat(st.v[t]).map(toItem);
            else state[t] = state[t].map(fade);
        });
        const picture = (st.h || "") + (panes.length ? panesHTML(panes.map((t) => ({ title: t, items: state[t], empty: empty[t] || "empty" }))) : "");
        const trace = (st.t || []).map(([line, expr, res, cls]) => [line, expr, res, cls || TRACE_CLS[String(res).toLowerCase()] || "is-exec"]);
        return {
            stage: splitHTML(picture, { title: codeTitle, lines: code, marks: lineMarks(st.l), pill: st.p, trace: trace.length ? trace : undefined, note: st.n, index }),
            note: st.n,
        };
    });
};

const SYNC_LEGEND = [["lg-act", "running now"], ["lg-cmp", "involved or waiting"], ["lg-done", "done"], ["lg-out", "fails or skipped"]];

const synced = (key, spec) => {
    if (VIZ[key]) throw new Error(`animation key defined twice: ${key}`);
    VIZ[key] = {
        title: spec.title,
        legend: spec.legend || SYNC_LEGEND,
        options: spec.options,
        build(opt) {
            if (!spec.variants) return syncedFrames(spec);
            const v = spec.variants[opt] || spec.variants[spec.options[0].value];
            return syncedFrames({ panes: spec.panes, empty: spec.empty, ...v });
        },
    };
};

/* ---- CODE: the listing and the line of every step for the widgets that draw only a picture.
   VIZ[key].code and frame.l are filled from this table at the end of the bundle. */
const CODE = {};

/* ---- 1. Hoisting and the temporal dead zone ---- */

VIZ["hoisting"] = {
    title: "Hoisting - what exists before the first line runs",
    legend: [["lg-act", "line executing"], ["lg-done", "already run"], ["lg-out", "throws"], ["lg-idle", "not yet"]],
    build() {
        const src = [
            "greet();            // works",
            "console.log(nick);  // undefined",
            "console.log(age);   // ReferenceError",
            "",
            "var nick = 'Ada';",
            "let age = 36;",
            "",
            "function greet() {",
            "  console.log('hi');",
            "}",
        ];
        const f = [];
        const env = (items, out) =>
            panesHTML([
                { title: "Variable environment", items },
                { title: "Console", items: out, empty: "no output yet" },
            ]);

        f.push({
            stage: codeHTML(src) + env([], []),
            note: "Before any line runs, the engine walks the whole scope and <em>creates</em> every binding it finds. This is the <b>creation phase</b> - nothing has executed yet.",
        });
        f.push({
            stage: codeHTML(src, { 7: "is-cmp", 8: "is-cmp", 9: "is-cmp" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }], []),
            note: "Function <em>declarations</em> are hoisted whole - body included. <code>greet</code> is callable before its own definition appears.",
        });
        f.push({
            stage: codeHTML(src, { 4: "is-cmp" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → undefined", cls: "is-cmp" }], []),
            note: "<code>var nick</code> is hoisted too, but only the <em>name</em>. It is initialised to <code>undefined</code> right away.",
        });
        f.push({
            stage: codeHTML(src, { 5: "is-out" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → undefined", cls: "is-cmp" }, { text: "age → <TDZ>", cls: "is-out" }], []),
            note: "<code>let age</code> is hoisted as well - but left <em>uninitialised</em>. That gap is the <b>temporal dead zone</b>: the name exists and reading it is an error.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-act" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → undefined", cls: "is-cmp" }, { text: "age → <TDZ>", cls: "is-out" }], []),
            note: "Execution starts. Line 1 calls <code>greet()</code> - already fully hoisted, so it just works.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-done", 8: "is-act" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → undefined", cls: "is-cmp" }, { text: "age → <TDZ>", cls: "is-out" }], [{ text: "hi", cls: "is-done" }]),
            note: "The call runs the body and logs <code>hi</code>. Hoisting a declaration is why the call site can precede the definition.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-done", 1: "is-act" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → undefined", cls: "is-act" }, { text: "age → <TDZ>", cls: "is-out" }], [{ text: "hi", cls: "is-done" }, { text: "undefined", cls: "is-cmp" }]),
            note: "Line 2 reads <code>nick</code>. The binding exists with the placeholder value, so you get <code>undefined</code> - no error, just a silent wrong answer.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-done", 1: "is-done", 2: "is-out" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → undefined", cls: "is-cmp" }, { text: "age → <TDZ>", cls: "is-out" }], [{ text: "hi", cls: "is-done" }, { text: "undefined", cls: "is-cmp" }, { text: "ReferenceError: Cannot access 'age'", cls: "is-out" }]),
            note: "Line 3 touches <code>age</code> while it is still in the TDZ. <code>let</code> turns the silent bug into a loud <b>ReferenceError</b>.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-done", 1: "is-done", 2: "is-done", 4: "is-act" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → 'Ada'", cls: "is-act" }, { text: "age → <TDZ>", cls: "is-out" }], [{ text: "hi", cls: "is-done" }, { text: "undefined", cls: "is-cmp" }, { text: "ReferenceError", cls: "is-out" }]),
            note: "Had the program survived, line 5 is where the <em>assignment</em> finally happens. Declarations hoist; assignments never do.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-done", 1: "is-done", 2: "is-done", 4: "is-done", 5: "is-act" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → 'Ada'", cls: "is-done" }, { text: "age → 36", cls: "is-done" }], [{ text: "hi", cls: "is-done" }, { text: "undefined", cls: "is-cmp" }, { text: "ReferenceError", cls: "is-out" }]),
            note: "Line 6 leaves the TDZ and initialises <code>age</code>. <b>The rule:</b> declare with <code>const</code>/<code>let</code> above first use and hoisting never bites you.",
        });
        return f;
    },
};

/* ---- 2. Scope chain ---- */

VIZ["scope-chain"] = {
    title: "The scope chain - how a name is resolved",
    legend: [["lg-act", "scope being searched"], ["lg-done", "match found"], ["lg-out", "not here"], ["lg-idle", "not searched"]],
    build() {
        const src = [
            "const tax = 0.2;            // global",
            "",
            "function invoice(total) {   // outer",
            "  const fee = 5;",
            "",
            "  function line() {         // inner",
            "    const label = 'total';",
            "    return label + (total + fee) * (1 + tax);",
            "  }",
            "  return line();",
            "}",
        ];
        const scopes = (a, b, c) =>
            panesHTML([
                { title: "inner: line()", items: [{ text: "label = 'total'", cls: c }] },
                { title: "outer: invoice()", items: [{ text: "total = 100", cls: b }, { text: "fee = 5", cls: b }] },
                { title: "global", items: [{ text: "tax = 0.2", cls: a }, { text: "invoice = ƒ", cls: "" }] },
            ]);
        const f = [];
        f.push({
            stage: codeHTML(src, { 7: "is-act" }) + scopes("", "", ""),
            note: "Line 8 mentions four names: <code>label</code>, <code>total</code>, <code>fee</code>, <code>tax</code>. Each one is resolved <em>separately</em>, and always from the inside out.",
        });
        f.push({
            stage: codeHTML(src, { 6: "is-cmp", 7: "is-act" }) + scopes("", "", "is-done"),
            note: "<code>label</code>: found in the innermost scope on the first hop. The search stops immediately - nothing outer is consulted.",
        });
        f.push({
            stage: codeHTML(src, { 7: "is-act" }) + scopes("", "", "is-out"),
            note: "<code>total</code>: not in <code>line()</code>. Miss. The engine follows the link to the enclosing scope.",
        });
        f.push({
            stage: codeHTML(src, { 2: "is-cmp", 7: "is-act" }) + scopes("", "is-done", "is-out"),
            note: "<code>total</code> is a parameter of <code>invoice</code> - found one level out. Parameters live in the function scope like any other binding.",
        });
        f.push({
            stage: codeHTML(src, { 3: "is-cmp", 7: "is-act" }) + scopes("", "is-done", "is-out"),
            note: "<code>fee</code>: same hop, same hit. This chain is fixed by <em>where the code is written</em>, not who called it - that is <b>lexical scoping</b>.",
        });
        f.push({
            stage: codeHTML(src, { 7: "is-act" }) + scopes("", "is-out", "is-out"),
            note: "<code>tax</code>: miss in <code>line()</code>, miss in <code>invoice()</code>. One more hop remains.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-cmp", 7: "is-act" }) + scopes("is-done", "is-out", "is-out"),
            note: "Found in global scope. Had it missed here too, the result is <code>ReferenceError: tax is not defined</code> - the chain has no further link.",
        });
        f.push({
            stage: codeHTML(src, { 7: "is-done", 9: "is-act" }) + scopes("is-done", "is-done", "is-done"),
            note: "<b>The takeaway:</b> lookups only ever go <em>outward</em>. An outer scope can never see into an inner one - which is exactly what makes closures safe.",
        });
        return f;
    },
};

/* ---- 3. Closures ---- */

VIZ["closure"] = {
    title: "A closure - the scope that outlived its call",
    legend: [["lg-act", "executing"], ["lg-done", "kept alive"], ["lg-out", "popped"], ["lg-idle", "waiting"]],
    build() {
        const src = [
            "function makeCounter() {",
            "  let n = 0;",
            "  return () => ++n;",
            "}",
            "",
            "const next = makeCounter();",
            "next();  // 1",
            "next();  // 2",
        ];
        const view = (stack, heap, out) =>
            panesHTML([
                { title: "Call stack", stack: true, items: stack, empty: "empty" },
                { title: "Heap", items: heap, empty: "nothing retained" },
                { title: "Result", items: out, empty: "-" },
            ]);
        const f = [];
        f.push({
            stage: codeHTML(src, { 5: "is-act" }) + view([], [], []),
            note: "Calling <code>makeCounter()</code>. A fresh execution context is about to be pushed.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-act", 5: "is-act" }) + view([{ text: "makeCounter()", cls: "is-act" }], [], []),
            note: "The frame is on the stack. Its local environment will hold <code>n</code>.",
        });
        f.push({
            stage: codeHTML(src, { 1: "is-act" }) + view([{ text: "makeCounter()  { n: 0 }", cls: "is-act" }], [{ text: "env#1 { n: 0 }", cls: "is-cmp" }], []),
            note: "<code>let n = 0</code> creates the binding. The environment itself lives on the <em>heap</em> - the stack frame only points at it.",
        });
        f.push({
            stage: codeHTML(src, { 2: "is-act" }) + view([{ text: "makeCounter()", cls: "is-act" }], [{ text: "env#1 { n: 0 }", cls: "is-cmp" }, { text: "ƒ arrow → env#1", cls: "is-act" }], []),
            note: "The arrow function is created and <b>captures a reference to env#1</b>, not a copy of <code>n</code>. That link is the closure.",
        });
        f.push({
            stage: codeHTML(src, { 5: "is-done" }) + view([], [{ text: "env#1 { n: 0 }", cls: "is-done" }, { text: "next → env#1", cls: "is-done" }], []),
            note: "<code>makeCounter</code> returns and its frame is <b>popped</b> - yet <code>env#1</code> survives, because the returned function still references it. Nothing else can reach <code>n</code>.",
        });
        f.push({
            stage: codeHTML(src, { 6: "is-act", 2: "is-act" }) + view([{ text: "next()", cls: "is-act" }], [{ text: "env#1 { n: 0 → 1 }", cls: "is-act" }, { text: "next → env#1", cls: "is-done" }], [{ text: "1", cls: "is-done" }]),
            note: "First call: <code>++n</code> resolves <code>n</code> through the captured environment, mutates it to <code>1</code>, returns it.",
        });
        f.push({
            stage: codeHTML(src, { 7: "is-act", 2: "is-act" }) + view([{ text: "next()", cls: "is-act" }], [{ text: "env#1 { n: 1 → 2 }", cls: "is-act" }, { text: "next → env#1", cls: "is-done" }], [{ text: "1", cls: "is-cmp" }, { text: "2", cls: "is-done" }]),
            note: "Second call hits the <em>same</em> environment - hence <code>2</code>. State persists between calls without a single global variable.",
        });
        f.push({
            stage: codeHTML(src, { 5: "is-cmp" }) + view([], [{ text: "env#1 { n: 2 }", cls: "is-done" }, { text: "env#2 { n: 0 }", cls: "is-cmp" }], [{ text: "independent", cls: "is-cmp" }]),
            note: "Call <code>makeCounter()</code> again and you get <code>env#2</code> - a brand new <code>n</code>. <b>One closure per call</b>, which is what makes this a factory rather than a singleton.",
        });
        return f;
    },
};
/* ---- 4. this binding ---- */

VIZ["this-binding"] = {
    title: "What is `this`?",
    legend: [["lg-act", "call site"], ["lg-done", "this resolves here"], ["lg-out", "surprise"], ["lg-idle", "inert"]],
    options: [
        { value: "method", label: "Method call - the object before the dot" },
        { value: "lost", label: "A detached method - how `this` gets lost" },
        { value: "explicit", label: "call / apply / bind - forcing `this`" },
        { value: "new", label: "`new` - `this` is the fresh object" },
        { value: "arrow", label: "Arrow functions - `this` from the enclosing scope" },
    ],
    build(option) {
        const mode = option || "method";
        const f = [];
        /* one frame: a listing, then optional panes given as [title, text, cls] */
        const step = (src, marks, cols, note) =>
            f.push({
                stage: `<div class="vstack">${codeHTML(src, marks)}${cols.length ? panesHTML(cols.map(([title, text, cls]) => ({ title, items: text ? [{ text, cls }] : [], empty: "nothing" }))) : ""}</div>`,
                note,
            });

        if (mode === "method") {
            const src = [
                "const user = {",
                "  name: 'Ada',",
                "  hello() { return `hi ${this.name}`; },",
                "};",
                "const admin = { name: 'Lin', hello: user.hello };",
                "const team = { name: 'Ops', lead: user };",
                "",
                "user.hello();",
                "admin.hello();",
                "team.lead.hello();",
            ];
            step(src, { 2: "is-act" }, [], "One method, three calls. The question each time is the same: what is <code>this</code> inside <code>hello</code>?");
            step(src, { 2: "is-act" }, [["Call site", "", ""], ["this", "not decided yet", ""]], "Writing the method decides nothing. <code>this</code> for a regular function is set <b>each time it is called</b>.");
            step(src, { 7: "is-act" }, [["Call site", "user.hello()", "is-act"], ["Before the dot", "", ""], ["this", "", ""]], "The first call. Look at the call site only: is there a dot in front of the function name?");
            step(src, { 7: "is-act" }, [["Call site", "user.hello()", "is-act"], ["Before the dot", "user", "is-done"], ["this", "user", "is-done"]], "Yes. The object left of the dot is <code>user</code>, so <code>this</code> is <code>user</code>.");
            step(src, { 2: "is-act", 7: "is-cmp" }, [["this", "user", "is-done"], ["this.name", "'Ada'", "is-done"], ["Returns", "'hi Ada'", "is-done"]], "The body reads <code>this.name</code> from <code>user</code> and returns <code>'hi Ada'</code>.");
            step(src, { 4: "is-cmp", 8: "is-act" }, [["Call site", "admin.hello()", "is-act"], ["Before the dot", "admin", "is-done"], ["Returns", "'hi Lin'", "is-done"]], "<code>admin.hello</code> is the <b>same function</b>. It is called through <code>admin</code>, so now <code>this.name</code> is <code>'Lin'</code>.");
            step(src, { 5: "is-cmp", 9: "is-act" }, [["Call site", "team.lead.hello()", "is-act"], ["Just before the last dot", "team.lead", "is-done"], ["this", "user", "is-done"]], "In a longer chain only the object right before the method counts: <code>team.lead</code>, which is <code>user</code>. <code>team</code> is ignored.");
            step(src, { 9: "is-act" }, [["this.name", "'Ada'", "is-done"], ["Not used", "team.name = 'Ops'", "is-out"]], "So the third call returns <code>'hi Ada'</code>, not <code>'hi Ops'</code>.");
            step(src, { 7: "is-done", 8: "is-done", 9: "is-done" }, [["user.hello()", "'hi Ada'", "is-done"], ["admin.hello()", "'hi Lin'", "is-done"], ["team.lead.hello()", "'hi Ada'", "is-done"]], "<b>Conclusion.</b> In a method call, <code>this</code> is the object right before the dot. It depends on how you call the function, not where you wrote it.");
        }

        if (mode === "lost") {
            const src = [
                "'use strict';",
                "const user = { name: 'Ada', hello() { return this.name; } };",
                "",
                "const fn = user.hello;",
                "fn();",
                "setTimeout(user.hello, 0);",
                "",
                "const bound = user.hello.bind(user);",
                "setTimeout(() => user.hello(), 0);",
            ];
            step(src, { 1: "is-act" }, [["user", "{ name, hello }", "is-done"]], "<code>user.hello()</code> would work. Now watch what happens when the method travels without its object.");
            step(src, { 3: "is-act" }, [["user.hello", "a function", "is-done"], ["fn", "the same function", "is-act"]], "<code>const fn = user.hello</code> copies a reference to the <em>function</em> only. A function does not remember which object it came from.");
            step(src, { 4: "is-act" }, [["Call site", "fn()", "is-out"], ["Before the dot", "", ""], ["this", "undefined", "is-out"]], "<code>fn()</code> is a bare call. There is no dot, so in strict mode <code>this</code> is <code>undefined</code>.");
            step(src, { 1: "is-out", 4: "is-out" }, [["this.name", "undefined.name", "is-out"], ["Result", "TypeError", "is-out"]], "Reading <code>this.name</code> throws a <b>TypeError</b>. In sloppy mode <code>this</code> would be the global object, which hides the bug.");
            step(src, { 5: "is-act" }, [["You pass", "the function only", "is-act"], ["Timer holds", "hello, not user", "is-out"]], "Passing <code>user.hello</code> as a callback is the same move: the timer receives the bare function.");
            step(src, { 5: "is-out" }, [["Who calls", "the timer", "is-out"], ["this", "not user", "is-out"]], "The timer chooses <code>this</code>: the global object in a browser, a timer object in Node. Either way it is not <code>user</code>, so the name is wrong.");
            step(src, { 7: "is-act" }, [["bind(user)", "a new function", "is-cmp"], ["this", "locked to user", "is-done"], ["bound()", "'Ada'", "is-done"]], "Fix 1: <code>bind</code> returns a new function whose <code>this</code> is always <code>user</code>, wherever you pass it.");
            step(src, { 8: "is-act" }, [["Who calls", "the timer calls the arrow", "is-cmp"], ["Inside the arrow", "user.hello()", "is-done"], ["this", "user", "is-done"]], "Fix 2: wrap the call in an arrow. The timer calls the arrow, and the arrow calls <code>user.hello()</code> with the dot still there.");
            step(src, { 7: "is-done", 8: "is-done" }, [["fn()", "lost", "is-out"], ["bind", "kept", "is-done"], ["arrow wrapper", "kept", "is-done"]], "<b>Conclusion.</b> Passing a method around drops its object. Keep it with <code>bind</code> or with an arrow that makes the call.");
        }

        if (mode === "explicit") {
            const src = [
                "function greet(greeting) {",
                "  return `${greeting}, ${this.name}`;",
                "}",
                "const ada = { name: 'Ada' };",
                "",
                "greet.call(ada, 'hi');",
                "greet.apply(ada, ['hey']);",
                "const bound = greet.bind(ada);",
                "bound('yo');",
                "bound.call({ name: 'Bob' }, 'yo');",
            ];
            step(src, { 0: "is-act", 3: "is-cmp" }, [["greet", "a plain function", "is-act"], ["ada", "{ name: 'Ada' }", "is-cmp"]], "<code>greet</code> belongs to no object. We choose its <code>this</code> ourselves, using <code>ada</code>.");
            step(src, { 5: "is-act" }, [["Method", "call(thisArg, a, b)", "is-act"], ["this", "ada", "is-done"], ["greeting", "'hi'", "is-cmp"]], "<code>call</code> runs <code>greet</code> now. The first argument becomes <code>this</code>, the rest are normal arguments.");
            step(src, { 1: "is-act", 5: "is-done" }, [["this.name", "'Ada'", "is-done"], ["Returns", "'hi, Ada'", "is-done"]], "The body reads <code>ada.name</code> and returns <code>'hi, Ada'</code>.");
            step(src, { 6: "is-act" }, [["Method", "apply(thisArg, array)", "is-act"], ["this", "ada", "is-done"], ["Returns", "'hey, Ada'", "is-done"]], "<code>apply</code> does the same, but takes the arguments as one array.");
            step(src, { 7: "is-act" }, [["Method", "bind(thisArg)", "is-act"], ["greet runs?", "no, not yet", ""], ["bound", "a new function", "is-cmp"]], "<code>bind</code> does <b>not</b> call anything. It returns a new function that remembers <code>this = ada</code>.");
            step(src, { 8: "is-act" }, [["Call site", "bound('yo')", "is-act"], ["this", "ada", "is-done"], ["Returns", "'yo, Ada'", "is-done"]], "A bare call of <code>bound</code> still uses <code>ada</code>. The stored value beats the default rule.");
            step(src, { 9: "is-act" }, [["Asked for", "this = Bob", "is-out"], ["Already bound", "this = ada", "is-done"]], "Now we try to override it with <code>call</code> and a different object.");
            step(src, { 9: "is-out" }, [["Returns", "'yo, Ada'", "is-done"], ["Bob", "ignored", "is-out"]], "The result is still <code>'yo, Ada'</code>. A bound <code>this</code> cannot be changed by <code>call</code>, <code>apply</code> or a second <code>bind</code>. Only <code>new</code> ignores it.");
            step(src, { 5: "is-done", 6: "is-done", 7: "is-done" }, [["call", "run now, listed args", "is-done"], ["apply", "run now, array", "is-done"], ["bind", "run later", "is-done"]], "<b>Conclusion.</b> <code>call</code> and <code>apply</code> set <code>this</code> and run at once. <code>bind</code> sets it for good and gives you a function to run later.");
        }

        if (mode === "new") {
            const src = [
                "function User(name) {",
                "  this.name = name;",
                "}",
                "User.prototype.hello = function () {",
                "  return `hi ${this.name}`;",
                "};",
                "",
                "const u = new User('Ada');",
                "u.hello();",
            ];
            step(src, { 7: "is-act" }, [], "<code>new User('Ada')</code> does four things that you never write. Watch each one.");
            step(src, { 7: "is-act" }, [["1. New object", "{}", "is-act"], ["Prototype", "", ""], ["u", "", ""]], "Step 1: a fresh, empty object is created.");
            step(src, { 3: "is-cmp", 7: "is-act" }, [["The object", "{}", "is-cmp"], ["2. Prototype", "User.prototype", "is-act"], ["u", "", ""]], "Step 2: its prototype is linked to <code>User.prototype</code>, where <code>hello</code> lives.");
            step(src, { 0: "is-act" }, [["3. this", "{}", "is-act"], ["name", "'Ada'", "is-cmp"], ["u", "", ""]], "Step 3: the function body runs with <code>this</code> set to the new object.");
            step(src, { 1: "is-act" }, [["this", "{ name: 'Ada' }", "is-done"], ["u", "", ""]], "<code>this.name = name</code> writes onto the new object, not onto anything global.");
            step(src, { 7: "is-done" }, [["4. Return", "this", "is-act"], ["u", "User { name: 'Ada' }", "is-done"]], "Step 4: with no <code>return</code> in the body, the new object is returned and stored in <code>u</code>.");
            step(src, { 4: "is-act", 8: "is-act" }, [["Own property", "name", "is-done"], ["Found on prototype", "hello", "is-cmp"], ["Returns", "'hi Ada'", "is-done"]], "<code>u.hello()</code> is found through the prototype link. It is a method call, so <code>this</code> is <code>u</code>.");
            step(["User('Bob');        // forgot new", "", "function User(name) {", "  this.name = name;", "}"], { 0: "is-out", 3: "is-out" }, [["this (strict)", "undefined", "is-out"], ["Result", "TypeError", "is-out"]], "Without <code>new</code> none of the four steps happen. It is a bare call, so in strict mode <code>this.name = name</code> throws. A <code>class</code> always refuses a call without <code>new</code>.");
            step(src, { 7: "is-done", 8: "is-done" }, [["create", "{}", "is-done"], ["link", "prototype", "is-done"], ["run", "this = object", "is-done"], ["return", "the object", "is-done"]], "<b>Conclusion.</b> <code>new</code> makes <code>this</code> a brand new object and returns it. Only an explicit <code>return</code> of another object replaces it.");
        }

        if (mode === "arrow") {
            const src = [
                "const timer = {",
                "  label: 'tick',",
                "  startBad() {",
                "    setTimeout(function () {",
                "      console.log(this.label);",
                "    }, 0);",
                "  },",
                "  startGood() {",
                "    setTimeout(() => {",
                "      console.log(this.label);",
                "    }, 0);",
                "  },",
                "};",
                "timer.startBad();",
                "timer.startGood();",
            ];
            step(src, { 3: "is-act", 8: "is-cmp" }, [], "Two methods do the same job. One callback is a <code>function</code>, the other is an arrow.");
            step(src, { 2: "is-act", 13: "is-act" }, [["Call site", "timer.startBad()", "is-act"], ["this in startBad", "timer", "is-done"]], "<code>startBad</code> is a method call, so inside <code>startBad</code> itself <code>this</code> is <code>timer</code>.");
            step(src, { 3: "is-act" }, [["Callback", "function () {}", "is-out"], ["Own this?", "yes, set by its caller", "is-out"]], "The <code>function</code> callback gets its <b>own</b> <code>this</code>. It does not look at the one outside.");
            step(src, { 4: "is-out" }, [["Who calls", "the timer", "is-out"], ["this.label", "undefined", "is-out"]], "Later the timer calls it, not <code>timer.something()</code>. So it prints <code>undefined</code>.");
            step(src, { 7: "is-act", 14: "is-act" }, [["Call site", "timer.startGood()", "is-act"], ["this in startGood", "timer", "is-done"]], "Now <code>startGood</code>. Again a method call, so <code>this</code> is <code>timer</code>.");
            step(src, { 8: "is-cmp" }, [["Callback", "() => {}", "is-done"], ["Own this?", "none", "is-done"], ["Looks in", "startGood", "is-cmp"]], "An arrow has <b>no <code>this</code> of its own</b>. The name is looked up in the surrounding scope, like a normal variable.");
            step(src, { 9: "is-done" }, [["Who calls", "the timer", "is-cmp"], ["this", "still timer", "is-done"], ["Prints", "'tick'", "is-done"]], "The timer calls it too, but that changes nothing. It prints <code>'tick'</code>.");
            step(["const obj = {", "  label: 'x',", "  bad: () => this.label,", "};", "obj.bad();"], { 2: "is-out", 4: "is-out" }, [["Surrounding scope", "the module, not obj", "is-out"], ["The dot", "ignored", "is-out"]], "The opposite mistake: an arrow used <em>as</em> a method. It takes <code>this</code> from outside the object, so <code>obj.bad()</code> cannot reach <code>'x'</code>.");
            step(src, { 3: "is-out", 8: "is-done" }, [["function", "this from the caller", "is-out"], ["arrow", "this from outside", "is-done"]], "<b>Conclusion.</b> Use arrows for callbacks inside methods. Use the <code>method() {}</code> form for the methods themselves.");
        }
        return f;
    },
};

/* ---- 5. Prototype chain ---- */

VIZ["prototype-chain"] = {
    title: "Property lookup walks the prototype chain",
    legend: [["lg-act", "searching here"], ["lg-done", "found"], ["lg-out", "miss"], ["lg-idle", "not reached"]],
    build() {
        const W = 660;
        const H = 290;
        const rows = [
            { y: 20, w: 220, label: "rex", sub: "own: { name: 'Rex' }" },
            { y: 85, w: 220, label: "Dog.prototype", sub: "bark()" },
            { y: 150, w: 220, label: "Animal.prototype", sub: "speak(), eat()" },
            { y: 215, w: 220, label: "Object.prototype", sub: "toString(), hasOwnProperty()" },
        ];
        const draw = (states, probe, hit) => {
            let s = "";
            rows.forEach((r, i) => {
                s += boxHTML(220, r.y, r.w, 44, r.label, states[i] || "n-idle", r.sub);
                if (i < rows.length - 1) s += arrowHTML(330, r.y + 44, 330, rows[i + 1].y - 2, states[i + 1] && states[i + 1] !== "n-idle" ? "e-act" : "e-idle", "");
            });
            s += capHTML(330, 285, "[[Prototype]] → null");
            if (probe) s += capHTML(110, 40, probe, "middle");
            if (hit) s += capHTML(560, 40, hit, "middle");
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({ stage: draw([]), note: "Every object holds a hidden link, <code>[[Prototype]]</code>, to another object. That column of links is the whole inheritance system - there are no classes underneath." });
        f.push({ stage: draw(["n-act"], "rex.name"), note: "Reading <code>rex.name</code>. The engine checks the object's <em>own</em> properties first." });
        f.push({ stage: draw(["n-done"], "rex.name", "'Rex' ✓"), note: "Hit on the first look. Own properties always shadow anything further down the chain." });
        f.push({ stage: draw(["n-out"], "rex.bark()"), note: "<code>bark</code> is not an own property of <code>rex</code>. Miss - follow the link." });
        f.push({ stage: draw(["n-out", "n-done"], "rex.bark()", "found on Dog ✓"), note: "Found on <code>Dog.prototype</code>. Methods live here, shared by <em>every</em> dog - which is why prototypes save memory." });
        f.push({ stage: draw(["n-out", "n-out"], "rex.speak()"), note: "<code>speak</code> misses on both the instance and <code>Dog.prototype</code>. Keep walking." });
        f.push({ stage: draw(["n-out", "n-out", "n-done"], "rex.speak()", "found on Animal ✓"), note: "Found two hops up. <code>class Dog extends Animal</code> is exactly this: it links <code>Dog.prototype</code> to <code>Animal.prototype</code>." });
        f.push({ stage: draw(["n-out", "n-out", "n-out", "n-done"], "rex.toString()", "found on Object ✓"), note: "Even <code>toString</code> comes from the chain. It ends at <code>Object.prototype</code>, whose own prototype is <code>null</code>." });
        f.push({ stage: draw(["n-out", "n-out", "n-out", "n-out"], "rex.fly", "undefined"), note: "A total miss returns <code>undefined</code> - not an error. Calling it does throw: <code>rex.fly is not a function</code>." });
        f.push({ stage: draw(["n-act", "n-idle", "n-idle", "n-idle"], "rex.bark = ƒ", "shadows Dog ⚠"), note: "<b>Writes never walk the chain.</b> Assigning always creates an <em>own</em> property, shadowing the inherited one for this object only." });
        return f;
    },
};

/* ---- 6. Call stack ---- */

VIZ["call-stack"] = {
    title: "The call stack - one thread, one pile of frames",
    legend: [["lg-act", "top frame"], ["lg-cmp", "waiting below"], ["lg-out", "unwinding"], ["lg-done", "returned"]],
    build() {
        const src = [
            "function total(items) {",
            "  return items.reduce((s, i) => s + price(i), 0);",
            "}",
            "function price(item) {",
            "  return taxed(item.net);",
            "}",
            "function taxed(net) {",
            "  return net * 1.2;",
            "}",
            "total(cart);",
        ];
        const view = (frames, out) =>
            panesHTML([
                { title: "Call stack", stack: true, items: frames, empty: "empty - the thread is idle" },
                { title: "Console", items: out, empty: "-" },
            ]);
        const f = [];
        f.push({ stage: codeHTML(src, { 9: "is-act" }) + view([], []), note: "The stack is empty. JavaScript has exactly <b>one</b> of these - one thread, one thing at a time." });
        f.push({ stage: codeHTML(src, { 0: "is-act", 9: "is-act" }) + view([{ text: "total(cart)", cls: "is-act" }], []), note: "Calling a function <em>pushes</em> a frame holding its arguments, locals and the return address." });
        f.push({ stage: codeHTML(src, { 1: "is-act" }) + view([{ text: "reduce callback", cls: "is-act" }, { text: "Array.reduce", cls: "is-cmp" }, { text: "total(cart)", cls: "is-cmp" }], []), note: "<code>reduce</code> and its callback are ordinary calls - they push frames too. Frames below are <em>frozen</em> until the top one returns." });
        f.push({ stage: codeHTML(src, { 3: "is-act" }) + view([{ text: "price(item)", cls: "is-act" }, { text: "reduce callback", cls: "is-cmp" }, { text: "Array.reduce", cls: "is-cmp" }, { text: "total(cart)", cls: "is-cmp" }], []), note: "Four deep. This pile, printed top to bottom, is precisely what a stack trace shows you." });
        f.push({ stage: codeHTML(src, { 6: "is-act" }) + view([{ text: "taxed(net)", cls: "is-act" }, { text: "price(item)", cls: "is-cmp" }, { text: "reduce callback", cls: "is-cmp" }, { text: "Array.reduce", cls: "is-cmp" }, { text: "total(cart)", cls: "is-cmp" }], []), note: "Five deep and about to return a number - the deepest point of this call." });
        f.push({ stage: codeHTML(src, { 7: "is-done", 4: "is-act" }) + view([{ text: "price(item)", cls: "is-act" }, { text: "reduce callback", cls: "is-cmp" }, { text: "Array.reduce", cls: "is-cmp" }, { text: "total(cart)", cls: "is-cmp" }], []), note: "<code>taxed</code> returns; its frame is <em>popped</em> and its locals become garbage. Control resumes exactly where it left off." });
        f.push({ stage: codeHTML(src, { 9: "is-done" }) + view([], [{ text: "84.00", cls: "is-done" }]), note: "Each return pops one frame until the stack is empty again and the value reaches the caller." });
        f.push({ stage: codeHTML(["function boom(n) { return boom(n + 1); }", "boom(1);"], { 0: "is-out" }) + panesHTML([{ title: "Call stack", stack: true, items: [{ text: "boom(11073)", cls: "is-out" }, { text: "boom(11072)", cls: "is-cmp" }, { text: "… ~11k frames", cls: "is-cmp" }], empty: "" }, { title: "Console", items: [{ text: "RangeError: Maximum call stack size exceeded", cls: "is-out" }] }]), note: "The stack is a <em>fixed-size</em> region. Recursion with no base case fills it and you get <b>RangeError</b> - the runtime refusing to overflow." });
        f.push({ stage: codeHTML(["setTimeout(() => step(n + 1), 0);"], { 0: "is-cmp" }) + panesHTML([{ title: "Call stack", stack: true, items: [{ text: "step(n)", cls: "is-act" }], empty: "" }, { title: "After the callback is queued", items: [{ text: "stack unwinds to empty", cls: "is-done" }] }]), note: "<b>The escape hatch:</b> deferring the next step through the event loop lets the stack drain between iterations, so depth never accumulates." });
        return f;
    },
};
/* ---- 7. The event loop ---- */

VIZ["event-loop"] = {
    title: "The event loop - why the order surprises you",
    legend: [["lg-act", "running now"], ["lg-cmp", "queued microtask"], ["lg-out", "queued macrotask"], ["lg-done", "printed"]],
    build() {
        const src = [
            "console.log('1 sync');",
            "",
            "setTimeout(() => console.log('4 timeout'), 0);",
            "",
            "Promise.resolve().then(() => console.log('3 micro'));",
            "",
            "console.log('2 sync');",
        ];
        const view = (stack, micro, macro, out) =>
            panesHTML([
                { title: "Call stack", stack: true, items: stack, empty: "empty" },
                { title: "Microtasks", items: micro, empty: "none" },
                { title: "Macrotasks", items: macro, empty: "none" },
                { title: "Console", items: out, empty: "-" },
            ]);
        const f = [];
        f.push({
            stage: codeHTML(src) + view([{ text: "run script", cls: "is-act" }], [], [], []),
            note: "The whole script is itself the first task. It runs top to bottom on the single call stack.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-act" }) + view([{ text: "console.log", cls: "is-act" }, { text: "run script", cls: "is-cmp" }], [], [], [{ text: "1 sync", cls: "is-done" }]),
            note: "Line 1 is synchronous: it runs and prints immediately.",
        });
        f.push({
            stage: codeHTML(src, { 2: "is-act" }) + view([{ text: "setTimeout", cls: "is-act" }, { text: "run script", cls: "is-cmp" }], [], [{ text: "() => log('4 timeout')", cls: "is-out" }], [{ text: "1 sync", cls: "is-done" }]),
            note: "<code>setTimeout</code> does <b>not</b> pause anything. It hands the callback to the host timer and returns instantly. <code>0</code> means <em>'as soon as allowed'</em>, not 'now'.",
        });
        f.push({
            stage: codeHTML(src, { 4: "is-act" }) + view([{ text: "Promise.then", cls: "is-act" }, { text: "run script", cls: "is-cmp" }], [{ text: "() => log('3 micro')", cls: "is-cmp" }], [{ text: "() => log('4 timeout')", cls: "is-out" }], [{ text: "1 sync", cls: "is-done" }]),
            note: "The promise is <em>already</em> resolved, so its callback goes straight onto the <b>microtask</b> queue - a separate, higher-priority queue.",
        });
        f.push({
            stage: codeHTML(src, { 6: "is-act" }) + view([{ text: "console.log", cls: "is-act" }, { text: "run script", cls: "is-cmp" }], [{ text: "() => log('3 micro')", cls: "is-cmp" }], [{ text: "() => log('4 timeout')", cls: "is-out" }], [{ text: "1 sync", cls: "is-done" }, { text: "2 sync", cls: "is-done" }]),
            note: "Line 7 prints second. <b>All synchronous code finishes before any queued callback runs</b> - that alone explains most ordering puzzles.",
        });
        f.push({
            stage: codeHTML(src, { 6: "is-done" }) + view([], [{ text: "() => log('3 micro')", cls: "is-cmp" }], [{ text: "() => log('4 timeout')", cls: "is-out" }], [{ text: "1 sync", cls: "is-done" }, { text: "2 sync", cls: "is-done" }]),
            note: "The script task ends and the stack empties. <em>Only now</em> does the event loop get a turn.",
        });
        f.push({
            stage: codeHTML(src, { 4: "is-cmp" }) + view([{ text: "() => log('3 micro')", cls: "is-act" }], [], [{ text: "() => log('4 timeout')", cls: "is-out" }], [{ text: "1 sync", cls: "is-done" }, { text: "2 sync", cls: "is-done" }, { text: "3 micro", cls: "is-done" }]),
            note: "Microtasks first. The loop drains the <em>entire</em> microtask queue before it will even look at a timer.",
        });
        f.push({
            stage: codeHTML(src, { 2: "is-cmp" }) + view([{ text: "() => log('4 timeout')", cls: "is-act" }], [], [], [{ text: "1 sync", cls: "is-done" }, { text: "2 sync", cls: "is-done" }, { text: "3 micro", cls: "is-done" }, { text: "4 timeout", cls: "is-done" }]),
            note: "Microtasks are empty, so one macrotask is taken. The <code>0 ms</code> timer runs <b>last</b> despite being registered first.",
        });
        f.push({
            stage: codeHTML(["queueMicrotask(function loop() {", "  queueMicrotask(loop);   // never yields", "});"], { 1: "is-out" }) + view([{ text: "loop", cls: "is-act" }], [{ text: "loop", cls: "is-out" }, { text: "loop", cls: "is-out" }, { text: "…forever", cls: "is-out" }], [{ text: "timer starves", cls: "is-out" }], [{ text: "page frozen", cls: "is-out" }]),
            note: "<b>The danger of that priority:</b> a microtask that queues another microtask never lets the loop reach rendering or timers. The tab locks up.",
        });
        f.push({
            stage: panesHTML([{ title: "One turn of the loop", items: [{ text: "1. run one macrotask", cls: "is-out" }, { text: "2. drain ALL microtasks", cls: "is-cmp" }, { text: "3. render (browser, ~60fps)", cls: "is-done" }, { text: "4. repeat", cls: "" }] }, { title: "Macrotask sources", items: ["setTimeout / setInterval", "I/O, DOM events", "MessageChannel"] }, { title: "Microtask sources", items: ["promise .then/.catch", "await resumption", "queueMicrotask()"] }]),
            note: "<b>Memorise this loop.</b> Every ordering question - promises vs timers, why a render is skipped, why an <code>await</code> resumes early - falls out of these four steps.",
        });
        return f;
    },
};

/* ---- 8. Promise states ---- */

VIZ["promise-states"] = {
    title: "A promise is a state machine with one transition",
    legend: [["lg-act", "current state"], ["lg-done", "fulfilled"], ["lg-out", "rejected"], ["lg-idle", "unreachable"]],
    build() {
        const W = 660;
        const H = 250;
        const draw = (p, ff, rr, caption) => {
            let s = "";
            s += boxHTML(40, 90, 150, 50, "pending", p, "no value yet");
            s += boxHTML(300, 30, 170, 50, "fulfilled", ff, "value = 42");
            s += boxHTML(300, 150, 170, 50, "rejected", rr, "reason = Error");
            s += arrowHTML(192, 105, 298, 62, ff !== "n-idle" ? "e-act" : "e-idle", "resolve(42)");
            s += arrowHTML(192, 126, 298, 168, rr !== "n-idle" ? "e-act" : "e-idle", "");
            s += capHTML(245, 200, "reject(err)");
            s += capHTML(555, 58, ".then runs");
            s += capHTML(555, 178, ".catch runs");
            if (caption) s += capHTML(330, 232, caption);
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({ stage: draw("n-act", "n-idle", "n-idle"), note: "A promise starts <b>pending</b>: the work is in flight and there is no value yet. Creating one starts the work <em>immediately</em> - promises are not lazy." });
        f.push({ stage: draw("n-act", "n-idle", "n-idle", "consumers attach and wait"), note: "You attach <code>.then</code>/<code>.catch</code> now, while it is still pending. They are just callbacks parked for later." });
        f.push({ stage: draw("n-out", "n-done", "n-idle", "settled - locked forever"), note: "<code>resolve(42)</code> moves it to <b>fulfilled</b>. This transition happens <em>at most once</em>: a settled promise can never change again." });
        f.push({ stage: draw("n-out", "n-done", "n-idle", "callbacks queued as microtasks"), note: "The registered <code>.then</code> callback is queued as a <b>microtask</b> - never called synchronously, even if the promise was already settled." });
        f.push({ stage: draw("n-out", "n-idle", "n-done", "the other branch"), note: "Had the work failed, <code>reject(err)</code> takes the lower path and <code>.catch</code> runs instead. Same machine, other exit." });
        f.push({
            stage: codeHTML(["fetchUser()", "  .then(u => u.id)      // returns a NEW promise", "  .then(id => load(id)) // a returned promise is awaited", "  .catch(err => null)   // handles ANY failure above", "  .finally(hideSpinner);"], { 1: "is-act" }) + draw("n-out", "n-done", "n-idle"),
            note: "Every <code>.then</code> returns a <b>new</b> promise, which is what makes chaining flat instead of nested. Returning a promise inside a <code>then</code> waits for it.",
        });
        f.push({
            stage: codeHTML(["fetchUser()", "  .then(u => u.id)", "  .then(id => load(id))", "  .catch(err => null)", "  .finally(hideSpinner);"], { 2: "is-out", 3: "is-cmp" }) + draw("n-out", "n-idle", "n-done"),
            note: "A rejection <em>skips</em> every <code>.then</code> until it finds a <code>.catch</code> - the same short-circuit as a <code>throw</code> travelling up a call stack.",
        });
        f.push({
            stage: codeHTML(["const p = fetchUser();   // starts NOW", "// ... 5 seconds pass ...", "p.then(render);          // still fine - value is replayed"], { 2: "is-cmp" }) + draw("n-out", "n-done", "n-idle", "attach late, still get the value"),
            note: "Because the state is stored, attaching a handler <em>after</em> settlement still works - the callback is simply queued at once. <b>An event you missed is gone; a promise you missed replays.</b>",
        });
        f.push({
            stage: codeHTML(["fetchUser();  // ⚠ no .catch, no await", "", "// → UnhandledPromiseRejection"], { 0: "is-out" }) + draw("n-out", "n-idle", "n-out", "nobody is listening"),
            note: "<b>The one rule to never break:</b> every promise chain must end in a <code>catch</code> or be <code>await</code>ed inside a <code>try</code>. An unhandled rejection crashes a Node process.",
        });
        return f;
    },
};

/* ---- 9. async / await ---- */

VIZ["async-await"] = {
    title: "await - a pause button built on microtasks",
    legend: [["lg-act", "executing"], ["lg-cmp", "suspended / queued"], ["lg-done", "finished"], ["lg-out", "waiting on I/O"]],
    build() {
        const src = [
            "async function load() {",
            "  console.log('A');",
            "  const r = await fetchUser();",
            "  console.log('C', r);",
            "  return r;",
            "}",
            "",
            "load();",
            "console.log('B');",
        ];
        const view = (stack, micro, out, extra) =>
            panesHTML([
                { title: "Call stack", stack: true, items: stack, empty: "empty" },
                { title: "Suspended", items: extra, empty: "none" },
                { title: "Microtasks", items: micro, empty: "none" },
                { title: "Console", items: out, empty: "-" },
            ]);
        const f = [];
        f.push({ stage: codeHTML(src, { 7: "is-act" }) + view([{ text: "load()", cls: "is-act" }], [], [], []), note: "An <code>async</code> function starts running <b>synchronously</b>, right away, like any other call. The <code>async</code> keyword changes only what it returns and where it may pause." });
        f.push({ stage: codeHTML(src, { 1: "is-act" }) + view([{ text: "load()", cls: "is-act" }], [], [{ text: "A", cls: "is-done" }], []), note: "Everything up to the first <code>await</code> runs immediately - <code>A</code> prints now." });
        f.push({ stage: codeHTML(src, { 2: "is-act" }) + view([{ text: "load()", cls: "is-act" }], [], [{ text: "A", cls: "is-done" }], [{ text: "fetchUser() in flight", cls: "is-out" }]), note: "<code>await</code> evaluates its operand, <code>fetchUser()</code>, which starts the request and returns a pending promise." });
        f.push({ stage: codeHTML(src, { 2: "is-cmp" }) + view([], [], [{ text: "A", cls: "is-done" }], [{ text: "load() paused at line 3", cls: "is-cmp" }]), note: "Now the trick: the function <b>suspends and returns</b>. Its frame leaves the stack, and <code>load()</code> hands its caller a pending promise. The thread is free - nothing is blocked." });
        f.push({ stage: codeHTML(src, { 8: "is-act" }) + view([{ text: "console.log('B')", cls: "is-act" }], [], [{ text: "A", cls: "is-done" }, { text: "B", cls: "is-done" }], [{ text: "load() paused", cls: "is-cmp" }]), note: "So the code <em>after</em> the call runs next: <code>B</code> prints before <code>C</code>. This is the ordering that trips people up." });
        f.push({ stage: codeHTML(src, { 2: "is-cmp" }) + view([], [{ text: "resume load() with r", cls: "is-cmp" }], [{ text: "A", cls: "is-done" }, { text: "B", cls: "is-done" }], [{ text: "load() paused", cls: "is-cmp" }]), note: "The fetch settles. The <em>continuation</em> - the rest of the function body - is queued as a <b>microtask</b>. It does not run instantly." });
        f.push({ stage: codeHTML(src, { 3: "is-act" }) + view([{ text: "load() resumed", cls: "is-act" }], [], [{ text: "A", cls: "is-done" }, { text: "B", cls: "is-done" }, { text: "C {…}", cls: "is-done" }], []), note: "The stack is empty, the loop drains microtasks, and <code>load</code> resumes at the exact line it left - locals intact." });
        f.push({ stage: codeHTML(src, { 4: "is-done" }) + view([], [], [{ text: "A", cls: "is-done" }, { text: "B", cls: "is-done" }, { text: "C {…}", cls: "is-done" }], [{ text: "load()'s promise → fulfilled(r)", cls: "is-done" }]), note: "<code>return r</code> <b>fulfils the promise that <code>load()</code> returned earlier</b>. An async function always returns a promise, never a bare value." });
        f.push({
            stage: codeHTML(["// serial - 600ms", "const a = await slow();  // 300ms", "const b = await slow();  // 300ms", "", "// parallel - 300ms", "const [a, b] = await Promise.all([slow(), slow()]);"], { 1: "is-out", 2: "is-out", 5: "is-done" }),
            note: "<b>The costly habit:</b> two independent awaits run one after the other. Start both promises first, then await together - same code, half the latency.",
        });
        return f;
    },
};

/* ---- 10. Promise combinators ---- */

VIZ["promise-concurrency"] = {
    title: "Running promises together",
    legend: [["lg-done", "fulfilled"], ["lg-out", "rejected"], ["lg-act", "settles the combinator"], ["lg-idle", "still running"]],
    options: [
        { value: "all", label: "Promise.all - all or nothing" },
        { value: "allsettled", label: "Promise.allSettled - always waits for everyone" },
        { value: "race", label: "Promise.race - first to settle, good or bad" },
        { value: "any", label: "Promise.any - first success" },
    ],
    build(option) {
        const mode = option || "all";
        const ticks = [{ at: 0, label: "0" }, { at: 0.25, label: "100ms" }, { at: 0.5, label: "200ms" }, { at: 1, label: "400ms" }];
        const chart = (now, states, result, names = ["A ✓ 100ms", "B ✗ 200ms", "C ✓ 400ms"]) =>
            timelineHTML(
                640,
                [0.25, 0.5, 1]
                    .map((end, i) => ({ label: names[i], marks: [{ at: 0, width: end, label: "", state: states[i] || "n-idle" }] }))
                    .concat([{ label: "result", marks: result ? [{ at: 0, width: result[2], label: result[0], state: result[1] }] : [] }]),
                ticks,
                now
            );
        const panel = (title, items) => panesHTML([{ title, items: items.map(([text, cls]) => ({ text, cls })), empty: "nothing yet" }]);
        const f = [];
        const step = (now, states, result, extra, note, names) =>
            f.push({ stage: `<div class="vstack">${chart(now, states, result, names)}${extra || ""}</div>`, note });

        if (mode === "all") {
            const run = "n-idle";
            step(0, [run], null, "", "Three requests start <b>at the same moment</b>. <code>A</code> takes 100 ms, <code>B</code> fails at 200 ms, <code>C</code> takes 400 ms.");
            step(0.02, [], null, panel("Promise.all state", [["pending", "is-cmp"]]), "<code>Promise.all([a, b, c])</code> returns one new promise and subscribes to all three inputs.");
            step(0.25, ["n-done"], null, panel("Saved results", [["index 0: A", "is-done"]]), "At 100 ms <code>A</code> fulfils. <code>all</code> saves the value in slot 0.");
            step(0.35, ["n-done"], null, panel("Promise.all state", [["pending: 2 missing", "is-cmp"]]), "It cannot fulfil yet. It needs <b>every</b> input to fulfil.");
            step(0.5, ["n-done", "n-out"], ["rejects: B", "n-out", 0.5], panel("Promise.all state", [["rejected with B's error", "is-out"]]), "At 200 ms <code>B</code> rejects. <code>all</code> rejects <b>at once</b> with that reason and does not wait for <code>C</code>.");
            step(0.8, ["n-done", "n-out"], ["rejects: B", "n-out", 0.5], panel("C", [["still running", "is-cmp"]]), "<code>C</code> is still running. A rejection cancels nothing.");
            step(1, ["n-done", "n-out", "n-done"], ["rejects: B", "n-out", 0.5], panel("C's value", [["ignored", "is-out"]]), "<code>C</code> finishes at 400 ms, but <code>all</code> has already settled, so its value is thrown away.");
            step(1, ["n-done", "n-done", "n-done"], ["[a, b, c]", "n-done", 1], panel("Order of values", [["a, b, c = input order", "is-done"]]), "Compare the good case, where <code>B</code> succeeds: <code>all</code> fulfils at 400 ms with values in <b>input order</b>, not finishing order.", ["A ✓ 100ms", "B ✓ 200ms", "C ✓ 400ms"]);
            step(1, ["n-done", "n-out", "n-done"], ["rejects: B", "n-out", 0.5], panel("Use when", [["you need every result", "is-done"]]), "<b>Conclusion.</b> <code>Promise.all</code> is all or nothing: the first failure decides, and the other work keeps running.");
        }
        if (mode === "allsettled") {
            const rows = [["0: fulfilled, value a", "is-done"], ["1: rejected, reason err", "is-out"], ["2: fulfilled, value c", "is-done"]];
            step(0, [], null, "", "The same three requests. <code>Promise.allSettled</code> wants to know how <b>each one</b> ended.");
            step(0.02, [], null, panel("Records", []), "It returns one new promise and keeps an empty record for every input.");
            step(0.25, ["n-done"], null, panel("Records", [rows[0]]), "At 100 ms <code>A</code> fulfils. Its record gets <code>status: 'fulfilled'</code> and the value.");
            step(0.5, ["n-done", "n-out"], null, panel("Records", rows.slice(0, 2)), "At 200 ms <code>B</code> rejects. That is just one more record, with <code>status: 'rejected'</code> and the reason.");
            step(0.7, ["n-done", "n-out"], null, panel("State", [["still pending", "is-cmp"]]), "Nothing is settled yet. A failure does not end the wait, because <code>C</code> is still running.");
            step(1, ["n-done", "n-out", "n-done"], null, panel("Records", rows), "At 400 ms <code>C</code> fulfils. Now all three records are filled.");
            step(1, ["n-done", "n-out", "n-done"], ["3 records", "n-act", 1], panel("Records (input order)", rows), "The promise <b>fulfils</b> with the array of records. <code>allSettled</code> never rejects, and it takes as long as the slowest input.");
            step(1, ["n-done", "n-out", "n-done"], ["3 records", "n-act", 1], codeHTML(["const results = await Promise.allSettled([a, b, c]);", "const ok = results.filter(r => r.status === 'fulfilled');", "const failed = results.filter(r => r.status === 'rejected');"], { 1: "is-done", 2: "is-out" }), "You do not need <code>try/catch</code> for the failures. Read <code>status</code> and sort them yourself.");
            step(1, ["n-done", "n-out", "n-done"], ["3 records", "n-act", 1], panel("Use when", [["partial success is still useful", "is-done"]]), "<b>Conclusion.</b> <code>allSettled</code> waits for everyone and reports every outcome. It suits dashboards and batch jobs.");
        }
        if (mode === "race") {
            const win = ["fulfils: a", "n-done", 0.25];
            step(0, [], null, "", "The same three requests. <code>Promise.race</code> cares only about <b>who settles first</b>.");
            step(0.02, [], null, panel("Race state", [["pending", "is-cmp"]]), "The returned promise waits for the first input that fulfils <b>or</b> rejects.");
            step(0.25, ["n-done"], win, panel("Race state", [["fulfilled with a", "is-done"]]), "At 100 ms <code>A</code> fulfils first, so <code>race</code> fulfils with <code>a</code>.");
            step(0.5, ["n-done", "n-out"], win, panel("B's error", [["ignored", "is-out"]]), "At 200 ms <code>B</code> rejects. The race is already over, so nothing changes.");
            step(1, ["n-done", "n-out", "n-done"], win, panel("C's value", [["ignored", "is-out"]]), "<code>C</code> also runs to the end. Losing a race does not stop any work.");
            step(0.25, ["n-out"], ["rejects: A", "n-out", 0.25], panel("Race state", [["rejected with A's error", "is-out"]]), "Now suppose <code>A</code> had <b>failed</b> at 100 ms. Then <code>race</code> rejects, although slower inputs might succeed.", ["A ✗ 100ms", "B ✗ 200ms", "C ✓ 400ms"]);
            const code = ["const timeout = new Promise((_, reject) =>", "  setTimeout(() => reject(new Error('timeout')), 200));", "", "await Promise.race([fetchUser(), timeout]);"];
            step(0.02, [], null, codeHTML(code, { 1: "is-cmp", 3: "is-act" }), "The classic use is a deadline: race the real work against a timer that rejects after 200 ms.", ["(unused)", "timer 200ms", "fetch 400ms"]);
            step(0.5, ["n-idle", "n-out"], ["timeout", "n-out", 0.5], codeHTML(code, { 1: "is-out" }), "If the work takes 400 ms, the timer wins at 200 ms. The work still runs; to really stop a <code>fetch</code>, use <code>AbortController</code>.", ["(unused)", "timer 200ms", "fetch 400ms"]);
            step(0.25, ["n-done"], win, panel("Use when", [["first answer of any kind", "is-done"]]), "<b>Conclusion.</b> <code>Promise.race</code> copies the first outcome, good or bad.");
        }
        if (mode === "any") {
            const bad = ["A ✗ 100ms", "B ✗ 200ms", "C ✓ 400ms"];
            step(0, [], null, "", "<code>Promise.any</code> wants the first <b>success</b>. Here the first mirror fails, the second fails, the third works.", bad);
            step(0.02, [], null, panel("Collected errors", []), "It returns one new promise and keeps a list for errors, one slot per input.", bad);
            step(0.25, ["n-out"], null, panel("Collected errors", [["A's error", "is-out"]]), "At 100 ms <code>A</code> rejects. <code>any</code> notes the error and keeps waiting.", bad);
            step(0.5, ["n-out", "n-out"], null, panel("Collected errors", [["A's error", "is-out"], ["B's error", "is-out"]]), "At 200 ms <code>B</code> rejects too. Still not settled, because one input could succeed.", bad);
            step(1, ["n-out", "n-out", "n-done"], ["fulfils: c", "n-done", 1], panel("State", [["fulfilled with c", "is-done"]]), "At 400 ms <code>C</code> fulfils. <code>any</code> fulfils with <code>c</code>, and the earlier errors are dropped.", bad);
            step(0.25, ["n-done"], ["fulfils: a", "n-done", 0.25], panel("State", [["fulfilled with a", "is-done"]]), "If <code>A</code> had succeeded, <code>any</code> would fulfil at 100 ms and ignore the rest.");
            const none = ["A ✗ 100ms", "B ✗ 200ms", "C ✗ 400ms"];
            step(1, ["n-out", "n-out", "n-out"], ["AggregateError", "n-out", 1], panel("error.errors", [["A's error", "is-out"], ["B's error", "is-out"], ["C's error", "is-out"]]), "Only if <b>every</b> input rejects does <code>any</code> reject, with an <code>AggregateError</code> that holds all the reasons.", none);
            step(1, ["n-out", "n-out", "n-done"], ["fulfils: c", "n-done", 1], panel("Use when", [["any one source is enough", "is-done"]]), "<b>Conclusion.</b> <code>Promise.any</code> ignores failures until there is no hope left. It suits backup servers and mirrors.", bad);
        }
        return f;
    },
};
/* ---- 11. Array iteration methods ---- */

VIZ["array-methods"] = {
    title: "Array methods, element by element",
    legend: [["lg-act", "current element"], ["lg-done", "kept / produced"], ["lg-out", "dropped"], ["lg-idle", "not visited"]],
    options: [
        { value: "map", label: "map - same length, each value transformed" },
        { value: "filter", label: "filter - a subset, values untouched" },
        { value: "reduce", label: "reduce - many values folded into one" },
        { value: "find", label: "find / some / every - the short-circuiting three" },
    ],
    build(option) {
        const mode = option || "map";
        const src = [3, 8, 2, 9, 4];
        const f = [];
        const dim = (upto) => {
            const m = {};
            src.forEach((_, i) => { if (i > upto) m[i] = "is-dim"; });
            return m;
        };

        if (mode === "map") {
            f.push({ stage: cellsHTML(src) + `<div class="pane-title">nums.map(n =&gt; n * 2)</div>`, note: "<code>map</code> builds a <b>new array of the same length</b>. The original is never touched." });
            const out = [];
            src.forEach((n, i) => {
                out.push(n * 2);
                const marks = { ...dim(i) };
                marks[i] = "is-active";
                f.push({
                    stage: cellsHTML(src, marks) + cellsHTML(out.concat(Array(src.length - out.length).fill("")), Object.fromEntries(out.map((_, j) => [j, j === i ? "is-done" : "is-cmp"]))),
                    note: `Element <code>${n}</code> at index <code>${i}</code> → callback returns <code>${n * 2}</code>, which is written to the <em>same index</em> of the output.`,
                });
            });
            f.push({ stage: cellsHTML(src, Object.fromEntries(src.map((_, i) => [i, "is-dim"]))) + cellsHTML(out, Object.fromEntries(out.map((_, i) => [i, "is-done"]))), note: "<b>Conclusion.</b> Length in = length out, always. If your callback has no <code>return</code>, you get an array of <code>undefined</code> - the single most common <code>map</code> bug." });
        }
        if (mode === "filter") {
            f.push({ stage: cellsHTML(src) + `<div class="pane-title">nums.filter(n =&gt; n &gt; 3)</div>`, note: "<code>filter</code> keeps the values as they are and decides only <em>whether</em> each survives - on the truthiness of the callback's return." });
            const out = [];
            src.forEach((n, i) => {
                const keep = n > 3;
                if (keep) out.push(n);
                const marks = { ...dim(i) };
                marks[i] = keep ? "is-done" : "is-out";
                f.push({
                    stage: cellsHTML(src, marks) + (out.length ? cellsHTML(out, Object.fromEntries(out.map((_, j) => [j, "is-done"]))) : ""),
                    note: keep
                        ? `<code>${n} > 3</code> is <b>true</b> → kept. Note it lands at output index <code>${out.length - 1}</code>, not <code>${i}</code>.`
                        : `<code>${n} > 3</code> is <b>false</b> → dropped. Indices in the result close up behind it.`,
                });
            });
            f.push({ stage: cellsHTML(out, Object.fromEntries(out.map((_, i) => [i, "is-done"]))), note: "<b>Conclusion.</b> Output length ≤ input length, and indices are renumbered. Chain it before <code>map</code> so the transform runs on fewer items." });
        }
        if (mode === "reduce") {
            f.push({ stage: cellsHTML(src) + panesHTML([{ title: "accumulator", items: [{ text: "0  (the seed)", cls: "is-cmp" }] }]), note: "<code>reduce</code> carries an <b>accumulator</b> across the whole array. Always pass the seed - without it the first element becomes the seed and an empty array throws." });
            let acc = 0;
            src.forEach((n, i) => {
                const before = acc;
                acc += n;
                const marks = { ...dim(i) };
                marks[i] = "is-active";
                f.push({
                    stage: cellsHTML(src, marks) + panesHTML([{ title: "accumulator", items: [{ text: `${before} + ${n} = ${acc}`, cls: "is-act" }] }]),
                    note: `The callback receives <code>(acc=${before}, value=${n})</code> and <b>returns the next accumulator</b>: <code>${acc}</code>. Forgetting that return is why <code>reduce</code> yields <code>undefined</code>.`,
                });
            });
            f.push({ stage: cellsHTML(src, Object.fromEntries(src.map((_, i) => [i, "is-done"]))) + panesHTML([{ title: "result", items: [{ text: String(acc), cls: "is-done" }] }]), note: "<b>Conclusion.</b> <code>reduce</code> is the general case - <code>map</code>, <code>filter</code> and <code>sum</code> are all reduces. Reach for it when the result is not an array of the same shape: a total, a lookup object, a grouping." });
        }
        if (mode === "find") {
            const call = (text) => `<div class="pane-title">${text}</div>`;
            const answer = (title, text, cls) => panesHTML([{ title, items: [{ text, cls }] }]);
            f.push({ stage: cellsHTML(src) + call("nums.find(n =&gt; n &gt; 5)"), note: "<code>find</code>, <code>some</code> and <code>every</code> can <b>stop early</b>. Watch how few elements each one visits in <code>[3, 8, 2, 9, 4]</code>." });
            f.push({ stage: cellsHTML(src, { 0: "is-active", 1: "is-dim", 2: "is-dim", 3: "is-dim", 4: "is-dim" }) + call("find: is 3 &gt; 5 ?"), note: "<code>find</code> starts at index <code>0</code>. <code>3 > 5</code> is false, so it keeps looking." });
            f.push({ stage: cellsHTML(src, { 0: "is-out", 1: "is-active", 2: "is-dim", 3: "is-dim", 4: "is-dim" }) + call("find: is 8 &gt; 5 ?"), note: "Index <code>1</code>: <code>8 > 5</code> is true. This is the first match." });
            f.push({ stage: cellsHTML(src, { 0: "is-out", 1: "is-done", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost" }) + answer("find returns", "8", "is-done"), note: "<code>find</code> returns <b>8 immediately</b> and never visits indices 2-4, even though <code>9</code> would match too. <code>findIndex</code> would return <code>1</code>." });
            f.push({ stage: cellsHTML(src, { 0: "is-out", 1: "is-done", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost" }) + answer("some(n => n > 5)", "true - after 2 elements", "is-done"), note: "<code>some</code> asks 'is there at least one?'. It walks the same way and stops on the first <em>truthy</em> result: <code>true</code> after two elements." });
            f.push({ stage: cellsHTML(src, { 0: "is-out", 1: "is-ghost", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost" }) + answer("every(n => n > 5)", "false - after 1 element", "is-out"), note: "<code>every</code> asks 'do all of them pass?'. The very first element, <code>3</code>, fails, so it answers <code>false</code> after <b>one</b> element." });
            f.push({ stage: cellsHTML(src, Object.fromEntries(src.map((_, i) => [i, "is-out"]))) + answer("find(n => n > 10)", "undefined - nothing matched", "is-out"), note: "No early exit without a match: <code>find(n => n > 10)</code> must check all five elements, then returns <code>undefined</code>. <code>findIndex</code> returns <code>-1</code>." });
            f.push({ stage: cellsHTML(src, Object.fromEntries(src.map((_, i) => [i, "is-active"]))) + answer("filter(n => n > 5)[0]", "8 - but all 5 were visited", "is-cmp"), note: "The slow way to get the same <code>8</code>: <code>filter(...)[0]</code> always scans the whole array and builds a new array <code>[8, 9]</code> first." });
            f.push({ stage: panesHTML([{ title: "Need the value", items: [{ text: "find", cls: "is-done" }] }, { title: "Need the position", items: [{ text: "findIndex / indexOf", cls: "is-cmp" }] }, { title: "Need yes/no", items: [{ text: "some / every / includes", cls: "is-act" }] }]), note: "<b>Conclusion.</b> Pick by what you will do with the answer. All three stop as soon as the answer is known, which matters when the array is long or the test is slow." });
        }
        return f;
    },
};

/* ---- 12. Coercion and equality ---- */

VIZ["coercion"] = {
    title: "Comparing values",
    legend: [["lg-act", "step applied"], ["lg-done", "true"], ["lg-out", "false"], ["lg-cmp", "conversion"]],
    options: [
        { value: "loose", label: "== steps through the coercion algorithm" },
        { value: "strict", label: "=== compares without converting anything" },
        { value: "truthy", label: "Truthiness - what if() actually asks" },
    ],
    build(option) {
        const mode = option || "loose";
        const f = [];
        const row = (a, op, b, r) => panesHTML([{ title: "left", items: [{ text: a, cls: "is-act" }] }, { title: "operator", items: [{ text: op }] }, { title: "right", items: [{ text: b, cls: "is-act" }] }, { title: "result", items: [{ text: r, cls: r === "true" ? "is-done" : r === "false" ? "is-out" : "is-cmp" }] }]);

        if (mode === "loose") {
            f.push({ stage: row("0", "==", "'0'", "?"), note: "<code>==</code> allows the two sides to be <em>converted</em> until the types match. Here is the actual algorithm, step by step." });
            f.push({ stage: row("0 (number)", "==", "'0' (string)", "types differ"), note: "Step 1: are the types the same? No - number vs string. So coercion begins." });
            f.push({ stage: row("0 (number)", "==", "Number('0') → 0", "0 == 0"), note: "Step 2: when one side is a number and the other a string, the <b>string is converted to a number</b>. <code>'0'</code> becomes <code>0</code>." });
            f.push({ stage: row("0", "==", "0", "true"), note: "Now the types match and the values are equal → <code>true</code>. Perfectly logical, and almost never what you meant to ask." });
            f.push({ stage: row("null", "==", "undefined", "true"), note: "A hard-coded rule: <code>null</code> and <code>undefined</code> are loosely equal to <b>each other and to nothing else</b> - not even <code>0</code> or <code>''</code>." });
            f.push({ stage: row("[]", "==", "false", "?"), note: "Now the famous one. Both sides get converted, but not to what you expect." });
            f.push({ stage: row("[]", "==", "Number(false) → 0", "[] == 0"), note: "A boolean is always converted to a number first: <code>false</code> → <code>0</code>." });
            f.push({ stage: row("String([]) → ''", "==", "0", "'' == 0"), note: "An object is converted to a primitive via <code>valueOf</code>/<code>toString</code>. An empty array stringifies to the <b>empty string</b>." });
            f.push({ stage: row("Number('') → 0", "==", "0", "true"), note: "And <code>Number('')</code> is <code>0</code>. So <code>[] == false</code> is <b>true</b> - three conversions deep, which is exactly why nobody can predict it." });
            f.push({ stage: panesHTML([{ title: "Use ==", items: [{ text: "x == null  (null OR undefined)", cls: "is-done" }] }, { title: "Use === everywhere else", items: [{ text: "no conversions, no surprises", cls: "is-done" }] }, { title: "Never rely on", items: [{ text: "'' == 0, [] == false, '1' == true", cls: "is-out" }] }]), note: "<b>Conclusion.</b> Always use <code>===</code>, with the single idiomatic exception <code>x == null</code>, which is a deliberate shorthand for 'null or undefined'." });
        }
        if (mode === "strict") {
            f.push({ stage: row("0", "===", "'0'", "?"), note: "<code>===</code> asks two questions, in this order: <b>same type?</b> then <b>same value?</b> It never converts anything." });
            f.push({ stage: row("0 (number)", "===", "'0' (string)", "false"), note: "Question 1: are the types identical? No - number vs string. The answer is <code>false</code> at once, and question 2 is never asked." });
            f.push({ stage: row("2 (number)", "===", "2 (number)", "same type"), note: "Now <code>2 === 2</code>. Question 1: both are numbers, so <code>===</code> goes on to question 2." });
            f.push({ stage: row("2", "===", "2", "true"), note: "Question 2: same value? Yes → <code>true</code>. For primitives that is the entire algorithm." });
            f.push({ stage: row("{a:1}", "===", "{a:1}", "false"), note: "Two objects are equal only if they are the <b>same object in memory</b>. These are two separate objects with identical contents, so the answer is <code>false</code>." });
            f.push({ stage: row("user", "===", "sameUser", "true"), note: "After <code>const sameUser = user</code> both names lead to <em>one</em> object, so <code>user === sameUser</code> is <code>true</code>. This is reference equality." });
            f.push({ stage: row("NaN", "===", "NaN", "false"), note: "The one exception: <code>NaN</code> equals nothing, including itself. Test it with <code>Number.isNaN(x)</code> or <code>Object.is(x, NaN)</code>." });
            f.push({ stage: row("0", "===", "-0", "true"), note: "And the mirror exception: <code>0 === -0</code> is <code>true</code> even though they are distinguishable values. <code>Object.is</code> reports them as different - it is <code>===</code> with those two special cases repaired." });
            f.push({ stage: panesHTML([{ title: "=== is true when", items: [{ text: "same type and same value", cls: "is-done" }, { text: "or: the very same object", cls: "is-done" }] }, { title: "=== never", items: [{ text: "converts a value", cls: "is-cmp" }, { text: "compares object contents", cls: "is-out" }] }, { title: "Two odd cases", items: [{ text: "NaN === NaN  → false", cls: "is-out" }, { text: "0 === -0  → true", cls: "is-cmp" }] }]), note: "<b>Conclusion.</b> <code>===</code> is two quick checks and no conversion, so its answer is easy to predict. Remember reference equality for objects and the <code>NaN</code> exception." });
        }
        if (mode === "truthy") {
            const falsy = ["false", "0", "-0", "0n", "''", "null", "undefined", "NaN"];
            const ask = (value, answer, cls) => panesHTML([{ title: "x", items: [{ text: value, cls: "is-act" }] }, { title: "Boolean(x)", items: [{ text: answer, cls }] }]);
            f.push({ stage: codeHTML(["if (x) {", "  run();", "}"], { 0: "is-act" }) + ask("any value", "true or false?", "is-cmp"), note: "<code>if (x)</code> does not test whether <code>x</code> exists. It converts <code>x</code> to a boolean, exactly like <code>Boolean(x)</code>, and tests that." });
            f.push({ stage: panesHTML([{ title: "The 8 falsy values - memorise these", items: falsy.map((t) => ({ text: t, cls: "is-out" })) }]), note: "<b>Eight values are falsy; literally everything else is truthy.</b> With any of these eight, the <code>if</code> block is skipped." });
            f.push({ stage: panesHTML([{ title: "Surprisingly truthy", items: [{ text: "'0'   (non-empty string)", cls: "is-done" }, { text: "'false'", cls: "is-done" }, { text: "[]    (empty array)", cls: "is-done" }, { text: "{}    (empty object)", cls: "is-done" }, { text: "function () {}", cls: "is-done" }] }]), note: "Every non-empty string is truthy, even <code>'0'</code> and <code>'false'</code>. Every object is truthy, including empty arrays and empty objects." });
            f.push({ stage: codeHTML(["const items = [];", "if (items) show();          // runs: [] is truthy", "if (items.length) show();   // skipped: 0 is falsy"], { 1: "is-out", 2: "is-done" }) + ask("items.length → 0", "false", "is-out"), note: "So <code>if (items)</code> cannot tell you whether an array is empty. Check <code>items.length</code> (or <code>Object.keys(o).length</code> for an object) yourself." });
            f.push({ stage: codeHTML(["const count = 0;            // a real, valid value", "if (count) render();        // skipped!"], { 1: "is-out" }) + ask("count → 0", "false", "is-out"), note: "<b>The bug this causes:</b> <code>count</code> is a legitimate <code>0</code>, but <code>0</code> is falsy, so <code>render()</code> never runs. The same happens with an empty string <code>''</code>." });
            f.push({ stage: codeHTML(["const count = 0;", "if (count !== undefined) render();   // runs", "if (name != null) greet();           // null or undefined only"], { 1: "is-done", 2: "is-done" }) + ask("count !== undefined", "true", "is-done"), note: "The fix: test for what you actually mean. <code>count !== undefined</code> lets a real <code>0</code> through, and <code>name != null</code> rejects only <code>null</code> and <code>undefined</code>." });
            f.push({ stage: codeHTML(["const input = 0;", "const port = input || 3000;   // 3000"], { 1: "is-out" }) + panesHTML([{ title: "input", items: [{ text: "0  (falsy)", cls: "is-out" }] }, { title: "|| falls back on", items: [{ text: "any falsy value", cls: "is-cmp" }] }, { title: "port", items: [{ text: "3000  - the 0 is lost", cls: "is-out" }] }]), note: "Defaults have the same trap. <code>||</code> returns its right side whenever the left side is falsy, so a real <code>0</code> is replaced by <code>3000</code>." });
            f.push({ stage: codeHTML(["const input = 0;", "const port = input ?? 3000;   // 0"], { 1: "is-done" }) + panesHTML([{ title: "input", items: [{ text: "0  (not null, not undefined)", cls: "is-done" }] }, { title: "?? falls back on", items: [{ text: "null and undefined only", cls: "is-cmp" }] }, { title: "port", items: [{ text: "0  - kept", cls: "is-done" }] }]), note: "<code>??</code> falls back only on <code>null</code> and <code>undefined</code>, so the <code>0</code> survives. Use <code>??</code> for defaults unless you really mean 'any falsy value'." });
            f.push({ stage: panesHTML([{ title: "if (x) asks", items: [{ text: "is Boolean(x) true?", cls: "is-act" }] }, { title: "Falsy (8)", items: [{ text: "false  0  -0  0n", cls: "is-out" }, { text: "''  null  undefined  NaN", cls: "is-out" }] }, { title: "Safe habits", items: [{ text: "check .length for empty", cls: "is-done" }, { text: "default with ??", cls: "is-done" }] }]), note: "<b>Conclusion.</b> Truthiness is a conversion, not an existence check. Learn the eight falsy values, and write the test you really mean when <code>0</code> or <code>''</code> can be valid." });
        }
        return f;
    },
};

/* ---- 13. References, copying and mutation ---- */

VIZ["copy-depth"] = {
    title: "Copying an object",
    legend: [["lg-act", "in use"], ["lg-done", "independent"], ["lg-out", "shared - change shows in both"], ["lg-idle", "untouched"]],
    options: [
        { value: "assign", label: "Assignment - two names, one object" },
        { value: "shallow", label: "Spread - a new top level, shared insides" },
        { value: "deep", label: "structuredClone - fully independent" },
    ],
    build(option) {
        const mode = option || "assign";
        /* o: a, b, o1, o2, t1, t2 = box states; n1, n2 = names; tags1, tags2 = arrays;
           bTo = "o1" | "o2" | null; t2To = "t1" | "t2" (which array the copy points to) */
        const draw = (o) => {
            let s = "";
            s += boxHTML(30, 40, 110, 40, "a", o.a || "n-idle");
            if (o.bTo) s += boxHTML(30, 150, 110, 40, "b", o.b || "n-idle");
            s += boxHTML(230, 38, 190, 44, `{ name: '${o.n1 || "x"}', tags }`, o.o1 || "n-idle");
            s += arrowHTML(142, 60, 228, 60, "e-act");
            if (o.bTo === "o2") s += boxHTML(230, 148, 190, 44, `{ name: '${o.n2 || "x"}', tags }`, o.o2 || "n-idle");
            if (o.bTo) s += arrowHTML(142, 170, 228, o.bTo === "o1" ? 74 : 170, "e-act");
            s += boxHTML(490, 38, 130, 44, o.tags1 || "['js']", o.t1 || "n-idle");
            s += arrowHTML(422, 60, 488, 60, "e-act");
            if (o.bTo === "o2") {
                if (o.t2To === "t2") s += boxHTML(490, 148, 130, 44, o.tags2 || "['js']", o.t2 || "n-idle");
                s += arrowHTML(422, 170, 488, o.t2To === "t2" ? 170 : 76, "e-act");
            }
            s += capHTML(320, 232, o.cap);
            return svgHTML(640, 250, s);
        };
        const f = [];
        const step = (o, note) => f.push({ stage: draw(o), note });
        step({ cap: "const a = { name: 'x', tags: ['js'] }", a: "n-act" }, "<code>a</code> holds a <b>reference</b> to an object. The object holds another reference, to the <code>tags</code> array.");

        if (mode === "assign") {
            step({ cap: "const b = a;", a: "n-act", b: "n-act", bTo: "o1" }, "Assignment copies the <em>reference</em>. <code>b</code> points to the same object.");
            step({ cap: "how many objects now?", a: "n-act", b: "n-act", bTo: "o1", o1: "n-out", t1: "n-out" }, "There is still only <b>one</b> object and one array. Nothing was duplicated.");
            step({ cap: "b.name = 'y'", b: "n-act", bTo: "o1", n1: "y", o1: "n-out" }, "We write through <code>b</code>. The one shared object changes.");
            step({ cap: "a.name → 'y'", a: "n-act", bTo: "o1", n1: "y", o1: "n-out" }, "Reading through <code>a</code> now gives <code>'y'</code>, although we never wrote to <code>a</code>.");
            step({ cap: "b.tags.push('ts')", b: "n-act", bTo: "o1", n1: "y", o1: "n-out", t1: "n-out", tags1: "['js', 'ts']" }, "The same happens one level down: <code>a.tags</code> and <code>b.tags</code> are the same array.");
            step({ cap: "a === b  →  true", a: "n-act", b: "n-act", bTo: "o1", n1: "y", tags1: "['js', 'ts']" }, "<code>a === b</code> is <code>true</code>. <code>===</code> on objects asks whether both are the very same object.");
            step({ cap: "const c = { name: 'y', tags: ['js', 'ts'] };  a === c  →  false", a: "n-act", bTo: "o1", n1: "y", tags1: "['js', 'ts']" }, "A separate object <code>c</code> with equal content is <b>not</b> <code>===</code> to <code>a</code>. Content is not compared.");
            step({ cap: "one object, two names", a: "n-done", b: "n-done", bTo: "o1", n1: "y", o1: "n-out", t1: "n-out", tags1: "['js', 'ts']" }, "<b>Conclusion.</b> <code>const b = a</code> is not a copy. If you want a second object, you have to ask for one.");
        }
        if (mode === "shallow") {
            const base = { bTo: "o2" };
            step({ ...base, cap: "const b = { ...a };  builds a new outer object", a: "n-act", b: "n-act", o2: "n-act" }, "Spread creates a <b>new outer object</b> for <code>b</code>.");
            step({ ...base, cap: "copies each property value", o1: "n-done", o2: "n-done", t1: "n-out" }, "It copies each property value. <code>name</code> is a string. <code>tags</code> is a <em>reference</em>, so both objects point to one array.");
            step({ ...base, cap: "a === b  →  false,  a.tags === b.tags  →  true", a: "n-act", b: "n-act", t1: "n-out" }, "The outer objects are different, but the inner arrays are identical.");
            step({ ...base, cap: "b.name = 'y'", b: "n-act", o2: "n-act", n2: "y", t1: "n-out" }, "A write to the top level changes only <code>b</code>'s own object.");
            step({ ...base, cap: "a.name  →  'x'  (safe)", a: "n-act", o1: "n-done", o2: "n-done", n2: "y", t1: "n-out" }, "<code>a.name</code> is still <code>'x'</code>. The top level is independent.");
            step({ ...base, cap: "b.tags.push('ts')", b: "n-act", n2: "y", t1: "n-out", tags1: "['js', 'ts']" }, "Now we change the nested array through <code>b</code>.");
            step({ ...base, cap: "a.tags  →  ['js', 'ts']  (leaked)", a: "n-act", o1: "n-out", n2: "y", t1: "n-out", tags1: "['js', 'ts']" }, "<code>a.tags</code> changed too. The copy was only one level deep.");
            step({ ...base, cap: "const b = { ...a, tags: [...a.tags, 'ts'] };", t2To: "t2", o1: "n-done", o2: "n-done", t1: "n-done", t2: "n-done", tags2: "['js', 'ts']" }, "Starting again from the original: copy the nested level too. Now <code>b.tags</code> is a new array and <code>a.tags</code> stays <code>['js']</code>.");
            step({ ...base, cap: "copy every level you plan to change", t2To: "t2", a: "n-done", b: "n-done", t1: "n-done", t2: "n-done", tags2: "['js', 'ts']" }, "<b>Conclusion.</b> A spread copy is shallow. That is enough if you also spread each nested level you are going to change.");
        }
        if (mode === "deep") {
            const base = { bTo: "o2", t2To: "t2" };
            step({ cap: "const b = structuredClone(a);  starts at the top", a: "n-act", bTo: "o2", b: "n-act", o2: "n-act", t2To: "t1", t1: "n-out" }, "<code>structuredClone</code> builds a new outer object. It does not stop there.");
            step({ ...base, cap: "then copies what is inside", t1: "n-act", t2: "n-act" }, "It follows <code>tags</code> and builds a <b>new array</b> for the copy, at every depth.");
            step({ ...base, cap: "a.tags === b.tags  →  false", a: "n-done", b: "n-done", t1: "n-done", t2: "n-done" }, "Nothing is shared: two objects and two arrays.");
            step({ ...base, cap: "b.name = 'y'", b: "n-act", o2: "n-act", n2: "y" }, "A top-level write touches only <code>b</code>.");
            step({ ...base, cap: "b.tags.push('ts')", b: "n-act", t2: "n-act", n2: "y", tags2: "['js', 'ts']" }, "A nested write also touches only <code>b</code>'s array.");
            step({ ...base, cap: "a  →  { name: 'x', tags: ['js'] }", a: "n-done", o1: "n-done", t1: "n-done", n2: "y", tags2: "['js', 'ts']" }, "<code>a</code> is exactly as it was at the start.");
            f.push({ stage: panesHTML([{ title: "Copied correctly", items: [{ text: "Date, Map, Set, RegExp", cls: "is-done" }, { text: "ArrayBuffer, typed arrays", cls: "is-done" }, { text: "objects that point to themselves", cls: "is-done" }] }, { title: "Not supported", items: [{ text: "functions: throws", cls: "is-out" }, { text: "DOM nodes: throws", cls: "is-out" }, { text: "class instance: plain object", cls: "is-out" }] }]), note: "It knows many built-in types and handles cycles. It throws on functions and DOM nodes, and a class instance loses its class." });
            f.push({ stage: codeHTML(["const x = { when: new Date(), u: undefined };", "", "JSON.parse(JSON.stringify(x));   // when: string, u: gone", "structuredClone(x);              // when: Date,   u: kept"], { 2: "is-out", 3: "is-done" }), note: "The old JSON trick turns a <code>Date</code> into a string and drops <code>undefined</code> properties. <code>structuredClone</code> keeps both." });
            step({ ...base, cap: "two fully separate trees", a: "n-done", b: "n-done", o1: "n-done", o2: "n-done", t1: "n-done", t2: "n-done", n2: "y", tags2: "['js', 'ts']" }, "<b>Conclusion.</b> Use <code>structuredClone</code> when nothing may be shared. It costs time in proportion to the size of the data.");
        }
        return f;
    },
};
/* ---- 14. Destructuring ---- */

VIZ["destructuring"] = {
    title: "Destructuring - a pattern matched against a value",
    legend: [["lg-act", "being matched"], ["lg-done", "bound"], ["lg-cmp", "default applied"], ["lg-out", "left over"]],
    build() {
        const f = [];
        const view = (pattern, value, bindings, marks) =>
            codeHTML(pattern, marks) + panesHTML([{ title: "value", items: value }, { title: "bindings created", items: bindings, empty: "none yet" }]);
        const src = [
            "const { id, name = 'anon', ...rest } = user;",
        ];
        const val = [{ text: "id: 7" }, { text: "role: 'admin'" }, { text: "team: 'core'" }];
        f.push({ stage: view(src, val, [], { 0: "is-act" }), note: "Read the left side as a <b>picture of the shape you expect</b>. Each name in the pattern pulls out the property with that key." });
        f.push({ stage: view(src, [{ text: "id: 7", cls: "is-act" }, { text: "role: 'admin'" }, { text: "team: 'core'" }], [{ text: "id = 7", cls: "is-done" }], { 0: "is-act" }), note: "<code>id</code> matches the key <code>id</code> - object destructuring is <b>by key</b>, so the order you write them in is irrelevant." });
        f.push({ stage: view(src, val, [{ text: "id = 7", cls: "is-done" }, { text: "name = 'anon'", cls: "is-cmp" }], { 0: "is-act" }), note: "There is no <code>name</code> key, so the default fires. <b>Defaults trigger only on <code>undefined</code></b> - a stored <code>null</code> would win and give you <code>null</code>." });
        f.push({ stage: view(src, val, [{ text: "id = 7", cls: "is-done" }, { text: "name = 'anon'", cls: "is-cmp" }, { text: "rest = { role, team }", cls: "is-act" }], { 0: "is-act" }), note: "<code>...rest</code> sweeps up every remaining own enumerable property into a <b>new object</b>. Handy for 'everything except the props I handled'." });
        f.push({
            stage: codeHTML(["const [first, , third = 0] = [10, 20];"], { 0: "is-act" }) + panesHTML([{ title: "value", items: [{ text: "[10, 20]" }] }, { title: "bindings", items: [{ text: "first = 10", cls: "is-done" }, { text: "(hole skipped)", cls: "is-out" }, { text: "third = 0", cls: "is-cmp" }] }]),
            note: "Array destructuring is <b>by position</b>, not key. A blank slot skips an element, and a missing index gets the default. It works on <em>any iterable</em> - strings, Sets, Maps.",
        });
        f.push({
            stage: codeHTML(["const { data: { items: rows = [] } = {} } = response;"], { 0: "is-cmp" }) + panesHTML([{ title: "renaming", items: [{ text: "data.items → rows", cls: "is-done" }] }, { title: "why the ` = {}`", items: [{ text: "guards a missing data", cls: "is-cmp" }] }]),
            note: "<code>key: newName</code> renames; nested patterns dig deeper. Give every nested pattern its own default or a missing parent throws <b>'cannot destructure of undefined'</b>.",
        });
        f.push({
            stage: codeHTML(["function draw({ x = 0, y = 0, color = 'red' } = {}) { … }", "", "draw({ color: 'blue' });   // order-free, self-documenting", "draw();                    // works thanks to the = {}"], { 0: "is-done" }),
            note: "<b>The everyday use:</b> named parameters. Destructure the argument object in the signature and callers stop counting positional arguments.",
        });
        f.push({
            stage: codeHTML(["let a = 1, b = 2;", "[a, b] = [b, a];        // swap, no temp", "", "for (const [key, value] of Object.entries(obj)) { … }"], { 1: "is-done", 3: "is-done" }),
            note: "Two idioms worth keeping: the temp-free swap, and destructuring the <code>[key, value]</code> pairs that <code>Object.entries</code> and <code>Map</code> iteration hand you.",
        });
        f.push({
            stage: view(src, val, [{ text: "id = 7", cls: "is-done" }, { text: "name = 'anon'", cls: "is-cmp" }, { text: "rest = { role, team }", cls: "is-done" }], { 0: "is-done" }) + panesHTML([{ title: "{ } pattern", items: [{ text: "by key", cls: "is-done" }] }, { title: "[ ] pattern", items: [{ text: "by position", cls: "is-done" }] }, { title: "= default", items: [{ text: "if undefined", cls: "is-cmp" }] }]),
            note: "<b>Conclusion.</b> One line turned <code>user</code> into <code>id = 7</code>, <code>name = 'anon'</code> and <code>rest</code>. Objects match by key, arrays by position, and a default fills in only when the value is <code>undefined</code>.",
        });
        return f;
    },
};

/* ---- 15. Generators ---- */

VIZ["generator"] = {
    title: "Generators - a function you can pause",
    legend: [["lg-act", "running"], ["lg-cmp", "suspended at yield"], ["lg-done", "done"], ["lg-idle", "not started"]],
    build() {
        const src = [
            "function* ids() {",
            "  let n = 1;",
            "  while (true) {",
            "    yield n++;",
            "  }",
            "}",
            "",
            "const it = ids();",
            "it.next();  // { value: 1, done: false }",
            "it.next();  // { value: 2, done: false }",
        ];
        const view = (line, state, n, out) =>
            codeHTML(src, line === null ? {} : { [line]: state }) +
            panesHTML([
                { title: "generator state", items: [{ text: state === "is-cmp" ? "suspended" : "running", cls: state === "is-cmp" ? "is-cmp" : "is-act" }, { text: `n = ${n}`, cls: "is-done" }] },
                { title: "yielded", items: out, empty: "nothing yet" },
            ]);
        const f = [];
        f.push({ stage: codeHTML(src, { 7: "is-act" }) + panesHTML([{ title: "generator state", items: [{ text: "created, not started", cls: "is-ghost" }] }, { title: "yielded", items: [], empty: "nothing yet" }]), note: "Calling <code>ids()</code> runs <b>none</b> of the body. It returns an iterator and waits - generators are lazy by construction." });
        f.push({ stage: view(1, "is-act", "1", []), note: "The first <code>next()</code> starts the body and runs until the first <code>yield</code>." });
        f.push({ stage: view(3, "is-cmp", "2", [{ text: "{ value: 1, done: false }", cls: "is-done" }]), note: "<code>yield n++</code> hands out <code>1</code> and <b>freezes the function right here</b> - locals and the loop position preserved. The infinite <code>while</code> is harmless because it is paused." });
        f.push({ stage: view(3, "is-act", "2", [{ text: "{ value: 1, done: false }", cls: "is-cmp" }]), note: "The second <code>next()</code> resumes at the exact same line, inside the same loop iteration - no re-entry from the top." });
        f.push({ stage: view(3, "is-cmp", "3", [{ text: "{ value: 1, done: false }", cls: "is-cmp" }, { text: "{ value: 2, done: false }", cls: "is-done" }]), note: "Yields <code>2</code> and freezes again. Values are produced <b>one at a time, on demand</b> - an infinite sequence in constant memory." });
        f.push({
            stage: codeHTML(["for (const id of ids()) {", "  if (id > 3) break;   // calls it.return() - cleanup runs", "  console.log(id);", "}"], { 1: "is-out" }) + panesHTML([{ title: "printed", items: [{ text: "1", cls: "is-done" }, { text: "2", cls: "is-done" }, { text: "3", cls: "is-done" }] }]),
            note: "A generator is iterable, so <code>for…of</code> drives it. Breaking out calls <code>return()</code> on the iterator, which runs any <code>finally</code> block - that is how generators clean up.",
        });
        f.push({
            stage: codeHTML(["function* take(n, iter) {", "  for (const v of iter) {", "    if (n-- <= 0) return;", "    yield v;", "  }", "}", "", "[...take(3, ids())];  // [1, 2, 3]"], { 7: "is-done" }),
            note: "Because they compose, generators give you <b>lazy pipelines</b>: <code>take</code>, <code>map</code>, <code>filter</code> over streams that never fully exist in memory.",
        });
        f.push({
            stage: codeHTML(["for await (const chunk of response.body) {", "  process(chunk);   // async generator - one chunk at a time", "}"], { 0: "is-done" }),
            note: "<code>async function*</code> plus <code>for await…of</code> is the same idea over asynchronous sources - streaming an HTTP response or paginating an API without buffering it all.",
        });
        return f;
    },
};

/* ---- 16. Modules ---- */

VIZ["module-graph"] = {
    title: "Loading modules",
    legend: [["lg-act", "working now"], ["lg-done", "finished running"], ["lg-cmp", "loaded, not finished"], ["lg-idle", "not reached"]],
    options: [
        { value: "esm", label: "ES modules - parse, link, then evaluate" },
        { value: "cjs", label: "CommonJS - require runs the file right there" },
    ],
    build(option) {
        const mode = option || "esm";
        const S = { i: "n-idle", a: "n-act", c: "n-cmp", d: "n-done" };
        /* code: four letters for main, cart, utils, format */
        const draw = (code, caption) => {
            const st = [...code].map((k) => S[k]);
            const edge = (i) => (st[i] !== "n-idle" ? "e-act" : "e-idle");
            let s = "";
            s += boxHTML(240, 20, 160, 42, "main.js", st[0]);
            s += boxHTML(80, 110, 160, 42, "cart.js", st[1]);
            s += boxHTML(400, 110, 160, 42, "utils.js", st[2]);
            s += boxHTML(240, 190, 160, 34, "format.js", st[3]);
            s += arrowHTML(290, 64, 180, 106, edge(1));
            s += arrowHTML(350, 64, 460, 106, edge(2));
            s += arrowHTML(180, 154, 290, 186, edge(3));
            s += arrowHTML(460, 154, 350, 186, edge(3));
            s += capHTML(320, 96, caption);
            return svgHTML(640, 230, s);
        };
        const f = [];
        const step = (code, caption, note) => f.push({ stage: draw(code, caption), note });

        if (mode === "esm") {
            step("aiii", "phase 1: parse", "<code>main.js</code> is the entry. It imports <code>cart.js</code> and <code>utils.js</code>, and both import <code>format.js</code>.");
            step("caai", "read the imports", "<code>import</code> lines are static, so the engine finds them by parsing only. It then fetches and parses both files. No code has run.");
            step("ccca", "loaded once", "Both files ask for <code>format.js</code>. It is fetched once, and there is a single module record for it.");
            step("cccc", "phase 2: link", "Linking connects every import name to the <b>variable itself</b> in the exporting module, not to a copy. These are live bindings.");
            step("ccca", "phase 3: run format.js", "Now code runs, deepest dependency first. <code>format.js</code> goes first.");
            step("cacd", "run cart.js", "<code>format.js</code> is ready, so <code>cart.js</code> can run.");
            step("cdad", "run utils.js", "<code>utils.js</code> runs next. <code>format.js</code> is <b>not</b> run a second time.");
            step("addd", "run main.js", "<code>main.js</code> runs last, when everything it imports is ready.");
            f.push({
                stage: codeHTML(["import { one } from './x.js';            // static", "", "if (needed) {", "  const mod = await import('./heavy.js'); // on demand", "}"], { 3: "is-cmp" }),
                note: "The dynamic form <code>import()</code> returns a promise and may appear anywhere. It loads that part of the graph only when the line runs.",
            });
            step("dddd", "each body ran once", "<b>Conclusion.</b> ES modules build the whole graph first, then link it, then run each file once from the bottom up.");
        }
        if (mode === "cjs") {
            step("aiii", "node main.js", "<code>main.js</code> starts running straight away. Nothing else has been read yet.");
            step("caii", "require('./cart')", "<code>require</code> is a normal <b>function call</b>. <code>main.js</code> stops on that line while <code>cart.js</code> is read and run.");
            step("ccia", "cart requires format", "<code>cart.js</code> reaches its own <code>require</code>, so it pauses too and <code>format.js</code> runs.");
            step("caid", "back in cart.js", "<code>format.js</code> finishes and its <code>module.exports</code> is cached and returned. <code>cart.js</code> continues.");
            step("adid", "back in main.js", "<code>cart.js</code> finishes. <code>require</code> returns its exports, and <code>main.js</code> moves to the next line.");
            step("cdad", "require('./utils')", "Only now is <code>utils.js</code> read and run.");
            step("cdad", "format: from cache", "<code>utils.js</code> also requires <code>format.js</code>. It comes from <code>require.cache</code>: same object, the file is not run again.");
            step("addd", "main.js continues", "<code>utils.js</code> finishes and <code>main.js</code> runs its remaining lines.");
            f.push({
                stage: codeHTML(["// counter.js", "let count = 0;", "module.exports = { count, inc: () => count++ };", "", "// main.js", "const { count, inc } = require('./counter');", "inc();", "console.log(count);   // still 0"], { 7: "is-out" }),
                note: "You get ordinary values, not live bindings. <code>count</code> was copied into the object, so <code>inc()</code> cannot change what <code>main.js</code> holds. An ES module would show <code>1</code>.",
            });
            step("dddd", "run order follows the require lines", "<b>Conclusion.</b> CommonJS loads and runs a file at the moment its <code>require</code> line runs. It can be conditional, so tools cannot know the graph in advance.");
        }
        return f;
    },
};

/* ---- 17. Garbage collection ---- */

VIZ["garbage-collection"] = {
    title: "Mark and sweep - what keeps an object alive",
    legend: [["lg-act", "being marked"], ["lg-done", "reachable - kept"], ["lg-out", "unreachable - freed"], ["lg-idle", "not visited"]],
    build() {
        const W = 640;
        const H = 260;
        const draw = (st, caption) => {
            let s = "";
            s += boxHTML(30, 100, 110, 44, "root", st.root || "n-done", "globals + stack");
            s += nodeHTML(230, 60, "user", st.user || "n-idle", 26);
            s += nodeHTML(230, 180, "cache", st.cache || "n-idle", 26);
            s += nodeHTML(390, 60, "prefs", st.prefs || "n-idle", 26);
            s += nodeHTML(390, 180, "blob", st.blob || "n-idle", 26);
            s += nodeHTML(540, 120, "orphan", st.orphan || "n-idle", 26);
            s += arrowHTML(142, 112, 204, 72, st.user && st.user !== "n-idle" ? "e-act" : "e-idle");
            s += arrowHTML(142, 130, 204, 172, st.cache && st.cache !== "n-idle" ? "e-act" : "e-idle");
            s += arrowHTML(256, 60, 364, 60, st.prefs && st.prefs !== "n-idle" ? "e-act" : "e-idle");
            s += arrowHTML(256, 180, 364, 180, st.blob && st.blob !== "n-idle" ? "e-act" : "e-idle");
            if (st.showOrphanEdge) s += arrowHTML(514, 132, 416, 172, "e-idle");
            if (caption) s += capHTML(320, 240, caption);
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({ stage: draw({}, "the heap after your app has run a while"), note: "There is no <code>free()</code> in JavaScript. The collector's question is not 'is this still used?' but <b>'can this still be reached?'</b>" });
        f.push({ stage: draw({ root: "n-act" }, "start from the roots"), note: "Marking starts at the <b>roots</b>: the global object and every live stack frame - so every local variable of every function currently executing." });
        f.push({ stage: draw({ root: "n-done", user: "n-act", cache: "n-act" }, "follow every reference"), note: "Every reference from a root is followed and marked. This is a graph traversal, not reference counting - which is why <em>cycles are collected fine</em>." });
        f.push({ stage: draw({ root: "n-done", user: "n-done", cache: "n-done", prefs: "n-act", blob: "n-act" }, "and their references, transitively"), note: "The walk continues transitively. Anything a reachable object points to is also reachable." });
        f.push({ stage: draw({ root: "n-done", user: "n-done", cache: "n-done", prefs: "n-done", blob: "n-done", orphan: "n-out", showOrphanEdge: true }, "sweep: unmarked = garbage"), note: "<code>orphan</code> was never reached, so it is <b>freed</b> - along with everything only it pointed to. Note it still <em>has</em> an outgoing reference; that does not save it." });
        f.push({
            stage: draw({ root: "n-done", user: "n-done", cache: "n-out", blob: "n-out" }, "the fix: drop the reference"),
            note: "To free something, <b>make it unreachable</b>: null the field, remove it from the array, delete the map entry. That is the entire API.",
        });
        f.push({
            stage: codeHTML(["const cache = new Map();", "cache.set(user, heavyData);   // ⚠ Map holds user forever", "", "const cache = new WeakMap();", "cache.set(user, heavyData);   // ✓ dies with user"], { 1: "is-out", 4: "is-done" }) + draw({ root: "n-done", user: "n-done", cache: "n-done", blob: "n-out" }),
            note: "<b>Leak #1 - the cache that never forgets.</b> A <code>Map</code> key is a strong reference. <code>WeakMap</code>/<code>WeakSet</code> hold keys weakly, so an entry vanishes when nothing else references the key.",
        });
        f.push({
            stage: codeHTML(["el.addEventListener('scroll', onScroll);", "// el removed from the DOM, listener never removed", "// → the closure, and everything it captured, stays alive"], { 0: "is-out" }),
            note: "<b>Leak #2 - the forgotten listener.</b> The handler is referenced by the event target, and it captures its whole enclosing scope. Always pair <code>addEventListener</code> with removal (or pass an <code>AbortSignal</code>).",
        });
        f.push({
            stage: codeHTML(["setInterval(tick, 1000);   // never cleared → runs forever", "let rows = [];             // module-level array that only grows"], { 0: "is-out", 1: "is-out" }),
            note: "<b>Leaks #3 and #4:</b> uncleared timers and ever-growing module-level collections. Every leak is the same shape - a reference from a root that you forgot to drop.",
        });
        return f;
    },
};

/* ---- 18. Debounce and throttle ---- */

VIZ["debounce-throttle"] = {
    title: "Taming a burst of events",
    legend: [["lg-act", "event fired"], ["lg-done", "handler runs"], ["lg-out", "dropped or cancelled"], ["lg-idle", "not yet"]],
    options: [
        { value: "raw", label: "No control - one handler call per event" },
        { value: "debounce", label: "Debounce - wait until it goes quiet" },
        { value: "throttle", label: "Throttle - at most once per interval" },
    ],
    build(option) {
        const mode = option || "raw";
        const END = 1200;
        const events = [50, 120, 180, 240, 550, 620, 900];
        const ticks = [0, 300, 600, 900, 1200].map((t) => ({ at: t / END, label: `${t}ms` }));
        const f = [];
        /* now in ms; calls = handler run times; dropped = event times that never run;
           timer = [from, to, label] for a pending timer or a closed gate */
        const step = (now, calls, note, dropped = [], timer = null) => {
            const lanes = [
                { label: "keystrokes", marks: events.map((e) => ({ at: e / END, label: "", state: e > now ? "n-idle" : dropped.includes(e) ? "n-out" : "n-act" })) },
                { label: "handler", marks: calls.map((c) => ({ at: c / END, label: "", state: "n-done" })) },
            ];
            if (mode !== "raw") lanes.push({ label: mode === "debounce" ? "timer" : "gate shut", marks: timer ? [{ at: timer[0] / END, width: (timer[1] - timer[0]) / END, label: timer[2] || "", state: "n-cmp" }] : [] });
            f.push({ stage: timelineHTML(640, lanes, ticks, now / END), note });
        };

        if (mode === "raw") {
            step(0, [], "A user types seven characters: four quickly, then two, then one. Each dot is one input event.");
            step(50, [50], "At 50 ms the first key fires. The handler runs, for example by sending a search request.");
            step(120, [50, 120], "At 120 ms the second key runs it again, probably before the first request has answered.");
            step(180, [50, 120, 180], "Third key, third request. The first two are already out of date.");
            step(240, events.slice(0, 4), "By 240 ms there are <b>four</b> calls, for one short word.");
            step(620, events.slice(0, 6), "The second burst adds two more.");
            step(900, events, "Seven events, <b>seven</b> handler calls.");
            f.push({ stage: panesHTML([{ title: "Debounce when", items: [{ text: "search as you type", cls: "is-done" }, { text: "autosave", cls: "is-done" }, { text: "after a resize ends", cls: "is-done" }] }, { title: "Throttle when", items: [{ text: "scroll position", cls: "is-cmp" }, { text: "mouse move", cls: "is-cmp" }, { text: "progress updates", cls: "is-cmp" }] }]), note: "There are two cures. Debounce cares about the <em>end</em> of a burst. Throttle cares about a <em>steady rate</em> during it." });
            step(1200, events, "<b>Conclusion.</b> With no control, the work grows with the number of events. That wastes requests and can make the page stutter.");
        }
        if (mode === "debounce") {
            step(0, [], "Rule: run the handler only after <b>200 ms of silence</b>.");
            step(50, [], "The key at 50 ms runs nothing. It starts a timer that would fire at 250 ms.", [], [50, 250]);
            step(120, [], "The key at 120 ms <b>cancels</b> that timer and starts a new one for 320 ms.", [50], [120, 320]);
            step(240, [], "The keys at 180 and 240 ms do the same. The timer now ends at 440 ms.", [50, 120, 180], [240, 440]);
            step(440, [440], "Silence until 440 ms, so the handler runs <b>once</b>, with the latest text.", [50, 120, 180]);
            step(550, [440], "A new burst starts at 550 ms with a fresh timer, ending at 750 ms.", [50, 120, 180], [550, 750]);
            step(820, [440, 820], "The key at 620 ms restarts it. After 200 ms of quiet it fires at 820 ms.", [50, 120, 180, 550]);
            step(900, [440, 820], "The last key, at 900 ms, starts one more timer, ending at 1100 ms.", [50, 120, 180, 550], [900, 1100]);
            step(1100, [440, 820, 1100], "At 1100 ms it fires. Seven events gave <b>three</b> calls.", [50, 120, 180, 550]);
            f.push({
                stage: codeHTML(["const debounce = (fn, ms) => {", "  let t;", "  return (...args) => {", "    clearTimeout(t);", "    t = setTimeout(() => fn(...args), ms);", "  };", "};"], { 3: "is-out", 4: "is-act" }),
                note: "<b>Conclusion.</b> Debounce is one timer that every event restarts. You get the final value, at the price of a short delay.",
            });
        }
        if (mode === "throttle") {
            step(0, [], "Rule: run at most <b>once every 250 ms</b>. The gate starts open.");
            step(50, [50], "The key at 50 ms runs the handler <b>at once</b> and shuts the gate until 300 ms.", [], [50, 300]);
            step(120, [50], "The key at 120 ms finds the gate shut and is <b>dropped</b>.", [120], [50, 300]);
            step(240, [50], "The keys at 180 and 240 ms are dropped too. The gate still opens at 300 ms: its time is <b>not</b> extended.", [120, 180, 240], [50, 300]);
            step(400, [50], "At 300 ms the gate opens. Nothing runs by itself, it just waits for the next event.", [120, 180, 240]);
            step(550, [50, 550], "The key at 550 ms runs at once and shuts the gate until 800 ms.", [120, 180, 240], [550, 800]);
            step(620, [50, 550], "The key at 620 ms is dropped.", [120, 180, 240, 620], [550, 800]);
            step(900, [50, 550, 900], "The key at 900 ms finds the gate open and runs. Seven events gave <b>three</b> calls.", [120, 180, 240, 620], [900, 1150]);
            f.push({
                stage: codeHTML(["const throttle = (fn, ms) => {", "  let last = 0;", "  return (...args) => {", "    const now = Date.now();", "    if (now - last < ms) return;   // gate is shut", "    last = now;", "    fn(...args);", "  };", "};"], { 4: "is-out", 6: "is-done" }),
                note: "This simple version loses the dropped values. If the last one matters, add one extra call at the end of the interval.",
            });
            step(1200, [50, 550, 900], "<b>Conclusion.</b> Throttle gives a steady rate <em>during</em> a burst. Debounce gives one call <em>after</em> it.", [120, 180, 240, 620]);
        }
        return f;
    },
};

/* ---- 19. DOM events ---- */

VIZ["dom-events"] = {
    title: "An event travelling through the DOM",
    legend: [["lg-act", "current phase"], ["lg-done", "handler fired"], ["lg-cmp", "passed through"], ["lg-idle", "idle"]],
    build() {
        const W = 620;
        const H = 300;
        const rows = [
            { y: 20, label: "window" },
            { y: 76, label: "document" },
            { y: 132, label: "ul#list  (delegated handler)" },
            { y: 188, label: "li" },
            { y: 244, label: "button  ← clicked" },
        ];
        const draw = (states, side) => {
            let s = "";
            rows.forEach((r, i) => {
                const w = 300 - i * 20;
                s += boxHTML(160 + i * 10, r.y, w, 40, r.label, states[i] || "n-idle");
            });
            if (side) s += capHTML(60, side.y, side.text, "start");
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({ stage: draw([]), note: "You click the button. The event does <b>not</b> start there - it starts at the top and travels down." });
        f.push({ stage: draw(["n-act"], { y: 45, text: "1. capture ↓" }), note: "<b>Capture phase.</b> The event descends from <code>window</code>. Only handlers registered with <code>{ capture: true }</code> fire here - which is why most people never see this phase." });
        f.push({ stage: draw(["n-cmp", "n-act"], { y: 101, text: "capture ↓" }), note: "Down through <code>document</code>. Capture is the phase to use when you want to see an event <em>before</em> the element that was clicked." });
        f.push({ stage: draw(["n-cmp", "n-cmp", "n-act"], { y: 157, text: "capture ↓" }), note: "Past the list. A capturing listener here could <code>stopPropagation()</code> and the button would never learn it was clicked." });
        f.push({ stage: draw(["n-cmp", "n-cmp", "n-cmp", "n-cmp", "n-done"], { y: 269, text: "2. target" }), note: "<b>Target phase.</b> The event reaches the deepest element. <code>event.target</code> is this button - and it stays this button for the whole journey." });
        f.push({ stage: draw(["n-cmp", "n-cmp", "n-cmp", "n-act", "n-done"], { y: 213, text: "3. bubble ↑" }), note: "<b>Bubble phase.</b> Now it climbs back up, firing ordinary listeners on each ancestor in turn." });
        f.push({ stage: draw(["n-cmp", "n-cmp", "n-done", "n-cmp", "n-done"], { y: 157, text: "bubble ↑ - handler fires" }), note: "The single listener on <code>ul#list</code> fires, even though nobody clicked the <code>ul</code>. <b>That is event delegation</b> - one listener for a thousand rows, and it keeps working for rows added later." });
        f.push({
            stage: draw(["n-cmp", "n-cmp", "n-done", "n-cmp", "n-done"]) + codeHTML(["list.addEventListener('click', (e) => {", "  const row = e.target.closest('li');   // where the click came from", "  if (!row) return;                     // clicked the padding", "  select(row.dataset.id);", "});"], { 1: "is-act" }),
            note: "<code>e.target</code> is what was clicked; <code>e.currentTarget</code> is the element holding the listener. <code>closest()</code> bridges the two.",
        });
        f.push({
            stage: panesHTML([{ title: "stopPropagation()", items: [{ text: "halts the journey", cls: "is-out" }, { text: "breaks delegation above you", cls: "is-out" }] }, { title: "preventDefault()", items: [{ text: "cancels the browser action", cls: "is-cmp" }, { text: "event keeps travelling", cls: "is-cmp" }] }, { title: "Not everything bubbles", items: [{ text: "focus, blur, scroll ✗", cls: "is-out" }, { text: "focusin, focusout ✓", cls: "is-done" }] }]),
            note: "<b>The two are unrelated</b> and constantly confused. <code>preventDefault</code> stops the <em>default behaviour</em> (following a link, submitting a form); <code>stopPropagation</code> stops <em>other handlers</em> from ever seeing the event.",
        });
        return f;
    },
};

/* 20. Proxy & Reflect — intercepting property reads and writes */
VIZ["proxy-trap"] = {
    title: "Proxy & Reflect — intercepting object operations",
    legend: [["lg-act", "trap running"], ["lg-cmp", "validating"], ["lg-done", "forwarded"], ["lg-out", "rejected"]],
    options: [
        { value: "validate", label: "Validation trap" },
        { value: "reactive", label: "Reactive get/set" },
    ],
    build(option = "validate") {
        const W = 620;
        const H = 220;
        const draw = (st, eSt, sub, cap) => {
            let s = "";
            s += boxHTML(24, 70, 130, 62, "Caller", st.caller || "n-idle", sub.caller || "proxy.age = ...");
            s += boxHTML(220, 56, 175, 90, "Proxy Handler", st.proxy || "n-idle", sub.proxy || "get / set traps");
            s += boxHTML(462, 70, 134, 62, "Target Object", st.target || "n-idle", sub.target || "{ age: 30 }");
            s += arrowHTML(154, 101, 220, 101, eSt.e1 || "e-idle");
            s += arrowHTML(395, 101, 462, 101, eSt.e2 || "e-idle");
            if (cap) s += capHTML(310, 192, cap, "middle");
            return svgHTML(W, H, s);
        };
        const f = [];
        if (option === "reactive") {
            f.push({ stage: draw({}, {}, { caller: "const p = reactive(s)", proxy: "get / set traps", target: "{ count: 0 }" }), note: "A reactive framework wraps a plain state object in a <code>Proxy</code> so reads track dependencies and writes trigger re-renders." });
            f.push({ stage: draw({ caller: "n-act", proxy: "n-idle", target: "n-idle" }, { e1: "e-act" }, { caller: "effect reads p.count", proxy: "get(t, 'count', r)", target: "{ count: 0 }" }), note: "An effect evaluates <code>p.count</code>. The operation hits the <code>Proxy</code> first instead of touching the target directly." });
            f.push({ stage: draw({ caller: "n-idle", proxy: "n-act", target: "n-idle" }, { e1: "e-done", e2: "e-act" }, { caller: "waiting", proxy: "track('count') + Reflect.get", target: "{ count: 0 }" }, "deps['count'].add(activeEffect)"), note: "The <code>get</code> trap records the active effect as a subscriber of <code>'count'</code>, then forwards the read via <code>Reflect.get(t, prop, receiver)</code>." });
            f.push({ stage: draw({ caller: "n-done", proxy: "n-done", target: "n-done" }, { e1: "e-done", e2: "e-done" }, { caller: "got 0", proxy: "returned 0", target: "{ count: 0 }" }), note: "The caller receives <code>0</code> — completely unaware that dependency tracking happened transparently." });
            f.push({ stage: draw({ caller: "n-act", proxy: "n-cmp", target: "n-idle" }, { e1: "e-act" }, { caller: "p.count = 1", proxy: "set(t, 'count', 1, r)", target: "{ count: 0 }" }), note: "Later, user code writes <code>p.count = 1</code>. The <code>set</code> trap intercepts the assignment." });
            f.push({ stage: draw({ caller: "n-idle", proxy: "n-act", target: "n-done" }, { e1: "e-done", e2: "e-act" }, { caller: "done", proxy: "Reflect.set -> true", target: "{ count: 1 }" }, "trigger('count') -> re-run subscribers"), note: "<code>Reflect.set</code> updates the target to <code>1</code>, then the trap notifies every subscriber of <code>'count'</code>." });
            f.push({ stage: draw({ caller: "n-done", proxy: "n-done", target: "n-done" }, { e1: "e-done", e2: "e-done" }, { caller: "UI updated", proxy: "transparent layer", target: "{ count: 1 }" }), note: "<b>Conclusion.</b> Pairing <code>Proxy</code> traps with <code>Reflect</code> forwarding preserves receiver binding (<code>this</code> in getters) while adding invisible cross-cutting behaviour." });
            return f;
        }
        f.push({ stage: draw({}, {}, { caller: "proxy.age = ...", proxy: "set(t, k, v, r)", target: "{ age: 30 }" }), note: "A validation <code>Proxy</code> sits in front of a plain target object. Every property write passes through the <code>set</code> trap." });
        f.push({ stage: draw({ caller: "n-act" }, { e1: "e-act" }, { caller: "proxy.age = 31", proxy: "set(t, 'age', 31, r)", target: "{ age: 30 }" }), note: "Valid write: caller sets <code>proxy.age = 31</code>." });
        f.push({ stage: draw({ proxy: "n-cmp" }, { e1: "e-done" }, { caller: "proxy.age = 31", proxy: "typeof 31 === 'number' ✓", target: "{ age: 30 }" }, "check: integer >= 0 -> pass"), note: "The <code>set</code> trap inspects the incoming value before the target is ever mutated." });
        f.push({ stage: draw({ proxy: "n-done", target: "n-done" }, { e1: "e-done", e2: "e-done" }, { caller: "ok", proxy: "Reflect.set -> true", target: "{ age: 31 }" }), note: "Validation succeeds, so the trap delegates to <code>Reflect.set(t, k, v, r)</code>, which updates the target and returns <code>true</code>." });
        f.push({ stage: draw({ caller: "n-act" }, { e1: "e-act" }, { caller: "proxy.age = -5", proxy: "set(t, 'age', -5, r)", target: "{ age: 31 }" }), note: "Invalid write: caller tries <code>proxy.age = -5</code>." });
        f.push({ stage: draw({ proxy: "n-out", target: "n-idle" }, { e1: "e-act" }, { caller: "RangeError thrown!", proxy: "v < 0 -> throw RangeError", target: "{ age: 31 } (unchanged)" }, "target never saw -5"), note: "The trap rejects <code>-5</code> and throws a <code>RangeError</code>. The target object remains untouched at <code>{ age: 31 }</code>." });
        f.push({ stage: draw({ caller: "n-done", proxy: "n-done", target: "n-done" }, { e1: "e-done", e2: "e-done" }, { caller: "invariant safe", proxy: "gatekeeper", target: "{ age: 31 }" }), note: "<b>Conclusion.</b> A <code>Proxy</code> enforces invariants on every property access — including dynamic keys that getters/setters cannot anticipate." });
        return f;
    },
};

/* 21. Web Workers — main thread vs off-thread parallelism */
VIZ["web-worker"] = {
    title: "Web Workers — keeping the main thread responsive",
    legend: [["lg-act", "running"], ["lg-cmp", "copying / transferring"], ["lg-done", "responsive / done"], ["lg-out", "blocked or unusable"]],
    options: [
        { value: "worker", label: "Offload to Worker" },
        { value: "transfer", label: "Transferable (zero-copy)" },
    ],
    build(option = "transfer") {
        const f = [];
        /* each column is a list of [text, cls] */
        const step = (titles, cols, note) =>
            f.push({ stage: panesHTML(titles.map((title, i) => ({ title, items: cols[i].map(([text, cls]) => ({ text, cls })), empty: "nothing" }))), note });

        if (option === "worker") {
            const t = ["Main thread (UI)", "Messages", "Worker thread"];
            const go = (a, b, c, note) => step(t, [a, b, c], note);
            go([["click: analyse big file", "is-act"], ["painting frames", "is-done"]], [], [], "A click asks for a heavy job: 400 ms of pure calculation. One frame at 60 fps has only about 16 ms.");
            go([["heavy loop: 400 ms", "is-out"], ["clicks wait", "is-out"], ["no frames painted", "is-out"]], [], [], "Without a worker the loop runs on the main thread. The page freezes until it ends.");
            go([["new Worker('worker.js')", "is-act"]], [], [["starting", "is-act"]], "The fix: start a worker. It is a separate thread with its own memory and event loop, and no access to the DOM.");
            go([["postMessage(data)", "is-act"]], [["copy of data →", "is-cmp"]], [["waiting", ""]], "<code>postMessage</code> makes a structured clone of the data and sends it. The two threads share no ordinary objects.");
            go([["free again", "is-done"]], [], [["onmessage: loop starts", "is-act"]], "The call returns at once. The worker receives the message and starts the loop.");
            go([["painting frames", "is-done"], ["click handled", "is-done"], ["animation smooth", "is-done"]], [], [["calculating...", "is-act"]], "For those 400 ms both threads run. The page keeps painting and responding.");
            go([["free", "is-done"]], [["← copy of result", "is-cmp"]], [["postMessage(result)", "is-act"]], "The worker sends the result back the same way, as a copy.");
            go([["onmessage(e)", "is-act"], ["update the DOM", "is-done"]], [], [["waiting for more", "is-done"]], "The main thread gets the message as a normal event and updates the page. Only this thread may touch the DOM.");
            go([["UI: free all along", "is-done"]], [["data: copied, not shared", "is-done"]], [["CPU work done here", "is-done"]], "<b>Conclusion.</b> Move heavy calculation to a worker. The job takes about as long, but the page stays responsive.");
            return f;
        }
        const t = ["Main thread", "Transfer", "Worker thread"];
        const go = (a, b, c, note) => step(t, [a, b, c], note);
        go([["buf: 32 MB", "is-done"]], [], [["no buffer", ""]], "The main thread has a 32 MB <code>ArrayBuffer</code> (<code>byteLength</code> 33,554,432) that the worker must process.");
        go([["postMessage(buf)", "is-act"]], [["copying 32 MB", "is-cmp"]], [], "A plain <code>postMessage(buf)</code> clones it: every byte is copied.");
        go([["buf: 32 MB", "is-cmp"]], [["cost grows with size", "is-out"]], [["copy: 32 MB", "is-cmp"]], "Now 64 MB are in use, and the copy took time on the sending thread.");
        go([["postMessage(buf, [buf])", "is-act"]], [], [["no buffer", ""]], "Instead, list the buffer in the <b>transfer list</b>, the second argument.");
        go([["giving up buf", "is-act"]], [["ownership moves →", "is-cmp"], ["no bytes copied", "is-done"]], [["receiving", "is-act"]], "The memory block itself changes owner. This takes the same short time for 32 KB or 32 MB.");
        go([["buf.byteLength → 0", "is-out"]], [["done", "is-done"]], [["e.data: 32 MB", "is-done"]], "The sender's <code>buf</code> is now <b>detached</b>: its length is 0.");
        go([["cannot read or write buf", "is-out"]], [], [["only owner", "is-done"]], "Only one thread can reach the bytes at a time, so there can be no data race.");
        go([["result received", "is-done"]], [["← postMessage(out, [out])", "is-cmp"]], [["out.byteLength → 0", "is-out"]], "The worker can transfer the result back in the same way. Then its side is detached.");
        go([["one owner at a time", "is-done"]], [["move, not copy", "is-done"]], [["no extra memory", "is-done"]], "<b>Conclusion.</b> Transfer large buffers: it is fast and saves memory. Do not use the buffer again on the side that sent it.");
        return f;
    },
};
/* ---- 22. Order in which a derived object is built ---- */
VIZ["class-init-order"] = {
    title: "new Child(): what runs first?",
    legend: [["lg-act", "running now"], ["lg-done", "already set"], ["lg-out", "not set yet"]],
    build() {
        const src = ["class Base {", "  id = 1;", "  constructor() { this.describe(); }", "}", "class Child extends Base {", "  label = 'ready';", "  constructor() {", "    super();", "    this.extra = true;", "  }", "  describe() { log(this.label); }", "}", "new Child();"];
        const f = (lines, items, note) => ({
            stage: `<div class="vstack">${codeHTML(src, lines)}${panesHTML([{ title: "The new object", items, empty: "does not exist yet" }])}</div>`,
            note,
        });
        const id = { text: "id: 1", cls: "is-done" };
        const label = { text: "label: 'ready'", cls: "is-done" };
        return [
            f({ 12: "is-act" }, [], "<code>new Child()</code> calls the constructor of <code>Child</code>. There is no <code>this</code> yet."),
            f({ 7: "is-act" }, [], "The first thing it must do is call <code>super()</code>, which goes up to <code>Base</code>."),
            f({ 1: "is-act" }, [{ text: "id: 1", cls: "is-act" }], "The object is created, and the <b>fields of Base</b> are set first."),
            f({ 2: "is-act" }, [id, { text: "label: undefined", cls: "is-out" }], "Next, the constructor body of <code>Base</code> runs. It calls <code>this.describe()</code>, and the object is a <code>Child</code>, so the child's version runs."),
            f({ 10: "is-out" }, [id, { text: "label: undefined", cls: "is-out" }], "The trap: <code>label</code> is not set yet, so this prints <code>undefined</code>."),
            f({ 5: "is-act" }, [id, { text: "label: 'ready'", cls: "is-act" }], "Only when <code>super()</code> returns are the <b>fields of Child</b> set."),
            f({ 8: "is-act" }, [id, label, { text: "extra: true", cls: "is-act" }], "Finally the rest of the child's constructor runs."),
            f({ 12: "is-done" }, [id, label, { text: "extra: true", cls: "is-done" }], "<b>Conclusion.</b> The order is: parent fields, parent constructor, child fields, child constructor. So never call a method that can be overridden from a constructor."),
        ];
    },
};

/* ---- 23. Lazy iterator helpers vs eager array methods ---- */
VIZ["iterator-helpers"] = {
    title: "filter → map → take(2): one item at a time, or one step at a time?",
    legend: [["lg-act", "working on"], ["lg-done", "in the result"], ["lg-out", "filtered out"], ["lg-idle", "not touched"]],
    options: [
        { value: "lazy", label: "Iterator helpers (lazy)" },
        { value: "eager", label: "Array methods (eager)" },
    ],
    build(option) {
        const src = [1, 2, 3, 4, 5, 6];
        const f = (a, b, c, d, note) => ({
            stage: panesHTML([
                { title: "Source", items: src.map((n) => ({ text: String(n), cls: a[n] || "" })) },
                { title: "filter: even?", items: b, empty: "nothing" },
                { title: "map: n × n", items: c, empty: "nothing" },
                { title: "take(2)", items: d, empty: "nothing" },
            ]),
            note,
        });
        const it = (text, cls) => ({ text, cls });
        const four = it("4", "is-done");
        const sixteen = it("16", "is-done");
        if (option === "eager") {
            const all = (n) => Object.fromEntries(src.filter((v) => v <= n).map((v) => [v, "is-act"]));
            const evens = [it("2"), it("4"), it("6")];
            return [
                f({}, [], [], [], "<code>src.filter(...).map(...).slice(0, 2)</code> finishes each step for <b>all</b> items before the next step starts."),
                f(all(2), [it("2", "is-done")], [], [], "<code>filter</code> starts. It rejects <code>1</code> and keeps <code>2</code> in a new array."),
                f(all(4), [it("2", "is-done"), it("4", "is-done")], [], [], "It does not pass <code>2</code> on. It goes to <code>3</code> and <code>4</code> first."),
                f(all(6), [it("2", "is-done"), it("4", "is-done"), it("6", "is-done")], [], [], "After all 6 checks, the first new array is complete: <code>[2, 4, 6]</code>."),
                f({}, evens, [it("4", "is-act")], [], "Only now does <code>map</code> start, on that array."),
                f({}, evens, [it("4", "is-done"), it("16", "is-done"), it("36", "is-act")], [], "<code>map</code> builds a second array. It also computes <code>36</code>, which nobody needs."),
                f({}, [], [it("4"), it("16"), it("36", "is-out")], [four, sixteen], "<code>slice(0, 2)</code> builds a third array with two items and leaves <code>36</code> behind."),
                f({ 5: "is-out", 6: "is-out" }, [], [], [four, sixteen], "Compare: <code>5</code> and <code>6</code> were checked, and <code>6</code> was even squared, for nothing. An endless source would never finish the first step."),
                f({}, [], [], [four, sixteen], "<b>Conclusion.</b> Array methods are fine for normal lists, but they do all the work and build a new array at every step."),
            ];
        }
        return [
            f({}, [], [], [], "<code>numbers().filter(...).map(...).take(2)</code> has been written. Nothing has run yet: the helpers only describe the work."),
            f({ 1: "is-act" }, [], [], [], "<code>toArray()</code> asks for a value. The request goes up the chain, and the source makes <code>1</code>."),
            f({ 1: "is-out" }, [it("1 → no", "is-out")], [], [], "The filter rejects <code>1</code>, so it goes no further. The filter asks for the next one."),
            f({ 1: "is-out", 2: "is-act" }, [it("2 → yes", "is-done")], [], [], "The source makes <code>2</code>, and it passes the filter."),
            f({ 1: "is-out", 2: "is-done" }, [], [it("4", "is-act")], [four], "<code>2</code> goes through the <b>whole</b> chain at once. First result: <code>4</code>."),
            f({ 1: "is-out", 2: "is-done", 3: "is-act" }, [it("3 → no", "is-out")], [], [four], "Only now is <code>3</code> made. It is rejected."),
            f({ 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-act" }, [it("4 → yes", "is-done")], [], [four], "<code>4</code> is made and passes the filter."),
            f({ 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-done" }, [], [it("16", "is-act")], [four, sixteen], "It becomes <code>16</code>, the second result. <code>take(2)</code> is now full."),
            f({ 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-done" }, [], [], [four, sixteen], "<code>take</code> closes the source. <code>5</code> and <code>6</code> are <b>never made</b>."),
            f({}, [], [], [four, sixteen], "<b>Conclusion.</b> Lazy helpers move one item at a time, build no middle arrays and stop early. So they work even on an endless source."),
        ];
    },
};

/* ---- 24. A late response overwrites a newer one ---- */
VIZ["stale-fetch"] = {
    title: "Search box: the slow old answer against the fast new one",
    legend: [["lg-act", "request in progress"], ["lg-done", "answer shown"], ["lg-out", "wrong or cancelled"]],
    options: [
        { value: "bug", label: "Without cancelling" },
        { value: "fix", label: "With AbortController" },
    ],
    build(option) {
        const fixed = option === "fix";
        const ticks = [{ at: 0, label: "0" }, { at: 0.25, label: "100ms" }, { at: 0.5, label: "200ms" }, { at: 0.75, label: "300ms" }, { at: 1, label: "400ms" }];
        const bar = (at, width, label, state) => [{ at, width, label, state }];
        const f = (now, first, second, box, screen, cls, note) => ({
            stage: `<div class="vstack">${timelineHTML(640, [{ label: "\"ja\"", marks: first }, { label: "\"java\"", marks: second }], ticks, now)}${panesHTML([
                { title: "Search box", items: box ? [{ text: box }] : [], empty: "empty" },
                { title: "Result list", items: screen ? [{ text: screen, cls }] : [], empty: "nothing yet" },
            ])}</div>`,
            note,
        });
        const run1 = (w) => bar(0.05, w, "waiting", "n-act");
        const run2 = (w) => bar(0.25, w, "waiting", "n-act");
        const done2 = bar(0.25, 0.25, "done", "n-done");
        const start = [
            f(0, [], [], "", "", "", "A search box sends a request while the user types. Watch two requests."),
            f(0.1, run1(0.05), [], "ja", "", "", "At about 20 ms the user has typed <code>ja</code>. Request 1 starts, and this one will be slow."),
            f(0.2, run1(0.15), [], "ja", "", "", "After 80 ms there is still no answer. The user keeps typing."),
        ];
        if (fixed) {
            const dead = bar(0.05, 0.2, "aborted", "n-out");
            return [
                ...start,
                f(0.25, dead, [], "java", "", "", "The text becomes <code>java</code>. First, <code>controller.abort()</code> cancels request 1."),
                f(0.3, dead, run2(0.05), "java", "", "", "Then a <b>new</b> <code>AbortController</code> is made, and request 2 starts with its signal."),
                f(0.35, dead, run2(0.1), "java", "", "", "Request 1's promise rejects with an <code>AbortError</code>. The code catches it and ignores it on purpose."),
                f(0.5, dead, done2, "java", "results for java", "is-done", "At 200 ms request 2 answers. The list matches the box."),
                f(0.9, dead, done2, "java", "results for java", "is-done", "Request 1 can no longer deliver anything, so the right results stay."),
                f(1, dead, done2, "java", "results for java", "is-done", "<b>Conclusion.</b> Abort the previous request before you start a new one. The screen stays correct and no bandwidth is wasted."),
            ];
        }
        return [
            ...start,
            f(0.25, run1(0.2), run2(0.04), "java", "", "", "The text becomes <code>java</code>. Request 2 starts while request 1 is still running."),
            f(0.35, run1(0.3), run2(0.1), "java", "", "", "Two requests are in the air. Nothing says they will answer in the order they were sent."),
            f(0.5, run1(0.45), done2, "java", "results for java", "is-done", "Request 2 is faster and answers at 200 ms. The list is right, for now."),
            f(0.75, run1(0.7), done2, "java", "results for java", "is-done", "Request 1 is still pending. Its code will write to the list whenever it arrives."),
            f(0.9, bar(0.05, 0.85, "done, too late", "n-out"), done2, "java", "results for ja", "is-out", "Request 1 arrives last and <b>overwrites</b> them. The box says <code>java</code>, but the list shows results for <code>ja</code>."),
            f(1, bar(0.05, 0.85, "done, too late", "n-out"), done2, "java", "results for ja", "is-out", "<b>Conclusion.</b> The last answer wins, not the last question. This bug is rare on a fast network and common on a slow one."),
        ];
    },
};

/* ---- 25. Stream backpressure ---- */
VIZ["stream-backpressure"] = {
    title: "pipeline(): a fast reader and a slow writer",
    legend: [["lg-act", "moving"], ["lg-cmp", "in the buffer"], ["lg-done", "written"], ["lg-out", "paused or too full"]],
    options: [
        { value: "stream", label: "Stream with backpressure" },
        { value: "all", label: "readFile: everything at once" },
    ],
    build(option) {
        const f = (file, buffer, out, note, state = "") => ({
            stage: panesHTML([
                { title: `Still on disk${state ? ` (${state})` : ""}`, items: file, empty: "all read" },
                { title: "Memory", items: buffer, empty: "empty" },
                { title: "Written by slow writer", items: out, empty: "nothing yet" },
            ]),
            note,
        });
        const c = (nums, cls = "") => nums.map((n) => ({ text: `chunk ${n}`, cls }));
        const done = (nums) => c(nums, "is-done");
        if (option === "all") {
            return [
                f(c([1, 2, 3, 4, 5]), [], [], "Copy a log file of five chunks with <code>await readFile()</code> and then write it."),
                f(c([2, 3, 4, 5]), c([1], "is-act"), [], "Reading begins. Nothing can be written yet: you get the data only when all of it has been read.", "reading"),
                f(c([4, 5]), c([1, 2, 3], "is-cmp"), [], "Every chunk that is read stays in memory.", "reading"),
                f([], c([1, 2, 3, 4, 5], "is-cmp"), [], "Now the whole file is in memory, and only now does <code>readFile</code> resolve.", "done"),
                f([], c([1, 2, 3, 4, 5], "is-out"), [], "With a 5 GB file this would need 5 GB at once. The process can fail right here.", "done"),
                f([], c([1, 2, 3, 4, 5], "is-cmp"), done([1]), "Writing starts. The slow writer gets chunk 1 out.", "done"),
                f([], c([1, 2, 3, 4, 5], "is-cmp"), done([1, 2, 3]), "The data stays in memory while the writer works through it.", "done"),
                f([], [], done([1, 2, 3, 4, 5]), "All chunks are written, and the memory can be freed.", "done"),
                f([], [], done([1, 2, 3, 4, 5]), "<b>Conclusion.</b> <code>readFile</code> is simple and right for small files. Its memory use grows with the size of the file.", "done"),
            ];
        }
        return [
            f(c([1, 2, 3, 4, 5]), [], [], "The same file, copied with <code>pipeline()</code>. In this picture the buffer limit is two chunks."),
            f(c([2, 3, 4, 5]), c([1], "is-act"), [], "The reader puts chunk 1 into memory, and the writer starts on it at once.", "reading"),
            f(c([3, 4, 5]), c([1, 2], "is-cmp"), [], "The reader is faster: chunk 2 arrives before chunk 1 is written. The buffer is now <b>full</b>.", "reading"),
            f(c([3, 4, 5], "is-out"), c([1, 2], "is-out"), [], "<b>Backpressure:</b> the writer's <code>write()</code> returned <code>false</code>, so <code>pipeline</code> pauses the reader.", "paused"),
            f(c([3, 4, 5], "is-out"), c([2], "is-act"), done([1]), "The writer finishes chunk 1 and moves to chunk 2. The reader waits for the buffer to drain.", "paused"),
            f(c([3, 4, 5]), [], done([1, 2]), "The buffer is empty. The writer emits <code>drain</code>, and the reader resumes.", "resumed"),
            f(c([5]), c([3, 4], "is-cmp"), done([1, 2]), "The reader fills the buffer again, and it will pause again in the same way.", "paused"),
            f([], c([5], "is-act"), done([1, 2, 3, 4]), "The last chunk is read once there is room.", "done"),
            f([], [], done([1, 2, 3, 4, 5]), "All five chunks are written. Memory never held more than two.", "done"),
            f([], [], done([1, 2, 3, 4, 5]), "<b>Conclusion.</b> A stream keeps memory small for any file size. The slowest part sets the speed.", "done"),
        ];
    },
};

/* ---- 26. From source text to machine code (Basic topic 1) ---- */
VIZ["jit-pipeline"] = {
    title: "What the engine does with add() before and while it runs",
    legend: [["lg-act", "happening now"], ["lg-cmp", "bytecode"], ["lg-done", "fast machine code"], ["lg-out", "thrown away"]],
    build() {
        const src = [
            "function add(a, b) {",
            "  return a + b;",
            "}",
            "",
            "for (let i = 0; i < 10000; i++) add(i, 1);",
            "add('1', 2);",
        ];
        const view = (marks, stage, form, seen) =>
            codeHTML(src, marks) +
            panesHTML([
                { title: "Engine stage", items: [stage] },
                { title: "add() exists as", items: form, empty: "text only" },
                { title: "What the engine has seen", items: seen, empty: "nothing yet" },
            ]);
        const text = { text: "source text" };
        const tree = { text: "syntax tree", cls: "is-act" };
        const byte = (cls = "is-cmp") => ({ text: "bytecode", cls });
        const f = [];
        f.push({
            stage: view({}, { text: "1. file loaded" }, [], []),
            note: "The engine receives the file as plain <b>text</b>. Not one line has run yet. Four things happen to <code>add</code> before it is fast.",
        });
        f.push({
            stage: view({ 0: "is-act", 1: "is-act", 2: "is-act", 4: "is-act", 5: "is-act" }, { text: "2. parse", cls: "is-act" }, [text, tree], []),
            note: "<b>Parse:</b> the engine reads the whole file and builds a syntax tree. A syntax error anywhere stops the file here, before line 1 runs.",
        });
        f.push({
            stage: view({ 0: "is-cmp", 1: "is-cmp", 2: "is-cmp" }, { text: "3. compile to bytecode", cls: "is-act" }, [byte("is-act")], []),
            note: "<b>Compile to bytecode:</b> a compact form that is quick to produce, so the program starts almost at once. It runs correctly, but not at full speed.",
        });
        f.push({
            stage: view({ 4: "is-act", 1: "is-act" }, { text: "4. run and watch", cls: "is-act" }, [byte()], [{ text: "calls: 1", cls: "is-act" }, { text: "types: number + number" }]),
            note: "<b>Run and watch:</b> the loop calls <code>add(0, 1)</code> from bytecode. The engine counts the call and writes down the types it saw: two numbers.",
        });
        f.push({
            stage: view({ 4: "is-act", 1: "is-act" }, { text: "4. run and watch", cls: "is-act" }, [byte()], [{ text: "calls: about 1,000", cls: "is-act" }, { text: "types: always number + number", cls: "is-cmp" }]),
            note: "About a thousand calls later the picture is the same: <code>add</code> runs often and has only ever seen numbers. The engine marks it as <b>hot</b>.",
        });
        f.push({
            stage: view({ 0: "is-done", 1: "is-done", 2: "is-done", 4: "is-act" }, { text: "5. JIT compile hot code", cls: "is-act" }, [byte(), { text: "machine code (numbers only)", cls: "is-done" }], [{ text: "assumption: a and b are numbers", cls: "is-done" }]),
            note: "<b>JIT compile:</b> the engine builds machine code for <code>add</code> that assumes <code>a</code> and <code>b</code> are numbers. The rest of the loop uses this fast version.",
        });
        f.push({
            stage: view({ 4: "is-done", 5: "is-act" }, { text: "run", cls: "is-act" }, [byte(), { text: "machine code (numbers only)", cls: "is-done" }], [{ text: "calls: 10,000", cls: "is-done" }, { text: "now: add('1', 2) - a string!", cls: "is-out" }]),
            note: "The loop is done. Line 6 calls <code>add('1', 2)</code>. The first argument is a <b>string</b>, so the assumption behind the machine code is no longer true.",
        });
        f.push({
            stage: view({ 5: "is-act", 1: "is-out" }, { text: "6. deoptimise", cls: "is-out" }, [byte("is-act"), { text: "machine code - thrown away", cls: "is-out" }], [{ text: "types: number + number", cls: "is-cmp" }, { text: "types: string + number", cls: "is-out" }]),
            note: "<b>Deoptimise:</b> the engine throws the fast version away and runs <code>add('1', 2)</code> from bytecode again. The answer is still correct: <code>'12'</code>.",
        });
        f.push({
            stage: view({ 5: "is-done" }, { text: "done", cls: "is-done" }, [byte()], [{ text: "add(9999, 1) → 10000  (fast)", cls: "is-done" }, { text: "add('1', 2) → '12'  (slower)", cls: "is-cmp" }]),
            note: "<b>Conclusion.</b> Your code always gives the right answer; only the speed changes. Functions that keep getting the same types stay on the fast path.",
        });
        return f;
    },
};

/* ---- 27. How + decides between adding and joining (Basic topic 2) ---- */
VIZ["plus-operator"] = {
    title: "+ has two jobs: add numbers or join text",
    legend: [["lg-act", "being evaluated"], ["lg-cmp", "converted"], ["lg-done", "result"], ["lg-idle", "not yet"]],
    build() {
        const src = [
            "'5' + 3",
            "'5' - 3",
            "1 + 2 + '3'",
            "Number('42') + 3",
        ];
        const view = (marks, left, op, right, rule, result) =>
            codeHTML(src, marks) +
            panesHTML([
                { title: "left", items: [left] },
                { title: "operator", items: [{ text: op }] },
                { title: "right", items: [right] },
                { title: "rule applied", items: rule ? [rule] : [], empty: "-" },
                { title: "result", items: result ? [result] : [], empty: "?" },
            ]);
        const f = [];
        f.push({
            stage: view({}, { text: "'5'  (string)" }, "+", { text: "3  (number)" }, null, null),
            note: "Four small expressions. The question for each one: does the operator <b>join text</b> or <b>do arithmetic</b>? Only <code>+</code> can do both.",
        });
        f.push({
            stage: view({ 0: "is-act" }, { text: "'5'  (string)", cls: "is-act" }, "+", { text: "3  (number)" }, { text: "has a string → join", cls: "is-act" }, null),
            note: "Line 1: <code>'5' + 3</code>. <code>+</code> first asks: is either side a string? The left side is, so <code>+</code> chooses to <b>join</b>.",
        });
        f.push({
            stage: view({ 0: "is-act" }, { text: "'5'" }, "+", { text: "String(3) → '3'", cls: "is-cmp" }, { text: "join the two strings", cls: "is-act" }, { text: "'53'", cls: "is-done" }),
            note: "The number is converted to text: <code>String(3)</code> is <code>'3'</code>. Then <code>'5' + '3'</code> gives <code>'53'</code>, not <code>8</code>.",
        });
        f.push({
            stage: view({ 0: "is-done", 1: "is-act" }, { text: "Number('5') → 5", cls: "is-cmp" }, "-", { text: "3" }, { text: "- only works on numbers", cls: "is-act" }, null),
            note: "Line 2: <code>'5' - 3</code>. <code>-</code> has only one job, arithmetic, so the string is converted: <code>Number('5')</code> is <code>5</code>.",
        });
        f.push({
            stage: view({ 0: "is-done", 1: "is-act" }, { text: "5" }, "-", { text: "3" }, { text: "subtract", cls: "is-act" }, { text: "2", cls: "is-done" }),
            note: "<code>5 - 3</code> is <code>2</code>. The same two values, <code>'5'</code> and <code>3</code>, gave <code>'53'</code> with <code>+</code> and <code>2</code> with <code>-</code>.",
        });
        f.push({
            stage: view({ 0: "is-done", 1: "is-done", 2: "is-act" }, { text: "1", cls: "is-act" }, "+", { text: "2", cls: "is-act" }, { text: "no string → add", cls: "is-act" }, { text: "3  (then + '3')", cls: "is-cmp" }),
            note: "Line 3: <code>1 + 2 + '3'</code> runs <b>left to right</b>. The first <code>+</code> sees two numbers, so it adds: <code>1 + 2</code> is <code>3</code>.",
        });
        f.push({
            stage: view({ 0: "is-done", 1: "is-done", 2: "is-act" }, { text: "String(3) → '3'", cls: "is-cmp" }, "+", { text: "'3'  (string)", cls: "is-act" }, { text: "has a string → join", cls: "is-act" }, { text: "'33'", cls: "is-done" }),
            note: "The second <code>+</code> now has <code>3</code> and <code>'3'</code>. A string is present, so it joins: <code>'33'</code>. The order of the values changed the answer.",
        });
        f.push({
            stage: view({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-act" }, { text: "Number('42') → 42", cls: "is-cmp" }, "+", { text: "3" }, { text: "no string → add", cls: "is-act" }, { text: "45", cls: "is-done" }),
            note: "Line 4 is the fix. Text from a form field arrives as a string, so convert it yourself: <code>Number('42') + 3</code> is <code>45</code>, not <code>'423'</code>.",
        });
        f.push({
            stage: view({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }, { text: "any string?" }, "+", { text: "any string?" }, { text: "yes → join, no → add", cls: "is-done" }, { text: "'53'  2  '33'  45", cls: "is-done" }),
            note: "<b>Conclusion.</b> With a string on either side, <code>+</code> joins; <code>-</code>, <code>*</code> and <code>/</code> always convert to numbers. Convert with <code>Number()</code> or <code>String()</code> so the reader can see it.",
        });
        return f;
    },
};

/* ---- 28. Why 0.1 + 0.2 is not 0.3 (Basic topic 5) ---- */
VIZ["float-sum"] = {
    title: "Why 0.1 + 0.2 === 0.3 is false",
    legend: [["lg-act", "value being stored"], ["lg-cmp", "nearest slot"], ["lg-done", "exact"], ["lg-out", "not exact"]],
    build() {
        const view = (code, marks, panes) => codeHTML(code, marks) + panesHTML(panes);
        const line = ["console.log(0.1 + 0.2 === 0.3);   // false"];
        const wrote = (items) => ({ title: "You write", items });
        const stored = (items) => ({ title: "The 64-bit float really holds", items, empty: "?" });
        const f = [];
        f.push({
            stage: view(line, { 0: "is-act" }, [wrote([{ text: "0.1" }, { text: "0.2" }, { text: "0.3" }]), stored([])]),
            note: "Every language with floats gives <code>false</code> here. To see why, follow what is really stored for <code>0.1</code>, <code>0.2</code> and <code>0.3</code>.",
        });
        f.push({
            stage: view(line, {}, [{ title: "Fits exactly in binary", items: [{ text: "0.5   = 1/2", cls: "is-done" }, { text: "0.25  = 1/4", cls: "is-done" }, { text: "0.75  = 1/2 + 1/4", cls: "is-done" }] }, { title: "Repeats forever in binary", items: [{ text: "0.1", cls: "is-out" }, { text: "0.2", cls: "is-out" }, { text: "0.3", cls: "is-out" }] }]),
            note: "A <code>number</code> is stored in 64 bits, in <b>binary</b>. Halves and quarters fit exactly. <code>0.1</code> does not: in binary it repeats forever, like <code>1 / 3</code> in decimal.",
        });
        f.push({
            stage: view(line, { 0: "is-act" }, [wrote([{ text: "0.1", cls: "is-act" }, { text: "0.2" }, { text: "0.3" }]), stored([{ text: "0.1000000000000000055…", cls: "is-cmp" }])]),
            note: "So <code>0.1</code> is rounded to the nearest value that 64 bits <em>can</em> hold. That value is a tiny bit <b>above</b> <code>0.1</code>.",
        });
        f.push({
            stage: view(line, { 0: "is-act" }, [wrote([{ text: "0.1" }, { text: "0.2", cls: "is-act" }, { text: "0.3" }]), stored([{ text: "0.1000000000000000055…" }, { text: "0.2000000000000000111…", cls: "is-cmp" }])]),
            note: "<code>0.2</code> is stored the same way, and it is also a tiny bit above the value you wrote.",
        });
        f.push({
            stage: view(line, { 0: "is-act" }, [wrote([{ text: "0.1 + 0.2", cls: "is-act" }, { text: "0.3" }]), { title: "Sum of the two stored values", items: [{ text: "0.3000000000000000166…", cls: "is-act" }] }, { title: "Rounded to the nearest slot", items: [{ text: "0.3000000000000000444…", cls: "is-cmp" }] }]),
            note: "Adding the two stored values gives a result that again does not fit, so it is rounded to the nearest slot: <code>0.30000000000000004</code>.",
        });
        f.push({
            stage: view(line, { 0: "is-act" }, [wrote([{ text: "0.1 + 0.2" }, { text: "0.3", cls: "is-act" }]), stored([{ text: "0.3000000000000000444…" }, { text: "0.2999999999999999889…", cls: "is-cmp" }])]),
            note: "The literal <code>0.3</code> is rounded on its own, and its nearest slot is a tiny bit <b>below</b> <code>0.3</code>.",
        });
        f.push({
            stage: view(line, { 0: "is-out" }, [{ title: "0.1 + 0.2", items: [{ text: "0.3000000000000000444…", cls: "is-out" }] }, { title: "0.3", items: [{ text: "0.2999999999999999889…", cls: "is-out" }] }, { title: "===", items: [{ text: "false", cls: "is-out" }] }]),
            note: "The two sides sit in <b>neighbouring slots</b>, so <code>===</code> says <code>false</code>, and <code>console.log(0.1 + 0.2)</code> prints <code>0.30000000000000004</code>.",
        });
        f.push({
            stage: view(["console.log(Math.round((0.1 + 0.2) * 100) / 100);   // 0.3", "console.log((0.1 + 0.2).toFixed(2));                // '0.30'"], { 0: "is-done", 1: "is-done" }, [{ title: "(0.1 + 0.2) * 100", items: [{ text: "30.000000000000004", cls: "is-out" }] }, { title: "Math.round(…) / 100", items: [{ text: "30 / 100 → 0.3", cls: "is-done" }] }, { title: "toFixed(2)", items: [{ text: "'0.30'  (a string)", cls: "is-cmp" }] }]),
            note: "Fix 1: round at the moment you <b>display</b> the number. <code>toFixed(2)</code> gives you text, ready for the screen.",
        });
        f.push({
            stage: view(["const cents = 10 + 20;          // 30", "console.log(cents === 30);       // true", "console.log((cents / 100).toFixed(2));   // '0.30'"], { 0: "is-done", 1: "is-done" }, [{ title: "Fix 2 - whole numbers", items: [{ text: "10 + 20 → 30  (exact)", cls: "is-done" }, { text: "30 === 30 → true", cls: "is-done" }] }]),
            note: "Fix 2, for money: store <b>whole cents</b>. Integers up to <code>2^53 - 1</code> each have their own slot, so <code>10 + 20 === 30</code> is exact.",
        });
        f.push({
            stage: panesHTML([{ title: "Why", items: [{ text: "0.1 has no exact slot", cls: "is-out" }] }, { title: "Never", items: [{ text: "compare decimals with ===", cls: "is-out" }] }, { title: "Do", items: [{ text: "round for display", cls: "is-done" }, { text: "keep money in cents", cls: "is-done" }] }]),
            note: "<b>Conclusion.</b> A float holds the nearest value it can, not always the value you wrote. That is binary arithmetic, not a JavaScript bug: round for display and keep money in whole cents.",
        });
        return f;
    },
};

/* ---- 29. break and continue inside for...of (Basic topic 6) ---- */
VIZ["loop-control"] = {
    title: "for...of with continue and break",
    legend: [["lg-act", "current item"], ["lg-done", "logged"], ["lg-out", "skipped or stopped"], ["lg-idle", "not visited"]],
    build() {
        const scores = [82, 55, 95, -1, 70];
        const src = [
            "const scores = [82, 55, 95, -1, 70];",
            "for (const s of scores) {",
            "  if (s === -1) break;      // end marker",
            "  if (s < 60) continue;     // skip a fail",
            "  console.log(s);",
            "}",
            "console.log('done');",
        ];
        const view = (code, codeMarks, cellMarks, tags, out) =>
            cellsHTML(scores, cellMarks, tags) + codeHTML(code, codeMarks) + panesHTML([{ title: "Console", items: out, empty: "no output yet" }]);
        const log = (...xs) => xs.map((text) => ({ text: String(text), cls: "is-done" }));
        const rest = (from) => Object.fromEntries(scores.map((_, i) => [i, i >= from ? "is-dim" : ""]).filter(([, c]) => c));
        const f = [];
        f.push({
            stage: view(src, { 1: "is-act" }, {}, {}, []),
            note: "Five scores. <code>-1</code> marks the end of the real data, and scores under <code>60</code> should not be printed. One <code>for...of</code> loop handles both.",
        });
        f.push({
            stage: view(src, { 2: "is-cmp", 3: "is-cmp" }, { 0: "is-active", ...rest(1) }, { 0: "s" }, []),
            note: "Round 1: <code>s = 82</code>. It is not <code>-1</code>, so no <code>break</code>. It is not under <code>60</code>, so no <code>continue</code>.",
        });
        f.push({
            stage: view(src, { 4: "is-act" }, { 0: "is-done", ...rest(1) }, { 0: "s" }, log(82)),
            note: "Both checks passed, so the loop reaches <code>console.log(s)</code> and prints <code>82</code>.",
        });
        f.push({
            stage: view(src, { 3: "is-out" }, { 0: "is-done", 1: "is-out", ...rest(2) }, { 1: "s" }, log(82)),
            note: "Round 2: <code>s = 55</code>. <code>55 &lt; 60</code> is true → <b><code>continue</code></b>. The rest of this round is skipped, so nothing is printed, and the loop moves on.",
        });
        f.push({
            stage: view(src, { 4: "is-act" }, { 0: "is-done", 1: "is-out", 2: "is-done", ...rest(3) }, { 2: "s" }, log(82, 95)),
            note: "Round 3: <code>s = 95</code>. Neither check fires, so <code>95</code> is printed. <code>continue</code> ended only one round, not the loop.",
        });
        f.push({
            stage: view(src, { 2: "is-out" }, { 0: "is-done", 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-dim" }, { 3: "s" }, log(82, 95)),
            note: "Round 4: <code>s = -1</code>. <code>s === -1</code> is true → <b><code>break</code></b>. The whole loop ends right here.",
        });
        f.push({
            stage: view(src, { 6: "is-act" }, { 0: "is-done", 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-ghost" }, { 4: "never" }, log(82, 95, "done")),
            note: "<code>70</code> is never visited. Execution continues with the first line after the loop and prints <code>done</code>.",
        });
        f.push({
            stage: view(["scores.forEach((s) => {", "  if (s === -1) return;     // ends this ONE call only", "  if (s < 60) return;", "  console.log(s);", "});"], { 1: "is-out" }, { 0: "is-done", 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-done" }, { 4: "s" }, [...log(82, 95), { text: "70   (should not be here)", cls: "is-out" }]),
            note: "The same idea with <code>forEach</code> goes wrong. <code>return</code> ends only the current callback, so the loop carries on past <code>-1</code> and prints <code>70</code>. <code>forEach</code> has no <code>break</code>.",
        });
        f.push({
            stage: view(src, { 2: "is-done", 3: "is-done" }, { 0: "is-done", 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-ghost" }, {}, log(82, 95, "done")),
            note: "<b>Conclusion.</b> <code>continue</code> skips the rest of one round; <code>break</code> leaves the loop. Both work in <code>for...of</code>, <code>for</code> and <code>while</code>, but not in <code>forEach</code>.",
        });
        return f;
    },
};

/* ---- 30. Two names, one object (Basic topic 7) ---- */
VIZ["object-reference"] = {
    title: "A variable holds a reference, not the object",
    legend: [["lg-act", "line running"], ["lg-cmp", "reference"], ["lg-done", "result"], ["lg-out", "changed through another name"]],
    build() {
        const src = [
            "const a = { name: 'Ada' };",
            "const b = a;",
            "b.name = 'Grace';",
            "console.log(a.name);                  // Grace",
            "console.log(a === b);                 // true",
            "console.log({ x: 1 } === { x: 1 });   // false",
            "const c = { ...a };",
            "c.name = 'Lin';",
        ];
        const view = (marks, names, heap, out) =>
            codeHTML(src, marks) +
            panesHTML([
                { title: "Names", items: names, empty: "none yet" },
                { title: "Heap (the real objects)", items: heap, empty: "empty" },
                { title: "Console", items: out, empty: "no output yet" },
            ]);
        const done = (upto) => Object.fromEntries(Array.from({ length: upto }, (_, i) => [i, "is-done"]));
        const f = [];
        f.push({
            stage: view({}, [], [], []),
            note: "Eight lines about one idea: a variable never holds an object. It holds a <b>reference</b>, an arrow that leads to the object in heap memory.",
        });
        f.push({
            stage: view({ 0: "is-act" }, [{ text: "a → #1", cls: "is-cmp" }], [{ text: "#1  { name: 'Ada' }", cls: "is-act" }], []),
            note: "Line 1 creates one object in the heap. Call it <code>#1</code>. The name <code>a</code> stores a reference to <code>#1</code>.",
        });
        f.push({
            stage: view({ ...done(1), 1: "is-act" }, [{ text: "a → #1", cls: "is-cmp" }, { text: "b → #1", cls: "is-act" }], [{ text: "#1  { name: 'Ada' }" }], []),
            note: "<code>const b = a</code> copies the <b>reference</b>, not the object. Now two names lead to <code>#1</code>, and the heap still holds one object.",
        });
        f.push({
            stage: view({ ...done(2), 2: "is-act" }, [{ text: "a → #1", cls: "is-cmp" }, { text: "b → #1", cls: "is-act" }], [{ text: "#1  { name: 'Grace' }", cls: "is-out" }], []),
            note: "<code>b.name = 'Grace'</code> follows <code>b</code> to <code>#1</code> and changes that object. No name was changed, only the object they share.",
        });
        f.push({
            stage: view({ ...done(3), 3: "is-act" }, [{ text: "a → #1", cls: "is-act" }, { text: "b → #1", cls: "is-cmp" }], [{ text: "#1  { name: 'Grace' }", cls: "is-out" }], [{ text: "Grace", cls: "is-out" }]),
            note: "<code>a.name</code> follows <code>a</code> to the same <code>#1</code>, so it prints <code>Grace</code>. The change made through <code>b</code> is visible through <code>a</code>.",
        });
        f.push({
            stage: view({ ...done(4), 4: "is-act" }, [{ text: "a → #1", cls: "is-act" }, { text: "b → #1", cls: "is-act" }], [{ text: "#1  { name: 'Grace' }" }], [{ text: "Grace" }, { text: "true", cls: "is-done" }]),
            note: "<code>a === b</code> compares the two references: <code>#1</code> and <code>#1</code>. They are the same object, so the answer is <code>true</code>.",
        });
        f.push({
            stage: view({ ...done(5), 5: "is-act" }, [{ text: "a → #1" }, { text: "b → #1" }], [{ text: "#1  { name: 'Grace' }" }, { text: "#2  { x: 1 }", cls: "is-act" }, { text: "#3  { x: 1 }", cls: "is-act" }], [{ text: "Grace" }, { text: "true" }, { text: "false", cls: "is-out" }]),
            note: "Each <code>{ x: 1 }</code> literal builds a <b>new</b> object: <code>#2</code> and <code>#3</code>. The contents match, but <code>===</code> compares references, so it is <code>false</code>.",
        });
        f.push({
            stage: view({ ...done(6), 6: "is-act" }, [{ text: "a → #1" }, { text: "b → #1" }, { text: "c → #4", cls: "is-act" }], [{ text: "#1  { name: 'Grace' }" }, { text: "#4  { name: 'Grace' }", cls: "is-act" }], [{ text: "Grace" }, { text: "true" }, { text: "false" }]),
            note: "To get a real copy you must ask for one. <code>{ ...a }</code> builds a new object <code>#4</code> and copies the properties of <code>#1</code> into it.",
        });
        f.push({
            stage: view({ ...done(7), 7: "is-act" }, [{ text: "a → #1" }, { text: "b → #1" }, { text: "c → #4", cls: "is-act" }], [{ text: "#1  { name: 'Grace' }", cls: "is-done" }, { text: "#4  { name: 'Lin' }", cls: "is-act" }], [{ text: "Grace" }, { text: "true" }, { text: "false" }]),
            note: "<code>c.name = 'Lin'</code> changes <code>#4</code> only. <code>a.name</code> is still <code>'Grace'</code>, because <code>a</code> and <code>c</code> lead to different objects.",
        });
        f.push({
            stage: view(done(8), [{ text: "a → #1", cls: "is-cmp" }, { text: "b → #1", cls: "is-cmp" }, { text: "c → #4", cls: "is-done" }], [{ text: "#1  { name: 'Grace' }", cls: "is-cmp" }, { text: "#4  { name: 'Lin' }", cls: "is-done" }], [{ text: "Grace" }, { text: "true" }, { text: "false" }]),
            note: "<b>Conclusion.</b> Assigning or passing an object shares it; <code>===</code> asks 'is it the same object?'. Copy first (<code>{ ...a }</code>) when a function must not change the caller's object.",
        });
        return f;
    },
};

/* ---- 31. A value flowing through pipe() (Basic topic 9) ---- */
VIZ["pipe-steps"] = {
    title: "pipe(): one value through three small functions",
    legend: [["lg-act", "running now"], ["lg-cmp", "remembered"], ["lg-done", "finished"], ["lg-idle", "waiting"]],
    build() {
        const src = [
            "const pipe = (...fns) => (value) =>",
            "  fns.reduce((acc, fn) => fn(acc), value);",
            "",
            "const slugify = pipe(",
            "  (s) => s.trim(),",
            "  (s) => s.toLowerCase(),",
            "  (s) => s.replaceAll(' ', '-')",
            ");",
            "slugify('  Hello Big World ');",
        ];
        const names = ["1. trim", "2. toLowerCase", "3. replaceAll(' ', '-')"];
        const fns = (active, cls = "is-cmp") => names.map((text, i) => ({ text, cls: i === active ? "is-act" : i < active ? "is-done" : cls }));
        const view = (marks, list, acc, out) =>
            codeHTML(src, marks) +
            panesHTML([
                { title: "fns (the three functions)", items: list, empty: "not passed in yet" },
                { title: "acc (the value so far)", items: acc, empty: "nothing yet" },
                { title: "slugify returns", items: out, empty: "?" },
            ]);
        const f = [];
        f.push({
            stage: view({ 0: "is-act", 1: "is-act" }, [], [], []),
            note: "<code>pipe</code> is a <b>higher-order function</b>: it takes functions in and gives a function back. Defining it runs nothing yet.",
        });
        f.push({
            stage: view({ 3: "is-act", 4: "is-cmp", 5: "is-cmp", 6: "is-cmp", 7: "is-act" }, fns(-1), [], []),
            note: "<code>pipe(...)</code> is called with three arrow functions. The rest parameter <code>...fns</code> gathers them into one array.",
        });
        f.push({
            stage: view({ 0: "is-cmp", 3: "is-done" }, fns(-1), [], [{ text: "slugify = (value) => …", cls: "is-cmp" }]),
            note: "<code>pipe</code> returns the inner function <code>(value) =&gt; …</code>, and that becomes <code>slugify</code>. It remembers <code>fns</code>. No text has been touched yet.",
        });
        f.push({
            stage: view({ 8: "is-act", 1: "is-cmp" }, fns(-1), [{ text: "'  Hello Big World '", cls: "is-act" }], []),
            note: "Line 9 calls <code>slugify('  Hello Big World ')</code>. <code>reduce</code> starts with <code>acc</code> set to that text, spaces and all.",
        });
        f.push({
            stage: view({ 4: "is-act", 1: "is-cmp" }, fns(0), [{ text: "'  Hello Big World '", cls: "is-out" }, { text: "'Hello Big World'", cls: "is-act" }], []),
            note: "Round 1: <code>fn</code> is the first function. <code>s.trim()</code> removes the spaces at both ends, and its result becomes the new <code>acc</code>.",
        });
        f.push({
            stage: view({ 5: "is-act", 1: "is-cmp" }, fns(1), [{ text: "'Hello Big World'", cls: "is-out" }, { text: "'hello big world'", cls: "is-act" }], []),
            note: "Round 2: the second function gets the <em>output of the first</em>. <code>toLowerCase()</code> gives <code>'hello big world'</code>.",
        });
        f.push({
            stage: view({ 6: "is-act", 1: "is-cmp" }, fns(2), [{ text: "'hello big world'", cls: "is-out" }, { text: "'hello-big-world'", cls: "is-act" }], []),
            note: "Round 3: <code>replaceAll(' ', '-')</code> swaps each space for a dash: <code>'hello-big-world'</code>.",
        });
        f.push({
            stage: view({ 8: "is-done", 1: "is-done" }, fns(3), [{ text: "'hello-big-world'", cls: "is-done" }], [{ text: "'hello-big-world'", cls: "is-done" }]),
            note: "No functions are left, so <code>reduce</code> returns the last <code>acc</code>, and <code>slugify</code> returns it to the caller.",
        });
        f.push({
            stage: view({ 3: "is-done", 8: "is-done" }, fns(3), [{ text: "trim → lower → dashes", cls: "is-done" }], [{ text: "'hello-big-world'", cls: "is-done" }]),
            note: "<b>Conclusion.</b> Each small function does one job, and <code>pipe</code> writes the 'pass the result on' part once. Functions are values, so you can store them in an array and run them in order.",
        });
        return f;
    },
};

/* ---- 32. A throw unwinding the call stack (Basic topic 11) ---- */
VIZ["throw-unwind"] = {
    title: "throw: the error climbs the call stack",
    legend: [["lg-act", "running now"], ["lg-out", "error on its way"], ["lg-done", "handled / cleaned up"]],
    build() {
        const src = [
            "function parse(text) {",
            "  try { return JSON.parse(text); }",
            "  finally { console.log('parse done'); }",
            "}",
            "function load(text) {",
            "  const user = parse(text);",
            "  console.log('loaded', user.name);",
            "}",
            "try { load('{bad'); }",
            "catch (err) { console.log(err.name); }",
            "console.log('still running');",
        ];
        const f = [];
        const step = (marks, stack, error, out, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Call stack (top first)", items: stack, empty: "empty", stack: true },
                    { title: "Error in flight", items: error, empty: "none" },
                    { title: "Console", items: out, empty: "no output yet" },
                ]),
                note,
            });
        const on = (text) => ({ text, cls: "is-act" });
        const err = [{ text: "SyntaxError", cls: "is-out" }];
        const done = { text: "parse done", cls: "is-done" };
        const name = { text: "SyntaxError", cls: "is-done" };
        step({ 8: "is-act" }, [on("top-level code")], [], [], "The script is inside a <code>try</code> block and calls <code>load('{bad')</code>. The text is not valid JSON.");
        step({ 5: "is-act" }, [on("load"), "top-level code"], [], [], "<code>load</code> gets its own frame on the stack, then calls <code>parse</code>.");
        step({ 1: "is-act" }, [on("parse"), "load", "top-level code"], [], [], "<code>parse</code> enters its own <code>try</code> and calls <code>JSON.parse</code> on <code>'{bad'</code>.");
        step({ 1: "is-out" }, [on("parse"), "load", "top-level code"], err, [], "<code>JSON.parse</code> <b>throws</b> a <code>SyntaxError</code>. Normal execution stops here: nothing is returned.");
        step({ 2: "is-act" }, [on("parse"), "load", "top-level code"], err, [done], "<code>parse</code> has no <code>catch</code>, but its <code>finally</code> still runs on the way out and prints <code>parse done</code>.");
        step({ 5: "is-out", 6: "is-out" }, [{ text: "load", cls: "is-out" }, "top-level code"], err, [done], "The <code>parse</code> frame is removed. <code>load</code> has no handler either, so <code>user</code> is never set and line 7 is <b>skipped</b>.");
        step({ 9: "is-act" }, [on("top-level code")], err, [done], "The <code>load</code> frame is removed too. The next level up has a <code>catch</code>, so the climb ends here.");
        step({ 9: "is-done" }, [on("top-level code")], [], [done, name], "<code>catch</code> receives the error object as <code>err</code> and prints <code>err.name</code>. The error is now handled.");
        step({ 10: "is-act" }, [on("top-level code")], [], [done, name, { text: "still running", cls: "is-done" }], "The program carries on with the line after the <code>try ... catch</code>.");
        step({ 8: "is-done", 9: "is-done", 10: "is-done" }, [], [], [done, name, { text: "still running", cls: "is-done" }], "<b>Conclusion.</b> A <code>throw</code> leaves one function after another until a <code>catch</code> takes it. Each <code>finally</code> on the way runs. With no <code>catch</code> anywhere, the program crashes.");
        return f;
    },
};

/* ---- 33. What crosses a module boundary (Basic topic 13) ---- */
VIZ["module-bindings"] = {
    title: "export and import: what crosses the file boundary",
    legend: [["lg-act", "new in this step"], ["lg-done", "shared through export"], ["lg-out", "stays private"]],
    build() {
        const math = [
            "// math.js",
            "const square = (n) => n * n;",
            "export const PI = 3.14159;",
            "export function area(r) { return PI * square(r); }",
            "export default function double(n) { return n * 2; }",
            "export let count = 0;",
            "export function tick() { count++; }",
        ];
        const app = [
            "// app.js",
            "import double, { PI, area, count, tick } from './math.js';",
            "console.log(double(5), area(2).toFixed(2));",
            "tick();",
            "console.log(count);",
        ];
        const f = [];
        const step = (m, a, inside, out, seen, note) =>
            f.push({
                stage: `<div class="vstack">${codeHTML(math, m)}${codeHTML(app, a)}${panesHTML([
                    { title: "Private to math.js", items: inside, empty: "nothing yet" },
                    { title: "Exported by math.js", items: out, empty: "nothing yet" },
                    { title: "app.js can use", items: seen, empty: "nothing yet" },
                ])}</div>`,
                note,
            });
        const sq = { text: "square", cls: "is-out" };
        const ex = (names, hot) => names.map((text) => ({ text, cls: text === hot ? "is-act" : "is-done" }));
        const all = ["PI", "area", "default (double)", "count", "tick"];
        const got = (n) => [{ text: "double" }, { text: "PI" }, { text: "area" }, { text: `count = ${n}` }, { text: "tick" }];
        step({}, {}, [], [], [], "Two files. Nothing written in <code>math.js</code> is visible to <code>app.js</code> until <code>math.js</code> exports it.");
        step({ 1: "is-act" }, {}, [{ text: "square", cls: "is-act" }], [], [], "<code>square</code> has no <code>export</code>. It belongs to this file only, and it cannot clash with a <code>square</code> in another file.");
        step({ 2: "is-act", 3: "is-act" }, {}, [sq], ex(["PI", "area"]), [], "<code>PI</code> and <code>area</code> are <b>named exports</b>. Other files ask for them by these exact names.");
        step({ 4: "is-act" }, {}, [sq], ex(["PI", "area", "default (double)"], "default (double)"), [], "<code>export default</code> marks the one main value of the file. A file can have at most one.");
        step({ 5: "is-act", 6: "is-act" }, {}, [sq], ex(all), [], "<code>count</code> is a variable and <code>tick</code> changes it. Both are exported.");
        step({}, { 1: "is-act" }, [sq], ex(all), got(0).map((i) => ({ ...i, cls: "is-act" })), "The <code>import</code> line takes the default without braces (we choose the name) and the named exports inside <code>{ }</code>. The file path ends in <code>.js</code>.");
        step({ 4: "is-done", 3: "is-done", 1: "is-done" }, { 2: "is-act" }, [{ text: "square", cls: "is-act" }], ex(all), got(0), "This prints <code>10 12.57</code>. <code>area</code> may call <code>square</code>, because it runs inside <code>math.js</code>. <code>app.js</code> cannot name <code>square</code>.");
        step({ 6: "is-act" }, { 3: "is-act" }, [sq], ex(all, "count"), got(0), "<code>tick()</code> runs inside <code>math.js</code> and changes its variable <code>count</code> from 0 to 1.");
        step({ 5: "is-done" }, { 4: "is-act" }, [sq], ex(all), got(1).map((i) => (i.text === "count = 1" ? { ...i, cls: "is-act" } : i)), "<code>app.js</code> now reads <code>1</code>. An import is a <b>live link</b> to the variable, not a copy. <code>app.js</code> may read it but not assign to it.");
        step({}, {}, [sq], ex(all), got(1).map((i) => ({ ...i, cls: "is-done" })), "<b>Conclusion.</b> A module keeps everything private by default. <code>export</code> opens a name, and <code>import</code> links to it by name.");
        return f;
    },
};

/* ---- 34. The two awaits of fetch (Basic topic 15) ---- */
VIZ["fetch-flow"] = {
    title: "fetch(): headers first, body second",
    legend: [["lg-act", "happening now"], ["lg-cmp", "on the network"], ["lg-done", "finished"], ["lg-out", "failed"]],
    build() {
        const src = [
            "async function createTask(title) {",
            "  const res = await fetch(url, {",
            "    method: 'POST',",
            "    body: JSON.stringify({ title }),",
            "  });",
            "  if (!res.ok) throw new Error(`HTTP ${res.status}`);",
            "  return res.json();",
            "}",
        ];
        const f = [];
        const step = (marks, code, wire, server, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Your code", items: code, empty: "waiting" },
                    { title: "Network", items: wire, empty: "quiet" },
                    { title: "Server", items: server, empty: "idle" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        step({ 3: "is-act" }, [i("body = '{\"title\":\"Tea\"}'", "is-act")], [], [], "You call <code>createTask('Tea')</code>. First <code>JSON.stringify</code> turns the object into text, because only text or bytes can travel.");
        step({ 1: "is-act", 2: "is-act" }, [i("got a pending promise", "is-cmp")], [i("POST request →", "is-cmp")], [], "<code>fetch</code> sends the request and returns a promise at once. The first <code>await</code> pauses this function. Other code keeps running.");
        step({ 1: "is-cmp" }, [i("paused at await fetch", "")], [], [i("creating the task", "is-act")], "The server receives the request and does its work.");
        step({ 1: "is-done" }, [i("res.status = 201", "is-done"), i("body not read yet", "")], [i("← status + headers", "is-cmp")], [i("sending the body", "is-act")], "The <b>headers</b> arrive, so the first promise resolves with a <code>Response</code>. The body may still be on its way.");
        step({ 5: "is-act" }, [i("res.ok = true", "is-done")], [i("← body", "is-cmp")], [i("done", "is-done")], "<code>res.ok</code> is true for status 200 to 299, so no error is thrown.");
        step({ 6: "is-act" }, [i("paused at res.json()", "is-cmp")], [i("← body text", "is-cmp")], [i("done", "is-done")], "<code>res.json()</code> is the second wait: it reads the whole body and then parses the text.");
        step({ 6: "is-done" }, [i("{ id: 1, title: 'Tea' }", "is-done")], [], [i("done", "is-done")], "The caller gets a normal JavaScript object. (The id <code>1</code> stands for whatever the server chose.)");
        step({ 5: "is-out" }, [i("res.status = 404", "is-out"), i("throws Error('HTTP 404')", "is-out")], [i("← status + headers", "is-cmp")], [i("not found", "is-out")], "Other case: the server answers <code>404</code>. <code>fetch</code> still <b>resolves</b>. Only your <code>res.ok</code> check turns it into an error.");
        step({ 1: "is-out" }, [i("await fetch throws TypeError", "is-out")], [i("connection failed", "is-out")], [i("never reached", "")], "Other case: the network is down. Here <code>fetch</code> itself rejects, and no <code>Response</code> exists at all.");
        step({ 1: "is-done", 5: "is-done", 6: "is-done" }, [i("1. await fetch", "is-done"), i("2. check res.ok", "is-done"), i("3. await res.json()", "is-done")], [], [], "<b>Conclusion.</b> Wait for the headers, check <code>res.ok</code>, then wait for the body. Catch errors for both a bad status and a broken network.");
        return f;
    },
};

/* ---- 35. Automatic Semicolon Insertion (topic 17) ---- */
VIZ["asi-parser"] = {
    title: "ASI: where the parser ends a statement",
    legend: [["lg-act", "being read"], ["lg-cmp", "joined to the line above"], ["lg-done", "as written by you"], ["lg-out", "surprise"]],
    build() {
        const one = ["function make() {", "  return", "  { ok: true };", "}", "console.log(make());"];
        const two = ["const list = [1, 2]", "[3, 4].forEach(print)"];
        const f = [];
        const step = (src, marks, sees, result, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "The parser reads it as", items: sees, empty: "not read yet" },
                    { title: "Result", items: result, empty: "?" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        step(one, {}, [], [], "This function looks as if it returns an object. Let us read it the way the parser does, token by token.");
        step(one, { 1: "is-act" }, [i("return", "is-act")], [], "The parser reads <code>return</code> and then meets a <b>line break</b>.");
        step(one, { 1: "is-out" }, [i("return;", "is-out")], [], "A rule says no line break is allowed between <code>return</code> and its value. So a semicolon is inserted right after <code>return</code>.");
        step(one, { 2: "is-act" }, [i("return;", "is-out"), i("{ ok: true };  (a block, never reached)", "is-act")], [], "Line 3 is now a separate statement: a <b>block</b> containing the label <code>ok:</code> and the value <code>true</code>. It never runs.");
        step(one, { 4: "is-done" }, [i("return;", "is-out")], [i("undefined", "is-out")], "So <code>make()</code> returns <code>undefined</code>, with no error at all.");
        step(one, { 1: "is-done" }, [i("return {", "is-done"), i("  ok: true };", "is-done")], [i("{ ok: true }", "is-done")], "Fix: put <code>{</code> on the same line, as <code>return {</code>. The value has now started, so no semicolon can be added there.");
        step(two, { 0: "is-act" }, [i("const list = [1, 2]", "is-act")], [], "Second trap, the opposite one. Line 1 has no semicolon and the parser reaches a line break.");
        step(two, { 1: "is-cmp" }, [i("const list = [1, 2][3, 4]...", "is-cmp")], [], "The next token is <code>[</code>. It can <b>continue</b> line 1 as indexing, so no semicolon is inserted.");
        step(two, { 0: "is-out", 1: "is-out" }, [i("[1, 2][3, 4] means [1, 2][4]", "is-cmp"), i("undefined.forEach(print)", "is-out")], [i("TypeError", "is-out")], "<code>3, 4</code> inside the brackets gives <code>4</code>. There is no item 4, so the parser built a call of <code>.forEach</code> on <code>undefined</code>.");
        step(two, { 0: "is-done", 1: "is-done" }, [i("const list = [1, 2];", "is-done"), i("[3, 4].forEach(print);", "is-done")], [i("print runs for 3 and 4", "is-done")], "<b>Conclusion.</b> A line break ends a statement only when the rules say so. Keep a value on the <code>return</code> line, and end statements with semicolons or let a formatter guard them.");
        return f;
    },
};

/* ---- 36. Property flags and the freeze levels (topic 21) ---- */
VIZ["property-flags"] = {
    title: "Property flags: locking an object step by step",
    legend: [["lg-act", "changed now"], ["lg-done", "allowed"], ["lg-cmp", "locked flag"]],
    build() {
        const src = [
            "const user = { name: 'Ada', tags: [] };",
            "Object.defineProperty(user, 'id', { value: 7 });",
            "Object.preventExtensions(user);",
            "Object.seal(user);",
            "Object.freeze(user);",
            "user.tags.push('admin');",
        ];
        const f = [];
        /* each row is [key, value, writable, enumerable, configurable] */
        const step = (marks, rows, extensible, tries, hot, note) => {
            const table = [["key", "value", "writable", "enumerable", "configurable"], ...rows];
            const cls = {};
            table.forEach((row, r) => row.forEach((v, c) => { if (v === "false") cls[`${r},${c}`] = "is-cmp"; }));
            hot.forEach((k) => { cls[k] = "is-act"; });
            f.push({
                stage: codeHTML(src, marks) + (rows.length ? dataGridHTML(table, cls) : "") + panesHTML([
                    { title: "New properties", items: [{ text: extensible ? "allowed" : "blocked", cls: extensible ? "is-done" : "is-cmp" }] },
                    { title: "Try it (strict mode)", items: tries, empty: "nothing yet" },
                ]),
                note,
            });
        };
        const ok = (text) => ({ text, cls: "is-done" });
        const no = (text) => ({ text: `${text} → TypeError`, cls: "is-out" });
        const t = "true", x = "false";
        const id = ["id", "7", x, x, x];
        const name = (w, c, v = "'Ada'") => ["name", v, w, t, c];
        const tags = (w, c, v = "[]") => ["tags", v, w, t, c];
        const all = [0, 1, 2, 3, 4];
        step({ 0: "is-act" }, [name(t, t), tags(t, t)], true, [], [], "A property made by a normal literal or assignment has all three flags set to <code>true</code>.");
        step({ 1: "is-act" }, [name(t, t), tags(t, t), id], true, [], all.map((c) => `3,${c}`), "<code>defineProperty</code> adds <code>id</code>. Flags you leave out become <code>false</code>: it is read-only, hidden and cannot be deleted.");
        step({ 1: "is-done" }, [name(t, t), tags(t, t), id], true, [no("user.id = 8"), ok("Object.keys → name, tags")], ["3,2", "3,3"], "Because <code>writable</code> is false the write fails. Because <code>enumerable</code> is false, <code>Object.keys</code> does not list <code>id</code>.");
        step({ 2: "is-act" }, [name(t, t), tags(t, t), id], false, [no("user.age = 36"), ok("user.name = 'Lin'"), ok("delete user.tags would work")], [], "<b>Level 1, preventExtensions:</b> no new keys. Existing properties can still be changed or deleted.");
        step({ 3: "is-act" }, [name(t, x, "'Lin'"), tags(t, x), id], false, [], ["1,4", "2,4"], "<b>Level 2, seal:</b> it also sets <code>configurable</code> to <code>false</code> on every property.");
        step({ 3: "is-done" }, [name(t, x, "'Lin'"), tags(t, x), id], false, [no("delete user.name"), ok("user.name = 'Grace'")], ["1,1"], "A sealed object keeps its set of keys. Values that are still writable can change.");
        step({ 4: "is-act" }, [name(x, x, "'Grace'"), tags(x, x), id], false, [], ["1,2", "2,2"], "<b>Level 3, freeze:</b> it also sets <code>writable</code> to <code>false</code>.");
        step({ 4: "is-done" }, [name(x, x, "'Grace'"), tags(x, x), id], false, [no("user.name = 'Zed'"), no("user.tags = []")], ["1,1"], "Now no property of <code>user</code> can be added, removed or reassigned.");
        step({ 5: "is-act" }, [name(x, x, "'Grace'"), tags(x, x, "['admin']"), id], false, [ok("user.tags.push('admin')")], ["2,1"], "Freeze is <b>shallow</b>. <code>tags</code> still points to the same array, and that array is not frozen.");
        step({}, [name(x, x, "'Grace'"), tags(x, x, "['admin']"), id], false, [ok("read: allowed"), no("write to user")], [], "<b>Conclusion.</b> preventExtensions, then seal, then freeze each lock one more thing. To protect nested objects, freeze them too.");
        return f;
    },
};

/* ---- 37. Map keeps its key alive, WeakMap does not (topic 26) ---- */
VIZ["weakmap-release"] = {
    title: "Map and WeakMap after the last variable is gone",
    legend: [["lg-act", "line running"], ["lg-cmp", "holds a strong reference"], ["lg-done", "weak entry"], ["lg-out", "can be freed / freed"]],
    build() {
        const src = [
            "let ann = { name: 'Ann' };",
            "let bob = { name: 'Bob' };",
            "const strong = new Map([[ann, 'admin']]);",
            "const weak = new WeakMap([[bob, 'guest']]);",
            "ann = null;",
            "bob = null;",
        ];
        const f = [];
        const step = (marks, vars, map, wm, heap, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Variables", items: vars, empty: "none yet" },
                    { title: "Map strong", items: map, empty: "empty" },
                    { title: "WeakMap weak", items: wm, empty: "empty" },
                    { title: "Heap objects", items: heap, empty: "empty" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        const A = "#1 { name: 'Ann' }", B = "#2 { name: 'Bob' }";
        const mA = [i("#1 → 'admin'", "is-cmp")], wB = [i("#2 → 'guest'", "is-done")];
        step({ 0: "is-act", 1: "is-act" }, [i("ann → #1", "is-cmp"), i("bob → #2", "is-cmp")], [], [], [i(A, "is-act"), i(B, "is-act")], "Two objects are created. Each variable holds a strong reference to one of them.");
        step({ 2: "is-act" }, [i("ann → #1", "is-cmp"), i("bob → #2", "is-cmp")], mA, [], [i(A), i(B)], "<code>Map</code> stores object <code>#1</code> as a key. That is a <b>second strong reference</b> to it.");
        step({ 3: "is-act" }, [i("ann → #1", "is-cmp"), i("bob → #2", "is-cmp")], mA, wB, [i(A), i(B)], "<code>WeakMap</code> stores <code>#2</code> as a key, but its reference to the key is <b>weak</b>: it does not keep the object alive.");
        step({ 4: "is-act" }, [i("ann → null", "is-act"), i("bob → #2", "is-cmp")], mA, wB, [i(A, "is-cmp"), i(B)], "<code>ann = null</code>. The <code>Map</code> still points to <code>#1</code>, so <code>#1</code> stays in memory.");
        step({ 4: "is-done" }, [i("ann → null", ""), i("bob → #2", "is-cmp")], mA, wB, [i(A, "is-cmp"), i(B)], "You can still reach it: <code>[...strong.keys()]</code> gives Ann's object, and <code>strong.size</code> is <code>1</code>.");
        step({ 5: "is-act" }, [i("ann → null", ""), i("bob → null", "is-act")], mA, wB, [i(A, "is-cmp"), i(B, "is-out")], "<code>bob = null</code>. No strong reference to <code>#2</code> is left, so the garbage collector is allowed to free it.");
        step({}, [i("ann → null", ""), i("bob → null", "")], mA, [i("entry removed", "is-out")], [i(A, "is-cmp"), i("#2 freed", "is-out")], "At some later time the collector frees <code>#2</code>, and the <code>WeakMap</code> entry goes with it. You cannot predict or force when.");
        step({}, [i("ann → null", ""), i("bob → null", "")], mA, [], [i(A, "is-cmp")], "That is why <code>WeakMap</code> has no <code>size</code> and cannot be looped over: the answer would depend on when the collector ran.");
        step({ 2: "is-act" }, [i("ann → null", ""), i("bob → null", "")], [], [], [i("#1 freed (later)", "is-out")], "To free <code>#1</code> you must remove it yourself: <code>strong.delete(key)</code>, or drop the whole <code>Map</code>.");
        step({ 2: "is-done", 3: "is-done" }, [i("ann → null", ""), i("bob → null", "")], [i("you remove entries", "is-cmp")], [i("entries follow the key", "is-done")], [i("#1 and #2 both freed", "is-out")], "<b>Conclusion.</b> Use a <code>Map</code> when you need to list or count entries. Use a <code>WeakMap</code> for extra data that should disappear with its object.");
        return f;
    },
};

/* ---- 38. How spread uses Symbol.iterator (topic 27) ---- */
VIZ["symbol-iterator"] = {
    title: "[...range]: the Symbol.iterator protocol",
    legend: [["lg-act", "running now"], ["lg-cmp", "iterator state"], ["lg-done", "collected"], ["lg-out", "finished signal"]],
    build() {
        const src = [
            "const range = {",
            "  from: 1, to: 3,",
            "  [Symbol.iterator]() {",
            "    let cur = this.from;",
            "    return { next: () => cur <= this.to",
            "      ? { value: cur++, done: false }",
            "      : { done: true } };",
            "  },",
            "};",
            "console.log([...range]);",
        ];
        const f = [];
        const step = (marks, cur, answer, result, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Iterator", items: cur, empty: "not created yet" },
                    { title: "next() answered", items: answer, empty: "nothing yet" },
                    { title: "Array being built", items: result.map((text) => ({ text, cls: "is-done" })), empty: "[ ]" },
                ]),
                note,
            });
        const c = (n, cls = "is-cmp") => [{ text: `cur = ${n}`, cls }];
        const a = (v) => [{ text: `{ value: ${v}, done: false }`, cls: "is-act" }];
        step({ 9: "is-act" }, [], [], [], "<code>[...range]</code> needs values one by one. A plain object has no order of its own, so the language needs a hook.");
        step({ 2: "is-act", 9: "is-cmp" }, [], [], [], "The spread looks for the property whose key is the well-known symbol <code>Symbol.iterator</code>. No string key can clash with it.");
        step({ 3: "is-act" }, c(1, "is-act"), [], [], "It calls that method once. <code>cur</code> starts at <code>this.from</code>, which is <code>1</code>.");
        step({ 4: "is-act" }, c(1), [], [], "The method returns an <b>iterator</b>: an object with a <code>next()</code> function that remembers <code>cur</code>.");
        step({ 5: "is-act" }, c(2), a(1), ["1"], "First <code>next()</code>: <code>1 &lt;= 3</code>, so it hands out <code>1</code> and moves <code>cur</code> to 2.");
        step({ 5: "is-act" }, c(3), a(2), ["1", "2"], "Second <code>next()</code> hands out <code>2</code> and moves <code>cur</code> to 3.");
        step({ 5: "is-act" }, c(4), a(3), ["1", "2", "3"], "Third <code>next()</code> hands out <code>3</code> and moves <code>cur</code> to 4.");
        step({ 6: "is-act" }, c(4), [{ text: "{ done: true }", cls: "is-out" }], ["1", "2", "3"], "Fourth <code>next()</code>: <code>4 &lt;= 3</code> is false, so it answers <code>done: true</code>. The spread stops.");
        step({ 9: "is-done" }, [], [], ["1", "2", "3"], "The log prints <code>[ 1, 2, 3 ]</code>. A second spread calls the method again and gets a fresh iterator starting at 1.");
        step({ 2: "is-done" }, [], [], ["1", "2", "3"], "<b>Conclusion.</b> Give an object a <code>[Symbol.iterator]</code> method and <code>for...of</code>, spread and destructuring all work with it.");
        return f;
    },
};

/* ---- 39. One ArrayBuffer, several typed views (topic 29) ---- */
VIZ["typed-array-views"] = {
    title: "One block of bytes, several views",
    legend: [["lg-act", "written now"], ["lg-cmp", "being read"], ["lg-done", "stored"]],
    build() {
        const f = [];
        const step = (line, bytes, marks, seen, note) =>
            f.push({
                stage: codeHTML([line]) + (bytes.length ? cellsHTML(bytes, marks) : "") + panesHTML([
                    { title: "Result", items: seen, empty: "nothing read yet" },
                ]),
                note,
            });
        const i = (text, cls = "is-done") => ({ text, cls });
        step("const buf = new ArrayBuffer(4);", [0, 0, 0, 0], {}, [], "An <code>ArrayBuffer</code> is 4 raw bytes, all zero. You cannot read or write it directly: you need a <b>view</b>.");
        step("const u8 = new Uint8Array(buf);", [0, 0, 0, 0], {}, [i("u8.length = 4")], "<code>Uint8Array</code> treats every byte as one number from 0 to 255. Creating the view copies nothing.");
        step("u8[0] = 255;", [255, 0, 0, 0], { 0: "is-active" }, [i("u8[0] → 255")], "<code>255</code> is the largest value one byte can hold.");
        step("u8[1] = 256;", [255, 0, 0, 0], { 1: "is-active" }, [i("u8[1] → 0", "is-out")], "<code>256</code> does not fit. It wraps around (256 mod 256), so byte 1 holds <code>0</code>.");
        step("new Int8Array(buf)[0];", [255, 0, 0, 0], { 0: "is-cmp" }, [i("-1", "is-cmp")], "Another view reads the <b>same byte</b> as a signed number: the bits of 255 mean <code>-1</code>.");
        step("const u16 = new Uint16Array(buf);", [255, 0, 0, 0], { 0: "is-cmp", 1: "is-cmp" }, [i("u16.length = 2"), i("u16[0] → 255", "is-cmp")], "This view groups bytes in pairs. On most computers the low byte comes first, so <code>u16[0]</code> is <code>255 + 0 × 256</code>.");
        step("u16[1] = 513;", [255, 0, 1, 2], { 2: "is-active", 3: "is-active" }, [i("513 = 1 + 2 × 256")], "One write fills bytes 2 and 3: the low part <code>1</code> goes first, then <code>2</code>.");
        step("u8[2] + ', ' + u8[3];", [255, 0, 1, 2], { 2: "is-cmp", 3: "is-cmp" }, [i("'1, 2'", "is-cmp")], "The byte view sees the change at once, because both views share the memory.");
        step("new DataView(buf).getUint16(2);", [255, 0, 1, 2], { 2: "is-cmp", 3: "is-cmp" }, [i("258", "is-cmp")], "<code>DataView</code> lets you choose the byte order. By default it reads the high byte first: <code>1 × 256 + 2 = 258</code>.");
        step("// same 4 bytes, different meanings", [255, 0, 1, 2], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }, [i("bytes: 255, 0, 1, 2"), i("u16: 255, 513")], "<b>Conclusion.</b> The buffer holds the bytes, and a view decides how to read them. Views share memory, so a write through one is seen by all.");
        return f;
    },
};

/* ---- 40. A global regex remembers where it stopped (topic 30) ---- */
VIZ["regex-lastindex"] = {
    title: "test() on a /g regex: lastIndex carries over",
    legend: [["lg-act", "happening now"], ["lg-done", "match found"], ["lg-out", "no match"]],
    build() {
        const src = [
            "const re = /foo/g;",
            "console.log(re.test('foo'));",
            "console.log(re.test('foo'));",
            "console.log(re.test('foo'));",
        ];
        const f = [];
        const step = (line, last, lastCls, search, out, note) =>
            f.push({
                stage: codeHTML(src, line === null ? {} : { [line]: "is-act" }) + panesHTML([
                    { title: "re.lastIndex", items: [{ text: String(last), cls: lastCls }] },
                    { title: "Search in 'foo'", items: search ? [search] : [], empty: "not searching" },
                    { title: "Console", items: out, empty: "nothing yet" },
                ]),
                note,
            });
        const i = (text, cls = "") => ({ text, cls });
        const t = i("true", "is-done");
        const no = i("false", "is-out");
        step(0, 0, "", null, [], "A regex with the <code>g</code> flag is an object with memory. Its <code>lastIndex</code> says where the next search starts. It is <code>0</code> now.");
        step(1, 0, "is-act", i("start at index 0", "is-act"), [], "First <code>test()</code>. The search starts at index <code>lastIndex = 0</code>.");
        step(1, 3, "is-done", i("'foo' at 0..2", "is-done"), [t], "It finds <code>foo</code>, prints <code>true</code>, and moves <code>lastIndex</code> to <code>3</code>, just after the match.");
        step(2, 3, "is-act", i("start at index 3", "is-act"), [t], "Second <code>test()</code>, on the same text. The search does not start over: it starts at index <code>3</code>.");
        step(2, 3, "is-out", i("nothing left after 3", "is-out"), [t], "Index <code>3</code> is the end of <code>'foo'</code>, so there is nothing left to match.");
        step(2, 0, "is-act", null, [t, no], "It prints <code>false</code>. A failed search also resets <code>lastIndex</code> to <code>0</code>.");
        step(3, 0, "is-act", i("start at index 0", "is-act"), [t, no], "Third <code>test()</code>. The search starts at <code>0</code> again.");
        step(3, 3, "is-done", i("'foo' at 0..2", "is-done"), [t, no, t], "It prints <code>true</code> again. The same call on the same text gives <code>true</code>, <code>false</code>, <code>true</code>.");
        step(null, 0, "is-done", i("/foo/: always starts at 0", "is-done"), [t, t, t], "Fix: write <code>/foo/</code> without <code>g</code>. Then <code>lastIndex</code> stays <code>0</code> and all three calls print <code>true</code>.");
        step(null, 0, "is-done", null, [t, t, t], "<b>Conclusion.</b> Do not use <code>g</code> on a regex that you only <code>test()</code>. To get every match, use <code>matchAll()</code>: it works on its own copy of the regex.");
        return f;
    },
};

/* ---- 41. A date going to JSON and back (topic 31) ---- */
VIZ["json-round-trip"] = {
    title: "JSON.stringify and JSON.parse: a Date there and back",
    legend: [["lg-act", "handled now"], ["lg-done", "finished"], ["lg-out", "removed or wrong type"]],
    build() {
        const src = [
            "const task = { id: 1, secret: 'x', due: new Date(iso) };",
            "const text = JSON.stringify(task, (k, v) =>",
            "  k === 'secret' ? undefined : v);",
            "const back = JSON.parse(text, (k, v) =>",
            "  k === 'due' ? new Date(v) : v);",
        ];
        const f = [];
        const step = (marks, obj, text, back, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "task (object)", items: obj },
                    { title: "text (JSON string)", items: text, empty: "nothing yet" },
                    { title: "back (object)", items: back, empty: "nothing yet" },
                ]),
                note,
            });
        const i = (text, cls = "") => ({ text, cls });
        const obj = (a, b, c) => [i("id: 1", a), i("secret: 'x'", b), i("due: Date", c)];
        const id = i('"id": 1', "is-done");
        const due = i('"due": "2026-12-08T…Z"', "is-done");
        step({ 0: "is-act" }, obj("", "", ""), [], [], "<code>iso</code> is <code>'2026-12-08T12:00:00Z'</code>. The object holds a number, a secret and a real <code>Date</code>. JSON has no date type.");
        step({ 1: "is-act", 2: "is-act" }, obj("is-act", "", ""), [id], [], "<code>stringify</code> visits each property. The replacer returns <code>1</code> for <code>id</code>, so it is written as it is.");
        step({ 1: "is-act", 2: "is-act" }, obj("is-done", "is-out", ""), [id], [], "For <code>secret</code> the replacer returns <code>undefined</code>. The property is left out of the text.");
        step({ 1: "is-act" }, obj("is-done", "is-out", "is-act"), [id], [], "Next is <code>due</code>. A <code>Date</code> has a <code>toJSON()</code> method, and it is called <b>before</b> the replacer.");
        step({ 1: "is-done", 2: "is-done" }, obj("is-done", "is-out", "is-done"), [id, due], [], "So the replacer receives an ISO string, keeps it, and the text is complete. This string is what you store or send.");
        step({ 3: "is-act", 4: "is-act" }, [], [id, due], [i("id: 1", "is-act")], "<code>parse</code> reads the text and calls the reviver for each value. <code>id</code> is returned unchanged.");
        step({ 3: "is-act", 4: "is-act" }, [], [id, due], [i("id: 1", "is-done"), i("due: '2026-12-08T…' (string)", "is-out")], "For <code>due</code> the parser only sees a <b>string</b>. Without a reviver it would stay a string, and <code>due.getTime()</code> would throw.");
        step({ 4: "is-act" }, [], [id, due], [i("id: 1", "is-done"), i("due: Date", "is-act")], "The reviver sees the key <code>due</code> and returns <code>new Date(v)</code>. The value is a <code>Date</code> again.");
        step({ 3: "is-done", 4: "is-done" }, [], [id, due], [i("id: 1", "is-done"), i("due: Date", "is-done")], "Last, the reviver gets the whole object (key <code>''</code>) and returns it. <code>secret</code> is gone for good.");
        step({ 3: "is-done", 4: "is-done" }, [], [id, due], [i("id: 1", "is-done"), i("due: Date", "is-done")], "<b>Conclusion.</b> A date travels as a UTC ISO string. JSON does not turn it back into a <code>Date</code>: your code must do that.");
        return f;
    },
};

/* ---- 42. A callback that is sometimes sync (topic 33) ---- */
VIZ["zalgo-order"] = {
    title: "One function, two different orders",
    legend: [["lg-act", "running now"], ["lg-cmp", "waiting"], ["lg-done", "expected output"], ["lg-out", "surprising output"]],
    build() {
        const src = [
            "function getUser(cb) {",
            "  if (cached) return cb(cached);",
            "  setTimeout(() => cb(cached = 'Asha'), 5);",
            "}",
            "getUser(console.log);",
            "console.log('after');",
        ];
        const fixed = src.slice();
        fixed[1] = "  if (cached) return queueMicrotask(() => cb(cached));";
        const f = [];
        const step = (code, line, cache, queue, out, note) =>
            f.push({
                stage: codeHTML(code, line === null ? {} : { [line]: "is-act" }) + panesHTML([
                    { title: "cached", items: cache ? [{ text: "'Asha'", cls: "is-done" }] : [], empty: "undefined" },
                    { title: "Waiting to run", items: queue, empty: "nothing" },
                    { title: "Console", items: out, empty: "nothing yet" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        const after = i("after", "is-done");
        const asha = i("Asha", "is-done");
        step(src, 4, false, [], [], "<code>getUser</code> uses a cache. The cache is empty, and we make the first call.");
        step(src, 2, false, [i("timer: 5 ms", "is-cmp")], [], "Cache miss: the function only starts a timer and returns. The callback has not run yet.");
        step(src, 5, false, [i("timer: 5 ms", "is-cmp")], [after], "The line after the call runs first and prints <code>after</code>.");
        step(src, 2, true, [], [after, asha], "Later the timer fires, fills the cache and calls <code>cb</code>. Order of the first call: <code>after</code>, then <code>Asha</code>.");
        step(src, 1, true, [], [i("Asha", "is-out")], "Now the same call again (console cleared to compare). Cache hit: <code>cb</code> is called <b>at once</b>, inside <code>getUser</code>, before the call returns.");
        step(src, 5, true, [], [i("Asha", "is-out"), i("after", "is-out")], "Order of the second call: <code>Asha</code>, then <code>after</code>. It is reversed. Code that relied on the first order now breaks.");
        step(fixed, 1, true, [i("microtask: cb", "is-cmp")], [], "Fix line 2 with <code>queueMicrotask</code>. On a hit, the callback is now queued, not called.");
        step(fixed, 5, true, [i("microtask: cb", "is-cmp")], [after], "<code>getUser</code> has returned, so <code>after</code> prints first, the same as on a miss.");
        step(fixed, 1, true, [], [after, asha], "The current code has finished, so the microtask runs and prints <code>Asha</code>.");
        step(fixed, null, true, [], [after, asha], "<b>Conclusion.</b> A callback API must be always asynchronous (or always synchronous). Promises guarantee this: <code>.then()</code> handlers never run at once.");
        return f;
    },
};

/* ---- 43. Values and errors moving down a chain (topic 34) ---- */
VIZ["promise-chain-flow"] = {
    title: "A promise chain, one handler at a time",
    legend: [["lg-act", "running now"], ["lg-cmp", "pending"], ["lg-done", "fulfilled"], ["lg-out", "rejected"]],
    build() {
        const src = [
            "Promise.resolve(1)",
            "  .then((x) => x + 1)",
            "  .then(() => { throw new Error('fail'); })",
            "  .catch((e) => 'recovered:' + e.message)",
            "  .then((v) => console.log('chain:', v));",
        ];
        const f = [];
        const pend = (n) => ({ text: `p${n}: pending`, cls: "is-cmp" });
        const ok = (n, v) => ({ text: `p${n}: ${v}`, cls: "is-done" });
        const bad = (n) => ({ text: `p${n}: Error fail`, cls: "is-out" });
        const step = (marks, chain, running, out, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Promises (line 1 to 5)", items: chain, empty: "none yet" },
                    { title: "Handler running", items: running ? [{ text: running, cls: "is-act" }] : [], empty: "none" },
                    { title: "Console", items: out, empty: "nothing yet" },
                ]),
                note,
            });
        const p0 = ok(0, "1");
        step({ 0: "is-act" }, [p0], "", [], "<code>Promise.resolve(1)</code> makes <code>p0</code>, already fulfilled with <code>1</code>.");
        step({ 1: "is-cmp", 2: "is-cmp", 3: "is-cmp", 4: "is-cmp" }, [p0, pend(1), pend(2), pend(3), pend(4)], "", [], "The whole chain is built at once. Each <code>.then()</code> or <code>.catch()</code> returns a <b>new</b> pending promise. No handler has run yet.");
        step({ 1: "is-act" }, [p0, pend(1), pend(2), pend(3), pend(4)], "x = 1, returns 2", [], "In a microtask, the first handler gets <code>1</code> and returns <code>2</code>.");
        step({ 2: "is-act" }, [p0, ok(1, "2"), pend(2), pend(3), pend(4)], "throws Error('fail')", [], "The returned value fulfills <code>p1</code> with <code>2</code>. That starts the next handler, which throws.");
        step({ 3: "is-act" }, [p0, ok(1, "2"), bad(2), pend(3), pend(4)], "e.message = 'fail'", [], "The throw rejects <code>p2</code>. The chain is now on the error track, and <code>.catch()</code> receives the error.");
        step({ 4: "is-act" }, [p0, ok(1, "2"), bad(2), ok(3, "'recovered:fail'"), pend(4)], "console.log(...)", [], "<code>.catch()</code> returned a normal value, so <code>p3</code> is <b>fulfilled</b>. The chain is back on the value track.");
        step({ 4: "is-done" }, [p0, ok(1, "2"), bad(2), ok(3, "'recovered:fail'"), ok(4, "undefined")], "", [{ text: "chain: recovered:fail", cls: "is-done" }], "The last handler prints and returns nothing, so <code>p4</code> is fulfilled with <code>undefined</code>.");
        step({ 2: "is-out", 3: "is-act" }, [p0, ok(1, "2"), bad(2), ok(3, "'recovered:fail'"), ok(4, "undefined")], "", [{ text: "chain: recovered:fail", cls: "is-done" }], "A <code>.then()</code> placed between lines 3 and 4 would be <b>skipped</b>: its new promise would just be rejected with the same error.");
        step({ 3: "is-done" }, [p0, ok(1, "2"), bad(2), ok(3, "'recovered:fail'"), ok(4, "undefined")], "", [{ text: "chain: recovered:fail", cls: "is-done" }], "<b>Conclusion.</b> Each step's return or throw decides the next promise. An error slides down to the first <code>.catch()</code>, and the chain can carry on after it.");
        return f;
    },
};

/* ---- 44. Layout thrashing: reads and writes in a loop (topic 40) ---- */
VIZ["layout-thrashing"] = {
    title: "Reading layout between writes forces extra work",
    legend: [["lg-act", "happening now"], ["lg-done", "up to date"], ["lg-out", "stale or forced"]],
    options: [
        { value: "mixed", label: "Read and write in the loop" },
        { value: "batched", label: "Read once, then write" },
    ],
    build(option) {
        const mixed = option !== "batched";
        const src = mixed
            ? [
                "for (const card of cards) {          // 3 cards",
                "  const w = list.offsetWidth;        // read",
                "  card.style.width = w + 'px';       // write",
                "}",
            ]
            : [
                "const w = list.offsetWidth;          // read once",
                "for (const card of cards) {          // 3 cards",
                "  card.style.width = w + 'px';       // write",
                "}",
            ];
        const f = [];
        const step = (line, done, clean, count, note, forced = false, extra = []) =>
            f.push({
                stage: codeHTML(src, line === null ? {} : { [line]: "is-act" }) + panesHTML([
                    { title: "Cards", items: [1, 2, 3].map((n) => ({ text: `card ${n}: ${n <= done ? "new width" : "old width"}`, cls: n <= done ? "is-done" : "" })) },
                    { title: "Browser's layout", items: [{ text: clean ? "up to date" : "stale", cls: clean ? "is-done" : "is-out" }] },
                    { title: "Layouts computed", items: [{ text: String(count), cls: forced ? "is-out" : "is-act" }] },
                    ...(mixed ? [] : [{ title: "Saved width w", items: [{ text: line === 0 && !f.length ? "not read yet" : "list width", cls: f.length ? "is-done" : "" }] }]),
                    ...extra,
                ]),
                note,
            });
        if (mixed) {
            step(0, 0, true, 0, "Three cards must get the width of the list. The layout is up to date at the start.");
            step(1, 0, true, 0, "Card 1, read: <code>offsetWidth</code> needs the layout. It is up to date, so the answer is free.");
            step(2, 1, false, 0, "Card 1, write: the new width makes the layout <b>stale</b>. The browser would like to wait until later to redo it.");
            step(1, 1, true, 1, "Card 2, read: it cannot wait. To give a correct number, the browser must compute the layout <b>right now</b>.", true);
            step(2, 2, false, 1, "Card 2, write: the layout that was just computed is stale again.");
            step(1, 2, true, 2, "Card 3, read: a second forced layout, in the middle of your JavaScript.", true);
            step(2, 3, false, 2, "Card 3, write: stale once more.");
            step(null, 3, true, 3, "The code ends. Before painting, the browser computes the layout one more time: <b>3</b> layouts in total.");
            step(null, 3, true, 3, "<b>Conclusion.</b> A read after a write forces a layout. With 1,000 cards this loop costs about 1,000 layouts instead of one.", false,
                [{ title: "With 1,000 cards", items: [{ text: "about 1,000 layouts", cls: "is-out" }] }]);
        } else {
            step(0, 0, true, 0, "The same three cards and the same starting layout, but the read is moved above the loop.");
            step(0, 0, true, 0, "One read of <code>offsetWidth</code>. The layout is up to date, so it costs nothing extra. The value is saved in <code>w</code>.");
            step(2, 1, false, 0, "Card 1, write. The layout is now stale, and nothing asks for it.");
            step(2, 2, false, 0, "Card 2, write. No read in between, so no layout is forced.");
            step(2, 3, false, 0, "Card 3, write. The loop ends with all three changes collected, and the layout is simply marked stale.");
            step(null, 3, true, 1, "Before painting, the browser computes the layout <b>once</b> for all three changes.");
            step(null, 3, true, 1, "<b>Conclusion.</b> Do all reads first, then all writes. The result is the same, with 1 layout here instead of 3.", false,
                [{ title: "With 1,000 cards", items: [{ text: "still 1 layout", cls: "is-done" }] }]);
        }
        return f;
    },
};

/* ---- 45. One test file running (topic 42) ---- */
VIZ["test-run-mock"] = {
    title: "node --test: two tests with a mock",
    legend: [["lg-act", "running now"], ["lg-done", "passed"], ["lg-cmp", "recorded or thrown"]],
    build() {
        const src = [
            "// loadTotal(fetchCart)",
            "const cart = await fetchCart();",
            "if (!cart.length) throw new Error('empty cart');",
            "return total(cart);",
            "// test 1",
            "assert.equal(await loadTotal(fetchCart), 13);",
            "assert.equal(fetchCart.mock.callCount(), 1);",
            "// test 2",
            "await assert.rejects(loadTotal(async () => []), /empty cart/);",
        ];
        const f = [];
        const step = (line, data, checks, results, note) =>
            f.push({
                stage: codeHTML(src, line === null ? {} : { [line]: "is-act" }) + panesHTML([
                    { title: "Values", items: data, empty: "none" },
                    { title: "Assertions", items: checks, empty: "none yet" },
                    { title: "Test report", items: results, empty: "nothing yet" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        const cart = i("cart: 5×2, 1×3", "is-act");
        const a1 = i("total is 13", "is-done");
        const a2 = i("called 1 time", "is-done");
        const t1 = i("pass: adds up price × qty", "is-done");
        const t2 = i("pass: rejects an empty cart", "is-done");
        step(null, [], [], [], "<code>node --test</code> finds <code>price.test.js</code> and runs its two tests. The lines shown are the important ones.");
        step(5, [i("fetchCart: mock, 0 calls", "is-cmp")], [], [], "Test 1 creates <code>fetchCart</code> with <code>mock.fn</code>. It stands in for the network and returns a fixed cart.");
        step(1, [i("fetchCart: mock, 1 call", "is-cmp"), cart], [], [], "<code>loadTotal</code> calls it. No request is sent. The mock records the call and returns two items.");
        step(3, [cart, i("5×2 + 1×3 = 13", "is-act")], [], [], "The cart is not empty, so the function returns the total: <code>13</code>.");
        step(5, [i("result: 13", "is-act")], [a1], [], "The first assertion compares the result with <code>13</code>. They are equal, so the test goes on.");
        step(6, [i("fetchCart: mock, 1 call", "is-cmp")], [a1, a2], [t1], "The mock was called exactly once. Nothing threw, so test 1 passes.");
        step(8, [i("cart: empty", "is-act")], [], [t1], "Test 2 passes in a function that returns an empty cart.");
        step(2, [i("throws 'empty cart'", "is-cmp")], [], [t1], "<code>loadTotal</code> throws. Because it is <code>async</code>, the throw becomes a rejected promise.");
        step(8, [], [i("rejected, matches /empty cart/", "is-done")], [t1, t2], "<code>assert.rejects</code> waits for the rejection and checks the message. An expected error is a <b>pass</b>.");
        step(null, [], [], [t1, t2], "<b>Conclusion.</b> A mock replaces the slow or outside part, so tests are fast and repeatable. Test the normal case and the failing case.");
        return f;
    },
};

/* ---- Case study: the live book search ---- */
VIZ["case-book-search"] = {
    title: "Live search: typing, cancel, cache and timeout",
    legend: [["lg-act", "working now"], ["lg-done", "saved or shown"], ["lg-out", "cancelled or failed"], ["lg-cmp", "waiting"]],
    build() {
        const i = (text, cls = "") => ({ text, cls });
        const f = [];
        const step = (box, timer, request, cache, screen, note) =>
            f.push({
                stage: panesHTML([
                    { title: "Search box", items: box ? [i(box)] : [], empty: "empty" },
                    { title: "Timer", items: timer, empty: "off" },
                    { title: "Request", items: request, empty: "none" },
                    { title: "Cache", items: cache, empty: "empty" },
                    { title: "Screen", items: screen, empty: "nothing" },
                ]),
                note,
            });
        const du = i("du", "is-done"), dune = i("dune", "is-done");
        const list = i("dune book", "is-done");
        step("du", [i("waits for a pause", "is-cmp")], [], [], [], "The user types <code>du</code>. Nothing is sent yet. A timer starts.");
        step("du", [], [i("du: running", "is-act")], [], [], "The user pauses, so the timer ends and the request for <code>du</code> starts.");
        step("dune", [i("waits for a pause", "is-cmp")], [i("du: aborted", "is-out")], [], [], "The user types on. <code>controller.abort()</code> stops <code>du</code> at once, and the timer starts again.");
        step("dune", [], [i("dune: running", "is-act")], [], [], "After the next pause, <code>dune</code> is sent. Only this answer can reach the screen.");
        step("dune", [], [i("dune: 200 OK", "is-done")], [dune], [list], "The answer is good. It goes into the <code>Map</code> and onto the screen.");
        step("dune", [i("waits for a pause", "is-cmp")], [], [dune], [list], "The same text is searched again, for example after a typo and a correction.");
        step("dune", [], [], [dune], [list], "The <code>Map</code> has <code>dune</code>. The saved list is used, with <b>no request</b>.");
        step("bad", [], [i("bad: 500", "is-out")], [dune], [i("Request failed with 500", "is-out")], "A broken query gets status 500. The <code>res.ok</code> check throws, and the cache does not change.");
        step("slow", [], [i("slow: running", "is-act")], [dune], [i("Request failed with 500", "is-out")], "The next query is slow. The request carries a time limit in its signal.");
        step("slow", [], [i("slow: TimeoutError", "is-out")], [dune], [i("too slow, try again", "is-out")], "The limit passes. The signal aborts the request, and the user gets a message.");
        step("", [], [], [dune], [], "The user clears the box. The timer and any request are stopped, and the list is emptied.");
        step("dune", [], [], [dune], [list], "<b>Conclusion.</b> Each key cancels old work. Only good answers are saved, so <code>dune</code> comes back at once.");
        return f;
    },
};

/* ---- question animations, batch 1 ---- */

VIZ["q-1-three-downloads"] = {
    title: "One thread, three waits at the same time",
    legend: [["lg-act", "thread running"], ["lg-cmp", "waiting"], ["lg-done", "finished"], ["lg-idle", "not started"]],
    build() {
        const src = [
            "const wait = (ms) =>",
            "  new Promise((resolve) => setTimeout(resolve, ms));",
            "const start = Date.now();",
            "await Promise.all([wait(50), wait(50), wait(50)]);",
            "console.log(Date.now() - start < 120);",
        ];
        const f = [];
        const w = (n, t, cls) => ({ text: `wait ${n}: ${t}`, cls });
        const step = (marks, thread, runtime, queue, out, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Your one thread", items: thread, empty: "free" },
                    { title: "Runtime (waits)", items: runtime, empty: "nothing" },
                    { title: "Callback queue", items: queue, empty: "empty" },
                    { title: "Console", items: out, empty: "no output yet" },
                ]),
                note,
            });
        const run = (t) => [{ text: t, cls: "is-act" }];
        const all = (t, cls) => [w(1, t, cls), w(2, t, cls), w(3, t, cls)];
        step({}, [], [], [], [], "Three waits of 50 ms stand in for three downloads. JavaScript has only <b>one thread</b> to run your code.");
        step({ 3: "is-act" }, run("call wait(50) #1"), [w(1, "50 ms", "is-cmp")], [], [], "The first <code>wait(50)</code> starts a timer. The <b>runtime</b> does the waiting, so the call returns at once.");
        step({ 3: "is-act" }, run("call wait(50) #2"), [w(1, "50 ms", "is-cmp"), w(2, "50 ms", "is-cmp")], [], [], "The second call starts right away. It does not wait for the first one to finish.");
        step({ 3: "is-act" }, run("call wait(50) #3"), all("50 ms", "is-cmp"), [], [], "The third timer starts. All three waits now run <b>in parallel</b>, outside your thread.");
        step({ 3: "is-cmp" }, [], all("50 ms", "is-cmp"), [], [], "<code>await Promise.all</code> pauses this code. The thread is free to do other work meanwhile.");
        step({ 3: "is-cmp" }, [], [], all("callback", "is-cmp"), [], "After about 50 ms the timers fire. The runtime puts their callbacks in a <b>queue</b>.");
        step({ 3: "is-cmp" }, run("callback #1"), [], [w(2, "callback", "is-cmp"), w(3, "callback", "is-cmp")], [], "The thread takes the first callback and runs it. Only one piece of your JavaScript runs at a time.");
        step({ 3: "is-cmp" }, run("callback #2"), [], [w(3, "callback", "is-cmp")], [], "Then it runs the second callback.");
        step({ 3: "is-cmp" }, run("callback #3"), [], [], [], "Then the third. All three promises are now fulfilled, so <code>Promise.all</code> can fulfill too.");
        step({ 3: "is-done", 4: "is-act" }, run("resume after await"), [], [], [{ text: "true", cls: "is-done" }], "The code resumes. The time passed is under 120 ms, about one wait and not three added up, so it logs <code>true</code>.");
        step({ 3: "is-done", 4: "is-done" }, [], [], [], [{ text: "true", cls: "is-done" }], "<b>Conclusion.</b> Waiting happens in parallel in the runtime. Running your JavaScript does not: one thread takes the callbacks one by one.");
        return f;
    },
};

VIZ["q-2-change-parameter"] = {
    title: "A parameter is a copy of the reference",
    legend: [["lg-act", "line running"], ["lg-cmp", "reference"], ["lg-done", "seen by caller"], ["lg-out", "local only"]],
    build() {
        const src = [
            "function rename(user) {",
            "  user.name = \"Grace\";",
            "  user = { name: \"Zoe\" };",
            "}",
            "",
            "const person = { name: \"Ada\" };",
            "rename(person);",
            "console.log(person.name);",
        ];
        const f = [];
        const step = (marks, names, heap, out, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Names", items: names, empty: "none yet" },
                    { title: "Heap objects", items: heap, empty: "empty" },
                    { title: "Console", items: out, empty: "no output yet" },
                ]),
                note,
            });
        const p = { text: "person → #1", cls: "is-cmp" };
        const u = (n, cls) => ({ text: `user → #${n}`, cls });
        const obj = (n, name, cls) => ({ text: `#${n}  { name: '${name}' }`, cls });
        step({}, [], [], [], "The question: which changes made inside <code>rename</code> can the caller see?");
        step({ 5: "is-act" }, [p], [obj(1, "Ada", "is-act")], [], "Line 6 creates object <code>#1</code>. <code>person</code> holds a <b>reference</b> to it, not the object itself.");
        step({ 6: "is-act" }, [p, u(1, "is-act")], [obj(1, "Ada")], [], "The call copies the reference into <code>user</code>. Two names now lead to the same object.");
        step({ 1: "is-act" }, [p, u(1, "is-act")], [obj(1, "Grace", "is-done")], [], "<code>user.name = \"Grace\"</code> follows the reference and changes <code>#1</code>. <code>person</code> leads there too.");
        step({ 2: "is-act" }, [p, u(1, "is-cmp")], [obj(1, "Grace"), obj(2, "Zoe", "is-act")], [], "Line 3 first builds a new object, <code>#2</code>. Nothing points to it yet.");
        step({ 2: "is-act" }, [p, u(2, "is-out")], [obj(1, "Grace"), obj(2, "Zoe", "is-out")], [], "The assignment only moves the local <code>user</code> to <code>#2</code>. <code>person</code> still leads to <code>#1</code>.");
        step({ 6: "is-done" }, [p], [obj(1, "Grace"), obj(2, "Zoe", "is-out")], [], "The function returns and <code>user</code> is gone. No name leads to <code>#2</code> any more.");
        step({ 7: "is-act" }, [p], [obj(1, "Grace", "is-done")], [{ text: "Grace", cls: "is-done" }], "<code>person.name</code> reads from <code>#1</code>, so it prints <code>Grace</code>, not <code>Zoe</code>.");
        step({ 1: "is-done", 2: "is-out", 7: "is-done" }, [p], [obj(1, "Grace", "is-done")], [{ text: "Grace", cls: "is-done" }], "<b>Conclusion.</b> Changing a property is seen by the caller. Assigning a new value to the parameter is not: it only moves the local name.");
        return f;
    },
};

VIZ["q-3-loop-timers"] = {
    title: "var shares one i, let makes one per turn",
    legend: [["lg-act", "running now"], ["lg-cmp", "timer waiting"], ["lg-done", "printed"], ["lg-out", "surprise"]],
    build() {
        const code = (k) => [
            `for (${k} i = 0; i < 3; i++) {`,
            "  setTimeout(() => console.log(i), 0);",
            "}",
        ];
        const f = [];
        const step = (k, marks, binds, timers, out, note) =>
            f.push({
                stage: codeHTML(code(k), marks) + panesHTML([
                    { title: "Bindings of i", items: binds, empty: "none yet" },
                    { title: "Waiting timers", items: timers, empty: "none" },
                    { title: "Console", items: out, empty: "no output yet" },
                ]),
                note,
            });
        const one = (v, cls) => [{ text: `i = ${v}`, cls }];
        const t = (n, to) => ({ text: `timer ${n} → ${to}`, cls: "is-cmp" });
        const bad = (n) => Array.from({ length: n }, () => ({ text: "3", cls: "is-out" }));
        const each = (n) => Array.from({ length: n }, (_, i) => ({ text: `i${i + 1} = ${i}`, cls: "is-done" }));
        const good = (n) => Array.from({ length: n }, (_, i) => ({ text: String(i), cls: "is-done" }));
        step("var", {}, [], [], [], "First with <code>var</code>. The loop asks for three timers with delay 0.");
        step("var", { 1: "is-act" }, one(0, "is-act"), [t(1, "shared i")], [], "Turn 1: <code>var</code> makes <b>one</b> <code>i</code> for the whole function. Timer 1 keeps a link to it, not a copy of <code>0</code>.");
        step("var", { 1: "is-act" }, one(1, "is-act"), [t(1, "shared i"), t(2, "shared i")], [], "Turn 2: the same <code>i</code> is now <code>1</code>. Timer 2 links to that same binding.");
        step("var", { 1: "is-act" }, one(2, "is-act"), [t(1, "shared i"), t(2, "shared i"), t(3, "shared i")], [], "Turn 3: <code>i</code> is <code>2</code>. Three timers wait, all linked to one <code>i</code>.");
        step("var", { 0: "is-act" }, one(3, "is-out"), [t(1, "shared i"), t(2, "shared i"), t(3, "shared i")], [], "<code>i++</code> makes <code>i</code> equal <code>3</code> and the loop ends. No timer has run yet.");
        step("var", { 1: "is-act", 2: "is-done" }, one(3, "is-out"), [], bad(3), "Now the timers fire. Each one reads the shared <code>i</code>, so the output is <code>3, 3, 3</code>.");
        step("let", { 0: "is-act" }, [], [], [], "Now change <code>var</code> to <code>let</code> and run the loop again.");
        step("let", { 1: "is-act" }, each(1), [t(1, "i1")], [], "Turn 1: <code>let</code> gives this turn its own binding, holding <code>0</code>. Timer 1 links to it.");
        step("let", { 1: "is-act" }, each(2), [t(1, "i1"), t(2, "i2")], [], "Turn 2: a <b>fresh</b> binding holds <code>1</code>. The first one is left untouched.");
        step("let", { 1: "is-act" }, each(3), [t(1, "i1"), t(2, "i2"), t(3, "i3")], [], "Turn 3: a third binding holds <code>2</code>. Each timer has its own.");
        step("let", { 1: "is-done", 2: "is-done" }, each(3), [], good(3), "The timers fire and each reads its own binding: <code>0, 1, 2</code>.");
        step("let", { 0: "is-done" }, each(3), [], good(3), "<b>Conclusion.</b> A closure keeps the binding, not the value. <code>var</code> gives one shared binding; <code>let</code> gives a new one for every turn of the loop.");
        return f;
    },
};

VIZ["q-4-coercion-trace"] = {
    title: "Tracing four surprising comparisons",
    legend: [["lg-act", "converting now"], ["lg-done", "result"], ["lg-out", "special rule"]],
    build() {
        const src = [
            "[] + []",
            "[] == false",
            "null >= 0",
            "null == 0",
        ];
        const f = [];
        const step = (line, steps, results, note, marks) => {
            const m = marks || {};
            for (let i = 0; i < results.length; i++) if (!m[i]) m[i] = "is-done";
            if (!marks && line >= 0) m[line] = "is-act";
            f.push({
                stage: codeHTML(src, m) + panesHTML([
                    { title: "Working", items: steps, empty: "pick a line" },
                    { title: "Results", items: results.map((t) => ({ text: t, cls: "is-done" })), empty: "none yet" },
                ]),
                note,
            });
        };
        const a = (text) => ({ text, cls: "is-act" });
        const x = (text) => ({ text, cls: "is-out" });
        const r1 = "[] + []  →  \"\"", r2 = "[] == false  →  true", r3 = "null >= 0  →  true", r4 = "null == 0  →  false";
        step(-1, [], [], "Four lines, and each one converts its values by a rule before it gives an answer.");
        step(0, [a("[] → \"\"")], [], "An array turns into text by joining its items. An empty array has none, so each <code>[]</code> becomes <code>\"\"</code>.");
        step(0, [{ text: "[] → \"\"" }, a("\"\" + \"\" → \"\"")], [r1], "Joining two empty strings gives an empty string.");
        step(1, [a("false → 0")], [r1], "Next line. With <code>==</code>, the boolean <code>false</code> is converted to the number <code>0</code>.");
        step(1, [{ text: "false → 0" }, a("[] → \"\"")], [r1], "The array is converted to text, which is <code>\"\"</code>.");
        step(1, [{ text: "false → 0" }, { text: "[] → \"\"" }, a("\"\" → 0")], [r1], "A string compared with a number becomes a number: <code>\"\"</code> turns into <code>0</code>.");
        step(1, [a("0 == 0")], [r1, r2], "Now it compares <code>0</code> with <code>0</code>, so <code>[] == false</code> is <code>true</code>.");
        step(2, [a("null → 0")], [r1, r2], "For <code>&gt; &lt; &gt;= &lt;=</code>, <code>null</code> is converted to <code>0</code>.");
        step(2, [a("0 >= 0")], [r1, r2, r3], "<code>0 &gt;= 0</code> holds, so <code>null &gt;= 0</code> is <code>true</code>.");
        step(3, [x("== has its own rule"), x("null: special rule")], [r1, r2, r3], "<code>==</code> does <b>not</b> turn <code>null</code> into <code>0</code>. It has a special rule for <code>null</code>.");
        step(3, [x("0 is not a nullish value")], [r1, r2, r3, r4], "So <code>null == 0</code> is <code>false</code>, although <code>null &gt;= 0</code> was <code>true</code>.");
        step(-1, [a("use ===, convert yourself")], [r1, r2, r3, r4], "<b>Conclusion.</b> Do not memorise the table. Use <code>===</code>, and convert values yourself before you compare them.", {});
        return f;
    },
};

VIZ["q-5-tofixed-rounding"] = {
    title: "Why 1.005 rounds down, and how cents avoid it",
    legend: [["lg-act", "working"], ["lg-done", "safe result"], ["lg-out", "surprise"]],
    build() {
        const float = ["console.log((1.005).toFixed(2));"];
        const money = [
            "const cents = 1999 * 3;",
            "console.log((cents / 100).toFixed(2));",
        ];
        const f = [];
        const step = (src, marks, stored, out, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Number in memory", items: stored, empty: "nothing yet" },
                    { title: "Console", items: out, empty: "no output yet" },
                ]),
                note,
            });
        const t = (text, cls) => ({ text, cls });
        const bad = t("1.00", "is-out"), good = t("59.97", "is-done");
        step(float, {}, [], [], "You might expect <code>(1.005).toFixed(2)</code> to give <code>1.01</code>.");
        step(float, { 0: "is-act" }, [t("you wrote 1.005", "is-act")], [], "You write <code>1.005</code>, and the computer must store it in binary.");
        step(float, { 0: "is-act" }, [t("slightly below 1.005", "is-out")], [], "Binary cannot hold <code>1.005</code> exactly. The stored value is <b>slightly smaller</b>.");
        step(float, { 0: "is-act" }, [t("slightly below 1.005", "is-out"), t("keep 2 decimals", "is-act")], [], "<code>toFixed(2)</code> rounds what is stored, which is just under the halfway point.");
        step(float, { 0: "is-done" }, [t("slightly below 1.005", "is-out")], [bad], "So it rounds <b>down</b> and prints <code>1.00</code>.");
        step(money, { 0: "is-act" }, [t("1999 cents each", "is-act")], [bad], "For money, keep whole cents. A price is stored as the integer <code>1999</code>.");
        step(money, { 0: "is-act" }, [t("cents = 5997", "is-done")], [bad], "<code>1999 * 3</code> is exactly <code>5997</code>. Whole numbers of this size have no rounding error.");
        step(money, { 1: "is-act" }, [t("cents = 5997", "is-done"), t("5997 / 100", "is-act")], [bad], "Divide by <code>100</code> only at the end, when the value is about to be shown.");
        step(money, { 1: "is-done" }, [t("cents = 5997", "is-done")], [bad, good], "<code>toFixed(2)</code> formats it as <code>59.97</code>.");
        step(money, {}, [t("cents = 5997", "is-done")], [good], "<b>Conclusion.</b> Decimals are often stored only approximately. Calculate money in whole cents and format it just for display.");
        return f;
    },
};

VIZ["q-6-leave-loop-early"] = {
    title: "return in forEach skips, find stops",
    legend: [["lg-act", "checking"], ["lg-done", "found"], ["lg-out", "not wanted"], ["lg-cmp", "visited after the match"]],
    build() {
        const arr = [1, 3, 4, 6];
        const each = [
            "[1, 3, 4, 6].forEach((n) => {",
            "  if (n % 2 === 0) return;",
            "});",
        ];
        const find = ["const firstEven =", "  [1, 3, 4, 6].find((n) => n % 2 === 0);"];
        const f = [];
        const step = (src, marks, cells, calls, result, note) =>
            f.push({
                stage: codeHTML(src, marks) + cellsHTML(arr, cells) + panesHTML([
                    { title: "Callback calls", items: [{ text: String(calls) }] },
                    { title: "Result", items: result ? [{ text: result, cls: "is-done" }] : [], empty: "none yet" },
                ]),
                note,
            });
        step(each, {}, {}, 0, "", "We want to stop at the first even number. Try it with <code>forEach</code> and <code>return</code>.");
        step(each, { 1: "is-act" }, { 0: "is-act" }, 1, "", "<code>forEach</code> calls the function for <code>1</code>. It is odd, so nothing happens.");
        step(each, { 1: "is-act" }, { 0: "is-out", 1: "is-act" }, 2, "", "A second, separate call handles <code>3</code>. Also odd.");
        step(each, { 1: "is-act" }, { 0: "is-out", 1: "is-out", 2: "is-act" }, 3, "", "<code>4</code> is even and <code>return</code> runs. It ends <b>only this one call</b>.");
        step(each, { 1: "is-act" }, { 0: "is-out", 1: "is-out", 2: "is-cmp", 3: "is-act" }, 4, "", "<code>forEach</code> carries on and calls the function for <code>6</code>. So <code>return</code> acts like <code>continue</code>.");
        step(each, { 1: "is-out" }, { 0: "is-out", 1: "is-out", 2: "is-cmp", 3: "is-cmp" }, 4, "", "<code>break</code> would not help: inside a callback it is a syntax error. <code>forEach</code> has no early exit.");
        step(find, { 1: "is-act" }, {}, 0, "", "Now use <code>find</code>, which stops at the first item its callback accepts.");
        step(find, { 1: "is-act" }, { 0: "is-act" }, 1, "", "It checks <code>1</code>: the test is false, so it moves on.");
        step(find, { 1: "is-act" }, { 0: "is-out", 1: "is-act" }, 2, "", "It checks <code>3</code>: false again.");
        step(find, { 1: "is-act" }, { 0: "is-out", 1: "is-out", 2: "is-done" }, 3, "", "It checks <code>4</code>: the test is true.");
        step(find, { 0: "is-done", 1: "is-done" }, { 0: "is-out", 1: "is-out", 2: "is-done" }, 3, "firstEven = 4", "<code>find</code> returns <code>4</code> at once. <code>6</code> is never checked.");
        step(find, {}, { 2: "is-done" }, 3, "firstEven = 4", "<b>Conclusion.</b> When you need to leave early, use <code>for...of</code> with <code>break</code>, or <code>find</code>, <code>some</code> or <code>every</code>, not <code>forEach</code>.");
        return f;
    },
};

VIZ["q-7-entries-and-back"] = {
    title: "From array to object, then transform the values",
    legend: [["lg-act", "working on"], ["lg-done", "built"], ["lg-idle", "waiting"]],
    build() {
        const src = [
            "const byId = Object.fromEntries(",
            "  users.map((u) => [u.id, u.name]));",
            "const doubled = Object.fromEntries(",
            "  Object.entries(prices).map(",
            "    ([item, price]) => [item, price * 2]));",
        ];
        const f = [];
        const t = (text, cls = "is-done") => ({ text, cls });
        const step = (marks, input, pairs, result, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Input", items: input, empty: "none" },
                    { title: "[key, value] pairs", items: pairs, empty: "none yet" },
                    { title: "New object", items: result, empty: "none yet" },
                ]),
                note,
            });
        const u1 = "{ id: 7, name: 'Ada' }", u2 = "{ id: 9, name: 'Lin' }";
        const users = (a, b) => [t(u1, a), t(u2, b)];
        const prices = (a, b) => [t("tea: 2", a), t("cake: 5", b)];
        step({}, users("", ""), [], [], "Start with an array of two users. We want an object keyed by <code>id</code>.");
        step({ 1: "is-act" }, users("is-act", ""), [t("[7, 'Ada']", "is-act")], [], "<code>map</code> turns the first user into a pair: the key <code>7</code> and the value <code>'Ada'</code>.");
        step({ 1: "is-act" }, users("", "is-act"), [t("[7, 'Ada']"), t("[9, 'Lin']", "is-act")], [], "The second user becomes <code>[9, 'Lin']</code>.");
        step({ 0: "is-act" }, users("", ""), [t("[7, 'Ada']"), t("[9, 'Lin']")], [t("'7': 'Ada'"), t("'9': 'Lin'")], "<code>Object.fromEntries</code> builds <code>byId</code> from the pairs. The number keys become the strings <code>'7'</code> and <code>'9'</code>.");
        step({ 2: "is-cmp" }, prices("", ""), [], [], "Second job: double every price in <code>prices</code>. An object has no <code>map</code> of its own.");
        step({ 3: "is-act" }, prices("is-act", "is-act"), [t("['tea', 2]", "is-act"), t("['cake', 5]", "is-act")], [], "<code>Object.entries</code> turns the object into an array of pairs. Now array methods work.");
        step({ 4: "is-act" }, prices("is-act", ""), [t("['tea', 4]", "is-act"), t("['cake', 5]", "")], [], "<code>map</code> keeps the key <code>tea</code> and doubles <code>2</code> to <code>4</code>.");
        step({ 4: "is-act" }, prices("", "is-act"), [t("['tea', 4]"), t("['cake', 10]", "is-act")], [], "Then <code>cake</code>: <code>5</code> becomes <code>10</code>.");
        step({ 2: "is-act" }, prices("", ""), [t("['tea', 4]"), t("['cake', 10]")], [t("tea: 4"), t("cake: 10")], "<code>Object.fromEntries</code> turns the pairs back into an object. <code>prices</code> itself is unchanged.");
        step({ 0: "is-done", 2: "is-done", 3: "is-done" }, [], [], [t("byId: two users by id"), t("doubled: { tea: 4, cake: 10 }")], "<b>Conclusion.</b> <code>entries</code> takes an object to pairs and <code>fromEntries</code> brings pairs back, so you can use array methods on objects.");
        return f;
    },
};

VIZ["q-8-chunk-array"] = {
    title: "Chunking an array: step by size, then slice",
    legend: [["lg-act", "current slice"], ["lg-done", "already copied"]],
    build() {
        const src = [
            "function chunk(items, size) {",
            "  const out = [];",
            "  for (let i = 0; i < items.length; i += size)",
            "    out.push(items.slice(i, i + size));",
            "  return out;",
            "}",
        ];
        const items = [1, 2, 3, 4, 5];
        const f = [];
        const step = (marks, done, act, i, out, note) => {
            const cells = {};
            for (let k = 0; k < done; k++) cells[k] = "is-done";
            act.forEach((k) => (cells[k] = "is-act"));
            f.push({
                stage: codeHTML(src, marks) + cellsHTML(items, cells, i === null || i > 4 ? {} : { [i]: "i" }) + panesHTML([
                    { title: "i (size = 2)", items: i === null ? [] : [{ text: `i = ${i}` }], empty: "not set" },
                    { title: "out", items: out.map((t) => ({ text: t, cls: "is-done" })), empty: "[ ]" },
                ]),
                note,
            });
        };
        const a = "[1, 2]", b = "[3, 4]", c = "[5]";
        step({ 1: "is-act" }, 0, [], null, [], "Split <code>[1, 2, 3, 4, 5]</code> into chunks of <code>2</code>. <code>out</code> starts empty.");
        step({ 2: "is-act" }, 0, [], 0, [], "<code>i</code> starts at <code>0</code>. <code>0 &lt; 5</code>, so the loop body runs.");
        step({ 3: "is-act" }, 0, [0, 1], 0, [], "<code>slice(0, 2)</code> copies positions 0 and 1. The end position is not included.");
        step({ 3: "is-done" }, 2, [], 0, [a], "The chunk <code>[1, 2]</code> is pushed into <code>out</code>.");
        step({ 2: "is-act" }, 2, [], 2, [a], "<code>i += size</code> jumps straight to <code>2</code>, the start of the next chunk.");
        step({ 3: "is-act" }, 2, [2, 3], 2, [a], "<code>slice(2, 4)</code> copies <code>3</code> and <code>4</code>.");
        step({ 3: "is-done" }, 4, [], 2, [a, b], "<code>[3, 4]</code> joins <code>out</code>.");
        step({ 2: "is-act" }, 4, [], 4, [a, b], "<code>i</code> becomes <code>4</code>. <code>4 &lt; 5</code>, so there is one more turn.");
        step({ 3: "is-act" }, 4, [4], 4, [a, b], "<code>slice(4, 6)</code> asks past the end. <code>slice</code> stops at the end by itself and copies only <code>5</code>.");
        step({ 3: "is-done" }, 5, [], 4, [a, b, c], "The shorter last chunk <code>[5]</code> is pushed. No special case was needed.");
        step({ 4: "is-act" }, 5, [], 6, [a, b, c], "<code>i</code> becomes <code>6</code>, which is not below <code>5</code>. The loop ends and <code>out</code> is returned.");
        step({ 4: "is-done" }, 5, [], null, [a, b, c], "<b>Conclusion.</b> Move forward by <code>size</code> and take a <code>slice</code> each time. The result is <code>[[1, 2], [3, 4], [5]]</code>.");
        return f;
    },
};

VIZ["q-9-default-each-call"] = {
    title: "A default value is created again on each call",
    legend: [["lg-act", "running now"], ["lg-done", "result"], ["lg-out", "default skipped"]],
    build() {
        const list = [
            "function add(item, list = []) {",
            "  list.push(item);",
            "  return list;",
            "}",
            "console.log(add(1), add(2));",
        ];
        const box = [
            "const box = (w, h = w) => `${w}x${h}`;",
            "console.log(box(3), box(3, 5), box(3, null));",
        ];
        const f = [];
        const step = (code, marks, params, results, note) =>
            f.push({
                stage: codeHTML(code, marks) + panesHTML([
                    { title: "Parameters of this call", items: params, empty: "no call yet" },
                    { title: "Results", items: results.map((t) => ({ text: t, cls: "is-done" })), empty: "none yet" },
                ]),
                note,
            });
        const p = (text, cls = "is-act") => ({ text, cls });
        const r1 = "add(1) → [ 1 ]", r2 = "add(2) → [ 2 ]", r3 = "box(3) → 3x3", r4 = "box(3, 5) → 3x5", r5 = "box(3, null) → 3xnull";
        step(list, {}, [], [], "<code>add</code> has a default of <code>[]</code>. Is that one array for all calls, or a new one each time?");
        step(list, { 0: "is-act", 4: "is-act" }, [p("item = 1"), p("list = new [ ]")], [], "<code>add(1)</code> passes no list, so the default runs now and makes a new empty array.");
        step(list, { 1: "is-act" }, [p("item = 1"), p("list = [ 1 ]")], [], "<code>1</code> is pushed into that array.");
        step(list, { 2: "is-act" }, [p("list = [ 1 ]", "is-done")], [r1], "The call returns <code>[ 1 ]</code>.");
        step(list, { 0: "is-act", 4: "is-act" }, [p("item = 2"), p("list = new [ ]")], [r1], "<code>add(2)</code> also passes no list. The default runs <b>again</b> and makes a second, empty array.");
        step(list, { 1: "is-act", 2: "is-act" }, [p("item = 2"), p("list = [ 2 ]")], [r1, r2], "It returns <code>[ 2 ]</code>, not <code>[ 1, 2 ]</code>. Python would share one default list here; JavaScript does not.");
        step(box, { 0: "is-act" }, [p("w = 3"), p("h = w → 3")], [r1, r2, r3], "A default can use an earlier parameter. In <code>box(3)</code>, <code>h</code> takes the value of <code>w</code>.");
        step(box, { 1: "is-act" }, [p("w = 3"), p("h = 5", "is-out")], [r1, r2, r3, r4], "<code>box(3, 5)</code> passes <code>h</code>, so the default is skipped.");
        step(box, { 1: "is-act" }, [p("w = 3"), p("h = null", "is-out")], [r1, r2, r3, r4, r5], "<code>null</code> counts as a passed value. The default is skipped again and the result is <code>3xnull</code>.");
        step(box, { 1: "is-done" }, [], [r1, r2, r3, r4, r5], "<b>Conclusion.</b> A default is evaluated on every call that needs it, so no list is shared between calls.");
        return f;
    },
};

VIZ["q-10-copy-the-path"] = {
    title: "Copy only the path that changes",
    legend: [["lg-act", "copying now"], ["lg-done", "new object"], ["lg-cmp", "shared"], ["lg-idle", "old"]],
    build() {
        const src = [
            "const next = {",
            "  ...state,",
            "  user: {",
            "    ...state.user,",
            "    address: { ...state.user.address,",
            "      city: \"Oslo\" },",
            "  },",
            "};",
        ];
        const f = [];
        const old = (cls = {}) => [
            { text: "state", cls: cls.s },
            { text: "state.user (Ada)", cls: cls.u },
            { text: "address: Pune", cls: cls.a },
        ];
        const step = (marks, oldCls, next, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Old objects", items: old(oldCls) },
                    { title: "New objects", items: next, empty: "none yet" },
                ]),
                note,
            });
        const n = (text, cls = "is-done") => ({ text, cls });
        step({}, {}, [], "Change the city from <code>Pune</code> to <code>Oslo</code> without touching <code>state</code>. The path is <code>state</code>, <code>user</code>, <code>address</code>.");
        step({ 0: "is-act" }, {}, [n("next { }", "is-act")], "Start a new outer object, <code>next</code>.");
        step({ 1: "is-act" }, { s: "is-cmp" }, [n("next: user, theme", "is-act")], "<code>...state</code> copies the top properties. For now <code>next.user</code> is still the old object, and <code>theme</code> is <code>\"dark\"</code>.");
        step({ 2: "is-act" }, { u: "is-cmp" }, [n("next"), n("next.user { }", "is-act")], "<code>user</code> is on the path, so it gets a new object that replaces the copied reference.");
        step({ 3: "is-act" }, { u: "is-cmp" }, [n("next"), n("next.user (Ada)", "is-act")], "<code>...state.user</code> copies <code>name</code> and the reference to <code>address</code>.");
        step({ 4: "is-act" }, { a: "is-cmp" }, [n("next"), n("next.user (Ada)"), n("address: Pune", "is-act")], "<code>address</code> is on the path too. Its properties are copied into a third new object.");
        step({ 5: "is-act" }, {}, [n("next"), n("next.user (Ada)"), n("address: Oslo", "is-act")], "Only now is <code>city</code> set to <code>\"Oslo\"</code>, on the new address.");
        step({ 7: "is-done" }, { a: "is-cmp" }, [n("next"), n("next.user (Ada)"), n("address: Oslo")], "The old address still says <code>Pune</code>. Logging both cities prints <code>Pune Oslo</code>.");
        step({ 2: "is-done", 3: "is-done" }, { u: "is-cmp" }, [n("next"), n("next.user (Ada)", "is-act"), n("address: Oslo")], "<code>next.user === state.user</code> is <code>false</code>. A library can see at once that <code>user</code> changed.");
        step({}, {}, [n("next"), n("next.user (Ada)"), n("address: Oslo")], "<b>Conclusion.</b> Copy every level on the path to the change and share the rest. The original stays as it was.");
        return f;
    },
};

VIZ["q-11-late-callback"] = {
    title: "Why try / catch misses a timer callback",
    legend: [["lg-act", "on the stack"], ["lg-cmp", "waiting"], ["lg-done", "caught"], ["lg-out", "not caught"]],
    build() {
        const wrong = [
            "try {",
            "  setTimeout(() => {",
            "    throw new Error(\"late\");",
            "  }, 10);",
            "} catch {}",
        ];
        const right = [
            "try {",
            "  await wait(10);",
            "  throw new Error(\"late\");",
            "} catch (err) {",
            "  console.log(\"caught:\", err.message);",
            "}",
        ];
        const f = [];
        const step = (src, marks, stack, waiting, out, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Call stack", items: stack, stack: true, empty: "empty" },
                    { title: "Waiting", items: waiting, empty: "nothing" },
                    { title: "Outcome", items: out, empty: "none yet" },
                ]),
                note,
            });
        const a = (text) => ({ text, cls: "is-act" });
        const w = (text) => ({ text, cls: "is-cmp" });
        step(wrong, { 0: "is-act" }, [a("try block")], [], [], "The wrong version first. The <code>try</code> block starts running.");
        step(wrong, { 1: "is-act", 3: "is-act" }, [a("try block")], [w("timer 10 ms")], [], "<code>setTimeout</code> only <b>registers</b> the callback. Nothing is thrown yet.");
        step(wrong, { 4: "is-done" }, [], [w("timer 10 ms")], [], "The <code>try</code> finishes with no error and leaves the stack. Its <code>catch</code> can no longer help.");
        step(wrong, { 2: "is-act" }, [a("timer callback")], [], [], "10 ms later the callback runs on a fresh stack. No <code>try</code> surrounds it.");
        step(wrong, { 2: "is-out" }, [], [], [{ text: "uncaught: late", cls: "is-out" }], "The <code>throw</code> finds no <code>catch</code>, so the error goes <b>uncaught</b>.");
        step(right, { 0: "is-act" }, [a("try block")], [], [], "Now the fix: turn the timer into a promise with <code>wait</code> and <code>await</code> it.");
        step(right, { 1: "is-cmp" }, [], [w("paused inside try"), w("timer 10 ms")], [], "<code>await</code> pauses the code <b>inside</b> the <code>try</code>. The stack is free while the timer runs.");
        step(right, { 1: "is-act" }, [a("resumed try block")], [], [], "When the timer ends, the same code resumes, still inside its <code>try</code>.");
        step(right, { 2: "is-act" }, [a("resumed try block")], [], [{ text: "Error: late thrown", cls: "is-act" }], "The error is thrown while the <code>try</code> is active.");
        step(right, { 3: "is-act", 4: "is-act" }, [a("catch block")], [], [{ text: "caught: late", cls: "is-done" }], "<code>catch</code> receives it and logs <code>caught: late</code>.");
        step(right, { 4: "is-done" }, [], [], [{ text: "caught: late", cls: "is-done" }], "<b>Conclusion.</b> <code>try</code> only catches errors thrown while it is running. Put it inside the callback, or <code>await</code> a promise inside it.");
        return f;
    },
};

/* ---- question animations, batch 2 ---- */

VIZ["q-12-await-together"] = {
    title: "Waiting one by one vs waiting together",
    legend: [["lg-act", "starts now"], ["lg-cmp", "timer running"], ["lg-done", "finished"]],
    build() {
        const src = [
            "// one by one",
            "await wait(50);",
            "await wait(50);",
            "// together",
            "await Promise.all([",
            "  wait(50), wait(50)]);",
        ];
        const f = [];
        const step = (marks, a, b, total, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Timer 1", items: a, empty: "not created" },
                    { title: "Timer 2", items: b, empty: "not created" },
                    { title: "Time so far", items: total, empty: "0 ms" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        step({}, [], [], [], "Two waits of 50 ms each. The code runs them in two different ways and measures the time of each.");
        step({ 1: "is-act" }, [i("0 → 50 ms", "is-act")], [], [], "One by one: <code>wait(50)</code> creates the first promise, and its timer starts at once.");
        step({ 1: "is-cmp" }, [i("running", "is-cmp")], [], [], "<code>await</code> pauses the function. The second <code>wait(50)</code> has not been called, so timer 2 does not exist yet.");
        step({ 1: "is-done", 2: "is-act" }, [i("done at 50", "is-done")], [i("50 → 100 ms", "is-act")], [i("about 50 ms", "is-cmp")], "Timer 1 ends. Only now is the second timer created, so it starts 50 ms late.");
        step({ 1: "is-done", 2: "is-done" }, [i("done at 50", "is-done")], [i("done at 100", "is-done")], [i("about 100 ms", "is-done")], "The waits added up to about 100 ms, so <code>oneByOne &gt; 95</code> is <b>true</b>.");
        step({ 5: "is-act" }, [i("0 → 50 ms", "is-act")], [i("0 → 50 ms", "is-act")], [], "Together: the clock starts again. Both <code>wait(50)</code> calls run first, so both timers start at time 0.");
        step({ 4: "is-cmp", 5: "is-cmp" }, [i("running", "is-cmp")], [i("running", "is-cmp")], [], "Now <code>await Promise.all</code> pauses until both promises are fulfilled. The two timers run at the same time.");
        step({ 4: "is-done", 5: "is-done" }, [i("done at 50", "is-done")], [i("done at 50", "is-done")], [i("about 50 ms", "is-done")], "Both end at about 50 ms, so <code>together &lt; 90</code> is <b>true</b>. The output is <code>true true</code>.");
        step({ 4: "is-done" }, [i("total = max", "is-done")], [i("not the sum", "is-done")], [i("100 vs 50", "is-done")], "<b>Conclusion.</b> A promise starts its work when it is created, not when awaited. For independent work, create all first, then wait for them together.");
        return f;
    },
};

VIZ["q-13-runs-once"] = {
    title: "Two importers, one run of the module",
    legend: [["lg-act", "running now"], ["lg-cmp", "waiting"], ["lg-done", "evaluated"]],
    build() {
        const W = 320;
        const H = 210;
        const draw = (s, e, extra) => {
            let g = boxHTML(105, 8, 110, 36, "main.js", s.main);
            g += arrowHTML(140, 44, 75, 80, e.ma) + arrowHTML(180, 44, 245, 80, e.mb);
            g += boxHTML(20, 82, 110, 36, "a.js", s.a) + boxHTML(190, 82, 110, 36, "b.js", s.b);
            g += arrowHTML(75, 118, 140, 154, e.ad) + arrowHTML(245, 118, 180, 154, e.bd);
            g += boxHTML(105, 156, 110, 36, "db.js", s.db);
            return svgHTML(W, H, g) + panesHTML([
                { title: "db.js has run", items: [extra.runs] },
                { title: "Shared pool", items: extra.pool, empty: "not created" },
            ]);
        };
        const f = [];
        const step = (s, e, runs, pool, note) => f.push({ stage: draw(s, e, { runs, pool }), note });
        const pool = (text, cls) => [{ text, cls }];
        step({}, {}, "0 times", [], "Two files, <code>a.js</code> and <code>b.js</code>, both import <code>db.js</code>, which creates a database pool.");
        step({ main: "n-act" }, { ma: "e-act", mb: "e-act" }, "0 times", [], "<code>main.js</code> imports both files. Before any body runs, the loader follows all the <code>import</code> lines.");
        step({ main: "n-cmp", a: "n-cmp", b: "n-cmp" }, { ad: "e-act", bd: "e-act" }, "0 times", [], "Both paths lead to the same <code>db.js</code>. The loader keeps only one record for it.");
        step({ main: "n-cmp", a: "n-cmp", b: "n-cmp", db: "n-act" }, {}, { text: "1 time", cls: "is-act" }, pool("pool #1", "is-act"), "<code>db.js</code> runs first, because others depend on it. Its code creates one pool.");
        step({ main: "n-cmp", a: "n-act", b: "n-cmp", db: "n-done" }, { ad: "e-act" }, "1 time", pool("a.js uses #1", "is-act"), "<code>a.js</code> runs next. Its import is linked to that pool.");
        step({ main: "n-cmp", a: "n-done", b: "n-act", db: "n-done" }, { bd: "e-act" }, "1 time", pool("b.js uses #1", "is-act"), "<code>b.js</code> runs. <code>db.js</code> is already evaluated, so it does <b>not</b> run again. <code>b.js</code> gets the same pool.");
        step({ main: "n-act", a: "n-done", b: "n-done", db: "n-done" }, {}, "1 time", pool("one instance", "is-done"), "<code>main.js</code> runs last. Every importer shares one module instance.");
        step({ main: "n-done", a: "n-act", b: "n-done", db: "n-done" }, {}, "1 time", pool("a.js changes it", "is-act"), "If a test run through <code>a.js</code> changes state kept in the module, the change stays there.");
        step({ main: "n-done", a: "n-done", b: "n-act", db: "n-done" }, {}, "1 time", pool("b.js sees it", "is-cmp"), "<code>b.js</code> sees that change too. This is how tests can affect each other.");
        step({ main: "n-done", a: "n-done", b: "n-done", db: "n-done" }, {}, { text: "1 time", cls: "is-done" }, pool("shared by all", "is-done"), "<b>Conclusion.</b> A module runs once, and all importers share it. That suits a database pool, but shared state can leak between tests.");
        return f;
    },
};

VIZ["q-14-delegate-rows"] = {
    title: "Rows added later: move the listener to the parent",
    legend: [["lg-act", "happening now"], ["lg-done", "has a listener"], ["lg-out", "no reaction"], ["lg-idle", "plain"]],
    build() {
        const W = 320;
        const draw = (list, rows) => {
            const h = 70 + rows.length * 46;
            let s = boxHTML(60, 8, 200, 36, list[0], list[1]);
            rows.forEach((r, i) => {
                const y = 62 + i * 46;
                s += boxHTML(90, y, 140, 34, r[0], r[1]);
            });
            return svgHTML(W, h, s);
        };
        const f = [];
        const step = (list, rows, status, note) =>
            f.push({ stage: draw(list, rows) + panesHTML([{ title: "What happens", items: [status] }]), note });
        const ul = (state = "n-idle", label = "#rows") => [label, state];
        const r = (n, state = "n-idle") => [`Row ${n}`, state];
        step(ul(), [r(1), r(2)], "page has 2 rows", "The list <code>#rows</code> has two rows, each with a delete button.");
        step(ul(), [r(1, "n-done"), r(2, "n-done")], "2 listeners added", "The first try adds one click listener to every row that exists at that moment.");
        step(ul(), [r(1, "n-done"), r(2, "n-done"), r(3, "n-act")], "Row 3 is added", "Later a third row is added. The old loop is over, so nothing gives this row a listener.");
        step(ul(), [r(1, "n-done"), r(2, "n-done"), r(3, "n-out")], "click Row 3: nothing", "A click on row 3 finds no listener that does the work. This is the bug.");
        step(ul("n-done", "#rows + listener"), [r(1), r(2), r(3)], "1 listener on parent", "The fix: remove the row listeners and put <b>one</b> listener on the parent <code>#rows</code>.");
        step(ul("n-done", "#rows + listener"), [r(1), r(2), r(3, "n-act")], "click in Row 3", "The user clicks the delete button in row 3. The event starts at the button.");
        step(ul("n-act", "#rows + listener"), [r(1), r(2), r(3, "n-cmp")], "event bubbles up", "The click <b>bubbles</b> up from the button through the row to <code>#rows</code>, where the listener runs.");
        step(ul("n-done", "#rows + listener"), [r(1), r(2), r(3, "n-act")], "button found", "<code>event.target.closest(...)</code> finds the delete button. A click elsewhere gives no button, and the listener returns early.");
        step(ul("n-done", "#rows + listener"), [r(1), r(2)], "Row 3 removed", "<code>button.closest(\"li\").remove()</code> removes the clicked row. The new row worked without its own listener.");
        step(ul("n-done", "#rows + listener"), [r(1, "n-done"), r(2, "n-done")], "old and new rows work", "<b>Conclusion.</b> Delegate: listen on a parent that stays on the page. Clicks bubble to it from old and new rows alike.");
        return f;
    },
};

VIZ["q-15-get-json"] = {
    title: "getJson: every response ends as data or a clear error",
    legend: [["lg-act", "happening now"], ["lg-cmp", "waiting"], ["lg-done", "data"], ["lg-out", "error"]],
    build() {
        const src = [
            "const res = await fetch" + "(url, {",   // text shown on screen, not a call
            "  signal: AbortSignal.timeout(timeout) });",
            "if (!res.ok) throw new Error(...);",
            "return res.status === 204",
            "  ? null : res.json();",
        ];
        const f = [];
        const step = (marks, req, server, out, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Request", items: req, empty: "none" },
                    { title: "Server", items: server, empty: "listening" },
                    { title: "Caller gets", items: out, empty: "nothing yet" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        step({}, [], [], [], "A small local server knows three cases: <code>/ok</code> answers, <code>/slow</code> never answers, and any other path gets status 500.");
        step({ 0: "is-act", 1: "is-act" }, [i("/ok, 5000 ms", "is-act")], [], [], "<code>getJson('/ok')</code> sends the request. The default timeout of 5000 ms starts counting.");
        step({ 2: "is-act" }, [i("/ok", "")], [i("200 {\"ok\":true}", "is-done")], [], "Status 200 arrives. <code>res.ok</code> is true, so no error is thrown.");
        step({ 3: "is-act", 4: "is-act" }, [i("body parsed", "is-done")], [i("done", "is-done")], [i("{ ok: true }", "is-done")], "The status is not 204, so <code>res.json()</code> parses the body. The caller gets <code>{ ok: true }</code>.");
        step({ 0: "is-act" }, [i("/bad", "is-act")], [i("500 oops", "is-out")], [], "Next call: <code>/bad</code>. The server answers 500. <code>fetch</code> still resolves, because an answer did arrive.");
        step({ 2: "is-out" }, [i("res.ok = false", "is-out")], [i("done", "")], [i("HTTP 500 for /bad", "is-out")], "The <code>res.ok</code> check throws. The message names the status and the path.");
        step({ 0: "is-act", 1: "is-act" }, [i("/slow, 50 ms", "is-cmp")], [i("no answer", "is-cmp")], [], "Next call: <code>/slow</code> with a timeout of 50 ms. The server never answers.");
        step({ 1: "is-out" }, [i("aborted", "is-out")], [i("no answer", "")], [i("TimeoutError", "is-out")], "After 50 ms the signal aborts the request. <code>fetch</code> rejects with <code>TimeoutError</code>.");
        step({ 4: "is-out" }, [i("status 200", "")], [i("not JSON text", "is-out")], [i("SyntaxError", "is-out")], "A case the run does not call: a 200 body that is not JSON. <code>res.json()</code> rejects with <code>SyntaxError</code>, so the caller still gets an error.");
        step({ 2: "is-done", 3: "is-done", 4: "is-done" }, [i("timeout", "is-done"), i("status", "is-done"), i("parse", "is-done")], [], [i("data or error", "is-done")], "<b>Conclusion.</b> Put the timeout, status check and parsing in one helper. Every caller then gets data or a clear error.");
        return f;
    },
};

VIZ["q-17-joined-lines"] = {
    title: "A missing semicolon joins two lines",
    legend: [["lg-act", "being read"], ["lg-cmp", "joined"], ["lg-done", "fixed"], ["lg-out", "throws"]],
    build() {
        const src = ["const x = 1", "[1, 2, 3].forEach(console.log)"];
        const fixed = ["const x = 1;", "[1, 2, 3].forEach(console.log)"];
        const f = [];
        const step = (code, marks, reads, note) =>
            f.push({
                stage: codeHTML(code, marks) + panesHTML([{ title: "The engine sees", items: reads, empty: "nothing yet" }]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        step(src, {}, [], "Two lines without semicolons. They look like a constant and then a loop over an array.");
        step(src, { 0: "is-act" }, [i("const x = 1", "is-act")], "The parser reads line 1 and reaches the line break.");
        step(src, { 1: "is-act" }, [i("const x = 1 [ ...", "is-act")], "The next token is <code>[</code>. It can continue <code>1</code> as property access, so no semicolon is inserted.");
        step(src, { 0: "is-cmp", 1: "is-cmp" }, [i("const x = 1[1, 2, 3].forEach(...)", "is-cmp")], "The two lines are now one statement.");
        step(src, { 1: "is-cmp" }, [i("1[3].forEach(...)", "is-cmp")], "Inside the brackets, <code>1, 2, 3</code> is the comma operator, not an array. It gives the last value, <code>3</code>.");
        step(src, { 1: "is-act" }, [i("(no value).forEach(...)", "is-act")], "<code>1[3]</code> reads property <code>3</code> of the number <code>1</code>. There is no such property, so there is no value.");
        step(src, { 0: "is-out", 1: "is-out" }, [i("TypeError", "is-out")], "Calling <code>.forEach</code> on a missing value throws a <code>TypeError</code>. Nothing is logged.");
        step(fixed, { 0: "is-act" }, [i("const x = 1;", "is-done")], "Now add the semicolon after <code>1</code>. The first statement ends there.");
        step(fixed, { 1: "is-act" }, [i("const x = 1;", "is-done"), i("[1, 2, 3].forEach(...);", "is-act")], "Line 2 starts a new statement, so <code>[1, 2, 3]</code> is an array and <code>forEach</code> visits it.");
        step(fixed, { 0: "is-done", 1: "is-done" }, [i("two statements", "is-done")], "<b>Conclusion.</b> A line that starts with <code>[</code> can join the line above. Write semicolons, or let a formatter guard such lines.");
        return f;
    },
};

VIZ["q-18-own-stack"] = {
    title: "Tree walk with your own stack",
    legend: [["lg-act", "popped now"], ["lg-cmp", "waiting on stack"], ["lg-done", "visited"], ["lg-idle", "not reached"]],
    build() {
        const names = ["A", "B", "C", "D"];
        const draw = (states, stack, deepest) => {
            let s = "";
            names.forEach((n, i) => {
                s += boxHTML(10 + i * 80, 10, 56, 34, n, states[i] || "n-idle");
                if (i < 3) s += arrowHTML(66 + i * 80, 27, 89 + i * 80, 27, "e-idle");
            });
            return svgHTML(320, 56, s) + panesHTML([
                { title: "stack (an array)", stack: true, items: stack, empty: "empty" },
                { title: "deepest", items: [deepest] },
            ]);
        };
        const f = [];
        const step = (states, stack, deepest, note) => f.push({ stage: draw(states, stack, deepest), note });
        const e = (text, cls) => ({ text, cls });
        step([], [], "0", "A small version of the example: each node has one child, giving 4 levels. The real code builds 200,000 wraps around <code>{}</code>.");
        step(["n-cmp"], [e("[A, 1]", "is-cmp")], "0", "The walk starts with the root and its depth on the stack: <code>[[root, 1]]</code>.");
        step(["n-act"], [], "1", "<code>pop()</code> takes <code>[A, 1]</code>. <code>deepest</code> becomes 1.");
        step(["n-done", "n-cmp"], [e("[B, 2]", "is-cmp")], "1", "The child of A is pushed with depth 2. No function calls itself.");
        step(["n-done", "n-act"], [], "2", "The loop pops B. <code>deepest</code> becomes 2.");
        step(["n-done", "n-done", "n-cmp"], [e("[C, 3]", "is-cmp")], "2", "The child of B is pushed with depth 3.");
        step(["n-done", "n-done", "n-act"], [], "3", "C is popped, so <code>deepest</code> becomes 3.");
        step(["n-done", "n-done", "n-done", "n-cmp"], [e("[D, 4]", "is-cmp")], "3", "The child of C is pushed with depth 4.");
        step(["n-done", "n-done", "n-done", "n-act"], [], "4", "D is popped and <code>deepest</code> becomes 4. D has no children, so nothing is pushed.");
        step(["n-done", "n-done", "n-done", "n-done"], [], "return 4", "The stack is empty, so the loop ends. For the real tree the same steps return <code>200001</code>.");
        step(["n-done", "n-done", "n-done", "n-done"], [e("lives on the heap", "is-done")], "no overflow", "<b>Conclusion.</b> Keep the pending work in your own array. Its size is limited by memory, not by the call stack.");
        return f;
    },
};

VIZ["q-19-once"] = {
    title: "once(fn): the closure remembers the first call",
    legend: [["lg-act", "running now"], ["lg-cmp", "reads saved value"], ["lg-done", "stored"]],
    build() {
        const src = [
            "return function (...args) {",
            "  if (!called) {",
            "    called = true;",
            "    result = fn.apply(this, args);",
            "  }",
            "  return result;",
            "};",
        ];
        const f = [];
        const step = (marks, called, result, call, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Closure variables", items: [called, result] },
                    { title: "Current call", items: call, empty: "none" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        const no = i("called = false", "");
        const yes = i("called = true", "is-done");
        const empty = i("result: not set", "");
        const saved = i("result = 30", "is-done");
        step({}, no, empty, [], "<code>init = once((x) =&gt; x * 10)</code>. The returned function keeps <code>called</code> and <code>result</code>. Outside code cannot reach them.");
        step({ 0: "is-act" }, no, empty, [i("init(3)", "is-act")], "The first call is <code>init(3)</code>.");
        step({ 1: "is-act" }, no, empty, [i("init(3)", "is-act")], "<code>called</code> is false, so the code goes inside the <code>if</code>.");
        step({ 2: "is-act" }, i("called = true", "is-act"), empty, [i("init(3)", "is-act")], "The flag is set before <code>fn</code> runs.");
        step({ 3: "is-act" }, yes, i("result = 30", "is-act"), [i("fn(3) = 30", "is-act")], "<code>fn</code> runs with 3 and returns 30, which is saved in <code>result</code>.");
        step({ 5: "is-done" }, yes, saved, [i("returns 30", "is-done")], "The first call returns 30.");
        step({ 0: "is-act" }, yes, saved, [i("init(99)", "is-act")], "Now <code>init(99)</code>. It sees the same two variables, still holding their values.");
        step({ 1: "is-cmp" }, i("called = true", "is-cmp"), saved, [i("init(99)", "is-act")], "<code>called</code> is true, so the block is skipped. <code>fn</code> does not run and 99 is ignored.");
        step({ 5: "is-cmp" }, yes, i("result = 30", "is-cmp"), [i("returns 30", "is-done")], "The saved result is returned, so the output is <code>30 30</code>.");
        step({}, yes, saved, [i("fn ran one time", "is-done")], "<b>Conclusion.</b> A closure keeps private state between calls. A flag plus a cached result makes <code>fn</code> run at most once.");
        return f;
    },
};

VIZ["q-20-call-apply-bind"] = {
    title: "call, apply and bind: now or later",
    legend: [["lg-act", "running now"], ["lg-cmp", "stored for later"], ["lg-done", "returned"]],
    build() {
        const src = [
            "function greet(word, mark) {",
            "  return word + ' ' + this.name + mark;",
            "}",
            "greet.call(ada, 'Hi', '!');",
            "greet.apply(ada, ['Hey', '?']);",
            "const later = greet.bind(ada, 'Yo');",
            "later('.');",
            "later.call(bob, '!');",
        ];
        const f = [];
        const step = (marks, self, args, out, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "this", items: self, empty: "not set" },
                    { title: "Arguments", items: args, empty: "none" },
                    { title: "Result", items: out, empty: "nothing yet" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        step({}, [], [], [], "One function and two objects: <code>ada</code> with name Ada, and <code>bob</code> with name Bob. <code>greet</code> needs a <code>this</code>.");
        step({ 3: "is-act" }, [i("ada", "is-act")], [i("'Hi'", "is-act"), i("'!'", "is-act")], [], "<code>call</code> sets <code>this</code> to <code>ada</code> and takes the arguments one by one, separated by commas.");
        step({ 3: "is-done" }, [i("ada", "")], [], [i("Hi Ada!", "is-done")], "The function runs <b>at once</b> and returns its result.");
        step({ 4: "is-act" }, [i("ada", "is-act")], [i("['Hey', '?']", "is-act")], [], "<code>apply</code> also sets <code>this</code>, but takes all arguments in <b>one array</b>.");
        step({ 4: "is-done" }, [i("ada", "")], [], [i("Hey Ada?", "is-done")], "It also runs at once.");
        step({ 5: "is-act" }, [i("ada (locked)", "is-cmp")], [i("'Yo' (saved)", "is-cmp")], [i("new function", "is-cmp")], "<code>bind</code> does <b>not</b> run <code>greet</code>. It returns a new function that keeps <code>this = ada</code> and the first argument.");
        step({ 6: "is-act" }, [i("ada (locked)", "is-cmp")], [i("'Yo' (saved)", "is-cmp"), i("'.'", "is-act")], [], "Calling <code>later('.')</code> adds the second argument to the saved one.");
        step({ 6: "is-done" }, [i("ada (locked)", "is-cmp")], [], [i("Yo Ada.", "is-done")], "Now the original function runs, with <code>this</code> still <code>ada</code>.");
        step({ 7: "is-act" }, [i("bob is ignored", "is-act")], [i("'Yo' (saved)", "is-cmp"), i("'!'", "is-act")], [i("Yo Ada!", "is-done")], "A bound function cannot be re-pointed. <code>call(bob, ...)</code> still uses <code>ada</code>.");
        step({ 3: "is-done", 4: "is-done", 5: "is-cmp" }, [], [i("call: list", "is-done"), i("apply: array", "is-done"), i("bind: later", "is-cmp")], [], "<b>Conclusion.</b> <code>call</code> and <code>apply</code> run the function now and differ only in how arguments are passed. <code>bind</code> returns a function to run later.");
        return f;
    },
};

VIZ["q-21-deep-freeze"] = {
    title: "deepFreeze: freeze every level",
    legend: [["lg-act", "checked now"], ["lg-done", "frozen"], ["lg-out", "write rejected"], ["lg-idle", "can change"]],
    build() {
        const draw = (a, b, c) =>
            svgHTML(320, 190,
                boxHTML(80, 8, 160, 36, "config", a) + arrowHTML(160, 44, 160, 70, "e-idle") +
                boxHTML(80, 72, 160, 36, "db", b) + arrowHTML(160, 108, 160, 134, "e-idle") +
                boxHTML(80, 136, 160, 36, "'localhost'", c));
        const f = [];
        const step = (a, b, c, status, cls, note) =>
            f.push({ stage: draw(a, b, c) + panesHTML([{ title: "Step", items: [{ text: status, cls }] }]), note });
        step("n-idle", "n-idle", "n-idle", "nothing frozen", "", "The data has two objects, <code>config</code> and <code>config.db</code>, and one string.");
        step("n-act", "n-idle", "n-idle", "deepFreeze(config)", "is-act", "<code>config</code> is an object and not yet frozen, so the function goes on.");
        step("n-done", "n-idle", "n-idle", "Object.freeze(config)", "is-done", "<code>config</code> is frozen. This is shallow: the object <code>db</code> inside it can still change.");
        step("n-done", "n-act", "n-idle", "deepFreeze(db)", "is-act", "<code>Object.values(value)</code> gives <code>db</code>, and the function calls itself on it.");
        step("n-done", "n-done", "n-idle", "Object.freeze(db)", "is-done", "<code>db</code> is frozen too.");
        step("n-done", "n-done", "n-act", "deepFreeze('localhost')", "is-act", "The next value is a string. It is not an object, so the function returns it at once.");
        step("n-done", "n-done", "n-done", "all levels safe", "is-done", "Every object is frozen. A second visit to a frozen object would stop early, which also prevents endless loops on circular data.");
        step("n-done", "n-out", "n-done", "db.host = 'evil'", "is-out", "Code now tries <code>config.db.host = \"evil\"</code>. The object <code>db</code> is frozen.");
        step("n-done", "n-done", "n-done", "TypeError localhost", "is-done", "The write throws <code>TypeError</code> (in strict code, such as a module), and the host is still <code>localhost</code>.");
        step("n-done", "n-done", "n-done", "cost: visits all data", "is-cmp", "<b>Conclusion.</b> Freeze every level, not only the top. On large data this costs time, so many teams use it only in development.");
        return f;
    },
};

VIZ["q-22-my-new"] = {
    title: "create(): the four steps of new",
    legend: [["lg-act", "current step"], ["lg-done", "done"], ["lg-cmp", "linked prototype"]],
    build() {
        const src = [
            "const obj = Object.create(",
            "  Constructor.prototype);",
            "const result =",
            "  Constructor.apply(obj, args);",
            "return result !== null &&",
            "  typeof result === \"object\"",
            "  ? result : obj;",
        ];
        const f = [];
        const step = (marks, obj, proto, extra, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "obj", items: obj, empty: "not created" },
                    { title: "Person.prototype", items: [proto] },
                    { title: "result / returned", items: extra, empty: "-" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        const hi = i("hi()", "");
        step({}, [], hi, [], "We call <code>create(Person, \"Ada\")</code>. <code>Person.prototype</code> has the method <code>hi</code>.");
        step({ 0: "is-act" }, [i("{ }", "is-act")], hi, [], "Step 1: <code>Object.create</code> makes a new empty object.");
        step({ 1: "is-act" }, [i("{ }", ""), i("[[Prototype]] →", "is-cmp")], i("hi()", "is-cmp"), [], "Step 2: the same call links that object to <code>Person.prototype</code>.");
        step({ 3: "is-act" }, [i("this = obj", "is-act"), i("[[Prototype]] →", "is-cmp")], hi, [], "Step 3: <code>apply</code> runs <code>Person</code> with <code>this</code> set to the new object.");
        step({ 3: "is-done" }, [i("name: 'Ada'", "is-act"), i("[[Prototype]] →", "is-cmp")], hi, [], "Inside, <code>this.name = name</code> adds the property <code>name</code> to the object.");
        step({ 2: "is-act" }, [i("name: 'Ada'", "")], hi, [i("result: none", "is-act")], "<code>Person</code> has no <code>return</code>, so <code>result</code> holds no object.");
        step({ 4: "is-act", 5: "is-act", 6: "is-act" }, [i("name: 'Ada'", "is-done")], hi, [i("returns obj", "is-done")], "Step 4: since <code>result</code> is not an object, <code>create</code> returns <code>obj</code>. A returned object would win instead.");
        step({}, [i("p.hi()", "is-act")], i("hi() found", "is-done"), [i("Hi, Ada", "is-done")], "<code>p.hi()</code> is not on <code>p</code> itself. It is found on the prototype, with <code>this = p</code>.");
        step({}, [i("p", "is-done")], i("in p's chain", "is-done"), [i("Hi, Ada true", "is-done")], "<code>p instanceof Person</code> is <b>true</b> because <code>Person.prototype</code> is in the chain of <code>p</code>.");
        step({ 0: "is-done", 1: "is-done", 3: "is-done", 6: "is-done" }, [i("1. create", "is-done"), i("2. link", "is-done"), i("3. call", "is-done"), i("4. return", "is-done")], hi, [], "<b>Conclusion.</b> <code>new</code> is four small steps: create an object, link it, call the constructor with it, and return it.");
        return f;
    },
};

VIZ["q-23-private-callback"] = {
    title: "A detached method loses this",
    legend: [["lg-act", "calling now"], ["lg-done", "works"], ["lg-out", "fails"]],
    build() {
        const src = [
            "increment() { return ++this.#n; }",
            "incrementBound = () => ++this.#n;",
            "",
            "run(counter.increment);",
            "run(() => counter.increment());",
            "run(counter.incrementBound);",
        ];
        const f = [];
        const step = (marks, self, n, out, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "this inside", items: self, empty: "no call yet" },
                    { title: "counter.#n", items: [n] },
                    { title: "Printed", items: out, empty: "nothing yet" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        const a = i("TypeError", "is-out");
        const b = i("1", "is-done");
        const c = i("2", "is-done");
        step({}, [], i("0", ""), [], "<code>counter</code> has a private field <code>#n</code> with value 0. <code>run(fn)</code> calls <code>fn()</code> and returns the error name if it throws.");
        step({ 3: "is-act" }, [i("function only", "is-act")], i("0", ""), [], "<code>run(counter.increment)</code> passes just the function. The object <code>counter</code> is not passed with it.");
        step({ 0: "is-out", 3: "is-act" }, [i("none", "is-out")], i("0", ""), [], "<code>fn()</code> is a plain call, with nothing left of a dot. So <code>this</code> is not <code>counter</code>.");
        step({ 0: "is-out", 3: "is-out" }, [i("none", "is-out")], i("0", ""), [a], "Reading <code>this.#n</code> fails, so <code>TypeError</code> is printed. <code>#n</code> stays 0.");
        step({ 4: "is-act" }, [i("counter", "is-act")], i("0", ""), [a], "Fix 1: pass an arrow that calls <code>counter.increment()</code>. Now <code>counter</code> is left of the dot.");
        step({ 0: "is-done", 4: "is-done" }, [i("counter", "is-done")], i("1", "is-act"), [a, b], "<code>#n</code> goes from 0 to 1.");
        step({ 1: "is-act" }, [i("counter (captured)", "is-act")], i("1", ""), [a, b], "Fix 2: <code>incrementBound</code> is an arrow field. It took <code>this</code> from the instance when the instance was built.");
        step({ 1: "is-done", 5: "is-done" }, [i("counter", "is-done")], i("2", "is-act"), [a, b, c], "So it works even when passed alone, and <code>#n</code> becomes 2.");
        step({ 0: "is-cmp", 1: "is-cmp" }, [i("method: shared", "is-cmp"), i("field: per object", "is-cmp")], i("2", ""), [a, b, c], "The trade-off: a normal method is shared by all instances, but an arrow field creates one function for every instance.");
        step({ 4: "is-done", 5: "is-done" }, [i("keep this", "is-done")], i("2", "is-done"), [a, b, c], "<b>Conclusion.</b> When a method is a callback, keep its <code>this</code>: wrap the call in an arrow, or declare the method as an arrow field.");
        return f;
    },
};

/* ---- question animations, batch 3 ---- */

VIZ["q-24-clone-class"] = {
    title: "What structuredClone keeps of a class instance",
    legend: [["lg-act", "working now"], ["lg-done", "copied or kept"], ["lg-out", "lost"], ["lg-idle", "untouched"]],
    build() {
        const src = [
            "const p = new Point(3, 4);",
            "structuredClone(p) instanceof Point",
            "p.clone().length()",
        ];
        const f = [];
        const step = (line, orig, copy, note) =>
            f.push({
                stage: codeHTML(src, line === null ? {} : { [line]: "is-act" }) + panesHTML([
                    { title: "p (original)", items: orig.map(([text, cls]) => ({ text, cls })), empty: "none" },
                    { title: "copy", items: copy.map(([text, cls]) => ({ text, cls })), empty: "none yet" },
                ]),
                note,
            });
        const data = [["x: 3", ""], ["y: 4", ""]];
        const full = data.concat([["prototype: Point", ""]]);
        const got = [["x: 3", "is-done"], ["y: 4", "is-done"]];
        step(0, full, [], "<code>p</code> holds the data <code>x</code> and <code>y</code>. Its methods <code>length</code> and <code>clone</code> live on <code>Point.prototype</code>.");
        step(1, full, [["{ }", "is-act"]], "<code>structuredClone</code> starts a new <b>plain object</b>.");
        step(1, full, [["x: 3", "is-act"]], "It copies the public property <code>x</code>.");
        step(1, full, got, "Then it copies <code>y</code>. All the public data is there.");
        step(1, data.concat([["prototype: Point", "is-act"]]), got.concat([["prototype: Object", "is-out"]]), "The prototype is not copied, so <code>length</code> and <code>clone</code> are gone. Private fields would be lost too.");
        step(1, full, got.concat([["instanceof: false", "is-out"]]), "So <code>instanceof Point</code> gives <code>false</code>.");
        step(2, full, [], "The fix is your own method. <code>p.clone()</code> runs <code>new Point(this.x, this.y)</code>.");
        step(2, full, got.concat([["prototype: Point", "is-done"]]), "The constructor builds a real <code>Point</code>, with the same data and all its methods.");
        step(2, full, got.concat([["length(): 5", "is-done"]]), "<code>length()</code> works on the copy: the square root of 9 + 16 is <code>5</code>.");
        step(null, full, got.concat([["prototype: Point", "is-done"]]), "<b>Conclusion.</b> <code>structuredClone</code> copies data, not the class. Give your class a <code>clone()</code> method when the copy must keep its behaviour.");
        return f;
    },
};
VIZ["q-25-reactive-effect"] = {
    title: "Track on read, rerun on write",
    legend: [["lg-act", "running now"], ["lg-done", "recorded or printed"], ["lg-cmp", "waiting"], ["lg-idle", "no readers"]],
    build() {
        const src = [
            "const state = reactive({",
            "  count: 1, name: 'x' });",
            "effect(() => console.log(",
            "  'count is', state.count));",
            "state.count = 2;",
            "state.name = 'y';",
        ];
        const f = [];
        const step = (marks, count, name, active, readers, out, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "state", items: [`count: ${count}`, `name: '${name}'`] },
                    { title: "activeEffect", items: active ? [{ text: "the logger", cls: "is-act" }] : [], empty: "null" },
                ]) + panesHTML([
                    { title: "readers", items: readers ? [{ text: "count → logger", cls: readers }] : [], empty: "empty" },
                    { title: "Console", items: out.map((text) => ({ text, cls: "is-done" })), empty: "nothing yet" },
                ]),
                note,
            });
        const one = ["count is 1"], two = ["count is 1", "count is 2"];
        step({ 0: "is-act", 1: "is-act" }, 1, "x", false, "", [], "<code>reactive</code> wraps the object in a Proxy. Nobody has read anything yet.");
        step({ 2: "is-act" }, 1, "x", true, "", [], "<code>effect</code> stores the function in <code>activeEffect</code> and then runs it.");
        step({ 3: "is-act" }, 1, "x", true, "is-done", [], "The function reads <code>state.count</code>. The <code>get</code> trap records the active effect as a reader of <code>count</code>.");
        step({ 3: "is-act" }, 1, "x", true, "is-done", one, "The read returns 1 and the function prints <code>count is 1</code>.");
        step({ 2: "is-done", 3: "is-done" }, 1, "x", false, "is-done", one, "The run is over, so <code>activeEffect</code> goes back to <code>null</code>. The list of readers stays.");
        step({ 4: "is-act" }, 2, "x", false, "is-done", one, "Writing <code>count</code> goes through the <code>set</code> trap, which stores 2 first.");
        step({ 4: "is-act" }, 2, "x", false, "is-act", one, "The trap then looks up the readers of <code>count</code> and finds the logger.");
        step({ 3: "is-act", 4: "is-cmp" }, 2, "x", false, "is-done", two, "It runs the logger again, which prints <code>count is 2</code>.");
        step({ 5: "is-act" }, 2, "y", false, "is-done", two, "Writing <code>name</code> also goes through <code>set</code>. No function ever read <code>name</code>, so nothing runs.");
        step({}, 2, "y", false, "is-done", two, "<b>Conclusion.</b> The <code>get</code> trap learns who depends on a key, and the <code>set</code> trap reruns only those. This is the idea behind Vue.");
        return f;
    },
};
VIZ["q-26-lru-cache"] = {
    title: "An LRU cache built on a Map",
    legend: [["lg-act", "being used"], ["lg-done", "newest"], ["lg-out", "evicted"], ["lg-idle", "stored"]],
    build() {
        const f = [];
        const step = (call, items, note) =>
            f.push({
                stage: codeHTML([call], { 0: "is-act" }) + panesHTML([{
                    title: "Map, oldest first (capacity 2)", stack: false,
                    items: items.map(([text, cls]) => ({ text, cls })), empty: "empty",
                }]),
                note,
            });
        step("const cache = new LRU(2);", [], "The cache holds at most 2 items. A Map keeps them in insertion order.");
        step('cache.set("a", 1);', [["a: 1", "is-done"]], "<code>a</code> is stored. It is the only item.");
        step('cache.set("b", 2);', [["a: 1", ""], ["b: 2", "is-done"]], "<code>b</code> goes to the end. Now <code>a</code> is the oldest.");
        step('cache.get("a");', [["a: 1", "is-act"], ["b: 2", ""]], "We read <code>a</code>. It was just used, so it must no longer count as the oldest.");
        step('cache.get("a");  // delete', [["b: 2", ""]], "<code>get</code> saves the value 1 and deletes the key.");
        step('cache.get("a");  // set again', [["b: 2", ""], ["a: 1", "is-done"]], "Setting it again puts <code>a</code> at the end. Now <code>b</code> is the oldest.");
        step('cache.set("c", 3);', [["b: 2", ""], ["a: 1", ""], ["c: 3", "is-done"]], "<code>c</code> is added at the end. The size is now 3, which is more than the capacity of 2.");
        step('cache.set("c", 3);  // evict', [["b: 2", "is-out"], ["a: 1", ""], ["c: 3", ""]], "The first key, <code>keys().next().value</code>, is <code>b</code>: the least recently used.");
        step("cache.keys();  // ['a', 'c']", [["a: 1", ""], ["c: 3", "is-done"]], "<code>b</code> is deleted. The keys are <code>a</code> and <code>c</code>.");
        step("// delete + set = move to end", [["a: 1", "is-done"], ["c: 3", "is-done"]], "<b>Conclusion.</b> Reinsert a key on every use and the first key is always the oldest. Each step is O(1).");
        return f;
    },
};
VIZ["q-27-to-primitive"] = {
    title: "One method answers every conversion",
    legend: [["lg-act", "converting now"], ["lg-done", "result"], ["lg-idle", "not yet"]],
    build() {
        const src = [
            "[Symbol.toPrimitive](hint) {",
            "  return hint === 'string'",
            "    ? `$${(this.cents / 100).toFixed(2)}`",
            "    : this.cents;",
            "}",
        ];
        const f = [];
        const step = (marks, expr, hint, out, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Expression", items: [{ text: expr, cls: "is-act" }] },
                    { title: "hint", items: hint ? [{ text: hint, cls: "is-act" }] : [], empty: "-" },
                    { title: "Printed values", items: out.map((text) => ({ text, cls: "is-done" })), empty: "none yet" },
                ]),
                note,
            });
        const s = "$12.50";
        step({}, "new Money(1250)", "", [], "<code>price</code> is an object holding <code>cents = 1250</code>. An operator needs a primitive value from it.");
        step({ 0: "is-act" }, "`${price}`", "\"string\"", [], "A template literal wants text, so JavaScript calls the method with the hint <code>\"string\"</code>.");
        step({ 2: "is-done" }, "`${price}`", "\"string\"", [s], "The hint is <code>\"string\"</code>, so the cents are formatted as <code>$12.50</code>.");
        step({ 0: "is-act" }, "price * 2", "\"number\"", [s], "Multiplication wants a number. The same method runs with the hint <code>\"number\"</code>.");
        step({ 3: "is-done" }, "1250 * 2", "\"number\"", [s, "2500"], "It returns the raw cents, 1250, and 1250 times 2 is 2500.");
        step({ 0: "is-act" }, "price > new Money(999)", "\"number\"", [s, "2500"], "A comparison converts both objects, each with the hint <code>\"number\"</code>.");
        step({ 3: "is-done" }, "1250 > 999", "\"number\"", [s, "2500", "true"], "The two calls return 1250 and 999, so the comparison is <code>true</code>.");
        step({ 1: "is-done", 2: "is-done", 3: "is-done" }, "all three done", "", [s, "2500", "true"], "<b>Conclusion.</b> Define <code>Symbol.toPrimitive</code> once. The hint tells you whether to give back text or a number.");
        return f;
    },
};
VIZ["q-28-tree-walk"] = {
    title: "yield* walks the tree: left, node, right",
    legend: [["lg-act", "yielding now"], ["lg-cmp", "paused at yield*"], ["lg-done", "already yielded"], ["lg-idle", "not visited"]],
    build() {
        const pos = { 5: [160, 30], 2: [90, 95], 8: [240, 95], 1: [45, 160], 4: [135, 160] };
        const links = [[5, 2], [5, 8], [2, 1], [2, 4]];
        const f = [];
        const step = (states, out, note) => {
            let s = links.map(([p, c]) => `<line x1="${pos[p][0]}" y1="${pos[p][1]}" x2="${pos[c][0]}" y2="${pos[c][1]}" class="e-idle"/>`).join("");
            Object.keys(pos).forEach((v) => { s += nodeHTML(pos[v][0], pos[v][1], v, states[v] || "n-idle"); });
            f.push({ stage: svgHTML(320, 190, s) + panesHTML([{ title: "Values yielded", items: out.length ? [out.join(", ")] : [], empty: "none yet" }]), note });
        };
        const d = "n-done", c = "n-cmp", a = "n-act";
        step({}, [], "<code>[...inOrder(tree)]</code> asks for every value. The rule for each node is: left side, this node, right side.");
        step({ 5: c }, [], "At 5, <code>yield* inOrder(node.left)</code> hands over to the generator for 2. Node 5 waits.");
        step({ 5: c, 2: c }, [], "Node 2 does the same and hands over to node 1. Now two generators are waiting.");
        step({ 5: c, 2: c, 1: a }, [1], "Node 1 has no left child, so it yields <b>1</b>. It has no right child either, so it finishes.");
        step({ 5: c, 2: a, 1: d }, [1, 2], "Control returns to node 2, which yields its own value, <b>2</b>.");
        step({ 5: c, 2: c, 1: d, 4: a }, [1, 2, 4], "Node 2 now delegates to its right child, which yields <b>4</b>.");
        step({ 5: a, 2: d, 1: d, 4: d }, [1, 2, 4, 5], "The whole left side is done, so node 5 resumes and yields <b>5</b>.");
        step({ 5: c, 2: d, 1: d, 4: d, 8: a }, [1, 2, 4, 5, 8], "Last, 5 delegates to the right side, and node 8 yields <b>8</b>.");
        step({ 5: d, 2: d, 1: d, 4: d, 8: d }, [1, 2, 4, 5, 8], "All generators finish. The array is <code>[1, 2, 4, 5, 8]</code>.");
        step({ 4: a, 1: d, 2: d, 5: c }, [1, 2, 4], "A new walk with <code>.find((v) =&gt; v &gt; 2)</code> pulls 1, 2, then 4, and stops there. 5 and 8 are never produced.");
        step({ 4: d }, [4], "<b>Conclusion.</b> <code>yield*</code> makes the code read like the definition of in-order, and values are produced only when asked for.");
        return f;
    },
};
VIZ["q-29-tenths-sum"] = {
    title: "Adding 0.1 ten times",
    legend: [["lg-act", "adding now"], ["lg-done", "exact"], ["lg-out", "rounding error"]],
    build() {
        const f = [];
        const step = (n, floatSum, floatCls, cents, note) =>
            f.push({
                stage: panesHTML([
                    { title: "Numbers added", items: [`${n} of 10`] },
                    { title: "Sum of 0.1", items: [{ text: floatSum, cls: floatCls }] },
                    { title: "Sum in cents", items: [{ text: cents, cls: "is-done" }] },
                ]),
                note,
            });
        step(0, "0", "", "0", "Ten copies of <code>0.1</code>. We add them as floats, and also as whole cents with <code>Math.round(n * 100)</code>.");
        step(1, "0.1", "is-act", "10", "The float <code>0.1</code> is only close to one tenth. In cents it is exactly 10.");
        step(2, "0.2", "is-act", "20", "The second number is added. Both sums look right so far.");
        step(3, "0.30000000000000004", "is-out", "30", "After the third addition the rounding error shows up. The cents stay exact.");
        step(5, "0.5", "is-act", "50", "Two more additions. The float sum prints as 0.5 again, so errors are not always visible.");
        step(7, "0.7", "is-act", "70", "Seven numbers in. The float sum still prints as 0.7.");
        step(8, "0.7999999999999999", "is-out", "80", "The eighth addition rounds downwards, and the sum is now slightly too small.");
        step(10, "0.9999999999999999", "is-out", "100", "After all ten the float sum is <code>0.9999999999999999</code>, not 1.");
        step(10, "0.9999999999999999", "is-out", "100 / 100 = 1", "The cents are whole numbers, so 100 divided by 100 gives exactly <code>1</code>.");
        step(10, "not 1", "is-out", "exactly 1", "<b>Conclusion.</b> Small float errors add up. Sum in whole units, or use <code>Math.sumPrecise</code> (ES2026) after checking support.");
        return f;
    },
};
VIZ["q-30-thousands"] = {
    title: "Where the lookahead allows a comma",
    legend: [["lg-act", "position being tested"], ["lg-done", "comma goes here"], ["lg-out", "rejected"]],
    build() {
        const digits = ["1", "2", "3", "4", "5", "6", "7"];
        const f = [];
        const step = (marks, rest, out, note) =>
            f.push({
                stage: cellsHTML(digits, marks) + codeHTML(["/\\B(?=(\\d{3})+$)/g"], { 0: "is-act" }) + panesHTML([
                    { title: "Digits to the right", items: rest ? [rest] : [], empty: "-" },
                    { title: "Result so far", items: [out] },
                ]),
                note,
            });
        step({}, "", "1234567", "<code>\\B</code> matches a position between two digits. The lookahead accepts it only if the rest splits into groups of exactly three.");
        step({ 1: "is-done" }, "234 567", "1,234567", "Before the 2 there are 6 digits to the right: two groups of three. A comma goes here.");
        step({ 1: "is-done", 2: "is-out" }, "34567 (5)", "1,234567", "Before the 3 there are 5 digits. They do not split into threes, so no comma.");
        step({ 1: "is-done", 3: "is-out" }, "4567 (4)", "1,234567", "Before the 4 there are 4 digits. Rejected again.");
        step({ 1: "is-done", 4: "is-done" }, "567", "1,234,567", "Before the 5 there are exactly 3 digits. The second comma goes here.");
        step({ 1: "is-done", 4: "is-done", 5: "is-out" }, "67 (2)", "1,234,567", "Before the 6 only 2 digits are left. No comma.");
        step({ 1: "is-done", 4: "is-done", 6: "is-out" }, "7 (1)", "1,234,567", "Before the 7 only 1 digit is left. No comma.");
        step({ 1: "is-done", 4: "is-done" }, "", "1,234,567", "The lookahead only looked and consumed nothing. <code>replace</code> just inserted commas, giving <code>1,234,567</code>.");
        step({}, "", "de-DE: 1.234.567", "<b>Conclusion.</b> The regex works, but use <code>Intl.NumberFormat</code> in real code: it knows each country's style, such as <code>1.234.567</code> in Germany.");
        return f;
    },
};
VIZ["q-31-month-overflow"] = {
    title: "31 January plus one month",
    legend: [["lg-act", "changing now"], ["lg-done", "correct"], ["lg-out", "wrong result"]],
    build() {
        const f = [];
        const step = (line, fields, note) =>
            f.push({
                stage: codeHTML([line], { 0: "is-act" }) + panesHTML(fields.map(([title, text, cls]) => ({ title, items: [{ text, cls }] }))),
                note,
            });
        const make = "new Date(Date.UTC(2026, 0, 31))";
        const set = "d.setUTCMonth(1);";
        step(make, [["Month", "January"], ["Day", "31"]], "We start on 31 January 2026. Months count from 0, so January is month 0.");
        step(set, [["Month", "February", "is-act"], ["Day", "31"]], "Only the month is changed to 1, February. The day stays 31.");
        step(set, [["Month", "February"], ["Day", "31 of 28", "is-out"]], "February 2026 has only 28 days, so 31 February does not exist. Date raises no error.");
        step(set, [["Month", "March", "is-act"], ["Day", "31 - 28 = 3", "is-act"]], "The extra 3 days roll over into the next month.");
        step("d.toISOString().slice(0, 10)", [["Printed", "2026-03-03", "is-out"]], "The result is <code>2026-03-03</code>, not a day in February.");
        step("Date.UTC(year, month, 0)", [["Meaning", "day before the 1st"]], "To get the last day of a month, ask for day 0 of the month after it.");
        step("lastDay(2026, 2)", [["Asked", "day 0 of March"], ["Answer", "28", "is-done"]], "Index 2 is March, so day 0 is the last day of February 2026: <b>28</b>.");
        step("lastDay(2028, 2)", [["Asked", "day 0 of March"], ["Answer", "29", "is-done"]], "2028 is a leap year, so the same call gives <b>29</b>.");
        step("// last day of the month", [["2026", "28 Feb", "is-done"], ["2028", "29 Feb", "is-done"]], "<b>Conclusion.</b> <code>Date</code> silently rolls an impossible day forward. Use day 0 for month ends, and build the dates in UTC.");
        return f;
    },
};
VIZ["q-32-print-order"] = {
    title: "Sync, then microtasks, then the timer",
    legend: [["lg-act", "running now"], ["lg-cmp", "queued"], ["lg-done", "printed"]],
    build() {
        const src = [
            "console.log('A');",
            "setTimeout(() => log('timer'), 0);",
            "new Promise(r => { log('B'); r(); })",
            "  .then(() => { log('C');",
            "    queueMicrotask(() => log('D'));",
            "  });",
            "console.log('E');",
        ];
        const f = [];
        const step = (line, micro, task, out, note) =>
            f.push({
                stage: codeHTML(src, line === null ? {} : { [line]: "is-act" }) + panesHTML([
                    { title: "Microtasks", items: micro.map((text) => ({ text, cls: "is-cmp" })) },
                    { title: "Tasks", items: task.map((text) => ({ text, cls: "is-cmp" })) },
                ]) + panesHTML([{ title: "Console", items: out.length ? [{ text: out.join(" "), cls: "is-done" }] : [], empty: "nothing yet" }]),
                note,
            });
        const T = ["timer"];
        step(0, [], [], ["A"], "The script runs top to bottom. <code>A</code> prints at once. (<code>log</code> is short for <code>console.log</code>.)");
        step(1, [], T, ["A"], "<code>setTimeout</code> only queues its callback as a task. It does not run now.");
        step(2, [], T, ["A", "B"], "The promise executor runs at once, so <code>B</code> prints now, and <code>r()</code> resolves the promise.");
        step(3, ["then: C"], T, ["A", "B"], "The promise is already resolved, so the <code>.then</code> callback goes to the microtask queue.");
        step(6, ["then: C"], T, ["A", "B", "E"], "The last synchronous line prints <code>E</code>. The script is now finished.");
        step(3, [], T, ["A", "B", "E", "C"], "Microtasks come before timers. The <code>then</code> callback runs and prints <code>C</code>.");
        step(4, ["D"], T, ["A", "B", "E", "C"], "While running, it adds another microtask, <code>D</code>.");
        step(4, [], T, ["A", "B", "E", "C", "D"], "The microtask queue is emptied completely, including new entries, so <code>D</code> prints now.");
        step(1, [], [], ["A", "B", "E", "C", "D", "timer"], "Only now does the event loop take the next task: <code>timer</code>.");
        step(null, [], [], ["A", "B", "E", "C", "D", "timer"], "<b>Conclusion.</b> First all synchronous code, then every microtask, then the next task such as a timer.");
        return f;
    },
};
VIZ["q-33-promisify"] = {
    title: "promisify turns a callback into a promise",
    legend: [["lg-act", "running now"], ["lg-cmp", "pending"], ["lg-done", "fulfilled"], ["lg-out", "rejected"]],
    build() {
        const src = [
            "return new Promise((resolve, reject) => {",
            "  fn.call(this, ...args, (err, data) =>",
            "    (err ? reject(err) : resolve(data)));",
            "});",
        ];
        const f = [];
        const step = (marks, call, state, cls, out, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Call", items: [call] },
                    { title: "Promise", items: state ? [{ text: state, cls }] : [], empty: "none yet" },
                ]) + panesHTML([{ title: "Console", items: out.map(([text, c]) => ({ text, cls: c })), empty: "nothing yet" }]),
                note,
            });
        const a = "divideAsync(10, 4)", b = "divideAsync(1, 0)", r = [["2.5", "is-done"]];
        step({}, "promisify(divide)", "", "", [], "<code>promisify</code> returns a new function, <code>divideAsync</code>. Nothing has run yet.");
        step({ 0: "is-act" }, a, "pending", "is-cmp", [], "Calling it creates a promise that is still pending.");
        step({ 1: "is-act" }, a, "pending", "is-cmp", [], "<code>divide</code> is called with 10, 4 and an extra last argument: our own callback. <code>this</code> is passed on.");
        step({ 1: "is-cmp" }, "timer: 1 ms", "pending", "is-cmp", [], "<code>divide</code> only starts a timer. <code>await</code> waits for the promise to settle.");
        step({ 2: "is-act" }, "cb(null, 2.5)", "fulfilled: 2.5", "is-done", [], "The timer fires. There is no error, so the callback calls <code>resolve(2.5)</code>.");
        step({}, a, "fulfilled: 2.5", "is-done", r, "<code>await</code> gets the value and <code>2.5</code> is printed.");
        step({ 1: "is-act" }, b, "pending", "is-cmp", r, "The second call makes a new promise and calls <code>divide(1, 0, callback)</code>.");
        step({ 2: "is-act" }, "cb(Error)", "rejected", "is-out", r, "<code>b</code> is 0, so the callback receives an error and calls <code>reject(err)</code>.");
        step({}, ".catch(...)", "rejected", "is-out", [["2.5", "is-done"], ["divide by zero", "is-out"]], "<code>.catch</code> handles the rejection and prints the error message.");
        step({ 2: "is-done" }, "both calls done", "", "", [["2.5", "is-done"], ["divide by zero", "is-out"]], "<b>Conclusion.</b> Wrap the call in a promise and supply the callback yourself: <code>err</code> rejects, otherwise <code>data</code> resolves.");
        return f;
    },
};
VIZ["q-34-promise-all"] = {
    title: "Promise.all keeps one slot per input",
    legend: [["lg-act", "settling now"], ["lg-cmp", "open"], ["lg-done", "filled"], ["lg-out", "rejected"]],
    build() {
        const f = [];
        const step = (slots, open, state, cls, note, inputs = ["slow: 20 ms", "plain", "fast: 1 ms"]) =>
            f.push({
                stage: panesHTML([
                    { title: "Inputs", items: inputs },
                    { title: "results", items: slots.map(([text, c], i) => ({ text: `${i}: ${text}`, cls: c })), empty: "[ ]" },
                ]) + panesHTML([
                    { title: "open", items: [String(open)] },
                    { title: "Promise", items: [{ text: state, cls }] },
                ]),
                note,
            });
        const e = ["-", "is-cmp"], slow = ["slow", "is-done"], plain = ["plain", "is-done"], fast = ["fast", "is-done"];
        const p = "pending", c = "is-cmp";
        step([e, e, e], 3, p, c, "Three inputs give three empty result slots, and <code>open</code> starts at 3.");
        step([e, e, e], 3, p, c, "Each input goes through <code>Promise.resolve</code>, so the plain string can use <code>.then</code> too.", ["slow: waiting", "plain: ready", "fast: waiting"]);
        step([e, ["plain", "is-act"], e], 2, p, c, "<code>plain</code> is ready first. It goes into slot 1, its own position, and <code>open</code> drops to 2.");
        step([e, plain, ["fast", "is-act"]], 1, p, c, "After 1 ms <code>fast</code> fulfils. It fills slot 2, and <code>open</code> is 1.");
        step([["slow", "is-act"], plain, fast], 0, p, c, "After 20 ms <code>slow</code> arrives and fills slot 0. <code>open</code> reaches 0.");
        step([slow, plain, fast], 0, "fulfilled", "is-done", "The outer promise resolves with <code>['slow', 'plain', 'fast']</code>: input order, not finishing order.");
        step([], 0, "fulfilled: []", "is-done", "An empty list has nothing to wait for, so it must resolve at once. Without that check it would stay pending forever.", ["(empty list)"]);
        step([e, e], 2, p, c, "A new call: one value that takes 5 ms, and one promise that is already rejected.", ["1: 5 ms", "Error: no"]);
        step([e, e], 2, "rejected: no", "is-out", "The first rejection calls <code>reject</code> at once. <code>Promise.all</code> does not wait for the other input.", ["1: 5 ms", "Error: no"]);
        step([slow, plain, fast], 0, "fulfilled", "is-done", "<b>Conclusion.</b> Store by index, count what is still open, resolve the empty list at once and reject on the first error.");
        return f;
    },
};

/* ---- question animations, batch 4 ---- */

VIZ["q-35-early-rejection"] = {
    title: "The second request fails while you await the first",
    legend: [["lg-act", "happening now"], ["lg-cmp", "waiting"], ["lg-done", "handled / done"], ["lg-out", "rejected / unhandled"]],
    build() {
        const risky = ["const a = slow();", "const b = failsFast();", "await a;", "await b;"];
        const safe = ["const results = await", "  Promise.allSettled([", "    slow(), failsFast()]);"];
        const f = [];
        const step = (src, marks, a, b, proc, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "slow()", items: a, empty: "not started" },
                    { title: "failsFast()", items: b, empty: "not started" },
                    { title: "Node.js process", items: proc, empty: "running" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        step(risky, {}, [], [], [], "The risky version: two requests are started, then awaited one after the other. <code>slow</code> takes 20 ms. <code>failsFast</code> throws at once.");
        step(risky, { 0: "is-act" }, [i("pending (20 ms)", "is-cmp")], [], [], "<code>slow()</code> starts and returns a pending promise.");
        step(risky, { 1: "is-act" }, [i("pending (20 ms)", "is-cmp")], [i("rejected", "is-out"), i("no handler", "is-out")], [], "<code>failsFast()</code> returns a promise that is already rejected with <code>early failure</code>. Nothing handles it yet.");
        step(risky, { 2: "is-act" }, [i("has a handler", "is-done"), i("pending", "is-cmp")], [i("rejected", "is-out"), i("no handler", "is-out")], [], "<code>await a</code> pauses the code. Only <code>a</code> has a handler now. The line <code>await b</code> has not run.");
        step(risky, { 2: "is-cmp", 3: "is-out" }, [i("still pending", "is-cmp")], [i("unhandled rejection", "is-out")], [i("process ends", "is-out")], "Node.js sees a rejection that nobody handles and ends the process. This happens long before the 20 ms are over.");
        step(safe, {}, [], [], [], "The fix: hand both promises to <code>Promise.allSettled</code> (or <code>Promise.all</code>) right away.");
        step(safe, { 2: "is-act" }, [i("pending (20 ms)", "is-cmp")], [i("rejected", "is-out")], [], "Both functions are called, one right after the other. The second promise is rejected as before.");
        step(safe, { 1: "is-act" }, [i("has a handler", "is-done"), i("pending", "is-cmp")], [i("has a handler", "is-done"), i("rejected", "is-out")], [i("keeps running", "is-done")], "<code>allSettled</code> attaches a handler to <b>both</b> promises at once. The early rejection is now handled.");
        step(safe, { 0: "is-cmp" }, [i("fulfilled: ok", "is-done")], [i("rejected", "is-out"), i("kept in results", "is-done")], [i("keeps running", "is-done")], "After 20 ms <code>slow</code> fulfils with <code>ok</code>. Both are settled, so the <code>await</code> continues.");
        step(safe, { 0: "is-done", 1: "is-done", 2: "is-done" }, [i("'ok'", "is-done")], [i("'early failure'", "is-done")], [i("no crash", "is-done")], "Mapping <code>r.value ?? r.reason.message</code> gives <code>[ 'ok', 'early failure' ]</code>.");
        step(safe, {}, [i("handled", "is-done")], [i("handled", "is-done")], [i("no crash", "is-done")], "<b>Conclusion.</b> Attach handlers as soon as you start the work. Do not leave a promise unwatched while you await another one.");
        return f;
    },
};
VIZ["q-36-pool-of-workers"] = {
    title: "mapLimit: 5 jobs, at most 2 at once",
    legend: [["lg-act", "running"], ["lg-cmp", "waiting"], ["lg-done", "finished"], ["lg-idle", "not used"]],
    build() {
        const f = [];
        const step = (marks, next, a, b, res, running, note) =>
            f.push({
                stage: cellsHTML([1, 2, 3, 4, 5], marks) + panesHTML([
                    { title: "Worker A", items: [a], empty: "" },
                    { title: "Worker B", items: [b], empty: "" },
                    { title: `next = ${next}, running = ${running}`, items: [`[${res.join(", ")}]`] },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        const off = i("not started", ""), end = i("loop ended", "is-done");
        const run = (n) => i(`fn(${n}) running`, "is-act");
        const all = { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" };
        step({}, 0, off, off, ["_", "_", "_", "_", "_"], 0, "Five items and <code>limit = 2</code>. Two workers share one counter, <code>next</code>.");
        step({ 0: "is-act" }, 1, run(1), off, ["_", "_", "_", "_", "_"], 1, "Worker A takes index <code>0</code> with <code>next++</code>, then pauses at <code>await fn(1)</code>.");
        step({ 0: "is-act", 1: "is-act" }, 2, run(1), run(2), ["_", "_", "_", "_", "_"], 2, "Worker B takes index <code>1</code>. Now 2 jobs run, so <code>peak</code> is 2. Items 3, 4 and 5 wait.");
        step({ 0: "is-done", 1: "is-act" }, 2, i("got 10", "is-done"), run(2), [10, "_", "_", "_", "_"], 1, "After about 5 ms <code>fn(1)</code> ends. A stores <code>10</code> at index 0.");
        step({ 0: "is-done", 1: "is-act", 2: "is-act" }, 3, run(3), run(2), [10, "_", "_", "_", "_"], 2, "A loops again and takes index <code>2</code>. No new worker is needed.");
        step({ 0: "is-done", 1: "is-done", 2: "is-act", 3: "is-act" }, 4, run(3), run(4), [10, 20, "_", "_", "_"], 2, "B stores <code>20</code> and takes index <code>3</code>. Two workers can never get the same index.");
        step({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-act", 4: "is-act" }, 5, run(5), run(4), [10, 20, 30, "_", "_"], 2, "A stores <code>30</code> and takes the last index, <code>4</code>.");
        step({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-act" }, 5, run(5), end, [10, 20, 30, 40, "_"], 1, "B stores <code>40</code>. <code>next</code> is 5, which is not below <code>items.length</code>, so B stops.");
        step(all, 5, end, end, [10, 20, 30, 40, 50], 0, "A stores <code>50</code> and stops too. <code>Promise.all</code> resolves and <code>mapLimit</code> returns the results in input order.");
        step({}, 5, end, end, [10, 20, 30, 40, 50], 0, "<b>Conclusion.</b> Start <code>limit</code> workers that pull from one list. At most <code>limit</code> jobs run at once, here a peak of 2.");
        return f;
    },
};
VIZ["q-37-request-ids"] = {
    title: "Matching Worker answers to requests by id",
    legend: [["lg-act", "happening now"], ["lg-cmp", "waiting"], ["lg-done", "resolved"]],
    build() {
        const f = [];
        const step = (main, pending, wire, worker, note) =>
            f.push({
                stage: panesHTML([
                    { title: "Caller", items: main, empty: "no calls yet" },
                    { title: "#pending Map", items: pending, empty: "empty" },
                    { title: "Messages", items: wire, empty: "none" },
                    { title: "Worker side", items: worker, empty: "waiting" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        const w1 = i("call(1) waits", "is-cmp"), w2 = i("call(21) waits", "is-cmp");
        const p1 = i("1 → resolve", "is-cmp"), p2 = i("2 → resolve", "is-cmp");
        step([], [], [], [], "<code>postMessage</code> has no built-in replies, so the client keeps a <code>Map</code> from id to <code>resolve</code>. A <code>MessageChannel</code> stands in for a Worker.");
        step([i("call(1) waits", "is-act")], [i("1 → resolve", "is-act")], [], [], "<code>call(1)</code> takes id <code>1</code> and stores its <code>resolve</code> function under that id.");
        step([w1], [p1], [i("{id:1, value:1} →", "is-act")], [], "It posts the value together with the id.");
        step([w1, i("call(21) waits", "is-act")], [p1, i("2 → resolve", "is-act")], [i("{id:1, value:1} →", "is-cmp")], [], "<code>call(21)</code> gets id <code>2</code>. Now two requests are open at the same time.");
        step([w1, w2], [p1, p2], [i("{id:1, value:1} →", "is-cmp"), i("{id:2, value:21} →", "is-act")], [], "The second request is posted. <code>Promise.all</code> waits for both promises.");
        step([w1, w2], [p1, p2], [i("← {id:1, result:2}", "is-act"), i("{id:2, value:21} →", "is-cmp")], [i("1 × 2 = 2", "is-done")], "The other side doubles the value and sends the <b>same id</b> back with the result.");
        step([i("call(1) = 2", "is-done"), w2], [p2], [i("{id:2, value:21} →", "is-cmp")], [i("waiting", "")], "<code>onmessage</code> looks up id <code>1</code>, calls its <code>resolve</code> with <code>2</code>, and deletes the entry.");
        step([i("call(1) = 2", "is-done"), w2], [p2], [i("← {id:2, result:42}", "is-act")], [i("21 × 2 = 42", "is-done")], "The second request is handled the same way. Its answer carries id <code>2</code>.");
        step([i("call(1) = 2", "is-done"), i("call(21) = 42", "is-done")], [], [], [], "Id <code>2</code> resolves with <code>42</code>. The <code>Map</code> is empty again, and the result is <code>[ 2, 42 ]</code>.");
        step([i("[ 2, 42 ]", "is-done")], [i("nothing left", "is-done")], [i("port1 closed", "is-done")], [], "<b>Conclusion.</b> Send an id with each request and echo it in the answer. Each reply then finds its own promise, in whatever order it arrives.");
        return f;
    },
};
VIZ["q-38-live-binding"] = {
    title: "A live binding: the importer sees the exporter's variable",
    legend: [["lg-act", "line running"], ["lg-done", "value seen"], ["lg-out", "refused"]],
    build() {
        const src = [
            "const counter = await import(url);",
            "console.log(counter.count);  // 0",
            "counter.add();",
            "console.log(counter.count);  // 1",
            "try { counter.count = 5; }",
            "catch (err) {",
            "  console.log(err.name);     // TypeError",
            "}",
        ];
        const f = [];
        const step = (marks, mod, view, out, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Module variable", items: mod, empty: "not loaded" },
                    { title: "counter (view)", items: view, empty: "not yet" },
                    { title: "Console", items: out, empty: "no output" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        const v = (n, cls) => [i(`count = ${n}`, cls)];
        const see = (n, cls) => [i(`count → ${n}`, cls), i("add", "")];
        step({}, [], [], [], "The module is built from text. It exports <code>let count = 0</code> and a function <code>add</code> that runs <code>count++</code>.");
        step({ 0: "is-act" }, v(0, "is-act"), see(0, "is-act"), [], "<code>import()</code> loads it. <code>counter</code> holds no copy of <code>count</code>. It is a read-only view of the module's variable.");
        step({ 1: "is-act" }, v(0), see(0, "is-done"), [i("0", "is-done")], "Reading <code>counter.count</code> looks at the variable and finds <code>0</code>.");
        step({ 2: "is-act" }, v(0, "is-act"), [i("count → 0", ""), i("add", "is-act")], [i("0")], "<code>counter.add()</code> calls the function inside the module.");
        step({ 2: "is-done" }, v(1, "is-act"), see(1, "is-act"), [i("0")], "<code>count++</code> changes the module variable to <code>1</code>. The view follows at once.");
        step({ 3: "is-act" }, v(1), see(1, "is-done"), [i("0"), i("1", "is-done")], "The same expression now prints <code>1</code>. A copy would still show 0.");
        step({ 4: "is-act" }, v(1), [i("count = 5 ?", "is-act"), i("add", "")], [i("0"), i("1")], "Now the importer tries to write: <code>counter.count = 5</code>.");
        step({ 4: "is-out" }, v(1, "is-done"), [i("write refused", "is-out"), i("add", "")], [i("0"), i("1")], "The view is read-only, so the assignment throws. The module variable stays <code>1</code>.");
        step({ 6: "is-act" }, v(1), see(1), [i("0"), i("1"), i("TypeError", "is-out")], "<code>catch</code> prints the error name, <code>TypeError</code>.");
        step({}, v(1, "is-done"), see(1, "is-done"), [i("0"), i("1"), i("TypeError")], "<b>Conclusion.</b> An import is a live, read-only binding. Only the exporting module can change the value, and importers see each change.");
        return f;
    },
};
VIZ["q-39-two-cache-fixes"] = {
    title: "Two caches that do not grow forever",
    legend: [["lg-act", "new in this step"], ["lg-cmp", "kept"], ["lg-done", "released / fixed"], ["lg-out", "leaks / over limit"]],
    build() {
        const f = [];
        const step = (titles, cols, note) =>
            f.push({ stage: panesHTML(titles.map((title, k) => ({ title, items: cols[k], empty: "empty" }))), note });
        const i = (text, cls) => ({ text, cls });
        const leak = ["Users in use", "cache (Map)"], weak = ["Variable", "permissions (WeakMap)"], lim = ["recent (Map), max 2", "Removed"];
        step(leak, [[i("none", "")], [i("user 1 → data", "is-out"), i("user 2 → data", "is-out")]], "The leak: a <code>Map</code> with user objects as keys. The users are gone elsewhere, but the <code>Map</code> still holds every one.");
        step(weak, [[i("user → { id: 1 }", "is-act")], []], "Fix 1, when an entry belongs to an object: use a <code>WeakMap</code>.");
        step(weak, [[i("user → { id: 1 }", "is-cmp")], [i("user → ['read']", "is-act")]], "The first <code>getPermissions(user)</code> finds nothing, so it stores <code>['read']</code> and returns it.");
        step(weak, [[i("user → { id: 1 }", "is-cmp")], [i("user → ['read']", "is-done")]], "The second call returns the same array, so the comparison prints <code>true</code>.");
        step(weak, [[i("user dropped", "is-done")], [i("entry can go", "is-done")]], "If nothing else refers to the user object, the collector may free it, and the entry goes with it.");
        step(lim, [[], []], "Fix 2, when keys are strings: a <code>WeakMap</code> cannot use them. Keep a <code>Map</code> and set a maximum size, here <code>2</code>.");
        step(lim, [[i("'a' → 1", "is-act")], []], "<code>remember('a', 1)</code> adds the first entry. Size 1 is within the limit.");
        step(lim, [[i("'a' → 1", "is-cmp"), i("'b' → 1", "is-act")], []], "<code>remember('b', 1)</code> makes the size 2. That is still allowed.");
        step(lim, [[i("'a' → 1", "is-out"), i("'b' → 1", "is-cmp"), i("'c' → 1", "is-act")], []], "<code>remember('c', 1)</code> makes the size 3, which is over the limit. A <code>Map</code> keeps insertion order, so <code>'a'</code> is the oldest.");
        step(lim, [[i("'b' → 1", "is-cmp"), i("'c' → 1", "is-cmp")], [i("'a'", "is-done")]], "<code>recent.keys().next().value</code> is <code>'a'</code>, and it is deleted. The keys are now <code>[ 'b', 'c' ]</code>.");
        step(["Object keys", "String keys"], [[i("WeakMap", "is-done")], [i("size limit", "is-done")]], "<b>Conclusion.</b> Give every cache a way to lose entries: a <code>WeakMap</code> for data tied to an object, a size limit for string keys.");
        return f;
    },
};
VIZ["q-40-sentinel-scroll"] = {
    title: "Infinite list: watching a sentinel element",
    legend: [["lg-act", "happening now"], ["lg-cmp", "waiting"], ["lg-done", "loaded"], ["lg-idle", "quiet"]],
    build() {
        const f = [];
        const step = (list, obs, state, note) =>
            f.push({
                stage: panesHTML([
                    { title: "Page, top to bottom", items: list, stack: false },
                    { title: "Observer", items: obs, empty: "silent" },
                    { title: "Variables", items: state },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        const vars = (p, l, cls) => [i(`page = ${p}`, cls), i(`loading = ${l}`, cls)];
        const end = (where, cls) => i(`#end-of-list: ${where}`, cls);
        const p1 = i("items of page 1", "is-done"), p2 = i("items of page 2", "is-done");
        step([i("list", ""), end("far below", "")], [i("observing", "is-cmp")], vars(1, false), "An empty sentinel sits at the end of the list. The observer watches it with a <code>rootMargin</code> of <code>300px</code>.");
        step([i("list", ""), end("within 300px", "is-act")], [i("isIntersecting: true", "is-act")], vars(1, false), "The user scrolls near the end. The sentinel enters the margin, so the observer reports it before it is visible.");
        step([i("list", ""), end("within 300px", "is-cmp")], [], vars(2, true, "is-act"), "The callback sets <code>loading = true</code> and calls <code>loadPage(1)</code>. <code>page++</code> raises <code>page</code> to 2.");
        step([i("list", ""), p1, end("below margin", "")], [], vars(2, true), "The items arrive and <code>renderItems</code> adds them. They push the sentinel down.");
        step([i("list", ""), p1, end("below margin", "")], [i("unobserve, observe", "is-act")], vars(2, false, "is-act"), "<code>loading</code> becomes false. Observing the sentinel again asks for a fresh report.");
        step([i("list", ""), p1, end("below margin", "")], [i("isIntersecting: false", "is-cmp")], vars(2, false), "The fresh report says it is not near the screen, so the callback returns at once. Nothing more is loaded.");
        step([i("list", ""), p1, end("within 300px", "is-act")], [i("isIntersecting: true", "is-act")], vars(2, false), "The user scrolls down again. The sentinel enters the margin and the observer reports the change.");
        step([i("list", ""), p1, p2, end("still within", "is-act")], [], vars(3, true, "is-act"), "Page 2 loads. This time suppose the new items are too few to push the sentinel out of the margin.");
        step([i("list", ""), p1, p2, end("still within", "is-act")], [i("fresh report: true", "is-act")], vars(3, false), "Observing again gives a new report that it still intersects, so the next page loads. Without this, the observer would stay silent.");
        step([i("list", ""), p1, p2, i("items of page 3", "is-done"), end("after page 3", "")], [i("not observed", "is-done")], vars(5, false), "Later <code>loadPage(4)</code> returns no items. The sentinel is not observed again, so loading stops.");
        step([i("all items shown", "is-done")], [i("stopped", "is-done")], [i("no extra requests", "is-done")], "<b>Conclusion.</b> Watch a sentinel with <code>IntersectionObserver</code>, guard with <code>loading</code>, and observe again after each load.");
        return f;
    },
};
VIZ["q-41-line-by-line"] = {
    title: "Counting ERROR lines from a stream",
    legend: [["lg-act", "happening now"], ["lg-cmp", "held in the buffer"], ["lg-done", "matched"], ["lg-idle", "no match"]],
    build() {
        const f = [];
        const step = (chunk, buf, line, count, note) =>
            f.push({
                stage: panesHTML([
                    { title: "Chunk from stream", items: chunk, empty: "none" },
                    { title: "readline buffer", items: buf, empty: "empty" },
                    { title: "line in the loop", items: line, empty: "none" },
                    { title: "count", items: [count] },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        const n = (v, cls) => i(String(v), cls);
        step([], [], [], n(0), "The fake stream sends two chunks. A real log file would arrive the same way, piece by piece, so it never has to fit in memory.");
        step([i("INFO ok\\nERR", "is-act")], [], [], n(0), "The first chunk arrives. It ends in the middle of a word.");
        step([], [i("ERR", "is-cmp")], [i("INFO ok", "is-act")], n(0), "<code>readline</code> gives out the complete line <code>INFO ok</code> and keeps the unfinished <code>ERR</code>.");
        step([], [i("ERR", "is-cmp")], [i("INFO ok: no", "")], n(0), "The line has no <code>ERROR</code>, so <code>count</code> stays 0.");
        step([i("OR disk\\nERROR net\\n", "is-act")], [i("ERR", "is-cmp")], [], n(0), "The second chunk arrives. Its start is the rest of the unfinished line.");
        step([i("ERROR net\\n", "is-cmp")], [], [i("ERROR disk", "is-act")], n(0), "<code>ERR</code> and <code>OR disk</code> are joined into one line, <code>ERROR disk</code>.");
        step([i("ERROR net\\n", "is-cmp")], [], [i("ERROR disk: yes", "is-done")], n(1, "is-done"), "It contains <code>ERROR</code>, so <code>count</code> becomes 1.");
        step([], [], [i("ERROR net", "is-act")], n(1), "The next line is complete: <code>ERROR net</code>.");
        step([], [], [i("ERROR net: yes", "is-done")], n(2, "is-done"), "It matches too, so <code>count</code> becomes 2. The stream ends and the loop finishes.");
        step([i("split by hand", "")], [i("ERR | OR disk", "")], [i("would miss one", "")], n(2, "is-done"), "<b>Conclusion.</b> Read a large file line by line with <code>readline</code>. It joins split chunks, and the result here is <code>2</code>.");
        return f;
    },
};
VIZ["q-42-fake-timers"] = {
    title: "Testing debounce with fake timers",
    legend: [["lg-act", "line running"], ["lg-cmp", "timer waiting"], ["lg-done", "assertion passes"], ["lg-out", "cancelled"]],
    build() {
        const src = [
            "debounced(\"a\");",
            "mock.timers.tick(999);",
            "debounced(\"b\");",
            "mock.timers.tick(999);",
            "assert.equal(/* calls */, 0);",
            "mock.timers.tick(1);",
            "assert.deepEqual(/* args */, [\"b\"]);",
        ];
        const f = [];
        const step = (marks, clock, timers, calls, note) =>
            f.push({
                stage: codeHTML(src, marks) + panesHTML([
                    { title: "Fake clock", items: [`${clock} ms`] },
                    { title: "Timer", items: timers, empty: "none" },
                    { title: "save calls", items: calls, empty: "0 calls" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        step({}, 0, [], [], "<code>mock.timers.enable</code> replaces the real timers. Time moves only when the test says so. The debounce wait is 1000 ms.");
        step({ 0: "is-act" }, 0, [i("\"a\" at 1000", "is-cmp")], [], "<code>debounced(\"a\")</code> sets a timer that is due at 1000 ms.");
        step({ 1: "is-act" }, 999, [i("\"a\" at 1000", "is-cmp")], [], "The clock jumps to 999 ms at once. The timer is 1 ms short, so nothing fires.");
        step({ 2: "is-act" }, 999, [i("\"a\" cancelled", "is-out")], [], "<code>debounced(\"b\")</code> first runs <code>clearTimeout</code>, so the call with <code>\"a\"</code> is dropped.");
        step({ 2: "is-done" }, 999, [i("\"b\" at 1999", "is-cmp")], [], "It then sets a new timer for 999 + 1000 = 1999 ms. The wait starts again.");
        step({ 3: "is-act" }, 1998, [i("\"b\" at 1999", "is-cmp")], [], "Another 999 ms pass. The clock shows 1998, still 1 ms short.");
        step({ 4: "is-done" }, 1998, [i("\"b\" at 1999", "is-cmp")], [], "<code>save.mock.callCount()</code> is 0, so the first assertion passes.");
        step({ 5: "is-act" }, 1999, [i("\"b\" fires", "is-act")], [i("save(\"b\")", "is-act")], "One more millisecond. The timer fires and calls <code>save</code> with <code>\"b\"</code>.");
        step({ 6: "is-done" }, 1999, [], [i("save(\"b\")", "is-done")], "The first call has the arguments <code>[\"b\"]</code>, so the test prints <code>debounce works</code>.");
        step({}, 1999, [i("mocks reset", "")], [i("save(\"b\")", "is-done")], "<b>Conclusion.</b> Fake timers let you move time yourself, so a timing test runs instantly and gives the same result every time.");
        return f;
    },
};
VIZ["q-43-join-with-map"] = {
    title: "Joining 10,000 orders to 10,000 users",
    legend: [["lg-act", "looking now"], ["lg-cmp", "checked, no match"], ["lg-done", "found"], ["lg-out", "too slow"]],
    build() {
        const users = ["id 0", "id 1", "id 2", "…", "id 9999"];
        const f = [];
        const step = (marks, order, cost, note, map) =>
            f.push({
                stage: cellsHTML(users, marks) + panesHTML([
                    { title: "Current order", items: order, empty: "none yet" },
                    map ? { title: "userById Map", items: map, empty: "empty" } : { title: "Method", items: ["users.find"] },
                    { title: "Work done", items: cost, empty: "none" },
                ]),
                note,
            });
        const i = (text, cls) => ({ text, cls });
        step({}, [], [], "There are 10,000 users with ids 0 to 9999, and 10,000 orders. The first order has <code>userId: 9999</code>.");
        step({ 0: "is-act" }, [i("userId 9999", "is-act")], [i("1 comparison", "is-cmp")], "The slow version calls <code>users.find</code> for this order. It starts at the first user.");
        step({ 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp", 4: "is-done" }, [i("userId 9999", "is-done")], [i("10,000 comparisons", "is-out")], "It checks every user until it reaches id 9999, the last one.");
        step({ 0: "is-act" }, [i("userId 9998", "is-act")], [i("starts over", "is-out")], "The next order starts again from the first user. Nothing learned before is kept.");
        step({ 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp", 4: "is-cmp" }, [i("10,000 orders", "is-out")], [i("up to 10,000 × 10,000", "is-out")], "Every order scans the list, so the work grows with orders times users. That is why it takes seconds.");
        step({ 0: "is-act", 1: "is-act", 2: "is-act", 3: "is-act", 4: "is-act" }, [], [i("10,000 once", "is-act")], "The fix: walk the users <b>once</b> and put each one into a <code>Map</code> by id. This is O(n).", [i("id → user", "is-act")]);
        step({ 4: "is-done" }, [i("userId 9999", "is-act")], [i("1 lookup", "is-done")], "<code>userById.get(9999)</code> goes straight to the user. No scan is needed.", [i("9999 → user9999", "is-done"), i("10,000 entries", "")]);
        step({ 4: "is-done" }, [i("name: user9999", "is-done")], [i("1 lookup", "is-done")], "The joined row is <code>{ userId: 9999, name: 'user9999' }</code>.", [i("10,000 entries", "")]);
        step({}, [i("10,000 orders", "is-done")], [i("10,000 lookups", "is-done")], "Each order costs one O(1) lookup. All 10,000 rows are joined.", [i("10,000 entries", "is-done")]);
        step({}, [i("joined: 10000", "is-done")], [i("build once + lookup", "is-done")], "<b>Conclusion.</b> When you search the same list again and again, build a <code>Map</code> first. Each lookup is then O(1).", [i("reused", "is-done")]);
        return f;
    },
};

/* ==== pack: sample ==== */

synced("q-21-seal-vs-freeze", {
    title: "seal, then freeze, on { title: \"Dune\", stock: 3 }",
    codeTitle: "seal vs freeze",
    code: [
        "const book = Object.seal({ title: \"Dune\", stock: 3 });",
        "book.price = 9;       // add",
        "delete book.title;    // delete",
        "book.stock = 2;       // write",
        "Object.freeze(book);",
        "book.stock = 1;       // write",
        "console.log(book.stock);",
    ],
    panes: ["book", "Object flags", "Result"],
    steps: [
        { l: 1, v: { book: ["title: \"Dune\"", "stock: 3"], "Object flags": ["*extensible: false", "*configurable: false", "writable: true"] }, t: [["L1", "Object.seal(book)", "sealed"]], p: ["Seal", "is-act"], n: "<code>Object.seal</code> closes the object for new keys and sets <code>configurable: false</code> on every property. <code>writable</code> stays <code>true</code>." },
        { l: { 2: "is-out" }, v: { Result: ["!add price: TypeError"] }, t: [["L2", "extensible → false", "false"]], p: ["Rejected", "is-out"], n: "Adding <code>price</code> fails: the object is not extensible. In strict mode this is a <code>TypeError</code>." },
        { l: { 3: "is-out" }, v: { Result: ["add price: TypeError", "!delete title: TypeError"] }, t: [["L3", "title.configurable → false", "false"]], p: ["Rejected", "is-out"], n: "Deleting <code>title</code> fails too, because a property with <code>configurable: false</code> cannot be removed." },
        { l: 4, v: { book: ["title: \"Dune\"", "+stock: 2"], Result: ["add price: TypeError", "delete title: TypeError", "+write stock: ok"] }, t: [["L4", "stock.writable → true", "true"]], p: ["Allowed", "is-done"], n: "Writing works: a sealed property is still <code>writable</code>. <code>stock</code> is now <code>2</code>." },
        { l: 5, v: { "Object flags": ["extensible: false", "configurable: false", "*writable: false"] }, t: [["L5", "Object.freeze(book)", "frozen"]], p: ["Freeze", "is-act"], n: "<code>Object.freeze</code> adds the last lock: every data property gets <code>writable: false</code>." },
        { l: { 6: "is-out" }, v: { Result: ["add price: TypeError", "delete title: TypeError", "write stock: ok", "!write stock: TypeError"] }, t: [["L6", "stock.writable → false", "false"]], p: ["Rejected", "is-out"], n: "The same write now fails. The value does not change." },
        { l: 7, v: { book: ["title: \"Dune\"", "+stock: 2"], Result: ["add price: TypeError", "delete title: TypeError", "write stock: ok", "write stock: TypeError", "+log: 2"] }, t: [["L7", "book.stock", "2"]], p: ["Output", "is-done"], n: "The log prints <code>2</code>, the last value written before the freeze." },
        { l: { 1: "is-done", 5: "is-done" }, v: { "Object flags": ["+seal: no add, no delete", "+freeze: also no write", "~both are shallow"] }, t: [["L1", "seal = preventExtensions + configurable:false", "level 2"], ["L5", "freeze = seal + writable:false", "level 3"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Each level adds one lock: no new keys, then no deleting, then no writing. All three are shallow, so freeze nested objects yourself." },
    ],
});

/* ==== pack: q-unit56 ==== */

/* ---- pack q-unit56: questions of topics 25-31 ---- */

synced("q-25-proxy-internal-slots", {
    title: "A Proxy around a Map: who is this inside get()?",
    options: [
        { value: "reflect", label: "1. Forward with Reflect only (throws)" },
        { value: "bind", label: "2. Bind methods to the target (works)" },
    ],
    panes: ["Objects", "The call", "Console"],
    empty: { Console: "nothing printed", "The call": "not started" },
    variants: {
        reflect: {
            codeTitle: "forward with Reflect",
            code: [
                "const logged = new Proxy(stockByTitle, {",
                "  get(target, key, receiver) {",
                "    console.log(\"read\", String(key));",
                "    return Reflect.get(target, key, receiver);",
                "  },",
                "});",
                "logged.get(\"Dune\");",
            ],
            steps: [
                { l: 1, v: { Objects: ["~stockByTitle: Map", "~  storage: Dune→3, Emma→0", "*logged: Proxy", "*  storage: none"] }, t: [["L1", "new Proxy(stockByTitle, handler)", "wrapped"]], p: ["Wrap", "is-act"], n: "The <code>Map</code> keeps its entries in hidden storage, an internal slot. The proxy <code>logged</code> is a second object. It has no such storage." },
                { l: 7, v: { "The call": ["*1. read logged.get", "2. call the result"] }, t: [["L7", "logged.get(\"Dune\")", "two steps"]], p: ["Call", "is-act"], n: "A method call is two steps. First JavaScript reads the property <code>get</code>. Then it calls what it found, with <code>this</code> set to the object before the dot." },
                { l: 2, v: { "The call": ["*1. read: get trap runs", "~   key = \"get\"", "~   receiver = logged", "2. call the result"] }, t: [["L2", "target = stockByTitle, key = \"get\"", "trap"]], p: ["Trap", "is-act"], n: "The read goes to the <code>get</code> trap. <code>target</code> is the real map, and <code>receiver</code> is the proxy." },
                { l: 3, v: { "The call": ["*1. read: get trap runs", "2. call the result"], Console: ["+read get"] }, t: [["L3", "String(key) → \"get\"", "printed"]], p: ["Log", "is-done"], n: "The trap logs the read. So far all is well." },
                { l: 4, v: { "The call": ["+1. read → Map.prototype.get", "2. call the result"], Console: ["read get"] }, t: [["L4", "Reflect.get(target, \"get\", receiver)", "function"]], p: ["Return", "is-done"], n: "<code>Reflect.get</code> finds <code>get</code> on <code>Map.prototype</code> and returns that function. The trap is finished." },
                { l: 7, v: { "The call": ["1. read → Map.prototype.get", "*2. call it with \"Dune\"", "*   this = logged (the proxy)"] }, t: [["L7", "this → logged", "the proxy"]], p: ["Call", "is-act"], n: "Now the function is called. The object before the dot is <code>logged</code>, so <code>this</code> is the proxy, not the map." },
                { l: { 7: "is-out" }, v: { Objects: ["stockByTitle: Map", "  storage: Dune→3, Emma→0", "!logged: Proxy", "!  storage: none"], "The call": ["1. read → Map.prototype.get", "!2. this has no Map storage"], Console: ["read get", "!TypeError: incompatible receiver"] }, t: [["L7", "logged has Map storage?", "no"]], p: ["Throws", "is-out"], n: "<code>Map.prototype.get</code> looks for the storage on <code>this</code>. The proxy has none, so it throws a <code>TypeError</code>." },
                { l: { 4: "is-out", 7: "is-out" }, v: { "The call": ["+trap: worked", "!this: wrong object"], Console: ["read get", "TypeError: incompatible receiver"] }, t: [["L4", "returns the unbound method", "cause"], ["L7", "method runs with this = proxy", "throws"]], p: ["Summary", "is-out"], n: "<b>Conclusion.</b> The trap is not the problem. The method runs with <code>this</code> set to the proxy, and a proxy has no internal slots and no <code>#</code> fields. <code>Map</code>, <code>Set</code>, <code>Date</code> and classes with private fields all fail this way." },
            ],
        },
        bind: {
            codeTitle: "bind to the target",
            code: [
                "const watch = (target) => new Proxy(target, {",
                "  get(obj, key) {",
                "    console.log(\"read\", String(key));",
                "    const value = Reflect.get(obj, key, obj);",
                "    return typeof value === \"function\"",
                "      ? value.bind(obj) : value;",
                "  },",
                "});",
                "const stock = watch(stockByTitle);",
                "stock.get(\"Dune\");   // 3",
                "stock.size;          // 2",
            ],
            steps: [
                { l: 9, v: { Objects: ["~stockByTitle: Map", "~  storage: Dune→3, Emma→0", "*stock: Proxy", "*  storage: none"] }, t: [["L9", "watch(stockByTitle)", "wrapped"]], p: ["Wrap", "is-act"], n: "The same map, wrapped again. This trap will make sure that methods run on the real map." },
                { l: [10, 2], v: { "The call": ["*1. read stock.get", "~   key = \"get\"", "2. call the result"] }, t: [["L10", "stock.get", "read first"], ["L2", "obj = stockByTitle, key = \"get\"", "trap"]], p: ["Trap", "is-act"], n: "Reading <code>stock.get</code> runs the trap, as before." },
                { l: 3, v: { "The call": ["*1. read stock.get", "2. call the result"], Console: ["+read get"] }, t: [["L3", "String(key) → \"get\"", "printed"]], p: ["Log", "is-done"], n: "The read is logged." },
                { l: 4, v: { "The call": ["*1. value = Map.prototype.get", "2. call the result"], Console: ["read get"] }, t: [["L4", "Reflect.get(obj, \"get\", obj)", "function"]], p: ["Read", "is-act"], n: "The trap reads the property with the <b>target</b> as receiver and gets the function <code>Map.prototype.get</code>." },
                { l: [6, 5], v: { "The call": ["+1. read → bound get", "~   this fixed to the Map", "2. call the result"] }, t: [["L5", "typeof value === \"function\"", "true"], ["L6", "value.bind(obj)", "bound"]], p: ["Bind", "is-act"], n: "The value is a function, so the trap returns <code>value.bind(obj)</code>. A bound function ignores the object before the dot. Its <code>this</code> is always the map." },
                { l: 10, v: { Objects: ["+stockByTitle: Map", "+  storage: Dune→3, Emma→0", "stock: Proxy", "  storage: none"], "The call": ["1. read → bound get", "+2. call: this = the Map", "+   returns 3"] }, t: [["L10", "this → stockByTitle", "the Map"], ["L10", "storage has \"Dune\"", "3"]], p: ["Returns 3", "is-done"], n: "The call runs with <code>this</code> set to the real map. It finds the storage and returns <code>3</code>." },
                { l: [11, 3], v: { "The call": ["*read stock.size", "~   key = \"size\""], Console: ["read get", "+read size"] }, t: [["L11", "stock.size", "read"], ["L3", "String(key) → \"size\"", "printed"]], p: ["Trap", "is-act"], n: "<code>size</code> is not a method. It is a getter on <code>Map.prototype</code>, and a getter also needs the real map as <code>this</code>." },
                { l: 4, v: { "The call": ["*getter runs, this = the Map", "+   value = 2"], Console: ["read get", "read size"] }, t: [["L4", "Reflect.get(obj, \"size\", obj)", "2"]], p: ["Read", "is-done"], n: "The third argument of <code>Reflect.get</code> is the <code>this</code> for getters. The trap passes <code>obj</code>, so the getter counts the real entries: <code>2</code>. With the proxy there, it would throw." },
                { l: [6, 5], v: { "The call": ["+read stock.size → 2"] }, t: [["L5", "typeof 2 === \"function\"", "false"], ["L6", "return value", "2"]], p: ["Returns 2", "is-done"], n: "A number is not a function, so the trap returns it as it is." },
                { l: { 4: "is-done", 6: "is-done" }, v: { Objects: ["+stockByTitle: Map", "+  owns the storage", "stock: Proxy", "~  logs, then hands over"], "The call": ["+methods: bound to the Map", "+getters: receiver is the Map", "~cost: a new function per read"] }, t: [["L4", "receiver = obj", "getters work"], ["L6", "value.bind(obj)", "methods work"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Give built-in methods the object that owns the storage: read with the target as receiver and bind functions to the target. The cost is one new bound function per method read, and the proxy no longer sees what happens inside those methods." },
            ],
        },
    },
});

synced("q-26-wish-lists", {
    title: "Books on both wish lists: scan a list or ask a Set",
    options: [
        { value: "filter", label: "1. filter + includes: 7 comparisons" },
        { value: "set", label: "2. Set methods: 3 lookups" },
    ],
    panes: ["Ada", "Lin", "Result"],
    empty: { Result: "nothing yet" },
    variants: {
        filter: {
            codeTitle: "filter with a scan",
            code: [
                "const ada = [\"Dune\", \"Emma\", \"Ulysses\"];",
                "const lin = [\"Emma\", \"Hamlet\", \"Dune\"];",
                "let comparisons = 0;",
                "const linHas = (title) => lin.some((other) => {",
                "  comparisons++;",
                "  return other === title;",
                "});",
                "const both = ada.filter((title) => linHas(title));",
            ],
            steps: [
                { l: [1, 2, 3], v: { Ada: ["Dune", "Emma", "Ulysses"], Lin: ["Emma", "Hamlet", "Dune"], Result: ["comparisons: 0"] }, t: [["L3", "comparisons = 0", "start"]], p: ["Setup", "is-act"], n: "Two arrays of titles. For every title of Ada, the code scans Lin's array from the start." },
                { l: [6, 8], v: { Ada: ["*Dune", "Emma", "Ulysses"], Lin: ["!Emma", "Hamlet", "Dune"], Result: ["comparisons: 1"] }, t: [["L8", "title = \"Dune\"", "outer"], ["L6", "\"Emma\" === \"Dune\"", "false"]], n: "Ada's first title is <code>Dune</code>. Lin's first title is <code>Emma</code>. No match, so the scan goes on." },
                { l: [6, 5], v: { Ada: ["*Dune", "Emma", "Ulysses"], Lin: ["Emma", "!Hamlet", "Dune"], Result: ["comparisons: 2"] }, t: [["L6", "\"Hamlet\" === \"Dune\"", "false"]], n: "<code>Hamlet</code> is not it either. Two comparisons so far." },
                { l: [6, 5], v: { Ada: ["+Dune", "Emma", "Ulysses"], Lin: ["Emma", "Hamlet", "+Dune"], Result: ["comparisons: 3", "+both: Dune"] }, t: [["L6", "\"Dune\" === \"Dune\"", "true"]], p: ["Keep Dune", "is-done"], n: "The third comparison matches. <code>some</code> stops, and <code>filter</code> keeps <code>Dune</code>." },
                { l: [6, 8], v: { Ada: ["Dune", "+Emma", "Ulysses"], Lin: ["+Emma", "Hamlet", "Dune"], Result: ["comparisons: 4", "+both: Dune, Emma"] }, t: [["L8", "title = \"Emma\"", "outer"], ["L6", "\"Emma\" === \"Emma\"", "true"]], p: ["Keep Emma", "is-done"], n: "<code>Emma</code> is lucky: it is first in Lin's list, so one comparison is enough." },
                { l: [6, 8], v: { Ada: ["Dune", "Emma", "*Ulysses"], Lin: ["!Emma", "Hamlet", "Dune"], Result: ["comparisons: 5", "both: Dune, Emma"] }, t: [["L8", "title = \"Ulysses\"", "outer"], ["L6", "\"Emma\" === \"Ulysses\"", "false"]], n: "<code>Ulysses</code> is not in Lin's list. The scan cannot know that before it has looked at every title." },
                { l: [6, 5], v: { Ada: ["Dune", "Emma", "*Ulysses"], Lin: ["Emma", "!Hamlet", "Dune"], Result: ["comparisons: 6", "both: Dune, Emma"] }, t: [["L6", "\"Hamlet\" === \"Ulysses\"", "false"]], n: "Second miss for <code>Ulysses</code>." },
                { l: [6, 5], v: { Ada: ["Dune", "Emma", "!Ulysses"], Lin: ["Emma", "Hamlet", "!Dune"], Result: ["comparisons: 7", "both: Dune, Emma"] }, t: [["L6", "\"Dune\" === \"Ulysses\"", "false"]], p: ["Drop Ulysses", "is-out"], n: "Third miss. The list is at its end, so <code>filter</code> drops <code>Ulysses</code>. A missing title always costs a full scan." },
                { l: { 8: "is-done" }, v: { Ada: ["+Dune", "+Emma", "Ulysses"], Lin: ["Emma", "Hamlet", "Dune"], Result: ["+both: [Dune, Emma]", "!7 comparisons for 3 × 3", "!grows as n × m"] }, t: [["L8", "both", "[Dune, Emma]"], ["L5", "comparisons", "7"]], p: ["Result", "is-done"], n: "<b>Conclusion.</b> The answer is right, and it took 7 comparisons for two lists of 3. The work grows with n × m, so two lists of 10,000 titles can need 100 million comparisons." },
            ],
        },
        set: {
            codeTitle: "Set methods",
            code: [
                "const ada = new Set([\"Dune\", \"Emma\", \"Ulysses\"]);",
                "const lin = new Set([\"Emma\", \"Hamlet\", \"Dune\"]);",
                "const both = ada.intersection(lin);",
                "const onlyAda = ada.difference(lin);",
                "const all = ada.union(lin);",
            ],
            steps: [
                { l: [1, 2], v: { Ada: ["Dune", "Emma", "Ulysses"], Lin: ["Emma", "Hamlet", "Dune"], Result: ["lookups: 0"] }, t: [["L1", "ada.size", "3"], ["L2", "lin.size", "3"]], p: ["Setup", "is-act"], n: "The same titles, now in two <code>Set</code> objects. A set finds a member with one hash lookup. It does not scan." },
                { l: 3, v: { Ada: ["+Dune", "Emma", "Ulysses"], Lin: ["Emma", "Hamlet", "+Dune"], Result: ["lookups: 1", "+both: Dune"] }, t: [["L3", "lin.has(\"Dune\")", "true"]], p: ["Keep Dune", "is-done"], n: "<code>intersection</code> walks the smaller set. Both have 3 members, so it walks Ada's. One lookup: Lin has <code>Dune</code>." },
                { l: 3, v: { Ada: ["Dune", "+Emma", "Ulysses"], Lin: ["+Emma", "Hamlet", "Dune"], Result: ["lookups: 2", "+both: Dune, Emma"] }, t: [["L3", "lin.has(\"Emma\")", "true"]], p: ["Keep Emma", "is-done"], n: "One lookup for <code>Emma</code>. Its position in Lin's set does not matter." },
                { l: 3, v: { Ada: ["Dune", "Emma", "!Ulysses"], Lin: ["Emma", "Hamlet", "Dune"], Result: ["lookups: 3", "both: Dune, Emma"] }, t: [["L3", "lin.has(\"Ulysses\")", "false"]], p: ["Drop Ulysses", "is-out"], n: "A missing title also costs one lookup, not a full scan. That is the whole difference." },
                { l: { 3: "is-done" }, v: { Ada: ["Dune", "Emma", "Ulysses"], Lin: ["Emma", "Hamlet", "Dune"], Result: ["+both: Set { Dune, Emma }", "~3 lookups, not 7"] }, t: [["L3", "both", "{Dune, Emma}"], ["L3", "ada.size, lin.size", "3, 3"]], p: ["New Set", "is-done"], n: "<code>both</code> is a <b>new</b> set. <code>ada</code> and <code>lin</code> still have 3 members each." },
                { l: 4, v: { Ada: ["Dune", "Emma", "+Ulysses"], Lin: ["~Emma", "Hamlet", "~Dune"], Result: ["both: Set { Dune, Emma }", "+onlyAda: Set { Ulysses }"] }, t: [["L4", "lin.has(\"Dune\"), lin.has(\"Emma\")", "true"], ["L4", "lin.has(\"Ulysses\")", "false"]], p: ["Difference", "is-done"], n: "<code>difference</code> keeps the members of Ada's set that Lin does not have. Only <code>Ulysses</code> is left." },
                { l: 5, v: { Ada: ["~Dune", "~Emma", "~Ulysses"], Lin: ["Emma", "+Hamlet", "Dune"], Result: ["both: Set { Dune, Emma }", "onlyAda: Set { Ulysses }", "+all: Dune, Emma, Ulysses, Hamlet"] }, t: [["L5", "ada members first", "3"], ["L5", "new from lin", "Hamlet"]], p: ["Union", "is-done"], n: "<code>union</code> takes all of Ada's titles, then adds the titles of Lin that are not there yet. <code>Hamlet</code> is the only new one." },
                { l: { 3: "is-done", 4: "is-done", 5: "is-done" }, v: { Ada: ["Dune", "Emma", "Ulysses"], Lin: ["Emma", "Hamlet", "Dune"], Result: ["+one lookup per member", "+inputs unchanged", "~cost: one new Set each"] }, t: [["L3", "work", "O(n + m)"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> The Set methods do one lookup per member, so the work grows with n + m, not n × m. Each call builds one new set and leaves both inputs alone." },
            ],
        },
    },
});

synced("q-27-brand-check", {
    title: "Two copies of a library: is this object one of my books?",
    options: [
        { value: "local", label: "1. Symbol(): each copy has its own brand" },
        { value: "registry", label: "2. Symbol.for(): one shared brand" },
    ],
    panes: ["Copy A", "Copy B", "Registry", "Book and checks"],
    empty: { Registry: "not used", "Book and checks": "no book yet", "Copy A": "not loaded", "Copy B": "not loaded" },
    variants: {
        local: {
            codeTitle: "local symbol",
            code: [
                "const loadLibrary = () => {",
                "  const BRAND = Symbol(\"bookshop.book\");",
                "  return {",
                "    createBook: (title) => ({ title, [BRAND]: true }),",
                "    isBook: (value) => value?.[BRAND] === true,",
                "  };",
                "};",
                "const copyA = loadLibrary();",
                "const copyB = loadLibrary();",
                "const dune = copyA.createBook(\"Dune\");",
                "copyA.isBook(dune);   // true",
                "copyB.isBook(dune);   // false",
            ],
            steps: [
                { l: 1, t: [["L1", "loadLibrary", "one call per copy"]], p: ["Setup", "is-act"], n: "<code>loadLibrary</code> stands for the module code. Each loaded copy of the library runs it once." },
                { l: [2, 8], v: { "Copy A": ["*BRAND = symbol #1"] }, t: [["L8", "copyA = loadLibrary()", "first load"], ["L2", "Symbol(\"bookshop.book\")", "symbol #1"]], p: ["Load A", "is-act"], n: "Copy A creates its brand. <code>Symbol()</code> always makes a new symbol. Call it symbol #1." },
                { l: [2, 9], v: { "Copy A": ["BRAND = symbol #1"], "Copy B": ["*BRAND = symbol #2"] }, t: [["L9", "copyB = loadLibrary()", "second load"], ["L2", "Symbol(\"bookshop.book\")", "symbol #2"]], p: ["Load B", "is-act"], n: "Copy B runs the same line and gets symbol #2. The description is the same text, but the symbol is a different one." },
                { l: { 2: "is-out" }, v: { "Copy A": ["!BRAND = symbol #1"], "Copy B": ["!BRAND = symbol #2"] }, t: [["L2", "symbol #1 === symbol #2", "false"]], p: ["Not equal", "is-out"], n: "Two symbols are equal only if they are the same symbol. The description is just a label for debugging." },
                { l: [4, 10], v: { "Copy A": ["~BRAND = symbol #1"], "Copy B": ["BRAND = symbol #2"], "Book and checks": ["*dune.title = \"Dune\"", "*dune[symbol #1] = true"] }, t: [["L10", "copyA.createBook(\"Dune\")", "copy A"], ["L4", "[BRAND] → symbol #1", "marked"]], p: ["Create", "is-act"], n: "Copy A creates the book and marks it with <b>its</b> brand, symbol #1." },
                { l: [5, 11], v: { "Copy A": ["+BRAND = symbol #1"], "Book and checks": ["dune.title = \"Dune\"", "dune[symbol #1] = true", "+copyA.isBook → true"] }, t: [["L5", "dune[symbol #1] === true", "true"]], p: ["true", "is-done"], n: "Copy A looks for symbol #1 on the book and finds it." },
                { l: { 12: "is-out", 5: "is-cmp" }, v: { "Copy A": ["BRAND = symbol #1"], "Copy B": ["!BRAND = symbol #2"], "Book and checks": ["dune.title = \"Dune\"", "dune[symbol #1] = true", "copyA.isBook → true", "!copyB.isBook → false"] }, t: [["L5", "dune[symbol #2]", "undefined"], ["L5", "undefined === true", "false"]], p: ["false", "is-out"], n: "Copy B looks for symbol #2. The book does not have that key, so a real book is rejected." },
                { l: { 2: "is-out" }, v: { "Copy A": ["symbol #1"], "Copy B": ["symbol #2"], "Book and checks": ["!one brand per copy", "!real books rejected", "~instanceof fails the same way"] }, t: [["L2", "Symbol() per load", "2 brands"]], p: ["Summary", "is-out"], n: "<b>Conclusion.</b> A local <code>Symbol()</code> is unique per copy of the code. That is perfect for hiding a key, and wrong for a mark that several copies must recognise." },
            ],
        },
        registry: {
            codeTitle: "registry symbol",
            code: [
                "const loadLibrary = () => {",
                "  const BRAND = Symbol.for(\"bookshop.book\");",
                "  return {",
                "    createBook: (title) => ({ title, [BRAND]: true }),",
                "    isBook: (value) => value?.[BRAND] === true,",
                "  };",
                "};",
                "const copyA = loadLibrary();",
                "const copyB = loadLibrary();",
                "const emma = copyA.createBook(\"Emma\");",
                "copyA.isBook(emma);   // true",
                "copyB.isBook(emma);   // true",
                "copyB.isBook(fake);   // true",
            ],
            steps: [
                { l: 1, v: { Registry: [] }, t: [["L1", "loadLibrary", "one call per copy"]], p: ["Setup", "is-act"], n: "The same library, with one change on line 2: <code>Symbol.for</code>. It uses a registry that the whole runtime shares. The registry starts empty." },
                { l: [2, 8], v: { "Copy A": ["*BRAND = symbol R"], Registry: ["*\"bookshop.book\" → symbol R"] }, t: [["L2", "registry has \"bookshop.book\"", "no"], ["L2", "create and store", "symbol R"]], p: ["Load A", "is-act"], n: "Copy A asks the registry for the key <code>\"bookshop.book\"</code>. It is not there, so the registry creates a symbol, stores it and returns it." },
                { l: [2, 9], v: { "Copy A": ["BRAND = symbol R"], "Copy B": ["+BRAND = symbol R"], Registry: ["+\"bookshop.book\" → symbol R"] }, t: [["L2", "registry has \"bookshop.book\"", "yes"], ["L2", "same symbol returned", "symbol R"]], p: ["Load B", "is-done"], n: "Copy B asks for the same key. This time the registry finds it and returns the <b>same</b> symbol." },
                { l: [4, 10], v: { "Copy A": ["~BRAND = symbol R"], "Copy B": ["BRAND = symbol R"], "Book and checks": ["*emma.title = \"Emma\"", "*emma[symbol R] = true"] }, t: [["L10", "copyA.createBook(\"Emma\")", "copy A"], ["L4", "[BRAND] → symbol R", "marked"]], p: ["Create", "is-act"], n: "Copy A creates the book and marks it with the shared brand." },
                { l: [5, 11], v: { "Copy A": ["+BRAND = symbol R"], "Book and checks": ["emma.title = \"Emma\"", "emma[symbol R] = true", "+copyA.isBook → true"] }, t: [["L5", "emma[symbol R] === true", "true"]], p: ["true", "is-done"], n: "Copy A recognises its own book, as before." },
                { l: [5, 12], v: { "Copy A": ["BRAND = symbol R"], "Copy B": ["+BRAND = symbol R"], "Book and checks": ["emma.title = \"Emma\"", "emma[symbol R] = true", "copyA.isBook → true", "+copyB.isBook → true"] }, t: [["L5", "emma[symbol R] === true", "true"]], p: ["true", "is-done"], n: "Copy B looks for the same symbol and finds it. The check now works across copies." },
                { l: { 13: "is-out", 5: "is-cmp" }, v: { Registry: ["~any code can ask for it"], "Book and checks": ["!fake[symbol R] = true", "!copyB.isBook(fake) → true"] }, t: [["L13", "fake = { [Symbol.for(\"bookshop.book\")]: true }", "forged"], ["L5", "fake[symbol R] === true", "true"]], p: ["Forged", "is-out"], n: "The price: the key is public. Any code can call <code>Symbol.for(\"bookshop.book\")</code> and put the mark on its own object." },
                { l: { 2: "is-done" }, v: { "Copy A": ["+symbol R"], "Copy B": ["+symbol R"], Registry: ["+one symbol per key"], "Book and checks": ["+works across copies", "!can be forged", "~use a long, unique key"] }, t: [["L2", "Symbol.for per load", "1 brand"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> <code>Symbol.for</code> gives every copy the same symbol, so a brand works across copies of a library. It is shared, not secret: use it to recognise objects, never as proof of where they came from." },
            ],
        },
    },
});

(() => {
    const TEXT = ["1", "2", "*", "3", "␣", "$", "␣", "5"];
    const row = (marks, tags = {}) => cellsHTML(TEXT, marks, tags);
    synced("q-30-sticky-tokenizer", {
        title: "Tokenizing \"12*3 $ 5\": the g flag skips, the y flag stops",
        options: [
            { value: "global", label: "1. g flag: the typo is skipped" },
            { value: "sticky", label: "2. y flag: the typo is found" },
        ],
        panes: ["Tokens", "State"],
        empty: { Tokens: "none yet" },
        variants: {
            global: {
                codeTitle: "global regex",
                code: [
                    "// TOKEN = /number|op|space/g",
                    "const tokenizeLoose = (text) =>",
                    "  [...text.matchAll(TOKEN)]",
                    "    .filter((m) => m.groups.space === undefined)",
                    "    .map((m) => m[0]);",
                    "tokenizeLoose(\"12*3 $ 5\");",
                ],
                steps: [
                    { l: [6, 1], h: row({}), v: { State: ["search from index 0"] }, t: [["L6", "text.length", "8"]], p: ["Start", "is-act"], n: "The text has 8 characters. Index 5 holds a typo: <code>$</code>. The regex knows three things: a number, an operator and white space." },
                    { l: 3, h: row({ 0: "is-active", 1: "is-active" }, { 0: "number" }), v: { Tokens: ["*12"], State: ["matched 0 to 2", "next search from 2"] }, t: [["L3", "at 0: number matches \"12\"", "match"]], n: "At index 0 the number part matches <code>12</code>. The next search starts at index 2." },
                    { l: 3, h: row({ 0: "is-done", 1: "is-done", 2: "is-active" }, { 2: "op" }), v: { Tokens: ["12", "*\"*\""], State: ["matched 2 to 3", "next search from 3"] }, t: [["L3", "at 2: op matches \"*\"", "match"]], n: "At index 2 the operator part matches <code>*</code>." },
                    { l: 3, h: row({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-active" }, { 3: "number" }), v: { Tokens: ["12", "\"*\"", "*3"], State: ["matched 3 to 4", "next search from 4"] }, t: [["L3", "at 3: number matches \"3\"", "match"]], n: "At index 3 the number part matches <code>3</code>." },
                    { l: 3, h: row({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-cmp" }, { 4: "space" }), v: { Tokens: ["12", "\"*\"", "3", "~(space)"], State: ["matched 4 to 5", "next search from 5"] }, t: [["L3", "at 4: space matches \" \"", "match"]], n: "At index 4 the space part matches. The filter removes spaces later." },
                    { l: { 3: "is-out" }, h: row({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-out" }, { 5: "skipped" }), v: { Tokens: ["12", "\"*\"", "3", "(space)"], State: ["!nothing matches at 5", "!g: try again from 6"] }, t: [["L3", "at 5: number, op or space?", "no"], ["L3", "g flag: move on to index 6", "skip"]], p: ["Skipped", "is-out"], n: "At index 5 nothing matches <code>$</code>. A global regex does not stop. It moves one character on and tries again. No error, no trace of the <code>$</code>." },
                    { l: 3, h: row({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-out", 6: "is-cmp" }, { 6: "space" }), v: { Tokens: ["12", "\"*\"", "3", "(space)", "~(space)"], State: ["matched 6 to 7", "next search from 7"] }, t: [["L3", "at 6: space matches \" \"", "match"]], n: "At index 6 the space part matches again." },
                    { l: 3, h: row({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-out", 6: "is-done", 7: "is-active" }, { 7: "number" }), v: { Tokens: ["12", "\"*\"", "3", "(space)", "(space)", "*5"], State: ["matched 7 to 8", "end of the text"] }, t: [["L3", "at 7: number matches \"5\"", "match"]], n: "At index 7 the number part matches <code>5</code>. The text is at its end." },
                    { l: [4, 5], h: row({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-dim", 5: "is-out", 6: "is-dim", 7: "is-done" }), v: { Tokens: ["+12", "+\"*\"", "+3", "+5"], State: ["spaces filtered out", "4 tokens"] }, t: [["L4", "m.groups.space === undefined", "4 of 6"], ["L5", "m[0]", "12 * 3 5"]], p: ["Result", "is-done"], n: "The filter drops the two spaces. The result is <code>['12', '*', '3', '5']</code>." },
                    { l: { 3: "is-out" }, h: row({ 5: "is-out" }, { 5: "lost" }), v: { Tokens: ["12", "\"*\"", "3", "5"], State: ["!the $ was never reported", "!\"3 $ 5\" reads as \"3 5\""] }, t: [["L3", "characters that match nothing", "skipped"]], p: ["Summary", "is-out"], n: "<b>Conclusion.</b> A global regex searches for the next match, so text between two matches is passed over. That is right for \"find all prices in a page\" and wrong for a tokenizer, where every character must belong to a token." },
                ],
            },
            sticky: {
                codeTitle: "sticky regex",
                code: [
                    "// TOKEN = /number|op|space/y",
                    "let at = 0;",
                    "while (at < text.length) {",
                    "  TOKEN.lastIndex = at;",
                    "  const match = TOKEN.exec(text);",
                    "  if (!match) throw new SyntaxError(",
                    "    `unexpected \"${text[at]}\" at index ${at}`);",
                    "  if (match.groups.space === undefined)",
                    "    tokens.push(match[0]);",
                    "  at = TOKEN.lastIndex;",
                    "}",
                ],
                steps: [
                    { l: [2, 1], h: row({}, { 0: "at" }), v: { State: ["at = 0", "text.length = 8"] }, t: [["L2", "at = 0", "start"]], p: ["Start", "is-act"], n: "The same text and the same pattern, now with the <code>y</code> flag. The variable <code>at</code> is the position where the next token must start." },
                    { l: [5, 4, 9], h: row({ 0: "is-active", 1: "is-active" }, { 0: "at" }), v: { Tokens: ["*12"], State: ["lastIndex = 0", "match \"12\" → at = 2"] }, t: [["L3", "0 < 8", "true"], ["L5", "exactly at 0: number \"12\"", "match"], ["L10", "at = lastIndex", "2"]], n: "The regex may match only exactly at index 0. It finds <code>12</code>, and <code>lastIndex</code> moves to 2." },
                    { l: [5, 4, 9], h: row({ 0: "is-done", 1: "is-done", 2: "is-active" }, { 2: "at" }), v: { Tokens: ["12", "*\"*\""], State: ["lastIndex = 2", "match \"*\" → at = 3"] }, t: [["L5", "exactly at 2: op \"*\"", "match"], ["L10", "at = lastIndex", "3"]], n: "Exactly at index 2 the operator <code>*</code> matches." },
                    { l: [5, 4, 9], h: row({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-active" }, { 3: "at" }), v: { Tokens: ["12", "\"*\"", "*3"], State: ["lastIndex = 3", "match \"3\" → at = 4"] }, t: [["L5", "exactly at 3: number \"3\"", "match"], ["L10", "at = lastIndex", "4"]], n: "Exactly at index 3 the number <code>3</code> matches." },
                    { l: [5, 4, 8], h: row({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-cmp" }, { 4: "at" }), v: { Tokens: ["12", "\"*\"", "3"], State: ["lastIndex = 4", "space, not pushed → at = 5"] }, t: [["L5", "exactly at 4: space \" \"", "match"], ["L8", "groups.space === undefined", "false"], ["L10", "at = lastIndex", "5"]], n: "Exactly at index 4 a space matches. It is a valid piece of the text, but not a token, so it is not pushed." },
                    { l: { 5: "is-out", 4: "is-cmp" }, h: row({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-out" }, { 5: "at" }), v: { Tokens: ["12", "\"*\"", "3"], State: ["lastIndex = 5", "!no match at 5 → null"] }, t: [["L5", "exactly at 5: number, op or space?", "no"], ["L5", "y flag: do not look further", "null"]], p: ["No match", "is-out"], n: "Exactly at index 5 nothing matches <code>$</code>. A sticky regex does not move on. <code>exec</code> returns <code>null</code> at once and sets <code>lastIndex</code> back to 0. That is why the code keeps its own <code>at</code>." },
                    { l: { 6: "is-out", 7: "is-out" }, h: row({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-out", 6: "is-dim", 7: "is-dim" }, { 5: "error" }), v: { Tokens: ["12", "\"*\"", "3"], State: ["!SyntaxError", "!unexpected \"$\" at index 5"] }, t: [["L6", "!match", "true"], ["L7", "text[5], at", "\"$\", 5"]], p: ["Throws", "is-out"], n: "The loop throws a <code>SyntaxError</code> that names the character and its index. The rest of the text is never read." },
                    { l: { 4: "is-done", 5: "is-done" }, h: row({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-out", 6: "is-dim", 7: "is-dim" }, { 5: "found" }), v: { Tokens: ["+12", "+\"*\"", "+3"], State: ["+no character is skipped", "+the typo has a position", "~one exec call per token"] }, t: [["L4", "lastIndex = at", "exact start"], ["L5", "no match → null", "stops"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> The <code>y</code> flag turns \"find the next match\" into \"match exactly here\". Tokens then cover the text without gaps, and the first character that fits nowhere is reported with its index. The cost is a hand-written loop." },
                ],
            },
        },
    });
})();

(() => {
    const HEAD = ["7→8 Mar", "8→9 Mar", "9→10 Mar"];
    const GCLS = { "is-active": "is-act", "is-dim": "" };
    const grid = (row, marks) => dataGridHTML([HEAD, row], {
        "0,0": "is-head", "0,1": "is-head", "0,2": "is-head",
        ...Object.fromEntries(Object.entries(marks).map(([c, cls]) => [`1,${c}`, GCLS[cls] ?? cls])),
    });
    const hours = (marks) => grid(["23 h", "24 h", "24 h"], marks);
    const dates = (marks) => grid(["1 day", "1 day", "1 day"], marks);
    synced("q-31-delivery-days", {
        title: "Noon on 7 March to noon on 10 March in New York: 2 days or 3?",
        options: [
            { value: "ms", label: "1. Divide the milliseconds: 2 days" },
            { value: "temporal", label: "2. Temporal calendar dates: 3 days" },
        ],
        panes: ["Ordered", "Arrives", "Result"],
        empty: { Result: "not computed", Ordered: "not set", Arrives: "not set" },
        variants: {
            ms: {
                codeTitle: "divide by 24 hours",
                code: [
                    "const DAY = 24 * 60 * 60 * 1000;",
                    "const ordered = new Date(\"2026-03-07T12:00:00-05:00\");",
                    "const arrives = new Date(\"2026-03-10T12:00:00-04:00\");",
                    "const hours = (arrives - ordered) / (60 * 60 * 1000);",
                    "const days = (arrives - ordered) / DAY;",
                    "Math.floor(days);",
                ],
                steps: [
                    { l: 1, h: hours({ 0: "is-dim", 1: "is-dim", 2: "is-dim" }), v: { Result: ["~DAY = 86,400,000 ms"] }, t: [["L1", "24 * 60 * 60 * 1000", "86400000"]], p: ["Assume", "is-act"], n: "The code assumes that a day is always 24 hours. The three cells show how long each of the three days really is in New York." },
                    { l: 2, h: hours({ 0: "is-dim", 1: "is-dim", 2: "is-dim" }), v: { Ordered: ["*7 Mar, 12:00", "*offset -05:00", "~17:00 UTC"], Result: ["DAY = 86,400,000 ms"] }, t: [["L2", "12:00 at -05:00", "17:00 UTC"]], n: "The order is placed at noon. New York is on winter time, 5 hours behind UTC." },
                    { l: 3, h: hours({ 0: "is-dim", 1: "is-dim", 2: "is-dim" }), v: { Ordered: ["7 Mar, 12:00", "offset -05:00", "17:00 UTC"], Arrives: ["*10 Mar, 12:00", "*offset -04:00", "~16:00 UTC"] }, t: [["L3", "12:00 at -04:00", "16:00 UTC"]], n: "The parcel arrives at noon three days later. By then the clocks have moved forward, so the offset is 4 hours." },
                    { l: 4, h: hours({ 0: "is-out", 1: "is-dim", 2: "is-dim" }), v: { Result: ["DAY = 86,400,000 ms", "!first day: 23 hours"] }, t: [["L4", "8 March: 02:00 jumps to 03:00", "1 hour gone"]], p: ["Short day", "is-out"], n: "On 8 March at 02:00 the clocks jump to 03:00. From noon on the 7th to noon on the 8th there are only 23 hours." },
                    { l: 4, h: hours({ 0: "is-out", 1: "is-active", 2: "is-active" }), v: { Result: ["DAY = 86,400,000 ms", "*hours = 23 + 24 + 24 = 71"] }, t: [["L4", "(arrives - ordered) / 3600000", "71"]], n: "The other two days have 24 hours each. Together that is 71 hours, not 72." },
                    { l: 5, h: hours({ 0: "is-out", 1: "is-cmp", 2: "is-cmp" }), v: { Result: ["hours = 71", "*days = 71 / 24 = 2.958…"] }, t: [["L5", "255600000 / 86400000", "2.9583"]], n: "Dividing by 24 hours gives 2.958 days. One missing hour keeps it just under 3." },
                    { l: { 6: "is-out" }, h: hours({ 0: "is-out", 1: "is-cmp", 2: "is-cmp" }), v: { Result: ["hours = 71", "days = 2.958…", "!Math.floor → 2"] }, t: [["L6", "Math.floor(2.9583)", "2"]], p: ["Wrong", "is-out"], n: "<code>Math.floor</code> cuts it down to 2. The page says \"arrives in 2 days\" for a parcel that comes on the third day." },
                    { l: { 1: "is-out", 6: "is-out" }, h: hours({ 0: "is-out", 1: "is-done", 2: "is-done" }), v: { Result: ["!answer: 2, expected: 3", "!a day is not always 24 h", "~also wrong in autumn: 25 h"] }, t: [["L1", "every day = 24 hours", "false"]], p: ["Summary", "is-out"], n: "<b>Conclusion.</b> Milliseconds measure elapsed time. \"In how many days\" asks about calendar dates. The two differ whenever a clock change lies between the moments, and the bug shows up only twice a year." },
                ],
            },
            temporal: {
                codeTitle: "calendar dates",
                code: [
                    "const zone = \"America/New_York\";",
                    "const ordered = Temporal.Instant.from(\"2026-03-07T17:00:00Z\")",
                    "  .toZonedDateTimeISO(zone);",
                    "const arrives = Temporal.Instant.from(\"2026-03-10T16:00:00Z\")",
                    "  .toZonedDateTimeISO(zone);",
                    "const from = ordered.toPlainDate();",
                    "const to = arrives.toPlainDate();",
                    "from.until(to).days;",
                ],
                steps: [
                    { l: 1, h: dates({ 0: "is-dim", 1: "is-dim", 2: "is-dim" }), v: { Result: ["~zone: America/New_York"] }, t: [["L1", "zone", "New York"]], p: ["Zone", "is-act"], n: "First decide whose calendar counts. Here it is the customer's, in New York." },
                    { l: [3, 2], h: dates({ 0: "is-dim", 1: "is-dim", 2: "is-dim" }), v: { Ordered: ["~17:00 UTC, 7 Mar", "*12:00 -05:00 in New York"], Result: ["zone: America/New_York"] }, t: [["L2", "Instant 2026-03-07T17:00Z", "a moment"], ["L3", "in New York", "7 Mar 12:00"]], n: "The stored moment is turned into a date and time in that zone: 7 March, 12:00." },
                    { l: [5, 4], h: dates({ 0: "is-dim", 1: "is-dim", 2: "is-dim" }), v: { Ordered: ["17:00 UTC, 7 Mar", "12:00 -05:00 in New York"], Arrives: ["~16:00 UTC, 10 Mar", "*12:00 -04:00 in New York"] }, t: [["L4", "Instant 2026-03-10T16:00Z", "a moment"], ["L5", "in New York", "10 Mar 12:00"]], n: "The arrival is 10 March, 12:00. <code>Temporal</code> knows that the offset is now 4 hours." },
                    { l: 6, h: dates({ 0: "is-dim", 1: "is-dim", 2: "is-dim" }), v: { Ordered: ["12:00 -05:00 in New York", "+from = 2026-03-07"] }, t: [["L6", "ordered.toPlainDate()", "2026-03-07"]], p: ["Date only", "is-done"], n: "<code>toPlainDate()</code> drops the time and the zone. What is left is a calendar date." },
                    { l: 7, h: dates({ 0: "is-dim", 1: "is-dim", 2: "is-dim" }), v: { Arrives: ["12:00 -04:00 in New York", "+to = 2026-03-10"] }, t: [["L7", "arrives.toPlainDate()", "2026-03-10"]], p: ["Date only", "is-done"], n: "The same for the arrival: 10 March." },
                    { l: 8, h: dates({ 0: "is-active", 1: "is-dim", 2: "is-dim" }), v: { Result: ["zone: America/New_York", "*7 → 8 Mar: day 1"] }, t: [["L8", "2026-03-07 → 2026-03-08", "1"]], n: "<code>until</code> counts date steps. From the 7th to the 8th is one day. That this day had only 23 hours plays no part." },
                    { l: 8, h: dates({ 0: "is-done", 1: "is-active", 2: "is-active" }), v: { Result: ["7 → 8 Mar: day 1", "*8 → 9 Mar: day 2", "*9 → 10 Mar: day 3"] }, t: [["L8", "2026-03-08 → 2026-03-10", "2 more"]], n: "Two more steps reach 10 March." },
                    { l: { 8: "is-done" }, h: dates({ 0: "is-done", 1: "is-done", 2: "is-done" }), v: { Result: ["+days = 3", "~elapsed time: still 71 hours"] }, t: [["L8", "from.until(to).days", "3"]], p: ["3 days", "is-done"], n: "The answer is <code>3</code>. The elapsed time is still 71 hours. It was simply not the question." },
                    { l: { 1: "is-done", 8: "is-done" }, h: dates({ 0: "is-done", 1: "is-done", 2: "is-done" }), v: { Ordered: ["+from = 2026-03-07"], Arrives: ["+to = 2026-03-10"], Result: ["+answer: 3 days", "~name the zone every time", "~in Tokyo it arrives 11 Mar"] }, t: [["L1", "zone chosen first", "New York"], ["L8", "dates subtracted, not hours", "3"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Pick the time zone, turn each moment into a calendar date, then subtract dates. A clock change cannot touch the result. The cost: you need <code>Temporal</code>, and you must always say which zone you mean." },
                ],
            },
        },
    });
})();

/* ---- animations for existing questions ---- */

(() => {
    const arr = (marks = {}, tags = {}) => cellsHTML(["a", "b", "c"], marks, tags);
    synced("q-25-negative-index", {
        title: "letters[-1] through a get trap",
        codeTitle: "negative index",
        code: [
            "const negArray = (arr) => new Proxy(arr, {",
            "  get(target, prop, receiver) {",
            "    const idx = Number(prop);",
            "    if (Number.isInteger(idx) && idx < 0) {",
            "      return Reflect.get(target, String(target.length + idx), receiver);",
            "    }",
            "    return Reflect.get(target, prop, receiver);",
            "  },",
            "});",
            "const letters = negArray([\"a\", \"b\", \"c\"]);",
            "console.log(letters[-1], letters[-2]);",
        ],
        panes: ["Trap call", "Console"],
        empty: { Console: "nothing printed", "Trap call": "no read yet" },
        steps: [
            { l: 10, h: arr(), t: [["L10", "target.length", "3"]], p: ["Wrap", "is-act"], n: "The array <code>[\"a\", \"b\", \"c\"]</code> is wrapped in a proxy. Its indexes are 0, 1 and 2. Every read of <code>letters</code> now goes through the <code>get</code> trap." },
            { l: [2, 11], h: arr(), v: { "Trap call": ["*prop = \"-1\"", "~a string, not a number"] }, t: [["L11", "letters[-1]", "read"], ["L2", "prop", "\"-1\""]], p: ["Trap", "is-act"], n: "<code>letters[-1]</code> calls the trap. Property keys are strings, so <code>prop</code> is the text <code>\"-1\"</code>." },
            { l: 3, h: arr(), v: { "Trap call": ["prop = \"-1\"", "*idx = -1"] }, t: [["L3", "Number(\"-1\")", "-1"]], n: "<code>Number(prop)</code> turns the text into the number <code>-1</code>." },
            { l: 4, h: arr(), v: { "Trap call": ["prop = \"-1\"", "idx = -1", "*negative integer: yes"] }, t: [["L4", "Number.isInteger(-1)", "true"], ["L4", "-1 < 0", "true"]], n: "It is a whole number below zero, so the trap takes the special branch." },
            { l: 5, h: arr({ 2: "is-active" }, { 2: "-1" }), v: { "Trap call": ["prop = \"-1\"", "idx = -1", "*real index = 3 + -1 = 2", "+returns \"c\""] }, t: [["L5", "target.length + idx → 3 + -1", "2"], ["L5", "Reflect.get(target, \"2\")", "\"c\""]], p: ["Returns c", "is-done"], n: "Counting from the end: length 3 plus <code>-1</code> is index 2. <code>Reflect.get</code> reads it from the real array: <code>\"c\"</code>." },
            { l: [3, 2, 11], h: arr({ 2: "is-done" }), v: { "Trap call": ["*prop = \"-2\"", "*idx = -2"] }, t: [["L11", "letters[-2]", "read"], ["L3", "Number(\"-2\")", "-2"]], p: ["Trap", "is-act"], n: "The second read, <code>letters[-2]</code>, runs the trap again with <code>prop = \"-2\"</code>." },
            { l: [5, 4], h: arr({ 2: "is-done", 1: "is-active" }, { 1: "-2" }), v: { "Trap call": ["prop = \"-2\"", "idx = -2", "*real index = 3 + -2 = 1", "+returns \"b\""] }, t: [["L4", "isInteger(-2) && -2 < 0", "true"], ["L5", "target.length + idx → 3 + -2", "1"]], p: ["Returns b", "is-done"], n: "Length 3 plus <code>-2</code> is index 1, which holds <code>\"b\"</code>." },
            { l: 11, h: arr({ 2: "is-done", 1: "is-done" }), v: { "Trap call": ["+letters[-1] → \"c\"", "+letters[-2] → \"b\""], Console: ["+c b"] }, t: [["L11", "console.log(\"c\", \"b\")", "c b"]], p: ["Output", "is-done"], n: "Both values are back, and the line prints <code>c b</code>." },
            { l: [7, 4], h: arr({ 0: "is-cmp", 1: "is-cmp", 2: "is-cmp" }), v: { "Trap call": ["~prop = \"length\"", "~idx = NaN", "~normal read → 3"], Console: ["c b"] }, t: [["L3", "Number(\"length\")", "NaN"], ["L4", "Number.isInteger(NaN)", "false"], ["L7", "Reflect.get(target, \"length\")", "3"]], p: ["Other keys", "is-cmp"], n: "What about every other key, such as <code>length</code>, <code>0</code> or <code>push</code>? <code>Number(\"length\")</code> is <code>NaN</code>, the test fails, and line 7 forwards the read unchanged." },
            { l: { 5: "is-done", 7: "is-done" }, h: arr({ 0: "is-done", 1: "is-done", 2: "is-done" }, { 0: "-3", 1: "-2", 2: "-1" }), v: { "Trap call": ["+negative: length + idx", "+all else: forwarded", "~cost: a trap on every read"], Console: ["c b"] }, t: [["L5", "negative index", "length + idx"], ["L7", "any other key", "unchanged"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> One <code>get</code> trap gives the array negative indexes, and <code>Reflect.get</code> keeps all other reads normal. The cost is a function call on every read. For the last items alone, the built-in <code>letters.at(-1)</code> needs no proxy." },
        ],
    });
})();

synced("q-28-take", {
    title: "take(naturals(), 4): stop an endless generator after four values",
    codeTitle: "take",
    code: [
        "function* take(iterable, n) {",
        "  if (n <= 0) return;",
        "  let i = 0;",
        "  for (const item of iterable) {",
        "    yield item;",
        "    if (++i >= n) return;",
        "  }",
        "}",
        "function* naturals() { let n = 1; while (true) yield n++; }",
        "console.log([...take(naturals(), 4)]);",
    ],
    panes: ["naturals()", "take()", "Spread result"],
    empty: { "Spread result": "[ ]", "naturals()": "not started", "take()": "not started" },
    steps: [
        { l: 10, v: { "naturals()": ["~created, not running"], "take()": ["~created, not running", "n = 4"] }, t: [["L10", "take(naturals(), 4)", "generator"]], p: ["Create", "is-act"], n: "Calling a generator function runs none of its body. The spread <code>[...]</code> will now call <code>next()</code> again and again, until <code>take</code> is done." },
        { l: [3, 2], v: { "naturals()": ["created, not running"], "take()": ["*running", "n = 4", "*i = 0"] }, t: [["L2", "4 <= 0", "false"], ["L3", "i = 0", "set"]], n: "The first <code>next()</code> starts <code>take</code>. <code>n</code> is 4, so it goes on and sets the counter <code>i</code> to 0." },
        { l: [4, 9], v: { "naturals()": ["*yields 1", "~paused, next is 2"], "take()": ["running", "n = 4", "i = 0", "*item = 1"] }, t: [["L4", "iterable.next()", "1"]], p: ["Pull", "is-act"], n: "The <code>for...of</code> loop asks <code>naturals()</code> for one value. It produces <code>1</code> and pauses. It makes values only when asked." },
        { l: 5, v: { "naturals()": ["paused, next is 2"], "take()": ["~paused at yield", "n = 4", "i = 0", "item = 1"], "Spread result": ["+1"] }, t: [["L5", "yield 1", "out"]], p: ["Yield 1", "is-done"], n: "<code>take</code> passes the value on with <code>yield</code> and pauses too. The spread stores <code>1</code>." },
        { l: 6, v: { "take()": ["*running", "n = 4", "*i = 1", "item = 1"], "Spread result": ["+1"] }, t: [["L6", "++i → 1", "1"], ["L6", "1 >= 4", "false"]], n: "The next <code>next()</code> resumes after the <code>yield</code>. The counter becomes 1. That is less than 4, so the loop goes round." },
        { l: [5, 4], v: { "naturals()": ["*yields 2", "~paused, next is 3"], "take()": ["~paused at yield", "n = 4", "i = 1", "*item = 2"], "Spread result": ["+1", "+2"] }, t: [["L4", "iterable.next()", "2"], ["L5", "yield 2", "out"]], p: ["Yield 2", "is-done"], n: "The loop pulls <code>2</code> and yields it." },
        { l: 6, v: { "naturals()": ["paused, next is 3"], "take()": ["*running", "n = 4", "*i = 2", "item = 2"], "Spread result": ["+1", "+2"] }, t: [["L6", "++i → 2", "2"], ["L6", "2 >= 4", "false"]], n: "The counter is 2. Still under 4." },
        { l: [5, 4], v: { "naturals()": ["*yields 3", "~paused, next is 4"], "take()": ["~paused at yield", "n = 4", "i = 2", "*item = 3"], "Spread result": ["+1", "+2", "+3"] }, t: [["L4", "iterable.next()", "3"], ["L5", "yield 3", "out"]], p: ["Yield 3", "is-done"], n: "The loop pulls <code>3</code> and yields it." },
        { l: 6, v: { "naturals()": ["paused, next is 4"], "take()": ["*running", "n = 4", "*i = 3", "item = 3"], "Spread result": ["+1", "+2", "+3"] }, t: [["L6", "++i → 3", "3"], ["L6", "3 >= 4", "false"]], n: "The counter is 3. One more to go." },
        { l: [5, 4], v: { "naturals()": ["*yields 4", "~paused, next is 5"], "take()": ["~paused at yield", "n = 4", "i = 3", "*item = 4"], "Spread result": ["+1", "+2", "+3", "+4"] }, t: [["L4", "iterable.next()", "4"], ["L5", "yield 4", "out"]], p: ["Yield 4", "is-done"], n: "The loop pulls <code>4</code> and yields it. The spread now holds four values." },
        { l: { 6: "is-done", 4: "is-cmp" }, v: { "naturals()": ["!closed by the loop", "!5 is never made"], "take()": ["+done", "n = 4", "+i = 4"], "Spread result": ["+1", "+2", "+3", "+4"] }, t: [["L6", "++i → 4", "4"], ["L6", "4 >= 4", "true"], ["L4", "loop exit calls iterable.return()", "closed"]], p: ["Return", "is-done"], n: "The counter reaches 4, so <code>take</code> returns <b>before</b> the loop asks for another value. Leaving a <code>for...of</code> loop early also closes <code>naturals()</code>. The value <code>5</code> is never produced." },
        { l: { 10: "is-done" }, v: { "naturals()": ["+made 4 values, then closed"], "take()": ["+yielded 4, then returned"], "Spread result": ["+[ 1, 2, 3, 4 ]"] }, t: [["L10", "[...take(naturals(), 4)]", "[1, 2, 3, 4]"]], p: ["Output", "is-done"], n: "<b>Conclusion.</b> Both generators are lazy, so an endless source is safe: <code>take</code> pulls exactly 4 values and stops. Check the count right after the <code>yield</code>, not at the top of the loop, or one extra value is pulled and thrown away." },
    ],
});

(() => {
    const mem = (vals, marks = {}, tags = {}) => cellsHTML(vals, marks, tags);
    synced("q-29-dataview", {
        title: "258 in two bytes: the byte order decides what you read",
        codeTitle: "DataView",
        code: [
            "const view = new DataView(new ArrayBuffer(4));",
            "view.setUint16(0, 258);",
            "console.log(view.getUint8(0), view.getUint8(1));",
            "console.log(view.getUint16(0), view.getUint16(0, true));",
        ],
        panes: ["Calculation", "Console"],
        empty: { Console: "nothing printed", Calculation: "nothing yet" },
        steps: [
            { l: 1, h: mem([0, 0, 0, 0]), t: [["L1", "new ArrayBuffer(4)", "4 bytes"]], p: ["Allocate", "is-act"], n: "A buffer of 4 bytes, all zero. The <code>DataView</code> can read and write any number type at any byte position." },
            { l: 2, h: mem([0, 0, 0, 0], { 0: "is-cmp", 1: "is-cmp" }, { 0: "2 bytes" }), v: { Calculation: ["*258 = 1 × 256 + 2", "~high byte: 1", "~low byte: 2"] }, t: [["L2", "258 as two bytes", "1 and 2"]], p: ["Split", "is-act"], n: "A <code>Uint16</code> needs 2 bytes. One byte holds 0 to 255, so 258 is split: 1 × 256, plus 2. The high byte is 1 and the low byte is 2." },
            { l: 2, h: mem([1, 0, 0, 0], { 0: "is-active", 1: "is-cmp" }, { 0: "high" }), v: { Calculation: ["258 = 1 × 256 + 2", "*big-endian: high byte first", "*byte 0 = 1"] }, t: [["L2", "littleEndian argument", "not given"], ["L2", "byte 0 ← high byte", "1"]], n: "No third argument means <b>big-endian</b>: the high byte goes first. Byte 0 becomes 1." },
            { l: 2, h: mem([1, 2, 0, 0], { 0: "is-done", 1: "is-active" }, { 0: "high", 1: "low" }), v: { Calculation: ["258 = 1 × 256 + 2", "big-endian: high byte first", "byte 0 = 1", "*byte 1 = 2"] }, t: [["L2", "byte 1 ← low byte", "2"]], p: ["Written", "is-done"], n: "The low byte follows. The buffer now holds <code>1 2 0 0</code>." },
            { l: 3, h: mem([1, 2, 0, 0], { 0: "is-active", 1: "is-active" }), v: { Calculation: ["~getUint8(0) → 1", "~getUint8(1) → 2"], Console: ["+1 2"] }, t: [["L3", "view.getUint8(0)", "1"], ["L3", "view.getUint8(1)", "2"]], p: ["Output", "is-done"], n: "Reading single bytes shows what was stored: <code>1 2</code>. A single byte has no byte order." },
            { l: 4, h: mem([1, 2, 0, 0], { 0: "is-active", 1: "is-cmp" }, { 0: "× 256", 1: "× 1" }), v: { Calculation: ["*big-endian read", "*1 × 256 + 2 = 258"], Console: ["1 2"] }, t: [["L4", "getUint16(0)", "258"]], n: "<code>getUint16(0)</code> reads the two bytes as big-endian again: the first byte counts 256 times. The result is 258, the number that was written." },
            { l: 4, h: mem([1, 2, 0, 0], { 0: "is-cmp", 1: "is-out" }, { 0: "× 1", 1: "× 256" }), v: { Calculation: ["big-endian: 258", "!little-endian read", "!1 + 2 × 256 = 513"], Console: ["1 2"] }, t: [["L4", "getUint16(0, true)", "513"]], p: ["Other order", "is-out"], n: "With <code>true</code> the read is <b>little-endian</b>: the first byte is the low one. The same two bytes now mean 1 + 2 × 256 = 513." },
            { l: 4, h: mem([1, 2, 0, 0], { 0: "is-done", 1: "is-done" }), v: { Calculation: ["big-endian: 258", "little-endian: 513"], Console: ["1 2", "+258 513"] }, t: [["L4", "console.log(258, 513)", "258 513"]], p: ["Output", "is-done"], n: "The line prints <code>258 513</code>. Nothing in the buffer changed between the two reads." },
            { l: { 2: "is-done", 4: "is-done" }, h: mem([1, 2, 0, 0], { 0: "is-done", 1: "is-done", 2: "is-dim", 3: "is-dim" }), v: { Calculation: ["+same bytes, two meanings", "+DataView: you choose per read", "~typed array: machine order"], Console: ["1 2", "258 513"] }, t: [["L2", "write order", "big-endian"], ["L4", "read order must match", "258"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Bytes have no meaning without a byte order. A typed array always uses the order of the machine. <code>DataView</code> lets you choose the order for each read and write, which you need for network and file formats. It is a little slower and more to type." },
        ],
    });
})();

/* ==== pack: q-unit7 ==== */

/* ---- Unit 7 additions: questions 33-37, shared memory, and three existing questions ---- */

synced("q-33-once", {
    title: "A library calls your callback twice: pay(501, ship)",
    options: [
        { value: "trust", label: "1. Trust the library" },
        { value: "once", label: "2. Wrap the callback in once" },
    ],
    variants: {
        trust: {
            codeTitle: "callback called twice",
            panes: ["Timers", "dune", "Console"],
            code: [
                "const pay = (orderId, cb) => {",
                "  setTimeout(() => cb(null, orderId), 1);",
                "  setTimeout(() => cb(null, orderId), 2);",
                "};",
                "const ship = (err, orderId) => {",
                "  dune.stock--;",
                "  console.log(`order ${orderId} shipped, stock ${dune.stock}`);",
                "};",
                "pay(501, ship);",
            ],
            steps: [
                { l: 9, v: { dune: ["stock: 3"] }, t: [["L9", "pay(501, ship)", "call"]], p: ["Hand over", "is-act"], n: "You pass <code>ship</code> to the payment library. From now on the library decides when and how often it runs. Dune has <code>stock: 3</code>." },
                { l: 2, v: { Timers: ["~1 ms: cb(null, 501)"] }, t: [["L2", "setTimeout(…, 1)", "queued"]], p: ["Timer 1", "is-cmp"], n: "The library reports success with a timer of 1 ms." },
                { l: { 3: "is-out" }, v: { Timers: ["~1 ms: cb(null, 501)", "!2 ms: cb(null, 501)"] }, t: [["L3", "setTimeout(…, 2)", "the bug"]], p: ["Timer 2", "is-out"], n: "This is the bug: a retry inside the library reports the same success a second time." },
                { l: [6, 2], v: { Timers: ["2 ms: cb(null, 501)"], dune: ["*stock: 2"] }, t: [["L2", "cb(null, 501) → ship", "1st call"], ["L6", "dune.stock: 3 → 2", "ok"]], p: ["1st call", "is-act"], n: "After 1 ms the first timer calls <code>ship</code>. The stock goes from <code>3</code> to <code>2</code>. That is correct." },
                { l: 7, v: { Console: ["+order 501 shipped, stock 2"] }, t: [["L7", "stock → 2", "printed"]], p: ["Output", "is-done"], n: "The first line is printed: <code>order 501 shipped, stock 2</code>." },
                { l: { 6: "is-out", 3: "is-cmp" }, v: { Timers: [], dune: ["!stock: 1"] }, t: [["L3", "cb(null, 501) → ship", "2nd call"], ["L6", "dune.stock: 2 → 1", "wrong"]], p: ["2nd call", "is-out"], n: "After 2 ms the second timer calls <code>ship</code> again. <code>ship</code> has no memory of the first call, so the stock drops to <code>1</code>." },
                { l: { 7: "is-out" }, v: { Console: ["+order 501 shipped, stock 2", "!order 501 shipped, stock 1"] }, t: [["L7", "stock → 1", "printed"]], p: ["Shipped twice", "is-out"], n: "A second parcel leaves for one order: <code>order 501 shipped, stock 1</code>." },
                { l: { 9: "is-out" }, v: { dune: ["!stock: 1 (should be 2)"] }, t: [["L9", "calls of ship → 2", "expected 1"]], p: ["Bug", "is-out"], n: "<b>Conclusion.</b> A raw callback gives the library control over how often your code runs. One order cost two books. The code is short, but it trusts code that you did not write." },
            ],
        },
        once: {
            codeTitle: "once(fn)",
            panes: ["Timers", "Guard", "dune", "Console"],
            code: [
                "const once = (fn) => {",
                "  let called = false;",
                "  return function (...args) {",
                "    if (called) return;",
                "    called = true;",
                "    return fn.apply(this, args);",
                "  };",
                "};",
                "const ship = (err, orderId) => {",
                "  dune.stock--;",
                "  console.log(`order ${orderId} shipped, stock ${dune.stock}`);",
                "};",
                "pay(501, once(ship));",
            ],
            steps: [
                { l: [13, 2], v: { Guard: ["*called: false"], dune: ["stock: 3"] }, t: [["L13", "once(ship)", "guard made"], ["L2", "called = false", "in closure"]], p: ["Wrap", "is-act"], n: "<code>once(ship)</code> returns a guard function. The guard keeps one flag in its closure: <code>called = false</code>." },
                { l: 13, v: { Timers: ["~1 ms: guard(null, 501)", "~2 ms: guard(null, 501)"] }, t: [["L13", "pay(501, guard)", "2 timers"]], p: ["Hand over", "is-cmp"], n: "The library gets the guard, not <code>ship</code>. It still has its bug and sets two timers." },
                { l: 4, v: { Timers: ["2 ms: guard(null, 501)"], Guard: ["~called: false"] }, t: [["L4", "called → false", "false"]], p: ["1st call", "is-act"], n: "After 1 ms the first timer calls the guard. <code>called</code> is <code>false</code>, so the guard goes on." },
                { l: 5, v: { Guard: ["*called: true"] }, t: [["L5", "called = true", "locked"]], p: ["Lock", "is-act"], n: "The guard sets the flag <b>before</b> it calls <code>ship</code>. From now on it is closed." },
                { l: [10, 6], v: { dune: ["*stock: 2"] }, t: [["L6", "fn.apply(this, [null, 501])", "ship runs"], ["L10", "dune.stock: 3 → 2", "ok"]], p: ["Ship", "is-act"], n: "<code>fn.apply</code> passes <code>this</code> and all arguments to <code>ship</code>. The stock goes from <code>3</code> to <code>2</code>." },
                { l: 11, v: { Console: ["+order 501 shipped, stock 2"] }, t: [["L11", "stock → 2", "printed"]], p: ["Output", "is-done"], n: "The line <code>order 501 shipped, stock 2</code> is printed." },
                { l: { 4: "is-out" }, v: { Timers: [], Guard: ["!called: true → return"] }, t: [["L4", "called → true", "true"]], p: ["2nd call stopped", "is-out"], n: "After 2 ms the second timer calls the guard. <code>called</code> is <code>true</code>, so it returns at once. <code>ship</code> does not run." },
                { l: { 13: "is-done" }, v: { dune: ["+stock: 2"], Console: ["+order 501 shipped, stock 2", "+stock at the end: 2"] }, t: [["L13", "calls of ship → 1", "correct"]], p: ["Done", "is-done"], n: "<b>Conclusion.</b> <code>once</code> takes back one piece of control: your code runs at most one time. It costs one flag. It does not help when the library never calls you; a promise plus a timeout covers that case too." },
            ],
        },
    },
});

synced("q-33-flat-async", {
    title: "Read user 7, then order 501, then book 1",
    options: [
        { value: "pyramid", label: "1. Nested callbacks" },
        { value: "flat", label: "2. promisify + await" },
    ],
    panes: ["Waiting for", "Variables", "Console"],
    variants: {
        pyramid: {
            codeTitle: "callback pyramid",
            code: [
                "function lastBook(userId, done) {",
                "  read(users, userId, (err, user) => {",
                "    if (err) return done(err);",
                "    read(orders, user.lastOrderId, (err, order) => {",
                "      if (err) return done(err);",
                "      read(books, order.bookId, (err, book) => {",
                "        if (err) return done(err);",
                "        done(null, `${user.name} bought ${book.title}`);",
                "      });",
                "    });",
                "  });",
                "}",
            ],
            steps: [
                { l: 1, v: { Variables: ["*userId = 7"] }, t: [["L1", "lastBook(7, cb)", "call"]], p: ["Call", "is-act"], n: "We follow <code>lastBook(7, cb)</code> first. It needs three reads, and each read needs the result of the one before." },
                { l: 2, v: { "Waiting for": ["~read(users, 7)"] }, t: [["L2", "read(users, 7, cb)", "level 1"]], p: ["Read 1", "is-cmp"], n: "The first read starts. Its callback is the whole rest of the function, one level deeper." },
                { l: 3, v: { "Waiting for": [], Variables: ["userId = 7", "+user = Ada"] }, t: [["L3", "err → null", "false"]], p: ["Check 1", "is-act"], n: "The callback runs with <code>user = Ada</code>. First error check: <code>err</code> is <code>null</code>, so go on." },
                { l: 4, v: { "Waiting for": ["~read(orders, 501)"] }, t: [["L4", "user.lastOrderId → 501", "level 2"]], p: ["Read 2", "is-cmp"], n: "The second read uses <code>user.lastOrderId</code>, so it must sit inside the first callback." },
                { l: 5, v: { "Waiting for": [], Variables: ["userId = 7", "+user = Ada", "+order = 501"] }, t: [["L5", "err → null", "false"]], p: ["Check 2", "is-act"], n: "Order <code>501</code> arrives. The same error check is written a second time." },
                { l: 6, v: { "Waiting for": ["~read(books, 1)"] }, t: [["L6", "order.bookId → 1", "level 3"]], p: ["Read 3", "is-cmp"], n: "The third read uses <code>order.bookId</code>. The code is now three levels deep." },
                { l: 7, v: { "Waiting for": [], Variables: ["userId = 7", "+user = Ada", "+order = 501", "+book = Dune"] }, t: [["L7", "err → null", "false"]], p: ["Check 3", "is-act"], n: "The book <code>Dune</code> arrives. Third error check." },
                { l: 8, v: { Console: ["+Ada bought Dune"] }, t: [["L8", "done(null, \"Ada bought Dune\")", "result"]], p: ["Result", "is-done"], n: "<code>done</code> gets the text, and the caller's callback prints <code>Ada bought Dune</code>." },
                { l: 2, v: { "Waiting for": ["~read(users, 8)"], Variables: ["*userId = 8"] }, t: [["L2", "read(users, 8, cb)", "level 1"]], p: ["Second call", "is-cmp"], n: "Now the call <code>lastBook(8, cb)</code>. There is no user 8." },
                { l: { 3: "is-out" }, v: { "Waiting for": [], Variables: ["userId = 8", "!err = no record 8"], Console: ["+Ada bought Dune", "!no record 8"] }, t: [["L3", "err → Error: no record 8", "true"]], p: ["Error", "is-out"], n: "The first check sees the error and passes it to <code>done</code>. The caller's callback prints <code>no record 8</code>. In the real run this line comes first, because this call ends after one read." },
                { l: { 3: "is-cmp", 5: "is-cmp", 7: "is-cmp" }, v: { Variables: ["!3 levels deep", "!3 error checks"] }, t: [["L3", "if (err) return done(err)", "× 3"]], p: ["Cost", "is-out"], n: "<b>Conclusion.</b> The pyramid works, but each new step adds a level and one more copy of the error check. Forget one check and an error is lost without a word." },
            ],
        },
        flat: {
            codeTitle: "flat async function",
            code: [
                "const readAsync = promisify(read);",
                "async function lastBook(userId) {",
                "  const user = await readAsync(users, userId);",
                "  const order = await readAsync(orders, user.lastOrderId);",
                "  const book = await readAsync(books, order.bookId);",
                "  return `${user.name} bought ${book.title}`;",
                "}",
                "console.log(await lastBook(7));",
                "try { await lastBook(8); }",
                "catch (err) { console.log(err.message); }",
            ],
            steps: [
                { l: 1, v: { Variables: ["*readAsync: returns a promise"] }, t: [["L1", "promisify(read)", "wrapped once"]], p: ["Wrap", "is-act"], n: "<code>promisify</code> from <code>node:util</code> wraps the callback API one time. <code>readAsync(table, id)</code> returns a promise." },
                { l: [8, 2], v: { Variables: ["*userId = 7"] }, t: [["L8", "lastBook(7)", "call"]], p: ["Call", "is-act"], n: "<code>lastBook(7)</code> starts. All three reads are at the same depth." },
                { l: 3, v: { "Waiting for": ["~readAsync(users, 7)"] }, t: [["L3", "await readAsync(users, 7)", "paused"]], p: ["Read 1", "is-cmp"], n: "The function pauses at the first <code>await</code> until user 7 is read." },
                { l: 4, v: { "Waiting for": ["~readAsync(orders, 501)"], Variables: ["userId = 7", "+user = Ada"] }, t: [["L3", "user → Ada", "resumed"], ["L4", "user.lastOrderId → 501", "paused"]], p: ["Read 2", "is-cmp"], n: "It resumes with <code>user = Ada</code> and pauses on the next line for order <code>501</code>." },
                { l: 5, v: { "Waiting for": ["~readAsync(books, 1)"], Variables: ["userId = 7", "+user = Ada", "+order = 501"] }, t: [["L5", "order.bookId → 1", "paused"]], p: ["Read 3", "is-cmp"], n: "The third read is one more line, not one more level." },
                { l: 6, v: { "Waiting for": [], Variables: ["userId = 7", "+user = Ada", "+order = 501", "+book = Dune"] }, t: [["L6", "return \"Ada bought Dune\"", "fulfilled"]], p: ["Return", "is-done"], n: "<code>book = Dune</code> arrives. The <code>return</code> fulfils the promise of <code>lastBook(7)</code>." },
                { l: 8, v: { Console: ["+Ada bought Dune"] }, t: [["L8", "await lastBook(7)", "Ada bought Dune"]], p: ["Output", "is-done"], n: "The caller prints <code>Ada bought Dune</code>." },
                { l: [3, 9], v: { "Waiting for": ["~readAsync(users, 8)"], Variables: ["*userId = 8"] }, t: [["L9", "lastBook(8)", "call"]], p: ["Second call", "is-cmp"], n: "Now <code>lastBook(8)</code> inside <code>try</code>. There is no user 8." },
                { l: { 3: "is-out" }, v: { "Waiting for": [], Variables: ["userId = 8", "!await throws: no record 8"] }, t: [["L3", "readAsync(users, 8) → rejected", "throws"]], p: ["Rejected", "is-out"], n: "The read rejects. The <code>await</code> throws inside <code>lastBook</code>, the function ends, and its promise rejects. Lines 4 to 6 do not run." },
                { l: 10, v: { Console: ["+Ada bought Dune", "+no record 8"] }, t: [["L10", "err.message", "no record 8"]], p: ["Caught", "is-done"], n: "The one <code>catch</code> at the caller receives the error and prints <code>no record 8</code>." },
                { l: { 3: "is-done", 4: "is-done", 5: "is-done" }, v: { Variables: ["+1 level deep", "+1 try/catch"] }, t: [["L3", "error checks inside lastBook", "0"]], p: ["Flat", "is-done"], n: "<b>Conclusion.</b> Wrap the callback API once, then write the steps from top to bottom. One <code>try</code>/<code>catch</code> sees every error. The three reads still run one after another, so the time is the same." },
            ],
        },
    },
});

synced("q-34-catch-finally", {
    title: "then, catch, finally, then: which steps run?",
    codeTitle: "chain with catch and finally",
    code: [
        "const result = await findBook(\"Ulysses\")",
        "  .then((book) => { console.log(\"then 1:\", book); return book; })",
        "  .catch((err) => { console.log(\"catch:\", err.message); return \"Emma\"; })",
        "  .finally(() => { console.log(\"finally\"); return \"ignored\"; })",
        "  .then((book) => { console.log(\"then 2:\", book); return book.length; });",
        "console.log(\"result:\", result);",
        "await Promise.resolve(\"Dune\")",
        "  .finally(() => { throw new Error(\"cleanup failed\"); })",
        "  .catch((err) => console.log(\"after finally:\", err.message));",
    ],
    panes: ["Promise after each step", "Console"],
    steps: [
        { l: 1, v: { "Promise after each step": ["!findBook: rejected"] }, t: [["L1", "findBook(\"Ulysses\")", "rejected"]], p: ["Start", "is-out"], n: "<code>findBook(\"Ulysses\")</code> rejects with <code>Ulysses is out of stock</code>. The chain starts on the error side." },
        { l: { 2: "is-out" }, v: { "Promise after each step": ["findBook: rejected", "!then 1: skipped, rejected"] }, t: [["L2", "has a rejection handler?", "no"]], p: ["Skipped", "is-out"], n: "This <code>.then</code> has only a function for success. It does not run. The promise it returns is rejected with the same error." },
        { l: 3, v: { "Promise after each step": ["findBook: rejected", "then 1: skipped, rejected", "*catch: handler runs"], Console: ["+catch: Ulysses is out of stock"] }, t: [["L3", "has a rejection handler?", "yes"]], p: ["Catch", "is-act"], n: "<code>.catch</code> is the first step with a rejection handler. It runs and prints <code>catch: Ulysses is out of stock</code>." },
        { l: { 3: "is-done" }, v: { "Promise after each step": ["findBook: rejected", "then 1: skipped, rejected", "+catch: fulfilled, \"Emma\""] }, t: [["L3", "return \"Emma\"", "fulfilled"]], p: ["Repaired", "is-done"], n: "The handler returns a normal value. So the promise after <code>.catch</code> is <b>fulfilled</b> with <code>\"Emma\"</code>. The chain is back on the success side." },
        { l: 4, v: { "Promise after each step": ["findBook: rejected", "then 1: skipped, rejected", "+catch: fulfilled, \"Emma\"", "*finally: handler runs"], Console: ["+catch: Ulysses is out of stock", "+finally"] }, t: [["L4", "onFinally()", "no argument"]], p: ["Finally", "is-act"], n: "<code>.finally</code> runs in both cases. Its function gets no argument, so it cannot see <code>\"Emma\"</code>. It prints <code>finally</code>." },
        { l: { 4: "is-done" }, v: { "Promise after each step": ["findBook: rejected", "then 1: skipped, rejected", "+catch: fulfilled, \"Emma\"", "+finally: fulfilled, \"Emma\""] }, t: [["L4", "return \"ignored\"", "dropped"]], p: ["Passed on", "is-done"], n: "The return value <code>\"ignored\"</code> is thrown away. The promise after <code>.finally</code> has the value from before it: <code>\"Emma\"</code>." },
        { l: 5, v: { "Promise after each step": ["findBook: rejected", "then 1: skipped, rejected", "+catch: fulfilled, \"Emma\"", "+finally: fulfilled, \"Emma\"", "+then 2: fulfilled, 4"], Console: ["+catch: Ulysses is out of stock", "+finally", "+then 2: Emma"] }, t: [["L5", "book → \"Emma\"", "runs"], ["L5", "\"Emma\".length", "4"]], p: ["Then 2", "is-act"], n: "The last <code>.then</code> runs with <code>\"Emma\"</code>, prints <code>then 2: Emma</code> and returns the length, <code>4</code>." },
        { l: 6, v: { Console: ["+catch: Ulysses is out of stock", "+finally", "+then 2: Emma", "+result: 4"] }, t: [["L6", "result", "4"]], p: ["Output", "is-done"], n: "<code>await</code> gives the value of the last promise: <code>result: 4</code>." },
        { l: { 8: "is-out", 7: "is-cmp" }, v: { "Promise after each step": ["+resolve: fulfilled, \"Dune\"", "!finally throws: rejected"] }, t: [["L7", "Promise.resolve(\"Dune\")", "fulfilled"], ["L8", "throw in finally", "rejected"]], p: ["Finally throws", "is-out"], n: "A second, short chain. Here <code>.finally</code> throws. That is the one way it changes the outcome: the promise after it is rejected, and <code>\"Dune\"</code> is lost." },
        { l: 9, v: { "Promise after each step": ["+resolve: fulfilled, \"Dune\"", "!finally throws: rejected", "+catch: fulfilled"], Console: ["+catch: Ulysses is out of stock", "+finally", "+then 2: Emma", "+result: 4", "+after finally: cleanup failed"] }, t: [["L9", "err.message", "cleanup failed"]], p: ["Caught", "is-done"], n: "The <code>.catch</code> after it receives the new error and prints <code>after finally: cleanup failed</code>." },
        { l: { 3: "is-done", 4: "is-cmp", 8: "is-out" }, v: { "Promise after each step": ["+catch + return: repairs", "~finally: passes the value on", "!finally + throw: rejects"] }, t: [["L3", "catch returns a value", "fulfilled"], ["L4", "finally returns a value", "ignored"], ["L8", "finally throws", "rejected"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> A rejection skips every step without a rejection handler. <code>.catch</code> that returns a value repairs the chain. <code>.finally</code> is for clean-up only: its return value is ignored, and only a throw in it changes the result." },
    ],
});

synced("q-36-timeout-race", {
    title: "A 10 ms limit for a search that needs 30 ms",
    options: [
        { value: "race", label: "1. Promise.race only" },
        { value: "abort", label: "2. Hand the signal to the work" },
    ],
    panes: ["Timers", "Promises", "log", "Console"],
    empty: { log: "[]" },
    variants: {
        race: {
            codeTitle: "race against a timeout",
            code: [
                "const slowSearch = async (query) => {",
                "  await wait(30);",
                "  log.push(`search \"${query}\" finished`);",
                "  return [`results for ${query}`];",
                "};",
                "const withTimeout = (promise, ms) => {",
                "  const signal = AbortSignal.timeout(ms);",
                "  const timeout = new Promise((_, reject) => {",
                "    signal.addEventListener(\"abort\", () => reject(signal.reason), { once: true });",
                "  });",
                "  return Promise.race([promise, timeout]);",
                "};",
                "try { await withTimeout(slowSearch(\"dune\"), 10); }",
                "catch (err) { console.log(err.name); }",
            ],
            steps: [
                { l: [13, 1], v: { Promises: ["~search: pending"] }, t: [["L13", "slowSearch(\"dune\")", "starts first"]], p: ["Start work", "is-act"], n: "The argument is evaluated first, so <code>slowSearch(\"dune\")</code> starts before <code>withTimeout</code> runs. It gets no signal." },
                { l: 2, v: { Timers: ["~wait: 30 ms"] }, t: [["L2", "await wait(30)", "paused"]], p: ["Work waits", "is-cmp"], n: "The search pauses on a timer of 30 ms." },
                { l: 7, v: { Timers: ["wait: 30 ms", "~signal: 10 ms"] }, t: [["L7", "AbortSignal.timeout(10)", "signal"]], p: ["Limit", "is-act"], n: "<code>AbortSignal.timeout(10)</code> returns a signal that aborts by itself after 10 ms." },
                { l: [9, 8], v: { Promises: ["search: pending", "~timeout: pending"] }, t: [["L9", "on abort → reject(signal.reason)", "listening"]], p: ["Timeout promise", "is-cmp"], n: "A second promise listens to the signal. It rejects with <code>signal.reason</code> when the signal aborts." },
                { l: 11, v: { Promises: ["search: pending", "timeout: pending", "*race: pending"] }, t: [["L11", "Promise.race([search, timeout])", "pending"]], p: ["Race", "is-act"], n: "<code>Promise.race</code> settles like the first of the two that settles." },
                { l: { 9: "is-out" }, v: { Timers: ["~wait: 30 ms"], Promises: ["search: pending", "!timeout: TimeoutError", "!race: TimeoutError"] }, t: [["L9", "10 ms: signal aborts", "reject"], ["L11", "race settles with timeout", "rejected"]], p: ["10 ms", "is-out"], n: "After 10 ms the signal aborts. The timeout promise rejects, and so does the race. The timer of the search is still there." },
                { l: 14, v: { Console: ["+TimeoutError"] }, t: [["L14", "err.name", "TimeoutError"]], p: ["Caught", "is-done"], n: "The caller prints <code>TimeoutError</code> on time. So far all looks right." },
                { l: { 3: "is-out", 2: "is-cmp" }, v: { Timers: [], Promises: ["!search: fulfilled, unused", "timeout: TimeoutError", "race: TimeoutError"], log: ["!search \"dune\" finished"] }, t: [["L2", "30 ms: wait is over", "resumes"], ["L3", "log.push(…)", "still runs"]], p: ["30 ms", "is-out"], n: "After 30 ms the search resumes and finishes. Nobody told it to stop. Its result goes nowhere." },
                { l: { 11: "is-out" }, v: { Console: ["+TimeoutError", "!log: [ 'search \"dune\" finished' ]"] }, t: [["L11", "race stops the work?", "no"]], p: ["Wasted work", "is-out"], n: "<b>Conclusion.</b> <code>Promise.race</code> only stops waiting. The losing work runs to its end and still uses time, memory and a connection. To stop the work, it must receive the signal." },
            ],
        },
        abort: {
            codeTitle: "signal reaches the work",
            code: [
                "const slowSearch = async (query, signal) => {",
                "  await wait(30, signal);",
                "  log.push(`search \"${query}\" finished`);",
                "  return [`results for ${query}`];",
                "};",
                "const withTimeout = (start, ms) => {",
                "  const signal = AbortSignal.timeout(ms);",
                "  const timeout = new Promise((_, reject) => {",
                "    signal.addEventListener(\"abort\", () => reject(signal.reason), { once: true });",
                "  });",
                "  return Promise.race([start(signal), timeout]);",
                "};",
                "try { await withTimeout((signal) => slowSearch(\"dune\", signal), 10); }",
                "catch (err) { console.log(err.name); }",
            ],
            steps: [
                { l: 13, v: { Promises: ["start: not called yet"] }, t: [["L13", "withTimeout(start, 10)", "a function"]], p: ["Call", "is-act"], n: "This time <code>withTimeout</code> gets a function, not a promise. The work has not started, so the signal can be made first." },
                { l: 7, v: { Timers: ["~signal: 10 ms"] }, t: [["L7", "AbortSignal.timeout(10)", "signal"]], p: ["Limit", "is-act"], n: "The signal is created. It will abort after 10 ms." },
                { l: [9, 8], v: { Promises: ["~timeout: pending"] }, t: [["L9", "on abort → reject(signal.reason)", "listening"]], p: ["Timeout promise", "is-cmp"], n: "As before, a promise rejects when the signal aborts." },
                { l: [11, 1], v: { Promises: ["~search: pending", "timeout: pending"] }, t: [["L11", "start(signal)", "work starts"]], p: ["Start work", "is-act"], n: "<code>start(signal)</code> calls <code>slowSearch(\"dune\", signal)</code>. The work now holds the same signal." },
                { l: 2, v: { Timers: ["signal: 10 ms", "~wait: 30 ms, listens"] }, t: [["L2", "await wait(30, signal)", "paused"]], p: ["Work waits", "is-cmp"], n: "<code>wait</code> sets a timer of 30 ms and also listens to the signal." },
                { l: 11, v: { Promises: ["search: pending", "timeout: pending", "*race: pending"] }, t: [["L11", "Promise.race([search, timeout])", "pending"]], p: ["Race", "is-act"], n: "The race is the same as before." },
                { l: { 9: "is-out", 2: "is-out" }, v: { Timers: ["!wait: cleared"], Promises: ["!search: TimeoutError", "!timeout: TimeoutError", "!race: TimeoutError"] }, t: [["L9", "10 ms: signal aborts", "reject"], ["L2", "wait: clearTimeout + reject", "stopped"]], p: ["10 ms", "is-out"], n: "After 10 ms the signal aborts. The race rejects, and <code>wait</code> clears its timer and rejects too. The search throws at line 2." },
                { l: { 3: "is-out", 4: "is-out" }, v: { Timers: [], Promises: ["search: TimeoutError", "timeout: TimeoutError", "race: TimeoutError"] }, t: [["L3", "log.push(…)", "never runs"]], p: ["Work stopped", "is-done"], n: "Lines 3 and 4 never run. No timer is left, and <code>log</code> stays empty." },
                { l: 14, v: { Console: ["+TimeoutError"] }, t: [["L14", "err.name", "TimeoutError"]], p: ["Caught", "is-done"], n: "The caller prints <code>TimeoutError</code>, the same as in the first version." },
                { l: { 11: "is-done", 2: "is-done" }, v: { Console: ["+TimeoutError", "+log: []"] }, t: [["L2", "work listens to signal?", "yes"]], p: ["Clean stop", "is-done"], n: "<b>Conclusion.</b> One signal does two jobs: it ends the wait of the caller and it stops the work. The price is that every slow step must accept a signal. <code>fetch</code> already does." },
            ],
        },
    },
});

synced("q-37-shared-counter", {
    title: "Two workers add to one shared counter",
    codeTitle: "Atomics.add on shared memory",
    code: [
        "if (isMainThread) {",
        "  const shared = new SharedArrayBuffer(4);",
        "  const sold = new Int32Array(shared);",
        "  const tills = [1, 2].map(() =>",
        "    new Worker(new URL(import.meta.url), { workerData: shared }));",
        "  await Promise.all(tills.map(finished));",
        "  console.log(\"sold:\", Atomics.load(sold, 0));",
        "} else {",
        "  const sold = new Int32Array(workerData);",
        "  for (let i = 0; i < 100_000; i++) Atomics.add(sold, 0, 1);",
        "}",
    ],
    panes: ["Main thread", "Worker A", "Worker B", "Shared sold[0]"],
    empty: { "Worker A": "not started", "Worker B": "not started" },
    steps: [
        { l: 2, v: { "Main thread": ["*shared: 4 bytes"], "Shared sold[0]": ["0"] }, t: [["L2", "new SharedArrayBuffer(4)", "4 bytes"]], p: ["Allocate", "is-act"], n: "The main thread makes a block of 4 shared bytes. That is room for one 32-bit counter. It starts at <code>0</code>." },
        { l: 3, v: { "Main thread": ["shared: 4 bytes", "*sold: Int32Array view"], "Shared sold[0]": ["~0"] }, t: [["L3", "new Int32Array(shared)", "1 slot"]], p: ["View", "is-act"], n: "A buffer is only bytes. The <code>Int32Array</code> view reads them as one number, <code>sold[0]</code>." },
        { l: [5, 4], v: { "Worker A": ["~starting"], "Worker B": ["~starting"] }, t: [["L5", "workerData: shared", "same memory"]], p: ["Start 2 workers", "is-cmp"], n: "The same file starts twice as a worker. <code>workerData: shared</code> gives both workers the same memory, not a copy." },
        { l: 6, v: { "Main thread": ["shared: 4 bytes", "sold: Int32Array view", "~await: 2 exits"] }, t: [["L6", "Promise.all(2 exit events)", "pending"]], p: ["Main waits", "is-cmp"], n: "The main thread waits for the <code>exit</code> event of both workers." },
        { l: 9, v: { "Worker A": ["*sold: its own view"], "Worker B": ["*sold: its own view"] }, t: [["L9", "new Int32Array(workerData)", "view"]], p: ["Worker views", "is-act"], n: "In a worker, <code>isMainThread</code> is <code>false</code>. Each worker puts its own view over the shared bytes." },
        { l: 10, v: { "Worker A": ["sold: its own view", "*add: 0 → 1"], "Shared sold[0]": ["*1"] }, t: [["L10", "A: Atomics.add(sold, 0, 1)", "returns 0"]], p: ["A adds", "is-act"], n: "One possible order: worker A adds first. <code>Atomics.add</code> reads, adds and writes as <b>one</b> step and returns the old value, <code>0</code>." },
        { l: 10, v: { "Worker B": ["sold: its own view", "*add: 1 → 2"], "Shared sold[0]": ["*2"] }, t: [["L10", "B: Atomics.add(sold, 0, 1)", "returns 1"]], p: ["B adds", "is-act"], n: "Worker B adds at almost the same time. It cannot get between A's read and A's write, so it sees <code>1</code> and writes <code>2</code>. Nothing is lost." },
        { l: { 10: "is-done" }, v: { "Worker A": ["+100,000 adds done"], "Worker B": ["+100,000 adds done"], "Shared sold[0]": ["+200000"] }, t: [["L10", "100,000 + 100,000 atomic adds", "200000"]], p: ["Loops done", "is-done"], n: "Both loops run to their end, in any mix of turns. Every add counts, so the slot holds <code>200000</code>." },
        { l: 6, v: { "Main thread": ["shared: 4 bytes", "sold: Int32Array view", "+2 exits received"], "Worker A": ["exited"], "Worker B": ["exited"] }, t: [["L6", "both workers exited", "resumes"]], p: ["Main resumes", "is-act"], n: "A worker exits when its code is done. After both <code>exit</code> events the main thread goes on." },
        { l: 7, v: { "Main thread": ["shared: 4 bytes", "sold: Int32Array view", "+prints sold: 200000"], "Shared sold[0]": ["+200000 = 2 × 100,000"] }, t: [["L7", "Atomics.load(sold, 0)", "200000"]], p: ["Output", "is-done"], n: "<b>Conclusion.</b> The main thread reads <code>sold: 200000</code> straight from the shared memory. With plain <code>sold[0]++</code> two threads can read the same old value and one add is lost. <code>Atomics.add</code> is a little slower per call, but always exact." },
    ],
});

synced("shared-counter-lost-update", {
    title: "Why view[0]++ loses a sale, and Atomics.add does not",
    codeTitle: "three steps vs one step",
    code: [
        "// view[0]++ is really three steps:",
        "const copy = view[0];      // 1. read",
        "const next = copy + 1;     // 2. add",
        "view[0] = next;            // 3. write",
        "",
        "// the fix: one step that cannot be split",
        "Atomics.add(view, 0, 1);",
    ],
    panes: ["Worker A", "Worker B", "Shared view[0]"],
    empty: { "Worker A": "idle", "Worker B": "idle" },
    steps: [
        { l: 1, v: { "Shared view[0]": ["0"] }, t: [["L1", "view[0]", "0"]], p: ["Scene", "is-act"], n: "Two workers each record one sale with <code>view[0]++</code>. The shared slot holds <code>0</code>. After both it should hold <code>2</code>." },
        { l: 2, v: { "Worker A": ["*copy = 0"], "Shared view[0]": ["~0"] }, t: [["L2", "A: copy = view[0]", "0"]], p: ["A reads", "is-act"], n: "Worker A reads the slot and gets <code>0</code>." },
        { l: 2, v: { "Worker B": ["*copy = 0"] }, t: [["L2", "B: copy = view[0]", "0"]], p: ["B reads", "is-act"], n: "Worker B runs on another core at the same time. A has not written yet, so B also reads <code>0</code>." },
        { l: 3, v: { "Worker A": ["copy = 0", "*next = 1"] }, t: [["L3", "A: 0 + 1", "1"]], p: ["A adds", "is-act"], n: "A adds 1 to its own copy: <code>next = 1</code>. The shared slot has not changed." },
        { l: 3, v: { "Worker B": ["copy = 0", "*next = 1"] }, t: [["L3", "B: 0 + 1", "1"]], p: ["B adds", "is-act"], n: "B does the same with its copy and also gets <code>1</code>." },
        { l: 4, v: { "Worker A": ["copy = 0", "next = 1", "+wrote 1"], "Shared view[0]": ["*1"] }, t: [["L4", "A: view[0] = 1", "written"]], p: ["A writes", "is-act"], n: "A writes <code>1</code> to the shared slot. So far this is right." },
        { l: { 4: "is-out" }, v: { "Worker B": ["copy = 0", "next = 1", "!wrote 1 again"], "Shared view[0]": ["!1 (should be 2)"] }, t: [["L4", "B: view[0] = 1", "overwrites"]], p: ["Lost update", "is-out"], n: "B writes its own <code>1</code> over A's <code>1</code>. Two sales happened, but the slot says <code>1</code>. One update is lost." },
        { l: 7, v: { "Worker A": ["*Atomics.add: 0 → 1"], "Worker B": ["~must wait for A"], "Shared view[0]": ["*1"] }, t: [["L7", "A: Atomics.add(view, 0, 1)", "returns 0"]], p: ["A: one step", "is-act"], n: "Start again from <code>0</code>, now with <code>Atomics.add</code>. A reads, adds and writes as one step. B cannot touch the slot in the middle." },
        { l: 7, v: { "Worker A": ["+done"], "Worker B": ["*Atomics.add: 1 → 2"], "Shared view[0]": ["+2"] }, t: [["L7", "B: Atomics.add(view, 0, 1)", "returns 1"]], p: ["B: one step", "is-act"], n: "B's add runs after A's. It sees <code>1</code> and writes <code>2</code>. <code>Atomics.add</code> returns the old value: <code>0</code> for A and <code>1</code> for B." },
        { l: { 4: "is-out", 7: "is-done" }, v: { "Worker A": ["+add returned 0"], "Worker B": ["+add returned 1"], "Shared view[0]": ["+2: both sales counted"] }, t: [["L4", "read, add, write: can be split", "race"], ["L7", "Atomics.add: cannot be split", "safe"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> On shared memory, <code>++</code> is three steps, and another thread can run between them. An <code>Atomics</code> call is one step. It makes one operation safe, not a group of operations." },
    ],
});

synced("q-32-slices", {
    title: "Sum 100,000 items in slices of 25,000",
    codeTitle: "yield with a task",
    code: [
        "const pause = () => new Promise((resolve) => setTimeout(resolve, 0));",
        "",
        "async function sumInSlices(items, size = 25_000) {",
        "  let total = 0;",
        "  for (let i = 0; i < items.length; i++) {",
        "    total += items[i];",
        "    if (i > 0 && i % size === 0) await pause();",
        "  }",
        "  return total;",
        "}",
    ],
    panes: ["Call stack", "Task queue", "Page", "Variables"],
    steps: [
        { l: [4, 3], v: { "Call stack": ["*sumInSlices"], Page: ["~wants to paint"], Variables: ["i = 0", "total = 0"] }, t: [["L3", "items.length", "100000"], ["L3", "size", "25000"]], p: ["Call", "is-act"], n: "<code>sumInSlices</code> starts with 100,000 items that are all <code>1</code>. The page wants to paint and handle clicks, but it must wait until the call stack is empty." },
        { l: [6, 5], v: { Page: ["!frozen: stack is busy"], Variables: ["*i = 25000", "*total = 25001"] }, t: [["L7", "i > 0 && i % 25000 === 0", "true"]], p: ["Slice 1", "is-act"], n: "The loop runs from <code>i = 0</code> to <code>i = 25000</code> without a break. At <code>i = 25000</code> the test in line 7 is true for the first time." },
        { l: 7, v: { "Call stack": [], "Task queue": ["~timer: resume sumInSlices"], Page: ["~wants to paint"] }, t: [["L1", "setTimeout(resolve, 0)", "task queued"], ["L7", "await pause()", "paused"]], p: ["Yield", "is-cmp"], n: "<code>pause()</code> sets a timer, which is a <b>task</b>. The <code>await</code> pauses the function, and the call stack becomes empty." },
        { l: { 7: "is-cmp" }, v: { Page: ["+paints, handles clicks"] }, t: [["L7", "stack empty, next task not started", "page runs"]], p: ["Page reacts", "is-done"], n: "Between two tasks the browser can paint and handle input. This gap is why the page stays responsive." },
        { l: [6, 5], v: { "Call stack": ["*sumInSlices"], "Task queue": [], Page: ["!frozen: stack is busy"], Variables: ["*i = 50000", "*total = 50001"] }, t: [["L7", "50000 % 25000 === 0", "true"]], p: ["Slice 2", "is-act"], n: "The timer task runs and resolves the promise. The function resumes and adds the next 25,000 items." },
        { l: 7, v: { "Call stack": [], "Task queue": ["~timer: resume sumInSlices"], Page: ["+paints, handles clicks"] }, t: [["L7", "await pause()", "paused"]], p: ["Yield", "is-cmp"], n: "Second pause. Again the stack is empty and the page gets a turn." },
        { l: [6, 5], v: { "Call stack": ["*sumInSlices"], "Task queue": [], Page: ["!frozen: stack is busy"], Variables: ["*i = 75000", "*total = 75001"] }, t: [["L7", "75000 % 25000 === 0", "true"]], p: ["Slice 3", "is-act"], n: "Third slice, up to <code>i = 75000</code>." },
        { l: 7, v: { "Call stack": [], "Task queue": ["~timer: resume sumInSlices"], Page: ["+paints, handles clicks"] }, t: [["L7", "await pause()", "paused"]], p: ["Yield", "is-cmp"], n: "Third and last pause. There are three pauses in total: at 25000, 50000 and 75000." },
        { l: [6, 5], v: { "Call stack": ["*sumInSlices"], "Task queue": [], Page: ["!frozen: stack is busy"], Variables: ["*i = 99999", "*total = 100000"] }, t: [["L5", "i < 100000 at i = 100000", "false"]], p: ["Slice 4", "is-act"], n: "The last slice runs to <code>i = 99999</code>. Index 100000 does not exist, so there is no fourth pause." },
        { l: { 9: "is-done" }, v: { "Call stack": [], Page: ["+free again"], Variables: ["+total = 100000"] }, t: [["L9", "return total", "100000"]], p: ["Result", "is-done"], n: "<b>Conclusion.</b> The result is <code>100000</code>, and the page could react three times on the way. The pause must be a task (<code>setTimeout</code>): a microtask such as <code>await null</code> runs before the paint and would keep the page frozen. The price is a small delay per pause." },
    ],
});

synced("q-34-settle-once", {
    title: "resolve(1), resolve(2), throw: only the first counts",
    codeTitle: "a promise settles once",
    code: [
        "const p = new Promise((resolve) => {",
        "  resolve(1);",
        "  resolve(2);",
        "  throw new Error(\"ignored\");",
        "});",
        "p.then((value) => console.log(value));",
    ],
    panes: ["Promise p", "Microtask queue", "Console"],
    steps: [
        { l: 1, v: { "Promise p": ["*state: pending"] }, t: [["L1", "new Promise(executor)", "runs at once"]], p: ["Create", "is-act"], n: "<code>new Promise</code> creates a pending promise and runs the executor function right away, on the same call stack." },
        { l: 2, v: { "Promise p": ["+state: fulfilled", "+value: 1"] }, t: [["L2", "resolve(1)", "first call wins"]], p: ["Settle", "is-done"], n: "<code>resolve(1)</code> is the first call. The promise becomes <b>fulfilled</b> with the value <code>1</code>. After this, <code>resolve</code> and <code>reject</code> are both switched off." },
        { l: { 3: "is-out" }, v: { "Promise p": ["+state: fulfilled", "+value: 1", "!resolve(2): ignored"] }, t: [["L3", "resolve(2)", "no effect"]], p: ["Ignored", "is-out"], n: "<code>resolve(2)</code> does nothing. It does not throw either. The value stays <code>1</code>." },
        { l: { 4: "is-out" }, v: { "Promise p": ["+state: fulfilled", "+value: 1", "resolve(2): ignored", "!throw → reject: ignored"] }, t: [["L4", "throw → constructor calls reject", "no effect"]], p: ["Ignored", "is-out"], n: "The <code>throw</code> ends the executor. The constructor catches the error and calls <code>reject</code> with it. But <code>reject</code> is switched off too, so the error disappears." },
        { l: 5, v: { "Promise p": ["+state: fulfilled", "+value: 1"] }, t: [["L5", "p", "fulfilled, 1"]], p: ["Returned", "is-act"], n: "The constructor returns the promise. No error reaches the code outside." },
        { l: 6, v: { "Microtask queue": ["~log(1)"] }, t: [["L6", "p.then(handler) on a fulfilled p", "microtask"]], p: ["Queue", "is-cmp"], n: "<code>p</code> is already fulfilled, so <code>.then</code> puts its handler in the microtask queue with the value <code>1</code>." },
        { l: 6, v: { "Microtask queue": [], Console: ["+1"] }, t: [["L6", "value", "1"]], p: ["Output", "is-done"], n: "When the script is done, the microtask runs and prints <code>1</code>." },
        { l: { 2: "is-done", 3: "is-out", 4: "is-out" }, v: { "Promise p": ["+settled once, with 1", "!2 and the Error: dropped"] }, t: [["L2", "first call", "wins"], ["L3", "every later resolve / reject / throw", "ignored"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> A promise settles at most once, and nothing can change it later. This is what makes a promise safe to hand to other code. The other side: a mistake after the first <code>resolve</code>, like this <code>throw</code>, is silent." },
    ],
});

synced("q-35-first-await", {
    title: "An async function runs at once until its first await",
    codeTitle: "print order 1 2 3 4",
    code: [
        "async function work() {",
        "  console.log(2);",
        "  await null;",
        "  console.log(4);",
        "}",
        "console.log(1);",
        "work();",
        "console.log(3);",
    ],
    panes: ["Call stack", "Microtask queue", "Console"],
    steps: [
        { l: 1, v: { "Call stack": ["*script"] }, t: [["L1", "async function work", "defined only"]], p: ["Define", "is-act"], n: "The script starts. Lines 1 to 5 only define <code>work</code>. Nothing inside it runs yet." },
        { l: 6, v: { Console: ["+1"] }, t: [["L6", "console.log(1)", "1"]], p: ["Sync", "is-act"], n: "The first line that runs prints <code>1</code>." },
        { l: 7, v: { "Call stack": ["*work", "script"] }, t: [["L7", "work()", "called now"]], p: ["Call", "is-act"], n: "<code>work()</code> is called. An <code>async</code> function starts like a normal function: at once, on the call stack." },
        { l: 2, v: { Console: ["+1", "+2"] }, t: [["L2", "console.log(2)", "2"]], p: ["Still sync", "is-act"], n: "So <code>2</code> is printed right away. This is the line that surprises most people." },
        { l: 3, v: { "Call stack": ["*script"], "Microtask queue": ["~resume work at line 4"] }, t: [["L3", "await null", "paused"]], p: ["Pause", "is-cmp"], n: "<code>await</code> pauses <code>work</code>, even for a value that is not a promise. The rest of the function is queued as a microtask. <code>work()</code> returns a pending promise to the script." },
        { l: 8, v: { Console: ["+1", "+2", "+3"] }, t: [["L8", "console.log(3)", "3"]], p: ["Sync", "is-act"], n: "The script goes on with the next line and prints <code>3</code>." },
        { l: { 8: "is-done" }, v: { "Call stack": [] }, t: [["L8", "script finished, stack empty", "drain microtasks"]], p: ["Stack empty", "is-cmp"], n: "The script is finished and the call stack is empty. Now the engine runs the waiting microtasks." },
        { l: 4, v: { "Call stack": ["*work (resumed)"], "Microtask queue": [], Console: ["+1", "+2", "+3", "+4"] }, t: [["L4", "console.log(4)", "4"]], p: ["Resume", "is-act"], n: "<code>work</code> resumes after the <code>await</code> and prints <code>4</code>." },
        { l: { 2: "is-done", 4: "is-cmp" }, v: { "Call stack": [], Console: ["+1", "+2", "+3", "+4"], "Microtask queue": ["+before await: runs at once", "~after await: a microtask"] }, t: [["L2", "before the first await", "synchronous"], ["L4", "after the await", "microtask"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> The output is <code>1 2 3 4</code>. The part of an <code>async</code> function before its first <code>await</code> runs synchronously. Everything after it runs later, as a microtask, after the current synchronous code." },
    ],
});

/* ==== pack: q-unit8 ==== */

/* ---- Unit 8 additions: questions 38, 39, 42, 43, 44 and animations for existing questions ---- */

synced("q-38-circular-import", {
    title: "cart and pricing import each other: who runs first?",
    options: [
        { value: "esm", label: "ES modules: ReferenceError" },
        { value: "cjs", label: "CommonJS: NaN" },
        { value: "fixed", label: "Fixed: a third module" },
    ],
    variants: {
        esm: {
            codeTitle: "ESM cycle",
            code: [
                "// cart.mjs",
                "import { withTax } from \"./pricing.mjs\";",
                "export const TAX_RATE = 0.25;",
                "export const cartTotal = (books) =>",
                "  books.reduce((sum, b) => sum + withTax(b.price), 0);",
                "// pricing.mjs",
                "import { TAX_RATE } from \"./cart.mjs\";",
                "const factor = 1 + TAX_RATE;",
                "export const withTax = (price) => price * factor;",
            ],
            panes: ["Modules", "Bindings of cart.mjs", "Result"],
            steps: [
                { l: 1, v: { Modules: ["*cart.mjs: asked for"] }, t: [["L1", "import(\"cart.mjs\")", "start"]], p: ["Start", "is-act"], n: "The program asks for <code>cart.mjs</code>. An ES module is not run at once. Node.js first reads the file and looks for its imports." },
                { l: 2, v: { Modules: ["~cart.mjs: read", "*pricing.mjs: asked for"] }, t: [["L2", "cart.mjs needs pricing.mjs", "arrow 1"]], p: ["Read", "is-act"], n: "Line 2 says that <code>cart.mjs</code> needs <code>pricing.mjs</code>. So that file is read too. No line of code has run yet." },
                { l: [7, 2], v: { Modules: ["~cart.mjs: read", "~pricing.mjs: read"], "Bindings of cart.mjs": ["~TAX_RATE: no value yet", "~cartTotal: no value yet"] }, t: [["L7", "pricing.mjs needs cart.mjs", "arrow 2"], ["L2", "cart → pricing → cart", "a circle"]], p: ["Circle", "is-cmp"], n: "<code>pricing.mjs</code> needs <code>cart.mjs</code> back. The circle is closed. All exported names now exist, but none has a value." },
                { l: 8, v: { Modules: ["~cart.mjs: waits", "*pricing.mjs: runs first"] }, t: [["L2", "an import runs before its importer", "pricing first"]], p: ["Run", "is-act"], n: "Now the code runs. A module runs only after the modules it imports. <code>cart.mjs</code> is already on its way, so <code>pricing.mjs</code> goes first." },
                { l: { 8: "is-out" }, v: { "Bindings of cart.mjs": ["!TAX_RATE: no value yet", "cartTotal: no value yet"] }, t: [["L8", "1 + TAX_RATE", "no value"], ["L3", "has line 3 run?", "no"]], p: ["Dead zone", "is-out"], n: "Line 8 reads <code>TAX_RATE</code>. Line 3 of <code>cart.mjs</code> has not run, so the <code>const</code> is still in its temporal dead zone." },
                { l: { 8: "is-out" }, v: { Modules: ["~cart.mjs: waits", "!pricing.mjs: threw"], Result: ["!ReferenceError"] }, t: [["L8", "Cannot access 'TAX_RATE' before initialization", "throws"]], p: ["Throws", "is-out"], n: "Reading it throws a <code>ReferenceError</code>. <code>pricing.mjs</code> stops on its first real line." },
                { l: { 3: "is-out", 4: "is-out" }, v: { Modules: ["!cart.mjs: never ran", "!pricing.mjs: threw"], Result: ["ReferenceError", "!import() rejects"] }, t: [["L3", "TAX_RATE = 0.25", "never runs"]], p: ["Rejected", "is-out"], n: "Because its import failed, <code>cart.mjs</code> never runs. The whole <code>import()</code> rejects and the app does not start." },
                { l: { 7: "is-cmp", 8: "is-out" }, v: { Modules: ["cart.mjs", "pricing.mjs"], Result: ["+fails at load time", "+clear error message"] }, t: [["L8", "top-level read of a circular import", "the bug"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> In a circular import one module runs before the other has any values. ES modules stop with a clear error at load time, which is better than a wrong number later." },
            ],
        },
        cjs: {
            codeTitle: "CommonJS cycle",
            code: [
                "// cart.cjs",
                "const { withTax } = require(\"./pricing.cjs\");",
                "exports.TAX_RATE = 0.25;",
                "exports.cartTotal = (books) =>",
                "  books.reduce((sum, b) => sum + withTax(b.price), 0);",
                "// pricing.cjs",
                "const cart = require(\"./cart.cjs\");",
                "const factor = 1 + cart.TAX_RATE;",
                "exports.withTax = (price) => price * factor;",
            ],
            panes: ["Modules", "exports of cart.cjs", "Result"],
            empty: { "exports of cart.cjs": "{ } empty" },
            steps: [
                { l: 2, v: { Modules: ["*cart.cjs: line 2"] }, t: [["L1", "require(\"cart.cjs\")", "start"], ["L1", "cart exports = {}", "empty"]], p: ["Start", "is-act"], n: "<code>require</code> runs a file line by line, at once. Node.js gives <code>cart.cjs</code> an empty <code>exports</code> object and starts at line 2." },
                { l: 7, v: { Modules: ["~cart.cjs: paused, line 2", "*pricing.cjs: line 7"] }, t: [["L2", "require(\"./pricing.cjs\")", "run it now"]], p: ["Nested", "is-act"], n: "Line 2 needs <code>pricing.cjs</code>. <code>cart.cjs</code> stops in the middle of line 2, and <code>pricing.cjs</code> starts." },
                { l: [7, 3], v: { Modules: ["~cart.cjs: paused, line 2", "*pricing.cjs: line 7"], "exports of cart.cjs": [], Result: ["~pricing sees: []"] }, t: [["L7", "cart.cjs already started?", "yes"], ["L7", "Object.keys(cart)", "[]"]], p: ["Half-filled", "is-cmp"], n: "<code>pricing.cjs</code> asks for <code>cart.cjs</code>. It has started but not finished, so <code>require</code> returns its <code>exports</code> as it is now: empty. Line 3 has not run." },
                { l: { 8: "is-out" }, v: { Modules: ["~cart.cjs: paused, line 2", "*pricing.cjs: line 8"], Result: ["pricing sees: []", "!factor = NaN"] }, t: [["L8", "cart.TAX_RATE", "undefined"], ["L8", "1 + undefined", "NaN"]], p: ["NaN", "is-out"], n: "<code>cart.TAX_RATE</code> is <code>undefined</code>, and <code>1 + undefined</code> is <code>NaN</code>. Nothing throws. Node.js only prints a warning." },
                { l: 9, v: { Modules: ["~cart.cjs: paused, line 2", "+pricing.cjs: done"] }, t: [["L9", "exports.withTax = price * NaN", "saved"]], p: ["Saved", "is-act"], n: "<code>pricing.cjs</code> finishes. Its <code>withTax</code> keeps the broken <code>factor</code> for ever." },
                { l: 3, v: { Modules: ["*cart.cjs: line 3", "pricing.cjs: done"], "exports of cart.cjs": ["+TAX_RATE: 0.25"] }, t: [["L3", "exports.TAX_RATE = 0.25", "too late"]], p: ["Too late", "is-cmp"], n: "Back in <code>cart.cjs</code>, line 3 sets <code>TAX_RATE</code>. It is too late: <code>factor</code> was worked out before." },
                { l: 4, v: { Modules: ["+cart.cjs: done", "pricing.cjs: done"], "exports of cart.cjs": ["TAX_RATE: 0.25", "+cartTotal: function"] }, t: [["L4", "exports.cartTotal", "saved"]], p: ["Loaded", "is-done"], n: "<code>cart.cjs</code> finishes too. Both files loaded without an error." },
                { l: { 5: "is-out" }, v: { Result: ["pricing sees: []", "factor = NaN", "!cartTotal → NaN"] }, t: [["L5", "12 * NaN + 8 * NaN", "NaN"]], p: ["Wrong", "is-out"], n: "<code>cartTotal</code> for Dune (12) and Emma (8) returns <code>NaN</code>. The customer sees it; the program never complained." },
                { l: { 7: "is-cmp", 8: "is-out" }, v: { Result: ["!no error, wrong number", "~only a warning"] }, t: [["L7", "require() of an unfinished module", "half-filled exports"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> In a CommonJS cycle, <code>require</code> returns an unfinished <code>exports</code> object. The program keeps running with <code>undefined</code>, so the bug shows up far from its cause." },
            ],
        },
        fixed: {
            codeTitle: "no cycle",
            code: [
                "// config.mjs",
                "export const TAX_RATE = 0.25;",
                "// pricing.mjs",
                "import { TAX_RATE } from \"./config.mjs\";",
                "const factor = 1 + TAX_RATE;",
                "export const withTax = (price) => price * factor;",
                "// cart.mjs",
                "import { withTax } from \"./pricing.mjs\";",
                "export const cartTotal = (books) =>",
                "  books.reduce((sum, b) => sum + withTax(b.price), 0);",
            ],
            panes: ["Modules", "Values", "Result"],
            steps: [
                { l: [8, 4], v: { Modules: ["~cart.mjs: read", "~pricing.mjs: read", "~config.mjs: read"] }, t: [["L8", "cart → pricing", "arrow 1"], ["L4", "pricing → config", "arrow 2"]], p: ["Read", "is-act"], n: "The shared value now lives in <code>config.mjs</code>, which imports nothing. The arrows go one way: cart, pricing, config." },
                { l: 2, v: { Modules: ["~cart.mjs: waits", "~pricing.mjs: waits", "*config.mjs: runs first"], Values: ["*TAX_RATE = 0.25"] }, t: [["L2", "TAX_RATE = 0.25", "set"]], p: ["Run", "is-act"], n: "The module at the end of the chain runs first. <code>TAX_RATE</code> gets its value before anyone reads it." },
                { l: 5, v: { Modules: ["~cart.mjs: waits", "*pricing.mjs: runs", "+config.mjs: done"], Values: ["TAX_RATE = 0.25", "*factor = 1.25"] }, t: [["L5", "1 + 0.25", "1.25"]], p: ["Run", "is-act"], n: "<code>pricing.mjs</code> runs next. The read on line 5 now finds <code>0.25</code>, so <code>factor</code> is <code>1.25</code>." },
                { l: 6, v: { Modules: ["~cart.mjs: waits", "+pricing.mjs: done", "config.mjs: done"], Values: ["TAX_RATE = 0.25", "factor = 1.25", "*withTax: function"] }, t: [["L6", "withTax = price * 1.25", "ready"]], p: ["Ready", "is-act"], n: "<code>withTax</code> is ready, and <code>pricing.mjs</code> is done." },
                { l: 9, v: { Modules: ["+cart.mjs: done", "pricing.mjs: done", "config.mjs: done"], Values: ["TAX_RATE = 0.25", "factor = 1.25", "withTax: function", "*cartTotal: function"] }, t: [["L9", "cartTotal defined", "import() resolves"]], p: ["Loaded", "is-done"], n: "<code>cart.mjs</code> runs last. All three modules are loaded, and <code>import()</code> resolves." },
                { l: 10, v: { Result: ["*Dune: 12 * 1.25 = 15"] }, t: [["L10", "0 + withTax(12)", "15"]], p: ["Call", "is-act"], n: "<code>cartTotal</code> starts with Dune: <code>12 * 1.25</code> is <code>15</code>." },
                { l: 10, v: { Result: ["Dune: 12 * 1.25 = 15", "*Emma: 8 * 1.25 = 10", "+total: 25"] }, t: [["L10", "15 + withTax(8)", "25"]], p: ["Output", "is-done"], n: "Emma adds <code>10</code>. The total is <code>25</code>, the expected number." },
                { l: { 2: "is-done", 4: "is-done", 8: "is-done" }, v: { Modules: ["+cart → pricing → config", "+no arrow points back"] }, t: [["L4", "imports form a line, not a circle", "safe"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Break a circular import by moving the shared value into a module that imports nothing. It costs one small file, and the load order stops being a risk." },
            ],
        },
    },
});

synced("q-39-listener-leak", {
    title: "A listener keeps the pages of a closed preview alive",
    options: [
        { value: "leak", label: "Leak: listener never removed" },
        { value: "signal", label: "Fix: abort() on close" },
    ],
    panes: ["Listeners on shop", "Kept in memory", "Console"],
    empty: { "Listeners on shop": "none", "Kept in memory": "nothing", Console: "no output" },
    variants: {
        leak: {
            codeTitle: "the leak",
            code: [
                "const shop = new EventTarget();",
                "function openPreview(title) {",
                "  const pages = new Array(1000).fill(`${title} page`);",
                "  shop.addEventListener(\"price-change\", () =>",
                "    console.log(title, \"redraws\", pages.length, \"pages\"));",
                "}",
                "for (const title of [\"Dune\", \"Emma\", \"Ulysses\"]) openPreview(title);",
                "console.log(getEventListeners(shop, \"price-change\").length);",
                "shop.dispatchEvent(new Event(\"price-change\"));",
            ],
            steps: [
                { l: 1, t: [["L1", "shop lives as long as the page", "long-lived"]], p: ["Start", "is-act"], n: "<code>shop</code> is one object for the whole page, like <code>window</code>. Whatever it holds stays in memory." },
                { l: [3, 7], v: { "Kept in memory": ["*Dune pages: 1000"] }, t: [["L7", "openPreview(\"Dune\")", "call 1"], ["L3", "pages.length", "1000"]], p: ["Open", "is-act"], n: "The first preview opens. It builds <code>pages</code>, an array of 1,000 entries, as a local variable." },
                { l: 4, v: { "Listeners on shop": ["*Dune listener"], "Kept in memory": ["~Dune pages: 1000"] }, t: [["L4", "shop → listener → pages", "a chain"]], p: ["Listen", "is-act"], n: "The listener uses <code>pages</code>, so it is a closure that holds the array. <code>shop</code> holds the listener. A chain from a long-lived object now reaches the pages." },
                { l: { 6: "is-out" }, v: { "Listeners on shop": ["!Dune listener (closed)"], "Kept in memory": ["!Dune pages: 1000"] }, t: [["L6", "listener removed on close?", "no"]], p: ["Leak", "is-out"], n: "The function ends and the preview is closed. Nothing removes the listener, so the 1,000 pages cannot be freed." },
                { l: [7, 4], v: { "Listeners on shop": ["!Dune listener (closed)", "!Emma listener (closed)"], "Kept in memory": ["!Dune pages: 1000", "!Emma pages: 1000"] }, t: [["L7", "openPreview(\"Emma\")", "call 2"]], p: ["Leak", "is-out"], n: "The Emma preview does the same. Two listeners, 2,000 pages." },
                { l: [7, 4], v: { "Listeners on shop": ["!Dune listener (closed)", "!Emma listener (closed)", "!Ulysses listener (closed)"], "Kept in memory": ["!Dune pages: 1000", "!Emma pages: 1000", "!Ulysses pages: 1000"] }, t: [["L7", "openPreview(\"Ulysses\")", "call 3"]], p: ["Leak", "is-out"], n: "And Ulysses. Memory grows by 1,000 pages with every preview." },
                { l: 8, v: { Console: ["!3"] }, t: [["L8", "getEventListeners(shop, …).length", "3"]], p: ["Count", "is-cmp"], n: "All previews are closed, but <code>shop</code> still has <code>3</code> listeners." },
                { l: [9, 5], v: { Console: ["3", "!Dune redraws 1000 pages", "!Emma redraws 1000 pages", "!Ulysses redraws 1000 pages"] }, t: [["L9", "one event, three old listeners run", "wasted work"]], p: ["Symptom", "is-out"], n: "One price change makes three closed previews redraw. A leak wastes time as well as memory." },
                { l: { 4: "is-out", 6: "is-out" }, v: { "Kept in memory": ["!3000 pages, 0 needed"] }, t: [["L4", "addEventListener without a way to remove", "the bug"]], p: ["Summary", "is-out"], n: "<b>Conclusion.</b> A listener on a long-lived object keeps everything its closure uses. If nothing removes it, every open adds memory that is never given back." },
            ],
        },
        signal: {
            codeTitle: "abort on close",
            code: [
                "function openPreview(title) {",
                "  const controller = new AbortController();",
                "  const pages = new Array(1000).fill(`${title} page`);",
                "  const redraw = () => console.log(title, \"redraws\", pages.length, \"pages\");",
                "  shop.addEventListener(\"price-change\", redraw, { signal: controller.signal });",
                "  return { close: () => controller.abort() };",
                "}",
                "const dune = openPreview(\"Dune\");",
                "const emma = openPreview(\"Emma\");",
                "dune.close();",
                "shop.dispatchEvent(new Event(\"price-change\"));",
                "emma.close();",
            ],
            steps: [
                { l: [8, 2, 3], v: { "Kept in memory": ["*Dune pages: 1000"] }, t: [["L8", "openPreview(\"Dune\")", "call 1"], ["L2", "new AbortController()", "one per preview"]], p: ["Open", "is-act"], n: "Each preview now gets its own <code>AbortController</code>, next to its 1,000 pages." },
                { l: 5, v: { "Listeners on shop": ["*Dune listener + signal"], "Kept in memory": ["~Dune pages: 1000"] }, t: [["L5", "{ signal: controller.signal }", "tied together"]], p: ["Listen", "is-act"], n: "The listener is added with the controller's <code>signal</code>. The listener now has a known end." },
                { l: [9, 5], v: { "Listeners on shop": ["~Dune listener + signal", "*Emma listener + signal"], "Kept in memory": ["~Dune pages: 1000", "~Emma pages: 1000"] }, t: [["L9", "openPreview(\"Emma\")", "call 2"]], p: ["Open", "is-act"], n: "The Emma preview opens in the same way. Two previews are open, so two listeners are right." },
                { l: [10, 6], v: { "Listeners on shop": ["*Dune listener: aborting", "~Emma listener + signal"] }, t: [["L10", "dune.close()", "calls abort()"], ["L6", "controller.abort()", "signal aborted"]], p: ["Close", "is-act"], n: "Closing the Dune preview calls <code>controller.abort()</code>." },
                { l: { 6: "is-done" }, v: { "Listeners on shop": ["~Emma listener + signal"], "Kept in memory": ["+Dune pages: can be freed", "~Emma pages: 1000"], Console: ["+listeners: 1"] }, t: [["L6", "listeners after abort", "1"]], p: ["Removed", "is-done"], n: "The aborted signal removes the Dune listener. No chain reaches its pages any more, so the garbage collector may free them. One listener is left." },
                { l: [11, 4], v: { Console: ["listeners: 1", "+Emma redraws 1000 pages"] }, t: [["L11", "one event, one open preview", "1 redraw"]], p: ["Event", "is-done"], n: "A price change now reaches only the open preview: <code>Emma redraws 1000 pages</code>." },
                { l: [12, 6], v: { "Listeners on shop": [], "Kept in memory": ["+Dune pages: can be freed", "+Emma pages: can be freed"], Console: ["listeners: 1", "Emma redraws 1000 pages", "+listeners: 0"] }, t: [["L12", "emma.close()", "abort()"], ["L6", "listeners after abort", "0"]], p: ["Close", "is-done"], n: "Closing Emma removes the last listener. The count is <code>0</code>." },
                { l: { 5: "is-done", 6: "is-done" }, v: { "Kept in memory": ["+0 pages held by shop"] }, t: [["L5", "every add has its abort()", "no leak"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Give every listener an end when you add it. One <code>abort()</code> removes all listeners that share the signal. The price is one small controller per preview." },
            ],
        },
    },
});

synced("q-42-mock-fetch", {
    title: "Testing getStock with a mocked fetch: three paths",
    codeTitle: "mock.method",
    code: [
        "async function getStock(id) {",
        "  const res = await fetch(`https://shop.example.com/books/${id}`);",
        "  if (!res.ok) throw new Error(`HTTP ${res.status}`);",
        "  return (await res.json()).stock;",
        "}",
        "const fake = mock.method(globalThis, \"fetch\",",
        "  async () => Response.json({ id: 1, title: \"Dune\", stock: 3 }));",
        "assert.equal(await getStock(1), 3);",
        "fake.mock.mockImplementationOnce(async () => new Response(\"\", { status: 404 }));",
        "await assert.rejects(getStock(9), { message: \"HTTP 404\" });",
        "fake.mock.mockImplementationOnce(async () => { throw new TypeError(\"fetch failed\"); });",
        "await assert.rejects(getStock(1), TypeError);",
        "fake.mock.restore();",
    ],
    panes: ["globalThis.fetch", "Calls recorded", "Checks"],
    empty: { "Calls recorded": "none", Checks: "none yet" },
    steps: [
        { l: [6, 7], v: { "globalThis.fetch": ["*mock: Dune, stock 3"] }, t: [["L6", "mock.method(globalThis, \"fetch\", fn)", "replaced"]], p: ["Mock", "is-act"], n: "<code>mock.method</code> puts a stand-in in the place of the real <code>fetch</code>. It answers every call with the book Dune, stock <code>3</code>, and it records each call." },
        { l: [2, 8], v: { "globalThis.fetch": ["~mock: Dune, stock 3"], "Calls recorded": ["*1: …/books/1"] }, t: [["L8", "getStock(1)", "call"], ["L2", "fetch(\"…/books/1\")", "mock answers"]], p: ["Path 1", "is-act"], n: "<code>getStock(1)</code> calls <code>fetch</code> and gets the mock. No request leaves the computer. The mock notes the URL." },
        { l: { 3: "is-out", 4: "is-act" }, v: { "Calls recorded": ["1: …/books/1"] }, t: [["L3", "!res.ok → !true", "false"], ["L4", "(await res.json()).stock", "3"]], p: ["200", "is-act"], n: "The answer has status 200, so line 3 does not throw. Line 4 reads the body and returns <code>3</code>." },
        { l: { 8: "is-done" }, v: { Checks: ["+returns the stock: 3"] }, t: [["L8", "assert.equal(3, 3)", "true"]], p: ["Passed", "is-done"], n: "The first check passes: the function returns the stock from the body." },
        { l: 9, v: { "globalThis.fetch": ["*next call: status 404", "mock: Dune, stock 3"] }, t: [["L9", "mockImplementationOnce(…404…)", "next call only"]], p: ["Arrange", "is-act"], n: "<code>mockImplementationOnce</code> changes the answer for the next call only: an empty body with status <code>404</code>." },
        { l: { 2: "is-cmp", 3: "is-out", 10: "is-act" }, v: { "globalThis.fetch": ["mock: Dune, stock 3"], "Calls recorded": ["1: …/books/1", "*2: …/books/9"] }, t: [["L2", "fetch resolves with status 404", "no rejection"], ["L3", "!res.ok → !false", "true"]], p: ["Path 2", "is-out"], n: "<code>fetch</code> does not reject for a 404. The check on line 3 must turn it into an error: <code>HTTP 404</code>." },
        { l: { 10: "is-done" }, v: { "Calls recorded": ["1: …/books/1", "2: …/books/9"], Checks: ["returns the stock: 3", "+404 becomes an error"] }, t: [["L10", "rejects with message \"HTTP 404\"", "true"]], p: ["Passed", "is-done"], n: "<code>assert.rejects</code> waits for the promise and passes, because it rejected with the right message." },
        { l: 11, v: { "globalThis.fetch": ["*next call: throws TypeError", "mock: Dune, stock 3"] }, t: [["L11", "mockImplementationOnce(…throw…)", "next call only"]], p: ["Arrange", "is-act"], n: "Third path: the network is down. The next call to the mock throws a <code>TypeError</code>, as the real <code>fetch</code> does." },
        { l: { 2: "is-out", 12: "is-act" }, v: { "globalThis.fetch": ["mock: Dune, stock 3"], "Calls recorded": ["1: …/books/1", "2: …/books/9", "!3: …/books/1 (threw)"] }, t: [["L2", "await fetch(…)", "rejects"], ["L3", "lines 3 and 4", "never run"]], p: ["Path 3", "is-out"], n: "The <code>await</code> on line 2 throws. Lines 3 and 4 never run, and the error leaves <code>getStock</code> unchanged." },
        { l: { 12: "is-done" }, v: { "Calls recorded": ["1: …/books/1", "2: …/books/9", "3: …/books/1 (threw)"], Checks: ["returns the stock: 3", "404 becomes an error", "+network error passed on"] }, t: [["L12", "rejects with a TypeError", "true"], ["L12", "fake.mock.callCount()", "3"]], p: ["Passed", "is-done"], n: "The third check passes. The mock counted <code>3</code> calls in total." },
        { l: { 13: "is-done" }, v: { "globalThis.fetch": ["+the real fetch again"] }, t: [["L13", "fetch === fake", "false"]], p: ["Restore", "is-done"], n: "<b>Conclusion.</b> A mocked <code>fetch</code> lets you test the good answer, the bad status and the network failure in milliseconds. Always <code>restore()</code> it. The mock cannot tell you what the real server sends." },
    ],
});

{
    const chunkRow = (states, labels = {}) => cellsHTML(["1k", "2k", "3k", "4k", "5k"], states, labels);
    synced("q-43-chunked-render", {
        title: "5,000 rows and one key press: when is the key handled?",
        options: [
            { value: "loop", label: "One long loop" },
            { value: "chunks", label: "Chunks that yield" },
        ],
        panes: ["Task queue", "Console"],
        empty: { "Task queue": "empty", Console: "no output" },
        variants: {
            loop: {
                codeTitle: "one loop",
                code: [
                    "function renderAll() {",
                    "  for (const book of books) rows.push(`<li>${book.title}</li>`);",
                    "}",
                    "setTimeout(() =>",
                    "  console.log(\"key handled after\", rows.length, \"rows\"), 0);",
                    "renderAll();",
                    "console.log(\"render done:\", rows.length);",
                ],
                steps: [
                    { l: 4, h: chunkRow({}), v: { "Task queue": ["~key press"] }, t: [["L4", "rows.length", "0"], ["L4", "key press task", "queued"]], p: ["Queued", "is-cmp"], n: "Each cell is 1,000 rows to build. A key press arrives and waits in the task queue. The timer with delay <code>0</code> stands in for it." },
                    { l: [2, 6], h: chunkRow({ 0: "is-active" }, { 0: "building" }), v: { "Task queue": ["!key press: waiting"] }, t: [["L6", "renderAll()", "on the stack"], ["L2", "rows.length", "1000"]], p: ["Running", "is-act"], n: "<code>renderAll()</code> starts. A task can only start when the stack is empty, so the key press must wait." },
                    { l: 2, h: chunkRow({ 0: "is-done", 1: "is-done", 2: "is-active" }, { 2: "building" }), v: { "Task queue": ["!key press: waiting"] }, t: [["L2", "rows.length", "3000"], ["L2", "stack empty?", "no"]], p: ["Running", "is-act"], n: "3,000 rows are built. The loop never stops, so the stack is never empty. The page does not react." },
                    { l: { 2: "is-done" }, h: chunkRow({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }), v: { "Task queue": ["!key press: waiting"] }, t: [["L2", "rows.length", "5000"]], p: ["Loop done", "is-done"], n: "All 5,000 rows are built. The key press is still in the queue." },
                    { l: 7, h: chunkRow({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }, { 4: "done" }), v: { "Task queue": ["!key press: waiting"], Console: ["*render done: 5000"] }, t: [["L7", "rows.length", "5000"]], p: ["Output", "is-act"], n: "Even the next line runs before the key press, because it belongs to the same run of code." },
                    { l: 5, h: chunkRow({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }, { 4: "key runs here" }), v: { "Task queue": [], Console: ["render done: 5000", "!key handled after 5000 rows"] }, t: [["L5", "stack empty?", "yes"], ["L5", "rows.length", "5000"]], p: ["Too late", "is-out"], n: "Only now is the stack empty. The key press is handled after <code>5000</code> rows." },
                    { l: { 2: "is-out", 6: "is-out" }, h: chunkRow({ 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out", 4: "is-out" }, { 0: "user waits", 4: "until here" }), v: { Console: ["render done: 5000", "key handled after 5000 rows"] }, t: [["L6", "one task for all the work", "blocks input"]], p: ["Summary", "is-out"], n: "<b>Conclusion.</b> One long loop is one task. Nothing else can run until it ends, so the user waits for all 5,000 rows. It is the simplest code and fine for short lists." },
                ],
            },
            chunks: {
                codeTitle: "chunks + yield",
                code: [
                    "const pause = () => globalThis.scheduler?.yield?.()",
                    "  ?? new Promise((resolve) => setTimeout(resolve, 0));",
                    "async function renderInChunks(size = 1000) {",
                    "  for (let start = 0; start < books.length; start += size) {",
                    "    for (const book of books.slice(start, start + size))",
                    "      rows.push(`<li>${book.title}</li>`);",
                    "    if (start + size < books.length) await pause();",
                    "  }",
                    "}",
                    "setTimeout(() =>",
                    "  console.log(\"key handled after\", rows.length, \"rows\"), 0);",
                    "await renderInChunks();",
                ],
                steps: [
                    { l: 10, h: chunkRow({}), v: { "Task queue": ["~key press"] }, t: [["L10", "key press task", "queued"]], p: ["Queued", "is-cmp"], n: "The same 5,000 rows and the same key press in the queue. This time the work is cut into chunks of 1,000." },
                    { l: [6, 12], h: chunkRow({ 0: "is-active" }, { 0: "building" }), v: { "Task queue": ["~key press: waiting"] }, t: [["L4", "start = 0", "chunk 1"], ["L6", "rows.length", "1000"]], p: ["Chunk 1", "is-act"], n: "The first chunk builds rows 1 to 1,000. The key press waits, but only for this one chunk." },
                    { l: 7, h: chunkRow({ 0: "is-done" }, { 0: "pause" }), v: { "Task queue": ["*key press: next", "~rest of the render"] }, t: [["L7", "0 + 1000 < 5000", "true"], ["L7", "await pause()", "steps aside"]], p: ["Yield", "is-cmp"], n: "There is more to do, so the function waits for <code>pause()</code>. That puts the rest of the render <b>behind</b> the key press in the queue and empties the stack." },
                    { l: 11, h: chunkRow({ 0: "is-done" }, { 0: "key runs here" }), v: { "Task queue": ["~rest of the render"], Console: ["+key handled after 1000 rows"] }, t: [["L11", "stack empty?", "yes"], ["L11", "rows.length", "1000"]], p: ["Input", "is-done"], n: "The key press runs now, after <code>1000</code> rows. The user gets an answer while the list is still being built." },
                    { l: [6, 7], h: chunkRow({ 0: "is-done", 1: "is-active" }, { 1: "building" }), v: { "Task queue": [], Console: ["key handled after 1000 rows"] }, t: [["L4", "start = 1000", "chunk 2"], ["L7", "1000 + 1000 < 5000", "true"]], p: ["Chunk 2", "is-act"], n: "The render goes on with rows 1,001 to 2,000, then pauses again. Any new key press would run in that pause." },
                    { l: [6, 7], h: chunkRow({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-active" }, { 3: "building" }), t: [["L4", "start = 3000", "chunk 4"], ["L7", "pauses so far", "3, then 4"]], p: ["Chunk 4", "is-act"], n: "Chunks 3 and 4 work the same way: build 1,000 rows, pause, continue. After chunk 4 the function has paused 4 times." },
                    { l: { 6: "is-act", 7: "is-out" }, h: chunkRow({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-active" }, { 4: "building" }), t: [["L4", "start = 4000", "chunk 5"], ["L7", "4000 + 1000 < 5000", "false"]], p: ["Last chunk", "is-act"], n: "After the last chunk nothing is left, so there is no need to pause." },
                    { l: { 12: "is-done" }, h: chunkRow({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }, { 4: "done" }), v: { Console: ["key handled after 1000 rows", "+render done: 5000 pauses: 4"] }, t: [["L12", "rows.length", "5000"], ["L12", "pauses", "4"]], p: ["Done", "is-done"], n: "The promise resolves. All 5,000 rows are built, with 4 pauses on the way." },
                    { l: { 7: "is-done" }, h: chunkRow({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }, { 0: "user waited", 1: "until here" }), v: { "Task queue": ["+input runs between chunks"] }, t: [["L7", "longest wait for input", "1 chunk"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Chunks that yield keep the longest wait at one chunk, not the whole job. The total work is the same, and other code can run in the pauses, so the data may change under you." },
                ],
            },
        },
    });
}

synced("q-44-retry-backoff", {
    title: "Retry a 503 with backoff, but not a 404 or an abort",
    options: [
        { value: "heal", label: "503, 503, 200: retry" },
        { value: "stop", label: "404 and abort: stop" },
    ],
    codeTitle: "getBooksWithRetry",
    panes: ["Requests", "Decision", "Result"],
    empty: { Requests: "none yet", Decision: "none yet", Result: "pending" },
    variants: {
        heal: {
            codeTitle: "retry + backoff",
            code: [
                "const canHeal = (err) =>",
                "  err instanceof HttpError && [502, 503, 504].includes(err.status);",
                "async function getBooksWithRetry(query,",
                "    { fetchFn, signal, tries = 3, firstWait = 10 } = {}) {",
                "  for (let attempt = 1; ; attempt++) {",
                "    try {",
                "      return await getBooks(query, { fetchFn, signal });",
                "    } catch (err) {",
                "      if (!canHeal(err) || attempt === tries) throw err;",
                "      const wait = firstWait * 2 ** (attempt - 1);",
                "      await sleep(wait, signal);",
                "    }",
                "  }",
                "}",
            ],
            steps: [
                { l: 5, v: { Requests: ["~server: 503, 503, 200"] }, t: [["L5", "attempt = 1", "start"], ["L4", "tries = 3, firstWait = 10", "limits"]], p: ["Start", "is-act"], n: "The server is busy: it will answer 503, 503 and then 200. The function may try <code>3</code> times and waits <code>10</code> ms at first." },
                { l: { 7: "is-out" }, v: { Requests: ["!1: 503"] }, t: [["L7", "getBooks(\"dune\")", "HttpError 503"]], p: ["Try 1", "is-out"], n: "The first request gets a 503. <code>getBooks</code> throws an <code>HttpError</code>, and the <code>catch</code> takes it." },
                { l: 9, v: { Requests: ["1: 503"], Decision: ["*503 can heal: yes", "*tries used: 1 of 3"] }, t: [["L9", "!canHeal(err) → !true", "false"], ["L9", "attempt === tries → 1 === 3", "false"]], p: ["Retry?", "is-cmp"], n: "A 503 can go away by itself, and tries are left. So the error is not thrown again." },
                { l: [11, 10], v: { Decision: ["503 can heal: yes", "~wait 10 ms"] }, t: [["L10", "10 * 2 ** 0", "10"], ["L11", "sleep(10, signal)", "waiting"]], p: ["Backoff", "is-cmp"], n: "The first wait is <code>10</code> ms. The pause gives the server time to recover." },
                { l: { 7: "is-out" }, v: { Requests: ["1: 503", "!2: 503"], Decision: ["waited 10 ms"] }, t: [["L5", "attempt = 2", "next try"], ["L7", "getBooks(\"dune\")", "HttpError 503"]], p: ["Try 2", "is-out"], n: "The second request fails in the same way." },
                { l: [11, 9, 10], v: { Requests: ["1: 503", "2: 503"], Decision: ["waited 10 ms", "~wait 20 ms"] }, t: [["L9", "2 === 3", "false"], ["L10", "10 * 2 ** 1", "20"]], p: ["Backoff", "is-cmp"], n: "One try is left. The wait doubles to <code>20</code> ms, so a struggling server gets fewer requests, not more." },
                { l: { 7: "is-done" }, v: { Requests: ["1: 503", "2: 503", "+3: 200"], Decision: ["waited 10 ms", "waited 20 ms"], Result: ["+[ 'Dune' ], 3 requests"] }, t: [["L5", "attempt = 3", "last try"], ["L7", "getBooks(\"dune\")", "[ 'Dune' ]"]], p: ["Try 3", "is-done"], n: "The third request succeeds. Line 7 returns the books, and the loop ends. The caller never saw the two failures." },
                { l: { 9: "is-done", 10: "is-done" }, v: { Decision: ["+retry only 502, 503, 504", "+wait 10, 20, 40 … ms", "+stop after 3 tries"] }, t: [["L9", "server(503) only: attempt === tries", "throws on try 3"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Retry with a growing pause heals short outages without the user noticing. The cost: a server that stays down is asked 3 times, and its error arrives 30 ms later here." },
            ],
        },
        stop: {
            codeTitle: "no retry",
            code: [
                "const canHeal = (err) =>",
                "  err instanceof HttpError && [502, 503, 504].includes(err.status);",
                "async function getBooksWithRetry(query,",
                "    { fetchFn, signal, tries = 3, firstWait = 10 } = {}) {",
                "  for (let attempt = 1; ; attempt++) {",
                "    try {",
                "      return await getBooks(query, { fetchFn, signal });",
                "    } catch (err) {",
                "      if (!canHeal(err) || attempt === tries) throw err;",
                "      const wait = firstWait * 2 ** (attempt - 1);",
                "      await sleep(wait, signal);",
                "    }",
                "  }",
                "}",
            ],
            steps: [
                { l: 5, v: { Requests: ["~server: 404"] }, t: [["L5", "attempt = 1", "start"]], p: ["Case 1", "is-act"], n: "First case: the server answers 404. Asking again would give the same answer." },
                { l: { 7: "is-out" }, v: { Requests: ["!1: 404"] }, t: [["L7", "getBooks(\"dune\")", "HttpError 404"]], p: ["Try 1", "is-out"], n: "The request fails with an <code>HttpError</code> whose status is <code>404</code>." },
                { l: { 9: "is-out", 2: "is-cmp" }, v: { Requests: ["1: 404"], Decision: ["!404 can heal: no"], Result: ["!Request failed with 404", "+1 request only"] }, t: [["L2", "[502, 503, 504].includes(404)", "false"], ["L9", "!canHeal(err)", "true"]], p: ["Throw", "is-out"], n: "<code>canHeal</code> says no, so line 9 throws the error on at once. The caller sees it after <code>1</code> request, with no wait." },
                { l: 5, v: { Requests: ["~server: 503", "~firstWait = 50"], Decision: [], Result: [] }, t: [["L5", "attempt = 1", "start"], ["L4", "signal", "from the search box"]], p: ["Case 2", "is-act"], n: "Second case: the server answers 503, and the search passes its <code>signal</code>. The first wait is <code>50</code> ms here." },
                { l: [11, 7, 9], v: { Requests: ["!1: 503"], Decision: ["503 can heal: yes", "*wait 50 ms"] }, t: [["L7", "getBooks(\"dune\")", "HttpError 503"], ["L11", "sleep(50, signal)", "waiting"]], p: ["Backoff", "is-cmp"], n: "The 503 can heal, so the function starts to wait. The wait watches the same <code>signal</code> as the request." },
                { l: { 11: "is-out" }, v: { Requests: ["1: 503"], Decision: ["503 can heal: yes", "!wait ended at 5 ms: abort"] }, t: [["L11", "signal aborted after 5 ms", "sleep rejects"], ["L11", "err.name", "AbortError"]], p: ["Aborted", "is-out"], n: "After 5 ms the user types again, and the search aborts. <code>sleep</code> clears its timer and rejects with an <code>AbortError</code>." },
                { l: { 11: "is-out", 7: "is-out" }, v: { Decision: ["503 can heal: yes", "wait ended at 5 ms: abort"], Result: ["!AbortError", "+1 request, no second try"] }, t: [["L11", "inside catch, so no new try", "leaves the loop"], ["L7", "second request", "never sent"]], p: ["Stopped", "is-out"], n: "The rejection happens inside the <code>catch</code> block, so nothing catches it here. It leaves the function. No second request is sent." },
                { l: { 9: "is-done", 11: "is-done" }, v: { Requests: ["+404: 1 request", "+abort: 1 request"], Decision: ["+4xx: throw at once", "+abort: ends request and wait"] }, t: [["L9", "an AbortError from getBooks", "!canHeal → throw"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Retry only errors that can heal. A 4xx answer is thrown at once, and the caller's signal ends both the request and the wait. Without the signal on <code>sleep</code>, a cancelled search would send one more request." },
            ],
        },
    },
});

synced("q-41-graceful-shutdown", {
    title: "SIGTERM: finish open work, then exit",
    codeTitle: "graceful shutdown",
    code: [
        "const server = createServer((req, res) => res.end(\"ok\"));",
        "await new Promise((resolve) => server.listen(0, resolve));",
        "process.once(\"SIGTERM\", () => {",
        "  console.log(\"stopping\");",
        "  const limit = setTimeout(() => process.exit(1), 10_000);",
        "  server.close(() => {",
        "    clearTimeout(limit);",
        "    console.log(\"closed cleanly\");",
        "  });",
        "});",
        "process.emit(\"SIGTERM\");",
    ],
    panes: ["Server", "Timers", "Console"],
    empty: { Timers: "none", Console: "no output" },
    steps: [
        { l: [2, 1], v: { Server: ["*listening"] }, t: [["L2", "server.listen(0)", "listening"]], p: ["Start", "is-act"], n: "The server is up and takes requests. Port <code>0</code> lets the system pick a free port." },
        { l: 3, v: { Server: ["listening", "~SIGTERM handler: ready"] }, t: [["L3", "process.once(\"SIGTERM\", fn)", "registered"]], p: ["Register", "is-cmp"], n: "The code tells Node.js what to do when the platform asks the process to stop. Without a handler, <code>SIGTERM</code> ends the process at once." },
        { l: [11, 3], v: { Server: ["listening", "*SIGTERM handler: running"] }, t: [["L11", "SIGTERM arrives", "handler runs"]], p: ["Signal", "is-act"], n: "The signal arrives. In this example line 11 sends it. On a server, the platform sends it before a restart or a new release." },
        { l: 4, v: { Console: ["*stopping"] }, t: [["L4", "console.log(\"stopping\")", "printed"]], p: ["Output", "is-act"], n: "The handler prints <code>stopping</code>. The log shows later that the stop was planned." },
        { l: 5, v: { Timers: ["~limit: exit(1) in 10 s"], Console: ["stopping"] }, t: [["L5", "setTimeout(exit, 10_000)", "backstop"]], p: ["Backstop", "is-cmp"], n: "A timer is the backstop. If a request hangs, the process still exits after 10 seconds, with code <code>1</code>." },
        { l: 6, v: { Server: ["!new connections: refused", "~open requests: finishing"], Timers: ["~limit: exit(1) in 10 s"] }, t: [["L6", "server.close(callback)", "draining"]], p: ["Drain", "is-act"], n: "<code>server.close()</code> stops taking new connections. Requests that are already open may finish. The callback waits for them." },
        { l: 7, v: { Server: ["+all requests done"], Timers: ["+limit: cleared"] }, t: [["L7", "open requests", "0"], ["L7", "clearTimeout(limit)", "cleared"]], p: ["Drained", "is-done"], n: "All open requests are done, so the callback runs. It clears the backstop timer, which is no longer needed." },
        { l: 8, v: { Server: ["+closed"], Timers: [], Console: ["stopping", "+closed cleanly"] }, t: [["L8", "console.log(\"closed cleanly\")", "printed"]], p: ["Output", "is-done"], n: "<code>closed cleanly</code> is printed. No server and no timer is left, so Node.js exits by itself with code 0." },
        { l: { 5: "is-done", 6: "is-done" }, v: { Server: ["+no request dropped"], Timers: ["+never fired"] }, t: [["L6", "stop new, finish open, then exit", "graceful"], ["L5", "and a time limit", "safe"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> On <code>SIGTERM</code>, stop taking new work, finish what is open, then exit. The timer limits how long that may take. Without it, one hanging request blocks the release." },
    ],
});

synced("q-41-read-config", {
    title: "readConfig: check every setting once at start-up",
    codeTitle: "readConfig",
    code: [
        "function readConfig(env) {",
        "  const missing = [\"DATABASE_URL\", \"API_KEY\"]",
        "    .filter((name) => !env[name]);",
        "  if (missing.length)",
        "    throw new Error(`Missing settings: ${missing.join(\", \")}`);",
        "  return { databaseUrl: env.DATABASE_URL,",
        "           port: Number(env.PORT ?? 3000) };",
        "}",
        "readConfig({ DATABASE_URL: \"db://x\", API_KEY: \"k\" }).port;",
        "readConfig({});",
    ],
    panes: ["env", "missing", "Result"],
    empty: { env: "{ } empty", missing: "[ ] empty", Result: "pending" },
    steps: [
        { l: [9, 1], v: { env: ["DATABASE_URL: \"db://x\"", "API_KEY: \"k\""] }, t: [["L9", "readConfig(env)", "call 1"]], p: ["Call 1", "is-act"], n: "The first call gets an environment with both required settings. <code>PORT</code> is not set." },
        { l: 3, v: { env: ["*DATABASE_URL: \"db://x\"", "API_KEY: \"k\""] }, t: [["L3", "!env[\"DATABASE_URL\"] → !\"db://x\"", "false"]], p: ["Check", "is-cmp"], n: "<code>filter</code> keeps a name only when its value is missing. <code>DATABASE_URL</code> has a value, so it is not kept." },
        { l: 3, v: { env: ["+DATABASE_URL: \"db://x\"", "*API_KEY: \"k\""] }, t: [["L3", "!env[\"API_KEY\"] → !\"k\"", "false"], ["L2", "missing", "[]"]], p: ["Check", "is-cmp"], n: "<code>API_KEY</code> has a value too. <code>missing</code> stays an empty array." },
        { l: { 4: "is-out", 5: "is-out" }, v: { env: ["+DATABASE_URL: \"db://x\"", "+API_KEY: \"k\""] }, t: [["L4", "missing.length → 0", "false"]], p: ["Skip", "is-out"], n: "A length of <code>0</code> is falsy, so the <code>throw</code> is skipped." },
        { l: [7, 6], v: { env: ["DATABASE_URL: \"db://x\"", "API_KEY: \"k\"", "~PORT: not set"], Result: ["+port: 3000"] }, t: [["L7", "env.PORT ?? 3000 → undefined ?? 3000", "3000"], ["L9", ".port", "3000"]], p: ["Return", "is-done"], n: "An optional setting gets a default. <code>PORT</code> is <code>undefined</code>, so <code>??</code> gives <code>3000</code>. The script prints <code>3000</code>." },
        { l: [10, 1], v: { env: [], Result: [] }, t: [["L10", "readConfig({})", "call 2"]], p: ["Call 2", "is-act"], n: "The second call gets an empty environment, as on a server where nobody set the values." },
        { l: 3, v: { missing: ["!DATABASE_URL", "!API_KEY"] }, t: [["L3", "!env[\"DATABASE_URL\"] → !undefined", "true"], ["L3", "!env[\"API_KEY\"] → !undefined", "true"]], p: ["Missing", "is-out"], n: "Both names give <code>undefined</code>, so both stay in <code>missing</code>." },
        { l: { 4: "is-cmp", 5: "is-out" }, v: { missing: ["DATABASE_URL", "API_KEY"], Result: ["!Error: Missing settings:", "!DATABASE_URL, API_KEY"] }, t: [["L4", "missing.length → 2", "true"], ["L5", "missing.join(\", \")", "both names"]], p: ["Throw", "is-out"], n: "The length is <code>2</code>, so the function throws. One message names every missing setting, not only the first." },
        { l: { 3: "is-done", 5: "is-done" }, v: { Result: ["+fails at start, not later", "+names all missing settings"] }, t: [["L5", "app starts with a broken config?", "no"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Read and check the configuration once, at start-up. A missing value then stops the app at once with a clear message, not hours later in the middle of a request." },
    ],
});

synced("q-43-reduce-spread", {
    title: "Why { ...acc } inside reduce copies again and again",
    codeTitle: "spread vs fromEntries",
    code: [
        "const items = [{ id: \"a\", n: 1 }, { id: \"b\", n: 2 }];",
        "// slow: a new object and a full copy for every item",
        "items.reduce((acc, x) => ({ ...acc, [x.id]: x }), {});",
        "// fast: build the pairs, then one object",
        "const pairs = items.map((x) => [x.id, x.n]);",
        "console.log(Object.fromEntries(pairs));",
    ],
    panes: ["acc / result", "Keys copied", "Objects created"],
    empty: { "acc / result": "{ } empty", "Keys copied": "0", "Objects created": "0" },
    steps: [
        { l: 1, v: { "acc / result": [] }, t: [["L1", "items.length", "2"]], p: ["Start", "is-act"], n: "Two items, <code>a</code> and <code>b</code>, must become one object with their ids as keys." },
        { l: 3, v: { "acc / result": ["*a"], "Keys copied": ["*item a: 0"], "Objects created": ["*1"] }, t: [["L3", "{ ...{}, a: x }", "0 keys copied"]], p: ["Item a", "is-act"], n: "For item <code>a</code>, the spread copies the keys of <code>acc</code> into a new object. <code>acc</code> is empty, so there is nothing to copy yet." },
        { l: 3, v: { "acc / result": ["~a (copied)", "*b"], "Keys copied": ["item a: 0", "!item b: 1"], "Objects created": ["!2, one thrown away"] }, t: [["L3", "{ ...{ a }, b: x }", "1 key copied"]], p: ["Item b", "is-out"], n: "For item <code>b</code>, a second new object is made. The spread copies key <code>a</code> again, then adds <code>b</code>. The first object is thrown away." },
        { l: { 3: "is-out" }, v: { "acc / result": ["a", "b"], "Keys copied": ["!2 items: 0 + 1 = 1", "!1,000 items: 499,500"], "Objects created": ["!1,000 items: 1,000"] }, t: [["L3", "0 + 1 + … + (n − 1)", "n(n − 1) / 2"], ["L3", "n = 1000", "499,500 copies"]], p: ["Quadratic", "is-out"], n: "Item number <code>n</code> copies the <code>n − 1</code> keys before it. For 1,000 items that is <code>499,500</code> key copies and 1,000 objects. The work grows with the square of the list." },
        { l: 5, v: { "acc / result": ["*[\"a\", 1]", "*[\"b\", 2]"], "Keys copied": ["+0"], "Objects created": ["~pairs: 1 array"] }, t: [["L5", "items.map(…)", "[[\"a\", 1], [\"b\", 2]]"]], p: ["Pairs", "is-act"], n: "The fast way walks the list once and makes one small pair for each item. Nothing is copied." },
        { l: 6, v: { "acc / result": ["+a: 1", "+b: 2"], "Keys copied": ["+0"], "Objects created": ["+1 result object"] }, t: [["L6", "Object.fromEntries(pairs)", "{ a: 1, b: 2 }"]], p: ["Build", "is-done"], n: "<code>Object.fromEntries</code> writes each key once into one object and prints <code>{ a: 1, b: 2 }</code>." },
        { l: { 6: "is-done" }, v: { "Keys copied": ["+1,000 items: 0"], "Objects created": ["+1,000 items: 1 result"] }, t: [["L6", "key writes for n items", "n"], ["L6", "n = 1000", "1,000 writes"]], p: ["Linear", "is-done"], n: "For 1,000 items this is 1,000 key writes, against 499,500 copies with the spread." },
        { l: { 3: "is-out", 6: "is-done" }, v: { "acc / result": ["+same keys either way"], "Keys copied": ["!spread: n(n − 1) / 2", "+fromEntries: 0"], "Objects created": ["!spread: n", "+fromEntries: 1"] }, t: [["L3", "copy inside a loop", "O(n²)"], ["L6", "one pass", "O(n)"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> A spread inside <code>reduce</code> copies the whole result for every item. Build the object once with <code>Object.fromEntries</code>, or change the accumulator you created. Nobody else can see it, so that is safe." },
    ],
});

/* ==== pack: t-functional ==== */

/* ---- Functional patterns: tagged template call sites, curry, async pipe, html tag ---- */

synced("fp-tag-call-site", {
    title: "A tagged template: what the tag receives, and the cached strings array",
    codeTitle: "tag call sites",
    code: [
        "const seen = [];",
        "function tag(strings, ...values) {",
        "  seen.push(strings);",
        "  return strings.raw[0] + values[0];",
        "}",
        "const label = (title) => tag`Now:\\t${title}`;",
        "console.log(label(\"Dune\"));",
        "console.log(label(\"Emma\"));",
        "console.log(seen[0] === seen[1]);",
        "console.log(tag`Now:\\t${\"Emma\"}`);",
        "console.log(seen[2] === seen[0]);",
    ],
    panes: ["Template list (realm)", "Inside tag", "Console"],
    empty: { "Template list (realm)": "no template has run yet", "Inside tag": "not called", Console: "no output yet" },
    steps: [
        { l: 6, v: { "Inside tag": ["~label holds one template", "~place 1 = line 6"] }, t: [["L6", "tag`Now:\\t${title}`", "not run yet"]], p: ["Define", "is-act"], n: "<code>label</code> contains one tagged template. Call that place in the code <b>place 1</b>. Nothing has run, so the realm's template list is empty." },
        { l: [7, 6], v: { "Template list (realm)": ["*place 1 → array A (new)"], "Inside tag": [] }, t: [["L7", "label(\"Dune\")", "first run"], ["L6", "place 1 in the list?", "no"]], p: ["Build A", "is-act"], n: "<code>label(\"Dune\")</code> reaches the template for the first time. The engine builds the <code>strings</code> array, freezes it and stores it under place 1. Call it <b>array A</b>." },
        { l: 2, v: { "Template list (realm)": ["place 1 → array A"], "Inside tag": ["*strings = A", "~A[0] = \"Now:\" + a tab", "~A.raw[0] = \"Now:\\t\"", "~A[1] = \"\"", "~values = [\"Dune\"]"] }, t: [["L2", "strings.length = 2, values.length = 1", "parts = values + 1"]], p: ["Call tag", "is-act"], n: "The engine calls <code>tag(A, \"Dune\")</code>. <code>A[0]</code> is the cooked text: <code>\\t</code> became one tab. <code>A.raw[0]</code> keeps the backslash and the <code>t</code>. The slot is at the end, so the last part is <code>\"\"</code>." },
        { l: [4, 3], v: { "Inside tag": ["strings = A", "+seen = [A]", "+returns \"Now:\\tDune\""], Console: ["+Now:\\tDune"] }, t: [["L3", "seen.push(A)", "seen = [A]"], ["L4", "\"Now:\\t\" + \"Dune\"", "Now:\\tDune"]], p: ["Return", "is-done"], n: "The tag stores <code>A</code> and returns the raw text plus the value. The log shows <code>Now:\\tDune</code> with a visible backslash, because the tag used <code>strings.raw</code>." },
        { l: [8, 6], v: { "Template list (realm)": ["+place 1 → array A (found)"], "Inside tag": ["*strings = A (the same)", "~values = [\"Emma\"]"] }, t: [["L8", "label(\"Emma\")", "second run"], ["L6", "place 1 in the list?", "yes"]], p: ["Reuse A", "is-cmp"], n: "<code>label(\"Emma\")</code> runs the same place in the code. The engine finds place 1 in the list and passes the <b>same</b> array A. Only <code>values</code> is new." },
        { l: [4, 3], v: { "Inside tag": ["strings = A", "+seen = [A, A]", "+returns \"Now:\\tEmma\""], Console: ["Now:\\tDune", "+Now:\\tEmma"] }, t: [["L3", "seen.push(A)", "seen = [A, A]"], ["L4", "\"Now:\\t\" + \"Emma\"", "Now:\\tEmma"]], p: ["Return", "is-done"], n: "<code>seen</code> now holds array A twice. The second log line is <code>Now:\\tEmma</code>." },
        { l: 9, v: { "Inside tag": [], Console: ["Now:\\tDune", "Now:\\tEmma", "+true"] }, t: [["L9", "seen[0] === seen[1] → A === A", "true"]], p: ["Same array", "is-done"], n: "Both entries are the very same object, so the comparison is <code>true</code>. A tag can use this array as a cache key for \"this template\"." },
        { l: 10, v: { "Template list (realm)": ["place 1 → array A", "*place 2 → array B (new)"], "Inside tag": ["*strings = B", "~B[0] = \"Now:\" + a tab", "~values = [\"Emma\"]"] }, t: [["L10", "place 2 in the list?", "no"]], p: ["Build B", "is-act"], n: "Line 10 has a template with the same text, but it is another place in the code. The engine builds a second frozen array, <b>array B</b>." },
        { l: [4, 3], v: { "Inside tag": ["strings = B", "+seen = [A, A, B]", "+returns \"Now:\\tEmma\""], Console: ["Now:\\tDune", "Now:\\tEmma", "true", "+Now:\\tEmma"] }, t: [["L3", "seen.push(B)", "seen = [A, A, B]"], ["L4", "\"Now:\\t\" + \"Emma\"", "Now:\\tEmma"]], p: ["Return", "is-done"], n: "The output text is the same as before: <code>Now:\\tEmma</code>. The array behind it is not." },
        { l: { 11: "is-out" }, v: { "Inside tag": [], Console: ["Now:\\tDune", "Now:\\tEmma", "true", "Now:\\tEmma", "!false"] }, t: [["L11", "seen[2] === seen[0] → B === A", "false"]], p: ["Other array", "is-out"], n: "<code>B === A</code> is <code>false</code>. Equal text does not mean the same array. The place in the source code decides." },
        { l: { 2: "is-done", 6: "is-done", 10: "is-done" }, v: { "Template list (realm)": ["+place 1 (line 6) → A", "+place 2 (line 10) → B"], "Inside tag": ["+strings: frozen, cached", "+strings.raw: as typed", "~values: new on every call"] }, t: [["L6", "runs twice", "one array"], ["L10", "runs once", "another array"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> A tagged template calls <code>tag(strings, ...values)</code>. The <code>strings</code> array is frozen and built once per place in the code, so it can serve as a cache key. The values are new on every call and are never part of that key." },
    ],
});

synced("q-fp-curry", {
    title: "curry on lineTotal(discount, qty, price)",
    options: [
        { value: "general", label: "2. Collect until fn.length" },
        { value: "fixed", label: "1. Fixed two-argument curry" },
    ],
    panes: ["Arguments collected", "Check", "Result"],
    empty: { "Arguments collected": "none yet", Check: "no check yet", Result: "nothing yet" },
    variants: {
        general: {
            codeTitle: "curry, any arity",
            code: [
                "function curry(fn, arity = fn.length) {",
                "  return function curried(...args) {",
                "    if (args.length >= arity) return fn.apply(this, args);",
                "    return (...more) => curried.apply(this, [...args, ...more]);",
                "  };",
                "}",
                "const total = curry(lineTotal);",
                "const quarterOff = total(25);",
                "const pair = quarterOff(2);",
                "pair(12);",
                "pair(8);",
            ],
            steps: [
                { l: [7, 1], v: { Check: ["*arity = lineTotal.length = 3"] }, t: [["L1", "fn.length → 3", "arity = 3"]], p: ["Wrap", "is-act"], n: "<code>curry(lineTotal)</code> reads <code>lineTotal.length</code>, which is <code>3</code>. It returns <code>curried</code>, a function that collects arguments until it has 3." },
                { l: [8, 2], v: { "Arguments collected": ["*25"], Check: ["arity = 3"] }, t: [["L2", "args = [25]", "1 collected"]], p: ["Call 1", "is-act"], n: "<code>total(25)</code> calls <code>curried</code> with <code>args = [25]</code>." },
                { l: { 3: "is-out", 4: "is-act" }, v: { "Arguments collected": ["25"], Check: ["!1 >= 3 → false"], Result: ["~quarterOff = function, holds [25]"] }, t: [["L3", "args.length >= arity → 1 >= 3", "false"], ["L4", "return (...more) => …", "waits for 2"]], p: ["Wait", "is-cmp"], n: "One argument is not enough. Line 4 returns a new function. Its closure keeps <code>[25]</code>. That function is <code>quarterOff</code>." },
                { l: [9, 4], v: { "Arguments collected": ["25", "*2"], Check: ["arity = 3"] }, t: [["L4", "[...args, ...more] → [25, 2]", "2 collected"]], p: ["Call 2", "is-act"], n: "<code>quarterOff(2)</code> gets <code>more = [2]</code>. It builds a new array <code>[25, 2]</code> and calls <code>curried</code> again with it." },
                { l: { 3: "is-out", 4: "is-act" }, v: { "Arguments collected": ["25", "2"], Check: ["!2 >= 3 → false"], Result: ["quarterOff = function, holds [25]", "~pair = function, holds [25, 2]"] }, t: [["L3", "2 >= 3", "false"], ["L4", "return (...more) => …", "waits for 1"]], p: ["Wait", "is-cmp"], n: "Still not enough. The next waiting function, <code>pair</code>, keeps <code>[25, 2]</code>. <code>quarterOff</code> still holds only <code>[25]</code>." },
                { l: [10, 4], v: { "Arguments collected": ["25", "2", "*12"], Check: ["arity = 3"] }, t: [["L4", "[...args, ...more] → [25, 2, 12]", "3 collected"]], p: ["Call 3", "is-act"], n: "<code>pair(12)</code> adds <code>12</code>. The array is now <code>[25, 2, 12]</code>." },
                { l: { 3: "is-done" }, v: { "Arguments collected": ["+25", "+2", "+12"], Check: ["+3 >= 3 → true"], Result: ["quarterOff = function, holds [25]", "pair = function, holds [25, 2]", "+pair(12) = 18"] }, t: [["L3", "3 >= 3", "true"], ["L3", "lineTotal(25, 2, 12) = 2 × 12 × 75 / 100", "18"]], p: ["Run", "is-done"], n: "Now there are 3 arguments. Line 3 calls the real function: <code>lineTotal(25, 2, 12)</code> is <code>18</code>." },
                { l: [11, 4], v: { "Arguments collected": ["25", "2", "*8"], Check: ["arity = 3"] }, t: [["L4", "pair still holds [25, 2]; more = [8]", "[25, 2, 8]"]], p: ["Reuse", "is-act"], n: "<code>pair(8)</code> starts again from <code>[25, 2]</code>. The call before did not change that array, because every call builds a new one." },
                { l: { 3: "is-done" }, v: { "Arguments collected": ["+25", "+2", "+8"], Check: ["+3 >= 3 → true"], Result: ["quarterOff = function, holds [25]", "pair = function, holds [25, 2]", "pair(12) = 18", "+pair(8) = 12"] }, t: [["L3", "lineTotal(25, 2, 8) = 2 × 8 × 75 / 100", "12"]], p: ["Run", "is-done"], n: "<code>lineTotal(25, 2, 8)</code> is <code>12</code>. One half-filled function served two prices." },
                { l: { 1: "is-done", 3: "is-done", 4: "is-cmp" }, v: { Check: ["+enough → run fn", "~not enough → wait", "!default or rest: length too small"] }, t: [["L3", "args.length >= arity", "run"], ["L4", "otherwise", "collect more"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> A general <code>curry</code> collects arguments in closures and runs the function when it has <code>fn.length</code> of them. The trade-off: one closure and one array copy per call, and a wrong count for functions with default or rest parameters." },
            ],
        },
        fixed: {
            codeTitle: "curry2, fixed arity",
            code: [
                "const curry2 = (fn) => (a) => (b) => fn(a, b);",
                "",
                "// lineTotal needs 3 arguments",
                "const broken = curry2(lineTotal);",
                "const step1 = broken(25);",
                "const step2 = step1(2);",
                "step2(12);",
            ],
            steps: [
                { l: [4, 1], v: { Check: ["~lineTotal needs 3", "*curry2 waits for only 2"] }, t: [["L4", "lineTotal.length → 3", "3 needed"], ["L1", "(a) => (b) => fn(a, b)", "2 slots"]], p: ["Wrap", "is-act"], n: "<code>curry2</code> has exactly two slots, <code>a</code> and <code>b</code>. <code>lineTotal</code> needs three arguments. Nothing checks that." },
                { l: [5, 1], v: { "Arguments collected": ["*a = 25"], Check: ["lineTotal needs 3", "curry2 waits for only 2"], Result: ["~step1 = (b) => fn(25, b)"] }, t: [["L5", "broken(25)", "a = 25"]], p: ["Call 1", "is-act"], n: "<code>broken(25)</code> stores <code>a = 25</code> and returns the inner function. So far all is well." },
                { l: [6, 1], v: { "Arguments collected": ["a = 25", "*b = 2"] }, t: [["L6", "step1(2)", "b = 2"]], p: ["Call 2", "is-act"], n: "<code>step1(2)</code> stores <code>b = 2</code>. Both slots are full, so <code>curry2</code> calls <code>fn(a, b)</code> right now." },
                { l: { 1: "is-out" }, v: { "Arguments collected": ["a = 25", "b = 2", "!price = undefined"], Check: ["!called with 2 of 3"] }, t: [["L1", "fn(a, b) → lineTotal(25, 2, undefined)", "too early"]], p: ["Too early", "is-out"], n: "<code>lineTotal(25, 2, undefined)</code> runs one argument too early. The third parameter, <code>price</code>, is <code>undefined</code>." },
                { l: { 6: "is-out" }, v: { Check: ["!2 × undefined × 75 / 100"], Result: ["step1 = (b) => fn(25, b)", "!step2 = NaN"] }, t: [["L6", "2 × undefined × 75 / 100", "NaN"]], p: ["NaN", "is-out"], n: "Arithmetic with <code>undefined</code> gives <code>NaN</code>. So <code>step2</code> is not a function that waits for the price. It is the number <code>NaN</code>." },
                { l: { 7: "is-out" }, v: { Check: ["!NaN is not a function"], Result: ["step1 = (b) => fn(25, b)", "step2 = NaN", "!step2(12): TypeError"] }, t: [["L7", "typeof step2 → \"number\"", "TypeError"]], p: ["Throws", "is-out"], n: "Calling <code>step2(12)</code> throws a <code>TypeError</code>: a number cannot be called. The price never reaches <code>lineTotal</code>." },
                { l: { 1: "is-out", 4: "is-cmp" }, v: { "Arguments collected": ["a = 25", "b = 2", "!no third slot"], Check: ["!fixed nesting fits one arity", "+general curry counts fn.length"] }, t: [["L1", "slots: 2, parameters: 3", "mismatch"]], p: ["Summary", "is-out"], n: "<b>Conclusion.</b> Hand-written nesting works for one fixed number of arguments and fails without a clear error for any other. The general <code>curry</code> costs a little more per call, but it counts the arguments against <code>fn.length</code>." },
            ],
        },
    },
});

synced("q-fp-pipe-async", {
    title: "A pipeline with one async step: findBook → requireStock → discountBy(25) → toLabel",
    options: [
        { value: "async", label: "2. pipeAsync: chain with then" },
        { value: "sync", label: "1. Plain pipe with an async step" },
    ],
    panes: ["Steps", "Value passed on", "Result"],
    empty: { "Value passed on": "nothing yet", Result: "nothing yet" },
    variants: {
        async: {
            codeTitle: "pipeAsync",
            code: [
                "const pipeAsync = (...fns) => (value) =>",
                "  fns.reduce((promise, fn) => promise.then(fn),",
                "    Promise.resolve(value));",
                "",
                "const priceLabel = pipeAsync(",
                "  findBook, requireStock, discountBy(25), toLabel);",
                "await priceLabel(1);   // Dune, stock 3",
                "await priceLabel(2);   // Emma, stock 0",
            ],
            steps: [
                { l: [5, 6], v: { Steps: ["findBook (async)", "requireStock", "discountBy(25)", "toLabel"] }, t: [["L6", "fns.length", "4 steps"]], p: ["Build", "is-act"], n: "<code>pipeAsync</code> gets four steps. The first one, <code>findBook</code>, is <code>async</code>: it returns a promise of a book." },
                { l: [7, 3], v: { "Value passed on": ["*Promise of 1"] }, t: [["L3", "Promise.resolve(1)", "start of chain"]], p: ["Start", "is-act"], n: "<code>priceLabel(1)</code> starts the fold with <code>Promise.resolve(1)</code>. From here on the accumulator is always a promise." },
                { l: 2, v: { Steps: ["*findBook (async)", "requireStock", "discountBy(25)", "toLabel"], "Value passed on": ["*{ Dune, price 12, stock 3 }"] }, t: [["L2", "promise.then(findBook) → findBook(1)", "waits, unwraps"]], p: ["Step 1", "is-act"], n: "<code>then(findBook)</code> calls <code>findBook(1)</code>. It returns a promise. <code>then</code> waits for it and passes the book itself to the next step." },
                { l: 2, v: { Steps: ["+findBook (async)", "*requireStock", "discountBy(25)", "toLabel"], "Value passed on": ["+{ Dune, price 12, stock 3 }"] }, t: [["L2", "book.stock === 0 → 3 === 0", "false"]], p: ["Step 2", "is-act"], n: "<code>requireStock</code> gets a real book. The stock is <code>3</code>, so it returns the book unchanged." },
                { l: 2, v: { Steps: ["+findBook (async)", "+requireStock", "*discountBy(25)", "toLabel"], "Value passed on": ["*{ Dune, price 9, stock 3 }"] }, t: [["L2", "12 × (100 − 25) / 100", "9"]], p: ["Step 3", "is-act"], n: "<code>discountBy(25)</code> returns a new book object with <code>price: 9</code>." },
                { l: 2, v: { Steps: ["+findBook (async)", "+requireStock", "+discountBy(25)", "*toLabel"], "Value passed on": ["*\"Dune: $9.00\""] }, t: [["L2", "`${title}: $\u0024{price.toFixed(2)}`", "Dune: $9.00"]], p: ["Step 4", "is-act"], n: "<code>toLabel</code> builds the text <code>Dune: $9.00</code>." },
                { l: { 7: "is-done" }, v: { Steps: ["+findBook (async)", "+requireStock", "+discountBy(25)", "+toLabel"], "Value passed on": [], Result: ["+priceLabel(1): \"Dune: $9.00\""] }, t: [["L7", "await priceLabel(1)", "Dune: $9.00"]], p: ["Fulfilled", "is-done"], n: "The last promise of the chain fulfils. <code>await</code> gives <code>\"Dune: $9.00\"</code>." },
                { l: [8, 2], v: { Steps: ["*findBook (async)", "requireStock", "discountBy(25)", "toLabel"], "Value passed on": ["*{ Emma, price 8, stock 0 }"] }, t: [["L8", "priceLabel(2)", "new chain"], ["L2", "findBook(2)", "Emma"]], p: ["Step 1", "is-act"], n: "<code>priceLabel(2)</code> builds a new chain. <code>findBook(2)</code> gives Emma, and Emma has <code>stock: 0</code>." },
                { l: { 2: "is-out" }, v: { Steps: ["+findBook (async)", "!requireStock throws", "discountBy(25)", "toLabel"], "Value passed on": ["!Error: Emma is sold out"] }, t: [["L2", "book.stock === 0 → 0 === 0", "true"], ["L2", "throw new Error(…)", "rejected"]], p: ["Rejected", "is-out"], n: "<code>requireStock</code> throws. Inside <code>then</code>, a throw turns the promise into a rejected one." },
                { l: { 2: "is-out" }, v: { Steps: ["+findBook (async)", "!requireStock throws", "~discountBy(25) skipped", "~toLabel skipped"], "Value passed on": ["!Error: Emma is sold out"] }, t: [["L2", "rejected.then(discountBy(25))", "not called"], ["L2", "rejected.then(toLabel)", "not called"]], p: ["Skipped", "is-out"], n: "A rejected promise skips every <code>then(fn)</code> after it. <code>discountBy(25)</code> and <code>toLabel</code> never run. The error travels to the end of the chain." },
                { l: { 8: "is-out" }, v: { "Value passed on": [], Result: ["priceLabel(1): \"Dune: $9.00\"", "!priceLabel(2): Error: Emma is sold out"] }, t: [["L8", "await priceLabel(2)", "throws"]], p: ["Throws", "is-out"], n: "<code>await priceLabel(2)</code> throws <code>Error: Emma is sold out</code>. One <code>try</code> / <code>catch</code> around the call handles a failure in any step." },
                { l: { 2: "is-done", 3: "is-done" }, v: { Steps: ["+then unwraps each result", "+a throw skips the rest", "~always returns a promise"] }, t: [["L2", "promise.then(fn)", "one step"], ["L3", "Promise.resolve(value)", "start"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> <code>pipeAsync</code> folds the steps into one promise chain, so sync and async steps mix freely and an error stops the rest. The trade-off: the result is always a promise, and every step waits one microtask." },
            ],
        },
        sync: {
            codeTitle: "pipe (synchronous)",
            code: [
                "const pipe = (...fns) => (value) =>",
                "  fns.reduce((acc, fn) => fn(acc), value);",
                "",
                "const priceLabel = pipe(",
                "  findBook, requireStock, discountBy(25), toLabel);",
                "priceLabel(2);   // Emma, stock 0",
            ],
            steps: [
                { l: [4, 5], v: { Steps: ["findBook (async)", "requireStock", "discountBy(25)", "toLabel"], "Value passed on": ["*2"] }, t: [["L5", "fns.length", "4 steps"]], p: ["Build", "is-act"], n: "The same four steps in a plain <code>pipe</code>. Book <code>2</code> is Emma, which is sold out. A correct pipeline must report that." },
                { l: 2, v: { Steps: ["*findBook (async)", "requireStock", "discountBy(25)", "toLabel"], "Value passed on": ["!Promise (not a book)"] }, t: [["L2", "findBook(2)", "a Promise"]], p: ["Step 1", "is-act"], n: "<code>findBook</code> is <code>async</code>, so it returns a promise. <code>pipe</code> does not wait. It passes the promise object on as if it were the book." },
                { l: { 2: "is-out" }, v: { Steps: ["findBook (async)", "!requireStock: check passes", "discountBy(25)", "toLabel"], "Value passed on": ["!Promise, .stock is undefined"] }, t: [["L2", "promise.stock === 0 → undefined === 0", "false"]], p: ["Missed", "is-out"], n: "<code>requireStock</code> reads <code>promise.stock</code>. A promise has no such property, so it is <code>undefined</code>. The sold-out check does not fire." },
                { l: { 2: "is-out" }, v: { Steps: ["findBook (async)", "requireStock: check passes", "!discountBy(25)", "toLabel"], "Value passed on": ["!{ price: NaN }"] }, t: [["L2", "{ ...promise } → {}", "no fields"], ["L2", "undefined × 75 / 100", "NaN"]], p: ["NaN", "is-out"], n: "<code>discountBy(25)</code> spreads the promise. A promise has no own fields to copy, so the result is only <code>{ price: NaN }</code>." },
                { l: { 2: "is-out" }, v: { Steps: ["findBook (async)", "requireStock: check passes", "discountBy(25)", "!toLabel"], "Value passed on": ["!\"undefined: $NaN\""] }, t: [["L2", "book.title", "undefined"], ["L2", "NaN.toFixed(2)", "\"NaN\""]], p: ["Wrong text", "is-out"], n: "<code>toLabel</code> reads a missing title and formats <code>NaN</code>. The text is <code>undefined: $NaN</code>." },
                { l: { 6: "is-out" }, v: { "Value passed on": [], Result: ["!\"undefined: $NaN\"", "!no error for sold-out Emma"] }, t: [["L6", "priceLabel(2)", "undefined: $NaN"]], p: ["No error", "is-out"], n: "The call returns a wrong label and throws nothing. The shop would show <code>undefined: $NaN</code> for a book it cannot sell." },
                { l: { 2: "is-out" }, v: { Steps: ["!fn(acc) does not wait", "~every later step sees a Promise", "+fix: promise.then(fn)"] }, t: [["L2", "fn(acc) with acc = Promise", "not awaited"]], p: ["Summary", "is-out"], n: "<b>Conclusion.</b> A plain <code>pipe</code> is the cheapest way to join steps, but it only works when every step returns its value directly. One async step hands a promise to the rest, and nothing fails loudly. Use <code>pipeAsync</code> then." },
            ],
        },
    },
});

synced("q-fp-html-tag", {
    title: "Lin's review in a review card: plain template literal vs an html tag",
    options: [
        { value: "tag", label: "2. html tag escapes every value" },
        { value: "unsafe", label: "1. Plain template literal" },
    ],
    panes: ["Text parts (trusted)", "Values (from users)", "Output"],
    empty: { Output: "nothing built yet" },
    variants: {
        tag: {
            codeTitle: "html tag",
            code: [
                "const escapeHtml = (value) => String(value)",
                "  .replace(/[&<>\"']/g, (ch) => ESCAPES[ch]);",
                "const render = (value) =>",
                "  value instanceof SafeHtml ? value.text : escapeHtml(value);",
                "function html(strings, ...values) {",
                "  return new SafeHtml(strings.reduce(",
                "    (out, part, i) => out + render(values[i - 1]) + part));",
                "}",
                "html`<li><b>${review.user}</b>: ${review.text}</li>`;",
            ],
            steps: [
                { l: [9, 5], v: { "Text parts (trusted)": ["<li><b>", "</b>: ", "</li>"], "Values (from users)": ["Lin", "Loved it <img src=x onerror=\"alert(1)\">"] }, t: [["L9", "strings.length = 3, values.length = 2", "kept apart"]], p: ["Call tag", "is-act"], n: "The tagged template calls <code>html(strings, ...values)</code>. The three text parts come from your source code. The two values come from Lin." },
                { l: 6, v: { "Text parts (trusted)": ["*<li><b>", "</b>: ", "</li>"], Output: ["*<li><b>"] }, t: [["L6", "reduce without a start value", "out = strings[0]"]], p: ["Start", "is-act"], n: "<code>reduce</code> has no start value, so it begins with <code>out = strings[0]</code>, the text <code>&lt;li&gt;&lt;b&gt;</code>. The first callback runs with <code>i = 1</code>." },
                { l: [7, 4, 2], v: { "Text parts (trusted)": ["+<li><b>", "</b>: ", "</li>"], "Values (from users)": ["*Lin → Lin", "Loved it <img src=x onerror=\"alert(1)\">"], Output: ["*<li><b>Lin"] }, t: [["L7", "render(values[0]) → render(\"Lin\")", "escape"], ["L2", "\"Lin\" has none of & < > \" '", "Lin"]], p: ["Value 1", "is-act"], n: "<code>i = 1</code>: <code>values[0]</code> is <code>\"Lin\"</code>. It is not a <code>SafeHtml</code>, so it goes through <code>escapeHtml</code>. Nothing needs replacing." },
                { l: 7, v: { "Text parts (trusted)": ["+<li><b>", "*</b>: ", "</li>"], "Values (from users)": ["+Lin → Lin", "Loved it <img src=x onerror=\"alert(1)\">"], Output: ["*<li><b>Lin</b>: "] }, t: [["L7", "out + \"Lin\" + part", "part = strings[1]"]], p: ["Part 2", "is-act"], n: "The same callback adds the next text part, <code>&lt;/b&gt;: </code>, as it is. Text parts are never escaped." },
                { l: [7, 4], v: { "Text parts (trusted)": ["+<li><b>", "+</b>: ", "</li>"], "Values (from users)": ["+Lin → Lin", "*Loved it <img src=x onerror=\"alert(1)\">"] }, t: [["L4", "value instanceof SafeHtml", "false"], ["L4", "escapeHtml(value)", "must escape"]], p: ["Value 2", "is-act"], n: "<code>i = 2</code>: <code>values[1]</code> is Lin's review text. It is a plain string from a user, so <code>render</code> sends it to <code>escapeHtml</code>." },
                { l: 2, v: { "Values (from users)": ["+Lin → Lin", "+Loved it &lt;img src=x onerror=&quot;alert(1)&quot;&gt;"] }, t: [["L2", "< → &lt;   > → &gt;", "2 replaced"], ["L2", "\" → &quot; (twice)", "2 replaced"]], p: ["Escape", "is-done"], n: "<code>replace</code> swaps four characters: <code>&lt;</code> becomes <code>&amp;lt;</code>, <code>&gt;</code> becomes <code>&amp;gt;</code>, and each <code>\"</code> becomes <code>&amp;quot;</code>. The browser will show these as text." },
                { l: 7, v: { "Text parts (trusted)": ["+<li><b>", "+</b>: ", "*</li>"], Output: ["*<li><b>Lin</b>: Loved it &lt;img src=x onerror=&quot;alert(1)&quot;&gt;</li>"] }, t: [["L7", "out + escaped + part", "part = strings[2]"]], p: ["Part 3", "is-act"], n: "The escaped text and the last part <code>&lt;/li&gt;</code> are added. The output has exactly the tags you wrote: one <code>li</code> and one <code>b</code>." },
                { l: { 6: "is-done" }, v: { "Text parts (trusted)": ["+<li><b>", "+</b>: ", "+</li>"], Output: ["+SafeHtml: <li><b>Lin</b>: Loved it &lt;img …&gt;</li>", "+in the page: plain text, no img"] }, t: [["L6", "new SafeHtml(out)", "marked safe"]], p: ["Return", "is-done"], n: "<code>html</code> wraps the result in <code>SafeHtml</code>. An outer <code>html</code> template will insert it without escaping it a second time. In the page the review reads exactly as Lin typed it." },
                { l: { 4: "is-done", 7: "is-done" }, v: { "Text parts (trusted)": ["+from your code: inserted as is"], "Values (from users)": ["+plain value: escaped", "~SafeHtml value: inserted as is"], Output: ["+no forgotten escape call"] }, t: [["L4", "SafeHtml?", "as is"], ["L4", "anything else", "escaped"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> A tag gets the trusted text and the outside values as two lists, so it can escape every value by default. The trade-off: this escaping is right for element text and quoted attributes only, not for scripts, styles or URLs." },
            ],
        },
        unsafe: {
            codeTitle: "template literal",
            code: [
                "const review = {",
                "  user: \"Lin\",",
                "  text: `Loved it <img src=x onerror=\"alert(1)\">`,",
                "};",
                "const card =",
                "  `<li><b>${review.user}</b>: ${review.text}</li>`;",
                "list.innerHTML = card;   // in the browser",
            ],
            steps: [
                { l: [1, 3], v: { "Text parts (trusted)": ["<li><b>", "</b>: ", "</li>"], "Values (from users)": ["Lin", "Loved it <img src=x onerror=\"alert(1)\">"] }, t: [["L3", "review.text", "typed by a user"]], p: ["Input", "is-act"], n: "Lin's review text contains an <code>&lt;img&gt;</code> tag with an <code>onerror</code> handler. The shop did not write that text. A user did." },
                { l: 6, v: { "Text parts (trusted)": ["*<li><b>", "</b>: ", "</li>"], "Values (from users)": ["*Lin", "Loved it <img src=x onerror=\"alert(1)\">"], Output: ["*<li><b>Lin"] }, t: [["L6", "\"<li><b>\" + String(review.user)", "<li><b>Lin"]], p: ["Join", "is-act"], n: "An untagged template literal turns each value into a string and joins it to the text. There is no function in between that could check the value." },
                { l: 6, v: { "Text parts (trusted)": ["+<li><b>", "*</b>: ", "</li>"], "Values (from users)": ["+Lin", "Loved it <img src=x onerror=\"alert(1)\">"], Output: ["*<li><b>Lin</b>: "] }, t: [["L6", "+ \"</b>: \"", "text part 2"]], p: ["Join", "is-act"], n: "The second text part follows. Up to here the output holds only markup that the shop wrote." },
                { l: { 6: "is-out" }, v: { "Text parts (trusted)": ["+<li><b>", "+</b>: ", "</li>"], "Values (from users)": ["Lin", "!Loved it <img src=x onerror=\"alert(1)\">"], Output: ["!<li><b>Lin</b>: Loved it <img src=x onerror=\"alert(1)\">"] }, t: [["L6", "+ String(review.text)", "not escaped"]], p: ["Injected", "is-out"], n: "The review text is added as it is. Its <code>&lt;</code> and <code>&gt;</code> are now part of the markup. The string cannot tell Lin's tag from the shop's tags." },
                { l: 6, v: { "Text parts (trusted)": ["+<li><b>", "+</b>: ", "*</li>"], "Values (from users)": ["Lin", "Loved it <img src=x onerror=\"alert(1)\">"], Output: ["!<li><b>Lin</b>: Loved it <img src=x onerror=\"alert(1)\"></li>"] }, t: [["L6", "+ \"</li>\"", "card complete"]], p: ["Join", "is-act"], n: "The last part closes the card. <code>card</code> is one string with three tags the shop wrote and one tag Lin wrote." },
                { l: { 7: "is-out" }, v: { "Text parts (trusted)": ["<li><b>", "</b>: ", "</li>"], Output: ["~page gets: li", "~page gets: b with \"Lin\"", "!page gets: img src=x (Lin's)"] }, t: [["L7", "innerHTML parses the string", "4 elements"]], p: ["Parsed", "is-out"], n: "<code>innerHTML</code> parses the string as HTML. It creates the <code>li</code>, the <code>b</code>, and also a real <code>img</code> element from Lin's text." },
                { l: { 7: "is-out" }, v: { Output: ["page gets: li", "page gets: b with \"Lin\"", "page gets: img src=x (Lin's)", "!image fails → onerror runs alert(1)"] }, t: [["L7", "load \"x\" as an image", "fails"], ["L7", "onerror handler", "runs"]], p: ["Code runs", "is-out"], n: "The browser tries to load the image <code>x</code>. That fails, so the <code>onerror</code> code runs with the rights of the shop's page. A real attacker would not show an alert. They would run their own script there." },
                { l: { 6: "is-out", 7: "is-out" }, v: { "Text parts (trusted)": ["+text parts: yours"], "Values (from users)": ["!values: joined unchecked"], Output: ["!one unescaped value = XSS", "+fix: a tag that escapes values"] }, t: [["L6", "`…${value}…`", "no escaping"]], p: ["Summary", "is-out"], n: "<b>Conclusion.</b> A plain template literal costs nothing, but it joins trusted text and user text into one string with no check. One unescaped value is enough for cross-site scripting. Use a tag that escapes every value, or <code>textContent</code> in the DOM." },
            ],
        },
    },
});

/* ==== pack: t-engine ==== */

/* ---- engine internals: tiers, shapes, inline caches, elements kinds ---- */

/* Four tier boxes in a row. `at` is the index of the tier that runs (-1 = none yet). */
const engTiers = (at, state = "n-act") => svgHTML(470, 70,
    ["Ignition", "Sparkplug", "Maglev", "TurboFan"].map((name, i) =>
        boxHTML(6 + i * 116, 8, 94, 36, name, i === at ? state : "n-idle", ["bytecode", "baseline", "mid tier", "top tier"][i]) +
        (i < 3 ? arrowHTML(102 + i * 116, 26, 120 + i * 116, 26, i < at ? "e-done" : "e-idle") : "")).join(""));

synced("engine-tiers-and-deopt", {
    title: "lineTotal climbs the tiers, then a string price knocks it down",
    codeTitle: "hot function, then a surprise",
    code: [
        "function lineTotal(book) {",
        "  return book.price * book.qty;",
        "}",
        "const dune = { title: \"Dune\", price: 12, qty: 2 };",
        "for (let i = 0; i < 100_000; i++) {",
        "  lineTotal(dune);                  // 24",
        "}",
        "const emma = { title: \"Emma\", price: \"9\", qty: 2 };",
        "lineTotal(emma);                    // 18",
        "lineTotal(dune);                    // 24",
    ],
    panes: ["Feedback of lineTotal", "What runs"],
    empty: { "Feedback of lineTotal": "nothing recorded yet" },
    steps: [
        { l: 1, h: engTiers(-1), v: { "What runs": ["*pre-parsed: syntax only", "no bytecode yet"] }, t: [["L1", "lineTotal called? → no", "lazy"]], p: ["Parse", "is-act"], n: "V8 reads the file. <code>lineTotal</code> is not called yet, so the parser only checks its syntax and skips the body. No bytecode exists." },
        { l: [6, 1], h: engTiers(0), v: { "What runs": ["*full parse → bytecode", "*Ignition interprets it"] }, t: [["L6", "first call of lineTotal(dune)", "compile"]], p: ["Ignition", "is-act"], n: "The first call forces the full parse. Ignition makes the bytecode: read <code>price</code>, read <code>qty</code>, multiply, return. Then it runs it one instruction at a time." },
        { l: [2, 6], h: engTiers(0, "n-cmp"), v: { "Feedback of lineTotal": ["+price read: 1 shape", "+qty read: 1 shape", "+* saw: SignedSmall"], "What runs": ["Ignition interprets it", "~each read fills its slot"] }, t: [["L2", "dune.price → 12, dune.qty → 2", "small ints"], ["L2", "12 * 2", "24"]], p: ["Record", "is-cmp"], n: "While it runs, each read stores the shape it saw, and <code>*</code> stores the kind of numbers it saw. Both reads saw the shape of <code>dune</code>. The multiply saw two small integers." },
        { l: [6, 5], h: engTiers(1), v: { "What runs": ["*Sparkplug machine code", "same steps as the bytecode", "~still fills feedback"] }, t: [["L5", "the loop keeps calling", "warm"]], p: ["Sparkplug", "is-act"], n: "The function is warm. Sparkplug turns the bytecode into machine code in one pass. It does not bet on anything. It only removes the cost of interpreting." },
        { l: [6, 2], h: engTiers(2), v: { "What runs": ["*Maglev machine code", "~guard 1: shape of dune", "~guard 2: small integers", "load 2 slots, multiply"] }, t: [["L2", "feedback: 1 shape, SignedSmall", "stable"]], p: ["Maglev", "is-act"], n: "The function is hot and its feedback is stable. Maglev bets on it: check the shape, load the two slots directly, multiply as integers. No lookup by name." },
        { l: [6, 2], h: engTiers(3), v: { "What runs": ["*TurboFan machine code", "~same two guards", "fewest instructions"] }, t: [["L5", "thousands of calls later", "very hot"]], p: ["TurboFan", "is-act"], n: "Still hot. TurboFan compiles on a background thread and then replaces the Maglev code. This is the fastest version, built on the same bet." },
        { l: [9, 2], h: engTiers(3, "n-out"), v: { "What runs": ["+guard 1: same shape", "!guard 2: \"9\" is a string", "!deoptimise"] }, t: [["L9", "shape of emma = shape of dune", "true"], ["L2", "emma.price is a small int?", "false"]], p: ["Guard fails", "is-out"], n: "<code>emma</code> has the same keys in the same order, so the shape guard passes. Her price is the string <code>\"9\"</code>. The number guard fails, and the fast code cannot continue." },
        { l: [2, 9], h: engTiers(0), v: { "Feedback of lineTotal": ["price read: 1 shape", "qty read: 1 shape", "!* saw: Any"], "What runs": ["*Ignition runs the bytecode", "\"9\" * 2 → 18"] }, t: [["L2", "\"9\" * 2", "18"]], p: ["Deopt", "is-out"], n: "V8 throws the TurboFan code away and continues in the bytecode at the same point. The generic <code>*</code> converts the string and returns <code>18</code>. The feedback of <code>*</code> widens to <code>Any</code>." },
        { l: [10, 2], h: engTiers(0, "n-cmp"), v: { "What runs": ["*Ignition: 12 * 2 → 24", "~hot again? compile again", "~next bet: generic *"] }, t: [["L10", "lineTotal(dune)", "24"]], p: ["Slow path", "is-cmp"], n: "<code>dune</code> is fine, but the fast code is gone, so this call runs in the bytecode too. If the function gets hot again, V8 compiles it again. The new version must handle <code>Any</code>, so it is slower than the first one." },
        { l: { 2: "is-done" }, h: engTiers(3, "n-done"), v: { "What runs": ["+result is always correct", "+stable types keep the top tier", "!one string: deopt, weaker bet"] }, t: [["L2", "types stable in hot code?", "the question"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> The engine climbs the tiers by betting that types and shapes stay the same, and it checks the bet with guards. A broken bet is never a wrong result. It costs a deoptimisation and a more general, slower version afterwards." },
    ],
});

synced("q-engine-key-order", {
    title: "Three books: how many shapes reach book.price?",
    options: [
        { value: "adhoc", label: "1. Built where needed (3 shapes)" },
        { value: "class", label: "2. One class (1 shape)" },
    ],
    panes: ["Books", "Shapes", "Cache of book.price"],
    empty: { "Cache of book.price": "not called yet" },
    variants: {
        adhoc: {
            codeTitle: "three sources, three orders",
            code: [
                "const dune = { id: 1, title: \"Dune\", price: 12 };",
                "const emma = { price: 9, id: 2, title: \"Emma\" };",
                "const ulysses = { id: 3, title: \"Ulysses\" };",
                "ulysses.price = 30;",
                "function priceOf(book) { return book.price; }",
                "let total = 0;",
                "for (const book of [dune, emma, ulysses]) {",
                "  total += priceOf(book);",
                "}",
            ],
            steps: [
                { l: 1, v: { Books: ["*dune"], Shapes: ["*A: id, title, price"] }, t: [["L1", "keys in order: id, title, price", "shape A"]], p: ["Create", "is-act"], n: "<code>dune</code> gets shape A. The shape lists the keys in the order they were written: <code>id</code>, <code>title</code>, <code>price</code>." },
                { l: 2, v: { Books: ["dune", "*emma"], Shapes: ["A: id, title, price", "*B: price, id, title"] }, t: [["L2", "first key: price, not id", "new branch"]], p: ["Create", "is-act"], n: "<code>emma</code> has the same three keys, but <code>price</code> comes first. The first step in the transition tree is different, so she ends in shape B." },
                { l: 3, v: { Books: ["dune", "emma", "*ulysses"], Shapes: ["A: id, title, price", "B: price, id, title", "*C: id, title"] }, t: [["L3", "literal with 2 keys", "shape C"]], p: ["Create", "is-act"], n: "<code>ulysses</code> starts with two keys. That is shape C." },
                { l: 4, v: { Shapes: ["A: id, title, price", "B: price, id, title", "*C2: C + price"] }, t: [["L4", "sameShape(dune, ulysses)", "false"]], p: ["Add key", "is-out"], n: "Adding <code>price</code> later moves <code>ulysses</code> from C to a new shape, C2. On V8 14.6 that is not shape A, although the keys and their order are the same." },
                { l: [8, 5], v: { Books: ["*dune", "emma", "ulysses"], "Cache of book.price": ["*A → price", "~MONOMORPHIC"] }, t: [["L8", "priceOf(dune)", "12"], ["L5", "shapes seen: 1", "mono"]], p: ["Call 1", "is-act"], n: "The first call looks <code>price</code> up the slow way and stores \"shape A → where price is\" in the cache. <code>total</code> is <code>12</code>." },
                { l: [8, 5], v: { Books: ["dune", "*emma", "ulysses"], "Cache of book.price": ["A → price", "*B → price", "~POLYMORPHIC"] }, t: [["L5", "shape B = cached A?", "false"], ["L8", "total = 12 + 9", "21"]], p: ["Call 2", "is-cmp"], n: "<code>emma</code> has shape B. The cache misses, does the slow lookup again, and adds a second entry. The read is now polymorphic." },
                { l: [8, 5], v: { Books: ["dune", "emma", "*ulysses"], "Cache of book.price": ["A → price", "B → price", "*C2 → price", "~POLYMORPHIC"] }, t: [["L5", "shape C2 in [A, B]?", "false"], ["L8", "total = 21 + 30", "51"]], p: ["Call 3", "is-cmp"], n: "A third miss and a third entry. <code>total</code> is <code>51</code>. Every later call compares the shape against up to three entries." },
                { l: { 1: "is-out", 2: "is-out", 4: "is-out" }, v: { Books: ["dune", "emma", "ulysses"], Shapes: ["!3 shapes, 1 kind of data"], "Cache of book.price": ["!POLYMORPHIC: 3 of 4 used"] }, t: [["L5", "cacheState(priceOf)", "POLYMORPHIC"]], p: ["Result", "is-out"], n: "<b>Conclusion.</b> Three places built the same data in three ways, so one read carries three shapes. Two more sources and it is megamorphic. The fix is one place that builds every book." },
            ],
        },
        class: {
            codeTitle: "one constructor",
            code: [
                "class Book {",
                "  constructor(id, title, price) {",
                "    this.id = id;",
                "    this.title = title;",
                "    this.price = price;",
                "    this.discount = undefined;",
                "  }",
                "}",
                "const dune = new Book(1, \"Dune\", 12);",
                "const emma = new Book(2, \"Emma\", 9);",
                "const ulysses = new Book(3, \"Ulysses\", 30);",
                "ulysses.discount = 0.1;",
                "function priceOf(book) { return book.price; }",
                "for (const book of books) total += priceOf(book);",
            ],
            steps: [
                { l: [9, 3], v: { Books: ["*dune (being built)"], Shapes: ["*Book: id"] }, t: [["L3", "this.id = 1", "+ id"]], p: ["Create", "is-act"], n: "<code>new Book</code> starts from the class's empty shape. Each assignment in the constructor is one step in the transition tree." },
                { l: [9, 4, 5, 6], v: { Books: ["+dune"], Shapes: ["*Book: id, title, price, discount"] }, t: [["L6", "this.discount = undefined", "+ discount"]], p: ["Create", "is-act"], n: "After four assignments <code>dune</code> has the full shape. <code>discount</code> has no value yet, but its slot exists." },
                { l: [10, 2], v: { Books: ["dune", "*emma"], Shapes: ["~Book: id, title, price, discount"] }, t: [["L10", "sameShape(dune, emma)", "true"]], p: ["Reuse", "is-cmp"], n: "<code>emma</code> runs the same constructor, so she follows the transitions that <code>dune</code> made. No new shape is created." },
                { l: [11, 2], v: { Books: ["dune", "emma", "*ulysses"], Shapes: ["~Book: shared by 3"] }, t: [["L11", "same 4 steps again", "same shape"]], p: ["Reuse", "is-cmp"], n: "<code>ulysses</code> too. Three objects, one shape." },
                { l: 12, v: { Books: ["dune", "emma", "*ulysses: discount 0.1"], Shapes: ["+Book: shared by 3"] }, t: [["L12", "discount slot exists?", "true"], ["L12", "sameShape(dune, ulysses)", "true"]], p: ["Write", "is-done"], n: "Setting <code>discount</code> writes a value into a slot that is already there. The shape does not change. That is why the constructor set it to <code>undefined</code>." },
                { l: [14, 13], v: { Books: ["*dune", "emma", "ulysses"], "Cache of book.price": ["*Book → price", "~MONOMORPHIC"] }, t: [["L14", "priceOf(dune)", "12"]], p: ["Call 1", "is-act"], n: "The first call fills the cache with one entry: \"shape Book → where price is\"." },
                { l: [14, 13], v: { Books: ["+dune", "+emma", "+ulysses"], "Cache of book.price": ["+Book → price: hit, hit", "~MONOMORPHIC"] }, t: [["L13", "shape = cached Book?", "true"], ["L14", "total = 12 + 9 + 30", "51"]], p: ["Hits", "is-done"], n: "<code>emma</code> and <code>ulysses</code> hit the same entry. One compare, one load, each time. <code>total</code> is <code>51</code>." },
                { l: { 6: "is-done", 13: "is-done" }, v: { Shapes: ["+1 shape for every Book"], "Cache of book.price": ["+MONOMORPHIC: 1 entry"] }, t: [["L13", "cacheState(priceOf)", "MONOMORPHIC"]], p: ["Result", "is-done"], n: "<b>Conclusion.</b> One constructor that sets every field in one order gives every book one shape, and every read of a book stays monomorphic. The price is one unused slot per book for the optional field." },
            ],
        },
    },
});

synced("q-engine-delete-field", {
    title: "Removing the coupon: delete vs undefined",
    options: [
        { value: "delete", label: "1. delete book.coupon" },
        { value: "undefined", label: "2. Set undefined, or use a Map" },
    ],
    panes: ["dune", "emma", "Engine view"],
    variants: {
        delete: {
            codeTitle: "delete the key",
            code: [
                "const makeBook = (id, title) =>",
                "  ({ id, title, price: 12, coupon: \"SPRING\" });",
                "const dune = makeBook(1, \"Dune\");",
                "const emma = makeBook(2, \"Emma\");",
                "delete dune.coupon;",
                "console.log(\"coupon\" in dune);",
                "console.log(isFast(dune), sameShape(dune, emma));",
            ],
            steps: [
                { l: [3, 2], v: { dune: ["*slot 0: 1", "*slot 1: \"Dune\"", "*slot 2: 12", "*slot 3: \"SPRING\""], "Engine view": ["*shape S: id, title, price, coupon"] }, t: [["L3", "makeBook(1, \"Dune\")", "shape S"]], p: ["Create", "is-act"], n: "<code>dune</code> stores four values in four slots. The key names live in shape S, not in the object." },
                { l: [4, 2], v: { emma: ["*slot 0: 2", "*slot 1: \"Emma\"", "*slot 2: 12", "*slot 3: \"SPRING\""], "Engine view": ["~shape S: shared by 2", "both in fast mode"] }, t: [["L4", "sameShape(dune, emma)", "true"]], p: ["Create", "is-act"], n: "<code>emma</code> comes from the same literal, so she shares shape S. A read of <code>book.price</code> is \"slot 2\" for both." },
                { l: 5, v: { dune: ["slot 0: 1", "slot 1: \"Dune\"", "slot 2: 12", "!slot 3: removed"], "Engine view": ["shape S: id, title, price, coupon", "!no way back to 3 keys"] }, t: [["L5", "transition \"remove coupon\" exists?", "no"]], p: ["delete", "is-out"], n: "<code>delete</code> takes a key away. The transition tree only knows how to <i>add</i> keys, so there is no shape for \"S without coupon\" to move to." },
                { l: 5, v: { dune: ["!hash table", "!\"id\" → 1", "!\"title\" → \"Dune\"", "!\"price\" → 12"], "Engine view": ["!dune: dictionary mode", "emma: still shape S"] }, t: [["L5", "isFast(dune)", "false"]], p: ["Dictionary", "is-out"], n: "V8 gives up on a shared shape for <code>dune</code>. It copies the remaining keys and values into a private hash table. This is dictionary mode, or slow properties." },
                { l: 6, v: { dune: ["hash table", "\"id\" → 1", "\"title\" → \"Dune\"", "\"price\" → 12", "+no coupon"] }, t: [["L6", "\"coupon\" in dune", "false"]], p: ["Output", "is-done"], n: "The program sees what it asked for: the key is gone, and the log prints <code>false</code>. The language result is correct." },
                { l: 7, v: { dune: ["!hash table: slow reads"], emma: ["slot 0: 2", "slot 1: \"Emma\"", "slot 2: 12", "slot 3: \"SPRING\""], "Engine view": ["!isFast(dune): false", "!sameShape: false"] }, t: [["L7", "isFast(dune)", "false"], ["L7", "sameShape(dune, emma)", "false"]], p: ["Output", "is-out"], n: "The second log prints <code>false false</code>. <code>dune</code> is no longer fast, and no longer looks like <code>emma</code>. Inline caches do not work on a dictionary-mode object." },
                { l: { 5: "is-out" }, v: { dune: ["!1 object left the fast path"], "Engine view": ["!delete → dictionary mode", "~fine in cold code"] }, t: [["L5", "is this object read in hot code?", "the question"]], p: ["Summary", "is-out"], n: "<b>Conclusion.</b> <code>delete</code> is correct and clear, and it costs the object its shape. In code that runs rarely this does not matter. In a hot path, keep the key and clear the value." },
            ],
        },
        undefined: {
            codeTitle: "keep the key",
            code: [
                "const dune = makeBook(1, \"Dune\");",
                "const emma = makeBook(2, \"Emma\");",
                "dune.coupon = undefined;",
                "console.log(isFast(dune), sameShape(dune, emma));",
                "console.log(\"coupon\" in dune, dune.coupon);",
                "console.log(JSON.stringify(dune));",
                "const { coupon, ...withoutCoupon } = emma;",
                "const coupons = new Map([[1, \"SPRING\"], [2, \"SPRING\"]]);",
                "coupons.delete(1);",
            ],
            steps: [
                { l: [1, 2], v: { dune: ["slot 0: 1", "slot 1: \"Dune\"", "slot 2: 12", "slot 3: \"SPRING\""], emma: ["slot 0: 2", "slot 1: \"Emma\"", "slot 2: 12", "slot 3: \"SPRING\""], "Engine view": ["*shape S: shared by 2"] }, t: [["L2", "sameShape(dune, emma)", "true"]], p: ["Create", "is-act"], n: "The same start: two books, four slots each, one shared shape S." },
                { l: 3, v: { dune: ["slot 0: 1", "slot 1: \"Dune\"", "slot 2: 12", "*slot 3: undefined"], "Engine view": ["~shape S: unchanged"] }, t: [["L3", "slot 3 exists?", "true"]], p: ["Write", "is-act"], n: "Writing <code>undefined</code> replaces the value in slot 3. No key is added or removed, so the shape stays S." },
                { l: 4, v: { "Engine view": ["+isFast(dune): true", "+sameShape: true"] }, t: [["L4", "isFast(dune)", "true"], ["L4", "sameShape(dune, emma)", "true"]], p: ["Output", "is-done"], n: "The log prints <code>true true</code>. <code>dune</code> is still fast and still shares its shape with <code>emma</code>." },
                { l: 5, v: { dune: ["slot 0: 1", "slot 1: \"Dune\"", "slot 2: 12", "~slot 3: undefined"], "Engine view": ["~key still exists", "\"coupon\" in dune → true"] }, t: [["L5", "\"coupon\" in dune", "true"], ["L5", "dune.coupon", "undefined"]], p: ["Edge", "is-cmp"], n: "The edge to remember: the key is still there. <code>in</code> and <code>Object.keys</code> see it. Test with <code>=== undefined</code>." },
                { l: 6, v: { "Engine view": ["+JSON skips undefined", "{\"id\":1,\"title\":\"Dune\",\"price\":12}"] }, t: [["L6", "value undefined → key left out", "3 keys"]], p: ["Output", "is-done"], n: "<code>JSON.stringify</code> leaves out a key whose value is <code>undefined</code>, so the text sent to the server has no coupon." },
                { l: 7, v: { emma: ["slot 0: 2", "slot 1: \"Emma\"", "slot 2: 12", "slot 3: \"SPRING\"", "~copied without coupon"], "Engine view": ["*withoutCoupon: new object", "+fast, 3 keys"] }, t: [["L7", "isFast(withoutCoupon)", "true"]], p: ["Copy", "is-act"], n: "If the key must really be gone, copy the object without it. Rest destructuring builds a new, fast object with three keys and leaves <code>emma</code> as she is." },
                { l: [9, 8], v: { "Engine view": ["*Map: 2 → \"SPRING\"", "+delete(1): built for this"] }, t: [["L9", "coupons.has(1)", "false"], ["L9", "coupons.get(2)", "SPRING"]], p: ["Map", "is-act"], n: "If coupons come and go all the time, they are a lookup table. A <code>Map</code> from book id to coupon handles <code>delete</code> without touching any book object." },
                { l: { 3: "is-done", 9: "is-done" }, v: { dune: ["+fast, shape S"], emma: ["+fast, shape S"], "Engine view": ["+undefined: shape kept", "+Map: for keys that come and go"] }, t: [["L3", "shape after the write", "S"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Clearing the value keeps the shape, and a <code>Map</code> is the right home for keys that are added and deleted. The trade-off: the key still exists, so <code>in</code> and <code>Object.keys</code> still report it." },
            ],
        },
    },
});

/* One row of array cells; a hole is drawn as a ghost cell. */
const engCells = (values, marks = {}) => cellsHTML(values, Object.fromEntries(values.map((v, i) => [i, marks[i] || (v === "hole" ? "is-ghost" : "")])));

synced("q-engine-elements-kinds", {
    title: "The elements kind after every line",
    codeTitle: "pre-sized vs pushed",
    code: [
        "const stock = new Array(3);",
        "stock[0] = 3;",
        "stock[1] = 5;",
        "stock[2] = 2.5;",
        "stock[2] = 2;",
        "console.log(kindOf(stock));",
        "const pushed = [];",
        "for (const book of books) pushed.push(book.stock);",
        "console.log(kindOf(pushed));",
    ],
    panes: ["Elements kind", "Why"],
    steps: [
        { l: 1, h: engCells(["hole", "hole", "hole"]), v: { "Elements kind": ["*stock: HOLEY_SMI"], Why: ["length 3, no values", "~3 holes"] }, t: [["L1", "new Array(3)", "3 holes"]], p: ["Create", "is-act"], n: "<code>new Array(3)</code> sets <code>length</code> to <code>3</code> and stores nothing. All three indices are holes, so the array is holey from its first moment." },
        { l: 2, h: engCells([3, "hole", "hole"], { 0: "is-active" }), v: { "Elements kind": ["stock: HOLEY_SMI"], Why: ["3 is a small integer", "~2 holes left"] }, t: [["L2", "stock[0] = 3", "SMI"]], p: ["Write", "is-act"], n: "The first write fills index <code>0</code>. The value is a small integer, so the kind stays <code>HOLEY_SMI</code>." },
        { l: 3, h: engCells([3, 5, "hole"], { 1: "is-active" }), v: { Why: ["5 is a small integer", "~1 hole left"] }, t: [["L3", "stock[1] = 5", "SMI"]], p: ["Write", "is-act"], n: "Index <code>1</code> is filled. One hole is left." },
        { l: 4, h: engCells([3, 5, 2.5], { 2: "is-out" }), v: { "Elements kind": ["!stock: HOLEY_DOUBLE"], Why: ["!2.5 is not a small integer", "no hole left, still HOLEY"] }, t: [["L4", "2.5 fits SMI?", "false"]], p: ["Transition", "is-out"], n: "<code>2.5</code> is not a small integer. The whole array moves to doubles. No hole is left now, but the kind keeps the word <code>HOLEY</code>: packed → holey has no way back." },
        { l: 5, h: engCells([3, 5, 2], { 2: "is-cmp" }), v: { "Elements kind": ["!stock: HOLEY_DOUBLE"], Why: ["2 is stored as a double", "~kinds never move back"] }, t: [["L5", "all values whole numbers again?", "true"], ["L5", "kind moves back?", "false"]], p: ["No way back", "is-out"], n: "Writing <code>2</code> over <code>2.5</code> does not help. The array stays a double array, and the <code>2</code> is stored as a 64-bit float." },
        { l: 6, h: engCells([3, 5, 2], { 0: "is-out", 1: "is-out", 2: "is-out" }), v: { "Elements kind": ["!log: HOLEY_DOUBLE"], Why: ["every read: hole check", "every number: float"] }, t: [["L6", "kindOf(stock)", "HOLEY_DOUBLE"]], p: ["Output", "is-out"], n: "The log prints <code>HOLEY_DOUBLE</code> for an array that holds <code>[3, 5, 2]</code>. Its history decides the kind, not its present content." },
        { l: [8, 7], h: engCells([3], { 0: "is-active" }), v: { "Elements kind": ["*pushed: PACKED_SMI"], Why: ["starts empty, no holes", "push adds at the end"] }, t: [["L8", "pushed.push(3)", "length 1"]], p: ["Rebuild", "is-act"], n: "The fix starts from an empty array and uses <code>push</code>. Every index below <code>length</code> has a value at every moment, so there is never a hole." },
        { l: 8, h: engCells([3, 5, 2], { 1: "is-active", 2: "is-active" }), v: { "Elements kind": ["pushed: PACKED_SMI"], Why: ["3, 5, 2: all small integers", "+no hole, no fraction"] }, t: [["L8", "push(5), push(2)", "length 3"]], p: ["Rebuild", "is-act"], n: "Two more pushes. The counts are whole numbers, so nothing forces a move to doubles." },
        { l: 9, h: engCells([3, 5, 2], { 0: "is-done", 1: "is-done", 2: "is-done" }), v: { "Elements kind": ["+log: PACKED_SMI"], Why: ["+same content as stock", "+most specific kind"] }, t: [["L9", "kindOf(pushed)", "PACKED_SMI"]], p: ["Output", "is-done"], n: "The same three numbers, and the log prints <code>PACKED_SMI</code>: the most specific kind, with the fastest paths." },
        { l: { 1: "is-out", 4: "is-out", 8: "is-done" }, h: engCells([3, 5, 2], { 0: "is-done", 1: "is-done", 2: "is-done" }), v: { "Elements kind": ["!stock: HOLEY_DOUBLE", "+pushed: PACKED_SMI"], Why: ["same values, other history"] }, t: [["L1", "new Array(n) → holes", "avoid"], ["L8", "push or map → packed", "prefer"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> An elements kind only moves towards the general side, so build arrays packed and keep one kind of value in them. This matters only for arrays that a hot loop reads; for a short list the difference cannot be measured." },
    ],
});

synced("q-engine-cache-states", {
    title: "Five kinds of line reach one helper",
    options: [
        { value: "shared", label: "1. One helper for all (megamorphic)" },
        { value: "border", label: "2. Normalise at the border" },
    ],
    variants: {
        shared: {
            codeTitle: "shared helper",
            panes: ["line passed in", "Cache of line.price", "State"],
            code: [
                "function lineTotal(line) {",
                "  return line.price * line.qty;",
                "}",
                "let total = 0;",
                "for (const line of lines) {",
                "  total += lineTotal(line);",
                "}",
            ],
            steps: [
                { l: 1, v: { "line passed in": ["5 pages, 5 kinds of line"], "Cache of line.price": [], State: ["~no call yet"] }, t: [["L2", "line.price is one place in the code", "1 cache"]], p: ["Scene", "is-act"], n: "<code>lineTotal</code> has one read of <code>line.price</code>, so it has one inline cache for it. Every caller in the shop shares that cache." },
                { l: [6, 2], v: { "line passed in": ["*cart: { price, qty }"], "Cache of line.price": ["*S1"], State: ["+MONOMORPHIC", "total 24"] }, t: [["L2", "12 * 2", "24"], ["L2", "shapes seen", "1"]], p: ["Call 1", "is-done"], n: "The cart line is the first shape, S1. The cache stores it. One shape is the best state: one compare, one load." },
                { l: [6, 2], v: { "line passed in": ["*wishlist: { sku, price, qty }"], "Cache of line.price": ["S1", "*S2"], State: ["~POLYMORPHIC", "total 33"] }, t: [["L2", "shape = S1?", "false"], ["L2", "24 + 9 * 1", "33"]], p: ["Call 2", "is-cmp"], n: "The wishlist item has one more key in front, so it is a new shape, S2. The cache now holds two entries and compares against both." },
                { l: [6, 2], v: { "line passed in": ["*order: { id, price, qty, gift }"], "Cache of line.price": ["S1", "S2", "*S3"], State: ["~POLYMORPHIC", "total 63"] }, t: [["L2", "shape in [S1, S2]?", "false"], ["L2", "33 + 30 * 1", "63"]], p: ["Call 3", "is-cmp"], n: "The order row is a third shape. Still polymorphic: three entries." },
                { l: [6, 2], v: { "line passed in": ["*invoice: { qty, price }"], "Cache of line.price": ["S1", "S2", "S3", "*S4"], State: ["~POLYMORPHIC (full)", "total 78"] }, t: [["L2", "shape in [S1, S2, S3]?", "false"], ["L2", "63 + 5 * 3", "78"]], p: ["Call 4", "is-cmp"], n: "The invoice line has the cart's keys in the other order: a fourth shape. Four is the most a polymorphic cache keeps in V8." },
                { l: [6, 2], v: { "line passed in": ["*gift: { title, qty, price, addedBy }"], "Cache of line.price": ["!own list dropped", "!shared table lookup"], State: ["!MEGAMORPHIC", "total 87"] }, t: [["L2", "shapes seen > 4?", "true"], ["L2", "78 + 9 * 1", "87"]], p: ["Call 5", "is-out"], n: "The fifth shape is one too many. The site becomes megamorphic: it stops keeping its own list, and every read goes through a table shared by all megamorphic sites." },
                { l: [6, 2], v: { "line passed in": ["*cart again: { price, qty }"], "Cache of line.price": ["!shared table lookup"], State: ["!MEGAMORPHIC (stays)"] }, t: [["L2", "back to shape S1 only", "no repair"]], p: ["Stuck", "is-out"], n: "Calling with the cart shape again does not repair the cache. It stays megamorphic while the function keeps its feedback, and the cart page pays for the other four pages." },
                { l: { 2: "is-out" }, v: { "line passed in": ["5 shapes into 1 place"], "Cache of line.price": ["!1, then 2–4, then gone"], State: ["!MEGAMORPHIC at call 5"] }, t: [["L2", "different shapes reaching this read", "5"]], p: ["Summary", "is-out"], n: "<b>Conclusion.</b> A cache belongs to a place in the code, so a shared helper collects the shapes of all its callers. Up to four shapes it only costs more compares; from the fifth it loses the fast path. This matters only if the helper is hot." },
            ],
        },
        border: {
            codeTitle: "normalise first",
            panes: ["Object", "Cache in toLine", "Cache in lineTotal"],
            code: [
                "function toLine(source) {",
                "  return { price: source.price, qty: source.qty };",
                "}",
                "function lineTotal(line) {",
                "  return line.price * line.qty;",
                "}",
                "const lines = sources.map(toLine);",
                "let total = 0;",
                "for (const line of lines) total += lineTotal(line);",
            ],
            steps: [
                { l: 7, v: { Object: ["5 sources, 5 shapes"], "Cache in toLine": [], "Cache in lineTotal": [] }, t: [["L7", "sources.length", "5"]], p: ["Scene", "is-act"], n: "The same five objects. This time each one first passes through <code>toLine</code>, which copies the two fields the hot code needs." },
                { l: [7, 2], v: { Object: ["*in: { price, qty }", "+out: { price, qty } = L"], "Cache in toLine": ["*S1", "~MONOMORPHIC"] }, t: [["L2", "source shape", "S1"], ["L2", "literal → shape", "L"]], p: ["Convert 1", "is-act"], n: "<code>toLine</code> reads <code>price</code> from the cart line and builds a new object from one literal. Every object from that literal has the same shape, L." },
                { l: [7, 2], v: { Object: ["*in: { sku, price, qty }", "+out: { price, qty } = L"], "Cache in toLine": ["S1", "*S2", "~POLYMORPHIC"] }, t: [["L2", "source shape", "S2"], ["L2", "output shape", "L"]], p: ["Convert 2", "is-cmp"], n: "The wishlist item is a new shape for the read inside <code>toLine</code>. The output is shape L again." },
                { l: [7, 2], v: { Object: ["*in: order, invoice, gift", "+out: 3 × shape L"], "Cache in toLine": ["!5 shapes seen", "!MEGAMORPHIC"] }, t: [["L2", "shapes seen in toLine", "5"], ["L2", "output shapes", "1"]], p: ["Convert 3–5", "is-out"], n: "Three more shapes arrive, and the read inside <code>toLine</code> becomes megamorphic. That is accepted: <code>toLine</code> runs once per line." },
                { l: [9, 5], v: { Object: ["*line 1: shape L"], "Cache in lineTotal": ["*L", "~MONOMORPHIC", "total 24"] }, t: [["L5", "12 * 2", "24"]], p: ["Call 1", "is-act"], n: "Now the hot helper runs. Its first line has shape L, and the cache stores it." },
                { l: [9, 5], v: { Object: ["+lines 2–5: shape L"], "Cache in lineTotal": ["+L: hit, hit, hit, hit", "~MONOMORPHIC", "total 87"] }, t: [["L5", "shape = L?", "true"], ["L9", "24 + 9 + 30 + 15 + 9", "87"]], p: ["Calls 2–5", "is-done"], n: "The other four lines have shape L too. Four hits, no new entry. The total is <code>87</code>, the same as before." },
                { l: { 2: "is-cmp", 5: "is-done" }, v: { Object: ["+5 shapes in, 1 shape out"], "Cache in toLine": ["!MEGAMORPHIC, runs once per line"], "Cache in lineTotal": ["+MONOMORPHIC, runs every pass"] }, t: [["L5", "cacheState(lineTotal)", "MONOMORPHIC"], ["L2", "cacheState(toLine)", "MEGAMORPHIC"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Converting at the border moves the many shapes to code that runs once per line and leaves one shape for the code that runs in every pass. The trade-off is one extra small object per line, so do it only where a profile shows a hot helper." },
            ],
        },
    },
});

/* ==== pack: t-storage ==== */

/* ---- pack t-storage: Browser Storage & Realtime ---- */

synced("storage-idb-transaction", {
    title: "IndexedDB: open, upgrade, write, and the await that ends the transaction",
    codeTitle: "one transaction",
    code: [
        "const open = indexedDB.open(\"bookshop\", 1);",
        "open.onupgradeneeded = () => {",
        "  open.result.createObjectStore(\"books\", { keyPath: \"id\" });",
        "};",
        "const db = await done(open);",
        "const tx = db.transaction(\"books\", \"readwrite\");",
        "const books = tx.objectStore(\"books\");",
        "await done(books.put({ id: 1, title: \"Dune\", stock: 3 }));",
        "const dune = await done(books.get(1));",
        "await fetch(\"/api/stock/1\");      // not an IndexedDB request",
        "books.put({ ...dune, stock: 2 });",
    ],
    panes: ["Database", "Transaction", "Events"],
    empty: { Database: "no database yet", Transaction: "none", Events: "none yet" },
    steps: [
        { l: 1, v: { Database: ["*bookshop: does not exist"], Events: ["~open request: pending"] }, t: [["L1", "indexedDB.open(\"bookshop\", 1)", "request"]], p: ["Open", "is-act"], n: "<code>open</code> returns a request at once. The answer comes later as an event. The database <code>bookshop</code> does not exist yet, so its version counts as <code>0</code>." },
        { l: [3, 2], v: { Database: ["*bookshop, version 1", "*store books (key: id)"], Transaction: ["*versionchange"], Events: ["*upgradeneeded: 0 → 1"] }, t: [["L2", "stored version 0 &lt; asked version 1", "true"], ["L3", "createObjectStore(\"books\")", "created"]], p: ["Upgrade", "is-act"], n: "The asked version is higher, so <code>upgradeneeded</code> fires. This handler is the only place where stores and indexes can be created. It runs inside a <code>versionchange</code> transaction." },
        { l: 5, v: { Database: ["+bookshop, version 1", "+store books (key: id)"], Transaction: ["+versionchange: complete"], Events: ["upgradeneeded: 0 → 1", "+success: db is open"] }, t: [["L5", "open.result → the database", "resolved"]], p: ["Opened", "is-done"], n: "The upgrade is saved, then <code>success</code> fires. The helper <code>done</code> turns that event into a resolved promise, so <code>await</code> works." },
        { l: [6, 7], v: { Transaction: ["*readwrite on books", "~pending requests: 0"], Events: ["success: db is open"] }, t: [["L6", "db.transaction(\"books\", \"readwrite\")", "active"]], p: ["Begin", "is-act"], n: "A transaction names its stores and its mode. It is <b>active</b> right now, in the task that created it. It lives only as long as it has work." },
        { l: 8, v: { Transaction: ["*readwrite on books", "*pending requests: 1 (put)"], Events: ["~put: pending"] }, t: [["L8", "books.put({ id: 1, … })", "request"], ["L8", "pending requests → 1", "stays alive"]], p: ["Request", "is-act"], n: "<code>put</code> places a request. A pending request keeps the transaction alive while your code waits." },
        { l: { 8: "is-done" }, v: { Database: ["bookshop, version 1", "~books[1]: Dune, stock 3"], Transaction: ["*readwrite on books", "~pending requests: 0"], Events: ["+put success: key 1"] }, t: [["L8", "request.result → 1", "the key"]], p: ["Success", "is-done"], n: "The request succeeds with the key <code>1</code>. Your code continues straight after the <code>success</code> event, while the transaction is still active, so it may place the next request." },
        { l: 9, v: { Transaction: ["*readwrite on books", "~pending requests: 0 (get done)"], Events: ["put success: key 1", "+get success: Dune, stock 3"] }, t: [["L9", "books.get(1)", "{ id: 1, title: \"Dune\", stock: 3 }"]], p: ["Read", "is-done"], n: "<code>get(1)</code> works the same way: a request, then a <code>success</code> event with the record. The read sees the write from the same transaction." },
        { l: 10, v: { Database: ["bookshop, version 1", "+books[1]: Dune, stock 3"], Transaction: ["!no request pending", "+complete: committed"], Events: ["get success: Dune, stock 3", "~fetch: waiting for the network"] }, t: [["L10", "pending IndexedDB requests → 0", "none"], ["L10", "transaction commits by itself", "complete"]], p: ["Auto-commit", "is-cmp"], n: "<code>fetch</code> is not an IndexedDB request. The transaction has nothing left to do, so it <b>commits by itself</b> and fires <code>complete</code>. The record is saved." },
        { l: { 11: "is-out" }, v: { Transaction: ["!finished"], Events: ["fetch: answered", "!put: TransactionInactiveError"] }, t: [["L11", "transaction still active?", "false"], ["L11", "books.put(…)", "throws"]], p: ["Throws", "is-out"], n: "When the code continues, the transaction is over. <code>books.put</code> throws <code>TransactionInactiveError</code>, and the stock is still <code>3</code>." },
        { l: { 10: "is-out", 6: "is-done", 11: "is-done" }, v: { Transaction: ["+1. fetch first", "+2. then open the transaction", "+3. inside: await only its requests"], Events: ["+put would now succeed"] }, t: [["L10", "move the fetch above line 6", "fix"], ["L6", "open the transaction as late as possible", "rule"]], p: ["Fix", "is-done"], n: "<b>Conclusion.</b> A transaction has no commit call: it ends as soon as no request is pending. Do slow work such as <code>fetch</code> before you open it, and inside it wait only for IndexedDB requests. The price is that you cannot hold a transaction open across other work." },
    ],
});

synced("q-storage-cart-persist", {
    title: "Loading the cart: three visitors that break the naive version",
    options: [
        { value: "naive", label: "1. Parse whatever is there (breaks)" },
        { value: "guarded", label: "2. One guarded wrapper (never throws)" },
    ],
    panes: ["Stored text", "In memory", "Result"],
    empty: { "Stored text": "nothing stored", "In memory": "nothing yet", Result: "nothing yet" },
    variants: {
        naive: {
            codeTitle: "parse with no checks",
            code: [
                "const loadCart = () => JSON.parse(store.getItem(\"cart\"));",
                "loadCart().items.length;          // visitor 1: first visit",
                "store.setItem(\"cart\", '{\"items\":[{\"id\":1,\"qty\":2}');",
                "loadCart().items.length;          // visitor 2: text cut off",
                "store.setItem(\"cart\", \"[1,2]\");",
                "loadCart().items;                 // visitor 3: old format",
            ],
            steps: [
                { l: 1, v: { "Stored text": ["cart: no such key"] }, t: [["L1", "loadCart = parse what getItem returns", "defined"]], p: ["Setup", "is-cmp"], n: "The naive loader assumes three things: the key exists, the text is valid JSON, and the data has today's shape. Three visitors test one assumption each." },
                { l: [2, 1], v: { "In memory": ["*getItem(\"cart\") → null", "*JSON.parse(null) → null"] }, t: [["L1", "store.getItem(\"cart\")", "null"], ["L1", "JSON.parse(null)", "null, no error"]], p: ["Visitor 1", "is-act"], n: "Visitor 1 is new. A missing key gives <code>null</code>, and <code>JSON.parse(null)</code> quietly returns <code>null</code> too." },
                { l: { 2: "is-out" }, v: { "In memory": ["!cart = null"], Result: ["!TypeError: reading 'items'"] }, t: [["L2", "null.items", "TypeError"]], p: ["Throws", "is-out"], n: "Reading <code>.items</code> of <code>null</code> throws a <code>TypeError</code>. On a real page this stops the script on the very first visit." },
                { l: 3, v: { "Stored text": ["*cart: {\"items\":[{\"id\":1,\"qty\":2}"], "In memory": ["text ends too early"] }, t: [["L3", "the closing ] and } are missing", "cut off"]], p: ["Visitor 2", "is-act"], n: "Visitor 2 has a damaged value. A full store, a crash in the middle of a write or an edit by hand can all leave text like this." },
                { l: { 4: "is-out", 1: "is-cmp" }, v: { "In memory": ["!JSON.parse throws"], Result: ["TypeError: reading 'items'", "!SyntaxError"] }, t: [["L1", "JSON.parse('{\"items\":[{\"id\":1,\"qty\":2}')", "SyntaxError"]], p: ["Throws", "is-out"], n: "<code>JSON.parse</code> throws a <code>SyntaxError</code>. Without a <code>try</code> around it, the page breaks on every visit until the user clears the storage." },
                { l: 5, v: { "Stored text": ["*cart: [1,2]"], "In memory": ["last year's format: an array"] }, t: [["L5", "valid JSON, old shape", "parses"]], p: ["Visitor 3", "is-act"], n: "Visitor 3 last came a year ago. Back then the cart was a plain array of ids. The text is valid JSON." },
                { l: { 6: "is-out" }, v: { "In memory": ["~cart = [1, 2]", "!cart.items → undefined"], Result: ["TypeError: reading 'items'", "SyntaxError", "!undefined, and no error"] }, t: [["L6", "[1, 2].items", "undefined"]], p: ["Silent", "is-out"], n: "This is the worst case, because nothing throws. <code>items</code> is <code>undefined</code>, and the bug appears somewhere else, later." },
                { l: { 1: "is-out" }, v: { "In memory": ["!no check for null", "!no try around the parse", "!no check of shape or version"], "Stored text": ["cart: anything at all"] }, t: [["L1", "missing → TypeError", "crash"], ["L1", "cut off → SyntaxError", "crash"], ["L1", "old shape → undefined", "silent"]], p: ["Summary", "is-out"], n: "<b>Conclusion.</b> Stored text is input from outside. It can be missing, cut off or old, and the one-line loader fails differently for each. The line is short, and the cost is a page that breaks for some users." },
            ],
        },
        guarded: {
            codeTitle: "guarded load and save",
            code: [
                "load() {",
                "  const raw = storage.getItem(\"cart:v2\");",
                "  if (raw === null) return fallback();",
                "  let box;",
                "  try { box = JSON.parse(raw); } catch { box = null; }",
                "  const fresh = box && box.exp > now();",
                "  if (!fresh || !isValid(box.data)) {",
                "    storage.removeItem(\"cart:v2\");",
                "    return fallback();",
                "  }",
                "  return box.data;",
                "},",
                "save(data) {",
                "  const box = { v: 2, exp: now() + 60_000, data };",
                "  storage.setItem(\"cart:v2\", JSON.stringify(box));",
                "},",
            ],
            steps: [
                { l: [2, 1], v: { "Stored text": ["cart:v2: no such key"], "In memory": ["now = 1000", "*raw = null"] }, t: [["L2", "storage.getItem(\"cart:v2\")", "null"]], p: ["First visit", "is-act"], n: "The wrapper owns the key <code>cart:v2</code>. The clock is passed in and starts at <code>1000</code>. On the first visit there is nothing stored." },
                { l: { 3: "is-done" }, v: { "In memory": ["now = 1000", "raw = null"], Result: ["+load → { items: [] }"] }, t: [["L3", "raw === null", "true"]], p: ["Fallback", "is-done"], n: "A missing key is a normal case. <code>load</code> returns the default, an empty cart, and nothing throws." },
                { l: [14, 13], v: { "In memory": ["now = 1000", "*exp = 1000 + 60000 = 61000"] }, t: [["L14", "now() + 60_000", "61000"]], p: ["Save", "is-act"], n: "<code>save</code> wraps the cart in an envelope: the version <code>2</code> and the time <code>61000</code> at which the data stops being valid." },
                { l: 15, v: { "Stored text": ["+cart:v2 =", "+v: 2", "+exp: 61000", "+data: items [{ id: 1, qty: 2 }]"], Result: ["load → { items: [] }", "+save → true"] }, t: [["L15", "setItem(\"cart:v2\", JSON.stringify(box))", "written"]], p: ["Stored", "is-done"], n: "The envelope is stored as one JSON string. In the full code a <code>QuotaExceededError</code> is caught here and <code>save</code> returns <code>false</code>." },
                { l: [6, 5, 2], v: { "In memory": ["now = 1000", "*box.exp = 61000", "*fresh: 61000 > 1000"] }, t: [["L5", "JSON.parse(raw)", "parsed"], ["L6", "61000 > 1000", "true"]], p: ["Load", "is-act"], n: "The next load finds the text, parses it and compares the expiry with the clock. It is still fresh." },
                { l: { 7: "is-out", 11: "is-done" }, v: { "In memory": ["now = 1000", "+fresh and valid"], Result: ["load → { items: [] }", "save → true", "+load → items [{ id: 1, qty: 2 }]"] }, t: [["L7", "!fresh || !isValid(box.data)", "false"], ["L11", "return box.data", "the cart"]], p: ["Hit", "is-done"], n: "Fresh, and the data has an <code>items</code> array, so the stored cart comes back." },
                { l: 5, v: { "Stored text": ["!cart:v2 = {\"items\":[{\"id\":1"], "In memory": ["now = 1000", "!JSON.parse throws", "*caught: box = null"] }, t: [["L5", "JSON.parse(raw) → SyntaxError", "caught"], ["L5", "box", "null"]], p: ["Corrupt", "is-out"], n: "Now the stored text is cut off. The <code>try</code> catches the <code>SyntaxError</code> and turns it into <code>box = null</code>." },
                { l: [8, 7, 9], v: { "Stored text": ["cart:v2: removed"], "In memory": ["now = 1000", "box = null → not fresh"], Result: ["save → true", "load → items [{ id: 1, qty: 2 }]", "+load → { items: [] }"] }, t: [["L6", "fresh", "null"], ["L7", "!fresh", "true"], ["L8", "removeItem(\"cart:v2\")", "cleaned"]], p: ["Cleaned", "is-done"], n: "A <code>null</code> box is not fresh. The wrapper removes the bad value, so the next visit starts clean, and returns the default." },
                { l: { 6: "is-out" }, v: { "Stored text": ["cart:v2 =", "v: 2", "!exp: 61000", "data: items [{ id: 1, qty: 2 }]"], "In memory": ["*now = 61001", "!61000 > 61001 is false"] }, t: [["L6", "box.exp > now() → 61000 > 61001", "false"]], p: ["Expired", "is-out"], n: "The cart is saved again and the clock moves to <code>61001</code>, a little more than 60 seconds later. The stored expiry <code>61000</code> has passed." },
                { l: { 3: "is-done", 5: "is-done", 7: "is-done", 8: "is-done", 9: "is-done" }, v: { "Stored text": ["+cart:v2: removed (expired)"], "In memory": ["+missing → fallback", "+corrupt → fallback", "+expired or old shape → fallback"], Result: ["load → items [{ id: 1, qty: 2 }]", "load → { items: [] }", "+load → { items: [] }"] }, t: [["L3", "missing key", "fallback"], ["L5", "text that does not parse", "fallback"], ["L7", "expired or wrong shape", "remove + fallback"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> One wrapper checks every read: present, parses, fresh, right shape. Any failure removes the value and returns a default, so the page never breaks on stored data. It costs about 30 lines, written once." },
            ],
        },
    },
});

synced("q-storage-token-xss", {
    title: "An injected script on the shop page: what can it take?",
    options: [
        { value: "storage", label: "1. Token in localStorage (stolen)" },
        { value: "cookie", label: "2. Session in an HttpOnly cookie" },
    ],
    panes: ["Browser stores", "Injected script", "Attacker"],
    empty: { "Injected script": "not on the page yet", Attacker: "has nothing" },
    variants: {
        storage: {
            codeTitle: "token in localStorage",
            code: [
                "// the shop's own code, after login",
                "localStorage.setItem(\"token\", \"eyJhbGciOi.ada.sig\");",
                "// later: the injected script, on the same page",
                "const loot = localStorage.getItem(\"token\");",
                "console.log(loot);",
                "// one request sends loot to the attacker's server",
            ],
            steps: [
                { l: 2, v: { "Browser stores": ["*localStorage", "*token: eyJhbGciOi.ada.sig"] }, t: [["L2", "localStorage.setItem(\"token\", …)", "stored"]], p: ["Login", "is-act"], n: "Ada logs in. The shop's code stores the token in <code>localStorage</code>, so that it can add it to every <code>fetch</code>." },
                { l: 3, v: { "Browser stores": ["localStorage", "token: eyJhbGciOi.ada.sig"], "Injected script": ["!runs inside shop.example", "~same rights as the shop's code"] }, t: [["L3", "a book review contains a script", "XSS"]], p: ["Injected", "is-out"], n: "A review that the shop did not escape contains a script. It now runs in Ada's browser, inside the shop's page, with the same rights as the shop's own code." },
                { l: 4, v: { "Browser stores": ["localStorage", "!token: read by the script"], "Injected script": ["runs inside shop.example", "*getItem(\"token\")"] }, t: [["L4", "localStorage.getItem(\"token\")", "allowed"]], p: ["Read", "is-out"], n: "Web Storage has no idea which script is asking. Any script of the origin can read every key." },
                { l: 5, v: { "Injected script": ["runs inside shop.example", "!loot = eyJhbGciOi.ada.sig"] }, t: [["L5", "loot", "eyJhbGciOi.ada.sig"]], p: ["Got it", "is-out"], n: "The script holds the complete token as a plain string: <code>eyJhbGciOi.ada.sig</code>." },
                { l: 6, v: { "Injected script": ["loot = eyJhbGciOi.ada.sig", "*sends it away"], Attacker: ["!has the token"] }, t: [["L6", "request to the attacker's server", "sent"]], p: ["Sent", "is-out"], n: "One request carries the token to a server of the attacker. From now on the attack no longer needs the shop's page." },
                { l: { 6: "is-out" }, v: { "Browser stores": ["localStorage", "token: still there"], "Injected script": ["no longer needed"], Attacker: ["!has the token", "!calls the API as Ada", "!from any machine"] }, t: [["L6", "token valid until it expires", "reusable"], ["L6", "Ada closes the tab", "no effect"]], p: ["Stolen", "is-out"], n: "The attacker calls the API as Ada from another machine. Closing the tab changes nothing. Only the server can end it, by making the token invalid." },
                { l: { 2: "is-out", 4: "is-out" }, v: { "Browser stores": ["!localStorage: open to every script"], "Injected script": ["!one XSS hole was enough"], Attacker: ["!keeps the token until it expires"] }, t: [["L2", "your code can read the token", "true"], ["L4", "so every script on the page can", "true"]], p: ["Summary", "is-out"], n: "<b>Conclusion.</b> A value that your JavaScript can read can be read by any script on the page. Web Storage is easy to use for tokens, and that ease is the weakness: one XSS hole gives the token away for good." },
            ],
        },
        cookie: {
            codeTitle: "HttpOnly session cookie",
            code: [
                "// the server answers the login with:",
                "// Set-Cookie: sid=abc123; HttpOnly; Secure; SameSite=Lax",
                "// Set-Cookie: theme=dark",
                "console.log(document.cookie);   // the injected script",
                "document.cookie = \"sid=stolen\";",
                "console.log(document.cookie);",
                "const res = await fetch(\"/api/orders\");",
            ],
            steps: [
                { l: [2, 3], v: { "Browser stores": ["+cookie sid: abc123 (HttpOnly)", "cookie theme: dark"] }, t: [["L2", "sid: HttpOnly → hidden from JavaScript", "set by server"], ["L3", "theme: a normal cookie", "visible"]], p: ["Login", "is-act"], n: "Ada logs in. The server sets the session cookie itself, with <code>HttpOnly</code>. The shop's JavaScript never sees the value <code>abc123</code>." },
                { l: 4, v: { "Injected script": ["!runs inside shop.example", "*reads document.cookie"] }, t: [["L4", "the same XSS hole as before", "injected"]], p: ["Injected", "is-out"], n: "The same injected script runs. It asks for the cookies, the way it asked for the token." },
                { l: { 4: "is-done" }, v: { "Injected script": ["runs inside shop.example", "~sees: theme=dark", "+sid: not in the list"] }, t: [["L4", "document.cookie", "\"theme=dark\""]], p: ["Hidden", "is-done"], n: "<code>document.cookie</code> gives <code>theme=dark</code> and nothing else. An <code>HttpOnly</code> cookie is not shown to any script." },
                { l: 5, v: { "Browser stores": ["+cookie sid: abc123 (unchanged)", "cookie theme: dark"], "Injected script": ["sees: theme=dark", "*writes sid=stolen"] }, t: [["L5", "document.cookie = \"sid=stolen\"", "ignored"]], p: ["Ignored", "is-done"], n: "The script tries to replace the session cookie. The write does nothing: script code cannot overwrite an <code>HttpOnly</code> cookie." },
                { l: 6, v: { "Injected script": ["~sees: theme=dark again"], Attacker: ["+still has nothing"] }, t: [["L6", "document.cookie", "\"theme=dark\""]], p: ["Nothing", "is-done"], n: "Reading again still shows only <code>theme=dark</code>. There is no session value to send away." },
                { l: 7, v: { "Browser stores": ["*cookie sid: sent by the browser", "cookie theme: dark"], "Injected script": ["!fetch(\"/api/orders\") as Ada"], Attacker: ["~can act only while the page is open"] }, t: [["L7", "same-origin request: browser adds sid", "status 200"]], p: ["Limit", "is-out"], n: "The limit of this defence: the script can still call the API from Ada's page, and the browser attaches the cookie. It can <b>use</b> the session while the page is open, but it cannot carry it away." },
                { l: { 2: "is-cmp" }, v: { "Browser stores": ["+cookie sid: stays in the browser", "cookie theme: dark"], "Injected script": ["page closed: gone"], Attacker: ["~own site posts to shop.example", "+SameSite=Lax: sid not sent"] }, t: [["L2", "cross-site POST with SameSite=Lax", "cookie withheld"]], p: ["SameSite", "is-done"], n: "Cookies bring one new risk: another site can send requests to the shop. <code>SameSite=Lax</code> makes the browser leave the cookie out of a cross-site <code>POST</code>." },
                { l: { 2: "is-done", 4: "is-done", 7: "is-out" }, v: { "Browser stores": ["+sid: no script can read it"], "Injected script": ["!can still act while the page is open"], Attacker: ["+never holds the session"] }, t: [["L2", "HttpOnly + Secure + SameSite", "the recipe"], ["L7", "XSS must still be prevented", "open risk"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Let the server keep the session in an <code>HttpOnly; Secure; SameSite</code> cookie: no script can read or replace it. The trade-off is that cookies need protection against requests from other sites, and an injected script can still act while the page is open." },
            ],
        },
    },
});

synced("q-storage-reconnect-backoff", {
    title: "Reconnecting with backoff, a cap and jitter (random numbers 0.5, 0.9, 0.2, 0.7)",
    codeTitle: "reconnect loop",
    code: [
        "function backoffDelay(attempt, { baseMs = 500, capMs = 8000, random }) {",
        "  const ceiling = Math.min(capMs, baseMs * 2 ** attempt);",
        "  return Math.round(random() * ceiling);",
        "}",
        "let attempt = 0;",
        "const connect = () => {",
        "  const socket = open();",
        "  socket.onopen = () => { attempt = 0; log(\"open\"); };",
        "  socket.onclose = ({ code }) => {",
        "    if (code === 1000 || code === 4001) return log(\"stop\");",
        "    const wait = backoffDelay(attempt++, { random });",
        "    schedule(connect, wait);",
        "  };",
        "};",
        "connect();",
    ],
    panes: ["Connection", "Backoff", "Log"],
    empty: { Log: "nothing yet", Backoff: "not needed yet" },
    steps: [
        { l: [15, 7, 5], v: { Connection: ["*socket 1: CONNECTING"], Backoff: ["attempt = 0"] }, t: [["L5", "attempt", "0"], ["L7", "open()", "socket 1"]], p: ["Connect", "is-act"], n: "The server is restarting. The client opens its first socket. <code>attempt</code> counts the failures in a row and starts at <code>0</code>." },
        { l: [9, 10], v: { Connection: ["!socket 1: closed, code 1006"] }, t: [["L10", "1006 === 1000 || 1006 === 4001", "false"]], p: ["Dropped", "is-out"], n: "The socket closes with code <code>1006</code>: the connection broke with no close message. That is not one of the two codes that mean \"stop\", so the client will try again." },
        { l: [11, 2, 3], v: { Backoff: ["*ceiling = min(8000, 500 × 1) = 500", "*wait = 0.5 × 500 = 250 ms", "attempt = 1"], Log: ["~retry 1 in 250 ms"] }, t: [["L2", "Math.min(8000, 500 * 2 ** 0)", "500"], ["L3", "Math.round(0.5 * 500)", "250"]], p: ["Wait 250", "is-act"], n: "The ceiling for attempt <code>0</code> is <code>500</code> ms. The random number <code>0.5</code> picks a point inside it: <code>250</code> ms. Then <code>attempt</code> becomes <code>1</code>." },
        { l: [12, 7], v: { Connection: ["*socket 2: CONNECTING", "~started after 250 ms"], Backoff: ["attempt = 1"] }, t: [["L12", "schedule(connect, 250)", "timer"], ["L7", "open()", "socket 2"]], p: ["Retry 1", "is-act"], n: "After 250 ms the timer calls <code>connect</code> again and a second socket starts. The server is still down." },
        { l: [11, 2, 3], v: { Connection: ["!socket 2: closed, code 1006"], Backoff: ["*ceiling = min(8000, 500 × 2) = 1000", "*wait = 0.9 × 1000 = 900 ms", "attempt = 2"], Log: ["retry 1 in 250 ms", "~retry 2 in 900 ms"] }, t: [["L2", "Math.min(8000, 500 * 2 ** 1)", "1000"], ["L3", "Math.round(0.9 * 1000)", "900"]], p: ["Wait 900", "is-act"], n: "Second failure. The ceiling doubles to <code>1000</code> ms, and the random number <code>0.9</code> gives a wait of <code>900</code> ms." },
        { l: { 8: "is-done" }, v: { Connection: ["+socket 3: OPEN", "~started after 900 ms"], Backoff: ["+attempt = 0 (reset)"], Log: ["retry 1 in 250 ms", "retry 2 in 900 ms", "+open"] }, t: [["L8", "attempt = 0", "reset"]], p: ["Open", "is-done"], n: "The server is back and the third socket opens. A good connection resets <code>attempt</code> to <code>0</code>, so the next problem starts with short waits again." },
        { l: [11, 2, 3], v: { Connection: ["!socket 3: closed, code 1006"], Backoff: ["*ceiling = 500 again", "*wait = 0.2 × 500 = 100 ms", "attempt = 1"], Log: ["retry 2 in 900 ms", "open", "~retry 1 in 100 ms"] }, t: [["L2", "Math.min(8000, 500 * 2 ** 0)", "500"], ["L3", "Math.round(0.2 * 500)", "100"]], p: ["Wait 100", "is-act"], n: "Later the connection drops again. Because of the reset, the ceiling is <code>500</code> ms once more. With <code>0.2</code> the wait is <code>100</code> ms." },
        { l: [11, 2, 3], v: { Connection: ["!socket 4: closed, code 1006"], Backoff: ["*ceiling = 1000", "*wait = 0.7 × 1000 = 700 ms", "attempt = 2"], Log: ["open", "retry 1 in 100 ms", "~retry 2 in 700 ms"] }, t: [["L2", "Math.min(8000, 500 * 2 ** 1)", "1000"], ["L3", "Math.round(0.7 * 1000)", "700"]], p: ["Wait 700", "is-act"], n: "Socket 4 fails as well. The ceiling is <code>1000</code> ms and <code>0.7</code> gives <code>700</code> ms. Two clients with different random numbers would now come back at different times." },
        { l: [10, 9, 8], v: { Connection: ["+socket 5: OPEN", "!then closed, code 4001"], Backoff: ["attempt = 0"], Log: ["retry 2 in 700 ms", "+open", "!closed 4001, stop"] }, t: [["L8", "attempt = 0", "reset"], ["L10", "4001 === 4001", "true"]], p: ["Stop", "is-done"], n: "Socket 5 opens, and the server closes it with the shop's own code <code>4001</code>: not logged in. Trying again cannot help, so the loop stops. The page should send Ada to the login." },
        { l: { 2: "is-done", 3: "is-done", 8: "is-done", 10: "is-done" }, v: { Connection: ["+no retry after 1000 or 4001"], Backoff: ["+ceilings: 500, 1000, 2000, 4000", "+then 8000 for every further try", "+wait: random point below the ceiling", "+reset after a good open"], Log: ["+5 sockets, 4 waits: 250, 900, 100, 700"] }, t: [["L2", "backoff with a cap", "500 … 8000"], ["L3", "jitter", "0 … ceiling"], ["L10", "codes that must not retry", "exit"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Double the ceiling after each failure, cap it, and wait a random time below it. Reset after a good connection, and do not retry after a close that a retry cannot fix. The trade-off: a client may wait a few seconds longer, and the server is not hit by everyone at once." },
    ],
});

synced("q-storage-tab-sync", {
    title: "Two tabs, one cart: Dune in tab A, Emma in tab B",
    options: [
        { value: "naive", label: "1. Each tab keeps its own copy (loses Dune)" },
        { value: "synced", label: "2. Fresh read, then notify (both stay)" },
    ],
    panes: ["Tab A", "Shared store", "Tab B"],
    empty: { "Shared store": "nothing stored" },
    variants: {
        naive: {
            codeTitle: "read once, write the copy",
            code: [
                "function naiveCart(tab) {",
                "  let items = JSON.parse(tab.get(\"cart\") ?? \"[]\");   // read once",
                "  return {",
                "    add(title) {",
                "      items = [...items, title];",
                "      tab.set(\"cart\", JSON.stringify(items));",
                "    },",
                "  };",
                "}",
                "tabA.add(\"Dune\");",
                "tabB.add(\"Emma\");",
            ],
            steps: [
                { l: 2, v: { "Tab A": ["items = []"], "Shared store": ["cart: no such key"], "Tab B": ["items = []"] }, t: [["L2", "tab.get(\"cart\") ?? \"[]\"", "\"[]\" in both tabs"]], p: ["Load", "is-cmp"], n: "Both tabs load the page while the cart is empty. Each one reads the store <b>once</b> and keeps its own copy in <code>items</code>." },
                { l: [10, 5], v: { "Tab A": ["*items = [Dune]"] }, t: [["L5", "[...[], \"Dune\"]", "[Dune]"]], p: ["Tab A adds", "is-act"], n: "Ada adds \"Dune\" in tab A. The tab changes its own copy." },
                { l: 6, v: { "Tab A": ["+items = [Dune]"], "Shared store": ["*cart: [\"Dune\"]"] }, t: [["L6", "tab.set(\"cart\", '[\"Dune\"]')", "written"]], p: ["Write", "is-act"], n: "Tab A writes its copy to the shared store. So far everything is right." },
                { l: { 2: "is-out" }, v: { "Shared store": ["cart: [\"Dune\"]"], "Tab B": ["!items = [] (stale)", "!nobody told this tab"] }, t: [["L2", "tab B read the store at load time", "stale copy"]], p: ["Stale", "is-out"], n: "Tab B still holds the empty cart from load time. It does not listen for changes, so its copy is now out of date." },
                { l: [11, 5], v: { "Tab B": ["*items = [Emma]"] }, t: [["L5", "[...[], \"Emma\"]", "[Emma]"]], p: ["Tab B adds", "is-act"], n: "Ada switches to tab B and adds \"Emma\". Tab B builds the new cart from its stale copy: only <code>[Emma]</code>." },
                { l: { 6: "is-out" }, v: { "Shared store": ["!cart: [\"Emma\"]", "!Dune is gone"], "Tab B": ["+items = [Emma]"] }, t: [["L6", "tab.set(\"cart\", '[\"Emma\"]')", "overwrites"]], p: ["Lost update", "is-out"], n: "Tab B writes its copy and replaces the stored cart. \"Dune\" is gone from the store. This is a lost update." },
                { l: { 10: "is-done", 11: "is-out" }, v: { "Tab A": ["~still shows [Dune]", "!after a reload: [Emma]"], "Shared store": ["cart: [\"Emma\"]"], "Tab B": ["~shows [Emma]"] }, t: [["L10", "tab A shows", "[Dune]"], ["L11", "the store holds", "[\"Emma\"]"]], p: ["Out of step", "is-out"], n: "The two tabs now show different carts, and neither matches what Ada wanted. After a reload both show only \"Emma\"." },
                { l: { 2: "is-out", 6: "is-out" }, v: { "Tab A": ["!read once, at load"], "Shared store": ["!the last write wins"], "Tab B": ["!wrote an old copy back"] }, t: [["L2", "a copy that is read once goes stale", "cause"], ["L6", "writing the whole copy back", "overwrites"]], p: ["Summary", "is-out"], n: "<b>Conclusion.</b> Each tab is its own program with its own copy. Reading once and writing the whole copy back means the last writer wins and other changes are lost. It needs no extra code, and it loses data." },
            ],
        },
        synced: {
            codeTitle: "fresh read, then notify",
            code: [
                "function syncedCart(tab, render) {",
                "  const read = () => JSON.parse(tab.get(\"cart\") ?? \"[]\");",
                "  let items = read();",
                "  tab.onchange = ({ key, newValue }) => {",
                "    if (key !== \"cart\") return;",
                "    items = newValue === null ? [] : JSON.parse(newValue);",
                "    render(tab.name, items);",
                "  };",
                "  return {",
                "    add(title) {",
                "      items = [...read(), title];",
                "      tab.set(\"cart\", JSON.stringify(items));",
                "      render(tab.name, items);",
                "    },",
                "  };",
                "}",
                "tabA.add(\"Dune\");",
                "tabB.add(\"Emma\");",
            ],
            steps: [
                { l: [3, 4], v: { "Tab A": ["items = []", "~listening for changes"], "Shared store": ["cart: no such key"], "Tab B": ["items = []", "~listening for changes"] }, t: [["L3", "read()", "[] in both tabs"], ["L4", "tab.onchange = …", "listening"]], p: ["Load", "is-cmp"], n: "Both tabs start with an empty cart. This time each tab also sets a handler for changes made by <b>other</b> tabs." },
                { l: [17, 11], v: { "Tab A": ["*read() → []", "*items = [Dune]"] }, t: [["L11", "[...read(), \"Dune\"]", "[Dune]"]], p: ["Tab A adds", "is-act"], n: "Tab A adds \"Dune\". It first reads the store again, then adds to that fresh value." },
                { l: 12, v: { "Tab A": ["items = [Dune]"], "Shared store": ["*cart: [\"Dune\"]", "~change event → tab B"] }, t: [["L12", "tab.set(\"cart\", '[\"Dune\"]')", "written"], ["L12", "event goes to every other tab", "tab B"]], p: ["Write", "is-act"], n: "The write changes the store. The store reports the change to every tab except the writer, the same rule as the browser's <code>storage</code> event." },
                { l: [6, 4, 5], v: { "Shared store": ["cart: [\"Dune\"]"], "Tab B": ["*onchange: key \"cart\"", "*items = [Dune]"] }, t: [["L5", "key !== \"cart\"", "false"], ["L6", "JSON.parse('[\"Dune\"]')", "[Dune]"]], p: ["Tab B hears", "is-act"], n: "Tab B's handler runs. The key is <code>cart</code>, so it takes the new value over. A <code>null</code> value would mean the key was removed." },
                { l: [7, 13], v: { "Tab A": ["+shows [Dune]"], "Tab B": ["+shows [Dune]"] }, t: [["L7", "render(\"B\", [Dune])", "drawn"], ["L13", "render(\"A\", [Dune])", "drawn"]], p: ["In step", "is-done"], n: "Both tabs draw the same cart. The output is <code>tab B shows [ 'Dune' ]</code>, then <code>tab A shows [ 'Dune' ]</code>." },
                { l: [18, 11], v: { "Tab B": ["*read() → [Dune]", "*items = [Dune, Emma]"] }, t: [["L11", "[...read(), \"Emma\"]", "[Dune, Emma]"]], p: ["Tab B adds", "is-act"], n: "Ada adds \"Emma\" in tab B. The fresh read gives <code>[Dune]</code>, so the new cart keeps \"Dune\"." },
                { l: 12, v: { "Shared store": ["+cart: [\"Dune\",\"Emma\"]", "~change event → tab A"], "Tab B": ["items = [Dune, Emma]"] }, t: [["L12", "tab.set(\"cart\", '[\"Dune\",\"Emma\"]')", "written"]], p: ["Write", "is-act"], n: "Tab B writes both books. The store reports the change to tab A." },
                { l: [6, 7, 13], v: { "Tab A": ["*onchange: items = [Dune, Emma]", "+shows [Dune, Emma]"], "Shared store": ["+cart: [\"Dune\",\"Emma\"]"], "Tab B": ["+shows [Dune, Emma]"] }, t: [["L6", "JSON.parse('[\"Dune\",\"Emma\"]')", "[Dune, Emma]"], ["L7", "render(\"A\", …) then render(\"B\", …)", "drawn"]], p: ["In step", "is-done"], n: "Tab A takes the value over and draws it, then tab B draws its own. Both show \"Dune\" and \"Emma\"." },
                { l: { 11: "is-done", 4: "is-done", 12: "is-done" }, v: { "Tab A": ["+reads before it writes"], "Shared store": ["+the one source of truth"], "Tab B": ["+hears every change"] }, t: [["L11", "read again before every write", "rule 1"], ["L4", "listen for changes from other tabs", "rule 2"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> Treat the store as the truth: read it again before each write and listen for changes from other tabs. That costs one extra read per write. The gap between read and write is small but not zero, so use an IndexedDB transaction or a Web Lock where two writes must never mix." },
            ],
        },
    },
});

/* ==== pack: t-security ==== */

/* ---- Security: prototype pollution through a "set by path" helper ---- */
synced("security-proto-pollution", {
    title: "Prototype pollution: setPath(settings, \"__proto__.isAdmin\", true)",
    codeTitle: "set by path",
    code: [
        "function setPath(target, path, value) {",
        "  const keys = path.split(\".\");",
        "  let node = target;",
        "  for (const key of keys.slice(0, -1)) {",
        "    node[key] ??= {};",
        "    node = node[key];",
        "  }",
        "  node[keys.at(-1)] = value;",
        "}",
        "setPath(settings, \"theme.mode\", \"dark\");",
        "setPath(settings, \"__proto__.isAdmin\", true);",
        "const lin = { name: \"Lin\" };",
        "console.log(lin.isAdmin);",
    ],
    panes: ["settings", "Object.prototype", "lin", "node points at"],
    empty: { settings: "{}", lin: "not created yet", "node points at": "-" },
    steps: [
        { l: 10, v: { "Object.prototype": ["toString()", "hasOwnProperty()", "__proto__ (accessor)"], "node points at": ["~settings"] }, t: [["L10", "path = \"theme.mode\"", "call 1"], ["L2", "keys = [\"theme\", \"mode\"]", "split"]], p: ["Honest path", "is-act"], n: "<code>settings</code> is empty. Like every plain object it inherits from <code>Object.prototype</code>. The first call uses an honest path, <code>theme.mode</code>." },
        { l: [5, 4], v: { settings: ["*theme: {}"], "node points at": ["~settings"] }, t: [["L5", "settings[\"theme\"] → undefined", "create {}"]], p: ["Create", "is-act"], n: "<code>settings[\"theme\"]</code> is <code>undefined</code>, so <code>??=</code> creates an empty object there. This is an own property of <code>settings</code>." },
        { l: [8, 6], v: { settings: ["+theme: { mode: \"dark\" }"], "node points at": ["~settings.theme"] }, t: [["L6", "node = settings.theme", "step in"], ["L8", "node[\"mode\"] = \"dark\"", "written"]], p: ["Write", "is-done"], n: "The walk steps into <code>settings.theme</code> and writes <code>mode</code>. Nothing outside <code>settings</code> changed. So far the helper is harmless." },
        { l: 11, v: { "node points at": ["*settings"] }, t: [["L11", "path = \"__proto__.isAdmin\"", "call 2"], ["L2", "keys = [\"__proto__\", \"isAdmin\"]", "split"]], p: ["Attacker's path", "is-out"], n: "The second path comes from a request. Its first key is <code>__proto__</code>." },
        { l: { 5: "is-cmp", 4: "is-cmp" }, v: { "Object.prototype": ["toString()", "hasOwnProperty()", "~__proto__ (accessor)"], "node points at": ["~settings"] }, t: [["L5", "settings[\"__proto__\"] → Object.prototype", "not nullish"]], p: ["Read", "is-cmp"], n: "<code>settings[\"__proto__\"]</code> is not an own property. The read finds the inherited accessor, which returns the prototype. The value is not nullish, so <code>??=</code> assigns nothing." },
        { l: { 6: "is-out" }, v: { "Object.prototype": ["toString()", "hasOwnProperty()", "__proto__ (accessor)"], "node points at": ["!Object.prototype"] }, t: [["L6", "node = settings[\"__proto__\"]", "left settings"]], p: ["Climbed", "is-out"], n: "Now <code>node</code> is <code>Object.prototype</code> itself: the one object that almost every other object inherits from. The walk has left <code>settings</code>." },
        { l: { 8: "is-out" }, v: { "Object.prototype": ["toString()", "hasOwnProperty()", "__proto__ (accessor)", "!isAdmin: true"] }, t: [["L8", "Object.prototype[\"isAdmin\"] = true", "polluted"]], p: ["Polluted", "is-out"], n: "The last line writes <code>isAdmin: true</code> onto <code>Object.prototype</code>. One request has changed a shared object." },
        { l: 12, v: { lin: ["*name: \"Lin\""], "Object.prototype": ["toString()", "hasOwnProperty()", "__proto__ (accessor)", "isAdmin: true"], "node points at": ["-"] }, t: [["L12", "Object.keys(lin) → [\"name\"]", "1 own key"]], p: ["New object", "is-act"], n: "Somewhere else, the program creates <code>lin</code>. It has one own property, <code>name</code>. Nobody gave it <code>isAdmin</code>." },
        { l: { 13: "is-out" }, v: { lin: ["name: \"Lin\"", "~isAdmin? not own"], "Object.prototype": ["toString()", "hasOwnProperty()", "__proto__ (accessor)", "!isAdmin: true ← found"] }, t: [["L13", "Object.hasOwn(lin, \"isAdmin\") → false", "false"], ["L13", "climb to Object.prototype → true", "true"]], p: ["Prints true", "is-out"], n: "The read <code>lin.isAdmin</code> finds no own property, climbs the chain and finds the polluted one. The log prints <code>true</code>." },
        { l: { 5: "is-out", 8: "is-out" }, v: { settings: ["theme: { mode: \"dark\" }", "+safer: a Map or Object.create(null)"], lin: ["name: \"Lin\"", "+read with Object.hasOwn"], "Object.prototype": ["!shared by every object", "+freeze it at start-up"], "node points at": ["!must never leave settings", "+refuse __proto__, constructor, prototype"] }, t: [["L5", "key from input used as a path", "the bug"], ["L8", "write lands on a shared object", "the damage"]], p: ["Summary", "is-done"], n: "<b>Conclusion.</b> A key from input was used as a path, and <code>__proto__</code> (or <code>constructor.prototype</code>) leads to the shared prototype. Refuse those keys, store user keys in a <code>Map</code> or a null-prototype object, and read with <code>Object.hasOwn</code>. The cost is one check per key." },
    ],
});

/* ---- Security Q1: search page, raw template vs escaping tag ---- */
synced("q-sec-search-xss", {
    title: "Search page: the query <img src=x onerror=\"alert(1)\"> on its way to innerHTML",
    options: [
        { value: "raw", label: "1. Query straight into the HTML string" },
        { value: "escaped", label: "2. Escape every value in a template tag" },
    ],
    panes: ["Source: the URL", "HTML string", "Browser after innerHTML"],
    empty: { "HTML string": "not built yet", "Browser after innerHTML": "nothing yet" },
    variants: {
        raw: {
            codeTitle: "raw template (bug)",
            code: [
                "function renderResults(query) {",
                "  const hits = search(books, query);",
                "  return `<h2>Results for ${query}</h2>` +",
                "    `<p>${hits.length} found</p>`;",
                "}",
                "// browser only:",
                "results.innerHTML = renderResults(query);",
            ],
            steps: [
                { l: 7, v: { "Source: the URL": ["~/search?q=<img src=x", "~onerror=\"alert(1)\">"] }, t: [["L7", "query = URL parameter q", "untrusted"]], p: ["Source", "is-cmp"], n: "A victim opens a link that the attacker wrote. The query string is the <b>source</b>: the attacker chose every character of it." },
                { l: 1, v: { "Source: the URL": ["*query = <img src=x", "*onerror=\"alert(1)\">"] }, t: [["L1", "query.length → 30", "a string"]], p: ["Call", "is-act"], n: "<code>renderResults</code> receives the 30 characters as an ordinary string. Nothing is wrong yet: a string is only data." },
                { l: 2, v: { "HTML string": ["~hits.length = 0"] }, t: [["L2", "\"dune\".includes(query) → false", "false"], ["L2", "\"emma\".includes(query) → false", "false"]], p: ["Search", "is-act"], n: "No title contains the query, so <code>hits</code> is empty. The search itself is harmless." },
                { l: { 3: "is-out", 4: "is-out" }, v: { "HTML string": ["<h2>Results for", "!<img src=x onerror=\"alert(1)\">", "</h2><p>0 found</p>"] }, t: [["L3", "${query} inserted unchanged", "mixed"]], p: ["Mixed", "is-out"], n: "The template joins your markup and the attacker's text into <b>one string</b>. From here on, nothing marks which part was data." },
                { l: { 7: "is-out" }, v: { "Browser after innerHTML": ["h2: \"Results for \"", "!img src=\"x\" (new element)", "p: \"0 found\""] }, t: [["L7", "innerHTML parses the whole string", "sink"]], p: ["Parsed", "is-out"], n: "<code>innerHTML</code> is the <b>sink</b>. The HTML parser reads the string and builds an <code>&lt;img&gt;</code> element that the attacker described." },
                { l: { 7: "is-cmp" }, v: { "Browser after innerHTML": ["h2: \"Results for \"", "~img: loading \"x\" fails", "p: \"0 found\""] }, t: [["L7", "load image \"x\"", "error event"]], p: ["Image fails", "is-cmp"], n: "The browser tries to load the image <code>x</code>. It does not exist, so the element fires an <code>error</code> event. No <code>&lt;script&gt;</code> tag was needed." },
                { l: { 7: "is-out" }, v: { "Browser after innerHTML": ["h2: \"Results for \"", "!onerror runs: alert(1)", "p: \"0 found\""] }, t: [["L7", "onerror=\"alert(1)\"", "runs"]], p: ["Script runs", "is-out"], n: "The <code>onerror</code> attribute runs as JavaScript inside your page. Real payloads do not call <code>alert</code>: they read the page and act as the user." },
                { l: { 3: "is-out", 7: "is-out" }, v: { "Source: the URL": ["query: chosen by attacker"], "HTML string": ["!data mixed into markup"], "Browser after innerHTML": ["!attacker's script ran"] }, t: [["L3", "data joined into markup", "the bug"], ["L7", "string parsed as HTML", "the sink"]], p: ["XSS", "is-out"], n: "<b>Conclusion.</b> Untrusted text reached an HTML sink unchanged, so the browser treated data as code. The raw template costs nothing to write and gives every link-sender a script on your page." },
            ],
        },
        escaped: {
            codeTitle: "escaping tag (fix)",
            code: [
                "const escapeHtml = (text) => String(text)",
                "  .replace(/[&<>\"']/g, (ch) => HTML_ESCAPES[ch]);",
                "const html = (parts, ...values) => parts.reduce(",
                "  (out, part, i) => out + escapeHtml(values[i - 1]) + part);",
                "function renderResults(query) {",
                "  const hits = search(books, query);",
                "  return html`<h2>Results for ${query}</h2>` +",
                "    html`<p>${hits.length} found</p>`;",
                "}",
                "// browser only:",
                "results.innerHTML = renderResults(query);",
            ],
            steps: [
                { l: 11, v: { "Source: the URL": ["~/search?q=<img src=x", "~onerror=\"alert(1)\">"] }, t: [["L11", "query = URL parameter q", "untrusted"]], p: ["Source", "is-cmp"], n: "The same link, the same 30 characters. Only the template changes: it now has the tag <code>html</code> in front." },
                { l: [5, 6], v: { "Source: the URL": ["*query = <img src=x", "*onerror=\"alert(1)\">"], "HTML string": ["~hits.length = 0"] }, t: [["L6", "no title includes the query", "0 hits"]], p: ["Search", "is-act"], n: "<code>renderResults</code> runs the same search and finds no book." },
                { l: [7, 3], v: { "HTML string": ["~parts: \"<h2>Results for \", \"</h2>\"", "~values: [query]"] }, t: [["L7", "html(parts, ...values)", "tag called"]], p: ["Tag", "is-act"], n: "A tagged template calls <code>html</code> with the fixed parts and the values <b>kept apart</b>. The function still knows which text is yours and which is data." },
                { l: [2, 4], v: { "HTML string": ["*< → &lt;", "*\" → &quot; (twice)", "*> → &gt;"] }, t: [["L2", "4 of 30 characters replaced", "escaped"]], p: ["Escape", "is-act"], n: "<code>escapeHtml</code> replaces the characters that could start a tag or end an attribute: one <code>&lt;</code>, two quotes and one <code>&gt;</code>." },
                { l: { 4: "is-done", 8: "is-done" }, v: { "HTML string": ["<h2>Results for", "+&lt;img src=x onerror=", "+&quot;alert(1)&quot;&gt;", "</h2><p>0 found</p>"] }, t: [["L4", "out + escaped value + part", "joined"]], p: ["Joined", "is-done"], n: "Only now are the pieces joined. The result contains no <code>&lt;</code> that came from the query." },
                { l: 11, v: { "Browser after innerHTML": ["h2: one text node", "p: \"0 found\"", "+no img element"] }, t: [["L11", "parser sees &lt; → the character <", "text"]], p: ["Parsed", "is-act"], n: "The HTML parser reads <code>&amp;lt;</code> as the character <code>&lt;</code> inside text. It builds an <code>h2</code> with one text node and no <code>img</code> element." },
                { l: { 11: "is-done" }, v: { "Browser after innerHTML": ["+shows: Results for <img src=x", "+onerror=\"alert(1)\">", "+nothing runs"] }, t: [["L11", "onerror handler", "never created"]], p: ["Text", "is-done"], n: "The visitor sees the query as it was typed. There is no element, so there is no <code>error</code> event and no handler." },
                { l: { 2: "is-done", 7: "is-done" }, v: { "Source: the URL": ["query: still untrusted"], "HTML string": ["+data escaped at the join"], "Browser after innerHTML": ["+data shown as text"] }, t: [["L7", "every ${value} passes through escapeHtml", "one place"]], p: ["Safe", "is-done"], n: "<b>Conclusion.</b> Escape at the moment data joins markup, in one helper that no call site can skip. It costs one <code>replace</code> per value and is right for text and quoted attributes only. In the browser, <code>textContent</code> avoids the string altogether." },
            ],
        },
    },
});

/* ---- Security Q2: settings merge, polluting vs allow-list ---- */
synced("q-sec-merge", {
    title: "Merging a request body into the user's settings",
    options: [
        { value: "vulnerable", label: "1. Merge that copies every key" },
        { value: "fixed", label: "2. Allow-list merge" },
    ],
    panes: ["source (parsed body)", "settings", "Object.prototype", "lin"],
    empty: { "Object.prototype": "no isAdmin", lin: "not read yet" },
    variants: {
        vulnerable: {
            codeTitle: "merge (bug)",
            code: [
                "function merge(target, source) {",
                "  for (const key of Object.keys(source)) {",
                "    const value = source[key];",
                "    if (value !== null && typeof value === \"object\") {",
                "      if (target[key] === undefined) target[key] = {};",
                "      merge(target[key], value);",
                "    } else {",
                "      target[key] = value;",
                "    }",
                "  }",
                "  return target;",
                "}",
            ],
            steps: [
                { l: 1, v: { "source (parsed body)": ["theme: \"dark\"", "__proto__: { isAdmin: true }"], settings: ["theme: \"light\"", "notify: { email: true }"] }, t: [["L1", "Object.keys(source) → [\"theme\", \"__proto__\"]", "2 own keys"]], p: ["Start", "is-act"], n: "<code>JSON.parse</code> made <code>__proto__</code> an ordinary own key of <code>source</code>. <code>settings</code> starts as a copy of the defaults." },
                { l: [3, 2], v: { "source (parsed body)": ["*theme: \"dark\"", "__proto__: { isAdmin: true }"] }, t: [["L3", "key = \"theme\", value = \"dark\"", "string"], ["L4", "typeof value === \"object\"", "false"]], p: ["Key 1", "is-act"], n: "First key: <code>theme</code>. Its value is a string, so the merge takes the <code>else</code> branch." },
                { l: 8, v: { settings: ["+theme: \"dark\"", "notify: { email: true }"] }, t: [["L8", "settings.theme = \"dark\"", "written"]], p: ["Write", "is-done"], n: "<code>settings.theme</code> becomes <code>\"dark\"</code>. This is what the feature is for." },
                { l: [4, 3], v: { "source (parsed body)": ["theme: \"dark\"", "*__proto__: { isAdmin: true }"] }, t: [["L3", "key = \"__proto__\"", "from input"], ["L4", "typeof value === \"object\"", "true"]], p: ["Key 2", "is-cmp"], n: "Second key: <code>__proto__</code>. Its value is an object, so the merge wants to go one level deeper." },
                { l: { 5: "is-cmp" }, v: { "Object.prototype": ["~returned by settings[\"__proto__\"]"] }, t: [["L5", "settings[\"__proto__\"] === undefined", "false"]], p: ["Read", "is-cmp"], n: "The check reads <code>settings[\"__proto__\"]</code>. That is not <code>undefined</code>: the inherited accessor returns <code>Object.prototype</code>. So no new object is created." },
                { l: { 6: "is-out" }, v: { "Object.prototype": ["!now the merge target"] }, t: [["L6", "merge(Object.prototype, { isAdmin: true })", "climbed"]], p: ["Recurse", "is-out"], n: "The recursive call gets <code>Object.prototype</code> as its <code>target</code>. The merge has left the settings object." },
                { l: { 8: "is-out" }, v: { "Object.prototype": ["!isAdmin: true"] }, t: [["L8", "Object.prototype.isAdmin = true", "polluted"]], p: ["Polluted", "is-out"], n: "Inside the recursion the <code>else</code> branch writes <code>isAdmin: true</code> onto the shared prototype." },
                { l: 11, v: { settings: ["theme: \"dark\"", "notify: { email: true }", "~looks clean"], "Object.prototype": ["isAdmin: true"] }, t: [["L11", "Object.keys(settings) → [\"theme\", \"notify\"]", "no trace"]], p: ["Return", "is-cmp"], n: "The merge returns. <code>settings</code> prints as <code>{ theme: 'dark', notify: { email: true } }</code>. A log of the result shows nothing wrong." },
                { l: { 6: "is-out" }, v: { lin: ["name: \"Lin\"", "!lin.isAdmin → true"], "Object.prototype": ["!isAdmin: true ← found"] }, t: [["—", "Object.hasOwn(lin, \"isAdmin\")", "false"], ["—", "lin.isAdmin (inherited)", "true"]], p: ["Every object", "is-out"], n: "A different object, <code>lin</code>, has no own <code>isAdmin</code>. The read climbs to <code>Object.prototype</code> and returns <code>true</code>." },
                { l: { 5: "is-out", 6: "is-out" }, v: { "source (parsed body)": ["theme: \"dark\"", "!__proto__: not checked"], settings: ["theme: \"dark\"", "notify: { email: true }"], lin: ["!isAdmin → true"] }, t: [["L5", "read of an inherited key", "the bug"], ["L6", "recursion into what was read", "the climb"]], p: ["Polluted", "is-out"], n: "<b>Conclusion.</b> The merge trusted a key from input and walked into an inherited property. One request changes every object until the process restarts. Short code, very high cost." },
            ],
        },
        fixed: {
            codeTitle: "safeMerge (fix)",
            code: [
                "function safeMerge(target, source, allowed) {",
                "  for (const key of Object.keys(source)) {",
                "    if (BLOCKED.has(key) || !allowed.has(key)) continue;",
                "    const value = source[key];",
                "    if (isPlain(value)) {",
                "      if (!Object.hasOwn(target, key) || !isPlain(target[key]))",
                "        target[key] = {};",
                "      safeMerge(target[key], value, allowed);",
                "    } else {",
                "      target[key] = value;",
                "    }",
                "  }",
                "  return target;",
                "}",
            ],
            steps: [
                { l: 1, v: { "source (parsed body)": ["theme: \"dark\"", "notify: { sms: true }", "__proto__: { isAdmin: true }", "role: \"admin\""], settings: ["theme: \"light\"", "notify: { email: true }"] }, t: [["L1", "allowed = theme, notify, email, sms", "allow-list"]], p: ["Start", "is-act"], n: "The body now has four keys. Two are real settings. <code>__proto__</code> and <code>role</code> are the attacker's." },
                { l: [10, 3], v: { "source (parsed body)": ["*theme: \"dark\"", "notify: { sms: true }", "__proto__: { isAdmin: true }", "role: \"admin\""], settings: ["+theme: \"dark\"", "notify: { email: true }"] }, t: [["L3", "allowed.has(\"theme\")", "true"], ["L10", "settings.theme = \"dark\"", "written"]], p: ["Allowed", "is-done"], n: "<code>theme</code> is on the allow-list and its value is a string. It is written." },
                { l: [5, 3], v: { "source (parsed body)": ["theme: \"dark\"", "*notify: { sms: true }", "__proto__: { isAdmin: true }", "role: \"admin\""] }, t: [["L3", "allowed.has(\"notify\")", "true"], ["L5", "isPlain({ sms: true })", "true"]], p: ["Nested", "is-act"], n: "<code>notify</code> is allowed and is a plain object, so the merge will go one level deeper." },
                { l: { 6: "is-cmp" }, v: { settings: ["theme: \"dark\"", "~notify: { email: true } (own)"] }, t: [["L6", "Object.hasOwn(settings, \"notify\")", "true"], ["L6", "isPlain(settings.notify)", "true"]], p: ["Own?", "is-cmp"], n: "Before stepping in, the merge asks whether <code>settings</code> <b>owns</b> <code>notify</code>. It does, so the existing object is kept. An inherited value would be replaced by a fresh <code>{}</code>." },
                { l: [8, 10], v: { settings: ["theme: \"dark\"", "+notify: { email: true, sms: true }"] }, t: [["L3", "allowed.has(\"sms\")", "true"], ["L10", "notify.sms = true", "written"]], p: ["Recurse", "is-done"], n: "The recursive call copies <code>sms</code>. <code>notify</code> is now <code>{ email: true, sms: true }</code>." },
                { l: { 3: "is-out" }, v: { "source (parsed body)": ["theme: \"dark\"", "notify: { sms: true }", "!__proto__: skipped", "role: \"admin\""], "Object.prototype": ["+untouched"] }, t: [["L3", "BLOCKED.has(\"__proto__\")", "true → continue"]], p: ["Skipped", "is-out"], n: "<code>__proto__</code> is on the block-list. <code>continue</code> skips it before any read of <code>target[key]</code> happens." },
                { l: { 3: "is-out" }, v: { "source (parsed body)": ["theme: \"dark\"", "notify: { sms: true }", "__proto__: skipped", "!role: skipped"] }, t: [["L3", "allowed.has(\"role\")", "false → continue"]], p: ["Dropped", "is-out"], n: "<code>role</code> is not a dangerous name, but nobody allowed it. The allow-list drops it. This is the lock that catches keys you did not think of." },
                { l: { 13: "is-done" }, v: { settings: ["+theme: \"dark\"", "+notify: { email: true, sms: true }"], "Object.prototype": ["+no isAdmin"] }, t: [["L13", "\"isAdmin\" in Object.prototype", "false"]], p: ["Return", "is-done"], n: "The merge returns <code>{ theme: 'dark', notify: { email: true, sms: true } }</code>. The shared prototype was never read or written." },
                { l: { 3: "is-done", 6: "is-done" }, v: { lin: ["name: \"Lin\"", "+lin.isAdmin → undefined"], "source (parsed body)": ["+2 keys copied", "!2 keys refused"] }, t: [["L3", "allow-list + block-list", "lock 1 and 2"], ["L6", "walk only into own properties", "lock 3"]], p: ["Safe", "is-done"], n: "<b>Conclusion.</b> Three cheap locks: copy only allowed keys, refuse <code>__proto__</code>, <code>constructor</code> and <code>prototype</code>, and step only into properties the target owns. The cost is one <code>Set</code> lookup per key, and unknown settings are dropped." },
            ],
        },
    },
});

/* ---- Security Q3: promo code comparison, early exit vs constant time ---- */
const SEC_SECRET = [..."DUNE-2026-ADA"];
/* Two rows of 13 small boxes: the secret on the server and the attacker's guess. */
const secRow = (y, chars, stateOf, subOf = () => "") =>
    chars.map((ch, i) => boxHTML(10 + i * 31, y, 28, 30, ch, stateOf(i), subOf(i))).join("");
const secPic = (upto, guess, right, wrongAt) => svgHTML(420, guess ? 152 : 70,
    capHTML(10, 14, "secret on the server", "start") +
    secRow(22, SEC_SECRET, (i) => (i < upto ? "n-cmp" : "n-idle")) +
    (guess ? capHTML(10, 88, "guess sent by the attacker", "start") +
        secRow(96, [...guess], (i) => (i === wrongAt ? "n-out" : i < right ? "n-done" : "n-idle"), (i) => (i === wrongAt ? "stop" : "")) : ""));
const secSecret = (upto) => secPic(upto);
const secDigests = (label, state) => svgHTML(420, 70,
    capHTML(10, 14, label, "start") + Array.from({ length: 13 }, (_, i) => boxHTML(10 + i * 31, 22, 28, 30, "··", state)).join(""));

synced("q-sec-timing", {
    title: "Checking a promo code against the secret DUNE-2026-ADA",
    options: [
        { value: "leaky", label: "1. Stop at the first difference" },
        { value: "constant", label: "2. Hash, then timingSafeEqual" },
    ],
    panes: ["Work done", "What the attacker learns"],
    empty: { "Work done": "no guess yet", "What the attacker learns": "nothing yet" },
    variants: {
        leaky: {
            codeTitle: "early exit (leak)",
            code: [
                "function leakyEqual(guess, secret) {",
                "  if (guess.length !== secret.length) return false;",
                "  for (let i = 0; i < secret.length; i++) {",
                "    compared++;",
                "    if (guess[i] !== secret[i]) return false;",
                "  }",
                "  return true;",
                "}",
            ],
            steps: [
                { l: 1, h: secSecret(0), t: [["L1", "secret.length → 13", "hidden"]], p: ["Scene", "is-act"], n: "The server holds the secret code. The attacker cannot read it, but can send guesses and measure how long each answer takes." },
                { l: [5, 2], h: secPic(1, "XXXX-XXXX-XXX", 0, 0), v: { "Work done": ["!guess 1: 1 comparison"] }, t: [["L2", "13 !== 13", "false"], ["L5", "\"X\" !== \"D\" at i = 0", "true → return"]], p: ["1 step", "is-out"], n: "Guess 1 has the right length. The loop stops at <code>i = 0</code>, because <code>X</code> is not <code>D</code>. One comparison." },
                { l: [5, 4], h: secPic(1, "DXXX-XXXX-XXX", 1), v: { "Work done": ["guess 1: 1 comparison", "*guess 2: 1 so far"] }, t: [["L5", "\"D\" !== \"D\" at i = 0", "false"]], p: ["Match", "is-act"], n: "Guess 2 starts with <code>D</code>. The first comparison passes, so the loop goes on." },
                { l: { 5: "is-out" }, h: secPic(2, "DXXX-XXXX-XXX", 1, 1), v: { "Work done": ["guess 1: 1 comparison", "!guess 2: 2 comparisons"], "What the attacker learns": ["~guess 2 was slower", "+character 0 is D"] }, t: [["L5", "\"X\" !== \"U\" at i = 1", "true → return"]], p: ["2 steps", "is-out"], n: "It stops at <code>i = 1</code> after 2 comparisons. Guess 2 took one step longer than guess 1. That difference tells the attacker that <code>D</code> is right." },
                { l: [5, 4], h: secPic(5, "DUNE-XXXX-XXX", 5), v: { "Work done": ["guess 1: 1 comparison", "guess 2: 2 comparisons", "*guess 3: 5 so far"] }, t: [["L5", "D U N E - all equal", "false ×5"]], p: ["5 matches", "is-act"], n: "Many guesses later the attacker sends <code>DUNE-XXXX-XXX</code>. Five comparisons pass." },
                { l: { 5: "is-out" }, h: secPic(6, "DUNE-XXXX-XXX", 5, 5), v: { "Work done": ["guess 1: 1 comparison", "guess 2: 2 comparisons", "!guess 3: 6 comparisons"], "What the attacker learns": ["+first 5 characters: DUNE-"] }, t: [["L5", "\"X\" !== \"2\" at i = 5", "true → return"]], p: ["6 steps", "is-out"], n: "The loop stops at <code>i = 5</code> after 6 comparisons. The work done equals the number of correct characters plus one." },
                { l: 7, h: secPic(13, "DUNE-2026-ADA", 13), v: { "Work done": ["guess 1: 1 comparison", "guess 2: 2 comparisons", "guess 3: 6 comparisons", "+last guess: 13 comparisons"], "What the attacker learns": ["!the whole code"] }, t: [["L7", "13 of 13 equal", "true"]], p: ["Found", "is-out"], n: "Position by position, the attacker reaches the full code. Each position needs at most 37 tries (letters, digits and the hyphen)." },
                { l: { 5: "is-out", 2: "is-out" }, h: secSecret(13), v: { "Work done": ["!depends on the guess"], "What the attacker learns": ["!13 × 37 = 481 guesses at most", "~instead of 37^13"] }, t: [["L5", "early return", "leaks the prefix"], ["L2", "length check", "leaks the length"]], p: ["Leak", "is-out"], n: "<b>Conclusion.</b> A comparison that stops early does work that depends on the secret, and that work can be measured. It is the fastest comparison and the wrong one for secrets: 481 guesses at most instead of 37<sup>13</sup>." },
            ],
        },
        constant: {
            codeTitle: "constant time (fix)",
            code: [
                "const digest = (text) =>",
                "  createHmac(\"sha256\", key).update(text).digest();",
                "function promoMatches(guess) {",
                "  return timingSafeEqual(",
                "    digest(String(guess)),",
                "    digest(PROMO));",
                "}",
            ],
            steps: [
                { l: 3, h: secSecret(0), t: [["L3", "key = randomBytes(32)", "server only"]], p: ["Scene", "is-act"], n: "The same secret and the same attacker. The server also holds a random <code>key</code> that never leaves it." },
                { l: [5, 2], h: secPic(0, "XXXX-XXXX-XXX", 0), v: { "Work done": ["*guess 1: HMAC → 32 bytes"] }, t: [["L5", "digest(\"XXXX-XXXX-XXX\").length", "32"]], p: ["Hash guess", "is-act"], n: "The guess is hashed with the key. The result is 32 bytes, whatever the length of the guess." },
                { l: [6, 2], h: secPic(13, "XXXX-XXXX-XXX", 0), v: { "Work done": ["guess 1: HMAC → 32 bytes", "*secret: HMAC → 32 bytes"] }, t: [["L6", "digest(PROMO).length", "32"]], p: ["Hash secret", "is-act"], n: "The secret is hashed the same way. Now both sides are 32 bytes long, so the length of the code cannot leak." },
                { l: { 4: "is-cmp" }, h: secDigests("digest of guess 1 against digest of the secret (13 of 32 bytes shown)", "n-cmp"), v: { "Work done": ["+guess 1: 32 of 32 bytes compared"], "What the attacker learns": ["~answer: false"] }, t: [["L4", "timingSafeEqual(32 bytes, 32 bytes)", "false"]], p: ["All 32", "is-cmp"], n: "<code>timingSafeEqual</code> looks at all 32 bytes and only then answers <code>false</code>. It has no early exit." },
                { l: [5, 2], h: secPic(13, "DUNE-XXXX-XXX", 5), v: { "Work done": ["guess 1: 32 of 32 bytes compared", "*guess 3: HMAC → 32 bytes"] }, t: [["L5", "digest(\"DUNE-XXXX-XXX\")", "unrelated 32 bytes"]], p: ["Hash guess", "is-act"], n: "Now the guess with five correct characters. Its digest is completely different from the digest of the secret: a right prefix does not give a right prefix after hashing." },
                { l: { 4: "is-cmp" }, h: secDigests("digest of guess 3 against digest of the secret (13 of 32 bytes shown)", "n-act"), v: { "Work done": ["guess 1: 32 of 32 bytes compared", "+guess 3: 32 of 32 bytes compared"], "What the attacker learns": ["~answer: false", "+same work as guess 1"] }, t: [["L4", "timingSafeEqual(32 bytes, 32 bytes)", "false"]], p: ["All 32", "is-cmp"], n: "Again 32 bytes are compared. The better guess costs exactly the same work as the bad one, so there is nothing to measure." },
                { l: { 4: "is-done" }, h: secPic(13, "DUNE-2026-ADA", 13), v: { "Work done": ["guess 1: 32 of 32 bytes compared", "guess 3: 32 of 32 bytes compared", "+right code: 32 of 32 bytes compared"], "What the attacker learns": ["+only true or false"] }, t: [["L4", "timingSafeEqual(32 bytes, 32 bytes)", "true"]], p: ["true", "is-done"], n: "The right code gives equal digests and the answer <code>true</code>, after the same 32 comparisons." },
                { l: { 4: "is-done", 2: "is-done" }, h: secSecret(0), v: { "Work done": ["+always 2 HMACs + 32 bytes"], "What the attacker learns": ["+no prefix, no length", "~still add a rate limit"] }, t: [["L2", "fixed-length digests", "hide the length"], ["L4", "no early exit", "hides the prefix"]], p: ["Safe", "is-done"], n: "<b>Conclusion.</b> Hash both values to a fixed length, then compare every byte with <code>timingSafeEqual</code>. The work no longer depends on the secret. It costs two HMACs per check, and it does not stop plain guessing: keep a rate limit." },
            ],
        },
    },
});

/* ==== pack: code-a ==== */

/* ---- pack code-a: code panels (CODE table) for the picture-only widgets ---- */

/* hoisting, scope-chain, closure: the widget embeds its listing; only the Conclusion is added */
CODE["hoisting"] = {
    title: "hoisting and the TDZ",
    lines: [
        "greet();            // works",
        "console.log(nick);  // undefined",
        "console.log(age);   // ReferenceError",
        "",
        "var nick = 'Ada';",
        "let age = 36;",
        "",
        "function greet() {",
        "  console.log('hi');",
        "}",
    ],
    frames: [],
    notes: { 9: "<b>Conclusion.</b> Line 6 ends the temporal dead zone and gives <code>age</code> its value <code>36</code>. Every declaration is hoisted, but only a <code>function</code> declaration is ready to use before its line. Declare with <code>const</code> or <code>let</code> above the first use, and hoisting cannot surprise you." },
};

CODE["scope-chain"] = {
    title: "name lookup",
    lines: [
        "const tax = 0.2;            // global",
        "",
        "function invoice(total) {   // outer",
        "  const fee = 5;",
        "",
        "  function line() {         // inner",
        "    const label = 'total';",
        "    return label + (total + fee) * (1 + tax);",
        "  }",
        "  return line();",
        "}",
    ],
    frames: [],
    notes: { 7: "<b>Conclusion.</b> A name lookup only goes <em>outward</em>: from <code>line()</code> to <code>invoice()</code> to the global scope. An outer scope can never see into an inner one. That is what keeps the variables of a closure private." },
};

CODE["closure"] = {
    title: "counter factory",
    lines: [
        "function makeCounter() {",
        "  let n = 0;",
        "  return () => ++n;",
        "}",
        "",
        "const next = makeCounter();",
        "next();  // 1",
        "next();  // 2",
    ],
    frames: [],
    notes: { 7: "<b>Conclusion.</b> Call <code>makeCounter()</code> again and you get <code>env#2</code> with a new <code>n</code>. Each call makes its own closure, so two counters never share state. The cost: an environment stays in memory for as long as its function can be reached." },
};

CODE["call-stack"] = {
    title: "nested calls",
    lines: [
        "const cart = [{ net: 30 }, { net: 40 }];",
        "function total(items) {",
        "  return items.reduce((s, i) => s + price(i), 0);",
        "}",
        "function price(item) {",
        "  return taxed(item.net);",
        "}",
        "function taxed(net) {",
        "  return net * 1.2;",
        "}",
        "total(cart);   // 84",
        "",
        "function boom(n) { return boom(n + 1); }   // no exit",
        "boom(1);       // RangeError",
        "",
        "// escape: let the stack empty between steps",
        "function step(n) { setTimeout(() => step(n + 1), 0); }",
    ],
    frames: [
        { l: 11, t: [["L11", "frames on the stack → 0", "idle"]], p: ["Start", "is-cmp"] },
        { l: [2, 11], t: [["L11", "total(cart) is called", "push"], ["L2", "frames on the stack → 1", "depth 1"]], p: ["Push", "is-act"] },
        { l: 3, t: [["L3", "reduce calls back with s = 0, i = { net: 30 }", "push 2"], ["L3", "frames on the stack → 3", "depth 3"]], p: ["Push", "is-act"] },
        { l: [5, 3], t: [["L3", "price({ net: 30 })", "push"], ["L5", "frames on the stack → 4", "depth 4"]], p: ["Push", "is-act"] },
        { l: [8, 6], t: [["L6", "taxed(30)", "push"], ["L8", "frames on the stack → 5", "depth 5"]], p: ["Deepest", "is-act"] },
        { l: { 9: "is-done", 6: "is-act" }, t: [["L9", "30 * 1.2 → 36", "returned"], ["L6", "taxed frame popped → 4 left", "pop"]], p: ["Pop", "is-done"] },
        { l: { 11: "is-done" }, t: [["L3", "0 + 36 + 48 → 84", "returned"], ["L11", "frames on the stack → 0", "empty"]], p: ["Returned", "is-done"] },
        { l: { 13: "is-out", 14: "is-cmp" }, t: [["L13", "boom(1) → boom(2) → … → boom(11073)", "never pops"], ["L14", "stack is full", "RangeError"]], p: ["Overflow", "is-out"] },
        { l: 17, t: [["L17", "setTimeout queues step(n + 1)", "queued"], ["L17", "step(n) returns → stack empty", "depth 0"]], p: ["Defer", "is-done"] },
    ],
    notes: { 8: "<b>Conclusion.</b> The stack is one pile of frames with a fixed size: each call pushes a frame and each return pops one. For very deep repetition, hand the next step to the event loop with <code>setTimeout</code>. The stack empties between steps, so its depth never grows. The trade-off: each step waits for a turn of the loop, so it is slower." },
};

CODE["prototype-chain"] = {
    title: "property lookup",
    lines: [
        "class Animal {",
        "  speak() { return `${this.name} speaks`; }",
        "  eat() { return `${this.name} eats`; }",
        "}",
        "class Dog extends Animal {",
        "  constructor(name) { super(); this.name = name; }",
        "  bark() { return 'Woof'; }",
        "}",
        "const rex = new Dog('Rex');",
        "",
        "rex.name;         // 'Rex'",
        "rex.bark();       // 'Woof'",
        "rex.speak();      // 'Rex speaks'",
        "rex.toString();   // '[object Object]'",
        "rex.fly;          // undefined",
        "rex.bark = () => 'Grr';   // a new own property",
    ],
    frames: [
        { l: [9, 5, 1], t: [["L9", "Object.getPrototypeOf(rex) === Dog.prototype", "true"], ["L5", "Dog.prototype → Animal.prototype → Object.prototype", "linked"]], p: ["Set up", "is-cmp"] },
        { l: 11, t: [["L11", "own keys of rex → ['name']", "look here first"]], p: ["Look up", "is-act"] },
        { l: { 11: "is-done", 6: "is-cmp" }, t: [["L11", "Object.hasOwn(rex, 'name')", "true"], ["L6", "rex.name → 'Rex'", "found, 0 hops"]], p: ["Found", "is-done"] },
        { l: 12, t: [["L12", "Object.hasOwn(rex, 'bark')", "false"], ["L12", "follow [[Prototype]] to Dog.prototype", "1 hop"]], p: ["Miss", "is-out"] },
        { l: { 12: "is-done", 7: "is-cmp" }, t: [["L7", "Object.hasOwn(Dog.prototype, 'bark')", "true"], ["L12", "rex.bark() → 'Woof'", "found, 1 hop"]], p: ["Found", "is-done"] },
        { l: { 13: "is-act", 6: "is-out", 7: "is-out" }, t: [["L13", "Object.hasOwn(rex, 'speak')", "false"], ["L7", "Object.hasOwn(Dog.prototype, 'speak')", "false"]], p: ["Miss twice", "is-out"] },
        { l: { 13: "is-done", 2: "is-cmp" }, t: [["L2", "Object.hasOwn(Animal.prototype, 'speak')", "true"], ["L13", "rex.speak() → 'Rex speaks'", "found, 2 hops"]], p: ["Found", "is-done"] },
        { l: { 14: "is-done" }, t: [["L14", "rex, Dog.prototype, Animal.prototype", "3 misses"], ["L14", "Object.hasOwn(Object.prototype, 'toString')", "true"]], p: ["Found", "is-done"] },
        { l: { 15: "is-out" }, t: [["L15", "'fly' on any of the 4 objects", "false"], ["L15", "next link is null → rex.fly → undefined", "no error"]], p: ["Not found", "is-out"] },
        { l: [16, 7], t: [["L16", "Object.hasOwn(rex, 'bark') after the write", "true"], ["L7", "rex.bark() → 'Grr', Dog.prototype.bark() → 'Woof'", "shadowed"]], p: ["Write", "is-act"] },
    ],
    notes: { 9: "<b>Conclusion.</b> A read walks the chain from the object up to <code>Object.prototype</code> and stops at the first hit. A total miss gives <code>undefined</code>. <b>A write never walks the chain.</b> Assigning <code>rex.bark</code> creates an <em>own</em> property that shadows the inherited method for this object only." },
};

CODE["event-loop"] = {
    title: "print order",
    lines: [
        "console.log('1 sync');",
        "",
        "setTimeout(() => console.log('4 timeout'), 0);",
        "",
        "Promise.resolve().then(() => console.log('3 micro'));",
        "",
        "console.log('2 sync');",
        "",
        "// danger: a microtask that queues itself",
        "queueMicrotask(function loop() {",
        "  queueMicrotask(loop);   // never yields",
        "});",
    ],
    frames: [
        { l: { 1: "is-cmp" }, t: [["L1-7", "the whole script → the first task", "runs now"]], p: ["Start", "is-cmp"] },
        { l: 1, t: [["L1", "console.log('1 sync')", "prints 1 sync"]], p: ["Sync", "is-act"] },
        { l: 3, t: [["L3", "setTimeout(callback, 0) → host timer", "macrotask queued"], ["L3", "script waits? → no", "false"]], p: ["Queue timer", "is-act"] },
        { l: 5, t: [["L5", "Promise.resolve() → already fulfilled", "true"], ["L5", "then callback → microtask queue", "queued"]], p: ["Queue microtask", "is-act"] },
        { l: 7, t: [["L7", "console.log('2 sync')", "prints 2 sync"], ["L7", "waiting: 1 microtask, 1 macrotask", "still waiting"]], p: ["Sync", "is-act"] },
        { l: { 7: "is-done" }, t: [["L7", "script finished, call stack empty", "true"], ["L5", "microtasks waiting → 1", "loop takes over"]], p: ["Stack empty", "is-done"] },
        { l: 5, t: [["L5", "microtask queue: 1 → 0", "drained first"], ["L5", "console.log('3 micro')", "prints 3 micro"]], p: ["Microtask", "is-cmp"] },
        { l: 3, t: [["L3", "microtask queue empty", "true"], ["L3", "one macrotask: console.log('4 timeout')", "prints 4 timeout"]], p: ["Macrotask", "is-act"] },
        { l: { 11: "is-out", 10: "is-cmp" }, t: [["L11", "loop queues loop again", "queue never empty"], ["L3", "a timer gets its turn", "false"]], p: ["Starved", "is-out"] },
        { l: { 1: "is-done", 7: "is-done", 5: "is-cmp", 3: "is-out" }, t: [["L1, L7", "sync code of the task", "1, 2"], ["L5", "all microtasks", "3"], ["L3", "the next macrotask", "4"]], p: ["One turn", "is-done"] },
    ],
    notes: { 9: "<b>Conclusion.</b> One turn of the loop: run one macrotask, drain <b>all</b> microtasks, render, repeat. So the output is <code>1 sync</code>, <code>2 sync</code>, <code>3 micro</code>, <code>4 timeout</code>. Every ordering question (promises against timers, a skipped render, an <code>await</code> that resumes early) is answered by these four steps." },
};

CODE["promise-states"] = {
    title: "one promise, one result",
    lines: [
        "const p = new Promise((resolve, reject) => {",
        "  setTimeout(() => resolve(42), 100); // or reject(err)",
        "});",
        "p.then((value) => console.log(value));   // 42",
        "p.catch((err) => console.log(err.message));",
        "",
        "fetchUser()",
        "  .then((u) => u.id)        // returns a NEW promise",
        "  .then((id) => load(id))   // waits for load(id)",
        "  .catch((err) => null)     // any failure above",
        "  .finally(hideSpinner);",
        "",
        "p.then(render);   // attached late: still gets 42",
        "fetchUser();      // no .catch, no await",
    ],
    frames: [
        { l: 1, t: [["L1", "new Promise(executor) → executor runs at once", "started"], ["L1", "state of p", "pending"]], p: ["Pending", "is-act"] },
        { l: [4, 5], t: [["L4", "state of p → pending", "callback parked"], ["L5", "handlers waiting → 2", "nothing runs yet"]], p: ["Attach", "is-cmp"] },
        { l: 2, t: [["L2", "resolve(42)", "pending → fulfilled"], ["L2", "can p change again?", "false"]], p: ["Fulfilled", "is-done"] },
        { l: { 4: "is-act", 2: "is-done" }, t: [["L4", "then callback → microtask queue", "queued"], ["L4", "value → 42", "prints 42"]], p: ["Callback", "is-act"] },
        { l: { 2: "is-out", 5: "is-act" }, t: [["L2", "reject(err) instead of resolve(42)", "pending → rejected"], ["L5", "catch callback gets err", "runs"]], p: ["Rejected", "is-out"] },
        { l: [8, 7], t: [["L8", ".then((u) => u.id) → a new promise", "chain stays flat"], ["L9", "load(id) returns a promise", "chain waits for it"]], p: ["Chain", "is-act"] },
        { l: { 8: "is-out", 9: "is-out", 10: "is-act" }, t: [["L7", "fetchUser() → rejected", "skip L8, L9"], ["L10", "catch gets err → returns null", "handled"]], p: ["Skip to catch", "is-out"] },
        { l: 13, t: [["L13", "state of p → fulfilled with 42", "stored"], ["L13", "render queued at once", "render(42)"]], p: ["Late handler", "is-cmp"] },
        { l: { 14: "is-out" }, t: [["L14", "fetchUser() rejects", "rejected"], ["L14", "handlers attached → 0", "unhandled rejection"]], p: ["Unhandled", "is-out"] },
    ],
    notes: { 8: "<b>Conclusion.</b> A promise moves from pending to fulfilled or rejected exactly once, and then keeps its result. End every chain with a <code>catch</code>, or <code>await</code> it inside a <code>try</code>. A rejection that nobody handles crashes a Node.js process." },
};

const CONC_HEAD = (aFails) => [
    "const after = (ms, value, fail) =>",
    "  new Promise((resolve, reject) => setTimeout(() => {",
    "    fail ? reject(new Error(value)) : resolve(value);",
    "  }, ms));",
    "",
    aFails ? "const a = after(100, 'a failed', true);" : "const a = after(100, 'a');",
    "const b = after(200, 'b failed', true);",
    "const c = after(400, 'c');",
    "",
];

CODE["promise-concurrency"] = {
    variants: {
        all: {
            title: "Promise.all",
            lines: CONC_HEAD(false).concat([
                "try {",
                "  const values = await Promise.all([a, b, c]);",
                "  console.log(values);        // if all three fulfil",
                "} catch (err) {",
                "  console.log(err.message);   // b failed",
                "}",
            ]),
            frames: [
                { l: [6, 7, 8], t: [["L6-8", "t = 0 ms: a, b, c", "all pending"]], p: ["Start", "is-cmp"] },
                { l: 11, t: [["L11", "Promise.all([a, b, c]) → one new promise", "pending"], ["L11", "inputs watched → 3", "subscribed"]], p: ["Subscribe", "is-act"] },
                { l: { 6: "is-done", 11: "is-act" }, t: [["L6", "t = 100 ms: a fulfils with 'a'", "fulfilled"], ["L11", "slot 0 ← 'a'", "saved"]], p: ["A fulfils", "is-done"] },
                { l: { 11: "is-cmp" }, t: [["L11", "fulfilled so far → 1 of 3", "still pending"], ["L11", "all inputs fulfilled?", "false"]], p: ["Waiting", "is-cmp"] },
                { l: { 7: "is-out", 11: "is-out", 13: "is-act" }, t: [["L7", "t = 200 ms: b rejects", "rejected"], ["L11", "Promise.all rejects with b's error", "at once"], ["L13", "err.message → 'b failed'", "caught"]], p: ["Rejected", "is-out"] },
                { l: { 14: "is-done", 8: "is-cmp" }, t: [["L14", "prints b failed", "done"], ["L8", "t = 320 ms: c", "still running"]], p: ["C keeps running", "is-cmp"] },
                { l: { 8: "is-done", 14: "is-done" }, t: [["L8", "t = 400 ms: c fulfils with 'c'", "fulfilled"], ["L11", "Promise.all already settled", "'c' is ignored"]], p: ["Ignored", "is-out"] },
                { l: { 11: "is-done", 12: "is-act" }, t: [["L7", "suppose b fulfils with 'b'", "no failure"], ["L12", "values → ['a', 'b', 'c']", "input order"]], p: ["Good case", "is-done"] },
                { l: { 11: "is-cmp", 14: "is-done" }, t: [["L11", "one rejection → Promise.all rejects", "all or nothing"], ["L8", "other inputs cancelled?", "false"]], p: ["Result", "is-done"] },
            ],
        },
        allsettled: {
            title: "Promise.allSettled",
            lines: CONC_HEAD(false).concat([
                "const results = await Promise.allSettled([a, b, c]);",
                "const isOk = (r) => r.status === 'fulfilled';",
                "const ok = results.filter(isOk);",
                "const failed = results.filter((r) => !isOk(r));",
                "console.log(ok.map((r) => r.value));   // [ 'a', 'c' ]",
                "console.log(failed.map((r) => r.reason.message));",
                "// [ 'b failed' ]",
            ]),
            frames: [
                { l: [6, 7, 8], t: [["L6-8", "t = 0 ms: a, b, c", "all pending"]], p: ["Start", "is-cmp"] },
                { l: 10, t: [["L10", "Promise.allSettled([a, b, c]) → one new promise", "pending"], ["L10", "records filled → 0 of 3", "empty"]], p: ["Subscribe", "is-act"] },
                { l: { 6: "is-done", 10: "is-act" }, t: [["L6", "t = 100 ms: a fulfils with 'a'", "fulfilled"], ["L10", "record 0 ← { status: 'fulfilled', value: 'a' }", "saved"]], p: ["A fulfils", "is-done"] },
                { l: { 7: "is-out", 10: "is-act" }, t: [["L7", "t = 200 ms: b rejects", "rejected"], ["L10", "record 1 ← { status: 'rejected', reason }", "saved"]], p: ["B rejects", "is-out"] },
                { l: { 8: "is-cmp", 10: "is-cmp" }, t: [["L10", "records filled → 2 of 3", "still pending"], ["L10", "does b's failure end the wait?", "false"]], p: ["Waiting", "is-cmp"] },
                { l: { 8: "is-done", 10: "is-act" }, t: [["L8", "t = 400 ms: c fulfils with 'c'", "fulfilled"], ["L10", "record 2 ← { status: 'fulfilled', value: 'c' }", "saved"]], p: ["C fulfils", "is-done"] },
                { l: { 10: "is-done" }, t: [["L10", "records filled → 3 of 3", "fulfils"], ["L10", "results.length → 3, in input order", "after 400 ms"]], p: ["Fulfilled", "is-done"] },
                { l: { 12: "is-done", 13: "is-out" }, t: [["L12", "ok.length → 2", "a and c"], ["L13", "failed.length → 1", "b"]], p: ["Sort by status", "is-act"] },
                { l: [14, 15], t: [["L14", "ok.map((r) => r.value) → ['a', 'c']", "printed"], ["L15", "failed reasons → ['b failed']", "printed"]], p: ["Result", "is-done"] },
            ],
        },
        race: {
            title: "Promise.race",
            lines: CONC_HEAD(false).concat([
                "const first = await Promise.race([a, b, c]);",
                "console.log(first);   // a",
                "",
                "// deadline: fetchUser 400 ms, timer 200 ms",
                "const timeout = new Promise((_, reject) =>",
                "  setTimeout(reject, 200, new Error('timeout')));",
                "await Promise.race([fetchUser(), timeout]);",
            ]),
            frames: [
                { l: [6, 7, 8], t: [["L6-8", "t = 0 ms: a, b, c", "all pending"]], p: ["Start", "is-cmp"] },
                { l: 10, t: [["L10", "Promise.race([a, b, c]) → one new promise", "pending"], ["L10", "waits for the first to settle", "good or bad"]], p: ["Subscribe", "is-act"] },
                { l: { 6: "is-done", 10: "is-done", 11: "is-act" }, t: [["L6", "t = 100 ms: a fulfils first", "winner"], ["L10", "first → 'a'", "fulfilled"]], p: ["A wins", "is-done"] },
                { l: { 7: "is-out", 11: "is-done" }, t: [["L7", "t = 200 ms: b rejects", "rejected"], ["L10", "race already settled with 'a'", "error ignored"]], p: ["Ignored", "is-out"] },
                { l: { 8: "is-done", 11: "is-done" }, t: [["L8", "t = 400 ms: c fulfils with 'c'", "fulfilled"], ["L10", "losers stopped early?", "false"]], p: ["Ignored", "is-out"] },
                { l: { 6: "is-out", 10: "is-out" }, t: [["L6", "suppose a rejects at 100 ms", "first to settle"], ["L10", "Promise.race rejects with a's error", "rejected"]], p: ["Bad first", "is-out"] },
                { l: { 16: "is-act", 14: "is-cmp", 15: "is-cmp" }, t: [["L15", "timer → rejects at 200 ms", "the deadline"], ["L16", "race: fetchUser() against timeout", "pending"]], p: ["Deadline", "is-act"] },
                { l: { 15: "is-out", 16: "is-out" }, t: [["L15", "200 ms (timer) < 400 ms (fetchUser)", "true"], ["L16", "race rejects with Error: timeout", "fetch still runs"]], p: ["Timed out", "is-out"] },
                { l: { 10: "is-done", 11: "is-done" }, t: [["L10", "first input to settle → a at 100 ms", "copied"], ["L11", "first → 'a'", "printed"]], p: ["Result", "is-done"] },
            ],
        },
        any: {
            title: "Promise.any",
            lines: CONC_HEAD(true).concat([
                "try {",
                "  const first = await Promise.any([a, b, c]);",
                "  console.log(first);   // c",
                "} catch (err) {   // AggregateError: all 3 rejected",
                "  console.log(err.errors.length);   // 3",
                "}",
            ]),
            frames: [
                { l: [6, 7, 8], t: [["L6-8", "t = 0 ms: a, b, c (three mirrors)", "all pending"]], p: ["Start", "is-cmp"] },
                { l: 11, t: [["L11", "Promise.any([a, b, c]) → one new promise", "pending"], ["L11", "errors collected → 0", "empty list"]], p: ["Subscribe", "is-act"] },
                { l: { 6: "is-out", 11: "is-act" }, t: [["L6", "t = 100 ms: a rejects", "rejected"], ["L11", "errors collected → 1 of 3", "keeps waiting"]], p: ["A rejects", "is-out"] },
                { l: { 7: "is-out", 11: "is-act" }, t: [["L7", "t = 200 ms: b rejects", "rejected"], ["L11", "errors collected → 2 of 3", "c can still win"]], p: ["B rejects", "is-out"] },
                { l: { 8: "is-done", 11: "is-done", 12: "is-act" }, t: [["L8", "t = 400 ms: c fulfils with 'c'", "first success"], ["L12", "first → 'c'", "errors dropped"]], p: ["Fulfilled", "is-done"] },
                { l: { 6: "is-done", 11: "is-done" }, t: [["L6", "suppose a fulfils at 100 ms", "first success"], ["L11", "first → 'a', after 100 ms", "rest ignored"]], p: ["Fast case", "is-done"] },
                { l: { 11: "is-out", 13: "is-cmp", 14: "is-act" }, t: [["L11", "suppose all three reject", "no success left"], ["L14", "err.name → AggregateError, err.errors.length → 3", "rejected"]], p: ["All failed", "is-out"] },
                { l: { 12: "is-done" }, t: [["L11", "first input to fulfil → c at 400 ms", "wins"], ["L12", "prints c", "done"]], p: ["Result", "is-done"] },
            ],
        },
    },
};

const NUMS = [3, 8, 2, 9, 4];
CODE["array-methods"] = {
    variants: {
        map: {
            title: "map",
            lines: [
                "const nums = [3, 8, 2, 9, 4];",
                "",
                "const doubled = nums.map((n) => {",
                "  return n * 2;",
                "});",
                "",
                "console.log(doubled);   // [ 6, 16, 4, 18, 8 ]",
                "console.log(nums);      // [ 3, 8, 2, 9, 4 ]",
            ],
            frames: [{ l: [3, 1], t: [["L3", "nums.length → 5", "5 calls ahead"]], p: ["Start", "is-cmp"] }]
                .concat(NUMS.map((n, i) => ({ l: [4, 3], t: [["L4", `index ${i}: n = ${n} → ${n} * 2`, String(n * 2)], ["L3", `doubled[${i}] ← ${n * 2}`, "same index"]], p: [`Call ${i + 1} of 5`, "is-act"] })))
                .concat([{ l: { 7: "is-done", 8: "is-done" }, t: [["L7", "doubled.length === nums.length → 5 === 5", "true"], ["L8", "nums changed?", "false"]], p: ["Result", "is-done"] }]),
        },
        filter: {
            title: "filter",
            lines: [
                "const nums = [3, 8, 2, 9, 4];",
                "",
                "const big = nums.filter((n) => {",
                "  return n > 3;",
                "});",
                "",
                "console.log(big);    // [ 8, 9, 4 ]",
                "console.log(nums);   // [ 3, 8, 2, 9, 4 ]",
            ],
            frames: [{ l: [3, 1], t: [["L3", "nums.length → 5", "5 tests ahead"]], p: ["Start", "is-cmp"] }]
                .concat(NUMS.map((n, i) => {
                    const keep = n > 3;
                    const kept = NUMS.slice(0, i + 1).filter((v) => v > 3);
                    return { l: keep ? { 4: "is-act", 3: "is-cmp" } : { 4: "is-out", 3: "is-cmp" }, t: [["L4", `index ${i}: ${n} > 3`, String(keep)], ["L3", `big so far → [${kept.join(", ")}]`, keep ? "kept" : "dropped"]], p: [keep ? "Keep" : "Drop", keep ? "is-done" : "is-out"] };
                }))
                .concat([{ l: { 7: "is-done", 8: "is-done" }, t: [["L7", "big → [8, 9, 4]", "3 of 5 kept"], ["L8", "nums changed?", "false"]], p: ["Result", "is-done"] }]),
        },
        reduce: {
            title: "reduce",
            lines: [
                "const nums = [3, 8, 2, 9, 4];",
                "",
                "const total = nums.reduce((acc, n) => {",
                "  return acc + n;",
                "}, 0);",
                "",
                "console.log(total);   // 26",
            ],
            frames: [{ l: [5, 3], t: [["L5", "seed: acc = 0", "start value"]], p: ["Seed", "is-cmp"] }]
                .concat(NUMS.map((n, i) => {
                    const before = NUMS.slice(0, i).reduce((a, v) => a + v, 0);
                    return { l: [4, 3], t: [["L3", `index ${i}: acc = ${before}, n = ${n}`, "call"], ["L4", `${before} + ${n}`, String(before + n)]], p: [`Call ${i + 1} of 5`, "is-act"] };
                }))
                .concat([{ l: { 7: "is-done" }, t: [["L5", "last value returned by the callback", "26"], ["L7", "total → 26", "one value"]], p: ["Result", "is-done"] }]),
        },
        find: {
            title: "find, some, every",
            lines: [
                "const nums = [3, 8, 2, 9, 4];",
                "const big = (n) => n > 5;",
                "",
                "nums.find(big);             // 8",
                "nums.findIndex(big);        // 1",
                "nums.some(big);             // true",
                "nums.every(big);            // false",
                "nums.find((n) => n > 10);   // undefined",
                "nums.filter(big)[0];        // 8, but visits all 5",
            ],
            frames: [
                { l: [4, 2], t: [["L4", "nums.find(big), big = (n) => n > 5", "starts at index 0"]], p: ["Start", "is-cmp"] },
                { l: [4, 2], t: [["L2", "index 0: big(3) → 3 > 5", "false"], ["L4", "keep looking", "next index"]], p: ["Test", "is-act"] },
                { l: [4, 2], t: [["L2", "index 1: big(8) → 8 > 5", "true"], ["L4", "first match", "stop"]], p: ["Match", "is-done"] },
                { l: { 4: "is-done", 5: "is-cmp" }, t: [["L4", "find returns 8, visited 2 of 5", "8"], ["L5", "findIndex returns the position", "1"]], p: ["Returned", "is-done"] },
                { l: 6, t: [["L6", "big(3) → false, big(8) → true", "stop"], ["L6", "some → true, visited 2 of 5", "true"]], p: ["some", "is-done"] },
                { l: { 7: "is-out" }, t: [["L7", "big(3) → 3 > 5", "false"], ["L7", "every → false, visited 1 of 5", "false"]], p: ["every", "is-out"] },
                { l: { 8: "is-out" }, t: [["L8", "3, 8, 2, 9, 4 > 10", "5 times false"], ["L8", "no match after 5 tests", "nothing found"]], p: ["No match", "is-out"] },
                { l: 9, t: [["L9", "filter(big) → [8, 9], visited 5 of 5", "new array"], ["L9", "[8, 9][0]", "8"]], p: ["Slow way", "is-cmp"] },
                { l: { 4: "is-done", 5: "is-done", 6: "is-done", 7: "is-done" }, t: [["L4", "need the value → find", "8"], ["L5", "need the position → findIndex", "1"], ["L6-7", "need yes or no → some, every", "true, false"]], p: ["Result", "is-done"] },
            ],
        },
    },
};

CODE["coercion"] = {
    variants: {
        loose: {
            title: "loose equality ==",
            lines: [
                "console.log(0 == '0');             // true",
                "//   number == string: Number('0') → 0, then 0 == 0",
                "",
                "console.log(null == undefined);    // true",
                "console.log(null == 0);            // false",
                "",
                "console.log([] == false);          // true",
                "//   false → 0,  [] → '',  '' → 0,  then 0 == 0",
                "",
                "const stock = null;   // the one useful ==",
                "console.log(stock == null);        // true",
                "console.log(0 === '0');            // false",
            ],
            frames: [
                { l: 1, t: [["L1", "0 == '0'", "?"]], p: ["Start", "is-cmp"] },
                { l: 1, t: [["L1", "typeof 0 → 'number', typeof '0' → 'string'", "types differ"], ["L1", "same type?", "false"]], p: ["Step 1", "is-act"] },
                { l: [1, 2], t: [["L2", "number == string → convert the string", "rule"], ["L2", "Number('0') → 0", "now 0 == 0"]], p: ["Convert", "is-cmp"] },
                { l: { 1: "is-done" }, t: [["L1", "0 == 0", "true"]], p: ["true", "is-done"] },
                { l: [4, 5], t: [["L4", "null == undefined (fixed rule)", "true"], ["L5", "null == 0", "false"]], p: ["Special rule", "is-act"] },
                { l: 7, t: [["L7", "[] == false", "?"]], p: ["Next case", "is-cmp"] },
                { l: [7, 8], t: [["L8", "boolean → number: Number(false) → 0", "converted"], ["L7", "now: [] == 0", "types differ"]], p: ["Convert 1", "is-cmp"] },
                { l: [7, 8], t: [["L8", "object → primitive: String([]) → ''", "converted"], ["L7", "now: '' == 0", "types differ"]], p: ["Convert 2", "is-cmp"] },
                { l: { 7: "is-done", 8: "is-cmp" }, t: [["L8", "string → number: Number('') → 0", "converted"], ["L7", "0 == 0", "true"]], p: ["true", "is-done"] },
                { l: { 11: "is-done", 12: "is-done" }, t: [["L11", "stock == null → null == null", "true"], ["L12", "0 === '0'", "false"]], p: ["Result", "is-done"] },
            ],
            notes: { 9: "<b>Conclusion.</b> Always use <code>===</code>. The single accepted exception is <code>x == null</code>, a short way to ask whether <code>x</code> is <code>null</code> or <code>undefined</code>." },
        },
        strict: {
            title: "strict equality ===",
            lines: [
                "console.log(0 === '0');   // false: types differ",
                "console.log(2 === 2);     // true",
                "",
                "console.log({ a: 1 } === { a: 1 });   // false",
                "const user = { a: 1 };",
                "const sameUser = user;",
                "console.log(user === sameUser);   // true: one object",
                "",
                "console.log(NaN === NaN);            // false",
                "console.log(0 === -0);               // true",
                "console.log(Object.is(NaN, NaN));    // true",
                "console.log(Object.is(0, -0));       // false",
            ],
            frames: [
                { l: 1, t: [["L1", "question 1: same type?", "first"], ["L1", "question 2: same value?", "second"]], p: ["Start", "is-cmp"] },
                { l: { 1: "is-out" }, t: [["L1", "typeof 0 === typeof '0' → 'number' === 'string'", "false"], ["L1", "0 === '0'", "false"]], p: ["false", "is-out"] },
                { l: 2, t: [["L2", "typeof 2 === typeof 2 → 'number' === 'number'", "true"], ["L2", "go on to question 2", "same type"]], p: ["Question 1", "is-act"] },
                { l: { 2: "is-done" }, t: [["L2", "same value: 2 and 2", "true"], ["L2", "2 === 2", "true"]], p: ["true", "is-done"] },
                { l: { 4: "is-out" }, t: [["L4", "both are objects", "same type"], ["L4", "the same object in memory?", "false"]], p: ["false", "is-out"] },
                { l: { 7: "is-done", 5: "is-cmp", 6: "is-cmp" }, t: [["L6", "sameUser = user → one object, two names", "shared"], ["L7", "user === sameUser", "true"]], p: ["true", "is-done"] },
                { l: { 9: "is-out", 11: "is-cmp" }, t: [["L9", "NaN === NaN", "false"], ["L11", "Object.is(NaN, NaN)", "true"]], p: ["Odd case 1", "is-out"] },
                { l: { 10: "is-act", 12: "is-cmp" }, t: [["L10", "0 === -0", "true"], ["L12", "Object.is(0, -0)", "false"]], p: ["Odd case 2", "is-cmp"] },
                { l: { 2: "is-done", 7: "is-done", 9: "is-cmp", 10: "is-cmp" }, t: [["L2", "same type and same value", "true"], ["L7", "the very same object", "true"], ["L9-10", "two odd cases to remember", "exceptions"]], p: ["Result", "is-done"] },
            ],
        },
        truthy: {
            title: "truthiness",
            lines: [
                "if (x) run();               // tests Boolean(x)",
                "Boolean('0');               // true: not empty",
                "Boolean([]);                // true: every object",
                "",
                "const items = [];",
                "if (items) show();          // runs: [] is truthy",
                "if (items.length) show();   // skipped: 0 is falsy",
                "",
                "const count = 0;            // a real, valid value",
                "if (count) render();        // skipped!",
                "if (count !== undefined) render();   // runs",
                "if (name != null) greet();  // skips null, undefined",
                "",
                "const input = 0;",
                "let port = input || 3000;   // 3000: the 0 is lost",
                "port = input ?? 3000;       // 0: kept",
            ],
            frames: [
                { l: 1, t: [["L1", "if (x) → if (Boolean(x))", "a conversion"], ["L1", "does it test that x exists?", "false"]], p: ["Start", "is-cmp"] },
                { l: { 1: "is-out" }, t: [["L1", "Boolean(0), Boolean(''), Boolean(null), Boolean(NaN)", "false"], ["L1", "8 falsy values → run() is skipped", "skipped"]], p: ["Falsy", "is-out"] },
                { l: { 2: "is-done", 3: "is-done" }, t: [["L2", "Boolean('0'), Boolean('false')", "true"], ["L3", "Boolean([]), Boolean({})", "true"]], p: ["Truthy", "is-done"] },
                { l: { 6: "is-out", 7: "is-done", 5: "is-cmp" }, t: [["L6", "Boolean([]) → true, even when empty", "wrong test"], ["L7", "items.length → 0 → Boolean(0)", "false"]], p: ["Empty array", "is-act"] },
                { l: { 10: "is-out", 9: "is-cmp" }, t: [["L9", "count → 0, a valid value", "real data"], ["L10", "Boolean(0) → render() runs?", "false"]], p: ["Bug", "is-out"] },
                { l: { 11: "is-done", 12: "is-done", 9: "is-cmp" }, t: [["L11", "count !== undefined → 0 !== undefined", "true"], ["L12", "name != null", "false only for 2 values"]], p: ["Fix", "is-done"] },
                { l: { 15: "is-out", 14: "is-cmp" }, t: [["L15", "input → 0 → falsy → take the right side", "fallback"], ["L15", "0 || 3000", "3000"]], p: ["|| loses 0", "is-out"] },
                { l: { 16: "is-done", 14: "is-cmp" }, t: [["L16", "input → 0, is it null or undefined?", "false"], ["L16", "0 ?? 3000", "0"]], p: ["?? keeps 0", "is-done"] },
                { l: { 1: "is-cmp", 7: "is-done", 16: "is-done" }, t: [["L1", "if (x) asks Boolean(x)", "8 falsy values"], ["L7", "test .length for an empty array", "safe"], ["L16", "default with ??", "safe"]], p: ["Result", "is-done"] },
            ],
        },
    },
};

CODE["copy-depth"] = {
    variants: {
        assign: {
            title: "assignment",
            lines: [
                "const a = { name: 'x', tags: ['js'] };",
                "const b = a;              // copies the reference",
                "",
                "b.name = 'y';",
                "console.log(a.name);      // y",
                "b.tags.push('ts');",
                "console.log(a.tags);      // [ 'js', 'ts' ]",
                "",
                "console.log(a === b);     // true",
                "const c = { name: 'y', tags: ['js', 'ts'] };",
                "console.log(a === c);     // false",
            ],
            frames: [
                { l: 1, t: [["L1", "a → object → tags array", "2 references"]], p: ["Start", "is-cmp"] },
                { l: 2, t: [["L2", "b ← the reference held by a", "copied"], ["L2", "new object built?", "false"]], p: ["Assign", "is-act"] },
                { l: { 2: "is-done", 1: "is-cmp" }, t: [["L2", "names → 2 (a, b)", "two names"], ["L1", "objects → 1, arrays → 1", "nothing copied"]], p: ["Count", "is-cmp"] },
                { l: 4, t: [["L4", "b.name ← 'y'", "written"], ["L4", "object that changes", "the shared one"]], p: ["Write", "is-act"] },
                { l: { 5: "is-out", 4: "is-cmp" }, t: [["L5", "a.name → 'y'", "changed"], ["L5", "did we write to a?", "false"]], p: ["Read a", "is-out"] },
                { l: { 6: "is-act", 7: "is-out" }, t: [["L6", "a.tags === b.tags", "true"], ["L7", "a.tags → ['js', 'ts']", "changed"]], p: ["Nested write", "is-out"] },
                { l: 9, t: [["L9", "a === b → same object?", "true"]], p: ["Compare", "is-done"] },
                { l: [11, 10], t: [["L10", "c: equal content, a separate object", "new object"], ["L11", "a === c", "false"]], p: ["Compare", "is-out"] },
                { l: { 2: "is-out" }, t: [["L2", "const b = a → objects: 1, names: 2", "not a copy"]], p: ["Result", "is-done"] },
            ],
        },
        shallow: {
            title: "spread copy",
            lines: [
                "const a = { name: 'x', tags: ['js'] };",
                "const b = { ...a };               // new outer object",
                "",
                "console.log(a === b);             // false",
                "console.log(a.tags === b.tags);   // true",
                "",
                "b.name = 'y';",
                "console.log(a.name);              // x",
                "b.tags.push('ts');",
                "console.log(a.tags);              // [ 'js', 'ts' ]",
                "",
                "{ // second try: copy the nested level too",
                "  const b = { ...a, tags: [...a.tags, 'ts'] };",
                "}",
            ],
            frames: [
                { l: 1, t: [["L1", "a → object → tags array", "2 references"]], p: ["Start", "is-cmp"] },
                { l: 2, t: [["L2", "{ ...a } → a new outer object", "created"], ["L2", "objects → 2", "b has its own"]], p: ["Spread", "is-act"] },
                { l: { 2: "is-act", 1: "is-cmp" }, t: [["L2", "b.name ← 'x' (a string)", "value copied"], ["L2", "b.tags ← the same array reference", "shared"]], p: ["Copy values", "is-cmp"] },
                { l: [4, 5], t: [["L4", "a === b", "false"], ["L5", "a.tags === b.tags", "true"]], p: ["Compare", "is-act"] },
                { l: 7, t: [["L7", "b.name ← 'y'", "written"], ["L7", "object that changes", "only b's"]], p: ["Top-level write", "is-act"] },
                { l: { 8: "is-done" }, t: [["L8", "a.name → 'x'", "safe"]], p: ["Independent", "is-done"] },
                { l: 9, t: [["L9", "b.tags.push('ts')", "written"], ["L9", "array that changes", "the shared one"]], p: ["Nested write", "is-act"] },
                { l: { 10: "is-out", 9: "is-cmp" }, t: [["L10", "a.tags → ['js', 'ts']", "leaked"], ["L2", "copy depth → 1 level", "shallow"]], p: ["Leaked", "is-out"] },
                { l: 13, t: [["L13", "tags: [...a.tags, 'ts'] → a new array", "['js', 'ts']"], ["L13", "a.tags → ['js'], shared with b?", "false"]], p: ["Fix", "is-done"] },
                { l: { 2: "is-cmp", 13: "is-done" }, t: [["L2", "spread copies → 1 level", "shallow"], ["L13", "spread every level you will change", "safe"]], p: ["Result", "is-done"] },
            ],
        },
        deep: {
            title: "structuredClone",
            lines: [
                "const a = { name: 'x', tags: ['js'] };",
                "const b = structuredClone(a);     // every level",
                "",
                "console.log(a.tags === b.tags);   // false",
                "b.name = 'y';",
                "b.tags.push('ts');",
                "console.log(a);   // { name: 'x', tags: [ 'js' ] }",
                "",
                "structuredClone({ run() {} });    // DataCloneError",
                "",
                "const order = { when: new Date(), note: undefined };",
                "JSON.parse(JSON.stringify(order)); // loses Date, note",
                "structuredClone(order);            // keeps both",
            ],
            frames: [
                { l: 1, t: [["L1", "a → object → tags array", "2 references"]], p: ["Start", "is-cmp"] },
                { l: 2, t: [["L2", "structuredClone(a) → a new outer object", "created"], ["L2", "done?", "false"]], p: ["Clone", "is-act"] },
                { l: { 2: "is-act", 1: "is-cmp" }, t: [["L2", "follows a.tags → builds a new array", "created"], ["L2", "levels copied", "every level"]], p: ["Go deeper", "is-act"] },
                { l: { 4: "is-done" }, t: [["L4", "a.tags === b.tags", "false"], ["L4", "objects → 2, arrays → 2", "nothing shared"]], p: ["Compare", "is-done"] },
                { l: 5, t: [["L5", "b.name ← 'y'", "written"], ["L5", "object that changes", "only b's"]], p: ["Top-level write", "is-act"] },
                { l: 6, t: [["L6", "b.tags.push('ts') → b.tags → ['js', 'ts']", "written"], ["L6", "array that changes", "only b's"]], p: ["Nested write", "is-act"] },
                { l: { 7: "is-done" }, t: [["L7", "a → { name: 'x', tags: ['js'] }", "unchanged"]], p: ["Independent", "is-done"] },
                { l: { 9: "is-out" }, t: [["L9", "Date, Map, Set, cycles", "copied"], ["L9", "a function inside the value", "DataCloneError"]], p: ["Limits", "is-out"] },
                { l: { 12: "is-out", 13: "is-done", 11: "is-cmp" }, t: [["L12", "JSON: typeof when → 'string', note → gone", "lossy"], ["L13", "structuredClone: when → Date, note → kept", "faithful"]], p: ["JSON vs clone", "is-cmp"] },
                { l: { 2: "is-done" }, t: [["L2", "objects → 2, arrays → 2, shared → 0", "independent"], ["L2", "cost grows with the size of a", "slower"]], p: ["Result", "is-done"] },
            ],
            add: {
                8: panesHTML([
                    { title: "JSON.parse(JSON.stringify(order))", items: [{ text: "when: a string", cls: "is-out" }, { text: "note: gone", cls: "is-out" }] },
                    { title: "structuredClone(order)", items: [{ text: "when: still a Date", cls: "is-done" }, { text: "note: kept", cls: "is-done" }] },
                ]),
            },
        },
    },
};

CODE["destructuring"] = {
    title: "destructuring patterns",
    lines: [
        "const user = { id: 7, role: 'admin', team: 'core' };",
        "const { id, name = 'anon', ...rest } = user;",
        "",
        "const [first, , third = 0] = [10, 20];",
        "",
        "const response = {};",
        "const { data: { items: rows = [] } = {} } = response;",
        "",
        "function draw({ x = 0, y = 0, color = 'red' } = {}) {",
        "  return `${color} at ${x},${y}`;",
        "}",
        "draw({ color: 'blue' });   // 'blue at 0,0'",
        "draw();                    // 'red at 0,0'",
        "",
        "let a = 1, b = 2;",
        "[a, b] = [b, a];           // swap, no temp",
        "for (const [key, value] of Object.entries(rest)) {}",
    ],
    frames: [
        { l: [2, 1], t: [["L2", "pattern { id, name, ...rest } against user", "match by key"]], p: ["Start", "is-cmp"] },
        { l: [2, 1], t: [["L2", "user.id → 7", "key found"], ["L2", "id = 7", "bound"]], p: ["Bind id", "is-act"] },
        { l: [2, 1], t: [["L2", "user.name → undefined", "key missing"], ["L2", "default applies → name = 'anon'", "bound"]], p: ["Default", "is-cmp"] },
        { l: [2, 1], t: [["L2", "keys not yet taken → role, team", "left over"], ["L2", "rest = { role: 'admin', team: 'core' }", "new object"]], p: ["Rest", "is-act"] },
        { l: 4, t: [["L4", "position 0 → first = 10, position 1 skipped", "by position"], ["L4", "position 2 missing → third = 0", "default"]], p: ["Array pattern", "is-act"] },
        { l: [7, 6], t: [["L7", "response.data → undefined → use {}", "default"], ["L7", "items missing → rows = []", "renamed"]], p: ["Nested", "is-cmp"] },
        { l: { 9: "is-act", 12: "is-cmp", 13: "is-cmp" }, t: [["L12", "{ color: 'blue' } → x = 0, y = 0, color = 'blue'", "'blue at 0,0'"], ["L13", "no argument → {} → all defaults", "'red at 0,0'"]], p: ["Named parameters", "is-act"] },
        { l: { 16: "is-act", 15: "is-cmp", 17: "is-act" }, t: [["L16", "[a, b] = [2, 1] → a = 2, b = 1", "swapped"], ["L17", "['role', 'admin'] → key = 'role', value = 'admin'", "pair split"]], p: ["Two idioms", "is-act"] },
        { l: { 2: "is-done", 4: "is-done" }, t: [["L2", "id = 7, name = 'anon', rest = { role, team }", "by key"], ["L4", "first = 10, third = 0", "by position"]], p: ["Result", "is-done"] },
    ],
    add: {
        6: panesHTML([
            { title: "draw({ color: 'blue' })", items: [{ text: "x = 0  (default)", cls: "is-cmp" }, { text: "y = 0  (default)", cls: "is-cmp" }, { text: "color = 'blue'", cls: "is-done" }] },
            { title: "draw()", items: [{ text: "argument = {}  (default)", cls: "is-cmp" }, { text: "x = 0, y = 0", cls: "is-cmp" }, { text: "color = 'red'", cls: "is-cmp" }] },
            { title: "returns", items: [{ text: "'blue at 0,0'", cls: "is-done" }, { text: "'red at 0,0'", cls: "is-done" }] },
        ]),
        7: panesHTML([
            { title: "before the swap", items: [{ text: "a = 1" }, { text: "b = 2" }] },
            { title: "after [a, b] = [b, a]", items: [{ text: "a = 2", cls: "is-done" }, { text: "b = 1", cls: "is-done" }] },
            { title: "entries of rest", items: [{ text: "key = 'role', value = 'admin'", cls: "is-act" }, { text: "key = 'team', value = 'core'", cls: "is-cmp" }] },
        ]),
    },
    notes: { 5: "<code>key: newName</code> renames; nested patterns dig deeper. Give every nested pattern its own default. Without <code>= {}</code>, a missing <code>data</code> throws <code>TypeError: Cannot read properties of undefined (reading 'items')</code>." },
};

CODE["asi-parser"] = {
    title: "two ASI traps",
    lines: [
        "function make() {",
        "  return",
        "  { ok: true };",
        "}",
        "console.log(make());    // undefined",
        "",
        "const print = (n) => console.log(n);",
        "const list = [1, 2]",
        "[3, 4].forEach(print)   // TypeError",
    ],
    frames: [
        { l: { 1: "is-cmp" }, t: [["L1-4", "looks like: return { ok: true }", "let us check"]], p: ["Start", "is-cmp"] },
        { l: 2, t: [["L2", "token: return", "read"], ["L2", "next: a line break", "restricted place"]], p: ["Read", "is-act"] },
        { l: { 2: "is-out" }, t: [["L2", "line break allowed after return?", "false"], ["L2", "return → return;", "semicolon inserted"]], p: ["Inserted ;", "is-out"] },
        { l: { 3: "is-act", 2: "is-out" }, t: [["L3", "{ ok: true } → a block with the label ok:", "not an object"], ["L3", "reached after return;?", "false"]], p: ["Dead code", "is-out"] },
        { l: { 5: "is-act", 2: "is-out" }, t: [["L2", "return; → no value", "returns nothing"], ["L5", "make() → undefined", "no error"]], p: ["Surprise", "is-out"] },
        { l: { 2: "is-done", 3: "is-done" }, t: [["L2-3", "write: return { ok: true };  with { on the return line", "value has started"], ["L5", "make() → { ok: true }", "fixed"]], p: ["Fix", "is-done"] },
        { l: 8, t: [["L8", "line ends with ] and no semicolon", "read"], ["L8", "next: a line break", "insert one?"]], p: ["Read", "is-act"] },
        { l: { 9: "is-cmp", 8: "is-act" }, t: [["L9", "next token is [ → can continue line 8", "true"], ["L8", "semicolon inserted?", "false"]], p: ["Joined", "is-cmp"] },
        { l: { 8: "is-out", 9: "is-out" }, t: [["L8-9", "[1, 2][3, 4] → [1, 2][4] → undefined", "no item 4"], ["L9", "undefined.forEach(print)", "TypeError"]], p: ["TypeError", "is-out"] },
        { l: { 8: "is-done", 9: "is-done" }, t: [["L8", "const list = [1, 2];", "ends here"], ["L9", "[3, 4].forEach(print);", "prints 3, 4"]], p: ["Fix", "is-done"] },
    ],
};

/* ==== pack: code-b ==== */

/* ---- code panels, pack code-b: listings, lines and traces for picture-only widgets ---- */
const codeBCls = { "*": "is-act", "~": "is-cmp", "+": "is-done", "!": "is-out" };
const codeBPanes = (...panes) => panesHTML(panes.map(([title, ...items]) => ({
    title,
    items: items.map((s) => (codeBCls[s[0]] ? { text: s.slice(1), cls: codeBCls[s[0]] } : { text: s, cls: "" })),
})));

CODE["module-graph"] = { variants: {
    esm: {
        title: "ES modules",
        lines: [
            "// main.js",
            "import { addToCart } from \"./cart.js\";",
            "import { round } from \"./utils.js\";",
            "console.log(addToCart(12));   // $12.00",
            "// cart.js",
            "import { format } from \"./format.js\";",
            "export const addToCart = (price) => format(price);",
            "// utils.js",
            "import { format } from \"./format.js\";",
            "export const round = (n) => format(n);",
            "// format.js",
            "export const format = (n) => `$${n.toFixed(2)}`;",
            "// later, only when it is needed",
            "const { renderPdf } = await import(\"./pdf-renderer.js\");",
        ],
        frames: [
            { l: { 1: "is-act", 2: "is-cmp", 3: "is-cmp" }, t: [["L2", "main.js imports ./cart.js", "found"], ["L3", "main.js imports ./utils.js", "found"]], p: ["Parse", "is-act"] },
            { l: { 5: "is-act", 8: "is-act", 6: "is-cmp", 9: "is-cmp" }, t: [["L5", "cart.js fetched and parsed", "no code run"], ["L8", "utils.js fetched and parsed", "no code run"]], p: ["Parse", "is-act"] },
            { l: { 11: "is-act", 6: "is-cmp", 9: "is-cmp" }, t: [["L6", "cart.js asks for ./format.js", "fetch"], ["L9", "utils.js asks for ./format.js", "same record"]], p: ["Loaded once", "is-act"] },
            { l: { 2: "is-cmp", 3: "is-cmp", 6: "is-cmp", 9: "is-cmp" }, t: [["L2", "addToCart → the variable in cart.js", "live binding"], ["L6", "format → the variable in format.js", "live binding"]], p: ["Link", "is-cmp"] },
            { l: 12, t: [["L12", "format.js has no imports → it runs first", "run 1"]], p: ["Evaluate", "is-act"] },
            { l: { 7: "is-act", 12: "is-done" }, t: [["L7", "format is ready → cart.js runs", "run 2"]], p: ["Evaluate", "is-act"] },
            { l: { 10: "is-act", 12: "is-done" }, t: [["L10", "utils.js runs", "run 3"], ["L12", "format.js run count → 1", "not run again"]], p: ["Evaluate", "is-act"] },
            { l: { 4: "is-act", 7: "is-done", 10: "is-done", 12: "is-done" }, t: [["L4", "addToCart(12) → \"$12.00\"", "run 4"]], p: ["Evaluate", "is-act"] },
            { l: 14, t: [["L14", "import(\"./pdf-renderer.js\") → Promise", "loads now"], ["L14", "files loaded at the start: 4", "not this one"]], p: ["On demand", "is-cmp"] },
            { l: { 4: "is-done", 7: "is-done", 10: "is-done", 12: "is-done" }, t: [["L12", "run order: format, cart, utils, main", "bottom up"], ["L4", "each file body ran", "once"]], p: ["Result", "is-done"] },
        ],
        add: { 8: codeBPanes(["Loaded at the start", "+main.js", "+cart.js", "+utils.js", "+format.js"], ["Loaded on demand", "~pdf-renderer.js"], ["import() returns", "*a promise"]) },
    },
    cjs: {
        title: "CommonJS",
        lines: [
            "// main.js",
            "const { addToCart } = require(\"./cart\");",
            "const { round } = require(\"./utils\");",
            "console.log(addToCart(12));   // $12.00",
            "// cart.js",
            "const { format } = require(\"./format\");",
            "module.exports = { addToCart: (price) => format(price) };",
            "// utils.js",
            "const { format } = require(\"./format\");",
            "module.exports = { round: (n) => format(n) };",
            "// format.js",
            "module.exports = { format: (n) => `$${n.toFixed(2)}` };",
            "// counter.js",
            "let count = 0;",
            "module.exports = { count, inc: () => count++ };",
            "// main.js, later",
            "const { count, inc } = require(\"./counter\");",
            "inc();",
            "console.log(count);   // 0",
        ],
        frames: [
            { l: 1, t: [["L1", "node main.js", "runs at once"], ["L1", "other files read so far: 0", "none"]], p: ["Start", "is-act"] },
            { l: [2, 5], t: [["L2", "require(\"./cart\") is a function call", "runs cart.js"], ["L2", "main.js waits on line 2", "paused"]], p: ["require", "is-act"] },
            { l: { 12: "is-act", 6: "is-cmp", 2: "is-cmp" }, t: [["L6", "require(\"./format\") → runs format.js now", "nested"], ["L6", "cart.js waits on its line 1", "paused"]], p: ["require", "is-act"] },
            { l: { 7: "is-act", 12: "is-done" }, t: [["L12", "module.exports of format.js → cached", "returned"], ["L7", "cart.js goes on", "running"]], p: ["Return", "is-done"] },
            { l: { 2: "is-act", 7: "is-done" }, t: [["L2", "require(\"./cart\") → { addToCart }", "returned"]], p: ["Return", "is-done"] },
            { l: [3, 8], t: [["L3", "require(\"./utils\") → utils.js is read only now", "runs utils.js"]], p: ["require", "is-act"] },
            { l: { 9: "is-act", 12: "is-done" }, t: [["L9", "require.cache has format.js → yes", "true"], ["L12", "format.js run count → 1", "not run again"]], p: ["From cache", "is-done"] },
            { l: { 4: "is-act", 10: "is-done" }, t: [["L3", "require(\"./utils\") → { round }", "returned"], ["L4", "addToCart(12) → \"$12.00\"", "printed"]], p: ["Continue", "is-act"] },
            { l: { 15: "is-cmp", 18: "is-act", 19: "is-out" }, t: [["L17", "count copied out of the object → 0", "a copy"], ["L18", "inc() → count in counter.js = 1", "changed"], ["L19", "count in main.js → 0", "not live"]], p: ["Copies", "is-out"] },
            { l: { 2: "is-done", 3: "is-done", 4: "is-done" }, t: [["L2", "run order: main, cart, format, utils", "as required"], ["L3", "a require can sit inside an if", "not static"]], p: ["Result", "is-done"] },
        ],
        add: { 8: codeBPanes(["counter.js", "*count = 1"], ["main.js (its copy)", "!count = 0"], ["An ES module", "+would show 1"]) },
    },
} };

CODE["garbage-collection"] = {
    title: "what stays reachable",
    lines: [
        "function start() {",
        "  const prefs = { theme: \"dark\" };",
        "  const blob = new Uint8Array(1024);",
        "  globalThis.user = { name: \"Ada\", prefs };   // root → user",
        "  globalThis.cache = { blob };   // root → cache",
        "  const orphan = { blob };   // local",
        "}",
        "start();   // orphan: no root",
        "// the collector: mark, then sweep",
        "globalThis.cache = null;   // drop it",
        "const visits = new Map();",
        "visits.set(user, 1);   // leak",
        "const weakVisits = new WeakMap();",
        "weakVisits.set(user, 1);   // fine",
        "window.addEventListener(\"scroll\", onScroll);   // leak",
        "setInterval(tick, 1000);   // leak",
        "const rows = [];   // leak",
    ],
    frames: [
        { l: 8, t: [["L8", "start() returned → its locals are gone", "heap built"], ["L8", "question: can it still be reached?", "not: is it used"]], p: ["Heap", "is-cmp"] },
        { l: 9, t: [["L9", "roots = globalThis + every live stack frame", "start here"]], p: ["Mark", "is-act"] },
        { l: { 9: "is-act", 4: "is-cmp", 5: "is-cmp" }, t: [["L4", "globalThis.user → reachable", "marked"], ["L5", "globalThis.cache → reachable", "marked"]], p: ["Mark", "is-act"] },
        { l: { 9: "is-act", 2: "is-cmp", 3: "is-cmp" }, t: [["L4", "user.prefs → reachable", "marked"], ["L5", "cache.blob → reachable", "marked"]], p: ["Mark", "is-act"] },
        { l: { 9: "is-act", 6: "is-out" }, t: [["L6", "path from a root to orphan → none", "false"], ["L6", "orphan.blob points out, not in", "does not help"]], p: ["Sweep", "is-out"] },
        { l: 10, t: [["L10", "globalThis.cache = null", "path cut"], ["L10", "cache and blob → unreachable", "freed next run"]], p: ["Drop", "is-act"] },
        { l: { 12: "is-out", 14: "is-done" }, t: [["L12", "Map key user → strong reference", "kept forever"], ["L14", "WeakMap key user → weak reference", "can be freed"]], p: ["Leak 1", "is-out"] },
        { l: { 15: "is-out" }, t: [["L15", "window → onScroll → its closure", "reachable"], ["L15", "removeEventListener called → no", "false"]], p: ["Leak 2", "is-out"] },
        { l: { 16: "is-out", 17: "is-out" }, t: [["L16", "timer list → tick → its closure", "reachable"], ["L17", "module scope → rows → every row", "reachable"]], p: ["Leaks 3, 4", "is-out"] },
    ],
    add: {
        7: codeBPanes(["Root", "+window"], ["Holds", "!onScroll listener"], ["So these stay alive", "!the closure of onScroll", "!all it captured"]),
        8: codeBPanes(["Root", "+timer list", "+module scope"], ["Holds", "!tick, every second", "!rows, only grows"], ["The cure", "+clearInterval(id)", "+remove old rows"]),
    },
    notes: { 8: "<b>Conclusion.</b> Leaks 3 and 4 are timers that are never cleared and module-level collections that only grow. Every leak has the same shape: a reference from a root that you forgot to drop. To free an object, make it unreachable." },
};

CODE["debounce-throttle"] = { variants: {
    raw: {
        title: "no control",
        lines: [
            "const input = document.querySelector(\"#search\");",
            "let calls = 0;",
            "function onInput(event) {",
            "  calls++;",
            "  searchBooks(event.target.value);   // every key",
            "}",
            "input.addEventListener(\"input\", onInput);",
        ],
        frames: [
            { l: 7, t: [["L7", "listener attached; calls = 0", "ready"]], p: ["Start", "is-cmp"] },
            { l: [5, 4], t: [["L4", "key at 50 ms → calls = 1", "runs"], ["L5", "searchBooks(...)", "request 1"]], p: ["Run", "is-act"] },
            { l: [5, 4], t: [["L4", "key at 120 ms → calls = 2", "runs"], ["L5", "request 1 answered → not yet", "request 2"]], p: ["Run", "is-act"] },
            { l: [5, 4], t: [["L4", "key at 180 ms → calls = 3", "runs"], ["L5", "requests 1 and 2", "out of date"]], p: ["Run", "is-act"] },
            { l: [5, 4], t: [["L4", "key at 240 ms → calls = 4", "runs"], ["L5", "4 requests for one short word", "too many"]], p: ["Run", "is-act"] },
            { l: [5, 4], t: [["L4", "keys at 550 and 620 ms → calls = 6", "runs"]], p: ["Run", "is-act"] },
            { l: [5, 4], t: [["L4", "key at 900 ms → calls = 7", "runs"], ["L5", "7 events → 7 requests", "1 to 1"]], p: ["Run", "is-act"] },
            { l: { 5: "is-out" }, t: [["L5", "debounce: run after the burst ends", "cure 1"], ["L5", "throttle: run at a steady rate", "cure 2"]], p: ["Two cures", "is-cmp"] },
            { l: { 4: "is-done", 5: "is-out" }, t: [["L4", "calls → 7 for 7 events", "grows with events"]], p: ["Result", "is-out"] },
        ],
    },
    debounce: {
        title: "debounce",
        lines: [
            "function debounce(fn, ms) {",
            "  let timer;",
            "  return (...args) => {",
            "    clearTimeout(timer);",
            "    timer = setTimeout(() => fn(...args), ms);",
            "  };",
            "}",
            "const onInput = debounce(searchBooks, 200);",
            "input.addEventListener(\"input\", (e) => onInput(e.target.value));",
        ],
        frames: [
            { l: 8, t: [["L8", "ms = 200; no timer yet", "ready"]], p: ["Start", "is-cmp"] },
            { l: [5, 4], t: [["L4", "key at 50 ms: no timer to clear", "no effect"], ["L5", "50 + 200 → timer fires at 250", "waiting"]], p: ["Start timer", "is-act"] },
            { l: [4, 5], t: [["L4", "key at 120 ms: clear the timer for 250", "cancelled"], ["L5", "120 + 200 → timer fires at 320", "waiting"]], p: ["Restart", "is-out"] },
            { l: [4, 5], t: [["L4", "keys at 180, 240 ms: clear 320, then 380", "cancelled"], ["L5", "240 + 200 → timer fires at 440", "waiting"]], p: ["Restart", "is-out"] },
            { l: { 5: "is-done" }, t: [["L5", "440 ms: 200 ms of silence → fn(latest text)", "call 1"]], p: ["Run", "is-done"] },
            { l: [5, 4], t: [["L4", "key at 550 ms: no timer pending", "no effect"], ["L5", "550 + 200 → timer fires at 750", "waiting"]], p: ["Start timer", "is-act"] },
            { l: { 4: "is-cmp", 5: "is-done" }, t: [["L4", "key at 620 ms: clear the timer for 750", "cancelled"], ["L5", "620 + 200 → fires at 820", "call 2"]], p: ["Run", "is-done"] },
            { l: [5, 4], t: [["L5", "key at 900 ms: 900 + 200 → fires at 1100", "waiting"]], p: ["Start timer", "is-act"] },
            { l: { 5: "is-done" }, t: [["L5", "1100 ms: timer fires → fn(latest text)", "call 3"], ["L5", "7 events → 3 calls", "done"]], p: ["Run", "is-done"] },
            { l: { 4: "is-done", 5: "is-done" }, t: [["L4", "every event clears the one timer", "4 cancelled"], ["L5", "only a timer that survives 200 ms runs fn", "3 calls"]], p: ["Result", "is-done"] },
        ],
        add: { 9: codeBPanes(["Events", "7 keys"], ["Timers cancelled", "!50, 120, 180, 550 ms"], ["Handler ran", "+at 440 ms", "+at 820 ms", "+at 1100 ms"]) },
    },
    throttle: {
        title: "throttle",
        lines: [
            "function throttle(fn, ms) {",
            "  let last = -Infinity;",
            "  return (...args) => {",
            "    const now = Date.now();",
            "    if (now - last < ms) return;   // gate is shut: drop",
            "    last = now;   // shut the gate",
            "    fn(...args);",
            "  };",
            "}",
            "const onInput = throttle(searchBooks, 250);",
            "input.addEventListener(\"input\", (e) => onInput(e.target.value));",
        ],
        frames: [
            { l: 10, t: [["L10", "ms = 250; last = -Infinity", "gate open"]], p: ["Start", "is-cmp"] },
            { l: { 5: "is-out", 6: "is-act", 7: "is-act" }, t: [["L5", "50 - (-Infinity) < 250", "false"], ["L6", "last = 50 → gate shut until 300", "set"], ["L7", "fn runs at 50 ms", "call 1"]], p: ["Run", "is-done"] },
            { l: 5, t: [["L5", "120 - 50 = 70 < 250", "true"], ["L5", "return → the key at 120 ms", "dropped"]], p: ["Dropped", "is-out"] },
            { l: 5, t: [["L5", "180 - 50 = 130 < 250", "true"], ["L5", "240 - 50 = 190 < 250", "true"], ["L6", "last stays 50 → gate opens at 300", "not extended"]], p: ["Dropped", "is-out"] },
            { l: { 3: "is-cmp" }, t: [["L3", "no key between 300 and 400 ms", "nothing runs"], ["L5", "a key now: 400 - 50 = 350 < 250", "false"]], p: ["Gate open", "is-cmp"] },
            { l: { 5: "is-out", 6: "is-act", 7: "is-act" }, t: [["L5", "550 - 50 = 500 < 250", "false"], ["L6", "last = 550 → gate shut until 800", "set"], ["L7", "fn runs at 550 ms", "call 2"]], p: ["Run", "is-done"] },
            { l: 5, t: [["L5", "620 - 550 = 70 < 250", "true"], ["L5", "return → the key at 620 ms", "dropped"]], p: ["Dropped", "is-out"] },
            { l: { 5: "is-out", 6: "is-act", 7: "is-act" }, t: [["L5", "900 - 550 = 350 < 250", "false"], ["L6", "last = 900", "set"], ["L7", "fn runs at 900 ms; 7 events → 3 calls", "call 3"]], p: ["Run", "is-done"] },
            { l: { 5: "is-out" }, t: [["L5", "return keeps no value", "4 keys lost"], ["L5", "need the last value? add one call at the end", "extra timer"]], p: ["Trade-off", "is-out"] },
            { l: { 7: "is-done" }, t: [["L7", "calls at 50, 550, 900 ms", "3 calls"], ["L5", "at most 1 call per 250 ms", "steady rate"]], p: ["Result", "is-done"] },
        ],
        add: { 8: codeBPanes(["Handler ran", "+key at 50 ms", "+key at 550 ms", "+key at 900 ms"], ["Dropped for good", "!key at 120 ms", "!key at 180 ms", "!key at 240 ms", "!key at 620 ms"]) },
    },
} };

CODE["dom-events"] = {
    title: "one delegated listener",
    lines: [
        "const list = document.querySelector(\"#list\");",
        "list.addEventListener(\"click\", (event) => {   // bubble phase",
        "  const item = event.target.closest(\"li\");",
        "  if (!item) return;   // clicked the padding",
        "  item.classList.toggle(\"is-done\");",
        "  console.log(event.target.tagName, event.currentTarget.id);",
        "});",
        "// the user clicks the button inside one li",
    ],
    frames: [
        { l: 8, t: [["L8", "click on the button", "event created"], ["L8", "path: window, document, ul, li, button", "top first"]], p: ["Click", "is-act"] },
        { l: { 2: "is-out" }, t: [["L2", "capture phase, at window", "going down"], ["L2", "listener made with capture: true → no", "false"]], p: ["Capture", "is-cmp"] },
        { l: { 2: "is-out" }, t: [["L2", "capture phase, at document", "going down"], ["L2", "capture listener here → none", "passes"]], p: ["Capture", "is-cmp"] },
        { l: { 2: "is-out" }, t: [["L2", "capture phase, at ul#list", "going down"], ["L2", "our listener waits for the bubble phase", "skipped"]], p: ["Capture", "is-cmp"] },
        { l: { 2: "is-cmp" }, t: [["L3", "event.target → the button", "fixed for the trip"], ["L2", "listener on the button → none", "passes"]], p: ["Target", "is-done"] },
        { l: { 2: "is-cmp" }, t: [["L2", "bubble phase, at li", "going up"], ["L2", "listener on li → none", "passes"]], p: ["Bubble", "is-act"] },
        { l: 2, t: [["L2", "bubble phase, at ul#list: listener found", "runs"], ["L2", "event.currentTarget → ul#list", "holds the listener"]], p: ["Handler", "is-done"] },
        { l: { 3: "is-act", 4: "is-out", 5: "is-act", 6: "is-act" }, t: [["L3", "button.closest(\"li\") → the li around it", "found"], ["L4", "!item", "false"], ["L6", "target, currentTarget → BUTTON list", "printed"]], p: ["Find the row", "is-act"] },
        { l: { 2: "is-done" }, t: [["L2", "preventDefault(): browser action off, event travels on", "default"], ["L2", "stopPropagation(): the trip ends here", "other handlers"]], p: ["Summary", "is-done"] },
    ],
    notes: { 8: "<b>Conclusion.</b> An event travels down, reaches its target and bubbles back up, so one listener on a parent serves every row. Do not mix up the two methods. <code>preventDefault</code> stops the <em>default behaviour</em> (following a link, submitting a form). <code>stopPropagation</code> stops <em>other handlers</em> from seeing the event." },
};

CODE["proxy-trap"] = { variants: {
    validate: {
        title: "validation set trap",
        lines: [
            "const target = { age: 30 };",
            "const validated = new Proxy(target, {",
            "  set(obj, prop, val, receiver) {",
            "    if (prop === \"age\" && (typeof val !== \"number\" || val < 0)) {",
            "      throw new RangeError(\"age must be a non-negative number\");",
            "    }",
            "    return Reflect.set(obj, prop, val, receiver);",
            "  },",
            "});",
            "validated.age = 31;",
            "validated.age = -5;   // RangeError",
        ],
        frames: [
            { l: [2, 1], t: [["L1", "target = { age: 30 }", "plain object"], ["L2", "validated = new Proxy(target, { set })", "wrapped"]], p: ["Setup", "is-cmp"] },
            { l: [10, 3], t: [["L10", "validated.age = 31 (the proxy)", "write"], ["L3", "set(target, \"age\", 31, validated)", "trap called"]], p: ["Write", "is-act"] },
            { l: { 3: "is-cmp", 4: "is-out" }, t: [["L4", "typeof 31 !== \"number\"", "false"], ["L4", "31 < 0", "false"]], p: ["Check", "is-cmp"] },
            { l: 7, t: [["L7", "Reflect.set(target, \"age\", 31, validated)", "true"], ["L7", "target.age → 31", "written"]], p: ["Forwarded", "is-done"] },
            { l: [11, 3], t: [["L11", "validated.age = -5", "write"], ["L3", "set(target, \"age\", -5, validated)", "trap called"]], p: ["Write", "is-act"] },
            { l: { 4: "is-cmp", 5: "is-out" }, t: [["L4", "-5 < 0", "true"], ["L5", "throw RangeError", "rejected"], ["L7", "not reached: target.age stays 31", "skipped"]], p: ["Rejected", "is-out"] },
            { l: { 7: "is-done", 5: "is-out" }, t: [["L7", "31 → passed on to the target", "stored"], ["L5", "-5 → stopped in the trap", "never stored"]], p: ["Result", "is-done"] },
        ],
    },
    reactive: {
        title: "reactive get / set",
        lines: [
            "const deps = { count: new Set() };   // key → effects",
            "let activeEffect;",
            "const track = (key) => deps[key].add(activeEffect);",
            "const trigger = (key) => deps[key].forEach((run) => run());",
            "const reactive = (state) => new Proxy(state, {",
            "  get(obj, key, receiver) {",
            "    track(key);",
            "    return Reflect.get(obj, key, receiver);",
            "  },",
            "  set(obj, key, value, receiver) {",
            "    const ok = Reflect.set(obj, key, value, receiver);",
            "    trigger(key);",
            "    return ok;",
            "  },",
            "});",
            "const p = reactive({ count: 0 });",
            "activeEffect = () => console.log(\"count is\", p.count);",
            "activeEffect();   // count is 0",
            "p.count = 1;   // count is 1",
        ],
        frames: [
            { l: [16, 5], t: [["L16", "p = reactive({ count: 0 })", "wrapped"]], p: ["Setup", "is-cmp"] },
            { l: [18, 6], t: [["L18", "the effect reads p.count", "read"], ["L6", "get(target, \"count\", p)", "trap called"]], p: ["Read", "is-act"] },
            { l: [7, 3, 8], t: [["L3", "deps.count.add(activeEffect) → size 1", "tracked"], ["L8", "Reflect.get(target, \"count\", p)", "forwarded"]], p: ["Track", "is-act"] },
            { l: { 8: "is-done", 18: "is-done" }, t: [["L8", "p.count → 0", "returned"], ["L18", "prints: count is 0", "printed"]], p: ["Returned", "is-done"] },
            { l: [19, 10], t: [["L19", "p.count = 1", "write"], ["L10", "set(target, \"count\", 1, p)", "trap called"]], p: ["Write", "is-act"] },
            { l: [12, 11, 4], t: [["L11", "Reflect.set(target, \"count\", 1, p)", "true"], ["L4", "trigger(\"count\") → runs 1 effect", "re-run"], ["L17", "prints: count is 1", "printed"]], p: ["Trigger", "is-act"] },
            { l: { 8: "is-done", 11: "is-done" }, t: [["L7", "reads are recorded", "track"], ["L12", "writes re-run the readers", "trigger"]], p: ["Result", "is-done"] },
        ],
    },
} };

CODE["web-worker"] = { variants: {
    worker: {
        title: "offload to a worker",
        lines: [
            "// main.js",
            "const worker = new Worker(\"./worker.js\", { type: \"module\" });",
            "worker.postMessage(data);   // sends a copy",
            "worker.onmessage = (event) => {",
            "  output.textContent = event.data;   // only here: the DOM",
            "};",
            "// worker.js",
            "self.onmessage = (event) => {",
            "  const result = analyse(event.data);   // 400 ms of calculation",
            "  self.postMessage(result);",
            "};",
        ],
        frames: [
            { l: { 9: "is-cmp" }, t: [["L9", "analyse(data) needs 400 ms", "heavy"], ["L9", "one frame at 60 fps has 16 ms", "25 frames"]], p: ["The job", "is-cmp"] },
            { l: { 9: "is-out" }, t: [["L9", "analyse(data) on the main thread", "400 ms blocked"], ["L5", "frames painted meanwhile → 0", "frozen"]], p: ["Frozen", "is-out"] },
            { l: 2, t: [["L2", "new Worker(\"./worker.js\")", "new thread"], ["L2", "own memory, own event loop, no DOM", "separate"]], p: ["Start", "is-act"] },
            { l: 3, t: [["L3", "postMessage(data) → structured clone", "copy sent"], ["L3", "objects shared by the two threads → 0", "none"]], p: ["Send", "is-act"] },
            { l: { 3: "is-done", 8: "is-act" }, t: [["L3", "postMessage returns at once", "main is free"], ["L8", "the worker gets event.data", "loop starts"]], p: ["Received", "is-act"] },
            { l: 9, t: [["L9", "worker: analyse(event.data), 400 ms", "running"], ["L5", "main: paints frames, handles clicks", "free"]], p: ["In parallel", "is-act"] },
            { l: 10, t: [["L10", "self.postMessage(result)", "copy sent back"]], p: ["Reply", "is-act"] },
            { l: [4, 5], t: [["L4", "main: the message arrives as an event", "handler runs"], ["L5", "output.textContent = event.data", "DOM updated"]], p: ["Update", "is-done"] },
            { l: { 5: "is-done", 9: "is-done" }, t: [["L9", "CPU work: in the worker", "about 400 ms"], ["L5", "main thread blocked for", "0 ms"]], p: ["Result", "is-done"] },
        ],
    },
    transfer: {
        title: "clone vs transfer",
        lines: [
            "// main.js",
            "const buf = new ArrayBuffer(32 * 1024 * 1024);   // 32 MB",
            "worker.postMessage(buf);   // clone: copies 32 MB",
            "worker.postMessage(buf, [buf]);   // transfer: moves it",
            "console.log(buf.byteLength);   // 0 (detached)",
            "worker.onmessage = (event) => console.log(event.data.byteLength);",
            "// worker.js",
            "self.onmessage = (event) => {",
            "  const bytes = new Uint8Array(event.data);",
            "  bytes[0] = 42;",
            "  const out = bytes.buffer;",
            "  self.postMessage(out, [out]);   // transfer it back",
            "};",
        ],
        frames: [
            { l: 2, t: [["L2", "buf.byteLength → 33,554,432", "32 MB"]], p: ["Setup", "is-cmp"] },
            { l: 3, t: [["L3", "postMessage(buf) → structured clone", "copying"], ["L3", "bytes copied → 33,554,432", "all of them"]], p: ["Clone", "is-act"] },
            { l: { 3: "is-out" }, t: [["L3", "main 32 MB + worker 32 MB", "64 MB"], ["L3", "copy time grows with the size", "slow"]], p: ["Costly", "is-out"] },
            { l: 4, t: [["L4", "transfer list → [buf]", "second argument"]], p: ["Transfer", "is-act"] },
            { l: [4, 8], t: [["L4", "the memory block changes owner", "moved"], ["L4", "bytes copied → 0", "same for any size"]], p: ["Transfer", "is-act"] },
            { l: { 5: "is-out", 8: "is-done" }, t: [["L5", "buf.byteLength → 0", "detached"], ["L8", "event.data.byteLength → 33,554,432", "arrived"]], p: ["Detached", "is-out"] },
            { l: { 5: "is-out", 9: "is-act", 10: "is-act" }, t: [["L5", "main: buf can no longer be read or written", "no access"], ["L10", "worker: bytes[0] = 42", "only owner"]], p: ["One owner", "is-cmp"] },
            { l: [12, 6], t: [["L12", "postMessage(out, [out]) → out.byteLength → 0", "moved back"], ["L6", "event.data.byteLength → 33,554,432", "printed"]], p: ["Reply", "is-act"] },
            { l: { 4: "is-done", 12: "is-done" }, t: [["L4", "transfer: 0 bytes copied, 32 MB in use", "fast"], ["L5", "the sender must not use buf again", "rule"]], p: ["Result", "is-done"] },
        ],
    },
} };

CODE["iterator-helpers"] = { variants: {
    lazy: {
        title: "iterator helpers",
        lines: [
            "function* numbers() {",
            "  let n = 1;",
            "  while (true) yield n++;",
            "}",
            "const result = numbers()",
            "  .filter((n) => n % 2 === 0)",
            "  .map((n) => n * n)",
            "  .take(2)",
            "  .toArray();",
            "console.log(result);   // [ 4, 16 ]",
        ],
        frames: [
            { l: { 5: "is-cmp", 6: "is-cmp", 7: "is-cmp", 8: "is-cmp" }, t: [["L5", "chain described; values made → 0", "nothing ran"]], p: ["Lazy", "is-cmp"] },
            { l: [9, 3], t: [["L9", "toArray() asks for a value", "pull"], ["L3", "yield 1", "made"]], p: ["Pull", "is-act"] },
            { l: { 6: "is-out" }, t: [["L6", "1 % 2 === 0", "false"], ["L6", "the filter asks for the next value", "pull"]], p: ["Rejected", "is-out"] },
            { l: { 3: "is-act", 6: "is-cmp" }, t: [["L3", "yield 2", "made"], ["L6", "2 % 2 === 0", "true"]], p: ["Passes", "is-done"] },
            { l: [7, 8], t: [["L7", "2 * 2 → 4", "mapped"], ["L8", "take: 1 of 2", "room left"]], p: ["Result 1", "is-done"] },
            { l: { 3: "is-act", 6: "is-out" }, t: [["L3", "yield 3", "made"], ["L6", "3 % 2 === 0", "false"]], p: ["Rejected", "is-out"] },
            { l: { 3: "is-act", 6: "is-cmp" }, t: [["L3", "yield 4", "made"], ["L6", "4 % 2 === 0", "true"]], p: ["Passes", "is-done"] },
            { l: [7, 8], t: [["L7", "4 * 4 → 16", "mapped"], ["L8", "take: 2 of 2", "full"]], p: ["Result 2", "is-done"] },
            { l: { 8: "is-act", 3: "is-out" }, t: [["L8", "take is full → calls return() on the source", "closed"], ["L3", "5 and 6", "never made"]], p: ["Stop early", "is-done"] },
            { l: 10, t: [["L10", "result → [4, 16]", "printed"], ["L3", "values made: 4; middle arrays: 0", "least work"]], p: ["Result", "is-done"] },
        ],
    },
    eager: {
        title: "array methods",
        lines: [
            "const src = [1, 2, 3, 4, 5, 6];",
            "const result = src",
            "  .filter((n) => n % 2 === 0)   // new array 1",
            "  .map((n) => n * n)   // new array 2",
            "  .slice(0, 2);   // new array 3",
            "console.log(result);   // [ 4, 16 ]",
        ],
        frames: [
            { l: [2, 1], t: [["L1", "src.length → 6", "all in memory"], ["L2", "each step finishes before the next", "eager"]], p: ["Start", "is-cmp"] },
            { l: 3, t: [["L3", "1 % 2 === 0", "false"], ["L3", "2 % 2 === 0", "true"]], p: ["filter", "is-act"] },
            { l: 3, t: [["L3", "3 % 2 === 0", "false"], ["L3", "4 % 2 === 0", "true"]], p: ["filter", "is-act"] },
            { l: { 3: "is-done" }, t: [["L3", "5 → false, 6 → true; checks: 6", "all items"], ["L3", "array 1 → [2, 4, 6]", "built"]], p: ["filter done", "is-done"] },
            { l: 4, t: [["L4", "2 * 2 → 4", "mapped"]], p: ["map", "is-act"] },
            { l: 4, t: [["L4", "4 * 4 → 16, 6 * 6 → 36", "mapped"], ["L4", "array 2 → [4, 16, 36]", "built"]], p: ["map", "is-act"] },
            { l: 5, t: [["L5", "[4, 16, 36].slice(0, 2) → [4, 16]", "array 3"], ["L5", "36", "left behind"]], p: ["slice", "is-act"] },
            { l: { 3: "is-out", 4: "is-out" }, t: [["L3", "checks done: 6, needed: 4", "2 wasted"], ["L4", "squares done: 3, needed: 2", "1 wasted"]], p: ["Wasted work", "is-out"] },
            { l: 6, t: [["L6", "result → [4, 16]", "printed"], ["L2", "arrays built: 3", "all the work"]], p: ["Result", "is-done"] },
        ],
    },
} };

CODE["stale-fetch"] = { variants: {
    bug: {
        title: "no cancelling",
        lines: [
            "let shown;   // the result list",
            "async function onType(query) {",
            "  const answer = await search(query);   // no cancel",
            "  shown = answer;   // last one wins",
            "}",
            "onType(\"ja\");   // slow answer",
            "onType(\"java\");   // fast answer",
        ],
        frames: [
            { l: { 2: "is-cmp" }, t: [["L1", "shown → nothing yet", "empty"]], p: ["Start", "is-cmp"] },
            { l: [6, 3], t: [["L6", "onType(\"ja\") at about 20 ms", "called"], ["L3", "search(\"ja\") → pending", "request 1"]], p: ["Request 1", "is-act"] },
            { l: { 3: "is-cmp" }, t: [["L3", "request 1 at 80 ms → still pending", "waiting"]], p: ["Waiting", "is-cmp"] },
            { l: [7, 3], t: [["L7", "onType(\"java\") at 100 ms", "called"], ["L3", "search(\"java\") → pending", "request 2"]], p: ["Request 2", "is-act"] },
            { l: { 3: "is-cmp" }, t: [["L3", "pending: request 1 (ja), request 2 (java)", "two in the air"], ["L3", "answers come in sending order?", "no promise"]], p: ["Waiting", "is-cmp"] },
            { l: 4, t: [["L3", "request 2 answers at 200 ms", "first"], ["L4", "shown = \"results for java\"", "correct"]], p: ["Shown", "is-done"] },
            { l: { 3: "is-cmp", 4: "is-done" }, t: [["L3", "request 1 at 300 ms → still pending", "waiting"], ["L4", "its line 4 will still run", "danger"]], p: ["Waiting", "is-cmp"] },
            { l: { 4: "is-out" }, t: [["L3", "request 1 answers at 360 ms", "last"], ["L4", "shown = \"results for ja\"", "overwrites"]], p: ["Overwritten", "is-out"] },
            { l: { 3: "is-out", 4: "is-out" }, t: [["L4", "box: java, list: results for ja", "wrong"], ["L3", "the last answer wins, not the last question", "bug"]], p: ["Result", "is-out"] },
        ],
    },
    fix: {
        title: "abort the old request",
        lines: [
            "let current, shown;",
            "async function onType(query) {",
            "  current?.abort();   // cancel the old one",
            "  const controller = (current = new AbortController());",
            "  try {",
            "    shown = await search(query, controller.signal);",
            "  } catch (err) {",
            "    if (err.name !== \"AbortError\") throw err;   // our cancel",
            "  }",
            "}",
            "onType(\"ja\");",
            "onType(\"java\");",
        ],
        frames: [
            { l: { 2: "is-cmp" }, t: [["L1", "current → no controller yet", "empty"]], p: ["Start", "is-cmp"] },
            { l: [11, 3, 6], t: [["L3", "current?.abort() → nothing to abort", "skipped"], ["L6", "search(\"ja\", signal 1) → pending", "request 1"]], p: ["Request 1", "is-act"] },
            { l: { 6: "is-cmp" }, t: [["L6", "request 1 at 80 ms → still pending", "waiting"]], p: ["Waiting", "is-cmp"] },
            { l: { 12: "is-cmp", 3: "is-act" }, t: [["L12", "onType(\"java\") at 100 ms", "called"], ["L3", "current.abort() → request 1", "cancelled"]], p: ["Abort", "is-out"] },
            { l: [4, 6], t: [["L4", "current = new AbortController()", "controller 2"], ["L6", "search(\"java\", signal 2) → pending", "request 2"]], p: ["Request 2", "is-act"] },
            { l: { 7: "is-cmp", 8: "is-out" }, t: [["L7", "request 1 rejects: err.name → \"AbortError\"", "caught"], ["L8", "err.name !== \"AbortError\"", "false"]], p: ["Ignored", "is-cmp"] },
            { l: { 6: "is-done" }, t: [["L6", "request 2 answers at 200 ms", "first and only"], ["L6", "shown = \"results for java\"", "correct"]], p: ["Shown", "is-done"] },
            { l: { 3: "is-done", 6: "is-done" }, t: [["L3", "360 ms: request 1 would have answered now", "it was aborted"], ["L6", "shown → \"results for java\"", "unchanged"]], p: ["Still right", "is-done"] },
            { l: { 3: "is-done", 4: "is-done", 6: "is-done" }, t: [["L3", "abort the old request first", "step 1"], ["L4", "then a new controller for the new request", "step 2"]], p: ["Result", "is-done"] },
        ],
    },
} };

CODE["stream-backpressure"] = { variants: {
    stream: {
        title: "pipeline and backpressure",
        lines: [
            "import { createReadStream, createWriteStream } from \"node:fs\";",
            "import { pipeline } from \"node:stream/promises\";",
            "const reader = createReadStream(\"app.log\");   // fast",
            "const writer = createWriteStream(\"copy.log\");   // slow",
            "await pipeline(reader, writer);",
            "// Roughly what pipeline does inside:",
            "reader.on(\"data\", (chunk) => {",
            "  const ok = writer.write(chunk);   // false: buffer is full",
            "  if (!ok) reader.pause();   // backpressure",
            "});",
            "writer.on(\"drain\", () => reader.resume());",
            "reader.on(\"end\", () => writer.end());",
        ],
        frames: [
            { l: 5, t: [["L5", "file: 5 chunks; buffer limit: 2 chunks", "start"]], p: ["Start", "is-cmp"] },
            { l: [8, 7], t: [["L8", "writer.write(chunk 1) → true", "room left"], ["L9", "!ok", "false"]], p: ["Read", "is-act"] },
            { l: 8, t: [["L8", "writer.write(chunk 2) → false", "buffer full"], ["L8", "in the buffer: 2 of 2", "limit"]], p: ["Buffer full", "is-cmp"] },
            { l: 9, t: [["L9", "!ok", "true"], ["L9", "reader.pause()", "reader stops"]], p: ["Backpressure", "is-out"] },
            { l: { 9: "is-cmp" }, t: [["L8", "writer: chunk 1 is on disk; buffer: 1 of 2", "draining"], ["L9", "the reader stays paused", "waiting"]], p: ["Paused", "is-out"] },
            { l: 11, t: [["L11", "buffer: 0 → the writer emits drain", "event"], ["L11", "reader.resume()", "reads again"]], p: ["Drain", "is-done"] },
            { l: [8, 9], t: [["L8", "write(chunk 3) → true; write(chunk 4) → false", "full again"], ["L9", "reader.pause()", "same cycle"]], p: ["Backpressure", "is-out"] },
            { l: [11, 8], t: [["L11", "drain → reader.resume()", "room again"], ["L8", "writer.write(chunk 5) → true", "last chunk"]], p: ["Read", "is-act"] },
            { l: 12, t: [["L12", "reader ends → writer.end()", "finished"], ["L8", "written: 5 of 5; most in memory: 2", "bounded"]], p: ["Done", "is-done"] },
            { l: { 5: "is-done" }, t: [["L5", "pipeline resolves", "copied"], ["L9", "peak memory: 2 chunks, for any file size", "small"]], p: ["Result", "is-done"] },
        ],
        add: { 9: codeBPanes(["File size", "5 chunks"], ["Peak memory", "+2 chunks"], ["Speed set by", "~the slow writer"]) },
    },
    all: {
        title: "readFile: all at once",
        lines: [
            "import { readFile, writeFile } from \"node:fs/promises\";",
            "// read everything first: memory grows with the file",
            "const data = await readFile(\"app.log\");",
            "// only then start writing",
            "await writeFile(\"copy.log\", data);",
            "console.log(\"copied\", data.length, \"bytes\");",
        ],
        frames: [
            { l: { 3: "is-cmp" }, t: [["L3", "file: 5 chunks; in memory: 0", "start"]], p: ["Start", "is-cmp"] },
            { l: 3, t: [["L3", "in memory: 1 chunk; written: 0", "reading"], ["L3", "readFile resolved → not yet", "awaiting"]], p: ["Reading", "is-act"] },
            { l: 3, t: [["L3", "in memory: 3 chunks; written: 0", "reading"]], p: ["Reading", "is-act"] },
            { l: { 3: "is-done" }, t: [["L3", "readFile resolves; data = 5 chunks", "all in memory"]], p: ["Read done", "is-done"] },
            { l: { 3: "is-out" }, t: [["L3", "a 5 GB file → 5 GB in memory at once", "can crash"]], p: ["Too full", "is-out"] },
            { l: 5, t: [["L5", "written: 1 of 5; in memory: 5", "writing"]], p: ["Writing", "is-act"] },
            { l: 5, t: [["L5", "written: 3 of 5; in memory: still 5", "writing"]], p: ["Writing", "is-act"] },
            { l: { 5: "is-done" }, t: [["L5", "written: 5 of 5", "done"], ["L5", "data can be freed now", "released"]], p: ["Write done", "is-done"] },
            { l: 6, t: [["L6", "prints: copied, then the size", "printed"], ["L3", "peak memory: 5 chunks = the whole file", "grows with size"]], p: ["Result", "is-done"] },
        ],
        add: { 8: codeBPanes(["File size", "5 chunks"], ["Peak memory", "!5 chunks"], ["Good for", "+small files"]) },
    },
} };

CODE["float-sum"] = {
    title: "0.1 + 0.2",
    lines: [
        "console.log(0.1 + 0.2);   // 0.30000000000000004",
        "console.log(0.1 + 0.2 === 0.3);   // false",
        "// Fix 1: round when you display the number",
        "console.log(Math.round((0.1 + 0.2) * 100) / 100);   // 0.3",
        "console.log((0.1 + 0.2).toFixed(2));   // 0.30",
        "// Fix 2: keep money in whole cents",
        "const cents = 10 + 20;   // 30",
        "console.log(cents === 30);   // true",
        "console.log((cents / 100).toFixed(2));   // 0.30",
    ],
    frames: [
        { l: 2, t: [["L2", "0.1 + 0.2 === 0.3", "false"]], p: ["The puzzle", "is-act"] },
        { l: { 2: "is-cmp" }, t: [["L2", "0.5 = 1/2, 0.25 = 1/4", "exact"], ["L2", "0.1 in binary = 0.000110011… repeats", "not exact"]], p: ["Binary", "is-cmp"] },
        { l: 2, t: [["L2", "0.1 is stored as 0.1000000000000000055…", "a bit above"]], p: ["Store 0.1", "is-act"] },
        { l: 2, t: [["L2", "0.2 is stored as 0.2000000000000000111…", "a bit above"]], p: ["Store 0.2", "is-act"] },
        { l: [1, 2], t: [["L1", "sum of the stored values = 0.3000000000000000166…", "no slot"], ["L1", "nearest slot = 0.3000000000000000444…", "rounded up"]], p: ["Add", "is-act"] },
        { l: 2, t: [["L2", "0.3 is stored as 0.2999999999999999889…", "a bit below"]], p: ["Store 0.3", "is-act"] },
        { l: { 2: "is-out", 1: "is-cmp" }, t: [["L2", "0.3000000000000000444… === 0.2999999999999999889…", "false"], ["L1", "prints 0.30000000000000004", "one slot apart"]], p: ["Not equal", "is-out"] },
        { l: [4, 5], t: [["L4", "(0.1 + 0.2) * 100 → 30.000000000000004", "still off"], ["L4", "Math.round(…) → 30; 30 / 100 → 0.3", "clean"], ["L5", "toFixed(2) → \"0.30\" (a string)", "for display"]], p: ["Fix 1", "is-done"] },
        { l: [7, 8, 9], t: [["L7", "10 + 20 → 30", "exact"], ["L8", "30 === 30", "true"], ["L9", "(30 / 100).toFixed(2) → \"0.30\"", "for display"]], p: ["Fix 2", "is-done"] },
        { l: { 2: "is-out", 4: "is-done", 8: "is-done" }, t: [["L2", "compare decimals with ===", "never"], ["L4", "round for display; L7: money in cents", "do"]], p: ["Result", "is-done"] },
    ],
};

CODE["case-book-search"] = {
    title: "createSearch: run and type",
    lines: [
        "async function run(query) {",
        "  if (cache.has(query)) return show(query, cache.get(query));",
        "  controller = new AbortController();",
        "  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(limit)]);",
        "  try {",
        "    const res = await fetchFn(url, { signal });",
        "    if (!res.ok) throw new Error(`Request failed with ${res.status}`);",
        "    const books = await res.json();",
        "    cache.set(query, books);   // only good answers are saved",
        "    show(query, books);",
        "  } catch (err) {",
        "    if (err.name === \"AbortError\") return;   // we cancelled it ourselves",
        "    show(query, err.name === \"TimeoutError\" ? \"too slow, try again\" : err.message);",
        "  }",
        "}",
        "function type(text) {",
        "  clearTimeout(timer);",
        "  controller?.abort();   // the old answer is not wanted",
        "  if (!text.trim()) return show(\"\", []);",
        "  timer = setTimeout(() => run(text), wait);",
        "}",
    ],
    frames: [
        { l: [20, 17, 18], t: [["L19", "!\"du\".trim()", "false"], ["L20", "timer set: run(\"du\") after wait = 20 ms", "waiting"]], p: ["type(\"du\")", "is-act"] },
        { l: [6, 2, 3], t: [["L2", "cache.has(\"du\")", "false"], ["L6", "fetchFn for du → pending", "request 1"]], p: ["run(\"du\")", "is-act"] },
        { l: [18, 17, 20], t: [["L18", "controller.abort() → du is stopped", "aborted"], ["L12", "err.name === \"AbortError\"", "true"], ["L20", "new timer: run(\"dune\") after 20 ms", "waiting"]], p: ["type(\"dune\")", "is-out"] },
        { l: [6, 2, 3], t: [["L2", "cache.has(\"dune\")", "false"], ["L6", "fetchFn for dune → pending", "request 2"]], p: ["run(\"dune\")", "is-act"] },
        { l: { 7: "is-out", 9: "is-act", 10: "is-act" }, t: [["L7", "res.status → 200; !res.ok", "false"], ["L9", "cache.set(\"dune\", [\"dune book\"])", "saved"], ["L10", "show(\"dune\", [\"dune book\"])", "on screen"]], p: ["200 OK", "is-done"] },
        { l: [20, 17, 18], t: [["L18", "controller.abort() → nothing is running", "no effect"], ["L20", "timer set: run(\"dune\") again", "waiting"]], p: ["type(\"dune\")", "is-act"] },
        { l: { 2: "is-done" }, t: [["L2", "cache.has(\"dune\")", "true"], ["L2", "show(\"dune\", cache.get(\"dune\")); requests so far: 2", "no request"]], p: ["From cache", "is-done"] },
        { l: { 7: "is-out", 13: "is-act" }, t: [["L7", "res.status → 500; !res.ok", "true"], ["L9", "skipped: the cache keeps only dune", "unchanged"], ["L13", "show(\"bad\", \"Request failed with 500\")", "message"]], p: ["500", "is-out"] },
        { l: [6, 4], t: [["L4", "AbortSignal.timeout(limit), limit = 100 ms", "time limit"], ["L6", "fetchFn for slow → pending, needs 500 ms", "request 4"]], p: ["run(\"slow\")", "is-act"] },
        { l: { 12: "is-out", 13: "is-act" }, t: [["L12", "err.name === \"AbortError\"", "false"], ["L13", "err.name === \"TimeoutError\"", "true"], ["L13", "show(\"slow\", \"too slow, try again\")", "message"]], p: ["Timeout", "is-out"] },
        { l: [19, 17, 18], t: [["L17", "clearTimeout(timer); controller.abort()", "all stopped"], ["L19", "!\"   \".trim()", "true"], ["L19", "show(\"\", [])", "list emptied"]], p: ["Cleared", "is-cmp"] },
        { l: { 2: "is-done", 9: "is-done", 18: "is-done" }, t: [["L18", "each key cancels the old work", "abort"], ["L9", "cache holds: dune", "good answers only"], ["L6", "requests sent: 4 (du, dune, bad, slow)", "total"]], p: ["Result", "is-done"] },
    ],
};

CODE["async-await"] = {
    title: "await pauses load()",
    lines: [
        "async function load() {",
        "  console.log('A');",
        "  const r = await fetchUser();",
        "  console.log('C', r);",
        "  return r;",
        "}",
        "",
        "load();",
        "console.log('B');",
    ],
    frames: [
        { t: [["L8", "load() is called", "runs at once"]], p: ["Call", "is-act"] },
        { t: [["L2", "console.log('A')", "prints A"]], p: ["Sync part", "is-act"] },
        { t: [["L3", "fetchUser() → pending promise", "request sent"]], p: ["Operand", "is-act"] },
        { t: [["L3", "await: load() is suspended", "frame leaves the stack"], ["L8", "load() → pending promise", "returned"]], p: ["Suspend", "is-cmp"] },
        { t: [["L9", "console.log('B')", "prints B"], ["L4", "C comes later", "not yet"]], p: ["Caller goes on", "is-act"] },
        { t: [["L3", "fetchUser() settles", "fulfilled"], ["L3", "rest of load() → microtask queue", "queued"]], p: ["Queued", "is-cmp"] },
        { t: [["L3", "stack empty → microtask runs; r = the user", "resumed"], ["L4", "console.log('C', r)", "prints C"]], p: ["Resume", "is-act"] },
        { t: [["L5", "return r → load()'s promise", "fulfilled with r"]], p: ["Return", "is-done"] },
        { t: [["L2", "serial: 300 ms + 300 ms", "600 ms"], ["L6", "Promise.all: both start at 0 ms", "300 ms"]], p: ["Result", "is-done"] },
    ],
    add: {
        8: timelineHTML(640, [
            { label: "serial", marks: [{ at: 0, width: 0.5, label: "a: slow()", state: "n-out" }, { at: 0.5, width: 0.5, label: "b: slow()", state: "n-out" }] },
            { label: "parallel a", marks: [{ at: 0, width: 0.5, label: "slow()", state: "n-done" }] },
            { label: "parallel b", marks: [{ at: 0, width: 0.5, label: "slow()", state: "n-done" }] },
        ], [{ at: 0, label: "0" }, { at: 0.5, label: "300ms" }, { at: 1, label: "600ms" }]),
    },
    notes: { 8: "<b>Conclusion.</b> <code>await</code> pauses only its own function, and the rest of the program keeps running. One costly habit: two independent awaits run one after the other and take 600 ms. Start both promises first and await them together with <code>Promise.all</code>. That takes 300 ms." },
};

CODE["generator"] = {
    title: "a function you can pause",
    lines: [
        "function* ids() {",
        "  let n = 1;",
        "  while (true) {",
        "    yield n++;",
        "  }",
        "}",
        "",
        "const it = ids();",
        "it.next();  // { value: 1, done: false }",
        "it.next();  // { value: 2, done: false }",
    ],
    frames: [
        { t: [["L8", "ids() → an iterator; body lines run: 0", "not started"]], p: ["Create", "is-cmp"] },
        { t: [["L9", "first it.next() starts the body", "running"], ["L2", "n = 1", "set"]], p: ["next()", "is-act"] },
        { t: [["L4", "yield n++ → hands out 1; n = 2", "paused"], ["L9", "it.next() → { value: 1, done: false }", "returned"]], p: ["Yield", "is-cmp"] },
        { t: [["L10", "second it.next() resumes at line 4", "running"], ["L3", "while (true) → next round", "true"]], p: ["next()", "is-act"] },
        { t: [["L4", "yield n++ → hands out 2; n = 3", "paused"], ["L10", "it.next() → { value: 2, done: false }", "returned"]], p: ["Yield", "is-cmp"] },
        { t: [["L2", "id > 3 with id = 4", "true"], ["L2", "break → it.return() is called", "cleanup runs"]], p: ["for...of", "is-done"] },
        { t: [["L3", "n-- <= 0 with n = 3, 2, 1", "false"], ["L4", "yield 1, 2, 3", "passed on"], ["L3", "fourth value: n = 0 → return", "true"]], p: ["Compose", "is-done"] },
        { t: [["L1", "for await: one chunk per round", "pulled"], ["L2", "process(chunk); chunks in memory: 1", "bounded"]], p: ["Result", "is-done"] },
    ],
    add: {
        6: codeBPanes(["ids() makes", "+1", "+2", "+3", "!4: take stops here"], ["take(3) passes on", "+1", "+2", "+3"], ["Spread result", "+[1, 2, 3]"]),
        7: codeBPanes(["response.body", "+chunk 1: processed", "*chunk 2: in process(chunk)", "chunk 3: not read yet"], ["In memory now", "~1 chunk"]),
    },
    notes: { 7: "<b>Conclusion.</b> A generator is a function you can pause: it makes one value for each <code>next()</code> and keeps its place. <code>async function*</code> with <code>for await…of</code> is the same idea over asynchronous sources. You can read an HTTP response or page through an API one piece at a time, without holding it all in memory." },
};

CODE["typed-array-views"] = {
    title: "one buffer, several views",
    lines: [
        "const buf = new ArrayBuffer(4);",
        "const u8 = new Uint8Array(buf);",
        "u8[0] = 255;",
        "u8[1] = 256;   // wraps to 0",
        "console.log(new Int8Array(buf)[0]);   // -1",
        "const u16 = new Uint16Array(buf);",
        "console.log(u16[0]);   // 255",
        "u16[1] = 513;",
        "console.log(u8[2], u8[3]);   // 1 2",
        "console.log(new DataView(buf).getUint16(2));   // 258",
    ],
    frames: [
        { l: 1, t: [["L1", "buf.byteLength → 4", "4 zero bytes"]], p: ["Allocate", "is-act"] },
        { l: 2, t: [["L2", "u8.length → 4", "1 byte each"], ["L2", "bytes copied → 0", "a view"]], p: ["View", "is-act"] },
        { l: 3, t: [["L3", "u8[0] = 255 → byte 0 = 255", "fits"]], p: ["Write", "is-act"] },
        { l: 4, t: [["L4", "256 % 256 → 0", "wraps"], ["L4", "u8[1] → 0", "stored"]], p: ["Wraps", "is-out"] },
        { l: 5, t: [["L5", "byte 0 = 11111111 read as signed", "-1"]], p: ["Read", "is-cmp"] },
        { l: [7, 6], t: [["L6", "u16.length → 2", "2 bytes each"], ["L7", "u16[0] = 255 + 0 × 256", "255"]], p: ["Read", "is-cmp"] },
        { l: 8, t: [["L8", "513 = 1 + 2 × 256", "low byte first"], ["L8", "byte 2 = 1, byte 3 = 2", "written"]], p: ["Write", "is-act"] },
        { l: 9, t: [["L9", "u8[2] → 1, u8[3] → 2", "shared memory"]], p: ["Read", "is-cmp"] },
        { l: 10, t: [["L10", "high byte first: 1 × 256 + 2", "258"]], p: ["Read", "is-cmp"] },
        { l: { 1: "is-done", 2: "is-done", 6: "is-done" }, t: [["L1", "bytes: 255, 0, 1, 2", "one block"], ["L6", "u8: 255, 0, 1, 2; u16: 255, 513", "two readings"]], p: ["Result", "is-done"] },
    ],
};

/* ==== pack: code-c ==== */

/* code-c: CODE entries (listing + line, trace and pill of every frame) for question animations */

/* ---- A. widgets that drew only a picture ---- */

CODE["q-13-runs-once"] = {
    title: "one shared module",
    lines: [
        "// db.js",
        "console.log(\"db.js runs\");",
        "export const pool = { id: 1, queries: 0 };",
        "// a.js",
        "import { pool } from \"./db.js\";",
        "export const fromA = () => ++pool.queries;",
        "// b.js",
        "import { pool } from \"./db.js\";",
        "export const fromB = () => pool.queries;",
        "// main.js",
        "import { fromA } from \"./a.js\";",
        "import { fromB } from \"./b.js\";",
        "console.log(fromA(), fromB());   // 1 1",
    ],
    frames: [
        { l: { 3: "is-cmp", 5: "is-cmp", 8: "is-cmp" }, t: [["L5", "a.js imports ./db.js", "importer 1"], ["L8", "b.js imports ./db.js", "importer 2"]], p: ["Start", "is-cmp"] },
        { l: [11, 12], t: [["L11", "main.js → ./a.js", "follow"], ["L12", "main.js → ./b.js", "follow"]], p: ["Load imports", "is-act"] },
        { l: [5, 8], t: [["L5", "a.js → ./db.js", "record 1"], ["L8", "b.js → ./db.js: same file", "same record"]], p: ["Link", "is-cmp"] },
        { l: [2, 3], t: [["L2", "db.js body runs: prints db.js runs", "1 time"], ["L3", "pool = { id: 1, queries: 0 }", "pool #1"]], p: ["Run db.js", "is-act"] },
        { l: [6, 5], t: [["L5", "pool in a.js → pool #1", "linked"], ["L6", "fromA is defined", "a.js done"]], p: ["Run a.js", "is-act"] },
        { l: { 9: "is-act", 8: "is-cmp", 2: "is-out" }, t: [["L8", "db.js already evaluated → run again?", "false"], ["L8", "pool in b.js → pool #1", "same pool"]], p: ["Run b.js", "is-act"] },
        { l: 13, t: [["L13", "main.js body starts", "runs last"], ["L2", "db.js has run", "1 time"]], p: ["Run main.js", "is-act"] },
        { l: [6, 13], t: [["L13", "fromA() → ++pool.queries → 0 + 1", "1"], ["L3", "pool = { id: 1, queries: 1 }", "changed"]], p: ["State changes", "is-act"] },
        { l: [9, 13], t: [["L13", "fromB() → pool.queries", "1"], ["L9", "b.js reads the pool that a.js changed", "shared"]], p: ["Seen by b.js", "is-cmp"] },
        { l: { 2: "is-done", 3: "is-done", 13: "is-done" }, t: [["L2", "db.js runs printed", "once"], ["L13", "fromA(), fromB() → 1 1", "one instance"]], p: ["Runs once", "is-done"] },
    ],
};

CODE["q-14-delegate-rows"] = {
    title: "delegate to the parent",
    lines: [
        "// First try: one listener per existing row",
        "document.querySelectorAll(\"#rows li\").forEach((row) => {",
        "  row.addEventListener(\"click\", removeRow);",
        "});",
        "// Fix: one listener on the parent",
        "document.querySelector(\"#rows\").addEventListener(\"click\", (event) => {",
        "  const button = event.target.closest(\"button[data-action='delete']\");",
        "  if (!button) return;",
        "  button.closest(\"li\").remove();",
        "});",
    ],
    frames: [
        { l: { 2: "is-cmp" }, t: [["L2", "querySelectorAll(\"#rows li\") → Row 1, Row 2", "2 rows"]], p: ["Start", "is-cmp"] },
        { l: [3, 2], t: [["L2", "rows that exist now → 2", "loop runs twice"], ["L3", "row.addEventListener(\"click\", …)", "2 listeners"]], p: ["Listener per row", "is-act"] },
        { l: { 2: "is-out", 3: "is-out" }, t: [["L2", "the loop has ended; Row 3 is added later", "not visited"], ["L3", "listeners on Row 3 → 0", "none"]], p: ["Row 3 added", "is-out"] },
        { l: { 3: "is-out" }, t: [["L3", "click on Row 3 → listeners found: 0", "nothing runs", "is-false"]], p: ["Bug", "is-out"] },
        { l: 6, t: [["L6", "#rows.addEventListener(\"click\", …)", "1 listener"], ["L3", "row listeners → removed", "0 left"]], p: ["One listener", "is-act"] },
        { l: { 6: "is-cmp" }, t: [["L6", "click on the delete button of Row 3", "event starts"], ["L7", "event.target → that button", "the origin"]], p: ["Click", "is-cmp"] },
        { l: 6, t: [["L6", "click bubbles: button → li → #rows", "listener runs"]], p: ["Bubble up", "is-act"] },
        { l: { 7: "is-act", 8: "is-out" }, t: [["L7", "event.target.closest(\"button[…]\") → button of Row 3", "found"], ["L8", "!button", "false"]], p: ["Find the button", "is-act"] },
        { l: 9, t: [["L9", "button.closest(\"li\") → Row 3", "the row"], ["L9", "Row 3.remove()", "removed"]], p: ["Remove row", "is-act"] },
        { l: { 6: "is-done", 9: "is-done" }, t: [["L6", "listeners on the page → 1", "old and new rows"]], p: ["Delegated", "is-done"] },
    ],
};

CODE["q-18-own-stack"] = {
    title: "depthOf with a stack",
    lines: [
        "function depthOf(root) {",
        "  let deepest = 0;",
        "  const stack = [[root, 1]];",
        "  while (stack.length) {",
        "    const [node, depth] = stack.pop();",
        "    deepest = Math.max(deepest, depth);",
        "    for (const child of node.children ?? []) stack.push([child, depth + 1]);",
        "  }",
        "  return deepest;",
        "}",
    ],
    frames: [
        { l: [2, 1], t: [["L1", "root = A; chain A → B → C → D", "4 levels"], ["L2", "deepest = 0", "set"]], p: ["Start", "is-cmp"] },
        { l: 3, t: [["L3", "stack = [[A, 1]]", "1 entry"]], p: ["Push root", "is-act"] },
        { l: [5, 6, 4], t: [["L4", "stack.length → 1", "true"], ["L5", "stack.pop() → [A, 1]", "node A"], ["L6", "Math.max(0, 1)", "deepest = 1"]], p: ["Pop A", "is-act"] },
        { l: 7, t: [["L7", "A.children → [B]", "1 child"], ["L7", "stack.push([B, 1 + 1])", "[[B, 2]]"]], p: ["Push child", "is-cmp"] },
        { l: [5, 6, 4], t: [["L4", "stack.length → 1", "true"], ["L5", "stack.pop() → [B, 2]", "node B"], ["L6", "Math.max(1, 2)", "deepest = 2"]], p: ["Pop B", "is-act"] },
        { l: 7, t: [["L7", "B.children → [C]", "1 child"], ["L7", "stack.push([C, 2 + 1])", "[[C, 3]]"]], p: ["Push child", "is-cmp"] },
        { l: [5, 6, 4], t: [["L4", "stack.length → 1", "true"], ["L5", "stack.pop() → [C, 3]", "node C"], ["L6", "Math.max(2, 3)", "deepest = 3"]], p: ["Pop C", "is-act"] },
        { l: 7, t: [["L7", "C.children → [D]", "1 child"], ["L7", "stack.push([D, 3 + 1])", "[[D, 4]]"]], p: ["Push child", "is-cmp"] },
        { l: { 5: "is-act", 6: "is-act", 7: "is-out" }, t: [["L5", "stack.pop() → [D, 4]", "node D"], ["L6", "Math.max(3, 4)", "deepest = 4"], ["L7", "D.children ?? [] → []", "nothing pushed", "is-false"]], p: ["Pop D", "is-act"] },
        { l: { 4: "is-out", 9: "is-done" }, t: [["L4", "stack.length → 0", "false"], ["L9", "return deepest → 4 (real tree: 200001)", "returned"]], p: ["Loop ends", "is-done"] },
        { l: { 3: "is-done", 9: "is-done" }, t: [["L3", "pending work lives in an array on the heap", "no recursion"], ["L9", "depthOf(tree) → 200001", "no stack overflow"]], p: ["Own stack", "is-done"] },
    ],
};

CODE["q-21-deep-freeze"] = {
    title: "deepFreeze",
    lines: [
        "function deepFreeze(value) {",
        "  if (value === null || typeof value !== \"object\" || Object.isFrozen(value)) return value;",
        "  Object.freeze(value);",
        "  Object.values(value).forEach(deepFreeze);",
        "  return value;",
        "}",
        "const config = deepFreeze({ db: { host: \"localhost\" } });",
        "try {",
        "  config.db.host = \"evil\";",
        "} catch (err) {",
        "  console.log(err.name, config.db.host);   // TypeError localhost",
        "}",
    ],
    frames: [
        { l: { 7: "is-cmp" }, t: [["L7", "{ db: { host: \"localhost\" } }", "2 objects, 1 string"]], p: ["Start", "is-cmp"] },
        { l: { 1: "is-cmp", 2: "is-out" }, t: [["L2", "typeof config !== \"object\"", "false"], ["L2", "Object.isFrozen(config)", "false"]], p: ["Check config", "is-act"] },
        { l: 3, t: [["L3", "Object.freeze(config)", "frozen"], ["L3", "Object.isFrozen(config.db)", "false"]], p: ["Freeze config", "is-act"] },
        { l: [4, 1], t: [["L4", "Object.values(config) → [db]", "1 value"], ["L1", "deepFreeze(db)", "recursive call"]], p: ["Visit children", "is-cmp"] },
        { l: 3, t: [["L2", "Object.isFrozen(db)", "false"], ["L3", "Object.freeze(db)", "frozen"]], p: ["Freeze db", "is-act"] },
        { l: [2, 4], t: [["L4", "Object.values(db) → [\"localhost\"]", "1 value"], ["L2", "typeof \"localhost\" !== \"object\"", "true"]], p: ["Skip the string", "is-cmp"] },
        { l: { 5: "is-done", 7: "is-done" }, t: [["L5", "Object.isFrozen(config) → true; Object.isFrozen(config.db) → true", "all frozen"], ["L2", "a second visit: Object.isFrozen(value)", "true"]], p: ["All frozen", "is-done"] },
        { l: 9, t: [["L9", "config.db.host = \"evil\"", "write to frozen db"]], p: ["Try to write", "is-act"] },
        { l: { 9: "is-out", 11: "is-act" }, t: [["L9", "the write throws (strict code)", "TypeError", "is-false"], ["L11", "err.name, config.db.host", "TypeError localhost"]], p: ["Rejected", "is-out"] },
        { l: { 3: "is-done", 4: "is-done" }, t: [["L3", "freeze this level", "shallow"], ["L4", "then every level below", "deep, costs time"]], p: ["Every level", "is-done"] },
    ],
};

CODE["q-28-tree-walk"] = {
    title: "inOrder generator",
    lines: [
        "function* inOrder(node) {",
        "  if (!node) return;",
        "  yield* inOrder(node.left);",
        "  yield node.value;",
        "  yield* inOrder(node.right);",
        "}",
        "console.log([...inOrder(tree)]);                 // [ 1, 2, 4, 5, 8 ]",
        "console.log(inOrder(tree).find((v) => v > 2));   // 4",
    ],
    frames: [
        { l: [7, 1], t: [["L7", "[...inOrder(tree)]: root is 5", "pull all values"], ["L1", "rule: left, this node, right", "L3, L4, L5"]], p: ["Start", "is-cmp"] },
        { l: 3, t: [["L3", "node 5: yield* inOrder(node.left) → node 2", "5 waits"]], p: ["Delegate left", "is-act"] },
        { l: 3, t: [["L3", "node 2: yield* inOrder(node.left) → node 1", "5 and 2 wait"]], p: ["Delegate left", "is-act"] },
        { l: { 4: "is-act", 2: "is-cmp" }, t: [["L2", "node 1: left is missing → !node", "true"], ["L4", "node 1: yield node.value", "1"], ["L2", "node 1: right is missing → !node", "true"]], p: ["Yield 1", "is-done"] },
        { l: 4, t: [["L3", "node 2: left side finished", "resume"], ["L4", "node 2: yield node.value", "2"]], p: ["Yield 2", "is-done"] },
        { l: [5, 4], t: [["L5", "node 2: yield* inOrder(node.right) → node 4", "delegate"], ["L4", "node 4: yield node.value", "4"]], p: ["Yield 4", "is-done"] },
        { l: 4, t: [["L3", "node 5: left side finished", "resume"], ["L4", "node 5: yield node.value", "5"]], p: ["Yield 5", "is-done"] },
        { l: [5, 4], t: [["L5", "node 5: yield* inOrder(node.right) → node 8", "delegate"], ["L4", "node 8: yield node.value", "8"]], p: ["Yield 8", "is-done"] },
        { l: { 7: "is-done" }, t: [["L7", "[...inOrder(tree)]", "[ 1, 2, 4, 5, 8 ]"]], p: ["All values", "is-done"] },
        { l: [8, 4], t: [["L8", "v > 2 → 1 > 2", "false"], ["L8", "v > 2 → 2 > 2", "false"], ["L8", "v > 2 → 4 > 2", "true"]], p: ["find stops at 4", "is-act"] },
        { l: { 3: "is-done", 4: "is-done", 5: "is-done", 8: "is-done" }, t: [["L8", "values produced for find → 1, 2, 4", "5 and 8 never made"]], p: ["Lazy walk", "is-done"] },
    ],
};

CODE["q-29-tenths-sum"] = {
    title: "floats vs whole cents",
    lines: [
        "const tenths = Array(10).fill(0.1);",
        "// floats: every addition rounds a little",
        "const floatSum = tenths.reduce((a, b) => a + b, 0);",
        "console.log(floatSum);       // 0.9999999999999999",
        "// whole cents: every addition is exact",
        "const cents = tenths.reduce((sum, n) => sum + Math.round(n * 100), 0);",
        "console.log(cents / 100);    // 1",
    ],
    frames: [
        { l: 1, t: [["L1", "Array(10).fill(0.1)", "ten times 0.1"], ["L6", "Math.round(0.1 * 100)", "10 cents"]], p: ["Start", "is-cmp"] },
        { l: [3, 6], t: [["L3", "a + b → 0 + 0.1", "0.1"], ["L6", "sum + 10 → 0 + 10", "10"]], p: ["Add 1 of 10", "is-act"] },
        { l: [3, 6], t: [["L3", "a + b → 0.1 + 0.1", "0.2"], ["L6", "sum + 10 → 10 + 10", "20"]], p: ["Add 2 of 10", "is-act"] },
        { l: { 3: "is-out", 6: "is-cmp" }, t: [["L3", "a + b → 0.2 + 0.1", "0.30000000000000004", "is-false"], ["L6", "sum + 10 → 20 + 10", "30"]], p: ["Error shows", "is-out"] },
        { l: [3, 6], t: [["L3", "a + b → 0.4 + 0.1", "0.5"], ["L6", "sum + 10 → 40 + 10", "50"]], p: ["Add 5 of 10", "is-act"] },
        { l: [3, 6], t: [["L3", "a + b → 0.6 + 0.1", "0.7"], ["L6", "sum + 10 → 60 + 10", "70"]], p: ["Add 7 of 10", "is-act"] },
        { l: { 3: "is-out", 6: "is-cmp" }, t: [["L3", "a + b → 0.7 + 0.1", "0.7999999999999999", "is-false"], ["L6", "sum + 10 → 70 + 10", "80"]], p: ["Too small", "is-out"] },
        { l: { 4: "is-out", 3: "is-cmp" }, t: [["L3", "a + b → 0.8999999999999999 + 0.1", "0.9999999999999999", "is-false"], ["L4", "floatSum === 1", "false"]], p: ["Not 1", "is-out"] },
        { l: [7, 6], t: [["L6", "cents → 90 + 10", "100"], ["L7", "cents / 100 → 100 / 100", "1"]], p: ["Exactly 1", "is-done"] },
        { l: { 4: "is-out", 7: "is-done" }, t: [["L4", "sum of floats", "0.9999999999999999", "is-false"], ["L7", "sum of whole cents / 100", "1"]], p: ["Whole units", "is-done"] },
    ],
};

CODE["q-34-promise-all"] = {
    title: "your own Promise.all",
    lines: [
        "function all(promises) {",
        "  return new Promise((resolve, reject) => {",
        "    const list = [...promises];",
        "    const results = Array(list.length);",
        "    let open = list.length;",
        "    if (open === 0) return resolve(results);",
        "    list.forEach((p, i) => {",
        "      Promise.resolve(p).then((value) => {",
        "        results[i] = value;",
        "        if (--open === 0) resolve(results);",
        "      }, reject);",
        "    });",
        "  });",
        "}",
    ],
    frames: [
        { l: [4, 5, 3], t: [["L3", "list → [later(\"slow\", 20), \"plain\", later(\"fast\", 1)]", "3 inputs"], ["L4", "Array(3)", "3 empty slots"], ["L5", "open = list.length", "3"]], p: ["Start", "is-cmp"] },
        { l: { 6: "is-out", 7: "is-cmp", 8: "is-act" }, t: [["L6", "open === 0 → 3 === 0", "false"], ["L8", "Promise.resolve(\"plain\")", "a promise, so .then works"]], p: ["Wrap each input", "is-act"] },
        { l: { 9: "is-act", 10: "is-out" }, t: [["L9", "results[1] = \"plain\"", "slot 1"], ["L10", "--open === 0 → 2 === 0", "false"]], p: ["plain arrives", "is-act"] },
        { l: { 9: "is-act", 10: "is-out" }, t: [["L9", "results[2] = \"fast\" (after 1 ms)", "slot 2"], ["L10", "--open === 0 → 1 === 0", "false"]], p: ["fast arrives", "is-act"] },
        { l: { 9: "is-act", 10: "is-cmp" }, t: [["L9", "results[0] = \"slow\" (after 20 ms)", "slot 0"], ["L10", "--open === 0 → 0 === 0", "true"]], p: ["slow arrives", "is-act"] },
        { l: { 10: "is-done" }, t: [["L10", "resolve(results)", "[ 'slow', 'plain', 'fast' ]"], ["L9", "order of the slots", "input order"]], p: ["Resolved", "is-done"] },
        { l: 6, t: [["L5", "all([]): open = 0", "nothing to wait for"], ["L6", "open === 0 → 0 === 0", "true"], ["L6", "resolve(results)", "[]"]], p: ["Empty list", "is-cmp"] },
        { l: [7, 5], t: [["L5", "all([later(1, 5), Promise.reject(new Error(\"no\"))])", "open = 2"], ["L7", "forEach adds .then to both inputs", "2 waiting"]], p: ["New call", "is-act"] },
        { l: { 11: "is-out" }, t: [["L11", "input 1 is rejected → reject(Error: no)", "rejected", "is-false"], ["L10", "open is still 2: later(1, 5) is not awaited", "no waiting"]], p: ["Rejected", "is-out"] },
        { l: { 6: "is-done", 9: "is-done", 10: "is-done", 11: "is-done" }, t: [["L9", "store by index", "input order"], ["L10", "count what is open", "resolve at 0"], ["L11", "first error", "reject at once"]], p: ["Four rules", "is-done"] },
    ],
};

CODE["q-36-pool-of-workers"] = {
    title: "mapLimit",
    lines: [
        "async function mapLimit(items, limit, fn) {",
        "  const results = Array(items.length);",
        "  let next = 0;",
        "  const worker = async () => {",
        "    while (next < items.length) {",
        "      const i = next++;",
        "      results[i] = await fn(items[i], i);",
        "    }",
        "  };",
        "  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));",
        "  return results;",
        "}",
    ],
    frames: [
        { l: [10, 3], t: [["L3", "next = 0; items = [1, 2, 3, 4, 5]", "one counter"], ["L10", "Math.min(limit, items.length) → Math.min(2, 5)", "2 workers"]], p: ["Start", "is-cmp"] },
        { l: [6, 7, 5], t: [["L5", "A: next < items.length → 0 < 5", "true"], ["L6", "A: i = next++", "i = 0, next = 1"], ["L7", "A: await fn(1, 0)", "A pauses"]], p: ["A takes index 0", "is-act"] },
        { l: [6, 7, 5], t: [["L5", "B: next < items.length → 1 < 5", "true"], ["L6", "B: i = next++", "i = 1, next = 2"], ["L7", "B: await fn(2, 1); running = 2", "peak = 2"]], p: ["B takes index 1", "is-act"] },
        { l: 7, t: [["L7", "A: fn(1, 0) → 10 after about 5 ms", "results[0] = 10"]], p: ["A stores 10", "is-done"] },
        { l: [6, 5], t: [["L5", "A: next < items.length → 2 < 5", "true"], ["L6", "A: i = next++", "i = 2, next = 3"]], p: ["A takes index 2", "is-act"] },
        { l: [7, 6], t: [["L7", "B: results[1] = 20", "stored"], ["L5", "B: next < items.length → 3 < 5", "true"], ["L6", "B: i = next++", "i = 3, next = 4"]], p: ["B takes index 3", "is-act"] },
        { l: [7, 6], t: [["L7", "A: results[2] = 30", "stored"], ["L5", "A: next < items.length → 4 < 5", "true"], ["L6", "A: i = next++", "i = 4, next = 5"]], p: ["A takes index 4", "is-act"] },
        { l: { 7: "is-act", 5: "is-out" }, t: [["L7", "B: results[3] = 40", "stored"], ["L5", "B: next < items.length → 5 < 5", "false"]], p: ["B stops", "is-out"] },
        { l: { 7: "is-act", 5: "is-out", 11: "is-done" }, t: [["L7", "A: results[4] = 50", "stored"], ["L5", "A: next < items.length → 5 < 5", "false"], ["L11", "return results", "[ 10, 20, 30, 40, 50 ]"]], p: ["All done", "is-done"] },
        { l: { 10: "is-done", 11: "is-done" }, t: [["L10", "workers started → 2", "limit = 2"], ["L7", "most jobs running at once", "peak: 2"]], p: ["At most limit", "is-done"] },
    ],
};

CODE["q-37-request-ids"] = {
    title: "ids match the replies",
    lines: [
        "class Client {",
        "  #pending = new Map();",
        "  #nextId = 1;",
        "  constructor(port) {",
        "    this.port = port;",
        "    port.onmessage = ({ data }) => {",
        "      this.#pending.get(data.id)(data.result);",
        "      this.#pending.delete(data.id);",
        "    };",
        "  }",
        "  call(value) {",
        "    const id = this.#nextId++;",
        "    return new Promise((resolve) => {",
        "      this.#pending.set(id, resolve);",
        "      this.port.postMessage({ id, value });",
        "    });",
        "  }",
        "}",
        "// the other side sends the same id back",
        "port2.onmessage = ({ data }) => port2.postMessage({ id: data.id, result: data.value * 2 });",
    ],
    frames: [
        { l: [2, 3], t: [["L2", "#pending = new Map()", "id → resolve"], ["L3", "#nextId = 1", "first id"]], p: ["Start", "is-cmp"] },
        { l: [12, 14, 11], t: [["L12", "call(1): id = #nextId++", "id = 1"], ["L14", "#pending.set(1, resolve)", "size 1"]], p: ["call(1)", "is-act"] },
        { l: 15, t: [["L15", "postMessage({ id: 1, value: 1 })", "sent"]], p: ["Post request 1", "is-act"] },
        { l: [12, 14, 11], t: [["L12", "call(21): id = #nextId++", "id = 2"], ["L14", "#pending.set(2, resolve)", "size 2"]], p: ["call(21)", "is-act"] },
        { l: 15, t: [["L15", "postMessage({ id: 2, value: 21 })", "sent"], ["L13", "Promise.all waits for both promises", "2 open"]], p: ["Post request 2", "is-act"] },
        { l: 20, t: [["L20", "data = { id: 1, value: 1 }", "received"], ["L20", "result: data.value * 2 → 1 * 2", "{ id: 1, result: 2 }"]], p: ["Other side replies", "is-cmp"] },
        { l: [7, 8, 6], t: [["L7", "#pending.get(1)(2)", "promise 1 → 2"], ["L8", "#pending.delete(1)", "size 1"]], p: ["Resolve id 1", "is-done"] },
        { l: 20, t: [["L20", "data = { id: 2, value: 21 }", "received"], ["L20", "result: data.value * 2 → 21 * 2", "{ id: 2, result: 42 }"]], p: ["Other side replies", "is-cmp"] },
        { l: [7, 8, 6], t: [["L7", "#pending.get(2)(42)", "promise 2 → 42"], ["L8", "#pending.delete(2)", "size 0"], ["L13", "Promise.all([call(1), call(21)])", "[ 2, 42 ]"]], p: ["Resolve id 2", "is-done"] },
        { l: { 12: "is-done", 7: "is-done", 20: "is-done" }, t: [["L12", "every request gets its own id", "1, 2"], ["L20", "the answer carries the same id", "any order works"]], p: ["Matched by id", "is-done"] },
    ],
};

CODE["q-39-two-cache-fixes"] = {
    title: "two cache fixes",
    lines: [
        "// Leak: const cache = new Map(), with user objects as keys",
        "// Fix 1: the entry belongs to an object",
        "const permissions = new WeakMap();",
        "function getPermissions(user) {",
        "  if (!permissions.has(user)) permissions.set(user, [\"read\"]);",
        "  return permissions.get(user);",
        "}",
        "const user = { id: 1 };",
        "console.log(getPermissions(user) === getPermissions(user));   // true",
        "// Fix 2: string keys, so limit the size",
        "const recent = new Map();",
        "function remember(key, value, max = 2) {",
        "  recent.set(key, value);",
        "  if (recent.size > max) recent.delete(recent.keys().next().value);",
        "}",
        "[\"a\", \"b\", \"c\"].forEach((k) => remember(k, 1));",
        "console.log([...recent.keys()]);                              // [ 'b', 'c' ]",
    ],
    frames: [
        { l: { 1: "is-out" }, t: [["L1", "a Map holds its keys strongly", "users never freed", "is-false"]], p: ["The leak", "is-out"] },
        { l: [3, 2], t: [["L3", "permissions = new WeakMap()", "keys held weakly"]], p: ["Fix 1: WeakMap", "is-act"] },
        { l: [5, 6, 9], t: [["L5", "!permissions.has(user)", "true"], ["L5", "permissions.set(user, [\"read\"])", "stored"], ["L6", "return permissions.get(user)", "[ 'read' ]"]], p: ["First call", "is-act"] },
        { l: { 5: "is-out", 6: "is-act", 9: "is-done" }, t: [["L5", "!permissions.has(user)", "false"], ["L6", "return permissions.get(user)", "the same array"], ["L9", "getPermissions(user) === getPermissions(user)", "true"]], p: ["Second call", "is-done"] },
        { l: { 3: "is-done", 8: "is-cmp" }, t: [["L8", "no other reference to the user object", "can be freed"], ["L3", "the WeakMap entry goes with its key", "no leak"]], p: ["Entry released", "is-done"] },
        { l: [11, 12, 10], t: [["L11", "recent = new Map()", "string keys"], ["L12", "max = 2", "size limit"]], p: ["Fix 2: size limit", "is-act"] },
        { l: { 13: "is-act", 14: "is-out", 16: "is-cmp" }, t: [["L13", "recent.set(\"a\", 1)", "size 1"], ["L14", "recent.size > max → 1 > 2", "false"]], p: ["remember(\"a\", 1)", "is-act"] },
        { l: { 13: "is-act", 14: "is-out", 16: "is-cmp" }, t: [["L13", "recent.set(\"b\", 1)", "size 2"], ["L14", "recent.size > max → 2 > 2", "false"]], p: ["remember(\"b\", 1)", "is-act"] },
        { l: { 13: "is-act", 14: "is-cmp", 16: "is-cmp" }, t: [["L13", "recent.set(\"c\", 1)", "size 3"], ["L14", "recent.size > max → 3 > 2", "true"]], p: ["remember(\"c\", 1)", "is-act"] },
        { l: { 14: "is-act", 17: "is-done" }, t: [["L14", "recent.keys().next().value", "'a', the oldest"], ["L14", "recent.delete(\"a\")", "size 2"], ["L17", "[...recent.keys()]", "[ 'b', 'c' ]"]], p: ["Drop the oldest", "is-out"] },
        { l: { 3: "is-done", 14: "is-done" }, t: [["L3", "data tied to an object", "WeakMap"], ["L14", "string keys", "size limit"]], p: ["Entries can leave", "is-done"] },
    ],
};

CODE["q-40-sentinel-scroll"] = {
    title: "sentinel observer",
    lines: [
        "const sentinel = document.querySelector(\"#end-of-list\");",
        "let page = 1;",
        "let loading = false;",
        "const observer = new IntersectionObserver(async ([entry]) => {",
        "  if (!entry.isIntersecting || loading) return;",
        "  loading = true;",
        "  const items = await loadPage(page++);",
        "  renderItems(document.querySelector(\"#list\"), items);",
        "  loading = false;",
        "  observer.unobserve(sentinel);",
        "  if (items.length > 0) observer.observe(sentinel);",
        "}, { rootMargin: \"300px\" });",
        "observer.observe(sentinel);",
    ],
    frames: [
        { l: [13, 12, 1], t: [["L2", "page = 1; loading = false", "set"], ["L12", "rootMargin: \"300px\"", "report 300px early"], ["L13", "observer.observe(sentinel)", "watching"]], p: ["Start", "is-cmp"] },
        { l: [4, 12], t: [["L4", "sentinel is within 300px of the screen", "report"], ["L4", "entry.isIntersecting", "true"]], p: ["Observer reports", "is-act"] },
        { l: { 5: "is-out", 6: "is-act", 7: "is-act" }, t: [["L5", "!entry.isIntersecting || loading → false || false", "false"], ["L6", "loading = true", "guard set"], ["L7", "loadPage(page++) → loadPage(1)", "page = 2"]], p: ["Load page 1", "is-act"] },
        { l: 8, t: [["L7", "items → the items of page 1", "arrived"], ["L8", "renderItems(#list, items)", "sentinel pushed down"]], p: ["Render", "is-done"] },
        { l: [9, 10, 11], t: [["L9", "loading = false", "guard open"], ["L11", "items.length > 0", "true"], ["L11", "observer.observe(sentinel)", "fresh report asked"]], p: ["Observe again", "is-act"] },
        { l: 5, t: [["L5", "entry.isIntersecting", "false"], ["L5", "!entry.isIntersecting || loading → true || false", "true"]], p: ["Return early", "is-out"] },
        { l: [4, 12], t: [["L4", "the user scrolls: sentinel within 300px again", "report"], ["L4", "entry.isIntersecting", "true"]], p: ["Observer reports", "is-act"] },
        { l: [7, 8, 6], t: [["L6", "loading = true", "guard set"], ["L7", "loadPage(page++) → loadPage(2)", "page = 3"], ["L8", "few items: the sentinel stays within the margin", "no change to report"]], p: ["Load page 2", "is-act"] },
        { l: [11, 10, 5], t: [["L9", "loading = false", "guard open"], ["L11", "items.length > 0 → observe again", "true"], ["L5", "fresh report: entry.isIntersecting", "true, load page 3"]], p: ["Fresh report", "is-act"] },
        { l: { 7: "is-cmp", 10: "is-act", 11: "is-out" }, t: [["L7", "loadPage(page++) → loadPage(4) → []", "page = 5"], ["L10", "observer.unobserve(sentinel)", "not watched"], ["L11", "items.length > 0 → 0 > 0", "false"]], p: ["No more items", "is-done"] },
        { l: { 5: "is-done", 11: "is-done", 12: "is-done" }, t: [["L5", "guard with loading", "one load at a time"], ["L11", "observe again after each load", "never stuck"]], p: ["Sentinel pattern", "is-done"] },
    ],
};

CODE["q-41-line-by-line"] = {
    title: "countErrors with readline",
    lines: [
        "async function countErrors(stream) {",
        "  let count = 0;",
        "  for await (const line of readline.createInterface({ input: stream })) {",
        "    if (line.includes(\"ERROR\")) count++;",
        "  }",
        "  return count;",
        "}",
        "const fake = Readable.from([\"INFO ok\\nERR\", \"OR disk\\nERROR net\\n\"]);",
        "console.log(await countErrors(fake));   // 2",
    ],
    frames: [
        { l: [8, 2], t: [["L8", "Readable.from([chunk 1, chunk 2])", "2 chunks"], ["L2", "count = 0", "set"]], p: ["Start", "is-cmp"] },
        { l: { 3: "is-cmp", 8: "is-act" }, t: [["L8", "chunk 1 → \"INFO ok\\nERR\"", "ends mid-word"]], p: ["Chunk 1 arrives", "is-act"] },
        { l: 3, t: [["L3", "line = \"INFO ok\"", "a full line"], ["L3", "readline keeps \"ERR\"", "not finished"]], p: ["One full line", "is-act"] },
        { l: { 4: "is-out" }, t: [["L4", "\"INFO ok\".includes(\"ERROR\")", "false"], ["L4", "count", "stays 0"]], p: ["No match", "is-out"] },
        { l: { 3: "is-cmp", 8: "is-act" }, t: [["L8", "chunk 2 → \"OR disk\\nERROR net\\n\"", "rest of the line"]], p: ["Chunk 2 arrives", "is-act"] },
        { l: 3, t: [["L3", "\"ERR\" + \"OR disk\"", "joined"], ["L3", "line = \"ERROR disk\"", "a full line"]], p: ["Joined line", "is-act"] },
        { l: 4, t: [["L4", "\"ERROR disk\".includes(\"ERROR\")", "true"], ["L4", "count++ → 0 + 1", "count = 1"]], p: ["Match", "is-done"] },
        { l: 3, t: [["L3", "line = \"ERROR net\"", "a full line"], ["L3", "left in the buffer", "nothing"]], p: ["Next line", "is-act"] },
        { l: { 4: "is-act", 6: "is-done" }, t: [["L4", "\"ERROR net\".includes(\"ERROR\")", "true"], ["L4", "count++ → 1 + 1", "count = 2"], ["L6", "the stream ends: return count", "2"]], p: ["Match", "is-done"] },
        { l: { 3: "is-done", 9: "is-done" }, t: [["L3", "readline joins split chunks", "whole lines"], ["L9", "await countErrors(fake)", "2"]], p: ["Result 2", "is-done"] },
    ],
};

CODE["q-43-join-with-map"] = {
    title: "join with a Map",
    lines: [
        "const users = Array.from({ length: 10_000 }, (_, id) => ({ id, name: `user${id}` }));",
        "const orders = Array.from({ length: 10_000 }, (_, i) => ({ userId: 9_999 - i }));",
        "// slow: scan the users again for every order",
        "const slow = orders.map((o) =>",
        "  ({ ...o, name: users.find((u) => u.id === o.userId).name }));",
        "// fast: build a Map once, then look up",
        "const userById = new Map(users.map((u) => [u.id, u]));            // O(n), once",
        "const joined = orders.map((o) => ({ ...o, name: userById.get(o.userId).name }));",
        "console.log(joined[0], joined.length);   // { userId: 9999, name: 'user9999' } 10000",
    ],
    frames: [
        { l: [2, 1], t: [["L1", "users → ids 0 to 9999", "10,000 users"], ["L2", "orders[0] → { userId: 9_999 - 0 }", "userId: 9999"]], p: ["Start", "is-cmp"] },
        { l: [5, 4], t: [["L5", "users.find: u.id === o.userId → 0 === 9999", "false"]], p: ["Scan from the start", "is-act"] },
        { l: [5, 4], t: [["L5", "1 === 9999, 2 === 9999, … 9998 === 9999", "false"], ["L5", "u.id === o.userId → 9999 === 9999", "true"], ["L5", "checks for this one order", "10,000"]], p: ["Found at the end", "is-out"] },
        { l: [4, 5], t: [["L4", "next order: orders[1].userId → 9998", "a new scan"], ["L5", "u.id === o.userId → 0 === 9998", "false"]], p: ["Scan again", "is-out"] },
        { l: { 4: "is-out", 5: "is-out" }, t: [["L5", "orders × users → 10,000 × 10,000", "up to 100,000,000 checks", "is-false"]], p: ["O(n × m)", "is-out"] },
        { l: [7, 6], t: [["L7", "users.map((u) => [u.id, u]) → [0, user0] … [9999, user9999]", "one pass"], ["L7", "new Map(…)", "10,000 entries"]], p: ["Build the Map", "is-act"] },
        { l: 8, t: [["L8", "userById.get(o.userId) → userById.get(9999)", "{ id: 9999, name: 'user9999' }"], ["L8", "users scanned", "none, O(1)"]], p: ["One lookup", "is-act"] },
        { l: [8, 9], t: [["L8", "{ ...o, name: 'user9999' }", "joined row"], ["L9", "joined[0]", "{ userId: 9999, name: 'user9999' }"]], p: ["Joined row", "is-done"] },
        { l: [9, 8], t: [["L8", "one get() for each order", "10,000 lookups"], ["L9", "joined.length", "10000"]], p: ["All rows", "is-done"] },
        { l: { 7: "is-done", 8: "is-done" }, t: [["L7", "build the Map", "O(n), once"], ["L8", "each lookup", "O(1)"]], p: ["Map first", "is-done"] },
    ],
};

/* ---- B. widgets whose frames embedded a listing of 1 or 2 lines ---- */

CODE["q-5-tofixed-rounding"] = {
    title: "toFixed and whole cents",
    lines: [
        "// 1.005 is stored as a value slightly below 1.005",
        "console.log((1.005).toFixed(2));       // 1.00",
        "// money: calculate in whole cents",
        "const cents = 1999 * 3;",
        "console.log((cents / 100).toFixed(2)); // 59.97",
    ],
    frames: [
        { l: { 2: "is-cmp" }, t: [["L2", "(1.005).toFixed(2): you expect", "1.01?"]], p: ["Question", "is-cmp"] },
        { l: 2, t: [["L2", "the literal 1.005", "must become binary"]], p: ["Store 1.005", "is-act"] },
        { l: [2, 1], t: [["L2", "stored value → 1.00499999999999989…", "below 1.005", "is-false"]], p: ["Not exact", "is-out"] },
        { l: [2, 1], t: [["L2", "stored value < 1.005, the halfway point", "true"], ["L2", "toFixed(2) keeps 2 decimals", "rounds down"]], p: ["Round", "is-act"] },
        { l: { 2: "is-out" }, t: [["L2", "(1.005).toFixed(2)", "\"1.00\"", "is-false"]], p: ["Prints 1.00", "is-out"] },
        { l: [4, 3], t: [["L4", "one price as an integer", "1999 cents"]], p: ["Whole cents", "is-act"] },
        { l: 4, t: [["L4", "cents = 1999 * 3", "5997, exact"]], p: ["Multiply", "is-act"] },
        { l: [5, 4], t: [["L5", "cents / 100 → 5997 / 100", "59.97"]], p: ["Divide last", "is-act"] },
        { l: { 5: "is-done" }, t: [["L5", "(59.97).toFixed(2)", "\"59.97\""]], p: ["Prints 59.97", "is-done"] },
        { l: { 4: "is-done", 5: "is-done" }, t: [["L4", "calculate in whole cents", "exact"], ["L5", "format only for display", "59.97"]], p: ["Cents, then format", "is-done"] },
    ],
};

CODE["q-6-leave-loop-early"] = {
    title: "forEach vs find",
    lines: [
        "[1, 3, 4, 6].forEach((n) => {",
        "  if (n % 2 === 0) return;   // ends this call only",
        "});",
        "// find stops at the first match",
        "const firstEven = [1, 3, 4, 6].find((n) => n % 2 === 0);",
        "console.log(firstEven);   // 4",
    ],
    frames: [
        { l: { 1: "is-cmp", 2: "is-cmp" }, t: [["L1", "[1, 3, 4, 6].forEach(…)", "stop at the first even?"]], p: ["Start", "is-cmp"] },
        { l: { 2: "is-out", 1: "is-cmp" }, t: [["L1", "call 1: n = 1", "its own call"], ["L2", "n % 2 === 0 → 1 % 2 === 0", "false"]], p: ["Call 1", "is-act"] },
        { l: { 2: "is-out", 1: "is-cmp" }, t: [["L1", "call 2: n = 3", "its own call"], ["L2", "n % 2 === 0 → 3 % 2 === 0", "false"]], p: ["Call 2", "is-act"] },
        { l: [2, 1], t: [["L2", "n % 2 === 0 → 4 % 2 === 0", "true"], ["L2", "return", "ends call 3 only"]], p: ["return in call 3", "is-act"] },
        { l: [2, 1], t: [["L1", "call 4: n = 6", "forEach goes on"], ["L2", "n % 2 === 0 → 6 % 2 === 0", "true"]], p: ["Still call 4", "is-out"] },
        { l: { 1: "is-out", 2: "is-out" }, t: [["L2", "break inside the callback", "SyntaxError", "is-false"], ["L1", "callback calls → 4 of 4", "no early exit"]], p: ["No early exit", "is-out"] },
        { l: [5, 4], t: [["L5", "[1, 3, 4, 6].find(…)", "stops at the first true"]], p: ["Use find", "is-cmp"] },
        { l: 5, t: [["L5", "n % 2 === 0 → 1 % 2 === 0", "false"]], p: ["Check 1", "is-act"] },
        { l: 5, t: [["L5", "n % 2 === 0 → 3 % 2 === 0", "false"]], p: ["Check 3", "is-act"] },
        { l: 5, t: [["L5", "n % 2 === 0 → 4 % 2 === 0", "true"]], p: ["Check 4", "is-done"] },
        { l: { 5: "is-done", 6: "is-act" }, t: [["L5", "firstEven = 4", "returned at once"], ["L5", "6 is never checked", "3 calls, not 4"]], p: ["Found 4", "is-done"] },
        { l: { 5: "is-done", 6: "is-done" }, t: [["L2", "return in forEach", "acts like continue"], ["L5", "find, some, every, or for...of with break", "leave early"]], p: ["Leave early", "is-done"] },
    ],
};

CODE["q-9-default-each-call"] = {
    title: "default parameters",
    lines: [
        "function add(item, list = []) {",
        "  list.push(item);",
        "  return list;",
        "}",
        "console.log(add(1), add(2));          // [ 1 ] [ 2 ]",
        "const box = (w, h = w) => `${w}x${h}`;",
        "console.log(box(3), box(3, 5), box(3, null));   // 3x3 3x5 3xnull",
    ],
    frames: [
        { l: { 1: "is-cmp" }, t: [["L1", "list = []", "one array, or one per call?"]], p: ["Question", "is-cmp"] },
        { l: [1, 5], t: [["L5", "add(1): no list is passed", "default needed"], ["L1", "list = [] runs now", "a new array"]], p: ["add(1)", "is-act"] },
        { l: 2, t: [["L2", "list.push(1)", "list = [ 1 ]"]], p: ["Push 1", "is-act"] },
        { l: 3, t: [["L3", "return list", "[ 1 ]"]], p: ["Return", "is-done"] },
        { l: [1, 5], t: [["L5", "add(2): no list is passed", "default needed"], ["L1", "list = [] runs again", "a second new array"]], p: ["add(2)", "is-act"] },
        { l: [2, 3], t: [["L2", "list.push(2)", "list = [ 2 ]"], ["L3", "return list", "[ 2 ], not [ 1, 2 ]"]], p: ["Not shared", "is-done"] },
        { l: [6, 7], t: [["L7", "box(3): h is not passed", "default needed"], ["L6", "h = w → 3", "3x3"]], p: ["box(3)", "is-act"] },
        { l: { 7: "is-act", 6: "is-out" }, t: [["L7", "box(3, 5): h = 5 is passed", "default skipped", "is-false"], ["L6", "`${w}x${h}`", "3x5"]], p: ["box(3, 5)", "is-out"] },
        { l: { 7: "is-act", 6: "is-out" }, t: [["L7", "box(3, null): null counts as passed", "default skipped", "is-false"], ["L6", "`${w}x${h}`", "3xnull"]], p: ["box(3, null)", "is-out"] },
        { l: { 1: "is-done", 6: "is-done" }, t: [["L1", "list = [] is evaluated", "on every call that needs it"], ["L6", "h = w can use an earlier parameter", "3x3"]], p: ["Each call", "is-done"] },
    ],
};

CODE["q-17-joined-lines"] = {
    title: "missing semicolon",
    lines: [
        "// as written: no semicolons",
        "const x = 1",
        "[1, 2, 3].forEach(console.log)",
        "// as the parser reads it: one statement",
        "// const x = 1[1, 2, 3].forEach(console.log)",
        "// fixed: the semicolon ends the first statement",
        "const x = 1;",
        "[1, 2, 3].forEach(console.log)",
    ],
    frames: [
        { l: { 2: "is-cmp", 3: "is-cmp" }, t: [["L2", "two lines, no semicolons", "two statements?"]], p: ["Start", "is-cmp"] },
        { l: 2, t: [["L2", "const x = 1, then a line break", "statement not ended yet"]], p: ["Read line 2", "is-act"] },
        { l: [3, 2], t: [["L3", "next token is [: can it continue 1?", "true"], ["L2", "semicolon inserted after 1", "false"]], p: ["No semicolon", "is-out"] },
        { l: { 2: "is-cmp", 3: "is-cmp", 5: "is-act" }, t: [["L5", "const x = 1[1, 2, 3].forEach(console.log)", "one statement"]], p: ["Lines joined", "is-cmp"] },
        { l: [5, 3], t: [["L5", "inside [ ]: 1, 2, 3 is the comma operator", "3"], ["L5", "1[1, 2, 3]", "1[3]"]], p: ["Comma operator", "is-act"] },
        { l: [5, 3], t: [["L5", "1[3]: property 3 of the number 1", "no value"]], p: ["Property access", "is-act"] },
        { l: { 2: "is-out", 3: "is-out", 5: "is-out" }, t: [["L5", ".forEach on a missing value", "TypeError", "is-false"], ["L3", "values logged", "none"]], p: ["TypeError", "is-out"] },
        { l: 7, t: [["L7", "const x = 1;", "statement ends here"]], p: ["Add semicolon", "is-act"] },
        { l: [8, 7], t: [["L8", "[1, 2, 3] starts a new statement", "an array"], ["L8", "forEach visits", "1, 2, 3"]], p: ["Two statements", "is-done"] },
        { l: { 7: "is-done", 8: "is-done" }, t: [["L3", "a line that starts with [", "can join the line above"], ["L7", "write the semicolon", "safe"]], p: ["Semicolon guards", "is-done"] },
    ],
};

CODE["q-26-lru-cache"] = {
    title: "LRU on a Map",
    lines: [
        "class LRU {",
        "  #items = new Map();",
        "  constructor(capacity) { this.capacity = capacity; }",
        "  get(key) {",
        "    if (!this.#items.has(key)) return undefined;",
        "    const value = this.#items.get(key);",
        "    this.#items.delete(key);",
        "    this.#items.set(key, value);          // now the newest",
        "    return value;",
        "  }",
        "  set(key, value) {",
        "    this.#items.delete(key);",
        "    this.#items.set(key, value);",
        "    if (this.#items.size > this.capacity) {",
        "      this.#items.delete(this.#items.keys().next().value);",
        "    }",
        "  }",
        "  keys() { return [...this.#items.keys()]; }",
        "}",
    ],
    frames: [
        { l: [3, 2], t: [["L3", "new LRU(2): capacity = 2", "at most 2 items"], ["L2", "#items = new Map()", "insertion order"]], p: ["new LRU(2)", "is-cmp"] },
        { l: { 11: "is-cmp", 13: "is-act", 14: "is-out" }, t: [["L13", "cache.set(\"a\", 1): #items.set(\"a\", 1)", "a: 1"], ["L14", "size > capacity → 1 > 2", "false"]], p: ["set(\"a\", 1)", "is-act"] },
        { l: { 11: "is-cmp", 13: "is-act", 14: "is-out" }, t: [["L13", "cache.set(\"b\", 2): #items.set(\"b\", 2)", "b at the end"], ["L14", "size > capacity → 2 > 2", "false"]], p: ["set(\"b\", 2)", "is-act"] },
        { l: { 4: "is-act", 5: "is-out" }, t: [["L4", "cache.get(\"a\")", "a is used now"], ["L5", "!#items.has(\"a\")", "false"]], p: ["get(\"a\")", "is-act"] },
        { l: [7, 6], t: [["L6", "value = #items.get(\"a\")", "1"], ["L7", "#items.delete(\"a\")", "only b is left"]], p: ["get: delete", "is-act"] },
        { l: [8, 9], t: [["L8", "#items.set(\"a\", 1)", "a at the end"], ["L9", "return value", "1"]], p: ["get: set again", "is-done"] },
        { l: { 11: "is-cmp", 13: "is-act", 14: "is-cmp" }, t: [["L13", "cache.set(\"c\", 3): #items.set(\"c\", 3)", "c at the end"], ["L14", "size > capacity → 3 > 2", "true"]], p: ["set(\"c\", 3)", "is-act"] },
        { l: [15, 14], t: [["L15", "#items.keys().next().value", "\"b\", the oldest"]], p: ["Find the oldest", "is-out"] },
        { l: { 15: "is-done", 18: "is-act" }, t: [["L15", "#items.delete(\"b\")", "evicted"], ["L18", "cache.keys()", "[ 'a', 'c' ]"]], p: ["Evict b", "is-done"] },
        { l: { 7: "is-done", 8: "is-done", 15: "is-done" }, t: [["L7", "delete + set moves a key to the end", "newest"], ["L15", "the first key is the oldest", "O(1)"]], p: ["O(1) per step", "is-done"] },
    ],
};

CODE["q-30-thousands"] = {
    title: "thousands separators",
    lines: [
        "// \\B: between two digits. (?=(\\d{3})+$): groups of exactly three follow",
        "const withCommas = (n) => String(n).replace(/\\B(?=(\\d{3})+$)/g, \",\");",
        "console.log(withCommas(1234567));                              // 1,234,567",
        "// real code: Intl.NumberFormat knows each country's style",
        "console.log(new Intl.NumberFormat(\"de-DE\").format(1234567));   // 1.234.567",
    ],
    frames: [
        { l: [2, 1], t: [["L2", "String(1234567)", "\"1234567\""], ["L2", "\\B(?=(\\d{3})+$)", "tested at every position"]], p: ["Start", "is-cmp"] },
        { l: 2, t: [["L2", "before 2: rest is 234567, 6 digits = 3 + 3", "true"], ["L2", "insert \",\"", "1,234567"]], p: ["Comma", "is-done"] },
        { l: { 2: "is-out" }, t: [["L2", "before 3: rest is 34567, 5 digits = 3 + 2", "false"]], p: ["No comma", "is-out"] },
        { l: { 2: "is-out" }, t: [["L2", "before 4: rest is 4567, 4 digits = 3 + 1", "false"]], p: ["No comma", "is-out"] },
        { l: 2, t: [["L2", "before 5: rest is 567, 3 digits", "true"], ["L2", "insert \",\"", "1,234,567"]], p: ["Comma", "is-done"] },
        { l: { 2: "is-out" }, t: [["L2", "before 6: rest is 67, 2 digits", "false"]], p: ["No comma", "is-out"] },
        { l: { 2: "is-out" }, t: [["L2", "before 7: rest is 7, 1 digit", "false"]], p: ["No comma", "is-out"] },
        { l: { 3: "is-done", 2: "is-cmp" }, t: [["L2", "the lookahead consumed", "nothing"], ["L3", "withCommas(1234567)", "1,234,567"]], p: ["Result", "is-done"] },
        { l: { 5: "is-done" }, t: [["L5", "new Intl.NumberFormat(\"de-DE\").format(1234567)", "1.234.567"]], p: ["Use Intl", "is-done"] },
    ],
};

CODE["q-31-month-overflow"] = {
    title: "Date month overflow",
    lines: [
        "const d = new Date(Date.UTC(2026, 0, 31));",
        "d.setUTCMonth(1);",
        "console.log(d.toISOString().slice(0, 10));                    // 2026-03-03",
        "const lastDay = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();",
        "console.log(lastDay(2026, 2), lastDay(2028, 2));              // 28 29",
    ],
    frames: [
        { l: 1, t: [["L1", "Date.UTC(2026, 0, 31): month 0", "31 January 2026"]], p: ["Start", "is-cmp"] },
        { l: 2, t: [["L2", "d.setUTCMonth(1): month → February", "day stays 31"]], p: ["Set month", "is-act"] },
        { l: { 2: "is-out" }, t: [["L2", "day 31 > 28 days of February 2026", "true"], ["L2", "error raised", "false"]], p: ["31 February", "is-out"] },
        { l: 2, t: [["L2", "extra days → 31 - 28", "3"], ["L2", "rolls into the next month", "3 March"]], p: ["Roll over", "is-act"] },
        { l: { 3: "is-out" }, t: [["L3", "d.toISOString().slice(0, 10)", "2026-03-03", "is-false"]], p: ["Wrong month", "is-out"] },
        { l: 4, t: [["L4", "Date.UTC(year, month, 0): day 0", "the day before the 1st"]], p: ["Day zero", "is-act"] },
        { l: [5, 4], t: [["L5", "lastDay(2026, 2) → Date.UTC(2026, 2, 0)", "day 0 of March"], ["L4", ".getUTCDate()", "28"]], p: ["February 2026", "is-done"] },
        { l: [5, 4], t: [["L5", "lastDay(2028, 2) → Date.UTC(2028, 2, 0)", "leap year"], ["L4", ".getUTCDate()", "29"]], p: ["February 2028", "is-done"] },
        { l: { 4: "is-done", 5: "is-done" }, t: [["L2", "an impossible day", "rolls forward silently"], ["L5", "lastDay(2026, 2), lastDay(2028, 2)", "28 29"]], p: ["Use day 0", "is-done"] },
    ],
};

/* ---- attach the CODE table: the listing as spec.code, the marks as frame.l, pill, trace */
Object.entries(CODE).forEach(([key, entry]) => {
    const spec = VIZ[key];
    if (!spec) throw new Error(`CODE entry without widget: ${key}`);
    const pick = (opt) => (entry.variants ? entry.variants[opt] || Object.values(entry.variants)[0] : entry);
    spec.code = (opt) => ({ title: pick(opt).title, lines: pick(opt).lines });
    const build = spec.build.bind(spec);
    spec.build = (opt) => {
        const marks = pick(opt).frames || [];
        const add = pick(opt).add || {};
        const notes = pick(opt).notes || {};
        return build(opt).map((frame, i) => {
            const m = marks[i];
            const out = { ...frame };
            if (m !== undefined && m !== null) {
                if (typeof m === "object" && !Array.isArray(m) && (m.l !== undefined || m.t || m.p)) {
                    if (m.l !== undefined) out.l = m.l;
                    if (m.t) out.trace = m.t.map(([a, b, c, d]) => [a, b, c, d || TRACE_CLS[String(c).toLowerCase()] || "is-exec"]);
                    if (m.p) out.pill = m.p;
                } else out.l = m;
            }
            if (add[i]) out.stage = (out.stage || "") + add[i];
            if (notes[i]) out.note = notes[i];
            return out;
        });
    };
});

});
