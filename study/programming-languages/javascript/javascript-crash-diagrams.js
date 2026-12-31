/* ==========================================================================
   TechToday - JavaScript Crash Course Whiteboard SVG Diagrams
   ========================================================================== */

(() => {
    "use strict";

    /* Palette: [stroke & accent text, soft fill, arrow marker suffix] */
    const P = {
        b: ["#60a5fa", "#142033", "b"], /* blue   — normal data / component */
        a: ["#f59e0b", "#2a1f0d", "a"], /* amber  — active / path followed */
        p: ["#a78bfa", "#1e1633", "p"], /* purple — rule / transform / engine */
        g: ["#34d399", "#0f2920", "g"], /* green  — result / success / safe */
        r: ["#f87171", "#2b1419", "r"], /* red    — error / conflict / trap */
        s: ["#64748b", "#141920", "s"], /* slate  — inactive / empty / skipped */
    };
    const C = { text: "#e6edf3", muted: "#94a3b8" };
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    const box = (x, y, w, h, k = "b", r = 8, sw = 1.6) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="${sw}"/>`;
    const txt = (x, y, s, col = C.text, size = 11.5, anchor = "middle", w = 600) =>
        `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${col}" font-size="${size}" font-weight="${w}" font-family="ui-monospace,SFMono-Regular,Consolas,monospace">${esc(s)}</text>`;
    const note = (x, y, s, k = "", anchor = "start", size = 10.2) =>
        txt(x, y, s, k === "w" ? C.text : k ? P[k][0] : C.muted, size, anchor);
    const mid = (x, y, s, k = "", size = 10.2) => note(x, y, s, k, "middle", size);
    const card = (x, y, w, h, label, k = "b", size = 11.2) =>
        box(x, y, w, h, k) + txt(x + w / 2, y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size);
    const card2 = (x, y, w, h, label, sub, k = "b") =>
        box(x, y, w, h, k, 9, 1.7) + txt(x + w / 2, y + h / 2 - 3, label, C.text, 11) + txt(x + w / 2, y + h / 2 + 12, sub, P[k][0], 9.4);
    const panel = (x, y, w, h, title, k = "b") =>
        box(x, y, w, h, k, 10) + txt(x + w / 2, y + 20, title, P[k][0], 10.4) +
        `<line x1="${x + 12}" y1="${y + 29}" x2="${x + w - 12}" y2="${y + 29}" stroke="${P[k][0]}" stroke-opacity="0.35"/>`;
    const pill = (x, y, w, h, label, k = "b", size = 10.3) =>
        box(x, y, w, h, k, 7, 1.4) + txt(x + w / 2, y + h / 2 + 4, label, P[k][0], size);

    const seg = (x1, y1, x2, y2, k = "s", dash = "", sw = 1.6) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${P[k][0]}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    const arr = (x1, y1, x2, y2, k = "s", dash = "") =>
        seg(x1, y1, x2, y2, k, dash, 1.8).replace("/>", ` marker-end="url(#arr-${P[k][2]})"/>`);
    const curve = (d, k = "g", dash = "") =>
        `<path d="${d}" fill="none" stroke="${P[k][0]}" stroke-width="1.8"${dash ? ` stroke-dasharray="${dash}"` : ""} marker-end="url(#arr-${P[k][2]})"/>`;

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

    const DIAGRAMS = {
        /* 1. JS in One Picture */
        "js-one-picture": diagram("JavaScript in One Picture — Engine + Host Runtime + Event Loop", 292, () => {
            let s = panel(16, 14, 210, 198, "JS ENGINE (V8)", "p");
            s += card2(30, 52, 182, 42, "Parser -> Bytecode -> JIT", "compiles & optimises", "p");
            s += card2(30, 106, 86, 46, "Call Stack", "1 thread", "a");
            s += card2(126, 106, 86, 46, "Heap", "objects", "b");
            s += card(30, 164, 182, 34, "ECMAScript 2026 Core", "b", 10.4);

            s += panel(262, 14, 196, 198, "HOST APIs", "b");
            s += card2(276, 52, 168, 42, "Browser / Node.js", "DOM, fetch, fs, timers", "b");
            s += card2(276, 108, 168, 42, "Async Work", "runs off the stack", "g");
            s += card(276, 164, 168, 34, "Web / Node Workers", "s", 10.4);

            s += panel(494, 14, 210, 198, "QUEUES & LOOP", "g");
            s += card2(508, 52, 182, 42, "Microtask Queue", "Promise.then, await", "a");
            s += card2(508, 106, 182, 42, "Macrotask Queue", "setTimeout, click, I/O", "b");
            s += card2(508, 160, 182, 40, "Event Loop", "feeds empty Call Stack", "g");

            s += arr(228, 72, 258, 72, "a") + arr(460, 72, 490, 72, "g");
            s += curve("M 599 212 L 599 234 L 121 234 L 121 216", "g", "5 4");
            s += mid(360, 228, "Event Loop pushes next callback when Call Stack empties", "g", 9.8);
            return s;
        }, "One Call Stack runs JS to completion; Host APIs + Event Loop keep I/O non-blocking", "p"),

        /* 2. Values & Types */
        "js-type-tree": diagram("JavaScript's 8 Types — 7 Primitives (Value) vs Objects (Reference)", 266, () => {
            let s = panel(16, 14, 340, 192, "7 PRIMITIVES (copied by value)", "g");
            const prims = [["string", '"Dune"'], ["number", "3200"], ["bigint", "9n"], ["boolean", "true"], ["Undefined", "not set"], ["symbol", "Symbol()"], ["null", 'typeof="object"!']];
            prims.forEach(([t, sub], i) => {
                const col = i % 2, row = Math.floor(i / 2);
                const k = t === "null" ? "r" : "g";
                s += card2(28 + col * 162, 48 + row * 38, 152, 32, t, sub, k);
            });

            s += panel(376, 14, 328, 192, "1 OBJECT TYPE (copied by reference)", "b");
            s += card2(390, 48, 144, 42, "Plain Object", "{ title, price }", "b");
            s += card2(546, 48, 144, 42, "Array", "Array.isArray()!", "a");
            s += card2(390, 102, 144, 42, "Function", 'typeof="function"', "p");
            s += card2(546, 102, 144, 42, "Map / Set / Date", "built-in objects", "b");
            s += pill(390, 158, 300, 34, "Check: x === null  &  Array.isArray(x)", "a", 10.2);
            return s;
        }, "Values have types, not variables; primitives are immutable, objects share heap references", "g"),

        /* 3. Scope & TDZ */
        "js-scope-tdz": diagram("Block Scope — let/const TDZ vs var Hoisting", 252, () => {
            let s = panel(16, 14, 336, 178, "let / const (BLOCK-SCOPED)", "g");
            s += card2(30, 48, 308, 36, "1. Scope enters", "binding created, uninitialised", "p");
            s += card2(30, 94, 308, 36, "2. Temporal Dead Zone (TDZ)", "reading throws ReferenceError", "r");
            s += card2(30, 140, 308, 38, "3. const price = 3200", "initialised & ready inside { }", "g");

            s += panel(368, 14, 336, 178, "var (FUNCTION-SCOPED, AVOID)", "r");
            s += card2(382, 48, 308, 36, "1. Function enters", "hoisted & set to Undefined", "a");
            s += card2(382, 94, 308, 36, "2. Read before line", "silently returns Undefined", "r");
            s += card2(382, 140, 308, 38, "3. Leaks out of if / for { }", "shared across loop iterations", "r");
            return s;
        }, "Default to const, use let when reassigning, avoid var — TDZ catches use-before-init bugs", "a"),

        /* 4. Operators & Equality */
        "js-equality-nullish": diagram("|| vs ?? — Keeping Zero Stock Intact", 252, () => {
            let s = card2(20, 78, 128, 52, "book.stock", "value = 0", "a");
            s += arr(150, 92, 214, 60, "r") + arr(150, 116, 214, 148, "g");

            s += panel(218, 14, 486, 86, "LOGICAL OR (||) — ANY FALSY FALLS BACK", "r");
            s += card2(232, 50, 152, 38, "stock || 10", "0 is falsy", "r");
            s += arr(386, 69, 434, 69, "r");
            s += card2(438, 50, 250, 38, "Result: 10  (BUG!)", "overwrote valid zero stock", "r");

            s += panel(218, 112, 486, 86, "NULLISH COALESCING (??) — ONLY null / Undefined", "g");
            s += card2(232, 148, 152, 38, "stock ?? 10", "0 is NOT nullish", "g");
            s += arr(386, 167, 434, 167, "g");
            s += card2(438, 148, 250, 38, "Result: 0  (CORRECT)", "falls back only on null/Undefined", "g");
            return s;
        }, "Use === for equality, ?? for defaults that allow 0 or '', and ?. for safe nested reads", "g"),

        /* 5. Loops comparison */
        "js-loops-compare": diagram("Choosing the Right Loop on a Book Array", 248, () => {
            let s = panel(20, 18, 216, 164, "for...of (BEST DEFAULT)", "g");
            s += card(34, 56, 188, 30, "Iterates VALUES", "g", 10.4);
            s += card(34, 94, 188, 30, "Supports break / await", "b", 10.4);
            s += card(34, 132, 188, 34, "Arrays, Sets, Maps, Str", "s", 10);

            s += panel(252, 18, 216, 164, "classic for (let i = 0)", "b");
            s += card(266, 56, 188, 30, "Full index control", "b", 10.4);
            s += card(266, 94, 188, 30, "Step by 2 / reverse", "p", 10.4);
            s += card(266, 132, 188, 34, "Zero extra allocations", "s", 10);

            s += panel(484, 18, 216, 164, "for...in (AVOID ON ARRAYS)", "r");
            s += card(498, 56, 188, 30, "String KEYS ('0', '1')", "r", 10.4);
            s += card(498, 94, 188, 30, "Includes prototype keys", "r", 10.4);
            s += card(498, 132, 188, 34, "Use Object.entries()", "a", 10);
            return s;
        }, "Use for...of for values, classic for when index matters, and Object.entries() for objects", "b"),

        /* 6. Object References */
        "js-object-refs": diagram("Shallow Copy ({ ...order }) vs Deep Copy (structuredClone)", 256, () => {
            let s = panel(16, 14, 336, 184, "SHALLOW COPY: { ...order }", "r");
            s += card(30, 50, 118, 34, "order.items", "b", 10.4);
            s += card(30, 132, 118, 34, "shallow.items", "a", 10.4);
            s += arr(150, 67, 206, 102, "b") + arr(150, 149, 206, 116, "r");
            s += card2(210, 82, 128, 52, "SAME Array", '["Clean", "JS"]', "r");

            s += panel(368, 14, 336, 184, "DEEP COPY: structuredClone(order)", "g");
            s += card(382, 50, 118, 34, "order.items", "b", 10.4);
            s += card(382, 132, 118, 34, "deep.items", "g", 10.4);
            s += arr(502, 67, 558, 67, "b") + arr(502, 149, 558, 149, "g");
            s += card2(562, 46, 128, 42, "Original", '["Clean"]', "b");
            s += card2(562, 128, 128, 42, "Independent", '["Clean", "JS"]', "g");
            return s;
        }, "Spread copies only the top level; use structuredClone() for nested independent copies", "p"),

        /* 7. Array Pipeline */
        "js-array-pipeline": diagram("Non-Mutating Array Pipeline on the Bookshop Catalog", 240, () => {
            const steps = [
                [20, "books (3)", "original untouched", "b"],
                [160, ".filter()", "stock > 0 -> 2", "p"],
                [300, ".toSorted()", "by price asc", "a"],
                [440, ".map()", "extract price", "b"],
                [580, ".reduce()", "sum = 7700", "g"],
            ];
            let s = "";
            steps.forEach(([x, title, sub, k], i) => {
                s += card2(x, 66, 120, 62, title, sub, k);
                if (i < steps.length - 1) s += arr(x + 122, 97, x + 156, 97, k);
            });
            s += mid(360, 40, "Each stage returns a fresh value — original books[] is never mutated", "g", 10.6);
            return s;
        }, "Always pass (a, b) => a - b to toSorted() and an initial value to reduce()", "g"),

        /* 8. Function Forms */
        "js-fn-forms": diagram("Function Declaration vs Arrow Function & Destructuring", 252, () => {
            let s = panel(16, 14, 336, 178, "function add(a, b) {}", "b");
            s += card(30, 50, 308, 34, "Hoisted: callable before its line", "g", 10.4);
            s += card(30, 94, 308, 34, "Own `this` (set by call site)", "a", 10.4);
            s += card(30, 138, 308, 34, "Can be called with `new`", "b", 10.4);

            s += panel(368, 14, 336, 178, "const fn = ({ price = 0 }) => ...", "p");
            s += card(382, 50, 308, 34, "TDZ: must declare before calling", "a", 10.4);
            s += card(382, 94, 308, 34, "Lexical `this` (ideal for callbacks)", "g", 10.4);
            s += card(382, 138, 308, 34, "Object return needs ({ ok: true })", "r", 10.4);
            return s;
        }, "Use arrows for callbacks and short transforms; use regular functions for object methods", "p"),

        /* 9. Error Flow */
        "js-error-flow": diagram("try / catch / finally — Stack Unwinding & Error Chaining", 250, () => {
            let s = card2(20, 62, 146, 56, "try { checkout() }", "throws OutOfStock", "a");
            s += arr(168, 90, 214, 90, "r");
            s += card2(218, 62, 184, 56, "catch (err)", "wrap with { cause: err }", "r");
            s += arr(404, 90, 450, 90, "p");
            s += card2(454, 62, 128, 56, "finally { }", "ALWAYS runs", "p");
            s += arr(584, 90, 616, 90, "g");
            s += card2(620, 62, 84, 56, "Caller", "logs cause", "g");
            s += mid(360, 152, "Never put `return` inside finally — it silently swallows thrown errors!", "r", 10.4);
            return s;
        }, "Throw Error instances, chain context with { cause: err }, and clean up in finally", "r"),

        /* 10. Promise Lifecycle */
        "js-promise-lifecycle": diagram("Promise States & Sequential vs Parallel await", 262, () => {
            let s = panel(16, 14, 320, 190, "PROMISE STATE MACHINE", "p");
            s += card2(30, 88, 96, 46, "pending", "in flight", "a");
            s += arr(128, 100, 188, 72, "g") + arr(128, 122, 188, 152, "r");
            s += card2(192, 48, 128, 44, "fulfilled", "value (locked)", "g");
            s += card2(192, 134, 128, 44, "rejected", "reason (locked)", "r");

            s += panel(352, 14, 352, 190, "2 INDEPENDENT REQUESTS (200ms each)", "b");
            s += note(366, 62, "Sequential await: 400ms", "r", "start", 10.2);
            s += card(366, 72, 130, 28, "req 1 (200ms)", "r", 10) + card(500, 72, 130, 28, "req 2 (200ms)", "r", 10);
            s += note(366, 124, "Promise.all([...]): 200ms", "g", "start", 10.2);
            s += card(366, 134, 130, 28, "req 1 (200ms)", "g", 10) + card(366, 166, 130, 28, "req 2 (200ms)", "g", 10);
            s += note(510, 162, "<- 2x faster", "g", "start", 10.4);
            return s;
        }, "Promises settle once; await pauses one function, and Promise.all overlaps independent work", "g"),

        /* 11. ES Modules */
        "js-esm-graph": diagram("ES Modules — Static Graph, Live Bindings & Tree-Shaking", 252, () => {
            let s = card2(24, 72, 136, 56, "app.js", 'import { withTax }', "a");
            s += arr(162, 100, 236, 100, "a") + mid(199, 88, "static", "a", 9.6);
            s += panel(240, 20, 240, 166, "cart.js (ESM, strict)", "b");
            s += card2(256, 56, 208, 40, "export function withTax", "used -> kept in bundle", "g");
            s += card2(256, 110, 208, 40, "export function debugLog", "unused -> tree-shaken", "s");
            s += arr(482, 76, 536, 76, "g");
            s += card2(540, 48, 160, 56, "Live Binding", "read-only view", "g");
            s += card2(540, 120, 160, 56, "import('./pdf.js')", "lazy on demand", "p");
            return s;
        }, "ESM is strict by default with live read-only bindings and static tree-shaking", "b"),

        /* 12. DOM & Events */
        "js-dom-bubbling": diagram("DOM Event Propagation — Capture Down, Bubble Up to Delegate", 256, () => {
            const boxes = [
                [30, 56, 124, 44, "document", "top", "s"],
                [198, 56, 146, 44, "ul.book-list", "1 listener here!", "g"],
                [388, 56, 120, 44, "li.row", "no listener", "s"],
                [552, 56, 138, 44, "button[data-id]", "clicked target", "a"],
            ];
            let s = "";
            boxes.forEach(([x, y, w, h, l, sub, k]) => { s += card2(x, y, w, h, l, sub, k); });
            s += arr(156, 68, 194, 68, "b") + arr(346, 68, 384, 68, "b") + arr(510, 68, 548, 68, "b");
            s += mid(360, 38, "1. Capture phase (down) ->", "b", 10.4);
            s += arr(548, 92, 510, 92, "g") + arr(384, 92, 346, 92, "g");
            s += mid(450, 124, "<- 2. Bubble phase (up) -> caught by ul via e.target.closest()", "g", 10.2);
            s += pill(130, 146, 460, 36, "O(1) memory: 1 listener handles 1,000 rows + dynamically added rows", "g", 10);
            return s;
        }, "Delegate clicks to a stable parent with e.target.closest(); always set textContent, not innerHTML", "g"),

        /* 13. Fetch Flow */
        "js-fetch-flow": diagram("Two-Step fetch() — Always Gate on res.ok Before res.json()", 256, () => {
            let s = card2(18, 76, 132, 52, "fetch(url, sig)", "AbortSignal.timeout", "b");
            s += arr(152, 102, 198, 102, "b");
            s += card2(202, 76, 126, 52, "Response", "headers arrived", "p");
            s += arr(330, 90, 396, 54, "g") + arr(330, 114, 396, 152, "r");

            s += card2(400, 26, 132, 52, "res.ok === true", "200..299", "g");
            s += arr(534, 52, 574, 52, "g");
            s += card2(578, 26, 124, 52, "await res.json()", "parsed book", "g");

            s += card2(400, 126, 302, 52, "res.ok === false (404 / 500)", "throw new Error(`HTTP ${res.status}`)", "r");
            return s;
        }, "fetch() only rejects on network failure — HTTP 404/500 resolve with res.ok === false", "r"),

        /* 14. Debugging Workflow */
        "js-debug-workflow": diagram("4-Step Debugging Loop — Reproduce, Read Frame, Inspect, Lock In", 238, () => {
            const steps = [
                [20, "1. Reproduce", "minimal input", "b"],
                [192, "2. Read Stack", "error + top frame", "a"],
                [364, "3. Freeze State", "breakpoint / clone", "p"],
                [536, "4. Fix & Test", "regression test", "g"],
            ];
            let s = "";
            steps.forEach(([x, t, sub, k], i) => {
                s += card2(x, 62, 152, 66, t, sub, k);
                if (i < steps.length - 1) s += arr(x + 154, 95, x + 188, 95, k);
            });
            s += mid(360, 158, "Tip: DevTools console.log(obj) is live — snapshot with structuredClone() or set a breakpoint", "a", 10);
            return s;
        }, "Breakpoints freeze live scope; console.table & console.assert speed up state checks", "a"),

        /* 15. Closures */
        "js-closure-env": diagram("Closure — Stack Frame Pops, Heap Environment Stays Alive", 258, () => {
            let s = panel(16, 14, 214, 186, "CALL STACK", "a");
            s += card2(30, 52, 186, 44, "makeOrderSeq(100)", "popped after return", "s");
            s += card2(30, 114, 186, 44, "nextOrder()", "running now -> 101", "a");

            s += panel(266, 14, 438, 186, "HEAP MEMORY", "p");
            s += card2(284, 62, 186, 62, "fn: nextOrder", "[[Environment]] ->", "b");
            s += arr(472, 93, 520, 93, "g");
            s += card2(524, 62, 164, 62, "Lexical Env", "nextId: 101 (live)", "g");
            s += arr(218, 136, 280, 108, "a");
            s += mid(485, 166, "nextId is unreachable from outside, yet kept alive by nextOrder", "p", 10);
            return s;
        }, "A closure keeps the outer Environment Record on the heap — capturing live bindings, not copies", "p"),

        /* 16. this binding */
        "js-this-rules": diagram("The 4 `this` Binding Rules (Strict Priority Order)", 260, () => {
            let s = card2(18, 76, 138, 52, "Arrow fn?", "() => this.x", "p");
            s += arr(158, 88, 206, 44, "p") + mid(178, 52, "yes", "p", 9.6);
            s += card2(210, 18, 492, 42, "Lexical `this` from enclosing scope", "ignores call / apply / bind", "p");

            s += arr(158, 112, 206, 112, "a") + mid(182, 128, "no", "a", 9.6);
            const rules = [
                [210, "1. new Fn()", "new instance", "g"],
                [336, "2. call/bind", "explicit obj", "b"],
                [462, "3. obj.fn()", "left of dot", "a"],
                [588, "4. fn()", "Undefined", "r"],
            ];
            rules.forEach(([x, t, sub, k], i) => {
                s += card2(x, 86, 114, 56, t, sub, k);
                if (i < rules.length - 1) s += arr(x + 116, 114, x + 124, 114, "s");
            });
            s += mid(456, 174, "Priority decreases left to right: new > explicit > implicit > default (strict)", "a", 10.2);
            return s;
        }, "Regular functions bind `this` at call time; arrow functions inherit `this` lexically", "a"),

        /* 17. Prototype Chain */
        "js-prototype-chain": diagram("Prototype Chain — ebook.label() Walks [[Prototype]] Links", 242, () => {
            const chain = [
                [18, "ebook", "title, #price", "a"],
                [172, "EBook.prototype", "label() <- hit!", "g"],
                [356, "Book.prototype", "super.label()", "b"],
                [524, "Object.prototype", "toString()", "s"],
                [664, "null", "end", "r"],
            ];
            let s = "";
            const widths = [122, 152, 136, 116, 44];
            chain.forEach(([x, t, sub, k], i) => {
                s += card2(x, 66, widths[i], 60, t, sub, k);
                if (i < chain.length - 1) s += arr(x + widths[i] + 2, 96, chain[i + 1][0] - 4, 96, i === 0 ? "a" : "s");
            });
            s += mid(360, 42, "[[Prototype]] lookup stops at the first match or returns Undefined at null", "b", 10.2);
            return s;
        }, "Classes are clean syntax over prototype delegation; #fields are truly engine-private", "b"),

        /* 18. Collections */
        "js-collections-map": diagram("Choosing the Right Keyed Collection", 252, () => {
            const cards = [
                [18, 22, "Plain Object {}", "Fixed-shape records & JSON", "keys: string/Symbol", "b"],
                [370, 22, "Map", "Dynamic keys / any key type", "O(1) size, no proto clashes", "g"],
                [18, 114, "Set (ES2025)", "Unique values & set math", "union, intersection, diff", "p"],
                [370, 114, "WeakMap", "GC-safe object metadata", "object keys auto-collected", "a"],
            ];
            return cards.map(([x, y, t, sub, foot, k]) =>
                box(x, y, 332, 78, k, 9, 1.6) +
                txt(x + 166, y + 25, t, P[k][0], 11.4) +
                txt(x + 166, y + 46, sub, C.text, 10.4) +
                txt(x + 166, y + 65, foot, C.muted, 9.6)
            ).join("");
        }, "Use {} for records/JSON, Map for dynamic dictionaries, Set for uniqueness, WeakMap for DOM caches", "g"),

        /* 19. Generators & Lazy Pipelines */
        "js-generator-lazy": diagram("Eager Array Chain vs Lazy Generator + Iterator Helpers (ES2025)", 256, () => {
            let s = panel(16, 14, 336, 182, "EAGER ARRAY: filter().map().slice(0,2)", "r");
            s += card2(30, 52, 308, 38, "1. filter() scans all 1,000 books", "allocates temp array #1", "r");
            s += card2(30, 100, 308, 38, "2. map() transforms all matches", "allocates temp array #2", "r");
            s += card2(30, 148, 308, 36, "3. slice(0, 2) discards the rest", "wasted work & RAM", "r");

            s += panel(368, 14, 336, 182, "LAZY: Iterator.from().filter().take(2)", "g");
            s += card2(382, 52, 308, 38, "Pulls 1 book at a time on demand", "zero intermediate arrays", "g");
            s += card2(382, 100, 308, 38, "Passes filter -> map -> take(2)", "stops immediately at match #2", "g");
            s += card2(382, 148, 308, 36, "Works on infinite function* streams", "O(1) extra memory", "p");
            return s;
        }, "Generators and ES2025 Iterator helpers compute values on demand and short-circuit early", "g"),

        /* 20. Proxy & Reflect */
        "js-proxy-trap": diagram("Proxy Interception — Guarding Writes & Forwarding via Reflect", 252, () => {
            let s = card2(18, 72, 148, 56, "proxy.price = val", "caller write", "b");
            s += arr(168, 100, 214, 100, "a");
            s += card2(218, 72, 166, 56, "set(obj, prop, val)", "Proxy trap validates", "p");
            s += arr(386, 86, 446, 52, "g") + arr(386, 114, 446, 148, "r");

            s += card2(450, 24, 252, 52, "val >= 0 -> Reflect.set(...)", "writes to target, returns true", "g");
            s += card2(450, 122, 252, 52, "val < 0 -> throw RangeError", "blocked before touching target", "r");
            return s;
        }, "Always forward default behaviour with Reflect.* inside Proxy traps; keep off hot loops", "p"),

        /* 21. Event Loop */
        "js-event-loop-order": diagram("Event Loop Turn Order — Stack -> All Microtasks -> Render -> Next Task", 258, () => {
            let s = card2(18, 66, 134, 62, "1. Call Stack", "sync code runs", "b");
            s += arr(154, 97, 192, 97, "a");
            s += card2(196, 66, 164, 62, "2. Microtasks", "drain ENTIRE queue!", "a");
            s += arr(362, 97, 400, 97, "p");
            s += card2(404, 66, 134, 62, "3. Render", "rAF, layout, paint", "p");
            s += arr(540, 97, 578, 97, "g");
            s += card2(582, 66, 120, 62, "4. 1 Task", "setTimeout / click", "g");
            s += curve("M 642 132 L 642 176 L 85 176 L 85 132", "g", "5 4");
            s += mid(360, 168, "next loop turn (back to Call Stack)", "g", 10);
            return s;
        }, "Microtasks (Promise.then, await, queueMicrotask) always run before setTimeout or painting", "a"),

        /* 22. Promise Combinators */
        "js-promise-combinators": diagram("4 Promise Combinators on [100ms ok, 50ms fail, 150ms ok]", 254, () => {
            const rows = [
                ["Promise.all", "Rejects at 50ms (fail-fast on first error)", "r"],
                ["Promise.allSettled", "Resolves at 150ms with all 3 status objects", "g"],
                ["Promise.race", "Rejects at 50ms (first settled, ok or err)", "a"],
                ["Promise.any", "Resolves at 100ms (first fulfilled value)", "b"],
            ];
            return rows.map(([name, desc, k], i) =>
                card(18, 18 + i * 46, 196, 36, name, k, 11) +
                arr(216, 36 + i * 46, 250, 36 + i * 46, k) +
                card(254, 18 + i * 46, 448, 36, desc, k, 10.4)
            ).join("");
        }, "Use allSettled for partial results, AbortController to cancel stale fetches, pools to cap concurrency", "g"),

        /* 23. Web Workers */
        "js-worker-threads": diagram("Main Thread vs Web Worker — Structured Clone vs Transferable", 254, () => {
            let s = panel(16, 14, 188, 180, "MAIN THREAD", "b");
            s += card2(30, 56, 160, 44, "DOM & 60fps UI", "stays responsive", "g");
            s += card2(30, 118, 160, 44, "worker.postMessage", "dispatches job", "a");

            s += panel(516, 14, 188, 180, "WEB WORKER", "p");
            s += card2(530, 56, 160, 44, "Separate OS Thread", "own heap, no DOM", "p");
            s += card2(530, 118, 160, 44, "Heavy CPU Indexing", "does not block UI", "g");

            s += arr(206, 72, 512, 72, "a") + mid(359, 60, "Copy: postMessage(data) [O(N)]", "a", 9.8);
            s += arr(206, 122, 512, 122, "g") + mid(359, 110, "Transfer: postMessage(buf, [buf]) [O(1)]", "g", 9.8);
            s += arr(512, 166, 206, 166, "p", "5 4") + mid(359, 156, "SharedArrayBuffer + Atomics (COOP/COEP)", "p", 9.6);
            return s;
        }, "Offload >50ms CPU work to Workers; transfer large ArrayBuffers in O(1) to avoid copying", "p"),

        /* 24. Binary Views */
        "js-binary-views": diagram("ArrayBuffer + TypedArrays — Zero-Copy Views Over Raw Bytes", 248, () => {
            let s = mid(360, 32, "8-byte ArrayBuffer (raw memory)", "p", 10.6);
            for (let i = 0; i < 8; i++) {
                s += card(60 + i * 75, 42, 69, 34, `B${i}`, "b", 10.6);
            }
            s += mid(360, 102, "Uint8Array view (8 x 1-byte ints)", "g", 10.2);
            for (let i = 0; i < 8; i++) {
                s += card(60 + i * 75, 110, 69, 28, String(10 + i * 2), "g", 10.2);
            }
            s += mid(360, 160, "Uint32Array view (2 x 4-byte ints over the SAME bytes)", "a", 10.2);
            s += card(60, 168, 294, 28, "uint32[0] (bytes B0..B3)", "a", 10.4);
            s += card(360, 168, 294, 28, "uint32[1] (bytes B4..B7)", "a", 10.4);
            return s;
        }, "Use BigInt for >2^53 ints, Uint8Array for binary data, and Intl for currency/date formatting", "b"),

        /* 25. V8 Pipeline */
        "js-v8-pipeline": diagram("V8 Tiered JIT Pipeline & Monomorphic Hidden Classes", 256, () => {
            const stages = [
                [18, "JS Source", "parse AST", "b"],
                [158, "Ignition", "bytecode", "p"],
                [298, "Sparkplug", "baseline", "a"],
                [438, "Maglev", "mid-tier JIT", "a"],
                [578, "TurboFan", "optimised", "g"],
            ];
            let s = "";
            stages.forEach(([x, t, sub, k], i) => {
                s += card2(x, 26, 122, 52, t, sub, k);
                if (i < stages.length - 1) s += arr(x + 124, 52, x + 154, 52, k);
            });
            s += curve("M 639 82 L 639 108 L 219 108 L 219 82", "r", "5 4");
            s += mid(430, 100, "deopt if types/shapes change unexpectedly", "r", 9.6);

            s += card2(18, 126, 336, 62, "Consistent Shape: { title, price }", "1 Hidden Class -> fast offset load", "g");
            s += card2(366, 126, 336, 62, "Dynamic Keys / `delete obj.x`", "Shape transitions -> slower dictionary mode", "r");
            return s;
        }, "Initialise object properties in consistent order; watch for detached DOM & unbounded cache leaks", "p"),

        /* 26. Browser Storage & Realtime */
        "js-storage-realtime": diagram("Browser Storage & Realtime Transport Guide", 256, () => {
            let s = panel(16, 14, 336, 182, "CLIENT STORAGE", "b");
            s += card2(30, 48, 308, 38, "localStorage (~5 MB, sync)", "UI prefs only — NEVER auth tokens", "a");
            s += card2(30, 96, 308, 38, "IndexedDB (large, async)", "structured objects & offline data", "g");
            s += card2(30, 144, 308, 38, "HttpOnly + Secure Cookie", "auth sessions (hidden from JS)", "g");

            s += panel(368, 14, 336, 182, "REALTIME & DOM SPEED", "p");
            s += card2(382, 48, 308, 38, "SSE (EventSource)", "1-way server push, auto-reconnect", "g");
            s += card2(382, 96, 308, 38, "WebSocket", "2-way full-duplex (chat / live collab)", "b");
            s += card2(382, 144, 308, 38, "Batch DOM Reads -> Writes", "avoids forced synchronous reflow", "a");
            return s;
        }, "Store auth in HttpOnly cookies, pick SSE for 1-way push, and batch DOM reads before writes", "g"),

        /* 27. Node.js Streams */
        "js-node-streams": diagram("Node.js I/O — readFile() vs Streaming pipeline() with Backpressure", 254, () => {
            let s = panel(16, 14, 688, 78, "fs.readFile('2gb.log') — BUFFERS ENTIRE FILE", "r");
            s += card(30, 48, 150, 32, "2 GB Disk File", "b", 10.4) + arr(182, 64, 240, 64, "r");
            s += card(244, 48, 224, 32, "Loads all 2 GB into Heap", "r", 10.4) + arr(470, 64, 526, 64, "r");
            s += card(530, 48, 160, 32, "OOM Crash Risk!", "r", 10.4);

            s += panel(16, 108, 688, 86, "stream.promises.pipeline() — 64 KB CHUNKS + BACKPRESSURE", "g");
            s += card2(30, 142, 150, 40, "Readable", "64 KB chunks", "b") + arr(182, 162, 238, 162, "g");
            s += card2(242, 142, 200, 40, "Transform / readline", "process 1 chunk", "p") + arr(444, 162, 500, 162, "g");
            s += card2(504, 142, 186, 40, "Writable", "pauses reader if busy", "g");
            return s;
        }, "Use node:fs/promises for small files, Streams + pipeline() for large ones, never *Sync in servers", "g"),

        /* 28. Testing & Tooling */
        "js-tooling-pipeline": diagram("Modern JavaScript Quality & Delivery Pipeline", 236, () => {
            const stages = [
                [18, "1. Lint/Fmt", "ESLint/Prettier", "b"],
                [158, "2. Types", "TypeScript", "p"],
                [298, "3. Test", "node --test", "a"],
                [438, "4. Bundle", "Vite/esbuild", "b"],
                [578, "5. Ship", "npm ci lock", "g"],
            ];
            let s = "";
            stages.forEach(([x, t, sub, k], i) => {
                s += card2(x, 62, 122, 62, t, sub, k);
                if (i < stages.length - 1) s += arr(x + 124, 93, x + 154, 93, k);
            });
            s += mid(360, 154, "Pure functions + dependency injection + fake timers make unit tests fast and deterministic", "g", 10);
            return s;
        }, "Combine node:test + assert/strict, ESLint/Prettier, lockfiles (npm ci), and ESM tree-shaking", "b"),

        /* 29. Security Defences */
        "js-security-defenses": diagram("Top 3 JavaScript Security Risks & Defences", 252, () => {
            const rows = [
                ["XSS Injection", "el.innerHTML = userStr", "el.textContent + CSP + HttpOnly"],
                ["Proto Pollution", "merge(obj, json) with __proto__", "block __proto__ / use Map"],
                ["Code / ReDoS", "eval(s) or new RegExp(user)", "JSON.parse + bounded regex"],
            ];
            return rows.map(([risk, bad, good], i) => {
                const y = 20 + i * 58;
                return card(18, y, 144, 42, risk, "a", 10.6) +
                    arr(164, y + 21, 194, y + 21, "r") +
                    card(198, y, 224, 42, bad, "r", 10) +
                    arr(424, y + 21, 454, y + 21, "g") +
                    card(458, y, 244, 42, good, "g", 10);
            }).join("");
        }, "Treat all user input as inert data — never as HTML, executable code, or raw object keys", "r"),
    };

    if (typeof document === "undefined") {
        module.exports = DIAGRAMS;
        return;
    }
    document.querySelectorAll(".cs-diagram[data-cs-diagram]").forEach((el) => {
        const spec = DIAGRAMS[el.dataset.csDiagram];
        if (!spec) return;
        const h = document.createElement("div");
        h.className = "cs-diagram-title";
        h.textContent = spec.title;
        const stage = document.createElement("div");
        stage.className = "cs-diagram-stage";
        stage.innerHTML = spec.render();
        el.replaceChildren(h, stage);
    });
})();
