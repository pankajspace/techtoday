/* ==========================================================================
   TechToday - Networking Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before networking-study.js mounts them.

   The first part holds the shapes this course draws many times (message lanes,
   topologies, header fields, packets, state tables, address bits, graphs).
   They take short states: act (amber), cmp (blue), done (green), out (red),
   ghost (faint) and idle. The widgets follow, topic by topic.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const {
        VIZ, esc, clone, cellsHTML, barsHTML, gridHTML, dataGridHTML, svgHTML, nodeHTML, edgeHTML, boxHTML, capHTML,
        bandHTML, pathHTML, arrowHTML, seqHTML, codeHTML, panesHTML, timelineHTML, linkHTML, classHTML, headlineHTML,
        scene, chipHTML, chipsHTML, rowHTML, stackHTML, rectSVG, textSVG,
    } = api;

    /* ---- shared parts of the course helpers */
    const fail = (message) => {
        throw new Error(message);
    };
    const STATES = ["idle", "act", "cmp", "done", "out", "ghost"];
    const stateOf = (k = "idle") => (STATES.includes(k) ? k : fail(`unknown state "${k}": use ${STATES.join(", ")}`));
    const isCls = (k) => (stateOf(k) === "idle" ? "" : `is-${k}`);
    const nCls = (k) => (stateOf(k) === "ghost" ? "n-idle" : `n-${k}`);
    const eCls = (k) => (stateOf(k) === "ghost" ? "e-idle" : `e-${k}`);
    /* class of a line; an idle line is drawn a little brighter than a box border, so that links stay visible */
    const eAttr = (k) => (stateOf(k) === "idle" ? 'class="e-idle" style="stroke:#566270"' : `class="${eCls(k)}"`);
    const nOf = (text) => [...String(text)].length;
    /* Largest size from max down to 9px at which the text fits the width */
    const fitText = (text, width, max = 12) => {
        const size = Math.min(max, (width - 8) / (Math.max(1, nOf(text)) * 0.602));
        return size >= 9 ? Math.round(size * 10) / 10 : fail(`"${text}" does not fit ${Math.round(width)}px: use at most ${Math.floor((width - 8) / 5.42)} characters`);
    };
    /* tone: "" bright, "is-muted", or "dark" for text on a filled shape */
    const label = (x, y, text, size = 12, tone = "", anchor = "middle") =>
        `<text x="${x}" y="${y}" class="vz-text${tone === "is-muted" ? " is-muted" : ""}" style="font-size:${size}px;text-anchor:${anchor}${tone === "dark" ? ";fill:var(--page)" : ""}">${esc(text)}</text>`;
    /* Text on a small patch of the stage colour, so that a line behind it does not cross the letters */
    const patch = (x, y, text, size = 11, tone = "") => {
        const w = nOf(text) * size * 0.602 + 8;
        return `<rect x="${(x - w / 2).toFixed(1)}" y="${y - 8}" width="${w.toFixed(1)}" height="16" fill="var(--code)"/>` + label(x, y, text, size, tone);
    };

    /* ---- header fields: rows of boxes to scale, with bit numbers on top
       rows: [[["Version", 4], ["TTL", 8, "64"]], …]; o: { bits, marks: { Version: "act" }, values, W, ruler } */
    const fieldsHTML = (rows, { bits = 32, marks = {}, values = {}, W = 680, ruler = true } = {}) => {
        const keys = new Set(rows.flat().map(([name]) => name));
        Object.keys({ ...marks, ...values }).forEach((name) => keys.has(name) || fail(`fieldsHTML: no field "${name}"`));
        const unit = (W - 4) / bits;
        const top = ruler ? 18 : 4;
        const h = 42;
        let s = "";
        if (ruler) {
            for (let b = 0; b < bits; b += 8) s += label(2 + b * unit + unit / 2, 8, b, 9.5, "is-muted");
            s += label(2 + (bits - 0.5) * unit, 8, bits - 1, 9.5, "is-muted");
        }
        rows.forEach((row, r) => {
            const sum = row.reduce((total, [, width]) => total + width, 0);
            if (sum !== bits) fail(`fieldsHTML: row ${r + 1} has ${sum} bits, not ${bits}`);
            let at = 0;
            row.forEach(([name, width, value]) => {
                const x = 2 + at * unit;
                const w = width * unit;
                const y = top + r * h;
                const shown = values[name] ?? value ?? "";
                s += rectSVG(x, y, w, h - 2, isCls(marks[name]), 3);
                if (shown === "") s += label(x + w / 2, y + 20, name, fitText(name, w));
                else s += label(x + w / 2, y + 12, name, fitText(name, w, 10.5), "is-muted") + label(x + w / 2, y + 28, shown, fitText(shown, w, 12.5));
                at += width;
            });
        });
        return svgHTML(W, top + rows.length * h + 2, s);
    };

    /* ---- one packet or frame as a strip of parts: [text, size below, state] */
    const packetHTML = (parts, { W: most = 680, h = 38, title = "" } = {}) => {
        const wide = parts.map(([text, below = ""]) => Math.max(nOf(text) * 7.3 + 18, nOf(below) * 6.1 + 10, 44));
        const total = wide.reduce((a, b) => a + b, 0);
        if (total > most) fail(`packetHTML: the parts need ${Math.round(total)}px, only ${most}px are there: shorten the texts`);
        const W = Math.ceil(Math.max(total, nOf(title) * 6.7 + 8));
        const top = title ? 20 : 4;
        let x = (W - total) / 2;
        let s = title ? label(W / 2, 9, title, 11, "is-muted") : "";
        parts.forEach(([text, below = "", k = "idle"], i) => {
            s += rectSVG(x + 1, top, wide[i] - 2, h, isCls(k), 4) + label(x + wide[i] / 2, top + h / 2, text, 12);
            if (below) s += label(x + wide[i] / 2, top + h + 10, below, 10, "is-muted");
            x += wide[i];
        });
        return svgHTML(W, top + h + (parts.some((p) => p[1]) ? 20 : 6), s);
    };

    /* ---- layers of a stack, top layer first: [text, note on the right, state] */
    const layersHTML = (list, { W = 460, h = 34 } = {}) =>
        svgHTML(W, list.length * (h + 4) + 4, list.map(([text, right = "", k = "idle"], i) => {
            const y = 2 + i * (h + 4);
            if ((nOf(text) + nOf(right)) * 7 + 40 > W) fail(`layersHTML: "${text}" and "${right}" do not fit ${W}px`);
            return rectSVG(2, y, W - 4, h, isCls(k), 6) + label(14, y + h / 2, text, 12.5, "", "start") +
                (right ? label(W - 14, y + h / 2, right, 11, "is-muted", "end") : "");
        }).join(""));

    /* ---- message lanes: actors side by side, time runs down
       actors: ["Client", "Server"] or [{ id, t, s }]; msgs: { from, to, t, k, lost, dash, time } or { at, t, k } */
    const actorList = (actors) => actors.map((a) => (typeof a === "string" ? { id: a, t: a } : { t: a.id, ...a }));
    const lanesHTML = (actors, msgs, { W = 680, rows = msgs.length, step = 36, states = {}, hl = {} } = {}) => {
        const list = actorList(actors);
        const edge = 84;
        const gap = list.length > 1 ? (W - edge * 2) / (list.length - 1) : 0;
        const at = Object.fromEntries(list.map((a, i) => [a.id, edge + i * gap]));
        const where = (id) => at[id] ?? fail(`lanesHTML: no actor "${id}"`);
        [...Object.keys(states), ...Object.keys(hl)].forEach(where);
        const bw = Math.min(156, gap ? gap - 14 : 156);
        const H = 88 + rows * step;
        let s = "";
        list.forEach((a) => {
            const x = at[a.id];
            const k = hl[a.id] || "idle";
            const sub = states[a.id] ?? a.s ?? "";
            s += `<line x1="${x}" y1="62" x2="${x}" y2="${H - 6}" class="e-idle" stroke-dasharray="4 6"/>`;
            s += `<rect x="${x - bw / 2}" y="4" width="${bw}" height="32" rx="8" class="${nCls(k)}" stroke-width="2"/>`;
            s += label(x, 20, a.t, fitText(a.t, bw, 13), nCls(k) === "n-idle" ? "" : "dark");
            if (sub) s += label(x, 50, sub, fitText(sub, bw + 10, 11), "is-muted");
        });
        msgs.forEach((m, i) => {
            const y = 92 + i * step;
            const k = m.lost ? "out" : m.k || "idle";
            const tone = k === "idle" || k === "ghost" ? "is-muted" : "";
            if (m.at !== undefined) {
                const w = nOf(m.t) * 6.7 + 18;
                const x = Math.min(Math.max(where(m.at), w / 2 + 2), W - w / 2 - 2);
                s += `<rect x="${x - w / 2}" y="${y - 21}" width="${w}" height="24" rx="6" fill="var(--code)"/>` +
                    rectSVG(x - w / 2, y - 21, w, 24, isCls(k), 6) + label(x, y - 9, m.t, 11);
                return;
            }
            const x1 = where(m.from);
            const x2 = where(m.to);
            const dir = x2 > x1 ? 1 : -1;
            const stop = m.lost ? x1 + (x2 - x1) * 0.62 : x2 - 6 * dir;
            const room = Math.abs((m.lost ? stop : x2) - x1) - 6;
            const line = arrowHTML(x1 + 4 * dir, y, stop, y, eCls(k)).replaceAll('class="e-idle"', eAttr("idle"));
            s += m.dash ? line.replace("/>", ' stroke-dasharray="6 5"/>') : line; /* the first tag is the shaft */
            if (m.lost) {
                const e = stop + 12 * dir;
                s += `<path d="M${e - 6} ${y - 6} L${e + 6} ${y + 6} M${e + 6} ${y - 6} L${e - 6} ${y + 6}" class="e-out"/>`;
            }
            s += patch((x1 + (m.lost ? stop : x2)) / 2, y - 12, m.t, fitText(m.t, room, 11.5), tone);
        });
        msgs.forEach((m, i) => {
            if (m.time) s += label(2, 92 + i * step + 1, m.time, 9.5, "is-muted", "start");
        });
        return svgHTML(W, H, s);
    };
    /* The same as frames: one step per frame, earlier messages stay on the picture.
       steps: a message (see above) plus { state: { Client: "SYN-SENT" }, hl: { Client: "act" }, note } ; a step may have no message */
    const lanesFrames = (actors, steps, { W = 680, step = 36 } = {}) => {
        const isMsg = (m) => m.at !== undefined || m.from !== undefined;
        const rows = steps.filter(isMsg).length;
        const states = {};
        const seen = [];
        return steps.map((one) => {
            Object.assign(states, one.state);
            if (isMsg(one)) seen.push(one);
            const msgs = seen.map((m) => (m === one ? { k: "act", ...m } : { ...m, k: m.k === "out" || m.keep ? m.k : "idle" }));
            const hl = one.hl || (one.from !== undefined ? { [one.from]: "act" } : one.at !== undefined ? { [one.at]: "act" } : {});
            return { stage: lanesHTML(actors, msgs, { W, rows, step, states, hl }), note: one.note };
        });
    };

    /* ---- network map: devices joined by links, with packets on them
       net: { W, H, nodes: { pc: { x, y, t, s, type } }, links: [["pc", "sw", "label"]] }; x, y = centre
       types: host, server, switch, router, firewall, ap, cloud
       st: { n: { pc: "act" }, l: { "pc-sw": "act" }, s: {}, t: {}, lt: {}, hide: [], pk: [{ on: "pc-sw", f, t, k } | { at: "pc", t, k }], caps } */
    const SHAPE = { host: [104, 36, 8], server: [104, 40, 3], switch: [100, 28, 3], router: [56, 56, 28], firewall: [100, 36, 0], ap: [84, 32, 16], cloud: [124, 48, 24] };
    const topoHTML = (net, st = {}) => {
        const { W = 680, H = 260, nodes, links } = net;
        const node = (id) => nodes[id] || fail(`topoHTML: no node "${id}"`);
        const size = (n) => [n.w || SHAPE[n.type || "host"]?.[0] || fail(`topoHTML: unknown type "${n.type}"`), n.h || SHAPE[n.type || "host"][1]];
        const linkOf = (key) => {
            const found = links.find(([a, b]) => key === `${a}-${b}` || key === `${b}-${a}`);
            return found ? [found, key === `${found[0]}-${found[1]}`] : fail(`topoHTML: no link "${key}"`);
        };
        const byLink = (map = {}) => new Map(Object.entries(map).map(([key, v]) => [linkOf(key)[0], v]));
        [st.n, st.s, st.t].forEach((map) => Object.keys(map || {}).forEach(node));
        const hidden = new Set((st.hide || []).map((id) => (nodes[id] ? id : linkOf(id)[0])));
        const packets = [].concat(st.pk || []);
        const busy = new Set(packets.filter((p) => p.on).map((p) => linkOf(p.on)[0]));
        const [lk, lt] = [byLink(st.l), byLink(st.lt)];
        const edgeOf = (A, B) => {
            const [w, h] = size(A);
            const [dx, dy] = [B.x - A.x, B.y - A.y];
            const d = Math.hypot(dx, dy) || 1;
            if ((A.type || "host") === "router" && !A.w) return [A.x + (dx / d) * (w / 2 + 2), A.y + (dy / d) * (h / 2 + 2)];
            const t = Math.min((w / 2 + 2) / Math.abs(dx || 1e-9), (h / 2 + 2) / Math.abs(dy || 1e-9));
            return [A.x + dx * t, A.y + dy * t];
        };
        let s = "";
        links.forEach((link) => {
            const [a, b, text = ""] = link;
            if (hidden.has(link) || hidden.has(a) || hidden.has(b)) return;
            const [x1, y1] = edgeOf(node(a), node(b));
            const [x2, y2] = edgeOf(node(b), node(a));
            const k = lk.get(link) || "idle";
            s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" ${eAttr(k)}${k === "out" || k === "ghost" ? ' stroke-dasharray="5 5"' : ""}/>`;
            const shown = lt.get(link) ?? text;
            if (shown && !busy.has(link)) s += patch((x1 + x2) / 2, (y1 + y2) / 2, shown, 10.5, "is-muted");
        });
        Object.entries(nodes).forEach(([id, n]) => {
            if (hidden.has(id)) return;
            const k = st.n?.[id] || "idle";
            const [w, h] = size(n);
            const rx = n.w ? 8 : SHAPE[n.type || "host"][2];
            const ghost = k === "ghost" ? ' stroke-dasharray="6 4"' : "";
            s += `<rect x="${n.x - w / 2}" y="${n.y - h / 2}" width="${w}" height="${h}" rx="${rx}" class="${nCls(k)}" stroke-width="2"${ghost}/>`;
            if (n.type === "firewall") s += `<line x1="${n.x - w / 2 + 6}" y1="${n.y - h / 2}" x2="${n.x - w / 2 + 6}" y2="${n.y + h / 2}" class="e-out"/>`;
            const text = st.t?.[id] ?? n.t ?? id;
            s += label(n.x, n.y, text, fitText(text, w, 12.5), nCls(k) === "n-idle" ? (k === "ghost" ? "is-muted" : "") : "dark");
            const sub = st.s?.[id] ?? n.s ?? "";
            if (sub) s += patch(n.x, n.y + h / 2 + 12, sub, 10.5, "is-muted");
        });
        packets.forEach(({ on, at, f = 0.5, t, k = "act" }) => {
            const w = nOf(t) * 6.7 + 16;
            let [x, y] = [0, 0];
            if (on) {
                const [link, forward] = linkOf(on);
                const [A, B] = forward ? [node(link[0]), node(link[1])] : [node(link[1]), node(link[0])];
                const [[x1, y1], [x2, y2]] = [edgeOf(A, B), edgeOf(B, A)];
                [x, y] = [x1 + (x2 - x1) * f, y1 + (y2 - y1) * f];
                /* keep the packet between the two devices; on a short link it hovers above the line */
                const flat = Math.abs(x2 - x1) > Math.abs(y2 - y1);
                const [lo, hi] = flat ? [Math.min(x1, x2) + w / 2 + 3, Math.max(x1, x2) - w / 2 - 3] : [Math.min(y1, y2) + 14, Math.max(y1, y2) - 14];
                if (flat && lo > hi) [x, y] = [(x1 + x2) / 2, y - 44];
                else if (flat) x = Math.min(Math.max(x, lo), hi);
                else if (lo <= hi) y = Math.min(Math.max(y, lo), hi);
            } else {
                const n = node(at);
                [x, y] = [n.x, n.y - size(n)[1] / 2 - 15];
            }
            x = Math.min(Math.max(x, w / 2 + 2), W - w / 2 - 2);
            s += `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - 11).toFixed(1)}" width="${w.toFixed(1)}" height="22" rx="11" class="${nCls(k)}" stroke-width="2"/>` +
                label(+x.toFixed(1), +y.toFixed(1), t, 11, nCls(k) === "n-idle" ? "" : "dark");
        });
        (st.caps || []).forEach(([x, y, text, anchor]) => (s += label(x, y, text, 11.5, "", anchor || "middle")));
        return svgHTML(W, H, s);
    };
    const topoFrames = (net, steps) => steps.map(({ note, ...st }) => ({ stage: topoHTML(net, st), note }));

    /* ---- a table that changes: marks: { 0: "act" } colours data row 0, { "0,2": "act" } one cell */
    const tableHTML = (title, cols, rows, marks = {}) => {
        const grid = [cols, ...rows];
        const cls = Object.fromEntries(cols.map((_, c) => [`0,${c}`, "is-head"]));
        rows.forEach((row, r) => row.length === cols.length || fail(`tableHTML: row ${r} has ${row.length} cells, not ${cols.length}`));
        Object.entries(marks).forEach(([key, k]) => {
            const [r, c] = String(key).split(",").map(Number);
            if (!rows[r] || (c !== undefined && c >= cols.length)) fail(`tableHTML: no cell "${key}"`);
            if (k === "ghost") fail('tableHTML: "ghost" is not a cell state');
            (c === undefined ? cols.map((_, i) => i) : [c]).forEach((i) => (cls[`${r + 1},${i}`] = isCls(k)));
        });
        return `<div><div class="pane-title">${esc(title)}</div>${dataGridHTML(grid, cls)}${rows.length ? "" : '<div class="pane-empty">empty</div>'}</div>`;
    };
    /* Pictures side by side; they wrap under each other on a phone */
    const sideHTML = (...parts) => `<div class="panes">${parts.map((p) => `<div>${p}</div>`).join("")}</div>`;

    /* ---- the 32 bits of an IPv4 address, network part coloured; o.host / o.net: states */
    const bitsHTML = (ip, prefix = 0, { W = 680, title = "", net = "act", host = "idle" } = {}) => {
        const octets = ip.split(".").map(Number);
        if (octets.length !== 4 || octets.some((o) => !(o >= 0 && o <= 255))) fail(`bitsHTML: "${ip}" is not an IPv4 address`);
        const unit = (W - 40) / 32;
        const top = title ? 20 : 2;
        let s = title ? label(W / 2, 9, title, 11, "is-muted") : "";
        octets.forEach((o, i) => {
            const x0 = 2 + i * (unit * 8 + 12);
            s += label(x0 + unit * 4, top + 9, o, 12.5);
            [...o.toString(2).padStart(8, "0")].forEach((bit, b) => {
                s += rectSVG(x0 + b * unit, top + 19, unit - 2, 24, isCls(i * 8 + b < prefix ? net : host), 3) + label(x0 + b * unit + unit / 2 - 1, top + 31, bit, 11.5);
            });
        });
        return svgHTML(W, top + 47, s);
    };

    /* ---- a graph over time: series: [{ pts: [[x, y], …], k, dash }]; dots: [[x, y, state, text]]; lines: [[y, text, state]] */
    const plotHTML = ({ W = 640, H = 230, xmax, ymax, xt = [], yt = [], xl = "", yl = "", series = [], dots = [], lines = [] }) => {
        const [x0, y0, x1, y1] = [58, H - 38, W - 16, 24];
        const X = (v) => +(x0 + ((x1 - x0) * v) / xmax).toFixed(1);
        const Y = (v) => +(y0 - ((y0 - y1) * v) / ymax).toFixed(1);
        const tick = (t) => (Array.isArray(t) ? t : [t, t]);
        let s = `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" ${eAttr("idle")}/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1 - 6}" ${eAttr("idle")}/>`;
        xt.map(tick).forEach(([v, t]) => (s += label(X(v), y0 + 12, t, 10, "is-muted")));
        yt.map(tick).forEach(([v, t]) => (s += label(x0 - 6, Y(v), t, 10, "is-muted", "end")));
        if (xl) s += label((x0 + x1) / 2, H - 9, xl, 10.5, "is-muted");
        if (yl) s += label(4, 9, yl, 10.5, "is-muted", "start");
        lines.forEach(([v, text, k = "idle"]) => {
            s += `<line x1="${x0}" y1="${Y(v)}" x2="${x1}" y2="${Y(v)}" ${eAttr(k)} stroke-dasharray="5 5"/>` + label(x1, Y(v) - 9, text, 10.5, "is-muted", "end");
        });
        series.forEach(({ pts, k = "act", dash }) => {
            if (pts.length) s += `<path d="M${pts.map(([x, y]) => `${X(x)} ${Y(y)}`).join(" L")}" ${eAttr(k)}${dash ? ' stroke-dasharray="6 5"' : ""}/>`;
        });
        dots.forEach(([x, y, k = "act", text = ""]) => {
            s += `<circle cx="${X(x)}" cy="${Y(y)}" r="4.5" class="${nCls(k)}" stroke-width="2"/>`;
            if (text) s += patch(Math.min(Math.max(X(x), x0 + nOf(text) * 3.4), x1 - nOf(text) * 3.4), Y(y) - 15, text, 10.5);
        });
        return svgHTML(W, H, s);
    };

    /* ==== Widgets, topic by topic */

    /* ---- 1. What a Network Is */
    {
        /* a request crosses the map and the answer comes back */
        VIZ["t01-request-path"] = {
            title: "One request from the laptop to the website, and back",
            legend: [["lg-act", "has the packet"], ["lg-done", "answered"], ["lg-idle", "waiting"]],
            build() {
                const net = {
                    W: 680, H: 260,
                    nodes: {
                        pc: { x: 70, y: 60, t: "Laptop", s: "192.168.10.37", type: "host" },
                        till: { x: 70, y: 200, t: "Till", s: "192.168.10.20", type: "host" },
                        sw: { x: 240, y: 60, t: "Switch", type: "switch" },
                        gw: { x: 420, y: 60, t: "Shop", s: "192.168.10.1", type: "router" },
                        isp: { x: 600, y: 60, t: "ISP", s: "198.51.100.1", type: "router" },
                        core: { x: 600, y: 200, t: "Core", s: "192.0.2.2", type: "router" },
                        web: { x: 400, y: 200, t: "Web server", s: "203.0.113.10", type: "server" },
                    },
                    links: [["pc", "sw"], ["till", "sw"], ["sw", "gw"], ["gw", "isp"], ["isp", "core", "10 ms"], ["core", "web"]],
                };
                return topoFrames(net, [
                    { n: { pc: "act" }, note: "Asha's laptop wants a page from <code>203.0.113.10</code>. The laptop is the client." },
                    { n: { pc: "act" }, pk: { at: "pc", t: "request" }, note: "It builds a packet that names its own address and the server's address." },
                    { n: { sw: "act" }, l: { "pc-sw": "act" }, pk: { on: "pc-sw", t: "request" }, note: "The server is not in the shop, so the laptop hands the packet to its router. The switch carries it there." },
                    { n: { gw: "act" }, l: { "sw-gw": "act" }, pk: { on: "sw-gw", t: "request" }, note: "The shop router reads the IP address and picks the next step: NorthLine." },
                    { n: { isp: "act" }, l: { "gw-isp": "act" }, pk: { on: "gw-isp", t: "request" }, note: "On the way out, the shop router swaps the private source address for <code>198.51.100.7</code>. This is NAT, a later topic." },
                    { n: { core: "act" }, l: { "isp-core": "act" }, pk: { on: "isp-core", t: "request" }, note: "NorthLine's router sends it over the long core link, about <code>10 ms</code> one way." },
                    { n: { web: "act" }, l: { "core-web": "act" }, pk: { on: "core-web", t: "request" }, note: "The last router delivers it to the web server." },
                    { n: { web: "act" }, pk: { at: "web", t: "answer" }, note: "The server builds its answer and swaps the two addresses around." },
                    { n: { core: "act" }, l: { "core-web": "act" }, pk: { on: "core-web", t: "answer" }, note: "The answer is a new packet. Each router again decides only its next step." },
                    { n: { isp: "act" }, l: { "isp-core": "act" }, pk: { on: "isp-core", t: "answer" }, note: "It crosses the core link again." },
                    { n: { gw: "act" }, l: { "gw-isp": "act" }, pk: { on: "gw-isp", t: "answer" }, note: "The shop router restores the laptop's address." },
                    { n: { pc: "done", web: "done" }, l: { "pc-sw": "done" }, pk: { on: "pc-sw", t: "answer", k: "done" }, note: "<b>Conclusion.</b> No device knew the whole plan. Each passed the packet one step, and the round trip took about <code>24 ms</code>." },
                ]);
            },
        };

        VIZ["t01-q-where"] = {
            title: "Testing one step farther each time",
            legend: [["lg-done", "answers"], ["lg-act", "being tested"], ["lg-out", "no way through"]],
            build() {
                const net = {
                    W: 680, H: 150,
                    nodes: {
                        pc: { x: 70, y: 60, t: "Laptop", s: ".10.37", type: "host" },
                        gw: { x: 220, y: 60, t: "Shop", s: "192.168.10.1", type: "router" },
                        isp: { x: 390, y: 60, t: "ISP", s: "198.51.100.1", type: "router" },
                        web: { x: 590, y: 60, t: "Web server", s: "203.0.113.10", type: "server" },
                    },
                    links: [["pc", "gw"], ["gw", "isp"], ["isp", "web"]],
                };
                return topoFrames(net, [
                    { note: "Four places in a row. Which is the first one that cannot be reached?" },
                    { n: { gw: "act" }, l: { "pc-gw": "act" }, pk: { on: "pc-gw", t: "ping" }, note: "Start near: the shop router." },
                    { n: { gw: "done" }, l: { "pc-gw": "done" }, note: "It answers. The LAN is fine." },
                    { n: { gw: "done", isp: "act" }, l: { "pc-gw": "done", "gw-isp": "act" }, pk: { on: "gw-isp", t: "ping" }, note: "One step farther: <code>198.51.100.1</code>." },
                    { n: { gw: "done", isp: "done" }, l: { "pc-gw": "done", "gw-isp": "done" }, note: "It answers with <code>0% packet loss</code>. The shop line is fine." },
                    { n: { gw: "done", isp: "act" }, l: { "pc-gw": "done", "gw-isp": "done", "isp-web": "act" }, pk: { at: "isp", t: "ping .10" }, note: "Now test the web server at <code>203.0.113.10</code>." },
                    { n: { gw: "done", isp: "out" }, l: { "pc-gw": "done", "gw-isp": "done", "isp-web": "out" }, pk: { on: "gw-isp", t: "Net !N", k: "out" }, note: "NorthLine's router replies <code>Destination Net Unreachable</code>." },
                    { n: { gw: "done", isp: "done", web: "ghost" }, l: { "pc-gw": "done", "gw-isp": "done", "isp-web": "out" }, caps: [[490, 130, "break is here"]], note: "<b>Conclusion.</b> The path stops after <code>198.51.100.1</code>. The problem is not in the shop." },
                ]);
            },
        };

        VIZ["t01-q-loss"] = {
            title: "TCP sends a lost piece again",
            legend: [["lg-act", "this step"], ["lg-out", "lost"], ["lg-done", "complete"]],
            build() {
                return lanesFrames([{ id: "s", t: "Web server" }, { id: "p", t: "Laptop" }], [
                    { note: "The server has a file to send. It sends it in numbered pieces. Three are shown." },
                    { from: "s", to: "p", t: "piece 1", state: { p: "has 1" }, note: "Piece 1 arrives." },
                    { from: "s", to: "p", t: "piece 2", lost: true, note: "Piece 2 is dropped on the lossy core link. The network says nothing." },
                    { from: "s", to: "p", t: "piece 3", state: { p: "has 1, 3" }, note: "Piece 3 arrives. The laptop sees a gap." },
                    { from: "p", to: "s", t: "I have only 1 in a row", dash: true, note: "The laptop reports what it has. This is TCP, on the two ends." },
                    { at: "s", t: "piece 2 is missing", k: "cmp", note: "The server works out what was lost." },
                    { from: "s", to: "p", t: "piece 2 again", state: { p: "has 1, 2, 3" }, note: "It sends piece 2 again." },
                    { hl: { p: "done", s: "done" }, state: { p: "file complete" }, note: "<b>Conclusion.</b> The file is complete, but every repair costs waiting: <code>52.4 s</code> instead of <code>0.61 s</code>." },
                ]);
            },
        };

        VIZ["t01-q-share"] = {
            title: "One 5 MB download on a 100 Mbps line",
            legend: [["lg-act", "sending"], ["lg-idle", "quiet"], ["lg-done", "finished"]],
            options: [{ value: "slice", label: "Reserved slices" }, { value: "share", label: "Shared on demand" }],
            build(opt = "slice") {
                const show = (speed, left, marks, note) => ({ stage: tableHTML("Line: 100 Mbps", ["User", "Mbps now", "Mbit left"], [["Asha", speed, left], ["Other 44", "0", "-"]], marks), note });
                if (opt === "share") return [
                    show("0", "41.9", {}, "Asha's file is <code>41.9</code> Mbit. The other 44 devices are quiet."),
                    show("100", "41.9", { 0: "act" }, "She is the only sender, so she may use the whole line."),
                    show("100", "31.9", { "0,2": "act" }, "After <code>0.1 s</code>, <code>10</code> Mbit have gone."),
                    show("100", "21.9", { "0,2": "act", 1: "idle" }, "After <code>0.2 s</code>. Quiet devices take nothing."),
                    show("100", "1.9", { "0,2": "act" }, "After <code>0.4 s</code> only <code>1.9</code> Mbit remain."),
                    show("0", "0", { 0: "done" }, "<b>Conclusion.</b> Finished in about <code>0.42 s</code>, before setup and headers."),
                ];
                return [
                    show("0", "41.9", {}, "Each of 45 devices owns <code>2.22</code> Mbps."),
                    show("2.22", "41.9", { 0: "act" }, "Asha may use her slice only."),
                    show("2.22", "30.8", { "0,2": "act" }, "After <code>5 s</code>, <code>11.1</code> Mbit have gone."),
                    show("2.22", "19.7", { "0,2": "act", 1: "cmp" }, "After <code>10 s</code>. About <code>97.8</code> Mbps of the line is idle."),
                    show("2.22", "8.6", { "0,2": "act" }, "After <code>15 s</code>."),
                    show("0", "0", { 0: "done" }, "<b>Conclusion.</b> Finished after about <code>18.9 s</code>, while nearly all of the line stayed empty."),
                ];
            },
        };
    }

    /* ---- 2. Packets and Layers */
    {
        VIZ["t02-down-up"] = {
            title: "One request goes down the stack and up again",
            legend: [["lg-act", "working now"], ["lg-done", "finished"], ["lg-cmp", "carried inside"]],
            build() {
                const names = ["Application", "Transport", "Internet", "Link"];
                const stack = (who, rows) => stackHTML(rowHTML(who, ""), layersHTML(names.map((n, i) => [n, ["HTTP", "TCP", "IP", "Ethernet"][i], rows[i] || "idle"]), { W: 300 }));
                const parts = { eth: ["Ethernet", "14 B"], ip: ["IP", "20 B"], tcp: ["TCP", "32 B"], http: ["HTTP GET", "100 B"] };
                const unit = (keys, fresh, title) => packetHTML(keys.map((k) => [parts[k][0], parts[k][1], k === fresh ? "act" : "cmp"]), { title });
                const show = (a, b, keys, fresh, title, note) => ({ stage: stackHTML(sideHTML(stack("Asha's laptop", a), stack("Web server", b)), unit(keys, fresh, title)), note });
                const all = ["eth", "ip", "tcp", "http"];
                const sent = ["done", "done", "done", "done"];
                return [
                    show([], [], ["http"], "", "nothing sent yet", "Both machines have the same four layers. The laptop wants <code>/bikes.json</code>."),
                    show(["act"], [], ["http"], "http", "message: 100 bytes", "The application writes the HTTP request: <code>100</code> bytes."),
                    show(["done", "act"], [], ["tcp", "http"], "tcp", "segment: 132 bytes", "TCP adds <code>32</code> bytes with the ports. The destination port is <code>80</code>."),
                    show(["done", "done", "act"], [], ["ip", "tcp", "http"], "ip", "packet: 152 bytes", "IP adds <code>20</code> bytes with the two addresses and a TTL of <code>64</code>."),
                    show(["done", "done", "done", "act"], [], all, "eth", "frame: 166 bytes", "Ethernet adds <code>14</code> bytes. The destination MAC is the shop router's."),
                    show(sent, [], all, "eth", "on the way: routers write new link headers", "Each of the three routers removes the link header and writes a new one. NAT also changes the source address."),
                    show(sent, ["", "", "", "act"], all, "eth", "frame arrives: 166 bytes", "The server's link layer sees its own MAC and type <code>0x0800</code>: the rest is for IP."),
                    show(sent, ["", "", "act", "done"], ["ip", "tcp", "http"], "ip", "Ethernet header removed: 152 bytes", "IP sees its own address and protocol <code>6</code>: the rest is for TCP."),
                    show(sent, ["", "act", "done", "done"], ["tcp", "http"], "tcp", "IP header removed: 132 bytes", "TCP sees destination port <code>80</code>: the rest is for the web server program."),
                    show(sent, ["act", "done", "done", "done"], ["http"], "http", "TCP header removed: 100 bytes", "The web server program reads <code>GET /bikes.json</code>, the same 100 bytes."),
                    show(sent, sent, ["http"], "", "delivered", "<b>Conclusion.</b> Headers go on from the top down and come off from the bottom up."),
                ];
            },
        };

        VIZ["t02-q-overhead"] = {
            title: "Counting the bytes of one small fetch",
            legend: [["lg-act", "counted now"], ["lg-done", "counted"], ["lg-idle", "left out"]],
            options: [{ value: "data", label: "Data frames only" }, { value: "all", label: "Everything sent" }],
            build(opt = "data") {
                const lens = [74, 74, 66, 166, 66, 332, 66, 340, 66, 66, 66, 66];
                const show = (marks, label, total, note) => ({
                    stage: stackHTML(rowHTML("12 frames", chipsHTML(lens.map(String), marks)), rowHTML(label, [{ t: total, c: "is-cmp" }])), note,
                });
                const mark = (ids, state, base = {}) => { const m = { ...base }; ids.forEach((i) => (m[i] = state)); return m; };
                const start = show({}, "total", "0 bytes", "Twelve frames carried one file of <code>274</code> bytes.");
                if (opt === "data") {
                    return [
                        start,
                        show({ 3: "is-act" }, "data frames", "166", "The request frame: <code>166</code> bytes."),
                        show({ 3: "is-done", 5: "is-act" }, "data frames", "498", "Add the reply headers: <code>332</code>."),
                        show({ 3: "is-done", 5: "is-done", 7: "is-act" }, "data frames", "838", "Add the file: <code>340</code>."),
                        show({ 3: "is-done", 5: "is-done", 7: "is-done" }, "274 of 838", "33%", "This gives <code>33%</code>."),
                        show(mark([0, 1, 2, 4, 6, 8, 9, 10, 11], "is-out", { 3: "is-done", 5: "is-done", 7: "is-done" }), "forgotten", "9 frames", "<b>Conclusion.</b> Nine frames crossed the cable and were not counted, so the answer is too rosy."),
                    ];
                }
                const data = [3, 5, 7];
                return [
                    start,
                    show(mark([0, 1, 2], "is-act"), "so far", "214", "Three frames open the connection: <code>74 + 74 + 66</code>."),
                    show(mark([3, 4, 5, 6, 7], "is-act", mark([0, 1, 2], "is-done")), "so far", "1184", "The request, the replies and their confirmations."),
                    show(mark([8, 9, 10, 11], "is-act", mark([0, 1, 2, 3, 4, 5, 6, 7], "is-done")), "captured", "1448 bytes", "Four last frames confirm and close: <code>1448</code> in all."),
                    show(mark(data, "is-act"), "HTTP inside", "640 bytes", "Only these three carry HTTP: <code>100 + 266 + 274 = 640</code>."),
                    show(mark(lens.map((_, i) => i), "is-done"), "274 of 1448", "19%", "Of the captured bytes, the file is <code>19%</code>."),
                    show(mark(lens.map((_, i) => i), "is-cmp"), "wire: 1448 + 12 × 24", "1736 bytes", "Each frame also costs <code>24</code> bytes that the capture does not show."),
                    show(mark(lens.map((_, i) => i), "is-done"), "274 of 1736", "16%", "<b>Conclusion.</b> The file is about <code>16%</code> of what the cable carried."),
                ];
            },
        };

        VIZ["t02-q-compare"] = {
            title: "Explaining each difference by its layer",
            legend: [["lg-act", "explained now"], ["lg-done", "expected change"], ["lg-cmp", "compared"]],
            build() {
                const cols = ["Field", "Shop LAN", "Web server", "Verdict"];
                const data = [["MACs", "..37 → ..01", "..b2 → ..10"], ["TTL", "64", "61"], ["Source IP", "192.168.10.37", "198.51.100.7"], ["TCP checksum", "0x3492", "0xd524"], ["Data", "100 B GET", "100 B GET"]];
                const why = ["new on each link", "3 routers", "NAT", "follows the IP", "unchanged"];
                const show = (n, note) => ({
                    stage: tableHTML("The same request, two places", cols, data.map((r, i) => [...r, i < n ? why[i] : "?"]),
                        Object.fromEntries(data.map((_, i) => [i, i === n - 1 ? "act" : i < n ? "done" : "cmp"]))), note,
                });
                return [
                    show(0, "Chen sees four differences and one match. Which is a fault?"),
                    show(1, "MAC addresses belong to one link. Several links lie in between."),
                    show(2, "TTL fell by <code>3</code>: one for each router."),
                    show(3, "The shop router's NAT writes its public address."),
                    show(4, "The TCP checksum covers the IP addresses, so it changes with them."),
                    show(5, "The data is the same at both ends."),
                    { stage: tableHTML("The same request, two places", cols, data.map((r, i) => [...r, why[i]]), { 0: "done", 1: "done", 2: "done", 3: "done", 4: "done" }), note: "<b>Conclusion.</b> Every difference has an owner. There is no fault here." },
                ];
            },
        };

        VIZ["t02-q-which-layer"] = {
            title: "Placing Chen's results on the layers",
            legend: [["lg-act", "being placed"], ["lg-done", "works"], ["lg-out", "reports a problem"]],
            build() {
                const show = (s, result, note) => ({
                    stage: stackHTML(layersHTML([["Application", "HTTP", s[0]], ["Transport", "TCP, ports", s[1]], ["Internet", "IP, ping", s[2]], ["Link", "Ethernet", s[3]]]), rowHTML("result", [{ t: result, c: "is-cmp" }])), note,
                });
                return [
                    show([], "five results", "Chen has five results and four layers."),
                    show(["idle", "idle", "done", "done"], "ping: 2 of 2 back", "The ping returns, so link and internet work to the server."),
                    show(["idle", "done", "done", "done"], "port 80 succeeded", "A program answers on port <code>80</code>."),
                    show(["idle", "out", "done", "done"], "8080 refused", "The server's system says no: nothing listens on <code>8080</code>."),
                    show(["idle", "out", "done", "done"], "8443 timed out", "No answer at all: something drops the attempt, often a firewall."),
                    show(["out", "done", "done", "done"], "HTTP 503", "The request arrived and was answered. The web server says it cannot serve."),
                    show(["act", "done", "done", "done"], "look at the web server", "<b>Conclusion.</b> The wording of a failure tells you which layer spoke."),
                ];
            },
        };
    }

    /* ---- 3. Bandwidth, Latency and Loss */
    {
        VIZ["t03-four-delays"] = {
            title: "One 1,500-byte packet leaves the shop",
            legend: [["lg-act", "happening now"], ["lg-done", "counted"]],
            build() {
                const net = {
                    W: 680, H: 150,
                    nodes: {
                        r: { x: 110, y: 70, t: "Router", s: "shop", type: "router" },
                        i: { x: 560, y: 70, t: "NorthLine", s: "next router", type: "cloud" },
                    },
                    links: [["r", "i", "20 Mbps, 200 km"]],
                };
                const parts = [["Processing", "very small"], ["Queuing", "1.8 ms"], ["Transmission", "0.6 ms"], ["Propagation", "1.0 ms"]];
                const table = (n, mark) => tableHTML("Delay on this hop", ["Part", "Time"], parts.slice(0, n), mark);
                const pic = (st, n, mark) => stackHTML(topoHTML(net, st), table(n, mark));
                const f = (st, n, mark, note) => ({ stage: pic(st, n, mark), note });
                return [
                    f({ pk: { at: "r", t: "1,500 B" }, n: { r: "act" } }, 0, {}, "A <code>1,500</code>-byte packet reaches the shop router. Three packets are already waiting for the line."),
                    f({ pk: { at: "r", t: "read header" }, n: { r: "act" } }, 1, { 0: "act" }, "<b>Processing.</b> The router reads the header and picks the line to NorthLine."),
                    f({ pk: { at: "r", t: "3 ahead" }, n: { r: "cmp" } }, 2, { 0: "done", 1: "act" }, "<b>Queuing.</b> Each packet ahead takes <code>0.6 ms</code> to send."),
                    f({ pk: { at: "r", t: "its turn" }, n: { r: "act" } }, 2, { 0: "done", 1: "done" }, "After <code>1.8 ms</code> the queue in front of it is empty."),
                    f({ pk: { on: "r-i", f: 0.15, t: "first bits" }, l: { "r-i": "act" }, n: { r: "act" } }, 3, { 0: "done", 1: "done", 2: "act" }, "<b>Transmission.</b> The router pushes <code>12,000</code> bits onto the line."),
                    f({ pk: { on: "r-i", f: 0.3, t: "all sent" }, l: { "r-i": "act" } }, 3, { 0: "done", 1: "done", 2: "done" }, "At <code>20 Mbps</code> that takes <code>0.6 ms</code>."),
                    f({ pk: { on: "r-i", f: 0.65, t: "travelling" }, l: { "r-i": "act" } }, 4, { 0: "done", 1: "done", 2: "done", 3: "act" }, "<b>Propagation.</b> The last bit travels <code>200 km</code> of fibre at about 5 µs per km."),
                    f({ pk: { at: "i", t: "arrived", k: "done" }, n: { i: "done" } }, 4, { 0: "done", 1: "done", 2: "done", 3: "done" }, "<b>Conclusion.</b> About <code>3.4 ms</code> for this hop, and the queue was the largest part."),
                ];
            },
        };

        VIZ["t03-q-units"] = {
            title: "Bytes per second to bits per second",
            legend: [["lg-act", "this step"], ["lg-done", "result"]],
            build() {
                const show = (rows, marks) => tableHTML("Working", ["Quantity", "Value"], rows, marks);
                const rows = [["Shown by curl", "8,805,421 B/s"], ["Times 8", "70.4 Mbps"], ["Line rate", "100 Mbps"], ["Longer iperf3", "93.3 Mbps"], ["3 GB in bits", "24,000,000,000"], ["At 20 Mbps", "1,200 s"]];
                const notes = ["The tool reports <b>bytes</b> per second.", "Multiply by 8 to get bits: <code>70.4 Mbps</code>.", "Compare like with like. Headers and a short, gentle start explain part of the gap.", "A longer download receives <code>93.3 Mbps</code>, so the line is fine.", "Now the upload: 3,000,000,000 bytes × 8.", "<b>Conclusion.</b> At <code>20 Mbps</code> the video needs at least 20 minutes."];
                return rows.map((_, i) => {
                    const marks = {};
                    for (let j = 0; j < i; j++) marks[j] = "done";
                    marks[i] = i === rows.length - 1 ? "done" : "act";
                    return { stage: show(rows.slice(0, i + 1), marks), note: notes[i] };
                });
            },
        };

        VIZ["t03-q-roundtrips"] = {
            title: "Where 77 ms go when fetching 274 bytes",
            legend: [["lg-act", "this step"], ["lg-done", "complete"]],
            build() {
                const actors = [{ id: "L", t: "Laptop" }, { id: "W", t: "Website" }];
                return lanesFrames(actors, [
                    { state: { L: "starts" }, note: "The name is already known, so the clock starts with connecting." },
                    { from: "L", to: "W", t: "open connection", time: "0 ms", note: "Round trip 1 begins." },
                    { from: "W", to: "L", t: "accepted", time: "24.3 ms", note: "Connected after <code>24.3 ms</code>." },
                    { from: "L", to: "W", t: "encryption hello", note: "Round trip 2: set up encryption." },
                    { from: "W", to: "L", t: "certificate, keys", time: "53.6 ms", note: "Encryption is ready at <code>53.6 ms</code>." },
                    { from: "L", to: "W", t: "GET /bikes.json", note: "Round trip 3: the request itself." },
                    { from: "W", to: "L", t: "274 bytes", time: "77.3 ms", state: { L: "has it" }, note: "The answer arrives at <code>77.3 ms</code>." },
                    { hl: { L: "done", W: "done" }, note: "<b>Conclusion.</b> Three waits of about 24 ms. A wider line shortens none of them." },
                ]);
            },
        };

        VIZ["t03-q-queue"] = {
            title: "Ping times before and during an upload",
            legend: [["lg-act", "ping time"], ["lg-done", "idle level"]],
            build() {
                const pts = [[1, 327], [2, 291], [3, 190], [4, 165], [5, 164], [6, 164], [7, 165], [8, 167], [9, 167], [10, 168]];
                const graph = (n, dots = []) => plotHTML({ xmax: 10, ymax: 350, xt: [1, 4, 7, 10], yt: [0, 100, 200, 300], xl: "ping number", yl: "ms", lines: [[24, "idle 24 ms", "done"]], series: n ? [{ pts: pts.slice(0, n), k: "act" }] : [], dots });
                return [
                    { stage: graph(0), note: "With nothing else running, pings take about <code>24 ms</code>." },
                    { stage: graph(1, [[1, 327, "out", "327"]]), note: "The upload starts. The first ping takes <code>327 ms</code>." },
                    { stage: graph(2, [[2, 291, "out", "291"]]), note: "The second takes <code>291 ms</code>. The queue is still long." },
                    { stage: graph(4, [[4, 165, "act", "165"]]), note: "The sender slows down, and the queue shrinks." },
                    { stage: graph(7), note: "It settles near <code>165 ms</code> and stays there." },
                    { stage: graph(10, [[10, 168, "act", "168"]]), note: "<b>Conclusion.</b> About <code>141 ms</code> of every round trip is waiting in the queue." },
                ];
            },
        };
    }

    /* ---- 4. Ethernet and MAC Addresses */
    {
        VIZ["t04-frame-journey"] = {
            title: "One ping from the laptop to the till, in a frame",
            legend: [["lg-act", "this step"], ["lg-done", "checked"], ["lg-cmp", "carried data"]],
            build() {
                const net = {
                    W: 680, H: 130,
                    nodes: {
                        pc: { x: 70, y: 56, t: "Laptop", s: "..:53:37", type: "host" },
                        sw: { x: 340, y: 56, t: "Switch", type: "switch" },
                        till: { x: 610, y: 56, t: "Till", s: "..:53:20", type: "host" },
                    },
                    links: [["pc", "sw"], ["sw", "till"]],
                };
                const D = ["Destination", "..:53:20"], S = ["Source", "..:53:37"], T = ["Type", "0x0800"], P = ["IP packet", "84 B"], F = ["FCS", "4 B"];
                const strip = (parts, title) => packetHTML(parts.map(([a, k]) => [a[0], a[1], k]), { title });
                const pic = (st, parts, title) => stackHTML(topoHTML(net, st), strip(parts, title));
                const full = (d, s, t, p, f) => [[D, d], [S, s], [T, t], [P, p], [F, f]];
                return [
                    { stage: pic({ n: { pc: "act" } }, [[P, "cmp"]], "the laptop has one IP packet"), note: "The laptop already knows the till's MAC address. It has an IPv4 packet of <code>84</code> bytes to send." },
                    { stage: pic({ n: { pc: "act" } }, [[D, "act"], [P, "cmp"]], "destination first"), note: "It writes the till's address, <code>00:00:5e:00:53:20</code>, at the front." },
                    { stage: pic({ n: { pc: "act" } }, [[D, "idle"], [S, "act"], [T, "act"], [P, "cmp"]], "header: 14 bytes"), note: "Then its own address and the type <code>0x0800</code>, which means IPv4. The header is 14 bytes." },
                    { stage: pic({ n: { pc: "act" } }, full("idle", "idle", "idle", "cmp", "act"), "frame: 14 + 84 + 4 = 102 bytes"), note: "The card calculates the FCS over everything and adds it. The frame is <code>102</code> bytes." },
                    { stage: pic({ l: { "pc-sw": "act" }, pk: { on: "pc-sw", t: "102 B", k: "act" } }, full("idle", "idle", "idle", "cmp", "idle"), "on the cable"), note: "The frame goes down the cable to the switch." },
                    { stage: pic({ n: { sw: "act" }, pk: { at: "sw", t: "for ..:53:20" } }, full("act", "idle", "idle", "cmp", "idle"), "the switch reads the destination"), note: "The switch reads the destination address and picks the till's port. It changes no address." },
                    { stage: pic({ n: { sw: "done" }, l: { "sw-till": "act" }, pk: { on: "sw-till", t: "102 B", k: "act" } }, full("idle", "idle", "idle", "cmp", "idle"), "the same frame"), note: "The same frame goes on to the till only." },
                    { stage: pic({ n: { till: "act" }, pk: { at: "till", t: "for me" } }, full("act", "idle", "idle", "cmp", "idle"), "till checks: is it mine?"), note: "The till's card sees its own address, so it takes the frame." },
                    { stage: pic({ n: { till: "act" } }, full("done", "idle", "idle", "cmp", "act"), "till checks: is it whole?"), note: "It calculates the FCS again. It matches, so the frame arrived undamaged." },
                    { stage: pic({ n: { till: "done" }, pk: { at: "till", t: "to IPv4", k: "done" } }, [[P, "done"]], "frame removed"), note: "<b>Conclusion.</b> The frame did its one job. The till removes it and hands the packet to IPv4." },
                ];
            },
        };

        VIZ["t04-q-kinds"] = {
            title: "Sorting four addresses by the first byte",
            legend: [["lg-act", "reading now"], ["lg-done", "decided"]],
            build() {
                const list = [["A", "ff:ff:ff:ff:ff:ff", "all f", "broadcast"], ["B", "01:00:5e:90:10:05", "1 is odd", "multicast"],
                    ["C", "00:00:5e:00:53:37", "0", "unicast, assigned"], ["D", "f2:9c:4a:11:7d:03", "2", "unicast, local"]];
                const show = (seen, done) => tableHTML("Four destinations", ["Name", "Address", "Clue", "Kind"],
                    list.map((r, i) => [r[0], r[1], i < seen ? r[2] : "", i < done ? r[3] : ""]),
                    seen > done ? { [`${seen - 1},2`]: "act" } : done ? { [`${done - 1},3`]: "done" } : {});
                const frames = [{ stage: show(0, 0), note: "Four destinations, nothing decided yet." }];
                const why = [["Every digit is <code>f</code>.", "All ones is <b>broadcast</b>: every card takes it."],
                    ["The second digit of <code>01</code> is <code>1</code>.", "An odd digit means a group: <b>multicast</b>."],
                    ["The second digit of <code>00</code> is <code>0</code>.", "Even, and not 2, 6, a or e: one card with an assigned address."],
                    ["The second digit of <code>f2</code> is <code>2</code>.", "One card, and software chose the address."]];
                why.forEach(([clue, kind], i) => {
                    frames.push({ stage: show(i + 1, i), note: clue });
                    frames.push({ stage: show(i + 1, i + 1), note: kind });
                });
                frames[frames.length - 1].note = "<b>Conclusion.</b> D is one card with a chosen address. The second hex digit was enough.";
                return frames;
            },
        };

        VIZ["t04-q-reservation"] = {
            title: "The same laptop, a new MAC address",
            legend: [["lg-act", "this step"], ["lg-done", "matches"], ["lg-out", "no match"]],
            build() {
                const actors = [{ id: "L", t: "Laptop" }, { id: "R", t: "Shop router", s: "DHCP" }];
                return lanesFrames(actors, [
                    { at: "R", t: ".37 kept for ..:53:37", k: "cmp", keep: true, note: "The router holds one reservation: <code>192.168.10.37</code> for <code>00:00:5e:00:53:37</code>." },
                    { from: "L", to: "R", t: "I am ..:53:37", note: "Before the change, the laptop asks with its own card address." },
                    { from: "R", to: "L", t: "take .37", k: "done", note: "It matches, so the laptop gets <code>.37</code>." },
                    { at: "L", t: "uses f2:…:7d:03", keep: true, note: "Now the laptop presents <code>f2:9c:4a:11:7d:03</code>." },
                    { from: "L", to: "R", t: "I am f2:…:7d:03", note: "It asks for an address again." },
                    { at: "R", t: "no reservation", k: "out", keep: true, note: "The router compares MAC addresses and finds no match." },
                    { from: "R", to: "L", t: "take .100 (pool)", note: "An unknown card gets the next free pool address, <code>.100</code>." },
                    { hl: { L: "act", R: "done" }, note: "<b>Conclusion.</b> The router did its job. The laptop looked like a new device." },
                ]);
            },
        };

        VIZ["t04-q-wire-bytes"] = {
            title: "From a counted frame to bytes on the wire",
            legend: [["lg-act", "added now"], ["lg-cmp", "counted by Linux"]],
            build() {
                const parts = [["start", "8 B"], ["header", "14 B"], ["payload", "1500 B"], ["FCS", "4 B"], ["gap", "12 B"]];
                const pick = (on, act, title) => packetHTML(parts.filter((p) => on.includes(p[0])).map((p) => [p[0], p[1], p[0] === act ? "act" : "cmp"]), { title });
                const c = ["header", "payload"];
                return [
                    { stage: rowHTML("Counters", [{ t: "+151,400 bytes", c: "is-act" }, "+100 packets"]), note: "The sent counters rose by <code>151,400</code> bytes and <code>100</code> packets." },
                    { stage: pick(c, "", "one counted frame: 1,514 bytes"), note: "Each frame is <code>1,514</code> bytes: header plus payload." },
                    { stage: pick([...c, "FCS"], "FCS", "1,518 bytes"), note: "Add the 4-byte check value: <code>1,518</code>." },
                    { stage: pick(["start", ...c, "FCS"], "start", "1,526 bytes"), note: "Add 8 bytes of start signal: <code>1,526</code>." },
                    { stage: pick(["start", ...c, "FCS", "gap"], "gap", "1,538 byte-times"), note: "Add the quiet gap of 12: <code>1,538</code> byte-times for each frame." },
                    { stage: stackHTML(pick(["start", ...c, "FCS", "gap"], "", "1,538 × 8 = 12,304 bits"), rowHTML("100 Mbps", [{ t: "8,127 frames/s", c: "is-done" }])), note: "<code>100,000,000 ÷ 12,304 = 8,127</code> frames per second." },
                    { stage: stackHTML(rowHTML("Frames", [{ t: "8,127 per second", c: "is-done" }]), rowHTML("Payload", [{ t: "97.5% of 100 Mbps", c: "is-done" }])), note: "<b>Conclusion.</b> The extra 38 bytes on each full frame leave about 97.5 Mbps for payload." },
                ];
            },
        };
    }

    /* ---- 5. Switches and the Local Network */
    {
        {
        const COLS = ["MAC address", "Port"];
        const NET = {
            W: 440, H: 270,
            nodes: {
                rt: { x: 70, y: 40, t: "Router", s: "port 1 · …53:01", type: "server" },
                pc: { x: 70, y: 180, t: "Laptop", s: "port 2 · …53:37", type: "host" },
                sw: { x: 220, y: 110, t: "Switch", type: "switch" },
                till: { x: 370, y: 40, t: "Till", s: "port 3 · …53:20", type: "host" },
                sp: { x: 370, y: 180, t: "Spare", s: "port 4 · …53:99", type: "host" },
            },
            links: [["rt", "sw"], ["pc", "sw"], ["sw", "till"], ["sw", "sp"]],
        };
        const view = (st, rows, marks = {}) => sideHTML(topoHTML(NET, st), tableHTML("MAC table", COLS, rows, marks));
        const A = ["…53:37", "2"], B = ["…53:20", "3"];
        const flood = { pk: [{ on: "sw-till", f: 0.5, t: "copy" }, { on: "sw-sp", f: 0.5, t: "copy" }, { on: "rt-sw", f: 0.5, t: "copy" }], l: { "sw-till": "act", "sw-sp": "act", "rt-sw": "act" } };

        VIZ["t05-learning"] = {
            title: "The shop switch learns, floods and forwards",
            legend: [["lg-act", "frame moving"], ["lg-done", "learned or delivered"], ["lg-out", "removed"]],
            build() {
                return [
                    { stage: view({}, []), note: "The switch has just started. Its MAC table is empty." },
                    { stage: view({ n: { pc: "act" }, l: { "pc-sw": "act" }, pk: { on: "pc-sw", t: "to all" } }, []), note: "The laptop sends a broadcast: who has <code>192.168.10.20</code>?" },
                    { stage: view({ n: { sw: "act" } }, [A], { 0: "act" }), note: "<b>Learn.</b> The source <code>…53:37</code> came in on port 2, so the switch writes it down." },
                    { stage: view({ n: { sw: "act" }, ...flood }, [A], { 0: "done" }), note: "The destination is broadcast, so the switch <b>floods</b> ports 1, 3 and 4." },
                    { stage: view({ n: { till: "act" }, l: { "sw-till": "act" }, pk: { on: "sw-till", f: 0.5, t: "reply" } }, [A]), note: "Only the till owns that IP address. It replies to <code>…53:37</code>." },
                    { stage: view({ n: { sw: "act" } }, [A, B], { 1: "act" }), note: "<b>Learn.</b> The reply teaches the switch that <code>…53:20</code> is on port 3." },
                    { stage: view({ n: { pc: "done" }, l: { "pc-sw": "done" }, pk: { on: "pc-sw", t: "reply", k: "done" } }, [A, B], { 0: "cmp" }), note: "<code>…53:37</code> is known, so the reply is <b>forwarded</b> to port 2 only." },
                    { stage: view({ n: { till: "done", pc: "done" }, l: { "pc-sw": "done", "sw-till": "done" }, pk: { on: "sw-till", f: 0.5, t: "ping", k: "done" } }, [A, B], { 1: "cmp" }), note: "The ping requests now go from port 2 to port 3 only. Ports 1 and 4 hear nothing." },
                    { stage: view({ n: { till: "ghost" }, s: { till: "quiet 300 s" } }, [A, B], { 1: "out" }), note: "Later the till stays silent for <code>300 s</code>. Its entry ages out." },
                    { stage: view({ n: { sw: "act" }, l: { "pc-sw": "act" }, pk: { on: "pc-sw", t: "ping" } }, [A], { 0: "done" }), note: "The laptop, which still remembers the till's MAC, sends to it again." },
                    { stage: view({ n: { sw: "act" }, ...flood }, [A]), note: "<code>…53:20</code> is unknown now, so the frame is <b>flooded</b> as unknown unicast." },
                    { stage: view({ n: { till: "done" }, l: { "sw-till": "done" }, pk: { on: "sw-till", f: 0.5, t: "reply", k: "done" } }, [A, B], { 1: "done" }), note: "<b>Conclusion.</b> The till's reply restores the entry. Flooding lasts only until the switch hears the answer." },
                ];
            },
        };

        VIZ["t05-q-table"] = {
            title: "Five frames through an empty switch",
            legend: [["lg-act", "frame arrives"], ["lg-done", "table is right"], ["lg-out", "wrong entry"]],
            options: [{ value: "right", label: "Learn the source" }, { value: "wrong", label: "Learn the destination" }],
            build(opt = "right") {
                const r = ["…53:01", "1"], n = ["…53:99", "4"];
                const arrive = (from, link, t) => ({ n: { [from]: "act" }, l: { [link]: "act" }, pk: { on: link, f: 0.5, t } });
                if (opt === "wrong") {
                    return [
                        { stage: view({}, []), note: "The table is empty. This method writes down the destination." },
                        { stage: view(arrive("pc", "pc-sw", "#1"), [["ff:ff", "2"]], { 0: "out" }), note: "Frame 1 goes to broadcast, so this writes <code>ff:ff</code> on port 2. A group address is never a sender." },
                        { stage: view(arrive("till", "sw-till", "#2"), [["ff:ff", "2"], ["…53:37", "3"]], { 1: "out" }), note: "Frame 2 puts the laptop on port 3, the till's port. That is false." },
                        { stage: view(arrive("pc", "pc-sw", "#3"), [["ff:ff", "2"], ["…53:37", "3"], ["…53:01", "2"]], { 2: "out" }), note: "Frame 3 puts the router on port 2, the laptop's port. Also false." },
                        { stage: view({ n: { rt: "act" }, l: { "rt-sw": "act" }, pk: { on: "rt-sw", f: 0.5, t: "#4" } }, [["ff:ff", "2"], ["…53:37", "1"], ["…53:01", "2"]], { 1: "out" }), note: "Frame 4 is addressed to the laptop and arrives on port 1, so this moves the laptop to port 1." },
                        { stage: view({ n: { sw: "out", pc: "ghost" }, l: { "rt-sw": "out" }, pk: { on: "rt-sw", f: 0.5, t: "lost", k: "out" } }, [["ff:ff", "2"], ["…53:37", "1"], ["…53:01", "2"]], { 1: "out" }), note: "<b>Conclusion.</b> A frame for the laptop arriving on port 1 would now be filtered. The laptop never gets it." },
                    ];
                }
                return [
                    { stage: view({}, []), note: "The table is empty." },
                    { stage: view(arrive("pc", "pc-sw", "#1"), [A], { 0: "act" }), note: "Frame 1: learn <code>…53:37</code> on port 2." },
                    { stage: view({ n: { sw: "act" }, ...flood }, [A]), note: "It is a broadcast, so <b>3 copies</b> go out." },
                    { stage: view({ n: { pc: "done" }, l: { "sw-till": "act", "pc-sw": "done" }, pk: { on: "pc-sw", f: 0.5, t: "#2", k: "done" } }, [A, B], { 1: "act" }), note: "Frame 2: learn <code>…53:20</code> on port 3, then forward to port 2. <b>1 copy.</b>" },
                    { stage: view({ n: { sw: "act" }, pk: [{ on: "sw-till", f: 0.5, t: "#3" }, { on: "sw-sp", f: 0.5, t: "#3" }, { on: "rt-sw", f: 0.5, t: "#3" }], l: { "sw-till": "act", "sw-sp": "act", "rt-sw": "act" } }, [A, B]), note: "Frame 3: <code>…53:01</code> is not in the table, so flood. <b>3 copies.</b>" },
                    { stage: view({ n: { pc: "done" }, l: { "rt-sw": "act", "pc-sw": "done" }, pk: { on: "pc-sw", f: 0.5, t: "#4", k: "done" } }, [A, B, r], { 2: "act" }), note: "Frame 4: learn <code>…53:01</code> on port 1, then forward to port 2. <b>1 copy.</b>" },
                    { stage: view({ n: { till: "done" }, l: { "sw-sp": "act", "sw-till": "done" }, pk: { on: "sw-till", f: 0.5, t: "#5", k: "done" } }, [A, B, r, n], { 3: "act" }), note: "Frame 5: learn <code>…53:99</code> on port 4, then forward to port 3. <b>1 copy.</b>" },
                    { stage: view({}, [A, B, r, n], { 0: "done", 1: "done", 2: "done", 3: "done" }), note: "<b>Conclusion.</b> Four entries, and 3+1+3+1+1 = <b>9 copies</b>. A hub would send 15." },
                ];
            },
        };

        VIZ["t05-q-duplicate"] = {
            title: "Two devices use the till's MAC address",
            legend: [["lg-act", "sends now"], ["lg-out", "goes astray"], ["lg-done", "correct"]],
            build() {
                const net = { ...NET, nodes: { ...NET.nodes, sp: { ...NET.nodes.sp, t: "New device", s: "port 4" } } };
                const v = (st, port, mark) => sideHTML(topoHTML(net, st), tableHTML("MAC table", COLS, [A, ["…53:20", port]], mark ? { 1: mark } : {}));
                return [
                    { stage: v({}, "3", "done"), note: "Normal state: <code>…53:20</code> is the till, on port 3." },
                    { stage: v({ n: { sp: "act" }, l: { "sw-sp": "act" }, pk: { on: "sw-sp", f: 0.5, t: "…53:20" } }, "3"), note: "The new device on port 4 sends a frame with the <b>till's</b> MAC as source." },
                    { stage: v({ n: { sw: "act" } }, "4", "out"), note: "The switch believes the latest frame and moves the entry to port 4." },
                    { stage: v({ n: { pc: "act" }, l: { "pc-sw": "act" }, pk: { on: "pc-sw", t: "ping" } }, "4", "out"), note: "The laptop pings the till." },
                    { stage: v({ n: { sp: "out", till: "ghost" }, l: { "sw-sp": "out" }, pk: { on: "sw-sp", f: 0.5, t: "ping", k: "out" } }, "4", "out"), note: "The request is forwarded to port 4. That device does not answer: 100% loss." },
                    { stage: v({ n: { till: "act" }, l: { "sw-till": "act" }, pk: { on: "sw-till", f: 0.5, t: "ARP" } }, "3", "act"), note: "The till sends a frame of its own. The entry jumps back to port 3." },
                    { stage: v({ n: { till: "done", pc: "done", sp: "cmp" }, l: { "pc-sw": "done", "sw-till": "done" }, pk: { on: "sw-till", f: 0.5, t: "ping", k: "done" } }, "3", "done"), note: "Pings work again, until port 4 sends once more." },
                    { stage: v({ n: { till: "cmp", sp: "cmp" }, s: { sp: "needs own MAC" } }, "3 or 4", "out"), note: "<b>Conclusion.</b> One address on two ports makes a fault that comes and goes. Give each device its own MAC." },
                ];
            },
        };
        }
    }

    /* ---- 6. Wi-Fi Basics */
    {
        VIZ["t06-taking-turns"] = {
            title: "Two devices take turns through one access point",
            legend: [["lg-act", "this step"], ["lg-out", "lost"], ["lg-done", "confirmed"]],
            build() {
                const actors = ["Laptop", "Access point", "Phone"];
                return lanesFrames(actors, [
                    { state: { Laptop: "has a frame", Phone: "has a frame", "Access point": "channel quiet" }, note: "The laptop and the phone both want to send on the same channel." },
                    { at: "Laptop", t: "random wait: short", k: "cmp", keep: true, note: "Both listen first. The channel is quiet, and each draws a random wait." },
                    { at: "Phone", t: "random wait: longer", k: "cmp", keep: true, note: "The phone drew a longer wait than the laptop." },
                    { from: "Laptop", to: "Access point", t: "frame 1", state: { Laptop: "sending", Phone: "waits: busy", "Access point": "receiving" }, note: "The laptop's wait ends first. The phone hears it and holds back." },
                    { from: "Access point", to: "Laptop", t: "ACK", k: "done", state: { Laptop: "confirmed" }, note: "The access point confirms the frame at once." },
                    { from: "Phone", to: "Access point", t: "frame 2", lost: true, state: { Phone: "sending", "Access point": "noise" }, note: "The phone sends. A microwave oven disturbs the radio and the frame arrives damaged." },
                    { at: "Phone", t: "no ACK", k: "out", keep: true, state: { Phone: "waits longer", "Access point": "channel quiet" }, note: "No ACK comes back, so the phone assumes the frame was lost." },
                    { from: "Phone", to: "Access point", t: "frame 2 again", state: { Phone: "resending" }, note: "After a new random wait it sends the same frame again." },
                    { from: "Access point", to: "Phone", t: "ACK", k: "done", state: { Phone: "confirmed" }, note: "This time it is confirmed. The frame arrived late, not never." },
                    { hl: { Laptop: "done", Phone: "done", "Access point": "done" }, state: { "Access point": "channel quiet" }, note: "<b>Conclusion.</b> One sender at a time, an ACK for each frame, and a resend when the ACK is missing." },
                ]);
            },
        };

        VIZ["t06-q-channels"] = {
            title: "Fitting a third network into 2.4 GHz",
            legend: [["lg-cmp", "neighbour"], ["lg-out", "overlap"], ["lg-done", "clear"]],
            options: [{ value: "three", label: "Channel 3" }, { value: "eleven", label: "Channel 11" }],
            build(opt = "three") {
                const x = (mhz) => 30 + (mhz - 2400) * 8;
                const block = (mhz, y, label, state) => boxHTML(x(mhz - 10), y, 160, 36, label, state);
                const show = (n, mine) => {
                    let b = "";
                    [2402, 2422, 2442, 2462].forEach((f) => (b += capHTML(x(f), 150, f + " MHz", "middle")));
                    if (n > 0) b += block(2412, 20, "ch 1 neighbour", "n-cmp");
                    if (n > 1) b += block(2437, 20, "ch 6 neighbour", "n-cmp");
                    if (mine) b += block(mine[0], 80, mine[1], mine[2]);
                    return svgHTML(660, 160, b);
                };
                if (opt === "three") return [
                    { stage: show(1), note: "Channel 1 covers about <code>2402</code> to <code>2422</code> MHz." },
                    { stage: show(2), note: "Channel 6 covers about <code>2427</code> to <code>2447</code> MHz." },
                    { stage: show(2, [2422, "ch 3 you", "n-act"]), note: "Channel 3 covers about <code>2412</code> to <code>2432</code> MHz." },
                    { stage: show(2, [2422, "overlaps 1 and 6", "n-out"]), note: "It shares <code>10</code> MHz with channel 1 and <code>5</code> MHz with channel 6." },
                    { stage: show(1, [2422, "overlaps 1", "n-out"]), note: "Even if channel 6 went away, channel 1 would still overlap." },
                    { stage: show(2, [2422, "bad choice", "n-out"]), note: "<b>Conclusion.</b> Channel 3 disturbs both neighbours and is disturbed by both." },
                ];
                return [
                    { stage: show(1), note: "Channel 1 covers about <code>2402</code> to <code>2422</code> MHz." },
                    { stage: show(2), note: "Channel 6 covers about <code>2427</code> to <code>2447</code> MHz." },
                    { stage: show(2, [2462, "ch 11 you", "n-act"]), note: "Channel 11 covers about <code>2452</code> to <code>2472</code> MHz." },
                    { stage: show(2, [2462, "5 MHz gap", "n-done"]), note: "Between <code>2447</code> and <code>2452</code> MHz there is a gap." },
                    { stage: show(1, [2462, "clear of 1", "n-done"]), note: "Channel 1 is far away." },
                    { stage: show(2, [2462, "clear", "n-done"]), note: "<b>Conclusion.</b> Channel 11 touches neither neighbour." },
                ];
            },
        };

        VIZ["t06-q-airtime"] = {
            title: "Turns on one channel: laptop and old tablet",
            legend: [["lg-act", "sending now"], ["lg-done", "finished"], ["lg-cmp", "waiting"]],
            build() {
                const at = (s) => s / 4.3;
                const show = (lap, tab, now) => timelineHTML(640, [
                    { label: "Laptop", marks: lap }, { label: "Tablet", marks: tab },
                ], [{ at: 0, label: "0 s" }, { at: at(2.15), label: "2.15 s" }, { at: 1, label: "4.30 s" }], now);
                const t = (a, b, label, state) => ({ at: at(a), width: at(b - a), label, state });
                const turns = (n, last) => {
                    const lap = [], tab = [];
                    for (let i = 0; i < n; i++) {
                        const s = i * 1.075, live = i === n - 1;
                        lap.push(t(s, s + 0.3, "part", live && last === "lap" ? "n-act" : "n-done"));
                        if (!live || last !== "lap") tab.push(t(s + 0.3, s + 1.075, "long turn", live && last === "tab" ? "n-act" : "n-done"));
                    }
                    return [lap, tab];
                };
                const frame = (n, last, note) => {
                    const [lap, tab] = turns(n, last);
                    return { stage: show(lap, tab, at(last === "lap" ? (n - 1) * 1.075 + 0.3 : n * 1.075)), note };
                };
                return [
                    { stage: show([], [], 0), note: "Each device has <code>41.9</code> million bits to send. They take turns, one frame each." },
                    frame(1, "lap", "The laptop takes a short turn."),
                    frame(1, "tab", "The tablet takes a turn. At <code>10</code> Mbps it lasts far longer, and the laptop waits."),
                    frame(2, "lap", "The laptop gets another short turn, only after the long one."),
                    frame(2, "tab", "The tablet holds the air again."),
                    frame(3, "tab", "The pattern repeats. The laptop cannot run ahead."),
                    frame(4, "", "<b>Conclusion.</b> Both finish after about <code>4.3</code> s, and the tablet used nearly all of it. Four turns stand for many, and laptop turns are drawn wider than to scale."),
                ];
            },
        };
    }

    /* ---- 7. IPv4 Addresses and Subnet Masks */
    {
        /* theory: the mask decides local or remote */
        VIZ["t07-local-or-not"] = {
            title: "The laptop applies its mask before it sends",
            legend: [["lg-act", "working now"], ["lg-done", "network part"], ["lg-out", "different"]],
            options: [{ value: "till", label: "To the till" }, { value: "web", label: "To the website" }],
            build(opt = "till") {
                const local = opt === "till";
                const dst = local ? "192.168.10.20" : "203.0.113.10";
                const net = local ? "192.168.10.0" : "203.0.113.0";
                const bin = (ip) => ip.split(".").map((n) => Number(n).toString(2).padStart(8, "0"));
                const me = bin("192.168.10.37"), mask = bin("255.255.255.0"), mine = bin("192.168.10.0"), to = bin(dst), theirs = bin(net);
                const t = (cols, lists, marks, chip, extra) => stackHTML(tableHTML(`Laptop → ${dst}`, ["octet", ...cols], [0, 1, 2, 3].map((i) => [String(i + 1), ...lists.map((l) => l[i])]), marks), rowHTML("Says", [{ t: chip, c: "is-act" }]), ...(extra || []));
                const col = (c, rows, k) => Object.fromEntries(rows.map((r) => [r + "," + c, k]));
                const all = [0, 1, 2, 3];
                const diff = local ? all : [0, 1, 2];
                const cmp = local ? "done" : "out";
                const marked = { ...col(1, diff, cmp), ...col(3, diff, cmp) };
                return [
                    { stage: t(["laptop"], [me], {}, "send to " + dst), note: `The laptop wants to send to <code>${dst}</code>. Is that a neighbour?` },
                    { stage: t(["laptop", "mask /24"], [me, mask], { ...col(2, [0, 1, 2], "done"), ...col(2, [3], "act") }, "24 ones, 8 zeros"), note: "Its mask is <code>/24</code>: ones in the first three octets, zeros in the last." },
                    { stage: t(["laptop", "mask", "my net"], [me, mask, mine], col(3, [0, 1, 2], "done"), "keep 3 octets"), note: "AND keeps the first three octets of its own address." },
                    { stage: t(["laptop", "mask", "my net"], [me, mask, mine], col(3, [3], "act"), "my net 192.168.10.0"), note: "The last octet is cleared. Its network is <code>192.168.10.0</code>." },
                    { stage: t(["target", "mask", "its net"], [to, mask, ["?", "?", "?", "?"]], col(1, all, "act"), "now the target"), note: `Now the laptop takes the target <code>${dst}</code>.` },
                    { stage: t(["target", "mask", "its net"], [to, mask, theirs], col(3, all, "act"), "target net " + net), note: `The same mask is applied to the target. The result is <code>${net}</code>.` },
                    { stage: t(["my net", "mask", "its net"], [mine, mask, theirs], marked, local ? "equal" : "not equal"), note: local ? "The two networks are equal." : "The two networks differ." },
                    { stage: t(["my net", "mask", "its net"], [mine, mask, theirs], marked, local ? "send directly" : "send to 192.168.10.1", [rowHTML("Next step", [{ t: local ? "straight to the till" : "to the router", c: "is-done" }])]), note: local ? "<b>Conclusion.</b> Same network: the laptop sends straight to the till." : "<b>Conclusion.</b> Other network: the laptop hands the packet to its gateway <code>192.168.10.1</code>. The packet still carries the website's address." },
                ];
            },
        };

        /* q1: binary to decimal */
        VIZ["t07-q-convert"] = {
            title: "Add the place values, one octet at a time",
            legend: [["lg-act", "octet being read"], ["lg-done", "converted"]],
            build() {
                const octets = ["11000000", "10101000", "00011110", "01001101"];
                const values = [192, 168, 30, 77];
                const places = [128, 64, 32, 16, 8, 4, 2, 1];
                const show = (i, done, extra) => {
                    const bits = octets[i].split("");
                    const marks = {};
                    bits.forEach((b, j) => { if (b === "1") marks["1," + j] = "is-act"; });
                    places.forEach((p, j) => (marks["0," + j] = "is-head"));
                    const text = values.map((v, j) => (j < done ? String(v) : "?")).join(" . ");
                    return stackHTML(dataGridHTML([places, bits], marks), rowHTML("Octet", [{ t: `${i + 1} of 4`, c: "is-cmp" }]), rowHTML("Address", [{ t: text, c: "is-done" }]), ...(extra || []));
                };
                const sums = ["128 + 64 = 192", "128 + 32 + 8 = 168", "16 + 8 + 4 + 2 = 30", "64 + 8 + 4 + 1 = 77"];
                const frames = [{ stage: show(0, 0), note: "Write the place values above the first octet." }];
                sums.forEach((s, i) => frames.push({ stage: show(i, i + 1, [rowHTML("Sum", [{ t: s, c: "is-act" }])]), note: `Octet ${i + 1}: <code>${s}</code>.` }));
                frames.push({ stage: show(3, 4, [rowHTML("Network", [{ t: "192.168.30.0", c: "is-done" }])]), note: "The mask <code>255.255.255.0</code> clears the last octet. That gives the network address." });
                frames.push({ stage: show(3, 4, [rowHTML("Network", [{ t: "192.168.30.0", c: "is-done" }]), rowHTML("Broadcast", [{ t: "192.168.30.255", c: "is-done" }]), rowHTML("Usable", [{ t: "254 hosts", c: "is-done" }])]), note: "<b>Conclusion.</b> Host bits all ones give the broadcast, and 254 addresses are left for devices." });
                return frames;
            },
        };

        /* q3: the too wide mask */
        VIZ["t07-q-wide-mask"] = {
            title: "Why a /16 mask loses the workshop",
            legend: [["lg-act", "packet"], ["lg-done", "works"], ["lg-out", "fails"]],
            build() {
                const net = {
                    W: 680, H: 230,
                    nodes: {
                        till: { x: 70, y: 80, t: "Till", s: ".10.20 /16", type: "host" },
                        sw: { x: 230, y: 80, t: "Switch", type: "switch" },
                        gw: { x: 390, y: 80, t: "Router", s: "192.168.10.1", type: "router" },
                        bench: { x: 600, y: 45, t: "Bench", s: "192.168.30.10", type: "host" },
                        web: { x: 600, y: 165, t: "Website", s: "203.0.113.10", type: "server" },
                    },
                    links: [["till", "sw"], ["sw", "gw"], ["gw", "bench", "tunnel"], ["gw", "web", "Internet"]],
                };
                const s = { till: ".10.20 /24" };
                return topoFrames(net, [
                    { n: { till: "act" }, pk: { at: "till", t: "to .30.10" }, note: "The till has a <code>/16</code> mask and wants to reach the bench." },
                    { n: { till: "cmp", bench: "cmp" }, caps: [[340, 215, "/16: both start with 192.168, so they look like neighbours"]], note: "The first two octets match, so the till thinks the bench is on its own cable." },
                    { n: { till: "act" }, l: { "till-sw": "act", "sw-gw": "act" }, pk: { on: "till-sw", t: "who has .30.10?" }, note: "It asks the local network who owns <code>192.168.30.10</code>." },
                    { n: { gw: "cmp" }, l: { "till-sw": "cmp", "sw-gw": "cmp" }, pk: { at: "gw", t: "not my address" }, note: "The question stays on the shop LAN. The router does not own that address and does not pass it on." },
                    { n: { till: "out" }, pk: { at: "till", t: "unreachable", k: "out" }, note: "No answer comes. The till reports <code>Destination Host Unreachable</code> from its own address." },
                    { n: { till: "act", web: "done" }, l: { "till-sw": "done", "sw-gw": "done", "gw-web": "done" }, pk: { on: "gw-web", t: "to .113.10", k: "done" }, note: "The website is outside <code>192.168.0.0/16</code>, so it goes to the router and works." },
                    { s, n: { till: "act" }, l: { "till-sw": "act", "sw-gw": "act" }, pk: { on: "sw-gw", t: "to .30.10" }, note: "With <code>/24</code> the bench is remote, so the till sends the packet to the router." },
                    { s, n: { bench: "done", till: "done" }, l: { "till-sw": "done", "sw-gw": "done", "gw-bench": "done" }, pk: { at: "bench", t: "arrived", k: "done" }, note: "<b>Conclusion.</b> The mask decides who is local. With the right mask the router carries the packet to the workshop." },
                ]);
            },
        };
    }

    /* ---- 8. Subnetting with CIDR */
    {
        VIZ["t08-block-method"] = {
            title: "Finding the subnet of 192.168.30.70/26",
            legend: [["lg-act", "this step"], ["lg-done", "answer"], ["lg-idle", "other blocks"]],
            build() {
                const starts = [".0", ".64", ".128", ".192"];
                const show = (facts, marks, cells, tags) => stackHTML(
                    tableHTML("Working", ["Step", "Value"], facts, marks),
                    cells ? '<div style="height:16px"></div>' + rowHTML("Block starts", cellsHTML(starts, cells, tags || {})) : "");
                const f = [["Address", "192.168.30.70/26"]];
                const add = (k, v) => { f.push([k, v]); return f.slice(); };
                const frames = [{ stage: show(f.slice(), { 0: "act" }), note: "The question: which block holds <code>192.168.30.70/26</code>?" }];
                let r = add("Mask", "255.255.255.192");
                frames.push({ stage: show(r, { 1: "act" }), note: "<code>/26</code> is 26 one-bits, written <code>255.255.255.192</code>." });
                r = add("Interesting octet", "4th: 192");
                frames.push({ stage: show(r, { 2: "act" }), note: "Only the fourth octet is neither 255 nor 0." });
                r = add("Block size", "256 − 192 = 64");
                frames.push({ stage: show(r, { 3: "act" }), note: "The block size is <code>64</code>." });
                frames.push({ stage: show(r, {}, { 0: "is-active", 1: "is-active", 2: "is-active", 3: "is-active" }), note: "Count in blocks: 0, 64, 128, 192." });
                frames.push({ stage: show(r, {}, { 0: "is-dim", 1: "is-active", 2: "is-dim", 3: "is-dim" }, { 1: "70" }), note: "<code>70</code> is past 64 and before 128. Round down to 64." });
                const d = { 0: "is-dim", 1: "is-done", 2: "is-dim", 3: "is-dim" };
                r = add("Network", "192.168.30.64");
                frames.push({ stage: show(r, { 4: "done" }, d, { 1: "70" }), note: "The block start is the network address." });
                r = add("Broadcast", "192.168.30.127");
                frames.push({ stage: show(r, { 4: "done", 5: "done" }, { 0: "is-dim", 1: "is-done", 2: "is-cmp", 3: "is-dim" }, { 2: "next" }), note: "The next block starts at 128, so this one ends at <code>127</code>." });
                r = add("Usable hosts", ".65 to .126 (62)");
                frames.push({ stage: show(r, { 6: "done" }, d), note: "<b>Conclusion.</b> Network .64, broadcast .127, and 62 usable addresses between them." });
                return frames;
            },
        };

        VIZ["t08-q-find"] = {
            title: "10.20.37.200/20: two ways to the same block",
            legend: [["lg-act", "this step"], ["lg-done", "answer"]],
            options: [{ value: "block", label: "Block size" }, { value: "bits", label: "Binary" }],
            build(opt = "block") {
                const grow = (list, notes) => list.map((_, i) => ({
                    stage: tableHTML(opt === "block" ? "Block size" : "Third octet in bits", ["Step", "Value"], list.slice(0, i + 1), { [i]: i >= list.length - 2 ? "done" : "act" }),
                    note: notes[i],
                }));
                if (opt === "block") return grow([
                    ["Mask", "255.255.240.0"], ["Block size", "256 − 240 = 16"], ["Block starts", "0, 16, 32, 48"], ["37 rounds down to", "32"], ["Network", "10.20.32.0"], ["Broadcast", "10.20.47.255"],
                ], ["<code>/20</code> ends inside the third octet.", "The block size is <code>16</code>.", "List the starts until you pass 37.", "37 lies between 32 and 48.", "Put 0 in every octet to the right.", "<b>Conclusion.</b> The broadcast is <code>10.20.47.255</code>: one less than the next block, with 255 to the right."]);
                return grow([
                    ["37", "0010 0101"], ["Mask 240", "1111 0000"], ["Keep network bits", "0010 ...."], ["Host bits shown", ".... 0101"], ["All host bits 0", "0010 0000 = 32"], ["All host bits 1", "0010 1111 = 47"],
                ], ["Write the third octet in bits.", "The mask marks the first four bits as network.", "These four bits name the block.", "These four bits belong to the host.", "All zeros gives the network: <code>10.20.32.0</code>.", "<b>Conclusion.</b> All ones gives the broadcast: <code>10.20.47.255</code>."]);
            },
        };

        VIZ["t08-q-mismatch"] = {
            title: "Masks disagree: the request arrives, the reply does not leave",
            legend: [["lg-act", "this step"], ["lg-out", "fails"]],
            build() {
                const actors = [{ id: "a", t: "pc-a", s: ".70/24" }, { id: "b", t: "pc-b", s: ".130/26" }];
                return lanesFrames(actors, [
                    { note: "<code>pc-a</code> pings <code>192.168.30.130</code>." },
                    { at: "a", t: ".130 is in my /24", note: "With <code>/24</code>, the target looks like a neighbour." },
                    { from: "a", to: "b", t: "ARP: who has .130?", note: "So <code>pc-a</code> asks for its MAC address on the cable." },
                    { from: "b", to: "a", t: "ARP reply: me", note: "<code>pc-b</code> answers. The cable works." },
                    { from: "a", to: "b", t: "echo request", note: "The echo request arrives." },
                    { at: "b", t: ".70 not in .128/26", k: "out", note: "<code>pc-b</code> builds a reply, but <code>.70</code> is outside its block." },
                    { at: "b", t: "no route: no reply", k: "out", keep: true, note: "It has no gateway, so the reply is never sent." },
                    { at: "a", t: "100% packet loss", k: "out", keep: true, hl: { a: "out" }, note: "<b>Conclusion.</b> Both sides must agree on the prefix." },
                ]);
            },
        };
    }

    /* ---- 9. ARP and the Default Gateway */
    {
        VIZ["t09-laptop-to-web"] = {
            title: "A ping from the laptop to the website",
            legend: [["lg-act", "working now"], ["lg-done", "delivered"], ["lg-cmp", "hears a broadcast"]],
            build() {
                const net = {
                    W: 680, H: 240,
                    nodes: {
                        pc: { x: 70, y: 70, t: "Laptop", s: ".10.37", type: "host" },
                        sw: { x: 220, y: 70, t: "Switch", type: "switch" },
                        till: { x: 220, y: 180, t: "Till", s: ".10.20", type: "host" },
                        gw: { x: 390, y: 70, t: "Shop", s: ".10.1", type: "router" },
                        web: { x: 610, y: 70, t: "Web server", s: "203.0.113.10", type: "server" },
                    },
                    links: [["pc", "sw"], ["sw", "till"], ["sw", "gw"], ["gw", "web", "ISP routers"]],
                };
                return topoFrames(net, [
                    { n: { pc: "act" }, note: "The laptop wants to ping <code>203.0.113.10</code>. Its cache is empty." },
                    { n: { pc: "act" }, caps: [[150, 24, "203.0.113 is not 192.168.10: use .10.1"]], note: "The mask says <b>remote</b>. The next hop is the gateway <code>192.168.10.1</code>." },
                    { n: { pc: "act" }, l: { "pc-sw": "act" }, pk: { on: "pc-sw", t: "who?", k: "act" }, note: "The laptop broadcasts: who has <code>192.168.10.1</code>?" },
                    { n: { sw: "act", till: "cmp", gw: "cmp" }, l: { "sw-till": "act", "sw-gw": "act" }, pk: [{ on: "sw-till", t: "who?" }, { on: "sw-gw", t: "who?" }], note: "The switch floods it. The till hears it too." },
                    { n: { gw: "act" }, l: { "sw-gw": "act", "pc-sw": "act" }, pk: { on: "sw-gw", t: "..53:01", k: "done" }, note: "Only the router answers: I am at <code>00:00:5e:00:53:01</code>." },
                    { n: { pc: "act" }, s: { pc: ".1 = ..53:01" }, note: "The laptop stores the pair in its neighbour cache." },
                    { n: { pc: "act" }, l: { "pc-sw": "act", "sw-gw": "act" }, s: { pc: ".1 = ..53:01" }, pk: { on: "pc-sw", t: "ping", k: "act" }, caps: [[500, 170, "MAC: ..53:01"], [500, 190, "IP: 203.0.113.10"]], note: "The frame goes to the router's MAC. The IP destination is still the website." },
                    { n: { gw: "act" }, s: { pc: ".1 = ..53:01" }, pk: { at: "gw", t: "new frame" }, caps: [[390, 135, "old frame removed"]], note: "The router removes the frame, lowers the TTL and applies NAT." },
                    { n: { gw: "act" }, l: { "gw-web": "act" }, s: { pc: ".1 = ..53:01" }, pk: { on: "gw-web", f: 0.8, t: "ping" }, note: "The ISP routers each build a new frame for the next link." },
                    { n: { web: "done" }, l: { "gw-web": "done" }, s: { pc: ".1 = ..53:01" }, pk: { at: "web", t: "arrived", k: "done" }, note: "The server receives it with TTL <code>61</code>." },
                    { n: { pc: "done", web: "done" }, l: { "pc-sw": "done", "sw-gw": "done", "gw-web": "done" }, s: { pc: ".1 = ..53:01" }, note: "<b>Conclusion.</b> The reply comes back the same way. Later packets to any remote host reuse the gateway's MAC." },
                ]);
            },
        };

        VIZ["t09-q-whom"] = {
            title: "Four destinations, three ARP requests",
            legend: [["lg-act", "decided now"], ["lg-done", "done"]],
            build() {
                const cols = ["Destination", "Local?", "ARP asks for"];
                const all = [["192.168.10.20", "yes", ".10.20"], ["192.168.10.140", "yes", ".10.140"], ["192.168.20.100", "no", ".10.1"], ["203.0.113.53", "no", "cached .10.1"]];
                const notes = [
                    "The till shares the first 24 bits, so ask for the till.",
                    "The phone is local too, so ask for the phone.",
                    "<code>192.168.20</code> differs from <code>192.168.10</code>: ask for the gateway.",
                    "The name server is remote. The gateway is already known, so no request is sent.",
                ];
                const show = (n, marks) => stackHTML(tableHTML("Laptop 192.168.10.37/24", cols, all.slice(0, n), marks), rowHTML("Requests", [{ t: String(Math.min(n, 3)), c: "is-cmp" }]));
                const frames = [{ stage: show(0, {}), note: "The cache is empty and four packets are waiting to go." }];
                notes.forEach((note, i) => frames.push({ stage: show(i + 1, { [i]: "act" }), note }));
                frames.push({ stage: show(4, { 0: "done", 1: "done", 2: "done", 3: "done" }), note: "<b>Conclusion.</b> Three requests: two for local devices and one for the gateway." });
                return frames;
            },
        };

        VIZ["t09-q-mask"] = {
            title: "A /16 mask turns a remote host into a local one",
            legend: [["lg-act", "working"], ["lg-out", "no answer"], ["lg-done", "fixed"]],
            options: [{ value: "bad", label: "Mask /16" }, { value: "good", label: "Mask /24" }],
            build(opt = "bad") {
                const actors = [{ id: "pc", t: "Laptop", s: ".10.37" }, { id: "gw", t: "Shop router", s: ".10.1" }, { id: "g", t: "Guest", s: ".20.100" }];
                const start = { note: "The laptop wants to reach <code>192.168.20.100</code>." };
                if (opt === "good") {
                    return lanesFrames(actors, [
                        start,
                        { at: "pc", t: "24 bits differ", note: "With <code>/24</code> the destination is remote." },
                        { from: "pc", to: "gw", t: "who has .10.1?", note: "The laptop asks for the gateway." },
                        { from: "gw", to: "pc", t: ".1 is at ..53:01", k: "done", note: "The router answers." },
                        { from: "pc", to: "gw", t: "packet for .20.100", note: "The packet goes to the router's MAC." },
                        { at: "gw", t: "router decides", k: "done", note: "<b>Conclusion.</b> The packet reaches the router, which routes it or blocks it by its rules." },
                    ]);
                }
                return lanesFrames(actors, [
                    start,
                    { at: "pc", t: "16 bits match", k: "out", note: "With <code>/16</code> the destination looks local." },
                    { from: "pc", to: "gw", t: "who has .20.100?", note: "A broadcast goes out. The router hears it, but the address is not on this link." },
                    { from: "pc", to: "gw", t: "who has .20.100?", note: "One second later the laptop asks again." },
                    { from: "pc", to: "gw", t: "who has .20.100?", note: "A third try. The broadcast is never passed to the guest network." },
                    { at: "pc", t: "FAILED", k: "out", note: "<b>Conclusion.</b> No reply, so the laptop reports <code>Destination Host Unreachable</code> itself." },
                ]);
            },
        };

        VIZ["t09-q-badmac"] = {
            title: "A wrong hand-typed entry for the gateway",
            legend: [["lg-act", "working"], ["lg-out", "lost"], ["lg-done", "correct"]],
            build() {
                const cols = ["IP", "MAC", "State"];
                const bad = [["192.168.10.1", "..53:55", "PERMANENT"]];
                const good = [["192.168.10.1", "..53:01", "REACHABLE"]];
                const show = (rows, marks, frame, k) => stackHTML(tableHTML("Laptop neighbour cache", cols, rows, marks), rowHTML("Frame", [{ t: frame, c: k }]));
                return [
                    { stage: show(bad, {}, "none yet", "is-ghost"), note: "The cache holds a hand-typed entry for the gateway." },
                    { stage: show(bad, { "0,1": "act" }, "to ..53:55", "is-act"), note: "The ping is sent to <code>00:00:5e:00:53:55</code>. No ARP request is needed." },
                    { stage: show(bad, { 0: "out" }, "lost: no such MAC", "is-out"), note: "No device has that MAC, so nothing answers." },
                    { stage: show([], {}, "entry deleted", "is-cmp"), note: "<code>ip neigh del 192.168.10.1 dev eth0</code> removes it." },
                    { stage: show([["192.168.10.1", "?", "INCOMPLETE"]], { 0: "act" }, "who has .10.1?", "is-act"), note: "The next ping triggers an ARP request." },
                    { stage: show(good, { 0: "done" }, "to ..53:01", "is-done"), note: "<b>Conclusion.</b> The router answers and the ping succeeds." },
                ];
            },
        };
    }

    /* ---- 10. Routers and Routing Tables */
    {
        const t10net = {
            W: 680, H: 200,
            nodes: {
                laptop: { x: 62, y: 90, t: "Laptop", s: "192.168.10.37", type: "host" },
                shop: { x: 212, y: 90, t: "Shop", s: "192.168.10.1", type: "router" },
                isp: { x: 357, y: 90, t: "ISP", s: "198.51.100.1", type: "router" },
                core: { x: 500, y: 90, t: "Core", s: "192.0.2.2", type: "router" },
                web: { x: 620, y: 90, t: "Web", s: "203.0.113.10", type: "server" },
            },
            links: [["laptop", "shop"], ["shop", "isp"], ["isp", "core"], ["core", "web"]],
        };

        VIZ["t10-hop-by-hop"] = {
            title: "One packet, four lookups",
            legend: [["lg-act", "looking up its table"], ["lg-done", "arrived"]],
            build() {
                const cap = (t) => [[340, 184, t]];
                return topoFrames(t10net, [
                    { n: { laptop: "act" }, pk: { at: "laptop", t: "to .10" }, caps: cap("destination 203.0.113.10"), note: "Asha's laptop wants to send a packet to <code>203.0.113.10</code>." },
                    { n: { laptop: "act" }, l: { "laptop-shop": "act" }, caps: cap("default via 192.168.10.1"), note: "The address is not local. The <code>default</code> route names the next hop, the shop router." },
                    { n: { shop: "act" }, pk: { at: "shop", t: "TTL 64" }, caps: cap("shop router looks up .10"), note: "The packet arrives with TTL <code>64</code>. Only <code>default</code> matches." },
                    { n: { shop: "act" }, l: { "shop-isp": "act" }, pk: { at: "shop", t: "TTL 63" }, caps: cap("default via 198.51.100.1"), note: "The shop router lowers TTL to <code>63</code> and sends it to NorthLine." },
                    { n: { isp: "act" }, pk: { at: "isp", t: "TTL 63" }, caps: cap("203.0.113.0/24 via 192.0.2.2"), note: "NorthLine has a route for <code>203.0.113.0/24</code>." },
                    { n: { isp: "act" }, l: { "isp-core": "act" }, pk: { at: "isp", t: "TTL 62" }, caps: cap("next hop 192.0.2.2"), note: "TTL becomes <code>62</code>. The packet crosses the core link." },
                    { n: { core: "act" }, pk: { at: "core", t: "TTL 62" }, caps: cap("203.0.113.0/24 is connected"), note: "The core router is on the hosting network itself. The route has no next hop." },
                    { n: { core: "act" }, l: { "core-web": "act" }, pk: { at: "core", t: "TTL 61" }, caps: cap("deliver directly"), note: "TTL becomes <code>61</code>, and the packet goes straight to the server." },
                    { n: { web: "done" }, pk: { at: "web", t: "arrived", k: "done" }, caps: cap("destination never changed"), note: "<b>Conclusion.</b> Four lookups moved the packet, each choosing only the next step." },
                ]);
            },
        };

        VIZ["t10-q-longest"] = {
            title: "Longest prefix, address by address",
            legend: [["lg-cmp", "matches"], ["lg-done", "wins"]],
            build() {
                const rows = [["default", "via .10.1"], ["192.168.0.0/16", "blackhole"], ["192.168.10.0/24", "local"], ["192.168.30.0/24", "via .10.1"], ["192.168.30.50/32", "unreachable"]];
                const show = (dest, marks, result) => stackHTML(tableHTML("Routing table", ["Prefix", "Action"], rows, marks), rowHTML("Packet for", [{ t: dest, c: "is-act" }, { t: result, c: "is-done" }]));
                const m = (list, win) => Object.fromEntries(list.map((i) => [i, i === win ? "done" : "cmp"]));
                return [
                    { stage: show("?", {}, "not decided"), note: "Five lines. The order on screen plays no part." },
                    { stage: show("192.168.30.10", m([0, 1, 3], -1), "3 matches"), note: "<code>default</code>, the <code>/16</code> and the <code>/24</code> contain <code>.30.10</code>." },
                    { stage: show("192.168.30.10", m([0, 1, 3], 3), "sent to .10.1"), note: "The <code>/24</code> is the longest of the three." },
                    { stage: show("192.168.30.50", m([0, 1, 3, 4], 4), "unreachable"), note: "One address further in, the <code>/32</code> also matches and wins." },
                    { stage: show("192.168.40.5", m([0, 1], 1), "dropped silently"), note: "No <code>/24</code> covers <code>.40.5</code>, so the <code>/16</code> blackhole wins." },
                    { stage: show("203.0.113.10", m([0], 0), "sent to .10.1"), note: "<b>Conclusion.</b> <code>default</code> is used only when nothing more specific matches." },
                ];
            },
        };

        VIZ["t10-q-loop"] = {
            title: "A packet caught between two routers",
            legend: [["lg-act", "holds the packet"], ["lg-out", "discards it"]],
            build() {
                const cap = (t) => [[340, 184, t]];
                const at = (n, ttl, note, k) => ({ n: { [n]: k || "act" }, l: { "isp-core": "act" }, pk: { at: n, t: `TTL ${ttl}`, k: k || "act" }, caps: cap("packet for 203.0.113.99"), note });
                return topoFrames(t10net, [
                    { n: { laptop: "act" }, pk: { at: "laptop", t: "TTL 64" }, caps: cap("packet for 203.0.113.99"), note: "The laptop sends the packet with TTL <code>64</code>." },
                    { n: { shop: "act" }, l: { "laptop-shop": "act" }, pk: { at: "shop", t: "TTL 63" }, caps: cap("packet for 203.0.113.99"), note: "The shop router sends it on with TTL <code>63</code>." },
                    at("isp", 62, "NorthLine follows its <code>/24</code> route towards the core router."),
                    at("core", 61, "The core router's stray <code>/32</code> sends it back."),
                    at("isp", 60, "NorthLine sends it to the core router again."),
                    at("core", 59, "And back again. Each pass costs 2 from the TTL."),
                    at("isp", 0, "After many passes, the 64th router to handle it is NorthLine. The TTL is used up, so it discards the packet.", "out"),
                    { n: { laptop: "act", isp: "out" }, l: { "laptop-shop": "out", "shop-isp": "out" }, pk: { at: "laptop", t: "exceeded", k: "out" }, caps: cap("From 198.51.100.1: Time to live exceeded"), note: "The laptop receives the report from <code>198.51.100.1</code>." },
                    { n: { core: "done" }, caps: cap("ip route del 203.0.113.99/32"), note: "<b>Conclusion.</b> Remove the stray route on the core router. TTL limits the damage, but only the table fix ends the loop." },
                ]);
            },
        };

        VIZ["t10-q-return"] = {
            title: "The request arrives, the reply does not",
            legend: [["lg-act", "this step"], ["lg-out", "lost"], ["lg-done", "working"]],
            build() {
                const actors = [{ id: "L", t: "Laptop" }, { id: "C", t: "Core router" }, { id: "W", t: "Web server" }];
                return lanesFrames(actors, [
                    { note: "Chen pings the website from the laptop." },
                    { from: "L", to: "C", t: "echo request", note: "The request reaches the core router, through the shop router and NorthLine." },
                    { from: "C", to: "W", t: "echo request", note: "It is delivered to the web server." },
                    { from: "W", to: "C", t: "echo reply", note: "The server answers." },
                    { at: "C", t: "no route to 198.51.100.7", k: "out", keep: true, note: "The core router has no route for the reply." },
                    { from: "C", to: "W", t: "net unreachable", k: "out", note: "It reports this to the sender of the reply, the web server. The laptop only times out." },
                    { at: "C", t: "route added", k: "done", keep: true, note: "Chen adds <code>198.51.100.0/24 via 192.0.2.1</code>." },
                    { from: "W", to: "L", t: "echo reply, ttl=61", k: "done", note: "<b>Conclusion.</b> With routes in both directions, the reply comes home." },
                ]);
            },
        };
    }

    /* ---- 12. NAT and Private Addresses */
    {
        VIZ["t12-outbound"] = {
            title: "One request and its reply pass through NAT",
            legend: [["lg-act", "happens now"], ["lg-done", "delivered"], ["lg-out", "dropped"]],
            build() {
                const net = {
                    W: 680, H: 150,
                    nodes: {
                        pc: { x: 70, y: 60, t: "Laptop", s: "192.168.10.37", type: "host" },
                        r: { x: 340, y: 60, t: "Router", s: "198.51.100.7", type: "router" },
                        web: { x: 610, y: 60, t: "Website", s: "203.0.113.10", type: "server" },
                    },
                    links: [["pc", "r", "inside"], ["r", "web", "outside"]],
                };
                const cols = ["Inside", "Outside", "Server"];
                const row = ["192.168.10.37:50000", "198.51.100.7:50000", "203.0.113.10:80"];
                const step = (st, rows, marks, src, dst, note) => ({
                    stage: stackHTML(topoHTML(net, st), tableHTML("Translation table", cols, rows, marks), rowHTML("Packet", [{ t: "from " + src, c: "is-cmp" }, { t: "to " + dst, c: "is-cmp" }])),
                    note,
                });
                const pub = "198.51.100.7:50000", prv = "192.168.10.37:50000", srv = "203.0.113.10:80";
                return [
                    step({ n: { pc: "act" }, pk: { at: "pc", t: "request" } }, [], {}, prv, srv, "The laptop builds a request from port <code>50000</code>. The table is empty."),
                    step({ l: { "pc-r": "act" }, pk: { on: "pc-r", f: 0.5, t: "request" } }, [], {}, prv, srv, "The request crosses the LAN with its private source address."),
                    step({ n: { r: "act" }, pk: { at: "r", t: "request" } }, [row], { 0: "act" }, prv, srv, "The router writes an entry for this conversation."),
                    step({ n: { r: "act" }, pk: { at: "r", t: "rewritten" } }, [row], { "0,1": "act" }, pub, srv, "It replaces the source with its own public address."),
                    step({ l: { "r-web": "act" }, pk: { on: "r-web", f: 0.5, t: "request" } }, [row], {}, pub, srv, "The request travels on. No private address is in its headers."),
                    step({ n: { web: "act" }, pk: { at: "web", t: "reply" } }, [row], {}, srv, pub, "The website answers the address and port that it saw."),
                    step({ l: { "r-web": "act" }, pk: { on: "r-web", f: 0.5, t: "reply" } }, [row], {}, srv, pub, "The reply comes back to the router."),
                    step({ n: { r: "act" }, pk: { at: "r", t: "reply" } }, [row], { "0,1": "act", "0,2": "act" }, srv, pub, "The router finds the entry that matches both ends."),
                    step({ l: { "pc-r": "act" }, pk: { on: "pc-r", f: 0.5, t: "reply" } }, [row], { "0,0": "act" }, srv, prv, "It rewrites the destination back to the laptop."),
                    step({ n: { pc: "done" }, pk: { at: "pc", t: "reply", k: "done" } }, [row], { 0: "done" }, srv, prv, "The laptop receives the reply."),
                    step({ n: { web: "act", r: "out" }, l: { "r-web": "out" }, pk: { on: "r-web", f: 0.5, t: "new call", k: "out" } }, [row], {}, "203.0.113.10:4444", "198.51.100.7:8000", "A new call from outside to port <code>8000</code> matches no entry. It is dropped."),
                    step({ n: { pc: "done", r: "done", web: "done" } }, [row], { 0: "done" }, srv, prv, "<b>Conclusion.</b> Sending from inside writes the entry. Only traffic that matches it gets back in."),
                ];
            },
        };

        VIZ["t12-q-same-port"] = {
            title: "Two devices, one source port",
            legend: [["lg-act", "changed now"], ["lg-done", "delivered"], ["lg-out", "clash"]],
            options: [{ value: "good", label: "Router changes one port" }, { value: "bad", label: "If both ports were kept" }],
            build(opt = "good") {
                const bad = opt === "bad";
                const cols = ["Device", "Inside port", "Outside port"];
                const a = ["laptop .37", "50000", "50000"], b = ["till .20", "50000", bad ? "50000" : "15799"];
                const show = (rows, marks, chips) => stackHTML(tableHTML("Router table (server is 203.0.113.10:80)", cols, rows, marks), rowHTML("Now", chips));
                const out = [
                    { stage: show([], {}, ["both devices want port 50000"]), note: "Two devices are about to use the same source port towards the same server." },
                    { stage: show([a], { 0: "act" }, [{ t: "laptop sends", c: "is-act" }]), note: "The laptop is first and keeps <code>50000</code>." },
                    { stage: show([a], {}, [{ t: "till sends from 50000", c: "is-act" }]), note: "The till now sends from <code>50000</code> too." },
                ];
                if (bad) return out.concat([
                    { stage: show([a, b], { "0,2": "out", "1,2": "out" }, [{ t: "two equal lines", c: "is-out" }]), note: "If the router kept both, the two lines would look the same from outside." },
                    { stage: show([a, b], { 0: "out", 1: "out" }, [{ t: "reply to 50000: whose?", c: "is-out" }]), note: "A reply to <code>198.51.100.7:50000</code> would match both." },
                    { stage: show([a, b], { 0: "out", 1: "out" }, [{ t: "delivery impossible", c: "is-out" }]), note: "<b>Conclusion.</b> Kept ports would make the replies impossible to sort, so a router never does this." },
                ]);
                return out.concat([
                    { stage: show([a, b], { "1,2": "act" }, [{ t: "till gets 15799", c: "is-act" }]), note: "The port is taken, so the router picks <code>15799</code> for the till." },
                    { stage: show([a, b], { 1: "cmp" }, [{ t: "reply to 15799", c: "is-cmp" }]), note: "A reply arrives for <code>198.51.100.7:15799</code>. One line matches." },
                    { stage: show([a, b], { 1: "done" }, [{ t: "to 192.168.10.20:50000", c: "is-done" }]), note: "<b>Conclusion.</b> The till gets it on its own port <code>50000</code>. It never sees <code>15799</code>." },
                ]);
            },
        };

        VIZ["t12-q-timeout"] = {
            title: "A late reply meets an expired entry",
            legend: [["lg-act", "now"], ["lg-out", "lost"], ["lg-done", "delivered"]],
            options: [{ value: "quiet", label: "No keepalive" }, { value: "keep", label: "Keepalive every 25 s" }],
            build(opt = "quiet") {
                const actors = ["Laptop", "Router", "Server"];
                const start = [
                    { state: { Router: "no entry" }, note: "The router knows nothing about this conversation yet." },
                    { from: "Laptop", to: "Router", t: "hello", time: "0 s", note: "The laptop sends one message." },
                    { from: "Router", to: "Server", t: "hello", state: { Router: "entry, 30 s" }, note: "The router writes an entry with a <code>30</code> second timer." },
                    { from: "Server", to: "Router", t: "reply 1", time: "1.5 s", note: "The first answer arrives in time." },
                    { from: "Router", to: "Laptop", t: "reply 1", k: "done", note: "It is passed to the laptop." },
                ];
                if (opt === "keep") return lanesFrames(actors, start.concat([
                    { from: "Laptop", to: "Server", t: "keepalive", time: "25 s", state: { Router: "timer restarted" }, note: "A small message goes out before the timer ends. The entry is refreshed." },
                    { from: "Server", to: "Router", t: "reply 2", time: "41.5 s", note: "The second answer arrives <code>40</code> seconds after the first." },
                    { from: "Router", to: "Laptop", t: "reply 2", k: "done", note: "The entry is still there, so it is delivered." },
                    { hl: { Laptop: "done" }, note: "<b>Conclusion.</b> Keepalives shorter than the timer hold the entry open." },
                ]));
                return lanesFrames(actors, start.concat([
                    { at: "Router", t: "timer ends", k: "cmp", keep: true, time: "~30 s", state: { Router: "entry deleted" }, note: "Nothing passes for longer than <code>30</code> seconds. The entry is deleted." },
                    { from: "Server", to: "Router", t: "reply 2", lost: true, time: "41.5 s", note: "The second answer matches no entry. The router drops it." },
                    { hl: { Router: "out" }, note: "<b>Conclusion.</b> The server sent it, the router received it, and the laptop never saw it." },
                ]));
            },
        };

        VIZ["t12-q-forward"] = {
            title: "The first matching rule wins",
            legend: [["lg-act", "rule being tried"], ["lg-out", "dropped"], ["lg-done", "accepted"]],
            options: [{ value: "add", label: "Added at the end" }, { value: "insert", label: "Inserted at the top" }],
            build(opt = "add") {
                const top = 'wan0, was dnat: accept';
                const base = ["established: accept", "invalid: drop", "lan0 to wan0: accept", "guest0 to wan0: accept", "from wan0: drop"];
                const lines = opt === "add" ? base.concat([top]) : [top].concat(base);
                const show = (marks, chip, pkt = "from wan0 to 192.168.10.37:8000") => stackHTML(rowHTML("Packet", [{ t: pkt, c: "is-cmp" }]), codeHTML(lines, marks), rowHTML("Verdict", [chip]));
                const frames = [{ stage: show({}, "none yet"), note: "The packet has been translated and now walks down the forward chain." }];
                if (opt === "insert") {
                    const other = "from wan0, not translated";
                    frames.push({ stage: show({ 0: "is-act" }, { t: "testing rule 1", c: "is-act" }), note: "The accept rule is first. DNAT changed this packet, so it matches." });
                    frames.push({ stage: show({ 0: "is-cmp" }, { t: "accepted", c: "is-done" }), note: "Accept is final. No later rule is read, and the laptop gets the packet." });
                    frames.push({ stage: show({}, "none yet", other), note: "Now a different new packet from outside, with no translation rule for it." });
                    frames.push({ stage: show({ 0: "is-act" }, { t: "no match on rule 1", c: "is-act" }, other), note: "It was not translated, so rule 1 does not apply." });
                    frames.push({ stage: show({ 5: "is-out" }, { t: "dropped", c: "is-out" }, other), note: "Rules 2 to 5 do not match either. The last rule drops it." });
                    frames.push({ stage: show({ 0: "is-cmp", 5: "is-out" }, { t: "only forwarded ports get in", c: "is-done" }, other), note: "<b>Conclusion.</b> The accept rule sits above the drop and lets in only translated packets." });
                    return frames;
                }
                const why = ["It is a new connection, not an established one.", "It is not invalid.", "It did not come from <code>lan0</code>.", "It did not come from <code>guest0</code>."];
                why.forEach((note, i) => frames.push({ stage: show({ [i]: "is-act" }, { t: "testing rule " + (i + 1), c: "is-act" }), note }));
                frames.push({ stage: show({ 4: "is-out" }, { t: "dropped", c: "is-out" }), note: "It came from <code>wan0</code>, so this rule drops it. The counter goes up." });
                frames.push({ stage: show({ 4: "is-out" }, { t: "rule 6 never reached", c: "is-out" }), note: "<b>Conclusion.</b> The accept rule is below the drop, so it can never act." });
                return frames;
            },
        };
    }

    /* ---- 13. IPv6 Basics */
    {
        VIZ["t13-slaac"] = {
            title: "SLAAC: the laptop builds its own address",
            legend: [["lg-act", "this step"], ["lg-done", "ready"], ["lg-cmp", "being checked"]],
            build() {
                const actors = [{ id: "L", t: "Laptop", s: "no address" }, { id: "O", t: "Other hosts" }, { id: "R", t: "Router", s: "fe80::…:5301" }];
                return lanesFrames(actors, [
                    { note: "Asha's laptop brings up <code>eth0</code>. Its MAC is <code>00:00:5e:00:53:37</code>." },
                    { at: "L", t: "makes fe80::…:5337", state: { L: "tentative" }, hl: { L: "cmp" }, note: "It builds the link-local address <code>fe80::200:5eff:fe00:5337</code>. It may not use it yet." },
                    { from: "L", to: "O", t: "is fe80::…:5337 taken?", note: "Duplicate address detection: the laptop asks the link whether someone has this address." },
                    { at: "L", t: "no answer: keep it", state: { L: "has link-local" }, note: "Nobody answers within the wait (1 s by default), so the address is the laptop's." },
                    { from: "L", to: "R", t: "Router Solicitation", note: "The laptop sends a solicitation to <code>ff02::2</code>, the all-routers group." },
                    { from: "R", to: "L", t: "RA: 2001:db8:a::/64, flag A", note: "The router advertises the prefix, a router lifetime of <code>1800</code> s and a DNS server." },
                    { at: "L", t: "prefix + interface ID", state: { L: "tentative global" }, hl: { L: "cmp" }, note: "Result: <code>2001:db8:a:0:200:5eff:fe00:5337</code>." },
                    { from: "L", to: "O", t: "is 2001:db8:a:…:5337 taken?", note: "The new address is checked in the same way." },
                    { at: "L", t: "default via router", state: { L: "has global" }, note: "No answer. The default router is the RA's sender, <code>fe80::200:5eff:fe00:5301</code>." },
                    { hl: { L: "done", R: "done" }, note: "<b>Conclusion.</b> The router gave only the prefix. The laptop made the rest and kept two addresses." },
                ]);
            },
        };

        VIZ["t13-q-shorten"] = {
            title: "Shortening an address, rule by rule",
            legend: [["lg-act", "changing now"], ["lg-done", "result"]],
            options: [{ value: "a", label: "Address A" }, { value: "b", label: "Address B" }],
            build(opt = "a") {
                const d = opt === "a" ? {
                    full: ["2001", "0db8", "000a", "0000", "0000", "0000", "0000", "0001"],
                    cut: ["2001", "db8", "a", "0", "0", "0", "0", "1"],
                    run: [3, 4, 5, 6], out: ["2001", "db8", "a", "::", "1"], at: 3, text: "2001:db8:a::1",
                } : {
                    full: ["2001", "0db8", "00a0", "0000", "0001", "0000", "0000", "0000"],
                    cut: ["2001", "db8", "a0", "0", "1", "0", "0", "0"],
                    run: [5, 6, 7], out: ["2001", "db8", "a0", "0", "1", "::"], at: 5, text: "2001:db8:a0:0:1::",
                };
                const show = (label, list, marks) => rowHTML(label, chipsHTML(list, marks));
                const all = (ids, s) => Object.fromEntries(ids.map((i) => [i, s]));
                const full = show("Full", d.full, {});
                const changed = d.full.map((g, i) => (g === d.cut[i] ? -1 : i)).filter((i) => i >= 0);
                const cut = show("No leading 0", d.cut, {});
                return [
                    { stage: full, note: "Eight groups of four hex digits: 128 bits." },
                    { stage: show("Full", d.full, all(changed, "is-act")), note: "Find the groups that start with zeros." },
                    { stage: stackHTML(full, show("No leading 0", d.cut, all(changed, "is-act"))), note: opt === "a" ? "Leading zeros go. <code>000a</code> becomes <code>a</code>." : "Leading zeros go. <code>00a0</code> becomes <code>a0</code>: the last zero stays." },
                    { stage: stackHTML(full, show("No leading 0", d.cut, all(d.run, "is-cmp"))), note: opt === "a" ? "The longest run of zero groups has <code>4</code> groups." : "There are two runs: <code>1</code> group and <code>3</code> groups. Take the longer one." },
                    { stage: stackHTML(full, cut, show("Short", d.out, { [d.at]: "is-act" })), note: "That run becomes <code>::</code>." },
                    { stage: stackHTML(full, cut, show("Short", d.out, all(d.out.map((x, i) => i), "is-done"))), note: `<b>Conclusion.</b> The standard short form is <code>${d.text}</code>.` },
                ];
            },
        };

        VIZ["t13-q-fe80"] = {
            title: "Only a link-local address",
            legend: [["lg-act", "checking"], ["lg-done", "works"], ["lg-out", "missing"]],
            build() {
                const net = {
                    W: 680, H: 170,
                    nodes: {
                        pc: { x: 90, y: 70, t: "Laptop", s: "fe80 only", type: "host" },
                        r: { x: 330, y: 70, t: "Router", type: "router" },
                        web: { x: 580, y: 70, t: "Web server", s: "has AAAA", type: "server" },
                    },
                    links: [["pc", "r"], ["r", "web"]],
                };
                return topoFrames(net, [
                    { n: { pc: "act" }, note: "The laptop lists one <code>inet6</code> address, with <code>scope link</code>." },
                    { n: { pc: "act" }, l: { "pc-r": "act" }, pk: { on: "pc-r", f: 0.5, t: "to fe80 router" }, note: "First test: ping the router's link-local address with <code>%eth0</code>. Suppose it answers." },
                    { n: { pc: "done", r: "done" }, l: { "pc-r": "done" }, note: "The local link carries IPv6. The fault is above it." },
                    { n: { pc: "out" }, l: { "r-web": "out" }, pk: { at: "pc", t: "no global source", k: "out" }, note: "The laptop has no global address, so it cannot talk IPv6 beyond this link." },
                    { n: { r: "act" }, l: { "pc-r": "act" }, pk: { on: "pc-r", f: 0.5, t: "RA missing?" }, s: { r: "check RAs" }, note: "Ask why no prefix arrived: router not advertising, or laptop not accepting." },
                    { n: { r: "done", pc: "done" }, l: { "pc-r": "done", "r-web": "done" }, s: { pc: "global + fe80", r: "sends RA" }, note: "<b>Conclusion.</b> After a good RA the laptop has a global address and a default route." },
                ]);
            },
        };
    }

    /* ---- 14. ICMP, Ping and Traceroute */
    {
        VIZ["t14-traceroute"] = {
            title: "Traceroute: raise the TTL one step at a time",
            legend: [["lg-act", "probe travels"], ["lg-out", "TTL reached 0"], ["lg-done", "hop known"]],
            build() {
                const net = {
                    W: 680, H: 180,
                    nodes: {
                        pc: { x: 50, y: 76, w: 88, t: "Laptop", s: ".10.37", type: "host" },
                        gw: { x: 196, y: 76, t: "Shop", s: "192.168.10.1", type: "router" },
                        isp: { x: 344, y: 76, t: "ISP", s: "198.51.100.1", type: "router" },
                        core: { x: 492, y: 76, t: "Core", s: "192.0.2.2", type: "router" },
                        web: { x: 632, y: 76, w: 88, t: "Web", s: "203.0.113.10", type: "server" },
                    },
                    links: [["pc", "gw"], ["gw", "isp"], ["isp", "core"], ["core", "web"]],
                };
                const cap = (t) => [[340, 160, t]];
                return topoFrames(net, [
                    { n: { pc: "act" }, caps: cap("hop list: empty"), note: "The laptop wants the list of routers on the way to <code>203.0.113.10</code>." },
                    { n: { pc: "act" }, l: { "pc-gw": "act" }, pk: { on: "pc-gw", t: "TTL 1", k: "act" }, caps: cap("hop list: empty"), note: "The first probe leaves with <b>TTL 1</b>." },
                    { n: { gw: "out" }, l: { "pc-gw": "out" }, pk: { at: "gw", t: "TTL 0", k: "out" }, caps: cap("1: 192.168.10.1"), note: "The shop router lowers the TTL to 0, drops the probe and returns Time Exceeded. That is hop 1." },
                    { n: { gw: "done" }, l: { "gw-isp": "act" }, pk: { on: "gw-isp", t: "TTL 1", k: "act" }, caps: cap("1: 192.168.10.1"), note: "A probe with <b>TTL 2</b> passes the shop router, which leaves it with TTL 1." },
                    { n: { gw: "done", isp: "out" }, pk: { at: "isp", t: "TTL 0", k: "out" }, caps: cap("1: 192.168.10.1   2: 198.51.100.1"), note: "NorthLine's router takes the last step and complains. Hop 2 is known." },
                    { n: { gw: "done", isp: "done" }, l: { "isp-core": "act" }, pk: { on: "isp-core", t: "TTL 1", k: "act" }, caps: cap("1: 192.168.10.1   2: 198.51.100.1"), note: "A probe with <b>TTL 3</b> gets past two routers." },
                    { n: { gw: "done", isp: "done", core: "out" }, pk: { at: "core", t: "TTL 0", k: "out" }, caps: cap("2: 198.51.100.1   3: 192.0.2.2"), note: "The core router complains. Its answer took about <code>23 ms</code>, so the long link is just before it." },
                    { n: { gw: "done", isp: "done", core: "done" }, l: { "core-web": "act" }, pk: { on: "core-web", t: "TTL 1", k: "act" }, caps: cap("3 routers known"), note: "A probe with <b>TTL 4</b> passes all three routers." },
                    { n: { gw: "done", isp: "done", core: "done", web: "act" }, pk: { at: "web", t: "port 33437?", k: "act" }, caps: cap("3 routers known"), note: "The web server is the destination. Nothing listens on UDP port <code>33437</code>." },
                    { n: { gw: "done", isp: "done", core: "done", web: "done" }, l: { "core-web": "done" }, pk: { at: "web", t: "unreachable", k: "done" }, caps: cap("4: 203.0.113.10"), note: "It answers Port Unreachable instead of Time Exceeded, so traceroute stops." },
                    { n: { pc: "done", gw: "done", isp: "done", core: "done", web: "done" }, l: { "pc-gw": "done", "gw-isp": "done", "isp-core": "done", "core-web": "done" }, caps: cap("4 hops: 3 routers and the server"), note: "<b>Conclusion.</b> Every note's source address is one line of the trace." },
                ]);
            },
        };

        VIZ["t14-q-who"] = {
            title: "Who noticed the failure?",
            legend: [["lg-act", "this step"], ["lg-out", "lost or error"], ["lg-cmp", "waiting"]],
            options: [{ value: "lan", label: "Printer on the LAN" }, { value: "far", label: "Unused hosting address" }, { value: "quiet", label: "Silent drop" }],
            build(opt = "lan") {
                if (opt === "lan") return lanesFrames(["Laptop", "Shop LAN"], [
                    { note: "The laptop wants to ping <code>192.168.10.50</code>, an address on its own LAN." },
                    { from: "Laptop", to: "Shop LAN", t: "ARP: who has .50?", note: "It must first learn the printer's MAC address." },
                    { at: "Laptop", t: "no answer", k: "cmp", note: "Nothing replies, so no echo request can be sent." },
                    { from: "Laptop", to: "Shop LAN", t: "ARP again", lost: true, note: "It asks again and still hears nothing." },
                    { at: "Laptop", t: "Host Unreachable", k: "out", note: "The laptop writes the error itself: <code>From 192.168.10.37</code>." },
                    { hl: { Laptop: "out" }, note: "<b>Conclusion.</b> Your own address as the sender means the fault is on your LAN." },
                ]);
                if (opt === "far") return lanesFrames(["Laptop", "Core router", "Hosting LAN"], [
                    { note: "The laptop pings <code>203.0.113.99</code>." },
                    { from: "Laptop", to: "Core router", t: "echo request", note: "The request passes the shop router and NorthLine and reaches the core router." },
                    { from: "Core router", to: "Hosting LAN", t: "ARP: who has .99?", note: "The last router asks on the hosting LAN." },
                    { at: "Core router", t: "no answer", k: "cmp", note: "No host owns that address." },
                    { from: "Core router", to: "Laptop", t: "Host Unreachable", k: "out", note: "The core router reports it: <code>From 192.0.2.2</code>." },
                    { hl: { "Core router": "out" }, note: "<b>Conclusion.</b> A router as the sender means your packet got as far as that router." },
                ]);
                return lanesFrames(["Web", "Shop router"], [
                    { note: "The web server pings the shop's public address <code>198.51.100.7</code>." },
                    { from: "Web", to: "Shop router", t: "echo request 1", note: "The request arrives at the shop router." },
                    { at: "Shop router", t: "firewall drops it", k: "out", note: "The rule drops new traffic from outside and sends nothing back." },
                    { from: "Web", to: "Shop router", t: "echo request 2", lost: true, note: "The next request meets the same end." },
                    { at: "Web", t: "no reply, no error", k: "cmp", note: "The web server can only count the silence." },
                    { hl: { Web: "cmp" }, note: "<b>Conclusion.</b> Silence does not say whether the host is down or filtering." },
                ]);
            },
        };

        VIZ["t14-q-stars"] = {
            title: "Reading stars hop by hop",
            legend: [["lg-act", "read now"], ["lg-done", "answered"], ["lg-out", "no answer"]],
            options: [{ value: "a", label: "Trace A" }, { value: "b", label: "Trace B" }],
            build(opt = "a") {
                const cols = ["Hop", "Answer"];
                const show = (rows, marks) => tableHTML("Trace " + opt.toUpperCase(), cols, rows, marks);
                const one = ["1", "192.168.10.1"], three = ["3", "192.0.2.2"];
                if (opt === "a") {
                    const two = ["2", "* * *"], four = ["4", "203.0.113.10"];
                    return [
                        { stage: show([], {}), note: "Read the trace from the top, one hop at a time." },
                        { stage: show([one], { 0: "done" }), note: "Hop 1 answers." },
                        { stage: show([one, two], { 0: "done", 1: "act" }), note: "Hop 2 is silent. Do not decide yet." },
                        { stage: show([one, two, three], { 0: "done", 1: "out", 2: "act" }), note: "Hop 3 answers, so its probes passed through hop 2." },
                        { stage: show([one, two, three, four], { 0: "done", 1: "out", 2: "done", 3: "done" }), note: "The destination answers too." },
                        { stage: stackHTML(show([one, two, three, four], { 0: "done", 1: "done", 2: "done", 3: "done" }), rowHTML("Verdict", [{ t: "path works", c: "is-done" }])), note: "<b>Conclusion.</b> A silent middle hop that forwards is not a fault." },
                    ];
                }
                const two = ["2", "198.51.100.1"];
                const base = [one, two, three];
                const done = { 0: "done", 1: "done", 2: "done" };
                return [
                    { stage: show([], {}), note: "The default UDP trace is read from the top." },
                    { stage: show(base, done), note: "Three routers answer the UDP probes." },
                    { stage: show([...base, ["4", "*"]], { ...done, 3: "act" }), note: "Hop 4 gives no answer." },
                    { stage: show([...base, ["4", "*"], ["5", "*"]], { ...done, 3: "out", 4: "out" }), note: "Nothing later answers either." },
                    { stage: show([...base, ["4", "203.0.113.10"]], { ...done, 3: "act" }), note: "With <code>-I</code> (ICMP probes) hop 4 answers." },
                    { stage: stackHTML(show([...base, ["4", "203.0.113.10"]], { ...done, 3: "done" }), rowHTML("Verdict", [{ t: "UDP filtered", c: "is-out" }])), note: "<b>Conclusion.</b> The server is reachable. The UDP probes were filtered." },
                ];
            },
        };

        VIZ["t14-q-loop"] = {
            title: "Two routers pass the packet back and forth",
            legend: [["lg-act", "has the packet"], ["lg-out", "TTL 0"]],
            build() {
                const net = {
                    W: 680, H: 170,
                    nodes: {
                        pc: { x: 70, y: 76, t: "Laptop", s: "TTL 64 sent", type: "host" },
                        gw: { x: 240, y: 76, t: "Shop", s: "192.168.10.1", type: "router" },
                        isp: { x: 420, y: 76, t: "ISP", s: "198.51.100.1", type: "router" },
                        core: { x: 600, y: 76, t: "Core", s: "192.0.2.2", type: "router" },
                    },
                    links: [["pc", "gw"], ["gw", "isp"], ["isp", "core"]],
                };
                const cap = (t) => [[340, 152, t]];
                const at = (node, ttl, visit, note) => ({ n: { [node]: "act" }, pk: { at: node, t: "TTL " + ttl, k: "act" }, caps: cap("router visit " + visit), note });
                return topoFrames(net, [
                    { n: { pc: "act" }, pk: { at: "pc", t: "TTL 64", k: "act" }, caps: cap("router visit 0"), note: "The ping to <code>203.0.113.99</code> starts with TTL 64." },
                    at("gw", 63, 1, "Visit 1: the shop router lowers the TTL to 63."),
                    at("isp", 62, 2, "Visit 2: NorthLine sends it towards hosting."),
                    at("core", 61, 3, "Visit 3: the wrong route sends it straight back."),
                    at("isp", 60, 4, "Visit 4: NorthLine sends it to the core router again."),
                    at("core", 59, 5, "Visit 5: and back again. The pattern repeats."),
                    at("core", 1, 63, "Much later, on visit 63, the core router sends it on with TTL 1."),
                    { n: { isp: "out" }, l: { "isp-core": "out" }, pk: { at: "isp", t: "TTL 0", k: "out" }, caps: cap("router visit 64"), note: "Visit 64: NorthLine reaches 0 and drops it." },
                    { n: { pc: "act", isp: "out" }, l: { "pc-gw": "act", "gw-isp": "act" }, pk: { at: "pc", t: "exceeded", k: "out" }, caps: cap("From 198.51.100.1"), note: "<b>Conclusion.</b> The note comes from <code>198.51.100.1</code>, and the cure is the route, not a larger TTL." },
                ]);
            },
        };
    }

    /* ---- 15. Ports and Sockets */
    {
        /* the server matches each arriving segment against its socket list */
        VIZ["t15-demux"] = {
            title: "The web server matches each arriving segment to a socket",
            legend: [["lg-act", "matched now"], ["lg-done", "new socket"], ["lg-out", "no match"]],
            build() {
                const cols = ["State", "Local", "Peer"];
                const L80 = ["LISTEN", ":80", "any"], L443 = ["LISTEN", ":443", "any"];
                const a = ["ESTAB", ":80", "198.51.100.7:40998"], b = ["ESTAB", ":80", "198.51.100.7:41004"],
                    t = ["ESTAB", ":80", "198.51.100.7:48860"], s = ["ESTAB", ":443", "198.51.100.7:48722"];
                const show = (rows, marks, pkt, note) => ({
                    stage: stackHTML(
                        packetHTML(pkt ? [["from", pkt[0], pkt[2]], ["to", pkt[1], pkt[2]], ["kind", pkt[3], pkt[2]]] : [["from", "nothing yet"], ["to", "-"], ["kind", "-"]], { title: "arriving segment" }),
                        tableHTML("Sockets on 203.0.113.10", cols, rows, marks)),
                    note,
                });
                const base = [L80, L443];
                return [
                    show(base, {}, null, "Two sockets are listening, on ports <code>80</code> and <code>443</code>. No client is connected."),
                    show(base, { 0: "act" }, ["…7:40998", ":80", "act", "SYN"], "A SYN (request to connect) arrives. No connected socket fits, so the listener on port <code>80</code> takes it."),
                    show([...base, a], { 2: "done" }, ["…7:40998", ":80", "act", "handshake ends"], "The handshake completes. A connected socket appears, and the listener stays."),
                    show([...base, a], { 0: "act" }, ["…7:41004", ":80", "act", "SYN"], "A second SYN to port <code>80</code>. The peer port is new, so again the listener takes it."),
                    show([...base, a, b], { 3: "done" }, ["…7:41004", ":80", "act", "handshake ends"], "Now two connected sockets share local port <code>80</code>."),
                    show([...base, a, b], { 2: "act" }, ["…7:40998", ":80", "act", "data"], "Data from peer port <code>40998</code> matches one connected socket exactly."),
                    show([...base, a, b, t], { 4: "done" }, ["…7:48860", ":80", "act", "handshake"], "The till connects with port <code>48860</code> and gets its own socket."),
                    show([...base, a, b, t, s], { 1: "act", 5: "done" }, ["…7:48722", ":443", "act", "handshake"], "A client for port <code>443</code> goes to the other listener."),
                    show([...base, a, b, t, s], { 3: "act" }, ["…7:41004", ":80", "act", "data"], "Data from <code>41004</code> reaches its own socket. The others see nothing."),
                    show([...base, a, b, t, s], {}, ["…7:55000", ":8080", "out", "SYN"], "A SYN to port <code>8080</code> fits no socket. The server answers with a reset: refused."),
                    show([...base, a, b, t, s], { 2: "done", 3: "done", 4: "done", 5: "done" }, null, "<b>Conclusion.</b> An exact match goes to its connected socket, a new SYN goes to a listener, anything else is refused."),
                ];
            },
        };

        VIZ["t15-q-localhost"] = {
            title: "Why the laptop is refused",
            legend: [["lg-act", "request"], ["lg-out", "refused"], ["lg-done", "accepted"]],
            options: [{ value: "lo", label: "Listening on 127.0.0.1" }, { value: "all", label: "Listening on 0.0.0.0" }],
            build(opt = "lo") {
                const all = opt === "all";
                const where = all ? "0.0.0.0:8081" : "127.0.0.1:8081";
                const net = { W: 680, H: 190, nodes: { pc: { x: 100, y: 80, t: "Laptop", s: "192.168.10.37", type: "host" }, web: { x: 540, y: 80, w: 190, t: "Web server", s: "listens " + where, type: "server" } }, links: [["pc", "web", ""]] };
                const s = { web: "listens " + where };
                return topoFrames(net, [
                    { s, note: `The service listens on <code>${where}</code>.` },
                    { s, n: { web: "act" }, pk: { at: "web", t: "to 127.0.0.1:8081" }, note: "A test on the server itself uses <code>127.0.0.1</code>." },
                    { s, n: { web: "done" }, pk: { at: "web", t: "accepted", k: "done" }, note: "The address matches, so the local test succeeds." },
                    { s, n: { pc: "act" }, l: { "pc-web": "act" }, pk: { on: "pc-web", f: 0.45, t: "to 203.0.113.10:8081" }, note: "Now the laptop tries <code>203.0.113.10:8081</code>." },
                    all ? { s, n: { web: "done" }, l: { "pc-web": "done" }, pk: { at: "web", t: "accepted", k: "done" }, note: "<code>0.0.0.0</code> includes <code>203.0.113.10</code>, so the socket matches." }
                        : { s, n: { web: "out" }, pk: { at: "web", t: "no socket matches", k: "out" }, note: "The listener is only for <code>127.0.0.1</code>. Nothing matches this address and port." },
                    all ? { s, n: { pc: "done", web: "done" }, l: { "pc-web": "done" }, pk: { on: "pc-web", f: 0.5, t: "connected", k: "done" }, note: "<b>Conclusion.</b> On every address, the outside client gets in." }
                        : { s, n: { pc: "out" }, l: { "pc-web": "out" }, pk: { on: "pc-web", f: 0.5, t: "reset: refused", k: "out" }, note: "<b>Conclusion.</b> A reset comes back. The fix is the listening address." },
                ]);
            },
        };

        VIZ["t15-q-in-use"] = {
            title: "Who holds port 80?",
            legend: [["lg-act", "asks now"], ["lg-out", "refused"], ["lg-done", "working"]],
            build() {
                const cols = ["Port", "Program", "Process"];
                const n = [":80", "nginx", "10, 11"], h = [":443", "nginx", "10, 11"], x = [":8081", "trial", "new"];
                const show = (rows, marks, asks, state, note) => ({ stage: stackHTML(rowHTML("New program", [{ t: asks, c: state }]), tableHTML("Listening sockets", cols, rows, marks)), note });
                return [
                    show([n, h], {}, "not started", "is-ghost", "nginx listens on ports <code>80</code> and <code>443</code>."),
                    show([n, h], { 0: "cmp" }, "wants :80", "is-act", "The new program asks for port <code>80</code>."),
                    show([n, h], { 0: "out" }, "Address already in use", "is-out", "A listener already holds it, so the request fails."),
                    show([n, h], { "0,1": "act", "0,2": "act" }, "stopped", "is-ghost", "<code>ss -tlnp</code> names the owner: nginx, processes <code>10</code> and <code>11</code>."),
                    show([n, h], { 0: "done", 1: "done" }, "wants :8081", "is-act", "For a trial, ask for a free port. The website is left alone."),
                    show([n, h, x], { 2: "done" }, "listening on :8081", "is-done", "<b>Conclusion.</b> Both run side by side, and you know who holds which port."),
                ];
            },
        };

        VIZ["t15-q-ports"] = {
            title: "A client with only two ports",
            legend: [["lg-act", "new attempt"], ["lg-done", "open"], ["lg-out", "failed"]],
            build() {
                const cols = ["Source", "Destination", "Result"];
                const a = ["40000", "203.0.113.10:80", "open"], b = ["40001", "203.0.113.10:80", "open"];
                const show = (rows, marks, chips, note) => ({ stage: stackHTML(rowHTML("Free to :80", chips), tableHTML("Laptop connections", cols, rows, marks)), note });
                const c = (x, y) => [{ t: "40000", c: x }, { t: "40001", c: y }];
                return [
                    show([], {}, c("", ""), "The laptop may use only ports <code>40000</code> and <code>40001</code>."),
                    show([a], { 0: "act" }, c("is-ghost", ""), "The first connection takes one port."),
                    show([a, b], { 1: "act" }, c("is-ghost", "is-ghost"), "The second takes the other. Towards <code>203.0.113.10:80</code> nothing is left."),
                    show([a, b, ["none", "203.0.113.10:80", "failed"]], { 2: "out" }, c("is-out", "is-out"), "The third attempt gets <code>Cannot assign requested address</code>."),
                    show([a, b, ["reused", "203.0.113.10:443", "open"]], { 2: "done", "2,1": "act" }, c("is-ghost", "is-ghost"), "Another destination port makes a new set of five values, so it works."),
                    show([a, b, ["reused", "203.0.113.20:80", "open"]], { 2: "done", "2,1": "act" }, c("is-ghost", "is-ghost"), "Another destination address works too."),
                    show([a, b], { 0: "done", 1: "done" }, [{ t: "normal range: 28,232", c: "is-done" }], "<b>Conclusion.</b> The limit is per destination. The normal range gives about <code>28,232</code>."),
                ];
            },
        };
    }

    /* ---- 16. UDP */
    {
        VIZ["t16-lookup"] = {
            title: "A lost question and the second try",
            legend: [["lg-act", "on the wire now"], ["lg-out", "lost"], ["lg-done", "complete"]],
            build() {
                const L = "Laptop", S = "Name server";
                return lanesFrames([L, S], [
                    { state: { [L]: "needs address", [S]: "on port 53" }, note: "Asha's laptop needs the address of <code>api.lanterncycles.example</code>." },
                    { at: L, t: "query 56457", note: "<code>dig</code> writes the question and gives it the number <code>56457</code>. There is no handshake." },
                    { from: L, to: S, t: "query 56457", lost: true, time: "0 s", state: { [L]: "waiting" }, note: "The first datagram is dropped before the server program reads it." },
                    { at: S, t: "got nothing", k: "idle", note: "The server does not know that a question was sent. UDP reports nothing." },
                    { at: L, t: "1 s limit runs", k: "cmp", keep: true, note: "Only the program's own timer can notice. <code>+time=1</code> sets it to one second." },
                    { at: L, t: "time is up", k: "out", keep: true, note: "<code>dig</code> prints <code>timed out</code> and decides to try again." },
                    { from: L, to: S, t: "query 56457 again", time: "1.001 s", note: "Same number, new source port <code>48958</code> instead of <code>50108</code>." },
                    { at: S, t: "looks it up", note: "This one arrives. The server finds <code>203.0.113.20</code>." },
                    { from: S, to: L, t: "answer 56457", time: "1.027 s", state: { [L]: "has address" }, note: "The answer carries the same number, so <code>dig</code> knows which question it answers." },
                    { hl: { [L]: "done", [S]: "done" }, note: "<b>Conclusion.</b> The program repaired the loss, at the cost of about one second." },
                ]);
            },
        };

        VIZ["t16-q-header"] = {
            title: "Reading eight bytes, field by field",
            legend: [["lg-act", "field being read"], ["lg-done", "read"]],
            build() {
                const rows = [[["Source port", 16], ["Destination port", 16]], [["Length", 16], ["Checksum", 16]]];
                const show = (values, marks, note) => ({ stage: fieldsHTML(rows, { values, marks }), note });
                return [
                    show({}, {}, "Eight bytes, cut into four fields of two bytes."),
                    show({ "Source port": "a5ba" }, { "Source port": "act" }, "The first two bytes are <code>a5ba</code>."),
                    show({ "Source port": "42426" }, { "Source port": "act" }, "In ordinary numbers that is <code>42426</code>, a temporary port."),
                    show({ "Source port": "42426", "Destination port": "9999" }, { "Source port": "done", "Destination port": "act" }, "<code>270f</code> is <code>9999</code>, where the datagram is going."),
                    show({ "Source port": "42426", "Destination port": "9999", Length: "22" }, { "Source port": "done", "Destination port": "done", Length: "act" }, "<code>0016</code> is <code>22</code>: header and data together."),
                    show({ "Source port": "42426", "Destination port": "9999", Length: "8 + 14" }, { "Source port": "done", "Destination port": "done", Length: "act" }, "Take away the 8 header bytes. <code>14</code> bytes of data remain."),
                    show({ "Source port": "42426", "Destination port": "9999", Length: "8 + 14", Checksum: "0ccf" }, { "Source port": "done", "Destination port": "done", Length: "done", Checksum: "act" }, "The last two bytes let the receiver check for damage."),
                    show({ "Source port": "42426", "Destination port": "9999", Length: "22", Checksum: "0ccf" }, { "Source port": "done", "Destination port": "done", Length: "done", Checksum: "done" }, "<b>Conclusion.</b> 42426 → 9999, with 14 bytes of data."),
                ];
            },
        };

        VIZ["t16-q-silence"] = {
            title: "What comes back from a UDP test",
            legend: [["lg-act", "on the wire now"], ["lg-out", "error or lost"]],
            options: [{ value: "closed", label: "Port 9999" }, { value: "dropped", label: "Port 9998" }],
            build(opt = "closed") {
                const L = "Laptop", S = "Web server";
                const start = { state: { [L]: "ready", [S]: "up" }, note: "The laptop runs <code>nc -vzu -w3</code>." };
                if (opt === "closed") return lanesFrames([L, S], [
                    start,
                    { from: L, to: S, t: "UDP to 9999", time: "0 ms", state: { [L]: "waiting" }, note: "A test datagram of 1 byte goes to port <code>9999</code>." },
                    { at: S, t: "no listener", k: "out", keep: true, note: "No program listens on that port." },
                    { from: S, to: L, t: "ICMP unreachable", k: "out", keep: true, time: "23 ms", note: "The server says so with an ICMP message." },
                    { at: L, t: "exit 1", k: "out", keep: true, state: { [L]: "failed" }, note: "<code>nc</code> sees the error and reports failure." },
                    { hl: { [L]: "out" }, note: "<b>Conclusion.</b> The error is useful: the path works and the port is closed." },
                ]);
                return lanesFrames([L, S], [
                    start,
                    { from: L, to: S, t: "UDP to 9998", state: { [L]: "waiting" }, note: "A test datagram goes to port <code>9998</code>." },
                    { at: S, t: "firewall drops", k: "out", keep: true, note: "A rule throws it away and sends nothing back." },
                    { from: L, to: S, t: "UDP to 9998", note: "<code>nc</code> sends a few more." },
                    { at: L, t: "no error seen", k: "cmp", keep: true, note: "No reply and no ICMP message arrives." },
                    { at: L, t: "\"succeeded\"", state: { [L]: "misled" }, note: "<code>nc</code> treats the silence as success and ends with exit 0." },
                    { hl: { [L]: "cmp" }, note: "<b>Conclusion.</b> Silence is not proof. Capture on the server." },
                ]);
            },
        };

        VIZ["t16-q-till"] = {
            title: "The answer is lost and the till repeats",
            legend: [["lg-act", "on the wire now"], ["lg-out", "lost or wrong"], ["lg-done", "correct"]],
            options: [{ value: "bad", label: "No sale number" }, { value: "good", label: "With sale number" }],
            build(opt = "bad") {
                const T = "Till", P = "Stock program";
                const good = opt === "good";
                const sale = good ? "sale 481" : "sold 1";
                return lanesFrames([T, P], [
                    { state: { [T]: "1 sale", [P]: "stock 12" }, note: "The till has one sale to report. The stock is <code>12</code>." },
                    { from: T, to: P, t: sale, note: good ? "The report carries the number <code>481</code>." : "The report says only what was sold." },
                    { at: P, t: good ? "481 is new" : "subtract 1", state: { [P]: "stock 11" }, note: "The program takes one from the stock: <code>11</code>." },
                    { from: P, to: T, t: "saved", lost: true, note: "The answer is lost on the way back." },
                    { at: T, t: "waits 1 s", k: "cmp", keep: true, note: "The till cannot tell whether the report or the answer was lost." },
                    { from: T, to: P, t: sale, note: "So it sends the same report again." },
                    good
                        ? { at: P, t: "481 known", k: "done", keep: true, note: "The number is already stored. The stock stays <code>11</code>." }
                        : { at: P, t: "subtract 1", k: "out", keep: true, state: { [P]: "stock 10" }, note: "The program cannot see that it is a repeat. The stock drops to <code>10</code>." },
                    { from: P, to: T, t: "saved", state: { [T]: "done" }, note: "This answer arrives." },
                    good
                        ? { hl: { [T]: "done", [P]: "done" }, note: "<b>Conclusion.</b> One sale, one change: the repeat was safe." }
                        : { hl: { [P]: "out" }, note: "<b>Conclusion.</b> One sale was counted twice." },
                ]);
            },
        };
    }

    /* ---- 17. TCP: Reliable Connections */
    {
        VIZ["t17-life"] = {
            title: "One connection: open, ask, answer, close",
            legend: [["lg-act", "on the wire now"], ["lg-done", "complete"]],
            build() {
                const L = "Laptop", S = "Web server";
                return lanesFrames([L, S], [
                    { state: { [L]: "closed", [S]: "listening" }, note: "The web server is <b>listening</b> on port 80. Asha's laptop wants the bike list." },
                    { from: L, to: S, t: "SYN", state: { [L]: "SYN-SENT" }, note: "The laptop sends its starting number. tcpdump then counts it as <code>0</code>." },
                    { from: S, to: L, t: "SYN, ACK 1", state: { [S]: "SYN-RECEIVED" }, note: "The server sends its own starting number and confirms the laptop's: <code>ack 1</code>." },
                    { from: L, to: S, t: "ACK 1", state: { [L]: "ESTABLISHED", [S]: "ESTABLISHED" }, note: "The laptop confirms the server's number. The connection is established." },
                    { from: L, to: S, t: "bytes 1:101 request", note: "The request is <code>100</code> bytes, numbers 1 to 100." },
                    { from: S, to: L, t: "ACK 101", note: "The server has all bytes before <code>101</code>." },
                    { from: S, to: L, t: "bytes 1:267 headers", note: "The server's own stream starts at 1: <code>266</code> bytes of HTTP headers." },
                    { from: S, to: L, t: "bytes 267:541 list", note: "Then <code>274</code> bytes with the three bikes." },
                    { from: L, to: S, t: "ACK 541", note: "One number confirms both pieces: everything before <code>541</code>." },
                    { from: L, to: S, t: "FIN, seq 101", state: { [L]: "FIN-WAIT-1" }, note: "The laptop has nothing more to send." },
                    { from: S, to: L, t: "FIN, ACK 102", state: { [S]: "LAST-ACK" }, note: "The server confirms the FIN (it counts as one number) and closes its side too." },
                    { from: L, to: S, t: "ACK 542", state: { [L]: "TIME-WAIT", [S]: "closed" }, note: "The laptop confirms. It waits in TIME-WAIT because it closed first." },
                    { hl: { [L]: "done", [S]: "done" }, note: "<b>Conclusion.</b> Every byte and each FIN was numbered and confirmed. The whole exchange took about 73 ms." },
                ]);
            },
        };

        VIZ["t17-q-acks"] = {
            title: "Segment two is lost",
            legend: [["lg-act", "on the wire now"], ["lg-out", "lost"], ["lg-done", "complete"]],
            build() {
                const A = "Sender", B = "Receiver";
                return lanesFrames([A, B], [
                    { state: { [A]: "5 to send", [B]: "needs 1001" }, note: "Five segments of <code>1000</code> bytes, starting at <code>1001</code>." },
                    { from: A, to: B, t: "1001-2000", note: "Segment 1 arrives." },
                    { from: B, to: A, t: "ACK 2001", state: { [B]: "needs 2001" }, note: "The receiver asks for byte <code>2001</code>." },
                    { from: A, to: B, t: "2001-3000", lost: true, note: "Segment 2 is lost on the way." },
                    { from: A, to: B, t: "3001-4000", note: "Segment 3 arrives. It is kept, but there is a gap before it." },
                    { from: B, to: A, t: "ACK 2001", note: "Repeat 1: the first missing byte is still <code>2001</code>." },
                    { from: A, to: B, t: "4001-5000", note: "Segment 4 arrives." },
                    { from: B, to: A, t: "ACK 2001", note: "Repeat 2." },
                    { from: A, to: B, t: "5001-6000", note: "Segment 5 arrives." },
                    { from: B, to: A, t: "ACK 2001", state: { [A]: "3 repeats" }, note: "Repeat 3. The sender now knows that <code>2001</code> is missing." },
                    { from: A, to: B, t: "2001-3000 again", note: "<b>Fast retransmit:</b> it resends at once, without waiting for the timer." },
                    { from: B, to: A, t: "ACK 6001", state: { [B]: "has all" }, note: "<b>Conclusion.</b> The gap is filled, so one ACK jumps to <code>6001</code>." },
                ], { step: 30 });
            },
        };

        VIZ["t17-q-fail"] = {
            title: "What comes back for one SYN",
            legend: [["lg-act", "on the wire now"], ["lg-out", "refused or lost"]],
            options: [{ value: "refused", label: "Port 8080" }, { value: "timeout", label: "Port 8443" }],
            build(opt = "refused") {
                const A = "Laptop", B = "Web server";
                const start = { state: { [A]: "closed", [B]: "up" }, note: "The laptop runs <code>nc -vz -w 3</code> against the server." };
                if (opt === "refused") return lanesFrames([A, B], [
                    start,
                    { from: A, to: B, t: "SYN to 8080", state: { [A]: "SYN-SENT" }, note: "The SYN reaches the server." },
                    { at: B, t: "no listener", k: "out", keep: true, note: "No program listens on port <code>8080</code>." },
                    { from: B, to: A, t: "RST, ACK", k: "out", keep: true, note: "The server's kernel answers with a reset." },
                    { at: A, t: "refused", k: "out", keep: true, state: { [A]: "closed" }, note: "<code>nc</code> reports <code>Connection refused</code> after one round trip." },
                    { hl: { [A]: "out" }, note: "<b>Conclusion.</b> An answer came back, so the path works. Look for the listener." },
                ]);
                return lanesFrames([A, B], [
                    start,
                    { from: A, to: B, t: "SYN to 8443", state: { [A]: "SYN-SENT" }, time: "0 s", note: "The SYN reaches the server." },
                    { at: B, t: "firewall drops", k: "out", keep: true, note: "A firewall rule throws it away and says nothing." },
                    { from: A, to: B, t: "SYN again", time: "1 s", note: "No answer, so the laptop sends the same SYN again." },
                    { from: A, to: B, t: "SYN again", time: "2 s", note: "And a third time." },
                    { at: A, t: "timed out", k: "out", keep: true, time: "3 s", state: { [A]: "closed" }, note: "The 3 second limit of <code>nc</code> runs out." },
                    { hl: { [A]: "out" }, note: "<b>Conclusion.</b> Silence: capture on the far end to see where the packet dies." },
                ]);
            },
        };
    }

    /* ---- 19. HTTP Basics */
    {
        VIZ["t19-exchange"] = {
            title: "Two requests on one HTTPS connection",
            legend: [["lg-act", "this step"], ["lg-done", "complete"]],
            build() {
                const actors = [{ id: "c", t: "Asha's laptop" }, { id: "s", t: "Web server", s: "203.0.113.10" }];
                return lanesFrames(actors, [
                    { note: "The laptop wants <code>https://www.lanterncycles.example/bikes.json</code>. DNS has given <code>203.0.113.10</code>." },
                    { from: "c", to: "s", t: "TCP setup, port 443", state: { c: "connecting" }, note: "The laptop opens a TCP connection. This costs about one round trip." },
                    { from: "c", to: "s", t: "TLS setup", state: { c: "securing" }, note: "TLS agrees on keys and on the HTTP version, here HTTP/2." },
                    { from: "c", to: "s", t: "GET /bikes.json", state: { c: "waiting" }, note: "The request names the method <code>GET</code>, the path and the host." },
                    { at: "s", t: "finds the file", state: { s: "working" }, note: "The server uses the host and path to choose what to send." },
                    { from: "s", to: "c", t: "200 + 274 bytes", state: { s: "ready", c: "has the list" }, note: "The answer has a status code, headers and a body of <code>274</code> bytes." },
                    { at: "c", t: "reads the headers", k: "cmp", note: "<code>Content-Type: application/json</code> says what the body is. <code>max-age=300</code> says how long to keep it." },
                    { from: "c", to: "s", t: "GET /no-such-page", state: { c: "waiting" }, note: "A second request goes on the same connection. No new setup is needed." },
                    { from: "s", to: "c", t: "404", k: "out", state: { c: "got an error" }, note: "There is nothing at this path. The connection itself is fine." },
                    { hl: { c: "done", s: "done" }, state: { c: "done", s: "ready" }, note: "<b>Conclusion.</b> Set up once, then each request gets its own response and status code." },
                ]);
            },
        };

        VIZ["t19-q-redirect"] = {
            title: "Where the booking got lost",
            legend: [["lg-act", "this step"], ["lg-out", "problem"], ["lg-done", "correct"]],
            options: [{ value: "bad", label: "Script uses http://" }, { value: "good", label: "Script uses https://" }],
            build(opt = "bad") {
                const actors = [{ id: "c", t: "Script" }, { id: "s", t: "API server" }];
                if (opt === "good") {
                    return lanesFrames(actors, [
                        { note: "The script now has the <code>https://</code> address." },
                        { from: "c", to: "s", t: "TCP and TLS setup", note: "The connection is encrypted before any booking data is sent." },
                        { from: "c", to: "s", t: "POST bike=2", state: { c: "waiting" }, note: "The booking goes once, inside TLS." },
                        { at: "s", t: "creates booking", k: "done", keep: true, state: { s: "481 made" }, note: "The server processes the POST." },
                        { from: "s", to: "c", t: "201 Created", k: "done", state: { c: "booked" }, note: "The answer is <code>201</code> with <code>location: /v1/bookings/481</code>." },
                        { hl: { c: "done", s: "done" }, note: "<b>Conclusion.</b> No redirect, so the method stays POST." },
                    ]);
                }
                return lanesFrames(actors, [
                    { note: "The script has the <code>http://</code> address." },
                    { from: "c", to: "s", t: "POST bike=2 (plain)", k: "out", keep: true, state: { c: "waiting" }, note: "The booking goes over port 80, readable on the way." },
                    { from: "s", to: "c", t: "301 to https", note: "The server does not process it. It says to use another address." },
                    { at: "c", t: "POST becomes GET", k: "out", keep: true, note: "curl follows the redirect and drops the body." },
                    { from: "c", to: "s", t: "GET /v1/bookings", state: { c: "waiting" }, note: "The new request only asks for the list." },
                    { from: "s", to: "c", t: "200 []", k: "cmp", keep: true, state: { c: "thinks ok", s: "no booking" }, note: "The list is empty. The code <code>200</code> is correct for a GET." },
                    { hl: { c: "out", s: "out" }, note: "<b>Conclusion.</b> A success code for the wrong request. No booking was made." },
                ]);
            },
        };

        VIZ["t19-q-reuse"] = {
            title: "Six files, one at a time",
            legend: [["lg-act", "connection setup"], ["lg-done", "request and answer"]],
            options: [{ value: "new", label: "New connection each" }, { value: "reuse", label: "Reuse one connection" }],
            build(opt = "new") {
                const total = 432;
                const marks = [];
                let t = 0;
                const frames = [];
                const draw = (note) => frames.push({
                    stage: timelineHTML(640, [{ label: "Laptop", marks: marks.slice() }],
                        [{ at: 0, label: "0" }, { at: 192 / total, label: "192 ms" }, { at: 1, label: "432 ms" }], Math.min(1, t / total)),
                    note,
                });
                draw(opt === "new" ? "Each file gets its own connection." : "All files share one connection.");
                for (let i = 1; i <= 6; i++) {
                    const setup = opt === "new" || i === 1 ? 48 : 0;
                    if (setup) marks.push({ at: t / total, width: setup / total, label: "", state: "n-act" });
                    marks.push({ at: (t + setup) / total, width: 24 / total, label: String(i), state: "n-done" });
                    t += setup + 24;
                    draw(setup ? `File ${i}: setup 48 ms, then request 24 ms. Time now <code>${t} ms</code>.` : `File ${i}: only the request, 24 ms. Time now <code>${t} ms</code>.`);
                }
                const other = opt === "new" ? 192 : 432;
                frames.push({
                    stage: timelineHTML(640, [{ label: opt === "new" ? "New each" : "Reused", marks: marks.slice() },
                        { label: opt === "new" ? "Reused" : "New each", marks: [{ at: 0, width: other / total, label: `${other} ms`, state: "n-cmp" }] }],
                        [{ at: 0, label: "0" }, { at: 192 / total, label: "192 ms" }, { at: 1, label: "432 ms" }], Math.min(1, t / total)),
                    note: opt === "new" ? "<b>Conclusion.</b> Six setups and six requests take <code>432 ms</code>, against <code>192 ms</code> with reuse." : "<b>Conclusion.</b> One setup and six requests take <code>192 ms</code>, against <code>432 ms</code> without reuse.",
                });
                return frames;
            },
        };
    }

    /* ---- 20. TLS and HTTPS Basics */
    {
        VIZ["t20-handshake"] = {
            title: "A TLS 1.3 handshake, then one request",
            legend: [["lg-act", "this step"], ["lg-done", "complete"]],
            build() {
                const actors = [{ id: "c", t: "Asha's laptop" }, { id: "s", t: "Web server" }];
                return lanesFrames(actors, [
                    { state: { c: "wants /bikes.json", s: "listening on 443" }, note: "The laptop wants <code>https://www.lanterncycles.example/bikes.json</code>." },
                    { at: "c", t: "TCP open", state: { c: "connected" }, note: "After 23 ms, TCP has finished its handshake. Nothing is secret yet." },
                    { from: "c", to: "s", t: "ClientHello: shares, name", time: "26 ms", note: "The laptop offers TLS 1.3, key shares and the name it wants (<b>SNI</b>). This message is readable." },
                    { at: "s", t: "picks suite and share", note: "The server chooses a cipher suite and one key share. It now can compute the keys." },
                    { from: "s", to: "c", t: "ServerHello: key share", time: "50 ms", state: { c: "has the keys", s: "has the keys" }, note: "The laptop computes the same keys. The keys themselves were never sent." },
                    { from: "s", to: "c", t: "certificate (encrypted)", note: "The server sends the leaf and the intermediate. From here on, everything is encrypted." },
                    { from: "s", to: "c", t: "CertificateVerify, Finished", note: "A signature proves the server holds the private key. Finished shows nobody altered the handshake." },
                    { at: "c", t: "chain, dates, name OK?", state: { c: "checking" }, note: "The laptop checks the certificate. Any failure stops here." },
                    { from: "c", to: "s", t: "Finished", time: "52 ms", state: { c: "secure", s: "secure" }, note: "The laptop confirms. The handshake took one round trip." },
                    { from: "c", to: "s", t: "GET /bikes.json", note: "The request follows at once, encrypted. No path or header is readable on the wire." },
                    { from: "s", to: "c", t: "200 OK + data", time: "74 ms", hl: { c: "done", s: "done" }, note: "<b>Conclusion.</b> Three round trips in all: TCP, TLS, request. The connection can now be reused." },
                ]);
            },
        };

        VIZ["t20-q-clock"] = {
            title: "The same certificate, judged with two clocks",
            legend: [["lg-act", "being checked"], ["lg-done", "passes"], ["lg-out", "fails"]],
            build() {
                const ticks = [{ at: 0.05, label: "2023" }, { at: 0.36, label: "2025" }, { at: 0.52, label: "2026" }, { at: 0.72, label: "2027" }, { at: 0.95, label: "2031" }];
                const leaf = (state) => ({ label: "www cert", marks: [{ at: 0.66, width: 0.12, label: state === "n-out" ? "not yet" : "valid", state }] });
                const ca = (state) => ({ label: "issuing CA", marks: [{ at: 0.52, width: 0.43, label: state === "n-out" ? "not yet valid" : "valid", state }] });
                const clock = (label, at, text, state) => ({ label, marks: [{ at, width: 0.17, label: text, state }] });
                const till = (s) => clock("till says", 0.1, "Nov 2023", s);
                const today = (s) => clock("real date", 0.64, "30 Dec 2026", s);
                const pic = (lanes) => timelineHTML(640, lanes, ticks);
                return [
                    { stage: pic([ca("n-idle"), leaf("n-idle")]), note: "Each certificate is valid only between two dates. The picture is not to exact scale." },
                    { stage: pic([ca("n-idle"), leaf("n-idle"), till("n-act")]), note: "The till thinks it is <code>1700000000</code>, which is 14 November 2023." },
                    { stage: pic([ca("n-idle"), leaf("n-out"), till("n-act")]), note: "That is before the website certificate starts. It is <b>not yet valid</b>." },
                    { stage: pic([ca("n-out"), leaf("n-out"), till("n-out")]), note: "The issuing CA has not started either. The connection is refused." },
                    { stage: pic([ca("n-idle"), leaf("n-idle"), today("n-act")]), note: "Set the clock to the real date. The certificates do not change." },
                    { stage: pic([ca("n-done"), leaf("n-done"), today("n-done")]), note: "<b>Conclusion.</b> Both periods contain today. The fault was the client's clock, not the certificate." },
                ];
            },
        };

        VIZ["t20-q-chain"] = {
            title: "Building the path from the leaf to a trusted root",
            legend: [["lg-act", "looked at now"], ["lg-done", "linked"], ["lg-out", "missing"]],
            options: [{ value: "leaf", label: "Port 4443: leaf only" }, { value: "full", label: "Port 443: full chain" }],
            build(opt = "leaf") {
                const nodes = {
                    leaf: { x: 20, y: 50, w: 160, h: 52, label: "www leaf" },
                    mid: { x: 260, y: 50, w: 160, h: 52, label: "Issuing CA" },
                    root: { x: 500, y: 50, w: 160, h: 52, label: "Root CA" },
                };
                const edges = [{ a: "leaf", b: "mid" }, { a: "mid", b: "root" }];
                const at = (st, note) => ({ stage: scene(680, 150, nodes, edges, st), note });
                const have = { root: "trusted, local" };
                if (opt === "leaf") {
                    return [
                        at({ n: { leaf: "n-ghost", mid: "n-ghost", root: "n-done" }, sub: have }, "The laptop starts with only the root in its trust store."),
                        at({ n: { leaf: "n-act", mid: "n-ghost", root: "n-done" }, sub: { ...have, leaf: "received" } }, "The server sends one certificate: the leaf."),
                        at({ n: { leaf: "n-act", mid: "n-cmp", root: "n-done" }, e: { "leaf>mid": "e-act" }, sub: { ...have, leaf: "received", mid: "who is this?" } }, "The leaf says the Issuing CA signed it. The laptop needs that certificate."),
                        at({ n: { leaf: "n-act", mid: "n-cmp", root: "n-cmp" }, sub: { root: "signed no leaf", leaf: "received", mid: "who is this?" } }, "The root did not sign the leaf directly, so it cannot fill the gap."),
                        at({ n: { leaf: "n-act", mid: "n-out", root: "n-done" }, e: { "leaf>mid": "e-out" }, sub: { ...have, leaf: "received", mid: "not sent" } }, "It was not sent and the laptop does not have it. The path cannot go on."),
                        at({ n: { leaf: "n-out", mid: "n-out", root: "n-done" }, e: { "leaf>mid": "e-out" }, sub: { ...have, leaf: "rejected", mid: "not sent" } }, "<b>Conclusion.</b> <code>unable to get local issuer certificate</code>. The server's setup is incomplete."),
                    ];
                }
                return [
                    at({ n: { leaf: "n-ghost", mid: "n-ghost", root: "n-done" }, sub: have }, "The laptop starts with only the root in its trust store."),
                    at({ n: { leaf: "n-act", mid: "n-act", root: "n-done" }, sub: { ...have, leaf: "received", mid: "received" } }, "The server sends two certificates: leaf and intermediate."),
                    at({ n: { leaf: "n-act", mid: "n-cmp", root: "n-done" }, sub: { ...have, leaf: "issuer named", mid: "received" } }, "The leaf names the Issuing CA as its signer. The laptop finds it among the two."),
                    at({ n: { leaf: "n-act", mid: "n-act", root: "n-done" }, e: { "leaf>mid": "e-done" }, elabel: { "leaf>mid": "signed by" }, sub: { ...have, leaf: "checking", mid: "received" } }, "The intermediate's public key confirms the signature on the leaf."),
                    at({ n: { leaf: "n-done", mid: "n-act", root: "n-done" }, e: { "leaf>mid": "e-done", "mid>root": "e-done" }, elabel: { "leaf>mid": "signed by", "mid>root": "signed by" }, sub: { ...have, leaf: "linked", mid: "checking" } }, "The root's public key confirms the signature on the intermediate."),
                    at({ n: { leaf: "n-done", mid: "n-done", root: "n-done" }, e: { "leaf>mid": "e-done", "mid>root": "e-done" }, sub: { ...have, leaf: "trusted", mid: "trusted" } }, "<b>Conclusion.</b> The path reaches a trusted root. Dates and name are checked next."),
                ];
            },
        };

        VIZ["t20-q-cafe"] = {
            title: "What the café owner can read, step by step",
            legend: [["lg-act", "sent now"], ["lg-out", "he can read it"], ["lg-done", "hidden from him"]],
            build() {
                const show = (seen, hidden, mark) => panesHTML([
                    { title: "He can read", items: seen.map((t, i) => ({ text: t, cls: mark === "seen" && i === seen.length - 1 ? "is-act" : "is-out" })), empty: "nothing yet", stack: true },
                    { title: "He cannot read", items: hidden.map((t, i) => ({ text: t, cls: mark === "hid" && i === hidden.length - 1 ? "is-act" : "is-done" })), empty: "nothing yet", stack: true },
                ]);
                const s1 = ["DNS: api name"], s2 = [...s1, "203.0.113.20:443"], s3 = [...s2, "SNI: api name"], s4 = [...s3, "sizes and times"];
                const h = ["POST /v1/bookings", "Dora's name"];
                return [
                    { stage: show([], [], ""), note: "Dora presses the booking button on the café Wi-Fi." },
                    { stage: show(s1, [], "seen"), note: "The phone asks DNS for <code>api.lanterncycles.example</code> in the clear." },
                    { stage: show(s2, [], "seen"), note: "The packets carry the server's address and port <code>443</code>." },
                    { stage: show(s3, [], "seen"), note: "The ClientHello names the host again in the SNI." },
                    { stage: show(s3, h.slice(0, 1), "hid"), note: "After the handshake, the method and path travel encrypted." },
                    { stage: show(s3, h, "hid"), note: "The body with her name is encrypted too." },
                    { stage: show(s4, h, "seen"), note: "He still sees how many bytes went each way, and when." },
                    { stage: show(s4, h, ""), note: "<b>Conclusion.</b> He learns that Dora used the Lantern Cycles API, not what she sent." },
                ];
            },
        };
    }

    /* ---- 21. Firewall Basics */
    {
        VIZ["t21-stateful"] = {
            title: "A stateful firewall lets the answer in, not a stranger",
            legend: [["lg-act", "packet now"], ["lg-done", "allowed"], ["lg-out", "dropped"]],
            build() {
                const net = {
                    W: 680, H: 150,
                    nodes: {
                        lap: { x: 80, y: 66, t: "Laptop", s: "192.168.10.37", type: "host" },
                        fw: { x: 340, y: 66, t: "Shop router", s: "198.51.100.7", type: "firewall" },
                        web: { x: 600, y: 66, t: "Web server", s: "203.0.113.10", type: "server" },
                    },
                    links: [["lap", "fw", "lan0"], ["fw", "web", "wan0"]],
                };
                const cols = ["Started by", "To", "State"];
                const half = ["192.168.10.37:50030", "203.0.113.10:443", "new"];
                const full = ["192.168.10.37:50030", "203.0.113.10:443", "established"];
                const f = (st, rows, marks, note) => ({ stage: stackHTML(topoHTML(net, st), tableHTML("State table on the router", cols, rows, marks)), note });
                return [
                    f({}, [], {}, "The router drops by default. Its state table has no entry for this exchange."),
                    f({ n: { lap: "act" }, l: { "lap-fw": "act" }, pk: { on: "lap-fw", t: "SYN" } }, [], {}, "The laptop sends the first packet, a SYN, to port <code>443</code>."),
                    f({ n: { fw: "act" }, pk: { at: "fw", t: "SYN: new" } }, [], {}, "The router reads <code>forward</code>. The rule <code>lan0</code> to <code>wan0</code> matches: accept."),
                    f({ n: { fw: "act" }, pk: { at: "fw", t: "note it" } }, [half], { 0: "act" }, "The router writes the connection down, with the laptop's port <code>50030</code>."),
                    f({ n: { web: "act" }, l: { "fw-web": "act" }, pk: { on: "fw-web", t: "SYN" } }, [half], {}, "The SYN goes on, now with the router's public address as its source (NAT)."),
                    f({ n: { web: "act" }, l: { "fw-web": "act" }, pk: { on: "fw-web", t: "SYN-ACK" } }, [half], {}, "The web server answers. The answer arrives on <code>wan0</code>."),
                    f({ n: { fw: "done" }, pk: { at: "fw", t: "fits", k: "done" } }, [full], { 0: "done" }, "It fits the entry, so <code>established</code> accepts it. No rule had to name the web server."),
                    f({ n: { lap: "done" }, l: { "lap-fw": "done" }, pk: { on: "lap-fw", t: "SYN-ACK", k: "done" } }, [full], { 0: "done" }, "The laptop receives the answer, and the connection carries on both ways."),
                    f({ n: { web: "act" }, l: { "fw-web": "act" }, pk: { on: "fw-web", t: "SYN, port 22" } }, [full], {}, "Now the web server tries to <b>start</b> a connection to the router's port <code>22</code>."),
                    f({ n: { fw: "out" }, l: { "fw-web": "out" }, pk: { at: "fw", t: "dropped", k: "out" } }, [full], {}, "It is new and fits no entry. The <code>wan0</code> rule drops it, and nothing is sent back."),
                    f({ n: { lap: "done", fw: "done", web: "cmp" } }, [full], { 0: "done" }, "<b>Conclusion.</b> Answers come in because someone inside asked. Strangers get silence."),
                ];
            },
        };

        VIZ["t21-q-five"] = {
            title: "Five packets against the shop rules",
            legend: [["lg-act", "being checked"], ["lg-done", "accepted"], ["lg-out", "dropped"]],
            build() {
                const cols = ["Packet", "Chain", "Deciding rule", "Result"];
                const all = [
                    ["A: laptop to web", "forward", "lan0 → wan0", "accept"],
                    ["B: the answer", "forward", "established", "accept"],
                    ["C: guest to laptop", "forward", "policy", "drop"],
                    ["D: web to port 22", "input", "wan0 drop", "drop"],
                    ["E: guest to port 22", "input", "policy", "drop"],
                ];
                const why = [
                    ["A is new and passes through. <code>lan0</code> to <code>wan0</code> accepts it.", "done"],
                    ["B answers A, so the first rule, <code>established</code>, accepts it.", "done"],
                    ["C goes from <code>guest0</code> to <code>lan0</code>. No rule matches, so the policy drops it.", "out"],
                    ["D is for the router and new, from <code>wan0</code>. The last rule drops and counts it.", "out"],
                    ["E is for the router. Guests get ping, DNS and DHCP only, so port 22 is dropped.", "out"],
                ];
                const marks = {};
                const rows = all.map((r) => [r[0], "?", "?", "?"]);
                const show = (note) => ({ stage: tableHTML("Read each chain from the top", cols, rows.map((r) => r.slice()), Object.assign({}, marks)), note });
                const frames = [show("Five packets arrive at the shop router. Each needs a chain first.")];
                all.forEach((r, i) => {
                    rows[i] = [r[0], r[1], "?", "?"];
                    marks[i] = "act";
                    frames.push(show(`Where is it going? ${r[1] === "input" ? "To the router itself" : "Through the router"}: <code>${r[1]}</code>.`));
                    rows[i] = r;
                    marks[i] = why[i][1];
                    frames.push(show(why[i][0]));
                });
                frames.push({ stage: stackHTML(tableHTML("Read each chain from the top", cols, rows, marks), rowHTML("Total", [{ t: "A, B pass", c: "is-done" }, { t: "C, D, E stop", c: "is-out" }])), note: "<b>Conclusion.</b> Pick the chain, stop at the first match, and fall back to the policy." });
                return frames;
            },
        };

        VIZ["t21-q-errors"] = {
            title: "What came back to the laptop",
            legend: [["lg-act", "travelling"], ["lg-out", "lost"], ["lg-done", "answer"]],
            options: [{ value: "b", label: "Timed out" }, { value: "a", label: "Refused" }, { value: "c", label: "No route" }],
            build(opt = "b") {
                const actors = ["Laptop", "Web server"];
                const start = { note: "The laptop wants a port on <code>203.0.113.10</code>. The machine answers ping." };
                if (opt === "b") {
                    return lanesFrames(actors, [
                        start,
                        { from: "Laptop", to: "Web server", t: "SYN", lost: true, time: "0 s", note: "A <code>drop</code> rule throws the SYN away. Nothing comes back." },
                        { at: "Laptop", t: "waits", k: "cmp", keep: true, note: "The laptop cannot tell a drop from a lost packet, so it waits." },
                        { from: "Laptop", to: "Web server", t: "SYN again", lost: true, time: "1 s", note: "It sends the same SYN again. Dropped again." },
                        { from: "Laptop", to: "Web server", t: "SYN again", lost: true, time: "2 s", note: "And again." },
                        { at: "Laptop", t: "timed out", k: "out", keep: true, time: "3 s", note: "<code>nc -w 3</code> gives up." },
                        { hl: { "Web server": "cmp" }, note: "<b>Conclusion.</b> Silence: look for a drop rule, then for a lost packet or a dead return path." },
                    ]);
                }
                const reply = opt === "a" ? "RST or port unreachable" : "ICMP: admin prohibited";
                const words = opt === "a" ? "refused" : "no route to host";
                return lanesFrames(actors, [
                    start,
                    { from: "Laptop", to: "Web server", t: "SYN", time: "0 s", note: "The SYN reaches the server." },
                    { at: "Web server", t: opt === "a" ? "no program, or reject" : "reject rule", note: opt === "a" ? "The kernel finds no program on the port, or a <code>reject</code> rule matches." : "A rule rejects with <code>admin-prohibited</code>." },
                    { from: "Web server", to: "Laptop", t: reply, k: "done", note: "An error comes back at once." },
                    { at: "Laptop", t: words, k: "out", keep: true, note: `The laptop reports <code>${words}</code>. It does not wait or retry.` },
                    { hl: { Laptop: "cmp" }, note: opt === "a" ? "<b>Conclusion.</b> Something answered. Check <code>ss -tln</code>, then the reject rules." : "<b>Conclusion.</b> The route is fine. Something said no with an ICMP message: check the reject rules." },
                ]);
            },
        };

        VIZ["t21-q-order"] = {
            title: "The same rule, before and after the drop",
            legend: [["lg-act", "reading"], ["lg-done", "accepted"], ["lg-out", "dropped"]],
            options: [{ value: "add", label: "add: at the end" }, { value: "insert", label: "insert: before the drop" }],
            build(opt = "add") {
                const top = ["established, related", "invalid", "lo, lan0, guest0 rules"];
                const drop = "wan0: drop";
                const allow = "wan0, port 22: accept";
                const rules = opt === "add" ? [...top, drop, allow] : [...top, allow, drop];
                const show = (marks, note, chip, cls) => ({ stage: stackHTML(codeHTML(rules, marks), rowHTML("SYN to 22", [{ t: chip, c: cls }])), note });
                const frames = [
                    show({}, "A new SYN arrives on <code>wan0</code> for port <code>22</code>.", "arrives", "is-act"),
                    show({ 0: "is-act" }, "It is not part of a known connection.", "new", "is-act"),
                    show({ 1: "is-act" }, "It is not invalid either.", "new", "is-act"),
                    show({ 2: "is-act" }, "It did not come from <code>lo</code>, <code>lan0</code> or <code>guest0</code>.", "no match", "is-act"),
                ];
                if (opt === "add") {
                    frames.push(show({ 3: "is-out" }, "The drop rule matches everything from <code>wan0</code>. The reading stops.", "dropped", "is-out"));
                    frames.push(show({ 3: "is-out" }, "<b>Conclusion.</b> The accept rule below is never read, so its counter stays at <code>0</code>.", "timed out", "is-out"));
                } else {
                    frames.push(show({ 3: "is-cmp" }, "The accept rule is read first and matches.", "accepted", "is-done"));
                    frames.push(show({ 0: "is-cmp" }, "The connection is now known. Later packets match <code>established</code> at the top.", "connected", "is-done"));
                    frames.push(show({ 3: "is-cmp" }, "<b>Conclusion.</b> The specific allow must stand above the broad drop.", "connected", "is-done"));
                }
                return frames;
            },
        };
    }

    /* ---- 25. Ethernet in Depth */
    {
        VIZ["t25-frame-arrives"] = {
            title: "A receiver takes a frame off the wire",
            legend: [["lg-act", "arriving now"], ["lg-done", "accepted"], ["lg-out", "not for the host"]],
            build() {
                const names = [["Preamble", "7 B"], ["SFD", "1 B"], ["Dst", "6 B"], ["Src", "6 B"], ["Type", "2 B"], ["Payload", "46-1500"], ["FCS", "4 B"], ["Gap", "12 B"]];
                const show = (i, status, chip, past = "done") => stackHTML(
                    packetHTML(names.map(([n, s], k) => [n, s, k === i ? "act" : k < i ? past : "idle"]), { title: "on the wire" }),
                    rowHTML("Receiver", [{ t: status, c: chip }]));
                return [
                    { stage: show(-1, "idle", "is-ghost"), note: "The wire is quiet. The card waits for a signal." },
                    { stage: show(0, "locks its clock", "is-act"), note: "Seven bytes of <code>10101010</code> let the receiver match the sender's clock." },
                    { stage: show(1, "frame starts", "is-act"), note: "<code>10101011</code> breaks the pattern. The next bit belongs to the frame." },
                    { stage: show(2, "for me?", "is-act"), note: "The destination comes first. A card can decide early whether the frame concerns it." },
                    { stage: show(3, "notes the sender", "is-act"), note: "The source address follows. A switch learns from it." },
                    { stage: show(4, "0x0800 = IPv4", "is-act"), note: "<code>0x0800</code> is at least 1536, so it is a type and not a length." },
                    { stage: show(5, "collects bytes", "is-act"), note: "The payload arrives. The card keeps a running CRC-32 over header and payload." },
                    { stage: show(6, "compares FCS", "is-act"), note: "The last four bytes are the sender's CRC-32. They must match the receiver's own." },
                    { stage: show(6, "match: keep", "is-done"), note: "They match, so the frame goes up to the system. On a mismatch it would be dropped silently." },
                    { stage: show(7, "quiet time", "is-cmp"), note: "At least 12 byte-times of gap pass before the next preamble." },
                    { stage: show(8, "ready for the next", "is-done"), note: "<b>Conclusion.</b> Only the part from destination to FCS is the frame: 64 to 1518 bytes untagged." },
                ];
            },
        };

        VIZ["t25-q-poe"] = {
            title: "Adding up the power budget of 120 W",
            legend: [["lg-act", "added now"], ["lg-done", "counted"], ["lg-out", "over budget"]],
            options: [{ value: "pd", label: "Device watts" }, { value: "pse", label: "Port watts" }],
            build(opt = "pd") {
                const cam = opt === "pd" ? 12.95 : 15.4, ap = opt === "pd" ? 25.5 : 30;
                const items = [["Camera 1", cam], ["Camera 2", cam], ["Camera 3", cam], ["Camera 4", cam], ["AP 1", ap], ["AP 2", ap]];
                const show = (n, last) => {
                    const total = Math.round(items.slice(0, n).reduce((a, b) => a + b[1], 0) * 100) / 100;
                    const rows = items.slice(0, n).map(([d, w]) => [d, w + " W"]);
                    const marks = {};
                    if (n) marks[n - 1] = last ? "done" : "act";
                    return stackHTML(tableHTML(opt === "pd" ? "Watts at the device" : "Watts reserved at the port", ["Device", "Watts"], rows, marks),
                        rowHTML("Total", [{ t: total + " of 120 W", c: total > 120 ? "is-out" : "is-cmp" }]));
                };
                const frames = [{ stage: show(0), note: opt === "pd" ? "The tempting method adds the watts each device is sure to get." : "The switch must supply the port maximum, cable loss included." }];
                items.forEach(([d, w], i) => frames.push({ stage: show(i + 1), note: `${d} adds <code>${w}</code> W.` }));
                frames.push({ stage: show(6, true), note: opt === "pd" ? "<b>Conclusion.</b> 102.8 W seems to fit, but the cable losses are missing." : "<b>Conclusion.</b> 121.6 W is 1.6 W more than the budget, so one device stays unpowered." });
                return frames;
            },
        };

        VIZ["t25-q-jumbo"] = {
            title: "Following a 9000-byte packet port by port",
            legend: [["lg-act", "being checked"], ["lg-done", "large enough"], ["lg-out", "too small"]],
            build() {
                const net = {
                    W: 680, H: 190,
                    nodes: {
                        pc: { x: 80, y: 80, t: "Laptop", s: "mtu 9000", type: "host" },
                        p2: { x: 250, y: 80, t: "port2", s: "mtu 9000", type: "switch" },
                        p1: { x: 430, y: 80, t: "port1", s: "mtu 1500", type: "switch" },
                        rt: { x: 600, y: 80, t: "Router", s: "mtu 9000", type: "router" },
                    },
                    links: [["pc", "p2"], ["p2", "p1"], ["p1", "rt"]],
                };
                return topoFrames(net, [
                    { n: { pc: "act" }, pk: { at: "pc", t: "9000 B" }, note: "The laptop builds a 9000-byte packet. Its own port allows it." },
                    { n: { pc: "done" }, l: { "pc-p2": "act" }, pk: { on: "pc-p2", t: "9000 B" }, note: "It crosses the cable to the switch." },
                    { n: { pc: "done", p2: "done" }, pk: { at: "p2", t: "9000 B" }, note: "<code>port2</code> allows 9000 and takes it in." },
                    { n: { pc: "done", p2: "done", p1: "act" }, l: { "p2-p1": "act" }, pk: { on: "p2-p1", t: "9000 B" }, note: "The switch knows the router is behind <code>port1</code>." },
                    { n: { pc: "done", p2: "done", p1: "out" }, pk: { at: "p1", t: "too big", k: "out" }, note: "<code>port1</code> allows 1500. The frame is dropped and nobody is told." },
                    { n: { pc: "done", p2: "done", p1: "out", rt: "ghost" }, l: { "p1-rt": "out" }, note: "The router never sees it, although its own port allows 9000." },
                    { n: { pc: "done", p2: "done", p1: "done", rt: "done" }, s: { p1: "mtu 9000" }, pk: { at: "rt", t: "9000 B", k: "done" }, note: "<b>Conclusion.</b> With <code>port1</code> at 9000 the frame arrives. One small port breaks the whole path." },
                ]);
            },
        };

        VIZ["t25-q-duplex"] = {
            title: "One end in half duplex, the other in full",
            legend: [["lg-act", "this step"], ["lg-out", "damaged"], ["lg-done", "fixed"]],
            build() {
                const actors = [{ id: "Till", t: "Till", s: "half duplex" }, { id: "Port", t: "Switch port", s: "full duplex" }];
                return lanesFrames(actors, [
                    { note: "The port was forced to 100 full. The till, on automatic, chose half." },
                    { from: "Till", to: "Port", t: "data frame", note: "The till starts to send a report frame." },
                    { from: "Port", to: "Till", t: "acknowledgement", note: "The switch may send at any time, so it sends while the till is still sending." },
                    { at: "Till", t: "collision!", k: "out", keep: true, note: "A half-duplex end treats incoming signal during sending as a collision." },
                    { from: "Till", to: "Port", t: "cut-off frame", lost: true, note: "The till stops. The switch receives a damaged piece and counts a runt or an FCS error." },
                    { at: "Till", t: "waits, sends again", k: "cmp", keep: true, note: "Backoff and resending take time. After the first 512 bits it is a late collision, and TCP must resend." },
                    { state: { Till: "full duplex", Port: "full duplex" }, hl: { Till: "done", Port: "done" }, note: "Both ends are set to automatic and agree on 100 full." },
                    { from: "Till", to: "Port", t: "data frame", k: "done", note: "<b>Conclusion.</b> With the same duplex at both ends, frames cross without collisions." },
                ]);
            },
        };

        VIZ["t25-q-errors"] = {
            title: "Following FCS errors back to the first bad link",
            legend: [["lg-act", "being checked"], ["lg-out", "sees damaged frames"], ["lg-done", "repaired"]],
            build() {
                const net = {
                    W: 680, H: 190,
                    nodes: {
                        rec: { x: 70, y: 80, t: "Recorder", type: "server" },
                        a: { x: 250, y: 80, t: "Switch A", type: "switch" },
                        b: { x: 430, y: 80, t: "Switch B", type: "switch" },
                        c: { x: 610, y: 80, t: "Switch C", type: "switch" },
                    },
                    links: [["rec", "a"], ["a", "b"], ["b", "c"]],
                };
                const bad = { a: "out", b: "out", c: "out" }, s = { a: "errors up", b: "errors up", c: "errors up" };
                return topoFrames(net, [
                    { n: bad, s, note: "All three switches count FCS errors on their incoming port." },
                    { n: { rec: "act" }, l: { "rec-a": "out" }, pk: { on: "rec-a", t: "damaged", k: "out" }, note: "A frame is damaged on the first cable." },
                    { n: { a: "out" }, l: { "a-b": "out" }, s: { a: "errors up" }, pk: { on: "a-b", t: "damaged", k: "out" }, note: "Cut-through switch A is already sending it on when the bad FCS arrives." },
                    { n: { c: "act" }, l: { "b-c": "act" }, s, note: "Start at C, where the complaint is. Its errors come in from B." },
                    { n: { b: "act" }, l: { "a-b": "act" }, s, note: "B also receives errors, from A. Keep going." },
                    { n: { a: "act" }, l: { "rec-a": "act" }, s, note: "A receives them from the recorder. There is nothing further upstream." },
                    { n: { rec: "done", a: "done", b: "done", c: "done" }, l: { "rec-a": "done" }, s: { a: "stable", b: "stable", c: "stable" }, note: "<b>Conclusion.</b> Fix the recorder's cable or card, and all three counters stop." },
                ]);
            },
        };
    }

    /* ---- 29. Wi-Fi in Depth */
    {
        VIZ["t29-backoff"] = {
            title: "Backoff: count down, freeze, send",
            legend: [["lg-act", "sending or changed"], ["lg-cmp", "waiting"], ["lg-done", "confirmed"], ["lg-out", "collision"]],
            build() {
                const cols = ["Station", "Window (CW)", "Slots left", "Doing"];
                const f = (lap, pho, marks, air, k, note) => ({
                    stage: stackHTML(rowHTML("Channel", [{ t: air, c: k }]), tableHTML("Two stations, one AP", cols, [["Laptop", ...lap], ["Phone", ...pho]], marks)),
                    note,
                });
                return [
                    f(["15", "-", "has a frame"], ["15", "-", "has a frame"], {}, "another device is sending", "is-cmp", "Both want to send while a third device holds the channel."),
                    f(["15", "-", "waits DIFS"], ["15", "-", "waits DIFS"], { 0: "cmp", 1: "cmp" }, "quiet: DIFS 34 µs", "is-ghost", "The channel goes quiet. Both wait <code>34</code> µs."),
                    f(["15", "4", "drew 4"], ["15", "7", "drew 7"], { "0,2": "act", "1,2": "act" }, "quiet", "is-ghost", "Each draws a number from 0 to 15: the laptop <code>4</code>, the phone <code>7</code>."),
                    f(["15", "2", "counting"], ["15", "5", "counting"], { "0,2": "cmp", "1,2": "cmp" }, "quiet: 2 slots passed", "is-ghost", "Both count down one for each quiet slot of <code>9</code> µs."),
                    f(["15", "0", "SENDS"], ["15", "3", "frozen"], { 0: "act", 1: "cmp" }, "laptop's data", "is-act", "After 4 slots the laptop reaches 0 and sends. The phone hears it and freezes at <code>3</code>."),
                    f(["15", "-", "gets ACK"], ["15", "3", "frozen"], { 0: "done", 1: "cmp" }, "SIFS 16 µs, then ACK", "is-done", "The AP answers after SIFS. The phone cannot jump in, because it needs a longer quiet time."),
                    f(["15", "-", "idle"], ["15", "3", "waits DIFS"], { "1,3": "cmp" }, "quiet: DIFS 34 µs", "is-ghost", "Quiet again. The phone keeps its <code>3</code>; it does not draw a new number."),
                    f(["15", "3", "new frame"], ["15", "3", "counting"], { "0,2": "act", "1,2": "act" }, "quiet", "is-ghost", "The laptop has a new frame and happens to draw <code>3</code> as well."),
                    f(["15", "0", "SENDS"], ["15", "0", "SENDS"], { 0: "out", 1: "out" }, "both at once: collision", "is-out", "Both reach 0 in the same slot. The AP cannot read either frame."),
                    f(["31", "-", "no ACK"], ["31", "-", "no ACK"], { "0,1": "act", "1,1": "act" }, "quiet: no ACK came", "is-out", "Neither gets an ACK. Each doubles its window to <code>31</code>."),
                    f(["31", "22", "counting"], ["31", "9", "counting"], { "0,2": "cmp", "1,2": "act" }, "quiet", "is-ghost", "New draws from 0 to 31: <code>22</code> and <code>9</code>. A wider window makes a second tie less likely."),
                    f(["31", "13", "frozen"], ["31", "0", "SENDS again"], { 0: "cmp", 1: "act" }, "phone's data, Retry bit set", "is-act", "After 9 slots the phone resends. The laptop freezes at <code>13</code>."),
                    f(["31", "13", "next in line"], ["-", "-", "gets ACK"], { 1: "done", "0,2": "cmp" }, "ACK", "is-done", "<b>Conclusion.</b> Random waits spread the senders out, a freeze keeps their place, and a doubled window follows a failure."),
                ];
            },
        };

        VIZ["t29-q-aggregate"] = {
            title: "Where the time of one turn goes",
            legend: [["lg-cmp", "fixed cost"], ["lg-act", "data bits"], ["lg-done", "result"]],
            options: [{ value: "one", label: "1 packet per turn" }, { value: "many", label: "32 packets per turn" }],
            build(opt = "one") {
                const many = opt === "many";
                const parts = [["DIFS", 34], ["backoff", 67.5], ["preamble", 40], ["data", many ? 443.1 : 13.8], ["SIFS", 16], ["ACK", 30]];
                const total = many ? 630.6 : 201.3;
                const show = (n, extra) => stackHTML(
                    tableHTML("One turn", ["Part", "Time (µs)"], parts.slice(0, n).map(([a, b]) => [a, String(b)]), n ? { [n - 1]: parts[n - 1][0] === "data" ? "act" : "cmp" } : {}),
                    rowHTML("Sum", [{ t: parts.slice(0, n).reduce((s, p) => s + p[1], 0).toFixed(1) + " µs", c: n === 6 ? "is-done" : "is-cmp" }]),
                    extra ? rowHTML("Goodput", [{ t: extra, c: "is-done" }]) : "");
                const frames = [{ stage: show(0), note: many ? "One turn now carries <code>32</code> packets." : "One turn carries one packet of <code>12,000</code> bits." }];
                const notes = ["First the quiet time, DIFS.", "Then the average random wait.", "The radio preamble, an assumed figure.", many ? "The data: <code>443.1</code> µs for 384,000 bits." : "The data itself takes only <code>13.8</code> µs.", "The short gap before the answer.", "The ACK ends the turn."];
                notes.forEach((t, i) => frames.push({ stage: show(i + 1), note: t }));
                frames.push({ stage: show(6, many ? "608.9 Mbps of 866.7" : "59.6 Mbps of 866.7"), note: "<b>Conclusion.</b> " + (many ? "The fixed cost of <code>187.5</code> µs is paid once for 32 packets." : "Of <code>" + total + "</code> µs, only <code>13.8</code> carry your data.") });
                return frames;
            },
        };

        VIZ["t29-q-hidden"] = {
            title: "Two stations that cannot hear each other",
            legend: [["lg-act", "this step"], ["lg-out", "collision or lost"], ["lg-done", "delivered"]],
            options: [{ value: "no", label: "Without RTS/CTS" }, { value: "yes", label: "With RTS/CTS" }],
            build(opt = "no") {
                const actors = ["Laptop", "Access point", "Office PC"];
                if (opt === "no") return lanesFrames(actors, [
                    { state: { Laptop: "has data", "Office PC": "has data" }, note: "A brick wall stands between the laptop and the office PC." },
                    { at: "Laptop", t: "hears quiet", k: "cmp", keep: true, note: "The laptop listens and hears nothing." },
                    { from: "Laptop", to: "Access point", t: "long data frame", state: { Laptop: "sending" }, note: "It starts a long frame." },
                    { at: "Office PC", t: "hears quiet", k: "cmp", keep: true, note: "The PC cannot hear the laptop, so the channel seems free to it." },
                    { from: "Office PC", to: "Access point", t: "long data frame", lost: true, state: { "Office PC": "sending", "Access point": "garbled" }, note: "Its frame arrives on top of the laptop's frame." },
                    { at: "Access point", t: "neither readable", k: "out", keep: true, note: "The AP cannot decode the mix and sends no ACK." },
                    { hl: { Laptop: "out", "Office PC": "out" }, state: { Laptop: "retries", "Office PC": "retries" }, note: "<b>Conclusion.</b> Both long frames are wasted and must be sent again." },
                ]);
                return lanesFrames(actors, [
                    { state: { Laptop: "has data", "Office PC": "has data" }, note: "Same wall, but large frames now ask first." },
                    { from: "Laptop", to: "Access point", t: "RTS", state: { Laptop: "asking" }, note: "The laptop sends a short request with the time it needs." },
                    { from: "Access point", to: "Laptop", t: "CTS", k: "done", note: "The AP clears it." },
                    { from: "Access point", to: "Office PC", t: "CTS heard", dash: true, note: "The office PC hears the AP, so it hears this clearance too." },
                    { at: "Office PC", t: "NAV: wait", k: "cmp", keep: true, state: { "Office PC": "holding" }, note: "It sets its NAV and stays quiet for the stated time." },
                    { from: "Laptop", to: "Access point", t: "long data frame", state: { Laptop: "sending" }, note: "The long frame has the channel to itself." },
                    { from: "Access point", to: "Laptop", t: "ACK", k: "done", state: { Laptop: "delivered" }, note: "It is confirmed." },
                    { from: "Office PC", to: "Access point", t: "RTS", state: { "Office PC": "its turn" }, note: "<b>Conclusion.</b> A short frame can still collide, but the long ones are protected." },
                ]);
            },
        };
    }

    /* ---- 30. Wi-Fi Security and Roaming */
    {
        VIZ["t30-four-way"] = {
            title: "The 4-way handshake, right and wrong passphrase",
            legend: [["lg-act", "this step"], ["lg-out", "fails"], ["lg-done", "keys in place"]],
            options: [{ value: "good", label: "Right passphrase" }, { value: "bad", label: "Wrong passphrase" }],
            build(opt = "good") {
                const actors = [{ id: "c", t: "Laptop" }, { id: "a", t: "Access point" }];
                const start = [
                    { state: { c: "has PMK", a: "has PMK" }, note: "Both sides made a PMK from their passphrase and the SSID. No key for this connection exists yet." },
                    { from: "a", to: "c", t: "1: ANonce", note: "The AP sends a fresh random number, <b>ANonce</b>." },
                    { at: "c", t: "makes SNonce, PTK", k: "cmp", keep: true, state: { c: "has PTK" }, note: "The laptop picks <b>SNonce</b> and computes the PTK from PMK, both nonces and both MAC addresses." },
                ];
                if (opt === "bad") return lanesFrames(actors, [
                    ...start,
                    { from: "c", to: "a", t: "2: SNonce + MIC", note: "The laptop signs message 2 with its key. Its passphrase has a typo, so the key differs." },
                    { at: "a", t: "computes its PTK", k: "cmp", keep: true, state: { a: "has PTK" }, note: "The AP computes the PTK from <b>its own</b> PMK." },
                    { at: "a", t: "MIC does not match", k: "out", keep: true, state: { a: "refuses" }, note: "The check value is wrong. The AP does not send message 3." },
                    { hl: { c: "out", a: "out" }, state: { c: "not joined" }, note: "<b>Conclusion.</b> A wrong passphrase shows up as a failed MIC, and the passphrase itself never crossed the air." },
                ]);
                return lanesFrames(actors, [
                    ...start,
                    { from: "c", to: "a", t: "2: SNonce + MIC", note: "The laptop sends SNonce, signed with a part of the PTK." },
                    { at: "a", t: "PTK, MIC matches", k: "done", keep: true, state: { a: "has PTK" }, note: "The AP computes the same PTK. The matching MIC proves the laptop knows the PMK." },
                    { from: "a", to: "c", t: "3: group key + MIC", note: "The AP sends the group key, encrypted and signed. Its MIC proves the AP knows the PMK too." },
                    { at: "c", t: "installs keys", k: "done", keep: true, state: { c: "keys ready" }, note: "The laptop installs the keys, once. Reinstalling them was the KRACK flaw." },
                    { from: "c", to: "a", t: "4: confirm", k: "done", state: { a: "keys ready" }, note: "The laptop confirms." },
                    { hl: { c: "done", a: "done" }, state: { c: "sending data", a: "sending data" }, note: "<b>Conclusion.</b> Four messages gave both sides a fresh key and proved that both hold the passphrase." },
                ]);
            },
        };

        VIZ["t30-q-guess"] = {
            title: "Time to try every choice at 100,000 guesses a second",
            legend: [["lg-act", "new"], ["lg-out", "falls quickly"], ["lg-done", "holds"]],
            build() {
                const cols = ["Passphrase method", "Choices", "Time for all"];
                const p = ["Word, year, symbol", "50 million", "500 s"];
                const l = ["8 random letters", "about 209 billion", "about 24 days"];
                const w = ["5 random words", "about 2.84 × 10^19", "about 9 million years"];
                const t = (rows, marks) => tableHTML("Guessing from a recorded handshake", cols, rows, marks);
                return [
                    { stage: t([], {}), note: "Each row is one way to make a passphrase. The rate is assumed for the sum." },
                    { stage: t([p], { 0: "act" }), note: "<code>Bicycle2026!</code> follows a pattern: word, year, symbol." },
                    { stage: t([p], { 0: "out" }), note: "All 50 million choices take <code>500</code> seconds." },
                    { stage: t([p, l], { 0: "out", 1: "act" }), note: "Eight random letters give <code>26^8</code> choices: about 24 days." },
                    { stage: t([p, l, w], { 0: "out", 2: "act" }), note: "Five random words give <code>7,776^5</code> choices." },
                    { stage: t([p, l, w], { 0: "out", 2: "done" }), note: "<b>Conclusion.</b> The number of possible choices protects you, not the look of the password." },
                ];
            },
        };

        VIZ["t30-q-isolation"] = {
            title: "Guest to guest: where can it be stopped?",
            legend: [["lg-act", "frame here"], ["lg-out", "dropped"], ["lg-done", "stopped"]],
            options: [{ value: "rule", label: "Router rule" }, { value: "iso", label: "Isolation at the AP" }],
            build(opt = "rule") {
                const net = {
                    W: 680, H: 260,
                    nodes: {
                        d: { x: 100, y: 60, t: "Dora", s: ".100", type: "host" },
                        g: { x: 100, y: 190, t: "Guest", s: ".101", type: "host" },
                        ap: { x: 340, y: 125, t: "AP", type: "ap" },
                        r: { x: 570, y: 125, t: "Router", s: "firewall", type: "router" },
                    },
                    links: [["d", "ap"], ["ap", "g"], ["ap", "r", "uplink"]],
                };
                const head = [
                    { n: { d: "act" }, pk: { at: "d", t: "to .101" }, note: "Dora sends a frame to <code>192.168.20.101</code>, in her own subnet." },
                    { n: { ap: "act" }, l: { "d-ap": "act" }, pk: { on: "d-ap", t: "frame" }, note: "The frame travels by radio to the AP." },
                ];
                if (opt === "rule") return topoFrames(net, [
                    ...head,
                    { n: { g: "act" }, l: { "ap-g": "act" }, pk: { on: "ap-g", t: "frame" }, note: "The AP passes it straight to the other guest." },
                    { n: { g: "act" }, pk: { at: "g", t: "received" }, note: "The other guest receives it. The two devices can talk in both directions." },
                    { n: { g: "done", r: "cmp" }, s: { r: "rule: 0 hits" }, pk: { at: "g", t: "delivered" }, note: "The router's new rule never matched: no frame reached it." },
                    { n: { r: "out", g: "done" }, s: { r: "rule: 0 hits" }, note: "<b>Conclusion.</b> A router rule cannot filter traffic inside one subnet that the AP forwards." },
                ]);
                return topoFrames(net, [
                    ...head,
                    { n: { ap: "act" }, l: { "ap-g": "out" }, pk: { at: "ap", t: "isolated", k: "out" }, note: "Both client ports are isolated, so the AP does not pass the frame on." },
                    { n: { d: "cmp" }, s: { d: "no reply" }, l: { "ap-g": "out" }, note: "Dora gets no ARP reply, so her ping has nowhere to go." },
                    { n: { ap: "done", g: "ghost" }, l: { "ap-g": "out", "ap-r": "done" }, pk: { on: "ap-r", t: "Internet ok", k: "done" }, note: "Traffic to the router and the Internet still passes." },
                    { n: { ap: "done" }, l: { "ap-g": "out", "ap-r": "done" }, note: "<b>Conclusion.</b> Isolation belongs on the device that forwards the frame: here, the AP." },
                ]);
            },
        };

        VIZ["t30-q-sticky"] = {
            title: "Signal along the walk to the back bench",
            legend: [["lg-act", "front AP"], ["lg-cmp", "back AP"], ["lg-out", "weak"]],
            build() {
                const front = [[0, 48], [1, 38], [2, 30], [3, 22]], back = [[0, 20], [1, 28], [2, 36], [3, 45]];
                const g = (n, dots) => plotHTML({ xmax: 3, ymax: 60, xt: [[0.3, "front desk"], [2.6, "back bench"]], yt: [[0, "-100"], [20, "-80"], [40, "-60"], [60, "-40"]], xl: "", yl: "signal, dBm",
                    series: [{ pts: front.slice(0, n), k: "act" }, { pts: back.slice(0, n), k: "cmp" }], dots });
                return [
                    { stage: g(1, [[0, 48, "act", "-52 front"]]), note: "At the front desk the phone joins the front AP at <code>-52 dBm</code>. The lines between the two ends are a sketch." },
                    { stage: g(2, []), note: "Bilal walks back. The front signal falls and the back one rises." },
                    { stage: g(3, []), note: "The back AP is now stronger, but the phone has not moved over." },
                    { stage: g(4, [[3, 22, "out", "-78 front"]]), note: "At the bench it still uses the front AP at <code>-78 dBm</code>: only 14 dB above the noise." },
                    { stage: g(4, [[3, 22, "out", "-78 front"], [3, 45, "done", "-55 back"]]), note: "The back AP is heard at <code>-55 dBm</code>: 37 dB above the noise." },
                    { stage: g(4, [[3, 45, "done", "moved"]]), note: "<b>Conclusion.</b> Hints (k, v) and less overlap help the phone move. The phone still decides." },
                ];
            },
        };
    }

    /* ---- 33. Address Planning: VLSM, Aggregation and Special Ranges */
    {
        VIZ["t33-vlsm"] = {
            title: "Placing five groups in 192.168.30.0/24, largest first",
            legend: [["lg-act", "placed now"], ["lg-done", "placed"], ["lg-idle", "free"]],
            build() {
                const groups = [["Bench tools", 40, 41, 64, "/26"], ["Office", 25, 26, 32, "/27"], ["Visitors", 20, 21, 32, "/27"], ["Test rigs", 5, 6, 8, "/29"], ["Router link", 2, 2, 4, "/30"]];
                const show = (n, cur, sized) => {
                    let at = 0, body = rectSVG(10, 30, 640, 40, "", 4) + textSVG(10, 20, ".0", "is-muted") + textSVG(640, 20, ".255", "is-muted");
                    const rows = groups.map(([name, dev, need, size, pre], i) => {
                        const placed = i < n;
                        const row = [name, String(need), i < sized ? pre : "?", placed ? `.${at} to .${at + size - 1}` : ""];
                        if (placed) {
                            body += rectSVG(10 + at * 2.5, 30, size * 2.5 - 1, 40, i === cur ? "is-act" : "is-done", 2);
                            if (size >= 32) body += textSVG(10 + at * 2.5 + size * 1.25, 54, pre, "");
                            at += size;
                        }
                        return row;
                    });
                    body += textSVG(330, 90, `free: ${256 - at} addresses`, "is-muted");
                    const marks = {};
                    if (cur >= 0) marks[cur] = "act";
                    return stackHTML(svgHTML(660, 100, body), tableHTML("Workshop plan", ["Group", "Needs", "Block", "Range"], rows, marks));
                };
                const frames = [{ stage: show(0, -1, 0), note: "One <code>/24</code> and five groups. Needs include the gateway, except on the router link." }];
                const sizeNotes = ["41 plus network and broadcast needs a block of <code>64</code>.", "26 needs a block of <code>32</code>. A <code>/28</code> has only 14 usable.", "21 also needs a block of <code>32</code>.", "6 fits exactly in a <code>/29</code>.", "Two ends fit in a <code>/30</code>. The sizes are now in falling order."];
                sizeNotes.forEach((note, i) => frames.push({ stage: show(0, i, i + 1), note }));
                const placeNotes = ["The largest block goes first, at <code>.0</code>.", "The next free address is <code>.64</code>, a multiple of 32.", "Visitors start at <code>.96</code>, again a multiple of 32.", "<code>.128</code> is a multiple of 8, so no gap appears.", "The link takes <code>.136</code> to <code>.139</code>."];
                placeNotes.forEach((note, i) => frames.push({ stage: show(i + 1, i, 5), note }));
                frames.push({ stage: show(5, -1, 5), note: "<b>Conclusion.</b> All five fit with no holes, and <code>116</code> addresses stay free at the top." });
                return frames;
            },
        };

        VIZ["t33-q-fit"] = {
            title: "Five groups in 10.20.4.0/22: order matters",
            legend: [["lg-act", "placed now"], ["lg-done", "placed"], ["lg-out", "does not fit"]],
            options: [{ value: "order", label: "Request order" }, { value: "large", label: "Largest first" }],
            build(opt = "order") {
                const addr = (o) => `${4 + Math.floor(o / 256)}.${o % 256}`;
                const show = (list, cur, bad) => {
                    let body = rectSVG(10, 30, 640, 40, "", 4) + textSVG(50, 20, "10.20.4.0", "is-muted") + textSVG(595, 20, "10.20.7.255", "is-muted") + rectSVG(330, 74, 1, 8, "", 0) + textSVG(330, 96, "10.20.6.0", "is-muted");
                    list.forEach(([name, start, size], i) => {
                        body += rectSVG(10 + start * 0.625, 30, Math.max(size * 0.625 - 1, 6), 40, i === cur ? "is-act" : "is-done", 2);
                        if (size >= 128) body += textSVG(10 + start * 0.625 + size * 0.3125, 54, name, "");
                    });
                    const rows = list.map(([name, start, size]) => [name, String(size), `.${addr(start)} to .${addr(start + size - 1)}`]);
                    if (bad) rows.push([bad, "128", "no room"]);
                    const marks = {};
                    if (cur >= 0) marks[cur] = "act";
                    if (bad) marks[rows.length - 1] = "out";
                    return stackHTML(svgHTML(660, 110, body), tableHTML("10.20.x.x", ["Group", "Size", "Range"], rows, marks));
                };
                if (opt === "order") {
                    const m = ["mgmt", 0, 16], s = ["staging", 512, 512];
                    return [
                        { stage: show([], -1), note: "1,024 free addresses. Blocks are handed out as requests arrive, moving forward only." },
                        { stage: show([m], 0), note: "Management takes a <code>/28</code> at <code>10.20.4.0</code>." },
                        { stage: show([m, s], 1), note: "Staging needs a <code>/23</code>. The next possible start is <code>10.20.6.0</code>." },
                        { stage: show([m, s], -1), note: "This leaves a hole of <code>496</code> addresses behind." },
                        { stage: show([m, s], -1, "backups"), note: "Backups need 128 addresses, and nothing is left ahead." },
                        { stage: show([m, s], 0, "backups"), note: "<b>Conclusion.</b> One small block at the front pushed the big one to the back." },
                    ];
                }
                const all = [["staging", 0, 512], ["test", 512, 256], ["backups", 768, 128], ["monitor", 896, 64], ["mgmt", 960, 16]];
                const notes = ["Staging, the largest, takes the first half.", "Test takes the next <code>/24</code>.", "Backups take a <code>/25</code> at <code>10.20.7.0</code>.", "Monitoring follows at <code>.7.128</code>.", "Management takes a <code>/28</code> at <code>.7.192</code>."];
                return [{ stage: show([], -1), note: "Sorted by size: 512, 256, 128, 64, 16." }]
                    .concat(all.map((_, i) => ({ stage: show(all.slice(0, i + 1), i), note: notes[i] })))
                    .concat([{ stage: show(all, -1), note: "<b>Conclusion.</b> Everything fits without a hole, and <code>48</code> addresses remain." }]);
            },
        };

        VIZ["t33-q-summary"] = {
            title: "Blocks 192.168.1.0 to 192.168.4.0",
            legend: [["lg-act", "this route"], ["lg-done", "wanted and covered"], ["lg-out", "wrong: extra or missed"]],
            options: [{ value: "exact", label: "Exact routes" }, { value: "one", label: "One prefix" }],
            build(opt = "exact") {
                const nums = [0, 1, 2, 3, 4, 5, 6, 7];
                const show = (marks, routes) => stackHTML(rowHTML("Third number", cellsHTML(nums, marks)), '<div style="height:12px"></div>' + tableHTML("Routes", ["Prefix", "Covers"], routes, {}));
                const want = { 0: "is-dim", 1: "is-window", 2: "is-window", 3: "is-window", 4: "is-window", 5: "is-dim", 6: "is-dim", 7: "is-dim" };
                if (opt === "exact") {
                    const a = ["192.168.1.0/24", "1"], b = ["192.168.2.0/23", "2 and 3"], c = ["192.168.4.0/24", "4"];
                    return [
                        { stage: show(want, []), note: "We want exactly <code>1</code> to <code>4</code>." },
                        { stage: show({ ...want, 1: "is-cmp" }, []), note: "Start at <code>1</code>, the first block. It is odd." },
                        { stage: show({ ...want, 1: "is-active" }, [a]), note: "An odd start allows only a <code>/24</code>." },
                        { stage: show({ ...want, 1: "is-done", 2: "is-active", 3: "is-active" }, [a, b]), note: "<code>2</code> is even, so a <code>/23</code> covers 2 and 3." },
                        { stage: show({ ...want, 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-active" }, [a, b, c]), note: "A <code>/22</code> at 4 would reach 7. Take a <code>/24</code>." },
                        { stage: show({ ...want, 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }, [a, b, c]), note: "<b>Conclusion.</b> Three routes, nothing extra." },
                    ];
                }
                return [
                    { stage: show(want, []), note: "We want exactly <code>1</code> to <code>4</code>." },
                    { stage: show({ ...want, 1: "is-cmp", 4: "is-cmp" }, []), note: "Four blocks suggests a <code>/22</code>. Check where a <code>/22</code> may start: 0 or 4." },
                    { stage: show({ 0: "is-out", 1: "is-active", 2: "is-active", 3: "is-active", 4: "is-out" }, [["192.168.0.0/22", "0 to 3"]]), note: "A <code>/22</code> starting at 0 adds 0 and misses 4." },
                    { stage: show({ 1: "is-out", 2: "is-out", 3: "is-out", 4: "is-active", 5: "is-out", 6: "is-out", 7: "is-out" }, [["192.168.4.0/22", "4 to 7"]]), note: "The other <code>/22</code> misses 1, 2 and 3." },
                    { stage: show({ 0: "is-out", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-out", 6: "is-out", 7: "is-out" }, [["192.168.0.0/21", "0 to 7"]]), note: "A <code>/21</code> covers all four, plus four blocks you do not have." },
                    { stage: show({ 0: "is-cmp", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-cmp", 6: "is-cmp", 7: "is-cmp" }, [["192.168.0.0/21", "0 to 7"], ["discard", "0, 5, 6, 7"]]), note: "<b>Conclusion.</b> One route is possible if the extra space is free and discarded." },
                ];
            },
        };

        VIZ["t33-q-loop"] = {
            title: "A packet for 10.20.9.9, with and without a discard route",
            legend: [["lg-act", "has the packet"], ["lg-out", "dropped or refused"]],
            options: [{ value: "loop", label: "Default route only" }, { value: "fix", label: "With discard route" }],
            build(opt = "loop") {
                const net = {
                    W: 680, H: 200,
                    nodes: {
                        pc: { x: 70, y: 70, t: "PC", s: "198.51.100.10", type: "host" },
                        up: { x: 260, y: 70, t: "up", s: "/16 → site", type: "router" },
                        site: { x: 480, y: 70, t: "site", s: "default → up", type: "router" },
                        srv: { x: 610, y: 160, t: "Server", s: "10.20.1.11", type: "server" },
                    },
                    links: [["pc", "up"], ["up", "site"], ["site", "srv"]],
                };
                const fwd = (f, ttl, note, s) => ({ n: f < 0.5 ? { up: "act" } : { site: "act" }, l: { "up-site": "act" }, s, pk: { on: "up-site", f, t: `TTL ${ttl}`, k: "act" }, note });
                const start = { n: { pc: "act" }, pk: { at: "pc", t: "TTL 6" }, note: "The PC sends a ping to <code>10.20.9.9</code> with TTL <code>6</code>." };
                if (opt === "loop") return topoFrames(net, [
                    start,
                    fwd(0.65, 5, "<code>up</code> matches its <code>/16</code> and sends it to <code>site</code>. TTL is 5."),
                    fwd(0.35, 4, "<code>site</code> only has its default, so it sends it back. TTL is 4."),
                    fwd(0.65, 3, "<code>up</code> matches the <code>/16</code> again. TTL is 3."),
                    fwd(0.35, 2, "Back once more. TTL is 2."),
                    fwd(0.65, 1, "It arrives at <code>site</code> with TTL 1."),
                    { n: { site: "out" }, pk: { at: "site", t: "TTL 0", k: "out" }, note: "<code>site</code> drops it and sends <b>Time to live exceeded</b>." },
                    { n: { site: "out", pc: "cmp" }, pk: { at: "pc", t: "TTL exceeded", k: "out" }, note: "<b>Conclusion.</b> The packet crossed the same cable five times and reached nothing." },
                ]);
                const s = { site: "discard /16" };
                return topoFrames(net, [
                    { ...start, s },
                    fwd(0.65, 5, "<code>up</code> sends it to <code>site</code> as before.", s),
                    { n: { site: "act" }, s, pk: { at: "site", t: "TTL 5", k: "act" }, note: "<code>site</code> looks up <code>10.20.9.9</code> in its table." },
                    { n: { site: "out" }, s, pk: { at: "site", t: "refused", k: "out" }, note: "The <code>unreachable 10.20.0.0/16</code> route matches before the default." },
                    { n: { pc: "act" }, s, pk: { at: "pc", t: "unreachable", k: "out" }, note: "The PC gets <b>Destination Host Unreachable</b> at once." },
                    { n: { site: "act", srv: "done" }, l: { "site-srv": "done" }, s, pk: { at: "srv", t: "10.20.1.11", k: "done" }, note: "<b>Conclusion.</b> The longer <code>/24</code> still wins for real servers." },
                ]);
            },
        };
    }

    /* ---- 37. IPv6 Addressing and Header in Depth */
    {
        VIZ["t37-pmtu"] = {
            title: "Too big for one link: who cuts the packet?",
            legend: [["lg-act", "this step"], ["lg-out", "dropped"], ["lg-done", "delivered"]],
            build() {
                const net = {
                    W: 680, H: 200,
                    nodes: {
                        pc: { x: 70, y: 80, t: "Laptop", s: "sender", type: "host" },
                        sh: { x: 240, y: 80, t: "Shop", type: "router" },
                        isp: { x: 420, y: 80, t: "ISP", type: "router" },
                        web: { x: 600, y: 80, t: "Server", s: "receiver", type: "server" },
                    },
                    links: [["pc", "sh", "1500"], ["sh", "isp", "1500"], ["isp", "web", "1400"]],
                };
                const cap = (t) => [[340, 180, t]];
                return topoFrames(net, [
                    { n: { pc: "act" }, caps: cap("2008 bytes to send; link MTUs shown on the lines"), note: "The laptop has a UDP datagram of <code>2008</code> bytes. Suppose the last link carries only <code>1400</code>." },
                    { n: { pc: "act" }, pk: { at: "pc", t: "1448 | 560" }, caps: cap("cut for the first link: MTU 1500"), note: "It only knows its own link (1500), so it cuts the data into <code>1448</code> and <code>560</code> bytes." },
                    { l: { "pc-sh": "act" }, pk: { on: "pc-sh", t: "1496 B" }, caps: cap("fragment 1 = 40 + 8 + 1448"), note: "Fragment 1 is a <code>1496</code>-byte packet and fits." },
                    { l: { "sh-isp": "act" }, pk: { on: "sh-isp", t: "1496 B" }, caps: cap("fragment 1 moves on"), note: "The shop router forwards it unchanged." },
                    { n: { isp: "out" }, l: { "isp-web": "out" }, pk: { at: "isp", t: "1496 > 1400", k: "out" }, caps: cap("dropped, not cut"), note: "NorthLine's router may not cut it. It drops the packet." },
                    { n: { isp: "act" }, l: { "sh-isp": "act" }, pk: { on: "sh-isp", f: 0.5, t: "Too Big" }, caps: cap("ICMPv6 type 2, MTU 1400"), note: "It sends <code>Packet Too Big</code> with MTU <code>1400</code> back to the source." },
                    { n: { pc: "act" }, s: { pc: "path MTU 1400" }, caps: cap("remembered for this destination"), note: "The laptop notes that the path MTU to this server is <code>1400</code>." },
                    { n: { pc: "act" }, s: { pc: "path MTU 1400" }, pk: { at: "pc", t: "1352 | 656" }, caps: cap("1400 - 48 = 1352, already a multiple of 8"), note: "UDP does not resend. When the program sends again, the laptop cuts <code>1352 + 656</code>." },
                    { l: { "sh-isp": "act" }, s: { pc: "path MTU 1400" }, pk: { on: "sh-isp", t: "1400 B" }, caps: cap("fragment 1: 40 + 8 + 1352 = 1400"), note: "The new first fragment is exactly <code>1400</code> bytes." },
                    { l: { "isp-web": "done" }, s: { pc: "path MTU 1400" }, pk: { on: "isp-web", t: "1400 B", k: "done" }, caps: cap("fits the narrow link"), note: "It now fits the narrow link." },
                    { n: { web: "done" }, l: { "isp-web": "done" }, s: { pc: "path MTU 1400", web: "2008 bytes" }, pk: { at: "web", t: "rejoined", k: "done" }, caps: cap("the second fragment, 704 bytes, has arrived too"), note: "<b>Conclusion.</b> Only the sender cuts and only the receiver joins. The router just reports the size." },
                ]);
            },
        };

        VIZ["t37-q-canonical"] = {
            title: "To the canonical form",
            legend: [["lg-act", "working on"], ["lg-done", "result"], ["lg-cmp", "compared"]],
            options: [{ value: "a", label: "A" }, { value: "b", label: "B" }, { value: "c", label: "C" }, { value: "d", label: "D and E" }],
            build(opt = "a") {
                const show = (label, list, marks = {}) => rowHTML(label, chipsHTML(list, marks));
                const all = (ids, s) => Object.fromEntries(ids.map((i) => [i, s]));
                if (opt === "d") {
                    const d = ["2001", "db8", "a", "0030"], e = ["2001", "db8", "a", "3"];
                    const full = ["2001", "0db8", "000a", "0003"];
                    return [
                        { stage: stackHTML(show("D", d), show("E", e)), note: "The first four groups of each prefix: that is the 64 bits." },
                        { stage: stackHTML(show("D", d, { 3: "is-act" }), show("E", e, { 3: "is-act" })), note: "Only the fourth group differs in spelling." },
                        { stage: stackHTML(show("D full", ["2001", "0db8", "000a", "0030"], { 3: "is-cmp" }), show("E full", full)), note: "Padded to four digits, E's group is <code>0003</code>." },
                        { stage: stackHTML(show("D full", ["2001", "0db8", "000a", "0030"], { 3: "is-cmp" }), show("E full", full, { 3: "is-cmp" })), note: "<code>0030</code> is 48. <code>0003</code> is 3." },
                        { stage: stackHTML(show("D", ["2001", "db8", "a", "30"], { 3: "is-cmp" }), show("E", e, { 3: "is-cmp" })), note: "In short form they are <code>30</code> and <code>3</code>." },
                        { stage: stackHTML(show("D", ["2001", "db8", "a", "30"], { 3: "is-done" }), show("E", e, { 3: "is-done" })), note: "<b>Conclusion.</b> Two different networks: only leading zeros may be dropped." },
                    ];
                }
                const d = {
                    a: { s: ["2001", "0DB8", "0000", "0000", "0008", "0800", "200C", "417A"], c: ["2001", "db8", "0", "0", "8", "800", "200c", "417a"], run: [2, 3], out: ["2001", "db8", "::", "8", "800", "200c", "417a"], at: 2, t: "2001:db8::8:800:200c:417a", n: "Two zero groups sit together." },
                    b: { s: ["2001", "0000", "0000", "0001", "0000", "0000", "0000", "0001"], c: ["2001", "0", "0", "1", "0", "0", "0", "1"], run: [4, 5, 6], out: ["2001", "0", "0", "1", "::", "1"], at: 4, t: "2001:0:0:1::1", n: "The run of <code>3</code> beats the run of <code>2</code>." },
                    c: { s: ["2001", "db8", "::", "1", "1", "1", "1", "1"], c: ["2001", "db8", "0", "1", "1", "1", "1", "1"], run: [2], out: ["2001", "db8", "0", "1", "1", "1", "1", "1"], at: 2, t: "2001:db8:0:1:1:1:1:1", n: "Only <code>1</code> zero group, so <code>::</code> is not allowed." },
                }[opt];
                const given = show("Given", d.s), clean = show("8 groups", d.c);
                return [
                    { stage: given, note: opt === "c" ? "Seven groups are visible, and a <code>::</code>." : "Eight groups, as written." },
                    { stage: show("Given", d.s, opt === "c" ? { 2: "is-act" } : all([1, 2], "is-act")), note: opt === "c" ? "<code>::</code> hides <code>8 − 7 = 1</code> group." : "Look for leading zeros and capital letters." },
                    { stage: stackHTML(given, clean), note: "Eight groups, lower case, no leading zeros." },
                    { stage: stackHTML(given, show("8 groups", d.c, all(d.run, "is-cmp"))), note: d.n },
                    { stage: stackHTML(given, clean, show("Result", d.out, { [d.at]: "is-act" })), note: opt === "c" ? "The zero group is written <code>0</code>." : "That run becomes <code>::</code>." },
                    { stage: stackHTML(given, clean, show("Result", d.out, all(d.out.map((x, i) => i), "is-done"))), note: `<b>Conclusion.</b> Canonical: <code>${d.t}</code>.` },
                ];
            },
        };

        VIZ["t37-q-blackhole"] = {
            title: "The message that never reaches the laptop",
            legend: [["lg-act", "this step"], ["lg-out", "dropped"], ["lg-done", "works"]],
            options: [{ value: "bad", label: "Firewall drops it" }, { value: "good", label: "Rule fixed" }],
            build(opt = "bad") {
                const actors = [{ id: "L", t: "Laptop" }, { id: "F", t: "Shop router" }, { id: "I", t: "NorthLine" }, { id: "W", t: "Web server" }];
                const start = [
                    { note: "Asha starts an upload. One link beyond NorthLine's router carries only <code>1400</code> bytes." },
                    { from: "L", to: "I", t: "1500-byte packet", note: "The laptop sends a full packet. It passes the shop router." },
                    { at: "I", t: "1500 > 1400: drop", k: "out", note: "NorthLine's router cannot forward it." },
                ];
                if (opt === "good") return lanesFrames(actors, [...start,
                    { from: "I", to: "F", t: "Too Big: 1400", note: "It reports the size." },
                    { from: "F", to: "L", t: "Too Big: 1400", note: "The fixed rule lets the message through." },
                    { at: "L", t: "path MTU = 1400", state: { L: "knows 1400" }, note: "The laptop lowers its path MTU." },
                    { from: "L", to: "W", t: "1400-byte packet", k: "done", note: "The data is sent again in smaller segments of <code>1340</code> bytes." },
                    { from: "W", to: "L", t: "acknowledged", k: "done", note: "<b>Conclusion.</b> One allowed message type fixes the upload." },
                ]);
                return lanesFrames(actors, [...start,
                    { from: "I", to: "F", t: "Too Big: 1400", note: "It reports the size to the laptop." },
                    { at: "F", t: "rule drops ICMPv6", k: "out", state: { F: "blocks ICMPv6" }, note: "The shop's firewall throws the report away." },
                    { from: "L", to: "I", t: "1500 again", k: "cmp", note: "No answer and no report: TCP resends the same size." },
                    { at: "I", t: "drop again", k: "out", note: "It is dropped again." },
                    { hl: { L: "out", F: "out" }, state: { L: "upload hangs" }, note: "<b>Conclusion.</b> Small exchanges work, large packets vanish without a word to the sender." },
                ]);
            },
        };

        VIZ["t37-q-source"] = {
            title: "Crossing out source addresses",
            legend: [["lg-act", "rule applied"], ["lg-done", "chosen"], ["lg-out", "removed"]],
            options: [{ value: "x", label: "To the web server" }, { value: "y", label: "To the router" }, { value: "z", label: "To the ULA server" }],
            build(opt = "x") {
                const cols = ["Source", "Scope", "Label"];
                const rows = [["a fe80::…5337", "link", "1"], ["b 2001:db8:a:…5337", "global", "1"], ["c 2001:db8:a:…6f15", "global", "1"], ["d fd30:…5337", "global", "13"]];
                const to = { x: "To X = 2001:db8:10::10 (global, label 1)", y: "To Y = fe80::…5301 (link-local)", z: "To Z = fd30:…::50 (ULA, label 13)" }[opt];
                const f = (marks, note) => ({ stage: stackHTML(rowHTML("Goal", [{ t: to, c: "is-cmp" }]), tableHTML("Candidates", cols, rows, marks)), note });
                const start = f({}, "Four candidates. The temporary one is <code>c</code>.");
                const scope = f({ "0,1": "act", "1,1": "act", "2,1": "act", "3,1": "act" }, "Rule: matching scope. Compare each scope with the destination's.");
                if (opt === "y") return [start, scope,
                    f({ 0: "act" }, "<code>a</code> has link scope, the same as the destination."),
                    f({ 1: "out" }, "<code>b</code> is wider than needed, so <code>a</code> beats it."),
                    f({ 1: "out", 2: "out", 3: "out" }, "The same happens to <code>c</code> and <code>d</code>."),
                    f({ 0: "done", 1: "out", 2: "out", 3: "out" }, "<b>Conclusion.</b> The laptop uses <code>a</code>."),
                ];
                const noLink = f({ 0: "out" }, "The destination is wider than one link, so <code>a</code> goes.");
                const label = f({ 0: "out", "1,2": "act", "2,2": "act", "3,2": "act" }, "Rule: matching label.");
                if (opt === "z") return [start, scope, noLink, label,
                    f({ 0: "out", 1: "out", 2: "out" }, "Only <code>d</code> has label 13, like Z."),
                    f({ 0: "out", 1: "out", 2: "out", 3: "done" }, "<b>Conclusion.</b> The laptop uses <code>d</code>, its unique local address."),
                ];
                return [start, scope, noLink, label,
                    f({ 0: "out", 3: "out" }, "<code>d</code> has label 13, the destination label 1. It goes."),
                    f({ 0: "out", 1: "act", 2: "act", 3: "out" }, "Rule: prefer a temporary address."),
                    f({ 0: "out", 1: "out", 2: "done", 3: "out" }, "<b>Conclusion.</b> The laptop uses the temporary address <code>c</code>."),
                ];
            },
        };
    }

    /* ---- 39. Running IPv4 and IPv6 Together */
    {
        VIZ["t39-nat64"] = {
            title: "An IPv6-only phone reaches an IPv4-only server",
            legend: [["lg-act", "working now"], ["lg-done", "complete"], ["lg-out", "cannot work"]],
            options: [{ value: "name", label: "By name (DNS64)" }, { value: "literal", label: "IPv4 literal (CLAT)" }],
            build(opt = "name") {
                const net = {
                    W: 680, H: 250,
                    nodes: {
                        dns: { x: 340, y: 40, t: "Resolver", s: "DNS64", type: "server" },
                        ph: { x: 70, y: 160, t: "Phone", s: "IPv6 only", type: "host" },
                        nat: { x: 340, y: 160, t: "NAT64", type: "router" },
                        api: { x: 600, y: 160, t: "api server", s: "203.0.113.20", type: "server" },
                    },
                    links: [["ph", "nat", "IPv6"], ["nat", "api", "IPv4"], ["ph", "dns"]],
                };
                if (opt === "name") return topoFrames(net, [
                    { n: { ph: "act" }, note: "The phone has no IPv4 address. It wants <code>api.lanterncycles.example</code>." },
                    { n: { dns: "act" }, l: { "ph-dns": "act" }, pk: { on: "ph-dns", f: 0.5, t: "AAAA?" }, note: "It asks the resolver for an <code>AAAA</code> record." },
                    { n: { dns: "cmp" }, pk: { at: "dns", t: "A only", k: "cmp" }, note: "The name has only an <code>A</code> record: <code>203.0.113.20</code>." },
                    { n: { dns: "act" }, s: { dns: "64:ff9b::cb00:7114" }, note: "DNS64 puts the 32 address bits behind the prefix <code>64:ff9b::/96</code>." },
                    { n: { ph: "act" }, l: { "ph-dns": "act" }, pk: { on: "ph-dns", f: 0.5, t: "AAAA" }, note: "The phone gets <code>64:ff9b::cb00:7114</code> and thinks it is an ordinary address." },
                    { n: { nat: "act" }, l: { "ph-nat": "act" }, pk: { on: "ph-nat", f: 0.5, t: "SYN v6" }, note: "It sends an IPv6 SYN. The network routes <code>64:ff9b::/96</code> to the NAT64." },
                    { n: { nat: "act" }, s: { nat: "writes table entry" }, pk: { at: "nat", t: "translate" }, note: "NAT64 reads the last 32 bits, picks a public IPv4 address and port, and remembers the pair." },
                    { n: { api: "act" }, l: { "nat-api": "act" }, s: { nat: "entry stored" }, pk: { on: "nat-api", f: 0.5, t: "SYN v4" }, note: "An IPv4 SYN goes to <code>203.0.113.20</code>." },
                    { n: { api: "done" }, l: { "nat-api": "done", "ph-nat": "done" }, s: { nat: "entry stored" }, pk: { on: "ph-nat", f: 0.5, t: "SYN-ACK", k: "done" }, note: "The reply is translated back to IPv6." },
                    { n: { ph: "done", nat: "done", api: "done" }, note: "<b>Conclusion.</b> The phone used only IPv6, the server only IPv4." },
                ]);
                return topoFrames(net, [
                    { n: { ph: "act" }, note: "An app on the phone connects to the typed address <code>203.0.113.20</code>." },
                    { n: { dns: "out" }, l: { "ph-dns": "out" }, note: "No name is looked up, so DNS64 has no chance to help." },
                    { n: { ph: "act" }, s: { ph: "CLAT inside" }, pk: { at: "ph", t: "IPv4 packet" }, note: "The CLAT on the phone gives the app a private IPv4 address and takes its packet." },
                    { n: { ph: "act" }, s: { ph: "CLAT inside" }, pk: { at: "ph", t: "to 64:ff9b::…" }, note: "The CLAT turns it into an IPv6 packet to <code>64:ff9b::cb00:7114</code>. This is computed, with no table." },
                    { n: { nat: "act" }, l: { "ph-nat": "act" }, s: { ph: "CLAT inside" }, pk: { on: "ph-nat", f: 0.5, t: "IPv6" }, note: "The packet crosses the IPv6-only network." },
                    { n: { nat: "act" }, s: { nat: "stateful PLAT" }, pk: { at: "nat", t: "translate" }, note: "The provider's translator (PLAT) stores an entry and turns it back into IPv4." },
                    { n: { api: "act" }, l: { "nat-api": "act" }, s: { nat: "stateful PLAT" }, pk: { on: "nat-api", f: 0.5, t: "IPv4" }, note: "The server receives ordinary IPv4." },
                    { n: { ph: "done", nat: "done", api: "done" }, l: { "ph-nat": "done", "nat-api": "done" }, note: "<b>Conclusion.</b> CLAT plus NAT64 is 464XLAT: IPv4-only apps work over IPv6-only networks." },
                ]);
            },
        };

        VIZ["t39-q-eyeballs"] = {
            title: "A broken IPv6 path, with and without racing",
            legend: [["lg-act", "this step"], ["lg-out", "lost"], ["lg-done", "connected"]],
            options: [{ value: "race", label: "Happy Eyeballs" }, { value: "serial", label: "One after another" }],
            build(opt = "race") {
                const actors = ["Laptop", "IPv6 path", "IPv4 path"];
                if (opt === "serial") return lanesFrames(actors, [
                    { at: "Laptop", t: "AAAA answer", time: "30 ms", note: "Both addresses are known. IPv6 goes first." },
                    { from: "Laptop", to: "IPv6 path", t: "SYN", lost: true, time: "30 ms", note: "The SYN vanishes. No error returns." },
                    { at: "Laptop", t: "waits, resends", k: "cmp", time: "…", note: "The program only waits while TCP repeats the SYN." },
                    { at: "Laptop", t: "gives up", k: "out", time: "≈131 s", note: "Linux gives up after about <code>131</code> seconds." },
                    { from: "Laptop", to: "IPv4 path", t: "SYN", time: "≈131 s", note: "Only now is IPv4 tried." },
                    { from: "IPv4 path", to: "Laptop", t: "SYN-ACK", k: "done", time: "≈131 s", note: "<b>Conclusion.</b> The connection opens after about <code>131 s</code>." },
                ]);
                return lanesFrames(actors, [
                    { at: "Laptop", t: "A answer", time: "10 ms", note: "The <code>A</code> answer is first. Wait up to <code>50 ms</code> for <code>AAAA</code>." },
                    { at: "Laptop", t: "AAAA answer", time: "30 ms", note: "The <code>AAAA</code> answer arrives in time." },
                    { from: "Laptop", to: "IPv6 path", t: "SYN", lost: true, time: "30 ms", note: "IPv6 gets the head start. The SYN vanishes." },
                    { at: "Laptop", t: "delay over", k: "cmp", time: "280 ms", note: "No reply after <code>250 ms</code>." },
                    { from: "Laptop", to: "IPv4 path", t: "SYN", time: "280 ms", note: "IPv4 starts while IPv6 is still open." },
                    { from: "IPv4 path", to: "Laptop", t: "SYN-ACK", k: "done", time: "304 ms", note: "The reply takes one round trip of <code>24 ms</code>." },
                    { at: "Laptop", t: "cancel IPv6", k: "done", time: "304 ms", note: "<b>Conclusion.</b> The user waits <code>304 ms</code>." },
                ]);
            },
        };

        VIZ["t39-q-cache"] = {
            title: "A remembered empty answer",
            legend: [["lg-act", "this step"], ["lg-done", "fixed"], ["lg-out", "stale answer"]],
            build() {
                const actors = ["Laptop", { id: "R", t: "Shop router" }, { id: "D", t: "Resolver" }];
                return lanesFrames(actors, [
                    { from: "Laptop", to: "R", t: "AAAA api?", note: "Before the change, the laptop asked once." },
                    { from: "R", to: "D", t: "AAAA api?", note: "The router forwards the question." },
                    { from: "D", to: "R", t: "no AAAA, TTL 300", k: "cmp", note: "DNS64 is off, so the answer is empty. The router remembers it." },
                    { at: "D", t: "DNS64 switched on", note: "Chen changes the resolver." },
                    { from: "Laptop", to: "R", t: "AAAA api?", note: "The laptop asks again." },
                    { from: "R", to: "Laptop", t: "no AAAA, TTL 279", k: "out", note: "The router answers from its cache. The resolver is not asked." },
                    { at: "R", t: "cache expires", k: "cmp", note: "After at most <code>300 s</code>, or a cache flush, the entry is gone." },
                    { from: "Laptop", to: "R", t: "AAAA api?", note: "Now the question goes on." },
                    { from: "R", to: "D", t: "AAAA api?", note: "The resolver is asked again." },
                    { from: "D", to: "Laptop", t: "64:ff9b::cb00:7114", k: "done", note: "<b>Conclusion.</b> A change at the resolver shows only after older cached answers are gone." },
                ]);
            },
        };

        VIZ["t39-q-guest"] = {
            title: "Guest packets against the input chain",
            legend: [["lg-act", "being checked"], ["lg-out", "dropped"], ["lg-done", "accepted"]],
            build() {
                const rules = ["established or related", "guest0: icmp (IPv4)", "guest0: udp 53, 67", "guest0: tcp 53", "no match: policy drop"];
                const view = (pkt, marks) => stackHTML(rowHTML("Packet", [{ t: pkt, c: "is-act" }]), codeHTML(rules, marks));
                return [
                    { stage: view("Neighbor Solicitation", {}), note: "A guest asks for the router's MAC. The rules are read from the top." },
                    { stage: view("Neighbor Solicitation", { 1: "is-out" }), note: "The <code>icmp</code> line means IPv4 ICMP. It does not match ICMPv6." },
                    { stage: view("Neighbor Solicitation", { 4: "is-out" }), note: "Nothing matches, so the packet is dropped." },
                    { stage: view("Neighbor Advertisement", { 4: "is-out" }), note: "A guest's answer to the router is dropped the same way." },
                    { stage: view("DHCPv6, udp 547", { 2: "is-cmp", 4: "is-out" }), note: "Port <code>547</code> is not in the list either." },
                    { stage: stackHTML(rowHTML("Packet", [{ t: "Neighbor Solicitation", c: "is-act" }]), codeHTML(["guest0: udp 547 (new)", "guest0: ipv6-icmp (new)", ...rules], { 1: "is-done" })), note: "<b>Conclusion.</b> Two inserted rules accept what IPv6 needs." },
                ];
            },
        };
    }

    /* ---- 53. Congestion Control: Slow Start to CUBIC */
    {
        VIZ["t53-life"] = {
            title: "The life of one CUBIC download (measured)",
            legend: [["lg-act", "window so far"], ["lg-out", "loss"]],
            build() {
                const pts = [[0.5, 10], [0.8, 10], [1.0, 40], [1.3, 316], [1.6, 1114], [1.7, 1160], [1.8, 812], [2.1, 838], [2.6, 889], [3.1, 934], [3.6, 974], [4.4, 1024], [5.2, 1066], [6.0, 1097], [7.1, 1128], [8.1, 1146], [9.6, 1160], [11.2, 1161], [12.8, 1162]];
                const frame = (n, note, extra = {}) => ({
                    stage: stackHTML(plotHTML({ W: 640, H: 240, xmax: 13, ymax: 1300, xt: [0, 2, 4, 6, 8, 10, [12, "12 s"]], yt: [0, 500, 1000], xl: "time", yl: "cwnd",
                        series: [{ pts: pts.slice(0, n), k: "act" }], dots: n > 5 ? [[1.7, 1160, "out", "loss"]] : [] }),
                        rowHTML("Sender", [`cwnd ${extra.c}`, `ssthresh ${extra.s}`, `RTT ${extra.r}`])),
                    note,
                });
                return [
                    frame(2, "A new connection starts with <code>10</code> segments. No <code>ssthresh</code> is set.", { c: 10, s: "none", r: "104 ms" }),
                    frame(3, "Slow start: each round trip about doubles the window.", { c: 40, s: "none", r: "104 ms" }),
                    frame(4, "Still doubling. The shop line's queue is not yet a problem.", { c: 316, s: "none", r: "110 ms" }),
                    frame(5, "The RTT jumps, so HyStart ends slow start and sets <code>ssthresh</code>.", { c: 1114, s: 1107, r: "139 ms" }),
                    frame(7, "The queue overflows anyway. The window becomes <code>0.7 × 1160 = 812</code>. (1160 is computed back from 812.)", { c: 812, s: 812, r: "136 ms" }),
                    frame(10, "The queue drains. CUBIC climbs fast while far below the old maximum.", { c: 934, s: 812, r: "112 ms" }),
                    frame(13, "Growth slows as the window nears the old maximum.", { c: 1066, s: 812, r: "129 ms" }),
                    frame(16, "The curve is almost flat now.", { c: 1146, s: 812, r: "138 ms" }),
                    frame(19, "<b>Conclusion.</b> The window rests near <code>1160</code>, the size that last failed. The queue is full again, so the RTT is high.", { c: 1162, s: 812, r: "141 ms" }),
                ];
            },
        };

        VIZ["t53-q-rounds"] = {
            title: "100 000 bytes through slow start",
            legend: [["lg-act", "this step"], ["lg-done", "complete"]],
            build() {
                return lanesFrames(["Laptop", "Web server"], [
                    { state: { "Web server": "cwnd 10" }, note: "The server has <code>70</code> segments to send, with a window of 10." },
                    { from: "Laptop", to: "Web server", t: "request", time: "0 ms", note: "The request leaves the laptop." },
                    { from: "Web server", to: "Laptop", t: "10 segments", time: "24 ms", state: { "Web server": "sent 10 of 70" }, note: "Round 1: ten segments arrive one RTT after the request." },
                    { from: "Laptop", to: "Web server", t: "ACKs", dash: true, state: { "Web server": "cwnd 20" }, note: "The ACKs let the window double." },
                    { from: "Web server", to: "Laptop", t: "20 segments", time: "48 ms", state: { "Web server": "sent 30 of 70" }, note: "Round 2: thirty in total." },
                    { from: "Laptop", to: "Web server", t: "ACKs", dash: true, state: { "Web server": "cwnd 40" }, note: "The window doubles again." },
                    { from: "Web server", to: "Laptop", t: "40 segments", time: "72 ms", k: "done", state: { "Web server": "sent 70 of 70" }, note: "<b>Conclusion.</b> Three round trips, 72 ms. The 8 ms of line time is the small part." },
                ]);
            },
        };

        VIZ["t53-q-halving"] = {
            title: "Why the download stays near 62 to 72 Mbit/s",
            legend: [["lg-act", "Reno window"], ["lg-done", "path full"]],
            build() {
                const pts = [[1.6, 1033], [1.85, 1522], [2.1, 1098], [2.35, 549], [4.9, 573], [9.9, 622], [12.6, 650], [59, 1098]];
                const g = (n, row) => stackHTML(plotHTML({ W: 640, H: 230, xmax: 62, ymax: 1600, xt: [0, 12, 30, [59, "59 s"]], yt: [0, 500, 1000, 1500], xl: "time", yl: "cwnd", lines: [[850, "path full", "done"]], series: [{ pts: pts.slice(0, n), k: "act" }] }), rowHTML("Window", row));
                return [
                    { stage: g(2, ["1522 segments"]), note: "Slow start overshoots to <code>1522</code> segments and packets drop." },
                    { stage: g(3, ["1098", "first cut"]), note: "The window falls to <code>1098</code>." },
                    { stage: g(4, ["549", { t: "62 Mbit/s", c: "is-out" }]), note: "More losses halve it to <code>549</code>. That is <code>62 Mbit/s</code>, below the line rate." },
                    { stage: g(6, ["622", { t: "about 70 Mbit/s", c: "is-cmp" }]), note: "It climbs by one segment per round trip." },
                    { stage: g(7, ["650", { t: "test ends", c: "is-cmp" }]), note: "After 12 seconds the window is still far below 850." },
                    { stage: g(8, ["1098", { t: "57 s", c: "is-done" }]), note: "<b>Conclusion.</b> Extending the straight line, Reno needs about <code>57 s</code> to climb back to 1098." },
                ];
            },
        };

        VIZ["t53-q-cubic"] = {
            title: "Climbing back from 812 segments",
            legend: [["lg-act", "window"], ["lg-out", "old maximum"]],
            options: [{ value: "cubic", label: "CUBIC" }, { value: "reno", label: "Reno rule" }],
            build(opt = "cubic") {
                const cubic = opt === "cubic";
                const times = cubic ? [0, 2, 4, 6, 9.55, 13] : [0, 2, 6, 9.55, 20, 36];
                const w = (t) => Math.round(cubic ? 0.4 * Math.pow(t - 9.55, 3) + 1160 : 812 + t / 0.103);
                return times.map((t, i) => {
                    const pts = [];
                    for (let j = 0; j <= 40; j++) pts.push([(t * j) / 40, w((t * j) / 40)]);
                    const last = i === times.length - 1;
                    const note = i === 0 ? "A loss at <code>1160</code>. The window is cut to <code>812</code>."
                        : last ? (cubic ? "<b>Conclusion.</b> CUBIC was back at <code>1160</code> after 9.55 s and is now probing above it." : "<b>Conclusion.</b> At one segment per 103 ms, Reno's rule needs about 36 s.")
                        : `After ${t} s the window is <code>${w(t)}</code>.`;
                    return { stage: stackHTML(plotHTML({ W: 640, H: 230, xmax: 38, ymax: 1300, xt: [0, [9.55, "9.55"], 20, [36, "36 s"]], yt: [0, 500, 1000], xl: "time", yl: "cwnd", lines: [[1160, "1160", "out"]], series: [{ pts: i ? pts : [[0, 1160], [0, 812]], k: "act" }] }), rowHTML("Now", [`t = ${t} s`, `cwnd ${w(t)}`])), note };
                });
            },
        };
    }

});
