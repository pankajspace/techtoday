/* ==========================================================================
   TechToday - Low Level Design Course Animations
   84 interactive widgets (Basic + Advanced Theory & Multi-Approach Questions).
   Registers onto window.COURSE_VIZ_PLUGINS before lld-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const {
        VIZ,
        esc,
        cellsHTML,
        barsHTML,
        gridHTML,
        dataGridHTML,
        svgHTML,
        nodeHTML,
        edgeHTML,
        boxHTML,
        capHTML,
        arrowHTML,
        seqHTML,
        codeHTML,
        panesHTML,
        timelineHTML,
        scene,
        chipHTML,
        chipsHTML,
        rowHTML,
        stackHTML,
    } = api;

    /* Helper: cells whose tags sit above them; the blank line keeps the tags from being clipped */
    const taggedCells = (...args) => `<div>&nbsp;</div>${cellsHTML(...args)}`;

    /* Helper: step-through scene sequence */
    const sceneFrames = (W, H, nodes, edges, steps) =>
        steps.map(([st, note]) => ({ stage: scene(W, H, nodes, edges, st), note }));

    /* Helper: labelled chip rows. rows = [[label, [chip, ...]], ...]; a chip is "text" or ["text", "is-act"] */
    const rowsHTML = (rows) =>
        stackHTML(...rows.map(([label, chips]) => rowHTML(label, chips.map((c) => (Array.isArray(c) ? { t: c[0], c: c[1] } : { t: c })))));
    const rowFrames = (steps) => steps.map(([rows, note]) => ({ stage: rowsHTML(rows), note }));

    /* ---- 1. lld-complexity-decomp ---- */
    VIZ["lld-complexity-decomp"] = {
        title: "Temporal Decomposition vs Information Hiding (Parnas)",
        legend: [["lg-cmp", "knows the JSON key"], ["lg-out", "broken by the change"], ["lg-act", "being edited"], ["lg-done", "works again"]],
        options: [
            { value: "hiding", label: "Information Hiding (1 Module)" },
            { value: "temporal", label: "Temporal Decomposition (4 Modules)" },
        ],
        build(opt = "hiding") {
            if (opt === "temporal") {
                const N = {
                    chg: { x: 181, y: 12, w: 210, h: 40, label: "rename: line_items → lines" },
                    r: { x: 10, y: 122, w: 120, h: 40, label: "OrderReader", sub: "reads line_items" },
                    v: { x: 154, y: 122, w: 120, h: 40, label: "OrderValidator", sub: "checks line_items" },
                    p: { x: 298, y: 122, w: 120, h: 40, label: "OrderPricer", sub: "sums line_items" },
                    w: { x: 442, y: 122, w: 120, h: 40, label: "OrderWriter", sub: "writes line_items" },
                };
                const E = [
                    { a: "r", b: "v" }, { a: "v", b: "p" }, { a: "p", b: "w" },
                    { a: "chg", b: "r" }, { a: "chg", b: "v" }, { a: "chg", b: "p" }, { a: "chg", b: "w" },
                ];
                const hit = { "chg>r": "e-act", "chg>v": "e-act", "chg>p": "e-act", "chg>w": "e-act" };
                const cap = (t) => [[286, 206, t]];
                return sceneFrames(572, 224, N, E, [
                    [{ label: { chg: "next: a change request" }, n: { chg: "n-ghost" }, caps: cap("split by run order: read, validate, price, write") }, "The order code is split by <b>when</b> each step runs. Four classes, one per step, and each one works on the raw JSON order."],
                    [{ label: { chg: "next: a change request" }, n: { chg: "n-ghost", r: "n-cmp", v: "n-cmp", p: "n-cmp", w: "n-cmp" }, caps: cap("4 modules know the key line_items") }, "Look at what each step knows: all four use the raw key <code>line_items</code>. One fact about the data, written in four places."],
                    [{ n: { chg: "n-act", r: "n-out", v: "n-out", p: "n-out", w: "n-out" }, e: hit, caps: cap("4 modules broken") }, "A small change arrives: the API renames <code>line_items</code> to <code>lines</code>. Every class that reads the old key now fails."],
                    [{ n: { chg: "n-idle", r: "n-act", v: "n-out", p: "n-out", w: "n-out" }, sub: { r: "edit 1: reads lines" }, caps: cap("edits: 1") }, "<b>Edit 1.</b> <code>OrderReader</code> did <code>data[\"line_items\"]</code>. Change it to <code>data[\"lines\"]</code> and re-test it."],
                    [{ n: { chg: "n-idle", r: "n-done", v: "n-act", p: "n-out", w: "n-out" }, sub: { r: "reads lines", v: "edit 2: checks lines" }, caps: cap("edits: 2") }, "<b>Edit 2.</b> <code>OrderValidator</code> loops over the same key to check each quantity. Same change, second file."],
                    [{ n: { chg: "n-idle", r: "n-done", v: "n-done", p: "n-act", w: "n-out" }, sub: { r: "reads lines", v: "checks lines", p: "edit 3: sums lines" }, caps: cap("edits: 3") }, "<b>Edit 3.</b> <code>OrderPricer</code> sums <code>price * qty</code> over that list. Third file, third re-test."],
                    [{ n: { chg: "n-idle", r: "n-done", v: "n-done", p: "n-done", w: "n-out" }, sub: { r: "reads lines", v: "checks lines", p: "sums lines", w: "old key: line_items" }, caps: cap("shipped with OrderWriter still broken") }, "Three files are fixed and their tests pass, so the change ships. Nothing in the code said there was a <b>fourth</b> copy of the key."],
                    [{ n: { chg: "n-idle", r: "n-done", v: "n-done", p: "n-done", w: "n-act" }, sub: { r: "reads lines", v: "checks lines", p: "sums lines", w: "edit 4: writes lines" }, caps: cap("edits: 4") }, "<b>Edit 4.</b> Saving an order fails in production. Only now is <code>OrderWriter</code> found and fixed."],
                    [{ n: { chg: "n-idle", r: "n-done", v: "n-done", p: "n-done", w: "n-done" }, sub: { r: "reads lines", v: "checks lines", p: "sums lines", w: "writes lines" }, caps: cap("1 rename = 4 edits + 4 re-tests + 1 missed file") }, "<b>Conclusion.</b> Splitting by run order copies the data layout into every step, so one rename costs <code>4</code> edits and one of them is easy to miss."],
                ]);
            }
            const N = {
                chg: { x: 10, y: 12, w: 210, h: 40, label: "rename: line_items → lines" },
                ser: { x: 40, y: 122, w: 150, h: 44, label: "OrderSerializer", sub: "secret: JSON key names" },
                ord: { x: 250, y: 122, w: 110, h: 44, label: "Order", sub: "secret: line rules" },
                tax: { x: 440, y: 122, w: 120, h: 44, label: "TaxPolicy", sub: "secret: tax rate" },
            };
            const E = [
                { a: "chg", b: "ser" },
                { a: "ser", b: "ord", label: "Order" },
                { a: "ord", b: "tax", label: "subtotal" },
            ];
            const cap = (t) => [[300, 208, t]];
            return sceneFrames(572, 226, N, E, [
                [{ label: { chg: "next: a change request" }, n: { chg: "n-ghost" }, caps: cap("split by secret: one decision per module") }, "Same system, but split by <b>secret</b>. Each module hides one decision that may change later."],
                [{ label: { chg: "next: a change request" }, n: { chg: "n-ghost", ser: "n-cmp" }, caps: cap("1 module knows the key line_items") }, "Only <code>OrderSerializer</code> knows the JSON key names. It turns raw JSON into an <code>Order</code> object."],
                [{ label: { chg: "next: a change request" }, n: { chg: "n-ghost", ser: "n-cmp" }, e: { "ser>ord": "e-act", "ord>tax": "e-act" }, elabel: { "ord>tax": "3750" }, caps: cap("the others never see JSON") }, "<code>Order</code> receives a ready object. <code>TaxPolicy</code> receives only a number: subtotal <code>3750</code> gives tax <code>375</code> at rate <code>0.10</code>."],
                [{ n: { chg: "n-act" }, caps: cap("the same change arrives") }, "The same change as before: the API renames <code>line_items</code> to <code>lines</code>."],
                [{ n: { chg: "n-act", ser: "n-out" }, e: { "chg>ser": "e-act" }, caps: cap("1 module broken") }, "Only <code>OrderSerializer</code> reads that key, so only it breaks. The other two do not know the key exists."],
                [{ n: { chg: "n-idle", ser: "n-act" }, sub: { ser: "edit 1: reads lines" }, caps: cap("edits: 1") }, "<b>Edit 1.</b> Change <code>data[\"line_items\"]</code> to <code>data[\"lines\"]</code> inside <code>OrderSerializer</code> and re-test that one class."],
                [{ n: { chg: "n-idle", ser: "n-done", ord: "n-done" }, e: { "ser>ord": "e-done" }, sub: { ser: "reads lines" }, caps: cap("Order: 0 edits") }, "The serializer still hands out the same <code>Order</code> object, so <code>Order</code> needs no edit and no re-test."],
                [{ n: { chg: "n-idle", ser: "n-done", ord: "n-done", tax: "n-done" }, e: { "ser>ord": "e-done", "ord>tax": "e-done" }, elabel: { "ord>tax": "3750" }, sub: { ser: "reads lines" }, caps: cap("TaxPolicy: 0 edits") }, "<code>TaxPolicy</code> still gets <code>3750</code> and still returns <code>375</code>. It never knew how the order was stored."],
                [{ n: { chg: "n-done", ser: "n-done", ord: "n-done", tax: "n-done" }, e: { "chg>ser": "e-done", "ser>ord": "e-done", "ord>tax": "e-done" }, sub: { ser: "reads lines" }, caps: cap("1 rename = 1 edit + 1 re-test") }, "<b>Conclusion.</b> Split by what may change, not by run order. Then each change has one owner: <code>1</code> edit instead of <code>4</code>."],
            ]);
        },
    };

    /* ---- 2. q-checkout-decomp ---- */
    VIZ["q-checkout-decomp"] = {
        title: "Checkout Refactor: Monolithic Script vs Policy/Formatter Seams",
        legend: [["lg-act", "running now"], ["lg-done", "new class, nothing else touched"], ["lg-out", "edit inside shared code"], ["lg-cmp", "running count"]],
        options: [
            { value: "modular", label: "Information-Hiding Modules" },
            { value: "mono", label: "Monolithic Script" },
        ],
        build(opt = "modular") {
            if (opt === "mono") {
                const base = [
                    "def checkout_script(order, tier, fmt):",
                    "    subtotal = sum(price * qty for each item)",
                    '    if tier == "VIP":',
                    "        total = round(subtotal * 0.85)",
                    "    else:",
                    "        total = subtotal",
                    '    if fmt == "csv":',
                    '        return f"{id},{total}"',
                    "    return json_line(id, total)",
                ];
                const withTier = [...base.slice(0, 4), '    elif tier == "HOLIDAY":', "        total = holiday_price(subtotal)", ...base.slice(4)];
                const withBoth = [...withTier.slice(0, 10), '    elif fmt == "xml":', "        return xml_line(id, total)", withTier[10]];
                const f = (lines, marks, vals, note) => ({ stage: stackHTML(codeHTML(lines, marks), rowsHTML([["state", vals]])), note });
                return [
                    f(base, { 0: "is-act" }, [['tier = "VIP"', "is-act"], ['fmt = "csv"', "is-act"], "items = [(1000, 2)]"], "One function does three jobs: add up the order, apply the discount, and format the output. Call it for order <code>ORD-1</code>."),
                    f(base, { 1: "is-act" }, [["subtotal = 2000", "is-act"]], "Job 1, the sum: <code>1000 * 2 = 2000</code>."),
                    f(base, { 2: "is-act", 3: "is-act" }, ["subtotal = 2000", ["total = 1700", "is-act"]], "Job 2, the discount: <code>tier</code> is <code>\"VIP\"</code>, so <code>round(2000 * 0.85) = 1700</code>."),
                    f(base, { 6: "is-act", 7: "is-act" }, ["total = 1700", ['returns "ORD-1,1700"', "is-done"]], "Job 3, the format: <code>fmt</code> is <code>\"csv\"</code>, so it returns <code>ORD-1,1700</code>. It works."),
                    f(withTier, { 4: "is-out", 5: "is-out" }, [["request 1: HOLIDAY tier", "is-act"], ["edits to checkout_script: 1", "is-cmp"]], "Request 1: a new discount tier. The only place to put it is <b>inside</b> the function, in the tier branch."),
                    f(withBoth, { 4: "is-out", 5: "is-out", 10: "is-out", 11: "is-out" }, [["request 2: XML output", "is-act"], ["edits to checkout_script: 2", "is-cmp"]], "Request 2: a new output format. It goes into the <b>same</b> function, a few lines below the first edit."),
                    f(withBoth, { 2: "is-out", 4: "is-out", 6: "is-out", 8: "is-out", 10: "is-out" }, [["3 tiers x 3 formats", "is-cmp"], ["9 paths to re-test", "is-cmp"]], "Both edits share one body. With <code>3</code> tiers (none, VIP, HOLIDAY) and <code>3</code> formats (csv, json, xml), there are <code>9</code> paths to test again."),
                    f(withBoth, { 0: "is-out" }, [["dev A: pricing edit", "is-act"], ["dev B: format edit", "is-act"], ["same file, same function", "is-cmp"]], "Two people with unrelated tasks edit the same function. A slip in the format branch can now break pricing for every tier."),
                    f(withBoth, {}, [["2 requests", "is-cmp"], ["2 edits in shared code", "is-cmp"], ["9 paths re-tested", "is-cmp"]], "<b>Conclusion.</b> When pricing and formatting live in one script, every new tier or format edits that script and re-tests all of it."),
                ];
            }
            const N = {
                svc: { x: 14, y: 100, w: 146, h: 44, label: "CheckoutService" },
                disc: { x: 244, y: 52, w: 140, h: 46, label: "DiscountPolicy", iface: true },
                fmt: { x: 244, y: 146, w: 140, h: 46, label: "AuditFormatter", iface: true },
                vip: { x: 452, y: 14, w: 130, h: 36, label: "VipDiscount" },
                hol: { x: 452, y: 62, w: 130, h: 36, label: "HolidayDiscount", state: "hide" },
                jsn: { x: 452, y: 132, w: 130, h: 36, label: "JsonFormatter" },
                xml: { x: 452, y: 180, w: 130, h: 36, label: "XmlFormatter", state: "hide" },
            };
            const E = [
                { a: "svc", b: "disc", label: "apply()" },
                { a: "svc", b: "fmt", label: "format()" },
                { a: "vip", b: "disc", dash: true },
                { a: "hol", b: "disc", dash: true },
                { a: "jsn", b: "fmt", dash: true },
                { a: "xml", b: "fmt", dash: true },
            ];
            return sceneFrames(596, 236, N, E, [
                [{}, "<code>CheckoutService</code> holds two small interfaces. It does not know which discount rule or which output format is plugged in."],
                [{ n: { svc: "n-act" }, sub: { svc: "subtotal = 2000" } }, "<code>process(\"ORD-1\", [(1000, 2)])</code> starts with the one job the service keeps: <code>1000 * 2 = 2000</code>."],
                [{ n: { svc: "n-idle", disc: "n-act", vip: "n-act" }, e: { "svc>disc": "e-act", "vip>disc": "e-act" }, sub: { svc: "subtotal = 2000", disc: "apply(2000)" } }, "The discount is not computed here. The service asks the policy: <code>apply(2000)</code>, and <code>VipDiscount</code> works out <code>round(2000 * 0.85) = 1700</code>."],
                [{ n: { svc: "n-act", disc: "n-done", vip: "n-done" }, e: { "svc>disc": "e-done" }, sub: { svc: "total = 1700", disc: "returns 1700" } }, "<code>1700</code> comes back. The service never saw the <code>0.85</code>: that number is the secret of <code>VipDiscount</code>."],
                [{ n: { svc: "n-idle", disc: "n-done", vip: "n-done", fmt: "n-act", jsn: "n-act" }, e: { "svc>fmt": "e-act", "jsn>fmt": "e-act" }, sub: { svc: "total = 1700", fmt: 'format("ORD-1", 1700)' } }, "The output shape is also someone else's secret: <code>JsonFormatter</code> returns <code>{\"id\":\"ORD-1\",\"total\":1700}</code>."],
                [{ n: { hol: "n-done" }, e: { "hol>disc": "e-done" }, sub: { svc: "edits: 0" } }, "Request 1: a HOLIDAY discount. Add <b>one new class</b> that has an <code>apply()</code> method. No existing file is opened."],
                [{ n: { hol: "n-done", xml: "n-done" }, e: { "hol>disc": "e-done", "xml>fmt": "e-done" }, sub: { svc: "edits: 0" } }, "Request 2: XML audit logs. Again one new class, <code>XmlFormatter</code>, with a <code>format()</code> method. The two tasks never touch the same file."],
                [{ n: { svc: "n-act", disc: "n-act", hol: "n-act", fmt: "n-act", xml: "n-act" }, e: { "svc>disc": "e-act", "hol>disc": "e-act", "svc>fmt": "e-act", "xml>fmt": "e-act" }, sub: { svc: "same process() code" } }, "To use them, pass them in: <code>CheckoutService(HolidayDiscount(), XmlFormatter())</code>. The same <code>process()</code> code runs through the new parts."],
                [{ n: { svc: "n-done", disc: "n-done", fmt: "n-done", vip: "n-done", hol: "n-done", jsn: "n-done", xml: "n-done" }, e: { "svc>disc": "e-done", "svc>fmt": "e-done" }, sub: { svc: "edits: 0" } }, "<b>Conclusion.</b> Two requests became two new classes and <code>0</code> edits to <code>CheckoutService</code>. Only the new class needs a test."],
            ]);
        },
    };

    /* ---- 3. lld-req-to-invariants ---- */
    VIZ["lld-req-to-invariants"] = {
        title: "Requirements -> Invariants -> Architecture Pipeline",
        legend: [["lg-act", "being written now"], ["lg-done", "written down"], ["lg-out", "the trap"]],
        build() {
            const Q = [["?", "is-ghost"]];
            const prompt = ['"Design an auction"'];
            const actors = [["Seller", "is-done"], ["Bidder", "is-done"], ["Clock", "is-done"]];
            const verbs = [["create_auction", "is-done"], ["place_bid", "is-done"], ["close_auction", "is-done"], ["get_highest_bid", "is-done"]];
            const inv = [["bid > highest", "is-done"], ["bidder != seller", "is-done"], ["no bid once now >= end_ts", "is-done"]];
            const hot = [["2 bids, same auction, last second", "is-done"], ["time decides the result", "is-done"]];
            const non = [["payment: behind a port", "is-done"], ["UI", "is-done"]];
            const act = (list, from = 0) => list.map((c, i) => (i >= from ? [c[0], "is-act"] : c));
            const f = (a, v, i, h, n, c, note) => [[["prompt", prompt], ["1 actors", a], ["2 verbs", v], ["3 invariants", i], ["4 hotspots", h], ["5 non-goals", n], ["classes", c]], note];
            return rowFrames([
                f(Q, Q, Q, Q, Q, Q, "The prompt is three words. Before any class is named, five short lists must be filled in. The <code>classes</code> row stays empty until they are."),
                f(Q, Q, Q, Q, Q, [["class User: id, name, email, phone", "is-out"]], "<b>The trap.</b> Starting with a <code>User</code> class and its fields feels like progress, but it says nothing about how an auction must behave. Erase it."),
                f(act(actors), Q, Q, Q, Q, Q, "<b>Step 1, actors.</b> Who touches the system? A seller, a bidder, and the <code>Clock</code>: time ends the auction, so time is an actor too."),
                f(actors, act(verbs), Q, Q, Q, Q, "<b>Step 2, core verbs.</b> What can they do? Four operations are enough for a first version."),
                f(actors, verbs, act(inv.slice(0, 1)), Q, Q, Q, "<b>Step 3, invariants.</b> What must never become false? First rule: a new bid must be strictly higher than the current highest bid."),
                f(actors, verbs, act(inv, 1), Q, Q, Q, "Two more rules: the seller cannot bid on their own auction, and no bid is accepted once <code>now &gt;= end_ts</code>."),
                f(actors, verbs, inv, act(hot), Q, Q, "<b>Step 4, hotspots.</b> Where do callers collide? Two bids on one auction in the last second. And every rule about closing depends on the time."),
                f(actors, verbs, inv, hot, act(non), Q, "<b>Step 5, non-goals.</b> Say what you will not build: payment sits behind a port, and there is no UI."),
                f(actors, verbs, inv, hot, non, [["Auction (3 checks)", "is-act"], ["Clock (injected)", "is-act"], ["1 lock per auction", "is-act"]], "Now the classes fall out of the lists. <code>Auction</code> owns the three checks, a <code>Clock</code> is passed in so tests can set the time, and each auction gets one lock."),
                f(actors, verbs, inv, hot, non, [["Auction (3 checks)", "is-done"], ["Clock (injected)", "is-done"], ["1 lock per auction", "is-done"]], "<b>Conclusion.</b> Write the invariants before the classes. Then every class, check and lock exists for a reason you can point to."),
            ]);
        },
    };

    /* ---- 4. q-auction-invariants ---- */
    VIZ["q-auction-invariants"] = {
        title: "Auction Invariant Guards with Injected Clock",
        legend: [["lg-act", "running now"], ["lg-done", "passed / accepted"], ["lg-out", "rejected or wrong value"], ["lg-cmp", "worth noticing"]],
        options: [
            { value: "guarded", label: "Guarded Aggregate + FakeClock" },
            { value: "adhoc", label: "Ad-Hoc Scattered Checks" },
        ],
        build(opt = "guarded") {
            if (opt === "adhoc") {
                const checks = (a, b, c) => [["1. now < end_ts", a], ["2. amount > highest", b], ["3. bidder != seller", c]];
                const f = (call, ch, st, out, note) => [[["auction dict", st], ["call", call], ["caller checks", ch], ["result", out]], note];
                const s0 = ["seller = s1", "highest = 500", "winner = None", "end_ts = now + 60"];
                const s1 = ["seller = s1", ["highest = 600", "is-out"], ["winner = s1", "is-out"], "end_ts = now + 60"];
                const none = [["-", "is-ghost"]];
                const call = [['place_bid_adhoc(auc, "s1", 600)', "is-act"]];
                return rowFrames([
                    f(none, checks("", "", "is-ghost"), s0, none, "The auction is a plain dict. Its rules live outside it, in whatever function the caller writes."),
                    f(none, checks("is-cmp", "is-cmp", "is-ghost"), s0, none, "This caller wrote two of the three rules. The third, <b>seller cannot bid</b>, was forgotten. Nothing in the dict complains."),
                    f(call, checks("", "", "is-ghost"), s0, none, "The seller <code>s1</code> now bids <code>600</code> on their own auction."),
                    f(call, checks("is-done", "", "is-ghost"), s0, none, "Check 1: <code>time.time() &gt;= end_ts</code>? No, there are <code>60</code> seconds left. Continue."),
                    f(call, checks("is-done", "is-done", "is-ghost"), s0, none, "Check 2: <code>600 &gt; 500</code>? Yes. There is no check 3 to run."),
                    f(call, checks("is-done", "is-done", "is-ghost"), s1, [["True", "is-out"]], "The dict is updated: <code>highest = 600</code>, <code>winner = s1</code>. The function returns <code>True</code>."),
                    f(none, checks("", "", "is-ghost"), s1, [["prints: True s1"], ["no error raised", "is-cmp"]], "The seller is winning their own auction and has pushed the price from <code>500</code> to <code>600</code> with a fake bid. No error anywhere."),
                    f([["test: bid after the end", "is-act"]], checks("is-cmp", "", "is-ghost"), s1, [["must wait 60 real seconds", "is-cmp"]], "A second problem: check 1 reads the real clock. To test \"bid after the end\" the test must wait <code>60</code> real seconds or patch <code>time.time</code>."),
                    f(none, checks("is-cmp", "", "is-ghost"), s1, [["1 rule missing", "is-cmp"], ["1 rule slow to test", "is-cmp"]], "<b>Conclusion.</b> Rules that live in callers get forgotten by the next caller, and a hidden real clock makes the time rule slow to test."),
                ]);
            }
            const guards = (a, b, c) => [["1. now < end_ts", a], ["2. bidder != seller", b], ["3. amount > highest", c]];
            const f = (clock, call, g, st, out, note) => [[["FakeClock", clock], ["call", call], ["guards", g], ["auction", st], ["output", out]], note];
            const c10 = ["now = 10", "end_ts = 20"];
            const c25 = (c = "") => [["now = 25", c], "end_ts = 20"];
            const s0 = ["seller = s1", "highest = 500", "winner = None"];
            const s1 = ["seller = s1", ["highest = 650", "is-done"], ["winner = b1", "is-done"]];
            const none = [["-", "is-ghost"]];
            const bid1 = [['place_bid("b1", 650)', "is-act"]];
            const out1 = [["('b1', 650)", "is-done"]];
            return rowFrames([
                f(c10, none, guards("", "", ""), s0, none, "The auction holds its own three guards, and it reads the time from a clock that the test controls: <code>now = 10</code>, <code>end_ts = 20</code>."),
                f(c10, bid1, guards("", "", ""), s0, none, "Buyer <code>b1</code> bids <code>650</code>. Every caller goes through the same method, so every caller meets the same three guards."),
                f(c10, bid1, guards("is-act", "", ""), s0, none, "Guard 1: is the auction over? <code>10 &gt;= 20</code> is false, so it is still open."),
                f(c10, bid1, guards("is-done", "is-act", ""), s0, none, "Guard 2: is the bidder the seller? <code>\"b1\" == \"s1\"</code> is false. Pass."),
                f(c10, bid1, guards("is-done", "is-done", "is-act"), s0, none, "Guard 3: is the bid too low? <code>650 &lt;= 500</code> is false. Pass."),
                f(c10, bid1, guards("is-done", "is-done", "is-done"), s1, out1, "All three passed, so the state changes: <code>highest = 650</code>, <code>winner = b1</code>. The call returns <code>('b1', 650)</code>."),
                f(c25("is-act"), [["clock.advance(15)", "is-act"]], guards("", "", ""), s1, out1, "The test moves time forward: <code>10 + 15 = 25</code>. No sleeping, no waiting. The auction is now past <code>end_ts = 20</code>."),
                f(c25(), [['place_bid("b2", 700)', "is-out"]], guards("is-out", "", ""), s1, [["('b1', 650)", "is-done"], ["ValueError: Auction expired", "is-cmp"]], "Buyer <code>b2</code> bids <code>700</code>. Guard 1: <code>25 &gt;= 20</code> is true, so it raises at once. Guards 2 and 3 never run."),
                f(c25(), none, guards("", "", ""), s1, [["('b1', 650)", "is-done"], ["Auction expired", "is-done"]], "<b>Conclusion.</b> The late bid changed nothing: <code>b1</code> still wins at <code>650</code>. Guards inside the object cannot be skipped, and a passed-in clock makes the time rule testable in an instant."),
            ]);
        },
    };

    /* ---- 5. lld-deep-vs-shallow ---- */
    VIZ["lld-deep-vs-shallow"] = {
        title: "Deep Modules vs Shallow Wrapper Chains (Ousterhout)",
        legend: [["lg-act", "call being made"], ["lg-out", "shallow: hides almost nothing"], ["lg-done", "deep: small top, lots hidden"]],
        build() {
            const N = {
                call: { x: 12, y: 24, w: 96, h: 40, label: "Caller" },
                w1: { x: 148, y: 24, w: 116, h: 40, label: "KeyEncoder", sub: "1. encode(ns, key)" },
                w2: { x: 300, y: 24, w: 110, h: 40, label: "RawStore", sub: "2. get(full_key)" },
                w3: { x: 446, y: 24, w: 116, h: 40, label: "ExpiryHelper", sub: "3. is_expired(...)" },
                callB: { x: 12, y: 150, w: 96, h: 46, label: "Caller", state: "hide" },
                deep: { x: 206, y: 150, w: 356, h: 46, label: "NamespacedCache", sub: "hides: key format + entry layout + expiry rule", state: "n-ghost" },
            };
            const E = [{ a: "call", b: "w1" }, { a: "w1", b: "w2" }, { a: "w2", b: "w3" }, { a: "callB", b: "deep", label: "get(ns, key)" }];
            const cap = (t) => [[286, 112, t]];
            const gh = { call: "n-ghost", w1: "n-ghost", w2: "n-ghost", w3: "n-ghost" };
            return sceneFrames(574, 226, N, E, [
                [{ label: { deep: "could one module hide all of this?" }, sub: { deep: "" }, caps: cap("the caller wants the cached value for user 42") }, "The cache is split into three tiny classes. To read one value, the caller must call all three, in the right order."],
                [{ n: { call: "n-act", w1: "n-act" }, e: { "call>w1": "e-act" }, label: { deep: "could one module hide all of this?" }, sub: { deep: "", w1: '"user:42"' }, caps: cap("caller must know: the key format") }, "Call 1: <code>encode(\"user\", \"42\")</code> returns <code>\"user:42\"</code>. The caller now knows the key format, a detail it should not care about."],
                [{ n: { call: "n-act", w1: "n-idle", w2: "n-act" }, e: { "w1>w2": "e-act" }, label: { deep: "could one module hide all of this?" }, sub: { deep: "", w1: '"user:42"', w2: '("Alice", 100)' }, caps: cap("caller must know: key format, entry layout") }, "Call 2: <code>store.get(\"user:42\")</code> returns <code>(\"Alice\", 100)</code>. The caller must also know the entry is <code>(value, expires_at)</code>."],
                [{ n: { call: "n-act", w2: "n-idle", w3: "n-act" }, e: { "w2>w3": "e-act" }, label: { deep: "could one module hide all of this?" }, sub: { deep: "", w1: '"user:42"', w2: '("Alice", 100)', w3: "100 vs now 50: fresh" }, caps: cap("caller must know: key format, entry layout, expiry rule") }, "Call 3: <code>is_expired(100, now=50)</code> is false, so the value is <code>\"Alice\"</code>. Correct, but only because the caller remembered the check."],
                [{ label: { deep: "could one module hide all of this?" }, sub: { deep: "" }, n: { call: "n-idle", w1: "n-out", w2: "n-out", w3: "n-out" }, caps: cap("3 calls + 3 facts to learn, for one read") }, "Each class is a few lines and hides almost nothing. The interface the caller must learn is as big as the work done. That is a <b>shallow</b> module."],
                [{ n: { call: "n-act", w1: "n-idle", w2: "n-out", w3: "n-ghost" }, e: { "call>w1": "e-act", "w1>w2": "e-act" }, label: { deep: "could one module hide all of this?" }, sub: { deep: "", w2: '("Alice", 100)', w3: "skipped" }, caps: cap("now = 120: expired at 100, still served") }, "Another caller forgets call 3. At <code>now = 120</code> it reads <code>(\"Alice\", 100)</code> and serves a value that expired at <code>100</code>. No error."],
                [{ n: { ...gh, callB: "n-idle", deep: "n-act" }, caps: cap("pull the three secrets down into one module") }, "The fix is to <b>pull complexity downwards</b>: one module takes over the key format, the entry layout and the expiry check."],
                [{ n: { ...gh, callB: "n-act", deep: "n-act" }, e: { "callB>deep": "e-act" }, sub: { deep: "now = 120: expired, returns the default" }, caps: cap("1 call, 0 facts to learn") }, "Now the caller writes one line: <code>cache.get(\"user\", \"42\")</code>. The expiry check runs inside every time, so nobody can forget it."],
                [{ n: { ...gh, callB: "n-done", deep: "n-done" }, e: { "callB>deep": "e-done" }, caps: cap("3 calls + 3 facts  ->  1 call + 0 facts") }, "<b>Conclusion.</b> A deep module has a small interface and hides a lot. One implementer handles the hard part once, and every caller stays simple."],
            ]);
        },
    };

    /* ---- 6. q-deep-cache-refactor ---- */
    VIZ["q-deep-cache-refactor"] = {
        title: "NamespacedCache: Lazy TTL & Collision-Free Composite Keys",
        legend: [["lg-act", "running now"], ["lg-done", "correct result"], ["lg-out", "expired, lost or stale"], ["lg-cmp", "worth noticing"]],
        options: [
            { value: "deep", label: "Deep NamespacedCache" },
            { value: "shallow", label: "Shallow String-Concat Wrappers" },
        ],
        build(opt = "deep") {
            const none = [["-", "is-ghost"]];
            if (opt === "shallow") {
                const f = (now, steps, store, out, note) => [[["clock", now], ["caller writes", steps], ["RawStore", store], ["result", out]], note];
                const steps = (a, b, c, d) => [["1. encode key", a], ["2. store.get", b], ["3. is_expired", c], ["4. pick value", d]];
                const st = ['"user:42" -> ("Alice", 100)'];
                return rowFrames([
                    f(["now = 50"], steps("", "", "", ""), [["empty", "is-ghost"]], none, "Three small classes exist, but the caller still writes the four steps of every read by hand."),
                    f(["now = 50"], [['enc.encode("user", "42")', "is-act"]], [["empty", "is-ghost"]], [['"user:42"', "is-act"]], "Writing first. The caller builds the key: <code>\"user\" + \":\" + \"42\"</code> gives <code>\"user:42\"</code>."),
                    f(["now = 50"], [['store.put("user:42", ("Alice", 100))', "is-act"]], [[st[0], "is-act"]], none, "The caller also decides the entry layout: <code>(\"Alice\", 100)</code> means value <code>Alice</code>, expires at <code>100</code>."),
                    f(["now = 50"], steps("is-done", "is-act", "", ""), st, [['("Alice", 100)', "is-act"]], "Reading back: encode the key again, then <code>store.get(\"user:42\")</code> returns the raw entry."),
                    f(["now = 50"], steps("is-done", "is-done", "is-act", "is-act"), st, [['"Alice"', "is-done"]], "Steps 3 and 4: <code>is_expired(100, now=50)</code> is false, so the caller picks <code>entry[0]</code>. Right answer, four manual steps."),
                    f(["now = 50"], [['encode("a:b", "c") = "a:b:c"', "is-act"], ['encode("a", "b:c") = "a:b:c"', "is-act"]], ['"user:42" -> ("Alice", 100)', ['"a:b:c" -> first value', "is-out"], ['"a:b:c" -> second value', "is-act"]], [["first value lost, no error", "is-cmp"]], "<b>Bug 1.</b> Two different pairs build the same string <code>\"a:b:c\"</code>. They share one slot, and the second write wipes the first."),
                    f([["now = 120", "is-act"]], steps("is-done", "is-done", "is-ghost", "is-done"), st, [['"Alice" (expired at 100)', "is-out"]], "<b>Bug 2.</b> At <code>now = 120</code> another caller skips step 3 and returns <code>\"Alice\"</code>, which expired at <code>100</code>. Nothing stops it."),
                    f([["now = 120"]], steps("is-cmp", "is-cmp", "is-cmp", "is-cmp"), st, [["3 classes", "is-cmp"], ["4 steps per read", "is-cmp"], ["2 silent bugs", "is-cmp"]], "<b>Conclusion.</b> Three classes, yet every caller still repeats four steps and must know the key format, the entry layout and the expiry rule. Shallow helpers hide nothing; the rules move to the callers, where they are forgotten."),
                ]);
            }
            const f = (now, call, inside, store, out, note) => [[["clock", now], ["call", call], ["inside", inside], ["entries", store], ["returns", out]], note];
            const empty = [["empty", "is-ghost"]];
            const st = ['("user", "42") -> ("Alice", 100)'];
            const get1 = [['get("user", "42")', "is-act"]];
            const get2 = [['get("user", "42", default="MISS")', "is-act"]];
            return rowFrames([
                f(["now = 10"], none, none, empty, none, "One class, two methods: <code>set</code> and <code>get</code>. The key format, the entry layout and the expiry rule all stay inside it."),
                f(["now = 10"], [['set("user", "42", "Alice", ttl_seconds=90)', "is-act"]], [["ttl 90 > 0: ok", "is-done"], ["expires_at = 10 + 90 = 100", "is-act"]], [[st[0], "is-act"]], none, "<code>set</code> checks the TTL is positive and works out the expiry itself: <code>10 + 90 = 100</code>. The caller never sees that number."),
                f(["now = 10"], none, [['("a:b", "c")', "is-done"], ["is not", "is-ghost"], ['("a", "b:c")', "is-done"]], st, none, "The key is a tuple <code>(namespace, key)</code>, not a joined string. Two different pairs can never turn into the same key."),
                f(["now = 10"], get1, [['look up ("user", "42")', "is-act"]], [[st[0], "is-cmp"]], none, "<code>get</code> builds the same tuple and looks it up. The entry is there: <code>(\"Alice\", 100)</code>."),
                f(["now = 10"], get1, [['look up ("user", "42")', "is-done"], ["10 >= 100? no", "is-act"]], st, [['"Alice"', "is-done"]], "Before returning, <code>get</code> always checks the expiry: <code>10 &gt;= 100</code> is false, so the value is fresh. Returns <code>\"Alice\"</code>."),
                f([["now = 100", "is-act"]], none, none, st, none, "Time moves to <code>now = 100</code>. Nothing runs in the background, so the old entry is still stored."),
                f(["now = 100"], get2, [['look up ("user", "42")', "is-done"], ["100 >= 100? yes: expired", "is-act"]], [[st[0], "is-out"]], none, "The next <code>get</code> finds the entry and checks again: <code>100 &gt;= 100</code> is true. The entry has expired."),
                f(["now = 100"], get2, [["delete the entry", "is-act"], ["return default", "is-act"]], empty, [['"MISS"', "is-done"]], "<b>Lazy expiry:</b> the entry is deleted the moment someone asks for it, and the caller gets its default, <code>\"MISS\"</code>."),
                f(["now = 100"], none, [["key format", "is-done"], ["entry layout", "is-done"], ["expiry rule", "is-done"]], empty, [['"Alice"', "is-done"], ['"MISS"', "is-done"]], "<b>Conclusion.</b> Two methods hide three secrets. No caller can build a clashing key or read a stale value, because no caller does those steps."),
            ]);
        },
    };

    /* ---- 7. lld-grasp-assignment ---- */
    VIZ["lld-grasp-assignment"] = {
        title: "GRASP Responsibility Assignment in Action (Cart & LineItem)",
        legend: [["lg-act", "doing the work now"], ["lg-cmp", "holds the data"], ["lg-done", "settled"]],
        build() {
            const N = {
                cart: { x: 14, y: 44, w: 128, h: 48, label: "Cart" },
                li1: { x: 250, y: 14, w: 144, h: 38, label: "LineItem BOOK-1", state: "hide" },
                li2: { x: 250, y: 84, w: 144, h: 38, label: "LineItem MUG-1", state: "hide" },
                ship: { x: 250, y: 170, w: 144, h: 46, label: "ShippingPolicy", iface: true },
                free: { x: 440, y: 170, w: 132, h: 46, label: "FreeOver5000" },
            };
            const E = [
                { a: "cart", b: "li1", label: "creates" },
                { a: "cart", b: "li2" },
                { a: "cart", b: "ship" },
                { a: "free", b: "ship", dash: true },
            ];
            const s1 = { li1: "2000 x 2 = 4000" };
            const s2 = { li1: "2000 x 2 = 4000", li2: "1500 x 1 = 1500" };
            return sceneFrames(590, 244, N, E, [
                [{ sub: { cart: "3 jobs need an owner" } }, "A cart has three jobs to hand out: create a line item, work out a line's subtotal, and decide the shipping fee. Which class gets each?"],
                [{ n: { cart: "n-act", li1: "n-act" }, e: { "cart>li1": "e-act" }, sub: { cart: "adds BOOK-1", li1: "unit 2000, qty 2" } }, "<b>Creator.</b> <code>add_item(\"BOOK-1\", 2000, 2)</code>: the cart keeps the list of items, so the cart is the one that creates the <code>LineItem</code>."],
                [{ n: { li1: "n-cmp" }, e: { "cart>li1": "e-done" }, sub: s1 }, "<b>Information Expert.</b> The line item holds <code>unit_cents</code> and <code>qty</code>, so the multiplication lives there: <code>2000 * 2 = 4000</code>."],
                [{ n: { cart: "n-cmp", li1: "n-done" }, e: { "cart>li1": "e-act" }, elabel: { "cart>li1": "asks" }, sub: { cart: "subtotal = 4000", ...s1 } }, "<b>Information Expert again.</b> The cart holds all the items, so the cart adds up their subtotals. It asks each item; it does not reach into its fields."],
                [{ n: { cart: "n-act", li1: "n-done", ship: "n-act" }, e: { "cart>ship": "e-act" }, sub: { cart: "subtotal = 4000", ship: "fee_cents(4000)", ...s1 } }, "<b>Protected Variations.</b> Shipping rules change often, so the cart does not contain them. It asks an interface: <code>fee_cents(4000)</code>."],
                [{ n: { li1: "n-done", ship: "n-act", free: "n-act" }, e: { "free>ship": "e-act" }, sub: { cart: "subtotal = 4000", ship: "fee_cents(4000)", free: "4000 >= 5000? no: fee 500", ...s1 } }, "<b>Polymorphism.</b> The rule plugged in today is free shipping from <code>5000</code>, otherwise <code>500</code>. <code>4000 &gt;= 5000</code> is false, so the fee is <code>500</code>."],
                [{ n: { cart: "n-done", li1: "n-done", ship: "n-done", free: "n-done" }, e: { "cart>ship": "e-done" }, sub: { cart: "4000 + 500 = 4500", ship: "returns 500", free: "fee 500", ...s1 } }, "<code>grand_total_cents()</code> returns <code>4000 + 500 = 4500</code>. Each number was produced by the class that owns the data for it."],
                [{ n: { cart: "n-act", li1: "n-done", li2: "n-act" }, e: { "cart>li2": "e-act" }, elabel: { "cart>li2": "creates" }, sub: { cart: "adds MUG-1", ...s2 } }, "<code>add_item(\"MUG-1\", 1500, 1)</code>: a second item. The cart creates it, and the new <code>LineItem</code> knows its own subtotal: <code>1500 * 1 = 1500</code>."],
                [{ n: { cart: "n-act", li1: "n-done", li2: "n-done", ship: "n-act", free: "n-act" }, e: { "cart>ship": "e-act", "free>ship": "e-act" }, sub: { cart: "subtotal = 5500", ship: "fee_cents(5500)", free: "5500 >= 5000? yes: fee 0", ...s2 } }, "The subtotal is now <code>4000 + 1500 = 5500</code>. Same policy, new answer: <code>5500 &gt;= 5000</code> is true, so shipping is free."],
                [{ n: { cart: "n-done", li1: "n-done", li2: "n-done", ship: "n-done", free: "n-done" }, e: { "cart>li1": "e-done", "cart>li2": "e-done", "cart>ship": "e-done" }, sub: { cart: "5500 + 0 = 5500", ship: "returns 0", free: "fee 0", ...s2 } }, "<b>Conclusion.</b> The total is <code>5500</code>. Give each job to the class that holds the data for it, and put the rule that changes most behind an interface."],
            ]);
        },
    };

    /* ---- 8. q-composition-vs-inheritance ---- */
    VIZ["q-composition-vs-inheritance"] = {
        title: "Fare Rules: Subclass Explosion vs Composed Modifier Pipeline",
        legend: [["lg-act", "added or running now"], ["lg-cmp", "feature switched on / count"], ["lg-done", "final fare"]],
        options: [
            { value: "compose", label: "Composed Modifiers O(M+N)" },
            { value: "inherit", label: "Inheritance Tree O(M×N)" },
        ],
        build(opt = "compose") {
            const none = [["-", "is-ghost"]];
            if (opt === "inherit") {
                const f = (feat, tree, fare, count, note) => [[["features", feat], ["classes", tree], ["fare(10)", fare], ["class count", count]], note];
                const feats = (n) => [["3 tiers", "is-cmp"], ["surge", n > 0 ? "is-cmp" : "is-ghost"], ["airport", n > 1 ? "is-cmp" : "is-ghost"], ["promo", n > 2 ? "is-cmp" : "is-ghost"]];
                const chain = (a, b, c) => [["StandardRide", a], ["SurgeStandardRide", b], ["SurgeAirportStandardRide", c]];
                return rowFrames([
                    f(feats(0), [["StandardRide", "is-act"], ["PremiumRide", "is-act"], ["PoolRide", "is-act"]], none, [["3", "is-act"]], "Start with three ride tiers, one class each. Every fare rule will be added by subclassing."),
                    f(feats(1), [["SurgeStandardRide", "is-act"], ["SurgePremiumRide", "is-act"], ["SurgePoolRide", "is-act"]], none, ["3", ["3 x 2 = 6", "is-act"]], "Add surge pricing. Any tier can have surge, so every tier needs a surge twin: <code>3 * 2 = 6</code> classes."),
                    f(feats(2), [["AirportStandardRide", "is-act"], ["SurgeAirportStandardRide", "is-act"], ["+ 4 more", "is-act"]], none, ["3", "6", ["6 x 2 = 12", "is-act"]], "Add an airport fee. Each of the <code>6</code> classes needs an airport twin: <code>6 * 2 = 12</code> classes for three simple rules."),
                    f(feats(2), chain("is-act", "", ""), [["100 * 10 = 1000", "is-act"]], ["12"], "Trace one fare, <code>SurgeAirportStandardRide().fare(10)</code>. The call climbs to the top class first: <code>100 * 10 = 1000</code>."),
                    f(feats(2), chain("is-done", "is-act", ""), ["1000", ["round(1000 * 1.5) = 1500", "is-act"]], ["12"], "Back down one level, <code>SurgeStandardRide</code> multiplies: <code>round(1000 * 1.5) = 1500</code>."),
                    f(feats(2), chain("is-done", "is-done", "is-act"), ["1000", "1500", ["1500 + 500 = 2000", "is-done"]], ["12"], "The bottom class adds the airport fee: <code>1500 + 500 = 2000</code>. The answer is right, but the rule order is fixed by the class tree."),
                    f(feats(2), [["+ 500 in AirportStandardRide", "is-act"], ["+ 500 in SurgeAirportStandardRide", "is-act"], ["+ 4 more copies", "is-act"]], none, ["12", ["6 copies of + 500", "is-cmp"]], "Half of the <code>12</code> classes are airport classes, and each one repeats <code>+ 500</code>. Changing the fee means <code>6</code> edits."),
                    f(feats(3), [["Promo... x 12", "is-act"]], none, ["3", "6", "12", ["12 x 2 = 24", "is-act"]], "Add a promo code. Every one of the <code>12</code> classes needs a promo twin: <code>24</code> classes."),
                    f(feats(3), [["each yes/no feature doubles the tree", "is-cmp"]], none, ["3", "6", "12", ["24", "is-act"]], "<b>Conclusion.</b> When features vary independently, inheritance multiplies: <code>3, 6, 12, 24</code>. Each rule is copied into many classes."),
                ]);
            }
            const f = (ride, mods, total, parts, note) => [[["ride", ride], ["pipeline", mods], ["total", total], ["classes", parts]], note];
            const pipe = (a, b, c) => [["BaseDistanceRate(100)", a], ["SurgeMultiplier(1.5)", b], ["FlatSurcharge(500)", c]];
            const parts = ["3 base rates", "SurgeMultiplier", "FlatSurcharge"];
            return rowFrames([
                f(["calculate(10)"], pipe("", "", ""), none, [...parts, ["= 5", "is-cmp"]], "A fare is one base rate plus a list of small modifiers. Three tiers, one surge rule and one airport rule make <code>3 + 1 + 1 = 5</code> classes."),
                f([["10 km", "is-act"]], pipe("is-act", "", ""), [["100 * 10 = 1000", "is-act"]], parts, "The base rate goes first: <code>100 * 10 = 1000</code> cents."),
                f(["10 km"], pipe("is-done", "is-act", ""), ["1000", ["round(1000 * 1.5) = 1500", "is-act"]], parts, "The loop hands the running total to the first modifier: <code>round(1000 * 1.5) = 1500</code>."),
                f(["10 km"], pipe("is-done", "is-done", "is-act"), ["1000", "1500", ["1500 + 500 = 2000", "is-act"]], parts, "Then to the second modifier: <code>1500 + 500 = 2000</code>."),
                f(["10 km"], pipe("is-done", "is-done", "is-done"), ["1000", "1500", ["2000", "is-done"]], parts, "The list is finished, so <code>calculate(10)</code> returns <code>2000</code>. Same fare as the subclass version, with no subclass."),
                f([["10 km, airport only", "is-act"]], [["BaseDistanceRate(100)", "is-done"], ["FlatSurcharge(500)", "is-act"]], ["1000", ["1000 + 500 = 1500", "is-done"]], parts, "A ride with no surge needs no new class. Build the list without the surge modifier: <code>1000 + 500 = 1500</code>."),
                f([["10 km, airport first", "is-act"]], [["BaseDistanceRate(100)", "is-done"], ["FlatSurcharge(500)", "is-act"], ["SurgeMultiplier(1.5)", "is-act"]], ["1000", "1500", ["round(1500 * 1.5) = 2250", "is-done"]], parts, "The order of the list is a business choice you can read in one place. Fee before surge gives <code>round(1500 * 1.5) = 2250</code>, not <code>2000</code>."),
                f(["new rule: promo code"], [...pipe("", "", ""), ["PromoDiscount", "is-act"]], none, [...parts, ["+ 1 new class", "is-act"], ["= 6", "is-cmp"]], "A new rule is one new small class with an <code>adjust()</code> method. The count goes from <code>5</code> to <code>6</code>, not from <code>12</code> to <code>24</code>."),
                f(["calculate(10)"], pipe("is-done", "is-done", "is-done"), [["2000", "is-done"]], [["5 classes, not 12", "is-done"], ["rule written once", "is-done"]], "<b>Conclusion.</b> Composed parts add up (<code>3 + 1 + 1</code>) where subclasses multiply (<code>3 * 2 * 2</code>), and each rule is written exactly once."),
            ]);
        },
    };

    /* ---- 9. lld-uml-three-views ---- */
    VIZ["lld-uml-three-views"] = {
        title: "Three Essential UML Views: Structure, Time & State",
        legend: [["lg-act", "what this step looks at"], ["lg-done", "checked"], ["lg-out", "illegal move"]],
        build() {
            const O = {
                cls: { x: 16, y: 74, w: 160, h: 52, label: "1. Class view", sub: "what exists? who owns it?" },
                seq: { x: 208, y: 74, w: 160, h: 52, label: "2. Sequence view", sub: "what happens, in what order?" },
                st: { x: 400, y: 74, w: 160, h: 52, label: "3. State view", sub: "which moves are legal?" },
            };
            const OE = [{ a: "cls", b: "seq" }, { a: "seq", b: "st" }];
            const CN = {
                show: { x: 70, y: 40, w: 110, h: 42, label: "Show" },
                seat: { x: 340, y: 40, w: 110, h: 42, label: "Seat" },
                svc: { x: 14, y: 136, w: 150, h: 46, label: "BookingService" },
                pay: { x: 222, y: 136, w: 150, h: 46, label: "PaymentGateway", iface: true },
                stripe: { x: 430, y: 136, w: 132, h: 46, label: "StripeGateway" },
            };
            const CE = [
                { a: "show", b: "seat", label: "owns (composition)" },
                { a: "svc", b: "pay", label: "uses" },
                { a: "stripe", b: "pay", dash: true },
            ];
            const lanes = (sub, state = "n-idle") => [
                { x: 96, label: "Seat A1", sub, state },
                { x: 280, label: "BookingService" },
                { x: 464, label: "PaymentGateway" },
            ];
            const M = [
                { from: 1, to: 0, y: 108, text: "1. hold(A1) -> LOCKED" },
                { from: 1, to: 2, y: 150, text: "2. charge -> paid" },
                { from: 1, to: 0, y: 192, text: "3. confirm -> BOOKED" },
            ];
            const msgs = (active) => M.slice(0, active + 1).map((m, i) => ({ ...m, state: i === active ? "e-act" : "e-done" }));
            const SN = {
                av: { x: 14, y: 76, w: 124, h: 44, label: "AVAILABLE" },
                lk: { x: 230, y: 76, w: 110, h: 44, label: "LOCKED" },
                bk: { x: 432, y: 76, w: 110, h: 44, label: "BOOKED" },
                cn: { x: 432, y: 164, w: 110, h: 40, label: "CANCELLED" },
            };
            const SE = [
                { a: "av", b: "lk", label: "hold", off: -9 },
                { a: "lk", b: "av", label: "timeout", off: -9 },
                { a: "lk", b: "bk", label: "confirm" },
                { a: "bk", b: "cn", label: "cancel" },
            ];
            return [
                { stage: scene(576, 216, O, OE, {}), note: "Two buyers want seat <code>A1</code>. Three small sketches each answer a different question about the booking design." },
                { stage: scene(576, 216, CN, CE, { n: { show: "n-act", seat: "n-act" }, e: { "show>seat": "e-act" } }), note: "<b>Class view, ownership.</b> A <code>Show</code> owns its <code>Seat</code>s. This is composition: the seats are created inside the show and go away with it." },
                { stage: scene(576, 216, CN, CE, { n: { show: "n-done", seat: "n-done", svc: "n-act", pay: "n-act", stripe: "n-cmp" }, e: { "show>seat": "e-done", "svc>pay": "e-act", "stripe>pay": "e-act" } }), note: "<b>Class view, dependencies.</b> <code>BookingService</code> points at the <code>PaymentGateway</code> interface, and <code>StripeGateway</code> implements it. Arrows aim at the interface, with no cycle." },
                { stage: seqHTML(560, 216, lanes("LOCKED", "n-act"), msgs(0)), note: "The class view cannot show time. <b>Sequence view:</b> time runs downwards. The first call holds the seat, so it becomes <code>LOCKED</code>." },
                { stage: seqHTML(560, 216, lanes("LOCKED", "n-act"), msgs(1)), note: "Second call: charge the card. Payment is slow, but the seat stays <code>LOCKED</code> the whole time, so a second buyer cannot slip in." },
                { stage: seqHTML(560, 216, lanes("BOOKED", "n-done"), msgs(2)), note: "Third call: confirm. The seat becomes <code>BOOKED</code>. The sketch shows the order <b>lock, pay, confirm</b>, but not which other moves are forbidden." },
                { stage: scene(576, 216, SN, SE, { n: { av: "n-done", lk: "n-done", bk: "n-done" }, e: { "av>lk": "e-done", "lk>bk": "e-done" }, caps: [[288, 28, "the path just walked: AVAILABLE -> LOCKED -> BOOKED"]] }), note: "<b>State view.</b> Each status is a box and each allowed move is an arrow. The booking above walked two of these arrows." },
                { stage: scene(576, 216, SN, SE, { n: { lk: "n-act", av: "n-act", bk: "n-idle" }, e: { "lk>av": "e-act" }, caps: [[288, 28, "payment never arrives: the hold times out"]] }), note: "The state view also shows the paths the happy case skipped. If the buyer never pays, <code>LOCKED</code> goes back to <code>AVAILABLE</code>." },
                { stage: scene(576, 216, SN, SE, { n: { av: "n-out", bk: "n-out" }, caps: [[288, 28, "AVAILABLE -> BOOKED: no arrow, so reject"]] }), note: "A missing arrow is a rule. There is no arrow from <code>AVAILABLE</code> straight to <code>BOOKED</code>, so the code must raise an error for it." },
                { stage: scene(576, 216, O, OE, { n: { cls: "n-done", seq: "n-done", st: "n-done" }, e: { "cls>seq": "e-done", "seq>st": "e-done" }, sub: { cls: "ownership, arrow direction", seq: "lock, then pay, then confirm", st: "missing arrow = error" } }), note: "<b>Conclusion.</b> Class view shows structure, sequence view shows order over time, state view shows legal moves. Each one catches bugs the other two cannot show." },
            ];
        },
    };

    /* ---- 10. q-seat-sequence-race ---- */
    VIZ["q-seat-sequence-race"] = {
        title: "Seat A1 Sequence: Check-Then-Act Race vs Atomic Hold",
        legend: [["lg-act", "call happening now"], ["lg-done", "safe result"], ["lg-out", "conflict / double-book"]],
        options: [
            { value: "safe", label: "Atomic LOCKED Hold" },
            { value: "race", label: "Naive Check-Then-Act" },
        ],
        build(opt = "safe") {
            const lanes = (seatSub, seatState = "n-idle", a = {}, b = {}) => [
                { x: 96, label: "Alice", ...a },
                { x: 280, label: "Seat A1", sub: seatSub, state: seatState },
                { x: 464, label: "Bob", ...b },
            ];
            const live = (list, active) => list.slice(0, active + 1).map((m, i) => ({ ...m, state: i === active ? "e-act" : "e-idle" }));
            const payA = { x: 106, y: 138, text: "paying...", anchor: "start" };
            if (opt === "race") {
                const M = [
                    { from: 0, to: 1, y: 106, text: "check() -> True" },
                    { from: 2, to: 1, y: 150, text: "check() -> True" },
                    { from: 0, to: 1, y: 206, text: "confirm(Alice)" },
                    { from: 2, to: 1, y: 238, text: "confirm(Bob): overwrites" },
                ];
                const payB = { x: 454, y: 182, text: "paying...", anchor: "end" };
                const S = (sub, st, n, marks, a, b) => seqHTML(560, 262, lanes(sub, st, a, b), n < 0 ? [] : live(M, n), marks);
                return [
                    { stage: S("AVAILABLE", "n-idle", -1, []), note: "Seat <code>A1</code> is <code>AVAILABLE</code>. Alice and Bob both press Book at almost the same moment." },
                    { stage: S("AVAILABLE", "n-idle", 0, []), note: "Alice asks first: <code>check(\"A1\")</code> returns <code>True</code>. The seat itself is not changed by a check." },
                    { stage: S("AVAILABLE", "n-idle", 0, [payA]), note: "Alice starts paying. That takes a while, and during all of it the seat still says <code>AVAILABLE</code>." },
                    { stage: S("AVAILABLE", "n-cmp", 1, [payA]), note: "Bob asks while Alice is paying: <code>check(\"A1\")</code> also returns <code>True</code>. This gap between check and confirm is the race window." },
                    { stage: S("AVAILABLE", "n-cmp", 1, [payA, payB]), note: "Now both buyers are paying for the same seat, and neither knows about the other." },
                    { stage: S("BOOKED:Alice", "n-done", 2, [payB]), note: "Alice's payment finishes: <code>confirm(\"A1\", \"Alice\")</code> writes <code>BOOKED:Alice</code>." },
                    { stage: S("BOOKED:Bob", "n-out", 3, []), note: "Bob's payment finishes: <code>confirm(\"A1\", \"Bob\")</code> writes <code>BOOKED:Bob</code> on top. <code>confirm</code> never looks at the current state." },
                    { stage: seqHTML(560, 262, lanes("BOOKED:Bob", "n-out", { state: "n-out", sub: "paid, no seat" }, { sub: "paid, has the seat" }), M.map((m) => ({ ...m, state: "e-idle" })), []), note: "<b>Conclusion.</b> The program prints <code>True True BOOKED:Bob</code>. When the check and the write are two separate steps, both buyers pass the check and one booking is lost." },
                ];
            }
            const M = [
                { from: 0, to: 1, y: 106, text: "try_hold(Alice) -> True" },
                { from: 2, to: 1, y: 150, text: "try_hold(Bob) -> False" },
                { from: 2, to: 1, y: 186, text: "confirm(Bob) -> ValueError" },
                { from: 0, to: 1, y: 226, text: "confirm(Alice) -> BOOKED" },
            ];
            const S = (sub, st, n, marks, a, b) => seqHTML(560, 250, lanes(sub, st, a, b), n < 0 ? [] : live(M, n), marks);
            return [
                { stage: S("AVAILABLE, holder None", "n-idle", -1, []), note: "Same two buyers, but the seat now has a middle state, <code>LOCKED</code>, and remembers who holds it." },
                { stage: S("LOCKED, holder Alice", "n-act", 0, []), note: "<code>try_hold(\"Alice\")</code> checks <b>and</b> writes in one step: the state is <code>AVAILABLE</code>, so it becomes <code>LOCKED</code> with holder <code>Alice</code>. Returns <code>True</code>." },
                { stage: S("LOCKED, holder Alice", "n-act", 0, [payA]), note: "Alice starts paying. This time the slow payment happens while the seat already says <code>LOCKED</code>." },
                { stage: S("LOCKED, holder Alice", "n-act", 1, [payA]), note: "Bob arrives: <code>try_hold(\"Bob\")</code> sees the state is not <code>AVAILABLE</code> and returns <code>False</code> at once." },
                { stage: S("LOCKED, holder Alice", "n-act", 1, [payA], {}, { sub: "seat taken, not charged" }), note: "Bob is turned away <b>before</b> any payment starts. He is never charged for a seat he cannot have." },
                { stage: S("LOCKED, holder Alice", "n-act", 2, [payA], {}, { sub: "seat taken, not charged" }), note: "Even if Bob's code skipped the hold and called <code>confirm(\"Bob\")</code>, the holder is <code>Alice</code>, so it raises <code>ValueError</code>." },
                { stage: S("BOOKED, holder Alice", "n-done", 3, [], {}, { sub: "seat taken, not charged" }), note: "Alice's payment finishes: <code>confirm(\"Alice\")</code> sees <code>LOCKED</code> and the right holder, so the seat becomes <code>BOOKED</code>." },
                { stage: seqHTML(560, 250, lanes("BOOKED, holder Alice", "n-done", { state: "n-done", sub: "paid, has the seat" }, { sub: "not charged" }), M.map((m, i) => ({ ...m, state: i === 0 || i === 3 ? "e-done" : "e-idle" })), []), note: "<b>Conclusion.</b> The program prints <code>True False</code> then <code>BOOKED Alice</code>. One step that checks and locks together leaves no gap for a second buyer." },
            ];
        },
    };

    /* ---- 11. lld-ddd-aggregate ---- */
    VIZ["lld-ddd-aggregate"] = {
        title: "DDD Aggregate Root Guarding Order & Money Invariants",
        legend: [["lg-act", "command being checked"], ["lg-done", "valid state"], ["lg-out", "rejected / blocked"]],
        build() {
            const N = {
                ext: { x: 16, y: 20, w: 104, h: 42, label: "Caller" },
                root: { x: 186, y: 110, w: 160, h: 56, label: "Order (root)", sub: "status = DRAFT" },
                line: { x: 424, y: 20, w: 124, h: 42, label: "OrderLine[]", sub: "empty" },
                money: { x: 424, y: 150, w: 124, h: 42, label: "Money", sub: "immutable value" },
            };
            const E = [
                { a: "ext", b: "root" },
                { a: "root", b: "line", label: "owns" },
                { a: "root", b: "money", label: "sums" },
                { a: "ext", b: "line", id: "bypass", label: "order._lines.append(...)", state: "hide" },
            ];
            const one = "1 line: KB-1 x 2";
            return sceneFrames(564, 222, N, E, [
                [{ sub: { ext: "holds only the root" } }, "The caller holds only the root, <code>Order</code>. The lines and the money values live inside it. The only way in is a command on the root."],
                [{ n: { ext: "n-act", root: "n-act" }, e: { "ext>root": "e-act" }, sub: { ext: "add_line, qty 2", root: "DRAFT? yes.  qty 2 > 0? yes" } }, "<code>add_line(\"KB-1\", Money(5000, \"USD\"), 2)</code>. The root checks its own rules first: status is <code>DRAFT</code> and <code>qty</code> is positive."],
                [{ n: { root: "n-done", line: "n-act" }, e: { "root>line": "e-act" }, sub: { line: one } }, "Both checks passed, so the root itself appends the line. The caller never touched the list."],
                [{ n: { ext: "n-act", root: "n-out" }, e: { "ext>root": "e-act" }, sub: { ext: "add_line, qty 0", root: "qty 0 > 0? no: ValueError", line: one } }, "A bad command: <code>add_line(\"KB-1\", Money(5000, \"USD\"), 0)</code>. The root raises <code>Quantity must be positive</code> and the list stays as it was."],
                [{ n: { money: "n-out" }, sub: { line: one, money: "USD + EUR: ValueError" } }, "The value object guards itself too. <code>Money(5000, \"USD\").add(Money(100, \"EUR\"))</code> raises <code>Currency mismatch: USD vs EUR</code>."],
                [{ n: { ext: "n-act", root: "n-act", money: "n-act" }, e: { "ext>root": "e-act", "root>money": "e-act" }, sub: { ext: "total()", line: one, money: "5000 x 2 = 10000 USD" } }, "<code>total()</code>: the root adds up its lines with <code>Money.add</code>. Each <code>add</code> returns a new <code>Money</code>: <code>0 + 5000 * 2 = 10000 USD</code>."],
                [{ n: { ext: "n-act", root: "n-done" }, e: { "ext>root": "e-act" }, sub: { ext: "submit()", root: "has lines? yes: SUBMITTED", line: one } }, "<code>submit()</code>: the root checks that the order is not empty, then sets status to <code>SUBMITTED</code>."],
                [{ n: { ext: "n-act", root: "n-out" }, e: { "ext>root": "e-act" }, sub: { ext: "add_line again", root: "DRAFT? no: ValueError", line: one } }, "After that, another <code>add_line(...)</code> is refused: <code>Cannot modify a submitted order</code>. The line list is frozen by the root's check."],
                [{ n: { ext: "n-out", line: "n-out" }, e: { bypass: "e-act" }, sub: { ext: "skips the root", root: "status = SUBMITTED", line: "now 2 lines" } }, "The path the design forbids: outside code writing to the list directly. It skips every check, which is why the list is private to the root."],
                [{ n: { ext: "n-done", root: "n-done", line: "n-done", money: "n-done" }, e: { "ext>root": "e-done", "root>line": "e-done", "root>money": "e-done" }, sub: { root: "status = SUBMITTED", line: one, money: "total 10000 USD" } }, "<b>Conclusion.</b> The program prints <code>10000 USD SUBMITTED</code>. One guarded door plus immutable values means no caller can leave the order in a broken state."],
            ]);
        },
    };

    /* ---- 12. q-aggregate-vs-anemic ---- */
    VIZ["q-aggregate-vs-anemic"] = {
        title: "Order Invariants: Anemic Data Bag vs Rich Aggregate Root",
        legend: [["lg-act", "running now"], ["lg-done", "rule held"], ["lg-out", "rejected, failed check or wrong value"], ["lg-cmp", "outcome to notice"]],
        options: [
            { value: "rich", label: "Rich Aggregate Root" },
            { value: "anemic", label: "Anemic Data Bag" },
        ],
        build(opt = "rich") {
            const none = [["-", "is-ghost"]];
            if (opt === "anemic") {
                const f = (code, st, out, note) => [[["code", code], ["order fields", st], ["result", out]], note];
                const st = (status, items, disc, net, bad = {}) => [
                    [`status = ${status}`, bad.s || ""], [`items = ${items}`, bad.i || ""], [`discount = ${disc}`, bad.d || ""], [`net = ${net}`, bad.n || ""],
                ];
                return rowFrames([
                    f([['AnemicOrder("O-9")', "is-act"]], st("DRAFT", "[]", 0, 0), none, "The order is a bag of public fields. The three rules of the task are written nowhere inside it."),
                    f([['o.items.append(("Mouse", 2000))', "is-act"]], st("DRAFT", "[Mouse 2000]", 0, 2000, { i: "is-act" }), none, "A caller adds an item by writing to the list directly. Fine so far: net is <code>2000</code>."),
                    f([["confirm_order(o)", "is-act"]], st("CONFIRMED", "[Mouse 2000]", 0, 2000, { s: "is-act" }), none, "An outside function sets <code>status = \"CONFIRMED\"</code>. From now on, rule 2 says no item may be added."),
                    f([['o.items.append(("SneakyItem", 9999))', "is-out"]], st("CONFIRMED", "[Mouse 2000, SneakyItem 9999]", 0, 11999, { i: "is-out" }), [["no error raised", "is-cmp"]], "Another caller appends anyway. The list is public, so nothing stops it: a confirmed order now has <code>2</code> items worth <code>11999</code>."),
                    f([["o.discount = 50000", "is-out"]], st("CONFIRMED", "[Mouse 2000, SneakyItem 9999]", 50000, -38001, { d: "is-out", n: "is-out" }), [["no error raised", "is-cmp"]], "A third caller sets a discount bigger than the subtotal. Rule 1 is broken: <code>11999 - 50000 = -38001</code>."),
                    f([["print(...)", "is-act"]], st("CONFIRMED", "[Mouse 2000, SneakyItem 9999]", 50000, -38001, { n: "is-out" }), [["prints: CONFIRMED 2 -38001", "is-cmp"]], "The program prints <code>CONFIRMED 2 -38001</code>. Two rules are broken and not one exception was raised."),
                    f([['confirm_order(AnemicOrder("O-10"))', "is-out"]], st("CONFIRMED", "[]", 0, 0, { s: "is-out", i: "is-out" }), [["empty order confirmed, no error", "is-cmp"]], "Rule 3 falls the same way. <code>confirm_order</code> never looks at the items, so a brand-new empty order can be confirmed."),
                    f([["checkout service: checks", "is-done"], ["admin script: forgot", "is-out"], ["another service: forgot", "is-out"]], st("CONFIRMED", "[Mouse 2000, SneakyItem 9999]", 50000, -38001, { n: "is-out" }), [["3 rules x every caller", "is-cmp"]], "Could the callers check first? Yes, but then <b>every</b> service and script must repeat all three checks, and one that forgets is enough."),
                    f(none, st("CONFIRMED", "[Mouse 2000, SneakyItem 9999]", 50000, -38001, { s: "is-out", i: "is-out", d: "is-out", n: "is-out" }), [["3 of 3 rules can be broken", "is-cmp"]], "<b>Conclusion.</b> Public fields cannot protect rules that span several fields. The rules must live where the data lives."),
                ]);
            }
            const f = (cmd, g, st, out, note) => [[["command", cmd], ["root checks", g], ["order", st], ["result", out]], note];
            const st = (status, items, disc, net, hl = {}) => [
                [`status = ${status}`, hl.s || ""], [`items = ${items}`, hl.i || ""], [`discount = ${disc}`, hl.d || ""], [`net = ${net}`, hl.n || ""],
            ];
            return rowFrames([
                f([['RichOrder("O-9")', "is-act"]], none, st("DRAFT", "[]", 0, 0), none, "The fields are private. The only way to change the order is one of three commands, and each command checks the rules first."),
                f([['add_item("Mouse", 2000)', "is-act"]], [["status is DRAFT", "is-done"], ["2000 > 0", "is-done"]], st("DRAFT", "[Mouse 2000]", 0, 2000, { i: "is-done", n: "is-done" }), none, "<code>add_item</code> checks the status and the price, then appends. Subtotal and net are both <code>2000</code>."),
                f([["apply_discount(500)", "is-act"]], [["status is DRAFT", "is-done"], ["0 <= 500 <= 2000", "is-done"]], st("DRAFT", "[Mouse 2000]", 500, 1500, { d: "is-done", n: "is-done" }), none, "<code>apply_discount(500)</code> compares the discount with the current subtotal: <code>500</code> is not more than <code>2000</code>. Net is <code>1500</code>."),
                f([["apply_discount(50000)", "is-out"]], [["status is DRAFT", "is-done"], ["50000 <= 2000", "is-out"]], st("DRAFT", "[Mouse 2000]", 500, 1500), [["ValueError: Discount exceeds subtotal", "is-cmp"]], "Try the discount that broke the data bag. Rule 1 is checked inside the command, so it raises and the order keeps its old discount of <code>500</code>."),
                f([["confirm()", "is-act"]], [["items not empty", "is-done"]], st("CONFIRMED", "[Mouse 2000]", 500, 1500, { s: "is-done" }), none, "<code>confirm()</code> checks rule 3, that the order has at least one item, and only then sets <code>CONFIRMED</code>."),
                f([['add_item("SneakyItem", 9999)', "is-out"]], [["status is DRAFT", "is-out"]], st("CONFIRMED", "[Mouse 2000]", 500, 1500), [["ValueError: Cannot edit confirmed order", "is-cmp"]], "Rule 2: after confirmation, <code>add_item</code> fails on its first check. The item list is unchanged."),
                f([["items_snapshot()", "is-act"]], [["returns a tuple copy", "is-done"]], st("CONFIRMED", "[Mouse 2000]", 500, 1500), [['(("Mouse", 2000),)', "is-done"]], "Reading is safe too. The caller gets a tuple copy, which has no <code>append</code>, so the real list cannot be changed through it."),
                f([["print(...)", "is-act"]], none, st("CONFIRMED", "[Mouse 2000]", 500, 1500, { s: "is-done", i: "is-done", n: "is-done" }), [["CONFIRMED 1 1500", "is-done"]], "The program prints <code>CONFIRMED 1 1500</code>: one item, a valid discount, and a status that matches the contents."),
                f(none, [["rule 1", "is-done"], ["rule 2", "is-done"], ["rule 3", "is-done"]], st("CONFIRMED", "[Mouse 2000]", 500, 1500), [["0 of 3 rules can be broken", "is-done"]], "<b>Conclusion.</b> Private fields, commands that check first, and copies on read. Callers cannot break a rule because they never write a field."),
            ]);
        },
    };

    /* ---- 13. lld-parse-dont-validate ---- */
    VIZ["lld-parse-dont-validate"] = {
        title: "Parse, Don't Validate: Boundary Parsing vs Shotgun Checks",
        legend: [["lg-out", "raw, unproven text"], ["lg-act", "checking now"], ["lg-done", "typed proof"]],
        build() {
            const N = {
                raw: { x: 10, y: 20, w: 124, h: 42, label: "raw str" },
                val: { x: 170, y: 20, w: 110, h: 42, label: "is_valid()" },
                f1: { x: 316, y: 20, w: 104, h: 42, label: "signup()" },
                f2: { x: 456, y: 20, w: 124, h: 42, label: "send_receipt()" },
                rawB: { x: 10, y: 130, w: 124, h: 42, label: "raw str", state: "n-ghost" },
                parse: { x: 170, y: 130, w: 170, h: 42, label: "EmailAddress.parse()", state: "n-ghost" },
                core: { x: 440, y: 130, w: 140, h: 42, label: "send_receipt()", state: "n-ghost" },
            };
            const E = [
                { a: "raw", b: "val" }, { a: "val", b: "f1" }, { a: "f1", b: "f2" },
                { a: "rawB", b: "parse" }, { a: "parse", b: "core", label: "EmailAddress" },
            ];
            const rawText = '"  Alice@Example.COM "';
            const gh = { raw: "n-ghost", val: "n-ghost", f1: "n-ghost", f2: "n-ghost" };
            return sceneFrames(590, 204, N, E, [
                [{ n: { raw: "n-out" }, sub: { raw: rawText } }, "A raw string arrives from an HTTP form, with spaces and capital letters. Follow it through code that only <b>validates</b>."],
                [{ n: { raw: "n-out", val: "n-act" }, e: { "raw>val": "e-act" }, sub: { raw: rawText, val: "True (value still raw)" } }, "<code>is_valid(raw)</code> finds an <code>@</code> and returns <code>True</code>. The answer is thrown away after the <code>if</code>; the value is still the same raw <code>str</code>."],
                [{ n: { raw: "n-out", val: "n-idle", f1: "n-act" }, e: { "val>f1": "e-act" }, sub: { raw: rawText, f1: "str again: re-check" } }, "The next function receives a plain <code>str</code>. Was it checked? The type cannot say, so it checks again. This is shotgun validation."],
                [{ n: { raw: "n-out", f1: "n-idle", f2: "n-out" }, e: { "f1>f2": "e-act" }, sub: { raw: rawText, f2: "no check: mails raw text" } }, "A third function forgets to check and uses the string as it is, spaces and capitals included. Nothing in the code warned about it."],
                [{ n: { ...gh, rawB: "n-out", parse: "n-act" }, e: { "rawB>parse": "e-act" }, sub: { rawB: rawText, parse: 'strip + lower: "alice@example.com"' } }, "Now <b>parse</b> instead. At the edge of the system, <code>EmailAddress.parse()</code> first cleans the text: <code>strip()</code> and <code>lower()</code>."],
                [{ n: { ...gh, rawB: "n-out", parse: "n-done" }, e: { "rawB>parse": "e-done" }, sub: { rawB: rawText, parse: '"@" found, "." after it: ok' } }, "Then it checks once: an <code>@</code>, and a dot after it. It does not return <code>True</code>. It returns a new value of type <code>EmailAddress</code>."],
                [{ n: { ...gh, rawB: "n-idle", parse: "n-done", core: "n-done" }, e: { "rawB>parse": "e-done", "parse>core": "e-act" }, sub: { rawB: rawText, core: '"sent:alice@example.com"' } }, "The core function accepts only that type, so it needs no check of its own. It returns <code>sent:alice@example.com</code>."],
                [{ n: { ...gh, rawB: "n-out", parse: "n-out", core: "n-ghost" }, e: { "rawB>parse": "e-act" }, elabel: { "parse>core": "nothing passed" }, sub: { rawB: '"bob"', parse: "ValueError: Invalid email: 'bob'", core: "never called" } }, "Bad input stops at the edge. <code>parse(\"bob\")</code> raises <code>ValueError</code>, no <code>EmailAddress</code> exists, and the core is never called."],
                [{ n: { ...gh, rawB: "n-idle", parse: "n-done", core: "n-done" }, e: { "rawB>parse": "e-done", "parse>core": "e-done" }, sub: { rawB: "checked 1 time", parse: "the only check", core: "0 re-checks" } }, "<b>Conclusion.</b> Validation returns <code>True</code> and forgets. Parsing returns a new type that carries the proof, so the check is written once."],
            ]);
        },
    };

    /* ---- 14. q-illegal-states-adt ---- */
    VIZ["q-illegal-states-adt"] = {
        title: "Async Job State: Flag Soup vs Tagged State Variants",
        legend: [["lg-act", "current state"], ["lg-done", "legal state"], ["lg-out", "wrong or rejected"], ["lg-cmp", "worth noticing"]],
        options: [
            { value: "adt", label: "Tagged State Variants" },
            { value: "flags", label: "Nullable Flag Soup" },
        ],
        build(opt = "adt") {
            const none = [["-", "is-ghost"]];
            if (opt === "flags") {
                const f = (code, fields, read, note) => [[["code", code], ["FlagJob", fields], ["readers see", read]], note];
                const fl = (l, d, e, cl = {}) => [[`loading = ${l}`, cl.l || ""], [`data = ${d}`, cl.d || ""], [`error = ${e}`, cl.e || ""]];
                const bad = { l: "is-out", d: "is-out", e: "is-out" };
                return rowFrames([
                    f([["FlagJob()", "is-act"]], fl("False", "None", "None"), [["idle", "is-done"]], "The job is three separate fields. Each one can be set on its own, so there are <code>2 * 2 * 2 = 8</code> possible combinations."),
                    f([["job.loading = True", "is-act"]], fl("True", "None", "None", { l: "is-act" }), [["loading", "is-done"]], "The request starts: <code>loading = True</code>. This combination still means one clear thing."),
                    f([['job.data = {"tx": 1}', "is-act"]], fl("True", '{"tx": 1}', "None", { l: "is-out", d: "is-act" }), [["loading AND has data?", "is-cmp"]], "A result arrives and the code stores it, but nobody set <code>loading</code> back to <code>False</code>. The object now says two things at once."),
                    f([['job.error = "timeout"', "is-act"]], fl("True", '{"tx": 1}', '"timeout"', { l: "is-out", d: "is-out", e: "is-act" }), [["loading AND data AND error?", "is-cmp"]], "A late timeout sets <code>error</code> and clears nothing. The program prints <code>True True timeout</code>: all three at once."),
                    f([["if job.loading: show spinner", "is-act"]], fl("True", '{"tx": 1}', '"timeout"', { l: "is-cmp" }), [["screen A: spinner, forever", "is-act"]], "One reader looks at <code>loading</code> first and shows a spinner that never ends."),
                    f([["if job.data: show receipt", "is-act"], ["if job.error: show failure", "is-act"]], fl("True", '{"tx": 1}', '"timeout"', { d: "is-cmp", e: "is-cmp" }), [["screen A: spinner"], ["screen B: success", "is-act"], ["screen C: failure", "is-act"]], "Two other readers look at <code>data</code> or at <code>error</code> first. Three screens now disagree about the same job."),
                    f([["8 combinations"]], [["legal: idle, loading, ok, failed", "is-done"], ["no meaning: the other 4", "is-out"]], [["this job is in one of those 4", "is-cmp"]], "Count them. Only <code>4</code> of the <code>8</code> combinations mean something. The type allows the other <code>4</code>, and one slip is enough to land in them."),
                    f([["every write must also reset the other 2 fields", "is-cmp"]], fl("True", '{"tx": 1}', '"timeout"', bad), [["4 of 8 combinations should not exist", "is-cmp"]], "<b>Conclusion.</b> Separate flags and nullable fields let the object hold combinations that should not exist. The only defence is discipline in every writer, and every reader has to guess which field wins."),
                ]);
            }
            const f = (types, cur, fields, out, note) => [[["4 types", types], ["state", cur], ["it carries", fields], ["describe()", out]], note];
            const ty = (i, cls = "is-act") => ["Idle", "InFlight", "Succeeded", "Failed"].map((t, k) => (k === i ? [t, cls] : [t, "is-ghost"]));
            return rowFrames([
                f(ty(-1), none, none, none, "The job is modelled as four small types. A job is exactly one of them at any time, and each type has only the fields that make sense for it."),
                f(ty(0), [["Idle()", "is-act"]], [["no fields", "is-ghost"]], [['"ready"', "is-done"]], "Start: <code>state = Idle()</code>. It has no fields at all, so it cannot carry stale data or an old error."),
                f(ty(1), [["InFlight(attempt=1)", "is-act"]], ["attempt = 1"], [['"running#1"', "is-done"]], "The request starts. The code does not flip a flag. It <b>replaces</b> the whole object: <code>state = InFlight(1)</code>."),
                f(ty(2), [['Succeeded("RX-77")', "is-act"]], ['receipt_id = "RX-77"'], [['"ok:RX-77"', "is-done"]], "The result arrives: <code>state = Succeeded(\"RX-77\")</code>. The <code>attempt</code> counter is gone with the old object. Nothing is left over."),
                f(ty(2, "is-cmp"), [['Succeeded("RX-77", reason="timeout")', "is-out"], ["TypeError", "is-cmp"]], [["no field named reason", "is-cmp"]], none, "Try to build \"success with an error\". <code>Succeeded</code> has no <code>reason</code> field, so the constructor raises <code>TypeError</code>. The bad state cannot be created."),
                f(ty(3), [['Failed("timeout")', "is-act"]], ['reason = "timeout"'], [['"err:timeout"', "is-done"]], "The other ending: <code>state = Failed(\"timeout\")</code>. It has a reason and no place for a receipt."),
                f(ty(3, "is-cmp"), [['state.reason = "retry"', "is-out"], ["FrozenInstanceError", "is-cmp"]], [["frozen: fields cannot change", "is-cmp"]], none, "Each type is frozen. Assigning to a field raises <code>FrozenInstanceError</code>, so the only way to change state is to swap in a new object."),
                f(ty(-1).map(([t]) => [t, "is-done"]), [["one branch per type", "is-cmp"]], [["4 types = 4 branches", "is-cmp"]], [['"ready"', "is-done"], ['"running#1"', "is-done"], ['"ok:RX-77"', "is-done"], ['"err:timeout"', "is-done"]], "<code>describe()</code> has one branch per type and never asks which field wins. For the four states it returns exactly these four strings."),
                f(ty(-1).map(([t]) => [t, "is-done"]), none, [["only the fields of that state", "is-done"]], [["0 impossible states", "is-done"]], "<b>Conclusion.</b> Give each state its own type with only its own fields. The combinations that made no sense can no longer be written down."),
            ]);
        },
    };

    /* ---- 15. lld-solid-dbc ---- */
    VIZ["lld-solid-dbc"] = {
        title: "Design by Contract (Meyer) Locking Down LSP & SOLID",
        legend: [["lg-act", "being checked"], ["lg-done", "substitutable"], ["lg-out", "LSP break"]],
        build() {
            const N = {
                base: { x: 185, y: 34, w: 170, h: 46, label: "Base Contract" },
                good: { x: 24, y: 118, w: 205, h: 52, label: "Valid Subtype", sub: "Pre: any x | Post: out > 5" },
                bad: { x: 311, y: 118, w: 205, h: 52, label: "Broken Subtype", sub: "Pre: x > 100" },
            };
            const E = [{ a: "good", b: "base" }, { a: "bad", b: "base" }];
            const cap = (t) => [[270, 18, "base: pre x >= 0, post out > 0"], [270, 204, t]];
            return sceneFrames(540, 220, N, E, [
                [{ n: { base: "n-act", good: "n-ghost", bad: "n-ghost" }, caps: cap("callers only know the base contract") }, "A base class makes a promise. <b>Precondition</b> (the caller's duty): <code>x &gt;= 0</code>. <b>Postcondition</b> (the method's duty): the result is <code>&gt; 0</code>."],
                [{ n: { base: "n-act", good: "n-ghost", bad: "n-ghost" }, caps: cap("caller: run(5), expects out > 0") }, "A caller written against the base calls it with <code>x = 5</code>. That is legal input, so it may rely on a positive result."],
                [{ n: { good: "n-act", bad: "n-ghost" }, e: { "good>base": "e-act" }, caps: cap("check 1: precondition not stronger") }, "Now swap in a subtype. First check: it accepts <b>any</b> <code>x</code>. That is weaker than <code>x &gt;= 0</code>, so every old call is still accepted."],
                [{ n: { good: "n-done", bad: "n-ghost" }, e: { "good>base": "e-done" }, caps: cap("check 2: postcondition not weaker") }, "Second check: it promises <code>out &gt; 5</code>. That is stronger than <code>out &gt; 0</code>, so the caller gets at least what it expected."],
                [{ n: { base: "n-done", good: "n-done", bad: "n-ghost" }, e: { "good>base": "e-done" }, caps: cap("run(5) works, out > 5 > 0") }, "The same call <code>run(5)</code> works unchanged. The caller cannot tell it got a subtype: that is substitutability."],
                [{ n: { good: "n-done", bad: "n-act" }, e: { "bad>base": "e-act" }, caps: cap("another subtype demands x > 100") }, "A second subtype adds a rule of its own: it only works when <code>x &gt; 100</code>. The class compiles and the inheritance looks fine."],
                [{ n: { base: "n-act", good: "n-done", bad: "n-out" }, e: { "bad>base": "e-act" }, caps: cap("run(5) rejected by Broken Subtype") }, "The same legal call <code>run(5)</code> now fails. The <b>stronger precondition</b> broke a caller that did nothing wrong."],
                [{ n: { base: "n-idle", good: "n-done", bad: "n-out" }, e: { "bad>base": "e-act" }, caps: cap("caller forced to write isinstance checks") }, "The usual patch is <code>isinstance(x, BrokenSubtype)</code> inside callers. Each new subtype then means more edits, which also breaks Open/Closed."],
                [{ n: { base: "n-done", good: "n-done", bad: "n-out" }, e: { "good>base": "e-done" }, caps: cap("demand no more, deliver no less") }, "<b>Conclusion.</b> A subtype is safe only if it demands no more, delivers no less and keeps the base invariants."],
            ]);
        },
    };

    /* ---- 16. q-lsp-payment-segregation ---- */
    VIZ["q-lsp-payment-segregation"] = {
        title: "Payment Capabilities: Fat Base Class vs Segregated Protocols",
        legend: [["lg-act", "being called"], ["lg-done", "works"], ["lg-out", "breaks at run time"]],
        options: [
            { value: "seg", label: "Segregated Chargeable / Refundable" },
            { value: "fat", label: "Fat PaymentMethod Base" },
        ],
        build(opt = "seg") {
            if (opt === "fat") {
                const N = {
                    base: { x: 175, y: 34, w: 190, h: 44, label: "FatPaymentMethod" },
                    cc: { x: 40, y: 112, w: 170, h: 44, label: "CreditCard", sub: "both work" },
                    gc: { x: 330, y: 112, w: 170, h: 44, label: "GiftCard", sub: "cannot refund" },
                };
                const E = [{ a: "cc", b: "base" }, { a: "gc", b: "base" }];
                const cap = (t) => [[270, 18, "every subclass must offer charge() and refund()"], [270, 190, t]];
                return sceneFrames(540, 206, N, E, [
                    [{ n: { base: "n-act", cc: "n-ghost", gc: "n-ghost" }, caps: cap("one base class for every payment type") }, "<code>FatPaymentMethod</code> promises two things to every caller: <code>charge()</code> and <code>refund()</code>."],
                    [{ n: { cc: "n-done", gc: "n-ghost" }, e: { "cc>base": "e-done" }, caps: cap("CreditCard keeps both promises") }, "<code>CreditCard</code> implements both. Nothing wrong so far."],
                    [{ n: { cc: "n-done", gc: "n-act" }, e: { "gc>base": "e-act" }, caps: cap("GiftCard must still define refund()") }, "Product adds <code>GiftCard</code>, which cannot be refunded. The base class forces it to have a <code>refund()</code> anyway, so it raises."],
                    [{ n: { base: "n-act", cc: "n-act", gc: "n-ghost" }, e: { "cc>base": "e-act" }, caps: cap("charge(500) | cc_refunded:TX-1") }, "A loop treats both cards as <code>FatPaymentMethod</code>. First <code>CreditCard</code>: <code>cc_charged:500</code>, then <code>cc_refunded:TX-1</code>."],
                    [{ n: { base: "n-act", cc: "n-done", gc: "n-act" }, e: { "gc>base": "e-act" }, caps: cap("charge(500) -> gc_charged:500") }, "Next is <code>GiftCard</code>. <code>charge(500)</code> returns <code>gc_charged:500</code>, so the money is taken."],
                    [{ n: { base: "n-act", cc: "n-done", gc: "n-out" }, e: { "gc>base": "e-act" }, caps: cap("refund(TX-1) raises RuntimeError") }, "Then <code>refund(\"TX-1\")</code> raises <code>RuntimeError</code>. The type said refunds were fine, and the crash only shows while running."],
                    [{ n: { base: "n-out", cc: "n-done", gc: "n-out" }, caps: cap("callers need try/except or isinstance") }, "Every caller now has to wrap <code>refund()</code> in <code>try</code> or test the type. The base class promise can no longer be trusted."],
                    [{ n: { base: "n-out", cc: "n-done", gc: "n-out" }, caps: cap("ISP and LSP broken together") }, "<b>Conclusion.</b> A fat base class forces stubs that raise. That breaks Interface Segregation and Liskov at the same time."],
                ]);
            }
            const N = {
                ch: { x: 75, y: 16, w: 160, h: 44, label: "Chargeable", iface: true },
                rf: { x: 310, y: 16, w: 160, h: 44, label: "Refundable", iface: true },
                cc: { x: 70, y: 116, w: 170, h: 44, label: "CreditCardGateway" },
                gc: { x: 305, y: 116, w: 170, h: 44, label: "GiftCardGateway" },
            };
            const E = [{ a: "cc", b: "ch", dash: true }, { a: "cc", b: "rf", dash: true }, { a: "gc", b: "ch", dash: true }];
            const all = { "cc>ch": "e-done", "cc>rf": "e-done", "gc>ch": "e-done" };
            const cap = (t) => [[270, 192, t]];
            return sceneFrames(540, 208, N, E, [
                [{ n: { ch: "n-act", rf: "n-act", cc: "n-ghost", gc: "n-ghost" }, caps: cap("two small contracts instead of one big one") }, "Split the fat contract by what callers need: <code>Chargeable</code> for checkout and <code>Refundable</code> for the refund service."],
                [{ n: { ch: "n-done", rf: "n-done", cc: "n-act", gc: "n-ghost" }, e: { "cc>ch": "e-act", "cc>rf": "e-act" }, caps: cap("CreditCardGateway: charge + refund") }, "<code>CreditCardGateway</code> can do both, so it implements both contracts."],
                [{ n: { cc: "n-done", ch: "n-done", gc: "n-act" }, e: { "gc>ch": "e-act", "cc>ch": "e-done", "cc>rf": "e-done" }, caps: cap("GiftCardGateway: charge only") }, "<code>GiftCardGateway</code> implements only <code>Chargeable</code>. It has no <code>refund()</code> at all, so there is no stub that raises."],
                [{ n: { ch: "n-act", cc: "n-done", gc: "n-done" }, e: all, caps: cap("cc_charged:500 gc_charged:500") }, "Checkout asks for a <code>Chargeable</code>. Both gateways fit: <code>cc_charged:500</code> and <code>gc_charged:500</code>."],
                [{ n: { rf: "n-act", cc: "n-act", gc: "n-idle" }, e: { "cc>rf": "e-act" }, caps: cap("isinstance(cc, Refundable) -> True") }, "The refund service asks for a <code>Refundable</code>. <code>process_refund(cc, \"TX-1\")</code> returns <code>cc_refunded:TX-1</code>."],
                [{ n: { rf: "n-act", cc: "n-done", gc: "n-cmp" }, e: { "cc>rf": "e-done" }, caps: cap("isinstance(gc, Refundable) -> False") }, "<code>GiftCardGateway</code> is not a <code>Refundable</code>. The check says <code>False</code> before any money moves."],
                [{ n: { ch: "n-done", rf: "n-done", cc: "n-done", gc: "n-done" }, e: all, caps: cap("every class honors 100% of what it claims") }, "Each class now keeps every promise it makes. Adding <code>CashOnDelivery</code> means picking only the contracts it can really keep."],
                [{ n: { ch: "n-done", rf: "n-done", cc: "n-done", gc: "n-done" }, e: all, caps: cap("wrong use is rejected by the contract") }, "<b>Conclusion.</b> <code>process_refund(gateway: Refundable)</code> states what it needs, so a gift card does not qualify."],
            ]);
        },
    };

    /* ---- 17. lld-api-error-design ---- */
    VIZ["lld-api-error-design"] = {
        title: "API Error Strategy: Define Out of Existence vs Typed Result vs Fail-Fast",
        legend: [["lg-act", "routing"], ["lg-done", "clean contract"], ["lg-out", "fail-fast bug"]],
        build() {
            const N = {
                in: { x: 16, y: 76, w: 120, h: 46, label: "Unusual Case" },
                noop: { x: 195, y: 16, w: 150, h: 42, label: "Natural Meaning?", sub: "nothing to do" },
                res: { x: 195, y: 78, w: 150, h: 42, label: "Business Reject?", sub: "caller decides" },
                bug: { x: 195, y: 140, w: 150, h: 42, label: "Contract Bug?", sub: "caller is wrong" },
                out1: { x: 390, y: 16, w: 138, h: 42, label: "No Error" },
                out2: { x: 390, y: 78, w: 138, h: 42, label: "Typed Result" },
                out3: { x: 390, y: 140, w: 138, h: 42, label: "Fail-Fast Raise" },
            };
            const E = [
                { a: "in", b: "noop" }, { a: "in", b: "res" }, { a: "in", b: "bug" },
                { a: "noop", b: "out1" }, { a: "res", b: "out2" }, { a: "bug", b: "out3" },
            ];
            const cap = (t) => [[272, 214, t]];
            return sceneFrames(545, 230, N, E, [
                [{ n: { in: "n-act" }, caps: cap("ask three questions, in this order") }, "Every unusual case goes through three questions. The first one that says yes decides how the API reports it."],
                [{ n: { in: "n-act", noop: "n-act" }, e: { "in>noop": "e-act" }, caps: cap('remove_tag("i1", "nonexistent")') }, "Case 1: remove a tag that is not there. Question 1: does it have a clean natural meaning? Yes, the tag is absent already."],
                [{ n: { noop: "n-done", out1: "n-done" }, e: { "noop>out1": "e-done" }, caps: cap("returns normally, no exception") }, "So <code>remove_tag</code> just returns. The error is <b>defined out of existence</b> and callers need no <code>try</code>."],
                [{ n: { in: "n-act", noop: "n-act", out1: "n-done" }, e: { "in>noop": "e-act", "noop>out1": "e-done" }, caps: cap('list_tags("unknown") -> []') }, "Case 2: list tags of an unknown item. Return an empty list, never <code>None</code>, so the caller's loop just runs zero times."],
                [{ n: { in: "n-act", noop: "n-cmp", res: "n-act" }, e: { "in>res": "e-act" }, caps: cap('add_tag("i1", "   ")') }, "Case 3: add a blank tag. There is no sensible meaning, so question 1 says no. But a user can type this: it is an expected rejection."],
                [{ n: { res: "n-done", out2: "n-done" }, e: { "res>out2": "e-done" }, caps: cap('Result(ok=False, error="EMPTY_TAG")') }, "Return a typed <code>Result</code> with a code the caller can branch on: <code>ok=False</code>, <code>EMPTY_TAG</code>."],
                [{ n: { in: "n-act", noop: "n-cmp", res: "n-cmp", bug: "n-out" }, e: { "in>bug": "e-act" }, caps: cap("amount_cents = -10") }, "Case 4: a transfer of <code>-10</code> cents. No natural meaning, and no correct program sends it. It is a bug in the calling code."],
                [{ n: { bug: "n-out", out3: "n-out" }, e: { "bug>out3": "e-act" }, caps: cap("raise ValueError at the boundary") }, "Fail at once with <code>ValueError</code>. A polite return value could be ignored, and the bad number would spread into balances."],
                [{ n: { in: "n-done", noop: "n-done", res: "n-done", bug: "n-out", out1: "n-done", out2: "n-done", out3: "n-done" }, e: { "noop>out1": "e-done", "res>out2": "e-done", "bug>out3": "e-done" }, caps: cap("no-op | Result | raise") }, "<b>Conclusion.</b> Remove the error when you can, return expected rejections as data, and raise loudly for bugs."],
            ]);
        },
    };

    /* ---- 18. q-api-transfer-redesign ---- */
    VIZ["q-api-transfer-redesign"] = {
        title: "Transfer API: Positional Primitives vs Named Contract & Result",
        legend: [["lg-act", "this call"], ["lg-done", "clear outcome"], ["lg-out", "ambiguous / bug"]],
        options: [
            { value: "clean", label: "Named TransferRequest + Result" },
            { value: "legacy", label: "Positional transfer(a, b, amt, flag)" },
        ],
        build(opt = "clean") {
            const bal = (a, b, ca = "", cb = "") => ["balances", [[`alice = ${a}`, ca], [`bob = ${b}`, cb]]];
            if (opt === "legacy") {
                return rowFrames([
                    [[bal(100, 50), ["signature", ["transfer(a, b, amt, flag=False)"]]], "The legacy call takes four bare values. Two are strings of the same type, and one is a boolean with no name."],
                    [[bal(100, 50), ["call 1", [['transfer("alice", "bob", 200, False)', "is-act"]]]], "A reader has to open the function to learn what <code>False</code> means. Here it means overdraft is <b>not</b> allowed."],
                    [[bal(100, 50), ["call 1", ['transfer("alice", "bob", 200, False)']], ["returns", [["None", "is-out"]]]], "Alice has <code>100</code> and wants to send <code>200</code>. The function returns <code>None</code>."],
                    [[bal(100, 50), ["call 2", [['transfer("alice", "bob", -10, False)', "is-act"]]], ["returns", [["None", "is-out"]]]], "A negative amount is a programming bug, yet it also returns <code>None</code>. The caller cannot tell the two failures apart."],
                    [[bal(-100, 250, "is-out", "is-act"), ["call 3", [['transfer("alice", "bob", 200, True)', "is-act"]]], ["returns", [["-100", "is-cmp"]]]], "Someone thinks <code>True</code> means a dry run. It really allows overdraft: the money moves and Alice drops to <code>-100</code>."],
                    [[bal(-60, 210, "is-out", "is-out"), ["call 4", [['transfer("bob", "alice", 40)', "is-out"]]], ["meant", ["alice pays bob 40"]]], "Next, the two names are typed in the wrong order. Bob pays Alice <code>40</code> instead. Both are strings, so nothing complains."],
                    [[["mistakes", [["unclear flag", "is-out"], ["two Nones", "is-out"], ["swapped names", "is-out"]]], ["errors raised", [["0", "is-cmp"]]]], "None of these mistakes raised anything. They surface later, as wrong balances."],
                    [[["verdict", [["easy to misuse", "is-out"]]]], "<b>Conclusion.</b> Same-typed positional arguments, bare booleans and a silent <code>None</code> make wrong calls look right."],
                ]);
            }
            return rowFrames([
                [[bal(100, 50), ["contract", ["TransferRequest(from_account, to_account, amount_cents, allow_overdraft=False)"]]], "The new API takes one request object with named fields and returns a <code>TransferResult</code>."],
                [[bal(100, 50), ["request 1", ["from=alice", "to=bob", ["cents=200", "is-act"]]]], "The call site now reads like a sentence. A swapped sender is visible, because each value carries its name."],
                [[bal(100, 50), ["check 1", [["200 <= 0 ? no", "is-done"]]], ["check 2", [["alice == bob ? no", "is-done"]]], ["check 3", [["100 < 200 ? yes", "is-cmp"]]]], "Guards run first: the amount is positive and it is not a self-transfer. Then the balance check fails, as <code>100 &lt; 200</code>."],
                [[bal(100, 50), ["result 1", [["ok=False", "is-cmp"], ["INSUFFICIENT_FUNDS", "is-cmp"], ["balance=100", ""]]]], "A normal business rejection comes back as data. The caller can show the message, and no balance changed."],
                [[bal(100, 50), ["request 2", ["from=alice", "to=bob", ["cents=40", "is-act"]]], ["check 3", [["100 < 40 ? no", "is-done"]]]], "A second request for <code>40</code> passes all three checks."],
                [[bal(60, 90, "is-done", "is-done"), ["result 2", [["ok=True", "is-done"], ["new_sender_balance=60", "is-done"]]]], "Both balances update together: Alice <code>100 -&gt; 60</code> and Bob <code>50 -&gt; 90</code>."],
                [[bal(60, 90), ["request 3", ["from=alice", "to=alice", ["cents=5", "is-act"]]], ["result 3", [["ok=True, balance=60 (no-op)", "is-done"]]]], "A transfer to yourself has a natural meaning: nothing changes. The error is defined out of existence."],
                [[bal(60, 90), ["request 4", [["cents=-10", "is-act"]]], ["raises", [["ValueError: amount_cents must be positive", "is-out"]]]], "A negative amount is a bug in the caller, so it raises immediately and loudly."],
                [[["rejection", [["Result", "is-done"]]], ["bug", [["raise", "is-done"]]], ["harmless edge", [["no-op", "is-done"]]]], "<b>Conclusion.</b> Named fields stop wrong calls, and each kind of failure gets its own clear outcome."],
            ]);
        },
    };

    /* ---- 19. lld-hexagonal-core-shell ---- */
    VIZ["lld-hexagonal-core-shell"] = {
        title: "Hexagonal Architecture + Functional Core, Imperative Shell",
        legend: [["lg-act", "working now"], ["lg-done", "pure core done"]],
        build() {
            const N = {
                http: { x: 16, y: 74, w: 105, h: 46, label: "HTTP / CLI", sub: "driving side" },
                shell: { x: 162, y: 74, w: 130, h: 46, label: "App Service", sub: "imperative shell" },
                core: { x: 350, y: 20, w: 170, h: 48, label: "Functional Core", sub: "pure rules, no I/O" },
                port: { x: 350, y: 128, w: 170, h: 48, label: "Repo / Gateway", iface: true, sub: "driven ports" },
            };
            const E = [
                { a: "http", b: "shell" },
                { a: "shell", b: "core" },
                { a: "shell", b: "port" },
            ];
            const cap = (t) => [[268, 208, t]];
            return sceneFrames(536, 224, N, E, [
                [{ caps: cap("example: refund order O1") }, "Three parts: adapters at the edge, a <b>shell</b> that does the I/O, and a <b>core</b> that only makes decisions."],
                [{ n: { http: "n-act", shell: "n-act" }, e: { "http>shell": "e-act" }, caps: cap('request_refund("O1")') }, "A driving adapter turns the HTTP or CLI input into a plain call: <code>request_refund(\"O1\")</code>. The core never sees the request object."],
                [{ n: { shell: "n-act", port: "n-act" }, e: { "shell>port": "e-act" }, caps: cap("paid=4000, purchased_hr=10, refunded=0") }, "The shell loads the order through the repository port: paid <code>4000</code> cents, bought at hour <code>10</code>, not refunded."],
                [{ n: { shell: "n-act", port: "n-act" }, e: { "shell>port": "e-act" }, caps: cap("clock() = 40, age = 30 hours") }, "Even the time comes through a port. The clock says hour <code>40</code>, so the order is <code>30</code> hours old."],
                [{ n: { shell: "n-act", core: "n-act" }, e: { "shell>core": "e-act" }, caps: cap("evaluate_refund(4000, 0, 30)") }, "The shell hands the core three plain numbers: <code>evaluate_refund(4000, 0, 30)</code>."],
                [{ n: { core: "n-done" }, e: { "shell>core": "e-done" }, caps: cap("approved, 2000, PARTIAL_72H_WINDOW") }, "The core applies the rules. <code>30</code> hours is past <code>24</code> but within <code>72</code>, so it returns half: <code>2000</code>. It changed nothing."],
                [{ n: { shell: "n-act", core: "n-done", port: "n-act" }, e: { "shell>port": "e-act" }, caps: cap('gateway.refund("O1", 2000)') }, "Only now does the shell act on the decision: it calls the payment gateway port to send <code>2000</code> cents back."],
                [{ n: { shell: "n-act", core: "n-done", port: "n-act" }, e: { "shell>port": "e-act" }, caps: cap("repo.save: refunded = 2000") }, "Then it saves the order with <code>refunded = 2000</code> and returns the decision to the adapter."],
                [{ n: { http: "n-act", shell: "n-act", core: "n-done", port: "n-idle" }, e: { "shell>core": "e-done" }, caps: cap("second call: ALREADY_REFUNDED, no gateway call") }, "A second request loads <code>refunded = 2000</code>. The core says <code>ALREADY_REFUNDED</code>, so no money moves twice."],
                [{ n: { http: "n-done", shell: "n-done", core: "n-done", port: "n-done" }, e: { "shell>port": "e-done", "shell>core": "e-done", "http>shell": "e-done" }, caps: cap("tests: InMemoryRepo, FakeGateway, fixed clock") }, "<b>Conclusion.</b> Dependencies point inward, so fakes or a new database replace only the outer parts and the rules stay untouched."],
            ]);
        },
    };

    /* ---- 20. q-hexagonal-library-repo ---- */
    VIZ["q-hexagonal-library-repo"] = {
        title: "Library Service: Embedded Dicts vs Driven BookRepository Port",
        legend: [["lg-act", "working now"], ["lg-done", "clean boundary"], ["lg-out", "tangled / broken"]],
        options: [
            { value: "hex", label: "Domain + BookRepository Port" },
            { value: "coupled", label: "Coupled Service Maps" },
        ],
        build(opt = "hex") {
            if (opt === "coupled") {
                const state = (b, a, cb = "", ca = "") => [["books", [[b, cb]]], ["by_author", [[a, ca]]]];
                return rowFrames([
                    [[["CoupledLibrary", ["books{}", "by_author{}", "borrow()"]]], "One class holds two dictionaries and the lending rule."],
                    [[...state("111: DDIA, borrowed=False", "Kleppmann: [111]", "is-act", "is-act")], "<code>add_book(\"111\", \"DDIA\", \"Kleppmann\")</code> writes both maps by hand."],
                    [[...state("111: borrowed=True", "Kleppmann: [111]", "is-act"), ["borrow(111)", [["True", "is-done"]]]], "<code>borrow(\"111\")</code> checks the flag, flips it and returns <code>True</code>. A second call returns <code>False</code>."],
                    [[...state("111 removed", "Kleppmann: [111]", "is-done", "is-out"), ["new method", ["remove_book(111)"]]], "Someone adds <code>remove_book</code> and deletes from <code>books</code>, but forgets the second map."],
                    [[...state("(no 111)", "Kleppmann: [111]", "", "is-out"), ["author search", [["finds 111, a book that is gone", "is-out"]]]], "An author search still returns <code>111</code>. Looking it up in <code>books</code> then fails."],
                    [[["move to SQL", [["add_book", "is-out"], ["borrow", "is-out"], ["every method", "is-out"]]]], "Moving to a database means rewriting every method, because each one touches the dictionaries directly."],
                    [[["test borrow rule", [["needs the whole storage layout", "is-cmp"]]]], "Even testing the one rule, no double borrow, needs the internal dictionaries set up first."],
                    [[["verdict", [["storage and rules tangled", "is-out"]]]], "<b>Conclusion.</b> Indexes kept inside business methods must be updated everywhere, and one missed spot corrupts the data."],
                ]);
            }
            const N = {
                svc: { x: 18, y: 72, w: 135, h: 46, label: "LendingService" },
                book: { x: 205, y: 20, w: 135, h: 46, label: "Book (Domain)", sub: "checkout() guard" },
                repo: { x: 205, y: 122, w: 145, h: 46, label: "BookRepository", iface: true },
                mem: { x: 398, y: 122, w: 130, h: 46, label: "InMemoryRepo", sub: "owns 2 indexes" },
            };
            const E = [{ a: "svc", b: "book" }, { a: "svc", b: "repo" }, { a: "mem", b: "repo", dash: true }];
            const cap = (t) => [[272, 204, t]];
            return sceneFrames(545, 220, N, E, [
                [{ caps: cap("three jobs, three owners") }, "The rule lives in <code>Book</code>, the steps in <code>LendingService</code>, and the storage behind the <code>BookRepository</code> port."],
                [{ n: { repo: "n-cmp", mem: "n-act" }, e: { "mem>repo": "e-act" }, caps: cap('save(Book("111", "DDIA", "Kleppmann"))') }, "Saving a book updates <code>_by_isbn</code> and <code>_by_author</code> together, inside one method of the adapter."],
                [{ n: { svc: "n-act" }, caps: cap('checkout_book("111")') }, "A caller asks the service to check out ISBN <code>111</code>. The service holds no dictionaries."],
                [{ n: { svc: "n-act", repo: "n-act", mem: "n-act" }, e: { "svc>repo": "e-act", "mem>repo": "e-act" }, caps: cap('repo.get("111") -> Book') }, "It asks the port for the book. It only knows the interface, not that a dictionary answers."],
                [{ n: { svc: "n-act", book: "n-act" }, e: { "svc>book": "e-act" }, caps: cap("book.checkout(): borrowed False -> True") }, "The service calls <code>book.checkout()</code>. The book itself enforces the rule and marks itself borrowed."],
                [{ n: { svc: "n-act", repo: "n-act", mem: "n-done" }, e: { "svc>repo": "e-act", "mem>repo": "e-done" }, caps: cap('repo.save(book), returns "DDIA"') }, "The changed book goes back through the port, and the service returns the title <code>DDIA</code>."],
                [{ n: { svc: "n-act", book: "n-out" }, e: { "svc>book": "e-act" }, caps: cap("ValueError: Book 111 already borrowed") }, "A second checkout of <code>111</code> reaches the same guard, which raises. The service needs no check of its own."],
                [{ n: { repo: "n-done", mem: "n-cmp", svc: "n-done", book: "n-done" }, e: { "mem>repo": "e-act" }, caps: cap("PostgresRepo can replace InMemoryRepo") }, "To move to Postgres, write one new class that implements <code>save</code>, <code>get</code> and <code>find_by_author</code>."],
                [{ n: { svc: "n-done", book: "n-done", repo: "n-done", mem: "n-done" }, e: { "svc>book": "e-done", "svc>repo": "e-done", "mem>repo": "e-done" }, caps: cap("0 lines change in Book or LendingService") }, "<b>Conclusion.</b> A port owned by the domain keeps indexes in one place and lets storage change without touching the rules."],
            ]);
        },
    };

    /* ---- 21. lld-pattern-selection ---- */
    VIZ["lld-pattern-selection"] = {
        title: "Pragmatic Pattern Selection: Match Pattern to Real Variation",
        legend: [["lg-act", "what varies"], ["lg-done", "chosen answer"]],
        build() {
            const q = (what, pick, extra = []) => [["what varies?", [[what, "is-act"]]], ["pick", [[pick, "is-done"]]], ...extra];
            return rowFrames([
                [[["ask", [["What changes independently here?", "is-act"]]]], "Start every design choice with one question, not with a pattern name."],
                [q("nothing yet", "plain function or class", [["code", ["standard_fee(3) = 1500"]]]), "One pricing rule and no second one in sight. Write a plain function: <code>standard_fee(3)</code> gives <code>1500</code> (YAGNI)."],
                [q("the algorithm / policy", "Strategy", [["code", ["standard_fee(4) = 2000", "weekend_fee(4) = 1200"]]]), "A second rule arrives: a weekend rate. Now the algorithm varies, so pass the rule in as a <b>Strategy</b> (a function is enough)."],
                [q("optional extras around a call", "Decorator", [["code", ["with_daily_cap(standard_fee, 2000)", "fee(6) = 2000"]]]), "A daily cap should apply on top of any rule. Wrap it: a <b>Decorator</b> turns <code>3000</code> for 6 hours into <code>2000</code>."],
                [q("behaviour by lifecycle phase", "State", [["example", ["IDLE", "ACCEPTING_MONEY", "DISPENSING"]]]), "A vending machine reacts differently to the same button in each phase. Make the phases explicit with <b>State</b>."],
                [q("which concrete type to build", "Factory / Registry", [["example", ['kind = "CAR"', 'kind = "TRUCK"']]]), "The type depends on input read while running. Put that choice in one <b>Factory</b> or registry, so callers do not repeat <code>if</code> ladders."],
                [q("who reacts to an event", "Observer", [["example", ["email", "analytics", "kitchen"]]]), "An order is confirmed and several parts want to know. An <b>Observer</b> lets the core publish without naming them."],
                [q("actions to queue or undo", "Command", [["example", ["Move(X, 0, 0)", "undo()"]]]), "Moves must be replayed or undone. Turn each action into an object: a <b>Command</b> on a history list."],
                [[["no variation", [["plain code", "is-done"]]], ["real variation", [["one matching pattern", "is-done"]]]], "<b>Conclusion.</b> Name the thing that varies first. A pattern is worth its extra layer only when that variation is real."],
            ]);
        },
    };

    /* ---- 22. q-strategy-registry ---- */
    VIZ["q-strategy-registry"] = {
        title: "Channel Dispatch: if/elif Ladder vs Strategy Registry",
        legend: [["lg-act", "running now"], ["lg-done", "works, untouched"], ["lg-out", "edit inside core"]],
        options: [
            { value: "reg", label: "Strategy Registry (OCP)" },
            { value: "if", label: "Hardcoded if/elif Ladder" },
        ],
        build(opt = "reg") {
            if (opt === "if") {
                const base = [
                    "def send_legacy(channel, to, msg):",
                    '    if channel == "email":',
                    '        return f"EMAIL({to}): <p>{msg}</p>"',
                    '    elif channel == "sms":',
                    '        return f"SMS({to}): {msg[:16]}"',
                    '    elif channel == "slack":',
                    '        return f"SLACK(#{to}): *{msg}*"',
                    '    raise ValueError(f"Unknown channel: {channel}")',
                ];
                const added = [...base.slice(0, 7), '    elif channel == "push":', '        return f"PUSH({to}): {msg}"', base[7]];
                const f = (lines, marks, rows, note) => ({ stage: stackHTML(codeHTML(lines, marks), rowsHTML(rows)), note });
                return [
                    f(base, {}, [["channels", ["email", "sms", "slack"]]], "One function knows how every channel formats its message."),
                    f(base, { 1: "is-act" }, [["call", ['send_legacy("sms", "555", ...)']], ["test", [['"sms" == "email" ? no', "is-cmp"]]]], "A send of <code>\"Your order shipped today\"</code> by SMS first tests the email branch and skips it."),
                    f(base, { 3: "is-act", 4: "is-act" }, [["returns", [["SMS(555): Your order shipp", "is-done"]]]], "The SMS branch matches and cuts the text to <code>16</code> characters."),
                    f(base, { 7: "is-out" }, [["call", ['send_legacy("push", ...)']], ["raises", [["Unknown channel: push", "is-out"]]]], "Product wants push notifications. Today that call falls through every branch and raises."),
                    f(added, { 7: "is-out", 8: "is-out" }, [["edit", [["inside send_legacy", "is-out"]]]], "The only way to add push is to open the core function and add another <code>elif</code>."),
                    f(added, { 1: "is-cmp", 3: "is-cmp", 5: "is-cmp", 7: "is-cmp" }, [["re-test", [["4 branches", "is-cmp"]]]], "The shared function changed, so all <code>4</code> branches need testing again, not just the new one."),
                    f(added, { 0: "is-out" }, [["team A", ["adds push"]], ["team B", ["changes slack"]], ["result", [["same function, merge conflict", "is-out"]]]], "Unrelated channel work now collides in one place, and the ladder grows with every channel."),
                    f(added, {}, [["verdict", [["closed to extension", "is-out"]]]], "<b>Conclusion.</b> A type-tag <code>if/elif</code> ladder makes every new case an edit to working code."),
                ];
            }
            const reg = (names, hot = "", cls = "is-act") => ["registry", names.map((n) => [`${n} -> fn`, n === hot ? cls : ""])];
            return rowFrames([
                [[["registry", [["empty", "is-ghost"]]], ["dispatcher", ["register(name, fn)", "send(channel, to, msg)"]]], "The dispatcher starts with an empty dictionary and knows no channel at all."],
                [[reg(["email", "sms"], "email"), ["call", [['register("email", fn)', "is-act"]]]], "Start-up registers one formatting function per channel. First <code>email</code>."],
                [[reg(["email", "sms"], "sms"), ["call", [['register("sms", fn)', "is-act"]]]], "Then <code>sms</code>. Each function holds only its own formatting rule."],
                [[reg(["email", "sms"], "sms"), ["call", [['send("sms", "555", "Your order shipped today")', "is-act"]]], ["lookup", [['channels["sms"] found', "is-done"]]]], "<code>send</code> looks the name up in <code>O(1)</code>. No chain of comparisons."],
                [[reg(["email", "sms"], "sms", "is-done"), ["output", [["SMS(555): Your order shipp", "is-done"]]]], "The SMS function runs and cuts the message to <code>16</code> characters."],
                [[reg(["email", "sms"]), ["call", [['send("push", "dev-1", ...)', "is-act"]]], ["raises", [["Unsupported channel: push", "is-out"]]]], "An unregistered name fails clearly at the dispatcher, before any formatting."],
                [[reg(["email", "sms", "push"], "push"), ["call", [['register("push", fn)', "is-act"]]], ["dispatcher edits", [["0", "is-done"]]]], "Adding push is one new function and one <code>register</code> line. The dispatcher code stays as it was."],
                [[reg(["email", "sms", "push"], "push", "is-done"), ["output", [["PUSH(dev-1): Arriving now", "is-done"]]]], "<code>send(\"push\", \"dev-1\", \"Arriving now\")</code> works at once, and email and SMS need no re-test."],
                [[["new channel", [["new function + register", "is-done"]]], ["core", [["closed for modification", "is-done"]]]], "<b>Conclusion.</b> A registry of strategies turns a growing ladder into one lookup that you extend by adding, not editing."],
            ]);
        },
    };

    /* ---- 23. lld-vending-fsm ---- */
    VIZ["lld-vending-fsm"] = {
        title: "Vending Machine Finite State Machine & Atomic Change Guard",
        legend: [["lg-act", "current state"], ["lg-done", "committed"], ["lg-out", "rejected / refunded"]],
        build() {
            const N = {
                idle: { x: 24, y: 72, w: 120, h: 48, label: "IDLE" },
                pay: { x: 205, y: 72, w: 145, h: 48, label: "ACCEPTING_MONEY" },
                chk: { x: 405, y: 24, w: 125, h: 44, label: "Exact Change?" },
                disp: { x: 405, y: 122, w: 125, h: 44, label: "DISPENSE + RESET" },
            };
            const E = [
                { a: "idle", b: "pay", label: "select(A1)" },
                { a: "pay", b: "chk", label: "dispense()" },
                { a: "chk", b: "disp", label: "OK" },
                { a: "pay", b: "idle", label: "cancel()", off: 26 },
            ];
            const cap = (t) => [[274, 204, t]];
            return sceneFrames(548, 220, N, E, [
                [{ n: { idle: "n-act" }, caps: cap("A1: price 65, stock 2, paid 0") }, "The machine rests in <code>IDLE</code>. Item <code>A1</code> costs <code>65</code> and there are <code>2</code> in stock."],
                [{ n: { idle: "n-out" }, caps: cap("insert_coin(50) in IDLE: rejected") }, "A coin before a selection is an illegal call in this state, so it is rejected and nothing changes."],
                [{ n: { pay: "n-act" }, e: { "idle>pay": "e-act" }, caps: cap("select_item(A1): stock 2 > 0") }, "<code>select_item(\"A1\")</code> checks the stock and moves to <code>ACCEPTING_MONEY</code>."],
                [{ n: { pay: "n-act" }, caps: cap("insert_coin(50): paid 50") }, "<code>insert_coin(50)</code> adds to the inserted coins. The state stays the same."],
                [{ n: { pay: "n-out" }, caps: cap("dispense(): need 15 more") }, "An early <code>dispense()</code> is refused because <code>50 &lt; 65</code>. The buyer can still add coins or cancel."],
                [{ n: { pay: "n-act" }, caps: cap("insert_coin(25): paid 75") }, "One more coin makes <code>75</code>, enough to cover the price."],
                [{ n: { chk: "n-act" }, e: { "pay>chk": "e-act" }, caps: cap("change due = 75 - 65 = 10") }, "<code>dispense()</code> first tries to build <code>10</code> cents of change on a <b>copy</b> of the coin bank. Nothing real has changed yet."],
                [{ n: { disp: "n-done", chk: "n-done", idle: "n-done" }, e: { "chk>disp": "e-done" }, caps: cap("stock 2 -> 1, change [10], back to IDLE") }, "Change exists, so everything commits together: stock drops to <code>1</code>, the buyer gets <code>10</code> and the machine resets."],
                [{ n: { chk: "n-out", idle: "n-act" }, e: { "pay>idle": "e-act" }, elabel: { "pay>idle": "refund" }, caps: cap("next buyer pays 100: cannot make 35") }, "The next buyer pays <code>100</code>. <code>35</code> cents of change is impossible, so the exact coins go back, stock stays <code>1</code> and the state is <code>IDLE</code>."],
                [{ n: { idle: "n-done", pay: "n-done", chk: "n-done", disp: "n-done" }, caps: cap("check everything first, then change anything") }, "<b>Conclusion.</b> Explicit states block illegal calls, and checking change before committing keeps money and stock in step."],
            ]);
        },
    };

    /* ---- 24. q-vending-machine-flow ---- */
    VIZ["q-vending-machine-flow"] = {
        title: "Vending Purchase: Exact Change Success vs Atomic Rollback",
        legend: [["lg-act", "changing now"], ["lg-done", "committed"], ["lg-out", "failure"]],
        options: [
            { value: "atomic", label: "State Pattern + Atomic CoinBank" },
            { value: "simple", label: "Simple Integer Balance (No Coins)" },
        ],
        build(opt = "atomic") {
            if (opt === "simple") {
                const m = (qty, bal, cq = "", cb = "") => ["machine", [[`A1 price=65, qty=${qty}`, cq], [`balance=${bal}`, cb]]];
                return rowFrames([
                    [[m(2, 0), ["tracks", ["a number only", "no coins"]]], "The baseline keeps one number for money. It has no idea which coins are inside."],
                    [[m(2, 0), ["call", [['select("A1") -> True', "is-act"]]]], "The buyer selects <code>A1</code>. Stock is <code>2</code>."],
                    [[m(2, 75, "", "is-act"), ["inserted", ["50", "25"]]], "Coins of <code>50</code> and <code>25</code> become <code>balance = 75</code>. The values of the coins are forgotten."],
                    [[m(1, 0, "is-done", "is-done"), ["returns", [["(65, 10)", "is-done"]]]], "<code>dispense()</code> subtracts one item and reports <code>10</code> change. It never asks whether a <code>10</code> coin exists."],
                    [[m(1, 100, "", "is-act"), ["inserted", ["100"]], ["real coin box", ["100 x1", "50 x1", "25 x2", "10 x0"]]], "The next buyer inserts <code>100</code>. In the real box, the only <code>10</code> left with purchase 1."],
                    [[m(0, 0, "is-out"), ["returns", [["(65, 35)", "is-out"]]]], "The code still sells the item and promises <code>35</code>. Stock is now <code>0</code> and the balance is cleared."],
                    [[["box can pay", [["25", "is-cmp"]]], ["buyer is owed", [["35", "is-out"]]], ["short by", [["10", "is-out"]]]], "The hardware cannot build <code>35</code> from these coins, and the program no longer remembers the sale to undo it."],
                    [[["verdict", [["buyer short-changed", "is-out"]]]], "<b>Conclusion.</b> A plain balance cannot guarantee change. The machine must track real coins and check before it commits."],
                ]);
            }
            const bank = (coins, cls = "") => ["coin bank", coins.map((c) => [c, cls])];
            const m = (state, qty, cs = "", cq = "") => ["machine", [[state, cs], [`Cola qty=${qty}`, cq]]];
            return rowFrames([
                [[m("IDLE", 2), bank(["25 x1", "10 x1"]), ["inserted", [["none", "is-ghost"]]]], "Start: Cola costs <code>65</code>, stock is <code>2</code>, and the bank holds one <code>25</code> and one <code>10</code>."],
                [[m("ACCEPTING_MONEY", 2, "is-act"), bank(["25 x1", "10 x1"]), ["inserted", [["50", "is-act"], ["25", "is-act"]]]], "After <code>select_item(\"A1\")</code> the buyer inserts <code>50</code> and <code>25</code>. They are held apart from the bank."],
                [[m("ACCEPTING_MONEY", 2), ["trial copy", [["50 x1", "is-act"], ["25 x2", "is-act"], ["10 x1", "is-act"]]], ["change due", [["75 - 65 = 10", "is-cmp"]]]], "<code>dispense()</code> builds a <b>trial</b> copy: bank plus inserted coins. It needs <code>10</code> cents."],
                [[m("IDLE", 1, "is-done", "is-done"), bank(["50 x1", "25 x2", "10 x0"], "is-done"), ["returns", [["('Cola', [10], 'OK')", "is-done"]]]], "The <code>10</code> coin covers it. The trial becomes the real bank, stock drops to <code>1</code> and the machine resets."],
                [[m("ACCEPTING_MONEY", 1, "is-act"), bank(["50 x1", "25 x2", "10 x0"]), ["inserted", [["100", "is-act"]]]], "Purchase 2: the buyer pays with one <code>100</code> coin."],
                [[m("ACCEPTING_MONEY", 1), ["trial copy", [["100 x1", "is-act"], ["50 x1", "is-act"], ["25 x2", "is-act"], ["10 x0", "is-cmp"]]], ["change due", [["35", "is-cmp"]]]], "Change due is <code>35</code>. The trial skips <code>100</code> and <code>50</code>, which are both too big."],
                [[m("ACCEPTING_MONEY", 1), ["plan", [["25", "is-cmp"]]], ["remaining", [["10, and no 10s left", "is-out"]]]], "It takes one <code>25</code>, leaving <code>10</code>. A second <code>25</code> is too big and there is no <code>10</code>, so it returns <code>None</code>."],
                [[m("IDLE", 1, "is-done", "is-done"), bank(["50 x1", "25 x2", "10 x0"], "is-done"), ["returns", [["(None, [100], 'NO_EXACT_CHANGE')", "is-out"]]]], "Only the copy was touched. Stock and bank are unchanged and the buyer gets the <code>100</code> back."],
                [[["success", [["commit stock + coins", "is-done"]]], ["failure", [["change nothing, refund", "is-done"]]]], "<b>Conclusion.</b> Try on a copy, then commit all or nothing. Money and stock can never drift apart."],
            ]);
        },
    };

    /* ---- 25. lld-parking-lot-alloc ---- */
    VIZ["lld-parking-lot-alloc"] = {
        title: "Parking Lot Smallest-Fit Indexed Free Pools",
        legend: [["lg-act", "being taken / freed"], ["lg-cmp", "pool checked"], ["lg-out", "no spot"]],
        build() {
            const f = (s, m, l, rows, note) => ({
                stage: stackHTML(panesHTML([{ title: "SMALL heap", items: s, empty: "empty" }, { title: "MEDIUM heap", items: m, empty: "empty" }, { title: "LARGE heap", items: l, empty: "empty" }]), rowsHTML(rows)),
                note,
            });
            const hot = (t, cls = "is-act") => ({ text: t, cls });
            return [
                f(["F1-S1"], ["F1-M1"], ["F1-L1"], [["parked", [["none", "is-ghost"]]]], "Free spots are kept in one min-heap per size, so no arrival has to scan the whole lot."),
                f(["F1-S1"], [hot("F1-M1", "is-cmp")], ["F1-L1"], [["arrives", [["CAR #1", "is-act"]]], ["may use", ["MEDIUM", "LARGE"]]], "<code>CAR #1</code> arrives. A car fits <code>MEDIUM</code> or <code>LARGE</code>, tried in that order."),
                f(["F1-S1"], [], ["F1-L1"], [["parked", [["CAR #1 in F1-M1", "is-done"]]]], "Pop the top of the <code>MEDIUM</code> heap: <code>F1-M1</code>, in <code>O(log S)</code>. The large spot stays free."),
                f(["F1-S1"], [], [hot("F1-L1", "is-cmp")], [["arrives", [["CAR #2", "is-act"]]], ["MEDIUM", [["empty, try next", "is-cmp"]]]], "<code>CAR #2</code> finds <code>MEDIUM</code> empty and moves on to <code>LARGE</code>."),
                f(["F1-S1"], [], [], [["parked", ["CAR #1 in F1-M1", ["CAR #2 in F1-L1", "is-done"]]]], "It takes <code>F1-L1</code>. Using a bigger spot is allowed when nothing smaller is free."),
                f(["F1-S1"], [], [], [["arrives", [["TRUCK", "is-act"]]], ["result", [["None: LARGE is empty", "is-out"]]]], "A <code>TRUCK</code> fits only <code>LARGE</code>. That heap is empty, so it is turned away even though <code>F1-S1</code> is free."),
                f([hot("F1-S1", "is-cmp")], [], [], [["arrives", [["BIKE", "is-act"]]], ["may use", ["SMALL", "MEDIUM", "LARGE"]]], "A <code>BIKE</code> tries <code>SMALL</code> first, so it never takes a bigger spot while a small one is free."),
                f([], [], [], [["parked", ["CAR #1 in F1-M1", "CAR #2 in F1-L1", ["BIKE in F1-S1", "is-done"]]]], "The bike takes <code>F1-S1</code>. Every heap is now empty: the lot is full, and checking that took no scan."),
                f([], [hot("F1-M1")], [], [["leaves", [["CAR #1", "is-act"]]], ["ticket", ["closed, spot pushed back"]]], "<code>CAR #1</code> leaves. Closing its ticket pushes <code>F1-M1</code> back onto the <code>MEDIUM</code> heap."),
                f([], ["F1-M1"], [], [["smallest fit", [["keeps LARGE for trucks", "is-done"]]], ["cost", [["O(log S)", "is-done"]]]], "<b>Conclusion.</b> One free heap per size gives fast allocation, and trying the smallest size first protects scarce large spots."),
            ];
        },
    };

    /* ---- 26. q-parking-lot-smallest-fit ---- */
    VIZ["q-parking-lot-smallest-fit"] = {
        title: "Parking CAR Then TRUCK: Linear Scan vs Smallest-Fit Pools",
        legend: [["lg-act", "matching"], ["lg-done", "parked"], ["lg-out", "wasted / rejected"]],
        options: [
            { value: "fit", label: "Smallest-Fit Pools (Optimal)" },
            { value: "linear", label: "Flat Linear Scan (Baseline)" },
        ],
        build(opt = "fit") {
            if (opt === "linear") {
                const list = (a, b, ca = "", cb = "") => ["spot list", [[`0: L1 LARGE ${a}`, ca], [`1: M1 MEDIUM ${b}`, cb]]];
                return rowFrames([
                    [[list("free", "free"), ["tickets", [["none", "is-ghost"]]]], "All spots sit in one list. <code>L1</code> happens to be first."],
                    [[list("free", "free", "is-act"), ["arrives", [["CAR KA-01", "is-act"]]]], "The car scans from index <code>0</code>. Is <code>L1</code> free and allowed for a car? Yes."],
                    [[list("taken", "free", "is-out"), ["ticket", ["T-1: car in L1"]]], "The scan stops at the first match, so the car takes the only <code>LARGE</code> spot while <code>M1</code> stays empty."],
                    [[list("taken", "free", "is-act"), ["arrives", [["TRUCK KA-02", "is-act"]]]], "A truck arrives at second <code>60</code> and scans. <code>L1</code> is occupied."],
                    [[list("taken", "free", "", "is-cmp"), ["M1 fits a truck?", [["no", "is-out"]]]], "<code>M1</code> is free but too small for a truck. The scan has checked every spot."],
                    [[list("taken", "free"), ["returns", [["None: truck rejected", "is-out"]]]], "The truck is turned away, although a different choice for the car would have fit both."],
                    [[list("free", "free", "is-done"), ["unpark T-1 at 3700s", ["2 hours x 500", ["('L1', 1000)", "is-done"]]]], "The car leaves. The fee formula is hard-coded inside the lot: <code>2 x 500 = 1000</code> cents."],
                    [[["cost per arrival", [["O(S) scan", "is-out"]]], ["spot choice", [["depends on list order", "is-out"]]]], "<b>Conclusion.</b> First match in list order is slow on a big lot and can waste the one spot a truck needs."],
                ]);
            }
            const f = (m, l, rows, note) => ({
                stage: stackHTML(panesHTML([{ title: "MEDIUM heap", items: m, empty: "0 free" }, { title: "LARGE heap", items: l, empty: "0 free" }]), rowsHTML(rows)),
                note,
            });
            const hot = (t, cls = "is-act") => ({ text: t, cls });
            return [
                f(["M1"], ["L1"], [["clock", ["0 s"]], ["tickets", [["none", "is-ghost"]]]], "The same two spots, now kept in one heap per size."),
                f([hot("M1", "is-cmp")], ["L1"], [["arrives", [["CAR KA-01", "is-act"]]], ["COMPAT[CAR]", ["MEDIUM", "LARGE"]]], "The allocator tries the sizes a car fits, smallest first."),
                f([], ["L1"], [["ticket", [["T-1: car in M1, entry 0", "is-done"]]]], "It pops <code>M1</code> and the lot writes ticket <code>T-1</code> with the entry time."),
                f([], [hot("L1", "is-cmp")], [["arrives", [["TRUCK KA-02", "is-act"]]], ["COMPAT[TRUCK]", ["LARGE"]]], "A truck only looks at the <code>LARGE</code> heap. <code>L1</code> is still there."),
                f([], [], [["tickets", ["T-1: M1", ["T-2: L1", "is-done"]]]], "Both vehicles are parked. Each allocation cost <code>O(log S)</code>."),
                f([], [], [["clock", [["3700 s", "is-act"]]], ["call", [["unpark(T-1)", "is-act"]]]], "Time is injected, so a test just sets the clock to <code>3700</code> seconds and unparks the car."),
                f([], [], [["hours", ["ceil(3700 / 3600) = 2"]], ["pricing", [["500 + 1 x 300 = 800", "is-act"]]]], "<code>TieredHourlyPricing</code> charges <code>500</code> for the first hour and <code>300</code> for the next: <code>800</code> cents."),
                f([hot("M1")], [], [["returns", [["('M1', 800)", "is-done"]]], ["tickets", ["T-2: L1"]]], "The ticket is closed and <code>M1</code> goes back to its heap. A second <code>unpark(T-1)</code> would raise."),
                f(["M1"], [], [["parked", [["2 of 2 vehicles", "is-done"]]], ["pricing", [["swappable", "is-done"]]]], "<b>Conclusion.</b> Smallest-fit heaps serve both vehicles, and pricing is a separate object that can change on its own."),
            ];
        },
    };

    /* ---- 27. lld-board-engine-o1 ---- */
    VIZ["lld-board-engine-o1"] = {
        title: "O(1) Incremental Row/Col/Diagonal Counters for N×N Board",
        legend: [["lg-act", "placed / updated"], ["lg-done", "win counter == N"]],
        build() {
            const board = (cells) => [0, 1, 2].map((r) => [0, 1, 2].map((c) => cells[`${r},${c}`] || ""));
            const f = (cells, marks, rows, note) => ({ stage: stackHTML(gridHTML(board(cells), marks), rowsHTML(rows)), note });
            const a = { "0,0": "X" };
            const b = { ...a, "0,1": "O" };
            const c = { ...b, "1,1": "X" };
            const d = { ...c, "0,2": "O" };
            const e = { ...d, "2,2": "X" };
            return [
                f({}, {}, [["X counters", ["rows 0 0 0", "cols 0 0 0", "diag 0", "anti 0"]]], "3×3 board, <code>N = 3</code>. Each player keeps a count per row, per column and per diagonal."),
                f(a, { "0,0": "is-act" }, [["X counters", [["r0=1", "is-act"], ["c0=1", "is-act"], ["diag=1", "is-act"]]]], "<code>X</code> plays <code>(0,0)</code>. Only the lines through that cell change: row 0, column 0 and the diagonal."),
                f(b, { "0,1": "is-act" }, [["O counters", [["r0=1", "is-act"], ["c1=1", "is-act"]]]], "<code>O</code> plays <code>(0,1)</code>. Its own counters for row 0 and column 1 go to <code>1</code>."),
                f(c, { "1,1": "is-act" }, [["X counters", [["r1=1", "is-act"], ["c1=1", "is-act"], ["diag=2", "is-act"], ["anti=1", "is-act"]]]], "<code>X</code> plays the centre. It lies on both diagonals: <code>diag = 2</code>, <code>anti = 1</code>."),
                f(d, { "0,2": "is-act" }, [["O counters", [["r0=2", "is-act"], ["c2=1", "is-act"], ["anti=1", "is-act"]]]], "<code>O</code> plays <code>(0,2)</code>. Row 0 reaches <code>2</code> for <code>O</code>, still short of <code>3</code>."),
                f(e, { "2,2": "is-act" }, [["X counters", [["r2=1", "is-act"], ["c2=1", "is-act"], ["diag=3", "is-act"]]]], "<code>X</code> plays <code>(2,2)</code>, updating row 2, column 2 and the diagonal."),
                f(e, { "0,0": "is-done", "1,1": "is-done", "2,2": "is-done" }, [["check", ["r2=1", "c2=1", ["diag=3 == N", "is-done"], "anti=1"]]], "Only <code>4</code> numbers are checked. <code>diag == 3</code>, so <code>X</code> wins without reading the board."),
                f(d, { "1,1": "is-cmp", "0,0": "is-cmp" }, [["undo()", [["pop X (2,2)", "is-act"]]], ["X counters", [["r2=0", "is-act"], ["c2=0", "is-act"], ["diag=2", "is-act"]]]], "<code>undo()</code> pops the last move from the history and subtracts <code>1</code> from the same counters."),
                f(d, {}, [["per move", [["O(1)", "is-done"]]], ["memory", ["O(P x N) counters"]]], "<b>Conclusion.</b> Updating only the lines through the new cell makes both win check and undo constant time."),
            ];
        },
    };

    /* ---- 28. q-board-win-strategies ---- */
    VIZ["q-board-win-strategies"] = {
        title: "Board Win Rules: O(1) Counters (K=N) vs O(K) Ray Scan (Arbitrary K)",
        legend: [["lg-act", "last move / counted"], ["lg-cmp", "cell probed"], ["lg-done", "win streak"], ["lg-out", "false win"]],
        options: [
            { value: "ray", label: "O(K) Ray Scan (Connect-K)" },
            { value: "cnt", label: "O(1) Counters (N×N)" },
        ],
        build(opt = "ray") {
            const board = (n, cells) => Array.from({ length: n }, (_, r) => Array.from({ length: n }, (__, c) => cells[`${r},${c}`] || ""));
            const f = (n, cells, marks, rows, note) => ({ stage: stackHTML(gridHTML(board(n, cells), marks), rowsHTML(rows)), note });
            if (opt === "cnt") {
                const g = { "0,0": "X", "0,1": "O", "1,1": "X", "0,2": "O" };
                const won = { ...g, "2,2": "X" };
                const gap = { "0,0": "X", "0,2": "X", "0,4": "X" };
                return [
                    f(3, g, {}, [["to move", [["X", "is-act"]]], ["X diag", ["2"]]], "3×3 game where a full line wins (<code>K = N = 3</code>). <code>X</code> already has two cells on the diagonal."),
                    f(3, won, { "2,2": "is-act" }, [["play(2, 2)", [["diag 2 -> 3", "is-act"]]]], "<code>play(2, 2)</code> adds <code>1</code> to row 2, column 2 and the diagonal."),
                    f(3, won, { "0,0": "is-done", "1,1": "is-done", "2,2": "is-done" }, [["returns", [["WIN:X", "is-done"]]]], "The diagonal count equals <code>3</code>. A line of length 3 with 3 marks has no gap, so this is a real win."),
                    f(3, g, {}, [["undo()", [["('X', 2, 2)", "is-act"]]], ["X diag", ["3 -> 2"]], ["winner", ["None"]]], "<code>undo()</code> removes the mark, lowers the counters and clears the winner, all in <code>O(1)</code>."),
                    f(5, gap, { "0,0": "is-act", "0,2": "is-act", "0,4": "is-act" }, [["new rule", ["5×5, K = 3"]], ["r0 counter", [["3", "is-cmp"]]]], "Now change the rule: 5×5 board, <code>3</code> in a row wins. Row 0 holds three <code>X</code> marks."),
                    f(5, gap, { "0,0": "is-out", "0,2": "is-out", "0,4": "is-out", "0,1": "is-cmp", "0,3": "is-cmp" }, [["counter >= K", [["says WIN", "is-out"]]], ["truth", [["gaps at (0,1), (0,3)", "is-cmp"]]]], "Testing the counter against <code>K</code> reports a win, but the marks are not next to each other."),
                    f(5, gap, {}, [["counter knows", ["how many"]], ["counter forgets", [["where", "is-cmp"]]]], "A counter stores only how many marks a line has. With <code>K &lt; N</code>, position matters, so this data is not enough."),
                    f(5, gap, {}, [["K == N", [["counters", "is-done"]]], ["K < N", [["ray scan", "is-done"]]]], "<b>Conclusion.</b> Use <code>O(1)</code> counters only when a win needs the whole line. Otherwise plug in the ray-scan evaluator."),
                ];
            }
            const xs = { "1,1": "X", "2,2": "X", "3,3": "X" };
            const m = (extra) => ({ "3,3": "is-act", ...extra });
            return [
                f(5, xs, m({}), [["rule", ["K = 3 on 5×5"]], ["last move", [["X at (3,3)", "is-act"]]]], "Only lines through the last move can have become winning, so the scan starts at <code>(3,3)</code>."),
                f(5, xs, m({ "3,2": "is-cmp", "3,4": "is-cmp" }), [["axis", ["horizontal"]], ["count", [["1", "is-cmp"]]]], "Horizontal: <code>(3,4)</code> and <code>(3,2)</code> are empty. The count stays <code>1</code>."),
                f(5, xs, m({ "2,3": "is-cmp", "4,3": "is-cmp" }), [["axis", ["vertical"]], ["count", [["1", "is-cmp"]]]], "Vertical: <code>(4,3)</code> and <code>(2,3)</code> are empty. Still <code>1</code>."),
                f(5, xs, m({ "4,4": "is-cmp" }), [["axis", ["diagonal"]], ["direction", ["down-right"]], ["count", [["1", "is-cmp"]]]], "Diagonal, forward: <code>(4,4)</code> is empty, so this side stops at once."),
                f(5, xs, m({ "2,2": "is-act" }), [["axis", ["diagonal"]], ["direction", ["up-left"]], ["count", [["2", "is-act"]]]], "Diagonal, backward: <code>(2,2)</code> is <code>X</code>. Count <code>2</code>, keep walking."),
                f(5, xs, m({ "2,2": "is-act", "1,1": "is-act" }), [["axis", ["diagonal"]], ["count", [["3", "is-act"]]]], "<code>(1,1)</code> is also <code>X</code>: count <code>3</code>."),
                f(5, xs, m({ "2,2": "is-act", "1,1": "is-act", "0,0": "is-cmp" }), [["probe (0,0)", [["empty, stop", "is-cmp"]]], ["count", [["3", "is-act"]]]], "<code>(0,0)</code> is empty, so the streak ends there."),
                f(5, xs, { "1,1": "is-done", "2,2": "is-done", "3,3": "is-done" }, [["count >= K", [["3 >= 3 -> True", "is-done"]]], ["anti-diagonal", ["not needed"]]], "<code>3 &gt;= K</code>, so <code>is_winner</code> returns <code>True</code> and skips the last axis."),
                f(5, xs, { "1,1": "is-done", "2,2": "is-done", "3,3": "is-done" }, [["cost per move", [["O(K)", "is-done"]]], ["extra memory", [["none", "is-done"]]]], "<b>Conclusion.</b> Walking outward from the last move finds contiguous streaks of any length on any board size."),
            ];
        },
    };

    /* ---- 29. lld-goetz-safety-ladder ---- */
    VIZ["lld-goetz-safety-ladder"] = {
        title: "Brian Goetz Concurrency Safety Ladder",
        legend: [["lg-act", "evaluating tier"], ["lg-done", "safe choice"], ["lg-out", "unsafe"]],
        build() {
            const names = ["1 Immutable value", "2 One owner thread", "3 One guard lock", "4 Lock-free CAS"];
            const f = (at, ex, note, done = false) => ({
                stage: rowsHTML([
                    ...names.map((n, i) => [`tier ${i + 1}`, [[n, i === at ? (done ? "is-done" : "is-act") : ""]]]),
                    ["example", ex],
                ]),
                note,
            });
            return [
                f(-1, ["state: prices, counters, a range", "many threads"], "We have shared data and many threads. The ladder lists four ways to stay safe, from the easiest to the hardest. Try them from the top."),
                f(0, [["Bounds(20, 40) frozen", "is-done"], ["T1 reads", ""], ["T2 reads", ""]], "Tier 1: <code>Bounds(20, 40)</code> can never change. <code>T1</code> and <code>T2</code> read it together with no lock."),
                f(0, [["old (20, 40)", ""], ["new (30, 50)", "is-done"], ["swap the reference", "is-act"]], "To change it, build a <b>new</b> object <code>(30, 50)</code> and swap the reference. A reader that holds the old one still sees a correct pair."),
                f(1, [["10,000-item cart", ""], ["1 worker owns it", "is-done"], ["others send messages", ""]], "Copying a big, busy structure costs <code>O(N)</code> each time. Tier 2: give it to <b>one</b> thread or actor. Only that owner touches it, so no lock is needed."),
                f(2, [["low <= high", "is-act"], ["lock guards low AND high", "is-done"]], "When several threads must change the same data, use tier 3. One lock guards <b>every</b> variable in the rule <code>low &lt;= high</code>."),
                f(2, [["balance = 100", ""], ["T1: get() -> 100", "is-out"], ["T2: get() -> 100", "is-out"], ["both set(50)", "is-out"]], "Trap: <code>get()</code> and <code>set()</code> are each locked, but the pair is not. Two debits of <code>50</code> leave <code>50</code> instead of <code>0</code>."),
                f(2, [["withdraw(50): one lock", "is-done"], ["balance 100 -> 50 -> 0", "is-done"], ["return tuple(items)", "is-done"]], "Fix: check and change inside <b>one</b> locked method. Also never hand out the inner list: return a snapshot such as <code>tuple(items)</code>."),
                f(3, [["CAS(expected 5, new 6)", "is-act"], ["value changed? retry", ""]], "Tier 4: compare-and-swap writes only if the value is still the one you read. It is fast, but easy to get wrong, so start with a proven library."),
                f(0, ["no change needed: tier 1", "one user: tier 2", "shared and changing: tier 3", "measured hot spot: tier 4"], "<b>Conclusion.</b> Stay as high on the ladder as you can. Go down one step only when the data really needs it.", true),
            ];
        },
    };

    /* ---- 30. q-range-compound-race ---- */
    VIZ["q-range-compound-race"] = {
        title: "Range Invariant (low <= high): Torn Race vs Atomic Lock Guard",
        legend: [["lg-act", "active op"], ["lg-done", "invariant holds"], ["lg-out", "broken invariant"]],
        options: [
            { value: "safe", label: "Single-Lock Compound Guard" },
            { value: "broken", label: "Separate Uncoordinated Checks" },
        ],
        build(opt = "safe") {
            const m = (from, y, text, state = "e-idle", to = 1) => ({ from, to, y, text, state });
            const f = (range, msgs, note, st = "n-idle", sub = "") => ({
                stage: seqHTML(540, 230, [{ x: 92, label: "Thread A" }, { x: 270, label: range, state: st, sub }, { x: 448, label: "Thread B" }], msgs),
                note,
            });
            if (opt === "broken") {
                const ra = m(0, 100, "read high = 10");
                const rb = m(2, 130, "read low = 0");
                return [
                    f("Range(0, 10)", [], "The rule is <code>low &lt;= high</code>. Thread A will call <code>set_low(8)</code> while thread B calls <code>set_high(4)</code>."),
                    f("Range(0, 10)", [{ ...ra, state: "e-act" }], "A reads <code>high = 10</code> and keeps that copy."),
                    f("Range(0, 10)", [ra, { ...rb, state: "e-act" }], "Before A writes anything, B runs and reads <code>low = 0</code>."),
                    f("Range(0, 10)", [ra, rb, m(0, 165, "8 <= 10: passes", "e-act")], "A checks <code>8 &lt;= 10</code> against its copy. The check passes."),
                    f("Range(0, 10)", [ra, rb, m(0, 165, "8 <= 10: passes"), m(2, 195, "4 >= 0: passes", "e-act")], "B checks <code>4 &gt;= 0</code> against its copy. This check passes too."),
                    f("Range(8, 10)", [m(0, 130, "write low = 8", "e-act")], "A writes <code>low = 8</code>. The pair <code>(8, 10)</code> is still valid. B does not know that <code>low</code> moved.", "n-act"),
                    f("Range(8, 4)", [m(0, 130, "write low = 8"), m(2, 175, "write high = 4", "e-act")], "B writes <code>high = 4</code> using its old check. The pair is now <code>(8, 4)</code>.", "n-out", "8 <= 4 is false"),
                    f("Range(8, 4)", [m(1, 130, "later read: (8, 4)", "e-act", 0), m(1, 175, "later read: (8, 4)", "e-act", 2)], "No error was raised. Every later reader now gets a range that cannot exist. A lock around only the write would not help, because the check used an old read.", "n-out", "stays broken"),
                    f("Range(8, 4)", [], "<b>Conclusion.</b> The read, the check and the write must be one step, under one guard shared by <code>low</code> and <code>high</code>.", "n-out", "8 > 4"),
                ];
            }
            return [
                f("Range(0, 10)", [], "Same two calls, but now <b>one</b> lock guards both <code>low</code> and <code>high</code>.", "n-idle", "lock: free"),
                f("Range(0, 10)", [m(0, 110, "set_low(8): lock", "e-act")], "Thread A calls <code>set_low(8)</code> and takes the lock.", "n-act", "lock: A"),
                f("Range(0, 10)", [m(0, 110, "set_low(8): lock"), m(2, 140, "set_high(4): wait", "e-act")], "B calls <code>set_high(4)</code>. The lock is taken, so B waits and reads nothing yet.", "n-act", "lock: A, B waits"),
                f("Range(0, 10)", [m(2, 140, "set_high(4): wait"), m(0, 180, "8 > 10? no", "e-act")], "Holding the lock, A checks: <code>8 &gt; 10</code> is false, so the write is allowed.", "n-act", "lock: A, B waits"),
                f("Range(8, 10)", [m(2, 140, "set_high(4): wait"), m(0, 180, "low = 8, True", "e-done")], "A writes <code>low = 8</code> and returns <code>True</code>.", "n-act", "lock: A, B waits"),
                f("Range(8, 10)", [m(2, 130, "lock is now mine", "e-act")], "A releases the lock. B takes it and now reads the <b>new</b> value <code>low = 8</code>.", "n-act", "lock: B"),
                f("Range(8, 10)", [m(2, 130, "4 < 8: False", "e-act")], "B checks <code>4 &lt; 8</code>. The new high would be under low, so <code>set_high</code> returns <code>False</code> and writes nothing.", "n-act", "lock: B"),
                f("Range(8, 10)", [m(1, 130, "snapshot (8, 10)", "e-done", 0)], "<code>snapshot()</code> takes the same lock and returns both numbers together: <code>(8, 10)</code>.", "n-done", "8 <= 10 is true"),
                f("Range(8, 10)", [], "<b>Conclusion.</b> Every variable in one rule uses the same lock, and check plus write stay inside it. A JavaScript method with no <code>await</code> gets this for free on one thread.", "n-done", "rule holds"),
            ];
        },
    };

    /* ---- 31. lld-lock-striping ---- */
    VIZ["lld-lock-striping"] = {
        title: "Coarse Global Mutex vs Striped Bucket Locks (16 Stripes)",
        legend: [["lg-act", "running"], ["lg-out", "blocked waiting"], ["lg-done", "completed"], ["lg-cmp", "lock held for total"]],
        build() {
            const f = (rows, note) => ({ stage: rowsHTML(rows), note });
            const s = (a, b, c) => [["stripe 3", a], ["stripe 9", b], ["stripe 12", c]];
            return [
                f([["counters", ["hits = 0", "misses = 0", "err = 0"]], ["threads", ["T1: inc(hits)", "T2: inc(misses)", "T3: inc(err)"]]], "Three threads add to three <b>different</b> counters. They share no data."),
                f([["1 lock", [["held by T1", "is-act"]]], ["threads", [["T1 runs", "is-act"], ["T2 waits", "is-out"], ["T3 waits", "is-out"]]]], "With one global lock, <code>T1</code> enters and the other two wait, although they want other keys."),
                f([["1 lock", [["held by T2", "is-act"]]], ["threads", [["T1 done", "is-done"], ["T2 runs", "is-act"], ["T3 waits", "is-out"]]]], "They go one at a time: 3 updates take 3 turns. Adding more CPU cores does not help."),
                f([["rule", [["stripe = hash(key) % 16", "is-act"]]], ...s(["lock 3: hits"], ["lock 9: misses"], ["lock 12: err"])], "Striping uses <code>16</code> locks. A hash of the key picks one. Say <code>hits</code> goes to 3, <code>misses</code> to 9 and <code>err</code> to 12."),
                f(s([["T1 runs", "is-act"]], [["T2 runs", "is-act"]], [["T3 runs", "is-act"]]), "Each thread takes its own stripe lock. All three updates run at the same time."),
                f(s([["T1 runs", "is-act"], ["T4: inc(users) waits", "is-out"]], [["T2 runs", "is-act"]], [["T3 runs", "is-act"]]), "<code>users</code> also hashes to stripe 3, so <code>T4</code> waits for <code>T1</code>. Two keys on one stripe still take turns."),
                f(s([["hits = 1", "is-done"], ["users = 1", "is-done"]], [["misses = 1", "is-done"]], [["err = 1", "is-done"]]), "<code>T4</code> runs after <code>T1</code>. Every counter has the right value."),
                f([["total_all()", [["lock 0, 1, 2 ... 15", "is-cmp"]]], ...s([["held: 2", "is-cmp"]], [["held: 1", "is-cmp"]], [["held: 1", "is-cmp"]])], "A total over all keys needs every lock, taken in the order <code>0, 1, 2 ... 15</code>. It reads <code>4</code>. The fixed order stops two callers from deadlocking."),
                f([["per-key locks", [["10,000,000 keys = 10,000,000 locks", "is-out"]]], ["16 stripes", [["always 16 locks", "is-done"]]]], "Why not one lock per key? The memory grows with the data. Stripes keep a small, fixed number of locks."),
                f([["writers", [["up to 16 in parallel", "is-done"]]], ["lock memory", [["fixed", "is-done"]]], ["price", [["same stripe waits, total is costly", ""]]]], "<b>Conclusion.</b> Lock striping lets unrelated keys run in parallel with only a few locks."),
            ];
        },
    };

    /* ---- 32. q-bounded-blocking-queue ---- */
    VIZ["q-bounded-blocking-queue"] = {
        title: "BoundedBlockingQueue: Condition Variable Producer-Consumer Flow",
        legend: [["lg-act", "active op"], ["lg-cmp", "parked / sleeping"], ["lg-out", "failed try"], ["lg-done", "delivered"]],
        options: [
            { value: "cond", label: "Condition Variables (0% Idle CPU)" },
            { value: "poll", label: "Busy-Wait Polling" },
        ],
        build(opt = "cond") {
            const f = (q, p, c, out, note) => ({
                stage: panesHTML([
                    { title: "Queue (cap 2)", items: q, empty: "empty" },
                    { title: "Producer", items: p, empty: "idle" },
                    { title: "Consumer", items: c, empty: "idle" },
                    { title: "Delivered", items: out, empty: "none yet" },
                ]),
                note,
            });
            const a = (text) => ({ text, cls: "is-act" });
            const d = (text) => ({ text, cls: "is-done" });
            const w = (text) => ({ text, cls: "is-cmp" });
            const x = (text) => ({ text, cls: "is-out" });
            if (opt === "poll") {
                return [
                    f([], ["has A, B, C"], [], [], "No waiting here: <code>try_put</code> returns <code>True</code> or <code>False</code> at once. The queue holds <code>2</code> items."),
                    f([a("A"), a("B")], [d("try_put(A) True"), d("try_put(B) True")], [], [], "The first two calls succeed. The queue is now full."),
                    f(["A", "B"], [x("try_put(C) False")], [], [], "The third call fails. The caller now has to decide what to do with <code>C</code>."),
                    f(["A", "B"], [x("try 2: False"), x("try 3: False"), x("try 4: False ...")], [], [], "A retry loop asks again and again. Nothing changed, so every try fails."),
                    f(["A", "B"], [x("loop uses CPU")], [w("waits for a turn")], [], "The loop keeps a core busy and fights the consumer for it. In single-threaded JavaScript such a loop would never let the consumer run at all."),
                    f(["A", "B"], [w("sleep 10 ms")], [], [], "Adding <code>sleep(10 ms)</code> saves CPU. But the producer is now blind while it sleeps."),
                    f(["B"], [w("still asleep")], [a("try_get() = A")], [d("A")], "The consumer takes <code>A</code> right away. A slot is free, but no one tells the producer."),
                    f(["B", a("C")], [d("try_put(C) True")], [], [d("A")], "Only after the sleep ends does <code>C</code> get in. The rest of the 10 ms was wasted delay."),
                    f(["B", "C"], [x("try_put(D) False"), x("gives up: D lost")], [], [d("A")], "If the caller stops retrying to save CPU, the item is simply dropped."),
                    f(["B", "C"], [x("spin: burns CPU"), x("sleep: adds delay")], [], [d("A")], "<b>Conclusion.</b> Polling trades CPU against delay. A Condition wakes the producer at the moment a slot opens."),
                ];
            }
            return [
                f([], [], [], [], "One lock protects the queue. Two conditions share it: <code>not_full</code> for producers and <code>not_empty</code> for consumers."),
                f([a("J1")], [a("put(J1)")], [], [], "<code>put(J1)</code>: there is room, so it appends and calls <code>not_empty.notify()</code>. No consumer is waiting yet."),
                f(["J1", a("J2")], [a("put(J2)")], [], [], "<code>put(J2)</code> fills the queue: <code>len == cap == 2</code>."),
                f(["J1", "J2"], [w("put(J3): wait on not_full")], [], [], "<code>put(J3)</code> sees a full queue and calls <code>not_full.wait()</code>. It releases the lock and sleeps, using no CPU."),
                f(["J2"], [w("still asleep")], [a("get() takes J1")], [d("J1")], "The consumer takes the lock, which the sleeper gave up, and removes <code>J1</code>."),
                f(["J2"], [a("woken, needs the lock")], [a("not_full.notify()")], [d("J1")], "The consumer signals <code>not_full</code>. The producer wakes, but it must get the lock back before it can continue."),
                f(["J2", a("J3")], [a("while 1 >= 2? no"), d("append J3")], [], [d("J1")], "It checks the <code>while</code> condition again. There is room, so it appends <code>J3</code>. If another producer had taken the slot, it would sleep again."),
                f(["J3"], [], [a("get() takes J2")], [d("J1"), d("J2")], "The consumer takes <code>J2</code>. Order stays first in, first out."),
                f([], [], [a("get() takes J3"), w("next get(): wait on not_empty")], [d("J1"), d("J2"), d("J3")], "After <code>J3</code> the queue is empty. One more <code>get()</code> would sleep on <code>not_empty</code> until the next <code>put</code>."),
                f([], [d("slowed when full")], [d("slept when empty")], [d("J1"), d("J2"), d("J3")], "<b>Conclusion.</b> Conditions give instant wakeup, no idle CPU, and a fast producer is held back by the full queue."),
            ];
        },
    };

    /* ---- 33. lld-occ-vs-pessimistic ---- */
    VIZ["lld-occ-vs-pessimistic"] = {
        title: "Optimistic Concurrency (Versioned CAS) on Stock = 5, v = 1",
        legend: [["lg-act", "happening now"], ["lg-done", "committed"], ["lg-out", "version conflict / wrong"]],
        build() {
            const m = (from, y, text, state = "e-idle", to = 1) => ({ from, to, y, text, state });
            const f = (inv, msgs, note, st = "n-idle", sub = "", b = "n-idle") => ({
                stage: seqHTML(540, 230, [{ x: 92, label: "Writer A" }, { x: 270, label: inv, state: st, sub }, { x: 448, label: "Writer B", state: b }], msgs),
                note,
            });
            const one = "stock 5, v 1";
            const two = "stock 3, v 2";
            return [
                f(one, [], "The stock is <code>5</code> and the row has version <code>1</code>. Writers A and B each want <code>2</code> items."),
                f(one, [m(0, 110, "read: (5, v1)", "e-act")], "A reads the stock and the version. It takes <b>no</b> lock."),
                f(one, [m(0, 110, "read: (5, v1)"), m(2, 145, "read: (5, v1)", "e-act")], "B reads the same pair. Nothing stops it."),
                f(one, [m(0, 120, "new stock = 3", "e-act"), m(2, 165, "new stock = 3", "e-act")], "Each computes <code>5 - 2 = 3</code> on its own. This slow part holds nothing, so nobody waits."),
                f(two, [m(0, 130, "write 3 if v == 1", "e-done")], "A commits first. The version is still <code>1</code>, so the write happens and the version becomes <code>2</code>.", "n-done"),
                f(two, [m(2, 130, "write 3 if v == 1", "e-act")], "B commits with expected version <code>1</code>. The row is at <code>2</code>, so B gets <code>VersionConflictError</code> and nothing is written.", "n-act", "1 != 2: reject", "n-out"),
                f("stock 3, no v", [m(0, 120, "write 3"), m(2, 165, "write 3", "e-act")], "Compare: with no version check, B would also write <code>3</code>. <code>4</code> items are sold, but the stock says only <code>2</code> are gone: a lost update.", "n-out", "should be 1", "n-out"),
                f(two, [m(2, 130, "read: (3, v2)", "e-act")], "Back to the versioned row. B retries from the start and reads fresh data: <code>(3, v2)</code>.", "n-idle", "", "n-act"),
                f("stock 1, v 3", [m(2, 130, "write 1 if v == 2", "e-done")], "B commits <code>3 - 2 = 1</code> with expected version <code>2</code>. It matches, so the version becomes <code>3</code>.", "n-done", "", "n-done"),
                f("stock 1, v 3", [], "<b>Conclusion.</b> A version check stops lost updates without holding locks. If many writers hit one row, retries pile up, and a pessimistic lock is the better choice.", "n-done", "2 + 2 sold, 1 left"),
            ];
        },
    };

    /* ---- 34. q-idempotent-charge ---- */
    VIZ["q-idempotent-charge"] = {
        title: "Payment Retries: Double-Charge Bug vs Idempotency Key Store",
        legend: [["lg-act", "happening now"], ["lg-done", "safe"], ["lg-out", "lost / double-charge / mismatch"]],
        options: [
            { value: "idem", label: "Idempotency Key + Fingerprint" },
            { value: "naive", label: "Non-Idempotent Charge" },
        ],
        build(opt = "idem") {
            if (opt === "naive") {
                const f = (client, server, bal, tx, note) => [[["client", client], ["server", server], ["balance", bal], ["charges", tx]], note];
                const none = [["none", "is-ghost"]];
                return rowFrames([
                    f(["buy for 300"], ["idle"], ["u1 = 1000"], none, "A client wants to charge user <code>u1</code> <code>300</code> once. The balance is <code>1000</code>."),
                    f([["charge(u1, 300)", "is-act"]], ["request arrives"], ["u1 = 1000"], none, "The request carries only the account and the amount. Nothing names <b>this</b> purchase."),
                    f(["waiting"], [["debit 300", "is-act"]], [["u1 = 700", "is-act"]], [["TX-1: 300", "is-act"]], "The server debits the account: <code>1000 - 300 = 700</code>."),
                    f([["timeout", "is-out"]], [["reply lost", "is-out"]], ["u1 = 700"], ["TX-1: 300"], "The reply never reaches the client. The money has moved anyway."),
                    f([["did it work?", "is-out"]], ["idle"], ["u1 = 700"], ["TX-1: 300"], "The client cannot tell a lost request from a lost reply. Both look like a timeout."),
                    f([["retry charge(u1, 300)", "is-act"]], ["request arrives"], ["u1 = 700"], ["TX-1: 300"], "So it sends the same call again."),
                    f(["waiting"], [["looks new: debit 300", "is-out"]], [["u1 = 400", "is-out"]], ["TX-1: 300", ["TX-2: 300", "is-out"]], "The server has no memory of the first call. It debits again: <code>700 - 300 = 400</code>."),
                    f(["got TX-2, thinks 1 charge"], ["idle"], [["u1 = 400", "is-out"]], [["2 charges, 600 taken", "is-out"]], "The client is happy, but <code>600</code> left the account for one purchase."),
                    f([["never retry?", "is-out"]], ["request never arrived"], ["u1 = 1000"], none, "Never retrying is no fix. If the first request was the one lost, the order stays unpaid."),
                    f(["must be able to retry"], [["needs a key per purchase", "is-act"]], ["charged once"], ["1"], "<b>Conclusion.</b> Retries will happen, so a payment call must be safe to repeat: give each purchase an idempotency key."),
                ]);
            }
            const f = (client, server, bal, store, note) => [[["client", client], ["server", server], ["balance", bal], ["key store", store]], note];
            const empty = [["empty", "is-ghost"]];
            const saved = [["K-42: (u1, 300) -> TX-1", "is-done"]];
            return rowFrames([
                f(["buy for 300, key K-42"], ["idle"], ["u1 = 1000"], empty, "The client makes one key, <code>K-42</code>, for this purchase. It will reuse it on every retry."),
                f([["charge(K-42, u1, 300)", "is-act"]], [["lock, look up K-42: miss", "is-act"]], ["u1 = 1000"], empty, "The server takes the lock and looks for <code>K-42</code>. It is not there, so this is a first request."),
                f(["waiting"], [["debit 300", "is-act"]], [["u1 = 700", "is-act"]], empty, "It debits <code>300</code> and creates receipt <code>TX-1</code>."),
                f(["waiting"], [["save key, unlock", "is-act"]], ["u1 = 700"], saved, "Still under the same lock, it saves the key with a fingerprint <code>(u1, 300)</code> and the receipt. No other request can slip in between."),
                f([["timeout", "is-out"]], [["reply lost", "is-out"]], ["u1 = 700"], saved, "The reply is lost. The client does not know if the charge happened."),
                f([["retry with K-42", "is-act"]], [["look up K-42: hit", "is-act"]], ["u1 = 700"], saved, "The retry sends the <b>same</b> key. This time the server finds it."),
                f([["gets TX-1", "is-done"]], [["fingerprint matches", "is-done"]], [["u1 = 700", "is-done"]], saved, "The fingerprint is equal, so the server returns the saved receipt. It does not debit again."),
                f([["charge(K-42, u1, 500)", "is-out"]], [["(u1, 500) differs: reject", "is-out"]], ["u1 = 700"], saved, "A bug reuses <code>K-42</code> with <code>500</code>. The fingerprint differs, so the call fails loudly instead of returning the wrong receipt."),
                f(["second purchase: key K-43"], [["new key: debit 300", "is-act"]], [["u1 = 400", "is-done"]], ["K-42 -> TX-1", ["K-43 -> TX-2", "is-done"]], "A real second purchase gets a new key, so it is charged normally: <code>700 - 300 = 400</code>."),
                f(["one key per purchase"], ["replay on a known key"], [["each purchase charged once", "is-done"]], ["key + fingerprint + receipt"], "<b>Conclusion.</b> An idempotency key plus a fingerprint makes retries safe: one purchase, one charge."),
            ]);
        },
    };

    /* ---- 35. lld-deadlock-ordering ---- */
    VIZ["lld-deadlock-ordering"] = {
        title: "Breaking Circular Wait via Canonical Lock Ordering (A < B)",
        legend: [["lg-act", "lock acquired"], ["lg-cmp", "waiting"], ["lg-done", "finished"], ["lg-out", "deadlock cycle"]],
        options: [
            { value: "ordered", label: "Canonical Order (min -> max)" },
            { value: "deadlock", label: "Unsorted Order (Deadlock!)" },
        ],
        build(opt = "ordered") {
            const N = {
                t1: { x: 24, y: 24, w: 160, h: 42, label: "T1: A to B" },
                t2: { x: 24, y: 120, w: 160, h: 42, label: "T2: B to A" },
                la: { x: 350, y: 24, w: 150, h: 42, label: "Lock A" },
                lb: { x: 350, y: 120, w: 150, h: 42, label: "Lock B" },
            };
            const E = [{ a: "t1", b: "la" }, { a: "t1", b: "lb" }, { a: "t2", b: "la", dash: true }, { a: "t2", b: "lb" }];
            const run = (steps) =>
                steps.map(([n, sub, edges, cap, note]) => {
                    const e = { "t1>la": "hide", "t1>lb": "hide", "t2>la": "hide", "t2>lb": "hide", ...edges };
                    return { stage: scene(530, 214, N, E, { n, sub, e, caps: [[265, 205, cap]] }), note };
                });
            const free = { la: "free", lb: "free" };
            if (opt === "deadlock") {
                const all = { "t1>la": "e-act", "t2>lb": "e-act", "t1>lb": "e-idle", "t2>la": "e-idle" };
                const dead = { t1: "n-out", t2: "n-out", la: "n-out", lb: "n-out" };
                return run([
                    [{}, { t1: "sends to B", t2: "sends to A", ...free }, {}, "each locks its source account first", "Two transfers run at the same time. Each one locks its <b>source</b> account first, then the target."],
                    [{ t1: "n-act", la: "n-act" }, { t1: "holds A", la: "held by T1", lb: "free" }, { "t1>la": "e-act" }, "T1: lock A", "<code>T1</code> locks <code>A</code>, its source."],
                    [{ t1: "n-act", la: "n-act", t2: "n-act", lb: "n-act" }, { t1: "holds A", t2: "holds B", la: "held by T1", lb: "held by T2" }, { "t1>la": "e-act", "t2>lb": "e-act" }, "T2: lock B", "At the same moment <code>T2</code> locks <code>B</code>, its source."],
                    [{ t1: "n-cmp", la: "n-act", t2: "n-act", lb: "n-act" }, { t1: "holds A, waits for B", t2: "holds B", la: "held by T1", lb: "held by T2" }, { "t1>la": "e-act", "t2>lb": "e-act", "t1>lb": "e-idle" }, "T1 waits", "<code>T1</code> now wants <code>B</code>. <code>T2</code> holds it, so <code>T1</code> waits and keeps <code>A</code>."],
                    [{ t1: "n-cmp", la: "n-act", t2: "n-cmp", lb: "n-act" }, { t1: "holds A, waits for B", t2: "holds B, waits for A", la: "held by T1", lb: "held by T2" }, all, "T2 waits too", "<code>T2</code> wants <code>A</code>. <code>T1</code> holds it, so <code>T2</code> waits and keeps <code>B</code>."],
                    [dead, { t1: "waits for T2", t2: "waits for T1", la: "never released", lb: "never released" }, { "t1>la": "e-act", "t2>lb": "e-act", "t1>lb": "e-act", "t2>la": "e-act" }, "cycle: T1 -> B -> T2 -> A -> T1", "This is a <b>circular wait</b>. Each thread needs the other to move first, so neither ever does."],
                    [dead, { t1: "frozen", t2: "frozen", la: "stuck", lb: "stuck" }, {}, "new transfers on A or B also hang", "No error appears. Later transfers that need <code>A</code> or <code>B</code> queue behind these two and hang as well."],
                    [{ t1: "n-done", t2: "n-cmp", la: "n-idle", lb: "n-idle" }, { t1: "got B, finished", t2: "gave up, released B", ...free }, {}, "timed try_lock + random backoff", "A backup defense: <code>T2</code> waits with a timeout, gives up, releases <code>B</code> and retries after a random pause. It recovers, but work is wasted."],
                    [dead, { t1: "locks source first", t2: "locks source first", la: "order differs", lb: "order differs" }, all, "caller order = possible cycle", "<b>Conclusion.</b> If each call picks its own lock order, two calls can deadlock. Sort the locks so that everyone uses one order."],
                ]);
            }
            return run([
                [{}, { t1: "sends to B", t2: "sends to A", ...free }, {}, "rule: always lock the smaller id first", "Same two transfers. New rule: lock the accounts in <code>id</code> order, whatever the direction of the money."],
                [{}, { t1: "plan: A then B", t2: "plan: A then B", ...free }, { "t1>la": "e-idle", "t2>la": "e-idle" }, "both want A first", "<code>T2</code> sends from <code>B</code> to <code>A</code>, but sorting gives <code>(A, B)</code>. Both threads ask for <code>A</code> first."],
                [{ t1: "n-act", la: "n-act" }, { t1: "holds A", t2: "plan: A then B", la: "held by T1", lb: "free" }, { "t1>la": "e-act", "t2>la": "e-idle" }, "T1 wins lock A", "<code>T1</code> gets <code>A</code> first."],
                [{ t1: "n-act", la: "n-act", t2: "n-cmp" }, { t1: "holds A", t2: "waits for A, holds nothing", la: "held by T1", lb: "free" }, { "t1>la": "e-act", "t2>la": "e-idle" }, "T2 waits with empty hands", "<code>T2</code> waits for <code>A</code>. It has not touched <code>B</code>, so it blocks nobody."],
                [{ t1: "n-act", la: "n-act", lb: "n-act", t2: "n-cmp" }, { t1: "holds A and B", t2: "waits for A", la: "held by T1", lb: "held by T1" }, { "t1>la": "e-act", "t1>lb": "e-act", "t2>la": "e-idle" }, "no cycle is possible", "<code>B</code> is free, so <code>T1</code> takes it and now holds both."],
                [{ t1: "n-done", t2: "n-cmp" }, { t1: "moved money, released", t2: "waits for A", ...free }, { "t2>la": "e-idle" }, "T1 releases B, then A", "<code>T1</code> moves the money and releases both locks."],
                [{ t1: "n-done", t2: "n-act", la: "n-act" }, { t1: "finished", t2: "holds A", la: "held by T2", lb: "free" }, { "t2>la": "e-act" }, "T2 wakes and locks A", "<code>T2</code> wakes up and gets <code>A</code>."],
                [{ t1: "n-done", t2: "n-act", la: "n-act", lb: "n-act" }, { t1: "finished", t2: "holds A and B", la: "held by T2", lb: "held by T2" }, { "t2>la": "e-act", "t2>lb": "e-act" }, "T2 moves money", "It takes <code>B</code> and does its transfer."],
                [{ t1: "n-done", t2: "n-done", la: "n-done", lb: "n-done" }, { t1: "finished", t2: "finished", ...free }, {}, "both transfers done", "<b>Conclusion.</b> One fixed lock order makes circular wait impossible, without a global lock."],
            ]);
        },
    };

    /* ---- 36. q-seat-canonical-lock ---- */
    VIZ["q-seat-canonical-lock"] = {
        title: "Multi-Seat Hold: Canonical Lock Order + Bounded Admission Gate",
        legend: [["lg-act", "sorted locks"], ["lg-done", "held / safe"], ["lg-cmp", "waiting"], ["lg-out", "conflict / shed"]],
        options: [
            { value: "safe", label: "Canonical Order + Admission Cap" },
            { value: "unsorted", label: "Unsorted Multi-Lock" },
        ],
        build(opt = "safe") {
            if (opt === "unsorted") {
                const f = (u1, u2, a1, b2, queue, note) => [[["user 1", u1], ["user 2", u2], ["seat A1", a1], ["seat B2", b2], ["others", queue]], note];
                const free = [["lock free", ""]];
                const q0 = [["none", "is-ghost"]];
                const h1 = [["locked by user 1", "is-act"]];
                const h2 = [["locked by user 2", "is-act"]];
                const stuck1 = [["has A1, waits B2", "is-out"]];
                const stuck2 = [["has B2, waits A1", "is-out"]];
                return rowFrames([
                    f(["wants A1 + B2"], ["wants A1 + B2"], free, free, q0, "Two users want the same two seats. Each seat has its own lock."),
                    f([["A1, then B2", "is-act"]], [["B2, then A1", "is-act"]], free, free, q0, "The code locks seats in the order the caller sent them. The two lists are opposite."),
                    f([["has A1", "is-act"]], ["B2, then A1"], h1, free, q0, "User 1 locks <code>A1</code>."),
                    f(["has A1"], [["has B2", "is-act"]], h1, h2, q0, "User 2 locks <code>B2</code>."),
                    f([["has A1, waits B2", "is-cmp"]], ["has B2"], h1, h2, q0, "User 1 asks for <code>B2</code> and waits."),
                    f(stuck1, stuck2, h1, h2, q0, "User 2 asks for <code>A1</code> and waits. Each waits for the other: deadlock."),
                    f(stuck1, stuck2, h1, h2, [["user 3 waits for A1", "is-cmp"]], "A third user wants <code>A1</code>. It joins the queue behind a lock that will never open."),
                    f(stuck1, stuck2, h1, h2, [["10,000 threads waiting", "is-out"]], "With no limit on admission, a sales spike adds more and more blocked threads until memory runs out."),
                    f([["lock sorted: A1, B2", "is-done"]], [["lock sorted: A1, B2", "is-done"]], ["locked first"], ["locked second"], [["capped by a gate", "is-done"]], "<b>Conclusion.</b> Sort the seat IDs before locking, and limit how many requests may be inside at once."),
                ]);
            }
            const f = (gate, req, seats, out, note) => [[["gate (max 2)", gate], ["request", req], ["seats", seats], ["result", out]], note];
            const seats = (a1, a2, b1, b2) => [[`A1 ${a1[0]}`, a1[1]], [`A2 ${a2[0]}`, a2[1]], [`B1 ${b1[0]}`, b1[1]], [`B2 ${b2[0]}`, b2[1]]];
            const fr = ["free", ""];
            const al = ["Alice", "is-done"];
            const ca = ["Carol", "is-done"];
            const lk = ["locked", "is-act"];
            const none = [["-", "is-ghost"]];
            return rowFrames([
                f(["0 of 2 inside"], none, seats(fr, fr, fr, fr), none, "Four free seats. A gate lets at most <code>2</code> requests work at the same time."),
                f([["1 of 2 inside", "is-act"]], [["Alice: B2, A1", "is-act"]], seats(fr, fr, fr, fr), none, "Alice asks for <code>B2</code> and <code>A1</code>. The gate has room, so she enters."),
                f(["1 of 2 inside"], [["sorted: A1, B2", "is-act"]], seats(lk, fr, fr, lk), none, "Her IDs are de-duplicated and sorted. She locks <code>A1</code> first, then <code>B2</code>."),
                f(["0 of 2 inside"], ["Alice done"], seats(al, fr, fr, al), [["(True, A1 B2)", "is-done"]], "Both are free, so both are marked as hers. Then she releases the locks and leaves the gate."),
                f([["1 of 2 inside", "is-act"]], [["Bob: A1, A2", "is-act"]], seats(["Alice", "is-act"], lk, fr, al), none, "Bob asks for <code>A1</code> and <code>A2</code> and locks them in that order."),
                f(["0 of 2 inside"], ["Bob done"], seats(al, fr, fr, al), [["SEAT_CONFLICT", "is-out"]], "<code>A1</code> is taken, so Bob gets nothing. <code>A2</code> stays free: it is all seats or none."),
                f(["0 of 2 inside"], [["Carol: B1, A2", "is-act"]], seats(al, ca, ca, al), [["(True, A2 B1)", "is-done"]], "Carol sorts to <code>A2, B1</code>. Both are free, so her group is held."),
                f([["2 of 2 inside", "is-cmp"]], [["a third request arrives", "is-act"]], seats(al, ca, ca, al), [["OVERLOADED", "is-out"]], "Suppose two requests are still inside. A third one does not queue: it gets <code>OVERLOADED</code> at once."),
                f(["bounded"], ["sorted before locking"], seats(al, ca, ca, al), [["no deadlock, no pile-up", "is-done"]], "<b>Conclusion.</b> Sorted locks remove deadlock, and a small gate sheds extra load early."),
            ]);
        },
    };

    /* ---- 37. lld-circuit-breaker-fsm ---- */
    VIZ["lld-circuit-breaker-fsm"] = {
        title: "Circuit Breaker State Machine (CLOSED -> OPEN -> HALF_OPEN)",
        legend: [["lg-act", "current state"], ["lg-done", "healthy"], ["lg-out", "tripped OPEN"]],
        build() {
            const N = {
                cl: { x: 20, y: 34, w: 130, h: 46, label: "CLOSED" },
                op: { x: 235, y: 154, w: 130, h: 46, label: "OPEN" },
                ho: { x: 450, y: 34, w: 130, h: 46, label: "HALF_OPEN" },
            };
            const E = [
                { a: "cl", b: "op", label: "2 fails" },
                { a: "op", b: "ho", off: 14 },
                { a: "ho", b: "cl", label: "probe OK" },
                { a: "ho", b: "op", off: 14 },
            ];
            const f = (n, sub, e, cap, note) => ({ stage: scene(600, 245, N, E, { n, sub, e, caps: [[300, 236, cap], [392, 100, "probe fail", "end"], [428, 145, "cooldown", "start"]] }), note });
            return [
                f({ cl: "n-done" }, { cl: "failures 0" }, {}, "t = 0, limit 2, cooldown 30 s", "The breaker starts <code>CLOSED</code>: calls pass through. It opens after <code>2</code> failures in a row and cools down for <code>30</code> s."),
                f({ cl: "n-done" }, { cl: "failures 0" }, {}, "call -> 200 OK", "A call succeeds. The failure count stays <code>0</code>."),
                f({ cl: "n-act" }, { cl: "failures 1" }, {}, "call -> 503", "A call fails. The count is <code>1</code>, still under the limit, so the state stays <code>CLOSED</code>."),
                f({ op: "n-out" }, { cl: "failures 2", op: "opened_at 0" }, { "cl>op": "e-act" }, "second 503 at t = 0: trip", "The second failure reaches the limit. The breaker goes <code>OPEN</code> and remembers <code>opened_at = 0</code>."),
                f({ op: "n-out" }, { op: "0 downstream calls" }, {}, "t = 10: rejected (10 < 30)", "At <code>t = 10</code> a call gets <code>CircuitOpenError</code> at once. The sick service is not called."),
                f({ ho: "n-act" }, { ho: "1 probe" }, { "op>ho": "e-act" }, "t = 35: 35 - 0 >= 30", "At <code>t = 35</code> the cooldown is over. The next call moves the breaker to <code>HALF_OPEN</code> and is used as a test."),
                f({ op: "n-out" }, { op: "opened_at 35" }, { "ho>op": "e-act" }, "probe -> 503", "The probe fails. One failure is enough in <code>HALF_OPEN</code>: back to <code>OPEN</code>, and the cooldown starts again."),
                f({ op: "n-out" }, { op: "opened_at 35" }, {}, "t = 50: rejected (15 < 30)", "At <code>t = 50</code> only <code>15</code> s have passed since <code>35</code>, so calls still fail fast."),
                f({ ho: "n-act" }, { ho: "1 probe" }, { "op>ho": "e-act" }, "t = 70: 70 - 35 >= 30", "At <code>t = 70</code> another probe is allowed."),
                f({ cl: "n-done" }, { cl: "failures 0" }, { "ho>cl": "e-done" }, "probe -> 200 OK", "<b>Conclusion.</b> The probe works, so the breaker closes and resets the count. It stops calls to a dead service and tests it before trusting it again."),
            ];
        },
    };

    /* ---- 38. q-circuit-breaker-flow ---- */
    VIZ["q-circuit-breaker-flow"] = {
        title: "Downstream Outage: Blind Retries vs Clock-Injected Circuit Breaker",
        legend: [["lg-act", "request"], ["lg-done", "recovered"], ["lg-out", "failed / short-circuit / storm"]],
        options: [
            { value: "cb", label: "Circuit Breaker Decorator" },
            { value: "blind", label: "Blind Retry Loop" },
        ],
        build(opt = "cb") {
            if (opt === "blind") {
                const f = (req, tries, hits, caller, note) => [[["request", req], ["tries", tries], ["downstream calls", hits], ["caller", caller]], note];
                const bad = (n) => Array.from({ length: n }, (_, i) => [`try ${i + 1}: 503`, "is-out"]);
                return rowFrames([
                    f(["none yet"], [["3 per request", ""]], ["0"], ["healthy"], "The downstream service is down. Our code retries every failed call, up to <code>3</code> tries."),
                    f([["request 1", "is-act"]], bad(1), ["1"], ["waiting"], "Request 1, first try: <code>503</code>."),
                    f(["request 1"], bad(2), ["2"], ["waiting"], "It tries again at once. The service is still down."),
                    f(["request 1"], bad(3), [["3", "is-out"]], [["gets an error", "is-out"]], "Third try, same answer. One user request cost <code>3</code> calls and still failed."),
                    f([["request 2", "is-act"]], bad(3), [["6", "is-out"]], [["gets an error", "is-out"]], "Request 2 does the same. <code>2</code> requests, <code>6</code> calls."),
                    f([["100 requests", "is-act"]], ["3 each"], [["300", "is-out"]], ["all fail"], "Under real traffic, <code>100</code> requests become <code>300</code> calls."),
                    f(["more arriving"], ["each waits for timeouts"], ["300 and rising"], [["threads all busy", "is-out"]], "If each try waits <code>2</code> s for a timeout, one request holds a thread for <code>6</code> s. The caller runs out of threads."),
                    f(["more arriving"], ["retries keep coming"], [["3x load on a sick service", "is-out"]], [["outage spreads", "is-out"]], "The service tries to restart and is hit with triple the normal load, so it falls over again."),
                    f(["any"], ["limit them"], ["stop when it is down"], [["fail fast", "is-done"]], "<b>Conclusion.</b> Blind retries make an outage bigger. Put a circuit breaker around them, and retry only brief, safe faults."),
                ]);
            }
            const f = (clock, call, state, hits, out, note) => [[["clock", [clock]], ["call", call], ["breaker", state], ["downstream calls", [hits]], ["result", out]], note];
            const c = (n) => [[`CLOSED, failures ${n}`, "is-done"]];
            const open = [["OPEN, opened_at 0", "is-out"]];
            const none = [["-", "is-ghost"]];
            return rowFrames([
                f("t = 0", none, c(0), "0", none, "The breaker wraps the downstream call. Limit: <code>2</code> failures. Cooldown: <code>30</code> s. The clock is passed in, so a test can set it."),
                f("t = 0", [["call(fail)", "is-act"]], c(0), "1", none, "The first call passes through to the service."),
                f("t = 0", ["call(fail)"], c(1), "1", [["503", "is-out"]], "It fails. The breaker counts <code>1</code> and stays <code>CLOSED</code>."),
                f("t = 0", [["call(fail)", "is-act"]], open, "2", [["503", "is-out"]], "The second failure reaches the limit: <code>OPEN</code>."),
                f("t = 10", [["call(ok)", "is-act"]], open, "2", [["CircuitOpenError", "is-out"]], "At <code>t = 10</code> the call is rejected without touching the service, even though it might work."),
                f("t = 20", ["many more calls"], open, "2", [["all rejected at once", "is-out"]], "Every call in the cooldown fails in microseconds. No thread hangs, and the service gets quiet time."),
                f("t = 35", [["call(ok)", "is-act"]], [["HALF_OPEN", "is-act"]], "2", none, "At <code>t = 35</code>, <code>35 - 0 &gt;= 30</code>. The breaker lets this call through as a probe."),
                f("t = 35", ["probe"], c(0), "3", [["200 OK", "is-done"]], "The probe succeeds, so the state is <code>CLOSED</code> and the count is back to <code>0</code>."),
                f("t = 35", ["normal traffic"], c(0), "3 and counting", [["healthy again", "is-done"]], "<b>Conclusion.</b> The breaker fails fast while the service is down and recovers by itself. In production, allow only one probe and count only faults of the service."),
            ]);
        },
    };

    /* ---- 39. lld-cache-lru-lfu ---- */
    VIZ["lld-cache-lru-lfu"] = {
        title: "O(1) LRU + Lazy TTL Cache Structure",
        legend: [["lg-act", "added / moved to MRU"], ["lg-done", "hit"], ["lg-out", "evicted / expired"]],
        build() {
            const f = (clock, map, list, out, note) => [[["clock", [clock]], ["hash map", map], ["list LRU -> MRU", list], ["result", out]], note];
            const none = [["-", "is-ghost"]];
            const empty = [["empty", "is-ghost"]];
            return rowFrames([
                f("now = 0", empty, empty, none, "A cache with room for <code>2</code> keys. A hash map finds a key; a doubly linked list keeps the order of use."),
                f("now = 0", ["a"], [["a:1 (exp 10)", "is-act"]], none, "<code>put(a, 1, ttl=10)</code>: the entry expires at time <code>10</code>."),
                f("now = 0", ["a", "b"], ["a:1 (exp 10)", ["b:2", "is-act"]], none, "<code>put(b, 2)</code> with no expiry. New entries go to the recent end, so <code>a</code> is now the oldest."),
                f("now = 0", ["a", "b"], ["b:2", ["a:1 (exp 10)", "is-act"]], [["get(a) = 1", "is-done"]], "<code>get(a)</code>: the map jumps to the node, <code>0 &lt; 10</code> so it is alive, and it moves to the recent end. No scanning."),
                f("now = 0", ["a", "c"], ["a:1 (exp 10)", ["c:3", "is-act"]], [["evicted b", "is-out"]], "<code>put(c, 3)</code> on a full cache removes the oldest node, <code>b</code>, from both the list and the map."),
                f("now = 12", ["c"], ["c:3"], [["get(a) = None (expired)", "is-out"]], "At time <code>12</code>, <code>get(a)</code> finds <code>12 &gt;= 10</code>. It deletes the entry and returns nothing. This is <b>lazy</b> expiry."),
                f("now = 20", ["c", "d"], ["c:3", ["d:4 (exp 15, dead)", "is-out"]], [["d is never read", "is-out"]], "Say <code>d</code> was added with expiry <code>15</code> and nobody reads it. It still uses a slot, so a background sweep must remove it."),
                f("now = 20", ["c"], ["c:3"], [["sweep removed d", "is-done"]], "The <b>active</b> sweep checks some entries from time to time and frees expired ones."),
                f("now = 20", ["shard = hash(key) % 16"], ["each shard: own map + list"], ["own lock per shard"], "For many threads, split into shards. Even <code>get</code> changes the list, so a shared read lock is not enough."),
                f("any", ["find: O(1)"], ["move and evict: O(1)"], [["no stale reads", "is-done"]], "<b>Conclusion.</b> Hash map plus linked list gives <code>O(1)</code> LRU. TTL needs the lazy check and the sweep. LFU would evict the least used key instead."),
            ]);
        },
    };

    /* ---- 40. q-cache-lru-vs-lfu ---- */
    VIZ["q-cache-lru-vs-lfu"] = {
        title: "Pluggable Cache (cap=2): LRU vs O(1) LFU Eviction",
        legend: [["lg-act", "added / promoted"], ["lg-done", "kept"], ["lg-out", "evicted / miss"]],
        options: [
            { value: "lfu", label: "O(1) LFU Policy (Scan-Resistant)" },
            { value: "lru", label: "O(1) LRU Policy (Recency)" },
        ],
        build(opt = "lfu") {
            if (opt === "lru") {
                const f = (call, order, out, note) => [[["call", call], ["oldest -> newest", order], ["result", out]], note];
                const none = [["-", "is-ghost"]];
                return rowFrames([
                    f(none, [["empty", "is-ghost"]], none, "LRU keeps only the order of use. When the cache is full, the key used longest ago leaves."),
                    f([["put(k1, 10)", "is-act"]], [["k1:10", "is-act"]], none, "<code>k1</code> is added."),
                    f([["put(k2, 20)", "is-act"]], ["k1:10", ["k2:20", "is-act"]], none, "<code>k2</code> is added at the newest end. The cache is full."),
                    f([["get(k1)", "is-act"]], ["k2:20", ["k1:10", "is-act"]], [["10", "is-done"]], "Reading <code>k1</code> moves it to the newest end. Now <code>k2</code> is the oldest."),
                    f([["put(k3, 30)", "is-act"]], [["k2:20", "is-out"], "k1:10"], [["victim: k2", "is-out"]], "There is no room for <code>k3</code>, so the policy names the oldest key, <code>k2</code>."),
                    f(["put(k3, 30)"], ["k1:10", ["k3:30", "is-act"]], none, "<code>k2</code> is gone and <code>k3</code> goes in."),
                    f([["get(k2), get(k1)", "is-act"]], ["k3:30", ["k1:10", "is-act"]], [["None", "is-out"], ["10", "is-done"]], "<code>k2</code> is a miss. <code>k1</code> is a hit and becomes the newest again."),
                    f([["scan: put(s1), put(s2)", "is-out"]], ["s1", "s2"], [["k3 and the hot k1 evicted", "is-out"]], "Weak spot: a one-time scan over new keys pushes everything out, even the popular <code>k1</code>."),
                    f(["get / put"], ["hash map + linked list"], [["O(1)", "is-done"]], "<b>Conclusion.</b> LRU is simple and fast and fits data that is reused soon, but a scan can flush hot items."),
                ]);
            }
            const f = (call, b3, b2, b1, min, out, note) => [[["call", call], ["freq 3+", b3], ["freq 2", b2], ["freq 1", b1], ["min_freq", [min]], ["result", out]], note];
            const none = [["-", "is-ghost"]];
            return rowFrames([
                f(none, none, none, none, "0", none, "LFU puts each key in a bucket by how often it was used. <code>min_freq</code> points at the lowest bucket in use."),
                f([["put(hot, 1)", "is-act"]], none, none, [["hot", "is-act"]], "1", none, "A new key starts in bucket <code>1</code>, so <code>min_freq = 1</code>."),
                f([["get(hot)", "is-act"]], none, [["hot", "is-act"]], none, "2", [["1", "is-done"]], "The read moves <code>hot</code> to bucket <code>2</code>. Bucket 1 is now empty, so <code>min_freq</code> becomes <code>2</code>."),
                f([["get(hot)", "is-act"]], [["hot (3)", "is-act"]], none, none, "3", [["1", "is-done"]], "One more read: <code>hot</code> has frequency <code>3</code>."),
                f([["put(cold, 2)", "is-act"]], ["hot (3)"], none, [["cold", "is-act"]], "1", none, "<code>cold</code> is new, so it starts in bucket <code>1</code> and <code>min_freq</code> drops back to <code>1</code>. The cache is full."),
                f([["put(new, 3)", "is-act"]], ["hot (3)"], none, [["cold", "is-out"]], "1", [["victim: cold", "is-out"]], "To make room, take the oldest key of bucket <code>min_freq</code>. That is <code>cold</code>, although it was used more recently than <code>hot</code>."),
                f(["put(new, 3)"], ["hot (3)"], none, [["new", "is-act"]], "1", none, "<code>new</code> enters bucket <code>1</code>. Each step moved only a few links: <code>O(1)</code>."),
                f([["get(hot), get(cold), get(new)", "is-act"]], ["hot (4)"], [["new", "is-act"]], none, "2", [["1", "is-done"], ["None", "is-out"], ["3", "is-done"]], "<code>hot</code> and <code>new</code> are hits, <code>cold</code> is a miss. <code>new</code> moves to bucket 2, so <code>min_freq</code> is <code>2</code>."),
                f(["same calls on LRU"], [["LRU would evict hot", "is-out"]], none, none, "-", [["get(hot) = None", "is-out"]], "Compare: at <code>put(new)</code>, LRU looks only at recency. <code>hot</code> was touched before <code>cold</code> arrived, so LRU would throw <code>hot</code> away."),
                f(["pluggable policy"], ["hot keys stay"], none, ["new keys leave first"], "tracked", [["cache code unchanged", "is-done"]], "<b>Conclusion.</b> LFU keeps popular keys through bursts of new ones. It fits the same policy interface as LRU."),
            ]);
        },
    };

    /* ---- 41. lld-rate-limiter-algos ---- */
    VIZ["lld-rate-limiter-algos"] = {
        title: "Lazy Token Bucket (cap=2, rate=0.5/s, Monotonic Clock)",
        legend: [["lg-act", "request / refill"], ["lg-done", "allowed"], ["lg-out", "throttled + retry_after"]],
        build() {
            const f = (t, tokens, last, req, note) => [[["clock", [`t = ${t}`]], ["bucket (cap 2)", tokens], ["last_ts", [last]], ["request", req]], note];
            const full = [["token", "is-done"], ["token", "is-done"]];
            const one = [["token", "is-done"], ["empty", "is-ghost"]];
            const none = [["empty", "is-ghost"], ["empty", "is-ghost"]];
            return rowFrames([
                f("0.0", full, "0.0", [["waiting", "is-ghost"]], "A new key gets a full bucket: <code>2</code> tokens. It refills at <code>0.5</code> tokens per second, and each request costs <code>1</code> token."),
                f("0.0", full, "0.0", [["Req 1", "is-act"]], "<b>Req 1</b> arrives. Refill first: <code>min(2, 2 + 0 * 0.5) = 2</code>. There is at least <code>1</code> token."),
                f("0.0", one, "0.0", [["Req 1: ALLOW (rem=1)", "is-done"]], "Take <code>1</code> token and allow. The bucket holds <code>1</code>."),
                f("0.0", none, "0.0", [["Req 2: ALLOW (rem=0)", "is-done"]], "<b>Req 2</b> arrives in the same instant. A burst is fine while tokens last: <code>1 - 1 = 0</code>."),
                f("0.0", none, "0.0", [["Req 3: DENY (retry_after=2.0s)", "is-out"]], "<b>Req 3</b> finds <code>0</code> tokens. Reject it and say when to retry: <code>retry_after = (1 - 0) / 0.5 = 2.0s</code>."),
                f("2.0", none, "0.0", [["Req 4", "is-act"]], "Two seconds pass. No background timer ran, so the stored values are unchanged. They are only updated when a request arrives."),
                f("2.0", [["refilled", "is-act"], ["empty", "is-ghost"]], "2.0", [["Req 4", "is-act"]], "<b>Lazy refill</b> on arrival: <code>min(2, 0 + (2.0 - 0.0) * 0.5) = 1.0</code> token."),
                f("2.0", none, "2.0", [["Req 4: ALLOW (rem=0)", "is-done"]], "<code>1.0 &gt;= 1</code>, so Req 4 is allowed and the bucket is empty again."),
                f("100.0", full, "100.0", [["idle for 98s", "is-cmp"]], "After a long quiet time the formula gives <code>0 + 98 * 0.5 = 49</code>, but <code>min(cap, ...)</code> keeps only <code>2</code>. Idle time cannot build a huge burst."),
                f("100.0", full, "100.0", [["monotonic clock only", "is-done"]], "<b>Conclusion.</b> Refill lazily from a monotonic clock: <code>O(1)</code> time and memory per key, short bursts up to <code>2</code>, and a long-term rate of <code>0.5/s</code> with no timer threads."),
            ]);
        },
    };

    /* ---- 42. q-rate-limiter-compare ---- */
    VIZ["q-rate-limiter-compare"] = {
        title: "Rate Limiter Strategies: Token Bucket vs Sliding Window Log",
        legend: [["lg-act", "evaluating"], ["lg-done", "ALLOW"], ["lg-out", "DENY"]],
        options: [
            { value: "tb", label: "Token Bucket O(1) Space" },
            { value: "sw", label: "Sliding Window Log (Exact)" },
        ],
        build(opt = "tb") {
            const at = (t) => t / 1.2;
            const ticks = [0, 0.4, 0.9, 1.2].map((t) => ({ at: at(t), label: `${t.toFixed(1)}s` }));
            const mk = (t, label, state) => ({ at: at(t), label, state });
            const f = (lane, marks, now, rows, note) => ({ stage: stackHTML(timelineHTML(540, [{ label: lane, marks }], ticks, at(now)), rowsHTML(rows)), note });
            if (opt === "sw") {
                const a = mk(0, "OK", "n-done"), b = mk(0.4, "OK", "n-done"), c = mk(0.9, "NO", "n-out"), d = mk(1.05, "OK", "n-done");
                const log = (items, extra) => [["log (limit 2)", items], ["window 1.0s", [extra]]];
                return [
                    f("u1 calls", [], 0, log([["empty", "is-ghost"]], "no calls yet"), "Rule: at most <code>2</code> allowed calls in any <code>1.0s</code>. The limiter stores one timestamp for every allowed call."),
                    f("u1 calls", [mk(0, "?", "n-act")], 0, log([["empty", "is-ghost"]], ["cutoff = -1.0", "is-act"]), "<code>t=0.0</code>: first drop timestamps <code>&lt;= now - 1.0</code>. The log is empty, so its size <code>0</code> is below <code>2</code>."),
                    f("u1 calls", [a], 0, log([["0.0", "is-done"]], ["ALLOW", "is-done"]), "Allow and append <code>0.0</code>."),
                    f("u1 calls", [a, b], 0.4, log([["0.0"], ["0.4", "is-done"]], ["ALLOW", "is-done"]), "<code>t=0.4</code>: nothing is old enough to drop. Size <code>1 &lt; 2</code>, so allow and append <code>0.4</code>."),
                    f("u1 calls", [a, b, mk(0.9, "?", "n-act")], 0.9, log([["0.0", "is-cmp"], ["0.4", "is-cmp"]], ["cutoff = -0.1", "is-act"]), "<code>t=0.9</code>: the cutoff is <code>-0.1</code>, so both entries are still inside the window."),
                    f("u1 calls", [a, b, c], 0.9, log([["0.0"], ["0.4"]], ["DENY", "is-out"]), "Size <code>2</code> equals the limit, so <code>DENY</code>. A denied call is <b>not</b> added to the log."),
                    f("u1 calls", [a, b, c, mk(1.05, "?", "n-act")], 1.05, log([["0.0", "is-out"], ["0.4"]], ["cutoff = 0.05", "is-act"]), "<code>t=1.05</code>: the cutoff is now <code>0.05</code>. <code>0.0 &lt;= 0.05</code>, so <code>popleft()</code> removes it."),
                    f("u1 calls", [a, b, c, d], 1.05, log([["0.4"], ["1.05", "is-done"]], ["ALLOW", "is-done"]), "Size is <code>1 &lt; 2</code>, so allow and append <code>1.05</code>. Results: <code>[True, True, False, True]</code>."),
                    f("u1 calls", [a, b, c, d], 1.05, [["strength", [["exact rolling window", "is-done"]]], ["cost", [["O(limit) memory per key", "is-cmp"]]]], "<b>Conclusion.</b> The sliding log is exact: no burst can slip over a window edge. The price is one stored timestamp per allowed call, so <code>O(limit)</code> memory per key."),
                ];
            }
            const a = mk(0, "OK", "n-done"), b = mk(0.1, "OK", "n-done"), c = mk(0.2, "NO", "n-out"), d = mk(1.2, "OK", "n-done");
            const st = (tokens, last, res) => [["tokens (cap 2)", [tokens]], ["last_ts", [last]], ["result", [res]]];
            return [
                f("u1 calls", [], 0, st("2.0", "-", ["no calls yet", "is-ghost"]), "Capacity <code>2</code>, refill <code>1</code> token per second. A new key starts full. Only two numbers are stored per key."),
                f("u1 calls", [mk(0, "?", "n-act")], 0, st(["2.0", "is-act"], "0.0", ["checking", "is-act"]), "<code>t=0.0</code>: refill adds nothing and there are <code>2.0</code> tokens, which is at least <code>1</code>."),
                f("u1 calls", [a], 0, st("1.0", "0.0", ["ALLOW", "is-done"]), "Spend <code>1</code> token: <code>1.0</code> left."),
                f("u1 calls", [a, b], 0.1, st(["0.1", "is-act"], "0.1", ["ALLOW", "is-done"]), "<code>t=0.1</code>: refill gives <code>1.0 + 0.1 = 1.1</code>. Spend <code>1</code>, leaving <code>0.1</code>. This is the allowed burst."),
                f("u1 calls", [a, b, mk(0.2, "?", "n-act")], 0.2, st(["0.2", "is-act"], "0.2", ["checking", "is-act"]), "<code>t=0.2</code>: refill gives only <code>0.1 + 0.1 = 0.2</code> tokens."),
                f("u1 calls", [a, b, c], 0.2, st("0.2", "0.2", ["DENY", "is-out"]), "<code>0.2 &lt; 1</code>, so <code>DENY</code>. The partial token is kept, and <code>1</code> token will be ready <code>0.8s</code> later."),
                f("u1 calls", [a, b, c, mk(1.2, "?", "n-act")], 1.2, st(["1.2", "is-act"], "1.2", ["checking", "is-act"]), "<code>t=1.2</code>: refill gives <code>0.2 + 1.0 * 1 = 1.2</code> tokens. No timer was needed."),
                f("u1 calls", [a, b, c, d], 1.2, st("0.2", "1.2", ["ALLOW", "is-done"]), "Allow and keep <code>0.2</code>. Results: <code>[True, True, False, True]</code>."),
                f("u1 calls", [a, b, c, d], 1.2, [["Token Bucket", [["O(1) memory per key", "is-done"], ["allows short bursts", "is-done"]]], ["Sliding Log", [["O(limit) memory", "is-cmp"], ["exact window", "is-cmp"]]]], "<b>Conclusion.</b> Token Bucket keeps <code>O(1)</code> memory and allows controlled bursts. Pick the sliding log only when the window must be exact."),
            ];
        },
    };

    /* ---- 43. lld-async-logger-pipeline ---- */
    VIZ["lld-async-logger-pipeline"] = {
        title: "Asynchronous Structured Logging Pipeline",
        legend: [["lg-act", "flowing record"], ["lg-done", "written"], ["lg-out", "filtered / failed"]],
        build() {
            const N = {
                app: { x: 14, y: 74, w: 100, h: 46, label: "App Thread" },
                flt: { x: 148, y: 74, w: 100, h: 46, label: "LevelFilter", sub: "min=INFO" },
                buf: { x: 282, y: 74, w: 108, h: 46, label: "BoundedQueue", sub: "empty" },
                s1: { x: 426, y: 24, w: 108, h: 42, label: "ConsoleSink", sub: "INFO+" },
                s2: { x: 426, y: 122, w: 108, h: 42, label: "AlertSink", sub: "ERROR+" },
            };
            const E = [
                { a: "app", b: "flt" }, { a: "flt", b: "buf" }, { a: "buf", b: "s1" }, { a: "buf", b: "s2" },
            ];
            return sceneFrames(548, 195, N, E, [
                [{}, "A log call passes four parts: <b>filter</b>, <b>queue</b>, then the <b>sinks</b>. The app thread only does the first two. A background flusher does the slow writing."],
                [{ n: { app: "n-act", flt: "n-act" }, e: { "app>flt": "e-act" } }, "The app calls <code>debug('trace')</code>. The filter compares <code>DEBUG</code> with the minimum level <code>INFO</code>."],
                [{ n: { app: "n-act", flt: "n-out" }, e: { "app>flt": "e-done" }, sub: { flt: "DEBUG dropped" } }, "<code>DEBUG</code> is below <code>INFO</code>, so it is dropped here. No string is formatted and nothing is queued."],
                [{ n: { app: "n-act", flt: "n-done", buf: "n-act" }, e: { "flt>buf": "e-act" }, sub: { buf: "[INFO]" } }, "<code>info('order placed')</code> passes. An immutable <code>LogRecord</code> goes into the queue in microseconds."],
                [{ n: { app: "n-act", flt: "n-done", buf: "n-act" }, e: { "app>flt": "e-done", "flt>buf": "e-act" }, sub: { buf: "[INFO, ERROR]" } }, "<code>error('disk full')</code> is queued too. The app thread returns at once and does not wait for any disk or network."],
                [{ n: { buf: "n-act", s1: "n-done" }, e: { "buf>s1": "e-act" }, sub: { buf: "[ERROR]" } }, "The background flusher takes the <code>INFO</code> record first. <code>ConsoleSink</code> writes it. <code>AlertSink</code> skips it because it accepts only <code>ERROR+</code>."],
                [{ n: { buf: "n-act", s1: "n-done", s2: "n-act" }, e: { "buf>s1": "e-done", "buf>s2": "e-act" }, sub: { buf: "empty" } }, "The <code>ERROR</code> record goes to <b>both</b> sinks, because it meets both minimum levels."],
                [{ n: { buf: "n-idle", s1: "n-done", s2: "n-out" }, e: { "buf>s1": "e-done" }, sub: { s2: "network fails" } }, "Suppose the alert collector is down. The flusher catches that sink's error, so <code>ConsoleSink</code> and the app keep working."],
                [{ n: { app: "n-act", flt: "n-done", buf: "n-out" }, e: { "flt>buf": "e-act" }, sub: { buf: "full, dropped=1" } }, "During a log storm the queue fills up. A new <code>INFO</code> is dropped and counted. The app is never blocked and memory cannot grow without limit."],
                [{ n: { app: "n-done", flt: "n-done", buf: "n-done", s1: "n-done", s2: "n-done" }, sub: { buf: "flushed" } }, "<b>Conclusion.</b> Filter early, queue fast and write in the background. A bounded queue with a drop policy and a flush on shutdown keeps slow sinks away from request latency."],
            ]);
        },
    };

    /* ---- 44. q-async-logger-drop ---- */
    VIZ["q-async-logger-drop"] = {
        title: "Bounded Async Logger (cap=2): Error-Preserving Overload Policy",
        legend: [["lg-act", "incoming"], ["lg-done", "written / kept"], ["lg-out", "dropped / blocked"]],
        options: [
            { value: "async", label: "Priority-Aware Bounded Buffer" },
            { value: "sync", label: "Synchronous Direct Dispatch" },
        ],
        build(opt = "async") {
            if (opt === "sync") {
                const f = (call, caller, written, note) => [[["call", call], ["caller thread", [caller]], ["written", written]], note];
                const nil = [["nothing yet", "is-ghost"]];
                const i = ["INFO:boot", "is-done"], e = ["ERROR:boom", "is-done"];
                return rowFrames([
                    f([["none", "is-ghost"]], ["free", "is-done"], nil, "A synchronous logger has no queue. <code>log()</code> writes to every sink on the thread that called it. Suppose a disk sink takes <code>15ms</code> and a remote sink <code>200ms</code>."),
                    f([["log INFO boot", "is-act"]], ["writing to disk", "is-cmp"], nil, "The request thread calls <code>log(\"INFO\", \"boot\")</code> and starts the disk write itself."),
                    f([["log INFO boot", "is-act"]], ["waited 15ms", "is-cmp"], [i], "Only after the line is on disk can the thread go back to the user's request."),
                    f([["log ERROR boom", "is-act"]], ["writing to disk", "is-cmp"], [i], "Next call: <code>log(\"ERROR\", \"boom\")</code>. First the disk again."),
                    f([["log ERROR boom", "is-act"]], ["blocked on HTTP 200ms", "is-out"], [i], "Then the remote collector. The caller sits idle for <code>200ms</code>, added directly to the response time."),
                    f([["log ERROR boom", "is-act"]], ["waited 215ms", "is-out"], [i, e], "The line is written, after <code>15 + 200 = 215ms</code> of waiting."),
                    f([["100 requests log", "is-cmp"]], ["threads pile up", "is-out"], [i, e], "If the collector slows down during an incident, every request that logs gets stuck behind it. Logging now causes the outage."),
                    f([["done", "is-ghost"]], ["coupled to slowest sink", "is-out"], [i, e], "<b>Conclusion.</b> Synchronous logging drops nothing, but the request is only as fast as the slowest sink. Latency-sensitive services need a bounded async buffer."),
                ]);
            }
            const f = (inc, buf, dropped, written, note) => [[["incoming", inc], ["buffer (cap 2)", buf], ["dropped", [dropped]], ["written", written]], note];
            const none = [["-", "is-ghost"]];
            const nil = [["nothing yet", "is-ghost"]];
            const free = ["free", "is-ghost"];
            const r1 = ["INFO:req-1"], r2 = ["INFO:req-2"], er = ["ERROR:db-err", "is-done"];
            return rowFrames([
                f(none, [free, free], "0", nil, "The buffer holds at most <code>2</code> records, so memory is bounded. Nothing is written until <code>flush()</code> runs."),
                f([["INFO:req-1", "is-act"]], [r1, free], "0", nil, "<code>INFO:req-1</code> arrives. There is room, so it is stored and the caller returns at once."),
                f([["INFO:req-2", "is-act"]], [r1, r2], "0", nil, "<code>INFO:req-2</code> takes the last slot. The buffer is now full."),
                f([["INFO:req-3", "is-out"]], [r1, r2], ["1", "is-out"], nil, "<code>INFO:req-3</code> finds no room. It is below <code>ERROR</code>, so drop it and count it. The caller is not blocked."),
                f([["ERROR:db-err", "is-act"]], [["INFO:req-1", "is-cmp"], r2], "1", nil, "<code>ERROR:db-err</code> also finds the buffer full. It is too important to drop, so look for the oldest record below <code>ERROR</code>."),
                f([["ERROR:db-err", "is-act"]], [r2, free], ["2", "is-out"], nil, "Evict <code>INFO:req-1</code>. That is a second dropped record."),
                f(none, [r2, er], "2", nil, "Store <code>ERROR:db-err</code>. If both slots already held errors, the new one would have to be dropped and counted."),
                f(none, [er, free], "2", [["INFO:req-2", "is-done"]], "<code>flush()</code> pops in arrival order. <code>INFO:req-2</code> goes to the sinks first."),
                f(none, [free, free], "2", [["INFO:req-2", "is-done"], er], "Then <code>ERROR:db-err</code>. A failing sink is caught, so it cannot stop the drain."),
                f(none, [free, free], ["2 (reported)", "is-cmp"], [["INFO:req-2", "is-done"], er], "<b>Conclusion.</b> A priority-aware bounded buffer never blocks the caller or runs out of memory, and it keeps the <code>ERROR</code> while <code>2</code> INFO lines are dropped."),
            ]);
        },
    };

    /* ---- 45. lld-task-scheduler-heap ---- */
    VIZ["lld-task-scheduler-heap"] = {
        title: "Min-Heap Task Scheduler with O(1) Lazy Tombstone Cancellation",
        legend: [["lg-act", "popped / due"], ["lg-done", "executed"], ["lg-out", "cancelled tombstone"]],
        build() {
            const f = (now, heap, disp, out, note) => [[["clock", [`now = ${now}`]], ["min-heap", heap], ["dispatcher", [disp]], ["executed", out]], note];
            const nil = [["nothing yet", "is-ghost"]];
            const dead = ["(8, cancel-me) X", "is-out"];
            const p5 = ["ping@5", "is-done"], p15 = ["ping@15", "is-done"];
            return rowFrames([
                f(0, [["empty", "is-ghost"]], ["waiting", "is-ghost"], nil, "Jobs live in a min-heap ordered by <code>run_at</code>, so the next job due is always at <code>heap[0]</code>."),
                f(0, [["(8, cancel-me)", "is-act"]], ["wait 8s", "is-act"], nil, "Schedule <code>cancel-me</code> for <code>t=8</code>. The dispatcher sleeps with <code>cond.wait(8)</code> and does not busy-loop."),
                f(0, [["(5, ping)", "is-act"], ["(8, cancel-me)"]], ["notify: wait 5s", "is-act"], nil, "Schedule <code>ping</code> for <code>t=5</code>, repeating every <code>10</code>. It becomes <code>heap[0]</code>, so <code>cond.notify()</code> wakes the dispatcher to shorten its sleep."),
                f(1, [["(5, ping)"], dead], ["still waiting", "is-ghost"], nil, "<code>cancel()</code> only sets <code>cancelled = True</code>. That is <code>O(1)</code>. The entry stays in the heap as a <b>tombstone</b>."),
                f(16, [["(5, ping)", "is-act"], dead], ["pop ping@5", "is-act"], nil, "Now advance to <code>t=16</code> in one call. <code>heap[0].run_at = 5 &lt;= 16</code>, so pop it and hand it to a worker thread."),
                f(16, [dead, ["(15, ping)", "is-act"]], ["reschedule", "is-act"], [p5], "<code>ping</code> ran. It is fixed-rate, so push it again at <code>5 + 10 = 15</code>."),
                f(16, [["(15, ping)"]], ["discard tombstone", "is-out"], [p5], "Next is <code>(8, cancel-me)</code>. Its flag is set, so throw it away without running it."),
                f(16, [["(25, ping)", "is-act"]], ["pop ping@15", "is-act"], [p5, p15], "<code>15 &lt;= 16</code>, so <code>ping</code> runs again and is rescheduled at <code>25</code>."),
                f(16, [["(25, ping)"]], ["wait 9s", "is-done"], [p5, p15], "<code>heap[0].run_at = 25 &gt; 16</code>. Nothing else is due, so sleep for <code>25 - 16 = 9</code> seconds."),
                f(16, [["(25, ping)"]], ["idle, no polling", "is-done"], [p5, p15], "<b>Conclusion.</b> A min-heap gives <code>O(log N)</code> insert and pop, a condition wait avoids polling, and tombstones make cancel <code>O(1)</code>."),
            ]);
        },
    };

    /* ---- 46. q-scheduler-heap-recurrence ---- */
    VIZ["q-scheduler-heap-recurrence"] = {
        title: "Fixed-Rate vs Fixed-Delay Scheduling (period=10, duration=3)",
        legend: [["lg-act", "popped now"], ["lg-done", "already run"], ["lg-cmp", "just pushed / checked"], ["lg-out", "cancelled / wasted"]],
        options: [
            { value: "heap", label: "Min-Heap: Rate vs Delay" },
            { value: "linear", label: "Linear Scan Poll O(N)" },
        ],
        build(opt = "heap") {
            if (opt === "linear") {
                const f = (tick, b, a, c, checks, out, note) => [[["tick", [tick]], ["unsorted list", [b, a, c]], ["tasks checked", [checks]], ["run_due returns", out]], note];
                const B = ["(10, B)"], A = ["(5, A)"], C = ["(20, C)"];
                const nil = [["nothing yet", "is-ghost"]];
                const dB = ["(10, B) done", "is-done"], dA = ["(5, A) done", "is-done"];
                return rowFrames([
                    f("start", B, A, C, "0", nil, "The simple version keeps tasks in a plain list, in the order they were added: <code>B</code> at 10, <code>A</code> at 5, <code>C</code> at 20."),
                    f("run_due(12)", ["(10, B)", "is-act"], A, C, "1", nil, "Check <code>B</code>: <code>10 &lt;= 12</code>, so it is due."),
                    f("run_due(12)", dB, ["(5, A)", "is-act"], C, "2", nil, "Check <code>A</code>: <code>5 &lt;= 12</code>, also due."),
                    f("run_due(12)", dB, dA, ["(20, C)", "is-cmp"], "3", nil, "Check <code>C</code>: <code>20 &gt; 12</code>, not due. The scan had to look anyway."),
                    f("run_due(12)", dB, dA, C, "3", [["A", "is-done"], ["B", "is-done"]], "Sort the due tasks by <code>run_at</code> and return <code>['A', 'B']</code>."),
                    f("run_due(13)", ["(10, B) done", "is-out"], ["(5, A) done", "is-out"], ["(20, C)", "is-cmp"], ["3 more, 0 due", "is-out"], [["empty", "is-ghost"]], "One second later nothing is due, yet all <code>3</code> entries are checked again, even the finished ones."),
                    f("every tick", B, A, C, ["100,000 jobs = 100,000 checks", "is-out"], [["mostly empty", "is-ghost"]], "With <code>100,000</code> registered jobs, each tick costs <code>100,000</code> checks: <code>O(N)</code> even when the answer is empty."),
                    f("min-heap", ["heap[0] = (5, A)", "is-done"], ["(10, B)"], ["(20, C)"], ["peek 1", "is-done"], [["only due jobs popped", "is-done"]], "A min-heap keeps the earliest job first. One peek at <code>heap[0]</code> tells whether anything is due."),
                    f("summary", ["scan: O(N) per tick", "is-out"], ["heap peek: O(1)", "is-done"], ["heap pop: O(log N)", "is-done"], ["heap wins at scale", "is-done"], [["A, B", "is-done"]], "<b>Conclusion.</b> A linear scan is fine for a few tasks, but it pays for every task on every tick. A min-heap pays only for the jobs that are due."),
                ]);
            }
            const at = (t) => t / 23;
            const ticks = [0, 10, 13, 20].map((t) => ({ at: at(t), label: `t=${t}` }));
            const marks = (list, act) => list.map((t) => ({ at: at(t), width: at(3), label: String(t), state: t === act ? "n-act" : "n-done" }));
            const f = (rate, delay, rAct, dAct, now, heap, note) => ({ stage: stackHTML(timelineHTML(540, [{ label: "fixed_rate", marks: marks(rate, rAct) }, { label: "fixed_delay", marks: marks(delay, dAct) }], ticks, at(now)), rowsHTML([["heap", heap]])), note });
            const ghost = ["(5, ghost) X", "is-out"];
            return [
                f([], [], null, null, 0, [["(0, rate)"], ["(0, delay)"], ghost], "Two repeating jobs start at <code>t=0</code>. Each takes <code>3</code> and has period <code>10</code>. A third job, <code>ghost</code>, was set for <code>t=5</code> and then cancelled."),
                f([0], [], 0, null, 0, [["(0, delay)", "is-act"], ghost, ["(10, rate)", "is-cmp"]], "<code>run_until(20)</code> pops <code>rate@0</code>. Fixed-rate uses the <b>scheduled</b> time: next is <code>0 + 10 = 10</code>."),
                f([0], [0], null, 0, 0, [ghost, ["(10, rate)"], ["(13, delay)", "is-cmp"]], "Pop <code>delay@0</code>. Fixed-delay uses the <b>finish</b> time: next is <code>0 + 3 + 10 = 13</code>."),
                f([0], [0], null, null, 5, [["(10, rate)"], ["(13, delay)"]], "Next is <code>ghost@5</code>. It is marked cancelled, so it is popped and dropped without running."),
                f([0, 10], [0], 10, null, 10, [["(13, delay)"], ["(20, rate)", "is-cmp"]], "Pop <code>rate@10</code>. Schedule the next run at <code>10 + 10 = 20</code>."),
                f([0, 10], [0, 13], null, 13, 13, [["(20, rate)"], ["(26, delay)", "is-cmp"]], "Pop <code>delay@13</code>. It finishes at <code>16</code>, so the next run is <code>16 + 10 = 26</code>."),
                f([0, 10, 20], [0, 13], 20, null, 20, [["(26, delay)"], ["(30, rate)", "is-cmp"]], "Pop <code>rate@20</code>, because <code>20 &lt;= 20</code>. Its next run is <code>30</code>."),
                f([0, 10, 20], [0, 13], null, null, 20, [["(26, delay)", "is-cmp"], ["(30, rate)"]], "<code>heap[0]</code> is at <code>26 &gt; 20</code>, so stop. Runs: <code>rate@0, delay@0, rate@10, delay@13, rate@20</code>."),
                f([0, 10, 20], [0, 13], null, null, 20, [["rate gap: 7 idle", "is-cmp"], ["delay gap: 10 idle", "is-cmp"]], "Compare the gaps. Fixed-rate starts every <code>10</code>, leaving <code>7</code> idle. Fixed-delay always rests a full <code>10</code> after finishing, so it drifts later."),
                f([0, 10, 20], [0, 13], null, null, 20, [["rate: steady cadence", "is-done"], ["delay: no overlap", "is-done"]], "<b>Conclusion.</b> Use fixed-rate to keep a steady clock cadence and fixed-delay to guarantee a gap after slow runs. The heap handles both and skips cancelled jobs lazily."),
            ];
        },
    };

    /* ---- 47. lld-pubsub-offsets ---- */
    VIZ["lld-pubsub-offsets"] = {
        title: "Append-Only Topic Log with Independent Group Offsets & Replay",
        legend: [["lg-act", "being read"], ["lg-done", "consumed"], ["lg-cmp", "just published"]],
        build() {
            const f = (log, marks, tags, email, bill, got, note) => ({ stage: stackHTML(taggedCells(log, marks, tags), rowsHTML([["email offset", [email]], ["billing offset", [bill]], ["returned", [got]]])), note });
            const all = ["O1", "O2", "O3"];
            const idle = ["-", "is-ghost"];
            return [
                f(["O1"], { 0: "is-cmp" }, { 0: "email,bill" }, "0", "0", idle, "Publishing appends to the topic log. <code>O1</code> gets index <code>0</code>. Two groups, <code>email</code> and <code>billing</code>, each keep a bookmark called the <b>offset</b>."),
                f(all, { 1: "is-cmp", 2: "is-cmp" }, { 0: "email,bill" }, "0", "0", idle, "<code>O2</code> and <code>O3</code> are appended. Old entries never change, and the publisher does not wait for any reader."),
                f(all, { 0: "is-active", 1: "is-active" }, { 0: "email,bill" }, ["0", "is-act"], "0", idle, "<code>poll(\"email\", 2)</code> reads two messages starting at email's offset <code>0</code>."),
                f(all, { 0: "is-done", 1: "is-done" }, { 0: "bill", 2: "email" }, ["2", "is-done"], "0", ["email: O1, O2", "is-done"], "Only email's offset moves to <code>2</code>. The log is untouched and billing stays at <code>0</code>."),
                f(all, { 0: "is-active" }, { 0: "bill", 2: "email" }, "2", ["0", "is-act"], idle, "<code>poll(\"billing\", 1)</code> is a slower group. It starts from its own offset <code>0</code>."),
                f(all, { 0: "is-done" }, { 1: "bill", 2: "email" }, "2", ["1", "is-done"], ["billing: O1", "is-done"], "Billing gets <code>O1</code> too: every group receives every message. Its offset becomes <code>1</code>."),
                f(all, {}, { 0: "email", 1: "bill" }, ["0 (reset)", "is-act"], "1", idle, "A bug in the email sender is fixed, so we call <code>reset_offset(\"email\", 0)</code>. Only the bookmark moves back."),
                f(all, { 0: "is-active" }, { 0: "email", 1: "bill" }, ["0", "is-act"], "1", idle, "<code>poll(\"email\", 1)</code> reads from index <code>0</code> again. The message is still there."),
                f(all, { 0: "is-done" }, { 1: "email,bill" }, ["1", "is-done"], "1", ["email: O1", "is-done"], "<code>O1</code> is replayed to email, and its offset moves to <code>1</code>. Billing was not affected."),
                f(all, {}, { 1: "email,bill" }, "1", "1", ["replay + fan-out", "is-done"], "<b>Conclusion.</b> Keep messages in an append-only log and let each group own its offset. Slow readers never block others, and replay is just moving a number."),
            ];
        },
    };

    /* ---- 48. q-pubsub-dlq-offsets ---- */
    VIZ["q-pubsub-dlq-offsets"] = {
        title: "Pub/Sub Poison Pill: Direct Push vs Offset Broker + DLQ",
        legend: [["lg-act", "processing"], ["lg-done", "delivered"], ["lg-out", "failed / lost / DLQ"]],
        options: [
            { value: "dlq", label: "Offset Broker + Retries + DLQ" },
            { value: "push", label: "Direct Push Observer" },
        ],
        build(opt = "dlq") {
            if (opt === "push") {
                const f = (pub, subs, got, note) => [[["publish", [pub]], ["subscribers", subs], ["outcome", [got]]], note];
                const no = [["none", "is-ghost"]];
                const one = [["seen.append", "is-done"]];
                const two = [["handler A", "is-cmp"], ["handler B (audit)"]];
                return rowFrames([
                    f(["-", "is-ghost"], no, ["-", "is-ghost"], "A push bus only keeps a list of callbacks. <code>publish</code> calls each one now and stores nothing."),
                    f(["missed-before-sub", "is-act"], no, ["LOST", "is-out"], "A message is published before anyone subscribes. The loop runs over an empty list, so it is gone for good."),
                    f(["-", "is-ghost"], one, ["subscribed late", "is-cmp"], "A subscriber joins. There is no log, so it cannot ask for what it missed."),
                    f(["live-msg", "is-act"], one, ["delivered", "is-done"], "Only listeners attached at this moment receive <code>live-msg</code>. So <code>seen = [\"live-msg\"]</code>."),
                    f(["-", "is-ghost"], two, ["two handlers", "is-cmp"], "Now picture another topic with two handlers: A processes payments, B writes the audit trail."),
                    f(["POISON", "is-act"], [["handler A: raises", "is-out"], ["handler B (audit)"]], ["exception", "is-out"], "<code>POISON</code> is published and handler A throws while the loop is calling it."),
                    f(["POISON", "is-out"], [["handler A: raises", "is-out"], ["handler B: skipped", "is-out"]], ["loop aborted", "is-out"], "The exception leaves <code>publish</code>. Handler B never runs, and the publisher gets another module's error."),
                    f(["after restart", "is-cmp"], two, ["no retry, no DLQ, no replay", "is-out"], "Nothing recorded the failed message, so it cannot be retried, inspected or replayed."),
                    f(["-", "is-ghost"], two, ["fine for UI events only", "is-cmp"], "<b>Conclusion.</b> Direct push is fine for simple in-process events. Pipelines that must not lose work need a log, offsets, retries and a DLQ."),
                ]);
            }
            const log = ["OK-1", "PILL", "OK-2"];
            const f = (marks, tags, offset, tries, got, dlq, note) => ({ stage: stackHTML(taggedCells(log, marks, tags), rowsHTML([["ledger offset", [offset]], ["attempt", [tries]]]), panesHTML([{ title: "Delivered", items: got.map((t) => ({ text: t, cls: "is-done" })) }, { title: "Dead-Letter Queue", items: dlq.map((t) => ({ text: t, cls: "is-out" })) }])), note });
            const no = ["-", "is-ghost"];
            const dq = ["(1, POISON)"];
            return [
                f({}, { 0: "pos" }, "0", no, [], [], "Three messages sit in the log. Group <code>ledger</code> starts at offset <code>0</code>, with <code>max_attempts = 2</code>."),
                f({ 0: "is-active" }, { 0: "pos" }, "0", ["1 of 2", "is-act"], [], [], "<code>drain</code> calls the handler with <code>OK-1</code>."),
                f({ 0: "is-done" }, { 1: "pos" }, "1", no, ["OK-1"], [], "It succeeds. <code>OK-1</code> is delivered and the position moves to <code>1</code>."),
                f({ 0: "is-done", 1: "is-active" }, { 1: "try 1" }, "1", ["1 of 2: raises", "is-out"], ["OK-1"], [], "<code>POISON</code> (the poison pill, shown as <code>PILL</code>) makes the handler raise. The position does not move yet."),
                f({ 0: "is-done", 1: "is-out" }, { 1: "try 2" }, "1", ["2 of 2: raises", "is-out"], ["OK-1"], [], "Retry once. It fails again, so the retry budget is used up. Without a limit this would repeat forever and block <code>OK-2</code>."),
                f({ 0: "is-done", 1: "is-out" }, { 2: "pos" }, ["2", "is-act"], no, ["OK-1"], dq, "Store offset, message and error in the <b>DLQ</b>, then step past it: position <code>2</code>."),
                f({ 0: "is-done", 1: "is-out", 2: "is-active" }, { 2: "pos" }, "2", ["1 of 2", "is-act"], ["OK-1"], dq, "<code>OK-2</code> is processed. The bad message no longer stands in its way."),
                f({ 0: "is-done", 1: "is-out", 2: "is-done" }, {}, ["3 (saved)", "is-done"], no, ["OK-1", "OK-2"], dq, "Position <code>3</code> is saved. <code>drain</code> returns <code>['OK-1', 'OK-2']</code> and the DLQ holds offset <code>1</code> for a person to inspect."),
                f({ 0: "is-done", 1: "is-out", 2: "is-done" }, {}, "3", no, ["OK-1", "OK-2"], dq, "<b>Conclusion.</b> A retry limit plus a DLQ isolates a corrupt message, so healthy traffic never stalls. The log and offsets still allow replay later."),
            ];
        },
    };

    /* ---- 49. lld-rules-spec-pipeline ---- */
    VIZ["lld-rules-spec-pipeline"] = {
        title: "Composable Specification Tree (AND / OR / NOT)",
        legend: [["lg-act", "evaluating node"], ["lg-done", "True"], ["lg-out", "False"]],
        build() {
            const N = {
                and: { x: 205, y: 34, w: 120, h: 40, label: "AND (root)" },
                min: { x: 24, y: 110, w: 138, h: 40, label: "Subtotal >= 5000" },
                or: { x: 205, y: 110, w: 120, h: 40, label: "OR" },
                not: { x: 390, y: 110, w: 120, h: 40, label: "NOT" },
                vip: { x: 160, y: 190, w: 90, h: 40, label: "VIP" },
                first: { x: 270, y: 190, w: 100, h: 40, label: "FirstOrder" },
                clr: { x: 396, y: 190, w: 108, h: 40, label: "Clearance" },
            };
            const E = [{ a: "and", b: "min" }, { a: "and", b: "or" }, { a: "and", b: "not" }, { a: "or", b: "vip" }, { a: "or", b: "first" }, { a: "not", b: "clr" }];
            const cart = (c) => [[267, 18, `cart: subtotal 6000, vip True, clearance ${c}`]];
            const t = { min: "n-done", vip: "n-done", or: "n-done" };
            const no = cart("False");
            return sceneFrames(535, 244, N, E, [
                [{ caps: no }, "The promo rule is a tree of small predicates. Every node has one method: <code>is_satisfied_by(ctx)</code>."],
                [{ caps: no, n: { and: "n-act" }, e: { "and>min": "e-act" } }, "Evaluation starts at the root. <code>AND</code> asks its children one by one."],
                [{ caps: no, n: { and: "n-act", min: "n-done" }, e: { "and>min": "e-done" } }, "First leaf: <code>6000 &gt;= 5000</code> is <code>True</code>."],
                [{ caps: no, n: { and: "n-act", min: "n-done", or: "n-act", vip: "n-done" }, e: { "and>or": "e-act", "or>vip": "e-done" } }, "Next is <code>OR</code>. Its first child <code>VIP</code> is <code>True</code>."],
                [{ caps: no, n: { and: "n-act", ...t }, e: { "and>or": "e-done", "or>vip": "e-done" } }, "One <code>True</code> is enough for <code>OR</code>, so <code>FirstOrder</code> is never checked."],
                [{ caps: no, n: { and: "n-act", ...t, not: "n-act", clr: "n-out" }, e: { "and>not": "e-act", "not>clr": "e-act" } }, "<code>NOT</code> asks its child: is a clearance coupon in use? <code>False</code>."],
                [{ caps: no, n: { and: "n-act", ...t, not: "n-done", clr: "n-out" }, e: { "and>not": "e-done" } }, "<code>NOT False</code> is <code>True</code>."],
                [{ caps: no, n: { and: "n-done", ...t, not: "n-done", clr: "n-out" }, e: { "and>min": "e-done", "and>or": "e-done", "and>not": "e-done" } }, "All three children are <code>True</code>, so the root is <code>True</code>. The promo applies."],
                [{ caps: cart("True"), n: { and: "n-out", ...t, not: "n-out", clr: "n-done" }, e: { "not>clr": "e-done", "and>not": "e-act" } }, "Same tree, one input changed: <code>clearance = True</code>. Now <code>NOT</code> is <code>False</code>, so <code>AND</code> is <code>False</code> and the failing branch is easy to see."],
                [{ caps: cart("True"), n: { and: "n-out", ...t, not: "n-out", clr: "n-done" } }, "<b>Conclusion.</b> Build rules by combining small specs with <code>AND</code>, <code>OR</code> and <code>NOT</code>. A new campaign is a new tree, not a new class with nested <code>if</code>s."],
            ]);
        },
    };

    /* ---- 50. q-promo-rules-pipeline ---- */
    VIZ["q-promo-rules-pipeline"] = {
        title: "Promotion Conflict Resolution: Best-Single vs Stackable Pipeline",
        legend: [["lg-act", "rule being checked"], ["lg-done", "applied"], ["lg-out", "skipped"]],
        options: [
            { value: "stack", label: "Priority Stackable Pipeline" },
            { value: "best", label: "Best-Single Rule Selector" },
        ],
        build(opt = "stack") {
            if (opt === "best") {
                const f = (rules, best, total, note) => [[["subtotal", ["5000 cents"]], ["rules", rules], ["best so far", [best]], ["total", [total]]], note];
                const v = "VIP15", fl = "FLAT10";
                const open = ["not computed", "is-ghost"];
                return rowFrames([
                    f([[v], [fl]], ["none, off = 0", "is-ghost"], open, "Best-single applies <b>at most one</b> rule. It tries every rule and remembers the biggest saving."),
                    f([[v, "is-act"], [fl]], ["none, off = 0", "is-ghost"], open, "Check <code>VIP15</code>: the cart is VIP, so the rule is eligible."),
                    f([[v, "is-act"], [fl]], ["VIP15: -750", "is-cmp"], open, "Its saving is <code>round(5000 * 0.15) = 750</code>. <code>750 &gt; 0</code>, so it is the best so far."),
                    f([[v], [fl, "is-act"]], ["VIP15: -750", "is-cmp"], open, "Check <code>FLAT10</code>: <code>5000 &gt;= 4000</code>, so it is eligible. It is judged against the <b>original</b> <code>5000</code>, not a reduced price."),
                    f([[v], [fl, "is-act"]], ["FLAT10: -1000", "is-cmp"], open, "Its saving is <code>1000</code>, and <code>1000 &gt; 750</code>, so it replaces <code>VIP15</code>."),
                    f([["VIP15 not applied", "is-out"], [fl, "is-done"]], ["FLAT10: -1000", "is-done"], ["4000 cents", "is-done"], "No more rules. Total: <code>5000 - 1000 = 4000</code>, with <code>applied = ['FLAT10']</code>."),
                    f([["VIP15 not applied", "is-out"], [fl, "is-done"]], ["one rule only", "is-done"], ["4000 cents", "is-done"], "Rule order does not matter and discounts can never pile up, so marketing cost per order is easy to predict."),
                    f([["stacking both", "is-cmp"]], ["750 + 1000", "is-cmp"], ["3250 cents", "is-cmp"], "The customer qualified for both. A stacking policy would charge <code>3250</code>. Choosing between them is a business decision, so keep it in one place."),
                    f([[fl, "is-done"]], ["FLAT10: -1000", "is-done"], ["4000 cents", "is-done"], "<b>Conclusion.</b> Best-single gives the customer the biggest single discount with no stacking risk."),
                ]);
            }
            const f = (v, fl, ex, rem, audit, note) => [[["1. VIP15", [v]], ["2. FLAT10", [fl]], ["3. EXTRA5", [ex]], ["remaining", [rem]], ["breakdown", audit]], note];
            const w = ["waiting", "is-ghost"];
            const nil = [["empty", "is-ghost"]];
            const a1 = ["VIP15: 750", "is-done"], a2 = ["FLAT10: 1000", "is-done"];
            const vd = ["applied, stackable", "is-done"];
            const fd = ["applied, NOT stackable", "is-done"];
            return rowFrames([
                f(w, w, w, "5000", nil, "A VIP cart of <code>5000</code> cents. Rules are sorted by priority, and each one acts on what is <b>left</b> to pay."),
                f(["eligible: vip", "is-act"], w, w, "5000", nil, "Priority <code>1</code>: <code>VIP15</code>. The spec passes because the user is VIP."),
                f(vd, w, w, ["4250", "is-act"], [a1], "Take 15%: <code>5000 - 750 = 4250</code> and record it. It is stackable, so continue."),
                f(vd, ["eligible: >= 4000", "is-act"], w, "4250", [a1], "Priority <code>2</code>: <code>FLAT10</code>. The spec checks the cart subtotal <code>5000 &gt;= 4000</code>, so it passes."),
                f(vd, ["off = 1000", "is-act"], w, "4250", [a1], "The discount is <code>min(4250, 1000) = 1000</code>. The <code>min</code> is the guard that keeps a total from going below <code>0</code>."),
                f(vd, fd, w, ["3250", "is-act"], [a1, a2], "Apply it: <code>4250 - 1000 = 3250</code>. This rule says <code>stackable = False</code>."),
                f(vd, fd, ["SKIPPED", "is-out"], "3250", [a1, a2], "The loop hits <code>break</code>. <code>EXTRA5</code> would take <code>500</code> more, but it is never evaluated."),
                f(vd, fd, ["SKIPPED", "is-out"], ["total = 3250", "is-done"], [a1, a2], "Return the total with its breakdown, so checkout and support can explain it: <code>5000 - 750 - 1000 = 3250</code>."),
                f(vd, fd, ["SKIPPED", "is-out"], ["total = 3250", "is-done"], [a1, a2], "<b>Conclusion.</b> Priority order, a <code>stackable</code> flag, a floor at zero and an itemized breakdown keep promo math predictable and explainable."),
            ]);
        },
    };
});

window.COURSE_VIZ_PLUGINS.push((api) => {
    const {
        VIZ,
        cellsHTML,
        gridHTML,
        dataGridHTML,
        seqHTML,
        panesHTML,
        timelineHTML,
        scene,
        rowHTML,
        stackHTML,
    } = api;

    /* Cells whose tags sit above them; the blank line keeps the tags from being clipped */
    const taggedCells = (...args) => `<div>&nbsp;</div>${cellsHTML(...args)}`;

    const sceneFrames = (W, H, nodes, edges, steps) =>
        steps.map(([st, note]) => ({ stage: scene(W, H, nodes, edges, st), note }));

    /* Helper: labelled chip rows. rows = [[label, [chip, ...]], ...]; a chip is "text" or ["text", "is-act"] */
    const rowsHTML = (rows) =>
        stackHTML(...rows.map(([label, chips]) => rowHTML(label, chips.map((c) => (Array.isArray(c) ? { t: c[0], c: c[1] } : { t: c })))));
    const rowFrames = (steps) => steps.map(([rows, note]) => ({ stage: rowsHTML(rows), note }));

    /* ---- 51. lld-elevator-look ---- */
    VIZ["lld-elevator-look"] = {
        title: "Elevator LOOK Two-Heap Sweep (Start Floor 4, Stops: 7, 2, 5, 9, 1)",
        legend: [["lg-act", "car is here"], ["lg-done", "served"], ["lg-cmp", "queued"]],
        build() {
            const floors = [1, 2, 4, 5, 7, 9];
            const f = (car, tag, served, up, down, note) => {
                const marks = {};
                [...up, ...down].forEach((x) => (marks[floors.indexOf(Number(x))] = "is-cmp"));
                served.forEach((x) => (marks[floors.indexOf(x)] = "is-done"));
                marks[floors.indexOf(car)] = "is-active";
                return { stage: stackHTML(taggedCells(floors, marks, { [floors.indexOf(car)]: tag }), panesHTML([{ title: "up_stops (min-heap)", items: up }, { title: "down_stops (max-heap)", items: down }])), note };
            };
            return [
                f(4, "E1 UP", [], [], [], "Car <code>E1</code> is at floor <code>4</code> heading <code>UP</code>. Requests will arrive for <code>7, 2, 5, 9, 1</code>. (The boxes show only the floors used.)"),
                f(4, "E1 UP", [], ["5", "7", "9"], [], "Floors above the car (<code>7, 5, 9</code>) go into <code>up_stops</code>, a min-heap. The smallest, <code>5</code>, comes out first."),
                f(4, "E1 UP", [], ["5", "7", "9"], ["2", "1"], "Floors below (<code>2, 1</code>) go into <code>down_stops</code>, a max-heap. The largest, <code>2</code>, comes out first."),
                f(5, "E1 UP", [5], ["7", "9"], ["2", "1"], "Pop the smallest up stop: <code>5</code>. Open doors, close them, carry on."),
                f(7, "E1 UP", [5, 7], ["9"], ["2", "1"], "Next is <code>7</code>. The car keeps its direction even though floors <code>2</code> and <code>1</code> are still waiting."),
                f(9, "E1 UP", [5, 7, 9], [], ["2", "1"], "Then <code>9</code>. Now <code>up_stops</code> is empty."),
                f(9, "E1 DOWN", [5, 7, 9], [], ["2", "1"], "Nothing is left above, so <b>reverse here</b>. LOOK does not travel on to the top floor the way SCAN would."),
                f(2, "E1 DOWN", [5, 7, 9, 2], [], ["1"], "Sweep down and pop the largest down stop: <code>2</code>."),
                f(1, "E1 IDLE", [5, 7, 9, 2, 1], [], [], "Serve <code>1</code>. Both heaps are empty, so the car becomes <code>IDLE</code>. Order served: <code>5, 7, 9, 2, 1</code>."),
                f(1, "E1 IDLE", [5, 7, 9, 2, 1], [], [], "<b>Conclusion.</b> LOOK travels <code>13</code> floors here, while first-come-first-served (<code>7, 2, 5, 9, 1</code>) travels <code>23</code>. Two heaps keep each new stop at <code>O(log F)</code>."),
            ];
        },
    };

    /* ---- 52. q-elevator-dispatch-cost ---- */
    VIZ["q-elevator-dispatch-cost"] = {
        title: "Hall Call (Floor 5 DOWN): Nearest Floor vs Turnaround-Aware Cost",
        legend: [["lg-act", "car being scored / moving"], ["lg-done", "best choice"], ["lg-out", "wrong direction / offline"]],
        options: [
            { value: "smart", label: "Direction-Aware ETA Cost" },
            { value: "nearest", label: "Naive Nearest Floor" },
        ],
        build(opt = "smart") {
            const floors = [5, 6, 7, 8, 9, 10];
            const f = (marks, tags, rows, note) => ({ stage: stackHTML(taggedCells(floors, marks, tags), rowsHTML(rows)), note });
            const call = ["floor 5, going DOWN", "is-act"];
            if (opt === "nearest") {
                const rows = (e1, e2) => [["call", [call]], ["E1 (UP to 10)", [e1]], ["E2 (idle)", [e2]]];
                const q = ["not scored", "is-ghost"];
                return [
                    f({}, { 0: "call", 1: "E1", 3: "E2" }, rows(q, q), "A rider on floor <code>5</code> wants to go down. <code>E1</code> is at <code>6</code> moving up to <code>10</code>. <code>E2</code> is idle at <code>8</code>."),
                    f({ 1: "is-active" }, { 0: "call", 1: "E1", 3: "E2" }, rows(["|6 - 5| = 1", "is-act"], q), "The naive rule looks only at floor distance. <code>E1</code> scores <code>1</code>."),
                    f({ 3: "is-active" }, { 0: "call", 1: "E1", 3: "E2" }, rows(["1"], ["|8 - 5| = 3", "is-act"]), "<code>E2</code> scores <code>3</code>."),
                    f({ 1: "is-active" }, { 0: "call", 1: "E1", 3: "E2" }, rows(["chosen", "is-act"], ["3"]), "<code>1 &lt; 3</code>, so it picks <code>E1</code>. But <code>E1</code> is moving <b>away</b> from floor 5."),
                    f({ 3: "is-active" }, { 0: "call", 3: "E1", 5: "E1 goal" }, rows(["2 floors gone", "is-cmp"], ["idle"]), "<code>E1</code> cannot turn back in mid-sweep. It goes on to <code>7</code>, then <code>8</code>."),
                    f({ 5: "is-active" }, { 0: "call", 3: "E2", 5: "E1" }, rows(["4 floors, now turns", "is-out"], ["idle"]), "It reaches <code>10</code> after <code>4</code> floors and only now turns around."),
                    f({ 0: "is-done" }, { 0: "E1", 3: "E2" }, rows(["4 + 5 = 9 floors", "is-out"], ["idle"]), "Then <code>5</code> more floors down to the rider: <code>9</code> floors in total."),
                    f({ 3: "is-done" }, { 0: "call", 3: "E2" }, rows(["9 floors", "is-out"], ["3 floors", "is-done"]), "<code>E2</code> was idle and could have arrived after only <code>3</code>. The rider waited three times as long."),
                    f({ 3: "is-done" }, { 0: "call", 3: "E2" }, rows(["looked closest", "is-out"], ["was fastest", "is-done"]), "<b>Conclusion.</b> Nearest floor is not nearest in time. A dispatcher must include direction and the turnaround distance."),
                ];
            }
            const rows = (e1, e2, e3) => [["call", [call]], ["E1 (UP to 10)", [e1]], ["E2 (idle)", [e2]], ["E3 (maintenance)", [e3]]];
            const q = ["not scored", "is-ghost"];
            const inf = ["inf", "is-out"];
            const tags = { 0: "call,E3", 1: "E1", 3: "E2" };
            return [
                f({}, tags, rows(q, q, q), "Call: floor <code>5</code> going down. Each car gets an estimated cost in floors, and the lowest wins."),
                f({ 0: "is-out" }, tags, rows(q, q, inf), "<code>E3</code> is already at floor <code>5</code>, but its status is <code>MAINTENANCE</code>. Its cost is infinite."),
                f({ 0: "is-out", 1: "is-active" }, tags, rows(["moving away", "is-act"], q, inf), "<code>E1</code> is moving <code>UP</code> and the call is <code>DOWN</code>. It must finish its sweep first."),
                f({ 0: "is-out", 1: "is-active", 5: "is-cmp" }, tags, rows(["|10 - 6| = 4 up", "is-act"], q, inf), "Leg one: from <code>6</code> to its furthest stop <code>10</code> is <code>4</code> floors."),
                f({ 0: "is-out", 1: "is-cmp", 5: "is-active" }, tags, rows(["4 + |10 - 5| = 9", "is-cmp"], q, inf), "Leg two: from <code>10</code> back to <code>5</code> is <code>5</code> floors. Cost of <code>E1</code> is <code>9</code>."),
                f({ 0: "is-out", 3: "is-active" }, tags, rows(["9"], ["|8 - 5| = 3", "is-act"], inf), "<code>E2</code> is idle, so its cost is the plain distance: <code>3</code>."),
                f({ 0: "is-out", 3: "is-done" }, tags, rows(["9", "is-cmp"], ["3: WINS", "is-done"], inf), "The minimum of <code>9</code>, <code>3</code> and infinity is <code>E2</code>."),
                f({ 0: "is-done" }, { 0: "E2,E3", 1: "E1" }, rows(["still going up", "is-cmp"], ["arrived after 3", "is-done"], inf), "<code>E2</code> goes straight down <code>8 -&gt; 5</code>, while <code>E1</code> finishes its riders undisturbed."),
                f({ 0: "is-done" }, { 0: "E2,E3", 1: "E1" }, rows(["9 floors", "is-cmp"], ["3 floors", "is-done"], inf), "<b>Conclusion.</b> Score by real travel (turnaround included) and skip cars that are out of service. Put this in a strategy so the policy can be swapped."),
            ];
        },
    };

    /* ---- 53. lld-movie-seat-ttl ---- */
    VIZ["lld-movie-seat-ttl"] = {
        title: "ShowSeat Lifecycle with Monotonic TTL Lease",
        legend: [["lg-act", "HELD lease"], ["lg-done", "BOOKED"], ["lg-out", "expired / rejected"]],
        build() {
            const at = (t) => t / 400;
            const ticks = [0, 150, 300, 400].map((t) => ({ at: at(t), label: `t=${t}` }));
            const alice = (state, label) => ({ at: 0, width: at(300), label, state });
            const bob = (state, label) => ({ at: at(310), width: at(90), label, state });
            const f = (marks, now, status, holder, event, note) => ({ stage: stackHTML(timelineHTML(540, [{ label: "Seat A1", marks }], ticks, at(now)), rowsHTML([["status", [status]], ["hold", [holder]], ["event", [event]]])), note });
            const held = alice("n-act", "HELD: Alice");
            const old = alice("n-out", "EXPIRED");
            const nb = bob("n-act", "Bob");
            const free = ["no hold", "is-ghost"];
            const ah = ["Alice, expires 300", "is-act"];
            const bh = ["Bob, expires 610", "is-act"];
            return [
                f([], 0, ["AVAILABLE", "is-done"], free, ["show opens", "is-ghost"], "Seat <code>A1</code> of one show starts <code>AVAILABLE</code>."),
                f([held], 0, ["HELD", "is-act"], ah, ["hold(A1) OK", "is-done"], "At <code>t=0</code> Alice holds it for <code>300s</code>. The hold stores an expiry time, <code>now + ttl = 300</code>."),
                f([held], 60, ["HELD", "is-act"], ah, ["Alice is paying", "is-cmp"], "Alice goes to pay. Payment can be slow, so no thread lock is kept while we wait. The hold is just data."),
                f([held], 150, ["HELD", "is-act"], ah, ["Bob: rejected", "is-out"], "At <code>t=150</code> Bob wants <code>A1</code>. <code>150 &lt; 300</code>, so the hold is active and Bob is refused."),
                f([old], 300, ["AVAILABLE", "is-done"], ["Alice, expired", "is-out"], ["no timer ran", "is-cmp"], "At <code>t=300</code> the lease is over because <code>now &lt; expires_at</code> is false. No timer is needed: the check happens when someone next asks."),
                f([old, nb], 310, ["HELD", "is-act"], bh, ["Bob: hold OK", "is-done"], "At <code>t=310</code> Bob asks again. The old hold is ignored and replaced, with a new expiry of <code>610</code>."),
                f([old, nb], 320, ["HELD", "is-act"], bh, ["Alice pays: confirm", "is-act"], "At <code>t=320</code> Alice's slow payment returns. <code>confirm()</code> checks the expiry of <b>her</b> hold again, inside the lock."),
                f([old, nb], 320, ["HELD", "is-act"], bh, ["rejected + refund", "is-out"], "<code>320 &gt;= 300</code>, so her confirm fails and the payment is refunded. Bob's seat is not overwritten."),
                f([old, bob("n-done", "BOOKED")], 340, ["BOOKED (Bob)", "is-done"], ["done", "is-done"], ["Bob: confirm OK", "is-done"], "At <code>t=340</code> Bob confirms in time. <code>340 &lt; 610</code>, so the seat becomes <code>BOOKED</code>."),
                f([old, bob("n-done", "BOOKED")], 340, ["BOOKED (Bob)", "is-done"], ["done", "is-done"], ["1 seat, 1 owner", "is-done"], "<b>Conclusion.</b> Holds expire by time, and both <code>hold</code> and <code>confirm</code> must check <code>now &lt; expires_at</code>. That gives no stuck seats and no double booking."),
            ];
        },
    };

    /* ---- 54. q-movie-booking-ttl-race ---- */
    VIZ["q-movie-booking-ttl-race"] = {
        title: "Late Payment After Hold Expiry: Auto-Refund Compensation",
        legend: [["lg-act", "call now"], ["lg-done", "success"], ["lg-out", "rejected / stuck"]],
        options: [
            { value: "ttl", label: "TTL Hold + Late-Pay Refund" },
            { value: "nottl", label: "Non-Expiring Lock (Leak)" },
        ],
        build(opt = "ttl") {
            if (opt === "nottl") {
                const f = (time, seat, who, result, note) => [[["time", [time]], ["seat A1", [seat]], ["caller", [who]], ["result", [result]]], note];
                const held = ["HELD by Alice (no TTL)", "is-act"];
                const stuck = ["HELD by Alice (no TTL)", "is-out"];
                return rowFrames([
                    f("start", ["AVAILABLE", "is-done"], ["-", "is-ghost"], ["-", "is-ghost"], "In this design a hold is only a flag. It has no expiry time."),
                    f("t = 0", held, ["Alice: hold(A1)", "is-act"], ["OK", "is-done"], "Alice starts checkout and the seat is marked as held."),
                    f("t = 1 min", held, ["Alice closes laptop", "is-cmp"], ["no confirm, no release", "is-cmp"], "She leaves. The server gets no message, so nothing calls <code>release()</code>."),
                    f("t = 30 min", stuck, ["Bob: hold(A1)", "is-act"], ["rejected", "is-out"], "Bob wants the seat. The flag still says held, so he is refused."),
                    f("t = 2 hours", stuck, ["Carol: hold(A1)", "is-act"], ["rejected", "is-out"], "Carol is refused too. The code cannot tell an abandoned cart from an active one."),
                    f("show starts", stuck, ["-", "is-ghost"], ["seat stays empty", "is-out"], "The film starts with <code>A1</code> empty although people wanted it. That is lost money."),
                    f("after show", stuck, ["admin", "is-cmp"], ["manual cleanup", "is-out"], "Only a person or a special cleanup job can free the flag. Every abandoned checkout leaks one more seat."),
                    f("with TTL", ["HELD until t = 60", "is-act"], ["Bob at t = 65", "is-act"], ["hold succeeds", "is-done"], "With an expiry time, any later caller sees <code>65 &gt;= 60</code> and can take the seat. No cleanup is needed."),
                    f("rule", ["always bounded", "is-done"], ["every hold", "is-done"], ["frees itself", "is-done"], "<b>Conclusion.</b> A checkout hold must be a lease with a TTL, never a permanent lock."),
                ]);
            }
            const lanes = [{ x: 90, label: "Alice" }, { x: 270, label: "ShowEngine" }, { x: 450, label: "Bob" }];
            const f = (engine, msgs, note, states = []) => {
                const ln = lanes.map((l, i) => ({ ...l, state: states[i], sub: i === 1 ? engine : "" }));
                return { stage: seqHTML(540, 190, ln, msgs.map(([from, to, text, state], k) => ({ from, to, text, state, y: 112 + k * 44 }))), note };
            };
            return [
                f("A1, A2 free", [], "Seats <code>A1</code> and <code>A2</code> are free. Holds in this run last <code>60s</code>."),
                f("A1, A2 = H-1", [[0, 1, "t=0 hold A1,A2", "e-act"], [1, 0, "H-1, expires 60", "e-done"]], "Alice holds both seats in one atomic step: all or nothing. Her hold <code>H-1</code> expires at <code>t=60</code>."),
                f("A1, A2 = H-1", [[2, 1, "t=30 hold A1", "e-act"], [1, 2, "None (seat taken)", "e-idle"]], "Bob tries <code>A1</code> at <code>t=30</code>. <code>30 &lt; 60</code>, so the hold is live and he gets <code>None</code>.", [null, null, "n-out"]),
                f("H-1 expired", [], "Time reaches <code>t=65</code>. Alice has not confirmed. Nothing runs in the background; the hold is simply past its expiry."),
                f("A1 = H-2", [[2, 1, "t=65 hold A1", "e-act"], [1, 2, "H-2, expires 125", "e-done"]], "Bob asks again. The engine sees <code>65 &gt;= 60</code>, frees <code>A1</code> and gives Bob hold <code>H-2</code>.", [null, "n-act", "n-done"]),
                f("A1 = H-2", [[0, 1, "confirm H-1, PAY-1", "e-act"]], "Now Alice's late payment <code>PAY-1</code> arrives with her old hold <code>H-1</code>.", ["n-act", "n-act"]),
                f("refunded: PAY-1", [[0, 1, "confirm H-1, PAY-1", "e-idle"], [1, 0, "HOLD_EXPIRED, refund", "e-act"]], "Inside the lock, <code>65 &gt;= 60</code>: reject her and call <code>refund(\"PAY-1\")</code>. Bob's hold is untouched.", ["n-out", "n-act"]),
                f("A1 = B-H-2", [[2, 1, "confirm H-2, PAY-2", "e-act"], [1, 2, "OK, B-H-2", "e-done"]], "Bob confirms before <code>125</code>, so <code>A1</code> is booked as <code>B-H-2</code>.", [null, "n-done", "n-done"]),
                f("refunded: PAY-3", [[2, 1, "confirm H-2, PAY-3", "e-act"], [1, 2, "B-H-2, refund PAY-3", "e-done"]], "Bob is charged a second time. The booking is returned unchanged and the extra payment <code>PAY-3</code> is refunded.", [null, "n-act", "n-done"]),
                f("A1 = B-H-2", [], "<b>Conclusion.</b> Check expiry again at confirm time and refund any payment that cannot book a seat. A slow gateway then never causes a double booking.", ["n-idle", "n-done", "n-done"]),
            ];
        },
    };

    /* ---- 55. lld-interval-booking ---- */
    VIZ["lld-interval-booking"] = {
        title: "Half-Open Intervals [start, end): Back-to-Back vs Overlap",
        legend: [["lg-act", "candidate range"], ["lg-done", "valid booking"], ["lg-out", "conflict"]],
        build() {
            const ticks = [1, 2, 3, 4, 5, 6].map((d) => ({ at: (d - 1) / 5, label: `Day ${d}` }));
            const m = (s, e, label, state) => ({ at: (s - 1) / 5, width: (e - s) / 5, label, state });
            const f = (booked, cand, note, rows = []) => ({
                stage: stackHTML(timelineHTML(540, [{ label: "Room 101", marks: booked }, { label: "Request", marks: cand }], ticks), rowsHTML(rows.length ? rows : [["test", [["a.start < b.end and b.start < a.end"]]]])),
                note,
            });
            const A = m(1, 4, "A [1,4)", "n-done");
            const B = m(4, 6, "B [4,6)", "n-done");
            const C = (state) => m(3, 5, "C [3,5)", state);
            return [
                f([], [m(1, 4, "A [1,4)", "n-act")], "Room 101 is empty. Guest A asks for <code>[1, 4)</code>: the start is included and the end is not.", [["nights", [["1"], ["2"], ["3"]]]]),
                f([A], [], "A is booked for nights <code>1, 2, 3</code> and checks out on the morning of Day 4. Day 4 itself is still free.", [["nights used", [["1", "is-done"], ["2", "is-done"], ["3", "is-done"]]], ["night 4", [["free"]]]]),
                f([A], [m(4, 6, "B [4,6)", "n-act")], "Guest B wants <code>[4, 6)</code>. The overlap test asks: does each stay start before the other one ends?"),
                f([A], [m(4, 6, "B [4,6)", "n-act")], "<code>1 &lt; 6</code> is true, but <code>4 &lt; 4</code> is <b>false</b>. One false part is enough: no overlap.", [["A vs B", [["1 < 6 = True", "is-done"], ["4 < 4 = False", "is-done"], ["no overlap", "is-done"]]]]),
                f([A, B], [C("n-act")], "B is booked: out and in on the same day works with no <code>+1</code> or <code>-1</code> fixes. Now Guest C asks for <code>[3, 5)</code>."),
                f([A, B], [C("n-out")], "Against A: <code>1 &lt; 5</code> and <code>3 &lt; 4</code> are both true. Night 3 is wanted twice, so C is rejected.", [["A vs C", [["1 < 5 = True", "is-out"], ["3 < 4 = True", "is-out"], ["overlap", "is-out"]]]]),
                f([A, B], [C("n-out")], "C also clashes with B on night 4: <code>4 &lt; 5</code> and <code>3 &lt; 6</code>. Nothing is written for a rejected request.", [["B vs C", [["4 < 5 = True", "is-out"], ["3 < 6 = True", "is-out"], ["overlap", "is-out"]]]]),
                f([A], [m(4, 6, "B [4,6)", "n-out")], "The naive closed range <code>[start, end]</code> needs <code>&lt;=</code>: <code>1 &lt;= 6</code> and <code>4 &lt;= 4</code> are true, so B would be wrongly refused.", [["closed test", [["4 <= 4 = True", "is-out"], ["false conflict", "is-out"]]]]),
                f([A, B], [], "<b>Conclusion.</b> Store stays as half-open <code>[start, end)</code> and test <code>a.start &lt; b.end and b.start &lt; a.end</code>. Back-to-back stays fit, real overlaps are refused.", [["booked", [["A [1,4)", "is-done"], ["B [4,6)", "is-done"]]]]),
            ];
        },
    };

    /* ---- 56. q-interval-bisect-booking ---- */
    VIZ["q-interval-bisect-booking"] = {
        title: "Sorted Interval Schedule: Checking Only Immediate Neighbors O(log N)",
        legend: [["lg-act", "insertion index"], ["lg-cmp", "compared"], ["lg-done", "booked"], ["lg-out", "overlap"]],
        options: [
            { value: "bisect", label: "Sorted Binary Search O(log N)" },
            { value: "linear", label: "Unsorted Linear Scan O(N)" },
        ],
        build(opt = "bisect") {
            /* A cell box fits about 5 characters, so [10,14) is drawn as 10-14 */
            const f = (cells, marks, tags, rows, note) => ({ stage: stackHTML(taggedCells(cells.map((c) => c.replace(/^\[(\d+),(\d+)\)$/, "$1-$2")), marks, tags), rowsHTML(rows)), note });
            if (opt === "linear") {
                const three = ["[1,4)", "[10,14)", "[4,7)"];
                const four = [...three, "[7,9)"];
                const req = (r, n) => [["request", [[r, "is-act"]]], ["checks", [[String(n), "is-cmp"]]]];
                return [
                    f(three, {}, {}, [["order", [["as they arrived, not sorted"]]]], "The room has three bookings, stored in the order they arrived. Nothing tells us where a clash could be."),
                    f(three, { 0: "is-cmp" }, {}, req("[7,9)", 1), "Book <code>[7,9)</code>. Compare with <code>[1,4)</code>: <code>7 &lt; 4</code> is false, so no overlap. Keep going."),
                    f(three, { 1: "is-cmp" }, {}, req("[7,9)", 2), "Compare with <code>[10,14)</code>: <code>10 &lt; 9</code> is false. No overlap."),
                    f(three, { 2: "is-cmp" }, {}, req("[7,9)", 3), "Compare with <code>[4,7)</code>: <code>7 &lt; 7</code> is false. All three had to be read before we could say yes."),
                    f(four, { 3: "is-done" }, {}, req("[7,9)", 3), "<code>[7,9)</code> is accepted and appended at the end. The next request has one more booking to read."),
                    f(four, { 0: "is-cmp" }, {}, req("[12,13)", 1), "Book <code>[12,13)</code>. <code>[1,4)</code> does not clash, so move on."),
                    f(four, { 1: "is-out" }, {}, req("[12,13)", 2), "<code>[10,14)</code> clashes: <code>12 &lt; 14</code> and <code>10 &lt; 13</code>. Rejected. The scan stopped early only by luck of the order."),
                    f(four, { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp" }, {}, [["10,000 bookings", [["up to 10,000 checks per request", "is-out"]]]], "A free slot is the worst case: every booking is read. With <code>10,000</code> bookings that is <code>10,000</code> checks."),
                    f(["[1,4)", "[4,7)", "[7,9)", "[10,14)"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }, {}, [["sorted", [["binary search, then 2 neighbours", "is-done"]]]], "<b>Conclusion.</b> A linear scan is simple and correct but costs <code>O(N)</code> per booking. Keep the list sorted and only the two neighbours need a check."),
                ];
            }
            const two = ["[10,14)", "[14,18)"];
            const next = ["[12,14)", "[14,18)"];
            const done = { 0: "is-done", 1: "is-done" };
            return [
                f(["-"], {}, {}, [["request", [["book(10, 14)", "is-act"]]], ["result", [["R-1", "is-done"]]]], "The schedule is empty. <code>book(10, 14)</code> has no neighbours, so it is stored as <code>R-1</code>."),
                f(["[10,14)"], { 0: "is-cmp" }, { 0: "prev" }, [["request", [["book(14, 18)", "is-act"]]], ["idx", [["1"]]]], "<code>book(14, 18)</code>: binary search gives <code>idx = 1</code>. The one before ends at <code>14</code>, and <code>14 &gt; 14</code> is false."),
                f(two, done, {}, [["request", [["book(14, 18)", "is-done"]]], ["result", [["R-2", "is-done"]]]], "No clash, so <code>R-2</code> is inserted at index 1. The list stays sorted by start and free of overlaps."),
                f(two, {}, { 1: "idx=1" }, [["request", [["book(13, 15)", "is-act"]]], ["starts", [["10"], ["14"]]]], "<code>book(13, 15)</code>: <code>bisect_left</code> over the starts <code>[10, 14]</code> gives <code>idx = 1</code>. Only indexes 0 and 1 can clash."),
                f(two, { 0: "is-out" }, { 0: "prev", 1: "idx=1" }, [["test", [["prev.end 14 > start 13", "is-out"]]], ["result", [["None", "is-out"]]]], "The one before, <code>[10,14)</code>, ends after <code>13</code>. That is an overlap, so the booking returns <code>None</code>."),
                f(["[14,18)"], { 0: "is-done" }, {}, [["request", [["cancel(R-1)", "is-act"]]]], "<code>cancel('R-1')</code> finds it by id and removes <code>[10,14)</code>. Hours 10 to 14 are free again."),
                f(["[14,18)"], { 0: "is-cmp" }, { 0: "idx=0" }, [["request", [["book(12, 14)", "is-act"]]], ["test", [["next.start 14 < end 14 = False", "is-done"]]]], "<code>book(12, 14)</code>: <code>idx = 0</code>, so there is nothing before. The next one starts exactly at <code>14</code>, which is not below <code>14</code>."),
                f(next, done, { 0: "R-3" }, [["result", [["R-3", "is-done"]]]], "It is inserted as <code>R-3</code>. Half-open ranges let <code>[12,14)</code> and <code>[14,18)</code> touch."),
                f(next, { 1: "is-out" }, { 1: "prev", }, [["request", [["book(16, 17)", "is-act"]]], ["test", [["idx=2, prev.end 18 > 16", "is-out"]]]], "Extra case, <code>book(16, 17)</code>: <code>idx = 2</code> and the one before ends at <code>18</code>. A request fully inside a booking is caught too."),
                f(next, done, {}, [["cost", [["search O(log N)", "is-done"], ["2 neighbour checks", "is-done"]]]], "<b>Conclusion.</b> Sorted, non-overlapping intervals let a binary search find the spot, and only the two neighbours are checked."),
            ];
        },
    };

    /* ---- 57. lld-ride-hailing-grid ---- */
    VIZ["lld-ride-hailing-grid"] = {
        title: "2D Spatial Grid Cell Lookup (cell_size=10, 3×3 Local Ring)",
        legend: [["lg-act", "searched 3×3 ring"], ["lg-done", "matched driver"], ["lg-cmp", "compared / skipped"]],
        build() {
            const cols = [-1, 0, 1, 2, 3, 4, 5];
            const draw = (items, marks, rows) => {
                const g = [["cy \\ cx", ...cols.map(String)]];
                const mk = {};
                cols.forEach((cy, r) => {
                    g.push([String(cy), ...cols.map((cx) => items[`${cx},${cy}`] || "·")]);
                    cols.forEach((cx, c) => { if (marks[`${cx},${cy}`]) mk[`${r + 1},${c + 1}`] = marks[`${cx},${cy}`]; });
                });
                return stackHTML(dataGridHTML(g, mk), rowsHTML(rows));
            };
            const all = { "0,0": "D1 D3", "5,5": "D2" };
            const withR = { "0,0": "Rider D1 D3", "5,5": "D2" };
            const ring = {};
            [-1, 0, 1].forEach((x) => [-1, 0, 1].forEach((y) => (ring[`${x},${y}`] = "is-act")));
            const f = (items, marks, rows, note) => ({ stage: draw(items, marks, rows), note });
            return [
                f(all, {}, [["drivers", [["D1 (2,3)"], ["D3 (8,9)"], ["D2 (50,50)"]]]], "The map is cut into square cells of size <code>10</code>. Each cell keeps a set of the available drivers inside it."),
                f(all, { "0,0": "is-cmp", "5,5": "is-cmp" }, [["cell = floor(x/10), floor(y/10)", [["D1 -> (0,0)"], ["D3 -> (0,0)"], ["D2 -> (5,5)"]]]], "A driver moving updates only its own bucket, in <code>O(1)</code>. <code>D2</code> at <code>(50,50)</code> lives far away in cell <code>(5,5)</code>."),
                f(withR, { "0,0": "is-head" }, [["rider", [["(5,5) -> cell (0,0)", "is-act"]]]], "A rider asks from <code>(5,5)</code>. The same formula gives cell <code>(0,0)</code> with no searching."),
                f(withR, ring, [["cells to read", [["9 (3×3 ring)", "is-act"]]]], "Read only that cell and its <code>8</code> neighbours. A driver just over a cell border is still found."),
                f(withR, { ...ring, "0,0": "is-cmp", "5,5": "is-cmp" }, [["candidates", [["D1", "is-cmp"], ["D3", "is-cmp"]]], ["never read", [["D2"]]]], "The ring holds <code>D1</code> and <code>D3</code>. <code>D2</code> is outside it, so its distance is never computed."),
                f(withR, { "0,0": "is-done" }, [["distance", [["D1 = 3.6", "is-done"], ["D3 = 5.0", "is-cmp"]]]], "Now measure real distance for the two candidates only: <code>D1 = 3.6</code> beats <code>D3 = 5.0</code>."),
                f(withR, { "0,0": "is-done" }, [["D1", [["AVAILABLE -> ON_TRIP", "is-done"]]], ["second request", [["sees D1 as taken", "is-cmp"]]]], "The claim is atomic: check <code>AVAILABLE</code> and set <code>ON_TRIP</code> in one step, so two riders cannot both get <code>D1</code>."),
                f({ "0,0": "Rider D3", "5,5": "D2" }, { "0,0": "is-done" }, [["bucket (0,0)", [["D3"]]], ["D1", [["ON_TRIP, removed from grid", "is-done"]]]], "<code>D1</code> leaves its bucket, so later searches do not even look at it. It returns at the drop-off point."),
                f(withR, ring, [["global scan", [["reads every driver", "is-out"]]], ["grid", [["reads 9 cells", "is-done"]]]], "<b>Conclusion.</b> Grid buckets turn a scan of all <code>D</code> drivers into a look at a few nearby cells. Then claim the winner atomically."),
            ];
        },
    };

    /* ---- 58. q-ride-dispatch-grid ---- */
    VIZ["q-ride-dispatch-grid"] = {
        title: "Ride Dispatch: Atomic Claim, Surge Fare & Dropoff Re-Indexing",
        legend: [["lg-act", "dispatching"], ["lg-done", "assigned / completed"], ["lg-cmp", "compared"], ["lg-out", "no driver / too far"]],
        options: [
            { value: "grid", label: "Spatial Grid + Trip FSM" },
            { value: "linear", label: "Global Linear Scan O(D)" },
        ],
        build(opt = "grid") {
            if (opt === "linear") {
                const d = (a, b) => ["drivers", [a, b]];
                return rowFrames([
                    [[d(["D1 (40,40) free"], ["D2 (3,4) free"])], "No index: all drivers sit in one list. A ride is requested at <code>(0,0)</code>."],
                    [[d(["D1: 56.6", "is-cmp"], ["D2 (3,4)"]), ["best", [["D1 = 56.6"]]]], "Measure <code>D1</code>: <code>hypot(40, 40) = 56.6</code>. It is the best so far only because it is first."],
                    [[d(["D1: 56.6"], ["D2: 5.0", "is-cmp"]), ["best", [["D2 = 5.0", "is-done"]]]], "Measure <code>D2</code>: <code>hypot(3, 4) = 5</code>. It is closer, so it wins."],
                    [[d(["D1 free"], ["D2 busy", "is-done"]), ["returns", [["D2", "is-done"]]]], "<code>D2</code> is marked unavailable and returned."],
                    [[d(["D1: 56.6", "is-cmp"], ["D2 busy, skipped"]), ["request 2", [["(0,0)", "is-act"]]]], "A second ride at <code>(0,0)</code> loops over the list again. Only <code>D1</code> is free."],
                    [[d(["D1 busy", "is-out"], ["D2 busy"]), ["returns", [["D1, 56.6 away", "is-out"]]]], "It hands out <code>D1</code>, <code>56.6</code> units away. With no search radius, any free driver is accepted."],
                    [[["100,000 drivers", [["100,000 checks per ride", "is-out"]]], ["rush hour", [["same work for every request", "is-out"]]]], "The cost grows with the whole city: <code>O(D)</code> distance calculations for each request."],
                    [[["better", [["grid cells", "is-done"], ["3×3 ring", "is-done"], ["atomic claim", "is-done"]]]], "<b>Conclusion.</b> A global scan is easy to write but slow and may match a far driver. A grid index reads only nearby drivers."],
                ]);
            }
            const s = (c0, c8, trip, extra) => [["cell (0,0)", [c0]], ["cell (8,8)", [c8]], ["trip", [trip]], ["event", [extra]]];
            const D2 = ["D2 (80,80) free"];
            return rowFrames([
                [s(["D1 (2,2) free", "is-act"], D2, ["none"], ["setup"]), "Two drivers are online. Cell size is <code>10</code>, so <code>D1</code> is in cell <code>(0,0)</code> and <code>D2</code> in cell <code>(8,8)</code>."],
                [s(["D1: 2.8 from pickup", "is-cmp"], D2, ["none"], ["Alice (0,0) -> (3,4), surge 1.5", "is-act"]), "Alice requests a ride. Only the cells around <code>(0,0)</code> are read, and they hold just <code>D1</code>."],
                [s(["empty", "is-cmp"], D2, ["TRIP-1 ASSIGNED, D1", "is-done"], ["claim D1", "is-done"]), "<code>D1</code> flips to <code>ON_TRIP</code> and is removed from cell <code>(0,0)</code> in the same step."],
                [s(["empty"], D2, ["TRIP-1 ASSIGNED, D1"], ["fare 1575", "is-done"]), "Fare: the trip is <code>5</code> long, so <code>(300 + 5 * 150) * 1.5 = 1575</code>. It is stored on the trip."],
                [s(["empty", "is-out"], D2, ["TRIP-1 ASSIGNED, D1"], ["Bob (1,1): None", "is-out"]), "Bob asks next. The 3×3 ring is empty, so he gets <code>None</code>. <code>D1</code> cannot be booked twice and <code>D2</code> is too far."],
                [s(["empty"], D2, ["TRIP-1 IN_PROGRESS", "is-act"], ["start_trip", "is-act"]), "<code>start_trip</code> moves <code>ASSIGNED -&gt; IN_PROGRESS</code>. Any other starting state raises an error."],
                [s(["D1 (3,4) free", "is-done"], D2, ["TRIP-1 COMPLETED", "is-done"], ["complete_trip", "is-done"]), "<code>complete_trip</code> frees <code>D1</code> and indexes it at the drop-off <code>(3,4)</code>, not at its old place."],
                [s(["empty", "is-cmp"], D2, ["TRIP-2 ASSIGNED, D1", "is-done"], ["Bob (1,1) retries", "is-act"]), "Bob tries again and now gets <code>D1</code> as <code>TRIP-2</code>."],
                [s(["D1 (3,4) free", "is-done"], D2, ["TRIP-2 CANCELLED", "is-out"], ["cancel before pickup", "is-act"]), "Bob cancels before pickup. The trip is <code>CANCELLED</code> and <code>D1</code> goes back into the grid, ready for the next rider."],
                [s(["D1 free", "is-done"], D2, ["guarded states", "is-done"], ["1 driver, 1 active trip", "is-done"]), "<b>Conclusion.</b> Claiming removes the driver from the grid at once, and completing or cancelling puts it back. One driver never has two trips."],
            ]);
        },
    };

    /* ---- 59. lld-food-delivery-fsm ---- */
    VIZ["lld-food-delivery-fsm"] = {
        title: "Food Delivery Multi-Actor FSM & Price Snapshot Invariant",
        legend: [["lg-act", "active phase"], ["lg-done", "settled"], ["lg-out", "compensated / refused"]],
        build() {
            const N = {
                cre: { x: 6, y: 34, w: 96, h: 46, label: "CREATED" },
                paid: { x: 130, y: 34, w: 96, h: 46, label: "PAID" },
                prep: { x: 254, y: 34, w: 114, h: 46, label: "PREPARING" },
                pick: { x: 396, y: 34, w: 104, h: 46, label: "PICKED_UP" },
                deliv: { x: 528, y: 34, w: 104, h: 46, label: "DELIVERED" },
                ref: { x: 244, y: 146, w: 134, h: 46, label: "REFUNDED" },
            };
            const E = [{ a: "cre", b: "paid" }, { a: "paid", b: "prep" }, { a: "prep", b: "pick" }, { a: "pick", b: "deliv" }, { a: "paid", b: "ref" }];
            const cap = (t) => [[320, 232, t]];
            return sceneFrames(640, 248, N, E, [
                [{ n: { cre: "n-act" }, caps: cap("cart: 1 restaurant, still editable") }, "An order starts from a cart. The cart belongs to one restaurant and can still be changed."],
                [{ n: { cre: "n-done", paid: "n-act" }, e: { "cre>paid": "e-act" }, sub: { paid: "price frozen" }, caps: cap("lines copy name, qty and price") }, "Checkout and payment copy the price into <code>OrderLine</code> objects. A later menu change does not touch this order."],
                [{ n: { cre: "n-done", paid: "n-done", prep: "n-act" }, e: { "paid>prep": "e-act" }, sub: { paid: "price frozen" }, caps: cap("event: OrderAccepted") }, "The kitchen accepts: <code>PAID -&gt; PREPARING</code>. The order publishes an event and does not call SMS or courier code itself."],
                [{ n: { cre: "n-done", paid: "n-done", prep: "n-act" }, sub: { prep: "courier C-9" }, caps: cap("free cancel is now closed") }, "<code>CourierMatcher</code> hears the event and assigns a courier. From here a customer cannot cancel for free."],
                [{ n: { cre: "n-done", paid: "n-done", prep: "n-done", pick: "n-act" }, e: { "prep>pick": "e-act" }, sub: { pick: "live ETA" }, caps: cap("event: OrderPickedUp") }, "The courier picks up the food. Another event updates the live arrival time."],
                [{ n: { cre: "n-done", paid: "n-done", prep: "n-done", pick: "n-done", deliv: "n-done" }, e: { "cre>paid": "e-done", "paid>prep": "e-done", "prep>pick": "e-done", "pick>deliv": "e-done" }, caps: cap("happy path complete") }, "<code>DELIVERED</code> ends the happy path. Every step was allowed only from the state just before it."],
                [{ n: { cre: "n-done", paid: "n-act", prep: "n-ghost", pick: "n-ghost", deliv: "n-ghost" }, caps: cap("second order: kitchen is out of buns") }, "Now the failure path. A second order is paid, but the kitchen cannot make it."],
                [{ n: { cre: "n-done", paid: "n-done", ref: "n-out", prep: "n-ghost", pick: "n-ghost", deliv: "n-ghost" }, e: { "paid>ref": "e-act" }, sub: { ref: "money returned" }, caps: cap("reject or timeout -> refund") }, "Reject (or timeout) moves it to <code>REFUNDED</code> and issues the refund automatically, for the frozen amount."],
                [{ n: { ref: "n-out", deliv: "n-ghost" }, sub: { ref: "final state" }, caps: cap("REFUNDED -> DELIVERED: refused") }, "A late <code>mark_delivered</code> on the refunded order raises an error, because its state is not <code>PICKED_UP</code>."],
                [{ n: { cre: "n-done", paid: "n-done", prep: "n-done", pick: "n-done", deliv: "n-done", ref: "n-done" }, caps: cap("snapshot + guarded transitions + refund") }, "<b>Conclusion.</b> Freeze prices at checkout, guard every transition, and give each failure after payment its own refund path."],
            ]);
        },
    };

    /* ---- 60. q-food-delivery-compensation ---- */
    VIZ["q-food-delivery-compensation"] = {
        title: "Order Fulfillment: Price Drift Bug vs Frozen Snapshot + Auto-Refund",
        legend: [["lg-act", "event"], ["lg-done", "locked / settled"], ["lg-out", "wrong / refused"]],
        options: [
            { value: "snap", label: "Immutable Snapshot + Refund" },
            { value: "live", label: "Live Menu Reference (Bug)" },
        ],
        build(opt = "snap") {
            if (opt === "live") {
                const s = (menu, order, charged, rest) => [["menu", [menu]], ["order O1", [order]], ["paid", [charged]], ["report", [rest]]];
                return rowFrames([
                    [s(["BURGER = 800"], ["none yet"], ["0"], ["-"]), "In this design an order stores only the SKU and quantity, and reads the price from the menu each time."],
                    [s(["BURGER = 800", "is-act"], ["2 × 'BURGER'"], ["0"], ["-"]), "The customer orders two burgers. No price is saved on the order."],
                    [s(["BURGER = 800"], ["2 × 'BURGER'"], ["1600", "is-act"], ["total 1600", "is-done"]), "At checkout the total is computed as <code>2 * 800 = 1600</code> and the card is charged."],
                    [s(["BURGER = 1000", "is-out"], ["2 × 'BURGER'"], ["1600"], ["-"]), "A minute later the restaurant raises the price to <code>1000</code>. The order itself was not touched."],
                    [s(["BURGER = 1000"], ["2 × 'BURGER'"], ["1600"], ["total 2000", "is-out"]), "The receipt screen recomputes: <code>2 * 1000 = 2000</code>. It now disagrees with the <code>1600</code> paid."],
                    [s(["BURGER = 1000"], ["2 × 'BURGER'"], ["1600"], ["refund 2000?", "is-out"]), "The kitchen rejects the order. A refund from the live total would return <code>2000</code>: <code>400</code> more than was paid."],
                    [s(["BURGER removed", "is-out"], ["2 × 'BURGER'"], ["1600"], ["lookup fails", "is-out"]), "If the item is later removed from the menu, the old order cannot even be totalled."],
                    [s(["BURGER = 1000"], ["2 × BURGER @ 800", "is-done"], ["1600", "is-done"], ["total 1600", "is-done"]), "<b>Conclusion.</b> Copy the name and price into the order at checkout. Old orders must never read live catalog prices."],
                ]);
            }
            const s = (menu, o1, o2, refunds, events) => [["menu", [menu]], ["O1", [o1]], ["O2", [o2]], ["refunds", [refunds]], ["events", [events]]];
            const P1 = ["PAID, total 1600", "is-done"];
            const P2 = ["PAID, total 800", "is-done"];
            const NO = ["none"];
            return rowFrames([
                [s(["BURGER = 800"], ["-"], ["-"], NO, ["0"]), "The menu lists <code>BURGER</code> at <code>800</code>. No orders yet."],
                [s(["BURGER = 800", "is-act"], P1, ["-"], NO, ["1: OrderPaid O1", "is-act"]), "<code>O1</code> buys two. The line stores <code>(BURGER, 800, 2)</code>, so its total is fixed at <code>1600</code>."],
                [s(["BURGER = 800", "is-act"], P1, P2, NO, ["2: OrderPaid O2", "is-act"]), "<code>O2</code> buys one, frozen at <code>800</code>."],
                [s(["BURGER = 1000", "is-act"], P1, P2, NO, ["2"]), "The price rises to <code>1000</code>. Both orders keep their old totals."],
                [s(["BURGER = 1000"], ["PREPARING, C-9", "is-act"], P2, NO, ["3: CourierAssigned O1", "is-act"]), "The restaurant accepts <code>O1</code>: <code>PAID -&gt; PREPARING</code>, with courier <code>C-9</code>."],
                [s(["BURGER = 1000"], ["PREPARING, C-9"], ["REFUNDED", "is-out"], ["O2: 800, OUT_OF_BUNS", "is-done"], ["4: OrderRefunded O2", "is-act"]), "It rejects <code>O2</code>. The refund is <code>800</code>, the amount actually paid, not the new price."],
                [s(["BURGER = 1000"], ["DELIVERED, 1600", "is-done"], ["REFUNDED"], ["O2: 800"], ["4"]), "<code>O1</code> moves on through <code>PICKED_UP</code> to <code>DELIVERED</code>."],
                [s(["BURGER = 1000"], ["DELIVERED"], ["mark_delivered: refused", "is-out"], ["O2: 800"], ["4"]), "Calling <code>mark_delivered('O2')</code> raises: <code>O2 is REFUNDED, expected PICKED_UP</code>."],
                [s(["BURGER = 1000"], ["DELIVERED, 1600", "is-done"], ["REFUNDED, 800", "is-done"], ["O2: 800", "is-done"], ["4", "is-done"]), "<b>Conclusion.</b> Frozen lines keep billing right, one guard protects every transition, and a rejection refunds automatically."],
            ]);
        },
    };

    /* ---- 61. lld-splitwise-simplify ---- */
    VIZ["lld-splitwise-simplify"] = {
        title: "Penny-Exact Split + Zero-Sum Net Balance Invariant",
        legend: [["lg-act", "working"], ["lg-done", "correct"], ["lg-out", "lost money"], ["lg-cmp", "owes"]],
        build() {
            const net = (a, b, c, k = "") => ["net", [[`Alice ${a}`, k || "is-done"], [`Bob ${b}`, k || "is-cmp"], [`Carol ${c}`, k || "is-cmp"]]];
            return rowFrames([
                [[["expense 1", [["Alice pays 1000 cents", "is-act"]]], ["split", [["equally, 3 users"]]]], "Alice pays <code>1000</code> cents for three people. Money is kept as whole cents, never as floats."],
                [[["1000 // 3", [["333"], ["333"], ["333"]]], ["sum", [["999: 1 cent lost", "is-out"]]]], "Plain integer division gives <code>333</code> each. The shares add to <code>999</code>, so one cent vanished."],
                [[["divmod(1000, 3)", [["base = 333", "is-act"], ["rem = 1", "is-act"]]]], "<code>divmod</code> keeps the leftover: <code>base = 333</code> and <code>rem = 1</code>."],
                [[["shares", [["Alice 334", "is-done"], ["Bob 333", "is-done"], ["Carol 333", "is-done"]]], ["sum", [["1000", "is-done"]]]], "Give <code>+1</code> cent to the first <code>rem</code> users. The rule is fixed, so the same input always gives the same shares."],
                [[net("+666", "-333", "-333"), ["sum", [["0", "is-done"]]]], "Net balances: Alice gets <code>1000 - 334 = +666</code>. Bob and Carol are each <code>-333</code>. The total is <code>0</code>."],
                [[["expense 2", [["Bob pays 300, 100 each", "is-act"]]], net("+566", "-133", "-433"), ["sum", [["0", "is-done"]]]], "A second expense: Bob pays <code>300</code>. Balances move to <code>+566, -133, -433</code> and still sum to <code>0</code>."],
                [[net("+566", "-133", "-433"), ["largest pair", [["Carol -433", "is-act"], ["Alice +566", "is-act"]]]], "To settle, take the largest debtor, <code>Carol</code>, and the largest creditor, <code>Alice</code>."],
                [[["transfer", [["Carol -> Alice 433", "is-done"]]], net("+133", "-133", "0")], "Carol pays <code>433</code> and is done. Alice is still owed <code>133</code>."],
                [[["transfers", [["Carol -> Alice 433", "is-done"], ["Bob -> Alice 133", "is-done"]]], net("0", "0", "0", "is-done")], "Bob pays <code>133</code>. Everyone is at <code>0</code> after only <code>2</code> transfers."],
                [[["invariants", [["sum(shares) == total", "is-done"], ["sum(net) == 0", "is-done"]]]], "<b>Conclusion.</b> Use integer cents, hand out the remainder, and settle net balances, not every single IOU."],
            ]);
        },
    };

    /* ---- 62. q-splitwise-greedy-vs-exact ---- */
    VIZ["q-splitwise-greedy-vs-exact"] = {
        title: "Debt Simplification: Greedy Two-Heap vs Exact Backtracking",
        legend: [["lg-act", "matching"], ["lg-done", "settled"], ["lg-cmp", "open balance"], ["lg-out", "extra transfer"]],
        options: [
            { value: "greedy", label: "Greedy Two-Heap O(U log U)" },
            { value: "exact", label: "Exact Min-Tx Backtracking" },
        ],
        build(opt = "greedy") {
            const panes = (debt, cred, tx) => panesHTML([{ title: "Debtors", items: debt, empty: "all 0" }, { title: "Creditors", items: cred, empty: "all 0" }, { title: "Transfers", items: tx, empty: "none yet" }]);
            const a = (t) => ({ text: t, cls: "is-act" });
            const d = (t) => ({ text: t, cls: "is-done" });
            const x = (t) => ({ text: t, cls: "is-out" });
            const f = (debt, cred, tx, note) => ({ stage: panes(debt, cred, tx), note });
            if (opt === "exact") {
                const D = ["A: -200", "B: -200", "C: -300"];
                const C = ["D: +400", "E: +300"];
                return [
                    f(D, C, [], "Five balances. Look closely: <code>A + B</code> owe exactly what <code>D</code> gets, and <code>C</code> owes exactly what <code>E</code> gets."),
                    f([a("C: -300"), "A: -200", "B: -200"], [a("D: +400"), "E: +300"], [], "Greedy would start with the biggest pair, <code>C -&gt; D</code>, which mixes the two groups."),
                    f([], [], [x("C -> D 300"), x("A -> E 200"), x("B -> D 100"), x("B -> E 100")], "Greedy ends with <code>4</code> transfers. The exact search does better by trying <b>every</b> partner."),
                    f([a("A: -200"), "B: -200", "C: -300"], [a("D: +400"), "E: +300"], [a("A -> D 200")], "Search: take the first open balance, <code>A</code>, and try <code>D</code> first. <code>D</code> drops to <code>+200</code>. Count 1."),
                    f([d("A: 0"), a("B: -200"), "C: -300"], [a("D: +200"), "E: +300"], [d("A -> D 200"), a("B -> D 200")], "Next is <code>B</code>. Try <code>D</code>: <code>-200 + 200 = 0</code>, an exact cancel, so no other partner for <code>B</code> needs trying. Count 2."),
                    f([d("A: 0"), d("B: 0"), a("C: -300")], [d("D: 0"), a("E: +300")], [d("A -> D 200"), d("B -> D 200"), a("C -> E 300")], "Only <code>C</code> and <code>E</code> are left, and they match exactly. Count 3."),
                    f([], [], [d("A -> D 200"), d("B -> D 200"), d("C -> E 300")], "This path finishes with <code>3</code> transfers. It is saved as the best so far."),
                    f([a("A: -200"), "B: -200", "C: -300"], ["D: +400", a("E: +300")], [a("A -> E 200"), x("needs 4 in total")], "Backtrack and undo. Try <code>A -&gt; E</code> instead: this branch needs <code>4</code> transfers, so <code>3</code> stays the best."),
                    f([], [], [d("A -> D 200"), d("B -> D 200"), d("C -> E 300")], "<b>Conclusion.</b> Each group that cancels out by itself saves a transfer. Exact search finds them, but its time grows very fast, so use it only for small groups (about 12)."),
                ];
            }
            return [
                f(["A: -700", "B: -300"], ["C: +600", "D: +400"], [], "Net balances are split into two max-heaps: who owes, and who gets back. The sum is <code>0</code>."),
                f([a("A: -700"), "B: -300"], [a("C: +600"), "D: +400"], [], "Pop the largest debtor <code>A</code> and the largest creditor <code>C</code>."),
                f(["A: -100", "B: -300"], ["D: +400"], [d("A -> C 600")], "Pay <code>min(700, 600) = 600</code>. <code>C</code> is settled. <code>A</code> goes back with <code>-100</code>."),
                f([a("B: -300"), "A: -100"], [a("D: +400")], [d("A -> C 600")], "Now <code>B</code> is the largest debtor, so it is matched with <code>D</code>."),
                f(["A: -100"], ["D: +100"], [d("A -> C 600"), d("B -> D 300")], "Pay <code>300</code>. <code>B</code> is settled and <code>D</code> goes back with <code>+100</code>."),
                f([a("A: -100")], [a("D: +100")], [d("A -> C 600"), d("B -> D 300")], "Only one pair is left."),
                f([], [], [d("A -> C 600"), d("B -> D 300"), d("A -> D 100")], "<code>A</code> pays <code>D</code> <code>100</code>. Both heaps are empty: <code>3</code> transfers for <code>4</code> users."),
                f([], [], ["each step zeroes at least 1 user", "the last step zeroes 2"], "Every transfer clears at least one person and the last clears two, so there are never more than <code>U - 1</code> transfers."),
                f([], [], [d("O(U log U)"), d("at most U - 1"), x("not always the minimum")], "<b>Conclusion.</b> Greedy is fast at any group size, but it can miss exact groups and use one more transfer than needed."),
            ];
        },
    };

    /* ---- 63. lld-double-entry-ledger ---- */
    VIZ["lld-double-entry-ledger"] = {
        title: "Immutable Double-Entry Ledger (Sum of All Legs == 0)",
        legend: [["lg-act", "being written"], ["lg-done", "posted / balanced"], ["lg-out", "not allowed"]],
        build() {
            const HEAD = ["entry", "from leg", "to leg", "sum"];
            const J1 = ["JE-1 deposit", "SYS_BANK -1000", "Alice +1000", "0"];
            const J2 = ["JE-2 tx-1", "Alice -350", "Bob +350", "0"];
            const J3 = ["JE-3 refund", "Bob -350", "Alice +350", "0"];
            const f = (entries, act, bal, note, extra = []) => {
                const marks = {};
                entries.forEach((_, i) => [0, 1, 2, 3].forEach((c) => (marks[`${i + 1},${c}`] = i === act ? "is-act" : "is-done")));
                return {
                    stage: stackHTML(dataGridHTML([HEAD, ...(entries.length ? entries : [["(empty)", "-", "-", "-"]])], marks), rowsHTML([["cached balance", bal.map((b) => [b])], ...extra])),
                    note,
                };
            };
            const b0 = ["SYS 0", "Alice 0", "Bob 0"];
            const b1 = ["SYS -1000", "Alice 1000", "Bob 0"];
            const b2 = ["SYS -1000", "Alice 650", "Bob 350"];
            const b3 = ["SYS -1000", "Alice 1000", "Bob 0"];
            return [
                f([], -1, b0, "The ledger is an append-only list of entries. Each entry has legs, and the legs must add up to <code>0</code>."),
                f([J1], 0, b1, "A deposit of <code>1000</code> is not money from nowhere: <code>SYS_BANK</code> goes <code>-1000</code> and Alice <code>+1000</code>."),
                f([J1], -1, b1, "Alice sends Bob <code>350</code> with key <code>tx-1</code>. Lock both accounts in ascending id order so two transfers cannot deadlock.", [["locks", [["Alice", "is-act"], ["Bob", "is-act"]]]]),
                f([J1, J2], 1, b2, "Under the locks, <code>JE-2</code> is appended and both cached balances are updated together."),
                f([J1, J2], -1, b2, "The client times out and retries <code>tx-1</code>. The key is already used, so <code>JE-2</code> is returned and no row is added.", [["retry tx-1", [["return JE-2", "is-done"]]]]),
                f([J1, J2], -1, b2, "The transfer was a mistake. Posted rows are never changed or deleted.", [["UPDATE / DELETE", [["refused", "is-out"]]]]),
                f([J1, J2, J3], 2, b3, "Instead, append a reversing entry <code>JE-3</code>. Alice is back at <code>1000</code> and the history shows both events."),
                f([J1, J2, J3], -1, b3, "Audit: add up the legs of each account and compare with the cache. All balances together are <code>-1000 + 1000 + 0 = 0</code>.", [["audit", [["rows match cache", "is-done"], ["total = 0", "is-done"]]]]),
                f([J1, J2, J3], -1, b3, "<b>Conclusion.</b> Append balanced entries, never edit them, and keep the cached balance in the same transaction. Every cent can then be traced."),
            ];
        },
    };

    /* ---- 64. q-atm-greedy-vs-exact ---- */
    VIZ["q-atm-greedy-vs-exact"] = {
        title: "ATM Dispensing $60 from {50: 1, 20: 3}: Greedy vs Exact Solver",
        legend: [["lg-act", "trying bills"], ["lg-done", "exact match"], ["lg-out", "stuck"]],
        options: [
            { value: "exact", label: "Exact Backtracking Dispenser" },
            { value: "greedy", label: "Greedy Chain (Fails $60!)" },
        ],
        build(opt = "exact") {
            const s = (cass, plan, rem, res = ["-"]) => [["cassettes", cass.map((c) => [c])], ["plan", [plan]], ["remaining", [rem]], ["result", [res]]];
            const full = ["$50 × 1", "$20 × 3"];
            if (opt === "greedy") {
                return rowFrames([
                    [s(full, ["empty"], ["$60"]), "A customer asks for <code>$60</code>. The machine holds one <code>$50</code> and three <code>$20</code> bills."],
                    [s(full, ["sorted: 50, 20"], ["$60"]), "Greedy sorts the bill sizes from large to small and walks them once, never going back."],
                    [s(full, ["take 1 × $50", "is-act"], ["$60"]), "For <code>$50</code>: <code>min(60 // 50, 1) = 1</code>. It takes the bill."],
                    [s(full, ["1 × $50", "is-act"], ["$10", "is-out"]), "Now <code>$10</code> is left to pay."],
                    [s(full, ["1 × $50 + 0 × $20", "is-out"], ["$10", "is-out"]), "For <code>$20</code>: <code>10 // 20 = 0</code>. No bill fits."],
                    [s(full, ["1 × $50"], ["$10", "is-out"], ["None", "is-out"]), "The list of bills is used up and the remainder is not <code>0</code>, so it returns <code>None</code>."],
                    [s(["$50 × 1", "$20 × 3 = $60"], ["3 × $20 was possible", "is-done"], ["$0"], ["false refusal", "is-out"]), "The customer is refused although three <code>$20</code> bills make exactly <code>$60</code>."],
                    [s(full, ["never undo a choice", "is-out"], ["-"], ["use backtracking", "is-done"]), "<b>Conclusion.</b> Greedy is wrong when a large bill leaves an amount that the other bills cannot make."],
                ]);
            }
            return rowFrames([
                [s(full, ["empty"], ["$60"]), "Same request: <code>$60</code> from one <code>$50</code> and three <code>$20</code> bills. The solver may undo a choice."],
                [s(full, ["try 1 × $50", "is-act"], ["$10"]), "It still tries large bills first: the most <code>$50</code> bills possible is <code>1</code>."],
                [s(full, ["1 × $50 + 0 × $20", "is-out"], ["$10", "is-out"]), "No <code>$20</code> fits into <code>$10</code>, and there is no smaller bill. This branch is a dead end."],
                [s(full, ["remove the $50", "is-act"], ["$60"]), "Backtrack. Try <code>0</code> of the <code>$50</code> bill, so <code>$60</code> is open again."],
                [s(full, ["try 3 × $20", "is-act"], ["$0", "is-done"]), "For <code>$20</code>: <code>min(60 // 20, 3) = 3</code>. The remainder becomes <code>0</code>."],
                [s(full, ["{20: 3}", "is-done"], ["$0", "is-done"], ["plan found", "is-done"]), "A full plan exists. Until now no cassette count has been changed."],
                [s(["$50 × 1", "$20 × 0"], ["{20: 3}", "is-done"], ["$0"], ["dispensed", "is-done"]), "Only now subtract the plan from stock, in one step. The cassettes are <code>{50: 1, 20: 0}</code>."],
                [s(["$50 × 1", "$20 × 0"], ["ask $60 again", "is-act"], ["$10", "is-out"], ["None, stock unchanged", "is-out"]), "A second <code>$60</code> request has no solution. It returns <code>None</code> and the stock is not touched."],
                [s(["$50 × 1", "$20 × 0"], ["search, then commit", "is-done"], ["-"], ["never a false refusal", "is-done"]), "<b>Conclusion.</b> Backtracking refuses only when no combination exists, and changes stock only after a complete plan is found."],
            ]);
        },
    };

    /* ---- 65. lld-chess-two-stage ---- */
    VIZ["lld-chess-two-stage"] = {
        title: "Two-Stage Chess Validation: Pseudo-Legal -> King-Safety Filter",
        legend: [["lg-act", "working"], ["lg-done", "legal"], ["lg-out", "king exposed"]],
        build() {
            const N = {
                piece: { x: 12, y: 46, w: 150, h: 48, label: "1. Piece rules" },
                sim: { x: 202, y: 46, w: 150, h: 48, label: "2. Apply + check" },
                undo: { x: 392, y: 46, w: 150, h: 48, label: "3. Undo, keep?" },
            };
            const E = [{ a: "piece", b: "sim" }, { a: "sim", b: "undo" }];
            const cap = (a, b) => [[277, 154, a], [277, 180, b]];
            return sceneFrames(556, 196, N, E, [
                [{ caps: cap("pinned rook: WK (0,0), WR (0,1), BR (0,4)", "which rook moves are legal?") }, "A white rook stands between its king and a black rook. It is pinned, and the rook class should not need to know that."],
                [{ n: { piece: "n-act" }, sub: { piece: "shape + blocking" }, caps: cap("candidates: row 0 and column 1", "10 pseudo-legal moves") }, "Stage 1: <code>Rook</code> slides until a piece blocks it. It returns <code>10</code> squares and ignores the king."],
                [{ n: { piece: "n-done", sim: "n-act" }, e: { "piece>sim": "e-act" }, sub: { sim: "try (1,1)" }, caps: cap("apply (0,1) -> (1,1)", "black rook now sees the king") }, "Stage 2: apply one candidate, <code>(1,1)</code>, on the real board and ask <code>is_in_check('W')</code>."],
                [{ n: { piece: "n-done", sim: "n-out", undo: "n-act" }, e: { "sim>undo": "e-act" }, sub: { sim: "in check: True", undo: "discard" }, caps: cap("board restored", "(1,1) is rejected") }, "The king is attacked, so <code>(1,1)</code> is dropped. <code>undo</code> puts the board back in <code>O(1)</code>."],
                [{ n: { piece: "n-done", sim: "n-act" }, e: { "piece>sim": "e-act" }, sub: { sim: "try (0,2)" }, caps: cap("apply (0,1) -> (0,2)", "rook still blocks row 0") }, "Next candidate, <code>(0,2)</code>. The rook stays between the two pieces."],
                [{ n: { piece: "n-done", sim: "n-done", undo: "n-done" }, e: { "piece>sim": "e-done", "sim>undo": "e-done" }, sub: { sim: "in check: False", undo: "keep" }, caps: cap("board restored", "(0,2) is legal") }, "Not in check: keep the move, then undo as before. Every candidate takes this same path."],
                [{ n: { piece: "n-done", sim: "n-done", undo: "n-done" }, sub: { undo: "3 of 10 kept" }, caps: cap("legal: (0,2) (0,3) (0,4)", "no pin code anywhere") }, "Only the three moves along row 0 survive, including the capture on <code>(0,4)</code>."],
                [{ n: { sim: "n-cmp", undo: "n-cmp" }, caps: cap("no legal moves + in check = checkmate", "no legal moves + not in check = stalemate") }, "The same filter over all pieces gives the game result: an empty legal list means <b>checkmate</b> or <b>stalemate</b>."],
                [{ n: { piece: "n-done", sim: "n-done", undo: "n-done" }, e: { "piece>sim": "e-done", "sim>undo": "e-done" }, caps: cap("pieces: how they move", "board: is my king safe?") }, "<b>Conclusion.</b> Keep movement shape in the pieces and king safety in one apply-check-undo filter. Pins and check escapes come for free."],
            ]);
        },
    };

    /* ---- 66. q-chess-pin-filter ---- */
    VIZ["q-chess-pin-filter"] = {
        title: "Pinned White Rook at (0,1): Pseudo-Legal vs Two-Stage Legal Filter",
        legend: [["lg-act", "pinned piece"], ["lg-cmp", "candidate"], ["lg-done", "legal"], ["lg-out", "illegal"]],
        options: [
            { value: "legal", label: "Two-Stage Pin-Safe Filter" },
            { value: "pseudo", label: "Pseudo-Legal Only (Bug)" },
        ],
        build(opt = "legal") {
            const board = (rook) => {
                const g = [0, 1, 2, 3].map(() => ["·", "·", "·", "·", "·"]);
                g[0][0] = "WK";
                g[0][4] = "BR";
                g[rook[0]][rook[1]] = "WR";
                return g;
            };
            const paint = (list, cls) => Object.fromEntries(list.map((k) => [k, cls]));
            const col = ["1,1", "2,1", "3,1"];
            const row = ["0,2", "0,3", "0,4"];
            const f = (rook, marks, note) => ({ stage: gridHTML(board(rook), marks), note });
            const base = { "0,0": "is-head", "0,1": "is-act" };
            if (opt === "pseudo") {
                return [
                    f([0, 1], base, "White king at <code>(0,0)</code>, white rook at <code>(0,1)</code>, black rook at <code>(0,4)</code>. White to move."),
                    f([0, 1], { ...base, "0,4": "is-out" }, "The white rook is the only piece between the black rook and the white king. It is <b>pinned</b>."),
                    f([0, 1], { ...base, ...paint(row, "is-cmp") }, "The rook rule slides right: <code>(0,2)</code>, <code>(0,3)</code> and the capture on <code>(0,4)</code>. Left is its own king."),
                    f([0, 1], { ...base, ...paint([...row, ...col], "is-cmp") }, "It also slides down column 1, <code>(1,1)</code> to <code>(7,1)</code>, because those squares are empty. That is <code>10</code> moves."),
                    f([0, 1], { ...base, "1,1": "is-cmp" }, "The buggy engine accepts all of them without looking at the king. The player picks <code>(1,1)</code>."),
                    f([1, 1], { "0,0": "is-head", "1,1": "is-act" }, "The rook moves down. Row 0 between the king and the black rook is now empty."),
                    f([1, 1], { "0,0": "is-out", "0,1": "is-out", "0,2": "is-out", "0,3": "is-out", "0,4": "is-out" }, "The black rook attacks the white king along row 0. The engine let White leave its own king in check."),
                    f([1, 1], { "0,0": "is-out", "1,1": "is-out" }, "<b>Conclusion.</b> Pseudo-legal moves are only candidates. Without the king-safety filter, pinned pieces make illegal moves."),
                ];
            }
            return [
                f([0, 1], { ...base, ...paint([...row, ...col], "is-cmp") }, "Stage 1 gives <code>10</code> candidates for the rook: three on row 0 and seven down column 1."),
                f([1, 1], { "0,0": "is-head", "1,1": "is-cmp" }, "Stage 2 starts: apply <code>(0,1) -&gt; (1,1)</code> on the board."),
                f([1, 1], { "0,0": "is-out", "0,4": "is-out", "1,1": "is-cmp" }, "<code>is_in_check('W')</code> is <code>True</code>: the black rook now sees the king."),
                f([0, 1], { ...base, "1,1": "is-out" }, "Undo the move and discard <code>(1,1)</code>. The other squares of column 1 fail the same way."),
                f([0, 2], { "0,0": "is-head", "0,2": "is-done", "1,1": "is-out", "2,1": "is-out", "3,1": "is-out" }, "Apply <code>(0,2)</code>. The rook still blocks row 0, so the king is safe. Keep it, then undo."),
                f([0, 3], { "0,0": "is-head", "0,2": "is-done", "0,3": "is-done", "1,1": "is-out", "2,1": "is-out", "3,1": "is-out" }, "Apply <code>(0,3)</code>: still blocked. Keep it, then undo."),
                f([0, 4], { "0,0": "is-head", "0,2": "is-done", "0,3": "is-done", "0,4": "is-done", "1,1": "is-out", "2,1": "is-out", "3,1": "is-out" }, "Apply <code>(0,4)</code>: the rook captures the attacker, so there is no threat left. Keep it, and undo restores the captured rook."),
                f([0, 1], { ...base, ...paint(row, "is-done"), ...paint(col, "is-out") }, "The board is exactly as it was. Legal moves: <code>(0,2), (0,3), (0,4)</code>."),
                f([0, 1], { ...base, ...paint(row, "is-done") }, "<b>Conclusion.</b> Apply, check, undo handles pins with no special pin geometry, while each piece stays simple."),
            ];
        },
    };

    /* ---- 67. lld-fs-composite-search ---- */
    VIZ["lld-fs-composite-search"] = {
        title: "Composite File System Tree + Uniform size_bytes()",
        legend: [["lg-act", "visiting"], ["lg-cmp", "tested, no match"], ["lg-done", "matched / summed"]],
        build() {
            const N = {
                root: { x: 210, y: 12, w: 130, h: 36, label: "/ (Dir)" },
                logs: { x: 70, y: 90, w: 130, h: 36, label: "logs/ (Dir)" },
                docs: { x: 370, y: 90, w: 130, h: 36, label: "docs/ (Dir)" },
                f1: { x: 8, y: 172, w: 128, h: 36, label: "app.log 2000" },
                f2: { x: 154, y: 172, w: 112, h: 36, label: "tiny.log 2" },
                f3: { x: 366, y: 172, w: 140, h: 36, label: "readme.md 1500" },
            };
            const E = [{ a: "root", b: "logs" }, { a: "root", b: "docs" }, { a: "logs", b: "f1" }, { a: "logs", b: "f2" }, { a: "docs", b: "f3" }];
            const cap = (t) => [[275, 242, t]];
            return sceneFrames(550, 258, N, E, [
                [{ caps: cap("every node is an FSNode with size_bytes()") }, "A directory holds files and other directories. Both kinds answer the same call, <code>size_bytes()</code>."],
                [{ n: { logs: "n-act", f1: "n-done", f2: "n-done" }, e: { "logs>f1": "e-act", "logs>f2": "e-act" }, sub: { logs: "2000 + 2 = 2002" }, caps: cap("a directory sums its children") }, "A file returns its own length. <code>logs/</code> adds its two children: <code>2002</code>."],
                [{ n: { root: "n-act", logs: "n-done", docs: "n-done", f3: "n-done" }, e: { "root>logs": "e-act", "root>docs": "e-act" }, sub: { root: "2002 + 1500 = 3502", logs: "2002", docs: "1500" }, caps: cap("the same call works at every level") }, "The root does the same thing one level up and gets <code>3502</code>. No code asks whether a child is a file or a folder."],
                [{ n: { root: "n-act" }, caps: cap("find(/, ext .log AND size >= 1000)") }, "Now a search. One filter object combines two small rules, and one walk of the tree applies it."],
                [{ n: { root: "n-cmp", logs: "n-act" }, e: { "root>logs": "e-act" }, caps: cap("matches: []") }, "The walk enters <code>logs/</code>. A directory is not a <code>.log</code> file, so it is not a match, but its children are still visited."],
                [{ n: { root: "n-cmp", logs: "n-cmp", f1: "n-done" }, e: { "logs>f1": "e-act" }, sub: { f1: ".log yes, size yes" }, caps: cap("matches: [app.log]") }, "<code>app.log</code> ends in <code>.log</code> and has <code>2000</code> bytes: both rules pass."],
                [{ n: { root: "n-cmp", logs: "n-cmp", f1: "n-done", f2: "n-cmp" }, e: { "logs>f2": "e-act" }, sub: { f2: ".log yes, size no" }, caps: cap("matches: [app.log]") }, "<code>tiny.log</code> has the right ending but only <code>2</code> bytes, so the combined rule is false."],
                [{ n: { root: "n-cmp", logs: "n-cmp", f1: "n-done", f2: "n-cmp", docs: "n-act", f3: "n-cmp" }, e: { "root>docs": "e-act", "docs>f3": "e-act" }, sub: { f3: ".log no, size yes" }, caps: cap("matches: [app.log]") }, "In <code>docs/</code>, <code>readme.md</code> is big enough but does not end in <code>.log</code>."],
                [{ n: { f1: "n-done" }, caps: cap("new search = new spec, same walk") }, "To search by name or date, write a new small rule and combine it. <code>find</code> itself does not change."],
                [{ n: { root: "n-done", logs: "n-done", f1: "n-done" }, e: { "root>logs": "e-done", "logs>f1": "e-done" }, caps: cap("result: /logs/app.log") }, "<b>Conclusion.</b> Composite gives one way to walk any tree, and Specification gives filters you can combine without new <code>find_by_...</code> methods."],
            ]);
        },
    };

    /* ---- 68. q-fs-composite-find ---- */
    VIZ["q-fs-composite-find"] = {
        title: "File Search: Hardcoded Methods vs Composable Specification find()",
        legend: [["lg-act", "working on now"], ["lg-done", "matched"], ["lg-out", "rejected / problem"]],
        options: [
            { value: "spec", label: "Composite + Specification find()" },
            { value: "hard", label: "Hardcoded Search Methods" },
        ],
        build(opt = "spec") {
            if (opt === "hard") {
                const files = ["a.log 2000", "b.log 50", "c.txt 3000"];
                return rowFrames([
                    [[["Files (name, size)", files], ["Methods", [["find_by_ext()", "is-act"]]], [".log", ["a.log", "b.log"]]], "First need: find files by ending. One method, <code>find_by_ext(\".log\")</code>, returns <code>a.log</code> and <code>b.log</code>."],
                    [[["Files (name, size)", files], ["Methods", ["find_by_ext()", ["find_by_min_size()", "is-act"]]], ["size >= 1000", ["a.log", "c.txt"]]], "Second need: find big files. A second method, with its own loop over the files."],
                    [[["Files (name, size)", files], ["Methods", ["find_by_ext()", "find_by_min_size()", ["find_by_ext_and_size()", "is-act"]]]], "Third need: both at once. The two old methods cannot be joined, so a <b>third</b> method is written."],
                    [[["Files (name, size)", [["a.log 2000", "is-done"], ["b.log 50", "is-out"], ["c.txt 3000", "is-out"]]], ["Result", [["['a.log']", "is-done"]]]], "<code>find_by_ext_and_size(files, \".log\", 1000)</code> gives <code>['a.log']</code>. <code>b.log</code> is too small and <code>c.txt</code> has the wrong ending."],
                    [[["Criteria", ["ext", "size", ["owner", "is-act"]]], ["Possible methods", [["3 criteria: 7", "is-cmp"]]]], "Now add <b>owner</b>. To cover every mix of 3 criteria you need <code>7</code> methods."],
                    [[["Criteria", ["ext", "size", "owner", ["date", "is-act"]]], ["Possible methods", [["4 criteria: 15", "is-out"]]]], "Add <b>date</b> and it is <code>15</code> methods. Each new criterion about doubles the count."],
                    [[["Query", [["size >= 1000 OR ext == .log", "is-act"]]], ["Method for it", [["none", "is-out"]]]], "An <code>OR</code> or <code>NOT</code> query fits none of these names. It needs yet more methods."],
                    [[["Bug in the loop", [["skips hidden files", "is-out"]]], ["Copies to fix", [["find_by_ext", "is-out"], ["find_by_min_size", "is-out"], ["find_by_ext_and_size", "is-out"]]]], "Every method repeats the walk over the files, so one bug in the walk must be fixed in every copy."],
                    [[["Better", [["one walk: find()", "is-done"], ["small filters you combine", "is-done"]]]], "<b>Conclusion.</b> Keep the walk in one <code>find()</code> and pass the rule in. Then a new rule is one small function, not many new methods."],
                ]);
            }
            const spec = ["Spec", [["ext('.log') AND min_size(1000)", "is-act"]]];
            const res = (c) => ["matches", c];
            const hit = res([["/logs/app.log", "is-done"]]);
            const none = res(["empty"]);
            return rowFrames([
                [[["Tree", ["/logs/app.log 2000", "/logs/tiny.log 2", "/docs/readme.md 1500"]], spec, ["Stack", [["/", "is-act"]]], none], "Files have a size in bytes. <code>find(\"/\", spec)</code> starts with only the root <code>/</code> on a stack. The top is on the right."],
                [[spec, ["Popped", [["/  (folder)", "is-act"]]], ["Stack", ["/logs", "/docs"]], none], "<code>/</code> is a folder, so push its children in reverse sorted order. <code>/docs</code> ends up on top."],
                [[spec, ["Popped", [["/docs  (folder)", "is-act"]]], ["Stack", ["/logs", "/docs/readme.md"]], none], "Pop <code>/docs</code>. It is also a folder, so its child is pushed. The walk never tests a folder against the spec."],
                [[spec, ["Popped", [["readme.md", "is-act"]]], ["Test", [["ends .log: no", "is-out"]]], ["Stack", ["/logs"]], none], "<code>readme.md</code> is a file. It does not end in <code>.log</code>, so <code>AND</code> stops there. No match."],
                [[spec, ["Popped", [["/logs  (folder)", "is-act"]]], ["Stack", ["/logs/tiny.log", "/logs/app.log"]], none], "Pop <code>/logs</code> and push its two files, so that <code>app.log</code> comes out first."],
                [[spec, ["Popped", [["app.log", "is-act"]]], ["Test", [["ends .log: yes", "is-done"], ["2000 >= 1000: yes", "is-done"]]], ["Stack", ["/logs/tiny.log"]], hit], "Both rules pass, so <code>/logs/app.log</code> is added to the matches."],
                [[spec, ["Popped", [["tiny.log", "is-act"]]], ["Test", [["ends .log: yes", "is-done"], ["2 >= 1000: no", "is-out"]]], ["Stack", ["empty"]], hit], "<code>tiny.log</code> has the right ending but is only <code>2</code> bytes, so it is rejected."],
                [[["Stack", ["empty"]], res([["['/logs/app.log']", "is-done"]]), ["root.size_bytes()", [["2000 + 2 + 1500 = 3502", "is-done"]]]], "The stack is empty, so the walk ends. The same tree also adds up sizes: a folder is the sum of its children."],
                [[["New rule", [["owner('ana')", "is-act"]]], ["find()", [["not changed", "is-done"]]], ["Combine with", ["and_spec", "or_spec", "not_spec"]]], "<b>Conclusion.</b> One walk plus small rules that combine covers any query. A new rule is one function and <code>find()</code> stays as it is."],
            ]);
        },
    };

    /* ---- 69. lld-editor-undo-redo ---- */
    VIZ["lld-editor-undo-redo"] = {
        title: "Q&A Unified Vote Toggle & Flip Delta Math",
        legend: [["lg-act", "vote action"], ["lg-done", "exact score + delta"], ["lg-out", "wrong / refused"]],
        build() {
            const s = (votes, score) => [["votes", votes], ["score", [[score, "is-done"]]]];
            const act = (t) => ["action", [[t, "is-act"]]];
            const d = (t) => ["delta = new - old", [t]];
            return rowFrames([
                [[["post by", ["author-1"]], ...s(["empty"], "0")], "A post keeps one map, <code>votes[user] = +1 or -1</code>, and a running <code>score</code>."],
                [[act("u1 votes +1"), d("(+1) - (0) = +1"), ...s(["u1: +1"], "1")], "<code>u1</code> has no vote yet, so <code>old = 0</code> and <code>new = +1</code>. The score becomes <code>1</code>."],
                [[act("u2 votes +1"), d("(+1) - (0) = +1"), ...s(["u1: +1", "u2: +1"], "2")], "A second user votes. The map has one entry per user, so the score is <code>2</code>."],
                [[act("u1 clicks -1"), ["naive: score - 1", [["1", "is-out"]]], ...s(["u1: +1", "u2: +1"], "2")], "<code>u1</code> now clicks down. Just subtracting 1 would give <code>1</code>, but the real votes are one up and one down."],
                [[act("u1 clicks -1"), d("(-1) - (+1) = -2"), ...s([["u1: -1", "is-act"], "u2: +1"], "0")], "A flip removes the old <code>+1</code> and adds <code>-1</code>, so <code>delta = -2</code> and the score is <code>0</code>."],
                [[act("u1 clicks -1 again"), d("(0) - (-1) = +1"), ...s(["u2: +1"], "1")], "Clicking the same vote turns it off: <code>new = 0</code>. The entry for <code>u1</code> is deleted and the score is <code>1</code>."],
                [[act("author-1 votes +1"), ["result", [["ValueError: own post", "is-out"]]], ...s(["u2: +1"], "1")], "The guard runs before anything changes, so a vote on your own post is refused and the score stays <code>1</code>."],
                [[act("u2 clicks +1 again"), d("(0) - (+1) = -1"), ...s(["empty"], "0"), ["send", ["PostVoted(author-1, -1)"]]], "Every accepted vote returns its <code>delta</code>. A reputation listener can use it, so the post does not need karma rules."],
                [[["one formula", [["delta = new - old", "is-done"]]], ["covers", ["new vote", "flip", "toggle off"]]], "<b>Conclusion.</b> Store one vote per user per post and add <code>new - old</code>. Then double votes are impossible and the score stays exact."],
            ]);
        },
    };

    /* ---- 70. q-editor-command-undo ---- */
    VIZ["q-editor-command-undo"] = {
        title: "TextEditor Undo/Redo: Memento Snapshots vs Reversible Commands",
        legend: [["lg-act", "active now"], ["lg-done", "buffer state"], ["lg-out", "problem / cleared"]],
        options: [
            { value: "cmd", label: "Reversible Delta Commands" },
            { value: "snap", label: "Full Memento Snapshots" },
        ],
        build(opt = "cmd") {
            const pane = (buf, u, r, note, mark = "is-done", uTitle = "undo_stack", rTitle = "redo_stack") => ({
                stage: panesHTML([{ title: "Buffer", items: [{ text: buf, cls: mark }] }, { title: uTitle, items: u, empty: "empty" }, { title: rTitle, items: r, empty: "empty" }]),
                note,
            });
            if (opt === "snap") {
                const sn = (buf, u, r, note, mark) => pane(buf, u, r, note, mark, "undo snapshots", "redo snapshots");
                return [
                    sn('""', [], [], "An empty editor. This design saves a full copy of the text before every edit."),
                    sn('"Hello"', ['""'], [], "<code>insert(0, \"Hello\")</code> first saves the old text <code>\"\"</code>, then changes the buffer."),
                    sn('"Hello World"', ['""', '"Hello"'], [], "<code>insert(5, \" World\")</code> saves all of <code>\"Hello\"</code>, even though only the new part differs."),
                    sn('"Hello"', ['""'], [{ text: '"Hello World"', cls: "is-act" }], "<code>undo()</code> moves the current text to redo and takes back the last snapshot. No inverse maths is needed."),
                    sn('"Hello World"', ['""', '"Hello"'], [], "<code>redo()</code> does the same swap in the other direction."),
                    sn('"Hello"', ['""'], [{ text: '"Hello World"' }], "One more <code>undo()</code> leaves a future waiting on the redo stack."),
                    sn('"Hello!"', ['""', '"Hello"'], [{ text: "cleared", cls: "is-out" }], "A new edit, <code>insert(5, \"!\")</code>, clears the redo stack. That old future no longer fits the text."),
                    pane('5 MB document', ["5 MB copy", "5 MB copy", "... 1,000 copies"], [], "Now use a <code>5 MB</code> document and <code>1,000</code> edits. The copies take about <code>5 GB</code> of memory.", "is-out", "undo snapshots", "redo snapshots"),
                    { stage: stackHTML(rowHTML("Small text", [{ t: "snapshots are fine and simple", c: "is-done" }]), rowHTML("Large text", [{ t: "store only the change", c: "is-act" }])), note: "<b>Conclusion.</b> Snapshots are easy to get right, but their cost grows with edits times document size. For large documents use reversible commands." },
                ];
            }
            const ins = "Ins(0,'Hello World')";
            const del = "Del(5,6)";
            return [
                pane('""', [], [], "An empty editor. Each edit will be an object that can <code>apply</code> itself and <code>revert</code> itself."),
                pane('"Hello World"', [ins], [], "<code>execute(InsertCmd(0, \"Hello World\"))</code> applies the command and pushes it on the undo stack."),
                pane('"Hello"', [ins, { text: del + " saved ' World'", cls: "is-act" }], [], "<code>DeleteCmd(5, 6)</code> saves the 6 characters it removes. That is all it needs to undo."),
                pane('"Hello"', [ins], [], "<code>undo()</code> pops the last command, <code>Del(5,6)</code>, from the undo stack.", "is-act"),
                pane('"Hello World"', [ins], [{ text: del, cls: "is-act" }], "<code>revert()</code> puts <code>' World'</code> back at position 5. The command moves to the redo stack."),
                pane('"Hello World!"', [ins, { text: "Ins(11,'!')", cls: "is-act" }], [del], "Instead of redo, the user types <code>!</code> at position 11. But <code>Del(5,6)</code> is still waiting."),
                pane('"Hello!"', [ins, "Ins(11,'!')"], [{ text: del + " replayed", cls: "is-out" }], "If it stayed, <code>redo()</code> would cut 6 characters from a text it never saw and give <code>\"Hello!\"</code>.", "is-out"),
                pane('"Hello World!"', [ins, "Ins(11,'!')"], [{ text: "cleared", cls: "is-out" }], "So every new <code>execute()</code> clears the redo stack."),
                pane('"Hello World!"', [ins, "Ins(11,'!')"], [], "Now <code>redo()</code> finds an empty stack and does nothing."),
                { stage: stackHTML(rowHTML("Stored", [{ t: "only the changed characters", c: "is-done" }]), rowHTML("Branching", [{ t: "new edit clears redo", c: "is-done" }])), note: "<b>Conclusion.</b> Reversible commands use memory for the edited text, not one document copy per edit, as long as redo is cleared on every new edit." },
            ];
        },
    };

    /* ---- 71. lld-testability-fakes ---- */
    VIZ["lld-testability-fakes"] = {
        title: "Testability by Design: In-Memory Fakes + Shared LSP Contract Suite",
        legend: [["lg-act", "running contract"], ["lg-done", "verified"], ["lg-out", "failed"]],
        build() {
            const N = {
                suite: { x: 18, y: 68, w: 155, h: 48, label: "Contract Test Suite", sub: "cache with cap 2" },
                fake: { x: 225, y: 20, w: 145, h: 44, label: "InMemoryFake", sub: "fast unit test" },
                prod: { x: 225, y: 118, w: 145, h: 44, label: "RealAdapter", sub: "CI integration" },
                ok: { x: 420, y: 68, w: 108, h: 48, label: "Swappable" },
            };
            const E = [{ a: "suite", b: "fake" }, { a: "suite", b: "prod" }, { a: "fake", b: "ok" }, { a: "prod", b: "ok" }];
            const cap = (t) => [[272, 202, t]];
            const both = { "suite>fake": "e-done", "fake>ok": "e-done" };
            const all = { "suite>fake": "e-done", "suite>prod": "e-done", "fake>ok": "e-done", "prod>ok": "e-done" };
            return sceneFrames(545, 212, N, E, [
                [{ n: { suite: "n-ghost", ok: "n-ghost" }, caps: cap("two caches, one promise") }, "A fake and a real cache must behave the same. If they drift apart, unit tests pass and production fails."],
                [{ n: { suite: "n-act" }, caps: cap("suite takes make_cache(capacity)") }, "Write the rules <b>once</b>. The suite receives a factory, so it does not know which class it is testing."],
                [{ n: { suite: "n-act", fake: "n-act" }, e: { "suite>fake": "e-act" }, caps: cap("put a=1, b=2  ->  get: 1, 2") }, "Run it on <code>InMemoryFake</code>: put <code>a=1</code> and <code>b=2</code>, then read both back."],
                [{ n: { suite: "n-act", fake: "n-act" }, e: { "suite>fake": "e-act" }, caps: cap("put a=99  ->  get: 99, 2") }, "Edge case: writing <code>a</code> again is an overwrite. It must <b>not</b> push out <code>b</code>."],
                [{ n: { fake: "n-done" }, e: { "suite>fake": "e-done" }, caps: cap("fake passes") }, "The fake passes. It can run on every save, with no network and no database."],
                [{ n: { fake: "n-done", prod: "n-act" }, e: { "suite>fake": "e-done", "suite>prod": "e-act" }, caps: cap("the same suite, no edits") }, "In CI, run exactly the same suite against the real adapter."],
                [{ n: { fake: "n-done", prod: "n-out" }, e: { "suite>fake": "e-done", "suite>prod": "e-act" }, caps: cap("get b: expected 2, got null") }, "Suppose the adapter evicts before checking that the key exists. Overwriting <code>a</code> drops <code>b</code>, and the suite catches it."],
                [{ n: { fake: "n-done", prod: "n-done", ok: "n-done" }, e: all, caps: cap("evict only for a NEW key") }, "Fix it: evict only when the key is new and the cache is full. Now both pass the same rules."],
                [{ n: { fake: "n-done", prod: "n-done", ok: "n-done" }, e: all, caps: cap("asserts results, not internal calls") }, "Later you rewrite the adapter inside. The tests still pass, because they check <code>get</code> results and not which internal methods ran."],
                [{ n: { suite: "n-done", fake: "n-done", prod: "n-done", ok: "n-done" }, e: all, caps: cap("1 suite, every implementation") }, "<b>Conclusion.</b> One contract suite run on every implementation proves they can be swapped, and keeps the fake honest."],
            ]);
        },
    };

    /* ---- 72. q-di-deterministic-test ---- */
    VIZ["q-di-deterministic-test"] = {
        title: "CouponRedeemer: Wall-Clock Global State vs Injected Deterministic Ports",
        legend: [["lg-act", "test step"], ["lg-done", "deterministic"], ["lg-out", "flaky / coupled"]],
        options: [
            { value: "di", label: "Injected FakeRepo + Clock + IDGen" },
            { value: "global", label: "Global Dict + time.time()" },
        ],
        build(opt = "di") {
            if (opt === "global") {
                const g = (used, c = "") => ["GLOBAL_COUPONS", [["SAVE10", c], [`used=${used}`, c]]];
                return rowFrames([
                    [[g("False"), ["expires_at", ["time.time() + 100"]]], "The coupons live in a global dict, and the function reads the real clock itself."],
                    [[["test A", [["redeem SAVE10", "is-act"]]], g("True"), ["result", [["True", "is-done"]]]], "Test A redeems <code>SAVE10</code>. It passes, but it leaves <code>used=True</code> behind in the global dict."],
                    [[["test B", [["redeem SAVE10", "is-act"]]], g("True", "is-out"), ["result", [["expected True, got False", "is-out"]]]], "Test B expects a fresh coupon. It gets <code>False</code> because of what test A did."],
                    [[["B alone", [["passes", "is-done"]]], ["A then B", [["fails", "is-out"]]]], "The same test passes or fails depending on the order. Running tests in parallel makes it even less predictable."],
                    [[["test expiry", [["need time past expires_at", "is-act"]]], ["option 1", [["sleep(100)", "is-out"]]]], "To test expiry you could wait 100 seconds. The test suite becomes very slow."],
                    [[["option 2", [["patch time.time", "is-out"]]], ["test depends on", ["module imports", "private code"]]], "Or replace <code>time.time</code> in the test. Now the test breaks when the code imports the clock differently."],
                    [[["wanted", [["now == expires_at", "is-act"]]], ["real clock", [["moves between lines", "is-out"]]]], "The exact boundary cannot be hit: you cannot make the real clock stop on one value."],
                    [[["hidden inputs", [["global dict", "is-out"], ["wall clock", "is-out"]]], ["cure", [["pass them in", "is-act"]]]], "<b>Conclusion.</b> A class that is hard to test is hiding its inputs. Inject the repo, the clock and the ID generator."],
                ]);
            }
            const repo = (s, o = "False") => ["repo", [`SAVE10 ends 100, used=${s}`, `OLD ends 50, used=${o}`]];
            const clock = (t) => ["clock()", [t]];
            const out = (t, c = "is-done") => ["result", [[t, c]]];
            const call = (t) => ["call", [[t, "is-act"]]];
            return rowFrames([
                [[repo("False"), clock("50"), ["id_gen", ["R-1, R-2, ..."]]], "The test builds a fake repo, a clock fixed at <code>50</code> and a counting ID generator, and passes all three into the service."],
                [[call("redeem('SAVE10')"), repo("False"), clock("50")], "<code>SAVE10</code> is found and not used. The next check is time."],
                [[call("redeem('SAVE10')"), ["checks", [["found", "is-done"], ["not used", "is-done"], ["50 >= 100: no", "is-done"]]], clock("50")], "<code>50</code> is before <code>100</code>, so the coupon has not expired."],
                [[call("redeem('SAVE10')"), repo("True"), out("(True, 'R-1')")], "Mark it used, save it, and return the first ID. The test knows it will be exactly <code>R-1</code>."],
                [[call("redeem('SAVE10') again"), repo("True"), out("(False, 'ALREADY_USED')", "is-cmp")], "The second call is refused before an ID is made, so no ID is wasted."],
                [[call("redeem('OLD')"), clock("50"), ["check", ["50 >= 50: yes"]], out("(False, 'EXPIRED')", "is-cmp")], "The exact boundary: when <code>now == expires_at</code> the coupon is already expired."],
                [[call("redeem('OLD')"), clock("49"), repo("True", "True"), out("(True, 'R-2')")], "Set the clock to <code>49</code> and the same coupon works. Both sides of the boundary are tested with no waiting."],
                [[call("redeem('NOPE')"), ["repo.get", ["nothing"]], out("(False, 'NOT_FOUND')", "is-cmp")], "An unknown code is the last path. Each test builds its own repo, so no test can disturb another."],
                [[["every input", [["repo", "is-done"], ["clock", "is-done"], ["id_gen", "is-done"]]], ["test run", [["same result every time", "is-done"]]]], "<b>Conclusion.</b> When time, data and IDs are passed in, the test controls them, and it is fast and repeatable."],
            ]);
        },
    };

    /* ---- 73. lld-expand-contract-api ---- */
    VIZ["lld-expand-contract-api"] = {
        title: "Expand-Contract Safe Public API Evolution Under Hyrum's Law",
        legend: [["lg-act", "active phase"], ["lg-done", "safe state"], ["lg-out", "broken"]],
        build() {
            const N = {
                v1: { x: 20, y: 68, w: 135, h: 48, label: "1. Legacy v1", sub: "charge(cents)" },
                v2: { x: 192, y: 68, w: 172, h: 48, label: "2. Expand + Delegate", sub: "charge() -> charge_money()" },
                v3: { x: 396, y: 68, w: 135, h: 48, label: "3. Contract v2", sub: "charge_money(Money)" },
            };
            const cap = (a, b) => [[274, 26, a], [274, 164, b]];
            const e1 = { "v1>v2": "e-act" };
            const d1 = { "v1>v2": "e-done" };
            return sceneFrames(548, 176, N, [{ a: "v1", b: "v2" }, { a: "v2", b: "v3" }], [
                [{ n: { v1: "n-act", v2: "n-ghost", v3: "n-ghost" }, caps: cap("callers on old API: 3", "you want to pass Money, not cents") }, "Three callers use <code>charge(cents)</code>. You want a method that takes <code>Money</code> (amount and currency)."],
                [{ n: { v1: "n-out", v2: "n-ghost", v3: "n-ghost" }, caps: cap("callers broken: 3", "rename in one commit") }, "The naive way is to change the method in one step. All three callers break at once, including ones you do not control."],
                [{ n: { v1: "n-idle", v2: "n-act", v3: "n-ghost" }, e: e1, caps: cap("callers broken: 0", "Phase 1: Expand") }, "<b>Expand:</b> add <code>charge_money(Money)</code> next to the old method. Nothing that worked before changes."],
                [{ n: { v2: "n-act", v3: "n-ghost" }, e: e1, caps: cap("charge(500) -> CHARGED:500:USD", "legacy_calls = 1") }, "The old method now builds <code>Money(500, \"USD\")</code>, calls the new one and counts the call. The charging logic exists once."],
                [{ n: { v2: "n-done", v3: "n-ghost" }, e: d1, caps: cap("charge_money(500 EUR) -> CHARGED:500:EUR", "legacy_calls = 1") }, "New code calls <code>charge_money</code> directly and can use other currencies. That call does not raise the legacy count."],
                [{ n: { v1: "n-act", v2: "n-done", v3: "n-ghost" }, e: d1, caps: cap("callers on old API: 2", "Phase 2: Migrate") }, "<b>Migrate:</b> move one caller, release it and watch. If something is wrong, move that caller back."],
                [{ n: { v1: "n-idle", v2: "n-done", v3: "n-ghost" }, e: d1, caps: cap("callers on old API: 0", "no new legacy calls for the whole window") }, "Move the rest. Wait until the counter has stopped rising long enough to be sure that nobody still calls the old method."],
                [{ n: { v1: "n-ghost", v2: "n-done", v3: "n-act" }, e: { "v2>v3": "e-act" }, caps: cap("callers broken: 0", "Phase 3: Contract") }, "<b>Contract:</b> delete <code>charge()</code>. Only the new method is left."],
                [{ n: { v1: "n-ghost", v2: "n-done", v3: "n-done" }, e: { "v2>v3": "e-done" }, caps: cap("expand -> migrate -> contract", "every step can ship on its own") }, "<b>Conclusion.</b> Add first, move callers next, remove last. Remove only when the numbers show that nobody uses the old method."],
            ]);
        },
    };

    /* ---- 74. q-refactor-feature-envy ---- */
    VIZ["q-refactor-feature-envy"] = {
        title: "Refactoring Feature Envy & Shotgun Surgery into ShippingPolicy",
        legend: [["lg-act", "changing now"], ["lg-done", "clean"], ["lg-out", "problem"]],
        options: [
            { value: "clean", label: "Order + Single ShippingPolicy" },
            { value: "envy", label: "Feature Envy + Duplicated Math" },
        ],
        build(opt = "clean") {
            if (opt === "envy") {
                const reach = "order.customer.address.country";
                const rule = "US ? 500 : 2000";
                const both = (a, b, ca = "", cb = "") => [["Checkout rule", [[a, ca]]], ["Invoice rule", [[b, cb]]]];
                return rowFrames([
                    [[["Order", ["subtotal=3000", "customer > address > country=UK"]], ...both(rule, rule)], "Checkout and invoice each dig into the order and each keep their own copy of the shipping rule."],
                    [[["Checkout reads", [[reach, "is-act"]]], ["total", [["3000 + 2000 = 5000", "is-cmp"]]]], "Checkout goes three objects deep. It is more interested in the order's data than in its own, which is <b>Feature Envy</b>."],
                    [[["Invoice reads", [[reach, "is-act"]]], ["prints", [["sub=3000,ship=2000", "is-cmp"]]]], "The invoice does the same walk and the same maths. For now the two agree."],
                    [[["New rule", [["CA ships for 1200", "is-act"]]], ...both("US 500, CA 1200, else 2000", rule, "is-act", "is-cmp")], "A new rate arrives. Someone edits the checkout code."],
                    [[...both("US 500, CA 1200, else 2000", rule, "is-done", "is-out")], "The invoice copy is forgotten. No error appears, because both pieces of code still run."],
                    [[["CA order, 3000", ["same order"]], ["Checkout total", [["4200", "is-cmp"]]], ["Invoice ship", [["2000, expected 1200", "is-out"]]]], "The customer pays <code>4200</code> but the invoice says shipping was <code>2000</code>."],
                    [[["Address moves", [["country now under order.ship_to", "is-act"]]], ["Breaks", [["Checkout", "is-out"], ["Invoice", "is-out"]]]], "Both callers also know the layout of the address, so a change there breaks both."],
                    [[["One change", [["many files to edit", "is-out"]]], ["Smells", [["Feature Envy", "is-out"], ["Shotgun Surgery", "is-out"]]]], "<b>Conclusion.</b> A rule copied into its callers will drift apart. Give the rule one owner."],
                ]);
            }
            const rates = (c) => ["ShippingPolicy", [["US 500, CA 1200, else 2000", c]]];
            const out = (label, v, c = "is-done") => [label, [[v, c]]];
            return rowFrames([
                [[out("before: total", "5000", "is-cmp"), out("before: invoice", "sub=3000,ship=2000", "is-cmp")], "Before moving any code, write tests that record what a UK order of <code>3000</code> gives today."],
                [[["Order", [["destination_country() -> 'UK'", "is-act"]]]], "Step 1: give <code>Order</code> one method for the country. Callers no longer need to know how the address is stored."],
                [[["Order", ["destination_country()"]], rates("is-act")], "Step 2: put the rates in one <code>ShippingPolicy</code> with a <code>fee_for(order)</code> method."],
                [[rates("is-done"), ["Checkout", [["3000 + fee_for(order)", "is-act"]]], out("total", "3000 + 2000 = 5000")], "Step 3: checkout asks the policy. <code>UK</code> is not listed, so it gets the default <code>2000</code>."],
                [[rates("is-done"), ["Invoice", [["ship = fee_for(order)", "is-act"]]], out("prints", "sub=3000,ship=2000")], "Step 4: the invoice asks the same policy, and its own copy of the rule is deleted."],
                [[out("after: total", "5000"), out("after: invoice", "sub=3000,ship=2000")], "The recorded tests still pass for the UK order, so this refactor did not change what that caller sees."],
                [[["New rule", [["JP ships for 1800", "is-act"]]], ["Edit", [["1 line in RATES", "is-done"]]]], "Now a new rate is one line in one class."],
                [[["JP order, 3000", ["same order"]], out("Checkout total", "4800"), out("Invoice ship", "1800")], "Checkout and invoice both use it, so they cannot disagree."],
                [[["Order", [["knows its country", "is-done"]]], ["ShippingPolicy", [["knows the rates", "is-done"]]]], "<b>Conclusion.</b> Move each piece of knowledge to the one class that owns it, in small steps that keep behaviour the same."],
            ]);
        },
    };

    /* ---- 75. lld-archetype-router ---- */
    VIZ["lld-archetype-router"] = {
        title: "LLD Problem-Solving Router: 7 Archetypes -> Core Blueprint",
        legend: [["lg-act", "words to listen for"], ["lg-done", "what to reach for"]],
        build() {
            const step = (family, words, egs, reach, note) => [
                [
                    ["Family", [[family, ""]]],
                    ["You hear", words.map((w) => [w, "is-act"])],
                    ["Examples", egs],
                    ["Reach for", reach.map((r) => [r, "is-done"])],
                ],
                note,
            ];
            return rowFrames([
                [[["New prompt", [["which family is it?", "is-act"]]], ["Families", ["Lifecycle", "Pools", "Booking", "Dispatch", "Money", "Infra", "Rules"]]], "Do not start with classes. First read the prompt and pick one or two of seven families from the words it uses."],
                step("1. Lifecycle / state machine", ["states", "cancel only before X"], ["Vending", "Order", "Circuit breaker"], ["State pattern or table", "check before change"], "Rules about <b>which action is allowed now</b> point to explicit states and transitions."),
                step("2. Resource pools", ["typed slots", "nearest / smallest fit"], ["Parking lot", "Locker", "Connection pool"], ["free pool per type", "allocation strategy"], "Handing out a limited set of things points to an index of free items and a pluggable choice rule."),
                step("3. Booking / intervals", ["no double booking", "hold for 5 min"], ["Movie seats", "Hotel", "Meeting room"], ["[start, end) intervals", "hold with TTL", "ordered locks"], "Buyers competing for a time or a seat point to holds that expire and locks taken in one fixed order."),
                step("4. Spatial dispatch", ["moving agents", "pick the best one"], ["Ride hailing", "Elevator", "Courier"], ["grid or two heaps", "atomic claim"], "Moving workers point to a location or direction index, and a claim that only one request can win."),
                step("5. Money and ledgers", ["never lose a cent", "safe retries"], ["Wallet", "Splitwise", "Payments"], ["integer cents", "double entry", "idempotency key"], "Money points to whole cents, records that balance to zero and keys that make a retry harmless."),
                step("6. Infrastructure libraries", ["O(1)", "memory cap", "backpressure"], ["LRU cache", "Rate limiter", "Scheduler"], ["map + list or heap", "lock striping", "bounded queue"], "Speed and memory limits point to the right data structure and a clear rule for overload."),
                step("7. Rules, trees, history", ["AND / OR / NOT", "nested", "undo"], ["Chess", "File system", "Editor"], ["Composite", "Specification", "Command"], "Combining rules, nesting and undo point to these three patterns."),
                [[["Method", ["spot the words", "pick 1-2 families", "list the invariants", "add seams only where things change"]]], "<b>Conclusion.</b> Classify an unknown prompt first. The family then suggests the data structures, the locking and the extension points."],
            ]);
        },
    };

    /* ---- 76. lld-mental-models-gallery ---- */
    VIZ["lld-mental-models-gallery"] = {
        title: "6 Scratchpad Visualisations & Their Core Invariants",
        legend: [["lg-act", "what to draw"], ["lg-done", "invariant to watch"], ["lg-cmp", "when a requirement changes"]],
        build() {
            const step = (name, draw, inv, shift, note) => [
                [["Picture", [name]], ["Draw", [[draw, "is-act"]]], ["Must stay true", [[inv, "is-done"]]], ["If it changes", [[shift, "is-cmp"]]]],
                note,
            ];
            return rowFrames([
                [[["Stuck on a design?", [["sketch for 60 seconds", "is-act"]]], ["6 pictures", ["Secret box", "Vault", "States", "Timeline", "Index map", "Compass"]]], "There are six quick sketches. Each one has a single rule to check while you draw it."],
                step("1. Secret box", "tall boxes, one secret each", "one decision in one box", "3 boxes turn red: merge the secret", "Draw modules and who knows which secret. It shows leaked knowledge."),
                step("2. Aggregate vault", "dashed wall with one door", "no arrow to a child", "too much contention: split the vault", "Draw what must change together. Outsiders go through the root only."),
                step("3. State graph", "circles and guarded arrows", "a missing arrow is forbidden", "late payment: add HELD with timeout", "Draw the life of one object. It shows illegal moves and missing exits."),
                step("4. Contention timeline", "two threads, lock brackets", "critical sections never overlap", "slow call inside a lock: move it out", "Draw two threads side by side over time. It shows races and deadlocks."),
                step("5. Pointer / index map", "hash map into list or heap", "data and index change together", "LRU to LFU: add frequency buckets", "Draw the structures that answer the hot query. It shows the real cost of each operation."),
                step("6. Dependency compass", "core inside, adapters outside", "imports point inward only", "new client: add one outer adapter", "Draw rings with the business rules in the middle. It shows what can be tested without a database."),
                [[["Symptom", ["spread edits", "bad state", "race", "slow", "hard to test"]], ["Sketch", ["secret box", "state graph", "timeline", "index map", "compass"]]], "Pick the sketch from the symptom. The two rows line up from left to right."],
                [[["Habit", [["one picture, one rule", "is-done"]]]], "<b>Conclusion.</b> Sketch before you code and check the one rule of that picture. Most design bugs become visible there."],
            ]);
        },
    };
});

/* ==========================================================================
   Added widgets: questions that need a moving picture
   ========================================================================== */
window.COURSE_VIZ_PLUGINS.push((api) => {
    const { VIZ, cellsHTML, panesHTML, seqHTML, timelineHTML, rowHTML, stackHTML, scene } = api;

    /* ---- 77. lld-await-gap ---- */
    VIZ["lld-await-gap"] = {
        title: "One Ticket Left, Two Buyers: Where the await Sits",
        legend: [["lg-act", "running"], ["lg-done", "correct"], ["lg-out", "oversold / refused"]],
        options: [
            { value: "broken", label: "Check, await, change (broken)" },
            { value: "safe", label: "Check, change, await (safe)" },
        ],
        build(opt = "broken") {
            const m = (from, y, text, state = "e-idle", to = 1) => ({ from, to, y, text, state });
            const f = (left, msgs, note, state = "n-idle", a = "", b = "") => ({
                stage: seqHTML(540, 230, [{ x: 95, label: "Ana", sub: a }, { x: 270, label: "shop", sub: `left = ${left}`, state }, { x: 445, label: "Ben", sub: b }], msgs),
                note,
            });
            const press = [m(0, 110, "buy"), m(2, 140, "buy")];
            if (opt === "safe") {
                return [
                    f(1, [], "One ticket is left. The code will change the count <b>before</b> it waits."),
                    f(1, press, "Ana and Ben press Buy at the same time. One thread handles one of them first: Ana."),
                    f(1, [m(0, 120, "left > 0? yes", "e-act")], "Ana's code checks the count: <code>1 &gt; 0</code>.", "n-act", "running", "queued"),
                    f(0, [m(0, 120, "left > 0? yes"), m(0, 160, "left = 0", "e-act")], "On the next line it takes the ticket: <code>left = 0</code>. No <code>await</code> sits between the check and the change.", "n-act", "running", "queued"),
                    f(0, [m(0, 120, "await payment", "e-act")], "Only now does Ana wait for the payment. The thread is free for other code.", "n-idle", "waiting", "queued"),
                    f(0, [m(2, 130, "left > 0? no", "e-act"), m(1, 175, "sold out", "e-act", 2)], "Ben's code runs and sees <code>0</code>. He is refused at once and never starts a payment.", "n-act", "waiting", "refused"),
                    f(0, [m(1, 140, "paid: ticket yours", "e-done", 0)], "Ana's payment succeeds. One ticket, one owner.", "n-done", "has ticket", "refused"),
                    f(1, [m(0, 130, "payment failed", "e-act"), m(1, 175, "give back", "e-act", 0)], "The other case: the payment fails. The code must add the ticket back (<code>left = 1</code>) so someone else can buy it.", "n-act", "no ticket", "refused"),
                    f(0, [], "<b>Conclusion.</b> Check and claim in one step, then wait. Release the claim if the later step fails.", "n-done", "has ticket", "refused"),
                ];
            }
            return [
                f(1, [], "One ticket is left. The code checks the count, waits for payment, then changes the count."),
                f(1, press, "Ana and Ben press Buy at the same time. One thread handles Ana first."),
                f(1, [m(0, 120, "left > 0? yes", "e-act")], "Ana's check passes: <code>1 &gt; 0</code>.", "n-act", "running", "queued"),
                f(1, [m(0, 120, "await payment", "e-act")], "Her code reaches <code>await</code> and pauses. The count is still <code>1</code>.", "n-idle", "waiting", "queued"),
                f(1, [m(0, 120, "await payment"), m(2, 165, "left > 0? yes", "e-act")], "Ben's code runs during the pause. It also sees <code>1</code>, so his check passes.", "n-act", "waiting", "running"),
                f(1, [m(0, 120, "await payment"), m(2, 165, "await payment", "e-act")], "Ben pauses too. Both buyers now believe the ticket is theirs.", "n-idle", "waiting", "waiting"),
                f(0, [m(0, 130, "paid, left = 0", "e-act")], "Ana's payment returns. Her code subtracts 1 without checking again.", "n-act", "has ticket", "waiting"),
                f(-1, [m(0, 130, "paid, left = 0"), m(2, 175, "paid, left = -1", "e-act")], "Ben's payment returns and subtracts 1 as well. The count is <code>-1</code>: the same seat was sold twice.", "n-out", "has ticket", "has ticket?"),
                f(-1, [], "<b>Conclusion.</b> A check made before an <code>await</code> may be false after it. Claim the ticket before waiting, or check again.", "n-out", "1 ticket", "2 sold"),
            ];
        },
    };

    /* ---- 78. q-outbox-relay ---- */
    VIZ["q-outbox-relay"] = {
        title: "Transactional Outbox: A Crash Cannot Lose the Event",
        legend: [["lg-act", "happening now"], ["lg-done", "saved or handled"], ["lg-cmp", "duplicate / left out"], ["lg-out", "crash"]],
        build() {
            const N = {
                shop: { x: 14, y: 74, w: 100, h: 44, label: "Shop" },
                db: { x: 160, y: 74, w: 130, h: 44, label: "Database" },
                relay: { x: 336, y: 74, w: 90, h: 44, label: "Relay" },
                wh: { x: 472, y: 74, w: 110, h: 44, label: "Warehouse" },
            };
            const E = [{ a: "shop", b: "db" }, { a: "db", b: "relay" }, { a: "relay", b: "wh" }];
            const f = (st, note) => ({ stage: scene(596, 160, N, E, st), note });
            return [
                f({ sub: { shop: "places O1", wh: "must pack O1" } }, "An order <code>O1</code> must be saved, and the warehouse must hear about it. These are two separate systems."),
                f({ n: { shop: "n-out", db: "n-done", relay: "n-ghost", wh: "n-cmp" }, sub: { shop: "crash!", db: "order saved", wh: "never told" } }, "The simple way: save, then send. If the shop crashes between the two, the order exists but the message is lost."),
                f({ n: { shop: "n-act", db: "n-act" }, e: { "shop>db": "e-act" }, sub: { db: "order + event" } }, "Outbox way: the order <b>and</b> an event <code>evt-O1</code> are written in one database transaction. Both exist or neither does."),
                f({ n: { db: "n-done", relay: "n-act" }, e: { "db>relay": "e-act" }, sub: { db: "evt-O1 sent=false", relay: "reads it" } }, "A separate relay reads the events that are not yet marked as sent."),
                f({ n: { db: "n-done", relay: "n-act", wh: "n-act" }, e: { "relay>wh": "e-act" }, sub: { db: "evt-O1 sent=false", relay: "publish", wh: "packs O1" } }, "It publishes <code>evt-O1</code>. The warehouse packs the order and records the ID."),
                f({ n: { db: "n-done", relay: "n-out", wh: "n-done" }, sub: { db: "evt-O1 sent=false", relay: "crash!", wh: "seen: evt-O1" } }, "The relay crashes <b>before</b> it can mark the event as sent."),
                f({ n: { db: "n-done", relay: "n-act", wh: "n-done" }, e: { "db>relay": "e-act" }, sub: { db: "evt-O1 sent=false", relay: "restarted", wh: "seen: evt-O1" } }, "After the restart the database still says <code>sent=false</code>, so the relay picks the event up again."),
                f({ n: { db: "n-done", relay: "n-act", wh: "n-cmp" }, e: { "relay>wh": "e-act" }, sub: { db: "evt-O1 sent=false", relay: "publish again", wh: "seen before: skip" } }, "It sends <code>evt-O1</code> a second time. The warehouse finds the ID in its list and does nothing."),
                f({ n: { db: "n-done", relay: "n-done", wh: "n-done" }, e: { "db>relay": "e-done" }, sub: { db: "evt-O1 sent=true", relay: "marks it", wh: "packed once" } }, "Now the relay marks the event as sent. It will not be read again."),
                f({ n: { shop: "n-done", db: "n-done", relay: "n-done", wh: "n-done" }, sub: { db: "nothing unsent", wh: "packed once" } }, "<b>Conclusion.</b> The event is never lost but may arrive twice. Checking the event ID makes the second delivery harmless."),
            ];
        },
    };

    /* ---- 79. q-lru-linked-list ---- */
    VIZ["q-lru-linked-list"] = {
        title: "LRU Cache with a Linked List (Capacity 2)",
        legend: [["lg-act", "moved to the front"], ["lg-out", "removed"], ["lg-done", "in the cache"]],
        build() {
            const list = (...nodes) => stackHTML(rowHTML("List", [{ t: "HEAD", c: "is-ghost" }, ...nodes, { t: "TAIL", c: "is-ghost" }]));
            const withMap = (keys, ...nodes) => stackHTML(list(...nodes), rowHTML("Map", keys.map((k) => ({ t: k }))));
            return [
                { stage: withMap([], ), note: "The list starts with two dummy ends. Because of them, every real node always has two neighbours." },
                { stage: withMap(["a", "b"], { t: "b:2", c: "is-act" }, { t: "a:1", c: "is-done" }), note: "<code>put(a)</code>, then <code>put(b)</code>. New nodes go in at the front, so <code>a</code> is now the oldest." },
                { stage: withMap(["a", "b"], { t: "a:1", c: "is-act" }, { t: "b:2", c: "is-done" }), note: "<code>get(a)</code>: the map finds the node, then <code>unlink</code> and <code>push_front</code> move it. No searching." },
                { stage: withMap(["a", "b"], { t: "a:1", c: "is-done" }, { t: "b:2", c: "is-out" }), note: "<code>put(c)</code> with a full cache: the node before TAIL is the oldest. Its stored key tells us which map entry to delete." },
                { stage: withMap(["a", "c"], { t: "c:3", c: "is-act" }, { t: "a:1", c: "is-done" }), note: "<code>c</code> goes in at the front." },
                { stage: withMap(["a", "c"], { t: "a:10", c: "is-act" }, { t: "c:3", c: "is-done" }), note: "<b>Conclusion.</b> <code>put(a, 10)</code> updates an existing key, so nothing is evicted. Every step touched a fixed number of links: <code>O(1)</code>." },
            ];
        },
    };

    /* ---- 80. q-order-book-match ---- */
    VIZ["q-order-book-match"] = {
        title: "Order Book: Best Price First, Then Oldest First",
        legend: [["lg-act", "new order"], ["lg-done", "traded"], ["lg-out", "gone"]],
        build() {
            const book = (sells, buys, trades) => panesHTML([
                { title: "Sellers (cheapest first)", items: sells, empty: "none" },
                { title: "Buyers (highest first)", items: buys, empty: "none" },
                { title: "Trades", items: trades, empty: "none yet" },
            ]);
            const done = (t) => ({ text: t, cls: "is-done" });
            return [
                { stage: book(["S2: 5 at 100", "S3: 5 at 100", "S1: 5 at 101"], [], []), note: "Three sell orders wait. S1 arrived first, but it is dearer. S2 and S3 ask the same price, and S2 is older." },
                { stage: book(["S2: 5 at 100", "S3: 5 at 100", "S1: 5 at 101"], [{ text: "B1 wants 7 at 100", cls: "is-act" }], []), note: "B1 wants to buy 7 and pay up to 100." },
                { stage: book([{ text: "S2: filled", cls: "is-out" }, "S3: 5 at 100", "S1: 5 at 101"], [{ text: "B1 needs 2 more", cls: "is-act" }], [done("S2: 5 at 100")]), note: "S2 is cheapest and oldest, so it goes first. B1 takes all 5." },
                { stage: book(["S3: 3 at 100", "S1: 5 at 101"], [], [done("S2: 5 at 100"), done("S3: 2 at 100")]), note: "S3 sells 2 and keeps 3 in the book. That is a partial fill." },
                { stage: book([{ text: "S3: cancelled", cls: "is-out" }, "S1: 5 at 101"], [{ text: "B2 wants 6 at 102", cls: "is-act" }], []), note: "S3 cancels its rest. Then B2 offers 102 for 6." },
                { stage: book([], ["B2: 1 at 102"], [done("S1: 5 at 101")]), note: "<b>Conclusion.</b> The trade happens at 101, the price of the order that was already waiting. The 1 left over waits in the book." },
            ];
        },
    };

    /* ---- 81. q-ot-transform ---- */
    VIZ["q-ot-transform"] = {
        title: "Two Editors, One Text: Shift the Other Person's Position",
        legend: [["lg-act", "just inserted"], ["lg-done", "same on both screens"], ["lg-out", "wrong place"]],
        build() {
            const text = (label, chars, marks = {}) => rowHTML(label, cellsHTML(chars.split(""), marks));
            const two = (a, am, b, bm, note) => ({ stage: stackHTML(text("Ana", a, am), text("Ben", b, bm)), note });
            return [
                two("abc", {}, "abc", {}, "Both screens start with <code>abc</code>. Positions count from 0."),
                two("aXbc", { 1: "is-active" }, "abYc", { 2: "is-active" }, "At the same moment Ana inserts <code>X</code> at 1 and Ben inserts <code>Y</code> at 2. Each sees their own change at once."),
                { stage: stackHTML(rowHTML("Ana sends", [{ t: "insert X at 1", c: "is-act" }]), rowHTML("Ben sends", [{ t: "insert Y at 2", c: "is-act" }])), note: "The two edits cross on the network. Each position was chosen while looking at <code>abc</code>." },
                two("aXYbc", { 2: "is-out" }, "abYc", { 2: "is-active" }, "Apply Ben's edit as sent on Ana's screen: <code>Y</code> goes to position 2, which is now before the <code>b</code>."),
                two("aXYbc", { 2: "is-out" }, "aXbYc", { 1: "is-active" }, "Apply Ana's edit as sent on Ben's screen and you get <code>aXbYc</code>. The two screens now differ."),
                { stage: stackHTML(rowHTML("On Ana's side", [{ t: "Ben: insert Y at 2" }]), rowHTML("Already applied", [{ t: "X at 1 (before 2)", c: "is-act" }]), rowHTML("Transformed", [{ t: "insert Y at 2 + 1 = 3", c: "is-done" }])), note: "<b>Transform</b> an incoming edit first. <code>X</code> was inserted before position 2, so everything there moved right by 1." },
                two("aXbYc", { 3: "is-done" }, "abYc", {}, "Ana applies <code>Y</code> at 3 and gets <code>aXbYc</code>: Y is after the <code>b</code>, where Ben meant it."),
                two("aXbYc", { 1: "is-done", 3: "is-done" }, "aXbYc", { 1: "is-done", 3: "is-done" }, "On Ben's side <code>Y</code> at 2 is not before position 1, so <code>X</code> at 1 needs no shift. Both screens match."),
                { stage: stackHTML(rowHTML("Tie: both at 1", [{ t: "ana < ben, so X goes first", c: "is-act" }]), text("Ana", "aXYbc", { 1: "is-done", 2: "is-done" }), text("Ben", "aXYbc", { 1: "is-done", 2: "is-done" })), note: "If both insert at the same position, a fixed rule (the user name) decides who goes first. Both screens show <code>aXYbc</code>." },
                { stage: stackHTML(rowHTML("Rule", [{ t: "shift by what was applied before you", c: "is-done" }]), rowHTML("Harder cases", [{ t: "deletes" }, { t: "3+ users" }])), note: "<b>Conclusion.</b> Transform each incoming edit against what has already happened, with a fixed tie rule, and both copies end up the same." },
            ];
        },
    };

    /* ---- 82. q-spreadsheet-recalc ---- */
    VIZ["q-spreadsheet-recalc"] = {
        title: "Spreadsheet Cells Form a Graph",
        legend: [["lg-act", "working on now"], ["lg-done", "up to date"], ["lg-out", "refused"]],
        build() {
            const N = {
                a: { x: 20, y: 70, w: 110, h: 44, label: "A1" },
                b: { x: 200, y: 20, w: 130, h: 44, label: "B1 = A1+10" },
                c: { x: 400, y: 70, w: 130, h: 44, label: "C1 = A1+B1" },
            };
            const E = [{ a: "a", b: "b" }, { a: "b", b: "c" }, { a: "a", b: "c" }];
            const back = [...E, { a: "c", b: "a", off: -16, dash: true, state: "e-act" }];
            const f = (edges, st, note) => ({ stage: scene(550, 150, N, edges, st), note });
            const done = { a: "n-done", b: "n-done", c: "n-done" };
            const v5 = { a: "5", b: "15", c: "20" };
            return [
                f(E, { n: { a: "n-act", b: "n-ghost", c: "n-ghost" }, sub: { a: "2" } }, "<code>set(\"A1\", 2)</code> stores a plain number."),
                f(E, { n: { a: "n-done", b: "n-act", c: "n-ghost" }, e: { "a>b": "e-act" }, sub: { a: "2", b: "formula" } }, "<code>set(\"B1\", \"=A1+10\")</code>. An arrow means \"is used by\": B1 uses A1."),
                f(E, { n: { a: "n-done", b: "n-done", c: "n-act" }, e: { "a>c": "e-act", "b>c": "e-act" }, sub: { a: "2", b: "formula", c: "formula" } }, "<code>set(\"C1\", \"=A1+B1\")</code>. C1 needs both A1 and B1. Only the formulas are stored."),
                f(E, { n: done, sub: { a: "2", b: "2+10 = 12", c: "2+12 = 14" } }, "<code>get(\"C1\")</code> follows the arrows backwards, works out B1 on the way and returns <code>14</code>."),
                f(E, { n: { a: "n-act", b: "n-idle", c: "n-idle" }, sub: { a: "5", b: "was 12", c: "was 14" } }, "A1 changes from 2 to 5. Every cell that the arrows reach from A1 now has a new value."),
                f(E, { n: { a: "n-done", b: "n-act", c: "n-idle" }, e: { "a>b": "e-act" }, sub: { a: "5", b: "5+10 = 15", c: "waiting" } }, "C1 is asked again. It needs B1 first, so B1 is calculated: <code>15</code>."),
                f(E, { n: { a: "n-done", b: "n-done", c: "n-act" }, e: { "b>c": "e-act", "a>c": "e-act" }, sub: v5 }, "Now C1 is <code>5 + 15 = 20</code>."),
                f(back, { n: { a: "n-act", c: "n-act" }, sub: { a: "= C1+1 ?", b: "15", c: "20" } }, "Now try <code>set(\"A1\", \"=C1+1\")</code>. Before saving, search from C1: does it reach A1?"),
                f(back, { n: { a: "n-out", c: "n-out" }, e: { "a>c": "e-act" }, sub: { a: "= C1+1 ?", b: "15", c: "20" } }, "C1 uses A1, so the answer is yes. A1 would need C1 and C1 would need A1, a circle with no end. The edit is refused."),
                f(E, { n: done, sub: v5 }, "<b>Conclusion.</b> Treat cells as a graph: work out what a cell needs first, and check for a cycle before saving, so a refused edit changes nothing."),
            ];
        },
    };

    /* ---- 83. q-elevator-policies ---- */
    VIZ["q-elevator-policies"] = {
        title: "Same Requests, Different Order of Service (Start at 5)",
        legend: [["lg-act", "car"], ["lg-cmp", "waiting"], ["lg-done", "served"]],
        options: [
            { value: "look", label: "LOOK: finish one direction" },
            { value: "fcfs", label: "First come, first served" },
        ],
        build(opt = "look") {
            const floors = [1, 2, 3, 4, 5, 6, 7, 8];
            const order = opt === "look" ? [6, 7, 8, 2, 1] : [6, 1, 7, 2, 8];
            const waiting = [6, 1, 7, 2, 8];
            const frame = (at, served, total, note) => {
                const chip = (f) => {
                    if (f === at) return { t: `[${f}]`, c: "is-act" };
                    if (!waiting.includes(f)) return { t: `${f}` };
                    return { t: `${f}`, c: served.includes(f) ? "is-done" : "is-cmp" };
                };
                return { stage: stackHTML(rowHTML("Floor", floors.map(chip)), rowHTML("Travelled", [{ t: `${total} floor${total === 1 ? "" : "s"}` }])), note };
            };
            const frames = [frame(5, [], 0, "The car is at floor 5. People press 6, 1, 7, 2 and 8, in that order.")];
            let at = 5;
            let total = 0;
            order.forEach((f, i) => {
                total += Math.abs(f - at);
                const last = i === order.length - 1;
                const end = opt === "look"
                    ? "<b>Conclusion.</b> LOOK needs 10 floors: one sweep up, one sweep down."
                    : "<b>Conclusion.</b> Serving in arrival order needs 23 floors for the same five people.";
                frames.push(frame(f, order.slice(0, i + 1), total, last ? end : `Drive from ${at} to ${f}: ${Math.abs(f - at)} floor${Math.abs(f - at) === 1 ? "" : "s"}.`));
                at = f;
            });
            return frames;
        },
    };

    /* ---- 84. q-meeting-rooms ---- */
    VIZ["q-meeting-rooms"] = {
        title: "Meeting Rooms: Reuse the Room That Frees Up First",
        legend: [["lg-act", "being placed"], ["lg-done", "placed"], ["lg-cmp", "top of heap"]],
        build() {
            const ticks = [9, 10, 11, 12, 13].map((h) => ({ at: (h - 9) / 4, label: `${h}:00` }));
            const slot = (s, e, label, state) => ({ at: (s - 9) / 4, width: (e - s) / 4, label, state });
            const f = (r1, r2, now, heap, note) => ({
                stage: stackHTML(timelineHTML(540, [{ label: "Room 1", marks: r1 }, { label: "Room 2", marks: r2 }], ticks, (now - 9) / 4), stackHTML(rowHTML("busy heap (end, room)", heap.map((c) => ({ t: c[0], c: c[1] }))))),
                note,
            });
            const A = slot(9, 10, "standup", "n-done");
            const B = slot(9, 12, "design", "n-done");
            const C = slot(10, 11, "1:1", "n-done");
            const D = slot(11, 13, "review", "n-done");
            return [
                f([], [], 9, [["empty"]], "Sort the meetings by start time: stand-up 9-10, design 9-12, 1:1 10-11, review 11-13. The heap of busy rooms is empty."),
                f([slot(9, 10, "standup", "n-act")], [], 9, [["(10, room 1)", "is-act"]], "The stand-up finds no busy room, so it opens room 1 and pushes end time <code>10</code>."),
                f([A], [slot(9, 12, "design", "n-act")], 9, [["(10, room 1)", "is-cmp"]], "Design starts at 9. The earliest end is <code>10</code>, and <code>10 &lt;= 9</code> is false. Every room is busy."),
                f([A], [B], 9, [["(10, room 1)", "is-cmp"], ["(12, room 2)", "is-act"]], "So open room 2. The smallest end stays on top of the heap."),
                f([A, slot(10, 11, "1:1", "n-act")], [B], 10, [["(10, room 1)", "is-cmp"], ["(12, room 2)"]], "The 1:1 starts at 10. <code>10 &lt;= 10</code> is true: <code>[9,10)</code> and <code>[10,11)</code> only touch. Pop room 1."),
                f([A, C], [B], 10, [["(11, room 1)", "is-act"], ["(12, room 2)"]], "Room 1 is reused and pushed back with its new end, <code>11</code>. The room count stays <code>2</code>."),
                f([A, C, slot(11, 13, "review", "n-act")], [B], 11, [["(11, room 1)", "is-cmp"], ["(12, room 2)"]], "The review starts at 11. The top ends at <code>11</code>, so room 1 is free again."),
                f([A, C, D], [B], 11, [["(12, room 2)"], ["(13, room 1)", "is-act"]], "Push <code>(13, room 1)</code>. Now room 2 is on top because it frees up first."),
                f([A, C, D], [B], 13, [["2 rooms", "is-done"]], "<b>Conclusion.</b> Two rooms are enough. The heap only has to answer one question: which room is free first?"),
            ];
        },
    };

    /* ---- lld-locker-session-45 ---- */
    VIZ["lld-locker-session-45"] = {
        title: "A 45-Minute Session: Design Amazon Locker",
        legend: [["lg-act", "added in this step"], ["lg-done", "settled earlier"]],
        build() {
            const rows = [
                ["Scope", ["sizes?", "how long stored?", "one parcel each?", "no payments, no courier app"]],
                ["Rules", ["1 parcel per locker", "code opens 1 locker, once", "code dies after 3 days"]],
                ["Design", ["LockerBank", "clock + code generator passed in", "locker choice in 1 method"]],
                ["Running code", ["store()", "collect()", "expiry"]],
                ["Attacks", ["2 couriers: 1 lock", "guessing: limit tries", "same code: check first"]],
                ["Twist", ["pick a location", "LockerNetwork"]],
            ];
            /* have[i] = chips of row i shown so far; before[i] = how many were there in the previous step */
            let before = [0, 0, 0, 0, 0, 0];
            const step = (minute, have, note) => {
                const table = [["Minute", [[minute, "is-act"]]]].concat(rows.map(([label, chips], i) => [
                    label,
                    have[i] ? chips.slice(0, have[i]).map((c, k) => [c, k < before[i] ? "is-done" : "is-act"]) : [["not yet", "is-ghost"]],
                ]));
                before = have;
                return { stage: stackHTML(...table.map(([label, chips]) => rowHTML(label, chips.map(([t, c]) => ({ t, c }))))), note };
            };
            return [
                step("0", [0, 0, 0, 0, 0, 0], "The prompt is only <em>Design Amazon Locker</em>. A strong candidate does not start with classes. Watch what gets added in each time box."),
                step("0-5", [4, 0, 0, 0, 0, 0], "<b>Ask and decide.</b> Do lockers have sizes? How long may a parcel stay? One parcel per locker? Payments and the courier app are left out, and the interviewer agrees."),
                step("5-8", [4, 3, 0, 0, 0, 0], "<b>Say the rules that must hold.</b> A locker holds at most one parcel, a code opens exactly one locker once, and it stops working after <code>3</code> days."),
                step("8-12", [4, 3, 3, 0, 0, 0], "<b>Sketch and name what will change.</b> <code>LockerBank</code> owns lockers and codes. The clock and code generator come from outside. Locker choice stays in one method."),
                step("12-30", [4, 3, 3, 2, 0, 0], "<b>Main path first.</b> Write <code>store</code>, then <code>collect</code>, and run them. There is now a working answer to show."),
                step("12-30", [4, 3, 3, 3, 0, 0], "Only now add <b>expiry</b>. The code is run again, so it works at every point in the session."),
                step("30-38", [4, 3, 3, 3, 3, 0], "<b>Attack your own design.</b> One lock around <code>store</code> because the work inside is tiny, a limit on code attempts, and a check before a code is handed out."),
                step("38-45", [4, 3, 3, 3, 3, 2], "<b>Take the twist.</b> Customers want to pick a location. A <code>LockerNetwork</code> holds many <code>LockerBank</code>s and chooses one. Nothing inside <code>LockerBank</code> changes."),
                step("45", [4, 3, 3, 3, 3, 2], "<b>Conclusion.</b> Ask, state the rules, sketch, run the main path, then attack it and extend it. Running code at minute <code>30</code> is what leaves time for the twist."),
            ];
        },
    };
});
