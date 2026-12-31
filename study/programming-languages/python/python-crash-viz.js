/* ==========================================================================
   TechToday - Python Crash Course Animations
   Registers 29 step-synced code + visual widgets onto window.COURSE_VIZ_PLUGINS
   before python-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const {
        VIZ, esc, highlight, cellsHTML, barsHTML,
        panesHTML, chipHTML, chipsHTML, rowHTML, stackHTML,
    } = api;

    const lineCache = new Map();
    const pyLines = (source) => {
        if (lineCache.has(source)) return lineCache.get(source);
        let open = "";
        const lines = highlight(source, "python").split("\n").map((line) => {
            const start = open;
            for (const [tag] of line.matchAll(/<span[^>]*>|<\/span>/g)) {
                open = tag === "</span>" ? "" : tag;
            }
            return start + line + (open ? "</span>" : "");
        });
        lineCache.set(source, lines);
        return lines;
    };

    const splitHTML = (visual, { title = "", pill = null, code, hl = {}, trace = [] }) => {
        const source = (Array.isArray(code) ? code.join("\n") : String(code || "")).replace(/^\n/, "").replace(/\s+$/, "");
        const rows = trace.map(([line, expr, cls = "is-exec", text = ""]) =>
            `<div class="viz-cond-row"><span class="viz-cond-line">${esc(typeof line === "number" ? `L${line}` : line)}</span>` +
            `<span class="viz-cond-expr">${esc(expr)}</span>${text === "" ? "" : `<span class="viz-cond-res ${cls}">${esc(text)}</span>`}</div>`
        );
        const body = pyLines(source).map((line, i) =>
            `<div class="cline${hl[i + 1] ? ` ${hl[i + 1]}` : ""}"><span class="cline-no">${i + 1}</span><span class="cline-src">${line || " "}</span></div>`
        ).join("");
        return `<div class="viz-split"><div class="viz-visual-col">${visual}</div><div class="viz-code-col">` +
            `<div class="viz-code-panel"><div class="viz-code-head"><span>Python${title ? ` — ${esc(title)}` : ""}</span>` +
            `${pill ? `<span class="viz-code-pill ${pill[0]}">${esc(pill[1])}</span>` : ""}</div><div class="codeviz">${body}</div></div>` +
            (rows.length ? `<div class="viz-cond-box"><div class="viz-code-head"><span>Condition &amp; Branch Trace</span></div><div class="viz-cond-list">${rows.join("")}</div></div>` : "") +
            `</div></div>`;
    };

    /* Compact helper to register a 6-step split visual + code widget */
    const reg = (key, title, codeTitle, code, legend, steps) => {
        VIZ[key] = {
            title,
            legend,
            build() {
                return steps.map(([visual, pill, hl, trace, note]) => ({
                    stage: splitHTML(visual, { title: codeTitle, pill, code, hl, trace }),
                    note,
                }));
            },
        };
    };

    const rowChips = (items) =>
        `<div class="chips">${items.map(([t, c]) => chipHTML({ t, c: c || "" })).join("")}</div>`;
    const vstack = (parts) => stackHTML(...parts);

    /* 1. Python execution pipeline */
    reg(
        "py-pipeline-viz",
        "Running spendbook.py Through CPython",
        "Pipeline",
        [
            "expenses = [('Coffee', 4.5), ('Lunch', 12.75)]",
            "total = sum(a for _, a in expenses)",
            "print(f'Total: ${total:.2f}')",
        ],
        [["lg-act", "active stage"], ["lg-done", "completed"], ["lg-cmp", "heap object"]],
        [
            [rowChips([["spendbook.py", "is-act"], ["AST", ""], ["Bytecode", ""], ["VM", ""]]), ["is-act", "parse"], { 1: "is-act" }, [[1, "UTF-8 source read", "is-exec", "tokens"]], "Step 1: CPython reads <code>spendbook.py</code> as UTF-8 and tokenises the source."],
            [rowChips([["spendbook.py", "is-done"], ["AST", "is-act"], ["Bytecode", ""], ["VM", ""]]), ["is-act", "AST"], { 1: "is-cmp", 2: "is-act" }, [[2, "syntax validated", "is-true", "AST built"]], "Step 2: The parser builds an Abstract Syntax Tree; any <code>SyntaxError</code> stops here."],
            [rowChips([["spendbook.py", "is-done"], ["AST", "is-done"], ["Bytecode", "is-act"], ["VM", ""]]), ["is-act", "compile"], { 2: "is-act" }, [[2, "code object emitted", "is-exec", "bytecode"]], "Step 3: The compiler translates the AST into stack-based bytecode instructions."],
            [vstack([rowChips([["VM Eval Loop", "is-act"]]), cellsHTML(["4.5", "12.75"], { 0: "is-active", 1: "is-active" }, { 0: "Coffee", 1: "Lunch" })]), ["is-act", "alloc"], { 1: "is-done", 2: "is-act" }, [[1, "list + tuples allocated on heap", "is-link", "2 items"]], "Step 4: The VM allocates the <code>list</code> and <code>tuple</code> objects on the heap and binds <code>expenses</code>."],
            [vstack([rowChips([["VM Eval Loop", "is-act"]]), cellsHTML(["4.5", "12.75", "17.25"], { 0: "is-done", 1: "is-done", 2: "is-active" }, { 2: "total" })]), ["is-cmp", "sum()"], { 2: "is-done", 3: "is-act" }, [[2, "4.5 + 12.75", "is-true", "17.25"]], "Step 5: <code>sum()</code> pulls each amount and produces the float object <code>17.25</code>."],
            [rowChips([["Output: Total: $17.25", "is-done"]]), ["is-done", "done"], { 3: "is-done" }, [[3, "stdout", "is-true", "Total: $17.25"]], "<b>Conclusion.</b> CPython compiles source to bytecode and executes it over heap objects bound by names."],
        ]
    );

    /* 2. Aliasing vs copy */
    reg(
        "py-aliasing-viz",
        "Aliasing (tags_b = tags_a) vs Shallow Copy",
        "Aliasing",
        [
            "tags_a = ['food', 'travel']",
            "tags_b = tags_a",
            "tags_b.append('coffee')",
            "tags_c = tags_a.copy()",
            "print(tags_a is tags_b, tags_a is tags_c)",
        ],
        [["lg-act", "mutated"], ["lg-cmp", "alias"], ["lg-done", "independent copy"]],
        [
            [vstack([rowChips([["tags_a -> 0x10", "is-act"]]), cellsHTML(["food", "travel"], { 0: "is-active", 1: "is-active" })]), ["is-act", "bind"], { 1: "is-act" }, [[1, "new list at 0x10", "is-exec", "id=0x10"]], "Step 1: <code>tags_a</code> points to a new <code>list</code> object at address <code>0x10</code>."],
            [vstack([rowChips([["tags_a -> 0x10", "is-cmp"], ["tags_b -> 0x10", "is-act"]]), cellsHTML(["food", "travel"], { 0: "is-cmp", 1: "is-cmp" })]), ["is-cmp", "alias"], { 2: "is-act" }, [[2, "tags_b = tags_a (no copy)", "is-link", "same 0x10"]], "Step 2: <code>tags_b = tags_a</code> attaches a second name to the exact same list."],
            [vstack([rowChips([["tags_a -> 0x10", "is-act"], ["tags_b -> 0x10", "is-act"]]), cellsHTML(["food", "travel", "coffee"], { 2: "is-active" }, { 2: "new" })]), ["is-act", "mutate"], { 3: "is-act" }, [[3, "0x10 mutated in place", "is-exec", "len=3"]], "Step 3: <code>tags_b.append('coffee')</code> mutates <code>0x10</code>, so <code>tags_a</code> sees it immediately."],
            [vstack([rowChips([["0x10 (a, b)", "is-cmp"], ["0x24 (c)", "is-done"]]), cellsHTML(["food", "travel", "coffee"], { 0: "is-done", 1: "is-done", 2: "is-done" })]), ["is-done", "copy"], { 4: "is-act" }, [[4, "tags_a.copy()", "is-true", "new 0x24"]], "Step 4: <code>.copy()</code> allocates a distinct outer list at <code>0x24</code> with the same elements."],
            [rowChips([["tags_a is tags_b -> True", "is-cmp"], ["tags_a is tags_c -> False", "is-done"]]), ["is-cmp", "identity"], { 5: "is-act" }, [[5, "0x10 == 0x10, 0x10 != 0x24", "is-true", "True False"]], "Step 5: <code>is</code> checks identity (same object), while <code>==</code> checks value equality."],
            [rowChips([["Alias: shared", "is-act"], ["Copy: isolated outer", "is-done"]]), ["is-done", "done"], { 5: "is-done" }, [[5, "printed", "is-true", "True False"]], "<b>Conclusion.</b> Assignment never copies; call <code>.copy()</code> (or <code>deepcopy</code> for nested lists) to isolate mutations."],
        ]
    );

    /* 3. Decimal vs float & UTF-8 */
    reg(
        "py-decimal-vs-float-viz",
        "Exact Decimal Money Math vs Binary Float",
        "Money & UTF-8",
        [
            "from decimal import Decimal",
            "f = 0.1 + 0.2",
            "d = Decimal('0.10') + Decimal('0.20')",
            "raw = 'Café'.encode('utf-8')",
            "print(f, d, len(raw))",
        ],
        [["lg-out", "float drift"], ["lg-done", "exact Decimal"], ["lg-act", "UTF-8 bytes"]],
        [
            [rowChips([["0.1 (binary)", "is-out"], ["0.2 (binary)", "is-out"]]), ["is-act", "float"], { 2: "is-act" }, [[2, "IEEE 754 binary64", "is-false", "repeating bits"]], "Step 1: Neither <code>0.1</code> nor <code>0.2</code> has an exact finite binary representation."],
            [rowChips([["f = 0.30000000000000004", "is-out"]]), ["is-out", "drift"], { 2: "is-out" }, [[2, "f == 0.3", "is-false", "False"]], "Step 2: Adding binary floats produces <code>0.30000000000000004</code>—dangerous for money."],
            [rowChips([["Decimal('0.10')", "is-done"], ["Decimal('0.20')", "is-done"]]), ["is-act", "Decimal"], { 3: "is-act" }, [[3, "base-10 exact digits", "is-true", "no drift"]], "Step 3: Constructing <code>Decimal</code> from strings stores exact base-10 digits."],
            [rowChips([["d = Decimal('0.30')", "is-done"]]), ["is-done", "exact"], { 3: "is-done" }, [[3, "d == Decimal('0.30')", "is-true", "True"]], "Step 4: Decimal addition yields exact <code>0.30</code> with zero rounding error."],
            [cellsHTML(["C", "a", "f", "é -> C3 A9"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-active" }, { 3: "2 bytes" }), ["is-act", "encode"], { 4: "is-act" }, [[4, "4 chars -> 5 UTF-8 bytes", "is-link", "len=5"]], "Step 5: Encoding <code>'Café'</code> to UTF-8 produces 5 bytes (<code>é</code> takes 2 bytes)."],
            [rowChips([["0.30000000000000004", "is-out"], ["0.30", "is-done"], ["5 bytes", "is-cmp"]]), ["is-done", "done"], { 5: "is-done" }, [[5, "stdout", "is-true", "printed"]], "<b>Conclusion.</b> Use <code>Decimal('...')</code> (or integer cents) for currency and UTF-8 <code>encode</code>/<code>decode</code> at I/O boundaries."],
        ]
    );

    /* 4. Control flow & for-else */
    reg(
        "py-control-flow-viz",
        "Searching Over-Budget Items with enumerate + for...else",
        "Loop Control",
        [
            "amounts = [4.5, 12.75, 65.0]",
            "for pos, amt in enumerate(amounts, 1):",
            "    if amt > 50:",
            "        print(f'Alert #{pos}: {amt}')",
            "        break",
            "else:",
            "    print('All within budget')",
        ],
        [["lg-act", "inspecting"], ["lg-done", "within limit"], ["lg-out", "exceeds limit"]],
        [
            [cellsHTML(["4.5", "12.75", "65.0"], { 0: "is-active" }, { 0: "#1" }), ["is-act", "iter 1"], { 2: "is-act", 3: "is-cmp" }, [[3, "4.5 > 50", "is-false", "False"]], "Step 1: <code>pos=1, amt=4.5</code>. Within the <code>50</code> limit."],
            [cellsHTML(["4.5", "12.75", "65.0"], { 0: "is-done", 1: "is-active" }, { 1: "#2" }), ["is-act", "iter 2"], { 2: "is-act", 3: "is-cmp" }, [[3, "12.75 > 50", "is-false", "False"]], "Step 2: <code>pos=2, amt=12.75</code>. Still within limit."],
            [cellsHTML(["4.5", "12.75", "65.0"], { 0: "is-done", 1: "is-done", 2: "is-out" }, { 2: "#3!" }), ["is-out", "alert"], { 3: "is-act", 4: "is-act" }, [[3, "65.0 > 50", "is-true", "True"]], "Step 3: <code>pos=3, amt=65.0</code> triggers the alert branch."],
            [rowChips([["Alert #3: 65.0", "is-out"], ["break", "is-act"]]), ["is-act", "break"], { 5: "is-act" }, [[5, "exit loop early", "is-exec", "break"]], "Step 4: <code>break</code> exits the loop immediately."],
            [rowChips([["else: skipped", "is-cmp"]]), ["is-cmp", "skip else"], { 6: "is-out", 7: "is-out" }, [[6, "break occurred -> skip else", "is-false", "skipped"]], "Step 5: Because <code>break</code> ran, the <code>else:</code> clause is skipped."],
            [rowChips([["Output: Alert #3: 65.0", "is-done"]]), ["is-done", "done"], { 4: "is-done" }, [[4, "completed", "is-true", "done"]], "<b>Conclusion.</b> A loop's <code>else:</code> block runs only when the loop finishes naturally without hitting <code>break</code>."],
        ]
    );

    /* 5. Slicing & starred unpacking */
    reg(
        "py-slicing-unpack-viz",
        "Sorting, Starred Unpacking, and Slicing",
        "List & Tuple",
        [
            "entries = [('Bus', 2.25), ('Lunch', 12.75), ('Coffee', 4.5)]",
            "by_cost = sorted(entries, key=lambda e: e[1], reverse=True)",
            "top, *rest = by_cost",
            "top2 = by_cost[:2]",
            "print(top[0], len(rest), len(top2))",
        ],
        [["lg-act", "sorting/active"], ["lg-done", "captured"], ["lg-cmp", "sliced"]],
        [
            [cellsHTML(["Bus 2.25", "Lunch 12.75", "Coffee 4.5"], { 0: "is-active", 1: "is-active", 2: "is-active" }), ["is-act", "input"], { 1: "is-act" }, [[1, "3 tuple records", "is-exec", "unsorted"]], "Step 1: Original <code>entries</code> list holds three immutable <code>(name, cost)</code> tuples."],
            [cellsHTML(["Lunch 12.75", "Coffee 4.5", "Bus 2.25"], { 0: "is-done", 1: "is-done", 2: "is-done" }), ["is-done", "Timsort"], { 2: "is-act" }, [[2, "sorted() returns new list", "is-true", "O(N log N)"]], "Step 2: <code>sorted()</code> leaves <code>entries</code> untouched and returns a new descending list."],
            [cellsHTML(["Lunch 12.75", "Coffee 4.5", "Bus 2.25"], { 0: "is-active", 1: "is-cmp", 2: "is-cmp" }, { 0: "top", 1: "*rest" }), ["is-act", "unpack"], { 3: "is-act" }, [[3, "top=('Lunch', 12.75)", "is-link", "rest=2 items"]], "Step 3: Starred unpacking assigns the first tuple to <code>top</code> and the remaining list to <code>rest</code>."],
            [cellsHTML(["Lunch 12.75", "Coffee 4.5", "Bus 2.25"], { 0: "is-done", 1: "is-done", 2: "is-out" }, { 0: ":2", 1: ":2" }), ["is-cmp", "slice"], { 4: "is-act" }, [[4, "by_cost[:2] (stop exclusive)", "is-true", "2 items"]], "Step 4: Slicing <code>[:2]</code> creates a shallow copy of indices <code>0</code> and <code>1</code>."],
            [rowChips([["top[0]='Lunch'", "is-done"], ["len(rest)=2", "is-cmp"], ["len(top2)=2", "is-cmp"]]), ["is-act", "print"], { 5: "is-act" }, [[5, "evaluate print args", "is-exec", "Lunch 2 2"]], "Step 5: All three results are ready without mutating the original <code>entries</code>."],
            [rowChips([["Lunch 2 2", "is-done"]]), ["is-done", "done"], { 5: "is-done" }, [[5, "stdout", "is-true", "Lunch 2 2"]], "<b>Conclusion.</b> Use <code>sorted()</code> for non-mutating sorts, <code>*rest</code> for clean unpacking, and slices for shallow sublists."],
        ]
    );

    /* 6. Dict & Set */
    reg(
        "py-dict-set-viz",
        "O(1) Dict Grouping and Set Difference",
        "Dict & Set",
        [
            "totals = {'food': 17.25}",
            "totals['coffee'] = totals.get('coffee', 0.0) + 4.5",
            "merged = totals | {'books': 15.0}",
            "extra = {'food', 'coffee'} - {'food', 'travel'}",
            "print(len(merged), extra)",
        ],
        [["lg-act", "hash lookup"], ["lg-done", "inserted/matched"], ["lg-cmp", "set diff"]],
        [
            [cellsHTML(["food: 17.25"], { 0: "is-done" }), ["is-act", "init"], { 1: "is-act" }, [[1, "1 key in dict", "is-exec", "len=1"]], "Step 1: <code>totals</code> starts with one key, <code>'food'</code>."],
            [rowChips([["totals.get('coffee', 0.0) -> 0.0", "is-cmp"], ["+ 4.5 = 4.5", "is-act"]]), ["is-cmp", ".get()"], { 2: "is-act" }, [[2, "'coffee' missing -> default 0.0", "is-true", "4.5"]], "Step 2: <code>.get()</code> avoids <code>KeyError</code> and supplies default <code>0.0</code>."],
            [cellsHTML(["food: 17.25", "coffee: 4.5"], { 0: "is-done", 1: "is-active" }), ["is-act", "insert"], { 2: "is-done" }, [[2, "O(1) hash insert", "is-true", "len=2"]], "Step 3: <code>'coffee'</code> is inserted in insertion order."],
            [cellsHTML(["food: 17.25", "coffee: 4.5", "books: 15.0"], { 0: "is-done", 1: "is-done", 2: "is-active" }), ["is-act", "merge |"], { 3: "is-act" }, [[3, "new dict via |", "is-link", "len=3"]], "Step 4: The merge operator <code>|</code> returns a new dict without mutating <code>totals</code>."],
            [rowChips([["{'food', 'coffee'}", "is-cmp"], ["- {'food', 'travel'}", "is-out"], ["-> {'coffee'}", "is-done"]]), ["is-cmp", "set diff"], { 4: "is-act" }, [[4, "O(len(left)) diff", "is-true", "{'coffee'}"]], "Step 5: Set difference <code>-</code> finds unexpected categories in linear time."],
            [rowChips([["3 {'coffee'}", "is-done"]]), ["is-done", "done"], { 5: "is-done" }, [[5, "stdout", "is-true", "3 {'coffee'}"]], "<b>Conclusion.</b> Hash-backed <code>dict</code> and <code>set</code> turn grouping, merging and membership checks into O(1) operations."],
        ]
    );

    /* 7. Comprehensions vs Generator Expressions */
    reg(
        "py-comp-gen-viz",
        "Streaming sum() Over a Generator Expression",
        "Lazy Generator",
        [
            "rows = [('Coffee', 4.5), ('Lunch', 12.75), ('Dinner', 24.0)]",
            "gen = (amt for _, amt in rows if amt >= 10)",
            "total = sum(gen)",
            "print(total)",
        ],
        [["lg-act", "current item"], ["lg-out", "filtered out"], ["lg-done", "accumulated"]],
        [
            [rowChips([["gen = <generator object>", "is-cmp"], ["RAM: O(1)", "is-done"]]), ["is-cmp", "create"], { 2: "is-act" }, [[2, "no items computed yet", "is-link", "lazy"]], "Step 1: Creating the generator expression does zero work and allocates no result list."],
            [cellsHTML(["4.5", "12.75", "24.0"], { 0: "is-out" }, { 0: "skip" }), ["is-out", "filter"], { 2: "is-cmp", 3: "is-act" }, [[2, "4.5 >= 10", "is-false", "skipped"]], "Step 2: <code>sum()</code> pulls item 1: <code>4.5 &lt; 10</code>, so it is skipped."],
            [cellsHTML(["4.5", "12.75", "24.0"], { 0: "is-out", 1: "is-active" }, { 1: "yield" }), ["is-act", "yield"], { 3: "is-act" }, [[2, "12.75 >= 10", "is-true", "total=12.75"]], "Step 3: <code>12.75</code> passes the filter and is added directly to <code>total</code>."],
            [cellsHTML(["4.5", "12.75", "24.0"], { 0: "is-out", 1: "is-done", 2: "is-active" }, { 2: "yield" }), ["is-act", "yield"], { 3: "is-act" }, [[2, "24.0 >= 10", "is-true", "total=36.75"]], "Step 4: <code>24.0</code> passes and updates <code>total</code> to <code>36.75</code>."],
            [rowChips([["StopIteration", "is-cmp"], ["total = 36.75", "is-done"]]), ["is-done", "exhausted"], { 3: "is-done" }, [[3, "generator exhausted", "is-true", "36.75"]], "Step 5: The generator raises <code>StopIteration</code>; <code>sum()</code> returns <code>36.75</code>."],
            [rowChips([["Output: 36.75 (0 temp list)", "is-done"]]), ["is-done", "done"], { 4: "is-done" }, [[4, "stdout", "is-true", "36.75"]], "<b>Conclusion.</b> Generator expressions compute one element at a time in O(1) memory, ideal for reductions."],
        ]
    );

    /* 8. Mutable Default Argument Trap */
    reg(
        "py-mutable-default-viz",
        "Why ledger=None Fixes the Mutable Default Trap",
        "Safe Default",
        [
            "def log_expense(item, ledger=None):",
            "    if ledger is None:",
            "        ledger = []",
            "    ledger.append(item)",
            "    return ledger",
            "a = log_expense('Coffee')",
            "b = log_expense('Bus')",
        ],
        [["lg-act", "executing"], ["lg-done", "fresh list"], ["lg-cmp", "check None"]],
        [
            [rowChips([["def-time default: None", "is-done"]]), ["is-act", "def"], { 1: "is-act" }, [[1, "default bound once to None", "is-true", "immutable"]], "Step 1: At <code>def</code> time, Python stores immutable <code>None</code> as the default."],
            [rowChips([["Call 1: item='Coffee'", "is-act"], ["ledger is None -> True", "is-cmp"]]), ["is-cmp", "call 1"], { 2: "is-act", 6: "is-cmp" }, [[2, "ledger is None", "is-true", "True"]], "Step 2: First call omits <code>ledger</code>, so <code>ledger is None</code> is <code>True</code>."],
            [cellsHTML(["Coffee"], { 0: "is-done" }, { 0: "list #1" }), ["is-done", "alloc 1"], { 3: "is-act", 4: "is-act" }, [[3, "new list #1 -> ['Coffee']", "is-true", "a"]], "Step 3: A fresh list is allocated for call 1 and returned as <code>a</code>."],
            [rowChips([["Call 2: item='Bus'", "is-act"], ["ledger is None -> True", "is-cmp"]]), ["is-cmp", "call 2"], { 2: "is-act", 7: "is-cmp" }, [[2, "ledger is None", "is-true", "True"]], "Step 4: Second call also starts with <code>ledger=None</code>."],
            [vstack([cellsHTML(["Coffee"], { 0: "is-done" }, { 0: "a" }), cellsHTML(["Bus"], { 0: "is-active" }, { 0: "b" })]), ["is-done", "alloc 2"], { 3: "is-act", 4: "is-act" }, [[3, "new list #2 -> ['Bus']", "is-true", "isolated"]], "Step 5: Call 2 gets its own independent list—zero leakage from call 1."],
            [rowChips([["a=['Coffee']", "is-done"], ["b=['Bus']", "is-done"]]), ["is-done", "done"], { 5: "is-done" }, [[5, "isolated lists", "is-true", "safe"]], "<b>Conclusion.</b> Always use <code>None</code> (or 3.15 <code>sentinel</code>) for mutable default arguments and allocate inside the body."],
        ]
    );

    /* 9. Exceptions flow */
    reg(
        "py-exceptions-viz",
        "try / except / else / finally on Valid vs Bad Input",
        "Exceptions",
        [
            "try:",
            "    val = float(raw)",
            "except ValueError as exc:",
            "    raise InvalidAmountError('bad') from exc",
            "else:",
            "    total = round(val * 1.08, 2)",
            "finally:",
            "    cleanup()",
        ],
        [["lg-act", "running"], ["lg-done", "success path"], ["lg-out", "error path"]],
        [
            [rowChips([["raw = '10.0'", "is-act"], ["try: float('10.0')", "is-cmp"]]), ["is-act", "try"], { 1: "is-cmp", 2: "is-act" }, [[2, "float('10.0')", "is-true", "10.0"]], "Step 1: On valid input <code>'10.0'</code>, <code>float(raw)</code> succeeds."],
            [rowChips([["except skipped", "is-cmp"], ["else: total = 10.8", "is-done"]]), ["is-done", "else"], { 5: "is-cmp", 6: "is-act" }, [[6, "no error -> run else", "is-true", "10.8"]], "Step 2: <code>else:</code> runs only when <code>try:</code> succeeded cleanly."],
            [rowChips([["finally: cleanup()", "is-done"]]), ["is-done", "finally"], { 7: "is-cmp", 8: "is-act" }, [[8, "always runs", "is-exec", "cleanup()"]], "Step 3: <code>finally:</code> runs cleanup before returning <code>10.8</code>."],
            [rowChips([["raw = 'abc'", "is-out"], ["ValueError raised!", "is-out"]]), ["is-out", "raise"], { 2: "is-out" }, [[2, "float('abc')", "is-false", "ValueError"]], "Step 4: Now try bad input <code>'abc'</code>: <code>float()</code> raises <code>ValueError</code>."],
            [rowChips([["except caught", "is-act"], ["raise ... from exc", "is-out"]]), ["is-out", "chain"], { 3: "is-cmp", 4: "is-act" }, [[4, "chaining preserves cause", "is-link", "__cause__"]], "Step 5: <code>except</code> translates to <code>InvalidAmountError</code> with <code>from exc</code>; <code>else:</code> is skipped."],
            [rowChips([["finally: cleanup() STILL runs", "is-done"]]), ["is-done", "done"], { 8: "is-done" }, [[8, "guaranteed teardown", "is-true", "cleaned"]], "<b>Conclusion.</b> Narrow <code>try:</code> + <code>else:</code> + <code>finally:</code> separates failure handling from happy-path and cleanup logic."],
        ]
    );

    /* 10. File I/O & JSON */
    reg(
        "py-file-io-viz",
        "Context-Managed JSON Serialisation",
        "File I/O",
        [
            "import json",
            "records = [{'item': 'Coffee', 'amount': 4.5}]",
            "with open('spend.json', 'w', encoding='utf-8') as f:",
            "    json.dump(records, f)",
            "# f.closed == True here",
        ],
        [["lg-act", "open handle"], ["lg-done", "flushed & closed"], ["lg-cmp", "JSON payload"]],
        [
            [rowChips([["records (Python list[dict])", "is-cmp"]]), ["is-act", "prepare"], { 2: "is-act" }, [[2, "in-memory Python data", "is-exec", "1 record"]], "Step 1: Start with structured Python dicts in memory."],
            [rowChips([["open('spend.json', 'w')", "is-act"], ["UTF-8 encoder", "is-cmp"]]), ["is-act", "__enter__"], { 3: "is-act" }, [[3, "OS file descriptor opened", "is-link", "f.closed=False"]], "Step 2: <code>with open(...)</code> acquires the OS file descriptor with UTF-8 encoding."],
            [rowChips([['[{"item": "Coffee", "amount": 4.5}]', "is-act"]]), ["is-act", "dump"], { 4: "is-act" }, [[4, "json.dump serialises text", "is-exec", "35 bytes"]], "Step 3: <code>json.dump()</code> streams UTF-8 JSON text into the file buffer."],
            [rowChips([["Buffer flushed to OS", "is-done"]]), ["is-cmp", "flush"], { 4: "is-done" }, [[4, "write complete", "is-true", "flushed"]], "Step 4: Leaving the <code>with</code> block triggers <code>f.__exit__()</code> automatically."],
            [rowChips([["f.close() called", "is-done"], ["f.closed == True", "is-done"]]), ["is-done", "__exit__"], { 5: "is-act" }, [[5, "handle closed cleanly", "is-true", "closed=True"]], "Step 5: The file descriptor is closed deterministically—even if an error occurred."],
            [rowChips([["spend.json saved safely", "is-done"]]), ["is-done", "done"], { 5: "is-done" }, [[5, "no leaked FD", "is-true", "safe"]], "<b>Conclusion.</b> Always pair <code>with open(..., encoding='utf-8')</code> with <code>pathlib.Path</code> and <code>json</code>/<code>csv</code>."],
        ]
    );

    /* 11. Class vs Instance Attribute Lookup */
    reg(
        "py-class-lookup-viz",
        "Resolving e.amount vs e.currency on an Expense Instance",
        "Class Lookup",
        [
            "class Expense:",
            "    currency = 'USD'",
            "    def __init__(self, amount):",
            "        self.amount = amount",
            "e = Expense(4.5)",
            "print(e.amount, e.currency)",
        ],
        [["lg-act", "checking"], ["lg-done", "found"], ["lg-cmp", "fallback to class"]],
        [
            [panesHTML([{ title: "Expense.__dict__", body: "currency: 'USD'\n__init__: <fn>" }, { title: "e.__dict__", body: "(creating...)" }], { 0: "is-done", 1: "is-act" }), ["is-act", "init"], { 3: "is-act", 4: "is-act" }, [[4, "self.amount = 4.5", "is-exec", "stored on e"]], "Step 1: <code>Expense(4.5)</code> allocates <code>e</code> and runs <code>__init__</code>."],
            [panesHTML([{ title: "Expense.__dict__", body: "currency: 'USD'" }, { title: "e.__dict__", body: "amount: 4.5" }], { 1: "is-done" }), ["is-done", "ready"], { 5: "is-done" }, [[5, "e.__dict__ = {'amount': 4.5}", "is-true", "bound"]], "Step 2: Instance data lives in <code>e.__dict__</code>; shared defaults live on <code>Expense</code>."],
            [panesHTML([{ title: "Expense.__dict__", body: "currency: 'USD'" }, { title: "e.__dict__", body: "amount: 4.5  <-- HIT" }], { 1: "is-act" }), ["is-act", "e.amount"], { 6: "is-act" }, [[6, "'amount' in e.__dict__", "is-true", "4.5"]], "Step 3: Reading <code>e.amount</code> hits <code>e.__dict__</code> immediately."],
            [panesHTML([{ title: "Expense.__dict__", body: "currency: 'USD'" }, { title: "e.__dict__", body: "amount: 4.5  (miss)" }], { 1: "is-out" }), ["is-cmp", "e.currency"], { 6: "is-cmp" }, [[6, "'currency' in e.__dict__", "is-false", "miss"]], "Step 4: Reading <code>e.currency</code> misses <code>e.__dict__</code>, so Python checks <code>type(e)</code>."],
            [panesHTML([{ title: "Expense.__dict__", body: "currency: 'USD'  <-- HIT" }, { title: "e.__dict__", body: "amount: 4.5" }], { 0: "is-done" }), ["is-done", "class hit"], { 6: "is-done" }, [[6, "'currency' in Expense.__dict__", "is-true", "'USD'"]], "Step 5: Found <code>'USD'</code> on <code>Expense</code>."],
            [rowChips([["Output: 4.5 USD", "is-done"]]), ["is-done", "done"], { 6: "is-done" }, [[6, "stdout", "is-true", "4.5 USD"]], "<b>Conclusion.</b> Instance attributes live per object in <code>__dict__</code>; methods and shared constants live once on the class."],
        ]
    );

    /* 12. Dataclasses & StrEnum */
    reg(
        "py-dataclass-viz",
        "Auto-Generated Methods on @dataclass(frozen=True, slots=True)",
        "Dataclass",
        [
            "@dataclass(frozen=True, slots=True)",
            "class Entry:",
            "    name: str",
            "    cents: int",
            "e1 = Entry('Coffee', 450)",
            "e2 = Entry('Coffee', 450)",
            "print(e1 == e2, hash(e1) == hash(e2))",
        ],
        [["lg-act", "generated"], ["lg-done", "verified"], ["lg-out", "blocked mutation"]],
        [
            [rowChips([["__init__", "is-act"], ["__repr__", "is-act"], ["__eq__", "is-act"], ["__hash__", "is-act"]]), ["is-act", "decorate"], { 1: "is-act" }, [[1, "frozen=True + slots=True", "is-exec", "4 dunders + slots"]], "Step 1: <code>@dataclass</code> generates <code>__init__</code>, <code>__repr__</code>, <code>__eq__</code>, <code>__hash__</code> and <code>__slots__</code>."],
            [rowChips([["e1 = Entry('Coffee', 450)", "is-done"], ["no __dict__", "is-cmp"]]), ["is-done", "alloc e1"], { 5: "is-act" }, [[5, "slotted immutable instance", "is-true", "compact RAM"]], "Step 2: <code>e1</code> stores fields in compact C slots with no per-instance <code>__dict__</code>."],
            [rowChips([["e2 = Entry('Coffee', 450)", "is-done"]]), ["is-done", "alloc e2"], { 6: "is-act" }, [[6, "second instance", "is-true", "same fields"]], "Step 3: <code>e2</code> holds identical field values."],
            [rowChips([["e1 == e2 -> True", "is-done"], ["hash(e1) == hash(e2) -> True", "is-done"]]), ["is-cmp", "compare"], { 7: "is-act" }, [[7, "value equality & hash", "is-true", "True True"]], "Step 4: Value-based <code>__eq__</code> and <code>__hash__</code> make <code>Entry</code> usable in sets and dicts."],
            [rowChips([["e1.cents = 500 -> FrozenInstanceError", "is-out"]]), ["is-out", "immutable"], { 1: "is-cmp" }, [[1, "mutation attempt blocked", "is-false", "FrozenInstanceError"]], "Step 5: Attempting to mutate <code>e1.cents</code> raises <code>FrozenInstanceError</code>."],
            [rowChips([["Output: True True", "is-done"]]), ["is-done", "done"], { 7: "is-done" }, [[7, "stdout", "is-true", "True True"]], "<b>Conclusion.</b> <code>@dataclass(frozen=True, slots=True)</code> gives you concise, compact, hashable value objects."],
        ]
    );

    /* 13. Modules & __name__ == '__main__' */
    reg(
        "py-import-main-viz",
        "How __name__ Changes Between Direct Run and Import",
        "Module Guard",
        [
            "def format_usd(amt):",
            "    return f'${amt:.2f}'",
            "if __name__ == '__main__':",
            "    print(format_usd(19.5))",
        ],
        [["lg-act", "running"], ["lg-done", "executed"], ["lg-cmp", "imported silently"]],
        [
            [rowChips([["python3 spendbook.py", "is-act"], ["__name__ = '__main__'", "is-act"]]), ["is-act", "script mode"], { 3: "is-act" }, [[3, "'__main__' == '__main__'", "is-true", "True"]], "Step 1: Running the file directly sets <code>__name__ = '__main__'</code>."],
            [rowChips([["CLI block runs", "is-done"], ["Output: $19.50", "is-done"]]), ["is-done", "runs CLI"], { 4: "is-act" }, [[4, "format_usd(19.5)", "is-true", "$19.50"]], "Step 2: The guarded CLI block executes and prints <code>$19.50</code>."],
            [rowChips([["import spendbook", "is-cmp"], ["__name__ = 'spendbook'", "is-cmp"]]), ["is-cmp", "import mode"], { 1: "is-act" }, [[1, "function defined", "is-link", "reusable"]], "Step 3: Now another file runs <code>import spendbook</code>; <code>__name__</code> becomes <code>'spendbook'</code>."],
            [rowChips([["'spendbook' == '__main__' -> False", "is-out"]]), ["is-out", "guard false"], { 3: "is-out" }, [[3, "guard skipped", "is-false", "False"]], "Step 4: The <code>if __name__ == '__main__':</code> check is <code>False</code>."],
            [rowChips([["CLI print skipped", "is-cmp"], ["format_usd available", "is-done"]]), ["is-done", "clean import"], { 4: "is-out", 1: "is-done" }, [[1, "caller uses spendbook.format_usd", "is-true", "no side effect"]], "Step 5: No unwanted CLI output runs during import or <code>pytest</code> collection."],
            [rowChips([["Dual-use module ready", "is-done"]]), ["is-done", "done"], { 3: "is-done" }, [[3, "best practice", "is-true", "guarded"]], "<b>Conclusion.</b> Always guard script entry code with <code>if __name__ == '__main__':</code> so modules stay safely importable."],
        ]
    );

    /* 14. Standard Library Essentials */
    reg(
        "py-stdlib-viz",
        "Counting & Grouping Spendbook Data with collections",
        "collections",
        [
            "from collections import Counter, defaultdict",
            "cats = ['food', 'travel', 'food', 'food']",
            "top = Counter(cats).most_common(1)",
            "grouped = defaultdict(list)",
            "grouped['food'].append(4.5)",
            "print(top, dict(grouped))",
        ],
        [["lg-act", "tallying"], ["lg-done", "result"], ["lg-cmp", "auto-init"]],
        [
            [cellsHTML(["food", "travel", "food", "food"], { 0: "is-active", 1: "is-active", 2: "is-active", 3: "is-active" }), ["is-act", "scan"], { 2: "is-act" }, [[2, "4 category tags", "is-exec", "input"]], "Step 1: Feed category tags directly into <code>Counter</code>."],
            [rowChips([["food: 3", "is-done"], ["travel: 1", "is-cmp"]]), ["is-act", "Counter"], { 3: "is-act" }, [[3, "O(N) frequency tally", "is-true", "{'food': 3, 'travel': 1}"]], "Step 2: <code>Counter</code> tallies all occurrences in one C-speed pass."],
            [rowChips([["most_common(1) -> [('food', 3)]", "is-done"]]), ["is-done", "top 1"], { 3: "is-done" }, [[3, "top category", "is-true", "[('food', 3)]"]], "Step 3: <code>.most_common(1)</code> returns the top category cleanly."],
            [rowChips([["grouped['food'] missing -> list()", "is-cmp"]]), ["is-cmp", "defaultdict"], { 4: "is-cmp", 5: "is-act" }, [[5, "missing key auto-creates []", "is-link", "no KeyError"]], "Step 4: <code>defaultdict(list)</code> automatically creates <code>[]</code> on first access."],
            [rowChips([["grouped['food'] = [4.5]", "is-done"]]), ["is-done", "append"], { 5: "is-done" }, [[5, "appended 4.5", "is-true", "{'food': [4.5]}"]], "Step 5: No manual <code>if k not in d:</code> boilerplate needed."],
            [rowChips([["[('food', 3)] {'food': [4.5]}", "is-done"]]), ["is-done", "done"], { 6: "is-done" }, [[6, "stdout", "is-true", "printed"]], "<b>Conclusion.</b> <code>Counter</code>, <code>defaultdict</code> and <code>deque</code> eliminate repetitive loop boilerplate cleanly."],
        ]
    );

    /* 15. Reading Tracebacks & Debugging */
    reg(
        "py-debug-test-viz",
        "Reading a Traceback Bottom-Up and Locking the Fix with pytest",
        "Debug & Test",
        [
            "def compute_total(amounts):",
            "    return round(sum(amounts), 2)",
            "def test_compute_total():",
            "    assert compute_total([4.5, 12.75]) == 17.25",
            "    assert compute_total([]) == 0",
            "test_compute_total()",
        ],
        [["lg-out", "crash line"], ["lg-act", "inspect"], ["lg-done", "test passes"]],
        [
            [rowChips([["1. Read bottom: TypeError", "is-out"]]), ["is-out", "traceback"], { 2: "is-out" }, [[2, "start at last line of traceback", "is-false", "symptom"]], "Step 1: Always start at the bottom line of a traceback to see the exception type and message."],
            [rowChips([["2. Climb to compute_total()", "is-act"]]), ["is-act", "locate"], { 1: "is-act", 2: "is-act" }, [[2, "find first frame in your code", "is-exec", "root cause"]], "Step 2: Walk upward to the first frame inside your own code."],
            [rowChips([["3. Print f'{amounts=}' / breakpoint()", "is-cmp"]]), ["is-cmp", "inspect"], { 2: "is-cmp" }, [[2, "inspect live values", "is-link", "[4.5, 12.75]"]], "Step 3: Inspect the exact inputs with <code>f'{x=}'</code> or <code>breakpoint()</code>."],
            [rowChips([["assert compute_total([4.5, 12.75]) == 17.25", "is-done"]]), ["is-act", "test 1"], { 4: "is-act" }, [[4, "17.25 == 17.25", "is-true", "PASS"]], "Step 4: Write a <code>pytest</code> assertion covering the normal case."],
            [rowChips([["assert compute_total([]) == 0", "is-done"]]), ["is-act", "edge case"], { 5: "is-act" }, [[5, "0 == 0", "is-true", "PASS"]], "Step 5: Add the empty-input edge case so the bug can never regress."],
            [rowChips([["2 assertions passed", "is-done"]]), ["is-done", "done"], { 6: "is-done" }, [[6, "suite green", "is-true", "OK"]], "<b>Conclusion.</b> Read tracebacks bottom-up, inspect live state, and lock every fix with a repeatable test."],
        ]
    );

    /* 16. Data Model / Dunders */
    reg(
        "py-dunder-viz",
        "How Money(450) + Money(1275) Dispatches to __add__",
        "Data Model",
        [
            "class Money:",
            "    def __init__(self, cents): self.cents = cents",
            "    def __add__(self, other):",
            "        if not isinstance(other, Money): return NotImplemented",
            "        return Money(self.cents + other.cents)",
            "total = Money(450) + Money(1275)",
        ],
        [["lg-act", "dispatch"], ["lg-cmp", "type check"], ["lg-done", "new Money"]],
        [
            [rowChips([["Money(450) + Money(1275)", "is-act"]]), ["is-act", "operator +"], { 6: "is-act" }, [[6, "Python looks up type(a).__add__", "is-exec", "Money.__add__"]], "Step 1: The <code>+</code> operator looks up <code>__add__</code> on the left operand's class."],
            [rowChips([["isinstance(other, Money) -> True", "is-cmp"]]), ["is-cmp", "check"], { 4: "is-act" }, [[4, "other is Money(1275)", "is-true", "True"]], "Step 2: Verify the right operand is a compatible <code>Money</code> instance."],
            [rowChips([["450 + 1275 = 1725", "is-act"]]), ["is-act", "compute"], { 5: "is-act" }, [[5, "return Money(1725)", "is-exec", "new instance"]], "Step 3: Return a new <code>Money(1725)</code> without mutating either operand."],
            [rowChips([["Money(450) + 5 -> NotImplemented", "is-cmp"]]), ["is-cmp", "fallback"], { 4: "is-cmp" }, [[4, "isinstance(5, Money) is False", "is-false", "NotImplemented"]], "Step 4: If given an incompatible type like <code>5</code>, return <code>NotImplemented</code>."],
            [rowChips([["int.__radd__(5, Money) -> NotImplemented", "is-out"], ["-> TypeError", "is-out"]]), ["is-out", "TypeError"], { 4: "is-out" }, [[4, "both sides declined", "is-false", "TypeError"]], "Step 5: Python tries <code>int.__radd__</code>; when both return <code>NotImplemented</code>, Python raises <code>TypeError</code>."],
            [rowChips([["total = Money(1725)", "is-done"]]), ["is-done", "done"], { 6: "is-done" }, [[6, "idiomatic operator", "is-true", "Money(1725)"]], "<b>Conclusion.</b> Implement class dunders and return <code>NotImplemented</code> on unsupported types so reflected operators work."],
        ]
    );

    /* 17. Generators & yield */
    reg(
        "py-generator-viz",
        "Pausing and Resuming State Across yield",
        "Generator",
        [
            "def running_totals(amounts):",
            "    total = 0.0",
            "    for amt in amounts:",
            "        total += amt",
            "        yield round(total, 2)",
            "g = running_totals([4.5, 12.75, 2.25])",
        ],
        [["lg-act", "resumed"], ["lg-cmp", "paused at yield"], ["lg-done", "yielded value"]],
        [
            [rowChips([["g = <generator object>", "is-cmp"], ["body not started", "is-cmp"]]), ["is-cmp", "created"], { 6: "is-act" }, [[6, "frame allocated, paused at top", "is-link", "lazy"]], "Step 1: Calling a generator function returns a generator object without running its body yet."],
            [cellsHTML(["4.5", "12.75", "2.25"], { 0: "is-active" }, { 0: "amt" }), ["is-act", "next(g) #1"], { 4: "is-act", 5: "is-act" }, [[5, "yield 4.5 (frame pauses)", "is-true", "4.5"]], "Step 2: First <code>next(g)</code> runs to <code>yield 4.5</code> and freezes <code>total=4.5</code>."],
            [cellsHTML(["4.5", "12.75", "2.25"], { 0: "is-done", 1: "is-active" }, { 1: "amt" }), ["is-act", "next(g) #2"], { 4: "is-act", 5: "is-act" }, [[5, "resumes -> yield 17.25", "is-true", "17.25"]], "Step 3: Second <code>next(g)</code> resumes right after <code>yield</code> and yields <code>17.25</code>."],
            [cellsHTML(["4.5", "12.75", "2.25"], { 0: "is-done", 1: "is-done", 2: "is-active" }, { 2: "amt" }), ["is-act", "next(g) #3"], { 4: "is-act", 5: "is-act" }, [[5, "resumes -> yield 19.5", "is-true", "19.5"]], "Step 4: Third <code>next(g)</code> adds <code>2.25</code> and yields <code>19.5</code>."],
            [rowChips([["StopIteration raised", "is-cmp"]]), ["is-cmp", "exhausted"], { 3: "is-done" }, [[3, "loop ended -> StopIteration", "is-false", "done"]], "Step 5: Fourth <code>next(g)</code> exits the loop and raises <code>StopIteration</code>."],
            [rowChips([["Yielded: 4.5, 17.25, 19.5 (O(1) RAM)", "is-done"]]), ["is-done", "done"], { 5: "is-done" }, [[5, "stream complete", "is-true", "O(1) RAM"]], "<b>Conclusion.</b> Generators pause local variables at each <code>yield</code>, streaming arbitrarily large sequences in O(1) memory."],
        ]
    );

    /* 18. Decorators */
    reg(
        "py-decorator-viz",
        "Definition-Time Wrapping vs Call-Time Execution",
        "Decorator",
        [
            "def audit(fn):",
            "    @wraps(fn)",
            "    def wrapper(*args):",
            "        res = fn(*args)",
            "        return f'[audited] {res}'",
            "    return wrapper",
            "@audit",
            "def fmt(name): return name.upper()",
        ],
        [["lg-cmp", "def time"], ["lg-act", "call time"], ["lg-done", "returned"]],
        [
            [rowChips([["@audit runs at def time", "is-cmp"], ["fmt = audit(fmt)", "is-act"]]), ["is-cmp", "def time"], { 7: "is-act", 1: "is-act" }, [[7, "rebinds fmt -> wrapper", "is-link", "wrapped"]], "Step 1: At definition time, Python calls <code>audit(fmt)</code> and rebinds <code>fmt</code> to <code>wrapper</code>."],
            [rowChips([["@wraps copies __name__='fmt'", "is-done"]]), ["is-done", "@wraps"], { 2: "is-act" }, [[2, "metadata preserved", "is-true", "fmt.__name__=='fmt'"]], "Step 2: <code>@wraps(fn)</code> copies <code>__name__</code>, <code>__doc__</code> and signature onto <code>wrapper</code>."],
            [rowChips([["Caller invokes fmt('coffee')", "is-act"]]), ["is-act", "call"], { 3: "is-act" }, [[3, "enters wrapper('coffee')", "is-exec", "intercepted"]], "Step 3: At call time, calling <code>fmt('coffee')</code> actually enters <code>wrapper</code>."],
            [rowChips([["fn('coffee') -> 'COFFEE'", "is-done"]]), ["is-act", "delegate"], { 4: "is-act", 8: "is-cmp" }, [[4, "original fn runs", "is-true", "'COFFEE'"]], "Step 4: <code>wrapper</code> delegates to the original <code>fn</code> captured in its closure."],
            [rowChips([["'[audited] COFFEE'", "is-act"]]), ["is-act", "transform"], { 5: "is-act" }, [[5, "wrapper formats output", "is-exec", "post-hook"]], "Step 5: <code>wrapper</code> adds the audit prefix and returns the result."],
            [rowChips([["Result: '[audited] COFFEE'", "is-done"]]), ["is-done", "done"], { 5: "is-done" }, [[5, "clean cross-cutting", "is-true", "done"]], "<b>Conclusion.</b> Decorators wrap functions at import/def time; always use <code>@functools.wraps</code> to keep introspection intact."],
        ]
    );

    /* 19. Context Managers */
    reg(
        "py-context-manager-viz",
        "Transaction Rollback Inside a @contextmanager",
        "Context Manager",
        [
            "@contextmanager",
            "def transaction(ledger):",
            "    snap = ledger.copy()",
            "    try: yield ledger",
            "    except Exception:",
            "        ledger[:] = snap",
            "        raise",
        ],
        [["lg-act", "active"], ["lg-out", "error -> rollback"], ["lg-done", "restored"]],
        [
            [cellsHTML(["Coffee"], { 0: "is-done" }, { 0: "snap" }), ["is-act", "__enter__"], { 3: "is-act" }, [[3, "snapshot saved", "is-exec", "['Coffee']"]], "Step 1: Entering <code>with transaction(entries)</code> saves a snapshot before <code>yield</code>."],
            [cellsHTML(["Coffee", "BadItem"], { 0: "is-done", 1: "is-active" }, { 1: "added" }), ["is-act", "with body"], { 4: "is-act" }, [[4, "body appends 'BadItem'", "is-link", "2 items"]], "Step 2: Control yields into the <code>with</code> body, which appends <code>'BadItem'</code>."],
            [rowChips([["ValueError('corrupt row') raised!", "is-out"]]), ["is-out", "exception"], { 4: "is-out" }, [[4, "exception thrown back into yield", "is-false", "ValueError"]], "Step 3: The <code>with</code> body raises <code>ValueError</code>; Python throws it into the paused <code>yield</code>."],
            [rowChips([["except Exception: caught", "is-act"]]), ["is-act", "rollback"], { 5: "is-cmp", 6: "is-act" }, [[6, "ledger[:] = snap", "is-exec", "restoring"]], "Step 4: The <code>except</code> block restores <code>ledger</code> in place from <code>snap</code>."],
            [cellsHTML(["Coffee"], { 0: "is-done" }, { 0: "restored" }), ["is-done", "re-raise"], { 7: "is-act" }, [[7, "re-raises ValueError", "is-link", "caller notified"]], "Step 5: <code>raise</code> re-propagates the exception so errors are never hidden silently."],
            [rowChips([["entries == ['Coffee'] (clean rollback)", "is-done"]]), ["is-done", "done"], { 6: "is-done" }, [[6, "state intact", "is-true", "atomic"]], "<b>Conclusion.</b> Context managers guarantee deterministic cleanup or rollback even when exceptions interrupt a block."],
        ]
    );

    /* 20. Descriptors & Attribute Lookup */
    reg(
        "py-descriptor-viz",
        "Descriptor Validation on e.amount = 4.5 vs -2",
        "Descriptor",
        [
            "class PositiveAmount:",
            "    def __get__(self, obj, t=None): return obj._amount",
            "    def __set__(self, obj, val):",
            "        if val <= 0: raise ValueError('positive!')",
            "        obj._amount = val",
            "e = Expense(); e.amount = 4.5",
        ],
        [["lg-act", "descriptor hook"], ["lg-done", "valid stored"], ["lg-out", "rejected"]],
        [
            [rowChips([["e.amount = 4.5", "is-act"], ["Data descriptor found on Expense", "is-cmp"]]), ["is-act", "__set__"], { 6: "is-act", 3: "is-cmp" }, [[3, "PositiveAmount.__set__(e, 4.5)", "is-exec", "intercepted"]], "Step 1: Assigning <code>e.amount = 4.5</code> invokes the data descriptor's <code>__set__</code>."],
            [rowChips([["4.5 <= 0 -> False (valid)", "is-done"]]), ["is-cmp", "validate"], { 4: "is-cmp" }, [[4, "4.5 <= 0", "is-false", "valid"]], "Step 2: Validation passes because <code>4.5 &gt; 0</code>."],
            [rowChips([["e.__dict__['_amount'] = 4.5", "is-done"]]), ["is-done", "store"], { 5: "is-act" }, [[5, "stored on instance", "is-true", "4.5"]], "Step 3: The descriptor stores the validated value on <code>e._amount</code>."],
            [rowChips([["Read e.amount -> __get__(e)", "is-act"], ["returns 4.5", "is-done"]]), ["is-act", "__get__"], { 2: "is-act" }, [[2, "data desc beats __dict__", "is-true", "4.5"]], "Step 4: Reading <code>e.amount</code> hits <code>__get__</code> first (data descriptors outrank <code>__dict__</code>)."],
            [rowChips([["e.amount = -2 -> ValueError!", "is-out"]]), ["is-out", "rejected"], { 4: "is-out" }, [[4, "-2 <= 0", "is-true", "ValueError"]], "Step 5: Assigning <code>-2</code> is blocked immediately before corrupting state."],
            [rowChips([["Reusable validation across classes", "is-done"]]), ["is-done", "done"], { 5: "is-done" }, [[5, "descriptor protocol", "is-true", "clean"]], "<b>Conclusion.</b> Data descriptors (including <code>@property</code>) intercept both reads and writes with higher priority than <code>obj.__dict__</code>."],
        ]
    );

    /* 21. C3 MRO & super() */
    reg(
        "py-mro-viz",
        "Walking the C3 MRO on Diamond Inheritance D(B, C)",
        "C3 MRO",
        [
            "class A: pass",
            "class B(A): pass",
            "class C(A): pass",
            "class D(B, C): pass",
            "mro = [c.__name__ for c in D.__mro__]",
            "print(mro)",
        ],
        [["lg-act", "visiting"], ["lg-done", "visited once"], ["lg-cmp", "base"]],
        [
            [cellsHTML(["D", "B", "C", "A", "object"], { 0: "is-active" }, { 0: "start" }), ["is-act", "step 1"], { 4: "is-act" }, [[4, "MRO starts at D", "is-exec", "D"]], "Step 1: Lookup on an instance of <code>D</code> always starts at <code>D</code>."],
            [cellsHTML(["D", "B", "C", "A", "object"], { 0: "is-done", 1: "is-active" }, { 1: "super()" }), ["is-act", "step 2"], { 2: "is-act" }, [[2, "left base B comes next", "is-exec", "B"]], "Step 2: <code>super()</code> in <code>D</code> moves to the left base <code>B</code>."],
            [cellsHTML(["D", "B", "C", "A", "object"], { 0: "is-done", 1: "is-done", 2: "is-active" }, { 2: "super()" }), ["is-act", "step 3"], { 3: "is-act" }, [[3, "B's super() goes to C (not A!)", "is-link", "C"]], "Step 3: Crucially, <code>super()</code> in <code>B</code> moves to <code>C</code>—preserving C's priority over <code>A</code>."],
            [cellsHTML(["D", "B", "C", "A", "object"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-active" }, { 3: "once" }), ["is-act", "step 4"], { 1: "is-act" }, [[1, "shared base A visited ONCE", "is-true", "A"]], "Step 4: <code>C</code> delegates to <code>A</code>, so <code>A</code> executes exactly once."],
            [cellsHTML(["D", "B", "C", "A", "object"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-cmp" }), ["is-cmp", "root"], { 5: "is-act" }, [[5, "terminates at object", "is-true", "5 classes"]], "Step 5: Every Python class MRO terminates at <code>object</code>."],
            [rowChips([["['D', 'B', 'C', 'A', 'object']", "is-done"]]), ["is-done", "done"], { 6: "is-done" }, [[6, "stdout", "is-true", "diamond solved"]], "<b>Conclusion.</b> C3 MRO + cooperative <code>super()</code> guarantees every class in a diamond hierarchy runs once in deterministic order."],
        ]
    );

    /* 22. Type Hints & Static Narrowing */
    reg(
        "py-typing-viz",
        "Static Type Narrowing with isinstance / None Check",
        "Type Narrowing",
        [
            "def label(cat: str | None) -> str:",
            "    if cat is None:",
            "        return 'uncategorized'",
            "    return cat.upper()",
            "print(label('food'), label(None))",
        ],
        [["lg-cmp", "union type"], ["lg-act", "narrowing"], ["lg-done", "type-safe"]],
        [
            [rowChips([["cat: str | None", "is-cmp"]]), ["is-cmp", "union"], { 1: "is-act" }, [[1, "mypy sees str | None", "is-link", "union"]], "Step 1: At function entry, static checkers know <code>cat</code> might be <code>str</code> or <code>None</code>."],
            [rowChips([["cat.upper() here -> ERROR!", "is-out"]]), ["is-out", "unsafe"], { 2: "is-cmp" }, [[2, "None has no .upper()", "is-false", "flagged in CI"]], "Step 2: Calling <code>cat.upper()</code> before checking <code>None</code> is caught statically before running."],
            [rowChips([["if cat is None:", "is-act"], ["returns 'uncategorized'", "is-done"]]), ["is-act", "guard"], { 2: "is-act", 3: "is-act" }, [[2, "handles None branch", "is-true", "early return"]], "Step 3: The <code>is None</code> guard handles the <code>None</code> branch with an early return."],
            [rowChips([["cat narrowed to: str", "is-done"]]), ["is-done", "narrowed"], { 4: "is-act" }, [[4, "mypy narrows cat -> str", "is-true", "safe .upper()"]], "Step 4: On line 4, the checker proves <code>cat</code> can only be <code>str</code>, so <code>cat.upper()</code> is safe."],
            [rowChips([["CPython runs with 0 hint overhead", "is-cmp"]]), ["is-cmp", "runtime"], { 5: "is-act" }, [[5, "PEP 649 deferred annotations", "is-exec", "fast"]], "Step 5: At runtime, CPython executes directly without runtime type-checking overhead."],
            [rowChips([["Output: FOOD uncategorized", "is-done"]]), ["is-done", "done"], { 5: "is-done" }, [[5, "stdout", "is-true", "bug prevented"]], "<b>Conclusion.</b> Type hints + narrowing guards catch <code>None</code> and type mismatches statically while keeping runtime fast."],
        ]
    );

    /* 23. GIL & ThreadPoolExecutor */
    reg(
        "py-gil-threads-viz",
        "Overlapping Blocking I/O with ThreadPoolExecutor",
        "Thread Pool",
        [
            "from concurrent.futures import ThreadPoolExecutor",
            "def fetch_rate(cur): return cur, rates[cur]",
            "with ThreadPoolExecutor(max_workers=3) as pool:",
            "    res = dict(pool.map(fetch_rate, ['EUR', 'GBP', 'JPY']))",
            "print(len(res))",
        ],
        [["lg-act", "GIL held / running"], ["lg-cmp", "I/O wait (GIL released)"], ["lg-done", "result ready"]],
        [
            [rowChips([["Worker 1: EUR", "is-act"], ["Worker 2: GBP", "is-act"], ["Worker 3: JPY", "is-act"]]), ["is-act", "submit"], { 3: "is-act", 4: "is-act" }, [[4, "3 tasks dispatched to pool", "is-exec", "3 threads"]], "Step 1: <code>pool.map()</code> dispatches three I/O tasks across 3 worker threads."],
            [rowChips([["W1: socket wait (no GIL)", "is-cmp"], ["W2: acquires GIL", "is-act"], ["W3: queued", ""]]), ["is-cmp", "GIL release"], { 2: "is-act" }, [[2, "W1 releases GIL on I/O", "is-link", "W2 starts"]], "Step 2: When Worker 1 blocks on network I/O, CPython releases the GIL immediately."],
            [rowChips([["W1: waiting", "is-cmp"], ["W2: waiting", "is-cmp"], ["W3: waiting", "is-cmp"]]), ["is-cmp", "overlap"], { 2: "is-cmp" }, [[2, "all 3 waits overlap!", "is-true", "~1x latency"]], "Step 3: All three blocking calls wait concurrently instead of back-to-back."],
            [rowChips([["W1: 0.92", "is-done"], ["W2: 0.79", "is-done"], ["W3: 150.0", "is-done"]]), ["is-done", "collect"], { 4: "is-done" }, [[4, "results gathered in order", "is-true", "3 rates"]], "Step 4: Each thread re-acquires the GIL briefly to return its Python tuple."],
            [rowChips([["with exits -> pool.shutdown(wait=True)", "is-done"]]), ["is-done", "shutdown"], { 3: "is-done" }, [[3, "threads joined cleanly", "is-true", "clean"]], "Step 5: Leaving the <code>with</code> block joins all worker threads cleanly."],
            [rowChips([["Output: 3 (EUR, GBP, JPY)", "is-done"]]), ["is-done", "done"], { 5: "is-done" }, [[5, "stdout", "is-true", "3"]], "<b>Conclusion.</b> <code>ThreadPoolExecutor</code> overlaps blocking I/O cleanly because CPython releases the GIL during I/O waits."],
        ]
    );

    /* 24. asyncio Event Loop & TaskGroup */
    reg(
        "py-asyncio-viz",
        "Cooperative Concurrency with asyncio.TaskGroup",
        "asyncio",
        [
            "async def main():",
            "    async with asyncio.TaskGroup() as tg:",
            "        t1 = tg.create_task(fetch('Coffee', 4.5))",
            "        t2 = tg.create_task(fetch('Lunch', 12.75))",
            "    return [t1.result(), t2.result()]",
        ],
        [["lg-act", "running on loop"], ["lg-cmp", "paused at await"], ["lg-done", "completed"]],
        [
            [rowChips([["Event Loop (1 thread)", "is-act"], ["t1 scheduled", "is-cmp"], ["t2 scheduled", "is-cmp"]]), ["is-act", "schedule"], { 2: "is-cmp", 3: "is-act", 4: "is-act" }, [[3, "both tasks queued on loop", "is-exec", "2 tasks"]], "Step 1: <code>tg.create_task()</code> schedules both coroutines on the single-threaded event loop."],
            [rowChips([["t1: running -> await sleep", "is-act"], ["t2: ready", "is-cmp"]]), ["is-act", "t1 yields"], { 3: "is-act" }, [[3, "t1 pauses at await", "is-link", "yields control"]], "Step 2: <code>t1</code> starts and yields control back to the loop at its <code>await</code>."],
            [rowChips([["t1: awaiting I/O", "is-cmp"], ["t2: running -> await sleep", "is-act"]]), ["is-act", "t2 yields"], { 4: "is-act" }, [[4, "t2 starts immediately", "is-link", "overlap"]], "Step 3: The loop immediately runs <code>t2</code> while <code>t1</code> is waiting."],
            [rowChips([["t1: awaiting", "is-cmp"], ["t2: awaiting", "is-cmp"]]), ["is-cmp", "epoll wait"], { 2: "is-cmp" }, [[2, "OS notifies when ready", "is-true", "0% CPU spin"]], "Step 4: Both tasks wait concurrently with zero OS thread switching."],
            [rowChips([["t1: ('Coffee', 4.5)", "is-done"], ["t2: ('Lunch', 12.75)", "is-done"]]), ["is-done", "TaskGroup exit"], { 2: "is-done" }, [[2, "all tasks finished", "is-true", "joined"]], "Step 5: Exiting <code>async with TaskGroup</code> waits until every child task finishes."],
            [rowChips([["[('Coffee', 4.5), ('Lunch', 12.75)]", "is-done"]]), ["is-done", "done"], { 5: "is-done" }, [[5, "structured result", "is-true", "1x latency"]], "<b>Conclusion.</b> <code>asyncio.TaskGroup</code> runs concurrent I/O on one thread and cancels sibling tasks automatically on error."],
        ]
    );

    /* 25. Multi-Core Parallelism */
    reg(
        "py-parallel-choice-viz",
        "Choosing Processes vs Subinterpreters vs Free-Threaded",
        "Multi-Core",
        [
            "# Workload: pure-Python CPU sum across 4 chunks",
            "with ProcessPoolExecutor(max_workers=4) as pool:",
            "    parts = list(pool.map(square_sum, chunks))",
            "total = sum(parts)",
        ],
        [["lg-act", "core busy"], ["lg-cmp", "IPC / sharing"], ["lg-done", "parallel result"]],
        [
            [barsHTML([25, 25, 25, 25], { 0: "is-act", 1: "is-act", 2: "is-act", 3: "is-act" }), ["is-act", "split"], { 1: "is-act" }, [[1, "4 equal CPU chunks", "is-exec", "4 cores"]], "Step 1: Split the CPU-heavy task into 4 independent chunks."],
            [rowChips([["Core 0: P0 (GIL 0)", "is-act"], ["Core 1: P1 (GIL 1)", "is-act"], ["Core 2: P2", "is-act"], ["Core 3: P3", "is-act"]]), ["is-act", "multiprocessing"], { 2: "is-act", 3: "is-act" }, [[2, "4 OS processes, 4 GILs", "is-true", "true parallel"]], "Step 2: <code>ProcessPoolExecutor</code> runs 4 separate processes—each with its own GIL."],
            [rowChips([["Pickle input -> child", "is-cmp"], ["Pickle output -> parent", "is-cmp"]]), ["is-cmp", "IPC cost"], { 3: "is-cmp" }, [[3, "serialisation overhead", "is-link", "coarse tasks"]], "Step 3: Keep tasks coarse-grained so pickling overhead stays tiny compared to CPU work."],
            [rowChips([["Alt 1: concurrent.interpreters (3.14+)", "is-cmp"]]), ["is-cmp", "subinterpreters"], { 2: "is-cmp" }, [[2, "1 process, per-interpreter GIL", "is-link", "lighter"]], "Step 4: Python 3.14+ subinterpreters give isolated interpreters inside one process."],
            [rowChips([["Alt 2: python3.15t Free-Threaded", "is-done"]]), ["is-done", "no-GIL"], { 2: "is-done" }, [[2, "shared heap, true multi-core threads", "is-true", "PEP 779/803"]], "Step 5: Free-threaded Python (3.14+/3.15t) removes the GIL so threads scale across cores directly."],
            [rowChips([["total = sum(parts) in ~1/4 time", "is-done"]]), ["is-done", "done"], { 4: "is-done" }, [[4, "4x speedup", "is-true", "parallel"]], "<b>Conclusion.</b> Use processes, subinterpreters, or free-threaded builds whenever profiling shows pure-Python CPU saturation."],
        ]
    );

    /* 26. Reference Counting & Cyclic GC */
    reg(
        "py-cpython-gc-viz",
        "Reference Counting Drops to Zero vs Cyclic GC Sweep",
        "Memory & GC",
        [
            "a = [4.5, 12.75]   # rc = 1",
            "b = a              # rc = 2",
            "del b              # rc = 1",
            "del a              # rc = 0 -> freed!",
            "cyc = []; cyc.append(cyc); del cyc  # rc = 1 -> GC",
        ],
        [["lg-act", "refcount change"], ["lg-done", "freed"], ["lg-out", "cycle stuck at rc=1"]],
        [
            [rowChips([["a -> [4.5, 12.75]", "is-act"], ["ob_refcnt = 1", "is-cmp"]]), ["is-act", "rc=1"], { 1: "is-act" }, [[1, "1 strong reference", "is-exec", "rc=1"]], "Step 1: Creating <code>a</code> sets the list's reference count to <code>1</code>."],
            [rowChips([["a, b -> [4.5, 12.75]", "is-act"], ["ob_refcnt = 2", "is-cmp"]]), ["is-act", "rc=2"], { 2: "is-act" }, [[2, "alias increments rc", "is-exec", "rc=2"]], "Step 2: Aliasing <code>b = a</code> increments <code>ob_refcnt</code> to <code>2</code>."],
            [rowChips([["a -> [4.5, 12.75]", "is-cmp"], ["ob_refcnt = 1", "is-cmp"]]), ["is-cmp", "rc=1"], { 3: "is-act" }, [[3, "del b decrements rc", "is-exec", "rc=1"]], "Step 3: <code>del b</code> removes the name <code>b</code> and drops <code>ob_refcnt</code> to <code>1</code>."],
            [rowChips([["ob_refcnt = 0 -> FREED IMMEDIATELY", "is-done"]]), ["is-done", "freed"], { 4: "is-done" }, [[4, "no GC pause needed", "is-true", "deallocated"]], "Step 4: <code>del a</code> hits <code>rc = 0</code>; CPython frees the list immediately."],
            [rowChips([["cyc -> [cyc] (unreachable)", "is-out"], ["ob_refcnt = 1", "is-out"]]), ["is-out", "cycle"], { 5: "is-out" }, [[5, "self-ref keeps rc=1", "is-false", "refcount stuck"]], "Step 5: A self-referencing list stays at <code>rc = 1</code> even after <code>del cyc</code>."],
            [rowChips([["Cyclic GC sweeps cycle -> FREED", "is-done"]]), ["is-done", "GC sweep"], { 5: "is-done" }, [[5, "incremental GC (3.14+)", "is-true", "reclaimed"]], "<b>Conclusion.</b> Refcounting reclaims normal objects immediately, while CPython's cyclic GC breaks unreachable cycles."],
        ]
    );

    /* 27. Import System & Lazy Imports */
    reg(
        "py-import-viz",
        "sys.modules Cache Hit vs Miss (and 3.15 Lazy Import)",
        "Import System",
        [
            "import json          # 1st time: cache miss",
            "import json          # 2nd time: cache hit",
            "# Python 3.15 (PEP 810):",
            "# lazy import csv    # deferred until csv is used",
        ],
        [["lg-act", "searching"], ["lg-done", "cached"], ["lg-cmp", "deferred"]],
        [
            [rowChips([["import json", "is-act"], ["sys.modules['json'] -> MISS", "is-out"]]), ["is-act", "miss"], { 1: "is-act" }, [[1, "not yet loaded", "is-false", "cache miss"]], "Step 1: First <code>import json</code> checks <code>sys.modules</code> and misses."],
            [rowChips([["meta_path Finder locates json/__init__.py", "is-cmp"]]), ["is-cmp", "find"], { 1: "is-cmp" }, [[1, "ModuleSpec created", "is-link", "found"]], "Step 2: CPython asks <code>sys.meta_path</code> finders for a <code>ModuleSpec</code>."],
            [rowChips([["Register in sys.modules", "is-act"], ["Execute body once", "is-done"]]), ["is-act", "load"], { 1: "is-done" }, [[1, "cached before exec", "is-true", "sys.modules['json']"]], "Step 3: CPython inserts the module into <code>sys.modules</code> first, then runs its body once."],
            [rowChips([["2nd import json", "is-act"], ["sys.modules['json'] -> HIT", "is-done"]]), ["is-done", "cache hit"], { 2: "is-act" }, [[2, "instant O(1) dict lookup", "is-true", "same object"]], "Step 4: Every later <code>import json</code> returns the cached module immediately."],
            [rowChips([["3.15: lazy import csv", "is-cmp"], ["deferred until first read", "is-cmp"]]), ["is-cmp", "3.15 lazy"], { 4: "is-act" }, [[4, "PEP 810 skips startup work", "is-link", "faster CLI"]], "Step 5: With Python 3.15 <code>lazy import</code>, unused optional modules never load at startup."],
            [rowChips([["Fast startup + single execution", "is-done"]]), ["is-done", "done"], { 2: "is-done" }, [[2, "import lifecycle", "is-true", "cached"]], "<b>Conclusion.</b> <code>sys.modules</code> ensures each module executes once; Python 3.15 <code>lazy import</code> trims startup time."],
        ]
    );

    /* 28. Profiling & Algorithmic Speedup */
    reg(
        "py-perf-viz",
        "Measuring O(N) List Lookup vs O(1) Set Lookup",
        "Performance",
        [
            "data_list = list(range(1000))",
            "data_set = set(data_list)",
            "t_list = timeit(lambda: 999 in data_list)",
            "t_set  = timeit(lambda: 999 in data_set)",
            "print(t_set < t_list)",
        ],
        [["lg-out", "slow O(N)"], ["lg-done", "fast O(1)"], ["lg-act", "measuring"]],
        [
            [rowChips([["Profile first: find hot line", "is-act"]]), ["is-act", "profile"], { 3: "is-cmp" }, [[3, "Tachyon / cProfile spots membership check", "is-exec", "hotspot"]], "Step 1: Profiling reveals 85% of runtime is spent in <code>item in seen</code>."],
            [cellsHTML(["0", "1", "2", "...", "999"], { 0: "is-out", 1: "is-out", 2: "is-out", 4: "is-active" }), ["is-out", "list O(N)"], { 3: "is-out" }, [[3, "scans up to 1000 items", "is-false", "O(N)"]], "Step 2: Searching a <code>list</code> scans sequentially from index <code>0</code> to <code>999</code>."],
            [rowChips([["data_set = set(data_list)", "is-act"], ["1-time O(N) build", "is-cmp"]]), ["is-act", "convert"], { 2: "is-act" }, [[2, "hash table built once", "is-link", "O(N) once"]], "Step 3: Convert the collection to a <code>set</code> once before the lookup loop."],
            [cellsHTML(["hash(999) -> bucket -> 999"], { 0: "is-done" }), ["is-done", "set O(1)"], { 4: "is-act" }, [[4, "direct hash probe", "is-true", "O(1)"]], "Step 4: <code>999 in data_set</code> jumps directly to one hash bucket in <code>O(1)</code>."],
            [barsHTML([100, 3], { 0: "is-out", 1: "is-done" }), ["is-done", "compare"], { 5: "is-act" }, [[5, "t_set << t_list", "is-true", "~30x-100x faster"]], "Step 5: Re-measuring with <code>timeit</code> confirms an order-of-magnitude speedup."],
            [rowChips([["Output: True (measured win)", "is-done"]]), ["is-done", "done"], { 5: "is-done" }, [[5, "stdout", "is-true", "True"]], "<b>Conclusion.</b> Always profile first (Tachyon/cProfile/tracemalloc), then fix data structures and algorithms before micro-tuning."],
        ]
    );

    /* 29. Security Pitfalls */
    reg(
        "py-security-viz",
        "Blocking Code Injection with ast.literal_eval & Parameterised SQL",
        "Security",
        [
            "import ast, secrets",
            "safe = ast.literal_eval('[10, 20]')",
            "ast.literal_eval(\"__import__('os').system('id')\")",
            "token = secrets.token_hex(16)",
            "conn.execute('SELECT * FROM exp WHERE id=?', (uid,))",
        ],
        [["lg-out", "blocked attack"], ["lg-done", "safe API"], ["lg-act", "checking"]],
        [
            [rowChips([["Untrusted input: '[10, 20]'", "is-act"]]), ["is-act", "literal"], { 2: "is-act" }, [[2, "ast.literal_eval parses literals only", "is-true", "[10, 20]"]], "Step 1: <code>ast.literal_eval</code> safely parses Python literals without executing code."],
            [rowChips([["Attack: __import__('os').system('id')", "is-out"]]), ["is-out", "blocked"], { 3: "is-out" }, [[3, "Call node rejected -> ValueError", "is-false", "BLOCKED"]], "Step 2: Any function call or attribute access is rejected with <code>ValueError</code>."],
            [rowChips([["secrets.token_hex(16)", "is-done"], ["OS CSPRNG", "is-done"]]), ["is-done", "CSPRNG"], { 4: "is-act" }, [[4, "unpredictable 128-bit token", "is-true", "safe"]], "Step 3: <code>secrets</code> uses the OS cryptographic RNG (never use <code>random</code> for tokens)."],
            [rowChips([["SQL: WHERE id=?", "is-done"], ["param: (uid,)", "is-cmp"]]), ["is-done", "param SQL"], { 5: "is-act" }, [[5, "data separated from SQL syntax", "is-true", "no SQLi"]], "Step 4: Parameterised <code>?</code> queries bind values separately from SQL structure."],
            [rowChips([["Python 3.14+: t-strings (PEP 750)", "is-cmp"]]), ["is-cmp", "t-strings"], { 5: "is-cmp" }, [[5, "auto-escaping templates", "is-link", "safe DSLs"]], "Step 5: Python 3.14+ <code>t-strings</code> bring structured escaping to HTML, SQL and shell DSLs."],
            [rowChips([["Zero code-execution traps", "is-done"]]), ["is-done", "done"], { 5: "is-done" }, [[5, "secure by default", "is-true", "safe"]], "<b>Conclusion.</b> Never pass untrusted data to <code>eval</code>, <code>pickle</code>, <code>shell=True</code>, or string-formatted SQL."],
        ]
    );
});
