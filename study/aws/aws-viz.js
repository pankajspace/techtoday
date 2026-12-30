/* ==========================================================================
   TechToday - AWS Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before aws-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const {
        VIZ, esc, clone, cellsHTML, barsHTML, gridHTML, dataGridHTML, svgHTML, nodeHTML, edgeHTML, boxHTML, capHTML,
        bandHTML, pathHTML, arrowHTML, seqHTML, codeHTML, panesHTML, timelineHTML, linkHTML, classHTML, headlineHTML,
        scene, chipHTML, chipsHTML, rowHTML, stackHTML, rectSVG, textSVG,
    } = api;

    /* ---- helpers of this course: short lists of steps become frames */

    /* Note text: `code` and **bold** become tags, & and < are escaped, <code>/<b> may be written directly */
    const say = (text) => String(text)
        .replace(/`([^`]+)`/g, (_, c) => `<code>${esc(c)}</code>`)
        .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
        .replace(/&(?!\w+;|#\d+;)/g, "&amp;")
        .replace(/<(?!\/?(?:b|code|i|em)>)/g, "&lt;");
    const ending = (text) => (/^<b>Conclusion\.<\/b>/.test(text) ? text : `<b>Conclusion.</b> ${text.replace(/^Conclusion[.:]\s*/, "")}`);
    /* One frame, for a hand-written build() */
    const frame = (stage, note) => ({ stage, note: say(note) });
    /* legend("act:serving", "out:failed") */
    const legend = (...items) => items.map((s) => { const [k, ...l] = s.split(":"); return [`lg-${k}`, l.join(":")]; });
    const finish = (list, draw) => list.map((step, i) => {
        const note = say(step.note);
        return { stage: draw(step, i), note: i === list.length - 1 ? ending(note) : note };
    });
    const words = (s) => (Array.isArray(s) ? s : String(s || "").split(/\s+/)).filter(Boolean);

    /* Small text on an opaque patch, so that a line behind it does not cross its letters */
    const blankHTML = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" style="fill:var(--code)"/>`;
    const tagHTML = (x, y, text) => blankHTML(x - text.length * 3.05 - 4, y - 10, text.length * 6.1 + 8, 14) + capHTML(x, y, text);

    /* Boxes and arrows on a grid. spec: { nodes: { id: [column, row, label, sub] }, edges: ["a>b:label", "a>c~:dashed"],
       groups: [[col1, row1, col2, row2, title]], trail: "done" | "idle", px, py }.
       step: { act, done, out, cmp, idle, ghost, hide: "ids", say: { "a>b": text }, sub: { id: text }, label: { id: text }, cap, keep, note } */
    const steps = (spec, list) => {
        const N = {}, NH = 40;
        const E = (spec.edges || []).map((t) => {
            const m = t.match(/^(\w+)>(\w+)(~?)(?::(.*))?$/);
            if (!m) throw new Error(`steps: bad edge "${t}", write "a>b:label"`);
            [m[1], m[2]].forEach((id) => { if (!spec.nodes[id]) throw new Error(`steps: edge "${t}" uses the unknown node "${id}"`); });
            return { a: m[1], b: m[2], id: `${m[1]}>${m[2]}`, label: m[4] || "", dash: Boolean(m[3]) };
        });
        E.forEach((e) => { if (E.some((x) => x.a === e.b && x.b === e.a)) e.off = 8; });
        const all = Object.entries(spec.nodes);
        const labelsOf = (id) => [spec.nodes[id][2], ...list.map((s) => s.label?.[id])].filter(Boolean);
        const width = (id) => Math.max(92, ...labelsOf(id).map((l) => String(l).length * 7.9 + 22));
        const said = (e) => Math.max(0, ...[e.label, ...list.map((s) => s.say?.[e.id])].filter(Boolean).map((l) => l.length));
        const G = (spec.groups || []).map(([c1, r1, c2, r2, title]) => ({ c1, r1, c2, r2, title }));
        const holds = (a, b) => a !== b && a.c1 <= b.c1 && a.r1 <= b.r1 && a.c2 >= b.c2 && a.r2 >= b.r2 && (G.indexOf(a) < G.indexOf(b) || a.c2 - a.c1 > b.c2 - b.c1 || a.r2 - a.r1 > b.r2 - b.r1);
        const depth = (g) => Math.max(-1, ...G.filter((x) => holds(g, x)).map(depth)) + 1;
        G.forEach((g) => { g.d = depth(g); g.side = 16 + g.d * 16; g.top = 28 + g.d * 24; g.bottom = 24 + g.d * 10; });
        const maxW = Math.max(...all.map(([id]) => width(id)));
        const between = (key1, key2, before, after) => Math.max(0, ...G.flatMap((a) => G.filter((b) => b[key1] > a[key2]).map((b) => a[after] + b[before] + 10)));
        const px = spec.px || Math.max(150, maxW + Math.max(56, ...E.map((e) => {
            const [c1, r1] = spec.nodes[e.a], [c2, r2] = spec.nodes[e.b], cols = Math.abs(c1 - c2);
            return cols < 0.5 || !said(e) ? 0 : (said(e) * 6.1 + (r1 === r2 ? 26 : 70)) / cols;
        }), between("c1", "c2", "side", "side")));
        const py = spec.py || Math.max(94, NH + 26 + between("r1", "r2", "top", "bottom"));
        all.forEach(([id, [c, r, label, sub = ""]]) => { const w = width(id); N[id] = { x: c * px - w / 2, y: r * py, w, h: NH, label, sub }; });
        const cell = Object.values(N);
        G.forEach((g) => {
            const inside = all.filter(([, [c, r]]) => c >= g.c1 && c <= g.c2 && r >= g.r1 && r <= g.r2).map(([id]) => N[id]);
            const x1 = Math.min(g.c1 * px - 46, ...inside.map((n) => n.x)), x2 = Math.max(g.c2 * px + 46, ...inside.map((n) => n.x + n.w));
            Object.assign(g, { x: x1 - g.side, w: x2 - x1 + 2 * g.side, y: g.r1 * py - g.top, h: (g.r2 - g.r1) * py + NH + g.top + g.bottom });
        });
        const boxes = [...cell.map((n) => {
            const id = Object.keys(N).find((k) => N[k] === n);
            const over = Math.max(0, (Math.max(...[n.sub, ...list.map((s) => s.sub?.[id])].filter(Boolean).map((t) => t.length), 0) * 6.1 - n.w) / 2);
            return { x: n.x - over, y: n.y, w: n.w + 2 * over, h: n.h + 20 };
        }), ...G];
        const capped = list.some((s) => s.cap);
        const dx = 12 - Math.min(...boxes.map((b) => b.x)), dy = (capped ? 40 : 12) - Math.min(...boxes.map((b) => b.y));
        [...cell, ...G].forEach((b) => { b.x = Math.round(b.x + dx); b.y = Math.round(b.y + dy); });
        const W = Math.ceil(Math.max(...boxes.map((b) => b.x + b.w + (G.includes(b) ? 0 : dx))) + 12), H = Math.ceil(Math.max(...boxes.map((b) => b.y + b.h + (G.includes(b) ? 0 : dy))) + 10);
        const back = G.slice().sort((a, b) => b.d - a.d).map((g) => bandHTML(g.x, g.y, g.w, g.h, g.title)).join("");

        /* The labels of slanted edges are drawn here, on a patch; scene() draws the others beside the line */
        const slanted = (e) => { const a = N[e.a], b = N[e.b]; return Math.abs(a.y - b.y) > 8 && Math.abs(a.x + a.w / 2 - b.x - b.w / 2) > 8; };
        const border = (a, b) => {
            const dx = b.x + b.w / 2 - a.x - a.w / 2, dy = b.y + b.h / 2 - a.y - a.h / 2, t = Math.min(a.w / 2 / Math.abs(dx || 1e-9), a.h / 2 / Math.abs(dy || 1e-9));
            return [a.x + a.w / 2 + dx * t, a.y + a.h / 2 + dy * t];
        };
        const tags = (now) => E.filter(slanted).map((e) => {
            const text = now.elabel[e.id] ?? e.label;
            if (!text || now.e[e.id] === "hide" || now.n[e.a] === "hide" || now.n[e.b] === "hide") return "";
            const [x1, y1] = border(N[e.a], N[e.b]), [x2, y2] = border(N[e.b], N[e.a]), t = e.off ? 0.32 : 0.47;
            return tagHTML(Math.round(x1 + (x2 - x1) * t), Math.round(y1 + (y2 - y1) * t + 3), text);
        }).join("");

        const st = { n: {}, e: {}, sub: {}, elabel: {}, label: {} };
        return finish(list, (step) => {
            if (!step.keep) for (const k of ["n", "e"]) for (const id in st[k]) if (st[k][id].endsWith("-act")) st[k][id] = `${k}-${spec.trail || "done"}`;
            for (const key of ["idle", "ghost", "hide", "cmp", "done", "out", "act"]) {
                for (const id of words(step[key])) {
                    if (N[id]) st.n[id] = key === "hide" ? "hide" : `n-${key}`;
                    else if (!E.some((e) => e.id === id)) throw new Error(`steps: unknown node or edge "${id}" in ${key}`);
                    else if (!["idle", "act", "done", "hide"].includes(key)) throw new Error(`steps: the edge "${id}" cannot be "${key}" (only act, done, idle, hide)`);
                    else st.e[id] = key === "hide" ? "hide" : `e-${key}`;
                }
            }
            for (const [from, to, ids] of [["say", "elabel", E.map((e) => e.id)], ["sub", "sub", Object.keys(N)], ["label", "label", Object.keys(N)]]) {
                for (const id in step[from] || {}) {
                    if (!ids.includes(id)) throw new Error(`steps: unknown id "${id}" in ${from}`);
                    st[to][id] = step[from][id];
                }
            }
            const quiet = Object.fromEntries(E.filter(slanted).map((e) => [e.id, ""]));
            return scene(W, H, N, E, { ...st, elabel: { ...st.elabel, ...quiet }, caps: step.cap ? [[W / 2, 18, step.cap]] : [] })
                .replace(/^<svg[^>]*>/, (open) => open + back).replace(/<\/svg>$/, tags(st) + "</svg>");
        });
    };

    /* Messages between lanes, one more per step. lanes: ["App", "SQS"].
       step: { from: "App", to: "SQS", text, fail, note } or { at: "SQS", text, note } for something that happens inside one lane */
    const sequence = (names, list) => {
        const at = (n) => { const i = names.indexOf(n); if (i < 0) throw new Error(`sequence: unknown lane "${n}"`); return i; };
        const gap = Math.max(186, ...list.filter((s) => s.from).map((s) => ((s.text.length + (s.fail ? 2 : 0)) * 6.1 + 30) / Math.max(1, Math.abs(at(s.from) - at(s.to)))));
        const lane = names.map((label, i) => ({ x: Math.round(98 + i * gap), label }));
        const W = Math.ceil(196 + (names.length - 1) * gap), H = 100 + list.length * 32;
        return finish(list, (_, i) => {
            const msgs = [], marks = [], on = new Set();
            list.slice(0, i + 1).forEach((s, k) => {
                const y = 94 + k * 32;
                if (s.from) msgs.push({ from: at(s.from), to: at(s.to), y, text: `${s.fail ? "✗ " : ""}${s.text}`, state: k === i ? "e-act" : s.fail ? "e-idle" : "e-done" });
                else if (s.at) marks.push({ x: lane[at(s.at)].x, y: y + 3, text: s.text, w: s.text.length * 6.1 + 12, now: k === i });
                if (k === i) [s.from, s.to, s.at].filter(Boolean).forEach((n) => on.add(at(n)));
            });
            const base = seqHTML(W, H, lane.map((l, j) => ({ ...l, state: on.has(j) ? "n-act" : "n-idle" })), msgs);
            /* A step inside a lane is a small box on the lifeline */
            return base.replace(/<\/svg>$/, marks.map((m) => blankHTML(m.x - m.w / 2, m.y - 13, m.w, 19) + rectSVG(m.x - m.w / 2, m.y - 13, m.w, 19, m.now ? "is-act" : "") + capHTML(m.x, m.y, m.text)).join("") + "</svg>");
        });
    };

    /* Labelled rows of chips. step: { rows: { Queue: ["m1", ["m2", "act"]], Worker: [] }, note } */
    const rowSteps = (list) => finish(list, (step) => stackHTML(...Object.entries(step.rows).map(([label, items]) =>
        rowHTML(label, items.length ? items.map((it) => (Array.isArray(it) ? { t: it[0], c: it[1] ? `is-${it[1]}` : "" } : { t: String(it) })) : [{ t: "empty", c: "is-ghost" }]))));

    /* Picture and code side by side in one stage. marks: { lineIndex: "act" }, pill: [text, "act"] */
    const withCode = (visual, lines, marks = {}, title = "Code", pill = null) =>
        `<div class="viz-split"><div class="viz-visual-col">${visual}</div><div class="viz-code-col"><div class="viz-code-panel"><div class="viz-code-head"><span>${esc(title)}</span>` +
        (pill ? `<span class="viz-code-pill is-${pill[1] || "act"}">${esc(pill[0])}</span>` : "") +
        `</div>${codeHTML(lines, Object.fromEntries(Object.entries(marks).map(([i, s]) => [i, `is-${s}`])))}</div></div></div>`;

    /* ==== 1. What AWS Is and How You Talk to It */
    VIZ["t01-api-call"] = {
        title: "One request: Tomas creates the queue scan-events",
        legend: legend("act:this step", "done:passed", "cmp:written down"),
        build: () => steps({
            nodes: {
                tool: [0, 0, "CLI or SDK", "laptop"], end: [1, 0, "SQS endpoint", "us-east-1"],
                auth: [2, 0, "Who is it?"], allow: [2, 1, "Permissions", "allowed?"],
                work: [1, 1, "SQS", "does the work"], trail: [0, 1, "CloudTrail", "audit log"],
            },
            edges: ["tool>end:HTTPS", "end>auth", "auth>allow", "allow>work", "work>trail", "work>tool~"],
            groups: [[1, 0, 2, 1, "Region us-east-1"]],
        }, [
            { cap: "Scene", note: "Tomas wants a queue. His tool turns the wish into the operation `CreateQueue` with a name." },
            { act: "tool", sub: { tool: "signs it" }, note: "The tool computes a signature from his secret key, the date, the Region and the service. The key itself is not sent." },
            { act: "tool>end end", note: "The signed request travels over HTTPS to the SQS endpoint in `us-east-1`." },
            { act: "end>auth auth", label: { auth: "Tomas" }, note: "AWS computes the signature again. It matches, so it knows who is asking. A mismatch would end here." },
            { act: "auth>allow allow", sub: { allow: "yes" }, note: "Then it checks permissions. No permission means `AccessDenied`, whichever tool sent the request." },
            { act: "allow>work work", sub: { work: "queue made" }, note: "Only now does SQS do the work and create `scan-events` in this Region." },
            { act: "work>tool tool", done: "work", sub: { tool: "got URL" }, say: { "work>tool": "200 + URL" }, note: "The answer comes back: status 200, a request id and the queue's URL." },
            { act: "work>trail", cmp: "trail", sub: { trail: "CreateQueue" }, note: "Creating a resource is a management event, so it appears in CloudTrail's Event history for this Region." },
            { done: "tool end auth allow work", cmp: "trail", cap: "Same path for every tool", note: "A click in the console or a line in a template goes through the same checks." },
        ]),
    };

    VIZ["t01-q-capacity"] = {
        title: "A year of portal servers at $0.0816 per server-hour",
        legend: legend("act:paid now", "done:needed", "out:idle but paid"),
        options: [
            { value: "fixed", label: "12 all year" },
            { value: "elastic", label: "3, plus 9 at peak" },
        ],
        build(opt = "fixed") {
            const periods = ["off-peak, part 1", "off-peak, part 2", "4 peak weeks"];
            const need = [3, 3, 12];
            const fixed = opt === "fixed";
            const view = (upTo, total, planned) => stackHTML(
                ...periods.map((period, i) => {
                    const paid = i > upTo ? 0 : fixed ? 12 : need[i];
                    const chips = [];
                    for (let n = 0; n < 12; n++) {
                        const later = planned === i && n < need[i];
                        chips.push(n < paid ? { t: n < need[i] ? "used" : "idle", c: n < need[i] ? "is-done" : "is-out" }
                            : later ? { t: "need", c: "is-cmp" } : { t: "·", c: "is-ghost" });
                    }
                    return rowHTML(period, chips);
                }),
                rowHTML("Total so far", [{ t: total, c: "is-act" }]),
            );
            const totals = fixed ? ["$3,960", "$7,920", "$8,578"] : ["$990", "$1,980", "$2,638"];
            const notes = fixed ? [
                "First 4,044 off-peak hours: 12 servers run, 3 are needed.",
                "The other 4,044 off-peak hours: the same again. 9 servers sit mostly idle.",
                "The 672 peak hours use all 12, so now nothing is idle.",
            ] : [
                "First 4,044 off-peak hours: only the 3 servers that are needed.",
                "The other 4,044 off-peak hours: the same base of 3.",
                "For the 672 peak hours 9 more are added. All 12 are now in use.",
            ];
            return [
                frame(view(-1, "$0"), fixed ? "Plan: choose 12 servers once and never change it." : "Plan: keep 3 servers and let 9 more appear only for the peak."),
                frame(view(0, totals[0]), notes[0]),
                frame(view(1, totals[1]), notes[1]),
                frame(view(1, totals[1], 2), "Now the peak arrives: 200,000 parcels a day, and the portal needs all 12."),
                frame(view(2, totals[2]), notes[2]),
                frame(stackHTML(view(2, totals[2]), rowHTML("Idle server-hours", [{ t: fixed ? "72,792" : "0", c: fixed ? "is-out" : "is-done" }])), fixed
                    ? "<b>Conclusion.</b> The year costs about $8,578. 9 servers waited through 8,088 off-peak hours."
                    : "<b>Conclusion.</b> The year costs about $2,638, about 69% less than 12 servers all year."),
            ];
        },
    };

    VIZ["t01-q-region"] = {
        title: "Where did the queue go?",
        legend: legend("act:this step", "done:found", "out:empty"),
        build: () => steps({
            nodes: {
                tomas: [0, 0.5, "Tomas"],
                east: [1.2, 0, "SQS", "us-east-1"], west: [1.2, 1, "SQS", "us-west-2"],
            },
            edges: ["tomas>east:create", "tomas>west:list"],
            groups: [[1.2, 0, 1.2, 0, "N. Virginia"], [1.2, 1, 1.2, 1, "Oregon"]],
            px: 230,
        }, [
            { cap: "One account, two Regions", note: "Each Region keeps its own queues. Both start empty." },
            { act: "tomas tomas>east", note: "The script sends `CreateQueue` to the `us-east-1` endpoint." },
            { act: "east", sub: { east: "scan-events" }, note: "The queue is created there, and the script reports success." },
            { act: "tomas>west tomas", note: "Later Tomas asks for the list, but his tool is set to `us-west-2`." },
            { out: "west", act: "tomas>west", idle: "tomas>east", sub: { west: "0 queues" }, note: "Oregon answers truthfully: no queues. This is a normal answer, not an error." },
            { act: "tomas>east", say: { "tomas>east": "list" }, sub: { tomas: "Region fixed" }, note: "He repeats the list against `us-east-1`." },
            { done: "east tomas>east tomas", cap: "Found", note: "The queue was there all along. Check the Region, then the account, before you create it again." },
        ]),
    };

    /* ==== 2. Regions, Availability Zones and the Edge */
    VIZ["t02-request-path"] = {
        title: "One Parcel Lookup: Edge, Region and Zones",
        legend: legend("act:in use now", "done:finished", "cmp:waiting"),
        build: () => steps({
            nodes: {
                user: [0, 0.5, "Viewer", "Columbus"],
                edge: [1, 0, "Edge PoP", "CloudFront"],
                s3: [2.2, 0, "S3 bucket", "tracking site"],
                api: [1, 1, "HTTP API", "kitepost-api"],
                fn: [2.2, 1, "get-parcel", "Lambda"],
                db: [3.2, 1, "Parcels", "DynamoDB"],
            },
            edges: ["user>edge", "edge>s3", "user>api", "api>fn", "fn>db"],
            groups: [[1, 1, 3.2, 1, "Region us-east-1: these three span several zones"]],
            px: 170, py: 120,
        }, [
            { cap: "Track KP-7F3K9Q", note: "A recipient opens `track.kitepost.example` to see parcel `KP-7F3K9Q`." },
            { act: "user user>edge", note: "The page request goes to a nearby **edge location**, not straight to the Region." },
            { act: "edge edge>s3 s3", say: { "edge>s3": "miss" }, note: "This edge has no copy yet, so the file is fetched from the S3 bucket. In between, a regional edge cache may answer." },
            { act: "edge", done: "s3", say: { "edge>s3": "copy kept" }, note: "The edge keeps a copy. The next viewer nearby is answered without that long trip." },
            { act: "user user>api api", note: "The page then asks `api.kitepost.example` for the parcel. This call goes to the **Region** `us-east-1`." },
            { act: "api>fn fn", sub: { fn: "several zones" }, note: "Lambda runs `get-parcel`. It uses several zones, and you do not choose which: it is a Regional service." },
            { act: "fn>db db", sub: { db: "3 zones" }, note: "DynamoDB keeps copies of the data in three zones, so the loss of one zone does not lose it." },
            { done: "user api fn db", note: "The edge served the unchanging page. The Region answered the live question." },
        ]),
    };

    VIZ["t02-q-zone-loss"] = {
        title: "Zone us-east-1a Fails: What Is Left of the Portal?",
        legend: legend("done:serving", "out:lost", "act:event"),
        options: [{ value: "a", label: "All in one zone" }, { value: "b", label: "One per zone" }],
        build(opt = "a") {
            const one = opt === "a";
            const layout = one ? [3, 0, 0] : [1, 1, 1];
            const zones = ["us-east-1a", "us-east-1b", "us-east-1c"];
            const view = (failed, serving, verdict) => rowSteps([{ rows: Object.assign(
                Object.fromEntries(zones.map((name, i) => [name, layout[i]
                    ? Array.from({ length: layout[i] }, (_, j) => [`server ${one ? j + 1 : i + 1}`, failed && i === 0 ? "out" : serving])
                    : [["empty", "ghost"]]])),
                { Portal: [verdict] }), note: "" }])[0].stage;
            const list = [
                frame(view(false, "done", ["3 serving", "done"]), "Three servers run the portal. A normal day needs 2."),
                frame(view(false, "done", ["need 2", "cmp"]), one ? "All three sit in `us-east-1a`. The other zones are empty." : "Each zone holds one server."),
                frame(view(false, "cmp", ["fault", "act"]), "A power fault begins in `us-east-1a`."),
                frame(view(true, "done", one ? ["0 serving", "out"] : ["2 serving", "done"]), one ? "Every server is gone. **The portal is down.**" : "One server is lost, but 2 keep serving. The portal stays up."),
            ];
            if (one) {
                list.push(frame(view(true, "done", ["waiting", "cmp"]), "New servers in another zone would need subnets there, and time to start, in the middle of an outage."));
                list.push(frame(view(true, "done", ["down", "out"]), "<b>Conclusion.</b> A group in one zone is only as reliable as that zone."));
            } else {
                list.push(frame(view(true, "done", ["enough", "done"]), "Nothing had to be started for the portal to keep working. This is called static stability."));
                list.push(frame(view(true, "done", ["$178.71 / month", "done"]), "<b>Conclusion.</b> The same three servers, spread out, survive the loss of any one zone."));
            }
            return list;
        },
    };

    VIZ["t02-q-az-names"] = {
        title: "Finding the Same Zone From Another Account",
        legend: legend("act:looking at", "done:match", "out:wrong zone"),
        options: [{ value: "name", label: "Match by name" }, { value: "id", label: "Match by ID" }],
        build(opt = "name") {
            const production = [["1a = az6", ""], ["1b = az1", ""], ["1c = az2", ""]];
            const development = [["1a = az1", ""], ["1b = az2", ""], ["1c = az6", ""]];
            const view = (p, d, result) => rowSteps([{ rows: {
                Production: production.map(([text], i) => [text, p[i] || ""]),
                Development: development.map(([text], i) => [text, d[i] || ""]),
                Result: [result],
            }, note: "" }])[0].stage;
            const list = [
                frame(view({}, {}, ["start", "cmp"]), "Each chip reads: zone letter = zone ID. `az6` is short for `use1-az6`."),
                frame(view({ 0: "act" }, {}, ["shared: 1a", "act"]), "Production shares a subnet from the zone it calls `us-east-1a`."),
            ];
            if (opt === "name") {
                list.push(frame(view({ 0: "act" }, { 0: "act" }, ["try 1a", "act"]), "The developer picks the zone with the same letter."));
                list.push(frame(view({ 0: "cmp" }, { 0: "cmp" }, ["az6 vs az1", "cmp"]), "Compare the IDs: production has `use1-az6`, development has `use1-az1`."));
                list.push(frame(view({ 0: "done" }, { 0: "out" }, ["wrong zone", "out"]), "The server would land in a different building, away from the shared subnet's zone."));
                list.push(frame(view({ 0: "done" }, { 0: "out" }, ["luck only", "out"]), "<b>Conclusion.</b> A letter means something only inside one account."));
            } else {
                list.push(frame(view({ 0: "cmp" }, {}, ["ID: az6", "cmp"]), "Read the ID in production: the shared zone is `use1-az6`."));
                list.push(frame(view({ 0: "cmp" }, { 0: "act" }, ["1a is az1", "act"]), "Search development for that ID. `1a` is `az1`: not it."));
                list.push(frame(view({ 0: "cmp" }, { 1: "act" }, ["1b is az2", "act"]), "`1b` is `az2`: not it."));
                list.push(frame(view({ 0: "done" }, { 2: "done" }, ["use 1c", "done"]), "`1c` is `az6`. The developer must choose `us-east-1c`."));
                list.push(frame(view({ 0: "done" }, { 2: "done" }, ["same zone", "done"]), "<b>Conclusion.</b> Translate through the zone ID, never through the letter."));
            }
            return list;
        },
    };

    /* ==== 4. IAM Basics: Users, Roles and Policies */
    VIZ["t04-evaluate"] = {
        title: "Three requests of Tomas meet the same two statements",
        legend: legend("act:being checked", "done:allowed", "out:denied", "cmp:does not match"),
        build: () => {
            const allow = "Allow s3:* on photos/*", deny = "Deny s3:DeleteObject";
            const view = (request, a, d, answer) => ({ rows: { Request: [request], Allow: [a ? [allow, a] : allow], Deny: [d ? [deny, d] : deny], Answer: [answer] } });
            const open = ["?", "ghost"];
            return rowSteps([
                { ...view(["none yet", "ghost"], "", "", open), note: "Two statements apply to Tomas. Every request is checked against both." },
                { ...view(["GetObject photo", "act"], "", "", open), note: "First request: read the photo of `KP-7F3K9Q`. It starts as **no**." },
                { ...view(["GetObject photo", "act"], "", "cmp", open), note: "Is there a matching Deny? The Deny names `DeleteObject` only." },
                { ...view(["GetObject photo", "act"], "act", "cmp", open), note: "Is there a matching Allow? `s3:*` covers it, and the photo is under `photos/*`." },
                { ...view(["GetObject photo", "done"], "done", "cmp", ["allowed", "done"]), note: "An Allow and no Deny: **allowed**." },
                { ...view(["DeleteObject photo", "act"], "", "", open), note: "Second request: delete the same photo." },
                { ...view(["DeleteObject photo", "act"], "", "act", open), note: "The Deny matches. This is already the end of the question." },
                { ...view(["DeleteObject photo", "out"], "cmp", "out", ["explicit deny", "out"]), note: "The Allow also matches, but it cannot beat a Deny." },
                { ...view(["SendMessage queue", "act"], "", "", open), note: "Third request: send a message to the queue `scan-events`." },
                { ...view(["SendMessage queue", "act"], "cmp", "cmp", open), note: "Neither statement is about SQS. Nothing matches." },
                { ...view(["SendMessage queue", "out"], "cmp", "cmp", ["implicit deny", "out"]), note: "<b>Conclusion.</b> Deny first, then Allow, and with no match the answer stays no." },
            ]);
        },
    };

    VIZ["t04-q-role"] = {
        title: "A bad library inside scan-ingest tries four things",
        legend: legend("act:being tried", "done:allowed", "out:denied"),
        options: [
            { value: "admin", label: "AdministratorAccess" },
            { value: "narrow", label: "Own actions only" },
        ],
        build(opt = "admin") {
            const calls = ["write to Parcels", "read a photo", "delete the table", "create an IAM user"];
            const wide = opt === "admin";
            const list = [{ rows: { Role: [wide ? "allows * on *" : "queue, table, logs"], Tried: ["nothing yet"] }, note: wide ? "The role allows every action on every resource." : "The role names only what the function does." }];
            const done = [];
            calls.forEach((call, i) => {
                list.push({ rows: { Role: [wide ? "allows * on *" : "queue, table, logs"], Tried: [...done, [call, "act"]] }, note: `The code tries to ${call}.` });
                const ok = wide || i === 0;
                done.push([call, ok ? "done" : "out"]);
                const note = ok
                    ? (i === 0 ? "Allowed. This is the real job of the function." : `Allowed, although the function never needs to ${call}.`)
                    : `No statement covers it, so it is denied by default.`;
                list.push({ rows: { Role: [wide ? "allows * on *" : "queue, table, logs"], Tried: [...done] }, note });
            });
            const last = wide
                ? "<b>Conclusion.</b> All four succeed. One bad dependency now owns the account."
                : "<b>Conclusion.</b> Only the job succeeds. The same bad code can harm much less.";
            list.push({ rows: { Role: [wide ? "allows * on *" : "queue, table, logs"], Result: [wide ? ["4 of 4 allowed", "out"] : ["1 of 4 allowed", "done"]] }, note: last });
            return rowSteps(list);
        },
    };

    VIZ["t04-q-upload"] = {
        title: "The label upload and a photo delete meet the portal role",
        legend: legend("act:this step", "done:allowed", "out:wrong or denied", "cmp:does not match"),
        options: [
            { value: "wide", label: "s3:* on *" },
            { value: "fix", label: "Add /*" },
        ],
        build(opt = "wide") {
            const wide = opt === "wide";
            const before = "PutObject on labels (bucket)";
            const after = wide ? "s3:* on *" : "PutObject on labels/*";
            const view = (rule, upload, remove) => ({ rows: { Rule: [rule], Upload: [upload], Delete: [remove] } });
            const wait = ["not tried", "ghost"];
            return rowSteps([
                { ...view(before, ["labels/M-1042/...pdf", "act"], wait), note: "The portal saves a label. The ARN of the request ends in the object key." },
                { ...view([before, "cmp"], ["labels/M-1042/...pdf", "act"], wait), note: "The rule names the bucket. The request names an object inside it. No match." },
                { ...view([before, "cmp"], ["AccessDenied", "out"], wait), note: "Implicit deny: the upload fails." },
                { ...view([after, "act"], wait, wait), note: wide ? "Someone replaces the rule with `s3:*` on `*`." : "Add `/*`, so the rule names the objects in the bucket." },
                { ...view([after, "act"], ["labels/M-1042/...pdf", "act"], wait), note: "The portal tries the upload again." },
                { ...view([after, "done"], ["saved", "done"], wait), note: "The rule matches. The label is saved." },
                { ...view([after, "act"], ["saved", "done"], ["a delivery photo", "act"]), note: "Now a bug in the portal deletes a photo in the other bucket." },
                wide
                    ? { ...view([after, "out"], ["saved", "done"], ["photo deleted", "out"]), note: "<b>Conclusion.</b> `*` covers the delete too. The error is gone and the photos are at risk." }
                    : { ...view([after, "cmp"], ["saved", "done"], ["AccessDenied", "done"]), note: "<b>Conclusion.</b> No statement covers it, so the photo survives. Two characters were the whole fix." },
            ]);
        },
    };

    /* ==== 5. The CLI, the SDK and Credentials */
    VIZ["t05-chain"] = {
        title: "new S3Client({}) looks for keys in three different places",
        legend: legend("act:being asked", "done:gave keys", "out:wrong keys", "idle:not asked"),
        options: [
            { value: "laptop", label: "Tomas's laptop" },
            { value: "server", label: "Portal server" },
            { value: "stale", label: "Stale variables" },
        ],
        build(opt = "laptop") {
            const names = ["environment", "Identity Center", "shared files", "aws login",
                "program", "token file", "container role", "instance profile"];
            const found = { laptop: 1, server: 7, stale: 0 }[opt];
            const list = [{ note: {
                laptop: "Tomas ran `aws sso login` this morning. No variables are set. The client now needs keys.",
                server: "The same code runs on the portal server. No files and no variables hold keys. The role is `portal-ec2-role`.",
                stale: "Tomas is signed in with Identity Center, but last week's exports are still in this shell.",
            }[opt], at: -1, ok: false }];
            const why = ["No `AWS_ACCESS_KEY_ID` here.", "No Identity Center profile here.", "No keys in the shared files.",
                "No `aws login` session.", "No external program set.", "No token file.", "Not a container."];
            for (let i = 0; i < found; i++) list.push({ note: `Place ${i + 1}, ${names[i]}: ${why[i]} Go on.`, at: i, ok: false });
            list.push({ note: {
                laptop: "Identity Center has a session. It hands out temporary keys for the role `KitepostDeveloper`.",
                server: "The last place answers. The instance metadata service returns temporary keys for `portal-ec2-role`.",
                stale: "The very first place has keys. They are old development keys, and the chain stops here.",
            }[opt], at: found, ok: true });
            list.push({ note: {
                laptop: "<b>Conclusion.</b> No key is in the code. The place where it runs supplied it.",
                server: "<b>Conclusion.</b> Same code, different answer: on a server the role supplies the keys and nothing is stored.",
                stale: "<b>Conclusion.</b> The Identity Center sign-in below is never asked. `unset` the variables to reach it.",
            }[opt], at: found, ok: true, end: true });
            const conclusion = list.pop();
            if (opt === "stale") list.push({ at: found, ok: true, head: "Below the winner",
                note: "Place 2 holds this morning's Identity Center sign-in. It is never asked, and no warning is printed.",
                line: "no error, no warning" });
            list.push({ at: found, ok: true, note: "The Region is searched separately: the constructor, then `AWS_REGION`, then the `config` file.",
                line: "Region: us-east-1", head: "Finding the Region" });
            list.push({ at: found, ok: true, note: {
                laptop: "The client signs the request with the temporary keys and sends it to the Region. The secret key itself is not sent.",
                server: "The client signs with the role's temporary keys. The SDK fetches new ones before they expire.",
                stale: "The request is signed with development keys. AWS has no way to know that you meant another account.",
            }[opt], line: opt === "stale" ? "request signed with OLD keys" : "request signed and sent", head: "Signing the call" });
            list.push(conclusion);
            return list.map(({ note, at, ok, end, line, head }) => {
                let body = headlineHTML(320, 22, head || (at < 0 ? "Looking for keys"
                    : end ? (opt === "stale" ? "Wrong keys won" : "Right keys, no code change") : `Asking place ${at + 1} of 8`));
                names.forEach((name, i) => {
                    const column = i < 4 ? 0 : 1;
                    const row = i % 4;
                    const x = 40 + column * 300;
                    const y = 44 + row * 66;
                    let state = "n-idle";
                    if (i === at) state = ok ? (opt === "stale" ? "n-out" : "n-done") : "n-act";
                    const sub = i < at ? "nothing here" : (i === at && ok ? "keys" : (at >= 0 && ok && i > at ? "never asked" : ""));
                    body += boxHTML(x, y, 260, 42, `${i + 1}. ${name}`, state, sub);
                });
                const shown = line || (end ? (opt === "stale" ? "request signed with OLD keys" : "request signed and sent") : "");
                if (shown) body += capHTML(320, 326, shown, "middle");
                return frame(svgHTML(640, 340, body), note.replace(/`([^`]+)`/g, "<code>$1</code>"));
            });
        },
    };

    VIZ["t05-q-wrong-account"] = {
        title: "Why the production profile was ignored",
        legend: legend("act:being read", "out:wrong keys", "done:right keys"),
        build: () => steps({
            nodes: {
                cli: [0, 0.5, "aws command"],
                env: [1, 0, "environment", "dev keys"],
                file: [1, 1, "files", "prod keys"],
                account: [2, 0.5, "AWS account", "?"],
            },
            edges: ["cli>env", "cli>file", "env>account", "file>account"],
        }, [
            { cap: "AWS_PROFILE=kitepost-prod", note: "Tomas chose the profile. His shell also still holds development keys from last week." },
            { act: "cli cli>env", note: "The CLI looks at environment variables before the files." },
            { out: "env", act: "env>account", sub: { account: "development" }, note: "Keys are found, so the search stops. The call is signed with development keys." },
            { idle: "file", sub: { file: "not read" }, note: "The production keys in the file were never read. Editing that file changes nothing." },
            { cap: "aws configure list", note: "`aws configure list` shows `TYPE env` for the access key. That names the culprit." },
            { cap: "unset the two variables", idle: "cli>env env>account", ghost: "env", sub: { env: "empty", account: "?" }, note: "After `unset`, the environment has no keys left." },
            { act: "cli cli>file file", sub: { file: "prod keys" }, note: "Now the search reaches the files and reads the `kitepost-prod` profile." },
            { done: "file", act: "file>account", sub: { account: "production" }, note: "The call is signed with production keys. The list now shows `shared-credentials-file`." },
        ]),
    };

    VIZ["t05-q-pagination"] = {
        title: "Counting 2,500 labels",
        legend: legend("act:in this request", "done:counted", "out:missed"),
        options: [{ value: "one", label: "One list call" }, { value: "pages", label: "Paginator" }],
        build(opt = "one") {
            const pages = ["keys 1-1000", "keys 1001-2000", "keys 2001-2500"];
            const show = (states, count, request) => ({
                "S3 holds": pages.map((label, i) => (states[i] ? [label, states[i]] : label)),
                "Request": [request],
                "Counted so far": [[count, states.includes("out") ? "out" : "done"]],
            });
            const list = [{ rows: show([], "0", "not sent"), note: "The bucket holds 2,500 labels under `M-1042/`. One response can carry at most 1,000 keys." }];
            if (opt === "one") {
                list.push({ rows: show(["act"], "0", "ListObjectsV2"), note: "The script sends a single request." });
                list.push({ rows: show(["done"], "1000", "answered"), note: "S3 returns 1,000 keys and `IsTruncated: true`, with a token for the next page." });
                list.push({ rows: show(["done"], "1000", "token ignored"), note: "The script never reads the flag or the token." });
                list.push({ rows: show(["done", "out", "out"], "1000", "no more requests"), note: "1,500 labels are never asked for. No error is raised." });
                list.push({ rows: show(["done", "out", "out"], "1000", "1 request"), note: "<b>Conclusion.</b> A round 1,000 means one page. The true number is 2,500." });
            } else {
                list.push({ rows: show(["act"], "0", "request 1"), note: "The paginator sends the first request." });
                list.push({ rows: show(["done"], "1000", "got token"), note: "1,000 keys arrive with `IsTruncated: true` and a token." });
                list.push({ rows: show(["done", "act"], "1000", "request 2 + token"), note: "The paginator puts the token into the next request by itself." });
                list.push({ rows: show(["done", "done"], "2000", "got token"), note: "Another 1,000 keys, and there is still more." });
                list.push({ rows: show(["done", "done", "act"], "2000", "request 3 + token"), note: "The third request asks for the rest." });
                list.push({ rows: show(["done", "done", "done"], "2500", "no token"), note: "500 keys arrive with no token. That marks the last page, so the loop ends." });
                list.push({ rows: show(["done", "done", "done"], "2500", "3 requests"), note: "<b>Conclusion.</b> Follow the token until there is none: 3 requests, 2,500 labels." });
            }
            return rowSteps(list);
        },
    };

    /* ==== 6. EC2: Virtual Servers */
    VIZ["t06-lifecycle"] = {
        title: "The life of one portal server, and what is billed",
        legend: legend("act:current state", "out:gone for good"),
        build: () => steps({
            nodes: {
                pending: [0, 0, "pending", "not billed"], running: [1, 0, "running, billed"],
                stopping: [2, 0, "stopping", "not billed"], stopped: [3, 0, "stopped", "disk billed"],
                shutting: [1, 1, "shutting-down", "not billed"], terminated: [2, 1, "terminated", "not billed"],
            },
            edges: ["pending>running", "running>stopping", "stopping>stopped", "running>shutting:terminate", "shutting>terminated"],
            trail: "idle", px: 160,
        }, [
            { cap: "Six states", note: "A portal server moves between these states. Only some of them cost instance money." },
            { act: "pending", note: "`run-instances` asks for a server. It is `pending` while AWS places it on a host." },
            { act: "running pending>running", note: "It is `running`. Billing starts: per second, at least 60 seconds." },
            { act: "stopping running>stopping", note: "Tomas stops it. Memory is lost. The instance charge ends here, unless it hibernates." },
            { act: "stopped stopping>stopped", note: "`stopped`: no instance charge. The EBS volume still exists and is still billed." },
            { act: "pending", note: "He starts it again. It goes to `pending`, usually on a new host, with the same private address." },
            { act: "running pending>running", cap: "A new minute minimum", note: "Back to `running`. A new 60-second minimum applies to this start." },
            { act: "shutting running>shutting", note: "Now he terminates it. The root volume is deleted by default." },
            { out: "terminated", act: "shutting>terminated", note: "<b>Conclusion.</b> `terminated` is final: it cannot be started again. Stop keeps the server, terminate deletes it." },
        ]),
    };

    VIZ["t06-q-night"] = {
        title: "Which meters run during the night",
        legend: legend("act:meter running", "done:counted", "cmp:changed", "out:missed"),
        options: [
            { value: "guess", label: "Compute only" },
            { value: "count", label: "Every resource" },
        ],
        build(opt = "guess") {
            const view = (state, compute, disk, address, total, note) => ({ rows: { Server: [state], Compute: [compute], Disk: [disk], Address: [address], Month: [total] }, note });
            if (opt === "guess") {
                return rowSteps([
                    view("running", ["$0.0416/h", "act"], ["not counted", "ghost"], ["not counted", "ghost"], "?", "The quick answer watches one meter: the instance."),
                    view(["running", "act"], ["730 h", "act"], ["not counted", "ghost"], ["not counted", "ghost"], "$30.37", "Running all month: `0.0416 × 730 = $30.37`."),
                    view("stopped", ["meter off", "done"], ["not counted", "ghost"], ["not counted", "ghost"], "$30.37", "At night the server is stopped and the compute meter is off."),
                    view("stopped", ["220 h", "done"], ["not counted", "ghost"], ["not counted", "ghost"], "$9.15", "Office hours only: `0.0416 × 220 = $9.15`."),
                    view("stopped", ["220 h", "done"], ["30 GB ?", "out"], ["?", "out"], ["$9.15", "out"], "The disk still exists. It was never counted."),
                    view("stopped", ["220 h", "done"], ["$2.40", "out"], ["$1.10", "out"], ["$9.15", "out"], "<b>Conclusion.</b> The real bill is $3.50 higher than this answer: the disk and the address were left out."),
                ]);
            }
            return rowSteps([
                view("running", ["on", "act"], ["on", "act"], ["on", "act"], "$0", "Morning. Three meters run: instance, disk and public address."),
                view(["stopping", "act"], ["off", "done"], ["on", "act"], ["released", "done"], "$0", "Evening stop. The instance meter stops. The automatic address is given back."),
                view("stopped", ["off", "done"], ["on", "act"], ["released", "done"], "$0", "All night the 30 GB volume keeps its meter running."),
                view("stopped", ["$9.15", "done"], ["$2.40", "act"], ["$1.10", "done"], ["$12.65", "done"], "Month: compute $9.15, disk $2.40, address $1.10."),
                view("running", ["on", "act"], ["on", "act"], ["new one", "cmp"], "$12.65", "Next morning it starts. The private address is the same, the public one is new."),
                view("stopped", ["$9.15", "done"], ["$2.40", "act"], ["$3.65 fixed", "out"], ["$15.20", "cmp"], "A kept Elastic IP is billed all month: $15.20 in total."),
                view("stopped", ["$9.15", "done"], ["$2.40", "done"], ["$1.10", "done"], ["$12.65", "done"], "<b>Conclusion.</b> $12.65 against $36.42 always on. Each resource has its own clock."),
            ]);
        },
    };

    VIZ["t06-q-shell"] = {
        title: "Getting a shell on a private portal server",
        legend: legend("act:this step", "done:works", "out:blocked or risky"),
        options: [
            { value: "ssh", label: "Open port 22" },
            { value: "ssm", label: "Session Manager" },
        ],
        build(opt = "ssh") {
            if (opt === "ssh") {
                return steps({
                    nodes: { maya: [0, 0, "Maya"], bot: [0, 1, "Any stranger"], sg: [1, 0.5, "Security group", "port 22 closed"], server: [2, 0.5, "Portal server", "private"] },
                    edges: ["maya>sg:SSH", "bot>sg~:SSH", "sg>server"],
                    px: 200,
                }, [
                    { cap: "Start", note: "The server has no public address and no inbound rule for SSH." },
                    { act: "maya maya>sg", out: "sg", note: "Maya tries SSH. It times out: there is no path." },
                    { act: "sg", sub: { sg: "22 from anywhere" }, note: "She adds a rule that allows `0.0.0.0/0` on port 22." },
                    { out: "maya", act: "maya>sg", sub: { server: "no public IP" }, note: "Still a timeout. The subnet is private, so the internet cannot reach the server." },
                    { act: "server", sub: { server: "public IP added" }, note: "She moves to a public subnet with a public address. Now SSH works, if she holds the key." },
                    { act: "maya maya>sg sg>server", note: "Maya is in, and has a key file to protect." },
                    { out: "bot sg", act: "bot>sg", note: "<b>Conclusion.</b> The same rule lets any stranger knock on port 22 all day. Access now rests on one key." },
                ]);
            }
            return steps({
                nodes: { maya: [0, 0, "Maya", "IAM identity"], ssm: [1, 0, "Systems Manager"], sg: [1, 1, "Security group", "no inbound"], server: [2, 0.5, "Portal server", "agent + role"] },
                edges: ["server>ssm:HTTPS 443", "maya>ssm:start-session"],
                px: 210,
            }, [
                { cap: "Start", note: "The server is private. Its security group has no inbound rule at all." },
                { act: "server", sub: { server: "has the role" }, note: "The instance profile gives the agent permission to talk to Systems Manager." },
                { act: "server>ssm", note: "The agent calls out on port 443. Outbound traffic starts at the server." },
                { act: "maya maya>ssm", note: "Maya starts a session. IAM decides whether she may." },
                { act: "ssm", note: "The call is recorded in CloudTrail." },
                { done: "maya", act: "server>ssm server", say: { "server>ssm": "shell" }, note: "The shell travels back over the connection that the agent already opened." },
                { done: "sg", note: "<b>Conclusion.</b> No open port, no public address, no SSH key. Access is an IAM permission." },
            ]);
        },
    };

    /* ==== 7. EBS: Disks for Your Servers */
    VIZ["t07-snapshots"] = {
        title: "Incremental snapshots of a volume with four blocks",
        legend: legend("act:changed or copied now", "done:stored", "out:removed", "cmp:reused, not stored again"),
        build: () => rowSteps([
            { rows: { "Volume": ["A", "B", "C", "D"], "Snapshot 1": [], "Snapshot 2": [] }, note: "A volume holds four written blocks. No snapshot exists yet." },
            { rows: { "Volume": ["A", "B", "C", "D"], "Snapshot 1": [["A", "act"], ["B", "act"], ["C", "act"], ["D", "act"]], "Snapshot 2": [] }, note: "The first snapshot stores **every written block**. Empty space is not stored." },
            { rows: { "Volume": ["A", ["B2", "act"], "C", "D"], "Snapshot 1": [["A", "done"], ["B", "done"], ["C", "done"], ["D", "done"]], "Snapshot 2": [] }, note: "The server rewrites block `B`. It is now `B2`. Snapshot 1 still holds the old `B`." },
            { rows: { "Volume": ["A", "B2", "C", "D"], "Snapshot 1": [["A", "done"], ["B", "done"], ["C", "done"], ["D", "done"]], "Snapshot 2": [["→A", "cmp"], ["B2", "act"], ["→C", "cmp"], ["→D", "cmp"]] }, note: "Snapshot 2 stores only `B2`. For `A`, `C` and `D` it points to blocks already saved." },
            { rows: { "Volume": ["A", "B2", "C", "D"], "Snapshot 1": [["A", "cmp"], ["B", "out"], ["C", "cmp"], ["D", "cmp"]], "Snapshot 2": [["→A", "cmp"], ["B2", "done"], ["→C", "cmp"], ["→D", "cmp"]] }, note: "You delete snapshot 1. Only the old `B` is needed by nobody, so only `B` is removed." },
            { rows: { "Volume": ["A", "B2", "C", "D"], "Snapshot 1": [["deleted", "ghost"]], "Snapshot 2": [["A", "done"], ["B2", "done"], ["C", "done"], ["D", "done"]] }, note: "Snapshot 2 now keeps `A`, `C` and `D` alive. It still restores the whole volume." },
            { rows: { "Snapshot 2": [["A", "done"], ["B2", "done"], ["C", "done"], ["D", "done"]], "New volume (1b)": [["A", "act"], ["B2", "act"], ["C", "act"], ["D", "act"]] }, note: "A new volume in another zone gets all four blocks. They load from S3 as they are needed." },
            { rows: { "Snapshot 2": [["A", "done"], ["B2", "done"], ["C", "done"], ["D", "done"]], "New volume (1b)": [["A", "done"], ["B2", "done"], ["C", "done"], ["D", "done"]] }, note: "<b>Conclusion.</b> Each snapshot stores only changes, yet each one restores a complete volume, and deleting an older one is safe." },
        ]),
    };

    VIZ["t07-q-labels"] = {
        title: "Where a label PDF lives when a portal server is replaced",
        legend: legend("act:this step", "done:safe", "out:lost or unreachable", "cmp:waiting"),
        options: [
            { value: "keep", label: "Keep the root volume" },
            { value: "s3", label: "Store labels in S3" },
        ],
        build(opt = "keep") {
            if (opt === "keep") {
                return steps({
                    nodes: { user: [0, 0.5, "Merchant"], a: [1, 0, "Server A"], b: [1, 1, "Server B"], disk: [2, 0, "Root disk A"] },
                    edges: ["user>a", "user>b", "a>disk:label"],
                }, [
                    { note: "Two of the three portal servers. Each has its own root volume." },
                    { act: "user user>a a a>disk disk", sub: { disk: "has label" }, note: "A request reaches server A. It writes the label to its **own** disk." },
                    { act: "user user>b b", cmp: "disk", note: "The download request reaches server B. The file is not there." },
                    { out: "a", idle: "a>disk", act: "disk", sub: { a: "terminated", disk: "kept, detached" }, note: "Auto Scaling replaces server A. Because `DeleteOnTermination` is false, the disk stays." },
                    { out: "disk", act: "b", sub: { disk: "nobody reads it" }, note: "No running server has mounted it. The label exists but the portal cannot serve it." },
                    { out: "disk", idle: "user>b", act: "user", note: "<b>Conclusion.</b> Keeping the disk saves the bytes, not the service. It also keeps costing money." },
                ]);
            }
            return steps({
                nodes: { user: [0, 0.5, "Merchant"], a: [1, 0, "Server A"], b: [1, 1, "Server B"], s3: [2, 0.5, "S3 labels"] },
                edges: ["user>a", "user>b", "a>s3:put", "b>s3:get"],
            }, [
                { note: "Two of the three portal servers, and one labels bucket." },
                { act: "user user>a a", note: "A request reaches server A, which builds the label." },
                { act: "a>s3 s3", sub: { s3: "has label" }, note: "Server A stores it in S3 and keeps nothing on its own disk." },
                { act: "user user>b b", note: "The download request reaches server B." },
                { act: "b>s3 s3", note: "Server B reads the same object from S3." },
                { out: "a", idle: "a>s3", done: "s3", sub: { a: "terminated" }, note: "Auto Scaling replaces server A. The label is not affected." },
                { done: "s3 b", act: "user b>s3", note: "<b>Conclusion.</b> Servers can come and go. The label lives in one place that all of them can reach." },
            ]);
        },
    };

    VIZ["t07-q-burst"] = {
        title: "A 16.2 million read job on a 500 GiB volume",
        legend: legend("act:now", "done:enough", "out:problem", "cmp:for comparison"),
        options: [
            { value: "grow", label: "Make gp2 bigger" },
            { value: "gp3", label: "Change to gp3" },
        ],
        build(opt = "grow") {
            const view = (minute, iops, done, credits, state, pill) => stackHTML(
                rowHTML("Minute", [{ t: String(minute), c: "is-act" }]),
                rowHTML("IOPS now", [{ t: iops, c: state }]),
                rowHTML("Reads done", [{ t: done, c: "is-done" }]),
                rowHTML("Credits", [{ t: credits, c: pill }]),
            );
            if (opt === "grow") {
                return [
                    frame(view(0, "3,000", "0", "5.4 M", "is-act", "is-done"), "Today: 500 GiB of `gp2`. Baseline 1,500 IOPS, burst 3,000 while credits last. The bucket starts full."),
                    frame(view(30, "3,000", "5.4 M", "2.7 M", "is-done", "is-act"), "The job runs at 3,000 and spends 1,500 credits a second above the baseline."),
                    frame(view(60, "3,000", "10.8 M", "0", "is-done", "is-out"), "After one hour the bucket is empty."),
                    frame(view(120, "1,500", "16.2 M", "0", "is-out", "is-out"), "At the baseline the last third takes another hour: 120 minutes in total."),
                    frame(view(0, "3,000", "0", "not needed", "is-act", "is-cmp"), "Now grow the volume to 1,000 GiB. At 3 IOPS per GiB the baseline itself is 3,000."),
                    frame(view(60, "3,000", "10.8 M", "not needed", "is-done", "is-cmp"), "After one hour nothing drops: the speed no longer depends on credits."),
                    frame(view(90, "3,000", "16.2 M", "not needed", "is-done", "is-cmp"), "<b>Conclusion.</b> The bigger volume finishes in 90 minutes, but costs $100 a month instead of $50 and cannot shrink again."),
                ];
            }
            return [
                frame(view(0, "3,000", "0", "not used", "is-done", "is-cmp"), "The same job on 500 GiB of `gp3`. There is no credit bucket."),
                frame(view(30, "3,000", "5.4 M", "not used", "is-done", "is-cmp"), "3,000 IOPS, included in the price."),
                frame(view(60, "3,000", "10.8 M", "not used", "is-done", "is-cmp"), "The first hour looks like `gp2`."),
                frame(view(75, "3,000", "13.5 M", "not used", "is-done", "is-cmp"), "Nothing drops after the hour."),
                frame(view(83, "3,000", "14.9 M", "not used", "is-done", "is-cmp"), "`gp2` would be crawling at 1,500 by now. `gp3` is not."),
                frame(view(90, "3,000", "16.2 M", "not used", "is-done", "is-cmp"), "<b>Conclusion.</b> Done in 90 minutes, for $40 a month instead of $50."),
            ];
        },
    };

    VIZ["t07-q-move"] = {
        title: "Getting the data of report-1 to another zone and Region",
        legend: legend("act:this step", "done:ready", "out:refused", "cmp:waiting"),
        options: [
            { value: "attach", label: "Attach across zones" },
            { value: "snapshot", label: "Snapshot and copy" },
        ],
        build(opt = "attach") {
            if (opt === "attach") {
                return steps({
                    nodes: { vol: [0, 0, "Volume"], old: [0, 1, "report-1"], other: [1.6, 1, "New server"] },
                    edges: ["vol>old:attached", "vol>other:attach?"],
                    groups: [[0, 0, 0, 1, "us-east-1a"], [1.6, 0, 1.6, 1, "us-east-1b"]],
                }, [
                    { hide: "vol>other", note: "The volume is attached to `report-1` in `us-east-1a`." },
                    { act: "other", hide: "vol>other", note: "You start a new server in `us-east-1b`." },
                    { act: "vol old", hide: "vol>old vol>other", sub: { vol: "available" }, note: "You detach the volume. It is free, but it is still in `us-east-1a`." },
                    { act: "vol>other other", cmp: "vol", note: "You ask to attach it to the server in `us-east-1b`." },
                    { act: "vol", cmp: "other", sub: { vol: "in 1a only" }, note: "EBS compares the two zones: `us-east-1a` and `us-east-1b`." },
                    { out: "other", cmp: "vol", idle: "vol>other", say: { "vol>other": "refused" }, sub: { other: "refused" }, note: "<b>Conclusion.</b> AWS refuses: the volume and the instance must be in the same zone." },
                ]);
            }
            return steps({
                nodes: { vol: [0, 0, "Volume", "in 1a"], snap: [1, 0, "Snapshot"], b: [2, 0, "Volume", "in 1b"], copy: [1, 1, "Copy", "us-west-2"] },
                edges: ["vol>snap:save", "snap>b:restore", "snap>copy:copy"],
            }, [
                { ghost: "snap b copy", note: "Only the volume in `us-east-1a` exists." },
                { act: "vol vol>snap snap", note: "Take a snapshot. It belongs to the Region, not to a zone." },
                { done: "snap", cmp: "b", note: "Wait until the snapshot state is `completed`." },
                { act: "snap>b b", note: "Create a volume from it in `us-east-1b` and attach it there." },
                { act: "snap>copy copy", note: "Copy the snapshot to `us-west-2`. The first copy is a full one." },
                { done: "vol snap b copy", note: "<b>Conclusion.</b> The data is now usable in a second zone and recoverable in a second Region." },
            ]);
        },
    };

    /* ==== 8. VPC Basics: Subnets, Routes and Gateways */
    VIZ["t08-packet"] = {
        title: "One request from a private server to a partner API, and the reply",
        legend: legend("act:the packet is here", "done:already passed"),
        build: () => steps({
            nodes: {
                app: [0, 0, "App server", "10.20.10.25"], nat: [1, 0, "NAT gateway", "10.20.0.50"],
                igw: [2, 0, "Internet gw", "swaps addresses"], api: [3, 0, "Partner API", "198.51.100.7"],
            },
            edges: ["app>nat", "nat>igw", "igw>api", "api>igw", "igw>nat", "nat>app"],
            groups: [[0, 0, 0, 0, "private subnet"], [1, 0, 1, 0, "public subnet"]],
        }, [
            { hide: "api>igw igw>nat nat>app", cap: "The scene", note: "A portal server in a private app subnet wants to call a partner API at `198.51.100.7`." },
            { act: "app", note: "Its route table is checked. The address is outside `10.20.0.0/16`, so `local` does not match. `0.0.0.0/0` points to the NAT gateway." },
            { act: "app>nat nat", sub: { nat: "from .10.25" }, note: "The packet arrives with source `10.20.10.25`, a private address that means nothing on the internet." },
            { act: "nat", sub: { nat: "from .0.50" }, note: "The NAT gateway replaces the source with its own private address `10.20.0.50` and remembers who asked." },
            { act: "nat>igw igw", note: "The public subnet's table has `0.0.0.0/0` to the internet gateway, so the packet goes there." },
            { act: "igw", sub: { igw: "from 203.0.113.10" }, note: "The internet gateway swaps `10.20.0.50` for the Elastic IP `203.0.113.10`." },
            { act: "igw>api api", sub: { api: "sees .113.10" }, note: "The partner sees only `203.0.113.10`. The server's own address stays hidden." },
            { hide: "app>nat nat>igw igw>api", act: "api>igw igw", cap: "The reply", sub: { igw: "to 10.20.0.50" }, note: "The reply is addressed to `203.0.113.10`. The internet gateway turns it back into `10.20.0.50`." },
            { act: "igw>nat nat", sub: { nat: "to .10.25" }, note: "The NAT gateway looks up who asked and sets the destination to `10.20.10.25`." },
            { act: "nat>app app", sub: { app: "answer arrives" }, note: "The `local` route carries it from the public subnet to the app subnet." },
            { done: "app", note: "The addresses were translated both ways. The partner saw only `203.0.113.10`, and nobody outside could have started this conversation." },
        ]),
    };

    VIZ["t08-q-route"] = {
        title: "Why only the old subnet answers",
        legend: legend("act:being checked", "done:works", "out:fails"),
        options: [
            { value: "firewall", label: "Change the firewall rules" },
            { value: "route", label: "Read the route table" },
        ],
        build(opt = "firewall") {
            if (opt === "firewall") {
                const row = (rules, fresh) => ({ "Security group": [rules], "10.20.0.0/24": [["server answers", "done"]], "10.20.1.0/24": [fresh] });
                return [
                    { rows: row("443 open", "no answer yet"), note: "Both servers use the same security group. Only the old one answers." },
                    { rows: row(["443 open", "act"], ["times out", "out"]), note: "A visitor tries the new server and waits until the request gives up." },
                    { rows: row(["more ports", "act"], "retry"), note: "Guess: the firewall is too strict. More ports are opened." },
                    { rows: row("more ports", ["times out", "out"]), note: "Nothing changes. A rule that allows traffic cannot create a path for it." },
                    { rows: row(["all ports", "out"], ["times out", "out"]), note: "Now everything is open, which is dangerous, and the timeout stays." },
                    { rows: row(["same group", "cmp"], ["different path?", "cmp"]), note: "<b>Conclusion.</b> The rules were never the problem: the old server works with the same group. Look at the path." },
                ].map((step, index) => frame(rowSteps([step])[0].stage, step.note));
            }
            const row = (main, fresh, result) => ({ "Public table": ["local", "0.0.0.0/0 → igw"], "Main table": main, "10.20.1.0/24": [fresh], Result: [result] });
            const steps_ = [
                { rows: row(["local"], "new subnet", "times out"), note: "There are two route tables: one made for public subnets and the main one." },
                { rows: row(["local"], ["which table?", "act"], "times out"), note: "Question for the new subnet: was it ever associated with a table?" },
                { rows: row([["local", "act"]], ["uses main", "act"], "times out"), note: "No. So it silently uses the main route table." },
                { rows: row([["local", "out"]], ["no way out", "out"], ["times out", "out"]), note: "The main table has only `local`. Replies to internet visitors have no route." },
                { rows: row(["local"], ["associate", "act"], "retry"), note: "Fix: associate the subnet with the public route table." },
                { rows: row(["local"], ["public", "done"], ["200 OK", "done"]), note: "<b>Conclusion.</b> The route made the subnet public. No firewall rule changed." },
            ];
            return steps_.map((step) => frame(rowSteps([step])[0].stage, step.note));
        },
    };

    VIZ["t08-q-nat"] = {
        title: "Zone us-east-1a fails: who can still call out?",
        legend: legend("act:in use", "done:still works", "out:failed or cut off"),
        options: [
            { value: "shared", label: "One shared gateway" },
            { value: "per-zone", label: "One per AZ" },
        ],
        build(opt = "shared") {
            const shared = opt === "shared";
            const nodes = { app1: [0, 0, "App 1a"], app2: [1, 0, "App 1b"], app3: [2, 0, "App 1c"] };
            let edges;
            if (shared) {
                nodes.nat1 = [0, 1, "NAT in 1a"];
                edges = ["app1>nat1", "app2>nat1", "app3>nat1"];
            } else {
                Object.assign(nodes, { nat1: [0, 1, "NAT in 1a"], nat2: [1, 1, "NAT in 1b"], nat3: [2, 1, "NAT in 1c"] });
                edges = ["app1>nat1", "app2>nat2", "app3>nat3"];
            }
            nodes.net = [1, 2, "Internet"];
            edges.push("nat1>net");
            if (!shared) edges.push("nat2>net", "nat3>net");
            const spec = { nodes, edges, trail: "idle" };
            if (shared) {
                return steps(spec, [
                    { cap: "A normal day", note: "All three app route tables point to the one gateway in `us-east-1a`." },
                    { act: "app1 app1>nat1 nat1 nat1>net", note: "The server in 1a calls out through the gateway in its own zone." },
                    { act: "app2 app3 app2>nat1 app3>nat1 nat1 nat1>net", note: "Servers in 1b and 1c cross a zone border to reach it, and pay for that." },
                    { out: "app1 nat1", cap: "Zone 1a fails", note: "The zone goes down, and the only NAT gateway with it." },
                    { cmp: "app2 app3", note: "The servers in 1b and 1c are healthy and still follow their route to `nat1`." },
                    { out: "app2 app3", label: { app2: "1b: cut off", app3: "1c: cut off" }, note: "Every call to the internet now fails in all three zones." },
                ]);
            }
            return steps(spec, [
                { cap: "A normal day", note: "Each app route table points to the gateway in its own zone." },
                { act: "app1 app1>nat1 nat1 nat1>net", note: "Zone 1a calls out through `nat-1a`." },
                { act: "app2 app2>nat2 nat2 nat2>net app3 app3>nat3 nat3 nat3>net", note: "Zones 1b and 1c use their own gateways. No traffic crosses a zone border." },
                { out: "app1 nat1", cap: "Zone 1a fails", note: "The zone goes down with its server and its gateway." },
                { act: "app2>nat2 nat2>net app3>nat3 nat3>net", cmp: "app2 app3", note: "The routes of 1b and 1c never mentioned 1a, so nothing changes for them." },
                { done: "app2 app3 nat2 nat3", label: { app2: "1b: online", app3: "1c: online" }, note: "The outage stays inside the failed zone." },
            ]);
        },
    };

    /* ==== 9. Security Groups and Network ACLs */
    VIZ["t09-request"] = {
        title: "One HTTPS request and its reply pass both firewalls",
        legend: legend("act:this step", "done:already happened"),
        build: () => sequence(["Client", "Network ACL", "alb-sg", "portal-alb"], [
            { at: "Client", text: "port 51744", note: "A browser at `203.0.113.25` wants `https://portal.kitepost.example`. It picks the ephemeral port `51744`." },
            { from: "Client", to: "Network ACL", text: "to :443", note: "The request leaves for port `443` and reaches the border of the public subnet." },
            { at: "Network ACL", text: "in: allow", note: "Check 1. The inbound network ACL reads its rules by number and finds an allow." },
            { from: "Network ACL", to: "alb-sg", text: "to :443", note: "The packet enters the subnet." },
            { at: "alb-sg", text: "in: allow", note: "Check 2. The security group has a rule for `443` from `0.0.0.0/0`, and it writes the connection down." },
            { from: "alb-sg", to: "portal-alb", text: "to :443", note: "The request reaches the load balancer, which answers." },
            { from: "portal-alb", to: "alb-sg", text: "reply :51744", note: "The reply goes to the port the client chose." },
            { at: "alb-sg", text: "tracked", note: "Check 3 is skipped. The reply belongs to a tracked connection, so no outbound rule is read." },
            { from: "alb-sg", to: "Network ACL", text: "reply :51744", note: "The reply reaches the subnet border again." },
            { at: "Network ACL", text: "out: allow", note: "Check 4. The network ACL has no memory. Its outbound rule for `1024-65535` covers `51744`." },
            { from: "Network ACL", to: "Client", text: "reply :51744", note: "Only the network ACL needed a rule for the way back." },
        ]),
    };

    VIZ["t09-q-connect"] = {
        title: "SSH from the office to a test server times out",
        legend: legend("act:checking", "done:fine", "out:wrong", "cmp:not looked at"),
        options: [
            { value: "open", label: "Open everything" },
            { value: "walk", label: "Walk the path" },
        ],
        build(opt = "open") {
            const names = ["instance", "gateway", "route", "public IP", "group"];
            const show = (states, result, note) => ({ rows: { Path: names.map((name, i) => [name, states[i]]), Result: result }, note });
            if (opt === "open") {
                return rowSteps([
                    show(["", "", "", "", ""], ["timed out"], "`ssh` times out. Nothing has been checked yet."),
                    show(["", "", "", "", "act"], ["timed out"], "The guess: the security group is too strict."),
                    show(["", "", "", "", "out"], [["all ports open", "out"]], "A rule now allows all traffic from `0.0.0.0/0`."),
                    show(["", "", "", "", "out"], [["timed out", "out"]], "`ssh` still times out. The group was never the problem."),
                    show(["", "", "", "cmp", "out"], [["timed out", "out"]], "The server has no public address. No rule can give it one."),
                    show(["", "", "", "cmp", "out"], [["still open", "out"]], "<b>Conclusion.</b> The fault is still there, and the group is now open to the whole internet."),
                ]);
            }
            return rowSteps([
                show(["", "", "", "", ""], ["timed out"], "`ssh` times out. Follow the packet from outside to inside."),
                show(["act", "", "", "", ""], ["checking"], "Is the server running, with its status checks passed? Yes."),
                show(["done", "act", "", "", ""], ["checking"], "Is an internet gateway attached to the VPC? Yes."),
                show(["done", "done", "act", "", ""], ["checking"], "Does the subnet route `0.0.0.0/0` to it? Yes."),
                show(["done", "done", "done", "act", ""], ["checking"], "Does the server have a public IPv4 address?"),
                show(["done", "done", "done", "out", ""], [["no address", "out"]], "No. The office cannot reach `10.20.0.x` over the internet."),
                show(["done", "done", "done", "done", "act"], ["Elastic IP added"], "Tomas adds an Elastic IP. The group already allows `22` from `203.0.113.25/32`."),
                show(["done", "done", "done", "done", "done"], [["connected", "done"]], "<b>Conclusion.</b> One missing address caused the timeout, and no rule had to be widened."),
            ]);
        },
    };

    VIZ["t09-q-return"] = {
        title: "The reply of the portal meets the outbound network ACL",
        legend: legend("act:this step", "done:already happened", "out:dropped"),
        options: [
            { value: "3000", label: "Outbound 3000" },
            { value: "ephemeral", label: "Outbound 1024-65535" },
        ],
        build(opt = "3000") {
            const good = opt === "ephemeral";
            return sequence(["portal-alb", "Network ACL", "Portal"], [
                { at: "Network ACL", text: good ? "out 1024-65535" : "out 3000", note: good ? "The app subnets allow outbound ports `1024-65535` to the public subnets." : "The app subnets allow only outbound port `3000` to the public subnets." },
                { from: "portal-alb", to: "Network ACL", text: "40112 to 3000", note: "The load balancer opens a connection from its port `40112` to port `3000`." },
                { from: "Network ACL", to: "Portal", text: "to :3000", note: "Inbound rule 100 allows `3000`, so the request enters the subnet." },
                { at: "Portal", text: "200 OK", note: "The portal handles the request." },
                { from: "Portal", to: "Network ACL", text: "reply :40112", note: "The reply goes to port `40112`, the load balancer's port." },
                good
                    ? { at: "Network ACL", text: "40112: allow", note: "`40112` is inside `1024-65535`. The rule matches." }
                    : { at: "Network ACL", text: "40112: deny", note: "`40112` is not `3000`. Only the `*` rule matches, and it denies." },
                good
                    ? { from: "Network ACL", to: "portal-alb", text: "reply :40112", note: "The reply arrives. Health checks pass, and requests are served." }
                    : { from: "Network ACL", to: "portal-alb", text: "dropped", fail: true, note: "The reply never arrives. To the load balancer the server looks dead." },
            ]);
        },
    };

    /* ==== 10. Load Balancers and Auto Scaling */
    VIZ["t10-instance-dies"] = {
        title: "One portal instance hangs and is replaced",
        legend: legend("act:active", "done:healthy", "out:broken", "cmp:starting"),
        build: () => steps({
            nodes: {
                user: [0, 1, "Merchant"], alb: [1, 1, "portal-alb"],
                a: [2, 0, "Instance 1", "AZ 1a"], b: [2, 1, "Instance 2", "AZ 1b"], c: [2, 2, "Instance 3", "AZ 1c"],
                asg: [3, 1, "portal-asg", "desired 3"],
            },
            edges: ["user>alb", "alb>a", "alb>b", "alb>c", "asg>b~"],
            groups: [[2, 0, 2, 2, "portal-tg"]],
            trail: "idle",
        }, [
            { done: "a b c", cap: "Normal day", note: "Three healthy instances, one per zone. The group also has ELB health checks on." },
            { act: "user user>alb alb>b b", done: "a c", note: "Requests are spread over the three. This one goes to instance 2." },
            { out: "b", done: "a c", sub: { b: "app hangs" }, note: "The web process on instance 2 hangs. The machine itself is still running." },
            { act: "alb alb>b", out: "b", sub: { b: "1 failed check" }, note: "The ALB calls `/health`. No answer within 5 s. One failure is not enough yet." },
            { act: "alb", out: "b", sub: { b: "unhealthy" }, note: "30 s later it fails again. Two in a row: the target is **unhealthy**." },
            { act: "user user>alb alb>a alb>c a c", out: "b", note: "New requests go only to instances 1 and 3. The portal stays up." },
            { act: "asg asg>b", out: "b", sub: { b: "draining", asg: "sees ELB result" }, note: "The group sees the ALB verdict at its next check. It drains instance 2, then terminates it." },
            { act: "asg asg>b", cmp: "b", sub: { b: "launching", asg: "desired 3" }, label: { b: "Instance 4" }, note: "Desired is still 3 but only 2 are left. The group launches a new instance from the launch template, in AZ 1b." },
            { cmp: "b", done: "a c", sub: { b: "booting", asg: "grace period" }, note: "The new instance boots. The grace period stops the group from judging it too early." },
            { act: "alb alb>b", cmp: "b", sub: { b: "first check OK" }, note: "The new target passes one health check. That is enough to receive requests." },
            { act: "user user>alb alb>b", done: "a b c", sub: { b: "AZ 1b", asg: "desired 3" }, cap: "Healed", note: "Three healthy instances again, and nobody was woken up." },
        ]),
    };

    VIZ["t10-q-health"] = {
        title: "A hung instance under two health check settings",
        legend: legend("act:this step", "done:healthy", "out:broken or refused", "cmp:starting"),
        options: [
            { value: "ec2", label: "EC2 checks only" },
            { value: "elb", label: "ELB checks on" },
        ],
        build(opt = "ec2") {
            const rows = (two, alb, group, note) => ({
                rows: { Instances: [["i1 ok", "done"], two, ["i3 ok", "done"]], "ALB says": [alb], "Group does": [group] },
                note,
            });
            if (opt === "ec2") {
                return rowSteps([
                    rows(["i2 ok", "done"], "3 healthy", "watches EC2", "The group's health check type is `EC2`."),
                    rows(["i2 hung", "out"], "3 healthy", "watches EC2", "The web process on instance 2 hangs. The EC2 instance is still `running`."),
                    rows(["i2 hung", "out"], ["2 healthy", "act"], "watches EC2", "After two failed checks the ALB stops sending requests to instance 2."),
                    rows(["i2 hung", "out"], "2 healthy", ["running: fine", "act"], "The group asks EC2 only. The machine is running and passes its status checks."),
                    rows(["i2 hung", "out"], "2 healthy", ["does nothing", "out"], "Hours pass. Two servers do the work of three, and you pay for three."),
                    rows(["i2 hung", "out"], ["ignored", "out"], ["does nothing", "out"], "<b>Conclusion.</b> The ALB knows the instance is broken, but the group never listens to the ALB."),
                ]);
            }
            return rowSteps([
                rows(["i2 ok", "done"], "3 healthy", "watches EC2+ELB", "ELB health checks are on, with a 300 s grace period."),
                rows(["i2 hung", "out"], "3 healthy", "watches EC2+ELB", "The web process on instance 2 hangs."),
                rows(["i2 hung", "out"], ["2 healthy", "act"], "watches EC2+ELB", "After two failed checks the ALB stops sending requests to instance 2."),
                rows(["i2 draining", "out"], "2 healthy", ["mark unhealthy", "act"], "At its next check the group sees the ALB result and marks instance 2 unhealthy."),
                rows(["i4 starting", "cmp"], "2 healthy", ["launch 1", "act"], "Instance 2 is terminated and a new one is launched from the template."),
                rows(["i4 ok", "done"], ["3 healthy", "done"], ["desired 3 met", "done"], "<b>Conclusion.</b> With ELB checks on, a hung app is treated like a dead server and replaced."),
            ]);
        },
    };

    VIZ["t10-q-sessions"] = {
        title: "Merchant M-1042 signs in, then clicks again",
        legend: legend("act:this step", "done:works", "out:fails", "cmp:holds the session"),
        options: [
            { value: "sticky", label: "Sticky sessions" },
            { value: "shared", label: "Shared session table" },
        ],
        build(opt = "sticky") {
            const spec = (extra) => ({
                nodes: { user: [0, 0.5, "Merchant"], alb: [1, 0.5, "ALB"], a: [2, 0, "Server A"], b: [2, 1, "Server B"], ...extra },
                edges: ["user>alb", "alb>a", "alb>b", ...(extra.db ? ["a>db", "b>db"] : [])],
                trail: "idle",
            });
            if (opt === "sticky") {
                return steps(spec({}), [
                    { cap: "In memory", note: "Each server keeps sessions in its own memory. Stickiness is on." },
                    { act: "user user>alb alb>a a", sub: { a: "stores s-81f2" }, note: "Sign-in goes to server A. The ALB sets a cookie that names that target." },
                    { act: "user user>alb alb>a", done: "a", note: "The next click carries the cookie, so it goes to A again. It works." },
                    { out: "a", sub: { a: "terminated" }, note: "Traffic drops and the group scales in. It happens to remove server A." },
                    { act: "user user>alb alb>b", out: "a", cmp: "b", sub: { b: "no s-81f2" }, note: "The next click goes to server B, which never saw this session." },
                    { out: "a b user", cmp: "", sub: { b: "please sign in" }, cap: "Logged out", note: "Stickiness hides the problem until a server leaves. The session died with it." },
                ]);
            }
            return steps(spec({ db: [3, 0.5, "Session table"] }), [
                { cap: "Outside", note: "Both servers keep sessions in one shared table. No stickiness." },
                { act: "user user>alb alb>a a a>db db", sub: { db: "holds s-81f2" }, note: "Sign-in goes to server A, which writes the session to the table." },
                { act: "user user>alb alb>b b b>db", cmp: "db", note: "The next click goes to server B. B reads the session from the table." },
                { done: "b user db", note: "B knows the merchant and shows the invoices." },
                { out: "a", sub: { a: "terminated" }, done: "db", note: "The group scales in and removes server A. Nothing is lost." },
                { act: "user user>alb alb>b b b>db db", out: "a", cap: "Still signed in", note: "Any server can answer any click, because no server owns the session." },
            ]);
        },
    };

    /* ==== 11. S3: Object Storage */
    VIZ["t11-versions"] = {
        title: "Delete and undelete in a versioned bucket",
        legend: legend("act:this step", "done:kept", "out:hides the object or gone"),
        build: () => {
            const view = (call, stack, answer) => ({ rows: { Call: [call], "Key: photo": stack, Reply: [answer] } });
            const v1 = ["v1 photo", "done"], v2 = ["v2 retake", "done"];
            return rowSteps([
                { ...view("versioning on", ["(empty)"], "-"), note: "The bucket has versioning enabled. The stack shows every entry under one key, newest on the right." },
                { ...view("PutObject", [["v1 photo", "act"]], "200"), note: "The driver uploads the photo. It becomes version `v1`, the current one." },
                { ...view("PutObject", [v1, ["v2 retake", "act"]], "200"), note: "A blurred photo is retaken. `v2` is now current. `v1` is kept and still billed." },
                { ...view("GetObject", [v1, ["v2 retake", "act"]], ["v2 retake", "done"]), note: "A plain read returns the current version." },
                { ...view("DeleteObject", [v1, v2, ["delete marker", "out"]], "204"), note: "A script deletes the key. No bytes are removed: S3 puts a delete marker on top." },
                { ...view("GetObject", [v1, v2, ["delete marker", "out"]], ["404", "out"]), note: "Reads now answer 404, and a normal listing hides the key." },
                { ...view("ListObjectVersions", [["v1 photo", "act"], ["v2 retake", "act"], ["delete marker", "act"]], "3 entries"), note: "Listing versions shows the two photos and the marker, each with a version ID." },
                { ...view("Delete marker", [v1, ["v2 retake", "act"]], "204"), note: "Delete the marker by its version ID. `v2` is on top again." },
                { ...view("GetObject", [v1, v2], ["v2 retake", "done"]), note: "The photo is back." },
                { ...view("Delete v1 by id", [["v1 gone", "out"], v2], "204"), note: "<b>Conclusion.</b> A plain delete can be undone. A delete that names a version ID removes those bytes for good." },
            ]);
        },
    };

    VIZ["t11-q-upload"] = {
        title: "Two ways to get the photo into S3",
        legend: legend("act:this step", "done:finished", "cmp:waiting"),
        options: [
            { value: "server", label: "Through your server" },
            { value: "presigned", label: "Presigned URL" },
        ],
        build(opt = "server") {
            const spec = {
                nodes: { phone: [0, 0.8, "Phone", "DRV-118"], api: [1, 0, "Your API"], s3: [2, 0.8, "S3 bucket", "private"] },
                edges: ["phone>api:", "api>s3:", "phone>s3:"],
            };
            if (opt === "server") {
                return steps(spec, [
                    { hide: "phone>s3", cap: "Start", note: "The phone has a 400 KB photo. The bucket is private." },
                    { act: "phone phone>api", say: { "phone>api": "400 KB" }, note: "The phone sends the whole photo to your API." },
                    { act: "api", sub: { api: "holds photo" }, note: "Your code receives the bytes and keeps them in memory." },
                    { act: "api>s3", cmp: "phone", say: { "api>s3": "400 KB" }, note: "Then your code sends the same bytes again, to S3. The phone waits." },
                    { act: "s3", sub: { s3: "stored" }, note: "S3 stores the object." },
                    { done: "phone api s3 phone>api api>s3", sub: { api: "80 GB / day" }, note: "At peak this path carries 200,000 photos, 80 GB a day, through your compute." },
                    { cap: "Every byte twice", note: "<b>Conclusion.</b> It works, and you can inspect each photo, but your servers do the carrying." },
                ]);
            }
            return steps(spec, [
                { hide: "api>s3", cap: "Start", note: "The phone has a 400 KB photo. The bucket is private." },
                { act: "phone phone>api", say: { "phone>api": "may I?" }, note: "The phone asks for permission to upload. The request is tiny." },
                { act: "api", sub: { api: "signs URL" }, note: "Your code checks the driver and signs a URL: `PUT`, one key, 300 seconds. Signing is local: no call to S3." },
                { act: "phone>api", sub: { phone: "has URL" }, say: { "phone>api": "URL" }, note: "The URL goes back to the phone. It holds no AWS key that the phone could reuse for other objects." },
                { act: "phone phone>s3", say: { "phone>s3": "PUT 400 KB" }, note: "The phone sends the photo straight to S3." },
                { act: "s3", cmp: "phone", sub: { s3: "checks" }, note: "S3 checks the signature, the expiry and the signer's permission." },
                { done: "phone api s3 phone>api phone>s3", sub: { s3: "200 stored" }, note: "The object is stored under the signed key." },
                { cap: "Bytes go direct", note: "<b>Conclusion.</b> Your code only decides who may upload what. S3 carries the data." },
            ]);
        },
    };

    VIZ["t11-q-cost"] = {
        title: "Monthly bill once 18 months of photos are held",
        legend: legend("act:added in this step", "done:counted or in Standard", "cmp:in Glacier Instant"),
        options: [
            { value: "standard", label: "All in Standard" },
            { value: "lifecycle", label: "Move on day 30" },
        ],
        build(opt = "standard") {
            const view = (months, rows) => stackHTML(chipsHTML(months.map((m) => m[0]), Object.fromEntries(months.map((m, i) => [i, m[1]]))), ...rows.map((r) => rowHTML(r[0], [{ t: r[1], c: r[2] }])));
            const block = (n, state) => Array.from({ length: n }, (_, i) => [`m${i + 1}`, state(i)]);
            const newest = block(1, () => "is-act");
            if (opt === "standard") {
                const all = block(18, () => "is-done");
                return [
                    frame(view(newest, [["Held", "480 GB", "is-act"]]), "Month 1: 1,200,000 photos, 480 GB, all in S3 Standard."),
                    frame(view(block(6, (i) => (i === 5 ? "is-act" : "is-done")), [["Held", "2,880 GB", "is-act"]]), "Month 6: six monthly blocks are piled up. Nothing has expired."),
                    frame(view(all, [["Held", "8,640 GB", "is-act"]]), "Month 18: the pile is full. From now on one block expires as one is added."),
                    frame(view(all, [["Held", "8,640 GB", "is-done"], ["Storage", "$198.72", "is-act"]]), "Storage: 8,640 GB x $0.023."),
                    frame(view(all, [["Held", "8,640 GB", "is-done"], ["Storage", "$198.72", "is-done"], ["Uploads", "$6.00", "is-act"]]), "Uploads: 1,200,000 PUT at $0.005 per 1,000."),
                    frame(view(all, [["Storage", "$198.72", "is-done"], ["Uploads", "$6.00", "is-done"], ["Total", "$204.72", "is-act"]]), "<b>Conclusion.</b> $204.72 a month, mostly for photos that nobody opens."),
                ];
            }
            const all = block(18, (i) => (i === 17 ? "is-done" : "is-cmp"));
            return [
                frame(view(newest, [["Standard", "480 GB", "is-act"], ["Glacier IR", "0 GB", ""]]), "Month 1: new photos start in Standard."),
                frame(view([["m1", "is-cmp"], ["m2", "is-act"]], [["Standard", "480 GB", "is-done"], ["Glacier IR", "480 GB", "is-act"]]), "After 30 days the rule moves a block to Glacier Instant Retrieval. The newest block stays."),
                frame(view(all, [["Standard", "480 GB", "is-done"], ["Glacier IR", "8,160 GB", "is-act"]]), "Full pile: one block in Standard, seventeen in Glacier Instant Retrieval."),
                frame(view(all, [["Standard", "$11.04", "is-act"], ["Glacier IR", "$32.64", "is-act"]]), "Storage: 480 x $0.023 and 8,160 x $0.004."),
                frame(view(all, [["Storage", "$43.68", "is-done"], ["Moves", "$24.00", "is-act"]]), "Each photo is moved once: 1,200,000 requests at $0.02 per 1,000."),
                frame(view(all, [["Storage", "$43.68", "is-done"], ["Moves", "$24.00", "is-done"], ["Uploads", "$6.00", "is-act"]]), "Uploads cost the same as before."),
                frame(view(all, [["Total", "$73.68", "is-act"], ["Before", "$204.72", ""]]), "<b>Conclusion.</b> $73.68 instead of $204.72, and an old photo still opens in milliseconds."),
            ];
        },
    };

    /* ==== 12. RDS: Managed Relational Databases */
    VIZ["t12-failover"] = {
        title: "An invoice is written, then the primary database fails",
        legend: legend("act:this step", "done:already happened", "out:failed"),
        build: () => sequence(["Portal", "Primary 1a", "Standby 1b", "Replica"], [
            { from: "Portal", to: "Primary 1a", text: "INSERT invoice", note: "The portal writes an invoice through the endpoint of `kitepost-billing`." },
            { from: "Primary 1a", to: "Standby 1b", text: "copy (sync)", note: "The primary sends the change to the standby **before** it answers." },
            { from: "Standby 1b", to: "Primary 1a", text: "stored", note: "The standby confirms. Now two Availability Zones hold the invoice." },
            { from: "Primary 1a", to: "Portal", text: "committed", note: "Only now does the portal hear that the write succeeded." },
            { from: "Primary 1a", to: "Replica", text: "copy (async)", note: "The replica gets the change afterwards. Until then a report does not see it." },
            { at: "Primary 1a", text: "fails", fail: true, note: "The server of the primary stops responding." },
            { at: "Standby 1b", text: "takes over", note: "RDS points the same endpoint name at the standby. This takes about 60 to 120 seconds." },
            { from: "Portal", to: "Primary 1a", text: "old connection", fail: true, note: "Connections that were open are broken. A cached old address also fails." },
            { from: "Portal", to: "Standby 1b", text: "reconnect", note: "The portal resolves the same name again and reaches the new primary." },
            { from: "Standby 1b", to: "Portal", text: "invoice is there", note: "The committed invoice is present, because the copy was synchronous." },
        ]),
    };

    VIZ["t12-q-reports"] = {
        title: "Where do the month-end reports run?",
        legend: legend("act:this step", "done:working", "out:not possible or overloaded", "cmp:waiting"),
        options: [
            { value: "standby", label: "Use the standby" },
            { value: "replica", label: "Add a read replica" },
        ],
        build(opt = "standby") {
            const nodes = { portal: [0, 0, "Portal"], report: [0, 1, "Reports"], primary: [1.2, 0.5, "Primary", "AZ 1a"] };
            if (opt === "standby") {
                return steps({
                    nodes: { ...nodes, standby: [2.4, 0.5, "Standby", "AZ 1b"] },
                    edges: ["portal>primary:pages", "report>primary:endpoint", "primary>standby:sync"],
                }, [
                    { hide: "report>primary", cap: "Multi-AZ", note: "The database has a primary and a synchronous standby." },
                    { act: "portal portal>primary primary>standby", note: "The portal reads and writes on the primary. Changes flow to the standby." },
                    { act: "report", cmp: "standby", sub: { report: "use standby?" }, note: "Tomas wants the reports to query the standby." },
                    { out: "standby", sub: { standby: "no endpoint" }, note: "The standby has no endpoint and serves no reads." },
                    { act: "report report>primary", sub: { report: "use primary" }, note: "The only endpoint leads to the primary, so the reports go there." },
                    { out: "primary", cmp: "portal", sub: { primary: "CPU high" }, note: "<b>Conclusion.</b> Reports and shipment pages still share one server. Nothing improved." },
                ]);
            }
            return steps({
                nodes: { ...nodes, report: [0, 1, "Reports"], primary: [1.2, 0, "Primary", "AZ 1a"], replica: [2.4, 1, "Replica", "read only"] },
                edges: ["portal>primary:pages", "report>primary:SELECT", "report>replica:SELECT", "primary>replica:async"],
            }, [
                { hide: "replica primary>replica report>replica", cap: "Today", sub: { primary: "CPU high" }, out: "primary", note: "One server does both jobs, and it is too busy on the last day of the month." },
                { act: "replica", sub: { replica: "creating" }, note: "RDS takes a snapshot and builds a replica from it." },
                { act: "primary>replica", sub: { replica: "read only" }, note: "New changes follow from the primary, asynchronously." },
                { hide: "report>primary", act: "report report>replica", note: "The report job switches to the replica's own endpoint. It no longer connects to the primary." },
                { done: "portal primary portal>primary", sub: { primary: "CPU normal" }, note: "The portal keeps the primary, which now has room." },
                { cmp: "replica", sub: { replica: "lag: seconds" }, note: "<b>Conclusion.</b> Reports run apart from the portal. They may be a little behind, so watch `ReplicaLag`." },
            ]);
        },
    };

    VIZ["t12-q-restore"] = {
        title: "Recovering from a delete at 10:00",
        legend: legend("act:this step", "done:recovered", "out:lost"),
        options: [
            { value: "snapshot", label: "Last night's snapshot" },
            { value: "pitr", label: "Restore to 09:59" },
        ],
        build(opt = "snapshot") {
            const view = (marks, line, rows) => stackHTML(
                timelineHTML(640, [{ label: "production", marks }, { label: "new copy", marks: rows }],
                    [{ at: 0.1, label: "03:00" }, { at: 0.55, label: "09:59" }, { at: 0.75, label: "10:00" }], line));
            const snap = { at: 0.05, width: 0.1, label: "snap", state: "n-done" };
            const writes = { at: 0.17, width: 0.55, label: "writes", state: "n-idle" };
            const bad = { at: 0.765, width: 0.14, label: "DELETE", state: "n-out" };
            if (opt === "snapshot") {
                return [
                    frame(view([snap], 0.1, []), "The daily backup ran at 03:00."),
                    frame(view([snap, writes], 0.55, []), "The business writes shipments and invoices all morning."),
                    frame(view([snap, writes, bad], 0.75, []), "At 10:00 the script deletes invoices."),
                    frame(view([snap, writes, bad], 0.1, []), "The only snapshot to hand is the one from 03:00."),
                    frame(view([snap, writes, bad], 0.75, [{ at: 0.08, width: 0.2, label: "03:00 data", state: "n-act" }]), "Restoring the snapshot builds a new instance with the 03:00 data."),
                    frame(view([snap, { ...writes, state: "n-out" }, bad], 0.75, [{ at: 0.08, width: 0.2, label: "03:00 data", state: "n-act" }]), "<b>Conclusion.</b> Seven hours of writes are not in the copy. Billing allows only 15 minutes of loss."),
                ];
            }
            const copy = { at: 0.05, width: 0.1, label: "snap", state: "n-act" };
            const replay = { at: 0.17, width: 0.38, label: "replay logs", state: "n-act" };
            return [
                frame(view([snap, writes, bad], 0.75, []), "The delete happened at 10:00. Logs have been shipped every 5 minutes."),
                frame(view([snap, writes, bad], 0.55, []), "Choose the restore time: 09:59, just before the script."),
                frame(view([snap, writes, bad], 0.1, [copy]), "RDS starts a new instance from the 03:00 snapshot."),
                frame(view([snap, writes, bad], 0.55, [{ ...copy, state: "n-done" }, replay]), "It replays the logged changes up to 09:59 and stops there."),
                frame(view([snap, writes, bad], 0.75, [{ ...copy, state: "n-done" }, { ...replay, label: "09:59 data", state: "n-done" }]), "Production keeps running beside the copy. You copy the deleted invoices back."),
                frame(view([snap, writes, { ...bad, label: "repaired", state: "n-done" }], 0.75, [{ ...copy, state: "n-idle" }, { ...replay, label: "delete me", state: "n-idle" }]), "<b>Conclusion.</b> The invoices are back and later work is untouched. Delete the copy to stop paying for it."),
            ];
        },
    };

    /* ==== 13. DynamoDB Basics */
    VIZ["t13-day"] = {
        title: "One parcel arrives in the Parcels table, then is read",
        legend: legend("act:written or read now", "done:stored", "out:read for nothing", "cmp:other parcel"),
        build: () => {
            const meta = "META", up = "SCAN#14:40", pit = "SCAN#21:15", cmh = "SCAN#05:48";
            const other = [["META", "cmp"], ["SCAN#09:00", "cmp"]];
            const view = (first, second, call, note) => ({ rows: { Call: [call], "KP-7F3K9Q": first, "KP-2M8XTD": second }, note });
            return rowSteps([
                view([], other, "none yet", "Each row is one item collection: all items with one partition key. Another parcel is already there."),
                view([[meta, "act"]], other, "PutItem", "The shop creates the shipment. `PutItem` writes the summary with `sk = META`."),
                view([[meta, "done"], [up, "act"]], other, "PutItem", "The first scan adds one more item. The sort key holds the time."),
                view([[meta, "done"], [up, "done"], [cmh, "act"]], other, "PutItem", "A scan from the next morning arrives early. It gets its place by time."),
                view([[meta, "done"], [up, "done"], [pit, "act"], [cmh, "done"]], other, "PutItem", "An older scan arrives late. DynamoDB still keeps the items sorted by `sk`."),
                view([[meta, "act"], [up, "done"], [pit, "done"], [cmh, "done"]], other, "UpdateItem", "`UpdateItem` changes the status in the summary. The other items stay as they are."),
                view([[meta, "act"], [up, "done"], [pit, "done"], [cmh, "done"]], other, "GetItem META", "`GetItem` with the full key reads exactly one item."),
                view([[meta, "act"], [up, "act"], [pit, "act"], [cmh, "act"]], other, "Query", "`Query` for `KP-7F3K9Q` reads one collection, in sort order. The other parcel is not touched."),
                view([[meta, "done"], [up, "act"], [pit, "act"], [cmh, "act"]], other, "Query SCAN#", "`begins_with(sk, \"SCAN#\")` narrows the query to the scans only."),
                view([[meta, "act"], [up, "act"], [pit, "act"], [cmh, "act"]], [["META", "out"], ["SCAN#09:00", "out"]], "Scan", "A `Scan` reads every item of every parcel, even when a filter keeps only one parcel."),
                view([[meta, "done"], [up, "done"], [pit, "done"], [cmh, "done"]], other, "done", "<b>Conclusion.</b> Name the partition key and you read only what you need. Without it you read the whole table."),
            ]);
        },
    };

    VIZ["t13-q-history"] = {
        title: "Finding the items of KP-7F3K9Q",
        legend: legend("act:being read", "done:part of the answer", "out:read, then thrown away"),
        options: [{ value: "scan", label: "Scan and filter" }, { value: "query", label: "Query" }],
        build(opt = "scan") {
            const mine = (s) => ["META", "S1", "S2", "S3", "S4", "S5"].map((t) => (s ? [t, s] : t));
            const his = (s) => ["META", "S1"].map((t) => (s ? [t, s] : t));
            const view = (a, b, read, kept, note, extra) => ({ rows: { "KP-7F3K9Q": a, "KP-2M8XTD": b, "items read": [String(read)], returned: [String(kept)], ...extra }, note });
            if (opt === "scan") {
                return rowSteps([
                    view(mine(), his(), 0, 0, "The table holds 8 items of two parcels. We want the 6 items of `KP-7F3K9Q`."),
                    view(mine("act"), his(), 6, 0, "`Scan` has no key to go to. It starts reading items, here these six."),
                    view(mine("done"), his(), 6, 6, "The filter keeps them. It runs after the read."),
                    view(mine("done"), his("act"), 8, 6, "The scan goes on and reads the other parcel too."),
                    view(mine("done"), his("out"), 8, 6, "The filter throws those two away. They were read and paid for."),
                    view(mine("done"), his("out"), 8, 6, "<b>Conclusion.</b> 8 read for 6 returned. With 30 days of parcels it is about 10.8 million read for the same 6.", { "after 30 days": [["10.8 million read", "out"], ["6 returned", "done"]] }),
                ]);
            }
            return rowSteps([
                view(mine(), his(), 0, 0, "The same 8 items. This time the request names the partition key."),
                view(mine("cmp"), his(), 0, 0, "DynamoDB hashes `KP-7F3K9Q` and goes to the partition that holds it."),
                view(mine("act"), his(), 6, 0, "It reads the collection in sort key order: `META`, then the scans."),
                view(mine("done"), his(), 6, 6, "All six are the answer. The other parcel was never touched."),
                view(mine("done"), his(), 6, 6, "The items add up to about 6 KB, rounded up to 8 KB: 1 read unit, eventually consistent.", { "read units": [["6 KB", "act"], ["1 unit", "done"]] }),
                view(mine("done"), his(), 6, 6, "<b>Conclusion.</b> 6 read, 6 returned, and it stays that way however large the table grows.", { "after 30 days": [["6 read", "done"], ["6 returned", "done"]] }),
            ]);
        },
    };

    VIZ["t13-q-late"] = {
        title: "A scan from the morning arrives after the delivery",
        legend: legend("act:this step", "done:correct", "out:wrong or refused"),
        options: [{ value: "plain", label: "No condition" }, { value: "cond", label: "With condition" }],
        build(opt = "plain") {
            const code = opt === "plain"
                ? ["UpdateItem META", "SET status, lastScanAt"]
                : ["UpdateItem META", "SET status, lastScanAt", "IF lastScanAt < new time"];
            const view = (arrives, status, at, line, state, pill) => withCode(
                stackHTML(rowHTML("arrives", [arrives]), rowHTML("status", [status]), rowHTML("lastScanAt", [at])),
                code, line === null ? {} : { [line]: state || "act" }, "scan-ingest", pill);
            const late = { t: "AT_DEPOT 05:48", c: "is-act" };
            const first = [
                frame(view({ t: "nothing", c: "is-ghost" }, "OUT_FOR_DELIVERY", "12:05", null), "The parcel is out for delivery. One older scan is still stuck in a van."),
                frame(view({ t: "DELIVERED 16:31", c: "is-act" }, "OUT_FOR_DELIVERY", "12:05", 0), "The delivery scan arrives first."),
                frame(view({ t: "DELIVERED 16:31", c: "is-done" }, { t: "DELIVERED", c: "is-done" }, "16:31", 1, "done"), "The summary now says `DELIVERED` at 16:31."),
                frame(view(late, { t: "DELIVERED", c: "is-done" }, "16:31", 0), "Now the late scan arrives. It happened at 05:48 in the morning."),
            ];
            if (opt === "plain") {
                return first.concat([
                    frame(view(late, { t: "AT_DEPOT", c: "is-out" }, "05:48", 1, "out", ["overwritten", "out"]), "Nothing checks the time, so the older value replaces the newer one."),
                    frame(view({ t: "done", c: "is-ghost" }, { t: "AT_DEPOT", c: "is-out" }, "05:48", null), "<b>Conclusion.</b> The customer sees a delivered parcel back at the depot. Arrival order is not event order."),
                ]);
            }
            return first.concat([
                frame(view(late, "DELIVERED", { t: "16:31", c: "is-cmp" }, 2), "DynamoDB compares first: is 16:31 earlier than 05:48 of the same day?"),
                frame(view({ t: "AT_DEPOT 05:48", c: "is-out" }, { t: "DELIVERED", c: "is-done" }, "16:31", 2, "out", ["refused", "out"]), "No. The write is refused with `ConditionalCheckFailedException` and nothing changes."),
                frame(view({ t: "done", c: "is-ghost" }, { t: "DELIVERED", c: "is-done" }, "16:31", null), "<b>Conclusion.</b> Check and write are one step, so the summary only ever moves forward in time."),
            ]);
        },
    };

    /* ==== 14. Lambda: Functions Without Servers */
    VIZ["t14-cold-warm"] = {
        title: "Three lookups reach get-parcel: cold, warm, and two at once",
        legend: legend("act:working now", "done:set up and free", "cmp:being set up"),
        build: () => steps({
            nodes: { api: [0, 0.5, "HTTP API", "no request"], a: [1.4, 0, "Environment A", "not created"], b: [1.4, 1, "Environment B", "not created"] },
            edges: ["api>a", "api>b"],
            px: 220,
            trail: "idle",
        }, [
            { ghost: "a b", cap: "Start", note: "No environment exists yet. `get-parcel` has not been called for a while." },
            { act: "api api>a", cmp: "a", sub: { api: "lookup 1", a: "Init runs" }, cap: "Cold start", note: "Lookup 1 arrives. Lambda creates environment A: fetch the code, start Node.js, run the code outside the handler." },
            { act: "a", sub: { a: "handler runs" }, note: "Only now does the handler run. This caller waited for the set-up and the work." },
            { done: "a", sub: { api: "answered", a: "free, frozen" }, note: "The answer goes back. A is frozen, with its DynamoDB client still in memory." },
            { act: "api api>a a", sub: { api: "lookup 2", a: "handler runs" }, cap: "Warm call", note: "Lookup 2 finds A free. The handler runs at once: no Init." },
            { act: "api api>a a", sub: { api: "lookups 3 + 4", a: "busy: 3" }, note: "Lookups 3 and 4 arrive together. A takes lookup 3. It handles only one request at a time." },
            { act: "api api>b", cmp: "b", sub: { b: "Init runs" }, cap: "Cold start", note: "Lookup 4 needs a second environment, so it gets a cold start, although A is warm." },
            { done: "a b", sub: { api: "all answered", a: "free", b: "free" }, note: "<b>Conclusion.</b> Cold starts happen when there is no free environment: the first call, and each new level of parallel calls." },
        ]),
    };

    VIZ["t14-q-batch"] = {
        title: "A batch of three scans, msg-2 is broken",
        legend: legend("act:being handled", "done:saved and deleted", "out:failed or lost", "cmp:hidden while handled"),
        options: [
            { value: "swallow", label: "Catch and carry on" },
            { value: "report", label: "Report the failure" },
        ],
        build(opt = "swallow") {
            const view = (queue, handler, table) => ({ Queue: queue, Handler: handler, "Parcels table": table });
            const all = (state) => [["msg-1", state], ["msg-2", state], ["msg-3", state]];
            const start = [
                { rows: view(["msg-1", "msg-2", "msg-3"], [], []), note: "Three messages wait in `scan-events`. `msg-2` is not valid JSON." },
                { rows: view(all("cmp"), ["batch of 3"], []), note: "Lambda reads them and calls the handler once. The messages are hidden, not deleted." },
                { rows: view(all("cmp"), [["msg-1", "act"]], [["KP-7F3K9Q", "done"]]), note: "`msg-1` is read and saved." },
                { rows: view(all("cmp"), [["msg-2", "out"]], [["KP-7F3K9Q", "done"]]), note: "`msg-2` throws `SyntaxError`. Nothing can be saved for it." },
                { rows: view(all("cmp"), [["msg-3", "act"]], [["KP-7F3K9Q", "done"], ["KP-2M8XTD", "done"]]), note: "The loop goes on, and `msg-3` is saved." },
            ];
            const table = [["KP-7F3K9Q", "done"], ["KP-2M8XTD", "done"]];
            if (opt === "swallow") {
                return rowSteps([...start,
                    { rows: view(all("cmp"), [["returns nothing", "act"]], table), note: "The handler finishes without an error. For Lambda this means: all three succeeded." },
                    { rows: view([["msg-1", "done"], ["msg-2", "out"], ["msg-3", "done"]], [], table), note: "<b>Conclusion.</b> All three messages are deleted. The scan in `msg-2` is lost, and no queue holds a copy." },
                ]);
            }
            return rowSteps([...start,
                { rows: view(all("cmp"), [["failures: msg-2", "act"]], table), note: "The handler returns `batchItemFailures` with the id `msg-2`." },
                { rows: view([["msg-1", "done"], ["msg-2", "cmp"], ["msg-3", "done"]], [], table), note: "Lambda deletes `msg-1` and `msg-3`. `msg-2` stays in the queue and stays hidden for a while." },
                { rows: view([["msg-2", "act"]], [], table), note: "<b>Conclusion.</b> Only `msg-2` returns. After too many tries the queue moves it to `scan-events-dlq`, where you can read it." },
            ]);
        },
    };

    VIZ["t14-q-timeout"] = {
        title: "Building one label, on a 5-second scale",
        legend: legend("act:running", "done:finished in time", "out:stopped by the timeout"),
        options: [
            { value: "timeout", label: "Only raise the timeout" },
            { value: "memory", label: "More memory too" },
        ],
        build(opt = "timeout") {
            const axisMarks = [{ at: 0, label: "0 s" }, { at: 0.6, label: "3 s" }, { at: 1, label: "5 s" }];
            const view = (memory, timeout, seconds, state, text, now) => stackHTML(
                chipsHTML([`${memory} MB`, `timeout ${timeout} s`]),
                timelineHTML(600, [{ label: "label", marks: [{ at: 0, width: Math.max(seconds / 5, 0.01), label: text, state }] }], axisMarks, now));
            const before = [
                frame(view("128", 3, 0.1, "n-act", "", 0), "`label-maker` has the defaults: 128 MB and a 3-second timeout."),
                frame(view("128", 3, 1.5, "n-act", "building PDF", 0.3), "The handler starts to build the PDF. At 128 MB it has about 7% of a vCPU."),
                frame(view("128", 3, 3, "n-out", "stopped at 3 s", 0.6), "After 3 seconds Lambda stops the run: `Status: timeout`. No label is produced."),
            ];
            if (opt === "timeout") {
                return [...before,
                    frame(view("128", 10, 0.1, "n-act", "", 0), "Change one setting: the timeout becomes 10 seconds."),
                    frame(view("128", 10, 3, "n-act", "still building", 0.6), "At 3 seconds the run is not stopped any more."),
                    frame(view("128", 10, 4.2, "n-done", "done at 4.2 s", 0.84), "<b>Conclusion.</b> The label is built, but the merchant waits 4.2 s. The function is still starved of CPU."),
                ];
            }
            return [...before,
                frame(view("1,024", 10, 0.1, "n-act", "", 0), "Raise memory to 1,024 MB, about 58% of a vCPU. Set the timeout to 10 seconds."),
                frame(view("1,024", 10, 0.3, "n-act", "", 0.06), "The same code now has eight times the CPU."),
                frame(view("1,024", 10, 0.6, "n-done", "0.6 s", 0.12), "<b>Conclusion.</b> Done in 0.6 s, 7 times faster. At 1.2 million labels a month the duration cost goes from $10.50 to $12.00."),
            ];
        },
    };

    /* ==== 15. SQS and SNS: Queues and Notifications */
    VIZ["t15-lifecycle"] = {
        title: "One scan of KP-7F3K9Q goes through scan-events while a worker crashes",
        legend: legend("act:this step", "cmp:hidden, in flight", "done:finished", "out:failed"),
        build: () => rowSteps([
            { rows: { "Visible": [], "In flight": [], "Worker A": ["idle"], "Worker B": ["idle"] }, note: "The queue is empty and two workers are ready. The visibility timeout is 60 seconds." },
            { rows: { "Visible": [["scan KP-7F3K9Q", "act"]], "In flight": [], "Worker A": ["idle"], "Worker B": ["idle"] }, note: "A scanner sends the scan. SQS stores it and confirms. The scanner is done." },
            { rows: { "Visible": [], "In flight": [["hidden 60 s", "cmp"]], "Worker A": [["receive #1", "act"]], "Worker B": ["idle"] }, note: "Worker A receives it. The message stays in the queue but nobody else can see it." },
            { rows: { "Visible": [], "In flight": [["hidden 40 s", "cmp"]], "Worker A": [["writing…", "act"]], "Worker B": [["gets nothing", "cmp"]] }, note: "Worker B asks too and gets nothing: the only message is hidden." },
            { rows: { "Visible": [], "In flight": [["hidden 25 s", "cmp"]], "Worker A": [["crashed", "out"]], "Worker B": ["idle"] }, note: "Worker A crashes. It never deletes the message." },
            { rows: { "Visible": [["scan KP-7F3K9Q", "act"]], "In flight": [], "Worker A": [["crashed", "out"]], "Worker B": ["idle"] }, note: "The 60 seconds end. The message is visible again. Nothing was lost." },
            { rows: { "Visible": [], "In flight": [["hidden 60 s", "cmp"]], "Worker A": [["crashed", "out"]], "Worker B": [["receive #2", "act"]] }, note: "Worker B receives it. The receive count is now 2, and the receipt handle is new." },
            { rows: { "Visible": [], "In flight": [["hidden 50 s", "cmp"]], "Worker A": [["crashed", "out"]], "Worker B": [["item written", "done"]] }, note: "Worker B writes the scan item. Writing the same item twice would do no harm." },
            { rows: { "Visible": [], "In flight": [], "Worker A": [["crashed", "out"]], "Worker B": [["DeleteMessage", "done"]] }, note: "Only now it deletes the message, with the newest receipt handle." },
            { rows: { "Visible": [], "In flight": [], "Worker A": [["crashed", "out"]], "Worker B": [["done", "done"]] }, note: "<b>Conclusion.</b> Delete after the work. A crash then costs a delay and a repeat, not a lost message." },
        ]),
    };

    VIZ["t15-q-twice"] = {
        title: "A 45-second job and a visibility timeout",
        legend: legend("act:this step", "cmp:hidden", "done:done right", "out:wrong"),
        options: [
            { value: "timeout", label: "Longer timeout" },
            { value: "idempotent", label: "Safe to repeat" },
        ],
        build(opt = "timeout") {
            const row = (time, queue, a, b, sentList) => ({ "Time": [time], "Queue": [queue], "Worker A": [a], "Worker B": [b], "Recipient got": sentList });
            if (opt === "timeout") {
                return rowSteps([
                    { rows: row("0 s", ["1 message", "act"], "idle", "idle", []), note: "One message waits. The timeout is now 60 seconds, above the slowest run of 45." },
                    { rows: row("0 s", ["hidden to 60 s", "cmp"], ["receive #1", "act"], "idle", []), note: "Worker A receives it. The message is hidden until second 60." },
                    { rows: row("30 s", ["hidden to 60 s", "cmp"], ["still working", "act"], ["gets nothing", "cmp"], []), note: "At 30 seconds the old setting would have released it. Now worker B gets nothing." },
                    { rows: row("45 s", ["hidden to 60 s", "cmp"], ["sends text", "act"], "idle", [["1 text", "done"]]), note: "Worker A finishes and the recipient gets the message." },
                    { rows: row("45 s", ["empty", "done"], ["delete", "done"], "idle", [["1 text", "done"]]), note: "A deletes the message. It cannot come back through this path." },
                    { rows: row("later", ["empty", "done"], ["done", "done"], "idle", [["1 text", "done"]]), note: "<b>Conclusion.</b> The early retry is gone. A rare duplicate from SQS itself is still possible, and a crash now waits up to 60 s." },
                ]);
            }
            return rowSteps([
                { rows: row("0 s", ["1 message", "act"], "idle", "idle", []), note: "The timeout stays at 30 seconds. The worker now keeps a list of parcels already told." },
                { rows: row("0 s", ["hidden to 30 s", "cmp"], ["writes marker", "act"], "idle", []), note: "A receives the message and writes the marker `delivered#KP-7F3K9Q` with a condition. It succeeds." },
                { rows: row("30 s", ["visible again", "act"], ["still sending", "act"], "idle", []), note: "The job is slow and the message reappears, exactly as before." },
                { rows: row("30 s", ["hidden to 60 s", "cmp"], ["still sending", "act"], ["marker exists", "out"], []), note: "B receives it and tries the same write. The condition fails: `ConditionalCheckFailedException`." },
                { rows: row("31 s", ["empty", "done"], ["still sending", "act"], ["skip, delete", "done"], []), note: "B sends nothing and deletes the message. The marker only shows that A took the job, not that the text went out." },
                { rows: row("45 s", ["empty", "done"], ["sends text", "done"], "idle", [["1 text", "done"]]), note: "<b>Conclusion.</b> A finishes; one text. But had A failed after B deleted the message, nobody would send it. Use a longer timeout as well." },
            ]);
        },
    };

    VIZ["t15-q-fanout"] = {
        title: "A delivered parcel reaches three teams",
        legend: legend("act:this step", "done:received", "out:failed or blocked"),
        options: [
            { value: "chain", label: "Call each in turn" },
            { value: "topic", label: "Topic and queues" },
        ],
        build(opt = "chain") {
            if (opt === "chain") {
                return steps({
                    nodes: { fn: [0, 1, "Function"], billing: [1, 0, "Billing"], notify: [1, 1, "Notify"], oakline: [1, 2, "Oakline"] },
                    edges: ["fn>billing:1st", "fn>notify:2nd", "fn>oakline:3rd"],
                }, [
                    { note: "The function calls three teams one after the other." },
                    { act: "fn fn>billing billing", note: "Billing is called first and adds the parcel to the invoice." },
                    { act: "fn fn>notify", out: "notify", sub: { notify: "timeout" }, note: "The notify call times out. The function fails here." },
                    { cmp: "oakline", sub: { oakline: "not called" }, note: "Oakline was never called, although nothing is wrong with it." },
                    { act: "fn fn>billing billing", sub: { billing: "called twice" }, note: "The retry starts from the top and calls billing again." },
                    { out: "oakline notify", sub: { oakline: "still waiting" }, note: "<b>Conclusion.</b> One broken team blocks the others and makes earlier work repeat." },
                ]);
            }
            return steps({
                nodes: { fn: [0, 1, "Function"], topic: [1, 1, "Topic", "parcel-delivered"], billing: [2.1, 0, "Billing queue"], notify: [2.1, 1, "Notify queue"], oakline: [2.1, 2, "Oakline queue", "M-1042 only"] },
                edges: ["fn>topic:publish", "topic>billing", "topic>notify", "topic>oakline"],
                px: 190,
            }, [
                { note: "The function knows only the topic. Each team has its own queue." },
                { act: "fn fn>topic topic", note: "It publishes `KP-7F3K9Q` with the attribute `merchantId` = `M-1042`." },
                { act: "topic>billing billing topic>notify notify topic>oakline oakline", note: "SNS pushes a copy to all three. The Oakline filter matches `M-1042`." },
                { out: "notify", sub: { notify: "workers down" }, note: "The notify workers are down. Their message waits in their queue." },
                { done: "billing oakline", sub: { billing: "handled", oakline: "handled" }, note: "Billing and Oakline handle their copies without noticing." },
                { act: "fn fn>topic topic", sub: { topic: "KP-2M8XTD" }, note: "Next, `KP-2M8XTD` of merchant `M-0077` is published." },
                { act: "topic>billing billing topic>notify notify", cmp: "oakline", sub: { billing: "gets it", oakline: "filtered out" }, note: "Billing and notify get it. The Oakline subscription filters it out." },
                { done: "billing notify fn topic", sub: { notify: "catches up" }, note: "<b>Conclusion.</b> Each team fails and recovers alone, and the producer never changes." },
            ]);
        },
    };

    /* ==== 16. Route 53 and CloudFront Basics */
    VIZ["t16-first-visit"] = {
        title: "Two visitors open track.kitepost.example",
        legend: legend("act:working now", "done:finished", "cmp:waiting"),
        build: () => steps({
            nodes: {
                one: [0, 0.5, "Visitor 1"], two: [0, 2, "Visitor 2"], dns: [1, 0, "Resolver"], r53: [2, 0, "Route 53"],
                edge: [1, 1.3, "Edge"], reg: [2, 1.3, "Regional", "cache"], s3: [3, 1.3, "S3 bucket"],
            },
            edges: ["one>dns:ask", "dns>r53:query", "one>edge:GET", "two>edge:GET", "edge>reg:miss", "reg>s3:miss"],
        }, [
            { cap: "Start", note: "The files are in a private bucket in `us-east-1`. No edge holds a copy yet." },
            { act: "one one>dns dns", note: "Visitor 1's browser asks its resolver for the address of `track.kitepost.example`." },
            { act: "dns>r53 r53", note: "The resolver has no answer yet. In the end it asks Route 53, which answers the alias with CloudFront addresses." },
            { act: "one>edge edge", done: "r53", sub: { dns: "cached", edge: "no copy" }, note: "The browser sends `GET /` to the edge near the visitor, not to Route 53." },
            { act: "edge>reg reg", cmp: "one", note: "Miss at the edge, so it asks the larger regional edge cache. That misses too." },
            { act: "reg>s3 s3", cmp: "one", note: "Only now is S3 asked. CloudFront signs the request (OAC)." },
            { done: "s3 reg", act: "edge", sub: { reg: "has copy", edge: "has copy" }, note: "The file travels back and both caches keep a copy. Visitor 1 gets the page." },
            { act: "two two>edge", done: "one", cmp: "edge", note: "Visitor 2, in the same city, asks for the same page." },
            { done: "two two>edge edge", sub: { edge: "Hit" }, cap: "Hit", note: "The edge answers at once. The regional cache and S3 are not asked." },
        ]),
    };

    VIZ["t16-q-stale"] = {
        title: "A deploy of the tracking site",
        legend: legend("act:this step", "done:new version", "out:old version", "cmp:waiting"),
        options: [{ value: "invalidate", label: "Invalidate all" }, { value: "version", label: "Version names" }],
        build(opt = "invalidate") {
            const view = (s3, edge, browser, note) => frame(stackHTML(rowHTML("S3 bucket", s3), rowHTML("Edge cache", edge), rowHTML("Browser", browser)), note);
            const oldJs = { t: "app.js old", c: "is-out" }, newJs = { t: "app.js new", c: "is-done" };
            const none = [{ t: "empty", c: "is-ghost" }];
            if (opt === "invalidate") {
                return [
                    view([oldJs], [oldJs], [oldJs], "Before the deploy, all three hold the old `app.js`."),
                    view([{ t: "app.js new", c: "is-act" }], [oldJs], [oldJs], "Tomas uploads the new file under the same name."),
                    view([newJs], [{ t: "app.js old", c: "is-act" }], [oldJs], "The edge copy is still fresh by its TTL, so it keeps serving the old file."),
                    view([newJs], [{ t: "invalidate /*", c: "is-act" }], [oldJs], "An invalidation tells CloudFront to drop its copies."),
                    view([newJs], none, [oldJs], "The edge is empty. The browser may still use its own saved copy."),
                    view([newJs], [{ t: "app.js new", c: "is-act" }], [{ t: "app.js old", c: "is-cmp" }], "The next request that reaches the edge is a miss and brings in the new file."),
                    view([newJs], [newJs], [{ t: "app.js old", c: "is-out" }], "<b>Conclusion.</b> The edge is right again, but a browser with a saved copy can still show the old one."),
                ];
            }
            const v1 = { t: "app.1a2b.js", c: "is-out" }, v2 = { t: "app.3f9c.js", c: "is-done" };
            const i1 = { t: "index → 1a2b", c: "is-out" }, i2 = { t: "index → 3f9c", c: "is-done" };
            return [
                view([i1, v1], [i1, v1], [i1, v1], "Before the deploy, `index.html` names `app.1a2b.js`."),
                view([i1, v1, { t: "app.3f9c.js", c: "is-act" }], [i1, v1], [i1, v1], "First upload the new script under a new name. Nothing old changes."),
                view([{ t: "index → 3f9c", c: "is-act" }, v1, v2], [i1, v1], [i1, v1], "Then upload `index.html`, with `max-age=60`, pointing at the new name."),
                view([i2, v1, v2], [{ t: "index expired", c: "is-act" }, v1], [{ t: "index expired", c: "is-act" }, v1], "Within a minute the saved `index.html` expires."),
                view([i2, v1, v2], [{ t: "index → 3f9c", c: "is-act" }, v1], [{ t: "index → 3f9c", c: "is-act" }, v1], "The new page is fetched and asks for `app.3f9c.js`."),
                view([i2, v1, v2], [i2, v2], [{ t: "index → 3f9c", c: "is-done" }, { t: "app.3f9c.js", c: "is-act" }], "Nobody has a copy of that name, so it is a miss and comes from S3."),
                view([i2, v1, v2], [i2, v2], [i2, v2], "<b>Conclusion.</b> Every cache ends up right with no invalidation, because the new name was never cached."),
            ];
        },
    };

    VIZ["t16-q-failover"] = {
        title: "portal-alb fails at second 0 (check every 30 s, threshold 3)",
        legend: legend("act:this step", "done:healthy", "out:failed", "cmp:old answer"),
        build: () => {
            const view = (time, primary, checks, route, cache, note) => frame(stackHTML(rowHTML("Time", [time]), rowHTML("portal-alb", [primary]), rowHTML("Failed checks", checks), rowHTML("Route 53 gives", [route]), rowHTML("Resolver holds", [cache])), note);
            const ok = { t: "healthy", c: "is-done" }, bad = { t: "failing", c: "is-out" };
            const alb = { t: "portal-alb", c: "is-done" }, page = { t: "backup page", c: "is-done" };
            const old = { t: "portal-alb", c: "is-cmp" };
            return [
                view("before", ok, ["0 of 3"], alb, alb, "All is well. Resolvers keep the load balancer's addresses for 60 seconds."),
                view("0 s", bad, ["0 of 3"], alb, old, "`portal-alb` stops answering. Nothing has noticed yet."),
                view("30 s", bad, [{ t: "1 of 3", c: "is-act" }], alb, old, "First failed check. One failure does not change anything."),
                view("60 s", bad, [{ t: "2 of 3", c: "is-act" }], alb, old, "Second failure in a row."),
                view("90 s", bad, [{ t: "3 of 3", c: "is-out" }], { t: "backup page", c: "is-act" }, old, "Third failure: the primary is unhealthy. Route 53 now answers with the secondary."),
                view("120 s", bad, [{ t: "3 of 3", c: "is-out" }], page, old, "Some resolvers asked just before the switch, so they still hold the old answer."),
                view("about 150 s", bad, [{ t: "3 of 3", c: "is-out" }], page, page, "<b>Conclusion.</b> After at most one more TTL of 60 s the old answers are gone: about 150 s in this model."),
            ];
        },
    };

    /* ==== 17. CloudWatch: Metrics, Logs and Alarms */
    VIZ["t17-alarm-path"] = {
        title: "Scans pile up and the alarm tells Maya (counts are illustrative)",
        legend: legend("act:this step", "done:already happened", "out:bad"),
        build: () => steps({
            nodes: { queue: [0, 0, "scan-events"], fn: [0, 1, "scan-ingest", "Lambda"], metric: [1, 0, "Metric", "age of oldest"],
                alarm: [2, 0, "Alarm", "3 of 5"], topic: [3, 0, "SNS topic"], maya: [3, 1, "Maya", "email"] },
            edges: ["queue>fn:take", "queue>metric:each min", "metric>alarm:check", "alarm>topic:on change", "topic>maya:send"],
            trail: "idle",
        }, [
            { sub: { alarm: "OK", metric: "4 s" }, cap: "A normal morning", note: "The function keeps up. The oldest message is a few seconds old and the alarm is `OK`." },
            { out: "fn", sub: { fn: "too slow" }, note: "A bad release makes `scan-ingest` slow. It handles fewer scans than arrive, so they wait in the queue." },
            { act: "queue queue>metric metric", sub: { fn: "queue grows", metric: "70 s" }, note: "SQS publishes the age every minute. Minute 1 above 60 s." },
            { act: "metric>alarm alarm", sub: { alarm: "OK: 1 of 5" }, note: "One bad datapoint is not enough for 3 of 5. No message yet." },
            { act: "queue>metric metric", sub: { metric: "130 s", alarm: "OK: 2 of 5" }, note: "Minute 2: the age keeps growing. Still below the count of three." },
            { act: "metric>alarm alarm", out: "alarm", sub: { metric: "190 s", alarm: "ALARM: 3 of 5" }, note: "Minute 3: three of the last five break the line. The state changes to `ALARM`." },
            { act: "alarm>topic topic", note: "The change runs the action once: the alarm publishes to the SNS topic." },
            { act: "topic>maya maya", done: "topic", note: "SNS sends the email. Maya confirmed the subscription earlier, or nothing would arrive." },
            { act: "metric", sub: { metric: "250 s" }, note: "Minute 4: still bad, still `ALARM`. No second email, because the state did not change." },
            { done: "fn queue metric alarm topic maya", sub: { fn: "fixed, drained", metric: "5 s", alarm: "OK" }, cap: "Recovered", note: "Tomas rolls back and the age falls. With fewer than 3 of 5 bad, the alarm returns to `OK`. It watched what hurts, the age, and sent one email, on the change to `ALARM`." },
        ]),
    };

    // ceiling gives two options the same scale
    const t17Columns = (values, states, width, line, ceiling) => {
        const top = ceiling || Math.max(...values, line || 0);
        const step = 480 / values.length;
        const scale = (value) => Math.round((value / top) * 150);
        // keep a value label off the threshold line
        const clear = (y) => (line && Math.abs(y - 4 - (190 - scale(line))) < 9 ? 190 - scale(line) - 6 : y);
        const columns = values.map((value, i) => {
            const x = 20 + i * step + (step - width) / 2;
            if (states[i] === null) return capHTML(x + width / 2, 190, "-", "middle");
            return rectSVG(x, 190 - scale(value), width, Math.max(3, scale(value)), states[i]) +
                capHTML(x + width / 2, clear(182 - scale(value)), String(value), "middle");
        }).join("");
        const mark = line ? edgeHTML(20, 190 - scale(line), 500, 190 - scale(line), "e-act") +
            capHTML(504, 186 - scale(line), `${line} s`, "start") : "";
        return svgHTML(540, 200, mark + columns);
    };

    VIZ["t17-q-alarm"] = {
        title: "Age of the oldest scan for 12 minutes, threshold 60 s",
        legend: legend("act:this minute", "cmp:looked at", "out:above 60 s"),
        options: [{ value: "one", label: "1 of 1" }, { value: "three", label: "3 of 5" }],
        build(opt = "one") {
            const ages = [5, 8, 95, 6, 7, 70, 130, 190, 250, 40, 30, 10];
            const periods = opt === "one" ? 1 : 5;
            const needed = opt === "one" ? 1 : 3;
            let state = "OK";
            let pagesSent = 0;
            const frames = ages.map((age, index) => {
                const from = Math.max(0, index + 1 - periods);
                const bad = ages.slice(from, index + 1).filter((value) => value > 60).length;
                const next = bad >= needed ? "ALARM" : "OK";
                const paged = next === "ALARM" && state === "OK";
                if (paged) pagesSent += 1;
                state = next;
                const states = ages.map((value, i) => {
                    if (i > index) return null;
                    if (value > 60) return "is-out";
                    if (i === index) return "is-act";
                    return i >= from ? "is-cmp" : "";
                });
                const status = stackHTML(rowHTML("Window", [`${bad} of ${Math.min(periods, index + 1)} above 60`]),
                    rowHTML("State", [{ t: state, c: state === "ALARM" ? "is-out" : "is-done" }]),
                    rowHTML("Pages", [{ t: String(pagesSent), c: paged ? "is-act" : "is-done" }]));
                const note = paged ? `Minute ${index + 1}: the state changes to \`ALARM\`, so Maya is paged.` :
                    `Minute ${index + 1}: age ${age} s. ${state === "ALARM" ? "Still in `ALARM`, no new message." : "The alarm stays `OK`."}`;
                return frame(stackHTML(t17Columns(ages, states, 28, 60), status), note);
            });
            frames.push(frame(stackHTML(t17Columns(ages, ages.map((v) => (v > 60 ? "is-out" : "is-done")), 28, 60),
                rowHTML("Pages", [{ t: String(pagesSent), c: opt === "one" ? "is-out" : "is-done" }])),
            opt === "one" ? "<b>Conclusion.</b> Two pages: one for a single spike at minute 3, one for the real problem at minute 6."
                : "<b>Conclusion.</b> One page, at minute 7. The single spike was ignored and the real pile-up was caught."));
            return frames;
        },
    };

    VIZ["t17-q-bill"] = {
        title: "Stored log data over six months, in GB (raw bytes)",
        legend: legend("act:added this month", "out:keeps growing", "done:stays flat"),
        options: [{ value: "forever", label: "Debug, keep for ever" }, { value: "limited", label: "Info, 30 days" }],
        build(opt = "forever") {
            const forever = opt === "forever";
            const stored = [1, 2, 3, 4, 5, 6].map((month) => (forever ? month * 48 : 4.8));
            const none = [null, null, null, null, null, null];
            const frames = [frame(stackHTML(t17Columns(stored, none, 56, 0, 288),
                rowHTML("Policy", [forever ? "5 KB a scan, never expire" : "0.5 KB a scan, 30 days"])),
                "Six months of `scan-ingest` logs. Each bar is what is stored at the end of a month.")];
            stored.forEach((gb, index) => {
                const states = stored.map((value, i) => {
                    if (i > index) return null;
                    if (i === index) return "is-act";
                    return forever ? "is-out" : "is-done";
                });
                const ingest = forever ? 24 : 2.4;
                const storage = (gb * 0.03).toFixed(2);
                frames.push(frame(stackHTML(t17Columns(stored, states, 56, 0, 288),
                    rowHTML("Month", [String(index + 1)]), rowHTML("Ingest", [`$${ingest.toFixed(2)}`]), rowHTML("Storage, at most", [`$${storage}`])),
                forever ? `Month ${index + 1}: 48 GB more arrives and nothing leaves. ${gb} GB stored.`
                    : `Month ${index + 1}: 4.8 GB arrives and older events expire. The store stays at about 4.8 GB.`));
            });
            frames.push(frame(stackHTML(t17Columns(stored, stored.map(() => (forever ? "is-out" : "is-done")), 56, 0, 288),
                rowHTML("Month 6 bill, at most", [{ t: forever ? "$32.64" : "$2.54", c: forever ? "is-out" : "is-done" }])),
            forever ? "<b>Conclusion.</b> The bill has a fixed part for ingestion and a storage part that rises every month."
                : "<b>Conclusion.</b> The bill is small and flat: less is written, and old data leaves."));
            return frames;
        },
    };

    /* ==== 18. Costs, the Free Tier and Support */
    VIZ["t18-one-parcel"] = {
        title: "One parcel turns all four meters",
        legend: legend("act:meter turns now", "done:already counted", "cmp:runs anyway"),
        build: () => {
            const view = (step, meters, note) => ({ rows: { Parcel: [step], Time: meters[0], Storage: meters[1], Requests: meters[2], Transfer: meters[3] }, note });
            const idle = [["servers on", "cmp"]];
            const put = "S3 PUT", photo = "400 KB photo", api = "API call", read = "DB read", fn = "Lambda run", out = "bytes out";
            return rowSteps([
                view("KP-7F3K9Q", [idle, [], [], []], "Before any parcel moves, the servers, database and NAT gateways are already counting hours."),
                view("photo taken", [idle, [], [], [["data in $0", "done"]]], "The driver's phone uploads the photo. Data coming in from the internet is free."),
                view("photo saved", [idle, [], [[put, "act"]], [["data in $0", "done"]]], "Saving it is one request: a `PUT` costs $0.005 per 1,000."),
                view("photo kept", [idle, [[photo, "act"]], [[put, "done"]], [["data in $0", "done"]]], "The 0.0004 GB now bills every month until it is deleted, 18 months later."),
                view("tracking lookup", [idle, [[photo, "done"]], [[put, "done"], [api, "act"]], [["data in $0", "done"]]], "The recipient looks up the parcel. That is one request to the HTTP API."),
                view("function runs", [[...idle, [fn, "act"]], [[photo, "done"]], [[put, "done"], [api, "done"]], [["data in $0", "done"]]], "Lambda bills the call and also the memory multiplied by the running time."),
                view("table read", [[...idle, [fn, "done"]], [[photo, "done"]], [[put, "done"], [api, "done"], [read, "act"]], [["data in $0", "done"]]], "The function reads the parcel from DynamoDB: one more request meter."),
                view("answer sent", [[...idle, [fn, "done"]], [[photo, "done"]], [[put, "done"], [api, "done"], [read, "done"]], [["data in $0", "done"], [out, "act"]]], "The answer leaves AWS. After 100 GB a month, each GB out costs $0.09."),
                view("parcel done", [idle, [[photo, "cmp"]], [], [[out, "done"]]], "<b>Conclusion.</b> Requests and bytes stop when the parcel is done. Hours and stored gigabytes keep counting."),
            ]);
        },
    };

    VIZ["t18-q-endpoint"] = {
        title: "2,000 GB of photos from S3 to a private server",
        legend: legend("act:bytes move", "done:already passed", "out:charged"),
        options: [
            { value: "nat", label: "Through NAT" },
            { value: "endpoint", label: "Gateway endpoint" },
        ],
        build(opt = "nat") {
            const spec = {
                nodes: { server: [0, 0.5, "Job server", "private"], nat: [1, 0, "NAT gateway"], end: [1, 1, "S3 endpoint"], s3: [2, 0.5, "S3 bucket", "photos"] },
                edges: ["server>nat", "nat>s3", "server>end~", "end>s3~"],
                groups: [[0, 0, 1, 1, "VPC"]],
                px: 190,
            };
            if (opt === "nat") {
                return steps({ ...spec }, [
                    { ghost: "end", cap: "Start", note: "The private subnet has one way out: the NAT gateway." },
                    { act: "server server>nat", note: "The job asks for a photo. The request takes the default route." },
                    { act: "nat>s3 s3", note: "The NAT gateway passes it on to S3." },
                    { act: "nat", say: { "nat>s3": "400 KB" }, note: "The photo comes back through the same gateway, which counts every byte." },
                    { out: "nat", sub: { nat: "$0.045 / GB" }, note: "Each GB processed costs $0.045." },
                    { out: "nat", cap: "2,000 GB = $90.00", note: "<b>Conclusion.</b> A month of photo reads adds $90 on top of the gateway's hourly price." },
                ]);
            }
            return steps({ ...spec }, [
                { cap: "Start", note: "The same server and bucket. A gateway endpoint for S3 is added to the VPC." },
                { act: "end", sub: { end: "route added" }, note: "Its entry in the route table is more specific than the default route, for S3 only." },
                { act: "server server>end", note: "The job asks for a photo. S3 traffic now takes the endpoint." },
                { act: "end>s3 s3", note: "The request reaches S3 inside the AWS network." },
                { done: "end server>end end>s3", idle: "nat", sub: { nat: "other traffic" }, note: "The NAT gateway no longer sees these bytes." },
                { done: "end s3 server", cap: "2,000 GB = $0.00 processing", note: "<b>Conclusion.</b> A gateway endpoint has no hourly or per-GB charge. The $90 is gone." },
            ]);
        },
    };

    VIZ["t18-q-leftovers"] = {
        title: "What keeps billing after the servers are gone",
        legend: legend("act:checking now", "out:still billing", "done:gone"),
        build: () => {
            const view = (servers, nat, ip, volume, logs, total, note) => ({ rows: { Servers: [servers], NAT: [nat], "Elastic IP": [ip], Volume: [volume], Logs: [logs], "Per month": [total] }, note });
            const n = "NAT + address", i = "not attached", v = "500 GB", l = "no retention";
            return rowSteps([
                view(["running", "act"], n, i, v, l, "?", "The load test is running. Everything here has its own meter."),
                view(["terminated", "done"], n, i, v, l, "?", "Someone terminates the servers and calls it finished."),
                view(["terminated", "done"], [n, "act"], i, v, l, "?", "Check hours: is there a NAT gateway in state `available`?"),
                view(["terminated", "done"], [n, "out"], i, v, l, ["$36.50", "out"], "There is. $32.85 for the gateway and $3.65 for its public address."),
                view(["terminated", "done"], [n, "out"], [i, "out"], v, l, ["$40.15", "out"], "An Elastic IP attached to nothing still costs $3.65."),
                view(["terminated", "done"], [n, "out"], [i, "out"], [v, "out"], l, ["$80.15", "out"], "A volume with status `available` belongs to no server: 500 × $0.08 = $40."),
                view(["terminated", "done"], [n, "out"], [i, "out"], [v, "out"], [l, "out"], ["$80.15 + logs", "out"], "The log group has no retention setting, so its stored bytes stay forever."),
                view(["terminated", "done"], ["deleted", "done"], ["released", "done"], ["deleted", "done"], ["14 days", "done"], ["$0 by the hour", "done"], "<b>Conclusion.</b> Delete the gateway, release both addresses, delete the volume and set a retention time."),
            ]);
        },
    };

    VIZ["t18-q-budget"] = {
        title: "Budget $900: daily spend jumps on day 11",
        legend: legend("act:today", "cmp:not alerted", "out:alert"),
        options: [
            { value: "actual", label: "Alert at 100%" },
            { value: "forecast", label: "Forecast and 80%" },
        ],
        build(opt = "actual") {
            const view = (day, spent, forecast, alert, state, note) => ({ rows: { Day: [[day, "act"]], Spent: [spent], "Month end": [forecast], Alert: [[alert, state]] }, note });
            if (opt === "actual") {
                return rowSteps([
                    view("day 10", "$280", "not watched", "quiet", "cmp", "Ten normal days at $28. Only spend that has happened is compared with $900."),
                    view("day 11", "$333", "not watched", "quiet", "cmp", "The debug log is left on. Today costs $53, and nothing fires."),
                    view("day 14", "$492", "not watched", "quiet", "cmp", "Still far below $900."),
                    view("day 19", "$757", "not watched", "quiet", "cmp", "The total has passed 80% of the budget, but no alert was set there."),
                    view("day 22", "$916", "not watched", "email sent", "out", "Spent passes $900. Priya hears about it now."),
                    view("day 30", "$1,340", "not watched", "sent once", "out", "<b>Conclusion.</b> The alert came on day 22, after the budget was gone. The month ends at $1,340."),
                ]);
            }
            return rowSteps([
                view("day 10", "$280", "about $840", "quiet", "cmp", "The forecast is under $900. This simple model repeats the latest daily rate."),
                view("day 11", "$333", "about $1,340", "forecast email", "out", "One day at $53 moves the expected total far over $900. Maya is told."),
                view("day 12", "$386", "about $1,340", "team reacts", "cmp", "The team finds the debug log and turns it off at the end of day 12."),
                view("day 13", "$414", "about $890", "quiet", "cmp", "Daily spend is $28 again, and the forecast drops back under $900."),
                view("day 24", "$722", "about $890", "80% email", "out", "Spent passes $720, so Priya's backstop alert fires. A normal month reaches it too."),
                view("day 30", "$890", "$890", "budget held", "cmp", "<b>Conclusion.</b> The forecast warned on day 11. AWS's forecast model is smarter than this one and needs about 5 weeks of history."),
            ]);
        },
    };

    /* ==== 20. How an API Call Works: Signing, Throttling and Retries */
    VIZ["t20-sigv4"] = {
        title: "One GetItem call for parcel KP-7F3K9Q is signed and checked",
        legend: legend("act:this step", "done:already happened", "out:refused"),
        build: () => sequence(["Your code", "SDK", "DynamoDB"], [
            { from: "Your code", to: "SDK", text: "GetItem KP-7F3K9Q", note: "Your code asks for the summary item of one parcel." },
            { at: "SDK", text: "canonical form", note: "The SDK writes the request in one exact form: method, path, query, sorted headers, header names, hash of the body." },
            { at: "SDK", text: "string to sign", note: "Four lines: algorithm, time `20261202T163144Z`, scope `20261202/us-east-1/dynamodb/aws4_request`, hash of the canonical request." },
            { at: "SDK", text: "derive key", note: "From the secret key it derives a signing key for this day, Region and service." },
            { from: "SDK", to: "DynamoDB", text: "request + signature", note: "The request travels with the access key ID and the signature. The secret key stays behind." },
            { at: "DynamoDB", text: "time within 5 min?", note: "AWS checks the timestamp. A request that is too old or from the future is refused." },
            { at: "DynamoDB", text: "same signature?", note: "AWS rebuilds the canonical request and computes the signature itself. They must match exactly." },
            { at: "DynamoDB", text: "IAM allows?", note: "Only now does it matter what the caller may do. A good signature says who you are, not what you may do." },
            { from: "DynamoDB", to: "SDK", text: "200 + request ID", note: "The item comes back with a request ID that names this one call." },
            { from: "SDK", to: "Your code", text: "Item", note: "The SDK turns the reply into a plain object. A changed header on the way would have ended in `SignatureDoesNotMatch`." },
        ]),
    };

    VIZ["t20-q-throttle"] = {
        title: "100 calls meet a bucket of 50 tokens that refills at 5 per second",
        legend: legend("act:this moment", "done:accepted", "out:rejected"),
        options: [
            { value: "now", label: "Retry immediately" },
            { value: "jitter", label: "Backoff with jitter" },
            { value: "pace", label: "Pace the calls" },
        ],
        build(opt = "now") {
            const max = 2650;
            const view = (time, done, rejected, calls) => stackHTML(
                rowHTML("time", [{ t: time, c: "is-act" }]),
                rowHTML("done of 100", [{ t: String(done), c: "is-done" }]),
                rowHTML("rejected", [{ t: String(rejected), c: rejected ? "is-out" : "is-ghost" }]),
                rowHTML("calls sent", [{ t: String(calls), c: "is-act" }]),
                timelineHTML(560, [{ label: "done", marks: [{ at: 0, width: Math.max(0.01, done / 100), label: "", state: "n-done" }] },
                    { label: "calls of 2650", marks: [{ at: 0, width: Math.max(0.01, calls / max), label: "", state: "n-act" }] }],
                    [{ at: 0, label: "0" }], 0));
            const data = {
                now: [["0 s", 50, 50, 100, "All 100 call at once. The bucket holds 50 tokens, so 50 are rejected."],
                    ["0.1 s", 50, 100, 150, "The 50 rejected workers retry after 100 ms. No token is back yet: all fail again."],
                    ["0.2 s", 51, 149, 200, "One token has refilled. One worker gets through, 49 fail."],
                    ["0.4 s", 52, 246, 298, "About one success for every 100 calls sent now."],
                    ["9.9 s", 99, 2550, 2649, "Ten seconds of hammering. The last worker is still trying."],
                    ["10 s", 100, 2550, 2650, "<b>Conclusion.</b> 2,650 calls for 100 successes. The finish time was set by the refill rate, not by trying harder."]],
                jitter: [["0 s", 50, 50, 100, "The same start: 50 accepted, 50 rejected. Each rejected worker picks a random wait under 1 s."],
                    ["0.5 s", 52, 80, 132, "The retries arrive a few at a time instead of all together."],
                    ["1 s", 55, 113, 168, "Each worker that fails again picks a new wait under 2 s."],
                    ["3 s", 64, 149, 213, "Waits now reach 4 s and more. Fewer calls meet an empty bucket."],
                    ["7 s", 84, 167, 251, "The bucket keeps refilling, and most retries now find a token."],
                    ["19.3 s", 100, 167, 267, "<b>Conclusion.</b> 267 calls, retry waves of at most 10. The price of spreading out: the last worker finishes later."]],
                pace: [["0 s", 50, 0, 50, "The sender knows the bucket holds 50, so it sends exactly 50."],
                    ["0.2 s", 51, 0, 51, "One token is back after 200 ms. One more call leaves."],
                    ["2 s", 60, 0, 60, "Then one call every 200 ms, the refill rate."],
                    ["5 s", 75, 0, 75, "No call ever meets an empty bucket."],
                    ["8 s", 90, 0, 90, "Ten calls remain."],
                    ["10 s", 100, 0, 100, "<b>Conclusion.</b> 100 calls, none rejected. Keep retries too: other tools share the bucket."]],
            }[opt];
            return data.map(([time, done, rejected, calls, text]) => frame(view(time, done, rejected, calls), text));
        },
    };

    VIZ["t20-q-token"] = {
        title: "The answer to RunInstances is lost and the script retries",
        legend: legend("act:this step", "done:done", "out:lost or wasted"),
        options: [
            { value: "blind", label: "Blind retry" },
            { value: "token", label: "Client token" },
        ],
        build(opt = "blind") {
            const token = opt === "token";
            const name = token ? "RunInstances +token" : "RunInstances";
            const base = { nodes: { script: [0, 0, "Script"], ec2: [1.5, 0, "EC2"], one: [2.7, 0, "Server 1"], two: [2.7, 1, "Server 2"] },
                edges: [`script>ec2:${name}`, "ec2>one:launch", "ec2>two:launch"], px: 150 };
            const list = [
                { ghost: "one two", cap: "Start", note: token ? "The script makes one token for this job: `portal-replace-1202`." : "The script wants one replacement `m7g.large`." },
                { act: "script script>ec2", note: token ? "It sends the request with the token." : "It sends `RunInstances`." },
                { act: "ec2 ec2>one one", note: token ? "EC2 launches Server 1 and remembers the token." : "EC2 launches Server 1." },
                { out: "script", sub: { script: "timeout" }, note: "The answer is lost. The script cannot tell whether a server exists." },
                { act: "script script>ec2", sub: { script: "retry" }, note: token ? "It retries with the same token and the same parameters." : "It sends the same request again." },
            ];
            if (token) {
                list.push({ act: "ec2", sub: { ec2: "token known" }, note: "EC2 has seen this token. It launches nothing new." });
                list.push({ done: "script ec2 one script>ec2", sub: { script: "gets Server 1" }, cap: "One server", note: "<b>Conclusion.</b> The retry returns success for Server 1. Lost answers are now harmless." });
            } else {
                list.push({ act: "ec2 ec2>two two", sub: { ec2: "new order" }, note: "EC2 sees a new order and launches Server 2." });
                list.push({ out: "one", done: "two", sub: { one: "$59.57/month", script: "gets Server 2" }, cap: "Two servers", note: "<b>Conclusion.</b> The script knows about one server. Server 1 runs and bills until somebody finds it." });
            }
            return steps(base, list);
        },
    };

    VIZ["t20-q-pages"] = {
        title: "Counting 25 photos with a page size of 10",
        legend: legend("act:fetched now", "done:counted", "cmp:not yet seen"),
        options: [
            { value: "one", label: "One List call" },
            { value: "all", label: "Paginator" },
        ],
        build(opt = "one") {
            const view = (states, count, token) => stackHTML(
                rowHTML("keys", [["1 to 10", states[0]], ["11 to 20", states[1]], ["21 to 25", states[2]]].map(([t, s]) => ({ t, c: `is-${s}` }))),
                rowHTML("counted", [{ t: String(count), c: "is-done" }]),
                rowHTML("token", [{ t: token, c: token === "none" ? "is-ghost" : "is-act" }]));
            const start = frame(view(["cmp", "cmp", "cmp"], 0, "none"), "The prefix `2026/12/02/` holds 25 photos.");
            const first = frame(view(["act", "cmp", "cmp"], 10, "next: 11"), "The first call returns 10 keys, `IsTruncated: true` and a token for the rest.");
            if (opt === "one") return [
                start,
                frame(view(["cmp", "cmp", "cmp"], 0, "asking"), "The script calls `ListObjectsV2` once."),
                first,
                frame(view(["done", "cmp", "cmp"], 10, "next: 11"), "The call succeeded, so the script sees no error."),
                frame(view(["done", "cmp", "cmp"], 10, "ignored"), "It never sends the token back."),
                frame(view(["done", "out", "out"], 10, "ignored"), "<b>Conclusion.</b> It reports 10 of 25. With real pages of 1,000 keys, 40,000 photos would show as 1,000."),
            ];
            return [
                start,
                frame(view(["cmp", "cmp", "cmp"], 0, "asking"), "The paginator sends the first `ListObjectsV2` call."),
                first,
                frame(view(["done", "act", "cmp"], 20, "next: 21"), "The paginator sends the token back and gets keys 11 to 20 and a new token."),
                frame(view(["done", "done", "act"], 25, "none"), "The third call returns the last 5 keys and no token."),
                frame(view(["done", "done", "done"], 25, "none"), "<b>Conclusion.</b> No token, so the loop ends: 25 photos in 3 calls. Always follow the token until none comes back."),
            ];
        },
    };

    /* ==== 21. IAM Policy Evaluation */
    VIZ["t21-gates"] = {
        title: "One request walks through the checks",
        legend: legend("act:checking now", "done:passed", "out:stopped here"),
        options: [
            { value: "allow", label: "Allowed" },
            { value: "boundary", label: "No Allow in boundary" },
            { value: "deny", label: "Explicit deny" },
        ],
        build(opt = "allow") {
            const spec = {
                nodes: {
                    deny: [0, 0, "Any Deny?"], rcp: [1, 0, "RCP"], scp: [2, 0, "SCP"], res: [3, 0, "Resource"],
                    id: [3, 1, "Identity"], bound: [2, 1, "Boundary"], sess: [1, 1, "Session"], end: [0, 1, "Result", "?"],
                },
                edges: ["deny>rcp", "rcp>scp", "scp>res", "res>id", "id>bound", "bound>sess", "sess>end"],
                px: 150, py: 96,
            };
            const intro = { cap: "s3:GetObject on a photo", note: "`portal-ec2-role` asks to read a photo. The answer starts as **no**." };
            if (opt === "deny") {
                return steps(spec, [
                    intro,
                    { act: "deny", note: "First, every policy of every type is searched for a matching `Deny`." },
                    { out: "deny", sub: { deny: "found one" }, note: "One statement in the bucket policy denies this request." },
                    { out: "end", sub: { end: "denied" }, note: "Nothing else is read. Allows elsewhere do not matter." },
                    { idle: "rcp scp res id bound sess", cap: "Skipped", note: "The other six checks cannot change the answer." },
                    { out: "deny end", note: "To fix this you must change the `Deny` itself. Adding an Allow does nothing." },
                ]);
            }
            const common = [
                intro,
                { act: "deny", sub: { deny: "none match" }, note: "No `Deny` statement in any policy matches this request." },
                { act: "deny>rcp rcp", sub: { rcp: "allows" }, note: "The organization's resource control policies allow it." },
                { act: "rcp>scp scp", sub: { scp: "allows" }, note: "The service control policies allow it. They grant nothing by themselves." },
                { act: "scp>res res", note: "The bucket has no policy here, so there is no direct grant." },
                { act: "res>id id", sub: { id: "allows" }, note: "The role's identity-based policy allows `s3:GetObject` on the bucket." },
            ];
            if (opt === "boundary") {
                return steps(spec, [
                    ...common,
                    { act: "id>bound", out: "bound", sub: { bound: "DynamoDB only" }, note: "The permissions boundary does not mention S3." },
                    { out: "end", sub: { end: "denied" }, note: "An implicit deny: no statement said no, but the ceiling did not say yes." },
                ]);
            }
            return steps(spec, [
                ...common,
                { act: "id>bound bound", sub: { bound: "allows" }, note: "The boundary allows S3 reads too." },
                { act: "bound>sess sess", sub: { sess: "none passed" }, note: "No session policy was passed, so this step allows." },
                { act: "sess>end", done: "end", sub: { end: "allowed" }, note: "Every ceiling was open and one policy granted: the request is allowed." },
            ]);
        },
    };

    VIZ["t21-q-boundary"] = {
        title: "The portal reads a photo: bucket policy and boundary",
        legend: legend("act:checking", "done:allows", "out:blocks"),
        options: [
            { value: "role", label: "Bucket policy only" },
            { value: "fixed", label: "Boundary widened" },
        ],
        build(opt = "role") {
            const fixed = opt === "fixed";
            const wall = fixed ? "DynamoDB, Logs, s3:GetObject" : "DynamoDB, Logs";
            const view = (request, bucket, boundary, result) => ({ Request: [request], "Bucket policy": [bucket], Boundary: [boundary], Result: [result] });
            return rowSteps([
                { rows: view("GetObject", "allows the role ARN", wall, "?"), note: fixed ? "Now the boundary also lists `s3:GetObject` on the photos bucket." : "The bucket policy allows `portal-ec2-role`. The boundary lists no S3 action." },
                { rows: view(["GetObject", "act"], "allows the role ARN", wall, "?"), note: "`portal-ec2-role` sends the request as a role session. No `Deny` matches." },
                { rows: view(["GetObject", "act"], ["allows the role ARN", "act"], wall, "?"), note: "The bucket policy is read. It names the **role** ARN." },
                { rows: view("GetObject", ["allows the role ARN", "done"], wall, "?"), note: "The identity policy may stay silent: the grant comes from the bucket." },
                { rows: view("GetObject", ["allows the role ARN", "done"], [wall, "act"], "?"), note: "But a grant to a role ARN is still limited by the boundary." },
                fixed
                    ? { rows: view("GetObject", ["allows the role ARN", "done"], [wall, "done"], ["allowed", "done"]), note: "<b>Conclusion.</b> The ceiling is open and the bucket grants: the photo is returned." }
                    : { rows: view("GetObject", ["allows the role ARN", "done"], [wall, "out"], ["AccessDenied", "out"]), note: "<b>Conclusion.</b> No Allow in the boundary means denied, whatever the bucket policy says." },
            ]);
        },
    };

    VIZ["t21-q-cross"] = {
        title: "Development reads production: two evaluations",
        legend: legend("act:checking", "done:yes", "out:no"),
        options: [
            { value: "one", label: "Bucket policy only" },
            { value: "both", label: "Both sides" },
        ],
        build(opt = "one") {
            const both = opt === "both";
            const spec = {
                nodes: { role: [0, 0, "Role", "111122223333"], idp: [1, 0, "Identity", both ? "policy" : "no S3"], bp: [2, 0, "Bucket", "policy"], obj: [3, 0, "Photo", "123456789012"] },
                edges: ["role>idp", "idp>bp", "bp>obj"],
                groups: [[0, 0, 1, 0, "Development"], [2, 0, 3, 0, "Production"]],
                px: 160,
            };
            return steps(spec, [
                { cap: "Start", note: "`report-builder-role` in development wants a photo that production owns." },
                { act: "role role>idp", note: "The request leaves the role. AWS will evaluate it twice." },
                both
                    ? { done: "idp", note: "Evaluation 1, development: an identity policy allows `s3:GetObject` on the bucket. **Yes.**" }
                    : { out: "idp", note: "Evaluation 1, development: no identity policy allows S3. **No.**" },
                { act: "idp>bp bp", note: "Evaluation 2, production: the bucket policy is read." },
                { done: "bp", note: "It names the role, so production says **yes**." },
                both
                    ? { act: "bp>obj", done: "obj", note: "Two yeses: the photo is returned." }
                    : { out: "obj", note: "One yes and one no: `AccessDenied`." },
                { cap: both ? "Allowed" : "Denied", note: both ? "Each account keeps control of its own side and can withdraw it alone." : "Inside one account the bucket policy would be enough. Across accounts it never is." },
            ]);
        },
    };

    VIZ["t21-q-mfa"] = {
        title: "Who does the MFA Deny catch?",
        legend: legend("act:testing", "done:correct", "out:gets through"),
        options: [
            { value: "bool", label: "Bool" },
            { value: "ifexists", label: "BoolIfExists" },
        ],
        build(opt = "bool") {
            const safe = opt === "ifexists";
            const op = safe ? "BoolIfExists" : "Bool";
            const table = (first, second, third, mark) => dataGridHTML([
                ["Caller", "MFA key", "Denied?"],
                ["with MFA", "true", first || "?"],
                ["without MFA", "false", second || "?"],
                ["access key", "absent", third || "?"],
            ], mark);
            const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
            const cond = codeHTML([`"${op}": {`, '  "aws:MultiFactorAuthPresent": "false" }']);
            const view = (a, b, c, mark) => stackHTML(cond, table(a, b, c, { ...head, ...mark }));
            return [
                frame(view(null, null, null, {}), `A Deny with \`${op}\`. Three kinds of credentials send \`TerminateInstances\`.`),
                frame(view(null, null, null, { "1,1": "is-act" }), "A session that used MFA carries the key with the value `true`."),
                frame(view("no", null, null, { "1,2": "is-done" }), "`true` is not `false`: the Deny does not apply. Correct."),
                frame(view("no", null, null, { "1,2": "is-done", "2,1": "is-act" }), "A session without MFA carries `false`."),
                frame(view("no", "yes", null, { "1,2": "is-done", "2,2": "is-done" }), "The values match: the Deny applies. Correct."),
                frame(view("no", "yes", null, { "1,2": "is-done", "2,2": "is-done", "3,1": "is-act" }), "A long-term access key carries **no** MFA key at all."),
                safe
                    ? frame(view("no", "yes", "yes", { "1,2": "is-done", "2,2": "is-done", "3,2": "is-done" }), "<b>Conclusion.</b> `IfExists` treats the absent key as a match, so the access key is denied too.")
                    : frame(view("no", "yes", "no", { "1,2": "is-done", "2,2": "is-done", "3,2": "is-out" }), "<b>Conclusion.</b> `Bool` cannot match an absent key, so the access key walks past the guardrail."),
            ];
        },
    };

    VIZ["t21-q-delegate"] = {
        title: "Tomas creates a role that asks for everything",
        legend: legend("act:this step", "done:allowed", "out:blocked"),
        options: [
            { value: "free", label: "No boundary rule" },
            { value: "fenced", label: "Boundary required" },
        ],
        build(opt = "free") {
            const fenced = opt === "fenced";
            const rows = (request, role, fence, effect) => ({ Tomas: [request], "New role": [role], Boundary: [fence], "Function can": [effect] });
            if (!fenced) {
                return rowSteps([
                    { rows: rows("waits", "none", "none", "nothing"), note: "Tomas may call `iam:CreateRole` and `iam:PutRolePolicy` on anything." },
                    { rows: rows(["CreateRole", "act"], ["kitepost-fn-x", "act"], "none", "nothing"), note: "He creates a role for a function." },
                    { rows: rows(["PutRolePolicy *", "act"], ["allows *", "act"], "none", "nothing"), note: "He writes a policy into it that allows every action." },
                    { rows: rows(["PassRole", "act"], ["allows *", "done"], "none", "nothing"), note: "He passes the role to a function that runs his code." },
                    { rows: rows("runs it", ["allows *", "done"], "none", ["everything", "out"]), note: "The function now has more power than Tomas was given." },
                    { rows: rows("administrator", ["allows *", "out"], "none", ["everything", "out"]), note: "<b>Conclusion.</b> Free role creation is the same as administrator access." },
                ]);
            }
            const fence = "DynamoDB, S3, Logs";
            return rowSteps([
                { rows: rows("waits", "none", fence, "nothing"), note: "Now a role may be created only with `kitepost-boundary` on it." },
                { rows: rows(["CreateRole", "act"], ["no boundary", "out"], fence, "nothing"), note: "Without the boundary the condition fails: `CreateRole` is denied." },
                { rows: rows(["CreateRole + boundary", "act"], ["kitepost-fn-x", "done"], [fence, "act"], "nothing"), note: "With the boundary the role is created." },
                { rows: rows(["PutRolePolicy *", "act"], ["allows *", "done"], fence, "nothing"), note: "He may still write `Allow *` into the role." },
                { rows: rows("PassRole", ["allows *", "done"], [fence, "act"], ["DynamoDB, S3, Logs", "done"]), note: "Effective rights are the overlap of the policy and the boundary." },
                { rows: rows(["edit boundary", "out"], ["allows *", "done"], [fence, "done"], ["DynamoDB, S3, Logs", "done"]), note: "<b>Conclusion.</b> He cannot edit or remove the fence, so the role can never outgrow it." },
            ]);
        },
    };

    /* ==== 22. Roles, STS and Cross-Account Access */
    VIZ["t22-assume"] = {
        title: "Tomas reads a production photo from the development account",
        legend: legend("act:active", "done:done", "cmp:waiting"),
        build: () => steps({
            nodes: {
                tomas: [0, 0, "Tomas", "dev 1111…3333"], sts: [1, 0, "STS"], trust: [2, 0, "Trust policy", "who may"],
                keys: [0, 1, "Temp keys", "none yet"], perms: [2, 1, "Permissions", "what may"], s3: [1, 2, "Photo bucket", "prod"],
            },
            edges: ["tomas>sts:AssumeRole", "sts>trust:check", "sts>keys~:issue", "keys>s3:GetObject", "s3>perms~:check"],
            groups: [[2, 0, 2, 1, "photo-audit-role"]],
            px: 215, py: 105,
        }, [
            { cap: "Two accounts, one role", note: "Tomas works in the development account. The photos are in production, behind the role `photo-audit-role`." },
            { act: "tomas", note: "Tomas's own policy must allow `sts:AssumeRole` on the role ARN. This is the first yes." },
            { act: "tomas>sts sts", note: "He calls `AssumeRole` with the role ARN and the session name `tomas`." },
            { act: "sts>trust trust", note: "STS reads the trust policy. Account `111122223333` is named there. This is the second yes." },
            { act: "sts>keys keys", sub: { keys: "ASIA…, 1 hour" }, note: "STS returns an access key id, a secret key, a session token and an expiry time." },
            { act: "keys>s3 s3", note: "Tomas signs `GetObject` with the temporary keys. He is now the role session, not his dev identity." },
            { act: "s3>perms perms", note: "The request is checked against the role's permissions policy: `s3:GetObject` on the photo bucket is allowed." },
            { done: "s3", cmp: "keys", sub: { keys: "expires later" }, note: "The photo is returned. CloudTrail shows the session `photo-audit-role/tomas`." },
            { out: "keys", sub: { keys: "expired" }, note: "After one hour the keys stop working. Nothing has to be deleted or rotated." },
        ]),
    };

    VIZ["t22-q-cross"] = {
        title: "AssumeRole across accounts: who says yes?",
        legend: legend("done:allows", "out:refuses", "act:being checked"),
        options: [{ value: "star", label: "Trust everyone" }, { value: "both", label: "Check both sides" }],
        build(opt = "star") {
            const spec = {
                nodes: { dev: [0, 0, "Caller policy", "dev account"], sts: [1, 0, "STS"], prod: [2, 0, "Trust policy", "prod account"],
                    out: [1, 1, "Result", "?"] },
                edges: ["dev>sts:1", "sts>prod:2", "sts>out"], px: 220, py: 100,
            };
            if (opt === "star") return steps(spec, [
                { cap: "The call is refused", note: "`KitepostDeveloper` has no statement that allows `sts:AssumeRole`, and the role does not name the dev account." },
                { act: "sts>prod prod", sub: { prod: "Principal: *" }, note: "The quick fix rewrites the trust policy to trust everyone." },
                { done: "prod", out: "out", sub: { out: "still denied" }, note: "The role now says yes to the whole world. The result has not changed." },
                { act: "dev>sts sts sts>prod", note: "Tomas calls `AssumeRole` again. The trust side passes this time." },
                { act: "dev", note: "But the other side is still missing. The caller's own account has not allowed the call." },
                { out: "dev out", sub: { out: "AccessDenied" }, note: "Tomas is still refused, and any other account that does allow its users could now get in. Never widen a trust policy to fix an error." },
            ]);
            return steps(spec, [
                { cap: "Two sides to check", note: "Two accounts means two separate decisions." },
                { act: "prod", sub: { prod: "names dev" }, note: "Side one: the trust policy names account `111122223333`." },
                { done: "prod", act: "dev", note: "Side two: does the caller's policy allow `sts:AssumeRole` on this role?" },
                { out: "dev", sub: { dev: "no statement" }, note: "It does not. Trust alone is not enough." },
                { done: "dev", sub: { dev: "allows 1 ARN" }, note: "Add one statement to `KitepostDeveloper`: allow `sts:AssumeRole` on this one role." },
                { act: "dev>sts sts sts>prod", note: "Call again. STS finds a yes on the caller side." },
                { act: "sts>out out", sub: { out: "keys issued" }, note: "Both sides say yes, so STS issues temporary keys." },
            ]);
        },
    };

    VIZ["t22-q-github"] = {
        title: "Which token subjects the condition lets through",
        legend: legend("done:allowed", "out:refused", "act:being checked"),
        options: [{ value: "wide", label: "repo:kitepost/*" }, { value: "pinned", label: "Repo and branch" }],
        build(opt = "wide") {
            const wide = opt === "wide";
            const jobs = [["portal main", true, true], ["portal test", true, false], ["demo main", true, false], ["someone/portal", false, false]];
            const list = [{ rows: { Rule: [wide ? "kitepost/*" : "portal, main"], Allowed: [], Refused: [] },
                note: wide ? "The condition accepts any subject that starts with `repo:kitepost/`."
                    : "The condition uses `StringEquals` with one exact subject." }];
            const allowed = [], refused = [];
            for (const [name, inWide, inPinned] of jobs) {
                const ok = wide ? inWide : inPinned;
                list.push({ rows: { Rule: [wide ? "kitepost/*" : "portal, main"], Token: [[name, "act"]],
                    Allowed: [...allowed], Refused: [...refused] },
                    note: `A job from \`${name}\` sends its token. STS compares the \`sub\` claim with the condition.` });
                (ok ? allowed : refused).push([name, ok ? "done" : "out"]);
                list.push({ rows: { Rule: [wide ? "kitepost/*" : "portal, main"], Token: [],
                    Allowed: [...allowed], Refused: [...refused] },
                    note: ok ? `\`${name}\` matches, so it receives keys for \`github-deploy\`.`
                        : `\`${name}\` does not match and is refused.` });
            }
            list.push({ rows: { Rule: [wide ? "kitepost/*" : "portal, main"], Allowed: [...allowed], Refused: [...refused] },
                note: wide ? "<b>Conclusion.</b> Three different jobs can change production. The weakest repository now guards it."
                    : "<b>Conclusion.</b> Only the main branch of one repository can deploy." });
            return rowSteps(list);
        },
    };

    VIZ["t22-q-passrole"] = {
        title: "A developer creates a function and passes a role to it",
        legend: legend("act:active", "done:allowed", "out:refused or harmful"),
        options: [{ value: "any", label: "PassRole on *" }, { value: "scoped", label: "Scoped PassRole" }],
        build(opt = "any") {
            const spec = {
                nodes: { dev: [0, 0, "Developer"], iam: [1, 0, "PassRole check"], fn: [2, 0, "Function", "not created"],
                    role: [1, 1, "Role asked", "admin-automation"], data: [2, 1, "Billing data", "safe"] },
                edges: ["dev>iam:create", "iam>fn", "fn>role~:runs as", "fn>data"], px: 215, py: 100,
            };
            const start = [
                { cap: "CreateFunction", note: "The developer writes code and calls `CreateFunction` with the role `admin-automation`." },
                { act: "dev>iam iam role", note: "AWS asks: may this developer pass this role to Lambda?" },
            ];
            if (opt === "any") return steps(spec, [...start,
                { done: "iam", sub: { iam: "Resource: *" }, note: "The statement allows `iam:PassRole` on every role, so the answer is yes." },
                { act: "iam>fn fn", sub: { fn: "created" }, note: "The function is created with the administrator role." },
                { act: "fn>role role", note: "When it runs, Lambda assumes the role. The developer's code holds its keys." },
                { act: "fn>data", out: "data", sub: { data: "read or deleted" }, note: "The code can read or delete anything. The developer became an administrator." },
            ]);
            return steps(spec, [...start,
                { act: "iam", sub: { iam: "label-maker only" }, note: "`Resource` lists only `label-maker-role`, and `iam:PassedToService` is Lambda." },
                { out: "iam role", note: "`admin-automation` is not listed. `CreateFunction` fails with an access error." },
                { done: "role", sub: { role: "label-maker-role", iam: "listed" }, note: "The developer retries with `label-maker-role`." },
                { done: "iam", act: "iam>fn fn", sub: { fn: "created" }, note: "Allowed. The function gets only what a label maker needs, so billing data stays safe." },
            ]);
        },
    };

    VIZ["t22-q-revoke"] = {
        title: "Stolen session keys and a deny by issue time",
        legend: legend("done:works", "out:denied", "act:active", "cmp:waiting"),
        build: () => rowSteps([
            { rows: { Portal: [["keys 13:40", "done"]], Stranger: [], Policy: [] },
                note: "The portal server holds temporary keys for `portal-ec2-role`, issued at 13:40." },
            { rows: { Portal: [["keys 13:40", "done"]], Stranger: [["copy 13:40", "act"]], Policy: [] },
                note: "Someone copies the keys. They work from anywhere until they expire at 14:40." },
            { rows: { Portal: [["keys 13:40", "done"]], Stranger: [["copy 13:40", "done"]], Policy: [] },
                note: "A call signed with the copy succeeds. AWS sees a valid session of the role." },
            { rows: { Portal: [["keys 13:40", "done"]], Stranger: [["copy 13:40", "done"]], Policy: [["deny < 14:10", "act"]] },
                note: "At 14:10 Maya adds `AWSRevokeOlderSessions`: deny everything for keys issued before 14:10." },
            { rows: { Portal: [["keys 13:40", "done"]], Stranger: [["copy 13:40", "out"]], Policy: [["deny < 14:10", "done"]] },
                note: "The copy is now refused. The check runs on every request, so expiry does not matter." },
            { rows: { Portal: [["keys 13:40", "out"]], Stranger: [["copy 13:40", "out"]], Policy: [["deny < 14:10", "done"]] },
                note: "The real server holds keys of the same age, so it is refused too." },
            { rows: { Portal: [["keys 14:20", "done"]], Stranger: [["copy 13:40", "out"]], Policy: [["deny < 14:10", "done"]] },
                note: "Once the server has keys issued after 14:10, its calls work again." },
            { rows: { Portal: [["keys 14:20", "done"]], Stranger: [["copy 13:40", "out"]], Policy: [["deny < 14:10", "done"]] , Todo: [["fix the leak", "cmp"]] },
                note: "<b>Conclusion.</b> Revoke by issue time, then find how the keys were read. Otherwise the next copy works just as well." },
        ]),
    };

    /* ==== 23. Organizations, SCPs and IAM Identity Center */
    VIZ["t23-scp-walk"] = {
        title: "One request walks root, OU and account, then meets IAM",
        legend: legend("act:being checked", "done:passed", "out:refused", "cmp:waiting"),
        options: [{ value: "east", label: "Bucket in us-east-1" }, { value: "west", label: "Bucket in eu-west-1" }],
        build(opt = "east") {
            const region = opt === "east" ? "us-east-1" : "eu-west-1";
            const spec = {
                nodes: { dev: [0, 0, "Tomas", region], root: [1, 0, "Root SCPs"], ou: [2, 0, "Workloads OU"], acct: [3, 0, "kitepost-dev"], iam: [4, 0, "IAM policy"] },
                edges: ["dev>root", "root>ou", "ou>acct", "acct>iam"],
            };
            const start = [
                { cap: "s3:CreateBucket", note: "Tomas asks to create a bucket in `" + region + "`. The account path has three SCP levels." },
                { act: "dev dev>root root", note: "Level one, the root. Is there a deny? No." },
                { act: "root", sub: { root: "allow found" }, note: "Is there an allow? Yes, `FullAWSAccess`. The root passes." },
            ];
            if (opt === "east") {
                return steps(spec, start.concat([
                    { act: "root>ou ou", note: "Level two, the Workloads OU. The Region lock does not match `us-east-1`, so no deny." },
                    { act: "ou", sub: { ou: "allow found" }, note: "`FullAWSAccess` is attached here too. The OU passes." },
                    { act: "ou>acct acct", sub: { acct: "allow found" }, note: "Level three, the account. No deny, and an allow. All SCP levels passed." },
                    { act: "acct>iam iam", note: "Only now does the identity policy matter. Does it grant `s3:CreateBucket`?" },
                    { done: "iam", sub: { iam: "admin: allow" }, cap: "Bucket created", note: "SCPs let it through and IAM granted it. Both were needed." },
                ]));
            }
            return steps(spec, start.concat([
                { act: "root>ou ou", note: "Level two, the Workloads OU. The Region lock says: deny outside two Regions." },
                { out: "ou", sub: { ou: "explicit deny" }, note: "`eu-west-1` is not in the list. This is an explicit deny." },
                { out: "ou", idle: "acct iam", sub: { acct: "not reached", iam: "not reached" }, cap: "AccessDenied", note: "The account and the admin policy are never asked. No allow can beat the deny." },
            ]));
        },
    };

    VIZ["t23-q-region"] = {
        title: "Why the call fails for an administrator",
        legend: legend("act:this step", "done:already happened", "out:refused"),
        options: [{ value: "iam", label: "Add IAM policies" }, { value: "walk", label: "Walk the path" }],
        build(opt = "iam") {
            const view = (iam, ou, result) => stackHTML(rowHTML("IAM", iam), rowHTML("OU rule", ou), rowHTML("result", result));
            const ou = [{ t: "deny eu-west-1", c: "is-out" }];
            if (opt === "iam") {
                return [
                    frame(view([{ t: "admin", c: "is-done" }], ou, [{ t: "AccessDenied", c: "is-out" }]), "Tomas is an administrator and still gets `AccessDenied`."),
                    frame(view([{ t: "admin", c: "is-done" }, { t: "+ S3FullAccess", c: "is-act" }], ou, [{ t: "retry", c: "is-act" }]), "He adds another Allow."),
                    frame(view([{ t: "admin", c: "is-done" }, { t: "+ S3FullAccess", c: "is-done" }], ou, [{ t: "AccessDenied", c: "is-out" }]), "Nothing changes. The deny sits above the account."),
                    frame(view([{ t: "admin", c: "is-done" }, { t: "+ a custom allow", c: "is-act" }], ou, [{ t: "retry", c: "is-act" }]), "He writes his own policy that names `s3:CreateBucket`."),
                    frame(view([{ t: "admin", c: "is-done" }, { t: "+ a custom allow", c: "is-done" }], ou, [{ t: "AccessDenied", c: "is-out" }]), "Still refused. The account can only add Allows, and the problem is a Deny."),
                    frame(view([{ t: "admin", c: "is-done" }, { t: "+ more Allow", c: "is-act" }], ou, [{ t: "AccessDenied", c: "is-out" }]), "<b>Conclusion.</b> Identity policies cannot lift an SCP deny."),
                ];
            }
            const walk = (root, mid2, acct) => stackHTML(rowHTML("message", [{ t: "explicit deny in SCP", c: "is-cmp" }]), rowHTML("root", [root]), rowHTML("Workloads", [mid2]), rowHTML("account", [acct]));
            const wait = { t: "not checked", c: "is-ghost" };
            return [
                frame(walk(wait, wait, wait), "The message names the policy type: a service control policy."),
                frame(walk({ t: "checking", c: "is-act" }, wait, wait), "SCPs apply level by level, so list the path: root, Workloads OU, account."),
                frame(walk({ t: "no deny", c: "is-done" }, wait, wait), "Start at the root: no statement matches."),
                frame(walk({ t: "no deny", c: "is-done" }, { t: "checking", c: "is-act" }, wait), "Next, read the SCPs attached to the Workloads OU."),
                frame(walk({ t: "no deny", c: "is-done" }, { t: "region lock", c: "is-out" }, wait), "The Workloads OU denies everything outside `us-east-1` and `us-west-2`."),
                frame(walk({ t: "no deny", c: "is-done" }, { t: "region lock", c: "is-out" }, { t: "irrelevant", c: "is-ghost" }), "<b>Conclusion.</b> The fix is an allowed Region, or a reviewed change to the guardrail."),
            ];
        },
    };

    VIZ["t23-q-allowlist"] = {
        title: "lambda:CreateFunction against the account-level lists",
        legend: legend("act:this step", "done:allows", "out:blocks"),
        options: [{ value: "beside", label: "Beside FullAWSAccess" }, { value: "replace", label: "Replace it" }],
        build(opt = "beside") {
            const full = (c) => ({ t: "FullAWSAccess", c });
            const list = (c) => ({ t: "ec2 s3 dynamodb", c });
            const view = (root, ou, acct, result) => stackHTML(rowHTML("root", root), rowHTML("OU", ou), rowHTML("account", acct), rowHTML("Lambda?", [result]));
            const ask = { t: "asking", c: "is-act" };
            if (opt === "beside") {
                return [
                    frame(view([full("is-done")], [full("is-done")], [full("is-done"), list("is-cmp")], ask), "The account keeps `FullAWSAccess` and gets the new list too."),
                    frame(view([full("is-act")], [full("is-done")], [full("is-done"), list("is-cmp")], ask), "Root: allowed by `FullAWSAccess`."),
                    frame(view([full("is-done")], [full("is-act")], [full("is-done"), list("is-cmp")], ask), "OU: allowed."),
                    frame(view([full("is-done")], [full("is-done")], [full("is-act"), list("is-cmp")], ask), "Account: the old list allows Lambda, so the narrow one does not matter."),
                    frame(view([full("is-done")], [full("is-done")], [full("is-done"), list("is-cmp")], { t: "SCPs pass", c: "is-done" }), "All three levels have an allow, and none has a deny."),
                    frame(view([full("is-done")], [full("is-done")], [full("is-done"), list("is-cmp")], { t: "allowed", c: "is-done" }), "<b>Conclusion.</b> Lambda still works. Two Allow lists add up."),
                ];
            }
            return [
                frame(view([full("is-done")], [full("is-done")], [full("is-done"), list("is-cmp")], ask), "First attach the list, while `FullAWSAccess` is still there."),
                frame(view([full("is-done")], [full("is-done")], [list("is-act")], ask), "Then detach `FullAWSAccess` from the account."),
                frame(view([full("is-act")], [full("is-done")], [list("is-cmp")], ask), "Root: allowed."),
                frame(view([full("is-done")], [full("is-act")], [list("is-cmp")], ask), "OU: allowed."),
                frame(view([full("is-done")], [full("is-done")], [list("is-out")], ask), "Account: no statement covers `lambda:CreateFunction`."),
                frame(view([full("is-done")], [full("is-done")], [list("is-out")], { t: "blocked", c: "is-out" }), "<b>Conclusion.</b> Only the three services work in dev. Logs and IAM are blocked too."),
            ];
        },
    };

    VIZ["t23-q-leaver"] = {
        title: "Tomas leaves: access removed at 14:00",
        legend: legend("act:this moment", "done:closed", "out:still open"),
        options: [{ value: "remove", label: "Remove only" }, { value: "deny", label: "Remove and deny" }],
        build(opt = "remove") {
            const view = (time, portal, keys, call) => stackHTML(rowHTML("time", [{ t: time, c: "is-act" }]), rowHTML("new sign-in", [portal]), rowHTML("old keys", [keys]), rowHTML("s3 call", [call]));
            const open = { t: "possible", c: "is-out" };
            const blocked = { t: "refused", c: "is-done" };
            const live = { t: "valid to 17:00", c: "is-out" };
            const start = [frame(view("09:00", { t: "signed in", c: "is-cmp" }, live, { t: "works", c: "is-cmp" }), "Tomas signs in. His `KitepostDeveloper` keys last 8 hours.")];
            if (opt === "remove") {
                return start.concat([
                    frame(view("14:00", blocked, live, { t: "works", c: "is-out" }), "He is removed from `Developers`. New sessions are refused at once."),
                    frame(view("14:00", { t: "refused", c: "is-act" }, live, { t: "works", c: "is-out" }), "Tomas opens the portal again and gets nothing new."),
                    frame(view("14:30", blocked, live, { t: "works", c: "is-out" }), "Application sessions have ended by now. His CLI keys have not."),
                    frame(view("16:59", blocked, live, { t: "works", c: "is-out" }), "The keys keep working: the role session is separate from the sign-in."),
                    frame(view("17:00", blocked, { t: "expired", c: "is-done" }, blocked), "<b>Conclusion.</b> Three hours of access after removal."),
                ]);
            }
            return start.concat([
                frame(view("14:00", blocked, live, { t: "works", c: "is-out" }), "He is removed from the group. The keys still exist."),
                frame(view("14:05", blocked, live, { t: "deny added", c: "is-act" }), "Maya attaches an SCP that denies his user id."),
                frame(view("14:06", blocked, live, { t: "explicit deny", c: "is-done" }), "The next call with the old keys is refused."),
                frame(view("15:00", blocked, live, blocked), "The keys are still unexpired, but every member account refuses them."),
                frame(view("17:00", blocked, { t: "expired", c: "is-done" }, blocked), "<b>Conclusion.</b> The deny closes the gap. Remove the SCP after the keys expire."),
            ]);
        },
    };

    VIZ["t23-q-root"] = {
        title: "Unlocking a bucket with a short root session",
        legend: legend("act:this step", "done:finished", "out:refused"),
        build: () => sequence(["Admin", "STS", "Dev bucket"], [
            { from: "Admin", to: "Dev bucket", text: "delete policy", fail: true, note: "The bucket policy denies everyone, so the normal admin role is refused." },
            { from: "Admin", to: "STS", text: "AssumeRoot", note: "The security account asks STS, in a Region, for root in `111122223333`." },
            { at: "STS", text: "task policy", note: "The session is limited to `S3UnlockBucketPolicy` and lasts at most 900 seconds." },
            { from: "STS", to: "Admin", text: "temp keys", note: "STS returns temporary keys." },
            { from: "Admin", to: "Dev bucket", text: "delete policy", note: "With those keys the bucket policy is deleted." },
            { at: "Dev bucket", text: "unlocked", note: "Admins can reach the bucket again. Write a correct policy." },
            { at: "STS", text: "expires", note: "The keys stop working by themselves. No root password was ever created." },
        ]),
    };

    /* ==== 24. KMS and Envelope Encryption */
    VIZ["t24-envelope-flow"] = {
        title: "Storing and reading one delivery photo with envelope encryption",
        legend: legend("act:this step", "done:already done", "out:refused"),
        build: () => sequence(["App", "KMS", "S3"], [
            { at: "App", text: "photo 400 KB", note: "The app has the photo of parcel `KP-7F3K9Q`. It is far above the `4,096` byte limit of `Encrypt`." },
            { from: "App", to: "KMS", text: "GenerateDataKey", note: "The app asks for a data key under `alias/kitepost-photos`, with context `parcelId = KP-7F3K9Q`." },
            { from: "KMS", to: "App", text: "key + locked key", note: "KMS returns one new key twice: in plaintext, and encrypted under the KMS key. The KMS key stays inside." },
            { at: "App", text: "AES-256-GCM", note: "The app encrypts the photo itself with the plaintext key. The photo never goes to KMS." },
            { at: "App", text: "erase key", note: "The plaintext key is wiped from memory. Only the encrypted copy remains." },
            { from: "App", to: "S3", text: "photo + locked key", note: "The ciphertext and the encrypted data key are stored together. Neither is readable without KMS." },
            { from: "S3", to: "App", text: "both, later", note: "Weeks later a claim is checked. The app reads both pieces back." },
            { from: "App", to: "KMS", text: "Decrypt key", note: "Only the small encrypted data key goes to KMS, with the same context. KMS checks permission." },
            { from: "KMS", to: "App", text: "plaintext key", note: "KMS returns the plaintext data key, and the request is logged in CloudTrail." },
            { at: "App", text: "open photo", note: "The app decrypts the photo locally. Two KMS calls in all, and no photo byte ever went to KMS." },
        ]),
    };

    VIZ["t24-q-cross"] = {
        title: "The security account asks the production key to decrypt",
        legend: legend("act:being checked", "done:allows", "out:refuses"),
        options: [
            { value: "iam", label: "Only IAM" },
            { value: "both", label: "Both sides" },
        ],
        build(opt = "iam") {
            const spec = {
                nodes: { role: [0, 0, "claims-review", "4444…6666"], iam: [1, 0, "IAM policy", "caller side"], pol: [2, 0, "Key policy", "owner side"], key: [3, 0, "KMS key", "1234…9012"] },
                edges: ["role>iam", "iam>pol", "pol>key"],
            };
            const start = [
                { cap: "Start", note: "The role `claims-review` in `444455556666` calls `Decrypt` with the ARN of a key in `123456789012`." },
                { act: "role role>iam iam", note: "First check: does the IAM policy in the caller's account allow `kms:Decrypt` on this key ARN?" },
                { done: "iam", act: "iam>pol pol", sub: { iam: "Allow" }, note: "It does. Second check: does the key policy, in the key's account, name `444455556666`?" },
            ];
            if (opt === "iam") {
                return steps(spec, start.concat([
                    { out: "pol", sub: { pol: "not named" }, note: "The key policy names only the production account. IAM in another account cannot give access to this key." },
                    { out: "pol key", sub: { key: "denied" }, cap: "Denied", note: "`AccessDeniedException`. Adding more IAM permissions changes nothing." },
                    { out: "role", cap: "Denied", note: "Both sides must say yes. Here only one did." },
                ]));
            }
            return steps(spec, start.concat([
                { act: "pol", sub: { pol: "names 4444" }, note: "Maya adds a statement that names `arn:aws:iam::444455556666:root` with `kms:Decrypt`." },
                { done: "pol", act: "pol>key key", sub: { key: "decrypts" }, note: "Both sides allow, and no Deny applies. KMS decrypts." },
                { done: "role key", cap: "Allowed", note: "The key's account decides who can; the caller's account decides who does. The call is logged in both." },
            ]));
        },
    };

    VIZ["t24-q-disable"] = {
        title: "A disabled key and an attached EBS volume",
        legend: legend("act:this step", "done:works", "out:fails"),
        build: () => steps({
            nodes: { key: [0, 0.5, "KMS key", "enabled"], ec2: [1.2, 0, "Instance", "running"], vol: [2.4, 0, "EBS volume", "attached"], app: [1.2, 1, "Portal reads", "photos"] },
            edges: ["key>ec2:Decrypt", "ec2>vol:data", "key>app:Decrypt"],
        }, [
            { cap: "Healthy", note: "The volume was attached earlier: EC2 had KMS decrypt its data key and holds the plaintext key in the Nitro hardware." },
            { act: "ec2 vol ec2>vol", note: "Disk reads and writes use the data key on the host. KMS is not called for them." },
            { out: "key", sub: { key: "disabled" }, cap: "Key disabled", note: "Someone disables the key. New cryptographic requests now fail." },
            { act: "key>app", out: "app", sub: { app: "refused" }, note: "The portal asks KMS to decrypt a data key for a photo: `DisabledException`. Users see this at once." },
            { done: "ec2 vol", cap: "Still running", note: "The server keeps working, because its data key is already in the hardware. The problem is hidden." },
            { act: "vol", sub: { vol: "detached" }, note: "Later the volume is detached. EBS removes the data key from the host." },
            { out: "vol ec2", idle: "ec2>vol", sub: { vol: "attach fails", ec2: "no disk" }, note: "Attach again: EC2 must ask KMS to decrypt the data key, and the key is disabled. The attach fails." },
            { done: "key ec2 vol app ec2>vol", sub: { key: "enabled", ec2: "running", vol: "attached", app: "works" }, cap: "Key enabled", note: "Enable the key and attach again. Disabling is reversible, so nothing is lost. After deletion it would be." },
        ]),
    };

    /* ==== 27. VPC Design: Addressing, NAT and IPv6 */
    VIZ["t27-regional"] = {
        title: "A regional NAT gateway follows the app into a third zone",
        legend: legend("act:this step", "done:in use", "cmp:waiting or detour"),
        build: () => steps({
            nodes: {
                a: [0, 0, "App in 1a", "10.20.10.x"], b: [0, 1, "App in 1b", "10.20.11.x"], c: [0, 2, "App in 1c", "no tasks yet"],
                nat: [1.3, 1, "Regional NAT", "one gateway id"], igw: [2.5, 1, "Internet GW"],
            },
            edges: ["a>nat", "b>nat", "c>nat", "nat>igw"],
        }, [
            { ghost: "c", hide: "c>nat", done: "a b a>nat b>nat nat>igw", sub: { nat: "zones: 1a, 1b" }, note: "The gateway covers the zones that have network interfaces: 1a and 1b." },
            { act: "c", sub: { c: "first task starts" }, note: "A task starts in 1c. It has a network interface there." },
            { act: "c>nat", cmp: "c", sub: { nat: "zones: 1a, 1b" }, note: "The route table already points at the same gateway id. No change is needed." },
            { act: "c>nat nat nat>igw", cmp: "c", say: { "c>nat": "cross-zone" }, note: "The gateway is not in 1c yet. Traffic from 1c is processed in another zone." },
            { act: "nat", cmp: "c", sub: { nat: "expanding to 1c" }, note: "It detects the new interface and expands. This can take up to 60 minutes." },
            { done: "c c>nat nat", sub: { c: "10.20.12.x", nat: "zones: 1a, 1b, 1c" }, say: { "c>nat": "same zone" }, note: "Now 1c is covered and its traffic stays in its own zone." },
            { done: "a b c a>nat b>nat c>nat nat nat>igw igw", cap: "One id, three zones", note: "You did not create a gateway, a public subnet or a route for the new zone. If 1c empties, the gateway leaves it again." },
        ]),
    };

    VIZ["t27-nat-path"] = {
        title: "One request from 10.20.10.25 to a server, and the reply",
        legend: legend("act:packet here", "done:passed"),
        build: () => steps({
            nodes: {
                app: [0, 0, "Instance", "10.20.10.25"], nat: [1.2, 0, "NAT gateway", "10.20.0.40"],
                igw: [2.4, 0, "Internet GW", "EIP 203.0.113.10"], web: [3.6, 0, "Server", "198.51.100.7"],
            },
            edges: ["app>nat", "nat>igw", "igw>web"],
            groups: [[0, 0, 0, 0, "private"], [1, 0, 1, 0, "public"]],
            trail: "idle",
        }, [
            { cap: "Start", note: "The instance has no public address. Its route table sends `0.0.0.0/0` to the NAT gateway." },
            { act: "app app>nat", say: { "app>nat": "from .10.25" }, note: "The packet leaves with source `10.20.10.25` and destination `198.51.100.7`." },
            { act: "nat", sub: { nat: "notes the port" }, note: "The NAT gateway replaces the source with its own private address and a port, and remembers the pair." },
            { act: "nat>igw igw", say: { "nat>igw": "from .0.40" }, note: "The public subnet's table sends it to the internet gateway." },
            { act: "igw>web web", say: { "igw>web": "from EIP" }, note: "The internet gateway swaps the private address for the Elastic IP `203.0.113.10`." },
            { act: "web igw>web", say: { "igw>web": "reply to EIP" }, note: "The server replies to the Elastic IP. It never sees `10.20.10.25`." },
            { act: "igw nat>igw nat", say: { "nat>igw": "to .0.40" }, note: "The internet gateway turns the Elastic IP back into the NAT gateway's private address." },
            { act: "nat app>nat app", say: { "app>nat": "to .10.25" }, note: "The NAT gateway looks up the port and sends the reply to the instance." },
            { done: "app nat igw web", cap: "Two translations", note: "Traffic starts inside only. A stranger has no entry to look up, so it cannot start a connection inwards." },
        ]),
    };

    VIZ["t27-q-ports"] = {
        title: "130,000 connections to one destination",
        legend: legend("act:being added", "done:carried", "out:refused"),
        options: [
            { value: "one", label: "One address" },
            { value: "three", label: "Three addresses" },
            { value: "reuse", label: "Reuse connections" },
        ],
        build(opt = "one") {
            const step = (rows, note) => ({ rows, note });
            if (opt === "one") {
                return rowSteps([
                    step({ "Address 1": ["0 of 55,000"], Waiting: [], Refused: [] }, "One NAT address. The destination is one IP, port and protocol."),
                    step({ "Address 1": [["20,000", "act"]], Waiting: [], Refused: [] }, "The planner opens a new connection for each call and keeps it."),
                    step({ "Address 1": [["40,000", "act"]], Waiting: [], Refused: [] }, "The open connections pile up."),
                    step({ "Address 1": [["55,000 full", "done"]], Waiting: [["75,000 more", "cmp"]], Refused: [] }, "At 55,000 the address has no free port for this destination."),
                    step({ "Address 1": [["55,000 full", "done"]], Waiting: [], Refused: [["75,000 fail", "out"]] }, "New connections fail and `ErrorPortAllocation` rises. Old ones keep working."),
                    step({ "Address 1": [["55,000 full", "done"]], Waiting: [], Refused: [["75,000 fail", "out"]] , "Other servers": [["still fine", "done"]] }, "<b>Conclusion.</b> The limit is per destination and address, so other destinations work while the map calls fail."),
                ]);
            }
            if (opt === "three") {
                return rowSteps([
                    step({ "Address 1": ["0"], "Address 2": ["0"], "Address 3": ["0"] }, "Three addresses, so three separate pools of 55,000 for the same destination."),
                    step({ "Address 1": [["43,000", "act"]], "Address 2": ["0"], "Address 3": ["0"] }, "Connections spread over the addresses. The split shown is illustrative."),
                    step({ "Address 1": [["43,000", "done"]], "Address 2": [["43,000", "act"]], "Address 3": ["0"] }, "The second address takes its share."),
                    step({ "Address 1": [["43,000", "done"]], "Address 2": [["43,000", "done"]], "Address 3": [["44,000", "act"]] }, "The third address takes the rest. All 130,000 fit."),
                    step({ "Address 1": [["43,000", "done"]], "Address 2": [["43,000", "done"]], "Address 3": [["44,000", "done"]], "Spare room": [["35,000", "cmp"]] }, "Room for 165,000 leaves a spare 35,000."),
                    step({ "Address 1": [["43,000", "done"]], "Address 2": [["43,000", "done"]], "Address 3": [["44,000", "done"]], "Partner": [["allow 3 IPs", "act"]] }, "<b>Conclusion.</b> More addresses buy room, at $3.65 a month each. The provider must allow all three."),
                ]);
            }
            return rowSteps([
                step({ Requests: [["130,000", "cmp"]], Pool: [], "NAT ports used": ["0"] }, "The same work, sent through a pool of open connections."),
                step({ Requests: [["129,500", "cmp"]], Pool: [["500 opened", "act"]], "NAT ports used": [["500", "act"]] }, "The first 500 requests open 500 connections."),
                step({ Requests: [["129,000", "cmp"]], Pool: [["500 reused", "done"]], "NAT ports used": ["500"] }, "The next 500 requests use the same connections."),
                step({ Requests: [["65,000", "cmp"]], Pool: [["500 reused", "done"]], "NAT ports used": ["500"] }, "Halfway through, the port count has not moved."),
                step({ Requests: [["0 left", "done"]], Pool: [["500 reused", "done"]], "NAT ports used": [["500", "done"]] }, "All requests are done."),
                step({ Requests: [["0 left", "done"]], Pool: [["keepalive on", "act"]], "NAT ports used": [["500 of 55,000", "done"]] }, "<b>Conclusion.</b> Reuse removes the problem at its source. Keep quiet sockets alive within 350 seconds."),
            ]);
        },
    };

    VIZ["t27-q-ipv6"] = {
        title: "Route planner task with an IPv6 address",
        legend: legend("act:this step", "done:allowed", "out:refused or exposed", "cmp:only guard"),
        options: [
            { value: "igw", label: "Internet gateway" },
            { value: "eigw", label: "Egress-only gateway" },
        ],
        build(opt = "igw") {
            const gate = opt === "igw" ? "Internet GW" : "Egress-only GW";
            const spec = {
                nodes: { task: [0, 0.5, "Task", "IPv6"], gw: [1.3, 0.5, gate, "route ::/0"], api: [2.7, 0, "Partner API"], stranger: [2.7, 1, "Stranger"] },
                edges: ["task>gw", "gw>api", "stranger>gw~"],
                trail: "idle",
            };
            const common = [
                { cap: "Route ::/0", note: "The app subnet has a `::/0` route to the " + (opt === "igw" ? "internet gateway." : "egress-only internet gateway.") },
                { act: "task task>gw gw gw>api api", note: "The task starts a connection to the partner. It goes out with its own IPv6 address." },
                { act: "api gw>api task>gw task", say: { "gw>api": "reply" }, note: "The reply comes back to the task." },
                { act: "stranger stranger>gw gw", say: { "stranger>gw": "new connection" }, note: "A stranger who learns the address tries to connect to the task." },
            ];
            return steps(spec, common.concat(opt === "igw"
                ? [
                    { act: "task>gw", cmp: "task", say: { "stranger>gw": "passed on" }, sub: { task: "only SG guards" }, note: "The internet gateway passes it on. Only the security group can stop it now." },
                    { out: "task", cmp: "stranger", sub: { task: "one bad rule" }, cap: "Exposed", note: "An IPv6 rule open to `::/0` would let the stranger in." },
                ]
                : [
                    { out: "stranger", cmp: "gw", say: { "stranger>gw": "dropped" }, note: "The gateway has no connection that this packet belongs to." },
                    { done: "task gw api", out: "stranger", cap: "Outbound only", note: "The task calls out, and nobody can call in. The gateway itself costs nothing." },
                ]));
        },
    };

    VIZ["t27-q-flow"] = {
        title: "Portal 10.20.10.25 calls the database 10.20.20.15:5432",
        legend: legend("act:this step", "done:allowed", "out:rejected"),
        build: () => sequence(["Portal", "Data ACL", "Database"], [
            { at: "Portal", text: "port 49152", note: "The portal opens a connection from a temporary port, 49152." },
            { from: "Portal", to: "Data ACL", text: "to 5432", note: "The request reaches the data subnet." },
            { from: "Data ACL", to: "Database", text: "inbound ok", note: "The inbound rule allows port 5432. The security group allows it too. Flow log: ACCEPT." },
            { from: "Database", to: "Data ACL", text: "reply to 49152", note: "The database answers. The security group remembers the request and lets the reply go." },
            { from: "Data ACL", to: "Portal", text: "rejected", fail: true, note: "The ACL remembers nothing. No outbound rule covers port 49152. Flow log: REJECT." },
            { at: "Portal", text: "times out", note: "The portal never gets an answer and waits until it gives up." },
            { at: "Data ACL", text: "add outbound", note: "Add an outbound rule for TCP ports 1024–65535 to `10.20.0.0/16`." },
            { from: "Data ACL", to: "Portal", text: "reply passes", note: "<b>Conclusion.</b> Stateless rules need both directions: the request port in, the temporary ports out." },
        ]),
    };

    /* ==== 28. Private Access: VPC Endpoints and PrivateLink */
    VIZ["t28-route"] = {
        title: "A private route table picks a path for three destinations",
        legend: legend("act:this packet", "done:delivered", "cmp:compared"),
        build: () => rowSteps([
            { rows: { Packet: ["waiting"], Routes: ["10.20.0.0/16 → local", "0.0.0.0/0 → NAT"] }, note: "The table of a private app subnet before any endpoint. Everything outside the VPC goes to NAT." },
            { rows: { Packet: [["to S3", "act"]], Routes: ["10.20.0.0/16 → local", ["0.0.0.0/0 → NAT", "act"]] }, note: "A request to S3 matches only `0.0.0.0/0`. It leaves through NAT and costs $0.045 per GB." },
            { rows: { Packet: ["waiting"], Routes: ["10.20.0.0/16 → local", ["S3 prefix list → vpce", "act"], "0.0.0.0/0 → NAT"] }, note: "You attach a gateway endpoint to this table. AWS adds the S3 route itself." },
            { rows: { Packet: [["to S3", "act"]], Routes: ["10.20.0.0/16 → local", ["S3 prefix list → vpce", "cmp"], ["0.0.0.0/0 → NAT", "cmp"]] }, note: "S3 now matches two routes. The longest prefix, the most specific one, wins." },
            { rows: { Packet: [["to S3", "done"]], Routes: ["10.20.0.0/16 → local", ["S3 prefix list → vpce", "done"], "0.0.0.0/0 → NAT"] }, note: "The request takes the endpoint. No code changed, and there is no charge." },
            { rows: { Packet: [["to a payment API", "act"]], Routes: ["10.20.0.0/16 → local", "S3 prefix list → vpce", ["0.0.0.0/0 → NAT", "act"]] }, note: "An internet address is not in the S3 list, so it still uses NAT." },
            { rows: { Packet: [["to S3 us-west-2", "act"]], Routes: ["10.20.0.0/16 → local", ["S3 prefix list → vpce", "cmp"], ["0.0.0.0/0 → NAT", "act"]] }, note: "<b>Conclusion.</b> The prefix list covers S3 of this Region only, so a bucket in another Region still goes through NAT." },
        ]),
    };

    VIZ["t28-dns"] = {
        title: "SendMessage from the portal with a private DNS endpoint",
        legend: legend("act:this step", "done:done", "cmp:looked up"),
        build: () => sequence(["Portal", "VPC DNS", "Endpoint card", "SQS"], [
            { at: "Portal", text: "SendMessage", note: "The code calls the normal Regional endpoint of SQS. Nothing in it mentions a VPC endpoint." },
            { from: "Portal", to: "VPC DNS", text: "sqs.us-east-1…?", note: "First the SDK needs an address for `sqs.us-east-1.amazonaws.com`." },
            { at: "VPC DNS", text: "private zone", note: "The hidden private hosted zone holds this name, because private DNS is on." },
            { from: "VPC DNS", to: "Portal", text: "10.20.10.40", note: "The answer is a private address of a card in the VPC." },
            { from: "Portal", to: "Endpoint card", text: "HTTPS 443", note: "The request goes to the card. Its security group must allow 443 from `portal-sg`." },
            { from: "Endpoint card", to: "SQS", text: "PrivateLink", note: "PrivateLink carries it to SQS on the AWS network." },
            { from: "SQS", to: "Portal", text: "MessageId", note: "<b>Conclusion.</b> Same code, same name, private path. Only the DNS answer changed." },
        ]),
    };

    VIZ["t28-q-job"] = {
        title: "480 GB a month of photo reads on two paths",
        legend: legend("act:billed", "done:free", "out:worse"),
        options: [
            { value: "interface", label: "Interface endpoint" },
            { value: "gateway", label: "Gateway endpoint" },
        ],
        build(opt = "interface") {
            const view = (path, cost, state) => stackHTML(rowHTML("Path", path), rowHTML("Month", [{ t: cost, c: state }]));
            const job = { t: "claims job", c: "is-act" };
            const card = (zone, state) => ({ t: `card ${zone}`, c: state });
            if (opt === "interface") return [
                frame(view([job, "NAT", "S3"], "NAT $21.60", ""), "Today: 480 GB × $0.045 = $21.60 of NAT processing."),
                frame(view([job, card("1a", "is-act"), "S3"], "hours $7.30", "is-act"), "An interface endpoint puts a card in zone `us-east-1a`: $7.30 a month."),
                frame(view([job, card("1a", "is-done"), card("1b", "is-act"), "S3"], "hours $14.60", "is-act"), "A second card for zone `us-east-1b`, so one zone is not a single point of failure."),
                frame(view([job, card("1a", "is-done"), card("1b", "is-done"), card("1c", "is-act"), "S3"], "hours $21.90", "is-act"), "A third card for `us-east-1c`. These hours are billed even when the job is idle."),
                frame(view([job, "3 cards", { t: "480 GB", c: "is-act" }, "S3"], "+ data $4.80", "is-act"), "The job's bytes cost $0.01 per GB: $4.80 more."),
                frame(view([job, "3 cards", "S3"], "total $26.70", "is-out"), "<b>Conclusion.</b> $26.70 is more than the $21.60 you wanted to remove."),
            ];
            return [
                frame(view([job, "NAT", "S3"], "NAT $21.60", ""), "Today: the job's S3 traffic follows the default route to NAT."),
                frame(view([job, { t: "route table", c: "is-act" }, "S3"], "setting up", "is-act"), "You create a gateway endpoint and pick the private route tables."),
                frame(view([job, { t: "connections drop", c: "is-out" }, "S3"], "setting up", "is-act"), "Open S3 connections drop once. Do this when no critical job is running."),
                frame(view([job, { t: "S3 prefix list → vpce", c: "is-done" }, "S3"], "no charge", "is-done"), "AWS adds the S3 route. It is more specific than the default route."),
                frame(view([job, { t: "endpoint", c: "is-act" }, { t: "480 GB", c: "is-act" }], "$0.00 so far", "is-done"), "The job reads its 480 GB through the endpoint, with no code change."),
                frame(view([job, { t: "endpoint", c: "is-done" }, { t: "S3", c: "is-done" }], "total $0.00", "is-done"), "<b>Conclusion.</b> A free route removes the $21.60. NAT stays only for other traffic."),
            ];
        },
    };

    VIZ["t28-q-timeout"] = {
        title: "The portal calls SQS through the endpoint",
        legend: legend("act:moving", "done:allowed", "out:blocked"),
        options: [
            { value: "default", label: "Default group" },
            { value: "fixed", label: "endpoint-sg" },
        ],
        build(opt = "default") {
            const spec = { nodes: { portal: [0, 0, "portal-sg", "server"], dns: [1, 0, "Private DNS"], card: [2, 0, "Endpoint card", opt === "default" ? "default group" : "endpoint-sg"], sqs: [3, 0, "SQS"] },
                edges: ["portal>dns:name?", "dns>card:address", "card>sqs:PrivateLink"] };
            const start = [
                { cap: "Setup", note: "The endpoint exists and private DNS is on." },
                { act: "portal portal>dns", note: "The SDK resolves the SQS name." },
                { act: "dns dns>card", note: "The answer is the card's private address, so the packets head for the card." },
            ];
            return steps(spec, start.concat(opt === "default" ? [
                { out: "card", sub: { card: "443 refused" }, note: "The default group admits only its own members. `portal-sg` is not one." },
                { out: "card portal", sub: { portal: "waiting" }, note: "No error comes back. The connection just hangs." },
                { out: "card portal", sub: { portal: "timeout" }, cap: "Timeout", note: "<b>Conclusion.</b> A timeout points at the network: here the endpoint's security group." },
            ] : [
                { done: "card", sub: { card: "443 from portal" }, note: "`endpoint-sg` allows TCP 443 from `portal-sg`." },
                { act: "card>sqs sqs", note: "PrivateLink takes the request to SQS." },
                { done: "portal dns card sqs", sub: { portal: "MessageId" }, cap: "Sent", note: "<b>Conclusion.</b> With port 443 open, the same code works." },
            ]));
        },
    };

    VIZ["t28-q-bucket"] = {
        title: "Three callers meet two bucket policies",
        legend: legend("act:being checked", "done:not denied", "out:denied"),
        options: [
            { value: "all", label: "Deny all outside" },
            { value: "portal", label: "Deny portal only" },
        ],
        build(opt = "all") {
            const rule = opt === "all" ? "Deny if not via endpoint" : "Deny if portal role AND not via endpoint";
            const names = ["portal via endpoint", "portal via NAT", "Maya in console"];
            const results = opt === "all" ? ["done", "out", "out"] : ["done", "out", "done"];
            const notes = opt === "all"
                ? ["The portal comes through the endpoint, so the condition is false.", "The portal through NAT is refused, as intended.", "Maya's console does not use the endpoint. She is refused too."]
                : ["Through the endpoint the second condition is false, so no Deny.", "Portal role and outside the endpoint: both true, so Deny.", "Maya is not the portal role. The first condition is false, so no Deny."];
            const rows = (count, active) => ({ Rule: [rule], Callers: names.map((name, index) => [name, index < count ? results[index] : index === active ? "act" : "ghost"]) });
            const list = [{ rows: rows(0, -1), note: "The same three callers try to read one photo." }];
            names.forEach((name, index) => {
                list.push({ rows: rows(index, index), note: `Check: ${name}.` });
                list.push({ rows: rows(index + 1, -1), note: notes[index] });
            });
            list.push({ rows: { ...rows(3, -1), Result: [opt === "all" ? ["2 of 3 refused", "out"] : ["1 of 3 refused", "done"]] }, note: opt === "all" ? "<b>Conclusion.</b> The rule locks out admins. It checks the door and forgets who is asking." : "<b>Conclusion.</b> Only the portal is fenced to the endpoint. Everyone else keeps their normal access." });
            return rowSteps(list);
        },
    };

    VIZ["t28-q-partner"] = {
        title: "Oakline reaches the Kitepost tracking API",
        legend: legend("act:this step", "done:working", "out:impossible"),
        options: [
            { value: "peering", label: "VPC peering" },
            { value: "service", label: "Endpoint service" },
        ],
        build(opt = "peering") {
            if (opt === "peering") return steps({
                nodes: { oak: [0, 0, "Oakline VPC", "10.20.0.0/16"], kp: [2, 0, "Kitepost VPC", "10.20.0.0/16"] },
                edges: ["oak>kp:peering"],
                trail: "idle",
            }, [
                { cap: "Request", note: "Oakline wants to call one Kitepost API privately. Both VPCs use `10.20.0.0/16`." },
                { act: "oak>kp", note: "Peering would join the two whole networks, in both directions." },
                { cmp: "oak", sub: { oak: "has 10.20.10.5" }, note: "Oakline may have a server at `10.20.10.5`." },
                { cmp: "oak kp", sub: { kp: "has 10.20.10.5" }, note: "Kitepost's range holds the same address." },
                { out: "oak", sub: { oak: "stays local" }, cap: "No route", note: "A packet for `10.20.10.5` stays inside the sender's own VPC: the local route owns that range." },
                { out: "oak kp", cap: "Refused", note: "<b>Conclusion.</b> Overlapping ranges cannot be peered, and peering would expose far more than one API." },
            ]);
            return steps({
                nodes: { app: [0, 0, "Oakline app"], card: [1, 0, "Endpoint", "in Oakline VPC"], nlb: [2, 0, "NLB", "endpoint service"], api: [3, 0, "Tracking API"] },
                edges: ["app>card:HTTPS", "card>nlb:PrivateLink", "nlb>api"],
            }, [
                { cap: "Publish", note: "Kitepost puts an NLB in front of the API and creates an endpoint service." },
                { act: "nlb", note: "Only account `999988887777` is an allowed principal." },
                { act: "card", note: "Oakline creates an interface endpoint with the service name." },
                { act: "nlb card>nlb", sub: { nlb: "accepted" }, note: "Kitepost accepts the connection request." },
                { act: "app app>card", note: "Oakline's app calls an address inside its own VPC." },
                { act: "api nlb>api", note: "The NLB sends the request to a tracking server." },
                { done: "app card nlb api app>card card>nlb nlb>api", cap: "Working", note: "<b>Conclusion.</b> One API is shared, one way, and the overlapping ranges never meet." },
            ]);
        },
    };

    /* ==== 29. Connecting Networks: Peering, Transit Gateway, VPN and Direct Connect */
    VIZ["t29-failover"] = {
        title: "The office VPN loses one tunnel",
        legend: legend("act:this step", "done:carrying traffic", "out:down", "cmp:standby"),
        build: () => steps({
            nodes: { office: [0, 0.5, "Office", "192.168/16"], t1: [1.2, 0, "Tunnel 1", "AZ a"], t2: [1.2, 1, "Tunnel 2", "AZ b"], tgw: [2.4, 0.5, "TGW"], prod: [3.4, 0.5, "Prod VPC", "10.20/16"] },
            edges: ["office>t1", "office>t2", "t1>tgw", "t2>tgw", "tgw>prod"],
            px: 150,
        }, [
            { cap: "Start", note: "One VPN connection, two tunnels. Each tunnel ends in a different Availability Zone." },
            { act: "office>t1 t1 t1>tgw tgw>prod", sub: { t1: "up, preferred", t2: "up" }, note: "Both are up. AWS to office prefers one of them, here tunnel 1." },
            { done: "office t1 office>t1 t1>tgw tgw prod tgw>prod", act: "office>t2 t2 t2>tgw", note: "Office to AWS may use both tunnels, so your firewall must accept replies on either." },
            { out: "t1", idle: "office>t1 t1>tgw", sub: { t1: "replaced" }, note: "AWS replaces the endpoint of tunnel 1. That tunnel stops." },
            { cmp: "office tgw", note: "`TunnelState` for the connection drops below 1. BGP withdraws the routes of the dead tunnel." },
            { act: "tgw>prod office>t2 t2>tgw t2", sub: { t2: "now preferred" }, note: "Traffic moves to tunnel 2. This works only if you configured it on your device." },
            { act: "t1 office>t1 t1>tgw", sub: { t1: "up again" }, note: "The new endpoint is ready and tunnel 1 comes back." },
            { done: "office t1 t2 tgw prod office>t1 office>t2 t1>tgw t2>tgw tgw>prod", cap: "Both up", note: "Two tunnels cover the AWS side. A broken office firewall needs a second device and connection." },
        ]),
    };

    VIZ["t29-lookup"] = {
        title: "A packet through the Transit Gateway, and one that is refused",
        legend: legend("act:this step", "done:passed", "out:dropped", "cmp:read"),
        build: () => steps({
            nodes: {
                office: [0, 0, "Office", "192.168.5.9"], dev: [0, 1.4, "Dev VPC", "10.30.1.5"],
                rto: [1.3, 0, "rt-office", "prod, dev"], rtd: [1.3, 1.4, "rt-dev", "office only"],
                prod: [2.6, 0.7, "Prod VPC", "10.20.20.15"],
            },
            edges: ["office>rto", "rto>prod", "dev>rtd", "rtd>prod~"],
            groups: [[1.3, 0, 1.3, 1.4, "Transit Gateway"]],
            px: 190,
        }, [
            { cap: "Two packets", note: "The office and dev each send a packet to the database address `10.20.20.15`." },
            { act: "office office>rto", note: "The office packet arrives on the VPN attachment." },
            { act: "rto", note: "That attachment is associated with `rt-office`, so only this table is read." },
            { cmp: "rto", act: "rto>prod", sub: { rto: "10.20/16 match" }, note: "`10.20.20.15` matches `10.20.0.0/16`, propagated by the prod attachment." },
            { done: "office rto", act: "prod", note: "The prod VPC receives it. Its security groups and network ACLs still decide." },
            { act: "dev dev>rtd", note: "Now the dev packet arrives on the dev attachment." },
            { act: "rtd", note: "It reads `rt-dev`. Prod never propagated into this table." },
            { out: "rtd dev", hide: "rtd>prod", sub: { rtd: "no route" }, note: "No line matches, so the packet is dropped and `PacketDropCountNoRoute` grows." },
            { done: "office rto prod", cap: "Segmented", note: "The same router serves both. The table chosen by association decides what each may reach." },
        ]),
    };

    VIZ["t29-q-transit"] = {
        title: "An office packet wants to reach dev",
        legend: legend("act:this step", "done:passed", "out:refused"),
        options: [{ value: "peering", label: "Via the peering" }, { value: "tgw", label: "Transit Gateway" }],
        build(opt = "peering") {
            if (opt === "peering") {
                return steps({
                    nodes: { office: [0, 0, "Office", "192.168/16"], prod: [1.3, 0, "Prod VPC", "VGW"], dev: [2.6, 0, "Dev VPC", "10.30/16"] },
                    edges: ["office>prod:VPN", "prod>dev:peering"], px: 200,
                }, [
                    { cap: "Start", note: "The VPN ends on the VGW of prod. Prod and dev are peered." },
                    { act: "office office>prod", note: "A packet for `10.30.1.5` leaves the office through the VPN." },
                    { act: "prod", sub: { prod: "packet inside" }, note: "It is now in the prod VPC, coming from a gateway." },
                    { act: "prod>dev", note: "To reach dev it would have to leave again through the peering." },
                    { out: "dev", idle: "prod>dev", sub: { dev: "never reached" }, note: "A peering does no edge-to-edge routing. Extra routes do not change that." },
                    { out: "prod dev", cap: "Dead end", note: "Peering connects the two VPCs to each other and to nothing behind them." },
                ]);
            }
            return steps({
                nodes: { office: [0, 0.5, "Office", "192.168/16"], tgw: [1.3, 0.5, "TGW"], prod: [2.6, 0, "Prod VPC", "10.20/16"], dev: [2.6, 1, "Dev VPC", "10.30/16"] },
                edges: ["office>tgw:VPN", "tgw>prod", "tgw>dev"], px: 200,
            }, [
                { cap: "Start", note: "Prod, dev and the VPN are three attachments of one Transit Gateway." },
                { act: "office office>tgw", note: "The office packet for `10.30.1.5` arrives at the TGW." },
                { act: "tgw", sub: { tgw: "looks up" }, note: "The table of the VPN attachment has `10.30.0.0/16` with target dev." },
                { act: "tgw>dev dev", note: "The TGW passes it to the dev VPC." },
                { done: "office tgw dev office>tgw", act: "tgw>dev", note: "The reply uses dev's route `192.168.0.0/16 -> tgw` and returns to the office." },
                { done: "office tgw dev prod office>tgw tgw>prod tgw>dev", cap: "Transit", note: "One VPN serves both VPCs, because a TGW forwards between attachments." },
            ]);
        },
    };

    VIZ["t29-q-segment"] = {
        title: "What dev can reach, with one table or three",
        legend: legend("act:this step", "done:intended", "out:not wanted"),
        options: [{ value: "one", label: "Default table" }, { value: "three", label: "Three tables" }],
        build(opt = "one") {
            const view = (tables, result, note) => frame(stackHTML(
                panesHTML(tables.map(([title, items]) => ({ title, items, stack: true }))),
                rowHTML("dev → prod", [result])), note);
            const wait = { t: "not tried", c: "is-ghost" };
            if (opt === "one") {
                return [
                    view([["Default table", ["empty"]]], wait, "One table. Every attachment is associated with it and propagates into it."),
                    view([["Default table", [{ text: "10.20/16 prod", cls: "is-act" }]]], wait, "Prod attaches and writes its range."),
                    view([["Default table", ["10.20/16 prod", { text: "10.30/16 dev", cls: "is-act" }]]], wait, "Dev attaches and writes its range."),
                    view([["Default table", ["10.20/16 prod", "10.30/16 dev", { text: "192.168/16 office", cls: "is-act" }]]], wait, "The office VPN propagates `192.168.0.0/16`."),
                    view([["Default table", [{ text: "10.20/16 prod", cls: "is-act" }, "10.30/16 dev", "192.168/16 office"]]], { t: "10.20.20.15?", c: "is-act" }, "A dev packet for the database reads this table and finds a line."),
                    view([["Default table", [{ text: "10.20/16 prod", cls: "is-out" }, "10.30/16 dev", "192.168/16 office"]]], { t: "delivered", c: "is-out" }, "<b>Conclusion.</b> The network lets dev into prod. Only security groups are left."),
                ];
            }
            const t = (prod, dev, office) => [["rt-prod", prod], ["rt-dev", dev], ["rt-office", office]];
            const officeRoute = { text: "192.168/16", cls: "is-done" };
            return [
                view(t(["empty"], ["empty"], ["empty"]), wait, "Three tables. Each attachment is associated with its own."),
                view(t([officeRoute], ["empty"], ["empty"]), wait, "The office propagates into `rt-prod`."),
                view(t([officeRoute], [officeRoute], ["empty"]), wait, "The office propagates into `rt-dev` too."),
                view(t([officeRoute], [officeRoute], [{ text: "10.20/16", cls: "is-done" }]), wait, "Prod propagates only into `rt-office`."),
                view(t([officeRoute], [officeRoute], ["10.20/16", { text: "10.30/16", cls: "is-done" }]), wait, "Dev propagates only into `rt-office`."),
                view(t([officeRoute], [{ text: "192.168/16", cls: "is-act" }], ["10.20/16", "10.30/16"]), { t: "10.20.20.15?", c: "is-act" }, "A dev packet for the database reads `rt-dev`. No line covers `10.20`."),
                view(t([officeRoute], [officeRoute], ["10.20/16", "10.30/16"]), { t: "dropped", c: "is-done" }, "<b>Conclusion.</b> Dev and prod cannot meet, and both can still talk with the office."),
            ];
        },
    };

    VIZ["t29-q-backup"] = {
        title: "Which link carries traffic to 192.168.0.0/16",
        legend: legend("act:chosen route", "cmp:waiting", "out:failed or wrong"),
        options: [{ value: "static", label: "Static VPN route" }, { value: "bgp", label: "BGP on both" }],
        build(opt = "static") {
            const view = (dx, vpn, table, traffic, note) => frame(stackHTML(
                rowHTML("DX link", [dx]), rowHTML("VPN link", [vpn]), rowHTML("TGW table", table), rowHTML("traffic", [traffic])), note);
            const up = (t) => ({ t, c: "is-done" });
            const use = (t) => ({ t, c: "is-act" });
            const wrong = (t) => ({ t, c: "is-out" });
            const standby = (t) => ({ t, c: "is-cmp" });
            if (opt === "static") {
                return [
                    view(up("announces /16"), up("up"), [{ t: "empty", c: "is-ghost" }], "none", "Both links are up. The table is still empty."),
                    view(up("announces /16"), up("up"), [{ t: "/16 DX (learned)", c: "is-ghost" }], "none", "On the TGW, the DX attachment propagates into the table by BGP."),
                    view(use("announces /16"), up("up"), [use("/16 DX (learned)")], use("DX"), "DX propagates its route. Traffic uses DX, as intended."),
                    view(up("announces /16"), use("static added"), [use("/16 VPN (static)")], "?", "Someone adds a static route for the same `/16` towards the VPN."),
                    view(standby("hidden"), up("up"), [use("/16 VPN (static)")], wrong("VPN"), "Static beats propagated, so the DX route disappears from the table."),
                    view(standby("healthy, unused"), up("up"), [wrong("/16 VPN (static)")], wrong("VPN"), "<b>Conclusion.</b> The expensive line idles and the backup carries everything."),
                ];
            }
            return [
                view(up("announces /16"), up("announces /16"), [{ t: "empty", c: "is-ghost" }], "none", "Both links announce the same prefix with BGP."),
                view(up("announces /16"), up("announces /16"), [{ t: "/16 DX", c: "is-cmp" }, { t: "/16 VPN", c: "is-cmp" }], "none", "The TGW now has two candidates for the same prefix."),
                view(use("announces /16"), standby("announces /16"), [use("/16 DX (learned)")], use("DX"), "The DX gateway route ranks above the VPN route, so only DX is shown."),
                view(wrong("BGP down"), standby("announces /16"), [wrong("/16 DX withdrawn")], "?", "The DX session fails and its announcement stops."),
                view(wrong("BGP down"), use("announces /16"), [use("/16 VPN (learned)")], use("VPN"), "The VPN route now appears and traffic moves, at the speed of the tunnel."),
                view(up("announces /16"), standby("announces /16"), [use("/16 DX (learned)")], use("DX"), "<b>Conclusion.</b> DX returns, its route wins again and the VPN goes back to waiting."),
            ];
        },
    };

    /* ==== 30. Load Balancers in Depth */
    VIZ["t30-request"] = {
        title: "One portal request through portal-alb",
        legend: legend("act:active", "done:passed", "out:skipped", "cmp:waiting"),
        build: () => steps({
            nodes: {
                user: [0, 1, "Browser"], dns: [0, 0, "DNS"], node: [1, 1, "ALB node", "AZ a"], rules: [2, 1, "Rules"],
                tg: [3, 1, "portal-tg"], a: [4, 0, "portal 1a"], b: [4, 1, "portal 1b"], c: [4, 2, "portal 1c"],
            },
            edges: ["user>dns:name", "user>node:HTTPS", "node>rules", "rules>tg:forward", "tg>a", "tg>b", "tg>c"],
        }, [
            { cap: "GET /api/shipments", note: "A merchant opens `portal.kitepost.example`. Three servers wait in the target group." },
            { act: "user user>dns dns", note: "DNS returns the addresses of the load balancer nodes, one or more per enabled zone, with a 60 s time to live." },
            { act: "user>node node", sub: { node: "TLS ends here" }, note: "The browser picks one node. The node picks the certificate by SNI and decrypts." },
            { act: "node>rules rules", sub: { rules: "by priority" }, note: "The listener checks rules from the lowest priority number. `path-pattern /api/*` matches." },
            { act: "rules>tg tg", sub: { tg: "round robin" }, note: "The rule forwards to `portal-tg`. Only healthy targets are candidates." },
            { out: "c", sub: { c: "unhealthy" }, note: "`portal 1c` failed 2 checks in a row, so this node skips it." },
            { act: "tg>b b", sub: { b: "port 3000" }, note: "Cross-zone is on for an ALB, so the node in zone a may choose the server in zone b." },
            { act: "node", sub: { node: "adds headers" }, note: "The request carries `X-Forwarded-For` with the browser's address, because the server only sees the ALB." },
            { done: "user user>node node b", note: "The response goes back the same way. The target connection stays open and serves other clients next." },
        ]),
    };

    VIZ["t30-life"] = {
        title: "A target joins and leaves portal-tg",
        legend: legend("act:active", "done:in service", "out:not used", "cmp:waiting"),
        build: () => rowSteps([
            { rows: { "In service": [["1a", "done"], ["1b", "done"]], Waiting: [], Leaving: [] }, note: "Two healthy servers serve the portal." },
            { rows: { "In service": [["1a", "done"], ["1b", "done"]], Waiting: [["1c initial", "cmp"]], Leaving: [] }, note: "A third server is registered. Its state is `initial` and it gets no requests yet." },
            { rows: { "In service": [["1a", "done"], ["1b", "done"], ["1c healthy", "act"]], Waiting: [], Leaving: [] }, note: "One passing health check is enough for a new target to become `healthy`." },
            { rows: { "In service": [["1a", "done"], ["1b", "done"], ["1c slow start", "act"]], Waiting: [], Leaving: [] }, note: "With slow start set, its share of requests rises linearly instead of jumping to a full third." },
            { rows: { "In service": [["1a", "done"], ["1c", "done"]], Waiting: [["1b unhealthy", "out"]], Leaving: [] }, note: "`1b` fails 2 checks in a row, about 60 s. It gets no more requests." },
            { rows: { "In service": [["1a", "done"], ["1c", "done"], ["1b healthy", "act"]], Waiting: [], Leaving: [] }, note: "`1b` passes 5 checks in a row, about 150 s, and returns." },
            { rows: { "In service": [["1b", "done"], ["1c", "done"]], Waiting: [], Leaving: [["1a draining", "cmp"]] }, note: "A deploy deregisters `1a`. No new requests; running ones may finish, up to 300 s by default." },
            { rows: { "In service": [["1b", "done"], ["1c", "done"]], Waiting: [], Leaving: [["1a unused", "out"]] }, note: "**Conclusion.** Join after one check, leave on 2 failures, return on 5 successes, and drain before removal." },
        ]),
    };

    VIZ["t30-q-keepalive"] = {
        title: "Idle timeout 60 s on the ALB, keepalive on Node",
        legend: legend("act:active", "done:fine", "out:failed"),
        options: [{ value: "short", label: "Node 5 s" }, { value: "long", label: "Node 65 s" }],
        build(opt = "short") {
            const lanes3 = ["Client", "ALB", "Node"];
            const start = [
                { from: "Client", to: "ALB", text: "request 1", note: "A merchant loads a page." },
                { from: "ALB", to: "Node", text: "forward", note: "The ALB opens a connection to the server." },
                { from: "Node", to: "ALB", text: "200", note: "The server answers. The connection stays open for reuse." },
            ];
            if (opt === "short") {
                return sequence(lanes3, start.concat([
                    { at: "Node", text: "idle 5 s", note: "Nothing happens for 5 seconds. Node's default keepalive runs out." },
                    { from: "Node", to: "ALB", text: "close", note: "Node closes the connection. The ALB has not handled that packet yet." },
                    { from: "Client", to: "ALB", text: "request 2", note: "A new request arrives at the same moment." },
                    { from: "ALB", to: "Node", text: "reused", fail: true, note: "The ALB sends it on the connection that the server has just closed." },
                    { from: "ALB", to: "Client", text: "502", fail: true, note: "**Conclusion.** The server closed first, so the request was lost and the app never logged it." },
                ]));
            }
            return sequence(lanes3, start.concat([
                { at: "Node", text: "idle 5 s", note: "Five seconds pass. With a 65 s keepalive the server keeps the connection." },
                { from: "Client", to: "ALB", text: "request 2", note: "A new request arrives." },
                { from: "ALB", to: "Node", text: "reused", note: "The ALB sends it on the open connection." },
                { from: "Node", to: "ALB", text: "200", note: "The server answers as usual." },
                { at: "ALB", text: "idle 60 s: close", note: "**Conclusion.** The ALB's timer runs out first, so the ALB closes and never uses a dead connection." },
            ]));
        },
    };

    VIZ["t30-q-deploy"] = {
        title: "A 45 s download while the server is removed",
        legend: legend("act:running", "done:finished", "out:cut", "cmp:draining"),
        options: [{ value: "short", label: "Delay 10 s" }, { value: "long", label: "Delay 60 s" }],
        build(opt = "short") {
            const view = (t, server, serverState, download, state, note) => ({
                rows: { Clock: [t + " s"], "Old server": [[server, serverState]], Download: [[download, state]] }, note,
            });
            const first = [
                view(0, "healthy", "done", "0 of 45 s", "act", "A merchant starts a bulk label download on the old server."),
                view(5, "draining", "cmp", "5 of 45 s", "act", "The deploy deregisters the server. New requests go to other servers."),
            ];
            if (opt === "short") {
                return rowSteps(first.concat([
                    view(10, "draining", "cmp", "10 of 45 s", "act", "The download is still running on the draining server."),
                    view(15, "drain over", "out", "15 of 45 s", "out", "10 s after deregistration the drain ends, with 30 s of work left."),
                    view(16, "terminated", "out", "502", "out", "The server is terminated and the download fails."),
                    view(17, "terminated", "out", "retry needed", "out", "**Conclusion.** A drain time shorter than the slowest request cuts that request."),
                ]));
            }
            return rowSteps(first.concat([
                view(15, "draining", "cmp", "15 of 45 s", "act", "The delay is 60 s, so the server stays."),
                view(30, "draining", "cmp", "30 of 45 s", "act", "The download keeps running. No new requests arrive."),
                view(45, "draining", "cmp", "complete", "done", "The download finishes."),
                view(65, "unused", "out", "complete", "done", "**Conclusion.** Drain for longer than the slowest request, and nothing is cut."),
            ]));
        },
    };

    VIZ["t30-q-crosszone"] = {
        title: "NLB with 2 targets in AZ a and 8 in AZ b",
        legend: legend("act:active", "out:overloaded", "done:even"),
        options: [{ value: "off", label: "Cross-zone off" }, { value: "on", label: "Cross-zone on" }],
        build(opt = "off") {
            const view = (a, b, sa, sb, note, verdict) => ({
                rows: {
                    "AZ a": [[a, sa], [a, sa]],
                    "AZ b": Array.from({ length: 8 }, () => [b, sb]),
                    Result: verdict ? [verdict] : [],
                }, note,
            });
            const first = [
                view("-", "-", "ghost", "ghost", "Ten targets: two in zone a, eight in zone b."),
                view("50%", "50%", "cmp", "cmp", "DNS gives each zone's node half of the clients. Each box shows its zone's share."),
            ];
            if (opt === "off") {
                return rowSteps(first.concat([
                    view("25%", "50%", "act", "cmp", "The node in zone a keeps its half inside zone a: 50 / 2 = 25% per target."),
                    view("25%", "6.25%", "act", "act", "The node in zone b does the same: 50 / 8 = 6.25% per target."),
                    view("25%", "6.25%", "out", "done", "Targets in zone a do four times the work of targets in zone b."),
                    view("25%", "6.25%", "out", "done", "**Conclusion.** With cross-zone off, equal load needs equal target counts per zone.", ["a: 4 x the load", "out"]),
                ]));
            }
            return rowSteps(first.concat([
                view("5%", "-", "act", "ghost", "The node in zone a spreads its 50% over all ten targets: 5% each."),
                view("10%", "5%", "act", "act", "The node in zone b also spreads over all ten. Zone a's boxes now have both halves."),
                view("10%", "10%", "done", "done", "Every target now carries 10%."),
                view("10%", "10%", "done", "done", "**Conclusion.** Cross-zone evens the load; on an NLB the traffic between zones is charged.", ["equal shares", "done"]),
            ]));
        },
    };

    /* ==== 31. Route 53 in Depth */
    VIZ["t31-choose"] = {
        title: "One query walks a record tree with health checks",
        legend: legend("act:looking now", "done:chosen", "out:unhealthy", "cmp:not chosen"),
        build: () => steps({
            nodes: { q: [0, 1, "Query", "api name"], top: [1, 1, "Latency", "alias records"],
                east: [2, 0.4, "us-east-1", "weighted"], west: [2, 1.6, "us-west-2", "weighted"],
                e1: [3, 0, "East A", "check"], e2: [3, 0.8, "East B", "check"], w1: [3, 1.6, "West A", "check"] },
            edges: ["q>top", "top>east:nearest", "top>west", "east>e1", "east>e2", "west>w1"],
            px: 160,
        }, [
            { cap: "The tree", note: "Latency aliases point at weighted groups. Each leaf has its own health check. The aliases have evaluate target health on." },
            { act: "q top q>top", note: "A query arrives. The top level asks: which Region is fastest for this caller?" },
            { act: "east top>east", cmp: "west", note: "`us-east-1` is nearest. Is its group healthy? At least one leaf must be." },
            { act: "e1 e2 east>e1 east>e2", sub: { e1: "healthy", e2: "healthy" }, note: "Both leaves passed their last check, so the group is healthy. Route 53 does not test them now." },
            { done: "e1 east>e1", cmp: "e2 west", note: "The weights pick one of the two. Its value is the answer." },
            { out: "e1 e2", idle: "east top>east east>e1 east>e2", sub: { e1: "failing", e2: "failing" }, note: "Later both East leaves fail their checks." },
            { out: "east", act: "top", note: "The East alias takes on the health of its target: unhealthy. Route 53 leaves this whole branch." },
            { done: "west w1 top>west west>w1", sub: { w1: "healthy" }, note: "The next best Region answers: the healthy leaf in `us-west-2`." },
            { out: "w1 west", idle: "top>west west>w1", sub: { w1: "failing" }, note: "Now West fails too. No record in the group is healthy." },
            { done: "east e1 top>east east>e1", cmp: "west w1", cap: "Fail open", note: "Route 53 treats all as healthy and answers by policy: East again. A wrong answer is judged better than none." },
        ]),
    };

    VIZ["t31-q-failover"] = {
        title: "us-east-1 application is broken: which answer comes back?",
        legend: legend("act:this step", "done:healthy answer", "out:broken or unhealthy"),
        options: [
            { value: "eth", label: "Evaluate target health only" },
            { value: "check", label: "Health check per record" },
        ],
        build(opt = "eth") {
            const list = opt === "eth"
                ? [
                    { rows: { "App us-east-1": [["working", "done"]], "App us-west-2": [["working", "done"]], "Route 53 sees": ["east: healthy", "west: healthy"], "Answer": [["us-east-1", "done"]] }, note: "Primary and secondary, both aliases to API Gateway, no health checks." },
                    { rows: { "App us-east-1": [["errors", "out"]], "App us-west-2": [["working", "done"]], "Route 53 sees": ["east: healthy", "west: healthy"], "Answer": [["us-east-1", "act"]] }, note: "The functions in `us-east-1` start returning errors." },
                    { rows: { "App us-east-1": [["errors", "out"]], "App us-west-2": [["working", "done"]], "Route 53 sees": [["east: healthy", "act"], "west: healthy"], "Answer": [["us-east-1", "act"]] }, note: "Route 53 asks only about API Gateway itself. The service is fine." },
                    { rows: { "App us-east-1": [["errors", "out"]], "App us-west-2": [["working", "cmp"]], "Route 53 sees": ["east: healthy", "west: healthy"], "Answer": [["us-east-1", "out"]] }, note: "Every query still gets `us-east-1`. Users see errors." },
                    { rows: { "App us-east-1": [["errors", "out"]], "App us-west-2": [["never called", "ghost"]], "Route 53 sees": ["east: healthy", "west: healthy"], "Answer": [["us-east-1", "out"]] }, note: "Waiting does not help. No check exists that could ever change its mind." },
                    { rows: { "App us-east-1": [["errors", "out"]], "App us-west-2": [["idle", "ghost"]], "Route 53 sees": ["east: healthy", "west: healthy"], "Answer": [["us-east-1", "out"]] }, note: "<b>Conclusion.</b> The standby is never used, because nothing ever tests the application." },
                ]
                : [
                    { rows: { "App us-east-1": [["working", "done"]], "App us-west-2": [["working", "done"]], "Route 53 sees": ["east: healthy", "west: healthy"], "Answer": [["us-east-1", "done"]] }, note: "Each record has a check that calls `/health` in its own Region." },
                    { rows: { "App us-east-1": [["errors", "out"]], "App us-west-2": [["working", "done"]], "Route 53 sees": ["east: healthy", "west: healthy"], "Answer": [["us-east-1", "act"]] }, note: "The functions fail. The last check results are still good, so East is still returned." },
                    { rows: { "App us-east-1": [["errors", "out"]], "App us-west-2": [["working", "done"]], "Route 53 sees": [["east: 1 failure", "act"], "west: healthy"], "Answer": [["us-east-1", "act"]] }, note: "A checker gets a 500 from `/health`: first failure." },
                    { rows: { "App us-east-1": [["errors", "out"]], "App us-west-2": [["working", "done"]], "Route 53 sees": [["east: unhealthy", "out"], "west: healthy"], "Answer": [["us-east-1", "act"]] }, note: "After 3 failures in a row, and 18% or fewer checkers reporting healthy, East is unhealthy." },
                    { rows: { "App us-east-1": [["errors", "out"]], "App us-west-2": [["ready", "cmp"]], "Route 53 sees": [["east: unhealthy", "out"], "west: healthy"], "Answer": [["us-west-2", "act"]] }, note: "The policy now skips the primary and picks the healthy secondary. No record was edited." },
                    { rows: { "App us-east-1": [["errors", "out"]], "App us-west-2": [["serving", "done"]], "Route 53 sees": [["east: unhealthy", "out"], "west: healthy"], "Answer": [["us-west-2", "done"]] }, note: "<b>Conclusion.</b> New queries get `us-west-2`. Users move as their cached answers expire." },
                ];
            return rowSteps(list);
        },
    };

    VIZ["t31-q-time"] = {
        title: "Seconds from failure until a user reaches us-west-2",
        legend: legend("act:this step", "done:finished", "out:failing", "cmp:waiting"),
        options: [
            { value: "slow", label: "30 s checks" },
            { value: "fast", label: "10 s checks" },
        ],
        build(opt = "slow") {
            const step = opt === "slow" ? 30 : 10;
            const detect = step * 3, total = detect + 60;
            const row = (t, fails, verdict, cache, user) => ({ Clock: [t], Failures: fails, Verdict: [verdict], "Cached answer": [cache], User: [user] });
            const f = (n) => [0, 1, 2].map((i) => (i < n ? [`fail ${i + 1}`, "out"] : [`fail ${i + 1}`, "ghost"]));
            return rowSteps([
                { rows: row("0 s", f(0), ["healthy", "done"], "us-east-1", ["errors", "out"]), note: "East breaks. Nobody knows yet." },
                { rows: row(`${step} s`, f(1), ["healthy", "done"], "us-east-1", ["errors", "out"]), note: `First failed check, about ${step} s in.` },
                { rows: row(`${step * 2} s`, f(2), ["healthy", "done"], "us-east-1", ["errors", "out"]), note: "Second failed check. The threshold is 3, so nothing changes." },
                { rows: row(`${detect} s`, f(3), ["unhealthy", "out"], ["us-east-1", "cmp"], ["errors", "out"]), note: `Third failure at about ${detect} s. Route 53 now answers \`us-west-2\`.` },
                { rows: row(`${detect + 30} s`, f(3), ["unhealthy", "out"], ["us-east-1", "cmp"], ["errors", "out"]), note: "The resolver still holds the old answer, cached just before the switch (worst case, TTL 60 s)." },
                { rows: row(`${total} s`, f(3), ["unhealthy", "out"], ["us-west-2", "done"], ["served", "done"]), note: `<b>Conclusion.</b> About ${total} s in total, well inside the 900 s target. This is a model, not a guarantee.` },
            ]);
        },
    };

    VIZ["t31-q-split"] = {
        title: "A portal server asks for track.kitepost.example",
        legend: legend("act:looking", "done:answered", "out:no answer"),
        options: [
            { value: "copy", label: "Copy the record" },
            { value: "fallback", label: "Public DNS fallback" },
        ],
        build(opt = "copy") {
            const rows = (priv, pub, answer) => ({ "Private zone": priv, "Public zone": pub, Portal: [answer] });
            const base = [
                { rows: rows(["db"], ["track"], "asks for track"), note: "Both zones are called `kitepost.example`." },
                { rows: rows([["db", "act"]], ["track"], "waiting"), note: "Inside the VPC the Resolver picks the private zone because its name matches." },
                { rows: rows([["db", "cmp"]], ["track"], "waiting"), note: "It looks for `track` among the private records and finds only `db`." },
                { rows: rows([["db", "out"]], ["track"], ["NXDOMAIN", "out"]), note: "`track` is not there. The answer is `NXDOMAIN`. The public zone is never asked." },
            ];
            const fixed = opt === "copy"
                ? [
                    { rows: rows(["db", ["track (added)", "act"]], ["track"], "asks again"), note: "Add `track` to the private zone as an alias to the same distribution. Wait out the cached `NXDOMAIN`." },
                    { rows: rows(["db", ["track (added)", "done"]], ["track"], ["answered", "done"]), note: "<b>Conclusion.</b> It resolves. The price: the record now lives in two zones and both must be changed together." },
                ]
                : [
                    { rows: rows(["db", "fallback: on"], ["track"], "asks again"), note: "Put the zone on the `ADVANCED` tier and enable public DNS fallback." },
                    { rows: rows(["db", "fallback: on"], [["track", "act"]], "waiting"), note: "The name is missing privately, so the Resolver now asks public DNS." },
                    { rows: rows(["db", "fallback: on"], [["track", "done"]], ["answered", "done"]), note: "<b>Conclusion.</b> One record, no copy. It costs extra, and it never applies to the zone apex, wildcards or delegated sub-domains." },
                ];
            return rowSteps(base.concat(fixed));
        },
    };

    /* ==== 32. CloudFront in Depth */
    VIZ["t32-walk"] = {
        title: "Three viewers ask for app.4f2a.js",
        legend: legend("act:working now", "done:has a copy"),
        build: () => steps({
            nodes: { v1: [0, 0, "Viewer 1"], v2: [0, 1, "Viewer 2"], v3: [0, 2, "Viewer 3"], a: [1, 0.5, "Edge A"], b: [1, 2, "Edge B"], reg: [2, 1, "Regional cache"], s3: [3, 1, "S3 bucket"] },
            edges: ["v1>a", "v2>a", "v3>b", "a>reg", "b>reg", "reg>s3"],
        }, [
            { sub: { a: "empty", b: "empty", reg: "empty", s3: "0 requests" }, note: "A new release. No cache holds `app.4f2a.js` yet." },
            { act: "v1 v1>a a", note: "Viewer 1 asks edge A. It has no copy: a miss." },
            { act: "a>reg reg", note: "Edge A asks the regional edge cache. That is a miss too." },
            { act: "reg>s3 s3", sub: { s3: "1 request" }, note: "Only now is the bucket asked, through a signed request (OAC)." },
            { done: "reg a", act: "v1 v1>a", sub: { reg: "has copy", a: "has copy" }, note: "The file flows back to the viewer, and both layers keep a copy." },
            { act: "v2 v2>a", done: "a", note: "Viewer 2 uses the same edge: a hit. Nothing behind the edge is touched." },
            { act: "v3 v3>b b", note: "Viewer 3 is served by edge B, which has no copy." },
            { act: "b>reg reg", note: "Edge B asks the regional cache. It has the file: a hit." },
            { done: "b reg v3 v3>b", sub: { b: "has copy" }, cap: "1 origin request", note: "Three viewers, one request to S3. The layers exist to keep work away from the origin." },
        ]),
    };

    VIZ["t32-failover"] = {
        title: "An origin group when the primary load balancer fails",
        legend: legend("act:latest message", "done:earlier message"),
        build: () => sequence(["Viewer", "Edge", "Primary", "Secondary"], [
            { from: "Viewer", to: "Edge", text: "GET /status", note: "The behaviour points at an origin group. The page is not in the cache." },
            { from: "Edge", to: "Primary", text: "GET /status", note: "Every miss tries the primary first." },
            { from: "Primary", to: "Edge", text: "503", fail: true, note: "The primary answers `503`, one of the codes chosen for failover." },
            { from: "Edge", to: "Secondary", text: "GET /status", note: "CloudFront sends the same request to the secondary." },
            { from: "Secondary", to: "Edge", text: "200", note: "The secondary answers." },
            { from: "Edge", to: "Viewer", text: "200", note: "The viewer sees a normal answer, only a little later." },
            { from: "Viewer", to: "Edge", text: "POST /scans", note: "Now a scanner sends a scan." },
            { from: "Edge", to: "Primary", text: "POST /scans", note: "It goes to the primary as well." },
            { from: "Primary", to: "Edge", text: "503", fail: true, note: "The primary is still failing." },
            { from: "Edge", to: "Viewer", text: "503", fail: true, note: "<b>Conclusion.</b> No failover for `POST`. Origin groups protect `GET`, `HEAD` and `OPTIONS` only; writes need another plan." },
        ]),
    };

    VIZ["t32-q-deploy"] = {
        title: "What a viewer receives after a release",
        legend: legend("act:this step", "done:new version", "out:old version", "cmp:waiting"),
        options: [
            { value: "invalidate", label: "Invalidate" },
            { value: "version", label: "Versioned names" },
        ],
        build(opt = "invalidate") {
            const view = (s3, edge, browser) => stackHTML(rowHTML("S3 bucket", s3), rowHTML("Edge cache", edge), rowHTML("Browser", browser));
            const old = (t) => ({ t, c: "is-out" });
            const fresh = (t) => ({ t, c: "is-done" });
            const now = (t) => ({ t, c: "is-act" });
            if (opt === "invalidate") {
                return [
                    frame(view([old("app.js v1")], [old("app.js v1")], [old("app.js v1")]), "Before the release, all three places hold version 1. No header was sent, so the copy lives a day."),
                    frame(view([now("app.js v2")], [old("app.js v1")], [old("app.js v1")]), "Tomas uploads version 2 under the same name."),
                    frame(view([fresh("app.js v2")], [now("serves v1")], [old("app.js v1")]), "The edge does not ask the bucket. Its copy has not expired."),
                    frame(view([fresh("app.js v2")], [now("dropped")], [old("app.js v1")]), "Tomas invalidates `/app.js`. The edge and regional copies are removed."),
                    frame(view([fresh("app.js v2")], [fresh("app.js v2")], [old("app.js v1")]), "The next miss fetches version 2 from the bucket."),
                    frame(view([fresh("app.js v2")], [fresh("app.js v2")], [now("still v1")]), "<b>Conclusion.</b> An invalidation cannot reach a browser that kept its own copy. It is a repair, not a release method."),
                ];
            }
            return [
                frame(view([old("index: a.4f2a"), old("a.4f2a.js")], [old("index: a.4f2a"), old("a.4f2a.js")], [old("a.4f2a.js")]), "Version 1: the page names `app.4f2a.js` (shortened here to `a.4f2a.js`)."),
                frame(view([old("index: a.4f2a"), old("a.4f2a.js"), now("a.91c7.js")], [old("index: a.4f2a"), old("a.4f2a.js")], [old("a.4f2a.js")]), "Upload the new asset first. It has a new name, so nothing is replaced."),
                frame(view([now("index: a.91c7"), old("a.4f2a.js"), fresh("a.91c7.js")], [old("index: a.4f2a"), old("a.4f2a.js")], [old("a.4f2a.js")]), "Then upload `index.html`, which names the new asset."),
                frame(view([fresh("index: a.91c7"), fresh("a.91c7.js")], [now("page expired"), old("a.4f2a.js")], [old("a.4f2a.js")]), "Within 60 seconds the stored page expires at the edge and in browsers."),
                frame(view([fresh("index: a.91c7"), fresh("a.91c7.js")], [fresh("index: a.91c7"), now("a.91c7: miss")], [fresh("asks a.91c7")]), "The new page asks for a name that no cache has ever seen."),
                frame(view([fresh("index: a.91c7"), fresh("a.91c7.js")], [fresh("index: a.91c7"), fresh("a.91c7.js")], [fresh("a.91c7.js")]), "<b>Conclusion.</b> Everyone moves to version 2 within a minute, with no invalidation. Keep old assets for pages still open."),
            ];
        },
    };

    VIZ["t32-q-leak"] = {
        title: "Two merchants ask for /api/invoices",
        legend: legend("act:this step", "done:correct", "out:wrong data", "cmp:waiting"),
        options: [
            { value: "path", label: "Path is the key" },
            { value: "off", label: "Caching disabled" },
        ],
        build(opt = "path") {
            const view = (birch, oak, edge, portal) => stackHTML(rowHTML("M-0077", [birch]), rowHTML("M-1042", [oak]), rowHTML("Edge cache", [edge]), rowHTML("Portal", [portal]));
            const idle = { t: "waits", c: "is-ghost" };
            const empty = { t: "empty", c: "is-ghost" };
            if (opt === "path") {
                return [
                    frame(view(idle, idle, empty, idle), "Minimum TTL is 60 seconds, and only the path is in the key."),
                    frame(view({ t: "GET invoices", c: "is-act" }, idle, { t: "miss", c: "is-cmp" }, idle), "Birchwood Tea (`M-0077`) asks first."),
                    frame(view({ t: "waits", c: "is-cmp" }, idle, empty, { t: "reads cookie", c: "is-act" }), "The portal builds Birchwood's list and says `private, no-store`."),
                    frame(view({ t: "own list", c: "is-done" }, idle, { t: "M-0077 list", c: "is-act" }, idle), "The minimum TTL wins: the edge stores it under `/api/invoices`."),
                    frame(view({ t: "own list", c: "is-done" }, { t: "GET invoices", c: "is-act" }, { t: "M-0077 list", c: "is-cmp" }, idle), "20 seconds later Oakline asks for the same path."),
                    frame(view({ t: "own list", c: "is-done" }, { t: "M-0077 list", c: "is-out" }, { t: "hit", c: "is-out" }, { t: "not asked", c: "is-ghost" }), "<b>Conclusion.</b> Oakline receives Birchwood's invoices. The portal never saw the request, so its access check never ran."),
                ];
            }
            return [
                frame(view(idle, idle, { t: "stores nothing", c: "is-ghost" }, idle), "`CachingDisabled`: all TTLs are 0."),
                frame(view(idle, idle, { t: "no store", c: "is-act" }, { t: "gets cookie", c: "is-act" }), "The origin request policy still forwards cookies and headers to the portal."),
                frame(view({ t: "GET invoices", c: "is-act" }, idle, { t: "passes on", c: "is-act" }, idle), "Birchwood asks. The edge forwards the request with its cookie."),
                frame(view({ t: "own list", c: "is-done" }, idle, { t: "stores nothing", c: "is-ghost" }, { t: "M-0077 list", c: "is-done" }), "The portal answers, and nothing is kept."),
                frame(view({ t: "own list", c: "is-done" }, { t: "GET invoices", c: "is-act" }, { t: "passes on", c: "is-act" }, idle), "Oakline asks. The request reaches the portal too."),
                frame(view({ t: "own list", c: "is-done" }, { t: "own list", c: "is-done" }, { t: "stores nothing", c: "is-ghost" }, { t: "M-1042 list", c: "is-done" }), "<b>Conclusion.</b> Each merchant gets their own data. Personal answers go through CloudFront without being cached."),
            ];
        },
    };

    VIZ["t32-q-signed"] = {
        title: "A private photo needs a signature at the edge",
        legend: legend("act:this step", "done:already happened"),
        options: [
            { value: "url", label: "Signed URL" },
            { value: "cookie", label: "Signed cookies" },
        ],
        build(opt = "url") {
            if (opt === "url") {
                return sequence(["Browser", "Portal", "Edge", "S3"], [
                    { from: "Browser", to: "Portal", text: "view photo", note: "Oakline is signed in and opens parcel `KP-7F3K9Q`." },
                    { at: "Portal", text: "owner? yes", note: "The portal checks that the parcel belongs to `M-1042`." },
                    { from: "Portal", to: "Browser", text: "signed URL", note: "It signs the URL of this one photo, valid for five minutes." },
                    { from: "Browser", to: "Edge", text: "GET + signature", note: "The browser asks CloudFront for the photo." },
                    { at: "Edge", text: "verify, expiry", note: "The edge checks the signature with the public key, and the end time." },
                    { from: "Edge", to: "S3", text: "GetObject", note: "On a miss it reads the private bucket through OAC." },
                    { from: "Edge", to: "Browser", text: "photo", note: "The photo is returned and cached for later requests." },
                    { from: "Browser", to: "Edge", text: "other photo", fail: true, note: "<b>Conclusion.</b> Changing the address to another parcel breaks the signature: `403`. One link opens one file for a short time." },
                ]);
            }
            return sequence(["Browser", "Portal", "Edge", "S3"], [
                { from: "Browser", to: "Portal", text: "open claims", note: "A claims handler wants to browse the photos of 2 December." },
                { at: "Portal", text: "allowed? yes", note: "The portal checks the handler's role." },
                { from: "Portal", to: "Browser", text: "3+ cookies", note: "It signs a policy for `/2026/12/02/*` and sets the cookies." },
                { from: "Browser", to: "Edge", text: "photo 1 + cookies", note: "The page's image addresses are unchanged; the browser adds the cookies." },
                { at: "Edge", text: "verify", note: "Signature, end time and path pattern are checked." },
                { from: "Edge", to: "Browser", text: "photo 1", note: "The first photo arrives." },
                { from: "Browser", to: "Edge", text: "photo 2 + cookies", note: "The next photo needs no new signature." },
                { from: "Edge", to: "Browser", text: "photo 2", note: "It is served the same way." },
                { from: "Browser", to: "Edge", text: "1 Dec photo", fail: true, note: "<b>Conclusion.</b> A photo of another day is outside the pattern: `403`. One signature, many files, one folder." },
            ]);
        },
    };

    VIZ["t32-q-help"] = {
        title: "A request for /help/",
        legend: legend("act:this step", "done:works", "out:wrong result"),
        options: [
            { value: "error", label: "Error page mapping" },
            { value: "rewrite", label: "Rewrite at the edge" },
        ],
        build(opt = "error") {
            const view = (viewer, edge, s3) => stackHTML(rowHTML("Viewer", [viewer]), rowHTML("Edge", [edge]), rowHTML("S3", [s3]));
            const act = (t) => ({ t, c: "is-act" });
            const idle = { t: "waits", c: "is-ghost" };
            if (opt === "error") {
                return [
                    frame(view(act("GET /help/"), idle, idle), "The viewer asks for a folder address."),
                    frame(view(idle, act("miss"), idle), "The edge has no copy of `/help/`."),
                    frame(view(idle, act("forwards help/"), idle), "The default root object covers only `/`, so the path goes on unchanged."),
                    frame(view(idle, idle, { t: "403: no key", c: "is-out" }), "There is no object named `help/`. Without list permission S3 says `403`."),
                    frame(view(idle, act("403 → /index.html"), idle), "The custom error response swaps in the home page."),
                    frame(view({ t: "200 home page", c: "is-out" }, idle, idle), "<b>Conclusion.</b> No error any more, but it is the wrong page. The mapping hid the fault instead of fixing it."),
                ];
            }
            return [
                frame(view(act("GET /help/"), idle, idle), "The viewer asks for a folder address."),
                frame(view(idle, act("function runs"), idle), "The viewer request function runs before the cache lookup."),
                frame(view(idle, act("/help/index.html"), idle), "It adds `index.html` to the path."),
                frame(view(idle, act("cache: miss"), idle), "The cache is checked under the new path. There is no copy yet."),
                frame(view(idle, idle, { t: "object found", c: "is-done" }), "On a miss, S3 is asked for a key that exists."),
                frame(view({ t: "200 help page", c: "is-done" }, { t: "cached", c: "is-done" }, idle), "<b>Conclusion.</b> The right page, and real `403` responses still mean that something was refused."),
            ];
        },
    };

    /* ==== 33. Protecting the Edge: WAF, Shield and Global Accelerator */
    VIZ["t33-web-acl-walk"] = {
        title: "Three requests walk the same web ACL",
        legend: legend("act:being checked", "done:passed", "out:blocked", "cmp:counted only"),
        build: () => steps({
            nodes: { req: [0, 0, "Request", ""], allow: [1, 0, "0: Allow"], trial: [2, 0, "10: Count"], rate: [3, 0, "20: Block"], app: [4, 0, "Kitepost", ""], stop: [3, 1, "403", ""] },
            edges: ["req>allow", "allow>trial", "trial>rate", "rate>app", "rate>stop"],
            px: 130, trail: "idle",
        }, [
            { cap: "Rules in priority order", note: "The web ACL has three rules and the default action `Allow`." },
            { act: "req req>allow allow", sub: { req: "recipient" }, note: "A recipient looks up a parcel. Priority 0: not an office address, so no match." },
            { act: "allow>trial trial trial>rate rate", sub: { req: "recipient" }, note: "Priority 10 does not match. Priority 20 does not match: only 4 lookups in the last minute." },
            { act: "rate>app", done: "app", note: "No rule ended the evaluation, so the default action allows the request." },
            { done: "", idle: "app allow trial rate", act: "req req>allow allow", sub: { req: "scraper" }, note: "A second request: path `/parcels/../admin`, from an address with 900 lookups in a minute." },
            { act: "allow>trial trial", cmp: "trial", sub: { req: "scraper" }, note: "The trial rule matches. `Count` records it and carries on." },
            { act: "trial>rate rate", cmp: "trial", note: "The rate rule matches too: 900 is over 300. `Block` is terminating." },
            { act: "rate>stop", out: "stop rate", note: "The request ends here with a 403. Nothing reaches Kitepost." },
            { idle: "stop rate trial", act: "req req>allow allow", sub: { req: "office" }, note: "A third request comes from the office address `203.0.113.10`, also at 900 a minute." },
            { done: "allow app", ghost: "trial rate", sub: { req: "office" }, note: "Priority 0 matches and allows. The trial rule and the rate limit are **never run**." },
            { done: "allow app", cap: "First Allow or Block wins", note: "Order is part of the policy: keep allow rules narrow, or place them after the rules that must always run." },
        ]),
    };

    VIZ["t33-ga-failover"] = {
        title: "A Region fails behind an accelerator",
        legend: legend("act:carrying traffic", "done:healthy", "out:unhealthy", "cmp:old connection"),
        build: () => steps({
            nodes: { user: [0, 0.5, "User", "2 fixed IPs"], edge: [1, 0.5, "AWS edge", ""], east: [2.3, 0, "us-east-1 ALB", "healthy"], west: [2.3, 1, "us-west-2 ALB", "healthy"] },
            edges: ["user>edge", "edge>east", "edge>west"],
            px: 180, trail: "idle",
        }, [
            { cap: "Two endpoint groups", note: "The accelerator has an ALB in each Region. The user is near `us-east-1`." },
            { act: "user user>edge edge", note: "The user connects to one of the two static addresses. The nearest edge answers." },
            { act: "edge>east east", done: "user edge", note: "The edge opens its own connection to the ALB in `us-east-1` over the AWS network." },
            { out: "east", sub: { east: "unhealthy" }, note: "The ALB in `us-east-1` has a target group with no healthy target, so the endpoint turns unhealthy." },
            { cmp: "user", act: "edge>east", sub: { user: "old socket" }, note: "The established connection is not moved. It stays until it closes or is idle for 340 seconds." },
            { act: "user user>edge edge", sub: { user: "new socket" }, note: "The client gives up and opens a new connection, to the same address as before." },
            { act: "edge>west west", done: "user edge", note: "New connections go to `us-west-2`. No DNS record changed and no TTL had to expire." },
            { done: "east edge user", idle: "west", sub: { east: "healthy" }, note: "`us-east-1` passes its checks again. Routing returns in about 30 seconds, for new connections." },
            { act: "edge>east east", done: "user edge", cap: "Back to normal", note: "The client only ever knew two addresses. Failover moves new connections, never data." },
        ]),
    };

    VIZ["t33-q-upload"] = {
        title: "A 300 KB import and a 300 KB comment reach the portal",
        legend: legend("act:being checked", "done:passed", "out:refused", "cmp:labelled"),
        options: [{ value: "remove", label: "Remove the group" }, { value: "override", label: "Override one rule" }],
        build(opt = "remove") {
            const spec = {
                nodes: { req: [0, 0, "Request", ""], core: [1.1, 0, "Core rule set", "size over 8 KB"], own: [2.2, 0, "your size rule"], app: [3.3, 0, "Portal", ""], stop: [2.2, 1, "403", ""] },
                edges: ["req>core", "core>own", "own>app", "own>stop", "core>stop"],
                px: 150, trail: "idle",
            };
            if (opt === "remove") return steps(spec, [
                { hide: "own own>stop core>own own>app", cap: "Today", note: "The core rule set blocks every body over 8 KB. Oakline's import is 300 KB." },
                { act: "req req>core core", sub: { req: "import" }, note: "The import reaches the group, and `SizeRestrictions_BODY` matches." },
                { act: "core>stop", out: "stop core", note: "403. This is what Oakline sees." },
                { ghost: "core", idle: "stop", sub: { core: "removed" }, note: "Someone removes the whole group from the web ACL." },
                { act: "req", done: "app", sub: { req: "import" }, note: "The import now gets through." },
                { act: "req", out: "app", sub: { req: "attack", app: "exposed" }, note: "So does an attack: path traversal, bad user agents and every other check of the group are gone, on all paths." },
                { out: "app", cap: "Too much removed", note: "One rule was in the way, and every rule was thrown away." },
            ]);
            return steps(spec, [
                { sub: { core: "size rule: Count" }, cap: "One rule overridden", note: "`SizeRestrictions_BODY` now counts and labels. All other rules of the group still block." },
                { act: "req req>core core", sub: { req: "import" }, note: "The import is over 8 KB. The group adds a label and lets evaluation go on." },
                { act: "core>own own", cmp: "req", note: "Your rule asks: label present **and** path not `/shipments/import`? This is the import path, so no match." },
                { act: "own>app", done: "app", note: "The import is allowed. WAF read only its first 8 KB, so the portal checks every line." },
                { idle: "app own core", act: "req req>core core", sub: { req: "comment" }, note: "A 300 KB support comment arrives at `/support/message`." },
                { act: "core>own own", cmp: "req", note: "It gets the same label. The path is not the import path, so your rule matches." },
                { act: "own>stop", out: "stop own", note: "403 from your rule." },
                { done: "app core", cap: "Narrow exception", note: "Only one path may send large bodies. The other protections of the group stay on everywhere." },
            ]);
        },
    };

    VIZ["t33-q-rate"] = {
        title: "A scraper sends 40 lookups a second",
        legend: legend("act:counting", "done:served", "out:blocked", "cmp:new or unseen"),
        options: [{ value: "list", label: "Block list" }, { value: "rate", label: "Rate-based rule" }],
        build(opt = "list") {
            const view = (first, second, rule) => [{ rows: { Rule: [rule], "Address A": first, "Address B": second } }];
            const frames = opt === "list" ? [
                [view([["40/s", "act"]], ["quiet"], "IP set: empty"), "Address A walks through parcel ids."],
                [view([["40/s", "done"]], ["quiet"], "IP set: empty"), "Every request is served. Nobody has noticed yet."],
                [view([["40/s", "done"]], ["quiet"], ["you read logs", "act"]), "Someone reads the logs and finds the address."],
                [view([["blocked", "out"]], ["quiet"], "IP set: A"), "A is added to the IP set. Its requests now get 403."],
                [view([["blocked", "out"]], [["40/s", "cmp"]], "IP set: A"), "The script moves to address B. The list does not know it."],
                [view([["blocked", "out"]], [["40/s", "done"]], ["you read logs", "act"]), "B is served until a person notices again."],
                [view([["blocked", "out"]], [["blocked", "out"]], "IP set: A, B"), "<b>Conclusion.</b> A list reacts at the speed of a person. Keep it for known bad sources."],
            ] : [
                [view([["0 in 60 s", "act"]], ["quiet"], "over 300: Block"), "The rule counts lookups per address over the last 60 seconds."],
                [view([["200 in 60 s", "act"]], ["quiet"], "over 300: Block"), "After 5 seconds at 40 a second, A has 200. Under the limit."],
                [view([["320 in 60 s", "cmp"]], ["quiet"], "over 300: Block"), "After 8 seconds A is over 300. WAF has not necessarily seen it yet."],
                [view([["about 1,200", "cmp"]], ["quiet"], "over 300: Block"), "Detection is usually under 30 seconds: up to about 1,200 requests may have passed."],
                [view([["limited", "out"]], ["quiet"], ["A limited", "act"]), "WAF limits A. Further requests are blocked without any person."],
                [view([["limited", "out"]], [["0 in 60 s", "act"]], "over 300: Block"), "The script moves to B. B is a new group and starts at zero."],
                [view([["limited", "out"]], [["limited", "out"]], ["B limited", "act"]), "B crosses 300 and is limited too, again after a short delay."],
                [view([["released later", "done"]], [["limited", "out"]], "over 300: Block"), "When A's rate falls below the limit, WAF stops limiting it, also with a short delay."],
                [[{ rows: { Rule: [["each under 300", "cmp"]], "Address A": [["limited", "out"]], "Address B": [["limited", "out"]], "500 others": [["4/s each", "cmp"]] } }], "<b>Conclusion.</b> The rule acts by itself per address. A wide botnet under the limit needs another layer."],
            ];
            return frames.map(([rows, note]) => frame(rowSteps([{ rows: rows[0].rows, note }])[0].stage, note));
        },
    };

    VIZ["t33-q-bypass"] = {
        title: "Can a request reach the portal without passing WAF?",
        legend: legend("act:request", "done:reaches the portal", "out:refused"),
        options: [{ value: "name", label: "Secret name" }, { value: "header", label: "List + header" }, { value: "vpc", label: "VPC origin" }],
        build(opt = "name") {
            const spec = {
                nodes: { user: [0, 0, "User"], bad: [0, 1, "Attacker"], cf: [1.2, 0, "CloudFront", "with WAF"], alb: [2.4, 0.5, "portal ALB", "public"], app: [3.5, 0.5, "Portal"] },
                edges: ["user>cf", "cf>alb", "bad>alb:direct", "alb>app", "bad>cf"],
                px: 140, trail: "idle",
            };
            const start = { cap: "The setup", note: "Users are meant to come through CloudFront, where the web ACL is." };
            const honest = { act: "user user>cf cf cf>alb alb alb>app", done: "app", note: "A real user passes WAF at CloudFront and reaches the portal." };
            if (opt === "name") return steps(spec, [
                start, honest,
                { idle: "app user cf alb", act: "bad", sub: { alb: "name unlisted" }, note: "The team never publishes the ALB's DNS name." },
                { act: "bad bad>alb alb", note: "A scanner finds it anyway and connects to port 443, open to `0.0.0.0/0`." },
                { act: "alb>app", out: "app bad", note: "The request reaches the portal. WAF never saw it." },
                { out: "bad", cap: "Open", note: "A name is not a lock. The web ACL can be walked around at will." },
            ]);
            if (opt === "header") return steps(spec, [
                { ...start, sub: { alb: "list + header" } }, honest,
                { idle: "app user cf alb", act: "bad bad>alb", note: "The attacker connects to the ALB from their own machine." },
                { out: "bad alb", note: "The security group admits only CloudFront's origin-facing addresses. The connection never opens." },
                { idle: "alb", act: "bad bad>cf cf", sub: { cf: "own distribution" }, label: { cf: "CloudFront B" }, note: "So they create their **own** distribution and point it at your ALB. Its addresses are on the list." },
                { act: "cf>alb alb", out: "bad", note: "The listener finds no secret header and answers 403. This is why the list alone is not enough." },
                { done: "app", idle: "bad cf alb", label: { cf: "CloudFront" }, sub: { cf: "with WAF" }, cap: "Closed", note: "Two checks together work. Rotate the header value, and send it only over HTTPS." },
            ]);
            return steps(spec, [
                { ...start, label: { alb: "internal ALB" }, sub: { alb: "private subnet" } }, honest,
                { idle: "app user cf alb", act: "bad", note: "The attacker looks for something to connect to." },
                { act: "bad bad>alb", out: "bad", note: "The ALB has only private addresses. No route leads there from the internet." },
                { idle: "bad", act: "bad bad>cf cf", note: "What is left is the public door, CloudFront, where WAF checks the request." },
                { out: "bad", done: "app", cap: "No public door", note: "The origin cannot be bypassed because it has no public address." },
            ]);
        },
    };

    VIZ["t33-q-fixed-ip"] = {
        title: "A warehouse firewall with an allow list",
        legend: legend("act:request", "done:works", "out:refused or broken", "cmp:not in use"),
        options: [{ value: "alb", label: "ALB addresses" }, { value: "ga", label: "Global Accelerator" }],
        build(opt = "alb") {
            const spec = {
                nodes: { wh: [0, 0.5, "Warehouse"], fw: [1.1, 0.5, "Firewall", "allow list"], door: [2.3, 0.5, "ALB node", "address X"], east: [3.5, 0, "portal east"], west: [3.5, 1, "portal west"] },
                edges: ["wh>fw", "fw>door", "door>east", "door>west"],
                px: 140, trail: "idle",
            };
            if (opt === "alb") return steps(spec, [
                { hide: "west door>west", sub: { fw: "allows X" }, cap: "Looked up once", note: "DNS returned an address of a load balancer node. It goes on the allow list." },
                { act: "wh wh>fw fw fw>door door door>east", done: "east", note: "It works, so everyone moves on." },
                { idle: "wh fw east", sub: { door: "address Y" }, act: "door", note: "Later the ALB's nodes change. DNS now returns another address." },
                { act: "wh", sub: { wh: "gets Y" }, note: "The warehouse PC looks the name up again and gets the new address." },
                { act: "wh>fw fw", out: "fw", note: "The browser then connects to the new address. The firewall does not allow it." },
                { out: "wh fw", idle: "door", cap: "Broken", note: "Nothing on your side looks wrong: the portal is healthy, and one customer cannot reach it." },
            ]);
            return steps(spec, [
                { label: { door: "accelerator" }, sub: { door: "2 static IPs", fw: "allows 2", west: "dial 0" }, cmp: "west", cap: "Two addresses", note: "The warehouse allows the accelerator's two static addresses, once." },
                { act: "wh wh>fw fw fw>door door door>east", done: "east", cmp: "west", note: "Requests enter at the edge and reach the portal in `us-east-1`." },
                { idle: "wh fw door east", cmp: "west", sub: { east: "ALB replaced" }, act: "east", note: "Nodes change or the ALB is replaced behind the accelerator. The listed addresses stay." },
                { act: "east", cmp: "west", sub: { west: "dial 100", east: "healthy" }, note: "For a drill, the dial of `us-west-2` goes to 100. Users near `us-east-1` still go to `us-east-1`." },
                { out: "east", act: "door door>west west", sub: { east: "unhealthy" }, note: "`us-east-1` fails its checks. New connections go to `us-west-2`." },
                { act: "wh wh>fw fw fw>door", done: "west", cap: "Allow list untouched", note: "The warehouse changed nothing. Only the path behind the two addresses moved." },
            ]);
        },
    };

    /* ==== 34. EC2 in Depth: Instance Types, Nitro and Metadata */
    VIZ["t34-credit-bank"] = {
        title: "A t3.micro with a full bank of 288 credits meets full load",
        legend: legend("act:this hour", "done:full speed", "out:slowed or charged", "cmp:borrowed"),
        options: [{ value: "standard", label: "Standard mode" }, { value: "unlimited", label: "Unlimited mode" }],
        build(opt = "standard") {
            const hour = (saved, cpu, owed, charged, pill, note) => {
                const cpuChip = { t: cpu, c: opt === "standard" && cpu !== "100%" && cpu !== "idle" ? "is-out" : cpu === "idle" ? "is-ghost" : "is-done" };
                const rows = [rowHTML("Saved (max 288)", [{ t: saved, c: "is-act" }]), rowHTML("CPU reached", [cpuChip])];
                if (opt === "unlimited") {
                    rows.push(rowHTML("Surplus owed", [{ t: owed, c: owed === "0" ? "is-ghost" : "is-cmp" }]));
                    rows.push(rowHTML("Billed so far", [{ t: charged, c: charged === "0" ? "is-ghost" : "is-out" }]));
                }
                return frame(stackHTML(chipsHTML([pill]), ...rows), note);
            };
            const start = hour("288", "idle", "0", "0", "start", "The instance was idle for a day. The bank is full: 288 credits.");
            const h1 = hour("180", "100%", "0", "0", "hour 1", "Full load on 2 vCPUs spends 120 credits and earns 12. The bank falls by 108.");
            const h2 = hour("72", "100%", "0", "0", "hour 2", "Another 108 gone. 72 credits are left.");
            if (opt === "standard") {
                return [start, h1, h2,
                    hour("0", "70%", "0", "0", "hour 3", "Only 72 saved plus 12 earned: 84 credits. The CPU cannot run at full speed."),
                    hour("0", "10%", "0", "0", "hour 4", "Nothing is saved. Only the 12 earned credits remain, which is the 10% baseline."),
                    hour("0", "10%", "0", "0", "hour 5", "<b>Conclusion.</b> Standard mode never adds to the bill. The price is paid in speed: the work now takes about ten times as long."),
                ];
            }
            return [start, h1, h2,
                hour("0", "100%", "36", "0", "hour 3", "The saved 72 and the earned 12 are not enough. It borrows 36 surplus credits and keeps running."),
                hour("0", "100%", "144", "0", "hour 4", "Surplus grows by 108 an hour. Nothing is billed yet."),
                hour("0", "100%", "252", "0", "hour 5", "Still below 288, one day of earnings."),
                hour("0", "100%", "288", "72", "hour 6", "Surplus passes 288. The 72 credits above it are billed at the end of the hour."),
                hour("0", "100%", "288", "180", "hour 7", "Every busy hour from now on bills 108 credits, which is 1.8 vCPU-hours or $0.09."),
                hour("0", "100%", "288", "180", "stop", "<b>Conclusion.</b> Full speed throughout. $0.15 is billed so far, and the 288 still owed are billed when the instance stops."),
            ];
        },
    };

    VIZ["t34-q-bill"] = {
        title: "One month of a t3.micro at 100% CPU",
        legend: legend("act:being added", "done:in the total", "out:larger than expected"),
        build: () => rowSteps([
            { rows: { Instance: ["730 h x $0.0104"], Credits: [], Total: [] }, note: "A month is 730 hours. The pricing page shows only the hourly price." },
            { rows: { Instance: [["$7.59", "act"]], Credits: [], Total: ["$7.59"] }, note: "The instance itself costs $7.59. This is the whole bill only if the box stays at or below its baseline." },
            { rows: { Instance: [["$7.59", "done"]], Credits: [["2 vCPU x 90%", "act"]], Total: ["$7.59"] }, note: "Load is 100%, the baseline 10%. Each vCPU borrows 90% of every hour." },
            { rows: { Instance: [["$7.59", "done"]], Credits: [["1.8 vCPU-h per hour", "act"]], Total: ["$7.59"] }, note: "That is 1.8 vCPU-hours of surplus in each hour." },
            { rows: { Instance: [["$7.59", "done"]], Credits: [["1,314 vCPU-h", "act"]], Total: ["$7.59"] }, note: "Over 730 hours it adds up to 1,314 vCPU-hours." },
            { rows: { Instance: [["$7.59", "done"]], Credits: [["x $0.05 = $65.70", "out"]], Total: [["$73.29", "out"]] }, note: "At $0.05 each, the credits cost $65.70. The total is $73.29." },
            { rows: { Instance: [["$7.59", "done"]], Credits: [["$65.70", "out"]], Total: [["$73.29", "out"], ["m7g.large $59.57", "done"]] }, note: "<b>Conclusion.</b> A larger fixed-performance `m7g.large` costs $59.57, less than the busy `t3.micro` (it is Arm, so the software must run on Arm)." },
        ]),
    };

    VIZ["t34-q-ssrf"] = {
        title: "A hostile logo URL reaches the portal server",
        legend: legend("act:this step", "done:safe", "out:leaked or refused"),
        options: [{ value: "v1", label: "Version 1 allowed" }, { value: "v2", label: "Version 2 required" }],
        build(opt = "v1") {
            const base = { nodes: { bad: [0, 0, "Attacker"], app: [1, 0, "Portal server"], imds: [2, 0, "IMDS"] }, edges: ["bad>app:logo URL", "app>imds:GET"] };
            const first = [
                { cap: "Start", note: "The portal downloads any URL a shop types. Its role credentials sit in IMDS." },
                { act: "bad bad>app", sub: { bad: "sends URL" }, note: "The attacker types a URL that redirects to `169.254.169.254`." },
                { act: "app", sub: { app: "fetches it" }, note: "The server follows the redirect. The filter saw only the first address." },
                { act: "app>imds imds", note: "A plain `GET` arrives at the metadata service from inside the instance." },
            ];
            return steps(base, first.concat(opt === "v1" ? [
                { out: "imds", sub: { imds: "answers 200" }, note: "Version 1 needs nothing more. It returns the role's temporary credentials." },
                { out: "app bad", sub: { app: "shows reply", bad: "has the keys" }, cap: "Leaked", note: "<b>Conclusion.</b> The attacker now calls AWS as `portal-ec2-role`, from anywhere." },
            ] : [
                { done: "imds", sub: { imds: "401" }, note: "There is no session token. The service answers `401 Unauthorized`." },
                { done: "app", out: "bad", sub: { app: "shows error", bad: "gets nothing" }, cap: "Refused", note: "<b>Conclusion.</b> The attacker can make the server `GET`, but not `PUT` for a token and send it back in a header." },
            ]));
        },
    };

    VIZ["t34-q-ssh"] = {
        title: "Three ways to reach 10.20.10.15",
        legend: legend("act:this step", "done:works", "out:blocked"),
        options: [
            { value: "open", label: "Open port 22" },
            { value: "ssm", label: "Session Manager" },
            { value: "eice", label: "Connect Endpoint" },
        ],
        build(opt = "open") {
            if (opt === "open") {
                return steps({ nodes: { you: [0, 0, "Laptop"], net: [1, 0, "Internet"], vm: [2, 0, "10.20.10.15", "private subnet"] }, edges: ["you>net:SSH", "net>vm:no route"] }, [
                    { note: "The server has a private address only." },
                    { act: "you you>net", note: "You start SSH to `10.20.10.15`." },
                    { act: "vm", sub: { vm: "22 open to all" }, note: "The group now allows port 22 from anywhere." },
                    { act: "net", note: "The packet looks for a way to a private address." },
                    { out: "net vm", sub: { net: "cannot deliver" }, note: "Private addresses are not reachable across the internet." },
                    { out: "you net vm", cap: "Timeout", note: "<b>Conclusion.</b> The rule was never the problem. There is no path, and now the group is too open." },
                ]);
            }
            if (opt === "ssm") {
                return steps({ nodes: { you: [0, 0, "Laptop"], ssm: [1, 0, "Systems Manager"], vm: [2, 0, "10.20.10.15", "SSM Agent"] }, edges: ["you>ssm:start", "vm>ssm:HTTPS 443", "ssm>vm"] }, [
                    { note: "Nothing listens for you on the server. No port is open." },
                    { act: "vm vm>ssm", note: "The agent on the server connects out to Systems Manager." },
                    { act: "you you>ssm", note: "You call `start-session` with the instance id." },
                    { act: "ssm", sub: { ssm: "IAM check" }, note: "IAM decides whether you may open this session." },
                    { act: "ssm>vm", note: "The service passes the session to the agent over the connection the agent opened." },
                    { done: "you ssm vm you>ssm vm>ssm", cap: "Shell", note: "<b>Conclusion.</b> The two connections meet in the service. No inbound rule, no public address, no SSH key." },
                ]);
            }
            return steps({ nodes: { you: [0, 0, "Laptop"], ep: [1, 0, "Endpoint", "eice-sg"], vm: [2, 0, "10.20.10.15", "portal-sg"] }, edges: ["you>ep:tunnel", "ep>vm:port 22"], groups: [[1, 0, 2, 0, "VPC"]] }, [
                { note: "An Instance Connect Endpoint stands inside the VPC." },
                { act: "you you>ep", note: "You open a tunnel through the AWS API." },
                { act: "ep", sub: { ep: "IAM: OpenTunnel" }, note: "IAM decides who may open it: `ec2-instance-connect:OpenTunnel`." },
                { act: "ep>vm", note: "The endpoint connects to the server's private address." },
                { act: "vm", sub: { vm: "22 from eice-sg" }, note: "`portal-sg` allows port 22 from `eice-sg` only." },
                { done: "you ep vm you>ep ep>vm", cap: "SSH", note: "<b>Conclusion.</b> Real SSH to a private server, with no public address and no bastion." },
            ]);
        },
    };

    /* ==== 36. Auto Scaling in Depth */
    VIZ["t36-loop"] = {
        title: "Target tracking when the load on portal-asg doubles",
        legend: legend("act:serving", "cmp:booting", "out:over target"),
        build: () => {
            const view = (cpu, cpuState, serving, booting, desired, event) => ({
                "CPU average": [[cpu, cpuState]],
                "Serving": Array.from({ length: serving }, (_, i) => [`i${i + 1}`, "act"]),
                "Booting": Array.from({ length: booting }, (_, i) => [`i${serving + i + 1}`, "cmp"]),
                "Desired": [String(desired)],
                "Now": [event],
            });
            return rowSteps([
                { rows: view("50%", "done", 3, 0, 3, "steady"), note: "`portal-asg` runs 3 instances. The target is 50% average CPU, and the group sits on it." },
                { rows: view("100%", "out", 3, 0, 3, "load doubles"), note: "The load doubles. The average CPU jumps to 100%." },
                { rows: view("100%", "out", 3, 0, 6, ["compute", "act"]), note: "Arithmetic: `3 × 100 / 50 = 6`. Target tracking raises desired capacity to 6." },
                { rows: view("100%", "out", 3, 3, 6, ["launch", "act"]), note: "Three new instances launch. They are billed from now, but they serve nothing yet." },
                { rows: view("100%", "out", 3, 3, 6, ["add nothing", "done"]), note: "CPU is still high. The 3 booting instances already count towards the 6, so nothing more is added." },
                { rows: view("50%", "done", 6, 0, 6, "warm-up over"), note: "Boot and warm-up are over. The same work is now shared by 6 instances." },
                { rows: view("50%", "done", 6, 0, 6, ["scale-in allowed", "cmp"]), note: "While instances warmed up, scale-in was blocked. Now it is allowed again, and it is gradual." },
                { rows: view("50%", "done", 6, 0, 6, ["on target", "done"]), note: "<b>Conclusion.</b> Desired went 3 → 6 once. Warm-up is what stops the same high reading from buying instances twice." },
            ]);
        },
    };

    VIZ["t36-q-loop"] = {
        title: "An application that needs 90 s, judged by the load balancer",
        legend: legend("act:now", "done:passed", "out:failed or terminated"),
        options: [
            { value: "zero", label: "Grace 0 s" },
            { value: "grace", label: "Grace 300 s" },
        ],
        build(opt = "zero") {
            const view = (time, app, check, verdict) => ({ "Time": [time], "Application": [app], "ALB check": [check], "Group": [verdict] });
            if (opt === "zero") {
                return rowSteps([
                    { rows: view("0 s", ["booting", "cmp"], "not yet", "InService"), note: "The new instance is registered with `portal-alb`. The grace period is 0, so the group judges it at once." },
                    { rows: view("30 s", ["booting", "cmp"], ["fail 1", "out"], "InService"), note: "First check fails. The application is not listening yet." },
                    { rows: view("60 s", ["booting", "cmp"], ["fail 2", "out"], ["Unhealthy", "out"]), note: "Second failure in a row: the ALB calls the target unhealthy, and the group believes it." },
                    { rows: view("60 s", ["30 s too early", "out"], ["fail 2", "out"], ["terminate", "out"]), note: "The instance is terminated 30 s before it would have been ready." },
                    { rows: view("new 0 s", ["booting", "cmp"], "not yet", ["replace", "act"]), note: "A replacement launches from the same template, with the same 90 s start." },
                    { rows: view("new 60 s", ["booting", "cmp"], ["fail 2", "out"], ["terminate", "out"]), note: "<b>Conclusion.</b> The same thing happens for ever. No instance lives long enough to become healthy." },
                ]);
            }
            return rowSteps([
                { rows: view("0 s", ["booting", "cmp"], "not yet", "InService"), note: "Same instance, now with a grace period of 300 s." },
                { rows: view("30 s", ["booting", "cmp"], ["fail 1", "out"], ["ignores", "cmp"]), note: "The check fails, but the group is not judging this instance yet." },
                { rows: view("60 s", ["booting", "cmp"], ["fail 2", "out"], ["ignores", "cmp"]), note: "The ALB reports unhealthy. Inside the grace period the group does not act on it." },
                { rows: view("90 s", ["ready", "done"], ["waiting", "cmp"], ["ignores", "cmp"]), note: "The application starts listening." },
                { rows: view("120 s", ["ready", "done"], ["passing", "done"], ["ignores", "cmp"]), note: "Checks now pass. With the ALB default of 5 passes, the target turns healthy a few checks later." },
                { rows: view("300 s", ["ready", "done"], ["healthy", "done"], ["InService", "done"]), note: "<b>Conclusion.</b> When the grace period ends the instance is healthy, so it stays. The loop is gone." },
            ]);
        },
    };

    VIZ["t36-q-backlog"] = {
        title: "2,700 invoice jobs, 3 workers, at most 10",
        legend: legend("act:the metric", "done:good", "out:wrong"),
        options: [
            { value: "length", label: "Queue length" },
            { value: "backlog", label: "Backlog per instance" },
        ],
        build(opt = "length") {
            const view = (queue, workers, metric, wanted) => ({ "Jobs waiting": [queue], "Workers": [workers], "Metric": [metric], "Wanted": [wanted] });
            if (opt === "length") {
                return rowSteps([
                    { rows: view("2,700", "3", ["2,700", "act"], "-"), note: "The policy says: keep the queue near 300 messages." },
                    { rows: view("2,700", "3", ["2,700", "act"], ["27", "out"]), note: "Proportional rule: `3 × 2700 / 300 = 27`." },
                    { rows: view("2,700", ["10 (max)", "out"], ["2,700", "act"], "10"), note: "The group goes to its maximum of 10." },
                    { rows: view("2,700", "10", ["2,700", "act"], ["90", "out"]), note: "Workers are now 10, but the queue length is the same number. The rule asks for still more." },
                    { rows: view("600", "10", ["600", "act"], ["20", "out"]), note: "Even with only 600 jobs left, `10 × 600 / 300 = 20` workers are wanted." },
                    { rows: view("600", "10", ["600", "act"], ["too many", "out"]), note: "<b>Conclusion.</b> Queue length does not shrink when workers are added, so it is not a metric for target tracking." },
                ]);
            }
            return rowSteps([
                { rows: view("2,700", "3", "-", "-"), note: "Target: one worker may have 600 s of work, so `600 / 2 = 300` jobs." },
                { rows: view("2,700", "3", ["900", "act"], "-"), note: "Metric: `2700 / 3 = 900` jobs per `InService` worker." },
                { rows: view("2,700", "3", ["900", "act"], ["9", "done"]), note: "Proportional rule: `3 × 900 / 300 = 9` workers." },
                { rows: view("2,700", "3 + 6 booting", ["900", "act"], "9"), note: "Six workers launch. During warm-up they already count towards the 9." },
                { rows: view("2,700", ["9", "done"], ["300", "done"], "9"), note: "All 9 serve: `2700 / 9 = 300`, exactly on target. Each clears its share in 600 s." },
                { rows: view("900", "9", ["100", "act"], "scale in"), note: "As the queue drains the value falls, and the group scales in gradually." },
                { rows: view("0", ["1 (min)", "done"], ["0", "done"], "1"), note: "<b>Conclusion.</b> Jobs per instance halves when instances double, so the group lands on the right size." },
            ]);
        },
    };

    VIZ["t36-q-refresh"] = {
        title: "New AMI on 8 portal instances",
        legend: legend("done:new and serving", "act:old and serving", "cmp:booting", "out:gone"),
        options: [
            { value: "all", label: "Minimum healthy 0%" },
            { value: "first", label: "Min 100%, max 125%" },
        ],
        build(opt = "all") {
            const chips = (old, booting, fresh, gone, step = "start") => ({
                "Old AMI": Array.from({ length: old }, () => ["v1", "act"]),
                "Booting": Array.from({ length: booting }, () => ["v2", "cmp"]),
                "New AMI": Array.from({ length: fresh }, () => ["v2", "done"]),
                "Serving": [[String(old + fresh), gone ? "out" : "done"]],
                "Step": [step],
            });
            if (opt === "all") {
                return rowSteps([
                    { rows: chips(8, 0, 0), note: "8 instances run version 1." },
                    { rows: chips(0, 0, 0, true, "terminate"), note: "A minimum of 0% lets the group terminate all 8 together. Nothing serves." },
                    { rows: chips(0, 8, 0, true, "launch"), note: "8 new instances launch. Merchants see errors the whole time." },
                    { rows: chips(0, 8, 0, true, "nothing to compare"), note: "If version 2 is broken, nothing healthy is left to compare with." },
                    { rows: chips(0, 0, 8, false, "warm"), note: "When boot and warm-up finish, the group serves again." },
                    { rows: chips(0, 0, 8, false, "done"), note: "<b>Conclusion.</b> Fast, but the portal was down for a whole boot time." },
                ]);
            }
            return rowSteps([
                { rows: chips(8, 0, 0), note: "8 instances run version 1. The group may grow to 10." },
                { rows: chips(8, 2, 0, false, "launch 2"), note: "Launch first: 2 version 2 instances boot while all 8 keep serving." },
                { rows: chips(6, 0, 2, false, "remove 2"), note: "They are healthy and warm, so 2 old ones are terminated. Serving stays at 8." },
                { rows: chips(6, 0, 2, false, ["paused 600 s", "cmp"]), note: "Checkpoint at 25%: 2 of 8 are new. The refresh pauses for 600 s while you check errors." },
                { rows: chips(6, 2, 2, false, "launch 2"), note: "The checks are fine. The next batch boots." },
                { rows: chips(2, 2, 6, false, "4th batch boots"), note: "Batch after batch: launch 2, wait, remove 2." },
                { rows: chips(0, 0, 8, false, "done"), note: "<b>Conclusion.</b> Four rounds, never fewer than 8 serving. With auto rollback a failure sends the group back to version 1." },
            ]);
        },
    };

    /* ==== 37. Containers: ECR, ECS and Fargate */
    VIZ["t37-lifecycle"] = {
        title: "One planner task from request to traffic, and back",
        legend: legend("act:happening now", "done:done", "cmp:waiting"),
        build: () => steps({
            nodes: {
                ecs: [0, 0, "ECS service", "wants 2"],
                eni: [1, 0, "Network card", "ENI"],
                ecr: [2, 0, "ECR", "v41"],
                task: [1, 1, "Task", "not created"],
                alb: [0, 1, "planner-alb", "1 task"],
                logs: [2, 1, "CloudWatch", "Logs"],
            },
            edges: ["ecs>eni:create", "ecr>task:pull", "alb>task:requests", "task>logs:output"],
        }, [
            { cap: "The service has 1 task but wants 2", act: "ecs", note: "The scheduler sees one task missing and starts another." },
            { cap: "PROVISIONING", act: "eni ecs>eni", sub: { task: "PROVISIONING", eni: "10.20.11.x" }, note: "With `awsvpc`, the network card and its private IP are created first." },
            { cap: "PENDING", cmp: "task", sub: { task: "PENDING" }, note: "The task waits for the agent and capacity." },
            { cap: "ACTIVATING: pull", act: "ecr task ecr>task", sub: { task: "ACTIVATING" }, note: "The agent uses the **execution role** to pull the image. A bad tag, missing permission or no route fails here." },
            { cap: "ACTIVATING: register", act: "alb alb>task", sub: { task: "registering" }, note: "Containers are created and the task's IP is registered in the target group." },
            { cap: "RUNNING", act: "task logs task>logs", sub: { task: "RUNNING" }, note: "Your program starts to load the road map. RUNNING does not mean healthy yet." },
            { cap: "Healthy", done: "task alb", sub: { task: "healthy", alb: "2 tasks" }, note: "One passed health check and a new target gets traffic. The service has 2 again." },
            { cap: "DEACTIVATING", act: "alb", sub: { task: "DEACTIVATING", alb: "draining" }, note: "To stop, the task is first removed from the target group. By default this waits up to 300 s." },
            { cap: "STOPPING", act: "task", sub: { task: "STOPPING" }, note: "ECS sends SIGTERM, waits up to 30 s by default, then sends SIGKILL." },
            { cap: "STOPPED", out: "task", sub: { task: "STOPPED", eni: "deleted", alb: "1 task" }, idle: "eni", note: "The network card is removed. Read `stoppedReason` to learn why it ended." },
        ]),
    };

    VIZ["t37-rolling"] = {
        title: "Rolling deployment of 4 tasks, minimum 100%, maximum 150%",
        legend: legend("done:healthy and serving", "act:starting", "cmp:draining", "out:stopped"),
        build: () => rowSteps([
            { rows: { "v41 (old)": [["A", "done"], ["B", "done"], ["C", "done"], ["D", "done"]], "v42 (new)": [], Healthy: ["4 of 4"] }, note: "Four old tasks serve. The floor is 4 healthy tasks, the ceiling is 6 running." },
            { rows: { "v41 (old)": [["A", "done"], ["B", "done"], ["C", "done"], ["D", "done"]], "v42 (new)": [["E", "act"], ["F", "act"]], Healthy: ["4 of 4"] }, note: "ECS may run 2 extra tasks, so it starts E and F on the new revision." },
            { rows: { "v41 (old)": [["A", "done"], ["B", "done"], ["C", "done"], ["D", "done"]], "v42 (new)": [["E", "done"], ["F", "done"]], Healthy: ["6"] }, note: "E and F pass their health checks. Now 6 tasks are healthy." },
            { rows: { "v41 (old)": [["A", "cmp"], ["B", "cmp"], ["C", "done"], ["D", "done"]], "v42 (new)": [["E", "done"], ["F", "done"]], Healthy: ["4 of 4"] }, note: "A and B are removed from the load balancer and finish their open requests." },
            { rows: { "v41 (old)": [["A", "out"], ["B", "out"], ["C", "done"], ["D", "done"]], "v42 (new)": [["E", "done"], ["F", "done"]], Healthy: ["4 of 4"] }, note: "A and B stop. Still 4 healthy, so users see no gap." },
            { rows: { "v41 (old)": [["C", "done"], ["D", "done"]], "v42 (new)": [["E", "done"], ["F", "done"], ["G", "act"], ["H", "act"]], Healthy: ["4 of 4"] }, note: "There is room under the ceiling again, so G and H start." },
            { rows: { "v41 (old)": [["C", "done"], ["D", "done"]], "v42 (new)": [["E", "done"], ["F", "done"], ["G", "done"], ["H", "done"]], Healthy: ["6"] }, note: "G and H become healthy. Both versions are serving at the same time." },
            { rows: { "v41 (old)": [["C", "cmp"], ["D", "cmp"]], "v42 (new)": [["E", "done"], ["F", "done"], ["G", "done"], ["H", "done"]], Healthy: ["4 of 4"] }, note: "The last old tasks drain." },
            { rows: { "v41 (old)": [["C", "out"], ["D", "out"]], "v42 (new)": [["E", "done"], ["F", "done"], ["G", "done"], ["H", "done"]], Healthy: ["4 of 4"] }, note: "<b>Conclusion.</b> The deployment is COMPLETED. It never dropped below 4 and never ran more than 6. New and old must be able to work side by side." },
        ]),
    };

    VIZ["t37-q-grace"] = {
        title: "A planner that loads for 75 s, with and without a grace period",
        legend: legend("act:loading", "done:healthy", "out:failed", "cmp:ignored"),
        options: [{ value: "zero", label: "Grace period 0 s" }, { value: "grace", label: "Grace period 240 s" }],
        build(opt = "zero") {
            const rows = (task, checks, result) => ({ "Task": task, "Health checks": checks, "ECS": result });
            if (opt === "grace") {
                return rowSteps([
                    { rows: rows([["0 s: RUNNING", "act"]], [], ["waits"]), note: "The task starts loading the road map. ECS ignores health results until 240 s." },
                    { rows: rows([["loading", "act"]], [["30 s: fail", "cmp"]], ["ignored"]), note: "The first check fails. ECS takes no action." },
                    { rows: rows([["loading", "act"]], [["30 s: fail", "cmp"], ["60 s: fail", "cmp"]], ["ignored"]), note: "A second failure marks the target unhealthy. ECS still waits." },
                    { rows: rows([["75 s: map loaded", "done"]], [["30 s: fail", "cmp"], ["60 s: fail", "cmp"]], ["waits"]), note: "The app can now answer `/health`." },
                    { rows: rows([["ready", "done"]], [["90 s: pass 1", "done"]], ["waits"]), note: "An unhealthy target needs 5 passes in a row to recover." },
                    { rows: rows([["ready", "done"]], [["150 s: pass 3", "done"]], ["waits"]), note: "Two more checks pass, 30 s apart." },
                    { rows: rows([["serving", "done"]], [["210 s: pass 5", "done"]], [["keeps it", "done"]]), note: "The fifth pass makes the target healthy. Times are approximate." },
                    { rows: rows([["serving", "done"]], [["healthy", "done"]], [["240 s: judges", "done"]]), note: "<b>Conclusion.</b> The grace period must cover the start and the checks needed to turn healthy. Measure, then add room." },
                ]);
            }
            return rowSteps([
                { rows: rows([["0 s: RUNNING", "act"]], [], ["judges at once"]), note: "The task starts loading the road map. It needs 75 s." },
                { rows: rows([["loading", "act"]], [["30 s: fail", "out"]], ["counts it"]), note: "The first check fails, because `/health` does not answer yet." },
                { rows: rows([["loading", "act"]], [["30 s: fail", "out"], ["60 s: fail", "out"]], [["unhealthy", "out"]]), note: "Two failures in a row mark the target unhealthy." },
                { rows: rows([["stopped", "out"]], [["failed", "out"]], [["stops the task", "out"]]), note: "ECS stops the task before the 75 s are over." },
                { rows: rows([["new task: 0 s", "act"]], [], ["replaces it"]), note: "A replacement starts and begins loading from zero." },
                { rows: rows([["loading", "act"]], [["fail", "out"], ["fail", "out"]], [["unhealthy", "out"]]), note: "The same thing happens again." },
                { rows: rows([["stopped", "out"]], [["failed", "out"]], [["loops", "out"]]), note: "<b>Conclusion.</b> The app is not broken. It is judged before it can answer, so the loop never ends." },
            ]);
        },
    };

    VIZ["t37-q-breaker"] = {
        title: "The circuit breaker trips on the third failed v42 task",
        legend: legend("done:serving", "act:starting", "out:failed"),
        build: () => rowSteps([
            { rows: { "v41": [["A", "done"], ["B", "done"]], "v42": [], Failures: ["0 of 3"] }, note: "Two healthy v41 tasks. The deployment of v42 begins." },
            { rows: { "v41": [["A", "done"], ["B", "done"]], "v42": [["C", "act"]], Failures: ["0 of 3"] }, note: "ECS starts a v42 task beside the old ones." },
            { rows: { "v41": [["A", "done"], ["B", "done"]], "v42": [["C", "out"]], Failures: [["1 of 3", "act"]] }, note: "C exits during start-up: a setting is missing. That is failure 1." },
            { rows: { "v41": [["A", "done"], ["B", "done"]], "v42": [["D", "out"]], Failures: [["2 of 3", "act"]] }, note: "The next attempt fails the same way." },
            { rows: { "v41": [["A", "done"], ["B", "done"]], "v42": [["E", "out"]], Failures: [["3 of 3", "out"]] }, note: "The third failure reaches the threshold." },
            { rows: { "v41": [["A", "done"], ["B", "done"]], "v42": [["FAILED", "out"]], Failures: [["3 of 3", "out"]] }, note: "The deployment is marked FAILED. No more v42 tasks start." },
            { rows: { "v41": [["A", "done"], ["B", "done"]], "v42": [["FAILED", "out"]], Rollback: [["to v41", "done"]] }, note: "With `rollback: true`, ECS returns to the last completed deployment." },
            { rows: { "v41": [["A", "done"], ["B", "done"]], Rollback: [["complete", "done"]] }, note: "<b>Conclusion.</b> Users were served by v41 the whole time. Fix the setting, then deploy a new revision." },
        ]),
    };

    VIZ["t37-q-roles"] = {
        title: "Which role the planner's PutObject call is checked against",
        legend: legend("act:happening now", "done:works", "out:refused"),
        options: [{ value: "execution", label: "On execution role" }, { value: "task", label: "On task role" }],
        build(opt = "execution") {
            const right = opt === "task";
            const spec = {
                nodes: {
                    agent: [0, 0, "Fargate agent"], exec: [1, 0, "Execution role", right ? "pull, logs" : "+ s3:PutObject"],
                    code: [0, 1, "planner code"], task: [1, 1, "Task role", right ? "+ s3:PutObject" : "no S3 rights"],
                    s3: [2, 1, "S3 bucket"],
                },
                edges: ["agent>exec:uses", "code>task:uses", "task>s3:PutObject"],
            };
            return steps(spec, [
                { cap: "Two roles in one task definition", note: right ? "`s3:PutObject` is attached to the task role." : "`s3:PutObject` was attached to the execution role." },
                { act: "agent exec agent>exec", note: "The agent uses the execution role to pull the image and set up logs." },
                { act: "code", note: "The task starts. Now your code wants to save a route plan." },
                { act: "task code>task", note: "The SDK picks up the **task role** credentials. It never sees the execution role." },
                { act: "s3 task>s3", note: "S3 checks what the task role allows." },
                right
                    ? { done: "s3 task", note: "<b>Conclusion.</b> The role the code runs as has the permission, so the plan is saved." }
                    : { out: "s3", cmp: "exec", say: { "task>s3": "AccessDenied" }, note: "<b>Conclusion.</b> AccessDenied. The permission exists, but on a role your code cannot use." },
            ]);
        },
    };

    /* ==== 38. Kubernetes on AWS: EKS */
    VIZ["t38-pod-start"] = {
        title: "One new route planner pod, from kubectl to Running",
        legend: legend("act:this step", "done:finished", "cmp:waiting"),
        build: () => steps({
            nodes: {
                you: [0, 0, "kubectl"], api: [1, 0, "API server", "+ etcd"], sch: [2, 0, "Scheduler"],
                karp: [2, 1.2, "Karpenter"], node: [1, 1.2, "New node", "not there"], pod: [0, 1.2, "Pod", "planned"],
            },
            edges: ["you>api:apply", "api>sch:unplaced", "sch>karp~:no room", "karp>node:launch", "node>pod:start"],
        }, [
            { cap: "Start", ghost: "node pod", note: "Maya raises the replica count. All existing nodes are full." },
            { act: "you you>api api", note: "`kubectl apply` sends the change. The API server checks identity, then stores it in etcd." },
            { act: "sch api>sch", sub: { pod: "Pending" }, note: "A new pod object exists with no node. The scheduler looks for room." },
            { cmp: "sch", act: "sch>karp karp", sub: { pod: "Pending" }, note: "No node has enough free CPU, memory and pod slots. The pod stays `Pending`." },
            { act: "karp karp>node node", sub: { node: "m7g.large" }, note: "Karpenter (or Auto Mode) picks an instance that fits the requests and launches it." },
            { act: "node", sub: { node: "joined" }, note: "The kubelet starts and the node joins the cluster." },
            { act: "node>pod pod", sub: { pod: "gets an IP" }, note: "The VPC CNI gives the pod a private address from the node's subnet." },
            { done: "pod", sub: { pod: "Running" }, note: "The image is pulled and the containers start. The pod is `Running`." },
        ]),
    };

    VIZ["t38-q-versions"] = {
        title: "The test cluster's version clock",
        legend: legend("act:this step", "done:good state", "out:costs more or refused"),
        build: () => rowSteps([
            { rows: { Version: ["1.34"], Support: [["standard ended 2 Dec 2026", "cmp"]], Policy: ["EXTENDED"], "Fee a month": ["?"] }, note: "The CLI created the cluster without a policy, so it got `EXTENDED`." },
            { rows: { Version: ["1.34"], Support: [["extended", "out"]], Policy: ["EXTENDED"], "Fee a month": [["$438.00", "out"]] }, note: "After 2 December the cluster is in extended support: 730 × $0.60." },
            { rows: { Version: ["1.34"], Support: [["extended", "out"]], Policy: [["set STANDARD: refused", "out"]], "Fee a month": [["$438.00", "out"]] }, note: "Extended support cannot be switched off once the cluster has entered it." },
            { rows: { Version: [["1.34", "act"]], Support: [["check insights", "act"]], Policy: ["EXTENDED"], "Fee a month": ["$438.00"] }, note: "Check upgrade insights for removed APIs and other blockers." },
            { rows: { Version: [["1.34 → 1.35", "act"]], Support: ["upgrading"], Policy: ["EXTENDED"], "Fee a month": ["$438.00"] }, note: "Upgrade the control plane by one minor version, then nodes and add-ons." },
            { rows: { Version: [["1.35", "done"]], Support: [["standard until 27 Mar 2027", "done"]], Policy: ["EXTENDED"], "Fee a month": [["$73.00", "done"]] }, note: "Now in standard support: 730 × $0.10." },
            { rows: { Version: [["1.35", "done"]], Support: [["standard until 27 Mar 2027", "done"]], Policy: [["STANDARD", "done"]], "Fee a month": [["$73.00", "done"]] }, note: "<b>Conclusion.</b> Set the policy now, while standard. It will upgrade automatically instead of charging the extended rate." },
        ]),
    };

    VIZ["t38-q-ips"] = {
        title: "Two walls behind the same address error",
        legend: legend("act:this step", "done:fits", "out:wall hit"),
        options: [
            { value: "node", label: "Node limit" },
            { value: "subnet", label: "Subnet limit" },
        ],
        build(opt = "node") {
            const row = (pods, nodes, free, pending) => ({ "Pods wanted": [pods], "Nodes (29 each)": nodes, "Subnet free": [free], Pending: [pending] });
            const two = [["node 1: 29", "done"], ["node 2: 29", "done"]];
            if (opt === "node") {
                return rowSteps([
                    { rows: row("20", ["node 1: 10", "node 2: 10"], "180", "0"), note: "Twenty pods on two nodes. All is well." },
                    { rows: row("20", ["node 1: 10 of 29", "node 2: 10 of 29"], "180", "0"), note: "Each `m7g.large` has 29 pod slots. The subnet has 180 free addresses." },
                    { rows: row(["60", "act"], ["node 1: 10", "node 2: 10"], "180", "?"), note: "The test asks for 60 pods." },
                    { rows: row("60", [["node 1: 29", "out"], ["node 2: 29", "out"]], "180", ["2", "out"]), note: "Two nodes hold 2 × 29 = 58 pods. Two pods have no address slot." },
                    { rows: row("60", [...two, ["node 3: starting", "act"]], "180", "2"), note: "The subnet has 180 free addresses, so a third node fits." },
                    { rows: row("60", [...two, ["node 3: 2", "done"]], "enough", ["0", "done"]), note: "<b>Conclusion.</b> A node limit is fixed with more nodes, or prefix delegation on new node groups." },
                ]);
            }
            return rowSteps([
                { rows: row("20", ["node 1: 10", "node 2: 10"], "12", "0"), note: "The same 20 pods, but the subnet has only 12 free addresses." },
                { rows: row(["60", "act"], ["node 1: 10", "node 2: 10"], "12", "?"), note: "The test asks for 60 pods." },
                { rows: row("60", ["node 1", "node 2"], ["running out", "act"], "?"), note: "The CNI asks the subnet for more addresses for the existing nodes." },
                { rows: row("60", ["node 1", "node 2"], ["0", "out"], ["many", "out"]), note: "Only 12 more could be assigned. After that every new pod waits." },
                { rows: row("60", ["node 1", "node 2", ["node 3: no IPs", "out"]], ["0", "out"], "many"), note: "A third node cannot help: it would need addresses from the same empty pool." },
                { rows: row("60", ["node 1", "node 2"], ["add a subnet", "done"], ["0", "done"]), note: "<b>Conclusion.</b> A subnet limit needs more address space: new or larger subnets, custom networking or IPv6." },
            ]);
        },
    };

    VIZ["t38-q-identity"] = {
        title: "Which pods can read the Parcels table",
        legend: legend("act:this step", "done:intended access", "out:unwanted or refused"),
        options: [
            { value: "node", label: "Node role" },
            { value: "pod", label: "Pod Identity" },
        ],
        build(opt = "node") {
            const spec = {
                nodes: { planner: [0, 0, "route-planner"], demo: [0, 1.2, "demo-app"], role: [1.3, 0.6, "Node role", "no table rights"], db: [2.6, 0.6, "Parcels"] },
                edges: ["planner>role", "demo>role", "role>db:Query"],
            };
            if (opt === "node") {
                return steps(spec, [
                    { cap: "Start", note: "Two pods share one node. Neither has its own role." },
                    { act: "role", sub: { role: "may Query" }, note: "Someone adds `dynamodb:Query` to the node role." },
                    { act: "planner planner>role role>db db", note: "The route planner picks up the node's credentials and reads the table." },
                    { done: "planner db", note: "It works, so the change looks finished." },
                    { act: "demo demo>role", out: "demo", note: "The demo app asks the same way. The node role cannot tell pods apart." },
                    { out: "demo", note: "<b>Conclusion.</b> A permission on the node role belongs to every pod that can reach it." },
                ]);
            }
            return steps({
                nodes: { planner: [0, 0, "route-planner", "sa: route-planner"], demo: [0, 1.2, "demo-app", "sa: default"], role: [1.3, 0, "Pod role", "Query only"], db: [2.6, 0, "Parcels"] },
                edges: ["planner>role:associated", "demo>role~", "role>db:Query"],
            }, [
                { cap: "Start", hide: "demo>role", note: "The node role stays without table rights." },
                { act: "role planner>role", hide: "demo>role", note: "An association links namespace `routing`, service account `route-planner` and the pod role." },
                { act: "planner planner>role", hide: "demo>role", note: "The pod's SDK asks the agent on the node for credentials." },
                { done: "planner planner>role role", act: "role>db db", hide: "demo>role", note: "It reads the table with short-lived keys of the pod role." },
                { done: "role>db db", act: "demo demo>role", note: "The demo app tries too. No association names its service account." },
                { out: "demo", hide: "demo>role", note: "<b>Conclusion.</b> The demo app gets `AccessDenied`. Only the associated service account can use the role." },
            ]);
        },
    };

    VIZ["t38-q-access"] = {
        title: "Two gates between Tomas and the pods",
        legend: legend("act:being checked", "done:passed", "out:refused"),
        build: () => rowSteps([
            { rows: { Caller: ["KitepostDeveloper"], "Gate 1: entry": ["none"], "Gate 2: policy": ["none"], Result: ["?"] }, note: "Tomas runs `kubectl get pods -n routing`. The cluster has no access entry for his role." },
            { rows: { Caller: [["KitepostDeveloper", "act"]], "Gate 1: entry": [["not found", "out"]], "Gate 2: policy": ["not reached"], Result: [["Unauthorized", "out"]] }, note: "IAM knows him, the cluster does not. The first gate says no." },
            { rows: { Caller: ["KitepostDeveloper"], "Gate 1: entry": [["access entry", "act"]], "Gate 2: policy": ["none"], Result: ["?"] }, note: "Maya creates an access entry for the role." },
            { rows: { Caller: ["KitepostDeveloper"], "Gate 1: entry": [["access entry", "done"]], "Gate 2: policy": [["View: routing", "act"]], Result: ["?"] }, note: "She attaches `AmazonEKSViewPolicy`, scoped to namespace `routing`." },
            { rows: { Caller: ["get pods"], "Gate 1: entry": [["access entry", "done"]], "Gate 2: policy": [["View: routing", "done"]], Result: [["pods listed", "done"]] }, note: "Both gates pass: he sees the pods." },
            { rows: { Caller: ["delete pod"], "Gate 1: entry": [["access entry", "done"]], "Gate 2: policy": [["View: routing", "out"]], Result: [["Forbidden", "out"]] }, note: "<b>Conclusion.</b> `Unauthorized` means not mapped. `Forbidden` means mapped, but not allowed." },
        ]),
    };

    VIZ["t38-q-drain"] = {
        title: "Draining a node under a PodDisruptionBudget",
        legend: legend("act:this step", "done:running", "out:blocked or gone"),
        options: [
            { value: "strict", label: "2 pods, keep 2" },
            { value: "loose", label: "2 pods, keep 1" },
        ],
        build(opt = "strict") {
            const row = (a, b, c, note) => ({ rows: { "Old node": a, "Other nodes": b, Upgrade: c }, note });
            if (opt === "strict") {
                return rowSteps([
                    row([["planner A", "done"]], [["planner B", "done"]], ["start"], "Two replicas. The budget says 2 must stay available."),
                    row([["planner A", "cmp"]], [["planner B", "done"]], [["new node ready", "act"]], "The upgrade adds a new node and marks the old one to take no new pods."),
                    row([["planner A", "act"]], [["planner B", "done"]], [["drain old node", "act"]], "The upgrade asks to evict pod A."),
                    row([["planner A", "out"]], [["planner B", "done"]], ["refused: 2 − 2 = 0"], "Eviction would leave 1 pod, below the budget of 2."),
                    row([["planner A", "done"]], [["planner B", "done"]], [["waiting", "cmp"]], "It retries. Nothing can change, because no replacement is asked for."),
                    row([["planner A", "done"]], [["planner B", "done"]], [["PodEvictionFailure", "out"]], "<b>Conclusion.</b> After 15 minutes the upgrade fails. A budget that allows zero evictions blocks every drain."),
                ]);
            }
            return rowSteps([
                row([["planner A", "done"]], [["planner B", "done"]], ["start"], "Two replicas. The budget says 1 must stay available."),
                row([["planner A", "cmp"]], [["planner B", "done"]], [["new node ready", "act"]], "The upgrade adds a new node and marks the old one to take no new pods."),
                row([["planner A", "act"]], [["planner B", "done"]], [["drain old node", "act"]], "One eviction is allowed: 2 − 1 = 1."),
                row([["planner A: gone", "out"]], [["planner B", "done"]], ["evicted"], "Pod A leaves. Pod B keeps serving."),
                row([], [["planner B", "done"], ["planner C", "act"]], ["replacing"], "The deployment starts a replacement on another node."),
                row([], [["planner B", "done"], ["planner C", "done"]], [["node removed", "done"]], "<b>Conclusion.</b> The node is replaced and one copy was always up."),
            ]);
        },
    };

    /* ==== 39. Lambda in Depth: Execution, Cold Starts and Concurrency */
    VIZ["t39-environments"] = {
        title: "Five requests for get-parcel arrive",
        legend: legend("act:working", "done:warm and free", "cmp:starting up"),
        build: () => rowSteps([
            { rows: { Requests: [], "Env 1": [], "Env 2": [], "Env 3": [] }, note: "No environment exists yet for `get-parcel`." },
            { rows: { Requests: [["r1", "act"]], "Env 1": [["Init", "cmp"]], "Env 2": [], "Env 3": [] }, note: "Request 1 arrives. Nothing is warm, so Lambda starts Env 1: a cold start." },
            { rows: { Requests: [], "Env 1": [["r1", "act"]], "Env 2": [], "Env 3": [] }, note: "Env 1 runs the handler for r1. It can take nothing else until it is done." },
            { rows: { Requests: [["r2", "act"], ["r3", "act"]], "Env 1": [["r1", "act"]], "Env 2": [["Init", "cmp"]], "Env 3": [["Init", "cmp"]] }, note: "r2 and r3 arrive while r1 still runs. Two more environments must start." },
            { rows: { Requests: [], "Env 1": [["r1", "act"]], "Env 2": [["r2", "act"]], "Env 3": [["r3", "act"]] }, note: "Three invocations in flight: the concurrency is 3." },
            { rows: { Requests: [], "Env 1": [["free", "done"]], "Env 2": [["free", "done"]], "Env 3": [["free", "done"]] }, note: "All three finish. The environments are frozen, ready for more." },
            { rows: { Requests: [["r4", "act"], ["r5", "act"]], "Env 1": [["free", "done"]], "Env 2": [["free", "done"]], "Env 3": [["free", "done"]] }, note: "Later, r4 and r5 arrive." },
            { rows: { Requests: [], "Env 1": [["r4", "act"]], "Env 2": [["r5", "act"]], "Env 3": [["free", "done"]] }, note: "They go to warm environments. No Init, so they answer faster." },
            { rows: { Requests: [], "Env 1": [["free", "done"]], "Env 2": [["free", "done"]], "Env 3": [["removed", "ghost"]] }, note: "In time Lambda removes an idle environment. When exactly is not published." },
            { rows: { Requests: [], "Env 1": [["free", "done"]], "Env 2": [["free", "done"]], "Env 3": [] }, note: "<b>Conclusion.</b> Five requests needed three environments: as many as overlapped. Only those three starts were cold." },
        ]),
    };

    VIZ["t39-q-quota"] = {
        title: "2,500 label events meet the shared quota of 1,000",
        legend: legend("act:running", "done:protected", "out:refused", "cmp:waiting"),
        options: [
            { value: "quota", label: "Bigger quota only" },
            { value: "cap", label: "Cap label-maker" },
        ],
        build(opt = "quota") {
            const view = (queue, labels, tracking, free, note) => ({ rows: { "Waiting": queue, "label-maker": labels, "get-parcel": tracking, "Free": free }, note });
            if (opt === "quota") {
                return rowSteps([
                    view([["2,500 events", "cmp"]], [], [["4 busy", "act"]], ["996"], "Quota 1,000. Tracking uses about 4. The bulk upload arrives."),
                    view([["waiting", "cmp"]], [["996 busy", "act"]], [["4 busy", "act"]], [["0", "out"]], "`label-maker` scales up, up to 1,000 per 10 seconds, and takes all that is free."),
                    view([["waiting", "cmp"]], [["996 busy", "act"]], [["needs more", "out"]], [["0", "out"]], "A new lookup needs one more environment. None is free: `429`, and the API answers `500`."),
                    view([["2,500 more", "cmp"]], [["1,996 busy", "act"]], [["4 busy", "act"]], [["0", "out"]], "Raise the quota to 2,000. The next, bigger upload fills the new room too."),
                    view([["waiting", "cmp"]], [["1,996 busy", "act"]], [["refused", "out"]], [["0", "out"]], "Tracking is refused again."),
                    view([["waiting", "cmp"]], [["no limit", "out"]], [["no guarantee", "out"]], ["?"], "<b>Conclusion.</b> A bigger pool does not decide who gets it. Nothing stops the batch job."),
                ]);
            }
            return rowSteps([
                view([], [["cap 50", "cmp"]], [["reserved 100", "done"]], ["850"], "Reserve 50 for `label-maker` and 100 for `get-parcel`."),
                view([["2,500 events", "cmp"]], [], [["4 busy", "done"]], ["850"], "The bulk upload arrives."),
                view([["2,450 events", "cmp"]], [["50 busy", "act"]], [["4 busy", "done"]], ["850"], "`label-maker` stops at 50. The other events wait and are retried."),
                view([["1,500 events", "cmp"]], [["50 busy", "act"]], [["6 busy", "done"]], ["850"], "More customers look up parcels. Tracking has room up to 100."),
                view([["500 events", "cmp"]], [["50 busy", "act"]], [["4 busy", "done"]], ["850"], "About 33 labels finish each second."),
                view([], [["finished", "done"]], [["4 busy", "done"]], ["850"], "<b>Conclusion.</b> All labels are done after 75 seconds or more, and tracking never lost its room."),
            ]);
        },
    };

    VIZ["t39-q-cold"] = {
        title: "One lookup of KP-7F3K9Q after a quiet spell",
        legend: legend("act:happening now", "done:done", "cmp:done in advance"),
        options: [
            { value: "trim", label: "Smaller Init" },
            { value: "provisioned", label: "Provisioned" },
        ],
        build(opt = "trim") {
            if (opt === "trim") {
                return sequence(["Customer", "Lambda", "Environment"], [
                    { from: "Customer", to: "Lambda", text: "GET parcel", note: "No environment is warm." },
                    { at: "Lambda", text: "start env", note: "Lambda downloads the code and starts an environment." },
                    { at: "Environment", text: "smaller Init", note: "Your init code runs. Fewer imports and a smaller package make this step shorter." },
                    { at: "Environment", text: "handler", note: "The handler runs, about 40 ms in the sample." },
                    { from: "Environment", to: "Customer", text: "answer", note: "The first caller still waits for Init and handler together." },
                    { from: "Customer", to: "Environment", text: "GET again", note: "A second lookup finds the environment warm: no Init. Trimming Init costs nothing and shortens every cold start, but cannot remove it." },
                ]);
            }
            return sequence(["Customer", "Lambda", "Environment"], [
                { from: "Lambda", to: "Environment", text: "prepare 5", note: "You set provisioned concurrency 5 on the alias `live`." },
                { at: "Environment", text: "Init done", note: "Init runs before any customer arrives. You pay for these environments from now on." },
                { from: "Customer", to: "Lambda", text: "GET parcel", note: "A lookup arrives after a quiet spell." },
                { from: "Lambda", to: "Environment", text: "invoke", note: "A prepared environment takes it at once." },
                { from: "Environment", to: "Customer", text: "answer", note: "The customer waits only for the handler." },
                { at: "Lambda", text: "6th at once", note: "A sixth simultaneous lookup spills over to on-demand and can cold start. Warm up to the number you pay for, here 5." },
            ]);
        },
    };

    VIZ["t39-q-vpc"] = {
        title: "invoice-export calls the accounting API from inside the VPC",
        legend: legend("act:this step", "done:passed", "out:blocked"),
        options: [
            { value: "public", label: "Public subnet" },
            { value: "private", label: "Private + NAT" },
        ],
        build(opt = "public") {
            const open = opt === "private";
            const spec = {
                nodes: { fn: [0, 0.5, "invoice-export"], gate: [1.2, 0.5, open ? "NAT gateway" : "Internet gateway"], api: [2.4, 0.5, "Accounting API"], db: [1.2, 1.5, open ? "RDS Proxy" : "Database"] },
                edges: ["fn>gate", "gate>api", "fn>db"],
                groups: [[0, 0, 1.2, 1.5, "VPC"]],
            };
            if (!open) {
                return steps(spec, [
                    { sub: { fn: "public subnet" }, note: "The function is attached to a public subnet of the VPC." },
                    { act: "fn db fn>db", note: "Reading the database works: it is inside the VPC." },
                    { act: "fn", cmp: "api", note: "Now it calls the accounting API on the internet." },
                    { act: "fn>gate gate", sub: { gate: "needs public IP" }, note: "An internet gateway only serves addresses that have a public IP. This one has none." },
                    { out: "gate api", sub: { api: "never reached" }, note: "The packet goes nowhere and the call hangs until the timeout." },
                    { out: "fn gate api", sub: { fn: "timed out" }, note: "<b>Conclusion.</b> A public subnet gives a function no internet access." },
                ]);
            }
            return steps(spec, [
                { sub: { fn: "private subnet" }, note: "The function is in the private app subnets. Their route table points to a NAT gateway." },
                { act: "fn db fn>db", sub: { db: "shared pool" }, note: "Database calls go through RDS Proxy, which reuses connections." },
                { act: "fn>gate gate", note: "The call to the internet goes to the NAT gateway in a public subnet." },
                { act: "gate>api api", sub: { gate: "has public IP" }, note: "The NAT gateway sends it on from its own public address." },
                { done: "fn gate api fn>gate gate>api db", sub: { api: "answered" }, note: "The answer returns the same way." },
                { done: "fn gate api db", sub: { fn: "exported" }, note: "<b>Conclusion.</b> Private subnet plus NAT gives internet; the proxy protects the database." },
            ]);
        },
    };

    /* ==== 40. Lambda Event Sources, Retries and Failure Handling */
    VIZ["t40-pipeline"] = {
        title: "scan-ingest: one bad scan, a partial batch response and the DLQ",
        legend: legend("act:active", "done:finished", "out:failed", "cmp:waiting"),
        build: () => steps({
            nodes: { api: [0, 0, "POST /scans"], queue: [1, 0, "scan-events"], fn: [2, 0, "scan-ingest"], db: [3, 0, "Parcels"], dlq: [2, 1, "scan-events-dlq"] },
            edges: ["api>queue:send", "queue>fn:batch", "fn>db:put", "queue>dlq~:after 5"],
        }, [
            { sub: { queue: "empty", dlq: "empty" }, note: "Scanners post events. They wait in `scan-events`." },
            { act: "api api>queue queue", sub: { queue: "10 messages" }, note: "Ten scans arrive. One of them has no parcel ID." },
            { act: "queue>fn fn", sub: { queue: "10 hidden", fn: "batch of 10" }, note: "A poller receives a batch. The messages are hidden for 60 s, not deleted." },
            { act: "fn>db db", sub: { db: "+9 scans" }, note: "Nine writes succeed." },
            { act: "fn", sub: { fn: "1 failed ID" }, note: "The handler returns `batchItemFailures` with the one bad message ID." },
            { done: "db", cmp: "queue", sub: { queue: "1 hidden" }, note: "Lambda deletes the nine good messages. The bad one stays." },
            { act: "queue>fn fn", sub: { fn: "receive 2 to 5" }, note: "After each visibility timeout it is delivered again, and fails again." },
            { act: "queue>dlq", out: "dlq", sub: { queue: "empty", dlq: "1 message" }, note: "After 5 receives, SQS moves it to `scan-events-dlq`." },
            { done: "api queue fn", out: "dlq", sub: { fn: "9 good done" }, cap: "9 saved, 1 kept", note: "Good scans went through once. The bad one waits, up to 14 days, for a person to look." },
        ]),
    };

    VIZ["t40-q-poison"] = {
        title: "Ten messages, m4 is broken",
        legend: legend("act:being processed", "done:saved", "out:failed or moved", "cmp:waiting"),
        options: [{ value: "throw", label: "Throw an error" }, { value: "partial", label: "Return failed IDs" }],
        build(opt = "throw") {
            const ids = ["m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8", "m9", "m10"];
            const row = (state) => ids.map((id) => [id, state(id)]);
            const view = (batch, receive, dlq) => ({ Batch: batch, "Receive no.": [String(receive)], DLQ: dlq });
            const before = (id) => Number(id.slice(1)) < 4;
            if (opt === "throw") {
                const half = () => row((id) => (before(id) ? "done" : id === "m4" ? "out" : "cmp"));
                return rowSteps([
                    { rows: view(ids, 0, []), note: "Ten messages arrive in one batch." },
                    { rows: view(row((id) => (before(id) ? "done" : "cmp")), 1, []), note: "`m1` to `m3` are saved." },
                    { rows: view(half(), 1, []), note: "`m4` throws. `m5` to `m10` are never reached." },
                    { rows: view(row(() => "cmp"), 1, []), note: "The whole batch failed, so all ten return, even the three saved ones." },
                    { rows: view(half(), 2, []), note: "Second receive: the same three are written again, then the same error." },
                    { rows: view(half(), 5, []), note: "Fifth receive: still the same. 15 writes, 3 different scans." },
                    { rows: view([], 5, ids.map((id) => [id, "out"])), note: "<b>Conclusion.</b> All ten move to the DLQ. Six good scans were never saved." },
                ]);
            }
            const bad = [["m4", "out"]];
            return rowSteps([
                { rows: view(ids, 0, []), note: "Ten messages arrive in one batch." },
                { rows: view(row((id) => (before(id) ? "done" : "cmp")), 1, []), note: "`m1` to `m3` are saved." },
                { rows: view(row((id) => (before(id) ? "done" : id === "m4" ? "out" : "cmp")), 1, []), note: "`m4` fails. The handler notes its ID and carries on." },
                { rows: view(row((id) => (id === "m4" ? "out" : "done")), 1, []), note: "The other nine are saved. The handler returns `m4` as failed." },
                { rows: view(bad, 2, []), note: "Lambda deletes nine. Only `m4` comes back." },
                { rows: view(bad, 5, []), note: "It fails on receives 3, 4 and 5 too." },
                { rows: view([], 5, bad), note: "<b>Conclusion.</b> Nine writes, and one message in the DLQ: the one that needs fixing." },
            ]);
        },
    };

    VIZ["t40-q-duplicate"] = {
        title: "Two copies of the delivered event for KP-7F3K9Q",
        legend: legend("act:this step", "done:succeeded", "out:wrong or refused", "cmp:waiting"),
        options: [{ value: "check", label: "Check then send" }, { value: "claim", label: "Conditional claim" }],
        build(opt = "check") {
            const view = (a, b, record, sent) => ({ "Copy 1": [a], "Copy 2": [b], Record: [record], Sent: [sent] });
            if (opt === "check") {
                return rowSteps([
                    { rows: view(["starts", "cmp"], ["starts", "cmp"], "none", "0"), note: "SQS delivered the same message twice." },
                    { rows: view(["reads: none", "act"], ["starts", "cmp"], "none", "0"), note: "Copy 1 looks for a record and finds none." },
                    { rows: view(["reads: none", "done"], ["reads: none", "act"], "none", "0"), note: "Copy 2 looks before copy 1 has written. It also finds none." },
                    { rows: view(["sends", "act"], ["sends", "act"], "none", ["2", "out"]), note: "Both send the message." },
                    { rows: view(["writes", "done"], ["writes", "done"], "exists", ["2", "out"]), note: "Both write the record. Now it is too late." },
                    { rows: view(["done", "done"], ["done", "out"], "exists", ["2", "out"]), note: "<b>Conclusion.</b> A check followed by a write leaves a gap, and both copies fit into it." },
                ]);
            }
            return rowSteps([
                { rows: view(["starts", "cmp"], ["starts", "cmp"], "none", "0"), note: "SQS delivered the same message twice." },
                { rows: view(["claims", "act"], ["claims", "cmp"], "none", "0"), note: "Both try a conditional write. The table takes one first." },
                { rows: view(["claim ok", "done"], ["claims", "act"], ["IN_PROGRESS", "act"], "0"), note: "Copy 1 creates the record with a lease." },
                { rows: view(["claim ok", "done"], ["refused: busy", "out"], "IN_PROGRESS", "0"), note: "Copy 2 is refused. It returns its message as failed, to try later." },
                { rows: view(["sends", "act"], ["waits", "cmp"], "IN_PROGRESS", ["1", "done"]), note: "Only copy 1 sends." },
                { rows: view(["marks done", "done"], ["waits", "cmp"], ["COMPLETED", "done"], ["1", "done"]), note: "Copy 1 marks the record completed." },
                { rows: view(["done", "done"], ["already done", "done"], ["COMPLETED", "done"], ["1", "done"]), note: "<b>Conclusion.</b> The retry sees COMPLETED and is deleted. One message was sent." },
            ]);
        },
    };

    VIZ["t40-q-shard"] = {
        title: "A shard batch of records 0 to 99, record 37 broken",
        legend: legend("act:being tried", "done:processed", "out:failed", "cmp:waiting"),
        options: [{ value: "default", label: "Default settings" }, { value: "bisect", label: "Bisect and limit" }],
        build(opt = "default") {
            const view = (parts, later, destination) => ({ Batch: parts, Behind: [later], Destination: destination });
            const wait = ["100 onwards", "cmp"];
            if (opt === "default") {
                return rowSteps([
                    { rows: view([["0-99", "act"]], wait, []), note: "Lambda sends the first batch of the shard." },
                    { rows: view([["0-99", "out"]], wait, []), note: "Record 37 makes the function fail. The checkpoint does not move." },
                    { rows: view([["0-99", "act"]], wait, []), note: "The same batch is sent again. Later records must wait." },
                    { rows: view([["0-99", "out"]], wait, []), note: "It fails again. No retry limit is set." },
                    { rows: view([["0-99", "out"]], ["100 and many more", "cmp"], []), note: "New records pile up behind it and `IteratorAge` rises." },
                    { rows: view([["0-99", "out"]], ["hours behind", "out"], []), note: "<b>Conclusion.</b> The shard stays blocked until the records expire, and then they are lost." },
                ]);
            }
            return rowSteps([
                { rows: view([["0-99", "out"]], wait, []), note: "The batch fails once." },
                { rows: view([["0-49", "act"], ["50-99", "cmp"]], wait, []), note: "Lambda splits it. This uses no retry." },
                { rows: view([["0-24", "done"], ["25-37", "act"], ["38-49", "cmp"], ["50-99", "cmp"]], wait, []), note: "Halves without record 37 succeed. The failing half is split again." },
                { rows: view([["0-36", "done"], ["37", "out"], ["38-99", "cmp"]], wait, []), note: "In the end record 37 is alone." },
                { rows: view([["0-36", "done"], ["37 retry 2", "act"], ["38-99", "cmp"]], wait, []), note: "It is retried twice, as configured." },
                { rows: view([["0-36", "done"], ["38-99", "done"]], ["100 onwards", "act"], [["position of 37", "out"]]), note: "<b>Conclusion.</b> 99 records are processed, the position of 37 is kept, and the shard moves on." },
            ]);
        },
    };

    VIZ["t40-q-redrive"] = {
        title: "After the outage: moving scans back from the DLQ",
        legend: legend("act:moving now", "done:processed", "out:failed or broken", "cmp:waiting"),
        build: () => rowSteps([
            { rows: { "scan-events": [], "scan-ingest": [["bad release", "out"]], DLQ: [] }, note: "A bad release makes every call fail." },
            { rows: { "scan-events": [["scan A", "cmp"], ["scan B", "cmp"], ["broken", "cmp"]], "scan-ingest": [["failing", "out"]], DLQ: [] }, note: "Each failed message returns after 60 s." },
            { rows: { "scan-events": [], "scan-ingest": [["failing", "out"]], DLQ: [["scan A", "cmp"], ["scan B", "cmp"], ["broken", "out"]] }, note: "After 5 receives, healthy scans move to the DLQ too." },
            { rows: { "scan-events": [], "scan-ingest": [["fixed", "done"]], DLQ: [["scan A", "cmp"], ["scan B", "cmp"], ["broken", "out"]] }, note: "Fix the code first. Then move the messages." },
            { rows: { "scan-events": [["scan A", "act"]], "scan-ingest": [["fixed", "done"]], DLQ: [["scan B", "cmp"], ["broken", "out"]] }, note: "Messages return at a limited rate." },
            { rows: { "scan-events": [["scan B", "act"]], "scan-ingest": [["scan A", "done"]], DLQ: [["broken", "out"]] }, note: "The script leaves the broken scan where it is." },
            { rows: { "scan-events": [], "scan-ingest": [["scan A", "done"], ["scan B", "done"]], DLQ: [["broken", "out"]] }, note: "<b>Conclusion.</b> Healthy scans are processed. Only the real poison message still needs a person." },
        ]),
    };

    /* ==== 41. API Gateway */
    VIZ["t41-request"] = {
        title: "Three requests reach the gates of kitepost-api",
        legend: legend("act:checking now", "done:passed", "out:refused"),
        build: () => steps({
            nodes: {
                client: [0, 0, "Client"], route: [1, 0, "Route"], throttle: [2, 0, "Throttle"],
                auth: [3, 0, "Authoriser"], fn: [4, 0, "Backend"],
            },
            edges: ["client>route", "route>throttle", "throttle>auth", "auth>fn"],
            groups: [[1, 0, 3, 0, "API Gateway"]],
            trail: "idle",
        }, [
            { cap: "The gates", note: "Every request passes the same gates, in order. The backend is last." },
            { act: "client client>route route", sub: { route: "POST /scans" }, note: "A scanner sends `POST /scans`. The gateway finds the matching route." },
            { done: "route", act: "route>throttle throttle", sub: { throttle: "token taken" }, note: "The token bucket still holds a token, so the request passes." },
            { done: "throttle", act: "throttle>auth auth", sub: { auth: "JWT valid" }, note: "The authoriser checks the scanner's token: signature, issuer, audience and expiry." },
            { done: "auth fn", act: "auth>fn", sub: { fn: "SQS queue" }, note: "The integration puts the body into `scan-events`. The client gets its answer." },
            { act: "client client>route route", idle: "throttle auth fn", sub: { route: "POST /scans", throttle: "", auth: "", fn: "" }, note: "A second request arrives with an expired token." },
            { done: "route throttle", act: "throttle>auth", out: "auth", sub: { auth: "401" }, note: "Route and throttle pass. The authoriser refuses with `401`. The backend never sees it." },
            { act: "client client>route route", idle: "throttle auth fn", sub: { throttle: "", auth: "", route: "GET /parcels" }, note: "A third request arrives during a flood of lookups." },
            { done: "route", act: "route>throttle", out: "throttle", sub: { throttle: "429" }, note: "The bucket is empty: `429`. Authoriser and backend do no work at all." },
            { cap: "Read the code", note: "The status code names the gate that refused: `429` throttle, `401` authoriser." },
        ]),
    };

    VIZ["t41-q-cors"] = {
        title: "The browser checks the Allow-Origin header",
        legend: legend("act:this step", "done:accepted", "out:blocked"),
        options: [
            { value: "function", label: "Header in the function" },
            { value: "config", label: "Fix the CORS setting" },
        ],
        build(opt = "function") {
            const fixed = opt === "config";
            const allowed = fixed ? "track.kitepost.example" : "kitepost.example";
            const view = (rows, note) => ({ rows, note });
            const base = { Page: ["track.kitepost.example"], "API allows": [allowed], Function: [], Gateway: [], Browser: [] };
            const fnHeader = fixed ? "no CORS header" : "Allow-Origin: *";
            return rowSteps([
                view(base, fixed ? "The CORS setting now names the page's own origin." : "The developer added a header in the function. The API setting names another origin."),
                view({ ...base, Gateway: [["GET from track.", "act"]] }, "The page calls the API. The request carries its `Origin`."),
                view({ ...base, Function: [["200", "act"], [fnHeader, "cmp"]], Gateway: ["GET from track."] }, fixed ? "The function just returns the data." : "The function returns `200` with `Access-Control-Allow-Origin: *`."),
                view({ ...base, Function: ["200", fnHeader], Gateway: [["200", "act"], fixed ? ["compare origin", "act"] : ["header dropped", "out"]] },
                    fixed ? "The gateway compares the origin with its list." : "CORS is configured on the API, so the gateway ignores the function's CORS header."),
                view({ ...base, Function: ["200", fnHeader], Gateway: ["200", fixed ? ["origin matches", "done"] : ["no match", "out"]] },
                    fixed ? "It matches, so the gateway adds the `Access-Control-Allow-Origin` header." : "Its own list has no match either, so no allow-origin header is added."),
                view({ ...base, Function: ["200", fnHeader], Gateway: ["200", fixed ? ["adds header", "done"] : ["no header", "out"]], Browser: [fixed ? ["page reads data", "done"] : ["blocked", "out"]] },
                    fixed ? "<b>Conclusion.</b> One setting on the API fixes it, with no code change." : "<b>Conclusion.</b> The log says `200`, but the browser hides the answer from the page."),
            ]);
        },
    };

    VIZ["t41-q-cache"] = {
        title: "GET, then POST, with one token and a 300 s authoriser cache",
        legend: legend("act:this step", "done:allowed", "out:refused"),
        options: [
            { value: "method", label: "Policy for this method" },
            { value: "stage", label: "Policy for the stage" },
        ],
        build(opt = "method") {
            const policy = opt === "stage" ? "Allow prod/*" : "Allow prod/GET";
            const row = (request, fn, cache, result, note) => ({ rows: { Request: request, Authoriser: fn, Cache: cache, Result: result }, note });
            const ok = opt === "stage";
            return rowSteps([
                row([], [], [], [], "The cache is empty. Its key is the token in the `authorization` header."),
                row([["GET /shipments", "act"]], [], [["no entry", "cmp"]], [], "Oakline lists its shipments. The cache has nothing for this token."),
                row(["GET /shipments"], [["runs", "act"]], [], [], "So the authoriser function runs."),
                row(["GET /shipments"], [[policy, "act"]], [[policy, "act"]], [], ok ? "It allows the whole stage, and that policy is cached." : "It allows only the method it was asked about, and that policy is cached."),
                row(["GET /shipments"], [policy], [[policy, "done"]], [["GET 200", "done"]], "`GET` matches the policy: `200`."),
                row([["POST /shipments", "act"]], [["not called", "ghost"]], [[policy, "cmp"]], ["GET 200"], "`POST` has the same token. The cached policy is used and the function does not run."),
                row(["POST /shipments"], [["not called", "ghost"]], [[policy, ok ? "done" : "out"]], ["GET 200", ok ? ["POST 200", "done"] : ["POST 403", "out"]],
                    ok ? "<b>Conclusion.</b> The policy covers `POST` too: `200`, with one authoriser call." : "<b>Conclusion.</b> `POST` is not in the cached policy: `403`, although Oakline is allowed."),
            ]);
        },
    };

    VIZ["t41-q-throttle"] = {
        title: "A lookup flood and the scanners over 10 seconds",
        legend: legend("act:this step", "done:passed", "out:refused"),
        options: [
            { value: "account", label: "Account limit only" },
            { value: "route", label: "Limit on the lookup route" },
        ],
        build(opt = "account") {
            const row = (flood, gate, bucket, scans, note) => ({ rows: { "Lookups": flood, "Route limit": gate, "Account": bucket, "Scans": scans }, note });
            const flood = ["150,000 sent"], sent = ["440 sent"];
            if (opt === "account") {
                return rowSteps([
                    row([], [["none", "ghost"]], ["10,000 rps"], [], "No route has its own limit. All APIs share one account bucket."),
                    row([["150,000 sent", "act"]], [["none", "ghost"]], ["10,000 rps"], sent, "The script sends 15,000 lookups a second. The scanners send 44."),
                    row(flood, [["none", "ghost"]], [["burst 5,000", "act"]], sent, "The first moment uses up the burst of 5,000 tokens."),
                    row(flood, [["none", "ghost"]], [["empty", "out"]], sent, "After that only 10,000 tokens a second arrive, for 15,044 requests a second."),
                    row(["104,693 pass"], [["none", "ghost"]], [["empty", "out"]], sent, "Over 10 seconds about 105,000 requests get a token."),
                    row(["104,693 pass", ["45,307 refused", "out"]], [["none", "ghost"]], [["empty", "out"]], [["307 pass", "done"], ["133 refused", "out"]],
                        "<b>Conclusion.</b> 133 of 440 scans are refused, although the scanners did nothing wrong."),
                ]);
            }
            return rowSteps([
                row([], ["500 rps"], ["10,000 rps"], [], "The lookup route has its own bucket: rate 500, burst 1,000."),
                row([["150,000 sent", "act"]], ["500 rps"], ["10,000 rps"], sent, "The same flood and the same 44 scans a second."),
                row(flood, [["burst 1,000", "act"]], ["10,000 rps"], sent, "The route bucket empties almost at once."),
                row([["6,000 pass", "done"], ["144,000 refused", "out"]], [["6,000 tokens", "act"]], ["10,000 rps"], sent, "In 10 seconds only 1,000 + 500 × 10 = 6,000 lookups pass the route."),
                row(["6,000 pass", ["144,000 refused", "out"]], ["500 rps"], [["plenty left", "done"]], sent, "The account bucket sees 6,440 requests in 10 seconds."),
                row(["6,000 pass", ["144,000 refused", "out"]], ["500 rps"], [["plenty left", "done"]], [["440 pass", "done"]],
                    "<b>Conclusion.</b> No scan is refused. Real lookups share the route limit while the flood lasts."),
            ]);
        },
    };

    /* ==== 42. Cognito: Sign-In for Your Users */
    VIZ["t42-code-flow"] = {
        title: "A shop user signs in with the authorisation code grant and PKCE",
        legend: legend("act:this message", "done:already sent", "out:refused"),
        build: () => sequence(["Browser app", "Cognito", "Kitepost API"], [
            { at: "Browser app", text: "make verifier", note: "The app invents a random secret, the code verifier, and keeps it." },
            { from: "Browser app", to: "Cognito", text: "authorize + hash", note: "The browser goes to `/oauth2/authorize` with the SHA-256 hash of the secret." },
            { at: "Cognito", text: "sign-in page", note: "Managed login asks for the password and MFA. The app never sees them." },
            { from: "Cognito", to: "Browser app", text: "code", note: "Cognito redirects back with a code. It works for five minutes." },
            { from: "Browser app", to: "Cognito", text: "code + verifier", note: "At `/oauth2/token` the app sends the code and the secret itself." },
            { at: "Cognito", text: "hash matches", note: "Cognito hashes the secret and compares it with the hash from the start." },
            { from: "Cognito", to: "Browser app", text: "3 tokens", note: "ID token, access token and refresh token come back." },
            { from: "Browser app", to: "Kitepost API", text: "access token", note: "Every API call carries the access token in the `Authorization` header." },
            { at: "Kitepost API", text: "verify", note: "Signature, issuer, app client, `token_use` and expiry are checked." },
            { from: "Kitepost API", to: "Browser app", text: "shipments", note: "The answer holds only the shop's own shipments." },
        ]),
    };

    VIZ["t42-q-verify"] = {
        title: "The same forged token meets two APIs",
        legend: legend("act:being checked", "done:passed", "out:wrong"),
        options: [
            { value: "trust", label: "Decode and trust" },
            { value: "verify", label: "Verify" },
        ],
        build(opt = "trust") {
            const code = opt === "trust"
                ? ["claims = decode(token)", "shop = claims.groups[0]", "return shipmentsOf(shop)"]
                : ["ok = checkSignature(token, poolKey)", "if (!ok) return 401", "checkIssuerClientUseExpiry()", "return shipmentsOf(shop)"];
            const view = (shop, seal, answer, line, state) => withCode(stackHTML(
                rowHTML("Token says", [shop]), rowHTML("Signature", [seal]), rowHTML("Answer", [answer])),
            code, line === null ? {} : { [line]: state || "act" }, "API", answer.c === "is-out" ? ["leak", "out"] : undefined);
            const none = { t: "none yet", c: "is-ghost" };
            const real = { t: "M-1042" }, fake = { t: "M-0077", c: "is-out" }, sealed = { t: "made for M-1042" };
            if (opt === "trust") {
                return [
                    frame(view(real, sealed, none, null), "Cognito issued Oakline a token that names `M-1042`."),
                    frame(view(fake, sealed, none, null), "The user edits the token so that it names `M-0077`. The old signature stays."),
                    frame(view(fake, sealed, { t: "request sent", c: "is-act" }, null), "The edited token goes to the API in the `Authorization` header."),
                    frame(view({ t: "M-0077", c: "is-act" }, sealed, none, 0), "The API decodes the text. Anyone can do that with any text."),
                    frame(view({ t: "M-0077", c: "is-act" }, { t: "not looked at", c: "is-ghost" }, none, 1), "It takes the shop id and never looks at the signature."),
                    frame(view(fake, { t: "not looked at", c: "is-ghost" }, { t: "Birchwood's list", c: "is-out" }, 2, "out"), "<b>Conclusion.</b> Birchwood Tea's shipments go to another shop. Decoding is not checking."),
                ];
            }
            return [
                frame(view(real, sealed, none, null), "Cognito issued Oakline a token that names `M-1042`."),
                frame(view(fake, sealed, none, null), "The user edits the token so that it names `M-0077`. The old signature stays."),
                frame(view(fake, sealed, { t: "request sent", c: "is-act" }, null), "The edited token goes to the API in the `Authorization` header."),
                frame(view({ t: "M-0077", c: "is-cmp" }, { t: "checking", c: "is-act" }, none, 0), "The API checks the signature against the pool's public key, chosen by `kid`."),
                frame(view(fake, { t: "does not fit", c: "is-out" }, none, 1), "The signature was made over the old text, so it does not fit the new one."),
                frame(view(fake, { t: "does not fit", c: "is-out" }, { t: "401", c: "is-done" }, 1, "done"), "<b>Conclusion.</b> The request ends with `401`. No claim from the edited token is used."),
            ];
        },
    };

    VIZ["t42-q-scope"] = {
        title: "GET /shipments requires the scope kitepost-api/shipments.read",
        legend: legend("act:being checked", "done:passed", "out:refused"),
        options: [
            { value: "drop", label: "Drop the scope" },
            { value: "ask", label: "Ask for the scope" },
        ],
        build(opt = "drop") {
            const view = (token, route, result) => ({ rows: { "Token": [token], "Route needs": [route], "Result": [result] } });
            const scope = "shipments.read", none = ["not decided", "ghost"];
            if (opt === "drop") {
                return rowSteps([
                    { ...view("password sign-in", scope, none), note: "A script signed in with the password API. Its token has only `aws.cognito.signin.user.admin`." },
                    { ...view(["password sign-in", "act"], [scope, "act"], none), note: "The authorizer looks for the route's scope in the token." },
                    { ...view(["password sign-in", "out"], scope, ["403", "out"]), note: "The scope is not there, so the answer is `403`." },
                    { ...view("password sign-in", ["nothing", "act"], ["200", "done"]), note: "Someone removes the scope from the route. The call now works." },
                    { ...view(["ID token", "act"], "nothing", none), note: "Now an ID token arrives. Its `aud` is the portal's app client." },
                    { ...view(["ID token", "out"], ["nothing", "out"], ["200", "out"]), note: "<b>Conclusion.</b> The ID token is accepted as well. The quick fix opened the API to a token meant for the app." },
                ]);
            }
            return rowSteps([
                { ...view("password sign-in", scope, ["403", "out"]), note: "The `403` is correct: the token carries no `shipments.read`." },
                { ...view(["ask: openid + scope", "act"], scope, none), note: "The app client is allowed the scope, and the app requests it at `/oauth2/authorize`." },
                { ...view(["OAuth sign-in", "act"], [scope, "act"], none), note: "The new access token lists `kitepost-api/shipments.read`." },
                { ...view(["OAuth sign-in", "act"], [scope, "done"], none), note: "The scope in the token matches the scope on the route." },
                { ...view(["OAuth sign-in", "done"], [scope, "done"], ["200", "done"]), note: "The call succeeds with `200`." },
                { ...view(["ID token", "out"], scope, ["403", "done"]), note: "<b>Conclusion.</b> An ID token has no `scope` claim and stays out. The route keeps its rule." },
            ]);
        },
    };

    VIZ["t42-q-labels"] = {
        title: "Oakline (M-1042) asks for a label of Birchwood Tea (M-0077)",
        legend: legend("act:this step", "done:as it should be", "out:exposed or refused"),
        options: [
            { value: "shared", label: "One shared role" },
            { value: "link", label: "Link from the API" },
            { value: "tags", label: "Principal tags" },
        ],
        build(opt = "shared") {
            const view = (holds, allowed, result) => ({ rows: { "App holds": [holds], "Allowed": [allowed], "M-0077 label": [result] } });
            const wait = ["not asked yet", "ghost"];
            if (opt === "shared") {
                return rowSteps([
                    { ...view("nothing", "not known yet", wait), note: "Labels of all shops lie in one bucket, one folder per shop." },
                    { ...view("ID token", "not known yet", wait), note: "The Oakline user signs in." },
                    { ...view(["AWS keys", "act"], ["labels/*", "act"], wait), note: "The identity pool gives the one role that every shop gets. It allows the whole bucket." },
                    { ...view("AWS keys", "labels/*", ["key guessed", "act"]), note: "A curious user guesses a key such as `M-0077/KP-2M8XTD.pdf`." },
                    { ...view(["AWS keys", "act"], "labels/*", ["GetObject", "act"]), note: "The screen never shows Birchwood's labels, but the user calls S3 directly with the keys." },
                    { ...view("AWS keys", ["labels/*", "out"], ["downloaded", "out"]), note: "<b>Conclusion.</b> S3 sees an allowed request. Hiding a button is not access control." },
                ]);
            }
            if (opt === "link") {
                return rowSteps([
                    { ...view("nothing", "not known yet", wait), note: "This time no identity pool is used." },
                    { ...view("access token", "not known yet", wait), note: "The Oakline user signs in. The browser gets no AWS keys." },
                    { ...view(["access token", "act"], "group M-1042", ["ask the API", "act"]), note: "The app asks the API for a label. The API reads the group from the verified token." },
                    { ...view("access token", ["group M-1042", "act"], ["comparing", "act"]), note: "The API compares the shop in the request with the groups of the user." },
                    { ...view("access token", "group M-1042", ["not your shop", "act"]), note: "`M-0077` is not in the user's groups." },
                    { ...view("access token", ["group M-1042", "done"], ["403, no link", "done"]), note: "<b>Conclusion.</b> No link is signed. For an own label the API would sign one object for 5 minutes." },
                ]);
            }
            return rowSteps([
                { ...view("nothing", "not known yet", wait), note: "One role again, but with a fence built from the user's own claim." },
                { ...view("ID token", "not known yet", wait), note: "The token carries `custom:merchantId = M-1042`, which the user cannot change." },
                { ...view(["AWS keys", "act"], ["tag M-1042", "act"], wait), note: "The identity pool copies the claim into a session tag." },
                { ...view("AWS keys", "labels/M-1042/*", ["GetObject", "act"]), note: "The policy builds the resource path from the tag, so it covers only one shop's folder." },
                { ...view("AWS keys", ["labels/M-1042/*", "act"], ["GetObject", "cmp"]), note: "`M-0077/...` does not fit the allowed path." },
                { ...view("AWS keys", ["labels/M-1042/*", "done"], ["AccessDenied", "done"]), note: "<b>Conclusion.</b> S3 itself refuses the request. The fence is in the policy, not in the app." },
            ]);
        },
    };

    /* ==== 43. Choosing a Compute Service */
    VIZ["t43-walk"] = {
        title: "Walking one workload through the questions",
        legend: legend("act:being asked", "done:chosen path", "out:ruled out", "cmp:still open"),
        options: [
            { value: "ingest", label: "scan-ingest" },
            { value: "planner", label: "nightly re-plan" },
            { value: "portal", label: "merchant portal" },
        ],
        build(opt = "ingest") {
            const spec = {
                nodes: {
                    q1: [0, 0, "Needs the OS?"], q2: [1, 0, "Finite job?"], q3: [2, 0, "Over 30 min?"],
                    ec2: [0, 1.2, "EC2"], svc: [1, 1.2, "Service", "containers"], fn: [2, 1.2, "Lambda"], batch: [3, 1.2, "Batch"],
                },
                edges: ["q1>ec2:yes", "q1>q2:no", "q2>svc:no", "q2>q3:yes", "q3>batch:yes", "q3>fn:no"],
            };
            if (opt === "ingest") {
                return steps(spec, [
                    { cap: "scan-ingest", note: "Scan events arrive on a queue. Each batch is done in well under `10 s`, the function timeout." },
                    { act: "q1", note: "First question: does the code need the operating system, a driver or special hardware?" },
                    { act: "q1>q2 q2", done: "q1", out: "ec2", note: "No. It only reads a batch and writes to DynamoDB. A plain server is ruled out." },
                    { act: "q2>q3 q3", out: "ec2 svc", note: "Is it a finite piece of work? Yes: each batch starts and ends. A long-running service is not needed." },
                    { act: "q3>fn fn", out: "ec2 svc batch", note: "Longer than 30 minutes? No. An Event Function fits." },
                    { done: "fn q3 q3>fn", cap: "Lambda", note: "Check the load too: `9` scans a second is normal and `44` at peak, with quiet nights. Paying per request suits that." },
                ]);
            }
            if (opt === "planner") {
                return steps(spec, [
                    { cap: "nightly re-plan", note: "A full re-plan of the routes: about `40 minutes` for each depot, `3` depots." },
                    { act: "q1", note: "Does it need the operating system or special hardware?" },
                    { act: "q1>q2 q2", done: "q1", out: "ec2", note: "No. It is an ordinary program in a container." },
                    { act: "q2>q3 q3", out: "ec2 svc", note: "Finite work? Yes: the plan is finished and the program stops." },
                    { act: "q3>batch batch", out: "ec2 svc fn", note: "Over 30 minutes? Yes, `40`. Lambda Event Functions are ruled out." },
                    { done: "batch q3 q3>batch", cap: "Batch on Fargate", note: "A queue with an array job of `3` runs the depots side by side, if the vCPU quota allows `12`." },
                ]);
            }
            return steps(spec, [
                { cap: "merchant portal", note: "A Node.js web app used all day, on `m7g.large` servers in `portal-asg`." },
                { act: "q1", note: "Does it need the operating system? No special need, but it runs on servers today." },
                { act: "q1>q2 q2", done: "q1", cmp: "ec2", note: "So containers are possible, and EC2 stays open because it already works." },
                { act: "q2>svc svc", cmp: "ec2", out: "q3 fn batch", note: "Finite job? No: it waits for requests all day. That rules out Batch." },
                { act: "svc", cmp: "ec2 svc", note: "Containers would remove operating-system patching but cost a migration." },
                { done: "ec2", idle: "q2>svc", cmp: "svc", cap: "Keep EC2 for now", note: "It stays on `portal-asg`, with containers as the next step when the team has time." },
            ]);
        },
    };

    VIZ["t43-q-map"] = {
        title: "Seven Kitepost workloads find their homes",
        legend: legend("act:placed now", "done:placed", "cmp:waiting", "out:misfit"),
        options: [
            { value: "one", label: "All on EC2" },
            { value: "fit", label: "Match the shape" },
        ],
        build(opt = "one") {
            const names = ["portal", "scan-ingest", "get-parcel", "site", "photo-resize", "notify", "planner"];
            if (opt === "one") {
                const frames = names.map((name, i) => ({
                    rows: {
                        Waiting: names.slice(i + 1).map((n) => [n, "cmp"]),
                        "EC2 servers": names.slice(0, i + 1).map((n, k) => [n, n === "portal" ? "done" : (k === i ? "act" : "done")]),
                    },
                    note: [
                        "The portal already runs on EC2. This one fits.",
                        "`scan-ingest` moves in. A server now waits on the queue day and night.",
                        "`get-parcel` too. Its busiest hour needs more servers than a quiet night.",
                        "The static site needs no server at all: S3 and CloudFront can serve it.",
                        "`photo-resize` waits for photos that arrive mostly while drivers are out.",
                        "`notify` waits for events as well.",
                        "The route planner gets a server too, sized for its nightly peak.",
                    ][i],
                }));
                frames.push({
                    rows: { Waiting: [], "EC2 servers": names.map((n) => [n, n === "portal" ? "done" : "out"]) },
                    note: "<b>Conclusion.</b> It runs, but six of seven workloads pay for waiting servers that Tomas must patch and scale.",
                });
                return rowSteps(frames);
            }
            const home = { portal: "EC2", "scan-ingest": "Lambda", "get-parcel": "Lambda", site: "S3 + CDN", "photo-resize": "Lambda", notify: "Lambda", planner: "Fargate" };
            const why = [
                "The portal runs well on `portal-asg`. Keep it.",
                "`scan-ingest` reacts to queue messages and finishes in seconds: Lambda.",
                "`get-parcel` answers one short request: Lambda.",
                "The tracking site is only files: S3 and CloudFront, no compute.",
                "`photo-resize` runs when a photo arrives: Lambda.",
                "`notify-recipient` runs when a parcel is delivered: Lambda.",
                "The route planner is a container service, and its re-plan runs 40 minutes per depot: Fargate.",
            ];
            const rowsAt = (count) => {
                const rows = { Waiting: names.slice(count).map((n) => [n, "cmp"]), EC2: [], Lambda: [], "S3 + CDN": [], Fargate: [] };
                names.slice(0, count).forEach((n, k) => rows[home[n]].push([n, k === count - 1 ? "act" : "done"]));
                return rows;
            };
            const frames = [{ rows: rowsAt(0), note: "Seven workloads, and one question each: what does it wait for, and how long does it run?" }];
            why.forEach((note, i) => frames.push({ rows: rowsAt(i + 1), note }));
            frames.push({ rows: rowsAt(8), note: "<b>Conclusion.</b> Each job has the home that fits its shape. Only the portal still needs servers that you patch." });
            return rowSteps(frames);
        },
    };

    VIZ["t43-q-cross"] = {
        title: "Monthly cost of get-parcel, built up box by box",
        legend: legend("act:added now", "done:counted", "out:dearer", "cmp:not counted"),
        options: [
            { value: "compute", label: "Compute only" },
            { value: "path", label: "Whole path" },
        ],
        build(opt = "compute") {
            const view = (lambda, tasks, extra = {}) => ({ "Lambda side": lambda, "Fargate side": tasks, ...extra });
            if (opt === "compute") {
                return rowSteps([
                    { rows: view(["function ?"], ["2 tasks ?"]), note: "The tempting comparison: the function against the two tasks, nothing else." },
                    { rows: view([["function $5.28", "act"]], ["2 tasks ?"]), note: "Normal month: `14.4` million requests × about `$0.367` per million = `$5.28`." },
                    { rows: view([["function $5.28", "done"]], [["2 tasks $18.02", "act"]]), note: "Two tasks of 0.25 vCPU and 0.5 GB run all month: `$18.02`." },
                    { rows: view([["function $26.40", "act"]], [["2 tasks $18.02", "done"]]), note: "Peak month: `72` million requests make the function `$26.40`." },
                    { rows: view([["function $26.40", "done"], ["API: ?", "cmp"]], [["2 tasks $18.02", "done"], ["ALB: ?", "cmp"]]), note: "Something is missing: requests do not reach either side by themselves." },
                    { rows: view([["API: ?", "out"]], [["ALB: ?", "out"]]), note: "<b>Conclusion.</b> A compute-only comparison leaves out the front door, so it cannot decide anything." },
                ]);
            }
            return rowSteps([
                { rows: view([], []), note: "Price every box on the request path, for a normal month first." },
                { rows: view([["function $5.28", "act"]], []), note: "Lambda side: the function costs `$5.28`." },
                { rows: view([["function $5.28", "done"], ["HTTP API $14.40", "act"]], []), note: "The HTTP API adds `14.4` × `$1.00` = `$14.40`. Total `$19.68`." },
                { rows: view([["total $19.68", "done"]], [["2 tasks $18.02", "act"]]), note: "Fargate side: two tasks cost `$18.02`, busy or idle." },
                { rows: view([["total $19.68", "done"]], [["2 tasks $18.02", "done"], ["ALB $22.27", "act"], ["IPv4 $10.95", "act"]]), note: "The load balancer is `$16.43` plus one LCU `$5.84`, and three public addresses are `$10.95`." },
                { rows: view([["total $19.68", "done"]], [["total $51.24", "out"]]), note: "Normal month: Lambda is cheaper, `$19.68` against `$51.24`." },
                { rows: view([["total $98.40", "out"]], [["total $51.24", "done"]]), note: "Peak month: the order flips. `$98.40` against `$51.24`." },
                { rows: view([["year $315", "done"]], [["year $615", "out"]]), note: "<b>Conclusion.</b> Over 11 normal months and 1 peak month, Lambda costs about `$315` and containers `$615`." },
            ]);
        },
    };

    VIZ["t43-q-batch"] = {
        title: "An array job of 3 meets the Fargate vCPU quota",
        legend: legend("act:running", "done:finished", "cmp:waiting"),
        options: [
            { value: "six", label: "Quota 6 vCPU" },
            { value: "twelve", label: "Quota 12 vCPU" },
        ],
        build(opt = "six") {
            const chip = (name, state) => [name, state];
            const view = (queue, running, done, clock) => ({ Clock: [clock], RUNNABLE: queue, RUNNING: running, SUCCEEDED: done });
            const a = "CMH", b = "PIT", c = "CLE";
            if (opt === "six") {
                return rowSteps([
                    { rows: view([], [], [], "0 min"), note: "One submit with array size `3`. Each child asks for `4` vCPU." },
                    { rows: view([chip(a, "cmp"), chip(b, "cmp"), chip(c, "cmp")], [], [], "0 min"), note: "All three children are ready and wait in `RUNNABLE` for capacity." },
                    { rows: view([chip(b, "cmp"), chip(c, "cmp")], [chip(a, "act")], [], "0 min"), note: "`CMH` starts and uses `4` of `6` vCPU. The next child needs `4`, only `2` are free." },
                    { rows: view([chip(b, "cmp"), chip(c, "cmp")], [chip(a, "act")], [], "30 min"), note: "The other two still wait. Nothing fails; they simply do not start." },
                    { rows: view([chip(c, "cmp")], [chip(b, "act")], [chip(a, "done")], "40 min"), note: "`CMH` ends. `PIT` starts." },
                    { rows: view([], [chip(c, "act")], [chip(a, "done"), chip(b, "done")], "80 min"), note: "`PIT` ends. `CLE` starts." },
                    { rows: view([], [], [chip(a, "done"), chip(b, "done"), chip(c, "done")], "120 min"), note: "<b>Conclusion.</b> The quota turned 40 minutes into 2 hours. Raise it before the vans depend on the plans." },
                ]);
            }
            return rowSteps([
                { rows: view([], [], [], "0 min"), note: "Same job, with a Fargate quota of `12` vCPU." },
                { rows: view([chip(a, "cmp"), chip(b, "cmp"), chip(c, "cmp")], [], [], "0 min"), note: "Three children wait in `RUNNABLE`." },
                { rows: view([], [chip(a, "act"), chip(b, "act"), chip(c, "act")], [], "0 min"), note: "All three fit: `3` × `4` = `12` vCPU. (Task start-up time is left out.)" },
                { rows: view([], [chip(a, "act"), chip(b, "act"), chip(c, "act")], [], "30 min"), note: "They run side by side, each on its own depot." },
                { rows: view([], [], [chip(a, "done"), chip(b, "done"), chip(c, "done")], "40 min"), note: "All plans are ready. The tasks stop and the charge stops." },
                { rows: view([], [], [chip("3 plans", "done")], "40 min"), note: "<b>Conclusion.</b> Same total task time and same cost, but the plans are ready after 40 minutes instead of 120." },
            ]);
        },
    };

    VIZ["t43-q-deploy"] = {
        title: "Deploying version 2 to four instances",
        legend: legend("act:updating", "done:serving v2", "cmp:serving v1", "out:not serving"),
        options: [
            { value: "all", label: "All at once" },
            { value: "extra", label: "Extra batch first" },
        ],
        build(opt = "all") {
            const chips = (list) => list.map(([text, state]) => [text, state]);
            const old = (n) => Array.from({ length: n }, () => ["v1", "cmp"]);
            const fresh = (n) => Array.from({ length: n }, () => ["v2", "done"]);
            const view = (list, serving) => ({ Instances: chips(list), Serving: [serving] });
            if (opt === "all") {
                const busy = Array.from({ length: 4 }, () => ["updating", "out"]);
                return rowSteps([
                    { rows: view(old(4), "4"), note: "Four instances serve version 1. The policy is the default, `AllAtOnce`." },
                    { rows: view(busy, "0"), note: "Every instance starts the update together. Nobody is left to answer." },
                    { rows: view([["starting v2", "act"], ["starting v2", "act"], ["starting v2", "act"], ["starting v2", "act"]], "0"), note: "Depot screens show errors while the new version starts and health checks run." },
                    { rows: view([...fresh(2), ["updating", "out"], ["updating", "out"]], "2"), note: "Instances come back as they become healthy." },
                    { rows: view([...fresh(3), ["updating", "out"]], "3"), note: "One more is healthy." },
                    { rows: view(fresh(4), "4"), note: "<b>Conclusion.</b> Fastest and cheapest, with an outage in the middle. Keep it for test environments." },
                ]);
            }
            return rowSteps([
                { rows: view(old(4), "4"), note: "Same four instances, policy `RollingWithAdditionalBatch`, batch of 2." },
                { rows: view([...old(4), ["new", "act"], ["new", "act"]], "4"), note: "First, two extra instances are launched. The old four keep serving." },
                { rows: view([...old(4), ...fresh(2)], "6"), note: "The new pair is healthy and joins." },
                { rows: view([["updating", "act"], ["updating", "act"], ...old(2), ...fresh(2)], "4"), note: "One old pair is updated. Four instances still serve." },
                { rows: view([...fresh(2), ["updating", "act"], ["updating", "act"], ...fresh(2)], "4"), note: "Then the other old pair. For a while both versions serve." },
                { rows: view(fresh(6), "6"), note: "All instances run version 2." },
                { rows: view(fresh(4), "4"), note: "<b>Conclusion.</b> The extra pair is removed. Capacity never fell below 4, at the price of 2 more instances for a while." },
            ]);
        },
    };

    /* ==== 44. S3 Data Management: Storage Classes, Lifecycle, Versioning and Replication */
    VIZ["t44-lifecycle"] = {
        title: "One photo, KP-7F3K9Q.jpg, under the pod-photos rule",
        legend: legend("act:changing now", "done:holds the photo", "cmp:old version", "out:gone"),
        build: () => {
            const view = (day, standard, instant, old, note, current = "none") => ({
                rows: { Day: [[day, "act"]], Standard: standard, "Glacier IR": instant, "Old version": old, Current: Array.isArray(current) ? current : [current] }, note,
            });
            const photo = "KP-7F3K9Q.jpg";
            return rowSteps([
                view("0", [[photo, "act"]], [], [], "The driver uploads the photo. It starts in Standard at $0.023 per GB-month.", "version A"),
                view("1 to 29", [[photo, "done"]], [], [], "Most reads happen now. They are fast and carry no retrieval fee.", "version A"),
                view("30", [], [[photo, "act"]], [], "The transition runs. It costs one request: $0.02 per 1,000 objects. It may be a little late.", "version A"),
                view("200", [], [[photo, "done"]], [], "A claim is opened. The photo is read in milliseconds, for $0.03 per GB retrieved.", "version A"),
                view("548", [], [], [[photo, "cmp"]], "`Expiration` adds a delete marker. The bytes are now an old version, still in Glacier IR.", [["delete marker", "act"]]),
                view("549", [], [], [[photo, "cmp"]], "A read gets 404. A mistake can still be undone by removing the marker.", ["delete marker"]),
                view("578", [], [], [[photo, "out"]], "30 days after it stopped being current, `NoncurrentVersionExpiration` destroys the old version.", ["delete marker"]),
                view("later", [], [], [], "The marker has no versions behind it. The `Expiration` rule removes such expired markers too.", [["marker removed", "out"]]),
                view("end", [], [], [], "<b>Conclusion.</b> One rule carried the photo from upload to destruction: hot for 30 days, cheap until day 548, recoverable 30 days more."),
            ]);
        },
    };

    VIZ["t44-q-plan"] = {
        title: "Building the bill for a steady month of photos",
        legend: legend("act:added now", "done:counted", "out:dearer than the chosen plan", "cmp:for comparison"),
        options: [
            { value: "deep", label: "Deep Archive" },
            { value: "it", label: "Intelligent-Tiering" },
            { value: "gir", label: "Glacier IR" },
        ],
        build(opt = "deep") {
            const plans = {
                deep: {
                    first: "Every month 1,200,000 photos arrive; 18 months are held. This plan keeps 30 days in Standard, then Deep Archive.",
                    parts: [["new month in Standard", "$11.04", "480 GB x $0.023."], ["17 months archived", "$8.08", "8,160 GB x $0.00099. Very cheap."], ["40 KB per object", "$4.40", "20.4 million objects, 8 KB at Standard rate and 32 KB at archive rate."], ["1.2M moves", "$60.00", "$0.05 per 1,000 transition requests. This is the trap."], ["1.2M uploads", "$6.00", "$0.005 per 1,000 PUT."]],
                    total: "$89.52", state: "out",
                    end: "<b>Conclusion.</b> $89.52, more than the $73.68 plan, and a claim would wait up to 12 hours. Cheap gigabytes did not make a cheap bill.",
                },
                it: {
                    first: "Upload straight into Intelligent-Tiering and assume no photo is read after day 30.",
                    parts: [["1 month Frequent", "$11.04", "480 GB x $0.023."], ["2 months Infrequent", "$12.00", "960 GB x $0.0125."], ["15 months Archive Instant", "$28.80", "7,200 GB x $0.004."], ["monitoring 21.6M", "$54.00", "$0.0025 per 1,000 objects a month, for every object held."], ["1.2M uploads", "$6.00", "$0.005 per 1,000 PUT."]],
                    total: "$111.84", state: "out",
                    end: "<b>Conclusion.</b> $111.84. The monitoring fee beats the storage itself. Pay for watching only when you do not know the access pattern.",
                },
                gir: {
                    first: "Keep 30 days in Standard, then move to Glacier Instant Retrieval until day 548.",
                    parts: [["new month in Standard", "$11.04", "480 GB x $0.023."], ["17 months Glacier IR", "$32.64", "8,160 GB x $0.004."], ["1.2M moves", "$24.00", "$0.02 per 1,000 transition requests."], ["1.2M uploads", "$6.00", "$0.005 per 1,000 PUT."]],
                    total: "$73.68", state: "done",
                    end: "<b>Conclusion.</b> $73.68 against $204.72 with everything in Standard, and old photos are still read in milliseconds.",
                },
            };
            const plan = plans[opt] || plans.deep;
            const chips = (count, last) => plan.parts.slice(0, count).map((part, i) => [`${part[0]} ${part[1]}`, i === count - 1 && !last ? "act" : "done"]);
            const lines = (count, last) => {
                const list = chips(count, last);
                return { "Storage": list.slice(0, opt === "gir" ? 2 : 3), "Fees": list.slice(opt === "gir" ? 2 : 3) };
            };
            const frames = [{ rows: { ...lines(0), Total: [] }, note: plan.first }];
            plan.parts.forEach((part, i) => frames.push({ rows: { ...lines(i + 1), Total: [] }, note: `**${part[1]}** ${part[2]}` }));
            frames.push({ rows: { ...lines(plan.parts.length, true), Total: [[`${plan.total} a month`, plan.state]] }, note: "Add the lines." });
            frames.push({ rows: { ...lines(plan.parts.length, true), Total: [[`${plan.total} a month`, plan.state], ["all Standard $204.72", "cmp"]] }, note: plan.end });
            return rowSteps(frames);
        },
    };

    VIZ["t44-q-undelete"] = {
        title: "A plain delete and how to undo it",
        legend: legend("act:this step", "done:current and readable", "out:hides or destroys", "cmp:old, still stored"),
        build: () => {
            const view = (seven, two, list, note) => ({ rows: { "KP-7F3K9Q": seven, "KP-2M8XTD": two, "Listing shows": list }, note });
            const live = [["photo v1", "done"]], hidden = [["photo v1", "cmp"], ["delete marker", "out"]];
            return rowSteps([
                view(live, live, ["2 keys"], "Versioning is on. Each key under `2026/12/02/` has one version, the current one (right end is newest)."),
                view([["photo v1", "done"], ["DELETE", "act"]], live, ["2 keys"], "The script sends a delete with no version ID."),
                view([["photo v1", "cmp"], ["delete marker", "out"]], live, ["1 key"], "S3 puts a delete marker on top. The old bytes are still there and still billed."),
                view(hidden, hidden, [["empty", "out"]], "The same happens to every key. A normal listing shows nothing."),
                view([["photo v1", "cmp"], ["delete marker", "act"]], [["photo v1", "cmp"], ["delete marker", "act"]], [["empty", "out"]], "`ListObjectVersions` shows the truth. Pick the markers with `IsLatest`."),
                view(live, hidden, ["1 key"], "Delete the marker **by its version ID**. The version below becomes current again."),
                view(live, live, ["2 keys"], "Repeat for every marker, page by page: 1,000 entries per reply."),
                view(live, live, [["2 keys", "done"]], "<b>Conclusion.</b> A plain delete only hides. Undo it by deleting the marker, before noncurrent versions expire 30 days later."),
            ]);
        },
    };

    VIZ["t44-q-replica"] = {
        title: "What reaches the us-west-2 replica",
        legend: legend("act:happening now", "done:on both sides", "cmp:only at home", "out:failed or not copied"),
        build: () => {
            const view = (home, away, note) => ({ rows: { "us-east-1": home, "us-west-2": away }, note });
            return rowSteps([
                view([["old", "cmp"]], [], "A photo `old` exists. Then Maya adds the replication rule."),
                view([["old", "cmp"], ["new", "act"]], [], "A new photo arrives. Its status is `PENDING`."),
                view([["old", "cmp"], ["new", "done"]], [["new", "done"]], "S3 copies it. Source: `COMPLETED`. Copy: `REPLICA`. `old` never moves by itself."),
                view([["old", "cmp"], ["new", "done"], ["bad: FAILED", "out"]], [["new", "done"]], "The role lacks a permission for one upload. Its status is `FAILED` and S3 does not retry it."),
                view([["old", "cmp"], ["new + marker", "act"], ["bad: FAILED", "out"]], [["new", "done"]], "`new` is deleted at home. Delete marker replication is off, so the replica keeps it."),
                view([["old", "act"], ["new + marker", "cmp"], ["bad", "act"]], [["new", "done"]], "Fix the role, then start a Batch Replication job for the old and failed objects."),
                view([["old", "done"], ["new + marker", "cmp"], ["bad", "done"]], [["new", "done"], ["old", "done"], ["bad", "done"]], "The job copies both. Now the replica holds all three."),
                view([["old", "done"], ["new + marker", "cmp"], ["bad", "done"]], [["new (kept)", "done"], ["old", "done"], ["bad", "done"]], "<b>Conclusion.</b> Live rules copy new writes. Old and failed objects need a job, and deletes stay at home unless you ask."),
            ]);
        },
    };

    /* ==== 45. S3 Security and Access Control */
    VIZ["t45-authorise"] = {
        title: "S3 judging a GetObject on the photo of KP-7F3K9Q",
        legend: legend("act:checking", "done:passed", "out:refused"),
        options: [{ value: "same", label: "Same account" }, { value: "cross", label: "Other account" }, { value: "deny", label: "Explicit Deny" }],
        build(opt = "same") {
            const spec = {
                nodes: { req: [0, 0, "Request", "GetObject"], deny: [1, 0, "Any Deny?", "all policies"], iam: [2, 0, "Caller side", "IAM policy"],
                    bucket: [3, 0, "Bucket side", "bucket policy"], key: [4, 0, "KMS key", "SSE-KMS"], out: [2, 1, "Answer", "?"] },
                edges: ["req>deny", "deny>iam", "iam>bucket", "bucket>key", "deny>out~", "key>out~"],
            };
            const start = { note: opt === "cross" ? "The role `claims-auditor` of account `444455556666` asks for a photo in production."
                : "The role `portal-ec2-role` asks for a photo in production, its own account. The bucket uses SSE-KMS.", sub: { req: opt === "cross" ? "other account" : "same account" } };
            const collect = { act: "req req>deny", note: "S3 collects every policy that applies: organisation, identity, endpoint, bucket and key." };
            if (opt === "deny") {
                return steps(spec, [start, collect,
                    { act: "deny", note: "First: does any statement deny this? Here the bucket policy refuses requests over plain HTTP, and this request used HTTP." },
                    { out: "deny", act: "deny>out", sub: { deny: "HTTPS only" }, note: "An explicit `Deny` matches. No `Allow` can outweigh it." },
                    { out: "out", sub: { out: "403" }, note: "The other gates do not matter any more. The answer is `403 AccessDenied`." },
                    { ghost: "iam bucket key", note: "**Conclusion.** An explicit `Deny` wins over every `Allow`, even inside your own account." }]);
            }
            const head = [start, collect,
                { act: "deny deny>iam", note: "No statement denies it. Now S3 looks for the `Allow`s that are needed." },
                { act: "iam", note: "The caller's side: the role's IAM policy allows `s3:GetObject` on the photos." },
            ];
            if (opt === "same") {
                return steps(spec, [...head,
                    { done: "iam", act: "iam>bucket", sub: { bucket: "not needed" }, note: "Same account: this one `Allow` is enough. A bucket policy grant is not needed." },
                    { act: "bucket>key key", sub: { key: "role may use" }, note: "The object is encrypted with a KMS key, so the role also needs `kms:Decrypt`. It has it." },
                    { done: "key", act: "key>out out", sub: { out: "200" }, note: "All that is needed is there. S3 decrypts and returns the photo." },
                    { done: "out", note: "**Conclusion.** Inside one account: no `Deny`, one `Allow`, and the key permission for SSE-KMS." }]);
            }
            return steps(spec, [...head,
                { done: "iam", act: "iam>bucket bucket", sub: { bucket: "allows role" }, note: "Across accounts the bucket's owner must also allow. The bucket policy names the auditor role." },
                { done: "bucket", act: "bucket>key key", sub: { key: "key policy" }, note: "The key policy must allow the auditor too, and the auditor's IAM policy must allow `kms:Decrypt`." },
                { done: "key", act: "key>out out", sub: { out: "200" }, note: "Both accounts said yes, for the object and for the key. The read succeeds." },
                { done: "out", note: "**Conclusion.** Across accounts you need a yes from both sides, and again for the KMS key." }]);
        },
    };

    VIZ["t45-q-lockdown"] = {
        title: "Two Deny rules against three readers of one label",
        legend: legend("act:asking", "done:served", "out:denied"),
        options: [{ value: "vpce", label: "Endpoint only" }, { value: "reader", label: "Reader and age" }],
        build(opt = "vpce") {
            const spec = {
                nodes: { server: [0, 0, "Portal server", "via endpoint"], link: [0, 1, "Merchant", "fresh link"],
                    policy: [1, 1, "Bucket policy", "?"], file: [2, 1, "Label PDF", "M-1042"] },
                edges: ["server>policy", "link>policy", "policy>file"],
                px: 210,
            };
            if (opt === "reader") {
                spec.nodes.old = [0, 2, "Old link", "one day old"];
                spec.edges.push("old>policy");
            }
            if (opt === "vpce") {
                spec.nodes.admin = [2, 2, "Admin", "console"];
                spec.edges.push("admin>policy~");
                return steps(spec, [
                    { sub: { policy: "vpce or deny" }, note: "The rule: deny `s3:*` unless the request came through `vpce-0a1b2c3d`." },
                    { act: "server server>policy", note: "A portal server reads through the gateway endpoint." },
                    { done: "server file policy>file", note: "The endpoint id matches, so the `Deny` does not apply. The label is served." },
                    { act: "link link>policy", note: "A merchant opens a fresh presigned link from the office, over the internet." },
                    { out: "link", idle: "link>policy", note: "No endpoint id on the request. It differs from `vpce-0a1b2c3d`, so the merchant gets 403." },
                    { act: "admin admin>policy", note: "An admin opens the console to repair the rule. That is not through the endpoint either." },
                    { out: "admin", idle: "admin>policy", note: "Denied too: `s3:*` covers editing the bucket policy." },
                    { cap: "Breaks links, traps admins", note: "**Conclusion.** A network-only `Deny` on `s3:*` breaks every presigned link and can lock you out." }]);
            }
            return steps(spec, [
                { sub: { policy: "role and age" }, note: "The rules: deny `GetObject` unless the signer is `portal-ec2-role`, and unless the signature is under 10 minutes old." },
                { act: "server server>policy", note: "A portal server reads with the portal role." },
                { done: "server file policy>file", note: "Right role, fresh signature. The label is served." },
                { act: "link link>policy", note: "The merchant opens a link signed by the portal 40 seconds ago. S3 treats it as the portal role." },
                { done: "link", note: "Right role and young enough. The internet path does not matter." },
                { act: "old old>policy", note: "Somebody forwards yesterday's link." },
                { out: "old", idle: "old>policy", note: "The signature is older than 600,000 ms, so the second `Deny` matches." },
                { done: "policy", cap: "Portal reads, old links die", note: "**Conclusion.** Test who signed and how old the signature is. Admin actions stay free, because only `GetObject` is denied." }]);
        },
    };

    VIZ["t45-q-cross"] = {
        title: "The auditor in account 444455556666 reads a production photo",
        legend: legend("act:being added", "done:granted", "out:missing"),
        options: [{ value: "one", label: "Bucket policy only" }, { value: "four", label: "All four" }],
        build(opt = "one") {
            const spec = {
                nodes: { iam: [0, 0, "s3:GetObject", "auditor IAM"], dec: [0, 1, "kms:Decrypt", "auditor IAM"],
                    bucket: [1, 0, "Bucket policy", "production"], key: [1, 1, "Key policy", "production"], out: [2, 0.5, "Read photo", "?"] },
                edges: ["iam>bucket", "dec>key", "bucket>out", "key>out"],
                groups: [[0, 0, 0, 1, "444455556666"], [1, 0, 1, 1, "123456789012"]],
                px: 200,
            };
            const start = { note: "Four permissions guard this read: two in each account, two for the object and two for the key." };
            if (opt === "one") {
                return steps(spec, [start,
                    { act: "bucket", note: "Add a bucket policy that names the auditor role." },
                    { done: "bucket", out: "iam", note: "The auditor's own account has not allowed `s3:GetObject`." },
                    { out: "iam dec", note: "It has not allowed `kms:Decrypt` either." },
                    { out: "iam dec key", note: "And the key policy says nothing about the auditor." },
                    { act: "out", sub: { out: "403" }, note: "The request arrives with one of four permissions." },
                    { out: "iam dec key out", note: "**Conclusion.** A bucket policy alone does not cross an account border, and never opens a KMS key." }]);
            }
            return steps(spec, [start,
                { act: "bucket", note: "Production: the bucket policy allows the auditor role to `GetObject`." },
                { act: "iam iam>bucket", note: "Security account: the role's IAM policy allows the same action." },
                { done: "iam bucket iam>bucket", act: "key", note: "Production: the key policy lets the auditor decrypt, only through S3." },
                { act: "dec dec>key", note: "Security account: the role's IAM policy allows `kms:Decrypt` on the key ARN." },
                { done: "dec key dec>key", act: "bucket>out key>out out", note: "Both sides agree on the object and on the key." },
                { done: "out bucket>out key>out", sub: { out: "200" }, note: "**Conclusion.** Cross-account SSE-KMS needs all four, and a customer managed key." }]);
        },
    };

    VIZ["t45-q-link"] = {
        title: "A label link and the role session that signed it",
        legend: legend("act:now", "done:works", "out:dead"),
        options: [{ value: "long", label: "Ask for 7 days" }, { value: "click", label: "Sign on click" }],
        build(opt = "long") {
            if (opt === "long") {
                const view = (t, link, cred, note) => ({ rows: { "Time": [t], "Role credentials": [cred], "Link in the mail": [link] }, note });
                return rowSteps([
                    view("0 h", ["asks 7 days", "act"], ["valid ~6 h", "act"], "The portal signs a link with its instance role and asks for 604,800 seconds."),
                    view("1 h", ["works", "done"], ["valid", "done"], "The merchant could download now. The signature and the credentials are both good."),
                    view("5 h", ["works", "done"], ["nearly over", "cmp"], "The mail says seven days. The credentials behind it have little time left."),
                    view("6 h", ["fails", "out"], ["expired", "out"], "The credentials end. S3 answers `ExpiredToken`, although the link's own expiry is days away."),
                    view("next morning", ["fails", "out"], ["new set", "cmp"], "The server has new credentials, but the old link was signed with the old ones."),
                    view("day 7", ["dead all week", "out"], ["new set", "cmp"], "**Conclusion.** A link lives for the shorter of the asked time and the signer's credentials."),
                ]);
            }
            return sequence(["Merchant", "Portal", "S3"], [
                { at: "Portal", text: "mail: portal URL", note: "The mail holds a normal portal address, with no signature in it." },
                { from: "Merchant", to: "Portal", text: "click, 3 days later", note: "The merchant clicks and signs in." },
                { at: "Portal", text: "owner check", note: "The portal checks that the label belongs to merchant `M-1042`." },
                { at: "Portal", text: "sign 300 s", note: "It signs a link now, with credentials that are valid now." },
                { from: "Portal", to: "Merchant", text: "redirect", note: "The browser is sent straight to the signed address." },
                { from: "Merchant", to: "S3", text: "GET signed URL", note: "S3 checks the signature and that 300 seconds have not passed." },
                { from: "S3", to: "Merchant", text: "label PDF", note: "**Conclusion.** Mail a stable address; sign for minutes at the moment of use." },
            ]);
        },
    };

    /* ==== 46. S3 Performance, Uploads, Events and Websites */
    VIZ["t46-multipart-play"] = {
        title: "Multipart upload of the 5.76 GB scan export, with one failed part",
        legend: legend("act:in flight", "done:stored", "out:failed"),
        build: () => {
            const view = (cap, parts, note, object) => ({ rows: {
                "Job": [[cap, "act"]],
                "Parts in S3": parts,
                "Object": [object ?? ["not visible", "ghost"]],
            }, note });
            const p = (a, b, c, d) => [["part 1", a], ["part 2", b], ["part 41", c], ["part 58", d]];
            return rowSteps([
                view("5.76 GB file", p("ghost", "ghost", "ghost", "ghost"), "The export is over 5 GB, so one `PUT` cannot carry it. With 100 MB parts it becomes 58 parts."),
                view("Create", p("ghost", "ghost", "ghost", "ghost"), "`CreateMultipartUpload` returns an upload id. Nothing is stored yet."),
                view("send 1, 2", p("act", "act", "ghost", "ghost"), "Parts upload in parallel, each with its number. (Four of the 58 are shown.)"),
                view("send 41", p("done", "done", "act", "ghost"), "S3 answers each part with an ETag. The job keeps the list of numbers and ETags."),
                view("link drops", p("done", "done", "out", "ghost"), "Part 41 fails. Parts already stored stay stored."),
                view("resend 41", p("done", "done", "act", "ghost"), "Only those 100 MB are sent again, with the same part number."),
                view("send 58", p("done", "done", "done", "act"), "The last part is 60 MB. Only the last part may be under 5 MiB."),
                view("all sent", p("done", "done", "done", "done"), "All parts are in S3 and billed, but a reader still sees no object."),
                view("Complete", p("done", "done", "done", "done"), "The job sends the upload id and the list of part numbers with ETags. S3 joins the parts.", ["scans/2026-12.jsonl", "done"]),
                view("finished", [["parts gone", "ghost"]], "The object appears in one step. If the job had died earlier, a lifecycle rule would abort the upload after 7 days.", ["scans/2026-12.jsonl", "done"]),
            ]);
        },
    };

    VIZ["t46-q-cors"] = {
        title: "Browser upload: the preflight and then the signed PUT",
        legend: legend("act:in progress", "done:answered", "out:refused"),
        build: () => sequence(["Web page", "API", "S3"], [
            { from: "Web page", to: "API", text: "ask for URL", note: "The page at `driver.kitepost.example` asks the API for a presigned URL." },
            { from: "API", to: "Web page", text: "signed URL", note: "The URL signs a `PUT` for one key, for 300 seconds." },
            { from: "Web page", to: "S3", text: "OPTIONS", note: "Before the `PUT`, the browser asks S3 whether this origin may send it. This is the preflight." },
            { from: "S3", to: "Web page", text: "403", fail: true, note: "With no CORS rule, S3 refuses. The browser never sends the photo." },
            { at: "S3", text: "add CORS rule", note: "The fix: a rule with the exact origin, method `PUT` and the request headers." },
            { from: "Web page", to: "S3", text: "OPTIONS", note: "The browser asks again." },
            { from: "S3", to: "Web page", text: "allowed", note: "S3 answers with the allowed origin and method." },
            { from: "Web page", to: "S3", text: "PUT photo", note: "Now the browser sends the photo. S3 checks the signature: CORS gave no permission." },
            { from: "S3", to: "Web page", text: "200", note: "The photo is stored. The script can read the `ETag` because the rule exposes it." },
        ]),
    };

    VIZ["t46-q-loop"] = {
        title: "One photo upload through photo-resize",
        legend: legend("act:running", "done:finished", "out:looping or stopped"),
        options: [{ value: "loop", label: "Writes beside photo" }, { value: "guard", label: "Separate prefix" }],
        build: (opt = "loop") => {
            const spec = {
                nodes: { up: [0, 0, "Driver"], bucket: [1, 0, "Photo bucket"], fn: [2, 0, "photo-resize"] },
                edges: ["up>bucket:upload", "bucket>fn:event", "fn>bucket~:write"],
                px: 210,
            };
            if (opt === "loop") return steps(spec, [
                { cap: "Filter: suffix .jpg", note: "The driver is about to upload `KP-7F3K9Q.jpg`." },
                { act: "up up>bucket", note: "The photo lands in the bucket." },
                { act: "bucket>fn fn", note: "An event starts the function. Round 1." },
                { act: "fn>bucket bucket", note: "The function writes a thumbnail next to the photo. It also ends in `.jpg`." },
                { act: "bucket>fn fn", sub: { fn: "round 2" }, note: "So S3 raises another event, for the thumbnail." },
                { act: "fn>bucket bucket", sub: { bucket: "more and more" }, note: "A thumbnail of the thumbnail is written." },
                { act: "bucket>fn fn", sub: { fn: "round 3, 4, …" }, note: "Each round costs an invocation and requests, and adds an object." },
                { out: "fn", sub: { fn: "about 16" }, note: "Lambda's loop detection stops the chain after about 16 rounds. Each new upload starts a new chain." },
            ]);
            return steps(spec, [
                { cap: "Filter: prefix 20, suffix .jpg", note: "Same upload, with a filter that only matches keys beginning `20`." },
                { act: "up up>bucket", note: "The photo `2026/12/02/KP-7F3K9Q.jpg` lands in the bucket." },
                { act: "bucket>fn fn", note: "The key starts with `20`: the function runs." },
                { act: "fn>bucket bucket", sub: { bucket: "thumbnails/…" }, note: "It writes `thumbnails/2026/12/02/KP-7F3K9Q.jpg`, with create only." },
                { done: "bucket fn bucket>fn", say: { "bucket>fn": "no match" }, note: "That key does not start with `20`, so no event is sent. The chain ends." },
                { act: "bucket>fn fn", say: { "bucket>fn": "repeat" }, note: "Later S3 delivers the first event a second time, as it may." },
                { done: "bucket fn", sub: { fn: "412: done" }, note: "The create-only write gets 412. The function logs it and stops. One thumbnail, no extra cost." },
            ]);
        },
    };

    VIZ["t46-q-race"] = {
        title: "Two workers add a parcel to one manifest",
        legend: legend("act:acting", "done:stored", "out:lost or refused"),
        options: [{ value: "plain", label: "Plain write" }, { value: "match", label: "If-Match" }],
        build: (opt = "plain") => {
            const view = (a, object, b, note) => ({ rows: { "Worker A": a, "S3 object": object, "Worker B": b }, note });
            const empty = [["v1: empty", ""]];
            const start = [
                view([["idle", "ghost"]], empty, [["idle", "ghost"]], "The manifest is an empty list. Worker A has `KP-7F3K9Q`, worker B has `KP-2M8XTD`."),
                view([["read v1", "act"]], empty, [["idle", "ghost"]], "A reads the list."),
                view([["holds v1", "cmp"]], empty, [["read v1", "act"]], "B reads the same list before A has written."),
            ];
            if (opt === "plain") return rowSteps([...start,
                view([["PUT 7F3K9Q", "act"]], [["v2: 7F3K9Q", "done"]], [["holds v1", "cmp"]], "A writes its list. S3 answers 200."),
                view([["done", "done"]], [["v2: 7F3K9Q", "done"]], [["PUT 2M8XTD", "act"]], "B writes a list built from the old v1."),
                view([["done", "done"]], [["v3: 2M8XTD", "out"]], [["200 OK", "done"]], "S3 accepts it too. Last writer wins: `KP-7F3K9Q` is gone."),
                view([["thinks: saved", "out"]], [["v3: 2M8XTD", "out"]], [["thinks: saved", "done"]], "No call failed. The parcel is simply missing from the loading list."),
            ]);
            return rowSteps([...start,
                view([["PUT if v1", "act"]], [["v2: 7F3K9Q", "done"]], [["holds v1", "cmp"]], "A writes with `If-Match: v1`. It still is v1, so S3 stores it."),
                view([["done", "done"]], [["v2: 7F3K9Q", "done"]], [["PUT if v1", "act"]], "B writes with `If-Match: v1` too."),
                view([["done", "done"]], [["v2: 7F3K9Q", "done"]], [["412", "out"]], "The object is now v2, so S3 refuses with 412. Nothing is overwritten."),
                view([["done", "done"]], [["v2: 7F3K9Q", "done"]], [["read v2", "act"]], "B reads again and gets A's parcel."),
                view([["done", "done"]], [["v3: both", "done"]], [["PUT if v2", "done"]], "B writes both parcels with `If-Match: v2`. S3 stores v3."),
            ]);
        },
    };

    /* ==== 49. Aurora */
    VIZ["t49-write"] = {
        title: "One invoice is written, then a zone and the writer are lost",
        legend: legend("act:working now", "done:confirmed", "out:lost", "cmp:behind or waiting"),
        build: () => steps({
            nodes: {
                app: [0, 0.5, "Portal"], w: [1.1, 0, "Writer 1a"], r: [1.1, 1, "Reader 1b"],
                a: [2.4, 0, "Zone 1a", "2 copies"], b: [2.4, 1, "Zone 1b", "2 copies"], c: [2.4, 2, "Zone 1c", "2 copies"],
            },
            edges: ["app>w:INSERT", "w>a:log", "w>b:log", "w>c:log", "w>r~:cache update"],
            groups: [[2.4, 0, 2.4, 2, "one volume"]],
        }, [
            { cap: "Start", note: "One writer in zone 1a, one reader in 1b, and six copies of the data, two in each zone." },
            { act: "app app>w w", note: "The portal inserts an invoice on the writer." },
            { act: "w>a w>b w>c", note: "The writer sends a short log record, not a whole data page, to all six copies." },
            { done: "a b", cmp: "c", sub: { c: "not yet" }, note: "Four copies answer. That is the quorum, so the write is safe. The two slower copies follow." },
            { done: "w app app>w c", sub: { c: "2 copies" }, note: "The writer tells the portal that the commit succeeded." },
            { act: "w>r r", sub: { r: "cache fresh" }, note: "The reader updates the pages it holds in memory. This short delay is its replica lag." },
            { out: "c", sub: { c: "zone lost" }, hide: "w>c", note: "Zone 1c fails. Four copies remain, which is still enough to write." },
            { out: "w", sub: { w: "failed", r: "cache fresh" }, hide: "w>a w>b w>r app>w", note: "Now the writer instance fails. The data is in the volume, not inside the writer." },
            { act: "r", sub: { r: "new writer" }, note: "Aurora promotes the reader. It copies no database: it already reads the same volume." },
            { done: "r a b", sub: { r: "writer" }, cap: "Recovered", note: "The cluster endpoint now points at the new writer. The invoice is there." },
        ]),
    };

    VIZ["t49-q-endpoint"] = {
        title: "The writer fails: two ways to name the database",
        legend: legend("act:this step", "done:working", "out:failed"),
        options: [
            { value: "instance", label: "Instance endpoint" },
            { value: "cluster", label: "Cluster endpoint" },
        ],
        build(opt = "instance") {
            const spec = { nodes: { app: [0, 0.5, "Portal"], dns: [1, 0.5, "Endpoint"], one: [2.2, 0, "Instance 1"], two: [2.2, 1, "Instance 2"] },
                edges: ["app>dns:connect", "dns>one", "dns>two"] };
            const start = { sub: { one: "writer", two: "reader", dns: opt === "instance" ? "instance 1" : "cluster" }, hide: "dns>two", note: opt === "instance" ? "The portal is configured with the address of instance 1." : "The portal is configured with the cluster endpoint, which means: the current writer." };
            const fail = { out: "one", idle: "app>dns", sub: { one: "failed" }, note: "At 11:00 the host of instance 1 fails. The open connections are dead." };
            const promote = { act: "two", sub: { two: "writer" }, note: "Aurora promotes instance 2 to writer." };
            if (opt === "instance") {
                return steps(spec, [start,
                    { done: "app app>dns dns one", note: "All is well while instance 1 is the writer." },
                    fail, promote,
                    { act: "app app>dns", out: "dns", note: "The portal reconnects. The name still means instance 1." },
                    { out: "app", idle: "app>dns", sub: { app: "errors" }, note: "A healthy writer exists, but the portal never asks for it." },
                    { done: "two", cmp: "one", idle: "app>dns", sub: { one: "back: reader" }, note: "Instance 1 may return as a reader. Writes sent to it are then refused." },
                    { out: "app", idle: "app>dns", sub: { app: "restart needed" }, note: "A person has to change the address or restart things." },
                ]);
            }
            return steps(spec, [start,
                { done: "app app>dns dns one", note: "Writes go to the writer." },
                fail, promote,
                { act: "dns", hide: "dns>one", done: "dns>two", note: "The cluster endpoint now resolves to instance 2." },
                { cmp: "app", sub: { app: "waits, retries" }, note: "The portal retries with a growing wait. It must not cache the old DNS answer for long." },
                { done: "app app>dns two", sub: { app: "connected" }, note: "A new connection reaches the writer. No one had to act." },
            ]);
        },
    };

    VIZ["t49-q-pause"] = {
        title: "Why the development cluster stays awake",
        legend: legend("act:this step", "done:good", "out:blocking", "cmp:idle"),
        build: () => steps({
            nodes: { dev: [0, 0, "Developer"], proxy: [1.1, 0, "RDS Proxy"], db: [2.2, 0, "Serverless DB"], bill: [3.3, 0, "Compute bill"] },
            edges: ["dev>proxy:queries", "proxy>db:connections", "db>bill"],
        }, [
            { sub: { db: "min 0 ACU", bill: "ACU-hours" }, note: "Minimum 0 ACUs and a 10-minute pause time." },
            { act: "dev dev>proxy proxy>db", sub: { db: "2 ACU", proxy: "open" }, note: "In the day Tomas works and the database scales up." },
            { cmp: "dev", idle: "dev>proxy", sub: { dev: "gone home" }, note: "At night the developer disconnects." },
            { out: "proxy", act: "proxy>db", sub: { proxy: "keeps them open" }, note: "The proxy still holds connections to every instance. The idle timer never starts." },
            { out: "db bill", sub: { db: "0.5 ACU or more", bill: "still running" }, note: "The instance stays up all night and is billed." },
            { act: "proxy", hide: "proxy>db dev>proxy", sub: { proxy: "removed" }, note: "Remove the proxy from the development cluster." },
            { cmp: "db", sub: { db: "idle 10 min" }, note: "With no user connections, the 600 seconds count down." },
            { done: "db bill", sub: { db: "paused: 0 ACU", bill: "compute $0" }, note: "The instance pauses. Storage is still billed, compute is not." },
        ]),
    };

    VIZ["t49-q-restore"] = {
        title: "Bring back deleted invoices without losing new shipments",
        legend: legend("act:this step", "done:good", "out:damaged", "cmp:waiting"),
        build: () => rowSteps([
            { rows: { "Live cluster": [["invoices", "done"], ["shipments", "done"]], "Rescue cluster": [] }, note: "10:59 on 2 December. Invoices and shipments are complete." },
            { rows: { "Live cluster": [["invoices: rows gone", "out"], ["shipments", "done"]], "Rescue cluster": [] }, note: "11:00. A `DELETE` removes the rows. All six storage copies show the deletion." },
            { rows: { "Live cluster": [["invoices: rows gone", "out"], ["shipments + new", "act"]], "Rescue cluster": [] }, note: "The portal keeps writing new shipments. A rewind of the whole database would lose them." },
            { rows: { "Live cluster": [["invoices: rows gone", "out"], ["shipments + new", "done"]], "Rescue cluster": [["restoring to 10:59", "act"]] }, note: "Restore to 10:59. This always creates a new cluster beside the live one." },
            { rows: { "Live cluster": [["invoices: rows gone", "out"], ["shipments + new", "done"]], "Rescue cluster": [["instance added", "act"], ["invoices", "done"]] }, note: "Add an instance to the new cluster and check that the rows are there." },
            { rows: { "Live cluster": [["invoices: copying", "act"], ["shipments + new", "done"]], "Rescue cluster": [["instance", "done"], ["invoices", "act"]] }, note: "Export only the lost rows and insert them into the live database." },
            { rows: { "Live cluster": [["invoices", "done"], ["shipments + new", "done"]], "Rescue cluster": [["delete it", "cmp"]] }, note: "<b>Conclusion.</b> Old rows are back, new rows are kept. Delete the rescue cluster so it stops costing money." },
        ]),
    };

    /* ==== 52. DynamoDB Streams, TTL, Global Tables and Backups */
    VIZ["t52-stream"] = {
        title: "One delivery travels from the table through the stream",
        legend: legend("act:this step", "done:already happened", "out:failed"),
        build: () => sequence(["scan-ingest", "Parcels", "Stream", "Lambda", "SNS"], [
            { at: "Parcels", text: "stream on", note: "The table has a stream with view type `NEW_AND_OLD_IMAGES`." },
            { from: "scan-ingest", to: "Parcels", text: "Put SCAN#…", note: "A new scan item is written. The write succeeds without waiting for any reader." },
            { from: "Parcels", to: "Stream", text: "INSERT", note: "The stream gets one record for that change." },
            { from: "scan-ingest", to: "Parcels", text: "Update META", note: "The summary item changes from `OUT_FOR_DELIVERY` to `DELIVERED`." },
            { from: "Parcels", to: "Stream", text: "MODIFY", note: "A second record, with the old and the new image. Changes of one item stay in this order." },
            { from: "Lambda", to: "Stream", text: "poll", note: "Lambda looks for new records four times per second." },
            { from: "Stream", to: "Lambda", text: "batch of 2", note: "The function is called with a batch and Lambda waits for the answer." },
            { from: "Lambda", to: "SNS", text: "publish", fail: true, note: "The publish fails and the function returns an error." },
            { from: "Stream", to: "Lambda", text: "same batch", note: "Lambda sends the same batch again. Later records of this shard wait." },
            { from: "Lambda", to: "SNS", text: "publish", note: "This time it works, and the shard moves on. Records are kept for 24 hours only." },
        ]),
    };

    VIZ["t52-q-notify"] = {
        title: "The process fails at the worst moment",
        legend: legend("act:this step", "done:already happened", "out:failed or lost"),
        options: [
            { value: "writer", label: "Publish from the writer" },
            { value: "stream", label: "React to the stream" },
        ],
        build(opt = "writer") {
            if (opt === "writer") {
                return sequence(["Writer", "Parcels", "SNS"], [
                    { at: "Writer", text: "delivered!", note: "The driver reports that `KP-7F3K9Q` is delivered." },
                    { from: "Writer", to: "Parcels", text: "DELIVERED", note: "Step one: save the new status." },
                    { at: "Writer", text: "dies", fail: true, note: "The process dies before the publish." },
                    { from: "Writer", to: "Parcels", text: "retry", note: "A retry finds the parcel already `DELIVERED` and stops." },
                    { at: "SNS", text: "nothing", fail: true, note: "No message was ever published, and no error is left to show it." },
                    { at: "Parcels", text: "DELIVERED", note: "<b>Conclusion.</b> Two separate writes can half happen. The table and the message now disagree." },
                ]);
            }
            return sequence(["Writer", "Parcels", "Lambda", "SNS"], [
                { at: "Writer", text: "delivered!", note: "The same delivery. The writer now does one thing only." },
                { from: "Writer", to: "Parcels", text: "DELIVERED", note: "Save the status. The stream records the change with the write." },
                { from: "Parcels", to: "Lambda", text: "MODIFY", note: "Lambda reads the record. Old status is not `DELIVERED`, new status is." },
                { at: "Lambda", text: "crashes", fail: true, note: "The function dies before publishing. The record is still in the stream." },
                { from: "Parcels", to: "Lambda", text: "again", note: "Lambda retries the batch." },
                { from: "Lambda", to: "SNS", text: "publish", note: "The message goes out." },
                { at: "SNS", text: "sent", note: "<b>Conclusion.</b> The change waits in the stream until it is handled. A repeat is possible, a silent loss is much harder." },
            ]);
        },
    };

    VIZ["t52-q-ttl"] = {
        title: "Session s-1 ends at 16:00, TTL comes later",
        legend: legend("act:this step", "done:fine", "out:wrong or refused"),
        options: [
            { value: "trust", label: "Trust TTL" },
            { value: "check", label: "Check expireAt" },
        ],
        build(opt = "trust") {
            const check = opt === "check";
            const view = (clock, item, code, answer, note) => frame(stackHTML(
                rowHTML("Time", [{ t: clock, c: "is-act" }]),
                rowHTML("Table", [item]),
                rowHTML("Code", [code]),
                rowHTML("Result", [answer])), note);
            const rule = check ? "exists and expireAt > now" : "item exists";
            const live = { t: "s-1 until 16:00", c: "is-done" }, stale = { t: "s-1 expired", c: "is-out" }, none = { t: "nothing yet", c: "is-ghost" };
            const frames = [
                view("08:00", live, rule, none, "A merchant signs in. The item gets `expireAt` for 16:00."),
                view("12:00", live, rule, { t: "signed in", c: "is-done" }, "During the day a request finds a valid session."),
                view("16:00", stale, rule, none, "The session expires. Nothing happens in the table at this moment."),
                view("18:00", stale, rule, none, "A request arrives two hours later. The item is still there."),
            ];
            if (!check) {
                frames.push(
                    view("18:00", stale, { t: rule, c: "is-act" }, { t: "signed in", c: "is-out" }, "The code only asks whether the item exists, so the expired session works."),
                    view("days later", { t: "s-1 deleted", c: "is-ghost" }, rule, { t: "signed out", c: "is-done" }, "<b>Conclusion.</b> The session ends when TTL gets round to it, not at 16:00."));
            } else {
                frames.push(
                    view("18:00", stale, { t: rule, c: "is-act" }, { t: "signed out", c: "is-done" }, "The code compares `expireAt` with now and refuses."),
                    view("18:00", stale, { t: "renew only if valid", c: "is-act" }, { t: "renew refused", c: "is-done" }, "A renewal with the condition `expireAt > :now` also fails."),
                    view("days later", { t: "s-1 deleted", c: "is-ghost" }, rule, { t: "signed out", c: "is-done" }, "<b>Conclusion.</b> The check ends the session on time. TTL only cleans up afterwards."));
            }
            return frames;
        },
    };

    VIZ["t52-q-region"] = {
        title: "One parcel, two Regions, two changes",
        legend: legend("act:this step", "done:correct", "out:lost or wrong", "cmp:waiting"),
        options: [
            { value: "both", label: "Write in both Regions" },
            { value: "home", label: "One home Region" },
        ],
        build(opt = "both") {
            const view = (east, west, traffic, note) => frame(stackHTML(
                rowHTML("us-east-1", east), rowHTML("us-west-2", west), rowHTML("Replication", [traffic])), note);
            const out = { t: "OUT_FOR_DELIVERY", c: "" }, delivered = { t: "DELIVERED", c: "is-act" };
            const quiet = { t: "idle", c: "is-ghost" }, gate = { t: "note: gate code", c: "is-act" };
            if (opt === "both") {
                return [
                    view([out], [out], quiet, "Both replicas hold the same item."),
                    view([delivered], [out], quiet, "16:31:44: the driver's scan is written in `us-east-1`."),
                    view([delivered], [out, gate], { t: "not arrived yet", c: "is-cmp" }, "16:31:45: a note is written in `us-west-2`, on the old copy."),
                    view([delivered], [out, gate], { t: "two versions cross", c: "is-act" }, "Each Region sends its item to the other."),
                    view([{ t: "OUT_FOR_DELIVERY", c: "is-out" }, gate], [{ t: "OUT_FOR_DELIVERY", c: "is-out" }, gate], { t: "newer item wins", c: "is-done" }, "The later write wins as a whole item."),
                    view([{ t: "delivery lost", c: "is-out" }], [{ t: "delivery lost", c: "is-out" }], quiet, "<b>Conclusion.</b> Both replicas agree, and both are wrong. No error was raised."),
                ];
            }
            return [
                view([out], [out], quiet, "Both replicas hold the same item. All writes go to `us-east-1`."),
                view([delivered], [out], quiet, "16:31:44: the driver's scan is written in `us-east-1`."),
                view([delivered], [delivered], { t: "copied, about 1 s", c: "is-done" }, "The change is copied to `us-west-2`."),
                view([delivered, gate], [delivered], quiet, "16:31:45: the note is also sent to `us-east-1`, so it updates the current item."),
                view([delivered, gate], [delivered, gate], { t: "copied", c: "is-done" }, "The note is copied too."),
                view([{ t: "both kept", c: "is-done" }], [{ t: "both kept", c: "is-done" }], quiet, "<b>Conclusion.</b> One writing Region means no conflicts. The price is a longer trip for distant writers."),
            ];
        },
    };

    /* ==== 53. Caching with ElastiCache */
    VIZ["t53-cache-aside"] = {
        title: "Cache-aside: miss, fill, hit, scan, delete",
        legend: legend("act:active", "done:finished", "out:stale or removed"),
        build: () => steps({
            nodes: { page: [0, 0.5, "Tracking page"], fn: [1, 0.5, "get-parcel"], cache: [2.1, 0, "Cache", "empty"], db: [2.1, 1, "Parcels", "AT_DEPOT"], scan: [1, 1.7, "scan-ingest"] },
            edges: ["page>fn:lookup", "fn>cache:GET / SET", "fn>db:Query", "scan>db:write", "scan>cache:delete"],
            px: 190,
        }, [
            { cap: "Start", note: "The cache is empty. The table is the source of truth." },
            { act: "page page>fn fn", note: "A recipient looks up `KP-7F3K9Q`." },
            { act: "fn>cache cache", sub: { cache: "miss" }, note: "The function asks the cache first. Nothing there: a **miss**." },
            { act: "fn>db db", note: "It queries the table, which costs a read." },
            { act: "cache fn>cache", sub: { cache: "AT_DEPOT, TTL" }, note: "It stores the answer under `parcel:KP-7F3K9Q` with a TTL." },
            { act: "page>fn fn fn>cache", done: "cache", sub: { cache: "AT_DEPOT: hit" }, note: "The next lookup is a **hit**. The table is not touched." },
            { act: "scan scan>db db", sub: { db: "OUT_FOR_DEL.", cache: "AT_DEPOT (old)" }, out: "cache", note: "A scan changes the table. The copy is now wrong, and only the TTL would ever remove it." },
            { act: "scan>cache", out: "cache", sub: { cache: "deleted" }, note: "So the writer deletes the key right after writing the table." },
            { act: "page>fn fn fn>db db fn>cache cache", sub: { cache: "OUT_FOR_DEL." }, note: "<b>Conclusion.</b> The next lookup misses once, reads the new status and fills the cache again. Write the database, delete the key, keep a TTL." },
        ]),
    };

    VIZ["t53-q-stale"] = {
        title: "What the recipient sees after the 16:31 scan",
        legend: legend("act:this step", "done:correct", "out:stale or refused"),
        options: [
            { value: "ttl", label: "TTL only" },
            { value: "version", label: "Newer version wins" },
        ],
        build(opt = "ttl") {
            const view = (table, cache, last) => stackHTML(rowHTML("table", [table]), rowHTML("cache", [cache]),
                rowHTML(opt === "ttl" ? "page" : "slow reader", [last]));
            const none = { t: "-", c: "is-ghost" };
            if (opt === "ttl") {
                return [
                    frame(view("OUT_FOR_DEL.", { t: "empty", c: "is-ghost" }, none), "The parcel is on the van. The cache has nothing yet."),
                    frame(view("OUT_FOR_DEL.", { t: "OUT_FOR_DEL.", c: "is-act" }, none), "A lookup misses and stores the status for one hour."),
                    frame(view({ t: "DELIVERED", c: "is-act" }, "OUT_FOR_DEL.", none), "16:31: the delivery scan updates the table only."),
                    frame(view({ t: "DELIVERED", c: "is-done" }, { t: "OUT_FOR_DEL.", c: "is-out" }, { t: "OUT_FOR_DEL.", c: "is-out" }), "The page hits the cache and shows the old status."),
                    frame(view({ t: "DELIVERED", c: "is-done" }, { t: "expired", c: "is-ghost" }, none), "Only when the TTL ends does the copy disappear."),
                    frame(view({ t: "DELIVERED", c: "is-done" }, { t: "DELIVERED", c: "is-done" }, { t: "DELIVERED", c: "is-done" }), "<b>Conclusion.</b> The next miss reads the truth. Until then the page was wrong, for up to the full TTL."),
                ];
            }
            return [
                frame(view("OUT_FOR_DEL.", { t: "empty", c: "is-ghost" }, none), "The cache has nothing yet."),
                frame(view("OUT_FOR_DEL.", { t: "empty", c: "is-ghost" }, { t: "read 12:05", c: "is-act" }), "A slow reader reads `OUT_FOR_DELIVERY` (scan time 12:05) and is delayed before storing it."),
                frame(view({ t: "DELIVERED", c: "is-act" }, { t: "empty", c: "is-ghost" }, { t: "read 12:05", c: "is-cmp" }), "16:31: the scan updates the table."),
                frame(view("DELIVERED", { t: "DELIVERED 16:31", c: "is-act" }, { t: "read 12:05", c: "is-cmp" }), "The scan function writes the new status and its scan time into the cache."),
                frame(view("DELIVERED", { t: "DELIVERED 16:31", c: "is-done" }, { t: "12:05 refused", c: "is-out" }), "The slow reader now tries to store. 12:05 is older than 16:31, so it is refused."),
                frame(view({ t: "DELIVERED", c: "is-done" }, { t: "DELIVERED 16:31", c: "is-done" }, { t: "gave up", c: "is-ghost" }), "<b>Conclusion.</b> The page shows the new status, and no late reader can bring the old one back."),
            ];
        },
    };

    VIZ["t53-q-herd"] = {
        title: "The dashboard key expires with requests arriving",
        legend: legend("act:working", "done:served", "out:overload", "cmp:waiting"),
        options: [
            { value: "herd", label: "Everyone loads" },
            { value: "one", label: "One loader" },
        ],
        build(opt = "herd") {
            const view = (requests, cache, db) => stackHTML(rowHTML("requests", requests), rowHTML("cache", [cache]), rowHTML("database", [db]));
            const empty = { t: "expired", c: "is-out" };
            const filled = { t: "summary", c: "is-done" };
            const start = [
                frame(view(["..."], filled, "idle"), "The key is in the cache. About 50 requests a second are answered from memory."),
                frame(view(["..."], empty, "idle"), "The 5-minute TTL ends and the key disappears."),
            ];
            if (opt === "herd") {
                return start.concat([
                    frame(view([{ t: "req 1: miss", c: "is-act" }], empty, { t: "1 query", c: "is-act" }), "The first request misses and starts a 2-second query."),
                    frame(view([{ t: "50 misses", c: "is-act" }], empty, { t: "50 queries", c: "is-cmp" }), "After 1 second about 50 more requests have missed, because nothing is stored yet."),
                    frame(view([{ t: "100 misses", c: "is-out" }], empty, { t: "100 queries", c: "is-out" }), "After 2 seconds about 100 identical queries are running at once."),
                    frame(view([{ t: "slow", c: "is-out" }], filled, { t: "overloaded", c: "is-out" }), "<b>Conclusion.</b> The key is filled again only after the database did the same work about 100 times."),
                ]);
            }
            return start.concat([
                frame(view([{ t: "req 1: lock", c: "is-act" }], empty, { t: "1 query", c: "is-act" }), "The first request misses, takes the lock and starts the query."),
                frame(view([{ t: "req 1", c: "is-act" }, { t: "50 wait", c: "is-cmp" }], empty, { t: "1 query", c: "is-act" }), "Later requests see the lock and wait."),
                frame(view([{ t: "req 1", c: "is-done" }, { t: "100 wait", c: "is-cmp" }], filled, "done"), "The loader stores the summary and releases the lock."),
                frame(view([{ t: "all served", c: "is-done" }], filled, { t: "1 query", c: "is-done" }), "<b>Conclusion.</b> One query instead of about 100. The lock has its own expiry in case the loader dies."),
            ]);
        },
    };

    VIZ["t53-q-failover"] = {
        title: "The primary node fails in the Multi-AZ group",
        legend: legend("act:active", "done:healthy", "out:failed", "cmp:waiting"),
        build: () => steps({
            nodes: { app: [0, 0.5, "Portal", "3 servers"], end: [1, 0.5, "Primary", "endpoint"], one: [2.2, 0, "Node 001", "primary"], two: [2.2, 1, "Node 002", "replica"] },
            edges: ["app>end:writes", "end>one", "end>two", "one>two~:copies"],
            groups: [[2.2, 0, 2.2, 0, "AZ a"], [2.2, 1, 2.2, 1, "AZ b"]],
            px: 180, py: 130,
        }, [
            { done: "one two", hide: "end>two", cap: "Normal", note: "Writes go through the primary endpoint to node 001. Node 002 receives copies." },
            { out: "one", sub: { one: "failed" }, note: "Node 001 fails." },
            { act: "app app>end", out: "one", say: { "app>end": "errors" }, note: "Open connections break. Writes fail for a few seconds." },
            { act: "two", cmp: "app", idle: "app>end", sub: { two: "promoted" }, note: "ElastiCache promotes the replica with the least lag." },
            { act: "end>two two", done: "end", hide: "end>one one>two", sub: { two: "primary" }, note: "The primary endpoint name now points to node 002." },
            { act: "app app>end end>two", say: { "app>end": "retry" }, note: "The portal retries with growing delays and reconnects. No configuration changes." },
            { done: "app end two", cmp: "one", hide: "end>one", sub: { one: "new replica" }, note: "<b>Conclusion.</b> A replacement replica is built in AZ a. Recent writes not yet copied may be missing, because replication is asynchronous." },
        ]),
    };

    /* ==== 54. Choosing a Database */
    VIZ["t54-row-column"] = {
        title: "Add up one column of three invoices, stored two ways",
        legend: legend("act:being read", "done:used in the sum", "cmp:read but not needed"),
        build: () => {
            const rows = (marks) => [["I-1", "M-1042", "40"], ["I-2", "M-0077", "25"], ["I-3", "M-1042", "35"]].map((r, i) => r.map((v, j) => (marks[i] && marks[i][j] ? [v, marks[i][j]] : v)));
            const rowView = (marks, sum, note) => ({ rows: { "Block 1": rows(marks)[0], "Block 2": rows(marks)[1], "Block 3": rows(marks)[2], Sum: [sum] }, note });
            const col = (ids, merchants, amounts, sum, note) => ({ rows: { "id": ids, "merchant": merchants, "amount": amounts, Sum: [sum] }, note });
            const ids = ["I-1", "I-2", "I-3"];
            const merchants = ["M-1042", "M-0077", "M-1042"];
            return rowSteps([
                rowView({}, "?", "Row storage: each block holds one whole invoice (id, merchant, amount). The question: what is the total amount?"),
                rowView({ 0: { 0: "cmp", 1: "cmp", 2: "act" } }, "40", "Block 1 is read. The sum needs `40`, but the id and merchant come along."),
                rowView({ 0: { 0: "cmp", 1: "cmp", 2: "done" }, 1: { 0: "cmp", 1: "cmp", 2: "act" } }, "65", "Block 2 is read the same way."),
                rowView({ 0: { 0: "cmp", 1: "cmp", 2: "done" }, 1: { 0: "cmp", 1: "cmp", 2: "done" }, 2: { 0: "cmp", 1: "cmp", 2: "act" } }, "100", "Block 3 too. Nine values were read to use three."),
                col(ids, merchants, ["40", "25", "35"], "?", "Column storage: the same invoices, but all amounts sit together."),
                col(ids, merchants, [["40", "act"], ["25", "act"], ["35", "act"]], "100", "Only the `amount` block is read. The other columns stay on disk."),
                col(ids, merchants, [["40", "done"], ["25", "done"], ["35", "done"]], "100", "<b>Conclusion.</b> Three values read instead of nine. That is why a warehouse is fast at totals, and poor at fetching one whole row."),
            ]);
        },
    };

    VIZ["t54-dms-cutover"] = {
        title: "A migration with full load and change data capture",
        legend: legend("act:this message", "done:already sent"),
        build: () => sequence(["App", "Old database", "DMS task", "RDS"], [
            { from: "App", to: "Old database", text: "writes", note: "The application keeps using the old database during the whole copy." },
            { from: "Old database", to: "DMS task", text: "full load", note: "Phase 1: DMS reads the existing rows." },
            { from: "DMS task", to: "RDS", text: "load rows", note: "The rows are written into the target. This can take hours for large tables." },
            { from: "App", to: "Old database", text: "new change", note: "A row changes while the load is still running." },
            { at: "DMS task", text: "cache it", note: "Phase 2: DMS keeps the changes of a table that is loading, then applies them." },
            { from: "DMS task", to: "RDS", text: "apply cached", note: "The cached changes reach the target." },
            { from: "Old database", to: "DMS task", text: "CDC", note: "Phase 3: change data capture. Every later change is read from the source." },
            { from: "DMS task", to: "RDS", text: "apply changes", note: "The target follows the source, a little behind. There is no latency guarantee." },
            { at: "App", text: "stop writes", note: "Cut-over: stop the application and wait for the lag to drain." },
            { from: "App", to: "RDS", text: "repointed", note: "Start the application against the new database. The only outage was the short stop before this step." },
        ]),
    };

    VIZ["t54-q-place"] = {
        title: "Where each Kitepost dataset goes",
        legend: legend("act:being placed", "done:placed", "cmp:shares the same machine"),
        options: [
            { value: "one", label: "One database" },
            { value: "split", label: "One owner per question" },
        ],
        build(opt = "one") {
            const names = ["billing", "parcels, scans", "van positions", "photos, labels"];
            if (opt === "one") {
                const view = (list, work, note) => ({ rows: { "kitepost-billing": list, "Load on it": work }, note });
                const all = names.map((n) => [n, "done"]);
                return rowSteps([
                    view([], [], "Proposal: everything goes into the PostgreSQL database that already runs."),
                    view([["billing", "act"]], ["invoices"], "Billing belongs here: joins, totals and changes made together."),
                    view([["billing", "done"], ["parcels, scans", "act"]], ["invoices", ["scan writes", "act"]], "Scans arrive all day: 1,600,000 a day at peak."),
                    view([["billing", "done"], ["parcels, scans", "done"], ["van positions", "act"]], ["invoices", "scan writes", ["GPS updates", "act"]], "Van positions add a steady stream of updates."),
                    view(all, ["invoices", "scan writes", "GPS updates", ["big rows", "act"]], "Photos of 400 KB each make rows and backups large."),
                    view(all, [["report", "out"], ["scan writes", "cmp"], ["portal page", "cmp"]], "<b>Conclusion.</b> It works at first, then a report, a scan burst and a portal page compete for one machine."),
                ]);
            }
            const view = (pg, ddb, s3, todo, note) => ({ rows: { "To place": todo, "RDS PostgreSQL": pg, "DynamoDB": ddb, "S3": s3 }, note });
            return rowSteps([
                view([], [], [], names, "Sort each dataset by the question the program asks of it."),
                view([["billing", "act"]], [], [], names.slice(1), "Billing needs joins and transactions: relational."),
                view([["billing", "done"]], [["parcels, scans", "act"]], [], names.slice(2), "Parcels are read by `parcelId`: a known key, so key-value."),
                view([["billing", "done"]], [["parcels, scans", "done"], ["van positions", "act"]], [], names.slice(3), "The map wants the latest position of one van: one item per `vanId`, overwritten."),
                view([["billing", "done"]], [["parcels, scans", "done"], ["van positions", "done"]], [["photos, labels", "act"]], [], "Files are written once and fetched by name: object storage."),
                view([["billing", "done"]], [["parcels, scans", "done"], ["van positions", "done"]], [["photos, labels", "done"]], [], "<b>Conclusion.</b> Each dataset has one owner that fits its question, and a problem in one does not slow the others."),
            ]);
        },
    };

    VIZ["t54-q-search"] = {
        title: "Find the parcel sent to Maple Street",
        legend: legend("act:being read", "done:match", "out:read and thrown away"),
        options: [
            { value: "scan", label: "Scan with filter" },
            { value: "index", label: "Search copy" },
        ],
        build(opt = "scan") {
            const table = (a, b, c) => [a, b, c];
            const one = "12 Maple St";
            const two = "4 Oak Ave";
            const three = "90 Elm Rd";
            if (opt === "scan") {
                const view = (items, read, matched, note) => ({ rows: { Parcels: items, "Items read": [String(read)], Matches: [String(matched)] }, note });
                return rowSteps([
                    view(table(one, two, three), 0, 0, "The key is `parcelId`. An address is not a key, so the table cannot jump to it."),
                    view(table([one, "act"], two, three), 1, 0, "The scan reads the first item."),
                    view(table([one, "done"], two, three), 1, 1, "Its address contains `Maple`: keep it."),
                    view(table([one, "done"], [two, "act"], three), 2, 1, "It reads the next item."),
                    view(table([one, "done"], [two, "out"], [three, "act"]), 3, 1, "The filter throws `4 Oak Ave` away, but you paid for reading it."),
                    view(table([one, "done"], [two, "out"], [three, "out"]), 3, 1, "<b>Conclusion.</b> Three items read, one match. On 7.9 GB that is about 1 million read units for each search."),
                ]);
            }
            const view = (index, table2, note) => ({ rows: { "Search index": index, Parcels: table2 }, note });
            const words = ["maple: KP-7F3K9Q", "oak: KP-2M8XTD", "elm: KP-5HW2RC"];
            const ids = ["KP-7F3K9Q", "KP-2M8XTD", "KP-5HW2RC"];
            return rowSteps([
                view([], ids, "The table stays the source of truth. A copy is built for searching."),
                view([[words[0], "act"]], [[ids[0], "act"], ids[1], ids[2]], "When a parcel is saved, its address words go into the index."),
                view(words, ids, "The other parcels are indexed the same way, shortly after they are saved."),
                view([[words[0], "act"], words[1], words[2]], ids, "Support searches `maple`. The index goes straight to that word."),
                view([[words[0], "done"], words[1], words[2]], [[ids[0], "done"], ids[1], ids[2]], "It returns `KP-7F3K9Q`, and one key lookup fetches the parcel."),
                view([[words[0], "done"], words[1], words[2]], [[ids[0], "done"], [ids[1], "cmp"], [ids[2], "cmp"]], "<b>Conclusion.</b> Reading is cheap because the work was done when the data arrived. The price is a second system, slightly behind."),
            ]);
        },
    };

    VIZ["t54-q-report"] = {
        title: "The monthly report and the merchant portal",
        legend: legend("act:working", "done:fine", "out:slowed", "cmp:behind a little"),
        options: [
            { value: "replica", label: "Read replica" },
            { value: "warehouse", label: "Copy for analysis" },
        ],
        build(opt = "replica") {
            const replica = opt === "replica";
            const target = replica ? "Read replica" : "Redshift";
            return steps({
                nodes: { shop: [0, 0, "Shops"], db: [1, 0, "Primary", "billing"], priya: [0, 1, "Priya"], copy: [2, 1, target, replica ? "rows" : "columns"] },
                edges: ["shop>db:pages", "priya>db:report", "db>copy~:" + (replica ? "async" : "zero-ETL"), "priya>copy:report"],
                px: 190,
            }, [
                { hide: "copy db>copy priya>copy", act: "shop>db", note: "Shops use the portal. Its pages read the billing database." },
                { hide: "copy db>copy priya>copy", act: "priya>db", out: "db", cmp: "shop", note: "Priya runs her report on the same database. Portal pages slow down." },
                { done: "shop>db", hide: "priya>db", act: "copy db>copy", note: replica ? "Add a read replica. Changes are sent to it asynchronously." : "Send the data to Redshift. A zero-ETL integration does the copying." },
                { hide: "priya>db", act: "priya>copy copy", done: "db", note: "The report now runs on the copy. The primary serves only the portal." },
                { hide: "priya>db", cmp: "copy", done: "db shop", note: replica ? "The replica still reads whole rows, and it costs money all month." : "Redshift reads only the columns in the report." },
                { hide: "priya>db", done: "db shop priya copy", note: replica ? "<b>Conclusion.</b> The portal is safe. The report is as slow as a row database makes it, and may be slightly behind." : "<b>Conclusion.</b> The portal is safe and the report suits the store. You now run one more system." },
            ]);
        },
    };

    VIZ["t54-q-batches"] = {
        title: "Mark 1,200,000 shipments as invoiced in Aurora DSQL",
        legend: legend("act:running", "done:committed", "out:failed", "cmp:waiting"),
        options: [
            { value: "one", label: "One transaction" },
            { value: "batch", label: "Batches with retry" },
        ],
        build(opt = "one") {
            if (opt === "one") {
                const view = (tx, rows, note) => ({ rows: { Transaction: [tx], "Rows changed": rows, Limit: ["3,000 rows"] }, note });
                return rowSteps([
                    view(["not started", "cmp"], ["0"], "One `UPDATE` covers a whole month of shipments."),
                    view(["running", "act"], [["1,000", "act"]], "Rows are changed inside the transaction."),
                    view(["running", "act"], [["3,000", "act"]], "At 3,000 rows the transaction is at the DSQL limit."),
                    view(["running", "act"], [["3,001st row", "out"]], "The job needs 1.2 million rows, so the next row is one too many."),
                    view(["error", "out"], [["over the limit", "out"]], "DSQL refuses the transaction. It cannot fit."),
                    view(["rolled back", "out"], ["0"], "<b>Conclusion.</b> Nothing is saved. This job has to be split before the database can do it."),
                ]);
            }
            const view = (b1, b2, b3, rows, note) => ({ rows: { "Batch 1": [b1], "Batch 2": [b2], "Batch 400": [b3], "Rows done": [rows] }, note });
            const wait = ["waits", "cmp"];
            return rowSteps([
                view(wait, wait, wait, "0", "1.2 million rows in batches of 3,000 make 400 batches."),
                view(["running", "act"], wait, wait, "0", "Batch 1 changes its 3,000 rows."),
                view(["committed", "done"], wait, wait, "3,000", "It commits. This work is now saved."),
                view(["committed", "done"], ["running", "act"], wait, "3,000", "Batch 2 starts. Someone else updates one of its rows."),
                view(["committed", "done"], ["40001", "out"], wait, "3,000", "The commit fails with `40001`. Only batch 2 is lost."),
                view(["committed", "done"], ["run again", "act"], wait, "3,000", "The job runs batch 2 again from the start."),
                view(["committed", "done"], ["committed", "done"], wait, "6,000", "The second try commits. The job goes on batch by batch."),
                view(["committed", "done"], ["committed", "done"], ["committed", "done"], "1,200,000", "<b>Conclusion.</b> The month is done in 400 small transactions. Each one is safe to repeat."),
            ]);
        },
    };

    /* ==== 57. Step Functions: Workflows */
    VIZ["t57-saga-run"] = {
        title: "create-shipment for KP-7F3K9Q: the label step fails",
        legend: legend("act:running", "done:succeeded", "out:failed", "cmp:waiting to retry"),
        build: () => steps({
            nodes: {
                slot: [0, 0, "ReserveSlot"], charge: [1.2, 0, "Charge"], label: [2.4, 0, "MakeLabel"],
                release: [0, 1.3, "ReleaseSlot"], refund: [1.2, 1.3, "Refund"], failed: [0, 2.4, "Failed"],
            },
            edges: ["slot>charge", "charge>label", "label>refund:Catch", "refund>release", "release>failed~"],
        }, [
            { cap: "Start", note: "Three steps go forward along the top. Their undo steps wait below." },
            { act: "slot", sub: { slot: "slot held" }, note: "`ReserveSlot` runs and succeeds: a pickup slot at `DEP-PIT` is held." },
            { act: "charge slot>charge", sub: { charge: "$6.40" }, note: "`Charge` takes $6.40 from Oakline Ceramics and saves the charge id in a variable." },
            { act: "label charge>label", note: "`MakeLabel` calls `label-maker`." },
            { cmp: "label", sub: { label: "PrinterBusy" }, note: "The printer service is busy. `Retry` matches: wait 2 s, then 4 s, then 8 s." },
            { out: "label", sub: { label: "3 retries used" }, note: "All retries fail. Now the `Catch` of `MakeLabel` is used." },
            { act: "refund label>refund", sub: { refund: "-$6.40" }, note: "The catch goes to `Refund`: the newest successful step is undone first." },
            { act: "release refund>release", sub: { release: "slot free", slot: "released" }, note: "`ReleaseSlot` frees the pickup slot." },
            { out: "failed", done: "release", sub: { failed: "Fail state" }, note: "Nothing is left half done. The execution ends as `FAILED`, so the portal can tell the merchant." },
        ]),
    };

    VIZ["t57-q-saga"] = {
        title: "The same failure, with and without compensations",
        legend: legend("act:this step", "done:happened", "out:wrong or failed"),
        options: [{ value: "one", label: "One function" }, { value: "machine", label: "State machine" }],
        build(opt = "one") {
            const rows = (slot, charge, label, note) => ({ rows: { Slot: [slot], Money: [charge], Label: [label] }, note });
            if (opt === "one") {
                return rowSteps([
                    rows("free", "not charged", "none", "One handler runs three calls."),
                    rows(["held", "act"], "not charged", "none", "Call 1 reserves the slot."),
                    rows(["held", "done"], ["$6.40 taken", "act"], "none", "Call 2 charges Oakline."),
                    rows(["held", "done"], ["$6.40 taken", "done"], ["PrinterBusy", "out"], "Call 3 throws `PrinterBusy`."),
                    rows(["held", "done"], ["$6.40 taken", "done"], ["none", "out"], "The function ends with an error. Nothing runs the undo."),
                    rows(["held: nobody comes", "out"], ["$6.40 taken", "out"], ["none", "out"], "<b>Conclusion.</b> The slot is blocked and the money is gone, with no label. Someone must repair it by hand."),
                ]);
            }
            return rowSteps([
                rows("free", "not charged", "none", "The state machine starts."),
                rows(["held", "act"], "not charged", "none", "`ReserveSlot` succeeds."),
                rows(["held", "done"], ["$6.40 taken", "act"], "none", "`Charge` succeeds."),
                rows(["held", "done"], ["$6.40 taken", "done"], ["4 tries: busy", "out"], "`MakeLabel` tries once and retries three times."),
                rows(["held", "done"], ["refunded", "act"], ["none", "out"], "The catch runs `Refund`."),
                rows(["released", "act"], ["refunded", "done"], ["none", "out"], "`ReleaseSlot` runs next."),
                rows(["released", "done"], ["refunded", "done"], ["none", "out"], "<b>Conclusion.</b> The job failed cleanly: no money kept, no slot blocked, and the execution says why."),
            ]);
        },
    };

    VIZ["t57-q-double"] = {
        title: "The answer of a charge is lost and the state retries",
        legend: legend("act:this step", "done:happened", "out:wrong"),
        options: [{ value: "blind", label: "No key" }, { value: "key", label: "Idempotency key" }],
        build(opt = "blind") {
            const lanes = ["Charge state", "Payment service"];
            if (opt === "blind") {
                return sequence(lanes, [
                    { from: "Charge state", to: "Payment service", text: "charge $6.40", note: "Attempt 1 asks for the money." },
                    { at: "Payment service", text: "takes $6.40", note: "The service charges Oakline." },
                    { from: "Payment service", to: "Charge state", text: "answer lost", fail: true, note: "The answer comes too late: `States.Timeout`." },
                    { from: "Charge state", to: "Payment service", text: "charge $6.40", note: "`Retry` sends the same request again." },
                    { at: "Payment service", text: "takes $6.40", note: "It looks like a new order, so the money is taken again." },
                    { from: "Payment service", to: "Charge state", text: "ok", note: "<b>Conclusion.</b> The execution is green, but the statement shows two charges." },
                ]);
            }
            return sequence(lanes, [
                { from: "Charge state", to: "Payment service", text: "charge + key", note: "Attempt 1 sends the key `charge#KP-7F3K9Q` with the request." },
                { at: "Payment service", text: "takes, keeps key", note: "The charge and the key are stored in one step." },
                { from: "Payment service", to: "Charge state", text: "answer lost", fail: true, note: "The answer is lost again." },
                { from: "Charge state", to: "Payment service", text: "charge + key", note: "The retry sends the same key." },
                { at: "Payment service", text: "key known", note: "The service finds the key and does not charge again." },
                { from: "Payment service", to: "Charge state", text: "first result", note: "<b>Conclusion.</b> One charge, and the retry still gets an answer." },
            ]);
        },
    };

    VIZ["t57-q-callback"] = {
        title: "Waiting for the recipient of a failed delivery",
        legend: legend("act:this step", "done:happened"),
        options: [{ value: "poll", label: "Poll" }, { value: "callback", label: "Callback" }],
        build(opt = "poll") {
            if (opt === "poll") {
                const row = (rounds, count, state, note) => ({ rows: { Round: [[rounds, state]], Transitions: [[String(count), state]] }, note });
                return rowSteps([
                    row("none yet", 0, "cmp", "The delivery failed. The workflow will look for an answer every 5 minutes."),
                    row("1: wait, read, choose", 3, "act", "One round is a `Wait`, a `Task` and a `Choice`: 3 transitions."),
                    row("12: one hour", 36, "act", "After an hour there is no answer yet, and 36 transitions are billed."),
                    row("288: one day", 864, "act", "After a day the count is 864, and the history keeps growing."),
                    row("576: two days", 1728, "out", "After two days the workflow gives up: 1,728 transitions for one parcel."),
                    row("12,000 parcels", "20,736,000", "out", "<b>Conclusion.</b> Over a month that is 20,736,000 transitions, about $518, spent mostly on asking."),
                ]);
            }
            return sequence(["Workflow", "Recipient", "API"], [
                { from: "Workflow", to: "Recipient", text: "link + code", note: "`notify-recipient` stores the task token and sends a link with a short code." },
                { at: "Workflow", text: "paused", note: "The execution waits. No code runs, and no transitions are added." },
                { from: "Recipient", to: "API", text: "new day", note: "Next morning the recipient picks a new day." },
                { from: "API", to: "Workflow", text: "SendTaskSuccess", note: "The API looks up the token and returns it with the answer." },
                { at: "Workflow", text: "continues", note: "The state ends and `ReadChoice` runs." },
                { at: "Workflow", text: "1 per parcel", note: "<b>Conclusion.</b> The wait costs one transition per parcel: $0.30 a month instead of $518." },
            ]);
        },
    };

    VIZ["t57-q-map"] = {
        title: "40,000 labels: batches of 100, 100 children at a time",
        legend: legend("act:running", "done:finished", "cmp:waiting"),
        build: () => {
            const rows = (read, running, waiting, done, note) => ({ rows: { Manifest: [read], Running: [running], Waiting: [waiting], Finished: [done] }, note });
            return rowSteps([
                rows(["40,000 ids in S3", "cmp"], "0", "0", "0", "The ids stay in S3. The parent only holds the file name."),
                rows(["ItemReader", "act"], "0", ["400 batches", "cmp"], "0", "`ItemBatcher` cuts the list into 400 batches of 100."),
                rows("read", ["100 children", "act"], ["300 batches", "cmp"], "0", "`MaxConcurrency` 100 starts the first 100 child executions."),
                rows("read", ["100 children", "act"], ["200 batches", "cmp"], ["100", "done"], "A batch takes about 150 s. After one wave, 100 batches are done."),
                rows("read", ["100 children", "act"], ["100 batches", "cmp"], ["200", "done"], "Half way, after about 300 s."),
                rows("read", ["100 children", "act"], "0", ["300", "done"], "The last 100 batches are running."),
                rows("read", "0", "0", ["400", "done"], "`ResultWriter` puts the results of all children in S3."),
                rows(["40,000 labels", "done"], "0", "0", ["400", "done"], "<b>Conclusion.</b> About 10 minutes and about $0.03 in child transitions, with at most 100 copies of `label-maker` at once."),
            ]);
        },
    };
});
