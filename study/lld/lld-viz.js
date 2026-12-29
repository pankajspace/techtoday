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
        legend: [["lg-act", "request"], ["lg-done", "allowed"], ["lg-out", "throttled + retry_after"]],
        build() {
            return [
                { stage: stackHTML(rowHTML("t=0.0", [{ t: "tokens: 2.0 -> 1.0", c: "is-done" }]), rowHTML("Req 1", [{ t: "ALLOW (rem=1)", c: "is-done" }])), note: "Bucket starts full (2 tokens); Req 1 consumes 1 token immediately." },
                { stage: stackHTML(rowHTML("t=0.0", [{ t: "tokens: 1.0 -> 0.0", c: "is-done" }]), rowHTML("Req 2", [{ t: "ALLOW (rem=0)", c: "is-done" }])), note: "Burst Req 2 consumes the second token cleanly." },
                { stage: stackHTML(rowHTML("t=0.0", [{ t: "tokens: 0.0", c: "is-out" }]), rowHTML("Req 3", [{ t: "DENY (retry_after=2.0s)", c: "is-out" }])), note: "Bucket empty -> rejects and returns exact <code>retry_after = (1 - 0) / 0.5 = 2.0s</code>." },
                { stage: stackHTML(rowHTML("t=2.0", [{ t: "lazy refill: +2.0 * 0.5 = 1.0", c: "is-act" }]), rowHTML("Req 4", [{ t: "ALLOW (rem=0)", c: "is-done" }])), note: "<b>Conclusion.</b> Lazy monotonic refill runs in <code>O(1)</code> time & memory with zero background timers." },
            ];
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
            const ticks = [{ at: 0, label: "0.0s" }, { at: 0.35, label: "0.4s" }, { at: 0.7, label: "0.9s" }, { at: 1, label: "1.2s" }];
            if (opt === "sw") {
                return [
                    { stage: timelineHTML(540, [{ label: "u1 log", marks: [{ at: 0, label: "OK", state: "n-done" }] }], ticks, 0), note: "<code>t=0.0</code>: log <code>[0.0]</code> (size 1 &lt;= 2) -> <code>ALLOW</code>." },
                    { stage: timelineHTML(540, [{ label: "u1 log", marks: [{ at: 0, label: "OK", state: "n-done" }, { at: 0.35, label: "OK", state: "n-done" }] }], ticks, 0.35), note: "<code>t=0.4</code>: log <code>[0.0, 0.4]</code> (size 2 &lt;= 2) -> <code>ALLOW</code>." },
                    { stage: timelineHTML(540, [{ label: "u1 log", marks: [{ at: 0, label: "OK", state: "n-done" }, { at: 0.35, label: "OK", state: "n-done" }, { at: 0.7, label: "NO", state: "n-out" }] }], ticks, 0.7), note: "<code>t=0.9</code>: cutoff <code>-0.1</code> evicts nothing; size 2 == limit -> <code>DENY</code>." },
                    { stage: timelineHTML(540, [{ label: "u1 log", marks: [{ at: 0.35, label: "OK", state: "n-done" }, { at: 0.88, label: "OK", state: "n-done" }] }], ticks, 0.88), note: "<b>Conclusion.</b> At <code>t=1.05</code>, <code>0.0</code> expires from deque -> <code>ALLOW</code> with 100% exact rolling window." },
                ];
            }
            return [
                { stage: timelineHTML(540, [{ label: "u1 bucket", marks: [{ at: 0, label: "OK", state: "n-done" }, { at: 0.08, label: "OK", state: "n-done" }] }], ticks, 0.08), note: "<code>t=0.0, 0.1</code>: two burst tokens consumed immediately -> <code>[True, True]</code>." },
                { stage: timelineHTML(540, [{ label: "u1 bucket", marks: [{ at: 0, label: "OK", state: "n-done" }, { at: 0.08, label: "OK", state: "n-done" }, { at: 0.18, label: "NO", state: "n-out" }] }], ticks, 0.18), note: "<code>t=0.2</code>: only <code>0.1</code> tokens refilled (&lt; 1.0) -> <code>DENY</code>." },
                { stage: timelineHTML(540, [{ label: "u1 bucket", marks: [{ at: 0, label: "OK", state: "n-done" }, { at: 0.08, label: "OK", state: "n-done" }, { at: 0.18, label: "NO", state: "n-out" }, { at: 1, label: "OK", state: "n-done" }] }], ticks, 1), note: "<code>t=1.2</code>: <code>+1.0</code> token refilled lazily -> <code>ALLOW</code>!" },
                { stage: stackHTML(rowHTML("Comparison", [{ t: "Token Bucket: O(1) RAM", c: "is-done" }, { t: "Sliding Log: O(limit) RAM", c: "is-cmp" }])), note: "<b>Conclusion.</b> Token Bucket gives <code>O(1)</code> memory per key with burst control; Sliding Log enforces strict exact windows." },
            ];
        },
    };

    /* ---- 43. lld-async-logger-pipeline ---- */
    VIZ["lld-async-logger-pipeline"] = {
        title: "Asynchronous Structured Logging Pipeline",
        legend: [["lg-act", "flowing record"], ["lg-done", "flushed"], ["lg-out", "filtered"]],
        build() {
            const N = {
                app: { x: 14, y: 74, w: 100, h: 46, label: "App Thread" },
                flt: { x: 148, y: 74, w: 100, h: 46, label: "LevelFilter", sub: "min=INFO" },
                buf: { x: 282, y: 74, w: 108, h: 46, label: "BoundedQueue" },
                s1: { x: 426, y: 24, w: 108, h: 42, label: "ConsoleSink", sub: "INFO+" },
                s2: { x: 426, y: 122, w: 108, h: 42, label: "AlertSink", sub: "ERROR+" },
            };
            const E = [
                { a: "app", b: "flt" }, { a: "flt", b: "buf" }, { a: "buf", b: "s1" }, { a: "buf", b: "s2" },
            ];
            return sceneFrames(548, 195, N, E, [
                [{ n: { app: "n-act", flt: "n-out" }, e: { "app>flt": "e-act" } }, "<code>DEBUG('trace')</code> dropped immediately at <code>LevelFilter</code> before formatting."],
                [{ n: { app: "n-act", flt: "n-done", buf: "n-act" }, e: { "app>flt": "e-done", "flt>buf": "e-act" } }, "<code>ERROR('disk full')</code> enqueues immutable <code>LogRecord</code> in microseconds — app thread returns immediately!"],
                [{ n: { buf: "n-idle", s1: "n-done", s2: "n-done" }, e: { "buf>s1": "e-done", "buf>s2": "e-done" } }, "Background flusher routes to both <code>ConsoleSink</code> and <code>AlertSink</code> with isolated error handling."],
                [{ n: { app: "n-done", flt: "n-done", buf: "n-done", s1: "n-done", s2: "n-done" } }, "<b>Conclusion.</b> Asynchronous buffering decouples request latency from slow disk/network sinks."],
            ]);
        },
    };

    /* ---- 44. q-async-logger-drop ---- */
    VIZ["q-async-logger-drop"] = {
        title: "Bounded Async Logger (cap=2): Error-Preserving Overload Policy",
        legend: [["lg-act", "incoming"], ["lg-done", "flushed"], ["lg-out", "dropped INFO"]],
        options: [
            { value: "async", label: "Priority-Aware Bounded Buffer" },
            { value: "sync", label: "Synchronous Direct Dispatch" },
        ],
        build(opt = "async") {
            if (opt === "sync") {
                return [
                    { stage: stackHTML(rowHTML("Caller Thread", [{ t: "log('INFO','boot') -> waits disk 15ms", c: "is-cmp" }])), note: "Synchronous logger writes directly to every sink on the hot request thread." },
                    { stage: stackHTML(rowHTML("Caller Thread", [{ t: "log('ERROR','boom') -> waits HTTP 200ms", c: "is-out" }])), note: "A slow remote log collector adds 200ms directly to API response latency!" },
                    { stage: stackHTML(rowHTML("Written", [{ t: "INFO:boot", c: "is-done" }, { t: "ERROR:boom", c: "is-done" }])), note: "Zero drops, but severe latency coupling." },
                    { stage: stackHTML(rowHTML("Verdict", [{ t: "Blocks hot path on slowest sink", c: "is-out" }])), note: "<b>Conclusion.</b> Use bounded async queues for latency-sensitive production services." },
                ];
            }
            return [
                { stage: stackHTML(rowHTML("Buffer (cap=2)", [{ t: "INFO:req-1" }, { t: "INFO:req-2" }]), rowHTML("dropped", [{ t: "0" }])), note: "First two <code>INFO</code> logs fill the bounded buffer." },
                { stage: stackHTML(rowHTML("Incoming", [{ t: "INFO:req-3 -> DROPPED", c: "is-out" }]), rowHTML("Buffer", [{ t: "INFO:req-1" }, { t: "INFO:req-2" }]), rowHTML("dropped", [{ t: "1", c: "is-out" }])), note: "Low-severity <code>INFO:req-3</code> drops cleanly when full — RAM stays strictly bounded." },
                { stage: stackHTML(rowHTML("Incoming", [{ t: "ERROR:db-err", c: "is-act" }]), rowHTML("Evict oldest INFO", [{ t: "drop req-1!", c: "is-out" }]), rowHTML("Buffer", [{ t: "INFO:req-2" }, { t: "ERROR:db-err", c: "is-done" }])), note: "Critical <code>ERROR:db-err</code> evicts oldest <code>INFO:req-1</code> so alerts survive log storms!" },
                { stage: stackHTML(rowHTML("flush()", [{ t: "INFO:req-2", c: "is-done" }, { t: "ERROR:db-err", c: "is-done" }]), rowHTML("dropped", [{ t: "2" }])), note: "<b>Conclusion.</b> Priority-aware bounded buffers prevent OOM while preserving critical <code>ERROR</code> visibility." },
            ];
        },
    };

    /* ---- 45. lld-task-scheduler-heap ---- */
    VIZ["lld-task-scheduler-heap"] = {
        title: "Min-Heap Task Scheduler with O(1) Lazy Tombstone Cancellation",
        legend: [["lg-act", "popped / due"], ["lg-done", "executed"], ["lg-out", "cancelled tombstone"]],
        build() {
            return [
                { stage: stackHTML(rowHTML("Min-Heap", [{ t: "(t=5, ping)", c: "is-act" }, { t: "(t=8, cancel-me)" }]), rowHTML("Clock", [{ t: "now = 0" }])), note: "Tasks ordered by earliest <code>run_at</code>; dispatcher sleeps until <code>t=5</code>." },
                { stage: stackHTML(rowHTML("h2.cancel()", [{ t: "(t=5, ping)" }, { t: "(t=8, CANCELLED)", c: "is-out" }])), note: "<code>h2.cancel()</code> flips a boolean flag in <code>O(1)</code> instead of scanning the heap!" },
                { stage: stackHTML(rowHTML("now=16 tick", [{ t: "run ping@5 -> reschedule@15", c: "is-done" }, { t: "skip cancelled@8", c: "is-out" }])), note: "Pop <code>ping@5</code> (reschedules <code>@15</code>), then discard cancelled tombstone <code>@8</code> in <code>O(1)</code>." },
                { stage: stackHTML(rowHTML("now=16 tick", [{ t: "run ping@15 -> reschedule@25", c: "is-done" }]), rowHTML("Output", [{ t: "['ping', 'ping']", c: "is-done" }])), note: "<b>Conclusion.</b> Min-heap + Condition wait + lazy tombstones deliver <code>O(log N)</code> scheduling and <code>O(1)</code> cancel." },
            ];
        },
    };

    /* ---- 46. q-scheduler-heap-recurrence ---- */
    VIZ["q-scheduler-heap-recurrence"] = {
        title: "Fixed-Rate vs Fixed-Delay Scheduling (period=10, duration=3)",
        legend: [["lg-act", "running (3s)"], ["lg-done", "scheduled tick"], ["lg-out", "skipped ghost"]],
        options: [
            { value: "heap", label: "Min-Heap: Rate vs Delay" },
            { value: "linear", label: "Linear Scan Poll O(N)" },
        ],
        build(opt = "heap") {
            if (opt === "linear") {
                return [
                    { stage: stackHTML(rowHTML("Unsorted List", [{ t: "t=10 B", c: "is-cmp" }, { t: "t=5 A", c: "is-act" }, { t: "t=20 C", c: "is-cmp" }])), note: "Even if 0 tasks are due, linear poll scans every registered task." },
                    { stage: stackHTML(rowHTML("run_due(12)", [{ t: "A (5<=12)", c: "is-done" }, { t: "B (10<=12)", c: "is-done" }, { t: "C (skip)", c: "is-ghost" }])), note: "Costs <code>O(N)</code> on every clock tick." },
                    { stage: stackHTML(rowHTML("At 100k jobs", [{ t: "100,000 checks per tick!", c: "is-out" }])), note: "Linear polling collapses under large schedules." },
                    { stage: stackHTML(rowHTML("Verdict", [{ t: "Use Min-Heap for O(log N) scheduling", c: "is-out" }])), note: "<b>Conclusion.</b> Min-heaps check only <code>heap[0]</code> in <code>O(1)</code> when nothing is due." },
                ];
            }
            const ticks = [{ at: 0, label: "t=0" }, { at: 0.5, label: "t=10" }, { at: 0.65, label: "t=13" }, { at: 1, label: "t=20" }];
            return [
                { stage: timelineHTML(540, [{ label: "fixed_rate", marks: [{ at: 0, width: 0.15, label: "0..3", state: "n-act" }] }, { label: "fixed_delay", marks: [{ at: 0, width: 0.15, label: "0..3", state: "n-act" }] }], ticks, 0), note: "Both jobs start at <code>t=0</code> and run for <code>duration=3</code>." },
                { stage: timelineHTML(540, [{ label: "fixed_rate", marks: [{ at: 0, width: 0.15, label: "0", state: "n-done" }, { at: 0.5, width: 0.15, label: "10", state: "n-act" }] }, { label: "fixed_delay", marks: [{ at: 0, width: 0.15, label: "0", state: "n-done" }] }], ticks, 0.5), note: "<code>fixed_rate</code> fires at <code>0 + 10 = 10</code> (steady cadence ignoring 3s runtime)." },
                { stage: timelineHTML(540, [{ label: "fixed_rate", marks: [{ at: 0, width: 0.15, label: "0", state: "n-done" }, { at: 0.5, width: 0.15, label: "10", state: "n-done" }] }, { label: "fixed_delay", marks: [{ at: 0, width: 0.15, label: "0", state: "n-done" }, { at: 0.65, width: 0.15, label: "13", state: "n-act" }] }], ticks, 0.65), note: "<code>fixed_delay</code> fires at <code>finish(3) + 10 = 13</code> (guarantees 10s gap after completion!)." },
                { stage: timelineHTML(540, [{ label: "fixed_rate", marks: [{ at: 0, width: 0.12, label: "0", state: "n-done" }, { at: 0.5, width: 0.12, label: "10", state: "n-done" }, { at: 0.92, width: 0.08, label: "20", state: "n-done" }] }, { label: "fixed_delay", marks: [{ at: 0, width: 0.12, label: "0", state: "n-done" }, { at: 0.65, width: 0.12, label: "13", state: "n-done" }] }], ticks, 1), note: "<b>Conclusion.</b> Fixed-rate preserves wall cadence; fixed-delay prevents slow jobs from overlapping." },
            ];
        },
    };

    /* ---- 47. lld-pubsub-offsets ---- */
    VIZ["lld-pubsub-offsets"] = {
        title: "Append-Only Topic Log with Independent Group Offsets & Replay",
        legend: [["lg-act", "reading cursor"], ["lg-done", "consumed"]],
        build() {
            const log = ["O1", "O2", "O3"];
            return [
                { stage: cellsHTML(log, {}, { 0: "email,bill" }), note: "Topic <code>orders</code> holds immutable append-only log <code>[0:O1, 1:O2, 2:O3]</code>." },
                { stage: cellsHTML(log, { 0: "is-done", 1: "is-done" }, { 2: "email", 0: "bill" }), note: "Group <code>email</code> polls 2 messages -> its offset advances to <code>2</code> while <code>billing</code> stays at <code>0</code>." },
                { stage: cellsHTML(log, { 0: "is-active" }, { 1: "bill", 2: "email" }), note: "Group <code>billing</code> reads <code>O1</code> at its own pace without slowing down <code>email</code> or publishers!" },
                { stage: cellsHTML(log, { 0: "is-active" }, { 0: "email(reset)", 1: "bill" }), note: "<b>Conclusion.</b> <code>reset_offset('email', 0)</code> replays history cleanly because the log is append-only." },
            ];
        },
    };

    /* ---- 48. q-pubsub-dlq-offsets ---- */
    VIZ["q-pubsub-dlq-offsets"] = {
        title: "Pub/Sub Poison Pill: Direct Push vs Offset Broker + DLQ",
        legend: [["lg-act", "processing"], ["lg-done", "delivered"], ["lg-out", "DLQ isolated"]],
        options: [
            { value: "dlq", label: "Offset Broker + Retries + DLQ" },
            { value: "push", label: "Direct Push Observer" },
        ],
        build(opt = "dlq") {
            if (opt === "push") {
                return [
                    { stage: stackHTML(rowHTML("Before Sub", [{ t: "publish('missed-before-sub') -> LOST!", c: "is-out" }])), note: "Events published before subscription vanish forever (no log)." },
                    { stage: stackHTML(rowHTML("Live Sub", [{ t: "publish('live-msg') -> delivered", c: "is-done" }])), note: "Only currently attached listeners see live messages." },
                    { stage: stackHTML(rowHTML("Error", [{ t: "Handler crash aborts loop!", c: "is-out" }])), note: "No retry budget, no DLQ, and no replay on restart." },
                    { stage: stackHTML(rowHTML("Verdict", [{ t: "Good for simple UI events, weak for pipelines", c: "is-cmp" }])), note: "<b>Conclusion.</b> Durable workflows need offset-tracked logs + DLQ isolation." },
                ];
            }
            return [
                { stage: cellsHTML(["OK-1", "POISON", "OK-2"], { 0: "is-done" }, { 0: "pos=0" }), note: "Offset 0 (<code>OK-1</code>) processes cleanly -> delivered." },
                { stage: cellsHTML(["OK-1", "POISON", "OK-2"], { 0: "is-done", 1: "is-out" }, { 1: "try 2/2" }), note: "Offset 1 (<code>POISON</code>) fails twice (uses up <code>max_attempts=2</code>)." },
                { stage: panesHTML([{ title: "Delivered", items: [{ text: "OK-1", cls: "is-done" }, { text: "OK-2", cls: "is-done" }] }, { title: "Dead-Letter Queue", items: [{ text: "(offset=1, POISON)", cls: "is-out" }] }]), note: "Poison pill routes to <code>DLQ</code>; offset advances to 2 and <code>OK-2</code> succeeds!" },
                { stage: stackHTML(rowHTML("Outcome", [{ t: "Zero pipeline stall + full auditability", c: "is-done" }])), note: "<b>Conclusion.</b> Retries + DLQ isolate corrupt messages so healthy traffic never stalls." },
            ];
        },
    };

    /* ---- 49. lld-rules-spec-pipeline ---- */
    VIZ["lld-rules-spec-pipeline"] = {
        title: "Composable Specification Tree (AND / OR / NOT)",
        legend: [["lg-act", "evaluating node"], ["lg-done", "True"], ["lg-out", "False"]],
        build() {
            const N = {
                and: { x: 205, y: 14, w: 120, h: 40, label: "AND (Root)" },
                min: { x: 28, y: 98, w: 130, h: 42, label: "Subtotal >= 5000" },
                or: { x: 195, y: 98, w: 140, h: 42, label: "VIP | FirstOrder" },
                not: { x: 372, y: 98, w: 140, h: 42, label: "NOT Clearance" },
            };
            const E = [{ a: "and", b: "min" }, { a: "and", b: "or" }, { a: "and", b: "not" }];
            return sceneFrames(535, 168, N, E, [
                [{ n: { min: "n-done" } }, "Cart <code>{subtotal: 6000, vip: True, clearance: False}</code>: <code>MinCart</code> = True."],
                [{ n: { min: "n-done", or: "n-done" } }, "<code>VIP | FirstOrder</code> = True (because <code>vip=True</code>)."],
                [{ n: { min: "n-done", or: "n-done", not: "n-done", and: "n-done" }, e: { "and>min": "e-done", "and>or": "e-done", "and>not": "e-done" } }, "<code>NOT Clearance</code> = True -> root <code>AND</code> evaluates to <code>True</code>!"],
                [{ n: { min: "n-done", or: "n-done", not: "n-out", and: "n-out" }, e: { "and>not": "e-act" } }, "<b>Conclusion.</b> Flipping <code>clearance=True</code> makes <code>NOT</code> False and cleanly rejects without writing custom classes."],
            ]);
        },
    };

    /* ---- 50. q-promo-rules-pipeline ---- */
    VIZ["q-promo-rules-pipeline"] = {
        title: "Promotion Conflict Resolution: Best-Single vs Stackable Pipeline",
        legend: [["lg-act", "applied rule"], ["lg-done", "final total"], ["lg-out", "stopped / skipped"]],
        options: [
            { value: "stack", label: "Priority Stackable Pipeline" },
            { value: "best", label: "Best-Single Rule Selector" },
        ],
        build(opt = "stack") {
            if (opt === "best") {
                return [
                    { stage: stackHTML(rowHTML("Subtotal", [{ t: "5000 cents" }]), rowHTML("Candidates", [{ t: "VIP15 -> -750", c: "is-cmp" }, { t: "FLAT10 -> -1000", c: "is-act" }])), note: "Evaluates each eligible rule against original 5000 subtotal." },
                    { stage: stackHTML(rowHTML("Winner", [{ t: "FLAT10 (-1000)", c: "is-done" }]), rowHTML("Total", [{ t: "4000 cents", c: "is-done" }])), note: "Picks highest single saving (1000 &gt; 750) and ignores stacking." },
                    { stage: stackHTML(rowHTML("Audit", [{ t: "applied: ['FLAT10']", c: "is-done" }])), note: "Simple cap on marketing cost per order." },
                    { stage: stackHTML(rowHTML("Trade-off", [{ t: "Zero stacking risk", c: "is-done" }])), note: "<b>Conclusion.</b> Best-single ensures customers automatically get the top single promo without over-discounting." },
                ];
            }
            return [
                { stage: stackHTML(rowHTML("Start", [{ t: "remaining = 5000" }]), rowHTML("Rule 1 (prio=1)", [{ t: "VIP15 (stackable=True) -> -750", c: "is-act" }])), note: "<code>VIP15</code> applies 15% off: <code>5000 -&gt; 4250</code> and allows chaining." },
                { stage: stackHTML(rowHTML("Rule 2 (prio=2)", [{ t: "FLAT10 (stackable=False) -> -1000", c: "is-act" }]), rowHTML("Remaining", [{ t: "4250 -> 3250", c: "is-done" }])), note: "<code>FLAT10</code> deducts 1000 (<code>4250 -&gt; 3250</code>) and marks <code>stackable=False</code> -> stops chain!" },
                { stage: stackHTML(rowHTML("Rule 3 (prio=3)", [{ t: "EXTRA5 -> SKIPPED (stopped by FLAT10)", c: "is-out" }])), note: "<code>EXTRA5</code> is skipped cleanly because <code>FLAT10</code> is non-stackable." },
                { stage: stackHTML(rowHTML("Breakdown", [{ t: "VIP15: -750", c: "is-done" }, { t: "FLAT10: -1000", c: "is-done" }, { t: "Total: 3250", c: "is-done" }])), note: "<b>Conclusion.</b> Priority pipeline + stackable guard + audit breakdown keeps complex promo math explainable." },
            ];
        },
    };
});

window.COURSE_VIZ_PLUGINS.push((api) => {
    const {
        VIZ,
        cellsHTML,
        gridHTML,
        seqHTML,
        panesHTML,
        timelineHTML,
        scene,
        rowHTML,
        stackHTML,
    } = api;

    const sceneFrames = (W, H, nodes, edges, steps) =>
        steps.map(([st, note]) => ({ stage: scene(W, H, nodes, edges, st), note }));

    /* ---- 51. lld-elevator-look ---- */
    VIZ["lld-elevator-look"] = {
        title: "Elevator LOOK Two-Heap Sweep (Start Floor 4, Stops: 7, 2, 5, 9, 1)",
        legend: [["lg-act", "current floor"], ["lg-done", "served"], ["lg-cmp", "queued"]],
        build() {
            const floors = [1, 2, 4, 5, 7, 9];
            return [
                { stage: stackHTML(cellsHTML(floors, { 2: "is-active", 0: "is-cmp", 1: "is-cmp", 3: "is-cmp", 4: "is-cmp", 5: "is-cmp" }, { 2: "E1(UP)" }), panesHTML([{ title: "up_stops (min-heap)", items: ["5", "7", "9"] }, { title: "down_stops (max-heap)", items: ["2", "1"] }])), note: "Car starts at floor <code>4</code> heading <code>UP</code>; splits stops into ascending min-heap and descending max-heap." },
                { stage: stackHTML(cellsHTML(floors, { 3: "is-done", 4: "is-done", 5: "is-active" }, { 5: "E1(UP)" }), panesHTML([{ title: "up_stops", items: [], empty: "done!" }, { title: "down_stops", items: ["2", "1"] }])), note: "Serves <code>5 -&gt; 7 -&gt; 9</code> in one smooth upward sweep (no ping-pong!)." },
                { stage: stackHTML(cellsHTML(floors, { 3: "is-done", 4: "is-done", 5: "is-done", 1: "is-active" }, { 1: "E1(DOWN)" }), panesHTML([{ title: "up_stops", items: [], empty: "empty" }, { title: "down_stops", items: ["1"] }])), note: "<code>up_stops</code> empty -> reverses at floor <code>9</code> (without wasting a trip to top floor 20) and serves <code>2</code>!" },
                { stage: stackHTML(cellsHTML(floors, { 0: "is-done", 1: "is-done", 3: "is-done", 4: "is-done", 5: "is-done" }, { 0: "E1(IDLE)" }), rowHTML("Order", [{ t: "[5, 7, 9, 2, 1]", c: "is-done" }])), note: "<b>Conclusion.</b> Two-heap LOOK scheduling minimizes travel distance while preventing starvation on both ends." },
            ];
        },
    };

    /* ---- 52. q-elevator-dispatch-cost ---- */
    VIZ["q-elevator-dispatch-cost"] = {
        title: "Hall Call (Floor 5 DOWN): Nearest Floor vs Turnaround-Aware Cost",
        legend: [["lg-act", "chosen car"], ["lg-done", "lowest ETA"], ["lg-out", "wrong direction / offline"]],
        options: [
            { value: "smart", label: "Direction-Aware ETA Cost" },
            { value: "nearest", label: "Naive Nearest Floor" },
        ],
        build(opt = "smart") {
            if (opt === "nearest") {
                return [
                    { stage: stackHTML(rowHTML("Call", [{ t: "Floor 5, DOWN", c: "is-act" }]), rowHTML("E1", [{ t: "floor=6, UP -> 10 (dist=1)", c: "is-act" }]), rowHTML("E2", [{ t: "floor=8, IDLE (dist=3)" }])), note: "Naive nearest picks <code>E1</code> solely because <code>|6 - 5| = 1</code>." },
                    { stage: stackHTML(rowHTML("Reality", [{ t: "E1 travels 6->10 (+4), then 10->5 (+5) = 9 floors!", c: "is-out" }])), note: "<code>E1</code> must finish heading UP to floor 10 before reversing back to 5!" },
                    { stage: stackHTML(rowHTML("Missed", [{ t: "E2 was IDLE only 3 floors away!", c: "is-cmp" }])), note: "Ignoring direction triples passenger wait time." },
                    { stage: stackHTML(rowHTML("Verdict", [{ t: "Suboptimal Turnaround Penalty", c: "is-out" }])), note: "<b>Conclusion.</b> Always include turnaround distance and car status when scoring elevators." },
                ];
            }
            return [
                { stage: stackHTML(rowHTML("Call", [{ t: "Floor 5, DOWN", c: "is-act" }]), rowHTML("E3 (floor=5)", [{ t: "MAINTENANCE -> cost = inf", c: "is-out" }])), note: "Dispatcher skips <code>E3</code> immediately because its status is <code>MAINTENANCE</code>." },
                { stage: stackHTML(rowHTML("E1 (6, UP->10)", [{ t: "|10-6| + |10-5| = 9 floors", c: "is-cmp" }]), rowHTML("E2 (8, IDLE)", [{ t: "|8-5| = 3 floors", c: "is-done" }])), note: "Turnaround formula scores <code>E1 = 9</code> vs <code>E2 = 3</code>." },
                { stage: stackHTML(rowHTML("Dispatch", [{ t: "Assign E2 (3 floors ETA!)", c: "is-done" }])), note: "<code>E2</code> moves directly down <code>8 -&gt; 5</code> in 3 floors." },
                { stage: stackHTML(rowHTML("Result", [{ t: "3× shorter wait + offline car skipped", c: "is-done" }])), note: "<b>Conclusion.</b> Turnaround-aware cost scoring picks the truly fastest eligible elevator." },
            ];
        },
    };

    /* ---- 53. lld-movie-seat-ttl ---- */
    VIZ["lld-movie-seat-ttl"] = {
        title: "ShowSeat Lifecycle with Monotonic TTL Lease",
        legend: [["lg-act", "HELD lease"], ["lg-done", "BOOKED"], ["lg-out", "expired"]],
        build() {
            const ticks = [{ at: 0, label: "t=0" }, { at: 0.5, label: "t=150" }, { at: 0.8, label: "exp=300" }, { at: 1, label: "t=310" }];
            return [
                { stage: timelineHTML(540, [{ label: "Seat A1", marks: [{ at: 0, width: 0.8, label: "HELD: Alice (0..300)", state: "n-act" }] }], ticks, 0), note: "At <code>t=0</code>, Alice acquires a 300s hold lease on <code>ShowSeat A1</code>." },
                { stage: timelineHTML(540, [{ label: "Seat A1", marks: [{ at: 0, width: 0.8, label: "HELD: Alice", state: "n-act" }, { at: 0.5, label: "Bob NO", state: "n-out" }] }], ticks, 0.5), note: "At <code>t=150 &lt; 300</code>, Bob's attempt sees active hold -> rejected immediately." },
                { stage: timelineHTML(540, [{ label: "Seat A1", marks: [{ at: 0, width: 0.8, label: "EXPIRED", state: "n-out" }, { at: 0.85, width: 0.15, label: "Bob OK", state: "n-done" }] }], ticks, 0.85), note: "Once <code>now &gt;= 300</code>, lazy expiry treats the hold as released — Bob grabs <code>A1</code> cleanly!" },
                { stage: stackHTML(rowHTML("Key Rule", [{ t: "Always re-check now < exp inside confirm() too!", c: "is-done" }])), note: "<b>Conclusion.</b> Lazy TTL checks on both hold and confirm eliminate stale locks and race windows." },
            ];
        },
    };

    /* ---- 54. q-movie-booking-ttl-race ---- */
    VIZ["q-movie-booking-ttl-race"] = {
        title: "Late Payment After Hold Expiry: Auto-Refund Compensation",
        legend: [["lg-act", "hold / confirm"], ["lg-done", "booked / refunded"], ["lg-out", "expired / conflict"]],
        options: [
            { value: "ttl", label: "TTL Hold + Late-Pay Refund" },
            { value: "nottl", label: "Non-Expiring Lock (Leak)" },
        ],
        build(opt = "ttl") {
            if (opt === "nottl") {
                return [
                    { stage: stackHTML(rowHTML("Seat A1", [{ t: "HELD by Alice (no TTL)", c: "is-act" }])), note: "Alice starts checkout, then closes her laptop." },
                    { stage: stackHTML(rowHTML("30 min later", [{ t: "Bob tries A1 -> FALSE", c: "is-out" }]), rowHTML("2 hrs later", [{ t: "Carol tries A1 -> FALSE", c: "is-out" }])), note: "Without a TTL, abandoned carts permanently starve real buyers!" },
                    { stage: stackHTML(rowHTML("Theater", [{ t: "Empty seat sold to nobody", c: "is-out" }])), note: "Lost revenue and broken UX until manual admin intervention." },
                    { stage: stackHTML(rowHTML("Verdict", [{ t: "Always attach monotonic TTL to holds", c: "is-out" }])), note: "<b>Conclusion.</b> Temporary checkout locks must always carry a bounded TTL." },
                ];
            }
            const lanes = [{ x: 90, label: "Alice" }, { x: 270, label: "ShowEngine" }, { x: 450, label: "Bob" }];
            return [
                { stage: seqHTML(540, 210, lanes, [{ from: 0, to: 1, y: 96, text: "t=0 hold(A1,A2, ttl=60) -> H-1", state: "e-done" }, { from: 2, to: 1, y: 126, text: "t=30 hold(A1) -> None", state: "e-act" }]), note: "Alice holds <code>[A1, A2]</code> until <code>t=60</code>; Bob is blocked at <code>t=30</code>." },
                { stage: seqHTML(540, 210, lanes, [{ from: 2, to: 1, y: 112, text: "t=65 hold(A1) -> H-2 (H-1 expired!)", state: "e-done" }]), note: "At <code>t=65</code>, Alice's hold expired lazily; Bob acquires <code>H-2</code> on <code>A1</code>." },
                { stage: seqHTML(540, 210, [{ ...lanes[0], state: "n-out" }, { ...lanes[1], state: "n-act" }, { ...lanes[2] }], [{ from: 0, to: 1, y: 146, text: "t=65 confirm(H-1, PAY-1) -> EXPIRED!", state: "e-act" }]), note: "Alice's delayed payment arrives: engine sees <code>65 &gt;= 60</code> -> rejects & triggers compensating refund of <code>PAY-1</code>!" },
                { stage: seqHTML(540, 210, [{ ...lanes[0] }, { ...lanes[1], state: "n-done", sub: "A1=Bob | PAY-1 Refunded" }, { ...lanes[2], state: "n-done" }], [{ from: 2, to: 1, y: 174, text: "confirm(H-2, PAY-2) -> B-H-2 OK", state: "e-done" }]), note: "<b>Conclusion.</b> Confirm-time expiry guards + automatic refunds prevent double-booking under payment delays." },
            ];
        },
    };

    /* ---- 55. lld-interval-booking ---- */
    VIZ["lld-interval-booking"] = {
        title: "Half-Open Intervals [start, end): Back-to-Back vs Overlap",
        legend: [["lg-act", "candidate range"], ["lg-done", "valid booking"], ["lg-out", "conflict"]],
        build() {
            const ticks = [{ at: 0, label: "Day 1" }, { at: 0.4, label: "Day 3" }, { at: 0.6, label: "Day 4" }, { at: 1, label: "Day 6" }];
            return [
                { stage: timelineHTML(540, [{ label: "Room 101", marks: [{ at: 0, width: 0.6, label: "A: [1, 4)", state: "n-done" }] }], ticks), note: "Guest A occupies nights 1, 2, 3 and checks out Day 4 morning: <code>[1, 4)</code>." },
                { stage: timelineHTML(540, [{ label: "Room 101", marks: [{ at: 0, width: 0.6, label: "A: [1, 4)", state: "n-done" }, { at: 0.6, width: 0.4, label: "B: [4, 6)", state: "n-done" }] }], ticks), note: "Guest B checks in Day 4: <code>1 &lt; 6 and 4 &lt; 4</code> is <code>False</code> -> zero conflict!" },
                { stage: timelineHTML(540, [{ label: "Room 101", marks: [{ at: 0, width: 0.6, label: "A: [1, 4)", state: "n-done" }] }, { label: "Candidate", marks: [{ at: 0.4, width: 0.4, label: "C: [3, 5) OVERLAP!", state: "n-out" }] }], ticks), note: "Guest C requests <code>[3, 5)</code>: <code>1 &lt; 5 and 3 &lt; 4</code> is <code>True</code> -> rejected cleanly!" },
                { stage: stackHTML(rowHTML("Formula", [{ t: "a.start < b.end and b.start < a.end", c: "is-done" }])), note: "<b>Conclusion.</b> Half-open <code>[start, end)</code> intervals eliminate check-out/check-in off-by-one bugs." },
            ];
        },
    };

    /* ---- 56. q-interval-bisect-booking ---- */
    VIZ["q-interval-bisect-booking"] = {
        title: "Sorted Interval Schedule: Checking Only Immediate Neighbors O(log N)",
        legend: [["lg-act", "binary search idx"], ["lg-done", "booked"], ["lg-out", "neighbor overlap"]],
        options: [
            { value: "bisect", label: "Sorted Binary Search O(log N)" },
            { value: "linear", label: "Unsorted Linear Scan O(N)" },
        ],
        build(opt = "bisect") {
            if (opt === "linear") {
                return [
                    { stage: cellsHTML(["[1,4)", "[4,7)", "[10,14)"], { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp" }), note: "Unsorted scan inspects every single historical reservation on the room." },
                    { stage: stackHTML(rowHTML("Candidate [3,5)", [{ t: "collides with [1,4) -> False", c: "is-out" }])), note: "Costs <code>O(N)</code> on every non-conflicting booking." },
                    { stage: stackHTML(rowHTML("Scale", [{ t: "10,000 bookings -> 10,000 checks", c: "is-out" }])), note: "Degrades linearly over a room's booking history." },
                    { stage: stackHTML(rowHTML("Verdict", [{ t: "Sort disjoint intervals for O(log N)", c: "is-out" }])), note: "<b>Conclusion.</b> Sorted disjoint intervals cut checks from <code>N</code> down to just 2 neighbors." },
                ];
            }
            return [
                { stage: cellsHTML(["[10,14)", "[14,18)"], { 0: "is-done", 1: "is-done" }), note: "Disjoint bookings <code>R-1:[10,14)</code> and <code>R-2:[14,18)</code> stored sorted by start." },
                { stage: cellsHTML(["[10,14)", "[14,18)"], { 0: "is-out", 1: "is-cmp" }, { 1: "idx=1" }), note: "Book <code>[13,15)</code>: <code>bisect_left(13) = 1</code> -> predecessor <code>[10,14)</code> has <code>end 14 &gt; 13</code> -> CONFLICT!" },
                { stage: cellsHTML(["[14,18)"], { 0: "is-done" }, { 0: "R-1 cancelled" }), note: "<code>cancel('R-1')</code> removes <code>[10,14)</code>." },
                { stage: cellsHTML(["[12,14)", "[14,18)"], { 0: "is-done", 1: "is-done" }, { 0: "R-3 OK" }), note: "<b>Conclusion.</b> Book <code>[12,14)</code>: successor <code>14 &lt; 14</code> is False -> inserts cleanly in <code>O(log N)</code> lookup!" },
            ];
        },
    };

    /* ---- 57. lld-ride-hailing-grid ---- */
    VIZ["lld-ride-hailing-grid"] = {
        title: "2D Spatial Grid Cell Lookup (cell_size=10, 3×3 Local Ring)",
        legend: [["lg-act", "searched 3×3 ring"], ["lg-done", "matched driver"], ["lg-cmp", "skipped distant cell"]],
        build() {
            const g = [
                ["D1(2,3)", "D3(8,9)", "", ""],
                ["Rider(5,5)", "", "", ""],
                ["", "", "", "D2(50,50)"],
            ];
            return [
                { stage: gridHTML(g, { "1,0": "is-head" }), note: "Rider at <code>(5,5)</code> hashes to grid cell <code>(0,0)</code> in <code>O(1)</code>." },
                { stage: gridHTML(g, { "0,0": "is-act", "0,1": "is-act", "1,0": "is-head", "1,1": "is-act", "2,3": "is-cmp" }), note: "Searches ONLY local 3×3 ring; distant <code>D2(50,50)</code> in cell <code>(5,5)</code> is never scanned!" },
                { stage: gridHTML(g, { "0,0": "is-done", "0,1": "is-cmp", "1,0": "is-head" }), note: "Computes exact distance on local candidates: <code>D1=3.6</code> beats <code>D3=5.0</code>." },
                { stage: stackHTML(rowHTML("Atomic Claim", [{ t: "D1: AVAILABLE -> ON_TRIP", c: "is-done" }, { t: "removed from cell (0,0)", c: "is-done" }])), note: "<b>Conclusion.</b> Grid bucketing turns <code>O(D)</code> global driver scans into local <code>O(K_local)</code> lookups." },
            ];
        },
    };

    /* ---- 58. q-ride-dispatch-grid ---- */
    VIZ["q-ride-dispatch-grid"] = {
        title: "Ride Dispatch: Atomic Claim, Surge Fare & Dropoff Re-Indexing",
        legend: [["lg-act", "dispatching"], ["lg-done", "assigned / completed"], ["lg-out", "no local driver"]],
        options: [
            { value: "grid", label: "Spatial Grid + Trip FSM" },
            { value: "linear", label: "Global Linear Scan O(D)" },
        ],
        build(opt = "grid") {
            if (opt === "linear") {
                return [
                    { stage: stackHTML(rowHTML("All Drivers", [{ t: "D1(40,40)", c: "is-cmp" }, { t: "D2(3,4) -> best", c: "is-done" }])), note: "Scans every available driver in the city regardless of distance." },
                    { stage: stackHTML(rowHTML("Req 2", [{ t: "D1(40,40) matched 56km away!", c: "is-out" }])), note: "Without radius rings, matches absurdly distant drivers and scales <code>O(D)</code>." },
                    { stage: stackHTML(rowHTML("100k drivers", [{ t: "100,000 hypot() calls per ride!", c: "is-out" }])), note: "CPU bottleneck under peak rush-hour dispatch." },
                    { stage: stackHTML(rowHTML("Verdict", [{ t: "Use SpatialGrid / Geohash buckets", c: "is-out" }])), note: "<b>Conclusion.</b> Local spatial indexing is essential for real-time dispatch." },
                ];
            }
            return [
                { stage: stackHTML(rowHTML("Cell (0,0)", [{ t: "D1(2,2) AVAIL", c: "is-act" }]), rowHTML("Cell (8,8)", [{ t: "D2(80,80)" }])), note: "Alice requests ride <code>(0,0) -&gt; (3,4)</code> with <code>surge=1.5</code>." },
                { stage: stackHTML(rowHTML("Matched", [{ t: "TRIP-1 -> D1", c: "is-done" }, { t: "fare = (300 + 5*150)*1.5 = 1575", c: "is-done" }]), rowHTML("Cell (0,0)", [{ t: "empty (D1 ON_TRIP)", c: "is-cmp" }])), note: "<code>D1</code> atomically flips <code>ON_TRIP</code> and leaves cell <code>(0,0)</code>." },
                { stage: stackHTML(rowHTML("Bob (1,1)", [{ t: "3×3 ring empty -> None", c: "is-out" }])), note: "Bob cannot double-claim <code>D1</code>, and distant <code>D2</code> is skipped." },
                { stage: stackHTML(rowHTML("complete_trip", [{ t: "TRIP-1 COMPLETED", c: "is-done" }, { t: "D1 re-indexed at dropoff (3,4)", c: "is-done" }])), note: "<b>Conclusion.</b> Atomic cell removal + dropoff re-indexing keeps dispatch consistent and fast." },
            ];
        },
    };

    /* ---- 59. lld-food-delivery-fsm ---- */
    VIZ["lld-food-delivery-fsm"] = {
        title: "Food Delivery Multi-Actor FSM & Price Snapshot Invariant",
        legend: [["lg-act", "active phase"], ["lg-done", "settled"], ["lg-out", "compensated"]],
        build() {
            const N = {
                paid: { x: 18, y: 74, w: 110, h: 46, label: "PAID", sub: "price frozen" },
                prep: { x: 175, y: 24, w: 120, h: 46, label: "PREPARING", sub: "courier matched" },
                deliv: { x: 350, y: 24, w: 125, h: 46, label: "DELIVERED" },
                ref: { x: 255, y: 122, w: 155, h: 46, label: "REFUNDED", sub: "auto-compensation" },
            };
            const E = [
                { a: "paid", b: "prep", label: "accept" },
                { a: "prep", b: "deliv", label: "pickup+drop" },
                { a: "paid", b: "ref", label: "kitchen reject" },
            ];
            return sceneFrames(500, 196, N, E, [
                [{ n: { paid: "n-act" } }, "Checkout freezes immutable <code>OrderLine</code> price snapshots — menu edits never alter placed orders."],
                [{ n: { paid: "n-done", prep: "n-act" }, e: { "paid>prep": "e-act" } }, "Happy path: kitchen accepts -> emits event waking <code>CourierMatcher</code>."],
                [{ n: { paid: "n-idle", ref: "n-out" }, e: { "paid>ref": "e-act" } }, "Failure path: kitchen rejects (out of buns) -> auto-triggers compensating refund!"],
                [{ n: { paid: "n-done", prep: "n-done", deliv: "n-done", ref: "n-done" }, e: { "paid>prep": "e-done", "prep>deliv": "e-done" } }, "<b>Conclusion.</b> Immutable snapshots + explicit compensation paths protect multi-actor order integrity."],
            ]);
        },
    };

    /* ---- 60. q-food-delivery-compensation ---- */
    VIZ["q-food-delivery-compensation"] = {
        title: "Order Fulfillment: Price Drift Bug vs Frozen Snapshot + Auto-Refund",
        legend: [["lg-act", "event"], ["lg-done", "locked / refunded"], ["lg-out", "drifted price"]],
        options: [
            { value: "snap", label: "Immutable Snapshot + Refund" },
            { value: "live", label: "Live Menu Reference (Bug)" },
        ],
        build(opt = "snap") {
            if (opt === "live") {
                return [
                    { stage: stackHTML(rowHTML("Checkout", [{ t: "2× BURGER @ 800 = 1600", c: "is-act" }])), note: "Customer pays <code>1600</code>; order stores only SKU <code>'BURGER'</code>." },
                    { stage: stackHTML(rowHTML("Menu Edit", [{ t: "menu['BURGER']: 800 -> 1000", c: "is-out" }])), note: "Restaurant updates menu price 1 minute later." },
                    { stage: stackHTML(rowHTML("Order Total", [{ t: "Recomputed = 2000 (DRIFT!)", c: "is-out" }])), note: "Historical invoice now disagrees with what the customer actually paid!" },
                    { stage: stackHTML(rowHTML("Verdict", [{ t: "Never link Orders to live prices", c: "is-out" }])), note: "<b>Conclusion.</b> Always snapshot catalog attributes as immutable Value Objects at checkout." },
                ];
            }
            return [
                { stage: stackHTML(rowHTML("O1 & O2 Placed", [{ t: "O1: 2×800 = 1600 (frozen)", c: "is-done" }, { t: "O2: 1×800 = 800 (frozen)", c: "is-done" }])), note: "Both orders lock immutable price snapshots at checkout." },
                { stage: stackHTML(rowHTML("Menu Update", [{ t: "BURGER -> 1000", c: "is-cmp" }]), rowHTML("Orders", [{ t: "O1 still 1600! O2 still 800!", c: "is-done" }])), note: "Live menu change leaves existing orders 100% unaffected." },
                { stage: stackHTML(rowHTML("O1 Accept", [{ t: "PREPARING + Courier C-9", c: "is-done" }]), rowHTML("O2 Reject", [{ t: "REFUNDED: 800 (OUT_OF_BUNS)", c: "is-act" }])), note: "Kitchen accepts O1 and rejects O2 -> automatic compensating refund of 800 issued!" },
                { stage: stackHTML(rowHTML("Domain Events", [{ t: "4 audit events emitted", c: "is-done" }])), note: "<b>Conclusion.</b> Frozen snapshots + guarded compensation keep billing and fulfillment strictly consistent." },
            ];
        },
    };

    /* ---- 61. lld-splitwise-simplify ---- */
    VIZ["lld-splitwise-simplify"] = {
        title: "Penny-Exact Split + Zero-Sum Net Balance Invariant",
        legend: [["lg-act", "allocating penny"], ["lg-done", "sum == 1000"]],
        build() {
            return [
                { stage: stackHTML(rowHTML("Expense", [{ t: "1000 cents / 3 users", c: "is-act" }]), rowHTML("Naive //", [{ t: "333 + 333 + 333 = 999 (LOST 1c!)", c: "is-out" }])), note: "Integer division alone loses <code>1000 % 3 = 1</code> cent." },
                { stage: stackHTML(rowHTML("divmod(1000, 3)", [{ t: "base=333, rem=1", c: "is-act" }]), rowHTML("Shares", [{ t: "Alice: 334 (+1c)", c: "is-done" }, { t: "Bob: 333", c: "is-done" }, { t: "Carol: 333", c: "is-done" }])), note: "Deterministic remainder allocation distributes <code>+1c</code> to the first <code>rem</code> users -> <code>sum == 1000</code>!" },
                { stage: stackHTML(rowHTML("Net Balances (Alice paid)", [{ t: "Alice: +666", c: "is-done" }, { t: "Bob: -333", c: "is-cmp" }, { t: "Carol: -333", c: "is-cmp" }])), note: "Zero-sum invariant holds strictly: <code>+666 - 333 - 333 == 0</code>." },
                { stage: stackHTML(rowHTML("Invariant", [{ t: "sum(shares)==total AND sum(net)==0", c: "is-done" }])), note: "<b>Conclusion.</b> Integer cents + remainder allocation eliminate floating-point rounding drift forever." },
            ];
        },
    };

    /* ---- 62. q-splitwise-greedy-vs-exact ---- */
    VIZ["q-splitwise-greedy-vs-exact"] = {
        title: "Debt Simplification: Greedy Two-Heap vs Exact Backtracking",
        legend: [["lg-act", "matching"], ["lg-done", "settled"], ["lg-cmp", "subset cancel"]],
        options: [
            { value: "greedy", label: "Greedy Two-Heap O(U log U)" },
            { value: "exact", label: "Exact Min-Tx Backtracking" },
        ],
        build(opt = "greedy") {
            if (opt === "exact") {
                return [
                    { stage: stackHTML(rowHTML("Owe", [{ t: "A: -200", c: "is-cmp" }, { t: "B: -200", c: "is-cmp" }, { t: "C: -300", c: "is-act" }]), rowHTML("Get back", [{ t: "D: +400", c: "is-cmp" }, { t: "E: +300", c: "is-act" }])), note: "Two groups cancel out by themselves: <code>A + B</code> owe exactly what <code>D</code> gets, and <code>C</code> owes exactly what <code>E</code> gets." },
                    { stage: stackHTML(rowHTML("Greedy", [{ t: "C>D 300" }, { t: "A>E 200" }, { t: "B>D 100" }, { t: "B>E 100" }])), note: "Greedy pairs the biggest with the biggest, mixes the two groups, and needs <code>4</code> transfers." },
                    { stage: stackHTML(rowHTML("Exact", [{ t: "A>D 200", c: "is-done" }, { t: "B>D 200", c: "is-done" }, { t: "C>E 300", c: "is-done" }])), note: "The search tries every partner for each debtor and finds the plan with <code>3</code> transfers." },
                    { stage: stackHTML(rowHTML("Guidance", [{ t: "Exact for U <= 12, Greedy for larger groups", c: "is-done" }])), note: "<b>Conclusion.</b> Each group that cancels out by itself saves one transfer. Exact search finds those groups; greedy may not." },
                ];
            }
            return [
                { stage: panesHTML([{ title: "Debtors (max)", items: [{ text: "A: -700", cls: "is-act" }, "B: -300"] }, { title: "Creditors (max)", items: [{ text: "C: +600", cls: "is-act" }, "D: +400"] }]), note: "Pop largest debtor <code>A(-700)</code> and largest creditor <code>C(+600)</code>." },
                { stage: panesHTML([{ title: "Settled", items: [{ text: "A -> C: 600", cls: "is-done" }] }, { title: "Remaining", items: ["A: -100", "B: -300", "D: +400"] }]), note: "<code>C</code> is fully settled; <code>A</code> pushes remaining <code>-100</code> back onto debtors heap." },
                { stage: panesHTML([{ title: "Settled", items: [{ text: "A -> C: 600", cls: "is-done" }, { text: "B -> D: 300", cls: "is-done" }, { text: "A -> D: 100", cls: "is-done" }] }, { title: "Remaining", items: [], empty: "all 0!" }]), note: "<code>B</code> pays <code>D</code> 300, then <code>A</code> pays <code>D</code> 100 -> all balances hit 0." },
                { stage: stackHTML(rowHTML("Complexity", [{ t: "O(U log U) · <= U-1 transfers", c: "is-done" }])), note: "<b>Conclusion.</b> Greedy two-heap runs fast at any group size and guarantees at most <code>U - 1</code> transfers." },
            ];
        },
    };

    /* ---- 63. lld-double-entry-ledger ---- */
    VIZ["lld-double-entry-ledger"] = {
        title: "Immutable Double-Entry Ledger (Sum of All Legs == 0)",
        legend: [["lg-act", "journal entry"], ["lg-done", "balanced sum=0"]],
        build() {
            return [
                { stage: stackHTML(rowHTML("JE-1 (Deposit)", [{ t: "SYS_BANK: -1000", c: "is-cmp" }, { t: "Alice: +1000", c: "is-done" }]), rowHTML("Sum", [{ t: "0", c: "is-done" }])), note: "External deposit balances <code>SYS_BANK (-1000)</code> with <code>Alice (+1000)</code>." },
                { stage: stackHTML(rowHTML("JE-2 (idem=tx-1)", [{ t: "Alice: -350", c: "is-act" }, { t: "Bob: +350", c: "is-act" }]), rowHTML("Balances", [{ t: "Alice=650" }, { t: "Bob=350" }])), note: "Transfer posts two immutable legs summing to 0 and caches balances atomically." },
                { stage: stackHTML(rowHTML("Retry idem=tx-1", [{ t: "Idempotent HIT -> return JE-2", c: "is-done" }])), note: "Retrying <code>tx-1</code> appends zero duplicate rows!" },
                { stage: stackHTML(rowHTML("Audit Check", [{ t: "SYS(-1000) + Alice(650) + Bob(350) == 0", c: "is-done" }])), note: "<b>Conclusion.</b> Append-only double-entry makes every cent auditable and mathematically verifiable." },
            ];
        },
    };

    /* ---- 64. q-atm-greedy-vs-exact ---- */
    VIZ["q-atm-greedy-vs-exact"] = {
        title: "ATM Dispensing $60 from {50: 1, 20: 3}: Greedy vs Exact Solver",
        legend: [["lg-act", "trying bill"], ["lg-done", "exact match"], ["lg-out", "stuck remainder"]],
        options: [
            { value: "exact", label: "Exact Backtracking Dispenser" },
            { value: "greedy", label: "Greedy Chain (Fails $60!)" },
        ],
        build(opt = "exact") {
            if (opt === "greedy") {
                return [
                    { stage: stackHTML(rowHTML("Cassettes", [{ t: "$50 × 1", c: "is-act" }, { t: "$20 × 3" }]), rowHTML("Target", [{ t: "$60" }])), note: "Greedy always takes the largest bill first: picks <code>1 × $50</code>." },
                    { stage: stackHTML(rowHTML("Remainder", [{ t: "$60 - $50 = $10", c: "is-out" }]), rowHTML("Next bill", [{ t: "$20 > $10 (cannot use!)", c: "is-out" }])), note: "Remainder is <code>$10</code>, which no remaining cassette can make!" },
                    { stage: stackHTML(rowHTML("Outcome", [{ t: "Returns None (FALSE REJECTION!)", c: "is-out" }])), note: "Customer is rejected even though <code>3 × $20 = $60</code> sits right in the ATM!" },
                    { stage: stackHTML(rowHTML("Verdict", [{ t: "Greedy fails non-canonical sets", c: "is-out" }])), note: "<b>Conclusion.</b> Real ATMs with limited cassettes need backtracking/DP, not greedy-only chains." },
                ];
            }
            return [
                { stage: stackHTML(rowHTML("Branch 1", [{ t: "try 1×$50 -> rem=$10 -> dead end", c: "is-out" }])), note: "Solver tries largest-bill-first (<code>1×$50</code>) and hits a dead end at <code>$10</code>." },
                { stage: stackHTML(rowHTML("Backtrack", [{ t: "try 0×$50 -> rem=$60", c: "is-act" }]), rowHTML("Next bill", [{ t: "try 3×$20 -> rem=$0!", c: "is-done" }])), note: "Backtracks cleanly to <code>0×$50</code> and finds <code>3×$20 = $60</code>!" },
                { stage: stackHTML(rowHTML("Atomic Commit", [{ t: "Dispense: {20: 3}", c: "is-done" }, { t: "Cassettes left: {50: 1, 20: 0}", c: "is-done" }])), note: "Deducts cassettes ONLY after an exact solution is confirmed." },
                { stage: stackHTML(rowHTML("Guarantee", [{ t: "Always finds a plan if one exists", c: "is-done" }])), note: "<b>Conclusion.</b> Backtracking still tries large bills first, but never refuses an amount that the cassettes can make." },
            ];
        },
    };

    /* ---- 65. lld-chess-two-stage ---- */
    VIZ["lld-chess-two-stage"] = {
        title: "Two-Stage Chess Validation: Pseudo-Legal -> King-Safety Filter",
        legend: [["lg-act", "simulating move"], ["lg-done", "legal"], ["lg-out", "king exposed"]],
        build() {
            const N = {
                piece: { x: 18, y: 66, w: 135, h: 48, label: "1. Piece Strategy", sub: "ray geometry only" },
                sim: { x: 196, y: 66, w: 145, h: 48, label: "2. Apply + Check?", sub: "is_in_check(color)" },
                undo: { x: 384, y: 66, w: 145, h: 48, label: "3. Undo + Filter", sub: "O(1) rollback" },
            };
            return sceneFrames(545, 165, N, [{ a: "piece", b: "sim" }, { a: "sim", b: "undo" }], [
                [{ n: { piece: "n-act" } }, "Stage 1: <code>Rook</code> generates sliding ray squares without knowing anything about pins."],
                [{ n: { piece: "n-done", sim: "n-act" }, e: { "piece>sim": "e-act" } }, "Stage 2: <code>Board</code> temporarily applies each candidate and tests <code>is_in_check(color)</code>."],
                [{ n: { sim: "n-done", undo: "n-act" }, e: { "sim>undo": "e-act" } }, "<code>undo()</code> restores the exact board in <code>O(1)</code> and keeps only moves leaving the king safe."],
                [{ n: { piece: "n-done", sim: "n-done", undo: "n-done" }, e: { "piece>sim": "e-done", "sim>undo": "e-done" } }, "<b>Conclusion.</b> Two-stage validation keeps every Piece class simple while solving pins, check, and checkmate automatically."],
            ]);
        },
    };

    /* ---- 66. q-chess-pin-filter ---- */
    VIZ["q-chess-pin-filter"] = {
        title: "Pinned White Rook at (0,1): Pseudo-Legal vs Two-Stage Legal Filter",
        legend: [["lg-act", "pinned piece"], ["lg-done", "legal stay-on-ray"], ["lg-out", "illegal pin break"]],
        options: [
            { value: "legal", label: "Two-Stage Pin-Safe Filter" },
            { value: "pseudo", label: "Pseudo-Legal Only (Bug)" },
        ],
        build(opt = "legal") {
            const board = [
                ["WK", "WR", "", "", "BR"],
                ["", "", "", "", ""],
            ];
            if (opt === "pseudo") {
                return [
                    { stage: gridHTML(board, { "0,0": "is-head", "0,1": "is-act", "0,4": "is-cmp" }), note: "White King at <code>(0,0)</code>, White Rook at <code>(0,1)</code>, Black Rook at <code>(0,4)</code>." },
                    { stage: gridHTML(board, { "0,1": "is-act", "0,2": "is-done", "0,3": "is-done", "0,4": "is-done", "1,1": "is-out" }), note: "Pseudo-legal generator includes <code>(1,1)</code> because the square is empty!" },
                    { stage: gridHTML([["WK", "", "", "", "BR"], ["", "WR", "", "", ""]], { "0,0": "is-out", "0,4": "is-out", "1,1": "is-out" }), note: "Moving to <code>(1,1)</code> leaves White King directly attacked by Black Rook!" },
                    { stage: stackHTML(rowHTML("Verdict", [{ t: "Violates King-Safety Invariant", c: "is-out" }])), note: "<b>Conclusion.</b> Never skip the Stage-2 king-safety filter." },
                ];
            }
            return [
                { stage: gridHTML(board, { "0,0": "is-head", "0,1": "is-act", "0,4": "is-cmp" }), note: "Candidate 1: simulate <code>WR (0,1) -&gt; (1,1)</code>." },
                { stage: gridHTML([["WK", "", "", "", "BR"], ["", "WR", "", "", ""]], { "0,0": "is-out", "0,4": "is-out" }), note: "<code>is_in_check('W')</code> returns <code>True</code>! Undo move and discard <code>(1,1)</code>." },
                { stage: gridHTML(board, { "0,0": "is-head", "0,1": "is-act", "0,2": "is-done", "0,3": "is-done", "0,4": "is-done" }), note: "Simulating moves along row 0 (<code>(0,2), (0,3), (0,4)</code>) keeps King shielded -> ALL LEGAL!" },
                { stage: stackHTML(rowHTML("legal_moves((0,1))", [{ t: "[(0,2), (0,3), (0,4)]", c: "is-done" }])), note: "<b>Conclusion.</b> Apply -&gt; Check -&gt; Undo filters horizontal/vertical/diagonal pins with zero special-case geometry." },
            ];
        },
    };

    /* ---- 67. lld-fs-composite-search ---- */
    VIZ["lld-fs-composite-search"] = {
        title: "Composite File System Tree + Uniform size_bytes()",
        legend: [["lg-act", "traversing"], ["lg-done", "matched file"]],
        build() {
            const N = {
                root: { x: 205, y: 12, w: 120, h: 38, label: "/ (Dir)", sub: "3502 B" },
                logs: { x: 65, y: 82, w: 120, h: 38, label: "logs/ (Dir)", sub: "2002 B" },
                docs: { x: 345, y: 82, w: 120, h: 38, label: "docs/ (Dir)", sub: "1500 B" },
                f1: { x: 16, y: 152, w: 108, h: 36, label: "app.log (2000)" },
                f2: { x: 138, y: 152, w: 108, h: 36, label: "tiny.log (2)" },
                f3: { x: 345, y: 152, w: 125, h: 36, label: "readme.md (1500)" },
            };
            const E = [{ a: "root", b: "logs" }, { a: "root", b: "docs" }, { a: "logs", b: "f1" }, { a: "logs", b: "f2" }, { a: "docs", b: "f3" }];
            return sceneFrames(520, 210, N, E, [
                [{ n: { root: "n-act" } }, "Composite tree: both <code>DirNode</code> and <code>FileNode</code> expose <code>size_bytes()</code>."],
                [{ n: { root: "n-idle", logs: "n-act", f1: "n-done", f2: "n-cmp" }, e: { "root>logs": "e-act", "logs>f1": "e-done" } }, "<code>find('/', ext('.log') &amp; min_size(1000))</code> matches <code>/logs/app.log</code> (2000B), skips <code>tiny.log</code> (2B)."],
                [{ n: { docs: "n-act", f3: "n-cmp" }, e: { "root>docs": "e-act" } }, "<code>/docs/readme.md</code> fails <code>ext('.log')</code> even though size &gt;= 1000."],
                [{ n: { root: "n-done", logs: "n-done", f1: "n-done" } }, "<b>Conclusion.</b> Composite + Specification lets one traversal power unlimited file search filters."],
            ]);
        },
    };

    /* ---- 68. q-fs-composite-find ---- */
    VIZ["q-fs-composite-find"] = {
        title: "File Search: Hardcoded Methods vs Composable Specification find()",
        legend: [["lg-act", "predicate"], ["lg-done", "matched"], ["lg-out", "API bloat"]],
        options: [
            { value: "spec", label: "Composite + Specification find()" },
            { value: "hard", label: "Hardcoded Search Methods" },
        ],
        build(opt = "spec") {
            if (opt === "hard") {
                return [
                    { stage: stackHTML(rowHTML("Methods", [{ t: "find_by_ext()", c: "is-cmp" }, { t: "find_by_size()", c: "is-cmp" }, { t: "find_by_ext_and_size()", c: "is-out" }])), note: "Every combination of filters adds a brand-new method to <code>FileSystem</code>." },
                    { stage: stackHTML(rowHTML("Add Owner + Date", [{ t: "2^4 = 16 search methods!", c: "is-out" }])), note: "Exponential API bloat whenever criteria combine." },
                    { stage: stackHTML(rowHTML("Duplication", [{ t: "DFS traversal copy-pasted 16×", c: "is-out" }])), note: "Bug fixes in traversal must be edited in every method." },
                    { stage: stackHTML(rowHTML("Verdict", [{ t: "Extract Specification Predicates", c: "is-out" }])), note: "<b>Conclusion.</b> Separate tree traversal from composable filter predicates." },
                ];
            }
            return [
                { stage: stackHTML(rowHTML("Spec", [{ t: "and_spec(ext('.log'), min_size(1000))", c: "is-act" }]), rowHTML("Stack", [{ t: "/logs/app.log" }, { t: "/logs/tiny.log" }, { t: "/docs/readme.md" }])), note: "Iterative stack DFS visits each file in deterministic sorted order." },
                { stage: stackHTML(rowHTML("Check app.log", [{ t: ".log=True", c: "is-done" }, { t: "2000>=1000=True -> MATCH!", c: "is-done" }])), note: "Both predicates pass -> append <code>/logs/app.log</code>." },
                { stage: stackHTML(rowHTML("Check tiny.log & readme.md", [{ t: "tiny.log: size 2 < 1000", c: "is-out" }, { t: "readme.md: ext != .log", c: "is-out" }])), note: "Both non-matching files skipped cleanly." },
                { stage: stackHTML(rowHTML("Result", [{ t: "['/logs/app.log']", c: "is-done" }, { t: "root.size_bytes() == 3502", c: "is-done" }])), note: "<b>Conclusion.</b> One <code>find(path, predicate)</code> method handles infinite composable filter queries." },
            ];
        },
    };

    /* ---- 69. lld-editor-undo-redo ---- */
    VIZ["lld-editor-undo-redo"] = {
        title: "Q&A Unified Vote Toggle & Flip Delta Math",
        legend: [["lg-act", "vote action"], ["lg-done", "exact score + delta"]],
        build() {
            return [
                { stage: stackHTML(rowHTML("Start", [{ t: "score = 0" }, { t: "votes = {}" }]), rowHTML("Action 1", [{ t: "u1 votes +1", c: "is-act" }])), note: "<code>old=0, new=+1 -&gt; delta = +1</code>; score becomes <code>1</code>." },
                { stage: stackHTML(rowHTML("Action 2", [{ t: "u1 flips to -1", c: "is-act" }]), rowHTML("Delta", [{ t: "new(-1) - old(+1) = -2!", c: "is-done" }])), note: "Flipping upvote to downvote shifts score by <code>-2</code> (<code>1 -&gt; -1</code>) automatically!" },
                { stage: stackHTML(rowHTML("Action 3", [{ t: "u1 clicks -1 again (toggle off)", c: "is-act" }]), rowHTML("Delta", [{ t: "new(0) - old(-1) = +1", c: "is-done" }])), note: "Clicking the same vote cancels it cleanly: <code>score = 0</code> and map entry deleted." },
                { stage: stackHTML(rowHTML("Self-Vote Guard", [{ t: "author-1 votes -> ValueError!", c: "is-out" }])), note: "<b>Conclusion.</b> Storing 1 vote per <code>(user, post)</code> and computing <code>new - old</code> makes score & karma exact." },
            ];
        },
    };

    /* ---- 70. q-editor-command-undo ---- */
    VIZ["q-editor-command-undo"] = {
        title: "TextEditor Undo/Redo: Memento Snapshots vs Reversible Commands",
        legend: [["lg-act", "active cmd"], ["lg-done", "buffer state"], ["lg-out", "redo cleared"]],
        options: [
            { value: "cmd", label: "Reversible Delta Commands" },
            { value: "snap", label: "Full Memento Snapshots" },
        ],
        build(opt = "cmd") {
            if (opt === "snap") {
                return [
                    { stage: panesHTML([{ title: "Buffer", items: ["Hello World"] }, { title: "Undo Snapshots", items: ['""', '"Hello"'] }]), note: "Every edit clones and stores the entire previous string." },
                    { stage: panesHTML([{ title: "undo()", items: [{ text: '"Hello"', cls: "is-act" }] }, { title: "Redo Snapshots", items: ['"Hello World"'] }]), note: "Undo simply swaps full snapshots — trivial, zero inverse math." },
                    { stage: stackHTML(rowHTML("At 5 MB doc × 1,000 edits", [{ t: "~5 GB RAM consumed!", c: "is-out" }])), note: "Full snapshots blow up memory on large documents." },
                    { stage: stackHTML(rowHTML("Verdict", [{ t: "Great for tiny state; use Commands for large docs", c: "is-cmp" }])), note: "<b>Conclusion.</b> Switch to reversible delta Commands whenever state size grows large." },
                ];
            }
            return [
                { stage: panesHTML([{ title: "Buffer", items: [{ text: '"Hello"', cls: "is-act" }] }, { title: "undo_stack", items: ["Ins(0,'Hello World')", "Del(5,6,' World')"] }, { title: "redo_stack", items: [], empty: "empty" }]), note: "<code>DeleteCmd</code> records deleted slice <code>' World'</code> (just 6 chars!) on <code>undo_stack</code>." },
                { stage: panesHTML([{ title: "Buffer", items: [{ text: '"Hello World"', cls: "is-done" }] }, { title: "undo_stack", items: ["Ins(0,'Hello World')"] }, { title: "redo_stack", items: [{ text: "Del(5,6,' World')", cls: "is-act" }] }]), note: "<code>undo()</code> calls <code>Del.revert()</code> restoring <code>'Hello World'</code> and moves command to <code>redo_stack</code>." },
                { stage: panesHTML([{ title: "Buffer", items: [{ text: '"Hello World!"', cls: "is-done" }] }, { title: "undo_stack", items: ["Ins(0,'Hello World')", "Ins(11,'!')"] }, { title: "redo_stack", items: [{ text: "CLEARED!", cls: "is-out" }] }]), note: "New forward edit <code>Ins(11,'!')</code> clears <code>redo_stack</code> so abandoned timeline cannot corrupt offsets!" },
                { stage: stackHTML(rowHTML("Space", [{ t: "O(edited chars) instead of O(edits × doc_size)", c: "is-done" }])), note: "<b>Conclusion.</b> Reversible Commands give tiny memory footprint and safe timeline branching." },
            ];
        },
    };

    /* ---- 71. lld-testability-fakes ---- */
    VIZ["lld-testability-fakes"] = {
        title: "Testability by Design: In-Memory Fakes + Shared LSP Contract Suite",
        legend: [["lg-act", "running contract"], ["lg-done", "verified"]],
        build() {
            const N = {
                suite: { x: 18, y: 68, w: 155, h: 48, label: "Contract Test Suite", sub: "asserts invariants" },
                fake: { x: 225, y: 20, w: 145, h: 44, label: "InMemoryFake", sub: "<1ms unit test" },
                prod: { x: 225, y: 118, w: 145, h: 44, label: "PostgresAdapter", sub: "CI integration" },
                ok: { x: 420, y: 68, w: 108, h: 48, label: "LSP Proven!" },
            };
            const E = [{ a: "suite", b: "fake" }, { a: "suite", b: "prod" }, { a: "fake", b: "ok" }, { a: "prod", b: "ok" }];
            return sceneFrames(545, 195, N, E, [
                [{ n: { suite: "n-act" } }, "Write one shared contract suite testing public port invariants (never internal mock call order)."],
                [{ n: { suite: "n-idle", fake: "n-done" }, e: { "suite>fake": "e-done" } }, "Run against fast <code>InMemoryFake</code> on every local save (&lt;1ms, 0 flakes)."],
                [{ n: { suite: "n-idle", prod: "n-done" }, e: { "suite>prod": "e-done" } }, "Run the EXACT SAME suite against <code>PostgresAdapter</code> in CI so Fake and Prod never drift!"],
                [{ n: { suite: "n-done", fake: "n-done", prod: "n-done", ok: "n-done" }, e: { "fake>ok": "e-done", "prod>ok": "e-done" } }, "<b>Conclusion.</b> Contract tests prove LSP mechanically and keep unit tests fast and refactor-safe."],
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
                return [
                    { stage: stackHTML(rowHTML("Coupled", [{ t: "GLOBAL_COUPONS", c: "is-out" }, { t: "time.time()", c: "is-out" }])), note: "Global state leaks between tests; wall-clock time cannot simulate exact expiry boundary." },
                    { stage: stackHTML(rowHTML("Test Expiry", [{ t: "sleep(100)?? or monkey-patch!", c: "is-out" }])), note: "Tests become slow, flaky, or coupled to private module imports." },
                    { stage: stackHTML(rowHTML("Order Bug", [{ t: "Test 2 sees used=True from Test 1!", c: "is-out" }])), note: "Shared globals break parallel test execution." },
                    { stage: stackHTML(rowHTML("Verdict", [{ t: "Inject Clock, Repo & IDGen", c: "is-out" }])), note: "<b>Conclusion.</b> Hard-to-test code is a direct symptom of hidden dependencies." },
                ];
            }
            return [
                { stage: stackHTML(rowHTML("Ports", [{ t: "FakeCouponRepo" }, { t: "clock() = 50", c: "is-act" }, { t: "id_gen -> R-1" }])), note: "All three external dependencies injected cleanly at construction." },
                { stage: stackHTML(rowHTML("redeem('SAVE10')", [{ t: "50 < 100 -> (True, 'R-1')", c: "is-done" }]), rowHTML("redeem('SAVE10') #2", [{ t: "(False, 'ALREADY_USED')", c: "is-cmp" }])), note: "Valid redemption and duplicate rejection verified instantaneously." },
                { stage: stackHTML(rowHTML("redeem('OLD')", [{ t: "50 >= 50 -> (False, 'EXPIRED')", c: "is-done" }])), note: "Exact boundary condition (<code>now == expires_at</code>) tested in 0.01ms with zero sleeps!" },
                { stage: stackHTML(rowHTML("Result", [{ t: "100% reproducible · 0 flakes · <1ms", c: "is-done" }])), note: "<b>Conclusion.</b> Constructor injection of Clock, Repo, and IDGen turns flaky tests into instant proofs." },
            ];
        },
    };

    /* ---- 73. lld-expand-contract-api ---- */
    VIZ["lld-expand-contract-api"] = {
        title: "Expand-Contract Safe Public API Evolution Under Hyrum's Law",
        legend: [["lg-act", "active phase"], ["lg-done", "safe state"], ["lg-out", "deprecated"]],
        build() {
            const N = {
                v1: { x: 20, y: 68, w: 135, h: 48, label: "1. Legacy v1", sub: "charge(cents)" },
                v2: { x: 198, y: 68, w: 155, h: 48, label: "2. Expand + Delegate", sub: "charge() -> charge_money()" },
                v3: { x: 396, y: 68, w: 135, h: 48, label: "3. Contract v2", sub: "charge_money(Money)" },
            };
            return sceneFrames(548, 165, N, [{ a: "v1", b: "v2" }, { a: "v2", b: "v3" }], [
                [{ n: { v1: "n-act" } }, "Phase 0: Existing callers depend on <code>charge(cents)</code> (Hyrum's Law forbids sudden breaking deletes)."],
                [{ n: { v1: "n-idle", v2: "n-act" }, e: { "v1>v2": "e-act" } }, "<b>Expand:</b> add <code>charge_money(Money)</code> and make legacy <code>charge(cents)</code> delegate to it + count deprecations."],
                [{ n: { v2: "n-done" } }, "<b>Migrate:</b> callers switch gradually with zero downtime while logic lives in ONE single place."],
                [{ n: { v1: "n-ghost", v2: "n-done", v3: "n-done" }, e: { "v2>v3": "e-done" } }, "<b>Conclusion.</b> <b>Contract:</b> delete legacy <code>charge()</code> safely only once deprecation counter hits zero."],
            ]);
        },
    };

    /* ---- 74. q-refactor-feature-envy ---- */
    VIZ["q-refactor-feature-envy"] = {
        title: "Refactoring Feature Envy & Shotgun Surgery into ShippingPolicy",
        legend: [["lg-act", "single policy"], ["lg-done", "clean"], ["lg-out", "duplicated rule"]],
        options: [
            { value: "clean", label: "Order + Single ShippingPolicy" },
            { value: "envy", label: "Feature Envy + Duplicated Math" },
        ],
        build(opt = "clean") {
            if (opt === "envy") {
                return [
                    { stage: stackHTML(rowHTML("Checkout", [{ t: "order.customer.address.country == 'US' ? 500 : 2000", c: "is-out" }]), rowHTML("Invoice", [{ t: "order.customer.address.country == 'US' ? 500 : 2000", c: "is-out" }])), note: "Train-wreck Law of Demeter violation + duplicated shipping logic across 2 modules!" },
                    { stage: stackHTML(rowHTML("Rate Change", [{ t: "Add CA=1200 -> Shotgun Surgery!", c: "is-out" }])), note: "Editing one place and forgetting the other makes invoice disagree with checkout!" },
                    { stage: stackHTML(rowHTML("Smells", [{ t: "Feature Envy + Shotgun Surgery", c: "is-out" }])), note: "Two classic Fowler smells working together to create silent billing bugs." },
                    { stage: stackHTML(rowHTML("Verdict", [{ t: "Centralize knowledge into one expert", c: "is-out" }])), note: "<b>Conclusion.</b> Move shared domain rules to one authoritative owner." },
                ];
            }
            return [
                { stage: stackHTML(rowHTML("Order", [{ t: "destination_country() -> 'UK'", c: "is-done" }]), rowHTML("ShippingPolicy", [{ t: "RATES = {US:500, CA:1200, default:2000}", c: "is-act" }])), note: "<code>Order</code> hides nested address layout (Law of Demeter); <code>ShippingPolicy</code> owns all rates." },
                { stage: stackHTML(rowHTML("Checkout", [{ t: "3000 + policy.fee_for(order) = 5000", c: "is-done" }]), rowHTML("Invoice", [{ t: "sub=3000, ship=2000", c: "is-done" }])), note: "Both callers ask the exact same authoritative policy." },
                { stage: stackHTML(rowHTML("Add JP=1800", [{ t: "1 line added to ShippingPolicy.RATES", c: "is-done" }])), note: "Checkout and Invoice stay 100% synchronized automatically." },
                { stage: stackHTML(rowHTML("Outcome", [{ t: "Zero Feature Envy · Zero Shotgun Surgery", c: "is-done" }])), note: "<b>Conclusion.</b> Small, behavior-preserving refactors eliminate duplication cleanly." },
            ];
        },
    };

    /* ---- 75. lld-archetype-router ---- */
    VIZ["lld-archetype-router"] = {
        title: "LLD Problem-Solving Router: 7 Archetypes -> Core Blueprint",
        legend: [["lg-act", "signal"], ["lg-done", "blueprint"]],
        build() {
            return [
                { stage: stackHTML(rowHTML("1. Lifecycle / FSM", [{ t: "Vending, Order, Breaker", c: "is-act" }, { t: "-> State Pattern + Atomic Checks", c: "is-done" }]), rowHTML("2. Resource Pools", [{ t: "Parking, Locker", c: "is-act" }, { t: "-> Typed Heaps + Allocation Strategy", c: "is-done" }])), note: "Archetypes 1–2: explicit transition tables and per-size indexed pools." },
                { stage: stackHTML(rowHTML("3. Booking / Intervals", [{ t: "Movie, Hotel, Car", c: "is-act" }, { t: "-> [start,end) + TTL Hold + Canonical Locks", c: "is-done" }]), rowHTML("4. Spatial Dispatch", [{ t: "Uber, Elevator", c: "is-act" }, { t: "-> Grid / LOOK Heaps + Atomic Claim", c: "is-done" }])), note: "Archetypes 3–4: time/space indexes paired with contention-safe leases." },
                { stage: stackHTML(rowHTML("5. Financial / Ledger", [{ t: "Wallet, Splitwise, ATM", c: "is-act" }, { t: "-> Integer Cents + Double-Entry + Idempotency", c: "is-done" }]), rowHTML("6. Infra Libraries", [{ t: "Cache, RateLimit, Log, Sched", c: "is-act" }, { t: "-> O(1)/O(log N) DS + Striping + Backpressure", c: "is-done" }])), note: "Archetypes 5–6: strict accounting invariants and high-throughput concurrency." },
                { stage: stackHTML(rowHTML("7. Rules / Trees / Undo", [{ t: "Chess, FS, Promo, Editor", c: "is-act" }, { t: "-> Composite + Spec + Two-Stage + Command", c: "is-done" }])), note: "<b>Conclusion.</b> Classify any unseen LLD prompt into 1–2 archetypes first, then assemble the proven invariants and seams." },
            ];
        },
    };

    /* ---- 76. lld-mental-models-gallery ---- */
    VIZ["lld-mental-models-gallery"] = {
        title: "6 Scratchpad Visualisations & Their Core Invariants",
        legend: [["lg-act", "visual lens"], ["lg-done", "invariant to watch"]],
        build() {
            return [
                { stage: stackHTML(rowHTML("1. Secret-Box", [{ t: "Tall deep modules", c: "is-act" }, { t: "Invariant: 1 secret = 1 box", c: "is-done" }]), rowHTML("2. Aggregate Vault", [{ t: "Dashed perimeter + 1 door", c: "is-act" }, { t: "Invariant: 0 direct child mutation", c: "is-done" }])), note: "Draw #1 and #2 to check modularity and DDD consistency boundaries." },
                { stage: stackHTML(rowHTML("3. State Interlock", [{ t: "Circles + guarded arrows", c: "is-act" }, { t: "Invariant: missing arrow = illegal", c: "is-done" }]), rowHTML("4. Contention Timeline", [{ t: "2 lifelines + lock brackets", c: "is-act" }, { t: "Invariant: 0 overlapping locks / cycles", c: "is-done" }])), note: "Draw #3 and #4 to catch lifecycle bugs and race conditions before writing code." },
                { stage: stackHTML(rowHTML("5. Pointer / Index Map", [{ t: "Hash -> DLL / Heap / Grid", c: "is-act" }, { t: "Invariant: primary + index updated together", c: "is-done" }]), rowHTML("6. Dependency Compass", [{ t: "Concentric Hexagonal rings", c: "is-act" }, { t: "Invariant: all imports point inward", c: "is-done" }])), note: "Draw #5 and #6 to verify Big-O latency and clean testability boundaries." },
                { stage: stackHTML(rowHTML("Workflow", [{ t: "Stuck? Sketch the matching visual model for 60 seconds!", c: "is-done" }])), note: "<b>Conclusion.</b> Holding the right visual picture and its single invariant makes complex LLD choices obvious." },
            ];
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
            return [
                { stage: stackHTML(text("Ana", "abc"), text("Ben", "abc")), note: "Both start with <code>abc</code>. Ana will insert X at 1. At the same moment Ben will insert Y at 2." },
                { stage: stackHTML(text("Ana", "aXbc", { 1: "is-active" }), text("Ben", "abYc", { 2: "is-active" })), note: "Each one sees their own change at once. Now the two edits cross on the network." },
                { stage: stackHTML(text("Ana", "aXYbc", { 2: "is-out" }), text("Ben", "aXbYc", { 1: "is-active" })), note: "Applied as sent, Y lands at 2 on Ana's screen, which is before the <code>b</code>. The screens now differ." },
                { stage: stackHTML(rowHTML("Ben's edit", [{ t: "insert Y at 2" }, { t: "X is before it: +1", c: "is-act" }, { t: "insert Y at 3", c: "is-done" }])), note: "So Ana's side transforms the edit first. Her X sits before position 2, and it pushed everything one place to the right." },
                { stage: stackHTML(text("Ana", "aXbYc", { 1: "is-done", 3: "is-done" }), text("Ben", "aXbYc", { 1: "is-done", 3: "is-done" })), note: "<b>Conclusion.</b> After the transform both screens show <code>aXbYc</code>. Ben's side needed no shift, because Y comes after X." },
            ];
        },
    };

    /* ---- 82. q-spreadsheet-recalc ---- */
    VIZ["q-spreadsheet-recalc"] = {
        title: "Spreadsheet Cells Form a Graph",
        legend: [["lg-act", "changed"], ["lg-done", "up to date"], ["lg-out", "refused"]],
        build() {
            const N = {
                a: { x: 20, y: 70, w: 110, h: 44, label: "A1" },
                b: { x: 200, y: 20, w: 130, h: 44, label: "B1 = A1+10" },
                c: { x: 400, y: 70, w: 130, h: 44, label: "C1 = A1+B1" },
            };
            const E = [{ a: "a", b: "b" }, { a: "b", b: "c" }, { a: "a", b: "c" }];
            const back = [...E, { a: "c", b: "a", off: -16, dash: true, state: "e-act" }];
            const f = (edges, st, note) => ({ stage: scene(550, 150, N, edges, st), note });
            return [
                f(E, { n: { a: "n-done", b: "n-done", c: "n-done" }, sub: { a: "2", b: "12", c: "14" } }, "An arrow means \"is used by\". C1 needs both A1 and B1."),
                f(E, { n: { a: "n-act" }, sub: { a: "5", b: "12 (old)", c: "14 (old)" } }, "A1 changes from 2 to 5. Everything that the arrows reach from A1 is now out of date."),
                f(E, { n: { a: "n-done", b: "n-act" }, e: { "a>b": "e-act" }, sub: { a: "5", b: "15", c: "14 (old)" } }, "B1 must be calculated before C1, because C1 uses it."),
                f(E, { n: { a: "n-done", b: "n-done", c: "n-act" }, e: { "b>c": "e-act", "a>c": "e-act" }, sub: { a: "5", b: "15", c: "20" } }, "Now C1: 5 + 15 = 20."),
                f(back, { n: { a: "n-out", c: "n-out" }, sub: { a: "= C1+1 ?", b: "15", c: "20" } }, "<b>Conclusion.</b> A1 = C1+1 would close a circle: A1 needs C1, and C1 needs A1. The search finds this before saving, so the sheet stays as it was."),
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
        legend: [["lg-act", "being placed"], ["lg-done", "placed"]],
        build() {
            const ticks = [9, 10, 11, 12, 13].map((h) => ({ at: (h - 9) / 4, label: `${h}:00` }));
            const slot = (s, e, label, state) => ({ at: (s - 9) / 4, width: (e - s) / 4, label, state });
            const f = (r1, r2, now, note) => ({ stage: timelineHTML(540, [{ label: "Room 1", marks: r1 }, { label: "Room 2", marks: r2 }], ticks, (now - 9) / 4), note });
            const A = slot(9, 10, "standup", "n-done");
            const B = slot(9, 12, "design", "n-done");
            const C = slot(10, 11, "1:1", "n-done");
            return [
                f([slot(9, 10, "standup", "n-act")], [], 9, "Go through the meetings by start time. The stand-up opens room 1."),
                f([A], [slot(9, 12, "design", "n-act")], 9, "Design also starts at 9. Room 1 is busy until 10, so open room 2."),
                f([A, slot(10, 11, "1:1", "n-act")], [B], 10, "The 1:1 starts at 10. The earliest end is 10 (room 1), and <code>[9,10)</code> does not touch <code>[10,11)</code>. Reuse room 1."),
                f([A, C, slot(11, 13, "review", "n-act")], [B], 11, "The review starts at 11. Room 1 is free again at 11, so reuse it."),
                f([A, C, slot(11, 13, "review", "n-done")], [B], 13, "<b>Conclusion.</b> Two rooms are enough. The heap only ever has to answer one question: which room is free first?"),
            ];
        },
    };
});
