/* ==========================================================================
   TechToday - Database Systems Course Interactive Animations
   97 deterministic step-by-step visualisations for Basic & Advanced Theory
   mechanisms and multi-approach Question walkthroughs.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const {
        VIZ,
        cellsHTML,
        barsHTML,
        dataGridHTML,
        svgHTML,
        boxHTML,
        capHTML,
        arrowHTML,
        codeHTML,
        panesHTML,
        rowHTML,
        stackHTML,
    } = api;

    /* Helper: horizontal pipeline of 3-6 boxes with connecting arrows */
    const pipelineSVG = (steps, states = {}, subs = {}, W = 820, H = 116) => {
        const n = steps.length;
        const gap = 22;
        const pad = 16;
        const bw = Math.floor((W - pad * 2 - gap * (n - 1)) / n);
        let body = "";
        steps.forEach((label, i) => {
            const x = pad + i * (bw + gap);
            body += boxHTML(x, 24, bw, 44, label, states[i] || "n-idle", subs[i] || "");
            if (i < n - 1) {
                const es =
                    states[i] === "n-done" && states[i + 1]
                        ? "e-done"
                        : states[i] === "n-act"
                            ? "e-act"
                            : "e-idle";
                body += arrowHTML(x + bw + 3, 46, x + bw + gap - 3, 46, es);
            }
        });
        return svgHTML(W, H, body);
    };

    /* Helper: table dataGridHTML with automatic is-head row 0 */
    const tableHTML = (headers, rows, rowMarks = {}, cellMarks = {}) => {
        const all = [headers, ...rows];
        const marks = {};
        headers.forEach((_, c) => {
            marks[`0,${c}`] = "is-head";
        });
        rows.forEach((r, ri) => {
            const rm = rowMarks[ri];
            if (rm) {
                r.forEach((_, ci) => {
                    marks[`${ri + 1},${ci}`] = rm;
                });
            }
        });
        Object.entries(cellMarks).forEach(([k, v]) => {
            marks[k] = v;
        });
        return dataGridHTML(all, marks);
    };

    /* Helper: B+Tree / hierarchy 2- or 3-level SVG diagram */
    const btreeSVG = (rootLabel, rootState, mids, leaves, activeEdges = {}, W = 800, H = 200) => {
        let s = boxHTML(W / 2 - 90, 12, 180, 36, rootLabel, rootState);
        const mGap = W / Math.max(mids.length, 1);
        mids.forEach((m, mi) => {
            const mx = Math.round(mGap * mi + mGap / 2 - 80);
            s += arrowHTML(W / 2, 48, mx + 80, 78, activeEdges[`r>${mi}`] || "e-idle");
            s += boxHTML(mx, 78, 160, 34, m.label, m.state || "n-idle", m.sub || "");
        });
        if (leaves && leaves.length) {
            const lGap = W / leaves.length;
            leaves.forEach((lf, li) => {
                const lx = Math.round(lGap * li + lGap / 2 - 74);
                const parentIdx = lf.parent ?? Math.min(mids.length - 1, Math.floor((li * mids.length) / leaves.length));
                const pmx = Math.round(mGap * parentIdx + mGap / 2);
                s += arrowHTML(pmx, 112, lx + 74, 144, activeEdges[`m${parentIdx}>l${li}`] || "e-idle");
                s += boxHTML(lx, 144, 148, 36, lf.label, lf.state || "n-idle", lf.sub || "");
                if (li < leaves.length - 1) {
                    const nextLx = Math.round(lGap * (li + 1) + lGap / 2 - 74);
                    s += arrowHTML(lx + 150, 162, nextLx - 2, 162, activeEdges[`sib${li}`] || "e-idle");
                }
            });
        }
        return svgHTML(W, H, s);
    };

    /* Notes may use `code` and **bold**; turn both into HTML */
    const formatNote = (note) =>
        note
            .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
            .replace(/`([^`]+)`/g, (_, code) => `<code>${code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code>`);
    const framesFrom = (arr) => arr.map((f) => ({ stage: f.stage, note: formatNote(f.note) }));
    /* One pane of full-width items. Use it instead of rowHTML when an item is red: red chips are struck through */
    const listHTML = (title, items) => panesHTML([{ title, items }]);
    /* One row of text cells with an optional tag row. Unlike cellsHTML, long values do not overflow */
    const stripHTML = (values, marks = {}, tags = {}) => {
        const cls = { "is-active": "is-act", "is-cmp": "is-cmp", "is-done": "is-done", "is-out": "is-out" };
        const m = {};
        Object.entries(marks).forEach(([i, v]) => {
            m[`0,${i}`] = cls[v] || "";
        });
        const rows = Object.keys(tags).length ? [values, values.map((_, i) => tags[i] || "")] : [values];
        return dataGridHTML(rows, m);
    };

    /* ======================================================================
       BASIC: UNIT 1 — RELATIONAL FOUNDATIONS & CORE SQL (Topics 1–6)
       ====================================================================== */

    VIZ["t01-engine-pipeline"] = {
        title: "5-Stage Database Engine Pipeline: RAM Buffer Pool & WAL Commit",
        legend: [["lg-act", "active stage"], ["lg-done", "complete / cached"], ["lg-cmp", "dirty RAM page"]],
        options: [
            { value: "write", label: "Write Path: UPDATE + Sequential WAL fsync" },
            { value: "read", label: "Read Path: Hot Buffer Hit (~100 ns) vs SSD Miss (~80 us)" },
        ],
        build(opt = "write") {
            const steps = ["1. SQL Parser", "2. Optimizer", "3. Executor", "4. Buffer Pool", "5. WAL / SSD"];
            const D = "n-done";
            if (opt === "read") {
                const pool = (a, b, c) => rowHTML("Buffer Pool (RAM)", [a, b, c]);
                const i1 = "Idx Page #1 (root)", i4 = "Idx Page #4 (leaf)", h19 = "Heap Page #19";
                return framesFrom([
                    { stage: stackHTML(pipelineSVG(steps), pool({ t: i1, c: "is-done" }, { t: i4, c: "is-done" }, { t: `${h19}: on SSD only`, c: "is-ghost" })), note: "Scene: the client sends `SELECT balance FROM accounts WHERE id = 2`. Both index pages are already in the RAM Buffer Pool; `Heap Page #19`, which holds the row, is only on the SSD." },
                    { stage: stackHTML(pipelineSVG(steps, { 0: "n-act" }, { 0: "AST + Catalog" }), pool({ t: i1, c: "is-done" }, { t: i4, c: "is-done" }, { t: `${h19}: on SSD only`, c: "is-ghost" })), note: "Stage 1: the parser turns the text into a syntax tree, and the binder checks in the catalog that table `accounts` and column `balance` exist. No page has been read yet." },
                    { stage: stackHTML(pipelineSVG(steps, { 0: D, 1: "n-act" }, { 1: "Picks B+Tree PK" }), pool({ t: i1, c: "is-done" }, { t: i4, c: "is-done" }, { t: `${h19}: on SSD only`, c: "is-ghost" })), note: "Stage 2: the optimizer compares two plans: about `3` page hops through the primary-key B+Tree, or a scan of all `50,000` table pages. It picks `IndexScan`." },
                    { stage: stackHTML(pipelineSVG(steps, { 0: D, 1: D, 2: "n-act", 3: "n-act" }, { 3: "Lookup Page #1" }), pool({ t: `${i1}: HIT, 100 ns`, c: "is-act" }, { t: i4, c: "is-done" }, { t: `${h19}: on SSD only`, c: "is-ghost" })), note: "Stage 3: the executor asks the Buffer Pool for the root, `Idx Page #1`. It is in RAM: a **buffer hit**, about `100 ns`. The root says: keys near `id = 2` are in `Idx Page #4`." },
                    { stage: stackHTML(pipelineSVG(steps, { 0: D, 1: D, 2: "n-act", 3: "n-act" }, { 3: "Lookup Page #4" }), pool({ t: i1, c: "is-done" }, { t: `${i4}: HIT, 100 ns`, c: "is-act" }, { t: `${h19}: on SSD only`, c: "is-ghost" })), note: "`Idx Page #4` is also a hit (`100 ns`). Its entry for `id = 2` points to the row itself: `Heap Page #19`, slot 3." },
                    { stage: stackHTML(pipelineSVG(steps, { 0: D, 1: D, 2: "n-act", 3: "n-cmp" }, { 3: "Page #19: MISS" }), pool({ t: i1, c: "is-done" }, { t: i4, c: "is-done" }, { t: `${h19}: MISS (not in RAM)`, c: "is-cmp" })), note: "The executor asks for `Heap Page #19`. It is not in RAM: a **buffer miss**. The query has to wait for the disk." },
                    { stage: stackHTML(pipelineSVG(steps, { 0: D, 1: D, 2: D, 3: "n-act", 4: "n-act" }, { 4: "80 us NVMe read" }), pool({ t: i1, c: "is-done" }, { t: i4, c: "is-done" }, { t: `${h19}: loading 8 KB`, c: "is-act" })), note: "Stage 4: the storage manager takes a free frame (or evicts a cold page) and reads the `8 KB` page from the NVMe SSD: about `80 us`, which is `800x` slower than a hit." },
                    { stage: stackHTML(pipelineSVG(steps, { 0: D, 1: D, 2: D, 3: D, 4: D }, { 3: "Page #19 cached" }), pool({ t: i1, c: "is-done" }, { t: i4, c: "is-done" }, { t: `${h19} (now in RAM)`, c: "is-done" }), rowHTML("Result Tuple", [{ t: "('Linus', 8200)", c: "is-done" }])), note: "The executor reads slot 3 and returns `('Linus', 8200)`. Page cost of this query: `100 ns + 100 ns + 80 us`. The one miss is almost the whole bill." },
                    { stage: stackHTML(pipelineSVG(steps, { 0: D, 1: D, 2: D, 3: D }, { 3: "3 hits, 0 misses", 4: "not used" }), pool({ t: `${i1}: HIT`, c: "is-done" }, { t: `${i4}: HIT`, c: "is-done" }, { t: `${h19}: HIT`, c: "is-done" }), rowHTML("Same query again", [{ t: "3 x 100 ns = 300 ns", c: "is-done" }])), note: "<b>Conclusion.</b> Every query reads through the RAM Buffer Pool. The second run of the same query finds all three pages cached: `300 ns` instead of about `80 us`. Keep the hot pages in RAM." },
                ]);
            }
            const P = (ram, wal, data) => panesHTML([
                { title: "RAM Buffer Pool", items: ram, empty: "nothing loaded" },
                { title: "WAL (disk, sequential)", items: wal, empty: "nothing written yet" },
                { title: "Data file (disk)", items: data },
            ]);
            const oldPage = "Page #19: id=2 bal=7900", wal = "LSN 9042: P19 id=2 -> 8200";
            return framesFrom([
                { stage: stackHTML(pipelineSVG(steps), P([{ text: `${oldPage} (clean)` }], [], [oldPage])), note: "Scene: the client sends `UPDATE accounts SET balance = 8200 WHERE id = 2`. `Page #19` holds this row with the old balance `7900`, in RAM and in the data file." },
                { stage: stackHTML(pipelineSVG(steps, { 0: "n-act" }, { 0: "AST + Catalog" }), P([{ text: `${oldPage} (clean)` }], [], [oldPage])), note: "Stage 1: the parser builds a syntax tree from the text. The binder checks that table `accounts` and column `balance` exist and that the caller may write to them." },
                { stage: stackHTML(pipelineSVG(steps, { 0: D, 1: "n-act" }, { 1: "PK Index Plan" }), P([{ text: `${oldPage} (clean)` }], [], [oldPage])), note: "Stage 2: the optimizer sees `WHERE id = 2` on the primary key and plans one index lookup instead of a scan of the whole table." },
                { stage: stackHTML(pipelineSVG(steps, { 0: D, 1: D, 2: "n-act", 3: "n-act" }, { 3: "Idx #4 -> Page #19" }), P([{ text: "Idx Page #4: id=2 -> Page #19, slot 3", cls: "is-act" }, { text: `${oldPage} (clean)`, cls: "is-act" }], [], [oldPage])), note: "Stage 3: the executor follows `Idx Page #4` to `Page #19`, slot 3. Both pages are buffer hits (about `100 ns` each). It locks the row." },
                { stage: stackHTML(pipelineSVG(steps, { 0: D, 1: D, 2: "n-act", 3: "n-cmp" }, { 3: "Dirty Page #19" }), P([{ text: "Page #19: id=2 bal=8200 (DIRTY)", cls: "is-cmp" }], [], [{ text: `${oldPage} (old)` }])), note: "Stage 4: the balance changes `7900 -> 8200` **in RAM only**. `Page #19` is now **dirty**: RAM and the data file disagree, and the data file is NOT touched." },
                { stage: stackHTML(pipelineSVG(steps, { 0: D, 1: D, 2: "n-act", 3: "n-cmp", 4: "n-act" }, { 3: "Dirty Page #19", 4: "append record" }), P([{ text: "Page #19: id=2 bal=8200 (DIRTY)", cls: "is-cmp" }], [{ text: `${wal} (not fsynced)`, cls: "is-act" }], [{ text: `${oldPage} (old)` }])), note: "Stage 5: the engine appends a small redo record, `LSN 9042`, to the end of the WAL: about `120` bytes instead of the whole `8 KB` page. It is not yet safe on disk." },
                { stage: stackHTML(pipelineSVG(steps, { 0: D, 1: D, 2: D, 3: "n-cmp", 4: "n-act" }, { 3: "Dirty Page #19", 4: "fsync(LSN 9042)" }), P([{ text: "Page #19: id=2 bal=8200 (DIRTY)", cls: "is-cmp" }], [{ text: `${wal} [FSYNCED]`, cls: "is-done" }], [{ text: `${oldPage} (old)` }])), note: "`COMMIT`: the engine calls `fsync()` on the WAL and waits until the disk confirms `LSN 9042`. This one short sequential write is the only disk wait of the transaction." },
                { stage: stackHTML(pipelineSVG(steps, { 0: D, 1: D, 2: D, 3: "n-cmp", 4: D }, { 3: "still dirty", 4: "COMMIT OK!" }), P([{ text: "Page #19: id=2 bal=8200 (DIRTY)", cls: "is-cmp" }], [{ text: `${wal} [FSYNCED]`, cls: "is-done" }], [{ text: `${oldPage} (old!)`, cls: "is-out" }]), rowHTML("Client", [{ t: "COMMIT OK (~0.8 ms)", c: "is-done" }])), note: "The client gets `COMMIT OK` after about `0.8 ms`, although the data file still says `7900`. If the power fails now, the engine replays `LSN 9042` at restart and the `8200` is back." },
                { stage: stackHTML(pipelineSVG(steps, { 0: D, 1: D, 2: D, 3: D, 4: D }, { 3: "Clean Page #19", 4: "Async Flush" }), P([{ text: "Page #19: id=2 bal=8200 (clean)", cls: "is-done" }], [{ text: `${wal} [FSYNCED]`, cls: "is-done" }], [{ text: "Page #19: id=2 bal=8200", cls: "is-done" }])), note: "<b>Conclusion.</b> Later the background checkpointer writes `Page #19` to the data file. Change the page in RAM, make a small WAL record durable, write the big page later: this gives fast commits and crash safety together." },
            ]);
        },
    };

    VIZ["q01-file-vs-db"] = {
        title: "Concurrent Debits ($40 & $35 from $100): Flat JSON File vs ACID Transaction",
        legend: [["lg-act", "running debit"], ["lg-done", "valid state ($25)"], ["lg-out", "lost update ($65)!"]],
        options: [
            { value: "acid", label: "Optimal: Transactional Relative UPDATE ($25)" },
            { value: "file", label: "Baseline: JSON Read-Modify-Write Race ($65 Bug)" },
        ],
        build(opt = "acid") {
            if (opt === "file") {
                const S = (file, a, b) => panesHTML([{ title: "wallet.json (disk)", items: [file] }, { title: "Worker A (debit $40)", items: [a] }, { title: "Worker B (debit $35)", items: [b] }]);
                return framesFrom([
                    { stage: S({ text: '{"u1": 100}', cls: "is-done" }, "idle", "idle"), note: "Scene: `wallet.json` holds `$100` for user `u1`. Worker A must take `$40`, worker B `$35`. The correct end balance is `100 - 40 - 35 = 25`." },
                    { stage: S('{"u1": 100}', { text: "read file -> 100", cls: "is-act" }, "idle"), note: "Worker A reads the whole file and keeps `100` in its own memory." },
                    { stage: S('{"u1": 100}', "has 100 in memory", { text: "read file -> 100", cls: "is-act" }), note: "Worker B reads the file **before A has written anything**. It also sees `100`. Nothing in a plain file tells B that A is in the middle of a change." },
                    { stage: S('{"u1": 100}', { text: "100 - 40 = 60", cls: "is-cmp" }, { text: "100 - 35 = 65", cls: "is-cmp" }), note: "Each worker computes its new balance from its private copy: A gets `60`, B gets `65`. Both numbers are based on the same old `100`." },
                    { stage: S({ text: '{"u1": 60}  (written by A)', cls: "is-cmp" }, { text: "write file <- 60", cls: "is-act" }, "still holds 65"), note: "Worker A rewrites the file with `60`. So far the file is correct for A's debit alone." },
                    { stage: S({ text: '{"u1": 65}  (written by B)', cls: "is-out" }, "done", { text: "write file <- 65", cls: "is-act" }), note: "Worker B rewrites the file with `65`. This overwrites A's `60`: the `$40` debit is gone. This is a **lost update**." },
                    { stage: S({ text: '{"u1": 6', cls: "is-out" }, "done", { text: "crash in the middle of write", cls: "is-out" }), note: "A second problem, even with one worker: if the process dies in the middle of rewriting the file, half a file stays on disk (`{\"u1\": 6`). This is a **torn write**, and the JSON cannot be parsed any more." },
                    { stage: panesHTML([{ title: "wallet.json", items: [{ text: '{"u1": 65}', cls: "is-out" }] }, { title: "Audit", items: [{ text: "expected 100 - 40 - 35 = 25", cls: "is-done" }, { text: "found 65: $40 was never taken", cls: "is-out" }] }]), note: "<b>Conclusion.</b> Read, change in memory, write back: with a plain file two workers overwrite each other (`65` instead of `25`), and a crash can leave half a file. The file has no locks and no log." },
                ]);
            }
            const H = ["user_id", "balance", "row lock"];
            const S = (bal, lock, mark, a, b) => stackHTML(tableHTML(H, [["u1", bal, lock]], { 0: mark }), rowHTML("Tx A (-40)", [a]), rowHTML("Tx B (-35)", [b]));
            return framesFrom([
                { stage: S("100", "free", "is-done", "not started", "not started"), note: "Scene: table `wallets` has one row, `u1` with `balance = 100`, and the rule `CHECK (balance >= 0)`. Tx A will take `$40`, Tx B `$35`." },
                { stage: S("100", "locked by Tx A", "is-act", { t: "UPDATE ... balance = balance - 40", c: "is-act" }, "not started"), note: "Tx A runs `UPDATE wallets SET balance = balance - 40 WHERE user_id = 'u1'`. The engine first puts an exclusive **row lock** on `u1` for Tx A." },
                { stage: S("60 (not committed)", "locked by Tx A", "is-act", { t: "100 - 40 = 60", c: "is-cmp" }, "not started"), note: "The engine itself computes `100 - 40 = 60` on the locked row. The new value exists only inside Tx A so far." },
                { stage: S("60 (not committed)", "locked by Tx A", "is-act", { t: "holds the lock", c: "is-cmp" }, { t: "UPDATE ... balance - 35: WAITING for the lock", c: "is-ghost" }), note: "Tx B sends its `UPDATE ... balance = balance - 35`. The row is locked, so Tx B **waits**. It has not read any balance, so it cannot work with an old `100`." },
                { stage: S("60", "free", "is-done", { t: "COMMIT (WAL fsync)", c: "is-done" }, { t: "wakes up", c: "is-act" }), note: "Tx A commits: the WAL record is on disk, `60` is now the official balance, and the lock is released. Tx B wakes up." },
                { stage: S("25 (not committed)", "locked by Tx B", "is-act", { t: "committed", c: "is-done" }, { t: "60 - 35 = 25", c: "is-cmp" }), note: "Tx B gets the lock and its `balance - 35` runs on the **current** row: `60 - 35 = 25`. The check `25 >= 0` passes." },
                { stage: S("25", "free", "is-done", { t: "committed", c: "is-done" }, { t: "COMMIT", c: "is-done" }), note: "Tx B commits. Both debits are in the balance: `100 - 40 - 35 = 25`." },
                { stage: stackHTML(tableHTML(H, [["u1", "25", "free"]], { 0: "is-done" }), listHTML("Tx C (-30)", [{ text: "25 - 30 = -5", cls: "is-out" }, { text: "CHECK (balance >= 0) failed: rolled back", cls: "is-out" }])), note: "Edge case: a third debit of `$30` would give `25 - 30 = -5`. The `CHECK` rejects the statement and the balance stays `25`. No application code had to test this." },
                { stage: stackHTML(tableHTML(H, [["u1", "25", "free"]], { 0: "is-done" }), listHTML("Result", [{ text: "A: -40 kept", cls: "is-done" }, { text: "B: -35 kept", cls: "is-done" }, { text: "C: rejected", cls: "is-out" }])), note: "<b>Conclusion.</b> The row lock makes the two debits run one after the other, and `balance = balance - ?` is computed by the engine on the current row. The result is always `25`, never `65`." },
            ]);
        },
    };

    VIZ["t02-constraints-and-nulls"] = {
        title: "Relational Constraints & Three-Valued NULL Filtering (TRUE / FALSE / UNKNOWN)",
        legend: [["lg-done", "TRUE (kept)"], ["lg-out", "FALSE / UNKNOWN (dropped)"], ["lg-act", "evaluating"]],
        build() {
            const hdr = ["id", "email (UNIQUE)", "coupon_code", "!= 'VIP'", "IS NOT 'VIP'"];
            const T = (r1, r2, r3, rows = {}, cellsM = {}) => tableHTML(hdr, [["1", "ada@db.io", "'VIP'", ...r1], ["2", "bob@db.io", "'SAVE10'", ...r2], ["3", "cat@db.io", "NULL", ...r3]], rows, cellsM);
            const q = ["?", "?"];
            return framesFrom([
                { stage: T(q, q, q), note: "Scene: marketing wants every customer who is **not** on the `'VIP'` coupon. Ada has `'VIP'`, Bob has `'SAVE10'`, and Cat has `NULL` (no coupon entered). Expected result: Bob and Cat." },
                { stage: T(["FALSE", "FALSE"], q, q, { 0: "is-act" }), note: "Row 1 (Ada): `'VIP' != 'VIP'` is `FALSE`. Ada is on the VIP coupon, so leaving her out is correct. Both operators agree." },
                { stage: T(["FALSE", "FALSE"], ["TRUE", "TRUE"], q, { 1: "is-act" }), note: "Row 2 (Bob): `'SAVE10' != 'VIP'` is `TRUE`. Bob is kept. Both operators agree again." },
                { stage: T(["FALSE", "FALSE"], ["TRUE", "TRUE"], ["UNKNOWN", "?"], {}, { "3,2": "is-act", "3,3": "is-act" }), note: "Row 3 (Cat): `NULL != 'VIP'`. `NULL` means the value is missing, so the engine cannot say yes or no. The answer is the third value: **UNKNOWN**." },
                { stage: T(["FALSE", "FALSE"], ["TRUE", "TRUE"], ["UNKNOWN (dropped)", "?"], { 0: "is-out", 1: "is-done" }, { "3,0": "is-out", "3,1": "is-out", "3,2": "is-out", "3,3": "is-out" }), note: "`WHERE` keeps a row only when the result is `TRUE`. `UNKNOWN` is not `TRUE`, so Cat is dropped without any error. The query returns only Bob: one customer is missing." },
                { stage: stackHTML(T(["FALSE", "FALSE"], ["TRUE", "TRUE"], ["UNKNOWN (dropped)", "?"], {}, { "3,3": "is-out" }), listHTML("Try NOT (coupon_code = 'VIP')", [{ text: "NULL = 'VIP' -> UNKNOWN", cls: "is-cmp" }, { text: "NOT UNKNOWN -> UNKNOWN", cls: "is-out" }, { text: "Cat is still dropped", cls: "is-out" }])), note: "A common wrong fix: `WHERE NOT (coupon_code = 'VIP')`. `NULL = 'VIP'` is `UNKNOWN`, and `NOT UNKNOWN` is still `UNKNOWN`. Turning the test around does not help." },
                { stage: T(["FALSE", "FALSE"], ["TRUE", "TRUE"], ["UNKNOWN (dropped)", "TRUE (kept)"], {}, { "3,3": "is-out", "3,4": "is-done" }), note: "The fix is an operator that treats `NULL` as a normal value: `coupon_code IS DISTINCT FROM 'VIP'` (written `IS NOT 'VIP'` in SQLite). For Cat it gives a plain `TRUE`." },
                { stage: tableHTML(hdr, [["2", "bob@db.io", "'SAVE10'", "TRUE", "TRUE"], ["3", "cat@db.io", "NULL", "dropped by !=", "TRUE"]], { 0: "is-done", 1: "is-done" }, { "2,3": "is-out" }), note: "<b>Conclusion.</b> `=` and `!=` return `UNKNOWN` when one side is `NULL`, and `WHERE` drops `UNKNOWN`. On a column that can be `NULL`, use `IS NULL`, `IS NOT NULL` or `IS DISTINCT FROM`. Now the result is Bob and Cat." },
            ]);
        },
    };

    VIZ["q02-schema-constraints"] = {
        title: "Guarding Domain Invariants: App Pre-Checks vs Engine UNIQUE / FK / CHECK",
        legend: [["lg-done", "valid commit"], ["lg-out", "rejected / corrupted"], ["lg-act", "checking"]],
        options: [
            { value: "schema", label: "Optimal: Engine UNIQUE + REFERENCES + CHECK" },
            { value: "loose", label: "Baseline: Unconstrained Table + App SELECT Check" },
        ],
        build(opt = "schema") {
            if (opt === "loose") {
                const S = (p1, p2, cust, ord) => panesHTML([{ title: "App Pod 1", items: [p1] }, { title: "App Pod 2", items: [p2] }, { title: "customers_loose", items: cust, empty: "empty" }, { title: "orders_loose", items: ord, empty: "empty" }]);
                const c1 = "(1, 'ada@db.io')", c2 = { text: "(2, 'ada@db.io') DUPLICATE", cls: "is-out" }, o1 = { text: "(101, cust=999, cents=-500)", cls: "is-out" };
                return framesFrom([
                    { stage: S("signup ada@db.io", "signup ada@db.io", [], []), note: "Scene: `customers_loose` and `orders_loose` have **no constraints**. Two app pods get a signup for `ada@db.io` in the same millisecond. Each pod checks first, then inserts." },
                    { stage: S({ text: "SELECT email='ada@db.io' -> 0 rows", cls: "is-act" }, "signup ada@db.io", [], []), note: "Pod 1 asks: is there a customer with `email = 'ada@db.io'`? The answer is `0` rows, so pod 1 decides the email is free." },
                    { stage: S({ text: "saw 0 rows", cls: "is-cmp" }, { text: "SELECT email='ada@db.io' -> 0 rows", cls: "is-act" }, [], []), note: "Pod 2 asks the same question **before pod 1 has inserted**. It also gets `0` rows. Both pods now believe the email is free." },
                    { stage: S({ text: "INSERT (1, 'ada@db.io') -> OK", cls: "is-done" }, { text: "saw 0 rows", cls: "is-cmp" }, [{ text: c1, cls: "is-done" }], []), note: "Pod 1 inserts customer `1`. This is fine so far." },
                    { stage: S("done", { text: "INSERT (2, 'ada@db.io') -> OK", cls: "is-out" }, [c1, c2], []), note: "Pod 2 inserts customer `2` with the same email. Its check is now out of date, and the table has no `UNIQUE` rule to stop it: two accounts for one email." },
                    { stage: S("done", "done", [c1, c2], [o1]), note: "Next, a bug in the checkout worker runs `INSERT INTO orders_loose VALUES (101, 999, -500)`: customer `999` does not exist and the total is negative. The table accepts it." },
                    { stage: panesHTML([{ title: "customers_loose", items: [c1, c2] }, { title: "orders_loose", items: [o1] }, { title: "What the app sees later", items: [{ text: "login ada@db.io -> 2 accounts", cls: "is-out" }, { text: "order 101 -> customer not found", cls: "is-out" }, { text: "revenue report: SUM = -500", cls: "is-out" }] }]), note: "The damage shows up later and far from its cause: a login finds `2` accounts, order `101` joins to no customer, and the revenue sum is `-500`." },
                    { stage: listHTML("Committed state", [{ text: "2 customers, same email", cls: "is-out" }, { text: "1 order without a customer", cls: "is-out" }, { text: "total_cents = -500", cls: "is-out" }]), note: "<b>Conclusion.</b> A `SELECT` check in the application is out of date as soon as another writer acts between the check and the `INSERT`. And a bug in any other program skips the check completely." },
                ]);
            }
            const H = ["Statement", "Rule checked", "Outcome"];
            const R = [
                ["INSERT customer (1, 'ada@db.io')", "UNIQUE(email): not in the index", "COMMITTED"],
                ["INSERT customer (2, 'ada@db.io')", "UNIQUE(email): already there", "ABORT: UNIQUE failed"],
                ["INSERT order (101, cust=999, 1500)", "REFERENCES customers(id): no 999", "ABORT: FK failed"],
                ["INSERT order (102, cust=1, -500)", "CHECK (total_cents > 0): -500", "ABORT: CHECK failed"],
                ["INSERT order (101, cust=1, 4900)", "PK + FK + CHECK all pass", "COMMITTED"],
                ["DELETE customer 1", "ON DELETE RESTRICT: order 101", "ABORT: FK failed"],
            ];
            const T = (n, last) => { const m = {}; for (let i = 0; i < n; i++) m[i] = R[i][2] === "COMMITTED" ? "is-done" : "is-out"; m[n - 1] = last || m[n - 1]; return tableHTML(H, R.slice(0, n), m); };
            return framesFrom([
                { stage: panesHTML([{ title: "customers", items: ["id INTEGER PRIMARY KEY", "email TEXT NOT NULL UNIQUE"] }, { title: "orders", items: ["id INTEGER PRIMARY KEY", "customer_id NOT NULL REFERENCES customers(id) ON DELETE RESTRICT", "total_cents NOT NULL CHECK (total_cents > 0)"] }]), note: "Scene: the same two tables, but now the rules are written in the schema. Both tables are empty. Six statements arrive, and four of them are wrong." },
                { stage: T(1, "is-act"), note: "First signup: `INSERT INTO customers VALUES (1, 'ada@db.io')`. The engine looks in the unique index on `email`, finds no entry, and commits the row." },
                { stage: T(2), note: "The second pod inserts `(2, 'ada@db.io')`. The engine finds `'ada@db.io'` already in the unique index and aborts: `UNIQUE constraint failed: customers.email`. The check and the insert are one atomic step, so no race is possible." },
                { stage: T(3), note: "The buggy worker inserts order `(101, 999, 1500)`. The engine looks up `customers.id = 999`, finds nothing, and aborts: `FOREIGN KEY constraint failed`. No order without a customer can exist." },
                { stage: T(4), note: "It tries again with a real customer but a wrong amount: `(102, 1, -500)`. Customer `1` exists, but `-500 > 0` is false: `CHECK constraint failed`." },
                { stage: T(5, "is-act"), note: "A correct order `(101, 1, 4900)`: the id is new, customer `1` exists, and `4900 > 0`. All three rules pass and the row is committed." },
                { stage: T(6), note: "Edge case: someone deletes customer `1`. Order `101` still points to it, and the key says `ON DELETE RESTRICT`, so the delete is refused. The order cannot lose its customer later either." },
                { stage: panesHTML([{ title: "customers", items: [{ text: "(1, 'ada@db.io')", cls: "is-done" }] }, { title: "orders", items: [{ text: "(101, cust=1, 4900)", cls: "is-done" }] }, { title: "Rejected", items: [{ text: "duplicate email", cls: "is-out" }, { text: "order for customer 999", cls: "is-out" }, { text: "total -500", cls: "is-out" }, { text: "delete of customer 1", cls: "is-out" }] }]), note: "<b>Conclusion.</b> `UNIQUE`, `FOREIGN KEY` and `CHECK` are tested by the engine inside every write, for every program and every concurrent writer. Two good rows are stored; four bad statements left no trace." },
            ]);
        },
    };

    VIZ["t03-logical-sql-order"] = {
        title: "Logical SQL Evaluation Order vs Written Clause Order",
        legend: [["lg-act", "executing step"], ["lg-done", "evaluated (aliases exist)"]],
        build() {
            const pipe = ["1. FROM/JOIN", "2. WHERE", "3. GROUP BY", "4. HAVING", "5. SELECT", "6. ORDER/LIMIT"];
            const D = "n-done";
            const H3 = ["region", "status", "cents"];
            const all = [["EU", "paid", "8000"], ["EU", "paid", "5000"], ["EU", "void", "9000"], ["US", "paid", "4000"]];
            const paid = [all[0], all[1], all[3]];
            return framesFrom([
                { stage: stackHTML(pipelineSVG(pipe), codeHTML(["SELECT region, SUM(cents) AS rev_cents", "FROM invoices", "WHERE status = 'paid'", "GROUP BY region", "HAVING SUM(cents) >= 10000", "ORDER BY rev_cents DESC", "LIMIT 5;"], { 0: "is-cmp" })), note: "Scene: the query is **written** starting with `SELECT`, where the alias `rev_cents` is defined. The engine does **not** run it in this order. Watch where `SELECT` (line 1) comes in the pipeline." },
                { stage: stackHTML(pipelineSVG(pipe, { 0: "n-act" }, { 0: "Load 4 rows" }), tableHTML(H3, all)), note: "Step 1 (`FROM invoices`): the engine loads the table: `4` rows. `SELECT` has not run, so no output column and no alias exists yet." },
                { stage: stackHTML(pipelineSVG(pipe, { 0: D, 1: "n-act" }, { 1: "status='paid'" }), tableHTML(H3, all, { 0: "is-done", 1: "is-done", 2: "is-out", 3: "is-done" })), note: "Step 2 (`WHERE status = 'paid'`): each row is tested alone. The `void` row with `9000` is dropped: `3` rows are left." },
                { stage: stackHTML(pipelineSVG(pipe, { 0: D, 1: "n-out" }, { 1: "rev_cents ???", 4: "alias is made here" }), tableHTML(H3, paid), listHTML("If you write", [{ text: "WHERE rev_cents >= 10000", cls: "is-out" }, { text: "error: column rev_cents does not exist", cls: "is-out" }])), note: "Edge case: `WHERE rev_cents >= 10000` fails. `rev_cents` is made in step 5, three steps **after** `WHERE`. For the same reason `WHERE` cannot use `SUM()`: the groups do not exist yet." },
                { stage: stackHTML(pipelineSVG(pipe, { 0: D, 1: D, 2: "n-act" }, { 2: "2 groups" }), tableHTML(["region", "rows in the group", "SUM(cents)"], [["EU", "8000, 5000", "13000"], ["US", "4000", "4000"]], { 0: "is-act", 1: "is-act" })), note: "Step 3 (`GROUP BY region`): the `3` rows collapse into `2` groups. `EU`: `8000 + 5000 = 13000`. `US`: `4000`." },
                { stage: stackHTML(pipelineSVG(pipe, { 0: D, 1: D, 2: D, 3: "n-act" }, { 3: "SUM >= 10000" }), tableHTML(["region", "SUM(cents)", "HAVING SUM(cents) >= 10000"], [["EU", "13000", "TRUE (kept)"], ["US", "4000", "FALSE (dropped)"]], { 0: "is-done", 1: "is-out" })), note: "Step 4 (`HAVING SUM(cents) >= 10000`): this filter runs on whole groups, after the sums exist. `EU` with `13000` stays, `US` with `4000` goes." },
                { stage: stackHTML(pipelineSVG(pipe, { 0: D, 1: D, 2: D, 3: D, 4: "n-act" }, { 4: "alias created" }), tableHTML(["region", "rev_cents (new name)"], [["EU", "13000"]], { 0: "is-act" })), note: "Step 5 (`SELECT region, SUM(cents) AS rev_cents`): only now are the output columns built, and the name `rev_cents` exists from here on." },
                { stage: stackHTML(pipelineSVG(pipe, { 0: D, 1: D, 2: D, 3: D, 4: D, 5: "n-act" }, { 5: "sort by rev_cents" }), tableHTML(["region", "rev_cents"], [["EU", "13000"]], { 0: "is-act" }), rowHTML("ORDER BY rev_cents DESC", [{ t: "alias is visible: OK", c: "is-done" }])), note: "Step 7 (`ORDER BY rev_cents DESC`): sorting runs after `SELECT`, so the alias can be used here. (Step 6, `DISTINCT`, is not in this query.)" },
                { stage: stackHTML(pipelineSVG(pipe, { 0: D, 1: D, 2: D, 3: D, 4: D, 5: D }, { 5: "LIMIT 5: 1 row out" }), tableHTML(["region", "rev_cents"], [["EU", "13000"]], { 0: "is-done" })), note: "<b>Conclusion.</b> Step 8 (`LIMIT 5`) cuts the sorted rows: here only `1` row exists. Run order: `FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT`. An alias works in `ORDER BY`; to filter on it, put the query in a CTE and filter outside." },
            ]);
        },
    };

    VIZ["q03-atomic-upsert"] = {
        title: "Inventory Upsert: 2-Trip Check-Then-Act vs Atomic ON CONFLICT DO UPDATE RETURNING",
        legend: [["lg-act", "active query"], ["lg-done", "atomic upsert"], ["lg-out", "UNIQUE crash!"]],
        options: [
            { value: "upsert", label: "Optimal: 1-Trip ON CONFLICT DO UPDATE RETURNING" },
            { value: "naive", label: "Baseline: SELECT Then INSERT Race Condition" },
        ],
        build(opt = "upsert") {
            if (opt === "naive") {
                const S = (a, b, inv) => panesHTML([{ title: "Scanner A (+12)", items: [a] }, { title: "Scanner B (+4)", items: [b] }, { title: "inventory", items: inv }]);
                const base = "SSD-1TB: 10", none = { text: "NVME-2TB: no row", cls: "is-ghost" }, twelve = { text: "NVME-2TB: 12", cls: "is-done" };
                return framesFrom([
                    { stage: S("scanned NVME-2TB", "scanned NVME-2TB", [base, none]), note: "Scene: two scanners register the new SKU `NVME-2TB` at the same moment: A counted `12` pieces, B counted `4`. The table has no row for it yet. The correct end value is `12 + 4 = 16`." },
                    { stage: S({ text: "Trip 1: SELECT qty -> None", cls: "is-act" }, "scanned NVME-2TB", [base, none]), note: "Scanner A, round trip 1: `SELECT qty FROM inventory WHERE sku = 'NVME-2TB'` returns `None`." },
                    { stage: S({ text: "got None", cls: "is-cmp" }, { text: "Trip 1: SELECT qty -> None", cls: "is-act" }, [base, none]), note: "Scanner B, round trip 1: the same `SELECT`, **before A has inserted**. It also returns `None`." },
                    { stage: S({ text: "None -> plan: INSERT 12", cls: "is-cmp" }, { text: "None -> plan: INSERT 4", cls: "is-cmp" }, [base, none]), note: "Both programs take the same branch of their `if row is None`: insert a new row. Each decision is based on an answer that is about to become wrong." },
                    { stage: S({ text: "Trip 2: INSERT 12 -> OK", cls: "is-done" }, { text: "plan: INSERT 4", cls: "is-cmp" }, [base, twelve]), note: "Scanner A, round trip 2: `INSERT INTO inventory VALUES ('NVME-2TB', 12)` arrives first and commits. The row now exists with `qty = 12`." },
                    { stage: S("done", { text: "Trip 2: INSERT 4 -> IntegrityError", cls: "is-out" }, [base, twelve]), note: "Scanner B, round trip 2: its `INSERT` of the same primary key fails with `UNIQUE constraint failed: inventory.sku`. B wanted an `UPDATE`, but it chose the branch before the row existed." },
                    { stage: S("done", { text: "+4 was not counted", cls: "is-out" }, [base, { text: "NVME-2TB: 12 (should be 16)", cls: "is-out" }]), note: "The stock says `12`, not `16`. To repair it the program must catch the error and send a third statement, an `UPDATE`, and that one needs retry code as well." },
                    { stage: listHTML("Check-then-act", [{ text: "2 round trips per scan", cls: "is-cmp" }, { text: "race between SELECT and INSERT", cls: "is-out" }, { text: "B fails, +4 lost", cls: "is-out" }]), note: "<b>Conclusion.</b> `SELECT`, then decide in the application, then write: between the two trips another writer can change the answer. It costs `2` round trips and still fails on the first insert of a new key." },
                ]);
            }
            const H = ["sku (PK)", "qty"];
            const sql = (q) => codeHTML([`INSERT INTO inventory (sku, qty) VALUES ('NVME-2TB', ${q})`, "ON CONFLICT(sku) DO UPDATE SET qty = inventory.qty + excluded.qty", "RETURNING sku, qty;"], {});
            const sqlM = (q, m) => codeHTML([`INSERT INTO inventory (sku, qty) VALUES ('NVME-2TB', ${q})`, "ON CONFLICT(sku) DO UPDATE SET qty = inventory.qty + excluded.qty", "RETURNING sku, qty;"], m);
            return framesFrom([
                { stage: stackHTML(tableHTML(H, [["SSD-1TB", "10"]]), rowHTML("Waiting", [{ t: "Scanner A: +12 NVME-2TB" }, { t: "Scanner B: +4 NVME-2TB" }])), note: "Scene: the table holds only `('SSD-1TB', 10)`. Scanner A has `+12` and scanner B has `+4` for the new SKU `NVME-2TB`. Expected end value: `16`." },
                { stage: stackHTML(rowHTML("Scanner A sends", sql(12)), tableHTML(H, [["SSD-1TB", "10"]])), note: "Scanner A sends **one** statement. It says what to do in both cases: insert the row, or, if the key is already there, add to it. The engine makes the choice, not the application." },
                { stage: stackHTML(rowHTML("Scanner A", sqlM(12, { 0: "is-act" })), tableHTML(H, [["SSD-1TB", "10"], ["NVME-2TB", "12"]], { 1: "is-act" })), note: "The engine looks up `'NVME-2TB'` in the primary-key index: not there. No conflict, so the `INSERT` part runs: `qty = 12`." },
                { stage: stackHTML(rowHTML("Scanner A", sqlM(12, { 0: "is-done", 2: "is-act" })), tableHTML(H, [["SSD-1TB", "10"], ["NVME-2TB", "12"]], { 1: "is-done" }), rowHTML("Returned to A", [{ t: "('NVME-2TB', 12)", c: "is-done" }])), note: "`RETURNING sku, qty` sends the stored row back in the same round trip: A gets `('NVME-2TB', 12)` without a second query." },
                { stage: stackHTML(rowHTML("Scanner B", sqlM(4, { 0: "is-out" })), tableHTML(H, [["SSD-1TB", "10"], ["NVME-2TB", "12"]], { 1: "is-cmp" })), note: "Scanner B's statement arrives with `4`. The index lookup finds `'NVME-2TB'` already present: a **conflict** on `sku`. There is no error; the engine switches to the other branch." },
                { stage: stackHTML(rowHTML("Scanner B", sqlM(4, { 1: "is-act" })), tableHTML(H, [["SSD-1TB", "10"], ["NVME-2TB", "16"]], { 1: "is-act" })), note: "`DO UPDATE SET qty = inventory.qty + excluded.qty`: `inventory.qty` is the stored `12`, `excluded.qty` is the `4` that could not be inserted. `12 + 4 = 16`." },
                { stage: stackHTML(rowHTML("Scanner B", sqlM(4, { 1: "is-done", 2: "is-act" })), tableHTML(H, [["SSD-1TB", "10"], ["NVME-2TB", "16"]], { 1: "is-done" }), rowHTML("Returned to B", [{ t: "('NVME-2TB', 16)", c: "is-done" }])), note: "`RETURNING` gives B the new total `('NVME-2TB', 16)`. B also needed exactly one round trip." },
                { stage: stackHTML(tableHTML(H, [["SSD-1TB", "10"], ["NVME-2TB", "16"]], { 1: "is-done" }), rowHTML("Returned", [{ t: "A -> ('NVME-2TB', 12)", c: "is-done" }, { t: "B -> ('NVME-2TB', 16)", c: "is-done" }]), rowHTML("If B had been first", [{ t: "B inserts 4, A updates to 4 + 12 = 16", c: "is-cmp" }])), note: "<b>Conclusion.</b> `INSERT ... ON CONFLICT DO UPDATE ... RETURNING` checks and writes in one atomic statement. Whichever scanner arrives first, the end value is `16`, with `1` round trip each and no retry code." },
            ]);
        },
    };

    VIZ["t04-join-mechanics"] = {
        title: "LEFT JOIN Filter Placement: Predicate in ON vs Predicate in WHERE",
        legend: [["lg-done", "preserved row"], ["lg-out", "accidentally dropped!"], ["lg-cmp", "NULL-padded outer row"]],
        options: [
            { value: "on", label: "Correct: Date Filter in LEFT JOIN ... ON" },
            { value: "where", label: "Buggy: Date Filter in WHERE (Destroys Outer Join!)" },
        ],
        build(opt = "on") {
            const tables = panesHTML([{ title: "users (left)", items: ["1: Ada", "2: Bob", "3: Cleo"] }, { title: "purchases (right)", items: ["10: user_id=1, 2026-03-01", "11: user_id=1, 2026-04-05"] }]);
            if (opt === "where") {
                const H = ["u.name", "p.id", "p.created_date", "WHERE p.created_date >= '2026-04-01'"];
                const J = (w, rows, cm = {}) => tableHTML(H, [["Ada", "10", "2026-03-01", w[0]], ["Ada", "11", "2026-04-05", w[1]], ["Bob", "NULL", "NULL", w[2]], ["Cleo", "NULL", "NULL", w[3]]], rows, cm);
                return framesFrom([
                    { stage: tables, note: "Scene: the report must show the April order count of **all 3** users, also `0` for Bob and Cleo, who never bought anything. Ada has one order in March and one in April." },
                    { stage: stackHTML(rowHTML("Query", [{ t: "LEFT JOIN purchases p ON p.user_id = u.id", c: "is-act" }, { t: "WHERE p.created_date >= '2026-04-01'", c: "is-cmp" }]), tableHTML(["u.name", "p.id", "p.created_date"], [["Ada", "10", "2026-03-01"], ["Ada", "11", "2026-04-05"]], { 0: "is-act", 1: "is-act" })), note: "The join runs first, with only `p.user_id = u.id` in `ON`. Ada matches purchases `10` and `11`: `2` joined rows." },
                    { stage: tableHTML(["u.name", "p.id", "p.created_date"], [["Ada", "10", "2026-03-01"], ["Ada", "11", "2026-04-05"], ["Bob", "NULL", "NULL"], ["Cleo", "NULL", "NULL"]], { 2: "is-cmp", 3: "is-cmp" }), note: "Bob and Cleo have no match. The `LEFT JOIN` still emits one row for each of them and fills the purchase columns with `NULL`. At this point the outer join has done its job: `4` rows, all users present." },
                    { stage: J(["FALSE (dropped)", "?", "?", "?"], { 0: "is-out" }), note: "Now `WHERE` runs on the joined rows. Row 1: `'2026-03-01' >= '2026-04-01'` is `FALSE`. The March order is dropped, which is what we wanted." },
                    { stage: J(["FALSE (dropped)", "TRUE (kept)", "?", "?"], { 0: "is-out", 1: "is-done" }), note: "Row 2: `'2026-04-05' >= '2026-04-01'` is `TRUE`. Ada's April order is kept." },
                    { stage: J(["FALSE (dropped)", "TRUE (kept)", "UNKNOWN (dropped!)", "UNKNOWN (dropped!)"], { 0: "is-out", 1: "is-done", 2: "is-out", 3: "is-out" }), note: "Rows 3 and 4: `p.created_date` is `NULL` here, and `NULL >= '2026-04-01'` is `UNKNOWN`. `WHERE` keeps only `TRUE`, so the padded rows of Bob and Cleo are thrown away." },
                    { stage: stackHTML(tableHTML(["u.name", "COUNT(p.id)"], [["Ada", "1"]], { 0: "is-act" }), listHTML("Missing from the report", [{ text: "Bob: expected 0", cls: "is-out" }, { text: "Cleo: expected 0", cls: "is-out" }])), note: "After `GROUP BY` only Ada is left with `1`. The report should have `3` lines; Bob and Cleo with `0` are missing, and there is no error message." },
                    { stage: listHTML("Result", [{ text: "LEFT JOIN + WHERE on the right table", cls: "is-cmp" }, { text: "= INNER JOIN", cls: "is-out" }]), note: "<b>Conclusion.</b> A `WHERE` condition on a right-table column removes every `NULL`-padded row, so the `LEFT JOIN` behaves like an `INNER JOIN`. A filter that must not remove left rows belongs in `ON`." },
                ]);
            }
            const H = ["u.name", "purchase tested", "ON: same user AND date >= 04-01", "joined row"];
            const rows = [["Ada", "10 (2026-03-01)", "FALSE: date too early", "-"], ["Ada", "11 (2026-04-05)", "TRUE", "Ada | 11"], ["Bob", "no purchase of Bob", "no match at all", "Bob | NULL"], ["Cleo", "no purchase of Cleo", "no match at all", "Cleo | NULL"]];
            const T = (n, marks) => tableHTML(H, rows.slice(0, n), marks);
            return framesFrom([
                { stage: tables, note: "Scene: the report must show the April order count of **all 3** users, also `0` for Bob and Cleo, who never bought anything. Ada has one order in March and one in April." },
                { stage: stackHTML(tables, rowHTML("Join condition", [{ t: "LEFT JOIN purchases p ON p.user_id = u.id AND p.created_date >= '2026-04-01'", c: "is-act" }])), note: "The date filter goes **inside `ON`**. There it only decides which purchases count as a match. It cannot remove a user." },
                { stage: T(1, { 0: "is-out" }), note: "Left row Ada, purchase `10`: the user matches, but `'2026-03-01' >= '2026-04-01'` is `FALSE`. The whole `ON` is `FALSE`: purchase `10` is not a match." },
                { stage: T(2, { 0: "is-out", 1: "is-done" }), note: "Left row Ada, purchase `11`: the user matches and `'2026-04-05' >= '2026-04-01'` is `TRUE`. One joined row: `Ada | 11`." },
                { stage: T(3, { 0: "is-out", 1: "is-done", 2: "is-cmp" }), note: "Left row Bob: no purchase satisfies `ON`. A `LEFT JOIN` never drops a left row, so it emits Bob once, with `NULL` in the purchase columns." },
                { stage: T(4, { 0: "is-out", 1: "is-done", 2: "is-cmp", 3: "is-cmp" }), note: "Left row Cleo: the same. No match, one `NULL`-padded row. No `WHERE` runs afterwards, so nothing removes these rows." },
                { stage: tableHTML(["u.name", "p.id"], [["Ada", "11"], ["Bob", "NULL"], ["Cleo", "NULL"]], { 0: "is-done", 1: "is-cmp", 2: "is-cmp" }), note: "The join result has `3` rows, one per user. Now `GROUP BY u.name` counts them. Important: count `p.id`, not `*`." },
                { stage: tableHTML(["u.name", "COUNT(p.id) AS april_orders", "COUNT(*) would say"], [["Ada", "1", "1"], ["Bob", "0", "1 (wrong)"], ["Cleo", "0", "1 (wrong)"]], { 0: "is-done", 1: "is-done", 2: "is-done" }, { "2,2": "is-out", "3,2": "is-out" }), note: "<b>Conclusion.</b> `COUNT(p.id)` skips `NULL`, so Bob and Cleo get `0`, while `COUNT(*)` would count their padded row as `1`. Filter on the right table in `ON`, and count a right-table column: every left row stays." },
            ]);
        },
    };

    VIZ["q04-anti-join-null-trap"] = {
        title: "Anti-Join Trap: NOT IN (with NULL) vs NOT EXISTS",
        legend: [["lg-done", "returned user"], ["lg-out", "UNKNOWN -> 0 rows!"], ["lg-act", "probing"]],
        options: [
            { value: "not-exists", label: "Optimal: NOT EXISTS Correlated Anti-Join" },
            { value: "not-in", label: "Baseline: WHERE id NOT IN (1, NULL) -> Empty Set!" },
        ],
        build(opt = "not-exists") {
            const users = { title: "users", items: ["1: Ada", "2: Bob", "3: Cleo"] };
            if (opt === "not-in") {
                const H = ["User", "id != 1", "id != NULL", "AND of both", "WHERE"];
                const R = [["1: Ada", "FALSE", "UNKNOWN", "FALSE", "dropped (correct)"], ["2: Bob", "TRUE", "UNKNOWN", "UNKNOWN", "dropped (bug)"], ["3: Cleo", "TRUE", "UNKNOWN", "UNKNOWN", "dropped (bug)"]];
                const T = (n, m) => tableHTML(H, R.slice(0, n), m);
                return framesFrom([
                    { stage: panesHTML([users, { title: "purchases (id, user_id)", items: ["10: user_id = 1", { text: "12: user_id = NULL (guest checkout)", cls: "is-cmp" }] }]), note: "Scene: find the users who never bought anything. Only Ada (`1`) has a purchase, so the answer should be Bob and Cleo. One purchase is a guest checkout with `user_id = NULL`." },
                    { stage: stackHTML(rowHTML("Query", [{ t: "WHERE id NOT IN (SELECT user_id FROM purchases)", c: "is-act" }]), listHTML("Subquery result", [{ text: "1", cls: "is-done" }, { text: "NULL", cls: "is-out" }])), note: "The subquery runs once and returns the list `(1, NULL)`. The `NULL` from the guest checkout is now inside the list." },
                    { stage: listHTML("id NOT IN (1, NULL) means", [{ text: "id != 1", cls: "is-cmp" }, { text: "AND", cls: "" }, { text: "id != NULL", cls: "is-out" }]), note: "By the SQL standard, `id NOT IN (1, NULL)` is the same as `id != 1 AND id != NULL`. The second part compares with `NULL`, so it is `UNKNOWN` for **every** id." },
                    { stage: T(1, { 0: "is-act" }), note: "Ada (`id = 1`): `1 != 1` is `FALSE`. `FALSE AND UNKNOWN` is `FALSE`. Ada is dropped, and that is correct: she has a purchase." },
                    { stage: T(2, { 0: "is-out", 1: "is-act" }), note: "Bob (`id = 2`): `2 != 1` is `TRUE`, but `2 != NULL` is `UNKNOWN`. `TRUE AND UNKNOWN` is `UNKNOWN`: the engine cannot be sure that Bob is not the unknown buyer." },
                    { stage: T(3, { 0: "is-out", 1: "is-out", 2: "is-act" }), note: "Cleo (`id = 3`): the same: `TRUE AND UNKNOWN = UNKNOWN`. No id can ever get a `TRUE` out of this list." },
                    { stage: stackHTML(T(3, { 0: "is-out", 1: "is-out", 2: "is-out" }), panesHTML([{ title: "Query output", items: [], empty: "0 rows (no error, no warning)" }])), note: "`WHERE` keeps only `TRUE`. Nobody has `TRUE`, so the query returns `0` rows. It looks as if every user had bought something." },
                    { stage: listHTML("NOT IN (subquery)", [{ text: "expected: Bob, Cleo", cls: "is-done" }, { text: "got: 0 rows", cls: "is-out" }, { text: "cause: one NULL in purchases.user_id", cls: "is-out" }]), note: "<b>Conclusion.</b> One `NULL` in the subquery makes `NOT IN` return nothing at all. The query worked until the first guest checkout was stored. Do not use `NOT IN` with a subquery on a column that can be `NULL`." },
                ]);
            }
            const idx = (a, b) => ({ title: "purchases, index on user_id", items: [a, b] });
            const H = ["User", "Probe: p.user_id = u.id", "EXISTS", "NOT EXISTS"];
            const R = [["1: Ada", "finds purchase 10, stops", "TRUE", "FALSE (dropped)"], ["2: Bob", "0 rows", "FALSE", "TRUE (kept)"], ["3: Cleo", "0 rows", "FALSE", "TRUE (kept)"]];
            const T = (n, m) => tableHTML(H, R.slice(0, n), m);
            return framesFrom([
                { stage: panesHTML([users, idx("user_id = 1 (purchase 10)", { text: "user_id = NULL (purchase 12)", cls: "is-cmp" })]), note: "Scene: the same data. Find the users who never bought anything; the answer should be Bob and Cleo. The guest checkout with `user_id = NULL` is still in the table." },
                { stage: rowHTML("Query", [{ t: "WHERE NOT EXISTS (SELECT 1 FROM purchases p WHERE p.user_id = u.id)", c: "is-act" }]), note: "`NOT EXISTS` does not build a list. For each user it asks one yes/no question: is there **at least one** purchase row with `p.user_id = u.id`?" },
                { stage: stackHTML(panesHTML([{ title: "users", items: [{ text: "1: Ada", cls: "is-act" }, "2: Bob", "3: Cleo"] }, idx({ text: "user_id = 1 (purchase 10): match", cls: "is-act" }, "user_id = NULL (purchase 12)")]), T(1, { 0: "is-out" })), note: "Ada (`id = 1`): the index probe finds purchase `10` at once and stops looking. `EXISTS` is `TRUE`, so `NOT EXISTS` is `FALSE`: Ada is dropped, correctly." },
                { stage: stackHTML(panesHTML([{ title: "users", items: ["1: Ada", { text: "2: Bob", cls: "is-act" }, "3: Cleo"] }, idx("user_id = 1: 1 = 2 is FALSE", { text: "user_id = NULL: NULL = 2 is UNKNOWN", cls: "is-cmp" })]), T(1, { 0: "is-out" })), note: "Bob (`id = 2`): the probe looks for `p.user_id = 2`. Row `1` does not match. For the guest row, `NULL = 2` is `UNKNOWN`, so this row is simply **not selected**. The subquery returns `0` rows." },
                { stage: T(2, { 0: "is-out", 1: "is-done" }), note: "`EXISTS` only asks whether the subquery returned a row. `0` rows means a plain `FALSE`; there is no `UNKNOWN` here. `NOT EXISTS` is `TRUE`: Bob is kept." },
                { stage: T(3, { 0: "is-out", 1: "is-done", 2: "is-act" }), note: "Cleo (`id = 3`): the same. The probe for `p.user_id = 3` returns `0` rows, `EXISTS` is `FALSE`, `NOT EXISTS` is `TRUE`: Cleo is kept." },
                { stage: stackHTML(T(3, { 0: "is-out", 1: "is-done", 2: "is-done" }), rowHTML("Query output", [{ t: "Bob", c: "is-done" }, { t: "Cleo", c: "is-done" }])), note: "The query returns Bob and Cleo. The `NULL` row could not hurt, because it never matched any user." },
                { stage: panesHTML([{ title: "NOT IN (1, NULL)", items: [{ text: "0 rows", cls: "is-out" }] }, { title: "NOT EXISTS", items: [{ text: "Bob", cls: "is-done" }, { text: "Cleo", cls: "is-done" }] }]), note: "<b>Conclusion.</b> `NOT EXISTS` works with \"a row was found\" or \"no row was found\", so a `NULL` in the data cannot turn the answer into `UNKNOWN`. With an index on `user_id` each probe also stops at the first match." },
                ]);
        },
    };

    VIZ["t05-window-vs-groupby"] = {
        title: "GROUP BY Row Collapse vs Window OVER (PARTITION BY dept)",
        legend: [["lg-act", "partition peer window"], ["lg-done", "detail row preserved"]],
        build() {
            const E = [["Ada", "Core", "190"], ["Bob", "Core", "175"], ["Cleo", "Core", "175"], ["Dan", "Core", "140"], ["Eve", "Infra", "185"], ["Finn", "Infra", "160"]];
            const H = ["name", "dept", "salary", "dept_avg", "vs_dept_avg", "DENSE_RANK"];
            const avg = ["170.0", "170.0", "170.0", "170.0", "172.5", "172.5"], diff = ["+20.0", "+5.0", "+5.0", "-30.0", "+12.5", "-12.5"], rank = ["1", "2", "2", "3", "1", "2"];
            /* a, d, r = how many rows already have dept_avg / vs_dept_avg / DENSE_RANK */
            const T = (a, d, r, marks, cm = {}) => tableHTML(H, E.map((e, i) => [...e, i < a ? avg[i] : "", i < d ? diff[i] : "", i < r ? rank[i] : ""]), marks, cm);
            const core = { 0: "is-act", 1: "is-act", 2: "is-act", 3: "is-act" };
            return framesFrom([
                { stage: tableHTML(["name", "dept", "salary"], E), note: "Scene: `6` employees in two departments. We want, for **each person**: how far the salary is from the department average, and the rank inside the department." },
                { stage: stackHTML(rowHTML("Query", [{ t: "SELECT dept, AVG(salary) ... GROUP BY dept", c: "is-act" }]), tableHTML(["dept", "AVG(salary)"], [["Core", "170.0"], ["Infra", "172.5"]], { 0: "is-cmp", 1: "is-cmp" })), note: "First try, `GROUP BY dept`: the `6` rows collapse into `2` rows, `Core = 170.0` and `Infra = 172.5`. The names and single salaries are gone, so no person can be compared with the average." },
                { stage: stackHTML(rowHTML("Query", [{ t: "AVG(salary) OVER (PARTITION BY dept)", c: "is-act" }]), T(0, 0, 0, core)), note: "A window function instead: `PARTITION BY dept` also makes one bucket per department, but **all rows stay**. The first partition is the `4` rows of `Core`." },
                { stage: T(4, 0, 0, core, { "1,3": "is-done", "2,3": "is-done", "3,3": "is-done", "4,3": "is-done" }), note: "The average of the partition is computed once: `(190 + 175 + 175 + 140) / 4 = 170.0`. This value is written beside **each** of the 4 rows." },
                { stage: T(4, 4, 0, core, { "1,4": "is-done", "2,4": "is-done", "3,4": "is-done", "4,4": "is-done" }), note: "Now every row can use its own salary and the group value together: `salary - 170.0` gives `+20.0`, `+5.0`, `+5.0`, `-30.0`. With `GROUP BY` this needs a second query and a join." },
                { stage: T(4, 4, 4, core, { "1,5": "is-done", "2,5": "is-cmp", "3,5": "is-cmp", "4,5": "is-done" }), note: "`DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)`: `190` is rank `1`. Bob and Cleo both have `175`, so both get rank `2`. Dan gets `3`: `DENSE_RANK` leaves no gap after a tie (`RANK` would give `4`)." },
                { stage: T(6, 6, 6, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-act", 5: "is-act" }), note: "Next partition, `Infra`: everything starts again. Average `(185 + 160) / 2 = 172.5`, differences `+12.5` and `-12.5`, ranks `1` and `2`. Rows of `Core` have no effect here." },
                { stage: stackHTML(T(6, 6, 6, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-done" }), rowHTML("Rows", [{ t: "GROUP BY: 6 in, 2 out", c: "is-cmp" }, { t: "OVER: 6 in, 6 out", c: "is-done" }])), note: "<b>Conclusion.</b> `GROUP BY` returns one row per group. A window function returns every row and adds values computed over its partition: here `6` rows in, `6` rows out, with average, difference and rank in one pass and no self-join." },
            ]);
        },
    };

    VIZ["q05-top-n-per-group"] = {
        title: "Top-2 Per Department: O(N^2) Correlated Subquery vs O(N log N) ROW_NUMBER()",
        legend: [["lg-act", "ranking partition"], ["lg-done", "rn <= 2 kept"], ["lg-out", "quadratic / filtered"]],
        options: [
            { value: "window", label: "Optimal: CTE + ROW_NUMBER() OVER (PARTITION BY dept)" },
            { value: "corr", label: "Baseline: O(N^2) Correlated COUNT(*) Subquery" },
        ],
        build(opt = "window") {
            if (opt === "corr") {
                const H = ["dept", "name", "salary", "rows scanned", "peers ranked above", "count < 2 ?"];
                const R = [["Core", "Ada", "190", "4", "0", "keep"], ["Core", "Bob", "175", "4", "1 (Ada)", "keep"], ["Core", "Cleo", "175", "4", "2 (Ada, Bob)", "drop"], ["Core", "Dan", "140", "4", "3", "drop"], ["Infra", "Eve", "185", "2", "0", "keep"], ["Infra", "Finn", "160", "2", "1 (Eve)", "keep"]];
                const T = (n, act) => { const m = {}; for (let i = 0; i < n; i++) m[i] = i >= act ? "is-act" : R[i][5] === "keep" ? "is-done" : "is-out"; return tableHTML(H, R.slice(0, n), m); };
                return framesFrom([
                    { stage: tableHTML(["dept", "name", "salary"], R.map((r) => r.slice(0, 3))), note: "Scene: return the `2` best-paid employees of each department; a tie is decided by name. The baseline asks for every row: how many peers of the same department rank above me? Keep the row if that count is below `2`." },
                    { stage: T(1, 0), note: "Ada: the inner query scans all `4` `Core` rows and finds nobody above `190`. Count `0 < 2`: keep." },
                    { stage: T(2, 1), note: "Bob: the inner query scans the same `4` `Core` rows **again**. Only Ada is above him. Count `1 < 2`: keep." },
                    { stage: T(3, 2), note: "Cleo: a third scan of the `4` rows. Ada is above her, and Bob too: same salary `175`, but `'Bob' < 'Cleo'` by name. Count `2` is not below `2`: drop." },
                    { stage: T(4, 3), note: "Dan: a fourth scan. `3` peers are above `140`: drop. For the `4` rows of `Core` the engine has read `4 x 4 = 16` rows." },
                    { stage: T(6, 4), note: "`Infra`: Eve scans `2` rows (count `0`, keep), Finn scans `2` rows (count `1`, keep). In total `16 + 4 = 20` row reads for only `6` employees. The result is correct." },
                    { stage: stackHTML(barsHTML([16, 64, 256, 1024], { 0: "is-done", 3: "is-out" }), rowHTML("Row reads", [{ t: "4 people: 16", c: "is-done" }, { t: "8 people: 64" }, { t: "16 people: 256" }, { t: "32 people: 1,024", c: "is-cmp" }])), note: "The cost grows with the square of the department size: each of the `N` rows scans all `N` peers. Twice the people means `4x` the work." },
                    { stage: listHTML("Complexity", [{ text: "N rows x N peers = O(N^2)", cls: "is-out" }, { text: "10,000 people in one dept: up to 100,000,000 peer checks", cls: "is-out" }]), note: "<b>Conclusion.</b> The correlated count gives the right answer, but it runs the inner scan once per outer row. Without a matching index this is quadratic and becomes too slow for large groups." },
                ]);
            }
            const H = ["dept", "name", "salary", "rn"];
            const S = [["Core", "Ada", "190"], ["Core", "Bob", "175"], ["Core", "Cleo", "175"], ["Core", "Dan", "140"], ["Infra", "Eve", "185"], ["Infra", "Finn", "160"]];
            const rn = ["1", "2", "3", "4", "1", "2"];
            const T = (n, marks) => tableHTML(H, S.map((r, i) => [...r, i < n ? rn[i] : ""]), marks);
            return framesFrom([
                { stage: tableHTML(["dept", "name", "salary"], [["Core", "Dan", "140"], ["Infra", "Eve", "185"], ["Core", "Bob", "175"], ["Core", "Ada", "190"], ["Infra", "Finn", "160"], ["Core", "Cleo", "175"]]), note: "Scene: the `6` rows of `employees` in the order in which they are stored. Wanted: the `2` best-paid people of each department, ties decided by name." },
                { stage: T(0, {}), note: "The window clause `PARTITION BY dept ORDER BY salary DESC, name ASC` needs **one** sort of the whole table by `(dept, salary DESC, name ASC)`. Each department is now a block, best paid first." },
                { stage: T(1, { 0: "is-act" }), note: "`ROW_NUMBER()` walks down the sorted rows and counts. First row of `Core`: Ada with `190` gets `rn = 1`." },
                { stage: T(3, { 0: "is-done", 1: "is-act", 2: "is-act" }), note: "Bob and Cleo both earn `175`. `ROW_NUMBER()` never gives the same number twice, so the second sort key `name ASC` decides: Bob `rn = 2`, Cleo `rn = 3`. Without this tie-breaker the order would be random." },
                { stage: T(4, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-act" }), note: "Dan with `140` gets `rn = 4`. The `Core` partition is finished after one walk over its `4` rows." },
                { stage: T(6, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-act", 5: "is-act" }), note: "The department changes to `Infra`, so the counter starts again at `1`: Eve `rn = 1`, Finn `rn = 2`." },
                { stage: T(6, { 0: "is-done", 1: "is-done", 2: "is-out", 3: "is-out", 4: "is-done", 5: "is-done" }), note: "The outer query filters `WHERE rn <= 2`. Cleo (`3`) and Dan (`4`) are removed. This filter must be outside the CTE, because `WHERE` runs before window functions are computed." },
                { stage: tableHTML(H, [["Core", "Ada", "190", "1"], ["Core", "Bob", "175", "2"], ["Infra", "Eve", "185", "1"], ["Infra", "Finn", "160", "2"]], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "<b>Conclusion.</b> One sort, one walk, one filter: `O(N log N)` instead of `O(N^2)`. Pattern for \"top N per group\": number the rows with `ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)` in a CTE, then keep `rn <= N`." },
            ]);
        },
    };

    VIZ["t06-normalization-anomalies"] = {
        title: "3NF Decomposition + Immutable Historical Invoice Price Snapshot",
        legend: [["lg-out", "update anomaly"], ["lg-done", "3NF single truth"], ["lg-cmp", "immutable snapshot"]],
        build() {
            const H = ["order_id", "cust", "tier", "tier_disc_pct", "item_price"];
            const base = [["900", "Ada", "GOLD", "10%", "10000"], ["901", "Ada", "GOLD", "10%", "10000"], ["902", "Rex", "GOLD", "10%", "10000"], ["903", "Kim", "SILVER", "5%", "8000"]];
            const N = (tiers, cust, orders) => panesHTML([{ title: "tiers", items: tiers }, { title: "customers", items: cust }, { title: "orders", items: orders }]);
            const cust = ["Ada -> GOLD", "Rex -> GOLD", "Kim -> SILVER"], orders = ["900 -> Ada", "901 -> Ada", "902 -> Rex", "903 -> Kim"];
            return framesFrom([
                { stage: tableHTML(H, base, {}, { "1,3": "is-cmp", "2,3": "is-cmp", "3,3": "is-cmp" }), note: "Scene: one wide `orders` table. The fact \"`GOLD` gives `10%`\" is not about an order, but it is stored again on every order of a GOLD customer: `3` copies here, thousands in production." },
                { stage: tableHTML(H, [base[0], base[1], ["902", "Rex", "GOLD", "15%", "10000"], base[3]], {}, { "1,3": "is-out", "2,3": "is-out", "3,3": "is-act" }), note: "**Update anomaly.** GOLD goes up to `15%`. A script updates only Rex's order `902`. Now the table says GOLD is `10%` and `15%` at the same time, and nobody can tell which is true." },
                { stage: stackHTML(tableHTML(H, base), listHTML("INSERT", [{ text: "(order_id = NULL, PLATINUM, 20%)", cls: "is-out" }, { text: "rejected: an order row needs an order", cls: "is-out" }])), note: "**Insert anomaly.** A new tier `PLATINUM` with `20%` cannot be stored: this table can hold a tier only as part of an order, and nobody has ordered on PLATINUM yet." },
                { stage: tableHTML(H, base, { 3: "is-out" }), note: "**Delete anomaly.** Kim's order `903` is the only row with `SILVER`. If this order is deleted, the fact \"`SILVER` gives `5%`\" is deleted with it." },
                { stage: stackHTML(rowHTML("Dependency", [{ t: "order -> customer", c: "is-act" }, { t: "customer -> tier", c: "is-act" }, { t: "tier -> discount", c: "is-cmp" }]), N([{ text: "GOLD: 10%", cls: "is-done" }, { text: "SILVER: 5%", cls: "is-done" }], [], [])), note: "The cause: the discount depends on the **tier**, not on the order (a transitive dependency). Third normal form moves this fact into its own table `tiers`, with one row per tier." },
                { stage: N(["GOLD: 10%", "SILVER: 5%"], cust.map((t) => ({ text: t, cls: "is-done" })), orders.map((t) => ({ text: t, cls: "is-done" }))), note: "`customers` stores which tier a customer has, and `orders` keeps only the customer id. Each fact is now in exactly one row. The discount of an order is found by following order -> customer -> tier." },
                { stage: N([{ text: "GOLD: 15% (1 row updated)", cls: "is-done" }, "SILVER: 5% (still here)", { text: "PLATINUM: 20% (new, no orders)", cls: "is-done" }], cust, ["900 -> Ada", "901 -> Ada", "902 -> Rex", { text: "903 deleted", cls: "is-ghost" }]), note: "The three problems are gone: GOLD to `15%` is `1` updated row and is true for Ada and Rex at once; `PLATINUM` is stored without any order; deleting order `903` leaves `SILVER: 5%` in place." },
                { stage: panesHTML([{ title: "products (changes over time)", items: [{ text: "50: current_price = 12900 (was 10000)", cls: "is-act" }] }, { title: "order_items (frozen copy)", items: [{ text: "order 900, product 50, qty 2", cls: "is-cmp" }, { text: "unit_price_at_purchase_cents = 10000", cls: "is-cmp" }] }]), note: "The opposite case: the product price rises from `10000` to `12900`. Order `900` was paid at `10000`. If it only pointed to the product, the old invoice would change to `25800`. So the price at checkout is **copied** on purpose: `2 x 10000 = 20000` forever." },
                { stage: panesHTML([{ title: "Normalize (one copy)", items: [{ text: "tier -> discount", cls: "is-done" }, { text: "customer -> tier", cls: "is-done" }] }, { title: "Snapshot (copy on purpose)", items: [{ text: "price at purchase", cls: "is-cmp" }] }]), note: "<b>Conclusion.</b> Store a fact that can change in exactly one place, so one update is enough and no copy can disagree. Copy a value only when it must stay as it was at one moment, like the price on a paid invoice." },
            ]);
        },
    };

    VIZ["q06-1nf-junction"] = {
        title: "1NF Tags: CSV LIKE '%sql%' False Positive vs Normalized Junction B+Tree",
        legend: [["lg-out", "false match on 'nosql'!"], ["lg-done", "exact O(log N) PK seek"]],
        options: [
            { value: "junction", label: "Optimal: post_tags(tag, post_id) Junction Table" },
            { value: "csv", label: "Baseline: tags_csv LIKE '%sql%' (False Positive)" },
        ],
        build(opt = "junction") {
            if (opt === "csv") {
                const H = ["id", "tags_csv", "LIKE '%sql%'"];
                const T = (a, b, m) => tableHTML(H, [["1", "'sql,postgres'", a], ["2", "'nosql,redis'", b]], m);
                return framesFrom([
                    { stage: tableHTML(["id", "tags_csv"], [["1", "'sql,postgres'"], ["2", "'nosql,redis'"]]), note: "Scene: each post keeps all its tags in one text column. Post `1` has `'sql,postgres'`, post `2` has `'nosql,redis'`. Wanted: the posts with the tag `sql`. The right answer is `[1]`." },
                    { stage: stackHTML(rowHTML("Query", [{ t: "SELECT id FROM posts WHERE tags_csv LIKE '%sql%'", c: "is-act" }]), T("?", "?", {})), note: "The only way to search inside the string is `LIKE '%sql%'`. The pattern starts with `%`, so an index cannot be used: the engine must read **every** row and search its text." },
                    { stage: T("TRUE", "?", { 0: "is-done" }), note: "Row 1: `'sql,postgres'` contains the letters `sql`. `TRUE`, and correct: post `1` really has the tag `sql`." },
                    { stage: T("TRUE", "TRUE (wrong!)", { 0: "is-done", 1: "is-out" }), note: "Row 2: `'nosql,redis'` also contains the letters `sql`, inside the word `nosql`. `LIKE` compares characters, not tags, so it answers `TRUE`." },
                    { stage: stackHTML(T("TRUE", "TRUE (wrong!)", { 0: "is-done", 1: "is-out" }), listHTML("Result", [{ text: "returned [1, 2]", cls: "is-out" }, { text: "expected [1]", cls: "is-done" }])), note: "The query returns `[1, 2]`. Post `2` about Redis is shown under the tag `sql`: a false positive, with no error." },
                    { stage: listHTML("Patch", [{ text: "',' || tags_csv || ',' LIKE '%,sql,%'", cls: "is-cmp" }, { text: "match is right now", cls: "is-done" }, { text: "still reads every row", cls: "is-out" }]), note: "A patch: add commas around the column and search for `',sql,'`. The match is correct now, but the query is harder to read and still cannot use an index." },
                    { stage: listHTML("Still not possible", [{ text: "index on one tag", cls: "is-out" }, { text: "FOREIGN KEY per tag", cls: "is-out" }, { text: "UNIQUE: 'sql,sql' is accepted", cls: "is-out" }, { text: "1,000,000 posts = 1,000,000 strings scanned", cls: "is-out" }]), note: "And the list is still one opaque string for the engine: it cannot index a single tag, cannot check a tag against a `tags` table, and cannot stop `'sql,sql'`. Every search reads the whole table: `O(N)`." },
                    { stage: listHTML("Outcome", [{ text: "wrong result [1, 2]", cls: "is-out" }, { text: "full table scan", cls: "is-out" }, { text: "no constraints", cls: "is-out" }]), note: "<b>Conclusion.</b> A comma-separated list in one column breaks `1NF`: the column holds several values, so the engine can only treat it as text. Substring search gives wrong matches and cannot use a B-Tree." },
                ]);
            }
            const L = ["nosql|2", "postgres|1", "redis|2", "sql|1"];
            return framesFrom([
                { stage: stackHTML(rowHTML("Split the lists", [{ t: "'sql,postgres' of post 1", c: "is-cmp" }, { t: "'nosql,redis' of post 2", c: "is-cmp" }]), tableHTML(["tag", "post_id"], [["sql", "1"], ["postgres", "1"], ["nosql", "2"], ["redis", "2"]])), note: "Scene: the junction table `post_tags(tag, post_id)` stores **one row per (tag, post) pair**. The two strings become `4` rows, and each cell holds exactly one value." },
                { stage: cellsHTML(L), note: "`PRIMARY KEY (tag, post_id)` keeps the rows sorted by tag in a B-Tree: `nosql`, `postgres`, `redis`, `sql`. Wanted again: the posts with the tag `sql`." },
                { stage: stackHTML(rowHTML("Query", [{ t: "SELECT post_id FROM post_tags WHERE tag = 'sql'", c: "is-act" }]), cellsHTML(L, { 1: "is-cmp" }, { 1: "compare" })), note: "The engine does a binary search on the sorted keys. Compare with the middle entry `postgres`: `'sql' > 'postgres'`, so the answer can only be on the right. `nosql` is never looked at." },
                { stage: cellsHTML(L, { 0: "is-dim", 1: "is-dim", 2: "is-cmp" }, { 2: "compare" }), note: "Next comparison, `redis`: `'sql' > 'redis'`. Go right again." },
                { stage: cellsHTML(L, { 0: "is-dim", 1: "is-dim", 2: "is-dim", 3: "is-done" }, { 3: "HIT" }), note: "`sql|1`: the whole tag is equal to `'sql'`. This is a match: `post_id = 1`. The comparison is on the complete value, so `nosql` can never count as `sql`." },
                { stage: stackHTML(cellsHTML(L, { 0: "is-dim", 1: "is-dim", 2: "is-dim", 3: "is-done" }, { 3: "HIT" }), rowHTML("Next entry", [{ t: "end of the index: stop", c: "is-cmp" }]), rowHTML("Result", [{ t: "[1]", c: "is-done" }])), note: "The engine reads on to the right while the tag is still `sql`. There is no further entry, so it stops. Result `[1]`, after `3` comparisons instead of a scan of all rows." },
                { stage: listHTML("The engine can now check", [{ text: "INSERT ('sql', 1) again -> PRIMARY KEY failed", cls: "is-out" }, { text: "INSERT ('sql', 99) -> FOREIGN KEY failed: no post 99", cls: "is-out" }]), note: "Because each value has its own cell, constraints work too: the same tag twice on one post is rejected by the primary key, and a tag for a post that does not exist is rejected by the foreign key." },
                { stage: rowHTML("EXPLAIN", [{ t: "SEARCH post_tags USING PRIMARY KEY (tag=?)", c: "is-done" }, { t: "-> [1]", c: "is-done" }]), note: "<b>Conclusion.</b> One atomic value per cell (`1NF`) and one row per pair in a junction table: the search for a tag is an exact `O(log N)` B-Tree seek, with no false match on `nosql`." },
            ]);
        },
    };

    /* ======================================================================
       BASIC: UNIT 2 — INDEXING, QUERY PLANS & ACID TRANSACTIONS (Topics 7–11)
       ====================================================================== */

    VIZ["t07-btree-composite-prefix"] = {
        title: "B+Tree 3-Level Seek & Composite ESR Prefix (tenant_id, status, created_at)",
        legend: [["lg-act", "active B+Tree hop"], ["lg-done", "matched leaf slice"], ["lg-out", "pruned subtrees"]],
        build() {
            const ROOT = "42,open | 99,closed";
            const M = ["10.. to 42,closed", "42,open,04-01..09", "99,closed..open"];
            const L = ["10,open,04-02", "42,open,04-01", "42,open,04-03", "99,closed,04-02"], par = [0, 1, 1, 2];
            /* r = root state, m / l = states of the 3 inner nodes / 4 leaves, e = edge states. A leaf may be [label, text below] */
            const tree = (r, m = [], l = [], e = {}, ml = M, ll = L) => btreeSVG(ROOT, r,
                ml.map((label, i) => ({ label, state: m[i] || "n-idle" })),
                ll.map((x, i) => ({ label: Array.isArray(x) ? x[0] : x, sub: Array.isArray(x) ? x[1] : "", state: l[i] || "n-idle", parent: par[i] })), e);
            const O = "n-out", A = "n-act", D = "n-done";
            return framesFrom([
                { stage: tree("n-idle"), note: "Scene: an index on `(tenant_id, status, created_at)`. The entries are sorted by tenant first, then by status, then by date, like a phone book. The query: `WHERE tenant_id = 42 AND status = 'open' AND created_at >= '2026-04-01'`." },
                { stage: tree(A), note: "Hop 1, the root (always in RAM). It holds two separator keys, `(42,'open')` and `(99,'closed')`, shown in the boxes without brackets and quotes. The search key is `(42,'open','04-01')`." },
                { stage: tree(D, [O, A, O], [O, "n-idle", "n-idle", O], { "r>1": "e-act" }, ["pruned", M[1], "pruned"]), note: "`(42,'open','04-01')` is not below `(42,'open')` and is below `(99,'closed')`: take the **middle** child. The subtrees of tenant `10` and tenant `99` are never read. The two equality columns did this." },
                { stage: tree(D, [O, A, O], [O, A, "n-idle", O], { "r>1": "e-done", "m1>l1": "e-act" }, ["pruned", M[1], "pruned"], ["pruned", L[1], L[2], L[3]]), note: "Hop 2, the inner node. All its entries start with `(42,'open')`, sorted by date. The third column decides now: the first leaf with `created_at >= '04-01'` is the left one." },
                { stage: tree(D, [O, D, O], [O, D, "n-idle", O], { "r>1": "e-done", "m1>l1": "e-done" }, ["pruned", M[1], "pruned"], ["pruned", [L[1], "match"], L[2], L[3]]), note: "Hop 3, the leaf: `(42,'open','04-01')` fulfils all three conditions. Emit it. The seek is finished after `3` page reads; from here the engine only walks sideways." },
                { stage: tree(D, [O, D, O], [O, D, A, O], { "r>1": "e-done", "m1>l1": "e-done", sib1: "e-act" }, ["pruned", M[1], "pruned"], ["pruned", [L[1], "match"], L[2], L[3]]), note: "The leaves are linked. Follow the link to the right: `(42,'open','04-03')` still starts with `(42,'open')` and its date is later. Emit it too, without going back to the root." },
                { stage: tree(D, [O, D, O], [O, D, D, A], { "r>1": "e-done", "m1>l1": "e-done", sib1: "e-done", sib2: "e-act" }, ["pruned", M[1], "pruned"], ["pruned", [L[1], "match"], [L[2], "match"], L[3]]), note: "Next link: `(99,'closed','04-02')`. The prefix is no longer `(42,'open')`. Because the index is sorted, no later entry can match: **stop**." },
                { stage: tree("n-cmp", ["n-cmp", "n-cmp", "n-cmp"], ["n-cmp", "n-cmp", "n-cmp", "n-cmp"], {}, ["open may be here", "open may be here", "open may be here"]), note: "Contrast: `WHERE status = 'open'` **without** `tenant_id`. Status is only sorted inside each tenant, so open rows are spread over every subtree. The root cannot rule anything out: all leaves must be read. This is the leftmost-prefix rule." },
                { stage: tree(D, [O, D, O], [O, D, D, O], { "r>1": "e-done", "m1>l1": "e-done", sib1: "e-done" }, ["pruned", M[1], "pruned"], ["pruned", [L[1], "match"], [L[2], "match"], [L[3], "stop: prefix changed"]]), note: "<b>Conclusion.</b> Equality columns first, the range column last: all matches lie next to each other in the leaves. The query costs one seek of `3` pages plus a short walk, and the rows come out already sorted by `created_at`." },
            ]);
        },
    };

    VIZ["q07-composite-column-order"] = {
        title: "Composite Index Column Order: (created_at, tenant, status) vs (tenant, status, created_at)",
        legend: [["lg-done", "tight tenant slice"], ["lg-out", "wasted cross-tenant leaf scan"]],
        options: [
            { value: "esr", label: "Optimal ESR: (tenant_id, status, created_at)" },
            { value: "bad", label: "Baseline: Range First (created_at, tenant_id, status)" },
        ],
        build(opt = "esr") {
            if (opt === "bad") {
                const L = ["03-30|t42", "04-01|t9", "04-01|t42", "04-02|t7", "04-02|t88", "04-03|t42", "04-04|t15"];
                return framesFrom([
                    { stage: cellsHTML(L), note: "Scene: the index is `(created_at, tenant_id, status)`, so the entries are sorted by **date** first. The query: `tenant_id = 42 AND status = 'open' AND created_at >= '2026-04-01'`. Tenant `42` entries are spread over all days." },
                    { stage: cellsHTML(L, { 0: "is-dim", 1: "is-active" }, { 1: "seek" }), note: "The range on the first column works: the engine seeks to the first entry with `created_at >= '04-01'` and skips `03-30`. This is all the index can do for this query." },
                    { stage: cellsHTML(L, { 0: "is-dim", 1: "is-out" }, { 1: "t9: no" }), note: "From here every entry must be read and tested. `04-01|t9`: wrong tenant, discard." },
                    { stage: cellsHTML(L, { 0: "is-dim", 1: "is-out", 2: "is-done" }, { 2: "keep" }), note: "`04-01|t42`: tenant `42`. Keep it. The engine cannot jump to the next `t42`: inside the range, tenants start again on each date." },
                    { stage: cellsHTML(L, { 0: "is-dim", 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-out" }, { 3: "t7: no", 4: "t88: no" }), note: "`04-02|t7` and `04-02|t88`: two more entries of other tenants, read and discarded." },
                    { stage: cellsHTML(L, { 0: "is-dim", 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-out", 5: "is-done", 6: "is-out" }, { 5: "keep", 6: "t15: no" }), note: "`04-03|t42`: keep. `04-04|t15`: discard. The scan cannot stop early: a `t42` entry could appear on any later date, so it runs to the **end** of the index." },
                    { stage: stackHTML(cellsHTML(L, { 0: "is-dim", 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-out", 5: "is-done", 6: "is-out" }), listHTML("Tally", [{ text: "read 6 entries", cls: "is-cmp" }, { text: "returned 2", cls: "is-done" }, { text: "4 read for nothing", cls: "is-out" }])), note: "`6` entries read for `2` results. With `1,000` tenants of the same size, about `999` of `1,000` entries read are thrown away, and the waste grows with every new tenant." },
                    { stage: listHTML("EXPLAIN", [{ text: "SEARCH events USING INDEX idx_bad_order (created_at>?)", cls: "is-out" }, { text: "tenant_id and status are only filters", cls: "is-out" }]), note: "<b>Conclusion.</b> After a range on the first column, the columns behind it cannot narrow the search any more. `EXPLAIN` shows only `created_at>?` as the search condition: every tenant's rows since April are read." },
                ]);
            }
            const L = ["t7|open|04-02", "t42|closed|04-01", "t42|open|04-01", "t42|open|04-03", "t88|open|04-02"];
            return framesFrom([
                { stage: cellsHTML(L), note: "Scene: the index is `(tenant_id, status, created_at)`: sorted by tenant, then status, then date. The query: `tenant_id = 42 AND status = 'open' AND created_at >= '2026-04-01' ORDER BY created_at DESC`." },
                { stage: cellsHTML(L, { 0: "is-dim", 1: "is-window", 2: "is-window", 3: "is-window", 4: "is-dim" }), note: "Equality on the first column: all `t42` entries are neighbours (positions `1` to `3`). Tenants `t7` and `t88` are outside and will not be read." },
                { stage: cellsHTML(L, { 0: "is-dim", 1: "is-dim", 2: "is-window", 3: "is-window", 4: "is-dim" }), note: "Equality on the second column: inside `t42` the entries are sorted by status, so `open` is again one block (positions `2` and `3`). `t42|closed` is outside." },
                { stage: cellsHTML(L, { 0: "is-dim", 1: "is-dim", 2: "is-window", 3: "is-active", 4: "is-dim" }, { 3: "seek" }), note: "Inside `(t42, open)` the entries are sorted by `created_at`. For `ORDER BY created_at DESC` the engine seeks to the **right end** of the block, the newest entry `04-03`, and will walk to the left." },
                { stage: cellsHTML(L, { 0: "is-dim", 1: "is-dim", 2: "is-window", 3: "is-done", 4: "is-dim" }, { 3: "emit 1st" }), note: "`t42|open|04-03`: the date is `>= 04-01`. Emit it as the first result row. Step one entry to the left." },
                { stage: cellsHTML(L, { 0: "is-dim", 1: "is-dim", 2: "is-done", 3: "is-done", 4: "is-dim" }, { 2: "emit 2nd" }), note: "`t42|open|04-01`: the date is `>= 04-01`. Emit it as the second row. The rows come out newest first, so no sort step is needed." },
                { stage: cellsHTML(L, { 0: "is-dim", 1: "is-cmp", 2: "is-done", 3: "is-done", 4: "is-dim" }, { 1: "STOP" }), note: "One more step left: `t42|closed|04-01`. The prefix is no longer `(t42, open)`, so the scan **stops**. `t7` and `t88` were never touched." },
                { stage: stackHTML(cellsHTML(L, { 0: "is-dim", 1: "is-dim", 2: "is-done", 3: "is-done", 4: "is-dim" }), rowHTML("EXPLAIN", [{ t: "SEARCH events USING INDEX idx_good_order (tenant_id=? AND status=? AND created_at>?)", c: "is-done" }]), rowHTML("Tally", [{ t: "returned 2, read 1 extra to find the end", c: "is-done" }, { t: "no sort", c: "is-done" }])), note: "<b>Conclusion.</b> Equality columns first, then the sort or range column (ESR). `EXPLAIN` shows all `3` conditions used as the search key, the work depends only on the size of the result, and the order is free." },
            ]);
        },
    };

    VIZ["t08-explain-sargability"] = {
        title: "EXPLAIN SARGability: Wrapping Column in Function vs Half-Open Range Seek",
        legend: [["lg-out", "read and thrown away"], ["lg-done", "B+Tree SEARCH hit"], ["lg-cmp", "compared"], ["lg-act", "current step"]],
        build() {
            const K = ["2024-02", "2024-09", "2025-03", "2025-11", "2026-05", "2027-01"];
            const bad = "WHERE EXTRACT(year FROM created_at) = 2026";
            const good = "WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'";
            const S = (label, items, marks = {}, tags = {}) => stackHTML(listHTML(label, items), stripHTML(K, marks, tags));
            return framesFrom([
                { stage: S("Index", [{ text: "idx_audit_created: sorted by the raw created_at value" }]), note: "Scene: table `audit_logs` has about `1,000,000` rows and a B+Tree on `created_at`. The leaf keys (six shown) are sorted by the **raw** value. We want the rows from `2026`." },
                { stage: S("Query as written", [{ text: bad, cls: "is-act" }]), note: "The query wraps the column in a function: `" + bad + "`. The tree is sorted by `created_at`, not by `EXTRACT(year FROM created_at)`." },
                { stage: S("EXPLAIN (estimate only)", [{ text: "Seq Scan on audit_logs  rows=5000", cls: "is-cmp" }]), note: "`EXPLAIN` shows the plan without running it: `Seq Scan`, so the index is ignored. The planner has no statistics for the expression and guesses `rows=5000`." },
                { stage: S("Running the plan", [{ text: "compute the year of every row, then test = 2026", cls: "is-out" }], { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp", 4: "is-done", 5: "is-cmp" }), note: "Running it means calling the function on **every** row, then throwing away all rows that are not from `2026`." },
                { stage: S("EXPLAIN (ANALYZE, BUFFERS)", [{ text: "actual rows=3, Rows Removed by Filter: 1000000", cls: "is-out" }, { text: "Buffers: shared hit=1200 read=10059", cls: "is-out" }]), note: "`EXPLAIN (ANALYZE, BUFFERS)` really runs the query. It returns `3` rows but removes `1000000`, and reads `10059` pages from disk. That is the red flag." },
                { stage: S("Rewrite: bare column", [{ text: good, cls: "is-done" }]), note: "The fix: keep the column bare and move the work to the constants: `" + good + "`. This half-open range means exactly the year `2026`." },
                { stage: S("Seek for the lower bound", [{ text: "'2025-03' < '2026-01-01' -> go right", cls: "is-act" }], { 2: "is-cmp" }, { 2: "mid" }), note: "Now the tree can binary-search. It compares the middle key: `'2025-03' < '2026-01-01'`, so everything on the left is skipped." },
                { stage: S("Seek for the lower bound", [{ text: "first key >= '2026-01-01' is 2026-05", cls: "is-act" }], { 0: "is-dim", 1: "is-dim", 2: "is-dim", 3: "is-dim", 4: "is-done" }, { 4: "START" }), note: "The seek lands on the first key that is `>= '2026-01-01'`: here `2026-05`. No older row was returned or filtered." },
                { stage: S("Walk the leaves until the upper bound", [{ text: "2027-01 is not < '2027-01-01' -> STOP", cls: "is-act" }], { 0: "is-dim", 1: "is-dim", 2: "is-dim", 3: "is-dim", 4: "is-done", 5: "is-cmp" }, { 5: "STOP" }), note: "The scan walks to the right and stops at the first key that fails `< '2027-01-01'`." },
                { stage: S("New plan", [{ text: "index search, 4 buffer hits", cls: "is-done" }], { 0: "is-dim", 1: "is-dim", 2: "is-dim", 3: "is-dim", 4: "is-done", 5: "is-dim" }), note: "<b>Conclusion.</b> Read the plan first, then keep indexed columns bare. The same question now costs `4` buffer hits instead of more than `11,000` pages." },
            ]);
        },
    };

    VIZ["q08-sargable-rewrite"] = {
        title: "Expression Index Rescue: LOWER(email) = 'ada@db.io'",
        legend: [["lg-out", "full SCAN"], ["lg-done", "index SEARCH hit"], ["lg-act", "current step"], ["lg-cmp", "tested"]],
        options: [
            { value: "expr", label: "Optimal: CREATE INDEX ON audit_logs(LOWER(email))" },
            { value: "raw", label: "Baseline: Index on Raw email Only" },
        ],
        build(opt = "expr") {
            const RAW = ["Ada@DB.io", "Zoe@DB.io", "ada@db.io", "bob@db.io"];
            const LOW = ["ada->1", "ada->4", "bob->2", "zoe->3"];
            const S = (label, items, keys, marks = {}, tags = {}) => stackHTML(listHTML(label, items), stripHTML(keys, marks, tags));
            const q = "WHERE LOWER(email) = 'ada@db.io'";
            if (opt === "raw") {
                const idx = "idx_audit_raw_email: keys as stored";
                return framesFrom([
                    { stage: S(idx, [{ text: "rows: 1 Ada@DB.io, 2 bob@db.io, 3 Zoe@DB.io, 4 ada@db.io" }], RAW), note: "Scene: `audit_logs` has an index on the raw `email` column. The stored addresses use mixed upper and lower case." },
                    { stage: S("Sort order", [{ text: "'A' (65) < 'Z' (90) < 'a' (97) < 'b' (98)" }], RAW, { 0: "is-act", 1: "is-act" }), note: "The index sorts by character code. Every uppercase letter comes before every lowercase letter, so `Zoe@DB.io` sits before `ada@db.io`." },
                    { stage: S("Query", [{ text: q, cls: "is-act" }], RAW), note: "The login looks up `" + q + "`. The index holds `email`, not `LOWER(email)`." },
                    { stage: S("Where are the matches?", [{ text: "Ada@DB.io and ada@db.io both match", cls: "is-cmp" }], RAW, { 0: "is-done", 2: "is-done" }), note: "The two matching addresses are **not neighbours**. No single seek into this order can find both." },
                    { stage: S("Test key 1", [{ text: "LOWER('Ada@DB.io') = 'ada@db.io' -> match", cls: "is-done" }], RAW, { 0: "is-done" }, { 0: "test" }), note: "So the engine reads the entries one by one and runs `LOWER()` on each. Entry 1 matches." },
                    { stage: S("Test key 2", [{ text: "LOWER('Zoe@DB.io') = 'zoe@db.io' -> no", cls: "is-out" }], RAW, { 0: "is-done", 1: "is-cmp" }, { 1: "test" }), note: "Entry 2 does not match. It still had to be read and converted." },
                    { stage: S("Test keys 3 and 4", [{ text: "ada@db.io -> match, bob@db.io -> no" }], RAW, { 0: "is-done", 1: "is-cmp", 2: "is-done", 3: "is-cmp" }), note: "The scan cannot stop after a match, because another one may appear later. It reads all entries to the end." },
                    { stage: S("EXPLAIN QUERY PLAN", [{ text: "SCAN audit_logs USING COVERING INDEX idx_audit_raw_email", cls: "is-out" }], RAW, { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp" }), note: "The plan says `SCAN`. Reading the smaller index is a bit cheaper than the table, but the work still grows with every row." },
                    { stage: S("With 1,000,000 rows", [{ text: "1,000,000 LOWER() calls to find 2 rows", cls: "is-out" }], RAW), note: "<b>Conclusion.</b> An index on raw `email` cannot search for `LOWER(email)`. The name of the column in the index is not enough; the expression must match." },
                ]);
            }
            const ddl = "CREATE INDEX idx_audit_lower_email ON audit_logs(LOWER(email));";
            return framesFrom([
                { stage: S("Table rows", [{ text: "1 Ada@DB.io, 2 bob@db.io, 3 Zoe@DB.io, 4 ada@db.io" }], RAW), note: "Scene: the raw email index is sorted by character code, so `" + q + "` has to scan all of it." },
                { stage: S("DDL", [{ text: ddl, cls: "is-act" }], RAW), note: "Create an **expression index** with exactly the function that the `WHERE` clause uses: `LOWER(email)`." },
                { stage: S("Build: compute once per row", [{ text: "LOWER('Ada@DB.io') -> 'ada', row id 1", cls: "is-act" }], ["ada->1"], { 0: "is-act" }), note: "While building, the engine computes `LOWER(email)` for each row and stores the result with the row id (keys shortened to the name)." },
                { stage: S("Sorted by the lowercase value", [{ text: "ada (id 1), ada (id 4), bob (id 2), zoe (id 3)" }], LOW), note: "The new index is sorted by the lowercase result. Both `ada` entries are now neighbours." },
                { stage: S("Query", [{ text: q, cls: "is-act" }], LOW, { 2: "is-cmp" }, { 2: "mid" }), note: "The query expression matches the index expression, so the engine binary-searches the tree. `bob` is larger than `ada`, so it goes left." },
                { stage: S("Seek", [{ text: "first 'ada@db.io' entry found", cls: "is-done" }], LOW, { 0: "is-done", 2: "is-dim", 3: "is-dim" }, { 0: "SEEK" }), note: "The seek lands on the first `ada` entry, row `1`." },
                { stage: S("Walk and stop", [{ text: "next is ada (keep), then bob (STOP)", cls: "is-done" }], LOW, { 0: "is-done", 1: "is-done", 2: "is-cmp", 3: "is-dim" }, { 2: "STOP" }), note: "It reads the neighbour, row `4`, then sees `bob` and stops. `zoe` is never read." },
                { stage: S("Same idea for the date filter", [{ text: "created_at >= '2026-01-01' AND created_at < '2027-01-01'", cls: "is-done" }], LOW, { 0: "is-done", 1: "is-done" }), note: "For the `2026` query no new index is needed: replace `SUBSTR(created_at, 1, 4) = '2026'` with a range on the bare column, and `idx_audit_created` works." },
                { stage: S("EXPLAIN QUERY PLAN", [{ text: "SEARCH audit_logs USING COVERING INDEX idx_audit_lower_email (<expr>=?)", cls: "is-done" }], LOW, { 0: "is-done", 1: "is-done", 2: "is-dim", 3: "is-dim" }), note: "<b>Conclusion.</b> Index the exact expression, or rewrite the filter so the column stays bare. Both turn a `SCAN` into a `SEARCH`." },
            ]);
        },
    };

    VIZ["t09-acid-transfer"] = {
        title: "ACID Transaction & SAVEPOINT Partial Rollback on $30 Transfer",
        legend: [["lg-act", "uncommitted work"], ["lg-done", "durable commit"], ["lg-out", "failed sub-step"]],
        build() {
            const T = (a, b, state, mark = {}, label = "", text = "", cls = "") => stackHTML(tableHTML(["account", "cents", "state"], [["ada", a, state], ["bob", b, state]], mark), listHTML("Step", [{ text: text || "waiting", cls }]));
            const both = (m) => ({ 0: m, 1: m });
            return framesFrom([
                { stage: T("10000", "2000", "committed", both("is-done"), "", "total = 12000"), note: "Scene: Ada has `10000` cents, Bob `2000`, total `12000`. We move `3000` from Ada to Bob and also try to log a bonus." },
                { stage: T("10000", "2000", "committed", {}, "", "BEGIN", "is-act"), note: "`BEGIN` opens a transaction. Nothing has changed yet; from now on the statements form one unit." },
                { stage: T("7000", "2000", "uncommitted", { 0: "is-act" }, "", "UPDATE: ada - 3000 (undo info kept)", "is-act"), note: "The debit runs. The engine also keeps the old value `10000`, so it can undo this. For a moment the total is only `9000`." },
                { stage: T("7000", "5000", "uncommitted", both("is-act"), "", "UPDATE: bob + 3000", "is-act"), note: "The credit runs. The total is `12000` again: **consistency** holds at the end of the unit." },
                { stage: T("7000", "5000", "uncommitted", both("is-act"), "", "other readers still see ada 10000, bob 2000"), note: "**Isolation**: other connections do not see the half-finished work. They still read `10000` and `2000`." },
                { stage: T("7000", "5000", "uncommitted", both("is-act"), "", "SAVEPOINT sp_bonus", "is-act"), note: "`SAVEPOINT sp_bonus` sets a marker inside the transaction, before the optional step." },
                { stage: T("7000", "5000", "uncommitted", both("is-act"), "", "INSERT INTO bonus_log ... -> NOT NULL error", "is-out"), note: "The optional insert into `bonus_log` fails. The payment itself is fine." },
                { stage: T("7000", "5000", "uncommitted", both("is-act"), "", "ROLLBACK TO SAVEPOINT sp_bonus"), note: "`ROLLBACK TO SAVEPOINT sp_bonus` undoes only the work after the marker. Both balance changes stay." },
                { stage: T("7000", "5000", "COMMITTED", both("is-done"), "", "COMMIT: redo records fsynced to the WAL", "is-done"), note: "`COMMIT` makes both changes visible at the same instant. It returns only after the WAL is on disk: **durability**." },
                { stage: T("7000", "5000", "COMMITTED", both("is-done"), "", "after a power cut: still 7000 and 5000", "is-done"), note: "<b>Conclusion.</b> A transaction is all or nothing, stays isolated until `COMMIT`, and survives a crash after it. A savepoint lets one optional step fail alone." },
            ]);
        },
    };

    VIZ["q09-atomic-transfer"] = {
        title: "Crash Mid-Transfer: Autocommit Money Loss vs Atomic Transaction Rollback",
        legend: [["lg-act", "current change"], ["lg-out", "money lost / failed step"], ["lg-done", "100% conserved"]],
        options: [
            { value: "tx", label: "Optimal: Explicit BEGIN ... COMMIT / ROLLBACK" },
            { value: "auto", label: "Baseline: Per-Statement Autocommit" },
        ],
        build(opt = "tx") {
            const T = (a, b, mark, text, cls = "") => stackHTML(tableHTML(["id", "cents"], [["ada", a], ["bob", b]], mark), listHTML("Step", [{ text, cls }]));
            const both = (m) => ({ 0: m, 1: m });
            if (opt === "auto") {
                return framesFrom([
                    { stage: T("10000", "2000", both("is-done"), "SUM(cents) = 12000"), note: "Scene: move `3000` cents from Ada to Bob. The connection is in autocommit mode: there is no `BEGIN`." },
                    { stage: T("10000", "2000", {}, "plan: statement 1 debit, statement 2 credit"), note: "The transfer is two separate `UPDATE` statements. In autocommit mode each one is its own transaction." },
                    { stage: T("10000", "2000", { 0: "is-act" }, "UPDATE ada - 3000 is sent", "is-act"), note: "Statement 1 reaches the database and changes Ada's row." },
                    { stage: T("7000", "2000", { 0: "is-act" }, "autocommit: saved to the WAL at once", "is-cmp"), note: "It commits immediately. Ada now has `7000` for good, and every other reader can see it." },
                    { stage: T("7000", "2000", {}, "between the statements: SUM = 9000"), note: "Even without a failure there is a window in which `3000` cents exist nowhere." },
                    { stage: T("7000", "2000", { 0: "is-act" }, "app process is killed (out of memory)", "is-out"), note: "Now the application crashes before it sends statement 2." },
                    { stage: T("7000", "2000", {}, "UPDATE bob + 3000 is never sent", "is-out"), note: "The database has no idea that a second statement was planned. There is nothing to roll back: statement 1 is already committed." },
                    { stage: T("7000", "2000", both("is-cmp"), "restart: balances are unchanged"), note: "After a restart the half-done state is still there. Retrying the whole transfer would debit Ada a second time." },
                    { stage: T("7000", "2000", both("is-cmp"), "audit: SUM = 9000, expected 12000", "is-out"), note: "<b>Conclusion.</b> In autocommit mode a crash between two statements leaves half a transfer: `3000` cents are lost." },
                ]);
            }
            return framesFrom([
                { stage: T("10000", "2000", both("is-done"), "SUM(cents) = 12000"), note: "Scene: move `3000` cents from Ada to Bob, then write an optional row to `bonus_log`." },
                { stage: T("7000", "2000", { 0: "is-act" }, "BEGIN; UPDATE ada - 3000", "is-act"), note: "Inside `BEGIN`, the debit is not committed. Only this transaction sees `7000`." },
                { stage: T("7000", "2000", { 0: "is-act" }, "crash before the credit", "is-out"), note: "First test: the app crashes here, before Bob is credited. No `COMMIT` ever reaches the database." },
                { stage: T("10000", "2000", both("is-done"), "engine aborts the open transaction", "is-done"), note: "The engine sees that the connection is gone and rolls back. Ada is back at `10000`; nothing is lost, so a retry is safe." },
                { stage: T("7000", "5000", both("is-act"), "retry: BEGIN; debit; credit", "is-act"), note: "The retry runs both updates in one transaction: `7000` and `5000`." },
                { stage: T("7000", "5000", both("is-act"), "SAVEPOINT sp_bonus", "is-act"), note: "Before the optional step we set `SAVEPOINT sp_bonus`." },
                { stage: T("7000", "5000", both("is-act"), "INSERT bonus_log (1, NULL) -> NOT NULL error", "is-out"), note: "The bonus insert fails on the `NOT NULL` rule." },
                { stage: T("7000", "5000", both("is-act"), "ROLLBACK TO sp_bonus; RELEASE sp_bonus"), note: "Only the bonus step is undone. The two balance changes are still part of the open transaction." },
                { stage: T("7000", "5000", both("is-done"), "COMMIT: SUM = 12000", "is-done"), note: "<b>Conclusion.</b> `BEGIN ... COMMIT` makes the transfer all or nothing, and a savepoint keeps an optional failure from cancelling the payment." },
            ]);
        },
    };

    VIZ["t10-pessimistic-vs-optimistic"] = {
        title: "Concurrency Control: Pessimistic FOR UPDATE vs Optimistic Compare-And-Swap",
        legend: [["lg-act", "holding / testing"], ["lg-cmp", "waiting"], ["lg-done", "winner"], ["lg-out", "rejected"]],
        options: [
            { value: "cas", label: "Optimistic CAS: UPDATE ... WHERE status = 'free'" },
            { value: "pess", label: "Pessimistic: SELECT ... FOR UPDATE Lock Queue" },
        ],
        build(opt = "cas") {
            const S = (status, holder, mark, a, ac, b, bc) => stackHTML(tableHTML(["seat_no", "status", "holder"], [["A1", status, holder]], mark ? { 0: mark } : {}), panesHTML([{ title: "Ada", items: [{ text: a, cls: ac }] }, { title: "Bob", items: [{ text: b, cls: bc }] }]));
            if (opt === "pess") {
                return framesFrom([
                    { stage: S("free", "NULL", "", "wants seat A1", "", "wants seat A1", ""), note: "Scene: one free seat `A1`. Ada and Bob both start a checkout. This variant locks the row **before** deciding." },
                    { stage: S("free", "NULL", "is-act", "BEGIN; SELECT ... FOR UPDATE", "is-act", "not started", ""), note: "Ada reads the seat with `SELECT ... FOR UPDATE`. This takes an exclusive lock on the row." },
                    { stage: S("free", "NULL", "is-act", "holds lock, sees 'free'", "is-act", "SELECT ... FOR UPDATE", "is-act"), note: "Bob asks for the same row with `FOR UPDATE`." },
                    { stage: S("free", "NULL", "is-act", "holds lock, checks payment", "is-act", "WAITING for the lock", "is-cmp"), note: "Bob has to wait. Ada can think and compute, sure that nobody changes the row under her." },
                    { stage: S("booked", "ada (uncommitted)", "is-act", "UPDATE status='booked'", "is-act", "still waiting", "is-cmp"), note: "Ada books the seat. The change is not committed yet, and the lock is still held." },
                    { stage: S("booked", "ada", "is-done", "COMMIT, lock released", "is-done", "wakes up", "is-act"), note: "Ada commits. The lock is released and Bob's `SELECT` continues." },
                    { stage: S("booked", "ada", "is-done", "done", "is-done", "reads the latest row: 'booked'", "is-act"), note: "Bob gets the **newest** row version: `booked`. He never acted on stale data." },
                    { stage: S("booked", "ada", "is-done", "ticket confirmed", "is-done", "ROLLBACK: Sold Out", "is-out"), note: "Bob ends his transaction and shows a clean message." },
                    { stage: S("booked", "ada", "is-done", "ticket confirmed", "is-done", "Sold Out", "is-out"), note: "<b>Conclusion.</b> `FOR UPDATE` makes rivals queue. It fits high contention, but every waiter waits as long as the holder keeps the lock, so keep that transaction short." },
                ]);
            }
            return framesFrom([
                { stage: S("free", "NULL", "", "sees seat A1", "", "sees seat A1", ""), note: "Scene: one free seat `A1`. Both buyers look at it. This variant takes **no** lock while they think." },
                { stage: S("free", "NULL", "", "read: 'free'", "is-act", "read: 'free'", "is-act"), note: "Both read `free`. These reads may be out of date by the time somebody clicks buy." },
                { stage: S("free", "NULL", "", "clicks Buy", "is-act", "still filling the form", ""), note: "Ada submits first. No lock was held during the form, so nobody was blocked." },
                { stage: S("free", "NULL", "is-act", "UPDATE ... WHERE status = 'free'", "is-act", "still filling the form", ""), note: "One statement compares and changes: `UPDATE seats SET status='booked', holder='ada' WHERE seat_no='A1' AND status='free' RETURNING *`." },
                { stage: S("booked", "ada", "is-done", "1 row returned: won", "is-done", "still filling the form", ""), note: "The condition is true, so `1` row is updated. That returned row is Ada's proof that she won." },
                { stage: S("booked", "ada", "is-done", "committed", "is-done", "clicks Buy (page shows 'free')", "is-act"), note: "Bob submits now. His page is stale and still shows `free`." },
                { stage: S("booked", "ada", "is-act", "committed", "is-done", "same UPDATE, holder='bob'", "is-act"), note: "Bob runs the same conditional `UPDATE`. The database tests `status = 'free'` against the **current** row." },
                { stage: S("booked", "ada", "is-done", "ticket confirmed", "is-done", "0 rows: Sold Out", "is-out"), note: "The condition is false: `0` rows are updated. Ada's booking is not touched." },
                { stage: S("booked", "ada", "is-done", "ticket confirmed", "is-done", "Sold Out", "is-out"), note: "<b>Conclusion.</b> Put the check inside the `UPDATE` and count the returned rows. A rival waits only for the short time until the first commit." },
            ]);
        },
    };

    VIZ["q10-seat-booking-cas"] = {
        title: "Final Seat Booking: Read-Then-Write Double-Book Bug vs Atomic CAS",
        legend: [["lg-act", "current step"], ["lg-done", "single winner"], ["lg-out", "double-booked / rejected"]],
        options: [
            { value: "cas", label: "Optimal: Conditional UPDATE ... WHERE status = 'free'" },
            { value: "race", label: "Baseline: App SELECT Check Then Unconditional UPDATE" },
        ],
        build(opt = "cas") {
            const S = (status, holder, mark, a, ac, b, bc) => stackHTML(tableHTML(["seat_no", "status", "holder"], [["A1", status, holder]], mark ? { 0: mark } : {}), panesHTML([{ title: "Handler 1 (Ada)", items: [{ text: a, cls: ac }] }, { title: "Handler 2 (Bob)", items: [{ text: b, cls: bc }] }]));
            if (opt === "race") {
                return framesFrom([
                    { stage: S("free", "NULL", "", "request arrives", "is-act", "request arrives", "is-act"), note: "Scene: two buy requests for the last seat `A1` arrive at the same moment." },
                    { stage: S("free", "NULL", "", "SELECT status -> 'free'", "is-act", "waiting to run", ""), note: "Ada's handler reads the status. It is `free`." },
                    { stage: S("free", "NULL", "", "saved: 'free'", "", "SELECT status -> 'free'", "is-act"), note: "Bob's handler reads before Ada has written, so it also sees `free`." },
                    { stage: S("free", "NULL", "", "if 'free' -> true", "is-cmp", "if 'free' -> true", "is-cmp"), note: "Both `if` checks in the application pass. Each check uses its own old copy." },
                    { stage: S("booked", "ada", "is-act", "UPDATE holder='ada'", "is-act", "check already passed", "is-cmp"), note: "Ada's handler writes `holder='ada'`. Its `UPDATE` only says `WHERE seat_no='A1'`." },
                    { stage: S("booked", "ada", "is-done", "200 Confirmed", "is-done", "about to write", "is-cmp"), note: "Ada is told that the seat is hers." },
                    { stage: S("booked", "bob", "is-act", "200 Confirmed", "is-done", "UPDATE holder='bob'", "is-out"), note: "Bob's `UPDATE` has no `status` condition. It runs and overwrites Ada without any error." },
                    { stage: S("booked", "bob", "is-act", "200 Confirmed", "is-out", "200 Confirmed", "is-out"), note: "Two customers hold a confirmation, but the row names only `bob`." },
                    { stage: S("booked", "bob", "is-act", "has no seat at the door", "is-out", "takes the seat", "is-cmp"), note: "<b>Conclusion.</b> Read, check in the application, then write: the gap between the read and the write lets the seat be sold twice." },
                ]);
            }
            return framesFrom([
                { stage: S("free", "NULL", "", "request arrives", "is-act", "request arrives", "is-act"), note: "Scene: the same two requests. There is no separate `SELECT` and no lock held by the application." },
                { stage: S("free", "NULL", "is-act", "UPDATE ... AND status='free'", "is-act", "UPDATE ... AND status='free'", "is-act"), note: "Both send `UPDATE seats SET ... WHERE seat_no='A1' AND status='free' RETURNING *`." },
                { stage: S("free", "NULL", "is-act", "gets the row lock first", "is-act", "waits for the row", "is-cmp"), note: "The database lets only one writer change a row at a time. Here Ada is first." },
                { stage: S("booked", "ada (uncommitted)", "is-act", "status='free' is true: update", "is-act", "waits for the row", "is-cmp"), note: "Ada's condition is true, so the row changes to `booked`." },
                { stage: S("booked", "ada", "is-done", "COMMIT, 1 row returned", "is-done", "wakes up", "is-act"), note: "Ada commits and gets back `('A1', 'ada')`." },
                { stage: S("booked", "ada", "is-act", "200 Confirmed", "is-done", "re-checks status='free'", "is-act"), note: "Bob's statement continues and tests the condition **again** on the committed row." },
                { stage: S("booked", "ada", "is-done", "200 Confirmed", "is-done", "false: 0 rows updated", "is-out"), note: "`status` is `booked`, so nothing is updated and no row is returned." },
                { stage: S("booked", "ada", "is-done", "200 Confirmed", "is-done", "409 Sold Out", "is-out"), note: "The handler turns `0` rows into a clear `409 Sold Out`." },
                { stage: S("booked", "ada", "is-done", "one winner", "is-done", "one refusal", "is-out"), note: "<b>Conclusion.</b> Test and write in one statement. Exactly one buyer gets a row back." },
            ]);
        },
    };

    VIZ["t11-offset-vs-keyset"] = {
        title: "Deep Pagination: O(Offset) Scan-and-Discard vs O(log N) Keyset Cursor Seek",
        legend: [["lg-out", "read and discarded / duplicate"], ["lg-done", "emitted page rows"], ["lg-act", "current step"]],
        options: [
            { value: "keyset", label: "Keyset Seek: WHERE (created_at, id) < ('04-03', 4)" },
            { value: "offset", label: "Baseline: LIMIT 2 OFFSET 2 (+ Live Insert Drift!)" },
        ],
        build(opt = "keyset") {
            const OLD = ["#5 (04-04)", "#4 (04-03)", "#3 (04-02)", "#2 (04-02)", "#1 (04-01)"];
            const NEW = ["#6 (04-05)", ...OLD];
            const S = (text, cls, keys, marks = {}, tags = {}) => stackHTML(listHTML("Step", [{ text, cls }]), stripHTML(keys, marks, tags));
            if (opt === "offset") {
                return framesFrom([
                    { stage: S("feed sorted newest first", "", OLD), note: "Scene: a feed with posts `#1` to `#5`, shown newest first, `2` per page." },
                    { stage: S("LIMIT 2 OFFSET 0", "is-act", OLD, { 0: "is-done", 1: "is-done" }), note: "Page 1 returns `#5` and `#4`. Nothing has to be skipped." },
                    { stage: S("new post #6 is inserted at the top", "is-act", NEW, { 0: "is-active" }), note: "While the user reads page 1, post `#6` arrives. Every older post moves down by one position." },
                    { stage: S("LIMIT 2 OFFSET 2: start again from the top", "is-act", NEW, { 0: "is-cmp" }, { 0: "skip 1" }), note: "For page 2 the database cannot jump to position 3. It starts at the top and counts: skip `1`, which is `#6`." },
                    { stage: S("skip the second row", "is-out", NEW, { 0: "is-out", 1: "is-out" }, { 1: "skip 2" }), note: "It reads `#5` and throws it away too. That is `OFFSET 2` done." },
                    { stage: S("emit the next 2 rows", "is-done", NEW, { 0: "is-out", 1: "is-out", 2: "is-done", 3: "is-done" }), note: "Page 2 is `#4` and `#3`." },
                    { stage: S("#4 was already on page 1", "is-out", NEW, { 2: "is-active", 3: "is-done" }, { 2: "DUP" }), note: "The user sees `#4` twice. A deleted post would do the opposite and hide one." },
                    { stage: S("OFFSET 100000 LIMIT 20: walk 100020 rows", "is-out", NEW, { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out" }), note: "The cost also grows with depth: for `OFFSET 100000` the engine walks `100,020` rows to return `20`." },
                    { stage: S("cost grows with the page number", "is-out", NEW), note: "<b>Conclusion.</b> `OFFSET` counts rows from the top every time: it gets slower with depth and shifts when data changes." },
                ]);
            }
            return framesFrom([
                { stage: S("index on (created_at DESC, id DESC)", "", OLD), note: "Scene: the same feed, with an index in exactly the display order." },
                { stage: S("page 1: ORDER BY ... LIMIT 2", "is-act", OLD, { 0: "is-done", 1: "is-done" }), note: "Page 1 returns `#5` and `#4`." },
                { stage: S("cursor = ('2026-04-03', 4)", "is-act", OLD, { 0: "is-done", 1: "is-done" }, { 1: "CURSOR" }), note: "The server hands the client a cursor made of the **last row's values**: `('2026-04-03', 4)`, not a position." },
                { stage: S("new post #6 is inserted at the top", "is-act", NEW, { 0: "is-active" }, { 2: "CURSOR" }), note: "Post `#6` arrives. The cursor still means the same place, because it names values." },
                { stage: S("WHERE (created_at, id) < ('2026-04-03', 4)", "is-act", NEW, { 2: "is-cmp" }, { 2: "SEEK" }), note: "For page 2 the B+Tree searches for the cursor values directly, in a few page hops. `#6`, `#5` are never read." },
                { stage: S("read the next 2 entries", "is-done", NEW, { 0: "is-dim", 1: "is-dim", 2: "is-dim", 3: "is-done", 4: "is-done" }), note: "It reads the next two entries: `#3` and `#2`. No duplicate." },
                { stage: S("new cursor = ('2026-04-02', 2)", "is-act", NEW, { 3: "is-done", 4: "is-done" }, { 4: "CURSOR" }), note: "The new cursor comes from `#2`. Posts `#3` and `#2` share a date, and the `id` part tells them apart." },
                { stage: S("page 3: only #1 is left", "is-done", NEW, { 0: "is-dim", 1: "is-dim", 2: "is-dim", 3: "is-dim", 4: "is-dim", 5: "is-done" }), note: "Page 3 seeks to the cursor and returns `#1`. A deep page costs the same as page 1." },
                { stage: S("flat cost at any depth, no drift", "is-done", NEW), note: "<b>Conclusion.</b> Keyset pagination remembers the last values and seeks to them: `O(log N)` at any depth, and new rows on top do not shift the pages." },
            ]);
        },
    };

    VIZ["q11-keyset-cursor"] = {
        title: "Tie-Safe Row-Value Cursor on Identical Timestamps ('2026-04-02')",
        legend: [["lg-act", "tested"], ["lg-done", "returned page"], ["lg-out", "row lost"]],
        options: [
            { value: "tuple", label: "Optimal: (created_at, id) < (last_ts, last_id)" },
            { value: "single", label: "Baseline: created_at < last_ts Only (Skips Ties!)" },
        ],
        build(opt = "tuple") {
            const T = (res, mark, text, cls = "") => stackHTML(tableHTML(["id", "created_at", "result"], [["4", "2026-04-03", res[0]], ["3", "2026-04-02", res[1]], ["2", "2026-04-02", res[2]], ["1", "2026-04-01", res[3]]], mark), listHTML("Step", [{ text, cls }]));
            const p1 = { 0: "is-done", 1: "is-done" };
            const all = { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" };
            if (opt === "single") {
                return framesFrom([
                    { stage: T(["", "", "", ""], {}, "page size 2, newest first"), note: "Scene: posts `3` and `2` have the **same** `created_at = '2026-04-02'`." },
                    { stage: T(["page 1", "page 1", "", ""], p1, "page 1 = [4, 3]", "is-done"), note: "Page 1 returns `4` and `3`. The page ends in the middle of the tie." },
                    { stage: T(["page 1", "page 1", "", ""], p1, "cursor: last_ts = '2026-04-02'", "is-act"), note: "The cursor keeps only the timestamp: `'2026-04-02'`. It does not say which of the tied posts was last." },
                    { stage: T(["page 1", "page 1", "", ""], p1, "WHERE created_at < '2026-04-02'", "is-act"), note: "Page 2 asks for rows strictly older than the cursor." },
                    { stage: T(["page 1", "page 1", "FALSE", ""], { ...p1, 2: "is-act" }, "'2026-04-02' < '2026-04-02' is FALSE", "is-out"), note: "Post `2` has the same timestamp, so the test is `FALSE`. It is filtered out." },
                    { stage: T(["page 1", "page 1", "FALSE", "TRUE"], { ...p1, 3: "is-done" }, "page 2 = [1]", "is-done"), note: "Post `1` is older and passes. Page 2 contains only `1`." },
                    { stage: T(["page 1", "page 1", "never shown", "page 2"], { ...p1, 2: "is-act", 3: "is-done" }, "post 2 appears on no page", "is-out"), note: "Post `2` is on neither page. Using `<=` instead would not help: it would show post `3` again." },
                    { stage: T(["page 1", "page 1", "lost", "page 2"], { ...p1, 2: "is-act", 3: "is-done" }, "no error, only a missing row", "is-out"), note: "<b>Conclusion.</b> A cursor on a column that is not unique silently loses rows that tie with the last one." },
                ]);
            }
            return framesFrom([
                { stage: T(["", "", "", ""], {}, "ORDER BY created_at DESC, id DESC"), note: "Scene: the same tie. The sort order now ends with the unique column `id`, so every row has one fixed place." },
                { stage: T(["page 1", "page 1", "", ""], p1, "page 1 = [4, 3]", "is-done"), note: "Page 1 returns `4` and `3`." },
                { stage: T(["page 1", "page 1", "", ""], p1, "cursor = ('2026-04-02', 3)", "is-act"), note: "The cursor keeps both values of the last row: `('2026-04-02', 3)`." },
                { stage: T(["page 1", "page 1", "", ""], p1, "(created_at, id) < ('2026-04-02', 3)", "is-act"), note: "The row-value test compares dates first. Only if the dates are equal does it compare the `id`." },
                { stage: T(["page 1", "3 < 3: FALSE", "", ""], { 0: "is-done", 1: "is-act" }, "row 3: same date, same id", "is-act"), note: "Row `3`: the dates tie and `3 < 3` is false. It is not returned again." },
                { stage: T(["page 1", "FALSE", "2 < 3: TRUE", ""], { ...p1, 2: "is-done" }, "row 2: tie broken by id", "is-done"), note: "Row `2`: the dates tie and `2 < 3` is true. The tied row is kept." },
                { stage: T(["page 1", "FALSE", "TRUE", "older date: TRUE"], all, "row 1: date is smaller", "is-done"), note: "Row `1`: the date is older, so it passes without looking at the `id`." },
                { stage: T(["page 1", "page 1", "page 2", "page 2"], all, "page 2 = [2, 1], cursor = ('2026-04-01', 1)", "is-done"), note: "Page 2 is `[2, 1]`. Every post appeared exactly once." },
                { stage: T(["page 1", "page 1", "page 2", "page 2"], all, "index (created_at DESC, id DESC) serves the seek", "is-done"), note: "<b>Conclusion.</b> End the sort order and the cursor with a unique column, and index them in the same order." },
            ]);
        },
    };

    /* ======================================================================
       BASIC: UNIT 3 — APP INTEGRATION & CHOOSING THE RIGHT STORE (Topics 12–16)
       ====================================================================== */

    VIZ["t12-pool-and-prepared-stmt"] = {
        title: "Bounded Connection Pool & Parameterized Wire-Protocol AST Separation",
        legend: [["lg-act", "current step"], ["lg-done", "safe / pooled"], ["lg-cmp", "waiting"]],
        build() {
            const steps = ["App Handler", "Pool (32)", "Parse ($1)", "Bind value", "Execute"];
            const S = (states, subs, label, text, cls = "") => stackHTML(pipelineSVG(steps, states, subs), listHTML(label, [{ text, cls }]));
            const D = "n-done", A = "n-act";
            return framesFrom([
                { stage: S({ 0: A }, {}, "Request", "find user by email"), note: "Scene: a web request needs one query. The database has `16` cores, and the app keeps a pool of `32` open connections." },
                { stage: S({ 0: A }, { 1: "not used" }, "Without a pool", "TCP + TLS + login + new backend: ~15-50 ms, ~5-10 MB", "is-out"), note: "Opening a new connection for every request costs a handshake, authentication and a new server process before any SQL runs." },
                { stage: S({ 0: D, 1: A }, { 1: "<0.05 ms" }, "Checkout", "borrow a ready connection", "is-act"), note: "With a pool the handler borrows a connection that is already open and logged in, in under `0.05 ms`." },
                { stage: S({ 0: D, 1: "n-cmp" }, { 1: "32 busy" }, "Burst", "request 33 waits in the pool queue (timeout ~2 s)", "is-cmp"), note: "When all `32` are busy, the next request waits briefly in the app. The database is not flooded, and a checkout timeout prevents waiting forever." },
                { stage: S({ 0: D, 1: D, 2: A }, { 2: "text only" }, "Parse", "SELECT id FROM users WHERE email = $1", "is-act"), note: "The SQL text is sent with a placeholder: `SELECT id FROM users WHERE email = $1`. It contains no user data." },
                { stage: S({ 0: D, 1: D, 2: D }, { 2: "AST fixed" }, "Syntax tree", "one comparison: email = <parameter 1>", "is-done"), note: "The server parses and plans it. The structure of the query is now fixed: exactly one equality test." },
                { stage: S({ 0: D, 1: D, 2: D, 3: A }, { 3: "slot $1" }, "Bind", "$1 = \"' OR '1'='1\"", "is-act"), note: "Now the hostile input `' OR '1'='1` is sent separately, as the value of `$1`. It is never read as SQL." },
                { stage: S({ 0: D, 1: D, 2: D, 3: D, 4: A }, { 4: "index seek" }, "Execute", "search for an email equal to that whole string", "is-act"), note: "The engine searches for an email that is literally equal to the string, and finds `0` rows." },
                { stage: S({ 0: D, 1: D, 2: D, 3: D, 4: D }, { 1: "returned" }, "Release", "connection goes back to the pool", "is-done"), note: "The connection is released for the next request. A later call can reuse the parsed statement and skip parsing." },
                { stage: S({ 0: D, 1: D, 2: D, 3: D, 4: D }, {}, "Result", "bounded load, no value injection", "is-done"), note: "<b>Conclusion.</b> Pool a small number of connections, and always send values as parameters, never inside the SQL text." },
            ]);
        },
    };

    VIZ["q12-sql-injection-defense"] = {
        title: "SQL Injection AST Hijack vs Parameterized Placeholder Binding",
        legend: [["lg-act", "current step"], ["lg-out", "compromised"], ["lg-done", "safe"]],
        options: [
            { value: "param", label: "Optimal: Parameterized WHERE email = ?" },
            { value: "interp", label: "Baseline: String Interpolation f\"... '{inp}'\"" },
        ],
        build(opt = "param") {
            const users = (marks = {}) => tableHTML(["id", "email", "role"], [["1", "admin@db.io", "admin"], ["2", "ada@db.io", "member"]], marks);
            const S = (lines, marks = {}, rows = {}) => stackHTML(codeHTML(lines, marks), users(rows));
            const inp = "inp = \"' OR '1'='1\"";
            if (opt === "interp") {
                const tpl = "sql = f\"SELECT email FROM users WHERE email = '{inp}'\"";
                const full = "SELECT email FROM users WHERE email = '' OR '1'='1'";
                return framesFrom([
                    { stage: S([tpl]), note: "Scene: the login code builds the SQL text with an f-string. The table has an admin and a member." },
                    { stage: S([tpl, "inp = \"ada@db.io\""], { 1: "is-act" }, { 1: "is-done" }), note: "With the honest input `ada@db.io` it works and returns one row. So tests pass." },
                    { stage: S([tpl, inp], { 1: "is-act" }), note: "An attacker types `' OR '1'='1` into the email field." },
                    { stage: S([tpl, inp, full], { 2: "is-act" }), note: "The text is pasted into the SQL. The attacker's first quote **closes** the string, and the rest becomes SQL code." },
                    { stage: stackHTML(panesHTML([{ title: "Parsed tree", items: ["OR", "  email = ''", { text: "  '1' = '1'", cls: "is-out" }] }]), users()), note: "The parser cannot know which characters came from the user. It builds an `OR` with two branches." },
                    { stage: S([full, "row 1: '' matches? no. '1'='1'? yes"], { 1: "is-out" }, { 0: "is-act" }), note: "Row 1: the email is not empty, but `'1'='1'` is true. The admin row is returned." },
                    { stage: S([full, "row 2: '1'='1' is true again"], { 1: "is-out" }, { 0: "is-act", 1: "is-act" }), note: "The second branch is true for every row, so the whole table leaks. The first result is `admin@db.io`." },
                    { stage: S([full, "result: admin@db.io, ada@db.io"], { 1: "is-out" }, { 0: "is-act", 1: "is-act" }), note: "<b>Conclusion.</b> Pasting user input into SQL text lets the user change the query itself. Never use f-strings or template literals for values." },
                ]);
            }
            const tpl = "con.execute(\"SELECT email FROM users WHERE email = ?\", (inp,))";
            return framesFrom([
                { stage: S([tpl]), note: "Scene: the same table. The SQL text is a constant with a placeholder `?`." },
                { stage: S([tpl, inp], { 1: "is-act" }), note: "The attacker sends the same input, `' OR '1'='1`." },
                { stage: S([tpl, inp, "parse: SELECT email FROM users WHERE email = ?"], { 2: "is-act" }), note: "The database parses the SQL text **alone**. The input is not part of it." },
                { stage: stackHTML(panesHTML([{ title: "Parsed tree", items: [{ text: "email = <parameter 1>", cls: "is-done" }] }]), users()), note: "The tree has one equality test. Nothing that arrives later can add an `OR`." },
                { stage: S([tpl, "bind: parameter 1 = \"' OR '1'='1\""], { 1: "is-act" }), note: "The input is bound as one value of `11` characters. Its quotes are ordinary characters." },
                { stage: S([tpl, "row 1: 'admin@db.io' = inp ? no"], { 1: "is-act" }, { 0: "is-cmp" }), note: "The admin email is not equal to that string." },
                { stage: S([tpl, "row 2: 'ada@db.io' = inp ? no"], { 1: "is-act" }, { 1: "is-cmp" }), note: "Ada's email is not equal either." },
                { stage: S([tpl, "result: []"], { 1: "is-done" }), note: "<b>Conclusion.</b> Zero rows: the attack is just a wrong email. Parameters keep code and data apart. Table and column names cannot be parameters, so check those against an allowlist." },
            ]);
        },
    };

    VIZ["t13-migrations-and-backups"] = {
        title: "Rolling Deploy Schema Compatibility & Physical Base + Continuous WAL PITR",
        legend: [["lg-act", "current phase"], ["lg-done", "safe phase done"]],
        build() {
            const steps = ["1. Expand", "2. Roll out v2", "3. Contract", "4. Base + WAL", "5. PITR"];
            const S = (states, subs, cols, pods, text, cls = "") => stackHTML(pipelineSVG(steps, states, subs), panesHTML([{ title: "users columns", items: cols }, { title: "Running app", items: pods }]), listHTML("Note", [{ text, cls }]));
            const D = "n-done", A = "n-act";
            return framesFrom([
                { stage: S({}, {}, ["id", "name"], ["v1"], "goal: rename name to full_name"), note: "Scene: live `v1` pods read the column `name`. We want it to be called `full_name`, without downtime." },
                { stage: S({ 0: A }, { 0: "rename now?" }, ["id", "full_name"], ["v1: SELECT name -> error"], "one-step RENAME breaks v1", "is-out"), note: "The naive way, `ALTER TABLE users RENAME COLUMN name TO full_name`, makes every running `v1` pod fail at once." },
                { stage: S({ 0: A }, { 0: "add column" }, ["id", "name", { text: "full_name (nullable)", cls: "is-act" }], ["v1"], "set lock_timeout = 2s"), note: "**Expand**: only add a nullable `full_name`. `ALTER TABLE` needs a strong lock, so set a short `lock_timeout` and retry instead of blocking all traffic." },
                { stage: S({ 0: D, 1: A }, { 1: "v1 and v2" }, ["id", "name", "full_name"], ["v1: writes name", "v2: writes both"], "both versions work", "is-act"), note: "Roll out `v2`, which writes both columns. For several minutes `v1` and `v2` use the same database." },
                { stage: S({ 0: D, 1: D }, { 1: "backfill" }, ["id", "name", { text: "full_name (filled)", cls: "is-done" }], ["v2 only"], "copy old rows in small batches"), note: "When the old pods are gone, **backfill** older rows: copy `name` into `full_name` in small batches, then read only `full_name`." },
                { stage: S({ 0: D, 1: D, 2: A }, { 2: "drop name" }, ["id", "full_name", { text: "name: dropped", cls: "is-out" }], ["v2 no longer uses name"], "a later release"), note: "**Contract**: in a later deploy, after nothing reads or writes `name`, drop it." },
                { stage: S({ 0: D, 1: D, 2: D }, {}, ["id", "full_name"], ["bug: DROP TABLE users"], "replicas copy the drop in ms", "is-out"), note: "A bad command is a different danger. A replica repeats `DROP TABLE` within milliseconds, so replication is **not** a backup." },
                { stage: S({ 0: D, 1: D, 2: D, 3: A }, { 3: "WAL to S3" }, ["id", "full_name"], ["serving traffic"], "base copy + every WAL segment", "is-act"), note: "The protection was set up **before** the accident: a physical base backup, plus every WAL segment archived off the server, for example to S3." },
                { stage: S({ 0: D, 1: D, 2: D, 3: D, 4: A }, { 4: "14:02:58" }, ["id", "full_name"], ["restored clone"], "replay WAL, stop before the drop", "is-act"), note: "**Point-in-time recovery**: restore the base backup to a new server and replay the WAL up to `14:02:58`, one second before the drop." },
                { stage: S({ 0: D, 1: D, 2: D, 3: D, 4: D }, {}, ["id", "full_name"], ["v2"], "no downtime deploy, tested restore", "is-done"), note: "<b>Conclusion.</b> Change the schema in steps that old code survives (expand, then contract), and keep off-site backups with WAL that you have practised restoring." },
            ]);
        },
    };

    VIZ["q13-migration-ledger"] = {
        title: "Idempotent Checksummed Migration Ledger (schema_migrations)",
        legend: [["lg-act", "current step"], ["lg-done", "applied / verified skip"], ["lg-out", "error / drift"]],
        options: [
            { value: "ledger", label: "Optimal: Checksummed schema_migrations Table" },
            { value: "blind", label: "Baseline: Unrecorded Raw DDL Script" },
        ],
        build(opt = "ledger") {
            if (opt === "blind") {
                const S = (file, stg, prod, c1 = "", c2 = "", c3 = "") => panesHTML([{ title: "001.sql in git", items: [{ text: file, cls: c1 }] }, { title: "Staging DB", items: [{ text: stg, cls: c2 }] }, { title: "Prod DB", items: [{ text: prod, cls: c3 }] }]);
                const v1 = "CREATE TABLE invoices (id, cents)", t = "invoices(id, cents)";
                return framesFrom([
                    { stage: S(v1, "no table", "no table"), note: "Scene: the deploy script runs `001.sql` directly and records nothing." },
                    { stage: S(v1, t, "no table", "is-act", "is-done"), note: "First run on staging: the table is created." },
                    { stage: S(v1, t, t, "is-act", "", "is-done"), note: "First run on prod: also fine. But neither database remembers that `001.sql` ran." },
                    { stage: S(v1, "runs 001.sql again", t, "is-act", "is-act"), note: "The next deploy runs the same file again, because nothing says it is done." },
                    { stage: S(v1, "error: table invoices already exists", t, "", "is-out"), note: "`CREATE TABLE` fails with `table invoices already exists`, and the deploy stops." },
                    { stage: S("... (id, cents, note)", t, t, "is-act"), note: "A developer then edits the old file and adds a column `note`." },
                    { stage: S("... (id, cents, note)", "new staging: (id, cents, note)", t, "", "is-done", "is-out"), note: "A freshly built staging database gets the column. Prod keeps the old table and no tool notices." },
                    { stage: S("... (id, cents, note)", "(id, cents, note)", "(id, cents)", "", "is-cmp", "is-out"), note: "<b>Conclusion.</b> Without a ledger, re-runs crash and edited files make environments drift apart in silence." },
                ]);
            }
            const H = ["version", "name", "checksum"];
            const S = (rows, mark, file, text, cls = "") => stackHTML(panesHTML([{ title: "001_init.sql", items: [file] }, { title: "Runner", items: [{ text, cls }] }]), rows.length ? tableHTML(H, rows, mark) : listHTML("schema_migrations", [{ text: "empty" }]));
            const row = [["1", "init_invoices", "683fe436b0a1"]];
            const f = "CREATE TABLE invoices (...)";
            return framesFrom([
                { stage: S([], {}, f, "start of deploy 1"), note: "Scene: the ledger table `schema_migrations` exists and is empty." },
                { stage: S([], {}, f, "SHA-256 -> 683fe436b0a1", "is-act"), note: "The runner hashes the SQL text of migration `1` and keeps the first `12` characters: `683fe436b0a1`." },
                { stage: S([], {}, f, "SELECT version 1 -> no row", "is-act"), note: "It looks up version `1`. There is no row, so the migration must be applied." },
                { stage: S([], {}, f, "BEGIN; CREATE TABLE invoices ...", "is-act"), note: "`BEGIN IMMEDIATE`, then the DDL. The new table is not committed yet." },
                { stage: S(row, { 0: "is-act" }, f, "INSERT ledger row", "is-act"), note: "The ledger row is inserted in the **same** transaction." },
                { stage: S(row, { 0: "is-done" }, f, "COMMIT -> v1:applied", "is-done"), note: "`COMMIT` saves table and row together. A crash before this point would leave neither." },
                { stage: S(row, { 0: "is-done" }, f, "deploy 2: row found, digests equal -> v1:skipped", "is-done"), note: "The next deploy finds the row, computes the same digest, and skips: `v1:skipped`." },
                { stage: S(row, { 0: "is-act" }, f + " STRICT", "deploy 3: new digest != 683fe436b0a1", "is-act"), note: "Someone edits the old file. The new digest is different from the stored one." },
                { stage: S(row, { 0: "is-done" }, f + " STRICT", "ValueError: Checksum drift on migration 1", "is-out"), note: "<b>Conclusion.</b> A checksum ledger makes re-runs harmless and stops edits to applied migrations. Put new changes in a new version." },
            ]);
        },
    };

    VIZ["t14-cache-aside-flow"] = {
        title: "Cache-Aside Read Miss Population & Write Invalidation (DEL Key)",
        legend: [["lg-act", "cache miss / DB query"], ["lg-done", "cache hit / fresh"], ["lg-cmp", "invalidated"]],
        build() {
            const S = (app, redis, db) => panesHTML([{ title: "App", items: [app] }, { title: "Redis Cache", items: redis, empty: "user:42 absent" }, { title: "Primary DB", items: [db] }]);
            const pro = "user:42 plan='pro'", ent = "user:42 plan='enterprise'";
            const cPro = "user:42 = 'pro' (TTL)", cEnt = "user:42 = 'enterprise' (TTL)";
            return framesFrom([
                { stage: S("needs user 42", [], pro), note: "Scene: the app keeps the truth in the primary database and puts a **cache** (Redis) in front of it. `user:42` is not cached yet." },
                { stage: S({ text: "GET user:42 -> MISS", cls: "is-act" }, [], pro), note: "Read, step 1: the app always asks Redis first with `GET user:42`. The key is absent: a **miss**." },
                { stage: S({ text: "SELECT plan ... id = 42", cls: "is-act" }, [], { text: pro, cls: "is-act" }), note: "Read, step 2: only on a miss does the app query the primary database. It gets `plan = 'pro'`." },
                { stage: S("SET user:42 'pro' EX 3600+jitter", [{ text: cPro, cls: "is-done" }], pro), note: "Read, step 3: the app copies the value into Redis with a TTL of `3600` seconds plus a random part. The random part stops many keys from expiring at the same second." },
                { stage: S({ text: "GET user:42 -> 'pro' (HIT)", cls: "is-done" }, [{ text: cPro, cls: "is-done" }], "not contacted"), note: "Next read: a **hit**. Redis answers in about `0.1-0.5 ms` and the database is not touched at all." },
                { stage: S({ text: "UPDATE plan='enterprise'; COMMIT", cls: "is-act" }, [{ text: "user:42 = 'pro' (now old)", cls: "is-cmp" }], { text: ent, cls: "is-act" }), note: "Write, step 1: commit to the database **first**. For a brief moment Redis still holds the old value `'pro'`." },
                { stage: S({ text: "DEL user:42", cls: "is-cmp" }, [], ent), note: "Write, step 2: delete the cache key. Do not `SET` the new value: two writers could arrive in the wrong order and leave an old value behind." },
                { stage: S({ text: "GET user:42 -> MISS", cls: "is-act" }, [], { text: ent, cls: "is-act" }), note: "The next reader misses again, so it goes to the database and reads the newest committed value, `'enterprise'`." },
                { stage: S({ text: "SET user:42 'enterprise' EX ...", cls: "is-done" }, [{ text: cEnt, cls: "is-done" }], { text: ent, cls: "is-done" }), note: "That reader fills the cache again. Cache and database agree without the writer ever writing to the cache." },
                { stage: rowHTML("The two rules", [{ t: "Read: GET, on miss query DB, SET with TTL", c: "is-done" }, { t: "Write: COMMIT, then DEL", c: "is-done" }]), note: "<b>Conclusion.</b> Cache-aside fills the cache only when someone reads, and a write only removes the key (commit, then `DEL`). The TTL limits how long any mistake can live." },
            ]);
        },
    };

    VIZ["q14-cache-invalidation"] = {
        title: "Concurrent Writers A (200) & B (300): Dual-Write SET Race vs Write-Invalidate DEL",
        legend: [["lg-act", "current step"], ["lg-out", "stale cache (200 != 300)"], ["lg-done", "consistent (300 == 300)"]],
        options: [
            { value: "del", label: "Optimal: DB Commit -> cache.delete(key)" },
            { value: "set", label: "Baseline: Dual-Write DB + cache.set(key, val)" },
        ],
        build(opt = "del") {
            const S = (a, b, db, redis) => panesHTML([{ title: "Writer A", items: [a] }, { title: "Writer B", items: [b] }, { title: "Primary DB", items: [db] }, { title: "Redis", items: redis ? [redis] : [], empty: "u1 absent" }]);
            const act = (text) => ({ text, cls: "is-act" }), done = (text) => ({ text, cls: "is-done" }), cmp = (text) => ({ text, cls: "is-cmp" });
            if (opt === "set") {
                const bad = { text: "u1 = 200 (stale)", cls: "is-out" };
                return framesFrom([
                    { stage: S("wants u1 = 200", "wants u1 = 300", "u1 = 100", "u1 = 100"), note: "Scene: two writers change `u1` almost at once. Each one writes the database and then also writes the cache with `cache.set`." },
                    { stage: S(act("UPDATE u1 = 200; COMMIT"), "waiting", act("u1 = 200"), "u1 = 100"), note: "Writer A commits `200` first." },
                    { stage: S(cmp("cache.set(200) delayed 5 ms"), "waiting", "u1 = 200", "u1 = 100"), note: "A sends `cache.set('u1', 200)`, but the network packet is delayed by `5 ms`. It has not reached Redis yet." },
                    { stage: S("packet in flight", act("UPDATE u1 = 300; COMMIT"), act("u1 = 300"), "u1 = 100"), note: "Writer B commits `300`. This is now the newest value in the database." },
                    { stage: S("packet in flight", done("cache.set(300)"), "u1 = 300", done("u1 = 300")), note: "B's `cache.set` arrives at once. For the moment database and cache both say `300`." },
                    { stage: S(cmp("late set(200) arrives"), "finished", "u1 = 300", bad), note: "A's delayed packet lands last and overwrites `300` with `200`. Redis keeps whatever arrives last, not whatever committed last." },
                    { stage: S("finished", "finished", "u1 = 300", bad), note: "Both writers report success. No error is raised anywhere, so nobody knows the cache is wrong." },
                    { stage: listHTML("Next reader", [{ text: "GET u1 -> HIT 200", cls: "is-out" }, { text: "database says 300", cls: "is-done" }]), note: "A reader gets a **hit** and returns `200`. Because it is a hit, it never looks at the database." },
                    { stage: listHTML("Divergence", [{ text: "DB = 300", cls: "is-done" }, { text: "Redis = 200 until the TTL ends (1 hour)", cls: "is-out" }]), note: "<b>Conclusion.</b> Writing values to both database and cache can leave a stale value behind: the two cache writes may arrive in the opposite order to the commits. Delete the key instead." },
                ]);
            }
            return framesFrom([
                { stage: S("wants u1 = 200", "wants u1 = 300", "u1 = 100", "u1 = 100"), note: "Scene: the same two writers, but now a writer only **deletes** the cache key after its commit." },
                { stage: S(act("UPDATE u1 = 200; COMMIT"), "waiting", act("u1 = 200"), "u1 = 100"), note: "Writer A commits `200`. Its `DEL` is delayed by the network." },
                { stage: S("DEL delayed", act("UPDATE u1 = 300; COMMIT"), act("u1 = 300"), "u1 = 100"), note: "Writer B commits `300`, the newest value." },
                { stage: S("DEL delayed", cmp("DEL u1"), "u1 = 300"), note: "B deletes the key. Redis now holds nothing for `u1`." },
                { stage: S(cmp("late DEL u1"), "finished", "u1 = 300"), note: "A's late `DEL` arrives. Deleting an absent key changes nothing, so the arrival order no longer matters." },
                { stage: rowHTML("Next reader", [{ t: "GET u1 -> MISS", c: "is-act" }, { t: "SELECT from DB -> 300", c: "is-act" }]), note: "The next reader finds no key, so it must read the database and gets `300`." },
                { stage: S("finished", "finished", done("u1 = 300"), done("u1 = 300")), note: "That reader stores `300` in Redis. Database and cache agree: `(300, 300)`." },
                { stage: rowHTML("One small race left", [{ t: "slow reader read 200 before B committed", c: "is-cmp" }, { t: "it SETs 200 after both DELs", c: "is-cmp" }, { t: "TTL removes it", c: "is-done" }]), note: "A reader that loaded an old value before the deletes could still put it back afterwards. This is rare, and it is why every key also needs a TTL." },
                { stage: rowHTML("Result", [{ t: "DB = 300", c: "is-done" }, { t: "Redis = 300", c: "is-done" }]), note: "<b>Conclusion.</b> Commit, then `DEL`. Repeated or reordered deletes are harmless, and the next read reloads the true value. Keep a TTL as a safety net." },
            ]);
        },
    };

    VIZ["t15-oltp-vs-olap-decision"] = {
        title: "Matching Workload Physics: OLTP Row Pages vs OLAP Columnar Chunks vs S3 Blobs",
        legend: [["lg-act", "workload being placed"], ["lg-done", "placed"], ["lg-out", "bad fit"]],
        build() {
            const H = ["Workload", "Access pattern", "Store"];
            const R = [["Checkout order", "a few whole rows by key", "PostgreSQL (row store)"], ["Revenue report", "2 columns of 50M rows", "Columnar OLAP"], ["Invoice PDF (5 MiB)", "large file, never changed", "S3 + pointer row"], ["Rate limiter", "tiny counter, very hot", "Redis / Valkey"], ["Sensor events", "constant appends", "LSM / time-series store"], ["Text search", "words and meaning", "search / vector index"]];
            const T = (n) => tableHTML(H, R.slice(0, n), Object.fromEntries(R.slice(0, n).map((_, i) => [i, i === n - 1 ? "is-act" : "is-done"])));
            return framesFrom([
                { stage: rowHTML("Day 1", [{ t: "one relational database (PostgreSQL or SQLite)", c: "is-done" }]), note: "Scene: start with **one** relational database. Add another store only when a workload reads or writes in a way row pages handle badly." },
                { stage: T(1), note: "A checkout inserts and updates a few whole rows with ACID rules, in under `5 ms`. A row keeps all its columns together on one `8 KB` page. This is OLTP: stay on the row store." },
                { stage: listHTML("Report on the row store", [{ text: "reads all 40 columns: 14.9 GiB", cls: "is-out" }, { text: "evicts live customer pages", cls: "is-out" }]), note: "Now a report sums revenue over `50,000,000` rows. On the row store it must read every full row, `14.9 GiB`, and pushes hot pages out of the Buffer Pool." },
                { stage: T(2), note: "A columnar store keeps each column together, so it reads only `region` and the revenue column, about `0.19 GiB` compressed. Send wide scans to OLAP." },
                { stage: T(3), note: "A `5 MiB` PDF would fill the Buffer Pool and backups. Put the file in object storage and keep only `(id, s3_key, size, sha256)` in the table." },
                { stage: T(4), note: "A rate limiter changes a small counter on every request and may lose it on restart. In-memory Redis does this in well under a millisecond." },
                { stage: T(5), note: "Millions of sensor readings only ever append. An LSM or time-chunked store turns them into sequential writes, partitioned by `(device_id, day)`." },
                { stage: T(6), note: "Searching text by relevance or by meaning needs an inverted index or a vector index, which a plain B+Tree cannot provide. `pgvector` or a search engine covers it." },
                { stage: tableHTML(H, R, Object.fromEntries(R.map((_, i) => [i, "is-done"]))), note: "<b>Conclusion.</b> Choose by access pattern: relational OLTP by default, columnar for wide scans, S3 for big files, Redis for hot temporary data, and special stores only when the pattern really needs them." },
            ]);
        },
    };

    VIZ["q15-blob-vs-object-store"] = {
        title: "1 GiB RAM Buffer Pool Residency: Inline 5 MiB PDFs vs 128-Byte S3 Metadata Rows",
        legend: [["lg-act", "current step"], ["lg-out", "204 rows (cache thrash)"], ["lg-done", "8,388,608 rows fit"]],
        options: [
            { value: "s3", label: "Optimal: S3 URI + 128-Byte Metadata Row" },
            { value: "blob", label: "Baseline: Inline 5 MiB BLOB Inside OLTP Row" },
        ],
        build(opt = "s3") {
            const list = (title, ...items) => listHTML(title, items);
            const act = (text) => ({ text, cls: "is-act" }), done = (text) => ({ text, cls: "is-done" }), out = (text) => ({ text, cls: "is-out" });
            if (opt === "blob") {
                return framesFrom([
                    { stage: list("Invoice table", "1,000,000 rows", "each row carries its PDF"), note: "Scene: `1,000,000` invoices, and each row stores its PDF inside the database." },
                    { stage: list("Buffer Pool", act("1 GiB = 1,073,741,824 bytes")), note: "The server has `1 GiB` of RAM to cache pages of this table and its indexes." },
                    { stage: list("One row", "id, customer_id: a few bytes", out("pdf: 5 MiB = 5,242,880 bytes")), note: "Almost the whole row is the PDF: `5 MiB`, which is `640` pages of `8 KB`." },
                    { stage: list("How many rows fit", out("1,073,741,824 // 5,242,880 = 204")), note: "Only `204` rows fit in the pool. That is about `0.02%` of the table." },
                    { stage: list("205th download", act("load invoice 205 (640 pages)"), out("evicts older pages"), out("hot index pages can go too")), note: "The next download has to push something out. The victim can be hot index pages or customer rows that every request needs." },
                    { stage: list("Every download", out("database reads 5 MiB"), out("database sends 5 MiB over its network")), note: "The database also acts as a file server: each download streams `5 MiB` through its disk and network card." },
                    { stage: list("Backup and restore", out("1M x 5 MiB = about 5 TB"), out("every dump copies all of it")), note: "Backups carry every PDF too. About `5 TB` makes each `pg_dump` and each restore very slow." },
                    { stage: list("Summary", out("204 rows cached"), out("slow downloads"), out("5 TB backups")), note: "<b>Conclusion.</b> Large blobs inside rows crowd out the Buffer Pool, load the database network and blow up backups." },
                ]);
            }
            return framesFrom([
                { stage: panesHTML([{ title: "App", items: ["invoice 900.pdf (5 MiB)"] }, { title: "S3 Bucket", items: [] }, { title: "Postgres", items: [] }]), note: "Scene: a new `5 MiB` invoice PDF must be saved." },
                { stage: panesHTML([{ title: "App", items: [act("PUT 900.pdf")] }, { title: "S3 Bucket", items: [done("invoices/900.pdf (5 MiB)")] }, { title: "Postgres", items: [] }]), note: "First the file goes to object storage, and is never changed after that." },
                { stage: panesHTML([{ title: "App", items: [act("INSERT metadata")] }, { title: "S3 Bucket", items: ["invoices/900.pdf"] }, { title: "Postgres", items: [done("(id 900, s3_key, sha256, bytes) = 128 B")] }]), note: "Then SQL stores only a `128`-byte row that points to the file. If this insert fails, the unused object can be cleaned up later." },
                { stage: list("How many rows fit in 1 GiB", done("1,073,741,824 // 128 = 8,388,608")), note: "`8,388,608` rows fit, `40,960` times more than the `204` inline rows." },
                { stage: list("Whole table", done("1,000,000 x 128 B = about 122 MiB"), done("every row stays in RAM")), note: "All `1,000,000` invoice rows need about `122 MiB`, so lookups are nearly always served from memory." },
                { stage: list("Download, step 1", act("read the 128 B row"), act("app creates a signed S3 / CDN URL")), note: "To download, the app reads the small row and hands the client a short-lived signed URL." },
                { stage: list("Download, step 2", act("client streams 5 MiB from S3 / CDN"), done("database sends no PDF bytes")), note: "The client fetches the file straight from storage. The database never carries the `5 MiB`." },
                { stage: list("Backups", done("database backup holds small rows only"), done("files are kept by object storage")), note: "Database backups and restores stay small and quick. Files are versioned and protected by the object store." },
                { stage: list("Result", done("8,388,608 rows fit per GiB"), done("fast downloads"), done("small backups")), note: "<b>Conclusion.</b> Keep large files in object storage and only a small pointer row in the database." },
            ]);
        },
    };

    VIZ["t16-basic-end-to-end"] = {
        title: "Basic End-to-End Request Flow: Pool -> Cache-Aside -> ESR B+Tree -> ACID WAL",
        legend: [["lg-act", "active hop"], ["lg-done", "completed"]],
        build() {
            const steps = ["1. Pool + Params", "2. Redis", "3. B+Tree Index", "4. Buffer Pool", "5. WAL"];
            const P = (states, subs, label, items) => stackHTML(pipelineSVG(steps, states, subs), rowHTML(label, items));
            const D = "n-done", A = "n-act";
            return framesFrom([
                { stage: P({}, {}, "Request", [{ t: "read balance of account 2", c: "is-act" }]), note: "Scene: an HTTP request reads the balance of account `2`, and a second one then debits it by `500`. Follow both through the stack." },
                { stage: P({ 0: A }, { 0: "bound $1" }, "Connection", [{ t: "borrowed from a small pool", c: "is-act" }, { t: "id passed as $1", c: "is-act" }]), note: "The app borrows a warm connection from a **bounded pool** and passes `2` as the bound parameter `$1`, so input can never turn into SQL." },
                { stage: P({ 0: D, 1: A }, { 1: "miss" }, "Cache-aside", [{ t: "GET account:2 -> miss", c: "is-cmp" }]), note: "The app checks Redis first. It is a **miss**, so the database must answer." },
                { stage: P({ 0: D, 1: D, 2: A }, { 2: "3 to 4 hops" }, "Plan", [{ t: "parser + optimizer", c: "is-done" }, { t: "index seek on id = $1", c: "is-act" }]), note: "The optimizer picks an index seek because the indexed column is compared bare (**SARGable**). It walks about `3-4` pages of the B+Tree." },
                { stage: P({ 0: D, 1: D, 2: D, 3: A }, { 3: "RAM page" }, "Result", [{ t: "balance = 8200", c: "is-done" }, { t: "then SET account:2 with TTL", c: "is-done" }]), note: "The `8 KB` page is read through the Buffer Pool (about `100 ns` if cached). The app returns `8200` and fills the cache with a TTL." },
                { stage: P({ 0: D, 3: A }, { 3: "page dirty" }, "Short transaction", [{ t: "UPDATE ... SET balance = balance - 500 WHERE id = 2 AND balance >= 500", c: "is-act" }]), note: "Now the debit. One atomic conditional `UPDATE` checks and changes the row in the same step, so two requests cannot both spend the same money." },
                { stage: P({ 0: D, 3: D, 4: A }, { 3: "7700 in RAM", 4: "fsync" }, "Commit", [{ t: "log record written and fsynced, then COMMIT ok", c: "is-act" }]), note: "The new value `7700` sits in RAM. At `COMMIT` the **Write-Ahead Log** record is flushed to disk; only then is success reported." },
                { stage: P({ 0: D, 1: A, 3: D, 4: D }, { 1: "DEL key" }, "Invalidate", [{ t: "DEL account:2", c: "is-cmp" }]), note: "After the commit the app deletes the cache key, so the next read loads `7700` from the database." },
                { stage: P({ 0: D, 1: D, 3: D, 4: D }, { 3: "flushed later", 4: "also archived" }, "Later, in the background", [{ t: "dirty page written to data file", c: "is-done" }, { t: "WAL archived for point-in-time restore", c: "is-done" }]), note: "The data page is written later. If the server crashes before that, the log replays the change; archived logs also allow restoring to a chosen time." },
                { stage: P({ 0: D, 1: D, 2: D, 3: D, 4: D }, {}, "Keeps it safe", [{ t: "constraints + short transactions + bounded pool + WAL", c: "is-done" }]), note: "<b>Conclusion.</b> A solid request uses bound parameters and a small pool, checks the cache, seeks an index, changes data atomically, logs before success and then deletes the cache key." },
            ]);
        },
    };

    /* ======================================================================
       ADVANCED: UNIT 4 — STORAGE ENGINES, BUFFER POOLS & INDEXES (Topics 17–23)
       ====================================================================== */

    VIZ["t17-slotted-page-layout"] = {
        title: "Inside an 8,192-Byte Slotted Page: Downward Slot Array & Upward Tuple Arena",
        legend: [["lg-act", "inserting / moving"], ["lg-done", "live slot and tuple"], ["lg-out", "deleted"]],
        build() {
            const H = ["Zone", "Bytes used", "Holds"];
            const T = (rows, marks) => tableHTML(H, rows, marks);
            const hdr = ["Header", "0 to 23", "LSN, checksum, pd_lower, pd_upper"];
            const s0 = ["Slot 0", "24 to 27", "offset 8189, len 3"], s1 = ["Slot 1", "28 to 31", "offset 8171, len 18"], s2 = ["Slot 2", "32 to 35", "offset 8166, len 5"];
            const t0 = ["Tuple 0", "8189 to 8191", "'ada'"], t1 = ["Tuple 1", "8171 to 8188", "'temporary_long_row'"], t2 = ["Tuple 2", "8166 to 8170", "'grace'"];
            const free = (from, to) => ["FREE", `${from} to ${to}`, `${to - from + 1} bytes`];
            const s1d = ["Slot 1", "28 to 31", "DEAD"], hole = ["(hole)", "8171 to 8188", "18 dead bytes"];
            const s2n = ["Slot 2", "32 to 35", "offset 8184, len 5"], t2n = ["Tuple 2", "8184 to 8188", "'grace'"];
            return framesFrom([
                { stage: T([hdr, free(24, 8191)], { 0: "is-done" }), note: "Scene: an empty `8,192`-byte page has only a `24`-byte header. Everything else is free." },
                { stage: T([hdr, s0, free(28, 8188), t0], { 1: "is-act", 3: "is-act" }), note: "Insert `'ada'`: its `3` bytes go at the **end** of the page (`8189`), and a `4`-byte slot after the header records offset and length." },
                { stage: T([hdr, s0, s1, free(32, 8170), t1, t0], { 2: "is-act", 4: "is-act" }), note: "Insert an `18`-byte row. The slot array grows forward and the row data grows backward, toward each other." },
                { stage: T([hdr, s0, s1, s2, free(36, 8165), t2, t1, t0], { 3: "is-act", 5: "is-act" }), note: "Insert `'grace'` at byte `8166`. `pd_lower = 36` and `pd_upper = 8166` mark the free gap in the middle." },
                { stage: T([hdr, s0, s1, s2, free(36, 8165), t2, t1, t0], { 3: "is-done", 5: "is-done" }), note: "A B+Tree index stores `(page 7, slot 2)` for `'grace'`, never a byte position. A read follows slot 2 to byte `8166`." },
                { stage: T([hdr, s0, s1d, s2, free(36, 8165), t2, hole, t0], { 2: "is-out", 6: "is-out" }), note: "Delete the long row: slot 1 is marked dead. Its `18` bytes are now a hole that is not part of the middle free gap." },
                { stage: T([hdr, s0, s1d, s2, free(36, 8183), t2n, t0], { 5: "is-act" }), note: "Compaction slides `'grace'` toward the end of the page, to byte `8184`, closing the hole." },
                { stage: T([hdr, s0, s1d, s2n, free(36, 8183), t2n, t0], { 3: "is-act", 4: "is-done" }), note: "Slot 2 gets the new offset `8184`. The free gap grows from `8130` to `8148` bytes, all in one piece." },
                { stage: rowHTML("Index lookup", [{ t: "(page 7, slot 2)", c: "is-done" }, { t: "slot 2 -> byte 8184", c: "is-done" }, { t: "'grace'", c: "is-done" }]), note: "<b>Conclusion.</b> Indexes point to a slot, and the slot points to the bytes. The page can rearrange its rows without changing a single index entry." },
            ]);
        },
    };

    VIZ["q17-slotted-page-compaction"] = {
        title: "Tuple Compaction: Raw Byte-Offset Pointers vs Indirect Slot Array",
        legend: [["lg-act", "changing"], ["lg-done", "valid read"], ["lg-out", "deleted / broken"]],
        options: [
            { value: "slots", label: "Optimal: Indirect (page_id, slot_id) Slotted Page" },
            { value: "raw", label: "Baseline: Direct Byte-Offset Index Pointers" },
        ],
        build(opt = "slots") {
            if (opt === "raw") {
                const B = (rows, marks, ptr) => stackHTML(tableHTML(["Bytes in 128-byte page", "Content"], rows, marks), rowHTML("Index entry", [ptr]));
                const free = ["0 to 101", "free"], g = ["102 to 106", "'grace'"], t = ["107 to 124", "'temporary_long_row'"], a = ["125 to 127", "'ada'"];
                const ok = { t: "grace -> byte 102", c: "is-done" }, bad = { t: "grace -> byte 102", c: "is-cmp" };
                return framesFrom([
                    { stage: B([free, g, t, a], { 1: "is-done" }, ok), note: "Scene: here the index stores the raw byte position. `'ada'`, an `18`-byte row and `'grace'` were inserted, so `'grace'` starts at byte `102`." },
                    { stage: B([free, g, t, a], { 1: "is-act" }, { t: "read byte 102 -> 'grace'", c: "is-act" }), note: "Read through the index: jump to byte `102` and get `'grace'`. As long as nothing moves, this works." },
                    { stage: B([free, g, ["107 to 124", "deleted"], a], { 2: "is-out" }, ok), note: "Delete the middle row. An `18`-byte hole appears between `'grace'` and `'ada'`." },
                    { stage: B([["0 to 119", "free (old bytes remain)"], ["120 to 124", "'grace'"], a], { 1: "is-act" }, bad), note: "Compaction moves `'grace'` to byte `120` to join the free space. The index still says `102`." },
                    { stage: B([["0 to 119", "free (old bytes remain)"], ["120 to 124", "'grace'"], a], { 0: "is-cmp" }, bad), note: "A read at `102` now lands in free space. It may still see leftover bytes, so the bug can stay hidden for a while." },
                    { stage: B([["0 to 99", "free"], ["100 to 119", "new 20-byte row"], ["120 to 124", "'grace'"], a], { 1: "is-act" }, { t: "grace -> byte 102", c: "is-cmp" }), note: "A new `20`-byte row is placed at bytes `100-119`. The old pointer `102` now reads the middle of somebody else's row." },
                    { stage: listHTML("To repair", [{ text: "find every index on the table", cls: "is-out" }, { text: "rewrite every moved entry", cls: "is-out" }]), note: "The only fix is to update each index that points at each moved row, so every compaction becomes very expensive." },
                    { stage: listHTML("Root cause", [{ text: "index depends on physical position", cls: "is-out" }]), note: "<b>Conclusion.</b> Raw byte offsets tie every index to the page layout: rows cannot move without rewriting indexes. A slot array removes that tie." },
                ]);
            }
            const H = ["slot_id", "offset", "len", "payload"];
            const s0 = ["0", "125", "3", "ada"], s1 = ["1", "107", "18", "temporary_long_row"], s2 = ["2", "102", "5", "grace"], dead = ["1", "None", "0", "(deleted)"];
            const B = (rows, marks, items) => stackHTML(tableHTML(H, rows, marks), rowHTML("State", items));
            return framesFrom([
                { stage: B([s0], { 0: "is-act" }, [{ t: "free from byte 12 to 124" }]), note: "Scene: a `128`-byte page. `insert('ada')` puts `3` bytes at the end, at offset `125`, and creates slot `0`." },
                { stage: B([s0, s1], { 1: "is-act" }, [{ t: "data starts at byte 107" }]), note: "The `18`-byte row goes in front of it, at offset `107`, as slot `1`." },
                { stage: B([s0, s1, s2], { 2: "is-act" }, [{ t: "82 bytes free in the middle" }]), note: "`'grace'` goes to offset `102` as slot `2`. Header and three slots end at byte `20`, so `82` bytes are free." },
                { stage: B([s0, s1, s2], { 2: "is-done" }, [{ t: "index stores slot_id = 2", c: "is-done" }]), note: "The B+Tree index remembers only `slot_id = 2` for `'grace'`, not byte `102`." },
                { stage: B([s0, dead, s2], { 1: "is-out" }, [{ t: "82 bytes + an 18-byte hole", c: "is-cmp" }]), note: "`delete(1)` clears only slot 1's entry. Its `18` bytes become a hole that the middle gap cannot use yet." },
                { stage: B([s0, dead, ["2", "120", "5", "grace"]], { 2: "is-act" }, [{ t: "'grace' moved 102 -> 120", c: "is-act" }]), note: "`compact()` repacks live rows from the end: `'ada'` stays at `125`, `'grace'` moves to `120`, and `slots[2]` is updated to `(120, 5)`." },
                { stage: B([s0, dead, ["2", "120", "5", "grace"]], {}, [{ t: "100 contiguous bytes free", c: "is-done" }]), note: "Free space is now `120 - 20 = 100` contiguous bytes: the old `82` plus the `18` reclaimed." },
                { stage: B([s0, dead, ["2", "120", "5", "grace"]], { 2: "is-done" }, [{ t: "read(2) -> 'grace'", c: "is-done" }]), note: "The index still says slot `2`, and `read(2)` returns `'grace'`. No index entry changed." },
                { stage: rowHTML("Result", [{ t: "slot_id stays fixed", c: "is-done" }, { t: "offset may change", c: "is-done" }, { t: "0 index edits", c: "is-done" }]), note: "<b>Conclusion.</b> The slot array is one level of indirection: the page can be defragmented freely while `(page_id, slot_id)` stays stable." },
            ]);
        },
    };

    VIZ["t18-clock-sweep-and-lruk"] = {
        title: "Buffer Pool Clock-Sweep Replacement & Pin-Count Protection",
        legend: [["lg-act", "clock hand"], ["lg-cmp", "pinned"], ["lg-done", "newly loaded"]],
        build() {
            const H = ["Frame", "Page", "pin_count", "usage_count", "dirty"];
            const T = (f0, f1, f2, marks, hand, want) => stackHTML(tableHTML(H, [["0", ...f0], ["1", ...f1], ["2", ...f2]], marks), rowHTML("Clock hand", [{ t: `frame ${hand}`, c: "is-act" }, { t: want }]));
            const p10 = ["Page 10", "1", "0", "no"], p20 = ["Page 20", "0", "1", "no"], p20z = ["Page 20", "0", "0", "no"], p30 = ["Page 30", "0", "0", "yes"], p40 = ["Page 40", "1", "1", "no"], p40u = ["Page 40", "0", "1", "no"];
            return framesFrom([
                { stage: T(p10, p20, p30, {}, 0, "need Page 40"), note: "Scene: all `3` frames are full and a query needs `Page 40`. Each frame has a `pin_count` (in use right now) and a `usage_count` (recently used)." },
                { stage: T(p10, p20, p30, { 0: "is-cmp" }, 0, "need Page 40"), note: "Frame 0 has `pin_count = 1`: a running scan is reading it. A pinned frame can **never** be evicted, so the hand moves on." },
                { stage: T(p10, p20z, p30, { 1: "is-act" }, 1, "need Page 40"), note: "Frame 1 is unpinned but was used recently. The hand lowers `usage_count` from `1` to `0` and gives it a second chance." },
                { stage: T(p10, p20z, p30, { 2: "is-act" }, 2, "victim: Page 30"), note: "Frame 2 has `pin_count = 0` and `usage_count = 0`: `Page 30` is the victim." },
                { stage: T(p10, p20z, ["Page 30", "0", "0", "flushing"], { 2: "is-act" }, 2, "WAL first, then page"), note: "`Page 30` is dirty. The log up to its `page_lsn` must reach disk first, then the page is written out (the **write-ahead rule**)." },
                { stage: T(p10, p20z, p40, { 2: "is-done" }, 0, "Page 40 loaded"), note: "`Page 40` is read into frame 2, pinned by its reader, with `usage_count = 1`. The hand now points to frame `0`." },
                { stage: T(p10, p20z, p40u, {}, 0, "need Page 50"), note: "The reader of `Page 40` finishes and unpins it. Later another query needs `Page 50`." },
                { stage: T(p10, p20z, p40u, { 0: "is-cmp" }, 0, "need Page 50"), note: "Frame 0 is still pinned, so it is skipped again." },
                { stage: T(p10, ["Page 50", "1", "1", "no"], p40u, { 1: "is-done" }, 2, "Page 50 loaded"), note: "Frame 1 is at `0` and was not used since its second chance, so `Page 20` is evicted and `Page 50` takes its place." },
                { stage: rowHTML("Compare", [{ t: "Clock-sweep: small counters, no shared LRU list", c: "is-done" }, { t: "LRU-K: rank by the K-th last access", c: "is-done" }]), note: "<b>Conclusion.</b> Clock-sweep approximates LRU cheaply: skip pinned frames, age the used ones, evict the first at `0`. LRU-K goes further and ignores one-time visits." },
            ]);
        },
    };

    VIZ["q18-lru-vs-lru2"] = {
        title: "Sequential Scan Flooding ([10, 11, 12, 13]): Plain LRU vs Scan-Resistant LRU-2",
        legend: [["lg-act", "just accessed"], ["lg-done", "hot index pages [1,2,3]"], ["lg-out", "cold scan page"]],
        options: [
            { value: "lru2", label: "Optimal: LRU-2 (all hot pages survive)" },
            { value: "lru", label: "Baseline: Plain LRU (no hot page survives)" },
        ],
        build(opt = "lru2") {
            if (opt === "lru") {
                const L = (cells, marks, access) => stackHTML(stripHTML(cells, marks, { 0: "next out", 3: "newest" }), rowHTML("Access", [access]));
                const E = "(empty)";
                return framesFrom([
                    { stage: L([E, E, E, E], {}, { t: "stream 1,2,3, 1,2,3, 10,11,12,13" }), note: "Scene: a `4`-frame pool. Plain LRU keeps pages in order of last use and evicts the oldest (left)." },
                    { stage: L([E, "1", "2", "3"], { 1: "is-done", 2: "is-done", 3: "is-done" }, { t: "read 1, 2, 3", c: "is-act" }), note: "The hot B+Tree pages `1, 2, 3` are loaded." },
                    { stage: L([E, "1", "2", "3"], { 1: "is-done", 2: "is-done", 3: "is-done" }, { t: "read 1, 2, 3 again", c: "is-act" }), note: "They are read a second time. Each has `2` hits, but plain LRU does not count hits, only recency." },
                    { stage: L(["1", "2", "3", "10"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-out" }, { t: "scan reads 10", c: "is-cmp" }), note: "A sequential scan starts. Page `10` takes the free frame and becomes the **newest** page." },
                    { stage: L(["2", "3", "10", "11"], { 0: "is-done", 1: "is-done", 2: "is-out", 3: "is-out" }, { t: "scan reads 11, evict 1", c: "is-cmp" }), note: "Page `11` needs room. The oldest is hot page `1`, so it is evicted." },
                    { stage: L(["3", "10", "11", "12"], { 0: "is-done", 1: "is-out", 2: "is-out", 3: "is-out" }, { t: "scan reads 12, evict 2", c: "is-cmp" }), note: "Page `12` pushes out hot page `2`." },
                    { stage: L(["10", "11", "12", "13"], { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out" }, { t: "scan reads 13, evict 3", c: "is-cmp" }), note: "Page `13` pushes out hot page `3`. The pool now holds only scan pages that will not be read again." },
                    { stage: L(["11", "12", "13", "1"], { 3: "is-act" }, { t: "next query reads 1: MISS", c: "is-cmp" }), note: "The very next normal query needs page `1` and must go to disk. Pages `2` and `3` will miss too." },
                    { stage: listHTML("After the scan", [{ text: "hot pages left: 0 of 3", cls: "is-out" }]), note: "<b>Conclusion.</b> Plain LRU treats a page read once as fresher than a page read thousands of times, so one big scan can flush the whole working set." },
                ]);
            }
            const H = ["Page", "Last 2 access times", "Can be evicted first?"];
            const hot = [["1", "1, 4", "no"], ["2", "2, 5", "no"], ["3", "3, 6", "no"]];
            const T = (fourth, mark, access, rows = hot) => stackHTML(tableHTML(H, fourth ? [...rows, fourth] : rows, { 0: "is-done", 1: "is-done", 2: "is-done", ...(fourth ? { 3: mark } : {}) }), rowHTML("Access", [access]));
            const scan = (p, t) => [p, `${t} only`, "yes"];
            return framesFrom([
                { stage: rowHTML("LRU-2 rule", [{ t: "remember the last 2 access times" }, { t: "pages seen once are evicted first", c: "is-done" }]), note: "Scene: the same `4` frames and stream. LRU-2 judges a page by its **second** most recent access. A page seen once has none, so its distance counts as infinite." },
                { stage: T(null, "", { t: "read 1, 2, 3 (times 1-3)", c: "is-act" }, [["1", "1 only", "yes"], ["2", "2 only", "yes"], ["3", "3 only", "yes"]]), note: "The first reads of `1, 2, 3` happen at times `1, 2, 3`." },
                { stage: T(null, "", { t: "read 1, 2, 3 (times 4-6)", c: "is-act" }), note: "The second reads happen at times `4, 5, 6`. All three pages now have two accesses." },
                { stage: T(scan("10", 7), "is-act", { t: "scan reads 10", c: "is-cmp" }), note: "The scan reads page `10` at time `7` into the free frame. It has only one access." },
                { stage: T(scan("11", 8), "is-act", { t: "11 in, 10 out", c: "is-cmp" }), note: "Page `11` needs room. The only page with a single access is `10`, so it goes. The hot pages stay." },
                { stage: T(scan("12", 9), "is-act", { t: "12 in, 11 out", c: "is-cmp" }), note: "Page `12` replaces `11` in the same frame." },
                { stage: T(scan("13", 10), "is-act", { t: "13 in, 12 out", c: "is-cmp" }), note: "Page `13` replaces `12`. The whole scan passes through **one** frame." },
                { stage: T(scan("13", 10), "is-out", { t: "next query reads 1: HIT", c: "is-done" }), note: "The next normal query reads page `1` and hits in RAM, as do `2` and `3`." },
                { stage: rowHTML("Pool after the scan", [{ t: "1", c: "is-done" }, { t: "2", c: "is-done" }, { t: "3", c: "is-done" }, { t: "13" }]), note: "<b>Conclusion.</b> LRU-2 keeps pages that proved they are reused: the pool ends as `[1, 2, 3, 13]`. Midpoint insertion and ring buffers aim at the same thing." },
            ]);
        },
    };

    VIZ["t19-bplustree-split-and-crabbing"] = {
        title: "B+Tree Leaf Split (Copy-Up Separator 30) & Safe-Node Latch Crabbing",
        legend: [["lg-act", "working on / X-latched"], ["lg-done", "latch released"]],
        build() {
            const T = (rootState, int7, int7State, leaves, edges = {}, root = "Root: [ 60 ]") =>
                btreeSVG(root, rootState, [{ label: int7, state: int7State }, { label: "Int_8: [ 80 ]", state: "n-idle" }], leaves, edges);
            const I = "n-idle", A = "n-act", D = "n-done";
            const full = (s = I) => [{ label: "[10,20,40,50]", state: s, parent: 0 }, { label: "[60,70]", parent: 1 }];
            const split = (a, b) => [{ label: "[10,20]", state: a, parent: 0 }, { label: "[30,40,50]", state: b, parent: 0 }, { label: "[60,70]", parent: 1 }];
            const before = "Int_7: [ 5 | 55 ]", after = "Int_7: [ 5|30|55 ]";
            return framesFrom([
                { stage: T(I, before, I, full()), note: "Scene: nodes hold at most `4` keys. We insert `30`, which belongs in the leaf `[10,20,40,50]`, and that leaf is full." },
                { stage: T(A, before, I, full()), note: "The writer takes an exclusive (`X`) latch on the root. `30 < 60`, so it will go left." },
                { stage: T(A, before, A, full(), { "r>0": "e-act" }), note: "It latches the child `Int_7` while still holding the root. This hand-over-hand step is **latch crabbing**." },
                { stage: T(D, before, A, full(), { "r>0": "e-done" }), note: "`Int_7` has `2 < 4` keys, so it can absorb one more and no split can pass above it. The root latch is released at once." },
                { stage: T(D, before, A, full(A), { "m0>l0": "e-act" }), note: "`5 <= 30 < 55`, so the writer latches the middle child. The leaf already holds `4` keys: adding `30` needs a split." },
                { stage: T(D, before, A, split(A, A), { "m0>l0": "e-act", sib0: "e-act" }), note: "The five keys are divided: `[10,20]` stays, `[30,40,50]` moves to a new leaf, and the sibling pointers are linked." },
                { stage: T(D, after, A, split(A, A), { "m0>l0": "e-done", "m0>l1": "e-act", sib0: "e-done" }), note: "The first key of the new leaf, `30`, is **copied up** into `Int_7`. It also stays in the leaf, because leaves must hold every key." },
                { stage: T(D, after, D, split(D, D), { "m0>l0": "e-done", "m0>l1": "e-done", sib0: "e-done" }), note: "The split is complete and the latches are released." },
                { stage: T(D, after, D, split(I, D), { "r>0": "e-act", "m0>l1": "e-act" }), note: "A search for `30` goes root, `Int_7`, then right of separator `30`, and finds it. A range scan continues along the leaf links." },
                { stage: rowHTML("Two kinds of split", [{ t: "leaf split: separator is copied up", c: "is-done" }, { t: "internal split: separator is moved up", c: "is-done" }]), note: "<b>Conclusion.</b> A leaf split copies the separator up, and safe-node latch crabbing frees upper levels early, so other writers are not stuck at the root." },
            ]);
        },
    };

    VIZ["q19-bplustree-leaf-split"] = {
        title: "Pessimistic Latch Crabbing: Safe Internal Node vs All-Full Path",
        legend: [["lg-done", "released early"], ["lg-act", "X-latch held"]],
        options: [
            { value: "safe", label: "Case A: Internal Node Has Room (2 < 4) -> Root Freed" },
            { value: "full", label: "Case B: Every Node Full (4 == 4) -> Full Path Held" },
        ],
        build(opt = "safe") {
            const H = ["Node", "Keys (max 4)", "X latch"];
            const T = (keys, latch, held) => {
                const names = ["root", "internal_7", "leaf_42"];
                const marks = {};
                latch.forEach((l, i) => { marks[i] = l === "held" ? "is-act" : l === "released" ? "is-done" : ""; });
                return stackHTML(tableHTML(H, names.map((n, i) => [n, keys[i], latch[i]]), marks), rowHTML("Latches held", [{ t: held, c: "is-act" }]));
            };
            const H_ = "held", R = "released", N = "-";
            if (opt === "full") {
                const k = ["4/4", "4/4", "4/4"], all = "root, internal_7, leaf_42";
                return framesFrom([
                    { stage: T(k, [N, N, N], "none"), note: "Scene: an insert walks a 3-level tree in which every node on the path is full (`4/4`)." },
                    { stage: T(k, [H_, N, N], "root"), note: "`X` latch the `root`." },
                    { stage: T(k, [H_, H_, N], "root, internal_7"), note: "`X` latch `internal_7`. It is full, so a split from below could overflow it and reach the root. The root latch must stay." },
                    { stage: T(k, [H_, H_, H_], all), note: "`X` latch `leaf_42`. It is full too, so nothing can be released: all three latches are held." },
                    { stage: T(["4/4", "4/4", "split"], [H_, H_, H_], all), note: "The leaf splits and sends a separator up to `internal_7`, which already has `4` keys." },
                    { stage: T(["4/4", "split", "split"], [H_, H_, H_], all), note: "`internal_7` would have `5` keys, so it splits and **moves** its middle key up to the root." },
                    { stage: T(["split", "split", "split"], [H_, H_, H_], all), note: "The root is full as well. It splits, and a new root is created above it: the tree grows from `3` to `4` levels." },
                    { stage: T(["done", "done", "done"], [R, R, R], "none"), note: "Only now are the latches released. Other writers waited at the root for the whole chain of splits." },
                    { stage: rowHTML("Latches held at the leaf", [{ t: "['root', 'internal_7', 'leaf_42']", c: "is-act" }]), note: "<b>Conclusion.</b> The whole path stays latched only when every node on it is full, which is rare." },
                ]);
            }
            const k = ["4/4", "2/4", "4/4"];
            return framesFrom([
                { stage: T(k, [N, N, N], "none"), note: "Scene: an insert walks `root` (`4/4`), `internal_7` (`2/4`) and `leaf_42` (`4/4`). A node is **safe** if it has room, so a split cannot pass above it." },
                { stage: T(k, [H_, N, N], "root"), note: "`X` latch the `root`. It is full, but there is nothing above it to release." },
                { stage: T(k, [H_, H_, N], "root, internal_7"), note: "`X` latch the child `internal_7` while the root is still held." },
                { stage: T(k, [R, H_, N], "internal_7"), note: "`2 < 4`: `internal_7` is safe. Any split below stops here, so the `root` latch is released immediately." },
                { stage: T(k, [R, H_, H_], "internal_7, leaf_42"), note: "`X` latch `leaf_42`. It is full (`4/4`), not safe, so `internal_7` must stay latched." },
                { stage: T(["4/4", "2/4", "split"], [R, H_, H_], "internal_7, leaf_42"), note: "The leaf splits into two leaves. The separator has to be written into the parent." },
                { stage: T(["4/4", "3/4", "split"], [R, H_, H_], "internal_7, leaf_42"), note: "`internal_7` takes the separator and goes to `3/4`. The root is never touched." },
                { stage: T(["4/4", "3/4", "done"], [R, R, R], "none"), note: "The insert is finished and the last latches are released." },
                { stage: rowHTML("Latches held at the leaf", [{ t: "['internal_7', 'leaf_42']", c: "is-done" }, { t: "root stayed open to others", c: "is-done" }]), note: "<b>Conclusion.</b> As soon as a child is safe, release every latch above it. Holding the root for the whole insert would let only one writer in at a time." },
            ]);
        },
    };

    VIZ["t20-lsm-memtable-compaction"] = {
        title: "LSM-Tree Write/Read Pipeline: MemTable, Tombstones, Bloom Filters & Leveled SSTables",
        legend: [["lg-act", "active write / probe"], ["lg-done", "hit / compacted"], ["lg-cmp", "tombstone / skipped"]],
        build() {
            const S = (wal, mem, l0, l1) => panesHTML([{ title: "WAL (disk)", items: wal }, { title: "MemTable (RAM)", items: mem }, { title: "L0 SSTables", items: l0 }, { title: "L1 SSTables", items: l1 }]);
            const act = (text) => ({ text, cls: "is-act" }), done = (text) => ({ text, cls: "is-done" }), cmp = (text) => ({ text, cls: "is-cmp" });
            const old = ["u1='v1'", "u2='v1'", "u3='v1'"], sst9 = ["#9: u1=TOMBSTONE"];
            return framesFrom([
                { stage: S([], [], [], old), note: "Scene: older data already sits sorted on disk in `L1`. SSTable files are never edited in place." },
                { stage: S([act("DEL u1")], [], [], old), note: "`DELETE u1` is first appended to the **Write-Ahead Log**, so it survives a crash." },
                { stage: S(["DEL u1"], [cmp("u1=TOMBSTONE")], [], old), note: "Then a marker called a **tombstone** goes into the sorted in-memory MemTable. The old `u1='v1'` on disk is not touched." },
                { stage: S([], [], [cmp("#9: u1=TOMBSTONE")], old), note: "When the MemTable is full (shown here with one entry) it is frozen and written to `L0` as immutable SSTable `#9`, with a Bloom filter. Its log part can be dropped." },
                { stage: S([act("PUT u2='v3'")], [act("u2='v3'")], sst9, old), note: "`PUT u2='v3'` goes the same way: log, then a fresh MemTable. All writes are sequential appends." },
                { stage: S(["PUT u2='v3'"], ["u2='v3' (miss u3)"], [cmp("#9: Bloom(u3)=NO, skip")], [done("u3='v1' HIT")]), note: "`GET u3` searches newest to oldest. The Bloom filter of `#9` says `u3` is surely absent, so no disk read there; `L1` returns `'v1'`." },
                { stage: S(["PUT u2='v3'"], ["u2='v3' (miss u1)"], [cmp("#9: u1=TOMBSTONE, stop")], old), note: "`GET u1` finds the tombstone in `L0` and stops: the answer is **not found**. The older `'v1'` in `L1` is never read." },
                { stage: S(["PUT u2='v3'"], ["u2='v3'"], [act("#9 being merged")], [act("u1, u2, u3 being merged")]), note: "In the background, **compaction** merge-sorts SSTable `#9` with `L1` into a new `L1` file." },
                { stage: S(["PUT u2='v3'"], ["u2='v3'"], [], [done("u2='v1'"), done("u3='v1'")]), note: "`L1` is the bottom level here, so both the tombstone and the old `u1='v1'` can be dropped. `u2='v3'` in RAM still hides the older `u2='v1'`." },
                { stage: rowHTML("Trade-off", [{ t: "fast sequential writes", c: "is-done" }, { t: "reads may check several files", c: "is-cmp" }, { t: "compaction rewrites data", c: "is-cmp" }]), note: "<b>Conclusion.</b> An LSM-Tree buffers writes in RAM and flushes sorted files. Bloom filters cut wasted reads, and compaction removes old versions and tombstones." },
            ]);
        },
    };

    VIZ["q20-lsm-read-tombstone"] = {
        title: "LSM Point Read on Deleted Key 'u1': Zombie Data Bug vs Tombstone Short-Circuit",
        legend: [["lg-act", "probing"], ["lg-out", "zombie value"], ["lg-done", "correct answer"]],
        options: [
            { value: "short", label: "Optimal: Newest-First Short-Circuit on Tombstone" },
            { value: "zombie", label: "Baseline: Skipping Tombstone Continues to L1 (Zombie Bug)" },
        ],
        build(opt = "short") {
            const S = (mem, l0, l1, label, items) => stackHTML(panesHTML([{ title: "MemTable (newest)", items: [mem] }, { title: "L0 (newer)", items: [l0] }, { title: "L1 (older)", items: [l1] }]), rowHTML(label, items));
            const m = "u2='v3'", l0 = "u1=TOMBSTONE", l1 = "u1='old_v1', u2='v1', u3='v1'";
            const act = (text) => ({ text, cls: "is-act" }), done = (text) => ({ text, cls: "is-done" }), out = (text) => ({ text, cls: "is-out" });
            if (opt === "zombie") {
                const code = (mark) => codeHTML(["for layer in [memtable, *sstables_newest_first]:", "    val = layer.get(key)", "    if val is not None and val != TOMBSTONE:", "        return val", "return None"], mark);
                return framesFrom([
                    { stage: S(m, l0, l1, "Request", [{ t: "GET u1", c: "is-act" }]), note: "Scene: `u1` was deleted (tombstone in `L0`), but its old value is still in `L1` because no compaction has run." },
                    { stage: code({ 2: "is-act" }), note: "The buggy reader returns only a value that exists **and** is not a tombstone. Everything else means: keep looking." },
                    { stage: S(act("miss u1"), l0, l1, "Result so far", [{ t: "not found yet" }]), note: "The MemTable has no `u1`: `val` is `None`, so the loop goes on. This part is right." },
                    { stage: S(m, act("u1=TOMBSTONE"), l1, "Result so far", [{ t: "tombstone read and ignored", c: "is-cmp" }]), note: "`L0` answers with the tombstone, which means **deleted**. The condition is false, so the loop treats it like a miss." },
                    { stage: S(m, l0, act("u1='old_v1'"), "Result so far", [{ t: "searching older data", c: "is-cmp" }]), note: "The search continues into older data, where the deleted value still lies." },
                    { stage: S(m, l0, out("u1='old_v1'"), "Returned", [{ t: "'old_v1'", c: "is-cmp" }]), note: "`GET u1` returns `'old_v1'`. Deleted data has come back: a **zombie** value." },
                    { stage: listHTML("Same trap in compaction", [{ text: "drop tombstone too early", cls: "is-out" }, { text: "older copy below shows again", cls: "is-out" }]), note: "Compaction causes the same bug if it throws away a tombstone while an older copy still exists in a lower level." },
                    { stage: code({ 2: "is-cmp", 3: "is-cmp" }), note: "<b>Conclusion.</b> A tombstone is an answer, not a miss. Skipping or discarding it too early brings deleted keys back to life." },
                ]);
            }
            return framesFrom([
                { stage: S(m, l0, l1, "Request", [{ t: "GET u1", c: "is-act" }]), note: "Scene: `u1` once had the value `'old_v1'` (now in `L1`) and was deleted later (tombstone in `L0`)." },
                { stage: S(act("miss u1"), l0, l1, "1. MemTable", [{ t: "no u1, go older" }]), note: "The search always starts with the newest layer. The MemTable has no `u1`." },
                { stage: S(m, act("Bloom(u1)=maybe"), l1, "2. L0", [{ t: "read the block", c: "is-act" }]), note: "The Bloom filter of the `L0` file says `u1` may be there, so its block is read." },
                { stage: S(m, done("u1=TOMBSTONE"), l1, "2. L0", [{ t: "key found", c: "is-done" }]), note: "The block holds `u1` with a **tombstone**. This is the newest fact about `u1`." },
                { stage: S(m, done("u1=TOMBSTONE"), l1, "Returned", [{ t: "None", c: "is-done" }]), note: "The reader stops and returns `None`. `L1` is never read, which also saves a disk read." },
                { stage: S(done("u2='v3' HIT"), l0, l1, "GET u2", [{ t: "'v3'", c: "is-done" }]), note: "The same rule for a live value: `GET u2` stops in the MemTable with `'v3'` and never sees the old `'v1'`." },
                { stage: S(act("miss u3"), "no u3", done("u3='v1' HIT"), "GET u3", [{ t: "'v1'", c: "is-done" }]), note: "`GET u3` misses the two newer layers, so it does go down to `L1` and returns `'v1'`." },
                { stage: rowHTML("Later compaction", [{ t: "merge L0 into bottom level", c: "is-done" }, { t: "drop tombstone and old_v1 together", c: "is-done" }]), note: "A tombstone may be removed only when no older copy can remain below it, here when it merges into the bottom level." },
                { stage: rowHTML("Read rule", [{ t: "newest first", c: "is-done" }, { t: "first match wins, value or tombstone", c: "is-done" }]), note: "<b>Conclusion.</b> The first hit in the newest layer ends the lookup, whether it is a value or a tombstone." },
            ]);
        },
    };

    VIZ["t21-gin-and-brin-indexes"] = {
        title: "GIN Inverted Posting-List Intersection & BRIN Block-Range Min/Max Pruning",
        legend: [["lg-done", "matched / scanned"], ["lg-out", "pruned / passed"], ["lg-act", "comparing"]],
        options: [
            { value: "gin", label: "GIN Inverted Index: Token Posting-List Intersection" },
            { value: "brin", label: "BRIN Index: Tiny Min/Max Block-Range Pruning" },
        ],
        build(opt = "gin") {
            if (opt === "brin") {
                const H = ["Page range", "min ts", "max ts", "Decision"];
                const R = [["P0..99", "1", "100"], ["P100..199", "101", "200"], ["P200..299", "201", "300"], ["P300..399", "301", "400"]];
                const dec = ["skip: 100 < 220", "skip: 200 < 220", "read: overlaps 220..260", "skip: 301 > 260"];
                const T = (n) => tableHTML(H, R.map((r, i) => [...r, i < n ? dec[i] : ""]), Object.fromEntries(R.map((_, i) => [i, i < n ? (i === 2 ? "is-done" : "is-out") : ""])));
                return framesFrom([
                    { stage: rowHTML("Log table", [{ t: "400 pages" }, { t: "rows appended in time order" }]), note: "Scene: a log table where new rows always go at the end, so timestamps rise with the page number." },
                    { stage: T(0), note: "A **BRIN** index keeps just one `(min, max)` pair per block of pages, here `4` entries for `400` pages. It has no entry per row." },
                    { stage: stackHTML(T(0), rowHTML("Query", [{ t: "ts BETWEEN 220 AND 260", c: "is-act" }])), note: "Query: `WHERE ts BETWEEN 220 AND 260`. Each range is tested against these two limits." },
                    { stage: T(1), note: "`P0..99` ends at `100`, below `220`. It cannot contain a match, so its `100` pages are skipped." },
                    { stage: T(2), note: "`P100..199` ends at `200`, still below `220`: skipped." },
                    { stage: T(3), note: "`P200..299` covers `201..300`, which overlaps the query. These pages must be read." },
                    { stage: T(4), note: "`P300..399` starts at `301`, above `260`: skipped." },
                    { stage: rowHTML("Read P200..299", [{ t: "100 pages read", c: "is-done" }, { t: "recheck each row against 220..260", c: "is-act" }]), note: "The index only says where matches **may** be. The `100` pages are read and every row is checked again. `75%` of the table was never touched." },
                    { stage: listHTML("If rows were shuffled", [{ text: "every range is about 1..400", cls: "is-out" }, { text: "nothing can be skipped", cls: "is-out" }]), note: "BRIN depends on order on disk. With shuffled timestamps every range looks the same and the index is useless." },
                    { stage: rowHTML("10 million log rows", [{ t: "BRIN 32 KB", c: "is-done" }, { t: "B+Tree 214 MB" }]), note: "<b>Conclusion.</b> BRIN is a tiny index that skips whole page ranges. Use it for large append-only tables whose column follows the physical order." },
                ]);
            }
            const a = [2, 7, 14, 29, 42], b = [7, 19, 29, 88];
            const list = (values, ptr, hits) => stripHTML(values.map(String), Object.fromEntries(values.map((v, i) => [i, hits.includes(v) ? "is-done" : i === ptr ? "is-active" : i < ptr ? "is-out" : ""])), ptr < values.length ? { [ptr]: "ptr" } : {});
            const S = (i, j, hits) => stackHTML(rowHTML("wal", list(a, i, hits)), rowHTML("recovery", list(b, j, hits)), rowHTML("Matches", hits.length ? hits.map((h) => ({ t: `TID ${h}`, c: "is-done" })) : [{ t: "none yet" }]));
            return framesFrom([
                { stage: panesHTML([{ title: "'wal' is in rows", items: ["2, 7, 14, 29, 42"] }, { title: "'recovery' is in rows", items: ["7, 19, 29, 88"] }]), note: "Scene: a **GIN** index splits each document into words and keeps, for every word, a sorted list of the row ids (TIDs) that contain it." },
                { stage: stackHTML(rowHTML("wal", stripHTML(a.map(String))), rowHTML("recovery", stripHTML(b.map(String))), rowHTML("Query", [{ t: "wal AND recovery", c: "is-act" }])), note: "Query `wal AND recovery`: fetch the two lists and put a pointer at the start of each." },
                { stage: S(0, 0, []), note: "Compare `2` and `7`. `2` is smaller and cannot appear later in the other sorted list, so only the `wal` pointer moves." },
                { stage: S(1, 0, [7]), note: "Now `7 = 7`: row `7` contains both words. Record it and move both pointers." },
                { stage: S(2, 1, [7]), note: "Compare `14` and `19`. `14` is smaller, so the `wal` pointer moves." },
                { stage: S(3, 1, [7]), note: "Compare `29` and `19`. This time `19` is smaller, so the `recovery` pointer moves." },
                { stage: S(3, 2, [7, 29]), note: "`29 = 29`: a second match. Record it and move both pointers." },
                { stage: S(4, 3, [7, 29]), note: "Compare `42` and `88`. `42` is smaller, its pointer moves, and the `wal` list is used up. The merge stops after `6` comparisons." },
                { stage: rowHTML("Fetch rows", [{ t: "TID 7", c: "is-done" }, { t: "TID 29", c: "is-done" }]), note: "Only rows `7` and `29` are read from the table. No other document was opened." },
                { stage: rowHTML("Cost", [{ t: "reads: fast list intersection", c: "is-done" }, { t: "writes: one insert touches many lists", c: "is-cmp" }]), note: "<b>Conclusion.</b> GIN answers multi-word and `JSONB @>` queries by merging sorted posting lists. Inserts cost more, so PostgreSQL can buffer them in a pending list." },
            ]);
        },
    };

    VIZ["q21-gin-posting-intersection"] = {
        title: "Two-Pointer GIN Posting Intersection: [2, 7, 14, 29, 42] ∩ [7, 19, 29, 88]",
        legend: [["lg-act", "active pointers"], ["lg-done", "intersection hit"], ["lg-out", "advanced past"]],
        options: [
            { value: "twoptr", label: "Optimal: O(|A| + |B|) Sorted Posting-List Merge" },
            { value: "scan", label: "Baseline: O(N) Full Collection Document Scan" },
        ],
        build(opt = "twoptr") {
            if (opt === "scan") {
                const docs = ["#2: wal", "#7: wal, recovery", "#19: recovery", "#29: wal, recovery"];
                const S = (marks, out) => stackHTML(stripHTML(docs, marks), rowHTML("Result", [{ t: out, c: "is-done" }]));
                return framesFrom([
                    { stage: S({}, "[]"), note: "Scene: find the documents that contain both `wal` and `recovery`. There is no inverted index, so the only way is to open the documents one by one. Here is a sample of four." },
                    { stage: S({ 0: "is-out" }, "[]"), note: "Read document `#2`. It has `wal` but not `recovery`: no match. The read and the word check were wasted." },
                    { stage: S({ 0: "is-out", 1: "is-done" }, "[7]"), note: "Read document `#7`. Both words are there, so `7` goes into the result." },
                    { stage: S({ 0: "is-out", 1: "is-done", 2: "is-out" }, "[7]"), note: "Read document `#19`. It has `recovery` only: no match." },
                    { stage: S({ 0: "is-out", 1: "is-done", 2: "is-out", 3: "is-done" }, "[7, 29]"), note: "Read document `#29`. Both words match. The sample answer is `[7, 29]`." },
                    { stage: listHTML("The same scan on 1,000,000 documents", [{ text: "documents read: 1,000,000", cls: "is-cmp" }, { text: "cost grows with the table, not with the number of matches", cls: "is-cmp" }]), note: "The cost is `O(N)`. Even if only 4 documents contain `recovery`, the database still reads all `1,000,000` of them." },
                    { stage: listHTML("A text match is not a word match", [{ text: "LIKE '%wal%' matches 'wal log'", cls: "is-done" }, { text: "LIKE '%wal%' also matches 'firewall' (wrong)", cls: "is-cmp" }]), note: "Edge case: a raw substring search ignores word boundaries. `LIKE '%wal%'` also returns a document about a `firewall`." },
                    { stage: panesHTML([{ title: "GIN posting lists", items: [{ text: "wal -> [2, 7, 14, 29, 42]", cls: "is-act" }, { text: "recovery -> [7, 19, 29, 88]", cls: "is-act" }] }]), note: "<b>Conclusion.</b> A full scan opens every document for every search. A GIN index stores, for each word, the sorted list of matching rows, so the query only touches those two lists." },
                ]);
            }
            const A = [2, 7, 14, 29, 42], B = [7, 19, 29, 88];
            const S = (am, at, bm, bt, out) => stackHTML(
                rowHTML("query", [{ t: "wal AND recovery" }]),
                rowHTML("A: wal", cellsHTML(A, am, at)),
                rowHTML("B: recovery", cellsHTML(B, bm, bt)),
                rowHTML("Output", [{ t: out, c: out === "[]" ? "is-ghost" : "is-done" }]));
            return framesFrom([
                { stage: S({ 0: "is-active" }, { 0: "i=0" }, { 0: "is-active" }, { 0: "j=0" }, "[]"), note: "Scene: two sorted posting lists. Pointer `i` walks list `A` (`wal`) and pointer `j` walks list `B` (`recovery`). A row id must be in both lists." },
                { stage: S({ 0: "is-out", 1: "is-active" }, { 1: "i=1" }, { 0: "is-active" }, { 0: "j=0" }, "[]"), note: "Comparison 1: `A[0]=2 < B[0]=7`. Because `B` is sorted, `2` cannot appear later in `B`. Advance `i`." },
                { stage: S({ 0: "is-out", 1: "is-done" }, { 1: "HIT" }, { 0: "is-done" }, { 0: "HIT" }, "[7]"), note: "Comparison 2: `A[1]=7 == B[0]=7`. Emit `7`. Both pointers will move." },
                { stage: S({ 0: "is-out", 1: "is-done", 2: "is-active" }, { 2: "i=2" }, { 0: "is-done", 1: "is-active" }, { 1: "j=1" }, "[7]"), note: "Comparison 3: `A[2]=14 < B[1]=19`. `14` is not in `B`. Advance `i`." },
                { stage: S({ 0: "is-out", 1: "is-done", 2: "is-out", 3: "is-active" }, { 3: "i=3" }, { 0: "is-done", 1: "is-active" }, { 1: "j=1" }, "[7]"), note: "Comparison 4: `A[3]=29 > B[1]=19`. Now `B` has the smaller value, so advance `j`." },
                { stage: S({ 0: "is-out", 1: "is-done", 2: "is-out", 3: "is-done" }, { 3: "HIT" }, { 0: "is-done", 1: "is-out", 2: "is-done" }, { 2: "HIT" }, "[7, 29]"), note: "Comparison 5: `A[3]=29 == B[2]=29`. Emit `29` and move both pointers." },
                { stage: S({ 0: "is-out", 1: "is-done", 2: "is-out", 3: "is-done", 4: "is-active" }, { 4: "i=4" }, { 0: "is-done", 1: "is-out", 2: "is-done", 3: "is-active" }, { 3: "j=3" }, "[7, 29]"), note: "Comparison 6: `A[4]=42 < B[3]=88`. Advance `i`." },
                { stage: S({ 0: "is-out", 1: "is-done", 2: "is-out", 3: "is-done", 4: "is-out" }, {}, { 0: "is-done", 1: "is-out", 2: "is-done", 3: "is-active" }, { 3: "j=3" }, "[7, 29]"), note: "`i = 5` is past the end of `A`. The loop stops: `88` cannot match anything that is left." },
                { stage: listHTML("Cost", [{ text: "6 integer comparisons", cls: "is-done" }, { text: "0 documents read during the intersection", cls: "is-done" }, { text: "then fetch only rows 7 and 29", cls: "is-done" }]), note: "<b>Conclusion.</b> Sorted posting lists intersect in `O(|A| + |B|)` integer comparisons. Only the matching rows are fetched from the table." },
            ]);
        },
    };

    VIZ["t22-columnar-dictionary-rle"] = {
        title: "Columnar Execution: Dictionary + Run-Length Encoding (RLE) Without Decompression",
        legend: [["lg-act", "dictionary lookup"], ["lg-done", "direct RLE run sum"], ["lg-out", "skipped non-matching run"]],
        build() {
            const dict = ["'DE' -> code 0", "'US' -> code 1", "'IN' -> code 2"];
            const runs = ["(0, 400)", "(1, 1200)", "(2, 300)", "(1, 800)"];
            const S = (marks, total) => stackHTML(rowHTML("RLE runs (code, length)", stripHTML(runs, marks)), rowHTML("total", [{ t: total, c: "is-done" }]));
            return framesFrom([
                { stage: tableHTML(["row range", "country"], [["1 .. 400", "DE"], ["401 .. 1600", "US"], ["1601 .. 1900", "IN"], ["1901 .. 2700", "US"]]), note: "Scene: one column chunk, `country`, with `2,700` rows. A column store keeps these values together, and equal values often sit next to each other." },
                { stage: panesHTML([{ title: "Chunk dictionary", items: dict.map((text) => ({ text, cls: "is-act" })) }]), note: "**Dictionary encoding:** each distinct string is stored once and gets a small integer code. Every row now holds `0`, `1` or `2` instead of text." },
                { stage: panesHTML([{ title: "Chunk dictionary", items: dict }, { title: "RLE stream", items: runs.map((text) => ({ text, cls: "is-act" })) }]), note: "**Run-length encoding:** `400` zeros in a row become one pair `(0, 400)`. The whole chunk is now `4` pairs: `400 + 1200 + 300 + 800 = 2700` rows." },
                { stage: panesHTML([{ title: "Chunk dictionary", items: [dict[0], { text: dict[1], cls: "is-act" }, dict[2]] }, { title: "Query", items: ["SELECT count(*) WHERE country = 'US'", { text: "rewritten to: code = 1", cls: "is-act" }] }]), note: "Query: count the `US` rows. The engine looks up `'US'` once in the dictionary and gets `code 1`. From here on it compares integers only." },
                { stage: S({ 0: "is-out" }, "0"), note: "Run `(0, 400)`: code `0` is not `1`. All `400` rows are skipped with one check." },
                { stage: S({ 0: "is-out", 1: "is-done" }, "0 + 1200 = 1200"), note: "Run `(1, 1200)`: the code matches. Add the run length, `1200`, in one step. No row is expanded." },
                { stage: S({ 0: "is-out", 1: "is-done", 2: "is-out" }, "1200"), note: "Run `(2, 300)`: code `2` is not `1`. Skip `300` rows." },
                { stage: S({ 0: "is-out", 1: "is-done", 2: "is-out", 3: "is-done" }, "1200 + 800 = 2000"), note: "Run `(1, 800)`: match again. The total is `2000`. Four integer checks answered a question about `2,700` rows." },
                { stage: listHTML("Edge case: WHERE country = 'FR'", [{ text: "'FR' is not in the dictionary", cls: "is-cmp" }, { text: "count = 0, the runs are never read", cls: "is-done" }]), note: "A value that is missing from the chunk dictionary cannot be in the chunk. The engine returns `0` without reading the RLE stream at all." },
                { stage: listHTML("Why this works", [{ text: "dictionary: compare integers, not strings", cls: "is-done" }, { text: "RLE: one check per run, not per row", cls: "is-done" }, { text: "no decompression needed", cls: "is-done" }]), note: "<b>Conclusion.</b> Columnar engines filter and count directly on the encoded data. The better the data is sorted, the longer the runs and the less work there is." },
            ]);
        },
    };

    VIZ["q22-rle-direct-query"] = {
        title: "Counting 'US' Across 2,700 Rows: Eager Decompression vs Direct RLE Summation",
        legend: [["lg-out", "2,700 string allocs"], ["lg-done", "4 run checks"]],
        options: [
            { value: "rle", label: "Optimal: O(R) Direct Dictionary + RLE Run Sum" },
            { value: "eager", label: "Baseline: O(N) Eager String Decompression" },
        ],
        build(opt = "rle") {
            const runs = ["(0, 400)", "(1, 1200)", "(2, 300)", "(1, 800)"];
            const dict = "{ DE: 0, US: 1, IN: 2 }";
            if (opt === "eager") {
                const names = ["DE x400", "US x1200", "IN x300", "US x800"];
                const S = (n, len, mark) => stackHTML(
                    rowHTML("RLE runs", stripHTML(runs, Object.fromEntries(runs.map((_, i) => [i, i < n ? "is-cmp" : ""])))),
                    rowHTML("expanded strings", stripHTML(names.map((v, i) => (i < n ? v : "")), {})),
                    rowHTML("in memory", [{ t: len, c: mark }]));
                return framesFrom([
                    { stage: S(0, "0 strings", "is-ghost"), note: "Scene: the baseline turns the runs back into one string per row, and only then applies `country = 'US'`." },
                    { stage: S(1, "400 strings", "is-cmp"), note: "Run `(0, 400)` is expanded into `400` copies of `'DE'`. None of them will be counted, but they are all built first." },
                    { stage: S(2, "1,600 strings", "is-cmp"), note: "Run `(1, 1200)` adds `1200` copies of `'US'`: `1,600` strings so far." },
                    { stage: S(3, "1,900 strings", "is-cmp"), note: "Run `(2, 300)` adds `300` copies of `'IN'`: more rows that will be thrown away." },
                    { stage: S(4, "2,700 strings", "is-cmp"), note: "Run `(1, 800)` completes the array: `2,700` strings. The compression advantage is gone." },
                    { stage: listHTML("Filter pass over the array", [{ text: "2,700 string comparisons with 'US'", cls: "is-cmp" }, { text: "matches: 1200 + 800 = 2000", cls: "is-done" }]), note: "Now the engine compares all `2,700` strings with `'US'`, character by character, and finds `2000` matches." },
                    { stage: barsHTML([2700, 4], { 0: "is-out", 1: "is-done" }), note: "`2,700` items handled here against `4` run checks on the encoded data: `675x` more loop steps, plus the memory for the strings." },
                    { stage: listHTML("Result", [{ text: "count = 2000 (correct)", cls: "is-done" }, { text: "cost: O(N) rows, not O(R) runs", cls: "is-cmp" }]), note: "<b>Conclusion.</b> Decompressing before filtering gives the right answer but throws away the main benefit of columnar encoding." },
                ]);
            }
            const S = (marks, total) => stackHTML(rowHTML("RLE runs", stripHTML(runs, marks)), rowHTML("total", [{ t: total, c: "is-done" }]));
            return framesFrom([
                { stage: stackHTML(rowHTML("dictionary", [{ t: dict }]), rowHTML("RLE runs", stripHTML(runs))), note: "Scene: `2,700` rows are stored as a dictionary and `4` runs of `(code, length)`. The query is `count(*) WHERE country = 'US'`." },
                { stage: stackHTML(rowHTML("dictionary", [{ t: "dict['US'] = 1", c: "is-act" }]), rowHTML("RLE runs", stripHTML(runs))), note: "Look up `'US'` once: it is `code 1`. The filter is now the integer test `code == 1`." },
                { stage: S({ 0: "is-out" }, "0"), note: "Run 0: `code 0 != 1`. Skip `400` rows with one check." },
                { stage: S({ 0: "is-out", 1: "is-done" }, "1200"), note: "Run 1: `code 1` matches. `total = 0 + 1200`." },
                { stage: S({ 0: "is-out", 1: "is-done", 2: "is-out" }, "1200"), note: "Run 2: `code 2 != 1`. Skip `300` rows. The total stays `1200`." },
                { stage: S({ 0: "is-out", 1: "is-done", 2: "is-out", 3: "is-done" }, "2000"), note: "Run 3: `code 1` matches. `total = 1200 + 800 = 2000`." },
                { stage: listHTML("Edge case: target = 'FR'", [{ text: "'FR' not in dictionary", cls: "is-cmp" }, { text: "return 0 in O(1), no run is read", cls: "is-done" }]), note: "If the target is not in the dictionary, the answer is `0` at once. The run stream is not touched." },
                { stage: barsHTML([2700, 4], { 0: "is-dim", 1: "is-done" }), note: "`4` run checks instead of `2,700` row checks: `675x` less loop work, and no string is ever created." },
                { stage: listHTML("Result", [{ text: "count = 2000", cls: "is-done" }, { text: "1 dictionary lookup + 4 integer checks", cls: "is-done" }]), note: "<b>Conclusion.</b> Push the filter into the dictionary and RLE layer. The work then grows with the number of runs `R`, not with the number of rows `N`." },
            ]);
        },
    };

    VIZ["t23-hnsw-and-hybrid-filter"] = {
        title: "HNSW Multi-Layer Graph Descent & Multi-Tenant Hybrid Filter Trap",
        legend: [["lg-act", "HNSW greedy hop"], ["lg-done", "tenant=42 match"], ["lg-out", "tenant=1 filtered out"]],
        build() {
            const layers = ["Layer 2 (sparse)", "Layer 1 (middle)", "Layer 0 (all)", "Tenant filter"];
            const L = (states, subs, items) => stackHTML(pipelineSVG(layers, states, subs), listHTML("Search state", items));
            const D = "n-done";
            const H = ["Rank", "Doc", "tenant_id", "Similarity"];
            const R = [["1", "Doc 1", "1", "0.99"], ["2", "Doc 2", "1", "0.98"], ["3", "Doc 3", "1", "0.95"], ["4", "Doc 4", "42", "0.91"], ["5", "Doc 5", "42", "0.85"]];
            return framesFrom([
                { stage: L({}, {}, [{ text: "query vector q, tenant_id = 42, LIMIT 2" }]), note: "Scene: find the `2` documents of `tenant 42` whose vectors are closest to the query. Comparing `q` with every vector is exact but too slow for millions of rows." },
                { stage: L({ 0: "n-act" }, { 0: "entry point" }, [{ text: "few nodes, long links", cls: "is-act" }, { text: "jump to the neighbor closest to q", cls: "is-act" }]), note: "HNSW is a graph with layers. The search enters the top layer, which has very few nodes, and makes long greedy jumps toward `q`." },
                { stage: L({ 0: D, 1: "n-act" }, { 1: "shorter hops" }, [{ text: "start from the best node of layer 2", cls: "is-act" }, { text: "no neighbor is closer: go down", cls: "is-cmp" }]), note: "When no neighbor is closer to `q`, the search drops one layer. Layer 1 has more nodes and shorter links, so it narrows the area." },
                { stage: L({ 0: D, 1: D, 2: "n-act" }, { 2: "ef_search beam" }, [{ text: "keep the best ef_search candidates", cls: "is-act" }, { text: "pgvector default: ef_search = 40", cls: "is-act" }]), note: "Layer 0 contains all vectors. Here the search keeps a list of the best `ef_search` candidates and expands them. A larger value means better recall and more time." },
                { stage: tableHTML(H, R, { 0: "is-act", 1: "is-act", 2: "is-act", 3: "is-act", 4: "is-act" }), note: "In this small corpus the search finds five candidates, ranked by similarity. The graph knows nothing about `tenant_id`: the top three belong to `tenant 1`." },
                { stage: tableHTML(H, R, { 0: "is-out", 1: "is-out", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost" }), note: "**The trap:** take the global top `2` first, then apply `WHERE tenant_id = 42`. Both rows are `tenant 1`, so the result is `[]`, although two matching documents exist." },
                { stage: L({ 0: D, 1: D, 2: D, 3: "n-act" }, { 3: "filter first" }, [{ text: "B-tree on tenant_id -> Doc 4, Doc 5", cls: "is-done" }, { text: "exact distance on those rows only", cls: "is-done" }]), note: "Fix 1, for a selective filter: **pre-filter**. A B-tree returns the rows of `tenant 42`, and exact distances over that small set give exact results." },
                { stage: tableHTML(H, R, { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-done", 4: "is-done" }), note: "Fix 2, for a large tenant: **iterative scan** (`hnsw.iterative_scan`). The index keeps producing candidates and filtering them until `2` rows pass." },
                { stage: listHTML("Result: top 2 for tenant 42", [{ text: "Doc 4 (0.91)", cls: "is-done" }, { text: "Doc 5 (0.85)", cls: "is-done" }]), note: "<b>Conclusion.</b> HNSW finds near neighbors by walking from sparse to dense layers. With a `WHERE` filter, filter before or during the search, never only after a fixed top `k`." },
            ]);
        },
    };

    VIZ["q23-hybrid-vector-filter"] = {
        title: "Top-2 Vector Search for Tenant 42: Naive Post-Filter vs Predicate-Aware Search",
        legend: [["lg-out", "0 rows bug!"], ["lg-done", "100% tenant recall"]],
        options: [
            { value: "pre", label: "Optimal: Tenant-Aware Pre-Filter / Iterative Scan" },
            { value: "post", label: "Baseline: Global Top-2 ANN -> Post-Filter WHERE" },
        ],
        build(opt = "pre") {
            const H = ["Doc", "tenant", "score"];
            const R = [["D1", "1", "0.99"], ["D2", "1", "0.98"], ["D3", "1", "0.95"], ["D4", "42", "0.91"], ["D5", "42", "0.85"]];
            const T = (marks, label, value, cls = "is-done") => stackHTML(tableHTML(H, R, marks), rowHTML(label, [{ t: value, c: cls }]));
            if (opt === "post") {
                return framesFrom([
                    { stage: T({}, "want", "top 2 of tenant 42", "is-act"), note: "Scene: five documents. `D1` to `D3` belong to the big `tenant 1`, `D4` and `D5` to `tenant 42`. The query asks for the best `2` of `tenant 42`." },
                    { stage: T({ 0: "is-act", 1: "is-act", 2: "is-act", 3: "is-act", 4: "is-act" }, "step", "rank everything by similarity", "is-act"), note: "The baseline ranks **all** documents, ignoring the tenant. The big tenant holds the three best scores." },
                    { stage: T({ 0: "is-act", 1: "is-act", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost" }, "global top 2", "[D1, D2]", "is-cmp"), note: "It cuts the list at `k = 2` and keeps `[D1, D2]`. `D4` and `D5` are dropped before the `WHERE` clause ever sees them." },
                    { stage: T({ 0: "is-out", 1: "is-act", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost" }, "after WHERE", "[D2] left to check", "is-cmp"), note: "Post-filter: `D1` has `tenant = 1`, not `42`. Discard it." },
                    { stage: T({ 0: "is-out", 1: "is-out", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost" }, "returned", "[] (empty)", "is-cmp"), note: "`D2` is also `tenant 1`. The result is empty, although two documents of `tenant 42` exist." },
                    { stage: listHTML("Try a bigger k", [{ text: "k = 3: still 0 rows for tenant 42", cls: "is-cmp" }, { text: "k = 4: only 1 row (D4)", cls: "is-cmp" }, { text: "k = 5: 2 rows, but that was the whole corpus", cls: "is-cmp" }]), note: "A larger `k` is only a guess. With `k = 3` there are still `0` rows. The more the big tenant dominates, the larger `k` would have to be." },
                    { stage: listHTML("What the caller sees", [{ text: "no error, no warning", cls: "is-cmp" }, { text: "RAG prompt gets an empty context", cls: "is-cmp" }]), note: "This bug is silent. The query succeeds with no rows, and an AI application then answers without any of the tenant's documents." },
                    { stage: T({ 3: "is-done", 4: "is-done" }, "expected", "[D4, D5]"), note: "<b>Conclusion.</b> Never cut a global top `k` and filter afterwards. Apply the tenant condition before or during the ranking." },
                ]);
            }
            return framesFrom([
                { stage: T({}, "want", "top 2 of tenant 42", "is-act"), note: "Scene: five documents, two of them owned by `tenant 42`. The rule: the tenant condition is applied **before** the top `2` is chosen." },
                { stage: T({ 0: "is-out" }, "kept", "[]", "is-act"), note: "`D1`: `tenant = 1`. It is not a candidate, whatever its score." },
                { stage: T({ 0: "is-out", 1: "is-out", 2: "is-out" }, "kept", "[]", "is-act"), note: "`D2` and `D3` are also `tenant 1`. They are left out too." },
                { stage: T({ 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-act" }, "kept", "[D4: 0.91]"), note: "`D4` has `tenant = 42`. It is scored: `0.91`." },
                { stage: T({ 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-act", 4: "is-act" }, "kept", "[D4: 0.91, D5: 0.85]"), note: "`D5` has `tenant = 42` too. It is scored: `0.85`." },
                { stage: T({ 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-done", 4: "is-done" }, "top 2", "1st D4, 2nd D5"), note: "Rank only the surviving rows and take `k = 2`: `D4` then `D5`." },
                { stage: listHTML("Two ways to do this in the database", [{ text: "small tenant: B-tree pre-filter + exact distance", cls: "is-done" }, { text: "large tenant: iterative / filter-aware HNSW scan", cls: "is-done" }]), note: "A small tenant is served by a B-tree and an exact scan. A large tenant uses an iterative HNSW scan that continues until enough rows pass the filter." },
                { stage: T({ 3: "is-done", 4: "is-done" }, "returned IDs", "[4, 5]"), note: "<b>Conclusion.</b> Filtering during candidate generation returns `k` rows of the right tenant whenever they exist." },
            ]);
        },
    };

    /* ======================================================================
       ADVANCED: UNIT 5 — QUERY PROCESSING & OPTIMIZATION (Topics 24–29)
       ====================================================================== */

    VIZ["t24-predicate-pushdown-and-unnesting"] = {
        title: "Relational Algebra Rewrite: Selection (σ) & Projection (π) Pushdown",
        legend: [["lg-out", "5,000,000 B unpushed"], ["lg-done", "2,400 B pushed (2,083x smaller!)"]],
        build() {
            const tree = (top, join, l, r) => {
                const b = (x, y, n) => boxHTML(x, y, 300, 34, n[0], n[1]);
                return svgHTML(720, 226,
                    b(210, 6, top) + arrowHTML(360, 74, 360, 42, "e-idle") + b(210, 76, join) +
                    arrowHTML(180, 176, 310, 112, "e-idle") + arrowHTML(540, 176, 410, 112, "e-idle") +
                    b(30, 178, l) + b(390, 178, r));
            };
            const I = "n-idle", A = "n-act", D = "n-done", C = "n-cmp";
            return framesFrom([
                { stage: tree(["π 2 columns", I], ["⋈ join", I], ["Scan R: 10,000 x 300 B", I], ["Scan S: 10,000 x 200 B", I]), note: "Scene: join `R` and `S` (one match per row), keep only `tier='VIP'` rows of `R` and `cents>5000` rows of `S`, and return two small columns." },
                { stage: tree(["σ filters, then π", I], ["⋈ 10,000 x 500 B", C], ["Scan R: 10,000 x 300 B", I], ["Scan S: 10,000 x 200 B", I]), note: "The plain parse tree joins first. The join produces `10,000 x (300 + 200) = 5,000,000` bytes, and most of them are thrown away right after." },
                { stage: tree(["π 2 columns", I], ["⋈ join", I], ["σ tier='VIP': 200 rows", A], ["Scan S: 10,000 x 200 B", I]), note: "**Selection pushdown:** the condition `tier='VIP'` uses only columns of `R`, so it moves down to the scan of `R`. Only `2%` survive: `200` rows." },
                { stage: tree(["π 2 columns", I], ["⋈ join", I], ["σ tier='VIP': 200 rows", D], ["σ cents>5000: 5,000 rows", A]), note: "The same rule applies to `S`: `cents>5000` moves to its scan and keeps half of the rows, `5,000`." },
                { stage: tree(["π 2 columns", I], ["⋈ join", I], ["π: 200 x 16 B = 3,200 B", A], ["σ cents>5000: 5,000 rows", D]), note: "**Projection pushdown:** above the scan of `R` only `id` and `code` are needed. Each row shrinks from `300 B` to `16 B`." },
                { stage: tree(["π 2 columns", I], ["⋈ join", I], ["π: 200 x 16 B = 3,200 B", D], ["π: 5,000 x 8 B = 40,000 B", A]), note: "`S` rows shrink from `200 B` to `8 B`. The smaller side, `R` with `3,200 B`, is the natural build side of a hash join." },
                { stage: tree(["π 2 columns", D], ["⋈ 100 x 24 B = 2,400 B", D], ["π: 200 x 16 B = 3,200 B", D], ["π: 5,000 x 8 B = 40,000 B", D]), note: "The join now emits `200 x 50% = 100` pairs of `16 + 8` bytes: `2,400` bytes instead of `5,000,000`. The result is the same." },
                { stage: listHTML("Subquery unnesting: WHERE EXISTS (...)", [{ text: "correlated: 5,000 outer x 5,000 inner = 25,000,000 checks", cls: "is-cmp" }, { text: "hash semi-join: 5,000 + 5,000 = 10,000 steps", cls: "is-done" }]), note: "A related rewrite: a correlated `EXISTS` runs the inner query once per outer row. The rewriter turns it into a hash semi-join that reads each table once." },
                { stage: listHTML("Logical rewrites", [{ text: "filter early (fewer rows)", cls: "is-done" }, { text: "drop columns early (narrower rows)", cls: "is-done" }, { text: "unnest subqueries (no repeated scans)", cls: "is-done" }]), note: "<b>Conclusion.</b> Equivalent plans can differ by orders of magnitude in intermediate data. These rewrites happen before the optimizer costs any physical join." },
            ]);
        },
    };

    VIZ["q24-pushdown-rewrite"] = {
        title: "Intermediate Join Memory: Post-Join Filter vs Pushdown Rewrite",
        legend: [["lg-out", "5 MB join buffer"], ["lg-done", "2.4 KB join buffer"]],
        options: [
            { value: "pushed", label: "Optimal: σ + π Pushed Below Join (2,400 B)" },
            { value: "naive", label: "Baseline: Join Full Tables First (5,000,000 B)" },
        ],
        build(opt = "pushed") {
            const S = (r, s, j, jc, jt = "Join output") => stackHTML(rowHTML("from R", [r]), rowHTML("from S", [s]), rowHTML(jt, [{ t: j, c: jc }]));
            if (opt === "naive") {
                const r = { t: "10,000 rows x 300 B = 3,000,000 B", c: "is-act" }, s = { t: "10,000 rows x 200 B = 2,000,000 B", c: "is-act" };
                return framesFrom([
                    { stage: S({ t: "10,000 rows, 300 B wide" }, { t: "10,000 rows, 200 B wide" }, "nothing yet", "is-ghost"), note: "Scene: `R` joins `S` one to one. The query keeps `2%` of `R` and `50%` of the matches, but the baseline plan filters only after the join." },
                    { stage: S(r, { t: "not scanned yet", c: "is-ghost" }, "nothing yet", "is-ghost"), note: "The scan of `R` sends every row with every column upward: `3,000,000` bytes." },
                    { stage: S(r, s, "nothing yet", "is-ghost"), note: "The scan of `S` does the same: `2,000,000` bytes. No row and no column has been removed." },
                    { stage: S(r, s, "10,000 x 500 B = 5,000,000 B", "is-cmp"), note: "The join builds `10,000` wide pairs of `300 + 200 = 500` bytes: `5,000,000` bytes of intermediate data." },
                    { stage: S(r, s, "keep 200 of 10,000 pairs", "is-cmp", "filter R.tier"), note: "Only now is the filter on `R` applied. `9,800` of the pairs just built are discarded." },
                    { stage: S(r, s, "keep 100 of 200 pairs", "is-cmp", "filter S"), note: "The filter on `S` halves the rest. `100` pairs survive: `99%` of the join work was wasted." },
                    { stage: S(r, s, "100 pairs x 24 B = 2,400 B", "is-act", "projection"), note: "The projection finally drops the unused columns. The answer is only `2,400` bytes." },
                    { stage: listHTML("Cost of filtering late", [{ text: "5,000,000 B held to return 2,400 B", cls: "is-cmp" }, { text: "large joins can spill to temp files", cls: "is-cmp" }]), note: "<b>Conclusion.</b> Filters and projections placed above a join make the join carry data that is thrown away a moment later." },
                ]);
            }
            const r0 = { t: "10,000 rows, 300 B wide" }, s0 = { t: "10,000 rows, 200 B wide" };
            const r1 = { t: "σ: 200 rows x 300 B", c: "is-act" }, r2 = { t: "σ + π: 200 x 16 B = 3,200 B", c: "is-done" };
            const s1 = { t: "σ: 5,000 rows x 200 B", c: "is-act" }, s2 = { t: "σ + π: 5,000 x 8 B = 40,000 B", c: "is-done" };
            return framesFrom([
                { stage: S(r0, s0, "nothing yet", "is-ghost"), note: "Scene: the same query. This time each filter and each column list is moved down to the table scan it belongs to." },
                { stage: S(r1, s0, "nothing yet", "is-ghost"), note: "`σ` on `R`: keep `2%`. Only `200` of `10,000` rows leave the scan." },
                { stage: S(r2, s0, "nothing yet", "is-ghost"), note: "`π` on `R`: keep the join key and one output column, `16 B` per row. The `R` input is now `3,200` bytes." },
                { stage: S(r2, s1, "nothing yet", "is-ghost"), note: "`σ` on `S`: keep `50%`, so `5,000` rows leave the scan." },
                { stage: S(r2, s2, "nothing yet", "is-ghost"), note: "`π` on `S`: `8 B` per row instead of `200 B`." },
                { stage: S(r2, s2, "hash table on R: 3,200 B", "is-act"), note: "The hash join builds its table from the small `R` side: `200` entries, about `3,200` bytes. It fits in the CPU cache." },
                { stage: S(r2, s2, "100 pairs x (16 + 8) B = 2,400 B", "is-done"), note: "Probing with `S` finds `200 x 50% = 100` pairs. The join output is `2,400` bytes." },
                { stage: listHTML("Compare", [{ text: "late filter: 5,000,000 B", cls: "is-cmp" }, { text: "pushdown: 2,400 B", cls: "is-done" }, { text: "about 2,083x smaller", cls: "is-done" }]), note: "<b>Conclusion.</b> Pushing `σ` and `π` below the join gives the same rows with about `2,083x` less intermediate data." },
            ]);
        },
    };

    VIZ["t25-visibility-map-and-bitmap-scan"] = {
        title: "Index-Only Scan + Visibility Map (VM) & Bitmap Heap Scan Page Sorting",
        legend: [["lg-done", "0-heap VM hit / seq read"], ["lg-act", "heap check required"]],
        options: [
            { value: "vm", label: "Index-Only Scan + 2-Bit Visibility Map" },
            { value: "bitmap", label: "BitmapAnd + Ascending Sequential Page Sweep" },
        ],
        build(opt = "vm") {
            if (opt === "bitmap") {
                const a = ["(40,2)", "(12,1)", "(40,5)", "(7,3)"], b = ["(40,5)", "(7,3)", "(99,0)", "(40,2)"];
                const S = (am, bm, label, items) => stackHTML(rowHTML("idx_city", stripHTML(a, am)), rowHTML("idx_role", stripHTML(b, bm)), rowHTML(label, items));
                const M = { 0: "is-done", 2: "is-done", 3: "is-done", 1: "is-out" }, N = { 0: "is-done", 1: "is-done", 3: "is-done", 2: "is-out" };
                return framesFrom([
                    { stage: S({}, {}, "need", [{ t: "city = X AND role = Y" }]), note: "Scene: two separate single-column indexes. Each returns row addresses `(page, slot)` in key order, which is not page order." },
                    { stage: listHTML("Plain index scan: fetch in index order", [{ text: "page 40 (slot 2)", cls: "is-act" }, { text: "page 40 (slot 5): same page again", cls: "is-cmp" }, { text: "page 7 (slot 3): jump backwards", cls: "is-cmp" }]), note: "Following the index order visits the heap as `40, 40, 7`: one page twice and then a jump back. With millions of rows this is a storm of random reads." },
                    { stage: S({ 0: "is-active", 1: "is-active", 2: "is-active", 3: "is-active" }, {}, "bitmap A", [{ t: "{(7,3), (12,1), (40,2), (40,5)}", c: "is-act" }]), note: "**Bitmap Index Scan** on `idx_city`: no heap access yet. It only sets one bit per matching row in memory." },
                    { stage: S({}, { 0: "is-active", 1: "is-active", 2: "is-active", 3: "is-active" }, "bitmap B", [{ t: "{(7,3), (40,2), (40,5), (99,0)}", c: "is-act" }]), note: "A second bitmap is built the same way from `idx_role`." },
                    { stage: S(M, N, "A AND B", [{ t: "{(7,3), (40,2), (40,5)}", c: "is-done" }]), note: "**BitmapAnd** keeps the rows that are in both. `(12,1)` and `(99,0)` drop out, so their pages are never read." },
                    { stage: S(M, N, "page order", stripHTML(["page 7: slot 3", "page 40: slots 2, 5"], { 0: "is-active" })), note: "**Bitmap Heap Scan** walks the bitmap in page order. It reads page `7` first and takes slot `3`." },
                    { stage: S(M, N, "page order", stripHTML(["page 7: slot 3", "page 40: slots 2, 5"], { 0: "is-done", 1: "is-done" })), note: "Then it reads page `40` once and takes both slots. Total: `2` page reads, always moving forward." },
                    { stage: listHTML("Edge case: bitmap larger than work_mem", [{ text: "some parts keep 1 bit per page (lossy)", cls: "is-cmp" }, { text: "Recheck Cond tests every row on those pages", cls: "is-act" }]), note: "If the bitmap does not fit in `work_mem`, it remembers only the page for some parts. The rows of those pages are checked again: more CPU, same answer." },
                    { stage: listHTML("Bitmap scan", [{ text: "combines indexes with AND / OR", cls: "is-done" }, { text: "reads each heap page at most once, in order", cls: "is-done" }]), note: "<b>Conclusion.</b> For medium selectivity, a bitmap scan turns random heap hops into one ordered sweep over the matching pages." },
                ]);
            }
            const tids = ["500 -> P10", "300 -> P10", "700 -> P11", "900 -> P12"];
            const S = (marks, vm, out, fetches) => stackHTML(
                rowHTML("index entries", stripHTML(tids, marks)),
                rowHTML("visibility map", stripHTML(["P10 = 1", "P11 = 1", "P12 = 0"], vm)),
                rowHTML("emitted", [{ t: out, c: "is-done" }, { t: `heap fetches: ${fetches}`, c: "is-act" }]));
            return framesFrom([
                { stage: listHTML("Query", [{ text: "SELECT cents FROM sales WHERE tenant = 42", cls: "is-act" }, { text: "covering index: (tenant) INCLUDE (cents)" }]), note: "Scene: the index holds every column the query needs. But index entries do not say whether a row version is visible to this transaction: `xmin` and `xmax` are only in the heap." },
                { stage: S({}, {}, "nothing yet", 0), note: "The index returns four entries for `tenant 42`. The **visibility map** has bits per heap page: `1` means every row on that page is visible to everyone." },
                { stage: S({ 0: "is-done" }, { 0: "is-active" }, "500", 0), note: "Entry `500` points to page `10`. `VM[10] = 1`, so the value is returned straight from the index. The heap page is not read." },
                { stage: S({ 0: "is-done", 1: "is-done" }, { 0: "is-active" }, "500, 300", 0), note: "Entry `300` is also on page `10`: returned at once." },
                { stage: S({ 0: "is-done", 1: "is-done", 2: "is-done" }, { 1: "is-active" }, "500, 300, 700", 0), note: "Entry `700` is on page `11`. `VM[11] = 1`: again no heap read." },
                { stage: S({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-active" }, { 2: "is-cmp" }, "500, 300, 700", 1), note: "Entry `900` is on page `12`. `VM[12] = 0` because of a recent write. The executor must read heap page `12`." },
                { stage: S({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }, { 2: "is-cmp" }, "500, 300, 700, 900", 1), note: "The heap tuple's `xmin` and `xmax` show that this version is visible, so `900` is returned. One heap fetch for four rows." },
                { stage: listHTML("Life of a visibility bit", [{ text: "VACUUM sets it when all rows on the page are visible", cls: "is-done" }, { text: "PostgreSQL 19: ordinary scans can set it too", cls: "is-done" }, { text: "any write to the page clears it", cls: "is-cmp" }]), note: "The next vacuum will set the bit of page `12` again, and the next `UPDATE` on a page will clear that page's bit." },
                { stage: listHTML("Check it in EXPLAIN (ANALYZE)", [{ text: "Index Only Scan, Heap Fetches: low = good", cls: "is-done" }, { text: "Heap Fetches near actual rows = stale map", cls: "is-cmp" }]), note: "<b>Conclusion.</b> An index-only scan skips the heap only for pages marked all-visible. Keep autovacuum active on busy tables." },
            ]);
        },
    };

    VIZ["q25-index-only-vm"] = {
        title: "Index-Only Scan Heap Fetches: Stale Autovacuum vs Fresh Visibility Map",
        legend: [["lg-out", "5 heap fetches"], ["lg-done", "only 2 heap fetches"]],
        options: [
            { value: "fresh", label: "Optimal: Vacuumed VM (Pages 10 & 11 All-Visible)" },
            { value: "stale", label: "Baseline: Unvacuumed VM (All Pages Dirty = 0)" },
        ],
        build(opt = "fresh") {
            const tids = ["(10,1)", "(10,4)", "(11,2)", "(12,0)", "(12,5)"];
            const fresh = opt !== "stale";
            const vmText = fresh ? ["P10 = 1", "P11 = 1", "P12 = 0"] : ["P10 = 0", "P11 = 0", "P12 = 0"];
            const vmBase = fresh ? { 0: "is-done", 1: "is-done", 2: "is-cmp" } : { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp" };
            const page = [0, 0, 1, 2, 2];
            const S = (n) => {
                const marks = {};
                let fetches = 0;
                for (let i = 0; i < n; i++) {
                    const heap = !fresh || page[i] === 2;
                    if (heap) fetches++;
                    marks[i] = heap ? "is-cmp" : "is-done";
                }
                return stackHTML(rowHTML("matching TIDs", stripHTML(tids, marks)), rowHTML("visibility map", stripHTML(vmText, vmBase)), rowHTML("counter", [{ t: `Heap Fetches: ${fetches}`, c: "is-act" }]));
            };
            if (!fresh) {
                return framesFrom([
                    { stage: S(0), note: "Scene: the covering index matches `5` entries on pages `10`, `11` and `12`. Autovacuum has not run, so all three visibility bits are `0`." },
                    { stage: S(1), note: "`(10,1)`: `VM[10] = 0`. The index cannot prove the row is visible, so heap page `10` is read. Fetches: `1`." },
                    { stage: S(2), note: "`(10,4)`: same page, bit still `0`. The tuple is checked in the heap: `2`." },
                    { stage: S(3), note: "`(11,2)`: `VM[11] = 0`. Heap page `11` is read: `3`." },
                    { stage: S(4), note: "`(12,0)`: `VM[12] = 0`. Another heap check: `4`." },
                    { stage: S(5), note: "`(12,5)`: the last entry also goes to the heap. `Heap Fetches: 5` for `5` rows." },
                    { stage: listHTML("EXPLAIN (ANALYZE)", [{ text: "Index Only Scan ... actual rows=5", cls: "is-act" }, { text: "Heap Fetches: 5", cls: "is-cmp" }]), note: "The plan still says `Index Only Scan`, but it does the same heap work as a normal index scan." },
                    { stage: listHTML("Fix", [{ text: "VACUUM the table", cls: "is-done" }, { text: "lower autovacuum_vacuum_scale_factor on this table", cls: "is-done" }]), note: "<b>Conclusion.</b> High `Heap Fetches` means the visibility map is stale. Vacuum the hot table more often." },
                ]);
            }
            return framesFrom([
                { stage: S(0), note: "Scene: the same `5` entries after `VACUUM`. Pages `10` and `11` are all-visible. Page `12` had a fresh write, so its bit is `0`." },
                { stage: S(1), note: "`(10,1)`: `VM[10] = 1`. The row comes straight from the index: no heap read." },
                { stage: S(2), note: "`(10,4)`: same page, same answer. Fetches stay at `0`." },
                { stage: S(3), note: "`(11,2)`: `VM[11] = 1`. Returned from the index too." },
                { stage: S(4), note: "`(12,0)`: `VM[12] = 0`. Now the heap must be read to check `xmin` and `xmax`. Fetches: `1`." },
                { stage: S(5), note: "`(12,5)`: same dirty page, one more tuple check. Fetches: `2`." },
                { stage: listHTML("Stale vs fresh map", [{ text: "stale: Heap Fetches 5", cls: "is-cmp" }, { text: "fresh: Heap Fetches 2 (60% fewer)", cls: "is-done" }]), note: "The vacuum removed `3` of the `5` heap checks. The query and the index did not change." },
                { stage: listHTML("Next vacuum", [{ text: "page 12 becomes all-visible", cls: "is-done" }, { text: "Heap Fetches can drop to 0", cls: "is-done" }]), note: "<b>Conclusion.</b> Each all-visible page saves its heap checks. A recently written page pays until it is vacuumed again." },
            ]);
        },
    };

    VIZ["t26-physical-join-algorithms"] = {
        title: "Physical Join Algorithms: Index Nested Loop vs Hash Join vs Sort-Merge Join",
        legend: [["lg-act", "build / probe / cursor"], ["lg-done", "emitted join match"]],
        options: [
            { value: "hash", label: "Hash Join: O(M + N) Build Small -> Probe Large" },
            { value: "smj", label: "Sort-Merge Join: O(M + N) Zipper Walk on Sorted Streams" },
            { value: "inlj", label: "Index Nested Loop: O(M + m * log N) for Tiny Outer" },
        ],
        build(opt = "hash") {
            const pairs = ["(1,A1,B1)", "(1,A2,B1)", "(1,A1,B2)", "(1,A2,B2)"];
            if (opt === "inlj") {
                const S = (outer, hop, reads) => stackHTML(
                    rowHTML("outer R (15 rows)", stripHTML(["id=42", "id=88", "... 13 more"], outer)),
                    rowHTML("B+Tree on S", stripHTML(["root", "inner", "leaf"], hop)),
                    rowHTML("page reads", [{ t: reads, c: "is-act" }]));
                return framesFrom([
                    { stage: S({}, {}, "0"), note: "Scene: after filtering, the outer table `R` has only `15` rows on `2` pages. The inner table `S` has `50,000` pages and a B+Tree on the join key." },
                    { stage: S({ 0: "is-active" }, {}, "2 (read R)"), note: "Read the `2` pages of `R` and take the first row, `id = 42`." },
                    { stage: S({ 0: "is-active" }, { 0: "is-active" }, "2 + 1"), note: "Probe the index of `S` for `42`. First page: the root." },
                    { stage: S({ 0: "is-active" }, { 0: "is-done", 1: "is-active" }, "2 + 2"), note: "Follow the pointer to the inner page." },
                    { stage: S({ 0: "is-done" }, { 0: "is-done", 1: "is-done", 2: "is-done" }, "2 + 3"), note: "The leaf holds the entry for `42`: a match is emitted after `3` page hops. The rest of `S` is never touched." },
                    { stage: S({ 0: "is-done", 1: "is-active" }, { 0: "is-active" }, "2 + 3 + 3"), note: "Next outer row, `id = 88`: the same walk from the root again, `3` more reads." },
                    { stage: S({ 0: "is-done", 1: "is-done", 2: "is-done" }, {}, "2 + 15 x 3 = 47"), note: "After all `15` outer rows the total is `2 + 15 x 3 = 47` page reads. A hash join would read `2 + 50,000 = 50,002`." },
                    { stage: barsHTML([602500, 52500], { 0: "is-out", 1: "is-done" }), note: "The limit: with `200,000` outer rows on `2,500` pages, this loop costs `602,500` random reads. A hash join costs `52,500`." },
                    { stage: listHTML("Index nested loop", [{ text: "best: few outer rows, indexed inner key", cls: "is-done" }, { text: "bad: many outer rows", cls: "is-cmp" }]), note: "<b>Conclusion.</b> Cost is `M + m x 3`. It is unbeatable when `m` is tiny, because it reads only the pages it needs from the large table." },
                ]);
            }
            if (opt === "smj") {
                const L = ["1:A1", "1:A2", "3:A3"], R = ["1:B1", "1:B2", "2:B3"];
                const S = (lm, lt, rm, rt, out) => stackHTML(
                    rowHTML("join", [{ t: "left.key = right.key" }]),
                    rowHTML("left (sorted)", cellsHTML(L, lm, lt)),
                    rowHTML("right (sorted)", cellsHTML(R, rm, rt)),
                    rowHTML("output", out ? stripHTML(pairs.slice(0, out), {}) : "nothing yet"));
                return framesFrom([
                    { stage: S({}, {}, {}, {}, 0), note: "Scene: both inputs arrive sorted on the join key, for example from B+Tree indexes. One cursor per side moves forward only." },
                    { stage: S({ 0: "is-active" }, { 0: "L" }, { 0: "is-active" }, { 0: "R" }, 0), note: "Compare the two current keys: `1 == 1`. A matching key group starts here." },
                    { stage: S({ 0: "is-cmp", 1: "is-cmp" }, { 0: "group" }, { 0: "is-active" }, { 0: "R" }, 0), note: "Collect every left row with key `1`: `A1` and `A2`. The next left key is `3`, so the group ends." },
                    { stage: S({ 0: "is-cmp", 1: "is-cmp" }, { 0: "group" }, { 0: "is-cmp", 1: "is-cmp" }, { 0: "group" }, 0), note: "Collect the right group too: `B1` and `B2`. The next right key is `2`." },
                    { stage: S({ 0: "is-done", 1: "is-done" }, {}, { 0: "is-done", 1: "is-done" }, {}, 4), note: "Emit every combination of the two groups: `2 x 2 = 4` pairs." },
                    { stage: S({ 0: "is-done", 1: "is-done", 2: "is-active" }, { 2: "L" }, { 0: "is-done", 1: "is-done", 2: "is-active" }, { 2: "R" }, 4), note: "Now the keys are left `3` and right `2`. The right key is smaller and cannot match any later left row." },
                    { stage: S({ 0: "is-done", 1: "is-done", 2: "is-active" }, { 2: "L" }, { 0: "is-done", 1: "is-done", 2: "is-out" }, {}, 4), note: "Advance the right cursor past `B3`. The right input is exhausted, so the join stops." },
                    { stage: listHTML("Bug to avoid: advance both cursors on a match", [{ text: "(1,A1,B1) and (1,A2,B2) only", cls: "is-cmp" }, { text: "(1,A1,B2) and (1,A2,B1) are lost", cls: "is-cmp" }]), note: "With duplicate keys, `i += 1; j += 1` after one match returns only `2` of the `4` pairs. The whole group must be crossed." },
                    { stage: listHTML("Sort-merge join", [{ text: "O(M + N) when inputs are already sorted", cls: "is-done" }, { text: "output stays sorted on the key", cls: "is-done" }]), note: "<b>Conclusion.</b> Sort-merge join walks two sorted streams once. It is attractive when the order already exists or is needed later." },
                ]);
            }
            const S = (buckets, probe, out) => stackHTML(
                panesHTML([{ title: "Hash table on R (RAM)", items: buckets, empty: "empty" }, { title: "Probe row from S", items: probe, empty: "none yet" }]),
                rowHTML("output", out ? stripHTML(pairs.slice(0, out), {}) : "nothing yet"));
            const full = ["h(1) -> A1, A2", "h(3) -> A3"];
            const hit = [{ text: "h(1) -> A1, A2", cls: "is-done" }, "h(3) -> A3"];
            return framesFrom([
                { stage: S([], [], 0), note: "Scene: equi-join of a smaller table `R` (`2,500` pages) with a larger table `S` (`50,000` pages). No index is needed." },
                { stage: S([{ text: "h(1) -> A1", cls: "is-act" }], [], 0), note: "**Build phase:** read `R` and hash each row on the join key. `(1, A1)` goes into the bucket for key `1`." },
                { stage: S([{ text: "h(1) -> A1, A2", cls: "is-act" }], [], 0), note: "`(1, A2)` has the same key, so it joins the same bucket." },
                { stage: S([full[0], { text: full[1], cls: "is-act" }], [], 0), note: "`(3, A3)` opens a second bucket. All of `R` is now in memory." },
                { stage: S(hit, [{ text: "(1, B1)", cls: "is-act" }], 2), note: "**Probe phase:** stream `S`. `(1, B1)` hashes to the bucket of key `1` and matches `A1` and `A2`: two output rows." },
                { stage: S(hit, [{ text: "(1, B2)", cls: "is-act" }], 4), note: "`(1, B2)` matches the same bucket: two more rows, `4` in total." },
                { stage: S(full, [{ text: "(2, B3): no bucket", cls: "is-cmp" }], 4), note: "`(2, B3)` finds no row for key `2`. It is dropped at once. `S` was never stored in memory." },
                { stage: listHTML("Cost in page reads", [{ text: "hash join: 2,500 + 50,000 = 52,500", cls: "is-done" }, { text: "index nested loop, 200,000 outer rows: 602,500", cls: "is-cmp" }]), note: "Each table is read once: `52,500` pages, about `11.5x` fewer than an index nested loop with `200,000` outer rows." },
                { stage: listHTML("R larger than work_mem: Grace hash join", [{ text: "split R and S into partitions on disk with h1", cls: "is-cmp" }, { text: "join each pair of partitions with h2", cls: "is-act" }, { text: "cost about 3 x (M + N)", cls: "is-cmp" }]), note: "If the build side does not fit, both tables are first partitioned to disk, then each partition pair is joined in memory. `EXPLAIN` shows `Batches` greater than `1`." },
                { stage: listHTML("Hash join", [{ text: "build the smaller side, probe with the larger", cls: "is-done" }, { text: "equality conditions only", cls: "is-act" }]), note: "<b>Conclusion.</b> A hash join is the usual choice for large equi-joins without a helpful index: one pass over each input when the small side fits in memory." },
            ]);
        },
    };

    VIZ["q26-join-crossover"] = {
        title: "INLJ vs Hash Join Crossover on 50,000-Page Inner Table S",
        legend: [["lg-done", "cheapest physical plan"], ["lg-out", "602,500 random I/O disaster!"]],
        options: [
            { value: "auto", label: "Optimal: Cost Crossover (INLJ @ 15 rows -> HashJoin @ 200K rows)" },
            { value: "forced-inlj", label: "Baseline: Forced INLJ on 200,000 Outer Rows" },
        ],
        build(opt = "auto") {
            const H = ["outer R", "INLJ: M + 3m", "Hash: M + 50,000", "winner"];
            const r1 = ["m = 15, M = 2", "47", "50,002", "INLJ"];
            const r2 = ["m = 200,000, M = 2,500", "602,500", "52,500", "Hash Join"];
            if (opt === "forced-inlj") {
                const P = (rows, reads, c) => stackHTML(rowHTML("plan", [{ t: "Nested Loop + Index Scan on S" }]), rowHTML("outer rows done", [{ t: rows, c: "is-act" }]), rowHTML("S page reads", [{ t: reads, c }]));
                return framesFrom([
                    { stage: listHTML("Statistics vs reality", [{ text: "estimated outer rows: 15", cls: "is-cmp" }, { text: "real outer rows: 200,000", cls: "is-cmp" }]), note: "Scene: statistics are out of date. The planner believes `R` has `15` rows, but it has `200,000`." },
                    { stage: stackHTML(tableHTML(H, [["m = 15 (believed)", "47", "50,002", "INLJ"]], { 0: "is-act" })), note: "With `15` rows the index nested loop looks `1,000x` cheaper, so the planner chooses it." },
                    { stage: P("15", "45", "is-done"), note: "Execution starts. After `15` outer rows it has done `45` index page reads, exactly as planned. But the rows keep coming." },
                    { stage: P("1,000", "3,000", "is-act"), note: "Every outer row costs another `3` page reads. After `1,000` rows: `3,000`." },
                    { stage: P("16,667", "50,001", "is-cmp"), note: "After `16,667` rows the loop has read more pages than all of `S` contains. A hash join would already be cheaper." },
                    { stage: P("200,000", "600,000", "is-cmp"), note: "The loop finishes with `200,000 x 3 = 600,000` random page reads, plus `2,500` pages of `R`." },
                    { stage: barsHTML([602500, 52500], { 0: "is-out", 1: "is-done" }), note: "`602,500` random reads against `52,500` sequential reads for a hash join: `11.5x` more pages, each with a higher price." },
                    { stage: listHTML("Fix", [{ text: "ANALYZE the tables", cls: "is-done" }, { text: "compare rows= with actual rows= in EXPLAIN ANALYZE", cls: "is-done" }]), note: "<b>Conclusion.</b> A nested loop chosen from a bad row estimate is a classic slow query. Fix the estimate and the planner picks the hash join." },
                ]);
            }
            return framesFrom([
                { stage: listHTML("Cost formulas (page reads)", [{ text: "INLJ = M + m x 3", cls: "is-act" }, { text: "Hash Join = M + 50,000", cls: "is-act" }]), note: "Scene: `S` has `50,000` pages and an index that costs `3` page hops per lookup. `R` has `m` rows on `M` pages." },
                { stage: tableHTML(H, [["m = 15, M = 2", "47", "?", "?"]], { 0: "is-act" }), note: "Small outer side: `2 + 15 x 3 = 47` reads for the index nested loop." },
                { stage: tableHTML(H, [r1], { 0: "is-done" }), note: "A hash join must read all of `S`: `2 + 50,000 = 50,002`. The nested loop wins by about `1,000x`." },
                { stage: listHTML("Where the two costs are equal", [{ text: "M + 3m = M + 50,000", cls: "is-act" }, { text: "3m = 50,000", cls: "is-act" }, { text: "m is about 16,667", cls: "is-cmp" }]), note: "`M` is on both sides, so only `3m` against `50,000` matters. The crossover is near `16,667` outer rows." },
                { stage: tableHTML(["outer rows m", "index reads 3m", "scan of S", "cheaper"], [["10,000", "30,000", "50,000", "INLJ"], ["16,667", "50,001", "50,000", "Hash Join"]], { 0: "is-done", 1: "is-cmp" }), note: "Just below the crossover the index is still cheaper. Just above it, reading all of `S` once costs less than probing." },
                { stage: tableHTML(H, [r1, ["m = 200,000, M = 2,500", "602,500", "?", "?"]], { 1: "is-act" }), note: "Large outer side: the nested loop needs `2,500 + 200,000 x 3 = 602,500` reads." },
                { stage: tableHTML(H, [r1, r2], { 0: "is-done", 1: "is-done" }), note: "The hash join needs `2,500 + 50,000 = 52,500`, `11.5x` fewer. The optimizer switches." },
                { stage: listHTML("What drives the choice", [{ text: "row estimate m from ANALYZE statistics", cls: "is-act" }, { text: "good estimate = right join", cls: "is-done" }]), note: "<b>Conclusion.</b> Neither join is best everywhere. The cost model picks the index loop for few rows and the hash join for many, so it needs accurate row estimates." },
            ]);
        },
    };

    VIZ["t27-external-merge-sort"] = {
        title: "External (B - 1)-Way Merge-Sort: Sorting 100,000 Pages With 512 RAM Frames",
        legend: [["lg-act", "in-RAM sort / min-heap"], ["lg-done", "final sorted output"]],
        build() {
            const merge = (heads, marks, out) => stackHTML(
                rowHTML("head of each run", stripHTML(heads, marks)),
                rowHTML("output frame", out.length ? stripHTML(out, {}) : "empty"));
            return framesFrom([
                { stage: panesHTML([{ title: "Table on disk", items: ["100,000 pages (800 MB)"] }, { title: "work_mem", items: [{ text: "B = 512 frames (4 MB)", cls: "is-act" }] }]), note: "Scene: the data is about `200x` larger than the memory given to the sort, so it cannot be sorted in one piece." },
                { stage: panesHTML([{ title: "RAM: 512 frames", items: [{ text: "pages 1..512, quicksort", cls: "is-act" }] }, { title: "Temp disk", items: [{ text: "Run 1 (sorted, 512 pages)", cls: "is-done" }] }]), note: "**Pass 0:** fill all `512` frames, sort them in memory, and write the result to a temporary file: one sorted **run**." },
                { stage: panesHTML([{ title: "RAM: 512 frames", items: ["reused for every chunk"] }, { title: "Temp disk", items: [{ text: "196 sorted runs", cls: "is-done" }, "195 of 512 pages + 1 of 160 pages"] }]), note: "Repeating this gives `ceil(100,000 / 512) = 196` runs. Pass 0 read and wrote every page: `200,000` page I/Os." },
                { stage: panesHTML([{ title: "RAM in pass 1", items: [{ text: "511 input frames", cls: "is-act" }, { text: "1 output frame", cls: "is-act" }] }, { title: "Runs to merge", items: ["196 <= 511: all at once"] }]), note: "**Pass 1:** one frame buffers the output, the other `511` can each hold one page of a run. All `196` runs fit in one merge." },
                { stage: merge(["run 1: 3", "run 2: 8", "run 3: 5"], { 0: "is-active" }, ["3"]), note: "Picture `3` of the `196` runs. A min-heap compares their first values and moves the smallest, `3`, to the output." },
                { stage: merge(["run 1: 9", "run 2: 8", "run 3: 5"], { 2: "is-active" }, ["3", "5"]), note: "Run 1 now shows its next value, `9`. The smallest head is `5` from run 3." },
                { stage: merge(["run 1: 9", "run 2: 8", "run 3: 12"], { 1: "is-active" }, ["3", "5", "8"]), note: "Then `8` from run 2. A full output frame is written to disk, and an empty input frame is refilled from its run." },
                { stage: listHTML("Total cost", [{ text: "pass 0: 2 x 100,000 = 200,000 I/Os", cls: "is-act" }, { text: "pass 1: 2 x 100,000 = 200,000 I/Os", cls: "is-act" }, { text: "total: 400,000 I/Os in 2 passes", cls: "is-done" }]), note: "The merge reads and writes each page once more: `400,000` page I/Os in total." },
                { stage: listHTML("ORDER BY ... LIMIT 20", [{ text: "keep only the best 20 rows in a heap", cls: "is-done" }, { text: "no runs, no temp files", cls: "is-done" }]), note: "A special case: with `LIMIT`, the sort only keeps the best rows seen so far (`top-N heapsort`). Nothing is spilled." },
                { stage: listHTML("Capacity of 2 passes", [{ text: "about B x (B - 1) pages", cls: "is-act" }, { text: "B = 512: 261,632 pages (about 2 GB)", cls: "is-done" }]), note: "<b>Conclusion.</b> External merge sort makes sorted runs and then merges up to `B - 1` of them at once. A large fan-in keeps even big sorts at `2` passes." },
            ]);
        },
    };

    VIZ["q27-kway-merge-passes"] = {
        title: "External Sort Disk I/O: 2-Way Merge (B = 3) vs 511-Way Merge (B = 512)",
        legend: [["lg-out", "17 passes (3.4M I/Os)"], ["lg-done", "2 passes (400K I/Os)"]],
        options: [
            { value: "kway", label: "Optimal: B = 512 Frames (511-Way Merge -> 2 Passes)" },
            { value: "2way", label: "Baseline: B = 3 Frames (2-Way Merge -> 17 Passes)" },
        ],
        build(opt = "kway") {
            const S = (frames, runs, io, c = "is-act") => stackHTML(rowHTML("buffer", [{ t: frames }]), rowHTML("sorted runs", [{ t: runs, c }]), rowHTML("page I/Os so far", [{ t: io, c: "is-act" }]));
            if (opt === "2way") {
                const F = "B = 3 frames: 2 input + 1 output";
                return framesFrom([
                    { stage: S(F, "none yet", "0"), note: "Scene: sort `100,000` pages with only `3` buffer frames. Two frames read runs and one writes the output." },
                    { stage: S(F, "33,334 runs of 3 pages", "200,000", "is-cmp"), note: "**Pass 0** sorts `3` pages at a time and writes `ceil(100,000 / 3) = 33,334` tiny runs." },
                    { stage: S(F, "16,667 runs", "400,000", "is-cmp"), note: "Merge pass 1 joins runs in pairs. The whole data set is read and written again, and the run count only halves." },
                    { stage: S(F, "8,334 runs", "600,000", "is-cmp"), note: "Merge pass 2: `8,334` runs. Another full rewrite of `100,000` pages." },
                    { stage: S(F, "4,167 -> 2,084 -> 1,042 -> 521", "1,400,000", "is-cmp"), note: "Passes `3` to `6` keep halving. After `7` passes over the data there are still `521` runs." },
                    { stage: S(F, "261 -> ... -> 3 -> 2", "3,200,000", "is-cmp"), note: "Passes `7` to `15` bring the count down to `2` runs." },
                    { stage: S(F, "1 (sorted)", "3,400,000", "is-done"), note: "Merge pass `16` produces the sorted result: `1 + 16 = 17` passes in total." },
                    { stage: barsHTML([3400000, 400000], { 0: "is-out", 1: "is-done" }), note: "`17 x 2 x 100,000 = 3,400,000` page I/Os, about `27 GB` of traffic for an `800 MB` table. With `512` frames it is `400,000`." },
                    { stage: listHTML("Lesson", [{ text: "fan-in 2 = many passes", cls: "is-cmp" }, { text: "give the sort more work_mem", cls: "is-done" }]), note: "<b>Conclusion.</b> With a tiny buffer every merge pass only halves the number of runs, so the data is rewritten again and again." },
                ]);
            }
            const F = "B = 512 frames: 511 input + 1 output";
            return framesFrom([
                { stage: S(F, "none yet", "0"), note: "Scene: the same `100,000` pages, now with `512` frames (`4 MB`)." },
                { stage: S(F, "reading chunk 1 of 196", "1,024"), note: "Pass 0 fills `512` frames, sorts them and writes the first run: `512` reads and `512` writes." },
                { stage: S(F, "196 runs", "200,000", "is-done"), note: "At the end of pass 0 there are only `ceil(100,000 / 512) = 196` runs." },
                { stage: listHTML("Fan-in check", [{ text: "runs: 196", cls: "is-act" }, { text: "input frames: 511", cls: "is-act" }, { text: "196 <= 511: one merge pass", cls: "is-done" }]), note: "Each run needs one input frame. There are enough frames for all runs at once." },
                { stage: S(F, "merging all 196 at once", "300,000"), note: "Pass 1 streams the runs through a min-heap. Halfway through, `50,000` pages have been read and `50,000` written." },
                { stage: S(F, "1 (sorted)", "400,000", "is-done"), note: "The merge finishes: `2` passes and `400,000` page I/Os." },
                { stage: barsHTML([3400000, 400000], { 0: "is-dim", 1: "is-done" }), note: "Against `3,400,000` I/Os with `3` frames, this is `8.5x` less disk work." },
                { stage: listHTML("In PostgreSQL", [{ text: "SET LOCAL work_mem for the heavy query", cls: "is-done" }, { text: "watch for 'external merge Disk:' in EXPLAIN", cls: "is-act" }]), note: "<b>Conclusion.</b> A modest amount of memory gives a fan-in large enough to sort in `2` passes. Raise `work_mem` for the query that needs it, not globally." },
            ]);
        },
    };

    VIZ["t28-cbo-cardinality-and-dp"] = {
        title: "Cost-Based Optimizer: Correlated Selectivity Bug & Selinger DP Join Ordering",
        legend: [["lg-out", "9.8x row underestimate / 1M inter rows"], ["lg-done", "exact stats / 200 inter rows"]],
        build() {
            const H = ["Estimate", "Formula on 1,000,000 orders", "Rows"];
            const ind = ["independent", "1M x 0.10 x 0.10", "10,000 (9.8x low)"];
            const ext = ["extended stats", "1M x 0.10 x 0.98", "98,000 (matches)"];
            const DP = ["subset", "rows", "kept?"];
            return framesFrom([
                { stage: listHTML("ANALYZE collects per column", [{ text: "null fraction, distinct values", cls: "is-act" }, { text: "most common values and their frequencies", cls: "is-act" }, { text: "histogram for range conditions", cls: "is-act" }]), note: "Scene: the optimizer compares plans by estimated cost, and cost depends on how many rows each step will produce. The row estimates come from table statistics." },
                { stage: tableHTML(H, [ind], { 0: "is-out" }), note: "`country='DE'` matches `10%` and `currency='EUR'` matches `10%`. By default the two are treated as independent and multiplied: `10,000` rows." },
                { stage: tableHTML(H, [ind, ext], { 1: "is-done" }), note: "In fact `98%` of German orders use Euro. After `CREATE STATISTICS` and `ANALYZE` the planner knows this and estimates `98,000`." },
                { stage: tableHTML(DP, [["{VIPs}", "100", "yes"], ["{Orders}", "1,000,000", "yes"], ["{Items}", "large", "yes"]]), note: "Now join order for `VIPs`, `Orders` and `Items`. Dynamic programming starts with single tables and keeps the best way to read each one." },
                { stage: tableHTML(DP, [["{VIPs, Orders}", "200", "best"], ["{Orders, Items}", "1,000,000", "costly"], ["{VIPs, Items}", "no join condition", "skipped"]], { 0: "is-done", 1: "is-cmp", 2: "is-ghost" }), note: "Level 2: every pair of tables. `VIPs ⋈ Orders` gives only `200` rows, while `Orders ⋈ Items` gives `1,000,000`." },
                { stage: tableHTML(["3-table plan", "middle rows", "result"], [["(VIPs ⋈ Orders) ⋈ Items", "200", "chosen"], ["(Orders ⋈ Items) ⋈ VIPs", "1,000,000", "rejected"]], { 0: "is-done", 1: "is-out" }), note: "Level 3 extends the best pairs by one table. Both plans return the same `1,000` rows, but the first one carries `200` rows in the middle instead of `1,000,000`." },
                { stage: listHTML("Kept for each subset", [{ text: "cheapest plan overall", cls: "is-done" }, { text: "cheapest plan with a useful sort order", cls: "is-act" }]), note: "A slightly more expensive plan is also kept if its output is sorted in a useful way. It can save a later sort for `ORDER BY`, `GROUP BY` or a merge join." },
                { stage: listHTML("If the estimate is wrong", [{ text: "10,000 rows guessed, 98,000 arrive", cls: "is-cmp" }, { text: "the plan chosen at each level may be wrong", cls: "is-cmp" }]), note: "The search is only as good as its numbers. An underestimate low in the tree can lead to a nested loop over far more rows than expected." },
                { stage: listHTML("Good plans need", [{ text: "fresh and extended statistics", cls: "is-done" }, { text: "selective joins first (200 vs 1,000,000 rows)", cls: "is-done" }]), note: "<b>Conclusion.</b> The optimizer builds join orders from small subsets upward and picks the cheapest. Check `rows=` against `actual rows=` to see whether its estimates are right." },
            ]);
        },
    };

    VIZ["q28-correlated-selectivity"] = {
        title: "WHERE country = 'DE' AND currency = 'EUR': Independent vs Extended Statistics",
        legend: [["lg-out", "10,000 est -> bad INLJ!"], ["lg-done", "98,000 est -> fast HashJoin"]],
        options: [
            { value: "ext", label: "Optimal: Extended Dependency Stats P(A) * P(B | A)" },
            { value: "ind", label: "Baseline: Independent Product P(A) * P(B)" },
        ],
        build(opt = "ext") {
            const facts = ["orders: 1,000,000 rows", "P(country='DE') = 0.10", "P(currency='EUR') = 0.10"];
            const truth = { text: "P(EUR | DE) = 0.98 (real data)", cls: "is-cmp" };
            const scene = panesHTML([{ title: "Table facts", items: [...facts, truth] }, { title: "Query", items: ["WHERE country = 'DE' AND currency = 'EUR'", "then JOIN another large table"] }]);
            const H = ["step", "calculation", "rows"];
            const T = (rows, marks) => tableHTML(H, rows, marks);
            if (opt === "ind") {
                const r1 = ["country = 'DE'", "1,000,000 x 0.10", "100,000"];
                const r2 = ["AND currency = 'EUR'", "100,000 x 0.10", "10,000"];
                const r3 = ["actual rows", "100,000 x 0.98", "98,000"];
                return framesFrom([
                    { stage: scene, note: "Scene: two filters on `orders`. In the real data `98%` of German orders are paid in `EUR`, so the two columns are strongly related." },
                    { stage: listHTML("Planner statistics (one column at a time)", [{ text: "country: DE = 0.10", cls: "is-act" }, { text: "currency: EUR = 0.10", cls: "is-act" }, { text: "link between the columns: not stored", cls: "is-out" }]), note: "`ANALYZE` stored the frequency of each column on its own. Nothing says that `DE` and `EUR` appear together." },
                    { stage: T([r1], { 0: "is-act" }), note: "The first filter keeps `10%` of `1,000,000`, which is `100,000` rows. This number is right." },
                    { stage: T([r1, r2], { 1: "is-cmp" }), note: "The planner assumes the columns are independent and multiplies again by `0.10`. The estimate is `10,000` rows." },
                    { stage: listHTML("Join choice made from the estimate", [{ text: "guess 10,000: Index Nested Loop looks cheap", cls: "is-cmp" }, "Hash Join looks too expensive to build"]), note: "With only `10,000` expected rows, one index probe per row looks cheaper than building a hash table. The planner picks the Index Nested Loop." },
                    { stage: T([r1, r2, r3], { 1: "is-out", 2: "is-act" }), note: "At run time `98,000` rows arrive, `9.8x` more than planned." },
                    { stage: listHTML("Cost at run time", [{ text: "98,000 index probes instead of 10,000", cls: "is-out" }, { text: "about 3 page reads each = 294,000 random reads", cls: "is-out" }]), note: "The plan cannot change while it runs. Every extra row pays one more index probe." },
                    { stage: listHTML("How to spot it in EXPLAIN ANALYZE", [{ text: "rows=10000 (estimate)", cls: "is-cmp" }, { text: "actual rows=98000", cls: "is-out" }]), note: "Compare `rows=` with `actual rows=` on each plan node. A large gap on a filtered scan points to columns that depend on each other." },
                    { stage: rowHTML("Verdict", [{ t: "10,000 guessed, 98,000 real", c: "is-cmp" }]), note: "<b>Conclusion.</b> Multiplying the frequencies of related columns gives a large underestimate, and the underestimate can pick the wrong join." },
                ]);
            }
            const i1 = ["independent guess", "1M x 0.10 x 0.10", "10,000"];
            const e1 = ["country = 'DE'", "1,000,000 x 0.10", "100,000"];
            const e2 = ["then EUR given DE", "100,000 x 0.98", "98,000"];
            return framesFrom([
                { stage: scene, note: "Scene: same query. The two columns are related: `98%` of German orders are paid in `EUR`." },
                { stage: T([i1], { 0: "is-out" }), note: "With single-column statistics only, the planner multiplies `0.10 x 0.10` and expects `10,000` rows. That is far too low." },
                { stage: codeHTML(["CREATE STATISTICS s_geo (dependencies)", "  ON country, currency FROM orders;"], { 0: "is-active", 1: "is-active" }), note: "Tell PostgreSQL that these two columns belong together. The statement only creates the statistics object; it holds no numbers yet." },
                { stage: listHTML("ANALYZE orders", [{ text: "samples rows", cls: "is-act" }, { text: "measures how strongly country decides currency", cls: "is-act" }]), note: "`ANALYZE` fills the object. In this simple model the planner now knows `P(EUR | DE) = 0.98`." },
                { stage: T([e1], { 0: "is-act" }), note: "Planning again. The first condition still keeps `100,000` rows." },
                { stage: T([e1, e2], { 1: "is-done" }), note: "The second condition is applied with the conditional value `0.98`, not `0.10`. The estimate is `98,000`." },
                { stage: listHTML("Join choice made from the estimate", [{ text: "98,000 probes of an index: too many random reads", cls: "is-cmp" }, { text: "Hash Join: one build, one sequential pass", cls: "is-done" }]), note: "At `98,000` rows the planner sees that repeated index probes cost more than a Hash Join, and picks the Hash Join." },
                { stage: T([["estimate", "from statistics", "98,000"], ["actual", "from execution", "98,000"]], { 0: "is-done", 1: "is-done" }), note: "`EXPLAIN ANALYZE` now shows `rows=` close to `actual rows=`." },
                { stage: rowHTML("Verdict", [{ t: "estimate 98,000 = real 98,000", c: "is-done" }]), note: "<b>Conclusion.</b> When columns depend on each other, create extended statistics and run `ANALYZE`, so the planner multiplies by the conditional probability." },
            ]);
        },
    };

    VIZ["t29-volcano-vs-vectorized"] = {
        title: "Execution Models on 10M Rows: Volcano next() vs 2,048-Row Vectorized SIMD vs LLVM JIT",
        legend: [["lg-out", "40M virtual calls"], ["lg-done", "19,532 L1 SIMD batches / JIT registers"]],
        build() {
            const ops = ["Scan", "Filter", "Math", "Agg"];
            const P = (states, subs) => pipelineSVG(ops, states, subs);
            const all = (v) => ({ 0: v, 1: v, 2: v, 3: v });
            const C = ["model", "unit of work", "next() calls"];
            return framesFrom([
                { stage: P({}, all("10M rows")), note: "Scene: a query runs `Scan -> Filter -> Math -> Agg` over `10,000,000` rows. The execution model decides how rows move between these four operators." },
                { stage: P({ 3: "n-act", 2: "n-act" }, { 3: "next()", 2: "next()" }), note: "**Volcano:** the top operator calls `next()` on its child, which calls `next()` on its own child. The request travels down toward the scan." },
                { stage: P(all("n-act"), all("1 row")), note: "One row comes back up through all four operators. Each step is an indirect function call that the CPU predicts badly." },
                { stage: listHTML("Volcano total", [{ text: "10,000,000 rows x 4 operators = 40,000,000 calls", cls: "is-out" }, { text: "no SIMD: one value at a time", cls: "is-out" }, { text: "LIMIT 10 stops at once", cls: "is-done" }]), note: "The model is simple and stops early, but on large scans the call overhead is high: `40,000,000` calls." },
                { stage: P({ 0: "n-act" }, { 0: "2,048 values" }), note: "**Vectorized:** `next()` returns a column batch of `2,048` values. `2,048 x 8 B = 16 KB`, which fits in the L1 data cache." },
                { stage: P({ 0: "n-done", 1: "n-act", 2: "n-act" }, { 1: "tight loop", 2: "SIMD" }), note: "Each operator runs one tight typed loop over the whole batch. The compiler can turn that loop into SIMD instructions that handle several values at once." },
                { stage: tableHTML(C, [["Volcano", "1 row", "40,000,000"], ["Vectorized", "2,048 rows", "19,532"]], { 1: "is-done" }), note: "`ceil(10,000,000 / 2048) = 4,883` batches, times `4` operators, is `19,532` calls." },
                { stage: rowHTML("JIT compiled", [{ t: "Scan + Filter + Math + Agg fused into one native loop", c: "is-act" }]), note: "**Compiled:** the engine generates machine code for the query. Values stay in CPU registers instead of being written out between operators." },
                { stage: tableHTML(["query", "compile cost", "use JIT?"], [["1 ms point lookup", "25 to 80 ms", "no"], ["long analytics scan", "25 to 80 ms", "yes, can pay off"]], { 0: "is-out", 1: "is-done" }), note: "Compiling takes `25 to 80 ms`. That ruins a `1 ms` lookup and is small next to a long scan, so JIT sits behind a cost threshold." },
                { stage: tableHTML(["model", "best for"], [["Volcano", "short OLTP queries, LIMIT"], ["Vectorized", "large scans and aggregates"], ["Compiled", "long CPU-heavy queries"]], { 1: "is-done" }), note: "<b>Conclusion.</b> Moving batches instead of single rows cuts `40,000,000` calls to `19,532`; compiling helps only when the query runs long enough to repay it." },
            ]);
        },
    };

    VIZ["q29-batch-dispatch-amortization"] = {
        title: "Virtual Dispatch Amortization (10M Rows, 4 Operators): Batch=1 vs Batch=2,048",
        legend: [["lg-out", "40,000,000 calls"], ["lg-done", "19,532 calls (2,048x fewer)"]],
        options: [
            { value: "vec", label: "Optimal: 2,048-Row Vectorized Columnar Batches" },
            { value: "volcano", label: "Baseline: Volcano 1-Tuple-Per-Call Iterator" },
        ],
        build(opt = "vec") {
            const ops = ["Scan", "Filter", "Project", "Agg"];
            const P = (states, subs) => pipelineSVG(ops, states, subs);
            const H = ["rows processed", "batches", "calls so far"];
            if (opt === "volcano") {
                return framesFrom([
                    { stage: P({}, {}), note: "Scene: `10,000,000` rows pass through `4` operators. Volcano uses `batch_size = 1`." },
                    { stage: P({ 0: "n-act" }, { 0: "row 1" }), note: "`Scan.next()` returns one row. That is call number `1`." },
                    { stage: P({ 0: "n-done", 1: "n-act" }, { 1: "row 1" }), note: "`Filter` receives the same row through a second virtual call, and checks one value." },
                    { stage: P({ 0: "n-done", 1: "n-done", 2: "n-act", 3: "n-act" }, { 2: "row 1", 3: "row 1" }), note: "`Project` and `Agg` follow. One row has cost `4` virtual calls." },
                    { stage: tableHTML(H, [["1", "1", "4"], ["1,000", "1,000", "4,000"]], { 1: "is-act" }), note: "Nothing is shared between rows: `1,000` rows cost `4,000` calls." },
                    { stage: listHTML("Why each call is expensive", [{ text: "indirect jump: hard to predict", cls: "is-out" }, { text: "compiler cannot unroll across the call", cls: "is-out" }, { text: "no SIMD on a single value", cls: "is-out" }]), note: "The work per row is tiny, such as one comparison, so the call overhead can be larger than the real work." },
                    { stage: tableHTML(H, [["1", "1", "4"], ["1,000", "1,000", "4,000"], ["10,000,000", "10,000,000", "40,000,000"]], { 2: "is-out" }), note: "At the end of the table: `ceil(10,000,000 / 1) x 4 = 40,000,000` virtual calls." },
                    { stage: rowHTML("Verdict", [{ t: "40,000,000 calls, CPU bound", c: "is-cmp" }]), note: "<b>Conclusion.</b> Tuple-at-a-time execution pays the dispatch cost once per row and per operator, and leaves SIMD units unused." },
                ]);
            }
            return framesFrom([
                { stage: P({}, {}), note: "Scene: the same `10,000,000` rows and `4` operators, with `batch_size = 2048`." },
                { stage: P({ 0: "n-act" }, { 0: "2,048 (16 KB)" }), note: "One call to `Scan` fills a column vector of `2,048` values. `16 KB` stays inside the L1 cache." },
                { stage: P({ 0: "n-done", 1: "n-act" }, { 1: "selection mask" }), note: "One call to `Filter` loops over all `2,048` values and marks the rows that pass." },
                { stage: P({ 0: "n-done", 1: "n-done", 2: "n-act", 3: "n-act" }, { 2: "tight loop", 3: "tight loop" }), note: "`Project` and `Agg` each take one call for the batch. So `2,048` rows cost `4` calls in total." },
                { stage: listHTML("Inside one call", [{ text: "one typed loop, no jump per row", cls: "is-done" }, { text: "SIMD: several values per instruction", cls: "is-done" }, { text: "data already in L1 cache", cls: "is-done" }]), note: "The call cost is spread over `2,048` rows, and the loop body is simple enough for the compiler to vectorize." },
                { stage: tableHTML(H, [["2,048", "1", "4"], ["2,048,000", "1,000", "4,000"]], { 1: "is-act" }), note: "After `1,000` batches the engine has processed over `2,000,000` rows with only `4,000` calls." },
                { stage: tableHTML(["batch size", "batches", "total calls"], [["1", "10,000,000", "40,000,000"], ["2,048", "4,883", "19,532"]], { 1: "is-done" }), note: "`ceil(10,000,000 / 2048) = 4,883` batches. `4,883 x 4 = 19,532` calls, about `2,048x` fewer." },
                { stage: rowHTML("Verdict", [{ t: "19,532 calls", c: "is-done" }]), note: "<b>Conclusion.</b> Passing cache-sized column batches makes the dispatch cost almost disappear and lets SIMD do the work." },
            ]);
        },
    };

    /* ======================================================================
       ADVANCED: UNIT 6 — TRANSACTIONS, CONCURRENCY & RECOVERY (Topics 30–35)
       ====================================================================== */

    VIZ["t30-wal-steal-noforce"] = {
        title: "STEAL + NO-FORCE WAL Rules, Group Commit & Fuzzy Checkpoint recLSN",
        legend: [["lg-act", "WAL flush"], ["lg-cmp", "dirty RAM page"], ["lg-done", "durable"]],
        build() {
            const S = (ram, wal, data) => panesHTML([{ title: "Buffer pool (RAM)", items: ram }, { title: "WAL on disk", items: wal }, { title: "Data files", items: data }]);
            const d7 = { text: "P7 dirty, recLSN 420", cls: "is-cmp" };
            const d9 = { text: "P9 dirty, recLSN 480", cls: "is-cmp" };
            const w7 = { text: "420: update P7", cls: "is-done" };
            const w9 = { text: "480: update P9", cls: "is-done" };
            return framesFrom([
                { stage: S(["P7 clean", "P9 clean"], [], ["P7 old", "P9 old"]), note: "Scene: pages `P7` and `P9` are in memory and on disk. Every change must first be described in the write-ahead log (WAL)." },
                { stage: S([d7, "P9 clean"], [{ text: "420: update P7 (still in log buffer)", cls: "is-act" }], ["P7 old", "P9 old"]), note: "A transaction changes `P7` in RAM and appends record `LSN 420`. `recLSN 420` marks the first change that is not yet in the data file." },
                { stage: S([d7, "P9 clean"], [{ text: "420: update P7", cls: "is-act" }, { text: "COMMIT", cls: "is-done" }], ["P7 old", "P9 old"]), note: "`COMMIT` flushes the log only. **NO-FORCE:** the data page does not have to be written, so one sequential write replaces random ones." },
                { stage: S([d7, d9], [w7, w9], ["P7 old", "P9 old"]), note: "Another transaction changes `P9` at `LSN 480`. Both pages stay dirty in RAM." },
                { stage: listHTML("STEAL: may a dirty uncommitted page be written?", [{ text: "1. flush WAL up to the page LSN", cls: "is-act" }, { text: "2. only then write the page", cls: "is-act" }, { text: "the log holds the old value, so it can be undone", cls: "is-done" }]), note: "**STEAL** lets the buffer pool evict a page before its transaction commits. It is safe because the log reaches disk first (the WAL rule)." },
                { stage: rowHTML("Group commit", [{ t: "24 waiting commits", c: "is-act" }, { t: "1 fsync, 1.25 ms", c: "is-done" }, { t: "19,200 TPS", c: "is-done" }]), note: "Log flushes are still slow, so commits that wait at the same time share one `fsync()`." },
                { stage: S([d7, d9], [w7, w9, { text: "500: checkpoint, DPT {P7: 420, P9: 480}", cls: "is-act" }], ["P7 old", "P9 old"]), note: "A **fuzzy checkpoint** at `LSN 500` writes down the dirty page table (DPT). It does not stop writers or flush everything." },
                { stage: listHTML("Torn page protection", [{ text: "8 KB page, 4 KB atomic writes", cls: "is-cmp" }, { text: "first change after a checkpoint logs the full page", cls: "is-done" }]), note: "A power cut can leave half of a page new and half old. PostgreSQL logs a full-page image on the first touch after a checkpoint, so recovery has a clean copy." },
                { stage: S([{ text: "RAM lost", cls: "is-out" }], [w7, w9, "500: checkpoint", { text: "515: crash", cls: "is-out" }], ["P7 old", "P9 old"]), note: "The server crashes at `LSN 515`. RAM is gone, and neither page was written." },
                { stage: rowHTML("Redo starts at", [{ t: "min(DPT recLSN) = min(420, 480) = 420", c: "is-done" }]), note: "<b>Conclusion.</b> `STEAL` and `NO-FORCE` make writes fast because the WAL can redo and undo. Redo must start at `420`, not at the checkpoint `500`, or the changes to `P7` and `P9` are lost." },
            ]);
        },
    };

    VIZ["q30-group-commit"] = {
        title: "NVMe Commit Throughput (1.25 ms fsync): Serial Commits vs 24-Way Group Commit",
        legend: [["lg-out", "800 TPS ceiling"], ["lg-done", "19,200 TPS"]],
        options: [
            { value: "group", label: "Optimal: 24-Thread Group Commit Coalescing" },
            { value: "serial", label: "Baseline: 1-Thread Serial fsync Per Commit" },
        ],
        build(opt = "group") {
            const H = ["time (ms)", "who flushes", "commits done"];
            if (opt === "serial") {
                return framesFrom([
                    { stage: cellsHTML(["Tx1", "Tx2", "Tx3"]), note: "Scene: one client commits in a loop. A durable `fsync()` takes `1.25 ms`, and the next commit cannot start before the last one is done." },
                    { stage: cellsHTML(["Tx1 fsync", "Tx2 wait", "Tx3 wait"], { 0: "is-active" }), note: "`Tx1` appends its log record and calls `fsync()`. The client waits `1.25 ms`." },
                    { stage: cellsHTML(["Tx1 done", "Tx2 fsync", "Tx3 wait"], { 0: "is-done", 1: "is-active" }), note: "Only now does `Tx2` flush. It pays its own full `1.25 ms`." },
                    { stage: cellsHTML(["Tx1 done", "Tx2 done", "Tx3 fsync"], { 0: "is-done", 1: "is-done", 2: "is-active" }), note: "`Tx3` does the same. Three commits need three flushes." },
                    { stage: tableHTML(H, [["1.25", "Tx1", "1"], ["2.50", "Tx2", "2"], ["3.75", "Tx3", "3"]], { 2: "is-act" }), note: "After `3.75 ms` only `3` transactions are durable." },
                    { stage: rowHTML("Per second", [{ t: "1000 ms / 1.25 ms = 800 commits", c: "is-cmp" }]), note: "The limit is `800` transactions per second, no matter how many CPU cores the server has." },
                    { stage: listHTML("Where the time goes", [{ text: "one small log record per flush", cls: "is-cmp" }, { text: "the CPU is idle while the flush runs", cls: "is-cmp" }]), note: "Each flush could carry far more data than one record. The wait, not the bandwidth, is the bottleneck." },
                    { stage: rowHTML("Verdict", [{ t: "800 TPS", c: "is-cmp" }]), note: "<b>Conclusion.</b> A sequential commit loop is limited by the flush time of the drive: `1` commit per `1.25 ms`." },
                ]);
            }
            const buf = (items) => panesHTML([{ title: "Shared WAL buffer (RAM)", items }, { title: "WAL on disk", items: [] }]);
            return framesFrom([
                { stage: rowHTML("Workers", [{ t: "24 threads reach COMMIT together", c: "is-act" }]), note: "Scene: the same drive with `1.25 ms` per `fsync()`, but `24` clients commit at the same time." },
                { stage: buf([{ text: "Tx1 .. Tx24: LSN 9001 .. 9024", cls: "is-act" }]), note: "All `24` threads append their records to the shared log buffer. This is a fast memory copy." },
                { stage: listHTML("Flush roles", [{ text: "1 leader: flush up to LSN 9024", cls: "is-act" }, { text: "23 followers: sleep and wait", cls: "is-cmp" }]), note: "One thread becomes the leader. The others see that a flush covering their record is coming, so they do not call `fsync()` themselves." },
                { stage: rowHTML("Leader", [{ t: "fsync(up to 9024), 1.25 ms", c: "is-act" }]), note: "One flush writes all `24` records. It costs the same `1.25 ms` as a flush for one record." },
                { stage: panesHTML([{ title: "Shared WAL buffer (RAM)", items: [] }, { title: "WAL on disk", items: [{ text: "LSN 9001 .. 9024 durable", cls: "is-done" }] }]), note: "The flushed position moves to `9024`." },
                { stage: rowHTML("Wake up", [{ t: "all 24 report COMMIT OK", c: "is-done" }]), note: "Every thread whose LSN is at most `9024` is woken. Each paid on average `1.25 / 24 = 0.052 ms` of flush time." },
                { stage: listHTML("Next round", [{ text: "commits that arrived during the flush are queued", cls: "is-act" }, { text: "they form the next batch", cls: "is-act" }]), note: "No timer is needed: while one flush runs, the next group collects by itself." },
                { stage: tableHTML(["mode", "commits per flush", "TPS"], [["serial", "1", "800"], ["group", "24", "19,200"]], { 1: "is-done" }), note: "`(1000 / 1.25) x 24 = 19,200` transactions per second on the same drive." },
                { stage: barsHTML([800, 19200], { 0: "is-dim", 1: "is-done" }), note: "<b>Conclusion.</b> Group commit shares one durable flush among all waiting writers, so throughput grows with concurrency while every commit stays durable." },
            ]);
        },
    };

    VIZ["t31-aries-three-phases"] = {
        title: "ARIES 3-Phase Crash Recovery: Analysis -> Redo (Repeat History) -> Loser Undo + CLRs",
        legend: [["lg-act", "active recovery pass"], ["lg-done", "winner durable / loser undone"], ["lg-out", "uncommitted loser"]],
        build() {
            const log = ["10: T1 updates P1 100 -> 150", "20: T2 updates P2 200 -> 999", "30: T1 COMMIT"];
            const L = (marks = {}, extra = []) => [...log.map((t, i) => (marks[i] ? { text: t, cls: marks[i] } : t)), ...extra];
            const S = (marks, p1, p2, extra) => panesHTML([{ title: "WAL", items: L(marks, extra) }, { title: "Pages (pageLSN, value)", items: [p1, p2] }]);
            const p1 = "P1: (0, 100)", p2 = "P2: (20, 999)";
            const p1ok = { text: "P1: (10, 150)", cls: "is-done" };
            const T = (att, dpt) => panesHTML([{ title: "Active transaction table", items: att, empty: "empty" }, { title: "Dirty page table (recLSN)", items: dpt, empty: "empty" }]);
            return framesFrom([
                { stage: S({}, p1, p2), note: "Scene: the server crashed. `T1` committed, but `P1` on disk is stale (NO-FORCE). `T2` did not commit, but its `999` is already on disk (STEAL)." },
                { stage: T([{ text: "T1, lastLSN 10", cls: "is-act" }], [{ text: "P1: 10", cls: "is-act" }]), note: "**Phase 1, Analysis:** read the log forward. `LSN 10` adds `T1` to the transaction table and `P1` to the dirty page table." },
                { stage: T(["T1, lastLSN 10", { text: "T2, lastLSN 20", cls: "is-act" }], ["P1: 10", { text: "P2: 20", cls: "is-act" }]), note: "`LSN 20` adds `T2` and `P2`." },
                { stage: T([{ text: "T2, lastLSN 20 (loser)", cls: "is-out" }], ["P1: 10", "P2: 20"]), note: "`LSN 30` is `T1`'s commit, so `T1` leaves the table. Only `T2` is left: it is the **loser**." },
                { stage: S({ 0: "is-act" }, p1ok, p2), note: "**Phase 2, Redo:** start at the smallest recLSN, `10`. `P1` has pageLSN `0 < 10`, so apply the change: `P1 = 150`." },
                { stage: S({ 1: "is-cmp" }, p1ok, "P2: (20, 999)"), note: "`LSN 20`: `P2` has pageLSN `20`, which is not below `20`. The change is already there, so skip it. Redo repeats history for losers too." },
                { stage: S({ 1: "is-out" }, p1ok, { text: "P2: (31, 200)", cls: "is-done" }, [{ text: "31: CLR T2, P2 -> 200, undoNext none", cls: "is-act" }]), note: "**Phase 3, Undo:** go backward through the loser's records. Restore `P2 = 200` and log a compensation record (CLR) for this undo." },
                { stage: listHTML("T2 finished", [{ text: "no earlier record: undoNext is empty", cls: "is-done" }, { text: "write END for T2", cls: "is-done" }]), note: "`T2` has nothing older to undo, so its rollback is complete. A crash now would redo the CLR and not undo again." },
                { stage: S({}, p1ok, { text: "P2: (31, 200)", cls: "is-done" }, ["31: CLR T2, P2 -> 200, undoNext none"]), note: "<b>Conclusion.</b> ARIES analyses the log, redoes everything that is missing, then undoes the losers: the committed `150` survives and the uncommitted `999` is gone." },
            ]);
        },
    };

    VIZ["q31-aries-recovery-sim"] = {
        title: "Crash-During-Recovery: Naive Re-Undo Corruption vs ARIES CLR undoNextLSN Jump",
        legend: [["lg-out", "double-undo bug!"], ["lg-done", "CLR shortcut"]],
        options: [
            { value: "clr", label: "Optimal: Follow CLR.undoNextLSN Past Undone Steps" },
            { value: "naive", label: "Baseline: Re-Walk Raw prevLSN Chain (Double Undo!)" },
        ],
        build(opt = "clr") {
            const up = ["10: T2 balance +10", "20: T2 balance +20", "30: T2 balance +30"];
            const S = (items, bal, cls = "is-act") => panesHTML([{ title: "WAL", items }, { title: "Page", items: [{ text: `balance = ${bal}`, cls }] }]);
            if (opt === "naive") {
                return framesFrom([
                    { stage: S(up, 160, "is-cmp"), note: "Scene: loser `T2` added `10`, `20` and `30` to a balance of `100`. At the crash it reads `160` and must go back to `100`." },
                    { stage: S([up[0], up[1], { text: "30: T2 balance +30 (undoing)", cls: "is-act" }], 130), note: "First recovery undoes `LSN 30` by subtracting `30`. It writes nothing to the log about this." },
                    { stage: S([up[0], { text: "20: T2 balance +20 (undoing)", cls: "is-act" }, up[2]], 110), note: "It undoes `LSN 20`: the balance is `110`. This page reaches disk." },
                    { stage: S([...up, { text: "CRASH #2", cls: "is-out" }], 110, "is-cmp"), note: "Power fails again before `LSN 10` is undone. Nothing in the log records that `30` and `20` are already undone." },
                    { stage: S([up[0], up[1], { text: "30: undone AGAIN", cls: "is-out" }, "CRASH #2"], 80, "is-out"), note: "The second recovery starts from the last record of `T2` and subtracts `30` again." },
                    { stage: S([up[0], { text: "20: undone AGAIN", cls: "is-out" }, up[2], "CRASH #2"], 60, "is-out"), note: "Then it subtracts `20` again." },
                    { stage: S([{ text: "10: undone", cls: "is-cmp" }, up[1], up[2], "CRASH #2"], 50, "is-out"), note: "Finally it undoes `LSN 10`. The balance is `50` instead of `100`." },
                    { stage: listHTML("What went wrong", [{ text: "undo left no record in the log", cls: "is-out" }, { text: "every new crash repeats the same work", cls: "is-out" }]), note: "<b>Conclusion.</b> Undo that is not logged is not safe to repeat: a crash during recovery can apply it twice and corrupt data." },
                ]);
            }
            const c40 = "40: CLR undoes 30, undoNext=20";
            const c50 = "50: CLR undoes 20, undoNext=10";
            return framesFrom([
                { stage: S(up, 160, "is-cmp"), note: "Scene: the same loser `T2`. The balance is `160` and must return to `100`." },
                { stage: S([...up, { text: c40, cls: "is-act" }], 130), note: "Undo `LSN 30` and log `CLR 40`. Its `undoNext=20` says which record to undo next." },
                { stage: S([...up, c40, { text: c50, cls: "is-act" }], 110), note: "Undo `LSN 20` and log `CLR 50` with `undoNext=10`." },
                { stage: S([...up, c40, c50, { text: "CRASH #2", cls: "is-out" }], 110, "is-cmp"), note: "Power fails again. The log now says exactly how far the rollback got." },
                { stage: S([...up, { text: c40, cls: "is-act" }, { text: c50, cls: "is-act" }], 110), note: "After the restart, Redo repeats history, CLRs included. A CLR is redone when missing but is never undone. The balance is `110`." },
                { stage: S([...up, c40, { text: "50: read by Undo, jump to 10", cls: "is-act" }], 110), note: "Undo reads `T2`'s last record, `CLR 50`, and jumps straight to `undoNext=10`. Records `30` and `20` are skipped." },
                { stage: S([{ text: "10: undo now", cls: "is-act" }, up[1], up[2], c40, c50, { text: "60: CLR undoes 10, undoNext none", cls: "is-done" }], 100, "is-done"), note: "Only `LSN 10` is undone, and `CLR 60` records it. The balance is `100`." },
                { stage: rowHTML("T2", [{ t: "each update undone exactly once", c: "is-done" }]), note: "<b>Conclusion.</b> `CLR.undoNextLSN` lets recovery resume where it stopped, so even repeated crashes never undo a change twice." },
            ]);
        },
    };

    VIZ["t32-write-skew-and-anomalies"] = {
        title: "The On-Call Doctors Write Skew Under Snapshot Isolation (Repeatable Read)",
        legend: [["lg-act", "concurrent snapshot read"], ["lg-out", "0 doctors on call!"], ["lg-done", "Serializable abort rescues invariant"]],
        build() {
            const T = (a, b, marks) => tableHTML(["doctor", "on_call"], [["doc_ada", a], ["doc_bob", b]], marks);
            const S = (t1, t2) => panesHTML([{ title: "Tx 1 (Ada)", items: t1 }, { title: "Tx 2 (Bob)", items: t2 }]);
            return framesFrom([
                { stage: T("TRUE", "TRUE", { 0: "is-done", 1: "is-done" }), note: "Scene: the hospital rule is that at least `1` doctor stays on call. Ada and Bob are both on call." },
                { stage: S([{ text: "BEGIN, snapshot t0", cls: "is-act" }], [{ text: "BEGIN, snapshot t0", cls: "is-act" }]), note: "Both transactions start under Snapshot Isolation. Each sees the database as it was at `t0`." },
                { stage: S([{ text: "count on call -> 2", cls: "is-act" }], ["snapshot t0"]), note: "`Tx 1` counts `2` doctors, so Ada may sign off." },
                { stage: S(["count on call -> 2"], [{ text: "count on call -> 2", cls: "is-act" }]), note: "`Tx 2` counts `2` too, so Bob may sign off. Each decision is correct for its own snapshot." },
                { stage: S([{ text: "UPDATE doc_ada = FALSE", cls: "is-cmp" }], ["count on call -> 2"]), note: "`Tx 1` changes only Ada's row." },
                { stage: S(["write set {doc_ada}"], [{ text: "UPDATE doc_bob = FALSE", cls: "is-cmp" }]), note: "`Tx 2` changes only Bob's row. It does not wait, because the other transaction holds no lock on that row." },
                { stage: S([{ text: "COMMIT: OK", cls: "is-done" }], [{ text: "COMMIT: OK", cls: "is-done" }]), note: "At commit, Snapshot Isolation asks only whether both wrote the same row. `{doc_ada}` and `{doc_bob}` do not overlap, so both commit." },
                { stage: T("FALSE", "FALSE", { 0: "is-out", 1: "is-out" }), note: "Now `0` doctors are on call. This anomaly is called **write skew**." },
                { stage: S([{ text: "COMMIT: OK", cls: "is-done" }], [{ text: "ERROR 40001, rolled back", cls: "is-out" }]), note: "Run the same steps under `SERIALIZABLE`: the engine also sees that each wrote what the other had read, and aborts one of them." },
                { stage: T("FALSE", "TRUE", { 1: "is-done" }), note: "<b>Conclusion.</b> Snapshot Isolation allows write skew on different rows. For rules that span rows use `SERIALIZABLE` (and retry) or lock the rows that the decision reads." },
            ]);
        },
    };

    VIZ["q32-write-skew-doctors"] = {
        title: "Conflict Detection on Disjoint Writes: Snapshot Isolation vs Serializable",
        legend: [["lg-out", "missed Write Skew"], ["lg-done", "caught Read-Write cycle"]],
        options: [
            { value: "ser", label: "Optimal: Serializable Read-Set vs Write-Set Check" },
            { value: "si", label: "Baseline: Snapshot Isolation Write-Set Intersection Only" },
        ],
        build(opt = "ser") {
            const H = ["", "read set", "write set"];
            const r = "{ada, bob}";
            const T = (w1, w2, marks = {}, cm = {}) => tableHTML(H, [["T1", r, w1], ["T2", r, w2]], marks, cm);
            if (opt === "si") {
                return framesFrom([
                    { stage: T("-", "-"), note: "Scene: `T1` and `T2` both read `{ada, bob}` from the same snapshot. Both see `2` doctors on call." },
                    { stage: T("{ada}", "-", {}, { "1,2": "is-act" }), note: "`T1` takes Ada off call. Its write set is `{ada}`." },
                    { stage: T("{ada}", "{bob}", {}, { "2,2": "is-act" }), note: "`T2` takes Bob off call. Its write set is `{bob}`." },
                    { stage: rowHTML("SI check", [{ t: "W1 {ada} and W2 {bob}: no common row", c: "is-act" }]), note: "Snapshot Isolation compares only the write sets (first committer wins)." },
                    { stage: listHTML("Never checked", [{ text: "T1 read bob, which T2 changed", cls: "is-cmp" }, { text: "T2 read ada, which T1 changed", cls: "is-cmp" }]), note: "The read sets are ignored, so the engine cannot see that both decisions are out of date." },
                    { stage: rowHTML("Commit", [{ t: "T1 commits", c: "is-done" }, { t: "T2 commits", c: "is-done" }]), note: "Both commits succeed. `si_conflict()` returns `False`." },
                    { stage: tableHTML(["doctor", "on_call"], [["ada", "FALSE"], ["bob", "FALSE"]], { 0: "is-out", 1: "is-out" }), note: "No doctor is on call. No serial order of the two transactions could produce this: the second one would have seen only `1` doctor." },
                    { stage: rowHTML("Verdict", [{ t: "write skew not detected", c: "is-cmp" }]), note: "<b>Conclusion.</b> Comparing write sets alone cannot protect a rule that spans several rows." },
                ]);
            }
            return framesFrom([
                { stage: T("-", "-"), note: "Scene: the same two transactions, now under `SERIALIZABLE`." },
                { stage: T("-", "-", {}, { "1,1": "is-act", "2,1": "is-act" }), note: "The engine remembers what each transaction read, not only what it wrote. Reads do not block anyone." },
                { stage: T("{ada}", "-", {}, { "1,2": "is-act", "2,1": "is-cmp" }), note: "`T1` writes `ada`, which `T2` had read. `R2 ∩ W1 = {ada}`: edge `T2 --rw--> T1`, so `T2` must come before `T1`." },
                { stage: T("{ada}", "{bob}", {}, { "2,2": "is-act", "1,1": "is-cmp" }), note: "`T2` writes `bob`, which `T1` had read. `R1 ∩ W2 = {bob}`: edge `T1 --rw--> T2`, so `T1` must come before `T2`." },
                { stage: listHTML("Both orders are required", [{ text: "T2 before T1", cls: "is-cmp" }, { text: "T1 before T2", cls: "is-cmp" }, { text: "cycle: no serial order exists", cls: "is-out" }]), note: "The two edges form a cycle, so the result cannot equal any one-after-the-other run." },
                { stage: listHTML("Result", [{ text: "T1 commits", cls: "is-done" }, { text: "T2 gets 40001 and rolls back", cls: "is-out" }]), note: "The second committer is aborted. Ada is off call and Bob is still on call." },
                { stage: listHTML("T2 retries", [{ text: "new snapshot: count on call = 1", cls: "is-act" }, { text: "Bob may not sign off", cls: "is-done" }]), note: "The application must run the whole transaction again. With fresh data it sees only `1` doctor and keeps Bob on call." },
                { stage: tableHTML(["doctor", "on_call"], [["ada", "FALSE"], ["bob", "TRUE"]], { 1: "is-done" }), note: "<b>Conclusion.</b> Checking `(R1 ∩ W2)` and `(R2 ∩ W1)` catches write skew; the price is that the application must retry aborted transactions." },
            ]);
        },
    };

    VIZ["t33-next-key-locks-and-wfg"] = {
        title: "InnoDB Next-Key Gap Locking & Wait-For Graph (WFG) Deadlock Victim Selection",
        legend: [["lg-act", "locked Next-Key interval"], ["lg-out", "blocked phantom / aborted victim"], ["lg-done", "allowed / survivor"]],
        build() {
            const K = (marks) => cellsHTML([10, "gap", 20, "gap", 30, "gap", 40], marks);
            const locked = { 1: "is-active", 2: "is-active", 3: "is-active", 4: "is-active" };
            const G = (n, states, subs) => pipelineSVG(["T1", "T2", "T3", "T1"].slice(0, n), states, subs);
            return framesFrom([
                { stage: K({}), note: "Scene: an index holds keys `10, 20, 30, 40`. A transaction runs `SELECT ... WHERE k BETWEEN 18 AND 25 FOR UPDATE`." },
                { stage: K({ 2: "is-active" }), note: "Locking only the existing row `20` is not enough: another transaction could insert `19` or `22` and a second read would show a phantom." },
                { stage: K({ 1: "is-active", 2: "is-active" }), note: "InnoDB takes a next-key lock on `20`: the record plus the gap before it, `(10, 20]`." },
                { stage: K(locked), note: "The scan continues to `30` and locks `(20, 30]` as well, so the whole searched range is sealed." },
                { stage: panesHTML([{ title: "INSERT k = 15", items: [{ text: "gap (10, 20] is locked: WAIT", cls: "is-out" }] }, { title: "INSERT k = 35", items: [{ text: "gap (30, 40) is free: OK", cls: "is-done" }] }]), note: "An insert into a locked gap waits, so no phantom can appear. Inserts outside the range go on." },
                { stage: G(2, { 0: "n-act" }, { 0: "waits for", 1: "holds lock" }), note: "Locks can also wait in a circle. The lock manager keeps a wait-for graph: `T1 -> T2` means `T1` waits for `T2`." },
                { stage: G(3, { 0: "n-act", 1: "n-act" }, { 1: "waits for" }), note: "Then `T2` needs a row held by `T3`: a second edge `T2 -> T3`." },
                { stage: G(4, { 0: "n-act", 1: "n-act", 2: "n-act", 3: "n-act" }, { 2: "waits for", 3: "cycle" }), note: "`T3` now waits for `T1`. The path returns to `T1`: a deadlock. None of the three can move." },
                { stage: tableHTML(["transaction", "rows changed (undo)", "decision"], [["T1", "500", "keep"], ["T2", "12", "abort"], ["T3", "180", "keep"]], { 1: "is-out" }), note: "InnoDB aborts the transaction that changed the fewest rows, `T2`. PostgreSQL instead aborts the session that detected the cycle." },
                { stage: listHTML("Cycle broken", [{ text: "T2 rolls back 12 rows", cls: "is-out" }, { text: "T1 gets its lock and commits", cls: "is-done" }, { text: "then T3 gets its lock and commits", cls: "is-done" }]), note: "<b>Conclusion.</b> Next-key locks block phantoms by locking gaps, and the wait-for graph finds deadlocks and breaks them by aborting one victim, which the application must retry." },
            ]);
        },
    };

    VIZ["q33-deadlock-wfg"] = {
        title: "Breaking Wait-For Cycle T1 -> T2 -> T3 -> T1: 30s Timeout vs Min-Weight DFS Victim",
        legend: [["lg-out", "30s freeze / aborted"], ["lg-done", "10 ms surgical break"]],
        options: [
            { value: "dfs", label: "Optimal: DFS Cycle Extract + Lowest Undo-Cost Victim (T2)" },
            { value: "timeout", label: "Baseline: Passive 30,000 ms Lock Timeout" },
        ],
        build(opt = "dfs") {
            const G = (states, subs) => pipelineSVG(["T1", "T2", "T3", "T1"], states, subs);
            const all = { 0: "n-act", 1: "n-act", 2: "n-act", 3: "n-act" };
            const costs = { 0: "undo 500", 1: "undo 12", 2: "undo 180" };
            if (opt === "timeout") {
                return framesFrom([
                    { stage: G(all, costs), note: "Scene: `T1` waits for `T2`, `T2` waits for `T3`, and `T3` waits for `T1`. There is no cycle detector, only a `30,000 ms` lock timeout." },
                    { stage: rowHTML("t = 0 ms", [{ t: "all three are blocked", c: "is-cmp" }]), note: "The cycle can never end by itself, but the server does not know this. To it, these look like ordinary lock waits." },
                    { stage: rowHTML("t = 1,000 ms", [{ t: "new requests queue behind the locked rows", c: "is-cmp" }]), note: "Other sessions that need the same rows now wait too." },
                    { stage: listHTML("t = 15,000 ms", [{ text: "connection pool fills up", cls: "is-out" }, { text: "unrelated requests cannot get a connection", cls: "is-out" }]), note: "Half way to the timeout, the stall has spread to the whole application." },
                    { stage: G({ 0: "n-out", 1: "n-act", 2: "n-act", 3: "n-out" }, { 0: "timeout" }), note: "`t = 30,000 ms`: `T1` has waited the longest, so its timer fires first. The cost of the work plays no part." },
                    { stage: rowHTML("Rollback", [{ t: "T1 undoes 500 records", c: "is-cmp" }]), note: "The largest transaction is the one thrown away, and it has to run again from the start." },
                    { stage: rowHTML("Unblocked", [{ t: "T3 commits", c: "is-done" }, { t: "then T2 commits", c: "is-done" }]), note: "With `T1` gone, `T3` gets its lock. After it commits, `T2` can finish." },
                    { stage: rowHTML("Cost", [{ t: "30,000 ms stall + 500 records of wasted work", c: "is-cmp" }]), note: "<b>Conclusion.</b> A timeout ends a deadlock only after a long stall and picks its victim by chance of timing." },
                ]);
            }
            return framesFrom([
                { stage: G({}, costs), note: "Scene: the same three transactions. An edge `T1 -> T2` means `T1` waits for `T2`. Each has an undo cost." },
                { stage: G({ 0: "n-act" }, { 0: "stack [T1]" }), note: "A depth-first search starts at `T1` and puts it on the stack, at position `0`." },
                { stage: G({ 0: "n-act", 1: "n-act" }, { 1: "stack [T1, T2]" }), note: "Follow the edge to `T2` and push it." },
                { stage: G({ 0: "n-act", 1: "n-act", 2: "n-act" }, { 2: "stack [T1,T2,T3]" }), note: "Follow the edge to `T3` and push it." },
                { stage: G(all, { 3: "already on stack" }), note: "`T3` points to `T1`, which is still on the stack. This back edge proves a cycle: `stack[0:] = [T1, T2, T3]`." },
                { stage: tableHTML(["in the cycle", "undo cost", "decision"], [["T1", "500", "keep"], ["T2", "12", "abort (40P01)"], ["T3", "180", "keep"]], { 1: "is-out" }), note: "Take the member with the lowest undo cost: `T2` with `12`." },
                { stage: G({ 0: "n-act", 1: "n-out", 2: "n-act" }, { 1: "rolled back" }), note: "`T2` rolls back its `12` records and releases its locks. The cycle is gone." },
                { stage: rowHTML("Unblocked", [{ t: "T1 commits", c: "is-done" }, { t: "then T3 commits", c: "is-done" }]), note: "`T1` was waiting for `T2`, so it continues first. `T3` follows when `T1` commits." },
                { stage: rowHTML("Cost", [{ t: "milliseconds of stall, 12 records redone", c: "is-done" }]), note: "<b>Conclusion.</b> Finding the cycle in the wait-for graph and aborting the cheapest member breaks the deadlock quickly with the least wasted work." },
            ]);
        },
    };

    VIZ["t34-mvcc-visibility-and-vacuum"] = {
        title: "MVCC Snapshot Visibility (xmin / xmax / active_xids) & Old-Snapshot Vacuum Horizon",
        legend: [["lg-done", "VISIBLE in snapshot 105"], ["lg-out", "INVISIBLE / dead bloat"]],
        build() {
            const rows = [["A", "101", "0", "yes"], ["B", "102", "0", "no: 102 still running"], ["C", "106", "0", "no: after snapshot"], ["D", "100", "102", "yes: delete not seen"]];
            const T = (n) => {
                const marks = {};
                for (let i = 0; i < n; i++) marks[i] = rows[i][3].startsWith("yes") ? "is-done" : "is-out";
                return tableHTML(["tuple", "xmin", "xmax", "visible to 105?"], rows.slice(0, n), marks);
            };
            const snap = rowHTML("Snapshot", [{ t: "my_xid 105", c: "is-act" }, { t: "horizon 105", c: "is-act" }, { t: "active {102}", c: "is-cmp" }]);
            return framesFrom([
                { stage: snap, note: "Scene: transaction `105` takes a snapshot. `102` is still running. Each row version stores `xmin` (who created it) and `xmax` (who deleted it, `0` if nobody)." },
                { stage: T(1), note: "Tuple `A`: created by `101`, which is below the horizon, not active and committed. Visible." },
                { stage: T(2), note: "Tuple `B`: created by `102`, which was running when the snapshot was taken. Invisible, even if `102` commits later." },
                { stage: T(3), note: "Tuple `C`: created by `106`, which is at or above the horizon `105`. It started after the snapshot, so it is invisible." },
                { stage: T(4), note: "Tuple `D`: created by `100`, and deleted by the running `102`. The delete is not seen, so `D` is still visible, and no read lock was needed." },
                { stage: listHTML("102 commits", [{ text: "new snapshots: D is gone", cls: "is-act" }, { text: "snapshot 105: D still visible", cls: "is-done" }]), note: "The old version of `D` must be kept as long as some snapshot may still read it." },
                { stage: listHTML("A session stays idle in transaction", [{ text: "its old snapshot holds the horizon back", cls: "is-out" }, { text: "VACUUM must keep newer dead versions", cls: "is-out" }, { text: "tables and indexes grow (bloat)", cls: "is-out" }]), note: "One forgotten open transaction can stop `VACUUM` from removing dead rows in the whole database." },
                { stage: rowHTML("Fix", [{ t: "idle_in_transaction_session_timeout", c: "is-act" }, { t: "short transactions", c: "is-done" }]), note: "End leaked sessions so that the oldest snapshot can move forward." },
                { stage: rowHTML("VACUUM", [{ t: "dead version of D removed", c: "is-done" }, { t: "space reused", c: "is-done" }]), note: "When no snapshot can see the old `D`, `VACUUM` frees its slot for new rows." },
                { stage: tableHTML(["engine", "old versions live in", "cleanup"], [["PostgreSQL", "the table itself", "VACUUM"], ["InnoDB, Oracle", "undo log", "purge"]], { 0: "is-act" }), note: "<b>Conclusion.</b> MVCC lets readers see a stable snapshot without locks. The price is old versions, which can only be cleaned when long transactions end." },
            ]);
        },
    };

    VIZ["q34-mvcc-snapshot-rule"] = {
        title: "Snapshot Visibility at my_xid=105 (active={102}): Naive XID <= Check vs Exact Snapshot Rule",
        legend: [["lg-out", "dirty-read bug!"], ["lg-done", "exact snapshot isolation"]],
        options: [
            { value: "exact", label: "Optimal: Exact (xmax_horizon, active_xids, committed) Rule" },
            { value: "naive", label: "Baseline: Naive xmin <= my_xid Integer Check" },
        ],
        build(opt = "exact") {
            const H = ["(xmin, xmax)", "check", "visible?"];
            const T = (rows, n, marks) => tableHTML(H, rows.map((r, i) => (i < n ? r : [r[0], "", "?"])), marks);
            if (opt === "naive") {
                const rows = [["(101, 0)", "101 <= 105", "True"], ["(102, 0)", "102 <= 105", "True"], ["(106, 0)", "106 > 105", "False"], ["(100, 102)", "xmax is not 0", "False"]];
                const m = { 0: "is-done", 1: "is-out", 2: "is-done", 3: "is-out" };
                const upto = (n) => T(rows, n, Object.fromEntries(Object.entries(m).filter(([i]) => +i < n)));
                return framesFrom([
                    { stage: T(rows, 0, {}), note: "Scene: the buggy rule is `xmin <= my_xid and xmax == 0`. Reader `105` checks four tuples while `102` is still running." },
                    { stage: upto(1), note: "`(101, 0)`: `101 <= 105`, so visible. This happens to be right." },
                    { stage: upto(2), note: "`(102, 0)`: `102 <= 105`, so visible. **Wrong:** `102` has not committed. This is a dirty read." },
                    { stage: upto(3), note: "`(106, 0)`: `106 > 105`, so hidden. This is right, but only because of the number order." },
                    { stage: upto(4), note: "`(100, 102)`: `xmax` is set, so hidden. **Wrong:** the delete by `102` has not committed, so the row still exists." },
                    { stage: rowHTML("Result", [{ t: "got [True, True, False, False]", c: "is-cmp" }, { t: "correct [True, False, False, True]", c: "is-done" }]), note: "Two of the four answers are wrong." },
                    { stage: listHTML("If 102 rolls back", [{ text: "105 has read a row that never existed", cls: "is-out" }, { text: "105 has missed a row that was never deleted", cls: "is-out" }]), note: "The reader acted on data that was never committed." },
                    { stage: rowHTML("Verdict", [{ t: "transaction id order is not commit order", c: "is-cmp" }]), note: "<b>Conclusion.</b> Comparing ids is not enough: visibility also needs the list of running transactions and the commit status." },
                ]);
            }
            const rows = [["(101, 0)", "101 < 105, committed", "True"], ["(102, 0)", "102 is active", "False"], ["(106, 0)", "106 >= horizon 105", "False"], ["(100, 102)", "100 seen, 102 not seen", "True"]];
            const m = { 0: "is-done", 1: "is-act", 2: "is-act", 3: "is-done" };
            const upto = (n) => T(rows, n, Object.fromEntries(Object.entries(m).filter(([i]) => +i < n)));
            return framesFrom([
                { stage: rowHTML("Snapshot of 105", [{ t: "horizon 105", c: "is-act" }, { t: "active {102}", c: "is-cmp" }, { t: "committed {100,101,103,104,106}", c: "is-done" }]), note: "Scene: the snapshot is fixed when transaction `105` takes it." },
                { stage: codeHTML(["seen(x) = x == my_xid or", "          (x < horizon and x not in active and x in committed)", "visible = seen(xmin) and not seen(xmax)"], { 2: "is-active" }), note: "A tuple is visible when the reader sees its creator and does not see its deleter. `xmax = 0` means there is no deleter." },
                { stage: upto(1), note: "`(101, 0)`: `101` is below the horizon, not active and committed. There is no deleter. Visible." },
                { stage: upto(2), note: "`(102, 0)`: `102` is in the active set, so its insert is hidden." },
                { stage: upto(3), note: "`(106, 0)`: `106 >= 105`. Although `106` is committed by now, it started after the snapshot, so it is hidden." },
                { stage: upto(4), note: "`(100, 102)`: the creator `100` is seen. The deleter `102` is not seen. The row is still visible." },
                { stage: listHTML("If 102 commits now", [{ text: "snapshot of 105 does not change", cls: "is-done" }, { text: "102 stays in its active set", cls: "is-act" }]), note: "The answers stay the same for the life of this snapshot, so repeated reads agree." },
                { stage: rowHTML("Result", [{ t: "[True, False, False, True]", c: "is-done" }]), note: "<b>Conclusion.</b> `seen(xmin) and not seen(xmax)` gives each reader a consistent view without blocking writers." },
            ]);
        },
    };

    VIZ["t35-ssi-rw-antidependency"] = {
        title: "Serializable Snapshot Isolation (SSI): Catching Consecutive rw-Antidependency Pivots",
        legend: [["lg-act", "SIREAD predicate lock"], ["lg-out", "rw-antidependency pivot -> 40001"], ["lg-done", "zero reader blocking!"]],
        build() {
            const S = (t1, t2) => panesHTML([{ title: "Tx 1 (Ada)", items: t1 }, { title: "Tx 2 (Bob)", items: t2 }]);
            const si = "SIREAD: Ada, Bob";
            const E = (rows, marks) => tableHTML(["rw edge", "why"], rows, marks);
            const e1 = ["T2 --rw--> T1", "T2 read the old Ada"];
            const e2 = ["T1 --rw--> T2", "T1 read the old Bob"];
            return framesFrom([
                { stage: S([{ text: "snapshot t0", cls: "is-act" }], [{ text: "snapshot t0", cls: "is-act" }]), note: "Scene: two `SERIALIZABLE` transactions. Ada and Bob are both on call, and each wants to sign off." },
                { stage: S([{ text: si, cls: "is-act" }], ["snapshot t0"]), note: "`Tx 1` reads who is on call: `2`. The engine notes this read as an `SIREAD` lock, which blocks nobody." },
                { stage: S([si], [{ text: si, cls: "is-act" }]), note: "`Tx 2` reads the same rows without waiting. With two-phase locking, these reads would later make the writers block." },
                { stage: S(["writes Ada = OFF", si], [{ text: si, cls: "is-cmp" }]), note: "`Tx 1` updates Ada. `Tx 2` holds an `SIREAD` on that row." },
                { stage: E([e1], { 0: "is-act" }), note: "So `Tx 2` read a version that `Tx 1` replaced. In any serial order `Tx 2` must come before `Tx 1`: edge `T2 --rw--> T1`." },
                { stage: S(["writes Ada = OFF", { text: si, cls: "is-cmp" }], ["writes Bob = OFF", si]), note: "`Tx 2` updates Bob, a row that `Tx 1` has read." },
                { stage: E([e1, e2], { 0: "is-act", 1: "is-act" }), note: "Second edge: `T1 --rw--> T2`. Each transaction now has one incoming and one outgoing `rw` edge." },
                { stage: listHTML("Dangerous structure", [{ text: "pivot: incoming rw AND outgoing rw", cls: "is-cmp" }, { text: "here both T1 and T2 are pivots", cls: "is-out" }]), note: "SSI does not search the whole graph. It aborts when it finds such a pivot, which can sometimes reject a safe transaction." },
                { stage: S([{ text: "COMMIT: OK", cls: "is-done" }], [{ text: "ERROR 40001", cls: "is-out" }]), note: "`Tx 1` commits. `Tx 2` gets `could not serialize access` and rolls back." },
                { stage: S(["Ada is off call"], [{ text: "retry: count = 1, Bob stays on call", cls: "is-done" }]), note: "<b>Conclusion.</b> SSI gives true `SERIALIZABLE` results with no read blocking: it tracks `rw` edges, aborts a pivot, and the application retries." },
            ]);
        },
    };

    VIZ["q35-ssi-pivot-detector"] = {
        title: "SSI Dangerous Structure Detector: Harmless Serial Chain vs Write-Skew Pivot",
        legend: [["lg-done", "serializable (0 aborts)"], ["lg-out", "pivot flagged -> 40001"]],
        options: [
            { value: "skew", label: "Write Skew: T1 --rw--> T2 and T2 --rw--> T1" },
            { value: "serial", label: "Harmless Single Edge: T1 --rw--> T2 Only" },
        ],
        build(opt = "skew") {
            const edges = (rows, marks) => tableHTML(["reader", "edge", "writer"], rows, marks);
            const sets = (inc, out, ic, oc) => panesHTML([
                { title: "has_incoming_rw", items: inc.map((t) => ({ text: t, cls: ic })) },
                { title: "has_outgoing_rw", items: out.map((t) => ({ text: t, cls: oc })) },
            ]);
            if (opt === "serial") {
                const e = ["T1", "--rw-->", "T2"];
                return framesFrom([
                    { stage: rowHTML("Two transactions", [{ t: "T1: reads x" }, { t: "T2: writes x" }]), note: "Scene: two `SERIALIZABLE` transactions overlap. `T1` only reads row `x`, and `T2` changes it." },
                    { stage: rowHTML("T1", [{ t: "reads old x (SIREAD on x)", c: "is-act" }]), note: "`T1` reads `x` from its snapshot. The engine records an `SIREAD` lock, which blocks nobody." },
                    { stage: rowHTML("T2", [{ t: "updates x, finds T1's SIREAD", c: "is-act" }]), note: "`T2` updates `x` without waiting. It finds the `SIREAD` of `T1` on that row." },
                    { stage: edges([e], { 0: "is-act" }), note: "So `T1` read a version that `T2` replaced: one edge `T1 --rw--> T2`. In a serial order, `T1` must come first." },
                    { stage: sets(["T2"], [], "is-act", ""), note: "The detector fills the incoming set from the writers: `{T2}`." },
                    { stage: sets(["T2"], ["T1"], "is-act", "is-act"), note: "It fills the outgoing set from the readers: `{T1}`." },
                    { stage: rowHTML("incoming ∩ outgoing", [{ t: "[] : no pivot", c: "is-done" }]), note: "No transaction has both an incoming and an outgoing edge, so the function returns `[]`." },
                    { stage: rowHTML("Serial order", [{ t: "1. T1", c: "is-done" }, { t: "2. T2", c: "is-done" }]), note: "The result is the same as running `T1` and then `T2`, one after the other." },
                    { stage: rowHTML("Result", [{ t: "T1 commits", c: "is-done" }, { t: "T2 commits", c: "is-done" }, { t: "0 aborts", c: "is-done" }]), note: "<b>Conclusion.</b> One `rw` edge is harmless. SSI aborts only when a transaction has an `rw` edge coming in and another going out." },
                ]);
            }
            const e1 = ["T1", "--rw-->", "T2"];
            const e2 = ["T2", "--rw-->", "T1"];
            return framesFrom([
                { stage: rowHTML("On call", [{ t: "Ada = ON" }, { t: "Bob = ON" }]), note: "Scene: Write Skew. `T1` and `T2` both see two doctors on call, and each signs off a different doctor." },
                { stage: rowHTML("Reads", [{ t: "T1: SIREAD Ada, Bob", c: "is-act" }, { t: "T2: SIREAD Ada, Bob", c: "is-act" }]), note: "Both read both rows from their snapshots. Each read leaves an `SIREAD` lock that blocks nobody." },
                { stage: edges([e2], { 0: "is-act" }), note: "`T1` writes `Ada = OFF`. `T2` had read the old Ada row, so there is an edge `T2 --rw--> T1`." },
                { stage: edges([e2, e1], { 0: "is-act", 1: "is-act" }), note: "`T2` writes `Bob = OFF`. `T1` had read the old Bob row: edge `T1 --rw--> T2`. The two writes touch different rows, so no lock conflict appears." },
                { stage: sets(["T1", "T2"], [], "is-act", ""), note: "The detector collects every writer of an edge: incoming set `{T1, T2}`." },
                { stage: sets(["T1", "T2"], ["T1", "T2"], "is-act", "is-act"), note: "It collects every reader of an edge: outgoing set `{T1, T2}`." },
                { stage: listHTML("incoming ∩ outgoing", [{ text: "T1: pivot", cls: "is-out" }, { text: "T2: pivot", cls: "is-out" }]), note: "Both are in both sets, so the function returns `['T1', 'T2']`. This is the dangerous structure." },
                { stage: listHTML("Resolution", [{ text: "T1 commits", cls: "is-done" }, { text: "T2: SQLSTATE 40001", cls: "is-out" }]), note: "The database aborts one of them, here `T2`, with `40001`. One transaction is enough to break the cycle." },
                { stage: rowHTML("Retry T2 from BEGIN", [{ t: "sees 1 doctor on call", c: "is-done" }, { t: "Bob stays", c: "is-done" }]), note: "The application retries the whole transaction. It now reads `Ada = OFF`, so Bob stays on call." },
                { stage: rowHTML("Final", [{ t: "Ada = OFF", c: "is-done" }, { t: "Bob = ON", c: "is-done" }]), note: "<b>Conclusion.</b> A transaction with `rw` edges both in and out is a pivot. SSI aborts one side and readers never block." },
            ]);
        },
    };

    /* ======================================================================
       ADVANCED: UNIT 7 — DISTRIBUTED DATABASES & CONSENSUS (Topics 36–43)
       ====================================================================== */

    VIZ["t36-single-leader-replication"] = {
        title: "Single-Leader WAL Streaming, Session LSN Read-Your-Writes & Fencing Tokens",
        legend: [["lg-done", "caught-up / fenced OK"], ["lg-out", "lagging replica / zombie rejected"], ["lg-act", "routing"]],
        build() {
            const C = (prim, r1, r2, pc = "is-done", c1 = "", c2 = "") => panesHTML([
                { title: "Primary", items: [{ text: prim, cls: pc }] },
                { title: "rep_1", items: [{ text: r1, cls: c1 }] },
                { title: "rep_2", items: [{ text: r2, cls: c2 }] },
            ]);
            return framesFrom([
                { stage: C("LSN 890", "replayed 890", "replayed 890", "", "", ""), note: "Scene: one Primary takes all writes and streams its WAL to two asynchronous replicas. All are at `LSN 890`." },
                { stage: C("bio saved: COMMIT @ 920", "replayed 890", "replayed 890", "is-act"), note: "A user saves a new bio. The Primary fsyncs its WAL and commits at `LSN 920` without waiting for the replicas." },
                { stage: C("LSN 920", "replayed 890 (lagging)", "replayed 925", "is-done", "is-cmp", "is-done"), note: "The WAL streams on. `rep_2` has replayed up to `925`, but `rep_1` is still at `890`." },
                { stage: rowHTML("Session", [{ t: "min_lsn = 920", c: "is-act" }]), note: "The commit reply stores `min_lsn = 920` in the user's session. The next read must be at least this new." },
                { stage: C("not needed", "890 is below 920: skip", "925 is 920 or more: read", "", "is-cmp", "is-done"), note: "The router skips `rep_1` and reads from `rep_2`. The user sees the new bio, and the Primary is spared." },
                { stage: C("frozen (long pause)", "replayed 920", "promoted: epoch 2", "is-cmp", "", "is-act"), note: "Later the old Primary freezes. The orchestrator promotes `rep_2` to Primary with epoch `2`." },
                { stage: rowHTML("Storage", [{ t: "max_token = 2", c: "is-done" }]), note: "The new Primary writes with fencing token `2`, and the storage remembers the highest token seen." },
                { stage: listHTML("Old Primary wakes up", [{ text: "write with token 1: 1 is below 2: rejected", cls: "is-out" }]), note: "The old Primary still believes it is the leader and sends a delayed write with token `1`. The storage rejects it." },
                { stage: rowHTML("Guarantees", [{ t: "read your writes", c: "is-done" }, { t: "no split-brain writes", c: "is-done" }]), note: "<b>Conclusion.</b> Route reads by `min_lsn` to hide replica lag, and use growing fencing tokens so a paused old leader cannot write." },
            ]);
        },
    };

    VIZ["q36-read-your-writes-lsn"] = {
        title: "Post-Write Read Routing (Write LSN = 920): Blind Round-Robin vs Causal LSN Gate",
        legend: [["lg-out", "stale avatar bug!"], ["lg-done", "guaranteed >= LSN 920"]],
        options: [
            { value: "lsn", label: "Optimal: replica_lsn >= user_last_write_lsn (Else Primary)" },
            { value: "rr", label: "Baseline: Blind Round-Robin Across Async Replicas" },
        ],
        build(opt = "lsn") {
            const R = (a, b, ac = "", bc = "") => panesHTML([
                { title: "rep_1", items: [{ text: a, cls: ac }] },
                { title: "rep_2", items: [{ text: b, cls: bc }] },
            ]);
            if (opt === "rr") {
                return framesFrom([
                    { stage: R("LSN 890", "LSN 890"), note: "Scene: two asynchronous replicas. A load balancer sends reads to them in turn and knows nothing about lag." },
                    { stage: rowHTML("Primary", [{ t: "new avatar: COMMIT @ LSN 920", c: "is-done" }]), note: "A user uploads a new avatar. The Primary commits it at `LSN 920`." },
                    { stage: R("replayed 890", "replayed 925", "is-cmp", "is-done"), note: "A moment later `rep_2` has the change (`925`), but `rep_1` is still at `890`." },
                    { stage: rowHTML("GET #1", [{ t: "round-robin picks rep_1", c: "is-act" }]), note: "The page reloads. Request `0` goes to `replicas[0 % 2]`, which is `rep_1`." },
                    { stage: listHTML("Response from rep_1", [{ text: "old avatar", cls: "is-out" }]), note: "`rep_1` answers from `LSN 890` and returns the old avatar. The user thinks the upload failed." },
                    { stage: rowHTML("GET #2: rep_2", [{ t: "new avatar", c: "is-done" }]), note: "Another reload goes to `rep_2` and shows the new avatar." },
                    { stage: listHTML("GET #3: rep_1", [{ text: "old avatar again", cls: "is-out" }]), note: "The next one goes to `rep_1` again. The picture seems to jump back in time." },
                    { stage: listHTML("Broken promise", [{ text: "read-your-writes fails on about half the reloads", cls: "is-out" }]), note: "<b>Conclusion.</b> Blind round-robin shows replication lag to users. The router must compare each replica's LSN with the user's last write." },
                ]);
            }
            return framesFrom([
                { stage: R("replayed 890", "replayed 925"), note: "Scene: the router keeps the `replay_lsn` of every replica: `rep_1 = 890` and `rep_2 = 925`." },
                { stage: rowHTML("Primary", [{ t: "new avatar: COMMIT @ LSN 920", c: "is-done" }]), note: "A user uploads a new avatar, committed at `LSN 920`." },
                { stage: rowHTML("Session", [{ t: "last_write_lsn = 920", c: "is-act" }]), note: "The write response stores `last_write_lsn = 920` in the user's session cookie." },
                { stage: R("890 is below 920: no", "replayed 925", "is-cmp", "is-act"), note: "On the next GET the router checks `rep_1` first. `890` is less than `920`, so it is skipped." },
                { stage: R("890 is below 920: no", "925 is 920 or more: yes", "is-cmp", "is-done"), note: "`rep_2` has `925`, which is enough. The read goes to `rep_2`." },
                { stage: rowHTML("Second write", [{ t: "last_write_lsn = 950", c: "is-act" }]), note: "The user writes again, at `LSN 950`, and reads at once." },
                { stage: rowHTML("Fallback", [{ t: "890 and 925 are both below 950", c: "is-cmp" }, { t: "read from primary", c: "is-done" }]), note: "No replica is new enough, so the router uses the `primary`. It is slower for the Primary but never stale." },
                { stage: R("replayed 955", "replayed 960", "is-done", "is-done"), note: "A little later both replicas pass `950`, so reads move back to them." },
                { stage: rowHTML("Rule", [{ t: "replay_lsn >= last_write_lsn, else primary", c: "is-done" }]), note: "<b>Conclusion.</b> LSN-gated routing gives read-your-writes and still sends most reads to replicas." },
            ]);
        },
    };

    VIZ["t37-dynamo-quorum-overlap"] = {
        title: "Leaderless Quorum Math (N = 3, W = 2, R = 2 => W + R > N) & Read Repair",
        legend: [["lg-done", "v4='paid' overlap"], ["lg-cmp", "stale v3 -> Read Repair"], ["lg-act", "quorum coordinator"]],
        build() {
            const N = (a, b, c, marks) => stripHTML([a, b, c], marks, { 0: "Node 1", 1: "Node 2", 2: "Node 3" });
            return framesFrom([
                { stage: N("v3 pending", "v3 pending", "v3 pending", {}), note: "Scene: `N = 3` replicas hold the same order status, `v3 = 'pending'`. There is no leader." },
                { stage: N("v4 paid?", "v4 paid?", "v4 paid?", { 0: "is-active", 1: "is-active", 2: "is-active" }), note: "A coordinator sends the write `v4 = 'paid'` to all three replicas. It needs `W = 2` acks." },
                { stage: N("v4 paid (ACK)", "v3 (missed)", "v4 paid (ACK)", { 0: "is-done", 1: "is-cmp", 2: "is-done" }), note: "`Node 2` misses the message. Two acks arrive, so the write succeeds." },
                { stage: N("v4 paid (poll)", "v3 (poll)", "not asked", { 0: "is-active", 1: "is-active", 2: "is-out" }), note: "A read needs `R = 2` answers. Here it asks `Node 1` and `Node 2`." },
                { stage: rowHTML("Overlap", [{ t: "W + R = 4 > N = 3", c: "is-act" }, { t: "at least 1 node has v4", c: "is-done" }]), note: "Two writers and two readers out of three nodes must share at least `W + R - N = 1` node. So one answer has `v4`." },
                { stage: rowHTML("Compare versions", [{ t: "max(v4, v3) = v4 'paid'", c: "is-done" }]), note: "The coordinator picks the higher version and returns `'paid'` to the client." },
                { stage: N("v4 paid", "v4 sent to Node 2", "v4 paid", { 0: "is-done", 1: "is-active", 2: "is-done" }), note: "**Read repair:** the coordinator also sends `v4` to the stale `Node 2`." },
                { stage: N("v4 paid", "v4 paid", "v4 paid", { 0: "is-done", 1: "is-done", 2: "is-done" }), note: "All three replicas agree again. Keys that nobody reads are repaired by background Merkle tree comparison." },
                { stage: rowHTML("Rule", [{ t: "W + R > N", c: "is-done" }]), note: "<b>Conclusion.</b> `W + R > N` makes every read overlap the last completed write, and read repair heals the replica that missed it." },
            ]);
        },
    };

    VIZ["q37-quorum-read-repair"] = {
        title: "N = 3 Quorum Tuning: Weak (W=1, R=1) vs Strict Quorum (W=2, R=2)",
        legend: [["lg-out", "stale 'pending'"], ["lg-done", "fresh 'paid' + repair ['n2']"]],
        options: [
            { value: "strict", label: "Optimal: W = 2, R = 2 (W + R = 4 > 3 Overlap)" },
            { value: "weak", label: "Baseline: W = 1, R = 1 (W + R = 2 <= 3 Stale Read)" },
        ],
        build(opt = "strict") {
            const N = (a, b, c, marks) => stripHTML([a, b, c], marks, { 0: "n1", 1: "n2", 2: "n3" });
            const old = "v3 pending";
            const nu = "v4 paid";
            if (opt === "weak") {
                return framesFrom([
                    { stage: N(old, old, old, {}), note: "Scene: `N = 3` replicas, all at `v3 = 'pending'`. This setup uses `W = 1` and `R = 1`." },
                    { stage: N(nu, old, old, { 0: "is-active" }), note: "The write of `v4 = 'paid'` reaches `n1`. Its copies to `n2` and `n3` are still on the way." },
                    { stage: rowHTML("Write result", [{ t: "1 ack is enough (W = 1): success", c: "is-done" }]), note: "With `W = 1`, one ack is enough, so the client is told that the write succeeded." },
                    { stage: N("not asked", "v3 (poll)", "not asked", { 0: "is-out", 1: "is-active", 2: "is-out" }), note: "A read with `R = 1` asks only one node, and it picks `n2`." },
                    { stage: rowHTML("Overlap check", [{ t: "W + R = 2, not above N = 3", c: "is-cmp" }]), note: "The write set `{n1}` and the read set `{n2}` share no node. `strict_overlap` is `False`." },
                    { stage: listHTML("Returned", [{ text: "stale 'pending' (v3)", cls: "is-out" }]), note: "The client gets `'pending'` although the payment was already confirmed." },
                    { stage: rowHTML("Repair list", [{ t: "[] : only one version seen", c: "is-cmp" }]), note: "The coordinator saw just one answer, so it cannot notice that `n2` is behind. No read repair happens." },
                    { stage: listHTML("Worse case", [{ text: "n1's disk dies before copying", cls: "is-out" }, { text: "v4 is lost", cls: "is-out" }]), note: "If `n1` is lost before the copies arrive, the confirmed write is gone for good." },
                    { stage: rowHTML("Result", [{ t: "(False, 'pending', [])", c: "is-cmp" }]), note: "<b>Conclusion.</b> When `W + R` is not above `N`, you get low latency but reads can be stale." },
                ]);
            }
            return framesFrom([
                { stage: N(old, old, old, {}), note: "Scene: `N = 3` replicas, all at `v3 = 'pending'`. This setup uses `W = 2` and `R = 2`." },
                { stage: N(nu, old, nu, { 0: "is-done", 1: "is-cmp", 2: "is-done" }), note: "`v4 = 'paid'` is stored on `n1` and `n3`. `n2` misses it. Two acks meet `W = 2`." },
                { stage: N("v4 (poll)", "v3 (poll)", "not asked", { 0: "is-active", 1: "is-active", 2: "is-out" }), note: "The read asks `R = 2` replicas: `n1` and `n2`." },
                { stage: tableHTML(["node", "version", "value"], [["n1", "4", "paid"], ["n2", "3", "pending"]], { 0: "is-done", 1: "is-cmp" }), note: "The two answers differ. Because `2 + 2 > 3`, at least one of them had to be in the write set: here `n1`." },
                { stage: rowHTML("Resolve", [{ t: "max_ver = 4: 'paid'", c: "is-done" }]), note: "The coordinator keeps the value with the highest version." },
                { stage: rowHTML("Stale nodes", [{ t: "n2 (3 is below 4)", c: "is-cmp" }]), note: "Every node with a lower version goes on the repair list: `['n2']`." },
                { stage: rowHTML("To the client", [{ t: "'paid'", c: "is-done" }]), note: "The client gets `'paid'`." },
                { stage: N(nu, nu, nu, { 0: "is-done", 1: "is-done", 2: "is-done" }), note: "Read repair writes `v4` to `n2`, so all three replicas match." },
                { stage: rowHTML("Result", [{ t: "(True, 'paid', ['n2'])", c: "is-done" }]), note: "<b>Conclusion.</b> `W = 2, R = 2` on `N = 3` survives one dead node and still reads the latest completed write." },
            ]);
        },
    };

    VIZ["t38-version-vectors-and-crdts"] = {
        title: "Version Vector Causality Detection & Idempotent PN-Counter CRDT Merge",
        legend: [["lg-act", "comparing vectors"], ["lg-cmp", "concurrent sibling conflict"], ["lg-done", "converged CRDT"]],
        build() {
            const V = (v1, v2, rel, mark) => tableHTML(["Vector 1", "Vector 2", "relation"], [[v1, v2, rel]], mark ? { 0: mark } : {});
            const G = (rows, marks) => tableHTML(["counter", "P (adds)", "N (removes)", "value"], rows, marks);
            const r1 = ["replica 1", "A:10, B:3", "A:2, B:0", "11"];
            const r2 = ["replica 2", "A:8, B:7", "A:2, B:1", "12"];
            return framesFrom([
                { stage: rowHTML("Each value carries a vector", [{ t: "{A: 1, B: 1}", c: "is-act" }]), note: "Scene: replicas `A` and `B` both accept writes. Every value carries one counter per replica." },
                { stage: V("{A:1, B:1}", "{A:1, B:2}", "compare", "is-act"), note: "First pair: `B` read `{A:1, B:1}`, changed the value and raised its own counter." },
                { stage: V("{A:1, B:1}", "{A:1, B:2}", "V1 before V2", "is-done"), note: "No counter of V1 is higher than in V2. So V2 saw V1 and may safely overwrite it." },
                { stage: V("{A:2, B:1}", "{A:1, B:2}", "compare", "is-act"), note: "Second pair: `A` and `B` each wrote without seeing the other." },
                { stage: V("{A:2, B:1}", "{A:1, B:2}", "concurrent", "is-cmp"), note: "`A` is higher in V1 (`2 > 1`) and `B` is higher in V2 (`2 > 1`). Neither wins: a real conflict, found without any clock." },
                { stage: G([r1, r2], { 0: "is-cmp", 1: "is-cmp" }), note: "A PN-Counter CRDT merges such conflicts by itself. It keeps adds (`P`) and removes (`N`) per replica. The two copies show `11` and `12`." },
                { stage: G([r1, r2, ["merge P", "A:10, B:7", "", ""]], { 2: "is-act" }), note: "Merge takes the higher number for each replica. For `P`: `max(10, 8) = 10` and `max(3, 7) = 7`." },
                { stage: G([r1, r2, ["merged", "A:10, B:7", "A:2, B:1", "14"]], { 2: "is-done" }), note: "`N` merges the same way to `A:2, B:1`. The value is `(10 + 7) - (2 + 1) = 14`." },
                { stage: G([["merged", "A:10, B:7", "A:2, B:1", "14"], ["replica 2 again", "A:8, B:7", "A:2, B:1", "12"], ["merged", "A:10, B:7", "A:2, B:1", "14"]], { 1: "is-cmp", 2: "is-done" }), note: "The network delivers the same message twice. `max()` changes nothing, so the value stays `14`." },
                { stage: rowHTML("Result", [{ t: "vectors find conflicts", c: "is-done" }, { t: "CRDT merge settles them", c: "is-done" }]), note: "<b>Conclusion.</b> Version vectors tell causal updates from concurrent ones, and a CRDT merge gives the same result in any order, even with retries." },
            ]);
        },
    };

    VIZ["q38-version-vector-compare"] = {
        title: "Conflict Detection Under +50 ms Clock Skew: Wall-Clock LWW vs Version Vectors",
        legend: [["lg-out", "causal write dropped!"], ["lg-done", "accurate causal/concurrent order"]],
        options: [
            { value: "vv", label: "Optimal: Logical Per-Replica Version Vectors" },
            { value: "lww", label: "Baseline: Wall-Clock Timestamp Last-Write-Wins" },
        ],
        build(opt = "vv") {
            const T = (rows, marks) => tableHTML(["write", "node", "stamp", "value"], rows, marks);
            if (opt === "lww") {
                const w1 = ["1", "A", "t = 1050", "draft_1"];
                const w2 = ["2", "B", "t = 1010", "final_2"];
                return framesFrom([
                    { stage: rowHTML("Clocks", [{ t: "A: 50 ms fast", c: "is-cmp" }, { t: "B: correct", c: "is-done" }]), note: "Scene: the database keeps the write with the highest wall-clock time (**Last-Write-Wins**). The clock of node `A` is `50 ms` fast." },
                    { stage: T([w1], { 0: "is-act" }), note: "The user saves `'draft_1'` on `A` at real time `1000`. `A` stamps it `1050`." },
                    { stage: rowHTML("User reads", [{ t: "'draft_1'", c: "is-act" }]), note: "The user reads the draft and edits it. So the next write depends on the first one." },
                    { stage: T([w1, w2], { 1: "is-act" }), note: "`10 ms` later the edit `'final_2'` reaches node `B`, which stamps the true time `1010`." },
                    { stage: rowHTML("Compare", [{ t: "max(1050, 1010) = 1050", c: "is-cmp" }]), note: "When the replicas sync, only the timestamps are compared. The older write has the bigger one." },
                    { stage: T([w1, w2], { 0: "is-done", 1: "is-out" }), note: "`'draft_1'` wins and `'final_2'` is thrown away." },
                    { stage: listHTML("What the user sees", [{ text: "'draft_1' is back", cls: "is-out" }, { text: "no error, no conflict flag", cls: "is-out" }]), note: "The edit disappears silently. Nothing in the logs says that data was lost." },
                    { stage: listHTML("Root cause", [{ text: "time of day is not causal order", cls: "is-out" }]), note: "<b>Conclusion.</b> Wall-clock LWW can drop a newer write when server clocks differ. Use logical version vectors for data you edit." },
                ]);
            }
            const w1 = ["1", "A", "{A:1, B:0}", "draft_1"];
            const w2 = ["2", "B", "{A:1, B:1}", "final_2"];
            return framesFrom([
                { stage: rowHTML("Vector", [{ t: "{A: 0, B: 0}" }]), note: "Scene: each value carries one logical counter per node. Wall clocks are not used, so `A` being `50 ms` fast does not matter." },
                { stage: T([w1], { 0: "is-act" }), note: "The user saves `'draft_1'` on `A`. `A` raises its own counter: `V1 = {A:1, B:0}`." },
                { stage: rowHTML("User reads", [{ t: "'draft_1' + context {A:1, B:0}", c: "is-act" }]), note: "A read returns the value together with its vector." },
                { stage: T([w1, w2], { 1: "is-act" }), note: "The user sends the edit to `B` with that vector. `B` raises its counter: `V2 = {A:1, B:1}`." },
                { stage: rowHTML("Compare", [{ t: "A: 1 <= 1", c: "is-done" }, { t: "B: 0 <= 1", c: "is-done" }]), note: "Each counter is compared on its own. No counter of V1 is higher than in V2." },
                { stage: T([w1, w2], { 0: "is-out", 1: "is-done" }), note: "The result is `v1_before_v2`: V2 saw V1, so `'final_2'` replaces the draft correctly." },
                { stage: tableHTML(["V1", "V2", "result"], [["{A:2, B:1}", "{A:1, B:2}", "concurrent_conflict"]], { 0: "is-cmp" }), note: "Contrast: here each side is higher in one counter. Neither saw the other." },
                { stage: rowHTML("Conflict handling", [{ t: "keep both siblings", c: "is-cmp" }, { t: "merge them", c: "is-done" }]), note: "The database keeps both values, or merges them with a CRDT, instead of dropping one." },
                { stage: rowHTML("Result", [{ t: "no lost edit", c: "is-done" }]), note: "<b>Conclusion.</b> Version vectors record what each write had seen, so they are safe from clock skew." },
            ]);
        },
    };

    VIZ["t39-consistent-hashing-ring"] = {
        title: "Scaling 4 -> 5 Shards: Modulo hash(k) % N (80% Churn) vs Consistent Hashing Ring (21.6%)",
        legend: [["lg-out", "80.0% keys moved"], ["lg-done", "21.6% keys moved (~1/5 optimum)"]],
        build() {
            const ring = (cells, marks) => rowHTML("Part of the ring", stripHTML(cells, marks));
            const base = ["n0 @100", "n2 @300", "n1 @500", "n3 @700"];
            const added = ["n0 @100", "n4 @270", "n2 @300", "n1 @500", "n4 @600", "n3 @700"];
            const keys = (rows, marks) => tableHTML(["key hash", "before", "after adding n4"], rows, marks);
            return framesFrom([
                { stage: rowHTML("Cluster", [{ t: "n0" }, { t: "n1" }, { t: "n2" }, { t: "n3" }]), note: "Scene: `2,000` keys are spread over `4` shards, and a fifth shard `n4` must be added." },
                { stage: listHTML("Naive: hash(k) % N", [{ text: "4 -> 5 nodes moves 80.0% of keys", cls: "is-out" }]), note: "With `hash(k) % N`, changing `N` from `4` to `5` changes the result for most keys. That is a storm of copies and cache misses." },
                { stage: ring(base, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "**Consistent hashing** puts nodes on a hash circle. This picture uses small example numbers. A real node gets `64` virtual tokens, `256` in total here." },
                { stage: keys([["80", "n0", ""], ["250", "n2", ""], ["420", "n1", ""], ["650", "n3", ""]], { 1: "is-act" }), note: "A key belongs to the next token clockwise. Hash `250` walks to `n2 @300`." },
                { stage: ring(added, { 1: "is-active", 4: "is-active" }), note: "Adding `n4` only inserts its tokens between the existing ones. No old token moves." },
                { stage: keys([["80", "n0", "n0"], ["250", "n2", "n4"], ["420", "n1", "n1"], ["650", "n3", "n3"]], { 1: "is-act" }), note: "Hash `250` now meets `n4 @270` first, so only this key moves. The others keep their owner." },
                { stage: rowHTML("Full test, 2,000 keys", [{ t: "432 move (21.6%), all to n4", c: "is-done" }, { t: "1,568 stay", c: "is-done" }]), note: "With `64` tokens per node, `21.6%` of the keys move, near the ideal `1/5`. No key moves between `n0` to `n3`." },
                { stage: listHTML("One hot key", [{ text: "'viral_post': 100,000 writes/s on one shard", cls: "is-out" }]), note: "Hashing cannot split a single key. One celebrity post still lands on one shard." },
                { stage: rowHTML("Salted keys", [{ t: "viral_post#0 ... viral_post#15", c: "is-done" }]), note: "Add a salt: writes spread over `16` sub-keys, about `6,250` per second each. A read adds the `16` parts together." },
                { stage: rowHTML("Result", [{ t: "ring: small rebalance", c: "is-done" }, { t: "salting: no hot key", c: "is-done" }]), note: "<b>Conclusion.</b> Consistent hashing with virtual nodes moves only about `1/N` of the keys, and salting splits one hot key." },
            ]);
        },
    };

    VIZ["q39-modulo-vs-consistent-hash"] = {
        title: "Shard Rebalance Key Movement (2,000 Keys, 4 -> 5 Nodes): Modulo vs 64-vnode Ring",
        legend: [["lg-out", "1,600 keys moved (80%)"], ["lg-done", "432 keys moved (21.6%)"]],
        options: [
            { value: "ring", label: "Optimal: 64-vnode Consistent Hashing Ring (21.6%)" },
            { value: "mod", label: "Baseline: fnv1a_32(key) % N Modulo Sharding (80.0%)" },
        ],
        build(opt = "ring") {
            if (opt === "mod") {
                const T = (rows, marks) => tableHTML(["hash(k)", "h % 4", "h % 5", "moved?"], rows, marks);
                const a = ["12", "0", "2", "yes"], b = ["13", "1", "3", "yes"], c = ["14", "2", "4", "yes"], d = ["15", "3", "0", "yes"], e = ["20", "0", "0", "no"];
                return framesFrom([
                    { stage: rowHTML("Cluster", [{ t: "n0" }, { t: "n1" }, { t: "n2" }, { t: "n3" }]), note: "Scene: `2,000` keys live on `4` nodes. A key's node is `hash(k) % 4`." },
                    { stage: T([a], { 0: "is-act" }), note: "A fifth node is added, so the formula becomes `% 5`. Hash `12` moves from node `0` to node `2`." },
                    { stage: T([a, b], { 1: "is-act" }), note: "Hash `13` moves from `1` to `3`. Both are old nodes: they trade data with each other." },
                    { stage: T([a, b, c], { 2: "is-act" }), note: "Hash `14` moves to the new node `4`. This is the only kind of move that helps." },
                    { stage: T([a, b, c, d], { 3: "is-act" }), note: "Hash `15` moves from `3` to `0`, again between old nodes." },
                    { stage: T([a, b, c, d, e], { 4: "is-done" }), note: "Hash `20` stays. Only `4` of every `20` hash values give the same result for `% 4` and `% 5`." },
                    { stage: barsHTML([1600, 400], { 0: "is-out", 1: "is-done" }), note: "Over all `2,000` keys: `1,600` move (`80.0%`, left bar) and only `400` stay (right bar)." },
                    { stage: listHTML("Effect on a live system", [{ text: "cache misses on 80% of keys", cls: "is-out" }, { text: "old nodes copy data to each other", cls: "is-out" }]), note: "Every node sends and receives data at once, while it still serves traffic." },
                    { stage: listHTML("Verdict", [{ text: "80.0% of keys move", cls: "is-out" }]), note: "<b>Conclusion.</b> `hash(key) % N` moves most keys when `N` changes, so it is a bad fit for clusters that grow." },
                ]);
            }
            const ring = (cells, marks) => rowHTML("Part of the ring", stripHTML(cells, marks));
            const base = ["n0 @100", "n2 @300", "n1 @500", "n3 @700"];
            const added = ["n0 @100", "n4 @270", "n2 @300", "n1 @500", "n4 @600", "n3 @700"];
            return framesFrom([
                { stage: rowHTML("Cluster", [{ t: "n0" }, { t: "n1" }, { t: "n2" }, { t: "n3" }]), note: "Scene: the same `2,000` keys on `4` nodes, now placed on a hash circle." },
                { stage: ring(base, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "Each node is hashed `64` times, giving `256` sorted tokens. The picture shows a few, with small example numbers." },
                { stage: rowHTML("Lookup", [{ t: "key hash 250", c: "is-act" }, { t: "next token: n2 @300", c: "is-done" }]), note: "A binary search (`bisect_left`) finds the first token at or after the key's hash. That node owns the key." },
                { stage: ring(added, { 1: "is-active", 4: "is-active" }), note: "Node `n4` joins and adds its `64` tokens, so the ring has `320`." },
                { stage: rowHTML("Same lookup", [{ t: "key hash 250", c: "is-act" }, { t: "next token: n4 @270", c: "is-done" }]), note: "Hash `250` now meets `n4` first. This key moves from `n2` to `n4`." },
                { stage: rowHTML("Another key", [{ t: "key hash 420" }, { t: "still n1 @500", c: "is-done" }]), note: "Keys with no new token in front of them keep their owner and their cache." },
                { stage: barsHTML([1568, 432], { 0: "is-done", 1: "is-active" }), note: "Measured: `1,568` keys stay (left bar) and only `432` move (right bar), which is `21.6%`." },
                { stage: rowHTML("Where the moved keys go", [{ t: "all to n4", c: "is-done" }, { t: "none between n0..n3", c: "is-done" }]), note: "Each old node gives a small share to `n4`, and they exchange nothing with each other." },
                { stage: rowHTML("Verdict", [{ t: "21.6% moved (ideal about 20%)", c: "is-done" }]), note: "<b>Conclusion.</b> A ring with virtual nodes moves about `1/5` of the keys for `4 -> 5` nodes, against `80%` for modulo." },
            ]);
        },
    };

    VIZ["t40-2pc-vs-outbox-saga"] = {
        title: "Cross-Service Consistency: Blocking 2PC vs LIFO Saga vs Transactional Outbox",
        legend: [["lg-act", "executing / relaying"], ["lg-out", "failed step -> LIFO undo"], ["lg-done", "atomic outbox + dedup"]],
        options: [
            { value: "outbox", label: "Transactional Outbox + Idempotent Consumer" },
            { value: "saga", label: "Saga Orchestrator: LIFO Reverse Compensations" },
        ],
        build(opt = "outbox") {
            if (opt === "saga") {
                const P = (labels, st, subs) => pipelineSVG(labels, st, subs);
                const f = ["1. reserve_stock", "2. charge_card", "3. ship_label"];
                const S = (items) => rowHTML("Undo stack", items);
                return framesFrom([
                    { stage: listHTML("2PC across services", [{ text: "coordinator crashes after Prepare: row locks stay held", cls: "is-out" }]), note: "Scene: one checkout spans three services. 2PC could hold locks in all of them and freeze them on a crash. A **saga** uses short local commits instead." },
                    { stage: stackHTML(P(f, { 0: "n-act" }, {}), S([{ t: "empty" }])), note: "Step 1 runs as its own local transaction: `reserve_stock`." },
                    { stage: stackHTML(P(f, { 0: "n-done", 1: "n-act" }, { 0: "committed" }), S([{ t: "release_stock", c: "is-act" }])), note: "It commits, so its undo `release_stock` goes on the stack. Then `charge_card` starts." },
                    { stage: stackHTML(P(f, { 0: "n-done", 1: "n-done", 2: "n-act" }, { 1: "committed" }), S([{ t: "release_stock" }, { t: "refund_card", c: "is-act" }])), note: "The charge commits and `refund_card` is pushed. Now `ship_label` runs." },
                    { stage: stackHTML(P(f, { 0: "n-done", 1: "n-done", 2: "n-out" }, { 2: "FAIL" }), S([{ t: "release_stock" }, { t: "refund_card" }])), note: "`ship_label` fails. The first two commits are already visible, so a plain rollback is not possible." },
                    { stage: stackHTML(P(f, { 0: "n-done", 1: "n-act", 2: "n-out" }, { 1: "refund_card" }), S([{ t: "release_stock" }])), note: "The orchestrator takes the top of the stack and runs `refund_card` first (**reverse order**)." },
                    { stage: stackHTML(P(f, { 0: "n-act", 1: "n-idle", 2: "n-out" }, { 0: "release_stock", 1: "refunded" }), S([{ t: "empty" }])), note: "Then it runs `release_stock`. Every undo must be safe to run twice, because it may be retried." },
                    { stage: rowHTML("Final", [{ t: "card refunded", c: "is-done" }, { t: "stock released", c: "is-done" }, { t: "no cross-service locks", c: "is-done" }]), note: "<b>Conclusion.</b> A saga trades isolation for short local commits and undoes finished steps in reverse order." },
                ]);
            }
            const P = (st, subs) => pipelineSVG(["orders DB", "relay", "Kafka", "consumer"], st, subs);
            return framesFrom([
                { stage: P({}, {}), note: "Scene: order `501` (`4900` cents) must be saved, and the warehouse must hear about it." },
                { stage: listHTML("Dual write", [{ text: "COMMIT, then crash before publish(): event lost", cls: "is-out" }]), note: "Writing the database and then calling Kafka is unsafe. A crash between the two loses the event." },
                { stage: panesHTML([{ title: "One local transaction", items: [{ text: "INSERT INTO orders (501, 4900)", cls: "is-done" }, { text: "INSERT INTO outbox ('evt_501')", cls: "is-done" }] }]), note: "**Outbox:** the order row and the event row commit together. Either both exist or neither does." },
                { stage: P({ 0: "n-done", 1: "n-act" }, { 1: "reads outbox" }), note: "A relay (a poller or a WAL reader such as Debezium) picks up `evt_501`." },
                { stage: P({ 0: "n-done", 1: "n-done", 2: "n-act" }, { 2: "evt_501" }), note: "It publishes to Kafka. If the ack is lost, it sends again, so delivery is **at-least-once**." },
                { stage: P({ 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-act" }, { 3: "delivery #1" }), note: "The consumer receives `evt_501` and opens its own transaction." },
                { stage: rowHTML("consumer_seen", [{ t: "insert evt_501: 1 row", c: "is-done" }, { t: "ship order 501", c: "is-done" }]), note: "The insert with `ON CONFLICT DO NOTHING` adds `1` row, so the event is new and the order is shipped." },
                { stage: rowHTML("Delivery #2 (retry)", [{ t: "insert evt_501: 0 rows", c: "is-cmp" }, { t: "duplicate_ignored", c: "is-done" }]), note: "The same event arrives again. The insert adds `0` rows, so nothing is shipped twice." },
                { stage: rowHTML("Result", [{ t: "no lost event", c: "is-done" }, { t: "one shipment", c: "is-done" }]), note: "<b>Conclusion.</b> Outbox plus consumer deduplication gives at-least-once delivery with an effect that happens once." },
            ]);
        },
    };

    VIZ["q40-saga-compensation"] = {
        title: "Step-3 Failure Recovery: Uncompensated RPCs vs LIFO Compensating Saga",
        legend: [["lg-out", "leaked charge & stock!"], ["lg-done", "clean LIFO unwind"]],
        options: [
            { value: "lifo", label: "Optimal: LIFO Reverse Compensation Stack" },
            { value: "none", label: "Baseline: Sequential RPCs Without Compensations" },
        ],
        build(opt = "lifo") {
            const st = ["1. reserve_stock", "2. charge_card", "3. ship_label"];
            const P = (states, subs = {}) => pipelineSVG(st, states, subs);
            if (opt === "none") {
                return framesFrom([
                    { stage: P({}), note: "Scene: checkout calls three services one after another, with no undo actions." },
                    { stage: P({ 0: "n-act" }, { 0: "running" }), note: "`reserve_stock` is sent to the inventory service." },
                    { stage: P({ 0: "n-done" }, { 0: "committed" }), note: "It commits in the inventory database. One item is now held for this order." },
                    { stage: P({ 0: "n-done", 1: "n-act" }, { 1: "running" }), note: "`charge_card` is sent to the billing service." },
                    { stage: P({ 0: "n-done", 1: "n-done" }, { 1: "$49 charged" }), note: "The `$49` charge commits. Other systems and the customer can already see it." },
                    { stage: P({ 0: "n-done", 1: "n-done", 2: "n-out" }, { 2: "503 error" }), note: "`ship_label` fails with `503`, and the code simply stops here." },
                    { stage: rowHTML("Log", [{ t: "do:reserve_stock" }, { t: "do:charge_card" }, { t: "fail:ship_label" }]), note: "The function returns `half_broken`. Nothing remembers how to undo the first two steps." },
                    { stage: listHTML("State left behind", [{ text: "customer paid $49, no parcel", cls: "is-out" }, { text: "stock stays reserved", cls: "is-out" }]), note: "<b>Conclusion.</b> Without compensating actions, a failure in the middle leaves money taken and stock locked." },
                ]);
            }
            const S = (items) => rowHTML("Undo stack", items);
            const a = { t: "release_stock" }, b = { t: "refund_card" };
            return framesFrom([
                { stage: stackHTML(P({}), S([{ t: "empty" }])), note: "Scene: checkout has three steps, and each step comes with an undo action." },
                { stage: stackHTML(P({ 0: "n-done" }, { 0: "do:reserve" }), S([{ ...a, c: "is-act" }])), note: "`reserve_stock` succeeds. Its undo `release_stock` is pushed on the stack." },
                { stage: stackHTML(P({ 0: "n-done", 1: "n-done" }, { 1: "do:charge" }), S([a, { ...b, c: "is-act" }])), note: "`charge_card` succeeds, and `refund_card` is pushed on top." },
                { stage: stackHTML(P({ 0: "n-done", 1: "n-done", 2: "n-out" }, { 2: "fail" }), S([a, b])), note: "`ship_label` fails before it commits, so it needs no undo (`void_label` is not run)." },
                { stage: stackHTML(P({ 0: "n-done", 1: "n-done", 2: "n-out" }), rowHTML("Switch direction", [{ t: "unwind from the top", c: "is-act" }])), note: "The saga stops going forward and reads the stack from the top." },
                { stage: stackHTML(P({ 0: "n-done", 1: "n-act", 2: "n-out" }, { 1: "undo:refund" }), S([a])), note: "First undo: `refund_card`, the newest step." },
                { stage: stackHTML(P({ 0: "n-act", 1: "n-idle", 2: "n-out" }, { 0: "undo:release", 1: "refunded" }), S([{ t: "empty" }])), note: "Second undo: `release_stock`. The stack is now empty." },
                { stage: rowHTML("Log", [{ t: "do:reserve_stock" }, { t: "do:charge_card" }, { t: "fail:ship_label" }, { t: "undo:refund_card", c: "is-done" }, { t: "undo:release_stock", c: "is-done" }]), note: "The result is `aborted_cleanly`, with the full history in the log." },
                { stage: rowHTML("Final", [{ t: "money returned", c: "is-done" }, { t: "stock free", c: "is-done" }]), note: "<b>Conclusion.</b> Undo completed steps in reverse (LIFO) order, and make every undo safe to retry." },
            ]);
        },
    };

    VIZ["t41-raft-log-and-readindex"] = {
        title: "Raft Consensus: Majority Log Commit, (lastTerm, lastIndex) Vote Safety & ReadIndex",
        legend: [["lg-done", "majority committed / safe"], ["lg-out", "rejected stale candidate / minority leader"]],
        build() {
            const tags = { 0: "n1", 1: "n2", 2: "n3", 3: "n4", 4: "n5" };
            const N = (vals, marks) => stripHTML(vals, marks, tags);
            return framesFrom([
                { stage: N(["leader t3, 6", "t3, 6", "t3, 6", "t3, 6", "t3, 6"], { 0: "is-done" }), note: "Scene: `5` Raft nodes. `n1` leads in term `3`, and every log has `6` entries. A majority is `3`." },
                { stage: N(["leader t3", "no leader", "no leader", "no leader", "with n1"], { 1: "is-cmp", 2: "is-cmp", 3: "is-cmp" }), note: "The network splits: `{n1, n5}` on one side and `{n2, n3, n4}` on the other. `n1` still thinks it leads." },
                { stage: N(["leader t3", "vote n4", "vote n4", "asks: term 4", "with n1"], { 1: "is-active", 2: "is-active", 3: "is-active" }), note: "`n4` hears no heartbeat, starts term `4` and asks for votes. Its log is as new as theirs, so it wins `3` of `5`." },
                { stage: listHTML("Election safety check", [{ text: "candidate: 9 entries, lastTerm 2", cls: "is-out" }, { text: "voter: 6 entries, lastTerm 3: vote denied", cls: "is-done" }]), note: "A candidate with a longer but older log would be refused. `lastTerm` is compared first, so committed entries survive." },
                { stage: N(["t3, 6", "t4, 7 sent", "t4, 7 sent", "leader t4, 7", "t3, 6"], { 1: "is-active", 2: "is-active", 3: "is-done", 4: "is-out" }), note: "A write arrives at `n4`. It appends entry `7` (term `4`) and sends it to the others." },
                { stage: N(["not reached", "ACK 7", "ACK 7", "commit = 7", "not reached"], { 1: "is-done", 2: "is-done", 3: "is-done", 0: "is-out", 4: "is-out" }), note: "`n2` and `n3` store it. With `n4` that is `3` of `5`, so `commitIndex = 7`." },
                { stage: listHTML("Read on old leader n1", [{ text: "heartbeat: 2 of 5 answer: read refused", cls: "is-out" }]), note: "A client asks `n1` to read. **ReadIndex** first checks leadership with a heartbeat. Only `n1` and `n5` answer, so `n1` refuses." },
                { stage: rowHTML("Read on leader n4", [{ t: "heartbeat: 3 of 5 answer", c: "is-done" }, { t: "serve data up to 7", c: "is-done" }]), note: "`n4` gets a majority, so it knows it is still the leader and returns the latest value." },
                { stage: N(["follower, 7", "t4, 7", "t4, 7", "leader t4, 7", "follower, 7"], { 3: "is-done" }), note: "The network heals. `n1` sees term `4`, steps down, and `n1` and `n5` copy entry `7`." },
                { stage: rowHTML("Rules", [{ t: "majority commit", c: "is-done" }, { t: "newest log wins votes", c: "is-done" }, { t: "ReadIndex for reads", c: "is-done" }]), note: "<b>Conclusion.</b> Majorities keep committed data safe, and ReadIndex stops a cut-off old leader from serving stale reads." },
            ]);
        },
    };

    VIZ["q41-raft-vote-safety"] = {
        title: "Raft RequestVote Up-to-Dateness: Log-Length Only vs Lexicographic (lastTerm, lastIndex)",
        legend: [["lg-out", "committed data wiped!"], ["lg-done", "Leader Completeness preserved"]],
        options: [
            { value: "raft", label: "Optimal: Lexicographic (candTerm, candIdx) >= (voterTerm, voterIdx)" },
            { value: "len", label: "Baseline: Naive Log-Length Comparison candIdx >= voterIdx" },
        ],
        build(opt = "raft") {
            const hdr = ["log index", "1-5", "6", "7", "8", "9"];
            const A = ["Candidate A", "terms 1,2", "t2", "t2", "t2", "t2"];
            const V = ["Voter", "terms 1,2", "t3", "", "", ""];
            const L = (rows, marks, cells) => tableHTML(hdr, rows, marks, cells);
            if (opt === "len") {
                return framesFrom([
                    { stage: L([A], {}), note: "Scene: candidate A was cut off in term `2` and piled up entries `6` to `9` that no majority ever stored." },
                    { stage: L([A, V], {}, { "2,2": "is-done" }), note: "The rest of the cluster moved to term `3` and **committed** entry `6`. The voter holds it." },
                    { stage: rowHTML("Term 4 election", [{ t: "A asks: my log has 9 entries", c: "is-act" }]), note: "A reconnects and asks for votes in term `4`." },
                    { stage: rowHTML("Buggy check", [{ t: "cand_idx 9 >= voter_idx 6: True", c: "is-cmp" }]), note: "The voter compares only the length of the logs." },
                    { stage: listHTML("Vote", [{ text: "granted to stale candidate A", cls: "is-out" }]), note: "The vote is granted. Voters like this one give A a majority, so it becomes leader." },
                    { stage: L([A, V], { 0: "is-act" }, { "2,2": "is-cmp" }), note: "Followers must copy the leader's log. Entry `6` differs: A has term `2`, the voter has term `3`." },
                    { stage: L([A, ["Voter", "terms 1,2", "t2", "t2", "t2", "t2"]], {}, { "2,2": "is-out" }), note: "The voter removes its committed term `3` entry and takes A's old entries instead." },
                    { stage: listHTML("Damage", [{ text: "a transaction confirmed to the client is gone", cls: "is-out" }]), note: "<b>Conclusion.</b> Log length does not show which log is newer. Comparing it alone can erase committed data." },
                ]);
            }
            return framesFrom([
                { stage: L([A, V], {}, { "2,2": "is-done" }), note: "Scene: the voter holds committed entry `6` from term `3`. Candidate A has `9` entries, all from older terms." },
                { stage: rowHTML("A asks in term 4", [{ t: "(lastTerm 2, lastIndex 9)", c: "is-act" }]), note: "A sends its last log term and last log index with the vote request." },
                { stage: rowHTML("Compare term first", [{ t: "2 < 3", c: "is-cmp" }]), note: "The voter compares `lastLogTerm` first. `2` is older than `3`, so the index `9` does not even matter." },
                { stage: listHTML("Vote for A", [{ text: "denied: False", cls: "is-out" }]), note: "A gets no vote from this node. Every majority contains such a node, so A cannot win." },
                { stage: L([["Candidate B", "terms 1,2", "t3", "", "", ""], V], {}, { "1,2": "is-act", "2,2": "is-done" }), note: "Candidate B comes from the majority side. Its last entry is `6`, from term `3`." },
                { stage: rowHTML("Compare term first", [{ t: "3 = 3: tie", c: "is-act" }]), note: "The last terms are equal, so the index decides." },
                { stage: rowHTML("Then index", [{ t: "6 >= 6", c: "is-done" }]), note: "B's log is at least as long within the same term." },
                { stage: rowHTML("Vote for B", [{ t: "granted: True", c: "is-done" }, { t: "B leads term 4", c: "is-done" }]), note: "The voter grants the vote. B holds the committed entry `6` and leads term `4`." },
                { stage: L([["Leader B", "terms 1,2", "t3", "", "", ""], ["Old node A", "terms 1,2", "t3", "", "", ""]], {}, { "2,2": "is-done" }), note: "A then copies the leader's log: its uncommitted entries `6` to `9` are replaced, and nothing committed is lost." },
                { stage: rowHTML("Rule", [{ t: "(lastTerm, lastIndex), term first", c: "is-done" }]), note: "<b>Conclusion.</b> Comparing term before index means an elected leader always has every committed entry." },
            ]);
        },
    };

    VIZ["t42-aurora-disaggregation-vs-spanner"] = {
        title: "Cloud-Native Storage Disaggregation ('The Log IS the Database') vs Traditional Block I/O",
        legend: [["lg-act", "running step"], ["lg-out", "33,168 B page amplification"], ["lg-done", "1,200 B WAL-only, 4/6 quorum"]],
        build() {
            const nodes = ["AZ1 s1", "AZ1 s2", "AZ2 s3", "AZ2 s4", "AZ3 s5", "AZ3 s6"];
            const all = (v) => Object.fromEntries(nodes.map((_, i) => [i, v]));
            const net = (c, items) => panesHTML([{ title: "Network writes for one 200 B update", items: items.map((t) => ({ text: t, cls: c })) }]);
            const wal = "WAL record: 200 B", fpw = "Full-page image: 8,192 B", page = "Dirty page flush: 8,192 B";
            const store = (marks, label, chips) => stackHTML(cellsHTML(nodes, marks), rowHTML(label, chips));
            return framesFrom([
                { stage: net("is-act", [wal]), note: "Scene: a normal database on network block storage (EBS). One small update changes a row and produces a `200 B` redo record in the WAL." },
                { stage: net("is-out", [wal, fpw]), note: "It is the first change to this page after a checkpoint, so the whole `8,192 B` page is logged too. This full-page image guards against torn pages." },
                { stage: net("is-out", [wal, fpw, page]), note: "Later the checkpointer writes the dirty `8,192 B` page to the data file. That is now `16,584 B` for one update." },
                { stage: stackHTML(net("is-out", [wal, fpw, page]), rowHTML("x 2 mirrors", [{ t: "16,584 x 2 = 33,168 B", c: "is-cmp" }])), note: "The block volume mirrors every write, so `33,168 B` cross the network. The storage sees only blocks; it cannot understand the change." },
                { stage: store({}, "Compute sends", [{ t: "200 B redo only", c: "is-act" }]), note: "Aurora splits compute from storage. The SQL node sends **only the redo record** to `6` storage nodes in `3` Availability Zones. It sends no pages and no full-page images." },
                { stage: store({ 0: "is-done", 1: "is-done", 2: "is-done" }, "Acks so far", [{ t: "3 of 6: not committed yet", c: "is-cmp" }]), note: "The nodes save the record and answer. `3` acks are not enough for a write, so the `COMMIT` still waits." },
                { stage: store({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }, "Acks so far", [{ t: "4 of 6: COMMIT", c: "is-done" }]), note: "The fourth ack arrives and the transaction commits. It does not wait for `s5` and `s6`. All six copies together cost `6 x 200 = 1,200 B`, `27.6x` less than before." },
                { stage: store(all("is-done"), "In the background", [{ t: "storage applies redo and builds 8 KB pages", c: "is-act" }]), note: "The storage nodes apply the redo records to pages by themselves. So compute has no checkpoint flushes, recovery is fast, and read replicas can share the same storage." },
                { stage: store({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-out", 5: "is-out" }, "AZ3 is down", [{ t: "4 copies left: writes go on", c: "is-done" }]), note: "Failure case: one whole zone is lost. `4` copies remain, which is still a write quorum. With one more node lost, writes pause, but the `3 / 6` read quorum keeps the data safe." },
                { stage: panesHTML([{ title: "Disaggregated (Aurora, Neon)", items: [{ text: "1 writer, shared storage", cls: "is-done" }, { text: "write limit = one machine" }] }, { title: "Distributed SQL (Spanner)", items: [{ text: "every node accepts writes", cls: "is-act" }, { text: "each write pays for consensus" }] }]), note: "<b>Conclusion.</b> Shipping the log instead of pages removes most write traffic but keeps one writer. Choose Distributed SQL only when one writer is not enough or several regions must write." },
            ]);
        },
    };

    VIZ["q42-log-is-the-database"] = {
        title: "Network Write Traffic for One 200-Byte Update: Mirrored Block EBS vs Disaggregated WAL",
        legend: [["lg-act", "running step"], ["lg-out", "33,168 bytes"], ["lg-done", "1,200 bytes (27.6x less)"]],
        options: [
            { value: "aurora", label: "Optimal: WAL-Only Storage Disaggregation (6 Copies)" },
            { value: "ebs", label: "Baseline: Mirrored Block Volume (WAL + FPW + Dirty Page)" },
        ],
        build(opt = "aurora") {
            const T = (rows, marks, total, c = "is-cmp") => stackHTML(tableHTML(["sent over the network", "bytes"], rows, marks), rowHTML("Total", [{ t: total, c }]));
            if (opt === "ebs") {
                const r1 = ["WAL redo record", "200"], r2 = ["Full-page image in WAL", "8,192"], r3 = ["Dirty page flush", "8,192"];
                return framesFrom([
                    { stage: T([["nothing yet", "0"]], {}, "0 B"), note: "Scene: one row update of `200 B`, right after a checkpoint. The database runs on a block volume with `2` mirrors. We count every byte sent over the network." },
                    { stage: T([r1], { 0: "is-act" }, "200 B"), note: "The redo record goes to the WAL: `200 B`. This is all the information needed to redo the change." },
                    { stage: T([r1, r2], { 1: "is-act" }, "200 + 8,192 = 8,392 B"), note: "This is the first edit of the page since the checkpoint, so an `8,192 B` full-page image is logged to protect against a torn write." },
                    { stage: T([r1, r2, r3], { 2: "is-act" }, "8,392 + 8,192 = 16,584 B"), note: "Later the checkpointer flushes the dirty heap page to the data file: another `8,192 B` for the same change." },
                    { stage: T([r1, r2, r3, ["Same writes to mirror 2", "16,584"]], { 3: "is-act" }, "16,584 x 2 = 33,168 B", "is-out"), note: "The volume replicates each block write to the second mirror. The total doubles to `33,168 B`." },
                    { stage: stackHTML(barsHTML([33168, 200], { 0: "is-out", 1: "is-done" }), rowHTML("Bars", [{ t: "bytes sent", c: "is-cmp" }, { t: "bytes that carry the change" }])), note: "Compare `33,168 B` sent with the `200 B` that describe the change: about `165x` amplification." },
                    { stage: listHTML("Why so much?", [{ text: "pages are sent, not changes", cls: "is-out" }, { text: "each page is sent twice (WAL image + flush)", cls: "is-out" }, { text: "storage cannot build a page from redo", cls: "is-out" }]), note: "The cause: block storage only knows how to store blocks. The database must ship whole pages to it." },
                    { stage: stackHTML(barsHTML([33168, 1200], { 0: "is-out", 1: "is-done" }), rowHTML("Alternative", [{ t: "WAL only, 6 copies = 1,200 B", c: "is-done" }])), note: "<b>Conclusion.</b> A mirrored block volume sends `33,168 B` for a `200 B` edit. Sending only the redo record to storage that can apply it needs `1,200 B`, even with `6` copies." },
                ]);
            }
            const names = ["s1", "s2", "s3", "s4", "s5", "s6"];
            const R = (n, label, c, m = "is-done") => stackHTML(cellsHTML(names, Object.fromEntries(Array.from({ length: n }, (_, i) => [i, m]))), rowHTML("State", [{ t: label, c }]));
            return framesFrom([
                { stage: R(0, "compute has one 200 B change to store", "is-act"), note: "Scene: the same `200 B` update. Storage is `6` nodes, two in each of `3` Availability Zones (`s1-s2`, `s3-s4`, `s5-s6`)." },
                { stage: stackHTML(rowHTML("Compute RAM", [{ t: "page changed in memory", c: "is-act" }]), rowHTML("To send", [{ t: "redo record 200 B", c: "is-done" }, { t: "full page: not sent", c: "is-ghost" }])), note: "Compute changes the page in RAM and creates a `200 B` redo record. It never sends full-page images or dirty pages." },
                { stage: R(6, "sent: 6 x 200 = 1,200 B", "is-act", "is-active"), note: "The record fans out to all `6` nodes: `6 x 200 = 1,200 B` of network traffic in total." },
                { stage: R(3, "3 of 6 acks: still waiting", "is-cmp"), note: "Three nodes have saved the record. The write quorum is `4`, so the commit is not confirmed yet." },
                { stage: R(4, "4 of 6 acks: COMMIT OK", "is-done"), note: "The fourth ack arrives: `COMMIT` returns. A slow `s5` or `s6` does not delay the client." },
                { stage: R(6, "storage applies redo to its 8 KB pages", "is-done"), note: "Each storage node applies the redo record to its own copy of the page in the background. A later buffer miss reads a ready `8 KB` page." },
                { stage: R(4, "AZ3 lost: 4 copies, writes continue", "is-done"), note: "Failure case: losing a whole zone leaves `4` copies, so the `4 / 6` write quorum still works. One more lost node leaves `3`: writes pause, but reads stay safe." },
                { stage: stackHTML(barsHTML([33168, 1200], { 0: "is-dim", 1: "is-done" }), rowHTML("Copies", [{ t: "mirrored volume: 2", c: "is-cmp" }, { t: "disaggregated: 6", c: "is-done" }])), note: "<b>Conclusion.</b> Shipping redo records instead of `8 KB` blocks cuts network writes from `33,168 B` to `1,200 B` (`27.6x`) while keeping three times as many copies." },
            ]);
        },
    };

    VIZ["t43-cdc-to-iceberg-lakehouse"] = {
        title: "Log-Based WAL CDC -> Apache Iceberg Lakehouse Atomic Manifests & Time Travel",
        legend: [["lg-act", "WAL CDC stream"], ["lg-done", "immutable ACID snapshot"]],
        build() {
            const P = ["OLTP WAL", "Debezium CDC", "Kafka Stream", "Iceberg Files", "Catalog CAS"];
            const cat = (cur, snaps) => panesHTML([{ title: "Catalog pointer", items: [{ text: cur, cls: "is-act" }] }, { title: "Snapshots", items: snaps }]);
            const s2 = { text: "s200: p1, p2", cls: "is-done" };
            return framesFrom([
                { stage: stackHTML(pipelineSVG(P), cat("current = s200", [s2])), note: "Scene: an app writes to an OLTP database. Analysts read an Iceberg table on S3 whose current snapshot `s200` lists files `p1.parquet` and `p2.parquet`." },
                { stage: stackHTML(pipelineSVG(P, { 0: "n-act" }, { 0: "c / u / d logged" }), cat("current = s200", [s2])), note: "Rows are inserted, updated and deleted. Each change is written to the WAL first, including a hard `DELETE`." },
                { stage: stackHTML(pipelineSVG(P, { 0: "n-done", 1: "n-act" }, { 1: "reads the log" }), cat("current = s200", [s2])), note: "Debezium reads the WAL through a replication slot and emits events with `op` = `c`, `u` or `d`. It runs no polling queries against the tables." },
                { stage: stackHTML(pipelineSVG(P, { 0: "n-done", 1: "n-done", 2: "n-act" }, { 2: "ordered, replayable" }), cat("current = s200", [s2])), note: "Kafka keeps the events in order per key. If the writer stops, it continues later from its last offset." },
                { stage: stackHTML(pipelineSVG(P, { 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-act" }, { 3: "new files only" }), cat("current = s200", [s2, { text: "s300 (not published): new files", cls: "is-cmp" }])), note: "The streaming writer collects a small batch and writes **new** Parquet and delete files. Old files are never changed, and readers still see `s200`." },
                { stage: stackHTML(pipelineSVG(P, { 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-done", 4: "n-act" }, { 4: "s200 -> s300" }), cat("current = s300", [s2, { text: "s300: published", cls: "is-done" }])), note: "One atomic compare-and-swap moves the catalog pointer from `s200` to `s300`. Readers see either the whole batch or none of it." },
                { stage: cat("current = s300", [{ text: "old reader: still on s200", cls: "is-cmp" }, { text: "new reader: s300", cls: "is-done" }]), note: "A query that started before the swap keeps its pinned snapshot `s200`. It is not blocked and sees no half-written data." },
                { stage: cat("current = s300", [{ text: "AS OF ts=250 -> s200: p1, p2", cls: "is-act" }, { text: "latest ts=300 -> s300: compacted file", cls: "is-done" }]), note: "Time travel: `AS OF ts = 250` picks the newest snapshot not after `250`, which is `s200`. An audit can repeat an old result while others read the latest data." },
                { stage: listHTML("Keep it healthy", [{ text: "compact small files", cls: "is-cmp" }, { text: "expire old snapshots", cls: "is-cmp" }, { text: "limit WAL kept by the slot", cls: "is-cmp" }]), note: "Watch two costs: streaming creates many small files, and a paused connector makes the slot keep WAL until the primary disk fills (`max_slot_wal_keep_size` limits this)." },
                { stage: stackHTML(pipelineSVG(P, { 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-done", 4: "n-done" }), cat("current = s300", [s2, { text: "s300: published", cls: "is-done" }])), note: "<b>Conclusion.</b> Log-based CDC carries every change, deletes too, and Iceberg publishes each batch with one atomic pointer flip. S3 files gain ACID snapshots and time travel." },
            ]);
        },
    };

    VIZ["q43-cdc-vs-polling"] = {
        title: "Propagating Hard DELETEs to Analytics: updated_at Polling vs Log-Based WAL CDC",
        legend: [["lg-act", "running step"], ["lg-out", "ghost deleted row!"], ["lg-done", "exact mirror {1: 'paid'}"]],
        options: [
            { value: "cdc", label: "Optimal: WAL CDC Stream ('u' + 'd' Events)" },
            { value: "poll", label: "Baseline: SELECT * WHERE updated_at > last_ts" },
        ],
        build(opt = "cdc") {
            const it = (text, cls = "") => ({ text, cls });
            const S = (src, mid, midTitle, mir) => panesHTML([{ title: "OLTP orders", items: src }, { title: midTitle, items: mid, empty: "nothing" }, { title: "Warehouse mirror", items: mir }]);
            const start = [it("1: 'open'"), it("2: 'cancelled'")];
            if (opt === "poll") {
                const Q = "Poll result";
                return framesFrom([
                    { stage: S(start, [], Q, start), note: "Scene: both sides are in sync at `ts = 10`. Every few minutes a job copies rows with `updated_at > last_ts` into the mirror." },
                    { stage: S([it("1: 'paid' (ts=20)", "is-act"), it("2: 'cancelled'")], [], Q, start), note: "Row `1` is updated to `'paid'`, and its `updated_at` becomes `20`." },
                    { stage: S([it("1: 'paid' (ts=20)"), it("row 2 deleted", "is-ghost")], [], Q, start), note: "Row `2` is **hard-deleted**. It leaves the table together with its `updated_at`, so nothing marks that it ever existed." },
                    { stage: S([it("1: 'paid' (ts=20)", "is-act")], [it("(1, 'paid', 20)", "is-act")], Q, start), note: "The job runs `SELECT * FROM orders WHERE updated_at > 10`. It returns only row `1`." },
                    { stage: S([it("1: 'paid' (ts=20)")], [it("(1, 'paid', 20)")], Q, [it("1: 'paid'", "is-done"), it("2: 'cancelled'")]), note: "The job upserts row `1`, so the mirror shows `'paid'`. Updates are copied correctly." },
                    { stage: S([it("1: 'paid' (ts=20)")], [it("row 2: no result", "is-cmp")], Q, [it("1: 'paid'", "is-done"), it("2: 'cancelled' (ghost)", "is-out")]), note: "Nothing told the job to remove row `2`. It stays in the mirror as a **ghost row**." },
                    { stage: S([it("1: 'paid' (ts=20)")], [], "Next poll (> 20)", [it("1: 'paid'", "is-done"), it("2: 'cancelled' (ghost)", "is-out")]), note: "The next poll asks for `updated_at > 20` and gets nothing. Waiting or polling more often never fixes the mirror." },
                    { stage: S([it("{1: 'paid'}", "is-done")], [], "Gap", [it("{1: 'paid', 2: 'cancelled'}", "is-out")]), note: "<b>Conclusion.</b> Polling on `updated_at` copies inserts and updates but cannot see a hard `DELETE`. Reports keep counting rows that no longer exist." },
                ]);
            }
            const W = "WAL events";
            const u = "('u', 1, 'paid')", d = "('d', 2, None)";
            return framesFrom([
                { stage: S(start, [], W, start), note: "Scene: both sides are in sync at `ts = 10`. A CDC connector reads the database log through a logical replication slot." },
                { stage: S([it("1: 'paid'", "is-act"), it("2: 'cancelled'")], [it(u, "is-act")], W, start), note: "Row `1` is updated. The commit is in the WAL, and the connector decodes it as `('u', 1, 'paid')`." },
                { stage: S([it("1: 'paid'"), it("row 2 deleted", "is-ghost")], [it(u), it(d, "is-act")], W, start), note: "Row `2` is hard-deleted. The log records that too: `('d', 2, None)` with the key taken from the replica identity." },
                { stage: S([it("1: 'paid'")], [it(u, "is-act"), it(d)], W, start), note: "The consumer reads the events in commit order. First comes the update of key `1`." },
                { stage: S([it("1: 'paid'")], [it(u, "is-done"), it(d)], W, [it("1: 'paid'", "is-done"), it("2: 'cancelled'")]), note: "For `op = 'u'` it upserts: `mirror[1] = 'paid'`." },
                { stage: S([it("1: 'paid'")], [it(u, "is-done"), it(d, "is-act")], W, [it("1: 'paid'", "is-done"), it("2: 'cancelled'", "is-cmp")]), note: "The next event has `op = 'd'` and key `2`. The consumer must remove that key." },
                { stage: S([it("1: 'paid'")], [it(u, "is-done"), it(d, "is-done")], W, [it("1: 'paid'", "is-done")]), note: "`mirror.pop(2)` removes the row. Applying the same events again gives the same result, so a restart is safe." },
                { stage: S([it("{1: 'paid'}", "is-done")], [], W, [it("{1: 'paid'}", "is-done")]), note: "<b>Conclusion.</b> Log-based CDC sends every change, including hard deletes, in commit order. The mirror matches the source exactly." },
            ]);
        },
    };

    /* ======================================================================
       ADVANCED: UNIT 8 — PRODUCTION OPS, SECURITY & PLAYBOOKS (Topics 44–50)
       ====================================================================== */

    VIZ["t44-rls-multi-tenant-shield"] = {
        title: "Row-Level Security (RLS) + SET LOCAL Multi-Tenant Kernel Shield",
        legend: [["lg-act", "transaction context"], ["lg-done", "tenant=42 allowed"], ["lg-out", "tenant=99 blocked at kernel"]],
        build() {
            const H = ["id", "tenant_id", "cents", "policy"];
            const G = (p1, p2, p3, marks = {}) => tableHTML(H, [["1", "42", "5000", p1], ["2", "99", "88000", p2], ["3", "42", "1200", p3]], marks);
            const ctx = (v, c) => rowHTML("app.tenant_id", [{ t: v, c }]);
            const sql = (t, c = "is-act") => rowHTML("SQL", [{ t, c }]);
            return framesFrom([
                { stage: stackHTML(ctx("not set", "is-ghost"), G("-", "-", "-")), note: "Scene: one `invoices` table holds rows of two tenants. The table has `ENABLE` and `FORCE ROW LEVEL SECURITY` and a policy on `tenant_id`. The app uses a role that cannot bypass it." },
                { stage: stackHTML(ctx("42", "is-act"), sql("BEGIN; SET LOCAL app.tenant_id = '42';"), G("-", "-", "-")), note: "The auth middleware reads the tenant from the login and binds it for this transaction only with `SET LOCAL`." },
                { stage: stackHTML(ctx("42", "is-act"), sql("SELECT id, cents FROM invoices;", "is-cmp"), G("-", "-", "-")), note: "A new endpoint forgets `WHERE tenant_id = 42`. Without a policy this query would return every tenant's rows." },
                { stage: stackHTML(ctx("42", "is-act"), sql("... WHERE tenant_id = 42 (added by the engine)"), G("check", "check", "check")), note: "The engine adds the policy condition to the query itself, so the app cannot forget it." },
                { stage: stackHTML(ctx("42", "is-act"), G("allow", "hidden", "allow", { 0: "is-done", 1: "is-out", 2: "is-done" })), note: "Rows `1` and `3` pass `tenant_id = 42`. Row `2` belongs to tenant `99` and is invisible: the query returns `(1, 5000)` and `(3, 1200)`." },
                { stage: stackHTML(ctx("42", "is-act"), sql("INSERT INTO invoices VALUES (4, 99, 1);", "is-cmp"), listHTML("Result", [{ text: "ERROR: violates row-level security policy", cls: "is-out" }])), note: "Writes are checked too. `WITH CHECK` rejects a new row tagged with tenant `99`, so a bug cannot write into another tenant." },
                { stage: stackHTML(ctx("not set", "is-ghost"), sql("COMMIT;", "is-done"), G("-", "-", "-")), note: "At `COMMIT` or `ROLLBACK` the `SET LOCAL` value disappears. A pooled connection carries nothing to the next request." },
                { stage: stackHTML(ctx("not set", "is-ghost"), sql("SELECT id, cents FROM invoices;", "is-cmp"), G("hidden", "hidden", "hidden", { 0: "is-out", 1: "is-out", 2: "is-out" })), note: "Edge case: a request forgets to set the tenant. `NULLIF(current_setting(...), '')` is `NULL`, no row matches, and nothing leaks. The policy fails closed." },
                { stage: listHTML("Check before you trust it", [{ text: "app role is not superuser, not owner", cls: "is-cmp" }, { text: "FORCE ROW LEVEL SECURITY is on", cls: "is-cmp" }, { text: "views use security_invoker = true", cls: "is-cmp" }]), note: "Superusers and `BYPASSRLS` roles never see the policy, and a normal view owned by one can leak. Always test as the application role." },
                { stage: stackHTML(ctx("42", "is-act"), G("allow", "hidden", "allow", { 0: "is-done", 1: "is-out", 2: "is-done" })), note: "<b>Conclusion.</b> RLS with `SET LOCAL` moves tenant filtering into the database. A missing `WHERE` in app code then returns only the caller's own rows." },
            ]);
        },
    };

    VIZ["q44-rls-policy"] = {
        title: "Unscoped SELECT id, cents FROM invoices: Raw Table vs Session-Scoped RLS Policy",
        legend: [["lg-act", "running step"], ["lg-out", "Tenant 99 leaked!"], ["lg-done", "Tenant 42 isolated"]],
        options: [
            { value: "rls", label: "Optimal: Session-Scoped RLS / Security Barrier Policy" },
            { value: "raw", label: "Baseline: App-Only Filtering (1 Bug Leaks All Tenants)" },
        ],
        build(opt = "rls") {
            const H = ["id", "tenant_id", "cents"];
            const rows = [["1", "42", "5000"], ["2", "99", "88000"], ["3", "42", "1200"]];
            const G = (marks = {}) => tableHTML(H, rows, marks);
            const line = (label, t, c = "is-act") => rowHTML(label, [{ t, c }]);
            const res = (items) => listHTML("Result sent to the caller", items);
            if (opt === "raw") {
                return framesFrom([
                    { stage: G(), note: "Scene: `invoices_raw` holds three rows. Rows `1` and `3` belong to tenant `42`, row `2` to tenant `99`. The database has no policy." },
                    { stage: stackHTML(line("Caller", "logged in as tenant 42"), G()), note: "An HTTP request from tenant `42` arrives. Only the app code knows this; the database does not." },
                    { stage: stackHTML(line("Good code", "SELECT id, cents FROM invoices_raw WHERE tenant_id = 42", "is-done"), G({ 0: "is-done", 2: "is-done" })), note: "Most endpoints add the filter by hand and return only rows `1` and `3`." },
                    { stage: stackHTML(line("New endpoint", "SELECT id, cents FROM invoices_raw", "is-cmp"), G()), note: "One new endpoint omits `WHERE tenant_id = ?`. The SQL is valid and tests with a single tenant still pass." },
                    { stage: stackHTML(line("Scan", "no condition: every row matches"), G({ 0: "is-act", 1: "is-act", 2: "is-act" })), note: "The database reads all three rows. It has no rule that says tenant `42` may not see row `2`." },
                    { stage: res([{ text: "(1, 5000)", cls: "is-done" }, { text: "(2, 88000) belongs to tenant 99", cls: "is-out" }, { text: "(3, 1200)", cls: "is-done" }]), note: "Tenant `42` receives the rival's invoice of `88000` cents. This is a cross-tenant data breach." },
                    { stage: listHTML("Why review is not enough", [{ text: "hundreds of queries", cls: "is-out" }, { text: "each one must remember the filter", cls: "is-out" }, { text: "one miss leaks all tenants", cls: "is-out" }]), note: "The protection depends on every developer, every time. There is no second line of defense." },
                    { stage: stackHTML(G({ 1: "is-out" }), line("Fix", "let the database enforce the tenant", "is-done")), note: "<b>Conclusion.</b> App-only filtering fails open: one missing `WHERE` shows other tenants' rows. Put the rule in the database with RLS or a security view." },
                ]);
            }
            const ctx = (t, c = "is-act") => line("session tenant", t, c);
            return framesFrom([
                { stage: stackHTML(ctx("not set", "is-ghost"), G()), note: "Scene: the same three rows. The app now reads through a policy-protected `invoices` (an RLS policy, or a security view in SQLite)." },
                { stage: stackHTML(ctx("42 (SET LOCAL)"), G()), note: "At the start of the transaction the middleware stores tenant `42` in the session context." },
                { stage: stackHTML(ctx("42"), line("App SQL", "SELECT id, cents FROM invoices;", "is-cmp"), G()), note: "The developer again writes no `WHERE` clause." },
                { stage: stackHTML(ctx("42"), line("Engine runs", "... WHERE tenant_id = 42"), G()), note: "The policy adds `tenant_id = 42` inside the query. The app does not have to remember it." },
                { stage: stackHTML(ctx("42"), G({ 0: "is-done" })), note: "Row `1`: `tenant_id` is `42`, so it is kept." },
                { stage: stackHTML(ctx("42"), G({ 0: "is-done", 1: "is-out" })), note: "Row `2`: `99` does not equal `42`. The row is filtered out before the app can see it." },
                { stage: stackHTML(ctx("42"), G({ 0: "is-done", 1: "is-out", 2: "is-done" })), note: "Row `3`: `tenant_id` is `42`, so it is kept." },
                { stage: stackHTML(res([{ text: "(1, 5000)", cls: "is-done" }, { text: "(3, 1200)", cls: "is-done" }]), ctx("cleared at COMMIT", "is-ghost")), note: "<b>Conclusion.</b> The query returns `[(1, 5000), (3, 1200)]` with no leak, and the context is cleared at `COMMIT`. The database enforces the tenant rule even when app code forgets it." },
            ]);
        },
    };

    VIZ["t45-lock-queue-and-expand-contract"] = {
        title: "The FIFO Lock-Queue Death Spiral vs SET lock_timeout = '2s' & Online DDL",
        legend: [["lg-out", "queued behind the ALTER"], ["lg-act", "running"], ["lg-done", "zero-downtime"]],
        build() {
            const P = ["12s Report", "ALTER TABLE", "App SELECTs", "App INSERTs"];
            const Q = (states, subs) => pipelineSVG(P, states, subs);
            const E = (a, b, c, d, marks) => tableHTML(["deploy", "what happens"], [["1 Expand", a], ["2 Backfill", b], ["3 Switch", c], ["4 Contract", d]], marks);
            const e = ["add new column, write both", "old rows in chunks of 5,000", "read new column, validate", "stop old writes, drop old"];
            return framesFrom([
                { stage: Q({ 0: "n-act" }, { 0: "ACCESS SHARE" }), note: "Scene: a report runs a `12 s` `SELECT` on `orders`. It holds a weak `ACCESS SHARE` lock, and normal traffic of `500 QPS` runs beside it without trouble." },
                { stage: Q({ 0: "n-act", 1: "n-cmp" }, { 0: "ACCESS SHARE", 1: "waits: EXCLUSIVE" }), note: "A deploy runs `ALTER TABLE`, which needs `ACCESS EXCLUSIVE`. That conflicts with the report, so the `ALTER` waits in the lock queue." },
                { stage: Q({ 0: "n-act", 1: "n-cmp", 2: "n-out", 3: "n-out" }, { 1: "waits", 2: "queued", 3: "queued" }), note: "**The trap:** every new `SELECT` and `INSERT` queues behind the waiting `ALTER`, although they would not conflict with the report. By `12 s` about `6,000` requests are stuck." },
                { stage: Q({ 0: "n-act", 1: "n-out", 2: "n-done", 3: "n-done" }, { 1: "gives up at 2s", 2: "flowing", 3: "flowing" }), note: "The cure: `SET lock_timeout = '2s'`. After `2 s` the `ALTER` cancels itself and the queue drains. About `1,000` requests waited, none longer than `2 s`." },
                { stage: Q({ 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-done" }, { 0: "finished", 1: "retry: 1 ms" }), note: "The script sleeps and retries. Once the report is finished the lock is free, and the metadata change takes about `1 ms`." },
                { stage: panesHTML([{ title: "Index", items: [{ text: "CREATE INDEX CONCURRENTLY", cls: "is-done" }, { text: "reads and writes continue" }] }, { title: "Constraint", items: [{ text: "ADD ... NOT VALID (short lock)", cls: "is-done" }, { text: "VALIDATE: scans without blocking writes" }] }]), note: "Slow work needs online forms. They avoid holding a strong lock while the whole table is scanned." },
                { stage: E(e[0], e[1], e[2], e[3], { 0: "is-act" }), note: "Renaming or changing a column takes expand and contract. Deploy 1 adds a nullable column, and the app writes both old and new while reading the old one." },
                { stage: E(e[0], e[1], e[2], e[3], { 0: "is-done", 1: "is-act" }), note: "Backfill old rows in short transactions: `WHERE id > last_id ORDER BY id LIMIT 5000`, with a pause. Autovacuum and replicas can keep up." },
                { stage: E(e[0], e[1], e[2], e[3], { 0: "is-done", 1: "is-done", 2: "is-act" }), note: "When every row is filled, deploy 3 switches reads to the new column and validates constraints online. Rolling back is still easy." },
                { stage: E(e[0], e[1], e[2], e[3], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "<b>Conclusion.</b> Always set `lock_timeout` for DDL, use `CONCURRENTLY` and `NOT VALID`, and change columns by expand and contract with small backfill chunks." },
            ]);
        },
    };

    VIZ["q45-ddl-lock-queue"] = {
        title: "ALTER TABLE Behind a 12s Report (500 QPS): No Timeout vs lock_timeout = 2s",
        legend: [["lg-act", "running"], ["lg-out", "stalled / cancelled"], ["lg-done", "fail-fast retry"]],
        options: [
            { value: "guarded", label: "Optimal: SET lock_timeout = '2s' + Retry Loop" },
            { value: "unbounded", label: "Baseline: Unbounded ALTER TABLE Wait" },
        ],
        build(opt = "guarded") {
            const S = (time, rep, rc, ddl, dc, q, qc) => panesHTML([
                { title: `Report at ${time}`, items: [{ text: rep, cls: rc }] },
                { title: "ALTER TABLE", items: [{ text: ddl, cls: dc }] },
                { title: "App requests (500/s)", items: [{ text: q, cls: qc }] },
            ]);
            if (opt === "unbounded") {
                const run = "holds ACCESS SHARE";
                return framesFrom([
                    { stage: S("t = 0 s", run, "is-act", "not started", "is-ghost", "served normally", "is-done"), note: "Scene: a `12 s` report holds `ACCESS SHARE` on `orders`. Traffic of `500 QPS` is served normally." },
                    { stage: S("t = 0 s+", run, "is-act", "waits for ACCESS EXCLUSIVE", "is-cmp", "served until now", "is-done"), note: "A deploy starts `ALTER TABLE` with no `lock_timeout`. It conflicts with the report and waits, with no limit." },
                    { stage: S("t = 1 s", run, "is-act", "waiting", "is-cmp", "500 queued", "is-out"), note: "New queries line up behind the waiting `ALTER`. After one second `500` requests are stalled." },
                    { stage: S("t = 4 s", run, "is-act", "waiting", "is-cmp", "2,000 queued, pool full", "is-out"), note: "The queue reaches `2,000`. App connection pools fill up with waiting queries, and users see timeouts." },
                    { stage: S("t = 12 s", "about to finish", "is-cmp", "waiting", "is-cmp", "6,000 queued", "is-out"), note: "At `12 s` the count is `500 x 12 = 6,000` stalled requests. The DDL itself has still done nothing." },
                    { stage: S("t = 12 s+", "finished", "is-done", "gets the lock, 1 ms", "is-act", "still queued", "is-cmp"), note: "The report ends. The `ALTER` gets the lock and needs only about `1 ms`." },
                    { stage: S("after", "finished", "is-done", "done", "is-done", "backlog drains", "is-cmp"), note: "Only now can the queued requests run. Many have already timed out and may be retried, which adds more load." },
                    { stage: stackHTML(barsHTML([6000, 1000], { 0: "is-out", 1: "is-done" }), rowHTML("Result", [{ t: "(6000, 12, 'OUTAGE_QUEUED')", c: "is-cmp" }])), note: "<b>Conclusion.</b> Without a timeout, a `1 ms` change stalls `6,000` requests for up to `12 s`. With a `2 s` limit only `1,000` would wait." },
                ]);
            }
            const run = "holds ACCESS SHARE";
            return framesFrom([
                { stage: S("t = 0 s", run, "is-act", "not started", "is-ghost", "served normally", "is-done"), note: "Scene: the same `12 s` report and `500 QPS` of traffic. The migration now runs `SET lock_timeout = '2s'` first." },
                { stage: S("t = 0 s+", run, "is-act", "attempt 1: waiting", "is-cmp", "start to queue", "is-cmp"), note: "Attempt 1 asks for `ACCESS EXCLUSIVE` and must wait. Requests behind it start to queue, as before." },
                { stage: S("t = 2 s", run, "is-act", "cancelled: lock timeout", "is-out", "1,000 waited, max 2 s", "is-cmp"), note: "At `2 s` the statement is cancelled and leaves the lock queue. `500 x 2 = 1,000` requests had to wait." },
                { stage: S("t = 2 s+", run, "is-act", "sleeping 5 s", "is-ghost", "served normally", "is-done"), note: "The queue drains at once. The table is unchanged, and the report keeps running without blocking anyone." },
                { stage: S("t = 7 s", run, "is-act", "attempt 2: waiting", "is-cmp", "queue again", "is-cmp"), note: "The retry loop tries again. The report is still running, so attempt 2 waits too." },
                { stage: S("t = 9 s", run, "is-act", "cancelled again", "is-out", "served normally", "is-done"), note: "Attempt 2 also gives up after `2 s`. Each failed attempt costs at most a `2 s` pause, not an outage." },
                { stage: S("t = 14 s", "finished at 12 s", "is-done", "attempt 3: done in 1 ms", "is-done", "served normally", "is-done"), note: "Attempt 3 starts after the report has ended. The lock is free and the change finishes in about `1 ms`." },
                { stage: stackHTML(barsHTML([6000, 1000], { 0: "is-dim", 1: "is-done" }), rowHTML("Per attempt", [{ t: "(1000, 2, 'DDL_ABORTED_WILL_RETRY')", c: "is-done" }])), note: "<b>Conclusion.</b> `lock_timeout` plus retries turns a long outage into a few short pauses. Use it on every production DDL, with a smaller limit on very busy tables." },
            ]);
        },
    };

    VIZ["t46-pgbouncer-and-ha-failover"] = {
        title: "PgBouncer Transaction Multiplexing (2,000 -> 50 Conns) & Patroni + etcd HA Lease",
        legend: [["lg-act", "active step"], ["lg-done", "healthy multiplexed / fenced HA"], ["lg-out", "failed"]],
        build() {
            const pool = (a, ac, b, bc) => panesHTML([{ title: "2,000 app clients", items: [{ text: a, cls: ac }] }, { title: "PgBouncer (transaction mode)", items: [{ text: b, cls: bc }] }, { title: "PostgreSQL", items: [{ text: "50 backends", cls: "is-done" }] }]);
            const HA = ["Primary", "etcd (3 nodes)", "Standby 1", "HAProxy"];
            return framesFrom([
                { stage: pool("100 ms per request, 2 ms in DB", "is-act", "max 50 server connections", "is-done"), note: "Scene: `2,000` app clients connect to PgBouncer. Each request takes `100 ms`, but its database transaction takes only `2 ms`." },
                { stage: pool("request 7: BEGIN", "is-act", "lends backend #12", "is-act"), note: "When a client sends `BEGIN`, PgBouncer lends it a free Postgres backend for that transaction only." },
                { stage: pool("request 7: COMMIT", "is-done", "backend #12 returned", "is-done"), note: "At `COMMIT` the backend goes back to the pool and serves another client. So `50` backends are enough for `2,000` clients." },
                { stage: pool("SET LOCAL app.tenant_id", "is-act", "no state left on the backend", "is-done"), note: "A backend is shared, so keep settings inside the transaction with `SET LOCAL`. A plain `SET` would stay on the connection and leak to the next client." },
                { stage: pipelineSVG(HA, { 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-done" }, { 0: "holds leader key", 1: "TTL 30s", 2: "streaming", 3: "writes -> Primary" }), note: "High availability: Patroni on the primary keeps renewing a leader key in `etcd` with a `30 s` TTL. A synchronous standby has every committed change." },
                { stage: pipelineSVG(HA, { 0: "n-out", 1: "n-act", 2: "n-done", 3: "n-cmp" }, { 0: "lost etcd quorum", 1: "key not renewed" }), note: "Failure: the primary loses contact with the `etcd` quorum and cannot renew its key." },
                { stage: pipelineSVG(HA, { 0: "n-out", 1: "n-act", 2: "n-done", 3: "n-cmp" }, { 0: "demoted (watchdog)", 1: "TTL running out" }), note: "**Fencing first:** the local watchdog makes the old primary read-only, or resets the machine, **before** the `30 s` TTL ends. Two writable primaries cannot exist." },
                { stage: pipelineSVG(HA, { 0: "n-out", 1: "n-done", 2: "n-act", 3: "n-cmp" }, { 0: "fenced", 1: "key expired", 2: "promoted" }), note: "The key expires, and `etcd` lets the most caught-up standby take it. Patroni promotes `Standby 1`." },
                { stage: pipelineSVG(HA, { 0: "n-out", 1: "n-done", 2: "n-done", 3: "n-done" }, { 2: "new Primary", 3: "writes -> Standby 1" }), note: "HAProxy asks Patroni which node is primary and sends writes there. Old connections break, so the app reconnects and retries with idempotency keys." },
                { stage: listHTML("Production stack", [{ text: "PgBouncer: few backends", cls: "is-done" }, { text: "Patroni + etcd: one writable primary", cls: "is-done" }, { text: "base backup + WAL archive: point-in-time restore", cls: "is-done" }]), note: "<b>Conclusion.</b> Pool connections per transaction, fence before you promote, and keep tested backups. Replicas do not protect against an accidental `DELETE`; point-in-time recovery does." },
            ]);
        },
    };

    VIZ["q46-pgbouncer-multiplex"] = {
        title: "2,000 App Clients (2 ms DB / 100 ms HTTP): Session Mode vs Transaction Mode",
        legend: [["lg-act", "running step"], ["lg-out", "2,000 backends (OOM)"], ["lg-done", "50 backends (optimal)"]],
        options: [
            { value: "tx", label: "Optimal: PgBouncer Transaction Pooling (50 Backends)" },
            { value: "sess", label: "Baseline: Session Pooling (2,000 Backends)" },
        ],
        build(opt = "tx") {
            const S = (a, b, ac = "is-act", bc = "is-act") => panesHTML([{ title: "Clients", items: [{ text: a, cls: ac }] }, { title: "Postgres backends", items: [{ text: b, cls: bc }] }]);
            const calc = (label, t, c = "is-act") => rowHTML(label, [{ t, c }]);
            const time = (marks) => cellsHTML(["2 ms DB", "98 ms app + net"], marks);
            if (opt === "sess") {
                return framesFrom([
                    { stage: S("2,000 web requests", "none yet", "is-act", "is-ghost"), note: "Scene: `2,000` concurrent clients. Each request lasts `100 ms` and spends only `2 ms` in the database." },
                    { stage: S("client 1 connects", "backend 1: pinned to client 1"), note: "In session mode a client keeps its server connection from connect to disconnect." },
                    { stage: S("2,000 connected", "2,000 processes", "is-act", "is-cmp"), note: "So the pool needs one Postgres process for every open client: `2,000` backends." },
                    { stage: time({ 0: "is-done", 1: "is-out" }), note: "Each backend works for `2 ms` of every `100 ms`. It is idle `98%` of the time but stays reserved." },
                    { stage: S("2,000 connected", "2,000 x ~7.5 MB = ~15 GB", "is-act", "is-out"), note: "At about `7.5 MB` each, the processes take about `15 GB` of RAM, mostly for doing nothing." },
                    { stage: stackHTML(barsHTML([2000, 40], { 0: "is-out", 1: "is-act" }), calc("Bars", "open backends vs about 40 busy at once", "is-cmp")), note: "Only about `40` are busy at any moment, yet all `2,000` add to memory use, lock and snapshot bookkeeping, and scheduler work." },
                    { stage: S("client 2,001 and more", "FATAL: too many clients already", "is-cmp", "is-out"), note: "Raising `max_connections` only moves the limit. New app pods add connections until the server refuses them or runs out of memory." },
                    { stage: stackHTML(barsHTML([2000, 50], { 0: "is-out", 1: "is-dim" }), calc("Needed", "50 would be enough", "is-done")), note: "<b>Conclusion.</b> Session pooling ties one backend to each client, so idle clients cost as much as busy ones. It does not scale to thousands of clients." },
                ]);
            }
            return framesFrom([
                { stage: S("2,000 web requests", "to be sized", "is-act", "is-ghost"), note: "Scene: the same `2,000` clients. In transaction mode a client holds a backend only between `BEGIN` and `COMMIT`. How many backends are needed?" },
                { stage: time({ 0: "is-act" }), note: "Look at one request: `2 ms` of database work inside `100 ms` of total time." },
                { stage: stackHTML(time({ 0: "is-done", 1: "is-done" }), calc("Duty cycle", "2 / 100 = 0.02")), note: "The duty cycle is `2 / 100 = 0.02`: a client needs a backend only `2%` of the time." },
                { stage: stackHTML(calc("Duty cycle", "0.02", "is-done"), calc("Busy at once", "2,000 x 0.02 = 40")), note: "On average `2,000 x 0.02 = 40` transactions are active at the same moment." },
                { stage: stackHTML(calc("Busy at once", "40", "is-done"), calc("With headroom", "ceil(40 x 1.25) = 50")), note: "Traffic is not perfectly even, so add `1.25x` headroom: `50` server connections." },
                { stage: S("request 41..50 arrive together", "served by the spare 10", "is-act", "is-done"), note: "A short burst above `40` uses the spare backends. Above `50`, a client waits briefly inside PgBouncer instead of starting a new process." },
                { stage: stackHTML(barsHTML([2000, 50], { 0: "is-dim", 1: "is-done" }), calc("Memory", "~15 GB -> ~375 MB", "is-done")), note: "`50` backends at about `7.5 MB` use about `375 MB`, `40x` less than `2,000` backends." },
                { stage: S("2,000+ clients", "50 backends, mostly busy", "is-done", "is-done"), note: "<b>Conclusion.</b> Size the server pool from active transaction time, not from client count: `ceil(2000 x 2/100 x 1.25) = 50`. Keep transactions short and use `SET LOCAL`." },
            ]);
        },
    };

    VIZ["t47-incident-lock-tree-triage"] = {
        title: "3 AM Production Incident Triage: Lock-Tree Root Blocker & pg_stat_statements Total Load",
        legend: [["lg-out", "root idle-in-tx blocker"], ["lg-act", "diagnosing"], ["lg-done", "cluster recovered"]],
        build() {
            const P = ["PID 203", "PID 201", "PID 105", "PID 88"];
            const L = (s, subs) => pipelineSVG(P, s, subs);
            const Q = (marks) => tableHTML(["query", "calls/min", "mean ms", "total ms/min"], [["nightly_export", "1", "1,500", "1,500"], ["check_session", "25,000", "8", "200,000"], ["list_orders", "400", "15", "6,000"]], marks);
            return framesFrom([
                { stage: listHTML("Alert at 3 AM", [{ text: "requests time out", cls: "is-out" }, { text: "CPU near 100%", cls: "is-out" }, { text: "do not reboot yet", cls: "is-act" }]), note: "Scene: the database is nearly frozen. A reboot would lose the evidence and the warm cache, so we collect facts first." },
                { stage: L({ 0: "n-cmp", 1: "n-cmp", 2: "n-cmp" }, { 0: "waits for 201", 1: "waits for 105", 2: "waits for 88" }), note: "Check 1, locks: `pg_blocking_pids` shows a chain. `203` waits for `201`, which waits for `105`, which waits for `88`." },
                { stage: L({ 0: "n-cmp", 1: "n-cmp", 2: "n-cmp", 3: "n-out" }, { 3: "idle in tx, 9 min" }), note: "`PID 88` waits for nobody. It is `idle in transaction` for `9` minutes and still holds its row lock: the root blocker." },
                { stage: L({ 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-out" }, { 2: "runs", 3: "terminated" }), note: "`pg_terminate_backend(88)` rolls back its transaction and frees the lock. The waiting sessions run one after another. CPU is still high, so keep going." },
                { stage: Q({ 0: "is-act" }), note: "Check 2, load: sorting `pg_stat_statements` by `mean_exec_time` points to `nightly_export`, `1,500 ms`. But it runs once a minute, under `1%` of the total." },
                { stage: Q({ 1: "is-act" }), note: "Sort by `total_exec_time` instead: `check_session` costs `25,000 x 8 = 200,000 ms` per minute, about `96%` of all execution time." },
                { stage: stackHTML(Q({ 1: "is-done" }), rowHTML("Fix", [{ t: "CREATE INDEX CONCURRENTLY: 8 ms -> 0.2 ms", c: "is-done" }])), note: "`EXPLAIN` shows a missing index. Building it online drops the query to about `0.2 ms`, from `200,000` to `5,000 ms` per minute." },
                { stage: tableHTML(["check", "look at"], [["3 bloat", "dead rows, autovacuum"], ["4 XID age", "age(datfrozenxid)"], ["5 checkpoints", "num_requested"], ["6 replication", "slot WAL retention"]], { 0: "is-act", 1: "is-act", 2: "is-act", 3: "is-act" }), note: "Checks 3 to 6 catch the next incident early: table bloat, transaction ID age near `500M`, forced checkpoints, and unused slots that fill the disk." },
                { stage: listHTML("Recovered", [{ text: "lock queue = 0", cls: "is-done" }, { text: "CPU back to normal", cls: "is-done" }, { text: "cache still warm (no restart)", cls: "is-done" }]), note: "<b>Conclusion.</b> Do not reboot blindly. End the root blocker, then fix the query with the largest total time, then check the slow dangers." },
            ]);
        },
    };

    VIZ["q47-root-blocker-finder"] = {
        title: "Lock Dependency Tree [(201->105), (202->105), (203->201), (105->88)]: Leaf Kill vs Root Kill",
        legend: [["lg-act", "being examined"], ["lg-cmp", "waiting"], ["lg-out", "root alive / killed"], ["lg-done", "drains / free"]],
        options: [
            { value: "root", label: "Optimal: Holders - Waiters -> Terminate Root PID [88]" },
            { value: "leaf", label: "Baseline: Kill Timed-Out Leaf Waiters [202, 203]" },
        ],
        build(opt = "root") {
            const tree = (st, subs = {}, extra = "") => {
                const at = { 88: [310, 12], 105: [310, 84], 201: [190, 156], 202: [430, 156], 203: [190, 228] };
                let s = "";
                [[105, 88], [201, 105], [202, 105], [203, 201]].forEach(([w, h]) => {
                    s += arrowHTML(at[w][0] + 70, at[w][1] - 2, at[h][0] + 70 + (at[w][0] - at[h][0]) / 4, at[h][1] + 42, "e-idle");
                });
                Object.entries(at).forEach(([p, [x, y]]) => {
                    s += boxHTML(x, y, 140, 40, `PID ${p}`, st[p] || "n-idle");
                    if (subs[p]) s += capHTML(x + 148, y + 24, subs[p], "start");
                });
                return stackHTML(svgHTML(800, 276, s), extra ? rowHTML("Now", [{ t: extra, c: "is-cmp" }]) : "");
            };
            if (opt === "leaf") {
                return framesFrom([
                    { stage: tree({}, {}, "arrows point from a waiter to its lock holder"), note: "Scene: `201` and `202` wait for `105`, `203` waits for `201`, and `105` waits for `88`." },
                    { stage: tree({ 202: "n-act", 203: "n-act" }, { 202: "timed out", 203: "timed out" }), note: "Alerts show `202` and `203` as slow, timed-out queries. They are the leaves: nobody waits for them." },
                    { stage: tree({ 202: "n-out" }, { 202: "killed" }, "customer of 202 gets an error"), note: "The engineer kills `202`. One customer request fails." },
                    { stage: tree({ 202: "n-out", 203: "n-out" }, { 202: "killed", 203: "killed" }, "customer of 203 gets an error"), note: "Then `203` is killed. Another request fails." },
                    { stage: tree({ 201: "n-cmp", 105: "n-cmp", 202: "n-out", 203: "n-out" }, { 201: "still waits", 105: "still waits" }), note: "Nothing is released: `201` still waits for `105`, and `105` still waits for `88`." },
                    { stage: tree({ 88: "n-act", 105: "n-cmp", 201: "n-cmp", 202: "n-out", 203: "n-out" }, { 88: "idle, holds lock" }), note: "`PID 88` was never touched. It sits idle in its transaction and keeps the row lock." },
                    { stage: tree({ 88: "n-act", 105: "n-cmp", 201: "n-cmp", 202: "n-cmp", 203: "n-cmp" }, { 202: "new session", 203: "new session" }), note: "New requests arrive and queue behind the same chain (the boxes marked new session). The jam grows again." },
                    { stage: tree({ 88: "n-out", 105: "n-cmp", 201: "n-cmp", 202: "n-cmp", 203: "n-cmp" }, { 88: "root still alive" }), note: "<b>Conclusion.</b> Killing leaf waiters costs user errors and frees no lock. Only ending the root holder, `88`, clears the tree." },
                ]);
            }
            const sets = (h, w, extra) => stackHTML(rowHTML("Holders", h), rowHTML("Waiters", w), extra ? rowHTML("Holders - Waiters", [{ t: extra, c: "is-done" }]) : "");
            const ch = (arr, c = "") => arr.map((t) => ({ t: String(t), c }));
            return framesFrom([
                { stage: tree({}, {}, "arrows point from a waiter to its lock holder"), note: "Scene: the edges are `(201, 105)`, `(202, 105)`, `(203, 201)` and `(105, 88)`, each as `(waiter, holder)`." },
                { stage: sets(ch([105, 88, 201], "is-act"), ch(["?"], "is-ghost")), note: "Collect the right side of every edge. The holders are `{88, 105, 201}`." },
                { stage: sets(ch([105, 88, 201]), ch([201, 202, 203, 105], "is-act")), note: "Collect the left side. The waiters are `{105, 201, 202, 203}`." },
                { stage: sets([{ t: "105", c: "is-ghost" }, { t: "88", c: "is-done" }, { t: "201", c: "is-ghost" }], ch([201, 202, 203, 105]), "[88]"), note: "Remove every holder that also waits: `105` and `201`. Only `88` is left. It holds a lock and waits for nobody." },
                { stage: tree({ 88: "n-act", 105: "n-cmp", 201: "n-cmp", 202: "n-cmp", 203: "n-cmp" }, { 88: "root blocker" }), note: "In the tree `88` is the top. All four other sessions wait for it, directly or through others." },
                { stage: tree({ 88: "n-out", 105: "n-done", 201: "n-cmp", 202: "n-cmp", 203: "n-cmp" }, { 88: "terminated", 105: "gets lock" }), note: "Run `SELECT pg_terminate_backend(88);`. Its transaction rolls back and `105` gets the lock." },
                { stage: tree({ 88: "n-out", 105: "n-done", 201: "n-done", 202: "n-done", 203: "n-cmp" }, { 105: "committed" }), note: "`105` finishes and commits, so `201` and `202` can continue. If they need the same row, they take it in turn." },
                { stage: tree({ 88: "n-out", 105: "n-done", 201: "n-done", 202: "n-done", 203: "n-done" }, { 203: "last one through" }), note: "<b>Conclusion.</b> When `201` commits, `203` runs too. One targeted kill drains the whole tree, and `Holders - Waiters` finds the target in `O(E)`." },
            ]);
        },
    };

    VIZ["q09-idempotency-key"] = {
        title: "Two Identical Payment Requests at the Same Moment: Check-Then-Act vs Idempotency Key",
        legend: [["lg-act", "running"], ["lg-cmp", "waiting"], ["lg-done", "correct result"], ["lg-out", "charged twice"]],
        options: [
            { value: "key", label: "Optimal: INSERT the key first, in the same transaction" },
            { value: "check", label: "Baseline: SELECT the key, then INSERT" },
        ],
        build(opt = "key") {
            const S = (keys, pays, a, ac, b, bc) => panesHTML([{ title: "Request A", items: [{ text: a, cls: ac }] }, { title: "Request B (retry)", items: [{ text: b, cls: bc }] }, { title: "idempotency_keys", items: keys }, { title: "payments", items: pays }]);
            const act = "is-act", cmp = "is-cmp", done = "is-done", out = "is-out";
            if (opt === "check") {
                return framesFrom([
                    { stage: S([], [], "arrives", act, "not yet", ""), note: "Scene: a client pays `4900` cents for order `501` with key `k-1`. The network is slow and the client sends it again." },
                    { stage: S([], [], "SELECT k-1 -> no row", act, "arrives", act), note: "Request A looks for the key. It is not there." },
                    { stage: S([], [], "will charge", cmp, "SELECT k-1 -> no row", act), note: "Request B looks before A has written anything. It also finds no key." },
                    { stage: S([], [{ text: "1: order 501, 4900", cls: act }], "INSERT payment 1", act, "will charge", cmp), note: "A creates payment `1`." },
                    { stage: S([], ["1: order 501, 4900", { text: "2: order 501, 4900", cls: out }], "created payment 1", done, "INSERT payment 2", out), note: "B trusts its old answer and creates payment `2`. Both believed they were first." },
                    { stage: S([{ text: "k-1 (A)", cls: act }], ["1: order 501, 4900", "2: order 501, 4900"], "SET k-1", act, "created payment 2", cmp), note: "A now records the key, too late to stop B." },
                    { stage: S(["k-1 (now B)"], ["1: order 501, 4900", "2: order 501, 4900"], "201, payment 1", done, "201, payment 2", out), note: "B overwrites the key entry. The two requests even get different answers." },
                    { stage: S(["k-1"], [{ text: "1: 4900", cls: out }, { text: "2: 4900", cls: out }], "201", done, "201", out), note: "<b>Conclusion.</b> A check followed by a write is not enough: the customer paid twice for order `501`." },
                ]);
            }
            return framesFrom([
                { stage: S([], [], "arrives", act, "not yet", ""), note: "Scene: the same payment with key `k-1`. The column `key` is the primary key, so it is unique." },
                { stage: S([{ text: "k-1 (uncommitted)", cls: act }], [], "BEGIN; INSERT key -> 1 row", act, "arrives", act), note: "A inserts the key **first**. One row was inserted, so A owns this payment." },
                { stage: S([{ text: "k-1 (uncommitted)", cls: act }], [], "owner", act, "INSERT k-1 ... waits for A", cmp), note: "B tries to insert the same key. The unique index makes B wait until A's transaction ends." },
                { stage: S(["k-1 (uncommitted)"], [{ text: "1: 4900 (uncommitted)", cls: act }], "INSERT payment 1", act, "waiting", cmp), note: "A creates the payment inside the same transaction." },
                { stage: S([{ text: "k-1 + response", cls: done }], [{ text: "1: 4900", cls: done }], "save response, COMMIT", done, "wakes up", act), note: "A stores the response with the key and commits. Key, payment and response appear together." },
                { stage: S(["k-1 + response"], ["1: 4900"], "201, payment 1", done, "0 rows inserted (conflict)", act), note: "B's insert does nothing (`ON CONFLICT DO NOTHING`, `rowCount` is `0`), so B must not charge." },
                { stage: S(["k-1 + response"], ["1: 4900"], "201, payment 1", done, "hash equal -> 201, replayed", done), note: "B reads the saved row, checks that the request body hash is the same, and returns the saved answer." },
                { stage: S(["k-1 + response"], ["1: 4900"], "done", done, "other body -> 422", out), note: "Edge case: the same key with a different body, such as `cents: 1`, has another hash and gets `422`." },
                { stage: S(["k-1 + response"], [{ text: "1: 4900", cls: done }], "201, payment 1", done, "201, payment 1", done), note: "<b>Conclusion.</b> One payment, two equal answers. If A had failed, its key would be rolled back too, and B would do the work." },
            ]);
        },
    };

    VIZ["q12-pool-transaction-trap"] = {
        title: "BEGIN Through pool.query(): The Statements Land on Different Connections",
        legend: [["lg-act", "current statement"], ["lg-cmp", "open transaction"], ["lg-done", "correct"], ["lg-out", "money lost"]],
        options: [
            { value: "client", label: "Optimal: one client from pool.connect()" },
            { value: "pool", label: "Baseline: pool.query() for every statement" },
        ],
        build(opt = "client") {
            const S = (ada, one, c1, two, c2) => stackHTML(panesHTML([{ title: "Connection 1", items: [{ text: one, cls: c1 }] }, { title: "Connection 2", items: [{ text: two, cls: c2 }] }]), tableHTML(["account", "committed cents"], [["ada", ada], ["bob", "2000"]]));
            const act = "is-act", cmp = "is-cmp", done = "is-done", out = "is-out";
            if (opt === "pool") {
                return framesFrom([
                    { stage: S("10000", "idle", "", "idle", ""), note: "Scene: the code sends `BEGIN`, a debit of `3000` and, after an error, `ROLLBACK`, each with `pool.query()`." },
                    { stage: S("10000", "BEGIN", act, "idle", ""), note: "`pool.query('BEGIN')` borrows connection 1 and runs `BEGIN` there." },
                    { stage: S("10000", "back in the pool, transaction open", cmp, "idle", ""), note: "Then it gives the connection straight back, with the transaction still open." },
                    { stage: S("10000", "SELECT of another request", act, "idle", ""), note: "Another request borrows connection 1. It now runs inside our transaction by accident." },
                    { stage: S("10000", "busy", cmp, "UPDATE ada - 3000", act), note: "Our `UPDATE` needs a connection and gets connection 2. No `BEGIN` was ever sent there." },
                    { stage: S("7000", "transaction still open", cmp, "autocommitted", out), note: "So the debit is committed at once: Ada has `7000`." },
                    { stage: S("7000", "transaction still open", cmp, "error, then ROLLBACK", act), note: "The credit step fails. `ROLLBACK` also goes to a free connection, here connection 2." },
                    { stage: S("7000", "transaction still open", cmp, "warning: no transaction", out), note: "There is nothing to roll back. PostgreSQL only warns, and the code sees no error." },
                    { stage: S("7000", "idle in transaction", cmp, "idle", ""), note: "<b>Conclusion.</b> `3000` cents are gone and connection 1 is stuck in an open transaction. A transaction belongs to one connection; never start it with `pool.query()`." },
                ]);
            }
            return framesFrom([
                { stage: S("10000", "idle", "", "idle", ""), note: "Scene: the same transfer, this time with one `client` for the whole transaction." },
                { stage: S("10000", "reserved by pool.connect()", cmp, "idle", ""), note: "`pool.connect()` reserves connection 1 for us until we release it." },
                { stage: S("10000", "client.query BEGIN", act, "idle", ""), note: "`BEGIN` runs on our client." },
                { stage: S("10000", "BEGIN (kept for us)", cmp, "SELECT of another request", act), note: "Another request arrives. It gets connection 2, because connection 1 is reserved." },
                { stage: S("10000", "UPDATE ada - 3000", act, "other traffic", ""), note: "The debit runs on the same client, inside the transaction. The committed value is still `10000`." },
                { stage: S("10000", "crash before crediting bob", out, "other traffic", ""), note: "The next step throws an error, and control moves to `catch`." },
                { stage: S("10000", "client.query ROLLBACK", act, "other traffic", ""), note: "`ROLLBACK` runs on the same connection and really undoes the debit." },
                { stage: S("10000", "client.release() in finally", done, "other traffic", ""), note: "`finally` releases the client, so the connection returns to the pool in a clean state." },
                { stage: S("10000", "clean and free", done, "clean and free", done), note: "<b>Conclusion.</b> One client for the whole transaction, and `release()` in `finally`. Ada keeps `10000` and no connection is lost." },
            ]);
        },
    };

    VIZ["q40-outbox-sequence-gap"] = {
        title: "Outbox Relay: Why a Cursor on the id Skips a Late Commit",
        legend: [["lg-act", "current step"], ["lg-cmp", "not committed yet"], ["lg-done", "sent"], ["lg-out", "never sent"]],
        options: [
            { value: "safe", label: "Optimal: read only rows older than every open transaction" },
            { value: "id", label: "Baseline: WHERE id > last" },
        ],
        build(opt = "safe") {
            const hdr = ["id", "event", "transaction", "relay"];
            const at = (rows, marks, label, value, cls) => stackHTML(tableHTML(hdr, rows, marks), rowHTML(label, [{ t: value, c: cls }]));
            if (opt === "id") {
                const aOpen = ["1", "order-A", "open", "cannot see it"];
                return framesFrom([
                    { stage: rowHTML("Cursor", [{ t: "last = 0", c: "is-act" }]), note: "Scene: the relay polls `WHERE id > last` and remembers the biggest id it has sent." },
                    { stage: tableHTML(hdr, [aOpen], { 0: "is-cmp" }), note: "Transaction A inserts its event and gets id `1`. A is slow and has not committed." },
                    { stage: tableHTML(hdr, [aOpen, ["2", "order-B", "committed", "waiting"]], { 0: "is-cmp", 1: "is-act" }), note: "Transaction B gets id `2` and commits at once. Ids are given at `INSERT` time, not at commit time." },
                    { stage: at([aOpen, ["2", "order-B", "committed", "read"]], { 0: "is-cmp", 1: "is-act" }, "Poll 1", "WHERE id > 0 -> only id 2", "is-act"), note: "The relay polls. Uncommitted rows are invisible, so it gets only id `2`." },
                    { stage: at([aOpen, ["2", "order-B", "committed", "sent"]], { 0: "is-cmp", 1: "is-done" }, "Cursor", "last = 2", "is-act"), note: "It publishes `order-B` and moves the cursor to `2`." },
                    { stage: at([["1", "order-A", "committed", "not read"], ["2", "order-B", "committed", "sent"]], { 0: "is-act", 1: "is-done" }, "Cursor", "last = 2", "is-act"), note: "Now A commits. Id `1` appears, but it is below the cursor." },
                    { stage: at([["1", "order-A", "committed", "1 > 2 is false"], ["2", "order-B", "committed", "sent"]], { 0: "is-out", 1: "is-done" }, "Poll 2", "WHERE id > 2 -> 0 rows", "is-cmp"), note: "The next poll asks for ids above `2` and finds nothing." },
                    { stage: listHTML("Outcome", [{ text: "order-A: in the table, never published", cls: "is-out" }]), note: "<b>Conclusion.</b> A cursor on the id can skip a late commit, and no error appears anywhere." },
                ]);
            }
            const aOpen = ["1", "order-A", "tx 900, open", "hidden"];
            return framesFrom([
                { stage: rowHTML("Each row stores", [{ t: "id" }, { t: "tx = pg_current_xact_id()", c: "is-act" }]), note: "Scene: the outbox also stores the transaction id of each row. The relay will use it, not the id alone." },
                { stage: tableHTML(hdr, [aOpen], { 0: "is-cmp" }), note: "Transaction `900` inserts `order-A` and stays open." },
                { stage: tableHTML(hdr, [aOpen, ["2", "order-B", "tx 901, committed", "visible"]], { 0: "is-cmp", 1: "is-act" }), note: "Transaction `901` inserts `order-B` and commits at once." },
                { stage: at([aOpen, ["2", "order-B", "tx 901, committed", "visible"]], { 0: "is-cmp", 1: "is-act" }, "Oldest running transaction", "900", "is-act"), note: "The relay asks for `pg_snapshot_xmin`, the oldest transaction still running: `900`." },
                { stage: at([aOpen, ["2", "order-B", "tx 901, committed", "901 < 900 is false: wait"]], { 0: "is-cmp", 1: "is-cmp" }, "Poll 1", "WHERE tx < 900 -> 0 rows", "is-cmp"), note: "It reads only rows with `tx` below `900`. So it waits, even though B has committed." },
                { stage: at([["1", "order-A", "tx 900, committed", "visible"], ["2", "order-B", "tx 901, committed", "visible"]], { 0: "is-act", 1: "is-act" }, "Oldest running transaction", "902 or later", "is-act"), note: "A commits. Both transactions are now older than anything still running." },
                { stage: at([["1", "order-A", "tx 900, committed", "sent 1st"], ["2", "order-B", "tx 901, committed", "sent 2nd"]], { 0: "is-done", 1: "is-done" }, "Poll 2", "ORDER BY tx, id -> A, B", "is-done"), note: "The next poll returns `order-A` and `order-B`, in that order." },
                { stage: rowHTML("Cursor", [{ t: "(tx, id) = (901, 2)", c: "is-done" }]), note: "The cursor is the pair `(tx, id)`. No row that commits later can sit below it." },
                { stage: rowHTML("Sent", [{ t: "order-A", c: "is-done" }, { t: "order-B", c: "is-done" }]), note: "<b>Conclusion.</b> Nothing is skipped. The price is a delay: one long transaction holds back all events." },
            ]);
        },
    };

    VIZ["t49-architecture-decision-flow"] = {
        title: "The 5-Rung Production Database Scaling & Architecture Playbook",
        legend: [["lg-act", "current bottleneck"], ["lg-done", "earned architecture rung"]],
        build() {
            const rungs = ["1. SQL + Index", "2. Pool + Keyset", "3. Cache/Replica", "4. Partition/OLAP", "5. Shards"];
            const R = (n, sub, sym, fix) => {
                const st = {};
                for (let i = 0; i < n; i++) st[i] = "n-done";
                st[n] = "n-act";
                return stackHTML(pipelineSVG(rungs, st, { [n]: sub }), panesHTML([{ title: "Symptom", items: [{ text: sym, cls: "is-cmp" }] }, { title: "Action", items: [{ text: fix, cls: "is-act" }] }]));
            };
            return framesFrom([
                { stage: stackHTML(pipelineSVG(rungs), rowHTML("Rule", [{ t: "measure first, climb one rung at a time", c: "is-act" }])), note: "Scene: one PostgreSQL primary is getting slower. Each rung costs more to run than the one before, so climb only when a measurement says so." },
                { stage: R(0, "cheapest", "slow queries, high CPU", "fix SQL, add the right index"), note: "Rung 1: make filters use indexes, add composite or covering indexes, and fix statistics. This often gives `10x` to `100x` for no new system." },
                { stage: R(1, "connections", "too many connections", "PgBouncer, short tx, keyset pages"), note: "Rung 2: pool connections per transaction, keep transactions short, and replace deep `OFFSET` with keyset cursors." },
                { stage: R(2, "read load", "reads saturate primary", "cache-aside, blobs to S3"), note: "Rung 3: move large files to object storage and cache hot reads in Redis with a jittered TTL, deleting the key on each write." },
                { stage: R(2, "stale reads", "replica is behind", "route by min_lsn"), note: "Still rung 3: send reads to replicas, but read your own writes only from a replica that has replayed your `LSN`, else from the primary." },
                { stage: R(3, "table size", "multi-TB tables", "range partitions"), note: "Rung 4: partition big tables by time. Queries skip old partitions, and dropping one removes old data instantly." },
                { stage: R(3, "analytics", "reports slow the app", "WAL CDC to a column store"), note: "Still rung 4: stream changes by CDC to a columnar warehouse or Iceberg lakehouse, so scans do not compete with user requests." },
                { stage: R(4, "write limit", "one writer is full", "shard by tenant or Distributed SQL"), note: "Rung 5: only when a single writer cannot keep up, or several regions must write. Cross-shard queries and consensus now cost something on every day." },
                { stage: stackHTML(pipelineSVG(rungs, { 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-done", 4: "n-done" }), rowHTML("Rule", [{ t: "earn each rung with evidence", c: "is-done" }])), note: "<b>Conclusion.</b> Exhaust indexes, pooling, caching and partitioning on one primary before you shard. Each rung should answer a measured bottleneck." },
            ]);
        },
    };
});
