/* ==========================================================================
   TechToday - Web Performance Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before web-performance-study.js mounts them.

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
            .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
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
            const minY = Math.min(...Object.values(N).map((n) => n.y));
            Object.values(N).forEach((n) => { n.x += 14 - minX; n.y += 30 - minY; });
            H += 30 - minY;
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
                    s += `<rect x="${left}" y="${y}" width="${w.toFixed(1)}" height="24" rx="5" class="n-${b.st && b.st !== "ghost" ? b.st : "idle"}" stroke-width="2"${b.st === "ghost" ? ' opacity="0.45"' : ""}/>`;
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
                else if (s && s !== "ghost") marks[`${y},${x}`] = `is-${s}`;
                return sp(text);
            }));
            return dataGridHTML(data, marks);
        }, legend);

    /* Time lanes on one shared scale. "Net: html=0-200* css=200-350+ | CPU: js=350-500! | ^LCP=520 :: note" */
    const time = (name, title, steps, legend, unit = " ms") =>
        register(name, title, steps, (list) => {
            const parse = (s) => {
                const lanes = [];
                const marks = [];
                split(s)[0].split("|").map((t) => t.trim()).filter(Boolean).forEach((part) => {
                    if (part[0] === "^") {
                        part.split(/\s+/).forEach((t) => {
                            const i = t.indexOf("=");
                            marks.push({ label: sp(t.slice(t[0] === "^" ? 1 : 0, i)), at: Number(t.slice(i + 1)) });
                        });
                        return;
                    }
                    const i = part.indexOf(":");
                    const segs = part.slice(i + 1).trim().split(/\s+/).filter(Boolean).map((t) => {
                        const [body, st] = mark(t);
                        const m = body.match(/^(.*)=([\d.]+)-([\d.]+)$/);
                        if (!m) throw new Error(`${name}: bad segment ${t}`);
                        return { label: sp(m[1]), from: Number(m[2]), to: Number(m[3]), st };
                    });
                    lanes.push({ label: sp(part.slice(0, i)), segs });
                });
                return { lanes, marks };
            };
            const all = list.map(parse);
            const max = Math.max(...all.flatMap((f) => [...f.lanes.flatMap((l) => l.segs.map((s) => s.to)), ...f.marks.map((m) => m.at)]), 1);
            const rowsMax = Math.max(...all.map((f) => f.lanes.length));
            const left = Math.max(...all.flatMap((f) => f.lanes.map((l) => l.label.length))) * 7.4 + 24;
            const W = left + 670;
            const x = (t) => left + (t / max) * 560;
            const step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000].find((s) => max / s <= 8) || max;
            return (_, i) => {
                const { lanes, marks } = all[i];
                const bottom = 34 + rowsMax * 36;
                let s = "";
                for (let t = 0; t <= max; t += step) {
                    s += `<line x1="${x(t).toFixed(1)}" y1="28" x2="${x(t).toFixed(1)}" y2="${bottom}" class="e-idle" stroke-width="1" stroke-dasharray="2 6"/>`;
                    s += capHTML(x(t), bottom + 14, `${t}${t === 0 ? unit : ""}`);
                }
                lanes.forEach((lane, r) => {
                    const y = 34 + r * 36;
                    s += capHTML(left - 10, y + 13, lane.label, "end");
                    lane.segs.forEach((g, k) => {
                        const w = Math.max(3, x(g.to) - x(g.from));
                        const ghost = g.st === "ghost";
                        s += `<rect x="${x(g.from).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="26" rx="5" class="n-${ghost ? "idle" : g.st || "idle"}" stroke-width="2"${ghost ? ' opacity="0.35"' : ""}/>`;
                        if (!g.label) return;
                        const next = lane.segs[k + 1];
                        const fits = g.label.length * 7.2 + 8 <= w;
                        if (fits) s += `<text x="${(x(g.from) + w / 2).toFixed(1)}" y="${y + 13}" class="n-label${g.st && !ghost ? " n-label-dark" : ""}">${esc(g.label)}</text>`;
                        else if (!next || x(next.from) - x(g.to) > g.label.length * 7.2 + 10) s += capHTML(x(g.to) + 6, y + 13, g.label, "start");
                    });
                });
                marks.forEach((m) => {
                    s += `<line x1="${x(m.at).toFixed(1)}" y1="24" x2="${x(m.at).toFixed(1)}" y2="${bottom}" class="e-act"/>`;
                    s += capHTML(Math.min(x(m.at), W - 60), 13, m.label);
                });
                return svgHTML(W, bottom + 26, s);
            };
        }, legend);

    time("wp-two-pages", "Two pages, both finished after 3 seconds", [
        "Page_A: white=0-3000! | Page_B: white=0-600! | ^tap=0 :: Two visitors tap on the same link at the same moment. Both screens turn white.",
        "Page_A: white=0-3000! | Page_B: white=0-600! header=600-1200* | ^now=600 :: After `0.6 s` page B shows its header. The visitor knows: it works.",
        "Page_A: white=0-3000! | Page_B: white=0-600! header=600-1200+ | ^1_s_limit=1000 :: The `1 s` limit passes. The visitor of B reads the header and stays in the flow. The visitor of A sees white and starts to doubt the tap.",
        "Page_A: white=0-3000! | Page_B: white=0-600! header=600-1200+ photo+price=1200-2200* | ^now=1200 :: After `1.2 s` page B shows photo and price. That is what the visitor came for.",
        "Page_A: white=0-3000! | Page_B: white=0-600! header=600-1200+ photo+price=1200-2200+ reviews=2200-3000* | ^now=2200 :: The reviews fill in below, while the visitor of B is already reading. Page A has shown nothing for `2.2 s`.",
        "Page_A: white=0-3000! all=3000-3200* | Page_B: white=0-600! header=600-1200+ photo+price=1200-2200+ reviews=2200-3000+ ads=3000-3200* | ^now=3000 :: At `3 s` both are finished. Page A shows everything at once, page B adds the ads last. Many visitors of A have already left.",
        "Page_A: white=0-3000! all=3000-3200* | Page_B: white=0-600! header=600-1200+ photo+price=1200-2200* reviews=2200-3000+ ads=3000-3200+ | ^B_useful=1200 A_useful=3000 :: Compare the moment that matters. Photo and price were there after `1.2 s` on B and after `3 s` on A: `1.8 s` earlier.",
        "Page_A: white=0-3000! all=3000-3200+ | Page_B: white=0-600! header=600-1200? photo+price=1200-2200* reviews=2200-3000? ads=3000-3200? :: Page B did not load faster files. It sent the same parts in a better order: the important one early, the ads last.",
        "Page_A: white=0-3000! all=3000-3200+ | Page_B: white=0-600! header=600-1200+ photo+price=1200-2200+ reviews=2200-3000+ ads=3000-3200+ :: !!The end time is equal, the feeling is not. Show the important part first.",
    ], "appears now|visible|waiting|less important");

    bars("q-speed-index", "Missing part of the screen, added up (ms)", [
        "end_of_A=3000? end_of_B=3000? :: Approach 1 compares only the end: `3000 ms` and `3000 ms`. This number sees no difference.",
        "A=0 B=0 :: Approach 2 looks at the way there. Every half second we add the part of the screen that is still missing.",
        "A=500* B=500* :: 0 to 0.5 s: both screens are empty. Each collects the full `500 ms` of missing screen.",
        "A=1000* B=800* :: 0.5 to 1 s: B shows 40%, so only 60% of 500 ms is added: `300`. A adds the full 500 again.",
        "A=1500* B=950* :: 1 to 1.5 s: B shows 70% and adds `150`. A is still white and adds 500.",
        "A=2000* B=1025* :: 1.5 to 2 s: B shows 85% and adds only `75`.",
        "A=2500* B=1075* :: 2 to 2.5 s: B shows 90% and adds `50`. Its bar hardly grows any more.",
        "A=3000* B=1100* :: 2.5 to 3 s: B shows 95% and adds `25`. A adds its sixth full 500.",
        "A=3000! B=1100+ :: !!At 3 s both are complete and nothing is added any more. Speed Index `3000` against `1100`: a low value means that much of the screen was there early.",
    ], "adding up|early|late|end time only", " ms");

    bars("q-average-hides", "Ten visits: where is the average?", [
        "v1=0.6 v2=0.7 v3=0.7 v4=0.8 v5=0.8 v6=0.9 v7=0.9 v8=1 v9=5.6 v10=6 :: Ten visits, already sorted from fast to slow.",
        "v1=0.6 v2=0.7 v3=0.7 v4=0.8 v5=0.8 v6=0.9 v7=0.9 v8=1 v9=5.6 v10=6 average=1.8? :: Add them up: `18 s` for ten visits. The average is `1.8 s`, as the manager said.",
        "v1=0.6 v2=0.7 v3=0.7 v4=0.8 v5=0.8 v6=0.9 v7=0.9 v8=1* v9=5.6* v10=6 average=1.8? :: Who is near 1.8 s? The two neighbours are `1 s` and `5.6 s`. Nobody had 1.8 s.",
        "v1=0.6 v2=0.7 v3=0.7 v4=0.8 v5=0.8* v6=0.9 v7=0.9 v8=1 v9=5.6 v10=6 :: Now percentiles. p50 is position 5 of 10: `0.8 s`. Half of the people are at least this fast.",
        "v1=0.6 v2=0.7 v3=0.7 v4=0.8 v5=0.8 v6=0.9 v7=0.9 v8=1* v9=5.6 v10=6 :: p75 is position 8 (7.5, rounded up): `1 s`. Still looks great.",
        "v1=0.6 v2=0.7 v3=0.7 v4=0.8 v5=0.8 v6=0.9 v7=0.9 v8=1 v9=5.6* v10=6 :: p90 is position 9: `5.6 s`. One step further, and the number jumps.",
        "v1=0.6+ v2=0.7+ v3=0.7+ v4=0.8+ v5=0.8+ v6=0.9+ v7=0.9+ v8=1+ v9=5.6! v10=6! :: The jump shows two groups: eight visits up to 1 s, and two visits that wait almost 6 s.",
        "fast_group=0.8+ slow_group=5.8! average=1.8? :: The eight fast visits are around `0.8 s`, the two slow ones around `5.8 s`. The average lies in the empty space between them.",
        "p50=0.8+ p75=1+ p90=5.6! average=1.8? :: !!The average describes neither group. Report percentiles, and find out what the two slow visits have in common.",
    ], "picked|fast|slow|the average", " s");

    time("wp-journey", "First visit, RTT 100 ms", [
        "Network: DNS=0-100* :: The browser asks: which address belongs to this name?",
        "Network: DNS=0-100+ TCP=100-200* :: One round trip to open the connection.",
        "Network: DNS=0-100+ TCP=100-200+ TLS=200-300* :: One more round trip to agree on encryption.",
        "Network: DNS=0-100+ TCP=100-200+ TLS=200-300+ ask=300-350* | Server: work=350-500* :: Now the request can go out. The server builds the page.",
        "Network: DNS=0-100+ TCP=100-200+ TLS=200-300+ ask=300-350+ HTML=550-600* | Server: work=350-500+ | ^TTFB=550 :: The first byte arrives after 550 ms. Nothing is visible yet.",
        "Network: DNS=0-100+ TCP=100-200+ TLS=200-300+ ask=300-350+ HTML=550-600+ CSS,_photo=600-800* | Server: work=350-500+ | Browser: parse=560-620* | ^TTFB=550 :: While reading the HTML the browser finds CSS and a photo and asks for them.",
        "Network: DNS=0-100+ TCP=100-200+ TLS=200-300+ ask=300-350+ HTML=550-600+ CSS,_photo=600-800+ | Server: work=350-500+ | Browser: parse=560-620+ layout+paint=800-880* | ^TTFB=550 first_paint=880 :: With the styles it can calculate positions and draw.",
        "Network: DNS=0-100+ TCP=100-200+ TLS=200-300+ ask=300-350+ HTML=550-600+ CSS,_photo=600-800+ | Server: work=350-500+ | Browser: parse=560-620+ layout+paint=800-880+ | ^TTFB=550 first_paint=880 :: !!More than half of the time passed before the first byte. Find the longest step first.",
    ], "running|done");

    time("q-sydney", "Time to first byte from Frankfurt", {
        far: ["Sydney, server in Frankfurt", [
            "Sydney: DNS=0-30* :: DNS is answered by a server near the visitor: `30 ms`.",
            "Sydney: DNS=0-30+ TCP=30-310* :: Open the connection: one round trip to Frankfurt and back, `280 ms`.",
            "Sydney: DNS=0-30+ TCP=30-310+ TLS=310-590* | ^now=590 :: Another round trip for the encryption. `590 ms` are gone, and the browser has not asked for anything yet.",
            "Sydney: DNS=0-30+ TCP=30-310+ TLS=310-590+ request=590-870* :: The third round trip carries the request there and the first byte back.",
            "Sydney: DNS=0-30+ TCP=30-310+ TLS=310-590+ request=590-870+ server=870-990* | ^TTFB=990 :: In between the server works for `120 ms`. TTFB = 30 + 3 x 280 + 120 = `990 ms`.",
            "Sydney: DNS=0-30+ TCP=30-310! TLS=310-590! request=590-870! server=870-990+ | ^TTFB=990 :: Mark what depends on distance: three round trips, `840` of 990 ms.",
            "Sydney: DNS=0-30+ TCP=30-310! TLS=310-590! request=590-870! server=870-930* | ^TTFB=930 :: Idea 1: make the server twice as fast. 60 ms instead of 120: TTFB `930 ms`. Hardly visible.",
            "Sydney: DNS=0-30+ TCP=30-310! TLS=310-590! request=590-870! server=870-990+ | Munich: DNS=0-30* TCP=30-45* TLS=45-60* req=60-75* server=75-195* :: Compare with a visitor in Munich: the same server, but a round trip takes `15 ms`.",
            "Sydney: DNS=0-30+ TCP=30-310! TLS=310-590! request=590-870! server=870-990+ | Munich: DNS=0-30+ TCP=30-45+ TLS=45-60+ req=60-75+ server=75-195+ | ^Munich_195=195 Sydney_990=990 :: !!The server is the same for both. 840 of 990 ms are distance, and a faster server cannot fix that.",
        ]],
        near: ["Sydney, copy nearby", [
            "Sydney: DNS=0-30* | before:_TTFB=0-990~ :: The same visitor, but a copy of the page is in Sydney. DNS takes `30 ms`, as before.",
            "Sydney: DNS=0-30+ TCP=30-45* | before:_TTFB=0-990~ :: The round trip now ends in Sydney: `15 ms` instead of 280.",
            "Sydney: DNS=0-30+ TCP=30-45+ TLS=45-60* | before:_TTFB=0-990~ | ^now=60 :: The encryption costs 15 ms too. The line is open after `60 ms`. Before it took 590.",
            "Sydney: DNS=0-30+ TCP=30-45+ TLS=45-60+ req=60-75* | before:_TTFB=0-990~ :: The third round trip carries the request: 15 ms.",
            "Sydney: DNS=0-30+ TCP=30-45+ TLS=45-60+ req=60-75+ server=75-195* | before:_TTFB=0-990~ :: The work is the same `120 ms` as before. Nothing about the server got faster.",
            "Sydney: DNS=0-30+ TCP=30-45+ TLS=45-60+ req=60-75+ server=75-195+ | before:_TTFB=0-990~ | ^TTFB=195 :: TTFB = 30 + 3 x 15 + 120 = `195 ms`. The same number as for a visitor in Munich.",
            "Sydney: DNS=0-30+ TCP=30-45+ TLS=45-60+ req=60-75+ server=75-195! | before:_TTFB=0-990~ | ^TTFB=195 :: Look again: now the server is the longest part, 120 of 195 ms. Only now is it worth tuning.",
            "Sydney: DNS=0-30+ TCP=30-45+ TLS=45-60+ req=60-75+ server=75-195+ | before:_TTFB=0-990! | ^TTFB=195 before=990 :: !!195 instead of 990 ms, with the same server speed. Topic 12 shows how a CDN does this.",
        ]],
    }, "running|short|caused by distance");

    time("wp-waterfall-shapes", "Four shapes in a waterfall", {
        stairs: ["Stairs", [
            "index.html: =0-200* :: The browser asks for `index.html` and reads it. So far it knows about no other file.",
            "index.html: =0-200+ | app.css: =200-350* :: The HTML names `app.css`. Only now, at `200 ms`, can it be requested.",
            "index.html: =0-200+ | app.css: =200-350+ | theme.css: =350-470* :: `app.css` contains an `@import`. The browser learns about `theme.css` at `350 ms`.",
            "index.html: =0-200+ | app.css: =200-350+ | theme.css: =350-470+ | font: =470-650* :: `theme.css` names the font. A third step, starting at `470 ms`.",
            "index.html: =0-200+ | app.css: =200-350+ | theme.css: =350-470+ | font: =470-650+ | ^text_ready=650 :: The font arrives at `650 ms`. Now the text can look as designed.",
            "index.html: =0-200+ | app.css: =200-350+ | theme.css: =350-470? | font: =470-650! | ^text_ready=650 :: Walk backwards. The page waited for the font. Who told the browser about it? `theme.css`.",
            "index.html: =0-200+ | app.css: =200-350? | theme.css: =350-470! | font: =470-650! | ^text_ready=650 :: And who told it about `theme.css`? `app.css`. Each bar starts where the one before ends.",
            "index.html: =0-200! | app.css: =200-350! | theme.css: =350-470! | font: =470-650! | total: =0-650? | ^text_ready=650 :: The chain adds up: 200 + 150 + 120 + 180 = `650 ms`. No two files loaded in parallel.",
            "index.html: =0-200! | app.css: =200-350! | theme.css: =350-470! | font: =470-650! | ^text_ready=650 :: !!Stairs mean that each file is a surprise hidden in the previous one. Name them all in the HTML.",
        ]],
        flat: ["Flat", [
            "index.html: =0-200* :: This time the HTML itself names all three files.",
            "index.html: =0-200+ | app.css: =200-210* | theme.css: =200-210* | font: =200-210* :: At `200 ms` the browser asks for all three at the same moment.",
            "index.html: =0-200+ | app.css: =200-320* | theme.css: =200-320+ | font: =200-320* | ^now=320 :: `theme.css` is the first to arrive, at `320 ms`. The other two are still loading.",
            "index.html: =0-200+ | app.css: =200-350+ | theme.css: =200-320+ | font: =200-350* | ^now=350 :: `app.css` is complete at `350 ms`. Only the font is left.",
            "index.html: =0-200+ | app.css: =200-350+ | theme.css: =200-320+ | font: =200-380+ | ^done=380 :: The font arrives at `380 ms`. Everything is there.",
            "index.html: =0-200+ | app.css: =200-350? | theme.css: =200-320? | font: =200-380! | ^done=380 :: In a parallel group only the slowest bar counts. Making `theme.css` smaller would change nothing.",
            "index.html: =0-200+ | app.css: =200-350+ | theme.css: =200-320+ | font: =200-380+ | as_stairs: =200-650~ | ^done=380 stairs=650 :: Compare: as a staircase the same three files were ready at `650 ms`.",
            "index.html: =0-200+ | app.css: =200-350+ | theme.css: =200-320+ | font: =200-380+ | ^done=380 :: !!380 instead of 650 ms with the same files. Shorter chains beat smaller files.",
        ]],
        wait: ["Long wait or long download", [
            "page: wait=0-100* :: The browser asks for the page and waits for the first byte.",
            "page: wait=0-600* | ^first_byte=600 :: The first byte arrives only after `600 ms`. The server was thinking.",
            "page: wait=0-600! load=600-640+ | ^first_byte=600 :: The download takes just `40 ms`. This bar is almost all waiting: fix the server or cache the answer.",
            "page: wait=0-600+ load=600-640+ | photo: wait=640-680* :: Now the photo is requested. Its wait is short: `40 ms`.",
            "page: wait=0-600+ load=600-640+ | photo: wait=640-680+ load=680-1300* :: The download is long: `620 ms`. The opposite shape.",
            "page: wait=0-600+ load=600-640+ | photo: wait=640-680+ load=680-1300! :: Here the file is too big. Compress or resize the photo.",
            "page: wait=0-600? load=600-640+ | photo: wait=640-680+ load=680-1300? :: The cures do not swap. A faster server saves little on the photo, and a smaller page saves little on the 600 ms wait.",
            "page: wait=0-600! load=600-640+ | photo: wait=640-680+ load=680-1300! :: !!Waiting points to the server and to distance. Downloading points to the file size.",
        ]],
        gap: ["Gap", [
            "index.html: =0-200* :: A page that is built by JavaScript. The HTML is almost empty.",
            "index.html: =0-200+ | app.js: =200-400* :: The browser loads `app.js`.",
            "index.html: =0-200+ | app.js: =200-400+ | network: nothing=400-800~ :: Then the network is quiet for `400 ms`. No file is loading. Why?",
            "index.html: =0-200+ | app.js: =200-400+ | network: nothing=400-800~ | main_thread: script_runs=400-800* :: Look at the other lane: the main thread is busy running `app.js`.",
            "index.html: =0-200+ | app.js: =200-400+ | network: nothing=400-800~ | main_thread: script_runs=400-800! | data: =800-1000* :: Only when the script is done does it ask for the data, at `800 ms`.",
            "index.html: =0-200+ | app.js: =200-400+ | network: nothing=400-800~ | main_thread: script_runs=400-800! | data: =800-1000+ | ^content=1000 :: The data arrives at `1000 ms`, and only then can the content be drawn.",
            "index.html: =0-200+ | app.js: =200-400+ | main_thread: script_runs=400-800! | data: =200-400+ | ^content=800 before=1000 :: If the HTML preloads the data, it arrives by `400 ms`. The page still waits for the script: content at `800 ms`.",
            "index.html: =0-200+ | app.js: =200-400+ | main_thread: script_runs=400-800! | data: =200-400+ | ^content=800 :: !!A gap in the network is work on the CPU. Look at the main thread too.",
        ]],
    }, "loading|done|the problem");

    time("q-flatten-chain", "From HTML to the product photo", {
        before: ["Built by JavaScript", [
            "html: =0-300* :: The HTML contains only an empty box and a script.",
            "html: =0-300+ | app.js: load=300-900* :: The browser loads the script, from `300` to `900 ms`.",
            "html: =0-300+ | app.js: load=300-900+ run=900-1100* :: The script runs and finds out which product this is.",
            "html: =0-300+ | app.js: load=300-900+ run=900-1100+ | api: =1100-1500* :: It asks the API at `/api/item`.",
            "html: =0-300+ | app.js: load=300-900+ run=900-1100+ | api: =1100-1500+ | photo: =1500-2100* :: The answer contains the URL of the photo. Only now can the photo load.",
            "html: =0-300+ | app.js: load=300-900+ run=900-1100+ | api: =1100-1500+ | photo: =1500-2100+ | ^photo_visible=2100 :: The photo appears at `2100 ms`.",
            "html: =0-300+ | app.js: load=300-900! run=900-1100! | api: =1100-1500! | photo: =1500-2100+ | ^photo_visible=2100 :: Walk backwards: photo, API, script, HTML. Three steps stand between the HTML and the photo.",
            "html: =0-300+ | app.js: load=300-900+ run=900-1100+ | api: =1100-1500+ | photo: =1500-2100+ | smaller_files: =0-300~ =300-750~ =750-950~ =950-1350~ =1350-1800~ | ^smaller=1800 photo_visible=2100 :: Idea 1: compress script and photo. Shorter bars, `1800 ms`, but still the same staircase.",
            "html: =0-300+ | app.js: load=300-900! run=900-1100! | api: =1100-1500! | photo: =1500-2100+ | ^photo_visible=2100 :: !!`1200 ms` pass between the HTML and the start of the photo. Remove those steps, do not only shrink them.",
        ]],
        after: ["img in the HTML", [
            "html: =0-300* :: The server already knows the product and writes the `<img>` into the HTML.",
            "html: =0-300+ | ^both_found=300 :: While reading the HTML the browser finds the photo and the script.",
            "html: =0-300+ | photo: =300-600* | app.js: load=300-600* :: Both are requested at `300 ms` and load next to each other.",
            "html: =0-300+ | photo: =300-900+ | app.js: load=300-900+ | ^photo_visible=900 :: The photo is on the screen at `900 ms`.",
            "html: =0-300+ | photo: =300-900+ | app.js: load=300-900+ run=900-1100* | ^photo_visible=900 :: The script still runs, but the visitor is already looking at the product.",
            "html: =0-300* | photo: =300-900* | app.js: load=300-900~ run=900-1100~ | ^photo_visible=900 :: The chain to the photo has only two links now: HTML, then photo.",
            "html: =0-300+ | photo: =300-900+ | app.js: load=300-900+ run=900-1100+ | before: photo=1500-2100~ | ^photo_visible=900 before=2100 :: Compare with the first version: there the photo only started at `1500 ms`.",
            "html: =0-300+ | photo: =300-900+ | app.js: load=300-900+ run=900-1100+ | before: photo=1500-2100! | ^photo_visible=900 before=2100 :: !!900 instead of 2100 ms, and no file became smaller. The server has to render the product.",
        ]],
    }, "loading|done|avoidable wait");

    time("q-rank-waterfall", "Which bar first?", [
        "index.html: wait=0-900 load=900-940 | style.css: =940-1030 | hero.jpg: wait=940-1000 load=1000-2400 | chat.js: =2400-3180 :: Four files. Which one would you fix first?",
        "index.html: wait=0-900 load=900-940 | style.css: =940-1030 | hero.jpg: wait=940-1000 load=1000-2400 | chat.js: =2400-3180 | ^LCP=2400 :: Mark the moment that matters: the hero image is visible.",
        "index.html: wait=0-900 load=900-940 | style.css: =940-1030 | hero.jpg: wait=940-1000 load=1000-2400 | chat.js: =2400-3180~ | ^LCP=2400 :: `chat.js` starts afterwards, so ignore it.",
        "index.html: wait=0-900 load=900-940 | style.css: =940-1030~ | hero.jpg: wait=940-1000* load=1000-2400! | chat.js: =2400-3180~ | ^LCP=2400 :: Largest part of the chain: 1400 ms download for 2.8 MB.",
        "index.html: wait=0-900! load=900-940 | style.css: =940-1030~ | hero.jpg: wait=940-1000* load=1000-1150+ | chat.js: =2400-3180~ | ^LCP=1150 :: Resized and as AVIF: 150 ms. Now the server is the longest part.",
        "index.html: wait=0-200+ load=200-240 | style.css: =240-330~ | hero.jpg: wait=240-300* load=300-450+ | chat.js: =450-1230~ | ^LCP=450 :: !!Fix the longest part, look again, repeat. The order comes from the picture, not from a checklist.",
    ], "look here|fixed|longest part");

    time("wp-vitals-page", "One visit and its three numbers", [
        "Screen: white=0-800! :: The visitor opens the page.",
        "Screen: white=0-800! headline=800-1900* | ^FCP=800 :: The first text appears: FCP. This is a helper metric.",
        "Screen: white=0-800! headline=800-1900+ photo=1900-6000* | ^FCP=800 LCP=1900 :: The largest element is painted: LCP 1.9 s. Good.",
        "Screen: white=0-800! headline=800-1900+ photo=1900-6000+ | Layout: banner_pushes_text=2600-2900! | ^FCP=800 LCP=1900 :: A banner arrives late and moves the text down. CLS grows to 0.18. Not good.",
        "Screen: white=0-800! headline=800-1900+ photo=1900-6000+ | Layout: shift=2600-2900! | Input: tap=4000-4120* | ^LCP=1900 :: The visitor taps, and 120 ms later the screen changes.",
        "Screen: white=0-800! headline=800-1900+ photo=1900-6000+ | Layout: shift=2600-2900! | Input: tap=4000-4120+ tap=5000-5450! | ^LCP=1900 :: A second tap takes 450 ms. INP reports the slow one.",
        "Loading: LCP_1.9_s=0-1900+ | Reacting: INP_450_ms=5000-5450! | Stability: CLS_0.18=2600-2900! :: !!Fast loading, but it jumps and reacts late. One number could never tell you that.",
    ], "now|good|not good");

    bars("q-lcp-element", "Visible area of each element (square pixels)", [
        "headline=28800* :: The headline: 360 x 80, completely visible.",
        "headline=28800 product_photo=160000* :: The photo: 400 x 400, completely visible.",
        "headline=28800 product_photo=160000 video=0! :: The video covers the whole screen, but its opacity is 0. It does not count.",
        "headline=28800 product_photo=160000 video=0! price=4800* :: The price is small.",
        "headline=28800 product_photo=160000 video=0! price=4800 second_photo=40000* :: The second photo is bigger, but only its top 100 px are on the screen.",
        "headline=28800 product_photo=160000+ video=0! price=4800 second_photo=40000 :: !!The product photo is the LCP element. Make this one fast, not the others.",
    ], "measuring|winner|ignored");

    rows("q-p75", "Eight visits, sorted. Number six decides", [
        "LCP: 1.4 1.6 1.9 2.0 2.2 2.4 3.9 5.0 :: Sort the visits from fast to slow.",
        "LCP: 1.4 1.6 1.9 2.0 2.2 2.4* 3.9 5.0 :: 75% of eight is six. Visit number six had 2.4 s.",
        "LCP: 1.4 1.6 1.9 2.0 2.2 2.4+ 3.9 5.0 | INP: 40 60 80 90 120 150* 240 700 :: 2.4 is below 2.5: good. INP next: 150 ms.",
        "LCP: 1.4 1.6 1.9 2.0 2.2 2.4+ 3.9 5.0 | INP: 40 60 80 90 120 150+ 240 700 | CLS: 0 0 .01 .02 .05 .12* .18 .30 :: INP is good. CLS at position six is 0.12.",
        "LCP: 1.4 1.6 1.9 2.0 2.2 2.4+ 3.9 5.0 | INP: 40 60 80 90 120 150+ 240 700 | CLS: 0 0 .01 .02 .05 .12! .18 .30 :: 0.12 is above 0.1. Not good.",
        "result: LCP_ok+ INP_ok+ CLS_not_ok! page_fails! :: !!All three must be good. Here a reserved space for one banner is probably enough.",
    ], "position 75%|good|not good");

    flow("wp-lab-field", "Field and lab take turns", "f:Field@0,0.6 l:Lab@1.5,0.6 c:Fix@3,0.6 r:Release@3,1.9", "f>l l>c c>r r>f c>l", [
        "f* f=p75_LCP_3.6_s l c r :: Start in the field: real visitors of the product page wait 3.6 s.",
        "f* f=phones_in_India l c r :: Split the data. One group is much slower.",
        "f+ f>l* l* l=slow_CPU,_slow_4G c r :: Copy the conditions of this group in the lab, until you see the same problem.",
        "l* l=photo_found_late f+ c r :: The recording shows the reason.",
        "l+ l>c* c* c=img_in_HTML f+ r :: Change one thing.",
        "c+ c>l* l* l=LCP_1.7_s f+ r :: Measure again under the same conditions. Better.",
        "c+ l+ c>r* r* f :: Release it.",
        "r+ r>f* f* f=p75_LCP_2.2_s l+ c+ :: Weeks later the field confirms it.",
        "f+ l+ c+ r+ f=what_and_for_whom l=why :: !!The field finds the problem, the lab explains it, and the field has the last word.",
    ], { px: 185, legend: "now|done" });

    bars("q-lighthouse-score", "Points out of 100", [
        "FCP=9.5* :: FCP: 0.95 of 10 points.",
        "FCP=9.5+ Speed_Index=9* :: Speed Index: 0.90 of 10 points.",
        "FCP=9.5+ Speed_Index=9+ LCP=15* :: LCP: 0.60 of 25 points. Ten points are lost.",
        "FCP=9.5+ Speed_Index=9+ LCP=15? TBT=12* :: TBT: 0.40 of 30 points. Eighteen points are lost.",
        "FCP=9.5+ Speed_Index=9+ LCP=15? TBT=12! CLS=25* :: CLS: all 25 points.",
        "FCP=9.5+ Speed_Index=9+ LCP=15? TBT=12! CLS=25+ total=70.5 :: !!70.5 points. TBT costs the most, so long JavaScript tasks come first.",
    ], "adding|good|most points lost|some points lost");

    bars("q-lab-vs-field", "LCP at p75, split step by step", [
        "lab=1.8+ field=3.6! :: Two numbers for one page. Both are correct.",
        "phone=3.75* desktop=2.2* :: Split by device: phones are slower.",
        "India=4.05* Germany=1.9* :: Split by country: India is much slower.",
        "phone/IN=5.2! phone/DE=2.3 desktop/IN=2.9 desktop/DE=1.5 :: Split by both: phones in India stand out.",
        "lab:_fast_CPU,_near=1.8+ lab:_4x_slower,_far=5* :: The lab with the same conditions now shows the same problem.",
        "phone/IN=5.2! phone/DE=2.3 desktop/IN=2.9 desktop/DE=1.5 :: !!Do not ask who is right. Ask which visitors your lab forgot.",
    ], "split|good|the slow group", " s");

    time("wp-script-loading", "Four ways to load one script", {
        plain: ["<script>", [
            "HTML: parse=0-200* :: The parser reads the HTML from the top. The whole page needs `600 ms` of reading.",
            "HTML: parse=0-200+ blocked=200-300! | Script: load=200-300* :: It finds `<script src>`, stops, and asks for the file.",
            "HTML: parse=0-200+ blocked=200-500! | Script: load=200-500+ | ^arrived=500 :: The file arrives at `500 ms`. The parser has done nothing meanwhile.",
            "HTML: parse=0-200+ blocked=200-600! | Script: load=200-500+ run=500-600* :: The script runs at once. The parser must still wait, because the script could change the page.",
            "HTML: parse=0-200+ blocked=200-600! parse=600-800* | Script: load=200-500+ run=500-600+ :: Only after the script has run does the parser go on.",
            "HTML: parse=0-200+ blocked=200-600! parse=600-1000+ | Script: load=200-500+ run=500-600+ | ^DOM_ready=1000 :: The page is read at `1000 ms`.",
            "HTML: parse=0-200+ blocked=200-600! parse=600-1000+ | Script: load=200-500+ run=500-600+ | no_script: parse=0-600~ | ^without=600 DOM_ready=1000 :: Without the script the parser would be done at `600 ms`.",
            "HTML: parse=0-200+ blocked=200-600! parse=600-1000+ | Script: load=200-500+ run=500-600+ | ^DOM_ready=1000 :: !!Everything below a plain script waits, here `400 ms`: the download plus the run.",
        ]],
        async: ["async", [
            "HTML: parse=0-200* :: The same page. The parser starts at the top.",
            "HTML: parse=0-300* | Script: load=200-300* :: It finds `<script async>`. The file is requested, and the parser does not stop.",
            "HTML: parse=0-500* | Script: load=200-500* :: Download and parsing run next to each other. Nobody waits.",
            "HTML: parse=0-500+ blocked=500-600! | Script: load=200-500+ run=500-600* :: As soon as the file is there it runs, in the middle of the HTML. The parser pauses.",
            "HTML: parse=0-500+ blocked=500-600! parse=600-700* | Script: load=200-500+ run=500-600+ :: Then the parser reads the rest.",
            "HTML: parse=0-500+ blocked=500-600! parse=600-700+ | Script: load=200-500+ run=500-600+ | ^DOM_ready=700 :: The page is read at `700 ms`: only the `100 ms` of running were added.",
            "HTML: parse=0-500+ blocked=500-600! parse=600-700+ | Script: load=200-500+ run=500-600+ | if_cached: parse=0-250+ run=250-350? parse=350-700+ | ^DOM_ready=700 :: From the cache the file arrives sooner and runs at another point of the page. The network decides when.",
            "HTML: parse=0-500+ blocked=500-600! parse=600-700+ | Script: load=200-500+ run=500-600+ | ^DOM_ready=700 :: !!`async` is good for independent scripts. You do not know when it runs, or in which order.",
        ]],
        defer: ["defer", [
            "HTML: parse=0-200* :: The same page. The parser starts at the top.",
            "HTML: parse=0-300* | Script: load=200-300* :: It finds `<script defer>`. The file is requested, and the parser does not stop.",
            "HTML: parse=0-500* | Script: load=200-500* :: Download and parsing run next to each other.",
            "HTML: parse=0-550* | Script: load=200-500+ waits=500-550? :: The file is there at `500 ms`, but it does not run yet. It waits for the end of the HTML.",
            "HTML: parse=0-600+ | Script: load=200-500+ waits=500-600? | ^parsed=600 :: The parser reaches the end at `600 ms`, without a single pause.",
            "HTML: parse=0-600+ | Script: load=200-500+ waits=500-600? run=600-700* | ^parsed=600 :: Now the script runs, and every element of the page exists.",
            "HTML: parse=0-600+ | Script: load=200-500+ waits=500-600? run=600-700+ | ^DOM_ready=700 :: `DOMContentLoaded` fires after the deferred scripts, here at `700 ms`.",
            "HTML: parse=0-600+ | Script: load=200-500+ waits=500-600? run=600-700+ | second_defer: load=200-300+ waits=300-700? run=700-800+ | ^DOM_ready=800 :: A second deferred script arrives earlier, at `300 ms`, and still runs second. The order in the HTML counts.",
            "HTML: parse=0-600+ | Script: load=200-500+ waits=500-600? run=600-700+ | ^DOM_ready=700 :: !!No blocking while reading, and the order is kept. The best default for your own code.",
        ]],
    }, "now|done|blocked|waiting");

    time("q-defer", "Two scripts in the head", {
        before: ["script in the head", [
            "html: =0-200* :: The HTML arrives at `200 ms`. The head names one stylesheet and two scripts.",
            "html: =0-200+ | app.css: =200-300* | vendor.js: load=200-300* | app.js: load=200-300* :: The preload scanner finds all three, so they load at the same time.",
            "html: =0-200+ | app.css: =200-350+ | vendor.js: load=200-350* | app.js: load=200-350* | ^now=350 :: The CSS is there at `350 ms`. But the parser stands at the first script, and without a body there is nothing to paint.",
            "html: =0-200+ | app.css: =200-350+ | vendor.js: load=200-400* | app.js: load=200-400+ waits=400-410? :: `app.js` arrives at `400 ms`. It may not run: `vendor.js` comes first in the HTML.",
            "html: =0-200+ | app.css: =200-350+ | vendor.js: load=200-600+ run=600-700* | app.js: load=200-400+ waits=400-700? :: `vendor.js` arrives at `600 ms` and runs for `100 ms`.",
            "html: =0-200+ | app.css: =200-350+ | vendor.js: load=200-600+ run=600-700+ | app.js: load=200-400+ waits=400-700? run=700-750* :: Then `app.js` runs for `50 ms`.",
            "html: =0-200+ | app.css: =200-350+ | vendor.js: load=200-600+ run=600-700+ | app.js: load=200-400+ waits=400-700? run=700-750+ | ^paint=750 :: Now the parser reaches the body. The first paint comes at `750 ms`.",
            "html: =0-200+ | app.css: =200-350+ | vendor.js: load=200-600! run=600-700! | app.js: load=200-400+ waits=400-700? run=700-750! | ^CSS_ready=350 paint=750 :: The screen could have been painted at `350 ms`. The scripts in the head added `400 ms`.",
            "html: =0-200+ | app.css: =200-350+ | vendor.js: load=200-600! run=600-700! | app.js: load=200-400+ waits=400-700? run=700-750! | ^paint=750 :: !!The body comes after both scripts, so the visitor sees nothing until both have loaded and run.",
        ]],
        after: ["with defer", [
            "html: =0-200* :: The same page, now with `defer` on both scripts.",
            "html: =0-200+ | app.css: =200-300* | vendor.js: load=200-300* | app.js: load=200-300* :: The same three downloads start. The parser passes the scripts and reads the body.",
            "html: =0-200+ | app.css: =200-350+ | vendor.js: load=200-350* | app.js: load=200-350* | ^paint=350 :: The CSS is there and nothing else blocks. First paint at `350 ms`.",
            "html: =0-200+ | app.css: =200-350+ | vendor.js: load=200-400* | app.js: load=200-400+ waits=400-410? | ^paint=350 :: `app.js` arrives first and waits, because `vendor.js` is named before it.",
            "html: =0-200+ | app.css: =200-350+ | vendor.js: load=200-600+ run=600-700* | app.js: load=200-400+ waits=400-700? | ^paint=350 :: `vendor.js` arrives at `600 ms` and runs.",
            "html: =0-200+ | app.css: =200-350+ | vendor.js: load=200-600+ run=600-700+ | app.js: load=200-400+ waits=400-700? run=700-750* | ^paint=350 :: Then `app.js` runs. Same order as before, done at `750 ms`.",
            "html: =0-200+ | app.css: =200-350+ | vendor.js: load=200-600+ run=600-700+ | app.js: load=200-400+ waits=400-700? run=700-750+ | visible,_not_ready: =350-750? | ^paint=350 ready=750 :: The trade-off: from `350` to `750 ms` the page is visible but the scripts cannot react yet. Keep them small.",
            "html: =0-200+ | app.css: =200-350+ | vendor.js: load=200-600+ run=600-700+ | app.js: load=200-400+ waits=400-700? run=700-750+ | ^paint=350 before=750 :: !!Paint at 350 instead of 750 ms, and no file changed.",
        ]],
    }, "now|done|delays the paint|waiting");

    time("q-async-race", "Which async script arrives first?", {
        cached: ["library in the cache", [
            "library.js: =0-5* | app.js: load=0-5* :: Both `async` scripts are requested. The library is in the cache from an earlier visit.",
            "library.js: =0-5+ | app.js: load=0-20* :: The library is there after `5 ms`. The app is still on its way.",
            "library.js: =0-5+ run=5-25* | app.js: load=0-25* :: `async` means: run as soon as you arrive. The library runs first.",
            "library.js: =0-5+ run=5-25+ | app.js: load=0-45* | ^library_ready=25 :: At `25 ms` the library is defined. The app has not arrived yet.",
            "library.js: =0-5+ run=5-25+ | app.js: load=0-60+ | ^library_ready=25 :: The app arrives at `60 ms`.",
            "library.js: =0-5+ run=5-25+ | app.js: load=0-60+ run=60-80* | ^library_ready=25 :: It runs and finds the library. No error.",
            "library.js: =0-5+ run=5-25+ | app.js: load=0-60+ run=60-80+ | if_not_cached: load=0-400~ | ^library_ready=25 :: The HTML never said this order. It came only from the cache. Without it the library may take `400 ms`.",
            "library.js: =0-5+ run=5-25+ | app.js: load=0-60+ run=60-80+ :: !!It works by luck. On your computer it always works, because your cache is full.",
        ]],
        fresh: ["first visit", [
            "library.js: load=0-10* | app.js: load=0-10* :: First visit: both files come from the network.",
            "library.js: load=0-90* | app.js: load=0-90+ :: The small file wins the race and arrives after `90 ms`.",
            "library.js: load=0-110* | app.js: load=0-90+ run=90-110* :: `async` runs it at once, although the library is still loading.",
            "library.js: load=0-110* | app.js: load=0-90+ error=90-110! :: The app calls the library. It does not exist: `library is not defined`.",
            "library.js: load=0-400+ | app.js: load=0-90+ error=90-110! :: The library arrives at `400 ms`.",
            "library.js: load=0-400+ run=400-440+ | app.js: load=0-90+ error=90-110! :: It runs, but too late. The app does not run a second time.",
            "library.js: load=0-400+ run=400-440+ | app.js: load=0-90+ error=90-110! | with_defer: load=0-400~ lib=400-440+ app=440-460+ :: With `defer` the small file waits. The library runs first, then the app.",
            "library.js: load=0-400+ run=400-440+ | app.js: load=0-90+ error=90-110! :: !!A race. With `defer` the order in the HTML decides, not the network.",
        ]],
    }, "now|done|error");

    bars("wp-compress-steps", "One script on its way to the browser (KB)", [
        "source=900* :: The code as you wrote it: comments, spaces, long names.",
        "source=900 minified=420* :: Minified: everything that only people need is gone.",
        "source=900 minified=420 gzip=130* :: gzip replaces repetitions with short references.",
        "source=900 minified=420 gzip=130 Brotli=112* :: Brotli knows common pieces of web code and does a little better.",
        "on_the_wire=112+ after_unpacking=420! :: In the browser the file is unpacked. The processor has to read all 420 KB.",
        "source=900 minified=420 gzip=130 Brotli=112+ :: !!Compression shortens the way, not the work. For less work you need less code.",
    ], "this step|result|work for the browser", " KB");

    rows("q-compress-jpeg", "What compression looks for", {
        text: ["Text", [
            "input: <li>Shoe</li> <li>Sock</li> <li>Hat</li> :: Text for the web repeats the same pieces: `<li>` and `</li>` appear three times.",
            "input: <li>Shoe</li>* <li>Sock</li> <li>Hat</li> | seen_before?: no! :: Compression reads from left to right. The first item has nothing to copy from.",
            "input: <li>Shoe</li>* <li>Sock</li> <li>Hat</li> | output: <li>Shoe</li>* :: So it is written down in full.",
            "input: <li>Shoe</li> <li>Sock</li>* <li>Hat</li> | seen_before?: <li>+ </li>+ | output: <li>Shoe</li> :: In the second item the frame `<li>` and `</li>` has occurred before. Only `Sock` is new.",
            "input: <li>Shoe</li> <li>Sock</li>* <li>Hat</li> | output: <li>Shoe</li> (copy)Sock(copy)* :: The output holds a short reference back to the frame, plus the new word.",
            "input: <li>Shoe</li> <li>Sock</li> <li>Hat</li>* | output: <li>Shoe</li> (copy)Sock(copy) (copy)Hat(copy)* :: The third item is handled the same way.",
            "text_of_200_rows: 9800_bytes | after_gzip: 114_bytes+ :: With 200 product rows the effect is huge: `9800` bytes become `114`.",
            "compress_well: HTML+ CSS+ JavaScript+ JSON+ :: !!Much repetition, much saving. Compress HTML, CSS, JavaScript and JSON.",
        ]],
        jpeg: ["JPEG", [
            "input: 9f 03 e1 7a c4 5b :: The bytes of a JPEG. They look like random numbers.",
            "input: 9f* 03 e1 7a c4 5b | seen_before?: no! :: The same method: has `9f` occurred before? No. It is written as it is.",
            "input: 9f 03* e1* 7a c4 5b | seen_before?: no! no! :: `03` and `e1`: nothing to copy from.",
            "input: 9f 03 e1 7a* c4* 5b* | seen_before?: no! no! no! :: Still nothing. The JPEG format removed the repetitions when the image was saved.",
            "input: 9f 03 e1 7a c4 5b | output: header! 9f 03 e1 7a c4 5b :: The output is the input plus the header of the compressed format.",
            "9800_random_bytes: 9800_bytes | after_gzip: 9823_bytes! :: The test with 9800 random-looking bytes: the result is `9823`, a little bigger.",
            "server_work: processor_time! | bytes_saved: none! :: And the server paid for it on every request.",
            "compress: HTML+ CSS+ JS+ JSON+ | leave_alone: JPEG? :: !!No repetition, no saving. Make images smaller with a better format and the right size, not with gzip.",
        ]],
    }, "looking|short|no gain");

    bars("q-bytes-to-seconds", "Seconds on slow 4G (200 KB per second)", [
        "source=4.5* :: Slow 4G moves `200 KB` per second. The source has `900 KB`, so 900 / 200 = `4.5 s`.",
        "source=4.5! minified=2.1* :: Minified, the script has `420 KB`: `2.1 s`.",
        "source=4.5! minified=2.1 saved_by_minify=2.4+ :: That single step saves `2.4 s`.",
        "source=4.5! minified=2.1 gzip=0.65* :: gzip makes `130 KB` out of it: `0.65 s`.",
        "source=4.5! minified=2.1 gzip=0.65 saved_by_minify=2.4 saved_by_gzip=1.45+ :: Compression saves another `1.45 s`.",
        "source=4.5! minified=2.1 gzip=0.65 Brotli=0.56* :: Brotli gives `112 KB`: `0.56 s`.",
        "saved_by_minify=2.4+ saved_by_gzip=1.45+ saved_by_Brotli=0.09? :: Side by side: the switch from gzip to Brotli adds only `0.09 s`.",
        "source=4.5! Brotli=0.56+ :: From `4.5 s` to `0.56 s` in total. Minifying and compressing do almost all of the work.",
        "source=4.5! minified=2.1 gzip=0.65+ Brotli=0.56+ :: !!Turn bytes into seconds, and you see which steps matter. Take Brotli if it is one switch.",
    ], "this step|good|slow", " s");

    flow("wp-cache-flow", "What the browser does with its copy", "r:Request@0,1 c:Copy?@1.35,1 f:Fresh?@2.7,1 u:Use_copy@4.1,0 a:Ask_server@4.1,1 l:Download@1.35,2.1", "r>c c>f c>l f>u f>a a>u a>l", [
        "r* c f u a l r=app.js :: The page needs a file.",
        "r+ r>c* c* f u a l c=empty :: First visit: is there a copy? No.",
        "r+ c+ c>l* l* f u a l=200_+_ETag :: Download it, and store it with its `Cache-Control` and ETag.",
        "r* c* r>c* f u a l+ c=yes :: Next visit: there is a copy.",
        "r+ c+ c>f* f* u a l f=younger_than_max-age? :: Is it still fresh?",
        "r+ c+ f+ f>u* u* a l u=0_ms :: Yes: use it. No request at all.",
        "r+ c+ f! f>a* a* u l f=too_old a=If-None-Match :: Too old: ask the server \"is this version still good?\".",
        "r+ c+ f a+ a>u* u* l a=304 :: `304 Not Modified`: the copy is good again. Cost: one round trip.",
        "r+ c+ f a+ a>l* l* u a=200_new_file :: Or it has changed: download the new version.",
        "r+ c+ f+ u+ a+ l+ :: !!Fresh costs nothing, stale costs a round trip, missing costs everything.",
    ], { px: 158, legend: "now|yes / done|too old" });

    rows("q-second-visit", "Second visit, file by file", [
        "index.html: 20_KB | app.js: 200_KB | photo.jpg: 300_KB | api/cart: 2_KB :: First visit: 522 KB. What is left for the second one?",
        "index.html: ask* 304+ | app.js: 200_KB | photo.jpg: 300_KB | api/cart: 2_KB :: `no-cache`: ask first. Unchanged, so only headers travel.",
        "index.html: 304+ | app.js: fresh,_no_request+ | photo.jpg: 300_KB | api/cart: 2_KB :: A name with a hash and one year: no request.",
        "index.html: 304+ | app.js: fresh,_no_request+ | photo.jpg: ask* 304? | api/cart: 2_KB :: Without `Cache-Control` the browser asks. A round trip for nothing.",
        "index.html: 304+ | app.js: fresh,_no_request+ | photo.jpg: 304? | api/cart: full_download! :: `no-store`: loaded every time. Right for a cart.",
        "requests: html photo? cart | bytes: 2.6_KB+ :: !!2.6 KB instead of 522 KB. The photo could even save its request.",
    ], "asking|good|always loaded|could be better");

    rows("q-broken-release", "Release on Tuesday", {
        old: ["max-age on HTML", [
            "server: index.html_v1 app.js_v1 | browser: empty~ :: Monday. The server has version 1.",
            "server: index.html_v1 app.js_v1 | browser: index.html_v1+ app.js_v1+ :: A visitor loads both. The HTML may be used for a day without asking.",
            "server: index.html_v2* app.js_v2* | browser: index.html_v1 app.js_v1 :: Tuesday: release. The old files are deleted.",
            "server: index.html_v2 app.js_v2 | browser: index.html_v1? app.js_v2! :: The old HTML comes from the cache, the script comes new from the server.",
            "page: buttons_from_v1! code_from_v2! :: Two releases in one page. The buttons are dead.",
            "page: broken! :: !!The HTML decides which release a visitor gets, so never let it get old unnoticed.",
        ]],
        good: ["hash names + no-cache", [
            "server: index.html app.a1.js | browser: empty~ :: Monday. The script has its hash in the name.",
            "server: index.html app.a1.js | browser: index.html+ app.a1.js+ :: A visitor loads both.",
            "server: index.html* app.a1.js app.b2.js* :: Tuesday: a new file next to the old one, and a new HTML that points to it.",
            "server: index.html app.a1.js app.b2.js | browser: ask_for_html* app.a1.js :: The visitor comes back. The browser asks for the HTML, because of `no-cache`.",
            "server: index.html app.a1.js app.b2.js | browser: index.html_new+ app.b2.js+ :: It gets the new HTML and, through it, the new script.",
            "page: one_release+ :: !!Old page with old script, or new page with new script. Never a mixture.",
        ]],
    }, "changes|fine|broken|old copy");

    flow("wp-image-choice", "How the browser picks an image", "p:picture@0,1 t:Type?@1.25,1 w:Width?@2.5,1 a:400w@3.8,0 b:800w@3.8,1 c:1600w@3.8,2", "p>t t>w w>a w>b w>c", [
        "p* t w a b c :: A photo in two formats and three widths. The browser chooses.",
        "p+ p>t* t* w a b c t=AVIF? :: Can I show AVIF? All current browsers can.",
        "t+ p+ t>w* w* a b c w=sizes:_100vw :: How wide will it be? `sizes` says: the full width of the window.",
        "t+ p+ w* a b c w=390_px_x_2 :: The phone is 390 px wide and has a density of 2: 780 pixels are needed.",
        "t+ p+ w+ w>a! a! b c a=too_small :: 400 pixels would look blurred.",
        "t+ p+ w+ a~ w>b+ b+ c b=big_enough :: 800 pixels are enough.",
        "t+ p+ w+ a~ b+ c~ c=too_much :: 1600 would look the same and cost four times the pixels.",
        "p+ t+ w+ b+ a~ c~ :: !!You offer and describe, the browser decides. It knows the screen, you do not.",
    ], { px: 165, legend: "deciding|chosen|blurred" });

    bars("q-srcset", "Pixels needed and file chosen", [
        "phone:_window=390* :: The phone is 390 CSS pixels wide. `sizes` says 100vw: the image takes all of it.",
        "phone:_window=390 phone:_x_3=1170* :: Three device pixels per CSS pixel: 1170 pixels.",
        "phone:_x_3=1170 chosen:_s-1600=1600+ :: 800 is too small, so the 1600 file.",
        "laptop:_window=1440* :: The laptop: 1440 CSS pixels.",
        "laptop:_window=1440 laptop:_half=720* :: From 900 px on, the image takes only half: 720 pixels, density 1.",
        "laptop:_half=720 chosen:_s-800=800+ :: The 800 file is enough.",
        "phone_needs=1170 laptop_needs=720 :: !!The small device needs the bigger image. Window width alone would have led to the wrong answer.",
    ], "calculating|chosen", " px");

    bars("q-gallery", "Data for the gallery (KB)", [
        "one_image=300* :: One photo has `300 KB`: a JPEG 2000 px wide, shown at 300 px.",
        "all_60_images=18000! :: The gallery loads all 60 at once: `18000 KB`, that is 18 MB.",
        "all_60_images=18000! seen_by_most=5400? :: Only 6 are visible at first, and most visitors see about 18. The other 42 are wasted.",
        "all_60_images=18000! lazy=5400* :: Saving 1: `loading=\"lazy\"`. Only images near the screen load: about `5400 KB`.",
        "all_60_images=18000! lazy=5400 right_size=486* :: Saving 2: 600 px wide instead of 2000, enough for double density. 9% of the pixels: `486 KB`.",
        "all_60_images=18000! lazy=5400 right_size=486 AVIF=243* :: Saving 3: a modern format, about half again: `243 KB`.",
        "all_60_images=18000! only_resize_and_AVIF=810? all_three=243+ :: Without lazy loading, all 60 small images would still cost `810 KB`.",
        "all_60_images=18000! only_lazy=5400? all_three=243+ :: And lazy loading alone stops at `5400 KB`, because each file is still far too big.",
        "all_60_images=18000! all_three=243+ :: !!From 18 MB to about 0.24 MB. The three savings multiply.",
    ], "this step|result|before", " KB");

    time("wp-font-display", "Text while the font is loading (arrives at 1.2 s)", {
        block: ["block", [
            "Text: invisible=0-100! | Font: load=0-100* :: The CSS asks for the brand font. With `block` the text is not drawn while the font is missing.",
            "Text: invisible=0-600! | Font: load=0-600* :: The page is laid out with the size of the replacement font, but the letters stay invisible.",
            "Text: invisible=0-1200! | Font: load=0-1200+ | ^font_here=1200 :: The font arrives at `1.2 s`. Had it taken more than about `3 s`, a replacement would have appeared first.",
            "Text: invisible=0-1200! brand_font=1200-2000* | Font: load=0-1200+ | ^font_here=1200 :: Now the text is drawn, directly in the brand font.",
            "Text: invisible=0-1200! brand_font=1200-2000+ | Font: load=0-1200+ | ^may_jump=1200 :: Lines can still move: the invisible text had the width of the replacement font.",
            "Text: invisible=0-1200! brand_font=1200-2000+ | Font: load=0-1200+ | reading: impossible=0-1200! possible=1200-2000+ :: For `1.2 s` the visitor saw gaps and could read nothing.",
            "Text: invisible=0-1200! brand_font=1200-2000+ | Font: load=0-1200+ | with_preload: invisible=0-600~ brand_font=600-2000~ :: A preload brings the font earlier, for example at `0.6 s`. The gap gets shorter, but it stays a gap.",
            "Text: invisible=0-1200! brand_font=1200-2000+ | Font: load=0-1200+ :: !!`block` avoids a visible swap, but the price is text that nobody can read while the font loads.",
        ]],
        swap: ["swap", [
            "Text: Arial=0-100* | Font: load=0-100* :: The font is requested, and with `swap` a replacement is drawn at once.",
            "Text: Arial=0-600+ | Font: load=0-600* :: While the font loads, the visitor is already reading.",
            "Text: Arial=0-1200+ | Font: load=0-1200+ | ^font_here=1200 :: The font arrives at `1.2 s`.",
            "Text: Arial=0-1200+ brand_font=1200-2000* | Font: load=0-1200+ | ^font_here=1200 :: The text is exchanged for the brand font.",
            "Text: Arial=0-1200+ brand_font=1200-2000! | Font: load=0-1200+ | ^may_jump=1200 :: If the letters have another width, lines break differently and the page jumps.",
            "Text: Arial=0-1200+ brand_font=1200-2000+ | Font: load=0-1200+ | with_size-adjust: Arial=0-1200+ same_lines=1200-2000+ :: With `size-adjust` the replacement takes the same space. The swap moves nothing.",
            "Text: Arial=0-1200+ brand_font=1200-2000+ | Font: load=0-1200+ | reading: from_the_start=0-2000+ :: Compare with `block`: here reading never stops.",
            "Text: Arial=0-1200+ brand_font=1200-2000+ | Font: load=0-1200+ :: !!Readable at once. Add `size-adjust` so that the swap does not move anything.",
        ]],
        optional: ["optional", [
            "Text: -=0-100! | Font: load=0-100* :: With `optional` the browser waits only about `0.1 s`, invisibly.",
            "Text: -=0-100! Arial=100-300* | Font: load=0-300* :: The font did not make it, so the replacement is drawn.",
            "Text: -=0-100! Arial=100-1200+ | Font: load=0-1200+ | ^font_here=1200 :: The font arrives at `1.2 s`, far too late for this page view.",
            "Text: -=0-100! Arial=100-2000+ | Font: load=0-1200+ cached=1200-2000* | ^font_here=1200 :: There is no swap. The page keeps the replacement, and the font goes into the cache.",
            "Text: -=0-100! Arial=100-2000+ | Font: load=0-1200+ cached=1200-2000~ | next_page: brand_font=0-2000+ :: On the next page view the font comes from the cache and is used from the start.",
            "Text: -=0-100! Arial=100-2000+ | Font: load=0-1200+ cached=1200-2000~ | fast_network: -=0-80! brand_font=80-2000+ :: If the font arrives within the `0.1 s`, even the first visit shows it.",
            "Text: -=0-100! Arial=100-2000? | Font: load=0-1200+ cached=1200-2000~ :: The price: a first visitor on a slow network may never see the brand font on this page.",
            "Text: -=0-100! Arial=100-2000+ | Font: load=0-1200+ cached=1200-2000~ :: !!No late swap, so no jump. Text is readable almost at once, and the brand font comes later from the cache.",
        ]],
    }, "now|readable|invisible");

    grid("q-font-values", "The font arrives after 1.2 s", [
        "value,text visible at,swap later?; block,?,?; swap,?,?; fallback,?,?; optional,?,? :: Two questions for each value.",
        "value,text visible at,swap later?; block,1.2 s!,no+; swap,?,?; fallback,?,?; optional,?,? :: `block` hides the text until the font is there.",
        "value,text visible at,swap later?; block,1.2 s!,no+; swap,0 s+,yes!; fallback,?,?; optional,?,? :: `swap` shows it at once and exchanges it later.",
        "value,text visible at,swap later?; block,1.2 s!,no+; swap,0 s+,yes!; fallback,0.1 s+,yes!; optional,?,? :: `fallback` is a mixture. 1.2 s is within its limit of about 3 s.",
        "value,text visible at,swap later?; block,1.2 s!,no+; swap,0 s+,yes!; fallback,0.1 s+,yes!; optional,0.1 s+,no+ :: `optional` shows it early and never exchanges it.",
        "value,text visible at,swap later?; block,1.2 s!,no+; swap,0 s+,yes!; fallback,0.1 s+,yes!; optional,0.1 s+,no+ :: !!`optional` is best for all numbers, but the first visit may not see the brand font.",
    ], "now|good|not good");

    bars("q-font-diet", "Font files in KB", [
        "regular=48 italic=50 medium=49 bold=49 black=51~ :: Five files are defined. `black` is never used, so the browser does not load it.",
        "regular=48+ italic=50 medium=49 bold=49 :: `regular` carries 92% of the text. It stays.",
        "regular=48+ italic=50! medium=49 bold=49 :: `italic`: 50 KB for 0.5% of the text.",
        "regular=48+ italic=50! medium=49! bold=49 :: `medium`: 49 KB, and hardly anybody sees the difference to `bold`.",
        "regular=48+ bold=49+ :: 97 instead of 196 KB.",
        "regular=48+ bold=49+ or:_variable=70* :: !!Ask for each file: how much text does it carry? From three weights on, a variable font is the better deal.",
    ], "alternative|keep|drop", " KB");

    time("wp-js-cost", "What happens to a script on a cheap phone", [
        "Network: download=0-1500* :: 300 KB on slow 4G. So far a script costs the same as an image.",
        "Network: download=0-1500+ | Main_thread: compile=1500-1900* :: The browser reads and compiles 1 MB of unpacked code.",
        "Network: download=0-1500+ | Main_thread: compile=1500-1900+ run=1900-3300* :: Then the code runs. This is the largest part.",
        "Network: download=0-1500+ | Main_thread: compile=1500-1900+ run=1900-3300+ | Visitor: tap=2200-2300* no_answer=2300-3300! :: A tap during this time has to wait.",
        "Network: download=0-1500+ | Main_thread: compile=1500-1900! run=1900-3300! | Visitor: tap=2200-2300* no_answer=2300-3300! answer=3300-3400+ :: The answer comes one second later.",
        "Network: download=0-600+ | Main_thread: run=600-1000+ | Visitor: tap=2200-2300+ :: !!Send a third of the code, and all three parts shrink: loading, compiling, running.",
    ], "now|done|blocks the visitor");

    bars("q-image-vs-script", "300 KB on a cheap phone (ms)", [
        "image:_network=1500* :: The image needs 1.5 s on the network.",
        "image:_network=1500 script:_network=1500* :: The script too. Same size, same time.",
        "image:_network=1500 image:_main_thread=0+ script:_network=1500 :: The image is decoded in the background. The main thread stays free.",
        "image:_main_thread=0+ script:_laptop=450* :: The script blocks a laptop for 450 ms.",
        "image:_main_thread=0+ script:_laptop=450 script:_phone=1800! :: On the phone it is 1800 ms.",
        "image:_main_thread=0+ script:_phone=1800! :: !!Bytes are not equal. Count the kilobytes of JavaScript separately.",
    ], "counting|free|blocked", " ms");

    rows("q-what-to-split", "Now or later?", [
        "parts: router_25 charts_180 date_picker_60 product_list_40 editor_290 icons_12 :: 607 KB in one file. Which parts does the first screen need?",
        "first: router_25+ | open: charts_180 date_picker_60 product_list_40 editor_290 icons_12 :: The router is needed on every page.",
        "first: router_25+ product_list_40+ icons_12+ | open: charts_180 date_picker_60 editor_290 :: Product list and icons are visible at once.",
        "first: router_25+ product_list_40+ icons_12+ | later: charts_180* | open: date_picker_60 editor_290 :: Charts are only on `/reports`: split by page.",
        "first: router_25+ product_list_40+ icons_12+ | later: charts_180 editor_290* | open: date_picker_60 :: The editor is only for staff: load it on click.",
        "first: router_25+ product_list_40+ icons_12+ | later: charts_180 editor_290 date_picker_60* :: The date picker: load it when the field gets the focus.",
        "first: 77_KB+ | later: 530_KB~ :: !!77 instead of 607 KB for the first screen. Split by page first, then by click.",
    ], "moved|needed now");

    seq("wp-cdn", "A CDN between visitor and server", "Visitor A|Edge (Sydney)|Origin (Frankfurt)|Visitor B", [
        "0>1 GET / (10 ms away) :: Visitor A in Sydney talks to the edge server in Sydney.",
        "@1 no copy: miss :: The edge has never seen this page.",
        "1>2 GET / (280 ms) :: It asks your server, over a connection that is already open.",
        "2>1 HTML, s-maxage=60 :: The origin answers and allows shared caches to keep it for 60 seconds.",
        "@1 copy stored :: The edge keeps a copy ...",
        "1>0 HTML :: ... and passes the answer on. Visitor A waited about 430 ms.",
        "3>1 GET / :: Visitor B, a few seconds later.",
        "1>3 HTML (hit, 30 ms) :: The copy is there. Frankfurt does not notice anything.",
        "@2 no work :: !!The first one pays, all others profit. That is why the hit rate is so important.",
    ], { gap: 220 });

    bars("q-hit-rate", "Requests per second that reach the origin", [
        "limit=200* :: The origin can handle 200 requests per second. 1500 arrive at the CDN.",
        "limit=200 80%=300! :: With 80% hits, 300 still come through. Too many.",
        "limit=200 80%=300! 90%=150+ :: 90%: 150. It works, with little reserve.",
        "limit=200 80%=300! 90%=150+ 95%=75+ :: 95%: half of that.",
        "limit=200 80%=300! 90%=150+ 95%=75+ 99%=15+ :: 99%: hardly anything.",
        "limit=200 90%=150+ 95%=75+ 99%=15+ :: !!Look at the misses. From 90% to 95% the load on your server is halved.",
    ], "limit|ok|too much", "/s");

    bars("q-ttfb-parts", "What can be saved? (ms)", [
        "redirects=380 DNS=40 connection=200 waiting=780 :: 1400 ms before the first byte.",
        "redirects=380 DNS=40 connection=200 waiting=780! :: Waiting is the largest part. 150 ms would be realistic.",
        "save:_waiting=630* save:_redirects=380* :: Redirects can disappear completely.",
        "save:_waiting=630* save:_redirects=380* save:_connection=160* save:_DNS=10~ :: A nearby edge shortens the connection. DNS is fine.",
        "after:_waiting=150+ after:_connection=40+ after:_DNS=30+ :: 220 ms are left.",
        "before=1400! after=220+ :: !!Not the largest part comes first, but the largest **avoidable** part.",
    ], "can be saved|after|too slow", " ms");

    time("wp-long-task", "A tap while the page is working", {
        long: ["One long task", [
            "Main_thread: list=0-60* :: The main thread starts to work through a long list. It needs `300 ms`, in one piece.",
            "Main_thread: list=0-300* | Visitor: tap=60-70? :: After `60 ms` the visitor taps. A task cannot be interrupted.",
            "Main_thread: list=0-300* | Visitor: waits=60-180! :: The tap waits in the queue. The screen shows no reaction.",
            "Main_thread: list=0-300+ | Visitor: waits=60-300! | ^task_ends=300 :: The task ends at `300 ms`. The tap has waited `240 ms`.",
            "Main_thread: list=0-300+ handler=300-320* | Visitor: waits=60-320! :: Now the click handler runs, for `20 ms`.",
            "Main_thread: list=0-300+ handler=300-320+ paint=320-335* | Visitor: waits=60-335! | ^screen=335 :: Then the screen is painted. The visitor sees the answer at `335 ms`.",
            "Main_thread: list=0-300! handler=300-320+ paint=320-335+ | parts: input_delay=60-300! =300-320+ =320-335+ :: The three parts: input delay `240 ms`, processing `20 ms`, presentation `15 ms`.",
            "Main_thread: list=0-300! handler=300-320+ paint=320-335+ | Visitor: waits_275_ms=60-335! :: !!275 ms for a handler of 20 ms. The input delay was the problem, not your handler.",
        ]],
        cut: ["Cut into pieces", [
            "Main_thread: list=0-50* :: The same list, now worked through in pieces of `50 ms`.",
            "Main_thread: list=0-50+ | ^pause=50 :: After the first piece the code yields. No input is waiting, so the list goes on.",
            "Main_thread: list=0-50+ list=52-102* | Visitor: tap=60-70? :: The visitor taps at `60 ms`, during the second piece.",
            "Main_thread: list=0-50+ list=52-102+ | Visitor: waits=60-102? | ^pause=102 :: The piece ends at `102 ms`. The tap waited only `42 ms`.",
            "Main_thread: list=0-50+ list=52-102+ handler=102-122* | Visitor: waits=60-122? :: At this pause the click has its turn before the next piece.",
            "Main_thread: list=0-50+ list=52-102+ handler=102-122+ paint=122-137* | Visitor: waits=60-137+ | ^screen=137 :: The screen is painted at `137 ms`.",
            "Main_thread: list=0-50+ list=52-102+ handler=102-122+ paint=122-137+ list=139-189* | Visitor: waits=60-137+ :: Then the list goes on where it stopped.",
            "Main_thread: list=0-50+ list=52-102+ handler=102-122+ paint=122-137+ rest_of_the_list=139-347+ | Visitor: waits=60-137+ :: The whole list is done at about `347 ms`, a little later than 300.",
            "Main_thread: list=0-50+ list=52-102+ handler=102-122+ paint=122-137+ rest_of_the_list=139-347+ | Visitor: 77_ms=60-137+ :: !!77 ms instead of 275. The list takes a little longer, but nobody notices.",
        ]],
    }, "running|done|blocked|waiting");

    time("q-paint-first", "One click, two orders", {
        one: ["Everything in one task", [
            "Main_thread: sort=0-20* :: Click! One handler has three jobs: sort, show the result, send statistics.",
            "Main_thread: sort=0-180* | Visitor: sees_nothing=0-180! :: The sorting takes `180 ms`. The screen does not change.",
            "Main_thread: sort=0-180+ show=180-200* | Visitor: sees_nothing=0-200! :: The result is written into the page. It is not painted yet.",
            "Main_thread: sort=0-180+ show=180-200+ statistics=200-320* | Visitor: sees_nothing=0-320! :: The same task goes on with the statistics.",
            "Main_thread: sort=0-180+ show=180-200+ statistics=200-320+ | Visitor: sees_nothing=0-320! | ^visible=320 :: The handler is finished. Only now can the browser paint.",
            "Main_thread: sort=0-180+ show=180-200+ statistics=200-320! | Visitor: sees_nothing=0-320! | ^visible=320 :: Ask for each step: is it needed for the next picture? The statistics are not.",
            "Main_thread: sort=0-180+ show=180-200+ statistics=200-320! | without_statistics: sort=0-180~ show=180-200~ | ^could_be=200 visible=320 :: Without them in the way, the result could be visible at `200 ms`.",
            "Main_thread: sort=0-180! show=180-200+ statistics=200-320! | ^visible=320 :: !!The visitor waits `320 ms`, also for statistics that nobody sees.",
        ]],
        split: ["Paint first", [
            "Main_thread: hint=0-10* :: Click! The handler first writes a short text: sorting...",
            "Main_thread: hint=0-10+ | ^first_reaction=10 :: Then it pauses. The browser paints. The visitor knows that the click has worked.",
            "Main_thread: hint=0-10+ sort=10-190* | ^first_reaction=10 :: After the pause the sorting runs.",
            "Main_thread: hint=0-10+ sort=10-190+ show=190-210* | ^first_reaction=10 :: The result is written into the page.",
            "Main_thread: hint=0-10+ sort=10-190+ show=190-210+ | ^first_reaction=10 result=210 :: A second pause. The browser paints the result at about `210 ms`.",
            "Main_thread: hint=0-10+ sort=10-190+ show=190-210+ statistics=210-330~ | ^first_reaction=10 result=210 :: The statistics run last, when nobody waits for them.",
            "Main_thread: hint=0-10+ sort=10-190? show=190-210+ statistics=210-330~ | ^first_reaction=10 result=210 :: One weak point is left: the sorting is still a long task of `180 ms`. Cut it, or use a worker.",
            "Main_thread: hint=0-10+ sort=10-190+ show=190-210+ statistics=210-330~ | ^first_reaction=10 result=210 :: !!The same work in another order. The first reaction comes after 10 instead of 320 ms.",
        ]],
    }, "running|done|not needed for the picture");

    rows("q-tbt", "Which part of each task blocks?", [
        "tasks: 30 120 45 260 70 | blocking: ? :: Five tasks while the page is loading.",
        "tasks: 30+ 120 45 260 70 | blocking: 0 :: 30 ms: below 50. Free.",
        "tasks: 30+ 120* 45 260 70 | blocking: 0 70* :: 120 ms: 70 above the limit.",
        "tasks: 30+ 120 45+ 260 70 | blocking: 0 70 0 :: 45 ms: free.",
        "tasks: 30+ 120 45+ 260! 70 | blocking: 0 70 0 210! :: 260 ms: 210 above. The worst one.",
        "tasks: 30+ 120 45+ 260! 70* | blocking: 0 70 0 210! 20* :: 70 ms: 20 above.",
        "TBT: 0 + 70 + 0 + 210 + 20 = 300_ms! :: !!TBT 300 ms. Cut the task of 260 ms first: it causes 70% of the result.",
    ], "counting|free|worst");

    grid("wp-shift", "A page while its image is loading", {
        bad: ["img without size", [
            "Shop :: The browser reads the HTML. The menu bar is drawn first.",
            "Shop; (image: height 0) :: Below it stands an `<img>` without size. Until the file arrives, its height is 0.",
            "Shop; Headline; Price 49 EUR; [Cancel] [Buy] :: So text and buttons are drawn directly below the menu.",
            "Shop; Headline; Price 49 EUR; [Cancel] [Buy]* :: The visitor reads and aims for Cancel.",
            "Shop; (photo)*; (photo)*; Headline; Price 49 EUR; [Cancel] [Buy] :: Now the photo arrives and needs space.",
            "Shop; (photo); (photo); Headline?; Price 49 EUR?; [Cancel] [Buy]? :: Everything below is pushed down. Nobody asked for this move: a layout shift.",
            "Shop; (photo); (photo); Headline (the tap lands here)?; Price 49 EUR; [Cancel] [Buy] :: The finger was already on its way. At the old place of the buttons stands something else now.",
            "Shop; (photo); (photo); Headline?; Price 49 EUR?; [Cancel] [Buy]? :: CLS scores it: the share of the screen touched, times the distance moved. Above `0.1` is not good.",
            "Shop; (photo); (photo); Headline; Price 49 EUR; [Cancel] [Buy]? :: !!The photo came late, and nobody had kept a place for it.",
        ]],
        good: ["img with width + height", [
            "Shop :: The same page. The menu bar is drawn first.",
            "Shop; (reserved); (reserved) :: The `<img>` has `width=\"800\" height=\"600\"`. The browser knows the ratio and keeps the space.",
            "Shop; (reserved); (reserved); Headline; Price 49 EUR; [Cancel] [Buy] :: Text and buttons are drawn below the empty frame, in their final place.",
            "Shop; (reserved); (reserved); Headline; Price 49 EUR; [Cancel] [Buy]* :: The visitor aims for Cancel.",
            "Shop; (photo)*; (photo)*; Headline; Price 49 EUR; [Cancel] [Buy] :: The photo arrives and fills its frame.",
            "Shop; (photo)+; (photo)+; Headline+; Price 49 EUR+; [Cancel] [Buy] :: Headline and price have not moved by one pixel.",
            "Shop; (photo)+; (photo)+; Headline; Price 49 EUR; [Cancel] [Buy]+ :: The finger hits exactly what it aimed at.",
            "Shop; (photo)+; (photo)+; Headline+; Price 49 EUR+; [Cancel] [Buy]+ :: !!Nothing moved. Two attributes, and this image adds 0 to CLS.",
        ]],
    }, "arrives|in place||jumped");

    bars("q-banner-shift", "Score of the banner", [
        "article_before=700* :: The article is visible from y = 100 to 800: 700 px.",
        "article_before=700 moves_by=120* :: The banner pushes it down by 120 px.",
        "touched=700* moves_by=120 screen=800 :: Old and new position together, cut off at the edge: still 100 to 800.",
        "impact_%=87.5* distance_%=15* :: Impact 700 / 800 = 0.875. Distance 120 / 800 = 0.15.",
        "score_x1000=131! limit_x1000=100 :: 0.875 x 0.15 = 0.131. The limit is 0.1.",
        "fixed_at_the_bottom=0+ limit_x1000=100 :: !!A banner that lies on top moves nothing: score 0.",
    ], "calculating|good|too high");

    grid("q-which-shifts", "Does it count?", [
        "shift,click before?,layout?,counts?; A list grows,?,?,?; B comments,?,?,?; C chat button,?,?,?; D image,?,?,? :: Two questions for each shift.",
        "shift,click before?,layout?,counts?; A list grows,200 ms*,yes,no+; B comments,?,?,?; C chat button,?,?,?; D image,?,?,? :: A: 200 ms after a click. Expected, so it does not count.",
        "shift,click before?,layout?,counts?; A list grows,200 ms,yes,no+; B comments,900 ms*,yes,YES!; C chat button,?,?,?; D image,?,?,? :: B: 900 ms is more than 500 ms. It counts, although the visitor clicked.",
        "shift,click before?,layout?,counts?; A list grows,200 ms,yes,no+; B comments,900 ms,yes,YES!; C chat button,none,no*,no+; D image,?,?,? :: C: only a `transform`. The layout stays the same.",
        "shift,click before?,layout?,counts?; A list grows,200 ms,yes,no+; B comments,900 ms,yes,YES!; C chat button,none,no,no+; D image,none*,yes,YES! :: D: scrolling is no click. It counts.",
        "shift,click before?,layout?,counts?; A list grows,200 ms,yes,no+; B comments,900 ms,yes,YES!; C chat button,none,no,no+; D image,none,yes,YES! :: !!Slow answers turn expected changes into shifts. React within 500 ms, or reserve the space at the click.",
    ], "look here|does not count|counts");

    time("wp-frames", "Three frames of an animation at 60 Hz", {
        left: ["Animate left", [
            "Main_thread: JS=0-3* | ^frame_1=16.7 frame_2=33.3 frame_3=50 :: Each frame has `16.7 ms`. JavaScript changes `left`.",
            "Main_thread: JS=0-3+ layout=3-12* | ^frame_1=16.7 frame_2=33.3 frame_3=50 :: `left` has changed, so the layout must be calculated again.",
            "Main_thread: JS=0-3+ layout=3-12+ paint=12-20* | ^frame_1=16.7 frame_2=33.3 frame_3=50 :: Then the pixels are painted again.",
            "Main_thread: JS=0-3+ layout=3-12+ paint=12-20! | ^missed=16.7 frame_2=33.3 frame_3=50 :: The work needs `20 ms`. At `16.7 ms` it is not ready: frame 1 is missed.",
            "Main_thread: JS=0-3+ layout=3-12+ paint=12-20! wait=20-33~ | ^missed=16.7 shown=33.3 frame_3=50 :: The finished picture has to wait and appears with frame 2.",
            "Main_thread: JS=0-3+ layout=3-12+ paint=12-20! JS=33-36* | ^missed=16.7 shown=33.3 frame_3=50 :: The next change starts, and the whole chain begins again.",
            "Main_thread: JS=0-3+ layout=3-12+ paint=12-20! JS=33-36+ layout=36-45* paint=45-53* | ^missed=16.7 shown=33.3 frame_3=50 :: Layout and paint once more, another `20 ms`.",
            "Main_thread: JS=0-3+ layout=3-12+ paint=12-20! JS=33-36+ layout=36-45+ paint=45-53! | ^missed=16.7 shown=33.3 missed=50 :: Too late again. In this pattern every second frame shows nothing new.",
            "Main_thread: JS=0-3 layout=3-12! paint=12-20! JS=33-36 layout=36-45! paint=45-53! | ^missed=16.7 shown=33.3 missed=50 :: !!30 instead of 60 pictures per second. The visitor sees stutter.",
        ]],
        transform: ["Animate transform", [
            "Main_thread: start=0-2* | ^frame_1=16.7 frame_2=33.3 frame_3=50 :: The main thread only starts the animation of `transform`.",
            "Main_thread: start=0-2+ | Compositor: move=2-4* | ^frame_1=16.7 frame_2=33.3 frame_3=50 :: The compositor, another thread, moves the finished picture. No layout, no paint.",
            "Main_thread: start=0-2+ | Compositor: move=2-4+ | ^shown=16.7 frame_2=33.3 frame_3=50 :: Frame 1 is on time.",
            "Main_thread: start=0-2+ other_work=5-45? | Compositor: move=2-4+ | ^shown=16.7 frame_2=33.3 frame_3=50 :: Now the main thread gets busy with other work for `40 ms`.",
            "Main_thread: start=0-2+ other_work=5-45? | Compositor: move=2-4+ move=17-19* | ^shown=16.7 shown=33.3 frame_3=50 :: The compositor does not care. Frame 2 is on time.",
            "Main_thread: start=0-2+ other_work=5-45? | Compositor: move=2-4+ move=17-19+ move=34-36* | ^shown=16.7 shown=33.3 shown=50 :: Frame 3 is on time too.",
            "Main_thread: start=0-2+ other_work=5-45? | Compositor: move=2-4+ move=17-19+ move=34-36+ | with_left: stuck=5-45! | ^shown=16.7 shown=33.3 shown=50 :: An animation of `left` needs the main thread for layout. It would stand still for those `40 ms`.",
            "Main_thread: start=0-2+ other_work=5-45? | Compositor: move=2-4+ move=17-19+ move=34-36+ | ^shown=16.7 shown=33.3 shown=50 :: !!No layout, no paint, no missed frame.",
        ]],
    }, "now|done|too late|busy");

    bars("q-frame-budget", "Pictures per second", [
        "10_ms=60+ :: 10 ms of work fit into one frame of 16.7 ms: 60 pictures per second.",
        "10_ms=60+ 20_ms=30! :: 20 ms do not fit. The picture waits for the second beat: 30.",
        "10_ms=60+ 20_ms=30! 40_ms=20! :: 40 ms need three beats: 20.",
        "10_ms=60+ 17_ms=30! 20_ms=30! 40_ms=20! :: Even 17 ms are too long. There is nothing between 60 and 30.",
        "120_Hz,_8_ms=120+ 120_Hz,_10_ms=60! :: On a 120 Hz screen only 8.3 ms are left.",
        "10_ms=60+ 20_ms=30! 40_ms=20! :: !!The screen has a fixed beat. A little too late means a whole frame too late.",
    ], "now|smooth|stutters");

    flow("q-progress-bar", "What does one update start?", "j:Set_value@0,0.8 l:Layout@1.3,0.8 p:Paint@2.6,0.8 c:Composite@3.9,0.8", "j>l l>p p>c j>c", {
        width: ["width", [
            "j l p c j>c~ j=width:_12% ^a_download_is_running :: A bar shows the progress of a download. New data arrives 50 times per second, and the code changes `width` every time.",
            "j* l p c j>c~ j=width:_42% ^one_update :: JavaScript sets `width: 42%`.",
            "j+ j>l* l* p c j>c~ l=4_ms ^the_size_changed :: A new width means a new layout, also for the neighbours. That costs `4 ms`.",
            "j+ l+ l>p* p* c j>c~ l=4_ms p=3_ms ^the_pixels_changed :: Then the area is painted again: `3 ms`.",
            "j+ l+ p+ p>c* c* j>c~ l=4_ms p=3_ms ^new_frame :: At the end the compositor puts the layers together.",
            "j+ l+ p+ c j>c~ l=4_ms p=3_ms ^plus_12_ms_to_read_the_data :: The same thread also reads the data: `12 ms`. One update costs `12 + 4 + 3 = 19 ms`.",
            "j! l! p! c j>c~ j=50_x_per_second l=200_ms p=150_ms ^per_second :: Now 50 times per second: `200 ms` of layout and `150 ms` of paint.",
            "j! l! p! c! j>c~ ^main_thread:_950_of_1000_ms :: With `600 ms` of data work, the main thread is busy for `950 ms` of every second. A click has to wait.",
            "j! l! p! c+ j>c~ :: !!A tiny bar causes `350 ms` of extra layout and paint work per second.",
        ]],
        scale: ["transform: scaleX", [
            "j l~ p~ c j>l~ l>p~ p>c~ j=width:_100% ^the_bar_is_painted_once :: The bar gets its full width one time. `transform: scaleX()` will only make it look shorter.",
            "j* l~ p~ c j>l~ l>p~ p>c~ j=scaleX(0.42) ^one_update :: JavaScript sets `scaleX(0.42)`. The size in the layout does not change.",
            "j+ j>c* c* l~ p~ j>l~ l>p~ p>c~ j=scaleX(0.42) ^straight_to_composite :: Layout and paint are skipped.",
            "j+ c+ j>c+ l~ p~ j>l~ l>p~ p>c~ c=stretch_a_picture ^no_new_pixels :: The compositor only stretches the finished picture of the bar.",
            "j+ c+ j>c+ l~ p~ j>l~ l>p~ p>c~ j=10_x_per_second c=transition_0.2_s ^fewer_updates :: Nobody sees more than about ten values per second. The transition fills the gaps.",
            "j+ c+ l~ p~ j>l~ l>p~ p>c~ j=10_x_0.5_ms ^bar:_5_ms_per_second :: Style and commit still cost a little, about `0.5 ms` per update: `5 ms` per second instead of `350 ms`.",
            "j+ c+ l~ p~ j>l~ l>p~ p>c~ ^main_thread:_605_of_1000_ms :: The data work stays at `600 ms`. The thread now has `395 ms` free for clicks.",
            "j+ c* l~ p~ j>l~ l>p~ p>c~ c=corners_are_squeezed ^one_trade-off :: `scaleX` also squeezes rounded corners and text inside the bar. So put the text next to the bar.",
            "j+ c+ l~ p~ j>l~ l>p~ p>c~ :: !!The same look, almost no work: change `transform`, not `width`.",
        ]],
    }, { px: 160, legend: "now|done|expensive" });

    time("wp-basic-map", "Basic on one time line", [
        "Network: connect=0-300* :: CDN: shorten the distance.",
        "Network: connect=0-300+ HTML=300-450* :: Server time and compression.",
        "Network: connect=0-300+ HTML=300-450+ CSS+font=450-600* | Browser: first_paint=600-680* :: Critical path: only necessary CSS, scripts with `defer`.",
        "Network: connect=0-300+ HTML=300-450+ CSS+font=450-600+ photo=600-850* | Browser: first_paint=600-680+ LCP=850-900* :: Images: in the HTML, right size, high priority.",
        "Network: connect=0-300+ HTML=300-450+ CSS+font=450-600+ photo=600-850+ | Browser: first_paint=600-680+ LCP=850-900+ | JavaScript: run=900-1000* :: JavaScript: little, late, and cut into pieces.",
        "Network: connect=0-300+ HTML=300-450+ CSS+font=450-600+ photo=600-850+ | Browser: first_paint=600-680+ LCP=850-900+ | JavaScript: run=900-1000+ | Visitor: tap=1150-1220* :: The tap is answered immediately, and nothing jumps.",
        "Second_visit: HTML_check=0-150+ paint=150-230+ LCP=230-280+ :: Next time most files come from the cache.",
        "Network: connect=0-300+ HTML=300-450+ CSS+font=450-600+ photo=600-850+ | Browser: first_paint=600-680+ LCP=850-900+ | JavaScript: run=900-1000+ | Visitor: tap=1150-1220+ :: !!Every topic of Basic makes one of these bars shorter, or lets it start earlier.",
    ], "now|done");

    bars("wp-slow-start", "KB per round trip on a new connection", [
        "trip_1=14* :: The server does not know the line yet. It sends 10 packets, about 14 KB, and waits.",
        "trip_1=14+ trip_2=28* :: Everything was confirmed. The window doubles: 28 KB.",
        "trip_1=14+ trip_2=28+ trip_3=56* :: Doubled again: 56 KB.",
        "trip_1=14+ trip_2=28+ trip_3=56+ trip_4=112* :: Fourth round: 112 KB. In total 210 KB are there.",
        "trip_1=14+ trip_2=28+ trip_3=56+ trip_4=112+ trip_5=112! :: A packet is lost. The window does not grow, or even becomes smaller.",
        "new_connection=14 warm_connection=112+ :: A connection that is reused keeps its large window.",
        "trip_1=14+ trip_2=28+ trip_3=56+ trip_4=112+ :: !!The first round trip is the narrowest. Put the most important bytes there, and keep connections open.",
    ], "on the way|confirmed|loss", " KB");

    bars("q-bandwidth-latency", "10 round trips and 600 KB (ms)", [
        "waiting=1000 transfer=480 :: Today: 10 x 100 ms of waiting plus 480 ms of transfer.",
        "waiting=1000! transfer=240* :: Offer A doubles the bandwidth. Only the smaller part is halved.",
        "today=1480 A=1240* :: A: 1240 ms.",
        "waiting=500* transfer=480 :: Offer B halves the latency. The larger part is halved.",
        "today=1480 A=1240 B=980+ :: B: 980 ms.",
        "today=1480 A=1240 B=980+ :: !!Web pages wait more than they transfer. So bring the server closer and remove round trips.",
    ], "changes|better|unchanged", " ms");

    bars("q-window-edge", "Time until the HTML is complete (RTT 200 ms)", [
        "13_KB=200+ :: 13 KB fit into the first window of 14 KB: one round trip.",
        "13_KB=200+ 16_KB=400! :: 16 KB: the last two KB have to wait for the second round trip.",
        "13_KB=200+ 16_KB=400! 40_KB=400+ :: 40 KB: still two round trips, because 14 + 28 = 42.",
        "13_KB=200+ 16_KB=400! 40_KB=400+ 44_KB=600! :: 44 KB: again one more.",
        "useful_after=200+ complete_after=400 :: But the browser already works with the first 14 KB.",
        "13_KB=200+ 16_KB=400! 40_KB=400+ 44_KB=600! :: !!It is a staircase, not a slope. Put the head and the first content before the first step.",
    ], "now|below the edge|just above", " ms");

    time("wp-multiplexing", "Four files on three versions of HTTP", {
        h1: ["HTTP/1.1", [
            "conn_1: wait=0-160~ | conn_2: wait=0-160~ :: The page needs files `A`, `B`, `C` and `D`. In this picture there are two connections (real browsers use up to six).",
            "conn_1: A=0-20* | conn_2: B=0-20* :: Each connection takes one request: `A` and `B`. `C` and `D` wait in the browser.",
            "conn_1: A=0-60* | conn_2: B=0-60+ :: After `60 ms` the small file `B` is complete. Its connection is free.",
            "conn_1: A=0-80* | conn_2: B=0-60+ C=60-80* :: `C` could only start now. It was wanted from the beginning.",
            "conn_1: A=0-100+ | conn_2: B=0-60+ C=60-100* :: `A` is complete at `100 ms`.",
            "conn_1: A=0-100+ D=100-130* | conn_2: B=0-60+ C=60-130* :: Now `D` gets the first connection, `100 ms` late.",
            "conn_1: A=0-100+ D=100-160+ | conn_2: B=0-60+ C=60-160+ :: All four are there after `160 ms`.",
            "conn_1: A=0-100+ D=100-160+ | conn_2: B=0-60+ C=60-100! C=100-160+ :: And if `A` were very slow to produce, its connection would be blocked for that whole time, even with nothing on the line.",
            "conn_1: A=0-100+ D=100-160+ | conn_2: B=0-60+ C=60-160+ :: !!One answer at a time per connection. File number seven is always waiting.",
        ]],
        h2: ["HTTP/2", [
            "TCP: wait=0-240~ :: One connection for all four files. Every file is a stream with its own number.",
            "TCP: A=0-20* :: The server sends a first small piece, a frame, of `A`.",
            "TCP: A=0-20+ B=20-40* C=40-60* D=60-80* :: Frames of `B`, `C` and `D` follow. No file waits for another one to finish.",
            "TCP: A=0-20+ B=20-40+ C=40-60+ D=60-80+ A=80-100* B=100-120* :: The frames are mixed, so all files make progress at the same time.",
            "TCP: A=0-20+ B=20-40+ C=40-60+ D=60-80+ lost=80-100! B=100-120? C=120-140? D=140-160? :: Now the packet with a piece of `A` is lost. The frames of `B`, `C` and `D` behind it still arrive.",
            "TCP: A=0-20+ B=20-40+ C=40-60+ D=60-80+ lost=80-100! B=100-120? C=120-140? D=140-160? | page: ok=0-80+ waits=80-160! :: But TCP delivers in order. The page gets nothing behind the gap.",
            "TCP: A=0-20+ B=20-40+ C=40-60+ D=60-80+ lost=80-100! B=100-120? C=120-140? D=140-160? A=180-200* | page: ok=0-80+ waits=80-200! :: The lost packet is sent again and arrives one round trip later.",
            "TCP: A=0-20+ B=20-40+ C=40-60+ D=60-80+ lost=80-100! B=100-120+ C=120-140+ D=140-160+ A=180-200+ | page: ok=0-80+ waits=80-200! all=200-240+ :: Only now is everything handed over at once.",
            "TCP: A=0-20+ B=20-40+ C=40-60+ D=60-80+ lost=80-100! B=100-120+ C=120-140+ D=140-160+ A=180-200+ | page: ok=0-80+ waits=80-200! all=200-240+ :: !!Many files on one line, but one lost packet stops them all. This is head-of-line blocking in TCP.",
        ]],
        h3: ["HTTP/3", [
            "A: wait=0-200~ | B: wait=0-200~ | C: wait=0-200~ | D: wait=0-200~ :: One QUIC connection over UDP. QUIC knows the streams, and each one has its own order.",
            "A: A1=0-20* | B: wait=20-200~ | C: wait=40-200~ | D: wait=60-200~ :: The first piece of `A` arrives.",
            "A: A1=0-20+ | B: B1=20-40* | C: C1=40-60* | D: D1=60-80* :: Then the first pieces of `B`, `C` and `D`, mixed on the same line.",
            "A: A1=0-20+ lost=80-100! | B: B1=20-40+ | C: C1=40-60+ | D: D1=60-80+ :: The packet with `A2` is lost.",
            "A: A1=0-20+ lost=80-100! | B: B1=20-40+ B2=100-120* | C: C1=40-60+ | D: D1=60-80+ :: The next piece of `B` arrives and is used immediately.",
            "A: A1=0-20+ lost=80-100! | B: B1=20-40+ B2=100-120+ | C: C1=40-60+ C2=120-140* | D: D1=60-80+ D2=140-160* :: `C` and `D` go on as well. They do not care about the gap in `A`.",
            "A: A1=0-20+ lost=80-100! waits=100-180! | B: B1=20-40+ B2=100-120+ | C: C1=40-60+ C2=120-140+ | D: D1=60-80+ D2=140-160+ :: Only stream `A` waits for its missing piece.",
            "A: A1=0-20+ lost=80-100! waits=100-180! A2=180-200* | B: B1=20-40+ B2=100-120+ | C: C1=40-60+ C2=120-140+ | D: D1=60-80+ D2=140-160+ :: `A2` is sent again and arrives at about `200 ms`.",
            "A: A1=0-20+ lost=80-100! waits=100-180! A2=180-200+ | B: B1=20-40+ B2=100-120+ | C: C1=40-60+ C2=120-140+ | D: D1=60-80+ D2=140-160+ :: !!Only the stream that lost something has to wait.",
        ]],
    }, "on the way|complete|blocked|arrived, but held back");

    rows("q-thirty-icons", "30 icons with 80 ms per round trip", {
        h1: ["HTTP/1.1", [
            "needed: 30_icons | on_the_way: 0 | time: 0_ms :: The page needs 30 tiny icons. One round trip takes `80 ms`, the transfer itself almost nothing.",
            "on_the_way: 6* | waiting: 24? | time: 0_ms :: The browser opens six connections. Each one carries one request at a time.",
            "done: 6+ | on_the_way: 6* | waiting: 18? | time: 80_ms :: After one round trip the next six can leave.",
            "done: 12+ | on_the_way: 6* | waiting: 12? | time: 160_ms :: Round three.",
            "done: 18+ | on_the_way: 6* | waiting: 6? | time: 240_ms :: Round four. Icon number 25 has been waiting all the time.",
            "done: 24+ | on_the_way: 6* | waiting: 0 | time: 320_ms :: Round five: the last six.",
            "done: 30+ | time: 400_ms! :: All 30 are there after `400 ms`.",
            "rounds: 30_/_6_=_5 | time: 5_x_80_=_400_ms! :: The rule: rounds = files / parallel places. The line was never full, it only waited.",
            "done: 30+ | time: 400_ms! :: !!Five rounds. The files are tiny, the queue is long.",
        ]],
        h2: ["HTTP/2", [
            "needed: 30_icons | connections: 1 | time: 0_ms :: The same 30 icons, the same `80 ms`. HTTP/2 uses one connection.",
            "needed: 30_icons | free_streams: 100+ | time: 0_ms :: On this connection many requests may be open together, typically `100`.",
            "on_the_way: 30* | waiting: 0 | time: 0_ms :: All 30 requests leave at once. Nobody waits in the browser.",
            "server_has: 30_requests* | time: 40_ms :: Half a round trip later the server has all of them.",
            "frames: i1* i2* i3* ... i30* | time: 40_ms :: It answers all together. The frames share the same connection.",
            "done: 30+ | time: 80_ms+ :: After one round trip everything is there.",
            "rounds: 30_/_100_->_1 | time: 1_x_80_=_80_ms+ :: One round, because all files fit into the parallel places.",
            "HTTP/1.1: 400_ms! | HTTP/2: 80_ms+ :: That is why old guides joined icons into image sprites. With HTTP/2 you do not need that any more.",
            "done: 30+ | time: 80_ms+ :: !!One round instead of five. The number of files matters much less.",
        ]],
    }, "loading|done|slow|waiting");

    rows("q-lost-packet", "A2 is lost. Who may be delivered?", {
        tcp: ["TCP: one line", [
            "line: A1* B1* C1* A2* B2* C2* | time: 0_ms :: Six packets of three files are on the way over one TCP connection.",
            "line: A1+ B1+ C1+ A2! B2 C2 | time: 50_ms :: The first three arrive and are delivered. `A2` is lost.",
            "line: A1+ B1+ C1+ A2! B2? C2? | time: 50_ms :: `B2` and `C2` have arrived too.",
            "bytes: 1+ 2+ 3+ 4! 5? 6? | time: 50_ms :: But TCP knows only one line of bytes. It does not know that there are files A, B and C.",
            "line: A1+ B1+ C1+ A2! B2? C2? | page: A_incomplete! B_incomplete! C_incomplete! :: TCP delivers strictly in order, so `B2` and `C2` stay behind the gap.",
            "line: A1+ B1+ C1+ A2* B2? C2? | time: 100_ms :: The sender notices the gap and sends `A2` again.",
            "line: A1+ B1+ C1+ A2+ B2+ C2+ | time: 150_ms :: `A2` arrives. Now everything behind it moves up.",
            "page: A=150! B=150! C=150! :: `B` and `C` are complete at `150 ms`, although all their bytes were there at `50 ms`.",
            "page: A=150! B=150! C=150! :: !!All three files wait for one packet.",
        ]],
        quic: ["QUIC: one line per file", [
            "A: A1* A2* | B: B1* B2* | C: C1* C2* | time: 0_ms :: The same six packets, but QUIC knows which stream each one belongs to.",
            "A: A1+ A2! | B: B1+ B2 | C: C1+ C2 | time: 50_ms :: `A2` is lost on the way.",
            "A: A1+ A2! | B: B1+ B2+ | C: C1+ C2 | time: 50_ms :: `B2` arrives. Stream B has no gap, so it is handed to the browser.",
            "A: A1+ A2! | B: B1+ B2+ | C: C1+ C2+ | time: 50_ms :: The same for `C2`.",
            "A: A1+ A2? | B: complete+ | C: complete+ | time: 50_ms :: `B` and `C` are complete after `50 ms`. Only A has a gap.",
            "A: A1+ A2* | B: complete+ | C: complete+ | time: 100_ms :: The sender sends `A2` again.",
            "A: complete+ | B: complete+ | C: complete+ | time: 150_ms :: `A2` arrives and `A` is complete too.",
            "page: A=150? B=50+ C=50+ :: With TCP all three were ready at `150`. Now two of them are `100 ms` earlier.",
            "page: A=150? B=50+ C=50+ :: !!The damage stays where it happened.",
        ]],
    }, "on the way|delivered|lost / blocked|held back");

    time("q-hero-priority", "One line, 200 KB per 100 ms", {
        low: ["Image: Low", [
            "line: 7_requests,_800_KB=0-400~ :: The page asks at once for the hero image (`200 KB`) and six scripts (`100 KB` each).",
            "line: High:_6_scripts=0-300? Low:_hero=300-400? :: Images start with a low priority. The server sends the high priority first.",
            "line: s0,s1=0-100* | hero: waits=0-100? :: In the first `100 ms` two scripts arrive.",
            "line: s0,s1=0-100+ s2,s3=100-200* | hero: waits=0-200? :: The image was requested at the same time, but it has to wait.",
            "line: s0,s1=0-100+ s2,s3=100-200+ s4,s5=200-300* | hero: waits=0-300? :: Still scripts.",
            "line: s0,s1=0-100+ s2,s3=100-200+ s4,s5=200-300+ hero=300-400* | hero: waits=0-300? :: Only now does the image have its turn.",
            "line: s0,s1=0-100+ s2,s3=100-200+ s4,s5=200-300+ hero=300-400+ | hero: waits=0-300? | ^LCP=400 :: The image is complete, and LCP is `400 ms`.",
            "line: s0,s1=0-100! s2,s3=100-200! s4,s5=200-300! hero=300-400+ | hero: waits=0-300! | ^LCP=400 :: Three quarters of that time were spent behind `600 KB` of code.",
            "line: s0,s1=0-100! s2,s3=100-200! s4,s5=200-300! hero=300-400+ | ^LCP=400 :: !!Requested first, delivered last. Look at the Priority column.",
        ]],
        high: ["Image: High", [
            "line: 7_requests,_800_KB=0-400~ :: The same seven files, but the image now has `fetchpriority=\"high\"`.",
            "line: High:_hero=0-100? High:_6_scripts=100-400? :: The browser knows now which file the visitor is waiting for, and it goes to the front.",
            "line: hero=0-100* :: The image gets the whole line first.",
            "line: hero=0-100+ | ^LCP=100 :: `200 KB` are there after `100 ms`. LCP is `100 ms` instead of `400 ms`.",
            "line: hero=0-100+ s0,s1=100-200* | ^LCP=100 :: Then the scripts.",
            "line: hero=0-100+ s0,s1=100-200+ s2,s3=200-300* | ^LCP=100 :: Each pair arrives `100 ms` later than before.",
            "line: hero=0-100+ s0,s1=100-200+ s2,s3=200-300+ s4,s5=300-400+ | ^LCP=100 :: All files are there after `400 ms`, exactly as before. No bandwidth was added.",
            "line: hero=0-100+ s0,s1=100-200+ s2,s3=200-300+ s4,s5=300-400+ | hero: waited=0-1+ | ^LCP=100 :: Scripts with `defer` get a low priority by themselves, so they stay out of the way too.",
            "line: hero=0-100+ s0,s1=100-200+ s2,s3=200-300+ s4,s5=300-400+ | ^LCP=100 :: !!The total time is the same. The order decides when the visitor sees something.",
        ]],
    }, "sending|done|before the image|waiting");

    time("wp-hints", "What each hint starts earlier", {
        none: ["no hint", [
            "html: =0-100* :: The page uses a font from another domain. The browser starts with the HTML.",
            "html: =0-200+ :: The HTML is there. It names `app.css`, but no font.",
            "html: =0-200+ | app.css: =200-350* :: The CSS loads.",
            "html: =0-200+ | app.css: =200-350+ | font: found=350-360? :: Only inside the CSS does the browser find the address of the font.",
            "html: =0-200+ | app.css: =200-350+ | font: connect=350-470* :: The font is on another domain, so a connection is needed first.",
            "html: =0-200+ | app.css: =200-350+ | font: connect=350-470+ load=470-600* :: Then the file itself.",
            "html: =0-200+ | app.css: =200-350+ | font: connect=350-470+ load=470-600+ | ^ready=600 :: The font is ready after `600 ms`.",
            "html: =0-200+ | app.css: =200-350+ | font: connect=350-470! load=470-600+ | ^ready=600 :: The connection could have been opened much earlier. Nothing told the browser to do so.",
            "html: =0-200+ | app.css: =200-350! | font: connect=350-470! load=470-600! | ^ready=600 :: !!Three steps in a row: `600 ms`.",
        ]],
        preconnect: ["preconnect", [
            "html: =0-100* :: The same page, but the head contains `preconnect` for the font domain, with `crossorigin`.",
            "html: =0-200+ :: The browser reads the head and learns two things: a CSS file, and a domain that it will need.",
            "html: =0-200+ | app.css: =200-350* | font: connect=200-320* :: The connection opens while the CSS is loading.",
            "html: =0-200+ | app.css: =200-350* | font: connect=200-320+ :: The line is ready at `320 ms`. The file name is still unknown.",
            "html: =0-200+ | app.css: =200-350+ | font: connect=200-320+ load=350-360? :: The CSS arrives and names the font.",
            "html: =0-200+ | app.css: =200-350+ | font: connect=200-320+ load=350-480* :: The download starts at once, no connection step.",
            "html: =0-200+ | app.css: =200-350+ | font: connect=200-320+ load=350-480+ | ^ready=480 :: Ready after `480 ms`.",
            "html: =0-200+ | app.css: =200-350+ | font: connect=200-320+ load=350-480+ | ^ready=480 ^without=600 :: That is `120 ms` earlier: exactly the time of the connection.",
            "html: =0-200+ | app.css: =200-350+ | font: connect=200-320+ load=350-480+ | ^ready=480 ^without=600 :: !!`preconnect` saves the connection time, and you do not need to know the file.",
        ]],
        preload: ["preload, own domain", [
            "html: =0-100* :: Now the font is on your own domain, and the head contains `preload` for it.",
            "html: =0-200+ :: The browser reads the head and sees the CSS and the font together.",
            "html: =0-200+ | app.css: =200-350* | font: load=200-330* :: Both load at the same time. No new connection is needed.",
            "html: =0-200+ | app.css: =200-350* | font: load=200-330+ :: The font is there at `330 ms`, before anything has asked for it.",
            "html: =0-200+ | app.css: =200-350+ | font: load=200-330+ :: Now the CSS names the font. The browser already has it.",
            "html: =0-200+ | app.css: =200-350+ | font: load=200-330+ | ^ready=350 :: Text can be shown after `350 ms`.",
            "html: =0-200+ | app.css: =200-350+ | font: load=200-330+ | ^ready=350 ^without=600 :: No connection step and no step in the staircase.",
            "html: =0-200+ | app.css: =200-350+ | font: load=200-330? | ^ready=350 ^without=600 :: Careful: a font preload needs `as=\"font\"` and `crossorigin`. Without them the file is loaded twice.",
            "html: =0-200+ | app.css: =200-350+ | font: load=200-330+ | ^ready=350 ^without=600 :: !!`350` instead of `600 ms`: `preload` starts a file that the browser would find late.",
        ]],
    }, "running|done|avoidable|take care");

    flow("q-which-hint", "The way to the right hint", "s:File@0,1 p:Next_page?@1.3,1 f:Found_early?@2.7,1 u:URL_known?@4.1,1 a:prefetch@1.3,2.2 b:no_hint@2.7,2.2 c:preload@4.1,2.2 d:preconnect@5.4,1", "s>p p>f f>u p>a f>b u>c u>d", [
        "s* p f u a b c d s=logo :: The logo in the HTML.",
        "s+ s>p+ p+ p>f* f* f>b* b+ s=logo f=yes u a c d :: For this page, and found early: no hint.",
        "s* p f u a b c d s=font_in_CSS :: The font inside the CSS.",
        "s+ s>p+ p+ p>f+ f+ f>u* u* u>c* c+ s=font_in_CSS f=no u=yes a b d :: Found late, URL known: `preload`.",
        "s+ s>p+ p+ p>f+ f+ f>u+ u! u>d* d+ s=API_call f=no u=no a b c :: The API call: the exact URL depends on the visitor. Only open the connection.",
        "s+ s>p* p! p>a* a+ s=checkout.js p=yes f u b c d :: JavaScript for the checkout: next page, so `prefetch`.",
        "s+ p+ f+ u+ a+ b+ c+ d+ :: !!Three questions are enough. And \"no hint\" is the most frequent answer.",
    ], { px: 142, legend: "deciding|answer|no" });

    time("q-too-many-preloads", "120 KB critical, 900 KB other files", {
        few: ["Only what is critical", [
            "line: 120_KB=0-60~ other_900_KB=60-510~ :: The line carries `200 KB` per `100 ms`. CSS and fonts are `120 KB`, nine other files are `900 KB`.",
            "line: 120_KB=0-30* | screen: white=0-30? :: Nothing extra is preloaded. CSS and fonts have the line for themselves.",
            "line: 120_KB=0-60+ | screen: white=0-60? :: `120 KB` need `60 ms`.",
            "line: 120_KB=0-60+ | screen: white=0-60? paint=60-110* | ^paint=60 :: The browser has all that it needs and paints.",
            "line: 120_KB=0-60+ others=60-200* | screen: white=0-60? visible=60-200+ | ^paint=60 :: Now the other files start.",
            "line: 120_KB=0-60+ others=60-360* | screen: white=0-60? visible=60-360+ | ^paint=60 :: The visitor is already reading while they arrive.",
            "line: 120_KB=0-60+ others=60-510+ | screen: white=0-60? visible=60-510+ | ^paint=60 :: After `510 ms` everything is loaded, `1020 KB` in total.",
            "line: 120_KB=0-60+ others=60-510+ | screen: white=0-60? visible=60-510+ | ^paint=60 :: !!The important files first: first paint after `60 ms`.",
        ]],
        many: ["12 preloads", [
            "line: 12_files,_1020_KB=0-510~ :: A colleague preloads all 12 files: CSS, two fonts and nine others.",
            "line: all_are_urgent=0-30? | screen: white=0-30! :: Every file is now `most important`. So none of them goes first.",
            "line: 12_files_share_the_line=0-60* | screen: white=0-60! :: After `60 ms`, `120 KB` have arrived, but spread over twelve files. The CSS is not complete.",
            "line: 12_files_share_the_line=0-150* | screen: white=0-150! :: `300 KB` have arrived, and the screen is still white.",
            "line: 12_files_share_the_line=0-300* | screen: white=0-300! :: Each file is slow. The CSS is hidden somewhere among them.",
            "line: 12_files_share_the_line=0-510+ | screen: white=0-510! :: In the worst case the CSS is complete only with the last byte.",
            "line: 12_files_share_the_line=0-510+ | screen: white=0-510! | ^paint=510 :: The first paint comes after `510 ms`.",
            "line: 12_files_share_the_line=0-510! | screen: white=0-510! | ^paint=510 ^without=60 :: The total is the same `1020 KB`, but the paint is `450 ms` later than without the hints.",
            "line: 12_files_share_the_line=0-510! | screen: white=0-510! | ^paint=510 ^without=60 :: !!Hints create no bandwidth. If everything is important, nothing is.",
        ]],
    }, "sending|done|delayed|waiting");

    time("q-early-hints", "Server needs 500 ms, CSS 200 ms", {
        without: ["without", [
            "server: work=0-500~ | browser: nothing_yet=0-500~ :: The browser asks for the page. The server will need `500 ms` to build it.",
            "server: builds_the_page=0-200* | browser: waits=0-200~ :: The server reads data and builds the HTML.",
            "server: builds_the_page=0-500* | browser: waits=0-500~ :: The browser can do nothing: it does not even know which files it will need.",
            "server: builds_the_page=0-500+ | browser: waits=0-500~ | ^HTML=500 :: At `500 ms` the HTML arrives. It names `app.css`.",
            "server: builds_the_page=0-500+ | browser: waits=0-500~ CSS=500-600* | ^HTML=500 :: Only now does the CSS start.",
            "server: builds_the_page=0-500+ | browser: waits=0-500~ CSS=500-700+ | ^HTML=500 :: It is complete at `700 ms`.",
            "server: builds_the_page=0-500+ | browser: waits=0-500~ CSS=500-700+ paint=700-750* | ^paint=750 :: With `50 ms` for drawing, the first paint is at `750 ms`.",
            "server: builds_the_page=0-500+ | browser: waits=0-500! CSS=500-700+ paint=700-750+ | ^paint=750 :: The two long waits, `500 ms` and `200 ms`, happen one after the other.",
            "server: builds_the_page=0-500! | browser: waits=0-500! CSS=500-700! paint=700-750+ | ^paint=750 :: !!Two waits in a row: `500 + 200 + 50 = 750 ms`.",
        ]],
        with: ["103 Early Hints", [
            "server: work=0-500~ | browser: nothing_yet=0-500~ :: The same page. This time the server knows before building it that every page needs `app.css`.",
            "server: 103=0-30* :: At once it sends a short answer with status `103`: \"You will need app.css\".",
            "server: 103=0-30+ builds_the_page=30-100* | browser: CSS=30-100* :: The browser starts the CSS at `30 ms`, while the server builds the page.",
            "server: 103=0-30+ builds_the_page=30-230* | browser: CSS=30-230+ :: The CSS is complete at `230 ms`, long before the HTML.",
            "server: 103=0-30+ builds_the_page=30-500* | browser: CSS=30-230+ ready=230-500~ :: It waits in the cache. Nothing can be painted without the HTML.",
            "server: 103=0-30+ builds_the_page=30-500+ | browser: CSS=30-230+ ready=230-500~ paint=500-550* | ^paint=550 :: The real answer, `200`, arrives at `500 ms` and is painted at once.",
            "server: 103=0-30+ builds_the_page=30-500+ | browser: CSS=30-230+ ready=230-500~ paint=500-550+ | ^paint=550 ^without=750 :: `550 ms` instead of `750 ms`: the CSS wait is hidden inside the server wait.",
            "server: 103=0-30+ builds_the_page=30-500? | browser: CSS=30-230+ ready=230-500~ paint=500-550+ | ^paint=550 ^without=750 :: With a fast server (`60 ms`) the same hint would save only `30 ms`. It helps slow pages.",
            "server: 103=0-30+ builds_the_page=30-500+ | browser: CSS=30-230+ paint=500-550+ | ^paint=550 ^without=750 :: !!The saving is never more than the shorter one of the two waits: here `200 ms`.",
        ]],
    }, "running|done|lost time|what if");

    time("wp-swr", "max-age=60, stale-while-revalidate=600", [
        "copy: fresh=0-60+ usable=60-660? | ^now=0 :: A copy is stored. For 60 s it is fresh.",
        "copy: fresh=0-60+ usable=60-660? | ^now=30 :: A visitor at 30 s: the copy is used, no request to the server.",
        "copy: fresh=0-60+ usable=60-660? | server: refresh=200-230* | ^now=200 :: A visitor at 200 s gets the old copy immediately. In the background a new one is loaded.",
        "copy: old=0-230~ fresh=230-290+ usable=290-890? | ^now=240 :: The next visitor already gets the new copy.",
        "copy: old=0-230~ fresh=230-290+ usable=290-890? too_old=890-1000! | ^now=950 :: Nobody comes for a long time. After 660 s the copy is too old, and the next visitor has to wait.",
        "copy: old=0-230~ fresh=230-290+ usable=290-890? too_old=890-1000! :: !!Only the first visitor after a long break waits. Everybody else gets an answer at once.",
    ], "loading|fresh|too old|old, but usable", " s");

    rows("q-stampede", "1000 visitors, no copy", {
        naive: ["Everybody builds", [
            "arrived: 0 | builds: 0 | cache: empty~ :: The copy of the page `/` has just expired. One build takes `2 s`.",
            "arrived: 1* | builds: 1* | cache: empty~ :: The first visitor finds no copy and starts to build.",
            "arrived: 2* | builds: 2! | cache: empty~ :: The second visitor comes before the build is finished. The cache is still empty, so he builds too.",
            "arrived: 200* | builds: 200! | cache: empty~ :: The next ones also find nothing, and also start.",
            "arrived: 1000* | builds: 1000! | cache: empty~ :: 1000 builds run at the same time, all of the same page.",
            "database: 1000_queries! | builds: 1000! | cache: empty~ :: Each build asks the database the same question.",
            "server: overloaded! | builds: 1000! | each_one: 20_s! :: The server is now so slow that no build gets finished in `2 s`.",
            "arrived: 2000! | builds: 2000! | cache: empty~ :: While nothing is finished, new visitors find nothing and add more builds.",
            "builds: 2000! | cache: empty~ :: !!The cache is useless at the very moment when it matters most.",
        ]],
        single: ["One builds", [
            "arrived: 0 | builds: 0 | cache: empty~ :: The same moment: the copy of `/` is gone. Now the server also keeps a list of the work that is running.",
            "arrived: 1* | builds: 1* | running: \"/\"* :: The first one starts to build and stores the promise: \"/ is in progress\".",
            "arrived: 2* | builds: 1 | running: \"/\" | wait_for_it: 1? :: The second one finds that note and waits for the same promise.",
            "arrived: 200* | builds: 1 | running: \"/\" | wait_for_it: 199? :: The others attach themselves too.",
            "arrived: 1000* | builds: 1 | running: \"/\" | wait_for_it: 999? :: Still one build. The server is not overloaded.",
            "builds: 1+ | wait_for_it: 999? | cache: \"/\"+ :: After `2 s` the build is finished, and the result goes into the cache.",
            "builds: 1+ | answers: 1000+ | cache: \"/\"+ | running: :: All waiting visitors get it at once, and the note is removed.",
            "arrived: 1001+ | builds: 1+ | cache: \"/\"+ :: Visitor 1001 finds the copy. No waiting at all.",
            "builds: 1+ | answers: 1000+ :: !!Store the promise, not only the result. Remove it also after an error, or everybody stays stuck.",
        ]],
    }, "now|done|too much|waiting");

    rows("q-swr-phases", "One cache, five visits", [
        "t=0: no_copy* load* | visitor: waits! :: First visit. There is nothing yet, so this visitor waits.",
        "t=30: age_30+ | visitor: price_from_0+ :: 30 s old: fresh.",
        "t=100: age_100? refresh* | visitor: price_from_0+ :: 100 s old: the old price comes immediately, and a refresh starts.",
        "t=110: age_10+ | visitor: price_from_100+ :: The next one gets the new price.",
        "t=2000: age_1900! load* | visitor: waits! :: 1900 s old: too old. This visitor waits.",
        "waited: t=0 t=2000 | immediately: t=30+ t=100+ t=110+ :: !!Age decides: use, use and refresh, or wait.",
    ], "loading|good|waits|old, but usable");

    rows("q-cache-keys", "How many copies of one article?", [
        "requests: /a/42* | keys: /a/42 | hits: 0 :: The first request fills the cache.",
        "requests: ?utm_source=x* | keys: /a/42 ?utm_source=x! | hits: 0 :: The same article, but another URL: a miss.",
        "requests: ?utm_source=y* | keys: /a/42 ?utm_source=x! ?utm_source=y! | hits: 0 :: The next newsletter, the next copy.",
        "requests: /a/42/* ?ref=1* | keys: /a/42 ?utm_source=x! ?utm_source=y! /a/42/! ?ref=1! | hits: 0 :: A slash and a parameter: two more copies.",
        "requests: /a/42* | keys: /a/42 ?utm_source=x! ?utm_source=y! /a/42/! ?ref=1! | hits: 1 :: Six requests, one hit.",
        "requests: 6 | keys: /a/42+ | hits: 5+ :: Clean the key first: one copy, five hits.",
        "keys: 1+ | hits: 83%+ :: !!A bad hit rate is often a problem of the key, not of the lifetime.",
    ], "arrives|good|unnecessary copy");

    seq("wp-dictionary", "An update with a shared dictionary", "Browser|Server", [
        "0>1 GET /app.v1.js :: First visit.",
        "1>0 300 KB + Use-As-Dictionary: /app.*.js :: The server says: keep this file as a dictionary for later versions.",
        "@0 v1 is stored :: The browser remembers v1 and its hash.",
        "0>1 GET /app.v2.js + Available-Dictionary: hash(v1) :: After the release: \"I need v2, and I still have v1.\"",
        "@1 compares v2 with v1 :: 97% are the same.",
        "1>0 6 KB, Content-Encoding: dcz :: Only the difference travels.",
        "@0 v1 + difference = v2 :: The browser puts v2 together.",
        "@0 6 KB instead of 300 KB :: !!Both know the old version, so only the news has to be sent.",
    ], { gap: 520 });

    bars("q-best-level", "Compress + send (ms)", [
        "1:_compress=2* 1:_send=120* :: Level 1: hardly any work, but 24 KB to send.",
        "level_1=122 5:_compress=8* 5:_send=90* :: Level 5: a little more work, 18 KB.",
        "level_1=122 level_5=98+ 11:_compress=180! 11:_send=80* :: Level 11: 16 KB, but 180 ms of work.",
        "level_1=122 level_5=98+ level_11=260! :: Add up both parts: the middle wins.",
        "from_the_cache:_level_11=80+ level_5=90 :: If the result comes from a cache, the work has already been done. Then 11 is best.",
        "level_1=122 level_5=98+ level_11=260! :: !!Per request: a middle level. Once in the build: the highest one.",
    ], "calculating|best|too much work", " ms");

    bars("q-delta", "Bytes for a release with one changed line", [
        "v1_in_the_browser=23489+ :: The visitor already has version 1 of the file: 400 lines, `23489` bytes.",
        "v1_in_the_browser=23489+ v2_on_the_server=23492* :: A release changes one line. Version 2 is `23492` bytes.",
        "send_v2_as_it_is=23492! :: Without compression the whole file travels again.",
        "send_v2_as_it_is=23492 compressed_alone=8737* :: Compressed without help: `8737` bytes. The hash values are hard to compress.",
        "compressed_alone=8737 changed_line=61* :: But the really new part is one line of about 61 characters.",
        "v1_as_dictionary=23489* v2_on_the_server=23492 :: Idea: compress version 2 and use version 1 as the dictionary. Both sides have it.",
        "compressed_alone=8737 with_v1=212+ :: Now only `212` bytes travel. They say: copy from the old file, insert these letters, copy the rest.",
        "v1_in_the_browser=23489 with_v1=212 result=23492+ :: The browser builds exactly version 2 from the old file and the small message.",
        "v1_in_the_browser=23489 with_other_old_version=8737? :: This works only with exactly the same old version. The hash in the request header tells the server which one it is. Otherwise it sends the normal file.",
        "compressed_alone=8737! with_v1=212+ :: !!About 40 times smaller, because the other side already knows almost everything.",
    ], "measured|difference only|too big|fallback", " bytes");

    time("q-flush", "Header after 100 ms, content after 900 ms", {
        buffer: ["compressor collects", [
            "app: header=0-100~ database=100-900~ content=900-1000~ :: The page is streamed: first the header, then, after a slow database query, the content. Compression was just switched on.",
            "app: header=0-100* | screen: white=0-100? :: Your code writes the header.",
            "app: header=0-100+ | compressor: collects=100-200? | screen: white=0-200? :: The compressor takes the bytes and keeps them. More data means more repetitions.",
            "app: header=0-100+ database=100-500* | compressor: collects=100-500? | screen: white=0-500! :: The database works. The header is still inside the compressor.",
            "app: header=0-100+ database=100-900* | compressor: collects=100-900? | screen: white=0-900! :: The visitor sees nothing for `900 ms`.",
            "app: header=0-100+ database=100-900+ content=900-1000* | compressor: collects=100-900? | screen: white=0-900! :: Your code writes the content and ends the answer.",
            "app: header=0-100+ database=100-900+ content=900-1000+ | compressor: collects=100-900? | screen: white=0-900! all=900-1000+ :: Only the end makes the compressor hand out its data. Everything comes at once.",
            "app: header=0-100+ database=100-900+ content=900-1000+ | compressor: collects=100-900! | screen: white=0-900! all=900-1000+ :: Before compression the header was visible after `100 ms`.",
            "app: header=0-100+ database=100-900+ content=900-1000+ | compressor: collects=100-900! | screen: white=0-900! all=900-1000+ :: !!The stream in your code was correct. Something in between held it back.",
        ]],
        flush: ["flush()", [
            "app: header=0-100~ database=100-900~ content=900-1000~ :: The same page and the same compression, with one extra call.",
            "app: header=0-100* | screen: white=0-100? :: Your code writes the header.",
            "app: header=0-100+ | compressor: flush=100-120* | screen: white=0-100? :: Then it calls `flush()`: hand out what you have, now.",
            "app: header=0-100+ database=100-300* | compressor: flush=100-120+ | screen: white=0-120? header=120-300* :: The compressed header is sent. The visitor sees it after about `120 ms`.",
            "app: header=0-100+ database=100-500* | compressor: flush=100-120+ | screen: white=0-120? header=120-500+ :: Meanwhile the database still works. The browser can already load the files that the head names.",
            "app: header=0-100+ database=100-900+ content=900-1000* | compressor: flush=100-120+ | screen: white=0-120? header=120-900+ :: The content is written.",
            "app: header=0-100+ database=100-900+ content=900-1000+ | compressor: flush=100-120+ | screen: white=0-120? header=120-900+ content=900-1000+ :: It reaches the screen as soon as it is ready.",
            "app: header=0-100+ database=100-900+ content=900-1000+ | compressor: flush=100-120? | screen: white=0-120+ header=120-900+ content=900-1000+ :: The price: many small flushes compress worse.",
            "app: header=0-100+ database=100-900+ content=900-1000+ | compressor: flush=100-120+ | screen: white=0-120+ header=120-900+ content=900-1000+ :: !!One flush per meaningful part, and the stream really streams.",
        ]],
    }, "now|done|blocked|held back");

    flow("wp-sw-strategies", "Who is asked first?", "p:Page@0,1 w:Service_Worker@1.45,1 c:Cache@3.1,0.2 n:Network@3.1,1.8", "p>w w>c w>n n>c w>p", {
        cf: ["cache first", [
            "p w c n n>c~ w>p~ :: Strategy 1, cache first. The service worker stands between the page and the network.",
            "p* p>w* w* c n n>c~ w>p~ p=app.3f9a1c.js :: The page asks for `app.3f9a1c.js`.",
            "p w+ w>c* c* n n>c~ w>p~ :: The worker looks into the cache first.",
            "p+ w+ w>c+ c+ w>p+ n~ n>c~ w>n~ c=hit :: Found: the answer goes back at once. The network is not used.",
            "p* p>w* w* c n n>c~ w>p~ p=logo.77b0de.png :: Now a file that is not in the cache yet.",
            "w+ w>c! c! n n>c~ w>p~ c=miss :: The cache has nothing.",
            "w+ c w>n* n* p n>c~ w>p~ :: So the worker loads the file from the network.",
            "p+ w+ n+ n>c* c* w>p* c=stored :: The answer goes to the page, and a copy is stored for next time.",
            "p+ w+ c+ n+ w>p+ n>c+ :: !!For files that never change under their name.",
        ]],
        nf: ["network first", [
            "p w c n n>c~ w>p~ :: Strategy 2, network first, for data that should be fresh.",
            "p* p>w* w* c n n>c~ w>p~ p=my_account :: The page asks for the account.",
            "p w+ w>n* n* c n>c~ w>p~ :: The worker asks the network first. The cache is not read.",
            "p+ w+ w>n+ n+ n>c* c* w>p* :: New data arrives. It goes to the page, and a copy goes into the cache.",
            "p* p>w* w* c+ n n>c~ w>p~ n=offline :: Later the same request, but now there is no connection.",
            "p w+ w>n! n! c n>c~ w>p~ n=offline :: The worker tries the network first and fails.",
            "w+ n! w>n~ n=offline w>c* c* p n>c~ w>p~ :: Only then does it look into the cache.",
            "p+ c+ w+ w>p+ n! n=offline n>c~ w>n~ p=old_data :: The visitor sees the last copy, which is better than an error.",
            "p+ w+ c+ w>p+ n~ w>n~ n>c~ :: !!Fresh if possible, old if necessary. Slow networks still hurt, so add a time limit.",
        ]],
        swr: ["stale-while-revalidate", [
            "p w c n n>c~ w>p~ c=list,_version_1 :: Strategy 3, stale-while-revalidate. The cache holds version 1 of a list.",
            "p* p>w* w* c n n>c~ w>p~ :: The page asks for the list.",
            "w+ w>c* c* w>n* n* p n>c~ w>p~ c=version_1 :: The worker asks the cache and the network at the same time.",
            "p+ w>p* w+ c+ w>c+ n* w>n* n>c~ p=shows_version_1 :: The old copy is shown immediately. Nobody waits for the network.",
            "p w+ c w>n+ n* p=shows_version_1 n=version_2 n>c~ w>p~ :: The request to the network is still running in the background.",
            "p w+ c* n+ n>c* p=shows_version_1 c=version_2 w>p~ :: The new answer replaces the copy for next time.",
            "p* p>w* w+ w>c* c* w>p* p=shows_version_2 c=version_2 n~ n>c~ w>n~ :: On the next request the visitor gets version 2 at once, and the worker checks again.",
            "p+ w+ c+ n+ :: !!Always fast, always one version behind.",
        ]],
    }, { px: 175, legend: "now|done|missing" });

    grid("q-sw-offline", "What does each strategy answer?", [
        "strategy,online,offline,cache afterwards; cache first,?,?,?; network first,?,?,?; stale while reval.,?,?,?; network only,?,?,? :: The cache contains \"old\", the network would answer \"new\".",
        "strategy,online,offline,cache afterwards; cache first,old*,old+,old; network first,?,?,?; stale while reval.,?,?,?; network only,?,?,? :: Cache first: always the copy. The network is not even asked.",
        "strategy,online,offline,cache afterwards; cache first,old,old+,old; network first,new+,old+,old; stale while reval.,?,?,?; network only,?,?,? :: Network first: new if possible, and the copy when offline.",
        "strategy,online,offline,cache afterwards; cache first,old,old+,old; network first,new+,old+,old; stale while reval.,old*,old+,new+; network only,?,?,? :: Stale while revalidate: old now, new next time.",
        "strategy,online,offline,cache afterwards; cache first,old,old+,old; network first,new+,old+,old; stale while reval.,old,old+,new+; network only,new+,error!,old :: Network only: without a network there is an error. Right for a payment.",
        "strategy,online,offline,cache afterwards; cache first,old,old+,old; network first,new+,old+,old; stale while reval.,old,old+,new+; network only,new+,error!,old :: !!There is no best strategy. Ask what is worse for this data: old or missing.",
    ], "speed before freshness|good|error");

    rows("q-sw-stuck", "Which version does the visitor see?", {
        stuck: ["cache first, waiting", [
            "server: v1 | worker: v1+ | cached_HTML: v1+ | visitor: v1+ :: Version 1 everywhere. The worker answers HTML cache first.",
            "server: v2* | worker: v1 | cached_HTML: v1 | visitor: v1 :: A release puts version 2 on the server.",
            "server: v2 | worker: v1 | cached_HTML: v1! | visitor: v1! :: The visitor opens the page. The HTML comes from the cache, so the server is not even asked.",
            "server: v2 | worker: v1 v2_installs* | cached_HTML: v1 | visitor: v1! :: In the background the browser finds the new `sw.js` and installs it.",
            "server: v2 | worker: v1 v2_waits? | cached_HTML: v1 | visitor: v1! :: The new worker may not start yet: an open tab is still controlled by the old one.",
            "server: v2 | worker: v1 v2_waits? | cached_HTML: v1! | visitor: v1! :: The visitor reloads. The tab was never closed, so the old worker still answers, with the old HTML.",
            "server: v2 | worker: v1 v2_waits? | cached_HTML: v1! | visitor: v1! :: Next day: the same. It can go on for days.",
            "server: v2 | worker: v2+ | cached_HTML: v1! | visitor: v1! :: `skipWaiting` alone helps only later: even a new worker first serves what is in the cache.",
            "visits: v1! v1! v1! v1! :: !!HTML from the cache plus a waiting worker: stuck.",
        ]],
        fixed: ["network first for HTML", [
            "server: v1 | worker: v1+ | visitor: v1+ :: Version 1 everywhere. This time the worker asks the network first for HTML.",
            "server: v2* | worker: v1 | visitor: v1 :: A release puts version 2 on the server.",
            "server: v2 | worker: v1* | asks_for_HTML: network* :: The visitor reloads. The old worker passes the request for HTML to the server.",
            "server: v2 | worker: v1 | visitor: v2+ :: The answer is the new HTML.",
            "server: v2 | worker: v1 | files: app.v2.js+ :: The HTML names new files. Their names are not in the old cache, so they come from the network.",
            "server: v2 | worker: v1 v2_waits? | visitor: v2+ :: The new worker may still wait. The visitor sees version 2 anyway.",
            "network: offline! | worker: v1 v2_waits? | visitor: offline_page? :: Without a connection the worker falls back to a stored offline page.",
            "server: v2 | worker: v2+ | old_cache: deleted~ | visitor: v2+ :: When all tabs are closed, the new worker takes over and deletes the old cache.",
            "visits: v1+ v2+ v2+ v2+ :: !!The HTML decides about the version. So ask the server for it, whenever that is possible.",
        ]],
    }, "changes|up to date|old|waiting");

    time("wp-speculation", "From the pointer to the new page", {
        none: ["without", [
            "visitor: moves,_reads=0-600* | network: =0-0~ :: A visitor reads a list and rests the pointer on a product link at `0 ms`. They will click at `600 ms`.",
            "visitor: moves,_reads=0-600* | network: =0-0~ | ^rests=0 :: Without speculation rules the browser does nothing with this hint. These `600 ms` are not used.",
            "visitor: moves,_reads=0-600+ | network: =0-0~ | ^click=600 :: Click. Only now does the browser start.",
            "visitor: moves,_reads=0-600+ | network: HTML=600-900* | ^click=600 :: It asks for the HTML. The server needs about `300 ms`, and the visitor waits.",
            "visitor: moves,_reads=0-600+ | network: HTML=600-900+ files=900-1500* | ^click=600 :: The HTML names CSS, scripts and images. They take another `600 ms`.",
            "visitor: moves,_reads=0-600+ | network: HTML=600-900+ files=900-1500+ | page: LCP=1500-1600* | ^click=600 :: Then the biggest content is painted.",
            "visitor: moves,_reads=0-600+ waits=600-1600! | network: HTML=600-900+ files=900-1500+ | page: LCP=1500-1600+ | ^click=600 :: From the click to the content the visitor waited `1000 ms`.",
            "visitor: moves,_reads=0-600+ waits=600-1600! | network: HTML=600-900+ files=900-1500+ | page: LCP=1500-1600+ | ^click=600 :: !!All loading happens after the click. The time before the click could have been used.",
        ]],
        prefetch: ["prefetch", [
            "visitor: moves,_reads=0-600* | network: =0-0~ | ^rests=0 :: The same link and the same click at `600 ms`, now with a `prefetch` rule.",
            "visitor: moves,_reads=0-600* | network: =0-200? | ^rests=0 :: With `moderate` the browser waits `200 ms`, so that a pointer that only passes by starts nothing.",
            "visitor: moves,_reads=0-600* | network: HTML=200-500* | ^rests=0 :: The pointer is still there: the browser loads the HTML in advance. Nothing on the screen changes.",
            "visitor: moves,_reads=0-600* | network: HTML=200-500+ | ^rests=0 :: At `500 ms` the HTML is stored. Only the HTML: no CSS, no script has started.",
            "visitor: moves,_reads=0-600+ | network: HTML=200-500+ | ^click=600 :: Click: the HTML is already there, so this wait is gone.",
            "visitor: moves,_reads=0-600+ | network: HTML=200-500+ files=600-1200* | ^click=600 :: The other files still have to come.",
            "visitor: moves,_reads=0-600+ | network: HTML=200-500+ files=600-1200+ | page: LCP=1200-1300+ | ^click=600 :: The content is painted `700 ms` after the click instead of `1000 ms`.",
            "visitor: moves,_reads=0-600+ waits=600-1300! | network: HTML=200-500+ files=600-1200+ | page: LCP=1200-1300+ | ^click=600 :: A wrong guess would have cost only one HTML file, a few KB.",
            "visitor: moves,_reads=0-600+ waits=600-1300! | network: HTML=200-500+ files=600-1200+ | page: LCP=1200-1300+ | ^click=600 :: !!Prefetch is cheap and safe: `300 ms` earlier, for a few KB.",
        ]],
        prerender: ["prerender", [
            "visitor: moves,_reads=0-600* | hidden_tab: =0-0~ | ^rests=0 :: The same link, now with a `prerender` rule and `moderate`.",
            "visitor: moves,_reads=0-600* | hidden_tab: HTML=200-500* | ^rests=0 :: After `200 ms` the browser opens the page in an invisible tab.",
            "visitor: moves,_reads=0-600* | hidden_tab: HTML=200-500+ files=500-600* | ^rests=0 :: It loads CSS and images and runs the scripts. Analytics must check `document.prerendering` and wait.",
            "visitor: moves,_reads=0-600+ | hidden_tab: HTML=200-500+ files=500-1100* | ^click=600 :: A quick click at `600 ms`. The hidden page is moved to the front with what it has.",
            "visitor: moves,_reads=0-600+ | hidden_tab: HTML=200-500+ files=500-1100+ | page: LCP=1100-1130+ | ^click=600 :: Something was still missing. LCP is `500 ms` after the click: half of the `1000 ms` without rules.",
            "visitor: moves,_reads=0-1300* | hidden_tab: HTML=200-500+ files=500-1100+ | ^rests=0 :: Now the other case: the visitor reads longer. At `1100 ms` the hidden page is complete and waits.",
            "visitor: moves,_reads=0-1300+ | hidden_tab: HTML=200-500+ files=500-1100+ | page: LCP=1300-1330+ | ^click=1300 :: Click at `1300 ms`: the finished page appears. LCP is close to `0`.",
            "visitor: moves,_reads=0-1300+ | hidden_tab: HTML=200-500+ files=500-1100! | ^no_click=1300 :: The price: with no click, the whole page was loaded for nothing. Chrome keeps only `2` such prerenders from `moderate`.",
            "visitor: moves,_reads=0-1300+ | hidden_tab: HTML=200-500+ files=500-1100+ | page: LCP=1300-1330+ | ^click=1300 :: !!Prerender gives the biggest gain and the biggest waste. Use it where the next click is likely.",
        ]],
    }, "now|done|waiting|delay");

    bars("q-prerender-waste", "Megabytes loaded for nothing, per instant page", [
        "moderate:_prepared=100* :: A page costs `0.9 MB`. With `moderate`, `100` pages are prepared because somebody rested on the link.",
        "moderate:_prepared=100 moderate:_opened=55+ :: `55` of them are opened. These `55` clicks feel instant.",
        "moderate:_prepared=100 moderate:_opened=55+ moderate:_unused=45! :: The other `45` pages are never opened.",
        "moderate:_MB_wasted=40.5! moderate:_opened=55+ :: `45 x 0.9 MB = 40.5 MB` travelled for nothing.",
        "moderate:_MB_wasted_per_instant=0.7+ :: Divide by the successful guesses: `40.5 / 55` = `0.7 MB` of waste per instant page.",
        "moderate:_MB_wasted_per_instant=0.7+ immediate:_prepared=10* :: Now `immediate`: it does not wait for any sign. It prepares the first `10` links of the list, the limit of Chrome.",
        "immediate:_prepared=10 immediate:_opened=0.3? :: On average only `0.3` of these `10` pages are opened: `3%` hits.",
        "immediate:_prepared=10 immediate:_MB_wasted=8.7! :: `(10 - 0.3) x 0.9 MB = 8.7 MB` wasted on every view of the list.",
        "moderate:_MB_wasted_per_instant=0.7+ immediate:_MB_wasted_per_instant=29.1! :: `8.7 / 0.3` = `29.1 MB` per instant page, about `40` times as much as `moderate`.",
        "moderate:_MB_wasted_per_instant=0.7+ immediate:_MB_wasted_per_instant=29.1! :: !!Later guesses are better guesses. Start with `moderate`.",
    ], "counting|useful|waste");

    flow("q-bfcache-blockers", "May the page be frozen?", "p:Leave_page@0,1 u:unload?@1.35,1 n:no-store?@2.7,1 s:Socket?@4.05,1 f:Frozen@5.4,0.2 x:Thrown_away@5.4,1.8", "p>u u>n n>s s>f u>x n>x s>x", [
        "p* u n s f x u>x~ n>x~ s>x~ :: The visitor leaves the page. May it be kept?",
        "p+ p>u* u! u>x* x! n s f n>x~ s>x~ u=yes :: There is an `unload` handler. Firefox on a computer throws the page away. Chrome (from 155) ignores the handler.",
        "p+ p>u+ u+ u>n* n! n>x* x! s f u>x~ s>x~ u=pagehide n=yes :: Fixed. Next: `no-store`. Chrome keeps such a page for a short time, other browsers may refuse.",
        "p+ p>u+ u+ u>n+ n+ n>s* s! s>x* x! f u>x~ n>x~ u=pagehide n=no-cache s=open :: Fixed. The WebSocket is open: Chrome and Safari close it and keep the page, Firefox gives up the page.",
        "p+ p>u+ u+ u>n+ n+ n>s+ s+ s>f* f+ x~ u>x~ n>x~ s>x~ u=pagehide n=no-cache s=on_demand :: The chat now connects only when somebody opens it: the page may be frozen in every browser.",
        "p+ u+ n+ s+ f+ x~ u>x~ n>x~ s>x~ f=back_button:_0_ms :: !!One reason is enough to lose the page, and the reasons differ by browser. Go through the list to the end.",
    ], { px: 145, legend: "checking|ok|blocks" });

    rows("q-bfcache-cart", "Back to page A", [
        "server: cart=0 | page_A: cart=0+ :: Page A shows an empty cart.",
        "server: cart=0 | page_A: frozen~ | page_B: open* :: The visitor goes to B. Page A is frozen exactly as it is.",
        "server: cart=2* | page_A: frozen,_cart=0~ | page_B: +2_items* :: On B two items are added.",
        "server: cart=2 | page_A: cart=0! :: Back: A appears after 0 ms, but with the old number.",
        "server: cart=2 | page_A: pageshow_persisted* refresh_cart* :: `pageshow` says: this page was frozen. Ask for the cart again.",
        "server: cart=2 | page_A: cart=2+ :: !!Keep the instant page and refresh only what may be old.",
    ], "changes|right|old");

    time("wp-streaming", "600 ms of work in the database", {
        once: ["At once", [
            "server: database=0-0~ | network: =0-0~ | screen: white=0-30! :: A visitor asks for a page. The server needs `600 ms` in the database. The screen is white.",
            "server: database=0-600* | screen: white=0-600! :: The server waits for the database and sends not one byte.",
            "server: database=0-600+ | network: HTML=600-640* | screen: white=0-640! :: At `600 ms` it builds the complete page and sends it in one piece.",
            "server: database=0-600+ | network: HTML=600-640+ | screen: white=0-640! | ^TTFB=600 :: The first byte arrived only now. The TTFB contains the whole database time.",
            "server: database=0-600+ | network: HTML=600-640+ CSS=640-790* | screen: white=0-790! :: Only now does the browser read the head and find the CSS.",
            "server: database=0-600+ | network: HTML=600-640+ CSS=640-790+ | screen: white=0-790! everything=790-1000+ | ^first_picture=790 :: The CSS is there. Header and content appear together at `790 ms`.",
            "server: database=0-600+ | network: HTML=600-640+ CSS=640-790+ | screen: white=0-790! everything=790-1000+ :: The waits stand in a row: database, then HTML, then CSS.",
            "server: database=0-600+ | network: HTML=600-640+ CSS=640-790+ | screen: white=0-790! everything=790-1000+ :: !!Sending at once means that the browser idles while the server works.",
        ]],
        stream: ["Streaming", [
            "server: database=0-0~ | network: =0-0~ | screen: white=0-30! :: The same request and the same `600 ms` in the database. The server now sends the page in pieces.",
            "server: database=0-600* | network: head=10-30* | screen: white=0-30! :: The head is the same for everybody, so it goes out at once.",
            "server: database=0-600* | network: head=10-30+ CSS=30-180* | screen: white=0-180! :: The browser finds the stylesheet in the head and loads it during the database wait.",
            "server: database=0-600* | network: head=10-30+ CSS=30-180+ | screen: white=0-180! header=180-640* | ^first_picture=180 :: The header is visible at `180 ms`. The database is still working.",
            "server: database=0-600+ | network: head=10-30+ CSS=30-180+ | screen: white=0-180! header=180-640* :: The database is ready at `600 ms`.",
            "server: database=0-600+ | network: head=10-30+ CSS=30-180+ rest=600-640* | screen: white=0-180! header=180-640+ :: The rest of the HTML follows on the same response.",
            "server: database=0-600+ | network: head=10-30+ CSS=30-180+ rest=600-640+ | screen: white=0-180! header=180-640+ everything=640-1000+ | ^content=640 :: The content appears at `640 ms`, because the CSS is already there.",
            "server: database=0-600+ | network: head=10-30+ CSS=30-180+ rest=600-640+ | screen: white=0-180! header=180-640+ everything=640-1000+ | ^status_sent=10 :: One limit: the status code left with the first byte. A 404 or a redirect must be decided before that.",
            "server: database=0-600+ | network: head=10-30+ CSS=30-180+ rest=600-640+ | screen: white=0-180! header=180-640+ everything=640-1000+ :: !!The first picture is `610 ms` earlier and the content `150 ms`, with the same database.",
        ]],
    }, "running|done|nothing to see");

    time("q-parallel-queries", "Four queries for one page", {
        seq: ["one after the other", [
            "queries: =0-0~ :: The page needs `user` (80 ms), `products` (220 ms), `prices` (150 ms, needs the products) and `reviews` (170 ms).",
            "queries: user=0-80* :: `await` for the user. Nothing else starts.",
            "queries: user=0-80+ products=80-300* :: Then the products, although they never needed the user.",
            "queries: user=0-80+ products=80-300+ prices=300-450* :: Then the prices. This wait is right: they need the products.",
            "queries: user=0-80+ products=80-300+ prices=300-450+ reviews=450-620* :: Then the reviews, which needed nobody and waited `450 ms`.",
            "queries: user=0-80+ products=80-300+ prices=300-450+ reviews=450-620+ | ^ready=620 :: The page is ready at `620 ms`.",
            "queries: user=0-80+ products=80-300+ prices=300-450+ reviews=450-620+ | ^ready=620 :: `80 + 220 + 150 + 170 = 620`: every query adds its full time.",
            "queries: user=0-80! products=80-300+ prices=300-450+ reviews=450-620! | ^ready=620 :: !!One `await` after the other gives the sum of everything. Check which step really needs the one before.",
        ]],
        par: ["start what can start", [
            "user: =0-0~ | products: =0-0~ | reviews: =0-0~ | prices: =0-0~ :: Draw who needs whom. Only one arrow: `products` -> `prices`.",
            "user: =0-80* | products: =0-220* | reviews: =0-170* :: Three queries need nobody. They start together at `0 ms`.",
            "user: =0-80+ | products: =0-220* | reviews: =0-170* :: `user` is ready at `80 ms`. Nobody waits for it.",
            "user: =0-80+ | products: =0-220* | reviews: =0-170+ | prices: waits=0-220~ :: `reviews` is ready at `170 ms`. `prices` still needs the products.",
            "user: =0-80+ | products: =0-220+ | reviews: =0-170+ | prices: waits=0-220~ :: At `220 ms` the products arrive.",
            "user: =0-80+ | products: =0-220+ | reviews: =0-170+ | prices: waits=0-220~ load=220-370* :: `prices` starts immediately, chained with `products.then(...)`.",
            "user: =0-80+ | products: =0-220+ | reviews: =0-170+ | prices: waits=0-220~ load=220-370+ | ^ready=370 :: All four are there at `370 ms` instead of `620 ms`.",
            "user: =0-80~ | products: =0-220* | reviews: =0-170~ | prices: waits=0-220~ load=220-370* | ^ready=370 :: The longest path is `products` -> `prices`: `220 + 150`. A faster `user` or `reviews` changes nothing.",
            "user: =0-80+ | products: =0-220+ | reviews: =0-170+ | prices: waits=0-220~ load=220-370+ | ^ready=370 :: !!The time is the longest path, not the sum. To get faster, shorten this path. The price: the database gets several queries at once.",
        ]],
    }, "running|done");

    bars("q-n-plus-one", "Time for the queries (1.5 ms each)", [
        "list_query=1.5* :: One query fetches the list of orders: `1.5 ms`.",
        "list_query=1.5+ 10_customers=15* :: Then the loop asks for the customer of each order. With `10` orders that is `10` more queries.",
        "10_orders=16.5+ :: `1 + 10 = 11` queries, `16.5 ms`. In development nobody notices.",
        "10_orders=16.5+ 200_orders=301.5! :: The customer grows to `200` orders: `201` queries, `301.5 ms`.",
        "10_orders=16.5+ 200_orders=301.5! 2000_orders=3001.5! :: A large customer: `2001` queries, `3 s`. The code did not change, only the data.",
        "collect_ids=0+ 2000_orders=3001.5! :: The fix: first walk through the orders and collect the customer IDs in a `Set`. That needs no query.",
        "list_query=1.5+ customers_IN_(ids)=1.5* 2000_orders=3001.5! :: Then ask once: `WHERE id IN (...)`. A `Map` from ID to name connects the results in the code.",
        "collected:_10=3+ collected:_200=3+ collected:_2000=3+ :: There are always `2` queries, about `3 ms`. A longer ID list makes the second one only a little slower.",
        "loop:_2000=3001.5! collected:_2000=3+ :: For `2000` orders: about `1000` times faster. A `JOIN` does the same inside the database.",
        "loop:_2000=3001.5! collected:_2000=3+ :: !!A query inside a loop is a bug that waits for growth.",
    ], "now|fine|too slow", " ms");

    time("q-time-limit", "Page with recommendations", {
        no: ["without a limit", [
            "page: basics=0-150* | tips: =0-0~ :: The page itself needs `150 ms`. It also asks a recommendations service.",
            "page: basics=0-150* | tips: =0-60* :: A normal day: the tips come after `60 ms`.",
            "page: basics=0-150+ | tips: =0-60+ | ^done=150 :: The page is ready after `150 ms`. The service is not visible at all.",
            "page: basics=0-150* | tips: hangs=0-1000! :: A bad day, `2%` of the calls: the service needs `5 s`. The bar goes on far beyond this picture.",
            "page: basics=0-150+ waits=150-1000! | tips: hangs=0-1000! :: At `150 ms` everything important is ready, but `await` holds the page back.",
            "page: basics=0-150+ waits=150-1000! | tips: hangs=0-1000! | ^ready_at=150 :: The visitor sees nothing, although the products were ready long ago.",
            "page: basics=0-150+ waits=150-1000! | tips: hangs=0-1000! :: The whole page waits `5 s` for something that nobody came for.",
            "page: basics=0-150+ waits=150-1000! | tips: hangs=0-1000! :: !!Without a time limit your page is as slow as its slowest guest.",
        ]],
        yes: ["limit 100 ms", [
            "page: basics=0-150* | tips: =0-0~ | ^limit=100 :: Now the call races against a clock of `100 ms`. The plan B is a fixed list of bestsellers.",
            "page: basics=0-150* | tips: =0-60+ | ^limit=100 :: A normal day: the tips come after `60 ms`, before the limit. Nothing changes.",
            "page: basics=0-150* | tips: hangs=0-100? | ^limit=100 :: The same bad day: at `100 ms` there is still no answer.",
            "page: basics=0-150* | tips: hangs=0-100? stop=100-120! | ^limit=100 :: The clock wins. With `Promise.race` alone the slow call runs on. `AbortSignal.timeout(100)` also ends the request.",
            "page: basics=0-150* | tips: hangs=0-100? bestsellers=100-160* | ^limit=100 :: Plan B: take the bestsellers.",
            "page: basics=0-150+ | tips: hangs=0-100? bestsellers=100-160* | ^limit=100 :: The page itself is ready at `150 ms`.",
            "page: basics=0-150+ | tips: hangs=0-100? bestsellers=100-160+ | ^done=160 :: The page is complete at `160 ms` instead of `5000 ms`.",
            "page: basics=0-150+ | tips: hangs=0-100? bestsellers=100-160+ | ^done=160 :: !!A limit and a plan B turn a failure into a detail.",
        ]],
    }, "running|done|blocked|uncertain");

    flow("wp-pipeline", "Three changes on their way to the screen", "j:JS/CSS@0,0.8 s:Style@1.15,0.8 l:Layout@2.3,0.8 p:Paint@3.45,0.8 c:Composite@4.6,0.8", "j>s s>l l>p p>c", {
        width: ["width", [
            "j s l p c :: The pipeline: a change enters at the left and triggers everything after it.",
            "j* s l p c j=width:_400px :: Your code changes the `width` of one box.",
            "j+ j>s* s* l p c :: Style: which rules apply to this element now?",
            "j+ s+ s>l* l* p c :: Layout: how wide is the box now, and where does it stand?",
            "j+ s+ l* p c l=neighbours_too :: A new size moves the neighbours, so their positions are calculated too.",
            "j+ s+ l+ l>p* p* c p=write_drawing_list :: Paint: what has changed must be drawn again.",
            "j+ s+ l+ p+ p>c* c* c=GPU :: Composite: the layers are turned into pixels and put together.",
            "j+ s+ l! p! c+ l=expensive p=expensive :: Layout and paint did work for the box and for its neighbours.",
            "j+ s+ l! p! c+ :: !!A change of size goes through all steps. Avoid it in every frame.",
        ]],
        color: ["color", [
            "j s l p c :: The same pipeline. This change does not touch any size.",
            "j* s l p c j=color:_red :: Your code changes the text `color`.",
            "j+ j>s* s* l p c :: Style is calculated for the element.",
            "j+ s+ s>l~ l~ p c l=nothing_moves :: Nobody changes size or position. Layout is skipped.",
            "j+ s+ l~ s>l~ l>p~ p* c :: Paint: the text must be drawn again, in red.",
            "j+ s+ l~ s>l~ l>p~ p! c p=large_shadow :: The cost depends on the area and on the effects. A large soft shadow is expensive to draw.",
            "j+ s+ l~ s>l~ l>p~ p+ p>c* c* :: Then the layers are put together.",
            "j+ s+ l~ p+ c+ s>l~ l>p~ :: !!Cheaper than a size change, because layout is skipped. Paint is still paid.",
        ]],
        transform: ["transform", [
            "j s l p c :: The box is already on its own layer, a finished picture.",
            "j* s l p c j=translateX(200px) :: Your code moves the box with `transform`.",
            "j+ j>s* s* l p c :: Style is calculated.",
            "j+ s+ s>l~ l~ p c l=no_neighbour_moves :: The space of the box in the page stays the same. Layout is skipped.",
            "j+ s+ l~ p~ s>l~ l>p~ p=same_pixels :: No pixel inside the layer changes. Paint is skipped.",
            "j+ s+ l~ p~ s>l~ l>p~ p>c* c* c=move_the_layer :: The compositor only draws the finished layer `200px` to the right.",
            "j+ s+ l~ p~ s>l~ l>p~ p>c+ c+ :: Compare with `width`: two expensive steps are gone.",
            "j+ s+ l~ p~ s>l~ l>p~ p>c+ c+ :: !!The later a change enters, the cheaper it is.",
        ]],
    }, { px: 140, legend: "now|done|expensive" });

    grid("q-which-steps", "Which steps does a change need?", [
        "change,moves others?,new pixels?,entry; font-size,?,?,?; background,?,?,?; opacity,?,?,?; box-shadow,?,?,? :: Two questions for each property.",
        "change,moves others?,new pixels?,entry; font-size,yes*,yes,layout!; background,?,?,?; opacity,?,?,?; box-shadow,?,?,? :: Larger text needs more space: layout.",
        "change,moves others?,new pixels?,entry; font-size,yes,yes,layout!; background,no,yes*,paint; opacity,?,?,?; box-shadow,?,?,? :: A new background moves nobody, but the pixels are different.",
        "change,moves others?,new pixels?,entry; font-size,yes,yes,layout!; background,no,yes,paint; opacity,no*,no*,composite+; box-shadow,?,?,? :: Opacity only mixes finished pictures.",
        "change,moves others?,new pixels?,entry; font-size,yes,yes,layout!; background,no,yes,paint; opacity,no,no,composite+; box-shadow,no,yes*,paint :: A shadow takes no space, but it has to be drawn.",
        "change,moves others?,new pixels?,entry; font-size,yes,yes,layout!; background,no,yes,paint; opacity,no,no,composite+; box-shadow,no,yes,paint :: !!Two questions replace a long table.",
    ], "answer|cheap|expensive");

    bars("q-layer-memory", "Memory for the layers (MB)", [
        "1_card,_density_1=0.6 :: 360 x 420 pixels with 4 bytes: 0.6 MB.",
        "1_card,_density_1=0.6 1_card,_density_3=5.4* :: On the phone each CSS pixel has nine real ones: 5.4 MB.",
        "1_card,_density_3=5.4 20_cards=109! :: Twenty cards near the screen: 109 MB.",
        "1_card,_density_3=5.4 20_cards=109! 120_cards=653! :: All 120: 653 MB. The browser throws layers away and paints them again and again.",
        "only_the_moving_one=5.4+ 120_cards=653! :: Better: `will-change` only for the card that moves right now.",
        "only_the_moving_one=5.4+ 120_cards=653! :: !!A layer is a photo in the memory. Take few of them.",
    ], "calculating|good|too much", " MB");

    time("q-shadow-fade", "Hover effect, frame by frame", {
        shadow: ["animate box-shadow", [
            "main: =0-0~ | ^hover=0 :: The pointer enters the card. The shadow grows over `0.3 s`, that is `18` frames of `16.7 ms`.",
            "main: 5=0-5* | ^frame_2=17 :: Frame 1: the shadow is a little darker. It must be painted, about `5 ms`.",
            "main: 5=0-5+ 5=17-22* | ^frame_3=33 :: Frame 2: the values changed again, so the soft edges are painted again.",
            "main: 5=0-5+ 5=17-22+ 5=33-38* | ^frame_4=50 :: Frame 3: again. Nothing from the last frame can be reused.",
            "main: 5=0-5+ 5=17-22+ 5=33-38+ 5=50-55* 5=67-72* 5=83-88* :: It goes on like this in every frame.",
            "main: 5=0-5! 5=17-22! 5=33-38! 5=50-55! 5=67-72! 5=83-88! :: In total `18` paints x `5 ms` = `90 ms` of work in `0.3 s`.",
            "main: 5=0-5! 5=17-22! other_work=23-52! 5=55-60! 5=67-72! 5=83-88! :: If other work comes in the same frame, the paint is late and the animation stutters.",
            "main: 5=0-5! 5=17-22! 5=33-38! 5=50-55! 5=67-72! 5=83-88! :: !!The expensive picture is drawn again in every frame.",
        ]],
        opacity: ["fade a finished one", [
            "main: =0-0~ | compositor: =0-0~ :: The strong shadow sits on a `::after` element with `opacity: 0`.",
            "main: paint_once=0-9* | compositor: =0-0~ :: The shadow picture is painted once, on its own layer.",
            "main: paint_once=0-9+ | compositor: =9-12~ | ^hover=12 :: On hover only `opacity` starts to change.",
            "main: paint_once=0-9+ | compositor: mix=17-19* :: Frame 1: the compositor mixes the finished shadow a little into the picture. No paint.",
            "main: paint_once=0-9+ | compositor: mix=17-19+ mix=33-35* :: Frame 2: the same two pictures, with a bit more shadow.",
            "main: paint_once=0-9+ | compositor: mix=17-19+ mix=33-35+ mix=50-52* mix=67-69* mix=83-85* :: All `18` frames are cheap mixing. The main thread stays free.",
            "main: paint_once=0-9+ other_work=23-55* | compositor: mix=17-19+ mix=33-35+ mix=50-52+ mix=67-69+ mix=83-85+ :: Other work on the main thread does not stop the fade, because the compositor runs on its own thread.",
            "main: paint_once=0-9+ | compositor: mix=17-19+ mix=33-35+ mix=50-52+ mix=67-69+ mix=83-85+ :: The price: a bit more CSS and one more layer. For a small, hard shadow it is not worth it.",
            "main: paint_once=0-9+ | compositor: mix=17-19+ mix=33-35+ mix=50-52+ mix=67-69+ mix=83-85+ :: !!One paint instead of `18`. Prepare the picture, then fade it.",
        ]],
    }, "now|done|expensive");

    rows("wp-thrashing", "Three cards: read the height, write the height", {
        mixed: ["mixed", [
            "code: empty~ | layout: valid+ | forced: 0 :: A loop over three cards: read the height, then write it. The last layout is still valid.",
            "code: read_1* | layout: valid+ | forced: 0 :: Card 1: the layout is valid, so reading is free.",
            "code: read_1 write_1* | layout: dirty! | forced: 0 :: Writing makes the layout dirty. The browser waits with the calculation.",
            "code: read_1 write_1 read_2* | layout: calculate_everything! | forced: 1! :: Card 2: reading needs a valid layout, so the browser must calculate now.",
            "code: read_1 write_1 read_2 write_2* | layout: dirty! | forced: 1! :: The next write makes it dirty again.",
            "code: read_1 write_1 read_2 write_2 read_3* | layout: calculate_everything! | forced: 2! :: Card 3: calculate again.",
            "code: read_1 write_1 read_2 write_2 read_3 write_3* | layout: dirty! | forced: 2! :: Dirty once more. Before the paint comes one more layout: `3` in total.",
            "forced: 2! | with_500_cards: 499! :: With `500` cards there are `499` forced layouts, and each one gets slower as the list grows.",
            "code: R W R W R W | forced: 2! :: !!Each write destroys what the next read needs.",
        ]],
        batched: ["separate phases", [
            "code: empty~ | layout: valid+ | forced: 0 :: The same three cards, in two loops.",
            "code: read_1* | layout: valid+ | forced: 0 :: First phase: only reading.",
            "code: read_1 read_2* | layout: valid+ | forced: 0 :: Reading does not make anything dirty.",
            "code: read_1 read_2 read_3* | layout: valid+ | forced: 0 :: All three heights are now in variables.",
            "code: read_1 read_2 read_3 write_1* | layout: dirty? | forced: 0 :: Second phase: only writing. The first write makes the layout dirty.",
            "code: read_1 read_2 read_3 write_1 write_2* write_3* | layout: dirty? | forced: 0 :: It stays dirty, but nobody asks for it.",
            "code: read_1 read_2 read_3 write_1 write_2 write_3 | layout: once,_before_the_paint+ | forced: 0+ :: The browser calculates once, before the paint.",
            "forced: 0+ | with_500_cards: 1_layout+ :: With `500` cards it is still one layout.",
            "code: R R R W W W | forced: 0+ :: !!Read everything, then write everything: one layout, no matter how many cards there are.",
        ]],
    }, "now|good|forced|dirty");

    bars("q-equal-heights", "Layouts for 500 cards", [
        "mixed=100* :: After 100 cards: about 100 forced layouts.",
        "mixed=300* :: After 300 cards: 300.",
        "mixed=500! :: At the end about 500, and each one calculates the whole list.",
        "mixed=500! two_phases=2+ :: In two phases: one layout before the reading and one after the writing.",
        "mixed=500! two_phases=2+ CSS_grid=1+ :: With CSS Grid there is only the normal one.",
        "mixed=500! two_phases=2+ CSS_grid=1+ :: !!The best measurement is the one that you do not need.",
    ], "counting|good|thrashing");

    rows("q-read-write-queue", "Three widgets and one scheduler", [
        "calls: A* B C | reads: read_A* | writes: empty~ :: Widget A registers its read.",
        "calls: A B* C* | reads: read_A read_B* read_C* | writes: empty~ :: B and C do the same. Nothing has run yet.",
        "phase: 1_reads* | reads: read_A+ read_B? read_C? | writes: write_A* :: Phase 1: A measures, and registers its write.",
        "phase: 1_reads* | reads: read_A+ read_B+ read_C+ | writes: write_A write_B* write_C* :: B and C measure. The layout is still valid.",
        "phase: 2_writes* | reads: done+ | writes: write_A+ write_B+ write_C+ :: Phase 2: all writes.",
        "order: RA RB RC WA WB WC | forced: 0+ :: !!The widgets do not know each other, and still nobody disturbs anybody.",
    ], "now|done|problem|waiting");

    rows("q-scroll-reads", "One scroll event, three versions of the code", {
        now: ["as it is", [
            "code: empty~ | layout: valid+ | forced: 0 :: A scroll event starts. The layout of the last frame is still valid.",
            "code: read_scrollY* | layout: valid+ | forced: 0 :: Reading `scrollY` is free now.",
            "code: read_scrollY write_class* | layout: dirty! | forced: 0 :: The class can change the height of the header. The layout is dirty.",
            "code: read_scrollY write_class read_scrollY* | layout: calculate_now! | forced: 1! :: The second `scrollY` needs a valid layout: the browser must calculate at once.",
            "code: read_scrollY write_class read_scrollY read_scrollHeight* | layout: valid+ | forced: 1! :: `scrollHeight` comes directly after it and is free.",
            "code: read_scrollY write_class read_scrollY read_scrollHeight write_width* | layout: dirty? | forced: 1! :: The last write is harmless.",
            "forced: 60_per_second! :: While the visitor scrolls, this happens in every event, about `60` times per second.",
            "measured: 30_calls=267_ms! :: In Chrome, on a page with `1500` paragraphs, `30` calls took `267 ms`.",
            "forced: 60_per_second! :: !!One write between two reads is enough for a forced layout in every event.",
        ]],
        cached: ["scrollHeight cached", [
            "code: empty~ | cached: scrollHeight+ :: The usual advice: keep `scrollHeight` in a variable.",
            "code: read_scrollY* | layout: valid+ | forced: 0 :: The first read is free.",
            "code: read_scrollY write_class* | layout: dirty! | forced: 0 :: Writing makes the layout dirty, as before.",
            "code: read_scrollY write_class read_scrollY* | layout: calculate_now! | forced: 1! :: `scrollY` is a read too. The forced layout is still there.",
            "code: read_scrollY write_class read_scrollY write_width* | layout: dirty? | forced: 1! :: The last write follows.",
            "forced: 60_per_second! :: Still `60` forced layouts per second.",
            "measured: as_it_is=267_ms! cached=245_ms! :: Measured: `245 ms` instead of `267 ms`. Almost nothing is won.",
            "forced: 60_per_second! :: !!The list of dangerous reads is longer than most people think. `scrollY` is on it.",
        ]],
        first: ["all reads first", [
            "code: empty~ | layout: valid+ | forced: 0 :: The same four accesses. Only the order changes.",
            "code: read_scrollY* | layout: valid+ | forced: 0 :: Read `scrollY` into a variable.",
            "code: read_scrollY read_scrollHeight* | layout: valid+ | forced: 0 :: Read `scrollHeight` too. Both are free.",
            "code: read_scrollY read_scrollHeight write_class* | layout: dirty? | forced: 0 :: Then the first write.",
            "code: read_scrollY read_scrollHeight write_class write_width* | layout: dirty? | forced: 0 :: And the second one. Nobody asks for the layout any more.",
            "forced: 0+ | normal_layout: 1,_before_the_paint+ :: The browser calculates once, at its normal time.",
            "measured: as_it_is=267_ms! all_reads_first=4_ms+ :: Measured: `4 ms` instead of `267 ms` for `30` calls.",
            "order: read read write write | forced: 0+ :: !!All reads first, then all writes. No forced layout.",
        ]],
    }, "now|good|forced|dirty");

    rows("wp-virtual-list", "10 000 rows, a window for 5", [
        "created: 0+ 1+ 2+ 3+ 4+ 5? 6? | not_created: 7~ 8~ ...~ 9999~ :: Start: five visible rows and two spare ones. The rest does not exist.",
        "scroll: 1_row* | created: 0? 1+ 2+ 3+ 4+ 5+ 6? | not_created: 7~ 8~ ...~ :: Scroll one row: row 5 is already there.",
        "scroll: 3_rows* | created: 1? 2? 3+ 4+ 5+ 6+ 7+ 8? 9? | removed: 0! :: Row 0 is far enough away and is removed, 8 and 9 are new.",
        "scroll: 2000_rows* | created: 1998? 1999? 2000+ 2001+ 2002+ 2003+ 2004+ 2005? 2006? :: Jump to the middle: again only a handful of rows.",
        "elements: 9+ | box_height: 400_000_px | shifted_by: 1998_x_40_px :: The box has the full height, so the scroll bar is right. The rows are moved to their place.",
        "elements: 9+ | instead_of: 10_000! :: !!The work depends on the size of the window, not on the length of the list.",
    ], "scrolling|visible|removed / avoided|spare rows");

    rows("q-visible-range", "From scrollTop to row numbers", [
        "scrollTop: 80_000* | row_height: 40 | window: 600 :: The visitor has scrolled down 80 000 px.",
        "first_visible: 80_000_/_40_=_2000* :: Dividing gives the row at the upper edge.",
        "first_visible: 2000+ | last_visible: 80_600_/_40_=_2015* :: The same for the lower edge.",
        "first: 2000_-_5_=_1995* | last: 2015_+_5_=_2020* :: Add five rows of margin above and below.",
        "first: 1995+ | last: 2020+ | limits: 0_..._10_000+ :: Check the limits, important at the start and at the end.",
        "rows: 25+ | shift: 1995_x_40_=_79_800_px+ :: !!Two divisions per scroll event. That is why it stays smooth.",
    ], "calculating|done");

    rows("q-variable-rows", "Which row is at 300 px?", [
        "heights: 40 120 60 40 200 40 80 40 :: The heights are different, so you cannot divide.",
        "starts: 0 40* 160* 220* 260* 460* 500* 580* :: Add them up once: now you know where each row starts.",
        "starts: 0 40 160 220 260* 460 500 580 | question: 260_<=_300?+ :: Look in the middle: row 4 starts at 260. That fits, so go on to the right.",
        "starts: 0~ 40~ 160~ 220~ 260 460 500* 580 | question: 500_<=_300?! :: Middle of the rest: 500 is too far.",
        "starts: 0~ 40~ 160~ 220~ 260 460* 500~ 580~ | question: 460_<=_300?! :: 460 is also too far.",
        "starts: 260+ | row: 4+ :: Row 4 starts at 260 and goes to 460. So 300 is inside.",
        "row: 4+ | steps: 3 :: !!Three steps for 8 rows, 14 steps for 10 000.",
    ], "looking|fits|too far");

    rows("q-which-containment", "Three pages, three tools", [
        "A:_handbook: ? | B:_log: ? | C:_dashboard: ? :: Ask for each page: what causes the work?",
        "A:_handbook: much_content* must_be_searchable* | B:_log: ? | C:_dashboard: ? :: A: everything must exist, but not everything must be rendered.",
        "A:_handbook: content-visibility:_auto+ | B:_log: 200_000_lines* | C:_dashboard: ? :: So let the browser skip it. B has more lines than any page can hold.",
        "A:_handbook: content-visibility:_auto+ | B:_log: virtual_list+ | C:_dashboard: clock_moves_everything* :: B: create only what is visible. C: a small change with a large effect.",
        "A:_handbook: content-visibility:_auto+ | B:_log: virtual_list+ | C:_dashboard: contain:_content+ :: C: a fence around the clock.",
        "tools: skip+ do_not_create+ limit+ :: !!Name the cause first. The tool then follows by itself.",
    ], "looking|solution");

    rows("wp-event-loop", "One turn after the other", [
        "tasks: script* timer click | microtasks: empty~ | screen: old :: The loop takes one task: the script.",
        "tasks: timer click | microtasks: then_1* then_2* | screen: old :: The script has ended and leaves two microtasks.",
        "tasks: timer click | microtasks: then_2* then_3* | screen: old :: The first one runs and creates another one. This one also runs now.",
        "tasks: timer click | microtasks: empty+ | screen: old :: Only when the queue is empty does it go on.",
        "tasks: timer click | microtasks: empty+ | screen: rAF* layout* paint* :: A frame is due: `requestAnimationFrame`, layout, paint.",
        "tasks: click* timer? | microtasks: empty~ | screen: new+ :: Next turn: one task. The browser may prefer the click.",
        "tasks: timer | microtasks: empty~ | screen: new+ :: !!One task, all microtasks, perhaps a paint. Pauses exist only between tasks.",
    ], "now|done|blocked|waiting");

    rows("q-micro-vs-yield", "A click waits during a loop of four steps", {
        micro: ["await Promise.resolve()", [
            "loop: 1* 2 3 4 | click: waits? :: The loop starts. A click arrives.",
            "loop: 1+ 2* 3 4 | click: waits? :: `await` creates a microtask. It runs before everything else.",
            "loop: 1+ 2+ 3* 4 | click: waits? :: Again a microtask.",
            "loop: 1+ 2+ 3+ 4* | click: waits? :: And again.",
            "loop: 1+ 2+ 3+ 4+ | click: now! :: The click gets its turn only after the whole loop.",
            "order: 1 2 3 4 CLICK! :: !!Microtasks are part of the same turn. This is no pause.",
        ]],
        yield: ["scheduler.yield()", [
            "loop: 1* 2 3 4 | click: waits? :: The same start.",
            "loop: 1+ pause* 2 3 4 | click: waits? :: A real pause: the turn ends.",
            "loop: 1+ 2 3 4 | click: now+ :: The browser takes the click first.",
            "loop: 1+ 2* 3 4 | click: done+ :: Then the loop goes on.",
            "loop: 1+ 2+ 3+ 4+ | click: done+ :: All steps are finished.",
            "order: 1 CLICK 2 3 4 :: !!The click waits for one step, not for four.",
        ]],
    }, "running|done|too late|waiting");

    time("q-cancel-search", "Three searches, only the last one counts", {
        all: ["finish everything", [
            "typing: s=0-10* | main: =0-0~ :: The visitor types `sho`, one letter every `100 ms`. Each search needs `300 ms`.",
            "typing: s=0-10+ | main: s=0-300* :: The first letter starts the search for \"s\".",
            "typing: s=0-10+ h=100-110? | main: s=0-300* :: `h` is typed, but the main thread is busy. The letter waits.",
            "typing: s=0-10+ h=100-110? o=200-210? | main: s=0-300* :: `o` waits too. The input field looks frozen.",
            "typing: s=0-10+ h=100-110+ o=200-210+ | main: s=0-300! sh=300-600* :: Then comes the search for \"sh\", which nobody needs any more.",
            "typing: s=0-10+ h=100-110+ o=200-210+ | main: s=0-300! sh=300-600! sho=600-900* :: Only now does the search for \"sho\" start.",
            "typing: s=0-10+ h=100-110+ o=200-210+ | main: s=0-300! sh=300-600! sho=600-900+ | ^result=900 :: The right result appears at `900 ms`.",
            "typing: s=0-10+ h=100-110+ o=200-210+ | main: s=0-300! sh=300-600! sho=600-900+ | ^result=900 :: !!`600` of `900 ms` were wasted on old searches, and typing was blocked.",
        ]],
        cancel: ["pieces + cancel", [
            "typing: s=0-10* | main: =0-0~ :: The same typing. Now a search runs in pieces of `50 ms` and pauses after each.",
            "typing: s=0-10+ | main: s=0-50* :: Piece 1 of the search for \"s\".",
            "typing: s=0-10+ h=100-110? | main: s=0-50+ s=52-102* :: `h` arrives during piece 2. It waits only until the piece ends.",
            "typing: s=0-10+ h=100-110+ | main: s=0-102! sh=110-160* :: At the pause the browser takes the letter and calls `controller.abort()`. The old search stops.",
            "typing: s=0-10+ h=100-110+ o=200-210? | main: s=0-102! sh=110-210* :: `o` arrives during the second piece of \"sh\".",
            "typing: s=0-10+ h=100-110+ o=200-210+ | main: s=0-102! sh=110-210! sho=212-262* :: \"sh\" is cancelled in the same way, and \"sho\" starts.",
            "typing: s=0-10+ h=100-110+ o=200-210+ | main: s=0-102! sh=110-210! sho=212-512* :: No new letter comes, so \"sho\" runs through all its pieces.",
            "typing: s=0-10+ h=100-110+ o=200-210+ | main: s=0-102! sh=110-210! sho=212-512+ | ^result=512 :: The result appears at `512 ms` instead of `900 ms`.",
            "typing: s=0-10+ h=100-110+ o=200-210+ | main: s=0-102! sh=110-210! sho=212-512+ | ^result=512 :: !!Every pause is also a chance to stop. Less work, and typing stays fluid.",
        ]],
    }, "running|useful|wasted|waits");

    rows("q-priority-queue", "Choose again after each job", [
        "background: statistics* | visible: empty~ | blocking: empty~ | done: empty~ :: \"statistics\" arrives first. The turn has not started yet.",
        "background: statistics | visible: preview* | blocking: empty~ | done: empty~ :: \"preview\" arrives.",
        "background: statistics log* | visible: preview | blocking: answer_click* | done: empty~ :: The answer to a click, and a log entry.",
        "background: statistics log | visible: preview | blocking: empty~ | done: answer_click+ :: First turn: the most important level that is not empty.",
        "background: statistics log | visible: empty~ | blocking: empty~ | done: answer_click+ preview+ :: Second turn: visible.",
        "background: empty~ | done: answer_click+ preview+ statistics+ log+ :: Now the background, in the order of arrival.",
        "done: answer_click+ preview+ statistics+ log+ :: !!Not who comes first, but who is most important. A new choice after every job.",
    ], "arrives|done");

    flow("wp-v8-tiers", "The career of a function", "p:Source@0,1.2 i:Ignition@1.25,1.2 s:Sparkplug@2.5,0 m:Maglev@3.75,0 t:TurboFan@5,1.2", "p>i i>s s>m m>t t>i", [
        "p* i s m t t>i~ p=function_add(a,b) :: The code arrives. Functions are first only skimmed.",
        "p+ p>i* i* s m t t>i~ i=1st_call :: First call: read completely, translate to bytecode, run at once. Slow, but immediate.",
        "p+ i* s m t t>i~ i=note:_integers :: Ignition takes notes: `a` and `b` have always been integers.",
        "p+ i+ i>s* s* m t t>i~ s=many_calls :: After many calls: simple machine code, produced quickly.",
        "p+ i+ s+ s>m* m* t t>i~ m=uses_the_notes :: Maglev uses the notes and is clearly faster.",
        "p+ i+ s+ m+ m>t* t* t>i~ t=bet:_always_integers :: Hot function: TurboFan builds the fastest code and bets on integers.",
        "p+ i* s m t! t>i* t=add(\"a\",_1) i=start_again :: A string arrives. The bet is lost: throw the code away, back to the bytecode.",
        "p+ i+ s+ m+ t+ t>i~ :: !!Keep the types stable, and hot functions stay at the top.",
    ], { px: 145, legend: "now|done|bet lost" });

    rows("q-count-shapes", "Shapes that one line of code sees", [
        "objects: {name}* | plans: P1* :: `u.name`: the first object. The engine remembers plan P1.",
        "objects: {name} {name,age}* | plans: P1 P2* :: Another plan. Two entries on the list.",
        "objects: {name,age} {age,name}* | plans: P1 P2 P3* :: The same fields in another order: a third plan.",
        "objects: {name,city}* {city,name}* | plans: P1 P2 P3 P4 P5! :: Five plans. The list is full, and the engine switches to the slow search.",
        "createUser(): always_{name,age,city}* | plans: P1* :: One function creates all users, always with all fields.",
        "plans: P1+ | u.name: one_step+ :: !!Repair it where the objects are born, not in the loop.",
    ], "new|fast|too many");

    bars("q-includes-vs-set", "Steps for 20 000 orders", [
        "array:_1st_order=1* :: `allowed` is an array of `20 000` IDs. The first order is found after `1` comparison.",
        "array:_1st_order=1 array:_last_order=20000! :: The last order walks through all `20 000` entries. On average it is about `10 000` per order.",
        "array:_1000_orders=500500* :: The first `1000` orders: half a million comparisons.",
        "array:_1000_orders=500500 array:_5000_orders=12502500* :: `5000` orders: `12.5` million. Five times the orders, `25` times the work.",
        "array:_1000_orders=500500 array:_5000_orders=12502500 array:_20000_orders=200010000! :: All `20 000`: `200` million comparisons.",
        "array:_20000_orders=200010000! set:_build=20000* :: With a `Set`: first build it, `20 000` steps, once.",
        "array:_20000_orders=200010000! set:_build=20000+ set:_lookups=20000* :: Then each order needs one lookup on average: `20 000` more.",
        "array:_20000_orders=200010000! set:_total=40000+ :: `40 000` steps instead of `200` million: `5000` times less. The price is some memory.",
        "array:_20000_orders=200010000! set:_total=40000+ :: !!First the right algorithm, and only then the details of the engine. Below about `50` entries an array is just as good.",
    ], "counting|good|too much");

    flow("wp-reachable", "What can the garbage collector reach?", "r:window@0,1 l:listener@1.4,0.2 c:Dialog@2.8,0.2 d:DOM_tree@4.2,0.2 a:app@1.4,1.8 u:user@2.8,1.8", "r>l l>c c>d r>a a>u a>c", [
        "r+ a+ r>a+ u+ a>u+ l c d r>l~ l>c~ a>c~ :: The collector starts at `window` and follows every arrow.",
        "r+ a+ u+ r>a+ a>u+ a>c* c* c>d* d* l r>l~ l>c~ :: A dialog is opened. `app` knows it.",
        "r+ a+ u+ r>a+ a>u+ a>c+ c+ c>d+ d+ r>l* l* l>c* l=resize :: The dialog registers a listener on `window`.",
        "r+ a+ u+ r>a+ a>u+ a>c~ c? d? c>d r>l l l>c :: The dialog is closed. `app` forgets it.",
        "r+ a+ u+ r>a+ a>u+ a>c~ r>l! l! l>c! c! c>d! d! l=still_holds_it :: But `window` still knows the listener, and the listener knows the dialog. Everything stays.",
        "r+ a+ u+ r>a+ a>u+ a>c~ r>l~ l~ l>c~ c~ c>d~ d~ :: Remove the listener: no arrow leads to the dialog any more. It is freed.",
        "r+ a+ u+ r>a+ a>u+ a>c~ r>l~ l~ l>c~ c~ c>d~ d~ :: !!Not \"do I need it?\" but \"can it be reached?\" decides. Find the last arrow.",
    ], { px: 165, legend: "new|reachable|leak|no longer needed" });

    rows("q-weakmap", "Who holds the user object?", {
        map: ["Map", [
            "variable: user* | cache: empty~ | object: alive+ :: The variable `user` holds the object. The cache is a `Map`.",
            "variable: user | cache: user->result* | object: alive+ :: `cache.set(user, \"result\")`: now there are two references, the variable and the key.",
            "variable: null* | cache: user->result | object: alive+ :: `user = null`: we do not need the object any more.",
            "variable: null | cache: user->result? | GC: looks* | object: alive+ :: The collector comes and follows the references.",
            "variable: null | cache: user->result! | GC: looks | object: alive! :: The `Map` is reachable and holds its key, so the object stays.",
            "variable: null | cache: user->result! | code: cannot_reach_the_entry? | object: alive! :: Without the variable, nobody will look up this entry again. It is only dead weight.",
            "variable: null | cache: 10_000_entries! | object: alive! :: With each user there is one more entry, and none goes away.",
            "cache: grows_for_ever! :: !!A `Map` as a cache without a limit is a leak.",
        ]],
        weak: ["WeakMap", [
            "variable: user* | cache: empty~ | object: alive+ :: The same object. The cache is now a `WeakMap`.",
            "variable: user | cache: (user)->result? | object: alive+ :: A `WeakMap` knows the key, but does not hold it.",
            "variable: user | cache: (user)->result* | object: alive+ :: As long as the object lives, `cache.get(user)` finds the result.",
            "variable: null* | cache: (user)->result? | object: alive? :: `user = null`: nothing holds the object any more.",
            "variable: null | cache: (user)->result? | GC: looks* | object: alive? :: The collector finds no strong reference.",
            "variable: null | cache: (user)->result? | GC: removes* | object: free+ :: The object is removed.",
            "variable: null | cache: empty+ | object: free+ :: Its entry goes with it. You delete nothing yourself.",
            "keys: objects_only? | list_or_count: not_possible? :: The limits: keys must be objects, and you cannot list or count the entries.",
            "cache: as_large_as_necessary+ :: !!Right for extra information about an object that belongs to somebody else.",
        ]],
    }, "now|fine|held|weak");

    rows("q-lru", "A cache with room for three", [
        "cache: shoes* :: The left side is the oldest, the right side the newest entry.",
        "cache: shoes socks* hats* :: Three entries. Full.",
        "cache: shoes? socks hats | get: shoes* :: `get(\"shoes\")`: it is needed again.",
        "cache: socks hats shoes+ :: Remove it and insert it again. Now it is the newest.",
        "cache: socks! hats shoes bags* :: `set(\"bags\")`: one too many. The oldest one is \"socks\".",
        "cache: hats shoes bags+ :: \"socks\" has to go.",
        "cache: hats shoes bags | size: 3+ :: !!Use moves an entry to the back, and the front is thrown away. The memory is limited.",
    ], "now|kept|removed|used");

    time("q-gc-frames", "Frames of an animation with 5000 particles", {
        objects: ["new objects", [
            "main: f1=0-9* | memory: 1/3=0-16? :: Frame 1 creates `5000` small objects. In this picture the memory for new objects holds three frames.",
            "main: f1=0-9+ f2=17-26* | memory: 1/3=0-16? 2/3=17-32? :: Frame 2 creates `5000` more. The objects of frame 1 are already garbage.",
            "main: f1=0-9+ f2=17-26+ f3=33-42* | memory: 1/3=0-16? 2/3=17-32? full=33-49! :: Frame 3 fills the last free space. The memory is full.",
            "main: f1=0-9+ f2=17-26+ f3=33-42+ GC=50-55! | memory: 1/3=0-16? 2/3=17-32? full=33-49! | ^break=50 :: Frame 4 wants to start, but there is no room. The `Minor GC` has to clean up first, and the animation code waits.",
            "main: f1=0-9+ f2=17-26+ f3=33-42+ GC=50-55! f4=55-64* | memory: 1/3=0-16~ 2/3=17-32~ full=33-49~ 1/3=55-66? | ^break=50 :: The memory is free again. Frame 4 starts `5 ms` late. It still fits into its `16.7 ms`.",
            "main: f1=0-9+ f2=17-26+ f3=33-42+ GC=50-55! tight_f4=55-70! | ^deadline=67 :: A busier frame 4 with `15 ms` of work: together with the break it needs `20 ms`. It misses the screen update, and the visitor sees a small jerk.",
            "main: f1=0-9+ f2=17-26+ f3=33-42+ GC=50-55! f4=55-64+ f5=67-76+ f6=83-92* | memory: full=33-49~ 1/3=55-66? 2/3=67-82? full=83-99! :: Two frames later the memory is full again.",
            "main: f1=0-9+ f2=17-26+ f3=33-42+ GC=50-55! f4=55-64+ f5=67-76+ f6=83-92+ GC=100-105! f7=105-114* | memory: full=83-99~ 1/3=105-114? | ^break=100 :: The next `Minor GC`. At `60` frames per second that is `300,000` objects to clean up every second.",
            "main: f1=0-9+ f2=17-26+ f3=33-42+ GC=50-55! f4=55-64+ f5=67-76+ f6=83-92+ GC=100-105! f7=105-114+ | ^break=50 break=100 :: !!Small breaks come at a regular rhythm, because every frame produces garbage. A frame that is already tight gets lost.",
        ]],
        typed: ["typed array", [
            "main: new=0-3* | memory: 40_KB=0-16+ :: One `Float32Array(10000)` holds x and y of all `5000` particles. It is created once: `40 KB`.",
            "main: new=0-3+ f1=17-22* | memory: 40_KB=0-32+ :: Frame 1 changes the numbers inside the array. No object is created.",
            "main: new=0-3+ f1=17-22+ f2=33-38* | memory: 40_KB=0-49+ :: Frame 2 writes into the same places again. The memory does not grow.",
            "main: new=0-3+ f1=17-22+ f2=33-38+ f3=50-55* | memory: 40_KB=0-66+ :: Frame 3 starts on time at `50 ms`.",
            "main: new=0-3+ f1=17-22+ f2=33-38+ f3=50-55+ f4=67-72* | memory: 40_KB=0-82+ :: Frame 4: with new objects a break would have come before this frame. Now there is nothing to clean up.",
            "main: new=0-3+ f1=17-22+ f2=33-38+ f3=50-55+ f4=67-72+ f5=83-88* | memory: 40_KB=0-99+ :: Frame 5: still `40 KB`.",
            "main: new=0-3+ f1=17-22+ f2=33-38+ f3=50-55+ f4=67-72+ f5=83-88+ tight_f6=100-115+ | memory: 40_KB=0-116+ | ^deadline=117 :: Even a busy frame with `15 ms` of work fits, because no break is added to it.",
            "main: new=0-3+ f1=17-22+ f2=33-38+ f3=50-55+ f4=67-72+ f5=83-88+ tight_f6=100-115+ f7=117-122+ | memory: 40_KB=0-132+ :: The price: `positions[i]` is harder to read than `particle.pos.x`. It pays off only in code that runs in every frame.",
            "main: new=0-3+ f1=17-22+ f2=33-38+ f3=50-55+ f4=67-72+ f5=83-88+ tight_f6=100-115+ f7=117-122+ :: !!Produce no garbage in code that runs in every frame: change existing numbers instead of creating new objects.",
        ]],
    }, "now|done|break");

    time("wp-worker", "400 ms of work on a photo", {
        main: ["on the main thread", [
            "main: filter=0-400~ :: A photo filter needs `400 ms` of calculation. The main thread also has to answer clicks and draw the screen.",
            "main: filter=0-100* | screen: frozen=0-100! :: The filter starts as one long task. While it runs, nothing new is drawn.",
            "main: filter=0-100* | screen: frozen=0-100! | visitor: click=100-110? :: After `100 ms` the visitor clicks a button.",
            "main: filter=0-200* | screen: frozen=0-200! | visitor: click=100-110? waits=110-200! :: The click waits in the queue. A task cannot be interrupted.",
            "main: filter=0-300* | screen: frozen=0-300! | visitor: click=100-110? waits=110-300! :: After `300 ms` still no reaction. The visitor may click again.",
            "main: filter=0-400+ | screen: frozen=0-400! | visitor: click=100-110? waits=110-400! :: At `400 ms` the filter is finished. Only now is the main thread free.",
            "main: filter=0-400+ click=400-410* | screen: frozen=0-400! | visitor: click=100-110? waits=110-400! :: Now the click handler runs.",
            "main: filter=0-400+ click=400-410+ | screen: frozen=0-400! | visitor: click=100-110? waits=110-410! | ^answer=410 :: The answer appears at `410 ms`, `310 ms` after the click.",
            "main: filter=0-400! click=400-410+ | visitor: waits=100-410! | ^answer=410 :: !!Long work on the main thread blocks everything else: here the visitor waits `310 ms` for a `10 ms` answer.",
        ]],
        worker: ["in a worker", [
            "main: send=0-2~ | worker: filter=2-402~ :: The same `400 ms` of work, but this time a worker does it on its own thread.",
            "main: send=0-2* | worker: filter=2-402~ :: `postMessage` hands the pixels over with a transfer. Nothing is copied, so it takes almost no time.",
            "main: send=0-2+ | worker: filter=2-100* :: The worker calculates. The main thread is free.",
            "main: send=0-2+ click=100-110* | worker: filter=2-110* | visitor: click=100-110? :: After `100 ms` the visitor clicks. The main thread can react at once.",
            "main: send=0-2+ click=100-110+ | worker: filter=2-200* | visitor: click=100-112+ :: The answer is on the screen after about `10 ms`. The filter is not disturbed.",
            "main: send=0-2+ click=100-110+ scroll=250-260+ | worker: filter=2-300* | visitor: click=100-112+ scroll=250-262+ :: Scrolling and drawing work too, as long as the worker is busy.",
            "main: send=0-2+ click=100-110+ scroll=250-260+ | worker: filter=2-402+ | visitor: click=100-112+ scroll=250-262+ :: The filter is done. The worker sends the pixels back, again with a transfer.",
            "main: send=0-2+ click=100-110+ scroll=250-260+ show=404-410* | worker: filter=2-402+ | visitor: click=100-112+ scroll=250-262+ | ^photo=410 :: The main thread shows the new photo.",
            "main: send=0-2+ click=100-110+ scroll=250-260+ show=404-410+ | worker: filter=2-402+ | visitor: click=100-112+ scroll=250-262+ | ^photo=410 :: !!The photo is not ready any sooner, but nobody was blocked. A worker buys responsiveness, not speed.",
        ]],
    }, "running|done|blocked|clicks");

    bars("q-worker-worth", "Blocked main thread (ms)", [
        "A_work=400? B_work=0.1? C_work=120? :: Three candidates. The question is not the total time but how long the main thread stays blocked. Over `50 ms` is a long task.",
        "A_before=400! :: A: the photo filter blocks for `400 ms`. That is worth a look.",
        "A_before=400! A_worker=0.1+ :: A in a worker: the `8 MB` of pixels are transferred, not copied. About `0.1 ms` of blocking is left: use a worker.",
        "B_before=0.1+ :: B: sorting `100` numbers takes `0.1 ms`. Nothing is blocked in any noticeable way.",
        "B_before=0.1+ B_worker=0.2! :: B in a worker: sending the message costs `0.2 ms`, more than the work itself: no worker.",
        "C_before=120! :: C: analysing a JSON tree blocks for `120 ms`.",
        "C_before=120! C_copy_there=45? C_copy_back=45? :: C in a worker: the tree cannot be transferred. It is copied, `45 ms` in each direction, and the copy runs on the main thread.",
        "C_before=120! C_worker=90! :: So `90 ms` of blocking remain instead of `120 ms`. That is still a long task, for a lot of extra code.",
        "C_before=120! C,_loads_it_itself=2+ :: A better C: the worker loads the JSON text itself and sends only the small result back. The copy disappears.",
        "A_worker=0.1+ B_before=0.1+ C,_loads_it_itself=2+ :: !!Compare the work with the cost of copying. A worker pays off for long work when only little data has to cross the border.",
    ], "calculating|good|blocked", " ms");

    seq("q-worker-rpc", "Two calls, answers in any order", "Page|Worker", [
        "0>1 { id: 1, name: \"square\", input: 7 } :: The first call gets number 1. The promise waits in the Map.",
        "0>1 { id: 2, name: \"sum\", input: [1,2,3] } :: The second call gets number 2, without waiting for the first.",
        "@0 waiting: 1, 2 :: The Map contains two entries.",
        "1>0 { id: 2, result: 6 } :: The second one is finished first.",
        "@0 resolve promise 2 :: The number shows which promise is meant.",
        "1>0 { id: 1, result: 49 } :: Then the first one.",
        "@0 waiting: nobody :: !!A number per question turns a stream of messages into normal function calls.",
    ], { gap: 480 });

    time("wp-lcp-subparts", "An LCP of 3.8 s, cut into four parts", [
        "LCP: TTFB=0-700* | ^HTML=700 :: Part 1: until the first byte of the HTML.",
        "LCP: TTFB=0-700+ load_delay=700-2300! | ^HTML=700 image_starts=2300 :: Part 2: 1600 ms pass before the browser even **starts** to load the image.",
        "LCP: TTFB=0-700+ load_delay=700-2300! load=2300-2800* | ^HTML=700 image_there=2800 :: Part 3: the download. Only 500 ms.",
        "LCP: TTFB=0-700+ load_delay=700-2300! load=2300-2800+ render_delay=2800-3800! | ^LCP=3800 :: Part 4: the image is there, but a script still blocks the page.",
        "LCP: TTFB=0-700+ load=700-1200+ render_delay=1200-3800! | ^LCP=3800 :: The image now stands in the HTML and starts at once. But the LCP stays: the script is still the last one.",
        "LCP: TTFB=0-700+ load=700-1200+ paint=1200-1300+ | ^LCP=1300 :: With `defer` for the script the render delay disappears too.",
        "before: TTFB=0-700+ load_delay=700-2300! load=2300-2800+ render_delay=2800-3800! | after: TTFB=0-700+ load=700-1200+ paint=1200-1300+ :: !!2.6 of 3.8 seconds were pure waiting. No file became smaller.",
    ], "now|necessary|waste");

    time("q-lcp-parts", "From four time stamps to four parts", [
        "stamps: =0-620 | ^TTFB=620 request=2150 LCP=2640 :: Four time stamps on one line (the response ends at 2560).",
        "parts: TTFB=0-620* | ^TTFB=620 request=2150 :: Part 1: 620.",
        "parts: TTFB=0-620+ load_delay=620-2150* | ^request=2150 :: Part 2: 2150 - 620 = 1530.",
        "parts: TTFB=0-620+ load_delay=620-2150! load=2150-2560* | ^response=2560 :: Part 3: 2560 - 2150 = 410.",
        "parts: TTFB=0-620+ load_delay=620-2150! load=2150-2560+ render=2560-2640* | ^LCP=2640 :: Part 4: 2640 - 2560 = 80.",
        "parts: TTFB=0-620+ load_delay=620-2150! load=2150-2560+ render=2560-2640+ | ^LCP=2640 :: !!620 + 1530 + 410 + 80 = 2640. The sum fits, and the culprit is easy to see.",
    ], "calculating|fine|largest part");

    time("q-three-lcps", "Three pages, each with 3.5 s", [
        "A: TTFB=0-2400 load=2500-3300 render=3300-3500 | B: TTFB=0-500 delay=500-2600 load=2600-3300 render=3300-3500 | C: TTFB=0-500 load=600-1000 render_delay=1000-3500 :: The same LCP, three pictures.",
        "A: TTFB=0-2400! load=2500-3300+ render=3300-3500+ | B: TTFB=0-500 delay=500-2600 load=2600-3300 render=3300-3500 | C: TTFB=0-500 load=600-1000 render_delay=1000-3500 :: A: the server needs 2.4 s. Images are not the problem here.",
        "A: TTFB=0-2400! load=2500-3300+ render=3300-3500+ | B: TTFB=0-500+ delay=500-2600! load=2600-3300+ render=3300-3500+ | C: TTFB=0-500 load=600-1000 render_delay=1000-3500 :: B: the image is discovered 2.1 s too late.",
        "A: TTFB=0-2400! load=2500-3300+ render=3300-3500+ | B: TTFB=0-500+ delay=500-2600! load=2600-3300+ render=3300-3500+ | C: TTFB=0-500+ load=600-1000+ render_delay=1000-3500! :: C: the image is there after 1 s, but nobody may see it.",
        "A: TTFB=0-300+ load=400-1200+ | B: TTFB=0-500+ load=500-1200+ | C: TTFB=0-500+ load=600-1000+ :: Each cure hits its own part: cache, HTML, no blocking.",
        "A: cache=0-1200+ | B: img_in_HTML=0-1200+ | C: defer=0-1000+ :: !!\"The LCP is bad\" is no diagnosis. The largest part is.",
    ], "now|fine|the cause");

    time("q-last-lock", "Three conditions for the LCP", {
        before: ["Before", [
            "CSS: =0-700~ | image: =0-2400~ | hidden_until: =0-3100~ :: The image becomes visible only when all three are done: the CSS, the file and the end of the hiding by the A/B test.",
            "CSS: =0-400* | image: =0-400* | hidden_until: =0-400* :: All three run at the same time. The page has `opacity 0`.",
            "CSS: =0-700+ | image: =0-700* | hidden_until: =0-700* | ^CSS_ready=700 :: After `0.7 s` the CSS is there. The first lock is open.",
            "CSS: =0-700+ | image: =0-1600* | hidden_until: =0-1600* :: The big image of `900 KB` is still loading.",
            "CSS: =0-700+ | image: =0-2400+ | hidden_until: =0-2400* | ^image_ready=2400 :: After `2.4 s` the image is there. The second lock is open.",
            "CSS: =0-700+ | image: =0-2400+ | hidden_until: =0-2800* :: But the page is still hidden. The visitor sees nothing.",
            "CSS: =0-700+ | image: =0-2400+ | hidden_until: =0-3100! | ^LCP=3100 :: At `3.1 s` the A/B test is loaded and the page is shown. Only now is the LCP.",
            "CSS: =0-700+ | image: =0-2400+ waiting=2400-3100! | hidden_until: =0-3100! | ^LCP=3100 :: The finished image waited `0.7 s` without being seen.",
            "CSS: =0-700+ | image: =0-2400+ | hidden_until: =0-3100! | ^LCP=3100 :: !!The last condition decides: `LCP = max(700, 2400, 3100) = 3100 ms`.",
        ]],
        small: ["Smaller image", [
            "CSS: =0-700~ | image: =0-1600~ | hidden_until: =0-3100~ :: You compress the image from `900` to `300 KB`. Now it can be there after `1.6 s`.",
            "CSS: =0-700+ | image: =0-700* | hidden_until: =0-700* :: The CSS is ready after `0.7 s`, as before.",
            "CSS: =0-700+ | image: =0-1600+ | hidden_until: =0-1600* | ^image_ready=1600 :: The image is there `0.8 s` earlier than before.",
            "CSS: =0-700+ | image: =0-1600+ | hidden_until: =0-2400* | ^old_image_time=2400 :: At `2.4 s`, the old arrival time, the page is still hidden.",
            "CSS: =0-700+ | image: =0-1600+ | hidden_until: =0-3100! | ^LCP=3100 :: The page is shown at `3.1 s`. The LCP has not changed at all.",
            "CSS: =0-700+ | image: =0-1600+ waiting=1600-3100! | hidden_until: =0-3100! | ^LCP=3100 :: The image now waits `1.5 s` instead of `0.7 s`. The time saved turned into waiting.",
            "before: LCP=0-3100! | smaller: LCP=0-3100! :: Side by side the two results are identical.",
            "CSS: =0-700+ | image: =0-1600+ | hidden_until: =0-3100! :: Faster CSS would not help either. Only the lock that is still closed counts.",
            "CSS: =0-700+ | image: =0-1600+ | hidden_until: =0-3100! | ^LCP=3100 :: !!The work was not wrong, but it did not touch the last condition. Find that one first.",
        ]],
        open: ["No hiding", [
            "CSS: =0-700~ | image: =0-1600~ | hidden_until: :: The A/B test is now decided on the server. Nothing is hidden, so one lock is gone.",
            "CSS: =0-400* | image: =0-400* | hidden_until: :: CSS and the small image load at the same time.",
            "CSS: =0-700+ | image: =0-700* | hidden_until: | ^text_visible=700 :: With the CSS the text is visible after `0.7 s`.",
            "CSS: =0-700+ | image: =0-1200* | hidden_until: :: The visitor can already read while the image is loading.",
            "CSS: =0-700+ | image: =0-1600+ | hidden_until: | ^LCP=1600 :: As soon as the image is there, it appears. It is the last condition now.",
            "before: LCP=0-3100! | no_hiding: LCP=0-1600+ :: From `3.1 s` down to `1.6 s`.",
            "big_image: LCP=0-2400? | small_image: LCP=0-1600+ :: And now the compression pays off: with the `900 KB` image the LCP would be `2.4 s`.",
            "CSS: =0-700+ | image: =0-1600+ | hidden_until: | ^LCP=1600 :: !!Open the last lock first. After that the next one, here the image, is worth working on.",
        ]],
    }, "running|ready|the last lock");

    time("wp-inp-parts", "A click with an INP of 420 ms", [
        "main: timer_in_tagmanager.js=0-240* :: A foreign script is working.",
        "main: timer_in_tagmanager.js=0-240* | visitor: click=60-70* :: After 60 ms the visitor clicks on \"Filter\".",
        "main: timer_in_tagmanager.js=0-240! | click: input_delay=60-240! :: 180 ms input delay: the click waits for somebody else.",
        "main: timer_in_tagmanager.js=0-240! applyFilter=240-430* | click: input_delay=60-240! processing=240-430* :: 190 ms processing. 120 of them are forced layouts.",
        "main: timer_in_tagmanager.js=0-240! applyFilter=240-430! layout=430-480* | click: input_delay=60-240! processing=240-430! show=430-480* | ^paint=480 :: 50 ms presentation: 900 rows are drawn.",
        "click: input_delay_180=60-240! processing_190=240-430! 50=430-480+ :: LoAF names file, function and trigger for each part.",
        "click: input_delay_180=60-240! processing_190=240-430! 50=430-480+ :: !!Three parts, three owners: the tag manager, your filter, the size of the list.",
    ], "running|small|too long");

    time("q-filter-inp", "One key press in the filter field", {
        all: ["all at once", [
            "main: read=0-1~ filter=1-26~ build_3000_rows=26-206~ layout,_paint=206-296~ | ^key=0 :: The visitor types one letter. One task does everything: read `1 ms`, filter `25 ms`, build `180 ms`, layout and paint `90 ms`.",
            "main: read=0-1* | ^key=0 :: The key arrives. The handler reads the text. The letter is not on the screen yet.",
            "main: read=0-1+ filter=1-26* :: It filters `3000` rows.",
            "main: read=0-1+ filter=1-26+ build_3000_rows=26-110* :: It creates the rows. After `110 ms` it is about half done.",
            "main: read=0-1+ filter=1-26+ build_3000_rows=26-206+ :: All `3000` rows exist in the DOM. Still nothing has been painted.",
            "main: read=0-1+ filter=1-26+ build_3000_rows=26-206+ layout,_paint=206-296* :: Now layout and paint for all of them.",
            "main: read=0-1+ filter=1-26+ build_3000_rows=26-206! layout,_paint=206-296! | ^letter_visible=296 :: Only now does the letter appear, together with the list.",
            "main: build_3000_rows=26-206! layout,_paint=206-296! | visitor: next_key=100-296! | ^letter_visible=296 :: A second letter typed after `100 ms` has to wait for the whole task, and then starts the same work again.",
            "main: read=0-1+ filter=1-26+ build_3000_rows=26-206! layout,_paint=206-296! | ^INP=296 :: !!About `296 ms` per key, because the letter and the whole list are in the same task.",
        ]],
        split: ["letter first, 30 rows", [
            "main: read=0-1~ paint=1-9~ filter=9-34~ rows=34-37~ | ^key=0 :: Two ideas: paint the letter first, and create only the `30` rows that fit in the window.",
            "main: read=0-1* | ^key=0 :: The key arrives. The handler reads the text.",
            "main: read=0-1+ paint=1-9* :: It ends early, so the browser can paint the letter at once.",
            "main: read=0-1+ paint=1-9+ | ^letter_visible=9 :: After `9 ms` the letter is visible. Then the code pauses, for example with `scheduler.yield()`.",
            "main: read=0-1+ paint=1-9+ filter=9-34* | ^letter_visible=9 :: Now the filter runs, `25 ms`. That is under the `50 ms` of a long task.",
            "main: read=0-1+ paint=1-9+ filter=9-34+ rows=34-37* | ^letter_visible=9 :: Only `30` rows are created and painted: `1%` of the work, about `3 ms`.",
            "main: read=0-1+ paint=1-9+ filter=9-34+ rows=34-37+ | ^list_ready=37 :: The list is ready about `28 ms` after the letter.",
            "main: paint=1-9+ filter=9-34+ rows=34-37+ | visitor: next_key=20-34? | ^letter_visible=9 :: A new key during the filter waits only until the next pause, here `14 ms`.",
            "main: read=0-1+ paint=1-9+ filter=9-34+ rows=34-37+ | ^letter_visible=9 list_ready=37 :: !!`9 ms` instead of `296 ms` until the letter appears, by doing the urgent part first and leaving the unseen rows out.",
        ]],
    }, "running|done|too long");

    bars("q-loaf-ranking", "Time by script and trigger (ms)", [
        "tags.js_onload=400* :: The first entry looks terrible: 400 ms in one frame.",
        "tags.js_onload=400 filter_onclick=210* :: The filter: 210.",
        "tags.js_onload=400 filter_onclick=460* :: Again the filter: together 460.",
        "tags.js_onload=400 filter_onclick=460 chat_timer=270* :: The chat timer: three times about 90.",
        "filter_onclick=460! tags.js_onload=400 chat_timer=270 :: Sorted by total.",
        "filter_onclick=460! tags.js_onload=400 chat_timer=270+ :: !!Not the worst single frame counts, but what hits most people. And the chat timer is the cheapest to fix.",
    ], "adding|easy to fix|first", " ms");

    time("wp-session-window", "Shifts of one visit", [
        "shifts: .02=0.4-0.6* :: The first shift opens a window.",
        "shifts: .02=0.4-0.6+ .05=0.9-1.1* .03=1.5-1.7* | windows: 0.10=0.4-1.7* :: The next ones follow within one second: the same window. Sum 0.10.",
        "shifts: .02=0.4-0.6+ .05=0.9-1.1+ .03=1.5-1.7+ | windows: 0.10=0.4-1.7+ | ^closed=2.7 :: One second without a shift: the window is closed.",
        "shifts: .02=0.4-0.6+ .05=0.9-1.1+ .03=1.5-1.7+ .04=7-7.2* | windows: 0.10=0.4-1.7+ 0.04=7-7.2* :: A new shift, a new window: 0.04.",
        "shifts: .02=0.4-0.6+ .05=0.9-1.1+ .03=1.5-1.7+ .04=7-7.2+ click=9-9.2~ :: A large shift right after a click. It is expected and does not count.",
        "shifts: .02=0.4-0.6+ .05=0.9-1.1+ .03=1.5-1.7+ .04=7-7.2+ .06=12-12.2* .02=12.6-12.8* | windows: 0.10=0.4-1.7! 0.04=7-7.2+ 0.08=12-12.8* :: Window 3: 0.08.",
        "windows: 0.10=0.4-1.7! 0.04=7-7.2+ 0.08=12-12.8+ :: !!CLS = the worst window = 0.10. Long visits are no longer punished.",
    ], "now|counted|worst window", " s");

    grid("q-cls-algorithm", "One pass through the list", [
        "time,score,same window?,sum,worst; 400,0.02,new*,0.02,0.02 :: The first shift opens a window.",
        "time,score,same window?,sum,worst; 400,0.02,new,0.02,0.02; 900,0.05,yes*,0.07,0.07 :: 500 ms later: the same window. The sum grows.",
        "time,score,same window?,sum,worst; 900,0.05,yes,0.07,0.07; 1500,0.03,yes*,0.10,0.10 :: 600 ms later: again.",
        "time,score,same window?,sum,worst; 1500,0.03,yes,0.10,0.10+; 7000,0.04,no*,0.04,0.10+ :: 5.5 s later: a new window. The worst one stays 0.10.",
        "time,score,same window?,sum,worst; 7000,0.04,no,0.04,0.10+; 9000,0.50,click: skip*,0.04,0.10+ :: A click just before it: skip.",
        "time,score,same window?,sum,worst; 20000,0.06,no*,0.06,0.10+; 20600,0.02,yes*,0.08,0.10+ :: Another window with 0.08.",
        "result,value; CLS,0.10+; simply added up,0.72! :: !!Two rules about time and one maximum. More is not behind it.",
    ], "now|worst so far|wrong way");

    bars("q-font-fallback", "Width of the same line of text (px)", [
        "Arial=500 web_font=520 :: The same words. The web font is 4% wider.",
        "Arial=500! web_font=520 :: When the font is exchanged, some lines break one word earlier. The text below jumps.",
        "size-adjust_104%=520* web_font=520 :: `size-adjust: 104%` scales Arial until the width fits.",
        "size-adjust_104%=520+ web_font=520+ :: Now the lines break at the same places.",
        "height_scaled_too=99* height_wanted=95 :: But the scaling has also made the line higher.",
        "ascent-override_91.3%=95+ height_wanted=95+ :: So divide the height by the same factor: 95% / 1.04 = 91.3%.",
        "Arial_adjusted=520+ web_font=520+ :: !!Two fonts, one space. The exchange is visible but moves nothing.",
    ], "adjusting|fits|does not fit", "");

    seq("wp-rum-flow", "One visit in your own monitoring", "Browser|web-vitals|Your server", [
        "0>1 LCP candidate: H1, 900 ms :: The library listens to the browser.",
        "0>1 LCP candidate: IMG.hero, 2100 ms :: A larger element appears. The value is replaced.",
        "0>1 click on #filter: 340 ms :: A slow click.",
        "@1 queue: LCP 2100, INP 340 :: Nothing has been sent yet.",
        "0>1 visibilitychange: hidden :: The visitor switches to another app. This may be the last chance.",
        "1>2 sendBeacon: values + reasons :: One small message. It does not block and survives the closing of the page.",
        "@2 group by page, device, release :: The server sorts it in.",
        "2>1 204 No Content :: !!Collect during the visit, send when hidden, and always include the reason.",
    ], { gap: 270 });

    rows("q-beacon-timing", "When is the value sent?", {
        now: ["immediately", [
            "event: visit_starts? | sent: :: One visit. The page sends every value as soon as it knows it.",
            "event: LCP_900* | sent: LCP_900* :: The first LCP candidate is `900 ms`. It is sent at once.",
            "event: LCP_2100* | sent: LCP_900 LCP_2100* :: A larger element is painted: `2100`. Another message.",
            "event: INP_80* | sent: LCP_900 LCP_2100 INP_80* :: The first click: `80 ms`. Message three.",
            "event: INP_340* | sent: LCP_900 LCP_2100 INP_80 INP_340* :: A slower click: `340 ms`. Message four.",
            "event: hidden? visible? | sent: LCP_900 LCP_2100 INP_80 INP_340 :: The visitor switches to another app and comes back. Nothing special happens.",
            "event: INP_520* | sent: LCP_900 LCP_2100 INP_80 INP_340 INP_520* :: An even slower click: `520 ms`. Message five.",
            "sent: LCP_900! LCP_2100 INP_80! INP_340 INP_520 | report: LCP_900! INP_80! :: A report that takes the first value shows `LCP 900` and `INP 80`. The truth is `2100` and `520`.",
            "beacons: 5! | report: LCP_900! INP_80! :: !!Sending at once means many messages, and whoever uses the first value reports a dream world.",
        ]],
        hidden: ["when hidden", [
            "event: visit_starts? | queue: | server: :: Now the browser keeps a queue with one current value per metric.",
            "event: LCP_900* | queue: LCP_900* | server: :: The first candidate goes into the queue. Nothing is sent.",
            "event: LCP_2100* | queue: LCP_2100* | server: :: The newer LCP replaces the older one.",
            "event: INP_80* | queue: LCP_2100 INP_80* | server: :: The first click is added.",
            "event: INP_340* | queue: LCP_2100 INP_340* | server: :: The slower click replaces `80` with `340`.",
            "event: hidden* | queue: | server: LCP_2100* INP_340* :: The page becomes hidden. The visitor may never come back, so send now. Message one.",
            "event: visible INP_520* | queue: INP_520* | server: LCP_2100 INP_340 :: They come back and click again: `520` goes into the queue.",
            "event: hidden* | queue: | server: LCP_2100 INP_520* :: Hidden again: send what is new. The server replaces the old INP of the same visit ID.",
            "event: tab_closed? | beacons: 2+ | server: LCP_2100+ INP_520+ :: !!Send when the page is hidden, and let the last value per visit win: two messages with the final values.",
        ]],
    }, "now|right|misleading");

    rows("q-sampling", "5% of the visits", {
        random: ["random per message", [
            "visits: 2_million* | wanted: 5%* :: Too much traffic: only `5%` of the data should be sent. Each visit sends up to three messages.",
            "visit_7: LCP INP CLS | dice: ?* :: The idea: before each message, draw a random number from `0` to `99`. Below `5` means send.",
            "visit_7: LCP+ INP CLS | dice: 3+ :: First message: `3`. The LCP is sent.",
            "visit_7: LCP+ INP! CLS | dice: 3 61! :: Second message: `61`. The INP of the same visit is dropped.",
            "visit_7: LCP+ INP! CLS! | dice: 3 61 88! :: Third message: `88`. The CLS is dropped too.",
            "visit_7: LCP+ | visit_9: INP+ | visit_12: CLS+ :: The other visits throw their own dice. The server receives single pieces of many visits.",
            "question: slow_LCP_and_slow_INP? | answer: cannot_tell! :: Was the visit with the slow LCP also slow on clicks? The other values are missing.",
            "all_three_messages: 1_in_8000! :: A complete visit needs three lucky numbers: `5% x 5% x 5%`, about one visit in `8000`.",
            "report: broken_visits! :: !!A dice for each message cuts visits into pieces that cannot be joined again.",
        ]],
        stable: ["by visit ID", [
            "visit_7: LCP INP CLS | rule: hash(ID)_%_100_<_5 :: Instead of a dice: calculate a number from the visit ID and compare it with `5`.",
            "visit_7: LCP INP CLS | hash(visit_7)_%_100: ?* :: A hash turns the ID into a number from `0` to `99`.",
            "visit_7: LCP INP CLS | hash(visit_7)_%_100: 3+ :: Say the result is `3`. `3` is less than `5`: this visit takes part.",
            "visit_7: LCP+ INP+ CLS+ | hash(visit_7)_%_100: 3 :: Every message of this visit gets the same answer, so all are sent.",
            "visit_8: LCP INP CLS | hash(visit_8)_%_100: 71! :: Visit 8 gets `71`, which is not below `5`.",
            "visit_8: LCP~ INP~ CLS~ | hash(visit_8)_%_100: 71 :: It sends nothing at all.",
            "visit_7: after_reload+ | hash(visit_7)_%_100: 3+ :: After a reload the ID is the same, so the answer is the same too.",
            "test_IDs: 20,000 | chosen: 5.0%+ | send_along: rate_5%* :: Over many IDs about `5%` are chosen. Send the rate with the data, so that totals can be calculated: each visit stands for `20`.",
            "report: complete_visits+ :: !!All or nothing per visit: a hash of the ID keeps every chosen visit complete.",
        ]],
    }, "calculating|sent|not sent");

    bars("q-by-release", "LCP at p75 (ms)", [
        "all_visits=2800! :: The total has become worse. Why?",
        "release_41=2200 release_42=3300! :: Split by release: 42 is slower.",
        "desktop_41=1000+ desktop_42=1010+ :: Desktop: no difference.",
        "phone_41=2300 phone_42=3500! :: Phones: 1.2 s more.",
        "phone_41=2300 phone_42=3500! desktop_41=1000+ desktop_42=1010+ :: The change concerns phones only.",
        "phone_42=3500! :: !!Each split removes suspects. The next one is the LCP element on phones.",
    ], "looking|fine|slower", " ms");

    bars("wp-histogram", "Number of visits per bucket", [
        "0-1_s=180* :: Do not store single numbers but counters. 180 visits took less than one second.",
        "0-1_s=180 1-2_s=420* 2-3_s=230* :: Most visits are quick.",
        "0-1_s=180 1-2_s=420 2-3_s=230 3-4_s=90* 4-6_s=50* 6+_s=30* :: Then comes the long tail.",
        "0-1_s=180+ 1-2_s=420* 2-3_s=230 3-4_s=90 4-6_s=50 6+_s=30 :: p50: visit number 500 of 1000. It is in the bucket 1 to 2 s.",
        "0-1_s=180+ 1-2_s=420+ 2-3_s=230* 3-4_s=90 4-6_s=50 6+_s=30 :: p75: visit number 750 is in 2 to 3 s.",
        "0-1_s=180+ 1-2_s=420+ 2-3_s=230+ 3-4_s=90+ 4-6_s=50! 6+_s=30! :: p95: number 950 is in 4 to 6 s. These people have another website.",
        "0-1_s=180 1-2_s=420 2-3_s=230 3-4_s=90 4-6_s=50 6+_s=30 :: !!Six counters are enough for every percentile, and counters can be added.",
    ], "looking|passed|the tail");

    grid("q-merge-histograms", "Two servers, one p75", {
        wrong: ["average the p75", [
            "up to,100,200,500,1000,5000; A,60,25,10,4,1; B,5,10,30,40,15 :: Two servers with `100` visits each. Each cell counts the visits in one bucket. We want the p75 of all `200`.",
            "up to,100,200,500,1000,5000; A,60*,25,10,4,1; B,5,10,30,40,15 :: Server A: the p75 is visit number `75`. The first bucket holds only `60`.",
            "up to,100,200,500,1000,5000; A,60+,25*,10,4,1; B,5,10,30,40,15 :: `60 + 25 = 85`. Number `75` is in the bucket up to `200`.",
            "up to,100,200,500,1000,5000; A,60,25,10,4,1; B,5*,10*,30*,40,15 :: Server B: `5 + 10 + 30 = 45`. Not enough yet.",
            "up to,100,200,500,1000,5000; A,60,25,10,4,1; B,5+,10+,30+,40*,15 :: `45 + 40 = 85`. The p75 of B is in the bucket up to `1000`.",
            "p75 of A,p75 of B,average; 200,1000,600! :: The tempting shortcut: the average of the two p75 values is `600`.",
            "method,p75; average of p75,600!; all 200 visits,up to 1000+ :: But counted over all visits, the p75 is in the bucket up to `1000`. The average is far too good.",
            "visits A,visits B,p75 of A,p75 of B,average; 100,10000?,200,1000,600! :: And the average ignores traffic: if B had `10,000` visits, it would still say `600`.",
            "method,result; average of percentiles,no real visitor!; add the buckets,correct+ :: !!Percentiles cannot be averaged. `600` is the p75 of nobody.",
        ]],
        right: ["add the buckets", [
            "up to,100,200,500,1000,5000; A,60,25,10,4,1; B,5,10,30,40,15 :: The same numbers. Counts, unlike percentiles, can simply be added.",
            "up to,100,200,500,1000,5000; A,60*,25,10,4,1; B,5*,10,30,40,15; sum,65*,-,-,-,- :: First bucket: `60 + 5 = 65`.",
            "up to,100,200,500,1000,5000; A,60,25,10,4,1; B,5,10,30,40,15; sum,65+,35*,40*,44*,16* :: The same for every bucket. Now there is one histogram for both servers.",
            "up to,100,200,500,1000,5000; sum,65,35,40,44,16; seen,-,-,-,-,- :: Together `200` visits. The p75 is visit number `150`. Count from the left.",
            "up to,100,200,500,1000,5000; sum,65*,35,40,44,16; seen,65*,-,-,-,- :: Up to `100 ms`: `65` visits.",
            "up to,100,200,500,1000,5000; sum,65+,35*,40,44,16; seen,65,100*,-,-,- :: Up to `200 ms`: `100` visits.",
            "up to,100,200,500,1000,5000; sum,65+,35+,40*,44,16; seen,65,100,140*,-,- :: Up to `500 ms`: `140`. Still below `150`.",
            "up to,100,200,500,1000,5000; sum,65+,35+,40+,44*,16; seen,65,100,140,184+,- :: Up to `1000 ms`: `184`. Number `150` is in this bucket.",
            "together,p75; 200 visits,up to 1000+ :: !!First add the counts, then read the percentile. This also works for days, countries and releases.",
        ]],
    }, "now|counted / right|wrong");

    bars("q-is-it-noise", "Differences by pure chance (number of shuffles)", [
        "real=88* :: Eight runs before, eight after. The difference is 88 ms.",
        "shuffle_1=12* :: Shuffle all 16 numbers and divide them again. Now the difference is 12 ms, by chance.",
        "shuffle_1=12 shuffle_2=95! :: Next shuffle: 95 ms. Chance can do that too.",
        "shuffles_below_88=18400+ shuffles_88_or_more=1600! :: 20 000 times: about 8% reach 88 ms or more.",
        "allowed_%=5 found_%=8! :: The usual limit is 5%.",
        "allowed_%=5 found_%=8! :: !!Perhaps it is faster, perhaps not. More runs decide, not more hope.",
    ], "looking|normal|as large as the real one");

    bars("q-simpson", "Average time (seconds)", [
        "desktop_before=1 desktop_after=0.9+ :: Desktop became faster.",
        "phone_before=4 phone_after=3.6+ :: Phones became faster too.",
        "total_before=1.3 total_after=2.25! :: But the total is slower!",
        "share_of_phones_before_%=10 share_of_phones_after_%=50* :: The reason: half of the visitors now come with a phone.",
        "total_before=1.3 old_mixture=1.17+ :: Calculated with the old mixture: 1.17 s. Really faster.",
        "total_before=1.3 total_after=2.25! old_mixture=1.17+ :: !!The mixture changed, not the site. Compare within groups.",
    ], "the reason|faster|slower");

    time("wp-flame-chart", "Zoom into a slow click", [
        "Interactions: click=0-320! :: Start at the top: one interaction with 320 ms.",
        "Interactions: click=0-320! | Main: task=20-300* :: Go straight down: one long task.",
        "Interactions: click=0-320! | Main: onClick=20-300* :: What is in it? Your handler.",
        "Interactions: click=0-320! | Main: onClick=20-300 | level_2: filter=25-60* render=60-290* :: Below it are the functions it called. `render` is the wide one.",
        "Interactions: click=0-320! | Main: onClick=20-300 | level_2: filter=25-60+ render=60-290* | level_3: createRow=70-120* layout=120-280! :: Below `render`: a small part creates rows, and a large part is layout.",
        "Main: onClick=20-300 | level_2: filter=25-60+ render=60-290 | level_3: createRow=70-120+ layout_(forced)=120-280! :: Found: a forced layout. DevTools names the line that caused it.",
        "level_3: createRow=70-120+ layout_(forced)=120-280! :: !!Always follow the widest bar downwards until nothing is below it.",
    ], "looking|fine|the cause");

    time("q-self-time", "Self time = the part without anything below it", [
        "level_1: onClick=0-100* | level_2: filter=2-32 render=33-98 | level_3: createRow=40-80 :: Four bars. Which function does the work?",
        "level_1: onClick=0-100* | level_2: filter=2-32? render=33-98? | level_3: createRow=40-80 :: `onClick`: 100 minus 30 minus 65 = 5. It only calls others.",
        "level_1: onClick=0-100 | level_2: filter=2-32+ render=33-98 | level_3: createRow=40-80 :: `filter`: nothing below it. Self 30.",
        "level_1: onClick=0-100 | level_2: filter=2-32+ render=33-98* | level_3: createRow=40-80? :: `render`: 65 - 40 = 25.",
        "level_1: onClick=0-100 | level_2: filter=2-32+ render=33-98 | level_3: createRow=40-80! :: `createRow`: self 40. The most work.",
        "self: createRow_40=0-40! filter_30=40-70+ render_25=70-95+ 5=95-100+ :: !!All self times together are exactly the length of the recording. Start with the largest one.",
    ], "calculating|counted|most work|subtract");

    bars("q-many-small-calls", "Self time by function (ms)", [
        "sortProducts=60* :: In the flame chart `sortProducts` is easy to see: one wide bar.",
        "sortProducts=60 layout=45* :: The layout too.",
        "sortProducts=60 layout=45 formatPrice_x_1=0.05* :: One call of `formatPrice` is as thin as a hair.",
        "sortProducts=60 layout=45 formatPrice_x_1000=50* :: But there are many.",
        "sortProducts=60 layout=45 formatPrice_x_4000=200! :: 4000 calls: 200 ms. Only the Bottom-up view shows this.",
        "sortProducts=60 layout=45 formatPrice_x_4000=4+ :: Create the formatter once: nearly gone.",
        "sortProducts=60 layout=45 formatPrice_x_4000=4+ :: !!Look at the chart **and** at the sum by name.",
    ], "looking|fixed|hidden giant", " ms");

    time("wp-soft-nav", "One visit in a single-page app", {
        classic: ["classic", [
            "app: /home=0-1200* | measured: /home=0-1200* :: The visitor opens `/home`. This is a real page load, so the browser measures it.",
            "app: /home=0-3000+ | measured: /home=0-3000* | ^LCP=1200 :: The main content is painted after `1.2 s`. This is the only LCP of the whole visit.",
            "app: /home=0-3000+ /search=3000-4500* | measured: /home=0-4500* | ^LCP=1200 :: A click: JavaScript changes the URL to `/search`. For the browser it is still the same document.",
            "app: /home=0-3000+ /search=3000-7000* | problem: slow_filter=4500-5500! | measured: /home=0-7000! | ^LCP=1200 :: A slow filter on `/search` gives a bad INP. It is counted for `/home`.",
            "app: /home=0-3000+ /search=3000-7000+ /item=7000-8000* | measured: /home=0-8000* | ^LCP=1200 :: The next click shows `/item`. No new measurement starts.",
            "app: /home=0-3000+ /search=3000-7000+ /item=7000-12000* | problem: slow_filter=4500-5500! slow_photo=7000-11000! | measured: /home=0-12000* | ^LCP=1200 :: The photo on `/item` needs `4 s`. No LCP records it.",
            "app: /home=0-3000+ /search=3000-7000+ /item=7000-12000+ | measured: /home=0-12000! | ^LCP=1200 :: The report: one page, `/home`, with `LCP 1.2 s` and the INP of `/search`.",
            "measured: /home=0-12000! :: !!One set of values for three pages: loading looks too good, and slow clicks stand at the wrong address.",
        ]],
        soft: ["Chrome 151+", [
            "app: /home=0-1200* | measured: /home=0-1200* :: The first page is measured as before.",
            "app: /home=0-3000+ | measured: /home=0-3000* | ^LCP=1200 :: `/home` has `LCP 1.2 s`.",
            "app: /home=0-3000+ /search=3000-4500* | measured: /home=0-3000+ /search=3000-4500* :: A click, a new URL and new content on the screen: Chrome recognises a soft navigation and starts a new measurement.",
            "app: /home=0-3000+ /search=3000-7000* | problem: slow_filter=4500-5500! | measured: /home=0-3000+ /search=3000-7000! :: The slow filter now counts for `/search`, where it happens.",
            "app: /home=0-3000+ /search=3000-7000+ /item=7000-8000* | measured: /home=0-3000+ /search=3000-7000+ /item=7000-8000* :: The next page gets its own measurement.",
            "app: /home=0-3000+ /search=3000-7000+ /item=7000-12000* | problem: slow_photo=7000-11000! | measured: /home=0-3000+ /search=3000-7000+ /item=7000-12000! | ^item_LCP=11000 :: Now the slow photo shows up: `LCP 4 s` for `/item`.",
            "measured: /home=0-3000+ /search=3000-7000+ /item=7000-12000+ | TTFB: document=0-300+ 0=3000-7000? 0=7000-12000? :: Careful: after a soft navigation TTFB is `0`, because no document is requested. Do not mix these zeros with real page loads.",
            "measured: /home=0-3000+ /search=3000-7000! /item=7000-12000! :: !!Each page gets its own values at the right address, so you know which page to fix.",
        ]],
    }, "now|done|problem");

    grid("q-is-soft-nav", "All three conditions?", [
        "event,interaction,new URL,paint,soft nav?; A product,?,?,?,?; B menu,?,?,?,?; C slide show,?,?,?,?; D search,?,?,?,? :: Three questions for each event.",
        "event,interaction,new URL,paint,soft nav?; A product,yes*,yes*,yes*,yes+; B menu,?,?,?,?; C slide show,?,?,?,?; D search,?,?,?,? :: A: click, new URL, new content.",
        "event,interaction,new URL,paint,soft nav?; A product,yes,yes,yes,yes+; B menu,yes,no!,yes,no; C slide show,?,?,?,?; D search,?,?,?,? :: B: the URL stays the same.",
        "event,interaction,new URL,paint,soft nav?; A product,yes,yes,yes,yes+; B menu,yes,no!,yes,no; C slide show,no!,yes,yes,no; D search,?,?,?,? :: C: a timer, not a person.",
        "event,interaction,new URL,paint,soft nav?; A product,yes,yes,yes,yes+; B menu,yes,no!,yes,no; C slide show,no!,yes,yes,no; D search,yes,yes,yes,yes* :: D: formally yes, with every key.",
        "event,interaction,new URL,paint,soft nav?; A product,yes,yes,yes,yes+; B menu,yes,no!,yes,no; C slide show,no!,yes,yes,no; D search,yes,yes,yes,yes* :: !!The rule looks at signals, not at meaning. Change the URL only when it really is a new page.",
    ], "check|counts|missing");

    bars("q-inp-per-route", "INP by route (ms)", [
        "/home=60* :: One value for the whole visit. `/home` is loaded, and the first click takes `60 ms`.",
        "/home=80* :: A second click takes `80 ms`. The slowest so far is `80 ms`.",
        "/home=90* :: A soft navigation to `/search`. A key takes `90 ms`, but the browser still counts it for `/home`.",
        "/home=410! :: The next key takes `410 ms`. The report says `/home` is slow, and the team searches in the wrong place.",
        "/home=80+ :: Now with one value per page. At the soft navigation, `/home` is closed with its own `80 ms`.",
        "/home=80+ /search=90* :: `/search` starts a new value. The first key takes `90 ms`.",
        "/home=80+ /search=410! :: The slow key takes `410 ms` and lands on `/search`, where it happened.",
        "/home=80+ /search=410! /item=120* :: The next soft navigation closes `/search`. On `/item` a click takes `120 ms`.",
        "old_report_/home=410! /home=80+ /search=410! /item=120+ :: !!The same clicks, two reports. A number is only useful if it stands next to the right address.",
    ], "now|good|slow", " ms");

    bars("q-spa-mpa", "Waiting time for the whole visit (s)", [
        "SPA,_1_page=3.2! MPA,_1_page=1.6+ :: One page: the SPA pays its entrance fee.",
        "SPA,_3_pages=4.6 MPA,_3_pages=3.8+ :: Three pages: the MPA is still ahead.",
        "SPA,_5_pages=6 MPA,_5_pages=6 :: Five pages: a draw.",
        "SPA,_8_pages=8.1+ MPA,_8_pages=9.3 :: Eight pages: now the SPA wins.",
        "SPA,_5_pages=6 MPA,_prerendered=4+ :: But if half of the clicks are prerendered, the MPA is clearly ahead again.",
        "SPA,_8_pages=8.1 MPA,_prerendered=5.8+ :: !!Ask how many pages a visit really has. The architecture follows from this number.",
    ], "now|better|worse", " s");

    flow("wp-tree-shaking", "What ends up in the bundle?", "e:entry.js@0,1 a:add()@1.5,0 t:bigTable()@1.5,1 r:registry.js@1.5,2 u:unused@3,2 b:bundle.js@3,0.5", "e>a e>t e>r r>u a>b t>b r>b", [
        "e* a t r u b e>t~ e>r~ r>u a>b~ t>b~ r>b~ :: The bundler starts at the entry file.",
        "e+ e>a* a* t r u b e>t~ e>r~ r>u a>b~ t>b~ r>b~ a=imported :: It finds `import { add }`: this function is needed.",
        "e+ e>a+ a+ a>b* t! b* r u e>t~ e>r~ r>u t>b~ r>b~ t=nobody_imports_it :: `bigTable` is in the same file, but nobody asks for it. It is left out.",
        "e+ e>r* r* a+ e>a+ a>b+ t~ u b r>u e>t~ t>b~ r>b~ r=sets_a_global :: `registry.js` does something while loading: it sets a global object.",
        "e+ e>r+ r? r>b* u! a+ e>a+ a>b+ t~ b* r>u e>t~ t>b~ r=side_effect :: Nobody uses its export, but the side effect must stay.",
        "e+ e>r+ r+ r>b+ u~ r>u~ a+ e>a+ a>b+ t~ b+ e>t~ t>b~ :: The bundle contains `add` and the one line with the side effect.",
        "e+ e>r+ r+ r>b+ u~ r>u~ a+ e>a+ a>b+ t~ b+ e>t~ t>b~ :: !!Write modules that do nothing while loading. Then the bundler can leave out what is not needed.",
    ], { px: 185, legend: "looking|included|left out|must stay" });

    rows("q-lodash", "How much of the library is loaded?", {
        all: ["from \"lodash\"", [
            "code: import_{debounce}* | bundle: :: The code needs one function and imports it from `lodash`.",
            "code: import_{debounce} | file: lodash.js* :: The bundler opens the file of the package.",
            "file: lodash.js | format: CommonJS? :: It is written as CommonJS, the old module format.",
            "file: one_large_object? | contains: debounce map chunk template ... :: The file exports one object with about `300` functions, put together while the code runs.",
            "bundler: cannot_look_inside! | needed: debounce_only? :: While building, the bundler cannot be sure which parts are used by others inside.",
            "bundle: debounce+ map! chunk! template! ...! :: To be safe it takes everything.",
            "used: 1_function+ | shipped: ~300_functions! | size: ~70_KB! :: The visitor downloads and runs about `70 KB` for one function.",
            "code: from_\"lodash/debounce\"* | bundle: debounce+ helpers+ :: A way out without changing the library: import the single file of the function.",
            "size: ~70_KB! :: !!The curly braces look economical, but with a CommonJS package they save nothing.",
        ]],
        one: ["from \"lodash-es\"", [
            "code: import_{debounce}* | bundle: :: The same code, but the import comes from `lodash-es`.",
            "file: lodash-es* | format: ES_modules+ :: The package has the same functions as ES modules.",
            "file: export_debounce export_map export_chunk export_... :: Each function is an export of its own.",
            "bundler: sees_the_borders+ | follows: debounce* :: `import` and `export` can be read while building, so the bundler follows only `debounce`.",
            "bundle: debounce+ :: It puts `debounce` into the bundle.",
            "bundle: debounce+ isObject+ now+ toNumber+ :: It adds the helpers that `debounce` imports itself.",
            "bundle: debounce+ isObject+ now+ toNumber+ | left_out: map~ chunk~ template~ ...~ :: Everything else is left out. This is called tree shaking.",
            "lodash: ~70_KB! | lodash-es: ~1-2_KB+ :: The same line of code, and a very different download.",
            "size: ~1-2_KB+ :: !!Not the import syntax decides, but how the package was built.",
        ]],
    }, "looking|included|too much|unclear");

    rows("q-chunks", "Five modules, four pages", [
        "modules: react chart payment date_helper design_system :: Where should each module go?",
        "chart: only_on_/list* | with_its_page: chart+ :: `chart` is needed on one page only: load it there.",
        "payment: only_on_/checkout* | with_its_page: chart+ payment+ :: The same for `payment`.",
        "react: all_pages,_changes_rarely* | vendor_chunk: react+ :: `react` is needed everywhere and hardly ever changes. Its own chunk stays in the cache.",
        "design_system: all_pages,_changes_weekly* | shared_chunk: design_system+ :: Changes more often, so it is separate from `react`.",
        "date_helper: 2_pages,_4_KB* | duplicate: date_helper+ :: 4 KB are not worth a request of their own.",
        "/list: vendor+ shared+ list+ chart+ | /checkout: vendor+ shared+ checkout+ payment+ :: !!Who needs it, and how often does it change? These two questions sort every module.",
    ], "deciding|its place");

    time("wp-render-strategies", "Visible and usable", {
        csr: ["CSR", [
            "page: empty=0-90* | screen: white=0-90! :: The CDN delivers an HTML page with almost nothing in it.",
            "page: empty=0-90+ load_JS=90-400* | screen: white=0-400! :: The browser finds the script and starts to download it. The screen stays white.",
            "page: empty=0-90+ load_JS=90-690+ | screen: white=0-690! :: The JavaScript is there at `690 ms`.",
            "page: empty=0-90+ load_JS=90-690+ run=690-990* | screen: white=0-990! :: It runs and builds the components.",
            "page: empty=0-90+ load_JS=90-690+ run=690-990+ API=990-1240* | screen: white=0-1240! :: Only now does the code ask for the data.",
            "page: empty=0-90+ load_JS=90-690+ run=690-990+ API=990-1240+ | screen: white=0-1240! works=1240-1400+ | ^visible+usable=1240 :: The data arrives and the page is drawn. It is visible and usable at the same moment.",
            "page: empty=0-90+ load_JS=90-690! run=690-990! API=990-1240! | screen: white=0-1240! works=1240-1400+ :: Four steps wait for each other in a row: HTML, script, run, data.",
            "screen: white=0-1240! works=1240-1400+ | ^visible+usable=1240 :: !!CSR shows everything late, but with no dead time. Fine behind a login, bad for a first impression.",
        ]],
        ssr: ["SSR", [
            "page: data=0-180* | screen: white=0-180! :: The request reaches the server. It loads the data first.",
            "page: data=0-180+ render=180-250* | screen: white=0-250! :: It builds the finished HTML for this request.",
            "page: data=0-180+ render=180-250+ HTML=250-300* | screen: white=0-300! :: The HTML travels to the browser.",
            "page: data=0-180+ render=180-250+ HTML=250-300+ load_JS=300-500* | screen: white=0-300! visible=300-500* | ^visible=300 :: After `300 ms` the content is visible.",
            "page: data=0-180+ render=180-250+ HTML=250-300+ load_JS=300-700* | screen: white=0-300! dead=300-700? | visitor: click_lost=600-640! :: The visitor clicks a button. Nothing happens: no event handler is connected yet.",
            "page: data=0-180+ render=180-250+ HTML=250-300+ load_JS=300-900+ hydrate=900-1100* | screen: white=0-300! dead=300-1100? :: The JavaScript is there. Hydration starts: the components run once more.",
            "page: data=0-180+ render=180-250+ HTML=250-300+ load_JS=300-900+ hydrate=900-1200+ | screen: white=0-300! dead=300-1200? works=1200-1400+ | ^usable=1200 :: After `1200 ms` the page reacts.",
            "screen: white=0-300! dead=300-1200? works=1200-1400+ | ^visible=300 usable=1200 :: Between seeing and using lies a gap of `900 ms`.",
            "screen: white=0-300! dead=300-1200? works=1200-1400+ :: !!SSR is early to see and late to use. The gap is the price of hydration.",
        ]],
        islands: ["SSG + islands", [
            "page: HTML=0-40* | screen: white=0-40! :: The HTML was built once at the release. The CDN only has to deliver it.",
            "page: HTML=0-90+ | screen: white=0-90! visible=90-150* | ^visible=90 :: The content is visible after `90 ms`.",
            "page: HTML=0-90+ JS=90-150* | screen: white=0-90! text=90-150+ :: Only the interactive parts, the islands, load JavaScript.",
            "page: HTML=0-90+ JS=90-150+ hydrate=150-180* | screen: white=0-90! text=90-180+ :: Only those islands are hydrated. Text and images stay plain HTML.",
            "page: HTML=0-90+ JS=90-150+ hydrate=150-180+ | screen: white=0-90! text=90-180+ works=180-1400+ | ^usable=180 :: The page is usable after `180 ms`.",
            "screen: white=0-90! dead=90-180? works=180-1400+ | ^visible=90 usable=180 :: The dead time is only `90 ms`.",
            "CSR: usable=0-1240! | SSR: usable=0-1200! | islands: usable=0-180+ :: Compare when a click works.",
            "page: HTML=0-90+ JS=90-150+ hydrate=150-180+ | screen: white=0-90! works=180-1400+ :: The limit: HTML from the CDN is the same for everybody.",
            "screen: white=0-90! works=180-1400+ | ^visible=90 usable=180 :: !!What does not react needs no JavaScript: visible early and usable almost at once.",
        ]],
    }, "running|done|nothing to see|visible, but dead");

    bars("q-visible-usable", "Milliseconds until visible / usable", [
        "CSR_visible=1240! CSR_usable=1240 :: CSR: both at the same time, and both late.",
        "CSR_visible=1240! SSR_visible=300+ SSR_usable=1200 :: SSR: visible after 300 ms, usable after 1200.",
        "SSR_gap=900! SSG_visible=90+ SSG_usable=990 :: SSG: even earlier, with the same gap of 900 ms.",
        "SSR_gap=900! SSG_gap=900! islands_visible=90+ islands_usable=180+ :: Islands: a tenth of the JavaScript, a tenth of the gap.",
        "CSR_gap=0 SSR_gap=900! SSG_gap=900! islands_gap=90+ :: The gap is the time in which clicks are lost.",
        "SSR_gap=900! islands_gap=90+ :: !!The place where HTML is made decides about \"visible\". The amount of JavaScript decides about \"usable\".",
    ], "now|good|bad", " ms");

    flow("q-static-hole", "A static page with one personal number", "v:Visitor@0,1 c:CDN@1.6,0.2 o:Origin@3.2,0.2 p:Price_API@1.6,1.8", "v>c c>o v>p c>v", {
        ssr: ["everything personal", [
            "v c o p~ v>p~ c>v~ v=ann c=cache o=server :: `95%` of the product page is the same for everybody. Only the price depends on the customer.",
            "v* v>c* c o p~ v>p~ c>v~ v=ann :: Ann asks for the product page.",
            "v c! c>o* o p~ v>p~ c>v~ c=may_not_store_it :: The page contains her personal price, so the CDN must not keep it. It passes the request on.",
            "v c o* c>o+ p~ v>p~ c>v~ o=builds_all_of_it :: The origin builds the whole page: texts, images and price.",
            "v+ c c>o+ c>v* o+ p~ v>p~ v=sees_49.00 :: The finished page travels back to Ann.",
            "v* v>c* c! c>o* o* p~ v>p~ c>v~ v=bob o=builds_it_again :: Bob asks for the same product. Everything is built again, for one different number.",
            "v c! o! c>o! p~ v>p~ c>v~ o=1,000,000_pages c=no_help :: With a million requests the origin builds a million full pages.",
            "v c! o! p~ v>p~ :: !!One personal number makes `100%` of the page expensive.",
        ]],
        hole: ["static + hole", [
            "v c+ o~ p c>o~ v>p~ c>v~ c=page_without_price :: The page without the price is static. A copy lies in the CDN.",
            "v* v>c* c o~ p c>o~ v>p~ c>v~ v=ann :: Ann asks for the product page.",
            "v+ c+ c>v* o~ c>o~ p v>p~ v=sees_the_page :: The CDN answers at once. The origin is not asked.",
            "v+ c+ o~ c>o~ p c>v~ v>p~ v=empty_price_box :: The page has a reserved place for the price, with a `min-width`.",
            "v* v>p* p* c+ o~ c>o~ c>v~ p=looks_up_the_price :: Only the price is asked for separately.",
            "v+ p+ v>p+ c+ o~ c>o~ c>v~ p=49.00 v=fills_the_hole :: The small answer arrives and fills the box. Nothing else moves.",
            "v* v>c* c+ p o~ c>o~ v>p~ c>v~ v=bob c=same_copy :: Bob asks. He gets exactly the same copy from the CDN.",
            "v* v>p* p+ c+ o~ c>o~ c>v~ p=44.10 v=bob_sees_44.10 :: Only his price is different: `44.10`.",
            "v+ p+ c+ o~ c>o~ c>v~ v>p+ v>c+ :: !!Separate what is the same for everybody from what is personal: cache the first, ask only for the second.",
        ]],
    }, { px: 180, legend: "now|good|expensive" });

    rows("q-hydration-gap", "Which parts need JavaScript?", [
        "all: menu_25! article_110! like_20! comments_170! form_40! footer_15! :: Everything is hydrated: 380 ms.",
        "text: article~ comments~ footer~ | reacts: menu_25 like_20 form_40 :: Text never reacts. 295 ms were for nothing.",
        "now: menu_25* like_20* | later: form_40? :: The form is far below. Nobody can touch it yet.",
        "now: menu_25+ like_20+ | later: form_40? | start: 45_ms+ :: At the start 45 ms are left.",
        "now: menu_25+ like_20+ | visible: form_40* :: The visitor scrolls down: now the form is hydrated.",
        "start: 45_ms+ | instead_of: 380_ms! :: !!Two questions for each part: does it react at all, and does it have to react now?",
    ], "now|works|unnecessary|waits");

    flow("wp-react-rerender", "Who renders after a click on the menu?", "p:Page@1.5,0 m:Menu@0.6,1.1 l:SlowList@2.4,1.1 a:Row@1.8,2.2 b:Row@3,2.2", "p>m p>l l>a l>b", {
        up: ["state in Page", [
            "p* m l a b p=open=false :: The state `open` lives in `Page`. Only `Menu` uses it.",
            "p m* l a b p=open=false m=click :: The visitor clicks on the menu.",
            "p* m p>m* l a b p=setOpen(true) :: The click calls `setOpen`, and that is state of `Page`.",
            "p! m p>m l a b p=renders :: A component with changed state renders again.",
            "p! m* p>m* p>l l a b m=renders :: It renders its children. `Menu` needs the new value.",
            "p! m+ p>l* l! a b l=renders_too :: `SlowList` renders too, although none of its data has changed.",
            "p! m+ l! l>a* l>b* a! b! p>l :: And so do all its rows.",
            "p! m l! a! b! l=6_renders :: After five clicks the slow list has rendered `6` times: once at the start and once per click.",
            "p! m! l! a! b! :: !!The state lives too high. One click in the menu renders everything below `Page`.",
        ]],
        down: ["state in Menu", [
            "p m* l a b m=open=false :: Now the state lives in `Menu`, the only place that needs it.",
            "p+ m+ l+ a+ b+ p>m p>l l>a l>b l=1_render :: At the start every component renders once.",
            "p m* l a b m=click :: The same click on the menu.",
            "p m* l a b m=setOpen(true) :: `setOpen` changes state of `Menu` itself.",
            "p m* l a b m=renders :: `Menu` renders again.",
            "p~ m+ l~ a~ b~ p=not_touched :: React works from there downwards only. `Page` is above, so it does not render.",
            "p~ m+ l~ a~ b~ l=not_touched :: `SlowList` and its rows are not below `Menu`. They are not touched.",
            "p m+ l+ a b l=still_1_render :: After five clicks the slow list has still rendered only `1` time.",
            "p+ m+ l+ a+ b+ :: !!Put the state where it is used. Here no `memo` is necessary.",
        ]],
    }, { px: 165, legend: "now|quiet|unnecessary" });

    rows("q-memo-props", "Does memo recognise the props?", {
        bad: ["new function each time", [
            "list: Row_a Row_b Row_c | memo: keeps_last_props? :: Three rows wrapped in `memo`. A row is skipped only if every prop is the same as last time.",
            "render_1: onSelect=fn1* | rows: a* b* c* | renders: 3 :: First render. The arrow function `() => setSelected(item)` creates `fn1` for row a, and every row renders.",
            "click: 1* | parent: renders* | renders: 3 :: A click on the button changes state in `List`. The list renders.",
            "parent: renders | Row_a: item=a onSelect=fn2* | renders: 3 :: The arrow function is written inside the render, so it is created again: `fn2`.",
            "Row_a: item:_a_===_a+ | onSelect: fn1_===_fn2?* | renders: 3 :: `memo` compares prop by prop. `item` is the same.",
            "Row_a: item:_a_===_a+ | onSelect: fn1_===_fn2?_no! | renders: 3 :: Two functions with the same text are still two different objects.",
            "rows: a! b! c! | renders: 6! :: So all three rows render again.",
            "click: 2* | rows: a! b! c! | renders: 9! :: The second click does the same: new functions, three more renders.",
            "rows: 3 | clicks: 2 | renders: 9! :: !!A single prop that is new every time makes `memo` useless.",
        ]],
        good: ["stable function", [
            "list: Row_a Row_b Row_c | select: useCallback+ :: The same rows. Now the function is created with `useCallback` and `[]` as dependencies.",
            "render_1: onSelect=select* | rows: a* b* c* | renders: 3 :: First render: every row renders, as before.",
            "click: 1* | parent: renders* | renders: 3 :: A click changes state in `List`. The list renders.",
            "parent: renders | Row_a: item=a onSelect=select* | renders: 3 :: `useCallback` hands out the function of the first render again.",
            "Row_a: item:_a_===_a+ | onSelect: select_===_select?* | renders: 3 :: `memo` compares prop by prop.",
            "Row_a: item:_a_===_a+ | onSelect: select_===_select+ | renders: 3 :: Both props are the same.",
            "rows: a~ b~ c~ | renders: 3+ :: React skips all three rows.",
            "click: 2* | rows: a~ b~ c~ | renders: 3+ :: The second click: skipped again.",
            "rows: 3 | clicks: 2 | renders: 3+ :: !!Same props, no work: `3` renders instead of `9`. The React Compiler keeps such functions stable for you.",
        ]],
    }, "now|the same|different|comparing");

    rows("q-context-split", "The cart changes four times", {
        one: ["one context", [
            "context: theme=dark cart=0 | ThemeButton: not_yet_rendered~ | renders: 0 :: One context holds `{ theme, cart }`. The button reads only the theme.",
            "context: theme=dark cart=0 | ThemeButton: draws_dark* | renders: 1 :: First render. The button calls `use(All)` and takes `theme` out of the object.",
            "context: theme=dark cart=1* | ThemeButton: waiting? | renders: 1 :: A click changes the cart to `1`. The provider gets a new object `{ theme, cart }`.",
            "context: theme=dark cart=1 | compare: old_object_!==_new_object! | ThemeButton: must_render! | renders: 1 :: React compares the context value as a whole. It does not know which part the button uses.",
            "context: theme=dark cart=1 | ThemeButton: draws_dark! | renders: 2 :: The button renders again and draws the same `dark`. `memo` does not help against a context change.",
            "context: theme=dark cart=2* | ThemeButton: draws_dark! | renders: 3 :: Second click: again a new object, again the same picture.",
            "context: theme=dark cart=3* | ThemeButton: draws_dark! | renders: 4 :: Third click: the same.",
            "context: theme=dark cart=4* | ThemeButton: draws_dark! | renders: 5 :: Four cart changes, five renders, and the colour never changed.",
            "buttons_that_read_theme: 200! | renders_per_click: 200! | after_4_clicks: 800_wasted! :: With `200` components that use only the theme, every click renders all of them for nothing.",
            "cart: changes_often! | theme: changes_rarely? | one_object: tied_together! :: !!One fast value drags all the others along. Everybody who reads a context renders when its value changes.",
        ]],
        two: ["two contexts", [
            "Theme: dark | Cart: 0 | ThemeButton: not_yet_rendered~ | renders: 0 :: Now there are two contexts, separated by how fast their values change.",
            "Theme: dark | Cart: 0 | ThemeButton: draws_dark* | renders: 1 :: First render. The button calls `use(Theme)` and subscribes only to the theme.",
            "Theme: dark | Cart: 1* | ThemeButton: waiting? | renders: 1 :: A click changes the cart. Only the `Cart` provider gets a new value.",
            "Theme: dark+ | Cart: 1 | ThemeButton: quiet+ | renders: 1 :: The `Theme` value is still `\"dark\"`, the same as before. The button does not read the cart, so it stays quiet.",
            "Theme: dark | Cart: 1 | CartBadge: draws_1* | ThemeButton: quiet+ :: Who does read the cart, such as a badge, renders. That work is needed.",
            "Theme: dark | Cart: 4* | ThemeButton: quiet+ | renders: 1 :: After four changes the button has still rendered once. With one context it was `5` times.",
            "Theme: light* | Cart: 4 | ThemeButton: must_render? | renders: 1 :: Now the visitor switches the theme. That is a value the button reads.",
            "Theme: light | Cart: 4 | ThemeButton: draws_light* | renders: 2 :: The button renders, and this time the picture really changes.",
            "very_fast_values: store_with_selectors? | rare_values: context+ :: For values that change all the time, a store with selectors (Zustand, Redux) is the better tool.",
            "Theme: separate+ | Cart: separate+ | ThemeButton: renders_when_needed+ :: !!Do not share by topic, share by speed of change.",
        ]],
    }, "changes|quiet|unnecessary|waiting");

    time("q-deferred", "One new letter, slow list (120 ms)", {
        plain: ["without", [
            "React: =0-0~ | screen: sho=0-250 :: The field shows `sho`. The list below needs `120 ms` to render, the field only `5 ms`.",
            "React: =0-0~ | typing: e=0-5* | screen: sho=0-250? :: The visitor types `e`. The text is now `shoe`, but nothing is painted yet.",
            "React: field+list=0-60* | typing: e=0-5+ | screen: sho=0-250? :: React renders the field and the list as one job. The screen still shows `sho`.",
            "React: field+list=0-60* | typing: e=0-5+ s=60-65? | screen: sho=0-250? :: At `60 ms` the next letter `s` arrives. The thread is busy, so it has to wait.",
            "React: field+list=0-125+ | typing: e=0-5+ s=60-125! | screen: sho=0-125! shoe=125-250+ :: Only at `125 ms` is the letter `e` visible. The visitor waited for the list to see what they typed.",
            "React: field+list=0-125+ field+list=125-250* | typing: e=0-5+ s=60-125! | screen: sho=0-125! shoe=125-250+ :: Now React handles `s`: field and list again, another `125 ms`.",
            "React: field+list=0-125+ field+list=125-250+ | typing: e=0-5+ s=60-250! | screen: sho=0-125! shoe=125-250+ shoes=250-300+ :: `shoes` appears at `250 ms`, that is `190 ms` after the key press.",
            "React: field+list=0-125! field+list=125-250! | typing: e=0-5+ s=60-250! | screen: sho=0-125! shoe=125-250+ shoes=250-300+ :: The list for `shoe` was already out of date when it appeared, but React had to finish it.",
            "React: field+list=0-125! field+list=125-250! | typing: e=0-5+ s=60-250! | screen: sho=0-125! shoe=125-250+ shoes=250-300+ :: !!The slow part holds back the urgent one: every letter waits for a whole list.",
        ]],
        deferred: ["useDeferredValue", [
            "React: =0-0~ | screen: sho=0-200 :: The same page. The list now gets `useDeferredValue(text)` and is wrapped in `memo`.",
            "React: =0-0~ | typing: e=0-5* | screen: sho=0-200? :: The visitor types `e`. The text is now `shoe`.",
            "React: field=0-5* | typing: e=0-5+ | screen: sho=0-5 shoe=5-200+ :: First React renders only the field. The list still gets `sho`, so `memo` skips it. The letter is visible after `5 ms`.",
            "React: field=0-5+ list=5-60* | typing: e=0-5+ | screen: sho=0-5 shoe=5-200+ :: Then React renders the list for `shoe` in the background. This render can be interrupted.",
            "React: field=0-5+ list=5-60? | typing: e=0-5+ s=60-65* | screen: sho=0-5 shoe=5-200+ :: At `60 ms` the next letter `s` arrives, while the list is only half done.",
            "React: field=0-5+ list=5-60! | typing: e=0-5+ s=60-65+ | screen: sho=0-5 shoe=5-200+ :: React pauses the list, and because its text is old now, throws the unfinished work away.",
            "React: field=0-5+ list=5-60! field=60-65* | typing: e=0-5+ s=60-65+ | screen: sho=0-5 shoe=5-65+ shoes=65-200+ :: The field comes first again. `shoes` is visible after `5 ms`.",
            "React: field=0-5+ list=5-60! field=60-65+ list=65-185* | typing: e=0-5+ s=60-65+ | screen: sho=0-5 shoe=5-65+ shoes=65-200+ :: No more letters. React starts the list again, now for `shoes`.",
            "React: field=0-5+ list=5-60! field=60-65+ list=65-185+ | typing: e=0-5+ s=60-65+ | screen: sho=0-5 shoe=5-65+ shoes=65-200+ :: At `185 ms` the list matches the field.",
            "React: field=0-5+ list=5-60! field=60-65+ list=65-185+ | typing: e=0-5+ s=60-65+ | screen: sho=0-5 shoe=5-65+ shoes=65-200+ :: !!The list is not faster, but it no longer stands in the way. If it is long, virtualise it too.",
        ]],
    }, "rendering|done|blocked / thrown away|waiting");

    time("wp-third-party", "Four moments to load foreign scripts", [
        "own: HTML+CSS=0-300* | third_party: tags=0-500! chat=500-900! | screen: white=0-900! :: Everything in the head: your page waits for strangers.",
        "own: HTML+CSS=0-300+ | third_party: tags=100-600? chat=600-1000? | screen: white=0-300 content=300-1500+ :: With `async` nobody waits any more. The content is there after 300 ms.",
        "own: HTML+CSS=0-300+ | main_thread: tags=600-700! chat=1000-1340! | screen: white=0-300 content=300-1500+ :: But the scripts still run, when the first clicks arrive.",
        "own: HTML+CSS=0-300+ | main_thread: tags=600-660+ | on_click: chat=1200-1500* | screen: white=0-300 content=300-1500+ :: The chat now starts only when somebody clicks on it.",
        "own: HTML+CSS=0-300+ | main_thread: tags=600-660+ | on_click: chat=1200-1500~ | screen: white=0-300 content=300-1500+ :: 98% of the visitors never load it.",
        "own: HTML+CSS=0-300+ | main_thread: tags=600-660+ | screen: white=0-300 content=300-1500+ :: !!Remove, delay, facade. Only what is left may load with `async`.",
    ], "now|good|blocks|in the background");

    time("q-spof", "The chat server does not answer", {
        blocking: ["in the head", [
            "parser: =0-0~ | screen: white=0-33? :: The head contains `<script src=\"https://chat.example/w.js\">` without `async`.",
            "parser: head=0-1* | screen: white=0-33? :: The parser reads the head and reaches the chat script.",
            "parser: head=0-1+ blocked=1-4? | chat: asks=1-4* | screen: white=0-33? :: It must run the script before it reads on. So it asks the chat server and waits.",
            "parser: head=0-1+ blocked=1-10! | chat: asks=1-10? | screen: white=0-10! :: The server accepts the connection but never answers. After `10 s` the page is still white.",
            "parser: head=0-1+ blocked=1-20! | chat: asks=1-20? | screen: white=0-20! :: `20 s`. The HTML and your files may be ready, but the parser may not go past the tag.",
            "parser: head=0-1+ blocked=1-30! | chat: asks=1-30! | screen: white=0-30! :: `30 s` of white page. Most visitors have left long ago.",
            "parser: head=0-1+ blocked=1-30! body=30-31* | chat: asks=1-30! | screen: white=0-30! :: Only now does the browser give up on the script. The parser continues with the body.",
            "parser: head=0-1+ blocked=1-30! body=30-31+ | chat: asks=1-30! | screen: white=0-30.8! page=30.8-33+ :: The content appears at `30.8 s`: the `30 s` timeout plus the `0.8 s` the page needs.",
            "parser: head=0-1+ blocked=1-30! body=30-31+ | chat: asks=1-30! | screen: white=0-30.8! page=30.8-33+ :: !!A single point of failure: a company that you do not control has switched off your shop.",
        ]],
        async: ["async", [
            "parser: =0-0~ | screen: white=0-33? :: The same page and the same broken chat server, but the tag has `async`.",
            "parser: head=0-0.3* | screen: white=0-33? :: The parser reaches the chat script.",
            "parser: head=0-0.3+ body=0.3-0.8* | chat: asks=0.3-4? | screen: white=0-33? :: The script is requested on the side. The parser does not wait and reads the body.",
            "parser: head=0-0.3+ body=0.3-0.8+ | chat: asks=0.3-4? | screen: white=0-0.8 page=0.8-33+ :: The content is visible after `0.8 s`. The chat request is still open.",
            "parser: head=0-0.3+ body=0.3-0.8+ | chat: asks=0.3-10? | screen: white=0-0.8 page=0.8-33+ :: `10 s`: the visitor is reading and clicking. Nobody notices the silent server.",
            "parser: head=0-0.3+ body=0.3-0.8+ | chat: asks=0.3-30? | screen: white=0-0.8 page=0.8-33+ :: `30 s`: the request is still waiting.",
            "parser: head=0-0.3+ body=0.3-0.8+ | chat: asks=0.3-30! gives_up=30-31! | screen: white=0-0.8 page=0.8-33+ :: The browser gives up. Only the chat button is missing.",
            "parser: head=0-0.3+ body=0.3-0.8+ | chat: asks=0.3-30! | screen: white=0-0.8 page=0.8-33+ | ^blocking_would_show=30.8 :: Compare: without `async` the content would appear only now, at `30.8 s`.",
            "parser: head=0-0.3+ body=0.3-0.8+ | chat: asks=0.3-30! | screen: white=0-0.8 page=0.8-33+ | ^blocking_would_show=30.8 :: !!The same failure, but only the chat is missing. Test it: block the domain in DevTools.",
        ]],
    }, "now|works|blocked|waiting", " s");

    rows("q-chat-facade", "1000 visitors, 20 want the chat", {
        all: ["load for everybody", [
            "page: shown+ | chat_script: 400_KB_and_340_ms? | used_by: 2%? :: The script costs `400 KB` and `340 ms` of main thread. Only `2%` use the chat.",
            "page: loaded+ | then: load_chat_for_everybody* | loaded: nothing~ :: The plan: load the script after the page, for every visitor.",
            "visitor_1: downloads_400_KB* | main_thread: busy_340_ms! | chat: never_opened! :: Visitor 1 pays the full price and never opens the chat.",
            "visitors: 100* | downloaded: 40_MB! | chats_used: 2 :: After `100` visitors: `40 MB` sent, `2` chats used.",
            "visitors: 500* | downloaded: 200_MB! | chats_used: 10 :: After `500`: `200 MB` and `10` chats.",
            "visitors: 1000* | downloaded: 400_MB! | useful: 8_MB+ :: After `1000`: `400 MB` sent, but only `20` x 400 KB = `8 MB` were useful.",
            "people_without_chat: 980! | wasted_data: 392_MB! | wasted_main_thread: 333_s! :: `980` people paid `392 MB` and `980 x 340 ms = 333 s` for something they did not want.",
            "while_it_runs: main_thread_blocked! | a_click_then: has_to_wait! :: It hurts all of them: a tap during those `340 ms` is answered late.",
            "useful: 2%! | wasted: 98%! :: !!Loading later is not enough. 98% still pay for a button that they never press.",
        ]],
        facade: ["own button first", [
            "page: shown+ | chat_button: your_own~ | chat_script: not_loaded~ :: The other plan: draw your own chat button, a few hundred bytes.",
            "page: small_button+ | loaded: nothing~ | promise: empty~ :: Everybody sees the button. Nobody has paid for the real script.",
            "pointer: comes_close* | promise: empty? | loaded: nothing~ :: A visitor moves the pointer to the button. This is the first sign of interest.",
            "pointer: comes_close | promise: created* | loaded: script_loading* :: `chat ??= loadScript()` starts the download and keeps the promise.",
            "pointer: comes_close_again* | promise: already_there+ | loaded: script_loading+ :: The pointer comes again. The promise exists, so there is no second request.",
            "click: open* | promise: awaited? | button: spinner? :: The visitor clicks before the script is there. Show at once that something is happening.",
            "click: open+ | promise: ready+ | chat: is_open* :: The same promise delivers the script, and the chat opens. It was loaded `1` time.",
            "visitors: 1000 | loaded: 20_x_400_KB+ | total: 8_MB+ | main_thread: 6.8_s+ :: For `1000` visitors: `8 MB` instead of `400 MB`, and `6.8 s` of main thread instead of `340 s`.",
            "trade-off: first_opening_takes_a_moment? | gain: 980_people_pay_nothing+ :: !!Who wants the chat pays for it, all others do not. That is a facade.",
        ]],
    }, "now|good|waste|waiting");

    time("wp-data-waterfall", "Three requests for one page", {
        stairs: ["waterfall", [
            "user: =0-0~ | orders: =0-0~ | details: =0-0~ | screen: empty=0-300? :: The page needs user, orders and details. One round trip costs `100 ms`.",
            "user: =0-100* | screen: spinner=0-100? :: The page component renders, asks for the user and shows a spinner.",
            "user: =0-100+ | orders: =0-0~ | screen: spinner=0-100? :: At `100 ms` the user arrives. Only now is the orders component rendered.",
            "user: =0-100+ | orders: =100-200* | screen: spinner=0-200? :: The orders component asks for its data. A second spinner appears.",
            "user: =0-100+ | orders: =100-200+ | details: =0-0~ | screen: spinner=0-200? :: At `200 ms` the orders arrive, and only now does the details component exist.",
            "user: =0-100+ | orders: =100-200+ | details: =200-300* | screen: spinner=0-300? :: The third request starts. It could have started at `0 ms`.",
            "user: =0-100+ | orders: =100-200+ | details: =200-300+ | screen: spinner=0-300? complete=300-400+ | ^ready=300 :: The page is complete at `300 ms`, after three spinners one after the other.",
            "user: =0-100! | orders: =100-200! | details: =200-300! | screen: spinner=0-300! complete=300-400+ | ^ready=300 :: Three round trips in a row: `3 x 100 ms`. On a slower network each step grows.",
            "user: =0-100! | orders: =100-200! | details: =200-300! | screen: spinner=0-300! complete=300-400+ | ^ready=300 :: !!Nobody planned this waterfall. It appears because each component loads for itself.",
        ]],
        parallel: ["start in the router", [
            "router: =0-0~ | user: =0-0~ | orders: =0-0~ | details: =0-0~ | screen: empty=0-300? :: The router reads the address and knows which page is coming.",
            "router: start=0-5* | user: =0-0~ | orders: =0-0~ | details: =0-0~ :: It knows the three things this page needs, before any component is rendered.",
            "router: start=0-5+ | user: =0-100* | orders: =0-100* | details: =0-100* :: It starts all three together, as `Promise.all` does. None of them needs the answer of another.",
            "router: start=0-5+ | user: =0-100? | orders: =0-100? | details: =0-100? | screen: skeleton=0-100? :: While they are on the way, one skeleton is shown for the whole page.",
            "router: start=0-5+ | user: =0-100+ | orders: =0-100+ | details: =0-100+ | screen: skeleton=0-100 :: All three answers arrive after one round trip. The total is the longest one, not the sum.",
            "router: start=0-5+ | user: =0-100+ | orders: =0-100+ | details: =0-100+ | screen: skeleton=0-100 complete=100-300+ | ^ready=100 :: The page is complete at `100 ms`, without a cascade of spinners.",
            "router: start=0-5+ | user: =0-100+ | orders: =0-100+ | details: =0-100+ | screen: skeleton=0-100 complete=100-300+ | ^ready=100 waterfall_was=300 :: Before it was `300 ms`. The requests are the same, only the start times changed.",
            "router: start=0-5+ | user: =0-100+ | orders: =0-100+ | details: =0-100+ | screen: skeleton=0-100 complete=100-300+ | ^ready=100 waterfall_was=300 :: !!Load by page, not by component: start together everything that does not depend on each other.",
        ]],
        server: ["in the HTML", [
            "browser: =0-0~ | server: =0-0~ | screen: empty=0-300? :: Third way: the server already knows the data of the first screen.",
            "browser: asks_page=0-7* | server: =0-0~ :: The browser asks for the page. That request is needed in any case.",
            "browser: asks_page=0-7+ | server: 3_queries=7-22* :: The server asks the database. It is next to it: about `1 ms` per trip, not `100`.",
            "browser: asks_page=0-7+ | server: 3_queries=7-22+ | HTML: with_data=22-65* :: It puts user, orders and details straight into the HTML.",
            "browser: asks_page=0-7+ | server: 3_queries=7-22+ | HTML: with_data=22-65+ | screen: complete=65-300+ :: The page arrives finished. There is no spinner.",
            "browser: asks_page=0-7+ | server: 3_queries=7-22+ | HTML: with_data=22-65+ | extra_requests: none=0-65~ | screen: complete=65-300+ :: The browser sends `0` extra data requests.",
            "browser: asks_page=0-7+ | server: 3_queries=7-22+ | HTML: with_data=22-65+ | screen: complete=65-300+ | ^ready=65 parallel=100 waterfall=300 :: Complete at about `65 ms`, against `100 ms` and `300 ms`.",
            "browser: asks_page=0-7+ | server: 3_queries=7-22+ | HTML: with_data=22-65+ | screen: complete=65-300+ | ^ready=65 parallel=100 waterfall=300 :: !!Zero extra round trips for the visitor. Dependencies are cheap where the distance is short.",
        ]],
    }, "now|done|bad|waiting");

    flow("q-remove-dependency", "Why does the order wait for the user?", "b:Browser@0,1 u:/user@1.6,0.2 o:/orders?user=7@3.3,0.2 m:/my/orders@1.6,1.8 n:/news@3.3,1.8", "b>u u>o b>m b>n", [
        "b* b>u* u* o m~ n b>m~ b>n~ u>o :: The browser asks for the user.",
        "b+ b>u+ u+ u>o* o* m~ n b>m~ b>n~ u=id:_7 o=needs_the_id :: It gets the ID, and only with it can it ask for the orders.",
        "b b>u u u>o! o! m~ n* b>n* b>m~ o=2nd_round_trip :: `/news` can start in parallel. But the chain user, orders remains.",
        "b* u o? m~ n+ b>n b>m~ b>u u>o o=who_needs_the_id? :: Question: why does the **browser** need the ID?",
        "b* b>m* m* u~ o~ b>u~ u>o~ n+ b>n+ m=session_knows_it :: The server knows from the session who is asking.",
        "b+ b>m+ m+ u~ o~ b>u~ u>o~ n+ b>n+ :: !!Do not only parallelise. Ask whether the dependency has to exist at all.",
    ], { px: 175, legend: "now|good|chain|question" });

    bars("q-slim-payload", "Size of the answer (KB)", [
        "everything=1274! :: 500 products with 60 fields: 1.3 MB of JSON.",
        "shown_fields=5+ sent_fields=60! :: Five fields are visible, 60 are sent.",
        "everything=1274! 5_fields=41* :: Only these five: 41 KB.",
        "shown_rows=20+ sent_rows=500! :: 20 products are visible, 500 are sent.",
        "everything=1274! 5_fields=41 +_20_rows=1.6+ :: Only the first page: 1.6 KB.",
        "everything=1274! +_20_rows=1.6+ :: !!Let the screen decide what the API sends, not the database table.",
    ], "this step|needed|too much", "");

    rows("q-offset-cursor", "Page 2, after a new entry arrived", {
        offset: ["OFFSET 2", [
            "list: 10* 9* 8 7 6 5 | page_1: 10 9 :: Page 1 shows 10 and 9.",
            "list: 11* 10 9 8 7 6 5 | page_1: 10 9 :: Somebody adds entry 11. Everything moves by one place.",
            "list: 11~ 10~ 9* 8* 7 6 5 | rule: skip_2 :: `OFFSET 2`: skip two, take two.",
            "page_1: 10 9 | page_2: 9! 8 :: Entry 9 appears twice.",
            "page_5000: read_100_000_rows! :: And for late pages the database reads everything before them.",
            "page_2: 9! 8 :: !!An offset counts places, and places move.",
        ]],
        cursor: ["id < 9", [
            "list: 10* 9* 8 7 6 5 | page_1: 10 9 :: Page 1 as before. Remember the last entry: 9.",
            "list: 11* 10 9 8 7 6 5 | cursor: 9 :: Entry 11 arrives. The cursor is still 9.",
            "list: 11 10 9 8* 7* 6 5 | rule: id_<_9 :: Take what comes after 9.",
            "page_1: 10 9 | page_2: 8+ 7+ :: Nothing twice, nothing lost.",
            "page_5000: read_20_rows+ :: With an index the database goes straight there.",
            "page_2: 8+ 7+ :: !!A cursor names an entry, and an entry does not move.",
        ]],
    }, "now|right|wrong");

    grid("wp-abr", "A player on the train", [
        "piece,network,buffer,quality; 1,4 Mbit/s,0 s*,480p :: The start: the buffer is empty. Begin low, then something is visible quickly.",
        "piece,network,buffer,quality; 1,4 Mbit/s,0 s,480p; 2,8 Mbit/s*,8 s+,1080p+ :: Good network, buffer full enough: 80% of 8 are 6.4 Mbit/s. 1080p fits.",
        "piece,network,buffer,quality; 2,8 Mbit/s,8 s+,1080p+; 3,8 Mbit/s,14 s+,1080p+ :: It stays like this, and the buffer grows.",
        "piece,network,buffer,quality; 3,8 Mbit/s,14 s+,1080p+; 4,2 Mbit/s!,10 s+,480p* :: A tunnel: 2 Mbit/s. Only 480p fits. The buffer bridges the change.",
        "piece,network,buffer,quality; 4,2 Mbit/s!,10 s+,480p; 5,2 Mbit/s!,3 s!,480p* :: The buffer is nearly empty: safety first.",
        "piece,network,buffer,quality; 1,4 Mbit/s,0 s,480p; 2,8 Mbit/s,8 s,1080p+; 3,8 Mbit/s,14 s,1080p+; 4,2 Mbit/s!,10 s,480p; 5,2 Mbit/s!,3 s!,480p :: !!Small pieces make the change possible. A blurred minute is better than a pause.",
    ], "decision|good|bad");

    bars("q-quality-knee", "Visible gain per extra KB", [
        "40_to_50=2.1+ :: From quality 40 to 50: 10 KB more, and 21 points fewer people see flaws.",
        "40_to_50=2.1+ 50_to_60=0.5+ :: To 60: 14 KB more, 7 points. Still worth it.",
        "40_to_50=2.1+ 50_to_60=0.5+ 60_to_70=0.05! :: To 70: 22 KB for one point.",
        "40_to_50=2.1+ 50_to_60=0.5+ 60_to_70=0.05! 70_to_80=0.01! :: To 80: 44 KB for nothing.",
        "quality_60=52+ quality_90=210! :: 52 KB against 210 KB. Nobody sees the difference.",
        "40_to_50=2.1+ 50_to_60=0.5+ 60_to_70=0.05! :: !!Every curve has a knee. Stop there.",
    ], "now|worth it|wasted", "");

    bars("q-decode-memory", "120 photos (MB)", [
        "files=9.6+ :: The files look harmless: 120 x 80 KB.",
        "files=9.6+ one_photo_decoded=24* :: One photo has 3000 x 2000 pixels. In memory: 24 MB.",
        "files=9.6+ 120_decoded=2880! :: All 120: 2.9 GB. No phone can do that.",
        "360_px,_one=0.35+ :: At the size that is needed: 0.35 MB.",
        "360_px,_all=41+ 120_decoded=2880! :: All of them: 41 MB.",
        "360_px,_all=41+ 120_decoded=2880! :: !!Compression helps the network. Only fewer pixels help the memory.",
    ], "calculating|good|too much", " MB");

    time("wp-slow-device", "The same page on two devices", [
        "laptop: load=0-400* | phone: load=0-1500* :: The same page. The laptop on Wi-Fi, the phone in a train.",
        "laptop: load=0-400+ JS=400-700* | phone: load=0-1500* :: The laptop is already running the JavaScript.",
        "laptop: load=0-400+ JS=400-700+ ready=700-5200+ | phone: load=0-1500+ JS=1500-3300* :: The phone needs six times as long for the same code.",
        "laptop: ready=700-5200+ | phone: load=0-1500+ JS=1500-3300! data=3300-3900* render=3900-4900! :: Then the data, then rendering.",
        "laptop: ready=700-5200+ | phone: load=0-1500! JS=1500-3300! data=3300-3900! render=3900-4900! ready=4900-5200+ :: 0.7 s against 4.9 s.",
        "phone,_HTML_first: HTML=0-900+ readable=900-5200+ :: With HTML from the server the phone has something to read after 0.9 s, even if the JavaScript never comes.",
        "laptop: ready=700-5200+ | phone,_HTML_first: HTML=0-900+ readable=900-5200+ :: !!Build for the slow device. The fast one will be fine anyway.",
    ], "running|good|slow");

    bars("q-js-budget", "From 5000 ms backwards", [
        "goal=5000* :: The goal: usable after 5 seconds.",
        "goal=5000 connection=600* :: DNS, TCP, TLS and the request: 4 x 150 ms.",
        "goal=5000 connection=600 HTML,_CSS,_font=425* :: 85 KB at 0.2 KB per ms.",
        "goal=5000 rest=3975+ :: 3975 ms are left for JavaScript.",
        "loading_1_KB=5 running_1_KB=2* :: Each KB costs 5 ms to load and 2 ms to run.",
        "budget_KB=567+ :: 3975 / 7 = 567 KB, if there were no images and no foreign scripts.",
        "goal=5000 budget_KB=567+ :: !!A budget is no matter of taste. It follows from the goal and the device.",
    ], "subtract|left", "");

    rows("q-backoff", "The network is gone for 20 seconds", {
        wild: ["at once, again and again", [
            "clock: 0_s | network: fine+ | attempts: | server: fine+ :: The visitor presses \"Save\". The app retries at once whenever it fails.",
            "clock: 0.1_s | network: gone! | attempts: 1! | server: not_reached? :: The network disappears. The first attempt fails.",
            "clock: 0.3_s | network: gone! | attempts: 1! 2! 3! | server: not_reached? :: An attempt every `100 ms`. Each one fails.",
            "clock: 1_s | network: gone! | attempts: 10_failed! | server: not_reached? :: After `1 s`: `10` attempts, `0` successes.",
            "clock: 20_s | network: gone! | attempts: 200_failed! | server: not_reached? :: After `20 s`: `200` attempts for nothing. The radio of the phone was busy all the time.",
            "clock: 20_s | network: back+ | attempts: 200_failed! wave* | server: all_visitors_at_once? :: The network comes back. All visitors were hammering in the same way, so they all hit the server in the same moment.",
            "clock: 20.5_s | network: back+ | attempts: 200_failed! wave! | server: overloaded! :: The server is weak just now, and the wave knocks it over.",
            "clock: later | tab: closed? | order: lost! | server: overloaded! :: The visitor gives up and closes the tab. The order was only in memory, so it is gone.",
            "attempts: 200! | order: lost! | server: overloaded! :: !!Impatience makes a small failure large.",
        ]],
        calm: ["growing pauses", [
            "clock: 0_s | network: fine+ | key: order-7f3a* | attempts: | next: :: Before sending, the app creates one key for this order, `order-7f3a`.",
            "clock: 0_s | network: gone! | key: order-7f3a | attempts: 1! | next: wait_0.5_s? :: Attempt 1 fails. Each attempt has a time limit, so it can never hang for ever.",
            "clock: 0.5_s | network: gone! | key: order-7f3a | attempts: 1! 2! | next: wait_1_s? :: Attempt 2 fails too. The pause doubles. A little randomness (jitter) keeps visitors from retrying in step.",
            "clock: 1.5_s | network: gone! | key: order-7f3a | attempts: 1! 2! 3! | next: wait_2_s? :: Attempt 3 fails. Now wait up to `2 s`.",
            "clock: 3.5_s | network: gone! | key: order-7f3a | attempts: 1! 2! 3! 4! | next: wait_4_s? :: Attempt 4 fails. Now wait up to `4 s`.",
            "clock: 7.5_s | network: gone! | key: order-7f3a | attempts: 1! 2! 3! 4! 5! | next: stop? :: Attempt 5 was the last one. The app stops hammering.",
            "clock: 7.5_s | network: gone! | on_device: order-7f3a+ | screen: will_be_sent_later? :: The order is saved on the device with its key. Even closing the tab loses nothing.",
            "clock: 20_s | network: back+ | on_device: order-7f3a | send: order-7f3a* :: The network is back. The saved order is sent with the same key.",
            "clock: 20_s | network: back+ | server: order-7f3a+ | orders: exactly_1+ :: Perhaps an earlier attempt did arrive and only the answer was lost. Same key, so the server keeps `1` order.",
            "attempts: 5_+_1_later+ | orders: exactly_1+ | lost: nothing+ :: !!A few calm attempts instead of two hundred. Time limit, growing pause, chance, same key, saved on the device.",
        ]],
    }, "now|works|fails|waiting");

    flow("wp-budget-nets", "Three nets for one change", "c:Change@0,0.8 s:Size_check@1.3,0.8 l:Lighthouse@2.65,0.8 p:Production@4,0.8 f:Field_alarm@5.35,0.8", "c>s s>l l>p p>f", [
        "c* s l p f c=new_library :: Somebody adds a library.",
        "c+ c>s* s* l p f s=131_KB_>_120 :: Net 1: the size is exact and known after seconds.",
        "c! c>s s! l p f s=build_fails :: 11 KB too many. The build stops, and the discussion happens **now**.",
        "c* c>s* s+ s>l* l* p f c=loaded_on_demand s=ok :: The library is loaded on demand. Net 2: Lighthouse, median of five runs.",
        "c+ s+ l+ l>p* p* f l=ok :: Good enough. The release goes out.",
        "c+ s+ l+ p+ p>f* f* f=p75_+20% :: Net 3: real visitors in one country are 20% slower. No test had this case.",
        "c+ s+ l+ p? p>f f! f=ALARM p=switched_off_again :: Three hours in a row above normal: somebody looks, and the feature is switched off.",
        "c+ s+ l+ p+ f+ :: !!The first net is quick and coarse, the last one slow and true. Together little gets through.",
    ], { px: 150, legend: "checking|ok|stopped" });

    rows("q-flaky-check", "The same page, checked again and again", {
        single: ["one run", [
            "page_really: about_2420_ms | noise: about_200_ms? | limit: 2500 :: The page needs about `2420 ms`, only `80 ms` under the limit. Single runs vary by about `200 ms`.",
            "limit: 2500 | build_1: 2390+ :: One run, a hard limit. `2390` is below `2500`: green.",
            "limit: 2500 | build_1: 2390+ | build_2: 2530! :: Nothing changed, but `2530` is above the limit: red.",
            "developer: searches_the_commit? | found: no_reason! :: Somebody looks for the cause and finds none.",
            "limit: 2500 | build_2: 2530! | restart: 2450+ :: They press restart. `2450`: green. The same code.",
            "limit: 2500 | runs: 2390+ 2530! 2450+ 2310+ 2560! :: Five runs of one unchanged page: three green, two red.",
            "unchanged_builds: 1000 | red: 290! | red_for_no_reason: 29%! :: A simulation of `1000` builds of the same page: `29%` are red.",
            "team: \"just_restart_it\"! | real_slowdown: also_restarted! :: After a week nobody takes a red build seriously, not even a real one.",
            "value: close_to_limit! | one_run: noisy! | verdict: coin_toss! :: !!A value close to a hard limit plus noise is a coin toss.",
        ]],
        median: ["median against main", [
            "main: same_machine~ | branch: same_machine~ :: Two changes: several runs instead of one, and a comparison with `main` instead of a fixed number.",
            "main: 9_runs* | branch: 9_runs* :: Run both `9` times on the same machine.",
            "branch_sorted: 2310 2350 2390 2400 2440* 2470 2500 2530 2560 :: Sort the nine values and take the 5th. The median is `2440`. Single high or low runs do not count.",
            "main: median_2415+ | branch: median_2440+ | difference: 25? :: The question is no longer \"below 2500?\" but \"slower than before?\".",
            "difference: 25 | tolerance: 120 | result: green+ :: An alarm needs a difference above `120 ms`. `25 ms` is noise.",
            "main: median_2420 | branch: median_2730* | difference: 310! | result: red! :: A commit that really adds `300 ms`: red. This is found in `99%` of the cases.",
            "main: median_2420 | branch: median_2510? | difference: 90? | result: green? :: A small slowdown of `100 ms` is found only in `40%` of the cases. It can slip through.",
            "no_change: alarm_6%+ | +100_ms: alarm_40%? | +300_ms: alarm_99%+ :: False alarms fall from `29%` to `6%`.",
            "small_slowdowns: size_budget+ field_data+ | large_ones: this_check+ :: What slips through is caught by the exact size budget and by the field data.",
            "compare: with_main+ | runs: median_of_9+ | noise: has_room+ :: !!Compare with main, use the median, and give the noise some room.",
        ]],
    }, "measuring|green|red|uncertain");

    bars("q-alarm", "p75 LCP, hour by hour (ms)", [
        "h0=2100 h1=2150 h2=2080 :: Three normal hours. The normal value is about 2100.",
        "h2=2080 h3=2900? :: Hour 3: a spike. Watch it, but do not wake anybody.",
        "h3=2900? h4=2120+ h5=2110+ :: Everything normal again. It was chance.",
        "h4=2120+ h5=2110+ h6=2600? :: Hour 6: again above the limit of +15%.",
        "h5=2110+ h6=2600? h7=2650? h8=2700! :: The third hour in a row: this is a step and not a spike. Alarm!",
        "h6=2600! h7=2650! h8=2700! h9=2720! h10=2690! :: It stays up. Which release was at hour 6?",
        "h3=2900? h8=2700! :: !!One spike is weather, a step has a reason. Wait for three in a row.",
    ], "now|normal|alarm|watch", "");

    flow("wp-experiment", "What are 200 ms worth?", "v:Visitors@0,1 c:Chance@1.35,1 a:Normal@2.8,0.2 b:+200_ms@2.8,1.8 r:Compare@4.3,1", "v>c c>a c>b a>r b>r", [
        "v* c a b r v=400_000 :: You want to know what speed is worth, before you invest months.",
        "v+ v>c* c* a b r c=by_visit_ID :: Chance divides the visitors. Not the device, not the country.",
        "v+ c+ c>a* c>b* a* b* r :: Both groups are equal on average, in everything.",
        "v+ c+ a+ b* b=waits_200_ms_more r :: One group gets the page 200 ms later. That is the only difference.",
        "v+ c+ a+ a>r* b+ b>r* r* a=2.40% b=2.31% :: After two full weeks: compare the orders.",
        "v+ c+ a+ b! r+ r=0.095_points a=2.40% b=2.31% :: 0.095 points. With 24 million visits a year that is 22 800 orders.",
        "v+ c+ a+ b+ r+ :: !!Now you know the price of 100 ms, and you can calculate every project.",
    ], { px: 165, legend: "now|done|slower" });

    bars("q-confounder", "Buy rate (%)", [
        "fast_visits=2.6+ slow_visits=1.4! :: Fast visits buy nearly twice as often. A strong argument?",
        "desktop,_fast=3* desktop,_slow=3* :: Look at desktop alone: no difference.",
        "phone,_fast=1* phone,_slow=1* :: Phones alone: no difference either.",
        "desktop_among_fast=80* desktop_among_slow=20* :: The reason: 80% of the fast visits come from a desktop.",
        "desktop=3+ phone=1! :: And desktop visitors buy more often, for many reasons.",
        "fast_visits=2.6 slow_visits=1.4 :: !!The device makes a visit fast **and** leads to more orders. Only an experiment separates the two.",
    ], "looking|higher|lower", "%");

    bars("q-z-test", "Difference compared with noise", [
        "normal=4800 slower=4610* :: 200 000 visits each. The difference: 190 orders.",
        "difference=190* noise=96 :: Two equal groups would also differ, typically by about 96 orders.",
        "z_x_100=198+ needed_x_100=196 :: 190 / 96 = 1.98. The limit is 1.96: just convincing.",
        "small_test:_difference=19* small_test:_noise=30! :: With 20 000 visits: a difference of 19 and noise of 30.",
        "small:_z_x_100=63! needed_x_100=196 :: 0.63: nobody can say anything.",
        "z_x_100=198+ small:_z_x_100=63! :: !!The same rates, two different answers. The number of visits decides.",
    ], "calculating|convincing|noise", "");

    time("wp-case-timeline", "The product page after each step", [
        "LCP: TTFB=0-1400 load_delay=1400-4100! photo=4100-5100 =5100-5200 | ^LCP=5200 :: Start: 5.2 s. The largest avoidable part is the load delay.",
        "LCP: TTFB=0-1400 =1400-1700* photo=1700-2700 =2700-2800 | ^LCP=2800 :: Step 1: the photo stands in the HTML. Minus 2.4 s, without making anything smaller.",
        "LCP: TTFB=0-1400! =1400-1450+ photo=1450-2450 =2450-2550 | ^LCP=2550 :: Step 2: tag manager with `async`, vendor.js with `defer`.",
        "LCP: TTFB=0-1400! =1400-1450+ =1450-1700* =1700-1800 | ^LCP=1800 :: Step 3: AVIF in the right size. 250 instead of 1000 ms.",
        "LCP: TTFB=0-500* =500-550+ =550-800+ =800-900+ | ^LCP=900 :: Step 4: HTML from the CDN and parallel queries. 500 instead of 1400 ms for the first byte.",
        "field: before=0-5200! | now: after=0-1900+ | ^goal=2500 :: In the field: 1.9 s at p75. Not as good as the lab, but clearly green.",
        "before: INP_480=0-480! | after: INP_140=0-140+ | CLS_x_1000: 0.31=1000-1310! 0.03=2000-2030+ :: INP and CLS followed, with their own causes and cures.",
        "field: before=0-5200! | now: after=0-1900+ :: !!Four steps, no new framework. The order came from the picture.",
    ], "changed|good|largest part");

    bars("q-order-matters", "Saved time, added up over four periods", [
        "image_first=750* html_first=2400* :: Period 1: one team starts with the image, the other one with the HTML.",
        "image_first=1750* html_first=5700* :: Period 2: the savings of the first step go on, the second one is added.",
        "image_first=3650* html_first=9750* :: Period 3.",
        "image_first=7950* html_first=14050* :: Period 4: now both have done all four steps.",
        "today:_image_first=4300 today:_html_first=4300 :: From here on both pages are equally fast.",
        "image_first=7950! html_first=14050+ :: !!The same end result, but nearly twice as much for the visitors. Large steps first.",
    ], "adding|better|worse", "");

    bars("q-regression", "What has changed in three months? (ms)", [
        "LCP_then=1900+ LCP_now=2800! :: 900 ms slower, and no large change in sight.",
        "JavaScript=5+ :: The bundle: 1 KB more. It has a budget, so it did not grow.",
        "JavaScript=5+ tags=90* :: Three more foreign scripts.",
        "JavaScript=5+ tags=90 hit_rate=284! :: The hit rate fell from 91% to 62%. More visitors wait for the origin.",
        "JavaScript=5+ tags=90 hit_rate=284! HTML_size=290! :: The HTML has more than doubled.",
        "HTML_size=290! hit_rate=284! tags=90 JavaScript=5+ :: !!What had a guard stayed the same. What had none has moved.",
    ], "checking|fine|cause", " ms");

    flow("wp-problem-types", "The questions in their order", "a:TTFB@0,0 b:FCP@1.25,0 c:LCP@2.5,0 d:INP@3.75,0 e:CLS@5,0 x:distance_or_work?@0,1.2 y:what_blocks?@1.25,1.2 z:found_when?@2.5,1.2 w:which_part?@3.75,1.2 v:what_is_above?@5,1.2", "a>b b>c c>d d>e a>x b>y c>z d>w e>v", [
        "a* b c d e x y z w v :: Start on the left, because every late step suffers from the earlier ones.",
        "a! a>x* x* b c d e y z w v :: TTFB bad? Then ask: is it the distance or the work?",
        "a+ a>b* b! b>y* y* c d e x z w v :: TTFB good, FCP bad: what blocks the first paint?",
        "a+ b+ a>b+ b>c* c! c>z* z* d e x y w v :: FCP good, LCP bad: when did the browser learn about the main image?",
        "a+ b+ c+ a>b+ b>c+ c>d* d! d>w* w* e x y z v :: Loading good, INP bad: which of the three parts is long?",
        "a+ b+ c+ d+ a>b+ b>c+ c>d+ d>e* e! e>v* v* x y z w :: Only CLS bad: what appeared above the thing that moved?",
        "a+ b+ c+ d+ e+ a>b+ b>c+ c>d+ d>e+ x y z w v :: Everything good? Then look at p95, and at what grows over time.",
        "a+ b+ c+ d+ e+ :: !!One question per metric, from left to right. That is the whole method.",
    ], { px: 150, legend: "asking|good|bad" });

    bars("q-dashboard", "After 3 hours, compared with a reload (factor)", [
        "INP=6.7! :: INP: 90 ms after a reload, 600 ms after three hours. Something grows. What?",
        "DOM_nodes=1.02+ :: The page itself? No, the number of elements is the same.",
        "DOM_nodes=1.02+ memory=6.8* :: The memory? Almost seven times as much.",
        "DOM_nodes=1.02+ memory=6.8 listeners=27.5! :: Listeners: from 340 to 9340. Found.",
        "per_live_update=3* :: Three new listeners with every live update, and none is ever removed.",
        "after_the_fix:_listeners=1+ after_the_fix:_INP=1+ :: One `AbortController` per update cleans them up.",
        "listeners=27.5! after_the_fix:_listeners=1+ :: !!\"Slow after hours\" means: count things twice and compare.",
    ], "checking|normal|grows", "x");

    flow("q-news-design", "A news page for 50 million readers", "r:Readers@0,1 e:CDN_edge@1.4,1 o:Origin@2.9,1 c:Editors@4.4,1 k:Comments@1.4,2.2 a:Ads@0,2.2", "r>e e>o c>o o>e r>k r>a", [
        "r* e o c k a r=same_for_everybody :: The most important fact: the article is the same for everybody.",
        "r+ r>e* e* o c k a e=s-maxage=30 :: So it lies as finished HTML at the CDN.",
        "r+ r>e+ e+ e>o* o* c k a o=1_request_per_article :: Peak: a million readers, but the edge collapses the requests to the origin.",
        "r+ r>e+ e+ o+ c* c>o* o>e* c=correction e=purge_article_42 k a :: An editor corrects something. A purge by tag brings it to everybody within seconds.",
        "r+ r>e+ e+ o! e>o e=old_copy c k a :: The origin fails? `stale-if-error`: the readers get the old copy and notice nothing.",
        "r+ r>e+ e+ o+ c+ r>k* k* r>a* a* k=island a=reserved_slots :: Comments as an island, advertising in reserved places and after the text.",
        "r+ e+ o+ c+ k+ a+ :: !!Each decision follows from one fact. Say the fact first, then the decision, then its price.",
    ], { px: 165, legend: "now|good|failure" });

    rows("wp-pictures", "Which picture fits this sentence?", [
        "heard: \"the_image_comes_late\"* | draw: staircase+ | ask: who_named_the_file? :: Loading: one bar per file, with arrows.",
        "heard: \"LCP_is_4_s\"* | draw: line_of_four_parts+ | ask: which_part_is_waste? :: Metrics: one line without gaps.",
        "heard: \"nothing_happens_when_I_click\"* | draw: single_lane+ | ask: what_is_in_front_of_me? :: Main thread: blocks on one track.",
        "heard: \"it_stutters\"* | draw: assembly_line+ | ask: where_does_the_change_enter? :: Rendering: style, layout, paint, composite.",
        "heard: \"still_the_old_version\"* | draw: warehouses+ | ask: which_copy_is_this? :: Caches: a chain with key and lifetime.",
        "heard: \"slow_after_an_hour\"* | draw: balloons+ | ask: who_holds_the_string? :: Memory: objects and references.",
        "heard: \"only_some_people\"* | draw: long_tail+ | ask: what_do_they_have_in_common? :: Statistics: a histogram.",
        "heard: a_sentence* | draw: a_picture+ | ask: its_question :: !!The sentence chooses the picture, and the picture brings the right question.",
    ], "heard|draw");

    time("q-single-lane", "A click during task A", {
        now: ["await fetchedData (microtask)", [
            "lane: task_A=0-120~ | click: =0-0~ :: One main thread, one lane. Task A (`120 ms`) is about to start.",
            "lane: task_A=0-120* | click: =0-0~ :: Task A starts at `t = 0`. Nothing can interrupt it.",
            "lane: task_A=0-120* | click: waits=30-120? | ^click=30 :: The click arrives at `30 ms`. It has to wait `90 ms` for task A.",
            "lane: task_A=0-120+ handler=120-160* | click: waits=30-160? | ^click=30 :: At `120 ms` the handler starts. It takes `40 ms`.",
            "lane: task_A=0-120+ handler=120-160* | click: waits=30-160? | queue: microtask=120-160? | ^click=30 :: The handler meets `await fetchedData`. The rest of the function goes into the microtask queue.",
            "lane: task_A=0-120+ handler=120-160+ microtask=160-220! | click: waits=30-220! | ^click=30 :: A microtask runs directly after the handler, **before** the paint. Its `60 ms` count in full.",
            "lane: task_A=0-120+ handler=120-160+ microtask=160-220! paint=220-245* | click: waits=30-245! | ^click=30 :: Only now come layout and paint, `25 ms`.",
            "lane: task_A=0-120+ handler=120-160+ microtask=160-220! paint=220-245+ | click: 215_ms=30-245! | ^click=30 painted=245 :: INP = `245 - 30 = 215 ms`, above the good limit of `200 ms`.",
            "lane: task_A=0-120+ handler=120-160+ microtask=160-220! paint=220-245+ | click: 215_ms=30-245! | ^click=30 painted=245 :: !!Draw every block on the lane, also those that hide behind an `await`.",
        ]],
        pause: ["real pause in between", [
            "lane: task_A=0-120~ | click: =0-0~ :: The same page, but the handler uses `await scheduler.yield()` before its `60 ms` of extra work.",
            "lane: task_A=0-120* | click: waits=30-120? | ^click=30 :: Task A runs, and the click at `30 ms` waits, as before.",
            "lane: task_A=0-120+ handler=120-160* | click: waits=30-160? | ^click=30 :: The handler runs from `120` to `160 ms`.",
            "lane: task_A=0-120+ handler=120-160+ | click: waits=30-160? | queue: rest_of_handler=160-220? | ^click=30 :: `scheduler.yield()` ends the task here. The rest becomes a new task, so the browser gets a turn.",
            "lane: task_A=0-120+ handler=120-160+ paint=160-185* | click: waits=30-185? | queue: rest_of_handler=160-220? | ^click=30 :: The browser uses the gap for layout and paint.",
            "lane: task_A=0-120+ handler=120-160+ paint=160-185+ | click: 155_ms=30-185+ | queue: rest_of_handler=185-245? | ^click=30 painted=185 :: The visitor sees the reaction at `185 ms`. INP = `185 - 30 = 155 ms`.",
            "lane: task_A=0-120+ handler=120-160+ paint=160-185+ rest=185-245* | click: 155_ms=30-185+ | ^click=30 painted=185 :: The remaining `60 ms` run after the paint. They no longer count for this click.",
            "lane: task_A=0-120! handler=120-160+ paint=160-185+ rest=185-245+ | click: 155_ms=30-185+ | ^click=30 painted=185 :: The largest block left is the wait for task A. Splitting it is the next step.",
            "lane: task_A=0-120+ handler=120-160+ paint=160-185+ rest=185-245+ | click: 155_ms=30-185+ | ^click=30 painted=185 :: !!`155` instead of `215 ms`: the same work, but the paint comes in between.",
        ]],
    }, "now|done|delays the paint|waiting");

    bars("wp-less-later-faster", "One feature, three questions (KB in the first load)", [
        "first_load=600! :: 600 KB of JavaScript. In which order do you go on?",
        "first_load=430* removed=170~ :: First **less**: an old library and two unused tools are removed.",
        "first_load=190* later=240 removed=170~ :: Then **later**: editor and charts come on demand.",
        "first_load=150* later=240 removed=170~ :: Then **faster**: better compression, modern syntax.",
        "other_way_round=480! :: Whoever starts with compression works on code that will be thrown away.",
        "first_load=150+ later=240 removed=170~ :: !!Less, later, faster. In this order every step makes the next one smaller.",
    ], "this step|result|too much", " KB");

    /* ---- Worked questions added later */
    rows("q-old-chunk", "One tab, one release in between", {
        deleted: ["old files deleted", [
            "tab: opens_page* | server: editor.a1.js+ :: 09:00. The visitor opens the page. The server has the files of this release.",
            "tab: knows_editor.a1.js | server: editor.a1.js+ :: The editor is loaded only on click. The tab just remembers its file name.",
            "tab: knows_editor.a1.js | server: editor.a1.js editor.b2.js* :: 10:00. A release. The build creates `editor.b2.js`.",
            "tab: knows_editor.a1.js | server: editor.a1.js~ editor.b2.js+ :: The old files are deleted. The open tab knows nothing about this.",
            "tab: import(editor.a1.js)* | server: editor.b2.js :: 10:30. The visitor clicks on edit. The tab asks for the name it remembers.",
            "tab: Failed_to_fetch! | server: 404_for_a1! editor.b2.js :: The file is gone. The dynamic import fails.",
            "tab: reload_once? | sessionStorage: reloaded=yes? | server: editor.b2.js :: The emergency exit: note that you reload, then reload. Unsaved text may be lost. Never reload twice.",
            "tab: knows_editor.b2.js+ editor_opens+ | server: editor.b2.js+ :: The new page knows the new name, and the editor opens.",
            "tab: knows_editor.a1.js! | server: editor.a1.js~ editor.b2.js :: !!A tab can be older than the release. Nobody notices this during development.",
        ]],
        kept: ["old files kept", [
            "tab: opens_page* | server: editor.a1.js+ :: The same visitor at 09:00.",
            "tab: knows_editor.a1.js | server: editor.a1.js+ :: The tab remembers the name of the editor file.",
            "tab: knows_editor.a1.js | server: editor.a1.js+ editor.b2.js* :: 10:00. This release only adds files. Both versions are on the server.",
            "tab: import(editor.a1.js)* | server: editor.a1.js+ editor.b2.js :: 10:30. The click asks for the old name.",
            "tab: editor_opens+ | server: editor.a1.js+ editor.b2.js :: The file is found. No error, no reload, no lost text.",
            "tab: editor_opens+ | new_tab: knows_editor.b2.js* | server: editor.a1.js editor.b2.js+ :: Whoever loads the page now gets the new version.",
            "very_old_tab: knows_editor.a1.js? | server: editor.a1.js~ editor.b2.js+ :: Some days later the old files are removed. For a very old tab, keep the reload-once handler too.",
            "tab: works+ | server: editor.a1.js+ editor.b2.js+ :: !!Keep the files of the last releases for some days. Storage is cheap, lost text is not.",
        ]],
    }, "now|fine|missing|emergency");

    bars("q-ttl-jitter", "Entries that end in the busiest second", [
        "stored_at_12:00=10000* lifetime_in_s=3600 :: A job fills the cache at 12:00:00 with 10 000 products. Every entry lives for exactly `3600 s`.",
        "end_at_13:00:00=10000! :: So all 10 000 entries end in the same second.",
        "end_at_13:00:00=10000! database_can_do=500 :: Each missing entry is loaded again. The database can handle 500 loads per second.",
        "loaded_in_time=500+ too_many=9500! :: 9500 loads have to wait or fail. This happens again every hour.",
        "shortest_life_in_s=3240* longest_life_in_s=3960* :: Now each entry gets up to 10% less or more, by chance.",
        "span_in_seconds=720* :: The ends are no longer in one second, they are spread over `720 s`.",
        "on_average=14* database_can_do=500 :: `10 000 / 720` is about 14 loads per second.",
        "busiest_second=29+ database_can_do=500 :: Chance is not perfectly even. The busiest second has 29 loads, far below the limit.",
        "together=10000! with_jitter=29+ :: !!The same number of loads, spread over time. A little chance removes the peak. The price: some entries live 10% longer.",
    ], "new value|harmless|peak", "");

    bars("q-tail-calls", "Pages with at least one slow call (%)", [
        "1_call=1+ :: One service, slow once in 100 calls: 1% of the pages are slow.",
        "1_call=1+ 5_calls=4.9* :: Five services: the page is only fast if all five are fast. 1 - 0.99^5 = 4.9%.",
        "1_call=1+ 5_calls=4.9 20_calls=18.2! :: Twenty: almost every fifth page.",
        "1_call=1+ 5_calls=4.9 20_calls=18.2! 100_calls=63.4! :: A hundred: the slow case is the normal case.",
        "20_calls=18.2! 20_calls,_second_try=0.2+ :: A second request after 40 ms: both must be slow at the same time, and that is rare.",
        "20_calls=18.2! 20_calls,_second_try=0.2+ :: !!Many good services make a slow page. Watch p99, not the median.",
    ], "calculating|fine|too many", "%");

    rows("q-pause-order", "Three pieces and a waiting timer", {
        timer: ["setTimeout", [
            "queue: other_timer? | running: empty~ | list: 1 2 3 :: You have three pieces of work. A timer of another script is already waiting.",
            "queue: other_timer | running: piece_1* | list: 2 3 :: The first piece runs.",
            "queue: other_timer piece_2? | running: pause* | list: 3 :: `await` with `setTimeout`: the rest goes to the end of the queue, behind the foreign timer.",
            "queue: piece_2? | running: other_timer! | list: 3 :: So the other script comes first. Nobody knows how long it takes.",
            "queue: empty~ | running: piece_2* | list: 3 :: Only then does your list go on.",
            "queue: piece_3? | running: pause* | list: empty~ :: The next pause: again to the end of the queue.",
            "queue: empty~ | running: piece_3* | list: empty~ :: The last piece.",
            "order: piece_1 other_timer! piece_2 piece_3 :: !!With `setTimeout` every pause is an invitation for everybody else.",
        ]],
        yield: ["scheduler.yield()", [
            "queue: other_timer? | running: empty~ | list: 1 2 3 :: The same start.",
            "queue: other_timer | running: piece_1* | list: 2 3 :: The first piece runs.",
            "front_of_the_queue: piece_2* | queue: other_timer? | list: 3 :: `await scheduler.yield()`: the rest goes to the front, before other waiting tasks.",
            "clicks: handled_first+ | front_of_the_queue: piece_2 | queue: other_timer? :: The pause is still real: a waiting click would have its turn now.",
            "queue: other_timer? | running: piece_2+ | list: 3 :: Then your work goes on, before the timer.",
            "front_of_the_queue: piece_3* | queue: other_timer? :: The same again after piece 2.",
            "queue: other_timer? | running: piece_3+ | list: empty~ :: The last piece runs.",
            "queue: empty~ | running: other_timer* :: Now the foreign timer gets its turn.",
            "order: piece_1+ piece_2+ piece_3+ other_timer :: !!You give way to the visitor, but not to the others.",
        ]],
    }, "now|your work|somebody else|waiting");

    bars("q-p75-spread", "p75 of the same page on different days (ms)", [
        "50_visits,_good_day=2250+ 50_visits,_bad_day=3290! :: 50 visits a day: p75 lies between 2.25 and 3.29 s, although nothing has changed.",
        "500_visits,_good_day=2530 500_visits,_bad_day=2860 :: 500 visits: between 2.53 and 2.86 s.",
        "5000_visits,_good_day=2650 5000_visits,_bad_day=2750 :: 5000 visits: between 2.65 and 2.75 s.",
        "range_50=1040! range_500=330 range_5000=100+ :: The range becomes about three times smaller when the visits become ten times more.",
        "range_50=1040! your_improvement=300* :: With 50 visits a day an improvement of 300 ms is invisible.",
        "range_5000=100+ your_improvement=300* :: !!First ask how much the number moves on its own. Then ask what your change has done.",
    ], "your change|steady|uncertain", " ms");

    rows("q-index-key", "A new entry at the top of the list", {
        index: ["key = index", [
            "list: Ann Bob Cem | keys: 0 1 2 :: Three rows wrapped in `memo`. The key is the place in the list.",
            "row_key_0: Ann | row_key_1: Bob | row_key_2: Cem | typed_in_row_2: \"hi\"? :: The visitor also types `hi` into the field of Cem's row, the row with key `2`.",
            "list: New* Ann Bob Cem | keys: 0 1 2 3 :: A new entry is added at the top. Every name moves to another key.",
            "key_0: was_Ann_->_now_New! | row: renders! :: React compares by key. Key `0` existed before, but its item is different now.",
            "key_1: was_Bob_->_now_Ann! | row: renders! :: Key `1` gets Ann. `memo` sees a new prop, so the row renders.",
            "key_2: was_Cem_->_now_Bob! | row: renders! :: Key `2` gets Bob. The same again.",
            "key_3: new_->_Cem* | row: created* | renders: 4_of_4! :: Only key `3` is new, and it gets the old last entry. All four rows render.",
            "row_key_2: Bob! | typed_text: \"hi\"! :: It is also a bug: the field state stays with key `2`, so `hi` now appears in Bob's row.",
            "with_500_rows: 501_renders! :: With `500` rows, one new entry costs `501` renders.",
            "key: says_the_place! | should_say: who+ :: !!With the index as the key, React believes that every row has changed.",
        ]],
        id: ["key = id", [
            "list: Ann Bob Cem | keys: a b c :: The same list. The key is the ID from the data.",
            "row_key_a: Ann | row_key_b: Bob | row_key_c: Cem | typed_in_row_c: \"hi\"? :: The visitor types `hi` into Cem's row, the row with key `c`.",
            "list: New* Ann Bob Cem | keys: x a b c :: A new entry is added at the top. It has a new ID, `x`.",
            "key_x: new_->_New* | row: created* :: React finds no old row with key `x`, so it creates one.",
            "key_a: Ann_->_Ann+ | row: skipped+ :: Key `a` still belongs to Ann. Same props, so `memo` skips the row.",
            "key_b: Bob_->_Bob+ | row: skipped+ :: Bob is skipped too.",
            "key_c: Cem_->_Cem+ | typed_text: \"hi\"+ :: Cem is skipped as well, and `hi` stays in Cem's row.",
            "DOM: New* Ann+ Bob+ Cem+ | renders: 1_of_4+ :: Only the new row renders. The DOM of the others is just moved down.",
            "with_500_rows: 1_render+ | with_index_keys: 501! :: With `500` rows it is still `1` render, against `501`.",
            "key: an_identity+ | source: the_data+ :: !!A key is an identity. Take it from the data, never from the place or from a random value.",
        ]],
    }, "moves|unchanged|unnecessary|at risk");

    time("q-answer-race", "Two questions on their way", {
        naive: ["show what arrives", [
            "field: =0-0~ | sho: =0-0~ | shoe: =0-0~ | list: empty=0-600? :: Every new letter sends a search. The code shows each answer as soon as it arrives.",
            "field: sho=0-100* | sho: =0-100* | list: empty=0-100? :: The visitor has typed `sho`. This search has many results and will take `400 ms`.",
            "field: sho=0-100 shoe=100-120* | sho: =0-120 | shoe: =100-120* | list: empty=0-120? :: After `100 ms` comes one more letter. A second request, `shoe`, starts.",
            "field: sho=0-100 shoe=100-180 | sho: =0-180? | shoe: =100-180* | list: empty=0-180? :: Two questions are now on their way. `shoe` has fewer results and needs only `80 ms`.",
            "field: sho=0-100 shoe=100-250 | sho: =0-250? | shoe: =100-180+ | list: empty=0-180 shoe=180-250+ :: `shoe` answers first, at `180 ms`. The list is right, for the moment.",
            "field: sho=0-100 shoe=100-400 | sho: =0-400* | shoe: =100-180+ | list: empty=0-180 shoe=180-400+ | ^old_answer_arrives=400 :: At `400 ms` the old answer for `sho` arrives.",
            "field: sho=0-100 shoe=100-600 | sho: =0-400! | shoe: =100-180+ | list: empty=0-180 shoe=180-400+ sho=400-600! :: The code takes it like any answer and writes `list = results for \"sho\"`.",
            "field: sho=0-100 shoe=100-600! | sho: =0-400! | shoe: =100-180+ | list: empty=0-180 shoe=180-400+ sho=400-600! :: The field says `shoe`, the list shows `sho`. On a fast network this bug hardly ever shows.",
            "field: sho=0-100 shoe=100-600? | sho: =0-400! | shoe: =100-180+ | list: empty=0-180 shoe=180-400+ sho=400-600! | ^last_answer=400 :: !!The last answer has won, not the last question.",
        ]],
        abort: ["cancel the old one", [
            "field: =0-0~ | sho: =0-0~ | shoe: =0-0~ | list: empty=0-600? :: The same two searches, but the code keeps one `AbortController` for the current question.",
            "field: sho=0-100* | sho: =0-100* | list: empty=0-100? :: `sho` is sent with `signal: controller.signal`.",
            "field: sho=0-100 shoe=100-110* | sho: =0-100? | list: empty=0-110? | controller: abort_old=100-110* :: The new letter arrives. First the code calls `controller?.abort()`.",
            "field: sho=0-100 shoe=100-110 | sho: =0-100! | list: empty=0-110? | controller: abort_old=100-110+ :: The browser closes the old request, and the server may stop its work.",
            "field: sho=0-100 shoe=100-120 | sho: =0-100! | shoe: =100-120* | list: empty=0-120? | controller: abort_old=100-110+ :: A new controller is created, and `shoe` is sent with its signal.",
            "field: sho=0-100 shoe=100-180 | sho: =0-100! | shoe: =100-180* | list: empty=0-180? | controller: abort_old=100-110+ :: The old `fetch` rejects with `AbortError`. That was on purpose, so there is nothing to report.",
            "field: sho=0-100 shoe=100-250 | sho: =0-100! | shoe: =100-180+ | list: empty=0-180 shoe=180-250+ | controller: abort_old=100-110+ :: `shoe` answers at `180 ms`, and the list shows its results.",
            "field: sho=0-100 shoe=100-600+ | sho: =0-100! | shoe: =100-180+ | list: empty=0-180 shoe=180-390+ =390-600+ | controller: abort_old=100-110+ | ^old_answer_would_be=400 :: !!At `400 ms`, where the old answer used to land, nothing happens. One controller for the current question, and old answers cannot do any harm.",
        ]],
    }, "on the way|right|old|waiting");

    bars("q-peeking", "False alarms in tests without any effect (%)", [
        "promised=5? :: Both groups get exactly the same page. The limit `|z| > 1.96` promises that chance looks like an effect in only `5%` of the cases.",
        "promised=5 one_look_at_the_end=5.7+ :: Simulate `4000` such tests with one look after `14` days: `5.7%` false alarms, as promised.",
        "one_look_at_the_end=5.7+ stopped_by_day_1=5.6* :: Now somebody looks every day and stops at the first \"significant\". After day 1 the risk is still `5.6%`.",
        "one_look_at_the_end=5.7+ stopped_by_day_2=8.8* :: Day 2 is a second chance to be fooled: `8.8%` of the tests have been stopped.",
        "one_look_at_the_end=5.7+ stopped_by_day_3=10.8* :: After three looks: `10.8%`. Twice the promise.",
        "one_look_at_the_end=5.7+ stopped_by_day_7=17.1! :: After one week: `17.1%`.",
        "one_look_at_the_end=5.7+ stopped_by_day_10=20.4! :: After ten days: `20.4%`. A difference that was \"significant\" once stays counted, even if it vanishes later.",
        "one_look_at_the_end=5.7+ stopped_by_day_14=22.9! :: After `14` looks: `22.9%`, four times the promised `5%`.",
        "one_look_at_the_end=5.7+ stopped_by_day_14=22.9! fixed_end_date=5.7+ :: The cure: fix the end date before the start. Look daily for errors, but decide only once. Or use a method made for early stopping (sequential testing).",
        "one_look_at_the_end=5.7+ stopped_by_day_14=22.9! :: !!Every extra look is another ticket in the lottery. Fix the end before the start.",
    ], "looking|as promised|fooled|promised", "%");

    rows("wp-final-map", "The whole course in one picture", [
        "measure: field* lab* | network: later~ | browser: later~ | keep: later~ :: Find out what is slow, for whom, and why (topics 1 to 5, 32 to 38).",
        "measure: field+ lab+ | network: CDN* cache* HTTP* :: Shorten the way: fewer round trips, copies near the visitor (8, 12, 17 to 24).",
        "measure: field+ lab+ | network: CDN+ cache+ HTTP+ | load: images* fonts* CSS* JS* :: Send less and in the right order (6 to 11, 39, 44).",
        "network: CDN+ cache+ HTTP+ | load: images+ fonts+ CSS+ JS+ | browser: main_thread* layout* memory* :: Give the main thread air to breathe (13 to 15, 25 to 31).",
        "load: images+ fonts+ CSS+ JS+ | browser: main_thread+ layout+ memory+ | app: rendering* data* tags* :: Decide on the architecture page by page (40 to 45).",
        "browser: main_thread+ layout+ memory+ | app: rendering+ data+ tags+ | keep: budget* alarm* test* :: Protect the result and prove its value (46 to 48).",
        "measure: again* | network: ok+ | load: ok+ | browser: ok+ | app: ok+ | keep: ok+ :: And then from the beginning, with the next page.",
        "method: measure+ find_the_largest_avoidable_part+ change_one_thing+ measure_again+ :: !!Four steps. Everything else in this course is a detail of one of them.",
    ], "now|done");

});
