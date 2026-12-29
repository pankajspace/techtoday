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
});
