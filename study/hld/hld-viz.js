/* ==========================================================================
   TechToday - High Level Design Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before hld-study.js mounts them.

   Widgets are written in a small step language: "tokens :: note".
   Token suffixes set state: * active, + ok, ! failed, ? waiting, ~ ghost.
   Underscores in labels become spaces. A note starting with !! is the conclusion.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { VIZ, esc, svgHTML, boxHTML, capHTML, seqHTML, dataGridHTML, scene, rowHTML, stackHTML } = api;

    const SUFFIX = { "*": "act", "+": "done", "!": "out", "?": "cmp", "~": "ghost" };
    const LEGEND = [["act", "active"], ["done", "ok / done"], ["out", "failed / rejected"], ["cmp", "waiting / degraded"]];
    const sp = (s) => s.replace(/_/g, " ");

    /* Split "name*" into its text and its state */
    const mark = (tok) => {
        const st = tok.length > 1 ? SUFFIX[tok.slice(-1)] : undefined;
        return st ? [tok.slice(0, -1), st] : [tok, ""];
    };

    const noteHTML = (raw) => {
        const text = raw.trim();
        const end = text.startsWith("!!");
        const html = esc(end ? text.slice(2).trim() : text)
            .replace(/`([^`]+)`/g, "<code>$1</code>")
            .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
            .replace(/(^|[\s(])\*([^*\s<][^*<]*)\*(?=[\s.,;:?!)]|$)/g, "$1<em>$2</em>");
        return end ? `<b>Conclusion.</b> ${html}` : html;
    };

    const split = (step) => {
        const i = step.indexOf("::");
        return [step.slice(0, i).trim(), step.slice(i + 2)];
    };

    /* Register a widget: steps is an array, or { value: [label, steps, extra] } for variants */
    const register = (name, title, steps, render, legend) => {
        const flat = Array.isArray(steps) ? steps : Object.values(steps).flatMap((v) => v[1]);
        const used = new Set(flat.flatMap((s) => split(s)[0].split(/[\s,;|]+/).map((t) => mark(t)[1])));
        const names = legend ? legend.split("|") : [];
        VIZ[name] = {
            title,
            legend: LEGEND.map(([k, l], i) => [k, names[i] || l]).filter(([k]) => used.has(k)).map(([k, l]) => [`lg-${k}`, l]),
            build(opt) {
                const variant = Array.isArray(steps) ? null : steps[opt] || Object.values(steps)[0];
                const list = variant ? variant[1] : steps;
                const draw = render(list, variant ? variant.slice(2) : []);
                return list.map((s, i) => {
                    const [toks, note] = split(s);
                    return { stage: draw(toks, i), note: noteHTML(note) };
                });
            },
        };
        if (!Array.isArray(steps)) {
            VIZ[name].options = Object.entries(steps).map(([value, v]) => ({ value, label: v[0] }));
        }
    };

    /* Architecture diagram. nodes: "id:Label@col,row"; edges: "a>b:label"; step "&" keeps the previous state */
    const flow = (name, title, nodes, edges, steps, o = {}) =>
        register(name, title, steps, (list, extra) => {
            const N = {};
            const px = o.px || 168;
            const py = o.py || 80;
            let W = 0;
            let H = 0;
            (extra[0] || nodes).trim().split(/\s+/).forEach((t) => {
                const [, id, label, c, r] = t.match(/^(\w+):(.+)@([\d.]+),([\d.]+)$/);
                const w = Math.max(96, label.length * 8 + 22);
                const n = { x: 14 + c * px + (px - 34 - w) / 2, y: 30 + r * py, w, h: 38, label: sp(label) };
                N[id] = n;
                W = Math.max(W, n.x + w + 14);
                H = Math.max(H, n.y + 62);
            });
            const minX = Math.min(...Object.values(N).map((n) => n.x));
            Object.values(N).forEach((n) => (n.x += 14 - minX));
            W += 14 - minX;
            const E = (extra[1] || edges).trim().split(/\s+/).map((t) => {
                const [ab, label] = t.split(":");
                const [a, b] = ab.split(">");
                return { a, b, id: ab, label: label ? sp(label) : "" };
            });
            E.forEach((e) => {
                if (E.some((x) => x.a === e.b && x.b === e.a)) e.off = 7;
            });
            let st = null;
            return (toks, i) => {
                if (i === 0 || !toks.startsWith("&")) st = { n: {}, e: {}, sub: {}, elabel: {}, caps: [] };
                else st = { n: { ...st.n }, e: { ...st.e }, sub: { ...st.sub }, elabel: { ...st.elabel }, caps: [] };
                toks.replace(/^&\s*/, "").split(/\s+/).filter(Boolean).forEach((tok) => {
                    if (tok[0] === "^") return st.caps.push([W / 2, 16, sp(tok.slice(1))]);
                    const eq = tok.indexOf("=");
                    if (eq > 0) {
                        const key = tok.slice(0, eq);
                        (key.includes(">") ? st.elabel : st.sub)[key] = sp(tok.slice(eq + 1));
                        return;
                    }
                    const [id, s] = mark(tok);
                    if (id.includes(">")) st.e[id] = s === "done" ? "e-done" : s === "ghost" ? "hide" : s ? "e-act" : "e-idle";
                    else st.n[id] = s ? `n-${s}` : "n-idle";
                });
                return scene(W, H, N, E, st);
            };
        }, o.legend);

    /* Sequence diagram. lanes "A|B|C"; step "0>1 label :: note" or "@1 local note :: note" */
    const seq = (name, title, lanes, steps, o = {}) => {
        register(name, title, steps, (list, extra) => {
            const names = (extra[0] || lanes).split("|");
            const gap = o.gap || 210;
            const L = names.map((label, i) => ({ x: 94 + i * gap, label: label.trim() }));
            const W = 188 + (names.length - 1) * gap;
            const H = 104 + list.length * 32;
            const rows = list.map((s) => split(s)[0]);
            return (_, i) => {
                const msgs = [];
                const marks = [];
                rows.slice(0, i + 1).forEach((r, k) => {
                    const y = 92 + k * 32;
                    const m = r.match(/^(\d)>(\d)([!+*?]?)\s*(.*)$/);
                    if (m) msgs.push({ from: +m[1], to: +m[2], y, text: m[4], state: k === i ? "e-act" : m[3] === "!" ? "e-idle" : "e-done" });
                    const a = r.match(/^@(\d)\s+(.*)$/);
                    if (a) marks.push({ x: L[+a[1]].x, y, text: a[2] });
                });
                return seqHTML(W, H, L, msgs, marks);
            };
        });
        VIZ[name].legend = [["lg-act", "this step"], ["lg-done", "already happened"]];
    };

    /* Labelled rows of chips: "Queue: j1 j2* | Worker: j0+" */
    const rows = (name, title, steps, legend) =>
        register(name, title, steps, () => (toks) =>
            stackHTML(...toks.split("|").map((r) => {
                const i = r.indexOf(":");
                const chips = r.slice(i + 1).trim().split(/\s+/).filter(Boolean).map((t) => {
                    const [text, s] = mark(t);
                    return { t: sp(text), c: s ? `is-${s}` : "" };
                });
                return rowHTML(sp(r.slice(0, i).trim()), chips.length ? chips : [{ t: "empty", c: "is-ghost" }]);
            })), legend);

    /* Labelled horizontal bars on one shared scale: "p50=20* p99=900!" */
    const bars = (name, title, steps, legend, unit = "") =>
        register(name, title, steps, (list) => {
            const parse = (s) => split(s)[0].split(/\s+/).filter(Boolean).map((t) => {
                const [body, st] = mark(t);
                const i = body.lastIndexOf("=");
                return { label: sp(body.slice(0, i)), v: Number(body.slice(i + 1)), st };
            });
            const max = Math.max(...list.flatMap((s) => parse(s).map((b) => b.v)), 1);
            return (toks) => {
                const bs = parse(`${toks} ::`);
                const left = Math.max(...bs.map((b) => b.label.length)) * 7.4 + 22;
                let s = "";
                bs.forEach((b, i) => {
                    const y = 12 + i * 36;
                    const w = Math.max(3, (b.v / max) * 330);
                    s += capHTML(left - 8, y + 14, b.label, "end");
                    s += `<rect x="${left}" y="${y}" width="${w.toFixed(1)}" height="24" rx="5" class="n-${b.st || "idle"}" stroke-width="2"/>`;
                    s += capHTML(left + w + 8, y + 14, `${b.v.toLocaleString("en-US")}${unit}`, "start");
                });
                return svgHTML(left + 440, 18 + bs.length * 36, s);
            };
        }, legend);

    /* Text grid: rows split by ";", cells by ",", first row is the header */
    const grid = (name, title, steps, legend) =>
        register(name, title, steps, () => (toks) => {
            const marks = {};
            const data = toks.split(";").map((r, y) => r.split(",").map((c, x) => {
                const [text, s] = mark(c.trim());
                if (y === 0) marks[`${y},${x}`] = "is-head";
                else if (s && s !== "ghost") marks[`${y},${x}`] = `is-${s === "out" ? "cmp" : s}`;
                return sp(text);
            }));
            return dataGridHTML(data, marks);
        }, legend);

    flow("hld-evolution", "How a design grows: one pressure, one change", "u:Users@0,1 lb:Load_Balancer@1,1 a1:App_1@2,0.4 a2:App_2@2,1.6 c:Cache@3,0 db:Primary_DB@3,1.2 r:Read_Replica@4,1.2 q:Queue@3,2.4 w:Worker@4,2.4", "u>lb lb>a1 lb>a2 a1>c a1>db a2>db db>r:copies a1>q a2>q q>w", [
        "u a1* db* lb~ a2~ c~ r~ q~ w~ lb>a1~ lb>a2~ a1>c~ a1>q~ a2>q~ :: Start: one app server and one database. Every functional requirement already works.",
        "u a1! db lb~ a2~ c~ r~ q~ w~ :: **Pressure:** app CPU reaches 100% at peak, and a deploy means downtime.",
        "u>lb* lb* lb>a1* lb>a2* a1+ a2* db c~ r~ q~ w~ :: **Change:** a second app server behind a load balancer. This only works if the app keeps no state in memory.",
        "lb a1 a2 db! c~ r~ q~ w~ db=90%_reads :: **Pressure:** the database is now the busiest box, and most of its work is the same reads again and again.",
        "c* a1>c* a1 a2 db+ r~ q~ w~ c=hot_items :: **Change:** a cache absorbs repeated reads. The price is that some reads are slightly stale.",
        "r* db>r* db+ c+ q~ w~ :: **Change:** a replica serves reads that miss the cache and stands by if the primary dies.",
        "a1! a2 q~ w~ c+ r+ db+ a1=slow_email_call :: **Pressure:** a slow email provider makes users wait at checkout.",
        "a1>q* a2>q* q* q>w* w* a1+ a2+ db+ c+ r+ :: **Change:** a queue moves that work off the request path.",
        "u+ lb+ a1+ a2+ c+ db+ r+ q+ w+ :: !!Each box was added because of one named pressure. If you cannot name the pressure, do not add the box.",
    ], { legend: "just added / in focus|healthy|bottleneck|waiting" });

    flow("q-critical-path", "Checkout: what does the user really wait for?", "u:User@0,1 api:Checkout@1,1 p:Payment@2,0 q:Queue@2,1 e:Email@3,0.5 n:Analytics@3,1.5", "u>api api>p:300_ms api>q:5_ms q>e q>n", {
        sync: ["All synchronous", [
            "u* u>api* api* api=0_ms :: The user clicks Pay. Checkout calls three services one after another, and the user waits for all of them.",
            "u api* api>p* p* api=300_ms :: Payment takes `300 ms`. The user needs this answer: paid or declined.",
            "u api* api>e* e* p+ api>p+ api=700_ms :: Email takes `400 ms` more: `300 + 400 = 700 ms`. The user gains nothing from waiting for it.",
            "u api* api>n* n* p+ e+ api>p+ api>e+ api=850_ms :: Analytics adds `150 ms`: `850 ms` in total.",
            "u+ u>api+ api+ p+ e+ n+ api>p+ api>e+ api>n+ api=850_ms :: Only now does the user see the order page. `550 ms` of that wait was for work they never see.",
            "u api? p? e? n? api>p* api>e* api>n* api=needs_all_three :: Now availability. The chain works only when all three work: `0.999 x 0.999 x 0.999 = 99.7%`, about `130` minutes down in 30 days.",
            "u! u>api* api! p+ api>p+ e! api>e* n api=email_is_down :: The failure case: email is down. Payment worked, yet checkout returns an error and the sale is lost.",
            "u api api>p* p* e? n? api=keep_or_move? :: Ask of each call: does the response change if this has not finished? Payment: yes. Email and analytics: no.",
            "u api* api>p+ p+ api>e* e? api>n* n? api=850_ms,_99.7% :: !!Total `850 ms`, and any of three services can block a sale: `0.999^3 = 99.7%`. Only payment has earned its place on this path.",
        ], "u:User@0,1 api:Checkout@1,1 p:Payment@2.2,0 e:Email@2.2,1 n:Analytics@2.2,2", "u>api api>p:300_ms api>e:400_ms api>n:150_ms"],
        async: ["Critical path only", [
            "u* u>api* api* api=0_ms :: The user clicks Pay. The same three jobs must happen, but only one of them stays on the request path.",
            "u api* api>p* p* api=300_ms :: Payment stays synchronous, because the response depends on it: `300 ms`.",
            "u api* api>q* q* p+ api>p+ api=305_ms q=2_jobs_saved :: One durable enqueue, about `5 ms`, records the rest of the work: send the email, record analytics.",
            "u+ u>api+ api+ p+ api>p+ api>q+ q? api=305_ms q=2_jobs_waiting :: The user gets the answer at `305 ms` instead of `850 ms`. The email has not been sent yet.",
            "u+ api+ p+ q* q>e* e* q=1_job_waiting :: A worker takes the email job and spends its `400 ms`. Nobody is waiting for it.",
            "u+ api+ p+ q+ e+ q>e+ q>n* n* q=empty :: Another worker records analytics, `150 ms`. Both finish after the user has moved on.",
            "u api* api>p* p* api>q* q* e n api=needs_payment_+_queue :: Availability: the request path now needs only payment and the queue: `0.999 x 0.9999 = 99.89%`.",
            "u+ api+ p+ q? q>e* e! n+ q>n+ q=retry_later :: The failure case: email is down. The job waits in the queue and is retried. Sales continue.",
            "u+ api+ p+ q+ q>e+ e+ n+ q>n+ q=empty :: Email comes back and the receipt arrives a few minutes late. So the page must say that the receipt is on its way, not that it was sent.",
            "u+ api+ p+ q+ e+ n+ :: !!Keep a call synchronous only when the response depends on its result. `850 ms` became `305 ms`, and `99.7%` became `99.89%`.",
        ]],
    });

    bars("q-first-bottleneck", "Requests per second each resource can carry", [
        "CPU=400 DB_connections=4000 Disk_writes=30000 :: Express every resource in the same unit: requests per second.",
        "CPU=400* DB_connections=4000 Disk_writes=30000 :: CPU: `8 cores x 1000 ms / 20 ms = 400 rps`.",
        "CPU=400 DB_connections=4000* Disk_writes=30000 :: Connections: `200 x 1000 / 50 ms = 4,000 rps`.",
        "CPU=400 DB_connections=4000 Disk_writes=30000* :: Disk: `3,000 writes / 0.1 = 30,000 rps`.",
        "CPU=400! DB_connections=4000 Disk_writes=30000 :: The minimum wins. The server stops at `400 rps`, whatever the disk can do.",
        "CPU=4400+ DB_connections=4000! Disk_writes=30000 :: Add ten more app servers and CPU reaches `4,400 rps`. Now connections are the limit.",
        "CPU=4400+ DB_connections=4000! Disk_writes=30000+ :: !!Only the narrowest resource matters. Fix it, recompute, repeat.",
    ], "being computed|has room|bottleneck", " rps");

    rows("hld-req-to-arch", "Each requirement removes options and forces a choice", [
        "Requirement: users_can_view_photos | Forces: ? | Design: one_server :: Start with the functional need. Almost any design satisfies it.",
        "Requirement: 100_reads_per_write* | Forces: cache* replicas* | Design: one_server :: **Read-heavy** traffic means making reads cheap comes first.",
        "Requirement: 2_MB_per_photo* | Forces: blob_storage* CDN* | Design: cache+ replicas+ :: Large files do not belong in database rows.",
        "Requirement: visible_within_5_s* | Forces: queue_fan-out* | Design: cache+ replicas+ blob+ CDN+ :: A few seconds of slack **permits** asynchronous work.",
        "Requirement: never_lose_a_photo* | Forces: ack_after_replication* | Design: cache+ replicas+ blob+ CDN+ queue+ :: Durability decides *when* you may answer OK.",
        "Requirement: must_be_modern! | Forces: nothing! | Design: cache+ replicas+ blob+ CDN+ queue+ :: This forces no decision, so it is not a requirement.",
        "Requirement: all_covered+ | Forces: done+ | Design: cache+ replicas+ blob+ CDN+ queue+ durable_ack+ :: !!The architecture falls out of the numbers. If a requirement changes no decision, drop it.",
    ], "being applied|settled|rejected");

    flow("q-split-requirement", "Browse and buy need different guarantees", "b:Browse@0,0 k:Buy@0,1.6 c:Cached_count@1.3,0 s:Stock_service@2.6,0.8", "b>c c>s:refresh k>s:check_+_decrement", [
        "b k c s c=3 s=3 :: Both paths start in agreement.",
        "k* k>s* s* s=2 c=3 :: A purchase asks the authority directly and decrements it.",
        "b* b>c* c? c=3_(stale) s=2 :: A browser sees `3`, which is stale by one. Harmless: it is a hint.",
        "c>s* c+ c=2 s=2 :: The next refresh brings the hint up to date.",
        "s! s=down c=2 b* b>c* c+ :: Stock service fails. Browsing **keeps working** from the cached hint.",
        "s! k! k>s* s=down c=2 k=refused :: Buying is refused. A clear error is better than selling something you do not have.",
        "b+ c+ k? s! s=down :: !!Do not choose one guarantee for the whole system. Give each operation the weakest guarantee that is still correct.",
    ]);

    rows("hld-estimation-chain", "Users to machines, one multiplication at a time", [
        "Assume: 50M_users* 40_msgs/day* 200_B* | Result: :: Write the assumptions first so someone can correct them.",
        "Assume: 50M_users 40_msgs/day 200_B | Per_day: 2B_messages* :: `50M x 40 = 2 billion` messages per day.",
        "Per_day: 2B_messages | Per_second: 20k_average* :: Divide by `100,000` seconds. Rounding the day up keeps the arithmetic easy.",
        "Per_second: 20k_average | Peak: 60k_msg/s* :: Multiply by a peak factor of `3`.",
        "Per_day: 2B_messages 200_B_each | Storage: 400_GB/day* 150_TB/year* :: Bytes follow from the daily count.",
        "Peak: 60k_msg/s! | One_node: ~10k_writes/s :: Compare with one machine: six times too much.",
        "Storage: 150_TB/year! | One_node: ~10_TB_comfortable :: Storage also passes one machine within a month.",
        "Verdict: partition_from_day_one+ | Key: conversation_id+ :: !!An estimate ends with a decision. Here two numbers both say: more than one node.",
    ], "just computed|decision|over the limit");

    bars("q-photo-estimate", "Photo service: peak load against what one machine can do", [
        "Reads_vs_1_DB_node=29* :: Start with reads. `10M users x 50 views / 86,400 s = 5,787` metadata reads per second on average. One database node serves about `20,000`, so this is `29%` of it.",
        "Reads_vs_1_DB_node=87? :: Peak is 3x the average: `17,361` per second, `87%` of one node. Too close to the limit: add a **cache and replicas**.",
        "Reads_vs_1_DB_node=87? Uploads_vs_1_server=12* :: Writes next. `10M x 1 upload / 86,400 s = 116` per second on average. One app server takes `1,000`, so `12%`.",
        "Reads_vs_1_DB_node=87? Uploads_vs_1_server=35+ :: At peak that is `347` per second, `35%` of one server. Uploads are not the problem.",
        "Reads_vs_1_DB_node=87? Uploads_vs_1_server=35+ Storage/day_vs_10_TB=220! :: Storage: `10M x (2 MB + 200 KB) = 22 TB` per day, `8 PB` per year. More than two `10 TB` disks filled every day: this needs **blob storage**.",
        "Reads_vs_1_DB_node=87? Uploads_vs_1_server=35+ Storage/day_vs_10_TB=220! Egress_vs_10_Gbps_card=280* :: Bandwidth out at peak: `17,361 x 200 KB x 8 bits = 28 Gbps`. One server's network card carries `10 Gbps`: `280%`.",
        "Egress_vs_10_Gbps_card=280! Egress_with_a_CDN=14+ :: Put a **CDN** in front. If the edge serves 95% of views, your origin sends `28 x 0.05 = 1.4 Gbps`: `14%` of one card.",
        "Reads_vs_1_DB_node=87? Uploads_vs_1_server=35+ Storage/day_vs_10_TB=220! Egress_vs_10_Gbps_card=280! Egress_with_a_CDN=14+ :: !!Estimate every dimension against one machine and let the alarming one choose the next component. Here bandwidth chose the CDN and storage chose the blob store.",
    ], "in focus|fine|too much|close to limit", "%");

    bars("q-fleet-size", "Utilisation per server on a good day and a bad day", {
        naive: ["17 servers, no slack", [
            "Zone_A=50+ Zone_B=50+ Zone_C=50+ Requests_served=100+ :: `17,000 / 1,000 = 17` servers, spread over three zones. Most of the day the load is well below peak, say half, and the fleet looks comfortable.",
            "Zone_A=100* Zone_B=100* Zone_C=100* Requests_served=100+ :: At peak, `17,000 rps` on 17 servers: each runs at `100%` of its load-test limit. It works, with nothing to spare.",
            "Zone_A=106! Zone_B=106! Zone_C=106! Requests_served=94? :: A deploy restarts one server. The other 16 are asked for `17,000 / 16 = 1,063 rps` each: `106%`. About `6%` of requests fail.",
            "Zone_A=0! Zone_B=100 Zone_C=100 Requests_served=67? :: Now zone A fails. A third of the servers are gone. The traffic is not.",
            "Zone_A=0 Zone_B=150! Zone_C=150! Requests_served=67! :: The balancer sends everything to B and C: `150%` each. They can serve `100%` at most, so one request in three still fails and the rest are slow.",
            "Zone_A=0 Zone_B=0! Zone_C=300! Requests_served=33! :: Overloaded servers answer their health checks too slowly and are taken out. Zone B drops, and its load lands on C.",
            "Zone_A=0 Zone_B=0 Zone_C=0! Requests_served=0! :: C falls too. One zone failure has become a full outage.",
            "Zone_A=0 Zone_B=57+ Zone_C=57+ Requests_served=100+ :: !!A fleet sized for a perfect day turns one zone failure into a full outage. Sized for the bad day (45 servers), the same failure ends here, at `57%`.",
        ]],
        safe: ["45 servers, one zone spare", [
            "Zone_A=0 Zone_B=60? Zone_C=60? :: Work backwards from the bad day: with one zone gone, the other two must carry the full peak at no more than `60%`.",
            "Zone_A=38* Zone_B=38* Zone_C=38* :: That takes `17,000 / (1,000 x 0.6) = 29` servers in two zones, so `15` per zone and `45` in all. On a normal peak each runs at `17,000 / 45,000 = 38%`.",
            "Zone_A=39+ Zone_B=39+ Zone_C=39+ :: A deploy restarts one server. The other 44 rise to `39%`. Nobody notices.",
            "Zone_A=0! Zone_B=38 Zone_C=38 :: Zone A fails: 15 servers are gone at once.",
            "Zone_A=0 Zone_B=57+ Zone_C=57+ :: The balancer moves the traffic to B and C: `17,000 / 30,000 = 57%`, still under the `60%` target.",
            "Zone_A=0 Zone_B=60? Zone_C=60? :: Even a small bump still fits: `18,000 rps` on 30 servers is exactly `60%`. No scaling action was needed, so nothing else had to work during the outage.",
            "Zone_A=38* Zone_B=38 Zone_C=38 :: Zone A returns and takes its share again. Back to `38%`.",
            "Zone_A=38+ Zone_B=38+ Zone_C=38+ :: !!Size for the bad day. `45` servers instead of `17` is 2.6x the cost, and that idle capacity on good days is what you pay for calm failures.",
        ]],
    }, "normal load|survives|failed or overloaded|at the limit", "%");

    bars("hld-tail-fanout", "Chance that a page is slow when 1% of backend calls are slow", [
        "1_call=1* :: One backend call. One page in a hundred is slow.",
        "1_call=1 5_calls=5* :: Five calls: `1 - 0.99^5 = 5%`.",
        "1_call=1 5_calls=5 10_calls=10* :: Ten calls: `10%`.",
        "1_call=1 5_calls=5 10_calls=10 50_calls=39? :: Fifty calls: `39%`. The rare case is becoming common.",
        "1_call=1 5_calls=5 10_calls=10 50_calls=39 100_calls=63! :: A hundred calls: `63%`. Most users see the slow path.",
        "1_call=1 5_calls=5 10_calls=10 50_calls=39 100_calls=63! hedged_100=1+ :: Backup requests after the p99 mark bring it back to about `1%`.",
        "1_call=1 100_calls=63! hedged_100=1+ :: !!With fan-out, users live in your backends' tail. Reduce the fan-out, shorten the tail, or hedge.",
    ], "just added|fixed|bad|warning", "%");

    seq("q-hedging", "A hedged read", "Page|Replica A|Replica B", [
        "0>1 read(x) :: The page asks replica A.",
        "@1 garbage collection pause :: Replica A is paused. Normally it answers in `10 ms`.",
        "@0 30 ms: past p99 :: The page has waited longer than 99% of requests take.",
        "0>2 read(x) backup :: It sends **one** backup to replica B. Safe, because a read changes nothing.",
        "2>0 value :: Replica B answers in `10 ms`. The page continues at `40 ms`.",
        "0>1 cancel :: Cancel the first request so replica A does not waste work.",
        "@1 would have taken 1 s :: !!Two slow replicas at once is `0.01 x 0.01`. Hedge only idempotent calls, and cap hedges to a few percent of traffic.",
    ], { gap: 240 });

    flow("q-availability-blocks", "Collapse parallel parts, then multiply the chain", "lb:Balancer@0,1 a1:App@1,0 a2:App@1,1 a3:App@1,2 d1:Database@2,1 d2:Standby_DB@2,2", "lb>a1 lb>a2 lb>a3 a1>d1 a2>d1 a3>d1 d1>d2", [
        "lb=99.99% a1=99% a2=99% a3=99% d1=99.9% d2~ :: Write the availability on each block.",
        "a1* a2* a3* a1=99% a2=99% a3=99% d2~ ^any_one_of_three_is_enough :: The app tier fails only if all three fail: `0.01^3`.",
        "a1+ a2+ a3+ a2=99.9999%_together lb=99.99% d1=99.9% d2~ :: Together they are `99.9999%`, no longer a concern.",
        "lb* a1+ a2+ a3+ d1! d1=99.9% d2~ ^total_99.89% :: Multiply the chain: `99.89%`. The single database caps it, below the `99.95%` target.",
        "a1! a2+ a3+ d1! d2~ ^more_app_servers_change_nothing :: Adding app servers cannot help. The total never beats the weakest serial link.",
        "d2* d1>d2* d1+ d1=99.9% d2=99.9% :: Add a standby with automatic failover: the pair is `99.9999%` if failures are independent.",
        "lb+ a1+ a2+ a3+ d1+ d2+ ^total_99.99% :: !!Now `99.99%`. Find the weakest serial link first; only redundancy there raises the total.",
    ], { py: 74 });

    flow("hld-request-path", "One page load, stop by stop", "u:Browser@0,1 d:DNS@1,0 e:CDN_Edge@1,1.4 l:Load_Balancer@2,1.4 s1:Server_1@3,0.6 s2:Server_2@3,2.2 db:Database@4,1.4", "u>d u>e e>l:miss l>s1 l>s2 s1>db s2>db", [
        "u* u>d* d* :: The browser asks DNS where `shop.example` is.",
        "d+ u u=got_edge_address :: DNS returns a nearby edge. The answer is cached for its TTL.",
        "u>e* e* e=logo.png_HIT :: The logo is already at the edge. The request **stops here** in about 10 ms.",
        "u>e* e? e>l* l* e=/api_MISS :: `/api/cart` is personal, so the edge forwards it.",
        "l* l>s1* s1* l=health_ok :: The balancer picks a healthy server.",
        "s1* s1>db* db* :: The server runs the logic and reads the database.",
        "s1! l>s1~ l=check_failed s2 :: Server 1 dies. After a few failed health checks it leaves the rotation.",
        "l* l>s2* s2+ s2>db* db+ l>s1~ s1! :: New requests go to server 2. Users notice nothing.",
        "u+ e+ l+ s2+ db+ s1! l>s1~ :: !!Each stop shields the next one. Let the earliest stop that can answer do so.",
    ]);

    bars("q-balancing", "Work queued on each server after 20 requests", {
        rr: ["Round robin", [
            "S1=0 S2=0 S3=0 S4=0 :: 20 requests are on their way. Every 4th one is heavy, `100` units of work. The rest cost `1`.",
            "S1=100* S2=0 S3=0 S4=0 :: Request 1 is heavy. Round robin gives it to S1, the first in the rotation.",
            "S1=100 S2=1* S3=1* S4=1* :: Requests 2, 3 and 4 are light and go to S2, S3 and S4. One round is done: one request each.",
            "S1=200! S2=1 S3=1 S4=1 :: Request 5 is heavy again, and the rotation is back at S1. The heavy requests arrive in step with the rotation.",
            "S1=200 S2=2* S3=2* S4=2* :: Three more light ones finish round 2. Round robin never looks at how much work a server already has.",
            "S1=300! S2=3 S3=3 S4=3 :: Round 3. Every server has received the **same number** of requests, 3 each. But S1 holds `300` units and the others `3`.",
            "S1=400! S2=4 S3=4 S4=4 :: Round 4. A user whose request lands on S1 waits behind `400` units of work while three servers are nearly idle.",
            "S1=500! S2=5 S3=5 S4=5 :: !!After 20 requests S1 holds `500` units and the others `5`. Round robin balances counts, not work.",
        ]],
        ll: ["Least loaded", [
            "S1=0 S2=0 S3=0 S4=0 :: The same 20 requests. This time each one goes to the server with the least work waiting.",
            "S1=100* S2=0 S3=0 S4=0 :: Request 1 is heavy. All servers are empty, so it goes to S1.",
            "S1=100 S2=1+ S3=1+ S4=1+ :: Requests 2, 3 and 4 are light. Each one picks an empty server, never S1.",
            "S1=100 S2=101* S3=1 S4=1 :: Request 5 is heavy. Round robin would send it to S1. Here the least loaded is S2 with `1`, so S2 takes it.",
            "S1=100 S2=101 S3=3* S4=2* :: Light requests 6, 7 and 8 fill S3 and S4.",
            "S1=100 S2=101 S3=3 S4=102* :: Request 9 is heavy. S4 holds `2`, the least, and takes it.",
            "S1=100 S2=101 S3=106* S4=102 :: Three light ones land on S3, then heavy request 13 goes there too: `106`. Each server now carries one heavy request.",
            "S1=102+ S2=102+ S3=106 S4=102+ :: Light requests 14, 15 and 16 even out the rest. All four are close together.",
            "S1=202? S2=102 S3=106 S4=102 :: Request 17 is the fifth heavy one for four servers, so it has to double up somewhere: S1 reaches `202`.",
            "S1=202+ S2=104+ S3=106+ S4=103+ :: !!The busiest server has `202` units instead of `500`, on the same machines. Least loaded balances work, not counts.",
        ]],
    }, "just received work|balanced|overloaded|highest");

    bars("q-sydney", "Where 900 ms goes, and what each fix removes", [
        "TCP_handshake=200 TLS_handshake=200 HTML=250 API=250 :: Direct to Virginia: four ocean crossings plus server time, `900 ms`.",
        "TCP_handshake=200! TLS_handshake=200! HTML=250 API=250 :: Handshakes carry no data, yet they cost `400 ms`.",
        "TCP_handshake=10+ TLS_handshake=10+ HTML=260 API=260 :: End the connection at a Sydney edge, `10 ms` away. The edge keeps warm connections to the origin.",
        "TCP_handshake=10+ TLS_handshake=10+ HTML=260! API=260 :: The HTML is the same for everyone, so why cross the ocean?",
        "TCP_handshake=10+ TLS_handshake=10+ HTML=10+ API=260 :: Cache it at the edge, `10 ms` away.",
        "TCP_handshake=10+ TLS_handshake=10+ HTML=10+ API=260? :: The personal API call still crosses once.",
        "TCP_handshake=10+ TLS_handshake=10+ HTML=10+ API=260? :: !!Count round trips first. `900 ms` became `290 ms` without touching the server code.",
    ], "in focus|shortened|wasted|still remote", " ms");

    flow("hld-stateless", "Can you kill any server?", "u:User_7@0,1 l:Balancer@1,1 a:Server_A@2,0 b:Server_B@2,1 c:Server_C@2,2 s:Session_Store@3.1,1", "u>l l>a l>b l>c a>s b>s c>s", {
        sticky: ["State in server memory", [
            "u* u>l* l* l>b* b* b=session_of_user_7 :: User 7 logs in. The balancer picks server B, and B keeps the session in its own memory.",
            "u* u>l* l* l>b* b* b=cart:_2_items l=cookie:_B :: User 7 adds two items. The cart lives in B's memory and nowhere else, so the balancer sets a sticky cookie: always B.",
            "u u>l l l>b* b+ a c a=idle c=idle b=cart:_2_items l=cookie:_B :: Every later request from user 7 must go to B. A and C may be idle, but they do not know this user.",
            "u l a c b? l>b* b=many_busy_users a=idle c=idle :: Load gets uneven. Heavy users stay pinned where they are, so one server can be full while the others have nothing to do.",
            "u l a c b! l>b~ b=restarting :: Server B restarts for a deploy. Its memory is wiped, and every session and cart in it is gone.",
            "u! u>l* l* l>a* a? b! l>b~ a=who_are_you? b=restarting :: User 7's next request goes to A, which has never seen this user. Logged out, cart empty.",
            "u! l a c b* l>b* b=back,_memory_empty :: B comes back with nothing. A crash, a scale-in or a new version would all have done the same.",
            "u! l a b c b=the_only_copy :: !!If one server's memory is the only copy, that server cannot be restarted, replaced or balanced freely.",
        ], "u:User_7@0,1 l:Balancer@1,1 a:Server_A@2,0 b:Server_B@2,1 c:Server_C@2,2", "u>l l>a l>b l>c"],
        shared: ["State in a shared store", [
            "u* u>l* l* l>b* b* s :: User 7 adds two items. There is no sticky cookie: the balancer picks any server, this time B.",
            "u l b* b>s* s* s=cart_of_user_7 :: B keeps nothing. It writes the cart to the shared store under the session id.",
            "u* u>l* l* l>a* a* s s=cart_of_user_7 :: The next request lands on A, which has never seen user 7.",
            "u l a* a>s* s+ s=cart_of_user_7 a=cart:_2_items :: A reads the same cart from the store. The cost is one fast lookup per request.",
            "u l a+ c+ b! l>b~ b>s~ s+ s=cart_of_user_7 :: Server B dies. Nothing is lost, because nothing lived there.",
            "u* u>l* l* l>c* c* c>s* s+ b! l>b~ b>s~ s=cart_of_user_7 :: C serves user 7's next request without noticing the failure.",
            "u l a+ c+ b* l>b* b>s* s+ b=new_copy s=cart_of_user_7 :: A replacement joins and is useful at once: there is no state to copy to it.",
            "u+ l+ a+ b+ c+ s* s=replicate_this :: !!Servers became interchangeable: kill any one, at any time. The store is now the part to protect and replicate.",
        ]],
    });

    rows("q-sessions", "A rolling deploy with sessions in memory and in a store", {
        memory: ["In server memory", [
            "A: u1 u4 | B: u2 u5 | C: u3 u6 | Logged_out: :: Six users are logged in. Each session lives in the memory of the server its sticky cookie points to.",
            "A: u1* u4* | B: u2 u5 | C: u3 u6 | Logged_out: :: The rolling deploy starts with A. The sessions of `u1` and `u4` exist only in A's memory.",
            "A: restarting! | B: u2 u5 | C: u3 u6 | Logged_out: u1! u4! :: A restarts and its memory is wiped. `u1` and `u4` are logged out: 2 of 6.",
            "A: new_version+ | B: u2* u5* | C: u3 u6 | Logged_out: u1 u4 :: A is back with the new version and no sessions. Next in line is B.",
            "A: new_version+ | B: restarting! | C: u3 u6 | Logged_out: u1 u4 u2! u5! :: B restarts. `u2` and `u5` are logged out: 4 of 6.",
            "A: new_version+ | B: new_version+ | C: u3* u6* | Logged_out: u1 u4 u2 u5 :: B is back. Only C still runs the old version, with the last two sessions.",
            "A: new_version+ | B: new_version+ | C: restarting! | Logged_out: u1 u4 u2 u5 u3! u6! :: C restarts. `u3` and `u6` are logged out: 6 of 6.",
            "A: new_version+ | B: new_version+ | C: new_version+ | Logged_out: u1! u2! u3! u4! u5! u6! :: !!The deploy is healthy and it logged out everybody, a third per restart. Stickiness hid the state. It did not make it safe.",
        ]],
        store: ["In a shared store", [
            "A: v1 | B: v1 | C: v1 | Store: u1 u2 u3 u4 u5 u6 :: The same six users. Their sessions live in a shared store, and the servers hold nothing about users.",
            "A: v1* | B: v1 | C: v1 | Store: u1* u2 u3 u4 u5 u6 :: Before the deploy: a request of `u1` lands on A, which looks the session up in the store.",
            "A: restarting? | B: v1 | C: v1 | Store: u1 u2 u3 u4 u5 u6 :: The deploy takes A out of the balancer, lets its requests finish and restarts it. The store is untouched.",
            "A: restarting? | B: v1* | C: v1 | Store: u1* u2 u3 u4 u5 u6 :: `u1` clicks again while A is away. B takes the request and finds the same session.",
            "A: v2+ | B: restarting? | C: v1 | Store: u1 u2 u3 u4 u5 u6 :: A is back as v2. B is replaced next.",
            "A: v2+ | B: v2+ | C: restarting? | Store: u1 u2 u3 u4 u5 u6 :: Then C. At every moment two servers are serving, and either one can serve anyone.",
            "A: v2+ | B: v2+ | C: v2+ | Store: u1+ u2+ u3+ u4+ u5+ u6+ :: The deploy is finished: 6 of 6 are still logged in. Nobody noticed.",
            "A: v2+ | B: v2+ | C: v2+ | Store: u1+ u2+ u3+ u4+ u5+ u6+ | Store_replica: u1* u2* u3* u4* u5* u6* :: !!Deploys can now happen at any hour. The store is the critical part instead, so give it a replica and decide what happens when it is down.",
        ]],
    });

    seq("hld-api-idempotency", "A lost response and a safe retry", "Mobile app|API|Database", {
        unsafe: ["Without a key", [
            "@0 user taps Pay once :: The user taps Pay once. Everything below follows from that single tap.",
            "0>1 POST /orders :: The app sends the order.",
            "1>2 insert order 1 :: The API saves it and charges the card.",
            "1>0! 201 (lost) :: The reply is lost in a tunnel.",
            "@0 timeout: did it work? :: The app sees only a timeout. A request that never arrived and a reply that got lost look exactly the same from here.",
            "0>1 POST /orders again :: So the app retries, because giving up could lose a real order.",
            "1>2 insert order 2 :: The API sees an ordinary new request. Nothing connects it with the first one.",
            "1>0 201 :: This reply arrives, and the app shows success.",
            "@2 two orders :: !!One tap, two orders, two charges. A timeout never tells you whether the work happened.",
        ]],
        safe: ["With an idempotency key", [
            "@0 makes key k1 :: Before the first attempt the app creates a random key `k1` for this purchase and keeps it.",
            "0>1 POST key=k1 :: The key travels with the request, in the `Idempotency-Key` header.",
            "1>2 claim k1 + insert order :: One transaction stores the order, the key and the response.",
            "1>0! 201 (lost) :: The reply is lost again.",
            "0>1 POST key=k1 again :: Timeout. The retry carries the **same** key, not a new one.",
            "1>2 claim k1: already taken :: The API tries to claim `k1` and finds that it exists.",
            "2>1 saved reply for k1 :: So it reads the response that was stored the first time. No insert, no second charge.",
            "1>0 201 (saved reply) :: The app gets the original answer, as if nothing had been lost.",
            "@2 one order :: !!The key lets the server recognise a repeat, so retrying is always safe. Create it once per action, not once per attempt.",
        ]],
    }, { gap: 230 });

    rows("q-pagination", "Two new posts arrive between page 1 and page 2", {
        offset: ["Offset", [
            "Feed: 6 5 4 3 2 1 | Page_1: | Page_2: :: Six posts, newest first. The page size is 3.",
            "Feed: 6* 5* 4* 3 2 1 | Page_1: 6 5 4 | Page_2: :: Page 1 asks `OFFSET 0 LIMIT 3` and gets 6, 5, 4.",
            "Feed: 6 5 4 3? 2? 1? | Page_1: 6 5 4 | Page_2_should_be: 3? 2? 1? :: The user expects page 2 to hold 3, 2, 1: the three posts after the ones already seen.",
            "Feed: 8* 7* 6 5 4 3 2 1 | Page_1: 6 5 4 | Page_2: :: Before the user scrolls, posts 8 and 7 arrive on top. Every older post moves down two places.",
            "Feed: 8~ 7~ 6~ 5 4 3 2 1 | Page_1: 6 5 4 | Page_2: :: Page 2 asks `OFFSET 3`, which means: skip the three newest **now**. Those are 8, 7 and 6, not 6, 5 and 4.",
            "Feed: 8~ 7~ 6~ 5* 4* 3* 2 1 | Page_1: 6 5 4 | Page_2: 5! 4! 3 :: So it returns 5, 4, 3.",
            "Feed: 8 7 6 5 4 3 2 1 | Page_1: 6 5! 4! | Page_2: 5! 4! 3 :: The user sees 5 and 4 twice. Had two posts been deleted instead, two would have been skipped.",
            "Feed: 8~ 7~ 6~ 5~ 4~ 3~ 2* 1* | Page_1: 6 5 4 | Page_2: 5 4 3 | Page_3: 2 1 :: Cost is the second problem. `OFFSET 6` makes the database walk past six rows to return two, and page 1,000 walks past 2,997.",
            "Feed: 8 7 6 5 4 3 2 1 | Page_1: 6 5! 4! | Page_2: 5! 4! 3 | Page_3: 2 1 :: !!An offset counts positions, and positions move. Repeats when posts arrive, gaps when they are deleted, and deep pages get slower.",
        ]],
        cursor: ["Cursor", [
            "Feed: 6 5 4 3 2 1 | Page_1: | Cursor: :: The same feed and the same page size.",
            "Feed: 6* 5* 4* 3 2 1 | Page_1: 6 5 4 | Cursor: :: Page 1 returns 6, 5, 4.",
            "Feed: 6 5 4* 3 2 1 | Page_1: 6 5 4* | Cursor: before_4* :: With it comes a cursor: the last post seen. It names a post, not a position.",
            "Feed: 8* 7* 6 5 4 3 2 1 | Page_1: 6 5 4 | Cursor: before_4 :: Posts 8 and 7 arrive. Post 4 is still post 4, so the cursor means the same thing.",
            "Feed: 8~ 7~ 6~ 5~ 4* 3 2 1 | Page_1: 6 5 4 | Cursor: before_4* :: Page 2 asks `WHERE id < 4 LIMIT 3`. The index jumps straight to post 4. Nothing above it is read.",
            "Feed: 8~ 7~ 6~ 5~ 4~ 3* 2* 1* | Page_1: 6 5 4 | Page_2: 3+ 2+ 1+ :: It returns 3, 2, 1: exactly what the user expected.",
            "Feed: 8* 7* 6 5 4 3 2 1 | Page_1: 6 5 4 | Page_2: 3 2 1 | New_on_top: 8* 7* :: The new posts are not lost. They sit above the first page, and the app can show a note that says 2 new posts.",
            "Feed: 8 7 6 5 4 3 2 1 | Page_1: 6+ 5+ 4+ | Page_2: 3+ 2+ 1+ :: !!No repeats, no gaps, and page 1,000 costs the same as page 2. The price: you cannot jump to an arbitrary page.",
        ]],
    });

    grid("hld-datastore-choice", "Match the query to the store", [
        "query,rate,store,why; charge an order,50/s,?*,; latest messages,30k/s,?,; search by words,2k/s,?,; sales by month,1/min,?, :: Write the queries first. The store column stays empty until each query is described.",
        "query,rate,store,why; charge an order,50/s,relational+,transactions; latest messages,30k/s,?*,; search by words,2k/s,?,; sales by month,1/min,?, :: Money needs several rows to change together: **relational**.",
        "query,rate,store,why; charge an order,50/s,relational,transactions; latest messages,30k/s,wide-column+,one partition + sorted; search by words,2k/s,?*,; sales by month,1/min,?, :: One key, sorted by time, very high rate: **wide-column**.",
        "query,rate,store,why; charge an order,50/s,relational,transactions; latest messages,30k/s,wide-column,one partition + sorted; search by words,2k/s,search index+,relevance (derived); sales by month,1/min,?*, :: Words and ranking: a **search index**, fed from the source of truth.",
        "query,rate,store,why; charge an order,50/s,relational,transactions; latest messages,30k/s,wide-column,one partition + sorted; search by words,2k/s,search index,relevance (derived); sales by month,1/min,columnar+,few columns x many rows :: Scan many rows, few columns: **columnar**.",
        "query,rate,store,why; charge an order,50/s,relational+,source of truth; latest messages,30k/s,wide-column+,source of truth; search by words,2k/s,search index*,rebuildable; sales by month,1/min,columnar*,rebuildable :: Mark which copies are derived. You must be able to rebuild those.",
        "query,rate,store,why; charge an order,50/s,relational+,source of truth; latest messages,30k/s,relational?,fine below ~10k/s; search by words,2k/s,relational?,fine for a small catalogue; sales by month,1/min,replica?,fine for small data :: !!The table shows where you may end up. Start with one relational database and split only when a row's rate forces it.",
    ]);

    flow("q-message-key", "Reading conversation c1 with two different keys", "a:API@0,1.5 n1:Node_1@1.6,0 n2:Node_2@1.6,1 n3:Node_3@1.6,2 n4:Node_4@1.6,3", "a>n1 a>n2 a>n3 a>n4", {
        id: ["Key = message id", [
            "a n1 n2 n3 n4 n1=m1_m7 n2=m3_m9 n3=m2_m8 n4=m5_m6 :: Key = message id. Each message goes to the node that its random id hashes to, so the messages of conversation `c1` are spread over all nodes.",
            "a* a>n3* n3* n1=m1_m7 n2=m3_m9 n3=m2_m8_m10 n4=m5_m6 :: Writing is easy. New message `m10` hashes to node 3: one node, one append, and writes are spread evenly.",
            "a? a=latest_50_of_c1 n1? n2? n3? n4? n1=part_of_c1 n2=part_of_c1 n3=part_of_c1 n4=part_of_c1 :: Now the read: the latest 50 of `c1`. Nothing in the key says which nodes hold them.",
            "a* a>n1* a>n2* a>n3* a>n4* n1* n2* n3* n4* :: So one read must ask **every** node.",
            "a? a>n4* n1+ n2+ n3+ n4? n4=slow a=waiting :: Three nodes answer quickly. The read still waits for the slowest one.",
            "a* n1+ n2+ n3+ n4+ a=merge,_sort,_keep_50 :: Then the API merges four partial lists, sorts them by time and keeps 50.",
            "a! a>n1* a>n2* a>n3* a>n4* n1! n2! n3! n4! a=30,000_reads/s n1=30,000/s n2=30,000/s n3=30,000/s n4=30,000/s :: At `30,000` reads per second every node receives `30,000` requests: `120,000` node reads in total.",
            "a! n1 n2 n3 n4 a=ask_all,_then_merge :: !!Even writes, scattered reads. Every read touches every node, so adding nodes makes each read wider, not faster.",
        ]],
        conv: ["Key = conversation + month", [
            "a n1 n2 n3 n4 n1=c4 n2=c1_c9 n3=c7 n4=c2 :: Key = conversation + month. The partition key picks the node, so all of `c1` lives on node 2, sorted by time.",
            "a* a>n2* n2* n1=c4 n2=c1:_append_m10 n3=c7 n4=c2 :: A new message for `c1` goes to node 2 and is added at the end of its partition.",
            "a* a=latest_50_of_c1 n1 n3 n4 n2? n1=c4 n2=c1_c9 n3=c7 n4=c2 :: Now the read: the latest 50 of `c1`. The key says exactly where to go.",
            "a* a>n2* n2* n1 n3 n4 n1=c4 n3=c7 n4=c2 n2=c1,_newest_first :: One read asks **one** node.",
            "a+ a>n2+ n2+ n1 n3 n4 n1=c4 n3=c7 n4=c2 n2=seek,_read_50_rows :: Node 2 seeks to the newest end of the partition and reads 50 rows that already lie in order. No merge, no sort.",
            "a a>n1* a>n3* a>n4* n1* n3* n4* n2+ n1=c4 n3=c7 n4=c2 n2=c1 :: Meanwhile the other nodes serve other conversations. `30,000` reads per second mean `30,000` node reads, not `120,000`.",
            "a n1 n3 n4 n2? n1=c4 n3=c7 n4=c2 n2=c1-Jan_c1-Feb :: A chat that never ends would grow one partition for ever. The month in the key starts a fresh partition each month, and older pages read the month before.",
            "a+ n1+ n2+ n3+ n4+ :: !!Data that is read together lives together, so adding nodes adds capacity. The price: all messages by one user now needs a second table.",
        ]],
    }, { py: 66 });

    flow("hld-cache-aside", "Cache-aside: miss, hit, write, repeat", "a:App@0,1 c:Cache@1.8,0 d:Database@1.8,2", "a>c:1_get c>a a>d:2_read d>a", [
        "a* a>c* c* c=empty d=price_10 :: A read asks the cache first.",
        "c! a=miss c=empty d=price_10 :: **Miss.** Nothing is stored yet.",
        "a>d* d* a* d=price_10 c=empty :: The app reads the database, about `20 ms`.",
        "a>c* c+ c=price_10_ttl_60s a>c=3_store d=price_10 :: It stores the answer with a TTL.",
        "a* a>c* c>a* c+ c=price_10 d=price_10 :: The next thousand reads **hit** the cache, about `1 ms` each. The database is idle.",
        "a>d* d* a>d=write_12 d=price_12 c=price_10 c? :: A price change is written to the **database first**.",
        "a>c* a>c=delete c! c=deleted d=price_12 d+ :: Then the cached key is deleted.",
        "a>d* d>a* a>c* c+ c=price_12_ttl_60s d=price_12 a>c=store :: The next read misses once and loads the new price.",
        "a+ c+ d+ c=price_12 d=price_12 :: !!The database stays the truth. The cache is a disposable copy, refreshed by misses and bounded by a TTL.",
    ], { py: 74 });

    rows("q-lru", "LRU with three slots", [
        "Request: A* | Cache_(old_to_new): A* | Result: miss! :: `A` is loaded from the database.",
        "Request: B* | Cache_(old_to_new): A B* | Result: miss! :: `B` is loaded.",
        "Request: C* | Cache_(old_to_new): A B C* | Result: miss! :: The cache is now full.",
        "Request: A* | Cache_(old_to_new): B C A* | Result: hit+ :: `A` is found and moves to the recent end.",
        "Request: D* | Cache_(old_to_new): C A D* | Evicted: B! :: Full. `B` was untouched the longest, so it goes.",
        "Request: A* | Cache_(old_to_new): C D A* | Result: hit+ :: Popular `A` survives because it keeps being used.",
        "Request: B* | Cache_(old_to_new): D A B* | Evicted: C! :: `B` misses again. Unpopular items take turns.",
        "Cache_(old_to_new): D A+ B :: !!LRU keeps what is used often without counting anything. That is why a small cache can serve most reads.",
    ]);

    seq("q-cache-race", "Which goes first: the commit or the delete?", "Writer|Cache|Reader|Database", {
        wrong: ["Delete, then commit", [
            "@1 price = 10 :: At the start the cache and the database both hold price `10`. A writer wants to change it to `12`.",
            "0>1 delete price :: The writer clears the cache first.",
            "@0 about to commit :: For a few milliseconds the cache is empty and the database still holds `10`.",
            "2>1 get price: miss :: A reader arrives exactly in this gap.",
            "2>3 read price = 10 :: It goes to the database, which still holds the **old** price.",
            "2>1 store price = 10 :: The reader puts the old price back into the cache, with no TTL.",
            "0>3 commit price = 12 :: Only now does the writer commit. It believes its work is done, because it already deleted the key.",
            "2>1 get price: hit 10 :: Every later reader hits the cache and gets `10`. Nobody asks the database again.",
            "@1 10, no expiry :: !!The database says `12`, the cache says `10`, and nothing will ever fix it.",
        ]],
        right: ["Commit, then delete + TTL", [
            "@1 price = 10, ttl 60 s :: The same start, but every cached value now carries a TTL of 60 seconds.",
            "0>3 commit price = 12 :: The writer commits first.",
            "2>1 get price: hit 10 :: A reader in the gap sees the old price. Stale, but only for a few milliseconds.",
            "0>1 delete price :: The writer deletes the key, and the stale copy is gone.",
            "2>1 get price: miss :: The next reader misses.",
            "2>3 read price = 12 :: It loads the new price from the database.",
            "2>1 store 12, ttl 60 s :: The cache is right again.",
            "@2 rare: stores an old 10 :: One rare race remains: a slow reader that loaded `10` before the commit and stores it after the delete.",
            "@1 old 10 expires in 60 s :: !!Commit, then delete, and let the TTL bound whatever race remains: stale for milliseconds normally, for 60 seconds at worst.",
        ]],
    }, { gap: 205 });

    flow("hld-presigned-upload", "Upload straight to storage", "c:Client@0,1 a:API@1.4,0 d:Database@2.8,0 b:Blob_Storage@1.4,2 w:Worker@2.8,2 e:CDN@0,2.6", "c>a:1_start a>d a>c c>b:2_bytes b>w:3_event w>d:4_ready b>e e>c", [
        "c* c>a* a* c>a=may_I_upload? :: The client asks permission. The API checks the user, type and size.",
        "a* a>d* d* d=status_pending :: A row is created with status `pending`.",
        "a>c* c* a>c=presigned_URL d=status_pending :: The API returns a URL that is valid for a few minutes and one key only.",
        "c* c>b* b* a d=status_pending c>b=2_GB :: The bytes go **directly** to storage. The API server is not involved.",
        "b>w* w* b+ d=status_pending w=check,_resize :: Storage emits an event. A worker checks the real type and makes smaller copies.",
        "w+ w>d* d+ d=status_ready b+ :: Only now is the photo visible.",
        "b>e* e* e>c* c+ d=status_ready e=cached :: Viewers read through the CDN.",
        "c! d? d=pending_for_a_day b? :: If the client vanishes mid-upload, a cleanup job removes the leftovers.",
        "c+ a+ d+ b+ w+ e+ :: !!Your servers handle permission and metadata. Storage and CDN handle the bytes.",
    ]);

    rows("q-multipart", "A 5 GB upload that drops once", {
        single: ["Single request", [
            "Sent: 0% | Stored: :: A `5 GB` file over a `50 Mbps` link, about `6 MB` per second. One request needs `800 s`.",
            "Sent: 10%* | Stored: :: One long request begins. Storage can only keep the file once the whole body has arrived.",
            "Sent: 50%* | Stored: :: Halfway, after `400 s`. The server still has no usable file.",
            "Sent: 90%! | Stored: nothing! :: The mobile network drops at `90%`, after `720 s`. The request fails.",
            "Sent: 90%! | Stored: nothing! | Lost: 4.5_GB! :: The `4.5 GB` already sent cannot be resumed. There is no way to ask for the rest only.",
            "Sent: 0%? | Stored: nothing | Lost: 4.5_GB :: The client starts again from the first byte.",
            "Sent: 90%* | Stored: nothing | Lost: 4.5_GB :: It passes `90%` again. Any second drop would reset the work once more.",
            "Sent: 100% | Stored: file+ | Total_sent: 9.5_GB! :: The second try succeeds. `4.5 + 5 = 9.5 GB` crossed the network.",
            "Sent: 100% | Stored: file+ | Total_sent: 9.5_GB! | Total_time: 1,520_s! :: !!A drop near the end nearly doubles the work: `1,520 s` instead of `800 s`. The larger the file, the worse it gets.",
        ]],
        parts: ["100 MB parts", [
            "Parts: 1 2 3 ... 44 45 ... 50 | Stored: :: The same `5 GB` file is cut into `50` numbered parts of `100 MB` each.",
            "Parts: 1* 2 3 ... 44 45 ... 50 | Stored: :: Part `1` is uploaded as its own request. It takes `16 s`.",
            "Parts: 1+ 2+ 3* ... 44 45 ... 50 | Stored: 2_parts :: Each finished part is confirmed and kept by storage. The client ticks it off its checklist.",
            "Parts: 1+ 2+ 3+ ... 44+ 45* ... 50 | Stored: 44_parts :: After `704 s`, `44` parts are safe and part `45` is in flight.",
            "Parts: 1+ 2+ 3+ ... 44+ 45! ... 50 | Stored: 44_parts :: The network drops during part `45`, near the `90%` mark. Only that part is lost.",
            "Ask: which_parts_exist?* | Stored: 44_parts+ :: The network returns. The client asks storage what already arrived.",
            "Ask: missing:_45_to_50+ | Parts: 1+ 2+ 3+ ... 44+ 45 ... 50 | Stored: 44_parts :: The answer is `1` to `44`. So only `45` to `50` are still needed.",
            "Parts: 1+ 2+ 3+ ... 44+ 45* ... 50 | Stored: 44_parts :: It resends part `45`, the one that was cut off, and continues with the rest.",
            "Parts: 1+ 2+ 3+ ... 44+ 45+ ... 50+ | Stored: 50_parts+ | Complete: join_the_parts* :: All `50` parts exist. The client says `complete`, and storage joins them into one object.",
            "Stored: file+ | Total_sent: 5.1_GB+ | Total_time: 816_s+ :: !!A failure costs at most one part, however large the file is: `816 s` instead of `1,520 s`. Add a rule that deletes abandoned parts.",
        ]],
    });

    bars("hld-queue-burst", "Backlog during and after a 60-second spike (thousands)", [
        "Arriving_per_s=0.6 Workers_per_s=1 Backlog=0+ :: Normal load: `600/s` arrive and workers can do `1,000/s`. The queue is empty.",
        "Arriving_per_s=5* Workers_per_s=1 Backlog=80* :: A spike of `5,000/s`. After 20 s the backlog is `80,000`.",
        "Arriving_per_s=5* Workers_per_s=1 Backlog=160? :: After 40 s: `160,000`. Users still get instant answers from the API.",
        "Arriving_per_s=5* Workers_per_s=1 Backlog=240! :: The spike ends at 60 s with `240,000` waiting.",
        "Arriving_per_s=0.6+ Workers_per_s=1 Backlog=120? :: Workers drain `400/s` more than arrives. After 5 minutes: `120,000`.",
        "Arriving_per_s=0.6+ Workers_per_s=1+ Backlog=0+ :: After 10 minutes the queue is empty again. Nothing was lost.",
        "Arriving_per_s=1.2! Workers_per_s=1 Backlog=240! :: But if arrivals stay **above** worker speed, the backlog never drains.",
        "Arriving_per_s=0.6+ Workers_per_s=1+ Backlog=0+ :: !!A queue turns a burst into a delay. It cannot fix a permanent shortage of workers.",
    ], "spike|healthy|too much|draining", "k");

    seq("q-redelivery", "Crash after the charge, before the confirmation", "Queue|Worker|Payment provider", {
        plain: ["Plain consumer", [
            "0>1 charge order 9 :: The queue delivers the message and hides it for 30 seconds.",
            "1>2 charge $25 :: The worker charges the card.",
            "@1 crash :: It crashes before confirming.",
            "@0 message visible again :: The queue saw no confirmation, so it assumes the work was not done.",
            "0>1 charge order 9 :: A second worker receives the same message.",
            "1>2 charge $25 again :: !!The customer pays `$50`. Redelivery is normal queue behaviour, not a rare bug.",
        ]],
        idem: ["Idempotent consumer", [
            "0>1 charge order 9 :: The same message arrives.",
            "1>2 charge, key=order-9 :: The worker sends the order as an idempotency key.",
            "@1 crash :: It crashes before confirming.",
            "0>1 charge order 9 :: The message is delivered again.",
            "1>2 charge, key=order-9 :: The second worker sends the same key.",
            "2>1 same receipt :: The provider recognises the key and charges nothing.",
            "1>0 confirm :: The message is removed.",
            "@2 charged once :: !!You cannot prevent duplicates, but you can make them harmless.",
        ]],
    }, { gap: 240 });

    rows("q-poison", "Three attempts, then the dead-letter queue", [
        "Queue: m1* m2 BROKEN m4 | Done: | Dead_letters: :: Workers take messages from the front.",
        "Queue: BROKEN* m4 | Done: m1+ m2+ | Dead_letters: :: Two succeed. `BROKEN` is next.",
        "Queue: m4* BROKEN_(try_2)? | Done: m1 m2 | Dead_letters: :: It fails and goes back with its attempt count.",
        "Queue: BROKEN_(try_2)* | Done: m1 m2 m4+ | Dead_letters: :: `m4` is not blocked.",
        "Queue: BROKEN_(try_3)! | Done: m1 m2 m4 | Dead_letters: :: Third and last attempt.",
        "Queue: | Done: m1 m2 m4 | Dead_letters: BROKEN! :: Parked with its error message, and someone is alerted.",
        "Queue: BROKEN_(fixed)* | Done: m1 m2 m4 | Dead_letters: :: After a code fix, dead letters can be sent through again.",
        "Queue: | Done: m1+ m2+ m4+ BROKEN+ :: !!Bound the retries and keep the evidence. One bad message must never stop the good ones.",
    ]);

    flow("hld-replication", "One leader, two followers", "w:Writes@0,0.3 l:Leader@1.3,0.3 f1:Follower_1@2.6,0 f2:Follower_2@2.6,1.2 r:Reads@3.9,0.6", "w>l l>f1:sync l>f2:async r>f1 r>f2", [
        "w l f1 f2 r l=v1 f1=v1 f2=v1 :: All copies agree on `v1`.",
        "w* w>l* l* l=v2 f1=v1 f2=v1 :: A write arrives. Only the leader takes writes.",
        "l* l>f1* f1* l=v2 f1=v2 f2=v1 :: It waits for the **synchronous** follower in another zone.",
        "w+ l+ f1+ f2? l=v2_(ack) f1=v2 f2=v1 :: Two copies exist, so the client gets its OK. Follower 2 is still behind.",
        "r* r>f2* f2? f2=v1 l=v2 f1=v2 :: A reader on follower 2 gets the **old** value. That is replication lag.",
        "l>f2* f2+ f1+ l+ l=v2 f1=v2 f2=v2 :: Milliseconds later it catches up.",
        "l! w? f1+ f2+ l=dead f1=v2 f2=v2 :: The leader dies.",
        "f1* f1=new_leader l! f2=v2 l>f1~ l>f2~ w=redirected :: Follower 1 is promoted. It has every acknowledged write.",
        "f1+ f2+ r+ l! l>f1~ l>f2~ f1=leader :: !!Replication buys read capacity and survival. Every copy still does every write, so it cannot fix a write bottleneck.",
    ]);

    flow("q-read-your-writes", "Route by the position the user last wrote", "u:Writer@0,0 o:Other_users@0,1.6 l:Leader@1.8,0 r:Replica@1.8,1.6", "u>l u>r o>r l>r:copy", [
        "u o l r l=pos_1 r=pos_1 :: Leader and replica are both at position 1.",
        "u* u>l* l* l=pos_2 r=pos_1 u=wrote_2 :: The user saves a change. The leader returns position `2`.",
        "u* u>r* r! r=pos_1_<_2 l=pos_2 u=wrote_2 :: Reloading from the replica would show the old name: it is still at 1.",
        "u* u>l* l+ l=pos_2 r=pos_1 u=wrote_2 :: So this user's read goes to the **leader**.",
        "o* o>r* r+ r=pos_1 l=pos_2 :: Everyone else keeps using the replica. They cannot tell.",
        "l>r* r* r=pos_2 l=pos_2 :: The replica catches up.",
        "u* u>r* r+ r=pos_2_>=_2 l=pos_2 :: Now the writer may use the replica again.",
        "u+ o+ l+ r+ :: !!Give the stronger guarantee only to the user who needs it, and only for as long as needed.",
    ]);

    rows("q-failover", "Leader failure on a timeline", [
        "Time: 0_s | Leader: writing+ | Follower: 200_ms_behind? | Clients: ok+ :: Normal: the follower is `200 ms` behind.",
        "Time: 1_s | Leader: crashed! | Follower: missing_400_writes! | Clients: errors! :: The leader dies. 400 acknowledged writes were never copied.",
        "Time: 6_s | Leader: check_1_failed! | Follower: waiting? | Clients: errors! :: First failed check. It could be a network hiccup.",
        "Time: 16_s | Leader: check_3_failed! | Follower: waiting? | Clients: errors! :: Third failure. Now it is declared dead.",
        "Time: 17_s | Old_leader: fenced_off* | Follower: promoting* | Clients: errors! :: First make sure the old leader cannot accept writes. Then promote.",
        "Time: 26_s | Follower: new_leader+ | Clients: reconnected+ :: Clients are redirected. Down for about `25 s`.",
        "Loss: lag_x_write_rate* | Downtime: detection_+_promotion* :: !!Synchronous copies reduce the loss. Faster detection reduces downtime but causes more false alarms.",
    ]);

    bars("hld-shard-key", "Share of writes per shard under three keys", {
        date: ["Key: order date", [
            "Shard_1=25 Shard_2=25 Shard_3=25 Shard_4=25 :: The goal: four shards with a quarter of the writes each. The candidate key is `order_date`.",
            "Shard_1=100* Shard_2=0 Shard_3=0 Shard_4=0 :: An order arrives. All orders of today share one key value, so they all hash to the same shard, here shard 1.",
            "Shard_1=100! Shard_2=0 Shard_3=0 Shard_4=0 :: **Today** takes `100%` of the writes. The other three shards do nothing.",
            "Shard_1=0 Shard_2=100! Shard_3=0 Shard_4=0 :: At midnight the value changes. Here it lands on shard 2: the hot spot moved, but it is still one shard.",
            "Shard_1=0 Shard_2=100! Shard_3=0 Shard_4=0 Shard_5=0 Shard_6=0 Shard_7=0 Shard_8=0 :: Double the shards. Today is still one value, so one shard still takes every write.",
            "Shard_1=25? Shard_2=25? Shard_3=25? Shard_4=25? :: Reads differ: orders of one past week are easy to find. But `my orders` has no date, so it asks all four shards.",
            "Shard_1=0 Shard_2=0 Shard_3=100! Shard_4=0 :: A range of dates per shard does the same: all new writes go to the newest range.",
            "Shard_1=0 Shard_2=0 Shard_3=100! Shard_4=0 :: !!A key that always grows sends all new writes to one place. Adding machines does not help.",
        ]],
        country: ["Key: country", [
            "Shard_1=25 Shard_2=25 Shard_3=25 Shard_4=25 :: The goal is the same. The candidate key is now `country`, with about `200` possible values.",
            "Shard_1=40! Shard_2=0 Shard_3=0 Shard_4=0 :: One country has `40%` of the orders. All of them go to one shard, here shard 1.",
            "Shard_1=40! Shard_2=15* Shard_3=14* Shard_4=14* :: The other countries are spread by their hash. Shards 2 to 4 get their share.",
            "Shard_1=57! Shard_2=15 Shard_3=14 Shard_4=14 :: Some other countries also hash to shard 1. It now holds `57%` of the writes.",
            "Shard_1=57! Shard_2=15 Shard_3=14 Shard_4=14 :: Shard 1 reaches its limit first. The other three have room that cannot be used.",
            "Shard_1=40! Shard_2=9 Shard_3=9 Shard_4=9 Shard_5=8 Shard_6=9 Shard_7=8 Shard_8=8 :: Add four more shards. The small countries spread out, but the big one is one value: its shard keeps `40%` at least.",
            "Shard_1=57* Shard_2=15 Shard_3=14 Shard_4=14 :: `Orders in one country` asks one shard. `My orders` without a country asks all of them.",
            "Shard_1=57! Shard_2=15 Shard_3=14 Shard_4=14 :: !!Too few distinct values and too much skew. One value cannot be split across shards.",
        ]],
        customer: ["Key: customer id", [
            "Shard_1=25 Shard_2=25 Shard_3=25 Shard_4=25 :: The goal is the same. The candidate key is now `customer_id`, with very many distinct values.",
            "Shard_1=26* Shard_2=0 Shard_3=0 Shard_4=0 :: Each customer id is hashed. Many customers land on shard 1.",
            "Shard_1=26+ Shard_2=24+ Shard_3=25+ Shard_4=25+ :: No customer is much bigger than the rest, so the writes are nearly even.",
            "Shard_1=26+ Shard_2=24+ Shard_3=25+ Shard_4=25+ :: Today's new orders come from many customers, so all four shards work together.",
            "Shard_1=26* Shard_2=24 Shard_3=25 Shard_4=25 :: `My orders` carries the customer id, so it asks exactly one shard.",
            "Shard_1=26? Shard_2=24? Shard_3=25? Shard_4=25? :: `All orders today` has no customer id, so it must ask every shard. Send such questions to a warehouse.",
            "Shard_1=13+ Shard_2=12+ Shard_3=13+ Shard_4=12+ Shard_5=13+ Shard_6=12+ Shard_7=12+ Shard_8=13+ :: Add four shards and move part of the customers. The load per shard drops to about half.",
            "Shard_1=26+ Shard_2=24+ Shard_3=25+ Shard_4=25+ :: !!Pick the key that your main query already has, and check that no single value dominates.",
        ]],
    }, "queried|even|hot", "%");

    rows("q-giant-tenant", "Isolating one giant tenant", [
        "Shard_1: giant! co4 | Shard_2: co1 co7 | Shard_3: co2 co9 | Shard_4: co3 co5 :: Every company hashes to one shard. The giant sits on shard 1.",
        "Shard_1: giant! giant! giant! co4 | Shard_2: co1 co7 | Shard_3: co2 co9 | Shard_4: co3 co5 :: It keeps growing. Shard 1 is full while others are half empty.",
        "Lookup: giant_->_4_buckets* | Shard_1: giant! co4 | Shard_2: co1 co7 | Shard_3: co2 co9 | Shard_4: co3 co5 :: Record the exception in a small lookup table.",
        "Shard_1: giant#0* co4 | Shard_2: giant#1* co1 co7 | Shard_3: giant#2* co2 co9 | Shard_4: giant#3* co3 co5 :: Its rows spread over four buckets.",
        "Query_co7: shard_2_only+ | Query_giant: 4_buckets_+_merge? :: Small tenants are unaffected. The giant pays a small merge cost.",
        "Shard_1: giant#0+ co4+ | Shard_2: giant#1+ co1+ co7+ | Shard_3: giant#2+ co2+ co9+ | Shard_4: giant#3+ co3+ co5+ :: !!Keep the simple key for everyone and treat the few outliers as explicit exceptions.",
    ]);

    flow("hld-circuit-breaker", "Circuit breaker states", "c:Caller@0,0.5 b:Breaker@1.4,0.5 s:Service@2.8,0 f:Fallback@2.8,1.4", "c>b b>s b>f", [
        "c* c>b* b+ b>s* s+ b=closed :: **Closed:** calls pass through normally.",
        "c* c>b* b? b>s* s! b=1_failure :: The service starts timing out. The breaker counts.",
        "c* c>b* b? b>s* s! b>f* f+ b=2_failures :: Each failure still costs the caller a full timeout.",
        "b! s! b=open c b>s~ :: Third failure: the breaker **opens**.",
        "c* c>b* b! b>f* f+ s? b=open b>s~ s=can_recover :: Calls now fail instantly and use the fallback. The service gets a rest.",
        "c b* b>s* s* b=half-open,_1_probe :: After the cool-down, **one** test call goes through.",
        "b! s! b=open_again b>f* f+ b>s~ :: If the probe fails, wait again.",
        "b+ s+ b>s* c+ b=closed :: If it succeeds, the breaker closes and traffic returns.",
        "c+ b+ s+ f+ :: !!A breaker turns slow failures into fast ones, which protects both sides.",
    ]);

    bars("q-slow-dependency", "Threads in use out of 200", {
        none: ["No timeout", [
            "Waiting_on_recs=30+ Other_work=20+ Free=150 :: Healthy: `1,000 rps x 0.05 s = 50` threads are busy. About `30` of them wait on recommendations.",
            "Waiting_on_recs=30* Other_work=20 Free=150 :: Recommendations slows from `30 ms` to `10 s`. It does not fail, so nothing counts as an error.",
            "Waiting_on_recs=80? Other_work=20 Free=100 :: `0.05 s` later, `50` more threads wait. Each one is held for `10 s`.",
            "Waiting_on_recs=130? Other_work=20 Free=50 :: After `0.1 s`, `1,000` new requests per second keep arriving and almost none finish.",
            "Waiting_on_recs=200! Other_work=0! Free=0! :: After about `0.2 s`, all `200` threads wait on recommendations.",
            "Waiting_on_recs=200! Other_work=0! Free=0! :: Little's Law: `1,000 rps x 10 s = 10,000` threads would be needed. A bigger pool of `400` only buys `0.2 s` more.",
            "Waiting_on_recs=200! Other_work=0! Free=0! :: Login, search and checkout share this pool. They do not need recommendations, yet they cannot get a thread.",
            "Waiting_on_recs=200! Other_work=0! Free=0! :: !!An optional feature took the whole site down by being slow. A call with no timeout can hold your threads for as long as it likes.",
        ]],
        safe: ["Timeout + breaker + fallback", [
            "Waiting_on_recs=30+ Other_work=20+ Free=150 :: The same healthy start. Now each recommendations call has a `100 ms` timeout and a circuit breaker.",
            "Waiting_on_recs=80? Other_work=20 Free=100 :: Recommendations slows to `10 s`. Threads start to wait, as before.",
            "Waiting_on_recs=100? Other_work=20 Free=80 :: The first calls give up after `100 ms`. So at most `1,000 x 0.1 = 100` threads wait.",
            "Waiting_on_recs=100! Other_work=20 Free=80 :: A few timeouts in a row, `3` in the code here, make the breaker **open**.",
            "Waiting_on_recs=0+ Other_work=20+ Free=180+ :: While it is open, the call is skipped at once. Nobody waits any more.",
            "Waiting_on_recs=0+ Other_work=20+ Free=180+ :: The page shows popular items instead of personal ones. Login and checkout work normally.",
            "Waiting_on_recs=1* Other_work=20 Free=179 :: After a cool-down the breaker is **half-open**: it lets one test call through.",
            "Waiting_on_recs=0 Other_work=20 Free=180 :: The test call times out too, so the breaker opens again for another cool-down.",
            "Waiting_on_recs=30+ Other_work=20+ Free=150+ :: A later test call succeeds. The breaker closes and personal picks return.",
            "Waiting_on_recs=30+ Other_work=20+ Free=150+ :: !!Users lost one panel, not the page. Timeout first, then breaker, then fallback.",
        ]],
    }, "active|healthy|exhausted|waiting");

    bars("q-jitter", "Requests arriving per 100 ms after a shared failure", {
        fixed: ["Fixed 1 s delay", [
            "t=0s=1000! t=1s=0 t=2s=0 t=3s=0 capacity=100 :: `1,000` clients fail at the same instant. The server can take `100` requests per `100 ms`.",
            "t=0s=1000 t=1s=0 t=2s=0 t=3s=0 capacity=100 :: Every client waits exactly `1 s`. The server is quiet, but nothing is being served.",
            "t=0s=1000 t=1s=1000! t=2s=0 t=3s=0 capacity=100 :: One second later, all `1,000` return in the same `100 ms`.",
            "t=0s=1000 t=1s=100+ t=2s=0 t=3s=0 capacity=100 :: At best `100` are served. The other `900` fail.",
            "t=0s=1000 t=1s=1000 t=2s=900! t=3s=0 capacity=100 :: The `900` wait exactly `1 s` again and return together.",
            "t=0s=1000 t=1s=1000 t=2s=900 t=3s=800! capacity=100 :: Again `100` get through and `800` come back as one block.",
            "t=1s=1000 t=2s=900 t=3s=800 t=10s=100+ capacity=100 :: This repeats every second. The last `100` clients succeed only at `t = 10 s`.",
            "t=1s=1000! t=2s=900! t=3s=800! t=10s=100+ capacity=100 :: In total `5,500` retries were sent to serve `1,000` clients. An overloaded server often does even worse.",
            "t=1s=1000! t=2s=900! t=3s=800! t=10s=100 capacity=100 :: !!A fixed delay only postpones the spike and keeps the clients in step.",
        ]],
        jitter: ["Backoff + full jitter", [
            "t=0.0s=1000! t=0.1s=0 t=0.3s=0 t=1.0s=0 capacity=100 :: The same failure: `1,000` clients at `t = 0`.",
            "t=0.0s=1000 t=0.1s=100? t=0.3s=100? t=1.0s=100? capacity=100 :: Each client picks a **random** moment in the next `1 s`. That is about `100` per `100 ms`.",
            "t=0.0s=1000 t=0.1s=108* t=0.3s=0 t=1.0s=0 capacity=100 :: At `0.1 s`, `108` arrive. `100` are served and only `8` fail.",
            "t=0.0s=1000 t=0.1s=108 t=0.3s=0 t=1.0s=0 capacity=100 :: Those `8` double their window: each picks a random moment in the next `2 s`.",
            "t=0.0s=1000 t=0.1s=108 t=0.3s=120? t=1.0s=0 capacity=100 :: The busiest moment has `120` requests, not `1,000`. `20` of them try again later.",
            "t=0.1s=108 t=0.3s=120 t=0.5s=98+ t=1.0s=0 capacity=100 :: From `0.5 s` to `0.9 s` the arrivals fit under the limit. By `0.9 s`, `864` clients are done.",
            "t=0.1s=108 t=0.3s=120 t=0.5s=98 t=1.0s=109? capacity=100 :: At `1.0 s` the last first retries arrive. Now `964` are served.",
            "t=0.3s=120 t=1.0s=109 t=2.1s=7+ t=5.0s=0 capacity=100 :: The `36` left are spread thinly over later moments, a few at a time.",
            "t=0.3s=120 t=1.0s=109 t=2.1s=7 t=5.0s=1+ capacity=100 :: The last client succeeds at `5.0 s`. Only `1,052` retries were needed.",
            "t=0.3s=120+ t=1.0s=109+ t=2.1s=7+ t=5.0s=1+ capacity=100 :: !!Randomness breaks the synchronisation, and growing windows lower the pressure: done in `5 s` instead of `10 s`.",
        ]],
    }, "arriving|served|too many");

    flow("hld-shortener", "Building the URL shortener in the order you would explain it", "u:User@0,1 lb:Balancer@1,1 s:Link_Service@2,1 c:Cache@3,0 db:Primary_DB@3,1 r:Replica@4,1 g:ID_Ranges@3,2 q:Click_Queue@2,2.2 a:Analytics@1,2.2", "u>lb lb>s s>c s>db db>r s>g s>q q>a s>r", [
        "u* u>lb* lb* lb>s* s* db* s>db* c~ r~ g~ q~ a~ :: The simplest design that works: a stateless service and one table keyed by code.",
        "s* s>g* g* s>db* db+ c~ r~ q~ a~ g=1-1000,_1001-2000 :: **Create:** the service takes the next ID from its leased range and stores the row.",
        "u* s* s>db* db! c~ r~ g q~ a~ db=12k_reads/s :: **Redirect:** 12,000 reads per second is a lot for one node.",
        "s* s>c* c* db+ r~ g q~ a~ c=95%_hits :: Links never change, so they cache perfectly. 95% hits leaves 600 reads per second.",
        "db* db>r* r* c+ g q~ a~ :: A replica gives failover and takes the cache misses if the primary dies.",
        "s* s>q* q* q>a* a* c+ db+ r+ g :: Click counts go through a queue so redirects never wait.",
        "c! s* s>r* r? db? g q a c=down :: Cache dies: the replicas must carry 12,000/s. Size them for it, or accept slower redirects.",
        "a! q? s+ u+ c+ db+ r+ g q=holding_events :: Analytics dies: events wait in the queue and redirects are unaffected.",
        "u+ lb+ s+ c+ db+ r+ g+ q+ a+ :: !!Every box answers a number or a failure from the first five minutes of the design.",
    ]);

    rows("q-code-generation", "Two servers lease ranges", [
        "Counter: next=1 | Server_A: | Server_B: :: One small table holds the next free number.",
        "Counter: next=1001* | Server_A: 1..1000* | Server_B: :: Server A leases `1..1000` in one atomic update.",
        "Counter: next=2001* | Server_A: 1..1000 | Server_B: 1001..2000* :: Server B gets the next block. The ranges cannot overlap.",
        "Counter: next=2001 | Server_A: 1* 2* 3* | Server_B: 1001* 1002* :: Both hand out numbers without talking to anyone.",
        "Raw: 1 2 3 | Scrambled: k9Xq2Zb* 4TfLm0c* Q7a1vRe* :: A one-to-one scramble hides the order (codes shown are illustrative).",
        "Counter: next=2001 | Server_A: crashed_at_412! | Server_B: 1001..2000 :: A crash wastes 588 numbers out of 3.5 trillion.",
        "Counter: next=3001 | Server_A2: 2001..3000+ | Server_B: 1001..2000+ :: !!Coordinate once per thousand IDs, not once per ID.",
    ]);

    flow("hld-recap-map", "Which part of the map answers which pressure?", "u:Users@0,1 e:CDN@1,1 l:Balancer@2,1 s:Services@3,1 c:Cache@4,0 d:Primary_DB@4,1 r:Replicas@5,1 q:Queue@4,2 w:Workers@5,2 b:Blob@1,2.2", "u>e e>l l>s s>c s>d d>r s>q q>w e>b", [
        "u* e l s c d r q w b :: The map from the first sixteen topics. Follow the pressures.",
        "u* u>e* e* e>b* b* :: **Distance and heavy files:** CDN and blob storage.",
        "l* l>s* s* s=x_N :: **App CPU:** more stateless servers behind the balancer.",
        "s* s>c* c* d+ :: **Repeated reads:** the cache.",
        "d* d>r* r* :: **More reads, or a dead primary:** replicas.",
        "d* d=split_by_key :: **Too many writes or too much data:** partition the primary.",
        "s* s>q* q* q>w* w* :: **Slow extra work and bursts:** queue and workers.",
        "u+ e+ l+ s+ c+ d+ r+ q+ w+ b+ :: !!You can point at any box and name the pressure it answers. That is High Level Design at the Basic level.",
    ], { px: 150 });

    flow("hld-cap", "One write, one broken link, two choices", "a:Client_A@0,0.5 n1:Node_1@1.2,0.5 n2:Node_2@2.8,0.5 b:Client_B@4,0.5", "a>n1 n1>n2:replicate b>n2 n2>b", {
        c: ["Choose consistency", [
            "a n1 n2 b n1=x=1 n2=x=1 :: Both nodes agree: `x = 1`.",
            "n1>n2~ n1 n2 n1=x=1 n2=x=1 ^the_link_breaks :: A partition. The nodes cannot tell a broken link from a dead peer.",
            "a* a>n1* n1* n1>n2~ n1=x=2_? n2=x=1 :: Client A wants to write `x = 2`.",
            "a! n1! n1>n2~ n1=refused n2=x=1 :: Node 1 cannot confirm it with node 2, so it refuses.",
            "b! b>n2* n2! n1>n2~ n2=refused n1=x=1 :: Node 2 refuses reads too: it cannot know whether `x` changed.",
            "n1>n2* n1+ n2+ a+ b+ n1=x=2 n2=x=2 :: The link heals, the client retries, and both nodes hold `2`.",
            "a+ n1+ n2+ b+ :: !!Nobody ever saw a wrong value, but some requests got an error.",
        ]],
        a: ["Choose availability", [
            "a n1 n2 b n1=x=1 n2=x=1 :: Both nodes agree: `x = 1`.",
            "n1>n2~ n1 n2 n1=x=1 n2=x=1 ^the_link_breaks :: The same partition.",
            "a* a>n1* n1+ n1>n2~ n1=x=2 n2=x=1 a=ok :: Node 1 accepts the write on its own.",
            "b* b>n2* n2? n1>n2~ n1=x=2 n2=x=1 b=got_1 :: Client B reads the **old** value, and gets an answer.",
            "n1 n2* n1>n2~ n1=x=2 n2=x=3 b=wrote_3 :: Client B writes `3`. The two sides now disagree.",
            "n1>n2* n1? n2? n1=2_or_3? n2=2_or_3? :: The link heals. Someone must decide which value wins, or how to merge.",
            "a+ n1+ n2+ b+ :: !!Every request got an answer. The price is stale reads and a merge rule you must design.",
        ]],
    }, { px: 150 });

    rows("q-cap-merge", "Merging two carts after a partition", [
        "Side_1: book | Side_2: book :: Both sides start with the same cart.",
        "Side_1: book pen* | Side_2: book :: During the split, the phone adds a pen on side 1.",
        "Side_1: book pen | Side_2: book lamp* :: The laptop adds a lamp on side 2.",
        "Last_write_wins: book lamp+ | Lost: pen! :: Side 2 wrote later, so its version replaces the other. The pen vanishes silently.",
        "Union: book+ pen+ lamp+ | Lost: :: A union keeps every addition.",
        "Side_1: book pen removed_lamp? | Union: book pen lamp! :: But a union can bring back removed items. Deletions need their own records (tombstones).",
        "Rule: match_the_merge_to_the_meaning+ :: !!Availability during a partition moves the work to the merge. Design that rule before choosing AP.",
    ], "added|kept|lost|careful");

    seq("hld-fencing", "A paused lease holder and a fencing token", "Client 1|Lock service|Client 2|Storage", [
        "0>1 acquire :: Client 1 asks for the lease.",
        "1>0 ok, token 33 :: It gets the lease for 30 seconds with token `33`.",
        "@0 60 s pause :: Client 1 freezes. Its clock-based checks freeze too.",
        "@1 lease expires :: The lock service hears nothing and frees the lease.",
        "2>1 acquire :: Client 2 asks.",
        "1>2 ok, token 34 :: It gets token `34`.",
        "2>3 write, token 34 :: Storage accepts it and remembers `34`.",
        "0>3! write, token 33 :: Client 1 wakes up and still believes that it holds the lease.",
        "3>0 rejected: 33 < 34 :: !!The lease decides who *should* act. The fencing token at the storage decides who *can*.",
    ], { gap: 200 });

    grid("q-quorum", "Three settings, one dead node", [
        "setting,node 1,node 2,node 3,result; W=3 R=1,v2*,v2*,v2*,write waits for all; W=2 R=2,-,-,-,; W=1 R=1,-,-,-, :: **W=3:** the write goes to every node, so any single node gives a fresh read.",
        "setting,node 1,node 2,node 3,result; W=3 R=1,v2,v2,down!,writes blocked!; W=2 R=2,-,-,-,; W=1 R=1,-,-,-, :: But one dead node blocks all writes.",
        "setting,node 1,node 2,node 3,result; W=3 R=1,v2,v2,down!,writes blocked; W=2 R=2,v2*,v2*,v1,write ok; W=1 R=1,-,-,-, :: **W=2:** two confirmations are enough. Node 3 is behind.",
        "setting,node 1,node 2,node 3,result; W=3 R=1,v2,v2,down!,writes blocked; W=2 R=2,v2,v2*,v1*,read picks v2+; W=1 R=1,-,-,-, :: **R=2:** any two nodes include one with `v2`. The newer version wins.",
        "setting,node 1,node 2,node 3,result; W=3 R=1,v2,v2,down!,writes blocked; W=2 R=2,v2+,v2+,down!,both still work+; W=1 R=1,-,-,-, :: With one node down, both reads and writes continue.",
        "setting,node 1,node 2,node 3,result; W=3 R=1,v2,v2,down!,writes blocked; W=2 R=2,v2+,v2+,down!,both still work+; W=1 R=1,v2*,v1,v1*,may read v1! :: **W=1 R=1:** fast, but the sets may not meet, so a read can miss the write.",
        "setting,fresh,survives 1 down,use for; W=3 R=1,yes+,reads only,config read everywhere; W=2 R=2,yes+,both+,general data; W=1 R=1,no!,both+,metrics and logs :: !!Overlap gives freshness; slack gives availability. Choose per workload.",
    ]);

    flow("q-election", "A split cluster can have only one working leader", "n1:n1_leader@0,0 n2:n2@0,1.4 n3:n3@2,0 n4:n4@3,0.7 n5:n5@2,1.4", "n1>n2 n1>n3 n3>n4 n3>n5 n4>n5", [
        "n1* n2 n3 n4 n5 n1=term_4 :: `n1` leads in term 4. It needs three votes for every decision.",
        "n1>n3~ n1 n2 n3 n4 n5 ^the_network_splits :: The cluster splits into two and three nodes.",
        "n1* n2* n1>n3~ n1>n2* n1=2_of_5 :: `n1` can reach only one other node: two votes out of five.",
        "n1! n2! n1>n3~ n1=cannot_commit :: Two is not a majority, so `n1` cannot confirm any write.",
        "n3* n3>n4* n3>n5* n4 n5 n1>n3~ n3=asks,_term_5 n1! n2! :: `n3` hears no leader and starts an election for term 5.",
        "n3+ n4+ n5+ n1>n3~ n3=leader,_3_of_5 n1! n2! :: Three votes: a majority of the **whole** cluster.",
        "n1>n3* n3+ n4+ n5+ n1? n2? n1=sees_term_5 :: The network heals. `n1` sees a higher term and steps down.",
        "n1+ n2+ n3+ n4+ n5+ n3=leader n1=follower :: !!Two majorities of the same cluster always share a node, so two leaders cannot both make progress.",
    ]);

    grid("hld-hash-ring", "Which keys move when node D joins?", {
        mod: ["hash % N", [
            "key hash,hash % 3,owner; 25,,; 48,,; 55,,; 80,,; 91,, :: Three nodes `A`, `B`, `C` and five keys. The rule is `hash % 3`: 0 is A, 1 is B, 2 is C.",
            "key hash,hash % 3,owner; 25,1*,B*; 48,0*,A*; 55,1*,B*; 80,2*,C*; 91,1*,B* :: Each key finds its node with one small calculation. No lookup table is needed.",
            "key hash,hash % 3,owner,hash % 4,new owner; 25,1,B,,; 48,0,A,,; 55,1,B,,; 80,2,C,,; 91,1,B,, :: Node `D` joins. Now the rule is `hash % 4`, so every key has to be computed again.",
            "key hash,hash % 3,owner,hash % 4,new owner; 25,1,B,1*,B+; 48,0,A,0*,A+; 55,1,B,,; 80,2,C,,; 91,1,B,, :: Keys `25` and `48` are lucky: they get the same owner as before.",
            "key hash,hash % 3,owner,hash % 4,new owner; 25,1,B,1,B+; 48,0,A,0,A+; 55,1,B,3*,D!; 80,2,C,0*,A!; 91,1,B,3*,D! :: Keys `55` and `91` move to `D`. Key `80` moves from `C` to `A`, between two **old** nodes.",
            "key hash,owner,new owner,moved?; 25,B,B+,no; 48,A,A+,no; 55,B,D!,yes; 80,C,A!,yes; 91,B,D!,yes :: Three of five keys moved. In a cache, each moved key is now a miss and hits the database.",
            "nodes,keys that move; 3 to 4,75%!; 4 to 5,,; 9 to 10,, :: Over many keys, going from `3` to `4` nodes moves about `75%` of them.",
            "nodes,keys that move; 3 to 4,75%!; 4 to 5,80%!; 9 to 10,90%! :: On average `N / (N + 1)` of the keys move, so larger clusters move even more.",
            "nodes,keys that move; 3 to 4,75%!; 4 to 5,80%!; 9 to 10,90%! :: !!With `hash % N`, one new node moves almost every key. For a cache, this is a flush of nearly everything.",
        ]],
        ring: ["Consistent hashing", [
            "position,what; 10,node A; 25,key; 40,node B; 48,key; 55,key; 75,node C; 80,key; 91,key :: Put nodes and keys on one ring. A key belongs to the next node down the list.",
            "position,what,owner; 10,node A,; 25,key,B+; 40,node B,; 48,key,C+; 55,key,C+; 75,node C,; 80,key,A+; 91,key,A+ :: Key 25 goes to B, 48 and 55 to C. Keys 80 and 91 wrap around to A.",
            "position,what,owner; 10,node A,; 25,key,B; 40,node B,; 48,key,C; 55,key,C; 60,node D*,joins; 75,node C,; 80,key,A; 91,key,A :: Node D joins at position 60.",
            "position,what,owner; 10,node A,; 25,key,B; 40,node B,; 48,key,D!; 55,key,D!; 60,node D*,; 75,node C,; 80,key,A; 91,key,A :: Only keys between B and D move: 48 and 55.",
            "position,what,owner; 10,node A,; 25,key,B+; 40,node B,; 48,key,D; 55,key,D; 60,node D,; 75,node C,; 80,key,A+; 91,key,A+ :: Everything else stays where it was.",
            "position,what; 10,A1; 22,D1; 31,B1; 40,C1; 58,A2; 67,B2; 75,D2; 88,C2 :: With many points per node, the new node takes a little from **everyone**.",
            "nodes,keys that move; 3 to 4,25%+; 4 to 5,20%+; 9 to 10,10%+ :: !!Only about `1 / (N + 1)` of the keys move, all of them to the new node.",
        ]],
    });

    flow("q-hot-key", "100,000 reads per second for one key", "s1:App_1@0,0 s2:App_2@0,1 s3:App_50@0,2 n1:Cache_A@2,0 n2:Cache_B@2,1 n3:Cache_C@2,2", "s1>n2 s2>n2 s3>n2", {
        nodes: ["More cache nodes", [
            "s1 s2 s3 n1 n2 n3 n1=5k/s n2=5k/s n3=5k/s :: A normal day. `50` app servers share three cache nodes. One node can serve `80,000` reads per second.",
            "s1* s2* s3* s1>n2* s2>n2* s3>n2* n1 n2* n3 :: A celebrity posts. Every server asks for key `celeb`, and its hash sends all of them to node B.",
            "s1 s2 s3 s1>n2* s2>n2* s3>n2* n2! n2=100k/s n1=5k/s n3=5k/s :: Node B gets `100,000` reads per second, more than its `80,000`. It falls behind.",
            "s1! s2! s3! n2! n2=timeouts n1 n3 :: Requests time out. Keys that only share node B with `celeb` suffer too.",
            "s1 s2 s3 n2! n1* n3* n1=new_nodes n2=100k/s n3=new_nodes :: Add ninety cache nodes. The keys are spread again over more machines.",
            "s1 s2 s3 n1+ n3+ n2! n1=1k/s n2=still_100k/s n3=1k/s :: The other keys spread out. `celeb` still hashes to exactly one node.",
            "s1 s2 s3 n1~ n3! n2~ s1>n2~ s2>n2~ s3>n2~ n3=now_100k/s :: Even if the new ring moves `celeb` to another node, the whole load moves with it.",
            "s1 s2 s3 n1 n2! n3 n2=100k/s :: !!Hashing spreads keys, not requests for the same key. More nodes do not help a hot key.",
        ]],
        local: ["Local micro-cache", [
            "s1 s2 s3 s1>n2* s2>n2* s3>n2* n1 n2! n3 n2=100k/s :: The problem: `50` app servers send `100,000` reads per second for `celeb` to node B.",
            "s1* s2* s3* n1 n2 n3 s1=empty s2=empty s3=empty :: Fix: give every app server its own small cache, with entries valid for `1 s`.",
            "s1? s1>n2* n2* s2 s3 n1 n3 s1=miss :: A request reaches App 1. Its local copy is missing, so it asks node B.",
            "s1+ s1>n2~ n2 s2 s3 n1 n3 s1=copy_for_1_s :: App 1 keeps the answer in memory with an expiry one second ahead.",
            "s1+ s1>n2~ s1=2,000_reads/s n2 s2 s3 n1 n3 :: Each server gets `2,000` of these reads per second. They are answered from its own memory.",
            "s1+ s2+ s3+ s1>n2* s2>n2* s3>n2* n2+ n2=50/s n1 n3 :: All `50` servers do the same. Node B now gets one read per server per second: `50/s`.",
            "s1? s2+ s3+ s1>n2* n1 n2 n3 s1=expired :: After one second a copy expires, and that server asks once more. A change can be seen up to `1 s` late.",
            "s1+ s2+ s3+ n1+ n2+ n3+ n2=50/s :: Ten times more traffic would still send only `50` reads per second to node B.",
            "s1+ s2+ s3+ n1+ n2+ n3+ n2=50/s :: !!Load on the hot node now depends on the number of servers, not on how famous the key is.",
        ]],
    });

    seq("q-reshard", "Moving partition 7 from node A to node B", "Router|Node A|Node B", [
        "0>1 reads and writes :: All traffic for partition 7 goes to node A.",
        "1>2 snapshot at log 100 :: A sends a copy taken at log position 100. This takes minutes.",
        "0>1 writes 101..180 :: Writes continue on A during the copy.",
        "1>2 replay 101..180 :: B replays what it missed.",
        "1>2 replay 181..182 :: The gap shrinks to a few entries.",
        "@1 pause writes ~50 ms :: Only now are writes held for a moment.",
        "1>2 replay 183, equal :: B has everything.",
        "0>2 map v2: p7 -> B :: The routing map gets a new version. Traffic goes to B.",
        "@1 keep copy, then drop :: !!Long copy, short pause. The routing version tells late routers to refresh.",
    ], { gap: 240 });

    flow("hld-stampede", "A hot key expires", "u:10k_rps@0,1 c:Cache@1.5,1 d:Database@3,1 r:Refresher@2.2,2.2", "u>c c>d c>r r>d", {
        herd: ["Unprotected", [
            "u* u>c* c+ d r~ c=home:_fresh :: 10,000 reads per second, all hits. The database is idle.",
            "u* u>c* c! d r~ c=home:_expired :: The key expires.",
            "u* u>c* c! c>d* d* r~ d=100_queries :: After 10 ms, 100 identical queries are running.",
            "c>d* d! c! r~ d=2,000_queries :: The database slows down, so each rebuild takes longer.",
            "c>d* d! c! u! r~ d=5,000_queries :: A longer rebuild lets in even more misses.",
            "u! c! d! r~ d=overloaded :: !!One expired key can stop a database. The slower it gets, the worse the stampede.",
        ]],
        safe: ["Single flight + stale", [
            "u* u>c* c+ d r c=home:_fresh :: The same traffic.",
            "u* u>c* c? d r c=soft_expired,_still_usable :: The **soft** expiry passes. The value may still be served.",
            "c? c>r* r* u r=got_the_lock d :: One request takes the lock and starts a refresh.",
            "u+ u>c* c? r* r>d* d* d=1_query c=serving_old_value :: Everyone else gets the old value without waiting.",
            "c+ r+ d+ c=home:_new :: 500 ms later the new value is stored.",
            "c? r! d! u+ c=old_value_until_hard_expiry :: If the refresh fails, users still get the old value.",
            "u+ c+ d+ r+ :: !!One query instead of 5,000, and nobody waited.",
        ]],
    });

    bars("q-cold-cache", "Successful requests while an empty cache warms up", {
        open: ["Let everything in", [
            "Success=98+ Hit_rate=98+ DB_queries_(k/s)=1 :: Before the restart: `98%` hits, so only `1,000` of `50,000` requests per second reach the database.",
            "Success=0? Hit_rate=0! DB_queries_(k/s)=0 :: The cache cluster restarts. It is completely empty.",
            "Success=0! Hit_rate=0! DB_queries_(k/s)=50! :: Every request is now a miss, so all `50,000` per second go to the database.",
            "Success=0! Hit_rate=0! DB_queries_(k/s)=50! :: The database survives only `3,000` per second. Queries pile up and time out.",
            "Success=0! Hit_rate=0! DB_queries_(k/s)=50! :: A query that times out returns no value, so nothing is written into the cache.",
            "Success=0! Hit_rate=0! DB_queries_(k/s)=100! :: If clients retry each failure once, the load doubles to `100,000` per second.",
            "Success=0! Hit_rate=0! DB_queries_(k/s)=100! :: Minutes later the hit rate is still `0%`. Waiting does not help.",
            "Success=0! Hit_rate=0! DB_queries_(k/s)=100! :: !!The system is stuck: the cache cannot fill until load falls, and load cannot fall until the cache fills.",
        ]],
        capped: ["Admit 3,000 misses/s", [
            "Success=0 Hit_rate=0 DB_queries_(k/s)=0 :: The same empty cache. Now a limit admits at most `3,000` misses per second.",
            "Success=6! Hit_rate=0 DB_queries_(k/s)=3* :: Second 1: `3,000` requests are served by the database. The other `47,000` get a fast error.",
            "Success=18? Hit_rate=12? DB_queries_(k/s)=3* :: After 5 s the admitted misses have filled keys, so some requests are now hits.",
            "Success=30? Hit_rate=24? DB_queries_(k/s)=3* :: After 10 s: a hit needs no database, so it succeeds on top of the `3,000` misses.",
            "Success=50? Hit_rate=44? DB_queries_(k/s)=3* :: After 20 s half of the requests succeed. The database load has not changed.",
            "Success=65? Hit_rate=59? DB_queries_(k/s)=3* :: After 30 s about two thirds of all requests succeed.",
            "Success=89? Hit_rate=83? DB_queries_(k/s)=3* :: After 60 s most requests are hits.",
            "Success=100+ Hit_rate=97+ DB_queries_(k/s)=1.7+ :: After 2 minutes the misses no longer reach the limit, and nothing is rejected.",
            "Success=100+ Hit_rate=98+ DB_queries_(k/s)=1+ :: The hit rate settles at `98%` again, as before the restart.",
            "Success=100+ Hit_rate=98+ DB_queries_(k/s)=1+ :: !!Limit the misses to what the database can take, and the cache refills by itself.",
        ]],
    }, "limited on purpose|healthy|failing|recovering");

    flow("hld-saga", "Order saga with an orchestrator", "o:Orchestrator@1.3,0 s:Stock@0,1.6 p:Payment@1.3,1.6 c:Courier@2.6,1.6 d:Saga_State@2.9,0", "o>s o>p o>c o>d", {
        ok: ["Everything succeeds", [
            "o* o>d* d* d=started :: The orchestrator stores that a saga has begun.",
            "o* o>s* s* s=reserved d=reserving :: Step 1: reserve stock. Easy to undo.",
            "s+ o* o>p* p* s=reserved p=authorised d=stock_ok :: Step 2: authorise the card, without taking the money yet.",
            "s+ p+ o* o>c* c* s=reserved p=authorised c=booked d=payment_ok :: Step 3: book the courier.",
            "s+ p* c+ o>p* s=reserved p=captured c=booked d=all_ok :: Then capture the payment: the point of no return.",
            "o+ d+ s+ p+ c+ d=completed :: !!Each service committed locally. The stored state always tells you where the order is.",
        ]],
        fail: ["Courier fails", [
            "o* o>s* s* s=reserved d=reserving :: Step 1 succeeds.",
            "s+ o* o>p* p* s=reserved p=authorised d=stock_ok :: Step 2 succeeds.",
            "s+ p+ o* o>c* c! s=reserved p=authorised c=no_driver d=payment_ok :: Step 3 fails for good.",
            "o? o>d* d* s=reserved p=authorised c=no_driver d=compensating :: The orchestrator stores that it now goes backwards.",
            "o* o>p* p? p=voided s=reserved d=compensating c=no_driver :: Undo step 2: void the card authorisation.",
            "o* o>s* s? s=released p=voided d=compensating c=no_driver :: Undo step 1: release the stock.",
            "o+ d+ s+ p+ c! d=cancelled s=released p=voided :: !!Compensate in reverse order. A compensation is a new action, and it is retried until it succeeds.",
        ]],
    });

    seq("q-outbox", "From one commit to one email", "Order service|Database|Relay|Email service", [
        "0>1 tx: order 1 + event 77 :: One transaction writes the order **and** the event.",
        "@0 crash is harmless now :: Whatever happens to the service, the event is stored.",
        "2>1 read unsent events :: The relay finds event 77.",
        "2>3 event 77 :: It publishes the event.",
        "3>1 inbox: insert 77, send email :: The consumer records the ID and sends the email.",
        "@2 crash before marking :: The relay dies before it can mark the row as sent.",
        "2>3 event 77 again :: After restarting, it publishes the same event again.",
        "@3 77 already in inbox: skip :: The consumer recognises the ID and does nothing.",
        "2>1 mark 77 sent :: !!At least once from the outbox, plus deduplication at the consumer, gives one effect.",
    ], { gap: 215 });

    rows("hld-stream-views", "One log, three readers with their own positions", [
        "Log: placed:9 placed:10 | Search_(pos_0): | Sales_(pos_0): 0 | Email_(pos_0): :: Two events are in the log. Nobody has read them yet.",
        "Log: placed:9+ placed:10+ | Search_(pos_2): 9 10* | Sales_(pos_2): 55* | Email_(pos_1): sent:9* :: Each reader moves at its own speed.",
        "Log: placed:9 placed:10 cancelled:9* | Search_(pos_3): 9_cancelled* 10 | Sales_(pos_2): 55? | Email_(pos_2): sent:9 sent:10 :: A new fact is appended. Search already knows it, Sales does not yet: that is **lag**.",
        "Log: placed:9 placed:10 cancelled:9 | Search_(pos_3): 9_cancelled 10 | Sales_(pos_3): 15+ | Email_(pos_3): sent:9 sent:10 cancelled:9+ :: All readers have caught up.",
        "Log: placed:9 placed:10 cancelled:9 | Search_(pos_3): 9_cancelled 10 | Sales_(pos_3): wrong! | Email_(pos_3): sent :: A bug corrupts the sales view.",
        "Log: placed:9* placed:10* cancelled:9* | Sales_(pos_0): 0? | Search_(pos_3): untouched+ :: Fix the code, reset that reader to 0, and replay.",
        "Log: placed:9 placed:10 cancelled:9 | Sales_(pos_3): 15+ | Fraud_(pos_0): new_team* :: A new team can start from the beginning, without asking the producer.",
        "Log: truth+ | Search: view+ | Sales: view+ | Email: view+ | Fraud: view+ :: !!Keep facts once in a log, and treat everything else as a view you can rebuild.",
    ], "just changed|correct|wrong|behind");

    rows("q-partition-order", "Where do the events of order 9 go?", {
        rr: ["Round robin", [
            "P0: | P1: | P2: | P3: :: A topic with four partitions. The producer will send `placed:9`, `placed:10`, `shipped:9`, `shipped:10`.",
            "P0: placed:9* | P1: | P2: | P3: :: Round robin ignores the order id. `placed:9` goes to `P0`.",
            "P0: placed:9 | P1: placed:10* | P2: | P3: :: `placed:10` goes to the next partition, `P1`.",
            "P0: placed:9 | P1: placed:10 | P2: shipped:9* | P3: :: `shipped:9` goes to `P2`, away from `placed:9`.",
            "P0: placed:9 | P1: placed:10 | P2: shipped:9 | P3: shipped:10* :: `shipped:10` goes to `P3`. Both orders are now split over two partitions.",
            "P0: placed:9? | P1: placed:10? | P2: shipped:9~ | P3: shipped:10 | Processed: shipped:9! :: The consumer of `P2` is faster than that of `P0`. It handles `shipped:9` first.",
            "P0: placed:9? | P1: placed:10? | P2: shipped:9~ | P3: shipped:10~ | Processed: shipped:9! shipped:10! :: `P3` is read next. Two orders are shipped before they were placed.",
            "P0: placed:9~ | P1: placed:10~ | P2: shipped:9~ | P3: shipped:10~ | Processed: shipped:9! shipped:10! placed:9 placed:10 :: The `placed` events arrive last.",
            "Processed: shipped:9! shipped:10! placed:9 placed:10 :: !!Each partition keeps its own order, but there is no order between partitions.",
        ]],
        key: ["Key = order id", [
            "P0: | P1: | P2: | P3: :: The same four events. Now the partition is `order_id % 4`.",
            "P0: | P1: placed:9* | P2: | P3: :: `9 % 4 = 1`, so `placed:9` goes to `P1`.",
            "P0: | P1: placed:9 | P2: placed:10* | P3: :: `10 % 4 = 2`, so `placed:10` goes to `P2`.",
            "P0: | P1: placed:9 shipped:9* | P2: placed:10 | P3: :: `shipped:9` has the same key, so it joins `P1`, behind `placed:9`.",
            "P0: | P1: placed:9 shipped:9 | P2: placed:10 shipped:10* | P3: :: All events of one order now share a partition, in the order they were sent.",
            "P1: placed:9 shipped:9 | P2: placed:10~ shipped:10 | Processed: placed:10+ :: The consumer of `P2` is faster. It starts with `placed:10`.",
            "P1: placed:9 shipped:9 | P2: placed:10~ shipped:10~ | Processed: placed:10+ shipped:10+ :: Order 10 is done, correctly, while `P1` still waits.",
            "P1: placed:9~ shipped:9~ | P2: placed:10~ shipped:10~ | Processed: placed:10+ shipped:10+ placed:9+ shipped:9+ :: `P1` follows. Each order is in sequence; different orders may interleave.",
            "Rule: key_=_what_must_stay_in_order+ :: !!Partition by the entity whose history must stay in order. Watch for one very busy key, which makes its partition hot.",
        ]],
    });

    grid("hld-snowflake", "Three machines generate IDs without talking", [
        "machine,time (ms),machine bits,sequence,ID order; M1,5,1,0*,1st :: Machine 1 creates an ID in millisecond 5. Sequence starts at 0.",
        "machine,time (ms),machine bits,sequence,ID order; M1,5,1,0,1st; M1,5,1,1*,2nd :: Another in the same millisecond: the sequence rises.",
        "machine,time (ms),machine bits,sequence,ID order; M1,5,1,0,1st; M1,5,1,1,2nd; M2,5,2*,0,3rd :: Machine 2 in the same millisecond: the machine bits differ, so no clash.",
        "machine,time (ms),machine bits,sequence,ID order; M1,5,1,0,1st; M1,5,1,1,2nd; M2,5,2,0,3rd; M1,6*,1,0,4th+ :: Next millisecond: the time bits are the highest, so this ID is larger than all before.",
        "machine,time (ms),machine bits,sequence,ID order; M1,6,1,0,4th; M3,4*,3,0,before 1st! :: Machine 3 has a slow clock. Its ID is unique but sorts **too early**.",
        "machine,time (ms),what happens; M1,6,last ID issued; M1,2!,clock jumped back :: Machine 1's clock jumps back. It could repeat old IDs.",
        "machine,time (ms),what happens; M1,6,last ID issued; M1,2!,refuse or wait*; M1,7,continue+ :: So the generator refuses until the clock has passed its last value.",
        "property,holds?; unique,yes+; no coordination,yes+; sorted by time,roughly* :: !!Uniqueness is guaranteed. Order is only as good as the clocks.",
    ]);

    flow("q-version-vector", "Newer version or real conflict?", "b:Base_A1_B0@0,1 a:Replica_A@1.6,0 r:Replica_B@1.6,2 m:Result@3.2,1", "b>a b>r a>m r>m a>r:sync", {
        seqd: ["B syncs first", [
            "b* a~ r~ m~ a>r~ b=last_shared_state :: Start: the document is at version `{A:1, B:0}`. A vector keeps one edit counter per replica.",
            "b b>a* b>r* a* r* m~ a>r~ a=A1_B0 r=A1_B0 :: Both replicas hold the same copy, so they hold the same vector.",
            "b a a>r* r* m~ a=A1_B0 r=A1_B0 a>r=sync :: B syncs with A first, to be sure it has everything A has.",
            "b a r+ a>r+ m~ a=A1_B0 r=A1_B0 :: A has nothing newer. B is up to date.",
            "b a r* m~ a=A1_B0 r=A1_B1 :: B edits the document. It raises **only its own** counter: `B` goes from 0 to 1.",
            "b a a>m* r>m* m* a=A1_B0 r=A1_B1 m=compare :: Later the two copies meet. Compare them position by position.",
            "b a? r+ m* a=A:_1_=_1 r=B:_1_>_0 m=compare :: In `A` they are equal: `1 = 1`. In `B` the second copy is ahead: `1 > 0`.",
            "b a~ r+ r>m+ m+ r=A1_B1 m=B_is_newer a=A1_B0 :: B's version has seen everything A's version has. It can replace it safely.",
            "b a+ r+ m+ a=A1_B1 r=A1_B1 m=A1_B1 :: !!Greater or equal in every position means newer. Replace without asking.",
        ]],
        conc: ["Independent edits", [
            "b* a~ r~ m~ a>r~ b=last_shared_state :: The same start, `{A:1, B:0}`. This time the replicas lose contact.",
            "b b>a* b>r* a r m~ a>r~ a=A1_B0 r=A1_B0 :: Both hold the same copy, and they do not sync again for a while.",
            "b a* r m~ a>r~ a=A2_B0 r=A1_B0 :: A user edits on replica A. A raises its own counter to 2.",
            "b a r* m~ a>r~ a=A2_B0 r=A1_B1 :: Another user edits on replica B, without knowing about A's edit.",
            "b a? r? m? a>r~ a=A2_B0 r=A1_B1 m=latest_time_wins? :: Last write wins would keep the later timestamp and silently drop the other edit.",
            "b a a>m* r>m* r m* a>r~ a=A2_B0 r=A1_B1 m=compare :: Version vectors compare each position instead.",
            "b a* r* m? a>r~ a=A:_2_>_1 r=B:_1_>_0 m=compare :: A is ahead in `A`. B is ahead in `B`.",
            "b a! r! m! a>r~ a=A2_B0 r=A1_B1 m=conflict :: Neither vector covers the other: these edits were **concurrent**.",
            "b a r a>m+ r>m+ m* a>r~ a=A2_B0 r=A1_B1 m=merge_both :: Keep both versions and merge them, in the application or by asking the user.",
            "b a+ r+ m+ a>r~ a=A2_B1 r=A2_B1 m=A2_B1_merged :: !!Store the merged document with the highest counter of each replica, `{A:2, B:1}`. No edit was dropped without anyone knowing.",
        ]],
    });

    rows("hld-bloom", "A Bloom filter with 10 bits and 3 hashes", [
        "Bits: 0 0 0 0 0 0 0 0 0 0 | Action: empty :: Ten bits, all zero.",
        "Bits: 0 1* 0 0 1* 0 0 1* 0 0 | Action: add_cat_->_1,4,7* :: Adding `cat` sets the three bits its hashes point to.",
        "Bits: 0 1 1* 0 1* 0 0 1 0 1* | Action: add_dog_->_2,4,9* :: `dog` sets 2, 4 and 9. Bit 4 was already set.",
        "Bits: 0 1 1 0 1+ 0 0 1+ 0 1 | Action: cat?_->_1,4,7_all_set+ :: Is `cat` present? All three bits are set: **probably yes**.",
        "Bits: 0 1 1? 0! 1 0 0 1 0 1 | Action: owl?_->_2,3,8! :: Is `owl` present? Bit 3 is zero: **definitely not**. No disk read needed.",
        "Bits: 0 1? 1? 0 1 0 0 1 0 1? | Action: fox?_->_1,2,9_all_set? :: `fox` was never added, but others set its bits: a **false positive**.",
        "Bits: 0 1 1 0 1 0 0 1 0 1 | Action: delete_cat?! :: Clearing bits 1, 4, 7 would also break `dog`. Plain Bloom filters cannot delete.",
        "No: always_right+ | Yes: right_~99%_of_the_time? :: !!Use it where a wrong yes costs a little extra work and nothing more.",
    ], "being set|match|no match|maybe");

    rows("q-hll", "Counting distinct visitors with four registers", [
        "Registers: 0 0 0 0 | Item: :: Real implementations use thousands of registers. Four show the idea.",
        "Registers: 0 0 2* 0 | Item: ana_->_reg_2,_hash_01... :: `ana` hashes to register 2. Her hash has 1 leading zero, so store 2.",
        "Registers: 5* 0 2 0 | Item: bob_->_reg_0,_hash_00001... :: `bob` has 4 leading zeros. That is rare, so it hints at more visitors.",
        "Registers: 5 0 2~ 0 | Item: ana_again+ :: `ana` returns. Same hash, same register, same value: **nothing changes**.",
        "Registers: 5 1* 2 3* | Item: eve_dan :: Others fill the remaining registers.",
        "Monday: 5 1 2 3 | Tuesday: 2 4 2 1 | Merged: 5+ 4+ 2+ 3+ :: To combine days, take the **maximum** of each register.",
        "Memory: 12_KB+ | Error: ~0.8%+ | Exact_set: 80_MB! :: !!A fixed few kilobytes count billions of distinct items, and days merge without double counting.",
    ], "just updated|good|expensive");

    bars("hld-queue-curve", "Time in system for a 10 ms request (ms)", [
        "50%_busy=20+ :: At 50% busy a request spends `20 ms`: 10 waiting, 10 working.",
        "50%_busy=20+ 70%_busy=33+ :: At 70% it is `33 ms`. Still comfortable.",
        "50%_busy=20+ 70%_busy=33+ 80%_busy=50* :: At 80%: `50 ms`. The curve begins to bend.",
        "50%_busy=20+ 70%_busy=33+ 80%_busy=50 90%_busy=100? :: At 90%: `100 ms`, ten times the actual work.",
        "50%_busy=20+ 70%_busy=33+ 80%_busy=50 90%_busy=100? 95%_busy=200! :: Five more points of load, and it doubles.",
        "50%_busy=20+ 70%_busy=33+ 80%_busy=50 90%_busy=100? 95%_busy=200! 97%_busy=333! :: At 97%: `333 ms`. Small changes in load now have huge effects.",
        "50%_busy=20+ 70%_busy=33+ 80%_busy=50 90%_busy=100? 95%_busy=200! 97%_busy=333! :: !!The last 20% of capacity is not free. Plan for 60 to 70% and use the rest for surprises.",
    ], "bending|comfortable|dangerous|warning", " ms");

    bars("q-goodput", "Per second at 150 arriving, 100 possible", {
        open: ["Unbounded queue", [
            "Useful=100+ Wasted=0 Rejected=0 Queue=50? :: First second: 100 done, 50 waiting.",
            "Useful=100+ Wasted=0 Rejected=0 Queue=100? :: The queue already holds one second of work.",
            "Useful=100? Wasted=0 Rejected=0 Queue=150! :: New arrivals will wait longer than their timeout.",
            "Useful=0! Wasted=100! Rejected=0 Queue=200! :: From now on, every finished request was abandoned earlier.",
            "Useful=0! Wasted=100! Rejected=0 Queue=3000! :: After a minute the queue holds 30 seconds of dead work. Even after the peak it takes long to clear.",
            "Useful=0! Wasted=100! Rejected=0 Queue=3000! :: !!The server was busy all the time and helped nobody.",
        ]],
        bounded: ["Bounded queue", [
            "Useful=100+ Wasted=0 Rejected=0 Queue=50? :: First second: the same.",
            "Useful=100+ Wasted=0 Rejected=50* Queue=50? :: The queue is full. 50 requests get an instant `503`.",
            "Useful=100+ Wasted=0 Rejected=50* Queue=50? :: Accepted requests wait at most half a second.",
            "Useful=100+ Wasted=0 Rejected=50* Queue=50? :: This state is stable. It can last for hours.",
            "Useful=100+ Wasted=0 Rejected=0 Queue=0+ :: When the peak ends, the queue empties within a second.",
            "Useful=100+ Wasted=0+ Rejected=50 Queue=50 :: !!A short queue and a fast no keep the server useful at any load.",
        ]],
    }, "refused quickly|useful|useless|waiting");

    flow("hld-metastable", "Stable, vulnerable, metastable", "s:Stable@0,0.4 v:Vulnerable@1.4,0.4 m:Metastable@2.9,0.4 t:Trigger@2.1,1.7 l:Retry_loop@3.6,1.7", "s>v:load_rises v>s:load_falls v>m:trigger t>m l>m m>l m>s", [
        "s* v m t~ l~ m>s~ s=load_40% :: **Stable:** a short problem heals by itself.",
        "s>v* v* s m t~ l~ m>s~ v=load_70% :: Traffic grows. Everything still looks healthy, but there is less slack: **vulnerable**.",
        "v* m t l~ m>s~ v=runs_like_this_for_months :: Many systems run here on purpose, because it is cheaper.",
        "t* t>m* v>m* m? v l~ m>s~ t=10_s_slowdown :: A small trigger arrives.",
        "m! m>l* l* l>m* t? s v m>s~ l=load_x3 :: Failures cause retries, and retries cause failures.",
        "m! l! l>m* m>l* t~ s v m>s~ m=still_down :: The trigger is over. The system **stays down**, because the loop feeds itself.",
        "m! l! s v t~ m>s~ m=restart_does_not_help :: Restarting servers leaves the load unchanged.",
        "m* m>s* s* l~ t~ v m=drop_80%_of_load :: Only a strong push works: remove load until the loop breaks.",
        "s+ v m t~ l~ m>s~ :: !!The trigger starts the outage; the loop keeps it alive. Find the loops before they find you.",
    ], { px: 150 });

    bars("q-retry-loop", "Load on a database with capacity 1,000", {
        none: ["Unlimited retries", [
            "Load=700+ Capacity=1000 Useful=700+ :: Normal: 700 requests, all succeed.",
            "Load=700? Capacity=300! Useful=129! :: Capacity drops to 300. Most requests time out.",
            "Load=2100! Capacity=300! Useful=43! :: Every failure is retried up to twice more: load triples.",
            "Load=2100! Capacity=1000+ Useful=476! :: The slowdown ends after 10 s. Capacity is back, but load is still 2,100.",
            "Load=2100! Capacity=1000 Useful=476! :: Overload causes timeouts, timeouts cause retries.",
            "Load=2100! Capacity=1000 Useful=476! :: !!A 10-second trigger created a permanent outage.",
        ]],
        budget: ["10% retry budget", [
            "Load=700+ Capacity=1000 Useful=700+ :: Normal traffic again.",
            "Load=700? Capacity=300! Useful=129! :: The same slowdown.",
            "Load=770? Capacity=300! Useful=117! :: Retries are capped at 70 per second.",
            "Load=770+ Capacity=1000+ Useful=770+ :: Capacity returns, and load is already below it.",
            "Load=700+ Capacity=1000 Useful=700+ :: One second later everything is normal.",
            "Load=700+ Capacity=1000+ Useful=700+ :: !!If normal load plus all permitted retries fits into capacity, the loop cannot hold.",
        ]],
    }, "active|healthy|failing|raised");

    rows("hld-shuffle-shard", "One poisonous customer, eight workers", {
        fixed: ["Fixed pairs", [
            "Workers: w1 w2 w3 w4 w5 w6 w7 w8 | Pairs: w1+w2 w3+w4 w5+w6 w7+w8 :: Eight workers in four fixed pairs. Each customer lives on one pair.",
            "Workers: w1* w2* w3 w4 w5 w6 w7 w8 | Pair_1: Rose Lily Iris | Pairs_2_to_4: everyone_else :: Rose, Lily and Iris share pair 1. A quarter of all customers is on each pair.",
            "Workers: w1* w2 w3 w4 w5 w6 w7 w8 | Pair_1: Rose* Lily Iris | Pairs_2_to_4: everyone_else :: Rose sends a request that crashes any worker that handles it. It goes to `w1` first.",
            "Workers: w1! w2* w3 w4 w5 w6 w7 w8 | Pair_1: Rose* Lily? Iris? | Pairs_2_to_4: everyone_else :: `w1` dies. Rose's client retries, and the same poisonous request lands on `w2`.",
            "Workers: w1! w2! w3 w4 w5 w6 w7 w8 | Pair_1: Rose! Lily! Iris! | Pairs_2_to_4: everyone_else+ :: `w2` dies too. Lily and Iris did nothing wrong, but they have no worker left.",
            "Workers: w1! w2! w3 w4 w5 w6 w7 w8 | Pair_1: Rose! Lily! Iris! | Lily_retries: w1! w2! :: A retry cannot help Lily: both workers that serve her are dead.",
            "Workers: w1! w2! w3+ w4+ w5+ w6+ w7+ w8+ | Pair_1: Rose! Lily! Iris! | Pairs_2_to_4: everyone_else+ :: The failover stops here. Rose is not routed to the other six workers, so the poison cannot spread.",
            "Workers: w1! w2! w3+ w4+ w5+ w6+ w7+ w8+ | Down: 25%_of_customers! | Healthy: 75%+ :: !!Fixed shards limit the damage to one pair out of four. A quarter of all customers is still a lot.",
        ]],
        shuffle: ["Shuffle shards", [
            "Workers: w1 w2 w3 w4 w5 w6 w7 w8 | Rose: w2 w5 | Lily: w2 w7 | Iris: w5 w8 | Fern: w1 w3 :: The same eight workers. Now every customer gets its own random pair.",
            "Workers: w1 w2* w3 w4 w5* w6 w7 w8 | Rose: w2* w5* | Lily: w2 w7 | Iris: w5 w8 | Fern: w1 w3 :: Rose's two workers are `w2` and `w5`. Lily shares one of them, Iris shares the other, Fern shares none.",
            "Workers: w1 w2! w3 w4 w5* w6 w7 w8 | Rose: w2! w5* | Lily: w2! w7 | Iris: w5 w8 | Fern: w1 w3 :: Rose sends the poison. `w2` dies, and her client retries on `w5`.",
            "Workers: w1 w2! w3 w4 w5! w6 w7 w8 | Rose: w2! w5! | Lily: w2! w7 | Iris: w5! w8 | Fern: w1 w3 :: `w5` dies too. Rose has no worker left.",
            "Workers: w1 w2! w3 w4 w5! w6 w7+ w8 | Rose: down! | Lily: w2! w7+ | Iris: w5! w8 | Fern: w1 w3 :: Lily tries `w2`, fails, and retries on `w7`. She keeps working.",
            "Workers: w1 w2! w3 w4 w5! w6 w7+ w8+ | Rose: down! | Lily: w2! w7+ | Iris: w5! w8+ | Fern: w1 w3 :: Iris does the same with `w8`. Each neighbour lost one worker out of two.",
            "Workers: w1+ w2! w3+ w4+ w5! w6+ w7+ w8+ | Rose: down! | Lily: w2! w7+ | Iris: w5! w8+ | Fern: w1+ w3+ :: Fern shares nothing with Rose and does not notice. This protection needs clients that retry.",
            "8_choose_2: 28_possible_pairs* | Fully_down_with_Rose: only_the_pair_w2+w5! | Share_of_customers: 1_of_28+ :: Only a customer with exactly Rose's pair is lost: `1/28`, about `4%`, against `25%` with fixed pairs.",
            "8_choose_2: 28+ | 2048_choose_4: about_730_billion+ :: !!The same machines, assigned differently, give a far smaller blast radius. With more servers, two identical teams become very unlikely.",
        ]],
    });

    bars("q-static-stability", "Servers available at peak (90 needed)", {
        react: ["Scale when it happens", [
            "Needed=90 Zone_A=30 Zone_B=30 Zone_C=30 Total=90+ :: Three zones with `30` servers each: `90`, exactly what the peak needs.",
            "Needed=90 Zone_A=0! Zone_B=30 Zone_C=30 Total=60! :: Zone A fails. `60` servers remain, only `67%` of the need.",
            "Needed=90 Zone_A=0! Zone_B=30? Zone_C=30? Total=60! :: The load of zone A moves to B and C. Each server now gets `90 / 60 = 150%` of its planned load.",
            "Needed=90 Zone_A=0! Zone_B=30? Zone_C=30? Total=60! Requested=30? :: The plan says: launch `30` more. That needs the control plane to work right now.",
            "Needed=90 Zone_A=0! Zone_B=30? Zone_C=30? Total=60! Requested=30! :: Every other customer of this region asks at the same moment. Launches are slow or rejected.",
            "Needed=90 Zone_A=0! Zone_B=22! Zone_C=30? Total=52! Requested=30! :: While waiting, overloaded servers in zone B start to fail. `52` are left.",
            "Needed=90 Zone_A=0! Zone_B=11! Zone_C=14! Total=25! Requested=30! :: Their load moves to the rest, which now fail even faster.",
            "Needed=90 Zone_A=0! Zone_B=0! Zone_C=0! Total=0! :: One lost zone became a complete outage.",
            "Needed=90 Zone_A=0! Zone_B=0! Zone_C=0! Total=0! Saved_servers=0 :: !!Nothing was spent on spare servers, but recovery needed something to work in the middle of an outage.",
        ]],
        fixed: ["Static stability", [
            "Needed=90 Zone_A=30 Zone_B=30 Zone_C=30 Total=90 :: Start from the need: `90` servers. With three zones, ask what is left after losing one.",
            "Needed=90 Zone_A=45* Zone_B=45* Zone_C=45* Total=135+ :: Run `90 / (3 - 1) = 45` in each zone, so that any two zones hold `90`.",
            "Needed=90 Zone_A=45+ Zone_B=45+ Zone_C=45+ Total=135+ :: On a normal day `135` servers share the work, each at about two thirds of its tested limit.",
            "Needed=90 Zone_A=45? Zone_B=45 Zone_C=45 Total=135 Extra_paid=45? :: The price is `45` extra servers, `50%` more, on every single day.",
            "Needed=90 Zone_A=0! Zone_B=45 Zone_C=45 Total=90 :: Zone A fails. `90` servers remain.",
            "Needed=90 Zone_A=0! Zone_B=45+ Zone_C=45+ Total=90+ :: The balancer moves the traffic. B and C are now at their full limit, not above it.",
            "Needed=90 Zone_A=0! Zone_B=45+ Zone_C=45+ Total=90+ Requested=0+ :: Nothing has to be launched, so a slow or broken control plane does not matter.",
            "Needed=90 Zone_A=45* Zone_B=45 Zone_C=45 Total=135+ :: Replacements can arrive in an hour or tomorrow, with no hurry.",
            "Needed=90 Zone_A=45+ Zone_B=45+ Zone_C=45+ Total=135+ :: !!Pay for capacity in advance, and the right reaction to a failure is to do nothing.",
        ]],
    });

    flow("hld-dr-strategies", "What exists in the second region before the disaster?", "u:Users@0,1 a:App_A@1.2,0 d:DB_A@2.4,0 a2:App_B@1.2,2 d2:DB_B@2.4,2 k:Backups@3.6,1", "u>a u>a2 a>d a2>d2 d>d2:replicate d>k k>d2:restore", {
        backup: ["Backup & restore", [
            "u* u>a* a* a>d* d* a2~ d2~ k u>a2~ a2>d2~ d>d2~ :: Normal day: everything runs in region A. In region B there is nothing running.",
            "u u>a a d* d>k* k* a2~ d2~ u>a2~ a2>d2~ d>d2~ k=copied_hourly :: On a schedule, say every hour, a backup is copied to a place outside region A.",
            "u u>a a d* a2~ d2~ k+ u>a2~ a2>d2~ d>d2~ k=last_13:00 d=writes_to_13:40 :: The writes made after the last backup exist only in region A.",
            "u! a! d! a2~ d2~ k+ u>a2~ a2>d2~ d>d2~ k=last_13:00 :: Region A is lost at 13:40. Forty minutes of data are gone: that is the real RPO today.",
            "u! a! d! a2~ d2? k+ k>d2* u>a2~ a2>d2~ d>d2~ d2=restoring,_hours :: Create a database in B and load the last backup. A large one takes hours.",
            "u! a! d! a2* d2+ k k>d2~ u>a2~ a2>d2~ d>d2~ a2=deploying :: Deploy the application from code, then check that it works.",
            "u* u>a2* a2+ d2+ a! d! a2>d2+ d>d2~ k k>d2~ :: Point the users at region B. Service returns after hours, with the data of 13:00.",
            "u+ u>a2+ a2+ d2+ k+ a! d! a2>d2+ d>d2~ k>d2~ :: !!Cheapest. The RPO is the backup interval, and the RTO is hours or longer.",
        ]],
        pilot: ["Pilot light", [
            "u* u>a* a* a>d* d* d>d2~ a2~ d2~ k k>d2~ u>a2~ a2>d2~ :: Normal day: users are served by region A alone.",
            "u u>a a d* d>d2* d2+ a2~ k k>d2~ u>a2~ a2>d2~ :: The database is replicated to B all the time. This small flame is the only thing that runs there.",
            "u u>a a d d>d2+ d2+ a2~ k k>d2~ u>a2~ a2>d2~ a2=servers_off :: The application servers in B are defined in code but switched off. So they cost almost nothing.",
            "u! a! d! d2+ a2~ k k>d2~ u>a2~ a2>d2~ d>d2~ :: Region A is lost. B has the data up to the last few seconds.",
            "u! a! d! d2* a2~ k k>d2~ u>a2~ a2>d2~ d>d2~ d2=promoted :: Promote the replica: it now accepts writes.",
            "u! a! d! d2+ a2* a2>d2* k k>d2~ u>a2~ d>d2~ a2=starting,_minutes :: Start the application servers and scale them to full size.",
            "u* u>a2* a2+ a2>d2+ d2+ a! d! d>d2~ k k>d2~ :: Move the traffic to B. Service returns within tens of minutes.",
            "u+ u>a2+ a2+ a2>d2+ d2+ a! d! d>d2~ k+ k>d2~ :: !!Almost no data loss. The recovery time is the time needed to start and scale the servers.",
        ]],
        warm: ["Warm standby", [
            "u* u>a* a* a>d* d* d>d2* d2+ a2+ a2>d2 u>a2~ k k>d2~ a2=10%_size :: A small but complete copy of the system runs in region B, with replicated data.",
            "u u>a a d d>d2 d2+ a2* a2>d2* u>a2~ k k>d2~ a2=health_checks_ok :: It is tested all the time with health checks and test requests, so you know it works.",
            "u! a! d! d2+ a2+ a2>d2 u>a2~ d>d2~ k k>d2~ a2=10%_size :: Region A is lost.",
            "u! a! d! d2* a2+ a2>d2* u>a2~ d>d2~ k k>d2~ d2=promoted a2=10%_size :: Promote the replica in B.",
            "u* u>a2? a2? a2>d2 d2+ a! d! d>d2~ k k>d2~ a2=10%_size :: Send the traffic at once. A tenth of the capacity cannot serve everyone, so serve the most important requests first.",
            "u u>a2? a2* a2>d2 d2+ a! d! d>d2~ k k>d2~ a2=scaling_up :: Scale up while the system is already serving.",
            "u+ u>a2+ a2+ a2>d2+ d2+ a! d! d>d2~ k k>d2~ a2=full_size :: Full capacity is back within minutes of the failure.",
            "u+ u>a2+ a2+ a2>d2+ d2+ a! d! d>d2~ k+ k>d2~ :: !!Minutes to recover, because the path is already running and proven to work.",
        ]],
        active: ["Active-active", [
            "u* u>a* u>a2* a+ a2+ a>d+ a2>d2+ d+ d2+ d>d2 k k>d2~ :: Both regions serve real users every day. Each has a full application.",
            "u u>a u>a2 a a2 a>d* a2>d2 d* d>d2* d2* k k>d2~ d=home_of_some_records d2=copy :: A write goes to the home region of the record and is then copied to the other one.",
            "u u>a u>a2 a a2 d d>k* k* d2 k>d2~ k=separate_copies :: Keep separate backups too. A bad delete replicates to both regions perfectly.",
            "u? u>a? u>a2 a! d! a2+ d2+ d>d2~ k k>d2~ :: Region A is lost. About half of the users see errors.",
            "u* u>a~ u>a2* a2* a2>d2* d2* a! d! d>d2~ k k>d2~ a2=full_load :: Health-check routing moves everyone to B within seconds.",
            "u u>a~ u>a2 a2? a2>d2 d2? a! d! d>d2~ k k>d2~ a2=needs_headroom :: B must have had enough spare capacity for all of them before the failure.",
            "u+ u>a~ u>a2+ a2+ a2>d2+ d2* a! d! d>d2~ k k>d2~ d2=home_of_all_records :: Records that had their home in A now get B as their home. Writes not yet copied are lost or must be merged.",
            "u+ u>a2+ a2+ a2>d2+ d2+ a! d! d>d2~ k+ k>d2~ :: !!Almost no downtime. The price is double capacity, conflict handling, and still separate backups.",
        ]],
    }, { px: 150 });

    flow("q-home-region", "Every account has one home region", "u:User@0,0 s:Support@0,2 us:US_Region@1.5,0 eu:EU_Region@1.5,2 m:Home_Map@3,1", "u>us s>eu us>eu:forward eu>us:replicate us>m eu>m", [
        "u s us eu m m=acct-1_->_EU us=free eu=free :: Account 1 has its home in the EU. Both regions hold a copy.",
        "u* u>us* us* us>m* m* m=acct-1_->_EU us=free eu=free :: The user upgrades through the US region. It looks up the home.",
        "us* us>eu* eu* us=free eu=pro m=acct-1_->_EU :: The write is forwarded to the EU, about 90 ms.",
        "eu* eu>us* us+ us=pro eu=pro m=acct-1_->_EU u+ :: The EU applies it and replicates back.",
        "s* s>eu* eu* us=pro eu=cancelled m=acct-1_->_EU :: Support cancels through the EU: a local write.",
        "eu* eu>us* us+ us=cancelled eu=cancelled m=acct-1_->_EU :: One region decided the order, so both copies agree.",
        "eu! m* us* us=read-only eu=down m=move_home? :: If the EU fails, its accounts are read-only until someone moves their home.",
        "u+ s+ us+ eu+ m+ us=cancelled eu=cancelled :: !!One writer per record means no conflicts, and most writes are still local.",
    ]);

    bars("hld-burn-rate", "Error budget left this month", {
        fast: ["Fast burn: page", [
            "Budget_left=100+ Burn_rate=1 :: A 99.9% target allows 43 minutes of full outage in 30 days.",
            "Budget_left=100 Burn_rate=14.4! :: A bad deploy: 1.44% of requests fail. That burns budget 14.4 times too fast.",
            "Budget_left=98? Burn_rate=14.4! :: After one hour, 2% of the month is gone. Both the 1 h and the 5 min window agree: **page**.",
            "Budget_left=88! Burn_rate=14.4! :: Unanswered for six hours: 12% gone. In about two days nothing would be left.",
            "Budget_left=98+ Burn_rate=0+ :: The on-call engineer rolled back. The 5-minute window clears and the alert ends.",
            "Budget_left=98+ Burn_rate=0+ :: !!Page when the budget disappears quickly **and** the problem is still going on.",
        ]],
        slow: ["Slow leak: ticket", [
            "Budget_left=100+ Burn_rate=1 :: The same target.",
            "Budget_left=93? Burn_rate=2? :: A small bug: 0.2% errors, day after day. Nobody notices on day one.",
            "Budget_left=80? Burn_rate=2? :: After three days, 20% is gone. The 3-day window opens a **ticket**.",
            "Budget_left=33! Burn_rate=2? :: Ignored for ten days, two thirds are gone.",
            "Budget_left=0! Burn_rate=2! :: After 15 days the budget is empty. Feature releases stop.",
            "Budget_left=80+ Burn_rate=0.3+ :: !!A slow leak does not justify waking anybody, but it does need an owner this week.",
        ]],
    }, "active|healthy|serious|watch");

    bars("q-trace", "Where did 940 ms go?", [
        "gateway=940? checkout=920? pricing=820? tax_API=760? db_query=30 cart=40 :: Total durations. Each parent contains its children, so the top ones are always the longest.",
        "gateway=20* checkout=920 pricing=820 tax_API=760 db_query=30 cart=40 :: Subtract the child: the gateway itself used only `20 ms`.",
        "gateway=20 checkout=60* pricing=820 tax_API=760 db_query=30 cart=40 :: Checkout: `920 - 40 - 820 = 60 ms`.",
        "gateway=20 checkout=60 pricing=30* tax_API=760 db_query=30 cart=40 :: Pricing: `820 - 30 - 760 = 30 ms`.",
        "gateway=20+ checkout=60+ pricing=30+ tax_API=760! db_query=30+ cart=40+ :: The tax API has no children: `760 ms` are its own.",
        "gateway=20+ checkout=60+ pricing=30+ tax_API=120* db_query=30+ cart=40+ :: Cache tax rates per region and set a timeout.",
        "gateway=20+ checkout=60+ pricing=30+ tax_API=120+ db_query=30+ cart=40+ :: !!Compare self time, not total time.",
    ], "computing|fine|the cause|misleading", " ms");

    flow("hld-strangler", "Replacing a monolith one route at a time", "u:Users@0,1 r:Router@1.2,1 m:Monolith@2.6,0 p:New_Payments@2.6,2 d:Old_DB@4,0 e:Payments_DB@4,2", "u>r r>m r>p m>d p>e d>e:sync m>p", [
        "u* u>r* r* r>m* m* m>d* d* p~ e~ :: Step 1: put a router in front. All traffic still goes to the monolith.",
        "u r m d p* p>e* e* d>e* r>p~ m>p~ :: Step 2: build the new service with its **own** database and keep the data in sync.",
        "r* r>m* m+ r>p* p? m>p~ p=shadow:_compare_answers :: Step 3: send copies of real requests. Users get the old answer, and you compare both.",
        "r* r>m* m+ r>p* p* m>p~ p=1%_of_users m=99% :: Step 4: 1% of users get the new service.",
        "r* r>p* p! r>m* m+ m>p~ p=errors_->_0% m=100% :: Something is wrong: set it back to 0%. This takes seconds.",
        "r* r>p* p+ m m>p~ p=100% m=no_payments r>m* :: After the fix: 10%, 50%, 100%.",
        "m* m>p* p+ p>e* e+ d>e~ r>m* r>p* m=old_code_removed :: Step 5: other code calls the new API. Delete the old payment code.",
        "u+ r+ m+ p+ d+ e+ d>e~ :: !!Every step was small and reversible. Repeat for the next capability, or stop here.",
    ], { px: 150 });

    grid("hld-tenant-leak", "User of tenant acme lists invoices", {
        trust: ["Filter in each query", [
            "id,tenant,total; 1,acme,50; 2,globex,990; 3,acme,70 :: Two companies, `acme` and `globex`, share one `invoices` table.",
            "step,value; token,verified+; user's tenant,acme*; database knows the tenant?,no! :: A user of `acme` logs in. The app knows the tenant, but the database does not.",
            "id,tenant,total; 1,acme*,50; 2,globex,990; 3,acme*,70 :: A correct query adds `WHERE tenant = 'acme'` to its SQL.",
            "id,tenant,total; 1,acme+,50; -,-,-; 3,acme+,70 :: It returns rows 1 and 3. Isolation works, because this one developer remembered.",
            "id,tenant,total; 1,acme*,50; 2,globex!,990; 3,acme*,70 :: A new report is written as `WHERE total > 40`. The tenant filter is missing.",
            "id,tenant,total; 1,acme,50; 2,globex!,990; 3,acme,70 :: Row 2 of `globex` is shown to `acme`. No error, no log entry: the query is valid SQL.",
            "query,filtered by tenant?; 299 queries,yes+; 1 report,no! :: 299 of 300 correct queries is still a data breach.",
            "query,filtered by tenant?; 299 queries,yes+; 1 report,no!; the next new query,who knows? :: Reviews and tests can catch some cases, but every new query is a new chance to forget.",
            "query,filtered by tenant?; every old query,must remember?; every new query,must remember? :: !!A rule that every developer must remember will be forgotten once.",
        ]],
        rls: ["Row-level security", [
            "id,tenant,total; 1,acme,50; 2,globex,990; 3,acme,70 :: The same table. One thing is added: a policy inside the database.",
            "part,rule; policy on invoices,tenant = app.tenant*; written,once+ :: The policy says: a session sees only rows where `tenant` equals the setting `app.tenant`.",
            "step,value; token,verified+; tenant,acme*; session,app.tenant = acme* :: Each request sets the tenant for its database transaction, from the **verified token** and never from the request body.",
            "id,tenant,total; 1,acme*,50; 2,globex!,990; 3,acme*,70 :: The careless report runs `WHERE total > 40`. The database adds the policy to it by itself.",
            "id,tenant,total; 1,acme+,50; -,-,-; 3,acme+,70 :: Row 2 does not exist for this session. The bug in the query leaks nothing.",
            "step,value; tenant,not set!; rows returned,0+ :: Code forgets to set the tenant? It gets zero rows. It fails safely, and the bug is noticed quickly.",
            "database role,policy applies?; table owner or superuser,can bypass!; normal app role,yes+ :: One trap: the application must connect as a normal role that cannot bypass the policy.",
            "query,result; 300 queries,filtered+; next year's queries,filtered+ :: !!Put the rule underneath all queries, so that forgetting is impossible.",
        ]],
    });

    rows("q-fair-queue", "Which job runs next?", {
        fifo: ["Shared FIFO", [
            "Queue: empty~ | Worker: idle | Done: :: One queue and one worker, shared by all tenants.",
            "Queue: b1 b2 b3 b4 ... b1000 | Worker: idle | Done: :: Tenant `big` submits `1,000` jobs.",
            "Queue: b1 b2 b3 b4 ... b1000 s1* s2* | Worker: idle | Done: :: Tenant `small` submits two jobs a moment later. They join at the end of the line.",
            "Queue: b2 b3 b4 ... b1000 s1? s2? | Worker: b1* | Done: :: The worker takes the oldest job, `b1`.",
            "Queue: b4 ... b1000 s1? s2? | Worker: b3* | Done: b1 b2 :: Jobs run strictly in order of arrival.",
            "Queue: b501 ... b1000 s1? s2? | Worker: b500* | Done: b1 b2 ... b499 :: Half way through, `small` has still received nothing.",
            "Queue: s1? s2? | Worker: b1000* | Done: b1 b2 ... b999 :: `small` waits behind all `1,000` jobs.",
            "Queue: empty~ | Worker: s2* | Done: ... b1000 s1! :: Its jobs run at positions `1001` and `1002`.",
            "Queue: empty~ | Worker: idle | Done: ... b1000 s1! s2! :: !!A shared FIFO is fair to jobs and unfair to customers: one busy tenant delays everyone.",
        ]],
        fair: ["One queue per tenant", [
            "big: b1 b2 b3 ... b1000 | small: empty~ | Worker: idle | Done: :: Every tenant has its own queue. `big` submits `1,000` jobs.",
            "big: b1 b2 b3 ... b1000 | small: s1* s2* | Worker: idle | Done: :: `small` submits two. They do not stand behind `big`.",
            "big: b2 b3 ... b1000 | small: s1 s2 | Worker: b1* | Done: :: The worker takes turns between the queues. First one job from `big`.",
            "big: b2 b3 ... b1000 | small: s2 | Worker: s1* | Done: b1 :: Then one from `small`.",
            "big: b3 ... b1000 | small: s2 | Worker: b2* | Done: b1 s1+ :: Then `big` again.",
            "big: b3 ... b1000 | small: empty~ | Worker: s2* | Done: b1 s1+ b2 :: And `small` again.",
            "big: b4 ... b1000 | small: empty~ | Worker: b3* | Done: b1 s1+ b2 s2+ :: `small` is finished after four jobs. Its jobs ran at positions `2` and `4`.",
            "big: b5 ... b1000 | small: empty~ | Worker: b4* | Done: b1 s1+ b2 s2+ b3 :: An empty queue is skipped, so `big` gets all the capacity again. Nothing is wasted.",
            "Order: b1 s1+ b2 s2+ b3 b4 ... b1000 | Total: 1002_jobs+ :: !!Take turns between tenants. `big` finishes only two jobs later, and `small` almost a thousand jobs sooner.",
        ]],
    });

    grid("hld-expand-contract", "Rename a column while two app versions run", [
        "step,name,full_name,app v1,app v2; start,Asha,-,reads name+,not deployed :: The start. Only `name` exists.",
        "step,name,full_name,app v1,app v2; 1 expand,Asha,NULL*,works+,not deployed :: **Expand:** add a nullable column. Old code does not notice.",
        "step,name,full_name,app v1,app v2; 2 write both,Asha,Asha*,works+,writes both* :: v2 writes both and still reads the old column. v1 and v2 run side by side.",
        "step,name,full_name,app v1,app v2; 3 backfill,Bob,Bob*,works+,works+ :: Copy old rows in small batches, so that nothing is locked for long.",
        "step,name,full_name,app v2,app v3; 4 read new,Asha,Asha+,works+,reads full_name* :: v3 reads the new column and still writes both. Going back to v2 is safe.",
        "step,name,full_name,app v3,app v4; 5 stop old,stale?,Asha+,works,writes full_name only* :: v4 stops writing `name`. Wait for weeks.",
        "step,full_name,app v4; 6 contract,Asha+,works+ :: **Contract:** drop `name`. This is the only step that cannot be undone.",
        "rule,why; every step works alone+,a deploy can stop anywhere; one irreversible step+,and it comes last :: !!An unsafe change is a list of safe ones that nobody has written down yet.",
    ]);

    flow("q-live-migration", "Moving a live database", "a:App@0,1 o:Old_DB@1.6,0 n:New_DB@1.6,2 c:Change_log@3,0 b:Backfill@3,2 v:Compare@3.4,1", "a>o a>n o>c c>n o>b b>n o>v n>v n>o:reverse_sync", [
        "a* a>o* o* n c~ b~ v~ n>o~ a>n~ :: All reads and writes use the old database.",
        "a>o* o+ o>c* c* c>n* n* b~ v~ n>o~ a>n~ :: First start capturing changes and send them to the new one.",
        "o>b* b* b>n* n* c>n* c+ o+ v~ n>o~ a>n~ b=2_TB_in_batches :: Then copy the existing rows. Newer rows are never overwritten.",
        "o>v* n>v* v! c+ o+ n b~ n>o~ a>n~ v=0.1%_differ :: Compare both. Differences reveal bugs in the copy.",
        "o>v* n>v* v+ c+ o+ n+ b~ n>o~ a>n~ v=0_differ :: Fix and repeat until nothing differs for days.",
        "a* a>n* n* o+ c b~ v+ n>o~ a=reads:_1%_->_100% :: Move reads step by step.",
        "a* a>n* n+ n>o* o? c~ b~ v~ a>o~ a=writes_moved :: Move writes, and replicate **backwards** so that you can still return.",
        "a+ n+ o~ c~ b~ v~ :: !!Capture before copying, compare before switching, and keep a way back until you are sure.",
    ]);

    bars("hld-purchase-mix", "Cost per day for a load of 40 servers at night and 100 by day ($)", [
        "All_on_demand=1680 :: Pay the full price for every hour: `40 x 12 + 100 x 12 = $1,680`.",
        "All_on_demand=1680 Commit_100=1440? :: Commit to the peak: `100 x 24 x $0.60`. Better, but 60 servers idle every night.",
        "All_on_demand=1680 Commit_100=1440 Commit_70=1368? :: Commit to the middle: some idle at night, some on demand by day.",
        "All_on_demand=1680 Commit_100=1440 Commit_70=1368 Commit_40=1296+ :: Commit to the base that always runs, on demand for the rest: `$1,296`.",
        "Commit_40=1296+ Interruptible_for_batch=1100* :: If part of the daytime work may be interrupted, cheaper machines save more (illustrative).",
        "All_on_demand=1680! Commit_100=1440 Commit_70=1368 Commit_40=1296+ :: !!Commit to the layer that is always busy. The break-even is the price ratio: here 60% usage.",
    ]);

    bars("q-log-tiers", "Monthly cost of one year of logs ($ thousand)", [
        "All_hot=365! :: 3,650 TB in hot storage. Nobody has looked at most of it.",
        "All_hot=365! Hot_7_days=7* :: Searches use the last week. Keep only that hot: `$7,000`.",
        "All_hot=365! Hot_7_days=7+ Cold_358_days_raw=36* :: Move the rest to object storage at a tenth of the price.",
        "All_hot=365! Hot_7_days=7+ Cold_compressed=4+ :: Compress it ten times first.",
        "Before=365! After=11+ :: Same data, same retention, 3% of the cost.",
        "Before=365! After=11+ :: !!Pay for how the data is used and not for how long it exists.",
    ], "changing|cheap|expensive", "k");

    flow("hld-token-batch", "Token batches keep the shared store quiet", "c:Client@0,1 a:Gateway_A@1.4,0 b:Gateway_B@1.4,2 r:Redis@2.9,1.7 s:Service@2.9,0", "c>a c>b a>r:take_100 b>r:take_100 a>s", [
        "c a=0_left b=0_left r* r=1000_tokens s :: The client may use 1,000 tokens per minute. Redis has them all.",
        "c* c>a* a* a>r* r* a=0_left b=0_left r=900_tokens s :: Gateway A has nothing, so it takes a batch of 100.",
        "a+ a>s* s+ c a=99_left b=0_left r=900_tokens :: The next 100 requests need no network call at all.",
        "c* c>b* b* b>r* r* a=60_left b=0_left r=800_tokens s :: Gateway B takes its own batch.",
        "a+ b+ a>s* s+ c a=12_left b=70_left r=800_tokens :: Both spend locally. Redis is idle.",
        "a* a>r* r* b c s a=0_left b=40_left r=0_tokens :: Near the end Redis is empty: A gets nothing.",
        "a! c! b? r s a=reject b=40_left r=0_tokens :: A rejects while B still has 40. **This is the inaccuracy**: small and temporary.",
        "a+ b+ r+ c s a=batches b=batches r=1/100_of_calls :: !!100 times fewer calls. The price is an error of at most gateways x batch size.",
    ], { px: 150, py: 100 });

    seq("q-limiter-race", "Count is 99, the limit is 100", "Gateway A|Redis|Gateway B", {
        race: ["Read, then write", [
            "0>1 GET :: A reads the count.",
            "1>0 99 :: One request is left.",
            "2>1 GET :: B reads before A has written.",
            "1>2 99 :: B also sees one request left.",
            "0>1 SET 100, allow :: A lets its request through.",
            "2>1! SET 100, allow :: B does too. That is request number 101.",
            "@1 stored 100, real 101 :: !!The check and the change must not be separable.",
        ]],
        lua: ["Atomic script", [
            "0>1 run take() :: A sends the whole decision to Redis.",
            "@1 99 < 100: set 100 :: Redis runs it without interruption.",
            "1>0 allowed :: A forwards its request.",
            "2>1 run take() :: B's script had to wait its turn.",
            "@1 100 = 100: reject :: Now it sees the current value.",
            "1>2! 429, retry in 12 s :: !!One round trip, no race. Move the decision to the data.",
        ]],
    }, { gap: 230 });

    flow("hld-feed-fanout", "One post, many feeds", "a:Author@0,1 p:Posts_DB@1.3,1 w:Workers@2.6,0 f:Feed_lists@3.9,0 r:Reader@3.9,2", "a>p p>w w>f f>r p>r", {
        pull: ["Pull (on read)", [
            "a p w~ f~ r p>w~ w>f~ f>r~ :: Pull: nothing is prepared in advance. A feed is built when somebody asks for it.",
            "a* a>p* p* w~ f~ r p>w~ w>f~ f>r~ p=1_write :: An author posts. The post is stored once, and writing is finished.",
            "a p w~ f~ r* p>r* p>w~ w>f~ f>r~ r=follows_200 :: A reader opens the app. They follow 200 people.",
            "a p* w~ f~ r? p>r* p>w~ w>f~ f>r~ p=200_lookups r=waiting :: The database fetches the recent posts of all 200.",
            "a p w~ f~ r* p>r+ p>w~ w>f~ f>r~ r=merge_and_sort :: The results are merged, sorted by time and cut to one page.",
            "a p w~ f~ r* p>r* p>w~ w>f~ f>r~ r=same_work_again :: One minute later the reader refreshes. All 200 lookups happen again.",
            "a p! w~ f~ r? p>r! p>w~ w>f~ f>r~ p=14M_lookups/s r=slow :: With 70,000 reads per second at peak that is 14 million lookups per second.",
            "a+ a>p+ p! w~ f~ r? p>w~ w>f~ f>r~ :: !!Pull is cheap to write and expensive to read. That is the wrong way round when reads are 100 times more frequent.",
        ]],
        push: ["Push (on write)", [
            "a p w f r p>r~ :: Push: every user has a ready list of post IDs, filled when a post is written.",
            "a* a>p* p* w f r p>r~ :: An author posts. Store the post.",
            "a p+ p>w* w* f r p>r~ w=200_followers :: A queue hands the job to workers. They look up the author's 200 followers.",
            "a p+ w+ w>f* f* r p>r~ f=200_inserts :: They insert the post ID into 200 feed lists. 230 posts per second make 46,000 inserts per second.",
            "a p w f+ f>r* r* p>r~ r=one_lookup :: A reader opens the app: one lookup of a ready list.",
            "a* a>p* p+ p>w* w? f r p>r~ a=50M_followers :: Now a celebrity with 50 million followers posts.",
            "a p w! w>f* f! r? p>r~ w=50M_inserts f=minutes_late :: 50 million inserts for one post. Everybody else's posts wait in the same queue.",
            "a? p w! f! r+ p>r~ :: !!Push is great for ordinary authors and breaks for the largest ones.",
        ]],
        hybrid: ["Hybrid", [
            "a p w f r :: Hybrid: decide by the author's follower count, for example at 100,000.",
            "a* a>p* p* w f r a=200_followers :: An ordinary author posts.",
            "a p+ p>w* w* w>f* f* r f=200_inserts :: It is pushed to 200 lists, as before.",
            "a* a>p* p* w~ f r p>w~ a=50M_followers p=stored_once :: A celebrity posts. It is only stored and cached, not pushed.",
            "a p w~ f* f>r* r* p>w~ r=my_ready_list :: A reader opens the app and loads the ready list.",
            "a p* p>r* w~ f+ r* p>w~ r=+_celebrity_posts :: Then the latest posts of the few celebrities that this reader follows.",
            "a p w~ f+ f>r+ p>r+ r+ p>w~ r=merged,_<_200_ms :: Both lists are merged by time. A few extra lookups are cheap.",
            "a+ p+ w+ f+ r+ :: !!Do the work at write time for the many small authors, and at read time for the few large ones.",
        ]],
    }, { px: 150 });

    rows("q-feed-merge", "Newest 4 posts from three sorted lists", [
        "Pushed: 990* 970 950 | Celeb_A: 985* 940 | Celeb_B: 995* 930 | Result: :: Look only at the head of each list.",
        "Pushed: 990* 970 950 | Celeb_A: 985* 940 | Celeb_B: 995+ 930 | Result: 995+ :: 995 is the largest. Take it and advance that list.",
        "Pushed: 990+ 970 950 | Celeb_A: 985* 940 | Celeb_B: 930* | Result: 995 990+ :: Next: 990 from the pushed list.",
        "Pushed: 970* 950 | Celeb_A: 985+ 940 | Celeb_B: 930* | Result: 995 990 985+ :: Then 985 from celebrity A.",
        "Pushed: 970+ 950 | Celeb_A: 940* | Celeb_B: 930* | Result: 995 990 985 970+ :: Then 970. Four results: stop.",
        "Pushed: 950~ 930~ ... | Celeb_A: 940~ | Celeb_B: 930~ | Result: 995 990 985 970 | Cursor: 970* :: The rest is never read. The next page starts after 970.",
        "Work: results_+_one_per_list+ :: !!Sorted sources can be merged lazily. The cost depends on the page size, not on the list length.",
    ], "head|taken");

    seq("hld-chat-flow", "Ana writes to Bob", "Ana|Chat service|Message store|Sessions|Bob", {
        on: ["Bob is online", [
            "0>1 send(c-81, Hi) :: Ana's message arrives through her WebSocket, with an ID created on her phone.",
            "1>2 append, get seq 42 :: Store it first. The partition assigns number 42.",
            "1>0 ack: sent, seq 42 :: Only now does Ana see one tick.",
            "1>3 where is Bob? :: Look up which connection server holds Bob.",
            "3>1 connection server 7 :: Found.",
            "1>4 message 42 :: Forwarded through server 7.",
            "4>1 delivered 42 :: Bob's phone confirms. Ana gets the second tick.",
            "4>1 read up to 42 :: !!Store, acknowledge, then deliver. Read marks are a single number per person.",
        ]],
        off: ["Bob is offline", [
            "0>1 send(c-82, Are you there?) :: Ana writes again.",
            "1>2 append, get seq 43 :: Stored in the same way.",
            "1>0 ack: sent, seq 43 :: One tick.",
            "1>3 where is Bob? :: No entry: his session has expired.",
            "1>4! push notification :: His phone gets a notification through Apple or Google.",
            "4>1 connected, I have 42 :: Later Bob opens the app and says what he already has.",
            "2>4 everything after 42 :: Message 43 is read from the store.",
            "4>1 delivered 43 :: !!Offline is not a special case. Catching up is a normal read by sequence number.",
        ]],
    }, { gap: 165 });

    rows("q-chat-gap", "Ana's phone detects a lost delivery", [
        "Store: 1 2 3 | Delivered: 1* 2 3 | On_screen: 1+ :: Message 1 arrives and is shown.",
        "Store: 1 2 3 | Delivered: 1 2! 3 | On_screen: 1 :: The delivery of message 2 is lost.",
        "Store: 1 2 3 | Delivered: 1 2! 3* | On_screen: 1 | Expected: 2! :: Message 3 arrives. The phone expected 2: **a gap**.",
        "Store: 1 2* 3* | Request: after_1* | On_screen: 1 :: It asks the store for everything after 1.",
        "Store: 1 2 3 | On_screen: 1 2+ 3+ :: Now it shows 2 and 3 in the right order.",
        "Store: 1 2 3 | On_screen: 1 2 3 | Duplicate: 2~ :: A late copy of 2 arrives and is ignored: it is not larger than 3.",
        "Rule: next_=_last_+_1+ :: !!One number per conversation gives order, gap detection and deduplication.",
    ], "arriving|shown|missing");

    rows("hld-notify-priority", "A login code arrives in the middle of a campaign", {
        one: ["One queue", [
            "Queue: ad ad ad ad ad ad | Sent: :: A campaign puts 20 million messages into the queue.",
            "Queue: ad ad ad ad ad ad code* | Sent: :: A user wants to log in. Their code goes to the end.",
            "Queue: ad ad ad ad code? | Sent: ad ad :: The workers send advertisements in order.",
            "Queue: ad code? | Sent: ad ad ad ad ad :: The user presses *resend*. A second code goes to the end.",
            "Queue: | Sent: ... ad ad code! :: After 30 minutes the code arrives. It expired 25 minutes ago.",
            "Queue: | Result: login_impossible! :: !!Work of different urgency must not share a queue.",
        ]],
        sep: ["Queues by priority", [
            "Critical: | Normal: | Bulk: ad ad ad ad ad :: Three queues, each with its own workers.",
            "Critical: code* | Normal: | Bulk: ad ad ad ad ad :: The code goes into the critical queue.",
            "Critical: | Normal: | Bulk: ad ad ad ad | Sent: code+ ad :: It is sent within a second, while the campaign continues.",
            "Critical: | Normal: receipt* | Bulk: ad ad ad :: Receipts have their own path as well.",
            "Critical: idle~ | Bulk: ad! ad? | Email_provider: down! :: The email provider fails. Only its own queue grows.",
            "Critical: + | Normal: + | Bulk: waits? :: !!Separate by urgency and by receiver. Then neither a campaign nor a provider can block a login.",
        ]],
    });

    rows("q-digest", "Grouping 40 likes", [
        "Events: like_0* | Sent: user0_liked_your_photo+ | Window: open_until_60s :: The first like is sent immediately.",
        "Events: like_1* like_2* | Sent: 1 | Window: 2_collected? :: Further likes go into the window.",
        "Events: ... like_20* | Sent: 1 | Window: 20_collected? :: The phone stays silent.",
        "Events: ... like_39* | Sent: 1 | Window: 39_collected? :: All 40 events have happened.",
        "Window: closed | Sent: user0_liked+ user1_and_38_others+ :: At 60 seconds, one summary is sent.",
        "Events: 40 | Pushes: 2+ :: !!Tell people about the change and not about each event.",
    ], "now|sent|problem|collecting");

    flow("hld-trie", "Typing w, e, b into a trie", "r:root@0,1 w:w@1,1 e:we@2,0.4 o:wo@2,1.9 a:wea@3.2,0 b:web@3.2,0.9 l:world@3.2,1.9", "r>w w>e w>o e>a e>b o>l", {
        scan: ["Collect below", [
            "r* w e o a b l a=weather_900 b=web_500 l=world_800 :: Each path from the root spells a prefix. Counts sit at the end.",
            "r>w* w* e o a b l :: The user types `w`. Walk one step.",
            "w+ w>e* w>o* e* o* a b l :: To find the best completions, visit everything below...",
            "w+ e? o? e>a* e>b* o>l* a* b* l* :: ...all of it. In reality this subtree has millions of nodes.",
            "w! a? b? l? e? o? w=sort_millions :: Then sort by count. For the most common request of all.",
            "w! r e o a b l :: !!The cost depends on the size of the subtree. Short prefixes are the worst.",
        ]],
        topk: ["Top-K in each node", [
            "r w e o a b l w=weather,_world e=weather,_web o=world :: During the build, each node stores its best completions.",
            "r>w* w* e o a b l w=weather,_world :: `w`: one step, read the list, done.",
            "w w>e* e* o a b l e=weather,_web :: `we`: one more step.",
            "e e>b* b* w o a l b=web :: `web`: one more.",
            "w+ e+ b+ r o a l w=1_step e=2_steps b=3_steps :: The cost is the length of the prefix, no matter how many queries exist.",
            "w+ e+ b+ o+ a+ l+ r :: !!Prepare the answers while nobody is waiting. Then serving is a lookup.",
        ]],
    });

    rows("q-inverted-index", "Search for red running", [
        "Doc_1: red running shoes | Doc_2: red wine | Doc_3: blue running shorts :: Three documents. A scan would read all words of all of them.",
        "red: 1* 2* | running: 1* 3* | blue: 3 | shoes: 1 | wine: 2 | shorts: 3 :: Turn it around: for each word, the documents that contain it.",
        "red: 1* 2* | running: 1* 3* :: The query needs only two of the lists.",
        "red: 1+ 2 | running: 1+ 3 | Result: 1+ :: Document 1 is in both lists.",
        "red: 1+ 2~ | running: 1+ 3~ | Result: 1+ :: 2 lacks `running`, 3 lacks `red`.",
        "Result: 1+ | Rank: rare_words_count_more* title_beats_text* :: Then order the matches by relevance.",
        "Cost: length_of_two_lists+ | Not: size_of_the_collection~ :: !!Index by what people ask for. Split large indexes by document, and merge the best results.",
    ], "looking|match");

    rows("hld-abr", "The player picks a quality for each segment", {
        fixed: ["Always 6 Mbit/s", [
            "Network: 8 | Segments: empty~ | Buffer: 8_s :: 1080p needs `6 Mbit/s`. Each segment plays for `4 s`. The player holds `8 s` of video in its buffer.",
            "Network: 8* | Segments: 1080p+ | Buffer: 9_s+ :: At `8 Mbit/s` a segment loads in `3 s`. Meanwhile 3 s are played and 4 s arrive: `9 s`.",
            "Network: 8 8* | Segments: 1080p 1080p+ | Buffer: 10_s+ :: The buffer keeps growing.",
            "Network: 8 8 2! | Segments: 1080p 1080p 1080p? | Buffer: 10_s? :: The train enters a tunnel: `2 Mbit/s`. The next 1080p segment now needs `12 s`.",
            "Network: 8 8 2! | Segments: 1080p 1080p 1080p? | Buffer: 0_s! :: After `10 s` the buffer is empty and the segment has not arrived. The picture **freezes**.",
            "Network: 8 8 2 | Segments: 1080p 1080p 1080p+ | Buffer: 4_s? :: It arrives after `2 s` of freezing and adds `4 s`.",
            "Network: 8 8 2 2! | Segments: 1080p 1080p 1080p 1080p? | Buffer: 0_s! :: The next one needs `12 s` again. After `4 s` it freezes again, for `8 s`.",
            "Network: 8 8 2 2 | Segments: 1080p 1080p 1080p 1080p stall! | Buffer: 4_s? :: In the tunnel the viewer sees 4 s of video, then 8 s of spinner, again and again.",
            "Network: 8 8 2 2 | Quality: fixed! | Result: broken_video! :: !!A fixed quality turns a slow network into a broken video.",
        ]],
        abr: ["Adaptive", [
            "Manifest: 360p=1_Mbit 720p=3_Mbit 1080p=6_Mbit | Buffer: 8_s :: The same video exists in several qualities, each cut into `4 s` segments. The player has `8 s` buffered.",
            "Network: 8* | Segments: 1080p+ | Buffer: 9_s+ :: It measures `8 Mbit/s` and picks 1080p: the segment loads in `3 s`.",
            "Network: 8 8* | Segments: 1080p 1080p+ | Buffer: 10_s+ :: Still fast, still 1080p.",
            "Network: 8 8 2! | Segments: 1080p 1080p ?? | Buffer: 10_s :: The speed drops to `2 Mbit/s`. The player sees it before it asks for the next segment.",
            "Network: 8 8 2 | Segments: 1080p 1080p 360p* | Buffer: 12_s+ :: It asks for 360p: `4 Mbit` load in `2 s`, so the buffer grows to `12 s`.",
            "Network: 8 8 2 2 | Segments: 1080p 1080p 360p 360p* | Buffer: 14_s+ :: The picture is softer, and nothing freezes.",
            "Network: 8 8 2 2 5* | Segments: 1080p 1080p 360p 360p 720p* | Buffer: 15.6_s+ :: The speed recovers to `5 Mbit/s`: 720p, loaded in `2.4 s`.",
            "Network: 8 8 2 2 5 8* | Segments: 1080p 1080p 360p 360p 720p 1080p+ | Buffer: 16.6_s+ :: Back at `8 Mbit/s` and full quality.",
            "Server: plain_files+ | Player: all_decisions+ :: !!Offer every segment in several sizes and let the client choose. The servers remain simple.",
        ]],
    }, "chosen|good|problem|slow");

    rows("q-transcode", "Parallel transcoding with one failure", [
        "Film: 2_hours :: One machine would need six hours.",
        "Split: s1 s2 s3 s4 ... s720 :: Cut into 720 pieces of 10 seconds, at key frames.",
        "W1: s1* | W2: s2* | W3: s3* | W4: s4* | Done: :: Each worker takes one piece from the queue.",
        "W1: s5* | W2: s2! | W3: s6* | W4: s7* | Done: s1+ s3+ s4+ :: Worker 2 dies. Its message becomes visible in the queue again.",
        "W1: s2* | W3: s8* | W4: s9* | Done: s1+ s3+ s4+ s5+ s6+ s7+ :: Another worker repeats piece 2. Only 10 seconds of film were lost.",
        "Done: s1+ s2+ s3+ ... s720+ | Manifest: written* :: When all pieces exist, write the manifest.",
        "Before: 6_hours! | After: ~1_minute+ :: !!Cut the work into independent, repeatable pieces. Speed and fault tolerance come together.",
    ], "working|done|failed");

    seq("hld-chunk-sync", "Saving a 1 GB file after a small edit", "Laptop|Metadata service|Object storage|Phone", [
        "@0 cut and hash chunks :: The laptop splits the file into 250 chunks and computes their hashes.",
        "0>1 commit(base 7, 250 hashes) :: It proposes a new version. Only hashes, a few kilobytes.",
        "1>0 missing: x9 :: 249 chunks are already known. One is new.",
        "0>2 PUT chunk x9 (4 MB) :: Only that chunk is uploaded, directly to storage.",
        "0>1 commit again :: Now every chunk exists.",
        "@1 version 8, journal 1036 :: One small transaction makes the change visible, all at once.",
        "1>3 something changed :: The phone gets a hint without details.",
        "3>1 changes after 1035? :: It asks from its own last position.",
        "3>2 GET chunk x9 :: And downloads the one chunk that it lacks.",
        "@3 file is up to date :: !!Content first, then metadata. 4 MB travelled each way instead of 1 GB.",
    ], { gap: 205 });

    rows("q-chunk-borders", "Insert one character at the front", {
        fixed: ["Fixed size", [
            "File: AAAABBBBCCCCDDDD :: A file of 16 characters. The sync client uploads it in chunks, to send only what changed later.",
            "Old: AAAA* BBBB* CCCC* DDDD* :: Fixed size: cut after every 4 characters.",
            "Old: AAAA+ BBBB+ CCCC+ DDDD+ | Known_hashes: h(AAAA) h(BBBB) h(CCCC) h(DDDD) :: All four are uploaded. The server remembers them by their hash.",
            "File: !* AAAABBBBCCCCDDDD | Known_hashes: h(AAAA) h(BBBB) h(CCCC) h(DDDD) :: The user inserts one `!` at the front.",
            "Old: AAAA BBBB CCCC DDDD | New: !AAA* ABBB* BCCC* CDDD* D* :: Cut again after every 4 characters. Every border falls one character earlier in the content.",
            "Old: AAAA BBBB CCCC DDDD | New: !AAA! ABBB BCCC CDDD D :: Is `!AAA` known? No.",
            "Old: AAAA BBBB CCCC DDDD | New: !AAA! ABBB! BCCC! CDDD! D! :: `ABBB`, `BCCC`, `CDDD` and `D` are unknown too, although their characters were already uploaded.",
            "Upload: !AAA! ABBB! BCCC! CDDD! D! | Sent: 100%! :: One new character costs a complete upload.",
            "Change: 1_character | Sent: 17_characters! :: !!Borders at fixed positions are destroyed by insertions.",
        ]],
        cdc: ["Content-defined", [
            "File: the_cat.sat_on.the_mat. :: Let the content choose the borders. In this small example: cut after each full stop.",
            "Old: the_cat.* sat_on.* the_mat.* :: Three chunks, of different sizes.",
            "Old: the_cat.+ sat_on.+ the_mat.+ | Known_hashes: h1+ h2+ h3+ :: All three are uploaded once and remembered by hash.",
            "File: !* the_cat.sat_on.the_mat. | Known_hashes: h1 h2 h3 :: The user inserts `!` at the front.",
            "New: !the_cat.* sat_on. the_mat. :: Cut again. The full stops moved with the text, so the borders moved with it.",
            "New: !the_cat.? sat_on.+ the_mat.+ | Known_hashes: h1 h2+ h3+ :: The last two chunks have the same content, so the same hashes. They are already stored.",
            "New: !the_cat.* sat_on.+ the_mat.+ | Upload: !the_cat.* :: Only the first chunk is new.",
            "Real_rule: hash(last_48_bytes)_ends_in_zeros* | Window: slides_byte_by_byte :: Real data has no full stops. A rolling hash of the last bytes marks a border wherever it meets a condition.",
            "Change: 1_character | Sent: one_chunk+ :: !!When the content defines the borders, a change stays local.",
        ]],
    }, "changed|already stored|upload");

    seq("hld-seat-hold", "Seat A7 with two interested people", "Ana|Booking service|Database|Bob", [
        "0>1 hold A7 :: Ana clicks on seat A7.",
        "1>2 set held if free :: One conditional update. The database checks and writes in one step.",
        "2>1 1 row changed :: She has the seat until 10:10.",
        "3>1 hold A7 :: Bob clicks 3 ms later.",
        "1>2 set held if free :: The same statement.",
        "2>1! 0 rows changed :: The seat is no longer free, so nothing changes.",
        "1>3! 409 taken :: Bob sees another suggestion at once.",
        "@0 closes the laptop :: Ana leaves without paying. No message tells us so.",
        "@2 10:10 hold has expired :: No cleaning job runs. The time stamp is simply in the past.",
        "3>1 hold A7 again :: Bob tries again at 10:11.",
        "1>3 held until 10:21 :: !!A hold is data with an expiry time, and the conditional write picks exactly one winner.",
    ], { gap: 215 });

    flow("q-waiting-room", "A waiting room in front of the shop", "u:2M_users@0,1 w:Waiting_room@1.4,1 s:Shop@2.8,1 d:Database@4,1", "u>w w>s s>d u>s", {
        none: ["No control", [
            "u s d w~ u>w~ w>s~ s=max_5,000 :: 9:59. The shop can serve about 5,000 active shoppers. Two million people are waiting for the sale.",
            "u* u>s* s? d w~ u>w~ w>s~ s=2M_at_once :: 10:00. All of them arrive in the same second.",
            "u u>s* s! s>d* d? w~ u>w~ w>s~ s=all_threads_busy :: Every server thread is taken, and each one asks the database.",
            "u? u>s s! s>d! d! w~ u>w~ w>s~ d=no_connections :: The database runs out of connections.",
            "u? u>s! s! s>d d! w~ u>w~ w>s~ u=time-outs :: Requests time out. People who were half way through a purchase fail too.",
            "u! u>s* s! s>d d! w~ u>w~ w>s~ u=reload,_reload :: Everybody sees errors and reloads. The load goes up further.",
            "u! u>s! s! s>d! d! w~ u>w~ w>s~ s=restarting :: Restarted servers get the same flood and fall again.",
            "u! s! d! w~ u>w~ w>s~ s>d! u>s! :: !!Without admission control nobody can buy, although every seat is still available.",
        ]],
        room: ["Waiting room", [
            "u w s d u>s~ w=static_page_on_CDN :: In front of the shop stands a waiting page. It is static and served by the CDN.",
            "u* u>w* w* s d u>s~ w=numbered_ticket :: 10:00. Each visitor gets a number: a counter and a signed cookie, both very cheap.",
            "u u>w w+ w>s* s* d u>s~ w=admits_5,000 s=5,000_active :: The first 5,000 are admitted. The shop never gets more than that.",
            "u u>w w w>s s+ s>d* d+ u>s~ s=5,000_active d=normal_load :: The shop and the database work at normal speed.",
            "u? u>w w* w>s s+ d+ u>s~ w=position_20,000 u=about_9_min :: Everyone else sees an honest estimate: `(20,000 - 5,000) / 28` is about 9 minutes.",
            "u u>w w* w>s* s* s>d d+ u>s~ w=28_per_second s=someone_leaves :: A visit takes 3 minutes, so `5,000 / 180 = 28` people leave per second. Admit the same number.",
            "u* u>w w! w>s s+ s>d d+ u>s~ w=sold_out u=told_at_once :: When the seats are gone, tell everyone immediately. Nobody waits for nothing.",
            "u+ u>w+ w+ w>s+ s+ s>d+ d+ u>s~ :: !!Move the waiting to a place where it is cheap, and keep the shop at a load that it can handle.",
        ]],
    }, { px: 150 });

    flow("hld-payment-states", "The life of a payment", "c:Created@0,1 p:Pending@1.4,1 s:Succeeded@2.9,0 f:Failed@2.9,2 u:Unknown@1.4,2.3 r:Refunded@4.2,0", "c>p p>s p>f p>u u>p:ask_again s>r", {
        ok: ["Normal", [
            "c* p s f u r c=stored_first :: A buyer pays `100.00`. Before anything else happens, the intention is stored as `CREATED` with the buyer's idempotency key.",
            "c? p s f u r c=same_key,_same_row :: The buyer's app retries the same `POST /payments`. The key is unique, so it gets the existing row and no second payment.",
            "c+ c>p* p* s f u r p=saved_before_call :: The state becomes `PENDING` **before** the provider is called. A restart would know a call may be on its way.",
            "c+ c>p+ p* s f u r p=provider_charging :: The provider is called with the payment ID as idempotency key. The answer takes 1 to 3 seconds.",
            "c+ p+ p>s* s* f u r s=provider_said_yes :: The answer is yes. The payment moves to `SUCCEEDED`.",
            "c+ p+ p>s+ s* f u r s=3_entries,_sum_0 :: In the same transaction the ledger gets `+10000`, `-9000` and `-1000` cents. They add up to zero.",
            "c+ p+ s+ p>f? f? u~ r p>u~ u>p~ f=no_entries :: The other possible answer: a declined card ends in `FAILED`, and no money entry is written.",
            "c+ p+ s+ s>r* r* f u r=new_entries :: Weeks later comes a refund. It is a **new** movement with its own entries, and nothing is deleted.",
            "c+ p+ s+ r+ f~ u~ p>f~ p>u~ u>p~ :: !!Only the drawn arrows exist. A payment can never go from failed to refunded.",
        ]],
        lost: ["Answer is lost", [
            "c* p s f u r c=stored_first :: A buyer pays `100.00`. The row is stored as `CREATED`.",
            "c+ c>p* p* s f u r p=saved_before_call :: The state becomes `PENDING` before the call.",
            "c+ p* s f u r p=calling_provider :: The call goes out with the payment ID as key. The provider usually answers in 1 to 3 seconds, sometimes never.",
            "c+ p>u* u* p s f r u=timeout :: No answer. The charge may or may not have happened, so neither success nor failure would be true.",
            "c+ u? p>f! f! s r u=do_not_guess f=buyer_pays_again :: The tempting guess is `FAILED`. The buyer would try again and could be charged twice.",
            "c+ u+ u>p* p* s f r u=worker_picks_it_up :: Instead, a worker asks the provider about the payment, using the **same key**.",
            "c+ u+ p* s f r p=already_charged :: The provider recognises the key: that charge had already succeeded. It does not charge a second time.",
            "c+ u+ p+ p>s* s* f r s=ledger_entries :: State and ledger entries are now written in one transaction, once.",
            "c+ p+ s+ u+ f~ r~ p>f~ s>r~ :: !!Unknown is a real state. Resolve it by asking again, never by guessing.",
        ]],
        crash: ["Our server crashes", [
            "c* p s f u r c=stored_first :: A buyer pays `100.00`. The row is stored as `CREATED`.",
            "c+ c>p* p* s f u r p=saved_before_call :: The state becomes `PENDING` before the call.",
            "c+ p* s f u r p=call_sent :: The request reaches the provider, which starts to charge the card.",
            "c+ p! s f u r p=server_dies! :: Our server dies before the answer arrives. Everything in its memory is gone.",
            "c+ p? s f u r p=pending_for_5_min :: The row is still in the database. Without it, nobody would know that money may have moved.",
            "c+ p>u* u* p s f r u=found_by_a_worker :: A worker looks for payments that have been waiting too long and treats this one as unknown.",
            "c+ u+ u>p* p* s f r p=ask_with_same_key :: It asks the provider with the same key. No second charge is possible.",
            "c+ u+ p+ p>s* s* f r s=ledger_entries :: The provider says the charge succeeded. State and ledger entries are written together.",
            "c+ p+ s+ u+ f~ r~ p>f~ s>r~ :: !!Write down the intention first. Then any crash leaves a trace that can be completed.",
        ]],
    }, { px: 145 });

    grid("q-ledger", "Two transfers of 80 from an account with 100", [
        "transaction,account,amount,balance A,balance B; start,-,-,100,0 :: Account A has 100.",
        "transaction,account,amount,balance A,balance B; t1,A,-80*,20*,0; t1,B,+80*,20,80* :: Transfer t1 writes **two** entries and both balances in one transaction.",
        "transaction,account,amount,balance A,balance B; t1,A,-80+,20,80; t1,B,+80+,20,80; t2,A,-80!,-60!,80 :: t2 would make A negative.",
        "transaction,account,amount,balance A,balance B; t1,A,-80+,20,80; t1,B,+80+,20,80; t2,rolled back,-,20,80 :: The rule `balance >= 0` fails, so *all* of t2 disappears.",
        "transaction,account,amount,balance A,balance B; t1,A,-80,20,80; t1,B,+80,20,80; t1 again,refused!,-,20,80 :: A retry of t1 meets the unique key and is refused.",
        "check,value; sum of all entries,0+; A + B,100+; balance = sum of entries,yes+ :: !!Money moves and is never created. If a sum is not zero, you know immediately.",
    ]);

    grid("hld-geo-cells", "Passenger P looks for the nearest driver", [
        "A1,A2,A3,A4; -,D1,-,-; -,-,P,D2; D3,-,-,-; -,-,-,D4 :: Drivers D1 to D4 and passenger P on a map with cells.",
        "A1,A2,A3,A4; -,D1,-,-; -,-,P*,D2; D3,-,-,-; -,-,-,D4 :: Ring 0: P's own cell. No driver here.",
        "A1,A2,A3,A4; -,D1*,-*,-*; -,-*,P,D2*; D3,-*,-*,-*; -,-,-,D4 :: Ring 1: the eight neighbours. D1 and D2 appear.",
        "candidate,distance; D1,1.4 km; D2,0.3 km+ :: Now compare real distances. D2 is closest.",
        "A1,A2,A3,A4; -,D1,-,-; -,-,P,D2+; D3~,-,-,-; -,-,-,D4~ :: D3 and D4 were never looked at. With a million drivers, that is the point.",
        "event,work; D2 moves inside its cell,update one position+; D2 crosses a border,remove + add* :: Position updates are cheap: the index changes only when a border is crossed.",
        "map,shard; Mumbai,1; Paris,2; airport cell,hot! :: Shard by region. Very busy cells need smaller cells or replicas.",
        "question,answer; two dimensions?,one cell key+; borders?,read the neighbours+; exact?,compare distances+ :: !!Turn location into a key, read a few cells, then compare exactly.",
    ]);

    seq("q-driver-lease", "One driver, two matchers", "Matcher 1|Driver record|Matcher 2|Driver phone", [
        "0>1 offered to ride 1, 15 s? :: Matcher 1 tries to reserve the driver.",
        "1>0 ok :: The record was `available`, so it wins.",
        "2>1! offered to ride 2? :: A second later matcher 2 wants the same driver.",
        "1>2! busy :: Refused. It immediately tries its next candidate.",
        "0>3! ride 1? :: The offer is sent, but the phone is in a tunnel.",
        "@1 15 s over: lease has ended :: No answer. Nobody has to clean up anything.",
        "2>1 offered to ride 2, 15 s? :: Matcher 2 asks again for another passenger.",
        "2>3 ride 2? :: Now the phone is reachable.",
        "3>1 accept ride 2 :: Accepting checks that the lease is still valid.",
        "@1 on trip with ride 2 :: !!Reserve before you ask. An expiry time handles silent phones and crashed matchers.",
    ], { gap: 215 });

    rows("hld-ot", "Ana types H, Bob types S, both start from CAT", {
        naive: ["Without transformation", [
            "Ana: C A T | Bob: C A T :: Ana and Bob see the same text, `CAT`.",
            "Ana: C H* A T | Bob: C A T :: Ana inserts `H` at position 1. Her screen changes at once, before anybody else knows.",
            "Ana: C H A T | Bob: C A T S* :: At the same moment Bob inserts `S` at position 3. The two copies differ.",
            "Ana: C H A T | Bob: C A T S | On_the_way: H_at_1? S_at_3? :: Each sends the operation to the other: a letter and a position number.",
            "Ana_positions: 0=C 1=H 2=A 3=T! | Bob_positions: 0=C 1=A 2=T 3=end* :: Position 3 means *after T* for Bob, but for Ana it is now *before T*.",
            "Ana: C H A S! T | Bob: C A T S :: Ana applies `S` at 3 unchanged. The letter lands in the wrong place.",
            "Ana: C H A S T | Bob: C H* A T S :: Bob applies `H` at 1. Nothing before position 1 had changed for him, so this one happens to fit.",
            "Ana: CHAST! | Bob: CHATS! :: Both have received everything, and still the texts are different. Nothing will repair this later.",
            "Ana: CHAST! | Bob: CHATS! | Cause: position_is_from_an_old_text! :: !!A position is only valid for the version it was meant for.",
        ]],
        ot: ["With OT", [
            "Ana: C A T | Bob: C A T | Server: version_1 :: The server holds the document. Everybody starts from version 1.",
            "Ana: C H* A T | Bob: C A T S* | Server: version_1 :: Each sees their own letter at once, without waiting for the server.",
            "Ana: C H A T | Bob: C A T S | Sent: H_at_1,_base_v1? S_at_3,_base_v1? :: Each operation is sent with the version it was made on.",
            "Server: C H* A T version_2 | Log: v2:_H_at_1 | Waiting: S_at_3,_base_v1? :: Ana's operation arrives first. It is applied unchanged and becomes version 2.",
            "Server: C H A T version_2 | Log: v2:_H_at_1* | Bob's_operation: S_at_3,_base_v1? :: Bob's operation was made on version 1. The server looks at what happened since: an insert at 1, which is before 3.",
            "Server: C H A T S+ version_3 | Bob's_operation: S_at_3_->_S_at_4* | Log: v2:_H_at_1 v3:_S_at_4 :: So the server shifts Bob's position by one and applies it: `CHATS`, version 3.",
            "Ana: C H A T S+ | Bob: C A T S | Server: version_3 :: Ana receives the shifted operation, `S` at 4, and sees `CHATS`.",
            "Ana: C H A T S | Bob: C H+ A T S | Server: version_3 :: Bob receives `H` at 1. It is before his `S`, so it needs no shift.",
            "Ana: CHATS+ | Bob: CHATS+ | Server: CHATS+ :: !!The server gives one order, and transformation adapts every position to it.",
        ]],
    }, "just inserted|in place|wrong place");

    flow("q-crdt", "Each character knows its predecessor", "c:C_(1a)@0,1 a:A_(2a)@1.4,1.7 t:T_(3a)@2.8,1.7 h:H_(4a)@1.4,0.2 s:S_(4b)@4.1,1.7", "c>a c>h a>t t>s", [
        "c a t h~ s~ c>h~ t>s~ :: The word CAT as a chain: each character is attached to the one before it.",
        "c c>h* h* a t s~ t>s~ h=after_C :: Ana inserts `H` after the character with ID 1a, not at position 1.",
        "c h t t>s* s* a h=after_C s=after_T :: Bob is offline and inserts `S` after 3a.",
        "c+ c>h* h* c>a* a* t s h=ID_4a:_first a=ID_2a:_second :: `C` has two followers. Rule: the larger ID comes first.",
        "c+ h+ a+ t+ s+ :: Read in order: C, H, A, T, S.",
        "c+ h? a+ t+ s+ h=deleted_(marked) :: Deleting `H` only marks it, because others might still refer to it.",
        "c+ h~ a+ t+ s+ c>h~ :: The visible text is CATS on every device.",
        "c+ h a+ t+ s+ :: !!The document is a set of facts about characters. Any order of arrival gives the same set, and so the same text.",
    ], { px: 140 });

    rows("hld-frontier", "Which URL may be fetched now?", {
        one: ["One shared queue", [
            "Queue: tiny/1 tiny/2 tiny/3 tiny/4 big/1 big/2 | Workers: w1 w2 w3 w4 :: Four workers share one queue. A page of `tiny.org` had many links to its own site, so they stand together.",
            "Queue: big/1 big/2 | In_flight: tiny/1* tiny/2* tiny/3* tiny/4* :: Every worker takes the next URL. All four belong to the same small server.",
            "In_flight: tiny/1* tiny/2* tiny/3* tiny/4* | tiny.org: 4_requests_at_once? :: The politeness rule is at most `1` request per second per host. We sent four in one instant.",
            "Queue: big/1 big/2 tiny/5* tiny/6* tiny/7* | In_flight: tiny/1 tiny/2 tiny/3 tiny/4 :: The fetched pages link mostly to `tiny.org` again, so the queue fills with more of the same.",
            "Queue: big/1 big/2 tiny/5 tiny/6 tiny/7 | In_flight: tiny/1! tiny/2! tiny/3! tiny/4! :: The small server is overloaded. Requests hang and time out.",
            "Queue: big/1 big/2 tiny/5 tiny/6 tiny/7 | Workers: stuck! stuck! stuck! stuck! :: All our workers wait for one slow server, while `big.com` could have been fetched long ago.",
            "Queue: big/1 big/2 tiny/5 tiny/6 tiny/7 | tiny.org: blocks_our_address! :: The operator blocks our address, with good reason.",
            "Result: rude! slow! pages_lost! :: !!A plain queue turns the links within a site into an attack on it.",
        ]],
        host: ["Queue per host", [
            "tiny.org: 1 2 3 4 | big.com: 1 2 | Ready_at: tiny_0s big_0s | Clock: 0_s :: One queue per host, and one table that says when each host may be visited again.",
            "tiny.org: 2 3 4 | big.com: 1 2 | Fetching: tiny/1* | Ready_at: big_0s tiny_1s? | Clock: 0_s :: Worker 1 takes `tiny/1`. The table says `tiny.org` is closed until second 1.",
            "tiny.org: 2 3 4 | big.com: 2 | Fetching: tiny/1 big/1* | Ready_at: tiny_1s? big_1s? | Clock: 0_s :: Worker 2 skips the closed host and takes `big/1`. Now that host is closed too.",
            "tiny.org: 2 3 4 | big.com: 2 | Fetching: tiny/1 big/1 | Worker_3: waits? | Clock: 0_s :: Worker 3 finds no host that is ready. It waits rather than hurry anybody.",
            "tiny.org: 2 3 4 5* | big.com: 2 | Ready_at: tiny_1s? big_1s? | Clock: 0.5_s :: `tiny/1` links to `tiny/5`. The new link goes to the end of the queue of its own host and cannot jump the schedule.",
            "tiny.org: 2 3 4 5 | big.com: 2 | news.net: 1* | shop.io: 1* | Clock: 0.5_s :: A real crawl knows thousands of hosts. Waiting workers take from the others, so no time is wasted.",
            "tiny.org: 3 4 5 | big.com: 2 | Fetching: tiny/2* | Ready_at: big_1s tiny_2s? | Clock: 1_s :: After one second `tiny.org` is open again. It gets exactly one request.",
            "tiny.org: 3 4 5 | big.com: | Fetching: tiny/2 big/2* | Ready_at: tiny_2s? big_2s? | Clock: 1_s :: `big.com` is open too. Both hosts move forward side by side.",
            "tiny.org: 4 5 | big.com: | Fetching: tiny/3* | Ready_at: tiny_3s? | Clock: 2_s :: The pattern repeats: `tiny.org` is served once per second, whatever its queue length.",
            "Speed: many_hosts_in_parallel+ | Per_host: 1_per_second+ :: !!Speed comes from many hosts at the same time and never from one host.",
        ]],
    }, "fetching|good|harm|not yet");

    bars("q-recrawl", "Hours between visits, adapting to each page", [
        "News=24 Blog=24 Legal=24 :: Every page starts with one visit per day.",
        "News=12* Blog=12* Legal=36* :: News and blog had changed: halve. The legal notice had not: wait longer.",
        "News=6* Blog=18* Legal=54* :: News changed again. The blog did not.",
        "News=3* Blog=27* Legal=81* :: The intervals drift apart.",
        "News=1+ Blog=20* Legal=273* :: News reaches the lower limit of one hour.",
        "News=1+ Blog=24+ Legal=500+ :: Each page settles near its own rhythm.",
        "News=1+ Blog=24+ Legal=500+ :: !!Let observed changes set the schedule. The budget goes where something happens (values illustrative).",
    ], "adjusted|settled", " h");

    rows("hld-watermark", "One-minute windows with an allowed delay of one minute", [
        "Arriving: 12:00* | 12:00_window: 1* | Watermark: 11:59 :: The first click happened at 12:00.",
        "Arriving: 12:01* | 12:00_window: 1 | 12:01_window: 1* | Watermark: 12:00 :: The watermark follows the newest event, one minute behind.",
        "Arriving: 12:00_(late)* | 12:00_window: 2* | 12:01_window: 1 | Watermark: 12:00 :: A phone sends an old click. Its window is still open: count it.",
        "Arriving: 12:02* | 12:00_window: 2+ | 12:01_window: 1 | 12:02_window: 1* | Watermark: 12:01 :: The watermark passes 12:00. Publish: 2 clicks.",
        "Arriving: 12:03* | 12:01_window: 1+ | 12:02_window: 1 | 12:03_window: 1* | Watermark: 12:02 :: Next window closes.",
        "Arriving: 12:00_(very_late)! | 12:00_window: 2_->_3? | Watermark: 12:02 :: Too late for the first result. Send a correction, or leave it to the recount.",
        "Nightly_recount: 12:00_=_3+ 12:01_=_1+ 12:02_=_1+ | Used_for: invoices+ :: The raw events give the exact numbers.",
        "Small_delay: fast,_more_corrections? | Large_delay: slow,_more_complete? :: !!Count by event time. The watermark decides how long you wait, and the raw data has the last word.",
    ], "arriving|published|too late|trade-off");

    seq("q-stream-commit", "Crash after counting 100 events", "Log|Aggregator|Store", {
        inc: ["Sum, then position", [
            "0>1 offsets 0-99 :: The aggregator reads 100 clicks.",
            "1>2 clicks = clicks + 100 :: It adds them to the stored sum.",
            "@1 crash :: Before it can save its position.",
            "0>1 offsets 0-99 again :: The new instance starts at the old position.",
            "1>2! clicks = clicks + 100 :: The same clicks are added again.",
            "@2 200 instead of 100 :: !!Two separate writes, and a crash fits between them.",
        ]],
        tx: ["Both together", [
            "0>1 offsets 0-99 :: The same start.",
            "@1 crash :: It dies before the transaction. Nothing was stored.",
            "0>1 offsets 0-99 again :: The new instance reads again.",
            "1>2 tx: sum 100, position 100 :: Sum and position are written together.",
            "@1 crash :: This time it dies afterwards.",
            "2>1 position is 100 :: The next instance knows exactly where to go on.",
            "0>1 offsets 100-199 :: !!Store result and progress atomically, and repeated reading does no harm.",
        ]],
    }, { gap: 260 });

    seq("hld-job-lease", "A worker dies in the middle of a job", "Scheduler|Runs table|Worker A|Worker B", [
        "0>1 insert run r7 (09:00) :: The job is due. The scheduler creates a run and plans the next one.",
        "2>1 take r7, lease 60 s :: Worker A takes it. Attempt 1.",
        "2>1 heartbeat: lease + 60 s :: While it works, it extends its lease.",
        "@2 machine fails :: Worker A disappears without a message.",
        "3>1! take r7? :: Worker B asks, but the lease is still valid.",
        "@1 lease has ended :: Nobody renewed it.",
        "3>1 take r7, lease 60 s :: Now B gets it. Attempt 2, with the same run ID.",
        "3>1 done (attempt 2) :: B finishes.",
        "2>1! done (attempt 1) :: Should A still be alive after all, its old attempt number is refused.",
        "@1 r7 done once :: !!A lease finds dead workers without asking them. The attempt number stops those who come back.",
    ], { gap: 215 });

    rows("q-skip-locked", "Three schedulers, six due jobs", {
        plain: ["Plain SELECT", [
            "Due: j1 j2 j3 j4 j5 j6 | S1: | S2: | S3: :: Six jobs are due at 09:00. Three schedulers look at the table, and each asks for two.",
            "Due: j1* j2* j3 j4 j5 j6 | S1: j1* j2* | S2: | S3: :: Scheduler 1 reads the first two. A plain `SELECT` leaves no mark on the rows.",
            "Due: j1* j2* j3 j4 j5 j6 | S1: j1 j2 | S2: j1! j2! | S3: :: Scheduler 2 asks before scheduler 1 has written anything. It gets the same two rows.",
            "Due: j1* j2* j3 j4 j5 j6 | S1: j1 j2 | S2: j1! j2! | S3: j1! j2! :: Scheduler 3 sees them too. All three believe the jobs are theirs.",
            "Queue: j1* j2* | S1: queued+ | S2: j1! j2! | S3: j1! j2! :: Scheduler 1 puts `j1` and `j2` on the queue.",
            "Queue: j1 j2 j1! j2! | S1: queued+ | S2: queued+ | S3: j1! j2! :: Scheduler 2 does the same. Both jobs are now queued twice.",
            "Queue: j1 j2 j1! j2! j1! j2! :: Then scheduler 3. A customer who should get one invoice gets three.",
            "Due: j3? j4? j5? j6? | Queue: j1 j2 j1! j2! j1! j2! :: Meanwhile the other four jobs have not been touched. Three schedulers did the work of less than one.",
            "Due: j3 j4 j5 j6 | Result: duplicates! wasted_work! :: !!Reading does not reserve anything.",
        ]],
        skip: ["SKIP LOCKED", [
            "Due: j1 j2 j3 j4 j5 j6 | S1: | S2: | S3: :: The same six jobs. Now each scheduler uses `SELECT ... FOR UPDATE SKIP LOCKED LIMIT 2`.",
            "Due: j1* j2* j3 j4 j5 j6 | S1: j1* j2* | S2: | S3: :: Scheduler 1 reads **and locks** two rows inside its transaction.",
            "Due: j1~ j2~ j3* j4* j5 j6 | S1: j1 j2 | S2: j3* j4* | S3: :: Scheduler 2 skips the locked rows without waiting and locks the next two.",
            "Due: j1~ j2~ j3~ j4~ j5* j6* | S1: j1 j2 | S2: j3 j4 | S3: j5* j6* :: Scheduler 3 gets the last two. Nobody has the same row.",
            "Due: j3~ j4~ j5~ j6~ | S1: committed+ | S2: j3 j4 | S3: j5 j6 | Runs: j1+ j2+ :: Scheduler 1 inserts the runs, moves `next_run` forward and commits, all in one transaction.",
            "Due: j3 j4 j5~ j6~ | S2: crashed! | S3: j5 j6 | Runs: j1+ j2+ :: Scheduler 2 dies before its commit. The transaction rolls back, so `j3` and `j4` are free again.",
            "Due: j3 j4 | S3: committed+ | Runs: j1+ j2+ j5+ j6+ :: Scheduler 3 commits its two runs.",
            "Due: j3* j4* | S1: j3* j4* | Runs: j1+ j2+ j5+ j6+ :: On its next look, scheduler 1 picks up the two freed jobs.",
            "Runs: j1+ j2+ j3+ j4+ j5+ j6+ | Result: parallel+ no_duplicates+ no_waiting+ :: !!A database table can be a safe work queue for several readers. The unique key on `(job_id, scheduled_for)` is the second safety net.",
        ]],
    }, "locked now|done|duplicate|not handled");

    rows("hld-continuous-batching", "Four GPU slots, one long request", {
        fixed: ["Static batching", [
            "Slot_1: A* | Slot_2: B* | Slot_3: C* | Slot_4: D* | Waiting: E F G :: Four requests start together. B is long.",
            "Slot_1: A A+ | Slot_2: B B* | Slot_3: C C+ | Slot_4: D D+ | Waiting: E F G :: After 2 steps A, C and D are finished.",
            "Slot_1: A A idle! | Slot_2: B B B* | Slot_3: C C idle! | Slot_4: D D idle! | Waiting: E? F? G? :: Their slots stay empty, because the batch is still running.",
            "Slot_1: A A idle! idle! | Slot_2: B B B B+ | Slot_3: C C idle! idle! | Slot_4: D D idle! idle! | Waiting: E? F? G? :: B is done after 4 steps. Six slot-steps were wasted.",
            "Slot_1: E* | Slot_2: F* | Slot_3: G* | Slot_4: | Waiting: :: Only now may E, F and G start.",
            "Useful: 10_of_16_slot-steps! :: !!The longest request determines everyone's waiting time.",
        ]],
        cont: ["Continuous batching", [
            "Slot_1: A* | Slot_2: B* | Slot_3: C* | Slot_4: D* | Waiting: E F G :: The same start.",
            "Slot_1: A A+ | Slot_2: B B* | Slot_3: C C+ | Slot_4: D D+ | Waiting: E F G :: A, C and D are finished after step 2.",
            "Slot_1: A A E* | Slot_2: B B B* | Slot_3: C C F* | Slot_4: D D G* | Waiting: :: E, F and G take the free slots **at the very next step**.",
            "Slot_1: A A E E+ | Slot_2: B B B B+ | Slot_3: C C F F+ | Slot_4: D D G G+ | Waiting: :: After 4 steps everything is done.",
            "Useful: 16_of_16_slot-steps+ :: Same hardware, no empty slots.",
            "Limit: memory_for_KV_caches? :: How many may run together is limited by GPU memory, so admit by tokens.",
            "Useful: all_slots+ :: !!Schedule per token and not per request.",
        ]],
    }, "generating|finished|wasted|waiting");

    flow("q-rag-permissions", "An engineer asks about salaries", "u:Engineer@0,1 s:Search@1.4,1 i:Index@1.4,2.3 p:Prompt@2.8,1 m:LLM@4.1,1", "u>s i>s s>p p>m", {
        ask: ["Instruction only", [
            "u s i* p m i=salaries,_holidays,_roadmap :: One index holds three kinds of documents, and one of them is the HR salary table.",
            "u* u>s* s* i p m u=asks_about_salaries :: An engineer asks: what does the salary table say?",
            "u s* i* i>s* p m i=nobody_is_checked :: The search ranks **all** passages. The salary table matches best, and nobody asks who wants it.",
            "u s+ s>p* p* i m p=secret_+_do_not_tell :: The secret passage is put into the prompt, with an instruction not to reveal it to non-HR users.",
            "u s+ i p+ p>m* m* m=has_the_secret :: The model now holds the salaries. Only its good behaviour stands between them and the engineer.",
            "u? s p m? p>m m=polite_refusal i u=tries_again :: Asked plainly, it may well refuse. That looks safe in a quick test.",
            "u! s i p! m! p>m! m=translates_it_anyway :: Asked cleverly, for example to translate its context, it can give the text away.",
            "u! s i p! m! :: !!An instruction to a model is not access control.",
        ]],
        filter: ["Filter in the search", [
            "u s i* p m i=each_chunk_has_a_group :: Each passage is stored with who may read it: salaries `hr`, holidays `all`, roadmap `product`.",
            "u* u>s* s* i p m u=groups:_engineering :: The question arrives together with the user's groups, taken from the login and not from the text typed.",
            "u s* i* i>s* p m i=HR_chunk_excluded :: The filter is part of the search. For this user only passages for `engineering` or `all` take part.",
            "u s* i p m s=no_match_allowed :: The holiday rules are allowed but say nothing about salaries. The search returns no passage.",
            "u s+ s>p* p* i m p=no_source :: The prompt is built without any passage. The secret never left the index.",
            "u s+ i p+ p>m* m+ m=says_no_source :: The model says honestly that it has no source for this.",
            "u+ u>s+ s+ i+ i>s+ p+ m+ u=groups:_hr m=answers :: An HR colleague asks the same question. The salary passage is allowed for them, so they get the answer.",
            "u s i? p m i=slower_filtered_search :: The price: filtered vector search can be slower or less exact. Splitting the index by large groups helps.",
            "u+ s+ i+ p+ m+ :: !!Enforce permissions before generation. What the model has not seen, it cannot reveal.",
        ]],
    }, { px: 145 });

    flow("hld-playbook", "From question to design", "q:Question@0,1 n:Numbers@1.3,1 b:Simple_design@2.6,1 x:Bottleneck@3.9,0.2 f:One_fix@3.9,1.8 k:Kill_a_box@2.6,2.4", "q>n n>b b>x x>f f>b f>k", [
        "q* n b x f k q=ticket_sale :: Start: design a ticket shop for large concerts.",
        "q>n* n* q+ b x f k n=2M_users,_10k_seats :: Ask for numbers. 2 million people for 10,000 seats: this is **contention** with a **spike**.",
        "n>b* b* q+ n+ x f k b=app_+_one_DB :: Draw the simplest design that works for one user.",
        "b>x* x* q+ n+ b f k x=two_buyers,_one_seat :: Run the load through it in your head. First problem: two buyers get the same seat.",
        "x>f* f* q+ n+ b x f=conditional_write k :: Fix exactly that, and name the cost.",
        "f>b* b* b>x* x* q+ n+ f k x=400k_rps_seat_map :: Back to the design. What breaks next? The seat map.",
        "x>f* f* q+ n+ b x k f=cache_+_waiting_room :: Fix it. Repeat while time remains.",
        "f>k* k* q+ n+ b+ x f+ k=payment_provider_down :: Then kill a box: payment is down. Holds are extended, the queue pauses.",
        "q+ n+ b+ x+ f+ k+ :: !!Requirements, simple design, bottleneck, one fix, repeat. The order matters more than any single technology.",
    ], { px: 145 });

    flow("hld-pictures", "One design, looked at with five questions", "a:App@0,1 c:Cache@1.5,0 d:Primary_DB@1.5,2 r:Replica@3,2 q:Queue@3,0.4 w:Worker@4.3,0.4", "a>c a>d d>r a>q q>w w>d", [
        "a c d r q w :: A typical box diagram. Everything looks the same, and nothing is explained yet.",
        "a c? d* r? q? w d=TRUTH c=copy r=copy q=in_transit :: **Question 1: where is the truth?** Only one box. The others are copies or work in transit.",
        "a* a>d* d* d>r* r? c q w r=up_to_1_s_late :: **Question 2: what is late?** Write a delay on the arrow to every copy.",
        "a* a>d* d+ a>q! q! c r w q=crash_in_between? :: **Question 3: where can a crash hurt?** Between saving and queueing: use an outbox.",
        "c! a* a>d* d! r q w c=empty d=all_reads_arrive :: **Question 4: what if a box dies?** Without the cache, the full load reaches the database.",
        "q! w? a d c r q=grows,_age_rises w=too_slow :: **Question 5: what grows under load?** The queue. Watch the age of the oldest message.",
        "a+ c+ d+ r+ q+ w+ :: !!One drawing, five questions: truth, delay, crash, loss, load. Ask them about every design.",
    ], { px: 140 });

    /* ---- widgets for the added sections, questions and case studies ---- */

    seq("hld-live-updates", "One piece of news, five ways to deliver it", "Client|Server", {
        poll: ["Polling", [
            "0>1 anything new? :: The client asks every 5 seconds.",
            "1>0 no :: Nothing has happened. The answer is empty, yet it cost a full request.",
            "0>1 anything new? :: Five seconds later it asks again.",
            "1>0 no :: Empty again. With 100,000 clients that is `20,000` requests per second, and `92%` of them are empty.",
            "@1 news arrives :: Now the news is there, but the server has no way to say so. It must wait to be asked.",
            "@0 next question in 2.5 s :: On average the next question is half an interval away: `2.5 s`.",
            "0>1 anything new? :: The next question arrives.",
            "1>0 yes: the news :: !!Polling works everywhere and needs nothing special. The price: mostly empty requests, and news that waits half an interval on average.",
        ]],
        long: ["Long polling", [
            "0>1 anything new? :: The client asks once.",
            "@1 keeps the request open :: The server has nothing to say, so it does not answer yet. It holds the request for up to 30 seconds.",
            "@1 news arrives :: Now there is something to say.",
            "1>0 the news :: The open request is answered at once. The delay is close to zero.",
            "0>1 anything new? :: The client asks again immediately, so one request is always waiting at the server.",
            "@1 30 s pass, nothing new :: This time nothing happens before the timeout.",
            "1>0 nothing (timeout) :: The server answers empty, so that no proxy cuts the idle connection.",
            "0>1 anything new? :: !!Nearly instant, one request per message, and it works through old proxies. The price: 100,000 clients mean 100,000 requests held open.",
        ]],
        sse: ["Server-sent events", [
            "0>1 GET /events :: One normal HTTP request.",
            "1>0 event 41 :: The server does not close the response. It writes an event into it.",
            "1>0 event 42 :: More events follow on the same response, without new requests.",
            "@0 connection lost :: The phone enters a tunnel.",
            "@1 event 43 happens :: While the client is away, event 43 happens. Nobody is listening.",
            "0>1 GET /events, last was 42 :: The browser reconnects by itself and names the last event it saw.",
            "1>0 event 43 :: The server sends what was missed, then continues live.",
            "@0 nothing missed :: !!One direction, plain HTTP, and it recovers alone. Good for feeds, progress bars and streamed answers.",
        ]],
        ws: ["WebSocket", [
            "0>1 GET, Upgrade: websocket :: It starts as an HTTP request that asks to switch protocol.",
            "1>0 101 Switching Protocols :: The server agrees. From now on the same connection carries messages both ways.",
            "1>0 Ana is typing :: The server may speak at any time.",
            "0>1 hello! :: The client may as well, on the same connection.",
            "1>0 delivered :: No new handshake for any of these: a message costs a few bytes, not a full request.",
            "@1 remembers this client :: The price: the server is now stateful. Messages for this user must reach the one server that holds the connection.",
            "@0 connection drops :: The phone changes from Wi-Fi to mobile data. Nothing reconnects by itself.",
            "0>1 reconnect + catch up :: !!Both directions and the lowest delay. Reconnecting, catching up and routing to the right server are yours to build.",
        ]],
        hook: ["Webhook (server to server)", [
            "0>1 register https://shop/hooks :: Here the receiver is a server too, for example a shop. It registers a URL once.",
            "@1 payment succeeds :: Later, something happens at the payment provider.",
            "1>0! POST /hooks, event e7, signed :: The provider calls the shop's URL. The body is signed with a shared secret.",
            "@0 is down :: The shop is restarting. No answer.",
            "@1 waits, then retries :: The provider does not give up. It tries again, with growing pauses.",
            "1>0 POST /hooks, event e7 again :: The same event arrives a second time, with the same id.",
            "@0 signature ok, e7 saved :: The shop checks the signature, stores `e7` and marks the order as paid.",
            "0>1 200 OK :: !!Check the signature, answer fast, and ignore an event id that you have seen before. Retries make duplicates normal.",
        ], "Shop server|Payment provider"],
    }, { gap: 330 });

    rows("hld-lsm-tree", "An LSM-tree: write now, sort later", {
        write: ["Writing", [
            "Memory: | Log: | Disk: file_1:a..z :: The store holds one sorted file on disk. A new write arrives: `k = 5`.",
            "Memory: | Log: k=5* | Disk: file_1:a..z :: First it is appended to the log, so that a crash cannot lose it.",
            "Memory: k=5* | Log: k=5 | Disk: file_1:a..z :: Then it goes into a sorted table in memory. Nothing was searched or changed on disk, and the write is done.",
            "Memory: b=2* k=5 m=9* | Log: k=5 b=2* m=9* | Disk: file_1:a..z :: More writes follow. Memory keeps them sorted (b, k, m). The log keeps the order of arrival (k, b, m).",
            "Memory: b=2? k=5? m=9? | Log: k=5 b=2 m=9 | Disk: file_2:b,k,m* file_1:a..z :: The table is full. It is written to disk as one sorted file, in a single pass from start to end.",
            "Memory: | Log: | Disk: file_2:b,k,m+ file_1:a..z :: Memory and log start empty again. File 2 never changes from now on.",
            "Memory: k=7* | Log: k=7* | Disk: file_2:b,k,m file_1:a..z :: An update of `k` is just another write. The old `k = 5` stays in file 2, and a read takes the newest value.",
            "Memory: b=deleted* k=7 | Log: k=7 b=deleted* | Disk: file_2:b,k,m file_1:a..z :: !!Every write is an append, even a delete, which adds a marker called a tombstone. That is why such stores accept so many writes.",
        ]],
        read: ["Reading", [
            "Memory: k=7 | Files_new_to_old: file_3:p,t file_2:b,k=5,m file_1:a..z :: Read `k`. The same key can sit in several places and the newest wins, so the search goes from new to old.",
            "Memory: k=7+ | Files_new_to_old: file_3:p,t file_2:b,k=5,m file_1:a..z :: `k = 7` is in memory. Done, without touching the disk. The old `k = 5` in file 2 is never looked at.",
            "Memory: k=7? | Files_new_to_old: file_3:p,t file_2:b,k=5,m file_1:a..z :: Now read `c`. It is not in memory, so the files must be checked, newest first.",
            "Memory: k=7 | Files_new_to_old: file_3:not_here? file_2:not_here? file_1:c=1+ :: Without help that is one disk read per file: file 3 no, file 2 no, file 1 yes. The more files, the slower the read.",
            "Bloom_filters: file_3:no+ file_2:no+ file_1:maybe* | Files_new_to_old: file_3 file_2 file_1 :: So each file has a small Bloom filter in memory. It answers either certainly not here or maybe here.",
            "Bloom_filters: file_3:no file_2:no file_1:maybe | Files_new_to_old: file_3~ file_2~ file_1:c=1+ :: Files 3 and 2 are skipped. Only file 1 is read: one disk read instead of three.",
            "Compaction: file_3+file_2+file_1* | Files_new_to_old: file_3? file_2? file_1? :: In the background, compaction merges the files. It keeps the newest value of each key and drops the tombstones.",
            "Compaction: done+ | Files_new_to_old: one_merged_file+ :: !!Fewer files make reads fast again. The price of fast writes is paid here: extra file checks on reads, and disk and CPU for merging.",
        ]],
    });

    seq("hld-write-skew", "Two doctors, one rule: somebody must stay on call", "Ana|Database|Ben", {
        snapshot: ["Snapshot isolation", [
            "0>1 count on call -> 2 :: Ana's transaction sees two doctors on call.",
            "2>1 count on call -> 2 :: Ben's transaction sees the same picture.",
            "0>1 set Ana off :: Two are on call, so one may leave. Correct from her point of view.",
            "2>1 set Ben off :: The same reasoning, and a *different* row.",
            "0>1 COMMIT ok :: No other transaction has changed her row.",
            "2>1 COMMIT ok :: Nor his.",
            "@1 on call: 0 :: !!Each one was right, and together they broke the rule. This is write skew.",
        ]],
        lock: ["Lock the rows you decided on", [
            "0>1 SELECT .. FOR UPDATE -> 2 :: Ana reads both rows and locks them.",
            "2>1 SELECT .. FOR UPDATE :: Ben wants to read the same rows and has to wait.",
            "0>1 set Ana off, COMMIT :: Ana finishes and releases the locks.",
            "1>2 now you: 1 on call :: Ben gets the *current* rows.",
            "@2 only 1 left: stay :: His check now fails, as it should.",
            "@1 on call: 1 :: !!Lock what your decision depends on, or use the serializable level and retry.",
        ]],
    }, { gap: 230 });

    grid("hld-gossip", "News travels by gossip: 'node H is dead'", [
        "round,A,B,C,D,E,F,G,knows;0,,,,,,,,0 :: Eight nodes send heartbeats. Node `H` stops answering, and nobody else knows that yet.",
        "round,A,B,C,D,E,F,G,knows;0,misses H?,,,,,,,0 :: Node `A` misses several heartbeats from `H`. `H` is only **suspected**: the fault could be on A's own side.",
        "round,A,B,C,D,E,F,G,knows;0,asks*,try H*,try H*,,,,,0 :: Second opinion: `A` asks `B` and `C` to reach `H`. They fail too.",
        "round,A,B,C,D,E,F,G,knows;0,yes*,,,,,,,1 :: So `A` records that `H` is dead. Only one node knows it.",
        "round,A,B,C,D,E,F,G,knows;0,yes,,,,,,,1;1,yes,,,yes*,,,,2 :: Round 1: `A` tells one random node, `D`.",
        "round,A,B,C,D,E,F,G,knows;0,yes,,,,,,,1;1,yes,,,yes,,,,2;2,yes,yes*,,yes,,yes*,,4 :: Round 2: `A` tells `B` and `D` tells `F`. The number who know has doubled.",
        "round,A,B,C,D,E,F,G,knows;0,yes,,,,,,,1;1,yes,,,yes,,,,2;2,yes,yes,,yes,,yes,,4;3,yes,yes,yes*,yes,yes*,yes,,6 :: Round 3: four nodes send, but only two are new. Telling a node that already knows is normal.",
        "round,A,B,C,D,E,F,G,knows;0,yes,,,,,,,1;1,yes,,,yes,,,,2;2,yes,yes,,yes,,yes,,4;3,yes,yes,yes,yes,yes,yes,,6;4,yes+,yes+,yes+,yes+,yes+,yes+,yes+,7 :: Round 4: `G` hears it. All `7` live nodes know.",
        "1000 nodes,messages per second,time to spread; everyone to everyone,1 million!,at once; gossip,1000+,about 10 rounds+ :: With `1,000` nodes, each node still sends one message per round. News reaches all of them in roughly ten rounds.",
        "question,tool; who is in the cluster,gossip+; who is the leader,majority vote+ :: !!Gossip spreads facts cheaply. Decisions that must not conflict still need a majority vote.",
    ], "just told|knows");

    rows("hld-rollouts", "Version 2 goes live", {
        rolling: ["Rolling", [
            "Servers: v1+ v1+ v1+ v1+ | Users_on_v2: 0% :: Four servers run version 1. Version 2 is ready.",
            "Servers: v1~ v1+ v1+ v1+ | Users_on_v2: 0% :: Take one server out of the balancer and stop it. Three carry the load.",
            "Servers: v2? v1+ v1+ v1+ | Users_on_v2: 0% :: Start version 2 on it and wait until its health check passes.",
            "Servers: v2+ v1+ v1+ v1+ | Users_on_v2: 25% :: It joins the balancer. Both versions now serve users at the same time.",
            "Servers: v2+ v2* v1+ v1+ | Users_on_v2: 50% :: Repeat for the second server. Data written by v2 must be readable by v1.",
            "Servers: v2+ v2+ v2* v1+ | Users_on_v2: 75% :: The third one.",
            "Servers: v2+ v2+ v2+ v2+ | Users_on_v2: 100% :: The last one. The rollout took four rounds.",
            "Servers: v1* v2? v2? v2? | Users_on_v2: 75%? :: A bug is found now? Going back means the same rounds again, one server at a time.",
            "Servers: v2+ v2+ v2+ v2+ | Extra_servers: none+ | Rollback: slow? :: !!No extra hardware, but old and new run together and going back takes as long as going forward.",
        ]],
        bluegreen: ["Blue-green", [
            "Blue: v1+ v1+ v1+ v1+ | Green: empty~ | Traffic: blue :: The blue environment serves everybody.",
            "Blue: v1+ v1+ v1+ v1+ | Green: v2? v2? v2? v2? | Traffic: blue :: Build a complete second environment with version 2. For a while you pay for both.",
            "Blue: v1+ v1+ v1+ v1+ | Green: v2* v2* v2* v2* | Traffic: blue | Tests: run_on_green* :: Test green while no user is on it.",
            "Blue: v1+ v1+ v1+ v1+ | Green: v2+ v2+ v2+ v2+ | Traffic: blue | Database: shared_by_both? :: Both use the same database, so its schema must work for version 1 and version 2.",
            "Blue: v1? v1? v1? v1? | Green: v2+ v2+ v2+ v2+ | Traffic: green* :: Switch all traffic at once. Blue stays running and waits.",
            "Blue: v1? v1? v1? v1? | Green: v2! v2! v2! v2! | Traffic: green | Errors: all_users! :: A problem that tests missed now hits every user.",
            "Blue: v1+ v1+ v1+ v1+ | Green: v2! v2! v2! v2! | Traffic: blue* :: One switch back to blue, within seconds. Nothing has to be redeployed.",
            "Blue: v1+ v1+ v1+ v1+ | Green: empty~ | Traffic: blue+ :: Remove green, fix the bug, and try again later.",
            "Cost: double_hardware? | Rollback: one_switch+ | First_impact: everybody! :: !!The fastest way back, at the price of double hardware. A hidden problem hits everybody at first.",
        ]],
        canary: ["Canary", [
            "v1: 100%+ | v2: 0% | Errors: v1=0.1% :: Version 1 serves everybody and fails `0.1%` of requests.",
            "v1: 99%+ | v2: 1%* | Errors: v1=0.1% v2=? :: Send one percent of real users to version 2.",
            "v1: 99%+ | v2: 1%+ | Errors: v1=0.1% v2=0.1%+ :: Compare both versions at the same moment. No difference in errors or latency.",
            "v1: 90%+ | v2: 10%* | Errors: v1=0.1% v2=? :: Widen to ten percent.",
            "v1: 90%+ | v2: 10%? | Errors: v1=0.1% v2=2.4%! :: A problem appears that was too rare to see at one percent.",
            "v1: 90%+ | v2: 10%! | Errors: v1=0.1% v2=2.4%! | Check: stop* :: The automatic check sees `2.4%` against `0.1%` and stops the rollout. No person is needed.",
            "v1: 100%+ | v2: 0%! | Errors: v1=0.1%+ :: All traffic goes back to version 1.",
            "v1: 100%+ | v2: fixed_build? | Next: 1% 10% 50% 100% :: The fixed version starts again at one percent and climbs in the same steps.",
            "Hit_by_bug: at_most_10%+ | Time: a_few_minutes+ | Rollback: automatic+ :: !!A canary lets few users find the problem. It is the safest way to ship code that serves users.",
        ]],
        shadow: ["Shadow", [
            "Request: GET_/price* | v1: ready+ | v2: rewrite? :: Version 2 is a rewrite of the price service. Does it give the same answers?",
            "Request: GET_/price* | v1: handles_it* | v2: gets_a_copy* :: Each real request goes to version 1, and a copy goes to version 2.",
            "Request: GET_/price | v1: 19.99+ | v2: 19.99+ | User_sees: 19.99_from_v1+ :: The user only ever gets the answer of version 1. The two answers are compared.",
            "Request: GET_/price | v1: 19.99+ | v2: 18.99! | User_sees: 19.99_from_v1+ :: For one request the answers differ. The user notices nothing.",
            "Compared: 4000_requests | Differences: 1! | Cause: rounding_bug_in_v2! :: The difference is logged with its input, so you can find the bug with real data.",
            "Request: GET_/price | v2: fixed+ | Compared: again* | Differences: 0+ :: Fix it and keep comparing until the answers agree.",
            "v2_side_effects: no_charges+ no_emails+ no_writes_to_live_data+ :: The copy must not act on the world. Otherwise a customer is charged twice.",
            "v2: proven_on_real_input+ | Next: canary* :: A shadow sends no user to version 2. To release it, continue with a canary.",
            "Good_for: rewrites+ | User_risk: none+ | Cost: double_processing? :: !!Test on real traffic without showing the answers. Make sure that the copy cannot charge or send anything.",
        ]],
    });

    bars("q-black-hole", "1,000 requests, one server that fails instantly", {
        trust: ["Active health check only", [
            "A=0 B=0 C=0 :: Three servers. B lost its configuration: `/health` still says 200, and every real request fails in under `1 ms`. The balancer uses least connections.",
            "A=1* B=0 C=0 :: Request 1: nobody has open connections, so A, the first, takes it. A real answer takes `50 ms`, so A now has `1` open connection.",
            "A=1 B=1! C=0 :: Request 2: B and C have `0` open. B is picked, fails at once and closes the connection. So B has `0` open again.",
            "A=1 B=49! C=0 :: Requests 3 to 50: B always looks free, because failing is fast. It wins every time.",
            "A=2* B=49 C=0 :: After `50 ms` the request on A finishes. For one moment A is free too and gets request 51. A serves one request per `50 ms`.",
            "A=5 B=245! C=0 :: A quarter of a second in: A has served `5`, B has failed `245`.",
            "A=20 B=980! C=0* :: After one second: `980` of `1,000` failed. And C, a healthy server, never received a single request.",
            "A=20+ B=980! C=0+ :: !!`98%` errors with two of three servers healthy. A server that fails fast attracts traffic, so watch real answers, not only the health page.",
        ]],
        eject: ["With outlier detection", [
            "A=0 B=0 C=0 :: The same three servers and the same broken B. The balancer now also counts errors on real requests: five in a row and a server is taken out.",
            "A=1* B=0 C=0 :: Request 1 goes to A and stays open for `50 ms`.",
            "A=1 B=1? C=0 :: Request 2 goes to B and fails. Error count for B: `1`. One error proves nothing, so B stays in.",
            "A=1 B=5? C=0 :: Requests 3 to 6 fail on B as well. That makes `5` errors in a row.",
            "A=1 B=5! C=0 :: B is taken out of the rotation for some time, although its `/health` still says 200.",
            "A=1 B=5 C=1* :: Request 7: only A and C are left to choose from. C is empty and gets its first request.",
            "A=250+ B=5 C=249+ :: From here the two healthy servers share the traffic evenly.",
            "A=498+ B=5! C=497+ :: After one second: `5` errors in `1,000` requests, `0.5%` instead of `98%`.",
            "A=498+ B=5? C=497+ :: !!Count real answers as well as health checks. B is tested again later, and never remove more than a part of the fleet this way.",
        ]],
    }, "in focus|healthy|failing|suspected");

    bars("q-autoscale", "Capacity and load, minute by minute (rps)", {
        react: ["React to the spike", [
            "Load=500 Capacity=1000+ :: Minute 0: 10 servers x `100 rps` give a capacity of `1,000 rps`. The load is `500 rps`. All is calm.",
            "Load=1500! Capacity=1000 Rejected=500! :: Minute 2: traffic triples to `1,500 rps`. Capacity is still `1,000`, so `500` requests are rejected every second.",
            "Load=1500! Capacity=1000 Rejected=500! Ordered=1500* :: The autoscaler reacts at once. At a 60% target it wants `1,500 / 60 = 25` servers, so it orders `15` more. Ordered is not serving.",
            "Load=1500! Capacity=1000 Rejected=500! Booting=1500? :: Minute 3: the machines are starting. Rejected so far: `500 x 60 = 30,000`.",
            "Load=1500! Capacity=1000 Rejected=500! Loading_the_app=1500? :: Minute 4: the application loads on the new machines. Rejected so far: `60,000`.",
            "Load=1500! Capacity=1000 Rejected=500! Warming_up=1500? :: Minute 5: caches warm up and health checks must pass. Rejected so far: `90,000`.",
            "Load=1500 Capacity=2500+ Rejected=0+ :: Minute 6: the 15 servers join the balancer. Capacity `2,500`, load `1,500`: 60% used. In total `4 x 30,000 = 120,000` requests were lost.",
            "Load=1500 Capacity=2500+ :: !!The autoscaler decided within seconds, and four minutes of start-up still passed. Autoscaling follows slow curves. The first minutes of a spike belong to the servers you already have.",
        ]],
        ahead: ["Scale before the event", [
            "Load=500 Capacity=1000+ :: The sale starts at 12:00, and the date is in the calendar. An hour before: `1,000 rps` of capacity, `500 rps` of load.",
            "Load=500 Capacity=1000 Expected_load=1500* :: Estimate the spike first: three times the normal load, `1,500 rps`.",
            "Load=500 Capacity=1000 Expected_load=1500 Needed=2500* :: Capacity needed at a 60% target: `1,500 / 0.6 = 2,500 rps`, which is `25` servers.",
            "Load=500 Capacity=1000 Starting=1500? Expected_load=1500 :: 30 minutes before the sale: raise the minimum to `25`. Fifteen servers start. They need 4 minutes and have 30.",
            "Load=500 Capacity=2500* Expected_load=1500 :: 26 minutes before the sale all 25 are warm and in the balancer. For a while only `20%` is used. That is the cost.",
            "Load=1500* Capacity=2500+ Rejected=0+ :: 12:00: the spike arrives and finds enough capacity: `1,500 / 2,500 = 60%`. Rejected: `0`, against `120,000` when reacting.",
            "Load=500 Capacity=900* :: Three hours later the minimum goes back to the usual `9` servers for `500 rps`. Extra cost: `16` servers x `3` hours = `48` server-hours.",
            "Load=500 Capacity=900+ :: !!A spike with a date gets its capacity before it starts. For spikes that nobody can know, keep headroom, start faster and put work on queues.",
        ]],
    }, "just changed|enough|too much|still starting");

    seq("q-visibility-timeout", "A job of 10 minutes and a timeout of 5", "Queue|Worker 1|Worker 2", {
        fixed: ["Fixed timeout", [
            "0>1 job 7 (hidden for 5 min) :: Worker 1 starts at minute 0.",
            "@1 working ... :: It is healthy and busy.",
            "@0 5 min: no answer :: The queue only sees silence and assumes a crash.",
            "0>2 job 7 again :: Worker 2 starts the same job.",
            "@1 done at minute 10 :: Two workers did the same work.",
            "1>0 confirm :: !!The timeout must fit the longest job, or the worker must say that it is still alive.",
        ]],
        beat: ["With heartbeat", [
            "0>1 job 7 (hidden for 2 min) :: A short timeout.",
            "1>0 still busy: +2 min :: Every minute the worker extends it.",
            "1>0 still busy: +2 min :: As long as it works, nobody else gets the job.",
            "@1 crashes at minute 4 :: Now the messages stop.",
            "@0 5 min: hidden time over :: The extension runs out.",
            "0>2 job 7 again :: !!A living worker keeps its job for hours, a dead one loses it after two minutes.",
        ]],
    }, { gap: 230 });

    flow("hld-kv-write", "A write while node C is down", "k:Client@0,1 co:Coordinator@1.3,1 a:Node_A@2.8,0 b:Node_B@2.8,0.9 c:Node_C@2.8,1.8 d:Node_D@2.8,2.7", "k>co co>a co>b co>c co>d d>c:hand_over", [
        "k* k>co* co* d>c~ co=put_cart:7 :: Any node can be the coordinator. It hashes the key and finds the owners A, B and C.",
        "co>a* co>b* co>c* a* b* c! d d>c~ c=down :: It writes to all three at once. C does not answer.",
        "a+ b+ c! co+ co=2_of_3_answered d>c~ k+ k=saved :: `W = 2` is reached. The client gets its answer without waiting for C.",
        "co>d* d* a+ b+ c! d>c~ d=note:_for_C :: The third copy goes to the next node, D, with a note for whom it is.",
        "c* a+ b+ d? c=back_again d>c~ :: Ten minutes later C returns. Gossip tells everybody.",
        "d>c* c+ a+ b+ d+ :: D hands the data over and deletes its note.",
        "a+ b+ c+ d co+ k+ d>c~ :: !!No write was refused and no copy is missing. For longer outages, replicas compare hash trees.",
    ], { px: 150, py: 66 });

    rows("q-merkle", "Two replicas, eight keys, one difference", [
        "Replica_A: root:9f3* | Replica_B: root:c21* :: Compare the top hash first. It differs, so something below differs.",
        "Replica_A: left:77a+ right:e05! | Replica_B: left:77a+ right:18b! :: Compare its two children. The left half is equal: four keys are done with one comparison.",
        "Replica_A: k5-k6:b40! k7-k8:3dd+ | Replica_B: k5-k6:f92! k7-k8:3dd+ :: Go down on the right side only.",
        "Replica_A: k5:cc1+ k6:0ae! | Replica_B: k5:cc1+ k6:71f! :: And once more. Key 6 is the one.",
        "Send: k6* | Compared: 7_hashes+ :: Copy the newer version of this single key.",
        "Send: k6+ | 8_keys: 7_hashes | 1M_keys: 41_hashes+ :: !!The effort depends on the number of differences and not on the amount of data.",
    ], "compared now|equal|different");

    grid("hld-log-replication", "When is a message safe?", [
        "broker,0,1,2,3,4,confirmed up to;b1 leader,m0,m1,m2,,,2;b2,m0,m1,m2,,,;b3,m0,m1,m2,,, :: All three copies are equal. Everything up to offset 2 is confirmed.",
        "broker,0,1,2,3,4,confirmed up to;b1 leader,m0,m1,m2,m3*,,2;b2,m0,m1,m2,,,;b3,m0,m1,m2,,, :: The leader appends `m3`. It is not confirmed yet, and consumers cannot see it.",
        "broker,0,1,2,3,4,confirmed up to;b1 leader,m0,m1,m2,m3,,2;b2,m0,m1,m2,m3*,,;b3,m0,m1,m2,,, :: b2 has copied it. One in-sync copy is still missing.",
        "broker,0,1,2,3,4,confirmed up to;b1 leader,m0,m1,m2,m3,,3+;b2,m0,m1,m2,m3,,;b3,m0,m1,m2,m3*,, :: b3 as well. Now `m3` is confirmed, and the producer gets its answer.",
        "broker,0,1,2,3,4,confirmed up to;b1 DEAD,m0?,m1?,m2?,m3?,m4?,;b2 leader,m0,m1,m2,m3+,,3;b3,m0,m1,m2,m3+,, :: The leader dies after appending `m4`. b2 takes over.",
        "broker,0,1,2,3,4,confirmed up to;b1 DEAD,m0?,m1?,m2?,m3?,m4?,;b2 leader,m0,m1,m2,m3+,,3;b3,m0,m1,m2,m3+,, :: !!`m4` is gone, but nobody was told that it was safe. The producer gets no answer and sends it again.",
    ], "just copied|safe||lost");

    rows("q-rebalance", "A fourth consumer joins", {
        modulo: ["Deal again (partition % 4)", [
            "c1: 0 3 6 9 | c2: 1 4 7 10 | c3: 2 5 8 11 :: Twelve partitions, three consumers, each owner found by `partition % 3`.",
            "c1: 0 3 6 9 | c2: 1 4 7 10 | c3: 2 5 8 11 | c4: joins* :: `c4` joins. The simple idea is to deal everything again with `partition % 4`.",
            "c1: 0+ 3! 6! 9! | c2: 1 4 7 10 | c3: 2 5 8 11 | c4: :: Check `c1`: only partition 0 keeps its owner. 3, 6 and 9 must leave.",
            "c1: 0+ 3! 6! 9! | c2: 1+ 4! 7! 10! | c3: 2 5 8 11 | c4: :: `c2` keeps partition 1 and loses 4, 7 and 10.",
            "c1: 0+ 3! 6! 9! | c2: 1+ 4! 7! 10! | c3: 2+ 5! 8! 11! | c4: :: `c3` keeps only 2. In total nine partitions change their owner.",
            "c1: 0+ 4* 8* | c2: 1+ 5* 9* | c3: 2+ 6* 10* | c4: 3* 7* 11* :: The new owners take over. Each must load the cache and the position of every partition it did not have before.",
            "Stopped: 3! 4! 5! 6! 7! 8! 9! 10! 11! | Messages: piling_up! :: Until that is done nobody reads these nine, and messages pile up everywhere at the same moment.",
            "Moved: 9! | Needed: 3? :: A fair share for `c4` is `12 / 4 = 3`. Only three moves were needed.",
            "c1: 0 4 8 | c2: 1 5 9 | c3: 2 6 10 | c4: 3 7 11 :: !!Nine partitions stopped for a while, although only three had to move.",
        ]],
        sticky: ["Sticky", [
            "c1: 0 3 6 9 | c2: 1 4 7 10 | c3: 2 5 8 11 :: Twelve partitions, three consumers, four each.",
            "c1: 0 3 6 9 | c2: 1 4 7 10 | c3: 2 5 8 11 | c4: joins* :: `c4` joins. A fair share is now `12 / 4 = 3`, so each old consumer has one too many.",
            "c1: 0+ 3+ 6+ | c2: 1 4 7 10 | c3: 2 5 8 11 | c4: 9* :: `c1` gives up one partition, number 9. It keeps reading the other three.",
            "c1: 0+ 3+ 6+ | c2: 1+ 4+ 7+ | c3: 2 5 8 11 | c4: 9 10* :: `c2` gives up number 10.",
            "c1: 0+ 3+ 6+ | c2: 1+ 4+ 7+ | c3: 2+ 5+ 8+ | c4: 9 10 11* :: `c3` gives up number 11. Now everybody has three.",
            "Working: 0+ 1+ 2+ 3+ 4+ 5+ 6+ 7+ 8+ | Paused: 9? 10? 11? :: Nine partitions never stopped. Only the three that moved are paused.",
            "c1: 0+ 3+ 6+ | c2: 1+ 4+ 7+ | c3: 2+ 5+ 8+ | c4: 9+ 10+ 11+ :: `c4` loads their positions and catches up. All twelve are being read again.",
            "Coordinator: remembers_old_owners* | Moved: 3+ | Kept: 9+ :: The price: somebody must remember the old assignment. In Kafka the group coordinator does.",
            "c1: 0+ 3+ 6+ | c2: 1+ 4+ 7+ | c3: 2+ 5+ 8+ | c4: 9+ 10+ 11+ :: !!The smallest possible disturbance: three moves for a fair share.",
        ]],
    }, "moving now|keeps working|stopped|paused");

    flow("hld-metrics-pipeline", "From a slow server to a ringing phone", "s:Servers@0,1 c:Collector@1.3,1 t:Time-series_store@2.7,1 d:Dashboard@4.2,0 r:Rule_engine@4.2,1 m:Alert_manager@4.2,2.1 p:Phone@2.7,2.1", "c>s:scrape c>t t>d t>r r>m m>p", [
        "c>s* s* c* s=500_metrics_each :: Every 10 seconds the collector asks each server for its numbers.",
        "c>t* t* s c t=16_->_1.5_bytes :: It appends them. Neighbouring values are similar, so they compress about ten times.",
        "t>d* d* t d=last_hour :: Dashboards read almost only recent data, which is still in memory.",
        "t>r* r* t r=errors_>_5%? :: The rule engine asks its questions every 30 seconds.",
        "s! c! c=server_7_silent :: Server 7 no longer answers. With pull, silence itself is a signal.",
        "r* r>m* m* r=true_for_3_min s! m=groups_40_alerts :: The rule has been true for three minutes. The alert manager joins 40 related alerts into one.",
        "m>p* p* m+ s! p=1_message :: One message, one person.",
        "s c+ t+ d+ r+ m+ p+ :: !!Keep this system apart from everything that it watches. It is needed most when the rest is down.",
    ], { px: 150, py: 72 });

    grid("q-delta-of-delta", "Timestamps shrink to single bits", [
        "scrape,1,2,3,4,5,6;time 17000000..,00,10,20,31,40,50 :: Six timestamps with 64 bits each: `6 x 64 = 384` bits.",
        "scrape,1,2,3,4,5,6;time 17000000..,00+,10*,20,31,40,50;difference,,10*,,,, :: The numbers are large but close together. Keep the first one and store the distance to the one before: `10`.",
        "scrape,1,2,3,4,5,6;time 17000000..,00,10,20,31,40,50;difference,,10,10*,11*,9*,10* :: All distances are about 10. The fourth scrape was one second late, so the next gap is shorter.",
        "scrape,1,2,3,4,5,6;time 17000000..,00,10,20,31,40,50;difference,,10,10,11,9,10;its change,,,0*,,,;bits,64,14,1+,,, :: Now store how much the *distance* changed. `10 - 10 = 0`, and a zero costs a single bit.",
        "scrape,1,2,3,4,5,6;time 17000000..,00,10,20,31?,40,50;difference,,10,10,11,9,10;its change,,,0,1*,,;bits,64,14,1,9?,, :: The late scrape: `11 - 10 = 1`. A small non-zero change costs 9 bits.",
        "scrape,1,2,3,4,5,6;time 17000000..,00,10,20,31,40,50;difference,,10,10,11,9,10;its change,,,0,1,-2*,1*;bits,64,14,1,9,9?,9? :: Then `9 - 11 = -2` and `10 - 9 = 1`. One late scrape disturbs a few entries, then it settles.",
        "stored,first time,first difference,change 1,change 2,change 3,change 4;bits,64,14,1+,9,9,9 :: Stored in total: `106` bits instead of `384`.",
        "read back,start,+10,+10,+11;time 17000000..,00,10+,20+,31+ :: Reading rebuilds each time from the one before. So a block is read from its start, and blocks are kept short, about 2 hours.",
        "scrapes,raw bits,compressed;100,6400,about 200+ :: With 100 regular scrapes almost every entry is a single bit.",
        "idea,result;store the change of the change,mostly zeros+;values: store what differs,also small+ :: !!Regular data hides in its differences. The more regular the scrapes, the fewer bits they need.",
    ], "calculated|tiny|rejected|costs more");

    rows("hld-leaderboard", "Your rank without counting everybody", {
        sorted: ["Sorted set", [
            "Signs: #1=950 #401=610 #801=390 | Players: 950 … 720 … 610 505 … 390 … 220 :: The set is always kept sorted. Upper levels work like signs: they say which place an entry has.",
            "Signs: #1=950 #401=610 #801=390 | Players: 950 … 720 … 610 505* … 390 … 220 :: The question: which place has the player with `505` points?",
            "Signs: #1=950* #401=610 #801=390 | Looking_for: 505_points* :: Start at the top level, at place 1.",
            "Signs: #1=950+ #401=610* #801=390 | Counted_ahead: 400+ :: The next sign shows `610`, still more than `505`. Jump there: 400 better players counted in one step.",
            "Signs: #1=950+ #401=610+ #801=390! | Counted_ahead: 400 :: The next sign shows `390`, less than `505`. Jumping there would go too far.",
            "Signs: #1=950 #401=610* #801=390~ | Players: 610* … 505 … 390 :: So go one level down from place 401 and walk.",
            "Players: 610 505+ … 390 | Rank: 402+ :: The next entry is `505`. It is one after place 401, so the rank is `402`.",
            "Players: 720* … 610* 505+ … 390* | Rank: 402+ :: The neighbours are right next to it in the sorted order, so four above and four below are read directly.",
            "Players: 25_million | Steps: ~25+ | Update: ~25+ :: With 25 million players a rank takes about 25 steps, and so does adding points with `ZINCRBY`.",
            "Rank: 402+ | Steps: few+ :: !!Jumping over blocks of known size turns millions of steps into a few dozen.",
        ]],
        count: ["COUNT(*)", [
            "Counted: 0 | Players: 950 … 720 … 610 505 … 390 … 220 :: A database table has an index on the points. The player with `505` asks for their rank.",
            "Counted: 1 | Players: 950* … 720 … 610 505 … 390 … 220 :: `COUNT(*) WHERE points > 505` starts at the top and counts every better entry.",
            "Counted: 200? | Players: 950 … 720* … 610 505 … 390 … 220 :: One entry after the other. No sign says how many came before.",
            "Counted: 401? | Players: 950 … 720 … 610* 505 … 390 … 220 :: After 401 entries it reaches the player: rank `402`, the right answer, found the long way.",
            "Counted: 5,000,000! | Average_player_of: 10_million :: For an average player among ten million, five million index entries are counted.",
            "Rank_queries: 1,500_per_second! | Work: billions_of_entries_per_second! :: At the peak `1,500` players ask each second. That is `1,500 x 5,000,000 = 7.5 billion` entries per second.",
            "Top_10: quick+ | Your_rank: slow! :: The same index gives the top 10 at once, because that reads only ten entries. Only the rank is expensive.",
            "Result: correct+ too_slow! :: !!Correct and slow. An index finds where you are, but does not know how many are ahead.",
        ]],
    }, "looking here|found|too far / too slow");

    rows("q-tie-break", "Equal points: the earlier player wins", [
        "Ana: 1500_points | Bob: 1500_points :: Both have 1,500 points. A sorted set orders by one number, so for equal numbers the *name* decides.",
        "Ana: 1500_points at_second_900* | Bob: 1500_points at_second_300* :: The game rule says that whoever got there first is ahead. Bob did, at second 300.",
        "Ana: 15000000900! | Bob: 15000000300 :: First try: add the time as low digits. Now the later player has the larger number. Wrong way round.",
        "Season: 2592000_seconds | Ana: 2591100_left* | Bob: 2591700_left* :: Turn the time around: how much of the season was *left*? Earlier means more.",
        "Ana: 1500_x_10000000 + 2591100 = 15002591100* | Bob: 1500 2591700_left :: Put both into one number: points times ten million, plus the seconds left.",
        "Ana: 15002591100 | Bob: 15002591700* :: Bob's number is built the same way. The first digits are equal, the last seven decide.",
        "1st: Bob+ 15002591700 | 2nd: Ana+ 15002591100 :: The sorted set now puts Bob first, as the rule demands.",
        "1st: Bob 15002591700 | 2nd: Ana 15002591100 | 3rd: Eve* 14992591990 :: Eve has 1,499 points and was very early. Her high digits are smaller, so she stays below both.",
        "Shown_points: 1500+ | Safe_limit: about_900_million_points? | Writes: one_atomic_script? :: Divide by ten million to show the points. Stay below `2^53`. `ZINCRBY` alone is no longer enough.",
        "1st: Bob+ | 2nd: Ana+ | 3rd: Eve+ :: !!Points always decide first because they are the high digits. The time only breaks ties.",
    ], "in focus|settled|wrong order|limit to watch");

    flow("hld-judge", "One submission, one sealed box", "u:User@0,1 a:API@1.2,1 q:Queue@2.4,1 w:Worker@3.6,1 b:Sandbox@4.9,0.1 t:Tests@4.9,1.9 r:Verdict@2.4,2.3", "u>a a>q q>w w>b t>w w>r r>u", [
        "u* u>a* a* a=202_+_id :: The API stores the code and answers at once. It never runs it.",
        "a>q* q* a+ q=contest_first :: The submission waits in a queue. Contests have their own.",
        "q>w* w* t>w* t w=no_secrets :: A worker takes it and has the tests ready locally.",
        "w>b* b* w b=fresh,_no_network :: The program runs in a new sandbox with limits on CPU, memory and processes.",
        "b! w* b=endless_loop :: It never ends. The worker kills it from outside after two seconds.",
        "b~ w+ w>b~ b=destroyed :: The sandbox is thrown away and never used again.",
        "w>r* r* r>u* u+ w+ r=time_limit_exceeded b~ w>b~ :: The user gets the verdict.",
        "u+ a+ q+ w+ r+ b~ w>b~ :: !!If somebody breaks out one day, they find a machine without secrets, network or other users' data.",
    ], { px: 140, py: 72 });

    flow("hld-matching", "One numbered list of orders, two equal engines", "c:Clients@0,1 k:Risk_check@1.2,1 s:Sequencer@2.4,1 l:Input_log@3.6,1 e:Engine@4.9,0.2 y:Standby@4.9,1.8 o:Events@6,0.2", "c>k k>s s>l l>e l>y e>o y>o", [
        "c* c>k* k* k=reserve_money y>o~ :: An order arrives. The money for it is put aside first.",
        "k>s* s* s=number_1042 y>o~ :: The sequencer gives it the next number. From now on its place is fixed.",
        "s>l* l* l=stored_and_copied y>o~ :: It is written to a replicated log. Now it cannot be lost.",
        "l>e* e* l>y* y* y>o~ y=same_input :: Both engines read the same list and make the same steps.",
        "e>o* o* y? y>o~ o=trade_at_101 y=output_ignored :: Only the first engine publishes its events.",
        "e! y* y>o~ l e=crash :: The engine dies. Its memory is gone, but the log is not.",
        "y+ y>o* o+ e! l y=takes_over :: The standby has the same order book already and starts to publish.",
        "c+ k+ s+ l+ y+ o+ e~ l>e~ e>o~ :: !!Same input, same order, same code: same result. That is the entire recovery plan.",
    ], { px: 128, py: 76 });

    grid("q-order-book", "A buyer wants 100 shares and pays up to 102", [
        "seller,price,shares;s1 (first),101,50;s2 (second),101,30;s3,102,100 :: Three sell orders wait in the book. The cheapest price is on top. At the same price the earlier order is on top.",
        "seller,price,shares;s1 (first),101,50;s2 (second),101,30;s3,102,100;buyer*,up to 102*,100* :: A buyer arrives: 100 shares, at most 102 each.",
        "seller,price,shares;s1 (first),101*,50;s2 (second),101*,30;s3,102,100;buyer,up to 102,100 :: The engine looks at the best price first: 101, where 80 shares wait.",
        "seller,price,shares;s1 (first)*,101,50 -> 0*;s2 (second),101,30;s3,102,100;buyer,up to 102,100 -> 50* :: Within a price the oldest order goes first: `s1` sells all 50.",
        "seller,price,shares;s2 (second)*,101,30 -> 0*;s3,102,100;buyer,up to 102,50 -> 20* :: `s1` is filled and leaves the book. Next in the queue, `s2` sells 30.",
        "seller,price,shares;s3,102?,100;buyer,up to 102,20 :: Level 101 is now empty and removed. The next price is 102, still within the limit.",
        "seller,price,shares;s3*,102,100 -> 80*;buyer,up to 102,20 -> 0* :: `s3` sells only the 20 that are still wanted. The other 80 stay, with their place in the queue.",
        "trade,shares,price;with s1,50,101;with s2,30,101;with s3,20,102;total,100+,101.20 avg+ :: Three trades. The average price is `(80 x 101 + 20 x 102) / 100 = 101.20`.",
        "seller,price,shares;s3,102,80;buyer 2,up to 101?,10 :: Another buyer offers at most 101. The cheapest seller asks 102, so nothing trades and the order has to wait.",
        "rule,order;1. price,cheapest seller first+;2. time,oldest at that price first+ :: !!Price first, then time: nobody can jump the queue.",
    ], "trading now|done|rejected|checked");
});
