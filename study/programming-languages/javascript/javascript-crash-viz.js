/* ==========================================================================
   TechToday - JavaScript Crash Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before javascript-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { VIZ, panesHTML, splitHTML, lineMarks } = api;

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

    /* 1. JS in One Picture */
    synced("crash-01-runtime", {
        title: "One Call Stack + Host Timer + Task Queue",
        codeTitle: "Run-to-completion",
        code: [
            'console.log("A");',
            'setTimeout(() => console.log("B"), 0);',
            'console.log("C");',
        ],
        panes: ["Call Stack", "Host / Queue", "Console"],
        steps: [
            { l: 1, v: { "Call Stack": ["*main()"], "Host / Queue": [], Console: [] }, t: [["L1", 'log("A")', "sync"]], n: "Script starts on the single Call Stack inside <code>main()</code>." },
            { l: 1, v: { "Call Stack": ["*console.log('A')", "main()"], Console: ["+A"] }, t: [["L1", "stdout", "A"]], n: "<code>A</code> prints immediately on the main thread." },
            { l: 2, v: { "Call Stack": ["*setTimeout(..., 0)", "main()"], "Host / Queue": ["~timer(0ms) -> cb"] }, t: [["L2", "hand off to host", "queued"]], n: "<code>setTimeout</code> hands the callback to the host timer and returns at once." },
            { l: 3, v: { "Call Stack": ["*console.log('C')", "main()"], "Host / Queue": ["~Queue: [cb('B')]"], Console: ["+A", "+C"] }, t: [["L3", "stdout", "C"]], n: "The timer fires into the Task Queue, but <code>main()</code> finishes <code>C</code> first." },
            { l: 2, v: { "Call Stack": ["*cb('B')"], "Host / Queue": [], Console: ["+A", "+C", "+B"] }, t: [["L2", "stack empty -> pop task", "B"]], n: "Once the Call Stack empties, the Event Loop pushes <code>cb('B')</code> to print <code>B</code>." },
            { l: { 1: "is-done", 2: "is-done", 3: "is-done" }, v: { "Call Stack": [], "Host / Queue": [], Console: ["+A", "+C", "+B"] }, t: [["Done", "order", "A, C, B", "is-true"]], n: "<b>Conclusion.</b> Synchronous code always runs to completion before any host callback executes." },
        ],
    });

    /* 2. Values & Types */
    synced("crash-02-types", {
        title: "Primitive Value Copy vs Object Reference Copy",
        codeTitle: "Value vs Reference",
        code: [
            "let a = 3200;",
            "let b = a; b = 2500;",
            'const book1 = { title: "Dune", stock: 2 };',
            "const book2 = book1;",
            "book2.stock = 1;",
        ],
        panes: ["Stack Bindings", "Heap Objects"],
        steps: [
            { l: 1, v: { "Stack Bindings": ["*a = 3200"], "Heap Objects": [] }, t: [["L1", "typeof a", "number"]], n: "Primitive <code>3200</code> is stored directly in binding <code>a</code>." },
            { l: 2, v: { "Stack Bindings": ["a = 3200", "*b = 2500"] }, t: [["L2", "a === 3200", "true"]], n: "<code>b</code> receives its own independent copy; changing <code>b</code> leaves <code>a</code> at <code>3200</code>." },
            { l: 3, v: { "Stack Bindings": ["a = 3200", "b = 2500", "*book1 -> #H1"], "Heap Objects": ["*#H1 { title: 'Dune', stock: 2 }"] }, t: [["L3", "typeof book1", "object"]], n: "<code>book1</code> holds a heap address <code>#H1</code> pointing to the object." },
            { l: 4, v: { "Stack Bindings": ["a = 3200", "b = 2500", "~book1 -> #H1", "*book2 -> #H1"], "Heap Objects": ["~#H1 { title: 'Dune', stock: 2 }"] }, t: [["L4", "book1 === book2", "true"]], n: "Assigning <code>book2 = book1</code> copies the pointer <code>#H1</code>, not the object." },
            { l: 5, v: { "Stack Bindings": ["~book1 -> #H1", "~book2 -> #H1"], "Heap Objects": ["*#H1 { title: 'Dune', stock: 1 }"] }, t: [["L5", "book1.stock", "1"]], n: "Mutating <code>book2.stock</code> updates <code>#H1</code>, so <code>book1.stock</code> is now <code>1</code> too." },
            { l: { 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-done" }, v: { "Stack Bindings": ["+a = 3200, b = 2500", "+book1 & book2 -> #H1"], "Heap Objects": ["+#H1 { stock: 1 }"] }, t: [["Done", "primitives vs objects", "value vs ref", "is-true"]], n: "<b>Conclusion.</b> Primitives are immutable copies; objects share a single mutable heap reference." },
        ],
    });

    /* 3. Scope & TDZ */
    synced("crash-03-tdz", {
        title: "Temporal Dead Zone (let / const) vs var Hoisting",
        codeTitle: "Scope & TDZ",
        code: [
            "console.log(legacy);  // var",
            "console.log(price);   // let (TDZ!)",
            "var legacy = 100;",
            "let price = 3200;",
            "console.log(price);",
        ],
        panes: ["Scope Bindings", "Console / Error"],
        steps: [
            { l: [1, 3, 4], v: { "Scope Bindings": ["~legacy = (init: unset)", "!price = <TDZ>"], "Console / Error": [] }, t: [["Init", "creation phase", "hoisted"]], n: "Before line 1 runs, the engine registers <code>legacy</code> (initialised to unset) and puts <code>price</code> in the TDZ." },
            { l: 1, v: { "Scope Bindings": ["*legacy = (unset)", "!price = <TDZ>"], "Console / Error": ["~logged unset value"] }, t: [["L1", "read legacy", "no error"]], n: "Reading <code>var legacy</code> before line 3 succeeds silently instead of failing fast." },
            { l: { 2: "is-out" }, v: { "Scope Bindings": ["legacy = (unset)", "!price = <TDZ>"], "Console / Error": ["!ReferenceError: before init"] }, t: [["L2", "read price in TDZ", "throws", "is-false"]], n: "Reading <code>let price</code> inside the TDZ throws a <code>ReferenceError</code> immediately." },
            { l: 3, v: { "Scope Bindings": ["*legacy = 100", "!price = <TDZ>"], "Console / Error": ["(if L2 removed)"] }, t: [["L3", "legacy = 100", "assigned"]], n: "With the buggy line 2 removed, line 3 assigns <code>100</code> to <code>legacy</code>." },
            { l: 4, v: { "Scope Bindings": ["legacy = 100", "*price = 3200"] }, t: [["L4", "price leaves TDZ", "3200", "is-true"]], n: "Line 4 initialises <code>price = 3200</code>, ending its Temporal Dead Zone." },
            { l: 5, v: { "Scope Bindings": ["+legacy = 100", "+price = 3200"], "Console / Error": ["+3200"] }, t: [["L5", "log(price)", "3200", "is-true"]], n: "<b>Conclusion.</b> Always use <code>const</code> or <code>let</code> so the TDZ catches use-before-declaration bugs immediately." },
        ],
    });

    /* 4. Operators & Nullish */
    synced("crash-04-operators", {
        title: "Logical OR (||) vs Nullish Coalescing (??) on stock = 0",
        codeTitle: "|| vs ?? vs ?.",
        code: [
            "const book = { stock: 0, coupon: null };",
            "const wrong = book.stock || 10;",
            "const right = book.stock ?? 10;",
            'const code = book.coupon?.code ?? "NONE";',
        ],
        panes: ["Variables", "Evaluation"],
        steps: [
            { l: 1, v: { Variables: ["*book = { stock: 0, coupon: null }"], Evaluation: [] }, t: [["L1", "book.stock", "0"]], n: "A book is out of stock (<code>stock: 0</code>) and has no coupon (<code>null</code>)." },
            { l: 2, v: { Variables: ["book.stock = 0"], Evaluation: ["!Boolean(0) === false"] }, t: [["L2", "0 is falsy", "falls back", "is-false"]], n: "<code>||</code> tests truthiness: <code>0</code> is one of the 8 falsy values, so it discards <code>0</code>!" },
            { l: 2, v: { Variables: ["book.stock = 0", "!wrong = 10"], Evaluation: ["!0 || 10 -> 10 (BUG)"] }, t: [["L2", "wrong", "10", "is-false"]], n: "<code>wrong</code> becomes <code>10</code> — inventing 10 phantom books in stock." },
            { l: 3, v: { Variables: ["book.stock = 0", "wrong = 10", "*right = 0"], Evaluation: ["+0 is not nullish -> 0"] }, t: [["L3", "0 ?? 10", "0", "is-true"]], n: "<code>??</code> checks only <code>null</code> or unset, so <code>0</code> is preserved." },
            { l: 4, v: { Variables: ["right = 0", "*code = 'NONE'"], Evaluation: ["~book.coupon?.code -> unset", "+unset ?? 'NONE' -> 'NONE'"] }, t: [["L4", "optional chain", "no TypeError", "is-true"]], n: "<code>?.</code> short-circuits cleanly on <code>null</code>, then <code>??</code> supplies <code>'NONE'</code>." },
            { l: { 1: "is-done", 3: "is-done", 4: "is-done" }, v: { Variables: ["+right = 0", "+code = 'NONE'"], Evaluation: ["+Safe defaults preserved"] }, t: [["Done", "use ?? and ?.", "safe", "is-true"]], n: "<b>Conclusion.</b> Use <code>??</code> instead of <code>||</code> whenever <code>0</code>, <code>''</code>, or <code>false</code> are valid values." },
        ],
    });

    /* 5. Loops & Early Break */
    synced("crash-05-loops", {
        title: "for...of Budget Loop with Early break",
        codeTitle: "for...of + break",
        code: [
            "const prices = [1500, 2000, 1800];",
            "let total = 0;",
            "for (const p of prices) {",
            "  if (total + p > 4000) break;",
            "  total += p;",
            "}",
        ],
        panes: ["Loop State", "Decisions"],
        steps: [
            { l: [1, 2], v: { "Loop State": ["*prices = [1500, 2000, 1800]", "*total = 0"], Decisions: [] }, t: [["L2", "budget", "4000"]], n: "Start with <code>total = 0</code> and budget <code>4000</code> cents." },
            { l: [3, 4], v: { "Loop State": ["*p = 1500", "total = 0"], Decisions: ["~0 + 1500 <= 4000"] }, t: [["L4", "1500 > 4000", "false"]], n: "First item <code>1500</code> fits inside the budget." },
            { l: 5, v: { "Loop State": ["p = 1500", "+total = 1500"], Decisions: ["+added 1500"] }, t: [["L5", "total", "1500"]], n: "Add <code>1500</code> to <code>total</code>." },
            { l: [3, 5], v: { "Loop State": ["*p = 2000", "+total = 3500"], Decisions: ["+1500 + 2000 = 3500 <= 4000"] }, t: [["L5", "total", "3500"]], n: "Second item <code>2000</code> fits: <code>total</code> becomes <code>3500</code>." },
            { l: 4, v: { "Loop State": ["!p = 1800", "total = 3500"], Decisions: ["!3500 + 1800 = 5300 > 4000 -> break"] }, t: [["L4", "5300 > 4000", "true"]], n: "Third item <code>1800</code> would exceed <code>4000</code>, so <code>break</code> exits immediately." },
            { l: 6, v: { "Loop State": ["+Final total = 3500"], Decisions: ["+Stopped early cleanly"] }, t: [["Done", "total", "3500", "is-true"]], n: "<b>Conclusion.</b> <code>for...of</code> iterates values directly and supports <code>break</code> (unlike <code>.forEach()</code>)." },
        ],
    });

    /* 6. Objects & Cloning */
    synced("crash-06-objects", {
        title: "Shallow Spread Mutation vs structuredClone()",
        codeTitle: "Shallow vs Deep Copy",
        code: [
            'const order = { items: ["Clean"] };',
            "const shallow = { ...order };",
            'shallow.items.push("JS");',
            "const deep = structuredClone(order);",
            'deep.items.push("Node");',
        ],
        panes: ["order.items", "shallow / deep"],
        steps: [
            { l: 1, v: { "order.items": ["*#A1: ['Clean']"], "shallow / deep": [] }, t: [["L1", "order.items", "['Clean']"]], n: "<code>order.items</code> points to array <code>#A1</code> on the heap." },
            { l: 2, v: { "order.items": ["~#A1: ['Clean']"], "shallow / deep": ["*shallow.items -> #A1 (SHARED!)"] }, t: [["L2", "shallow.items === order.items", "true"]], n: "Spread copies only the top level — <code>shallow.items</code> still points to <code>#A1</code>." },
            { l: 3, v: { "order.items": ["!#A1: ['Clean', 'JS']"], "shallow / deep": ["!mutated original #A1!"] }, t: [["L3", "order.items.length", "2", "is-false"]], n: "Pushing onto <code>shallow.items</code> mutates <code>order.items</code> too!" },
            { l: 4, v: { "order.items": ["~#A1: ['Clean', 'JS']"], "shallow / deep": ["*deep.items -> #A2 (NEW copy)"] }, t: [["L4", "deep.items === order.items", "false"]], n: "<code>structuredClone(order)</code> allocates a separate nested array <code>#A2</code>." },
            { l: 5, v: { "order.items": ["+#A1: ['Clean', 'JS'] (2)"], "shallow / deep": ["+#A2: ['Clean', 'JS', 'Node'] (3)"] }, t: [["L5", "lengths", "2 vs 3", "is-true"]], n: "Pushing <code>'Node'</code> onto <code>deep.items</code> leaves <code>order.items</code> completely untouched." },
            { l: { 1: "is-done", 4: "is-done", 5: "is-done" }, v: { "order.items": ["+2 items (safe)"], "shallow / deep": ["+3 items (isolated)"] }, t: [["Done", "deep clone", "isolated", "is-true"]], n: "<b>Conclusion.</b> Use <code>structuredClone()</code> (or copy every nested level) to avoid shared-reference bugs." },
        ],
    });

    /* 7. Array Pipeline */
    synced("crash-07-arrays", {
        title: "Non-Mutating filter -> toSorted -> map Pipeline",
        codeTitle: "Array Pipeline",
        code: [
            "const books = [{ t: 'CC', p: 32 }, { t: 'Dune', p: 14 }, { t: 'JS', p: 0 }];",
            "const inStock = books.filter((b) => b.p > 0);",
            "const sorted = inStock.toSorted((a, b) => a.p - b.p);",
            "const titles = sorted.map((b) => b.t);",
        ],
        panes: ["Original books", "Pipeline Output"],
        steps: [
            { l: 1, v: { "Original books": ["*CC($32)", "*Dune($14)", "*JS($0)"], "Pipeline Output": [] }, t: [["L1", "books.length", "3"]], n: "Start with 3 book objects in <code>books</code>." },
            { l: 2, v: { "Original books": ["CC($32)", "Dune($14)", "JS($0)"], "Pipeline Output": ["*CC($32)", "*Dune($14)", "!JS dropped"] }, t: [["L2", "filter(p > 0)", "2 kept"]], n: "<code>filter()</code> creates a new array keeping only priced books." },
            { l: 3, v: { "Original books": ["CC($32)", "Dune($14)", "JS($0)"], "Pipeline Output": ["~compare 32 - 14 = +18 -> swap"] }, t: [["L3", "a.p - b.p", "18 > 0"]], n: "<code>toSorted((a, b) => a.p - b.p)</code> compares numbers without mutating <code>inStock</code>." },
            { l: 3, v: { "Original books": ["CC($32)", "Dune($14)", "JS($0)"], "Pipeline Output": ["+Dune($14)", "+CC($32)"] }, t: [["L3", "sorted[0]", "Dune"]], n: "Sorted copy puts <code>Dune ($14)</code> before <code>CC ($32)</code>." },
            { l: 4, v: { "Original books": ["+CC($32) still index 0"], "Pipeline Output": ["*'Dune'", "*'CC'"] }, t: [["L4", "map(b => b.t)", "['Dune', 'CC']"]], n: "<code>map()</code> projects each book object to its title string." },
            { l: { 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }, v: { "Original books": ["+Untouched (3 items)"], "Pipeline Output": ["+['Dune', 'CC']"] }, t: [["Done", "immutable chain", "clean", "is-true"]], n: "<b>Conclusion.</b> Prefer <code>toSorted()</code> with a numeric comparator so originals are never mutated." },
        ],
    });

    /* 8. Functions & Destructuring */
    synced("crash-08-functions", {
        title: "Destructuring Options with Default Fallback (= {})",
        codeTitle: "Destructuring & Defaults",
        code: [
            "function promo(price, { pct = 10 } = {}) {",
            "  return Math.round(price * (1 - pct / 100));",
            "}",
            "promo(2000);",
            "promo(2000, { pct: 25 });",
        ],
        panes: ["Call & Params", "Result"],
        steps: [
            { l: 4, v: { "Call & Params": ["*promo(2000)"], Result: [] }, t: [["L4", "2nd arg", "omitted"]], n: "First call omits the options object completely." },
            { l: 1, v: { "Call & Params": ["*price = 2000", "*opts = {} -> pct = 10"] }, t: [["L1", "= {} prevents TypeError", "pct = 10", "is-true"]], n: "<code>= {}</code> supplies an empty object so destructuring <code>{ pct = 10 }</code> succeeds." },
            { l: 2, v: { "Call & Params": ["price = 2000", "pct = 10"], Result: ["+1800"] }, t: [["L2", "2000 * 0.9", "1800"]], n: "Returns <code>1800</code> cents (10% off)." },
            { l: 5, v: { "Call & Params": ["*promo(2000, { pct: 25 })"], Result: ["1800"] }, t: [["L5", "explicit pct", "25"]], n: "Second call passes <code>{ pct: 25 }</code>." },
            { l: 1, v: { "Call & Params": ["*price = 2000", "*pct = 25"] }, t: [["L1", "default skipped", "pct = 25"]], n: "Because <code>pct</code> is provided, default <code>10</code> is skipped." },
            { l: 2, v: { "Call & Params": ["+price = 2000, pct = 25"], Result: ["+1800", "+1500"] }, t: [["Done", "2000 * 0.75", "1500", "is-true"]], n: "<b>Conclusion.</b> Always add <code>= {}</code> after a destructured options parameter so callers can omit it." },
        ],
    });

    /* 9. Errors & Chaining */
    synced("crash-09-errors", {
        title: "try / catch / finally with Error { cause }",
        codeTitle: "Error Chaining",
        code: [
            "try {",
            '  throw new Error("Out of stock");',
            "} catch (err) {",
            '  const wrapped = new Error("Order failed", { cause: err });',
            "  console.log(wrapped.cause.message);",
            "} finally {",
            '  console.log("cleanup");',
            "}",
        ],
        panes: ["Control Flow", "Console"],
        steps: [
            { l: 1, v: { "Control Flow": ["*Enter try block"], Console: [] }, t: [["L1", "try", "active"]], n: "Execution enters the guarded <code>try</code> block." },
            { l: { 2: "is-out" }, v: { "Control Flow": ["!Throw Error('Out of stock')"] }, t: [["L2", "stack unwinds", "to catch", "is-false"]], n: "Throwing an <code>Error</code> captures the stack trace and jumps straight to <code>catch</code>." },
            { l: 3, v: { "Control Flow": ["*catch(err) receives Error"] }, t: [["L3", "err.message", "Out of stock"]], n: "<code>catch</code> binds the thrown error object to <code>err</code>." },
            { l: 4, v: { "Control Flow": ["*wrapped.cause -> err"] }, t: [["L4", "ES2022 cause", "chained", "is-true"]], n: "Wrapping with <code>{ cause: err }</code> adds domain context without losing the root error." },
            { l: 5, v: { "Control Flow": ["wrapped logged"], Console: ["+Out of stock"] }, t: [["L5", "wrapped.cause.message", "Out of stock"]], n: "The root cause message is still directly accessible." },
            { l: [6, 7], v: { "Control Flow": ["+finally ALWAYS runs"], Console: ["+Out of stock", "+cleanup"] }, t: [["L7", "finally", "executed", "is-true"]], n: "<b>Conclusion.</b> Chain errors with <code>{ cause }</code> and release resources inside <code>finally</code>." },
        ],
    });

    /* 10. Promises & async/await */
    synced("crash-10-async", {
        title: "Parallel Promise.all inside an async Function",
        codeTitle: "async / await + Promise.all",
        code: [
            "async function loadTotal() {",
            "  const [p1, p2] = await Promise.all([",
            "    fetchPrice(1), // 3200",
            "    fetchPrice(2), // 1400",
            "  ]);",
            "  return p1 + p2;",
            "}",
        ],
        panes: ["In-Flight Promises", "loadTotal() State"],
        steps: [
            { l: 1, v: { "In-Flight Promises": [], "loadTotal() State": ["*Called -> returns pending Promise"] }, t: [["L1", "async fn", "returns Promise"]], n: "Calling <code>loadTotal()</code> immediately returns a pending Promise." },
            { l: [2, 3, 4], v: { "In-Flight Promises": ["~fetchPrice(1): pending", "~fetchPrice(2): pending"], "loadTotal() State": ["~Paused at await"] }, t: [["L2", "started concurrently", "2 requests"]], n: "Both fetches start at the same time; <code>await</code> suspends only <code>loadTotal()</code>, not the thread." },
            { l: 3, v: { "In-Flight Promises": ["+fetchPrice(1): 3200", "~fetchPrice(2): pending"], "loadTotal() State": ["~Waiting for all"] }, t: [["L3", "p1 settled", "3200"]], n: "First request resolves to <code>3200</code>; <code>Promise.all</code> waits for the second." },
            { l: 4, v: { "In-Flight Promises": ["+fetchPrice(1): 3200", "+fetchPrice(2): 1400"], "loadTotal() State": ["*Microtask resumes loadTotal()"] }, t: [["L4", "all fulfilled", "[3200, 1400]", "is-true"]], n: "Second request resolves to <code>1400</code>; <code>loadTotal()</code> resumes via microtask." },
            { l: 6, v: { "In-Flight Promises": ["+Both settled"], "loadTotal() State": ["*return 3200 + 1400 = 4600"] }, t: [["L6", "p1 + p2", "4600"]], n: "<code>loadTotal()</code> computes <code>4600</code> and fulfills its returned Promise." },
            { l: { 1: "is-done", 2: "is-done", 6: "is-done" }, v: { "In-Flight Promises": ["+Done in max(t1, t2)"], "loadTotal() State": ["+Promise<4600>"] }, t: [["Done", "parallel latency", "max(t1, t2)", "is-true"]], n: "<b>Conclusion.</b> Use <code>Promise.all</code> whenever awaited tasks are independent so they run concurrently." },
        ],
    });

    /* 11. ES Modules */
    synced("crash-11-modules", {
        title: "ESM Live Read-Only Bindings Across Modules",
        codeTitle: "Live ESM Binding",
        code: [
            "// counter.js",
            "export let count = 0;",
            "export const inc = () => { count++; };",
            "// app.js",
            'import { count, inc } from "./counter.js";',
            "inc(); console.log(count);",
        ],
        panes: ["counter.js (exporter)", "app.js (importer)"],
        steps: [
            { l: [2, 5], v: { "counter.js (exporter)": ["*count = 0"], "app.js (importer)": ["~linked to count (read-only)"] }, t: [["L5", "static import", "live link"]], n: "At link time, <code>app.js</code> gets a live read-only window to <code>counter.js</code>'s <code>count</code>." },
            { l: 6, v: { "counter.js (exporter)": ["count = 0"], "app.js (importer)": ["*calls inc()"] }, t: [["L6", "inc()", "invoked"]], n: "<code>app.js</code> calls the exported <code>inc()</code> function." },
            { l: 3, v: { "counter.js (exporter)": ["*count = 1"], "app.js (importer)": ["~sees count = 1"] }, t: [["L3", "exporter mutates", "count = 1"]], n: "<code>counter.js</code> increments its own <code>count</code> from <code>0</code> to <code>1</code>." },
            { l: 6, v: { "counter.js (exporter)": ["count = 1"], "app.js (importer)": ["+console.log(count) -> 1"] }, t: [["L6", "live read", "1", "is-true"]], n: "<code>app.js</code> immediately sees <code>1</code> through the live binding (unlike a CommonJS copy)." },
            { l: { 5: "is-out" }, v: { "counter.js (exporter)": ["count = 1"], "app.js (importer)": ["!count = 99 -> TypeError!"] }, t: [["Rule", "assign to import", "TypeError", "is-false"]], n: "Trying to reassign <code>count = 99</code> inside <code>app.js</code> throws a <code>TypeError</code>." },
            { l: { 2: "is-done", 3: "is-done", 6: "is-done" }, v: { "counter.js (exporter)": ["+count = 1"], "app.js (importer)": ["+reads 1 safely"] }, t: [["Done", "ESM binding", "live & read-only", "is-true"]], n: "<b>Conclusion.</b> ES module imports are live, read-only views into the exporting module's bindings." },
        ],
    });

    /* 12. DOM & Events */
    synced("crash-12-dom-events", {
        title: "Click Bubbling & Event Delegation with .closest()",
        codeTitle: "Event Delegation",
        code: [
            'ul.addEventListener("click", (e) => {',
            '  const btn = e.target.closest("button[data-id]");',
            "  if (!btn) return;",
            "  addToCart(btn.dataset.id);",
            "});",
        ],
        panes: ["Event Path", "Handler State"],
        steps: [
            { l: 1, v: { "Event Path": ["*Click on <span> inside <button data-id='3'>"], "Handler State": ["~1 listener on <ul>"] }, t: [["Click", "e.target", "<span>"]], n: "User clicks the text <code>&lt;span&gt;</code> inside the Buy button." },
            { l: 1, v: { "Event Path": ["~Capture: doc -> ul -> li -> button -> span"], "Handler State": ["~waiting on bubble"] }, t: [["Phase 1", "capture", "downward"]], n: "Event travels down the DOM tree to the clicked <code>&lt;span&gt;</code>." },
            { l: 1, v: { "Event Path": ["*Bubble: span -> button -> li -> ul!"], "Handler State": ["*ul listener fires"] }, t: [["Phase 3", "bubble reaches ul", "handler runs"]], n: "Event bubbles up to <code>&lt;ul&gt;</code>, triggering the single delegated listener." },
            { l: 2, v: { "Event Path": ["ul (currentTarget)", "span (target)"], "Handler State": ["*closest('button[data-id]') -> <button #3>"] }, t: [["L2", "btn found", "id='3'", "is-true"]], n: "<code>e.target.closest(...)</code> walks up from <code>&lt;span&gt;</code> to find the enclosing button." },
            { l: 3, v: { "Event Path": ["ul -> button #3"], "Handler State": ["+!btn is false -> continue"] }, t: [["L3", "!btn", "false"]], n: "Guard passes because the click came from inside a book button." },
            { l: 4, v: { "Event Path": ["+Delegated dispatch complete"], "Handler State": ["+addToCart('3') called"] }, t: [["L4", "cart updated", "book #3", "is-true"]], n: "<b>Conclusion.</b> Attach one listener on a parent and use <code>e.target.closest()</code> to handle dynamic lists." },
        ],
    });

    /* 13. Fetch & JSON */
    synced("crash-13-fetch", {
        title: "fetch() Two-Step Flow: Checking res.ok on 404",
        codeTitle: "Safe fetchJson",
        code: [
            "async function fetchBook(url) {",
            "  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });",
            "  if (!res.ok) throw new Error(`HTTP ${res.status}`);",
            "  return res.json();",
            "}",
        ],
        panes: ["Network / Response", "Result"],
        steps: [
            { l: 2, v: { "Network / Response": ["*GET /api/books/99 (timeout 5s)"], Result: [] }, t: [["L2", "fetch()", "pending"]], n: "Request starts with a 5-second <code>AbortSignal.timeout</code> guard." },
            { l: 2, v: { "Network / Response": ["~Server replies 404 Not Found"], Result: ["~fetch() RESOLVES!"] }, t: [["L2", "res.status", "404"]], n: "The server replies <code>404</code>. Because the network succeeded, <code>fetch()</code> does <b>not</b> reject!" },
            { l: 3, v: { "Network / Response": ["!res.ok === false"], Result: ["!Throws Error('HTTP 404')"] }, t: [["L3", "!res.ok", "true"]], n: "Our explicit <code>if (!res.ok)</code> gate catches the 404 before <code>res.json()</code> can choke on HTML." },
            { l: 2, v: { "Network / Response": ["*GET /api/books/1 -> 200 OK"], Result: ["~res.ok === true"] }, t: [["L2", "res.status", "200", "is-true"]], n: "Now trace a valid request: headers arrive with <code>200 OK</code>." },
            { l: 4, v: { "Network / Response": ["~Streaming JSON body..."], Result: ["+{ title: 'Dune' }"] }, t: [["L4", "await res.json()", "parsed", "is-true"]], n: "<code>res.json()</code> reads and parses the body stream into a JS object." },
            { l: { 2: "is-done", 3: "is-done", 4: "is-done" }, v: { "Network / Response": ["+404 rejected cleanly, 200 parsed"], Result: ["+Safe HTTP helper"] }, t: [["Done", "always check res.ok", "verified", "is-true"]], n: "<b>Conclusion.</b> Always check <code>res.ok</code> and pass an <code>AbortSignal.timeout</code> on every <code>fetch()</code>." },
        ],
    });

    /* 14. Debugging Snapshot */
    synced("crash-14-debugging", {
        title: "Live Reference Log Trap vs Snapshot Logging",
        codeTitle: "Debugging Mutations",
        code: [
            "const cart = { items: [] };",
            "const snap = structuredClone(cart);",
            "console.log(cart); // live ref in DevTools!",
            'cart.items.push("Clean Code");',
            "console.log(snap.items.length, cart.items.length);",
        ],
        panes: ["Heap cart", "Logged Values"],
        steps: [
            { l: 1, v: { "Heap cart": ["*cart.items = []"], "Logged Values": [] }, t: [["L1", "items.length", "0"]], n: "<code>cart</code> starts with an empty <code>items</code> array." },
            { l: 2, v: { "Heap cart": ["cart.items = []"], "Logged Values": ["+snap.items = [] (frozen copy)"] }, t: [["L2", "snapshot taken", "length 0"]], n: "<code>structuredClone(cart)</code> captures an immutable snapshot at this exact moment." },
            { l: 3, v: { "Heap cart": ["~cart.items = []"], "Logged Values": ["~DevTools stores live ref to cart"] }, t: [["L3", "console.log(cart)", "ref stored"]], n: "In browser DevTools, <code>console.log(cart)</code> holds a live pointer — not a frozen copy." },
            { l: 4, v: { "Heap cart": ["*cart.items = ['Clean Code']"], "Logged Values": ["!Expanding L3 now shows ['Clean Code']!"] }, t: [["L4", "push()", "length 1"]], n: "Mutating <code>cart.items</code> changes the heap object that DevTools reads when you expand it." },
            { l: 5, v: { "Heap cart": ["cart.items.length = 1"], "Logged Values": ["+snap: 0, live cart: 1"] }, t: [["L5", "output", "0 1", "is-true"]], n: "The snapshot still accurately shows <code>0</code> while <code>cart</code> shows <code>1</code>." },
            { l: { 2: "is-done", 5: "is-done" }, v: { "Heap cart": ["+1 item"], "Logged Values": ["+Snapshot preserved truth"] }, t: [["Done", "breakpoints or snapshots", "accurate", "is-true"]], n: "<b>Conclusion.</b> Use breakpoints or snapshot clones when debugging mutating objects." },
        ],
    });

    /* 15. Closures */
    synced("crash-15-closures", {
        title: "Closure Keeping Outer Lexical Environment Alive on the Heap",
        codeTitle: "Closure Counter",
        code: [
            "function makeOrderSeq(start = 100) {",
            "  let nextId = start;",
            "  return () => ++nextId;",
            "}",
            "const nextOrder = makeOrderSeq(100);",
            "nextOrder(); // 101",
            "nextOrder(); // 102",
        ],
        panes: ["Call Stack", "Heap Closure Env"],
        steps: [
            { l: [5, 1], v: { "Call Stack": ["*makeOrderSeq(100)"], "Heap Closure Env": [] }, t: [["L5", "enter factory", "start = 100"]], n: "Calling <code>makeOrderSeq(100)</code> pushes a frame onto the Call Stack." },
            { l: 2, v: { "Call Stack": ["*makeOrderSeq(100)"], "Heap Closure Env": ["*Env { nextId: 100 }"] }, t: [["L2", "nextId", "100"]], n: "<code>nextId = 100</code> is allocated in the lexical environment." },
            { l: 3, v: { "Call Stack": ["~makeOrderSeq pops!"], "Heap Closure Env": ["+Env { nextId: 100 } <- kept alive by fn"] }, t: [["L3", "return closure", "pops stack", "is-true"]], n: "<code>makeOrderSeq</code> pops off the stack, but its returned arrow keeps a hidden <code>[[Environment]]</code> link to <code>nextId</code>." },
            { l: 6, v: { "Call Stack": ["*nextOrder()"], "Heap Closure Env": ["*Env { nextId: 101 }"] }, t: [["L6", "++nextId", "101"]], n: "First <code>nextOrder()</code> increments the heap binding to <code>101</code> and returns it." },
            { l: 7, v: { "Call Stack": ["*nextOrder()"], "Heap Closure Env": ["*Env { nextId: 102 }"] }, t: [["L7", "++nextId", "102"]], n: "Second <code>nextOrder()</code> reads the same live heap binding and returns <code>102</code>." },
            { l: { 3: "is-done", 6: "is-done", 7: "is-done" }, v: { "Call Stack": [], "Heap Closure Env": ["+Private nextId = 102"] }, t: [["Done", "encapsulated state", "101, 102", "is-true"]], n: "<b>Conclusion.</b> Closures keep outer bindings alive on the heap, enabling private state without classes." },
        ],
    });

    /* 16. this Binding */
    synced("crash-16-this", {
        title: "Implicit this vs Detached Method vs bind()",
        codeTitle: "4 Rules of this",
        code: [
            '"use strict";',
            'const cart = { prefix: "USD", fmt(c) { return `${this.prefix} ${c}`; } };',
            "cart.fmt(3200);       // implicit: this = cart",
            "const fn = cart.fmt;  // detached!",
            "fn(3200);             // strict default: throws!",
            "const b = cart.fmt.bind(cart); b(3200);",
        ],
        panes: ["Call Site", "Bound `this`"],
        steps: [
            { l: 2, v: { "Call Site": ["*cart created"], "Bound `this`": [] }, t: [["L2", "cart.prefix", "USD"]], n: "<code>cart</code> owns a regular method <code>fmt</code>." },
            { l: 3, v: { "Call Site": ["*cart.fmt(3200)"], "Bound `this`": ["+this = cart -> 'USD 3200'"] }, t: [["L3", "implicit rule", "this === cart", "is-true"]], n: "Called with <code>cart.</code> on the left of the dot, <code>this</code> binds to <code>cart</code>." },
            { l: 4, v: { "Call Site": ["~fn = cart.fmt"], "Bound `this`": ["~No object attached to fn"] }, t: [["L4", "method detached", "plain fn ref"]], n: "Copying <code>cart.fmt</code> to <code>fn</code> loses the dot-receiver." },
            { l: { 5: "is-out" }, v: { "Call Site": ["!fn(3200) — bare call"], "Bound `this`": ["!strict mode -> TypeError!"] }, t: [["L5", "default binding", "throws TypeError", "is-false"]], n: "In strict mode, a bare call sets <code>this</code> to unset, so reading <code>this.prefix</code> throws <code>TypeError</code>." },
            { l: 6, v: { "Call Site": ["*b = cart.fmt.bind(cart)"], "Bound `this`": ["+explicitly locked to cart"] }, t: [["L6", "explicit rule", "this === cart", "is-true"]], n: "<code>.bind(cart)</code> returns a new function permanently bound to <code>cart</code>." },
            { l: { 3: "is-done", 6: "is-done" }, v: { "Call Site": ["+b(3200) -> 'USD 3200'"], "Bound `this`": ["+Priority: new > explicit > implicit > default"] }, t: [["Done", "this resolved", "USD 3200", "is-true"]], n: "<b>Conclusion.</b> Regular <code>this</code> depends on the call site; use <code>.bind()</code> or arrow wrappers in callbacks." },
        ],
    });

    /* 17. Prototypes & Classes */
    synced("crash-17-prototypes", {
        title: "Prototype Chain Lookup on class EBook extends Book",
        codeTitle: "Prototype Delegation",
        code: [
            "class Book { label() { return this.title; } }",
            "class EBook extends Book { format() { return 'EPUB'; } }",
            "const eb = new EBook(); eb.title = 'Dune';",
            "eb.format();   // hit on EBook.prototype",
            "eb.label();    // walk up to Book.prototype",
            "eb.toString(); // walk up to Object.prototype",
        ],
        panes: ["Lookup Chain", "Result"],
        steps: [
            { l: 3, v: { "Lookup Chain": ["*eb { title: 'Dune' }"], Result: [] }, t: [["L3", "own props", "['title']"]], n: "<code>eb</code> holds only its own data property <code>title</code>; methods live on prototypes." },
            { l: 4, v: { "Lookup Chain": ["eb (miss)", "*EBook.prototype.format (HIT)"], Result: ["+'EPUB'"] }, t: [["L4", "1 hop", "EBook.prototype", "is-true"]], n: "<code>eb.format()</code> misses on <code>eb</code>, follows <code>[[Prototype]]</code>, and hits <code>EBook.prototype</code>." },
            { l: 5, v: { "Lookup Chain": ["eb (miss)", "EBook.prototype (miss)", "*Book.prototype.label (HIT)"], Result: ["+'Dune'"] }, t: [["L5", "2 hops", "Book.prototype", "is-true"]], n: "<code>eb.label()</code> walks two links up to <code>Book.prototype</code> with <code>this === eb</code>." },
            { l: 6, v: { "Lookup Chain": ["eb -> EBook -> Book", "*Object.prototype.toString (HIT)"], Result: ["+'[object Object]'"] }, t: [["L6", "3 hops", "Object.prototype"]], n: "<code>toString()</code> resolves on <code>Object.prototype</code> at the top of the chain." },
            { l: { 6: "is-out" }, v: { "Lookup Chain": ["eb -> EBook -> Book -> Object -> !null"], Result: ["~missingProp -> not found"] }, t: [["Miss", "hits null", "stops"]], n: "A non-existent property walks until <code>null</code> and stops without throwing." },
            { l: { 1: "is-done", 2: "is-done", 4: "is-done", 5: "is-done" }, v: { "Lookup Chain": ["+Shared prototype methods"], Result: ["+Low memory per instance"] }, t: [["Done", "delegation", "verified", "is-true"]], n: "<b>Conclusion.</b> JavaScript classes are syntax over <code>[[Prototype]]</code> delegation — methods are shared, not copied." },
        ],
    });

    /* 18. Collections */
    synced("crash-18-collections", {
        title: "Map Lookup + ES2025 Set.prototype.intersection()",
        codeTitle: "Map & Set",
        code: [
            'const stock = new Map([["Dune", 2]]);',
            'stock.set("Clean Code", 4);',
            'const a = new Set(["js", "node", "sql"]);',
            'const b = new Set(["js", "web", "sql"]);',
            "const shared = [...a.intersection(b)];",
        ],
        panes: ["Map / Sets", "Result"],
        steps: [
            { l: 1, v: { "Map / Sets": ["*stock: { 'Dune' => 2 }"], Result: [] }, t: [["L1", "stock.size", "1"]], n: "<code>Map</code> stores entries in insertion order with O(1) <code>.size</code>." },
            { l: 2, v: { "Map / Sets": ["stock: { 'Dune' => 2, *'Clean Code' => 4 }"], Result: ["~size = 2"] }, t: [["L2", "stock.size", "2"]], n: "Adding <code>'Clean Code'</code> updates <code>stock</code> with zero prototype key collision." },
            { l: 3, v: { "Map / Sets": ["*Set a: {'js', 'node', 'sql'}"], Result: ["~3 unique tags"] }, t: [["L3", "a.size", "3"]], n: "<code>Set a</code> holds 3 unique customer tags." },
            { l: 4, v: { "Map / Sets": ["Set a: {'js', 'node', 'sql'}", "*Set b: {'js', 'web', 'sql'}"], Result: ["~3 book tags"] }, t: [["L4", "b.size", "3"]], n: "<code>Set b</code> holds 3 book tags." },
            { l: 5, v: { "Map / Sets": ["~Check each item of a in b (O(1) each)"], Result: ["*['js', 'sql']"] }, t: [["L5", "intersection", "['js', 'sql']", "is-true"]], n: "ES2025 <code>a.intersection(b)</code> keeps only tags present in both sets in O(min(|a|, |b|))." },
            { l: { 1: "is-done", 2: "is-done", 5: "is-done" }, v: { "Map / Sets": ["+Map & Set ops complete"], Result: ["+['js', 'sql']"] }, t: [["Done", "O(1) lookups", "clean", "is-true"]], n: "<b>Conclusion.</b> Use <code>Map</code> for dynamic dictionaries and <code>Set</code> for deduplication and set math." },
        ],
    });

    /* 19. Generators & Lazy Iterators */
    synced("crash-19-generators", {
        title: "Lazy Generator + ES2025 Iterator.from().filter().take(2)",
        codeTitle: "Lazy Pipeline",
        code: [
            "function* ids() { let n = 1; while (true) yield n++; }",
            "const out = Iterator.from(ids())",
            "  .filter((n) => n % 2 === 0)",
            "  .take(2)",
            "  .toArray();",
        ],
        panes: ["Generator State", "Output Buffer"],
        steps: [
            { l: [1, 2], v: { "Generator State": ["*ids() paused (n = 1)"], "Output Buffer": [] }, t: [["L2", "lazy pipeline", "0 items pulled"]], n: "Calling <code>ids()</code> returns a paused generator — the <code>while (true)</code> loop has not run yet!" },
            { l: [1, 3], v: { "Generator State": ["*yield 1 -> filter(1 % 2 === 0)"], "Output Buffer": ["!1 skipped"] }, t: [["L3", "1 % 2 === 0", "false"]], n: "<code>toArray()</code> pulls <code>1</code>; <code>filter</code> rejects it without allocating an array." },
            { l: [1, 3, 4], v: { "Generator State": ["*yield 2 -> filter PASS"], "Output Buffer": ["+[2] (taken 1/2)"] }, t: [["L3", "2 % 2 === 0", "true"]], n: "Pulls <code>2</code>; passes <code>filter</code> and enters <code>take(2)</code>." },
            { l: [1, 3], v: { "Generator State": ["*yield 3 -> filter FAIL"], "Output Buffer": ["[2]", "!3 skipped"] }, t: [["L3", "3 % 2 === 0", "false"]], n: "Pulls <code>3</code>; rejected by <code>filter</code>." },
            { l: [1, 4], v: { "Generator State": ["*yield 4 -> filter PASS -> take(2) FULL!"], "Output Buffer": ["+[2, 4] (taken 2/2)"] }, t: [["L4", "take(2) limit hit", "stops generator", "is-true"]], n: "Pulls <code>4</code>; <code>take(2)</code> closes the infinite generator immediately." },
            { l: 5, v: { "Generator State": ["+Generator closed cleanly"], "Output Buffer": ["+out = [2, 4]"] }, t: [["Done", "O(1) extra space", "[2, 4]", "is-true"]], n: "<b>Conclusion.</b> Generators and ES2025 Iterator helpers process infinite or huge streams lazily in O(1) extra space." },
        ],
    });

    /* 20. Proxy & Reflect */
    synced("crash-20-proxy", {
        title: "Proxy set Trap Validating Writes & Forwarding via Reflect",
        codeTitle: "Proxy + Reflect",
        code: [
            "const book = new Proxy({ price: 1400 }, {",
            "  set(obj, prop, val, recv) {",
            '    if (prop === "price" && val < 0) throw new RangeError();',
            "    return Reflect.set(obj, prop, val, recv);",
            "  },",
            "});",
            "book.price = 1600; // ok",
            "book.price = -10;  // throws RangeError",
        ],
        panes: ["Proxy Trap", "Target Object"],
        steps: [
            { l: 7, v: { "Proxy Trap": ["*Intercepted: set(obj, 'price', 1600)"], "Target Object": ["{ price: 1400 }"] }, t: [["L7", "write 1600", "trapped"]], n: "Assigning <code>book.price = 1600</code> invokes the Proxy's <code>set</code> trap." },
            { l: 3, v: { "Proxy Trap": ["~Check: 1600 < 0 -> false"], "Target Object": ["{ price: 1400 }"] }, t: [["L3", "val < 0", "false"]], n: "Validation passes because <code>1600</code> is non-negative." },
            { l: 4, v: { "Proxy Trap": ["+Reflect.set(...) -> true"], "Target Object": ["+{ price: 1600 }"] }, t: [["L4", "Reflect.set", "true", "is-true"]], n: "<code>Reflect.set</code> writes <code>1600</code> to the target and returns <code>true</code>." },
            { l: 8, v: { "Proxy Trap": ["*Intercepted: set(obj, 'price', -10)"], "Target Object": ["{ price: 1600 }"] }, t: [["L8", "write -10", "trapped"]], n: "Now caller attempts an invalid negative write <code>book.price = -10</code>." },
            { l: { 3: "is-out" }, v: { "Proxy Trap": ["!-10 < 0 -> throw RangeError"], "Target Object": ["+{ price: 1600 } (unchanged!)"] }, t: [["L3", "val < 0", "true", "is-false"]], n: "The trap throws <code>RangeError</code> before the target is ever touched." },
            { l: { 4: "is-done", 7: "is-done" }, v: { "Proxy Trap": ["+Invariant enforced"], "Target Object": ["+{ price: 1600 }"] }, t: [["Done", "validated write", "1600", "is-true"]], n: "<b>Conclusion.</b> Pair <code>Proxy</code> traps with <code>Reflect.*</code> for clean validation and reactivity." },
        ],
    });

    /* 21. Event Loop */
    synced("crash-21-event-loop", {
        title: "Event Loop: Sync -> All Microtasks -> Macrotask",
        codeTitle: "Tasks vs Microtasks",
        code: [
            'console.log("1: sync");',
            'setTimeout(() => console.log("4: task"), 0);',
            'Promise.resolve().then(() => console.log("3: micro"));',
            'console.log("2: sync");',
        ],
        panes: ["Microtask Queue", "Macrotask Queue", "Console"],
        steps: [
            { l: 1, v: { "Microtask Queue": [], "Macrotask Queue": [], Console: ["+1: sync"] }, t: [["L1", "call stack", "1: sync"]], n: "Line 1 runs synchronously and logs <code>1: sync</code>." },
            { l: 2, v: { "Macrotask Queue": ["~cb('4: task')"], Console: ["1: sync"] }, t: [["L2", "setTimeout", "macrotask"]], n: "<code>setTimeout(..., 0)</code> schedules its callback in the Macrotask Queue." },
            { l: 3, v: { "Microtask Queue": ["*cb('3: micro')"], "Macrotask Queue": ["cb('4: task')"] }, t: [["L3", "Promise.then", "microtask"]], n: "<code>Promise.resolve().then(...)</code> queues a callback in the higher-priority Microtask Queue." },
            { l: 4, v: { "Microtask Queue": ["~cb('3: micro')"], "Macrotask Queue": ["cb('4: task')"], Console: ["1: sync", "+2: sync"] }, t: [["L4", "call stack empties", "2: sync"]], n: "Sync script finishes with <code>2: sync</code> and the Call Stack is now empty." },
            { l: 3, v: { "Microtask Queue": ["*draining cb('3: micro')"], "Macrotask Queue": ["cb('4: task')"], Console: ["1: sync", "2: sync", "+3: micro"] }, t: [["Checkpoint", "drain microtasks", "3: micro", "is-true"]], n: "Before touching any macrotask, the loop drains the <b>entire</b> Microtask Queue: logs <code>3: micro</code>." },
            { l: 2, v: { "Microtask Queue": [], "Macrotask Queue": [], Console: ["+1: sync", "+2: sync", "+3: micro", "+4: task"] }, t: [["Next Turn", "pop 1 macrotask", "4: task", "is-true"]], n: "<b>Conclusion.</b> Order is always Sync (1, 2) -> ALL Microtasks (3) -> Next Macrotask (4)." },
        ],
    });

    /* 22. Async Concurrency Pool */
    synced("crash-22-concurrency", {
        title: "Bounded Concurrency Pool (limit = 2 on 4 Book IDs)",
        codeTitle: "mapLimit(items, 2)",
        code: [
            "const queue = [1, 2, 3, 4]; // limit = 2",
            "async function runner() {",
            "  while (next < queue.length) {",
            "    const id = queue[next++];",
            "    results.push(await fetchBook(id));",
            "  }",
            "}",
        ],
        panes: ["Active Workers (max 2)", "Completed Results"],
        steps: [
            { l: [1, 3], v: { "Active Workers (max 2)": ["*W1: book-1", "*W2: book-2"], "Completed Results": [] }, t: [["Start", "in-flight", "2 / 2"]], n: "Two runners pull <code>book-1</code> and <code>book-2</code>; <code>book-3</code> and <code>book-4</code> wait." },
            { l: 5, v: { "Active Workers (max 2)": ["+W1 finished book-1", "~W2: book-2"], "Completed Results": ["+book-1"] }, t: [["L5", "W1 resolves", "book-1"]], n: "<code>W1</code> finishes <code>book-1</code> and frees a slot." },
            { l: 4, v: { "Active Workers (max 2)": ["*W1: book-3", "~W2: book-2"], "Completed Results": ["book-1"] }, t: [["L4", "W1 pulls next", "book-3"]], n: "<code>W1</code> immediately pulls <code>book-3</code>, keeping concurrency capped at 2." },
            { l: 5, v: { "Active Workers (max 2)": ["~W1: book-3", "+W2 finished book-2"], "Completed Results": ["book-1", "+book-2"] }, t: [["L5", "W2 resolves", "book-2"]], n: "<code>W2</code> finishes <code>book-2</code>." },
            { l: 4, v: { "Active Workers (max 2)": ["+W1 finished book-3", "*W2: book-4"], "Completed Results": ["book-1", "book-2", "+book-3"] }, t: [["L4", "W2 pulls last", "book-4"]], n: "<code>W2</code> pulls the final item <code>book-4</code> while <code>W1</code> exits the loop." },
            { l: 6, v: { "Active Workers (max 2)": ["+Both workers idle"], "Completed Results": ["+book-1", "+book-2", "+book-3", "+book-4"] }, t: [["Done", "peak concurrency", "2", "is-true"]], n: "<b>Conclusion.</b> A bounded worker pool maximises throughput without overwhelming the API." },
        ],
    });

    /* 23. Web Workers & Transferable */
    synced("crash-23-workers", {
        title: "Zero-Copy Transferable ArrayBuffer vs Main Thread UI",
        codeTitle: "Transferable Buffer",
        code: [
            "const buf = new Uint8Array([10, 20, 30, 40]).buffer;",
            "// Transfer ownership to worker in O(1):",
            "const moved = structuredClone(buf, { transfer: [buf] });",
            "console.log(buf.byteLength);   // 0 (detached)",
            "console.log(moved.byteLength); // 4 (owned by receiver)",
        ],
        panes: ["Sender (Main Thread)", "Receiver (Worker)"],
        steps: [
            { l: 1, v: { "Sender (Main Thread)": ["*buf -> [10, 20, 30, 40] (4 B)"], "Receiver (Worker)": [] }, t: [["L1", "buf.byteLength", "4"]], n: "Main thread allocates a 4-byte <code>ArrayBuffer</code>." },
            { l: 3, v: { "Sender (Main Thread)": ["~Transferring pointer (no copy)..."], "Receiver (Worker)": ["~Receiving ownership..."] }, t: [["L3", "transfer: [buf]", "O(1) pointer move"]], n: "Passing <code>transfer: [buf]</code> moves the backing memory pointer instead of copying bytes." },
            { l: 3, v: { "Sender (Main Thread)": ["!buf detached (0 B)"], "Receiver (Worker)": ["+moved -> [10, 20, 30, 40] (4 B)"] }, t: [["L3", "ownership moved", "zero copy", "is-true"]], n: "Receiver now exclusively owns the buffer — preventing concurrent data races." },
            { l: 4, v: { "Sender (Main Thread)": ["*buf.byteLength === 0"], "Receiver (Worker)": ["moved (4 B)"] }, t: [["L4", "buf.byteLength", "0"]], n: "Original sender buffer is detached and has length <code>0</code>." },
            { l: 5, v: { "Sender (Main Thread)": ["0 B"], "Receiver (Worker)": ["+moved.byteLength === 4"] }, t: [["L5", "moved.byteLength", "4", "is-true"]], n: "Receiver reads all 4 bytes with zero allocation overhead." },
            { l: { 3: "is-done", 4: "is-done", 5: "is-done" }, v: { "Sender (Main Thread)": ["+UI stayed 60fps"], "Receiver (Worker)": ["+Processed off-thread"] }, t: [["Done", "transfer cost", "O(1)", "is-true"]], n: "<b>Conclusion.</b> Use Transferables to hand large binary buffers to Workers in O(1) time." },
        ],
    });

    /* 24. RegExp /g Trap */
    synced("crash-24-builtins", {
        title: "Why /JS/g.test('JS') Alternates true / false",
        codeTitle: "Stateful /g Regex",
        code: [
            "const re = /JS/g;",
            're.test("JS"); // lastIndex: 0 -> 2 (true)',
            're.test("JS"); // starts at 2 -> 0 (false!)',
            "const safe = /JS/;",
            'safe.test("JS"); safe.test("JS"); // true, true',
        ],
        panes: ["Regex State", "Return Value"],
        steps: [
            { l: 1, v: { "Regex State": ["*re = /JS/g, lastIndex = 0"], "Return Value": [] }, t: [["L1", "re.lastIndex", "0"]], n: "Global regex <code>/JS/g</code> starts with <code>lastIndex = 0</code>." },
            { l: 2, v: { "Regex State": ["*Matched at 0..2 -> lastIndex = 2"], "Return Value": ["+true"] }, t: [["L2", "re.test('JS')", "true"]], n: "First call matches <code>'JS'</code> and advances <code>re.lastIndex</code> to <code>2</code>!" },
            { l: { 3: "is-out" }, v: { "Regex State": ["!Search starts at index 2 -> miss! Resets to 0"], "Return Value": ["!false (SURPRISE!)"] }, t: [["L3", "re.test('JS')", "false", "is-false"]], n: "Second call starts searching at index <code>2</code> (past end of string), fails, and resets <code>lastIndex</code> to <code>0</code>." },
            { l: 4, v: { "Regex State": ["*safe = /JS/ (no g flag)"], "Return Value": ["~stateless"] }, t: [["L4", "flags", "none"]], n: "Without <code>g</code>, <code>safe</code> does not advance <code>lastIndex</code>." },
            { l: 5, v: { "Regex State": ["+safe.lastIndex always 0"], "Return Value": ["+true, true"] }, t: [["L5", "both calls", "true", "is-true"]], n: "Every call to <code>safe.test('JS')</code> reliably returns <code>true</code>." },
            { l: { 4: "is-done", 5: "is-done" }, v: { "Regex State": ["+Stateless regex"], "Return Value": ["+Deterministic"] }, t: [["Done", "drop /g for .test()", "safe", "is-true"]], n: "<b>Conclusion.</b> Never attach the <code>g</code> flag to a regex you reuse with <code>.test()</code>." },
        ],
    });

    /* 25. V8 & LRU Cache */
    synced("crash-25-v8-gc", {
        title: "Fixing an Unbounded Map Memory Leak with LRU Eviction",
        codeTitle: "Bounded LRU Map",
        code: [
            "const map = new Map(); // max = 2",
            'set("js", [1]); set("ts", [2]);',
            'get("js");        // refresh "js" to newest',
            'set("node", [3]); // size 3 > 2 -> evict oldest',
            "const oldest = map.keys().next().value;",
            "map.delete(oldest);",
        ],
        panes: ["Map (oldest -> newest)", "Memory Status"],
        steps: [
            { l: 1, v: { "Map (oldest -> newest)": [], "Memory Status": ["*cap = 2 entries"] }, t: [["L1", "max size", "2"]], n: "Start a bounded cache capped at 2 entries so heap usage stays O(1)." },
            { l: 2, v: { "Map (oldest -> newest)": ["*js", "*ts"], "Memory Status": ["~size = 2 / 2"] }, t: [["L2", "order", "js -> ts"]], n: "Insert <code>'js'</code> then <code>'ts'</code>; <code>'js'</code> is currently the oldest." },
            { l: 3, v: { "Map (oldest -> newest)": ["ts", "*js (refreshed!)"], "Memory Status": ["~delete + set moves to end"] }, t: [["L3", "get('js')", "hit -> newest", "is-true"]], n: "Reading <code>'js'</code> deletes and re-inserts it, moving it to the newest end." },
            { l: 4, v: { "Map (oldest -> newest)": ["!ts (oldest)", "js", "*node"], "Memory Status": ["!size = 3 > max(2)"] }, t: [["L4", "map.size > 2", "true"]], n: "Adding <code>'node'</code> pushes size to <code>3</code>, triggering eviction." },
            { l: [5, 6], v: { "Map (oldest -> newest)": ["+js", "+node"], "Memory Status": ["+Evicted 'ts' -> GC frees it"] }, t: [["L6", "deleted", "'ts'", "is-true"]], n: "<code>map.keys().next().value</code> finds <code>'ts'</code> in O(1) and deletes it so GC reclaims its memory." },
            { l: { 1: "is-done", 6: "is-done" }, v: { "Map (oldest -> newest)": ["+['js', 'node']"], "Memory Status": ["+Bounded heap, no leak"] }, t: [["Done", "size", "2 / 2", "is-true"]], n: "<b>Conclusion.</b> Always cap long-lived caches (or use <code>WeakMap</code>) so GC can reclaim unused entries." },
        ],
    });

    /* 26. Browser Storage & DOM Perf */
    synced("crash-26-storage-perf", {
        title: "Avoiding Layout Thrashing: Interleaved vs Batched DOM Reads/Writes",
        codeTitle: "Batch DOM Reads -> Writes",
        code: [
            "// BAD: read/write interleaved -> 3 reflows!",
            "// GOOD: batch all reads, then all writes:",
            "const heights = cards.map((c) => c.offsetHeight);",
            "cards.forEach((c, i) => {",
            "  c.style.minHeight = `${heights[i] + 8}px`;",
            "});",
        ],
        panes: ["Browser Layout Engine", "Reflow Count"],
        steps: [
            { l: 1, v: { "Browser Layout Engine": ["!Interleaved: write -> read forces immediate reflow"], "Reflow Count": ["!3 forced sync reflows"] }, t: [["Anti-pattern", "read after write", "layout thrashing", "is-false"]], n: "Reading <code>offsetHeight</code> right after mutating <code>style</code> forces a full layout recalculation every iteration." },
            { l: 3, v: { "Browser Layout Engine": ["*Phase 1: Read card[0], card[1], card[2] heights"], "Reflow Count": ["~1 cached layout read"] }, t: [["L3", "batched reads", "[80, 96, 80]"]], n: "Phase 1 reads all 3 heights together while the layout tree is clean." },
            { l: 4, v: { "Browser Layout Engine": ["*Phase 2: Write card[0].style = 88px"], "Reflow Count": ["~marks dirty (deferred)"] }, t: [["L4", "write #1", "queued"]], n: "Phase 2 starts writing styles without triggering any mid-loop reads." },
            { l: 5, v: { "Browser Layout Engine": ["*Write card[1] = 104px, card[2] = 88px"], "Reflow Count": ["~still 0 forced reflows"] }, t: [["L5", "writes #2 & #3", "queued"]], n: "All style mutations batch together in the same frame." },
            { l: 6, v: { "Browser Layout Engine": ["+Browser computes layout ONCE before paint"], "Reflow Count": ["+1 single reflow (60fps!)"] }, t: [["Frame", "total reflows", "1", "is-true"]], n: "The browser performs one single layout + paint pass at frame end." },
            { l: { 3: "is-done", 5: "is-done" }, v: { "Browser Layout Engine": ["+Smooth 16.7ms frame"], "Reflow Count": ["+3x fewer reflows"] }, t: [["Done", "batch reads -> writes", "fast", "is-true"]], n: "<b>Conclusion.</b> Always group DOM measurements before DOM mutations to keep pages at 60fps." },
        ],
    });

    /* 27. Node.js Streams */
    synced("crash-27-nodejs", {
        title: "Streaming a Large Log File Line by Line in O(1) Memory",
        codeTitle: "Node readline Stream",
        code: [
            "const rl = readline.createInterface({ input: stream });",
            "let errors = 0;",
            "for await (const line of rl) {",
            '  if (line.includes("ERROR")) errors++;',
            "}",
            "console.log('Errors:', errors);",
        ],
        panes: ["Current Line Buffer", "Counter"],
        steps: [
            { l: [1, 2], v: { "Current Line Buffer": ["~Stream opened (64 KB chunks)"], Counter: ["*errors = 0"] }, t: [["L1", "RAM usage", "O(1)"]], n: "<code>readline</code> wraps the file stream without loading the 10 GB file into RAM." },
            { l: [3, 4], v: { "Current Line Buffer": ["*'INFO ok'"], Counter: ["errors = 0"] }, t: [["L4", "includes('ERROR')", "false"]], n: "Line 1 is checked and discarded." },
            { l: [3, 4], v: { "Current Line Buffer": ["*'ERROR timeout'"], Counter: ["+errors = 1"] }, t: [["L4", "includes('ERROR')", "true"]], n: "Line 2 matches <code>'ERROR'</code>; counter increments to <code>1</code>." },
            { l: [3, 4], v: { "Current Line Buffer": ["*'INFO ok'"], Counter: ["errors = 1"] }, t: [["L4", "includes('ERROR')", "false"]], n: "Line 3 is skipped." },
            { l: [3, 4], v: { "Current Line Buffer": ["*'ERROR 502'"], Counter: ["+errors = 2"] }, t: [["L4", "includes('ERROR')", "true"]], n: "Line 4 matches <code>'ERROR'</code>; counter increments to <code>2</code>." },
            { l: 6, v: { "Current Line Buffer": ["+Stream EOF reached"], Counter: ["+Errors: 2 (O(1) RAM)"] }, t: [["L6", "output", "Errors: 2", "is-true"]], n: "<b>Conclusion.</b> Use <code>for await...of</code> over Node streams to process gigabytes in constant memory." },
        ],
    });

    /* 28. Testing with Fake Timers */
    synced("crash-28-testing", {
        title: "Testing debounce(fn, 300) Deterministically with a Fake Clock",
        codeTitle: "Fake Timer Test",
        code: [
            "const calls = [];",
            "const search = debounce((q) => calls.push(q), 300);",
            'search("j");   // schedules timer #1',
            'search("js");  // cancels #1, schedules #2',
            "clock.tick(300);",
            'assert.deepStrictEqual(calls, ["js"]);',
        ],
        panes: ["Fake Timer Queue", "calls[]"],
        steps: [
            { l: [1, 2], v: { "Fake Timer Queue": ["~Fake clock at t = 0ms"], "calls[]": ["[]"] }, t: [["L2", "delay", "300ms"]], n: "Fake timers replace real waiting so the test runs in under 1 millisecond." },
            { l: 3, v: { "Fake Timer Queue": ["*Timer #1: run('j') at t=300"], "calls[]": ["[]"] }, t: [["L3", "search('j')", "scheduled"]], n: "First keystroke schedules a timer for <code>t = 300ms</code>." },
            { l: 4, v: { "Fake Timer Queue": ["!Timer #1 cancelled", "*Timer #2: run('js') at t=300"], "calls[]": ["[]"] }, t: [["L4", "search('js')", "resets timer"]], n: "Second keystroke cancels Timer #1 and schedules Timer #2 for <code>'js'</code>." },
            { l: 5, v: { "Fake Timer Queue": ["*clock.tick(300) -> fires Timer #2"], "calls[]": ["+['js']"] }, t: [["L5", "virtual time", "300ms", "is-true"]], n: "Advancing the fake clock by 300ms fires Timer #2 instantaneously." },
            { l: 6, v: { "Fake Timer Queue": ["+Queue empty"], "calls[]": ["+['js'] === ['js']"] }, t: [["L6", "assert.deepStrictEqual", "PASS", "is-true"]], n: "Strict assertion confirms <code>'j'</code> was skipped and only <code>'js'</code> ran." },
            { l: { 5: "is-done", 6: "is-done" }, v: { "Fake Timer Queue": ["+0ms real wall time"], "calls[]": ["+Deterministic pass"] }, t: [["Done", "flake-free test", "PASS", "is-true"]], n: "<b>Conclusion.</b> Use <code>node:test</code> + fake timers to test time-dependent code in 0ms without flakiness." },
        ],
    });

    /* 29. Security & O(N) Map Join */
    synced("crash-29-security", {
        title: "Blocking Prototype Pollution Keys in safeMerge()",
        codeTitle: "Safe Merge Guard",
        code: [
            'const FORBIDDEN = new Set(["__proto__", "constructor", "prototype"]);',
            "function safeMerge(target, source) {",
            "  for (const [k, v] of Object.entries(source)) {",
            "    if (FORBIDDEN.has(k)) continue;",
            "    target[k] = v;",
            "  }",
            "}",
        ],
        panes: ["Incoming JSON Entry", "target & Object.prototype"],
        steps: [
            { l: 1, v: { "Incoming JSON Entry": ['~JSON: {"title":"Dune","__proto__":{"isAdmin":true}}'], "target & Object.prototype": ["target = {}", "Object.prototype clean"] }, t: [["L1", "blocklist", "3 keys"]], n: "Untrusted JSON arrives containing a malicious <code>__proto__</code> key." },
            { l: [3, 4], v: { "Incoming JSON Entry": ['*k = "title", v = "Dune"'], "target & Object.prototype": ["target = {}", "Object.prototype clean"] }, t: [["L4", "FORBIDDEN.has('title')", "false"]], n: "First key <code>'title'</code> is not on the forbidden list." },
            { l: 5, v: { "Incoming JSON Entry": ['+title copied'], "target & Object.prototype": ["+target = { title: 'Dune' }", "Object.prototype clean"] }, t: [["L5", "target.title", "Dune"]], n: "<code>target.title</code> is safely assigned <code>'Dune'</code>." },
            { l: [3, 4], v: { "Incoming JSON Entry": ['!k = "__proto__" -> BLOCKED!'], "target & Object.prototype": ["target = { title: 'Dune' }", "+Object.prototype untouched"] }, t: [["L4", "FORBIDDEN.has('__proto__')", "true", "is-true"]], n: "<code>FORBIDDEN.has('__proto__')</code> returns <code>true</code> and skips the key via <code>continue</code>." },
            { l: 7, v: { "Incoming JSON Entry": ["+Loop finished"], "target & Object.prototype": ["+({ }).isAdmin === unset"] }, t: [["Check", "({}).isAdmin", "not polluted", "is-true"]], n: "Every other object in the process remains clean — no privilege escalation." },
            { l: { 1: "is-done", 4: "is-done", 5: "is-done" }, v: { "Incoming JSON Entry": ["+Sanitised"], "target & Object.prototype": ["+Safe & isolated"] }, t: [["Done", "proto pollution", "blocked", "is-true"]], n: "<b>Conclusion.</b> Block <code>__proto__</code>/<code>constructor</code>/<code>prototype</code> when merging untrusted objects, or use <code>Map</code>." },
        ],
    });
});
