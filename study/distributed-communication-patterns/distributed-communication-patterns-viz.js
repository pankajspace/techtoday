/* ==========================================================================
   TechToday - Distributed Communication Patterns Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before distributed-communication-patterns-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { progress, main, VIZ, cellsHTML, svgHTML, nodeHTML, edgeHTML, boxHTML, capHTML, bandHTML,
        dataGridHTML, arrowHTML, panesHTML, timelineHTML, seqFrames } = api;

/* ---- 1. Synchronous vs asynchronous ---- */

VIZ["sync-vs-async"] = {
    title: "Two ways to ask another service for something",
    legend: [["lg-act", "in flight"], ["lg-done", "settled"], ["lg-idle", "idle"]],
    options: [
        { value: "sync", label: "Synchronous request/reply" },
        { value: "async", label: "Asynchronous messaging" },
    ],
    build(option = "sync") {
        const W = 900;
        const H = 380;

        if (option === "async") {
            const lanes = [
                { x: 110, label: "Client", sub: "free after 40 ms" },
                { x: 340, label: "Order API", sub: "records the fact" },
                { x: 570, label: "Broker", sub: "durable buffer" },
                { x: 800, label: "Workers", sub: "own schedule" },
            ];
            const script = [
                { from: 0, to: 1, y: 110, text: "POST /orders", note: "The same request from the same client. What changes is the <em>contract</em>: the API promises to remember the order, not to finish it." },
                { from: 1, to: 2, y: 150, text: "publish OrderPlaced", note: "The API writes the order row and publishes an <code>OrderPlaced</code> event. The only thing it waits for is the broker's durable acknowledgement \u2014 a few milliseconds." },
                { from: 1, to: 0, y: 190, text: "202 Accepted \u00b7 40 ms", note: "<b><code>202 Accepted</code>, not <code>200 OK</code>.</b> The client is released in <code>40 ms</code>, but notice what it does <em>not</em> get: a payment confirmation number, because none exists yet." },
                { from: 2, to: 3, y: 230, text: "deliver \u2192 billing", note: "Billing consumes the event and charges the card. It was never on the client's clock, so a slow card network costs the client nothing." },
                { from: 2, to: 3, y: 270, text: "deliver \u2192 email (retry \u00d73)", note: "The email service is still wedged. The broker simply <b>holds the message and retries</b>. The outage turns into a queue depth on a dashboard instead of a 504 on a customer's screen." },
                { from: 3, to: 2, y: 310, text: "ack", note: "Email recovers and acks. The work finished <em>later</em> than in the synchronous version \u2014 but nothing was dropped and no human saw the failure." },
            ];
            return seqFrames(
                W, H, lanes, script,
                "Same business outcome, different promise. Press <b>Play</b> and watch how early the client is released.",
                "<b>Conclusion.</b> Asynchrony buys availability and absorbs spikes, and charges you in <b>eventual consistency</b>: for a while the order exists but is not paid for, and your UI has to say so. Reach for a queue when the caller does not need the answer \u2014 not because queues are fashionable."
            );
        }

        const lanes = [
            { x: 110, label: "Client", sub: "blocked" },
            { x: 340, label: "Order API", sub: "orchestrates" },
            { x: 570, label: "Payments", sub: "healthy" },
            { x: 800, label: "Email", sub: "wedged" },
        ];
        const script = [
            { from: 0, to: 1, y: 110, text: "POST /orders", note: "The client sends the request and <b>blocks</b>. A socket, a thread and a spinner are now hostage to everything that happens to the right of this line." },
            { from: 1, to: 2, y: 150, text: "POST /charge", note: "The Order API calls Payments inline. The client's clock is still running, even though the client has never heard of Payments." },
            { from: 2, to: 1, y: 190, text: "200 OK \u00b7 180 ms", note: "Payments answers in <code>180 ms</code>. Fine in isolation \u2014 but latencies <b>add</b>, and one slow hop is enough to make the whole request slow. The longer the chain, the more often that happens." },
            { from: 1, to: 3, y: 230, text: "POST /email", note: "Now the receipt email. It is not needed to accept the order, yet it sits in the request path \u2014 so it is in the <b>critical path</b>." },
            { from: 3, to: 1, y: 270, text: "\u2026 3 s, no reply", note: "Email is wedged: no response, no error, nothing to act on. <b>Availability multiplies</b> \u2014 four dependencies at 99.9% each leave you at 99.6%." },
            { from: 1, to: 0, y: 310, text: "504 \u2014 order failed", note: "The client sees a <code>504</code> and cannot tell what happened. <b>The card was charged.</b> One slow non-essential dependency turned into a lost order and an inconsistent ledger." },
        ];
        return seqFrames(
            W, H, lanes, script,
            "A synchronous call chain: the client holds a connection open while the Order API calls its dependencies one after another.",
            "<b>Conclusion.</b> Synchronous calls are right when the caller needs the answer to continue \u2014 a price, an auth decision, a seat. They buy simple code and immediate errors, and they charge you coupling: <b>latency is the sum of the chain, availability is the product of it</b>."
        );
    },
};

/* ---- 2. Partial failure ---- */

VIZ["partial-failure"] = {
    title: "The failure mode that does not exist in a monolith",
    legend: [["lg-act", "in flight"], ["lg-done", "settled"], ["lg-idle", "lost"]],
    build() {
        const W = 860;
        const H = 400;
        const lanes = [
            { x: 130, label: "Client", sub: "2 s timeout" },
            { x: 430, label: "Payments API", sub: "" },
            { x: 730, label: "Ledger DB", sub: "" },
        ];
        const script = [
            { from: 0, to: 1, y: 110, text: "POST /charge \u00a382.10", note: "A perfectly ordinary call. In a single process this would be a function call that either returns or throws \u2014 two outcomes." },
            { from: 1, to: 2, y: 150, text: "INSERT charge", note: "The API does the real work: it writes a row to the ledger." },
            { from: 2, to: 1, y: 190, text: "committed", note: "The write commits. <b>The money has moved.</b> Whatever happens next cannot un-happen this." },
            { from: 1, to: 0, y: 230, text: "200 OK \u2014 dropped", after: "e-idle", note: "The response is sent \u2026 and a load balancer recycles the connection underneath it. The reply never lands. <b>There is now no packet in the world that says the charge happened.</b>" },
            { from: 0, to: 1, y: 270, text: "timeout at 2 s \u2014 retry", note: "The client's timeout fires. A timeout is <em>not</em> an error code: it tells you nothing about the server. Never arrived, arrived and failed, or arrived and succeeded \u2014 all three look identical from here." },
            { from: 1, to: 2, y: 310, text: "INSERT charge (again)", note: "The retry runs the whole thing again. Without a deduplication key this is simply a second row." },
            { from: 2, to: 1, y: 350, text: "charged twice", note: "<b>\u00a3164.20.</b> The client did nothing wrong \u2014 it retried a call it had every reason to believe had failed." },
        ];
        return seqFrames(
            W, H, lanes, script,
            "In one process a call returns or throws. Across a network it has a <b>third outcome</b>: you never find out. Press <b>Play</b>.",
            "<b>Conclusion.</b> Every remote call has three outcomes \u2014 success, failure, and <b>unknown</b>. Unknown is the common one under load, and it is why the rest of this course exists: idempotency keys, deadlines, circuit breakers and outboxes are all machinery for surviving the third outcome."
        );
    },
};

/* ---- 3. The four RPC shapes ---- */

VIZ["rpc-modes"] = {
    title: "Four call shapes, one connection",
    legend: [["lg-act", "current message"], ["lg-done", "delivered"], ["lg-idle", "idle"]],
    options: [
        { value: "unary", label: "Unary RPC" },
        { value: "server", label: "Server streaming" },
        { value: "client", label: "Client streaming" },
        { value: "bidi", label: "Bidirectional streaming" },
    ],
    build(option = "unary") {
        const W = 760;
        const H = 390;
        const lanes = [
            { x: 200, label: "Client stub", sub: "generated code" },
            { x: 560, label: "Server", sub: "generated stub" },
        ];
        /* One message per line: [from, to, text, note]. y is set from the position. */
        const rows = (list) => list.map(([from, to, text, note], i) => ({ from, to, y: 110 + i * 36, text, note }));
        const scripts = {
            unary: {
                intro: "<b>Unary</b> is the shape everyone knows: one request, one response, on a single HTTP/2 stream. We follow <code>GetOrder</code> frame by frame.",
                steps: rows([
                    [0, 1, "connect: TCP + TLS (once)", "Before the first call the channel opens one TCP connection with TLS. It stays open and is <b>reused</b> by later calls."],
                    [0, 1, "HEADERS :path /Orders/GetOrder", "The client calls what looks like a local method. The stub opens stream <code>1</code> and sends headers that name the method."],
                    [0, 1, "DATA id=\"A-4471\" + END", "The arguments are encoded as protobuf and sent. The client marks its side of the stream as finished."],
                    [1, 0, "HEADERS :status 200", "The server starts its answer. HTTP <code>200</code> only says the request reached gRPC, not that the call worked."],
                    [1, 0, "DATA Order \u00b7 104 bytes", "One message comes back. Binary framing gives <code>104 bytes</code> where the same JSON was <code>412</code>."],
                    [1, 0, "TRAILERS grpc-status: 0", "The real result arrives last, in the trailers: <code>0</code> means OK. The stream is now closed."],
                    [0, 1, "stream 3: GetOrder A-4472", "The next call is a new stream on the <b>same</b> connection, so there is no new handshake."],
                ]),
                outro: "<b>Conclusion.</b> Use unary for everything that fits request and reply. It is the easiest shape to retry, time out and load balance per call.",
            },
            server: {
                intro: "<b>Server streaming</b>: one request, many responses. Think &ldquo;subscribe&rdquo;, or &ldquo;give me this large result in pieces&rdquo;.",
                steps: rows([
                    [0, 1, "HEADERS /WatchShipment", "The client opens one stream for shipment <code>A-4471</code>."],
                    [0, 1, "DATA id=\"A-4471\" + END", "It sends its only message and closes its side. The client will not send again."],
                    [1, 0, "HEADERS :status 200", "The server accepts and keeps its side of the stream open."],
                    [1, 0, "status: PICKED", "The first update arrives the moment it exists. There is no polling interval and no empty responses."],
                    [1, 0, "status: IN_TRANSIT", "Later updates travel on the same stream, with no new handshake per message."],
                    [1, 0, "status: DELIVERED", "The last data message. The client cannot yet know that it is the last one."],
                    [1, 0, "TRAILERS grpc-status: 0", "The server ends the stream with an explicit status. <b>A clean end is part of the contract</b>: never make clients guess from silence."],
                ]),
                outro: "<b>Conclusion.</b> Server streaming replaces polling loops. The cost: after a break the client must say where it got to, so put a resume token in every message.",
            },
            client: {
                intro: "<b>Client streaming</b>: many requests, one response. This is bulk upload: telemetry, log batches, a large file.",
                steps: rows([
                    [0, 1, "HEADERS /UploadRows", "The client opens the stream and does not wait for an answer before sending."],
                    [0, 1, "DATA chunk 1 of 3", "The first piece goes out."],
                    [0, 1, "DATA chunk 2 of 3", "No round trip per chunk. That is the whole point: one setup is shared by the entire upload."],
                    [0, 1, "DATA chunk 3 of 3", "HTTP/2 flow control slows the client down if the server reads more slowly than the client writes."],
                    [0, 1, "END_STREAM", "The client closes its side to say &ldquo;that was everything&rdquo;. Without this the server keeps waiting."],
                    [1, 0, "UploadSummary rows=41209", "Only now does the server answer, once, with a summary."],
                    [1, 0, "TRAILERS grpc-status: 0", "OK status closes the stream. If it breaks before this, the client <b>does not know</b> how much was saved."],
                ]),
                outro: "<b>Conclusion.</b> Client streaming beats a <code>POST /batch</code> with a size limit you keep raising. Make the upload safe to repeat, for example with an id per chunk.",
            },
            bidi: {
                intro: "<b>Bidirectional streaming</b>: both sides send whenever they like, on one stream, independently.",
                steps: rows([
                    [0, 1, "HEADERS /StreamPrices", "The client opens one stream. It will stay open for a long time."],
                    [0, 1, "subscribe(AAPL)", "The client says what it cares about right now."],
                    [1, 0, "tick AAPL 214.02", "The server pushes without being asked again."],
                    [0, 1, "add(MSFT)", "<b>The client sends in the middle of the stream.</b> This separates bidi from server streaming: the subscription changes with no reconnect."],
                    [1, 0, "tick MSFT 501.77", "Neither direction blocks the other. HTTP/2 flow control measures each one separately."],
                    [1, 0, "tick AAPL 214.10", "Order is guaranteed <em>within</em> one direction of one stream, and nowhere else."],
                    [0, 1, "END_STREAM", "The client closes only its own side. The server may still send what is left."],
                    [1, 0, "TRAILERS grpc-status: 0", "The server finishes with a status, and the stream is closed."],
                ]),
                outro: "<b>Conclusion.</b> Bidi is close to a WebSocket with a schema. It is also the hardest to operate: long-lived streams defeat per-request load balancing, and you must design the reconnect yourself.",
            },
        };
        const s = scripts[option] || scripts.unary;
        return seqFrames(W, H, lanes, s.steps, s.intro, s.outro);
    },
};

/* ---- 4. Wire formats ---- */

VIZ["wire-formats"] = {
    title: "The same order, five encodings",
    legend: [["lg-act", "under discussion"], ["lg-cmp", "compared"], ["lg-done", "recommended"]],
    build() {
        const rows = [
            ["Encoding", "Bytes", "Self-describing", "Schema needed", "Good for"],
            ["JSON", "412", "yes", "no", "public APIs, debugging"],
            ["JSON + gzip", "241", "yes", "no", "JSON you cannot replace"],
            ["MessagePack", "298", "yes", "no", "drop-in binary JSON"],
            ["Protobuf", "104", "no", "yes (.proto)", "internal RPC"],
            ["Avro", "82", "no", "yes (registry)", "event logs, analytics"],
        ];
        const HEAD = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "0,4": "is-head" };
        const row = (r, cls) => {
            const m = {};
            for (let c = 0; c < 5; c += 1) m[`${r},${c}`] = cls;
            return m;
        };
        const at = (...ms) => Object.assign({}, HEAD, ...ms);
        const frames = [];
        frames.push({
            stage: dataGridHTML(rows, HEAD),
            note: "One order \u2014 an id, a customer, an amount, a currency, a timestamp and three line items \u2014 encoded five ways. The sizes are typical for one such order; measure your own. The interesting column is not <em>Bytes</em>.",
        });
        frames.push({
            stage: dataGridHTML(rows, at(row(1, "is-act"))),
            note: "<b>JSON, 412 bytes.</b> Every field name is repeated in every message, as text. You pay for the string <code>\"customerId\"</code> a million times a day. In exchange anyone can read it with <code>curl</code> and nobody needs your schema file.",
        });
        frames.push({
            stage: dataGridHTML(rows, at(row(1, "is-cmp"), row(2, "is-act"))),
            note: "<b>gzip gets you most of the way.</b> Repeated field names compress brilliantly \u2014 <code>241 bytes</code> for one line of config. Turn this on before you even consider changing format.",
        });
        frames.push({
            stage: dataGridHTML(rows, at(row(1, "is-cmp"), row(2, "is-cmp"), row(3, "is-act"))),
            note: "<b>MessagePack, 298 bytes.</b> Binary, but still self-describing \u2014 it keeps the field names, just encodes them more tightly. A drop-in swap that buys 30%, not 4\u00d7.",
        });
        frames.push({
            stage: dataGridHTML(rows, at(row(1, "is-cmp"), row(3, "is-cmp"), row(4, "is-act"))),
            note: "<b>Protobuf, 104 bytes.</b> Field <em>names</em> are replaced by <em>tag numbers</em> from the <code>.proto</code>, and integers are varint-encoded. That is where the 4\u00d7 comes from \u2014 and why a receiver without the schema sees only bytes.",
        });
        frames.push({
            stage: dataGridHTML(rows, at(row(4, "is-cmp"), row(5, "is-act"))),
            note: "<b>Avro, 82 bytes.</b> Avro writes no field tags at all \u2014 just values in schema order, so the reader must have the writer's schema. A file stores that schema once at the top; a Kafka message carries a 5-byte prefix with the schema id. Hard to beat for a billion records of one shape, awkward for a one-off request.",
        });
        frames.push({
            stage: dataGridHTML(rows, at(row(1, "is-done"), row(4, "is-done"))),
            note: "<b>Conclusion.</b> Use <b>JSON at the edge</b>, where humans and browsers live, and <b>Protobuf or Avro inside</b>, where the same shape repeats billions of times. The decisive question is never bytes \u2014 it is whether both ends can be trusted to hold the same schema.",
        });
        return frames;
    },
};

/* ---- 5. Schema evolution ---- */

VIZ["schema-evolution"] = {
    title: "Changing a message without a flag day",
    legend: [["lg-act", "changed"], ["lg-done", "compatible"], ["lg-out", "breaks"], ["lg-idle", "unchanged"]],
    build() {
        const pane = (title, items) => ({ title, items, stack: true });
        const frames = [];
        frames.push({
            stage: panesHTML([
                pane("Producer \u2014 v1", ["1 orderId: string", "2 amount: int64", "3 currency: string"]),
                pane("Consumer \u2014 v1", ["reads 1, 2, 3", "\u2713 agreed"]),
            ]),
            note: "The starting point: both sides hold the same schema. In a distributed system this state lasts exactly as long as it takes someone to open a pull request.",
        });
        frames.push({
            stage: panesHTML([
                pane("Producer \u2014 v2", ["1 orderId: string", "2 amount: int64", "3 currency: string", { text: "4 couponCode: string", cls: "is-act" }]),
                pane("Consumer \u2014 v1", ["reads 1, 2, 3", { text: "skips unknown tag 4", cls: "is-done" }]),
            ]),
            note: "<b>Adding an optional field is safe.</b> The old consumer meets tag <code>4</code>, does not recognise it, and skips it using the length prefix. That is <b>forward compatibility</b>: an old reader copes with new data.",
        });
        frames.push({
            stage: panesHTML([
                pane("Producer \u2014 v1", ["1 orderId", "2 amount", "3 currency"]),
                pane("Consumer \u2014 v2", ["reads 1, 2, 3", { text: "4 couponCode \u2192 default \"\"", cls: "is-done" }]),
            ]),
            note: "The mirror case: a <b>new consumer reading old data</b> fills the missing field with its default. That is <b>backward compatibility</b> \u2014 and precisely why the new field must have a sensible default and must not be required.",
        });
        frames.push({
            stage: panesHTML([
                pane("Producer \u2014 v3", ["1 orderId", "2 amount", { text: "3 currency \u2014 REMOVED", cls: "is-out" }]),
                pane("Consumer \u2014 v1", ["reads 1, 2", { text: "currency \u2192 \"\" \u2192 bills in \u00a3", cls: "is-out" }]),
            ]),
            note: "<b>Removing a field a consumer needs is a silent break.</b> Nothing throws. The consumer takes the default and cheerfully bills a Japanese customer in pounds. Deprecate, watch the usage metric fall to zero, delete months later.",
        });
        frames.push({
            stage: panesHTML([
                pane("Producer \u2014 v4", ["1 orderId", { text: "2 amount \u2192 amountMinor", cls: "is-act" }, "3 currency"]),
                pane("Consumer \u2014 v1", [{ text: "reads tag 2 as amount", cls: "is-done" }, "\u2713 unaffected"]),
            ]),
            note: "<b>Renaming is free; renumbering is fatal.</b> The wire carries tag <code>2</code>, never the word <code>amount</code>. Rename in your IDE all you like \u2014 but write <code>reserved 2;</code> if you ever drop it, so nobody recycles the tag for a different type.",
        });
        frames.push({
            stage: panesHTML([
                pane("Producer \u2014 v5", ["1 orderId", "2 amountMinor", { text: "3 currency: string \u2192 enum", cls: "is-out" }]),
                pane("Consumer \u2014 v1", [{ text: "got varint, want string", cls: "is-out" }, { text: "\u2717 skipped, currency = \"\"", cls: "is-out" }]),
            ]),
            note: "<b>Changing a field's type on the same tag is the one thing you can never do.</b> The reader checks the wire type; a string became a varint, so most parsers treat the field as unknown and leave the default. Nothing throws, and the currency is gone. Add a new tag and migrate readers across.",
        });
        frames.push({
            stage: panesHTML([
                pane("Rules that always hold", [
                    { text: "add optional + default \u2192 safe", cls: "is-done" },
                    { text: "rename \u2192 safe, tags are the contract", cls: "is-done" },
                    { text: "remove \u2192 deprecate, then reserve", cls: "is-act" },
                    { text: "retype or renumber \u2192 never", cls: "is-out" },
                ]),
                pane("How you enforce it", [
                    "a schema registry rejects bad versions",
                    "buf breaking / avro compat check in CI",
                    "backward: upgrade consumers first",
                    "forward: upgrade producers first",
                ]),
            ]),
            note: "<b>Conclusion.</b> You never get to upgrade both sides at once \u2014 during any rollout v1 and v2 are both live and talking to each other. Compatibility is a property you <b>enforce in CI with a registry</b>, not a convention you hope people remember.",
        });
        return frames;
    },
};

/* ---- 6. Service discovery ---- */

VIZ["service-discovery"] = {
    title: "Finding an address that keeps changing",
    legend: [["lg-act", "current step"], ["lg-done", "healthy"], ["lg-out", "evicted"], ["lg-idle", "unknown"]],
    build() {
        const W = 820;
        const H = 320;
        const draw = (states, caption, client) => {
            let s = bandHTML(360, 26, 430, 266, "orders service \u2014 instances");
            s += boxHTML(30, 130, 150, 54, "checkout", client || "n-idle", "the caller");
            s += boxHTML(210, 136, 120, 44, "registry", "n-cmp", "");
            s += arrowHTML(180, 157, 208, 157, client ? "e-act" : "e-idle");
            states.forEach((st, i) => {
                s += boxHTML(400, 54 + i * 58, 180, 42, st.label, st.state, "");
                s += arrowHTML(332, 157, 396, 75 + i * 58, st.state === "n-out" ? "e-idle" : "e-done");
                if (st.tag) s += capHTML(600, 80 + i * 58, st.tag, "start");
            });
            if (caption) s += capHTML(410, 310, caption, "start");
            return svgHTML(W, H, s);
        };
        const insts = (a, b, c) => [
            { label: "10.0.1.7:8080", state: a },
            { label: "10.0.2.9:8080", state: b },
            { label: "10.0.3.4:8080", state: c },
        ];
        const frames = [];
        frames.push({
            stage: draw(insts("n-idle", "n-idle", "n-idle"), "nothing knows about anything yet"),
            note: "Three instances of the orders service exist. Their addresses were handed out by a scheduler thirty seconds ago and will change again at the next deploy. <b>Hard-coding them is not an option.</b>",
        });
        frames.push({
            stage: draw(insts("n-act", "n-act", "n-act"), "each instance registers itself on boot"),
            note: "On boot each instance <b>registers</b> its address \u2014 with Consul, etcd, Eureka, or in Kubernetes with the API server via Endpoints. Self-registration wins because only the instance knows when it is genuinely ready to serve.",
        });
        frames.push({
            stage: draw(insts("n-done", "n-done", "n-done"), "registry probes /healthz every 5 s"),
            note: "Registration alone is not enough \u2014 a crashed process cannot deregister itself. The registry <b>health-checks continuously</b> and entries carry a TTL, so a silent instance falls out on its own.",
        });
        frames.push({
            stage: draw(insts("n-done", "n-done", "n-done"), "resolve orders.internal \u2192 3 addresses", "n-act"),
            note: "Checkout asks for <code>orders.internal</code> and gets back the <b>whole healthy set</b>, not a single address. That matters: with the full list the caller can balance load itself instead of pinning to whatever DNS happened to answer first.",
        });
        frames.push({
            stage: draw(insts("n-done", "n-out", "n-done"), "10.0.2.9 failed 3 probes \u2014 evicted", "n-act"),
            note: "The middle instance stops answering and is <b>evicted</b>. The registry pushes the change, or the client re-resolves on a short TTL. The gap between &ldquo;dead&rdquo; and &ldquo;known dead&rdquo; is <em>probe interval \u00d7 failure threshold</em> \u2014 pick it deliberately, it is your blast radius.",
        });
        frames.push({
            stage: draw([...insts("n-done", "n-out", "n-done"), { label: "10.0.4.2:8080", state: "n-act", tag: "warming up" }], "the scheduler starts a replacement", "n-act"),
            note: "A replacement boots and registers. Nobody edited a config file and nobody restarted checkout. <b>Give new instances a warm-up</b> \u2014 a cache-cold, JIT-cold process that takes full traffic instantly looks exactly like an outage.",
        });
        frames.push({
            stage: draw([...insts("n-done", "n-out", "n-done"), { label: "10.0.4.2:8080", state: "n-done", tag: "serving" }], "steady state, no human involved"),
            note: "<b>Conclusion.</b> Discovery is a <em>freshness</em> problem, not a lookup problem. Every design \u2014 DNS with short TTLs, a sidecar watching the registry, a client library that subscribes \u2014 is trading how stale the caller's address list may be against how much load the registry can take.",
        });
        return frames;
    },
};

/* ---- 7. Load balancing ---- */

VIZ["load-balancing"] = {
    title: "Picking one of N, badly and well",
    legend: [["lg-act", "chosen"], ["lg-done", "busy"], ["lg-out", "gone"], ["lg-idle", "free"]],
    options: [
        { value: "rr", label: "Round robin" },
        { value: "least", label: "Least connections" },
        { value: "hash", label: "Consistent hashing" },
    ],
    build(option = "rr") {
        const frames = [];

        if (option === "hash") {
            const keys = ["user:14", "user:29", "user:31", "user:57", "user:62", "user:88"];
            const table = (head, cols, marks = {}) => {
                const m = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
                Object.entries(marks).forEach(([row, cls]) => {
                    m[`${row},1`] = cls;
                    m[`${row},2`] = cls;
                });
                return dataGridHTML([["key", head[0], head[1]], ...keys.map((k, i) => [k, cols[0][i], cols[1][i]])], m);
            };
            const pos = ["14", "29", "31", "57", "62", "88"];
            const unknown = ["?", "?", "?", "?", "?", "?"];
            const mod3 = ["C", "C", "B", "A", "C", "B"];
            const ring = ["A", "B", "B", "C", "C", "A"];
            const push = (stage, note) => frames.push({ stage, note });
            push(table(["hash", "node"], [pos, unknown]),
                "Hashing picks a node by <em>key</em>, not by turn, so each user's data stays in one node's cache. There are three nodes <code>A, B, C</code>. To keep the maths easy, pretend <code>hash(user:29) = 29</code>.");
            push(table(["hash % 3", "node"], [["2", "2", "1", "0", "2", "1"], mod3]),
                "The naive rule is <code>hash(key) % N</code> with <code>0=A, 1=B, 2=C</code>. <code>user:29</code> gives <code>29 % 3 = 2</code>, so node <b>C</b>.");
            push(table(["hash % 3", "node"], [["2", "2", "1", "0", "2", "1"], mod3], { 2: "is-act" }),
                "Every request for <code>user:29</code> lands on <b>C</b> again, so C's cache gets warm. While the node set does not change, this works well.");
            push(table(["hash % 3", "node"], [["2", "2", "1", "0", "2", "1"], mod3], { 3: "is-out", 6: "is-out" }),
                "Node <b>B</b> dies. Only <code>user:31</code> and <code>user:88</code> lived there, so ideally only those <b>2 keys</b> should move.");
            push(table(["hash % 2", "node"], [["0", "1", "1", "1", "0", "0"], ["A", "C", "C", "C", "A", "A"]], { 1: "is-out", 3: "is-out", 4: "is-out", 5: "is-out", 6: "is-out" }),
                "But now <code>N = 2</code> (<code>0=A, 1=C</code>), and the divisor changed for everyone. <b>5 of 6 keys move</b>. Most caches are cold at once and the database takes the hit.");
            push(table(["ring position", "next node"], [pos, unknown]),
                "<b>Consistent hashing.</b> Put the nodes on a ring numbered <code>0-99</code>: <code>A</code> at 20, <code>B</code> at 40, <code>C</code> at 70. A key belongs to the next node clockwise.");
            push(table(["ring position", "next node"], [pos, ring], { 6: "is-act" }),
                "<code>user:29</code> goes to B (40), <code>user:57</code> to C (70). <code>user:88</code> passes 99, wraps to 0 and lands on <b>A</b>. No divisor is used anywhere.");
            push(table(["ring position", "next node"], [pos, ["A", "C", "C", "C", "C", "A"]], { 2: "is-act", 3: "is-act" }),
                "B dies again. Its keys <code>user:29</code> and <code>user:31</code> walk on to C. <b>The other 4 keys do not move.</b>");
            push(table(["ring position", "next node"], [pos, ["A", "A", "C", "C", "C", "A"]], { 2: "is-act", 3: "is-act" }),
                "One problem is left: C got all of B's load. With <b>virtual nodes</b> each server sits at many points on the ring, so B's keys spread over both survivors, here one to A and one to C.");
            push(table(["ring position", "next node"], [pos, ["A", "A", "C", "C", "C", "A"]], { 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-done", 6: "is-done" }),
                "<b>Conclusion.</b> <code>hash % N</code> moves almost every key when N changes. Consistent hashing moves only about <code>K/N</code> of them, and about <b>150 virtual nodes</b> per server keep the shares even.");
            return frames;
        }

        const W = 720;
        const H = 300;
        const names = ["server 1", "server 2 (slow)", "server 3"];
        const draw = (load, active, caption) => {
            let s = boxHTML(20, 120, 110, 50, "clients", "n-idle", "");
            s += boxHTML(180, 120, 120, 50, "balancer", "n-cmp", "");
            s += arrowHTML(132, 145, 176, 145, "e-act");
            load.forEach((n, i) => {
                const st = active === i ? "n-act" : n > 2 ? "n-out" : n > 0 ? "n-done" : "n-idle";
                s += boxHTML(400, 30 + i * 90, 200, 52, names[i], st, `${n} in flight`);
                s += arrowHTML(302, 145, 396, 56 + i * 90, active === i ? "e-act" : "e-idle");
            });
            if (caption) s += capHTML(400, 292, caption, "start");
            return svgHTML(W, H, s);
        };

        if (option === "least") {
            const steps = [
                { load: [0, 0, 0], pick: null, note: "Same setup, same broken server 2 \u2014 but now the balancer keeps a counter of <b>outstanding requests per server</b> and sends each new request to the smallest one." },
                { load: [1, 0, 0], pick: 0, note: "First request goes to server 1; its counter rises to 1." },
                { load: [1, 1, 0], pick: 1, note: "Server 2 is still tied at 0, so it gets one too. <b>A least-connections balancer cannot avoid a slow server it has never tried.</b>" },
                { load: [1, 1, 1], pick: 2, note: "Server 3 takes the third." },
                { load: [0, 1, 0], pick: null, note: "Servers 1 and 3 finish in 40 ms and their counters drop back to zero. Server 2 is still holding its request \u2014 <b>and that is the signal</b>." },
                { load: [1, 1, 0], pick: 0, note: "Because server 2's counter never came down, it is never the minimum again. Traffic routes around it automatically." },
                { load: [1, 1, 1], pick: 2, note: "The next request goes to server 3, and so on. Slowness is now <em>self-limiting</em> instead of self-amplifying." },
                { load: [2, 1, 2], pick: 0, note: "Under load the healthy pair absorbs almost everything while the sick server holds exactly one request. No health check fired; no human intervened." },
            ];
            steps.forEach((st, i) => {
                frames.push({
                    stage: draw(st.load, st.pick, i === 0 ? "counters start at zero" : `queue: ${st.load.join(" / ")}`),
                    note: i === 0 ? st.note : `<b>Step ${i}.</b> ${st.note}`,
                });
            });
            frames.push({
                stage: draw([2, 1, 2], null, "the slow server is quietly starved"),
                note: "<b>Conclusion.</b> Least-connections (or its cousin, <b>least-request with two random choices</b>) is the best default for internal traffic because in-flight count is a live measure of capacity. Round robin only makes sense when every request costs the same and every server is identical \u2014 which is almost never true.",
            });
            return frames;
        }

        const steps = [
            { load: [0, 0, 0], pick: null, note: "Three servers behind one balancer. Server 2 has a sick disk and answers in 3 s instead of 40 ms \u2014 but it is still up, still passing its health check, still returning 200s." },
            { load: [1, 0, 0], pick: 0, note: "Round robin sends request 1 to server 1. Simple, stateless, fair by count." },
            { load: [1, 1, 0], pick: 1, note: "Request 2 goes to server 2. It will sit there for three seconds." },
            { load: [1, 1, 1], pick: 2, note: "Request 3 to server 3. So far this looks perfect." },
            { load: [1, 2, 1], pick: 1, note: "Requests 1 and 3 have already finished; server 2 is still busy \u2014 and round robin hands it another one anyway. <b>The algorithm counts turns, not work.</b>" },
            { load: [1, 3, 1], pick: 1, note: "And another. Server 2's queue is growing while the healthy servers idle between requests." },
            { load: [1, 5, 1], pick: 1, note: "<b>One third of your users are now queued behind a machine that everybody can see is broken.</b> Your p50 looks fine. Your p99 is on fire." },
        ];
        steps.forEach((st, i) => {
            frames.push({
                stage: draw(st.load, st.pick, i === 0 ? "health checks: all green" : `queue: ${st.load.join(" / ")}`),
                note: i === 0 ? st.note : `<b>Step ${i}.</b> ${st.note}`,
            });
        });
        frames.push({
            stage: draw([1, 5, 1], null, "equal shares, unequal service"),
            note: "<b>Conclusion.</b> Round robin distributes <em>requests</em> equally, which is only what you want if it also distributes <em>work</em> equally. A grey-failing server is the standard counter-example, and it is why production systems use least-connections, EWMA latency, or power-of-two-choices instead.",
        });
        return frames;
    },
};

/* ---- 8. API gateway ---- */

VIZ["api-gateway"] = {
    title: "Five calls over mobile, or one",
    legend: [["lg-act", "in flight"], ["lg-done", "settled"], ["lg-idle", "idle"]],
    options: [
        { value: "direct", label: "Client calls each service" },
        { value: "gateway", label: "Client calls a gateway" },
    ],
    build(option = "direct") {
        const W = 900;
        const H = 400;
        if (option === "gateway") {
            const lanes = [
                { x: 110, label: "Mobile app", sub: "one 4G round trip" },
                { x: 340, label: "Gateway / BFF", sub: "in the datacentre" },
                { x: 570, label: "orders + user", sub: "" },
                { x: 800, label: "reviews + stock", sub: "" },
            ];
            const script = [
                { from: 0, to: 1, y: 110, text: "GET /home", note: "<b>One</b> request over the slow, lossy link. The gateway now owns the fan-out, and it is sitting in the same datacentre as the services \u2014 sub-millisecond hops." },
                { from: 1, to: 2, y: 150, text: "auth: verify JWT", note: "Authentication, rate limiting and request logging happen <em>once</em>, at the edge, rather than being re-implemented in five services with five subtly different bugs." },
                { from: 1, to: 2, y: 190, text: "orders + user (parallel)", note: "The gateway fans out <b>in parallel</b>. The client could not do this reliably: mobile runtimes cap concurrent connections and 4G punishes each new TLS handshake." },
                { from: 1, to: 3, y: 230, text: "reviews + stock (parallel)", note: "The internal calls run at the same time. Total internal time is the <em>slowest</em> call, not the sum." },
                { from: 3, to: 1, y: 270, text: "reviews timed out \u2014 skip", note: "Reviews is slow, so the gateway drops it and returns the page without that section. <b>Partial responses are a product decision the gateway is well placed to make.</b>" },
                { from: 1, to: 0, y: 310, text: "one JSON page \u00b7 240 ms", note: "The client gets exactly the shape its screen needs \u2014 that tailoring is what makes it a <b>BFF</b> (backend for frontend) rather than a generic proxy." },
            ];
            return seqFrames(
                W, H, lanes, script,
                "Now put a gateway in the datacentre and let it do the fan-out.",
                "<b>Conclusion.</b> A gateway is worth it for <b>edge concerns</b> \u2014 TLS, auth, rate limiting, aggregation, response shaping. The danger is that it becomes a place where business logic accumulates: the moment shipping a feature means editing the gateway <em>and</em> a service, you have rebuilt the ESB everyone spent the 2010s escaping."
            );
        }
        const lanes = [
            { x: 110, label: "Mobile app", sub: "180 ms RTT" },
            { x: 340, label: "orders", sub: "" },
            { x: 570, label: "user + reviews", sub: "" },
            { x: 800, label: "stock + shipping", sub: "" },
        ];
        const script = [
            { from: 0, to: 1, y: 110, text: "GET /orders (TLS handshake)", note: "One screen needs data from five services. Call one: a DNS lookup, a TCP handshake and a TLS handshake before a single byte of payload moves." },
            { from: 1, to: 0, y: 150, text: "200 OK \u00b7 180 ms", note: "The response is fine. The <b>180 ms round trip</b> is the problem, and it is mostly the mobile network, not your code." },
            { from: 0, to: 2, y: 190, text: "GET /user, GET /reviews", note: "Two more, and the client must now know five hostnames, five auth schemes and five error formats. <b>Your internal topology has leaked into an app you cannot redeploy.</b>" },
            { from: 2, to: 0, y: 230, text: "200, 200", note: "Every one of these is a separate TLS session and a separate chance for the radio to drop." },
            { from: 0, to: 3, y: 270, text: "GET /stock, GET /shipping", note: "The last two. If any single call fails the screen is half-rendered, and the retry logic lives in a mobile binary that takes two weeks to ship." },
            { from: 3, to: 0, y: 310, text: "200, 503", note: "Shipping is down. The client has to decide what a half-loaded page means \u2014 a decision your backend team is far better placed to make." },
        ];
        return seqFrames(
            W, H, lanes, script,
            "A mobile client talking to five services directly. Watch the round trips add up \u2014 and watch what leaks.",
            "<b>Conclusion.</b> Direct calls are fine between servers in the same datacentre. Across a phone network they are expensive and brittle: <b>five calls, five auth integrations, and your service boundaries baked into an app store binary</b>."
        );
    },
};

/* ---- 9. Service mesh ---- */

VIZ["service-mesh"] = {
    title: "Moving reliability out of your code",
    legend: [["lg-act", "in flight"], ["lg-done", "settled"], ["lg-idle", "idle"]],
    build() {
        const W = 920;
        const H = 400;
        const lanes = [
            { x: 120, label: "checkout", sub: "your code" },
            { x: 360, label: "sidecar (out)", sub: "Envoy" },
            { x: 620, label: "sidecar (in)", sub: "Envoy" },
            { x: 860, label: "orders", sub: "your code" },
        ];
        const script = [
            { from: 0, to: 1, y: 110, text: "GET orders.internal/v1/1 \u2014 plain HTTP", note: "Your code makes a plain, unencrypted call to <code>localhost</code>. It contains no retry logic, no TLS setup and no metrics code. <b>iptables rules redirect it into the sidecar</b>, which your process never knew was there." },
            { from: 1, to: 2, y: 150, text: "mTLS, both certs rotated hourly", note: "The sidecar upgrades the hop to <b>mutual TLS</b> using a workload identity certificate it rotates automatically. Encryption in transit and service-to-service authentication arrive without a line of application change." },
            { from: 2, to: 3, y: 190, text: "plain HTTP to the app", note: "The receiving sidecar terminates TLS, checks an authorization policy (&ldquo;may checkout call orders?&rdquo;) and hands a plain request to the app on localhost." },
            { from: 3, to: 2, y: 230, text: "503 \u2014 instance restarting", note: "This instance is mid-restart. Your application code would have to handle this; the sidecar handles it first." },
            { from: 2, to: 1, y: 270, text: "503 propagated", note: "The outbound sidecar sees the 503, and its policy says <code>retryOn: 5xx, attempts: 2</code>." },
            { from: 1, to: 2, y: 310, text: "retry \u2192 a different instance", note: "<b>The retry goes to a healthy instance</b>, chosen by the sidecar's own load balancer with outlier detection already excluding the bad one." },
            { from: 1, to: 0, y: 350, text: "200 OK \u00b7 + trace span", note: "Your code sees one successful call. The mesh emitted latency, error-rate and trace data for both hops \u2014 uniform across every language in the fleet." },
        ];
        return seqFrames(
            W, H, lanes, script,
            "A service mesh puts a proxy next to every process and moves retries, mTLS, load balancing and telemetry into it.",
            "<b>Conclusion.</b> A mesh buys <b>uniform policy across polyglot services</b> with no library upgrades. It charges you two extra hops of latency, a control plane to operate, and a new place to look when something breaks. Below roughly a dozen services a shared client library is usually the better trade."
        );
    },
};

/* ---- 10. Timeouts and deadline propagation ---- */

VIZ["timeout-deadline"] = {
    title: "Whose clock is the caller actually on?",
    legend: [["lg-cmp", "working"], ["lg-act", "useful work"], ["lg-out", "wasted"], ["lg-done", "answered"]],
    options: [
        { value: "none", label: "Every hop times out alone" },
        { value: "deadline", label: "One deadline, propagated" },
    ],
    build(option = "none") {
        const W = 820;
        const ticks = [{ at: 0, label: "0 s" }, { at: 1 / 6, label: "1 s" }, { at: 2 / 6, label: "2 s" },
        { at: 3 / 6, label: "3 s" }, { at: 4 / 6, label: "4 s" }, { at: 5 / 6, label: "5 s" }, { at: 1, label: "6 s" }];
        const t = (sec) => sec / 6;
        const frames = [];

        const names = ["client", "gateway", "orders", "pricing"];
        const starts = [0, 0.1, 0.2, 0.3];
        /* Each bar is null, or [length in seconds, label, state]. */
        const push = (bars, now, note) => frames.push({
            stage: timelineHTML(W, names.map((label, i) => ({
                label,
                marks: bars[i] ? [{ at: t(starts[i]), width: t(bars[i][0]), label: bars[i][1], state: bars[i][2] }] : [],
            })), ticks, t(now)),
            note,
        });

        if (option === "deadline") {
            const cl = [3, "deadline 3 s", "n-act"];
            const gw = [2.9, "2.9 s left", "n-cmp"];
            const or = [2.8, "2.8 s left", "n-cmp"];
            const pr = [2.6, "2.7 s left", "n-cmp"];
            push([cl], 0,
                "Same 3-second budget, but this time the client <b>sends it</b> with the request: <code>grpc-timeout: 3S</code>, or over plain HTTP a header of your own such as <code>X-Request-Timeout-Ms: 3000</code>.");
            push([cl, gw], 0.1,
                "The gateway sets no number of its own. It reads the budget, <b>subtracts the time already used</b> and has <code>2.9 s</code> left. It sends the time left, not a clock time, because server clocks drift.");
            push([cl, gw, or], 0.2,
                "Orders does the same and passes <code>2.8 s</code> down. Forwarding the first <code>3S</code> unchanged would restart the clock at every hop.");
            push([cl, gw, or, pr], 0.3,
                "Pricing receives <code>2.7 s</code>. Before starting, it checks that some time is left. A request with almost none would be refused at once.");
            push([cl, gw, or, [2.6, "query running", "n-cmp"]], 2,
                "Pricing is slow again. At <code>2 s</code> the query is still running, and its database call carries the same time limit.");
            push([cl, gw, or, [2.6, "gives up at 2.9 s", "n-out"]], 2.9,
                "At <code>2.9 s</code> the limit is reached. Pricing <b>cancels the query and frees the thread</b> instead of finishing work nobody will read.");
            push([cl, gw, [2.75, "gets the error", "n-done"], [2.6, "cancelled", "n-out"]], 2.93,
                "Orders gets <code>DEADLINE_EXCEEDED</code> right away. It still has a few milliseconds to clean up and answer.");
            push([cl, [2.85, "DEADLINE_EXCEEDED", "n-done"], [2.75, "", "n-done"], [2.6, "cancelled", "n-out"]], 2.97,
                "The gateway passes the error up while the client is <em>still listening</em>.");
            push([[3, "fallback shown", "n-done"], [2.85, "DEADLINE_EXCEEDED", "n-done"], [2.75, "", "n-done"], [2.6, "cancelled", "n-out"]], 3,
                "<b>Conclusion.</b> The client gets a real error by <code>3.0 s</code>, in time to show a cached price, and <b>no capacity is spent on work that is already too late</b>. Set one deadline at the edge and pass the time left to every hop.");
            return frames;
        }

        const cl = [3, "timeout 3 s", "n-act"];
        const gw = [5.8, "own timeout: 10 s", "n-cmp"];
        const or = [5.6, "default: 30 s", "n-cmp"];
        const gone = [3, "gave up", "n-out"];
        push([cl], 0,
            "The client will wait <b>3 seconds</b> and then give up. That number is about how long a person will watch a spinner.");
        push([cl, gw], 0.1,
            "The gateway has its <em>own</em> timeout of <b>10 s</b>, set long ago to stop seeing errors. It does not know the caller leaves after 3.");
        push([cl, gw, or], 0.2,
            "Orders never set a timeout, so it has the HTTP client default: <b>30 s</b> here, and on some stacks no limit at all.");
        push([cl, gw, or, [5.2, "slow query", "n-cmp"]], 0.3,
            "Pricing starts a query. Normally it is fast. Today the database is slow and it will need <code>5.2 s</code>.");
        push([cl, [5.8, "waiting on orders", "n-cmp"], [5.6, "waiting on pricing", "n-cmp"], [5.2, "slow query", "n-cmp"]], 2,
            "At <code>2 s</code> every service is waiting on the one below. Each holds a thread and a connection.");
        push([gone, [5.8, "waiting on orders", "n-cmp"], [5.6, "waiting on pricing", "n-cmp"], [5.2, "slow query", "n-cmp"]], 3,
            "At <code>3 s</code> the client gives up and disconnects. <b>Nothing downstream is told.</b>");
        push([gone, [5.8, "still waiting", "n-out"], [5.6, "still waiting", "n-out"], [5.2, "still querying", "n-out"]], 4,
            "At <code>4 s</code> three services still work for a user who is gone. If the user refreshes, a <b>second</b> copy of the same work starts on top.");
        push([gone, [5.8, "still waiting", "n-out"], [5.6, "gets the result", "n-out"], [5.2, "done at 5.5 s", "n-out"]], 5.5,
            "At <code>5.5 s</code> the query finishes. No timeout fired anywhere, because 10 s and 30 s are far away.");
        push([gone, [5.8, "writes to closed socket", "n-out"], [5.6, "returns to nobody", "n-out"], [5.2, "done at 5.5 s", "n-out"]], 5.9,
            "The answer climbs back up and at <code>5.9 s</code> it is written to a closed connection.");
        push([[3, "gave up at 3 s", "n-out"], [5.8, "2.9 s wasted", "n-out"], [5.6, "2.7 s wasted", "n-out"], [5.2, "2.5 s wasted", "n-out"]], 3,
            "<b>Conclusion.</b> Every bar right of the 3 s line is capacity burned for nothing, and it burns most when you are overloaded. An inner timeout larger than the outer one is always a bug.");
        return frames;
    },
};

/* ---- 11. Retries and backoff ---- */

VIZ["retry-backoff"] = {
    title: "Three retry policies, three very different graphs",
    legend: [["lg-out", "failed attempt"], ["lg-act", "retry"], ["lg-done", "success"], ["lg-cmp", "waiting"]],
    options: [
        { value: "immediate", label: "Retry immediately" },
        { value: "backoff", label: "Exponential backoff" },
        { value: "jitter", label: "Backoff with jitter" },
    ],
    build(option = "immediate") {
        const W = 820;
        const ticks = [{ at: 0, label: "0 s" }, { at: 0.25, label: "2 s" }, { at: 0.5, label: "4 s" },
        { at: 0.75, label: "6 s" }, { at: 1, label: "8 s" }];
        const t = (sec) => sec / 8;
        /* Three clients that all saw the same 503 at t=0. */
        const plans = {
            immediate: [[0, 0.1, 0.2, 0.3, 0.4], [0, 0.1, 0.2, 0.3, 0.4], [0, 0.1, 0.2, 0.3, 0.4]],
            backoff: [[0, 0.5, 1.5, 3.5, 7.5], [0, 0.5, 1.5, 3.5, 7.5], [0, 0.5, 1.5, 3.5, 7.5]],
            jitter: [[0, 0.31, 1.12, 2.84, 5.9], [0, 0.44, 0.81, 4.02, 6.7], [0, 0.18, 1.93, 3.11, 7.2]],
        };
        const copy = {
            immediate: {
                intro: "A dependency has just returned <code>503</code> to three callers at the same instant. Policy: retry straight away, up to four times.",
                steps: [
                    "All three clients fail together. So far, so ordinary.",
                    "All three retry after <code>100 ms</code> \u2014 <b>at the same moment</b>, because they all failed at the same moment.",
                    "Attempt three. The struggling service gets <b>the same three calls a third time</b>, precisely while it is trying to recover.",
                    "Attempt four. Every retry consumes a connection, a thread and a little more of the database's remaining headroom.",
                    "Attempt five, then all three give up. The dependency never got a quiet moment in which to recover.",
                ],
                outro: "<b>Conclusion.</b> Immediate retries turn a blip into an outage. They are a <b>load amplifier pointed directly at the thing that is already failing</b>, and they are still the default in far too many HTTP clients.",
            },
            backoff: {
                intro: "Same failure, but each wait doubles: <code>0.5 s</code>, <code>1 s</code>, <code>2 s</code>, <code>4 s</code>. Watch the spacing.",
                steps: [
                    "The initial failure, again at the same instant for all three.",
                    "First retry after <code>500 ms</code>. The dependency gets half a second of peace.",
                    "Second retry a full second later. <b>Load falls off exponentially</b>, which is exactly the shape a recovering service needs.",
                    "Third retry at <code>3.5 s</code>. By now a restarting process has had time to come back and warm up.",
                    "Fourth and last at <code>7.5 s</code> \u2014 and notice the flaw: <b>all three clients are still perfectly synchronised</b>. Each retry wave is a spike.",
                ],
                outro: "<b>Conclusion.</b> Exponential backoff fixes the <em>volume</em> problem and leaves the <em>synchronisation</em> problem. With three clients the spikes are harmless; with thirty thousand, every wave is a self-inflicted DDoS.",
            },
            jitter: {
                intro: "Same doubling schedule, but each wait is randomised: <code>sleep(random(0, base \u00d7 2^attempt))</code>.",
                steps: [
                    "The same simultaneous failure \u2014 this part you cannot change.",
                    "The three retries are already scattered across the first second instead of landing together.",
                    "The spread widens with the backoff window, so the load a recovering service sees is <b>smooth, not spiky</b>.",
                    "Even at the fourth attempt no two clients collide. Ten thousand clients would arrive as a gentle ramp.",
                    "The last attempts trail off across seconds 6\u20138. The dependency recovers and the survivors succeed.",
                ],
                outro: "<b>Conclusion.</b> <b>Full jitter is the production default</b> \u2014 AWS measured it as the best of the common variants. Pair it with three rules: only retry <em>idempotent</em> or key-protected calls, only retry <em>retryable</em> errors (never a 400), and cap total retries with a <b>retry budget</b> so they can never exceed ~10% of traffic.",
            },
        };
        const plan = plans[option] || plans.immediate;
        const c = copy[option] || copy.immediate;
        const frames = [];
        const draw = (upto) =>
            timelineHTML(W, plan.map((atts, i) => ({
                label: `client ${String.fromCharCode(65 + i)}`,
                marks: atts.slice(0, upto).map((sec, k) => ({
                    at: t(sec),
                    label: String(k + 1),
                    state: k === upto - 1 ? (upto === 5 && option === "jitter" ? "n-done" : "n-act") : "n-out",
                })),
            })), ticks);
        frames.push({ stage: draw(0), note: c.intro });
        c.steps.forEach((note, i) => {
            frames.push({ stage: draw(i + 1), note: `<b>Attempt ${i + 1}.</b> ${note}` });
        });
        frames.push({ stage: draw(5), note: c.outro });
        return frames;
    },
};

/* ---- 12. Retry amplification ---- */

VIZ["retry-storm"] = {
    title: "How three attempts become twenty-seven",
    legend: [["lg-cmp", "normal load"], ["lg-out", "amplified"], ["lg-done", "with a budget"]],
    build() {
        const W = 760;
        const H = 300;
        const tiers = ["edge", "gateway", "orders", "database"];
        const draw = (load, states, caption) => {
            const max = Math.max(...load, 1);
            let s = "";
            load.forEach((n, i) => {
                const w = Math.max(60, Math.round((n / max) * 520));
                s += capHTML(96, 66 + i * 62, tiers[i], "end");
                s += boxHTML(110, 46 + i * 62, w, 40, `${n} rps`, states[i], "");
                if (i < load.length - 1) s += arrowHTML(130, 88 + i * 62, 130, 104 + i * 62, "e-idle");
            });
            if (caption) s += capHTML(110, 292, caption, "start");
            return svgHTML(W, H, s);
        };
        const idle = ["n-idle", "n-idle", "n-idle", "n-idle"];
        const frames = [];
        frames.push({
            stage: draw([100, 100, 100, 100], ["n-cmp", "n-cmp", "n-cmp", "n-cmp"], "steady state"),
            note: "Four tiers, each calling the next. <code>100 rps</code> enters at the edge and <code>100 rps</code> reaches the database. The edge, the gateway and orders each make <b>up to 3 attempts</b> per call \u2014 a setting nobody has thought about since it was copied from a tutorial. Each bar shows the requests that tier <em>receives</em>.",
        });
        frames.push({
            stage: draw([100, 100, 100, 100], ["n-cmp", "n-cmp", "n-cmp", "n-out"], "the database slows down"),
            note: "The database hits a lock contention problem and starts timing out. Nothing has crashed \u2014 it is merely <b>slow</b>, which is the dangerous kind of broken.",
        });
        frames.push({
            stage: draw([100, 100, 100, 300], ["n-cmp", "n-cmp", "n-cmp", "n-out"], "orders makes 3 attempts per call"),
            note: "Orders tries each failed call three times. The database now receives <code>300 rps</code> while it is already struggling. <b>Load went up because the system got slower</b> \u2014 that is the wrong direction.",
        });
        frames.push({
            stage: draw([100, 100, 300, 900], ["n-cmp", "n-cmp", "n-out", "n-out"], "the gateway retries the retries"),
            note: "Orders is now failing too, so the gateway retries <em>it</em>. Each of its three attempts makes orders try the database three times: <code>900 rps</code>.",
        });
        frames.push({
            stage: draw([100, 300, 900, 2700], ["n-cmp", "n-out", "n-out", "n-out"], "27\u00d7 amplification"),
            note: "Add the edge's retries and it is <code>3\u00d73\u00d73 = 27\u00d7</code>. <b>The users are still only sending 100 rps.</b> Your own infrastructure now generates 96% of the traffic itself, and no amount of database tuning will dig it out.",
        });
        frames.push({
            stage: draw([100, 110, 110, 110], ["n-done", "n-done", "n-done", "n-done"], "retries only at one layer, under a budget"),
            note: "<b>Conclusion.</b> Retries compose <em>multiplicatively</em>, so pick <b>one layer</b> to retry at \u2014 usually the one closest to the user that still understands the request \u2014 and cap it with a <b>retry budget</b> (retries \u2264 10% of requests) plus a circuit breaker. Every other layer fails fast and reports upward.",
        });
        return frames;
    },
};

/* ---- 13. Idempotency keys ---- */

VIZ["idempotency-key"] = {
    title: "Making the duplicate harmless",
    legend: [["lg-act", "in flight"], ["lg-done", "settled"], ["lg-idle", "lost"]],
    build() {
        const W = 880;
        const H = 400;
        const lanes = [
            { x: 130, label: "Client", sub: "retries on timeout" },
            { x: 440, label: "Payments API", sub: "" },
            { x: 750, label: "Keys + ledger", sub: "one transaction" },
        ];
        const script = [
            { from: 0, to: 1, y: 110, text: "POST /charge  Idempotency-Key: 7f3a", note: "The client generates a <b>UUID per business intent</b> \u2014 one key for &ldquo;pay for cart 88&rdquo;. The key is created <em>before</em> the first attempt and reused for every retry, which is the whole trick." },
            { from: 1, to: 2, y: 150, text: "INSERT key 7f3a \u2014 wins the race", note: "The server inserts the key into a table with a <b>unique constraint</b>, in the same transaction as the charge. Uniqueness is enforced by the database, not by an <code>if not exists</code> check that two threads can both pass." },
            { from: 2, to: 1, y: 190, text: "charge written, response stored", note: "The charge and the stored response commit together. <b>Storing the response matters</b>: a retry has to get the original answer back, not just &ldquo;already done&rdquo;." },
            { from: 1, to: 0, y: 230, text: "200 OK \u2014 dropped", after: "e-idle", note: "The reply is lost in the network, exactly as before. The client is back in the dark." },
            { from: 0, to: 1, y: 270, text: "retry, same key 7f3a", note: "The client retries with the <b>same</b> key. This is the part clients get wrong: generating a fresh UUID per attempt makes the whole mechanism decorative." },
            { from: 1, to: 2, y: 310, text: "key exists \u2192 return stored response", note: "The insert hits the unique constraint. Instead of erroring, the server looks up the stored response and replays it \u2014 <b>no second charge</b>." },
            { from: 1, to: 0, y: 350, text: "200 OK \u00b7 same charge id", note: "The client receives the identical charge id it would have received the first time. It cannot tell, and does not need to, that this was a replay." },
        ];
        return seqFrames(
            W, H, lanes, script,
            "Same lost response as before \u2014 but now the request carries a key. Press <b>Play</b>.",
            "<b>Conclusion.</b> Some operations are naturally idempotent (<code>PUT status=shipped</code>, <code>DELETE</code>); the ones that are not (<code>charge</code>, <code>send</code>, <code>append</code>) need an explicit key. Three rules: the <b>client</b> mints the key, the <b>database</b> enforces uniqueness in the same transaction as the effect, and the <b>response</b> is stored so retries are indistinguishable from the original."
        );
    },
};

/* ---- 14. Circuit breaker ---- */

VIZ["circuit-breaker"] = {
    title: "Failing fast on purpose",
    legend: [["lg-done", "closed \u2014 calls pass"], ["lg-out", "open \u2014 calls rejected"], ["lg-act", "half-open \u2014 probing"], ["lg-idle", "inactive"]],
    build() {
        const W = 760;
        const H = 320;
        const draw = (states, stats, caption) => {
            let s = "";
            s += boxHTML(60, 40, 180, 56, "CLOSED", states.closed, "calls pass through");
            s += boxHTML(520, 40, 180, 56, "OPEN", states.open, "reject instantly");
            s += boxHTML(290, 200, 180, 56, "HALF-OPEN", states.half, "one trial call");
            s += arrowHTML(240, 60, 518, 60, states.t1 || "e-idle", "failure rate > 50%");
            s += arrowHTML(608, 100, 470, 208, states.t2 || "e-idle", "after 30 s");
            s += arrowHTML(290, 226, 150, 100, states.t3 || "e-idle", "trial succeeds");
            s += capHTML(560, 250, "trial fails \u2192 open again", "middle");
            s += arrowHTML(470, 236, 600, 236, states.t4 || "e-idle");
            s += capHTML(30, 300, stats, "start");
            if (caption) s += capHTML(730, 300, caption, "end");
            return svgHTML(W, H, s);
        };
        const off = { closed: "n-idle", open: "n-idle", half: "n-idle" };
        const frames = [];
        frames.push({
            stage: draw({ ...off, closed: "n-done" }, "last 20 calls: 20 ok, 0 failed \u00b7 p99 40 ms"),
            note: "<b>CLOSED</b> is the normal state: calls go through and the breaker only counts outcomes in a rolling window. A breaker is a <em>counter with opinions</em>, nothing more.",
        });
        frames.push({
            stage: draw({ ...off, closed: "n-done" }, "last 20 calls: 14 ok, 6 timed out \u00b7 p99 3.0 s"),
            note: "The dependency starts timing out. Note that <b>timeouts are the expensive failure</b> \u2014 each one holds a thread for the full timeout duration, so 6 failures cost more capacity than 600 fast 500s.",
        });
        frames.push({
            stage: draw({ ...off, closed: "n-out", open: "n-act", t1: "e-act" }, "11 of 20 failed \u2192 threshold crossed"),
            note: "Failure rate passes the threshold (say 50% over a 20-call minimum) and the breaker <b>trips</b>. The minimum call count matters: without it, one failure out of one call opens the breaker at 3 a.m. on a quiet endpoint.",
        });
        frames.push({
            stage: draw({ ...off, open: "n-out" }, "rejecting in 0.1 ms \u00b7 fallback served"),
            note: "<b>OPEN</b>: calls are rejected <em>immediately</em>, without touching the network. This is the point \u2014 your threads stay free, your own callers get a fast answer, and the sick dependency gets zero traffic and a chance to recover.",
        });
        frames.push({
            stage: draw({ ...off, open: "n-out" }, "serving cached prices \u00b7 30 s cool-down"),
            note: "Fast failure is only useful if you have something to say. <b>Pair every breaker with a fallback</b>: a cached value, a degraded feature, a queued write, or a clear error \u2014 and make sure the fallback does not call the same broken thing.",
        });
        frames.push({
            stage: draw({ ...off, open: "n-cmp", half: "n-act", t2: "e-act" }, "cool-down elapsed \u2192 let one call through"),
            note: "<b>HALF-OPEN</b>: after the cool-down the breaker allows a <em>single</em> trial call. Everything else is still rejected, so a dependency that is still down is probed by one request, not by the whole fleet at once.",
        });
        frames.push({
            stage: draw({ ...off, half: "n-out", open: "n-act", t4: "e-act" }, "trial failed \u2192 open again, wait 60 s"),
            note: "The trial fails, so it is back to OPEN \u2014 ideally with the cool-down doubled. A breaker that flaps between states is worse than no breaker: it produces exactly the synchronised traffic wave it was meant to prevent.",
        });
        frames.push({
            stage: draw({ ...off, half: "n-cmp", closed: "n-done", t3: "e-act" }, "trial succeeded \u2192 CLOSED"),
            note: "<b>Conclusion.</b> The three states exist to answer one question cheaply: <em>is it worth trying?</em> Get the four numbers right \u2014 failure threshold, minimum calls, cool-down, and half-open concurrency \u2014 and scope the breaker <b>per dependency</b>, never globally, or one sick service will cut you off from a healthy one.",
        });
        return frames;
    },
};

/* ---- 15. Bulkheads ---- */

VIZ["bulkhead"] = {
    title: "Stopping one dependency from sinking the ship",
    legend: [["lg-cmp", "serving reviews"], ["lg-out", "stuck on recommendations"], ["lg-done", "free"], ["lg-idle", "reserved"]],
    options: [
        { value: "shared", label: "One shared thread pool" },
        { value: "isolated", label: "A pool per dependency" },
    ],
    build(option = "shared") {
        const frames = [];
        const free = "\u00b7";
        /* Slots are written as words: rec, rev, chk, HC (health check) or a dot. */
        const push = (slots, stuck, tags, note) => {
            const list = slots.split(" ").map((v) => (v === "." ? free : v));
            const marks = {};
            list.forEach((v, i) => {
                if (v === free) return;
                marks[i] = v === "rec" && stuck ? "is-out" : option === "isolated" ? "is-done" : "is-cmp";
            });
            frames.push({ stage: cellsHTML(list, marks, tags), note });
        };

        if (option === "isolated") {
            const t = (first) => ({ 0: first, 3: "reviews", 7: "checkout" });
            push(". . . . . . . . . .", false, t("recs"),
                "The same ten workers, now <b>partitioned</b>: <code>3</code> for recommendations, <code>4</code> for reviews, <code>3</code> for checkout. A pool may not borrow from another.");
            push("rec . . rev . . . chk . .", false, t("recs"),
                "Normal traffic: each dependency uses a slot of its own for about <code>40 ms</code> and gives it back.");
            push("rec . . rev . . . chk . .", true, t("recs hanging"),
                "The recommendations service stops answering. The first call now holds its slot for the whole timeout.");
            push("rec rec rec rev . . . chk . .", true, t("recs full"),
                "All <code>3</code> recommendation slots fill up. <b>Slot four is not available to it.</b> The damage limit was set in advance.");
            push("rec rec rec rev rev . . chk . .", true, t("4th call refused"),
                "A fourth recommendation call arrives. It is <b>refused at once</b>, not queued, so no caller waits and no queue grows.");
            push("rec rec rec rev rev rev . chk chk .", true, t("recs: fallback"),
                "The page hides the recommendations box. Reviews and checkout run at full speed: <b>the buy button still works</b>.");
            push("rec rec rec rev rev . . chk chk chk", true, t("recs full"),
                "A sale doubles checkout traffic. Checkout fills its own <code>3</code> slots and no more. Each pool protects the others, in both directions.");
            push("rec . . rev rev . . chk . .", false, t("recs recovering"),
                "The hung calls hit their timeout and the slots come back. New recommendation calls are fast again.");
            push("rec rec . rev . . . chk . .", false, t("recs"),
                "Normal service. The price was some idle slots: during the outage reviews could not use the recommendation slots.");
            push(". . . . . . . . . .", false, t("recs"),
                "<b>Conclusion.</b> Like watertight compartments on a ship, a bulkhead keeps one failure in one place. Give each <b>dependency</b> its own limit, and refuse early when it is full.");
            return frames;
        }

        const t = (first) => ({ 0: first });
        push(". . . . . . . . . .", false, t("shared pool: 10 workers"),
            "One product page calls recommendations, reviews and checkout. All three borrow from the <b>same pool of ten worker threads</b>.");
        push("rec rev chk . . . . . . .", false, t("normal"),
            "Normal traffic uses about three workers. Each call takes <code>40 ms</code>, so the pool never feels tight.");
        push("rec rev chk . . . . . . .", true, t("recommendations hang"),
            "The recommendations service stops answering. With a <code>30 s</code> timeout, one call now holds its worker 750 times longer.");
        push("rec rec rec rev chk . . . . .", true, t("3 of 10 stuck"),
            "Requests keep arriving at the same rate. Each new page view leaves one more worker stuck.");
        push("rec rec rec rec rec rec rec rev chk .", true, t("7 of 10 stuck"),
            "Workers needed = arrival rate &times; time per call (<b>Little's law</b>). The time went up, so the need exploded.");
        push("rec rec rec rec rec rec rec rec rec rec", true, t("pool exhausted"),
            "<b>All ten workers are stuck on recommendations.</b> Not one is left for anything else.");
        push("rec rec rec rec rec rec rec rec rec rec", true, t("checkout queued"),
            "Checkout requests are healthy but have no worker. They wait in the queue and time out. An optional box took down the buy button.");
        push("rec rec rec rec rec rec rec rec rec rec", true, t("health check queued"),
            "The health check also needs a worker. It times out, and the orchestrator decides the process is dead and restarts it.");
        push(". . . . . . . . . .", false, t("replica restarting"),
            "While it restarts, its traffic moves to the other replicas. They have the same single pool and now <b>fail the same way</b>, faster.");
        push("rec rec rec rec rec rec rec rec rec rec", true, t("full again"),
            "<b>Conclusion.</b> One shared pool makes every dependency as important as checkout: the slowest one decides whether anything works. Switch to the second variant for the fix.");
        return frames;
    },
};

/* ---- 16. Rate limiting ---- */

VIZ["rate-limit"] = {
    title: "A token bucket, tick by tick",
    legend: [["lg-done", "token available"], ["lg-act", "spent"], ["lg-out", "rejected"], ["lg-idle", "empty"]],
    build() {
        const cap = 8;
        const cells = (n, note, extra = {}) => {
            const arr = [];
            const marks = {};
            for (let i = 0; i < cap; i += 1) {
                arr.push(i < n ? "\u25cf" : "\u25cb");
                marks[i] = i < n ? "is-done" : "is-dim";
            }
            Object.assign(marks, extra);
            return cellsHTML(arr, marks, { 0: note });
        };
        const frames = [];
        frames.push({
            stage: cells(8, "bucket: 8 / 8 \u00b7 refill 2 per second"),
            note: "A <b>token bucket</b> has two numbers: <em>capacity</em> (8, the burst you tolerate) and <em>refill rate</em> (2 per second, the sustained rate you actually allow). It starts full.",
        });
        frames.push({
            stage: cells(6, "burst of 2 \u2014 allowed", { 6: "is-act", 7: "is-act" }),
            note: "Two requests arrive together. Each takes a token and is allowed. <b>The bucket is what lets a well-behaved client burst</b> \u2014 a plain &ldquo;2 per second&rdquo; limiter would have rejected the second one.",
        });
        frames.push({
            stage: cells(2, "a script arrives \u00b7 4 more spent", { 2: "is-act", 3: "is-act", 4: "is-act", 5: "is-act" }),
            note: "A client loops. Four more tokens go instantly. Notice nothing has been rejected yet \u2014 the bucket is <em>absorbing</em> a burst, which is usually what you want from a paying customer.",
        });
        frames.push({
            stage: cells(0, "bucket empty"),
            note: "The last two tokens go. The bucket is empty, and the client has had 8 requests in well under a second.",
        });
        frames.push({
            stage: cells(0, "request rejected \u2192 429", { 0: "is-out" }),
            note: "The next request finds no token and gets <code>429 Too Many Requests</code>. <b>Always send <code>Retry-After</code></b> (and, if you can, how much quota is left) \u2014 a limiter that does not say when to come back just converts one bad client into a retry storm.",
        });
        frames.push({
            stage: cells(2, "+2 tokens after 1 second", { 0: "is-act", 1: "is-act" }),
            note: "One second passes and two tokens refill. From here the client is metered at exactly the sustained rate, no matter how fast it loops.",
        });
        frames.push({
            stage: cells(4, "steady state: 2 per second"),
            note: "<b>Conclusion.</b> Token bucket allows bursts, leaky bucket smooths them to a constant rate, and a sliding window counts exactly. Whichever you pick, the hard part is <b>where the counter lives</b>: per-instance limits drift as you scale, so shared counters live in Redis \u2014 and then you must decide what happens when Redis is unreachable.",
        });
        return frames;
    },
};

/* ---- 17. Queues and competing consumers ---- */

VIZ["queue-consumers"] = {
    title: "A queue is a shock absorber",
    legend: [["lg-cmp", "queued"], ["lg-act", "being processed"], ["lg-done", "acked"], ["lg-out", "redelivered"]],
    build() {
        const W = 700;
        const H = 150;
        const workers = (states, caption) => {
            let s = "";
            states.forEach((st, i) => {
                s += boxHTML(40 + i * 220, 30, 180, 48, `consumer ${i + 1}`, st.state, st.sub);
            });
            if (caption) s += capHTML(40, 120, caption, "start");
            return svgHTML(W, H, s);
        };
        const q = (n, marks = {}, tag) => {
            const arr = [];
            for (let i = 0; i < n; i += 1) arr.push(`m${i + 1}`);
            return cellsHTML(arr, marks, tag ? { 0: tag } : {});
        };
        const frames = [];
        frames.push({
            stage: q(4, { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp" }, "queue depth 4") +
                workers([{ state: "n-idle", sub: "idle" }, { state: "n-idle", sub: "idle" }, { state: "n-idle", sub: "idle" }]),
            note: "A <b>point-to-point queue</b>: many producers write in, many consumers read out, and <em>each message goes to exactly one consumer</em>. That last clause is what makes it a work queue rather than a broadcast.",
        });
        frames.push({
            stage: q(4, { 0: "is-act", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp" }, "m1 leased to consumer 1") +
                workers([{ state: "n-act", sub: "m1 \u00b7 lease 30 s" }, { state: "n-idle", sub: "idle" }, { state: "n-idle", sub: "idle" }]),
            note: "Consumer 1 <b>leases</b> m1 \u2014 it is not deleted, just made invisible to others for 30 seconds (SQS calls this the visibility timeout; AMQP calls it an unacked delivery). <b>If the consumer dies, the lease expires and the message comes back.</b>",
        });
        frames.push({
            stage: q(4, { 0: "is-act", 1: "is-act", 2: "is-act", 3: "is-cmp" }, "three in flight") +
                workers([{ state: "n-act", sub: "m1" }, { state: "n-act", sub: "m2" }, { state: "n-act", sub: "m3" }]),
            note: "The other two consumers take m2 and m3. This is the <b>competing consumers</b> pattern: to go faster you add consumers, and nothing else changes. Throughput scales horizontally with no coordination.",
        });
        frames.push({
            stage: q(4, { 0: "is-done", 1: "is-out", 2: "is-act", 3: "is-cmp" }, "consumer 2 crashed") +
                workers([{ state: "n-done", sub: "acked m1" }, { state: "n-out", sub: "crashed" }, { state: "n-act", sub: "m3" }]),
            note: "Consumer 1 acks m1, which finally deletes it. Consumer 2 crashes mid-work \u2014 no ack \u2014 so after the lease expires <b>m2 becomes visible again</b> and someone else picks it up. This is why the delivery guarantee is <em>at least once</em>.",
        });
        frames.push({
            stage: q(4, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-act" }, "m2 redelivered and completed") +
                workers([{ state: "n-act", sub: "m4" }, { state: "n-idle", sub: "restarted" }, { state: "n-done", sub: "acked m3" }]),
            note: "The backlog drains. Note what the queue absorbed: a crash, a restart, and a redelivery \u2014 <b>without the producer knowing any of it happened</b>.",
        });
        frames.push({
            stage: q(9, { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp", 4: "is-cmp", 5: "is-cmp", 6: "is-cmp", 7: "is-cmp", 8: "is-cmp" }, "flash sale: depth 9 and rising") +
                workers([{ state: "n-act", sub: "steady" }, { state: "n-act", sub: "steady" }, { state: "n-act", sub: "steady" }]),
            note: "A flash sale arrives. Producers are writing far faster than consumers drain \u2014 and the queue simply <b>gets deeper</b>. Nothing errors, nothing retries, nothing falls over; latency rises and that is all.",
        });
        frames.push({
            stage: q(3, { 0: "is-done", 1: "is-done", 2: "is-act" }, "drained after the spike") +
                workers([{ state: "n-done", sub: "" }, { state: "n-done", sub: "" }, { state: "n-act", sub: "" }]),
            note: "<b>Conclusion.</b> A queue converts a <em>capacity</em> problem into a <em>latency</em> problem, which is a far better problem. The two numbers to alarm on are <b>queue depth</b> (is it growing without bound?) and <b>oldest message age</b> (are we already late?) \u2014 depth alone will not tell you a consumer is stuck.",
        });
        return frames;
    },
};

/* ---- 18. Publish/subscribe ---- */

VIZ["pubsub-fanout"] = {
    title: "One event, three independent readers",
    legend: [["lg-act", "delivering"], ["lg-done", "processed"], ["lg-out", "failing"], ["lg-idle", "waiting"]],
    build() {
        const W = 800;
        const H = 320;
        const subs = ["billing", "analytics", "email"];
        const draw = (states, topicState, caption) => {
            let s = boxHTML(30, 130, 150, 54, "orders svc", "n-cmp", "publisher");
            s += boxHTML(240, 130, 160, 54, "OrderPlaced", topicState || "n-idle", "topic");
            s += arrowHTML(182, 157, 236, 157, "e-act");
            states.forEach((st, i) => {
                s += boxHTML(560, 30 + i * 96, 200, 50, subs[i], st.state, st.sub);
                s += arrowHTML(402, 157, 556, 55 + i * 96, st.edge || "e-idle");
            });
            if (caption) s += capHTML(560, 312, caption, "middle");
            return svgHTML(W, H, s);
        };
        const frames = [];
        frames.push({
            stage: draw([{ state: "n-idle", sub: "" }, { state: "n-idle", sub: "" }, { state: "n-idle", sub: "" }]),
            note: "A <b>topic</b>, not a queue. The orders service publishes one <code>OrderPlaced</code> event and does not know \u2014 or care \u2014 who is listening. That ignorance is the entire value of the pattern.",
        });
        frames.push({
            stage: draw([{ state: "n-act", sub: "own copy", edge: "e-act" }, { state: "n-act", sub: "own copy", edge: "e-act" }, { state: "n-act", sub: "own copy", edge: "e-act" }], "n-act", "each subscription gets its own copy"),
            note: "The broker delivers <b>a copy to every subscription</b>. Compare with a queue, where the three consumers would have split the messages between them. Same infrastructure, opposite semantics \u2014 get this wrong and two thirds of your orders never get billed.",
        });
        frames.push({
            stage: draw([{ state: "n-done", sub: "charged", edge: "e-done" }, { state: "n-done", sub: "row written", edge: "e-done" }, { state: "n-out", sub: "SMTP down", edge: "e-act" }], "n-cmp", "email is retrying, alone"),
            note: "Email's SMTP provider is down. It retries on <b>its own subscription cursor</b>, and billing and analytics are entirely unaffected. Independent failure is what you paid for.",
        });
        frames.push({
            stage: draw([{ state: "n-done", sub: "", edge: "e-done" }, { state: "n-done", sub: "", edge: "e-done" }, { state: "n-done", sub: "caught up", edge: "e-done" }], "n-cmp", "email drains its backlog"),
            note: "Email recovers and works through its backlog while the others are already up to date. <b>Each subscription has its own lag</b> \u2014 which is why &ldquo;how far behind is this consumer?&rdquo; is a per-subscription metric, and the one that pages you.",
        });
        frames.push({
            stage: draw([{ state: "n-done", sub: "", edge: "e-done" }, { state: "n-done", sub: "", edge: "e-done" }, { state: "n-done", sub: "", edge: "e-done" },
            { state: "n-act", sub: "added today", edge: "e-act" }].slice(0, 3), "n-cmp", "a fourth subscriber joins \u2014 no publisher change"),
            note: "Fraud detection wants these events too. It creates a subscription. <b>The orders service is not redeployed, not restarted, not even informed.</b>",
        });
        frames.push({
            stage: draw([{ state: "n-done", sub: "", edge: "e-done" }, { state: "n-done", sub: "", edge: "e-done" }, { state: "n-done", sub: "", edge: "e-done" }], "n-done", "publisher decoupled from N consumers"),
            note: "<b>Conclusion.</b> Pub/sub decouples <em>who</em> as well as <em>when</em>, which makes adding capability cheap. The bill arrives later: with no request/response you cannot see the system by reading one service's code, so <b>the event schema becomes your most important contract</b> and tracing becomes mandatory.",
        });
        return frames;
    },
};

/* ---- 19. The log: partitions, offsets, consumer groups ---- */

VIZ["log-stream"] = {
    title: "Why a log is not a queue",
    legend: [["lg-done", "committed"], ["lg-act", "current offset"], ["lg-cmp", "assigned"], ["lg-out", "rebalanced"]],
    build() {
        const frames = [];
        const log = (marks, tags) => cellsHTML(["o0", "o1", "o2", "o3", "o4", "o5", "o6", "o7"], marks, tags);
        const done = (n) => {
            const m = {};
            for (let i = 0; i < n; i += 1) m[i] = "is-done";
            return m;
        };
        frames.push({
            stage: log(done(8), { 0: "partition 0 \u2014 append-only" }),
            note: "A partition is an <b>append-only file</b> with a monotonically increasing offset. Records are not deleted when they are read \u2014 they age out on a retention policy (7 days, or forever). Everything else follows from that one design choice.",
        });
        frames.push({
            stage: log({ ...done(8), 3: "is-act" }, { 0: "billing group \u00b7 committed offset 3" }),
            note: "A consumer group stores <b>one number per partition</b>: the offset it has committed. There is no per-message state in the broker at all, which is why a log scales to millions of messages a second while a queue does not.",
        });
        frames.push({
            stage: log({ ...done(8), 3: "is-cmp", 6: "is-act" }, { 0: "billing at 6" }) +
                log({ ...done(8), 1: "is-act" }, { 0: "analytics at 1 \u00b7 same data" }),
            note: "A second group reads the <b>same records</b> at its own pace, with its own offset. Analytics being five records behind has no effect on billing whatsoever \u2014 fan-out is free because nothing is copied.",
        });
        frames.push({
            stage: log({ ...done(8), 6: "is-act" }, { 0: "billing at 6" }) +
                log({ ...done(8), 1: "is-out" }, { 0: "analytics rewound to 1" }),
            note: "<b>Replay.</b> Analytics had a bug, so you reset its offset to 1 and it reprocesses three days of history. No producer is involved, and no other consumer notices. <em>This is the capability queues cannot give you</em>, and it is the usual reason to choose a log.",
        });
        frames.push({
            stage: log({ 0: "is-done", 1: "is-done", 2: "is-act", 3: "is-cmp", 4: "is-cmp" }, { 0: "P0 \u2192 consumer A" }) +
                log({ 0: "is-done", 1: "is-act", 2: "is-cmp" }, { 0: "P1 \u2192 consumer B" }) +
                log({ 0: "is-act", 1: "is-cmp" }, { 0: "P2 \u2192 consumer C" }),
            note: "Parallelism comes from <b>partitions</b>. Three partitions, three consumers, one each. Each partition is consumed strictly in order by exactly one member of the group.",
        });
        frames.push({
            stage: log({ 0: "is-done", 1: "is-done", 2: "is-act" }, { 0: "P0 \u2192 consumer A" }) +
                log({ 0: "is-done", 1: "is-act" }, { 0: "P1 \u2192 consumer B" }) +
                log({ 0: "is-cmp", 1: "is-cmp" }, { 0: "P2 \u2192 idle consumer D" }),
            note: "<b>Add a fourth consumer and it does nothing.</b> With three partitions the maximum useful parallelism is three. Partition count is a capacity decision you make up front and can only increase \u2014 and increasing it changes which key lands where.",
        });
        frames.push({
            stage: log({ 0: "is-done", 1: "is-done", 2: "is-act" }, { 0: "P0 \u2192 A" }) +
                log({ 0: "is-done", 1: "is-out" }, { 0: "P1 \u2192 reassigned to D" }) +
                log({ 0: "is-act", 1: "is-cmp" }, { 0: "P2 \u2192 C" }),
            note: "Consumer B dies. The group <b>rebalances</b> and D takes P1 from B's last committed offset \u2014 so anything B processed but did not commit is <b>processed again</b>. Rebalances are the number one source of duplicates in log-based systems.",
        });
        frames.push({
            stage: log(done(8), { 0: "steady state" }),
            note: "<b>Conclusion.</b> A log gives you <b>replay, multiple independent readers, and ordering within a partition</b>, in exchange for parallelism capped by partition count and duplicates around rebalances. Choose a queue when work is disposable once done; choose a log when the history itself is the product.",
        });
        return frames;
    },
};

/* ---- 20. Delivery semantics ---- */

VIZ["delivery-semantics"] = {
    title: "Ack before or ack after \u2014 that is the whole choice",
    legend: [["lg-act", "in flight"], ["lg-done", "settled"], ["lg-idle", "lost"]],
    options: [
        { value: "most", label: "At most once" },
        { value: "least", label: "At least once" },
        { value: "effectively", label: "Effectively once" },
    ],
    build(option = "most") {
        const W = 860;
        const H = 340;
        const lanes = [
            { x: 140, label: "Broker", sub: "" },
            { x: 450, label: "Consumer", sub: "" },
            { x: 760, label: "Database", sub: "" },
        ];
        const scripts = {
            most: {
                intro: "<b>At most once</b>: acknowledge the message <em>before</em> doing the work.",
                steps: [
                    { from: 0, to: 1, y: 120, text: "deliver ChargeCard", note: "The broker hands over the message." },
                    { from: 1, to: 0, y: 165, text: "ack (immediately)", note: "The consumer acks <b>first</b>. The broker deletes the message and forgets it ever existed. There is now exactly one copy of this work in the world, and it is in a process's memory." },
                    { from: 1, to: 2, y: 210, text: "process \u2026 crash", after: "e-idle", note: "The process is OOM-killed mid-work. Nothing was written, and <b>nothing will retry, because nothing knows</b>." },
                    { from: 0, to: 1, y: 255, text: "nothing to redeliver", after: "e-idle", note: "The message is gone. Zero deliveries. <b>Silent data loss</b> \u2014 no error, no alert, no log line saying a charge vanished." },
                ],
                outro: "<b>Conclusion.</b> At-most-once is correct only where a lost item is genuinely cheaper than a duplicate one \u2014 a metrics sample, a presence ping, a video frame. It is never correct for money, and it is the accidental default whenever someone enables auto-ack for throughput.",
            },
            least: {
                intro: "<b>At least once</b>: do the work first, acknowledge afterwards. This is what essentially every broker does by default.",
                steps: [
                    { from: 0, to: 1, y: 120, text: "deliver ChargeCard", note: "Delivered, but the broker keeps a copy and starts a visibility timer." },
                    { from: 1, to: 2, y: 165, text: "INSERT charge \u2014 committed", note: "The work is done and committed. The money has moved." },
                    { from: 1, to: 0, y: 210, text: "ack \u2014 lost / process killed", after: "e-idle", note: "The process dies before the ack lands. From the broker's point of view this is indistinguishable from a consumer that never did the work." },
                    { from: 0, to: 1, y: 255, text: "lease expires \u2192 redeliver", note: "The visibility timeout expires and the message is <b>redelivered</b>. Nothing is lost \u2014 that is the guarantee." },
                    { from: 1, to: 2, y: 300, text: "INSERT charge \u2014 again", note: "And the card is charged twice. <b>At-least-once does not mean at-least-once-and-not-more</b>; duplicates are normal operation, not an incident." },
                ],
                outro: "<b>Conclusion.</b> At-least-once is the right default: losing data is usually worse than repeating work. It is only safe if <b>your handler is idempotent</b> \u2014 which means the guarantee you actually ship is a property of your code, not of your broker.",
            },
            effectively: {
                intro: "<b>Effectively once</b>: at-least-once delivery plus deduplication at the point of effect.",
                steps: [
                    { from: 0, to: 1, y: 120, text: "deliver ChargeCard (msg 9f21)", note: "Same at-least-once delivery. Nothing about the broker has changed \u2014 the fix lives in the consumer." },
                    { from: 1, to: 2, y: 165, text: "BEGIN; insert 9f21; charge; COMMIT", note: "The message id and the effect are written in <b>one transaction</b>. The id column has a unique constraint. Either both happen or neither does." },
                    { from: 1, to: 0, y: 210, text: "ack \u2014 lost again", after: "e-idle", note: "The ack is lost exactly as before. The failure did not go away; only its consequence does." },
                    { from: 0, to: 1, y: 255, text: "redeliver 9f21", note: "The broker redelivers, as it must." },
                    { from: 1, to: 2, y: 300, text: "9f21 exists \u2192 skip, ack", note: "The insert violates the unique constraint, the consumer treats that as &ldquo;already done&rdquo;, and acks. <b>One charge.</b>" },
                ],
                outro: "<b>Conclusion.</b> There is no exactly-once <em>delivery</em> \u2014 that is provably impossible over an unreliable network. There is exactly-once <b>effect</b>, and you build it with a dedupe key committed atomically with the side effect. Kafka transactions do this too, but only for effects inside Kafka; an external API call is still yours to protect.",
            },
        };
        const s = scripts[option] || scripts.most;
        return seqFrames(W, H, lanes, s.steps, s.intro, s.outro);
    },
};

/* ---- 21. Ordering and partition keys ---- */

VIZ["ordering-keys"] = {
    title: "Ordering is per key, or it is nothing",
    legend: [["lg-done", "processed in order"], ["lg-out", "out of order"], ["lg-act", "current"], ["lg-cmp", "queued"]],
    options: [
        { value: "roundrobin", label: "Round-robin partitioning" },
        { value: "keyed", label: "Partition by order id" },
    ],
    build(option = "roundrobin") {
        const frames = [];
        const events = ["A:created", "A:paid", "A:shipped", "B:created", "B:paid"];
        const code = { d: "is-done", a: "is-act", o: "is-out", c: "is-cmp" };
        /* A row is [values, state letters, label]. Empty strings are skipped. */
        const push = (rows, note) => frames.push({
            stage: panesHTML(rows.map(([values, states, title]) => ({
                title,
                items: values.map((text, i) => ({ text, cls: code[states[i]] })).filter((it) => it.text),
            }))),
            note,
        });

        if (option === "keyed") {
            const p0 = ["A:created", "A:paid", "A:shipped"];
            const p1 = ["B:created", "B:paid"];
            push([[events, "ccccc", "producer, key = order id"]],
                "Same five events, but the producer now sets a <b>partition key</b>: the order id. The partition is <code>hash(key) % 2</code>.");
            push([[["A:created", "", ""], "a", "partition 0"], [["", ""], "", "partition 1"]],
                "<code>A:created</code> has key <code>A</code>. In this example <code>hash(A) % 2 = 0</code>, so it goes to partition 0.");
            push([[p0, "cca", "partition 0"], [["", ""], "", "partition 1"]],
                "<code>A:paid</code> and <code>A:shipped</code> have the same key, so they go to the same partition, in publish order.");
            push([[p0, "ccc", "partition 0"], [p1, "aa", "partition 1"]],
                "Both events of order B hash to partition 1. <b>Same key, same partition.</b>");
            push([[p0, "acc", "consumer 1"], [p1, "cc", "consumer 2 paused"]],
                "One consumer reads each partition. Consumer 2 pauses for garbage collection. Consumer 1 starts with <code>A:created</code>.");
            push([[p0, "dac", "consumer 1"], [p1, "cc", "consumer 2 paused"]],
                "Next in the partition is <code>A:paid</code>. A consumer reads one partition in order, so it cannot skip ahead to shipping.");
            push([[p0, "dda", "consumer 1"], [p1, "cc", "consumer 2 paused"]],
                "Now <code>A:shipped</code>, after payment. Order B is waiting, but it does not hold up order A.");
            push([[p0, "ddd", "consumer 1"], [p1, "da", "consumer 2"]],
                "Consumer 2 wakes up and handles <code>B:created</code> then <code>B:paid</code>. The pause changed <em>when</em> B was handled, not the order.");
            push([[p0, "ddd", "consumer 1"], [p1, "dd", "consumer 2"]],
                "Both orders end in the right state. One limit remains: a very busy key stays on one partition and can make it a <b>hot shard</b>.");
            push([[events, "ddddd", "all correct"]],
                "<b>Conclusion.</b> Do not ask for global order, which means one partition and one consumer. Ask which entity's events must not overtake each other, and use its id as the key.");
            return frames;
        }

        const p0 = ["A:created", "A:shipped", "B:paid"];
        const p1 = ["A:paid", "B:created"];
        push([[events, "ccccc", "producer, no key"]],
            "Five events about two orders, published in a sensible order. No key is set, and in this example the client spreads them <b>round robin</b> over two partitions.");
        push([[["A:created", "", ""], "a", "partition 0"], [["", ""], "", "partition 1"]],
            "Record 1, <code>A:created</code>, goes to partition 0.");
        push([[["A:created", "", ""], "c", "partition 0"], [["A:paid", ""], "a", "partition 1"]],
            "Record 2, <code>A:paid</code>, goes to partition 1. Order A is already <b>split in two places</b>.");
        push([[["A:created", "A:shipped", ""], "ca", "partition 0"], [["A:paid", ""], "c", "partition 1"]],
            "Record 3, <code>A:shipped</code>, goes back to partition 0. Order is kept inside one partition and nowhere else.");
        push([[p0, "cca", "partition 0"], [p1, "ca", "partition 1"]],
            "<code>B:created</code> and <code>B:paid</code> are spread the same way.");
        push([[p0, "dcc", "consumer 1"], [p1, "cc", "consumer 2 paused"]],
            "Consumer 1 handles <code>A:created</code>. Consumer 2 pauses for garbage collection. Nothing is broken: partitions simply move at different speeds.");
        push([[p0, "doc", "consumer 1"], [p1, "cc", "consumer 2 paused"]],
            "<b><code>A:shipped</code> runs before <code>A:paid</code>.</b> An unpaid order is marked as sent.");
        push([[p0, "doo", "consumer 1"], [p1, "cc", "consumer 2 paused"]],
            "Consumer 1 moves on to <code>B:paid</code>, although <code>B:created</code> has not run yet. It is a payment for an order that does not exist.");
        push([[p0, "doo", "consumer 1"], [p1, "oo", "consumer 2, late"]],
            "Consumer 2 wakes up and handles <code>A:paid</code> and <code>B:created</code> too late. A simple handler may even move order A back from shipped to paid.");
        push([[p0, "doo", "consumer 1"], [p1, "oo", "consumer 2"]],
            "<b>Conclusion.</b> Without a key, records are spread for throughput and order across them is lost. Events that must not overtake each other must share a partition, so give them the same <b>key</b>.");
        return frames;
    },
};

/* ---- 22. Dead letter queues ---- */

VIZ["dlq"] = {
    title: "Where poison messages go",
    legend: [["lg-cmp", "queued"], ["lg-act", "attempt"], ["lg-out", "dead-lettered"], ["lg-done", "succeeded"]],
    build() {
        const W = 720;
        const H = 180;
        const draw = (main, dlq, worker, caption) => {
            let s = boxHTML(30, 30, 190, 50, "orders queue", main, "");
            s += boxHTML(270, 30, 170, 50, "consumer", worker, "");
            s += boxHTML(500, 30, 190, 50, "orders-dlq", dlq, "");
            s += arrowHTML(222, 55, 266, 55, main === "n-idle" ? "e-idle" : "e-act");
            s += arrowHTML(442, 55, 496, 55, dlq === "n-idle" ? "e-idle" : "e-act");
            if (caption) s += capHTML(30, 150, caption, "start");
            return svgHTML(W, H, s);
        };
        const frames = [];
        frames.push({
            stage: draw("n-cmp", "n-idle", "n-idle", "message m7: customerId is null"),
            note: "Message <code>m7</code> has a null <code>customerId</code> \u2014 a bug in a producer that shipped yesterday. The consumer will throw on it. Every time.",
        });
        frames.push({
            stage: draw("n-act", "n-idle", "n-out", "attempt 1 \u2192 NullPointerException, no ack"),
            note: "Attempt one throws. No ack, so the lease expires and the message becomes visible again. So far this is exactly the machinery that saves you from a crashed consumer.",
        });
        frames.push({
            stage: draw("n-act", "n-idle", "n-out", "attempt 2, 3, 4 \u2026 same exception"),
            note: "But this is not a transient failure. <b>No amount of retrying will fix a null field.</b> The message is a <em>poison pill</em>: it will fail forever, and while it is being retried it is burning consumer capacity.",
        });
        frames.push({
            stage: draw("n-out", "n-idle", "n-out", "FIFO queue: everything behind m7 is stuck"),
            note: "Worse: if this is an ordered partition, or a single-consumer queue, <b>every message behind m7 is now stuck behind it</b>. One malformed record has become a total outage for that stream. This is head-of-line blocking.",
        });
        frames.push({
            stage: draw("n-done", "n-out", "n-done", "maxReceiveCount 5 reached \u2192 move to DLQ"),
            note: "The <b>dead letter queue</b> breaks the loop. After <code>maxReceiveCount</code> deliveries the broker moves m7 to a separate queue. Processing resumes immediately for everything behind it.",
        });
        frames.push({
            stage: draw("n-done", "n-out", "n-done", "DLQ depth 1 \u2014 alarm at > 0"),
            note: "A DLQ is a <b>bug report with a payload attached</b>, not a graveyard. Alarm on <code>depth > 0</code>: nothing arrives there that a human should not look at. The single most common failure is a DLQ nobody has read in eight months.",
        });
        frames.push({
            stage: draw("n-done", "n-done", "n-done", "fix deployed \u2192 redrive m7 \u2192 succeeds"),
            note: "<b>Conclusion.</b> Fix the bug, then <b>redrive</b> the DLQ back into the main queue. Three things make this work in practice: keep the <em>original</em> message plus the exception and stack trace, put a one-click redrive in your runbook, and make handlers idempotent so redriving a message that half-succeeded is safe.",
        });
        return frames;
    },
};

/* ---- 23. Backpressure ---- */

VIZ["backpressure"] = {
    title: "What happens when the producer is faster",
    legend: [["lg-cmp", "buffered"], ["lg-act", "being served"], ["lg-out", "too old / shed"], ["lg-done", "healthy"]],
    options: [
        { value: "unbounded", label: "Unbounded buffer" },
        { value: "bounded", label: "Bounded queue, shed early" },
    ],
    build(option = "unbounded") {
        const frames = [];
        const buf = (n, cap, marks, tag) => {
            const arr = [];
            for (let i = 0; i < cap; i += 1) arr.push(i < n ? "\u25a0" : "\u00b7");
            const m = {};
            for (let i = 0; i < cap; i += 1) m[i] = i < n ? "is-cmp" : "is-dim";
            Object.assign(m, marks || {});
            return cellsHTML(arr, m, { 0: tag });
        };
        if (option === "bounded") {
            frames.push({
                stage: buf(2, 12, { 0: "is-act", 1: "is-act" }, "queue 2 / 12 \u00b7 arrivals 100/s \u00b7 service 100/s"),
                note: "Same service, but the queue has a <b>hard limit of 12</b> and the limit was chosen from a latency target: 12 items \u00d7 10 ms each = 120 ms of waiting, which is what the caller's SLO can afford.",
            });
            frames.push({
                stage: buf(8, 12, {}, "queue 8 / 12 \u00b7 arrivals 150/s"),
                note: "Arrivals rise. The buffer absorbs the burst \u2014 that is what buffers are for. Latency is now <code>80 ms</code> and still inside budget.",
            });
            frames.push({
                stage: buf(12, 12, { 11: "is-act" }, "queue 12 / 12 \u00b7 full"),
                note: "The queue hits its limit. The next arrival cannot be buffered, and now the system must make an <b>explicit choice</b> instead of an accidental one.",
            });
            frames.push({
                stage: buf(12, 12, { 11: "is-out" }, "reject with 503 + Retry-After"),
                note: "<b>Shed the load.</b> Reject with <code>503</code> and a <code>Retry-After</code>, in microseconds. One caller gets a fast, honest error \u2014 and can fall back \u2014 while everyone already in the queue is still served inside their SLO.",
            });
            frames.push({
                stage: buf(12, 12, { 0: "is-out", 11: "is-act" }, "drop the oldest instead of the newest"),
                note: "For a stream of live data the better choice is the opposite: <b>drop the oldest</b>. A stale price tick or position update has negative value \u2014 serving it costs capacity <em>and</em> gives a wrong answer.",
            });
            frames.push({
                stage: buf(6, 12, {}, "upstream slowed to 100/s \u00b7 queue draining"),
                note: "If the producer is one you control \u2014 a TCP peer, a reactive stream, a gRPC stream with flow control \u2014 the better move is to <b>stop reading</b>. The pressure propagates up the chain and the producer slows down at the source. That is backpressure proper; shedding is the fallback when you cannot reach the producer.",
            });
            frames.push({
                stage: buf(3, 12, {}, "stable \u00b7 p99 30 ms \u00b7 3% shed"),
                note: "<b>Conclusion.</b> Every queue must be bounded, and the bound must come from a <em>latency</em> target, not from available memory. The three levers are: bound the queue, drop by policy (oldest or newest), and push the pressure upstream whenever the protocol lets you.",
            });
            return frames;
        }
        frames.push({
            stage: buf(2, 12, { 0: "is-act", 1: "is-act" }, "queue 2 \u00b7 arrivals 100/s \u00b7 service 100/s"),
            note: "A consumer processing 100 items a second, receiving 100 a second. Balanced. The queue exists only to smooth out jitter.",
        });
        frames.push({
            stage: buf(6, 12, {}, "arrivals 150/s \u00b7 queue growing"),
            note: "Traffic rises to 150/s. The consumer is still doing 100/s. <b>The difference does not disappear \u2014 it accumulates.</b> There is no rate at which a slow consumer catches up with a fast producer.",
        });
        frames.push({
            stage: buf(12, 12, {}, "queue 12 and climbing \u00b7 latency 120 ms"),
            note: "The buffer is unbounded, so it just keeps growing. Notice nothing has failed: no error, no alert. <b>The only visible symptom is latency</b>, and it is climbing linearly with queue depth.",
        });
        frames.push({
            stage: buf(12, 12, { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out" }, "oldest items are past their timeout"),
            note: "Now the items at the front are <b>older than the caller's timeout</b>. The consumer is working hard on requests whose clients hung up long ago \u2014 100% utilisation, 0% useful output. This is <b>queue collapse</b>.",
        });
        frames.push({
            stage: buf(12, 12, { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out", 4: "is-out", 5: "is-out", 6: "is-out", 7: "is-out" }, "GC pressure \u2192 service rate falls to 60/s"),
            note: "The buffer is consuming memory, so garbage collection gets heavier and the service rate <em>falls</em>. <b>The queue is now making the problem worse</b>, which is the feedback loop that turns a slow hour into a dead service.",
        });
        frames.push({
            stage: buf(12, 12, { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out", 4: "is-out", 5: "is-out", 6: "is-out", 7: "is-out", 8: "is-out", 9: "is-out", 10: "is-out", 11: "is-out" }, "OOM kill \u00b7 everything in memory is lost"),
            note: "<b>Conclusion.</b> An unbounded queue does not prevent overload \u2014 it <em>hides</em> overload until it converts into an out-of-memory kill and total data loss. &ldquo;Unbounded&rdquo; always means &ldquo;bounded by RAM, discovered at 3 a.m.&rdquo;",
        });
        return frames;
    },
};

/* ---- 24. Dual write and the transactional outbox ---- */

VIZ["outbox"] = {
    title: "You cannot commit to two systems at once",
    legend: [["lg-act", "in flight"], ["lg-done", "settled"], ["lg-idle", "never happened"]],
    options: [
        { value: "dual", label: "Dual write \u2014 the bug" },
        { value: "outbox", label: "Transactional outbox" },
    ],
    build(option = "dual") {
        const W = 880;
        const H = 360;
        if (option === "outbox") {
            const lanes = [
                { x: 120, label: "Order API", sub: "" },
                { x: 400, label: "Database", sub: "orders + outbox" },
                { x: 660, label: "Relay", sub: "separate process" },
                { x: 850, label: "Broker", sub: "" },
            ];
            const script = [
                { from: 0, to: 1, y: 110, text: "BEGIN", note: "One transaction, one database. That is the whole idea \u2014 remove the second system from the critical path entirely." },
                { from: 0, to: 1, y: 150, text: "INSERT order; INSERT outbox row", note: "The order row and a row in an <code>outbox</code> table are written <b>in the same transaction</b>. The outbox row holds the event payload, its topic and its id." },
                { from: 0, to: 1, y: 190, text: "COMMIT \u2014 atomic", note: "One commit. Either both rows exist or neither does. <b>There is no interleaving where the order exists and the event does not</b> \u2014 the database's atomicity is doing all the work." },
                { from: 2, to: 1, y: 230, text: "poll unpublished outbox rows", note: "A separate relay \u2014 a poller, or a CDC connector reading the write-ahead log \u2014 picks up committed-but-unpublished rows. It can crash and restart as often as it likes." },
                { from: 2, to: 3, y: 270, text: "publish OrderPlaced", note: "The relay publishes to the broker. If publishing fails it simply tries again on the next pass; the row is still sitting there marked unpublished." },
                { from: 2, to: 1, y: 310, text: "mark published", note: "The row is marked published. A crash <em>between</em> publishing and marking means the event goes out <b>twice</b> \u2014 which is fine, because consumers dedupe on the event id you put in the row." },
            ];
            return seqFrames(
                W, H, lanes, script,
                "The transactional outbox removes the dual write by making the event part of the database transaction.",
                "<b>Conclusion.</b> The outbox converts an impossible problem (atomicity across two systems) into a solved one (atomicity in one system) plus a tolerable one (at-least-once publishing). Costs: a table to prune, a relay to run, and a little extra latency. It is the standard answer, and <b>the alternative is silent data loss you will find weeks later in a reconciliation report</b>."
            );
        }
        const lanes = [
            { x: 140, label: "Order API", sub: "" },
            { x: 450, label: "Database", sub: "" },
            { x: 760, label: "Broker", sub: "" },
        ];
        const script = [
            { from: 0, to: 1, y: 110, text: "INSERT order \u2014 committed", note: "The service writes the order and commits. So far so good: the order genuinely exists." },
            { from: 0, to: 2, y: 155, text: "publish OrderPlaced \u2026", note: "Now it publishes the event. <b>Two systems, two separate commits, and no way to make them one.</b> There is no transaction that spans a database and a broker." },
            { from: 2, to: 0, y: 200, text: "connection reset", after: "e-idle", note: "The broker is mid-failover. The publish fails. The order is committed and the event is not \u2014 and you now have a genuinely unsolvable choice." },
            { from: 0, to: 1, y: 245, text: "roll back? already committed", after: "e-idle", note: "You cannot roll back a committed transaction. You could delete the row \u2014 but a second request may already have read it, and the delete can fail too." },
            { from: 0, to: 2, y: 290, text: "retry publish \u2026 then crash", after: "e-idle", note: "You could retry in a loop, but the process can die at any point in that loop. There is always an instant where one side has happened and the other has not." },
            { from: 0, to: 1, y: 335, text: "order exists, nobody is told", after: "e-idle", note: "<b>The order is paid for and never ships.</b> No exception was swallowed and no code is wrong \u2014 the design is wrong. Reversing the order (publish first, then write) just swaps it for a phantom event about an order that does not exist." },
        ];
        return seqFrames(
            W, H, lanes, script,
            "The most common bug in event-driven systems: writing to the database and publishing an event as two separate operations.",
            "<b>Conclusion.</b> A dual write has no correct implementation. Retries narrow the window; they never close it. The only real fixes are to make the event <em>part of</em> the database write \u2014 the <b>outbox</b> \u2014 or to derive events from the database's own log with <b>CDC</b>."
        );
    },
};

/* ---- 25. Change data capture ---- */

VIZ["cdc"] = {
    title: "Turning a database log into an event stream",
    legend: [["lg-act", "current step"], ["lg-done", "published"], ["lg-cmp", "durable"], ["lg-idle", "waiting"]],
    build() {
        const W = 800;
        const H = 260;
        const draw = (st, caption) => {
            let s = boxHTML(20, 40, 140, 52, "app", st.app, "plain SQL");
            s += boxHTML(210, 40, 150, 52, "Postgres", st.db, "");
            s += boxHTML(210, 140, 150, 48, "WAL", st.wal, "ordered, durable");
            s += boxHTML(430, 140, 160, 48, "connector", st.conn, "Debezium");
            s += boxHTML(640, 140, 140, 48, "topic", st.topic, "");
            s += arrowHTML(162, 66, 206, 66, st.e1 || "e-idle");
            s += arrowHTML(285, 94, 285, 136, st.e2 || "e-idle");
            s += arrowHTML(362, 164, 426, 164, st.e3 || "e-idle");
            s += arrowHTML(592, 164, 636, 164, st.e4 || "e-idle");
            if (caption) s += capHTML(20, 240, caption, "start");
            return svgHTML(W, H, s);
        };
        const base = { app: "n-idle", db: "n-idle", wal: "n-idle", conn: "n-idle", topic: "n-idle" };
        const frames = [];
        frames.push({
            stage: draw(base, "an ordinary transactional application"),
            note: "The application writes rows. <b>It publishes nothing and knows nothing about Kafka</b> \u2014 that is the selling point of CDC: you get events out of a service you are not allowed to change.",
        });
        frames.push({
            stage: draw({ ...base, app: "n-act", db: "n-act", e1: "e-act" }, "UPDATE orders SET status = 'paid'"),
            note: "A normal <code>UPDATE</code> inside a normal transaction.",
        });
        frames.push({
            stage: draw({ ...base, db: "n-cmp", wal: "n-act", e2: "e-act" }, "every commit is appended to the WAL"),
            note: "Every committed change is already written to the <b>write-ahead log</b> \u2014 the database does this for durability and replication whether you use it or not. It is ordered, durable, and reflects <em>exactly</em> what committed.",
        });
        frames.push({
            stage: draw({ ...base, wal: "n-cmp", conn: "n-act", e3: "e-act" }, "the connector reads the WAL as a replica would"),
            note: "The connector attaches like a replication client and streams changes, holding an <b>LSN</b> \u2014 its position in the log. Crash it and it resumes from that position; no polling, no <code>updated_at</code> column, no missed rows.",
        });
        frames.push({
            stage: draw({ ...base, conn: "n-cmp", topic: "n-act", e4: "e-act" }, "before/after images published"),
            note: "Each change becomes an event carrying <b>before and after images</b> plus the transaction id. The before-image is genuinely valuable, because consumers can see <em>what changed</em>. Postgres writes the full old row to its log only if the table is set to <code>REPLICA IDENTITY FULL</code>; by default you get the old primary key at most.",
        });
        frames.push({
            stage: draw({ ...base, app: "n-done", db: "n-done", wal: "n-done", conn: "n-done", topic: "n-done", e1: "e-done", e2: "e-done", e3: "e-done", e4: "e-done" }, "no dual write anywhere in this picture"),
            note: "<b>Conclusion.</b> CDC solves the dual write with <em>zero</em> application changes, which makes it the standard way to unlock a legacy system, feed a search index or hydrate a cache. The catch is that your events are now <b>table-shaped, not domain-shaped</b>: every consumer is coupled to your schema, so a column rename becomes a breaking API change. Prefer an explicit outbox table read by CDC \u2014 you get the reliability and keep a designed contract.",
        });
        return frames;
    },
};

/* ---- 26. Sagas ---- */

VIZ["saga"] = {
    title: "A transaction that spans services",
    legend: [["lg-act", "in flight"], ["lg-done", "settled"], ["lg-idle", "compensated"]],
    options: [
        { value: "orchestration", label: "Orchestrated saga" },
        { value: "choreography", label: "Choreographed saga" },
    ],
    build(option = "orchestration") {
        const W = 900;
        const H = 420;
        if (option === "choreography") {
            const lanes = [
                { x: 110, label: "Order svc", sub: "" },
                { x: 340, label: "Payment svc", sub: "" },
                { x: 570, label: "Inventory svc", sub: "" },
                { x: 800, label: "Shipping svc", sub: "" },
            ];
            const script = [
                { from: 0, to: 1, y: 110, text: "event: OrderPlaced", note: "No coordinator. The order service publishes a fact and stops. It does not know that payment exists." },
                { from: 1, to: 2, y: 150, text: "event: PaymentCaptured", note: "Payment reacts to <code>OrderPlaced</code>, charges the card, and publishes its own fact. Each service <b>listens for an event and emits the next one</b>." },
                { from: 2, to: 3, y: 190, text: "event: StockReserved", note: "Inventory reacts and reserves stock. Adding a fraud check here later means deploying one new subscriber \u2014 <b>nothing else changes</b>. That flexibility is the appeal." },
                { from: 3, to: 2, y: 230, text: "event: ShippingFailed", note: "Shipping cannot serve the address and publishes a failure event. Now the hard part: <b>who unwinds what?</b>" },
                { from: 2, to: 1, y: 270, text: "event: StockReleased", note: "Inventory listens for <code>ShippingFailed</code> and releases its reservation, then publishes that fact." },
                { from: 1, to: 0, y: 310, text: "event: PaymentRefunded", note: "Payment listens for <code>StockReleased</code> and refunds. The compensation chain runs backwards through the same subscriptions." },
                { from: 0, to: 0, y: 350, text: "order \u2192 CANCELLED", note: "The order service closes the order. <b>The flow is correct \u2014 and it exists nowhere as a readable artefact.</b> To understand it you must read four codebases and their subscription lists." },
            ];
            return seqFrames(
                W, H, lanes, script,
                "<b>Choreography</b>: no central brain. Each service reacts to events and publishes its own.",
                "<b>Conclusion.</b> Choreography gives maximum decoupling and minimum visibility. It is a good fit for two or three steps; beyond that, debugging &ldquo;why did this order stall?&rdquo; means correlating logs across every participant, and <b>cyclic subscriptions become infinite loops nobody designed</b>. Use it when the flow is short and stable; orchestrate when it is long or business-critical."
            );
        }
        const lanes = [
            { x: 110, label: "Orchestrator", sub: "owns the state" },
            { x: 340, label: "Payment", sub: "" },
            { x: 570, label: "Inventory", sub: "" },
            { x: 800, label: "Shipping", sub: "" },
        ];
        const script = [
            { from: 0, to: 1, y: 110, text: "capture payment", note: "One component owns the flow and its state machine. It persists <em>which step it is on</em> after every reply \u2014 so it can be killed at any instant and resume." },
            { from: 1, to: 0, y: 150, text: "captured (txn 88f1)", note: "Step one succeeded. This is a <b>local</b> transaction, committed and visible to the world \u2014 not a lock held open across services. Other customers can see the money moved." },
            { from: 0, to: 2, y: 190, text: "reserve stock", note: "Step two. Each step must be <b>idempotent</b>, because the orchestrator will retry on timeout and will occasionally send the same command twice." },
            { from: 2, to: 0, y: 230, text: "reserved (2 units)", note: "Two steps down, one to go. Notice the system is currently in a state that would be impossible inside a database transaction: paid and reserved but not shipped." },
            { from: 0, to: 3, y: 270, text: "schedule shipment", note: "Step three." },
            { from: 3, to: 0, y: 310, text: "FAILED \u2014 no courier for region", note: "It fails, and not transiently. <b>There is no rollback available</b> \u2014 the payment is captured and the stock is reserved, in other services' databases, already committed." },
            { from: 0, to: 2, y: 350, text: "compensate: release stock", note: "So the orchestrator runs <b>compensating transactions</b> in reverse order. Compensation is not an undo: it is a new, forward transaction that semantically offsets the old one." },
            { from: 0, to: 1, y: 390, text: "compensate: refund payment", note: "And a refund \u2014 which is emphatically not the same as un-charging. The customer's statement will show both lines, and that is the honest representation of what happened." },
        ];
        return seqFrames(
            W, H, lanes, script,
            "<b>Orchestration</b>: one component owns the flow, calls each step, and knows how to unwind.",
            "<b>Conclusion.</b> A saga trades atomicity for availability: you give up &ldquo;all or nothing&rdquo; and accept &ldquo;all, or all-then-undone, and briefly visible in between&rdquo;. That visibility is a product question \u2014 someone has to decide what the customer sees while an order is half-done. Design the compensations <em>first</em>; the happy path is the easy half."
        );
    },
};

/* ---- 27. Two-phase commit ---- */

VIZ["two-phase-commit"] = {
    title: "Why nobody uses 2PC across services",
    legend: [["lg-act", "in flight"], ["lg-done", "settled"], ["lg-idle", "blocked"]],
    build() {
        const W = 860;
        const H = 380;
        const lanes = [
            { x: 130, label: "Coordinator", sub: "" },
            { x: 430, label: "Payments DB", sub: "" },
            { x: 730, label: "Inventory DB", sub: "" },
        ];
        const script = [
            { from: 0, to: 1, y: 110, text: "PREPARE", note: "<b>Phase one.</b> The coordinator asks every participant whether it <em>can</em> commit. Each one does the work, writes it durably, and holds locks \u2014 but does not commit." },
            { from: 1, to: 0, y: 150, text: "VOTE YES \u00b7 locks held", note: "Payments votes yes. It has now made a <b>binding promise</b>: it must be able to commit whenever it is told to, so the rows stay locked until it hears back." },
            { from: 0, to: 2, y: 190, text: "PREPARE", note: "Same question to inventory." },
            { from: 2, to: 0, y: 230, text: "VOTE YES \u00b7 locks held", note: "Both are prepared. Both are holding locks. Every other transaction touching those rows is queued behind them \u2014 and this is the <em>normal</em> path." },
            { from: 0, to: 1, y: 270, text: "COMMIT", state: "e-act", note: "<b>Phase two</b> begins: the coordinator records the decision and starts telling participants to commit. Payments commits and releases its locks." },
            { from: 0, to: 2, y: 310, text: "\u2717 coordinator dies here", after: "e-idle", note: "<b>And the coordinator crashes before telling inventory.</b> This is the window everything hinges on \u2014 microseconds wide, and unavoidable." },
            { from: 2, to: 2, y: 350, text: "blocked \u2014 locks held indefinitely", after: "e-idle", note: "Inventory voted yes, so it may not abort. It has not been told to commit, so it may not commit. It <b>blocks, holding locks, until the coordinator comes back</b> \u2014 and it cannot ask its peers, because they may be in the same state." },
        ];
        return seqFrames(
            W, H, lanes, script,
            "Two-phase commit really does give atomicity across systems. Watch what it costs.",
            "<b>Conclusion.</b> 2PC is a <b>blocking protocol with a single point of failure</b>: availability is the product of every participant's availability, and one dead coordinator freezes rows across your estate. It is fine inside one database cluster on one network. Across services owned by different teams, it is the reason sagas exist."
        );
    },
};

/* ---- 28. Scatter-gather and tail latency ---- */

VIZ["scatter-gather"] = {
    title: "The slowest shard is your response time",
    legend: [["lg-done", "answered"], ["lg-act", "waiting"], ["lg-out", "tail"], ["lg-cmp", "hedge"]],
    build() {
        const W = 800;
        const ticks = [{ at: 0, label: "0 ms" }, { at: 0.25, label: "50" }, { at: 0.5, label: "100" },
        { at: 0.75, label: "150" }, { at: 1, label: "200 ms" }];
        const t = (ms) => ms / 200;
        const lane = (name, at, ms, state, label) => ({
            label: name,
            marks: [{ at: t(at), width: t(ms), label: label || "", state }],
        });
        const frames = [];
        frames.push({
            stage: timelineHTML(W, [
                lane("shard 1", 0, 20, "n-done", "18 ms"),
                lane("shard 2", 0, 25, "n-done", "22 ms"),
                lane("shard 3", 0, 22, "n-done", "20 ms"),
                lane("shard 4", 0, 24, "n-done", "21 ms"),
                { label: "client sees", marks: [] },
            ], ticks),
            note: "A search query is <b>scattered</b> to four shards in parallel and the results are <b>gathered</b>. Each shard is fast: around <code>20 ms</code>, a p99 of <code>120 ms</code>.",
        });
        frames.push({
            stage: timelineHTML(W, [
                lane("shard 1", 0, 20, "n-done", "18 ms"),
                lane("shard 2", 0, 25, "n-done", "22 ms"),
                lane("shard 3", 0, 120, "n-out", "120 ms \u2014 GC pause"),
                lane("shard 4", 0, 24, "n-done", "21 ms"),
                { label: "client sees", marks: [{ at: 0, width: t(120), label: "120 ms", state: "n-out" }] },
            ], ticks),
            note: "Shard 3 hits a garbage-collection pause. Three shards finished in 22 ms and the client waits <code>120 ms</code>, because <b>the response cannot be assembled until the last piece arrives</b>.",
        });
        frames.push({
            stage: timelineHTML(W, [
                lane("shard 1", 0, 20, "n-done", ""),
                lane("shard 2", 0, 25, "n-done", ""),
                lane("shard 3", 0, 120, "n-out", "one slow shard"),
                lane("shard 4", 0, 24, "n-done", ""),
                { label: "client sees", marks: [{ at: 0, width: t(120), label: "p99 of the fan-out \u2248 p63 of one shard", state: "n-out" }] },
            ], ticks),
            note: "<b>This is tail amplification.</b> With 4 shards the chance that none is in its p99 is <code>0.99\u2074 \u2248 96%</code> \u2014 so 4% of requests are slow. Fan out to 100 shards and <b>63% of requests hit at least one p99 shard</b>. Your median becomes your components' tail.",
        });
        frames.push({
            stage: timelineHTML(W, [
                lane("shard 1", 0, 20, "n-done", ""),
                lane("shard 2", 0, 25, "n-done", ""),
                lane("shard 3", 0, 120, "n-out", "original, abandoned"),
                lane("shard 3b", 30, 22, "n-cmp", "hedge \u2192 52 ms"),
                { label: "client sees", marks: [{ at: 0, width: t(52), label: "52 ms", state: "n-done" }] },
            ], ticks),
            note: "<b>Hedged requests.</b> At the p95 mark (<code>30 ms</code>) the client sends a <em>second</em> copy of the slow sub-request to another replica and takes whichever answers first. Cost: about <b>5% extra load</b> for a dramatically shorter tail. Only safe for idempotent reads.",
        });
        frames.push({
            stage: timelineHTML(W, [
                lane("shard 1", 0, 20, "n-done", ""),
                lane("shard 2", 0, 25, "n-done", ""),
                lane("shard 3", 0, 40, "n-out", "cut off at 40 ms"),
                lane("shard 4", 0, 24, "n-done", ""),
                { label: "client sees", marks: [{ at: 0, width: t(40), label: "40 ms \u00b7 3 of 4 shards", state: "n-done" }] },
            ], ticks),
            note: "<b>Or return partial results.</b> Cut every shard off at <code>40 ms</code> and answer with what you have, flagged as incomplete. For search this is almost always the right call \u2014 users prefer a fast answer that is 97% complete to a perfect one that arrives after they have given up.",
        });
        frames.push({
            stage: timelineHTML(W, [
                lane("shard 1", 0, 20, "n-done", ""),
                lane("shard 2", 0, 25, "n-done", ""),
                lane("shard 3", 0, 22, "n-done", ""),
                lane("shard 4", 0, 24, "n-done", ""),
                { label: "client sees", marks: [{ at: 0, width: t(28), label: "28 ms", state: "n-done" }] },
            ], ticks),
            note: "<b>Conclusion.</b> Any fan-out makes you hostage to the worst component, so design for the tail explicitly: <b>hedge</b> idempotent reads, allow <b>partial results</b>, keep the fan-out narrow, and measure the p99 of the <em>aggregate</em> \u2014 per-shard dashboards will look healthy the entire time users are complaining.",
        });
        return frames;
    },
};

/* ---- 29. Getting data to a browser ---- */

VIZ["push-channels"] = {
    title: "Four ways to tell a browser something changed",
    legend: [["lg-act", "current message"], ["lg-done", "delivered"], ["lg-idle", "wasted"]],
    options: [
        { value: "poll", label: "Short polling" },
        { value: "long", label: "Long polling" },
        { value: "sse", label: "Server-sent events" },
        { value: "ws", label: "WebSockets" },
    ],
    build(option = "poll") {
        const W = 740;
        const H = 380;
        const lanes = [
            { x: 180, label: "Browser", sub: "" },
            { x: 560, label: "Server", sub: "" },
        ];
        const scripts = {
            poll: {
                intro: "<b>Short polling</b>: ask again every few seconds. The dumbest thing that works \u2014 and sometimes the right answer.",
                steps: [
                    { from: 0, to: 1, y: 110, text: "GET /messages?since=41", note: "A normal request over a normal connection. Every proxy, CDN and corporate firewall on earth handles this correctly." },
                    { from: 1, to: 0, y: 150, text: "204 \u2014 nothing new", after: "e-idle", note: "Nothing has changed. That round trip cost a TLS session, a request header block and a database query, and delivered zero bytes of value." },
                    { from: 0, to: 1, y: 190, text: "GET /messages?since=41", note: "Five seconds later, again. <b>With 10,000 clients on a 5 s interval that is 2,000 requests per second of mostly-empty answers.</b>" },
                    { from: 1, to: 0, y: 230, text: "204 \u2014 nothing new", after: "e-idle", note: "Still nothing. Polling load scales with <em>client count</em>, not with how often data actually changes \u2014 which is exactly backwards." },
                    { from: 0, to: 1, y: 270, text: "GET /messages?since=41", note: "And again." },
                    { from: 1, to: 0, y: 310, text: "200 \u00b7 1 new message", note: "Finally something. Average delivery latency is <b>half the interval</b>, so a 5-second poll means a 2.5-second average delay." },
                ],
                outro: "<b>Conclusion.</b> Polling is stateless, trivially load-balanced, and survives every proxy. Use it when updates are rare and latency of seconds is acceptable \u2014 and always send <code>ETag</code>/<code>since</code> so the empty answer is cheap. It is not a bad design; it is a bad <em>default</em> for chat.",
            },
            long: {
                intro: "<b>Long polling</b>: the same request, but the server holds it open until there is something to say.",
                steps: [
                    { from: 0, to: 1, y: 110, text: "GET /messages?since=41", note: "The request looks identical. The difference is entirely in the server's behaviour." },
                    { from: 1, to: 1, y: 160, text: "hold \u2026 25 s, no polling", note: "The server <b>parks the request</b> instead of answering. On a thread-per-request server this is fatal at scale; on an async runtime it is a cheap suspended coroutine." },
                    { from: 1, to: 0, y: 210, text: "200 \u00b7 new message (as it happens)", note: "The moment data arrives, the response is sent. <b>Latency is near zero</b> and there were no wasted round trips in between." },
                    { from: 0, to: 1, y: 260, text: "immediately re-request", note: "The client reconnects at once. There is a real gap here \u2014 <b>messages produced between the response and the reconnect must be buffered server-side</b>, which is why the cursor (<code>since=42</code>) is mandatory." },
                    { from: 1, to: 0, y: 310, text: "504 at 30 s \u2014 proxy timeout", after: "e-idle", note: "And the classic operational surprise: an intermediary kills the idle connection. You must return empty before every proxy's timeout \u2014 typically 25 s \u2014 and reconnect." },
                ],
                outro: "<b>Conclusion.</b> Long polling gets you push latency over plain HTTP, which is why it was the web's answer for a decade. It costs you a held connection per client and a fiddly reconnect protocol. Today it is the <b>fallback</b>, not the plan.",
            },
            sse: {
                intro: "<b>Server-sent events</b>: one HTTP response that never ends, carrying a stream of text events.",
                steps: [
                    { from: 0, to: 1, y: 110, text: "GET /stream  Accept: text/event-stream", note: "An ordinary <code>GET</code>. It carries your cookies automatically \u2014 no separate handshake to secure. (The browser's <code>EventSource</code> cannot add custom headers such as <code>Authorization</code>.)" },
                    { from: 1, to: 0, y: 150, text: "200 \u00b7 content-type: text/event-stream", note: "The server responds and <b>keeps the body open</b>. This is one long HTTP response, not a new protocol." },
                    { from: 1, to: 0, y: 190, text: "data: {\"price\": 214.02}\\n\\n", note: "Each event is a couple of lines of text ending in a blank line. Simple enough to produce from any language with a loop and a flush." },
                    { from: 1, to: 0, y: 230, text: "id: 4172", note: "Events carry ids. On reconnect the browser automatically sends <code>Last-Event-ID</code>, so <b>resumption is built into the protocol</b> rather than into your code." },
                    { from: 1, to: 0, y: 270, text: "connection drops \u2192 auto-reconnect", note: "<code>EventSource</code> reconnects on its own, after the delay the server sent in <code>retry:</code>. This is the single biggest practical advantage over WebSockets, where reconnection is entirely your problem." },
                    { from: 1, to: 0, y: 310, text: "data: {\"price\": 214.10}", note: "Text only \u2014 no binary frames \u2014 and strictly <b>one direction</b>. The client still uses ordinary POSTs to send anything." },
                ],
                outro: "<b>Conclusion.</b> SSE is the best fit for the common case: server-to-client updates, text payloads, existing auth. Two gotchas: over HTTP/1.1 browsers cap you at <b>6 connections per origin</b> (HTTP/2 removes this), and any buffering proxy will hold your stream hostage until you disable it.",
            },
            ws: {
                intro: "<b>WebSockets</b>: upgrade the HTTP connection to a raw, symmetric, bidirectional message channel.",
                steps: [
                    { from: 0, to: 1, y: 110, text: "GET /ws  Upgrade: websocket", note: "It starts as HTTP so it can traverse proxies, then <b>upgrades</b> \u2014 after which it is no longer HTTP at all." },
                    { from: 1, to: 0, y: 150, text: "101 Switching Protocols", note: "From here there are no requests, no responses, no status codes and no caching. You have a socket, and you own everything that happens on it." },
                    { from: 0, to: 1, y: 190, text: "{\"type\":\"join\",\"room\":\"42\"}", note: "<b>The client can send at any time</b> \u2014 that symmetry is the whole reason to choose WebSockets over SSE. Chat, collaborative editing, multiplayer games." },
                    { from: 1, to: 0, y: 230, text: "{\"type\":\"presence\", \u2026}", note: "And the server pushes whenever it likes, with low per-message overhead: a couple of bytes of framing, not a header block." },
                    { from: 0, to: 1, y: 270, text: "ping / pong every 30 s", note: "You must implement <b>heartbeats yourself</b>. Without them a NAT or load balancer silently drops an idle connection and both sides believe they are still talking." },
                    { from: 1, to: 0, y: 310, text: "reconnect \u2192 resend state", note: "And <b>reconnection and state resync are yours too</b>. A dropped socket means replaying missed messages from a cursor you designed. This is where WebSocket projects actually spend their time." },
                ],
                outro: "<b>Conclusion.</b> Choose WebSockets when the <em>client</em> must push frequently; choose SSE when it does not. Either way the hard part is operational: <b>connections are state</b>, so deploys disconnect everyone, autoscaling is driven by connection count rather than CPU, and you need a pub/sub backplane so any server can reach any client.",
            },
        };
        const s = scripts[option] || scripts.poll;
        return seqFrames(W, H, lanes, s.steps, s.intro, s.outro);
    },
};

/* ---- 30. Webhooks ---- */

VIZ["webhook-retry"] = {
    title: "Delivering an event to someone else's server",
    legend: [["lg-act", "in flight"], ["lg-done", "settled"], ["lg-idle", "failed"]],
    build() {
        const W = 880;
        const H = 400;
        const lanes = [
            { x: 130, label: "Your platform", sub: "" },
            { x: 440, label: "Delivery worker", sub: "" },
            { x: 750, label: "Customer endpoint", sub: "" },
        ];
        const script = [
            { from: 0, to: 1, y: 110, text: "enqueue payment.succeeded", note: "A webhook is a queue whose consumer you do not control. <b>Never send it inline from the request that caused it</b> \u2014 a customer's slow server would then be inside your own latency." },
            { from: 1, to: 2, y: 150, text: "POST + X-Signature: HMAC(body)", note: "Sign the <b>raw body</b> with a shared secret and include a timestamp in the signed payload. Without the timestamp, anyone who captures one delivery can replay it forever." },
            { from: 2, to: 1, y: 190, text: "500 \u2014 their database is down", after: "e-idle", note: "The receiver fails. Their problem, your retry: this is the deal you make when you offer webhooks." },
            { from: 1, to: 2, y: 230, text: "retry 1 min, 5 min, 30 min, 2 h \u2026", note: "Retry with <b>exponential backoff and jitter</b>, spread over hours or days \u2014 receivers are frequently down for a deploy window, not for 200 ms." },
            { from: 2, to: 1, y: 270, text: "200 OK (after 31 minutes)", note: "It works eventually. Send the <b>event id</b> in the body so the receiver can dedupe: your delivery is at-least-once and they will see repeats." },
            { from: 1, to: 2, y: 310, text: "deliveries can arrive out of order", note: "Because retries are per-event, <code>payment.succeeded</code> can land <em>after</em> <code>payment.refunded</code>. Include a sequence number or a timestamp and tell receivers to ignore stale state." },
            { from: 1, to: 0, y: 350, text: "48 h exhausted \u2192 disable + email", note: "After the retry window, <b>disable the endpoint and tell a human</b>, then offer a replay API. An endpoint that has been 500-ing for two days is a dead endpoint, and retrying it forever is a self-inflicted load problem." },
        ];
        return seqFrames(
            W, H, lanes, script,
            "Webhooks are the public-internet version of pub/sub: HTTP callbacks to servers you do not own and cannot debug.",
            "<b>Conclusion.</b> A production webhook system needs six things: <b>sign the body</b>, <b>send an event id</b>, <b>retry with backoff over hours</b>, <b>expect out-of-order delivery</b>, <b>expose a delivery log with manual replay</b>, and <b>fetch-don't-trust for anything sensitive</b> \u2014 send only an id and let the receiver call your API for the data."
        );
    },
};

/* ---- Long polling: why the cursor is mandatory ---- */

VIZ["long-poll-cursor"] = {
    title: "Long polling: what happens to an event published between two polls",
    legend: [["lg-act", "current message"], ["lg-done", "delivered / stored"], ["lg-idle", "lost or empty"]],
    options: [
        { value: "cursor", label: "With a cursor" },
        { value: "none", label: "Without a cursor" },
    ],
    build(option = "cursor") {
        const W = 860;
        const H = 420;
        const lanes = [
            { x: 130, label: "Browser", sub: "" },
            { x: 430, label: "Server", sub: "" },
            { x: 730, label: option === "none" ? "Publisher" : "Event log", sub: option === "none" ? "fire and forget" : "ordered, durable" },
        ];
        if (option === "none") {
            const script = [
                { from: 0, to: 1, y: 110, text: "GET /updates  (parked)", note: "The browser asks for &ldquo;anything new&rdquo; and says nothing about what it has already seen. The server parks the request until the next event." },
                { from: 2, to: 1, y: 150, text: "publish m41", note: "An event is published. The server hands it to whichever requests are parked right now." },
                { from: 1, to: 0, y: 190, text: "200 [m41]", note: "Delivered, and the request is finished. Until the browser sends its next poll, <b>nobody is parked</b> for this user." },
                { from: 2, to: 1, y: 230, text: "publish m42 \u2014 nobody parked", after: "e-idle", note: "<code>m42</code> arrives in that gap \u2014 a few milliseconds on a desk, whole seconds on a phone. The server has no parked request and no record of what this client has seen, so <b>there is nowhere to put it</b>." },
                { from: 0, to: 1, y: 270, text: "GET /updates  (parked)", note: "The browser re-polls for &ldquo;anything new&rdquo;. From the server's point of view, <code>m42</code> is already old news." },
                { from: 2, to: 1, y: 310, text: "publish m43", note: "The next event wakes the new request." },
                { from: 1, to: 0, y: 350, text: "200 [m43]", note: "The client shows <code>m43</code> and never learns that <code>m42</code> existed. <b>No error was raised anywhere</b>: no exception, no log line, no metric." },
            ];
            return seqFrames(
                W, H, lanes, script,
                "Long polling without a cursor: the server holds a request open and answers it with the next event.",
                "<b>Conclusion.</b> Without a cursor, long polling silently loses exactly the events published between two polls \u2014 rare in testing, routine on mobile networks. The real contract is not &ldquo;wait for the next event&rdquo;, it is <b>&ldquo;give me everything after N&rdquo;</b>, and that needs a durable, ordered log."
            );
        }
        const script = [
            { from: 0, to: 1, y: 110, text: "GET /updates?after=40", note: "The client says where it is: <code>after=40</code>. The server checks the log first, finds nothing newer, and only then parks the request." },
            { from: 2, to: 1, y: 150, text: "append m41 \u00b7 wake", note: "<code>m41</code> is appended to the per-user log, which wakes the parked request." },
            { from: 1, to: 0, y: 190, text: "200 [m41]  cursor=41", note: "The response carries the new cursor. The client stores <code>cursor=41</code> \u2014 in memory, and in <code>localStorage</code> if it should survive a reload." },
            { from: 2, to: 2, y: 230, text: "append m42", after: "e-done", note: "<code>m42</code> lands in the gap again. This time it is not handed to a parked request; it is <b>appended to the log</b>, where it waits for anyone who asks." },
            { from: 0, to: 1, y: 270, text: "GET /updates?after=41", note: "The browser re-polls from its cursor." },
            { from: 1, to: 2, y: 310, text: "read after 41", note: "Before parking, the server reads the log after 41 \u2014 and <code>m42</code> is already there." },
            { from: 1, to: 0, y: 350, text: "200 [m42]  cursor=42 (no wait)", note: "It answers <b>immediately</b>. The gap between polls is now harmless, however long it was." },
            { from: 0, to: 1, y: 390, text: "after=42 \u2192 204 at 25 s, re-poll", after: "e-idle", note: "With nothing new, the server returns an empty <code>204</code> after 25 s \u2014 under every proxy's idle timeout \u2014 and the client simply asks again." },
        ];
        return seqFrames(
            W, H, lanes, script,
            "The same protocol with one extra number: the client sends the id of the last event it has seen.",
            "<b>Conclusion.</b> The cursor makes long polling correct: answer &ldquo;everything after N&rdquo; from a durable log, park only when there is nothing, and return empty before any proxy gives up. The price is a <b>per-user ordered backlog</b> \u2014 the same backlog SSE resumes from in section 37."
        );
    },
};

/* ---- Cursor on an auto-increment id: the commit-order gap ---- */

VIZ["cursor-gap"] = {
    title: "A cursor on an auto-increment id",
    legend: [["lg-act", "current step"], ["lg-done", "done"], ["lg-idle", "lost or empty"]],
    options: [
        { value: "naive", label: "WHERE id > cursor" },
        { value: "safe", label: "Stop before open transactions" },
    ],
    build(option = "naive") {
        const W = 860;
        const H = 350;
        const safe = option === "safe";
        const lanes = [
            { x: 110, label: "Transaction A", sub: "slow" },
            { x: 320, label: "Transaction B", sub: "fast" },
            { x: 540, label: "events table", sub: "" },
            { x: 750, label: "Poller", sub: "cursor = 6" },
        ];
        const start = [
            { from: 0, to: 2, y: 110, text: "INSERT \u2192 id 7", note: "Transaction A inserts a row. The database gives it <code>id 7</code> at once, but nobody else can see the row until A commits. A now does something slow." },
            { from: 1, to: 2, y: 150, text: "INSERT \u2192 id 8", note: "Transaction B starts later and gets <code>id 8</code>." },
            { from: 1, to: 2, y: 190, text: "COMMIT", note: "B is quick and commits first. The table now shows row 8 but not row 7. <b>Id order and commit order are different.</b>" },
        ];
        const rest = safe
            ? [
                { from: 2, to: 3, y: 230, text: "A is open \u2192 []", after: "e-idle", note: "The poller asks for rows after 6, but only up to the oldest open transaction. A is still open, so the answer is <b>empty</b>. Row 8 has to wait a moment." },
                { from: 0, to: 2, y: 270, text: "COMMIT", note: "A commits. Row 7 becomes visible, and nothing older is open any more." },
                { from: 2, to: 3, y: 310, text: "rows 7 and 8", note: "The next poll returns both rows, in a stable order. The cursor moves past both." },
            ]
            : [
                { from: 2, to: 3, y: 230, text: "id > 6 \u2192 row 8", note: "The poller asks for <code>id &gt; 6</code> and gets row 8. It stores <code>cursor = 8</code>." },
                { from: 0, to: 2, y: 270, text: "COMMIT", note: "Now A commits. Row 7 appears <b>behind</b> the cursor." },
                { from: 2, to: 3, y: 310, text: "id > 8 \u2192 []", after: "e-idle", note: "The next poll asks for <code>id &gt; 8</code>. Row 7 will never be returned to this client. No error, no gap warning, nothing in the logs." },
            ];
        return seqFrames(
            W, H, lanes, start.concat(rest),
            safe
                ? "The same two transactions. This time the endpoint returns only rows that can no longer be overtaken."
                : "Two transactions write to one table while a poller reads it with a cursor. The last id it has seen is 6.",
            safe
                ? "<b>Conclusion.</b> A cursor is safe when everything before it is final. Read up to the oldest open transaction, or read from a log that is written in commit order (Kafka, CDC). The price is a short delay while a slow transaction is open."
                : "<b>Conclusion.</b> A growing id is not enough. The cursor needs <b>commit order</b>, and an auto-increment id only has <b>insert order</b>. You will not see it in tests, but a busy system hits it regularly."
        );
    },
};

/* ---- SSE: resumption across a deploy ---- */

VIZ["sse-resume"] = {
    title: "SSE across a deploy: what Last-Event-ID buys you",
    legend: [["lg-act", "current message"], ["lg-done", "delivered"], ["lg-idle", "dropped or lost"]],
    options: [
        { value: "ids", label: "Events with ids + backlog" },
        { value: "noids", label: "Events without ids" },
    ],
    build(option = "ids") {
        const W = 900;
        const H = 440;
        if (option === "noids") {
            const lanes = [
                { x: 110, label: "Browser", sub: "EventSource" },
                { x: 340, label: "Server A", sub: "" },
                { x: 570, label: "Server B", sub: "" },
                { x: 800, label: "Pub/sub", sub: "no history" },
            ];
            const script = [
                { from: 0, to: 1, y: 110, text: "GET /orders/7/events", note: "The browser opens an <code>EventSource</code>; the load balancer sends it to server A." },
                { from: 1, to: 0, y: 150, text: "data: preparing", note: "Events go out with a <code>data:</code> line and nothing else \u2014 no <code>id:</code>." },
                { from: 1, to: 0, y: 190, text: "data: picked up", note: "The user sees the order move. So far, identical to the version with ids." },
                { from: 1, to: 0, y: 230, text: "deploy: A drains \u2014 stream closed", after: "e-idle", note: "A deploy restarts A and every stream on it drops at once. <code>EventSource</code> notices and will reconnect by itself." },
                { from: 3, to: 3, y: 270, text: "43 published: no listener", after: "e-idle", note: "While the browser is disconnected, the next status is published. Pub/sub delivers to <b>current</b> subscribers only, and this user has none. The event is gone." },
                { from: 0, to: 2, y: 310, text: "GET /orders/7/events (no Last-Event-ID)", note: "The browser reconnects and lands on B. It has no id to send, so B cannot know anything was missed." },
                { from: 3, to: 2, y: 350, text: "delivered", note: "The next live event reaches B through the backplane." },
                { from: 2, to: 0, y: 390, text: "data: delivered", note: "The user jumps from &ldquo;picked up&rdquo; to &ldquo;delivered&rdquo;. Annoying here; for a chat message or a trade confirmation it is <b>data loss with no error</b>." },
            ];
            return seqFrames(
                W, H, lanes, script,
                "A stream of order updates with no event ids. Watch what a single deploy does to it.",
                "<b>Conclusion.</b> Without ids, an SSE stream is <b>at-most-once</b>: anything published while a client is reconnecting is silently lost, and every deploy creates such a window for every client at once. Put an <code>id:</code> on every event and keep a short backlog to replay from."
            );
        }
        const lanes = [
            { x: 110, label: "Browser", sub: "EventSource" },
            { x: 340, label: "Server A", sub: "" },
            { x: 570, label: "Server B", sub: "" },
            { x: 800, label: "Event backlog", sub: "per order, ordered" },
        ];
        const script = [
            { from: 0, to: 1, y: 110, text: "GET /orders/7/events", note: "The browser opens an <code>EventSource</code>; the load balancer sends it to server A." },
            { from: 1, to: 0, y: 144, text: "id: 41  data: preparing", note: "Every event carries an <code>id:</code>. The browser records it as <code>lastEventId</code> automatically \u2014 no application code." },
            { from: 1, to: 0, y: 178, text: "id: 42  data: picked up", note: "<code>lastEventId</code> is now <code>42</code>." },
            { from: 1, to: 0, y: 212, text: "deploy: A drains \u2014 stream closed", after: "e-idle", note: "A deploy restarts A and every stream on it drops at once. <code>EventSource</code> waits the <code>retry:</code> delay the server sent \u2014 jittered per connection, so two million clients do not return in the same second." },
            { from: 3, to: 3, y: 246, text: "append 43", after: "e-done", note: "While the browser is away, event 43 is published. It is appended to a durable, ordered backlog as well as fanned out live." },
            { from: 0, to: 2, y: 280, text: "GET /orders/7/events  Last-Event-ID: 42", note: "The browser reconnects, lands on B, and <b>sends <code>Last-Event-ID: 42</code> by itself</b>. This header is the whole resumption protocol." },
            { from: 2, to: 3, y: 314, text: "subscribe live, then read after 42", note: "B subscribes to the live feed <em>first</em>, then reads the backlog after 42. The other order loses anything published between the two calls." },
            { from: 3, to: 2, y: 348, text: "[43]", note: "The backlog returns the one event the browser missed." },
            { from: 2, to: 0, y: 382, text: "id: 43  (replayed)", note: "B replays 43. The user sees every step, in order, despite the deploy." },
            { from: 2, to: 0, y: 416, text: "id: 44  data: delivered  (live)", note: "Then live events continue. Anything that arrived during the replay is skipped by id, so nothing is shown twice." },
        ];
        return seqFrames(
            W, H, lanes, script,
            "A stream of order updates with an id on every event and a short backlog behind the fleet.",
            "<b>Conclusion.</b> SSE resumption is three cheap things: an <b><code>id:</code> on every event</b>, a <b>backlog</b> any node can read &ldquo;after N&rdquo;, and <b>subscribe-before-replay</b> with dedupe by id. The browser does the rest. It costs a bounded per-stream history \u2014 minutes, not forever \u2014 and turns a deploy from data loss into a short pause."
        );
    },
};

/* ---- WebSockets: the backplane ---- */

VIZ["websocket-backplane"] = {
    title: "Two users, two servers: who can reach whom?",
    legend: [["lg-act", "message moving"], ["lg-done", "connected / delivered"], ["lg-cmp", "backplane"], ["lg-out", "missed / restarting"]],
    options: [
        { value: "backplane", label: "With a pub/sub backplane" },
        { value: "local", label: "Local broadcast only" },
    ],
    build(option = "backplane") {
        const W = 860;
        const H = 330;
        const withBp = option === "backplane";
        const draw = (st, caption) => {
            let s = "";
            const conn = (x1, y1, x2, y2, state) => edgeHTML(x1, y1, x2, y2, state || "e-idle");
            s += conn(180, 74, 340, 74, st.connA);
            s += conn(180, 254, 340, 254, st.connB);
            if (st.connBA) s += conn(180, 246, 340, 90, st.connBA);
            s += boxHTML(40, 50, 140, 48, "Alice", st.alice || "n-idle", st.aliceSub || "browser");
            s += boxHTML(40, 230, 140, 48, "Bob", st.bob || "n-idle", st.bobSub || "browser");
            s += boxHTML(340, 50, 170, 48, "WS node A", st.a || "n-idle", st.aSub || "");
            s += boxHTML(340, 230, 170, 48, "WS node B", st.b || "n-idle", st.bSub || "");
            if (withBp) s += boxHTML(660, 140, 170, 48, "Redis pub/sub", st.bp || "n-cmp", st.bpSub || "backplane");
            if (st.aliceToA) s += arrowHTML(182, 66, 336, 66, st.aliceToA, st.aliceToALabel || "");
            if (st.aToAlice) s += arrowHTML(338, 84, 184, 84, st.aToAlice, "");
            if (withBp && st.aToBp) s += arrowHTML(512, 76, 656, 152, st.aToBp, "PUBLISH room:42");
            if (withBp && st.bpToB) s += arrowHTML(656, 178, 512, 250, st.bpToB, "");
            if (st.bToBob) s += arrowHTML(338, 262, 184, 262, st.bToBob, "");
            if (st.bobToB) s += arrowHTML(182, 246, 336, 246, st.bobToB, "");
            if (st.bobToA) s += arrowHTML(184, 236, 336, 96, st.bobToA, "");
            if (caption) s += capHTML(430, 322, caption);
            return svgHTML(W, H, s);
        };
        const frames = [];
        if (!withBp) {
            const up = { connA: "e-done", connB: "e-done" };
            const push = (st, note, caption) => frames.push({ stage: draw({ ...up, ...st }, caption), note });
            push({ aSub: "holds Alice's socket", bSub: "holds Bob's socket" },
                "Alice and Bob are in chat room 42. The load balancer put Alice's socket on node A and Bob's on node B. <b>A socket stays on one node</b> for its whole life.");
            push({ aSub: "room 42: Alice", bSub: "room 42: Bob" },
                "Each node keeps its own map of room to sockets <b>in memory</b>. A knows only Alice. B knows only Bob.");
            push({ alice: "n-act", a: "n-act", aliceToA: "e-act", aSub: "room 42: Alice", bSub: "room 42: Bob" },
                "Alice sends <code>hello</code> over her socket to node A.");
            push({ alice: "n-done", a: "n-act", aSub: "lookup: 1 member", bSub: "room 42: Bob" },
                "Node A looks up room 42 in its own memory and finds one member: Alice herself.");
            push({ alice: "n-done", aliceSub: "sees hello", a: "n-done", aToAlice: "e-act", aSub: "sent to 1", bSub: "room 42: Bob" },
                "A sends the message back to Alice. Her screen looks perfect.", "delivered: 1 of 2");
            push({ alice: "n-done", a: "n-done", aSub: "sent to 1", bob: "n-out", bobSub: "never sees it", b: "n-idle", bSub: "was never told" },
                "Bob never gets it. Nothing tells node B that a message exists. No error happens, so <b>nothing is logged</b>.", "delivered: 1 of 2");
            push({ bob: "n-act", b: "n-act", bobToB: "e-act", alice: "n-idle", aSub: "room 42: Alice", bSub: "sends only to Bob" },
                "Bob asks <code>anyone here?</code>. The same happens the other way round: only Bob sees it.", "both think the other is silent");
            push({ alice: "n-done", bob: "n-done", aSub: "Alice: sticky to A", bSub: "Bob: sticky to B" },
                "<b>Sticky sessions do not help.</b> They keep one user on one node, but Alice and Bob are different users. With one node in development this bug never shows.", "two users, two nodes");
            push({ alice: "n-done", aliceSub: "sees only her own", bob: "n-out", bobSub: "sees only his own", a: "n-done", b: "n-done", aSub: "no link to B", bSub: "no link to A" },
                "<b>Conclusion.</b> A broadcast from memory reaches only the sockets on that node. With more than one node, every node must hear the messages of its rooms, through a <b>pub/sub backplane</b> or a managed service.");
            return frames;
        }
        frames.push({
            stage: draw({ connA: "e-done", connB: "e-done", aSub: "subscribed: room:42", bSub: "subscribed: room:42" }),
            note: "Same layout, plus a backplane. Each node <b>subscribes to the channel of every room its sockets are in</b>, so both A and B listen on <code>room:42</code>.",
        });
        frames.push({
            stage: draw({ connA: "e-done", connB: "e-done", alice: "n-act", a: "n-act", aliceToA: "e-act", aSub: "subscribed: room:42", bSub: "subscribed: room:42" }),
            note: "Alice sends a message with a client-generated id, so a resend after a reconnect can be deduplicated.",
        });
        frames.push({
            stage: draw({ connA: "e-done", connB: "e-done", alice: "n-done", a: "n-act", aToBp: "e-act", bp: "n-act", aSub: "persist, then publish", bSub: "subscribed: room:42" }),
            note: "A stores the message (so it can be replayed later) and <b>publishes it to <code>room:42</code></b> instead of looking only at its own sockets.",
        });
        frames.push({
            stage: draw({ connA: "e-done", connB: "e-done", alice: "n-done", a: "n-done", aToBp: "e-done", bp: "n-cmp", bpToB: "e-act", b: "n-act", aToAlice: "e-done", aSub: "acked Alice", bSub: "room 42 \u2192 Bob" }),
            note: "The backplane fans the message out to every subscribed node. A acks Alice; B finds Bob in room 42.",
        });
        frames.push({
            stage: draw({ connA: "e-done", connB: "e-done", alice: "n-done", a: "n-done", aToBp: "e-done", bpToB: "e-done", b: "n-done", bToBob: "e-done", bob: "n-done", bobSub: "seq 121", aSub: "", bSub: "" }, "delivered: 2 of 2"),
            note: "Bob receives it, stamped with sequence number <code>121</code>. Any node can now reach any user, at the cost of one more hop and one more system to run.",
        });
        frames.push({
            stage: draw({ connA: "e-done", connB: "e-idle", alice: "n-done", a: "n-done", b: "n-out", bSub: "deploying", bob: "n-out", bobSub: "close 1012" }, "deploy: node B drains"),
            note: "A deploy restarts B. It closes Bob's socket with code <code>1012</code> (service restart) so the client knows to reconnect rather than give up.",
        });
        frames.push({
            stage: draw({ connA: "e-done", connB: "e-idle", alice: "n-done", a: "n-act", aSub: "resume after 121", b: "n-idle", bSub: "new version", bob: "n-act", bobSub: "reconnecting", bobToA: "e-act" }, "reconnect after a jittered delay"),
            note: "After a <b>jittered</b> delay Bob reconnects \u2014 to A this time \u2014 and sends <code>resume after 121</code>. Without jitter, every client of B would arrive in the same instant.",
        });
        frames.push({
            stage: draw({ connA: "e-done", connBA: "e-done", alice: "n-done", a: "n-done", aSub: "replayed 122\u2013124", b: "n-idle", bSub: "new version", bob: "n-done", bobSub: "caught up" }, "delivered: 2 of 2, nothing lost"),
            note: "<b>Conclusion.</b> A replays what Bob missed from the message store, then streams live. A WebSocket fleet needs three things HTTP never asked of you: a <b>backplane</b> so any node can reach any user, <b>sequence numbers</b> so a reconnect can resume, and <b>jittered reconnects</b> so a deploy is not a stampede.",
        });
        return frames;
    },
};

/* ---- Asynchronous request-reply ---- */

VIZ["async-request-reply"] = {
    title: "Asking now, answering later",
    legend: [["lg-act", "current message"], ["lg-done", "settled"], ["lg-idle", "timed out / discarded"]],
    options: [
        { value: "http", label: "HTTP: 202 + status URL" },
        { value: "queue", label: "Queues: reply_to + correlation id" },
    ],
    build(option = "http") {
        if (option === "queue") {
            const W = 900;
            const H = 420;
            const lanes = [
                { x: 110, label: "Pricing svc", sub: "instance i3" },
                { x: 340, label: "quote.requests", sub: "queue" },
                { x: 570, label: "Quote worker", sub: "" },
                { x: 800, label: "reply queue i3", sub: "exclusive to i3" },
            ];
            const script = [
                { from: 0, to: 1, y: 110, text: "corr=c91 reply_to=i3", note: "The requester sends a request with two extra properties: <code>reply_to</code> (its own private reply queue) and a fresh <code>correlation_id</code>, which it stores in a map of waiting calls." },
                { from: 1, to: 2, y: 146, text: "deliver c91", note: "Any worker can take it \u2014 the queue load-levels the work across however many workers are running." },
                { from: 2, to: 3, y: 182, text: "reply corr=c91", note: "The worker publishes the answer to <code>reply_to</code>, copying the <code>correlation_id</code>, and only then acks the request." },
                { from: 3, to: 0, y: 218, text: "c91 \u2192 resolve waiting call", note: "The requester looks up <code>c91</code>, finds the waiting call and completes it. The id is the only thing linking the answer to the question." },
                { from: 0, to: 1, y: 254, text: "corr=c92  expires in 2 s", note: "A second request, with a 2-second deadline \u2014 also set as the message expiry, so a stale request is not worth doing." },
                { from: 1, to: 2, y: 290, text: "deliver c92 (worker slow)", note: "This time the worker is slow: a GC pause, a cold cache, a noisy neighbour." },
                { from: 0, to: 0, y: 326, text: "c92 timed out", after: "e-idle", note: "The requester's 2-second timer fires. It removes <code>c92</code> from the map \u2014 <b>never leak waiting entries</b> \u2014 and fails the call." },
                { from: 2, to: 3, y: 362, text: "reply corr=c92 (late)", note: "The worker finishes anyway and replies. <b>The work happened</b>, even though the caller has given up." },
                { from: 3, to: 0, y: 398, text: "c92 unknown \u2192 dropped", after: "e-idle", note: "The late reply matches nothing and is logged and dropped. If the caller retries, the request must be idempotent, because the first attempt succeeded." },
            ];
            return seqFrames(
                W, H, lanes, script,
                "Request-reply over a broker: a request queue, a private reply queue per requester, and a correlation id joining them.",
                "<b>Conclusion.</b> Correlation ids give you load-levelled, location-transparent calls between services. They do not remove the third outcome: a timeout still means &ldquo;unknown&rdquo;, late replies are normal, and a caller that blocks for the answer is still synchronously coupled \u2014 just through more hops."
            );
        }
        const W = 860;
        const H = 420;
        const lanes = [
            { x: 130, label: "Client", sub: "" },
            { x: 430, label: "Reports API", sub: "" },
            { x: 730, label: "Worker", sub: "" },
        ];
        const script = [
            { from: 0, to: 1, y: 110, text: "POST /reports  Idempotency-Key: k7", note: "The client asks for a report that takes minutes to build. The idempotency key, minted once per <em>intent</em>, makes a double click or a retry return the same job." },
            { from: 1, to: 2, y: 146, text: "enqueue job 7 (via outbox)", note: "The API writes a job row and its <code>report.requested</code> event in one transaction. It does none of the work itself." },
            { from: 1, to: 0, y: 182, text: "202  Location: /jobs/7  Retry-After: 5", note: "<b><code>202 Accepted</code> in milliseconds.</b> <code>Location</code> is the handle; <code>Retry-After</code> lets the server, not the client, set the polling rate." },
            { from: 0, to: 1, y: 218, text: "GET /jobs/7", note: "Five seconds later, the client asks about the <em>job</em>, not the original request. No connection was held open in between." },
            { from: 1, to: 0, y: 254, text: "200 running 40%  Retry-After: 10", note: "Still running, with progress for the UI. The server asks for a longer interval \u2014 during an incident it could ask for 60." },
            { from: 2, to: 1, y: 290, text: "job 7 succeeded \u2192 /reports/7", note: "The worker finishes, stores the PDF as an ordinary resource, and marks the job done. A deploy during the build would only have delayed this." },
            { from: 0, to: 1, y: 326, text: "GET /jobs/7", note: "The next poll." },
            { from: 1, to: 0, y: 362, text: "303 See Other  Location: /reports/7", note: "<code>303</code> separates the transient job from the durable result. HTTP clients follow it automatically." },
            { from: 0, to: 1, y: 398, text: "GET /reports/7 \u2192 200 PDF", note: "The result is a normal resource: cacheable, linkable, authorised like anything else. A failed job would instead have returned <code>200</code> with <code>status: failed</code> \u2014 the status request itself succeeded." },
        ];
        return seqFrames(
            W, H, lanes, script,
            "One slow operation split into two fast ones: start the job, then ask about it.",
            "<b>Conclusion.</b> Async request-reply removes the long-held connection, so load balancer timeouts, retries and deploys stop killing (or duplicating) slow work. The price is a <b>job resource you must own</b>: durable, idempotent to create, with explicit expiry, and with a status URL that stays the source of truth even if you also push."
        );
    },
};

/* ---- 31. Leader election ---- */

VIZ["raft-election"] = {
    title: "Electing a leader without a referee",
    legend: [["lg-done", "leader"], ["lg-act", "candidate"], ["lg-cmp", "follower"], ["lg-out", "unreachable"]],
    build() {
        const W = 720;
        const H = 300;
        const pos = [[180, 80], [540, 80], [180, 220], [540, 220], [360, 150]];
        const draw = (nodes, term, caption) => {
            let s = "";
            for (let i = 0; i < 5; i += 1) {
                for (let j = i + 1; j < 5; j += 1) {
                    const st = nodes[i].state === "n-out" || nodes[j].state === "n-out" ? "e-idle" : nodes[i].edge || "e-idle";
                    s += edgeHTML(pos[i][0], pos[i][1], pos[j][0], pos[j][1], st);
                }
            }
            nodes.forEach((n, i) => {
                s += nodeHTML(pos[i][0], pos[i][1], n.label, n.state, 30, n.sub);
            });
            s += capHTML(20, 24, `term ${term}`, "start");
            if (caption) s += capHTML(20, 292, caption, "start");
            return svgHTML(W, H, s);
        };
        const n = (label, state, sub) => ({ label, state, sub });
        const frames = [];
        frames.push({
            stage: draw([n("A", "n-done", "leader"), n("B", "n-cmp"), n("C", "n-cmp"), n("D", "n-cmp"), n("E", "n-cmp")], 4, "steady state"),
            note: "Five nodes, one <b>leader</b>. All writes go through the leader, which is what makes the whole thing a consistent system rather than five systems.",
        });
        frames.push({
            stage: draw([n("A", "n-done", "leader"), n("B", "n-cmp", "\u2713"), n("C", "n-cmp", "\u2713"), n("D", "n-cmp", "\u2713"), n("E", "n-cmp", "\u2713")], 4, "heartbeat every 50 ms"),
            note: "The leader sends <b>heartbeats</b> every 50 ms. Each follower runs an <em>election timeout</em> \u2014 a randomised 150\u2013300 ms countdown that the heartbeat resets. That randomisation is doing real work; hold onto it.",
        });
        frames.push({
            stage: draw([n("A", "n-out", "crashed"), n("B", "n-cmp", "timer\u2026"), n("C", "n-cmp", "timer\u2026"), n("D", "n-cmp", "timer\u2026"), n("E", "n-cmp", "timer\u2026")], 4, "leader gone \u2014 no heartbeats"),
            note: "The leader dies. Nobody is told; the followers simply stop being reset. <b>Failure detection in a distributed system is always a timeout</b> \u2014 there is no such thing as a reliable &ldquo;it is dead&rdquo; signal.",
        });
        frames.push({
            stage: draw([n("A", "n-out"), n("B", "n-act", "candidate"), n("C", "n-cmp"), n("D", "n-cmp"), n("E", "n-cmp")], 5, "B timed out first \u2192 term 5"),
            note: "B's timer fires first (because the timeouts are random), so it becomes a <b>candidate</b>, increments the term to 5, votes for itself and asks the others for votes. The term number is a logical clock \u2014 it only ever goes up.",
        });
        frames.push({
            stage: draw([n("A", "n-out"), n("B", "n-act", "3 votes"), n("C", "n-cmp", "voted B"), n("D", "n-cmp", "voted B"), n("E", "n-cmp")], 5, "majority = 3 of 5"),
            note: "C and D grant their votes \u2014 each node votes at most once per term. With its own vote B has <b>3 of 5: a majority</b>. Majorities matter because any two majorities must overlap, so two leaders in the same term are impossible.",
        });
        frames.push({
            stage: draw([n("A", "n-out"), n("B", "n-done", "leader"), n("C", "n-cmp"), n("D", "n-cmp"), n("E", "n-cmp")], 5, "B leads term 5"),
            note: "B becomes leader and starts heartbeating. Total unavailability: <b>one election timeout plus one round trip</b> \u2014 typically a few hundred milliseconds, during which writes fail.",
        });
        frames.push({
            stage: draw([n("A", "n-act", "still thinks it leads"), n("B", "n-done", "leader, term 5"), n("C", "n-cmp"), n("D", "n-cmp"), n("E", "n-cmp")], 5, "A comes back as a zombie leader"),
            note: "A revives believing it is still the leader of term 4. <b>The term number saves you</b>: the first message it sends carries term 4, a peer replies &ldquo;we are on term 5&rdquo;, and A steps down immediately. Any write it attempted would be rejected for the same reason.",
        });
        frames.push({
            stage: draw([n("A", "n-cmp", "follower"), n("B", "n-done", "leader"), n("C", "n-cmp"), n("D", "n-cmp"), n("E", "n-cmp")], 5, "converged"),
            note: "<b>Conclusion.</b> Leader election is <b>majority voting plus randomised timeouts plus a monotonic term</b>. A 5-node cluster tolerates 2 failures. A 4-node cluster tolerates only 1, the same as 3 nodes, which is why cluster sizes are odd. And you almost never implement this \u2014 you use etcd, ZooKeeper or Consul, because the interesting part is not the happy path, it is the zombie leader.",
        });
        return frames;
    },
};

/* ---- 32. Quorums ---- */

VIZ["quorum"] = {
    title: "Tuning consistency with three numbers",
    legend: [["lg-act", "written now"], ["lg-done", "read"], ["lg-out", "stale / down"], ["lg-idle", "replica"]],
    build() {
        const rows = (vals, marks) => dataGridHTML([["replica", "value", "version"], ...vals], marks);
        const HEAD = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
        const frames = [];
        frames.push({
            stage: rows([["R1", "blue", "v1"], ["R2", "blue", "v1"], ["R3", "blue", "v1"]], HEAD),
            note: "Three replicas of one key, all agreed. <code>N = 3</code>. The question a quorum system answers is: <em>how many must I talk to before I am allowed to believe an answer?</em>",
        });
        frames.push({
            stage: rows([["R1", "green", "v2"], ["R2", "green", "v2"], ["R3", "blue", "v1"]], { ...HEAD, "1,1": "is-act", "1,2": "is-act", "2,1": "is-act", "2,2": "is-act", "3,1": "is-out" }),
            note: "A write with <code>W = 2</code>: the coordinator returns success once <b>two</b> replicas have it. R3 is slow or partitioned and is still on the old value \u2014 and the client has already been told the write succeeded.",
        });
        frames.push({
            stage: rows([["R1", "green", "v2"], ["R2", "green", "v2"], ["R3", "blue", "v1"]], { ...HEAD, "3,1": "is-done", "3,2": "is-done" }),
            note: "Now a read with <code>R = 1</code> that happens to hit R3: it returns <b>blue</b>. The client just read its own write as the old value. <code>W + R = 3</code>, which is <b>not</b> greater than <code>N = 3</code> \u2014 so there is no guaranteed overlap.",
        });
        frames.push({
            stage: rows([["R1", "green", "v2"], ["R2", "green", "v2"], ["R3", "blue", "v1"]], { ...HEAD, "1,1": "is-done", "3,1": "is-done", "1,2": "is-done", "3,2": "is-done" }),
            note: "Read with <code>R = 2</code> instead. Any two replicas must include at least one of the two that took the write \u2014 <b><code>W + R &gt; N</code> guarantees an overlap</b>. The client sees v1 and v2, takes the higher version, and returns <b>green</b>.",
        });
        frames.push({
            stage: rows([["R1", "green", "v2"], ["R2", "green", "v2"], ["R3", "green", "v2"]], { ...HEAD, "3,1": "is-act", "3,2": "is-act" }),
            note: "The coordinator also notices R3 is behind and repairs it \u2014 <b>read repair</b>. Anti-entropy processes do the same in the background for keys nobody happens to read.",
        });
        frames.push({
            stage: rows([["R1", "green", "v2"], ["R2", "down", "\u2014"], ["R3", "down", "\u2014"]], { ...HEAD, "2,1": "is-out", "2,2": "is-out", "3,1": "is-out", "3,2": "is-out" }),
            note: "Two replicas fail. With <code>W = 2</code> writes now fail \u2014 <b>you chose consistency over availability</b>, exactly as CAP describes. Drop to <code>W = 1</code> and writes continue, at the price of conflicts to reconcile later.",
        });
        frames.push({
            stage: rows([["N = 3", "W = 2", "R = 2"], ["strong-ish", "W+R > N", "quorum"], ["fast reads", "W = 3", "R = 1"], ["fast writes", "W = 1", "R = 3"]], { ...HEAD, "1,0": "is-done", "1,1": "is-done", "1,2": "is-done", "3,0": "is-cmp", "3,1": "is-cmp", "3,2": "is-cmp" }),
            note: "<b>Conclusion.</b> <code>W</code> and <code>R</code> are a dial, not a setting: push <code>W</code> up for read-heavy data, push <code>R</code> up for write-heavy data, and keep <code>W + R &gt; N</code> whenever you need the read to see the write. Even then it is not linearizability \u2014 concurrent writes still produce conflicts that need version vectors or last-write-wins to resolve.",
        });
        return frames;
    },
};

/* ---- Fencing tokens ---- */

VIZ["fencing-token"] = {
    title: "A paused lock holder wakes up",
    legend: [["lg-act", "current step"], ["lg-done", "done"], ["lg-idle", "refused"]],
    options: [
        { value: "none", label: "Lock with a TTL only" },
        { value: "fenced", label: "Lock with a fencing token" },
    ],
    build(option = "none") {
        const W = 860;
        const H = 440;
        const fenced = option === "fenced";
        const lanes = [
            { x: 110, label: "Worker A", sub: "" },
            { x: 320, label: "Worker B", sub: "" },
            { x: 540, label: "Lock service", sub: "lease 10 s" },
            { x: 750, label: "Storage", sub: fenced ? "remembers the token" : "" },
        ];
        const script = [
            { from: 0, to: 2, y: 110, text: fenced ? "lock \u2192 token 33" : "lock \u2192 ok", note: "Worker A gets the lock for 10 seconds." + (fenced ? " With it comes a number that only ever grows: <code>33</code>." : "") },
            { from: 0, to: 0, y: 150, text: "15 s pause", after: "e-idle", note: "A stops for 15 seconds: garbage collection, a paused VM, a full disk. A does not know that time has passed." },
            { from: 1, to: 2, y: 190, text: fenced ? "lock \u2192 token 34" : "lock \u2192 ok", note: "The lease has ended, so the lock service gives the lock to B. That is correct: it must not wait for a worker that may be dead." + (fenced ? " B gets the next number, <code>34</code>." : "") },
            { from: 1, to: 3, y: 230, text: fenced ? "write, token 34" : "write balance 80", note: fenced ? "B writes. The storage accepts and remembers <code>34</code> as the highest token it has seen." : "B writes its result. Everything is fine so far." },
            { from: 0, to: 3, y: 290, text: fenced ? "write, token 33 \u2192 refused" : "write balance 95", after: fenced ? "e-idle" : "e-done", note: fenced ? "A wakes up and continues with its next line, the write. The storage compares <code>33 &lt; 34</code> and <b>refuses</b>." : "A wakes up and continues with its next line, the write. <b>B's value is overwritten</b>, and nobody notices." },
            fenced
                ? { from: 3, to: 0, y: 340, text: "stale token \u2192 give up", note: "A learns that it lost the lock and stops. The data still holds B's value." }
                : { from: 0, to: 2, y: 340, text: "unlock", note: "A may even release the lock that B holds now, and let a third worker in." },
        ];
        return seqFrames(
            W, H, lanes, script,
            "Two workers must not write at the same time, so they use a lock with a time limit. Watch what a long pause does.",
            fenced
                ? "<b>Conclusion.</b> The lock service cannot stop a sleeping worker, but the storage can refuse it. A lock protects data only if the <b>storage checks the token</b>. If your storage cannot do that, use a conditional write on a version column instead."
                : "<b>Conclusion.</b> A lock with a time limit does not guarantee that only one worker is active. Checking the clock before the write does not help either, because the pause can come between the check and the write. Switch to the second variant for the fix."
        );
    },
};

/* ---- 33. Distributed tracing ---- */

VIZ["trace-propagation"] = {
    title: "One id that survives every hop",
    legend: [["lg-cmp", "span"], ["lg-act", "the slow one"], ["lg-done", "fast"], ["lg-out", "error"]],
    build() {
        const W = 820;
        const ticks = [{ at: 0, label: "0" }, { at: 0.25, label: "200 ms" }, { at: 0.5, label: "400" },
        { at: 0.75, label: "600" }, { at: 1, label: "800 ms" }];
        const t = (ms) => ms / 800;
        const span = (name, at, ms, state, label) => ({ label: name, marks: [{ at: t(at), width: t(ms), label: label || "", state }] });
        const frames = [];
        frames.push({
            stage: timelineHTML(W, [span("gateway", 0, 760, "n-cmp", "trace 4bf9\u2026 span 01")], ticks),
            note: "A request enters the gateway, which mints a <b>trace id</b> and a root <b>span id</b>. That trace id is the only thing that will let you reassemble this request later.",
        });
        frames.push({
            stage: timelineHTML(W, [
                span("gateway", 0, 760, "n-cmp", "span 01"),
                span("orders", 20, 700, "n-cmp", "span 02, parent 01"),
            ], ticks),
            note: "The gateway calls orders and passes the context in a header \u2014 <code>traceparent: 00-4bf9\u2026-01-01</code>. Orders starts a child span pointing at its parent. <b>Propagating that header is the entire job</b>; miss it in one service and the trace splits into two useless halves.",
        });
        frames.push({
            stage: timelineHTML(W, [
                span("gateway", 0, 760, "n-cmp", ""),
                span("orders", 20, 700, "n-cmp", ""),
                span("pricing", 60, 90, "n-done", "88 ms"),
                span("inventory", 60, 120, "n-done", "115 ms"),
            ], ticks),
            note: "Orders fans out to pricing and inventory <b>in parallel</b> \u2014 and you can see that it is parallel, because the bars overlap. A log file would never have told you that.",
        });
        frames.push({
            stage: timelineHTML(W, [
                span("gateway", 0, 760, "n-cmp", ""),
                span("orders", 20, 700, "n-cmp", ""),
                span("pricing", 60, 90, "n-done", ""),
                span("inventory", 60, 120, "n-done", ""),
                span("db query", 200, 480, "n-act", "470 ms \u2014 here it is"),
            ], ticks),
            note: "And there is the answer: a single database query deep inside orders, taking <code>470 ms</code> of the 760. <b>The waterfall shape is the diagnosis</b> \u2014 a serial gap means a missing parallel call, a long leaf means a slow dependency.",
        });
        frames.push({
            stage: timelineHTML(W, [
                span("gateway", 0, 760, "n-cmp", ""),
                span("orders", 20, 700, "n-cmp", ""),
                span("pricing", 60, 90, "n-done", ""),
                span("inventory", 60, 120, "n-out", "error: stock unknown"),
                span("db query", 200, 480, "n-act", ""),
            ], ticks),
            note: "Attach attributes to spans \u2014 the order id, the customer tier, the SQL statement, the error \u2014 and put the <b>trace id in every log line</b>. One id then takes you from an alert, to a trace, to the exact log lines from five services.",
        });
        frames.push({
            stage: timelineHTML(W, [
                span("gateway", 0, 280, "n-done", "after the fix: 280 ms"),
                span("orders", 20, 230, "n-done", ""),
                span("pricing", 60, 90, "n-done", ""),
                span("inventory", 60, 120, "n-done", ""),
                span("db query", 200, 60, "n-done", "index added"),
            ], ticks),
            note: "<b>Conclusion.</b> Tracing is the only tool that answers &ldquo;where did the time go?&rdquo; across services. Three rules make it work: <b>propagate W3C <code>traceparent</code> everywhere</b> including through queues (put it in the message headers), <b>sample intelligently</b> \u2014 tail-based sampling keeps the slow and failed traces rather than a random 1% \u2014 and <b>correlate logs by trace id</b>, which costs nothing and saves hours.",
        });
        return frames;
    },
};

/* ---- 34. Cache stampede ---- */

VIZ["cache-stampede"] = {
    title: "A thousand requests, one expiry",
    legend: [["lg-done", "cache hit"], ["lg-act", "recomputing"], ["lg-out", "stampede"], ["lg-cmp", "waiting"]],
    options: [
        { value: "naive", label: "Plain TTL cache" },
        { value: "single", label: "Single-flight + refresh" },
    ],
    build(option = "naive") {
        const W = 780;
        const H = 220;
        const draw = (cache, inflight, db, caption) => {
            let s = boxHTML(20, 30, 150, 54, "1000 clients", "n-cmp", "");
            s += boxHTML(230, 30, 160, 54, cache.label, cache.state, "TTL 60 s");
            s += boxHTML(460, 30, 170, 54, "origin / database", db.state, db.sub);
            s += arrowHTML(172, 57, 226, 57, "e-act");
            s += arrowHTML(392, 57, 456, 57, inflight ? "e-act" : "e-idle", inflight);
            if (caption) s += capHTML(20, 190, caption, "start");
            return svgHTML(W, H, s);
        };
        const frames = [];
        const push = (cache, cacheState, inflight, dbState, dbSub, caption, note) => frames.push({
            stage: draw({ label: cache, state: cacheState }, inflight, { state: dbState, sub: dbSub }, caption),
            note,
        });
        if (option === "single") {
            push("hit \u00b7 age 10 s", "n-done", "", "n-idle", "idle", "warm cache \u00b7 1000 rps",
                "Same cache, same <code>1000 rps</code>, same <code>60 s</code> TTL. Now we add protection around the miss.");
            push("hit \u00b7 age 55 s", "n-done", "1 refresh", "n-act", "recomputing", "early refresh, chosen at random",
                "<b>Refresh early.</b> Near the end of the TTL each request has a small, growing chance to start a refresh. One of them does, <em>before</em> the entry expires.");
            push("hit \u00b7 age 55 s", "n-done", "running", "n-act", "1 query", "old value is still served",
                "While that one query runs for <code>800 ms</code>, everyone else still gets the cached value. Nobody waits.");
            push("hit \u00b7 age 0 s", "n-done", "", "n-idle", "idle", "value replaced with no gap",
                "The new value lands before expiry, so there is never a moment with nothing to serve.");
            push("miss", "n-out", "1 query", "n-act", "1 query", "cold start: the first miss takes a lock",
                "<b>Single-flight.</b> After a restart the cache is empty. The first request takes a lock and runs the query.");
            push("miss \u00b7 800 waiting", "n-cmp", "1 query", "n-act", "1 query", "same key: join the running call",
                "About 800 requests arrive during the query. They <b>wait for its result</b> instead of starting their own. This lock works per server.");
            push("hit \u00b7 all served", "n-done", "", "n-done", "1 query total", "one result answers everyone",
                "The result fills the cache and answers all the waiters: <code>1</code> database call, not <code>800</code>.");
            push("stale \u00b7 age 61 s", "n-cmp", "retry", "n-out", "slow", "stale-while-revalidate",
                "<b>Serve stale.</b> If the database is slow and the TTL has passed, return the old value and refresh in the background. A 61-second-old price usually beats an error.");
            push("jittered expiry", "n-done", "", "n-idle", "idle", "TTL = 60 s + random extra",
                "<b>TTL jitter.</b> Keys loaded together would also expire together. A random extra, for example <code>60 s + 0 to 12 s</code>, spreads them out.");
            push("hit", "n-done", "", "n-idle", "calm", "stampede prevented",
                "<b>Conclusion.</b> <b>Single-flight</b> turns many misses into one query, <b>TTL jitter</b> stops keys expiring together, and <b>stale-while-revalidate</b> hides a slow database behind slightly old data.");
            return frames;
        }
        push("empty", "n-idle", "1 query", "n-act", "800 ms query", "first request fills the cache",
            "An expensive query takes <code>800 ms</code>. Its result is cached for <code>60 s</code>.");
        push("hit \u00b7 age 1 s", "n-done", "", "n-idle", "idle", "1000 requests per second, all hits",
            "The cache answers <code>1000 rps</code>. The database is idle and was sized for very few misses.");
        push("hit \u00b7 age 59 s", "n-done", "", "n-idle", "idle", "one second to go",
            "The entry gets older. Dashboards look perfect: nearly every request is a hit.");
        push("EXPIRED", "n-out", "1 miss", "n-act", "1 query", "the TTL ends",
            "The TTL ends. The next request misses and starts the query. So far this is normal.");
        push("still empty", "n-out", "100 misses", "n-out", "100 copies", "100 ms later",
            "<code>100 ms</code> later about <code>100</code> more requests have arrived. The first query is not done, so <b>each of them misses and queries too</b>.");
        push("still empty", "n-out", "800 misses", "n-out", "800 copies", "800 ms of stampede",
            "By <code>800 ms</code> about <code>800</code> copies of the same query are running at once.");
        push("still empty", "n-out", "queued", "n-out", "pool full", "connections used up",
            "The connection pool fills. Queries that need other data must now wait too, and every query gets slower, so the empty window grows.");
        push("empty \u00b7 timeouts", "n-out", "retries", "n-out", "overloaded", "clients time out and retry",
            "Clients time out and retry, which adds still more load on a database that is already stuck.");
        push("empty", "n-out", "1000 rps", "n-out", "overloaded", "the cache no longer protects anything",
            "<b>Conclusion.</b> One expired key turned a hit rate near 100% into 0% at once. This is a <b>cache stampede</b>, also called dog-piling. Switch to the second variant for the fix.");
        return frames;
    },
};

/* ---- 35. CQRS ---- */

VIZ["cqrs"] = {
    title: "Separating the write model from the read models",
    legend: [["lg-act", "write path"], ["lg-done", "read path"], ["lg-cmp", "projection"], ["lg-out", "lagging"]],
    build() {
        const W = 820;
        const H = 300;
        const draw = (st, caption) => {
            let s = boxHTML(20, 40, 140, 50, "commands", st.cmd, "");
            s += boxHTML(210, 40, 170, 50, "write model", st.write, "normalised, validated");
            s += boxHTML(440, 40, 150, 50, "event log", st.log, "");
            s += boxHTML(660, 20, 140, 44, "search index", st.r1, "");
            s += boxHTML(660, 86, 140, 44, "order history", st.r2, "");
            s += boxHTML(660, 152, 140, 44, "analytics", st.r3, "");
            s += boxHTML(20, 190, 140, 50, "queries", st.query, "");
            s += arrowHTML(162, 65, 206, 65, st.e1 || "e-idle");
            s += arrowHTML(382, 65, 436, 65, st.e2 || "e-idle");
            s += arrowHTML(592, 65, 656, 42, st.e3 || "e-idle");
            s += arrowHTML(592, 70, 656, 108, st.e3 || "e-idle");
            s += arrowHTML(592, 78, 656, 174, st.e3 || "e-idle");
            s += arrowHTML(656, 200, 166, 215, st.e4 || "e-idle");
            if (caption) s += capHTML(20, 288, caption, "start");
            return svgHTML(W, H, s);
        };
        const base = { cmd: "n-idle", write: "n-idle", log: "n-idle", r1: "n-idle", r2: "n-idle", r3: "n-idle", query: "n-idle" };
        const frames = [];
        frames.push({
            stage: draw(base, "one model trying to serve both jobs"),
            note: "Writes and reads want opposite things. Writes want <b>normalisation and constraints</b>; reads want <b>denormalised, pre-joined, query-shaped</b> data. A single schema is a compromise that suits neither \u2014 which is what CQRS notices.",
        });
        frames.push({
            stage: draw({ ...base, cmd: "n-act", write: "n-act", e1: "e-act" }, "commands \u2192 write model"),
            note: "Commands go to the write model, which owns <b>invariants</b>: does this customer exist, is there stock, is the total non-negative. It is normalised because that is what makes constraints enforceable.",
        });
        frames.push({
            stage: draw({ ...base, write: "n-cmp", log: "n-act", e2: "e-act" }, "each change emits an event"),
            note: "Every accepted change emits an event \u2014 via an outbox or CDC, never a dual write. <b>The event log is the seam</b> between the two halves.",
        });
        frames.push({
            stage: draw({ ...base, log: "n-cmp", r1: "n-act", r2: "n-act", r3: "n-act", e3: "e-act" }, "projections build read models"),
            note: "Projections consume the events and maintain <b>purpose-built read models</b>: an Elasticsearch index for search, a flat denormalised table for order history, a columnar store for analytics. Each is disposable and rebuildable from the log.",
        });
        frames.push({
            stage: draw({ ...base, r1: "n-done", r2: "n-done", r3: "n-done", query: "n-done", e4: "e-done" }, "queries hit the shape they need"),
            note: "Queries never touch the write model. Each one hits a store already in the right shape, so the expensive join <b>happened once at write time</b> instead of on every read \u2014 and read load can be scaled entirely independently of write load.",
        });
        frames.push({
            stage: draw({ ...base, r1: "n-out", r2: "n-done", r3: "n-done", query: "n-act", e3: "e-act" }, "search index 400 ms behind"),
            note: "<b>And here is the bill.</b> The projection lags. A user saves an edit and their search results still show the old title. That is not a bug you can fix \u2014 it is the architecture. You handle it in the UI: optimistic updates, read-your-writes routed to the write model, or an honest &ldquo;updating\u2026&rdquo; state.",
        });
        frames.push({
            stage: draw({ ...base, write: "n-cmp", log: "n-cmp", r1: "n-done", r2: "n-done", r3: "n-done", query: "n-done", e1: "e-done", e2: "e-done", e3: "e-done", e4: "e-done" }, "steady state"),
            note: "<b>Conclusion.</b> CQRS pays off when read and write workloads genuinely differ in shape or scale \u2014 and costs you eventual consistency, projection code, and a rebuild story for every read model. <b>Apply it to one aggregate, not to a whole system.</b> &ldquo;We are doing CQRS&rdquo; as an architecture-wide decision is how teams end up with five times the code and no more capability.",
        });
        return frames;
    },
};

/* ---- 36. Three kinds of event ---- */

VIZ["event-flavours"] = {
    title: "What should actually be inside the event?",
    legend: [["lg-act", "the event"], ["lg-done", "consumer state"], ["lg-cmp", "call back"], ["lg-out", "coupling"]],
    build() {
        const pane = (title, items) => ({ title, items, stack: true });
        const frames = [];
        frames.push({
            stage: panesHTML([
                pane("Event notification", [{ text: "{ type: OrderPlaced,", cls: "is-act" }, { text: "  orderId: \"A-4471\" }", cls: "is-act" }, "34 bytes"]),
                pane("Consumer must", [{ text: "GET /orders/A-4471", cls: "is-cmp" }, "\u2192 a synchronous call back", "\u2192 producer must be up"]),
            ]),
            note: "<b>Event notification</b>: the event says only that something happened. Tiny, and it cannot go stale. But the consumer has to call back for details \u2014 so you have reintroduced the runtime coupling you built the event to remove.",
        });
        frames.push({
            stage: panesHTML([
                pane("Event notification", ["good: minimal, no stale data", "good: no schema of consequence"]),
                pane("Bad", [{ text: "N consumers \u2192 N callbacks per event", cls: "is-out" }, { text: "producer down \u2192 consumers stuck", cls: "is-out" }, { text: "\u201cwhat did it look like then?\u201d \u2014 unanswerable", cls: "is-out" }]),
            ]),
            note: "It also cannot answer questions about the past: by the time a consumer calls back, the order may have changed again. For auditing or analytics that is fatal.",
        });
        frames.push({
            stage: panesHTML([
                pane("Event-carried state", [{ text: "{ type: OrderPlaced,", cls: "is-act" }, { text: "  orderId, customer, items,", cls: "is-act" }, { text: "  total, currency, placedAt }", cls: "is-act" }, "412 bytes"]),
                pane("Consumer can", [{ text: "act with zero callbacks", cls: "is-done" }, { text: "keep its own local replica", cls: "is-done" }, "work while the producer is down"]),
            ]),
            note: "<b>Event-carried state transfer</b>: the event carries everything a consumer plausibly needs. Now consumers are genuinely autonomous \u2014 they can build a local read model and keep serving through a producer outage.",
        });
        frames.push({
            stage: panesHTML([
                pane("The cost", [{ text: "bigger messages", cls: "is-out" }, { text: "the payload is now a public contract", cls: "is-out" }, { text: "data duplicated into N services", cls: "is-out" }]),
                pane("Which means", ["schema versioning matters a lot", "a field you add is a field you own forever", "consumers see a point-in-time snapshot"]),
            ]),
            note: "The trade is real: <b>every field you publish becomes an API you cannot change carelessly</b>, and the same data now lives in five services. In exchange you get autonomy \u2014 usually the right trade for cross-team boundaries.",
        });
        frames.push({
            stage: panesHTML([
                pane("Event sourcing", [{ text: "OrderPlaced", cls: "is-done" }, { text: "ItemAdded", cls: "is-done" }, { text: "DiscountApplied", cls: "is-done" }, { text: "PaymentCaptured", cls: "is-act" }]),
                pane("Current state is", ["derived by replaying the events", "not stored as a row you overwrite", "auditable and time-travellable"]),
            ]),
            note: "<b>Event sourcing</b> is a different idea entirely: the event log <em>is</em> the database. You never update a row; you append a fact and fold the log to get current state. You get a perfect audit trail and the ability to ask &ldquo;what did this look like on Tuesday?&rdquo;",
        });
        frames.push({
            stage: panesHTML([
                pane("Use it when", [{ text: "history is the product (ledgers, audit)", cls: "is-done" }, { text: "\u201cwhy is it in this state?\u201d is asked often", cls: "is-done" }]),
                pane("Avoid when", [{ text: "you just want a queue", cls: "is-out" }, { text: "you cannot version events forever", cls: "is-out" }, { text: "GDPR erasure applies to the data", cls: "is-out" }]),
            ]),
            note: "<b>Conclusion.</b> Default to <b>event-carried state transfer</b> at team boundaries \u2014 autonomy is worth the bytes. Use <b>notification</b> when payloads are sensitive or huge (&ldquo;fetch, don't trust&rdquo;). Reach for <b>event sourcing</b> only where the history genuinely is the product; it is a data-model commitment, not a messaging style, and deleting a customer's data from an immutable log is a problem you inherit on day one.",
        });
        return frames;
    },
};

/* ---- 37. mTLS & Zero-Trust Identity ---- */

VIZ["mtls-zero-trust"] = {
    title: "mTLS + SPIFFE identity verification",
    legend: [["lg-act", "verifying / handshake"], ["lg-done", "verified"], ["lg-out", "rejected"]],
    options: [{ value: "allowed", label: "Authorized caller" }, { value: "denied", label: "Compromised pod" }],
    build(opt) {
        const denied = opt === "denied";
        const callerName = denied ? "analytics-pod" : "checkout-svc";
        const callerId = denied ? "spiffe://prod/analytics" : "spiffe://prod/checkout";
        const lanes = [
            { x: 110, label: callerName, sub: callerId },
            { x: 340, label: "payments-svc", sub: "spiffe://prod/payments" },
            { x: 570, label: "Mesh CA & AuthZ", sub: "SPIRE + allow-list" },
        ];
        const script = [
            { from: 2, to: 0, y: 108, text: "Issue short-lived SVID (1h)", note: `The mesh CA issues a cryptographic X.509 certificate encoding <code>${callerId}</code> in the SAN.` },
            { from: 0, to: 1, y: 146, text: "TLS ClientHello", note: `<code>${callerName}</code> initiates a TLS connection to <code>payments-svc</code>.` },
            { from: 1, to: 0, y: 184, text: "ServerCert + CertRequest", note: "<code>payments-svc</code> presents its own SVID and demands the caller's client certificate (the <em>mutual</em> part of mTLS)." },
            { from: 0, to: 1, y: 222, text: "ClientCert + Finished", note: "Both sides validate each other against the mesh root CA. Transport is encrypted and both identities are proven." },
            { from: 1, to: 2, y: 260, text: `AuthZ check: ${callerName}?`, note: "Authentication is not authorization. <code>payments-svc</code> checks the verified SPIFFE ID against its allow-list (checkout only)." },
            denied
                ? { from: 1, to: 0, y: 298, text: "403 RBAC Denied", state: "e-act", after: "e-act", lane: "n-out", note: "Policy denies <code>analytics-pod</code>. Even with a valid cluster cert on the private VPC, lateral movement is blocked." }
                : { from: 0, to: 1, y: 298, text: "POST /charge -> 200 OK", note: "Policy allows <code>checkout-svc</code>. The request succeeds over the mutually authenticated, encrypted channel." },
        ];
        return seqFrames(
            680,
            330,
            lanes,
            script,
            "Both workloads live inside the same cluster. In a zero-trust network, being on the internal VPC proves nothing.",
            denied
                ? "<b>Conclusion.</b> mTLS proves <em>who</em> is calling; RBAC decides <em>what</em> they may call. Together they stop a compromised pod from pivoting to sensitive services."
                : "<b>Conclusion.</b> Short-lived mTLS certificates bind encryption and workload identity together with zero static API keys, rotated automatically before expiry."
        );
    },
};

/* ---- 38. Durable Execution Replay ---- */

VIZ["durable-execution"] = {
    title: "Durable execution: crash and deterministic replay",
    legend: [["lg-act", "executing"], ["lg-done", "cached in history"], ["lg-cmp", "replaying"], ["lg-out", "worker crash"]],
    build() {
        const pane = (title, items) => ({ title, items, stack: true });
        const frames = [];
        frames.push({
            stage: panesHTML([
                pane("Workflow code (Worker A)", ["1. reserve_inventory()", "2. charge_card()", "3. create_shipment()"]),
                pane("Durable History Log", [{ text: "WorkflowStarted(ord-7)", cls: "is-done" }]),
            ]),
            note: "A durable workflow runs ordinary code, but every side effect (activity) is recorded in an append-only history log.",
        });
        frames.push({
            stage: panesHTML([
                pane("Workflow code (Worker A)", [{ text: "1. reserve_inventory()", cls: "is-act" }, "2. charge_card()", "3. create_shipment()"]),
                pane("Durable History Log", [{ text: "WorkflowStarted(ord-7)", cls: "is-done" }, { text: "ActivityDone(reserve, res-9)", cls: "is-done" }]),
            ]),
            note: "Step 1 runs and returns <code>res-9</code>. The engine persists the result to the history log before advancing.",
        });
        frames.push({
            stage: panesHTML([
                pane("Workflow code (Worker A)", [{ text: "1. reserve_inventory() -> res-9", cls: "is-done" }, { text: "2. charge_card()", cls: "is-act" }, "3. create_shipment()"]),
                pane("Durable History Log", [{ text: "WorkflowStarted(ord-7)", cls: "is-done" }, { text: "ActivityDone(reserve, res-9)", cls: "is-done" }, { text: "ActivityDone(charge, chg-4)", cls: "is-done" }]),
            ]),
            note: "Step 2 charges the card and persists <code>chg-4</code> in the durable log.",
        });
        frames.push({
            stage: panesHTML([
                pane("Workflow code (Worker A)", [{ text: "PROCESS KILLED (OOM)", cls: "is-out" }, "in-memory state lost"]),
                pane("Durable History Log", [{ text: "WorkflowStarted(ord-7)", cls: "is-done" }, { text: "ActivityDone(reserve, res-9)", cls: "is-done" }, { text: "ActivityDone(charge, chg-4)", cls: "is-done" }]),
            ]),
            note: "Worker A crashes before Step 3. In a naive process, the order would be stuck half-finished. Here, the history log survives.",
        });
        frames.push({
            stage: panesHTML([
                pane("Workflow code (Worker B)", [{ text: "1. reserve_inventory() [replayed]", cls: "is-cmp" }, { text: "2. charge_card() [replayed]", cls: "is-cmp" }, "3. create_shipment()"]),
                pane("Durable History Log", [{ text: "WorkflowStarted(ord-7)", cls: "is-done" }, { text: "ActivityDone(reserve, res-9)", cls: "is-done" }, { text: "ActivityDone(charge, chg-4)", cls: "is-done" }]),
            ]),
            note: "Worker B picks up the workflow and replays from line 1. Steps 1 and 2 are NOT re-executed; their recorded results are fed straight back from the log.",
        });
        frames.push({
            stage: panesHTML([
                pane("Workflow code (Worker B)", [{ text: "1. reserve_inventory() -> res-9", cls: "is-done" }, { text: "2. charge_card() -> chg-4", cls: "is-done" }, { text: "3. create_shipment() -> shp-2", cls: "is-act" }]),
                pane("Durable History Log", [{ text: "WorkflowStarted(ord-7)", cls: "is-done" }, { text: "ActivityDone(reserve, res-9)", cls: "is-done" }, { text: "ActivityDone(charge, chg-4)", cls: "is-done" }, { text: "ActivityDone(ship, shp-2)", cls: "is-done" }]),
            ]),
            note: "<b>Conclusion.</b> Step 3 runs live on Worker B and completes the order without double-charging the card. The catch: workflow code outside activities must be <b>deterministic</b> (no raw <code>random()</code> or <code>now()</code>) so replay matches the log.",
        });
        return frames;
    },
};

/* ---- Coupling: direct call, then a broker (topic 16) ---- */

VIZ["coupling-broker"] = {
    title: "What a broker removes, and what it keeps",
    legend: [["lg-act", "happening now"], ["lg-done", "works"], ["lg-out", "broken"], ["lg-cmp", "coupling that stays"]],
    build() {
        const axes = ["temporal", "spatial", "schema", "failure"];
        const frame = (checkout, middle, billing, on, note) => {
            const pane = (title, item) => ({ title, items: [item] });
            return {
                stage: panesHTML([
                    pane("checkout", checkout),
                    pane("channel", middle),
                    pane("billing", billing),
                    { title: "couplings", items: axes.map((a) => ({ text: a + ": " + (on[a] || "no"), cls: on[a] ? "is-cmp" : "" })) },
                ]),
                note,
            };
        };
        const all = { temporal: "yes", spatial: "yes", schema: "yes", failure: "yes" };
        const broker = { schema: "yes", failure: "later" };
        const http = "HTTP call to billing";
        const topic = "topic: orders";
        return [
            frame({ text: "order { id, total }" }, { text: http }, { text: "up", cls: "is-done" }, all,
                "Checkout calls Billing directly over HTTP. All four couplings are present, even while everything works."),
            frame({ text: "POST /charge", cls: "is-act" }, { text: http, cls: "is-act" }, { text: "up: 200 OK", cls: "is-done" }, all,
                "A good day: Checkout knows Billing's address (<b>spatial</b>), both are running (<b>temporal</b>) and both agree on <code>total</code> (<b>schema</b>)."),
            frame({ text: "POST /charge", cls: "is-act" }, { text: http, cls: "is-act" }, { text: "DOWN", cls: "is-out" }, all,
                "Billing goes down during a deploy. Checkout's request has nowhere to go."),
            frame({ text: "order FAILED", cls: "is-out" }, { text: "connection refused", cls: "is-out" }, { text: "DOWN", cls: "is-out" }, all,
                "The error climbs into Checkout and the order is lost. This is <b>failure</b> coupling, caused by <b>temporal</b> coupling."),
            frame({ text: "publish OrderPlaced", cls: "is-act" }, { text: topic + " (empty)", cls: "is-act" }, { text: "DOWN", cls: "is-out" }, broker,
                "Change the design: Checkout publishes <code>OrderPlaced</code> to a broker topic. It no longer needs Billing to be alive."),
            frame({ text: "order accepted", cls: "is-done" }, { text: "backlog: 3 events", cls: "is-act" }, { text: "DOWN", cls: "is-out" }, broker,
                "Checkout knows only the topic name, not Billing's address. The outage shows up later, as a <b>backlog</b>."),
            frame({ text: "order accepted", cls: "is-done" }, { text: "backlog: 0", cls: "is-done" }, { text: "up: consumed 3", cls: "is-done" }, broker,
                "Billing returns and reads the three waiting events. Nothing was lost, only delayed."),
            frame({ text: "renames total to amount", cls: "is-act" }, { text: topic + ": { id, amount }", cls: "is-act" }, { text: "cannot read total", cls: "is-out" }, broker,
                "Now Checkout renames a field. The broker carries the event happily, but Billing still expects <code>total</code>."),
            frame({ text: "OrderPlaced { id, total }", cls: "is-done" }, { text: topic, cls: "is-done" }, { text: "reads total", cls: "is-done" }, broker,
                "<b>Conclusion.</b> A broker removes temporal and spatial coupling and softens failure into a backlog. <b>Schema</b> and meaning stay coupled, so evolve events with care."),
        ];
    },
};

/* ---- Head-of-line blocking: one lost packet (topic 17) ---- */

VIZ["hol-packet-loss"] = {
    title: "One lost packet on HTTP/2 and on HTTP/3",
    legend: [["lg-act", "arriving now"], ["lg-done", "given to the app"], ["lg-out", "lost"], ["lg-cmp", "held back"]],
    build() {
        const item = (text, cls) => ({ text, cls });
        const frame = (title, wire, buffer, app, note) => ({
            stage: panesHTML([
                { title, items: wire, empty: "nothing in flight" },
                { title: "receiver holds", items: buffer, empty: "nothing" },
                { title: "app received", items: app, empty: "nothing yet" },
            ]),
            note,
        });
        const h2 = "HTTP/2 wire (one TCP)";
        const h3 = "HTTP/3 wire (QUIC)";
        const a1 = item("A1", "is-done");
        const c1 = item("C1", "is-done");
        const a2 = item("A2", "is-done");
        const lost = item("B1 lost", "is-out");
        return [
            frame(h2, ["A1", "B1", "C1", "A2"], [], [],
                "Three streams, A, B and C, share one connection. Four packets are sent: <code>A1 B1 C1 A2</code>."),
            frame(h2, ["B1", "C1", "A2"], [], [item("A1", "is-act")],
                "<code>A1</code> arrives in order, so TCP hands it to the application at once."),
            frame(h2, [lost, item("C1"), item("A2")], [], [a1],
                "The packet with <code>B1</code> is lost on the way."),
            frame(h2, [lost, item("A2")], [item("C1", "is-cmp")], [a1],
                "<code>C1</code> arrives, but TCP promises bytes <b>in order</b>. It must hold <code>C1</code> until the gap is filled."),
            frame(h2, [lost], [item("C1", "is-cmp"), item("A2", "is-cmp")], [a1],
                "<code>A2</code> is held too. Streams A and C lost nothing, yet both are stalled."),
            frame(h2, [], [], [a1, item("B1", "is-act"), c1, a2],
                "TCP resends <code>B1</code>. Only now are <code>B1 C1 A2</code> released, all together."),
            frame(h3, [lost, item("C1"), item("A2")], [], [a1],
                "Same loss with HTTP/3. QUIC runs over UDP and keeps a separate order for <b>each stream</b>."),
            frame(h3, [lost, item("A2")], [], [a1, item("C1", "is-act")],
                "<code>C1</code> belongs to stream C, which has no gap, so the application gets it at once."),
            frame(h3, [lost], [], [a1, c1, item("A2", "is-act")],
                "<code>A2</code> is delivered too. Only stream B is waiting."),
            frame(h3, [], [], [a1, c1, a2, item("B1", "is-act")],
                "<b>Conclusion.</b> <code>B1</code> is resent and stream B finishes. HTTP/2 lets one loss stall <b>every</b> stream; HTTP/3 stalls only the stream that lost the packet."),
        ];
    },
};

/* ---- Date-pinned version gates (topic 20) ---- */

VIZ["version-gates"] = {
    title: "One handler, gates for older clients",
    legend: [["lg-act", "in flight"], ["lg-done", "settled"], ["lg-idle", "idle"]],
    build() {
        const lanes = [
            { x: 130, label: "Client", sub: "sends API-Version" },
            { x: 430, label: "Edge adapter", sub: "gate 2026-03-01" },
            { x: 730, label: "Handler", sub: "latest model only" },
        ];
        const script = [
            { from: 0, to: 1, y: 110, text: "GET /orders/7 (2025-01-10)", note: "An old client is pinned to <code>2025-01-10</code>, the day it integrated. It sends that date with the request." },
            { from: 1, to: 2, y: 146, text: "getOrder(7)", note: "The pin is <b>older</b> than the gate <code>2026-03-01</code>, so the adapter notes that this gate must run. The handler is not told about versions." },
            { from: 2, to: 1, y: 182, text: "total: {amount, ccy}", note: "The handler answers in the latest shape: <code>total</code> is an object, <code>{ amount: 1250, ccy }</code>." },
            { from: 1, to: 0, y: 218, text: "total: 1250", note: "The gate turns the object back into the number <code>1250</code>. The old client keeps working without any change." },
            { from: 0, to: 1, y: 254, text: "GET /orders/7 (2026-05-01)", note: "A new client is pinned to <code>2026-05-01</code>, which is <b>after</b> the gate date." },
            { from: 1, to: 2, y: 290, text: "getOrder(7)", note: "No gate applies. The very same handler runs." },
            { from: 2, to: 1, y: 326, text: "total: {amount, ccy}", note: "It returns the same latest model as before." },
            { from: 1, to: 0, y: 362, text: "total: {amount, ccy}", note: "The response passes through untouched, and the new client gets the object." },
        ];
        return seqFrames(
            860, 390, lanes, script,
            "A breaking change shipped on <code>2026-03-01</code>: <code>total</code> went from a number to an object. Old clients must not notice.",
            "<b>Conclusion.</b> Each breaking change adds one small <b>gate</b> at the edge. There is one handler and one internal model, not one copy of the code per version."
        );
    },
};

/* ---- ETag and If-Match (topic 21) ---- */

VIZ["etag-if-match"] = {
    title: "If-Match stops a lost update",
    legend: [["lg-act", "in flight"], ["lg-done", "settled"], ["lg-idle", "idle"]],
    build() {
        const lanes = [
            { x: 130, label: "Ana", sub: "editing order 7" },
            { x: 430, label: "Orders API", sub: "holds the version" },
            { x: 730, label: "Ben", sub: "editing order 7" },
        ];
        const script = [
            { from: 0, to: 1, y: 108, text: "GET /orders/7", note: "Ana opens order 7." },
            { from: 1, to: 0, y: 142, text: "200, ETag v7", note: "She receives the order and its version tag, <code>ETag: \"v7\"</code>." },
            { from: 2, to: 1, y: 176, text: "GET /orders/7", note: "Ben opens the same order before Ana saves." },
            { from: 1, to: 2, y: 210, text: "200, ETag v7", note: "Ben also holds <code>\"v7\"</code>. Both now plan a change based on the same copy." },
            { from: 0, to: 1, y: 244, text: "PUT If-Match v7", note: "Ana saves with <code>If-Match: \"v7\"</code>, meaning: write only if the order is still v7." },
            { from: 1, to: 0, y: 278, text: "200, ETag v8", note: "It is still v7, so the write happens and the version moves to <code>\"v8\"</code>." },
            { from: 2, to: 1, y: 312, text: "PUT If-Match v7", note: "Ben saves with the old tag. Without <code>If-Match</code> this write would silently erase Ana's change." },
            { from: 1, to: 2, y: 346, text: "412 Precondition Failed", note: "v7 is not v8, so the server refuses. Ben must reload, see Ana's change and try again." },
        ];
        return seqFrames(
            860, 372, lanes, script,
            "Two people edit order 7 at the same time. No lock is taken. Watch the version tag.",
            "<b>Conclusion.</b> <code>If-Match</code> turns a write into <b>compare-and-swap</b>: the first writer wins, the second gets <code>412</code> and nothing is lost."
        );
    },
};

/* ---- Power of two choices (topic 22) ---- */

VIZ["p2c-ewma"] = {
    title: "Pick two at random, take the lighter one",
    legend: [["lg-cmp", "the two picked"], ["lg-done", "winner"], ["lg-out", "overloaded"]],
    build() {
        const frame = (pods, marks, note) => ({
            stage: dataGridHTML(
                [["pod", "in flight", "EWMA ms", "load"], ...pods.map(([n, f, ms]) => [n, f, ms, f * ms])],
                marks
            ),
            note,
        });
        const row = (r, cls) => Object.fromEntries([0, 1, 2, 3].map((c) => [r + "," + c, cls]));
        const start = [["A", 4, 10], ["B", 1, 80], ["C", 3, 12], ["D", 2, 15]];
        const c4 = [["A", 4, 10], ["B", 1, 80], ["C", 4, 12], ["D", 2, 15]];
        const d3 = [["A", 4, 10], ["B", 1, 80], ["C", 4, 12], ["D", 3, 15]];
        const a5 = [["A", 5, 10], ["B", 1, 80], ["C", 4, 12], ["D", 3, 15]];
        return [
            frame(start, {}, "Four pods. <code>load = in flight x EWMA latency</code>. Pod B has few requests but it is slow."),
            frame([["A", 4, 10], ["B", 4, 80], ["C", 3, 12], ["D", 2, 15]], row(2, "is-out"),
                "Naive <b>least connections</b>: three callers all see B with only 1 request, and all send to it. Its load jumps to <code>320</code>. That is a herd."),
            frame(start, { ...row(2, "is-cmp"), ...row(3, "is-cmp") },
                "Start again with <b>P2C</b>. Caller 1 picks two pods at random: B (<code>80</code>) and C (<code>36</code>)."),
            frame(c4, { ...row(2, "is-cmp"), ...row(3, "is-done") },
                "C is lighter, so C gets the request: 4 in flight, load <code>48</code>."),
            frame(c4, { ...row(1, "is-cmp"), ...row(4, "is-cmp") },
                "Caller 2 draws a different pair: A (<code>40</code>) and D (<code>30</code>)."),
            frame(d3, { ...row(1, "is-cmp"), ...row(4, "is-done") },
                "D wins: 3 in flight, load <code>45</code>."),
            frame(d3, { ...row(1, "is-cmp"), ...row(3, "is-cmp") },
                "Caller 3 draws A (<code>40</code>) and C (<code>48</code>)."),
            frame(a5, { ...row(1, "is-done"), ...row(3, "is-cmp") },
                "A wins: load <code>50</code>. Three callers went to three different pods, with no coordinator."),
            frame(a5, row(2, "is-out"),
                "<b>Conclusion.</b> P2C looks at only two pods per request, spreads callers out, and EWMA latency keeps traffic away from the slow pod B."),
        ];
    },
};

/* ---- Hedged request (topic 25) ---- */

VIZ["hedged-read"] = {
    title: "A hedged read beats a slow replica",
    legend: [["lg-act", "in flight"], ["lg-done", "settled"], ["lg-idle", "idle"]],
    build() {
        const lanes = [
            { x: 430, label: "Client", sub: "hedge after p95 = 40 ms" },
            { x: 130, label: "Replica A", sub: "" },
            { x: 730, label: "Replica B", sub: "" },
        ];
        const script = [
            { from: 0, to: 1, y: 110, text: "0 ms: GET item", note: "The client sends a read to replica A only." },
            { from: 0, to: 2, y: 150, text: "40 ms: same GET", note: "At <code>40 ms</code> (the p95) there is still no answer: A is in a slow moment. The client sends a <b>second copy</b> to replica B." },
            { from: 2, to: 0, y: 190, text: "55 ms: answer", note: "B needs only <code>15 ms</code>. The client has its answer at <code>55 ms</code>." },
            { from: 0, to: 1, y: 230, text: "55 ms: cancel", note: "The first answer wins, so the client cancels the call to A." },
            { from: 1, to: 0, y: 270, text: "stopped", note: "A stops working on a result nobody needs. Waiting for A would have taken <code>180 ms</code>." },
            { from: 0, to: 1, y: 310, text: "next GET", note: "The next read goes to A again. This time A is healthy." },
            { from: 1, to: 0, y: 350, text: "10 ms: answer", note: "The answer arrives long before <code>40 ms</code>, so <b>no copy is sent</b>. Most requests look like this." },
        ];
        return seqFrames(
            860, 376, lanes, script,
            "Two replicas hold the same data. A read is safe to send twice.",
            "<b>Conclusion.</b> Hedge only after the <b>p95</b>: about 5% extra load cuts the slow tail. Use it for idempotent reads, with a budget, so it cannot feed an overload."
        );
    },
};

/* ---- Metastable failure and the retry budget (topic 26) ---- */

VIZ["retry-metastable"] = {
    title: "A short pause, a long outage",
    legend: [["lg-done", "healthy"], ["lg-out", "overloaded"], ["lg-act", "changing"]],
    build() {
        const frame = (offered, state, service, good, line, note) => {
            const x0 = 70;
            const px = 1.5;
            let s = capHTML(x0, 28, `offered load: ${offered} requests/s`, "start");
            s += `<rect x="${x0}" y="40" width="${Math.max(offered * px, 4)}" height="34" rx="6" class="${state}" stroke-width="2"/>`;
            s += edgeHTML(x0 + 120 * px, 34, x0 + 120 * px, 86, "e-act");
            s += capHTML(x0 + 120 * px, 102, "capacity 120/s");
            s += boxHTML(x0, 122, 280, 46, service, state);
            s += boxHTML(x0 + 320, 122, 280, 46, `useful answers: ${good}`, state);
            s += capHTML(x0, 196, line, "start");
            return { stage: svgHTML(740, 210, s), note };
        };
        return [
            frame(100, "n-done", "service healthy", "100/s", "100 new calls/s, almost no retries",
                "Normal traffic is <code>100</code> requests/s. The service can do <code>120</code>/s, so there is a little room."),
            frame(100, "n-act", "GC pause: 10 s", "0/s", "every call in the pause times out",
                "The <b>trigger</b>: a 10-second GC pause. Nothing is answered and callers time out."),
            frame(400, "n-out", "still paused", "0/s", "1 call + 3 retries = 4 attempts per call",
                "Each call is retried <code>3</code> times. Offered load climbs toward <code>400</code>/s. The retries pile up in a FIFO queue."),
            frame(400, "n-out", "pause is over", "about 0/s", "the queue is full of requests whose callers gave up",
                "The pause ends and capacity is <code>120</code>/s again. But the server works on old requests first, so answers arrive <b>after</b> the caller's timeout."),
            frame(400, "n-out", "stuck: metastable", "about 0/s", "timeouts make retries, retries make timeouts",
                "The trigger is gone, yet the outage stays. Retries cause the overload and the overload causes the retries."),
            frame(110, "n-act", "same pause, retry budget", "0/s", "retries capped at 10% of 100 = 10/s",
                "Run it again with a <b>retry budget</b>. During the pause, clients may add only <code>10</code> retries/s. Offered load is at most <code>110</code>/s."),
            frame(110, "n-act", "pause over, draining", "rising", "expired requests are dropped, not served",
                "The pause ends. <code>110</code> is below <code>120</code>, and the server drops requests that already timed out, so the queue can empty."),
            frame(100, "n-done", "recovered", "100/s", "back to normal with no restart",
                "Fresh requests are answered in time, so there is nothing left to retry. Load is back to <code>100</code>/s."),
            frame(100, "n-done", "recovered", "100/s", "at most 1.1x with a budget, up to 4x without",
                "<b>Conclusion.</b> A short trigger can cause a lasting outage if retries are unlimited. A retry budget limits the extra load so the service can recover."),
        ];
    },
};

/* ---- Three-phase idempotency with a lease (topic 27) ---- */

VIZ["idempotency-takeover"] = {
    title: "Claim, execute, finalize (and a crash)",
    legend: [["lg-act", "this step"], ["lg-done", "completed"], ["lg-out", "crash or rejected"]],
    build() {
        const frame = (t, row, handler, provider, reply, marks, note) => ({
            stage: dataGridHTML(
                [
                    ["time", "row k1", "lease until", "handler", "provider", "reply"],
                    [t, row[0], row[1], handler, provider, reply],
                ],
                marks
            ),
            note,
        });
        const none = ["no row", "-"];
        const busy = ["IN_PROGRESS", "30 s"];
        const taken = ["IN_PROGRESS", "61 s"];
        const done = ["COMPLETED ch_99", "-"];
        return [
            frame("0 s", none, "idle", "no charge", "-", {},
                "A request arrives with key <code>k1</code>. There is no row for it yet."),
            frame("0 s", busy, "H1 claimed", "no charge", "-", { "1,1": "is-act", "1,2": "is-act" },
                "<b>Claim (TX 1).</b> Handler H1 inserts <code>k1</code> as <code>IN_PROGRESS</code> with a lease until <code>30 s</code>, then commits."),
            frame("1 s", busy, "H1 calling", "working on k1", "-", { "1,3": "is-act", "1,4": "is-act" },
                "<b>Execute.</b> H1 calls the payment provider and passes <code>k1</code> on. No database transaction is open."),
            frame("5 s", busy, "H1 calling", "working on k1", "409 retry later", { "1,5": "is-out" },
                "A duplicate arrives. The row is <code>IN_PROGRESS</code> and the lease still runs, so it gets <code>409</code>."),
            frame("6 s", busy, "H1 crashed", "charged ch_99", "-", { "1,3": "is-out", "1,4": "is-done" },
                "The provider charges <code>ch_99</code>, then H1 crashes before it can save the result. The row stays <code>IN_PROGRESS</code>."),
            frame("31 s", taken, "H2 took over", "charged ch_99", "-", { "1,1": "is-act", "1,2": "is-act", "1,3": "is-act" },
                "A retry comes after the lease ended. One atomic statement lets H2 take over, with a new lease until <code>61 s</code>."),
            frame("32 s", taken, "H2 calling", "returns ch_99", "-", { "1,4": "is-act" },
                "H2 calls the provider with the same <code>k1</code>. The provider recognises it and returns <code>ch_99</code>. No second charge."),
            frame("33 s", done, "H2 finalized", "one charge", "200 ch_99", { "1,1": "is-done", "1,5": "is-done" },
                "<b>Finalize (TX 2).</b> H2 saves <code>COMPLETED</code> and the response."),
            frame("40 s", done, "H3: read only", "not called", "replay ch_99", { "1,5": "is-done", "1,4": "is-cmp" },
                "Another retry finds <code>COMPLETED</code> and gets the stored response. The provider is not called."),
            frame("41 s", done, "H4: hash differs", "not called", "422", { "1,5": "is-out" },
                "<b>Conclusion.</b> The lease lets a later retry finish crashed work, and the shared key stops a second charge. The same key with a different body gets <code>422</code>."),
        ];
    },
};

/* ---- Sliding window breaker (topic 28) ---- */

VIZ["breaker-window"] = {
    title: "A sliding window of the last 8 calls",
    legend: [["lg-done", "ok"], ["lg-out", "failed"], ["lg-act", "probe"]],
    build() {
        const frame = (slots, state, stats, note) => {
            const marks = {};
            slots.split("").forEach((v, i) => {
                if (v === "F") marks[`1,${i}`] = "is-out";
                if (v === "o") marks[`1,${i}`] = "is-done";
                if (v === "p") marks[`1,${i}`] = "is-act";
            });
            const text = { F: "fail", o: "ok", p: "probe", "-": "" };
            return {
                stage:
                    dataGridHTML([[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `slot ${n}`), slots.split("").map((v) => text[v])], marks) +
                    panesHTML([{ title: "breaker", items: [{ text: state, cls: state === "CLOSED" ? "is-done" : state === "OPEN" ? "is-out" : "is-act" }] }, { title: "window", items: [stats] }]),
                note,
            };
        };
        return [
            frame("--------", "CLOSED", "0 calls",
                "The breaker keeps the last <code>8</code> results. It may open only after <code>5</code> calls and at <code>50%</code> failures."),
            frame("FF------", "CLOSED", "2 of 2 failed = 100%",
                "Calls 1 and 2 fail. That is <code>100%</code>, but only <code>2</code> calls, below the minimum. It stays closed."),
            frame("FFooo---", "CLOSED", "2 of 5 failed = 40%",
                "Calls 3 to 5 succeed. Now there are enough calls, and <code>40%</code> is under the limit."),
            frame("FFoooooo", "CLOSED", "2 of 8 failed = 25%",
                "Calls 6 to 8 succeed. The window is full."),
            frame("Fooooooo", "CLOSED", "1 of 8 failed = 13%",
                "Call 9 fails and replaces slot 1. Call 10 succeeds and replaces slot 2. <b>Old results leave the window.</b>"),
            frame("FoFFoooo", "CLOSED", "3 of 8 failed = 38%",
                "Calls 11 and 12 fail and replace slots 3 and 4. Still under <code>50%</code>."),
            frame("FoFFFooo", "OPEN", "4 of 8 failed = 50%",
                "Call 13 fails. The rate reaches <code>50%</code>, so the breaker <b>opens</b> and rejects calls at once."),
            frame("ppp-----", "HALF-OPEN", "3 probes allowed",
                "After the cool-down it lets only <code>3</code> probe calls through. All other calls are still rejected."),
            frame("ooo-----", "CLOSED", "new window, 0 failed",
                "All probes succeed, so the breaker closes. In this example the window starts fresh from these calls."),
            frame("ooo-----", "CLOSED", "rate + minimum volume",
                "<b>Conclusion.</b> Trip on the failure <b>rate</b> over recent calls, and only after a minimum number of calls. Probe with a few calls before closing."),
        ];
    },
};

/* ---- In-sync replicas and acks (topic 29) ---- */

VIZ["isr-acks"] = {
    title: "When is a record safe?",
    legend: [["lg-act", "new record"], ["lg-done", "acknowledged"], ["lg-out", "down or lost"]],
    build() {
        const frame = (b1, b2, b3, producer, marks, note) => ({
            stage:
                dataGridHTML([["broker", "role", "log"], ["B1", ...b1], ["B2", ...b2], ["B3", ...b3]], marks) +
                panesHTML([{ title: "producer", items: [producer] }]),
            note,
        });
        const L = (log) => ["leader", log];
        const F = (log) => ["follower", log];
        const down = (log) => ["down", log];
        return [
            frame(L("a"), F("a"), F("a"), "acks=all, min.insync.replicas=2", {},
                "Three copies of one partition. All three are in sync and hold record <code>a</code>."),
            frame(L("a b"), F("a"), F("a"), "sent b, waiting", { "1,2": "is-act" },
                "The leader B1 writes <code>b</code>. With <code>acks=all</code> the producer does not get an answer yet."),
            frame(L("a b"), F("a b"), F("a b"), "b acknowledged", { "1,2": "is-done", "2,2": "is-done", "3,2": "is-done" },
                "B2 and B3 copy <code>b</code>. All in-sync replicas have it, so the producer gets the ack."),
            frame(L("a b c"), F("a b c"), down("a b"), "c acknowledged", { "1,2": "is-done", "2,2": "is-done", "3,1": "is-out" },
                "B3 dies. Two replicas are still in sync, which meets the minimum of <code>2</code>, so writes continue."),
            frame(L("a b c"), down("a b c"), down("a b"), "d: NOT_ENOUGH_REPLICAS", { "2,1": "is-out", "3,1": "is-out" },
                "B2 dies too. Only one copy is left, below the minimum, so <code>d</code> is <b>refused</b>. Nothing acknowledged is lost."),
            frame(L("a b c d"), F("a b c d"), down("a b"), "d retried, acknowledged", { "1,2": "is-done", "2,2": "is-done", "3,1": "is-out" },
                "B2 returns and catches up. The producer retries <code>d</code> and it is stored on two brokers."),
            frame(L("a b"), F("a"), F("a"), "acks=1: b already acknowledged", { "1,2": "is-act" },
                "Now compare <code>acks=1</code> from the start. The leader writes <code>b</code> and answers <b>at once</b>, before any follower copies it."),
            frame(down("a b"), L("a"), F("a"), "was told b is ok", { "1,1": "is-out", "1,2": "is-out", "2,1": "is-act" },
                "B1 dies before the copy. B2 becomes leader and has no <code>b</code>. The record is lost although the producer got an ok."),
            frame(down("a b"), L("a"), F("a"), "use acks=all and min.insync.replicas=2", { "1,2": "is-out" },
                "<b>Conclusion.</b> A record is safe when at least two copies exist before the ack. Then one broker can die with no loss and no stop."),
        ];
    },
};

/* ---- Kafka transaction: read, process, write (topic 30) ---- */

VIZ["kafka-transaction"] = {
    title: "Output and offset commit together",
    legend: [["lg-act", "in the open transaction"], ["lg-done", "committed"], ["lg-out", "aborted or crashed"]],
    build() {
        const frame = (worker, output, offset, seen, note) => ({
            stage: panesHTML([
                { title: "processor", items: [worker] },
                { title: "output log", items: output, empty: "empty" },
                { title: "committed input offset", items: [offset] },
                { title: "read_committed reader", items: seen, empty: "sees nothing" },
            ]),
            note,
        });
        const pending = { text: "0: result 10 (open)", cls: "is-act" };
        const aborted = [{ text: "0: result 10 (aborted)", cls: "is-out" }, { text: "1: ABORT marker", cls: "is-out" }];
        const at10 = { text: "10", cls: "" };
        return [
            frame("ready", [], at10, [],
                "The processor reads an input topic, and writes results to an output topic. The next input record is offset <code>10</code>."),
            frame({ text: "read 10, begin txn", cls: "is-act" }, [], at10, [],
                "It reads record <code>10</code> and begins a transaction."),
            frame({ text: "wrote result", cls: "is-act" }, [pending], at10, [],
                "It writes the result. It is in the log, but a <code>read_committed</code> reader does not see it yet."),
            frame({ text: "added offset 11", cls: "is-act" }, [pending], { text: "10 (11 pending)", cls: "is-act" }, [],
                "It adds the new input offset <code>11</code> to the <b>same</b> transaction."),
            frame({ text: "crashed", cls: "is-out" }, [pending], { text: "10 (11 pending)", cls: "is-act" }, [],
                "The processor crashes before the commit."),
            frame("restarted", aborted, at10, [],
                "The new instance uses the same <code>transactional.id</code>. Kafka aborts the old transaction. The offset is still <code>10</code>."),
            frame({ text: "read 10 again", cls: "is-act" }, [...aborted, { text: "2: result 10 (open)", cls: "is-act" }], { text: "10 (11 pending)", cls: "is-act" }, [],
                "It reads record <code>10</code> again, writes the result again and adds offset <code>11</code>."),
            frame({ text: "commit", cls: "is-done" }, [...aborted, { text: "2: result 10", cls: "is-done" }, { text: "3: COMMIT marker", cls: "is-done" }], { text: "11", cls: "is-done" }, [{ text: "result 10, once", cls: "is-done" }],
                "The commit makes the result visible and moves the offset to <code>11</code> in one step."),
            frame("ready for 11", [...aborted, { text: "2: result 10", cls: "is-done" }, { text: "3: COMMIT marker", cls: "is-done" }], { text: "11", cls: "is-done" }, [{ text: "result 10, once", cls: "is-done" }],
                "<b>Conclusion.</b> The reader sees the result exactly once. This works from Kafka to Kafka only. A database write or an email still needs its own duplicate check."),
        ];
    },
};

/* ---- End-to-end backpressure (topic 31) ---- */

VIZ["backpressure-chain"] = {
    title: "Pressure travels back to the source",
    legend: [["lg-done", "flowing"], ["lg-cmp", "full or waiting"], ["lg-out", "rejected"], ["lg-act", "changing"]],
    build() {
        const frame = (d, note) => {
            let s = boxHTML(10, 40, 140, 56, "clients", d.c[0], d.c[1]);
            s += boxHTML(210, 40, 140, 56, "API", d.a[0], d.a[1]);
            s += boxHTML(410, 40, 140, 56, `queue ${d.q}/4`, d.qs, "max 4 items");
            s += boxHTML(610, 40, 140, 56, "worker + DB", d.w[0], d.w[1]);
            s += arrowHTML(154, 68, 206, 68, d.e1);
            s += arrowHTML(354, 68, 406, 68, d.e2);
            s += arrowHTML(554, 68, 606, 68, d.e3);
            s += capHTML(380, 148, d.line);
            return { stage: svgHTML(760, 164, s), note };
        };
        const base = { c: ["n-done", "sending"], a: ["n-done", "accepting"], q: 0, qs: "n-done", w: ["n-done", "2 free slots"], e1: "e-done", e2: "e-done", e3: "e-done", line: "worker asks: request(2)" };
        const slow = { ...base, w: ["n-cmp", "2 of 2 busy"], e3: "e-idle", line: "no new credits: request(0)" };
        const full = { ...slow, q: 4, qs: "n-cmp", a: ["n-cmp", "cannot enqueue"], e2: "e-idle" };
        return [
            frame(base, "The worker <b>asks</b> for work: <code>request(2)</code> means it has two free slots."),
            frame({ ...base, w: ["n-act", "DB slows down"] }, "The database gets slow. Each write now takes much longer."),
            frame(slow, "Both slots are busy, so the worker asks for nothing more. The queue may not push items to it."),
            frame({ ...slow, q: 2, qs: "n-act" }, "New work waits in the queue: <code>2</code> of <code>4</code>. A short burst is absorbed."),
            frame(full, "The queue is full. The API cannot add more, so the pressure has moved one hop back."),
            frame({ ...full, c: ["n-out", "gets 503"], a: ["n-out", "rejecting"], e1: "e-act", line: "503 + Retry-After" },
                "A public HTTP caller cannot be held forever. At the edge the API turns pressure into <code>503</code> with <code>Retry-After</code>."),
            frame({ ...full, c: ["n-cmp", "waiting"], a: ["n-cmp", "cannot enqueue"], e1: "e-idle", line: "memory stays bounded at 4 queued + 2 in work" },
                "Clients wait before they retry. Memory does not grow: <code>4</code> items queued and <code>2</code> in work."),
            frame({ ...slow, q: 3, qs: "n-act", w: ["n-act", "1 write done"], e3: "e-act", line: "worker asks: request(1)" },
                "One write finishes. The worker asks for <code>1</code> item and the queue drops to <code>3</code>, so there is room again."),
            frame({ ...base, q: 1, line: "DB healthy again, API accepts" }, "The database recovers, the queue drains and the API accepts requests again."),
            frame(base, "<b>Conclusion.</b> Each stage takes only what it asked for, and every buffer has a limit. The slowness reaches the source, where you slow down or reject."),
        ];
    },
};

/* ---- Outbox relay: keeping the order per entity ---- */

VIZ["outbox-relay-order"] = {
    title: "Two relay workers can publish one order's events backwards",
    legend: [["lg-act", "current step"], ["lg-done", "correct"], ["lg-out", "wrong order"], ["lg-cmp", "claimed"]],
    build() {
        const paid = "#50 order 7 paid v1";
        const shipped = "#150 order 7 shipped v2";
        const it = (text, cls) => ({ text, cls });
        const draw = (rows, w0, w1, topic, consumer) =>
            panesHTML([
                { title: "outbox table", items: rows, empty: "all published" },
                { title: "worker 0", items: w0, empty: "idle" },
                { title: "worker 1", items: w1, empty: "idle" },
                { title: "topic (arrival order)", items: topic, stack: false },
                { title: "consumer: order 7", items: consumer, empty: "no status yet" },
            ]);
        const f = (note, ...args) => ({ stage: draw(...args), note });
        return [
            f("Order <code>7</code> has two unpublished rows: <code>#50 paid</code> and <code>#150 shipped</code>. Two relay workers claim rows with <code>FOR UPDATE SKIP LOCKED</code>.",
                [paid, shipped], [], [], [], []),
            f("<b>Worker 0</b> claims rows 1\u2013100 and locks them. Row <code>#50</code> is in this batch.",
                [it(paid, "is-cmp"), shipped], [it("rows 1-100", "is-cmp")], [], [], []),
            f("<b>Worker 1</b> skips the locked rows and claims rows 101\u2013200, including <code>#150</code>. No lock contention, but the two events of order 7 are now with different workers.",
                [it(paid, "is-cmp"), it(shipped, "is-cmp")], [it("rows 1-100", "is-cmp")], [it("rows 101-200", "is-cmp")], [], []),
            f("Worker 1 happens to be faster. It publishes <code>shipped</code> first, and the consumer sets order 7 to <code>shipped</code>.",
                [it(paid, "is-cmp")], [it("rows 1-100", "is-cmp")], [it("#150 sent", "is-act")], [it("shipped v2", "is-act")], [it("shipped v2", "is-act")]),
            f("Worker 0 now publishes <code>paid</code>. A consumer that applies whatever arrives moves order 7 <b>back</b> to <code>paid</code>. That is wrong.",
                [], [it("#50 sent", "is-act")], [], [it("shipped v2"), it("paid v1", "is-out")], [it("paid v1", "is-out")]),
            f("<b>Safety net: a version in each event.</b> The consumer holds <code>v2</code>, so it ignores the older <code>v1</code> and stays on <code>shipped</code>.",
                [], [], [], [it("shipped v2"), it("paid v1", "is-ghost")], [it("shipped v2", "is-done"), it("v1 ignored: 1 < 2", "is-ghost")]),
            f("<b>Fix at the source: split by key.</b> Worker <code>i</code> takes only rows with <code>hash(order_id) % 2 = i</code>. Say <code>hash(7) % 2 = 1</code>: both rows belong to worker 1.",
                [it(paid, "is-cmp"), it(shipped, "is-cmp")], [it("other orders")], [it("#50 then #150", "is-act")], [], []),
            f("Worker 1 works through its rows by id: <code>paid</code> goes out first, and the consumer applies it.",
                [it(shipped, "is-cmp")], [it("other orders")], [it("#50 sent", "is-act")], [it("paid v1", "is-act")], [it("paid v1", "is-act")]),
            f("Then <code>shipped</code> follows. Arrival order and business order now agree for order 7.",
                [], [it("other orders")], [it("#150 sent", "is-act")], [it("paid v1", "is-done"), it("shipped v2", "is-done")], [it("shipped v2", "is-done")]),
            f("<b>Conclusion.</b> A relay does not keep order by itself. Use one active relay, split by key, or CDC, and <b>always</b> put a version in the event: ids can be handed out in a different order than transactions commit.",
                [], [it("other orders")], [it("order 7 only", "is-done")], [it("paid v1", "is-done"), it("shipped v2", "is-done")], [it("shipped v2", "is-done")]),
        ];
    },
};

/* ---- SSE: the replay-to-live race ---- */

VIZ["sse-replay-race"] = {
    title: "Replay first loses an event; subscribe first does not",
    legend: [["lg-act", "current step"], ["lg-done", "delivered"], ["lg-out", "lost"], ["lg-cmp", "held"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const ids = (list, cls) => list.map((n) => it("event " + n, cls));
        const f = (note, sub, log, buffer, client) => ({
            stage: panesHTML([
                { title: "server", items: [sub] },
                { title: "backlog", items: ids(log) },
                { title: "live buffer", items: buffer, empty: "empty" },
                { title: "client (last id 40)", items: client, empty: "nothing yet" },
            ]),
            note,
        });
        const off = it("not subscribed");
        const on = it("subscribed", "is-cmp");
        return [
            f("A client reconnects with <code>Last-Event-ID: 40</code>. The backlog holds <code>41</code> and <code>42</code>. The server must send them and then continue live.", off, [41, 42], [], []),
            f("<b>Wrong order: replay first.</b> The server reads the backlog after 40. The query result <code>[41, 42]</code> is on its way.", it("reading backlog", "is-act"), [41, 42], [], []),
            f("Event <code>43</code> is published right now. It is stored in the backlog, but the query has already run and nobody is listening to the live channel.", it("not subscribed", "is-out"), [41, 42, 43], [], []),
            f("The server sends <code>41, 42</code> and only then subscribes. Too late for <code>43</code>.", on, [41, 42, 43], [], ids([41, 42], "is-done")),
            f("Event <code>44</code> arrives live. The client has <code>41, 42, 44</code>: <b>43 is gone</b>, and no error is raised anywhere.", on, [41, 42, 43, 44], [], [...ids([41, 42], "is-done"), it("43 missing", "is-out"), ...ids([44], "is-done")]),
            f("<b>Right order: start again and subscribe first.</b> From this moment every new event lands in a live buffer.", it("subscribed first", "is-act"), [41, 42], [], []),
            f("The server reads the backlog, and <code>43</code> is published during the read. This time the live buffer catches it.", it("reading backlog", "is-act"), [41, 42, 43], ids([43], "is-cmp"), []),
            f("The backlog rows <code>41, 42</code> are sent. The last sent id is now <code>42</code>.", on, [41, 42, 43], ids([43], "is-cmp"), ids([41, 42], "is-done")),
            f("Flush the buffer: <code>43 &gt; 42</code>, so send it. Had the query returned 43 too, the rule <code>id &lt;= last sent</code> would skip the duplicate.", on, [41, 42, 43], [], [...ids([41, 42], "is-done"), ...ids([43], "is-act")]),
            f("<b>Conclusion.</b> <b>Subscribe, then replay, then flush with dedupe by id.</b> Event <code>44</code> follows live and the client has <code>41, 42, 43, 44</code> with no gap and no repeat.", on, [41, 42, 43, 44], [], ids([41, 42, 43, 44], "is-done")),
        ];
    },
};

/* ---- Webhooks: the noisy neighbour ---- */

VIZ["webhook-noisy-neighbour"] = {
    title: "One hanging endpoint, shared workers, then isolated queues",
    legend: [["lg-act", "current step"], ["lg-done", "delivered"], ["lg-out", "stuck or failing"], ["lg-cmp", "waiting"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const busy = it("A: hanging", "is-out");
        const shared = (note, queue, workers, b) => ({
            stage: panesHTML([
                { title: "one shared queue", items: queue, empty: "empty" },
                { title: "worker 1", items: [workers[0]] },
                { title: "worker 2", items: [workers[1]] },
                { title: "worker 3", items: [workers[2]] },
                { title: "customer B", items: [b] },
            ]),
            note,
        });
        const split = (note, qa, wa, qb, wb, b) => ({
            stage: panesHTML([
                { title: "queue A", items: qa, empty: "empty" },
                { title: "A: max 1 worker", items: [wa] },
                { title: "queue B", items: qb, empty: "empty" },
                { title: "B's workers", items: [wb] },
                { title: "customer B", items: [b] },
            ]),
            note,
        });
        const free = it("free");
        const none = it("no event yet");
        return [
            shared("Three workers deliver for all customers from one queue. Customer <b>A</b>'s endpoint now takes <code>30 s</code> to answer each call.", [it("A1"), it("A2"), it("A3"), it("A4")], [free, free, free], none),
            shared("Each worker takes one of A's events and sits waiting on the slow endpoint.", [it("A4", "is-cmp")], [busy, busy, busy], none),
            shared("An event for healthy customer <b>B</b> arrives. No worker is free, so it waits behind A's work.", [it("A4", "is-cmp"), it("B1", "is-act")], [busy, busy, busy], it("B1 waiting", "is-cmp")),
            shared("After <code>30 s</code> the calls fail. The workers pick up more A events and A's retries. B is pushed back again, until it is about <code>20 min</code> late.", [it("B1", "is-cmp"), it("A retries", "is-out")], [busy, busy, busy], it("B1 about 20 min late", "is-out")),
            split("<b>Fix: a queue per endpoint.</b> Each endpoint has its own queue, concurrency limit and health state, so A can only use its own share.", [it("A1"), it("A2")], free, [it("B1", "is-act")], free, it("B1 queued", "is-cmp")),
            split("B's worker sends <code>B1</code> at once and gets <code>200 OK</code>, while A's worker is still waiting.", [it("A2", "is-cmp")], it("A1: waiting", "is-act"), [], it("B1: 200 OK", "is-done"), it("B1 on time", "is-done")),
            split("A strict timeout of <code>5-10 s</code> ends A's call. It counts as a failure for A's endpoint only.", [it("A2", "is-cmp"), it("A1 retry", "is-cmp")], it("A1: timed out", "is-out"), [], free, it("B1 on time", "is-done")),
            split("A keeps failing, so A's <b>circuit breaker opens</b>. Its queue is paused and its events are scheduled for later.", [it("paused", "is-out"), it("A1, A2: retry in 1 min", "is-cmp")], free, [], free, it("B1 on time", "is-done")),
            split("Meanwhile <code>B2</code> and <code>B3</code> flow normally. A's outage costs B nothing.", [it("paused", "is-out"), it("A1, A2: retry later", "is-cmp")], free, [], it("B2, B3: 200 OK", "is-done"), it("B1-B3 on time", "is-done")),
            split("<b>Conclusion.</b> Isolate per endpoint: <b>timeout, queue, breaker</b>. Retry A after <code>1 m, 5 m, 30 m, 2 h, 8 h</code> so its events survive a long outage without touching anyone else.", [it("retry schedule", "is-cmp")], it("returns when healthy"), [], free, it("never waited for A", "is-done")),
        ];
    },
};

/* ---- Hybrid logical clock ---- */

VIZ["hlc-timestamps"] = {
    title: "A hybrid logical clock keeps cause before effect",
    legend: [["lg-act", "current step"], ["lg-done", "in causal order"], ["lg-out", "wrong order"], ["lg-idle", "value"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (note, clockA, a, wire, clockB, b) => ({
            stage: panesHTML([
                { title: "fast server (50 ms ahead)", items: [it("wall clock " + clockA), ...a] },
                { title: "network", items: wire, empty: "quiet" },
                { title: "slow server", items: [it("wall clock " + clockB), ...b] },
            ]),
            note,
        });
        return [
            f("Two servers. At the same real moment the fast one reads <code>1050</code> and the slow one reads <code>1000</code>.", 1050, [], [], 1000, []),
            f("With <b>plain wall clocks</b> the order is stamped <code>1050</code> and the reply to it <code>1000</code>. Sorted by time, the reply comes before the order.", 1050, [it("order @1050", "is-out")], [], 1000, [it("reply @1000", "is-out")]),
            f("Now use an HLC: a pair <code>(wall, count)</code>. Creating the order takes the max of the stored wall <code>0</code> and the clock <code>1050</code>, giving <code>(1050, 0)</code>.", 1050, [it("order (1050, 0)", "is-act")], [], 1000, [it("HLC (0, 0)")]),
            f("The message carries its timestamp <code>(1050, 0)</code> to the slow server.", 1050, [it("order (1050, 0)")], [it("order (1050, 0)", "is-act")], 1000, [it("HLC (0, 0)")]),
            f("<code>receive</code>: wall = <code>max(0, 1050, 1000) = 1050</code>. The winner is the remote wall, so count = remote count <code>0</code> + 1. The reply is <code>(1050, 1)</code>.", 1050, [it("order (1050, 0)")], [], 1000, [it("reply (1050, 1)", "is-act")]),
            f("A later local event on the slow server, clock <code>1010</code>: the stored wall <code>1050</code> still wins, so only the counter moves: <code>(1050, 2)</code>.", 1060, [it("order (1050, 0)")], [], 1010, [it("reply (1050, 1)"), it("next (1050, 2)", "is-act")]),
            f("The slow clock reaches <code>1060</code>, past the stored wall. The HLC follows real time again and the counter resets: <code>(1060, 0)</code>.", 1110, [it("order (1050, 0)")], [], 1060, [it("reply (1050, 1)"), it("next (1050, 2)"), it("later (1060, 0)", "is-act")]),
            f("Compare <code>wall</code> first, then <code>count</code>: <code>(1050,0) &lt; (1050,1) &lt; (1050,2) &lt; (1060,0)</code>. Every effect sorts after its cause.", 1110, [it("1st (1050, 0)", "is-done")], [], 1060, [it("2nd (1050, 1)", "is-done"), it("3rd (1050, 2)", "is-done"), it("4th (1060, 0)", "is-done")]),
            f("<b>Conclusion.</b> An HLC stays close to wall time, never goes backwards, and never orders an effect before its cause, even when server clocks disagree.", 1110, [it("cause (1050, 0)", "is-done")], [], 1060, [it("effect (1050, 1)", "is-done")]),
        ];
    },
};

/* ---- Fault injection experiment ---- */

VIZ["chaos-experiment"] = {
    title: "A fault injection experiment: slow down payments on purpose",
    legend: [["lg-act", "current step"], ["lg-done", "behaves well"], ["lg-out", "fault or failure"], ["lg-idle", "unchanged"]],
    build() {
        const W = 880;
        const H = 250;
        const draw = (st, top, bottom) => {
            let s = capHTML(440, 28, top);
            s += boxHTML(30, 80, 180, 60, "checkout", st.c || "n-idle", "client timeout 300 ms");
            s += boxHTML(350, 80, 180, 60, "Toxiproxy", st.p || "n-idle", st.toxic || "no fault");
            s += boxHTML(670, 80, 180, 60, "payments", st.s || "n-idle", st.sub || "answers in 40 ms");
            s += arrowHTML(214, 110, 346, 110, st.e1 || "e-idle");
            s += arrowHTML(534, 110, 666, 110, st.e2 || "e-idle");
            s += capHTML(440, 214, bottom);
            return svgHTML(W, H, s);
        };
        const toxic = { p: "n-out", toxic: "+500 ms latency" };
        const f = (note, st, top, bottom) => ({ stage: draw(st, top, bottom), note });
        return [
            f("Start with a <b>hypothesis</b>: if payments gets 500 ms slower, checkout still answers quickly and nobody is charged twice.", {}, "steady state: what normal looks like", "success rate and latency are on a dashboard"),
            f("Measure the baseline first. A normal request takes about <code>40 ms</code> and succeeds.", { c: "n-done", p: "n-done", s: "n-done", e1: "e-done", e2: "e-done" }, "baseline request", "200 OK in about 40 ms"),
            f("Limit the <b>blast radius</b>: only 5% canary traffic goes through the fault, and one switch removes it.", { p: "n-act" }, "canary only: 5% of requests", "kill switch ready"),
            f("Inject the fault: the proxy now delays every canary response by <code>500 ms</code>.", toxic, "fault on", "payments itself is healthy"),
            f("A request goes through. At <code>300 ms</code> checkout's timeout fires, before the delayed reply at about <code>540 ms</code>.", { ...toxic, c: "n-act", e1: "e-act", e2: "e-act" }, "timeout fires at 300 ms", "outcome unknown: payments may still have charged"),
            f("Checkout retries with the <b>same idempotency key</b>. Payments finds the first charge and does not charge again.", { ...toxic, c: "n-act", s: "n-done", sub: "1 charge, not 2", e1: "e-act", e2: "e-act" }, "retry with the same key", "check in the database: one row per order"),
            f("After several timeouts in a row the <b>circuit breaker opens</b>. Checkout stops calling payments.", { ...toxic, c: "n-act", e1: "e-idle" }, "breaker open", "no more threads stuck for 300 ms each"),
            f("The <b>fallback</b> answers at once with <code>payment pending</code>. The hypothesis is checked against the dashboard.", { ...toxic, c: "n-done" }, "fallback: order accepted, payment pending", "checkout stays fast"),
            f("Remove the fault. After the cool-down a probe succeeds, the breaker closes, and pending payments are processed.", { c: "n-done", p: "n-done", s: "n-done", e1: "e-done", e2: "e-done" }, "fault off, breaker closed", "back to the steady state"),
            f("<b>Conclusion.</b> A fault experiment has a <b>hypothesis, a small blast radius and a kill switch</b>. It proves that the timeout, retry key, breaker and fallback really work before an outage tests them.", { c: "n-done", p: "n-done", s: "n-done", e1: "e-done", e2: "e-done" }, "hypothesis confirmed", "repeat in CI so it stays true"),
        ];
    },
};

/* ---- case study: one seat, one order, one charge ---- */

VIZ["case-seat-order"] = {
    title: "One ticket order survives a lost payment reply",
    legend: [["lg-act", "current step"], ["lg-done", "settled"], ["lg-out", "lost or unknown"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (note, shop, queue, provider, buyer) => ({
            note,
            stage: panesHTML([
                { title: "shop database", items: shop, empty: "no order" },
                { title: "outbox and queue", items: queue, empty: "empty" },
                { title: "payment provider", items: provider, empty: "no charge" },
                { title: "buyer", items: buyer, empty: "waiting" },
            ]),
        });
        const held = [it("seat A12: ord-1"), it("ord-1: PENDING")];
        const job = it("OrderPlaced ord-1", "is-act");
        const paid = it("ch_1: 4500");
        return [
            f("Ann buys seat <code>A12</code> for <code>4500</code> cents. Her app creates the key <code>k-ann</code>.", [it("seat A12: free")], [], [], [it("POST /orders k-ann", "is-act")]),
            f("<b>One transaction</b> holds the seat, saves the order and writes the event.", [it("seat A12: ord-1", "is-act"), it("ord-1: PENDING", "is-act")], [job], [], [it("POST /orders k-ann")]),
            f("The API answers <code>202 Accepted</code>. The buyer does not wait for the payment.", held, [job], [], [it("202 /orders/ord-1", "is-done")]),
            f("The relay publishes the event, and a worker calls the provider with the key <code>charge:ord-1</code>.", held, [it("worker has ord-1", "is-act")], [it("charge:ord-1", "is-act")], [it("sees PENDING")]),
            f("The provider takes the money, but the <b>reply is lost</b>. The worker sees only a timeout.", held, [it("worker: unknown", "is-out")], [paid], [it("sees PENDING")]),
            f("The worker does <b>not</b> free the seat. It waits a random time and keeps the message unacknowledged.", held, [it("retry after wait", "is-act")], [paid], [it("sees PENDING")]),
            f("It sends the <b>same key</b>. The provider finds the first charge and returns <code>ch_1</code>.", held, [it("retry: charge:ord-1", "is-act")], [it("ch_1: 4500 (same)", "is-done")], [it("sees PENDING")]),
            f("In one transaction the order becomes <code>CONFIRMED</code> and a new event goes into the outbox.", [it("seat A12: ord-1"), it("ord-1: CONFIRMED", "is-done")], [it("OrderConfirmed", "is-act")], [paid], [it("sees CONFIRMED", "is-done")]),
            f("The relay sends the event. The email consumer sends the ticket and saves the event id.", [it("seat A12: ord-1"), it("ord-1: CONFIRMED"), it("inbox: evt-7", "is-act")], [it("OrderConfirmed", "is-act")], [paid], [it("ticket email", "is-done")]),
            f("The relay sends the same event again. The consumer finds <code>evt-7</code> and skips it.", [it("seat A12: ord-1"), it("ord-1: CONFIRMED"), it("inbox: evt-7", "is-done")], [it("evt-7 again: skip", "is-ghost")], [paid], [it("one ticket email", "is-done")]),
            f("<b>Conclusion.</b> One seat, one order, one charge: a stable key for the call, an outbox for the event, and saved ids for repeats.", [it("seat A12: ord-1", "is-done"), it("ord-1: CONFIRMED", "is-done")], [], [it("ch_1: 4500", "is-done")], [it("one ticket email", "is-done")]),
        ];
    },
};

/* ---- question animations, batch 1 ---- */

VIZ["q-1-timeout-unknown"] = {
    title: "A timed-out payment is unknown, not failed",
    legend: [["lg-act", "current step"], ["lg-cmp", "unknown"], ["lg-done", "settled"], ["lg-out", "wrong or lost"]],
    build() {
        const f = (svc, bank, screen, note) => ({
            stage: panesHTML([
                { title: "Checkout", items: svc, empty: "not started" },
                { title: "Payment provider", items: bank, empty: "no charge" },
                { title: "Screen", items: screen, empty: "waiting" },
            ]),
            note,
        });
        const id = { text: "payment id", cls: "is-act" };
        const idk = "payment id";
        const to = { text: "charge: timeout", cls: "is-cmp" };
        const paid = { text: "PAID", cls: "is-done" };
        return [
            f([id], [], [], "Checkout mints the <b>payment id</b> before the first call. Every later call about this payment uses the same id."),
            f([idk, { text: "charge()", cls: "is-act" }], [{ text: "arrived", cls: "is-act" }], [], "<code>charge()</code> is sent and reaches the provider."),
            f([idk, "charge()"], [paid], [], "The provider takes the money. The answer is now <b>PAID</b>, but checkout does not know it yet."),
            f([idk, to], [paid], [], "The reply does not come back in time. A timeout says nothing about what the provider did."),
            f([idk, to, { text: "mark FAILED", cls: "is-out" }], [paid], [{ text: "Pay again", cls: "is-out" }], "The teammate's idea: set <b>FAILED</b> and show <em>Please try again</em>. The customer pays again with a new order."),
            f([idk, "new order"], [paid, { text: "PAID again", cls: "is-out" }], [{ text: "Pay again", cls: "is-out" }], "Now there are <b>two charges</b>, and one of them has no order. So the catch block must not decide <b>FAILED</b>."),
            f([idk, to, { text: "lookup(id)", cls: "is-act" }], [paid], [], "Back to the moment of the timeout. The correct code asks with <code>lookup()</code>: did the charge with this id arrive?"),
            f([idk, { text: "state = PAID", cls: "is-done" }], [paid], [{ text: "Paid", cls: "is-done" }], "The lookup answers <b>PAID</b>. There is one charge, and the order is settled with the truth."),
            f([idk, { text: "lookup: timeout", cls: "is-cmp" }, { text: "UNKNOWN", cls: "is-cmp" }], [{ text: "state unclear", cls: "is-cmp" }], [{ text: "Confirming…", cls: "is-cmp" }], "If lookups also time out for all 3 attempts, the result is <b>UNKNOWN</b>. The screen says the payment is being confirmed."),
            f([idk, { text: "background job", cls: "is-act" }, { text: "settles later", cls: "is-done" }], [{ text: "real answer", cls: "is-done" }], [{ text: "Confirming…", cls: "is-cmp" }], "<b>Conclusion.</b> A timeout means <b>unknown</b>, never FAILED. Look up with the same payment id, and repeat only with that id, because the first request may still be on its way."),
        ];
    },
};

VIZ["q-2-pending-order"] = {
    title: "Why the order page says \"Order not found\"",
    legend: [["lg-act", "current step"], ["lg-cmp", "waiting"], ["lg-done", "committed"], ["lg-out", "error"]],
    build() {
        const f = (page, db, queue, note) => ({
            stage: panesHTML([
                { title: "Browser", items: page, empty: "idle" },
                { title: "Orders table", items: db, empty: "no row 123" },
                { title: "Queue", items: queue },
            ]),
            note,
        });
        const w = (t) => ({ text: t, cls: "is-cmp" });
        const a = (t) => ({ text: t, cls: "is-act" });
        const d = (t) => ({ text: t, cls: "is-done" });
        const x = (t) => ({ text: t, cls: "is-out" });
        return [
            f([a("create order")], [], [], "The user creates order 123. The team has put the whole order creation behind a queue."),
            f([w("waiting")], [], [a("create 123")], "The API only puts a message on the queue. No row for order 123 exists yet."),
            f([a("GET /orders/123")], [], [w("create 123")], "The API answers in <code>20 ms</code> and the browser goes straight to <code>/orders/123</code>."),
            f([x("Order not found")], [], [w("create 123")], "The browser is faster than the worker, so the page finds nothing."),
            f([x("Order not found")], [d("123 created")], [], "The worker writes the row perhaps <code>300 ms</code> later. Too late: the wrong half was made asynchronous."),
            f([a("create order")], [], [], "The fix: start again, and decide what the <em>next screen</em> must read. It needs the order row."),
            f([w("waiting")], [d("123 PENDING")], [d("event in outbox")], "In one transaction, the API writes order 123 as <b>PENDING</b> and records the event. Neither can exist without the other."),
            f([d("sees PENDING")], [d("123 PENDING")], [a("charge"), a("stock"), a("mail")], "The page shows <em>We are processing your order</em>. Only the slow work goes through the queue: charge, stock, mail."),
            f([w("polling / SSE")], [d("123 updated")], [], "Workers finish and the status changes. The page picks it up by polling or SSE."),
            f([d("new status")], [d("read primary")], [], "<b>Conclusion.</b> Commit everything the next screen reads before you answer; queue the rest. Read it from the primary, or return the order in the POST response, not from a lagging replica."),
        ];
    },
};

VIZ["q-3-hidden-errors"] = {
    title: "What 200 OK with an error inside breaks",
    legend: [["lg-act", "looking here"], ["lg-out", "fooled"], ["lg-done", "repaired"], ["lg-idle", "not yet checked"]],
    build() {
        const names = ["Retries", "Monitoring", "Caching", "Client code"];
        const f = (status, seen, note, cls) => ({
            stage: panesHTML([
                { title: "Response", items: [{ text: status, cls: cls || "is-act" }, "insufficient funds"] },
                { title: "Who reads the status", items: names.map((n, i) => ({ text: seen[i] ? `${n}: ${seen[i][0]}` : n, cls: seen[i] ? seen[i][1] : "" })) },
            ]),
            note,
        });
        const r = ["no retry", "is-out"];
        const m = ["0% errors", "is-out"];
        const c = ["may store it", "is-out"];
        const k = ["looks ok", "is-out"];
        const g = (t) => [t, "is-done"];
        return [
            f("200 OK", [], "The API answers with <code>200 OK</code> and puts <code>\"success\": false</code> in the body. Four readers only look at the status."),
            f("200 OK", [r], "<b>Retries.</b> Clients, gateways and meshes see success, so they never retry a temporary failure."),
            f("200 OK", [r, m], "<b>Monitoring.</b> The error graph stays at 0% during an outage. Circuit breakers and outlier detection count 5xx, so they stay quiet too."),
            f("200 OK", [r, m, c], "<b>Caching.</b> A 200 to a GET may be stored, so a CDN can serve <em>insufficient funds</em> to everybody for a minute."),
            f("200 OK", [r, m, c, k], "<b>Client code.</b> <code>response.ok</code> is true and the success type is deserialized. Every caller must learn your private rule."),
            f("409 Conflict", [r, m, c, k], "The repair starts with a real status. Insufficient funds as a conflict with current state is <code>409</code>; <code>422</code> fits if understood but not acceptable."),
            f("409 Conflict", [g("sees truth"), m, c, k], "<b>Retries</b> now decide from a true status. Temporary problems use <code>503</code> or <code>429</code>.", "is-done"),
            f("409 Conflict", [g("sees truth"), g("counts it"), c, k], "<b>Monitoring</b> now counts failures. 5xx codes also feed breakers and outlier detection.", "is-done"),
            f("409 Conflict", [g("sees truth"), g("counts it"), g("not a 200"), k], "<b>Caching</b> no longer treats the failure as a normal 200 answer.", "is-done"),
            f("409 Conflict", [g("sees truth"), g("counts it"), g("not a 200"), g("not ok")], "<b>Client code</b> sees <code>ok</code> is false. Add an RFC 9457 body with a stable <code>type</code> for the machine to read.", "is-done"),
            f("new version", [g("sees truth"), g("counts it"), g("not a 200"), g("not ok")], "<b>Conclusion.</b> The status code is the contract every generic tool reads. Fix it in a new API version, or keep the old <code>success</code> field for a while, because clients still parse it.", "is-done"),
        ];
    },
};

VIZ["q-4-graceful-stop"] = {
    title: "Removing a pod without 502s",
    legend: [["lg-act", "changing now"], ["lg-cmp", "out of date"], ["lg-done", "safe"], ["lg-out", "502 errors"]],
    build() {
        const f = (time, pod, lb, req, note) => ({
            stage: panesHTML([
                { title: `Pod, ${time}`, items: [pod] },
                { title: "Load balancers", items: [lb] },
                { title: "New request", items: [req] },
            ]),
            note,
        });
        const i = (text, cls) => ({ text, cls: cls || "" });
        const stale = i("pod in list", "is-cmp");
        return [
            f("before", i("serving", "is-done"), i("pod in list"), i("200", "is-done"), "A new pod is ready and the old pod is about to be removed. The old one still serves traffic."),
            f("0.0 s", i("SIGTERM", "is-act"), stale, i("on its way", "is-act"), "No sleep: <code>SIGTERM</code> arrives and, at the same moment, the removal news starts travelling. The balancers do not know yet."),
            f("0.1 s", i("exited", "is-out"), stale, i("502", "is-out"), "The process exits first. Requests still arrive at a closed port: <b>502</b>."),
            f("2.0 s", i("exited", "is-out"), i("pod removed", "is-done"), i("other pods", "is-done"), "Only now is the list updated and the errors stop. Those seconds are what users saw on every deploy."),
            f("0.0 s", i("preStop 10 s", "is-act"), stale, i("200", "is-done"), "Now with a graceful stop. A <code>preStop</code> sleep of 10 s keeps the pod serving while the news travels."),
            f("2.0 s", i("still serving", "is-done"), i("pod removed", "is-done"), i("other pods", "is-done"), "The list is updated. No new requests reach the old pod, and it is still running."),
            f("10 s", i("SIGTERM: drain", "is-act"), i("pod removed", "is-done"), i("none new"), "The sleep ends and <code>SIGTERM</code> arrives. The pod stops accepting connections and closes idle keep-alive ones."),
            f("10 to 11 s", i("finish open", "is-act"), i("pod removed", "is-done"), i("none new"), "It finishes the requests that are already open before it exits."),
            f("11 s", i("exit", "is-done"), i("pod removed", "is-done"), i("no 502", "is-done"), "The process exits. Nobody is sending to it, so nothing fails."),
            f("limit 45 s", i("grace period", "is-done"), i("pod removed", "is-done"), i("no 502", "is-done"), "<b>Conclusion.</b> Wait, drain, then exit. <code>terminationGracePeriodSeconds</code> (45) must exceed the sleep plus your slowest request, or <code>SIGKILL</code> cuts it short."),
        ];
    },
};

VIZ["q-5-choose-timeout"] = {
    title: "Choosing a timeout from two sides",
    legend: [["lg-act", "computing"], ["lg-done", "fits"], ["lg-out", "does not fit"], ["lg-idle", "input"]],
    build() {
        const f = (vals, marks, note) => ({
            stage: dataGridHTML([["quantity", "value"],
                ["budget", vals[0]], ["p99.9 + 20%", vals[1]], ["allowed / try", vals[2]], ["timeout", vals[3]]],
                { "0,0": "is-head", "0,1": "is-head", ...marks }),
            note,
        });
        const row = (r, c) => ({ [`${r},0`]: c, [`${r},1`]: c });
        return [
            f(["?", "?", "?", "30 s ?"], row(4, "is-out"), "A new dependency. <em>30 seconds to be safe</em> is not safe: while you wait you hold a connection, memory and a place in the pool."),
            f(["700 ms", "?", "?", "?"], row(1, "is-act"), "<b>From above.</b> The page must answer in 1,000 ms and other work needs 300 ms, so all attempts together get <code>700 ms</code>."),
            f(["700 ms", "276 ms", "?", "?"], row(2, "is-act"), "<b>From below.</b> From 1,000 measured calls, p99.9 plus 20% gives <code>276 ms</code>."),
            f(["700 ms", "276 ms", "325 ms", "?"], row(3, "is-act"), "Two attempts with a 50 ms pause: <code>(700 - 50) / 2 = 325 ms</code> allowed per attempt."),
            f(["700 ms", "276 ms", "325 ms", "276 ms"], { ...row(4, "is-done"), ...row(2, "is-done") }, "Take the smaller: <code>min(276, 325) = 276 ms</code>. The need fits the budget, so <code>fits: true</code>."),
            f(["500 ms", "276 ms", "?", "?"], row(1, "is-act"), "Now the budget is only <code>500 ms</code>. The dependency is just as slow as before."),
            f(["500 ms", "276 ms", "225 ms", "?"], row(3, "is-act"), "Allowed per attempt: <code>(500 - 50) / 2 = 225 ms</code>."),
            f(["500 ms", "276 ms", "225 ms", "225 ms"], { ...row(4, "is-out"), ...row(2, "is-out") }, "<code>min(276, 225) = 225 ms</code>, below the measured need: <code>fits: false</code>. Healthy calls would be cut off."),
            f(["500 ms", "276 ms", "one try", "redesign"], { ...row(3, "is-act"), ...row(4, "is-act") }, "This is a design message: use one attempt, make the dependency faster, or stop needing it on this page."),
            f(["yours", "measured", "per attempt", "the smaller"], row(4, "is-done"), "<b>Conclusion.</b> Bound the timeout by real latency from below and your remaining budget from above, counting all attempts. Set a short connect timeout (100–300 ms) separately."),
        ];
    },
};

VIZ["q-6-retry-helper"] = {
    title: "The retry helper, run step by step",
    legend: [["lg-act", "running line"], ["lg-done", "returned"], ["lg-out", "not retryable"]],
    build() {
        const code = [
            "for attempt in range(4):",
            "  status, retry_after = send()",
            "  if status < 400 or not retryable or last:",
            "    return status, attempt + 1",
            "  window = min(5.0, 0.2 * 2 ** attempt)",
            "  sleep(retry_after or 0.5 * window)",
        ];
        const f = (line, cls, state, note) => ({
            stage: codeHTML(code, line < 0 ? {} : { [line]: cls }) + panesHTML([
                { title: "Server replies", items: state[0] },
                { title: "waits", items: state[1], empty: "[ ]" },
            ]),
            note,
        });
        const a = (t) => ({ text: t, cls: "is-act" });
        const d = (t) => ({ text: t, cls: "is-done" });
        const r = ["503", "429, Retry-After 3", "200"];
        return [
            f(-1, "", [r, []], "The fake server answers 503, then 429 with <code>Retry-After</code> 3, then 200. <code>rand</code> always returns 0.5 (code shortened)."),
            f(1, "is-act", [[a(r[0]), r[1], r[2]], []], "Attempt 1 gets <b>503</b>."),
            f(4, "is-act", [[a(r[0]), r[1], r[2]], []], "503 is on the allow-list and attempts remain. The window is <code>0.2 × 2^0 = 0.2</code>."),
            f(5, "is-act", [[r[0], r[1], r[2]], [a("0.1")]], "No <code>Retry-After</code>, so it sleeps a random part of the window: <code>0.5 * 0.2 = 0.1</code>."),
            f(1, "is-act", [[r[0], a(r[1]), r[2]], ["0.1"]], "Attempt 2 gets <b>429</b> with <code>Retry-After</code> 3."),
            f(5, "is-act", [[r[0], r[1], r[2]], ["0.1", a("3")]], "429 is retryable. The server's <code>Retry-After</code> wins over jitter, so it waits 3."),
            f(3, "is-done", [[r[0], r[1], d(r[2])], ["0.1", "3"]], "Attempt 3 gets <b>200</b>, below 400, so it returns <code>(200, 3)</code> with waits <code>[0.1, 3]</code>."),
            f(1, "is-act", [[a("400"), "200"], []], "Second run: the first reply is <b>400</b>."),
            f(3, "is-out", [[{ text: "400", cls: "is-out" }, "200"], []], "<b>Conclusion.</b> 400 is not on the allow-list, so it returns <code>(400, 1)</code> at once. Retry only listed codes, with capped full jitter, and honour <code>Retry-After</code>."),
        ];
    },
};

VIZ["q-7-repeat-safe"] = {
    title: "Send each cart call twice",
    legend: [["lg-act", "call sent"], ["lg-done", "safe to repeat"], ["lg-out", "not safe"]],
    build() {
        const f = (call, cart, reply, note, cls) => ({
            stage: panesHTML([
                { title: "Call", items: [{ text: call, cls: "is-act" }] },
                { title: "Cart on server", items: cart, empty: "item 42 gone" },
                { title: "Result", items: [{ text: reply, cls: cls || "" }] },
            ]),
            note,
        });
        return [
            f("PUT qty 3", ["item 42: old qty"], "not sent", "<code>PUT /cart/items/42 {\"qty\": 3}</code> states a final value."),
            f("PUT qty 3", ["item 42: qty 3"], "after 1 call", "After the first call the quantity is 3."),
            f("PUT again", ["item 42: qty 3"], "safe", "The repeat sets 3 again. Same state, so no key is needed.", "is-done"),
            f("POST sku 42", ["1 new line"], "after 1 call", "<code>POST /cart/items {\"sku\": 42}</code> creates a new line."),
            f("POST again", ["new line", "another line"], "not safe", "The repeat creates again: now <b>2 lines</b>.", "is-out"),
            f("PATCH add 1", ["item 42: qty + 1"], "after 1 call", "<code>PATCH {\"add\": 1}</code> changes the value relative to what is there."),
            f("PATCH again", ["item 42: qty + 2"], "not safe", "The repeat adds again. Sending an absolute <code>{\"qty\": 4}</code> instead would need no key.", "is-out"),
            f("DELETE 42", [], "after 1 call", "<code>DELETE /cart/items/42</code> removes the item."),
            f("DELETE again", [], "404, safe", "The repeat answers 404, but the server state is the same. A retrying client treats this as <em>already done</em>.", "is-done"),
            f("late PUT", ["newer value lost"], "needs version", "One trap: an <em>old</em> PUT arriving late can overwrite a newer value. A version check with <code>If-Match</code> stops it.", "is-out"),
            f("compare state", ["same state = safe"], "PUT, DELETE", "<b>Conclusion.</b> Idempotent means a repeat leaves the same <b>server state</b>, not the same status code. PUT and DELETE are; this POST and relative PATCH need a key.", "is-done"),
        ];
    },
};

VIZ["q-8-rate-limit"] = {
    title: "A per-instance limit grows with the fleet",
    legend: [["lg-act", "changing now"], ["lg-out", "limit is wrong"], ["lg-done", "shared limit"]],
    build() {
        const f = (inst, instCls, total, totalCls, store, note) => ({
            stage: panesHTML([
                { title: "API instances", items: [{ text: inst, cls: instCls }] },
                { title: "Customer gets", items: [{ text: total, cls: totalCls }] },
                { title: "Shared store", items: store, empty: "none" },
            ]),
            note,
        });
        const red = (t) => [{ text: t, cls: "is-act" }];
        const ok = [{ text: "Redis bucket", cls: "is-done" }];
        return [
            f("1 × 100/s", "is-act", "100/s", "", [], "Each instance limits every customer to 100 requests per second, counted in its own memory."),
            f("5 × 100/s", "is-act", "about 500/s", "is-out", [], "With 5 instances and an even balancer, each sees one fifth of the traffic. The customer really gets about <b>500/s</b>."),
            f("10 × 100/s", "is-act", "about 1,000/s", "is-out", [], "Scale to 10 and it becomes <b>1,000/s</b>. A deployment change moved the limit."),
            f("uneven balancer", "is-act", "100 to 400/s", "is-out", [], "If traffic is uneven, one customer may be blocked at 100 while others get 400."),
            f("10 instances", "", "not yet fixed", "", red("read, write"), "Move the count to Redis. A separate read, compute and write from two instances would lose updates."),
            f("10 instances", "", "global limit", "is-done", [{ text: "atomic script", cls: "is-done" }], "A small Lua script updates the bucket in <b>one atomic step</b>. The cost is one network call per request."),
            f("take 20 tokens", "is-act", "global limit", "is-done", ok, "Batching: each instance takes <b>20 tokens</b> at a time and spends them locally. Far fewer calls, error at most 20 per instance."),
            f("Redis down", "is-out", "fail open?", "is-act", [{ text: "down", cls: "is-out" }], "For a fairness limit, fail open but keep a generous local limit."),
            f("Redis down", "is-out", "fail closed?", "is-act", [{ text: "down", cls: "is-out" }], "For something dangerous, such as login attempts, fail closed."),
            f("any count", "is-done", "one limit", "is-done", ok, "<b>Conclusion.</b> A limit kept per instance changes with the number of instances. Keep it in a shared store, and decide in writing what happens when the store is down."),
        ];
    },
};

VIZ["q-9-visibility"] = {
    title: "One video job, processed four times",
    legend: [["lg-act", "receives job-7"], ["lg-cmp", "also working"], ["lg-done", "done"], ["lg-out", "wasted work"]],
    build() {
        const f = (time, queue, qCls, workers, note) => ({
            stage: panesHTML([
                { title: `Queue, ${time}`, items: [{ text: queue, cls: qCls }] },
                { title: "Workers on job-7", items: workers, empty: "none" },
            ]),
            note,
        });
        const w = (t, cls) => ({ text: t, cls });
        const a = w("A", "is-cmp"), b = w("B", "is-cmp"), c = w("C", "is-cmp");
        return [
            f("before 0 s", "job-7 waiting", "is-cmp", [], "A video job takes <b>2 minutes</b>. The queue uses the default visibility timeout of 30 s."),
            f("0 s", "hidden to 30 s", "", [w("A", "is-act")], "Worker A receives job-7, which is hidden from others until second 30."),
            f("30 s", "hidden to 60 s", "is-act", [a, w("B", "is-act")], "A is still busy, but the queue assumes it died and gives job-7 to B."),
            f("60 s", "hidden to 90 s", "is-act", [a, b, w("C", "is-act")], "The same happens again: C receives the job."),
            f("90 s", "hidden to 120 s", "is-act", [a, b, c, w("D", "is-act")], "And again for D. Four workers now render one video, though nothing crashed."),
            f("120 s", "job-7 deleted", "is-done", [w("A done", "is-done"), w("B", "is-out"), w("C", "is-out"), w("D", "is-out")], "A finishes and deletes the job. B, C and D still burn CPU on the same video."),
            f("fix, 0 s", "hidden to 30 s", "", [w("A", "is-act")], "The fix: keep a short timeout and have the worker <b>extend</b> it while it works."),
            f("every 10-20 s", "timeout extended", "is-done", [w("A heartbeat", "is-act")], "A sends <code>ChangeMessageVisibility</code> as a heartbeat, so job-7 stays hidden."),
            f("120 s", "job-7 deleted", "is-done", [w("A done", "is-done")], "A finishes and deletes. The job ran once."),
            f("if A dies", "visible again", "is-act", [w("B takes over", "is-act")], "After a real crash the heartbeats stop and the job returns within seconds."),
            f("always", "at least once", "is-cmp", [w("idempotent", "is-done")], "<b>Conclusion.</b> Fit the visibility timeout to the work with heartbeats, and keep the handler idempotent. A wrong timeout can even send healthy long jobs to the dead-letter queue."),
        ];
    },
};

VIZ["q-10-repartition"] = {
    title: "Adding partitions moves a key",
    legend: [["lg-act", "current step"], ["lg-cmp", "waiting"], ["lg-done", "unchanged"], ["lg-out", "wrong order"]],
    build() {
        const f = (p42, p43, p0, p6, note) => ({
            stage: panesHTML([
                { title: "Partition 4", items: p42 },
                { title: "Partition 5", items: p43 },
                { title: "Partition 0", items: p0 },
                { title: "Partition 6", items: p6, empty: p6 === null ? "none" : "empty" },
            ].map((p) => ({ ...p, items: p.items || [] }))),
            note,
        });
        const i = (text, cls) => ({ text, cls: cls || "" });
        const fix = (title, items, cls, note) => ({ stage: panesHTML([{ title, items: items.map((t) => i(t, cls)) }]), note });
        const o42 = i("ord-42"), o43 = i("ord-43");
        const s42 = i("ord-42", "is-done"), s43 = i("ord-43", "is-done");
        return [
            f([o42], [o43], [], null, "6 partitions. The partition is <code>hash(key) % 6</code>: ord-42 goes to 4, ord-43 to 5."),
            f([o42], [o43], [i("ord-44 created", "is-act")], null, "ord-44 goes to partition <b>0</b>."),
            f([o42], [o43], [i("ord-44 created", "is-cmp"), i("ord-44 paid", "is-act")], null, "Its payment event also goes to partition 0, behind the earlier event. The consumer has not reached it yet."),
            f([s42], [s43], [i("ord-44 paid", "is-cmp")], [], "The topic grows to <b>12 partitions</b>. ord-42 and ord-43 still map to 4 and 5."),
            f([s42], [s43], [i("ord-44 paid", "is-cmp")], [i("ord-44 ship", "is-act")], "ord-44 now maps to <b>6</b>. Its shipping event goes there, while the payment still waits in partition 0."),
            f([s42], [s43], [i("ord-44 paid", "is-cmp")], [i("ord-44 ship", "is-out")], "Another consumer reads partition 6 at once: the order <b>ships before it is paid</b>."),
            f([s42], [s43], [i("ord-44 paid", "is-done")], [i("ord-44 shipped", "is-out")], "The payment is handled afterwards. Kafka keeps order only inside one partition."),
            fix("Avoid", ["24 or 48", "partitions"], "is-act", "To avoid it, create topics with room to grow, such as 24 or 48 partitions. The number can only go up."),
            fix("Do it cleanly", ["new topic", "drain old", "switch both"], "is-act", "To change cleanly: make a new topic, pause producers, let consumers finish the old one, then switch both."),
            fix("Survive it", ["version per order", "early: wait"], "is-cmp", "To survive it, give each event a version per order, so the handler can postpone one that arrives too early."),
            fix("Takeaway", ["same count", "same partition"], "is-done", "<b>Conclusion.</b> A key keeps its partition only while the partition count stays the same. When the count doubles, about half of all keys move."),
        ];
    },
};

VIZ["q-11-dual-write"] = {
    title: "Where a dual write breaks, and the outbox",
    legend: [["lg-act", "current step"], ["lg-cmp", "waiting"], ["lg-done", "committed"], ["lg-out", "lost or wrong"]],
    build() {
        const f = (app, pg, kafka, note) => ({
            stage: panesHTML([
                { title: "Service pod", items: app },
                { title: "Postgres", items: pg },
                { title: "Kafka", items: kafka },
            ]),
            note,
        });
        const a = (t) => ({ text: t, cls: "is-act" });
        const c = (t) => ({ text: t, cls: "is-cmp" });
        const d = (t) => ({ text: t, cls: "is-done" });
        const x = (t) => ({ text: t, cls: "is-out" });
        return [
            f([a("try block")], [], [], "One <code>try/except</code> holds an <code>INSERT</code> and a <code>produce()</code>. These are two separate systems."),
            f([a("INSERT")], [d("row")], [], "Postgres commits the row first."),
            f([x("SIGKILL / OOM")], [d("row")], [], "The pod dies before Kafka acks. No <code>except</code> block runs in a dead process."),
            f([x("dead")], [d("row")], [x("no event")], "The row exists but the event is <b>lost</b>."),
            f([a("produce first")], [], [d("event")], "Swap the order: Kafka acks first."),
            f([c("error")], [x("rolled back")], [d("event")], "Then Postgres rolls back. The event cannot be taken back."),
            f([c("error")], [x("no row")], [x("phantom event")], "Downstream services now act on <b>phantom data</b>."),
            f([a("one transaction")], [d("row"), d("outbox event")], [], "<b>Outbox:</b> write the row and the event into Postgres in one local transaction. Both commit or neither does."),
            f([x("pod dies")], [d("row"), c("outbox event")], [], "Even if the pod dies now, the event is safely stored in the outbox table."),
            f([a("relay")], [d("row"), d("outbox event")], [d("event")], "A relay later reads the outbox and publishes to Kafka. It can try again until Kafka acks."),
            f([d("no dual write")], [d("source of truth")], [d("follows")], "<b>Conclusion.</b> Catching exceptions cannot make two systems atomic, because a crash or timeout can fall between them. The transactional outbox turns two writes into one local transaction."),
        ];
    },
};

/* ---- question animations, batch 2 ---- */

VIZ["q-12-refund-retry"] = {
    title: "The refund fails during compensation",
    legend: [["lg-act", "current step"], ["lg-done", "done"], ["lg-out", "failed"], ["lg-cmp", "waiting"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (note, db, provider, ops) => ({
            note,
            stage: panesHTML([
                { title: "saga state (database)", items: db, stack: true },
                { title: "payment provider", items: provider, empty: "no call" },
                { title: "stock and alerts", items: ops },
            ]),
        });
        const pend = it("refund: pending", "is-cmp");
        const comp = it("saga-88: COMPENSATING", "is-cmp");
        const held = it("stock: reserved");
        const free = it("stock: released", "is-done");
        return [
            f("Step 3 of saga <code>saga-88</code> fails. Stock was reserved and the customer has paid.", [it("saga-88: step 3 failed", "is-out")], [], [held]),
            f("<b>Save the state first:</b> <code>COMPENSATING</code>, refund pending. A restart can continue from here.", [it("saga-88: COMPENSATING", "is-act"), it("refund: pending", "is-act")], [], [held]),
            f("The orchestrator calls refund with the key <code>saga-88:refund</code>.", [comp, pend], [it("saga-88:refund", "is-act")], [held]),
            f("The call times out. A timeout does <b>not</b> mean the refund failed, so it stays pending.", [comp, pend], [it("timeout: unknown", "is-out")], [held]),
            f("Releasing the stock is independent of the refund, so it runs now and does not wait.", [comp, pend], [it("timeout: unknown")], [it("stock: released", "is-act")]),
            f("Retry with backoff, for hours if needed, with the <b>same</b> key, so the money cannot go back twice.", [comp, it("refund: retrying", "is-act")], [it("saga-88:refund", "is-act")], [free]),
            f("Now the provider says the card account is closed. That is <b>never</b>, not <b>not now</b>: no retry will help.", [comp, pend], [it("account closed", "is-out")], [free]),
            f("The saga moves to <code>NEEDS_ATTENTION</code>.", [it("saga-88: NEEDS_ATTENTION", "is-act"), pend], [it("account closed", "is-out")], [free]),
            f("A person is alerted and offers another way, such as a bank transfer. Nobody charges the card again to undo a failed undo.", [it("saga-88: NEEDS_ATTENTION", "is-cmp"), pend], [it("account closed", "is-out")], [free, it("alert a person", "is-act")]),
            f("<b>Conclusion.</b> A compensation may not give up: save state, retry with one key, and hand over to a person when retrying cannot work. Alert on the oldest <code>COMPENSATING</code> saga.", [it("state saved", "is-done"), it("same key retries", "is-done")], [it("manual fallback", "is-done")], [free, it("person owns it", "is-done")]),
        ];
    },
};

VIZ["q-13-sse-order-status"] = {
    title: "Live order status over SSE with resume",
    legend: [["lg-act", "current step"], ["lg-done", "delivered"], ["lg-out", "lost or rejected"], ["lg-cmp", "kept for resume"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (note, server, link, phone) => ({
            note,
            stage: panesHTML([
                { title: "server backlog", items: server, empty: "no events", stack: true },
                { title: "connection", items: link },
                { title: "phone", items: phone, empty: "nothing yet" },
            ]),
        });
        const a = "1: preparing", b = "2: picked up", c = "3: 2 min away";
        return [
            f("2 million users want live order status. Data goes only from server to client.", [], [it("which channel?", "is-act")], []),
            f("Polling every 5 seconds would mean 2,000,000 / 5 = <b>400,000 req/s</b>, mostly empty answers.", [], [it("poll every 5 s", "is-out"), it("400,000 req/s", "is-out")], []),
            f("WebSockets would add two-way protocol work: heartbeats, acks, reconnect logic. Choose <b>SSE</b>: one long one-way response.", [], [it("WebSocket: too much", "is-out"), it("SSE stream", "is-act")], []),
            f("A pub/sub backplane delivers the order event to the node holding this phone. It has id <code>1</code>.", [it(a, "is-cmp")], [it("SSE: event 1", "is-act")], [it("preparing", "is-done")]),
            f("Every 15 s the server sends a <code>: keepalive</code> comment, so the idle connection stays open.", [it(a, "is-cmp")], [it(": keepalive", "is-act")], [it("preparing", "is-done")]),
            f("The phone enters a tunnel and the stream breaks.", [it(a, "is-cmp")], [it("disconnected", "is-out")], [it("preparing")]),
            f("Event <code>2</code> happens meanwhile. It cannot be sent, but the short backlog keeps it.", [it(a, "is-cmp"), it(b, "is-act")], [it("disconnected", "is-out")], [it("preparing")]),
            f("The phone reconnects after a jittered <code>retry:</code> delay and sends <code>Last-Event-ID: 1</code>.", [it(a, "is-cmp"), it(b, "is-cmp")], [it("Last-Event-ID: 1", "is-act")], [it("preparing")]),
            f("The server replays everything after id <code>1</code>. Nothing is lost.", [it(a), it(b, "is-act")], [it("replay event 2", "is-act")], [it("picked up", "is-done")]),
            f("Live events continue on the same stream with id <code>3</code>.", [it(a), it(b), it(c, "is-act")], [it("SSE: event 3", "is-act")], [it("2 minutes away", "is-done")]),
            f("<b>Conclusion.</b> For one-way updates use SSE: ids plus a backlog for resume, a backplane for fan-out, keepalives, and jittered retry so a deploy does not cause a reconnect stampede.", [it("ids + backlog", "is-done")], [it("SSE + jitter", "is-done")], [it("2 minutes away", "is-done")]),
        ];
    },
};

VIZ["q-14-statement-job"] = {
    title: "From a 3-minute request to a job",
    legend: [["lg-act", "current step"], ["lg-done", "done"], ["lg-out", "broken"], ["lg-cmp", "waiting"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (note, client, api, worker) => ({
            note,
            stage: panesHTML([
                { title: "client", items: client },
                { title: "API and job table", items: api, empty: "no job", stack: true },
                { title: "worker and storage", items: worker, empty: "idle" },
            ]),
        });
        const running = it("job-1: running", "is-cmp");
        return [
            f("Today one request builds the PDF for 3 minutes. The load balancer times out first.", [it("waits 3 minutes", "is-cmp")], [it("timeout", "is-out")], [it("building PDF")]),
            f("The user clicks again, and a duplicate job starts.", [it("clicks twice", "is-act")], [it("2 requests", "is-out")], [it("2 PDF builds", "is-out")]),
            f("New design: <code>POST /statements</code> must carry an <code>Idempotency-Key</code>, here <code>req-9</code>.", [it("POST key req-9", "is-act")], [], []),
            f("One transaction creates the job row and an outbox event.", [it("POST key req-9")], [it("job-1: running", "is-act"), it("outbox event", "is-act")], []),
            f("The API answers at once: <code>202 Accepted</code>, <code>Location: /jobs/job-1</code>, <code>Retry-After: 5</code>.", [it("202 /jobs/job-1", "is-done")], [running], []),
            f("A second click with the same key finds <code>req-9</code>. It gets the same job, and no second one starts.", [it("POST key req-9", "is-act"), it("202 /jobs/job-1", "is-done")], [running, it("key req-9 known", "is-done")], []),
            f("A background worker picks up the event and builds the PDF. No request is held open.", [it("waits, then polls")], [running], [it("build PDF", "is-act")]),
            f("The client calls <code>GET /jobs/job-1</code> and gets <code>200</code> with status <code>running</code> and <code>Retry-After: 10</code>.", [it("GET /jobs/job-1", "is-act")], [it("200 running", "is-cmp")], [it("build PDF", "is-cmp")]),
            f("The worker uploads the file to object storage and marks the job <code>succeeded</code>.", [it("waits 10 s")], [it("job-1: succeeded", "is-act")], [it("stmt-1.pdf", "is-done")]),
            f("The next poll gets <code>303 See Other</code> with a signed download URL.", [it("303 signed URL", "is-act")], [it("job-1: succeeded", "is-done")], [it("stmt-1.pdf", "is-done")]),
            f("<b>Conclusion.</b> Split submit from completion: an idempotent POST returns <code>202</code>, a status URL reports progress, and <code>303</code> points to the finished file.", [it("downloads PDF", "is-done")], [it("one job only", "is-done")], [it("stmt-1.pdf", "is-done")]),
        ];
    },
};

VIZ["q-16-kafka-redis-wait"] = {
    title: "Publish, then poll: what coupling is left?",
    legend: [["lg-act", "happening now"], ["lg-done", "works"], ["lg-out", "broken"], ["lg-cmp", "coupling that stays"]],
    build() {
        const draw = (s = {}, e = {}, cap = "") => svgHTML(340, 300,
            boxHTML(20, 20, 110, 44, "Service A", s.a || "n-idle") +
            boxHTML(210, 20, 110, 44, "Kafka", s.k || "n-idle") +
            boxHTML(210, 190, 110, 44, "Service B", s.b || "n-idle") +
            boxHTML(20, 190, 110, 44, "Redis key", s.r || "n-idle") +
            arrowHTML(130, 42, 208, 42, e.pub || "e-idle") +
            arrowHTML(265, 66, 265, 188, e.sub || "e-idle") +
            arrowHTML(208, 212, 132, 212, e.write || "e-idle") +
            arrowHTML(75, 66, 75, 188, e.poll || "e-idle") +
            capHTML(170, 275, cap));
        return [
            { stage: draw({ a: "n-act" }, {}, "A needs B's answer"), note: "Service A cannot continue without a result from Service B." },
            { stage: draw({ a: "n-act", k: "n-act" }, { pub: "e-act" }, "publish event"), note: "A publishes an event to Kafka. A no longer needs B's address." },
            { stage: draw({ a: "n-cmp", k: "n-done" }, { pub: "e-done", poll: "e-act" }, "A blocks, polling"), note: "But A then blocks and polls a Redis key. It is still waiting inside the same request." },
            { stage: draw({ a: "n-cmp", b: "n-act", k: "n-done" }, { sub: "e-act", poll: "e-act" }, "B consumes"), note: "B reads the event and starts work. A keeps polling, adding load on Redis." },
            { stage: draw({ a: "n-cmp", b: "n-done", r: "n-act" }, { write: "e-act", poll: "e-act" }, "B writes the result"), note: "B writes the result to Redis, and A's next poll finds it. The happy path works, with extra hops." },
            { stage: draw({ a: "n-cmp", b: "n-out" }, { pub: "e-done", poll: "e-act" }, "B is down"), note: "Now B is down or lagging. The event sits in Kafka and no result appears." },
            { stage: draw({ a: "n-out", b: "n-out" }, {}, "A times out"), note: "A times out and fails. <b>Temporal and failure coupling</b> are still 100% there." },
            { stage: draw({ a: "n-cmp", k: "n-out", r: "n-out", b: "n-idle" }, {}, "more to run, harder to trace"), note: "What was added: broker latency, Redis polling load and harder tracing. Only spatial coupling got slightly looser." },
            { stage: draw({ a: "n-act", b: "n-done" }, { sub: "e-idle" }, "direct RPC with a deadline"), note: "If A truly needs the answer to proceed, call B directly with a strict deadline. It is simpler and faster." },
            { stage: draw({ a: "n-done", b: "n-done" }, {}, "honest synchronous call"), note: "<b>Conclusion.</b> A broker does not remove coupling while the caller still blocks for the reply. Either stop waiting, or use a direct RPC with a deadline." },
        ];
    },
};

VIZ["q-17-idle-timeout-502"] = {
    title: "Two idle timers cause a rare 502",
    legend: [["lg-act", "happening now"], ["lg-done", "works"], ["lg-out", "fails"], ["lg-cmp", "idle"]],
    build() {
        const f = (note, lbState, nodeState, lb, node, msg, dir, state) => ({
            note,
            stage: svgHTML(340, 190,
                boxHTML(10, 20, 130, 44, "Load balancer", lbState, lb) +
                boxHTML(200, 20, 130, 44, "Node.js", nodeState, node) +
                (dir ? arrowHTML(dir > 0 ? 20 : 320, 130, dir > 0 ? 320 : 20, 130, state) : "") +
                capHTML(170, 115, msg)),
        });
        return [
            f("The ALB keeps connections to the server open and reuses them.", "n-done", "n-done", "idle limit 60 s", "idle limit 5 s", "one open connection"),
            f("A request travels over that connection and gets its answer. All is well.", "n-act", "n-act", "idle limit 60 s", "idle limit 5 s", "GET /orders", 1, "e-done"),
            f("Traffic is low, so the connection sits idle. Both timers count.", "n-cmp", "n-cmp", "idle 4.99 s", "idle 4.99 s", "nothing is sent"),
            f("At that moment the ALB sends a request: by its own 60 s rule the connection is fine.", "n-act", "n-cmp", "sends request", "idle 5.00 s", "GET /orders", 1, "e-act"),
            f("Node's 5 s timer fires and it closes the socket while the request is still on the way.", "n-cmp", "n-out", "waiting", "closes socket", "request in flight", 1, "e-act"),
            f("The request hits a closed connection and gets a reset. The application never sees it, so no log line.", "n-cmp", "n-out", "waiting", "no request seen", "RST", -1, "e-act"),
            f("The ALB can only answer <b>502</b> to the user.", "n-out", "n-idle", "returns 502", "log is empty", "502 to the user"),
            f("Fix: set <code>keepAliveTimeout = 65_000</code> and <code>headersTimeout = 66_000</code>. The receiver now waits longer than the sender.", "n-idle", "n-act", "idle limit 60 s", "idle limit 65 s", "change the server"),
            f("Now the ALB closes an idle connection first, at 60 s, so it never reuses a socket the server is closing.", "n-done", "n-done", "closes at 60 s", "keeps 65 s", "no race"),
            f("<b>Conclusion.</b> The side that receives requests must keep idle connections longer than the side that sends them, at every hop of the chain.", "n-done", "n-done", "sender: shorter", "receiver: longer", "CDN to app: same rule"),
        ];
    },
};

VIZ["q-18-int64-rounding"] = {
    title: "Where a 64-bit id changes",
    legend: [["lg-act", "current step"], ["lg-done", "correct"], ["lg-out", "wrong"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (note, back, wire, web) => ({
            note,
            stage: panesHTML([
                { title: "backend (int64)", items: back },
                { title: "JSON text", items: wire, empty: "not sent", stack: true },
                { title: "browser", items: web, empty: "nothing yet" },
            ]),
        });
        const good = "9007199254740993", bad = "9007199254740992";
        return [
            f("The gRPC service returns <code>order_id</code> as int64. The backend log is correct.", [it(good, "is-act")], [], []),
            f("The JSON step writes it as a number. The text is still exact.", [it(good, "is-done")], [it(good, "is-act")], []),
            f("A JavaScript number has 53 bits for the integer part. The largest safe integer is <code>9007199254740991</code>.", [it(good, "is-done")], [it(good)], [it("max safe ...991", "is-act")]),
            f("<code>JSON.parse</code> rounds silently: the value becomes <code>9007199254740992</code>.", [it(good, "is-done")], [it(good)], [it(bad, "is-out")]),
            f("Opening the order sends the rounded id, which does not exist: <b>404</b>.", [it("id not found", "is-out")], [it(good)], [it(bad, "is-out"), it("404", "is-out")]),
            f("A Python client reads the same JSON exactly. So the backend is not wrong; the JSON step for the browser is.", [it(good, "is-done")], [it(good)], [it("Python: ...993", "is-done"), it("JS: ...992", "is-out")]),
            f("Fix: send the id as a <b>string</b>. The official Protobuf JSON mapping already does this for int64.", [it(good, "is-done")], [it('"' + good + '"', "is-act")], []),
            f("The browser keeps every digit of the string.", [it(good, "is-done")], [it('"' + good + '"')], [it('"' + good + '"', "is-done")]),
            f("<b>Conclusion.</b> Send 64-bit ids as strings and treat ids as opaque. For amounts use integer minor units and keep them below 2^53.", [it("int64 id", "is-done")], [it("string id", "is-done")], [it("exact id", "is-done")]),
        ];
    },
};

VIZ["q-19-rename-field"] = {
    title: "Rename a field with expand and contract",
    legend: [["lg-act", "changing now"], ["lg-done", "on the new field"], ["lg-cmp", "old field still used"], ["lg-idle", "removed"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (note, schema, producer, consumers) => ({
            note,
            stage: panesHTML([
                { title: "schema", items: schema, stack: true },
                { title: "producers write", items: producer, stack: true },
                { title: "14 teams read", items: consumers },
            ]),
        });
        const oldR = it("14 on user_name", "is-cmp");
        const newR = it("14 on full_name", "is-done");
        return [
            f("<code>user_name</code> must become <code>full_name</code>. 14 teams read the topic, so an in-place rename breaks them.", [it("user_name")], [it("user_name")], [oldR]),
            f("<b>Deploy 1, expand:</b> add <code>full_name</code> to the schema as an optional field.", [it("user_name"), it("full_name (optional)", "is-act")], [it("user_name")], [oldR]),
            f("Producers now write <b>both</b> fields. Old readers see no change.", [it("user_name"), it("full_name (optional)")], [it("user_name", "is-cmp"), it("full_name", "is-act")], [oldR]),
            f("<b>Deploy 2, migrate:</b> teams switch to <code>full_name</code> one by one.", [it("user_name"), it("full_name")], [it("user_name", "is-cmp"), it("full_name", "is-done")], [it("some on full_name", "is-act"), it("rest on user_name", "is-cmp")]),
            f("When replaying old records, a reader falls back to <code>user_name</code>, because those records lack the new field.", [it("user_name"), it("full_name")], [it("user_name", "is-cmp"), it("full_name", "is-done")], [newR, it("fallback: user_name", "is-act")]),
            f("Metrics confirm that no reader depends on <code>user_name</code> any more.", [it("user_name"), it("full_name", "is-done")], [it("user_name", "is-cmp"), it("full_name", "is-done")], [newR, it("old readers: 0", "is-act")]),
            f("Wait until retention has aged out the old records.", [it("user_name"), it("full_name", "is-done")], [it("user_name", "is-cmp"), it("full_name", "is-done")], [newR, it("old records gone", "is-act")]),
            f("<b>Deploy 3, contract:</b> stop writing <code>user_name</code> and reserve its tag.", [it("old tag reserved", "is-act"), it("full_name", "is-done")], [it("full_name", "is-done")], [newR]),
            f("<b>Conclusion.</b> Expand, migrate, contract: no moment has a reader without its field. Renaming only in the <code>.proto</code> is safe only if all 14 teams read binary.", [it("full_name", "is-done")], [it("full_name", "is-done")], [newR, it("zero downtime", "is-done")]),
        ];
    },
};

VIZ["q-20-sunset-v1"] = {
    title: "Retiring /v1/orders safely",
    legend: [["lg-act", "current step"], ["lg-done", "done"], ["lg-out", "fails"], ["lg-cmp", "still on v1"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (note, v1, owners, signals) => ({
            note,
            stage: panesHTML([
                { title: "/v1/orders", items: v1 },
                { title: "partners behind the keys", items: owners, empty: "unknown", stack: true },
                { title: "signals", items: signals, empty: "none", stack: true },
            ]),
        });
        const on = it("3% of traffic", "is-cmp");
        return [
            f("3% of traffic still calls v1, and nobody knows which partners own those keys.", [on], [], []),
            f("<b>Attribute first:</b> record an API key or client ID for every v1 request in metrics and logs.", [on], [it("keys counted", "is-act")], [it("metrics + logs", "is-act")]),
            f("Map the keys to account owners, so there is someone to contact.", [on], [it("owners mapped", "is-act")], [it("metrics + logs")]),
            f("Add <code>Deprecation</code>, <code>Sunset</code> and <code>Link</code> headers to every v1 response.", [on], [it("owners mapped")], [it("3 headers", "is-act")]),
            f("Email the owners 90 days out.", [on], [it("notice: 90 days", "is-act")], [it("3 headers")]),
            f("Remind them 60 and then 30 days out.", [on], [it("notice: 60 days", "is-done"), it("notice: 30 days", "is-act")], [it("3 headers")]),
            f("Run an announced 15-minute <b>scream test</b> in business hours: v1 returns <code>410 Gone</code> with a migration link.", [it("410 Gone, 15 min", "is-out")], [it("owners notified", "is-done")], [it("migration link", "is-act")]),
            f("Forgotten scripts fail while engineers are awake. Their owners show up and can be helped.", [it("v1 back on", "is-cmp")], [it("hidden script found", "is-act")], [it("complaint arrives", "is-act")]),
            f("Once they have moved, disable v1 for good.", [it("disabled", "is-done")], [it("moved to new API", "is-done")], [it("sunset date", "is-done")]),
            f("<b>Conclusion.</b> Attribute, warn, then scream test: you cannot retire what you cannot name, and a short planned failure is better than a surprise permanent one.", [it("v1 retired", "is-done")], [it("no one surprised", "is-done")], [it("90/60/30 notice", "is-done")]),
        ];
    },
};

VIZ["q-21-offset-vs-cursor"] = {
    title: "Why paging by offset repeats rows",
    legend: [["lg-act", "being read"], ["lg-done", "already shown"], ["lg-out", "shown twice or skipped"], ["lg-cmp", "new row"]],
    build() {
        const list = (arr, marks, label) => `<div>${esc(label)}</div>` + [0, 6].map((from) => {
            const row = arr.slice(from, from + 6);
            const m = {};
            row.forEach((v, i) => { if (marks[v]) m[i] = marks[v]; });
            /* number the positions across both rows, so they match the offset */
            return row.length ? cellsHTML(row, m).replace(/(class="cell-idx">)(\d+)/g, (all, tag, i) => tag + (from + Number(i))) : "";
        }).join("");
        const base = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
        const more = [11, ...base];
        const del = base.filter((v) => v !== 9);
        const g = (vals, cls) => Object.fromEntries(vals.map((v) => [v, cls]));
        const p1 = g([10, 9, 8], "is-done");
        return [
            { stage: list(base, {}, "orders, newest first"), note: "Ten orders, newest first. We use pages of 3 to keep it small; the app uses 50." },
            { stage: list(base, g([10, 9, 8], "is-act"), "page 1: offset 0"), note: "Page 1 returns <code>10, 9, 8</code>." },
            { stage: list(more, { ...p1, 11: "is-cmp" }, "order 11 arrives"), note: "A new order arrives at the top. Every older row moves down one position." },
            { stage: list(more, { ...p1, 11: "is-cmp", 8: "is-out", 7: "is-act", 6: "is-act" }, "page 2: skip 3"), note: "Page 2 skips 3 rows from the <b>new</b> top and returns <code>8, 7, 6</code>. Order 8 is shown twice." },
            { stage: list(base, p1, "again: page 1 shown"), note: "Now the other case. Page 1 again showed <code>10, 9, 8</code>." },
            { stage: list(del, g([10, 8], "is-done"), "order 9 deleted"), note: "Order 9 is deleted, so every later row moves up one position." },
            { stage: list(del, { ...g([10, 8], "is-done"), 7: "is-out", 6: "is-act", 5: "is-act", 4: "is-act" }, "page 2: skip 3"), note: "Skipping 3 returns <code>6, 5, 4</code>. Order 7 is never shown, without any error." },
            { stage: list(more, { ...p1, 11: "is-cmp" }, "cursor = 8, new order 11"), note: "Cursor paging instead: remember the last id shown, <code>8</code>. Order 11 has arrived again." },
            { stage: list(more, { ...p1, 11: "is-cmp", ...g([7, 6, 5], "is-act") }, "3 orders older than 8"), note: "Ask for 3 orders older than <code>8</code>: the answer is <code>7, 6, 5</code>. No repeat and no gap." },
            { stage: list(more, { ...g([10, 9, 8, 7, 6, 5], "is-done"), 11: "is-cmp" }, "next cursor = 5"), note: "<b>Conclusion.</b> Offsets count from a moving top; a cursor anchors to a row. Sort by <code>(created_at, id)</code>, return an opaque <code>next_cursor</code>, and give up page numbers." },
        ];
    },
};

VIZ["q-22-modulo-remap"] = {
    title: "Adding a fifth cache node",
    legend: [["lg-act", "key being checked"], ["lg-done", "stays"], ["lg-out", "moves"], ["lg-cmp", "compared"]],
    build() {
        const keys = (from, n, cls, top) => cellsHTML(Array.from({ length: n }, (_, i) => from + i),
            Object.fromEntries(Array.from({ length: n }, (_, i) => [i, cls(from + i)])), top ? { 0: top } : {})
            .replace(/<div class="cell-idx">\d+<\/div>/g, "");
        const grid = (upto) => [0, 5, 10, 15].map((from) => keys(from, 5, (h) => (h < upto ? (h % 4 === h % 5 ? "is-done" : "is-out") : "is-dim"))).join("");
        const one = (h) => panesHTML([
            { title: `hash = ${h}, 4 nodes`, items: [{ text: `${h} % 4 = node ${h % 4}`, cls: "is-cmp" }] },
            { title: `hash = ${h}, 5 nodes`, items: [{ text: `${h} % 5 = node ${h % 5}`, cls: h % 4 === h % 5 ? "is-done" : "is-out" }] },
        ]);
        return [
            { stage: panesHTML([{ title: "cache nodes", items: ["a", "b", "c", "d"] }, { title: "hit rate", items: [{ text: "95%", cls: "is-done" }] }]), note: "Four cache nodes pick a key's node with <code>hash(key) % N</code>. The hit rate is 95%." },
            { stage: panesHTML([{ title: "cache nodes", items: ["a", "b", "c", "d", { text: "e (new)", cls: "is-act" }] }, { title: "N", items: [{ text: "4 to 5", cls: "is-act" }] }]), note: "At noon a fifth node joins. <code>N</code> changes from 4 to 5 for every key." },
            { stage: one(2), note: "Take a hash of 2. Both remainders are 2, so this key stays and still hits." },
            { stage: one(7), note: "A hash of 7 goes from node 3 to node 2. That node has never seen the key: a miss." },
            { stage: grid(5), note: "Small hashes 0 to 4: the first four stay, but 4 moves." },
            { stage: grid(10), note: "Hashes 5 to 9 all move." },
            { stage: grid(20), note: "Over 20 hashes only 4 stay. 16 of 20, or <b>80%</b>, move, so the misses hit the database and it nearly dies." },
            { stage: panesHTML([{ title: "measured on 10,000 keys", items: [{ text: "hash % N: 0.7975", cls: "is-out" }] }, { title: "hit rate", items: [{ text: "about 20%", cls: "is-out" }] }]), note: "The measured run agrees: <code>0.7975</code> of the keys move, and the hit rate falls from 95% to about 20%." },
            { stage: panesHTML([{ title: "consistent hash ring", items: [{ text: "only e takes keys", cls: "is-act" }, { text: "a b c d keep rest", cls: "is-done" }] }]), note: "On a ring, each node owns arcs. The new node takes only the keys that now belong to it." },
            { stage: panesHTML([{ title: "keys that move", items: [{ text: "hash % N: 0.7975", cls: "is-out" }, { text: "ring: 0.2182", cls: "is-done" }] }]), note: "<b>Conclusion.</b> A ring moves about 1/5 of keys instead of 4/5. Still add nodes at a quiet time, one by one, and coalesce requests to protect the database." },
        ];
    },
};

VIZ["q-23-place-rules"] = {
    title: "Where does each rule belong?",
    legend: [["lg-act", "rule being placed"], ["lg-done", "placed"]],
    build() {
        const names = ["gateway", "BFF", "mesh", "service"];
        const placed = [
            ["a: valid token", 0, "<b>(a)</b> A valid token is the same check for every route, so the <b>gateway</b> rejects bad requests before they reach your network. Services still check the token was made for them."],
            ["b: own orders", 3, "<b>(b)</b> Only the order service knows who owns order 7. Keep it in the <b>service</b>; at the gateway, internal callers and new routes could walk around it."],
            ["c: home screen", 1, "<b>(c)</b> Combining order, invoice and delivery changes with the screen. It goes in the <b>BFF</b>, owned by the screen's team."],
            ["d: 600 per min", 0, "<b>(d)</b> 600 requests per minute per API key is about the outside caller and needs a shared counter: <b>gateway</b>."],
            ["e: who may pay", 2, "<b>(e)</b> Only checkout may call payments: a <b>mesh</b> policy on workload identity. For money, a second check in the service helps."],
            ["f: retry once", 2, "<b>(f)</b> One retry of a failed read goes in the <b>mesh</b> or the client library, never both. The service must say which reads are safe."],
        ];
        const stage = (count, act) => panesHTML(names.map((title, i) => ({
            title,
            stack: true,
            empty: "no rules",
            items: placed.slice(0, count).map((p, k) => ({ p, k })).filter((x) => x.p[1] === i).map((x) => ({ text: x.p[0], cls: x.k === act ? "is-act" : "is-done" })),
        })));
        return [
            { stage: stage(0, -1), note: "Six rules, four homes. Ask for each: who has to change it, and what must they know?" },
            ...placed.map((p, i) => ({ stage: stage(i + 1, i), note: p[2] })),
            { stage: stage(6, -1) + panesHTML([{ title: "test", items: [{ text: "needs business data? service", cls: "is-act" }] }]), note: "A test for hard cases: if the rule needs business data, it belongs in the service." },
            { stage: stage(6, -1), note: "<b>Conclusion.</b> Place each rule where the knowledge lives: edge checks in the gateway, screen shaping in the BFF, service-to-service policy in the mesh, ownership in the service." },
        ];
    },
};

/* ---- question animations, batch 3 ---- */

VIZ["q-24-ssrf-redirect"] = {
    title: "How a URL string check is bypassed, and the network fix",
    legend: [["lg-act", "this step"], ["lg-done", "safe"], ["lg-out", "bypassed or blocked"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (url, worker, meta, note) => ({
            stage: panesHTML([
                { title: "user's webhook URL", items: url },
                { title: "webhook worker", items: worker, empty: "idle" },
                { title: "metadata 169.254.169.254", items: meta, empty: "not contacted" },
            ]),
            note,
        });
        const creds = it("IAM role credentials");
        return [
            f([it("https://...", "is-act")], [], [creds],
                "The check accepts a URL that starts with <code>https://</code> and does not contain <code>localhost</code> or <code>169.254.169.254</code>."),
            f([it("https://evil.example", "is-act")], [it("string check: pass", "is-act")], [creds],
                "The tester registers <code>https://evil.example</code>. The text looks harmless, so it passes."),
            f([it("https://evil.example")], [it("request sent", "is-act")], [creds],
                "The worker calls the URL. The check only read the first address, not where the request will end up."),
            f([it("302 to http://169.254.169.254", "is-out")], [it("follows redirect", "is-out")], [creds],
                "The server answers with a <code>302</code> redirect to <code>http://169.254.169.254</code>. The worker follows it without a new check."),
            f([it("302 redirect")], [it("has the credentials", "is-out")], [it("credentials read", "is-out")],
                "The metadata service returns the IAM role credentials. The tester reads them."),
            f([it("http://2852039166/", "is-out"), it("DNS A-record to 169.254", "is-out")], [it("string check: pass", "is-out")], [creds],
                "Other ways in: a decimal or IPv6 form of the IP, or a domain whose DNS record points to it. Matching strings cannot list them all."),
            f([it("any URL")], [it("isolated egress subnet", "is-done")], [it("no route", "is-done")],
                "<b>Fix at the network layer.</b> Run the workers in an isolated egress subnet or proxy with no route to VPC or metadata IPs."),
            f([it("302 redirect", "is-out")], [it("redirects off", "is-done")], [it("no route", "is-done")],
                "Turn off automatic redirects, or check every hop again."),
            f([it("evil.example")], [it("check resolved IP", "is-done"), it("then open socket", "is-done")], [it("IMDSv2 enforced", "is-done")],
                "Check the resolved IP right before opening the socket, and enforce <code>IMDSv2</code> on cloud instances."),
            f([it("any URL")], [it("isolated egress", "is-done")], [it("unreachable", "is-done")],
                "<b>Conclusion.</b> Do not trust a string check against SSRF. Make the internal address unreachable from the worker, and check where each request really goes."),
        ];
    },
};
VIZ["q-25-hedge-budget"] = {
    title: "A fixed hedge delay doubles load in an incident",
    legend: [["lg-act", "this step"], ["lg-done", "capped"], ["lg-out", "overload"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (day, delay, calls, note) => ({
            stage: panesHTML([
                { title: "shard latency", items: day },
                { title: "hedge rule", items: delay },
                { title: "shard calls per 100 requests", items: calls },
            ]),
            note,
        });
        const fixed = it("after 40 ms");
        return [
            f([it("normal day"), it("p95 = 40 ms")], [it("fixed 40 ms", "is-act")], [it("100 first calls")],
                "Hedging sends a second copy when a call takes longer than <code>40 ms</code>, the p95 of a normal day."),
            f([it("95% under 40 ms", "is-done")], [fixed], [it("100 first calls"), it("+ 5 hedges", "is-act")],
                "On a normal day only 5% of the calls pass 40 ms. The load on the shards is x 1.05."),
            f([it("incident", "is-out"), it("p50 = 300 ms", "is-out")], [fixed], [it("100 first calls")],
                "Every shard becomes slow. The median is now <code>300 ms</code>."),
            f([it("p50 = 300 ms", "is-out")], [it("nearly all pass 40 ms", "is-out")], [it("100 first calls"), it("+ 100 hedges", "is-out")],
                "Nearly 100% of the calls pass the 40 ms mark, and each one sends a second copy."),
            f([it("shards even slower", "is-out")], [fixed], [it("200 calls: x 2.00", "is-out")],
                "The shards get twice the load because they are slow, and this makes them slower."),
            f([it("p50 = 300 ms", "is-out")], [it("budget: 5%", "is-act")], [it("100 first calls"), it("at most 5 hedges", "is-done")],
                "<b>Add a hedge budget.</b> Hedges are allowed for at most 5% of recent requests. When it is used up, no hedge is sent."),
            f([it("p95 of last minute", "is-done")], [it("moving threshold", "is-act")], [it("at most 105", "is-done")],
                "Recompute p95 from the last minute. A constant copied from a dashboard goes out of date."),
            f([it("503 overloaded", "is-out")], [it("hedging off", "is-done")], [it("100 calls", "is-done")],
                "If a server answers <code>503</code> or <code>RESOURCE_EXHAUSTED</code>, switch hedging off. A second copy is the wrong answer."),
            f([it("one slow replica", "is-done"), it("slow fleet", "is-out")], [it("hedge only the first")], [it("capped load", "is-done")],
                "<b>Conclusion.</b> Hedging helps against one slow replica, never against a fleet that is slow as a whole. Always cap it with a budget."),
        ];
    },
};
VIZ["q-26-pool-queue"] = {
    title: "A slow database turns the pool into an endless queue",
    legend: [["lg-act", "changed now"], ["lg-done", "healthy"], ["lg-out", "failing"]],
    build() {
        const f = (vals, marks, note) => ({
            stage: dataGridHTML([["measure", "value"], ["query time", vals[0]], ["connections needed", vals[1]], ["pool size", vals[2]], ["served per s", vals[3]], ["waiting", vals[4]]], { "0,0": "is-head", "0,1": "is-head", ...marks }),
            note,
        });
        return [
            f(["50 ms", "40", "100", "800", "0"], { "2,1": "is-done", "4,1": "is-done" },
                "800 requests per second, each holding a connection for 50 ms: <code>800 x 0.05 = 40</code> connections. A pool of 100 is fine."),
            f(["500 ms", "?", "100", "?", "0"], { "1,1": "is-out" },
                "The database slows down to <code>500 ms</code> per query."),
            f(["500 ms", "400", "100", "?", "0"], { "2,1": "is-out" },
                "Now <code>800 x 0.50 = 400</code> connections are needed. The pool has 100."),
            f(["500 ms", "400", "100", "200", "600 / s more"], { "4,1": "is-out", "5,1": "is-act" },
                "It serves <code>100 / 0.50 = 200</code> requests per second. The other 600 each second wait in the pool's queue."),
            f(["500 ms", "400", "100", "200", "6,000 (10 s)"], { "5,1": "is-out" },
                "After 10 seconds 6,000 requests wait. The newest needs 30 seconds to get a connection. Its caller is gone by then."),
            f(["even slower", "400", "400", "under 800", "moves into DB"], { "3,1": "is-act", "1,1": "is-out", "5,1": "is-out" },
                "A pool of 400 only moves the queue into the database: more lock waits and context switches, so queries get slower still."),
            f(["500 ms", "400", "100", "200", "max 200"], { "5,1": "is-act" },
                "<b>Bound the queue.</b> At 200 per second and a 1 s deadline, at most 200 waiting requests make sense."),
            f(["500 ms", "400", "100", "200", "rest get 503"], { "5,1": "is-done" },
                "Refuse the rest at once with <code>503</code> and <code>Retry-After</code>. Keep checkout, and drop recommendations and exports first."),
            f(["500 ms", "400", "100", "200", "wait max 200 ms"], { "5,1": "is-act" },
                "Give the pool wait its own limit, for example <code>200 ms</code>, separate from the query timeout. This number shows the problem first."),
            f(["find the cause", "400", "100", "200", "bounded"], { "1,1": "is-act", "5,1": "is-done" },
                "<b>Conclusion.</b> A bigger pool cannot add database capacity. Bound the queue, refuse early, then find out why the query takes 500 ms."),
        ];
    },
};
VIZ["q-27-crash-retry"] = {
    title: "Retry after a crash between the charge and the save",
    legend: [["lg-act", "this step"], ["lg-done", "completed"], ["lg-out", "crash or rejected"]],
    build() {
        const f = (t, row, stripe, reply, marks, note) => ({
            stage: dataGridHTML([["item", "state"], ["time", t], ["key row", row], ["Stripe", stripe], ["client gets", reply]], { "0,0": "is-head", "0,1": "is-head", ...marks }),
            note,
        });
        return [
            f("0 s", "no row", "no charge", "-", {},
                "The client sends a payment with an <code>Idempotency-Key</code>. The local table has no row for it."),
            f("0 s", "IN_PROGRESS", "no charge", "-", { "2,1": "is-act" },
                "The handler saves the key as <code>IN_PROGRESS</code> with a <b>30 s lease</b>."),
            f("0 s", "IN_PROGRESS", "charged ch_...", "-", { "3,1": "is-act" },
                "Stripe charges the card."),
            f("0 s", "IN_PROGRESS", "charged ch_...", "no answer", { "4,1": "is-out", "2,1": "is-out" },
                "The handler crashes before it saves <code>COMPLETED</code>. The row stays <code>IN_PROGRESS</code>."),
            f("5 s", "IN_PROGRESS", "charged ch_...", "409 Retry-After", { "1,1": "is-act", "4,1": "is-out" },
                "The client retries. The lease is still valid, so it gets <code>409</code> with <code>Retry-After</code>. Stripe is not called."),
            f("after 30 s", "lease ended", "charged ch_...", "-", { "1,1": "is-act", "2,1": "is-act" },
                "The lease ends. The next retry is allowed to take the row over."),
            f("after 30 s", "taken over", "same key sent", "-", { "2,1": "is-act", "3,1": "is-act" },
                "The retry takes over and calls Stripe again with the <b>exact same</b> <code>Idempotency-Key</code>."),
            f("after 30 s", "taken over", "same ch_...", "-", { "3,1": "is-done" },
                "Stripe recognizes the key and returns the original <code>ch_...</code> charge. The card is not charged again."),
            f("after 30 s", "COMPLETED", "one charge", "200 OK", { "2,1": "is-done", "3,1": "is-done", "4,1": "is-done" },
                "<b>Conclusion.</b> The handler saves <code>COMPLETED</code> and returns <code>200 OK</code>. The lease lets a retry finish the work, and the shared key stops a second charge."),
        ];
    },
};
VIZ["q-28-liveness-redis"] = {
    title: "A liveness probe on Redis takes down all 40 pods",
    legend: [["lg-act", "this step"], ["lg-done", "healthy"], ["lg-out", "failing"]],
    build() {
        const f = (redis, probe, pods, podCls, redisCls, probeCls, note) => ({
            stage: panesHTML([
                { title: "Redis", items: [{ text: redis, cls: redisCls }] },
                { title: "livenessProbe", items: [{ text: probe, cls: probeCls }] },
                { title: "40 API pods", items: [{ text: pods, cls: podCls }] },
            ]),
            note,
        });
        return [
            f("up", "pings Redis", "40 serving", "is-done", "is-done", "",
                "A stateless API runs 40 pods. Each pod's <code>livenessProbe</code> pings Redis."),
            f("failover (10 s)", "pings Redis", "40 serving", "", "is-out", "",
                "Redis starts a 10-second failover."),
            f("failover (10 s)", "fails on all", "40 unhealthy", "is-out", "is-out", "is-out",
                "All 40 probes fail together, although the API processes themselves are fine."),
            f("failover (10 s)", "fails on all", "40 killed", "is-out", "is-out", "is-out",
                "Kubernetes kills all 40 pods at the same time."),
            f("recovered", "pings Redis", "40 cold starts", "is-act", "is-done", "",
                "The pods restart. 40 cold processes hit the database and Redis at once and use up the CPU."),
            f("recovered", "startup fails", "CrashLoopBackOff", "is-out", "is-done", "is-out",
                "Startup probes fail again and again. The pods stay down for 8 minutes after Redis recovered."),
            f("up", "local only", "40 serving", "is-done", "is-done", "is-act",
                "<b>Fix.</b> Liveness checks only the local process event loop. Redis is removed from it."),
            f("failover (10 s)", "passes", "40 still alive", "is-done", "is-out", "is-done",
                "In the next failover the probes pass, so no pod is killed."),
            f("failover (10 s)", "passes", "breaker + fallback", "is-act", "is-out", "is-done",
                "The API handles the missing Redis itself, with a circuit breaker and a fallback."),
            f("recovered", "passes", "40 serving", "is-done", "is-done", "is-done",
                "<b>Conclusion.</b> A liveness probe answers only one question: would a restart help? A shared dependency in it can kill the whole fleet."),
        ];
    },
};
VIZ["q-29-idle-consumers"] = {
    title: "12 partitions cannot feed 24 consumers",
    legend: [["lg-act", "owns a partition"], ["lg-done", "parallel work"], ["lg-out", "idle"]],
    build() {
        const pods = (from) => Array.from({ length: 6 }, (_, i) => `pod ${from + i}`);
        const f = (rows, lag, note) => {
            const marks = {};
            const grid = rows.map(([from, cls], r) => {
                for (let c = 0; c < 6; c++) marks[`${r},${c}`] = cls;
                return pods(from);
            });
            return { stage: dataGridHTML(grid, marks) + panesHTML([{ title: "consumer lag", items: [lag] }]), note };
        };
        const grow = { text: "growing", cls: "is-out" };
        return [
            f([[1, ""], [7, ""]], grow,
                "A topic has <b>12 partitions</b> and 12 consumer pods. The lag grows steadily."),
            f([[1, "is-act"], [7, "is-act"]], grow,
                "In a consumer group each partition has exactly one owner, so each of the 12 pods owns one."),
            f([[1, "is-act"], [7, "is-act"], [13, ""], [19, ""]], grow,
                "The team scales to 24 pods."),
            f([[1, "is-act"], [7, "is-act"], [13, "is-out"], [19, "is-out"]], grow,
                "No partition is left. Pods 13 to 24 are idle, and the lag keeps growing."),
            f([[1, "is-act"], [7, "is-act"]], { text: "add partitions?", cls: "is-cmp" },
                "Option 1: add partitions. Be careful: it changes which partition a key goes to, so order for in-flight events can break."),
            f([[1, "is-done"], [7, "is-done"]], { text: "work split by key", cls: "is-cmp" },
                "Option 2: inside each pod, give records to parallel workers by key, so records of one key stay in order."),
            f([[1, "is-done"], [7, "is-done"]], { text: "commit without gaps", cls: "is-act" },
                "Commit an offset only when every record before it is finished."),
            f([[1, "is-done"], [7, "is-done"]], { text: "batched I/O", cls: "is-act" },
                "Option 3: make each record cheaper, with batching and better I/O."),
            f([[1, "is-done"], [7, "is-done"]], { text: "12 pods busy", cls: "is-done" },
                "<b>Conclusion.</b> The partition count caps the parallelism of a consumer group. Beyond it, add work per pod or partitions, not pods."),
        ];
    },
};
VIZ["q-30-commit-offset"] = {
    title: "Committing only up to the first gap",
    legend: [["lg-act", "just finished"], ["lg-done", "finished"], ["lg-cmp", "in progress"], ["lg-out", "lost"]],
    build() {
        const f = (cls, commit, commitCls, note) => ({
            stage: dataGridHTML([["100", "101", "102", "103", "104"]], Object.fromEntries(cls.map((c, i) => [`0,${i}`, c]))) +
                panesHTML([{ title: "committed offset", items: [{ text: commit, cls: commitCls }] }]),
            note,
        });
        const c = "is-cmp", d = "is-done", a = "is-act", o = "is-out";
        return [
            f([c, c, c, c, c], "100", "",
                "Records 100 to 104 are with parallel workers. The committed offset <code>100</code> means: everything before 100 is done."),
            f([c, c, c, a, c], "100", "",
                "103 finishes first. 100 is still running, so the safe offset stays <code>100</code>."),
            f([c, c, c, d, a], "100", "",
                "104 finishes. The safe offset is still <code>100</code>."),
            f([o, o, o, d, d], "105 (wrong)", o,
                "Committing the newest finished one (105) also declares 100 to 102 done. A crash now loses them with no error."),
            f([a, c, c, d, d], "101", a,
                "Back to the safe way. 100 finishes, so the commit moves to <code>101</code>."),
            f([d, c, a, d, d], "101", "",
                "102 finishes, but 101 is a gap. The commit stays at <code>101</code>."),
            f([d, a, d, d, d], "105", d,
                "101 finishes. No gap is left, so the commit jumps to <code>105</code>."),
            f([d, c, d, d, d], "101 after crash", o,
                "Had the process crashed while 101 was running, the finished 102 to 104 would run again. That is at-least-once, so handlers must be idempotent."),
            f([d, d, d, d, d], "105", d,
                "<b>Conclusion.</b> Commit only up to the first unfinished record. Limit how far ahead you work, and send a stuck record to a retry topic."),
        ];
    },
};
VIZ["q-31-write-backpressure"] = {
    title: "What write() returning false is telling you",
    legend: [["lg-act", "this step"], ["lg-done", "within limit"], ["lg-out", "over limit"]],
    build() {
        const f = (n, src, ans, note) => ({
            stage: cellsHTML(Array.from({ length: 6 }, (_, i) => (i < n ? "x" : "")), Object.fromEntries(Array.from({ length: n }, (_, i) => [i, i < 3 ? "is-done" : "is-out"]))) +
                panesHTML([{ title: "source", items: [src] }, { title: "write() answer", items: [ans] }]),
            note,
        });
        const run = { text: "reading", cls: "is-act" };
        const yes = { text: "true", cls: "is-done" };
        const no = { text: "false", cls: "is-out" };
        return [
            f(0, run, { text: "no write yet" },
                "A slow client with <code>highWaterMark: 3</code>: it says full from 3 bytes on. The source reads fast."),
            f(1, run, yes, "First 1-byte chunk: buffered 1. <code>write()</code> returns <code>true</code>."),
            f(2, run, yes, "Second chunk: buffered 2. Still <code>true</code>."),
            f(3, run, no, "Third chunk: buffered 3. <code>write()</code> returns <code>false</code>, meaning please wait."),
            f(4, run, no, "The code ignores the answer and writes again. <code>write()</code> never blocks, so the chunk goes into memory."),
            f(6, run, no, "After six writes, 6 bytes are buffered. With a 10 GB export and a phone at 1 MB per second, the process grows to 4 GB and dies."),
            f(3, { text: "paused", cls: "is-cmp" }, no,
                "<b>Fix:</b> <code>await pipeline(source, client)</code>. When the client is full, it stops reading the source."),
            f(1, run, yes, "The client drains its buffer, and <code>pipeline</code> reads on. The buffer never holds more than 3."),
            f(3, { text: "paused again", cls: "is-cmp" }, no,
                "<b>Conclusion.</b> Respect the full signal. <code>pipeline()</code> pauses the source, passes errors on and closes both sides."),
        ];
    },
};
VIZ["q-32-slot-wal"] = {
    title: "A stopped connector makes Postgres keep its WAL",
    legend: [["lg-act", "this step"], ["lg-done", "healthy"], ["lg-out", "failing"]],
    build() {
        const f = (kafka, slot, wal, db, note) => ({
            stage: panesHTML([
                { title: "Kafka", items: [kafka] },
                { title: "replication slot", items: [slot] },
                { title: "WAL kept on disk", items: wal, empty: "very little" },
                { title: "Postgres", items: [db] },
            ]),
            note,
        });
        const it = (text, cls) => ({ text, cls });
        const up = it("up", "is-done"), down = it("down", "is-out"), ok = it("running", "is-done");
        const w = (n) => Array.from({ length: n }, (_, i) => it(`hours ${2 * i}-${2 * i + 2}`, "is-cmp"));
        return [
            f(up, it("advancing", "is-done"), [], ok,
                "Debezium reads the WAL through a replication slot and publishes to Kafka. The slot position keeps moving, so old WAL is removed."),
            f(down, it("advancing", "is-act"), [], ok, "Kafka has an outage. Debezium cannot publish."),
            f(down, it("stuck", "is-out"), [], ok, "Debezium stops advancing the slot position (the LSN)."),
            f(down, it("stuck", "is-out"), w(1), ok,
                "Postgres keeps every WAL segment from that point, so that Debezium misses nothing."),
            f(down, it("stuck", "is-out"), w(3), ok,
                "After 6 hours all that WAL is still there. Table sizes barely grew, but the disk fills."),
            f(down, it("stuck", "is-out"), w(3), it("No space left", "is-out"), "The disk is full and the primary database crashes."),
            f(down, it("max_slot_wal_keep_size", "is-act"), w(2), ok,
                "<b>Fix.</b> Set <code>max_slot_wal_keep_size</code>. It limits how much WAL a slot may hold."),
            f(down, it("invalidated", "is-out"), [], ok,
                "Above that size the slot is invalidated and the WAL is freed. The connector is lost, but the database lives."),
            f(up, it("new slot", "is-act"), [], ok, "Follow the runbook: drop the lost slot and take a new snapshot."),
            f(up, it("lag alert set", "is-done"), [], ok,
                "<b>Conclusion.</b> A slot keeps WAL for as long as its reader is stuck. Cap it, and alert on retained bytes well before the limit."),
        ];
    },
};
VIZ["q-33-rebuild-read-model"] = {
    title: "Rebuild the search index beside the old one",
    legend: [["lg-act", "this step"], ["lg-done", "correct, serving"], ["lg-out", "wrong prices"], ["lg-cmp", "building"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (search, v1, v2, note) => ({
            stage: panesHTML([
                { title: "searches go to", items: [search] },
                { title: "index v1", items: v1, empty: "deleted" },
                { title: "orders-search-v2", items: v2, empty: "not created" },
            ]),
            note,
        });
        const s1 = it("v1", "is-cmp"), bad = [it("prices without tax", "is-out")];
        return [
            f(s1, bad, [], "Version 1 has stored prices without tax for three weeks. The events in the log are correct."),
            f(s1, bad, [it("fixed code", "is-act"), it("new index, new group", "is-act")],
                "Create a second read model: fixed projection code, a new index and a new consumer group that starts at the beginning of the log."),
            f(s1, bad, [it("replaying, throttled", "is-cmp")],
                "Replay, throttled, while v1 keeps answering all searches. Check first that the replay sends no side effects such as mails."),
            f(s1, bad, [it("group lag near 0", "is-act")], "Wait until the new consumer group has caught up."),
            f(s1, bad, [it("compare counts", "is-act"), it("sample and queries", "is-act")],
                "Compare both indexes: document count, a sample of a few thousand orders, and the queries of the last day."),
            f(it("alias to v2", "is-act"), bad, [it("serving", "is-done")], "Switch the alias from v1 to v2 in one step."),
            f(it("v2", "is-done"), [it("kept as way back", "is-cmp")], [it("correct prices", "is-done")], "Keep v1 for a few days, in case you must switch back."),
            f(it("v2", "is-done"), [], [it("correct prices", "is-done")], "Then delete v1."),
            f(it("v2", "is-done"), [], [it("rebuilt from log", "is-done")],
                "<b>Conclusion.</b> A read model can be thrown away: rebuild it beside the old one and switch. If the log keeps only 7 days, load a snapshot from the write database first."),
        ];
    },
};
VIZ["q-34-patch-marker"] = {
    title: "Replaying an old history with new workflow code",
    legend: [["lg-act", "comparing"], ["lg-done", "matches"], ["lg-out", "mismatch"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (hist, code, result, note) => ({
            stage: panesHTML([
                { title: "recorded history", items: hist },
                { title: "steps the code asks for", items: code },
                { title: "result", items: result, empty: "not replayed yet" },
            ]),
            note,
        });
        const h = (a, b) => [it("1: reserve", a), it("2: charge", b)];
        const neu = (a, b) => [it("reserve", a), it("fraudCheck", b), it("charge")];
        return [
            f(h(), [it("reserve"), it("charge")], [],
                "A workflow waits for delivery confirmation. Its history records <code>reserve</code>, then <code>charge</code>."),
            f(h(), neu(), [it("new version deployed", "is-act")],
                "The new version calls <code>fraudCheck</code> between reserve and charge."),
            f(h("is-act"), neu("is-act"), [],
                "The waiting workflow continues. The engine replays the new code from the first line. Step 1 is compared."),
            f(h("is-done", "is-act"), neu("is-done", "is-act"), [], "Step 1 matches. Now step 2 is compared."),
            f(h("is-done", "is-out"), neu("is-done", "is-out"), [it("non-determinism", "is-out")],
                "The history says step 2 was <code>charge</code>, but the code asks for <code>fraudCheck</code>. The workflow stops with an error."),
            f(h("is-done"), [it("reserve", "is-done"), it("patched? no", "is-act")], [],
                "<b>Fix: a patch marker.</b> <code>patched(\"add-fraud-check\")</code> asks whether to use the new path. For this old history the answer is no."),
            f(h("is-done", "is-done"), [it("reserve", "is-done"), it("charge", "is-done")], [it("replay ok", "is-done")],
                "The old workflow takes the old path. Both steps match and it goes on."),
            f([it("empty: new workflow")], [it("reserve"), it("fraudCheck", "is-done"), it("charge")], [it("new path", "is-done")],
                "A new workflow gets yes, so it runs <code>fraudCheck</code>. Remove the old path only when no old workflow is left."),
            f([it("saved real histories")], [it("replay in CI", "is-act")], [it("error before deploy", "is-done")],
                "<b>Conclusion.</b> Never change the order of steps for running workflows without a patch marker or worker versioning, and replay real histories in CI."),
        ];
    },
};

/* ---- question animations, batch 4 ---- */

VIZ["q-35-stale-price"] = {
    title: "How a deleted cache key gets the old price back",
    legend: [["lg-act", "current step"], ["lg-done", "correct"], ["lg-out", "stale or refused"], ["lg-cmp", "waiting"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (reader, writer, db, cache, note) => ({
            stage: panesHTML([
                { title: "Reader", items: reader, empty: "idle" },
                { title: "Writer", items: writer, empty: "idle" },
                { title: "Database", items: db },
                { title: "Cache", items: cache, empty: "no key" },
            ]),
            note,
        });
        const v17 = it("v17: old price");
        const v18 = it("v18: new price", "is-done");
        return [
            f([], [], [v17], [], "The database holds the price at version <code>17</code>. On a busy day many readers ask for this product."),
            f([it("cache miss", "is-act")], [], [v17], [], "One reader finds no key in the cache. This is a <b>miss</b>, so it must load from the database."),
            f([it("holds v17", "is-cmp")], [], [v17], [], "The reader loads the old price, version <code>17</code>. It has not written it to the cache yet."),
            f([it("holds v17", "is-cmp")], [it("update price", "is-act")], [it("v18: new price", "is-act")], [], "Now the price changes. The database holds version <code>18</code>."),
            f([it("holds v17", "is-cmp")], [it("delete key", "is-act")], [v18], [], "The writer deletes the cache key, as the code says. There is nothing to delete yet."),
            f([it("set v17", "is-act")], [], [v18], [it("v17: old price", "is-out")], "The slow reader now stores what it loaded. The <b>old price lands after the delete</b>."),
            f([], [], [v18], [it("v17 until TTL", "is-out")], "Every later read is a hit on the old price, for up to an hour: the TTL. To prove it, log the version on each cache write."),
            f([], [], [v18], [it("TTL 60 s", "is-cmp"), it("v17", "is-out")], "<b>Now:</b> lower the price TTL to <code>60 s</code>. The race can still happen, but the bug lives 60 times shorter."),
            f([it("holds v17", "is-cmp")], [it("mark: v18", "is-act")], [v18], [it("deleted at v18", "is-act")], "<b>Proper fix:</b> replay the race, but the writer keeps a marker <code>deleted at version 18</code> for some seconds."),
            f([it("v17 refused", "is-out")], [], [v18], [it("deleted at v18", "is-done")], "The reader tries to store <code>17</code>. It is not newer than <code>18</code>, so the cache rejects the write."),
            f([it("loads v18", "is-done")], [it("checkout: DB", "is-done")], [v18], [v18], "The next reader stores version <code>18</code>. Checkout does not trust the cache: it reads the price in the order transaction."),
            f([], [], [v18], [v18], "<b>Conclusion.</b> Deleting a key cannot stop a late write. Cache only <b>newer versions</b>, and read money values from the database when the order is created."),
        ];
    },
};

VIZ["q-36-late-commit"] = {
    title: "How a cursor by id skips order 5001",
    legend: [["lg-act", "current step"], ["lg-done", "delivered"], ["lg-out", "missed"], ["lg-cmp", "not committed"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (open, rows, cursor, partner, note) => ({
            stage: panesHTML([
                { title: "Open transaction", items: open, empty: "none" },
                { title: "Committed orders", items: rows, empty: "none new" },
                { title: "Partner cursor", items: [cursor] },
                { title: "Partner has", items: partner, empty: "nothing new" },
            ]),
            note,
        });
        const c0 = it("after_id=5000");
        const c2 = it("after_id=5002");
        const got = it("5002", "is-done");
        return [
            f([], [], c0, [], "The partner asks once per second for orders after its last id. Here that is <code>5000</code>."),
            f([it("order 5001", "is-cmp")], [], c0, [], "A transaction takes id <code>5001</code> and stays open longer than one second."),
            f([it("order 5001", "is-cmp")], [it("5002", "is-act")], c0, [], "A second order takes id <code>5002</code> and commits first. Id order is not commit order."),
            f([it("order 5001", "is-cmp")], [it("5002")], it("after_id=5002", "is-act"), [got], "The partner polls, sees only <code>5002</code> and moves its cursor to <code>5002</code>."),
            f([], [it("5001", "is-act"), it("5002")], c2, [got], "Now <code>5001</code> commits. It appears a moment later, <b>behind the cursor</b>."),
            f([], [it("5001", "is-out"), it("5002")], c2, [got, it("5001 missing", "is-out")], "Every later poll asks for ids above <code>5002</code>. Compare <code>created_at</code> with the polling log to prove it."),
            f([it("order 5001", "is-cmp")], [it("5002")], c0, [], "<b>Fix the endpoint.</b> Replay it: <code>5002</code> is committed while the older <code>5001</code> is still open."),
            f([it("order 5001", "is-cmp")], [it("5002 held back", "is-cmp")], it("after_id=5000", "is-act"), [], "The endpoint returns only rows below the line where nothing older is still open. So the cursor does not move."),
            f([], [it("5001", "is-act"), it("5002", "is-act")], c0, [], "<code>5001</code> commits. Both rows are now below the line."),
            f([], [it("5001"), it("5002")], it("opaque cursor", "is-act"), [it("5001", "is-done"), got], "The next poll returns both. Make the cursor an opaque string so it can hold two numbers, and fix the slow transaction."),
            f([], [it("5001"), it("5002")], it("opaque cursor"), [it("5001", "is-done"), got, it("daily compare", "is-act")], "Repair the past with <code>?updated_since=...</code> for a daily comparison, a second and slower path."),
            f([], [it("5001", "is-done"), it("5002", "is-done")], it("opaque cursor", "is-done"), [it("5001", "is-done"), got], "<b>Conclusion.</b> Ids are handed out before commit. Never let a cursor pass an <b>open transaction</b>, and back the fast sync with a slow check."),
        ];
    },
};

VIZ["q-37-six-connections"] = {
    title: "Seven SSE tabs and only six connections",
    legend: [["lg-act", "current step"], ["lg-done", "working"], ["lg-out", "blocked"], ["lg-cmp", "waiting"]],
    build() {
        const slots = (vals, marks, side, note) => ({
            stage: cellsHTML(vals, marks) + panesHTML([{ title: "Waiting requests", items: side, empty: "none" }]),
            note,
        });
        const it = (text, cls) => ({ text, cls });
        const open = (n) => Array.from({ length: 6 }, (_, i) => (i < n ? "SSE" : "free"));
        const all = (n, cls) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, cls]));
        const tab7 = it("tab 7 stream", "is-cmp");
        const out = it("logout", "is-out");
        return [
            slots(open(0), {}, [], "Over HTTP/1.1 a browser allows at most <code>6</code> connections to one origin. All six slots are free."),
            slots(open(1), { 0: "is-act" }, [], "Tab 1 opens its live stream. An SSE response never ends, so it keeps the slot."),
            slots(open(3), { 0: "is-done", 1: "is-act", 2: "is-act" }, [], "Tabs 2 and 3 each take one more slot."),
            slots(open(6), { ...all(3, "is-done"), 3: "is-act", 4: "is-act", 5: "is-act" }, [], "With six tabs, all six slots hold streams."),
            slots(open(6), all(6, "is-done"), [it("tab 7 stream", "is-act")], "Tab 7 wants a stream too. There is no slot, so it waits."),
            slots(open(6), all(6, "is-out"), [tab7, it("logout", "is-act")], "The user clicks logout. That <code>fetch()</code> needs a connection to the same origin, so it queues behind streams that never end."),
            slots(open(6), all(6, "is-out"), [tab7, out], "The whole app looks frozen, although the server is healthy."),
            slots(["HTTP/2"], { 0: "is-act" }, [tab7, out], "<b>Fix 1: enable HTTP/2.</b> Many streams share one connection instead of taking a slot each."),
            slots(["HTTP/2"], { 0: "is-done" }, [], "The seven streams and the logout call are multiplexed on that connection. Nothing waits."),
            slots(["1 SSE", "free", "free", "free", "free", "free"], { 0: "is-act" }, [], "<b>Fix 2: share one stream.</b> A <code>SharedWorker</code> or <code>BroadcastChannel</code> setup lets one connection feed all seven tabs."),
            slots(["1 SSE", "logout", "free", "free", "free", "free"], { 0: "is-done", 1: "is-done" }, [], "<b>Conclusion.</b> Long-lived streams use up the <b>six HTTP/1.1 slots</b>. Use HTTP/2, share one stream across tabs, or both."),
        ];
    },
};

VIZ["q-38-slow-consumer"] = {
    title: "A bounded buffer for each slow socket",
    legend: [["lg-act", "current step"], ["lg-done", "within limit"], ["lg-out", "too much"], ["lg-cmp", "waiting"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (channel, buffer, client, note) => ({
            stage: panesHTML([
                { title: "Channel", items: [channel] },
                { title: "Pod buffer, one socket", items: buffer, empty: "empty" },
                { title: "Phone", items: [client] },
            ]),
            note,
        });
        const busy = it("200 msg/s", "is-act");
        const slow = it("5 msg/s", "is-cmp");
        const price = (v) => it("price " + v);
        const chat = (n, cls) => it("chat " + n, cls);
        return [
            f(it("200 msg/s"), [], it("5 msg/s"), "A popular channel produces <code>200</code> messages per second. A phone on a bad network accepts <code>5</code>."),
            f(busy, [it("195 more each s", "is-out")], slow, "<code>socket.send()</code> never fails, so <code>195</code> messages per second pile up in the pod's memory."),
            f(busy, [it("400 slow sockets", "is-out"), it("78,000 msg/s", "is-out")], slow, "With 2% of 20,000 sockets slow, 400 buffers grow together: about <code>78,000</code> messages per second. Memory runs out."),
            f(it("price 1"), [it("price 1", "is-act")], slow, "<b>Fix: give each socket a limit</b>, here <code>LIMIT = 3</code>. The first price for <code>ACME</code> waits in the buffer."),
            f(it("price 2"), [it("price 2", "is-act")], slow, "Price 2 <b>replaces</b> price 1. Only the newest price matters."),
            f(it("price 100"), [it("price 100", "is-done")], slow, "After 100 price updates the buffer still holds one message: the price with value <code>100</code>."),
            f(it("chat 1"), [price(100), chat(1, "is-act")], slow, "Chat messages are events and cannot replace each other. <code>chat 1</code> is queued."),
            f(it("chat 2"), [price(100), chat(1), chat(2, "is-act")], slow, "<code>chat 2</code> is queued. The buffer is now at the limit of 3."),
            f(it("chat 3"), [price(100), chat(1), chat(2), chat(3, "is-out")], slow, "<code>chat 3</code> makes 4 waiting messages, which is over the limit."),
            f(it("chat 3"), [], it("closed 1013", "is-out"), "The pod empties the buffer and closes the socket with <code>1013 try again later</code>. Nothing is dropped in silence."),
            f(it("database"), [], it("resume from seq", "is-done"), "The client reconnects and loads the missed messages from the database, starting after its last sequence number."),
            f(it("200 msg/s", "is-done"), [it("bounded", "is-done")], it("caught up", "is-done"), "<b>Conclusion.</b> Bound every socket's buffer: <b>replace state, never silently drop events</b>. Watch closed slow sockets and the largest buffer per pod."),
        ];
    },
};

VIZ["q-39-pool-stall"] = {
    title: "One hanging endpoint fills a pool of 50 workers",
    legend: [["lg-act", "current step"], ["lg-done", "free or healthy"], ["lg-out", "stuck"], ["lg-cmp", "idle"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (time, stuck, free, others, note) => ({
            stage: panesHTML([
                { title: "Clock", items: [time] },
                { title: "Stuck on big customer", items: [it(stuck + " of 50", stuck === 50 ? "is-out" : stuck ? "is-act" : "is-cmp")] },
                { title: "Free workers", items: [it(String(free), free ? "is-done" : "is-out")] },
                { title: "Other customers", items: [others] },
            ]),
            note,
        });
        const ok = it("delivered", "is-done");
        const stall = it("nothing moves", "is-out");
        return [
            f("healthy", 0, 50, ok, "50 workers share one pool. At <code>10</code> events per second and <code>0.2 s</code> each, a healthy large endpoint needs only <b>2</b> workers."),
            f("0 s", 0, 50, ok, "The endpoint starts to hang. Each call now holds a worker until the <code>30 s</code> timeout."),
            f("1 s", 10, 40, ok, "After 1 second, 10 events have arrived and 10 workers are waiting."),
            f("3 s", 30, 20, ok, "After 3 seconds, 30 workers are stuck."),
            f("5 s", 50, 0, stall, "After about <b>5 seconds</b> the pool is full. Nobody receives webhooks any more."),
            f("5 to 30 s", 50, 0, stall, "Little's Law: <code>10/s x 30 s = 300</code> workers are wanted, but only 50 exist. Retries add even more load."),
            f(it("timeout 5 s", "is-act"), 50, 0, stall, "A <code>5 s</code> timeout lowers the need to <code>10 x 5 = 50</code> workers. Better, but that is still the whole pool."),
            f(it("limit 5", "is-act"), 5, 45, ok, "<b>Limit each endpoint</b> to 5 deliveries at once. The large customer fills 5 workers and 45 stay free."),
            f(it("breaker open", "is-act"), 0, 50, ok, "An endpoint that keeps failing is paused by a <b>circuit breaker</b>. Its events move to a delayed queue."),
            f(it("1 test per min"), 1, 49, ok, "One test event per minute checks whether the endpoint has recovered."),
            f(it("delivery log"), 0, 50, ok, "<b>Conclusion.</b> A shared pool lets one slow endpoint stall everyone. <b>Cap concurrency per endpoint</b>, add a breaker, and show customers a delivery log."),
        ];
    },
};

VIZ["q-40-split-datacenters"] = {
    title: "A 5-node cluster across two, then three locations",
    legend: [["lg-act", "current step"], ["lg-done", "has majority"], ["lg-out", "down or refused"], ["lg-cmp", "minority"]],
    build() {
        const nodes = (n, cls, extra) => [{ text: n + (n === 1 ? " node" : " nodes"), cls }, ...(extra ? [extra] : [])];
        const it = (text, cls) => ({ text, cls });
        const f = (panes, note) => ({ stage: panesHTML(panes), note });
        const two = (a, b) => [{ title: "Datacenter A", items: a }, { title: "Datacenter B", items: b }];
        const three = (a, b, c) => [{ title: "Location A", items: a }, { title: "Location B", items: b }, { title: "Location C", items: c }];
        return [
            f(two(nodes(3, "is-done"), nodes(2, "is-done")), "Five etcd nodes: 3 in A and 2 in B. A majority is <code>3</code>."),
            f(two(nodes(3, "is-act", it("link broken", "is-out")), nodes(2, "is-act", it("link broken", "is-out"))), "The link breaks. Each side sees only its own nodes and cannot tell whether the other side is dead."),
            f(two(nodes(3, "is-done", it("has a leader", "is-done")), nodes(2, "is-cmp")), "A has 3 of 5. It elects or keeps a leader, so reads and writes work there."),
            f(two(nodes(3, "is-done", it("has a leader", "is-done")), nodes(2, "is-cmp", it("writes fail", "is-out"))), "B has 2 of 5: no leader, so writes and strict reads fail. This prevents <b>split brain</b>."),
            f(two(nodes(3, "is-done", it("has a leader", "is-done")), nodes(2, "is-cmp", it("stale reads ok", "is-act"))), "Clients in B can still ask for <code>serializable</code> reads and get old values. That is enough for service discovery."),
            f(two(nodes(3, "is-out", it("no power", "is-out")), nodes(2, "is-cmp", it("cluster down", "is-out"))), "Now A loses power. B still has only 2 of 5, so the whole cluster is down."),
            f(two(nodes(3, "is-cmp"), nodes(4, "is-act")), "Adding two nodes to B only turns the problem around: B would then always hold the majority."),
            f(three(nodes(2, "is-act"), nodes(2, "is-act"), nodes(1, "is-act", it("vote + log"))), "Use <b>three places: 2 + 2 + 1</b>. The third can be small, because it only votes and stores the log."),
            f(three(nodes(2, "is-out", it("lost", "is-out")), nodes(2, "is-done"), nodes(1, "is-done")), "Lose A: B and C give 3 of 5. The cluster keeps working."),
            f(three(nodes(2, "is-done"), nodes(2, "is-done"), nodes(1, "is-out", it("lost", "is-out"))), "Lose C: A and B give 4 of 5. Any one location can fail."),
            f(three(nodes(2, "is-done"), nodes(2, "is-done"), nodes(1, "is-done")), "<b>Conclusion.</b> Only the majority side writes. Two datacenters cannot survive the loss of either one, so place nodes in <b>three locations</b>."),
        ];
    },
};

VIZ["q-41-vector-clocks"] = {
    title: "Comparing three carts by vector clock",
    legend: [["lg-act", "comparing"], ["lg-done", "kept"], ["lg-out", "discarded"], ["lg-cmp", "concurrent"]],
    build() {
        const head = ["cart", "A", "B", "C"];
        const x = ["x", 2, 1, 0];
        const y = ["y", 2, 2, 0];
        const z = ["z", 3, 1, 0];
        const f = (rows, marks, note) => ({ stage: dataGridHTML([head, ...rows], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", ...marks }), note });
        const row = (r, cls) => ({ [`${r},0`]: cls, [`${r},1`]: cls, [`${r},2`]: cls, [`${r},3`]: cls });
        const all = [x, y, z];
        return [
            f(all, {}, "Three cart versions with clocks <code>[A, B, C]</code>. Compare them position by position."),
            f(all, { ...row(1, "is-act"), ...row(2, "is-act") }, "First <code>y</code> against <code>x</code>: <code>[2, 2, 0]</code> and <code>[2, 1, 0]</code>."),
            f(all, { ...row(1, "is-out"), "2,2": "is-done" }, "<code>y</code> is ahead at B and behind nowhere. So <code>y</code> has seen <code>x</code> and is <b>newer</b>."),
            f(all, { ...row(1, "is-out"), ...row(3, "is-act") }, "Now <code>z = [3, 1, 0]</code> against <code>x</code>. It is ahead at A and behind nowhere."),
            f(all, { ...row(1, "is-out"), "3,1": "is-done" }, "So <code>z</code> is also newer than <code>x</code>. Both others contain <code>x</code>: <b>throw it away</b>."),
            f([y, z], { ...row(1, "is-act"), ...row(2, "is-act") }, "Compare <code>y</code> with <code>z</code>."),
            f([y, z], { "2,1": "is-done", "1,1": "is-act" }, "At A, <code>z</code> is ahead: 3 against 2."),
            f([y, z], { "1,2": "is-done", "2,1": "is-done" }, "At B, <code>y</code> is ahead: 2 against 1."),
            f([y, z], { ...row(1, "is-cmp"), ...row(2, "is-cmp") }, "Each is ahead somewhere, so neither has seen the other. They are <b>concurrent</b>: keep both."),
            f([y, z, ["merge", 3, 2, 0]], { ...row(1, "is-cmp"), ...row(2, "is-cmp"), ...row(3, "is-act") }, "The application merges them, for a cart by union of the items. The clock takes the larger number at each position: <code>[3, 2, 0]</code>."),
            f([y, z, ["merge", 4, 2, 0]], { ...row(3, "is-done"), "3,1": "is-act" }, "Then the writing replica adds one to its own position. If replica A writes the merge, the clock becomes <code>[4, 2, 0]</code>."),
            f([["merge", 4, 2, 0]], row(1, "is-done"), "<b>Conclusion.</b> Discard a version only if another is at least as large everywhere. Otherwise it is a <b>conflict to merge</b>; a Lamport clock would hide it."),
        ];
    },
};

VIZ["q-42-trace-gap"] = {
    title: "Reading the holes in a slow trace",
    legend: [["lg-act", "looking here"], ["lg-done", "accounted for"], ["lg-out", "unmeasured gap"], ["lg-idle", "span"]],
    build() {
        const names = ["gateway", "orders", "pricing", "inventory", "shipping", "db query"];
        const serial = [[0, 900], [20, 880], [40, 140], [145, 245], [250, 350], [750, 820]];
        const at = (t) => 90 + t * 0.29;
        const draw = (marks, extra, spans = serial, gap = "") => {
            let s = capHTML(90, 16, "0 ms", "start") + capHTML(351, 16, "900 ms", "end");
            spans.forEach(([a, b], i) => {
                const y = 28 + i * 34;
                s += capHTML(80, y + 14, names[i], "end");
                s += boxHTML(at(a), y, at(b) - at(a), 22, "", marks[i] || "n-idle");
            });
            if (gap) s += boxHTML(at(355), 232, at(745) - at(355), 26, "400 ms", gap);
            if (extra) s += capHTML(200, 282, extra);
            return svgHTML(360, 294, s);
        };
        const f = (note, marks, extra, gap, spans) => ({ stage: draw(marks, extra, spans, gap), note });
        const kids = { 2: "n-done", 3: "n-done", 4: "n-done" };
        return [
            f("A slow checkout trace of about <code>900 ms</code>. The claim is that the database query is slow.", {}, "six spans"),
            f("Look at the accused span first. The query takes only about <code>70 ms</code>.", { 5: "n-act" }, "db query: about 70 ms"),
            f("The <code>orders</code> span is long, so check what its children explain.", { 1: "n-act" }, "orders is running"),
            f("Pricing, inventory and shipping account for the early part.", kids, "three short calls"),
            f("Then comes <b>400 ms</b> with no child span at all. Time passes in something nobody measured.", { 1: "n-act", 5: "n-done" }, "a hole in the trace", "n-out"),
            f("The most common suspect is waiting for a free database connection. Others: a lock, a GC pause, CPU limits or an uninstrumented library.", { 1: "n-act" }, "waiting for a connection?", "n-out"),
            f("Add a span around <code>pool.acquire()</code> and watch the pool's waiting metric. A gap that appears only under load is a queue.", { 1: "n-act" }, "span: pool.acquire()", "n-act"),
            f("Second finding: the three calls run one after another, although none needs another's result. This is a <b>staircase</b>.", { 2: "n-act", 3: "n-act", 4: "n-act" }, "stairs"),
            f("Run them in parallel. Together they take as long as the slowest one, saving about <code>200 ms</code>.", kids, "about 200 ms saved", "", [[0, 700], [20, 680], [40, 140], [40, 140], [40, 140], [550, 620]]),
            f("<b>Conclusion.</b> Do not blame the named span first. Read a trace for three shapes: <b>long bars, stairs and holes</b>.", { 1: "n-done", ...kids, 5: "n-done" }, "bars, stairs, holes", "n-out"),
        ];
    },
};

VIZ["q-43-lost-reply-test"] = {
    title: "A test that drops the reply, not the request",
    legend: [["lg-act", "current step"], ["lg-done", "pass"], ["lg-out", "lost or fail"], ["lg-idle", "unchanged"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (client, fault, charges, note) => ({
            stage: panesHTML([
                { title: "pay()", items: client },
                { title: "fault layer", items: [fault] },
                { title: "fake provider charges", items: charges, empty: "none" },
            ]),
            note,
        });
        const k = (t, cls) => it(t, cls || "is-act");
        const c = (n, cls) => it("8210 (" + n + ")", cls);
        const lost = it("reply lost", "is-out");
        return [
            f([it("amount 8210")], it("drop 2 replies"), [], "A fake provider honours idempotency keys. A fault layer lets each call through but loses the first <code>2</code> replies."),
            f([k("try 1: K1")], lost, [c("K1", "is-act")], "Attempt 1 charges <code>8210</code>. The work is done, but the client gets a timeout."),
            f([k("try 2: K1")], lost, [c("K1")], "Attempt 2 reuses key <code>K1</code>. The provider finds it and does not charge again."),
            f([k("try 3: K1")], it("reply passes"), [c("K1")], "Attempt 3 uses <code>K1</code> again, and this time the reply arrives."),
            f([it("same key", "is-done")], it("assert: 1", "is-done"), [c("K1", "is-done")], "The test checks the effect: exactly <code>1</code> charge. <b>PASS</b>."),
            f([it("new key each try", "is-out")], it("drop 2 replies"), [], "Prove the test can fail. Run the buggy version, which makes a new key for every attempt."),
            f([k("try 1: K1")], lost, [c("K1", "is-act")], "Attempt 1 charges with <code>K1</code> and its reply is lost."),
            f([k("try 2: K2")], lost, [c("K1"), c("K2", "is-out")], "Key <code>K2</code> is unknown to the provider, so it charges a second time."),
            f([k("try 3: K3")], it("reply passes"), [c("K1"), c("K2", "is-out"), c("K3", "is-out")], "<code>K3</code> charges a third time. The call returns a valid charge id, so the return value looks fine."),
            f([it("new key each try", "is-out")], it("assert: 1", "is-out"), [it("3 charges", "is-out")], "The assertion counts <code>3</code> charges instead of 1: <b>FAIL</b>. The test catches the bug, with no network and in milliseconds."),
            f([it("same key", "is-done")], it("drop replies", "is-done"), [it("1 charge", "is-done")], "<b>Conclusion.</b> Simulate the dangerous case, <b>work done but reply lost</b>, and assert on the effect: the number of charges."),
        ];
    },
};

});
