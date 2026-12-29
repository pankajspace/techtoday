/* ==========================================================================
   TechToday - Design Patterns Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before design-patterns-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { main, VIZ, svgHTML, clone, boxHTML, capHTML, pathHTML, dataGridHTML, arrowHTML,
        codeHTML, panesHTML, edgeId, headlineHTML, scene, rowHTML, stackHTML } = api;

/* ---- 1. Coupling: how far one change spreads ---- */

VIZ["change-ripple"] = {
    title: "One business decision: how many files change?",
    legend: [["lg-out", "must be edited"], ["lg-act", "the one edit"], ["lg-done", "new or unchanged"], ["lg-idle", "untouched"]],
    options: [
        { value: "concrete", label: "Callers wired to the vendor" },
        { value: "interface", label: "Callers behind an interface" },
    ],
    build(option = "concrete") {
        const W = 860;
        const H = 380;
        const callers = ["OrderService", "RefundService", "InvoiceJob", "Renewals"];
        const nodes = {};
        callers.forEach((c, i) => (nodes[c] = { x: 30, y: 30 + i * 86, w: 190, h: 48, label: c }));
        const frames = [];
        const touched = (text) => [[845, 22, `files touched: ${text}`, "end"]];
        const each = (value) => Object.fromEntries(callers.map((c) => [c, value]));

        if (option === "interface") {
            nodes.Gateway = { x: 335, y: 150, w: 200, h: 58, label: "PaymentGateway", iface: true };
            nodes.Stripe = { x: 640, y: 60, w: 190, h: 48, label: "StripeGateway" };
            nodes.Fake = { x: 640, y: 155, w: 190, h: 48, label: "FakeGateway" };
            nodes.Adyen = { x: 640, y: 250, w: 190, h: 48, label: "AdyenGateway" };
            nodes.Root = { x: 335, y: 290, w: 200, h: 48, label: "main()", sub: "composition root" };
            const edges = [
                ...callers.map((c) => ({ a: c, b: "Gateway" })),
                { a: "Stripe", b: "Gateway", id: "impl-s", dash: true, label: "implements", lpos: [632, 104, "end"] },
                { a: "Fake", b: "Gateway", id: "impl-f", dash: true, label: "implements" },
                { a: "Adyen", b: "Gateway", id: "impl-a", dash: true, label: "implements", lpos: [632, 262, "end"] },
                { a: "Root", b: "Adyen", id: "wire", label: "now builds" },
            ];
            const calls = Object.fromEntries(callers.map((c) => [`${c}>Gateway`, "e-act"]));
            const push = (st, files, note) =>
                frames.push({ stage: scene(W, H, nodes, edges, { ...st, n: { Fake: "hide", ...st.n }, e: { wire: "hide", ...st.e }, caps: touched(files) }), note });

            push({ n: { Adyen: "hide" } }, "0",
                "Four callers depend on <code>PaymentGateway</code>, an interface with one method, <code>charge()</code>. Only <code>StripeGateway</code> knows Stripe exists.");
            push({ n: { Adyen: "hide" }, e: { ...calls }, sub: { ...each("knows only charge()"), Stripe: "knows the SDK, IDs, errors" } }, "0",
                "Look at what each caller knows: one method name, <code>charge()</code>. Stripe's method names, ID formats and error types all stay inside <code>StripeGateway</code>.");
            push({ n: { Adyen: "hide", Stripe: "n-out" }, sub: { Stripe: "being retired" } }, "0",
                "The business decision: move from Stripe to Adyen. Exactly one class in the codebase knows the word <em>Stripe</em>.");
            push({ n: { Stripe: "n-out", Adyen: "n-done" }, e: { "impl-a": "e-done" }, sub: { Stripe: "being retired", Adyen: "new file" } }, "1",
                "Write one new class, <code>AdyenGateway</code>, that implements <code>charge()</code> using Adyen's SDK.");
            push({ n: { Stripe: "n-out", Adyen: "n-done", Root: "n-act" }, e: { "impl-a": "e-done", wire: "e-act" }, sub: { Stripe: "being retired", Adyen: "new file", Root: "one line edited" } }, "2",
                "Edit one line in the composition root, so it builds <code>AdyenGateway</code> instead of <code>StripeGateway</code>.");
            push({ n: { OrderService: "n-act", Stripe: "n-ghost", Adyen: "n-act" }, e: { "OrderService>Gateway": "e-act", "impl-a": "e-act", "impl-s": "hide" }, sub: { OrderService: "charge(4250, \"USD\")", Adyen: "charge() runs here" } }, "2",
                "Run a checkout. <code>OrderService</code> calls <code>gateway.charge(4250, \"USD\")</code> exactly as before. The object behind the interface is now an <code>AdyenGateway</code>, so the call lands there.");
            push({ n: { ...each("n-done"), Stripe: "n-ghost", Adyen: "n-done", Root: "n-act" }, e: { "impl-a": "e-done", "impl-s": "hide" }, sub: { ...each("unchanged"), Adyen: "new file", Root: "one line edited" } }, "2",
                "The four callers never notice. Not one line in them was edited, because nothing they depend on has changed.");
            push({ n: { ...each("n-done"), Stripe: "n-ghost", Fake: "n-done", Adyen: "n-done", Root: "n-act" }, e: { "impl-a": "e-done", "impl-f": "e-done", "impl-s": "hide" }, sub: { Fake: "used by the callers' tests", Adyen: "new file", Root: "one line edited" } }, "2",
                "Their tests don't change either. They never talked to Stripe: they pass in a small <code>FakeGateway</code>, a third class with the same <code>charge()</code>.");
            push({ n: { ...each("n-done"), Stripe: "hide", Fake: "n-idle", Adyen: "n-done", Root: "n-act" }, e: { "impl-a": "e-done" }, sub: { Fake: "tests", Adyen: "new file", Root: "one line edited" } }, "2",
                "<b>Conclusion.</b> One new file and one edited line. The interface acted as a <b>firewall for change</b>: the vendor decision stopped at the boundary instead of spreading through every caller.");
            return frames;
        }

        nodes.Stripe = { x: 600, y: 150, w: 230, h: 56, label: "StripeClient", sub: "vendor SDK" };
        const edges = callers.map((c) => ({ a: c, b: "Stripe" }));
        const allEdges = Object.fromEntries(callers.map((c) => [`${c}>Stripe`, "e-act"]));
        const knows = ["charges.create()", "Stripe refund IDs", "stripe.CardError", "Stripe retry rules"];
        const why = [
            "builds the client in its constructor and calls <code>charges.create()</code>",
            "parses Stripe's refund IDs, which look nothing like Adyen's",
            "catches <code>stripe.CardError</code> by name",
            "has its own copy of the retry logic around Stripe calls",
        ];
        const ns = {};
        const es = {};
        const subs = { Stripe: "vendor SDK" };
        frames.push({
            stage: scene(W, H, nodes, edges, { caps: touched("0") }),
            note: "Four classes each create a <code>StripeClient</code> and call it directly, using Stripe's method names, IDs and error types.",
        });
        frames.push({
            stage: scene(W, H, nodes, edges, { e: { ...allEdges }, sub: { ...subs, ...Object.fromEntries(callers.map((c, i) => [c, `knows ${knows[i]}`])) }, caps: touched("0") }),
            note: "Look at what each caller knows about the vendor: a method name, an ID format, an error class, a retry rule. Four different Stripe details, spread over four files.",
        });
        ns.Stripe = "n-out";
        subs.Stripe = "now Adyen: new API";
        frames.push({
            stage: scene(W, H, nodes, edges, { n: { ...ns }, sub: { ...subs }, label: { Stripe: "AdyenClient" }, caps: touched("0") }),
            note: "The business decision: move to Adyen. Its SDK has different method names, different arguments and different errors.",
        });
        callers.forEach((c, i) => {
            ns[c] = "n-out";
            es[`${c}>Stripe`] = "e-act";
            subs[c] = "must be edited";
            frames.push({
                stage: scene(W, H, nodes, edges, { n: { ...ns }, e: { ...es }, sub: { ...subs }, label: { Stripe: "AdyenClient" }, caps: touched(String(i + 1)) }),
                note: `<code>${c}</code> has to change: it ${why[i]}.`,
            });
            es[`${c}>Stripe`] = "e-idle";
        });
        frames.push({
            stage: scene(W, H, nodes, edges, { n: { ...ns }, e: { ...allEdges }, sub: { ...subs, ...each("and its tests") }, label: { Stripe: "AdyenClient" }, caps: touched("4 + their tests") }),
            note: "Their tests break too. Each one stubs <code>StripeClient</code> by name, so every stub has to be rewritten for Adyen's API before the suite is green again.",
        });
        frames.push({
            stage: scene(W, H, nodes, edges, { n: { ...ns }, sub: { ...subs }, label: { Stripe: "AdyenClient" }, caps: touched("4 + their tests") }),
            note: "<b>Conclusion.</b> One decision forced edits to four classes and all their tests, and each edit is a chance for a bug. The vendor's details had <b>leaked into every caller</b>. That spread is what coupling means, and what patterns exist to stop.",
        });
        return frames;
    },
};

/* ---- 2. Composition over inheritance ---- */

VIZ["class-explosion"] = {
    title: "Two axes of change: multiply or add?",
    legend: [["lg-act", "just added"], ["lg-cmp", "same code needed"], ["lg-out", "edited for one fix"], ["lg-done", "chosen"], ["lg-idle", "existing"]],
    options: [
        { value: "inheritance", label: "A subclass per combination" },
        { value: "composition", label: "One collaborator per axis" },
    ],
    build(option = "inheritance") {
        const frames = [];
        const count = (n, c, how) => rowHTML("classes", [{ t: String(n), c }, how]);

        if (option === "composition") {
            const pane = (title, items, marks = {}) => ({
                title,
                items: items.map((t) => ({ text: t, cls: marks[t] || "" })),
                empty: "none yet",
            });
            const fresh = (list) => Object.fromEntries(list.map((t) => [t, "is-act"]));
            const F = ["PdfFormatter", "CsvFormatter"];
            const D = [];
            const held = (...names) => names.map((t) => ({ text: t, cls: "is-done" }));
            const push = (n, how, fm, dm, note, report = ["any formatter", "any delivery"], call = "") =>
                frames.push({
                    stage: stackHTML(
                        count(n, "is-done", how),
                        panesHTML([pane("Formatters", F, fm), pane("Deliveries", D, dm), { title: "A Report holds", items: report }]),
                        call ? rowHTML("send(rows)", [call]) : ""
                    ),
                    note,
                });
            push(2, "2 formatters", fresh(F), {},
                "Same requirements, different shape. Format is one small interface, <code>Formatter</code>, with one class per format.", ["any formatter"]);
            D.push("EmailDelivery", "S3Delivery");
            push(4, "2 + 2", {}, fresh(D),
                "Delivery becomes a second interface. Two new classes, and no formatter is touched.");
            push(4, "2 + 2", { PdfFormatter: "is-done" }, { EmailDelivery: "is-done" },
                "<code>Report</code> formats nothing and sends nothing itself. <code>send(rows)</code> passes the rows to its formatter, then passes the result to its delivery. That forwarding is <b>delegation</b>.",
                held("PdfFormatter", "EmailDelivery"), "delivery.send(formatter.render(rows))");
            F.push("ExcelFormatter");
            push(5, "3 + 2", { ExcelFormatter: "is-act" }, {},
                "Excel arrives: <b>one</b> new class. The inheritance version needed two here, one per delivery.");
            D.push("SlackDelivery");
            push(6, "3 + 3", {}, { SlackDelivery: "is-act" },
                "Slack arrives: <b>one</b> new class, where inheritance needed three. 3 + 3 = 6, versus 3 &times; 3 = 9.");
            push(6, "3 + 3", { ExcelFormatter: "is-done" }, { SlackDelivery: "is-done" },
                "The combination is picked when the object is built, for example from a user's settings: <code>Report(ExcelFormatter(), SlackDelivery(channel))</code>.",
                held("ExcelFormatter", "SlackDelivery"));
            push(6, "3 + 3", { ExcelFormatter: "is-done" }, { EmailDelivery: "is-done" },
                "The customer switches to email. Same <code>Report</code> class, same formatter, a different delivery passed in: <code>Report(ExcelFormatter(), EmailDelivery(address))</code>. No new class is needed for the pair.",
                held("ExcelFormatter", "EmailDelivery"));
            push(6, "3 + 3", {}, { S3Delivery: "is-out" },
                "A bug in the S3 upload? It lives in <code>S3Delivery</code>, once. Fix it there and every report that uploads to S3 is fixed.");
            push(6, "3 + 3", {}, {},
                "<b>Conclusion.</b> Composition turns <b>M &times; N</b> into <b>M + N</b>, and lets you choose the combination at runtime. Each axis can grow without touching the other.");
            return frames;
        }

        const grid = (formats, deliveries, cellMarks = {}) => {
            const rows = [["", ...(deliveries.length ? deliveries : ["\u2014"])]];
            formats.forEach((f) => rows.push([f, ...(deliveries.length ? deliveries.map((d) => `${f}${d}Report`) : [`${f}Report`])]));
            const marks = {};
            rows[0].forEach((_, c) => (marks[`0,${c}`] = "is-head"));
            rows.forEach((_, r) => (marks[`${r},0`] = "is-head"));
            return dataGridHTML(rows, { ...marks, ...cellMarks });
        };
        const mark = (keys, cls) => Object.fromEntries(keys.map((k) => [k, cls]));
        const all = [["Pdf", "Csv", "Excel"], ["Email", "S3", "Slack"]];
        const push = (n, c, how, g, note) => frames.push({ stage: stackHTML(count(n, c, how), g), note });
        push(2, "is-done", "2 formats", grid(["Pdf", "Csv"], []),
            "One axis of variation, format, and two subclasses of <code>Report</code>. Inheritance is perfectly fine here.");
        push(4, "is-act", "2 formats \u00d7 2 deliveries", grid(["Pdf", "Csv"], ["Email", "S3"], mark(["1,1", "1,2", "2,1", "2,2"], "is-act")),
            "Product adds a <b>second, independent axis</b>: delivery by email or S3. A subclass hierarchy needs one class per <em>combination</em>.");
        push(6, "is-act", "3 formats \u00d7 2 deliveries", grid(["Pdf", "Csv", "Excel"], ["Email", "S3"], mark(["3,1", "3,2"], "is-act")),
            "Excel arrives. That's not one new class, it's one per delivery method: <b>two</b>.");
        push(9, "is-act", "3 formats \u00d7 3 deliveries", grid(...all, mark(["1,3", "2,3", "3,3"], "is-act")),
            "Slack arrives: one per format, so <b>three</b> more. Nine classes, and the next value on either axis adds three more.");
        push(9, "is-act", "3 formats \u00d7 3 deliveries", grid(...all, mark(["1,1", "1,2", "1,3"], "is-cmp")),
            "Where does shared code live? The three classes in the <code>Pdf</code> row need the same PDF rendering code. A parent class, <code>PdfReport</code>, can hold it. One axis fits the hierarchy.");
        push(9, "is-act", "3 formats \u00d7 3 deliveries", grid(...all, mark(["1,2", "2,2", "3,2"], "is-cmp")),
            "The S3 upload code is needed down a <em>column</em>. Those three classes already have three different format parents, so the upload code gets copied into each one.");
        push(9, "is-act", "3 formats \u00d7 3 deliveries", grid(...all, mark(["1,2", "2,2", "3,2"], "is-out")),
            "A bug in the S3 upload code. One fix becomes <b>three edits</b>, one per format, and forgetting one leaves the bug alive in that class.");
        push(9, "is-act", "3 formats \u00d7 3 deliveries", grid(...all, mark(["1,1"], "is-done")),
            "A customer switches from email to Slack. Their object is a <code>PdfEmailReport</code> and stays one, because the delivery was chosen by picking the class. You must build a new object of a different class, <code>PdfSlackReport</code>.");
        push(9, "is-act", "3 formats \u00d7 3 deliveries", grid(...all),
            "<b>Conclusion.</b> Inheritance <b>multiplies</b> independent axes: M formats &times; N deliveries = M &times; N classes, and the combination is fixed when the object is created. Switch to the other variant to see composition add them instead.");
        return frames;
    },
};

/* ---- 9. Strategy ---- */

VIZ["strategy-swap"] = {
    title: "Same Checkout, three interchangeable shipping rules",
    legend: [["lg-act", "running"], ["lg-done", "result"], ["lg-cmp", "held strategy"], ["lg-idle", "available"]],
    build() {
        const W = 860;
        const H = 380;
        const nodes = {
            Cart: { x: 20, y: 150, w: 170, h: 56, label: "Cart" },
            Checkout: { x: 255, y: 150, w: 170, h: 56, label: "Checkout" },
            Flat: { x: 560, y: 40, w: 270, h: 50, label: "FlatRate(\u00a34.95)" },
            Weight: { x: 560, y: 155, w: 270, h: 50, label: "ByWeight(\u00a31.20/kg)" },
            Free: { x: 560, y: 270, w: 270, h: 50, label: "FreeOver(\u00a350, otherwise)" },
        };
        const edges = [
            { a: "Cart", b: "Checkout", id: "call", label: "total(cart)" },
            { a: "Checkout", b: "Flat", id: "hold-flat" },
            { a: "Checkout", b: "Weight", id: "hold-weight" },
            { a: "Checkout", b: "Free", id: "hold-free" },
            { a: "Free", b: "Weight", id: "inner", dash: true, label: "otherwise" },
        ];
        const hidden = { "hold-flat": "hide", "hold-weight": "hide", "hold-free": "hide", inner: "hide", call: "hide" };
        const frames = [];
        const push = (e, n, sub, caps, note) =>
            frames.push({ stage: scene(W, H, nodes, edges, { e: { ...hidden, ...e }, n, sub, caps }), note });
        const small = { Cart: "\u00a342.00 \u00b7 4 kg" };
        const big = { Cart: "\u00a360.00 \u00b7 4 kg" };

        push({ "hold-flat": "e-done" }, { Flat: "n-cmp" }, small, [],
            "<code>Checkout</code> holds a <code>ShippingRule</code>. It was given <code>FlatRate</code> in its constructor and knows nothing else about it.");
        push({ "hold-flat": "e-done", call: "e-act" }, { Flat: "n-cmp", Cart: "n-act", Checkout: "n-act" }, small, [],
            "A cart arrives: <code>total(cart)</code>. Checkout's only job is <code>subtotal + shipping.cost(cart)</code>.");
        push({ "hold-flat": "e-act" }, { Flat: "n-act", Checkout: "n-act" }, small, [],
            "It calls <code>cost(cart)</code> on whatever rule it holds. <code>FlatRate</code> ignores the cart and returns <code>\u00a34.95</code>.");
        push({ "hold-flat": "e-done" }, { Flat: "n-cmp", Checkout: "n-done" }, small, [[W / 2, 360, "total = \u00a342.00 + \u00a34.95 = \u00a346.95"]],
            "Total: <code>\u00a346.95</code>.");
        push({ "hold-weight": "e-done" }, { Weight: "n-cmp" }, small, [],
            "Marketing switches to weight-based pricing. <b>Swap the strategy</b>: <code>Checkout(ByWeight(...))</code>. Not one character of <code>Checkout</code> changed.");
        push({ "hold-weight": "e-act", call: "e-act" }, { Weight: "n-act", Checkout: "n-act", Cart: "n-act" }, small, [],
            "Same call, different object: <code>max(\u00a33.00, 4 kg &times; \u00a31.20)</code> = <code>\u00a34.80</code>.");
        push({ "hold-weight": "e-done" }, { Weight: "n-cmp", Checkout: "n-done" }, small, [[W / 2, 360, "total = \u00a342.00 + \u00a34.80 = \u00a346.80"]],
            "Total: <code>\u00a346.80</code>.");
        push({ "hold-free": "e-done", inner: "e-idle" }, { Free: "n-cmp" }, small, [],
            "Summer promotion: free shipping over \u00a350. <code>FreeOver</code> <b>wraps another strategy</b>, <code>ByWeight</code>, for when the threshold isn't met.");
        push({ "hold-free": "e-act", call: "e-act", inner: "e-idle" }, { Free: "n-act", Checkout: "n-act", Cart: "n-act" }, small, [],
            "The cart is \u00a342, under the threshold, so <code>FreeOver</code> can't make it free...");
        push({ "hold-free": "e-done", inner: "e-act" }, { Free: "n-cmp", Weight: "n-act" }, small, [[W / 2, 360, "total = \u00a342.00 + \u00a34.80 = \u00a346.80"]],
            "...and delegates to its <code>otherwise</code> rule. One strategy composed from another, and no copy-pasted <code>if</code> logic.");
        push({ "hold-free": "e-act", call: "e-act", inner: "e-idle" }, { Free: "n-done", Checkout: "n-done", Cart: "n-act" }, big, [[W / 2, 360, "total = \u00a360.00 + \u00a30.00 = \u00a360.00"]],
            "A \u00a360 cart clears the threshold: <code>cost()</code> returns <code>0</code> without consulting the inner rule.");
        push({ "hold-free": "e-done", inner: "e-idle" }, { Free: "n-cmp" }, big, [],
            "<b>Conclusion.</b> The context asked the same question every time and got different answers because it held different objects. New rules are <b>new classes, not new branches</b>, and the caller never needs an <code>if</code>.");
        return frames;
    },
};

/* ---- 6. Factory with a registry ---- */

VIZ["factory-registry"] = {
    title: "A registry factory: names in, objects out",
    legend: [["lg-act", "running"], ["lg-cmp", "looked up"], ["lg-done", "created / registered"], ["lg-out", "error"]],
    build() {
        const W = 860;
        const H = 380;
        const nodes = {
            Handle: { x: 20, y: 150, w: 180, h: 54, label: "handle(job)" },
            Factory: { x: 290, y: 150, w: 190, h: 54, label: "make_sender()" },
            email: { x: 580, y: 46, w: 260, h: 40, label: "\"email\" \u2192 EmailSender" },
            push: { x: 580, y: 96, w: 260, h: 40, label: "\"push\" \u2192 PushSender" },
            sms: { x: 580, y: 146, w: 260, h: 40, label: "\"sms\" \u2192 SmsSender" },
            slack: { x: 580, y: 196, w: 260, h: 40, label: "\"slack\" \u2192 SlackSender" },
            Product: { x: 290, y: 290, w: 190, h: 50, label: "SmsSender(settings)" },
        };
        const edges = [
            { a: "Handle", b: "Factory", id: "ask", label: "make_sender(\"sms\")" },
            { a: "Factory", b: "sms", id: "look" },
            { a: "Factory", b: "Product", id: "make", label: "construct" },
            { a: "Handle", b: "Product", id: "use", label: ".send()" },
        ];
        const all = { ask: "hide", look: "hide", make: "hide", use: "hide" };
        const reg = (...on) => {
            const n = {};
            ["email", "push", "sms", "slack"].forEach((k) => (n[k] = on.includes(k) ? "n-idle" : "hide"));
            return n;
        };
        const job = (t) => [[110, 132, t]];
        const frames = [];
        const push = (n, e, caps, note, extra = {}) =>
            frames.push({ stage: scene(W, H, nodes, edges, { n: { Product: "hide", ...n }, e: { ...all, ...e }, caps: [[710, 28, "registry"], ...caps], ...extra }), note });

        push(reg(), {}, [], "When the program starts, the registry is an empty dictionary. The factory names no concrete classes at all.");
        push({ ...reg("email"), email: "n-done" }, {}, [], "Importing <code>email.py</code> runs <code>@register(\"email\")</code>: <code>EmailSender</code> adds itself, next to its own definition.");
        push({ ...reg("email", "push"), push: "n-done" }, {}, [], "<code>push.py</code> registers <code>PushSender</code>.");
        push({ ...reg("email", "push", "sms"), sms: "n-done" }, {}, [], "<code>sms.py</code> registers <code>SmsSender</code>. Three entries, and no file lists them all in an <code>if</code> chain.");
        push({ ...reg("email", "push", "sms"), Handle: "n-act" }, {}, job("{\"channel\": \"sms\"}"), "A job arrives from the queue with <code>channel: \"sms\"</code>.");
        push({ ...reg("email", "push", "sms"), Handle: "n-act", Factory: "n-act" }, { ask: "e-act" }, job("{\"channel\": \"sms\"}"), "The consumer asks the factory for <em>a sender</em>, by name.");
        push({ ...reg("email", "push", "sms"), Factory: "n-act", sms: "n-cmp" }, { ask: "e-done", look: "e-act" }, job("{\"channel\": \"sms\"}"), "The factory does a dictionary lookup, not an <code>if/elif</code>. The cost is the same whether there are three channels or thirty.");
        push({ ...reg("email", "push", "sms"), Factory: "n-act", sms: "n-cmp", Product: "n-done" }, { ask: "e-done", look: "e-done", make: "e-act" }, job("{\"channel\": \"sms\"}"),
            "It calls the registered constructor with the settings. Reading secrets and choosing timeouts happens here, not in business code.");
        push({ ...reg("email", "push", "sms"), Handle: "n-act", Product: "n-done" }, { use: "e-act" }, job("{\"channel\": \"sms\"}"),
            "The consumer calls <code>.send()</code> on whatever came back. It never wrote the word <code>SmsSender</code>.");
        push({ ...reg("email", "push", "sms", "slack"), slack: "n-done" }, {}, [], "Product wants Slack. Add <b>one new file</b>, <code>slack.py</code>, whose decorator registers it. No existing file was edited.");
        push({ ...reg("email", "push", "sms", "slack"), Handle: "n-act", Factory: "n-out" }, { ask: "e-act" }, job("{\"channel\": \"slak\"}"),
            "A typo in config: <code>\"slak\"</code>. The factory fails loudly: <code>unknown channel 'slak'; known: email, push, slack, sms</code>. Run this check at startup, not on the first message.",
            { elabel: { ask: "make_sender(\"slak\")" } });
        push(reg("email", "push", "sms", "slack"), {}, [],
            "<b>Conclusion.</b> Exactly <b>one place maps names to classes</b>, and it grows by registration rather than by editing. Callers depend on <code>Sender</code>, and creation stays out of business logic.");
        return frames;
    },
};

/* ---- 4. Builder ---- */

VIZ["builder-steps"] = {
    title: "Assembling a request step by step, validating once",
    legend: [["lg-act", "this step"], ["lg-done", "valid / built"], ["lg-out", "rejected"], ["lg-cmp", "checking"]],
    build() {
        const good = [
            "request = (",
            "    RequestBuilder()",
            "    .method(\"post\")",
            "    .url(\"https://api.example.com/orders\")",
            "    .header(\"Authorization\", \"Bearer <token>\")",
            "    .json({\"sku\": \"A-17\", \"qty\": 2})",
            "    .timeout(5)",
            "    .build()",
            ")",
        ];
        const fields = { method: "GET", url: "\u2014", headers: "{}", body: "\u2014", timeout: "10s" };
        const order = ["method", "url", "headers", "body", "timeout"];
        const builderPane = (act = []) => ({
            title: "RequestBuilder (mutable)",
            items: order.map((k) => ({ text: `${k}: ${fields[k]}`, cls: act.includes(k) ? "is-act" : "" })),
        });
        const frames = [];
        const push = (code, marks, panes, note) => frames.push({ stage: stackHTML(codeHTML(code, marks), panesHTML(panes)), note });
        const empty = { title: "Request (frozen)", items: [], empty: "not built yet" };

        push(good, {}, [builderPane(), empty], "A builder starts with sensible defaults. Nothing is validated yet, because the object isn't finished.");
        const steps = [
            [2, ["method"], () => (fields.method = "POST"), "<code>.method(\"post\")</code> normalises to <code>POST</code> and returns the builder, so the next call can chain."],
            [3, ["url"], () => (fields.url = "https://api\u2026/orders"), "<code>.url(...)</code>. Each step does one small, readable thing."],
            [4, ["headers"], () => (fields.headers = "{authorization}"), "<code>.header(...)</code> stores names in lower case, so lookups later are case-insensitive."],
            [5, ["body", "headers"], () => { fields.body = "{\"sku\": \"A-17\", \u2026}"; fields.headers = "{authorization, content-type}"; }, "<code>.json(...)</code> sets the body <em>and</em> the content type: one step, two fields kept consistent."],
            [6, ["timeout"], () => (fields.timeout = "5s"), "<code>.timeout(5)</code>. The builder is still mutable and still unchecked."],
        ];
        steps.forEach(([line, act, apply, note]) => {
            apply();
            const marks = {};
            for (let i = 1; i < line; i++) marks[i] = "is-done";
            marks[line] = "is-act";
            push(good, marks, [builderPane(act), empty], note);
        });
        const checks = (states) => ({
            title: "build() checks",
            items: ["url is present", "POST may carry a body", "timeout > 0"].map((t, i) => ({ text: t, cls: states[i] })),
        });
        const allDone = { 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-done", 6: "is-done", 7: "is-act" };
        push(good, allDone, [builderPane(), checks(["is-cmp", "is-cmp", "is-cmp"])],
            "<code>build()</code> is the only place that sees <b>every field at once</b>, so rules that span fields live here.");
        push(good, { ...allDone, 7: "is-done" }, [checks(["is-done", "is-done", "is-done"]), {
            title: "Request (frozen)",
            items: [`POST ${fields.url}`, "2 headers (read-only)", "body: 32 bytes", "timeout: 5s"].map((t) => ({ text: t, cls: "is-done" })),
        }], "All rules pass, and <code>build()</code> returns a <b>separate, frozen</b> <code>Request</code>. Changing the builder later can't change it.");

        const bad = [
            "request = (",
            "    RequestBuilder()",
            "    .url(\"https://api.example.com/orders\")",
            "    .json({\"sku\": \"A-17\", \"qty\": 2})",
            "    .method(\"get\")",
            "    .build()",
            ")",
        ];
        fields.method = "GET";
        fields.timeout = "10s";
        fields.headers = "{content-type}";
        push(bad, { 2: "is-done", 3: "is-done", 4: "is-act" }, [builderPane(["method"]), empty],
            "Another caller sets the body <em>first</em> and the method <em>last</em>. Neither <code>.json()</code> nor <code>.method()</code> can object, because each sees only its own field.");
        push(bad, { 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-out" }, [checks(["is-done", "is-out", "is-done"]), { title: "Request (frozen)", items: [], empty: "nothing built" }],
            "<code>build()</code> catches it: <code>GET requests cannot have a body</code>. No half-valid request ever escapes.");
        push(good, {}, [builderPane(), empty],
            "<b>Conclusion.</b> Steps make construction <b>readable</b>; <code>build()</code> makes it <b>safe</b>, because it validates the whole object exactly once and returns something immutable.");
        return frames;
    },
};

/* ---- 3. Singleton versus dependency injection ---- */

VIZ["singleton-vs-di"] = {
    title: "One shared instance: looked up, or passed in?",
    legend: [["lg-act", "running"], ["lg-cmp", "state changed"], ["lg-done", "passes / created"], ["lg-out", "fails"]],
    options: [
        { value: "singleton", label: "Global singleton" },
        { value: "injected", label: "Injected from a composition root" },
    ],
    build(option = "singleton") {
        const W = 860;
        const H = 360;
        const frames = [];

        if (option === "injected") {
            const nodes = {
                Root: { x: 20, y: 150, w: 180, h: 54, label: "main()", sub: "composition root" },
                Db: { x: 300, y: 150, w: 200, h: 54, label: "Database" },
                Rep: { x: 610, y: 60, w: 230, h: 50, label: "ReportService(db)" },
                Inv: { x: 610, y: 240, w: 230, h: 50, label: "InvoiceService(db)" },
                TestA: { x: 20, y: 50, w: 180, h: 50, label: "test_a" },
                FakeA: { x: 300, y: 50, w: 200, h: 50, label: "FakeDb" },
                RepA: { x: 610, y: 50, w: 230, h: 50, label: "ReportService(fake)" },
                TestB: { x: 20, y: 240, w: 180, h: 50, label: "test_b" },
                FakeB: { x: 300, y: 240, w: 200, h: 50, label: "FakeDb" },
                RepB: { x: 610, y: 240, w: 230, h: 50, label: "ReportService(fake)" },
            };
            const edges = [
                { a: "Root", b: "Db", label: "creates once" },
                { a: "Db", b: "Rep", label: "passed in", lpos: [556, 112, "end"] },
                { a: "Db", b: "Inv", label: "passed in", lpos: [556, 248, "end"] },
                { a: "TestA", b: "FakeA", label: "builds" },
                { a: "FakeA", b: "RepA", label: "passed in" },
                { a: "TestB", b: "FakeB", label: "builds" },
                { a: "FakeB", b: "RepB", label: "passed in" },
            ];
            const prod = { TestA: "hide", FakeA: "hide", RepA: "hide", TestB: "hide", FakeB: "hide", RepB: "hide" };
            const test = { Root: "hide", Db: "hide", Rep: "hide", Inv: "hide" };
            const push = (n, e, note, sub = {}) => frames.push({ stage: scene(W, H, nodes, edges, { n, e, sub }), note });
            push({ ...prod, Root: "n-act", Db: "hide", Rep: "hide", Inv: "hide" }, {},
                "<code>main()</code> is the <b>composition root</b>: the one place that decides which concrete objects exist.");
            push({ ...prod, Root: "n-act", Db: "n-done", Rep: "hide", Inv: "hide" }, { "Root>Db": "e-act" },
                "It creates the <code>Database</code> exactly once. The useful part of Singleton, <em>one instance</em>, survives.");
            push({ ...prod, Db: "n-done", Rep: "n-act", Inv: "hide" }, { "Db>Rep": "e-act" },
                "It passes the database into <code>ReportService</code>'s constructor. Nothing calls <code>get_instance()</code>.");
            push({ ...prod, Db: "n-done", Rep: "n-done", Inv: "n-act" }, { "Db>Inv": "e-act" },
                "And into <code>InvoiceService</code>. Every dependency now appears in a signature, so you can see it in a code review.");
            push({ ...test, TestA: "n-act", FakeA: "n-done", RepA: "n-act", TestB: "hide", FakeB: "hide", RepB: "hide" }, { "TestA>FakeA": "e-act", "FakeA>RepA": "e-act" },
                "Tests have no <code>main()</code>. <code>test_a</code> builds its own <code>FakeDb</code> and passes it in.");
            push({ ...test, TestA: "n-done", FakeA: "n-cmp", RepA: "n-done", TestB: "hide", FakeB: "hide", RepB: "hide" }, {},
                "It can set <code>read_only=True</code> freely, because the fake belongs to this test alone.", { FakeA: "read_only=True", TestA: "passes" });
            push({ ...test, TestA: "n-done", FakeA: "n-cmp", RepA: "n-done", TestB: "n-done", FakeB: "n-done", RepB: "n-done" }, { "TestB>FakeB": "e-act", "FakeB>RepB": "e-act" },
                "<code>test_b</code> builds a fresh fake. Nothing is shared, so the order doesn't matter and the tests can run in parallel.", { FakeA: "read_only=True", TestA: "passes", TestB: "passes", FakeB: "read_only=False" });
            push({ ...prod, Root: "n-act", Db: "n-done", Rep: "n-done", Inv: "n-done" }, {},
                "<b>Conclusion.</b> Dependency injection keeps <b>one instance</b> and drops <b>global access</b>. Collaborators are created in one place and passed down, so tests just pass different ones.");
            return frames;
        }

        const nodes = {
            TestA: { x: 20, y: 50, w: 170, h: 50, label: "test_a" },
            SvcA: { x: 280, y: 50, w: 210, h: 50, label: "ReportService()" },
            TestB: { x: 20, y: 250, w: 170, h: 50, label: "test_b" },
            SvcB: { x: 280, y: 250, w: 210, h: 50, label: "ReportService()" },
            Db: { x: 600, y: 145, w: 240, h: 60, label: "Database._instance" },
        };
        const edges = [
            { a: "TestA", b: "SvcA", label: "builds" },
            { a: "SvcA", b: "Db", label: "get_instance()", lpos: [560, 100, "start"] },
            { a: "TestB", b: "SvcB", label: "builds" },
            { a: "SvcB", b: "Db", label: "get_instance()", lpos: [560, 254, "start"] },
        ];
        const push = (n, e, sub, note) => frames.push({ stage: scene(W, H, nodes, edges, { n, e, sub }), note });
        push({}, {}, { Db: "read_only=False" },
            "<code>Database.get_instance()</code> hands the <b>same object</b> to every caller: in production, and in every test in the run.");
        push({ TestA: "n-act", SvcA: "n-act" }, { "TestA>SvcA": "e-act", "SvcA>Db": "e-act" }, { Db: "read_only=False" },
            "<code>test_a</code> builds a <code>ReportService</code>, and inside it the service calls <code>get_instance()</code>. That dependency doesn't appear in the constructor's signature.");
        push({ TestA: "n-act", Db: "n-cmp" }, { "SvcA>Db": "e-act" }, { Db: "read_only=True" },
            "To test the read-only path, <code>test_a</code> sets a flag on the shared instance...");
        push({ TestA: "n-done", Db: "n-cmp" }, {}, { Db: "read_only=True", TestA: "passes" },
            "...and passes. It never resets the flag, because nothing told it the object was shared.");
        push({ TestA: "n-done", TestB: "n-act", SvcB: "n-act", Db: "n-cmp" }, { "TestB>SvcB": "e-act", "SvcB>Db": "e-act" }, { Db: "read_only=True", TestA: "passes" },
            "<code>test_b</code> runs next. Its service grabs <b>the same instance</b>, with the flag still set.");
        push({ TestA: "n-done", TestB: "n-out", Db: "n-out" }, { "SvcB>Db": "e-act" }, { Db: "read_only=True", TestA: "passes", TestB: "fails" },
            "<code>test_b</code> tries to write and gets <code>database is read-only</code>. Nothing in <code>test_b</code> is wrong: the flag was left behind by <code>test_a</code>.");
        push({ TestB: "n-done", SvcB: "n-act" }, { "TestB>SvcB": "e-act", "SvcB>Db": "e-act" }, { Db: "read_only=False", TestA: "not run", TestB: "passes alone" },
            "Run <code>test_b</code> on its own. The process starts fresh, the instance has <code>read_only=False</code>, and the test passes. Whether it fails depends on which test ran before it.");
        push({ TestA: "n-done", TestB: "n-out", Db: "n-out" }, {}, { Db: "shared by everyone", TestA: "passes", TestB: "fails" },
            "<b>Conclusion.</b> The problem isn't <em>one instance</em>. It's <b>global access</b>. Hidden dependencies plus shared mutable state give you tests that depend on run order and code you can't reason about locally.");
        return frames;
    },
};

/* ---- 7. Adapter and Facade ---- */

VIZ["adapter-facade"] = {
    title: "Wrappers that change the interface",
    legend: [["lg-act", "call in flight"], ["lg-done", "returned"], ["lg-cmp", "our type"], ["lg-out", "vendor error / change"]],
    options: [
        { value: "adapter", label: "Adapter: fit a vendor SDK to our interface" },
        { value: "facade", label: "Facade: one call over a subsystem" },
    ],
    build(option = "adapter") {
        const W = 860;
        const frames = [];

        if (option === "facade") {
            const H = 330;
            const subs = [
                ["Inv", "Inventory.reserve()", "hold 2 \u00d7 A-17"],
                ["Price", "Pricing.quote()", "\u00a384.00 incl. VAT"],
                ["Pay", "Payments.charge()", "card authorised"],
                ["Ship", "Shipping.book()", "courier slot booked"],
                ["Mail", "Email.send_receipt()", "receipt queued"],
            ];
            const nodes = {
                Ctrl: { x: 20, y: 140, w: 190, h: 50, label: "CheckoutController" },
                Facade: { x: 280, y: 140, w: 190, h: 50, label: "CheckoutFacade" },
            };
            subs.forEach(([id, label], i) => (nodes[id] = { x: 570, y: 14 + i * 62, w: 270, h: 40, label }));
            const edges = [
                { a: "Ctrl", b: "Facade", id: "in", label: "place_order(cart)", off: -10 },
                { a: "Facade", b: "Ctrl", id: "out", label: "Order #A-17", off: -10 },
                ...subs.map(([id]) => ({ a: "Ctrl", b: id, id: `d-${id}` })),
                ...subs.map(([id]) => ({ a: "Facade", b: id, id: `f-${id}` })),
            ];
            const base = { in: "hide", out: "hide" };
            subs.forEach(([id]) => {
                base[`d-${id}`] = "hide";
                base[`f-${id}`] = "hide";
            });
            const push = (n, e, note, sub = {}) => frames.push({ stage: scene(W, H, nodes, edges, { n, e: { ...base, ...e }, sub }), note });
            const direct = {};
            subs.forEach(([id]) => (direct[`d-${id}`] = "e-act"));
            push({ Facade: "hide", Ctrl: "n-act" }, direct,
                "Without a facade, every caller (the web controller, the mobile API, the admin tool) makes all five calls itself, in the right order, with the right rollback.");
            push({ Ctrl: "n-act", Facade: "n-act" }, { in: "e-act" },
                "With a facade, the controller makes <b>one call</b>: <code>place_order(cart)</code>. The order of the steps is now written down in exactly one place.");
            const lit = {};
            subs.forEach(([id, , what], i) => {
                const n = { Facade: "n-act", [id]: "n-act" };
                subs.slice(0, i).forEach(([d]) => (n[d] = "n-done"));
                const e = { in: "e-done", [`f-${id}`]: "e-act" };
                subs.slice(0, i).forEach(([d]) => (e[`f-${d}`] = "e-done"));
                lit[id] = what;
                const notes = [
                    "The facade reserves stock first, so nothing is charged for an item that's out of stock.",
                    "It prices the cart, including tax and discounts.",
                    "It charges the card. If this fails, the facade releases the reservation from step 1, so callers never have to remember to.",
                    "It books the courier.",
                    "It queues the receipt email.",
                ];
                push(n, e, `<b>Step ${i + 1}.</b> ${notes[i]}`, { ...lit });
            });
            const doneN = { Ctrl: "n-done", Facade: "n-done" };
            const doneE = { out: "e-done" };
            subs.forEach(([id]) => {
                doneN[id] = "n-done";
                doneE[`f-${id}`] = "e-done";
            });
            push(doneN, doneE, "The controller gets an <code>Order</code> back. It made one call; the facade made five.", { ...lit });
            push({}, {}, "<b>Conclusion.</b> A facade <b>invents a simpler interface</b> over a subsystem and owns the order of its steps. The subsystems stay public for code that needs fine control. The facade only coordinates; the business rules stay inside the subsystems.");
            return frames;
        }

        const H = 340;
        const nodes = {
            Storage: { x: 230, y: 30, w: 200, h: 58, label: "Storage", iface: true },
            Domain: { x: 20, y: 200, w: 170, h: 50, label: "UploadAvatar" },
            Adapter: { x: 300, y: 200, w: 230, h: 50, label: "BlobStorageAdapter" },
            Sdk: { x: 640, y: 200, w: 200, h: 50, label: "BlobClient", sub: "vendor SDK" },
        };
        const edges = [
            { a: "Domain", b: "Storage", id: "uses", dash: true, label: "depends on" },
            { a: "Adapter", b: "Storage", id: "impl", dash: true, label: "implements" },
            { a: "Domain", b: "Adapter", id: "call", off: -10 },
            { a: "Adapter", b: "Domain", id: "ret", off: -10 },
            { a: "Adapter", b: "Sdk", id: "vcall", off: -10 },
            { a: "Sdk", b: "Adapter", id: "vret", off: -10 },
        ];
        const quiet = { call: "hide", ret: "hide", vcall: "hide", vret: "hide" };
        const push = (n, e, el, note, sub = {}) =>
            frames.push({ stage: scene(W, H, nodes, edges, { n, e: { ...quiet, ...e }, elabel: el, sub: { Sdk: "vendor SDK", ...sub } }), note });

        push({}, {}, {}, "Domain code depends on <code>Storage</code>, an interface <em>we</em> own. <code>BlobStorageAdapter</code> implements it using the vendor's SDK.");
        push({ Domain: "n-act", Adapter: "n-act" }, { call: "e-act" }, { call: "put(\"avatars/42.png\", data)" },
            "The domain calls <code>put(key, data)</code>. It has no idea a vendor is involved.");
        push({ Adapter: "n-act", Sdk: "n-act" }, { call: "e-done", vcall: "e-act" }, { call: "put(\"avatars/42.png\", data)", vcall: "upload_blob(\"media\", \u2026)" },
            "The adapter <b>translates arguments</b>: the key becomes a container and a blob name, the bytes become a stream, and it adds <code>overwrite=True</code>.");
        push({ Sdk: "n-done", Adapter: "n-done", Domain: "n-done" }, { call: "e-done", vcall: "e-done", vret: "e-done", ret: "e-done" }, { call: "put(\u2026)", vcall: "upload_blob(\u2026)", vret: "ok", ret: "None" },
            "Success comes back the way <code>Storage.put</code> promises: nothing returned, nothing vendor-specific.");
        push({ Domain: "n-act", Adapter: "n-act" }, { call: "e-act" }, { call: "get(\"avatars/99.png\")" },
            "Now <code>get()</code> for a key that doesn't exist.");
        push({ Adapter: "n-act", Sdk: "n-out" }, { call: "e-done", vcall: "e-act" }, { call: "get(\u2026)", vcall: "download_blob(\"media\", \u2026)" },
            "The SDK raises <code>BlobNotFound</code>, its own exception type.", { Sdk: "raises BlobNotFound" });
        push({ Adapter: "n-act", Sdk: "n-out" }, { call: "e-done", vcall: "e-done", vret: "e-act" }, { call: "get(\u2026)", vcall: "download_blob(\u2026)", vret: "BlobNotFound" },
            "If the adapter let that through, every caller would have to import the vendor's package to handle a missing key.", { Sdk: "raises BlobNotFound" });
        push({ Adapter: "n-done", Domain: "n-cmp" }, { call: "e-done", vcall: "e-done", vret: "e-done", ret: "e-act" }, { call: "get(\u2026)", vcall: "download_blob(\u2026)", vret: "BlobNotFound", ret: "KeyNotFound" },
            "So the adapter <b>translates errors too</b>. The domain catches <code>KeyNotFound</code>, which is our type.");
        push({ Sdk: "n-out", Adapter: "n-act", Domain: "n-done" }, {}, {},
            "The vendor ships v3 and renames <code>upload_blob</code> to <code>put_blob</code>. One class changes, the adapter. The domain doesn't even recompile.",
            { Sdk: "v3: renamed methods", Adapter: "edited", Domain: "unchanged" });
        push({}, {}, {}, "<b>Conclusion.</b> An adapter <b>conforms someone else's interface to yours</b>, translating calls, values and errors. It keeps the vendor at the edge of the system, so vendor changes stop at one class.");
        return frames;
    },
};

/* ---- 8. Decorator (crash) and Proxy (detailed) ---- */

VIZ["wrapper-layers"] = {
    title: "Same interface, extra layers",
    legend: [["lg-act", "running"], ["lg-done", "returned / stored"], ["lg-cmp", "deciding"], ["lg-out", "failed / refused"]],
    options: [
        { value: "decorator", label: "Decorators: Timed(Retrying(Cached(client)))" },
        { value: "proxy", label: "Proxy: guard and lazily create the real object" },
    ],
    build(option = "decorator") {
        const W = 860;
        const H = 260;
        const frames = [];

        if (option === "proxy") {
            const nodes = {
                Caller: { x: 20, y: 110, w: 170, h: 52, label: "caller" },
                Proxy: { x: 310, y: 110, w: 210, h: 52, label: "ReportProxy" },
                Real: { x: 640, y: 110, w: 200, h: 52, label: "RealReport" },
            };
            const edges = [
                { a: "Caller", b: "Proxy", id: "in", off: -10 },
                { a: "Proxy", b: "Caller", id: "out", off: -10 },
                { a: "Proxy", b: "Real", id: "fwd", off: -10 },
                { a: "Real", b: "Proxy", id: "back", off: -10 },
            ];
            const q = { in: "hide", out: "hide", fwd: "hide", back: "hide" };
            const push = (n, e, el, sub, note) => frames.push({ stage: scene(W, H, nodes, edges, { n, e: { ...q, ...e }, elabel: el, sub }), note });
            push({ Real: "n-ghost" }, {}, {}, { Real: "not created yet" },
                "Callers hold a <code>ReportProxy</code>. It has the same interface as <code>RealReport</code>, <code>export_pdf()</code>. The real report loads 40 MB of data, so it hasn't been created yet.");
            push({ Caller: "n-act", Proxy: "n-act", Real: "n-ghost" }, { in: "e-act" }, { in: "export_pdf()" }, { Caller: "role = viewer", Real: "not created yet" },
                "A viewer calls <code>export_pdf()</code> on what looks like the report.");
            push({ Caller: "n-out", Proxy: "n-out", Real: "n-ghost" }, { out: "e-act" }, { out: "PermissionDenied" }, { Caller: "role = viewer", Proxy: "checks role", Real: "never created" },
                "<b>Protection proxy:</b> the proxy checks the role first and refuses. The expensive object is never even built.");
            push({ Caller: "n-act", Proxy: "n-cmp", Real: "n-ghost" }, { in: "e-act" }, { in: "export_pdf()" }, { Caller: "role = admin", Proxy: "role ok", Real: "not created yet" },
                "An admin makes the same call. The permission check passes.");
            push({ Proxy: "n-act", Real: "n-act" }, { in: "e-done", fwd: "e-act" }, { fwd: "create (lazy)" }, { Caller: "role = admin", Real: "loading 40 MB\u2026" },
                "<b>Virtual proxy:</b> only now, on the first real use, does the proxy create the <code>RealReport</code>.");
            push({ Proxy: "n-act", Real: "n-done" }, { in: "e-done", fwd: "e-act" }, { fwd: "export_pdf()" }, { Caller: "role = admin", Real: "created" },
                "It forwards the call, unchanged, to the real object.");
            push({ Caller: "n-done", Proxy: "n-done", Real: "n-done" }, { back: "e-done", out: "e-done" }, { back: "report.pdf", out: "report.pdf" }, { Real: "created" },
                "The PDF comes back through the proxy. The caller can't tell it was ever talking to a stand-in.");
            push({ Caller: "n-act", Proxy: "n-act", Real: "n-done" }, { in: "e-act", fwd: "e-act" }, { in: "export_pdf()", fwd: "export_pdf()" }, { Caller: "role = admin", Proxy: "reuses instance", Real: "already loaded" },
                "The next call reuses the instance it already created. Nothing is loaded twice.");
            push({}, {}, {}, { Real: "created on demand" },
                "<b>Conclusion.</b> A proxy has the decorator's shape but a different job: it <b>controls access to the real object</b>. It decides whether to call it, when to create it, or where it runs. RPC client stubs and ORM lazy-loading are proxies too.");
            return frames;
        }

        const ids = ["Caller", "Timed", "Retry", "Cached", "Client", "Net"];
        const nodes = {
            Caller: { x: 10, y: 110, w: 100, h: 50, label: "caller" },
            Timed: { x: 150, y: 110, w: 120, h: 50, label: "Timed" },
            Retry: { x: 305, y: 110, w: 125, h: 50, label: "Retrying" },
            Cached: { x: 465, y: 110, w: 115, h: 50, label: "Cached" },
            Client: { x: 615, y: 110, w: 130, h: 50, label: "RatesClient" },
            Net: { x: 775, y: 110, w: 75, h: 50, label: "net" },
        };
        const edges = [];
        for (let i = 0; i < ids.length - 1; i++) {
            edges.push({ a: ids[i], b: ids[i + 1], id: `in${i}`, off: -10 });
            edges.push({ a: ids[i + 1], b: ids[i], id: `out${i}`, off: -10 });
        }
        const head = [[W / 2, 34, "rates = Timed(Retrying(Cached(RatesClient())))"]];
        const fr = (n, e, sub, note) => frames.push({ stage: scene(W, H, nodes, edges, { n, e, sub, caps: head }), note });
        const path = (from, to, state) => {
            const e = {};
            for (let i = from; i < to; i++) e[`in${i}`] = state;
            return e;
        };
        const back = (from, to, state) => {
            const e = {};
            for (let i = from; i < to; i++) e[`out${i}`] = state;
            return e;
        };

        fr({}, {}, {}, "Three decorators around one client. Each implements the same interface, <code>rate(currency)</code>, so the caller can't tell how many layers there are.");
        fr({ Caller: "n-act", Timed: "n-act" }, path(0, 1, "e-act"), { Timed: "timer started" },
            "The call enters the outermost layer. <code>Timed</code> starts a timer <em>on the way in</em>...");
        fr({ Timed: "n-cmp", Retry: "n-act" }, { ...path(0, 1, "e-done"), ...path(1, 2, "e-act") }, { Timed: "timer started", Retry: "attempt 1" },
            "...and forwards to <code>Retrying</code>, which starts attempt 1.");
        fr({ Timed: "n-cmp", Retry: "n-cmp", Cached: "n-act" }, { ...path(0, 2, "e-done"), ...path(2, 3, "e-act") }, { Retry: "attempt 1", Cached: "miss: EUR" },
            "<code>Cached</code> looks up EUR. It's a miss, so the call goes on inwards.");
        fr({ Client: "n-act", Net: "n-out" }, { ...path(0, 3, "e-done"), ...path(3, 5, "e-act") }, { Retry: "attempt 1", Cached: "miss: EUR", Net: "timeout" },
            "The real client calls the network, which times out.");
        fr({ Retry: "n-cmp", Cached: "n-idle", Net: "n-out" }, back(1, 5, "e-act"), { Retry: "waits 0\u2013200 ms", Cached: "won't store errors", Net: "timeout" },
            "The error travels back out through <code>Cached</code>, which doesn't store failures. <code>Retrying</code> catches the timeout and waits a random backoff...");
        fr({ Retry: "n-act", Cached: "n-act" }, path(2, 3, "e-act"), { Retry: "attempt 2", Cached: "miss again" },
            "...then tries again. The cache sits <em>inside</em> the retry layer, so it's checked again on every attempt.");
        fr({ Retry: "n-cmp", Client: "n-done", Net: "n-done" }, { ...path(2, 3, "e-done"), ...path(3, 5, "e-act") }, { Retry: "attempt 2", Net: "200 OK" },
            "This time the network answers: <code>1.08</code>.");
        fr({ Cached: "n-done", Client: "n-done" }, back(3, 5, "e-done"), { Cached: "stored EUR = 1.08" },
            "On the way out, <code>Cached</code> stores the result before passing it back.");
        fr({ Caller: "n-done", Timed: "n-done", Retry: "n-done", Cached: "n-done" }, back(0, 3, "e-done"), { Timed: "recorded 312 ms", Retry: "returned", Cached: "stored EUR = 1.08" },
            "<code>Retrying</code> returns it, and <code>Timed</code> records 312 ms, a figure that includes the retry. The caller just sees <code>1.08</code>.");
        fr({ Caller: "n-act", Timed: "n-done", Retry: "n-done", Cached: "n-done" }, { ...path(0, 3, "e-act"), ...back(0, 3, "e-done") }, { Timed: "recorded 2 ms", Cached: "hit: 1.08", Client: "not called" },
            "A second call for EUR stops at <code>Cached</code>: it's a hit. The client and the network never run.");
        fr({}, {}, {},
            "<b>Conclusion.</b> Each decorator adds one behaviour and keeps the interface, so they <b>stack in any order</b>. But the order is part of the design. Put <code>Cached</code> outside <code>Retrying</code> and a hit skips the retry machinery entirely.");
        return frames;
    },
};

/* ---- 10. Observer ---- */

VIZ["observer-notify"] = {
    title: "Publish once, notify whoever subscribed",
    legend: [["lg-act", "notified / subscribing"], ["lg-done", "handled"], ["lg-out", "handler failed"], ["lg-idle", "waiting"]],
    build() {
        const W = 860;
        const H = 330;
        const subs = ["Email", "Loyalty", "Analytics", "Fraud"];
        const labels = { Email: "send_receipt", Loyalty: "award_points", Analytics: "track_sale", Fraud: "score_fraud" };
        const nodes = { Order: { x: 30, y: 135, w: 210, h: 60, label: "OrderService" } };
        subs.forEach((s, i) => (nodes[s] = { x: 590, y: 20 + i * 76, w: 240, h: 44, label: labels[s] }));
        const edges = [];
        subs.forEach((s) => {
            edges.push({ a: s, b: "Order", id: `s-${s}`, dash: true, off: -8 });
            edges.push({ a: "Order", b: s, id: `n-${s}`, off: -8 });
        });
        const frames = [];
        let list = [];
        const push = (n, e, el, note, sub = {}) => {
            const hidden = {};
            subs.forEach((s) => {
                hidden[`s-${s}`] = "hide";
                hidden[`n-${s}`] = "hide";
            });
            const ns = { ...n };
            subs.forEach((s) => ns[s] === undefined && !list.includes(s) && (ns[s] = "hide"));
            frames.push({
                stage: scene(W, H, nodes, edges, { n: ns, e: { ...hidden, ...e }, elabel: el, sub: { Order: `subscribers: ${list.length}`, ...sub } }),
                note,
            });
        };
        push({}, {}, {}, "<code>OrderService</code> keeps a list of subscribers, empty for now. It knows the shape of a handler, nothing more.");
        list = ["Email"];
        push({ Email: "n-act" }, { "s-Email": "e-act" }, { "s-Email": "subscribe" },
            "The email module subscribes <code>send_receipt</code> to <code>order_placed</code>. Look at the arrow: the edge depends on the core, not the other way round.");
        list = ["Email", "Loyalty"];
        push({ Loyalty: "n-act" }, { "s-Loyalty": "e-act" }, { "s-Loyalty": "subscribe" }, "The loyalty module subscribes <code>award_points</code>.");
        list = ["Email", "Loyalty", "Analytics"];
        push({ Analytics: "n-act" }, { "s-Analytics": "e-act" }, { "s-Analytics": "subscribe" }, "Analytics subscribes <code>track_sale</code>.");
        push({ Order: "n-act", Email: "n-done" }, { "n-Email": "e-act" }, { "n-Email": "order_placed" },
            "<code>place_order()</code> commits, then publishes <code>order_placed</code>. The bus loops over a <em>copy</em> of the list. First, the receipt.");
        push({ Order: "n-act", Email: "n-done", Loyalty: "n-done" }, { "n-Loyalty": "e-act" }, { "n-Loyalty": "order_placed" }, "Next, the points.");
        push({ Order: "n-act", Email: "n-done", Loyalty: "n-done", Analytics: "n-out" }, { "n-Analytics": "e-act" }, { "n-Analytics": "order_placed" },
            "Analytics raises. The bus logs it and <b>carries on</b>. One broken subscriber must not stop the others, or roll back the order.", { Analytics: "raised: timeout (logged)" });
        list = ["Email", "Loyalty", "Analytics", "Fraud"];
        push({ Fraud: "n-done" }, { "s-Fraud": "e-act" }, { "s-Fraud": "subscribe" },
            "New requirement: fraud scoring. It subscribes from its own module. <code>OrderService</code> wasn't edited.", { Fraud: "new module" });
        list = ["Email", "Analytics", "Fraud"];
        push({ Loyalty: "n-ghost" }, { "s-Loyalty": "e-act" }, { "s-Loyalty": "unsubscribe()" },
            "The loyalty feature is switched off. It calls the <code>unsubscribe</code> function that <code>subscribe</code> returned. Without that call, the bus would keep the handler alive forever.");
        push({ Order: "n-act", Email: "n-done", Analytics: "n-done", Fraud: "n-done" }, { "n-Email": "e-act", "n-Analytics": "e-act", "n-Fraud": "e-act" }, {},
            "The next order notifies the current subscribers. The publisher's code is the same as it was on day one.");
        push({}, {}, {}, "<b>Conclusion.</b> Observer <b>inverts the dependency</b>: the core announces facts and the features listen. You can add reactions without editing the publisher. The price is that \u201cwhat happens next?\u201d is no longer visible in one place.");
        return frames;
    },
};

/* ---- Command with undo and redo ---- */

VIZ["command-undo"] = {
    title: "Commands on two stacks: undo and redo",
    legend: [["lg-act", "just moved"], ["lg-done", "document"], ["lg-out", "discarded"], ["lg-idle", "stored command"]],
    build() {
        const frames = [];
        const ins1 = "Insert(0, 'Hello world')";
        const del = "Delete(5, 6) removed=' world'";
        const ins2 = "Insert(11, '!')";
        const push = (action, doc, undo, redo, note, act = {}) => {
            const items = (list, which) => list.map((t) => ({ text: t, cls: act[which] === t ? "is-act" : act.out?.includes(t) && which === "redo" ? "is-out" : "" }));
            frames.push({
                stage: stackHTML(
                    rowHTML("action", [{ t: action, c: action === "\u2014" ? "is-ghost" : "is-act" }]),
                    panesHTML([
                        { title: "Document", items: [{ text: `"${doc}"`, cls: "is-done" }] },
                        { title: "Undo stack (top first)", items: items(undo, "undo"), empty: "empty" },
                        { title: "Redo stack (top first)", items: items(redo, "redo"), empty: "empty" },
                    ])
                ),
                note,
            });
        };
        push("\u2014", "", [], [], "An editor with an empty document and two empty stacks of command objects.");
        push(`run(${ins1})`, "Hello world", [ins1], [], "<code>run()</code> executes the command, then pushes it onto <b>undo</b>.", { undo: ins1 });
        push("run(Delete(5, 6))", "Hello", [del, ins1], [],
            "<code>Delete</code> <b>captures the text it removes</b> as it runs, <code>' world'</code>. Without that, it couldn't be undone.", { undo: del });
        push("undo()", "Hello world", [ins1], [del], "<code>undo()</code> pops the delete, calls its <code>undo()</code> to put <code>' world'</code> back, and pushes it onto <b>redo</b>.", { redo: del });
        push("undo()", "", [], [ins1, del], "Undo again: the insert removes exactly what it inserted. Both commands are now on the redo stack.", { redo: ins1 });
        push("redo()", "Hello world", [ins1], [del], "<code>redo()</code> pops the insert, executes it again, and returns it to the undo stack.", { undo: ins1 });
        push(`run(${ins2})`, "Hello world!", [ins2, ins1], [del],
            "A <b>new</b> edit. The delete on the redo stack was recorded against a document that is about to stop existing...", { undo: ins2, out: [del] });
        push(`run(${ins2})`, "Hello world!", [ins2, ins1], [],
            "...so <code>run()</code> clears redo. Replaying that delete now would remove the wrong characters.", { undo: ins2 });
        push("undo()", "Hello world", [ins1], [ins2], "Undo still works on the new branch of history: the <code>'!'</code> comes off.", { redo: ins2 });
        push("\u2014", "Hello world", [ins1], [ins2],
            "<b>Conclusion.</b> Turning each edit into an object with <code>execute()</code> and <code>undo()</code> gives you history for free: two stacks and three rules. The rule people forget is that <b>a new command clears redo</b>.");
        return frames;
    },
};

/* ---- State ---- */

VIZ["state-machine"] = {
    title: "An order delegating to its current state",
    legend: [["lg-act", "current state"], ["lg-done", "transition taken"], ["lg-out", "rejected event"], ["lg-idle", "other states"]],
    build() {
        const W = 860;
        const H = 340;
        const nodes = {
            pending: { x: 30, y: 70, w: 150, h: 48, label: "Pending" },
            paid: { x: 245, y: 70, w: 150, h: 48, label: "Paid" },
            shipped: { x: 460, y: 70, w: 150, h: 48, label: "Shipped" },
            delivered: { x: 675, y: 70, w: 160, h: 48, label: "Delivered" },
            cancelled: { x: 30, y: 230, w: 150, h: 48, label: "Cancelled" },
            refunded: { x: 460, y: 230, w: 150, h: 48, label: "Refunded" },
        };
        const edges = [
            { a: "pending", b: "paid", id: "pay", label: "pay" },
            { a: "paid", b: "shipped", id: "ship", label: "ship" },
            { a: "shipped", b: "delivered", id: "deliver", label: "deliver" },
            { a: "pending", b: "cancelled", id: "cancel1", label: "cancel" },
            { a: "paid", b: "refunded", id: "cancel2", label: "cancel" },
            { a: "delivered", b: "refunded", id: "refund", label: "refund" },
        ];
        const frames = [];
        const hist = [];
        const push = (n, e, note, sub = {}, extra = []) =>
            frames.push({ stage: scene(W, H, nodes, edges, { n, e, sub, caps: [[W / 2, 326, `history: ${hist.join(" \u2192 ")}`], ...extra] }), note });
        hist.push("pending");
        push({ pending: "n-act" }, {}, "A new order starts in <code>Pending</code>. The <code>Order</code> object forwards every event to whichever state object it currently holds.");
        hist.push("paid");
        push({ paid: "n-act" }, { pay: "e-done" }, "<code>order.pay()</code> runs <code>Pending.pay()</code>, which swaps the state to <code>Paid</code>. A transition is one assignment.");
        push({ paid: "n-out" }, { pay: "e-done" }, "<code>order.deliver()</code> on a paid order. <code>Paid</code> has no <code>deliver</code>, so the base class rejects it: <code>cannot deliver an order that is paid</code>. No <code>if</code> required.",
            {}, [[W / 2, 30, "deliver() \u2192 InvalidTransition"]]);
        hist.push("shipped");
        push({ shipped: "n-act" }, { pay: "e-done", ship: "e-done" }, "<code>order.ship(\"1Z999\")</code>: <code>Paid.ship()</code> records the tracking number and moves to <code>Shipped</code>.", { shipped: "tracking 1Z999" });
        push({ shipped: "n-out" }, { pay: "e-done", ship: "e-done" }, "The customer tries to cancel. Look at the diagram: <code>cancel</code> arrows only leave <code>Pending</code> and <code>Paid</code>, so <code>Shipped</code> rejects it.",
            { shipped: "tracking 1Z999" }, [[W / 2, 30, "cancel() \u2192 InvalidTransition"]]);
        hist.push("delivered");
        push({ delivered: "n-act" }, { pay: "e-done", ship: "e-done", deliver: "e-done" }, "The courier confirms delivery: <code>Shipped.deliver()</code> moves to <code>Delivered</code>.");
        hist.push("refunded");
        push({ refunded: "n-act" }, { pay: "e-done", ship: "e-done", deliver: "e-done", refund: "e-done" }, "The item is returned: <code>Delivered.refund()</code> moves to <code>Refunded</code>. No events leave it, so every further call is rejected.");
        push({}, { pay: "e-done", ship: "e-done", deliver: "e-done", cancel1: "e-done", cancel2: "e-done", refund: "e-done" },
            "<b>Conclusion.</b> The diagram <em>is</em> the code. Each arrow is one method on one state class, and each missing arrow is the base class's rejection. To add a state, you add a class; you don't edit an <code>if</code> in every method.");
        return frames;
    },
};

/* ---- Chain of Responsibility as middleware ---- */

VIZ["middleware-chain"] = {
    title: "A request through an onion of middleware",
    legend: [["lg-act", "running"], ["lg-done", "passed / returned"], ["lg-out", "stopped the chain"], ["lg-idle", "not reached"]],
    build() {
        const W = 860;
        const H = 260;
        const ids = ["Client", "Timing", "Auth", "Endpoint"];
        const nodes = {
            Client: { x: 10, y: 110, w: 120, h: 52, label: "client" },
            Timing: { x: 200, y: 110, w: 150, h: 52, label: "timing" },
            Auth: { x: 420, y: 110, w: 180, h: 52, label: "require_user" },
            Endpoint: { x: 670, y: 110, w: 180, h: 52, label: "list_orders" },
        };
        const edges = [];
        for (let i = 0; i < 3; i++) {
            edges.push({ a: ids[i], b: ids[i + 1], id: `in${i}`, off: -10 });
            edges.push({ a: ids[i + 1], b: ids[i], id: `out${i}`, off: -10 });
        }
        const head = [[W / 2, 34, "app = compose([timing, require_user(verify)], list_orders)"]];
        const frames = [];
        const push = (n, e, el, sub, note) => frames.push({ stage: scene(W, H, nodes, edges, { n, e, elabel: el, sub, caps: head }), note });

        push({}, {}, {}, {}, "Two middlewares around one endpoint. Each is a function <code>(request, next)</code>. <code>compose</code> wraps them from the inside out.");
        push({ Client: "n-act", Timing: "n-act" }, { in0: "e-act" }, { in0: "no token" }, { Timing: "start timer" },
            "Request A has no token. <code>timing</code> runs its <em>before</em> code, noting the start time, and then calls <code>next</code>.");
        push({ Timing: "n-cmp", Auth: "n-out" }, { in0: "e-done", in1: "e-act" }, {}, { Timing: "start timer", Auth: "no user \u2192 401", Endpoint: "never runs" },
            "<code>require_user</code> finds no valid token, so it returns a 401 <b>without calling next</b>. The chain stops here.");
        push({ Timing: "n-act", Auth: "n-out" }, { out1: "e-act" }, { out1: "401" }, { Timing: "adds server-timing", Endpoint: "never runs" },
            "The 401 travels back out through <code>timing</code>, which still runs its <em>after</em> code and adds a header.");
        push({ Client: "n-out", Timing: "n-done", Auth: "n-out" }, { out1: "e-done", out0: "e-act" }, { out0: "401" }, { Endpoint: "never runs" },
            "The client gets a 401. The endpoint was never touched, and it needed no <code>if</code> of its own.");
        push({ Client: "n-act", Timing: "n-act" }, { in0: "e-act" }, { in0: "Bearer \u2026" }, { Timing: "start timer" },
            "Request B carries a valid token. Same chain, same first step.");
        push({ Timing: "n-cmp", Auth: "n-done" }, { in0: "e-done", in1: "e-act" }, {}, { Timing: "start timer", Auth: "user = ana" },
            "<code>require_user</code> verifies the token and finds the user, <code>ana</code>...");
        push({ Auth: "n-done", Endpoint: "n-act" }, { in0: "e-done", in1: "e-done", in2: "e-act" }, { in2: "request + user" }, { Auth: "user = ana" },
            "...and calls <code>next</code> with the user attached. The endpoint can rely on <code>request.user</code> being there.");
        push({ Endpoint: "n-done", Auth: "n-done", Timing: "n-act" }, { out2: "e-done", out1: "e-act" }, { out2: "200", out1: "200" }, { Timing: "adds server-timing" },
            "The 200 unwinds: <code>require_user</code> has no after-code, and <code>timing</code> measures everything that ran inside it.");
        push({ Client: "n-done", Timing: "n-done", Auth: "n-done", Endpoint: "n-done" }, { out2: "e-done", out1: "e-done", out0: "e-done" }, { out0: "200" }, {},
            "The client gets the orders.");
        push({}, {}, {}, {},
            "<b>Conclusion.</b> Each handler either passes the request on or stops it, and onion middleware also gets a turn on the way out. <b>Order is part of the design.</b> If <code>timing</code> ran after <code>require_user</code>, it would never time the rejected requests.");
        return frames;
    },
};

/* ---- 11. Patterns that collapse into functions ---- */

VIZ["pattern-to-function"] = {
    title: "When a Strategy class is really a function",
    legend: [["lg-act", "focus"], ["lg-out", "removed"], ["lg-cmp", "stays a class"], ["lg-done", "result"]],
    build() {
        const classic = [
            "class ByTotal:",
            "    def key(self, order):",
            "        return order.total",
            "",
            "class ByDate:",
            "    def key(self, order):",
            "        return order.created_at",
            "",
            "def sort_orders(orders, strategy):",
            "    return sorted(orders, key=strategy.key)",
            "",
            "sort_orders(orders, ByTotal())",
        ];
        const fns = [
            "def by_total(order):",
            "    return order.total",
            "",
            "def by_date(order):",
            "    return order.created_at",
            "",
            "def sort_orders(orders, key):",
            "    return sorted(orders, key=key)",
            "",
            "sort_orders(orders, by_total)",
        ];
        const final = [
            "from operator import attrgetter",
            "",
            "sorted(orders, key=attrgetter(\"total\"))",
            "sorted(orders, key=attrgetter(\"created_at\"))",
        ];
        const stateful = [
            "class TieredDiscount:",
            "    def __init__(self, tiers: list[tuple[int, float]]):",
            "        self.tiers = sorted(tiers, reverse=True)",
            "",
            "    def applies_to(self, cart) -> bool:",
            "        return cart.subtotal >= self.tiers[-1][0]",
            "",
            "    def discount(self, cart) -> float:",
            "        for threshold, rate in self.tiers:",
            "            if cart.subtotal >= threshold:",
            "                return cart.subtotal * rate",
            "        return 0.0",
        ];
        const frames = [];
        const push = (code, marks, note) => frames.push({ stage: codeHTML(code, marks), note });
        push(classic, {}, "A textbook Strategy: an interface method, <code>key()</code>, two strategy classes, and a context, <code>sort_orders</code>, that holds one.");
        push(classic, { 0: "is-act", 1: "is-act", 4: "is-act", 5: "is-act" }, "Each class has <b>exactly one method and no state</b>. Nothing is stored in <code>self</code>.");
        push(classic, { 0: "is-out", 1: "is-out", 4: "is-out", 5: "is-out" }, "A class with one method and no state is a function dressed up as a class. The class lines go.");
        push(fns, { 0: "is-done", 3: "is-done", 9: "is-act" }, "The strategies are plain functions now, and you pass them in directly. The decoupling is identical: <code>sort_orders</code> still doesn't know which key it got.");
        push(fns, { 6: "is-out", 7: "is-out" }, "And <code>sort_orders</code> was only ever a thin wrapper, because <code>sorted</code> <em>already</em> accepts a strategy: <code>key=</code>.");
        push(final, { 2: "is-done", 3: "is-done" }, "What's left is a standard-library call. Twelve lines became one, and every Python developer can read it.");
        push(stateful, { 0: "is-cmp", 1: "is-cmp", 4: "is-cmp", 7: "is-cmp" }, "Now a strategy with <b>configuration</b> (the tiers) and <b>two operations</b>. Here a class is the clearer shape: promote a function back to a class when it gains state or a second method.");
        push(final, {}, "<b>Conclusion.</b> The pattern, separating what varies, survives in every language. The <b>ceremony</b> doesn't. Use a function when one will do, and a class when the behaviour needs state, more than one method, or a name.");
        return frames;
    },
};

/* ==========================================================================
   Detailed-course widgets
   ========================================================================== */

/* ---- SOLID: open/closed ---- */

VIZ["ocp-switch"] = {
    title: "Adding a shape: edit every switch, or add one class?",
    legend: [["lg-cmp", "must be found"], ["lg-out", "edited tested code"], ["lg-done", "new code only"], ["lg-act", "focus"]],
    build() {
        const before = [
            "def area(shape):",
            "    if shape.kind == \"circle\": return pi * shape.r ** 2",
            "    if shape.kind == \"square\": return shape.side ** 2",
            "",
            "def perimeter(shape):",
            "    if shape.kind == \"circle\": return 2 * pi * shape.r",
            "    if shape.kind == \"square\": return 4 * shape.side",
            "",
            "def to_svg(shape):",
            "    if shape.kind == \"circle\": return f\"<circle r={shape.r}/>\"",
            "    if shape.kind == \"square\": return f\"<rect w={shape.side}/>\"",
        ];
        const edited = [...before];
        edited.splice(11, 0, "    if shape.kind == \"triangle\": return f\"<polygon \u2026/>\"");
        edited.splice(7, 0, "    if shape.kind == \"triangle\": return shape.a + shape.b + shape.c");
        edited.splice(3, 0, "    if shape.kind == \"triangle\": return heron(shape)");
        const after = [
            "class Shape(ABC):",
            "    @abstractmethod",
            "    def area(self): ...",
            "    @abstractmethod",
            "    def perimeter(self): ...",
            "    @abstractmethod",
            "    def to_svg(self): ...",
            "",
            "class Circle(Shape): ...      # unchanged",
            "class Square(Shape): ...      # unchanged",
            "",
            "class Triangle(Shape):        # the new requirement",
            "    def area(self): return heron(self)",
            "    def perimeter(self): return self.a + self.b + self.c",
            "    def to_svg(self): return f\"<polygon \u2026/>\"",
        ];
        const frames = [];
        const push = (code, marks, note) => frames.push({ stage: codeHTML(code, marks), note });
        push(before, {}, "Three functions, each switching on <code>shape.kind</code>. Every function knows about every shape.");
        push(before, { 0: "is-cmp", 4: "is-cmp", 8: "is-cmp" }, "Requirement: support triangles. First you have to <b>find</b> every function that switches on <code>kind</code>. Here there are three; in a real codebase, they're spread across files.");
        push(edited, { 3: "is-out", 8: "is-out", 13: "is-out" }, "Each one gets a new branch. That's three edits to code that was already tested, and three chances to get one wrong.");
        push(edited.filter((_, i) => i !== 13), { 3: "is-out", 8: "is-out", 11: "is-act" }, "Miss one, and nothing complains: <code>to_svg(triangle)</code> falls through every <code>if</code> and quietly returns <code>None</code>.");
        push(after.slice(0, 10), { 0: "is-act" }, "The polymorphic version: each shape is a class that implements all three operations, behind an abstract base.");
        push(after, { 11: "is-done", 12: "is-done", 13: "is-done", 14: "is-done" }, "Adding triangles is <b>one new class</b>. <code>Circle</code>, <code>Square</code> and every caller stay untouched, and so do their tests.");
        push(after, { 1: "is-cmp", 3: "is-cmp", 5: "is-cmp", 11: "is-done" }, "And you can't forget an operation: the abstract methods make Python refuse to create a <code>Triangle</code> that lacks one.");
        push(after, { 2: "is-act", 4: "is-act", 6: "is-act" }, "<b>Conclusion.</b> The code is now <b>closed against new shapes</b>. The trade-off: a new <em>operation</em>, like <code>to_json</code>, now touches every class. OCP protects the axis you choose, and section 29 shows the other side of that choice.");
        return frames;
    },
};

/* ---- SOLID: Liskov substitution ---- */

VIZ["lsp-square"] = {
    title: "A Square that breaks Rectangle's promise",
    legend: [["lg-act", "running"], ["lg-done", "as promised"], ["lg-cmp", "side effect"], ["lg-out", "promise broken"]],
    build() {
        const code = [
            "def test_resize(rect: Rectangle) -> None:",
            "    rect.set_width(5)",
            "    rect.set_height(4)",
            "    assert rect.area() == 20",
        ];
        const frames = [];
        const push = (marks, cls, w, h, area, note, areaCls = "") =>
            frames.push({
                stage: stackHTML(
                    codeHTML(code, marks),
                    rowHTML("object", [{ t: cls, c: "is-act" }]),
                    rowHTML("state", [{ t: `width = ${w}`, c: w.c || "" }, { t: `height = ${h}`, c: h.c || "" }, { t: `area = ${area}`, c: areaCls }])
                ),
                note,
            });
        const v = (n, c = "") => ({ toString: () => String(n), c });
        push({}, "Rectangle(2, 2)", v(2), v(2), "4", "A function written against <code>Rectangle</code>. It relies on a promise every rectangle makes: <b>setting the width leaves the height alone</b>.");
        push({ 1: "is-act" }, "Rectangle(2, 2)", v(5, "is-done"), v(2), "10", "<code>set_width(5)</code>: the width changes, and the height stays 2.");
        push({ 1: "is-done", 2: "is-act" }, "Rectangle(2, 2)", v(5), v(4, "is-done"), "20", "<code>set_height(4)</code>: the height changes, and the width stays 5.");
        push({ 1: "is-done", 2: "is-done", 3: "is-done" }, "Rectangle(2, 2)", v(5), v(4), "20", "<code>area() == 20</code>. The test passes.", "is-done");
        push({}, "Square(2)", v(2), v(2), "4", "Now pass a <code>Square</code>. Mathematically a square <em>is</em> a rectangle, so <code>class Square(Rectangle)</code> type-checks without complaint.");
        push({ 1: "is-act" }, "Square(2)", v(5, "is-done"), v(5, "is-cmp"), "25", "<code>Square.set_width(5)</code> keeps itself square by setting the height too. That's a side effect the caller never asked for.");
        push({ 1: "is-done", 2: "is-act" }, "Square(2)", v(4, "is-cmp"), v(4, "is-done"), "16", "<code>set_height(4)</code> does the same in reverse, and the width the caller set is silently overwritten.");
        push({ 1: "is-done", 2: "is-done", 3: "is-out" }, "Square(2)", v(4), v(4), "16 \u2260 20", "<code>AssertionError</code>. The same code, given a subtype, behaves differently. <code>Square</code> <b>weakened a postcondition</b> of <code>set_width</code>.", "is-out");
        push({}, "Square(2)", v(4), v(4), "16", "<b>Conclusion.</b> Subtyping is about <b>behaviour</b>, not taxonomy. Fix it by not relating the two through inheritance: make both immutable shapes with an <code>area()</code>, or give them a common read-only interface, so no caller can rely on independent setters.");
        return frames;
    },
};

/* ---- Abstract Factory ---- */

VIZ["abstract-factory-families"] = {
    title: "One factory, one consistent family of products",
    legend: [["lg-act", "deciding"], ["lg-done", "created"], ["lg-cmp", "asking"], ["lg-out", "not allowed / cost"]],
    build() {
        const W = 860;
        const H = 340;
        const nodes = {
            Root: { x: 20, y: 40, w: 190, h: 50, label: "build_factory()" },
            App: { x: 20, y: 250, w: 190, h: 50, label: "ReceiptService" },
            Factory: { x: 300, y: 145, w: 200, h: 56, label: "CloudFactory", iface: true },
            Blob: { x: 600, y: 30, w: 240, h: 44, label: "BlobStore" },
            Queue: { x: 600, y: 100, w: 240, h: 44, label: "Queue" },
            Secrets: { x: 600, y: 170, w: 240, h: 44, label: "SecretStore" },
            Cache: { x: 600, y: 255, w: 240, h: 44, label: "Cache" },
        };
        const edges = [
            { a: "Root", b: "Factory", id: "pick" },
            { a: "App", b: "Factory", id: "ask", dash: true, label: "asks" },
            { a: "Factory", b: "Blob", id: "mk-blob" },
            { a: "Factory", b: "Queue", id: "mk-queue" },
            { a: "Factory", b: "Secrets", id: "mk-secrets" },
            { a: "Factory", b: "Cache", id: "mk-cache" },
        ];
        const local = { Factory: "LocalFactory", Blob: "InMemoryBlobStore", Queue: "InMemoryQueue", Secrets: "EnvSecretStore" };
        const aws = { Factory: "AwsFactory", Blob: "S3BlobStore", Queue: "SqsQueue", Secrets: "SecretsManagerStore" };
        const frames = [];
        const push = (n, e, label, note, extra = {}) =>
            frames.push({ stage: scene(W, H, nodes, edges, { n: { Cache: "hide", ...n }, e, label, ...extra }), note });

        push({ Root: "n-act", Factory: "n-act", Blob: "n-ghost", Queue: "n-ghost", Secrets: "n-ghost" }, { pick: "e-act" }, local,
            "At startup the composition root reads <code>APP_ENV=local</code> and picks <b>one</b> factory: <code>LocalFactory</code>.", { elabel: { pick: "APP_ENV=local" } });
        push({ App: "n-cmp", Blob: "n-done", Queue: "n-ghost", Secrets: "n-ghost" }, { ask: "e-act", "mk-blob": "e-act" }, local,
            "The application asks for <code>blob_store()</code> and gets an in-memory store. It only ever sees the <code>BlobStore</code> interface.");
        push({ App: "n-cmp", Blob: "n-done", Queue: "n-done", Secrets: "n-ghost" }, { ask: "e-act", "mk-queue": "e-act" }, local,
            "<code>queue(\"orders\")</code> comes from the same factory, so it's from the same family: in memory.");
        push({ App: "n-cmp", Blob: "n-done", Queue: "n-done", Secrets: "n-done" }, { ask: "e-act", "mk-secrets": "e-act" }, local,
            "So does <code>secrets()</code>. Three products, one family, and no code below the root named a concrete class.");
        push({ Root: "n-act", Factory: "n-act", Blob: "n-done", Queue: "n-done", Secrets: "n-done" }, { pick: "e-act", "mk-blob": "e-done", "mk-queue": "e-done", "mk-secrets": "e-done" }, aws,
            "In production the root picks <code>AwsFactory</code> instead. <b>One decision</b> swaps the whole family: S3, SQS and Secrets Manager, all in the same account and region.",
            { elabel: { pick: "APP_ENV=production" } });
        push({ Blob: "n-done", Queue: "n-out", Secrets: "n-done" }, {}, { ...aws, Queue: "InMemoryQueue ?" },
            "What it prevents: an S3 blob store paired with an in-memory queue. If the only way to get a product is through the one chosen factory, that mix can't happen.",
            { sub: { Queue: "can't be created here" } });
        push({ Factory: "n-out", Blob: "n-done", Queue: "n-done", Secrets: "n-done", Cache: "n-out" }, { "mk-cache": "e-act" }, { ...aws, Cache: "cache() ?" },
            "The cost: a new <em>kind</em> of product, like <code>cache()</code>, means editing the interface <b>and every factory</b>, local and AWS alike.",
            { sub: { Factory: "every factory edited" } });
        push({ Blob: "n-done", Queue: "n-done", Secrets: "n-done" }, { "mk-blob": "e-done", "mk-queue": "e-done", "mk-secrets": "e-done" }, aws,
            "<b>Conclusion.</b> Abstract Factory makes <b>new families cheap</b> and guarantees products are never mixed. It makes <b>new product kinds expensive</b>, so use it where the family is the thing that varies.");
        return frames;
    },
};

/* ---- Prototype: shallow versus deep copies ---- */

VIZ["prototype-copy"] = {
    title: "Cloning a template: what does the copy share?",
    legend: [["lg-act", "new object"], ["lg-done", "independent"], ["lg-out", "shared and changed"], ["lg-cmp", "shared on purpose"]],
    options: [
        { value: "shallow", label: "Shallow copy" },
        { value: "deep", label: "Deep copy" },
    ],
    build(option = "shallow") {
        const W = 860;
        const H = 360;
        const nodes = {
            Template: { x: 20, y: 60, w: 200, h: 50, label: "template" },
            Clone: { x: 20, y: 240, w: 200, h: 50, label: "tenant_a" },
            FlagsA: { x: 330, y: 20, w: 250, h: 44, label: "features {beta: false}" },
            TagsA: { x: 330, y: 95, w: 250, h: 44, label: "regions [\"eu\"]" },
            Cache: { x: 650, y: 60, w: 190, h: 44, label: "TemplateCache" },
            FlagsB: { x: 330, y: 215, w: 250, h: 44, label: "features {beta: false}" },
            TagsB: { x: 330, y: 290, w: 250, h: 44, label: "regions [\"eu\"]" },
        };
        const edges = [
            { a: "Template", b: "FlagsA" },
            { a: "Template", b: "TagsA" },
            { a: "Template", b: "Cache" },
            { a: "Clone", b: "FlagsA", id: "c-fa" },
            { a: "Clone", b: "TagsA", id: "c-ta" },
            { a: "Clone", b: "FlagsB", id: "c-fb" },
            { a: "Clone", b: "TagsB", id: "c-tb" },
            { a: "Clone", b: "Cache", id: "c-cache" },
        ];
        const frames = [];
        const push = (n, e, label, note, caps = []) => frames.push({ stage: scene(W, H, nodes, edges, { n, e, label, caps }), note });
        const none = { "c-fa": "hide", "c-ta": "hide", "c-fb": "hide", "c-tb": "hide", "c-cache": "hide" };

        push({ Clone: "hide", FlagsB: "hide", TagsB: "hide" }, none, {},
            "A configured template: a top-level object pointing at a <code>features</code> dict, a <code>regions</code> list and an expensive, read-only <code>TemplateCache</code>.");

        if (option === "deep") {
            push({ Clone: "n-act", FlagsB: "n-done", TagsB: "n-done", Cache: "n-cmp" }, { ...none, "c-fb": "e-act", "c-tb": "e-act", "c-cache": "e-act" }, {},
                "A controlled deep copy walks the graph and copies every <em>mutable</em> part. The read-only cache is shared on purpose, as <code>__deepcopy__</code> decided.");
            push({ Clone: "n-act", FlagsB: "n-done", TagsB: "n-done" }, { ...none, "c-fb": "e-done", "c-tb": "e-done", "c-cache": "e-done" }, {},
                "Identity check: <code>tenant_a.features is template.features</code> is now <code>False</code>.", [[W - 20, 345, "features: separate objects", "end"]]);
            push({ Clone: "n-act", FlagsB: "n-act" }, { ...none, "c-fb": "e-act", "c-tb": "e-done", "c-cache": "e-done" }, { FlagsB: "features {beta: true}" },
                "Support turns on <code>beta</code> for tenant A. The write lands in tenant A's own dict...");
            push({ Template: "n-done", FlagsA: "n-done" }, { ...none, "c-fb": "e-done", "c-tb": "e-done", "c-cache": "e-done" }, { FlagsB: "features {beta: true}" },
                "...and the template, plus every tenant cloned from it, still has <code>beta: false</code>.");
            push({ Cache: "n-cmp" }, { ...none, "c-fb": "e-done", "c-tb": "e-done", "c-cache": "e-act" }, { FlagsB: "features {beta: true}" },
                "The cost: a deep copy is proportional to the size of the graph, and it copies whatever it reaches unless you say otherwise, including locks and connections.");
            push({}, { ...none, "c-fb": "e-done", "c-tb": "e-done", "c-cache": "e-done" }, { FlagsB: "features {beta: true}" },
                "<b>Conclusion.</b> A deep copy gives every clone its own mutable state. Decide, field by field, what must be copied and what can be shared, or make the state immutable so sharing is always safe.");
            return frames;
        }

        push({ Clone: "n-act", FlagsB: "hide", TagsB: "hide" }, { ...none, "c-fa": "e-act", "c-ta": "e-act", "c-cache": "e-act" }, {},
            "<code>copy.copy(template)</code>, <code>{ ...template }</code>: a <b>new top-level object</b>, but its fields point at the <b>same nested objects</b>.");
        push({ Clone: "n-act", FlagsB: "hide", TagsB: "hide" }, { ...none, "c-fa": "e-done", "c-ta": "e-done", "c-cache": "e-done" }, {},
            "Identity check: <code>tenant_a is template</code> is <code>False</code>, but <code>tenant_a.features is template.features</code> is <code>True</code>.", [[W - 20, 345, "features: ONE shared object", "end"]]);
        push({ Clone: "n-act", FlagsA: "n-out", FlagsB: "hide", TagsB: "hide" }, { ...none, "c-fa": "e-act", "c-ta": "e-done", "c-cache": "e-done" }, { FlagsA: "features {beta: true}" },
            "Support turns on <code>beta</code> for tenant A by writing <code>tenant_a.features[\"beta\"] = True</code>. That writes into the shared dict.");
        push({ Template: "n-out", FlagsA: "n-out", FlagsB: "hide", TagsB: "hide" }, { ...none, "c-fa": "e-done", "c-ta": "e-done", "c-cache": "e-done" }, { FlagsA: "features {beta: true}" },
            "The template now has <code>beta: true</code>, and so does every tenant cloned from it, past and future.");
        push({ FlagsA: "n-out", FlagsB: "hide", TagsB: "hide" }, { ...none, "c-fa": "e-done", "c-ta": "e-done", "c-cache": "e-done" }, { FlagsA: "features {beta: true}" },
            "<b>Conclusion.</b> A shallow copy duplicates <b>one level</b>. Anything nested is shared, so mutating it through one copy changes them all. Switch to the deep-copy variant to see the fix.");
        return frames;
    },
};

/* ---- Dependency injection container ---- */

VIZ["di-container"] = {
    title: "A container resolving an object graph with lifetimes",
    legend: [["lg-act", "building"], ["lg-done", "built"], ["lg-cmp", "reused from cache"], ["lg-out", "rejected"]],
    build() {
        const W = 860;
        const H = 330;
        const nodes = {
            Svc: { x: 30, y: 150, w: 210, h: 50, label: "OrderService" },
            Uow: { x: 330, y: 60, w: 200, h: 50, label: "UnitOfWork" },
            Clock: { x: 330, y: 240, w: 200, h: 50, label: "Clock" },
            Db: { x: 630, y: 60, w: 200, h: 50, label: "Database" },
            Cache: { x: 30, y: 30, w: 210, h: 50, label: "PricingCache" },
        };
        const edges = [
            { a: "Svc", b: "Uow", id: "s-u" },
            { a: "Svc", b: "Clock", id: "s-c" },
            { a: "Uow", b: "Db", id: "u-d" },
            { a: "Cache", b: "Uow", id: "cache-u" },
        ];
        const life = { Svc: "transient", Uow: "scoped", Clock: "singleton", Db: "singleton", Cache: "singleton" };
        const frames = [];
        const push = (scope, n, e, sub, note) =>
            frames.push({
                stage: scene(W, H, nodes, edges, { n: { Cache: "hide", ...n }, e: { "cache-u": "hide", ...e }, sub: { ...life, ...sub }, caps: [[W - 20, 22, scope, "end"]] }),
                note,
            });
        push("request 1", { Svc: "n-act" }, {}, {}, "<code>scope.resolve(OrderService)</code> in request 1. It's <b>transient</b>, so a new one is built every time. Its constructor needs a <code>UnitOfWork</code> and a <code>Clock</code>.");
        push("request 1", { Svc: "n-act", Uow: "n-act" }, { "s-u": "e-act" }, {}, "<code>UnitOfWork</code> is <b>scoped</b>, and this scope hasn't built one yet. It needs a <code>Database</code>.");
        push("request 1", { Svc: "n-act", Uow: "n-act", Db: "n-done" }, { "s-u": "e-act", "u-d": "e-act" }, { Db: "singleton: built once" }, "<code>Database</code> is a <b>singleton</b> that doesn't exist yet, so the container builds it once and caches it on the <em>container</em>.");
        push("request 1", { Svc: "n-act", Uow: "n-done", Db: "n-done" }, { "s-u": "e-done", "u-d": "e-done" }, { Uow: "scoped: cached in request 1" }, "The <code>UnitOfWork</code> is finished and cached in <em>this scope</em>.");
        push("request 1", { Svc: "n-act", Uow: "n-done", Db: "n-done", Clock: "n-done" }, { "s-u": "e-done", "u-d": "e-done", "s-c": "e-act" }, {}, "<code>Clock</code> is another singleton: built once, cached.");
        push("request 1", { Svc: "n-done", Uow: "n-done", Db: "n-done", Clock: "n-done" }, { "s-u": "e-done", "u-d": "e-done", "s-c": "e-done" }, {}, "Every dependency is ready, so <code>OrderService</code> is built. The whole graph was assembled from the registrations.");
        push("request 1", { Svc: "n-act", Uow: "n-cmp", Db: "n-cmp", Clock: "n-cmp" }, { "s-u": "e-act", "s-c": "e-act" }, { Svc: "transient: new again", Uow: "same instance (scope)" },
            "A second <code>resolve(OrderService)</code> in the same request: a <em>new</em> service, but the <b>same</b> unit of work, clock and database.");
        push("request 2", { Svc: "n-act", Uow: "n-act", Db: "n-cmp", Clock: "n-cmp" }, { "s-u": "e-act", "u-d": "e-act", "s-c": "e-act" }, { Uow: "new scope: new instance" },
            "Request 2 has a new scope, so it gets a <b>fresh</b> unit of work. The singletons are still shared.");
        push("startup check", { Cache: "n-out", Uow: "n-out" }, { "cache-u": "e-act" }, { Cache: "singleton", Uow: "scoped" },
            "A singleton <code>PricingCache</code> that wants a scoped <code>UnitOfWork</code> is a <b>captive dependency</b>: it would keep request 1's unit of work forever. The container refuses at startup.");
        push("", { Svc: "n-done", Uow: "n-done", Db: "n-done", Clock: "n-done" }, { "s-u": "e-done", "u-d": "e-done", "s-c": "e-done" }, {},
            "<b>Conclusion.</b> A container is a factory driven by registrations, plus <b>lifetime caches</b>: per application, per scope, or none. Its most valuable feature is refusing illegal lifetimes before the first request.");
        return frames;
    },
};

/* ---- Bridge ---- */

VIZ["bridge-matrix"] = {
    title: "Two hierarchies: classes add, combinations multiply",
    legend: [["lg-act", "new combinations"], ["lg-done", "works already"], ["lg-cmp", "one call path"], ["lg-out", "inheritance cost"]],
    build() {
        const frames = [];
        const grid = (abs, imps, fresh = new Set(), focus = null) => {
            const rows = [["", ...imps], ...abs.map((a) => [a, ...imps.map(() => "\u2713")])];
            const marks = {};
            rows[0].forEach((_, c) => (marks[`0,${c}`] = "is-head"));
            rows.forEach((_, r) => (marks[`${r},0`] = "is-head"));
            for (let r = 1; r < rows.length; r++) {
                for (let c = 1; c < rows[0].length; c++) {
                    const key = `${r},${c}`;
                    marks[key] = focus === key ? "is-cmp" : fresh.has(key) ? "is-act" : "is-done";
                }
            }
            return dataGridHTML(rows, marks);
        };
        const counts = (classes, combos, inherit) =>
            rowHTML("classes", [{ t: `${classes} with Bridge`, c: "is-done" }, { t: `${combos} combinations`, c: "is-cmp" }, { t: `${inherit} with a subclass each`, c: "is-out" }]);
        const push = (abs, imps, fresh, note, focus = null) =>
            frames.push({ stage: stackHTML(counts(abs.length + imps.length, abs.length * imps.length, abs.length * imps.length), grid(abs, imps, fresh, focus)), note });
        const col = (rows, c) => new Set(Array.from({ length: rows }, (_, i) => `${i + 1},${c}`));
        const row = (r, cols) => new Set(Array.from({ length: cols }, (_, i) => `${r},${i + 1}`));

        push(["Alert", "Digest"], ["Email", "SMS"], new Set(), "Rows are <b>abstractions</b> (what clients use). Columns are <b>implementors</b> (channels). Each cell is a combination that works because the abstraction holds a channel.");
        push(["Alert", "Digest"], ["Email", "SMS", "Slack"], col(2, 3), "Add <code>SlackChannel</code>: <b>one</b> class, and it immediately works with every notification type.");
        push(["Alert", "Digest", "Reminder"], ["Email", "SMS", "Slack"], row(3, 3), "Add <code>Reminder</code>: <b>one</b> class, and it immediately works on every channel.");
        push(["Alert", "Digest", "Reminder"], ["Email", "SMS", "Slack", "WhatsApp"], col(3, 4), "Add WhatsApp: one class, three new combinations. Seven classes now cover twelve combinations.");
        push(["Alert", "Digest", "Reminder"], ["Email", "SMS", "Slack", "WhatsApp"], new Set(), "One cell, traced: <code>Alert.notify()</code> builds a subject and body, trims them with <code>fit()</code>, and calls the primitive <code>SmsChannel.send(to, subject, body)</code>.", "1,2");
        push(["Alert", "Digest", "Reminder"], ["Email", "SMS", "Slack", "WhatsApp"], new Set(),
            "<b>Conclusion.</b> Bridge keeps two dimensions of change in two hierarchies joined by a small set of primitives. Classes grow as <b>M + N</b> while the combinations grow as M &times; N, for free.");
        return frames;
    },
};

/* ---- Composite ---- */

VIZ["composite-tree"] = {
    title: "price() on a bundle of bundles",
    legend: [["lg-act", "asking children"], ["lg-done", "answered"], ["lg-idle", "waiting"], ["lg-out", "rejected"]],
    build() {
        const W = 860;
        const H = 330;
        const nodes = {
            Kit: { x: 300, y: 20, w: 260, h: 50, label: "Bundle \"Starter kit\" \u221210%" },
            Keyboard: { x: 60, y: 140, w: 220, h: 46, label: "Product \"Keyboard\"" },
            Audio: { x: 470, y: 140, w: 260, h: 46, label: "Bundle \"Audio\" \u22125%" },
            Headset: { x: 330, y: 260, w: 220, h: 46, label: "Product \"Headset\"" },
            Stand: { x: 610, y: 260, w: 220, h: 46, label: "Product \"Stand\"" },
        };
        const edges = [
            { a: "Kit", b: "Keyboard" },
            { a: "Kit", b: "Audio" },
            { a: "Audio", b: "Headset" },
            { a: "Audio", b: "Stand" },
            { a: "Audio", b: "Kit", id: "cycle", dash: true, label: "add(kit)?" },
        ];
        const frames = [];
        const push = (n, e, sub, note) => frames.push({ stage: scene(W, H, nodes, edges, { n, e: { cycle: "hide", ...e }, sub }), note });
        push({ Kit: "n-act" }, {}, {}, "The client calls <code>kit.price()</code>. It doesn't know, or care, that the kit contains another bundle.");
        push({ Kit: "n-act", Keyboard: "n-done" }, { "Kit>Keyboard": "e-act" }, { Keyboard: "25.00" }, "The bundle asks each child the <b>same question</b>. A product, a leaf, answers directly: <code>25.00</code>.");
        push({ Kit: "n-act", Keyboard: "n-done", Audio: "n-act" }, { "Kit>Audio": "e-act" }, { Keyboard: "25.00" }, "The second child is itself a bundle, so it asks <em>its</em> children. The recursion goes one level deeper.");
        push({ Kit: "n-act", Keyboard: "n-done", Audio: "n-act", Headset: "n-done" }, { "Audio>Headset": "e-act" }, { Keyboard: "25.00", Headset: "30.00" }, "Headset: <code>30.00</code>.");
        push({ Kit: "n-act", Keyboard: "n-done", Audio: "n-act", Headset: "n-done", Stand: "n-done" }, { "Audio>Stand": "e-act" }, { Keyboard: "25.00", Headset: "30.00", Stand: "13.20" }, "Stand: <code>13.20</code>.");
        push({ Kit: "n-act", Keyboard: "n-done", Audio: "n-done", Headset: "n-done", Stand: "n-done" }, { "Kit>Audio": "e-done" }, { Keyboard: "25.00", Headset: "30.00", Stand: "13.20", Audio: "0.95 \u00d7 43.20 = 41.04" },
            "With both children answered, the inner bundle applies its own rule: 5% off <code>43.20</code> is <code>41.04</code>. Children first, then the parent: <b>post-order</b>.");
        push({ Kit: "n-done", Keyboard: "n-done", Audio: "n-done", Headset: "n-done", Stand: "n-done" }, {}, { Keyboard: "25.00", Headset: "30.00", Stand: "13.20", Audio: "41.04", Kit: "0.9 \u00d7 66.04 = 59.44" },
            "The root does the same with its children's answers: 10% off <code>66.04</code> is <code>59.44</code>.");
        push({ Kit: "n-out", Audio: "n-out" }, { cycle: "e-act" }, { Audio: "would contain itself" },
            "Someone tries <code>audio.add(kit)</code>. The kit already contains Audio, so that would create a cycle and <code>price()</code> would never return. <code>add</code> rejects it.");
        push({}, {}, { Kit: "59.44" },
            "<b>Conclusion.</b> Leaves and groups answer the <b>same call</b>, so clients treat any subtree as a single item. Guard against cycles, and switch to an iterative walk when trees get very deep.");
        return frames;
    },
};

/* ---- Flyweight ---- */

VIZ["flyweight-share"] = {
    title: "Millions of markers, a handful of shared styles",
    legend: [["lg-act", "requested / created"], ["lg-cmp", "cache hit"], ["lg-done", "shared flyweight"], ["lg-out", "mutated: everyone affected"]],
    build() {
        const W = 860;
        const H = 340;
        const wants = ["pin/red", "pin/blue", "pin/red", "star/gold", "pin/red", "pin/blue"];
        const nodes = { Factory: { x: 330, y: 140, w: 180, h: 50, label: "marker_style()" } };
        wants.forEach((_, i) => (nodes[`M${i}`] = { x: 20, y: 14 + i * 52, w: 200, h: 38, label: `marker ${i + 1} (lat, lon)` }));
        const styles = { "pin/red": 40, "pin/blue": 140, "star/gold": 240 };
        Object.entries(styles).forEach(([s, y]) => (nodes[s] = { x: 610, y, w: 230, h: 46, label: `MarkerStyle ${s}` }));
        const edges = [];
        wants.forEach((s, i) => {
            edges.push({ a: `M${i}`, b: "Factory", id: `ask${i}` });
            edges.push({ a: `M${i}`, b: s, id: `ref${i}` });
        });
        Object.keys(styles).forEach((s) => edges.push({ a: "Factory", b: s, id: `mk-${s}` }));
        const frames = [];
        const hidden = () => {
            const e = {};
            edges.forEach((ed) => (e[edgeId(ed)] = "hide"));
            return e;
        };
        const created = new Set();
        const linked = [];
        const base = () => {
            const n = {};
            wants.forEach((_, i) => (n[`M${i}`] = i < linked.length ? "n-idle" : "hide"));
            Object.keys(styles).forEach((s) => (n[s] = created.has(s) ? "n-done" : "hide"));
            const e = hidden();
            linked.forEach((i) => (e[`ref${i}`] = "e-done"));
            return { n, e };
        };
        const caps = () => [[W - 20, 330, `markers: ${linked.length} \u00b7 style objects: ${created.size}`, "end"]];
        frames.push({ stage: scene(W, H, nodes, edges, { ...base(), caps: caps() }), note: "Each marker needs a style: an icon bitmap (~24 KB), a colour and a font. Most markers share one of a few styles." });
        wants.forEach((s, i) => {
            const hit = created.has(s);
            created.add(s);
            const { n, e } = base();
            n[`M${i}`] = "n-act";
            n.Factory = "n-act";
            n[s] = hit ? "n-cmp" : "n-act";
            e[`ask${i}`] = "e-act";
            e[`mk-${s}`] = hit ? "e-idle" : "e-act";
            linked.push(i);
            e[`ref${i}`] = "e-act";
            frames.push({
                stage: scene(W, H, nodes, edges, { n, e, caps: caps() }),
                note: hit
                    ? `Marker ${i + 1} asks for <code>${s}</code>: a <b>cache hit</b>. It gets a reference to the existing object, and no new icon is loaded.`
                    : `Marker ${i + 1} asks for <code>${s}</code>. It doesn't exist yet, so the factory creates it <b>once</b> and caches it.`,
            });
        });
        const end = base();
        frames.push({
            stage: scene(W, H, nodes, edges, { ...end, caps: [[W - 20, 330, "1,000,000 markers \u2192 3 styles (72 KB) + 17 MB of coordinates", "end"]] }),
            note: "Scale it up: a million markers still share three style objects. Each marker keeps only its <b>extrinsic</b> state: position, label and a reference."
        });
        const bad = base();
        bad.n["pin/red"] = "n-out";
        [0, 2, 4].forEach((i) => {
            bad.n[`M${i}`] = "n-out";
            bad.e[`ref${i}`] = "e-act";
        });
        frames.push({
            stage: scene(W, H, nodes, edges, { ...bad, label: { "pin/red": "MarkerStyle pin/YELLOW" }, caps: caps() }),
            note: "The trap: one marker sets <code>style.colour = \"yellow\"</code> to show it's selected. Every marker sharing that flyweight turns yellow."
        });
        frames.push({
            stage: scene(W, H, nodes, edges, { ...base(), caps: caps() }),
            note: "<b>Conclusion.</b> Flyweight shares <b>immutable intrinsic state</b> through a caching factory and leaves per-object state with the client. Freeze the flyweights, and keep \"selected\" and other per-object variation extrinsic."
        });
        return frames;
    },
};

/* ---- Template Method ---- */

VIZ["template-method"] = {
    title: "The base class runs the skeleton; the subclass fills the steps",
    legend: [["lg-act", "running now"], ["lg-done", "subclass step"], ["lg-cmp", "base-class default"], ["lg-out", "item failed"]],
    build() {
        const code = [
            "def run(self):                        # template method, @final",
            "    started = time.perf_counter()",
            "    self.before()                     # hook",
            "    for item in self.fetch():         # abstract step",
            "        try:",
            "            self.process(item)        # abstract step",
            "            ok += 1",
            "        except Exception as exc:",
            "            self.on_error(item, exc)  # hook",
            "    self.after(ok, failed)            # hook",
            "    return {\"ok\": ok, \"failed\": failed, \"ms\": ...}",
        ];
        const frames = [];
        const push = (line, who, cls, results, note) =>
            frames.push({
                stage: stackHTML(
                    codeHTML(code, line === null ? {} : { [line]: "is-act" }),
                    rowHTML("runs", [{ t: who, c: cls }]),
                    rowHTML("rows", results)
                ),
                note,
            });
        const rows = (states) => ["A-1,9.99", "bad row", "B-2,4.50"].map((t, i) => ({ t, c: states[i] || "" }));
        push(null, "PriceImport(...).run()", "is-act", rows([]), "<code>PriceImport</code> only defines <code>fetch</code>, <code>process</code> and <code>after</code>. Calling <code>run()</code> starts the base class's skeleton.");
        push(1, "BatchJob.run (base)", "is-cmp", rows([]), "The timing bookkeeping belongs to the base class. No subclass can forget it.");
        push(2, "BatchJob.before (default: no-op)", "is-cmp", rows([]), "<code>before()</code> is a <b>hook</b>. <code>PriceImport</code> didn't override it, so the base's empty default runs.");
        push(3, "PriceImport.fetch", "is-done", rows([]), "<code>fetch()</code> is <b>abstract</b>: every job must supply it. Control passes down to the subclass.");
        push(5, "PriceImport.process", "is-done", rows(["is-done"]), "Row 1 is processed by the subclass: <code>A-1</code> costs 999 pence.");
        push(5, "PriceImport.process", "is-done", rows(["is-done", "is-out"]), "Row 2 can't be parsed, and <code>process</code> raises...");
        push(8, "BatchJob.on_error (default)", "is-cmp", rows(["is-done", "is-out"]), "...and the <b>base class</b> catches it and calls the <code>on_error</code> hook. Error isolation is part of the skeleton, so one bad row can't stop the job.");
        push(5, "PriceImport.process", "is-done", rows(["is-done", "is-out", "is-done"]), "Row 3 succeeds. The loop is the base class's, and the work inside it is the subclass's.");
        push(9, "PriceImport.after (override)", "is-done", rows(["is-done", "is-out", "is-done"]), "<code>after()</code> is a hook this subclass <em>did</em> override, to print a summary.");
        push(10, "BatchJob.run (base)", "is-cmp", rows(["is-done", "is-out", "is-done"]), "The base class returns the result: <code>{ok: 2, failed: 1, ms: \u2026}</code>.");
        push(null, "BatchJob + PriceImport", "is-act", rows(["is-done", "is-out", "is-done"]),
            "<b>Conclusion.</b> The <b>order</b> of steps, error handling and timing are fixed in one place, and subclasses only fill in the steps. That's the Hollywood principle: the base class calls you.");
        return frames;
    },
};

/* ---- Iterator: lazy, pull-based pipelines ---- */

VIZ["iterator-lazy"] = {
    title: "take(2, map(square, filter(is_even, source))) pulls one value at a time",
    legend: [["lg-act", "pulled now"], ["lg-done", "passed on"], ["lg-out", "rejected"], ["lg-idle", "never computed"]],
    build() {
        const source = [1, 2, 3, 4, 5, 6, 7, 8];
        const state = { src: {}, filt: [], mapped: [], out: [] };
        const frames = [];
        let reads = 0;
        const push = (note, act = {}) => {
            const srcChips = source.map((v, i) => ({ t: String(v), c: act.src === i ? "is-act" : state.src[i] || "is-ghost" }));
            frames.push({
                stage: stackHTML(
                    rowHTML("source", srcChips),
                    rowHTML("filter even", state.filt.length ? state.filt.map((v) => ({ t: String(v), c: act.filt === v ? "is-act" : "is-done" })) : [{ t: "\u2014", c: "is-ghost" }]),
                    rowHTML("map square", state.mapped.length ? state.mapped.map((v) => ({ t: String(v), c: act.map === v ? "is-act" : "is-done" })) : [{ t: "\u2014", c: "is-ghost" }]),
                    rowHTML("take 2 \u2192 out", state.out.length ? state.out.map((v) => ({ t: String(v), c: "is-done" })) : [{ t: "\u2014", c: "is-ghost" }]),
                    rowHTML("reads", [{ t: `source items read: ${reads}`, c: "is-cmp" }])
                ),
                note,
            });
        };
        push("Nothing has run yet. Building the pipeline creates three generator objects, but no values are computed until someone asks.");
        const pull = (i) => {
            reads++;
            state.src[i] = source[i] % 2 === 0 ? "is-done" : "is-out";
        };
        pull(0);
        push("The consumer asks <code>take</code> for a value. <code>take</code> asks <code>map</code>, <code>map</code> asks <code>filter</code>, and <code>filter</code> asks the source: <code>1</code>.", { src: 0 });
        push("<code>1</code> is odd, so <code>filter</code> rejects it and pulls again, without the consumer having to do anything.");
        pull(1);
        state.filt.push(2);
        push("The source yields <code>2</code>. It passes the filter.", { src: 1, filt: 2 });
        state.mapped.push(4);
        push("<code>map</code> squares it: <code>4</code>.", { map: 4 });
        state.out.push(4);
        push("<code>take</code> hands <code>4</code> to the consumer. Every stage is now paused at its <code>yield</code>, holding its place.");
        pull(2);
        push("The consumer asks for the next value. The source yields <code>3</code>, and the filter rejects it.", { src: 2 });
        pull(3);
        state.filt.push(4);
        state.mapped.push(16);
        push("<code>4</code> passes the filter and is squared to <code>16</code>.", { src: 3, filt: 4, map: 16 });
        state.out.push(16);
        push("<code>take</code> has its two values, so it <b>stops</b>, and stops pulling from everything upstream.");
        push("<b>Conclusion.</b> Lazy iterators do <b>only the work the consumer asks for</b>: 4 of 8 source items were read, and items 5 to 8 were never computed. The same pipeline over a billion-row file, or an infinite generator, uses constant memory.");
        return frames;
    },
};

/* ---- Mediator ---- */

VIZ["mediator-hub"] = {
    title: "Five form fields: a web of links, or one hub?",
    legend: [["lg-act", "change in flight"], ["lg-done", "updated"], ["lg-cmp", "the coordinator"], ["lg-idle", "a dependency"]],
    options: [
        { value: "mesh", label: "Peers talk to each other" },
        { value: "hub", label: "Peers talk to a mediator" },
    ],
    build(option = "mesh") {
        const W = 860;
        const H = 330;
        const ids = ["Country", "Postcode", "Shipping", "Tax", "Total"];
        const nodes = {
            Country: { x: 355, y: 14, w: 150, h: 42, label: "country" },
            Postcode: { x: 660, y: 110, w: 150, h: 42, label: "postcode" },
            Shipping: { x: 560, y: 270, w: 150, h: 42, label: "shipping" },
            Tax: { x: 150, y: 270, w: 150, h: 42, label: "tax" },
            Total: { x: 50, y: 110, w: 150, h: 42, label: "total" },
            Hub: { x: 345, y: 140, w: 170, h: 50, label: "CheckoutForm" },
        };
        const frames = [];

        if (option === "hub") {
            const edges = ids.map((id) => ({ a: id, b: "Hub", id }));
            const push = (n, e, caps, note) => frames.push({ stage: scene(W, H, nodes, edges, { n: { Hub: "n-cmp", ...n }, e, caps }), note });
            const count = [[W - 20, 322, "links: 5", "end"]];
            push({}, {}, count, "Every field knows exactly one other object: the mediator. Five fields, five links.");
            push({ Country: "n-act" }, { Country: "e-act" }, count, "The user picks Germany. The country field does the only thing it knows: it tells the mediator it changed.");
            push({ Hub: "n-act", Shipping: "n-done" }, { Shipping: "e-act" }, count, "The mediator holds the rules. Express isn't offered in Germany, so shipping falls back to standard.");
            push({ Hub: "n-act", Shipping: "n-done", Tax: "n-done" }, { Tax: "e-act" }, count, "The tax rate becomes 19%.");
            push({ Hub: "n-act", Shipping: "n-done", Tax: "n-done", Postcode: "n-done" }, { Postcode: "e-act" }, count, "Postcode validation switches to German rules.");
            push({ Hub: "n-act", Shipping: "n-done", Tax: "n-done", Postcode: "n-done", Total: "n-done" }, { Total: "e-act" }, count, "The total is recalculated. Every reaction lives in one method you can read top to bottom.");
            push({}, {}, count, "<b>Conclusion.</b> A mediator turns a web of N(N\u22121)/2 links into N, and makes each field reusable on any form. The cost is that the mediator gathers all the interaction rules, so keep it organised, for example as a rule table.");
            return frames;
        }

        const edges = [];
        ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => edges.push({ a, b, id: `${a}-${b}` })));
        const push = (n, e, caps, note) => frames.push({ stage: scene(W, H, nodes, edges, { n: { Hub: "hide", ...n }, e, caps }), note });
        const count = [[W - 20, 322, "links: 10", "end"]];
        push({}, {}, count, "Five fields that affect each other, wired directly. Every pair may need a link: 5 \u00d7 4 / 2 = 10.");
        push({ Country: "n-act", Shipping: "n-done" }, { "Country-Shipping": "e-act" }, count, "The user picks Germany. The country field itself must know to update the shipping options...");
        push({ Country: "n-act", Shipping: "n-done", Tax: "n-done" }, { "Country-Tax": "e-act" }, count, "...and the tax line...");
        push({ Country: "n-act", Shipping: "n-done", Tax: "n-done", Postcode: "n-done" }, { "Country-Postcode": "e-act" }, count, "...and the postcode validator.");
        push({ Shipping: "n-act", Tax: "n-act", Total: "n-done" }, { "Shipping-Total": "e-act", "Tax-Total": "e-act" }, count, "Shipping and tax each tell the total to recalculate, so it recalculates twice. The order of updates now matters.");
        push({}, {}, count, "<b>Conclusion.</b> In a mesh every field depends on its neighbours, so none of them can be reused, and the rules are scattered across five classes. Switch to the hub variant to see the alternative.");
        return frames;
    },
};

/* ---- Memento ---- */

VIZ["memento-history"] = {
    title: "Opaque snapshots in a bounded history",
    legend: [["lg-act", "just changed"], ["lg-done", "editor state"], ["lg-cmp", "restored from"], ["lg-out", "dropped (limit 3)"]],
    build() {
        const frames = [];
        let text = "";
        const history = [];
        let n = 0;
        const push = (action, note, marks = {}) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("action", [{ t: action, c: action === "\u2014" ? "is-ghost" : "is-act" }]),
                    panesHTML([
                        { title: "Editor (originator)", items: [{ text: `text: "${text}"`, cls: marks.editor || "is-done" }] },
                        {
                            title: "History (caretaker, max 3)",
                            items: history.map((h) => ({ text: `\uD83D\uDD12 snapshot #${h.id}`, cls: marks[h.id] || "" })),
                            empty: "no snapshots",
                        },
                    ])
                ),
                note,
            });
        const checkpoint = () => history.push({ id: ++n, text });
        push("\u2014", "The editor is the <b>originator</b>: only it knows its fields. The history is the <b>caretaker</b>: it stores snapshots but can't read them.");
        checkpoint();
        push("checkpoint()", "<code>editor.save()</code> returns an opaque memento, and the history stores it. The lock means the history can't look inside.", { 1: "is-act" });
        text = "Hello";
        push("type(\"Hello\")", "The user types. The editor's state changes, and the snapshot doesn't.", { editor: "is-act" });
        checkpoint();
        text = "Hello, world";
        push("checkpoint(); type(\", world\")", "Another checkpoint, then more typing.", { 2: "is-act", editor: "is-act" });
        checkpoint();
        text = "Hello, world!";
        push("checkpoint(); type(\"!\")", "A third snapshot. The history now holds three.", { 3: "is-act", editor: "is-act" });
        checkpoint();
        push("checkpoint()", "A fourth snapshot exceeds the limit of 3. The <b>oldest</b> is dropped, which keeps memory bounded.", { 1: "is-out", 4: "is-act" });
        history.shift();
        push("\u2014", "Snapshot #1 is gone. You can undo three steps, not forever.");
        const last = history.pop();
        text = last.text;
        push("undo()", `The history pops snapshot #${last.id} and passes it back to <code>editor.restore()</code>. Only the editor can read it, so the editor's internals can change freely.`, { editor: "is-cmp" });
        const prev = history.pop();
        text = prev.text;
        push("undo()", `Undo again: snapshot #${prev.id} restores <code>"${prev.text}"</code>.`, { editor: "is-cmp" });
        push("\u2014", "<b>Conclusion.</b> Memento keeps <b>encapsulation</b> while saving state: the caretaker stores opaque snapshots, and only the originator reads them. Bound the history, and make state immutable so each snapshot can be a cheap shared reference.");
        return frames;
    },
};

/* ---- Visitor: double dispatch ---- */

VIZ["visitor-dispatch"] = {
    title: "Evaluate visiting 2 + x \u00d7 3, one dispatch at a time",
    legend: [["lg-act", "accept() called"], ["lg-cmp", "visit_*() running"], ["lg-done", "result"], ["lg-idle", "not yet"]],
    build() {
        const W = 860;
        const H = 345;
        const nodes = {
            Add: { x: 340, y: 20, w: 180, h: 46, label: "Add" },
            Num2: { x: 120, y: 140, w: 160, h: 46, label: "Num 2" },
            Mul: { x: 560, y: 140, w: 180, h: 46, label: "Mul" },
            Var: { x: 440, y: 260, w: 160, h: 46, label: "Var x" },
            Num3: { x: 680, y: 260, w: 160, h: 46, label: "Num 3" },
        };
        const edges = [
            { a: "Add", b: "Num2" },
            { a: "Add", b: "Mul" },
            { a: "Mul", b: "Var" },
            { a: "Mul", b: "Num3" },
        ];
        const frames = [];
        const push = (n, sub, call, note) => frames.push({ stage: scene(W, H, nodes, edges, { n, sub, caps: [[20, 338, call, "start"]] }), note });
        push({}, {}, "expr.accept(Evaluate({x: 4}))", "One visitor, <code>Evaluate</code>, carrying the environment <code>{x: 4}</code>. The nodes have no <code>evaluate()</code> method, only <code>accept()</code>.");
        push({ Add: "n-act" }, {}, "Add.accept(v)", "First dispatch, on the <b>node</b>: <code>Add.accept(v)</code> runs because the node is an <code>Add</code>...");
        push({ Add: "n-cmp" }, {}, "\u2192 v.visit_add(add)", "...and it calls <code>v.visit_add(self)</code>. Second dispatch, on the <b>visitor</b>: the <code>Evaluate</code> version of <code>visit_add</code> runs.");
        push({ Add: "n-cmp", Num2: "n-act" }, {}, "Num.accept(v) \u2192 v.visit_num", "<code>visit_add</code> evaluates its left child the same way: <code>accept</code>, then <code>visit_num</code>.");
        push({ Add: "n-cmp", Num2: "n-done" }, { Num2: "2" }, "visit_num \u2192 2", "<code>visit_num</code> returns the literal: <code>2</code>.");
        push({ Add: "n-cmp", Num2: "n-done", Mul: "n-cmp" }, { Num2: "2" }, "Mul.accept(v) \u2192 v.visit_mul", "The right child is a <code>Mul</code>, so the two dispatches land in <code>visit_mul</code>.");
        push({ Add: "n-cmp", Num2: "n-done", Mul: "n-cmp", Var: "n-done" }, { Num2: "2", Var: "x = 4" }, "Var.accept(v) \u2192 v.visit_var", "<code>visit_var</code> looks <code>x</code> up in the visitor's own state: <code>4</code>. Visitors can carry context like this.");
        push({ Add: "n-cmp", Num2: "n-done", Mul: "n-cmp", Var: "n-done", Num3: "n-done" }, { Num2: "2", Var: "x = 4", Num3: "3" }, "Num.accept(v) \u2192 v.visit_num", "<code>3</code>.");
        push({ Add: "n-cmp", Num2: "n-done", Mul: "n-done", Var: "n-done", Num3: "n-done" }, { Num2: "2", Var: "4", Num3: "3", Mul: "4 \u00d7 3 = 12" }, "visit_mul \u2192 12", "<code>visit_mul</code> combines its children: <code>12</code>.");
        push({ Add: "n-done", Num2: "n-done", Mul: "n-done", Var: "n-done", Num3: "n-done" }, { Num2: "2", Mul: "12", Add: "2 + 12 = 14" }, "visit_add \u2192 14", "And <code>visit_add</code> returns <code>14</code>.");
        push({}, {}, "expr.accept(Show()) \u2192 \"(2 + x * 3)\"",
            "<b>Conclusion.</b> The same <code>accept</code> calls drive <em>any</em> visitor: a <code>Show</code> visitor walks the identical path and returns text. New operations are new visitors, but a new node type means a new method on every visitor.");
        return frames;
    },
};

/* ---- Interpreter ---- */

VIZ["interpreter-eval"] = {
    title: "Evaluating plan == \"pro\" and (seats > 5 or not trial)",
    legend: [["lg-act", "evaluating"], ["lg-done", "true"], ["lg-out", "false"], ["lg-idle", "skipped (short-circuit)"]],
    options: [
        { value: "pro", label: "Context: plan=pro, seats=3, trial=false" },
        { value: "free", label: "Context: plan=free, seats=40, trial=false" },
    ],
    build(option = "pro") {
        const W = 860;
        const H = 345;
        const nodes = {
            And: { x: 340, y: 16, w: 180, h: 46, label: "And" },
            Plan: { x: 60, y: 140, w: 260, h: 46, label: "Cmp plan == \"pro\"" },
            Or: { x: 560, y: 140, w: 160, h: 46, label: "Or" },
            Seats: { x: 360, y: 260, w: 220, h: 46, label: "Cmp seats > 5" },
            Not: { x: 640, y: 260, w: 200, h: 46, label: "Not(trial == true)" },
        };
        const edges = [
            { a: "And", b: "Plan" },
            { a: "And", b: "Or" },
            { a: "Or", b: "Seats" },
            { a: "Or", b: "Not" },
        ];
        const frames = [];
        const ctx = option === "free" ? "{plan: \"free\", seats: 40, trial: false}" : "{plan: \"pro\", seats: 3, trial: false}";
        const push = (n, sub, note) => frames.push({ stage: scene(W, H, nodes, edges, { n, sub, caps: [[20, 338, `ctx = ${ctx}`, "start"]] }), note });
        push({}, {}, "The rule text was parsed once into this tree of objects. Evaluating it is one recursive call, <code>evaluate(ctx)</code>, starting at the root.");
        push({ And: "n-act" }, {}, "<code>And.evaluate</code> asks its left child first.");
        if (option === "free") {
            push({ And: "n-act", Plan: "n-out" }, { Plan: "\"free\" == \"pro\" \u2192 false" }, "<code>plan</code> is <code>\"free\"</code>, so the comparison is <code>false</code>.");
            push({ And: "n-out", Plan: "n-out", Or: "n-ghost", Seats: "n-ghost", Not: "n-ghost" }, { Plan: "false", And: "false" },
                "<code>And</code> <b>short-circuits</b>: with a false left side, the right side can't change the answer, so it's never evaluated.");
            push({ And: "n-out", Plan: "n-out", Or: "n-ghost", Seats: "n-ghost", Not: "n-ghost" }, { And: "false", Seats: "never looked up", Not: "never looked up" },
                "Forty seats doesn't matter: the <code>Or</code> branch, and its context lookups, never ran. Put cheap, selective conditions first in a rule, just as you would in code.");
            push({ And: "n-out", Plan: "n-out", Or: "n-ghost", Seats: "n-ghost", Not: "n-ghost" }, { And: "false" },
                "<b>Conclusion.</b> Each node evaluates itself by evaluating its children, and non-terminals can stop early. The rule is data, so it can be stored, edited and audited without a deployment, and it can never run code it wasn't built from.");
            return frames;
        }
        push({ And: "n-act", Plan: "n-done" }, { Plan: "\"pro\" == \"pro\" \u2192 true" }, "<code>Cmp</code> is a terminal: it looks up <code>plan</code> in the context and compares: <code>true</code>.");
        push({ And: "n-act", Plan: "n-done", Or: "n-act" }, { Plan: "true" }, "The left side is true, so <code>And</code> must evaluate its right side: the <code>Or</code>.");
        push({ And: "n-act", Plan: "n-done", Or: "n-act", Seats: "n-out" }, { Plan: "true", Seats: "3 > 5 \u2192 false" }, "<code>seats &gt; 5</code> is <code>false</code>, so <code>Or</code> must try its right side.");
        push({ And: "n-act", Plan: "n-done", Or: "n-act", Seats: "n-out", Not: "n-act" }, { Plan: "true", Seats: "false", Not: "trial == true \u2192 false" }, "<code>Not</code> evaluates its child: <code>trial == true</code> is <code>false</code>...");
        push({ And: "n-act", Plan: "n-done", Or: "n-act", Seats: "n-out", Not: "n-done" }, { Plan: "true", Seats: "false", Not: "not false \u2192 true" }, "...and negates it: <code>true</code>.");
        push({ And: "n-act", Plan: "n-done", Or: "n-done", Seats: "n-out", Not: "n-done" }, { Plan: "true", Seats: "false", Not: "true", Or: "false or true \u2192 true" }, "<code>Or</code>: <code>true</code>.");
        push({ And: "n-done", Plan: "n-done", Or: "n-done", Seats: "n-out", Not: "n-done" }, { Plan: "true", Or: "true", And: "true \u2192 flag ON" }, "<code>And</code>: both sides true. The feature flag is on for this account.");
        push({}, { And: "true" },
            "<b>Conclusion.</b> Each node evaluates itself by evaluating its children: Composite plus recursion. The rule is data, so it can be stored, edited and audited without a deployment, and it can never run code it wasn't built from. Try the other context to see short-circuiting.");
        return frames;
    },
};

/* ---- Unit of Work ---- */

VIZ["unit-of-work"] = {
    title: "transfer(a \u2192 b, 30): tracked in memory, committed once",
    legend: [["lg-act", "this step"], ["lg-cmp", "identity-map hit"], ["lg-done", "written / committed"], ["lg-out", "failed / rolled back"]],
    options: [
        { value: "commit", label: "Everything succeeds" },
        { value: "fail", label: "A step fails" },
    ],
    build(option = "commit") {
        const frames = [];
        const db = { a: 100, b: 0 };
        const map = {};
        const dirty = new Set();
        const sql = [];
        const push = (action, note, marks = {}) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("step", [{ t: action, c: marks.step || "is-act" }]),
                    panesHTML([
                        { title: "Identity map (objects)", items: Object.entries(map).map(([k, v]) => ({ text: `Account ${k}: ${v}`, cls: marks[k] || "" })), empty: "nothing loaded" },
                        { title: "Unit of work: dirty", items: [...dirty].map((k) => ({ text: `Account ${k}`, cls: "is-act" })), empty: "no changes" },
                        {
                            title: "Database",
                            items: [...Object.entries(db).map(([k, v]) => ({ text: `${k} = ${v}`, cls: marks.db || "" })), ...sql.map((s) => ({ text: s, cls: marks.sql || "is-done" }))],
                        },
                    ])
                ),
                note,
            });
        push("with uow:", "A unit of work starts. Nothing is loaded, and the database holds the committed balances.");
        map.a = 100;
        push("uow.accounts.get(\"a\")", "The repository loads account <code>a</code> into the <b>identity map</b>.", { a: "is-act" });
        map.b = 0;
        push("uow.accounts.get(\"b\")", "And account <code>b</code>.", { b: "is-act" });
        if (option === "fail") {
            push("a.withdraw(130)", "The domain rejects the withdrawal: <code>insufficient funds</code>. The exception leaves the <code>with</code> block before <code>commit()</code>...", { a: "is-out", step: "is-out" });
            Object.keys(map).forEach((k) => delete map[k]);
            push("__exit__ \u2192 rollback()", "...so <code>__exit__</code> rolls back. Nothing was written, so there's nothing to undo in the database, and the in-memory objects are thrown away.", { db: "is-done", step: "is-out" });
            push("\u2014", "<b>Conclusion.</b> A failure anywhere in the use case leaves the database exactly as it was. All-or-nothing is the <b>default</b>, not something each handler has to remember.", { step: "is-out" });
            return frames;
        }
        map.a = 70;
        dirty.add("a");
        push("a.withdraw(30)", "The domain object changes <em>in memory</em>, and the unit of work marks it dirty. The database hasn't been touched.", { a: "is-act" });
        map.b = 30;
        dirty.add("b");
        push("b.deposit(30)", "Account <code>b</code> changes in memory too.", { b: "is-act" });
        push("uow.accounts.get(\"a\")", "Asking for <code>a</code> again returns the <b>same object</b>, balance 70, with no second query. Two copies can't disagree.", { a: "is-cmp" });
        sql.push("BEGIN", "UPDATE a = 70", "UPDATE b = 30");
        push("uow.commit()", "<code>commit()</code> writes every dirty object inside <b>one transaction</b>...", { sql: "is-act" });
        db.a = 70;
        db.b = 30;
        sql.push("COMMIT");
        dirty.clear();
        push("COMMIT", "...and commits. Both balances changed together.", { db: "is-done" });
        push("\u2014", "<b>Conclusion.</b> The domain code just changed objects. The unit of work tracked <b>what</b> changed and wrote it <b>once</b>, atomically, and the identity map kept one object per row.");
        return frames;
    },
};

/* ------------------------------------------------------------ viz player */

/* ---- Object pool ---- */

VIZ["object-pool"] = {
    title: "Four requests share a pool of two connections",
    legend: [["lg-act", "borrowed"], ["lg-done", "free"], ["lg-out", "waiting"], ["lg-idle", "finished or not started"]],
    build() {
        const W = 860;
        const H = 330;
        const nodes = {};
        ["A", "B", "C", "D"].forEach((r, i) => (nodes[r] = { x: 40, y: 20 + i * 70, w: 170, h: 42, label: `request ${r}` }));
        nodes.c1 = { x: 610, y: 70, w: 200, h: 50, label: "connection 1" };
        nodes.c2 = { x: 610, y: 190, w: 200, h: 50, label: "connection 2" };
        const edges = ["A", "B", "C", "D"].flatMap((r) => ["c1", "c2"].map((c) => ({ a: r, b: c, state: "hide" })));
        const frames = [];
        const push = (held, waiting, done, note, sub = {}) => {
            const n = { c1: "n-done", c2: "n-done" };
            const e = {};
            Object.entries(held).forEach(([r, c]) => {
                n[r] = "n-act";
                n[c] = "n-act";
                e[`${r}>${c}`] = "e-act";
            });
            waiting.forEach((r) => (n[r] = "n-out"));
            const s = { ...sub };
            waiting.forEach((r) => (s[r] = "waiting"));
            done.forEach((r) => (s[r] = "finished"));
            frames.push({ stage: scene(W, H, nodes, edges, { n, e, sub: s, caps: [[W - 20, 316, `connections ever opened: 2 \u00b7 waiting: ${waiting.length}`, "end"]] }), note });
        };
        push({}, [], [], "Opening a database connection takes many milliseconds, so the pool opens <b>two</b> at start-up and lends them out.");
        push({ A: "c1" }, [], [], "Request A <b>borrows</b> connection 1. Nobody else can use it until A gives it back.");
        push({ A: "c1", B: "c2" }, [], [], "Request B borrows connection 2. The pool is now empty.");
        push({ A: "c1", B: "c2" }, ["C", "D"], [], "C and D arrive. The pool doesn't open more connections: they <b>wait</b>. The limit protects the database from overload.");
        push({ B: "c2" }, ["C", "D"], ["A"], "A is finished. Its connection is <b>reset</b>, so no open transaction or session setting leaks into the next request.", { c1: "reset" });
        push({ C: "c1", B: "c2" }, ["D"], ["A"], "C was first in the queue, so it gets connection 1. This is the same object A used.");
        push({ C: "c1" }, ["D"], ["A", "B"], "B's code <b>failed with an error</b>. The connection comes back anyway, because the return happens in a <code>finally</code> block.", { c2: "returned in finally" });
        push({ C: "c1", D: "c2" }, [], ["A", "B"], "D gets connection 2. Without the <code>finally</code>, that connection would be lost, and D would wait forever.");
        push({}, [], ["A", "B", "C", "D"], "<b>Conclusion.</b> Four requests, two connections. A pool lends an expensive object to <b>one user at a time</b>. A flyweight is different: it's shared by many users at the same moment, so it must never change.");
        return frames;
    },
};

/* ---- Circuit breaker ---- */

VIZ["circuit-breaker"] = {
    title: "A circuit breaker protecting a failing service",
    legend: [["lg-done", "working"], ["lg-out", "failing or blocked"], ["lg-act", "current state"], ["lg-idle", "other states"]],
    build() {
        const W = 860;
        const H = 350;
        const nodes = {
            App: { x: 30, y: 40, w: 170, h: 50, label: "your app" },
            Breaker: { x: 340, y: 40, w: 180, h: 50, label: "breaker" },
            Service: { x: 660, y: 40, w: 170, h: 50, label: "service" },
            closed: { x: 90, y: 230, w: 170, h: 46, label: "closed" },
            open: { x: 345, y: 230, w: 170, h: 46, label: "open" },
            half: { x: 600, y: 230, w: 170, h: 46, label: "half-open" },
        };
        const edges = [
            { a: "App", b: "Breaker", id: "in" },
            { a: "Breaker", b: "Service", id: "out" },
            { a: "closed", b: "open", id: "trip", label: "3 failures" },
            { a: "open", b: "half", id: "wait", label: "after 30 s", off: -10 },
            { a: "half", b: "open", id: "again", label: "trial fails", off: -10 },
            { a: "half", b: "closed", id: "heal", state: "hide" },
        ];
        const frames = [];
        const push = (state, call, note, fails, extra = {}) => {
            const ok = call === "ok";
            const blocked = call === "blocked";
            const n = { [state]: "n-act", Service: extra.down ? "n-out" : "n-done" };
            const e = { ...(extra.e || {}) };
            if (call) {
                e.in = ok ? "e-done" : "e-act";
                if (!blocked) e.out = ok ? "e-done" : "e-act";
                n.Breaker = blocked ? "n-out" : "n-idle";
            }
            frames.push({
                stage: scene(W, H, nodes, edges, {
                    n, e, sub: { Service: extra.down ? "down" : "healthy", Breaker: `failures: ${fails}`, ...(extra.sub || {}) },
                    caps: [[W / 2, 336, extra.cap || "a success in half-open closes the breaker"]],
                }),
                note,
            });
        };
        push("closed", "ok", "The breaker is a proxy with the same interface as the service. In the <b>closed</b> state every call passes through. Closed is the good state, as in an electric circuit.", 0);
        push("closed", "fail", "The service goes down. The first call waits for its timeout and fails. The breaker counts <b>1</b>.", 1, { down: true });
        push("closed", "fail", "The second call fails too: <b>2</b>. Each of these calls keeps one of your threads or connections busy while it waits.", 2, { down: true });
        push("open", "fail", "Third failure: the limit is reached, and the breaker <b>opens</b>.", 3, { down: true, e: { trip: "e-act" } });
        push("open", "blocked", "The next call never leaves your app. It <b>fails at once</b>, in microseconds, so you can show a cached answer. The service gets time to recover.", 3, { down: true, sub: { App: "fast error" } });
        push("half", "fail", "After 30 seconds the breaker is <b>half-open</b> and lets one trial call through. The service is still down.", 3, { down: true, e: { wait: "e-act" } });
        push("open", null, "The trial failed, so the breaker opens again and waits another 30 seconds. Only one call was spent to find out.", 3, { down: true, e: { again: "e-act" } });
        push("half", "ok", "Later, a second trial. The service has recovered, and the call <b>succeeds</b>.", 3, { e: { wait: "e-act" } });
        push("closed", "ok", "The breaker <b>closes</b> and sets the count back to zero. All traffic flows again, and nobody had to do anything by hand.", 0);
        push("closed", null, "<b>Conclusion.</b> A circuit breaker is a <b>Proxy</b> (it decides whether the call happens) whose behaviour is a <b>State</b> machine. It stops one broken service from taking the others down with it.", 0);
        return frames;
    },
};

/* ---- Transactional outbox ---- */

VIZ["outbox-flow"] = {
    title: "Saving an order and announcing it",
    legend: [["lg-act", "happening now"], ["lg-done", "safely stored"], ["lg-out", "crashed or wrong"], ["lg-idle", "not involved"]],
    options: [
        { value: "outbox", label: "With an outbox table" },
        { value: "direct", label: "Publishing directly" },
    ],
    build(option = "outbox") {
        const W = 860;
        const H = 330;
        const nodes = {
            App: { x: 30, y: 130, w: 160, h: 50, label: "order service" },
            Orders: { x: 300, y: 50, w: 190, h: 46, label: "orders table" },
            Broker: { x: 610, y: 210, w: 210, h: 46, label: "message broker" },
        };
        const frames = [];
        if (option === "direct") {
            const edges = [{ a: "App", b: "Orders" }, { a: "App", b: "Broker" }];
            const push = (n, e, sub, note) => frames.push({ stage: scene(W, H, nodes, edges, { n, e, sub }), note });
            push({}, {}, {}, "The service must do two things: save the order, and tell other services about it. They are <b>two systems</b>, and no transaction covers both.");
            push({ App: "n-act", Orders: "n-done" }, { "App>Orders": "e-act" }, { Orders: "A-1 saved" }, "First attempt: save first, publish second. The order is committed.");
            push({ App: "n-out", Orders: "n-done" }, {}, { App: "crashed", Orders: "A-1 saved" }, "The process <b>crashes</b> before it can publish. The order exists, but the warehouse never hears about it. No error appears anywhere.");
            push({ App: "n-act", Broker: "n-done" }, { "App>Broker": "e-act" }, { Broker: "A-1 announced" }, "Second attempt: publish first, save second. The event is out.");
            push({ App: "n-act", Orders: "n-out", Broker: "n-out" }, { "App>Orders": "e-act" }, { Orders: "commit failed", Broker: "A-1 announced" }, "Now the <b>commit fails</b>. The warehouse is packing an order that does not exist.");
            push({ Orders: "n-out", Broker: "n-out" }, {}, {}, "<b>Conclusion.</b> Changing the order only changes <em>which</em> mistake you get. Pick the other variant to see the fix: write both facts into <b>one</b> database.");
            return frames;
        }
        nodes.Outbox = { x: 300, y: 210, w: 190, h: 46, label: "outbox table" };
        nodes.Relay = { x: 610, y: 50, w: 210, h: 46, label: "relay" };
        const edges = [
            { a: "App", b: "Orders" },
            { a: "App", b: "Outbox" },
            { a: "Relay", b: "Outbox", label: "" },
            { a: "Relay", b: "Broker" },
        ];
        const push = (n, e, sub, note, cap = "") => frames.push({ stage: scene(W, H, nodes, edges, { n, e, sub, caps: [[395, 160, "same database, one transaction"], [W / 2, 316, cap]] }), note });
        push({}, {}, {}, "Both tables live in the <b>same database</b>, so one transaction can cover both. A separate process, the <b>relay</b>, talks to the broker.");
        push({ App: "n-act", Orders: "n-act", Outbox: "n-act" }, { "App>Orders": "e-act", "App>Outbox": "e-act" }, { Orders: "A-1", Outbox: "order_placed A-1" }, "Inside one transaction the service writes the order <b>and</b> a row that says \"announce this\". If anything fails, both disappear.");
        push({ Orders: "n-done", Outbox: "n-done" }, {}, { Orders: "A-1", Outbox: "A-1: unsent" }, "<b>Commit.</b> From now on nothing can be lost. Even if the service crashes here, the unsent row is still in the table.");
        push({ Relay: "n-act", Orders: "n-done", Outbox: "n-cmp" }, { "Relay>Outbox": "e-act" }, { Orders: "A-1", Outbox: "A-1: unsent" }, "The relay looks for unsent rows, for example once a second, and finds A-1.");
        push({ Relay: "n-act", Orders: "n-done", Outbox: "n-done", Broker: "n-act" }, { "Relay>Broker": "e-act" }, { Orders: "A-1", Outbox: "A-1: unsent", Broker: "received 1 time" }, "It publishes the event.");
        push({ Relay: "n-out", Orders: "n-done", Outbox: "n-done", Broker: "n-done" }, {}, { Orders: "A-1", Outbox: "A-1: unsent", Broker: "received 1 time" }, "Bad luck: the relay (red) crashes <b>before</b> it marks the row as sent.");
        push({ Relay: "n-act", Orders: "n-done", Outbox: "n-done", Broker: "n-act" }, { "Relay>Broker": "e-act" }, { Orders: "A-1", Outbox: "A-1: unsent", Broker: "received 2 times" }, "It restarts, sees the unsent row and publishes it <b>again</b>. That's why this is called <em>at least once</em>.", "consumers remember the event id and ignore the repeat");
        push({ Relay: "n-act", Orders: "n-done", Outbox: "n-done", Broker: "n-done" }, { "Relay>Outbox": "e-done" }, { Orders: "A-1", Outbox: "A-1: sent", Broker: "received 2 times" }, "This time it marks the row as sent, and the work is finished.");
        push({ Orders: "n-done", Outbox: "n-done", Broker: "n-done" }, {}, {}, "<b>Conclusion.</b> The outbox turns \"two systems that must agree\" into \"one transaction, then retry until it works\". The price is that consumers must cope with <b>repeats</b>.");
        return frames;
    },
};

/* ---- Refactoring in small steps ---- */

VIZ["refactor-steps"] = {
    title: "From an if-chain to strategies, with the tests green at every step",
    legend: [["lg-act", "edited in this step"], ["lg-done", "new, already in use"], ["lg-out", "about to be deleted"]],
    build() {
        const frames = [];
        const push = (step, lines, marks, note, tests = "tests: 12 passed") =>
            frames.push({ stage: stackHTML(rowHTML("step", [{ t: step, c: "is-act" }]), rowHTML("result", [{ t: tests, c: "is-done" }]), codeHTML(lines, marks)), note });
        const old = [
            "def cost(method, grams):",
            '    if method == "pickup":',
            "        return 0",
            '    elif method == "standard":',
            "        return 399 + 50 * (grams // 1000)",
            '    elif method == "express":',
            "        return 999 + 80 * (grams // 1000)",
        ];
        push("0. safety net", old, {}, "Before touching anything, write tests that record what <code>cost()</code> does today, for every method and some edge weights. They pass.");
        push("1. extract one branch", ["def standard(grams):", "    return 399 + 50 * (grams // 1000)", "", "def cost(method, grams):", '    if method == "pickup":', "        return 0", '    elif method == "standard":', "        return standard(grams)", '    elif method == "express":', "        return 999 + 80 * (grams // 1000)"],
            { 0: "is-act", 1: "is-act", 7: "is-act" }, "Move <b>one</b> branch into its own function and call it. Nothing else changes. Run the tests, then commit.");
        push("2. extract the others", ["def pickup(grams):", "    return 0", "def standard(grams):", "    return 399 + 50 * (grams // 1000)", "def express(grams):", "    return 999 + 80 * (grams // 1000)", "", "def cost(method, grams):", '    if method == "pickup": return pickup(grams)', '    elif method == "standard": return standard(grams)', '    elif method == "express": return express(grams)'],
            { 0: "is-act", 1: "is-act", 4: "is-act", 5: "is-act", 8: "is-act", 10: "is-act" }, "Repeat for the other two. The chain now only <b>chooses</b>, and the functions only <b>calculate</b>. All three have the same shape, and that's the strategy interface.");
        push("3. add the table", ["SHIPPING = {", '    "pickup": pickup,', '    "standard": standard,', '    "express": express,', "}", "", "def cost(method, grams):", '    if method == "pickup": return pickup(grams)', '    elif method == "standard": return standard(grams)', '    elif method == "express": return express(grams)'],
            { 0: "is-act", 1: "is-act", 2: "is-act", 3: "is-act", 4: "is-act" }, "Add a table from name to function. Nobody uses it yet, so this step can't break anything.");
        push("4. switch over", ["SHIPPING = {", '    "pickup": pickup,', '    "standard": standard,', '    "express": express,', "}", "", "def cost(method, grams):", "    return SHIPPING[method](grams)"],
            { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 7: "is-act" }, "Replace the chain with a lookup. This is the only risky line in the whole refactoring, and the tests check it at once.", "tests: 1 failed, 11 passed");
        frames[frames.length - 1].stage = frames[frames.length - 1].stage.replace('chip is-done">tests: 1 failed', 'chip is-out" style="text-decoration:none">tests: 1 failed');
        push("4b. fix, still small", ["def cost(method, grams):", "    if method not in SHIPPING:", "        return None   # the old code fell off the end", "    return SHIPPING[method](grams)"],
            { 1: "is-act", 2: "is-act" }, "A test for an unknown method failed. The old chain returned <code>None</code>, and the table raises <code>KeyError</code>. A refactoring keeps behaviour, so keep the <code>None</code>. Raising a proper error is a good idea, in a <b>separate</b> commit.");
        push("5. now add the feature", ["SHIPPING = {", '    "pickup": pickup,', '    "standard": standard,', '    "express": express,', '    "drone": drone,', "}"],
            { 4: "is-act" }, "The new method is one function and one line. This is a behaviour change, so it gets its own commit and its own tests.", "tests: 14 passed");
        push("finished", ["# 6 small commits, each one safe to release", "# the pattern arrived in step 3, and nobody had to plan it"], {},
            "<b>Conclusion.</b> Small steps with green tests mean you always know <b>which</b> line broke something, and you can stop after any step with working code.", "tests: 14 passed");
        return frames;
    },
};

/* ---- Contract tests ---- */

VIZ["contract-tests"] = {
    title: "One test suite, two implementations",
    legend: [["lg-done", "keeps the contract"], ["lg-out", "breaks the contract"], ["lg-act", "running now"], ["lg-idle", "waiting"]],
    build() {
        const W = 860;
        const H = 330;
        const nodes = {
            Suite: { x: 30, y: 130, w: 200, h: 56, label: "contract suite", sub: "3 rules" },
            Fake: { x: 350, y: 40, w: 190, h: 50, label: "in-memory fake" },
            Real: { x: 350, y: 220, w: 190, h: 50, label: "SQL store" },
            Others: { x: 640, y: 40, w: 200, h: 50, label: "400 fast tests" },
        };
        const edges = [{ a: "Suite", b: "Fake" }, { a: "Suite", b: "Real" }, { a: "Others", b: "Fake", label: "rely on" }];
        const frames = [];
        const push = (n, e, sub, note, cap = "") => frames.push({ stage: scene(W, H, nodes, edges, { n, e, sub, caps: [[W / 2, 316, cap]] }), note });
        push({}, {}, {}, "Hundreds of fast tests use an in-memory <b>fake</b> instead of the database. They're only worth something if the fake behaves like the real store.");
        push({ Suite: "n-act" }, {}, {}, "Write down the promises that callers rely on, as tests against the <b>interface</b>. They never mention a concrete class.", "get after put returns the value \u00b7 a missing key raises KeyNotFound \u00b7 put overwrites");
        push({ Suite: "n-act", Real: "n-done" }, { "Suite>Real": "e-done" }, { Real: "3 of 3" }, "Run the suite against the real store, with a throw-away database. All three rules hold.");
        push({ Suite: "n-act", Real: "n-done", Fake: "n-out" }, { "Suite>Fake": "e-act" }, { Real: "3 of 3", Fake: "2 of 3" }, "Run the <b>same</b> suite against the fake. One rule fails: for a missing key the fake returns <code>None</code> instead of raising an error.", "rule 2 failed: expected KeyNotFound, got None");
        push({ Fake: "n-out", Others: "n-out" }, { "Others>Fake": "e-act" }, { Fake: "lies about missing keys", Others: "all green, but wrong" }, "Look at what that means. All 400 tests were green while production crashed on missing keys. <b>The fake was lying to them.</b>");
        push({ Suite: "n-act", Real: "n-done", Fake: "n-done" }, { "Suite>Fake": "e-done", "Suite>Real": "e-done" }, { Real: "3 of 3", Fake: "3 of 3" }, "Fix the fake. Now both implementations keep the same promises.");
        push({ Fake: "n-done", Others: "n-act" }, { "Others>Fake": "e-done" }, { Fake: "3 of 3", Others: "2 now fail: real bugs" }, "Two of the 400 tests fail now. They found real code that never handled a missing key.");
        push({ Suite: "n-done", Fake: "n-done", Real: "n-done", Others: "n-done" }, { "Suite>Fake": "e-done", "Suite>Real": "e-done", "Others>Fake": "e-done" }, {}, "<b>Conclusion.</b> A contract suite runs against <b>every</b> implementation. It keeps the fake honest, and that makes every test that uses the fake trustworthy.");
        return frames;
    },
};

/* ---- 16. Reading a sequence diagram ---- */

VIZ["sequence-read"] = {
    title: "Reading a sequence diagram: client asks Checkout for a total",
    legend: [["lg-act", "running now"], ["lg-cmp", "waiting for an answer"], ["lg-done", "returned"], ["lg-idle", "not involved yet"]],
    build() {
        const xs = [130, 430, 730];
        const names = ["client", "Checkout", "ShippingRule"];
        // [from, to, y, label, is this a return]
        const msgs = [
            [0, 1, 100, "1. total(cart)", false],
            [1, 2, 150, "2. cost(cart)", false],
            [2, 1, 205, "3. returns 4.80", true],
            [1, 0, 260, "4. returns 46.80", true],
        ];
        const draw = (states, count, current, caption) => {
            let s = "";
            xs.forEach((x, i) => {
                s += `<line x1="${x}" y1="56" x2="${x}" y2="280" class="e-idle" stroke-dasharray="4 6"/>`;
                s += boxHTML(x - 84, 14, 168, 40, names[i], states[i] || "n-idle");
            });
            msgs.slice(0, count).forEach(([from, to, y, label, back], i) => {
                const dir = xs[to] > xs[from] ? 1 : -1;
                const state = i === current ? "e-act" : "e-done";
                const x1 = xs[from] + 4 * dir;
                const x2 = xs[to] - 6 * dir;
                if (back) {
                    s += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="${state}" stroke-dasharray="7 5"/>`;
                    s += pathHTML(`M${x2 - 9 * dir} ${y - 5} L${x2} ${y} L${x2 - 9 * dir} ${y + 5}`, state);
                } else {
                    s += arrowHTML(x1, y, x2, y, state);
                }
                s += capHTML((x1 + x2) / 2, y - 9, label);
            });
            if (caption) s += headlineHTML(430, 302, caption);
            return svgHTML(860, 312, s);
        };
        const frames = [];
        const push = (states, count, current, caption, note) => frames.push({ stage: draw(states, count, current, caption), note });
        push([], 0, -1, "", "Three objects, three <b>lifelines</b>: <code>client</code>, <code>Checkout</code> and <code>ShippingRule</code>. Time runs from the top to the bottom.");
        push(["n-act"], 0, -1, "cart is ready", "The <code>client</code> has a <code>cart</code> and wants to know the total.");
        push(["n-cmp", "n-act"], 1, 0, "", "A <b>solid</b> arrow is a call. Message 1, <code>total(cart)</code>, goes to <code>Checkout</code>, and the client now waits.");
        push(["n-cmp", "n-act"], 1, -1, "cart items: 42.00", "<code>Checkout</code> adds up the items: <code>42.00</code>. It does not know the shipping rules.");
        push(["n-cmp", "n-cmp", "n-act"], 2, 1, "", "Message 2, <code>cost(cart)</code>. <code>Checkout</code> calls <code>ShippingRule</code> and waits, so two objects are now waiting.");
        push(["n-cmp", "n-cmp", "n-act"], 2, -1, "shipping = 4.80", "Only <code>ShippingRule</code> is working. It works out the shipping cost: <code>4.80</code>.");
        push(["n-cmp", "n-act", "n-done"], 3, 2, "", "A <b>dashed</b> arrow is a return. <code>4.80</code> goes back to <code>Checkout</code>, which was waiting for it.");
        push(["n-cmp", "n-act", "n-done"], 3, -1, "42.00 + 4.80 = 46.80", "<code>Checkout</code> adds the two numbers: <code>46.80</code>.");
        push(["n-act", "n-done", "n-done"], 4, 3, "", "Message 4 returns <code>46.80</code> to the <code>client</code>. The calls finish in the reverse order they started.");
        push(["n-done", "n-done", "n-done"], 4, -1, "read top to bottom: who calls whom, in what order", "<b>Conclusion.</b> Read a sequence diagram from the top down. Solid arrows are calls, dashed arrows are returns, and an object waits until its own call comes back.");
        return frames;
    },
};

/* ---- 32. Null Object and Value Object ---- */

VIZ["null-object-money"] = {
    title: "checkout_total: a real discount, then a do-nothing discount",
    legend: [["lg-act", "running now"], ["lg-done", "result"], ["lg-out", "rejected"], ["lg-idle", "unchanged"]],
    build() {
        const frames = [];
        const push = (call, discount, objects, result, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("call", [call]),
                    rowHTML("discount", [discount]),
                    rowHTML("Money objects", objects.length ? objects : [{ t: "none yet", c: "" }]),
                    rowHTML("result", [result])
                ),
                note,
            });
        const price = (c) => ({ t: "price: 80.00 GBP", c });
        const none = { t: "not decided", c: "" };
        push({ t: "Money(Decimal(\"80\"), \"GBP\")", c: "is-act" }, none, [], none,
            "A <b>Value Object</b> checks itself when it is built. <code>\"GBP\"</code> is three capital letters, so it is accepted.");
        push({ t: "checkout_total(price, PercentOff(25))", c: "is-act" }, { t: "PercentOff(25)", c: "is-act" }, [price("is-done")], none,
            "The price is now <code>80.00 GBP</code>, and it can never change. The caller passes a real discount.");
        push({ t: "discount.apply(price)", c: "is-act" }, { t: "PercentOff(25)", c: "is-act" }, [price(""), { t: "price.times(0.25) = 20.00 GBP", c: "is-act" }], none,
            "<code>PercentOff.apply</code> first works out a quarter of the price: a new <code>Money</code> of <code>20.00 GBP</code>.");
        push({ t: "price - 20.00 GBP", c: "is-act" }, { t: "PercentOff(25)", c: "is-done" }, [price(""), { t: "20.00 GBP", c: "" }, { t: "new: 60.00 GBP", c: "is-done" }], { t: "60.00 GBP", c: "is-done" },
            "Subtracting returns a <b>new</b> object, <code>60.00 GBP</code>. The old <code>80.00 GBP</code> is untouched.");
        push({ t: "checkout_total(price)", c: "is-act" }, { t: "NoDiscount() by default", c: "is-act" }, [price("")], none,
            "Second call, no discount given. The default is not <code>None</code> but a <b>Null Object</b>, <code>NoDiscount()</code>.");
        push({ t: "discount.apply(price)", c: "is-act" }, { t: "NoDiscount", c: "is-done" }, [price("is-done")], { t: "80.00 GBP", c: "is-done" },
            "The same line runs as before. <code>NoDiscount.apply</code> just returns the price, so there is no <code>if discount is not None</code>.");
        push({ t: "Money(\"10\", \"GBP\") == Money(\"10.00\", \"GBP\")", c: "is-act" }, none, [{ t: "10.00 GBP", c: "is-act" }, { t: "10.00 GBP", c: "is-act" }], { t: "True", c: "is-done" },
            "Two separate objects with the same values are <b>equal</b>. A Value Object is defined only by its values.");
        push({ t: "Money(Decimal(\"5\"), \"gbp\")", c: "is-out" }, none, [], { t: "ValueError: bad currency 'gbp'", c: "is-out" },
            "Lower case fails the check in <code>__post_init__</code>. An invalid <code>Money</code> never exists.");
        push({ t: "10.00 GBP + 10.00 USD", c: "is-out" }, none, [{ t: "10.00 GBP", c: "" }, { t: "10.00 USD", c: "" }], { t: "ValueError: can't combine GBP and USD", c: "is-out" },
            "Adding pounds to dollars is refused at once, so a wrong total cannot travel through the program.");
        push({ t: "discount.apply(price)", c: "is-done" }, { t: "always an object", c: "is-done" }, [{ t: "always valid", c: "is-done" }], { t: "no None checks", c: "is-done" },
            "<b>Conclusion.</b> A Null Object removes the <code>None</code> checks, and a Value Object removes bad values. Use a Null Object only when doing nothing is truly correct.");
        return frames;
    },
};

/* ---- 35. Speculative generality ---- */

VIZ["remove-layers"] = {
    title: "Sending one welcome email: remove the layers nobody needs",
    legend: [["lg-act", "running now"], ["lg-out", "speculative layer"], ["lg-done", "does real work"], ["lg-idle", "not involved yet"]],
    build() {
        const W = 860;
        const H = 270;
        const nodes = {
            App: { x: 20, y: 30, w: 160, h: 46, label: "caller" },
            Prov: { x: 250, y: 30, w: 200, h: 46, label: "FactoryProvider" },
            Fac: { x: 540, y: 30, w: 200, h: 46, label: "Factory" },
            Iface: { x: 250, y: 140, w: 200, h: 46, label: "Strategy", iface: true },
            Email: { x: 540, y: 140, w: 200, h: 46, label: "EmailStrategy" },
            Smtp: { x: 20, y: 140, w: 160, h: 46, label: "smtp.send" },
        };
        const edges = [
            { a: "App", b: "Prov" },
            { a: "Prov", b: "Fac" },
            { a: "Fac", b: "Email" },
            { a: "Email", b: "Iface", dash: true },
            { a: "Email", b: "Smtp", id: "send", off: 0, hide: true },
            { a: "App", b: "Smtp" },
        ];
        // The long Email -> smtp.send call runs under the interface box, so it is drawn as its own path.
        const frames = [];
        const push = (n, e, send, caption, note) => {
            let svg = scene(W, H, nodes, edges.filter((x) => !x.hide), { n, e: { "App>Smtp": "hide", ...e }, caps: [[430, 260, caption]] });
            if (send) svg = svg.replace("</svg>", `${pathHTML("M640 186 L640 222 L100 222 L100 192", send)}${pathHTML("M95 201 L100 192 L105 201", send)}</svg>`);
            frames.push({ stage: svg, note });
        };
        push({}, {}, "", "goal: send \"Welcome!\"", "The requirement is one sentence: send a welcome email. The code has <b>four types</b> around it.");
        push({ App: "n-act", Prov: "n-act" }, { "App>Prov": "e-act" }, "", "Provider.get()", "Hop 1. The caller asks <code>NotificationStrategyFactoryProvider.get()</code> for a factory.");
        push({ App: "n-done", Prov: "n-done", Fac: "n-act" }, { "Prov>Fac": "e-act" }, "", ".create(\"email\")", "Hop 2. The factory gets the string <code>\"email\"</code>, the only kind that has ever existed.");
        push({ App: "n-done", Fac: "n-act", Email: "n-act" }, { "Fac>Email": "e-act" }, "", "returns an EmailNotificationStrategy", "Hop 3. It builds an <code>EmailNotificationStrategy</code>, typed as the <code>NotificationStrategy</code> interface, which has one implementation.");
        push({ App: "n-done", Email: "n-act", Smtp: "n-done" }, {}, "e-act", ".send(user, \"Welcome!\")", "Hop 4. Only now does something happen: <code>smtp.send(user.email, message)</code>.");
        push({ Prov: "n-out", Smtp: "n-done" }, {}, "e-idle", "what breaks if we delete it?", "Review question for each layer. The provider only holds a factory: the caller could receive <code>smtp</code> directly. Speculative.");
        push({ Prov: "hide", Fac: "n-out", Smtp: "n-done" }, {}, "e-idle", "a factory with one product", "Provider deleted. The factory chooses between one option, so there is no choice to make.");
        push({ Prov: "hide", Fac: "hide", Iface: "n-out", Email: "n-out", Smtp: "n-done" }, {}, "e-idle", "an interface with one implementation", "Factory deleted. The interface and its single class only pass the call on to <code>smtp.send</code>.");
        push({ App: "n-done", Prov: "hide", Fac: "hide", Iface: "hide", Email: "hide", Smtp: "n-done" }, { "App>Smtp": "e-done" }, "", "send_welcome(smtp, user)", "What is left is one function, <code>send_welcome(smtp, user)</code>. Same email, no hops in between.");
        push({ App: "n-done", Prov: "hide", Fac: "hide", Iface: "hide", Email: "hide", Smtp: "n-done" }, { "App>Smtp": "e-done" }, "", "add the seam when SMS arrives",
            "<b>Conclusion.</b> Delete layers that have no second case. When SMS really arrives, add a <code>Notifier</code> then, with two real implementations.");
        return frames;
    },
};

/* ---- 39. Working through a design question ---- */

VIZ["design-walkthrough"] = {
    title: "Design question: a user uploads a photo, three sizes appear",
    legend: [["lg-act", "focus"], ["lg-cmp", "likely to change"], ["lg-done", "added or settled"], ["lg-out", "must be edited"], ["lg-idle", "existing"]],
    build() {
        const W = 860;
        const H = 270;
        const nodes = {
            Job: { x: 40, y: 80, w: 200, h: 50, label: "UploadJob" },
            Seam: { x: 340, y: 80, w: 200, h: 50, label: "Resizer", iface: true },
            Jpeg: { x: 640, y: 20, w: 180, h: 46, label: "JpegResizer" },
            Png: { x: 640, y: 95, w: 180, h: 46, label: "PngResizer" },
            Webp: { x: 640, y: 170, w: 180, h: 46, label: "WebpResizer" },
        };
        const edges = [
            { a: "Job", b: "Seam" },
            { a: "Jpeg", b: "Seam", dash: true },
            { a: "Png", b: "Seam", dash: true },
            { a: "Webp", b: "Seam", dash: true },
        ];
        const hidden = { Seam: "hide", Jpeg: "hide", Png: "hide", Webp: "hide" };
        const frames = [];
        const push = (n, sub, caption, note, e = {}) =>
            frames.push({ stage: scene(W, H, nodes, edges, { n, sub, e, caps: [[430, 255, caption]] }), note });
        push({ ...hidden, Job: "n-idle" }, {}, "the question", "The pattern is not the first step. Start by restating the problem with one example.");
        push({ ...hidden, Job: "n-act" }, { Job: "photo -> 3 sizes" }, "1. restate, and ask what is out of scope", "Step 1. <code>photo.jpg</code> goes in; small, medium and large come out. Video is out of scope.");
        push({ ...hidden, Job: "n-cmp" }, { Job: "new formats?" }, "2. list what will change: formats, providers, steps", "Step 2. Ask which change is most likely. Here the answer is <b>new image formats</b>.");
        push({ ...hidden, Job: "n-act" }, { Job: "if jpg ... elif png ..." }, "3. the simplest version first", "Step 3. One <code>UploadJob</code> with an <code>if</code> per format. It is short and it works.");
        push({ ...hidden, Job: "n-out" }, { Job: "elif webp ..." }, "what hurts when WebP arrives?", "Say what would hurt: every new format means editing <code>UploadJob</code>, the code that already works.");
        push({ Job: "n-idle", Seam: "n-done", Jpeg: "n-done", Png: "n-done", Webp: "hide" }, { Job: "Context", Seam: "Strategy" }, "4. put a seam there and name the roles",
            "Step 4. <code>Resizer</code> is the <b>Strategy</b> and <code>UploadJob</code> is the <b>Context</b>. The name comes only now.", { "Job>Seam": "e-done" });
        push({ Webp: "n-done" }, { Job: "not edited", Seam: "Strategy" }, "5. walk one change: add WebP", "Step 5. To add WebP, write <b>one class</b>, <code>WebpResizer</code>.", { "Webp>Seam": "e-act" });
        push({ Job: "n-done", Webp: "n-done" }, { Job: "1 line: \"webp\"", Seam: "Strategy" }, "and register it with one line", "Then add <b>one line</b> that maps <code>\"webp\"</code> to the new class. Nothing else changes.", { "Job>Seam": "e-done", "Webp>Seam": "e-done" });
        push({ Jpeg: "n-cmp", Png: "n-cmp", Webp: "n-cmp" }, { Seam: "one more hop to read" }, "6. say the cost, and what you left out", "Step 6. The cost: more files to open. Left out: a plugin system, because nobody has asked for one.");
        push({ Job: "n-done", Seam: "n-done", Jpeg: "n-done", Png: "n-done", Webp: "n-done" }, {}, "restate, change, simple, seam, prove, cost",
            "<b>Conclusion.</b> Find the likely change first, then put the seam exactly there. The pattern name comes <b>fourth</b>, not first.");
        return frames;
    },
};
/* ---- Case study: the relay crashes and repeats ---- */

VIZ["case-notify-relay"] = {
    title: "The relay dies after sending, and the repeat does no harm",
    legend: [["lg-act", "running now"], ["lg-done", "done"], ["lg-out", "crash or ignored"], ["lg-idle", "waiting"]],
    build() {
        const frames = [];
        const c = (t, k = "") => ({ t, c: k });
        const push = (order, outbox, relay, provider, inbox, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("orders", [order]),
                    rowHTML("outbox", [outbox]),
                    rowHTML("relay", [relay]),
                    rowHTML("provider keys", [provider]),
                    rowHTML("inbox", inbox)
                ),
                note,
            });
        const none = c("empty");
        const mail = c("A-1 paid", "is-done");
        const key = c("evt-7:email", "is-done");
        push(c("A-1 new"), none, c("idle"), none, [none], "Start. Order <code>A-1</code> is not paid yet, and there is nothing to send.");
        push(c("A-1 paid", "is-act"), c("evt-7 unsent", "is-act"), c("idle"), none, [none], "One transaction marks the order as paid <b>and</b> adds the row <code>evt-7</code>. Both happen or neither does.");
        push(c("A-1 paid"), c("evt-7 unsent", "is-act"), c("reads evt-7", "is-act"), none, [none], "The relay picks up the unsent row. The checkout has already answered the customer.");
        push(c("A-1 paid"), c("evt-7 unsent"), c("send, key evt-7:email", "is-act"), c("evt-7:email", "is-act"), [none], "The relay sends with the key <code>evt-7:email</code>. The provider has not seen it before.");
        push(c("A-1 paid"), c("evt-7 unsent"), c("waits for the answer"), key, [mail], "The provider stores the key and delivers one email.");
        push(c("A-1 paid"), c("evt-7 unsent", "is-out"), c("CRASH", "is-out"), key, [mail], "The relay dies <b>before</b> it marks the row. The database still says unsent.");
        push(c("A-1 paid"), c("evt-7 unsent", "is-act"), c("restarted", "is-act"), key, [mail], "After the restart, the relay finds the same row. It cannot know whether the email left.");
        push(c("A-1 paid"), c("evt-7 unsent"), c("send, key evt-7:email", "is-act"), c("evt-7:email seen", "is-act"), [mail], "It sends again with the <b>same</b> key. A new random key here would break the protection.");
        push(c("A-1 paid"), c("evt-7 unsent"), c("gets OK"), c("repeat ignored", "is-out"), [mail], "The provider knows the key, so it answers OK and delivers nothing. The inbox still holds one email.");
        push(c("A-1 paid"), c("evt-7 sent", "is-done"), c("marks the row", "is-done"), key, [mail], "Now the relay marks the row as sent. Later runs skip it.");
        push(c("A-1 paid", "is-done"), c("evt-7 sent", "is-done"), c("idle"), key, [c("exactly 1 email", "is-done")],
            "<b>Conclusion.</b> The outbox sends <b>at least once</b>. A stable idempotency key, honoured by the receiver, turns the repeat into nothing.");
        return frames;
    },
};

/* ---- question animations, batch 1 ---- */

VIZ["q-1-classify-intent"] = {
    title: "Six everyday lines: name each pattern by its intent",
    legend: [["lg-act", "line being read"], ["lg-done", "classified"], ["lg-cmp", "not a GoF pattern"]],
    build() {
        const src = [
            "orders.sort(key=...)",
            "@functools.lru_cache",
            "for line in open(...):",
            "button.bind(..., on_click)",
            "logging.getLogger(\"payments\")",
            "with db.transaction():",
        ];
        const names = ["Strategy", "Decorator + Proxy", "Iterator", "Observer", "Multiton", "Execute Around"];
        const frames = [];
        const push = (act, done, note) => {
            const marks = {};
            for (let i = 0; i < done; i++) marks[i] = i === 5 ? "is-cmp" : "is-done";
            if (act >= 0) marks[act] = "is-act";
            const items = names.slice(0, done).map((n, i) => ({ text: `${i + 1}  ${n}`, cls: i === 5 ? "is-cmp" : "is-done" }));
            frames.push({ stage: stackHTML(codeHTML(src, marks), panesHTML([{ title: "intent", items, empty: "nothing named yet" }])), note });
        };
        push(-1, 0, "Six lines of ordinary code. Classify each one by what it is <b>for</b>, not by how its syntax looks.");
        push(0, 1, "Line 1 passes a swappable ordering rule into <code>sort</code>. A swappable algorithm is <b>Strategy</b>.");
        push(1, 2, "Line 2 wraps the function, keeps its signature and adds caching: <b>Decorator</b>. It also decides whether the real function runs, so it is a caching <b>Proxy</b>.");
        push(2, 3, "Line 3 walks a file without knowing how it is stored: <b>Iterator</b>.");
        push(3, 4, "Line 4 registers a callback that runs when something happens: <b>Observer</b>.");
        push(4, 5, "Line 5 returns the same logger for the same name. That is a keyed registry of shared instances, a <b>Multiton</b>, close to Flyweight.");
        push(5, 6, "Line 6 wraps setup and teardown around a block. This is the <b>Execute Around</b> idiom (RAII), not one of the GoF patterns.");
        push(-1, 6, "<b>Conclusion.</b> You already use patterns every day. Their names let you talk about them and notice when a design is missing one.");
        return frames;
    },
};

VIZ["q-2-ask-dont-dig"] = {
    title: "order.customer.address.country: stop digging",
    legend: [["lg-act", "asking now"], ["lg-cmp", "shape the line knows"], ["lg-done", "answer returned"], ["lg-out", "breaks"]],
    build() {
        const W = 520;
        const nodes = {
            caller: { x: 10, y: 20, w: 130, h: 46, label: "caller" },
            order: { x: 195, y: 20, w: 130, h: 46, label: "Order" },
            customer: { x: 380, y: 20, w: 130, h: 46, label: "Customer" },
            address: { x: 380, y: 140, w: 130, h: 46, label: "Address" },
            vat: { x: 195, y: 140, w: 130, h: 46, label: "VAT table" },
        };
        const edges = [
            { a: "caller", b: "order", id: "c-o" },
            { a: "order", b: "customer", id: "o-c" },
            { a: "customer", b: "address", id: "c-a" },
            { a: "order", b: "vat", id: "o-v" },
            { a: "caller", b: "customer", id: "x-c" },
            { a: "caller", b: "address", id: "x-a" },
        ];
        const off = { "c-o": "hide", "o-c": "hide", "c-a": "hide", "o-v": "hide", "x-c": "hide", "x-a": "hide" };
        const frames = [];
        const push = (n, e, cap, note, sub = {}) =>
            frames.push({ stage: scene(W, 240, nodes, edges, { n, e: { ...off, ...e }, sub, caps: cap ? [[W / 2, 225, cap]] : [] }), note });
        push({}, {}, "net = 100, country = DE", "An <code>Order</code> has a <code>Customer</code>, who has an <code>Address</code> with country <code>DE</code>. The caller wants the total with VAT.");
        push({ caller: "n-act", order: "n-cmp", customer: "n-cmp", address: "n-cmp" }, { "c-o": "e-act", "x-c": "e-act", "x-a": "e-act" }, "order.customer.address.country", "The chain reaches through every object. One line now knows the shape of four classes.");
        push({ caller: "n-out", address: "n-out" }, { "c-o": "e-idle", "x-c": "e-idle", "x-a": "e-idle" }, "rename a field: every such line breaks", "Rename a field in <code>Address</code>, or give a customer two addresses, and this line breaks along with every line like it.");
        push({ caller: "n-act", order: "n-act" }, { "c-o": "e-act" }, "order.total()", "Fix it: ask the nearest object for what you actually want. The caller calls <code>order.total()</code> and nothing else.");
        push({ order: "n-act", customer: "n-act" }, { "c-o": "e-done", "o-c": "e-act" }, "customer.tax_country()", "<code>Order</code> asks its direct collaborator, <code>Customer</code>, for the tax country.");
        push({ customer: "n-act", address: "n-act" }, { "c-o": "e-done", "o-c": "e-done", "c-a": "e-act" }, "address.country", "Only <code>Customer</code> knows the country is stored in its <code>Address</code>. It returns <code>DE</code>.");
        push({ order: "n-act", vat: "n-act" }, { "c-o": "e-done", "o-c": "e-done", "c-a": "e-done", "o-v": "e-act" }, "VAT[\"DE\"] = 0.19", "Back in <code>Order</code>, the country is looked up in <code>VAT</code>: the rate for <code>DE</code> is <code>0.19</code>.");
        push({ caller: "n-done", order: "n-done" }, { "c-o": "e-done", "o-c": "e-done", "c-a": "e-done", "o-v": "e-done" }, "100 x (1 + 0.19) = 119.00", "<code>total()</code> returns <code>119.00</code>. The caller never saw a customer or an address.");
        push({ order: "n-done", customer: "n-done", address: "n-done" }, { "c-o": "e-idle", "o-c": "e-idle", "c-a": "e-idle" }, "each object talks to its neighbour", "<b>Conclusion.</b> Talk to your direct collaborators, not their insides (Law of Demeter). Chains over plain data or fluent chains are still fine.");
        return frames;
    },
};

VIZ["q-3-mixin-mro"] = {
    title: "Invoice().save(): following super() along the MRO",
    legend: [["lg-act", "running"], ["lg-cmp", "waiting on super()"], ["lg-done", "returned"]],
    build() {
        const order = ["Invoice", "Validated", "Audited", "Model"];
        const frames = [];
        const push = (marks, result, note) => {
            const items = order.map((t, i) => ({ text: t, cls: marks[i] || "" }));
            frames.push({ stage: panesHTML([{ title: "MRO (top runs first)", items }, { title: "result so far", items: result, empty: "nothing yet" }]), note });
        };
        push({}, [], "<code>class Invoice(Validated, Audited, Model)</code>. <code>Invoice.__mro__</code> prints this list, followed by <code>object</code>.");
        push({ 0: "is-act" }, [], "<code>Invoice().save()</code> looks along the list. <code>Invoice</code> defines no <code>save()</code> of its own.");
        push({ 1: "is-act" }, [], "The next class with <code>save()</code> is <code>Validated</code>. The first mixin in the header is the outermost layer.");
        push({ 1: "is-cmp", 2: "is-act" }, [], "<code>Validated</code> calls <code>super().save()</code>. That means the next class in the list, <code>Audited</code>, not its parent.");
        push({ 1: "is-cmp", 2: "is-cmp", 3: "is-act" }, [], "<code>Audited</code> calls <code>super().save()</code> too, which reaches <code>Model</code>.");
        push({ 1: "is-cmp", 2: "is-cmp", 3: "is-done" }, ["write row"], "<code>Model.save()</code> returns <code>[\"write row\"]</code>.");
        push({ 1: "is-cmp", 2: "is-done", 3: "is-done" }, ["audit", "write row"], "<code>Audited</code> puts <code>\"audit\"</code> in front of what it got back.");
        push({ 1: "is-done", 2: "is-done", 3: "is-done" }, ["validate", "audit", "write row"], "<code>Validated</code> puts <code>\"validate\"</code> in front. This list is what gets printed.");
        push({ 1: "is-done", 2: "is-done" }, ["validate", "audit", "write row"], "<b>Conclusion.</b> The order is the class's MRO, visible in the class header. Print <code>__mro__</code> instead of guessing.");
        return frames;
    },
};

VIZ["q-4-promise-cache"] = {
    title: "Two first requests, one connection",
    legend: [["lg-act", "running"], ["lg-cmp", "awaiting"], ["lg-done", "connected"], ["lg-out", "problem"]],
    build() {
        const frames = [];
        const push = (a, b, cache, conns, note) =>
            frames.push({
                stage: stackHTML(
                    panesHTML([{ title: "request A", items: [a] }, { title: "request B", items: [b] }]),
                    panesHTML([{ title: "cached", items: [cache] }, { title: "connections", items: conns, empty: "none" }])),
                note,
            });
        const t = (text, cls) => ({ text, cls });
        const idle = t("not here yet");
        push(idle, idle, t("_db_task: None"), [], "The service starts with no connection. Two requests are about to arrive together.");
        push(t("client is None", "is-act"), t("client is None", "is-act"), t("client: None"), [], "Naive version: both check <code>if (!client)</code> before either connect finishes, and both see nothing.");
        push(t("await connect()", "is-cmp"), t("await connect()", "is-cmp"), t("client: None"), [t("pool 1", "is-out"), t("pool 2", "is-out")], "Both call <code>connect()</code>. There are now two pools, and one of them is never closed. That is the race.");
        push(t("_db_task None", "is-act"), idle, t("_db_task: None"), [], "Fixed version, replayed from the start: A finds <code>_db_task</code> empty.");
        push(t("creates task", "is-act"), idle, t("_db_task: pending", "is-cmp"), [t("pool 1", "is-cmp")], "A stores the <b>in-flight</b> task first, before awaiting anything. Cache the promise, not the result.");
        push(t("await task", "is-cmp"), t("task exists", "is-act"), t("_db_task: pending", "is-cmp"), [t("pool 1", "is-cmp")], "B arrives while the connection is still opening. It finds the task and does not connect again.");
        push(t("await task", "is-cmp"), t("await task", "is-cmp"), t("_db_task: pending", "is-cmp"), [t("pool 1", "is-cmp")], "Both requests now await the same task.");
        push(t("got db", "is-done"), t("got db", "is-done"), t("_db_task: done", "is-done"), [t("pool 1", "is-done")], "The handshake finishes and both receive the same object: <code>a is b</code>.");
        push(t("gets error", "is-out"), t("gets error", "is-out"), t("_db_task: None", "is-act"), [], "If the attempt had failed instead, the cache is cleared, so the next caller retries rather than inheriting the old error.");
        push(t("got db", "is-done"), t("got db", "is-done"), t("one shared task", "is-done"), [t("pool 1", "is-done")], "<b>Conclusion.</b> Share the pending connect, not the finished client, and drop it on failure. That gives lazy creation with no race.");
        return frames;
    },
};

VIZ["q-5-captive-dependency"] = {
    title: "A singleton that captures a request's session",
    legend: [["lg-act", "in use"], ["lg-done", "safe"], ["lg-out", "stale or rejected"], ["lg-cmp", "held reference"]],
    build() {
        const W = 520;
        const nodes = {
            r1: { x: 10, y: 20, w: 140, h: 46, label: "request 1" },
            r2: { x: 10, y: 160, w: 140, h: 46, label: "request 2" },
            cache: { x: 190, y: 90, w: 140, h: 46, label: "PricingCache", sub: "singleton" },
            u1: { x: 370, y: 20, w: 140, h: 46, label: "UnitOfWork 1", sub: "scoped" },
            u2: { x: 370, y: 160, w: 140, h: 46, label: "UnitOfWork 2", sub: "scoped" },
        };
        const edges = [
            { a: "r1", b: "cache", id: "a" },
            { a: "r2", b: "cache", id: "b" },
            { a: "cache", b: "u1", id: "h1" },
            { a: "cache", b: "u2", id: "h2" },
        ];
        const frames = [];
        const push = (n, e, cap, note, label = {}, sub = {}) =>
            frames.push({ stage: scene(W, 260, nodes, edges, { n: { r2: "hide", u1: "hide", u2: "hide", ...n }, e: { a: "hide", b: "hide", h1: "hide", h2: "hide", ...e }, label, sub, caps: cap ? [[W / 2, 250, cap]] : [] }), note });
        push({ r1: "n-idle" }, {}, "", "<code>PricingCache</code> is registered as a singleton, but its constructor asks for a per-request <code>UnitOfWork</code>.");
        push({ r1: "n-act", cache: "n-act", u1: "n-act" }, { a: "e-act", h1: "e-act" }, "built once", "Request 1 comes in. The singleton is created now and receives request 1's session.");
        push({ r1: "n-done", u1: "n-out" }, { h1: "e-idle" }, "request 1 has ended", "Request 1 finishes. Its session is closed, but the singleton still holds it: a <b>captive dependency</b>.", {}, { u1: "closed" });
        push({ r1: "hide", r2: "n-act", cache: "n-act", u1: "n-out", u2: "n-cmp" }, { b: "e-act", h1: "e-act" }, "stale data or \"session is closed\"", "Request 2 has its own session, yet the cache talks through request 1's. Data can even leak between users.", {}, { u1: "closed" });
        push({ r1: "hide", cache: "n-out", u1: "n-cmp" }, { h1: "e-act" }, "chain: singleton > scoped: fail", "A container catches this while resolving: a scoped type is requested while a singleton is in the build chain, so it raises.");
        push({ r1: "hide", cache: "n-done" }, {}, "depends on: new_uow()", "The fix: <code>SafePricingCache</code> takes a <b>factory</b> instead of a session, and stores only prices.", { cache: "SafeCache" });
        push({ r1: "n-act", cache: "n-act", u1: "n-act" }, { a: "e-act", h1: "e-act" }, "fresh session for this call", "On a price lookup it calls the factory, opens a new unit of work and runs the query.", { cache: "SafeCache" });
        push({ r1: "n-done", cache: "n-done" }, {}, "price cached, session dropped", "The session is never stored. Only the price for <code>A-17</code> stays in the cache.", { cache: "SafeCache" });
        push({ r1: "hide", r2: "n-act", cache: "n-act" }, { b: "e-act" }, "A-17 served from cache", "Request 2 asks for the same price and needs no session at all.", { cache: "SafeCache" });
        push({ r1: "hide", cache: "n-done" }, {}, "long-lived holds no short-lived", "<b>Conclusion.</b> A longer-lived object must not keep a shorter-lived one. Make it scoped too, or inject a factory.", { cache: "SafeCache" });
        return frames;
    },
};

VIZ["q-6-connection-factory"] = {
    title: "Changing how connections are made, without editing HttpClient",
    legend: [["lg-act", "running"], ["lg-done", "result"], ["lg-cmp", "override or injected"]],
    build() {
        const W = 520;
        const nodes = {
            get: { x: 10, y: 80, w: 140, h: 48, label: "get()" },
            hook: { x: 190, y: 80, w: 150, h: 48, label: "create_conn" },
            conn: { x: 380, y: 80, w: 130, h: 48, label: "Connection" },
            own: { x: 190, y: 185, w: 150, h: 48, label: "override" },
        };
        const edges = [
            { a: "get", b: "hook", id: "call" },
            { a: "hook", b: "conn", id: "make" },
            { a: "get", b: "own", id: "call2" },
            { a: "own", b: "conn", id: "make2" },
        ];
        const frames = [];
        const push = (n, e, cap, note, label = {}, sub = {}) =>
            frames.push({ stage: scene(W, 270, nodes, edges, { n: { own: "hide", conn: "hide", ...n }, e: { call: "e-idle", make: "hide", call2: "hide", make2: "hide", ...e }, label, sub, caps: [[W / 2, 30, cap]] }), note });
        push({}, {}, "HttpClient", "<code>HttpClient.get()</code> never builds a connection itself. It calls <code>create_connection(host)</code>, the factory method.");
        push({ get: "n-act", hook: "n-act" }, { call: "e-act" }, "HttpClient", "A request calls the default hook.");
        push({ hook: "n-act", conn: "n-done" }, { call: "e-done", make: "e-act" }, "HttpClient", "The default returns a plain <code>Connection(host)</code> with the standard certificate store.", {}, { conn: "default CA" });
        push({ own: "n-cmp" }, {}, "CustomCaHttpClient(HttpClient)", "The team needs a custom certificate authority. They subclass and override <b>only</b> the factory method.", { own: "custom hook" });
        push({ get: "n-act", own: "n-act", hook: "n-ghost" }, { call: "hide", call2: "e-act" }, "CustomCaHttpClient", "The inherited <code>get()</code> is unchanged, but the call now lands in the override.", { own: "custom hook" });
        push({ own: "n-act", conn: "n-done", hook: "n-ghost" }, { call: "hide", call2: "e-done", make2: "e-act" }, "CustomCaHttpClient", "It returns a <code>Connection</code> that carries the custom SSL context.", { own: "custom hook" }, { conn: "custom CA" });
        push({ hook: "n-cmp" }, { call: "e-idle" }, "InjectedHttpClient(factory)", "Composition instead: pass <code>connection_factory</code> to the constructor. No subclass, and it defaults to <code>Connection</code>.", { hook: "factory" });
        push({ get: "n-act", hook: "n-act", conn: "n-done" }, { call: "e-done", make: "e-act" }, "InjectedHttpClient", "<code>get()</code> calls whatever function it was given. Each instance can get a different one.", { hook: "factory" }, { conn: "custom CA" });
        push({ get: "n-done", hook: "n-done", conn: "n-done" }, { call: "e-done", make: "e-done" }, "HttpClient source: not edited", "<b>Conclusion.</b> Inject the factory when choosing the product is the only variation. Subclass when other hooks change too.", { hook: "factory" });
        return frames;
    },
};

VIZ["q-7-immutable-builder"] = {
    title: "A shared base builder that no test can corrupt",
    legend: [["lg-act", "this step"], ["lg-done", "built / unchanged"], ["lg-out", "leaked state"]],
    build() {
        const frames = [];
        const t = (text, cls) => ({ text, cls });
        const push = (panes, note) => frames.push({ stage: panesHTML(panes.map(([title, items]) => ({ title, items, empty: "not created" }))), note });
        const defaults = ["id order-1", "status pending", "1 line: SKU-1"];
        const shipped = (cls) => ["id order-1", t("status shipped", cls), "1 line: SKU-1"];
        push([["base", []]], "Tests need an <code>Order</code> with many fields but care about only one or two of them.");
        push([["base = an_order()", defaults]], "<code>an_order()</code> starts with valid, boring defaults for every field.");
        push([["base (mutable)", shipped("is-out")], ["test A", shipped("is-act")]], "Unsafe variant: <code>with_status</code> changes <code>self</code> and returns it. Test A and the shared base are one object.");
        push([["base (mutable)", shipped("is-out")], ["test B", shipped("is-out")]], "Test B expects a pending order but gets <code>shipped</code>. The change leaked between tests.");
        push([["base", defaults]], "Safe version: each step uses <code>replace</code> and returns a <b>new</b> builder.");
        push([["base", defaults], ["test A", shipped("is-act")]], "<code>base.with_status(\"shipped\")</code> makes a copy with only the status changed.");
        push([["base", defaults], ["test A", shipped("is-done")], ["test B", ["id order-1", "status pending", t("2 lines", "is-act")]]], "Test B calls <code>base.with_line(...)</code>. It gets its own copy with a second line, still pending.");
        push([["base", [t("id order-1", "is-done"), t("status pending", "is-done"), t("1 line: SKU-1", "is-done")]], ["test A", shipped("is-done")], ["test B", ["id order-1", "status pending", t("2 lines", "is-done")]]], "<code>build()</code> creates each <code>Order</code>. The base is exactly as it started.");
        push([["Order gains a field", [t("add one default", "is-act")]], ["tests", [t("unchanged", "is-done")]]], "When <code>Order</code> gains a sixteenth field, only the builder's defaults change, not two hundred tests.");
        push([["a test says", [t("what it cares about", "is-done")]], ["builder says", [t("everything else", "is-done")]]], "<b>Conclusion.</b> Give the builder valid defaults and make every step return a new builder. Then it is short to use and safe to share.");
        return frames;
    },
};

VIZ["q-8-callback-to-await"] = {
    title: "await fetch_user(\"u-42\") over a callback library",
    legend: [["lg-act", "running"], ["lg-cmp", "waiting"], ["lg-done", "completed"]],
    build() {
        const W = 520;
        const nodes = {
            caller: { x: 10, y: 40, w: 130, h: 48, label: "caller" },
            adapter: { x: 195, y: 40, w: 130, h: 48, label: "fetch_user" },
            legacy: { x: 380, y: 40, w: 130, h: 48, label: "legacy lib" },
            future: { x: 195, y: 170, w: 130, h: 48, label: "Future" },
        };
        const edges = [
            { a: "caller", b: "adapter", id: "call" },
            { a: "adapter", b: "legacy", id: "start" },
            { a: "adapter", b: "future", id: "make" },
            { a: "legacy", b: "future", id: "settle" },
            { a: "future", b: "caller", id: "back" },
        ];
        const off = { call: "hide", start: "hide", make: "hide", settle: "hide", back: "hide" };
        const frames = [];
        const push = (n, e, cap, note, sub = {}) =>
            frames.push({ stage: scene(W, 260, nodes, edges, { n: { future: "hide", ...n }, e: { ...off, ...e }, sub, caps: [[W / 2, 250, cap]] }), note });
        push({}, {}, "goal: user = await fetch_user(id)", "The library only offers <code>legacy_fetch_user(id, on_done, on_error)</code>. Callers want to <code>await</code>.");
        push({ caller: "n-act", adapter: "n-act" }, { call: "e-act" }, "fetch_user(\"u-42\")", "The caller awaits the adapter, which has the shape modern code wants.");
        push({ caller: "n-cmp", adapter: "n-act", future: "n-act" }, { make: "e-act" }, "loop.create_future()", "The adapter creates an empty <code>Future</code> on the running event loop.", { future: "pending" });
        push({ caller: "n-cmp", adapter: "n-act", legacy: "n-act", future: "n-cmp" }, { start: "e-act" }, "pass two callbacks", "It starts the library call, with callbacks that will complete the future.", { future: "pending" });
        push({ caller: "n-cmp", adapter: "n-cmp", legacy: "n-act", future: "n-cmp" }, {}, "worker thread is busy", "The adapter awaits the future. The library works on its own thread while the event loop stays free.", { future: "pending" });
        push({ caller: "n-cmp", adapter: "n-cmp", legacy: "n-act", future: "n-cmp" }, { settle: "e-act" }, "call_soon_threadsafe(...)", "<code>on_done</code> runs on the worker thread. asyncio is not thread-safe, so it hands the result over to the loop.", { future: "pending" });
        push({ caller: "n-cmp", adapter: "n-cmp", future: "n-done" }, { settle: "e-done" }, "if not future.done(): set", "On the loop thread, <code>done()</code> is checked and the result set. A second callback would be ignored.", { future: "name Ana" });
        push({ caller: "n-done", adapter: "n-done", future: "n-done" }, { back: "e-act" }, "{'id': 'u-42', 'name': 'Ana'}", "The await resumes and the user comes back as a normal return value. <code>on_error</code> would raise here instead.", { future: "name Ana" });
        push({ caller: "n-done", adapter: "n-done" }, { call: "e-done" }, "callbacks hidden inside", "<b>Conclusion.</b> Wrap callbacks in a future and the caller just uses <code>await</code>. Guard against double calls and cross-thread calls.");
        return frames;
    },
};

VIZ["q-9-split-facade"] = {
    title: "Splitting a 40-method facade one use case at a time",
    legend: [["lg-act", "changing now"], ["lg-done", "moved"], ["lg-out", "problem"], ["lg-cmp", "temporary delegate"]],
    build() {
        const frames = [];
        const t = (text, cls) => ({ text, cls });
        const push = (callers, facade, cases, domain, note) =>
            frames.push({ stage: panesHTML([{ title: "callers use", items: callers }, { title: "CheckoutFacade", items: facade, empty: "deleted" }, { title: "use cases", items: cases, empty: "none yet" }, { title: "domain rules", items: domain, empty: "none yet" }]), note });
        const old = [t("facade")];
        push(old, [t("40 methods", "is-out"), t("3 teams edit", "is-out")], [], [], "Every new capability went into the facade, and three teams edit it every week.");
        push(old, [t("40 methods", "is-out"), t("coupon rules", "is-out")], [], [], "It also started to hold business rules, such as discount and stock policy, instead of only coordinating.");
        push(old, [t("40 methods"), t("coupon rules")], [t("PlaceOrder", "is-act")], [], "Start splitting: <code>PlaceOrder</code> becomes its own class with one public method.");
        push(old, [t("delegates place", "is-cmp"), t("the rest")], [t("PlaceOrder", "is-done")], [t("checkoutable", "is-act")], "The facade now forwards <code>place_order</code>. The rule moves into the cart: <code>ensure_checkoutable()</code>.");
        push(old, [t("delegates place", "is-cmp"), t("delegates cancel", "is-cmp"), t("the rest")], [t("PlaceOrder", "is-done"), t("CancelOrder", "is-act")], [t("checkoutable", "is-done"), t("can cancel", "is-act")], "<code>CancelOrder</code> follows. <code>order.cancel()</code> raises if the order's state forbids it.");
        push(old, [t("delegates only", "is-cmp")], [t("PlaceOrder", "is-done"), t("CancelOrder", "is-done"), t("ApplyCoupon", "is-act")], [t("checkoutable", "is-done"), t("can cancel", "is-done"), t("coupon rules", "is-act")], "The other operations move the same way. The facade is now a thin layer, so existing callers still work.");
        push([t("facade"), t("use cases", "is-act")], [t("delegates only", "is-cmp")], [t("PlaceOrder", "is-done"), t("CancelOrder", "is-done"), t("ApplyCoupon", "is-done")], [t("rules moved", "is-done")], "Callers migrate to the new classes <b>one at a time</b>. Both routes run the same code meanwhile.");
        push([t("use cases", "is-done")], [t("no callers", "is-act")], [t("PlaceOrder", "is-done"), t("CancelOrder", "is-done"), t("ApplyCoupon", "is-done")], [t("rules moved", "is-done")], "The last caller has moved. Nothing uses the facade any more.");
        push([t("use cases", "is-done")], [], [t("one team each", "is-done"), t("one method each", "is-done")], [t("rules moved", "is-done")], "<b>Conclusion.</b> Split by use case, push shared rules into the domain, and keep the old facade only as a temporary delegate.");
        return frames;
    },
};

VIZ["q-10-decorator-order"] = {
    title: "@tag(\"outer\") over @tag(\"inner\"): what prints?",
    legend: [["lg-act", "running"], ["lg-cmp", "waiting"], ["lg-done", "finished"]],
    build() {
        const frames = [];
        const out = [];
        const push = (layers, marks, line, note) => {
            if (line) out.push(line);
            const items = layers.map((text, i) => ({ text, cls: marks[i] || "" }));
            frames.push({ stage: panesHTML([{ title: "layers (outside first)", items }, { title: "printed", items: out.slice(), empty: "nothing yet" }]), note });
        };
        const all = ["outer wrapper", "inner wrapper", "work()"];
        push(["work()"], {}, null, "Start with the plain function <code>work</code>. Decorators are applied from the bottom up.");
        push(["inner wrapper", "work()"], { 0: "is-act" }, null, "<code>@tag(\"inner\")</code> is closest to the function, so it wraps <code>work</code> first.");
        push(all, { 0: "is-act" }, null, "<code>@tag(\"outer\")</code> then wraps that result. It is now the outermost layer.");
        push(all, { 0: "is-act" }, "outer: start", "Calling <code>work()</code> enters from the outside, so <code>outer</code> prints first.");
        push(all, { 0: "is-cmp", 1: "is-act" }, "inner: start", "<code>outer</code> calls <code>fn</code>, which is the inner wrapper.");
        push(all, { 0: "is-cmp", 1: "is-cmp", 2: "is-act" }, "working", "The inner wrapper calls the real function.");
        push(all, { 0: "is-cmp", 1: "is-act", 2: "is-done" }, "inner: end", "<code>work</code> returns, and the inner wrapper finishes its second print.");
        push(all, { 0: "is-act", 1: "is-done", 2: "is-done" }, "outer: end", "Control returns to <code>outer</code>, which finishes last.");
        push(all, { 0: "is-done", 1: "is-done", 2: "is-done" }, null, "<b>Conclusion.</b> Decorators apply bottom-up but run outside-in, then finish inside-out. So their order changes what happens.");
        return frames;
    },
};

/* ---- question animations, batch 2 ---- */

VIZ["q-11-shipping-dict"] = {
    title: "The if chain becomes a dictionary lookup",
    legend: [["lg-act", "running"], ["lg-cmp", "looked up"], ["lg-done", "result"], ["lg-out", "error"], ["lg-idle", "stored rule"]],
    build() {
        const rules = ["pickup: 0", "standard: 399 + 50/kg", "express: 999 + 80/kg"];
        const frames = [];
        const push = (call, marks, work, out, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("call", [call]),
                    panesHTML([{ title: "SHIPPING (cents)", items: rules.map((t, i) => ({ text: t, cls: marks[i] || "" })) }]),
                    rowHTML("work", [work]),
                    rowHTML("output", [out])
                ),
                note,
            });
        const idle = { t: "waiting", c: "is-ghost" };
        const none = { t: "none yet", c: "is-ghost" };
        push({ t: "no call yet", c: "is-ghost" }, {}, idle, none,
            "Each old <code>if</code> branch is now one function in <code>SHIPPING</code>, keyed by method name. Each takes the weight in grams and returns cents.");
        const c1 = { t: 'cost("standard", 2500)', c: "is-act" };
        push(c1, {}, idle, none, "A call arrives: <code>shipping_cost(\"standard\", 2500)</code>.");
        push(c1, { 1: "is-cmp" }, { t: "method known", c: "is-cmp" }, none,
            "<code>\"standard\"</code> is a key, so no error. The lookup picks that one rule. No branches are walked.");
        push(c1, { 1: "is-act" }, { t: "2500 // 1000 = 2", c: "is-act" }, none, "The rule runs. <code>2500 // 1000</code> counts 2 whole kilograms.");
        push(c1, { 1: "is-act" }, { t: "399 + 50 × 2", c: "is-act" }, none, "Base price 399 cents plus 50 cents for each whole kilogram.");
        push(c1, { 1: "is-done" }, { t: "399 + 100", c: "is-done" }, { t: "499", c: "is-done" }, "The first print shows <code>499</code>, in whole cents, so no rounding is lost.");
        const c2 = { t: "cheapest for 2500", c: "is-act" };
        push(c2, { 0: "is-act" }, { t: "pickup → 0", c: "is-act" }, none,
            "Because the rules are data, <code>min()</code> can try each one. <code>pickup</code> costs 0.");
        push(c2, { 0: "is-cmp", 1: "is-act" }, { t: "standard → 499", c: "is-act" }, none, "<code>standard</code> costs 499, which is not cheaper than 0.");
        push(c2, { 0: "is-cmp", 2: "is-act" }, { t: "express → 1159", c: "is-act" }, none, "<code>express</code> costs <code>999 + 80 × 2 = 1159</code>.");
        push(c2, { 0: "is-done" }, { t: "lowest is 0", c: "is-done" }, { t: "pickup", c: "is-done" }, "The second print shows <code>pickup</code>, the key with the lowest cost.");
        push({ t: 'cost("drone", 2500)', c: "is-out" }, {}, { t: "unknown method", c: "is-out" }, { t: "ValueError", c: "is-out" },
            "A name that is not a key, such as <code>\"drone\"</code>, raises <code>ValueError</code> and lists the valid methods.");
        push({ t: "no call", c: "is-ghost" }, { 0: "is-done", 1: "is-done", 2: "is-done" }, { t: "1 line each", c: "is-done" }, { t: "list = the keys", c: "is-done" },
            "<b>Conclusion.</b> When branches are small calculations with the same inputs, a dictionary of functions is enough: one line per method, easy to list and test.");
        return frames;
    },
};

VIZ["q-12-safe-emit"] = {
    title: "emit(): copy the listeners, collect the errors",
    legend: [["lg-act", "running"], ["lg-cmp", "waiting"], ["lg-done", "told"], ["lg-out", "failed / removed"]],
    build() {
        const frames = [];
        const names = ["once: first", "1 / 0", "receipt"];
        const list = (items) => items.map(([i, cls]) => ({ text: names[i], cls }));
        const push = (step, live, copy, errors, out, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("step", [{ t: step, c: "is-act" }]),
                    panesHTML([
                        { title: 'bus "paid"', items: list(live) },
                        { title: "emit's copy", items: list(copy), empty: "no copy" },
                        { title: "errors", items: errors.map((t) => ({ text: t, cls: "is-out" })), empty: "none" },
                    ]),
                    rowHTML("printed", out.length ? out.map((t) => ({ t, c: "is-done" })) : [{ t: "nothing yet", c: "is-ghost" }])
                ),
                note,
            });
        const all = [[0, ""], [1, ""], [2, ""]];
        const rest = [[1, ""], [2, ""]];
        const first = "first payment: 20";
        const rec = "receipt for 20";
        const err = ["ZeroDivision"];
        push("on / once", all, [], [], [],
            "Three listeners are on <code>\"paid\"</code>: a <code>once</code> listener, one that divides by zero, and one that prints a receipt.");
        push('emit("paid", 20)', all, [[0, "is-cmp"], [1, "is-cmp"], [2, "is-cmp"]], [], [],
            "<code>emit</code> first copies the list. It loops over the copy, so changes to the real list cannot disturb the loop.");
        push("off()", rest, [[0, "is-act"], [1, "is-cmp"], [2, "is-cmp"]], [], [],
            "The <code>once</code> wrapper unsubscribes itself first. It leaves the real list, but the copy still has all three.");
        push("listener(20)", rest, [[0, "is-done"], [1, "is-cmp"], [2, "is-cmp"]], [], [first],
            "Then it calls the real listener, which prints <code>first payment: 20</code>.");
        push("1 / 0", rest, [[0, "is-done"], [1, "is-act"], [2, "is-cmp"]], [], [first],
            "The second listener runs. No listener was skipped, even though the real list just got shorter.");
        push("except", rest, [[0, "is-done"], [1, "is-out"], [2, "is-cmp"]], err, [first],
            "It raises. <code>emit</code> catches the exception, appends it to <code>errors</code>, and carries on.");
        push("listener(20)", rest, [[0, "is-done"], [1, "is-out"], [2, "is-done"]], err, [first, rec],
            "The third listener still hears the event and prints <code>receipt for 20</code>.");
        push("return errors", rest, [], err, [first, rec],
            "Only after everyone has been told does <code>emit</code> return the errors: one <code>ZeroDivisionError</code>.");
        push('emit("paid", 35)', rest, [[1, "is-cmp"], [2, "is-cmp"]], [], [first, rec],
            "A second payment. The new copy has two listeners, because the <code>once</code> one is gone.");
        push("except", rest, [[1, "is-out"], [2, "is-cmp"]], err, [first, rec],
            "The failing listener fails again and is caught again. It is collected in a new <code>errors</code> list.");
        push("listener(35)", rest, [[1, "is-out"], [2, "is-done"]], err, [first, rec, "receipt for 35"],
            "The receipt listener prints <code>receipt for 35</code>. Nothing prints a first payment this time.");
        push("done", rest, [], [], [first, rec, "receipt for 35"],
            "<b>Conclusion.</b> Loop over a copy so listeners can leave safely, and collect errors so one broken listener cannot hide the event from the others.");
        return frames;
    },
};

VIZ["q-13-text-undo"] = {
    title: "Undo and redo for a text field: two stacks",
    legend: [["lg-act", "just moved"], ["lg-done", "current text"], ["lg-out", "discarded"], ["lg-idle", "stored edit"]],
    build() {
        const frames = [];
        const ins = 'Insert "hello world"';
        const del = "DeleteLast(6)";
        const bang = 'Insert "!"';
        const push = (call, text, undo, redo, note, act = "", out = "") => {
            const items = (l) => l.map((t) => ({ text: t, cls: t === out ? "is-out" : t === act ? "is-act" : "" }));
            frames.push({
                stage: stackHTML(
                    rowHTML("call", [{ t: call, c: "is-act" }]),
                    rowHTML("text", [{ t: `"${text}"`, c: "is-done" }]),
                    panesHTML([
                        { title: "undo (top first)", items: items(undo) },
                        { title: "redo (top first)", items: items(redo) },
                    ])
                ),
                note,
            });
        };
        push("TextField()", "", [], [], "A new text field: empty text and two empty stacks.");
        push(`do(${ins})`, "hello world", [ins], [], "<code>do()</code> applies the edit and pushes it onto the undo stack.", ins);
        push("do(DeleteLast(6))", "hello", [del, ins], [],
            "The last 6 characters go. The command first saves them in <code>removed</code> as <code>\" world\"</code>, or it could not be undone.", del);
        push("undo()", "hello world", [ins], [del], "Undo pops the delete, puts <code>\" world\"</code> back and pushes the command onto redo.", del);
        push("redo()", "hello", [del, ins], [], "Redo pops it, applies it again and returns it to the undo stack.", del);
        push("undo()", "hello world", [ins], [del], "Undo once more. The delete waits on the redo stack again.", del);
        push(`do(${bang})`, "hello world!", [bang, ins], [del],
            "The user types something new. The text changes, but the delete on redo was recorded for the old text.", bang, del);
        push("redo_stack.clear()", "hello world!", [bang, ins], [],
            "So <code>do()</code> clears the redo stack. Replaying that delete would now cut the wrong characters.");
        push("redo()", "hello world!", [bang, ins], [], "Redo finds an empty stack and does nothing. The text stays <code>\"hello world!\"</code>.");
        push("done", "hello world!", [bang, ins], [],
            "<b>Conclusion.</b> Do pushes to undo, undo moves to redo, redo moves back. Any new edit must <b>clear the redo stack</b>.");
        return frames;
    },
};

VIZ["q-14-order-lifecycle"] = {
    title: "Order A-1 walks its states; an illegal move is rejected",
    legend: [["lg-act", "current state"], ["lg-done", "already passed"], ["lg-out", "rejected"], ["lg-cmp", "asked"]],
    build() {
        const frames = [];
        const path = ["pending", "paid", "shipped", "delivered"];
        const ends = ["cancelled", "refunded"];
        const push = (id, event, cur, past, result, note, bad = false) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("order", [id, { t: event, c: bad ? "is-out" : "is-act" }]),
                    rowHTML("path", path.map((s) => ({ t: s, c: s === cur ? "is-act" : past.includes(s) ? "is-done" : "" }))),
                    rowHTML("ends", ends.map((s) => ({ t: s, c: s === cur ? "is-act" : "" }))),
                    rowHTML("result", [result])
                ),
                note,
            });
        const ok = (t) => ({ t, c: "is-done" });
        const ask = (t) => ({ t, c: "is-cmp" });
        push("A-1", 'Order("A-1")', "pending", [], ok("new order"),
            "A new order holds a <code>Pending</code> state object. <code>Order</code> only forwards events to whatever state it holds.");
        push("A-1", "pay()", "pending", [], ask("Pending.pay"), "<code>pay()</code> is forwarded to <code>Pending</code>, which defines it, so the move is legal.");
        push("A-1", "pay()", "paid", ["pending"], ok("now paid"), "<code>transition(Paid())</code> swaps the state object.");
        push("A-1", 'ship("1Z999")', "paid", ["pending"], ask("Paid.ship"), "<code>Paid</code> defines <code>ship</code>. It will store the tracking number <code>1Z999</code>.");
        push("A-1", 'ship("1Z999")', "shipped", ["pending", "paid"], ok("now shipped"), "The order moves to <code>Shipped</code>.");
        push("A-1", "cancel()", "shipped", ["pending", "paid"], ask("Shipped.cancel?"),
            "<code>cancel()</code> arrives. <code>Shipped</code> does not define it, so the base class method runs.");
        push("A-1", "cancel()", "shipped", ["pending", "paid"], { t: "InvalidTransition", c: "is-out" },
            "The base rejects it: <code>cannot cancel an order that is shipped</code>. The state does not change.", true);
        push("A-1", "deliver()", "delivered", ["pending", "paid", "shipped"], ok("now delivered"),
            "If delivery comes next, <code>Shipped.deliver</code> moves the order to <code>Delivered</code>.");
        push("A-1", "refund()", "refunded", path, ok("now refunded"), "Only <code>Delivered</code> defines <code>refund</code>. It moves the order to <code>Refunded</code>.");
        push("another order", "cancel() when paid", "refunded", ["pending", "paid"], ok("now refunded"),
            "A different order cancelled while paid takes another route: <code>Paid.cancel</code> goes to <code>Refunded</code>, so the money goes back.");
        push("another order", "cancel() when pending", "cancelled", ["pending"], ok("now cancelled"),
            "Cancelled while still pending, nothing was paid, so it goes to <code>Cancelled</code>.");
        push("any order", "any event", "", [], ok("one rule place"),
            "<b>Conclusion.</b> Each state lists only its legal events and the base rejects the rest. The rules live in the class structure, not in <code>if status</code> checks.");
        return frames;
    },
};

VIZ["q-15-order-event"] = {
    title: "Adding a coupon: move reactions behind an event",
    legend: [["lg-act", "running / changing"], ["lg-done", "moved / done"], ["lg-cmp", "needs a check"], ["lg-idle", "as before"]],
    build() {
        const frames = [];
        const push = (handler, listeners, event, note) =>
            frames.push({
                stage: stackHTML(
                    panesHTML([
                        { title: "Order handler", items: handler.map(([text, cls]) => ({ text, cls })) },
                        { title: "Listeners", items: listeners.map(([text, cls]) => ({ text, cls })), empty: "none" },
                    ]),
                    rowHTML("event", [event])
                ),
                note,
            });
        const o = ["create order", ""];
        const e = ["send e-mail", ""];
        const a = ["audit line", ""];
        const pub = ["publish event", ""];
        const no = { t: "no event", c: "is-ghost" };
        const ev = (c) => ({ t: "order_placed", c });
        push([o, e, a], [], no, "Today the handler creates the order, sends an e-mail and writes an audit line.");
        push([o, e, a, ["coupon?", "is-act"]], [], no,
            "Marketing wants a coupon too, with more to come. Adding each one here makes the handler grow every time.");
        push([["create order", "is-done"], e, a], [], no, "Keep creating the order as a direct call. It is the main job, not a reaction.");
        push([o, ["publish event", "is-act"], e, a], [], ev("is-act"),
            "First small step: publish <code>order_placed</code> after the order is saved.");
        push([o, pub, a], [["send e-mail", "is-act"]], ev(""), "Move <b>one</b> reaction, the e-mail, into a listener. Then stop and look.");
        push([o, pub, a], [["send e-mail", "is-done"]], ev("is-done"),
            "Run it: the order is saved, the event goes out, and the listener sends the e-mail.");
        push([o, pub, a], [["send e-mail", ""], ["coupon", "is-act"]], ev(""), "The coupon is now just a new listener. The handler is not edited for it.");
        push([o, pub, ["audit line", "is-cmp"]], [["send e-mail", ""], ["coupon", ""]], ev(""),
            "Before touching the audit line, ask a question: does the law require it?");
        push([["create order", "is-done"], ["audit line", "is-done"], pub], [["send e-mail", ""], ["coupon", ""]], ev(""),
            "If so, it must not be lost. It belongs in the same transaction as the order, not in a listener.");
        push([o, a, pub], [["send e-mail", "is-done"], ["coupon", "is-done"], ["next reaction", "is-act"]], ev("is-done"),
            "Next month's additions subscribe in the same way.");
        push([["create order", "is-done"], ["audit line", "is-done"], ["publish event", "is-done"]], [["send e-mail", "is-done"], ["coupon", "is-done"]], ev("is-done"),
            "<b>Conclusion.</b> Publish an event and move optional reactions to listeners, one at a time. Work that must never be lost stays in the order's transaction.");
        return frames;
    },
};

VIZ["q-16-arrows-to-code"] = {
    title: "Read one arrow at a time, write one line of code",
    legend: [["lg-act", "arrow being read"], ["lg-cmp", "code it produces"], ["lg-done", "written / result"]],
    build() {
        const frames = [];
        const arrows = ["Cart ◇→ * PriceRule", "HalfPrice ┄▷ PriceRule", "Cart ┄> Receipt"];
        const code = [
            "class PriceRule(Protocol): apply()",
            "class Cart: self._rules = rules",
            "class HalfPrice: apply()",
            "return Receipt(cents)",
        ];
        const push = (arrow, lines, mark, note, run = "not run yet") =>
            frames.push({
                stage: stackHTML(
                    panesHTML([{ title: "Diagram arrows", items: arrows.map((t, i) => ({ text: t, cls: i === arrow ? "is-act" : arrow > i ? "is-done" : "" })) }]),
                    codeHTML(code.map((l, i) => (lines.includes(i) ? l : "...")), mark),
                    rowHTML("run", [{ t: run, c: run === "not run yet" ? "is-ghost" : "is-done" }])
                ),
                note,
            });
        push(-1, [], {}, "The diagram has three arrows. Each one becomes a field, a parameter or a parent in the code.");
        push(-1, [0], { 0: "is-cmp" }, "The <code>«interface» PriceRule</code> box becomes a <code>Protocol</code> with <code>apply(cents): int</code>.");
        push(0, [0], {}, "First arrow: a <b>hollow diamond</b> on <code>Cart</code>. <code>Cart</code> has a field, and the object is passed in.");
        push(0, [0, 1], { 1: "is-cmp" }, "The <code>*</code> means many, so the constructor takes a list and keeps it in <code>self._rules</code>.");
        push(1, [0, 1], {}, "Second arrow: a dashed line with a <b>hollow triangle</b>. <code>HalfPrice</code> implements the interface.");
        push(1, [0, 1, 2], { 2: "is-cmp" }, "So <code>HalfPrice</code> gets its own <code>apply</code>, returning <code>cents // 2</code>.");
        push(2, [0, 1, 2], {}, "Third arrow: a <b>dashed arrow</b> to <code>Receipt</code>, with no field behind it.");
        push(2, [0, 1, 2, 3], { 3: "is-cmp" }, "So <code>Cart</code> only creates and returns a <code>Receipt</code> in <code>checkout</code>. It never stores one.");
        push(3, [0, 1, 2, 3], { 1: "is-act" }, "Now run <code>Cart([HalfPrice()]).checkout(1000)</code>. The list of rules is passed in.", "cents = 1000");
        push(3, [0, 1, 2, 3], { 2: "is-act" }, "The loop calls <code>HalfPrice.apply(1000)</code>, which returns 500.", "cents = 500");
        push(3, [0, 1, 2, 3], { 3: "is-act" }, "<code>checkout</code> wraps the result, so the print shows <code>Receipt(total=500)</code>.", "Receipt(total=500)");
        push(3, [0, 1, 2, 3], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" },
            "<b>Conclusion.</b> Diamond means a stored field, a dashed triangle means implements, and a plain dashed arrow means used or created but not stored.", "Receipt(total=500)");
        return frames;
    },
};

VIZ["q-17-total-area"] = {
    title: "total_area asks each shape for its own area",
    legend: [["lg-act", "asked now"], ["lg-done", "added up"], ["lg-out", "must be edited"], ["lg-cmp", "new class"]],
    build() {
        const frames = [];
        const push = (fn, shapes, sum, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("total_area", [fn]),
                    panesHTML([{ title: "shapes", items: shapes.map(([text, cls]) => ({ text, cls })) }]),
                    rowHTML("sum", [sum])
                ),
                note,
            });
        const c = "Circle(1)";
        const r = "Rect(2, 3)";
        const t = "Triangle(4, 5)";
        const plain = { t: "sum of area()", c: "" };
        const z = (v, cls = "") => ({ t: v, c: cls });
        push({ t: "isinstance chain", c: "" }, [[c, ""], [r, ""]], z("-"),
            "At first <code>total_area</code> checks each shape's type with <code>isinstance</code>, so it knows how every shape works.");
        push({ t: "isinstance chain", c: "is-out" }, [[c, ""], [r, ""], [t, "is-cmp"]], z("-"),
            "A triangle is needed. The chain has no branch for it, so the function must be edited.");
        push(plain, [[`${c}.area()`, ""], [`${r}.area()`, ""]], z("-"),
            "Move the knowledge into the shapes: each class gets <code>area()</code>. The function now only adds the results.");
        push(plain, [[`${c}.area()`, ""], [`${r}.area()`, ""], [t, "is-cmp"]], z("-"),
            "<code>Triangle</code> is added as one new class with its own <code>area()</code>. <code>total_area</code> is not touched.");
        push(plain, [[c, ""], [r, ""], [t, ""]], z("0"), "Call it with all three shapes. The sum starts at 0.");
        push(plain, [[c, "is-act"], [r, ""], [t, ""]], z("3.14", "is-act"), "The circle answers <code>pi × 1²</code>, about 3.14.");
        push(plain, [[c, "is-done"], [r, "is-act"], [t, ""]], z("9.14", "is-act"), "The rectangle answers <code>2 × 3 = 6</code>. The sum is about 9.14.");
        push(plain, [[c, "is-done"], [r, "is-done"], [t, "is-act"]], z("19.14", "is-act"), "The triangle answers <code>4 × 5 / 2 = 10</code>. The print shows <code>19.14</code>.");
        push(plain, [["Circle: perimeter?", "is-out"], ["Rect: perimeter?", "is-out"], ["Triangle: perimeter?", "is-out"]], z("19.14", "is-done"),
            "The limit: a new <b>operation</b>, such as <code>perimeter()</code>, would edit every shape class.");
        push({ t: "never edited", c: "is-done" }, [[c, "is-done"], [r, "is-done"], [t, "is-done"]], z("19.14", "is-done"),
            "<b>Conclusion.</b> Let each shape compute its own area, and new shapes need only a new class. You choose one axis: open to new shapes, not to new operations.");
        return frames;
    },
};

VIZ["q-18-split-printer"] = {
    title: "Split the Machine interface by capability",
    legend: [["lg-act", "being checked"], ["lg-done", "honoured"], ["lg-out", "broken promise"], ["lg-cmp", "new interface"]],
    build() {
        const frames = [];
        const push = (ifaces, cheap, office, call, note) =>
            frames.push({
                stage: stackHTML(
                    panesHTML([
                        { title: "Interfaces", items: ifaces.map(([text, cls]) => ({ text, cls })) },
                        { title: "CheapPrinter", items: cheap.map(([text, cls]) => ({ text, cls })) },
                        { title: "OfficeMachine", items: office.map(([text, cls]) => ({ text, cls })) },
                    ]),
                    rowHTML("call", [call])
                ),
                note,
            });
        const big = [["Machine", ""]];
        const two = [["Printer", ""], ["Scanner", ""]];
        const all = [["print", ""], ["scan", ""], ["fax", ""]];
        const po = [["print_page", ""]];
        const both = [["print_page", ""], ["scan", ""]];
        const none = { t: "no call", c: "is-ghost" };
        push(big, all, all, none, "One <code>Machine</code> interface asks for printing, <code>scan()</code> and <code>fax()</code>. It describes the richest machine.");
        push(big, [["print", "is-done"], ["scan raises", "is-out"], ["fax raises", "is-out"]], all, none,
            "The cheap printer can only print. To fit the interface, <code>scan()</code> and <code>fax()</code> raise errors.");
        push(big, [["print", ""], ["scan raises", "is-out"], ["fax raises", "is-out"]], all, { t: "cheap.scan()", c: "is-out" },
            "A caller trusts the interface and calls <code>scan()</code>. The program crashes at run time.");
        push([["Printer", "is-cmp"], ["Scanner", "is-cmp"]], [["print_page", ""]], both, none,
            "Split by what a client needs: <code>Printer</code> for printing and <code>Scanner</code> for scanning.");
        push(two, [["print_page", "is-done"]], both, none, "<code>CheapPrinter</code> now makes only the one promise it can keep. The raising methods are gone.");
        push(two, po, [["print_page", "is-done"], ["scan", "is-done"]], none, "<code>OfficeMachine</code> can do both, so it has both methods.");
        push([["Printer", "is-act"], ["Scanner", ""]], [["print_page", "is-act"]], both, { t: "print_invoice(cheap)", c: "is-act" },
            "<code>print_invoice</code> asks only for a <code>Printer</code>. It gets <code>printed invoice</code> from the cheap one.");
        push([["Printer", ""], ["Scanner", "is-act"]], po, [["print_page", ""], ["scan", "is-act"]], { t: "archive(office)", c: "is-act" },
            "<code>archive</code> asks only for a <code>Scanner</code>. The office machine returns <code>scanned page</code>.");
        push([["Printer", ""], ["Scanner", "is-act"]], [["print_page", ""], ["no scan", "is-out"]], both, { t: "archive(cheap)", c: "is-out" },
            "<code>archive(CheapPrinter())</code> is rejected by mypy as an incompatible type, before the program runs.");
        push([["Printer", "is-done"], ["Scanner", "is-done"]], [["print_page", "is-done"]], [["print_page", "is-done"], ["scan", "is-done"]], { t: "no false promise", c: "is-done" },
            "<b>Conclusion.</b> Keep interfaces small, one per capability. A class implements what it can honour, and a wrong use becomes a type error instead of a crash.");
        return frames;
    },
};

VIZ["q-19-choose-factory"] = {
    title: "Choose the factory once, at the composition root",
    legend: [["lg-act", "this step"], ["lg-done", "built / working"], ["lg-out", "not allowed"], ["lg-idle", "available"]],
    build() {
        const frames = [];
        const push = (env, facs, parts, svc, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("APP_ENV", [env]),
                    panesHTML([{ title: "Factories", items: facs.map(([text, cls]) => ({ text, cls })) }]),
                    rowHTML("products", parts),
                    rowHTML("receipts", [svc])
                ),
                note,
            });
        const facs = (l = "", a = "") => [["LocalFactory", l], ["AwsFactory", a]];
        const np = [{ t: "none yet", c: "is-ghost" }];
        const ns = { t: "not built", c: "is-ghost" };
        const q = (t, c) => ({ t, c });
        push(q("unread", "is-ghost"), facs(), np, ns, "There are two families of products. Exactly one place, the composition root, will pick between them.");
        push(q("production", "is-act"), facs(), np, ns, "<code>build_factory()</code> reads <code>APP_ENV</code> once. Here it says <code>production</code>.");
        push(q("production", ""), facs("", "is-act"), np, ns, "For <code>staging</code> or <code>production</code> it returns an <code>AwsFactory</code>. An unknown value raises an error.");
        push(q("production", ""), facs("", "is-done"), [q("BlobStore", "is-act"), q("Queue", "is-act")], ns,
            "The factory creates the two products. The only way to get a queue is through it, so both come from one family.");
        push(q("production", ""), facs("", "is-done"), [q("BlobStore", "is-done"), q("Queue", "is-done")], q("gets both", "is-act"),
            "<code>ReceiptService</code> receives the finished products. It sees interfaces, never <code>S3BlobStore</code>.");
        push(q("production", ""), facs("", "is-done"), [q("BlobStore", "is-act"), q("Queue", "is-act")], q('store("A-1")', "is-act"),
            "<code>store</code> puts the PDF under <code>receipts/A-1.pdf</code>, then sends that key to the queue.");
        push(q("production", ""), facs("", "is-done"), [q("new S3BlobStore", "is-out")], q("blocked by lint", "is-out"),
            "Creating a product directly is stopped: concrete classes are not exported or imported outside the factory module.");
        push(q("in tests", "is-act"), facs("is-act", ""), np, ns, "A test uses <code>LocalFactory</code> instead. <code>ReceiptService</code> stays the same.");
        push(q("in tests", ""), facs("is-done", ""), [q("local blobs", "is-act"), q("local queue", "is-act")], q('store("A-1")', "is-act"),
            "It gets a full in-memory family. The same <code>store</code> call runs without touching the network.");
        push(q("in tests", ""), facs("is-done", ""), [q("PDF saved", "is-done"), q("key queued", "is-done")], q("test passes", "is-done"),
            "The test reads back <code>%PDF</code> and receives <code>receipts/A-1.pdf</code> from the queue.");
        push(q("one choice", "is-done"), facs("is-done", "is-done"), [q("interfaces only", "is-done")], q("never mixed", "is-done"),
            "<b>Conclusion.</b> Choose the factory once at the composition root, pass products down, and hide concrete classes. Then families cannot be mixed.");
        return frames;
    },
};

VIZ["q-20-shared-flags"] = {
    title: "A beta flag leaks through a shallow copy",
    legend: [["lg-act", "changed now"], ["lg-cmp", "shared object"], ["lg-done", "safe"], ["lg-out", "wrong value"]],
    build() {
        const frames = [];
        const push = (step, template, tenant, dicts, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("step", [{ t: step, c: "is-act" }]),
                    panesHTML([
                        { title: "template", items: template.map(([text, cls]) => ({ text, cls })) },
                        { title: "tenant", items: tenant.map(([text, cls]) => ({ text, cls })), empty: "not made" },
                    ]),
                    rowHTML("features", dicts)
                ),
                note,
            });
        const plan = ["plan: pro", ""];
        const to = (d, c = "") => [plan, [`features → ${d}`, c]];
        const d = (name, v, c = "") => ({ t: `${name}: beta=${v}`, c });
        push("template", to("A"), [], [d("A", "False")], "The template holds a plan and a reference to a nested <code>features</code> dict, called A here.");
        push("copy.copy", to("A", "is-cmp"), to("A", "is-cmp"), [d("A", "False", "is-cmp")],
            "A shallow copy makes a new outer object, but <code>features</code> still points to the <b>same</b> dict A.");
        push("set beta = True", to("A", "is-cmp"), to("A", "is-act"), [d("A", "True", "is-act")],
            "Support turns on beta for one tenant. The write goes into dict A.");
        push("read template", to("A", "is-out"), to("A"), [d("A", "True", "is-out")],
            "The template now reads <code>True</code> too, and so does every tenant copied from it. That is the bug.");
        push("fresh template", to("A"), [], [d("A", "False")], "Fix 1. Start again from a clean template.");
        push("deepcopy", to("A"), to("B", "is-act"), [d("A", "False"), d("B", "False", "is-act")],
            "<code>copy.deepcopy</code> also copies the nested dict, so this tenant gets its own dict B.");
        push("set beta = True", to("A", "is-done"), to("B", "is-act"), [d("A", "False", "is-done"), d("B", "True", "is-act")],
            "The write changes only B. The template stays <code>False</code>.");
        push("frozen Config", to("A, read-only", "is-done"), [], [d("A", "False", "is-done")],
            "Fix 2. Make the config immutable: a frozen class with a read-only mapping. Nothing can be changed in place.");
        push("replace(...)", to("A, read-only", "is-done"), to("C, read-only", "is-act"), [d("A", "False", "is-done"), d("C", "True", "is-act")],
            "Changing a flag means building a new config with a new mapping C. <code>base</code> is untouched.");
        push("done", to("A, read-only", "is-done"), to("C, read-only", "is-done"), [d("A", "False", "is-done"), d("C", "True", "is-done")],
            "<b>Conclusion.</b> A shallow copy shares nested objects. Deep-copy the mutable parts, or better, make the config immutable so sharing is safe.");
        return frames;
    },
};

/* ---- question animations, batch 3 ---- */

VIZ["q-21-remote-bridge"] = {
    title: "Any remote with any device, then a party remote",
    legend: [["lg-act", "running now"], ["lg-done", "new or finished"], ["lg-cmp", "the bridge"], ["lg-idle", "waiting"]],
    build() {
        const frames = [];
        const push = (remotes, devices, call, out, note) =>
            frames.push({
                stage: stackHTML(
                    panesHTML([
                        { title: "Remotes (features)", items: remotes, empty: "none yet" },
                        { title: "Devices (primitives)", items: devices },
                    ]),
                    rowHTML("call", [call ? { t: call, c: "is-act" } : { t: "\u2014", c: "is-ghost" }]),
                    rowHTML("printed", out.length ? out.map((t) => ({ t, c: "is-done" })) : [{ t: "\u2014", c: "is-ghost" }])
                ),
                note,
            });
        const r = (text, cls = "") => ({ text, cls });
        const devs = (tv = 10, radio = 30, tvc = "", rc = "") => [r(`TV: volume ${tv}`, tvc), r(`Radio: volume ${radio}`, rc)];
        push([], devs(), "", [], "There are two axes. Devices offer <b>primitives</b> (power and volume). Remotes build <b>features</b> from them.");
        push([r("Remote \u2192 device", "is-cmp")], devs(), "", [], "A remote holds a device in <code>self.device</code>. That one field is the <b>bridge</b> between the two sides.");
        push([r("Remote \u2192 TV", "is-act")], devs(10, 30, "is-cmp"), "Remote(Tv())", [], "<code>Remote(Tv())</code> plugs a TV, at volume 10, into the bridge.");
        push([r("Remote \u2192 TV", "is-act")], devs(20, 30, "is-act"), "louder()", ["TV at 20"], "<code>louder()</code> adds 10 to the device's volume: 10 becomes 20.");
        push([r("Remote"), r("PartyRemote (new)", "is-done")], devs(20, 30), "", ["TV at 20"], "Add the party remote as <b>one new class</b> with a <code>party()</code> method. No device class changes.");
        push([r("Remote"), r("PartyRemote \u2192 Radio", "is-act")], devs(20, 30, "", "is-cmp"), "PartyRemote(Radio())", ["TV at 20"], "The new remote accepts a radio, at volume 30, through the same inherited field.");
        push([r("Remote"), r("PartyRemote \u2192 Radio", "is-act")], devs(20, 100, "", "is-act"), "party()", ["TV at 20", "Radio at full volume"], "<code>party()</code> sets the radio's volume straight to 100.");
        push([r("Remote"), r("PartyRemote \u2192 new TV", "is-act")], devs(10, 100, "is-cmp"), "PartyRemote(Tv())", ["TV at 20", "Radio at full volume"], "Now pair the party remote with a fresh <code>Tv()</code>. A new TV starts at volume 10 again.");
        push([r("Remote"), r("PartyRemote \u2192 new TV", "is-act")], devs(20, 100, "is-act"), "louder()", ["TV at 20", "Radio at full volume", "TV at 20"], "<code>louder()</code> is inherited from <code>Remote</code>, so it works too: 10 becomes 20.");
        push([r("3 remotes", "is-done")], [r("4 devices", "is-done")], "3 + 4 = 7", ["7, not 12"], "<b>Conclusion.</b> A Bridge keeps features and primitives in two hierarchies. 3 remotes and 4 devices need <b>7 classes</b>; one subclass per pair would need <b>12</b>.");
        return frames;
    },
};

VIZ["q-22-group-cycle"] = {
    title: "Is Mia (or Zoe) in staff? The groups form a cycle",
    legend: [["lg-act", "asking members"], ["lg-done", "answered yes"], ["lg-out", "answered no"], ["lg-idle", "not asked"]],
    build() {
        const W = 440;
        const H = 320;
        const nodes = {
            staff: { x: 130, y: 20, w: 180, h: 44, label: "Group staff" },
            ben: { x: 20, y: 130, w: 150, h: 44, label: "User Ben" },
            backend: { x: 240, y: 130, w: 180, h: 44, label: "Group backend" },
            mia: { x: 250, y: 240, w: 160, h: 44, label: "User Mia" },
        };
        const edges = [
            { a: "staff", b: "ben" },
            { a: "staff", b: "backend", off: -12 },
            { a: "backend", b: "staff", id: "back", off: -12, dash: true },
            { a: "backend", b: "mia" },
        ];
        const frames = [];
        const push = (name, seen, n, e, note) =>
            frames.push({ stage: scene(W, H, nodes, edges, { n, e, caps: [[20, 310, `name: ${name}   seen: {${seen}}`, "start"]] }), note });
        push("Mia", "", {}, {}, "<code>staff</code> holds Ben and <code>backend</code>. <code>backend</code> holds Mia and, through the dashed link, <code>staff</code> again.");
        push("Mia", "staff", { staff: "n-act" }, {}, "<code>staff.contains(\"Mia\")</code> adds itself to <code>seen</code>, then asks its members one by one.");
        push("Mia", "staff", { staff: "n-act", ben: "n-out" }, { "staff>ben": "e-act" }, "Ben is a leaf, so he just compares names: <code>Ben</code> is not <code>Mia</code>.");
        push("Mia", "staff, backend", { staff: "n-act", ben: "n-out", backend: "n-act" }, { "staff>backend": "e-act" }, "<code>backend</code> is a group. It adds itself to <code>seen</code> and asks its own members.");
        push("Mia", "staff, backend", { staff: "n-act", ben: "n-out", backend: "n-act", mia: "n-done" }, { "backend>mia": "e-act" }, "Mia's name matches, so she answers <code>True</code>.");
        push("Mia", "staff, backend", { staff: "n-done", ben: "n-out", backend: "n-done", mia: "n-done" }, { "staff>backend": "e-done", "backend>mia": "e-done" }, "<code>any()</code> stops at the first match, so <code>True</code> goes straight up. The link back to <code>staff</code> is never followed.");
        push("Zoe", "", {}, {}, "Now ask for <code>Zoe</code> with a fresh, empty <code>seen</code> set. She is in neither group, so the walk must visit everyone.");
        push("Zoe", "staff", { staff: "n-act", ben: "n-out" }, { "staff>ben": "e-act" }, "<code>staff</code> records itself and asks Ben. He says no.");
        push("Zoe", "staff, backend", { staff: "n-act", ben: "n-out", backend: "n-act", mia: "n-out" }, { "staff>backend": "e-act", "backend>mia": "e-act" }, "<code>backend</code> records itself and asks Mia. She says no too.");
        push("Zoe", "staff, backend", { staff: "n-cmp", ben: "n-out", backend: "n-act", mia: "n-out" }, { back: "e-act" }, "<code>backend</code> asks <code>staff</code>. It is <b>already in seen</b>, so it returns <code>False</code> at once instead of looping forever.");
        push("Zoe", "staff, backend", { staff: "n-out", ben: "n-out", backend: "n-out", mia: "n-out" }, {}, "Every member said no, so <code>staff.contains(\"Zoe\")</code> is <code>False</code>.");
        push("Zoe", "staff, backend", {}, {}, "<b>Conclusion.</b> A user and a group answer the <b>same question</b>. A <code>seen</code> set of visited groups makes the recursion safe even when groups contain each other.");
        return frames;
    },
};

VIZ["q-23-marker-columns"] = {
    title: "Two million markers: shared styles and columns",
    legend: [["lg-act", "this step"], ["lg-done", "shared or fixed"], ["lg-out", "wasteful"], ["lg-cmp", "looked up"]],
    build() {
        const frames = [];
        const styles = ["0: pin red", "1: pin blue", "2: star gold"];
        const r = (text, cls = "") => ({ text, cls });
        const cols = (rows, cls = []) => [
            { title: "lats", items: rows.map((x, i) => r(x[0], cls[i] || "")), empty: "empty" },
            { title: "lons", items: rows.map((x, i) => r(x[1], cls[i] || "")), empty: "empty" },
            { title: "style_ids", items: rows.map((x, i) => r(x[2], cls[i] || "")), empty: "empty" },
        ];
        const push = (top, panes, note) => frames.push({ stage: stackHTML(rowHTML("state", top), panesHTML(panes)), note });
        const table = (hot) => ({ title: "Shared styles (frozen)", items: styles.map((s, i) => r(s, i === hot ? "is-cmp" : "is-done")) });
        const obj = (n) => r(`marker ${n}: bitmap, colour, font, lat, lon`, "is-out");
        push([{ t: "2,000,000 objects", c: "is-out" }, { t: "3 GB", c: "is-out" }], [{ title: "One object per marker", items: [obj(0), obj(1), obj(2)] }],
            "Every marker owns its icon bitmap, colour, font and coordinates. The tab uses 3 GB and stutters when panning.");
        push([{ t: "repeats: icon, colour, font", c: "is-act" }, { t: "unique: lat, lon, kind", c: "is-cmp" }], [{ title: "One object per marker", items: [obj(0), obj(1), obj(2)] }],
            "Split the data. Icon, colour and font repeat across almost every marker (<b>intrinsic</b>). Position and style choice differ (<b>extrinsic</b>).");
        push([{ t: "3 style objects", c: "is-done" }], [table(-1)], "A factory builds the few marker kinds <b>once</b> and freezes them. That takes the bitmaps out of the two million objects.");
        push([{ t: "columns, no marker objects", c: "is-act" }], cols([]), "Even small objects cost overhead two million times. So the unique data goes into three flat columns instead.");
        const a = ["51.0", "-1.0", "0"];
        const b = ["51.001", "-1.0", "1"];
        const c = ["51.002", "-1.0", "2"];
        push([{ t: "add(i = 0)", c: "is-act" }], cols([a], ["is-act"]), "<code>add</code> appends one value to each column: latitude 51.0, longitude -1.0, style id <code>0 % 3 = 0</code>.");
        push([{ t: "add(i = 1)", c: "is-act" }], cols([a, b], ["", "is-act"]), "Marker 1 is one more row across the columns: 51.001, -1.0, style 1.");
        push([{ t: "add(i = 2)", c: "is-act" }], cols([a, b, c], ["", "", "is-act"]), "Marker 2 gets style 2. The loop carries on like this up to 2,000,000 markers.");
        push([{ t: "8 + 8 + 1 = 17 bytes", c: "is-done" }, { t: "about 34 MB of columns", c: "is-done" }], cols([a, b, c]), "Each marker now costs <b>17 bytes</b>: two 8-byte numbers and a 1-byte style id. Times 2,000,000 that is about 34 MB.");
        push([{ t: "view: lat 51.2 to 51.21", c: "is-act" }, { t: "lon -0.5 to -0.49", c: "is-act" }], cols([a], ["is-out"]), "<code>visible()</code> scans the columns by index. Marker 0, at 51.0, is outside the viewport, so it is skipped.");
        push([{ t: "i = 505205 is in view", c: "is-done" }], [...cols([["51.205", "-0.495", "2"]], ["is-act"])], "Further on, marker 505205 sits at 51.205, -0.495, inside the viewport. Its row holds style id 2.");
        push([{ t: "styles[2]", c: "is-cmp" }, { t: "yield 51.205, -0.495", c: "is-done" }], [table(2)], "The id picks the shared <code>star gold</code> object. The marker is drawn with it; no bitmap is copied.");
        push([{ t: "shared: styles", c: "is-done" }, { t: "per marker: columns", c: "is-done" }], [table(-1)], "<b>Conclusion.</b> Flyweights hold what is <b>shared</b>, and columns hold what is not. Fixing only the bitmaps still leaves two million objects with their own overhead.");
        return frames;
    },
};

VIZ["q-24-n-plus-one"] = {
    title: "50 orders: 51 queries down to 2",
    legend: [["lg-act", "query running"], ["lg-done", "loaded"], ["lg-out", "not loaded or wasteful"], ["lg-idle", "not started"]],
    build() {
        const frames = [];
        const r = (text, cls = "") => ({ text, cls });
        const push = (queries, sql, orders, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("queries", [{ t: String(queries), c: queries > 2 ? "is-out" : "is-done" }]),
                    panesHTML([
                        { title: "SQL log", items: sql, empty: "no queries yet" },
                        { title: "Orders in memory", items: orders, empty: "none" },
                    ])
                ),
                note,
            });
        const q1 = r("SELECT orders (50)", "is-done");
        const proxy = (n) => r(`order ${n}: customer is a proxy`, "is-out");
        const real = (n) => r(`order ${n}: customer loaded`, "is-done");
        push(0, [], [], "The page lists 50 orders with customer names. Each <code>order.customer</code> loads lazily: it is a <b>virtual proxy</b>.");
        push(1, [r("SELECT orders (50)", "is-act")], [proxy(1), proxy(2), proxy("3 to 50")], "Query 1 loads the 50 orders. No customer is loaded yet.");
        push(2, [q1, r("SELECT customer of order 1", "is-act")], [real(1), proxy(2), proxy("3 to 50")], "The template touches <code>order.customer.name</code>. The proxy fires one query for that customer.");
        push(3, [q1, r("SELECT customer of order 1", "is-done"), r("SELECT customer of order 2", "is-act")], [real(1), real(2), proxy("3 to 50")], "Order 2 does the same thing: another round trip.");
        push(51, [q1, r("50 single-customer SELECTs", "is-out")], [real(1), real(2), real("3 to 50")], "By order 50 that is <code>1 + 50 = 51</code> queries. Each is fast, but the latency adds up to a two-second page.");
        push(0, [], [], "The fix: say at query time what you need, with <code>options(selectinload(Order.customer))</code>. Count again from zero.");
        push(1, [r("SELECT orders (50)", "is-act")], [proxy(1), proxy(2), proxy("3 to 50")], "Query 1 loads the orders, as before.");
        push(2, [q1, r("SELECT customers WHERE id IN (...)", "is-act")], [real(1), real(2), real("3 to 50")], "Query 2 fetches <b>all the needed customers in one go</b> with <code>IN (...)</code>.");
        push(2, [q1, r("SELECT customers WHERE id IN (...)", "is-done")], [r("print 50 names: no new queries", "is-done")], "Reading <code>order.customer.name</code> in the loop now costs nothing: the data is already in memory.");
        push(2, [r("51 queries before", "is-out"), r("2 queries after", "is-done")], [r("test: count queries per page", "is-cmp")], "<b>Conclusion.</b> Lazy-loading proxies hide round trips. <b>Load in bulk</b> what you know you will use, and add a query-count test so N+1 cannot creep back.");
        return frames;
    },
};

VIZ["q-25-run-batch"] = {
    title: "run_batch: the skeleton calls the steps you pass in",
    legend: [["lg-act", "this step"], ["lg-done", "succeeded"], ["lg-out", "failed"], ["lg-idle", "waiting"]],
    build() {
        const frames = [];
        const r = (text, cls = "") => ({ text, cls });
        const rows = ["A-1,9.99", "bad row", "B-2,4.50"];
        const push = (marks, step, prices, ok, failed, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("running", [step ? { t: step, c: "is-act" } : { t: "\u2014", c: "is-ghost" }]),
                    panesHTML([
                        { title: "Items from fetch()", items: rows.map((x, i) => r(x, marks[i] || "")) },
                        { title: "prices (cents)", items: prices.map((p) => r(p, "is-done")), empty: "empty" },
                    ]),
                    rowHTML("counts", [{ t: `ok: ${ok}`, c: "is-done" }, { t: `failed: ${failed}`, c: failed ? "is-out" : "is-ghost" }])
                ),
                note,
            });
        const a = "A-1: 999";
        const b = "B-2: 450";
        push({}, "", [], 0, 0, "No base class. <code>run_batch</code> is the skeleton, and <code>fetch</code>, <code>process</code> and <code>on_error</code> are passed in as functions.");
        push({}, "fetch()", [], 0, 0, "The skeleton calls <code>fetch()</code>, here a lambda that returns three rows.");
        push({ 0: "is-act" }, "store_price", [], 0, 0, "The first row goes to <code>process</code>, which here is <code>store_price</code>.");
        push({ 0: "is-done" }, "ok += 1", [a], 1, 0, "It splits the row and stores 9.99 as <code>999</code> cents. No error, so <code>ok</code> becomes 1.");
        push({ 0: "is-done", 1: "is-act" }, "store_price", [a], 1, 0, "Next is <code>bad row</code>. It has no comma.");
        push({ 0: "is-done", 1: "is-out" }, "on_error", [a], 1, 1, "Unpacking fails. The skeleton catches it, counts 1 failure and calls the default <code>on_error</code>, which prints <code>skipped 'bad row'</code>.");
        push({ 0: "is-done", 1: "is-out", 2: "is-act" }, "store_price", [a], 1, 1, "The loop carries on: one bad item does not stop the batch.");
        push({ 0: "is-done", 1: "is-out", 2: "is-done" }, "ok += 1", [a, b], 2, 1, "<code>B-2</code> is stored as <code>450</code> cents, and <code>ok</code> becomes 2.");
        push({ 0: "is-done", 1: "is-out", 2: "is-done" }, "return summary", [a, b], 2, 1, "The skeleton returns <code>ok</code>, <code>failed</code> and the elapsed <code>ms</code>: 2, 1 and 0 here.");
        push({ 0: "is-done", 1: "is-out", 2: "is-done" }, "", [a, b], 2, 1, "<b>Conclusion.</b> Passing the steps in lets them <b>mix freely</b> and be tested alone. Prefer inheritance when the steps share state, or a framework expects a subclass.");
        return frames;
    },
};

VIZ["q-26-setting-chain"] = {
    title: "Resolving settings: the first source that knows wins",
    legend: [["lg-act", "being asked"], ["lg-done", "answered"], ["lg-out", "not mine"], ["lg-idle", "not asked"]],
    build() {
        const frames = [];
        const r = (text, cls = "") => ({ text, cls });
        const push = (key, marks, result, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("key", [{ t: key, c: "is-act" }]),
                    panesHTML([
                        { title: "1. command line", items: [r("port: \"9000\"", marks[0] || "")] },
                        { title: "2. environment", items: [r("port: \"8000\"", marks[1] || ""), r("debug: \"\"", marks[1] || "")] },
                        { title: "3. defaults", items: [r("port: \"80\"", marks[2] || ""), r("debug: \"1\"", marks[2] || ""), r("host: \"localhost\"", marks[2] || "")] },
                    ]),
                    rowHTML("result", [result ? { t: result, c: "is-done" } : { t: "\u2014", c: "is-ghost" }])
                ),
                note,
            });
        push("\u2014", {}, "", "Each source either returns a value or says \"not mine\". The chain is one list, in priority order.");
        push("port", { 0: "is-act" }, "", "<code>resolve(\"port\")</code> asks the command line first.");
        push("port", { 0: "is-done" }, "('9000', 'command line')", "It knows <code>port</code>, so the walk stops here. The other two ports are never read.");
        push("debug", { 0: "is-act" }, "", "Now resolve <code>debug</code>, starting from the top again.");
        push("debug", { 0: "is-out", 1: "is-act" }, "", "The command line returns <code>None</code>: not mine. The environment is asked next.");
        push("debug", { 0: "is-out", 1: "is-done" }, "('', 'environment')", "The environment returns <code>\"\"</code>. That is a <b>real answer</b>, so the test is <code>is not None</code>, not truthiness.");
        push("host", { 0: "is-act" }, "", "Last, resolve <code>host</code>.");
        push("host", { 0: "is-out", 1: "is-act" }, "", "The command line has no <code>host</code>, so the environment is asked.");
        push("host", { 0: "is-out", 1: "is-out", 2: "is-act" }, "", "The environment has none either. Only the defaults are left.");
        push("host", { 0: "is-out", 1: "is-out", 2: "is-done" }, "('localhost', 'defaults')", "The defaults answer, and the result also says <b>where the value came from</b>.");
        push("\u2014", {}, "no answer \u2192 KeyError", "<b>Conclusion.</b> The order of the list <b>is</b> the business rule. The first source that knows wins, <code>0</code> and <code>\"\"</code> count, and a key nobody knows raises an explicit error.");
        return frames;
    },
};

VIZ["q-27-lazy-pages"] = {
    title: "Paginated customers: fetch a page only when needed",
    legend: [["lg-act", "this step"], ["lg-done", "fetched or yielded"], ["lg-out", "never fetched"], ["lg-idle", "not yet"]],
    build() {
        const frames = [];
        const push = (requests, pages, yielded, consumer, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("page", [0, 1, 2].map((i) => ({ t: ["c-0 to c-99", "c-100 to c-199", "8 more pages"][i], c: pages[i] || "is-ghost" }))),
                    rowHTML("requests", [{ t: String(requests), c: "is-cmp" }]),
                    rowHTML("yielded", yielded.length ? yielded : [{ t: "\u2014", c: "is-ghost" }]),
                    rowHTML("consumer", [{ t: consumer, c: "is-act" }])
                ),
                note,
            });
        const done = (t) => ({ t, c: "is-done" });
        const act = (t) => ({ t, c: "is-act" });
        push(0, {}, [], "not started", "The API holds 1,000 customers, 100 per page. <code>all_customers</code> is a generator.");
        push(0, {}, [], "api = FakeApi(1000)", "Calling <code>all_customers(api)</code> runs no code yet, so no request has been made.");
        push(1, ["is-act"], [], "asks for first", "The <code>for</code> loop asks for a customer. Only now does the generator fetch page one.");
        push(1, ["is-done"], [act("c-0")], "gets c-0", "It yields <code>c-0</code> and pauses, keeping its cursor in a local variable.");
        push(1, ["is-done"], [done("c-0"), act("c-1")], "gets c-1", "The next customer comes from the page already in hand. No request.");
        push(1, ["is-done"], [done("c-0"), done("c-1"), done("\u2026"), act("c-29")], "gets c-29", "Customers <code>c-2</code> to <code>c-29</code> come from the same page.");
        push(1, ["is-done"], [done("c-0"), done("\u2026"), done("c-29"), act("c-30")], "gets c-30", "Then <code>c-30</code> is yielded, the 31st customer.");
        push(1, ["is-done", "is-out", "is-out"], [done("c-0"), done("\u2026"), done("c-30")], "break", "The consumer breaks. The generator is never resumed, so the other <b>nine pages are never requested</b>.");
        push(1, ["is-done", "is-out", "is-out"], [done("31 customers")], "print(api.requests) \u2192 1", "<b>Conclusion.</b> A generator turns the cursor into ordinary local state and does work <b>only when asked</b>. Guard against repeating cursors so a buggy API cannot loop you forever.");
        return frames;
    },
};

VIZ["q-28-chat-room"] = {
    title: "A chat room as mediator, with muting",
    legend: [["lg-act", "sending"], ["lg-done", "delivered"], ["lg-out", "blocked"], ["lg-cmp", "the rules"]],
    build() {
        const W = 440;
        const H = 300;
        const nodes = {
            Mia: { x: 20, y: 30, w: 110, h: 44, label: "Mia" },
            Ben: { x: 310, y: 30, w: 110, h: 44, label: "Ben" },
            Zoe: { x: 165, y: 220, w: 110, h: 44, label: "Zoe" },
            Room: { x: 160, y: 120, w: 120, h: 48, label: "Room" },
        };
        const edges = ["Mia", "Ben", "Zoe"].flatMap((m) => [
            { a: m, b: "Room", id: `say-${m}`, state: "hide" },
            { a: "Room", b: m, id: `to-${m}`, state: "hide" },
        ]);
        const frames = [];
        const push = (n, e, inbox, muted, note) =>
            frames.push({
                stage: stackHTML(
                    scene(W, H, nodes, edges, { n: { Room: "n-cmp", ...n }, e }),
                    rowHTML("muted", [{ t: muted, c: muted === "nobody" ? "is-ghost" : "is-cmp" }]),
                    panesHTML(["Mia", "Ben", "Zoe"].map((m) => ({ title: `${m}'s inbox`, items: inbox[m] || [] })))
                ),
                note,
            });
        const m = "Zoe mutes Mia";
        const lunch = "Mia: lunch?";
        const yes = "Ben: yes!";
        push({}, {}, {}, "nobody", "Mia, Ben and Zoe each join the <code>Room</code>. A member knows only the room, never another member.");
        push({ Zoe: "n-act" }, { "say-Zoe": "e-act" }, {}, m, "<code>room.mute(\"Zoe\", \"Mia\")</code> stores the rule in the room. Mia's object is not touched.");
        push({ Mia: "n-act" }, { "say-Mia": "e-act" }, {}, m, "<code>mia.say(\"lunch?\")</code> hands the text to the room, which now applies its rules to each member.");
        push({ Mia: "n-out", Room: "n-act" }, {}, {}, m, "First member is Mia herself. The room never echoes a message to its sender.");
        push({ Ben: "n-done" }, { "to-Ben": "e-done" }, { Ben: [lunch] }, m, "Ben has not muted Mia, so the message lands in his inbox.");
        push({ Zoe: "n-out" }, {}, { Ben: [lunch] }, m, "<code>(\"Zoe\", \"Mia\")</code> is in the muted set, so Zoe gets nothing.");
        push({ Ben: "n-act" }, { "say-Ben": "e-act" }, { Ben: [lunch] }, m, "Now <code>ben.say(\"yes!\")</code>. Ben also talks only to the room.");
        push({ Mia: "n-done" }, { "to-Mia": "e-done" }, { Mia: [yes], Ben: [lunch] }, m, "Mia receives it.");
        push({ Ben: "n-out", Mia: "n-done", Zoe: "n-done" }, { "to-Zoe": "e-done" }, { Mia: [yes], Ben: [lunch], Zoe: [yes] }, m, "Ben is skipped as the sender. Zoe muted only Mia, so Ben's message reaches her.");
        push({}, {}, { Mia: [yes], Ben: [lunch], Zoe: [yes] }, m, "<b>Conclusion.</b> The <b>room owns the rules</b>. A new rule changes the room and no member; with direct references every member would need a copy of each rule.");
        return frames;
    },
};

VIZ["q-29-form-snapshot"] = {
    title: "One snapshot powers Cancel and the Save button",
    legend: [["lg-act", "just changed"], ["lg-done", "snapshot / matches"], ["lg-out", "differs"], ["lg-idle", "idle"]],
    build() {
        const frames = [];
        const show = (p) => `name: ${p[0]}, city: ${p[1]}`;
        const push = (action, current, cur, dirty, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("action", [{ t: action, c: "is-act" }]),
                    panesHTML([
                        { title: "current", items: [{ text: show(current), cls: cur }] },
                        { title: "_saved (the snapshot)", items: [{ text: show(["Mia", "Oslo"]), cls: "is-done" }] },
                    ]),
                    rowHTML("Save button", [dirty === null ? { t: "not checked", c: "is-ghost" } : dirty ? { t: "active (dirty)", c: "is-out" } : { t: "disabled (clean)", c: "is-done" }])
                ),
                note,
            });
        push("open form", ["Mia", "Oslo"], "", null, "The form opens. <code>current</code> and <code>_saved</code> point at the <b>same frozen object</b>, so nothing is copied.");
        push("edit(city=\"Rome\")", ["Mia", "Rome"], "is-act", null, "<code>replace</code> builds a new <code>Profile</code> for <code>current</code>. The snapshot still says Oslo.");
        push("print dirty", ["Mia", "Rome"], "is-out", true, "<code>dirty</code> is just <code>current != _saved</code>: Rome differs from Oslo, so it is <code>True</code>.");
        push("edit(city=\"Oslo\")", ["Mia", "Oslo"], "is-act", true, "Type the old city back. This is another new object with the old values.");
        push("print dirty", ["Mia", "Oslo"], "is-done", false, "Dataclasses compare by value, so <code>dirty</code> is <code>False</code> again, with no change flag to reset.");
        push("edit(name=\"M.\")", ["M.", "Oslo"], "is-act", true, "Now change the name. <code>current</code> differs from the snapshot, so Save becomes active.");
        push("cancel()", ["Mia", "Oslo"], "is-done", false, "<code>cancel</code> assigns <code>_saved</code> back to <code>current</code>. The name is <code>Mia</code> again.");
        push("print current", ["Mia", "Oslo"], "is-done", false, "It prints <code>Profile(name='Mia', city='Oslo')</code>. <code>save()</code> would do the reverse: <code>_saved = current</code>.");
        push("Cancel + Save", ["Mia", "Oslo"], "", false, "<b>Conclusion.</b> With immutable state the <b>old value is the memento</b>. One snapshot gives both Cancel and the \"has anything changed?\" check.");
        return frames;
    },
};

VIZ["q-30-neg-node"] = {
    title: "Adding Neg to a closed union with match",
    legend: [["lg-act", "evaluating / editing"], ["lg-done", "handled or done"], ["lg-out", "missing case"], ["lg-idle", "waiting"]],
    build() {
        const frames = [];
        const W = 420;
        const H = 270;
        const nodes = {
            Add: { x: 150, y: 10, w: 120, h: 42, label: "Add" },
            Num: { x: 40, y: 100, w: 120, h: 42, label: "Num 2" },
            Neg: { x: 260, y: 100, w: 120, h: 42, label: "Neg" },
            Var: { x: 260, y: 200, w: 120, h: 42, label: "Var x" },
        };
        const edges = [{ a: "Add", b: "Num" }, { a: "Add", b: "Neg" }, { a: "Neg", b: "Var" }];
        const code = (union, neg) => [
            union,
            "match e:",
            "  case Num(value): ...",
            "  case Var(name): ...",
            "  case Add(left, right): ...",
            ...(neg ? ["  case Neg(operand): ..."] : []),
            "  case _: assert_never(e)",
        ];
        const before = "Expr = Num | Var | Add";
        const after = "Expr = Num | Var | Add | Neg";
        const edit = (union, neg, marks, note) => frames.push({ stage: codeHTML(code(union, neg), marks), note });
        edit(before, false, {}, "Data nodes are plain dataclasses, and each operation is a function with a <code>match</code>. There is no <code>accept()</code>.");
        edit(after, false, { 0: "is-act" }, "Add the <code>Neg</code> class and put it in the union.");
        edit(after, false, { 0: "is-act", 5: "is-out" }, "Now <code>assert_never(e)</code> can be reached by a <code>Neg</code>, so mypy or pyright <b>flags this function</b>, and every other one that missed it.");
        edit(after, true, { 5: "is-done", 6: "is-done" }, "Add the <code>Neg</code> case to <code>evaluate</code>. The checker is satisfied.");
        const run = (n, sub, note) => frames.push({ stage: scene(W, H, nodes, edges, { n, sub, caps: [[10, 264, "env: x = 5", "start"]] }), note });
        run({}, {}, "Run <code>evaluate</code> on <code>Add(Num(2), Neg(Var(\"x\")))</code> with <code>x = 5</code>.");
        run({ Add: "n-act" }, {}, "The root matches <code>case Add</code>, which evaluates the left side, then the right.");
        run({ Add: "n-act", Num: "n-done" }, { Num: "2" }, "<code>Num(2)</code> returns its value: 2.");
        run({ Add: "n-act", Num: "n-done", Neg: "n-act" }, { Num: "2" }, "The right side matches the new <code>case Neg</code>, which first evaluates its operand.");
        run({ Add: "n-act", Num: "n-done", Neg: "n-act", Var: "n-done" }, { Num: "2", Var: "5" }, "<code>Var(\"x\")</code> looks up <code>x</code> in the environment: 5.");
        run({ Add: "n-act", Num: "n-done", Neg: "n-done", Var: "n-done" }, { Num: "2", Var: "5", Neg: "-5" }, "<code>Neg</code> negates it: -5.");
        run({ Add: "n-done", Num: "n-done", Neg: "n-done", Var: "n-done" }, { Num: "2", Var: "5", Neg: "-5", Add: "2 + (-5) = -3" }, "<code>Add</code> combines both sides. The program prints <code>-3.0</code>.");
        frames.push({
            stage: panesHTML([
                { title: "Visitor: to add Neg", items: ["Neg class with accept()", "visit_neg on Visitor", "visit_neg in every visitor"] },
                { title: "Union: to add Neg", items: [{ text: "Neg dataclass", cls: "is-done" }, { text: "add to Expr", cls: "is-done" }, { text: "a case in every match", cls: "is-done" }] },
            ]),
            note: "<b>Conclusion.</b> Both designs make the checker list every unhandled operation. The <b>closed union</b> does it with less ceremony, so modern Python and TypeScript favour it; Visitor still suits open, plugin-style hierarchies.",
        });
        return frames;
    },
};

/* ---- question animations, batch 4 ---- */

VIZ["q-31-json-rule"] = {
    title: "Walking a JSON rule tree with an operator allow-list",
    legend: [["lg-act", "evaluating now"], ["lg-done", "true"], ["lg-out", "false or rejected"], ["lg-idle", "not evaluated"]],
    build() {
        const tree = ['["and",', '  ["==", "plan", "pro"],', '  [">", "seats", 5]', ']'];
        const bad = ['["exec", "rm -rf /"]'];
        const frames = [];
        const push = (lines, marks, facts, result, cls, note) =>
            frames.push({
                stage: stackHTML(
                    codeHTML(lines, marks),
                    rowHTML("facts", facts.map((t) => ({ t, c: "is-cmp" }))),
                    rowHTML("result", [{ t: result, c: cls }])
                ),
                note,
            });
        const pro = ["plan: pro", "seats: 8"];
        const free = ["plan: free", "seats: 8"];
        push(tree, {}, pro, "not started", "is-ghost", "The rule comes from the database as JSON, so it is already a tree. Each list is <code>[operator, ...arguments]</code>. There is no text to parse.");
        push(tree, { 0: "is-act" }, pro, "waiting", "is-cmp", "<code>evaluate()</code> reads the operator <code>and</code>. Its arguments are rules themselves, so it calls <code>evaluate()</code> on each one.");
        push(tree, { 0: "is-act", 1: "is-act" }, pro, "plan == pro ?", "is-act", "The first child uses <code>==</code>. That name is in the <code>COMPARE</code> dictionary, so it maps to <code>operator.eq</code>.");
        push(tree, { 0: "is-act", 1: "is-done" }, pro, "True", "is-done", "<code>facts[\"plan\"]</code> is <code>pro</code>, which equals the expected value. The first child is <b>true</b>.");
        push(tree, { 0: "is-act", 1: "is-done", 2: "is-act" }, pro, "8 > 5 ?", "is-act", "The second child uses <code>&gt;</code>, also on the list. It compares <code>facts[\"seats\"]</code>, 8, with 5.");
        push(tree, { 0: "is-done", 1: "is-done", 2: "is-done" }, pro, "rule: True", "is-done", "8 is greater than 5. Both children are true, so <code>and</code> returns <b>True</b>.");
        push(tree, { 0: "is-act", 1: "is-act" }, free, "plan == pro ?", "is-act", "New facts: a <code>free</code> plan with 8 seats. The same rule is walked again from the top.");
        push(tree, { 0: "is-out", 1: "is-out" }, free, "rule: False", "is-out", "<code>free</code> is not <code>pro</code>. <code>all()</code> stops at the first false child, so the seats check never runs. Result: <b>False</b>.");
        push(bad, { 0: "is-act" }, ["none"], "exec ?", "is-act", "Now a hostile rule arrives with the operator <code>exec</code>. It is not <code>and</code>, <code>or</code> or <code>not</code>.");
        push(bad, { 0: "is-out" }, ["none"], "ValueError", "is-out", "<code>exec</code> is not in <code>COMPARE</code>, so it raises <code>unknown operator 'exec'</code>. The string is data and is never run.");
        push(bad, {}, ["none"], "safe by design", "is-done", "<b>Conclusion.</b> A JSON tree plus an operator dictionary is a safe first rule engine. Only operators you listed can do anything, and no parser or <code>eval</code> is needed.");
        return frames;
    },
};

VIZ["q-32-email-value"] = {
    title: "An Email value object cleans itself once",
    legend: [["lg-act", "changing now"], ["lg-done", "valid or found"], ["lg-out", "rejected"], ["lg-cmp", "compared"]],
    build() {
        const frames = [];
        const push = (input, inCls, value, vCls, stored, sCls, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("input", [{ t: input, c: inCls }]),
                    rowHTML("value", [{ t: value, c: vCls }]),
                    rowHTML("visits", [{ t: stored, c: sCls }])
                ),
                note,
            });
        const clean = "mia@example.com";
        const key = `${clean}: 3`;
        const messy = "\u00b7\u00b7Mia@Example.com\u00b7";
        push(clean, "is-act", "not built", "is-ghost", "empty", "is-ghost", "An <code>Email</code> is about to be built. Its constructor is the only place where cleaning and checking happen.");
        push(clean, "", clean, "is-done", "empty", "is-ghost", "The text is already clean and has one <code>@</code> in the middle, so it becomes the frozen <code>value</code>.");
        push(clean, "", clean, "is-done", key, "is-done", "The object is used as a dictionary key with 3 visits. A frozen dataclass hashes and compares by value.");
        push(messy, "is-act", "not built", "is-ghost", key, "", "A lookup arrives with two spaces in front, one behind and capital letters. Dots show the spaces here.");
        push(messy, "", "Mia@Example.com", "is-act", key, "", "<code>strip()</code> removes the spaces around the address.");
        push(messy, "", clean, "is-act", key, "", "<code>lower()</code> turns the capitals into small letters. The check passes, and the cleaned text is stored.");
        push(messy, "", clean, "is-cmp", key, "is-cmp", "The dictionary compares values, not object identity. The new <code>Email</code> equals the stored key.");
        push(messy, "", clean, "is-done", key, "is-done", "The lookup returns <b>3</b>. No caller had to remember to clean anything.");
        push("mia.example.com", "is-act", "not built", "is-ghost", key, "", "Now a string without <code>@</code> is passed to the constructor.");
        push("mia.example.com", "is-out", "ValueError", "is-out", key, "", "The count of <code>@</code> is 0, not 1, so it raises <code>not an email address</code>. An invalid <code>Email</code> never exists.");
        push("any caller", "is-ghost", "always valid", "is-done", "one key each", "is-done", "<b>Conclusion.</b> Clean and check in the constructor of a value object. Every <code>Email</code> is then valid and comparable. In JavaScript, use <code>email.value</code> as the <code>Map</code> key.");
        return frames;
    },
};

VIZ["q-33-optimistic-lock"] = {
    title: "Two agents save order A-1: the version check",
    legend: [["lg-act", "acting now"], ["lg-done", "saved"], ["lg-out", "rejected or stale"], ["lg-cmp", "holds a copy"]],
    build() {
        const frames = [];
        const push = (row, mia, ben, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "Row A-1 in database", items: row },
                    { title: "Mia holds", items: mia, empty: "nothing yet" },
                    { title: "Ben holds", items: ben, empty: "nothing yet" },
                ]),
                note,
            });
        const it = (text, cls) => ({ text, cls });
        const v1 = [it("note: ''"), it("version: 1")];
        const v2 = [it("note: 'call customer'", "is-done"), it("version: 2", "is-done")];
        const copy = [it("note: ''", "is-cmp"), it("loaded version 1", "is-cmp")];
        push(v1, [], [], "The order row has an empty note and <code>version</code> 1.");
        push(v1, copy, [], "Mia opens the order. Her object remembers that she loaded version 1.");
        push(v1, copy, copy, "Ben opens it too and also gets version 1. Nobody takes a lock, so neither agent waits.");
        push(v1, [it("note: 'call customer'", "is-act"), it("WHERE version = 1", "is-act")], copy, "Mia saves. The <code>UPDATE</code> says: change the row only if its version is still 1.");
        push(v2, [it("rowcount: 1", "is-done")], copy, "The version matched, so one row changed. The note is saved and the version moves to 2.");
        push(v2, [it("done", "is-done")], [it("note: 'refund'", "is-act"), it("loaded version 1", "is-out")], "Ben now writes <code>refund</code>. His copy is out of date, but he does not know it.");
        push(v2, [it("done", "is-done")], [it("note: 'refund'", "is-act"), it("WHERE version = 1", "is-act")], "Ben saves with the same condition. The row is at version 2, so nothing matches.");
        push(v2, [it("done", "is-done")], [it("rowcount: 0", "is-out"), it("StaleOrder", "is-out")], "No row was changed, so the repository raises <code>StaleOrder</code>. Mia's note is <b>not</b> erased.");
        push(v2, [it("done", "is-done")], [it("reloads version 2", "is-act"), it("decides again", "is-act")], "Ben sees the new state, including <code>call customer</code>, and decides what to do.");
        push(v2, [it("done", "is-done")], [it("done", "is-done")], "<b>Conclusion.</b> Optimistic locking stops lost updates: remember the loaded version, update only if it is unchanged, and raise an error when no row changes.");
        return frames;
    },
};

VIZ["q-34-middleware"] = {
    title: "reduce wraps the handler, then two requests go through",
    legend: [["lg-act", "running now"], ["lg-done", "passed"], ["lg-out", "rejected"], ["lg-idle", "not reached"]],
    build() {
        const frames = [];
        const push = (layers, request, output, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("request", [request]),
                    panesHTML([{ title: "app (outer first)", items: layers.map(([text, cls]) => ({ text, cls })), stack: true }]),
                    rowHTML("printed", [output])
                ),
                note,
            });
        const none = { t: "nothing yet", c: "is-ghost" };
        const idle = { t: "none yet", c: "is-ghost" };
        const all = (a, b, c) => [["logged", a], ["require_user", b], ["handler", c]];
        const r1 = { t: "/ user Mia", c: "is-cmp" };
        const r2 = { t: "/admin no user", c: "is-cmp" };
        const p1 = { t: "/ -> hello Mia", c: "is-done" };
        const p2 = { t: "/admin -> 401", c: "is-out" };
        push([["handler", ""]], idle, none, "Start with the real handler. The list is <code>[logged, require_user]</code>, and <code>reduce</code> walks it in reverse.");
        push([["require_user", "is-act"], ["handler", ""]], idle, none, "First step: <code>require_user</code> wraps the handler and returns a new handler.");
        push([["logged", "is-act"], ["require_user", ""], ["handler", ""]], idle, none, "Second step: <code>logged</code> wraps that result. The first in the list ends up on the outside.");
        push(all("is-act", "", ""), r1, none, "A request for <code>/</code> with user Mia enters the outer layer. <code>logged</code> calls <code>next_</code> first.");
        push(all("is-cmp", "is-act", ""), r1, none, "<code>require_user</code> finds a user, so it passes the request inwards.");
        push(all("is-cmp", "is-done", "is-act"), r1, none, "The real handler returns <code>hello Mia</code>.");
        push(all("is-act", "is-done", "is-done"), r1, p1, "The response travels back out, and <code>logged</code> prints the path and the response.");
        push(all("is-act", "", ""), r2, p1, "A second request asks for <code>/admin</code> with no user. It enters <code>logged</code> again.");
        push(all("is-cmp", "is-out", ""), r2, p1, "<code>require_user</code> returns <code>\"401\"</code> itself and never calls the handler.");
        push(all("is-act", "is-out", ""), r2, p2, "<code>logged</code> is outside the check, so it also logs the rejected request.");
        push(all("is-done", "is-done", "is-done"), idle, { t: "order = the list", c: "is-done" }, "<b>Conclusion.</b> Middleware is function composition. One <code>reduce</code> over the reversed list builds the stack, and the list documents the order. No classes are needed.");
        return frames;
    },
};

VIZ["q-35-anemic-order"] = {
    title: "A shipped order gets a new line, before and after the fix",
    legend: [["lg-act", "happening now"], ["lg-done", "rule enforced"], ["lg-out", "rule broken or rejected"], ["lg-cmp", "compared"]],
    build() {
        const frames = [];
        const push = (caller, order, note) =>
            frames.push({
                stage: stackHTML(
                    panesHTML([
                        { title: "Caller", items: caller.map(([text, cls]) => ({ text, cls })) },
                        { title: "Order", items: order.map(([text, cls]) => ({ text, cls })) },
                    ])
                ),
                note,
            });
        const one = [["status: draft"], ["lines: 1"], ["total: 20"]];
        const shipped = [["status: shipped", "is-cmp"], ["lines: 1"], ["total: 20"]];
        push([["OrderService", ""]], one, "Before: <code>Order</code> is a bag of fields. It has one line worth 20, and every rule lives in <code>OrderService</code>.");
        push([["OrderService ships", "is-act"]], shipped, "The order is shipped. From now on no line may be added.");
        push([["OrderService", "is-act"], ["checks status", "is-done"]], shipped, "A caller that goes through the service is stopped, because the service checks that the status is <code>draft</code>.");
        push([["other code path", "is-act"], ["lines.append()", "is-act"]], shipped, "Another code path skips the service and appends to <code>lines</code> directly. Nothing in <code>Order</code> objects.");
        push([["other code path", "is-out"]], [["status: shipped", "is-cmp"], ["lines: 2", "is-out"], ["total: 20", "is-out"]], "The shipped order now has a second line, and the stored total is stale. This is the <b>anemic domain model</b>.");
        push([["refactor", "is-act"]], [["_status: private", "is-done"], ["_lines: private", "is-done"], ["add_line()", "is-act"]], "The fix: the rules move next to the data. Fields become private, and changes go through methods such as <code>add_line()</code>.");
        push([["any caller", "is-act"], ["add_line()", "is-act"]], [["status: draft"], ["checks draft", "is-done"], ["lines: 1", "is-done"]], "On a draft order, <code>add_line()</code> checks the status and the quantity, then adds the line.");
        push([["any caller", ""]], [["status: draft"], ["lines: 1"], ["total: computed", "is-done"]], "The total is now computed from the lines each time, so it cannot drift from them.");
        push([["any caller", "is-act"], ["add_line()", "is-act"]], [["status: shipped", "is-cmp"], ["ValueError", "is-out"], ["lines unchanged", "is-done"]], "On a shipped order, the same method raises <code>can't add lines to a shipped order</code>.");
        push([["service: load"], ["call method"], ["save"]], [["owns the rules", "is-done"], ["one way in", "is-done"]], "<b>Conclusion.</b> Put each rule next to the data it protects. The service only coordinates: load, call a domain method, save. No caller can skip the status check.");
        return frames;
    },
};

VIZ["q-36-golden-master"] = {
    title: "Changing calculate_fee() behind a golden master test",
    legend: [["lg-act", "doing now"], ["lg-done", "passing or done"], ["lg-out", "failing"], ["lg-idle", "not yet"]],
    build() {
        const names = ["pin behaviour", "extract strategy", "add provider"];
        const frames = [];
        const push = (steps, code, file, test, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("plan", names.map((t, i) => ({ t, c: steps[i] }))),
                    rowHTML("code", [code]),
                    rowHTML("golden", [file]),
                    rowHTML("test", [test])
                ),
                note,
            });
        const g = "is-ghost";
        const file = { t: "2,000 outputs", c: "is-done" };
        const pass = { t: "all match", c: "is-done" };
        const big = { t: "600-line function", c: "" };
        push([g, g, g], big, { t: "none", c: g }, { t: "no tests", c: "is-out" }, "You have a 600-line <code>calculate_fee()</code> with no tests, and a new provider is wanted next sprint.");
        push(["is-act", g, g], big, { t: "none", c: g }, { t: "2,000 inputs", c: "is-act" }, "Generate inputs with seed 42 over stripe, adyen and paypal, countries, currencies and edge amounts. The seed gives the same inputs every run.");
        push(["is-act", g, g], big, { t: "2,000 outputs", c: "is-act" }, { t: "recording", c: "is-act" }, "Run them through the current code and save every output, errors included, to <code>fees.golden.json</code>.");
        push(["is-done", g, g], big, file, pass, "Rerun and compare: all match. Today's behaviour, bugs included, is now pinned down.");
        push(["is-done", "is-act", g], { t: "move one provider", c: "is-act" }, file, { t: "run again", c: "is-cmp" }, "Refactor in a small step: move one provider's fee logic into its own strategy. Do not add the new provider yet.");
        push(["is-done", "is-act", g], { t: "slip in the move", c: "is-out" }, file, { t: "mismatch", c: "is-out" }, "Suppose the step changes a result by mistake. The comparison fails loudly, so you fix that small step before going on.");
        push(["is-done", "is-act", g], { t: "step fixed", c: "is-done" }, file, pass, "The step is fixed and the outputs match again. It is safe to commit.");
        push(["is-done", "is-done", g], { t: "fee strategies", c: "is-done" }, file, pass, "Repeat for the other providers. The golden master passes after every step, so behaviour has not changed.");
        push(["is-done", "is-done", "is-act"], { t: "new strategy", c: "is-act" }, file, pass, "Only now add the new provider, as a new strategy in a separate commit. The old cases still match.");
        push(["is-done", "is-done", "is-done"], { t: "new strategy", c: "is-done" }, { t: "new outputs added", c: "is-done" }, pass, "Add the new provider's expected outputs to the golden file on purpose, so it is protected as well.");
        push(["is-done", "is-done", "is-done"], { t: "safe to change", c: "is-done" }, file, pass, "<b>Conclusion.</b> Pin behaviour first, refactor in small steps with the test passing, then add the feature separately. Each failure points to one small change.");
        return frames;
    },
};

VIZ["q-37-fake-clock"] = {
    title: "Testing a 15-minute expiry with a clock you move",
    legend: [["lg-act", "moving now"], ["lg-done", "token valid"], ["lg-out", "token expired"], ["lg-cmp", "expiry time"]],
    build() {
        const frames = [];
        const push = (now, clockCls, expires, check, note) =>
            frames.push({
                stage: stackHTML(
                    rowHTML("fake clock", [now ? { t: now, c: clockCls } : { t: "not built", c: "is-ghost" }]),
                    rowHTML("expires", [expires ? { t: "00:15:00", c: "is-cmp" } : { t: "no token", c: "is-ghost" }]),
                    rowHTML("valid()", [check])
                ),
                note,
            });
        const no = { t: "not asked", c: "is-ghost" };
        const yes = { t: "True", c: "is-done" };
        push("", "", false, no, "The token lives for 15 minutes. Waiting that long in a test is not acceptable.");
        push("00:00:00", "is-act", false, no, "The test builds a <code>FakeClock</code> fixed at 2026-01-01, 00:00:00. It only moves when the test says so.");
        push("00:00:00", "", true, no, "<code>Token(now=clock)</code> asks the injected clock for the time and adds 15 minutes.");
        push("00:14:59", "is-act", true, no, "<code>clock.advance(minutes=14, seconds=59)</code> moves time forward instantly.");
        push("00:14:59", "", true, { t: "00:14:59 < 00:15:00", c: "is-act" }, "<code>valid()</code> asks the same clock and compares the time with the expiry.");
        push("00:14:59", "", true, yes, "One second before the limit the token is still valid. The first assert passes.");
        push("00:15:00", "is-act", true, no, "<code>clock.advance(seconds=1)</code> lands exactly on the limit.");
        push("00:15:00", "", true, { t: "00:15:00 < 00:15:00", c: "is-act" }, "The check uses <code>&lt;</code>, not <code>&lt;=</code>, so equal times do not count as earlier.");
        push("00:15:00", "", true, { t: "False", c: "is-out" }, "At exactly 15 minutes the token is expired. <code>assert not token.valid()</code> passes.");
        push("00:15:00", "", true, { t: "test passes", c: "is-done" }, "<b>Conclusion.</b> Pass time in as a dependency. The test is instant, gives the same result at any hour and checks the exact edge without patching the system clock.");
        return frames;
    },
};

VIZ["q-39-api-client"] = {
    title: "Layering a client for a flaky API limited to 100 calls a minute",
    legend: [["lg-act", "added or active"], ["lg-done", "in place"], ["lg-out", "over the limit"], ["lg-cmp", "waiting"]],
    build() {
        const frames = [];
        const push = (layers, count, note, cls = {}) =>
            frames.push({
                stage: stackHTML(
                    panesHTML([{ title: "Layers (outer first)", items: layers.map((text) => ({ text, cls: cls[text] || "" })), stack: true }]),
                    rowHTML("calls", count)
                ),
                note,
            });
        const none = [{ t: "none yet", c: "is-ghost" }];
        const names = ["adapter", "timeout", "retry", "breaker", "rate limiter", "cache"];
        const why = [
            "Start inside. The <b>adapter</b> turns the vendor's JSON and error codes into your own types.",
            "Wrap it in a <b>timeout</b>, so no call can wait forever.",
            "Add <b>retry</b> with growing, slightly random pauses, only for errors that are safe to repeat.",
            "Add a <b>circuit breaker</b> that stops calling when the service is clearly down.",
            "First draft: put a <b>rate limiter</b> here, outside retry, to hold calls before the limit is passed.",
            "The <b>cache</b> goes outermost. A cache hit costs none of the layers below it.",
        ];
        names.forEach((name, i) => push(names.slice(0, i + 1).reverse(), none, why[i], { [name]: "is-act" }));
        const draft = names.slice().reverse();
        push(draft, [{ t: "limiter: 100", c: "is-cmp" }, { t: "vendor sees: 102", c: "is-out" }],
            "Follow a failing request after 99 calls. The limiter counts it once, but retry makes 3 real attempts, so the vendor sees 102.", { "rate limiter": "is-out", retry: "is-act" });
        const fixed = ["cache", "breaker", "retry", "timeout", "rate limiter", "adapter"];
        push(fixed, none, "Move the rate limiter inside retry, next to the adapter. Now every real attempt passes through it.", { "rate limiter": "is-act" });
        push(fixed, [{ t: "limiter: 100", c: "is-done" }, { t: "vendor sees: 100", c: "is-done" }],
            "Same request again: attempt 1 is counted as call 100 and goes out. It fails, and retry tries again.", { "rate limiter": "is-done", retry: "is-act" });
        push(fixed, [{ t: "limiter: full", c: "is-cmp" }, { t: "vendor sees: 100", c: "is-done" }],
            "Attempt 2 reaches the limiter, which makes it wait for room in the limit. The vendor is never sent call 101.", { "rate limiter": "is-cmp", retry: "is-cmp" });
        push(fixed, [{ t: "every call counted", c: "is-done" }],
            "<b>Conclusion.</b> Give every layer the same interface and wrap outwards. Order matters: draw the layers and follow one failing request through them.",
            Object.fromEntries(fixed.map((n) => [n, "is-done"])));
        return frames;
    },
};

});
