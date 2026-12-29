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
            return framesFrom([
                { stage: panesHTML([{ title: "Redis Cache", items: [], empty: "user:42 absent (MISS)" }, { title: "Primary DB", items: [{ text: "user:42 -> plan='pro'", cls: "is-done" }] }]), note: "Step 1 (Read Miss): App checks Redis for <code>user:42</code> -> miss! Queries Primary DB." },
                { stage: panesHTML([{ title: "Redis Cache", items: [{ text: "user:42 = 'pro' (TTL 3600+jitter)", cls: "is-done" }] }, { title: "Primary DB", items: ["user:42 -> plan='pro'"] }]), note: "Step 2 (Populate): App writes <code>'pro'</code> into Redis with jittered TTL; hot reads now resolve in <code>~0.2 ms</code>." },
                { stage: panesHTML([{ title: "Redis Cache", items: [{ text: "DEL user:42 (Invalidated!)", cls: "is-cmp" }] }, { title: "Primary DB", items: [{ text: "COMMIT user:42 -> plan='enterprise'", cls: "is-act" }] }]), note: "Step 3 (Write): App commits <code>'enterprise'</code> in DB FIRST, then issues <code>DEL user:42</code>." },
                { stage: panesHTML([{ title: "Redis Cache", items: [{ text: "user:42 = 'enterprise' (Repopulated!)", cls: "is-done" }] }, { title: "Primary DB", items: [{ text: "user:42 -> plan='enterprise'", cls: "is-done" }] }]), note: "<b>Conclusion.</b> Commit-then-<code>DEL</code> avoids out-of-order dual-write cache poisoning and self-heals on the next read." },
            ]);
        },
    };

    VIZ["q14-cache-invalidation"] = {
        title: "Concurrent Writers A (200) & B (300): Dual-Write SET Race vs Write-Invalidate DEL",
        legend: [["lg-out", "stale cache (200 != 300)"], ["lg-done", "consistent (300 == 300)"]],
        options: [
            { value: "del", label: "Optimal: DB Commit -> cache.delete(key)" },
            { value: "set", label: "Baseline: Dual-Write DB + cache.set(key, val)" },
        ],
        build(opt = "del") {
            if (opt === "set") {
                return framesFrom([
                    { stage: panesHTML([{ title: "Primary DB", items: [{ text: "Writer A commits u1 = 200", cls: "is-act" }] }, { title: "Redis", items: ["u1 = 100"] }]), note: "Step 1: Writer A commits <code>200</code> in DB, then pauses 5 ms on GC before calling Redis." },
                    { stage: panesHTML([{ title: "Primary DB", items: [{ text: "Writer B commits u1 = 300 (Newest!)", cls: "is-done" }] }, { title: "Redis", items: [{ text: "Writer B sets u1 = 300", cls: "is-done" }] }]), note: "Step 2: Writer B commits <code>300</code> in DB and immediately updates Redis to <code>300</code>." },
                    { stage: panesHTML([{ title: "Primary DB", items: ["u1 = 300"] }, { title: "Redis", items: [{ text: "Paused Writer A overwrites u1 = 200!", cls: "is-out" }] }]), note: "Step 3: Delayed Writer A wakes up and runs <code>cache.set('u1', 200)</code>, clobbering <code>300</code>!" },
                    { stage: rowHTML("Divergence", [{ t: "DB = 300, Redis = 200 (Stale for entire 1-hour TTL!)", c: "is-out" }]), note: "<b>Conclusion.</b> Dual-writing values across DB and cache suffers permanent out-of-order stale overwrites." },
                ]);
            }
            return framesFrom([
                { stage: panesHTML([{ title: "Primary DB", items: ["Writer A -> 200", { text: "Writer B -> 300", cls: "is-done" }] }, { title: "Redis", items: ["u1 = 100"] }]), note: "Step 1: Writers A and B commit <code>200</code> then <code>300</code> in the database." },
                { stage: panesHTML([{ title: "Primary DB", items: ["u1 = 300"] }, { title: "Redis", items: [{ text: "B runs DEL u1 -> empty", cls: "is-cmp" }, { text: "Delayed A runs DEL u1 -> still empty!", cls: "is-cmp" }] }]), note: "Step 2: Both writers execute idempotent <code>DEL u1</code>; arrival order no longer matters!" },
                { stage: panesHTML([{ title: "Next Reader", items: [{ text: "Redis MISS -> reads DB (300)", cls: "is-act" }] }, { title: "Primary DB", items: ["u1 = 300"] }]), note: "Step 3: Next reader sees empty cache slot and fetches authoritative <code>300</code> from DB." },
                { stage: panesHTML([{ title: "Primary DB", items: [{ text: "u1 = 300", cls: "is-done" }] }, { title: "Redis", items: [{ text: "u1 = 300 (100% Synced!)", cls: "is-done" }] }]), note: "<b>Conclusion.</b> Idempotent <code>DEL</code> on write + lazy cache-aside repopulation converges cleanly to <code>(300, 300)</code>." },
            ]);
        },
    };

    VIZ["t15-oltp-vs-olap-decision"] = {
        title: "Matching Workload Physics: OLTP Row Pages vs OLAP Columnar Chunks vs S3 Blobs",
        legend: [["lg-done", "optimal engine match"], ["lg-out", "skipped unused bytes"]],
        build() {
            return framesFrom([
                { stage: rowHTML("Workload 1: Checkout Point Write (<2 ms)", [{ t: "PostgreSQL Row Store: 1 B+Tree seek + 1 WAL append", c: "is-done" }]), note: "Step 1 (OLTP): Short ACID point lookups and writes touch whole rows contiguously on <code>8 KB</code> pages." },
                { stage: rowHTML("Workload 2: 5 MiB Invoice PDF Upload", [{ t: "S3 Object Store + 128-byte URI/SHA256 row in Postgres", c: "is-done" }]), note: "Step 2 (Blob Offload): Multi-megabyte files stay out of database RAM and stream directly via CDN." },
                { stage: rowHTML("Workload 3: Rate Limiter / Hot Session Cache", [{ t: "Redis / Valkey In-Memory KV (~0.2 ms)", c: "is-done" }]), note: "Step 3 (Ephemeral KV): Sub-millisecond counters and jittered-TTL caches shield OLTP CPU." },
                { stage: panesHTML([{ title: "Workload 4: 50M-Row Revenue Rollup (Columnar OLAP)", items: [{ text: "Reads col_region + col_cents ONLY (0.19 GiB)", cls: "is-done" }] }, { title: "Unused 38 Columns", items: [{ text: "14.7 GiB skipped completely!", cls: "is-out" }] }]), note: "<b>Conclusion.</b> Start with relational OLTP, offload blobs to S3, cache hot reads in Redis, and route wide scans to columnar OLAP." },
            ]);
        },
    };

    VIZ["q15-blob-vs-object-store"] = {
        title: "1 GiB RAM Buffer Pool Residency: Inline 5 MiB PDFs vs 128-Byte S3 Metadata Rows",
        legend: [["lg-out", "204 rows (cache thrash)"], ["lg-done", "8,388,608 rows cached!"]],
        options: [
            { value: "s3", label: "Optimal: S3 URI + 128-Byte Metadata Row" },
            { value: "blob", label: "Baseline: Inline 5 MiB BLOB Inside OLTP Row" },
        ],
        build(opt = "s3") {
            if (opt === "blob") {
                return framesFrom([
                    { stage: rowHTML("1 GiB RAM Budget", [{ t: "1,073,741,824 bytes total Buffer Pool", c: "is-act" }]), note: "Step 1: Database server has <code>1 GiB</code> dedicated to caching invoice rows." },
                    { stage: rowHTML("Inline PDF Size", [{ t: "5 MiB = 5,242,880 bytes per invoice row!", c: "is-out" }]), note: "Step 2: Every invoice embeds a <code>5 MiB</code> PDF binary directly inside SQL storage." },
                    { stage: rowHTML("Cached Rows", [{ t: "1,073,741,824 // 5,242,880 = ONLY 204 rows fit in RAM!", c: "is-out" }]), note: "Step 3: Downloading 205 PDFs evicts the entire hot B+Tree and customer working set!" },
                    { stage: rowHTML("Backup Tax", [{ t: "1M invoices = 5 TB monolithic pg_dump!", c: "is-out" }]), note: "<b>Conclusion.</b> Inline multi-megabyte blobs thrash the Buffer Pool and bloat database backups by orders of magnitude." },
                ]);
            }
            return framesFrom([
                { stage: panesHTML([{ title: "S3 Bucket", items: [{ text: "s3://invoices/900.pdf (5 MiB immutable)", cls: "is-done" }] }, { title: "Postgres Row", items: [{ text: "(id=900, uri, sha256, bytes) -> 128 Bytes!", cls: "is-done" }] }]), note: "Step 1: Upload PDF to S3 and store only a compact <code>128-byte</code> metadata pointer in SQL." },
                { stage: rowHTML("RAM Capacity", [{ t: "1,073,741,824 // 128 = 8,388,608 rows fit in 1 GiB!", c: "is-done" }]), note: "Step 2: <code>41,000x</code> more rows fit in RAM — all <code>1,000,000</code> invoices take just <code>122 MiB</code>!" },
                { stage: rowHTML("Download Flow", [{ t: "1. Read 128B row (<0.2ms) -> 2. Sign S3/CDN URL -> 3. Client streams from edge", c: "is-act" }]), note: "Step 3: Database NIC never streams megabytes of PDF payload." },
                { stage: rowHTML("Result", [{ t: "99.9% Buffer Hit Ratio + Tiny Fast PITR Backups", c: "is-done" }]), note: "<b>Conclusion.</b> Offloading binary payloads >100 KB to Object Storage keeps OLTP databases small, hot in RAM, and fast to restore." },
            ]);
        },
    };

    VIZ["t16-basic-end-to-end"] = {
        title: "Basic End-to-End Request Flow: Pool -> Cache-Aside -> ESR B+Tree -> ACID WAL",
        legend: [["lg-act", "active hop"], ["lg-done", "completed invariant"]],
        build() {
            const steps = ["1. Param Pool", "2. Redis Check", "3. ESR B+Tree", "4. Buffer Pool", "5. WAL + DEL"];
            return framesFrom([
                { stage: pipelineSVG(steps, { 0: "n-act" }, { 0: "Bound $1, <=2*cores" }), note: "1. Request checks out a warm pooled connection using injection-proof bound parameters." },
                { stage: pipelineSVG(steps, { 0: "n-done", 1: "n-act", 2: "n-act" }, { 1: "Miss / Write", 2: "3-page seek" }), note: "2–3. SARGable predicate seeks the composite <code>ESR</code> B+Tree index in 3 RAM page hops." },
                { stage: pipelineSVG(steps, { 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-act", 4: "n-act" }, { 3: "Short ACID Tx", 4: "fsync + DEL key" }), note: "4–5. Atomic conditional <code>UPDATE</code> mutates the RAM page, flushes sequential WAL, and invalidates Redis." },
                { stage: pipelineSVG(steps, { 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-done", 4: "n-done" }, { 4: "S3 PITR Ready" }), note: "<b>Conclusion.</b> Combining relational constraints, ESR indexes, short transactions, bounded pools, and WAL archiving gives a rock-solid production baseline." },
            ]);
        },
    };

    /* ======================================================================
       ADVANCED: UNIT 4 — STORAGE ENGINES, BUFFER POOLS & INDEXES (Topics 17–23)
       ====================================================================== */

    VIZ["t17-slotted-page-layout"] = {
        title: "Inside an 8,192-Byte Slotted Page: Downward Slot Array & Upward Tuple Arena",
        legend: [["lg-act", "inserting / compacting"], ["lg-done", "stable TID (page, slot)"], ["lg-out", "deleted slot"]],
        build() {
            return framesFrom([
                { stage: cellsHTML(["Hdr 24B", "Slot0->8189", "Slot1->8171", "Slot2->8166", ">>> FREE <<<", "T2:'grace'", "T1:'temp_long'", "T0:'ada'"], { 1: "is-done", 2: "is-done", 3: "is-done" }), note: "Step 1: Slots grow downward from byte 24 while variable-length tuple payloads grow upward from byte 8192." },
                { stage: cellsHTML(["Hdr 24B", "Slot0->8189", "Slot1=DEAD", "Slot2->8166", ">>> FREE <<<", "T2:'grace'", "[18B Hole!]", "T0:'ada'"], { 2: "is-out", 6: "is-out" }), note: "Step 2: Deleting <code>Slot 1</code> sets its line pointer to <code>DEAD</code>, leaving an 18-byte hole between <code>T2</code> and <code>T0</code>." },
                { stage: cellsHTML(["Hdr 24B", "Slot0->8189", "Slot1=DEAD", "Slot2->8184!", ">>> WIDER FREE <<<", "T2:'grace'", "T0:'ada'"], { 3: "is-active", 5: "is-active" }), note: "Step 3: In-page compaction slides <code>T2 ('grace')</code> rightwards to byte <code>8184</code> and updates <code>Slot 2</code>'s internal offset." },
                { stage: rowHTML("External B+Tree Index", [{ t: "TID (page=7, slot=2) STILL resolves to 'grace' with 0 index edits!", c: "is-done" }]), note: "<b>Conclusion.</b> Slotted-page indirection decouples physical byte rearrangement inside a page from external B+Tree index pointers." },
            ]);
        },
    };

    VIZ["q17-slotted-page-compaction"] = {
        title: "Tuple Compaction: Raw Byte-Offset Pointers vs Indirect Slot Array",
        legend: [["lg-done", "valid read"], ["lg-out", "broken pointer!"]],
        options: [
            { value: "slots", label: "Optimal: Indirect (page_id, slot_id) Slotted Page" },
            { value: "raw", label: "Baseline: Direct Byte-Offset Index Pointers" },
        ],
        build(opt = "slots") {
            if (opt === "raw") {
                return framesFrom([
                    { stage: cellsHTML(["[0..101 Free]", "102:'grace'", "107:'temporary_long_row'", "125:'ada'"], { 1: "is-done" }), note: "Step 1: Index records raw byte offset <code>102</code> for <code>'grace'</code> inside a 128-byte page." },
                    { stage: cellsHTML(["[0..101 Free]", "102:'grace'", "[107..124 DELETED]", "125:'ada'"], { 2: "is-out" }), note: "Step 2: Middle 18-byte row is deleted." },
                    { stage: cellsHTML(["[0..119 Free (102=GARBAGE!)]", "120:'grace'", "125:'ada'"], { 0: "is-out", 1: "is-cmp" }), note: "Step 3: Sliding <code>'grace'</code> rightwards to byte <code>120</code> leaves raw index pointer <code>102</code> pointing into free-space garbage!" },
                    { stage: rowHTML("Failure", [{ t: "Every secondary index on the table would have to be hunted down and rewritten!", c: "is-out" }]), note: "<b>Conclusion.</b> Raw byte offsets couple physical page defragmentation to every secondary B+Tree." },
                ]);
            }
            return framesFrom([
                { stage: tableHTML(["slot_id", "offset", "len", "payload"], [["0", "125", "3", "ada"], ["1", "107", "18", "temporary_long_row"], ["2", "102", "5", "grace"]], { 2: "is-done" }), note: "Step 1: External B+Tree stores logical <code>slot_id = 2</code> for <code>'grace'</code>." },
                { stage: tableHTML(["slot_id", "offset", "len", "payload"], [["0", "125", "3", "ada"], ["1", "None", "0", "(deleted)"], ["2", "102", "5", "grace"]], { 1: "is-act" }), note: "Step 2: Deleting <code>slot 1</code> zeroes only slot 1's entry." },
                { stage: tableHTML(["slot_id", "offset", "len", "payload"], [["0", "125", "3", "ada"], ["1", "None", "0", "(deleted)"], ["2", "120 (Updated!)", "5", "grace"]], { 2: "is-act" }), note: "Step 3: <code>compact()</code> moves <code>'grace'</code> to byte <code>120</code>, updating <code>slots[2] = (120, 5)</code> and freeing <code>100</code> contiguous bytes." },
                { stage: rowHTML("Verify Read", [{ t: "page.read(slot_id=2) -> 'grace' (100 B contiguous free space)", c: "is-done" }]), note: "<b>Conclusion.</b> Indirect slot IDs stay immutable across in-page compaction and HOT updates." },
            ]);
        },
    };

    VIZ["t18-clock-sweep-and-lruk"] = {
        title: "Buffer Pool Clock-Sweep Replacement & Pin-Count Protection",
        legend: [["lg-act", "clock hand"], ["lg-cmp", "pinned / decremented"], ["lg-out", "evicted victim"]],
        build() {
            return framesFrom([
                { stage: tableHTML(["Frame", "Page ID", "pin_count", "usage_count"], [["0 (Hand)", "Page 10", "1 (PINNED!)", "0"], ["1", "Page 20", "0", "1"], ["2", "Page 30", "0", "0"]], { 0: "is-act" }), note: "Step 1: Backend needs a free frame; Clock Hand starts at Frame 0 (<code>Page 10</code>)." },
                { stage: tableHTML(["Frame", "Page ID", "pin_count", "usage_count"], [["0", "Page 10", "1 (SKIPPED!)", "0"], ["1 (Hand)", "Page 20", "0", "1 -> 0"], ["2", "Page 30", "0", "0"]], { 0: "is-cmp", 1: "is-act" }), note: "Step 2: Frame 0 has <code>pin_count = 1 &gt; 0</code> (active executor scan!) so it CANNOT be evicted! Hand moves to Frame 1 and decrements <code>usage_count: 1 -&gt; 0</code>." },
                { stage: tableHTML(["Frame", "Page ID", "pin_count", "usage_count"], [["0", "Page 10", "1", "0"], ["1", "Page 20", "0", "0 (second chance)"], ["2 (Hand)", "Page 30", "0", "0 -> VICTIM!"]], { 2: "is-act" }), note: "Step 3: Frame 2 has <code>pin_count == 0</code> AND <code>usage_count == 0</code> -> chosen as eviction victim!" },
                { stage: rowHTML("Eviction Complete", [{ t: "Victim = Page 30; Next Clock Hand = Frame 0 (0 global LRU list locks!)", c: "is-done" }]), note: "<b>Conclusion.</b> Clock-Sweep approximates LRU via lock-free atomic counters while strictly protecting pinned frames." },
            ]);
        },
    };

    VIZ["q18-lru-vs-lru2"] = {
        title: "Sequential Scan Flooding ([10, 11, 12, 13]): Plain LRU vs Scan-Resistant LRU-2",
        legend: [["lg-done", "hot index pages [1,2,3]"], ["lg-out", "cold scan pollution"]],
        options: [
            { value: "lru2", label: "Optimal: LRU-2 (100% Hot Pages Survive!)" },
            { value: "lru", label: "Baseline: Plain LRU (0% Hot Pages Survive!)" },
        ],
        build(opt = "lru2") {
            if (opt === "lru") {
                return framesFrom([
                    { stage: cellsHTML(["P1 (2 hits)", "P2 (2 hits)", "P3 (2 hits)", "(empty)"], { 0: "is-done", 1: "is-done", 2: "is-done" }), note: "Step 1: Hot B+Tree pages <code>[1, 2, 3]</code> sit warmed in a 4-frame pool." },
                    { stage: cellsHTML(["P2 (2 hits)", "P3 (2 hits)", "Scan P10", "Scan P11"], { 0: "is-done", 1: "is-done", 2: "is-out", 3: "is-out" }), note: "Step 2: Sequential scan reads cold pages <code>10, 11</code> — plain LRU evicts hot <code>P1</code>!" },
                    { stage: cellsHTML(["Scan P10", "Scan P11", "Scan P12", "Scan P13"], { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out" }), note: "Step 3: Scan pages <code>12, 13</code> evict hot <code>P2</code> and <code>P3</code> too!" },
                    { stage: rowHTML("Cache After Scan", [{ t: "[10, 11, 12, 13] -> 0% of hot B+Tree survived!", c: "is-out" }]), note: "<b>Conclusion.</b> Plain LRU treats one-hit sequential scan pages as 'hot', wiping out OLTP caches." },
                ]);
            }
            return framesFrom([
                { stage: cellsHTML(["P1 (2 hits)", "P2 (2 hits)", "P3 (2 hits)", "Scan P10 (1 hit)"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-cmp" }), note: "Step 1: Cold scan page <code>10</code> fills Frame 3 with only <code>1</code> historical hit (<code>K-distance = inf</code>)." },
                { stage: cellsHTML(["P1 (2 hits)", "P2 (2 hits)", "P3 (2 hits)", "Scan P11 (evicts P10!)"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-active" }), note: "Step 2: When scan page <code>11</code> arrives, <code>LRU-2</code> evicts 1-hit <code>P10</code> ahead of 2-hit <code>[1, 2, 3]</code>!" },
                { stage: cellsHTML(["P1 (2 hits)", "P2 (2 hits)", "P3 (2 hits)", "Scan P13 (recycled!)"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-cmp" }), note: "Step 3: Frame 3 recycles <code>10 -> 11 -> 12 -> 13</code> harmlessly." },
                { stage: rowHTML("Cache After Scan", [{ t: "[1, 2, 3, 13] -> All 3 hot B+Tree pages survived!", c: "is-done" }]), note: "<b>Conclusion.</b> <code>LRU-2</code>, midpoint insertion, and ring buffers shield multi-hit OLTP working sets from one-off table scans." },
            ]);
        },
    };

    VIZ["t19-bplustree-split-and-crabbing"] = {
        title: "B+Tree Leaf Split (Copy-Up Separator 30) & Safe-Node Latch Crabbing",
        legend: [["lg-act", "splitting / X-latched"], ["lg-done", "unlatched safe ancestor"]],
        build() {
            return framesFrom([
                { stage: btreeSVG("Root: [ 60 ] (X-Latch)", "n-act", [{ label: "Int_7: [5 | 55] (2<4 SAFE!)", state: "n-idle" }, { label: "Int_8: [80]", state: "n-idle" }], [{ label: "[10, 20, 40, 50] FULL", parent: 0 }, { label: "[60, 70]", parent: 1 }]), note: "Step 1: <code>INSERT 30</code> descends from Root taking an <code>X</code> latch." },
                { stage: btreeSVG("Root: [ 60 ] (UNLATCHED!)", "n-done", [{ label: "Int_7: [5 | 55] (X-Latch)", state: "n-act" }, { label: "Int_8: [80]", state: "n-idle" }], [{ label: "[10, 20, 40, 50] (X-Latch)", state: "n-act", parent: 0 }, { label: "[60, 70]", parent: 1 }], { "r>0": "e-done", "m0>l0": "e-act" }), note: "Step 2 (Latch Crabbing): Because <code>Int_7</code> has <code>2 &lt; 4</code> keys (cannot split!), Root's <code>X</code> latch is released immediately!" },
                { stage: btreeSVG("Root: [ 60 ] (Free for all!)", "n-done", [{ label: "Int_7: [5 | 30 | 55]", state: "n-act" }, { label: "Int_8: [80]", state: "n-idle" }], [{ label: "[10, 20]", state: "n-done", parent: 0 }, { label: "[30, 40, 50] NEW!", state: "n-act", parent: 0 }, { label: "[60, 70]", parent: 1 }], { "m0>l0": "e-done", "m0>l1": "e-act", sib0: "e-act" }), note: "Step 3 (Leaf Split Copy-Up): Leaf splits into <code>[10, 20]</code> and <code>[30, 40, 50]</code>; middle key <code>30</code> is <b>COPIED up</b> into <code>Int_7</code> while staying in the right leaf!" },
                { stage: rowHTML("Concurrency Win", [{ t: "Root stayed unlatched throughout the split; sibling pointer links [10,20] -> [30,40,50]", c: "is-done" }]), note: "<b>Conclusion.</b> B+Tree Copy-Up keeps 100% of keys in linked leaves while safe-node latch crabbing prevents root bottlenecks." },
            ]);
        },
    };

    VIZ["q19-bplustree-leaf-split"] = {
        title: "Pessimistic Latch Crabbing: Safe Internal Node vs All-Full Path",
        legend: [["lg-done", "released early"], ["lg-act", "still held X-latch"]],
        options: [
            { value: "safe", label: "Case A: Internal Node Has Room (2 < 4) -> Root Freed!" },
            { value: "full", label: "Case B: Every Node Full (4 == 4) -> Full Path Held" },
        ],
        build(opt = "safe") {
            if (opt === "full") {
                return framesFrom([
                    { stage: cellsHTML(["root (4/4 FULL)", "internal_7 (4/4 FULL)", "leaf_42 (4/4 FULL)"], { 0: "is-active" }), note: "Step 1: Acquire <code>X</code> latch on <code>root</code> (<code>4/4</code> full)." },
                    { stage: cellsHTML(["root (HELD)", "internal_7 (4/4 FULL)", "leaf_42 (4/4 FULL)"], { 0: "is-active", 1: "is-active" }), note: "Step 2: Latch <code>internal_7</code> — it is ALSO full (<code>4/4</code>), so a split could cascade up to <code>root</code>! Cannot release <code>root</code>." },
                    { stage: cellsHTML(["root (HELD)", "internal_7 (HELD)", "leaf_42 (HELD)"], { 0: "is-active", 1: "is-active", 2: "is-active" }), note: "Step 3: Latch <code>leaf_42</code> (<code>4/4</code>); split will propagate all the way up and grow tree height by 1." },
                    { stage: rowHTML("Held Latches", [{ t: "['root', 'internal_7', 'leaf_42']", c: "is-act" }]), note: "<b>Conclusion.</b> Ancestor write latches stay held ONLY when every intermediate child is completely full." },
                ]);
            }
            return framesFrom([
                { stage: cellsHTML(["root (4/4)", "internal_7 (2/4 SAFE)", "leaf_42 (4/4)"], { 0: "is-active" }), note: "Step 1: Acquire <code>X</code> latch on <code>root</code>." },
                { stage: cellsHTML(["root (RELEASED!)", "internal_7 (2/4 HELD)", "leaf_42 (4/4)"], { 0: "is-done", 1: "is-active" }), note: "Step 2: Latch <code>internal_7</code> — because <code>2 &lt; 4</code>, any split from below stops right here! Release <code>root</code> immediately." },
                { stage: cellsHTML(["root (FREE)", "internal_7 (HELD)", "leaf_42 (4/4 HELD)"], { 0: "is-done", 1: "is-active", 2: "is-active" }), note: "Step 3: Latch full <code>leaf_42</code>; split promotes separator into <code>internal_7</code> (`3/4`) without touching <code>root</code>." },
                { stage: rowHTML("Held Latches", [{ t: "['internal_7', 'leaf_42'] (99%+ inserts free root immediately!)", c: "is-done" }]), note: "<b>Conclusion.</b> Safe-node latch release keeps upper B+Tree levels open to thousands of concurrent threads." },
            ]);
        },
    };

    VIZ["t20-lsm-memtable-compaction"] = {
        title: "LSM-Tree Write/Read Pipeline: MemTable, Tombstones, Bloom Filters & Leveled SSTables",
        legend: [["lg-act", "active write / probe"], ["lg-done", "hit / compacted"], ["lg-out", "Bloom-skipped / tombstone"]],
        build() {
            return framesFrom([
                { stage: panesHTML([{ title: "1. WAL + RAM MemTable", items: [{ text: "u2 = 'v3' (SkipList insert)", cls: "is-act" }, { text: "u1 = TOMBSTONE (Delete!)", cls: "is-act" }] }, { title: "Disk SSTables", items: ["L0: []", "L1: [u1='v1', u2='v1', u3='v1']"] }]), note: "Step 1 (Write): Updates and deletes append sequentially to WAL + RAM MemTable — zero random disk I/O!" },
                { stage: panesHTML([{ title: "RAM MemTable", items: ["u2 = 'v3'"] }, { title: "L0 SSTable #9 (Flushed!)", items: [{ text: "u1 = TOMBSTONE [Bloom bits set]", cls: "is-cmp" }] }, { title: "L1 SSTable", items: ["u1='v1', u2='v1', u3='v1'"] }]), note: "Step 2 (Flush): Frozen MemTable streams sequentially to immutable <code>L0 SSTable #9</code> along with an in-memory Bloom Filter." },
                { stage: panesHTML([{ title: "GET('u3') Read Path", items: ["MemTable: miss", { text: "L0 Bloom('u3') == 0 -> SKIP DISK!", cls: "is-out" }, { text: "L1 Fence Ptr -> u3='v1' HIT!", cls: "is-done" }] }]), note: "Step 3 (Bloom-Accelerated Read): <code>L0</code>'s Bloom filter says <code>u3</code> is definitely absent in RAM, jumping straight to <code>L1</code>!" },
                { stage: panesHTML([{ title: "Background Compaction (L0 + L1 -> L1')", items: [{ text: "Purges u1='v1' + TOMBSTONE; keeps newest u2='v3', u3='v1'", cls: "is-done" }] }]), note: "<b>Conclusion.</b> LSM-Trees turn random writes into sequential SSTable flushes while Bloom filters and compaction bound read amplification." },
            ]);
        },
    };

    VIZ["q20-lsm-read-tombstone"] = {
        title: "LSM Point Read on Deleted Key 'u1': Zombie Data Bug vs Tombstone Short-Circuit",
        legend: [["lg-out", "zombie leak ('old_v1')!"], ["lg-done", "correct None (deleted)"]],
        options: [
            { value: "short", label: "Optimal: Newest-First Short-Circuit on Tombstone" },
            { value: "zombie", label: "Baseline: Skipping Tombstone Continues to L1 (Zombie Bug!)" },
        ],
        build(opt = "short") {
            if (opt === "zombie") {
                return framesFrom([
                    { stage: panesHTML([{ title: "MemTable", items: ["u2='v3'"] }, { title: "L0 (Newer)", items: ["u1='__DEL__'"] }, { title: "L1 (Older)", items: ["u1='old_v1'"] }]), note: "Step 1: <code>u1</code> was deleted in <code>L0</code>, while its older pre-delete value still sits uncompacted in <code>L1</code>." },
                    { stage: rowHTML("Probe MemTable", [{ t: "'u1' not in MemTable -> check L0", c: "is-act" }]), note: "Step 2: MemTable misses." },
                    { stage: rowHTML("Buggy L0 Check", [{ t: "Sees '__DEL__', ignores it, and keeps searching L1!", c: "is-out" }]), note: "Step 3: Reader mistakenly treats a tombstone like a cache miss." },
                    { stage: rowHTML("Zombie Resurrection!", [{ t: "L1 returns 'old_v1' -> Deleted user data leaked back to API!", c: "is-out" }]), note: "<b>Conclusion.</b> Ignoring tombstones or compacting them away before reaching the bottommost level resurrects deleted keys." },
                ]);
            }
            return framesFrom([
                { stage: panesHTML([{ title: "MemTable", items: ["u2='v3'"] }, { title: "L0 (Newer)", items: ["u1='__DEL__'"] }, { title: "L1 (Older)", items: ["u1='old_v1'"] }]), note: "Step 1: Lookup <code>GET('u1')</code> searches strictly newest layer -> oldest layer." },
                { stage: rowHTML("1. Probe MemTable", [{ t: "'u1' absent -> descend to L0", c: "is-act" }]), note: "Step 2: Active MemTable misses." },
                { stage: rowHTML("2. Probe L0 SSTable", [{ t: "Found key 'u1' == TOMBSTONE ('__DEL__') -> HALT SEARCH!", c: "is-done" }]), note: "Step 3: Tombstone proves <code>u1</code> was deleted more recently than any deeper SSTable; <code>L1</code> is never read!" },
                { stage: rowHTML("Returned Value", [{ t: "None (0 zombie data leaks, 1 fewer disk read)", c: "is-done" }]), note: "<b>Conclusion.</b> Any hit in a newer LSM layer — whether live value or tombstone — immediately terminates the lookup." },
            ]);
        },
    };

    VIZ["t21-gin-and-brin-indexes"] = {
        title: "GIN Inverted Posting-List Intersection & BRIN Block-Range Min/Max Pruning",
        legend: [["lg-done", "matched / scanned"], ["lg-out", "pruned 1 MB range"], ["lg-act", "intersecting"]],
        options: [
            { value: "gin", label: "GIN Inverted Index: Token Posting-List Intersection" },
            { value: "brin", label: "BRIN Index: Tiny Min/Max Block-Range Pruning" },
        ],
        build(opt = "gin") {
            if (opt === "brin") {
                return framesFrom([
                    { stage: cellsHTML(["P0..99 [1..100]", "P100..199 [101..200]", "P200..299 [201..300]", "P300..399 [301..400]"]), note: "Step 1: Tiny BRIN index stores only <code>(min_ts, max_ts)</code> per 100-page block range." },
                    { stage: cellsHTML(["P0..99 (max 100 < 220)", "P100..199 (max 200 < 220)", "P200..299 [201..300]", "P300..399 [301..400]"], { 0: "is-out", 1: "is-out" }), note: "Step 2: Query <code>WHERE ts BETWEEN 220 AND 260</code> skips Ranges 0 and 1 immediately." },
                    { stage: cellsHTML(["Skipped", "Skipped", "SCAN P200..299!", "P300..399 (min 301 > 260)"], { 0: "is-out", 1: "is-out", 2: "is-done", 3: "is-out" }), note: "Step 3: Range 3 is also skipped (<code>301 &gt; 260</code>); only Range 2 is read from disk!" },
                    { stage: rowHTML("Footprint Win", [{ t: "75% of ranges pruned. On 10M rows: 32 KB BRIN index vs 214 MB B+Tree!", c: "is-done" }]), note: "<b>Conclusion.</b> BRIN excels on naturally correlated append-only time-series tables." },
                ]);
            }
            return framesFrom([
                { stage: panesHTML([{ title: "Posting List: 'wal'", items: ["2", "7", "14", "29", "42"] }, { title: "Posting List: 'recovery'", items: ["7", "19", "29", "88"] }]), note: "Step 1: GIN maps each token/JSON path to a sorted list of tuple IDs (TIDs)." },
                { stage: panesHTML([{ title: "'wal' (ptr i)", items: [{ text: "2 (< 7 -> advance)", cls: "is-out" }, { text: "7 == 7 MATCH!", cls: "is-done" }, "14", "29", "42"] }, { title: "'recovery' (ptr j)", items: [{ text: "7 == 7 MATCH!", cls: "is-done" }, "19", "29", "88"] }]), note: "Step 2: Two-pointer sweep advances past <code>2</code> and emits first intersection <code>TID 7</code>." },
                { stage: panesHTML([{ title: "'wal' (ptr i)", items: ["2", { text: "7", cls: "is-done" }, { text: "14 (< 19)", cls: "is-out" }, { text: "29 == 29 MATCH!", cls: "is-done" }, { text: "42", cls: "is-out" }] }, { title: "'recovery' (ptr j)", items: [{ text: "7", cls: "is-done" }, { text: "19 (< 29)", cls: "is-out" }, { text: "29 == 29 MATCH!", cls: "is-done" }, "88"] }]), note: "Step 3: Pointers leapfrog past <code>14, 19</code>, match <code>TID 29</code>, and finish." },
                { stage: rowHTML("Matched Docs", [{ t: "TID 7", c: "is-done" }, { t: "TID 29", c: "is-done" }]), note: "<b>Conclusion.</b> GIN posting-list intersection answers multi-token and <code>JSONB @&gt;</code> containment queries in sub-millisecond linear time." },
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
                return framesFrom([
                    { stage: cellsHTML(["Doc1", "Doc2", "Doc3", "...", "Doc1,000,000"], { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 4: "is-cmp" }), note: "Step 1: Without an inverted index, every document body on disk must be fetched and tokenized." },
                    { stage: rowHTML("I/O Volume", [{ t: "Reads 1,000,000 heap rows even when 'recovery' appears in only 4 rows!", c: "is-out" }]), note: "Step 2: 99.9996% of disk reads are wasted on non-matching rows." },
                    { stage: rowHTML("LIKE Bug", [{ t: "LIKE '%wal%' also falsely matches 'firewall'!", c: "is-out" }]), note: "Step 3: Raw substring scans ignore word boundaries." },
                    { stage: rowHTML("Verdict", [{ t: "Seconds of CPU + disk thrash per search query", c: "is-out" }]), note: "<b>Conclusion.</b> Full document scans cannot scale for multi-tag or full-text search." },
                ]);
            }
            return framesFrom([
                { stage: stackHTML(cellsHTML([2, 7, 14, 29, 42], { 0: "is-active" }, { 0: "i=0" }), cellsHTML([7, 19, 29, 88], { 0: "is-active" }, { 0: "j=0" })), note: "Step 1: Compare <code>A[0]=2 &lt; B[0]=7</code> -> advance <code>i</code>." },
                { stage: stackHTML(cellsHTML([2, 7, 14, 29, 42], { 0: "is-out", 1: "is-done" }, { 1: "HIT" }), cellsHTML([7, 19, 29, 88], { 0: "is-done" }, { 0: "HIT" })), note: "Step 2: <code>A[1]=7 == B[0]=7</code> -> emit <code>7</code> and advance both pointers!" },
                { stage: stackHTML(cellsHTML([2, 7, 14, 29, 42], { 0: "is-out", 1: "is-done", 2: "is-out", 3: "is-active" }, { 3: "i=3" }), cellsHTML([7, 19, 29, 88], { 0: "is-done", 1: "is-out", 2: "is-active" }, { 2: "j=2" })), note: "Step 3: Skip <code>14 &lt; 19</code> and <code>19 &lt; 29</code>, landing on <code>A[3]=29 == B[2]=29</code>!" },
                { stage: rowHTML("Intersection Output", [{ t: "[7, 29] (Computed in 6 integer comparisons, 0 heap scans!)", c: "is-done" }]), note: "<b>Conclusion.</b> Sorted TID posting lists intersect in <code>O(|A| + |B|)</code> pure integer instructions." },
            ]);
        },
    };

    VIZ["t22-columnar-dictionary-rle"] = {
        title: "Columnar Execution: Dictionary + Run-Length Encoding (RLE) Without Decompression",
        legend: [["lg-act", "dictionary lookup"], ["lg-done", "direct RLE run sum"], ["lg-out", "skipped non-matching run"]],
        build() {
            return framesFrom([
                { stage: panesHTML([{ title: "Chunk Dictionary", items: ["'DE' -> code 0", "'US' -> code 1", "'IN' -> code 2"] }, { title: "RLE Stream (2,700 rows in 4 pairs!)", items: ["(code=0, len=400)", "(code=1, len=1200)", "(code=2, len=300)", "(code=1, len=800)"] }]), note: "Step 1: 2,700 string rows compress into a 3-entry dictionary plus 4 <code>(code, run_length)</code> pairs." },
                { stage: rowHTML("1. Resolve Predicate", [{ t: "WHERE country = 'US' -> Dictionary['US'] == code 1", c: "is-act" }]), note: "Step 2: Engine translates string <code>'US'</code> to integer <code>code = 1</code> once in the chunk header." },
                { stage: cellsHTML(["(0, 400) skip", "(1, 1200) +1200!", "(2, 300) skip", "(1, 800) +800!"], { 0: "is-out", 1: "is-done", 2: "is-out", 3: "is-done" }), note: "Step 3: Scan 4 RLE pairs directly: add <code>1200 + 800 = 2000</code> without materializing a single string!" },
                { stage: rowHTML("Result", [{ t: "COUNT(*) = 2000 (4 integer checks instead of 2,700 string allocations!)", c: "is-done" }]), note: "<b>Conclusion.</b> Columnar engines execute filters and aggregates directly on Dictionary, RLE, and Bit-Packed integer vectors." },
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
            if (opt === "eager") {
                return framesFrom([
                    { stage: rowHTML("Allocate Array", [{ t: "Inflating 4 runs into 2,700 heap String objects...", c: "is-out" }]), note: "Step 1: Decompressor allocates 2,700 strings in memory." },
                    { stage: cellsHTML(["'DE'x400", "'US'x1200", "'IN'x300", "'US'x800"], { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp" }), note: "Step 2: CPU executes 2,700 string-equality comparisons." },
                    { stage: barsHTML([2700, 4], { 0: "is-out", 1: "is-done" }), note: "Step 3: 675x more loop iterations and memory traffic than RLE." },
                    { stage: rowHTML("Result", [{ t: "Count = 2000 (after 2,700 string checks)", c: "is-out" }]), note: "<b>Conclusion.</b> Decompressing before filtering forfeits the CPU advantage of columnar codecs." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("Header Lookup", [{ t: "dict['US'] -> code 1 (O(1))", c: "is-act" }]), note: "Step 1: Map <code>'US'</code> to integer <code>1</code> (if absent, return <code>0</code> immediately in <code>O(1)</code>!)." },
                { stage: cellsHTML(["(0, 400)", "(1, 1200)", "(2, 300)", "(1, 800)"], { 0: "is-out", 1: "is-active" }), note: "Step 2: Run 0 (<code>code 0 != 1</code>) skipped; Run 1 matches -> <code>total = 1200</code>." },
                { stage: cellsHTML(["(0, 400)", "(1, 1200)", "(2, 300)", "(1, 800)"], { 0: "is-out", 1: "is-done", 2: "is-out", 3: "is-done" }), note: "Step 3: Run 2 skipped; Run 3 matches -> <code>total = 1200 + 800 = 2000</code>." },
                { stage: rowHTML("Result", [{ t: "Count = 2000 in 4 integer checks (675x less CPU work!)", c: "is-done" }]), note: "<b>Conclusion.</b> Pushing predicates into RLE and Dictionary codecs turns billion-row rollups into millisecond scans." },
            ]);
        },
    };

    VIZ["t23-hnsw-and-hybrid-filter"] = {
        title: "HNSW Multi-Layer Graph Descent & Multi-Tenant Hybrid Filter Trap",
        legend: [["lg-act", "HNSW greedy hop"], ["lg-done", "tenant=42 match"], ["lg-out", "tenant=1 filtered out"]],
        build() {
            return framesFrom([
                { stage: pipelineSVG(["Layer 2 (Highway)", "Layer 1 (Regional)", "Layer 0 (All Vecs)", "Tenant Filter"], { 0: "n-act" }, { 0: "Long jump" }), note: "Step 1: Query embedding enters sparse top Layer 2 and takes long greedy hops toward the target neighborhood." },
                { stage: pipelineSVG(["Layer 2 (Highway)", "Layer 1 (Regional)", "Layer 0 (All Vecs)", "Tenant Filter"], { 0: "n-done", 1: "n-act", 2: "n-act" }, { 2: "ef_search beam" }), note: "Step 2: Drops through Layer 1 into dense Layer 0, expanding candidate beam <code>ef_search</code>." },
                { stage: tableHTML(["Rank", "Doc ID", "tenant_id", "Similarity"], [["1", "Doc 1", "1 (Giant Tenant)", "0.99"], ["2", "Doc 2", "1 (Giant Tenant)", "0.98"], ["3", "Doc 3", "1 (Giant Tenant)", "0.95"], ["4", "Doc 4", "42 (Target!)", "0.91"], ["5", "Doc 5", "42 (Target!)", "0.85"]], { 0: "is-act", 1: "is-act", 3: "is-done", 4: "is-done" }), note: "Step 3: Notice global Top-2 are both <code>tenant=1</code>! Naive Top-2 + Post-Filter would cut off Ranks 4–5 and return <code>[]</code>!" },
                { stage: rowHTML("Iterative / Pre-Filtered Output", [{ t: "Doc 4 (0.91)", c: "is-done" }, { t: "Doc 5 (0.85)", c: "is-done" }]), note: "<b>Conclusion.</b> Multi-tenant vector search must combine HNSW with iterative filtered traversal (<code>hnsw.iterative_scan</code>) or B+Tree pre-filtering." },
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
            if (opt === "post") {
                return framesFrom([
                    { stage: cellsHTML(["D1(t1:0.99)", "D2(t1:0.98)", "D3(t1:0.95)", "D4(t42:0.91)", "D5(t42:0.85)"], { 0: "is-active", 1: "is-active" }), note: "Step 1: Unfiltered global ANN fetches only Top <code>k = 2</code> neighbors: <code>[D1, D2]</code>." },
                    { stage: cellsHTML(["D1(t1!=42)", "D2(t1!=42)"], { 0: "is-out", 1: "is-out" }), note: "Step 2: Outer <code>WHERE tenant_id = 42</code> discards <code>D1</code> and <code>D2</code>." },
                    { stage: panesHTML([{ title: "Returned Rows", items: [], empty: "[] (0 results even though D4 & D5 exist!)" }]), note: "Step 3: Caller receives empty RAG context!" },
                    { stage: rowHTML("Bug", [{ t: "Small tenants suffer 0% recall whenever big tenants dominate top-K!", c: "is-out" }]), note: "<b>Conclusion.</b> Never post-filter a fixed <code>k</code> global ANN slice on selective metadata predicates." },
                ]);
            }
            return framesFrom([
                { stage: cellsHTML(["D1(t1)", "D2(t1)", "D3(t1)", "D4(t42:0.91)", "D5(t42:0.85)"], { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-active", 4: "is-active" }), note: "Step 1: Scope candidate set (or iterative HNSW beam) to <code>tenant_id == 42</code>." },
                { stage: cellsHTML(["D4 (dot = 0.91)", "D5 (dot = 0.85)"], { 0: "is-cmp", 1: "is-cmp" }), note: "Step 2: Score surviving tenant vectors by dot-product similarity." },
                { stage: cellsHTML(["D4 (Rank 1)", "D5 (Rank 2)"], { 0: "is-done", 1: "is-done" }), note: "Step 3: Take top <code>k = 2</code> tenant matches." },
                { stage: rowHTML("Returned IDs", [{ t: "[4, 5] (Exact Top-2 for Tenant 42)", c: "is-done" }]), note: "<b>Conclusion.</b> Predicate-aware filtering guarantees non-empty, high-recall multi-tenant vector retrieval." },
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
            return framesFrom([
                { stage: panesHTML([{ title: "Canonical Logical Tree", items: ["1. Join ALL 10,000 R (300B) x S (200B) -> 5,000,000 B!", "2. Filter WHERE tier='VIP' AND cents>5000", "3. Project 24B columns"] }]), note: "Step 1: Unoptimized parse tree joins full wide tables before filtering or pruning columns." },
                { stage: panesHTML([{ title: "Push Selection (σ) Down", items: [{ text: "σ(tier='VIP')(R): 10,000 -> 200 rows!", cls: "is-act" }, { text: "σ(cents>5000)(S): 50% surviving!", cls: "is-act" }] }]), note: "Step 2: Equivalence <code>σ(R ⋈ S) ≡ σ(R) ⋈ σ(S)</code> pushes single-table filters directly onto leaf scans." },
                { stage: panesHTML([{ title: "Push Projection (π) Down", items: [{ text: "R width: 300 B -> 16 B (drop 38 unused cols!)", cls: "is-done" }, { text: "S width: 200 B -> 8 B", cls: "is-done" }] }]), note: "Step 3: Early column pruning strips unused text columns before tuples enter join memory." },
                { stage: rowHTML("Intermediate Join Volume", [{ t: "5,000,000 B -> 2,400 B (Fits in L1 CPU cache!)", c: "is-done" }]), note: "<b>Conclusion.</b> Logical pushdown and subquery unnesting cut intermediate data volume by orders of magnitude before physical costing even begins." },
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
            if (opt === "naive") {
                return framesFrom([
                    { stage: rowHTML("Scan R & S", [{ t: "10,000 rows x 300B + 10,000 rows x 200B", c: "is-act" }]), note: "Step 1: Both tables stream all 40+ columns untouched into the Join operator." },
                    { stage: rowHTML("Materialize Join", [{ t: "10,000 pairs x 500B = 5,000,000 bytes allocated!", c: "is-out" }]), note: "Step 2: Hash table buffers megabytes of rows that will fail <code>WHERE</code> a microsecond later." },
                    { stage: rowHTML("Late Filter", [{ t: "Throws away 99% of rows (9,900 pairs discarded)", c: "is-out" }]), note: "Step 3: Post-join filter discards almost everything just built." },
                    { stage: rowHTML("Total Cost", [{ t: "5,000,000 intermediate bytes", c: "is-out" }]), note: "<b>Conclusion.</b> Deferring filters and projections above joins wastes memory and causes temp disk spills." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("Leaf Scan R", [{ t: "Filter tier='VIP' (200 rows) + prune to 16B = 3,200 B", c: "is-done" }]), note: "Step 1: Only 200 narrow 16-byte tuples leave <code>Scan(R)</code>." },
                { stage: rowHTML("Leaf Scan S", [{ t: "Filter cents>5000 (50%) + prune to 8B", c: "is-done" }]), note: "Step 2: Only high-value 8-byte tuples leave <code>Scan(S)</code>." },
                { stage: rowHTML("Join Output", [{ t: "100 surviving pairs x (16B + 8B) = 2,400 B", c: "is-done" }]), note: "Step 3: Entire hash table fits inside a 32 KB L1 CPU cache!" },
                { stage: rowHTML("Speedup", [{ t: "2,083x smaller intermediate footprint!", c: "is-done" }]), note: "<b>Conclusion.</b> Pushdown rewrites win unconditionally on every dataset." },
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
                return framesFrom([
                    { stage: panesHTML([{ title: "idx_city TIDs", items: ["(40,2)", "(12,1)", "(40,5)", "(7,3)"] }, { title: "idx_role TIDs", items: ["(40,5)", "(7,3)", "(99,0)", "(40,2)"] }]), note: "Step 1: Two separate single-column indexes produce unsorted matching TIDs." },
                    { stage: rowHTML("BitmapAnd (&)", [{ t: "Common TIDs = {(7,3), (40,2), (40,5)}", c: "is-act" }]), note: "Step 2: Bitwise <code>AND</code> intersects both bitmaps in RAM." },
                    { stage: cellsHTML(["Page 7 (read once)", "Page 40 (read once for BOTH slots 2 & 5!)"], { 0: "is-done", 1: "is-done" }), note: "Step 3: Deduplicating and sorting page IDs visits <code>Page 7</code> then <code>Page 40</code> sequentially once each!" },
                    { stage: rowHTML("I/O Win", [{ t: "Zero backward seeks, zero duplicate page pins!", c: "is-done" }]), note: "<b>Conclusion.</b> Bitmap scans bridge medium-selectivity queries by turning random index hops into sequential heap sweeps." },
                ]);
            }
            return framesFrom([
                { stage: panesHTML([{ title: "Covering Index Leaves", items: ["(t42, 500)->P10", "(t42, 300)->P10", "(t42, 700)->P11", "(t42, 900)->P12"] }, { title: "Visibility Map (L1 RAM)", items: ["P10: all_visible = 1", "P11: all_visible = 1", "P12: all_visible = 0 (dirty!)"] }]), note: "Step 1: Covering index holds all needed columns, while the tiny 2-bit/page Visibility Map tracks MVCC cleanliness." },
                { stage: rowHTML("Pages 10 & 11", [{ t: "VM == 1 -> Emit 3 tuples straight from index (0 Heap Fetches!)", c: "is-done" }]), note: "Step 2: Pages 10 and 11 were vacuumed clean — zero heap I/O!" },
                { stage: rowHTML("Page 12", [{ t: "VM == 0 -> Fetch Heap Page 12 to verify tuple xmin/xmax", c: "is-act" }]), note: "Step 3: Page 12 had a recent update, so only its tuples require a heap visibility check." },
                { stage: rowHTML("Takeaway", [{ t: "Frequent autovacuum keeps VM=1 so Index-Only Scans stay truly heap-free", c: "is-done" }]), note: "<b>Conclusion.</b> Healthy <code>autovacuum</code> is mandatory for fast PostgreSQL <code>Index Only Scan</code> performance." },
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
            if (opt === "stale") {
                return framesFrom([
                    { stage: cellsHTML(["(10,1)", "(10,4)", "(11,2)", "(12,0)", "(12,5)"]), note: "Step 1: Covering index matches 5 TIDs across pages 10, 11, and 12." },
                    { stage: rowHTML("Visibility Map", [{ t: "P10=0, P11=0, P12=0 (autovacuum hasn't run yet!)", c: "is-out" }]), note: "Step 2: Every VM bit is <code>0</code>." },
                    { stage: cellsHTML(["Heap P10", "Heap P10", "Heap P11", "Heap P12", "Heap P12"], { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out", 4: "is-out" }), note: "Step 3: Executor performs <code>5 / 5</code> heap tuple visibility checks (`Heap Fetches: 5`)." },
                    { stage: rowHTML("Diagnosis", [{ t: "Covering index secretly degraded into a standard heap-fetching Index Scan!", c: "is-out" }]), note: "<b>Conclusion.</b> When <code>EXPLAIN ANALYZE</code> shows high <code>Heap Fetches</code>, tune per-table <code>autovacuum</code>." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("Visibility Map", [{ t: "P10=1 (clean), P11=1 (clean), P12=0 (recent write)", c: "is-done" }]), note: "Step 1: Tuned <code>autovacuum</code> keeps <code>all_visible = 1</code> on settled pages 10 and 11." },
                { stage: cellsHTML(["(10,1) 0-Heap!", "(10,4) 0-Heap!", "(11,2) 0-Heap!", "(12,0) Check", "(12,5) Check"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-active", 4: "is-active" }), note: "Step 2: First 3 tuples emit directly from index leaves in RAM." },
                { stage: rowHTML("Page 12 Check", [{ t: "Only 2 tuples on recently modified Page 12 touch the heap", c: "is-act" }]), note: "Step 3: Heap fetches drop by <code>60%</code> (`5 -> 2`)." },
                { stage: rowHTML("Result", [{ t: "Heap Fetches = 2 (approaches 0 across steady-state pages!)", c: "is-done" }]), note: "<b>Conclusion.</b> The 2-bit Visibility Map lets PostgreSQL keep secondary indexes free of MVCC bloat while enabling zero-heap reads." },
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
            if (opt === "inlj") {
                return framesFrom([
                    { stage: panesHTML([{ title: "Tiny Outer R (15 VIPs)", items: [{ text: "vip_id = 42", cls: "is-act" }, "vip_id = 88", "... (15 rows)"] }, { title: "Huge Inner S (50,000 pages)", items: ["B+Tree Index on S(user_id)"] }]), note: "Step 1: Outer relation <code>R</code> has only <code>15</code> rows after filtering." },
                    { stage: rowHTML("B+Tree Probe", [{ t: "vip_id=42 -> 3 B+Tree page hops in S (49,997 pages of S untouched!)", c: "is-done" }]), note: "Step 2: Each outer row probes <code>S</code>'s B+Tree in 3 cached hops." },
                    { stage: rowHTML("Total Cost", [{ t: "2 + (15 * 3) = 47 page reads (vs 50,002 for Hash Join!)", c: "is-done" }]), note: "Step 3: Finishes 1,000x faster than scanning all of <code>S</code>." },
                    { stage: rowHTML("Sweet Spot", [{ t: "INLJ dominates whenever outer row count m is tiny and inner key is indexed", c: "is-done" }]), note: "<b>Conclusion.</b> Index Nested Loop avoids touching huge inner tables when outer selectivity is sharp." },
                ]);
            }
            if (opt === "smj") {
                return framesFrom([
                    { stage: stackHTML(cellsHTML(["1:A1", "1:A2", "3:A3"], { 0: "is-active" }, { 0: "L" }), cellsHTML(["1:B1", "1:B2", "2:B3"], { 0: "is-active" }, { 0: "R" })), note: "Step 1: Both inputs stream already sorted on join key (e.g. straight from B+Tree indexes!)." },
                    { stage: stackHTML(cellsHTML(["1:A1", "1:A2", "3:A3"], { 0: "is-done", 1: "is-done" }), cellsHTML(["1:B1", "1:B2", "2:B3"], { 0: "is-done", 1: "is-done" })), note: "Step 2: Equal-key peer group <code>key = 1</code> cross-products <code>{A1,A2} x {B1,B2}</code> -> 4 pairs!" },
                    { stage: stackHTML(cellsHTML(["1:A1", "1:A2", "3:A3"], { 2: "is-active" }, { 2: "3>2" }), cellsHTML(["1:B1", "1:B2", "2:B3"], { 2: "is-out" }, { 2: "adv R" })), note: "Step 3: The right key <code>2</code> is smaller than the left key <code>3</code>, so the right cursor moves past <code>2:B3</code> and reaches the end." },
                    { stage: rowHTML("Emitted", [{ t: "(1,A1,B1), (1,A1,B2), (1,A2,B1), (1,A2,B2) — pre-sorted output!", c: "is-done" }]), note: "<b>Conclusion.</b> Sort-Merge Join runs in linear memory with zero hash-collision skew and preserves sort order for upstream operators." },
                ]);
            }
            return framesFrom([
                { stage: panesHTML([{ title: "Phase 1: Build Hash Table on Smaller R (2,500 pages)", items: [{ text: "bucket[h(1)] -> [A1, A2]", cls: "is-act" }, { text: "bucket[h(3)] -> [A3]", cls: "is-act" }] }, { title: "Larger S (50,000 pages)", items: ["waiting to stream..."] }]), note: "Step 1 (Build): Scan smaller relation <code>R</code> once into an in-memory hash table." },
                { stage: panesHTML([{ title: "RAM Hash Table (R)", items: [{ text: "bucket[h(1)] -> HIT [A1, A2]!", cls: "is-done" }] }, { title: "Phase 2: Stream Probe S", items: [{ text: "Streaming S row (1, B1) -> O(1) lookup", cls: "is-act" }] }]), note: "Step 2 (Probe): Stream huge <code>S</code> one page at a time without buffering <code>S</code> in RAM!" },
                { stage: rowHTML("Grace Spill Guard", [{ t: "If R > work_mem: partition R & S on disk by h1(k), then join matching buckets with h2(k)", c: "is-cmp" }]), note: "Step 3: Grace Hash Join handles multi-GB tables cleanly in 2 disk passes." },
                { stage: rowHTML("Total Cost", [{ t: "2,500 + 50,000 = 52,500 sequential page reads (11.5x faster than INLJ!)", c: "is-done" }]), note: "<b>Conclusion.</b> Hash Join is the default powerhouse for large unindexed or low-selectivity equi-joins." },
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
            if (opt === "forced-inlj") {
                return framesFrom([
                    { stage: rowHTML("Stale Stats Bug", [{ t: "Planner thinks outer R has 15 rows, actual rows = 200,000!", c: "is-out" }]), note: "Step 1: Outdated statistics trick planner into choosing Index Nested Loop." },
                    { stage: rowHTML("Loop Execution", [{ t: "200,000 outer rows * 3 B+Tree pages = 600,000 random page lookups!", c: "is-out" }]), note: "Step 2: Executor hammers <code>S</code> with 600,000 scattered random reads." },
                    { stage: barsHTML([602500, 52500], { 0: "is-out", 1: "is-done" }), note: "Step 3: <code>602,500</code> random reads vs <code>52,500</code> sequential Hash Join reads!" },
                    { stage: rowHTML("Outcome", [{ t: "11.5x more pages read + random seek latency penalty", c: "is-out" }]), note: "<b>Conclusion.</b> Large outer cardinalities turn Index Nested Loop into the worst bottleneck in SQL." },
                ]);
            }
            return framesFrom([
                { stage: tableHTML(["Regime", "INLJ Cost", "Hash Join Cost", "Winner"], [["m = 15 rows (M=2)", "47", "50,002", "INLJ (1,064x cheaper!)"]], { 0: "is-done" }), note: "Step 1: Below crossover (<code>m * 3 &lt; 50,000</code>, i.e., <code>m &lt; 16,667</code> rows), <code>INLJ</code> wins decisively." },
                { stage: rowHTML("Crossover Point", [{ t: "m = 16,667 outer rows -> INLJ cost equals full scan of S", c: "is-cmp" }]), note: "Step 2: At ~16.7K outer rows, probing <code>S</code>'s index costs more than scanning all 50,000 pages of <code>S</code> sequentially." },
                { stage: tableHTML(["Regime", "INLJ Cost", "Hash Join Cost", "Winner"], [["m = 15 rows (M=2)", "47", "50,002", "INLJ"], ["m = 200,000 (M=2500)", "602,500", "52,500", "HashJoin (11.5x cheaper!)"]], { 0: "is-done", 1: "is-done" }), note: "Step 3: Above crossover, CBO switches cleanly to <code>HashJoin</code>." },
                { stage: rowHTML("Takeaway", [{ t: "Accurate ANALYZE row estimates drive the INLJ <-> HashJoin switch", c: "is-done" }]), note: "<b>Conclusion.</b> Cost-based crossover picks sub-ms index probes for point queries and linear hash sweeps for bulk joins." },
            ]);
        },
    };

    VIZ["t27-external-merge-sort"] = {
        title: "External (B - 1)-Way Merge-Sort: Sorting 100,000 Pages With 512 RAM Frames",
        legend: [["lg-act", "in-RAM sort / min-heap"], ["lg-done", "final sorted output"]],
        build() {
            return framesFrom([
                { stage: panesHTML([{ title: "Unsorted Disk Table", items: ["100,000 pages (800 MB)"] }, { title: "work_mem Budget", items: [{ text: "B = 512 frames (4 MB RAM)", cls: "is-act" }] }]), note: "Step 1: Table is 200x bigger than <code>work_mem</code>; cannot sort in RAM in one shot." },
                { stage: panesHTML([{ title: "Pass 0: Quicksort 512-Page Chunks", items: [{ text: "Produces ceil(100000 / 512) = 196 sorted temp runs on disk", cls: "is-act" }] }]), note: "Step 2 (Pass 0): Read 512 pages, quicksort in RAM, write Run #0..#195 (<code>200,000</code> page I/Os)." },
                { stage: panesHTML([{ title: "Pass 1: 511-Way Tournament Min-Heap", items: [{ text: "511 input frames >= 196 runs -> ALL 196 runs merge in 1 pass!", cls: "is-done" }] }, { title: "Output Frame #511", items: [{ text: "Streams final sorted result!", cls: "is-done" }] }]), note: "Step 3 (Pass 1): Stream 1 page from each of the 196 runs through a min-heap into 1 output frame." },
                { stage: rowHTML("Total Cost", [{ t: "2 passes total (400,000 I/Os) — and if LIMIT 20 is present, Top-N heap uses 0 disk spills!", c: "is-done" }]), note: "<b>Conclusion.</b> High fan-in <code>(B - 1)</code>-way merge sorts hundreds of gigabytes in just 2 passes." },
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
            if (opt === "2way") {
                return framesFrom([
                    { stage: rowHTML("Pass 0 (B=3)", [{ t: "ceil(100,000 / 3) = 33,334 sorted runs of 3 pages each", c: "is-act" }]), note: "Step 1: Tiny 3-frame buffer produces 33,334 initial runs." },
                    { stage: rowHTML("Binary Merge Tree", [{ t: "ceil(log2(33,334)) = 16 merge passes (33334 -> 16667 -> ... -> 1)", c: "is-out" }]), note: "Step 2: Merging only 2 runs at a time takes 16 full dataset rewrites!" },
                    { stage: barsHTML([3400000, 400000], { 0: "is-out", 1: "is-done" }), note: "Step 3: <code>17 * 2 * 100,000 = 3,400,000</code> page I/Os (`27.2 GB` temp disk traffic for an `800 MB` table!)." },
                    { stage: rowHTML("Verdict", [{ t: "17 passes, 3,400,000 I/Os", c: "is-out" }]), note: "<b>Conclusion.</b> Starving sort operators of <code>work_mem</code> multiplies temp disk I/O logarithmically." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("Pass 0 (B=512)", [{ t: "ceil(100,000 / 512) = 196 sorted runs of 4 MB each", c: "is-act" }]), note: "Step 1: 4 MB buffer creates just 196 sorted runs." },
                { stage: rowHTML("Fan-In Check", [{ t: "196 runs <= 511 input frames -> ceil(log_511(196)) = 1 merge pass!", c: "is-done" }]), note: "Step 2: Every single run fits its current head page in RAM simultaneously." },
                { stage: barsHTML([3400000, 400000], { 0: "is-dim", 1: "is-done" }), note: "Step 3: Total I/O drops 8.5x from <code>3,400,000</code> down to <code>400,000</code>!" },
                { stage: rowHTML("Verdict", [{ t: "2 passes, 400,000 I/Os (SET LOCAL work_mem eliminates multi-pass spills)", c: "is-done" }]), note: "<b>Conclusion.</b> Modest <code>work_mem</code> gives massive fan-in `B - 1`, collapsing external sorts to 2 passes." },
            ]);
        },
    };

    VIZ["t28-cbo-cardinality-and-dp"] = {
        title: "Cost-Based Optimizer: Correlated Selectivity Bug & Selinger DP Join Ordering",
        legend: [["lg-out", "9.8x row underestimate / 1M inter rows"], ["lg-done", "exact stats / 200 inter rows"]],
        build() {
            return framesFrom([
                { stage: tableHTML(["Statistic", "Formula on 1,000,000 Orders", "Predicted Rows"], [["Independent Default", "1M * P(DE=0.10) * P(EUR=0.10)", "10,000 (9.8x LOW!)"], ["CREATE STATISTICS", "1M * P(DE=0.10) * P(EUR|DE=0.98)", "98,000 (EXACT!)"]], { 0: "is-act", 1: "is-done" }), note: "Step 1: Multi-column dependency statistics cure correlated-column underestimates." },
                { stage: panesHTML([{ title: "Bad Join Order: (Orders ⋈ Items) ⋈ VIPs", items: [{ text: "Emits 1,000,000 intermediate tuples!", cls: "is-out" }] }, { title: "Selinger DP Optimal: (VIPs ⋈ Orders) ⋈ Items", items: [{ text: "100 VIPs -> 200 Orders -> 1,000 Items!", cls: "is-done" }] }]), note: "Step 2: Bottom-up Dynamic Programming explores 1-table, 2-table, then 3-table subsets." },
                { stage: rowHTML("Interesting Orders", [{ t: "DP retains cheapest overall plan + cheapest pre-sorted plan per subset", c: "is-act" }]), note: "Step 3: Keeping interesting sort orders lets an index scan eliminate downstream <code>ORDER BY</code> sorts for free." },
                { stage: rowHTML("Speedup", [{ t: "5,000x fewer intermediate join tuples (200 vs 1,000,000)!", c: "is-done" }]), note: "<b>Conclusion.</b> Accurate histograms + extended dependency stats let Selinger DP pick selective join prefixes first." },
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
            if (opt === "ind") {
                return framesFrom([
                    { stage: rowHTML("Single-Col Stats", [{ t: "P(country='DE') = 0.10, P(currency='EUR') = 0.10", c: "is-act" }]), note: "Step 1: Planner knows single-column frequencies but nothing about their correlation." },
                    { stage: rowHTML("Multiply", [{ t: "1,000,000 * 0.10 * 0.10 = 10,000 estimated rows", c: "is-out" }]), note: "Step 2: Assumes German orders are no more likely to use Euros than US orders!" },
                    { stage: rowHTML("Bad Plan Choice", [{ t: "10,000 < crossover -> Picks Index Nested Loop for 98,000 actual rows!", c: "is-out" }]), note: "Step 3: Underestimate tricks optimizer into 294,000 random index probes." },
                    { stage: rowHTML("Symptom in EXPLAIN", [{ t: "rows=10000 ... actual rows=98000 (9.8x gap!)", c: "is-out" }]), note: "<b>Conclusion.</b> Correlated predicates cause multiplicative cardinality underestimates." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("DDL", [{ t: "CREATE STATISTICS s_geo (dependencies) ON country, currency FROM orders;", c: "is-act" }]), note: "Step 1: Register functional dependency statistics and run <code>ANALYZE</code>." },
                { stage: rowHTML("Measured Dependency", [{ t: "country => currency degree = 0.98", c: "is-done" }]), note: "Step 2: Catalog records conditional probability <code>P(EUR | DE) = 0.98</code>." },
                { stage: rowHTML("Estimate", [{ t: "1,000,000 * 0.10 * 0.98 = 98,000 estimated rows (matches actual 98,000!)", c: "is-done" }]), note: "Step 3: Cardinality estimate lands within 1% of reality." },
                { stage: rowHTML("Optimal Plan", [{ t: "98,000 > crossover -> Picks sequential Hash Join!", c: "is-done" }]), note: "<b>Conclusion.</b> Extended multi-column statistics cure correlated-filter plan regressions." },
            ]);
        },
    };

    VIZ["t29-volcano-vs-vectorized"] = {
        title: "Execution Models on 10M Rows: Volcano next() vs 2,048-Row Vectorized SIMD vs LLVM JIT",
        legend: [["lg-out", "40M virtual calls"], ["lg-done", "19,532 L1 SIMD batches / JIT registers"]],
        build() {
            return framesFrom([
                { stage: rowHTML("1. Volcano Iterator (Tuple-at-a-Time)", [{ t: "40,000,000 virtual next() calls (1 row per call, 0 SIMD)", c: "is-out" }]), note: "Step 1: Classic OLTP pull model pays 4 function-pointer dispatches on every single row." },
                { stage: rowHTML("2. Vectorized Engine (Batch = 2,048)", [{ t: "19,532 batch calls (16 KB column vectors fit L1 cache + AVX2 SIMD!)", c: "is-done" }]), note: "Step 2: Processing 2,048 contiguous ints per tight loop cuts dispatch 2,048x and unlocks 8-wide SIMD instructions." },
                { stage: rowHTML("3. LLVM Fused JIT Pipeline", [{ t: "Compiles Scan->Filter->Math->Agg into 1 native CPU-register loop", c: "is-act" }]), note: "Step 3: Fused machine code eliminates intermediate memory writes between pipeline operators." },
                { stage: rowHTML("JIT Cost Gate", [{ t: "Skip 45 ms LLVM compile on 1.2 ms OLTP; enable on 840 ms OLAP (-> 285 ms!)", c: "is-done" }]), note: "<b>Conclusion.</b> Volcano keeps 1-row OLTP lean, while L1 vectorization and cost-gated JIT power billion-row analytics." },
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
            if (opt === "volcano") {
                return framesFrom([
                    { stage: pipelineSVG(["Scan.next()", "Filter.next()", "Proj.next()", "Agg.next()"], { 0: "n-act", 1: "n-act", 2: "n-act", 3: "n-act" }, { 0: "1 row", 1: "1 row", 2: "1 row", 3: "1 row" }), note: "Step 1: Root pulls 1 tuple at a time across 4 virtual operator boundaries." },
                    { stage: rowHTML("CPU Stalls", [{ t: "Indirect vtable jumps prevent compiler loop unrolling & SIMD", c: "is-out" }]), note: "Step 2: Instruction cache and branch predictor thrash between 4 operator implementations." },
                    { stage: rowHTML("Call Count", [{ t: "10,000,000 rows * 4 operators = 40,000,000 virtual calls!", c: "is-out" }]), note: "Step 3: Dispatch instructions outnumber actual arithmetic work." },
                    { stage: rowHTML("Verdict", [{ t: "CPU-bound bottleneck on multi-million-row scans", c: "is-out" }]), note: "<b>Conclusion.</b> Tuple-at-a-time interpretation leaves modern SIMD vector units idle." },
                ]);
            }
            return framesFrom([
                { stage: pipelineSVG(["ScanBatch", "FilterVec", "ProjSIMD", "AggSIMD"], { 0: "n-act", 1: "n-act" }, { 0: "2,048 int64s (16 KB)", 1: "Bitmask sel" }), note: "Step 1: <code>ScanBatch</code> fills a 16 KB column vector fitting right inside 32 KB L1 data cache." },
                { stage: pipelineSVG(["ScanBatch", "FilterVec", "ProjSIMD", "AggSIMD"], { 0: "n-done", 1: "n-done", 2: "n-act", 3: "n-act" }, { 2: "AVX2 / NEON", 3: "Tight C++ loop" }), note: "Step 2: Each operator runs a branchless 2,048-element SIMD loop over hot L1 memory." },
                { stage: rowHTML("Call Count", [{ t: "ceil(10,000,000 / 2048) * 4 = ONLY 19,532 batch dispatches!", c: "is-done" }]), note: "Step 3: Virtual call overhead shrinks by 99.95% (`2,048x`)." },
                { stage: rowHTML("Verdict", [{ t: "10x–50x higher analytical scan throughput per CPU core", c: "is-done" }]), note: "<b>Conclusion.</b> Sizing columnar batches to L1 cache unlocks full hardware memory and SIMD bandwidth." },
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
            return framesFrom([
                { stage: panesHTML([{ title: "RAM Buffer Pool", items: [{ text: "P7 dirty (recLSN=420)", cls: "is-cmp" }, { text: "P9 dirty (recLSN=480)", cls: "is-cmp" }] }, { title: "WAL Stream", items: ["LSN 420: UPD P7", "LSN 480: UPD P9"] }]), note: "Step 1 (<code>NO-FORCE</code>): Dirty pages P7 and P9 stay lazily in RAM without random SSD writes at commit time." },
                { stage: rowHTML("Group Commit (24 Concurrent Threads)", [{ t: "1 single NVMe fsync() flushes all 24 commits -> 19,200 TPS!", c: "is-done" }]), note: "Step 2: Group Commit batches 24 waiting transactions into one <code>1.25 ms</code> WAL flush barrier." },
                { stage: panesHTML([{ title: "Fuzzy Checkpoint @ LSN 500", items: [{ text: "Records DPT = {P7: 420, P9: 480}", cls: "is-act" }] }, { title: "First Post-Checkpoint Touch", items: [{ text: "Writes 8 KB Full-Page Image (FPW) against 4 KB torn writes", cls: "is-done" }] }]), note: "Step 3: Fuzzy checkpoint records Dirty Page Table without halting traffic; first touch logs an FPW." },
                { stage: rowHTML("Crash Redo Start", [{ t: "min(checkpoint 500, min(DPT 420, 480)) = LSN 420!", c: "is-done" }]), note: "<b>Conclusion.</b> <code>STEAL + NO-FORCE</code> + Group Commit + Fuzzy Checkpoints maximize OLTP write speed without sacrificing crash durability." },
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
            if (opt === "serial") {
                return framesFrom([
                    { stage: cellsHTML(["Tx1 fsync(1.25ms)", "Tx2 fsync(1.25ms)", "Tx3 fsync(1.25ms)"], { 0: "is-active" }), note: "Step 1: Thread 1 blocks <code>1.25 ms</code> waiting for dedicated NVMe flush." },
                    { stage: cellsHTML(["Tx1 done", "Tx2 fsync(1.25ms)", "Tx3 waiting"], { 0: "is-done", 1: "is-active" }), note: "Step 2: Thread 2 pays its own separate <code>1.25 ms</code> flush barrier." },
                    { stage: barsHTML([800, 19200], { 0: "is-out", 1: "is-dim" }), note: "Step 3: <code>1000 ms / 1.25 ms = 800 TPS</code> hard physical ceiling!" },
                    { stage: rowHTML("Bottleneck", [{ t: "99% of disk bandwidth idle while waiting on individual flush barriers", c: "is-out" }]), note: "<b>Conclusion.</b> Single-connection sequential commit loops bottleneck immediately on storage flush RTT." },
                ]);
            }
            return framesFrom([
                { stage: panesHTML([{ title: "Shared WAL Ring Buffer", items: [{ text: "Tx1..Tx24 append LSN 9001..9024 in RAM", cls: "is-act" }] }]), note: "Step 1: 24 concurrent worker threads append compact WAL records into the shared ring buffer simultaneously." },
                { stage: rowHTML("WAL Flush Leader", [{ t: "Leader calls fsync(up_to_LSN=9024) ONCE (1.25 ms)", c: "is-act" }]), note: "Step 2: One leader thread issues a single <code>fsync()</code> covering all 24 records." },
                { stage: rowHTML("Wake All 24", [{ t: "All 24 transactions mark COMMIT OK simultaneously!", c: "is-done" }]), note: "Step 3: Amortized flush time drops to <code>0.052 ms</code> per transaction!" },
                { stage: barsHTML([800, 19200], { 0: "is-dim", 1: "is-done" }), note: "<b>Conclusion.</b> Group Commit scales durable commit throughput linearly with concurrent writers (<code>19,200 TPS</code>)." },
            ]);
        },
    };

    VIZ["t31-aries-three-phases"] = {
        title: "ARIES 3-Phase Crash Recovery: Analysis -> Redo (Repeat History) -> Loser Undo + CLRs",
        legend: [["lg-act", "active recovery pass"], ["lg-done", "winner durable / loser undone"], ["lg-out", "uncommitted loser"]],
        build() {
            return framesFrom([
                { stage: panesHTML([{ title: "WAL on Disk at Crash", items: ["LSN 10: T1 UPD P1 (100->150)", { text: "LSN 20: T2 UPD P2 (200->999) [NO COMMIT]", cls: "is-out" }, { text: "LSN 30: T1 COMMIT", cls: "is-done" }] }, { title: "Stale / Stolen Disk Pages", items: ["P1: (lsn=0, val=100) [NO-FORCE stale]", "P2: (lsn=20, val=999) [STEAL dirty!]"] }]), note: "Crash Scene: Winner <code>T1</code>'s <code>150</code> never flushed to P1, while Loser <code>T2</code>'s uncommitted <code>999</code> WAS stolen to P2!" },
                { stage: rowHTML("Phase 1: Analysis (Forward)", [{ t: "Losers ATT = {T2 @ LSN 20}; Dirty DPT = {P1: 10, P2: 20}", c: "is-act" }]), note: "Phase 1 (Analysis): Scans forward from checkpoint to identify uncommitted loser <code>T2</code> and dirty pages." },
                { stage: panesHTML([{ title: "Phase 2: Redo (Repeat History Forward)", items: [{ text: "LSN 10: P1.lsn(0) < 10 -> Redo P1 = 150!", cls: "is-done" }, "LSN 20: P2.lsn(20) >= 20 -> Skip idempotently!"] }]), note: "Phase 2 (Redo): Repeats history forward guarded by <code>page_lsn &lt; record.lsn</code>, restoring exact crash-time state." },
                { stage: panesHTML([{ title: "Phase 3: Undo Losers Backward + Write CLR", items: [{ text: "Undo T2 LSN 20 -> P2 restored to 200 + CLR(lsn=31, undoNext=None)", cls: "is-done" }] }, { title: "Recovered Disk", items: [{ text: "P1 = 150 (T1), P2 = 200 (T2 rolled back!)", cls: "is-done" }] }]), note: "<b>Conclusion.</b> ARIES Analysis, idempotent Redo, and CLR-guarded Undo recover both <code>NO-FORCE</code> durability and <code>STEAL</code> atomicity." },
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
            if (opt === "naive") {
                return framesFrom([
                    { stage: cellsHTML(["LSN 10: UPD", "LSN 20: UPD (Undone!)", "LSN 30: UPD (Undone!)", "CRASH #2!"], { 1: "is-cmp", 2: "is-cmp", 3: "is-out" }), note: "Step 1: First recovery undid LSN 30 and LSN 20 before a second power outage hit." },
                    { stage: cellsHTML(["LSN 30 (RE-UNDONE!)", "LSN 20 (RE-UNDONE!)", "LSN 10"], { 0: "is-out", 1: "is-out" }), note: "Step 2: Without CLRs, second reboot re-walks 30 and 20 all over again!" },
                    { stage: rowHTML("Data Corruption", [{ t: "Relative delta (+40) applied twice -> balance corrupted permanently!", c: "is-out" }]), note: "Step 3: Double-undoing logical deltas breaks data integrity." },
                    { stage: rowHTML("Liveness Bug", [{ t: "Repeated power blips can loop recovery forever!", c: "is-out" }]), note: "<b>Conclusion.</b> Undo without logged Compensation Log Records is neither idempotent nor crash-terminating." },
                ]);
            }
            return framesFrom([
                { stage: cellsHTML(["LSN 10: UPD", "LSN 20: UPD", "LSN 30: UPD", "LSN 40: CLR(undoNext=10)"], { 3: "is-done" }), note: "Step 1: Before Crash #2, undoing 30 and 20 appended <code>CLR 40</code> with <code>undoNextLSN = 10</code>." },
                { stage: rowHTML("Reboot #2 Redo", [{ t: "Redo replays CLR 40 (redo-only!) so 30 & 20 stay undone", c: "is-act" }]), note: "Step 2: ARIES Redo replays CLRs forward just like normal updates." },
                { stage: cellsHTML(["LSN 10: UNDID!", "LSN 20 (skipped)", "LSN 30 (skipped)", "LSN 40 -> jumps to 10!"], { 0: "is-done", 1: "is-dim", 2: "is-dim", 3: "is-active" }), note: "Step 3: Phase 3 Undo reads <code>CLR 40</code> and teleports directly to <code>undoNext = 10</code>!" },
                { stage: rowHTML("Undone Set", [{ t: "Only remaining [10] undone -> recovery terminates cleanly!", c: "is-done" }]), note: "<b>Conclusion.</b> <code>CLR.undoNextLSN</code> guarantees strictly decreasing undo work across arbitrary repeated crashes." },
            ]);
        },
    };

    VIZ["t32-write-skew-and-anomalies"] = {
        title: "The On-Call Doctors Write Skew Under Snapshot Isolation (Repeatable Read)",
        legend: [["lg-act", "concurrent snapshot read"], ["lg-out", "0 doctors on call!"], ["lg-done", "Serializable abort rescues invariant"]],
        build() {
            return framesFrom([
                { stage: tableHTML(["doctor", "on_call", "Invariant: COUNT(on_call) >= 1"], [["doc_ada", "TRUE", "Total = 2 (Valid)"], ["doc_bob", "TRUE", "Total = 2 (Valid)"]], { 0: "is-done", 1: "is-done" }), note: "Step 1: Both Ada and Bob start on call (`count = 2 >= 1`)." },
                { stage: panesHTML([{ title: "Tx 1 (Ada @ Snap t0)", items: [{ text: "SELECT count(*) WHERE on_call -> 2 (Safe!)", cls: "is-act" }] }, { title: "Tx 2 (Bob @ Snap t0)", items: [{ text: "SELECT count(*) WHERE on_call -> 2 (Safe!)", cls: "is-act" }] }]), note: "Step 2: Both transactions open concurrent snapshots at `t0` and both observe `2` doctors on call." },
                { stage: panesHTML([{ title: "Tx 1 Writes {doc_ada}", items: ["UPDATE doc_ada = FALSE; COMMIT -> OK"] }, { title: "Tx 2 Writes {doc_bob}", items: [{ text: "Disjoint row! Snapshot Isolation lets Tx 2 COMMIT too!", cls: "is-out" }] }]), note: "Step 3: Because `{doc_ada} ∩ {doc_bob} == ∅`, Snapshot Isolation sees zero row write conflict!" },
                { stage: stackHTML(tableHTML(["doctor", "on_call"], [["doc_ada", "FALSE"], ["doc_bob", "FALSE"]], { 0: "is-act", 1: "is-act" }), rowHTML("Fix", [{ t: "SERIALIZABLE (SSI) detects rw cycle & aborts Tx 2 with SQLSTATE 40001!", c: "is-done" }])), note: "<b>Conclusion.</b> Snapshot Isolation (`Repeatable Read`) permits disjoint-row <b>Write Skew</b>; multi-row invariants require `SERIALIZABLE` or parent locking." },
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
            if (opt === "si") {
                return framesFrom([
                    { stage: panesHTML([{ title: "Tx 1 Sets", items: ["Read: {ada, bob}", "Write: {ada}"] }, { title: "Tx 2 Sets", items: ["Read: {ada, bob}", "Write: {bob}"] }]), note: "Step 1: Both transactions read both rows and write disjoint single rows." },
                    { stage: rowHTML("SI Check", [{ t: "Write1 {ada} ∩ Write2 {bob} == Empty Set!", c: "is-act" }]), note: "Step 2: First-Committer-Wins checks ONLY overlapping write sets." },
                    { stage: rowHTML("Both Commit!", [{ t: "ada=OFF, bob=OFF -> 0 doctors remain on call!", c: "is-out" }]), note: "Step 3: Hospital invariant is silently violated." },
                    { stage: rowHTML("Outcome", [{ t: "si_conflict() == False (Blind to disjoint Write Skew)", c: "is-out" }]), note: "<b>Conclusion.</b> Write-write conflict detection alone cannot protect cross-row constraints." },
                ]);
            }
            return framesFrom([
                { stage: panesHTML([{ title: "Tx 1 Sets", items: ["Read1: {ada, bob}", "Write1: {ada}"] }, { title: "Tx 2 Sets", items: ["Read2: {ada, bob}", "Write2: {bob}"] }]), note: "Step 1: Serializable engine tracks predicate `SIREAD` sets alongside `Write` sets." },
                { stage: rowHTML("Dependency 1", [{ t: "Read1 {ada, bob} ∩ Write2 {bob} = {bob} (T1 --rw--> T2)", c: "is-act" }]), note: "Step 2: Tx 2 overwrote `bob`, which Tx 1 depended on." },
                { stage: rowHTML("Dependency 2", [{ t: "Read2 {ada, bob} ∩ Write1 {ada} = {ada} (T2 --rw--> T1 CYCLE!)", c: "is-act" }]), note: "Step 3: Tx 1 overwrote `ada`, which Tx 2 depended on -> unserializable cycle!" },
                { stage: rowHTML("Safe Abort", [{ t: "Tx 2 aborted (40001) -> retries, sees 1 doctor left, and stays ON call!", c: "is-done" }]), note: "<b>Conclusion.</b> Checking `(R1 ∩ W2) ∪ (R2 ∩ W1)` catches Write Skew cleanly." },
            ]);
        },
    };

    VIZ["t33-next-key-locks-and-wfg"] = {
        title: "InnoDB Next-Key Gap Locking & Wait-For Graph (WFG) Deadlock Victim Selection",
        legend: [["lg-act", "locked Next-Key interval"], ["lg-out", "blocked phantom / aborted victim"], ["lg-done", "allowed / survivor"]],
        build() {
            return framesFrom([
                { stage: cellsHTML(["10", "(Gap 10..20 Locked!]", "20 [Locked]", "(Gap 20..30 Locked!]", "30 [Locked]", "(Gap 30..40 Free)", "40"], { 1: "is-active", 2: "is-active", 3: "is-active", 4: "is-active", 5: "is-done" }), note: "Step 1: `WHERE k BETWEEN 18 AND 25 FOR UPDATE` acquires Next-Key intervals `(10, 20]` and `(20, 30]`." },
                { stage: panesHTML([{ title: "Concurrent INSERT k = 15", items: [{ text: "15 in (10, 20] -> BLOCKED (No Phantom!)", cls: "is-out" }] }, { title: "Concurrent INSERT k = 35", items: [{ text: "35 in (30, 40) -> ALLOWED immediately!", cls: "is-done" }] }]), note: "Step 2: Sealing the index gaps blocks phantom inserts inside the range while leaving outside ranges open." },
                { stage: pipelineSVG(["T1 (undo=500)", "T2 (undo=12)", "T3 (undo=180)", "T1 (CYCLE!)"], { 0: "n-act", 1: "n-out", 2: "n-act", 3: "n-act" }, { 1: "Min undo=12!" }), note: "Step 3: When locks form a Wait-For cycle `T1 -> T2 -> T3 -> T1`, DFS spots the cycle." },
                { stage: rowHTML("Deadlock Broken", [{ t: "Aborts cheapest victim T2 (undo=12) so heavy T1 (500) & T3 (180) finish!", c: "is-done" }]), note: "<b>Conclusion.</b> Next-Key locks defeat phantoms in 2PL, while WFG cycle detection breaks deadlocks in milliseconds." },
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
            if (opt === "timeout") {
                return framesFrom([
                    { stage: rowHTML("t = 0 ms", [{ t: "T1->T2->T3->T1 cycle forms; no active WFG detector", c: "is-out" }]), note: "Step 1: All three transactions freeze completely." },
                    { stage: rowHTML("t = 15,000 ms", [{ t: "Upstream callers queue behind locked rows, filling connection pool!", c: "is-out" }]), note: "Step 2: Contending requests pile up behind the frozen cycle for 30 seconds." },
                    { stage: rowHTML("t = 30,000 ms", [{ t: "Timeout kills heavy T1 (500 undo records!) arbitrarily", c: "is-out" }]), note: "Step 3: Expensive 500-row batch rolls back after wasting 30 seconds." },
                    { stage: rowHTML("Impact", [{ t: "30,000 ms tail latency + wasted rollback of largest transaction", c: "is-out" }]), note: "<b>Conclusion.</b> Passive timeouts are an unacceptable substitute for Wait-For Graph cycle detection." },
                ]);
            }
            return framesFrom([
                { stage: cellsHTML(["Visit T1 (cost 500)", "Visit T2 (cost 12)", "Visit T3 (cost 180)"], { 0: "is-active", 1: "is-active", 2: "is-active" }), note: "Step 1: DFS pushes `stack = [T1, T2, T3]`." },
                { stage: rowHTML("Back-Edge Detected!", [{ t: "Edge T3 -> T1 hits active DFS stack at pos[T1] = 0 -> Cycle [T1, T2, T3]", c: "is-act" }]), note: "Step 2: Back-edge into the active recursion stack extracts the exact cycle." },
                { stage: tableHTML(["Tx in Cycle", "Undo Log Weight", "Decision"], [["T1", "500", "Keep alive"], ["T2", "12 (MINIMUM!)", "ABORT VICTIM (40P01)"], ["T3", "180", "Keep alive"]], { 0: "is-done", 1: "is-act", 2: "is-done" }), note: "Step 3: Lock manager picks `T2` (`undo_cost = 12`) to minimize rollback work." },
                { stage: rowHTML("Resolved", [{ t: "T2 rolls back 12 records in <1 ms; T1 and T3 immediately commit!", c: "is-done" }]), note: "<b>Conclusion.</b> WFG cycle detection + minimum-undo victim selection resolves deadlocks with minimal wasted work." },
            ]);
        },
    };

    VIZ["t34-mvcc-visibility-and-vacuum"] = {
        title: "MVCC Snapshot Visibility (xmin / xmax / active_xids) & Old-Snapshot Vacuum Horizon",
        legend: [["lg-done", "VISIBLE in snapshot 105"], ["lg-out", "INVISIBLE / dead bloat"]],
        build() {
            return framesFrom([
                { stage: rowHTML("Snapshot @ my_xid = 105", [{ t: "xmax_horizon = 105, active_xids = {102}, committed = {100,101,103,104,106}", c: "is-act" }]), note: "Step 1: Reader `105` captures snapshot: `102` is still running uncommitted, and `106` started after the snapshot!" },
                { stage: tableHTML(["Tuple", "t_xmin", "t_xmax", "Visible to 105?"], [["Tuple A", "101 (committed <105)", "0", "TRUE (Visible!)"], ["Tuple B", "102 (in active_xids!)", "0", "FALSE (Uncommitted!)"], ["Tuple C", "106 (>= horizon 105!)", "0", "FALSE (Future commit!)"], ["Tuple D", "100 (committed)", "102 (deleter active!)", "TRUE (Still visible!)"]], { 0: "is-done", 3: "is-done" }), note: "Step 2: `Tuple D` deleted by still-running `102` remains VISIBLE to `105` with zero read locks!" },
                { stage: rowHTML("Idle Tx Trap", [{ t: "If session 102 stays 'idle in transaction', oldest_xmin=102 blocks VACUUM on ALL dead tuples >=102!", c: "is-out" }]), note: "Step 3: `VACUUM` cannot recycle dead slots newer than the oldest open snapshot anywhere in the DB." },
                { stage: rowHTML("Healthy Vacuum", [{ t: "idle_in_transaction_session_timeout kills leaked sessions -> autovacuum recycles slots & refreshes VM!", c: "is-done" }]), note: "<b>Conclusion.</b> MVCC gives lock-free consistent snapshots, provided short transactions allow `oldest_xmin` and `autovacuum` to advance." },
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
            if (opt === "naive") {
                return framesFrom([
                    { stage: rowHTML("Tuple B (xmin=102, xmax=0)", [{ t: "102 <= 105 -> Naive check says TRUE (DIRTY READ of active 102!)", c: "is-out" }]), note: "Step 1: Integer comparison misses that `102` hasn't committed yet!" },
                    { stage: rowHTML("Tuple D (xmin=100, xmax=102)", [{ t: "xmax=102 != 0 -> Naive check says FALSE (hides row before 102 commits!)", c: "is-out" }]), note: "Step 2: Prematurely hides a row whose deletion hasn't even committed." },
                    { stage: rowHTML("If 102 Rolls Back", [{ t: "Reader 105 acted on phantom data that never existed!", c: "is-out" }]), note: "Step 3: Violates even basic `Read Committed` isolation." },
                    { stage: rowHTML("Buggy Vector", [{ t: "[True, True, False, False] (2 of 4 wrong!)", c: "is-out" }]), note: "<b>Conclusion.</b> Transaction IDs do not commit in strict numeric order; `active_xids` and commit status are mandatory." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("Tuple A (101, 0)", [{ t: "101 < 105, not in {102}, committed -> VISIBLE (True)", c: "is-done" }]), note: "Step 1: `101` committed before snapshot `105` began." },
                { stage: rowHTML("Tuple B (102, 0)", [{ t: "102 in active_xids {102} -> INVISIBLE (False)", c: "is-done" }]), note: "Step 2: `102` was in-flight at snapshot creation, so its inserts are hidden." },
                { stage: rowHTML("Tuple C (106, 0)", [{ t: "106 >= xmax_horizon 105 -> INVISIBLE (False)", c: "is-done" }]), note: "Step 3: `106` started after our snapshot, so even though `106` committed later, our snapshot ignores it." },
                { stage: rowHTML("Tuple D (100, 102)", [{ t: "Creator 100 seen AND deleter 102 NOT seen -> VISIBLE (True)!", c: "is-done" }]), note: "<b>Conclusion.</b> `seen(xmin) and not seen(xmax)` delivers rock-solid non-blocking snapshot isolation." },
            ]);
        },
    };

    VIZ["t35-ssi-rw-antidependency"] = {
        title: "Serializable Snapshot Isolation (SSI): Catching Consecutive rw-Antidependency Pivots",
        legend: [["lg-act", "SIREAD predicate lock"], ["lg-out", "rw-antidependency pivot -> 40001"], ["lg-done", "zero reader blocking!"]],
        build() {
            return framesFrom([
                { stage: panesHTML([{ title: "Tx 1 (Ada)", items: [{ text: "SELECT on_call -> SIREAD(Ada, Bob)", cls: "is-act" }] }, { title: "Tx 2 (Bob)", items: [{ text: "SELECT on_call -> SIREAD(Ada, Bob)", cls: "is-act" }] }]), note: "Step 1: Both readers proceed immediately with **zero blocking**, recording lightweight RAM `SIREAD` tags." },
                { stage: rowHTML("Tx 1 Updates Ada=OFF", [{ t: "Overwrites Tx 2's SIREAD(Ada) -> records edge: Tx 2 --rw--> Tx 1", c: "is-act" }]), note: "Step 2: Because Tx 2 read the old version of Ada before Tx 1's write, Tx 2 precedes Tx 1 (`T2 --rw--> T1`)." },
                { stage: rowHTML("Tx 2 Updates Bob=OFF", [{ t: "Overwrites Tx 1's SIREAD(Bob) -> records edge: Tx 1 --rw--> Tx 2 (PIVOT!)", c: "is-out" }]), note: "Step 3: Cahill's dangerous structure detected! `Tx 2` now has BOTH incoming `rw` (`T1->T2`) and outgoing `rw` (`T2->T1`)!" },
                { stage: rowHTML("40001 Retry", [{ t: "Engine aborts Tx 2 (SQLSTATE 40001); app retries closure -> sees 1 doctor -> preserves invariant!", c: "is-done" }]), note: "<b>Conclusion.</b> SSI achieves full `SERIALIZABLE` correctness without 2PL read locks by aborting `in-rw + out-rw` pivots." },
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
            if (opt === "serial") {
                return framesFrom([
                    { stage: rowHTML("Observed Edge", [{ t: "T1 reads old x; T2 updates x -> edge (T1 --rw--> T2)", c: "is-act" }]), note: "Step 1: Single read-before-overwrite antidependency recorded." },
                    { stage: panesHTML([{ title: "has_incoming_rw", items: ["T2"] }, { title: "has_outgoing_rw", items: ["T1"] }]), note: "Step 2: Compute incoming `{T2}` and outgoing `{T1}` sets." },
                    { stage: rowHTML("Intersection", [{ t: "{T2} ∩ {T1} = [] (No pivot exists!)", c: "is-done" }]), note: "Step 3: Equivalent serial order is simply `T1` followed by `T2`." },
                    { stage: rowHTML("Commit Both", [{ t: "Both T1 and T2 commit with 0 false aborts!", c: "is-done" }]), note: "<b>Conclusion.</b> A single `rw` edge never violates serializability; SSI requires two consecutive `rw` edges." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("Observed Edges", [{ t: "(T1 --rw--> T2) AND (T2 --rw--> T1)", c: "is-act" }]), note: "Step 1: Disjoint Write Skew creates mutual read-before-overwrite edges." },
                { stage: panesHTML([{ title: "has_incoming_rw", items: ["T1", "T2"] }, { title: "has_outgoing_rw", items: ["T1", "T2"] }]), note: "Step 2: Both transactions appear in both incoming and outgoing `rw` sets." },
                { stage: rowHTML("Intersection", [{ t: "incoming ∩ outgoing = ['T1', 'T2'] (Dangerous Pivots!)", c: "is-out" }]), note: "Step 3: Detector flags the second committer immediately." },
                { stage: rowHTML("Resolution", [{ t: "Second committer receives SQLSTATE 40001 and retries whole closure cleanly", c: "is-done" }]), note: "<b>Conclusion.</b> Intersecting incoming and outgoing `rw` sets spots non-serializable cycles in `O(1)` per edge." },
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
            return framesFrom([
                { stage: panesHTML([{ title: "Primary (Epoch 2)", items: [{ text: "User writes bio -> COMMIT @ LSN 920", cls: "is-done" }] }, { title: "Async Replicas", items: ["rep_1: replay_lsn = 890 (lagging)", "rep_2: replay_lsn = 925 (caught up)"] }]), note: "Step 1: Primary commits user's edit at `LSN 920` and returns session token `min_lsn = 920`." },
                { stage: panesHTML([{ title: "Causal LSN Router (min_lsn=920)", items: [{ text: "rep_1 (890 < 920) -> SKIP!", cls: "is-out" }, { text: "rep_2 (925 >= 920) -> ROUTE READ!", cls: "is-done" }] }]), note: "Step 2: Immediate page refresh skips lagging `rep_1` and reads fresh data from `rep_2` (Read-Your-Writes preserved!)." },
                { stage: rowHTML("Zombie Ex-Primary Wakes (Epoch 1)", [{ t: "Sends delayed write with token=1 < storage max_token=2 -> REJECTED!", c: "is-out" }]), note: "Step 3: Monotonic fencing tokens reject delayed packets from paused ex-leaders." },
                { stage: rowHTML("Guarantees", [{ t: "Read-Your-Writes + Replica Read Offload + Zero Split-Brain Corruption", c: "is-done" }]), note: "<b>Conclusion.</b> Session `min_lsn` routing and monotonic fencing tokens make single-leader HA clusters predictable under lag and failover." },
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
            if (opt === "rr") {
                return framesFrom([
                    { stage: rowHTML("Write Profile", [{ t: "Primary commits new avatar at LSN = 920", c: "is-done" }]), note: "Step 1: User uploads new avatar; Primary commits `LSN 920`." },
                    { stage: rowHTML("Immediate GET", [{ t: "Round-robin sends user to rep_1 (replay_lsn = 890)", c: "is-out" }]), note: "Step 2: Load balancer ignores replication lag." },
                    { stage: rowHTML("Stale Response", [{ t: "rep_1 serves OLD avatar from LSN 890!", c: "is-out" }]), note: "Step 3: User thinks their upload failed and re-submits repeatedly." },
                    { stage: rowHTML("Violation", [{ t: "Read-Your-Writes broken on 50% of refreshes", c: "is-out" }]), note: "<b>Conclusion.</b> Blind round-robin over async replicas exposes replication lag directly to end users." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("Session Cookie", [{ t: "last_write_lsn = 920 stamped on write response", c: "is-act" }]), note: "Step 1: HTTP response records the user's latest commit `LSN = 920`." },
                { stage: panesHTML([{ title: "rep_1 (LSN 890)", items: [{ text: "890 < 920 -> Ineligible", cls: "is-out" }] }, { title: "rep_2 (LSN 925)", items: [{ text: "925 >= 920 -> Eligible!", cls: "is-done" }] }]), note: "Step 2: Router checks cached replica heartbeats and selects `rep_2`." },
                { stage: rowHTML("Extreme Lag Case (LSN 950)", [{ t: "Neither 890 nor 925 >= 950 -> Routes safely to 'primary'!", c: "is-done" }]), note: "Step 3: If all replicas lag a brand-new write, router falls back cleanly to `primary`." },
                { stage: rowHTML("Result", [{ t: "100% Read-Your-Writes consistency while still offloading 95%+ reads to replicas", c: "is-done" }]), note: "<b>Conclusion.</b> `LSN`-gated routing gives primary-grade causal consistency at replica scale." },
            ]);
        },
    };

    VIZ["t37-dynamo-quorum-overlap"] = {
        title: "Leaderless Quorum Math (N = 3, W = 2, R = 2 => W + R > N) & Read Repair",
        legend: [["lg-done", "v4='paid' overlap"], ["lg-cmp", "stale v3 -> Read Repair"], ["lg-act", "quorum coordinator"]],
        build() {
            return framesFrom([
                { stage: cellsHTML(["Node 1: v4='paid' (ACK)", "Node 2: v3='pending' (Missed!)", "Node 3: v4='paid' (ACK)"], { 0: "is-done", 1: "is-cmp", 2: "is-done" }), note: "Step 1 (Write `W = 2`): Write `v4 = 'paid'` succeeds on `Node 1` and `Node 3`; `Node 2` missed the packet and still holds `v3`." },
                { stage: cellsHTML(["Node 1: v4='paid' (READ)", "Node 2: v3='pending' (READ)", "Node 3: (not polled)"], { 0: "is-active", 1: "is-active", 2: "is-dim" }), note: "Step 2 (Read `R = 2`): Reader polls `Node 1` and `Node 2`. Because `W + R = 4 > 3`, at least 1 polled node (`Node 1`) MUST have `v4`!" },
                { stage: panesHTML([{ title: "Client Response", items: [{ text: "max(v4, v3) -> returns 'paid'!", cls: "is-done" }] }, { title: "Async Read Repair", items: [{ text: "Coordinator pushes v4='paid' -> Node 2", cls: "is-act" }] }]), note: "Step 3: Coordinator returns `'paid'` immediately and repairs stale `Node 2` in the background." },
                { stage: cellsHTML(["Node 1: v4='paid'", "Node 2: v4='paid' (Repaired!)", "Node 3: v4='paid'"], { 0: "is-done", 1: "is-done", 2: "is-done" }), note: "<b>Conclusion.</b> `W + R > N` guarantees read/write replica overlap while Read Repair and Merkle trees heal divergent replicas." },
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
            if (opt === "weak") {
                return framesFrom([
                    { stage: cellsHTML(["n1: v4='paid'", "n2: v3='pending'", "n3: v3='pending'"], { 0: "is-done", 1: "is-cmp", 2: "is-cmp" }), note: "Step 1: `W = 1` returns success after writing `v4` only to `n1`." },
                    { stage: cellsHTML(["n1: v4", "n2: v3 (POLLED R=1)", "n3: v3"], { 1: "is-active" }), note: "Step 2: `R = 1` polls only `n2`." },
                    { stage: rowHTML("Stale Return", [{ t: "strict=False -> returns stale 'pending' (v3)!", c: "is-out" }]), note: "Step 3: Zero overlap between `{n1}` and `{n2}`." },
                    { stage: rowHTML("Loss Risk", [{ t: "If n1 reboots/fails before background gossip, v4 is lost!", c: "is-out" }]), note: "<b>Conclusion.</b> `W + R <= N` trades consistency and single-node durability for lowest local latency." },
                ]);
            }
            return framesFrom([
                { stage: cellsHTML(["n1: v4='paid'", "n2: v3='pending'", "n3: v4='paid'"], { 0: "is-done", 1: "is-cmp", 2: "is-done" }), note: "Step 1: `W = 2` persists `v4` across `{n1, n3}`." },
                { stage: panesHTML([{ title: "R = 2 Responses", items: ["('n1', ver=4, 'paid')", "('n2', ver=3, 'pending')"] }]), note: "Step 2: `R = 2` polls `{n1, n2}` — guaranteed intersection `{n1}`!" },
                { stage: rowHTML("Resolve & Diff", [{ t: "max_ver = 4 ('paid'); stale_nodes = ['n2'] (3 < 4)", c: "is-act" }]), note: "Step 3: Coordinator identifies `n2` as behind `ver 4`." },
                { stage: rowHTML("Outcome", [{ t: "(True, 'paid', ['n2']) -> client gets 'paid', n2 gets repaired!", c: "is-done" }]), note: "<b>Conclusion.</b> `W = 2, R = 2` on `N = 3` tolerates 1 node outage while guaranteeing latest-write visibility." },
            ]);
        },
    };

    VIZ["t38-version-vectors-and-crdts"] = {
        title: "Version Vector Causality Detection & Idempotent PN-Counter CRDT Merge",
        legend: [["lg-act", "comparing vectors"], ["lg-cmp", "concurrent sibling conflict"], ["lg-done", "converged CRDT"]],
        build() {
            return framesFrom([
                { stage: tableHTML(["Pair", "Vector 1", "Vector 2", "Relationship"], [["Causal Edit", "{A:1, B:1}", "{A:1, B:2}", "V1 < V2 (Safe Overwrite!)"]], { 0: "is-done" }), note: "Step 1: `{A:1, B:1} <= {A:1, B:2}` component-wise -> Replica B saw V1 before editing; V2 overwrites V1 cleanly." },
                { stage: tableHTML(["Pair", "Vector 1", "Vector 2", "Relationship"], [["Concurrent!", "{A:2, B:1}", "{A:1, B:2}", "V1 || V2 (A> on A, B> on B!)"]], { 0: "is-cmp" }), note: "Step 2: Neither vector dominates (`2 > 1` on A, `1 < 2` on B) -> **true concurrent conflict** detected without relying on NTP clocks!" },
                { stage: panesHTML([{ title: "Replica 1 PN-Counter", items: ["P = {A:10, B:3}", "N = {A:2, B:0}"] }, { title: "Replica 2 PN-Counter", items: ["P = {A:8, B:7}", "N = {A:2, B:1}"] }]), note: "Step 3: Merge concurrent state-based `PN-Counter` replicas via element-wise `max()`." },
                { stage: rowHTML("Converged Semilattice", [{ t: "P={A:10, B:7}, N={A:2, B:1} -> (10+7) - (2+1) = 14 (Idempotent on retries!)", c: "is-done" }]), note: "<b>Conclusion.</b> Version Vectors separate causal updates from concurrent conflicts, and CRDT semilattices merge conflicts deterministically." },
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
            if (opt === "lww") {
                return framesFrom([
                    { stage: rowHTML("Write 1 on Node A", [{ t: "A's NTP clock is +50ms fast -> stamps t = 1050 ('draft_1')", c: "is-act" }]), note: "Step 1: User saves `'draft_1'` on skewed Node A (`t = 1050`)." },
                    { stage: rowHTML("Write 2 on Node B (10ms Later!)", [{ t: "User reads 'draft_1', edits to 'final_2' on Node B (true clock t = 1010)", c: "is-act" }]), note: "Step 2: User's causal follow-up hits truthful Node B (`t = 1010`)." },
                    { stage: rowHTML("LWW Comparison", [{ t: "max(1050, 1010) == 1050 -> Node A's old 'draft_1' WINS!", c: "is-out" }]), note: "Step 3: `'final_2'` is silently discarded because `1010 < 1050`!" },
                    { stage: rowHTML("Silent Data Loss", [{ t: "Committed user edit vanished with zero error!", c: "is-out" }]), note: "<b>Conclusion.</b> Wall-clock `LWW` cannot preserve causality across physical servers with NTP drift." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("Write 1 on Node A", [{ t: "Context {} -> increments A -> V1 = {A: 1, B: 0} ('draft_1')", c: "is-act" }]), note: "Step 1: Node A stamps logical vector `{A: 1}`." },
                { stage: rowHTML("Write 2 on Node B (Carrying V1)", [{ t: "Client passes V1={A:1} -> B increments B -> V2 = {A: 1, B: 1} ('final_2')", c: "is-act" }]), note: "Step 2: Node B increments its own slot on top of the observed `{A: 1}` context." },
                { stage: rowHTML("Compare V1 vs V2", [{ t: "{A:1, B:0} <= {A:1, B:1} -> 'v1_before_v2' regardless of wall clocks!", c: "is-done" }]), note: "Step 3: Component-wise comparison proves V2 causally followed V1." },
                { stage: rowHTML("Preserved", [{ t: "'final_2' cleanly supersedes 'draft_1' (and concurrent edits flag 'concurrent_conflict')", c: "is-done" }]), note: "<b>Conclusion.</b> Logical Version Vectors capture exact causal history immune to NTP clock skew." },
            ]);
        },
    };

    VIZ["t39-consistent-hashing-ring"] = {
        title: "Scaling 4 -> 5 Shards: Modulo hash(k) % N (80% Churn) vs Consistent Hashing Ring (21.6%)",
        legend: [["lg-out", "80.0% keys moved"], ["lg-done", "21.6% keys moved (~1/5 optimum)"]],
        build() {
            return framesFrom([
                { stage: cellsHTML(["Token n0#0", "Token n2#7", "Token n1#3", "Token n3#9"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "Step 1: 4 nodes place `64` virtual tokens each (`256` points) around the `0 .. 2^32 - 1` hash circle." },
                { stage: cellsHTML(["Token n0#0", "NEW n4#1!", "Token n2#7", "Token n1#3", "NEW n4#2!", "Token n3#9"], { 1: "is-active", 4: "is-active" }), note: "Step 2: Adding `n4` splices `64` new tokens between existing neighbors." },
                { stage: panesHTML([{ title: "Naive hash(k) % 4 -> % 5", items: [{ text: "80.0% of 2,000 keys change shard!", cls: "is-out" }] }, { title: "Consistent Ring (64 vnodes)", items: [{ text: "ONLY 21.6% move (0 keys move between n0..n3!)", cls: "is-done" }] }]), note: "Step 3: Only keys sitting directly counter-clockwise of `n4`'s tokens stream to `n4`; existing nodes stay warm!" },
                { stage: rowHTML("Hot-Key Add-On", [{ t: "For celebrity single keys, append '#0..15' write salt to spread across 16 ring positions!", c: "is-done" }]), note: "<b>Conclusion.</b> Consistent hashing with virtual nodes minimizes rebalancing network churn, while key salting breaks single-key hotspots." },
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
                return framesFrom([
                    { stage: tableHTML(["hash(k)", "h % 4 (Old)", "h % 5 (New)", "Moved?"], [["12", "0", "2", "YES"], ["13", "1", "3", "YES"], ["14", "2", "4", "YES"], ["15", "3", "0", "YES"], ["20", "0", "0", "no (only 1 in 5 stays!)"]], { 0: "is-act", 1: "is-act", 2: "is-act", 3: "is-act", 4: "is-done" }), note: "Step 1: Changing divisor from `4` to `5` alters the remainder for `4/5` of integers." },
                    { stage: barsHTML([80, 22], { 0: "is-out", 1: "is-dim" }), note: "Step 2: `1,600` of `2,000` keys (`80.0%`) simultaneously invalidate caches and migrate over the network." },
                    { stage: rowHTML("Shuffle Chaos", [{ t: "Keys even shuffle uselessly from n0 -> n2 and n1 -> n3!", c: "is-out" }]), note: "Step 3: Existing nodes pointlessly trade data with each other." },
                    { stage: rowHTML("Verdict", [{ t: "80.0% churn makes live elastic scaling impossible", c: "is-out" }]), note: "<b>Conclusion.</b> Never use raw `hash(key) % physical_node_count` for elastic storage clusters." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("Build 4-Node Ring", [{ t: "4 nodes * 64 vnodes = 256 sorted uint32 ring tokens", c: "is-act" }]), note: "Step 1: Binary search `bisect_left` maps each key clockwise to its owning token." },
                { stage: rowHTML("Insert Node n4", [{ t: "Add 64 tokens for n4 -> 320 sorted ring tokens", c: "is-act" }]), note: "Step 2: `n4` claims ~1/5 of each existing node's arcs." },
                { stage: barsHTML([80, 22], { 0: "is-dim", 1: "is-done" }), note: "Step 3: Only `432` of `2,000` keys (`21.6%`) move — exclusively *into* `n4`!" },
                { stage: rowHTML("Verdict", [{ t: "21.6% movement (~20% theoretical lower bound) with uniform vnode load balance", c: "is-done" }]), note: "<b>Conclusion.</b> Virtual-node consistent rings scale shards up or down with minimal data movement." },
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
                return framesFrom([
                    { stage: pipelineSVG(["1. reserve_stock", "2. charge_card", "3. ship_label"], { 0: "n-done", 1: "n-done", 2: "n-out" }, { 0: "OK", 1: "OK", 2: "FAIL!" }), note: "Step 1: Local commits 1 and 2 succeed, then step 3 (`ship_label`) fails!" },
                    { stage: pipelineSVG(["1. reserve_stock", "2. undo:refund_card", "3. failed"], { 0: "n-done", 1: "n-act", 2: "n-out" }, { 1: "Compensate #2" }), note: "Step 2: Orchestrator pops compensation stack in **reverse LIFO order**: runs `refund_card` first!" },
                    { stage: pipelineSVG(["1. undo:release_stock", "2. refunded", "3. failed"], { 0: "n-act", 1: "n-done", 2: "n-out" }, { 0: "Compensate #1" }), note: "Step 3: Runs `release_stock` second." },
                    { stage: rowHTML("Clean Semantic Abort", [{ t: "Card refunded & stock released without holding 2PC cross-service row locks!", c: "is-done" }]), note: "<b>Conclusion.</b> Sagas replace blocking cross-service `2PC` locks with fast local commits and idempotent reverse compensations." },
                ]);
            }
            return framesFrom([
                { stage: panesHTML([{ title: "Single Local ACID Transaction", items: [{ text: "INSERT INTO orders (501, 4900)", cls: "is-done" }, { text: "INSERT INTO outbox ('evt_501')", cls: "is-done" }] }]), note: "Step 1: Business row AND outbox event commit atomically in **one** local DB transaction (zero dual-write gap!)." },
                { stage: rowHTML("CDC / Outbox Relay", [{ t: "Tails WAL/outbox -> publishes 'evt_501' to Kafka (at-least-once)", c: "is-act" }]), note: "Step 2: Debezium CDC or polling relay forwards `'evt_501'` and retries safely until Kafka acks." },
                { stage: rowHTML("Consumer Delivery #1", [{ t: "INSERT INTO consumer_seen('evt_501') ON CONFLICT DO NOTHING -> rowcount=1 -> Process!", c: "is-done" }]), note: "Step 3: Consumer records `'evt_501'` inside its own transaction and ships the order." },
                { stage: rowHTML("Consumer Retry #2", [{ t: "ON CONFLICT DO NOTHING -> rowcount=0 -> 'duplicate_ignored'!", c: "is-done" }]), note: "<b>Conclusion.</b> Atomic local Outbox + consumer `event_id` deduplication guarantees zero lost events and zero double-execution." },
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
            if (opt === "none") {
                return framesFrom([
                    { stage: rowHTML("Step 1", [{ t: "do:reserve_stock -> committed locally in Inventory DB", c: "is-done" }]), note: "Step 1: Stock reserved." },
                    { stage: rowHTML("Step 2", [{ t: "do:charge_card -> committed in Billing DB ($49 charged!)", c: "is-done" }]), note: "Step 2: Customer's credit card charged." },
                    { stage: rowHTML("Step 3", [{ t: "fail:ship_label -> Carrier API 503 Error!", c: "is-out" }]), note: "Step 3: Shipping service throws exception." },
                    { stage: rowHTML("Broken State", [{ t: "Customer billed $49 with 0 shipment & locked inventory!", c: "is-out" }]), note: "<b>Conclusion.</b> Multi-service workflows without compensating actions leak money and inventory on partial failure." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("Forward Steps 1–2", [{ t: "do:reserve_stock, do:charge_card | stack = [release_stock, refund_card]", c: "is-done" }]), note: "Step 1: Each succeeded step pushes its idempotent undo action onto the compensation stack." },
                { stage: rowHTML("Step 3 Fails", [{ t: "fail:ship_label -> switch to LIFO unwind!", c: "is-out" }]), note: "Step 2: `ship_label` fails before committing." },
                { stage: rowHTML("Unwind #1 (Top of Stack)", [{ t: "undo:refund_card", c: "is-act" }]), note: "Step 3: Refund customer's card first." },
                { stage: rowHTML("Unwind #2", [{ t: "undo:release_stock -> status = 'aborted_cleanly'!", c: "is-done" }]), note: "<b>Conclusion.</b> Reverse-order idempotent compensations restore global semantic consistency cleanly." },
            ]);
        },
    };

    VIZ["t41-raft-log-and-readindex"] = {
        title: "Raft Consensus: Majority Log Commit, (lastTerm, lastIndex) Vote Safety & ReadIndex",
        legend: [["lg-done", "majority committed / safe"], ["lg-out", "rejected stale candidate / minority leader"]],
        build() {
            return framesFrom([
                { stage: panesHTML([{ title: "Candidate A (Stale Long Log)", items: [{ text: "len=9, lastTerm=2", cls: "is-out" }] }, { title: "Voter B (Committed Term 3)", items: [{ text: "len=6, lastTerm=3", cls: "is-done" }] }]), note: "Step 1 (Election Safety): Candidate A has a LONGER log (`9 > 6`), but older `lastTerm = 2 < 3` -> Voter B **denies vote** so committed Term-3 entry is never wiped!" },
                { stage: cellsHTML(["Leader n4 (Term 4)", "Follower n2 (ACK)", "Follower n3 (ACK)", "n1 (Partitioned)", "n5 (Slow)"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-out" }), note: "Step 2 (Majority Commit): Leader `n4` replicates `(term=4, idx=7)` to `3 / 5` quorum and advances `commitIndex = 7`." },
                { stage: panesHTML([{ title: "Partitioned Old Leader n1", items: [{ text: "ReadIndex heartbeat gets 2/5 acks -> REJECTS READ!", cls: "is-out" }] }, { title: "True Leader n4", items: [{ text: "ReadIndex heartbeat gets 3/5 acks -> SERVES FRESH!", cls: "is-done" }] }]), note: "Step 3 (Linearizable Read): `ReadIndex` confirms majority leadership before serving RAM state, defeating split-brain stale reads!" },
                { stage: rowHTML("Strict Serializability", [{ t: "Multi-Raft consensus + ReadIndex / Bounded Leases = Linearizable & Fault-Tolerant!", c: "is-done" }]), note: "<b>Conclusion.</b> Raft's `(lastTerm, lastIndex)` voting rule and `ReadIndex` heartbeats guarantee both durability and real-time read linearizability." },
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
            if (opt === "len") {
                return framesFrom([
                    { stage: panesHTML([{ title: "Cand A", items: ["9 uncommitted entries from dead Term 2"] }, { title: "Voter", items: ["6 entries ending in COMMITTED Term 3"] }]), note: "Step 1: Partitioned ex-leader A accumulated 9 un-replicated entries in Term 2." },
                    { stage: rowHTML("Buggy Check", [{ t: "9 >= 6 -> Voter grants vote to stale Candidate A!", c: "is-out" }]), note: "Step 2: Comparing length ignores that Term 3 superseded Term 2." },
                    { stage: rowHTML("Catastrophic Overwrite", [{ t: "New leader A forces followers to truncate committed Term 3 entry #6!", c: "is-out" }]), note: "Step 3: Majority-acknowledged transaction permanently lost!" },
                    { stage: rowHTML("Broken Safety", [{ t: "Violates Raft Leader Completeness Theorem", c: "is-out" }]), note: "<b>Conclusion.</b> Log length alone never proves a candidate holds latest committed entries." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("Compare Term First", [{ t: "Cand A (term=2, idx=9) vs Voter (term=3, idx=6): 2 < 3 -> DENY VOTE!", c: "is-done" }]), note: "Step 1: Higher `lastLogTerm` (`3 > 2`) wins immediately regardless of index `9`." },
                { stage: rowHTML("Candidate B Requests Vote", [{ t: "Cand B (term=3, idx=6) vs Voter (term=3, idx=6)", c: "is-act" }]), note: "Step 2: Candidate B from the majority partition has `lastLogTerm == 3`." },
                { stage: rowHTML("Tie-Break by Index", [{ t: "Terms equal (3 == 3) AND 6 >= 6 -> GRANT VOTE!", c: "is-done" }]), note: "Step 3: Candidate B holds every committed entry and wins Term 4 leadership." },
                { stage: rowHTML("Outcome", [{ t: "A -> False, B -> True (100% Leader Completeness)", c: "is-done" }]), note: "<b>Conclusion.</b> Lexicographic `(lastLogTerm, lastLogIndex)` comparison ensures elected leaders always contain all committed entries." },
            ]);
        },
    };

    VIZ["t42-aurora-disaggregation-vs-spanner"] = {
        title: "Cloud-Native Storage Disaggregation ('The Log IS the Database') vs Traditional Block I/O",
        legend: [["lg-out", "33,168 B page amplification"], ["lg-done", "1,200 B WAL-only 4/6 quorum"]],
        build() {
            return framesFrom([
                { stage: panesHTML([{ title: "Traditional Compute + Mirrored EBS", items: [{ text: "200B WAL + 8192B FPW + 8192B Dirty Page x 2 = 33,168 B!", cls: "is-out" }] }]), note: "Step 1: Traditional cloud block volumes ship full 8 KB pages and torn-page FPWs across the network." },
                { stage: panesHTML([{ title: "Stateless SQL Compute (Aurora)", items: [{ text: "Ships ONLY 200-Byte WAL records (0 FPW, 0 checkpoints!)", cls: "is-act" }] }, { title: "6 Storage Nodes Across 3 AZs", items: ["AZ1: s1, s2", "AZ2: s3, s4", "AZ3: s5, s6"] }]), note: "Step 2: Disaggregated compute strips out background page flushing and streams only compact redo records." },
                { stage: cellsHTML(["AZ1-s1 ACK", "AZ1-s2 ACK", "AZ2-s3 ACK", "AZ2-s4 ACK", "AZ3-s5 (async)", "AZ3-s6 (async)"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "Step 3: Commits as soon as **4 of 6** storage nodes acknowledge (`1,200 B` total — `27.6x` less network traffic!)." },
                { stage: rowHTML("Cloud Superpowers", [{ t: "Fast crash recovery + up to 15 read replicas on the same storage + quick copy-on-write clones!", c: "is-done" }]), note: "<b>Conclusion.</b> Offloading page materialization to a multi-AZ WAL storage fleet eliminates network page amplification and checkpoint stalls." },
            ]);
        },
    };

    VIZ["q42-log-is-the-database"] = {
        title: "Network Write Traffic for One 200-Byte Update: Mirrored Block EBS vs Disaggregated WAL",
        legend: [["lg-out", "33,168 bytes"], ["lg-done", "1,200 bytes (27.6x less)"]],
        options: [
            { value: "aurora", label: "Optimal: WAL-Only Storage Disaggregation (6 Copies)" },
            { value: "ebs", label: "Baseline: Mirrored Block Volume (WAL + FPW + Dirty Page)" },
        ],
        build(opt = "aurora") {
            if (opt === "ebs") {
                return framesFrom([
                    { stage: rowHTML("1. WAL Write", [{ t: "200 B redo + 8,192 B Full-Page Image (torn-write guard) = 8,392 B", c: "is-out" }]), note: "Step 1: First edit after checkpoint logs an entire 8 KB page image into WAL." },
                    { stage: rowHTML("2. Checkpointer Flush", [{ t: "+ 8,192 B dirty heap page written to data file = 16,584 B", c: "is-out" }]), note: "Step 2: Background checkpointer flushes the 8 KB data page a second time." },
                    { stage: rowHTML("3. Storage Mirroring (2x)", [{ t: "16,584 B * 2 network block mirrors = 33,168 bytes!", c: "is-out" }]), note: "Step 3: Network block volume replicates every block write across storage mirrors." },
                    { stage: barsHTML([33168, 1200], { 0: "is-out", 1: "is-dim" }), note: "<b>Conclusion.</b> Block-level storage amplifies a 200-byte row edit by 165x on the network." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("1. Compute Node", [{ t: "Mutates page in RAM; emits ONLY 200-byte logical/physiological WAL record", c: "is-act" }]), note: "Step 1: No Full-Page Images or dirty data-page flushes ever leave compute." },
                { stage: rowHTML("2. Fan-Out to 6 AZ Nodes", [{ t: "6 * 200 B = 1,200 bytes total across 3 Availability Zones!", c: "is-done" }]), note: "Step 2: Losing a whole AZ leaves 4 copies, so the `4 / 6` write quorum still works. Losing an AZ plus one more node leaves 3: writes pause, but the `3 / 6` read quorum keeps the data safe." },
                { stage: rowHTML("3. Smart Storage Materialization", [{ t: "Storage nodes apply WAL onto 8 KB pages locally in background", c: "is-done" }]), note: "Step 3: Cold buffer misses read ready-made 8 KB pages straight from storage." },
                { stage: barsHTML([33168, 1200], { 0: "is-dim", 1: "is-done" }), note: "<b>Conclusion.</b> Shipping redo logs instead of 8 KB blocks cuts network write bandwidth 27.6x while tripling durability copies." },
            ]);
        },
    };

    VIZ["t43-cdc-to-iceberg-lakehouse"] = {
        title: "Log-Based WAL CDC -> Apache Iceberg Lakehouse Atomic Manifests & Time Travel",
        legend: [["lg-act", "WAL CDC stream"], ["lg-done", "immutable ACID snapshot"]],
        build() {
            return framesFrom([
                { stage: pipelineSVG(["OLTP WAL", "Debezium CDC", "Kafka Stream", "Iceberg Parquet", "Catalog CAS"], { 0: "n-act", 1: "n-act" }, { 1: "op: c / u / d" }), note: "Step 1: Debezium decodes logical WAL stream (`create`, `update`, AND hard `delete`) with zero OLTP polling queries." },
                { stage: pipelineSVG(["OLTP WAL", "Debezium CDC", "Kafka Stream", "Iceberg Parquet", "Catalog CAS"], { 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-act" }, { 3: "Immutable S3 files" }), note: "Step 2: Streaming writer batches events into immutable columnar Parquet data + delete-vector files on S3." },
                { stage: pipelineSVG(["OLTP WAL", "Debezium CDC", "Kafka Stream", "Iceberg Parquet", "Catalog CAS"], { 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-done", 4: "n-done" }, { 4: "Snapshot s300!" }), note: "Step 3: One atomic catalog pointer flip publishes `Snapshot s300` without blocking concurrent readers!" },
                { stage: panesHTML([{ title: "Time Travel (AS OF ts=250)", items: [{ text: "Reads Snapshot s200: [p1.parquet, p2.parquet]", cls: "is-done" }] }, { title: "Live Query (ts=300)", items: [{ text: "Reads Snapshot s300: [p3_compacted.parquet]", cls: "is-done" }] }]), note: "<b>Conclusion.</b> Log-based CDC + Iceberg metadata trees bring full ACID isolation, hard-delete fidelity, and time travel to S3 object storage." },
            ]);
        },
    };

    VIZ["q43-cdc-vs-polling"] = {
        title: "Propagating Hard DELETEs to Analytics: updated_at Polling vs Log-Based WAL CDC",
        legend: [["lg-out", "ghost deleted row!"], ["lg-done", "exact mirror {1: 'paid'}"]],
        options: [
            { value: "cdc", label: "Optimal: WAL CDC Stream ('u' + 'd' Events)" },
            { value: "poll", label: "Baseline: SELECT * WHERE updated_at > last_ts" },
        ],
        build(opt = "cdc") {
            if (opt === "poll") {
                return framesFrom([
                    { stage: panesHTML([{ title: "OLTP Table @ ts=10", items: ["1: 'open'", "2: 'cancelled'"] }, { title: "Warehouse Mirror", items: ["1: 'open'", "2: 'cancelled'"] }]), note: "Step 1: Both stores start synced at `ts = 10`." },
                    { stage: panesHTML([{ title: "OLTP Mutations", items: ["UPDATE id=1 -> 'paid' (ts=20)", { text: "DELETE FROM orders WHERE id=2!", cls: "is-out" }] }]), note: "Step 2: Row 1 updates to `'paid'`, and Row 2 is hard-deleted from OLTP." },
                    { stage: rowHTML("Poll Query", [{ t: "SELECT * FROM orders WHERE updated_at > 10 -> returns ONLY [(1, 'paid', 20)]", c: "is-act" }]), note: "Step 3: Deleted Row 2 is gone from the table, so polling never sees it!" },
                    { stage: rowHTML("Corrupted Mirror", [{ t: "{1: 'paid', 2: 'cancelled'} -> Ghost Row 2 lives forever in BI reports!", c: "is-out" }]), note: "<b>Conclusion.</b> Query-based `updated_at` polling is blind to hard `DELETE` statements." },
                ]);
            }
            return framesFrom([
                { stage: panesHTML([{ title: "Warehouse Mirror @ ts=10", items: ["1: 'open'", "2: 'cancelled'"] }, { title: "WAL Logical Slot", items: ["('u', 1, 'paid')", "('d', 2, None)"] }]), note: "Step 1: WAL records both the `UPDATE` on Row 1 and the `DELETE` tombstone on Row 2." },
                { stage: rowHTML("Replay Event 1", [{ t: "op='u', pk=1 -> mirror[1] = 'paid'", c: "is-act" }]), note: "Step 2: Upsert updates Row 1 in the analytical mirror." },
                { stage: rowHTML("Replay Event 2", [{ t: "op='d', pk=2 -> mirror.pop(2)!", c: "is-done" }]), note: "Step 3: Delete event purges Row 2 cleanly." },
                { stage: rowHTML("Exact Mirror", [{ t: "{1: 'paid'} (100% faithful to OLTP primary)", c: "is-done" }]), note: "<b>Conclusion.</b> Log-based CDC captures every state transition and hard deletion in exact commit order." },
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
            return framesFrom([
                { stage: rowHTML("1. Auth Middleware", [{ t: "BEGIN; SET LOCAL app.tenant_id = '42';", c: "is-act" }]), note: "Step 1: Middleware binds authenticated `tenant_id = 42` for the duration of this transaction only." },
                { stage: rowHTML("2. Buggy App Query", [{ t: "SELECT id, cents FROM invoices; (Developer forgot WHERE tenant_id = 42!)", c: "is-out" }]), note: "Step 2: New endpoint runs an unscoped `SELECT *` with zero `WHERE` filter!" },
                { stage: tableHTML(["id", "tenant_id", "cents", "RLS Policy Check (tenant_id == 42)"], [["1", "42", "5000", "ALLOW"], ["2", "99", "88000", "BLOCKED BY KERNEL RLS!"], ["3", "42", "1200", "ALLOW"]], { 0: "is-done", 1: "is-act", 2: "is-done" }), note: "Step 3: PostgreSQL `RLS` automatically injects `WHERE tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::int` before scanning!" },
                { stage: rowHTML("3. COMMIT Cleanup", [{ t: "Returns [(1, 5000), (3, 1200)] & SET LOCAL auto-clears for PgBouncer reuse!", c: "is-done" }]), note: "<b>Conclusion.</b> Non-owner `NOBYPASSRLS` roles + `FORCE ROW LEVEL SECURITY` + `SET LOCAL` stop cross-tenant leaks even when app code omits `WHERE`." },
            ]);
        },
    };

    VIZ["q44-rls-policy"] = {
        title: "Unscoped SELECT id, cents FROM invoices: Raw Table vs Session-Scoped RLS Policy",
        legend: [["lg-out", "Tenant 99 leaked!"], ["lg-done", "Tenant 42 isolated"]],
        options: [
            { value: "rls", label: "Optimal: Session-Scoped RLS / Security Barrier Policy" },
            { value: "raw", label: "Baseline: App-Only Filtering (1 Bug Leaks All Tenants)" },
        ],
        build(opt = "rls") {
            if (opt === "raw") {
                return framesFrom([
                    { stage: rowHTML("Session", [{ t: "Caller authenticated as Tenant 42", c: "is-act" }]), note: "Step 1: HTTP request belongs to Tenant 42." },
                    { stage: rowHTML("Unscoped SQL", [{ t: "SELECT id, cents FROM invoices_raw;", c: "is-out" }]), note: "Step 2: Endpoint omits `WHERE tenant_id = ?`." },
                    { stage: tableHTML(["id", "tenant_id", "cents"], [["1", "42", "5000"], ["2", "99 (RIVAL TENANT!)", "88000"], ["3", "42", "1200"]], { 1: "is-act" }), note: "Step 3: Database has no row policy and returns rival Tenant 99's `$880` invoice!" },
                    { stage: rowHTML("Breach", [{ t: "Cross-tenant data breach from a single missing WHERE clause", c: "is-out" }]), note: "<b>Conclusion.</b> Relying purely on human discipline across hundreds of queries invites cross-tenant leaks." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("Tx Context", [{ t: "session_ctx.tenant_id = 42 (SET LOCAL)", c: "is-act" }]), note: "Step 1: Middleware stamps `42` into transaction context." },
                { stage: rowHTML("Policy Rewrite", [{ t: "Engine rewrites query -> WHERE tenant_id = 42", c: "is-act" }]), note: "Step 2: Security policy attaches tenant predicate automatically inside the query rewriter." },
                { stage: tableHTML(["id", "tenant_id", "cents"], [["1", "42", "5000 (Visible)"], ["3", "42", "1200 (Visible)"]], { 0: "is-done", 1: "is-done" }), note: "Step 3: Tenant 99's row `(2, 99, 88000)` is completely invisible." },
                { stage: rowHTML("Result", [{ t: "[(1, 5000), (3, 1200)] — 0 cross-tenant rows leaked!", c: "is-done" }]), note: "<b>Conclusion.</b> Kernel-level Row-Level Security provides defense-in-depth multi-tenant isolation." },
            ]);
        },
    };

    VIZ["t45-lock-queue-and-expand-contract"] = {
        title: "The FIFO Lock-Queue Death Spiral vs SET lock_timeout = '2s' & Online DDL",
        legend: [["lg-out", "6,000 queued API requests!"], ["lg-act", "2s timeout guard"], ["lg-done", "zero-downtime"]],
        build() {
            return framesFrom([
                { stage: pipelineSVG(["12s Report SELECT", "ALTER TABLE (Waiting!)", "500 QPS App SELECTs", "500 QPS App INSERTs"], { 0: "n-act", 1: "n-out", 2: "n-out", 3: "n-out" }, { 0: "ACCESS SHARE", 1: "Wants EXCLUSIVE", 2: "BLOCKED!", 3: "BLOCKED!" }), note: "Step 1 (The Trap): Waiting `ALTER TABLE` blocks EVERY new `SELECT` and `INSERT` arriving behind it in the FIFO lock queue!" },
                { stage: rowHTML("Guard: SET lock_timeout = '2s'", [{ t: "At 2.0s: ALTER TABLE aborts itself -> 100% of queued API traffic flows immediately!", c: "is-act" }]), note: "Step 2: `lock_timeout = '2s'` aborts the DDL attempt before app pools exhaust, retrying safely 5 seconds later." },
                { stage: panesHTML([{ title: "Safe Index Build", items: [{ text: "CREATE INDEX CONCURRENTLY (0 write blocks)", cls: "is-done" }] }, { title: "Safe Constraint Add", items: [{ text: "ADD ... NOT VALID (1ms) -> VALIDATE online", cls: "is-done" }] }]), note: "Step 3: Online DDL idioms avoid long `ACCESS EXCLUSIVE` scans altogether." },
                { stage: rowHTML("Expand -> Backfill -> Contract", [{ t: "Keyset-chunked backfills (id > last_id LIMIT 5000) keep replication & autovacuum green", c: "is-done" }]), note: "<b>Conclusion.</b> Every production migration must set `lock_timeout`, use `CONCURRENTLY` / `NOT VALID`, and backfill in bounded keyset chunks." },
            ]);
        },
    };

    VIZ["q45-ddl-lock-queue"] = {
        title: "ALTER TABLE Behind a 12s Report (500 QPS): No Timeout vs lock_timeout = 2s",
        legend: [["lg-out", "6,000 requests stalled"], ["lg-done", "fail-fast retry"]],
        options: [
            { value: "guarded", label: "Optimal: SET lock_timeout = '2s' + Retry Loop" },
            { value: "unbounded", label: "Baseline: Unbounded ALTER TABLE Wait" },
        ],
        build(opt = "guarded") {
            if (opt === "unbounded") {
                return framesFrom([
                    { stage: rowHTML("t = 0s", [{ t: "Analyst query holds ACCESS SHARE on orders for 12s", c: "is-act" }]), note: "Step 1: Long read query is completely harmless on its own." },
                    { stage: rowHTML("t = 0s (a moment later)", [{ t: "Deploy runs ALTER TABLE (no lock_timeout) -> enters FIFO wait queue", c: "is-out" }]), note: "Step 2: `ACCESS EXCLUSIVE` request blocks behind the analyst query." },
                    { stage: rowHTML("t = 0s..12s", [{ t: "500 QPS * 12s = 6,000 live customer SELECT/INSERTs freeze behind ALTER TABLE!", c: "is-out" }]), note: "Step 3: Entire production API flatlines with connection-pool timeouts!" },
                    { stage: rowHTML("Outage", [{ t: "(6000, 12, 'OUTAGE_QUEUED')", c: "is-out" }]), note: "<b>Conclusion.</b> An unguarded 1-line `ALTER TABLE` turns one slow `SELECT` into a total site outage." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("t = 0s", [{ t: "Migration session runs SET lock_timeout = '2s'; ALTER TABLE ...", c: "is-act" }]), note: "Step 1: Migration caps its maximum queue wait to 2 seconds." },
                { stage: rowHTML("t = 2.0s", [{ t: "Lock not acquired -> DDL aborts ('lock timeout') & steps out of queue!", c: "is-done" }]), note: "Step 2: The queue drains at once. About 1,000 requests waited, none longer than 2 seconds." },
                { stage: rowHTML("t = 13s (Retry #2)", [{ t: "12s report finished -> ALTER TABLE acquires lock & finishes in 1 ms!", c: "is-done" }]), note: "Step 3: Retry loop lands in a clean gap and completes metadata update instantaneously." },
                { stage: rowHTML("Short Delay Only", [{ t: "(1000, 2, 'DDL_ABORTED_WILL_RETRY')", c: "is-done" }]), note: "<b>Conclusion.</b> `SET lock_timeout = '2s'` is mandatory insurance on every production DDL deploy." },
            ]);
        },
    };

    VIZ["t46-pgbouncer-and-ha-failover"] = {
        title: "PgBouncer Transaction Multiplexing (2,000 -> 50 Conns) & Patroni + etcd HA Lease",
        legend: [["lg-act", "active 2ms DB tx"], ["lg-done", "healthy multiplexed / fenced HA"]],
        build() {
            return framesFrom([
                { stage: panesHTML([{ title: "2,000 App Pods (100ms HTTP Req)", items: ["98ms app/network idle", { text: "2ms SQL BEGIN..COMMIT", cls: "is-act" }] }, { title: "PgBouncer (pool_mode = transaction)", items: [{ text: "Multiplexes onto ONLY 50 Postgres backends!", cls: "is-done" }] }]), note: "Step 1: Transaction pooling lends a Postgres process only during `BEGIN..COMMIT` (`40x` fewer backend processes!)." },
                { stage: rowHTML("SET LOCAL Discipline", [{ t: "SET LOCAL resets at COMMIT so recycled connections never leak tenant state", c: "is-done" }]), note: "Step 2: Transaction-scoped GUCs keep pooled multiplexing 100% isolated." },
                { stage: pipelineSVG(["Primary (Patroni)", "3-Node etcd Raft", "Demote Watchdog", "Promote Standby 1"], { 0: "n-done", 1: "n-act", 2: "n-act", 3: "n-done" }, { 1: "30s TTL lease", 2: "Fences old primary", 3: "0 data loss!" }), note: "Step 3: If Primary loses `etcd` quorum, local watchdog demotes it *before* TTL expiry, then `etcd` promotes the caught-up semi-sync Standby." },
                { stage: rowHTML("Result", [{ t: "5,000+ client scalability + sub-30s split-brain-free HA + S3 PITR backup", c: "is-done" }]), note: "<b>Conclusion.</b> PgBouncer transaction pooling, Patroni Raft leases, and WAL-G PITR form the canonical production Postgres stack." },
            ]);
        },
    };

    VIZ["q46-pgbouncer-multiplex"] = {
        title: "2,000 App Clients (2 ms DB / 100 ms HTTP): Session Mode vs Transaction Mode",
        legend: [["lg-out", "2,000 backends (OOM)"], ["lg-done", "50 backends (optimal)"]],
        options: [
            { value: "tx", label: "Optimal: PgBouncer Transaction Pooling (50 Backends)" },
            { value: "sess", label: "Baseline: Session Pooling (2,000 Backends)" },
        ],
        build(opt = "tx") {
            if (opt === "sess") {
                return framesFrom([
                    { stage: rowHTML("1:1 Pinning", [{ t: "2,000 open client sockets hold 2,000 dedicated Postgres processes", c: "is-out" }]), note: "Step 1: Every idle app worker pins a `~7.5 MB` backend process." },
                    { stage: rowHTML("Idle Waste", [{ t: "98% of the time (98ms / 100ms), backends sit completely idle!", c: "is-out" }]), note: "Step 2: `15 GB` of RAM wasted on idle sockets." },
                    { stage: barsHTML([2000, 50], { 0: "is-out", 1: "is-dim" }), note: "Step 3: OS scheduler and shared-memory spinlocks thrash across 2,000 processes." },
                    { stage: rowHTML("Meltdown", [{ t: "FATAL: too many clients already / OOM killer", c: "is-out" }]), note: "<b>Conclusion.</b> Session-level pinning cannot scale across hundreds of microservice or serverless instances." },
                ]);
            }
            return framesFrom([
                { stage: rowHTML("Duty Cycle", [{ t: "2.0 ms DB work / 100.0 ms total request = 0.02 (2% active duty cycle)", c: "is-act" }]), note: "Step 1: Average concurrent active transactions = `2,000 * 0.02 = 40`." },
                { stage: rowHTML("Add 1.25x Headroom", [{ t: "ceil(40 * 1.25) = 50 Postgres server connections!", c: "is-done" }]), note: "Step 2: 50 warm backends fit right inside a 24-core primary's peak cache window." },
                { stage: barsHTML([2000, 50], { 0: "is-dim", 1: "is-done" }), note: "Step 3: 40x reduction in backend memory and lock-table contention." },
                { stage: rowHTML("Result", [{ t: "50 server connections smoothly power 2,000+ concurrent clients!", c: "is-done" }]), note: "<b>Conclusion.</b> Transaction multiplexing decouples client socket count from database CPU core count." },
            ]);
        },
    };

    VIZ["t47-incident-lock-tree-triage"] = {
        title: "3 AM Production Incident Triage: Lock-Tree Root Blocker & pg_stat_statements Total Load",
        legend: [["lg-out", "root idle-in-tx blocker"], ["lg-act", "diagnosing"], ["lg-done", "cluster recovered"]],
        build() {
            return framesFrom([
                { stage: pipelineSVG(["PID 203 (Wait)", "PID 201 (Wait)", "PID 105 (Wait)", "PID 88 (IDLE IN TX!)"], { 0: "n-idle", 1: "n-idle", 2: "n-idle", 3: "n-out" }, { 3: "Holders - Waiters!" }), note: "Check 1 (Locks): Never reboot cold! Walk `pg_blocking_pids` (`Holders - Waiters`) to root `PID 88` (`idle in transaction` for 9m) and `pg_terminate_backend(88)`!" },
                { stage: tableHTML(["Query", "calls/min", "mean_ms", "total_ms/min (Rank #1!)"], [["check_session", "25,000", "8 ms", "200,000 ms/min (96% CPU!)"], ["list_orders", "400", "15 ms", "6,000 ms/min"], ["nightly_export", "1", "1,500 ms", "1,500 ms/min"]], { 0: "is-act" }), note: "Check 2 (CPU): Rank `pg_stat_statements` by **`total_exec_time DESC`** — `25,000 * 8 ms` burns 133x more CPU than the `1,500 ms` export!" },
                { stage: rowHTML("Checks 3–6", [{ t: "CREATE INDEX CONCURRENTLY + autovacuum scale_factor=0.005 + XID age + slot WAL lag", c: "is-act" }]), note: "Checks 3–6: Index `check_session` online, verify `XID` age < 500M, and inspect inactive replication slots." },
                { stage: rowHTML("Recovered Live", [{ t: "CPU drops 99% -> 12%, lock queue = 0, RAM Buffer Pool stays 99.8% warm!", c: "is-done" }]), note: "<b>Conclusion.</b> Surgical root-blocker termination and cumulative `pg_stat_statements` indexing resolve 95% of outages live without cold restarts." },
            ]);
        },
    };

    VIZ["q47-root-blocker-finder"] = {
        title: "Lock Dependency Tree [(201->105), (202->105), (203->201), (105->88)]: Leaf Kill vs Root Kill",
        legend: [["lg-out", "jam persists!"], ["lg-done", "1 kill drains entire tree"]],
        options: [
            { value: "root", label: "Optimal: Holders - Waiters -> Terminate Root PID [88]" },
            { value: "leaf", label: "Baseline: Kill Timed-Out Leaf Waiters [202, 203]" },
        ],
        build(opt = "root") {
            if (opt === "leaf") {
                return framesFrom([
                    { stage: cellsHTML(["203->201", "202->105", "201->105", "105->88 (ROOT)"], { 0: "is-out", 1: "is-out", 3: "is-active" }), note: "Step 1: On-call engineer kills timed-out leaf queries `203` and `202`." },
                    { stage: cellsHTML(["201->105 (Still blocked!)", "105->88 (Still idle in tx!)"], { 0: "is-out", 1: "is-out" }), note: "Step 2: `PID 88` still holds the root row lock!" },
                    { stage: cellsHTML(["New 204->201", "New 205->201", "201->105", "105->88"], { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out" }), note: "Step 3: Fresh traffic immediately piles right back behind `201 -> 105 -> 88`." },
                    { stage: rowHTML("Failure", [{ t: "Customers see 500 errors while the outage continues unabated", c: "is-out" }]), note: "<b>Conclusion.</b> Killing downstream lock victims never clears the upstream holder." },
                ]);
            }
            return framesFrom([
                { stage: panesHTML([{ title: "Holders Set", items: ["88", "105", "201"] }, { title: "Waiters Set", items: ["105", "201", "202", "203"] }]), note: "Step 1: Extract all lock `holders` and all blocked `waiters` from `pg_blocking_pids`." },
                { stage: rowHTML("Set Difference", [{ t: "Holders {88, 105, 201} - Waiters {105, 201, 202, 203} = [88]!", c: "is-act" }]), note: "Step 2: `PID 88` holds locks while waiting on nobody — it is the sole root blocker!" },
                { stage: rowHTML("Surgical Action", [{ t: "SELECT pg_terminate_backend(88);", c: "is-done" }]), note: "Step 3: Aborting `PID 88` unblocks `105`, which finishes in 1 ms and unblocks `201, 202, 203` in a cascade!" },
                { stage: rowHTML("Drained", [{ t: "All 4 waiting customer transactions succeed in <10 ms!", c: "is-done" }]), note: "<b>Conclusion.</b> `Holders - Waiters` isolates root blockers in `O(E)` across arbitrarily deep lock trees." },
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
            if (opt === "id") {
                return framesFrom([
                    { stage: tableHTML(hdr, [["1", "order-A", "open", "cannot see it"]], { 0: "is-cmp" }), note: "Step 1: Transaction A inserts its event and gets id 1. A is slow and has not committed." },
                    { stage: tableHTML(hdr, [["1", "order-A", "open", "cannot see it"], ["2", "order-B", "committed", "waiting"]], { 0: "is-cmp", 1: "is-act" }), note: "Step 2: Transaction B gets id 2 and commits at once." },
                    { stage: stackHTML(tableHTML(hdr, [["1", "order-A", "open", "cannot see it"], ["2", "order-B", "committed", "sent"]], { 0: "is-cmp", 1: "is-done" }), rowHTML("Cursor", [{ t: "last = 2", c: "is-act" }])), note: "Step 3: The relay runs `WHERE id > 0`. It sees only id 2, sends it, and moves the cursor to 2." },
                    { stage: stackHTML(tableHTML(hdr, [["1", "order-A", "committed", "1 > 2 is false"], ["2", "order-B", "committed", "sent"]], { 0: "is-out", 1: "is-done" }), rowHTML("Next poll", [{ t: "WHERE id > 2 -> 0 rows", c: "is-out" }])), note: "<b>Conclusion.</b> Now A commits, but id 1 is below the cursor. The event is never sent, and no error appears anywhere." },
                ]);
            }
            return framesFrom([
                { stage: tableHTML(hdr, [["1", "order-A", "tx 900, open", "hidden"], ["2", "order-B", "tx 901, committed", "visible"]], { 0: "is-cmp", 1: "is-act" }), note: "Step 1: Each row also stores its transaction id. A is transaction 900, B is transaction 901." },
                { stage: stackHTML(tableHTML(hdr, [["1", "order-A", "tx 900, open", "hidden"], ["2", "order-B", "tx 901, committed", "901 < 900 is false: wait"]], { 0: "is-cmp", 1: "is-cmp" }), rowHTML("Oldest open transaction", [{ t: "900", c: "is-act" }])), note: "Step 2: The relay reads only rows with `tx < 900`, the oldest open transaction. So it waits, even though B has committed." },
                { stage: stackHTML(tableHTML(hdr, [["1", "order-A", "tx 900, committed", "sent"], ["2", "order-B", "tx 901, committed", "sent"]], { 0: "is-done", 1: "is-done" }), rowHTML("Oldest open transaction", [{ t: "902 or later", c: "is-act" }])), note: "Step 3: A commits. Now both rows are older than every open transaction, and the relay sends them in order." },
                { stage: rowHTML("Sent", [{ t: "order-A", c: "is-done" }, { t: "order-B", c: "is-done" }]), note: "<b>Conclusion.</b> Nothing is skipped. The price is a delay: one long transaction holds back all events." },
            ]);
        },
    };

    VIZ["t49-architecture-decision-flow"] = {
        title: "The 5-Rung Production Database Scaling & Architecture Playbook",
        legend: [["lg-act", "current bottleneck"], ["lg-done", "earned architecture rung"]],
        build() {
            const rungs = ["1. SQL + ESR Idx", "2. Pool + Keyset", "3. Cache/S3/Replica", "4. Partition/OLAP", "5. Shards/DistSQL"];
            return framesFrom([
                { stage: pipelineSVG(rungs, { 0: "n-done", 1: "n-act" }, { 0: "100x, $0", 1: "PgBouncer + Short Tx" }), note: "Rungs 1–2: Fix SARGability, composite/covering indexes, extended stats, keyset cursors, short transactions, and PgBouncer `transaction` pooling first!" },
                { stage: pipelineSVG(rungs, { 0: "n-done", 1: "n-done", 2: "n-act" }, { 2: "DEL Cache + S3 + LSN RO" }), note: "Rung 3: Offload `>100 KB` blobs to S3, add jittered-TTL Redis cache-aside (`DEL` on write), and route causal `min_lsn` reads to async replicas." },
                { stage: pipelineSVG(rungs, { 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-act" }, { 3: "WAL CDC -> Columnar" }), note: "Rung 4: Partition multi-TB tables locally by range (`BRIN` + instant `DROP` retention) and stream WAL `CDC` to a columnar warehouse/Iceberg lakehouse." },
                { stage: pipelineSVG(rungs, { 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-done", 4: "n-done" }, { 4: "Tenant Shard / Raft" }), note: "<b>Conclusion.</b> Climb to horizontal sharding or multi-region Distributed SQL only after exhausting single-primary indexing, pooling, caching, and partitioning." },
            ]);
        },
    };
});
