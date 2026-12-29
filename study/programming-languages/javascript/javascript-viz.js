/* ==========================================================================
   TechToday - JavaScript Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before javascript-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { progress, main, VIZ, cellsHTML, svgHTML, nodeHTML, clone, boxHTML, capHTML,
        dataGridHTML, arrowHTML, codeHTML, panesHTML, timelineHTML } = api;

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

});
