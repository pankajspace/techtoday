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

    /* ==== 3. Accounts, the Root User and the Console */
    VIZ["t03-first-day"] = {
        title: "The first day of the kitepost-prod account",
        legend: legend("act:doing now", "done:done", "out:not allowed"),
        build: () => steps({
            nodes: {
                maya: [0, 1, "Maya"],
                root: [1, 0, "Root user", "email + password"],
                setup: [2, 0, "Account setup", "nothing yet"],
                admin: [1, 2, "Admin identity", "not created"],
                res: [2, 2, "Resources", "none"],
            },
            edges: ["maya>root:sign in", "root>setup:configure", "root>admin:create", "maya>admin:daily", "admin>res:build"],
            groups: [[1, 0, 2, 2, "Account 123456789012"]],
            px: 190,
            py: 96,
        }, [
            { ghost: "admin res", cap: "New account", note: "The account exists. Its only sign-in is the root user." },
            { act: "maya maya>root root", note: "Maya signs in as root with the company group email." },
            { act: "root", sub: { root: "MFA on" }, note: "First job: register MFA. A password alone is no longer enough." },
            { act: "root>setup setup", sub: { setup: "contacts set" }, note: "She sets the primary contact and alternate contacts for Billing, Operations and Security." },
            { act: "root>setup setup", sub: { setup: "budget alert" }, note: "A budget alert will email Priya. It warns, it does not stop spending." },
            { act: "root>setup setup", sub: { setup: "billing access" }, note: "As root she lets IAM users and roles open the Billing console." },
            { act: "root>admin admin", sub: { admin: "ready" }, note: "Now she creates an admin identity for daily work." },
            { act: "maya maya>admin admin", idle: "root maya>root root>setup root>admin", sub: { root: "locked away" }, note: "From here on she signs in as the admin identity. Root goes back into the safe." },
            { act: "admin>res res", sub: { res: "first build" }, cap: "Root stays unused", note: "Only now does the team create resources." },
        ]),
    };

    VIZ["t03-q-setup"] = {
        title: "The same laptop theft, two ways of working",
        legend: legend("act:this step", "done:safe", "out:lost or refused"),
        options: [
            { value: "rootkeys", label: "Root access keys" },
            { value: "secured", label: "Secured root" },
        ],
        build(opt = "rootkeys") {
            const view = (laptop, stranger, account, note) => ({ rows: { "Laptop": laptop, "Stranger": stranger, "Account": account }, note });
            if (opt === "rootkeys") {
                return rowSteps([
                    view([["root key in a file", "act"]], [], ["photos", "database", "servers"], "Root has an access key, saved in a file on a laptop."),
                    view([["root key in a file", "out"]], [["has the key", "act"]], ["photos", "database", "servers"], "The laptop is stolen. The key is long-lived, so it still works."),
                    view(["gone"], [["signs in", "act"]], [["photos", "cmp"], ["database", "cmp"], ["servers", "cmp"]], "AWS sees the root key. No IAM policy limits root, so everything is in reach."),
                    view(["gone"], [["has the key", "act"]], [["photos", "out"], "database", "servers"], "The stranger can read every delivery photo."),
                    view(["gone"], [["has the key", "act"]], [["photos", "out"], ["database", "out"], "servers"], "Nothing limits root, so the database is open too."),
                    view(["gone"], [["has the key", "act"]], [["photos", "out"], ["database", "out"], ["servers", "out"]], "<b>Conclusion.</b> One stolen file exposes the whole account, until someone notices and deletes the key."),
                ]);
            }
            return rowSteps([
                view([["short-lived role session", "act"]], [], ["photos", "database", "servers"], "No root key exists. Work uses a role whose credentials expire."),
                view([["short-lived role session", "cmp"]], [["has the laptop", "act"]], ["photos", "database", "servers"], "The laptop is stolen. What is on it works only for a limited time."),
                view(["gone"], [["looks for a root key", "cmp"]], ["photos", "database", "servers"], "There is no root access key to find."),
                view(["gone"], [["only the role's rights", "cmp"]], ["photos", "database", "servers"], "Until the session ends, the stranger can do only what that role allows."),
                view(["gone"], [["cannot sign in as root", "out"]], [["photos", "done"], ["database", "done"], ["servers", "done"]], "Root needs its password and MFA device. Neither is on the laptop."),
                view(["gone"], [["session expired", "out"]], [["photos", "done"], ["database", "done"], ["servers", "done"]], "<b>Conclusion.</b> The damage is limited in reach and in time. Root stayed out of it."),
            ]);
        },
    };

    VIZ["t03-q-rootonly"] = {
        title: "Sorting Priya's five jobs",
        legend: legend("act:being checked", "done:admin role", "out:needs root"),
        build: () => {
            const jobs = ["billing contact", "account name", "close account", "locked bucket", "monthly bill"];
            const view = (current, admin, root, note) => ({ rows: { "To sort": jobs.slice(current).map((job, i) => (i === 0 && current < 5 ? [job, "act"] : job)), "Admin role": admin, "Root": root }, note });
            return rowSteps([
                view(0, [], [], "Five jobs. Each one is compared with the root-only list."),
                view(1, [["billing contact", "done"]], [], "Alternate contacts are not on the list: an admin role can add one."),
                view(2, [["billing contact", "done"], ["account name", "done"]], [], "The account name is not on the list either."),
                view(3, [["billing contact", "done"], ["account name", "done"]], [["close account", "out"]], "Closing a standalone account needs root."),
                view(4, [["billing contact", "done"], ["account name", "done"]], [["close account", "out"], ["locked bucket", "out"]], "A policy that denies everyone locks admins out too, so root must remove it."),
                view(5, [["billing contact", "done"], ["account name", "done"], ["monthly bill", "done"]], [["close account", "out"], ["locked bucket", "out"]], "<b>Conclusion.</b> Only two of five need root. The bill needs Billing access turned on once."),
            ]);
        },
    };

    VIZ["t03-q-arn"] = {
        title: "Does the policy ARN match the photo?",
        legend: legend("act:being compared", "done:match", "out:no match"),
        options: [
            { value: "bucket", label: "Bucket ARN" },
            { value: "object", label: "Object ARN" },
        ],
        build(opt = "bucket") {
            const request = "…photos-…/KP-7F3K9Q.jpg";
            const policy = opt === "bucket" ? "…photos-…" : "…photos-…/*";
            const view = (requestState, policyState, result, note) => ({ rows: { Request: [[request, requestState]], Policy: [[policy, policyState]], Answer: result }, note });
            const start = [
                view("act", "", [], "Tomas asks for one object. Its ARN ends in the object key. Long parts of the name are cut here."),
                view("", "act", [], "His policy has one Allow statement with this resource."),
                view("cmp", "cmp", [], "IAM compares the request's ARN with the policy's ARN."),
            ];
            return rowSteps(opt === "bucket" ? start.concat([
                view("cmp", "out", [], "The policy ARN ends at the bucket name."),
                view("out", "cmp", [["no match", "out"]], "The request goes further, with a key after the bucket name. The two do not match."),
                view("out", "", [["AccessDenied", "out"]], "<b>Conclusion.</b> No statement allows the request, so the answer is no. A bucket is not its objects."),
            ]) : start.concat([
                view("cmp", "act", [], "The policy ARN ends in `/*`."),
                view("done", "done", [["match", "done"]], "`/*` covers any key in the bucket, slashes included."),
                view("done", "done", [["download", "done"]], "<b>Conclusion.</b> The object ARN matches, so the photo is returned."),
            ]));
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
                    { note: "Two portal servers. Each has its own root volume." },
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
                { note: "Two portal servers and one labels bucket." },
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
            { value: "grow", label: "Stay on gp2" },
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
                    frame(view(0, "3,000", "0", "5.4 M", "is-act", "is-done"), "500 GiB of `gp2`: baseline 1,500 IOPS, burst 3,000 while credits last. The bucket starts full."),
                    frame(view(20, "3,000", "3.6 M", "3.6 M", "is-done", "is-act"), "The job runs at 3,000. It spends 1,500 credits a second above the baseline."),
                    frame(view(40, "3,000", "7.2 M", "1.8 M", "is-done", "is-act"), "Two thirds of the credits are gone."),
                    frame(view(60, "3,000", "10.8 M", "0", "is-done", "is-out"), "After one hour the bucket is empty."),
                    frame(view(90, "1,500", "13.5 M", "0", "is-out", "is-out"), "The volume drops to its baseline. The job now runs at half speed."),
                    frame(view(120, "1,500", "16.2 M", "0", "is-out", "is-out"), "<b>Conclusion.</b> The job takes 120 minutes. A 1,000 GiB volume would take 90, but costs $100 a month."),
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
            { act: "nat>app app", sub: { app: "answer arrives" }, note: "The `local` route carries it from the public subnet to the app subnet. Nobody outside could have started this conversation." },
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
                { ...view("Delete marker id", [v1, ["v2 retake", "act"]], "204"), note: "Delete the marker by its version ID. `v2` is on top again." },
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
        legend: legend("act:added in this step", "done:counted", "cmp:Glacier Instant"),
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
                    { rows: row("0 s", ["1 message", "act"], "idle", "idle", []), note: "One message waits. The timeout is now 120 seconds, well above the slowest run of 45." },
                    { rows: row("0 s", ["hidden to 120 s", "cmp"], ["receive #1", "act"], "idle", []), note: "Worker A receives it. The message is hidden until second 120." },
                    { rows: row("30 s", ["hidden to 120 s", "cmp"], ["still working", "act"], ["gets nothing", "cmp"], []), note: "At 30 seconds the old setting would have released it. Now worker B gets nothing." },
                    { rows: row("45 s", ["hidden to 120 s", "cmp"], ["sends text", "act"], "idle", [["1 text", "done"]]), note: "Worker A finishes and the recipient gets the message." },
                    { rows: row("45 s", ["empty", "done"], ["delete", "done"], "idle", [["1 text", "done"]]), note: "A deletes the message. It cannot come back through this path." },
                    { rows: row("later", ["empty", "done"], ["done", "done"], "idle", [["1 text", "done"]]), note: "<b>Conclusion.</b> The early retry is gone. A rare duplicate from SQS itself is still possible, and a crash now waits 120 s." },
                ]);
            }
            return rowSteps([
                { rows: row("0 s", ["1 message", "act"], "idle", "idle", []), note: "The timeout stays at 30 seconds. The worker now keeps a list of parcels already told." },
                { rows: row("0 s", ["hidden to 30 s", "cmp"], ["writes marker", "act"], "idle", []), note: "A receives the message and writes the marker `NOTIFIED#DELIVERED` with a condition. It succeeds." },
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
        }, [
            { sub: { alarm: "OK", metric: "4 s" }, cap: "A normal morning", note: "The function keeps up. The oldest message is a few seconds old and the alarm is `OK`." },
            { act: "fn", out: "fn", sub: { fn: "failing" }, note: "A bad release makes `scan-ingest` fail. Messages stay in the queue." },
            { act: "queue queue>metric metric", sub: { fn: "queue grows", metric: "70 s" }, note: "SQS publishes the age every minute. Minute 1 above 60 s." },
            { act: "metric>alarm alarm", sub: { alarm: "OK: 1 of 5" }, note: "One bad datapoint is not enough for 3 of 5. No message yet." },
            { act: "queue>metric metric", sub: { metric: "130 s", alarm: "OK: 2 of 5" }, note: "Minute 2: the age keeps growing. Still below the count of three." },
            { act: "metric>alarm alarm", out: "alarm", sub: { metric: "190 s", alarm: "ALARM: 3 of 5" }, note: "Minute 3: three of the last five break the line. The state changes to `ALARM`." },
            { act: "alarm>topic topic", note: "The change runs the action once: the alarm publishes to the SNS topic." },
            { act: "topic>maya maya", done: "topic", note: "SNS sends the email. Maya confirmed the subscription earlier, or nothing would arrive." },
            { act: "metric", sub: { metric: "250 s" }, note: "Minute 4: still bad, still `ALARM`. No second email, because the state did not change." },
            { done: "fn queue metric alarm maya", sub: { fn: "fixed, drained", metric: "5 s", alarm: "OK" }, cap: "Recovered", note: "Tomas rolls back. The backlog drains, the age falls, and three of five are good again. The alarm returns to `OK`." },
        ]),
    };

    const t17Columns = (values, states, width, line) => {
        const top = Math.max(...values, line || 0);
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
            const frames = [frame(stackHTML(t17Columns(stored, none, 56),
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
                frames.push(frame(stackHTML(t17Columns(stored, states, 56),
                    rowHTML("Month", [String(index + 1)]), rowHTML("Ingest", [`$${ingest.toFixed(2)}`]), rowHTML("Storage, at most", [`$${storage}`])),
                forever ? `Month ${index + 1}: 48 GB more arrives and nothing leaves. ${gb} GB stored.`
                    : `Month ${index + 1}: 4.8 GB arrives and older events expire. The store stays at about 4.8 GB.`));
            });
            frames.push(frame(stackHTML(t17Columns(stored, stored.map(() => (forever ? "is-out" : "is-done")), 56),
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
});
