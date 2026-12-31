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
            legend: [["lg-act", "this step"], ["lg-cmp", "waiting"], ["lg-out", "lost"], ["lg-done", "confirmed"]],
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
                    [2402, 2422, 2447, 2472].forEach((f) => (b += capHTML(x(f), 150, f + " MHz", "middle")));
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
                    links: [["pc", "sw"], ["sw", "till"], ["sw", "gw"], ["gw", "web", "2 routers"]],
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
                    { n: { gw: "act" }, l: { "gw-web": "act" }, s: { pc: ".1 = ..53:01" }, pk: { on: "gw-web", f: 0.8, t: "ping" }, note: "NorthLine's router and Quayside's core router each build a new frame for the next link." },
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

    /* ---- 11. DHCP: Getting an Address Automatically */
    {
        VIZ["t11-dora"] = {
            title: "A phone gets an address: DORA",
            legend: [["lg-act", "this message"], ["lg-done", "lease recorded"], ["lg-cmp", "waiting"]],
            build() {
                const actors = [{ id: "p", t: "Phone", s: "no address" }, { id: "s", t: "Server", s: ".100 free" }];
                return lanesFrames(actors, [
                    { hl: { p: "cmp" }, note: "The phone has just joined. It has no address and does not know any server." },
                    { from: "p", to: "s", t: "DISCOVER", time: "from 0.0.0.0", state: { p: "searching" }, note: "It broadcasts to <code>255.255.255.255</code>, from UDP port <code>68</code> to port <code>67</code>." },
                    { at: "s", t: "picks .100", state: { s: ".100 offered" }, note: "The server picks a free address from its pool: <code>192.168.10.100</code>." },
                    { from: "s", to: "p", t: "OFFER .100", note: "The offer also holds the mask, the gateway, the DNS server and a lease of <code>43200</code> seconds." },
                    { at: "p", t: "takes offer", state: { p: "choosing" }, note: "The phone decides to take this offer. It still may not use the address." },
                    { from: "p", to: "s", t: "REQUEST .100", time: "from 0.0.0.0", state: { p: "requesting" }, note: "It broadcasts again, naming server <code>192.168.10.1</code>. Other servers now know they were not chosen." },
                    { at: "s", t: "writes lease", k: "done", state: { s: ".100 leased" }, note: "The server writes down: MAC <code>00:00:5e:00:53:99</code> holds <code>.100</code>." },
                    { from: "s", to: "p", t: "ACK", note: "The server confirms the lease." },
                    { at: "p", t: "sets address", k: "done", state: { p: "192.168.10.100" }, hl: { p: "done" }, note: "The phone sets the address, the default route and the DNS server." },
                    { hl: { p: "done", s: "done" }, state: { p: "bound" }, note: "<b>Conclusion.</b> Discover, Offer, Request, ACK: four messages, and both sides agree on one lease." },
                ]);
            },
        };

        VIZ["t11-q-rogue"] = {
            title: "Two offers: who does the phone believe?",
            legend: [["lg-act", "message"], ["lg-done", "shop router"], ["lg-out", "wrong server"]],
            build() {
                const net = {
                    W: 680, H: 260,
                    nodes: {
                        phone: { x: 90, y: 130, t: "Phone", type: "host" },
                        sw: { x: 330, y: 130, t: "Switch", type: "switch" },
                        real: { x: 580, y: 55, t: "Shop", s: ".10.1, ..:01", type: "router" },
                        rogue: { x: 580, y: 195, t: "Spare", s: ".1.1, ..:66", type: "router" },
                    },
                    links: [["phone", "sw"], ["sw", "real"], ["sw", "rogue"]],
                };
                return topoFrames(net, [
                    { n: { phone: "act" }, note: "The phone joins and needs settings. A second router is plugged into the switch." },
                    { n: { phone: "act" }, l: { "phone-sw": "act", "sw-real": "act", "sw-rogue": "act" }, pk: { on: "phone-sw", t: "DISCOVER" }, note: "DISCOVER is a broadcast, so both routers hear it." },
                    { n: { rogue: "out" }, l: { "sw-rogue": "out" }, pk: { on: "sw-rogue", t: "OFFER .1.144", k: "out" }, note: "The spare router offers <code>192.168.1.144</code>. In this run it was first." },
                    { n: { real: "done" }, l: { "sw-real": "done" }, pk: { on: "sw-real", t: "OFFER .10.100", k: "done" }, note: "The shop router offers <code>192.168.10.100</code>, a moment too late." },
                    { n: { phone: "act" }, l: { "phone-sw": "act" }, pk: { on: "phone-sw", t: "REQUEST .1.144" }, note: "The phone requests the first offer and names <code>192.168.1.1</code>." },
                    { n: { real: "done" }, l: { "sw-real": "done" }, pk: { on: "sw-real", t: "NAK", k: "done" }, note: "The shop router objects with a NAK. The phone has already chosen the other server." },
                    { n: { rogue: "out", phone: "out" }, l: { "sw-rogue": "out", "phone-sw": "out" }, pk: { on: "sw-rogue", t: "ACK", k: "out" }, s: { phone: "192.168.1.144" }, note: "The spare router sends the ACK. The phone now uses its settings and cannot reach the website." },
                    { n: { rogue: "out", phone: "act" }, l: { "sw-rogue": "out" }, s: { phone: "192.168.1.144" }, caps: [[340, 245, "unplug the box, then renew"]], note: "<b>Conclusion.</b> The gateway's MAC <code>00:00:5e:00:53:66</code> points at the box to remove." },
                ]);
            },
        };

        VIZ["t11-q-outage"] = {
            title: "A 12-hour lease through a 6-hour outage",
            legend: [["lg-act", "asking"], ["lg-out", "no answer"], ["lg-done", "answered"]],
            options: [{ value: "back", label: "Server back at 20:00" }, { value: "off", label: "Server stays off" }],
            build(opt = "back") {
                const at = (h) => (h - 9) / 13;
                const ticks = [{ at: 0, label: "09:00" }, { at: at(15), label: "15:00" }, { at: at(19.5), label: "19:30" }, { at: at(21), label: "21:00" }];
                const frame = (server, client, now, note) => ({ stage: timelineHTML(640, [{ label: "Server", marks: server }, { label: "Lease", marks: client.filter((m) => m.width) }, { label: "Requests", marks: client.filter((m) => !m.width) }], ticks, now), note });
                const up = { at: 0, width: at(14), label: "on", state: "n-done" };
                const off = { at: at(14), width: at(20) - at(14), label: "off", state: "n-out" };
                const offAll = { at: at(14), width: 1 - at(14), label: "off", state: "n-out" };
                const down = opt === "back" ? off : offAll;
                const has = (h) => ({ at: 0, width: at(h), label: "held", state: "n-cmp" });
                const q = (h) => ({ at: at(h) - 0.018, label: "?", state: "n-out" });
                const out = [
                    frame([up], [has(10.2)], at(9), "At 09:00 the laptop gets a lease. T1 is 15:00, T2 is 19:30, expiry is 21:00."),
                    frame([up, down], [has(14)], at(14), "At 14:00 the server goes off. The laptop does not notice."),
                    frame([up, down], [has(15), q(15)], at(15), "At 15:00 (T1) the unicast REQUEST gets no answer."),
                    frame([up, down], [has(18.375), q(15), q(17.25), q(18.375)], at(18.375), "It retries after half of the time left to T2: about 17:15, then 18:22. Still nothing."),
                    frame([up, down], [has(19.5), q(15), q(17.25), q(18.375), q(19.5)], at(19.5), "At 19:30 (T2) it starts to broadcast. No server answers."),
                ];
                if (opt === "back") {
                    out.push(frame([up, off, { at: at(20), width: 1 - at(20), label: "on", state: "n-done" }], [has(20), q(15), q(17.25), q(18.375), q(19.5)], at(20), "At 20:00 the server returns. The laptop asks next at about 20:15."));
                    out.push(frame([up, off, { at: at(20), width: 1 - at(20), label: "on", state: "n-done" }], [has(22), q(15), q(17.25), q(18.375), q(19.5), { at: at(20.25) - 0.018, label: "ok", state: "n-done" }], at(20.25), "<b>Conclusion.</b> The ACK at 20:15 extends the lease to 08:15. The address never changed."));
                } else {
                    out.push(frame([up, offAll], [has(20.25), q(15), q(17.25), q(18.375), q(19.5), q(20.25)], at(20.25), "At about 20:15 the broadcast again gets no answer."));
                    out.push(frame([up, offAll], [has(21), { at: at(21), width: 1 - at(21), label: "none", state: "n-out" }, q(15), q(17.25), q(18.375), q(19.5), q(20.25)], at(21), "<b>Conclusion.</b> At 21:00 the lease expires. The laptop must drop the address and send DISCOVER."));
                }
                return out;
            },
        };

        VIZ["t11-q-pool"] = {
            title: "Leases alive in a pool of 100",
            legend: [["lg-act", "leases alive"], ["lg-out", "pool limit"]],
            options: [{ value: "long", label: "12-hour lease" }, { value: "short", label: "1-hour lease" }],
            build(opt = "long") {
                const pts = opt === "long" ? [[0, 0], [1, 60], [100 / 60, 100], [3, 100], [5, 100], [8, 100]] : [[0, 0], [0.5, 30], [1, 60], [3, 60], [5, 60], [8, 60]];
                const graph = (n, dots = []) => plotHTML({ W: 640, H: 240, xmax: 8, ymax: 120, xt: [0, 2, 4, 6, [8, "8 h"]], yt: [0, 60, 100], xl: "time since opening", yl: "leases", lines: [[100, "pool 100", "out"]], series: [{ pts: pts.slice(0, n), k: "act" }], dots });
                const notes = opt === "long"
                    ? ["The day starts with an empty pool.", "After 1 hour, <code>60</code> addresses are taken. Only about 15 of those phones are still here.", "After 1 h 40 min, <code>100</code> are taken. The pool is full.", "Nothing expires, so new phones get no OFFER.", "The pool stays full all afternoon.", "<b>Conclusion.</b> 480 phones asked and only 100 got an address."]
                    : ["The day starts with an empty pool.", "After 30 minutes, <code>30</code> addresses are taken.", "After 1 hour, <code>60</code> are taken. Now the oldest leases start to expire.", "Each hour, 60 new leases replace 60 expired ones.", "The level stays at <code>60</code>.", "<b>Conclusion.</b> The pool never fills, because an address returns 1 hour after its grant."];
                return notes.map((note, i) => ({ stage: graph(i + 1, opt === "long" && i >= 2 ? [[100 / 60, 100, "out", "full"]] : [[pts[i][0], pts[i][1], "act", String(pts[i][1])]]), note }));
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
                    { at: "Router", t: "timer ends", k: "cmp", keep: true, time: "~31.5 s", state: { Router: "entry deleted" }, note: "Nothing passes for <code>30</code> seconds after <code>reply 1</code>. The entry is deleted." },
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
                    show([a, b], { 0: "done", 1: "done" }, [{ t: "normal range holds 28,232", c: "is-done" }], "<b>Conclusion.</b> The limit is per destination. The normal range gives about <code>28,232</code>."),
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
            legend: [["lg-act", "on the wire now"], ["lg-out", "error or lost"], ["lg-cmp", "unclear"]],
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

    /* ---- 18. DNS: Names to Addresses */
    {
        VIZ["t18-walk"] = {
            title: "One name, from an empty cache to an answer",
            legend: [["lg-act", "this step"], ["lg-done", "answered"], ["lg-idle", "earlier"]],
            build() {
                const actors = [{ id: "l", t: "Laptop" }, { id: "r", t: "Resolver", s: "cache empty" }, { id: "o", t: "Root" }, { id: "t", t: ".example" }, { id: "n", t: "ns2" }];
                return lanesFrames(actors, [
                    { note: "All caches are empty. The laptop needs the address of <code>www.lanterncycles.example</code>." },
                    { from: "l", to: "r", t: "A www?", note: "The laptop asks once. The shop router passes the question on to the resolver." },
                    { at: "r", t: "no copy", k: "cmp", note: "The resolver has nothing saved, so it starts at the top." },
                    { from: "r", to: "o", t: "example?", note: "It asks a root server about <code>example</code>." },
                    { from: "o", to: "r", t: "ask .202", dash: true, note: "A referral: the <code>example</code> server is at <code>203.0.113.202</code>." },
                    { from: "r", to: "t", t: "lanterncycles?", note: "It asks that server about <code>lanterncycles.example</code>." },
                    { from: "t", to: "r", t: "ask ns1, ns2", dash: true, note: "Another referral, with the glue addresses <code>.53</code> and <code>.54</code>." },
                    { from: "r", to: "n", t: "A www?", note: "Now it asks the zone's own server the real question." },
                    { from: "n", to: "r", t: "203.0.113.10", k: "done", note: "An authoritative answer (<code>aa</code>) with TTL <code>300</code>." },
                    { at: "r", t: "saves it", state: { r: "has www: 300 s" }, note: "The resolver keeps the answer and both referrals." },
                    { from: "r", to: "l", t: "203.0.113.10", k: "done", note: "The laptop gets one final answer." },
                    { from: "l", to: "r", t: "A www?", note: "Someone on the laptop asks again a little later." },
                    { from: "r", to: "l", t: "203.0.113.10", k: "done", note: "<b>Conclusion.</b> The first lookup needed three servers. A repeat within the TTL needs none of them." },
                ]);
            },
        };

        VIZ["t18-q-negative"] = {
            title: "A cached \"no\" outlives the change",
            legend: [["lg-act", "this step"], ["lg-out", "no such name"], ["lg-done", "found"]],
            build() {
                const actors = [{ id: "l", t: "Laptop" }, { id: "r", t: "Resolver", s: "nothing saved" }, { id: "n", t: "ns1 / ns2", s: "serial ...001" }];
                return lanesFrames(actors, [
                    { note: "The name <code>rentals.lanterncycles.example</code> does not exist yet." },
                    { from: "l", to: "r", t: "A rentals?", time: "0 s", note: "Chen looks it up before creating it." },
                    { from: "r", to: "n", t: "A rentals?", note: "The resolver asks the zone's server." },
                    { from: "n", to: "r", t: "NXDOMAIN", k: "out", note: "No such name. The SOA allows this answer to be kept for <code>300</code> s." },
                    { from: "r", to: "l", t: "NXDOMAIN", k: "out", state: { r: "no: 300 s" }, note: "The resolver saves the \"no\" and passes it on." },
                    { at: "n", t: "record added", state: { n: "serial ...002" }, note: "Chen adds the record. Nothing is sent to the resolver." },
                    { from: "l", to: "r", t: "A rentals?", time: "60 s", note: "About a minute after the first lookup, he tries again." },
                    { from: "r", to: "l", t: "NXDOMAIN", k: "out", state: { r: "no: 239 s" }, note: "The saved answer is used. <code>239</code> seconds remain." },
                    { at: "r", t: "copy expires", time: "300 s", state: { r: "nothing saved" }, note: "The \"no\" runs out and is dropped." },
                    { from: "l", to: "r", t: "A rentals?", time: "310 s", note: "The next question goes to the zone again." },
                    { from: "r", to: "n", t: "A rentals?", note: "The resolver has to ask." },
                    { from: "n", to: "r", t: "203.0.113.10", k: "done", note: "The record is there, with TTL <code>3600</code>." },
                    { from: "r", to: "l", t: "203.0.113.10", k: "done", state: { r: "has rentals" }, note: "<b>Conclusion.</b> The change was fine all along. The old \"no\" had to expire." },
                ]);
            },
        };

        VIZ["t18-q-move"] = {
            title: "Moving www: what a resolver holds",
            legend: [["lg-act", "changed now"], ["lg-out", "old address"], ["lg-done", "new address"]],
            options: [{ value: "late", label: "Change at 18:00 only" }, { value: "early", label: "Lower the TTL first" }],
            build(opt = "late") {
                const view = (zone, cache, zm, cm) => stackHTML(
                    tableHTML("At the zone", ["Address", "TTL"], [zone], zm),
                    tableHTML("In one resolver", ["Address", "Kept until"], [cache], cm));
                const OLD = "203.0.113.10", NEW = "203.0.113.40";
                if (opt === "late") {
                    return [
                        { stage: view([OLD, "86400"], ["nothing", "-"], {}, {}), note: "The record has a TTL of one day." },
                        { stage: view([OLD, "86400"], [OLD, "Sat 17:59"], {}, { 0: "act" }), note: "Friday 17:59: a resolver fetches it and may keep it for a day." },
                        { stage: view([NEW, "86400"], [OLD, "Sat 17:59"], { 0: "act" }, {}), note: "Friday 18:00: Chen changes the zone. The resolver is not told." },
                        { stage: view([NEW, "86400"], [OLD, "Sat 17:59"], {}, { 0: "out" }), note: "Friday 20:00: visitors behind this resolver still go to <code>.10</code>." },
                        { stage: view([NEW, "86400"], ["expired", "-"], {}, { 0: "act" }), note: "Saturday 17:59: the old copy runs out at last." },
                        { stage: view([NEW, "86400"], [NEW, "Sun 17:59"], {}, { 0: "done" }), note: "<b>Conclusion.</b> Some visitors stayed on the old server for almost 24 hours." },
                    ];
                }
                return [
                    { stage: view([OLD, "86400"], [OLD, "Thu 17:59"], {}, {}), note: "The record has a TTL of one day. A resolver fetched it on Wednesday at 17:59." },
                    { stage: view([OLD, "60"], [OLD, "Thu 17:59"], { "0,1": "act" }, {}), note: "Wednesday 18:00, a day ahead of the deadline: Chen lowers only the TTL." },
                    { stage: view([OLD, "60"], [OLD, "Thu 17:59"], {}, { "0,1": "cmp" }), note: "The long copy is still valid. It only runs out on Thursday." },
                    { stage: view([OLD, "60"], [OLD, "Fri 18:00"], {}, { "0,1": "act" }), note: "Friday 17:59: caches now fetch often and keep each copy for 60 s." },
                    { stage: view([NEW, "60"], [OLD, "Fri 18:00"], { 0: "act" }, { 0: "out" }), note: "Friday 18:00: Chen changes the address." },
                    { stage: view([NEW, "60"], [NEW, "Fri 18:01"], {}, { 0: "done" }), note: "The one-minute copy expires and the new address is fetched." },
                    { stage: view([NEW, "86400"], [NEW, "Fri 18:01"], { "0,1": "act" }, { 0: "done" }), note: "<b>Conclusion.</b> Visitors followed in about a minute. Now the TTL can be raised again." },
                ];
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

    /* ---- 22. What Happens When You Open a Web Page */
    {
        VIZ["t22-page-load"] = {
            title: "One page load from Asha's laptop, step by step",
            legend: [["lg-act", "happening now"], ["lg-idle", "already done"]],
            build() {
                const actors = [{ id: "L", t: "Laptop", s: ".10.37" }, { id: "R", t: "Router", s: "NAT" }, { id: "D", t: "Resolver", s: ".113.153" }, { id: "W", t: "Web", s: ".113.10" }];
                return lanesFrames(actors, [
                    { note: "The laptop already has its address, gateway and DNS server from DHCP. For this page it has only the URL to start from." },
                    { from: "L", to: "R", t: "ARP: who has .1?", time: "0 ms", note: "The DNS server is the router, on the same LAN. The laptop needs its MAC address." },
                    { from: "R", to: "L", t: "ARP reply", time: "0.05", note: "The router answers with <code>00:00:5e:00:53:01</code>." },
                    { from: "L", to: "R", t: "DNS: A? www", time: "0.05", note: "The laptop asks for the address of <code>www.lanterncycles.example</code>." },
                    { from: "R", to: "D", t: "DNS: A? www", note: "The router has no copy, so it asks the resolver. It sends this from its public address." },
                    { from: "D", to: "R", t: "203.0.113.10", note: "The resolver already had the answer cached." },
                    { from: "R", to: "L", t: "203.0.113.10", time: "29.7", note: "The laptop now has the address, <code>29.7 ms</code> after it started. Times are those seen on the laptop." },
                    { from: "L", to: "W", t: "SYN", time: "29.9", note: "The packet goes through the router, which changes the source to <code>198.51.100.7</code> (NAT)." },
                    { from: "W", to: "L", t: "SYN-ACK", time: "52.6", note: "One round trip: TCP is open, and the laptop sends its ACK at once." },
                    { from: "L", to: "W", t: "ClientHello", time: "54.5", note: "TLS starts. The laptop names the site and offers HTTP/2." },
                    { from: "W", to: "L", t: "certificate, keys", time: "79.2", note: "The server proves its name. The laptop checks chain, dates and name." },
                    { from: "L", to: "W", t: "Finished, GET /", time: "80.8", note: "The channel is secure and the request goes out inside it." },
                    { from: "W", to: "L", t: "200, 344 bytes", time: "106.9", note: "The page arrives at <code>106.9 ms</code>." },
                    { from: "L", to: "W", t: "GET /style.css", time: "113.0", note: "Same connection: no DNS, no TCP, no TLS this time." },
                    { from: "W", to: "L", t: "200 (CSS)", time: "135.8", note: "<b>Conclusion.</b> Setup cost about three round trips once; the next file cost one." },
                ], { step: 32 });
            },
        };

        VIZ["t22-q-stops"] = {
            title: "How far did each load get?",
            legend: [["lg-done", "worked"], ["lg-out", "stopped here"], ["lg-idle", "never tried"]],
            options: [{ value: "a", label: "Case A" }, { value: "b", label: "Case B" }, { value: "c", label: "Case C" }],
            build(opt = "a") {
                const names = ["ARP", "DNS", "TCP", "TLS", "HTTP"];
                const show = (states, label, text, k) => stackHTML(
                    rowHTML("Step", names.map((n, i) => ({ t: n, c: states[i] || "is-ghost" }))),
                    rowHTML(label, [{ t: text, c: k }]));
                const d = "is-done", x = "is-out", a = "is-act";
                const cases = {
                    a: [
                        [[], "Seen", "resolving timed out", a, "Case A. The program says it was still resolving the name after 5 seconds."],
                        [[a], "Capture", "ARP who has .1?", a, "The first thing on the wire is an ARP request for the router."],
                        [[a], "Capture", "same ARP, 6 times", a, "It is repeated six times, and no reply ever comes."],
                        [[a], "ip neigh", "INCOMPLETE", a, "The neighbour table has no MAC address for <code>192.168.10.1</code>."],
                        [[x], "Sent", "no DNS question", x, "Without that MAC address the DNS question cannot leave the laptop."],
                        [[x], "Look at", "local network", a, "<b>Conclusion.</b> Look at the router's LAN side, the cable and the switch."],
                    ],
                    b: [
                        [[], "Seen", "port 443 timed out", a, "Case B. The connection did not open in 5 seconds."],
                        [[d], "Sent", "DNS question", d, "The DNS question left, so the router's MAC was known."],
                        [[d, d], "Answer", "203.0.113.10", d, "DNS answered with the right address."],
                        [[d, d, a], "Sent", "SYN", a, "The laptop sends the SYN to port 443."],
                        [[d, d, x], "Capture", "SYN 5 times", x, "The same SYN is repeated. Nothing comes back, not even a reset."],
                        [[d, d, x], "Look at", "path or firewall", a, "<b>Conclusion.</b> Something drops it: a firewall, or a dead path or server."],
                    ],
                    c: [
                        [[], "Seen", "status 503", a, "Case C. The program got a status code."],
                        [[d], "Proof", "router answered", d, "A reply came from far away, so local delivery works."],
                        [[d, d], "Proof", "name gave address", d, "The name was turned into an address."],
                        [[d, d, d], "tcp", "0.047 s", d, "TCP connected at <code>47 ms</code>."],
                        [[d, d, d, d], "tls", "0.086 s", d, "TLS finished at <code>86 ms</code>."],
                        [[d, d, d, d, x], "first byte", "0.111 s, 503", x, "The application answered <code>503</code> at <code>111 ms</code>."],
                        [[d, d, d, d, x], "Look at", "application", a, "<b>Conclusion.</b> Look at the server's maintenance setting or load, not the network."],
                    ],
                };
                return cases[opt].map(([states, label, text, k, note]) => ({ stage: show(states, label, text, k), note }));
            },
        };

        VIZ["t22-q-slow"] = {
            title: "Each step's own time, in milliseconds",
            legend: [["lg-act", "being worked out"], ["lg-out", "grew"], ["lg-done", "normal"]],
            build() {
                const cols = ["Step", "X", "Y", "Z"];
                const data = [["DNS", "34", "32", "150"], ["TCP", "23", "28", "151"], ["TLS", "32", "33", "158"], ["reply", "27", "2037", "167"]];
                const show = (n, marks) => tableHTML("Time per step", cols, data.map((r, i) => (i < n ? r : [r[0], "", "", ""])), marks);
                const base = {};
                const frames = [{ stage: show(0, {}), note: "Subtract each value from the next one to get the time of one step." }];
                ["DNS: the value itself.", "TCP: connect minus DNS.", "TLS: TLS done minus connect.", "Reply: first byte minus TLS done."].forEach((t, i) => frames.push({ stage: show(i + 1, { [i]: "act" }), note: t }));
                [0, 1, 2, 3].forEach((i) => (base[i + ",1"] = "done"));
                frames.push({ stage: show(4, base), note: "X is the normal day: each step is about one round trip." });
                const y = Object.assign({}, base, { "3,2": "out" });
                frames.push({ stage: show(4, y), note: "Y: only the wait for the reply grew, to <code>2,037 ms</code>. That is the server." });
                const z = Object.assign({}, y, { "0,3": "out", "1,3": "out", "2,3": "out", "3,3": "out" });
                frames.push({ stage: show(4, z), note: "<b>Conclusion.</b> Z: every step grew to about 150 ms, so the round trip itself grew." });
                return frames;
            },
        };

        VIZ["t22-q-page"] = {
            title: "42 requests, 1.8 MB, 100 Mbps, 24 ms round trip",
            legend: [["lg-act", "added now"], ["lg-done", "counted"]],
            options: [{ value: "one", label: "One at a time" }, { value: "many", label: "Many at once" }],
            build(opt = "one") {
                const parts = opt === "one"
                    ? [["setup", 72, "DNS, TCP and TLS: 3 × 24 ms."], ["42 waits", 1008, "Each of the 42 requests waits one round trip."], ["1.8 MB", 144, "14.4 million bits at 100 Mbps."]]
                    : [["setup", 72, "DNS, TCP and TLS: 3 × 24 ms."], ["the HTML", 24, "The page comes first: it names the other files."], ["41 files", 24, "All other requests leave together: one round trip."], ["1.8 MB", 144, "14.4 million bits at 100 Mbps."]];
                const show = (n) => {
                    let sum = 0;
                    const rows = parts.slice(0, n).map(([name, ms]) => { sum += ms; return [name, String(ms), String(sum)]; });
                    const marks = n ? { [n - 1]: "act" } : {};
                    return tableHTML(opt === "one" ? "One at a time" : "Many at once", ["Part", "ms", "total"], rows, marks);
                };
                const frames = [{ stage: show(0), note: "Start with an empty cache and an empty table." }];
                parts.forEach(([name, , note], i) => {
                    if (name === "1.8 MB") frames.push({ stage: stackHTML(show(i), rowHTML("Size", [{ t: "1.8 MB = 14.4 Mbit", c: "is-act" }])), note: "First turn bytes into bits: 1.8 × 8 = 14.4 million bits." });
                    frames.push({ stage: show(i + 1), note });
                });
                frames.push({ stage: stackHTML(show(parts.length), rowHTML("Total", [{ t: opt === "one" ? "1,224 ms" : "264 ms", c: "is-done" }])), note: opt === "one" ? "<b>Conclusion.</b> Most of the time is waiting, not moving bytes." : "<b>Conclusion.</b> Asking at once removes most of the waiting; this is the best case." });
                return frames;
            },
        };
    }

    /* ---- 23. Everyday Troubleshooting */
    {
        VIZ["t23-ladder"] = {
            title: "Climbing the ladder until a check fails",
            legend: [["lg-act", "tested now"], ["lg-done", "passed"], ["lg-out", "failed"]],
            options: [{ value: "ok", label: "Everything works" }, { value: "gw", label: "Wrong gateway" }, { value: "port", label: "Web server stopped" }],
            build(opt = "ok") {
                const net = {
                    W: 680, H: 250,
                    nodes: {
                        pc: { x: 70, y: 60, t: "Laptop", s: ".37", type: "host" },
                        sw: { x: 240, y: 60, t: "Switch", type: "switch" },
                        rt: { x: 410, y: 60, t: "Router", s: ".1, DNS", type: "router" },
                        isp: { x: 590, y: 60, t: "ISP", type: "router" },
                        core: { x: 590, y: 180, t: "Core", type: "router" },
                        web: { x: 390, y: 180, t: "Web server", s: "203.0.113.10", type: "server" },
                    },
                    links: [["pc", "sw"], ["sw", "rt"], ["rt", "isp"], ["isp", "core"], ["core", "web"]],
                };
                const cap = (t) => [[150, 188, t]];
                const lan = { "pc-sw": "done", "sw-rt": "done" };
                const all = { ...lan, "rt-isp": "done", "isp-core": "done", "core-web": "done" };
                const start = { caps: cap("start at rung 1"), note: "The laptop wants <code>https://www.lanterncycles.example</code>. Climb from the bottom." };
                const link = { n: { pc: "done", sw: "done" }, l: { "pc-sw": "done" }, caps: cap("1 link: LOWER_UP"), note: "<b>Rung 1.</b> <code>ip -br link</code> shows the link is up." };
                const addr = { n: { pc: "act" }, l: { "pc-sw": "done" }, pk: { at: "pc", t: "192.168.10.37/24" }, caps: cap("2 address: present"), note: "<b>Rung 2.</b> <code>ip -br addr</code> shows an address on the staff LAN." };
                if (opt === "gw") {
                    return topoFrames(net, [
                        start, link, addr,
                        { n: { pc: "act" }, l: lan, pk: { at: "pc", t: "default via .2", k: "out" }, caps: cap("3 route names .2"), note: "<b>Rung 3.</b> <code>ip route</code> names <code>192.168.10.2</code> as gateway." },
                        { n: { pc: "act", sw: "act" }, l: { "pc-sw": "act" }, pk: { at: "sw", t: "who has .2?" }, caps: cap("ARP question"), note: "The laptop asks the LAN who has <code>.2</code>." },
                        { n: { pc: "out" }, l: lan, pk: { at: "pc", t: "no answer", k: "out" }, caps: cap("3 gateway: failed"), note: "Nobody answers. <code>ip neigh</code> shows <code>INCOMPLETE</code>. Stop climbing here." },
                        { n: { pc: "act", rt: "act" }, l: { "pc-sw": "act", "sw-rt": "act" }, pk: { at: "rt", t: "ping .1" }, caps: cap("fix: via .1"), note: "Set the gateway back to <code>192.168.10.1</code>." },
                        { n: { pc: "done", web: "done" }, l: all, pk: { at: "web", t: "reply", k: "done" }, caps: cap("4: replies"), note: "The ping to <code>203.0.113.10</code> now gets replies." },
                        { n: { pc: "done", sw: "done", rt: "done", isp: "done", core: "done", web: "done" }, l: all, caps: cap("repaired"), note: "<b>Conclusion.</b> The first failed rung held the cause. One change repaired it." },
                    ]);
                }
                const gate = { n: { pc: "done", rt: "done" }, l: lan, pk: { at: "rt", t: "reply", k: "done" }, caps: cap("3 gateway: replies"), note: "<b>Rung 3.</b> The gateway <code>192.168.10.1</code> answers a ping." };
                const far = { n: { web: "done" }, l: all, pk: { at: "web", t: "reply", k: "done" }, caps: cap("4 by address: replies"), note: "<b>Rung 4.</b> <code>203.0.113.10</code> answers, so the path works for small packets." };
                const name = { n: { rt: "act" }, l: { "pc-sw": "act", "sw-rt": "act" }, pk: { at: "rt", t: "203.0.113.10" }, caps: cap("5 name: resolves"), note: "<b>Rung 5.</b> <code>dig</code> gets <code>203.0.113.10</code> from the DNS server on the router." };
                if (opt === "port") {
                    return topoFrames(net, [
                        start, link, addr, gate, far, name,
                        { n: { web: "out" }, l: all, pk: { at: "web", t: "reset", k: "out" }, caps: cap("6 port 443: refused"), note: "<b>Rung 6.</b> <code>nc</code> says <code>Connection refused</code>. The machine answers, the port does not." },
                        { n: { web: "act" }, l: all, pk: { at: "web", t: "ss -ltn" }, caps: cap("443 is not listed"), note: "On the server, <code>ss -ltn</code> shows nothing listening on 443." },
                        { n: { web: "done" }, l: all, pk: { at: "web", t: "started", k: "done" }, caps: cap("start the service"), note: "Start the web server program and test port 443 again." },
                        { n: { pc: "done", web: "done" }, l: all, pk: { at: "pc", t: "200", k: "done" }, caps: cap("7 reply: 200"), note: "<b>Conclusion.</b> The network was fine. The fault was one program on the server." },
                    ]);
                }
                return topoFrames(net, [
                    start, link, addr, gate, far, name,
                    { n: { web: "act" }, l: all, pk: { at: "web", t: "port 443 open", k: "done" }, caps: cap("6 port: succeeded"), note: "<b>Rung 6.</b> <code>nc</code> connects to port 443." },
                    { n: { pc: "done", web: "done" }, l: all, pk: { at: "pc", t: "200", k: "done" }, caps: cap("7 reply: 200"), note: "<b>Rung 7.</b> <code>curl</code> receives status <code>200</code>." },
                    { n: { pc: "done", sw: "done", rt: "done", isp: "done", core: "done", web: "done" }, l: all, caps: cap("seven passes"), note: "<b>Conclusion.</b> Keep this normal output. It is what you compare a fault with." },
                ]);
            },
        };

        VIZ["t23-q-gateway"] = {
            title: "Which rung fails on the laptop?",
            legend: [["lg-act", "checking"], ["lg-done", "passed"], ["lg-out", "failed"]],
            build() {
                const rows = (found) => [["1 link", found[0] || ""], ["2 address", found[1] || ""], ["3 gateway", found[2] || ""], ["DNS (local)", found[3] || ""], ["leave the LAN", found[4] || ""]];
                const show = (found, marks) => tableHTML("Asha's laptop", ["Check", "Result"], rows(found), marks);
                const a = "LOWER_UP", b = "192.168.10.37/24", c = "via .2, not .1", d = "answers", e = "connect fails";
                return [
                    { stage: show([], {}), note: "The till works, so look at what only the laptop has." },
                    { stage: show([a], { 0: "done" }), note: "The link is up." },
                    { stage: show([a, b], { 0: "done", 1: "done" }), note: "The address is right for the staff LAN." },
                    { stage: show([a, b, c], { 0: "done", 1: "done", 2: "out" }), note: "The default route points at <code>192.168.10.2</code>. The router is <code>.1</code>." },
                    { stage: show([a, b, c, d], { 0: "done", 1: "done", 2: "out", 3: "done" }), note: "DNS still answers: <code>192.168.10.1</code> is on the same network, so no gateway is used." },
                    { stage: show([a, b, c, d, e], { 0: "done", 1: "done", 2: "out", 3: "done", 4: "out" }), note: "Anything outside needs the gateway, and nobody is at <code>.2</code>." },
                    { stage: show([a, b, "via .1", d, "works"], { 2: "done", 4: "done" }), note: "<b>Conclusion.</b> Restore <code>.1</code>, then find out who set <code>.2</code>." },
                ];
            },
        };

        VIZ["t23-q-dns"] = {
            title: "Asking each DNS server in turn",
            legend: [["lg-act", "this step"], ["lg-out", "no answer"], ["lg-done", "answered"]],
            build() {
                const actors = [{ id: "pc", t: "Laptop" }, { id: "rt", t: "Router", s: ".10.1" }, { id: "rs", t: "Resolver", s: ".153" }, { id: "ns", t: "ns1", s: ".53" }];
                return lanesFrames(actors, [
                    { note: "Names fail everywhere, but <code>ping 203.0.113.10</code> replies." },
                    { from: "pc", to: "rt", t: "www...?", note: "The laptop asks its DNS server, the router." },
                    { from: "rt", to: "rs", t: "forwards it", note: "The router passes the question on. It gets no DNS answer back, so it has nothing to send on and <code>dig</code> times out." },
                    { from: "pc", to: "rs", t: "dig @.153", note: "Ask the resolver directly." },
                    { from: "rs", to: "pc", t: "refused", k: "out", note: "The machine answers that nothing listens on port 53." },
                    { from: "pc", to: "ns", t: "dig @.53", note: "Ask the server that holds the zone." },
                    { from: "ns", to: "pc", t: "203.0.113.10", k: "done", keep: true, note: "It answers, so the record is fine." },
                    { at: "rs", t: "restart DNS", k: "act", note: "<b>Conclusion.</b> The resolver's DNS service is down. Restart it, or use another resolver for now." },
                ]);
            },
        };

        VIZ["t23-q-loss"] = {
            title: "Where does the loss start?",
            legend: [["lg-act", "this ping"], ["lg-done", "no loss"], ["lg-out", "loss"]],
            build() {
                const data = [["shop router", "20 of 20", "0%"], ["NorthLine router", "17 of 20", "15%"], ["web server", "17 of 20", "15%"]];
                const show = (n, marks) => tableHTML("20 pings to each", ["Target", "replies", "loss"], data.map((r, i) => (i < n ? r : [r[0], "", ""])), marks);
                return [
                    { stage: show(0, {}), note: "Every rung passed, so measure how often packets get through." },
                    { stage: show(1, { 0: "done" }), note: "To the shop router, all 20 come back." },
                    { stage: stackHTML(show(1, { 0: "done" }), rowHTML("So far", [{ t: "shop LAN: no loss seen", c: "is-done" }])), note: "The laptop, its cable and the switch lose nothing in this test." },
                    { stage: show(2, { 0: "done", 1: "out" }), note: "One step farther, 3 of 20 are lost." },
                    { stage: show(3, { 0: "done", 1: "out", 2: "out" }), note: "The web server shows the same loss, so nothing more is visibly added farther out." },
                    { stage: stackHTML(show(3, { 0: "done", 1: "out", 2: "out" }), rowHTML("Fault", [{ t: "shop's Internet line", c: "is-out" }])), note: "<b>Conclusion.</b> Loss starts between the shop router and NorthLine. Repeat the test, check the line, then call NorthLine." },
                ];
            },
        };
    }

    /* ---- 24. Basic Recap */
    {
        VIZ["t24-journey"] = {
            title: "One cold page load, from Enter to the closed connection",
            legend: [["lg-act", "working now"], ["lg-done", "complete"], ["lg-cmp", "waiting"]],
            build() {
                const net = {
                    W: 680, H: 270,
                    nodes: {
                        pc: { x: 66, y: 90, t: "Laptop", type: "host" },
                        r: { x: 224, y: 90, t: "Router", type: "router" },
                        isp: { x: 364, y: 90, t: "ISP", type: "router" },
                        core: { x: 484, y: 90, t: "Core", type: "router" },
                        web: { x: 616, y: 90, t: "Web server", type: "server" },
                        res: { x: 484, y: 214, t: "Resolver", type: "server" },
                    },
                    links: [["pc", "r"], ["r", "isp"], ["isp", "core"], ["core", "web"], ["core", "res"]],
                };
                const path = { "pc-r": "act", "r-isp": "act", "isp-core": "act", "core-web": "act" };
                const step = (time, st, note) => ({ ...st, caps: [[340, 24, time]], note });
                return topoFrames(net, [
                    step("before Enter", { n: { pc: "act" }, s: { pc: "192.168.10.37" }, pk: { at: "pc", t: "https://www…" } }, "DHCP already gave an address, a gateway and a DNS server. The MAC, the site's IP, the connection and the keys are still missing."),
                    step("0.00 → 0.05 ms", { n: { pc: "act", r: "act" }, l: { "pc-r": "act" }, s: { pc: "has router MAC" }, pk: { on: "pc-r", f: 0.5, t: "ARP" } }, "<b>ARP</b>: the laptop asks who has <code>192.168.10.1</code>, and the router answers with its MAC."),
                    step("0.05 ms onwards", { n: { pc: "cmp", res: "act" }, l: { "pc-r": "act", "r-isp": "act", "isp-core": "act", "core-res": "act" }, s: { pc: "waits" }, pk: { on: "core-res", f: 0.6, t: "DNS?" } }, "<b>DNS</b>: the laptop asks the router, which asks the resolver. The resolver already holds the answer."),
                    step("29.7 ms", { n: { pc: "done" }, l: { "pc-r": "done" }, s: { pc: "has 203.0.113.10" }, pk: { at: "pc", t: "address", k: "done" } }, "The laptop has <code>203.0.113.10</code>. It is outside the LAN, so packets go to the gateway."),
                    step("29.9 ms", { n: { r: "act", web: "cmp" }, l: path, s: { r: "NAT" }, pk: { on: "r-isp", f: 0.5, t: "SYN" } }, "<b>TCP</b>: the SYN leaves. The router changes the source to <code>198.51.100.7</code>, and three routers carry it."),
                    step("52.6 ms", { n: { pc: "done", web: "done" }, l: path, s: { pc: "connected" }, pk: { on: "pc-r", f: 0.5, t: "SYN-ACK", k: "done" } }, "SYN-ACK is back after one round trip of <code>22.7 ms</code>, and the laptop sends ACK."),
                    step("54.5 ms", { n: { pc: "act", web: "cmp" }, l: path, s: { pc: "waits" }, pk: { on: "isp-core", f: 0.5, t: "Hello" } }, "<b>TLS</b>: the ClientHello names the site and offers HTTP/2."),
                    step("79.2 → 80.3 ms", { n: { pc: "act", web: "done" }, l: path, s: { pc: "keys ready" }, pk: { on: "pc-r", f: 0.5, t: "cert", k: "done" } }, "The server's certificate and proof arrive. The laptop checks them and sends Finished."),
                    step("80.8 ms", { n: { pc: "cmp", web: "act" }, l: path, s: { pc: "waits" }, pk: { on: "core-web", f: 0.5, t: "GET /" } }, "<b>HTTP</b>: the request travels inside the encrypted connection."),
                    step("106.9 ms", { n: { pc: "done", web: "done" }, l: path, s: { pc: "has the page" }, pk: { on: "pc-r", f: 0.5, t: "200", k: "done" } }, "The status <code>200</code> and <code>344</code> bytes of HTML arrive."),
                    step("113.0 → 163.8 ms", { n: { pc: "act", web: "act" }, l: path, s: { pc: "same connection" }, pk: { on: "r-isp", f: 0.5, t: "2 files" } }, "The stylesheet and the logo use the <b>same</b> connection: no new lookup or handshake."),
                    step("about 200 ms", { n: { pc: "done", web: "done" }, s: { pc: "closed" } }, "<b>Conclusion.</b> Most of the wait was round trips. <code>curl</code> closes the connection; a browser would keep it for your next click."),
                ]);
            },
        };
    }

    /* ---- 25. Ethernet in Depth */
    {
        VIZ["t25-frame-arrives"] = {
            title: "A receiver takes a frame off the wire",
            legend: [["lg-act", "arriving now"], ["lg-done", "received"]],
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
                    { stage: stackHTML(packetHTML(names.map(([n, s], k) => [n, s, k >= 2 && k <= 6 ? "done" : "idle"]), { title: "green: the frame itself" }),
                        rowHTML("Receiver", [{ t: "ready for the next", c: "is-done" }])), note: "<b>Conclusion.</b> Only the part from destination to FCS is the frame: 64 to 1518 bytes untagged." },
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

    /* ---- 26. Switching Loops and Spanning Tree */
    {
        VIZ["t26-election"] = {
            title: "Electing the root and blocking one port",
            legend: [["lg-act", "speaks now"], ["lg-done", "settled"], ["lg-out", "blocked or down"]],
            build() {
                const net = {
                    W: 680, H: 300,
                    nodes: {
                        sw1: { x: 340, y: 50, t: "sw1 4096", type: "switch" },
                        sw2: { x: 110, y: 220, t: "sw2 32768", type: "switch" },
                        sw3: { x: 570, y: 220, t: "sw3 32768", type: "switch" },
                    },
                    links: [["sw1", "sw2", "cost 2"], ["sw1", "sw3", "cost 2"], ["sw2", "sw3", "cost 2"]],
                };
                const claim = { sw1: "root = sw1", sw2: "root = sw2", sw3: "root = sw3" };
                const agreed = { sw1: "I am root", sw2: "root = sw1", sw3: "root = sw1" };
                const costs = { sw1: "root, cost 0", sw2: "cost 2 via sw1", sw3: "cost 2 via sw1" };
                const tree = { "sw1-sw2": "done", "sw1-sw3": "done" };
                return topoFrames(net, [
                    { s: claim, note: "All three switches have just started. Each claims to be the root." },
                    { s: claim, n: { sw1: "act" }, l: { "sw1-sw2": "act" }, pk: { on: "sw1-sw2", f: 0.5, t: "root sw1" }, note: "<code>sw1</code> sends a BPDU with priority <code>4096</code>." },
                    { s: { sw1: "root = sw1", sw2: "root = sw1", sw3: "root = sw3" }, n: { sw1: "act" }, l: { "sw1-sw3": "act" }, pk: { on: "sw1-sw3", f: 0.5, t: "root sw1" }, note: "<code>4096</code> is lower than <code>32768</code>, so <code>sw2</code> gives up its claim. <code>sw3</code> hears the same now." },
                    { s: agreed, n: { sw1: "done" }, note: "All switches now agree: <code>sw1</code> is the root." },
                    { s: costs, n: { sw2: "act", sw3: "act" }, l: tree, note: "<code>sw2</code> and <code>sw3</code> pick the cheapest way to the root: the direct cable, cost 2. These are their root ports." },
                    { s: costs, l: Object.assign({ "sw2-sw3": "act" }, tree), pk: [{ on: "sw2-sw3", f: 0.3, t: "cost 2" }, { on: "sw2-sw3", f: 0.7, t: "cost 2" }], note: "On the third cable both offer cost 2. A tie: now the sender's bridge ID decides." },
                    { s: { sw1: "root, cost 0", sw2: "designated", sw3: "blocking" }, n: { sw2: "done", sw3: "out" }, l: Object.assign({ "sw2-sw3": "out" }, tree), lt: { "sw2-sw3": "blocked at sw3" }, note: "<code>…53:52</code> is lower than <code>…53:53</code>. <code>sw3</code> blocks its port. The loop is gone." },
                    { s: { sw1: "root", sw2: "sends hello", sw3: "still blocking" }, n: { sw3: "cmp" }, l: Object.assign({ "sw2-sw3": "act" }, tree), pk: { on: "sw2-sw3", f: 0.6, t: "BPDU" }, note: "The blocked port keeps hearing BPDUs. The spare path is known to be alive." },
                    { s: { sw1: "root", sw2: "designated", sw3: "lost root port" }, n: { sw3: "act" }, l: { "sw1-sw2": "done", "sw1-sw3": "out", "sw2-sw3": "cmp" }, lt: { "sw1-sw3": "cut" }, note: "The cable <code>sw1</code>–<code>sw3</code> is cut. <code>sw3</code> turns to its spare port." },
                    { s: { sw1: "root", sw2: "designated", sw3: "listen, learn" }, n: { sw3: "cmp" }, l: { "sw1-sw2": "done", "sw1-sw3": "out", "sw2-sw3": "act" }, lt: { "sw1-sw3": "cut" }, note: "The port listens, then learns, one forward delay each: <code>4 + 4 = 8</code> s on the bench." },
                    { s: { sw1: "root", sw2: "cost 2", sw3: "cost 4 via sw2" }, n: { sw3: "done" }, l: { "sw1-sw2": "done", "sw1-sw3": "out", "sw2-sw3": "done" }, lt: { "sw1-sw3": "cut" }, note: "<b>Conclusion.</b> The spare cable now forwards. There is still exactly one path to the root." },
                ]);
            },
        };

        VIZ["t26-q-costs"] = {
            title: "Adding costs from the root outwards",
            legend: [["lg-act", "being decided"], ["lg-done", "open path"], ["lg-out", "blocked"]],
            build() {
                const net = {
                    W: 680, H: 310,
                    nodes: {
                        c: { x: 110, y: 50, t: "C 4096", type: "switch" },
                        a: { x: 560, y: 50, t: "A 32768", type: "switch" },
                        b: { x: 110, y: 230, t: "B 32768", type: "switch" },
                        d: { x: 560, y: 230, t: "D 32768", type: "switch" },
                    },
                    links: [["c", "a", "4"], ["c", "b", "19"], ["a", "b", "4"], ["a", "d", "19"], ["b", "d", "4"]],
                };
                return topoFrames(net, [
                    { note: "Four switches and five cables. The labels are the costs." },
                    { n: { c: "done" }, s: { c: "root, 0" }, note: "C has the lowest priority, so C is the root with cost 0." },
                    { n: { c: "done", a: "act" }, s: { c: "root, 0", a: "cost 4" }, l: { "c-a": "act" }, note: "A reaches C directly for <code>4</code>." },
                    { n: { c: "done", a: "done", b: "act" }, s: { c: "root, 0", a: "cost 4", b: "19 or 4+4=8" }, l: { "c-a": "done", "a-b": "act", "c-b": "cmp" }, note: "B compares <code>19</code> direct with <code>4 + 4 = 8</code> through A. It takes 8." },
                    { n: { c: "done", a: "done", b: "done", d: "act" }, s: { c: "root, 0", a: "cost 4", b: "cost 8", d: "8+4=12" }, l: { "c-a": "done", "a-b": "done", "b-d": "act", "a-d": "cmp" }, note: "D compares <code>12</code> through B with <code>4 + 19 = 23</code> through A. It takes 12." },
                    { n: { c: "done", a: "done", b: "out", d: "done" }, s: { c: "root, 0", a: "cost 4", b: "cost 8", d: "cost 12" }, l: { "c-a": "done", "a-b": "done", "b-d": "done", "c-b": "out" }, lt: { "c-b": "B blocks" }, note: "On C–B the root's port is designated, so B blocks its end." },
                    { n: { c: "done", a: "done", b: "done", d: "out" }, s: { c: "root, 0", a: "cost 4", b: "cost 8", d: "cost 12" }, l: { "c-a": "done", "a-b": "done", "b-d": "done", "c-b": "out", "a-d": "out" }, lt: { "c-b": "B blocks", "a-d": "D blocks" }, note: "On A–D, A offers cost 4 and D offers 12. D blocks its end." },
                    { s: { c: "root, 0", a: "cost 4", b: "cost 8", d: "cost 12" }, n: { a: "done", b: "done", c: "done", d: "done" }, l: { "c-a": "done", "a-b": "done", "b-d": "done", "c-b": "out", "a-d": "out" }, lt: { "c-b": "B blocks", "a-d": "D blocks" }, note: "<b>Conclusion.</b> Three open cables join four switches with no circle." },
                ]);
            },
        };

        VIZ["t26-q-rogue"] = {
            title: "A PC claims to be the root",
            legend: [["lg-act", "claims root"], ["lg-done", "forwarding"], ["lg-out", "blocked"]],
            build() {
                const net = {
                    W: 680, H: 300,
                    nodes: {
                        sw1: { x: 130, y: 50, t: "sw1", type: "switch" },
                        sw2: { x: 130, y: 220, t: "sw2", type: "switch" },
                        sw3: { x: 390, y: 135, t: "sw3", type: "switch" },
                        pc3: { x: 610, y: 135, t: "pc3", type: "host" },
                    },
                    links: [["sw1", "sw2"], ["sw1", "sw3"], ["sw2", "sw3"], ["sw3", "pc3"]],
                };
                const good = { "sw1-sw2": "done", "sw1-sw3": "done", "sw2-sw3": "out", "sw3-pc3": "done" };
                const bad = { "sw1-sw2": "out", "sw1-sw3": "done", "sw2-sw3": "done", "sw3-pc3": "done" };
                return topoFrames(net, [
                    { s: { sw1: "root" }, n: { sw1: "done" }, l: good, note: "Healthy: <code>sw1</code> is root and the <code>sw2</code>–<code>sw3</code> cable is the spare." },
                    { s: { sw1: "root", pc3: "priority 0" }, n: { pc3: "act" }, l: good, pk: { on: "sw3-pc3", f: 0.5, t: "root 0", k: "act" }, note: "<code>pc3</code> starts a bridge with priority <code>0</code> and sends BPDUs." },
                    { s: { sw1: "hears 0", sw2: "hears 0", sw3: "hears 0", pc3: "new root" }, n: { pc3: "act", sw3: "cmp" }, l: good, note: "<code>0</code> beats <code>4096</code>. Every switch accepts the PC as root." },
                    { s: { sw2: "cost 4", sw3: "cost 2", pc3: "root" }, n: { pc3: "act", sw2: "cmp" }, l: bad, note: "Paths are rebuilt towards <code>pc3</code>. Now the <code>sw1</code>–<code>sw2</code> cable is blocked." },
                    { s: { sw1: "via sw3", sw2: "via sw3", pc3: "root" }, n: { pc3: "act", sw3: "act" }, l: bad, pk: { on: "sw2-sw3", f: 0.5, t: "data" }, note: "Traffic from <code>sw2</code> to <code>sw1</code> now takes the long way through <code>sw3</code>." },
                    { s: { sw3: "BPDU guard", pc3: "port off" }, n: { sw3: "act", pc3: "out" }, l: Object.assign({}, bad, { "sw3-pc3": "out" }), note: "BPDU guard on the PC port shuts it at the first BPDU." },
                    { s: { sw1: "root again", pc3: "cut off" }, n: { sw1: "done", pc3: "out" }, l: Object.assign({}, good, { "sw3-pc3": "out" }), note: "<b>Conclusion.</b> <code>sw1</code> is root again and the tree is the planned one." },
                ]);
            },
        };

        VIZ["t26-q-edge"] = {
            title: "A till asks for an address while the port waits",
            legend: [["lg-act", "now"], ["lg-out", "lost"], ["lg-done", "works"]],
            options: [{ value: "plain", label: "Plain port" }, { value: "edge", label: "Edge port" }],
            build(opt = "plain") {
                const actors = ["Till", "Switch port", "DHCP server"];
                if (opt === "edge") {
                    return lanesFrames(actors, [
                        { state: { "Switch port": "forwarding" }, time: "0 s", note: "The link comes up. An edge port forwards at once." },
                        { from: "Till", to: "Switch port", t: "DHCP discover", time: "0 s", note: "The till asks." },
                        { from: "Switch port", to: "DHCP server", t: "DHCP discover", note: "The port passes the question on." },
                        { from: "DHCP server", to: "Switch port", t: "offer", note: "The server answers with an offer." },
                        { from: "Switch port", to: "Till", t: "offer", k: "done", note: "The port delivers it, and the usual exchange finishes." },
                        { hl: { Till: "done" }, state: { Till: "has address" }, note: "<b>Conclusion.</b> No wait, and BPDU guard still protects this port." },
                    ]);
                }
                return lanesFrames(actors, [
                    { state: { "Switch port": "listening" }, note: "The link comes up. The port starts in listening." },
                    { from: "Till", to: "Switch port", t: "DHCP discover", lost: true, time: "0 s", note: "The port drops the till's frame." },
                    { from: "Till", to: "Switch port", t: "DHCP discover", lost: true, time: "4 s", note: "A retry is dropped too." },
                    { at: "Till", t: "gives up", k: "out", time: "10 s", keep: true, note: "After 10 seconds the till shows no network." },
                    { at: "Switch port", t: "learning", time: "15 s", state: { "Switch port": "learning" }, note: "The port now learns addresses but still forwards nothing." },
                    { at: "Switch port", t: "forwarding", k: "done", time: "30 s", state: { "Switch port": "forwarding" }, note: "<b>Conclusion.</b> The port opens at 30 s, long after the till stopped asking." },
                ]);
            },
        };

        VIZ["t26-q-storm"] = {
            title: "Finding and breaking the storm",
            legend: [["lg-act", "copy moving"], ["lg-out", "trouble or cut"], ["lg-done", "calm"]],
            build() {
                const net = {
                    W: 680, H: 300,
                    nodes: {
                        sw1: { x: 340, y: 50, t: "sw1", type: "switch" },
                        sw2: { x: 130, y: 210, t: "sw2", type: "switch" },
                        sw3: { x: 550, y: 210, t: "sw3", type: "switch" },
                        pc1: { x: 90, y: 50, t: "pc1", type: "host" },
                    },
                    links: [["pc1", "sw1"], ["sw1", "sw2"], ["sw1", "sw3"], ["sw2", "sw3"]],
                };
                return topoFrames(net, [
                    { s: { sw1: "STP off" }, note: "Three switches in a triangle, spanning tree off." },
                    { s: { sw1: "floods" }, n: { pc1: "act" }, l: { "pc1-sw1": "act" }, pk: { on: "pc1-sw1", f: 0.5, t: "ARP" }, note: "<code>pc1</code> sends one broadcast." },
                    { s: { sw1: "floods" }, n: { sw1: "act" }, l: { "sw1-sw2": "act", "sw1-sw3": "act" }, pk: [{ on: "sw1-sw2", f: 0.6, t: "copy 1" }, { on: "sw1-sw3", f: 0.6, t: "copy 2" }], note: "<code>sw1</code> floods it both ways." },
                    { n: { sw2: "act", sw3: "act" }, l: { "sw2-sw3": "act" }, pk: [{ on: "sw2-sw3", f: 0.25, t: "copy 1" }, { on: "sw2-sw3", f: 0.75, t: "copy 2" }], note: "The copies pass each other and head back to <code>sw1</code>." },
                    { s: { sw2: "MAC flaps" }, n: { sw1: "out", sw2: "out", sw3: "out" }, l: { "sw1-sw2": "out", "sw1-sw3": "out", "sw2-sw3": "out" }, note: "They never stop. <code>pc1</code>'s address jumps between two ports of <code>sw2</code>." },
                    { s: { sw3: "port down" }, n: { sw3: "act" }, l: { "sw2-sw3": "out" }, lt: { "sw2-sw3": "cut" }, note: "Chen takes down one cable of the circle." },
                    { n: { sw1: "done", sw2: "done", sw3: "done" }, l: { "pc1-sw1": "done", "sw1-sw2": "done", "sw1-sw3": "done", "sw2-sw3": "out" }, lt: { "sw2-sw3": "cut" }, note: "The last copies drain away and the counters stand still." },
                    { s: { sw1: "STP on", sw3: "blocks" }, n: { sw1: "done", sw3: "cmp" }, l: { "sw1-sw2": "done", "sw1-sw3": "done", "sw2-sw3": "cmp" }, lt: { "sw2-sw3": "spare" }, note: "<b>Conclusion.</b> With STP on again the cable can return: one port blocks it until it is needed." },
                ]);
            },
        };
    }

    /* ---- 27. VLANs and Trunks */
    {
        VIZ["t27-cross"] = {
            title: "A ping from the staff VLAN to the guest VLAN",
            legend: [["lg-act", "frame now"], ["lg-done", "delivered"], ["lg-out", "not allowed"]],
            build() {
                const net = {
                    W: 680, H: 280,
                    nodes: {
                        a: { x: 70, y: 60, t: "Staff A", s: ".10.61 VLAN 10", type: "host" },
                        g: { x: 70, y: 200, t: "Guest A", s: ".20.61 VLAN 20", type: "host" },
                        s1: { x: 260, y: 130, t: "Switch 1", type: "switch" },
                        s2: { x: 470, y: 130, t: "Switch 2", type: "switch" },
                        r: { x: 620, y: 130, t: "Router", s: "10.1 and 20.1", type: "router" },
                    },
                    links: [["a", "s1"], ["g", "s1"], ["s1", "s2", "trunk"], ["s2", "r"]],
                };
                return topoFrames(net, [
                    { note: "Staff A wants to ping guest A. They are in different subnets, so A sends to its gateway <code>192.168.10.1</code>." },
                    { n: { a: "act" }, l: { "a-s1": "act" }, pk: { on: "a-s1", t: "no tag" }, caps: [[340, 250, "to MAC ..:4c, TTL 64"]], note: "A sends an untagged frame to the router's MAC address." },
                    { n: { s1: "act" }, pk: { at: "s1", t: "VLAN 10" }, caps: [[340, 250, "access port says VLAN 10"]], note: "Switch 1 reads the port's VLAN and keeps the frame inside VLAN 10." },
                    { n: { s1: "act", s2: "act" }, l: { "s1-s2": "act" }, pk: { on: "s1-s2", t: "tag 10" }, caps: [[340, 250, "102 bytes on the trunk"]], note: "On the trunk the frame gets a tag with VLAN 10." },
                    { n: { r: "act" }, l: { "s2-r": "act" }, pk: { on: "s2-r", t: "VLAN 10" }, caps: [[340, 250, "router port in VLAN 10"]], note: "Switch 2 hands the frame to the router's VLAN 10 side." },
                    { n: { r: "act" }, pk: { at: "r", t: "route" }, caps: [[340, 250, "new MACs, TTL 64 → 63"]], note: "The router routes to <code>192.168.20.0/24</code>. It writes new MAC addresses and lowers the TTL to <code>63</code>." },
                    { n: { s2: "act" }, l: { "s2-r": "act" }, pk: { on: "s2-r", t: "VLAN 20" }, caps: [[340, 250, "from MAC ..:4d"]], note: "It sends the packet out in VLAN 20." },
                    { n: { s2: "act", s1: "act" }, l: { "s1-s2": "act" }, pk: { on: "s1-s2", t: "tag 20" }, caps: [[340, 250, "same trunk, new tag"]], note: "The same trunk now carries the packet with tag 20." },
                    { n: { g: "done" }, l: { "g-s1": "done" }, pk: { on: "g-s1", t: "no tag", k: "done" }, caps: [[340, 250, "to MAC ..:42"]], note: "Switch 1 removes the tag and delivers to guest A." },
                    { n: { g: "done", a: "done" }, caps: [[340, 250, "IP addresses never changed"]], note: "<b>Conclusion.</b> The router moved the packet between VLANs; the reply takes the same way back." },
                ]);
            },
        };

        VIZ["t27-q-decode"] = {
            title: "Decoding the two tag-control bytes 6032",
            legend: [["lg-act", "read now"], ["lg-done", "read"]],
            build() {
                const rows = [[["TPID", 16], ["PCP", 3], ["D", 1], ["VID", 12]]];
                const show = (values, marks) => fieldsHTML(rows, { values, marks });
                return [
                    { stage: show({}, {}), note: "A tag has four fields in 32 bits." },
                    { stage: show({ TPID: "0x8100" }, { TPID: "act" }), note: "<code>8100</code> marks a VLAN tag." },
                    { stage: show({ TPID: "0x8100", PCP: "011" }, { TPID: "done", PCP: "act" }), note: "<code>6032</code> starts with <code>011</code>: priority 3." },
                    { stage: show({ TPID: "0x8100", PCP: "011", D: "0" }, { TPID: "done", PCP: "done", D: "act" }), note: "The next bit is 0: not marked for early dropping." },
                    { stage: show({ TPID: "0x8100", PCP: "011", D: "0", VID: "000000110010" }, { TPID: "done", PCP: "done", D: "done", VID: "act" }), note: "The last 12 bits are <code>0x032</code>." },
                    { stage: show({ TPID: "0x8100", PCP: "3", D: "0", VID: "50" }, { TPID: "done", PCP: "done", D: "done", VID: "done" }), note: "<b>Conclusion.</b> VLAN 50 (tills), priority 3, and the frame grows by 4 bytes." },
                ];
            },
        };

        VIZ["t27-q-follow"] = {
            title: "Following a VLAN 10 broadcast to the fault",
            legend: [["lg-act", "request now"], ["lg-done", "checked, correct"], ["lg-out", "fault"]],
            build() {
                const net = {
                    W: 680, H: 240,
                    nodes: {
                        a: { x: 70, y: 100, t: "PC A", s: "VLAN 10", type: "host" },
                        s1: { x: 240, y: 100, t: "Switch 1", type: "switch" },
                        s2: { x: 440, y: 100, t: "Switch 2", type: "switch" },
                        b: { x: 610, y: 100, t: "PC B", s: "on port 1", type: "host" },
                    },
                    links: [["a", "s1"], ["s1", "s2", "trunk"], ["s2", "b"]],
                };
                return topoFrames(net, [
                    { note: "A's ARP for B fails. Check each stage in order." },
                    { n: { a: "act" }, l: { "a-s1": "act" }, pk: { on: "a-s1", t: "ARP" }, note: "A sends the request untagged." },
                    { n: { a: "done", s1: "act", s2: "act" }, l: { "s1-s2": "act" }, pk: { on: "s1-s2", t: "tag 10" }, note: "The trunk capture shows it with VLAN 10. Switch 1 and A are fine." },
                    { n: { a: "done", s1: "done", s2: "act" }, l: { "s1-s2": "done" }, pk: { at: "s2", t: "VLAN 10" }, note: "Switch 2 lists its trunk under VLAN 10, so it accepts the frame." },
                    { n: { a: "done", s1: "done", s2: "out", b: "out" }, l: { "s2-b": "out" }, caps: [[340, 205, "port 1 is in VLAN 20"]], note: "B's port is in VLAN 20. The VLAN 10 broadcast is never sent out of it." },
                    { n: { a: "done", s1: "done", s2: "done", b: "done" }, l: { "s2-b": "done" }, pk: { on: "s2-b", t: "ARP", k: "done" }, caps: [[340, 205, "port 1 back in VLAN 10"]], note: "<b>Conclusion.</b> With port 1 in VLAN 10, the request arrives and ping works." },
                ]);
            },
        };

        VIZ["t27-q-native"] = {
            title: "An untagged frame changes VLAN on the way",
            legend: [["lg-act", "frame now"], ["lg-out", "wrong place"]],
            build() {
                const net = {
                    W: 680, H: 260,
                    nodes: {
                        a: { x: 70, y: 120, t: "Staff A", s: "VLAN 10", type: "host" },
                        s1: { x: 240, y: 120, t: "Switch 1", s: "native 10", type: "switch" },
                        s2: { x: 440, y: 120, t: "Switch 2", s: "native 20", type: "switch" },
                        b: { x: 610, y: 50, t: "Staff B", s: "VLAN 10", type: "host" },
                        g: { x: 610, y: 190, t: "Guest B", s: "VLAN 20", type: "host" },
                    },
                    links: [["a", "s1"], ["s1", "s2", "trunk"], ["s2", "b"], ["s2", "g"]],
                };
                return topoFrames(net, [
                    { note: "The two ends of the trunk use different native VLANs." },
                    { n: { a: "act" }, l: { "a-s1": "act" }, pk: { on: "a-s1", t: "ARP" }, note: "Staff A sends an ARP request." },
                    { n: { s1: "act" }, pk: { at: "s1", t: "VLAN 10" }, note: "Switch 1 puts it in VLAN 10." },
                    { n: { s1: "act" }, l: { "s1-s2": "act" }, pk: { on: "s1-s2", t: "no tag" }, note: "VLAN 10 is native here, so the frame crosses the trunk without a tag." },
                    { n: { s2: "out" }, pk: { at: "s2", t: "VLAN 20", k: "out" }, note: "Switch 2 puts untagged frames into its native VLAN, 20." },
                    { n: { g: "out", b: "cmp" }, l: { "s2-g": "out" }, pk: { on: "s2-g", t: "ARP", k: "out" }, s: { b: "hears nothing" }, note: "The guest device receives the staff request. Staff B does not." },
                    { n: { s1: "done", s2: "done" }, s: { s1: "native 999", s2: "native 999" }, note: "<b>Conclusion.</b> Use the same unused native VLAN on both ends." },
                ]);
            },
        };
    }

    /* ---- 28. Link Aggregation and Switch Hardening */
    {
        {
            const net = { W: 680, H: 250, nodes: {
                lap: { x: 70, y: 40, t: "laptop", s: "...:37", type: "host" },
                till: { x: 70, y: 120, t: "till", s: "...:20", type: "host" },
                ph: { x: 70, y: 200, t: "phone", s: "...:99", type: "host" },
                sw: { x: 270, y: 120, t: "switch", type: "switch" },
                a: { x: 450, y: 50, t: "cable 1", type: "host", w: 90 },
                b: { x: 450, y: 190, t: "cable 2", type: "host", w: 90 },
                rt: { x: 620, y: 120, t: "router", s: "...:01", type: "router" },
            }, links: [["lap", "sw"], ["till", "sw"], ["ph", "sw"], ["sw", "a"], ["sw", "b"], ["a", "rt"], ["b", "rt"]] };
            VIZ["t28-lag-hash"] = {
                title: "Three senders share a two-cable bundle",
                legend: [["lg-act", "frame on its way"], ["lg-done", "working member"], ["lg-out", "failed"]],
                build() {
                    return topoFrames(net, [
                        { n: { a: "done", b: "done" }, note: "The switch has a two-cable bundle to the router. It hashes each frame to choose a cable." },
                        { n: { lap: "act", a: "done", b: "done" }, l: { "lap-sw": "act" }, pk: { on: "lap-sw", f: 0.5, t: "IPv4", k: "act" }, note: "The laptop sends to the router: <code>0x37 XOR 0x01 XOR 0x0800 = 2102</code>." },
                        { n: { a: "act", b: "done" }, l: { "sw-a": "act", "a-rt": "act" }, pk: { on: "sw-a", f: 0.55, t: "laptop", k: "act" }, note: "<code>2102 mod 2 = 0</code>, so cable 1. Every frame of this conversation goes the same way." },
                        { n: { till: "act", a: "done", b: "act" }, l: { "till-sw": "act", "sw-b": "act", "b-rt": "act" }, pk: { on: "sw-b", f: 0.55, t: "till", k: "act" }, note: "The till gives <code>2081 mod 2 = 1</code>: cable 2." },
                        { n: { ph: "act", a: "act", b: "done" }, l: { "ph-sw": "act", "sw-a": "act", "a-rt": "act" }, pk: { on: "sw-a", f: 0.55, t: "phone", k: "act" }, note: "The phone gives <code>2200 mod 2 = 0</code>: cable 1 again. The hash ignores how busy a cable is." },
                        { n: { a: "done", b: "done" }, l: { "sw-a": "done", "a-rt": "done", "sw-b": "done", "b-rt": "done" }, s: { a: "laptop, phone", b: "till" }, note: "Cable 1 carries two senders and cable 2 one." },
                        { n: { a: "out", b: "done" }, l: { "sw-a": "out", "a-rt": "out" }, s: { a: "no signal" }, note: "Cable 1 is cut. Both ends see the signal go and remove it from the bundle." },
                        { n: { a: "out", b: "act" }, l: { "sw-a": "out", "a-rt": "out", "sw-b": "act", "b-rt": "act" }, s: { b: "all three" }, pk: { on: "sw-b", f: 0.55, t: "laptop", k: "act" }, note: "Now <code>mod 1</code> leaves one choice. The laptop, till and phone all use cable 2." },
                        { n: { a: "out", b: "done" }, l: { "sw-a": "out", "a-rt": "out", "sw-b": "done", "b-rt": "done" }, s: { b: "half capacity" }, note: "<b>Conclusion.</b> A bundle keeps working when a member fails, with less capacity. No single conversation ever used both cables." },
                    ]);
                },
            };
        }
        {
            const load = (a, b, chips, st) => panesHTML([
                { title: "cable 1", items: a ? [{ text: a, cls: st[0] }] : [], empty: "idle" },
                { title: "cable 2", items: b ? [{ text: b, cls: st[1] }] : [], empty: "idle" },
            ]) + chipsHTML(chips, {});
            VIZ["t28-q-onecopy"] = {
                title: "Where the backup copies go",
                legend: [["lg-act", "sending"], ["lg-out", "wrong idea"], ["lg-done", "finished"]],
                options: [{ value: "sum", label: "Add up cables" }, { value: "hash", label: "Hash each copy" }],
                build(opt = "sum") {
                    if (opt === "sum") return [
                        { stage: load("", "", ["30 GB = 240 Gbit"], []), note: "One copy of 30 GB over one connection, on a bond of two cables." },
                        { stage: load("half?", "half?", ["2 Gbit/s", "120 s"], ["is-out", "is-out"]), note: "The wrong idea splits one conversation over both cables." },
                        { stage: load("all 240 Gbit", "", ["1 Gbit/s"], ["is-act", ""]), note: "A bond sends one conversation down one cable only." },
                        { stage: load("120 Gbit sent", "", ["at 120 s"], ["is-act", ""]), note: "At 120 s, when the copy was expected to end, it is only half done." },
                        { stage: load("200 Gbit sent", "", ["at 200 s"], ["is-act", ""]), note: "The second cable is still idle. Nothing moves the conversation onto it." },
                        { stage: load("done", "", ["240 s, not 120 s"], ["is-done", ""]), note: "<b>Conclusion.</b> The other cable stayed idle. The copy took twice as long as predicted." },
                    ];
                    return [
                        { stage: load("", "", ["2 copies of 240 Gbit"], []), note: "Now the server sends one copy to the laptop and one to the till." },
                        { stage: load("", "to laptop", ["2135 is odd"], ["", "is-act"]), note: "Laptop: <code>0x0857 = 2135</code>, so cable 2." },
                        { stage: load("to till", "to laptop", ["2112 is even"], ["is-act", "is-act"]), note: "Till: <code>0x0840 = 2112</code>, so cable 1." },
                        { stage: load("120 Gbit sent", "120 Gbit sent", ["120 s"], ["is-act", "is-act"]), note: "Each copy runs at 1 Gbit/s. After 120 s both are half done." },
                        { stage: load("200 Gbit sent", "200 Gbit sent", ["at 200 s"], ["is-act", "is-act"]), note: "Neither copy slows the other, because each has its own cable." },
                        { stage: load("done", "done", ["240 s", "60 GB moved"], ["is-done", "is-done"]), note: "<b>Conclusion.</b> The bond helps with two conversations: both copies finish in 240 s." },
                    ];
                },
            };
            VIZ["t28-q-storm"] = {
                title: "Which of the 200 broadcasts get through",
                legend: [["lg-done", "passed"], ["lg-out", "dropped"], ["lg-act", "now"]],
                build() {
                    const at = [[0, 5], [1, 15], [2, 25], [3, 35], [3.4, 39]];
                    const g = (n, drops) => plotHTML({ W: 640, H: 230, xmax: 4, ymax: 50, xt: [0, 1, 2, 3, [4, "4 s"]], yt: [0, 10, 20, 30, 40, 50], xl: "time", yl: "passed",
                        series: n > 1 ? [{ pts: at.slice(0, n), k: "done" }] : [], dots: [[at[n - 1][0], at[n - 1][1], "act", String(at[n - 1][1])]] }) + chipsHTML(drops, {});
                    return [
                        { stage: g(1, ["jar holds 5"]), note: "At time 0 the jar is full. The first <code>5</code> broadcasts pass at once." },
                        { stage: g(2, ["+10 per second"]), note: "After 1 s the jar has refilled 10 times: <code>15</code> passed in total." },
                        { stage: g(3, ["others are dropped"]), note: "After 2 s, <code>25</code>. Frames that find the jar empty are dropped." },
                        { stage: g(4, ["59 sent a second"]), note: "After 3 s, <code>35</code>. The phone sends far faster than the refill." },
                        { stage: g(5, ["5 + 34 tokens"]), note: "In the last 0.4 s four more tokens arrive: 34 refills in all." },
                        { stage: g(5, ["39 passed", "161 dropped"]), note: "<b>Conclusion.</b> At 3.4 s: 5 + 34 = <code>39</code> passed and 161 dropped, as the counter showed." },
                    ];
                },
            };
        }
        {
            VIZ["t28-q-till"] = {
                title: "Where the till's ARP question dies",
                legend: [["lg-act", "sending"], ["lg-out", "dropped"], ["lg-done", "answered"]],
                build() {
                    return lanesFrames(["Till", "Switch", "Router"], [
                        { at: "Switch", t: "list: .37 only", note: "The allowed list was built from DHCP leases. Only the laptop is in it." },
                        { from: "Till", to: "Switch", t: "who has .1? I am .20", lost: true, note: "The till asks for the router. Its pair <code>.20 / ...:20</code> is not listed, so the frame is dropped." },
                        { from: "Till", to: "Switch", t: "asks twice more", lost: true, note: "Both retries are dropped too. The counter reaches <code>3</code>." },
                        { at: "Till", t: "INCOMPLETE", k: "out", note: "No answer arrived, so the till has no MAC for its gateway." },
                        { at: "Switch", t: "add .20 = ...:20", k: "act", note: "Chen adds a static binding for the till." },
                        { from: "Till", to: "Router", t: "who has .1? I am .20", note: "The question now passes the check and reaches the router." },
                        { from: "Router", to: "Till", t: ".1 is at ...:01", k: "done", note: "<b>Conclusion.</b> The till works again. Every fixed-address device needs its own binding before inspection is turned on." },
                    ]);
                },
            };
        }
        {
            const net = { W: 680, H: 260, nodes: {
                lap: { x: 90, y: 60, t: "laptop", s: ".1 = ...:99", type: "host" },
                sw: { x: 340, y: 60, t: "switch", type: "switch" },
                rt: { x: 590, y: 60, t: "router", s: "...:01", type: "router" },
                ph: { x: 340, y: 195, t: "port4 device", s: "...:99", type: "host", w: 130 },
            }, links: [["lap", "sw"], ["sw", "rt"], ["sw", "ph", "port4"]] };
            VIZ["t28-q-mac"] = {
                title: "Trace the false MAC to its port",
                legend: [["lg-act", "looking"], ["lg-out", "bad"], ["lg-done", "good"]],
                build() {
                    return topoFrames(net, [
                        { n: { lap: "out" }, note: "The laptop's cache maps <code>192.168.10.1</code> to <code>...:99</code>, not the router's <code>...:01</code>." },
                        { n: { lap: "out" }, l: { "lap-sw": "out", "sw-ph": "out" }, pk: { on: "sw-ph", f: 0.5, t: "gateway traffic", k: "out" }, note: "So everything for the Internet goes to the wrong device." },
                        { n: { sw: "act" }, t: { sw: "fdb get ...:99" }, note: "Chen asks the switch where <code>...:99</code> is." },
                        { n: { sw: "act", ph: "out" }, l: { "sw-ph": "act" }, note: "The answer is <code>port4</code>. The real router is on <code>port1</code>." },
                        { n: { ph: "out" }, l: { "sw-ph": "out" }, lt: { "sw-ph": "disabled" }, note: "Chen disables <code>port4</code>. The device can no longer repeat its claim." },
                        { n: { lap: "act", rt: "act" }, l: { "lap-sw": "act", "sw-rt": "act", "sw-ph": "out" }, lt: { "sw-ph": "disabled" }, s: { lap: "cache empty" }, pk: { on: "sw-rt", f: 0.5, t: "who has .1?", k: "act" }, note: "The laptop flushes its cache and asks again." },
                        { n: { lap: "done", rt: "done" }, l: { "lap-sw": "done", "sw-rt": "done", "sw-ph": "out" }, lt: { "sw-ph": "disabled" }, s: { lap: ".1 = ...:01" }, note: "<b>Conclusion.</b> The router answers and the laptop holds <code>...:01</code>. Fix the cause at the switch, then add inspection." },
                    ]);
                },
            };
        }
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
                    f(["31", "13", "next in line"], ["15", "-", "gets ACK"], { 1: "done", "0,2": "cmp" }, "ACK", "is-done", "<b>Conclusion.</b> Random waits spread the senders out, a freeze keeps their place, and a doubled window follows a failure."),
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
            legend: [["lg-act", "frame here"], ["lg-out", "dropped or leaked"], ["lg-done", "stopped"]],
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
                    { n: { g: "act", r: "cmp" }, s: { r: "rule: 0 hits" }, pk: { at: "g", t: "delivered" }, note: "The router's new rule never matched: no frame reached it." },
                    { n: { r: "cmp", g: "out" }, s: { r: "rule: 0 hits" }, pk: { at: "g", t: "leaked", k: "out" }, note: "<b>Conclusion.</b> A router rule cannot filter traffic inside one subnet that the AP forwards." },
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

    /* ---- 31. Mobile, Satellite and Other Wireless Networks */
    {
        VIZ["t31-handover"] = {
            title: "A handover moves the tunnel, not the address",
            legend: [["lg-act", "working now"], ["lg-cmp", "getting ready"], ["lg-done", "complete"]],
            build() {
                const net = {
                    W: 680, H: 290,
                    nodes: {
                        ue: { x: 70, y: 140, t: "Dora's phone", s: "100.64.50.7", type: "host" },
                        a: { x: 255, y: 55, t: "gNB A", s: "10.50.0.1", type: "ap" },
                        b: { x: 255, y: 225, t: "gNB B", s: "10.50.0.2", type: "ap" },
                        upf: { x: 445, y: 140, t: "UPF", s: "10.50.0.100", type: "router" },
                        web: { x: 610, y: 140, t: "Website", s: "203.0.113.10", type: "server" },
                    },
                    links: [["ue", "a"], ["ue", "b"], ["a", "upf"], ["b", "upf"], ["upf", "web"]],
                };
                const toA = [[445, 35, "UPF tunnel end: gNB A, TEID 0x1001"]];
                const toB = [[445, 35, "UPF tunnel end: gNB B, TEID 0x2002"]];
                return topoFrames(net, [
                    { n: { ue: "act", a: "act" }, hide: ["ue-b"], caps: toA, note: "Dora walks with her phone on gNB A. The core knows the tunnel to A for her session." },
                    { n: { web: "act" }, hide: ["ue-b"], l: { "upf-web": "act" }, pk: { on: "upf-web", f: 0.5, t: "to .50.7", k: "act" }, caps: toA, note: "The website answers to the phone's address <code>100.64.50.7</code>. The packet reaches the UPF." },
                    { n: { upf: "act" }, hide: ["ue-b"], l: { "a-upf": "act" }, pk: { on: "a-upf", f: 0.5, t: "GTP 0x1001", k: "act" }, caps: toA, note: "The UPF wraps it in GTP-U and sends it to gNB A with tunnel number <code>0x1001</code>." },
                    { n: { a: "act", ue: "done" }, hide: ["ue-b"], l: { "ue-a": "act" }, pk: { on: "ue-a", f: 0.5, t: "radio", k: "act" }, caps: toA, note: "gNB A removes the wrapping and sends the inner packet over the radio." },
                    { n: { ue: "act", b: "cmp" }, l: { "ue-b": "cmp" }, lt: { "ue-a": "weaker", "ue-b": "stronger" }, caps: toA, note: "Dora walks on. The phone measures that B is now stronger and reports this to A." },
                    { n: { a: "act", b: "cmp" }, hide: ["ue-b"], lt: { "ue-a": "move to B" }, l: { "ue-a": "act" }, caps: toA, note: "The network decides on a handover. B prepares a place, and A tells the phone to move." },
                    { n: { ue: "act", b: "act" }, hide: ["ue-a"], l: { "ue-b": "act" }, caps: toA, note: "The phone leaves A and joins B. For a moment the core still points at A." },
                    { n: { b: "act", upf: "act" }, hide: ["ue-a"], l: { "b-upf": "act" }, caps: toB, note: "The core is told. The UPF changes the tunnel end to gNB B with <code>0x2002</code>." },
                    { n: { upf: "act" }, hide: ["ue-a"], l: { "b-upf": "act" }, pk: { on: "b-upf", f: 0.5, t: "GTP 0x2002", k: "act" }, caps: toB, note: "The next reply goes down the new tunnel." },
                    { n: { ue: "done", b: "done", upf: "done" }, hide: ["ue-a"], l: { "ue-b": "done", "b-upf": "done", "upf-web": "done" }, caps: toB, note: "<b>Conclusion.</b> The tunnel moved and the address stayed <code>100.64.50.7</code>, so connections carry on." },
                ]);
            },
        };

        VIZ["t31-q-geo-trips"] = {
            title: "Three round trips at 584 ms each",
            legend: [["lg-act", "this step"], ["lg-done", "complete"]],
            build() {
                return lanesFrames(["Laptop", "Website"], [
                    { note: "A new HTTPS page over a GEO-like link. One round trip is 584 ms." },
                    { from: "Laptop", to: "Website", t: "TCP SYN", time: "0 ms", note: "The laptop asks to open a connection." },
                    { from: "Website", to: "Laptop", t: "SYN-ACK", time: "584 ms", note: "<b>Round trip 1</b> ends. TCP is open." },
                    { from: "Laptop", to: "Website", t: "ClientHello", note: "The laptop starts TLS." },
                    { from: "Website", to: "Laptop", t: "ServerHello ... Finished", time: "1172 ms", note: "<b>Round trip 2</b> ends. Keys are agreed." },
                    { from: "Laptop", to: "Website", t: "Finished + GET /", note: "The request goes with the last handshake message." },
                    { from: "Website", to: "Laptop", t: "the page", time: "1756 ms", note: "<b>Round trip 3</b> ends. The small page has arrived." },
                    { hl: { Laptop: "done", Website: "done" }, note: "<b>Conclusion.</b> Three waits of 584 ms make about 1.75 s, whatever the bandwidth." },
                ]);
            },
        };

        VIZ["t31-q-black-hole"] = {
            title: "Finding the black hole and using the backup",
            legend: [["lg-act", "probe"], ["lg-out", "lost"], ["lg-done", "working"]],
            build() {
                const net = {
                    W: 680, H: 280,
                    nodes: {
                        r: { x: 90, y: 135, t: "Router", s: "shop", type: "router" },
                        isp: { x: 300, y: 55, t: "ISP", s: "NorthLine", type: "router" },
                        mob: { x: 300, y: 215, t: "Mobile", s: "100.64.31.1", type: "router" },
                        web: { x: 580, y: 135, t: "Website", s: "203.0.113.10", type: "server" },
                    },
                    links: [["r", "isp", "wan0"], ["r", "mob", "wan1"], ["isp", "web"], ["mob", "web"]],
                };
                return topoFrames(net, [
                    { n: { r: "act" }, l: { "r-isp": "act", "isp-web": "out" }, note: "The fault is past NorthLine's first router. <code>wan0</code> stays up." },
                    { n: { isp: "act" }, l: { "r-isp": "act" }, pk: { on: "r-isp", f: 0.5, t: "ping", k: "act" }, note: "A ping to <code>198.51.100.1</code> is answered. The line looks fine." },
                    { n: { r: "act" }, l: { "r-isp": "act", "isp-web": "out" }, pk: { on: "isp-web", f: 0.45, t: "lost", k: "out" }, note: "A ping through <code>wan0</code> to the website gets no reply." },
                    { n: { mob: "act", web: "done" }, l: { "r-mob": "act", "mob-web": "act", "isp-web": "out" }, pk: { on: "mob-web", f: 0.5, t: "ping ok", k: "done" }, note: "The same ping through <code>wan1</code> is answered. The backup works." },
                    { n: { r: "act" }, l: { "r-isp": "out", "isp-web": "out" }, lt: { "r-isp": "route removed" }, note: "Chen removes the default route over <code>wan0</code>." },
                    { n: { r: "done", mob: "done", web: "done" }, l: { "r-isp": "out", "r-mob": "done", "mob-web": "done" }, pk: { on: "r-mob", f: 0.5, t: "traffic", k: "done" }, note: "<b>Conclusion.</b> Probe far addresses, not the first hop. The metric 200 route now carries the traffic." },
                ]);
            },
        };
    }

    /* ---- 32. The IPv4 Header, Fragmentation and Path MTU */
    {
        VIZ["t32-pmtud"] = {
            title: "Path MTU Discovery, and what a filter does to it",
            legend: [["lg-act", "in motion"], ["lg-done", "learned"], ["lg-out", "dropped"]],
            options: [{ value: "ok", label: "ICMP gets back" }, { value: "hole", label: "ICMP is filtered" }],
            build(opt = "ok") {
                const net = {
                    W: 680, H: 190,
                    nodes: {
                        pc: { x: 60, y: 80, t: "Laptop", s: "path MTU 1500", type: "host" },
                        r1: { x: 180, y: 80, t: "Shop", type: "router" },
                        isp: { x: 300, y: 80, t: "ISP", type: "router" },
                        core: { x: 470, y: 80, t: "Core", type: "router" },
                        web: { x: 610, y: 80, t: "Web", s: "203.0.113.10", type: "server" },
                    },
                    links: [["pc", "r1"], ["r1", "isp"], ["isp", "core", "MTU 1400"], ["core", "web"]],
                };
                const learned = { pc: "path MTU 1400" };
                const start = [
                    { n: { pc: "act" }, pk: { at: "pc", t: "1500, DF" }, note: "The laptop assumes its own link's MTU, <code>1500</code>, and sets DF." },
                    { n: { r1: "act" }, l: { "pc-r1": "act" }, pk: { on: "pc-r1", t: "1500, DF" }, note: "The first link carries it." },
                    { n: { isp: "act" }, l: { "r1-isp": "act" }, pk: { on: "r1-isp", t: "1500, DF" }, note: "It reaches NorthLine's router." },
                    { n: { isp: "out" }, l: { "isp-core": "out" }, pk: { at: "isp", t: "too big", k: "out" }, note: "The next link takes only <code>1400</code>. DF forbids cutting, so the packet is dropped." },
                ];
                if (opt === "hole") {
                    return topoFrames(net, start.concat([
                        { n: { isp: "cmp" }, l: { "r1-isp": "out" }, pk: { on: "r1-isp", t: "ICMP lost", k: "out" }, note: "The router reports the problem, but a filter drops the ICMP message." },
                        { n: { pc: "act" }, pk: { at: "pc", t: "wait" }, note: "The laptop hears nothing. Its estimate stays at <code>1500</code>." },
                        { n: { isp: "out", pc: "act" }, l: { "isp-core": "out" }, pk: { at: "isp", t: "resent, too big", k: "out" }, note: "It sends the same size again. It is dropped again." },
                        { n: { pc: "out", web: "idle" }, note: "<b>Conclusion.</b> Without the ICMP message classic PMTUD cannot learn: this is a black hole." },
                    ]));
                }
                return topoFrames(net, start.concat([
                    { n: { isp: "act" }, l: { "r1-isp": "act" }, pk: { on: "r1-isp", t: "mtu = 1400" }, note: "The router sends ICMP type 3 code 4 with the next-hop MTU." },
                    { n: { pc: "act" }, l: { "pc-r1": "act" }, pk: { on: "pc-r1", t: "mtu = 1400" }, note: "The message reaches the laptop." },
                    { n: { pc: "done" }, s: learned, pk: { at: "pc", t: "1400, DF", k: "done" }, note: "The laptop caches <code>1400</code> for this destination and makes smaller packets." },
                    { n: { core: "done" }, l: { "isp-core": "done" }, s: learned, pk: { on: "isp-core", t: "1400, DF", k: "done" }, note: "The smaller packet fits the narrow link." },
                    { n: { pc: "done", web: "done" }, l: { "core-web": "done" }, s: learned, note: "<b>Conclusion.</b> One dropped packet and one ICMP message taught the sender the size." },
                ]));
            },
        };

        VIZ["t32-q-split"] = {
            title: "Splitting 1,480 data bytes for a 1,400-byte link",
            legend: [["lg-act", "working on"], ["lg-done", "fits"], ["lg-out", "not allowed"]],
            options: [{ value: "right", label: "Multiple of 8" }, { value: "wrong", label: "Fill to the brim" }],
            build(opt = "right") {
                const whole = packetHTML([["IP", "20"], ["data", "1480 bytes", "cmp"]], { title: "arrives: 1500 bytes, DF 0" });
                const link = rowHTML("Next link", [{ t: "MTU 1400", c: "is-act" }]);
                const f = (a, b) => stackHTML(whole, link, a, b);
                const room = rowHTML("Room for data", [{ t: "1400 − 20 = 1380", c: "is-act" }]);
                if (opt === "wrong") {
                    return [
                        { stage: f(), note: "A 1,500-byte packet must be cut." },
                        { stage: f(room), note: "A header takes 20 bytes, which leaves <code>1380</code>." },
                        { stage: f(room, rowHTML("Field rule", [{ t: "offset counts 8-byte units", c: "is-cmp" }])), note: "The second piece must state its start as a count of 8-byte units." },
                        { stage: f(packetHTML([["IP", "20"], ["data", "1380 bytes", "act"]], { title: "first piece: 1400" })), note: "Put all 1,380 bytes in the first piece." },
                        { stage: f(packetHTML([["IP", "20"], ["data", "1380 bytes", "act"]], { title: "first piece: 1400" }), rowHTML("Next offset", [{ t: "1380 ÷ 8 = 172.5", c: "is-out" }])), note: "The next offset is not a whole number." },
                        { stage: f(rowHTML("Result", [{ t: "cannot be written in the field", c: "is-out" }])), note: "<b>Conclusion.</b> Every piece but the last needs a multiple of 8 data bytes." },
                    ];
                }
                const p1 = packetHTML([["IP", "20"], ["data", "1376 bytes", "done"]], { title: "piece 1: 1396, offset 0, MF 1" });
                const p2 = packetHTML([["IP", "20"], ["data", "104 bytes", "done"]], { title: "piece 2: 124, offset 172, MF 0" });
                return [
                    { stage: f(), note: "A 1,500-byte packet must be cut." },
                    { stage: f(room), note: "A header takes 20 bytes, which leaves <code>1380</code>." },
                    { stage: f(room, rowHTML("Round down", [{ t: "172 × 8 = 1376", c: "is-act" }])), note: "Round down to a multiple of 8." },
                    { stage: f(p1), note: "The first piece carries bytes 0 to 1375." },
                    { stage: f(p1, rowHTML("Left over", [{ t: "1480 − 1376 = 104", c: "is-act" }])), note: "<code>104</code> bytes remain." },
                    { stage: f(p1, p2), note: "<b>Conclusion.</b> Two pieces, 1396 and 124 bytes. The offset field of the second is 1376 ÷ 8 = 172." },
                ];
            },
        };

        VIZ["t32-q-search"] = {
            title: "Halving the range to find the largest ping that passes",
            legend: [["lg-act", "tested now"], ["lg-done", "passes"], ["lg-out", "lost"]],
            build() {
                const sizes = [1372, 1373, 1375, 1378, 1384, 1397, 1422, 1472];
                const marks = {};
                const show = (msg) => stackHTML(chipsHTML(sizes.map(String), Object.assign({}, marks)), rowHTML("Now", [msg]));
                const frames = [{ stage: show("ping -M do -s N"), note: "Eight data sizes that Chen will try, from small to large." }];
                const test = (size, ok, msg, note) => {
                    const i = sizes.indexOf(size);
                    marks[i] = "is-act";
                    frames.push({ stage: show(`send ${size}`), note: `Send <code>-s ${size}</code>.` });
                    marks[i] = ok ? "is-done" : "is-out";
                    frames.push({ stage: show(msg), note });
                };
                test(1372, true, "1372 passes", "A reply arrives, so the answer is at least <code>1372</code>.");
                test(1472, false, "1472 lost", "No reply and no ICMP message.");
                test(1422, false, "1422 lost", "The middle of the range fails too.");
                test(1397, false, "1397 lost", "The upper limit moves down.");
                [1384, 1378, 1375, 1373].forEach((s) => (marks[sizes.indexOf(s)] = "is-out"));
                frames.push({ stage: show("1384, 1378, 1375, 1373 lost"), note: "Four more halvings all fail." });
                frames.push({ stage: show("1372 + 28 = 1400"), note: "<b>Conclusion.</b> The largest ping is <code>1372</code>, so the path MTU is <code>1400</code>." });
                return frames;
            },
        };

        VIZ["t32-q-compare"] = {
            title: "What changes between the laptop and the web server",
            legend: [["lg-act", "changed"], ["lg-done", "same"]],
            build() {
                const rows = [[["Ver", 4], ["IHL", 4], ["DSCP/ECN", 8], ["Total length", 16]], [["Identification", 16], ["Flags", 3], ["Offset", 13]],
                    [["TTL", 8], ["Protocol", 8], ["Checksum", 16]], [["Source address", 32]], [["Destination address", 32]]];
                const values = { Ver: "4", IHL: "5", "DSCP/ECN": "b8", "Total length": "36", Identification: "24543", Flags: "DF", Offset: "0", TTL: "64", Protocol: "ICMP", Checksum: "d369", "Source address": "192.168.10.37", "Destination address": "203.0.113.10" };
                const marks = {};
                const shot = (note) => ({ stage: fieldsHTML(rows, { values: Object.assign({}, values), marks: Object.assign({}, marks) }), note });
                const set = (names, state) => names.forEach((n) => (marks[n] = state));
                const frames = [shot("The header as it leaves the laptop.")];
                set(["Ver", "IHL", "DSCP/ECN", "Total length"], "done");
                frames.push(shot("The first word <code>45b8 0024</code> is equal at both ends."));
                set(["Identification", "Flags", "Offset"], "done");
                frames.push(shot("Identification, DF and offset are equal: no fragmentation."));
                values.TTL = "61";
                set(["TTL"], "act");
                set(["Protocol"], "done");
                frames.push(shot("Three routers lowered the TTL from <code>64</code> to <code>61</code>."));
                values["Source address"] = "198.51.100.7";
                set(["Source address"], "act");
                frames.push(shot("The shop router's NAT replaced the source address."));
                set(["Destination address"], "done");
                frames.push(shot("The destination address is unchanged."));
                values.Checksum = "76fc";
                set(["Checksum"], "act");
                frames.push(shot("<b>Conclusion.</b> TTL and source address changed, so the checksum changed to <code>76fc</code>."));
                return frames;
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
                    return stackHTML(svgHTML(660, 110, body), tableHTML("Blocks in 10.20.4.0/22", ["Group", "Size", "Range"], rows, marks));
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
            legend: [["lg-act", "this route"], ["lg-done", "wanted and covered"], ["lg-out", "wrong: extra or missed"], ["lg-cmp", "compared or extra"]],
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
                    { n: { site: "out", pc: "out" }, pk: { at: "pc", t: "TTL exceeded", k: "out" }, note: "<b>Conclusion.</b> The packet crossed the same cable five times and reached nothing." },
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

    /* ---- 34. ICMP in Depth */
    {
        VIZ["t34-error-path"] = {
            title: "How an ICMP error finds its way back to your program",
            legend: [["lg-act", "working now"], ["lg-out", "dropped"], ["lg-done", "delivered"]],
            build() {
                const net = {
                    W: 680, H: 240,
                    nodes: {
                        lap: { x: 80, y: 80, t: "Laptop", s: "192.168.10.37", type: "host" },
                        shop: { x: 270, y: 80, t: "Shop", s: "192.168.10.1", type: "router" },
                        isp: { x: 450, y: 80, t: "ISP", s: "198.51.100.1", type: "router" },
                        web: { x: 610, y: 80, t: "Web", s: "203.0.113.10", type: "server" },
                    },
                    links: [["lap", "shop"], ["shop", "isp"], ["isp", "web"]],
                };
                const cap = (t) => [[340, 215, t]];
                return topoFrames(net, [
                    { n: { lap: "act" }, pk: { at: "lap", t: "UDP, TTL 2" }, caps: cap("a program sends a probe to port 33435"), note: "The laptop sends a UDP probe with TTL <code>2</code> to port <code>33435</code>." },
                    { n: { shop: "act" }, l: { "lap-shop": "act" }, pk: { on: "lap-shop", t: "TTL 2" }, caps: cap("first router"), note: "The shop router receives it." },
                    { n: { isp: "act" }, l: { "shop-isp": "act" }, pk: { on: "shop-isp", t: "TTL 1" }, caps: cap("each router lowers TTL by one"), note: "The shop router lowers the TTL to <code>1</code> and forwards the packet." },
                    { n: { isp: "out" }, pk: { at: "isp", t: "TTL 0: drop", k: "out" }, caps: cap("the packet ends here"), note: "At NorthLine's router the TTL would reach <code>0</code>, so the packet is dropped." },
                    { n: { isp: "act" }, caps: cap("not an ICMP error, not a broadcast, budget left"), note: "The router checks its rules and its rate limit. An error is allowed." },
                    { n: { isp: "act" }, pk: { at: "isp", t: "type 11, code 0" }, caps: cap("quote: 198.51.100.7 to 203.0.113.10, UDP, port 33435"), note: "It builds <b>time exceeded</b> and copies the start of your packet into it." },
                    { n: { shop: "act" }, l: { "shop-isp": "act" }, pk: { on: "shop-isp", t: "time exceeded", k: "act" }, caps: cap("a new IP packet: 198.51.100.1 to 198.51.100.7"), note: "The error is a new packet. It goes to the shop's public address, the source after NAT." },
                    { n: { lap: "act" }, l: { "lap-shop": "act" }, pk: { on: "lap-shop", t: "time exceeded", k: "act" }, caps: cap("the NAT router rewrites the quote back to the laptop address"), note: "The shop router passes it on. Its NAT restores your private address, also inside the quote." },
                    { n: { lap: "act" }, pk: { at: "lap", t: "read the quote" }, caps: cap("quoted ports tell which socket sent it"), note: "The laptop reads the quoted ports and finds the program that sent the probe." },
                    { n: { lap: "done", isp: "done" }, pk: { at: "lap", t: "hop 2 found", k: "done" }, caps: cap("sender of the error = address of hop 2"), note: "<b>Conclusion.</b> The error names its sender and quotes your packet, so it reaches the right program." },
                ]);
            },
        };

        VIZ["t34-q-prohibited"] = {
            title: "Reading a refusal from a filter",
            legend: [["lg-act", "now"], ["lg-out", "refused"], ["lg-done", "found"]],
            build() {
                const actors = ["Laptop", "Core router", "Mail server"];
                return lanesFrames(actors, [
                    { state: { Laptop: "wants port 25" }, note: "The laptop wants to reach <code>203.0.113.25</code> port 25." },
                    { from: "Laptop", to: "Core router", t: "SYN to port 25", note: "The first TCP packet travels towards the mail server." },
                    { at: "Core router", t: "filter matches", k: "out", keep: true, state: { "Core router": "rejects" }, note: "A rule on the core router refuses it. The packet never reaches the mail server." },
                    { from: "Core router", to: "Laptop", t: "ICMP type 3, code 13", k: "out", note: "The router answers: communication administratively prohibited." },
                    { at: "Laptop", t: "nc: No route to host", k: "cmp", keep: true, note: "Linux reports this error to <code>nc</code> in words that sound like routing." },
                    { at: "Laptop", t: "read sender and code", state: { Laptop: "192.0.2.2, !X" }, note: "The capture shows the sender <code>192.0.2.2</code> and admin prohibited." },
                    { hl: { "Core router": "done" }, state: { "Core router": "fix the rule" }, note: "<b>Conclusion.</b> A filter on 192.0.2.2 refused the traffic. Its owner must change it." },
                ]);
            },
        };

        VIZ["t34-q-ratelimit"] = {
            title: "Why 63.3% loss at a middle hop is harmless",
            legend: [["lg-act", "now"], ["lg-out", "no report"], ["lg-done", "fine"]],
            build() {
                const rows = [["198.51.100.1", "30", "?"], ["192.0.2.2", "30", "?"], ["203.0.113.10", "30", "?"]];
                const show = (r, m, chips) => stackHTML(tableHTML("mtr, 30 rounds", ["Hop", "Sent", "Loss"], r, m), rowHTML("Hop 2 router", chips));
                const full = [["198.51.100.1", "30", "63.3%"], ["192.0.2.2", "30", "0.0%"], ["203.0.113.10", "30", "0.0%"]];
                return [
                    { stage: show(rows, {}, ["limit: 1 per second per target"]), note: "Thirty probes go to each hop, five per second." },
                    { stage: show([rows[0], rows[1], ["203.0.113.10", "30", "0.0%"]], { 2: "done" }, ["forwards every packet"]), note: "Read the last row first. The destination loses <b>nothing</b>." },
                    { stage: show(full, { 0: "out" }, ["forwards every packet", { t: "some reports not written", c: "is-out" }]), note: "Hop 2 shows <code>63.3%</code>, but later probes passed through it without loss." },
                    { stage: show(full, { "0,2": "act" }, [{ t: "30 x 0.633 = 19 unanswered", c: "is-act" }]), note: "That is <code>19</code> probes to hop 2 with no reply." },
                    { stage: show(full, {}, ["mtr: 19", { t: "ping -t 2: 20 - 9 = 11", c: "is-act" }]), note: "A separate ping ending at the same router left <code>11</code> unanswered." },
                    { stage: show(full, {}, ["19 + 11 = 30", { t: "IcmpOutRateLimitHost 30", c: "is-done" }]), note: "The router's counter shows exactly <code>30</code> suppressed reports." },
                    { stage: show(full, { 1: "done", 2: "done" }, [{ t: "no fault: do not open a ticket", c: "is-done" }]), note: "<b>Conclusion.</b> The loss is in the reporting, not in the forwarding." },
                ];
            },
        };

        VIZ["t34-q-ecmp"] = {
            title: "One bad router among two equal paths",
            legend: [["lg-act", "this flow"], ["lg-out", "fails"], ["lg-done", "works"]],
            options: [{ value: "bad", label: "Flow hashed to RB" }, { value: "good", label: "Flow hashed to RA" }],
            build(opt = "bad") {
                const good = opt === "good";
                const mid = good ? "ra" : "rb";
                const net = {
                    W: 680, H: 280,
                    nodes: {
                        lap: { x: 70, y: 130, t: "Laptop", type: "host" },
                        nl: { x: 230, y: 130, t: "ISP", s: "hash", type: "router" },
                        ra: { x: 390, y: 55, t: "RA", s: "192.0.2.10", type: "router" },
                        rb: { x: 390, y: 205, t: "RB", s: "192.0.2.18", type: "router" },
                        core: { x: 520, y: 130, t: "Core", s: "192.0.2.2", type: "router" },
                        web: { x: 620, y: 40, t: "Web", type: "server" },
                    },
                    links: [["lap", "nl"], ["nl", "ra"], ["nl", "rb"], ["ra", "core"], ["rb", "core"], ["core", "web"]],
                };
                const link = "nl-" + mid;
                const down = { "rb-core": "out" };
                const frames = [
                    { l: {}, pk: { at: "lap", t: "new flow" }, note: "A new connection has its own ports, so it gets its own hash." },
                    { n: { nl: "act" }, l: { "lap-nl": "act" }, pk: { on: "lap-nl", t: "SYN" }, note: "The packet reaches NorthLine's router." },
                    { n: { nl: "act", [mid]: "act" }, l: { [link]: "act" }, pk: { on: link, t: "SYN" }, note: good ? "The hash picks <b>RA</b> for this flow." : "The hash picks <b>RB</b> for this flow." },
                ];
                if (good) {
                    frames.push(
                        { n: { core: "act" }, l: { "ra-core": "act" }, pk: { on: "ra-core", t: "SYN" }, note: "RA forwards it to the core router." },
                        { n: { web: "done" }, l: { "core-web": "done" }, pk: { at: "web", t: "200", k: "done" }, note: "The server answers with <code>200</code>." },
                        { n: { ra: "done", web: "done" }, pk: { at: "lap", t: "5 of 12 OK", k: "done" }, note: "<b>Conclusion.</b> Flows on RA work, so the server looks healthy to them." });
                } else {
                    frames.push(
                        { n: { rb: "out" }, l: down, pk: { at: "rb", t: "dropped", k: "out" }, note: "RB does not forward the packet." },
                        { n: { rb: "cmp" }, l: down, pk: { on: "nl-rb", f: 0.45, t: "TTL error", k: "cmp" }, note: "A TTL 3 probe still gets an answer from RB, so hop 3 looks normal." },
                        { n: { rb: "out", lap: "out" }, l: down, pk: { at: "lap", t: "000", k: "out" }, note: "<b>Conclusion.</b> Flows on RB fail. Hold one flow fixed and trace it to name the router." });
                }
                return topoFrames(net, frames);
            },
        };
    }

    /* ---- 35. DHCP in Depth */
    {
        /* theory: the measured life of a 2-minute lease */
        VIZ["t35-lease-life"] = {
            title: "A 2-minute lease when the server stops",
            legend: [["lg-act", "sent now"], ["lg-out", "unanswered"], ["lg-done", "answered"]],
            build() {
                const actors = [{ id: "L", t: "Laptop" }, { id: "S", t: "Server", s: "192.168.10.1" }];
                return lanesFrames(actors, [
                    { state: { L: "BOUND" }, note: "The laptop holds <code>192.168.10.37</code>. The server's last ACK gave: lease 120 s, T1 53 s, T2 98 s." },
                    { from: "S", to: "L", t: "ACK: 120 s", k: "done", keep: true, time: "0 s", note: "The last answer the server ever sends. All times count from here." },
                    { at: "S", t: "server stops", k: "out", keep: true, note: "The server is switched off. The laptop does not notice." },
                    { from: "L", to: "S", t: "REQUEST (unicast)", lost: true, time: "+52 s", state: { L: "RENEWING" }, note: "Around T1 the laptop asks its own server to extend the lease. Nothing comes back." },
                    { from: "L", to: "S", t: "5 more, unicast", lost: true, time: "+88 s", note: "It keeps asking the same server: <b>6</b> unicast requests between +52 s and +88 s." },
                    { from: "L", to: "S", t: "REQUEST (broadcast)", lost: true, time: "+100 s", state: { L: "REBINDING" }, note: "Past T2 it broadcasts, so that <b>any</b> server may answer." },
                    { from: "L", to: "S", t: "REQUEST (broadcast)", lost: true, time: "+118 s", note: "One more try, 2 seconds before the end." },
                    { at: "L", t: "lease over: drop .37", k: "out", keep: true, state: { L: "INIT" }, note: "At +120 s the laptop must stop using the address. Now users notice." },
                    { from: "L", to: "S", t: "DISCOVER", lost: true, time: "+121 s", state: { L: "SELECTING" }, note: "It starts again from <code>0.0.0.0</code>." },
                    { hl: { L: "out" }, note: "<b>Conclusion.</b> The outage stayed hidden for the rest of the lease, then the address went." },
                ]);
            },
        };

        /* q1: DORA goes through the relay, renewal does not */
        VIZ["t35-q-relay"] = {
            title: "Why only the renewal is blocked",
            legend: [["lg-act", "in use"], ["lg-out", "blocked"], ["lg-done", "answered"]],
            options: [{ value: "bad", label: "No forward rule" }, { value: "fix", label: "With the rule" }],
            build(opt = "bad") {
                const net = {
                    W: 680, H: 190,
                    nodes: {
                        g: { x: 80, y: 80, t: "Guest", s: "no address", type: "host" },
                        r: { x: 340, y: 80, t: "Router", type: "router" },
                        s: { x: 595, y: 80, t: "Server", s: "192.168.10.20", type: "server" },
                    },
                    links: [["g", "r", "guest0"], ["r", "s", "lan0"]],
                };
                const first = [
                    { pk: { on: "g-r", f: 0.5, t: "DISCOVER" }, l: { "g-r": "act" }, n: { g: "act" }, note: "The guest broadcasts. The router is the relay, so the message is <b>for the router</b>." },
                    { pk: { on: "r-s", f: 0.5, t: "giaddr .20.1" }, l: { "r-s": "act" }, n: { r: "act" }, note: "The router sends it on from itself to the server. No forwarding is involved." },
                    { n: { g: "done" }, s: { g: "bound .100" }, note: "The answer returns the same way. The guest has its address." },
                ];
                const renewBad = [
                    { pk: { on: "g-r", f: 0.5, t: "renew .10.20" }, l: { "g-r": "act" }, n: { g: "act" }, s: { g: "bound .100" }, note: "At T1 the guest writes to <code>192.168.10.20</code> itself. The router must forward it." },
                    { pk: { at: "r", t: "dropped", k: "out" }, n: { r: "out" }, s: { g: "bound .100" }, l: { "r-s": "out" }, note: "The forward chain allows guests only to the Internet. The packet is dropped." },
                    { pk: { on: "g-r", f: 0.5, t: "broadcast" }, l: { "g-r": "act" }, n: { g: "act", r: "act" }, s: { g: "bound .100" }, note: "At T2 the guest broadcasts. The relay picks it up again." },
                    { n: { g: "done", s: "done" }, l: { "r-s": "done", "g-r": "done" }, s: { g: "bound .100" }, note: "<b>Conclusion.</b> The lease is saved at the last moment. One server hiccup at that point and the guest loses it." },
                ];
                const renewFix = [
                    { pk: { on: "g-r", f: 0.5, t: "renew .10.20" }, l: { "g-r": "act" }, n: { g: "act" }, s: { g: "bound .100" }, note: "At T1 the guest writes to <code>192.168.10.20</code> itself." },
                    { pk: { on: "r-s", f: 0.5, t: "forwarded" }, l: { "r-s": "act" }, n: { r: "done" }, s: { g: "bound .100" }, note: "The new rule allows exactly this: guest to that address, UDP 67." },
                    { n: { g: "done", s: "done" }, l: { "r-s": "done", "g-r": "done" }, s: { g: "bound .100" }, note: "<b>Conclusion.</b> The server answers the renewal directly, long before T2." },
                ];
                return topoFrames(net, first.concat(opt === "fix" ? renewFix : renewBad));
            },
        };

        /* q3: the pool fills, the third client gets nothing */
        VIZ["t35-q-pool"] = {
            title: "Two pool addresses, three devices",
            legend: [["lg-act", "new lease"], ["lg-out", "refused"], ["lg-done", "held"]],
            build() {
                const cols = ["Address", "Held by MAC"];
                const f = ["", ""], a = [".100", "free"], b = [".101", "free"];
                const show = (r1, r2, marks, asks, state) => stackHTML(tableHTML("Pool", cols, [r1, r2], marks), rowHTML("Asking", [{ t: asks, c: state }]));
                const h1 = [".100", "02:00:5e:00:53:01"], h2 = [".101", "02:00:5e:00:53:02"];
                return [
                    { stage: show(a, b, {}, "nobody", "is-ghost"), note: "The test pool holds two addresses, both free." },
                    { stage: show(h1, b, { 0: "act" }, "…53:01", "is-act"), note: "The first device gets <code>.100</code>." },
                    { stage: show(h1, h2, { 0: "done", 1: "act" }, "…53:02", "is-act"), note: "The second gets <code>.101</code>. The pool is now full." },
                    { stage: show(h1, h2, { 0: "done", 1: "done" }, "…53:03", "is-out"), note: "The third sends DISCOVER. The log says <code>no address available</code> and no OFFER is sent." },
                    { stage: show(h1, h2, { "0,1": "act", "1,1": "act" }, "…53:03", "is-out"), note: "Look at the holders. Both MACs start with <code>02</code>: set by software." },
                    { stage: show(h1, h2, { 0: "done", 1: "done" }, "…53:03 retries", "is-out"), note: "<b>Conclusion.</b> The network path is fine. Find out who holds the leases before you add more." },
                ];
            },
        };

        /* q4: init-reboot, NAK, then DORA */
        VIZ["t35-q-reboot"] = {
            title: "A phone asks to keep an old address",
            legend: [["lg-act", "this step"], ["lg-out", "refused"], ["lg-done", "complete"]],
            build() {
                const actors = [{ id: "P", t: "Phone" }, { id: "R", t: "Shop router", s: "192.168.10.1" }];
                return lanesFrames(actors, [
                    { state: { P: "INIT-REBOOT" }, note: "The phone still remembers <code>192.168.30.57</code> from the workshop." },
                    { from: "P", to: "R", t: "REQUEST .30.57", note: "It skips DISCOVER and asks to keep that address. No server is named." },
                    { from: "R", to: "P", t: "NAK: wrong network", k: "out", keep: true, note: "That address cannot exist on <code>192.168.10.0/24</code>, so the router refuses by broadcast." },
                    { from: "P", to: "R", t: "DISCOVER", state: { P: "SELECTING" }, note: "The phone drops the old lease and starts over." },
                    { from: "R", to: "P", t: "OFFER .10.100", note: "The router offers a shop address." },
                    { from: "P", to: "R", t: "REQUEST .10.100", state: { P: "REQUESTING" }, note: "The phone takes the offer and names the server." },
                    { from: "R", to: "P", t: "ACK", k: "done", keep: true, state: { P: "BOUND" }, note: "The lease is recorded." },
                    { hl: { P: "done", R: "done" }, note: "<b>Conclusion.</b> The NAK is the fast way to tell a client that it has moved." },
                ]);
            },
        };
    }

    /* ---- 36. NAT in Depth and NAT Traversal */
    {
        VIZ["t36-punch"] = {
            title: "Hole punching between two NATs",
            legend: [["lg-act", "this packet"], ["lg-out", "dropped"], ["lg-done", "delivered"]],
            build() {
                const actors = [
                    { id: "L", t: "Laptop", s: ".10.37:50000" },
                    { id: "S", t: "Shop NAT", s: "198.51.100.7" },
                    { id: "W", t: "Mill Lane NAT", s: "198.51.100.99" },
                    { id: "B", t: "Bench PC", s: ".30.10:50000" },
                ];
                return lanesFrames(actors, [
                    { note: "Both sides already know each other's outside address and port <code>50000</code>. Neither router has a port forward." },
                    { from: "L", to: "S", t: "hello-laptop", note: "The laptop sends to <code>198.51.100.99:50000</code>." },
                    { at: "S", t: "writes a line", k: "done", keep: true, state: { S: "expects .99" }, note: "The shop NAT now expects packets from <code>198.51.100.99:50000</code>." },
                    { from: "S", to: "W", t: "from .7:50000", lost: true, note: "The workshop NAT has no line yet, and it drops new packets from outside." },
                    { from: "B", to: "W", t: "hello-bench", note: "A moment later the bench PC sends to <code>198.51.100.7:50000</code>." },
                    { at: "W", t: "writes a line", k: "done", keep: true, state: { W: "expects .7" }, note: "Now the workshop NAT expects packets from <code>198.51.100.7:50000</code>." },
                    { from: "W", to: "S", t: "from .99:50000", note: "The packet matches the line in the shop NAT." },
                    { from: "S", to: "L", t: "hello-bench", k: "done", keep: true, note: "The shop NAT delivers it to the laptop." },
                    { from: "L", to: "S", t: "laptop-again", note: "The laptop sends once more." },
                    { from: "S", to: "W", t: "from .7:50000", note: "This time the workshop NAT has a matching line." },
                    { from: "W", to: "B", t: "laptop-again", k: "done", keep: true, note: "The bench PC receives it." },
                    { hl: { L: "done", B: "done" }, note: "<b>Conclusion.</b> Each side opened its own door by sending. Only the first packet was lost." },
                ]);
            },
        };

        VIZ["t36-q-blocks"] = {
            title: "Cutting public addresses into port blocks",
            legend: [["lg-act", "worked out now"], ["lg-done", "result"], ["lg-out", "does not fit"]],
            build() {
                const show = (rows, marks) => tableHTML("Capacity", ["Step", "Value"], rows, marks);
                const a = ["ports per address", "64,512"], b = ["blocks of 2,000", "32"], c = ["ports left over", "512"], d = ["public addresses", "16"], e = ["subscribers", "512"];
                return [
                    { stage: show([["public addresses", "16"]], {}), note: "The pool has <code>16</code> addresses. Each one is shared by port." },
                    { stage: show([a], { 0: "act" }), note: "<code>65535 − 1024 + 1 = 64,512</code> usable ports." },
                    { stage: show([a, b], { 1: "act" }), note: "<code>64,512 ÷ 2,000</code> gives <code>32</code> whole blocks." },
                    { stage: show([a, b, c], { 2: "out" }), note: "<code>512</code> ports remain. They are too few for one more block." },
                    { stage: show([a, b, c, d], { 3: "act" }), note: "Now multiply by the number of addresses." },
                    { stage: show([a, b, c, d, e], { 4: "done" }), note: "<code>16 × 32 = 512</code> subscribers." },
                    { stage: stackHTML(show([a, b, c, d, e], { 4: "done" }), rowHTML("One subscriber", [{ t: "flow 2,000 fits", c: "is-done" }, { t: "flow 2,001 to the same server: no port", c: "is-out" }])), note: "<b>Conclusion.</b> The block caps one subscriber, and the pool caps how many there are." },
                ];
            },
        };

        VIZ["t36-q-stray"] = {
            title: "A stray packet takes the port on the workshop router",
            legend: [["lg-act", "new line"], ["lg-out", "wrong port"], ["lg-done", "matches"]],
            options: [{ value: "no", label: "No inbound drop rule" }, { value: "yes", label: "With the drop rule" }],
            build(opt = "no") {
                const cols = ["Line made by", "From", "Outside pair"];
                const show = (rows, marks, chips) => stackHTML(tableHTML("Workshop router", cols, rows, marks), rowHTML("Packet", chips));
                const stray = ["shop packet", ".7:50000", ".99:50000"];
                const bench = (p) => ["bench PC", ".30.10:50000", ".99:" + p];
                if (opt === "no") {
                    return [
                        { stage: show([], {}, ["laptop sends first"]), note: "The workshop router has no lines yet." },
                        { stage: show([], {}, [{ t: "from .7:50000 to .99:50000", c: "is-act" }]), note: "The laptop's packet arrives at the router itself." },
                        { stage: show([stray], { 0: "act" }, ["no drop rule: recorded"]), note: "Nothing drops it, so the router records a line for it." },
                        { stage: show([stray], { 0: "cmp" }, [{ t: "bench sends from port 50000", c: "is-act" }]), note: "Now the bench PC sends. It wants the outside pair <code>.99:50000</code>." },
                        { stage: show([stray, bench("62126")], { 0: "cmp", 1: "out" }, ["pair already taken"]), note: "The pair is taken, so the router picks <code>62126</code>." },
                        { stage: show([stray, bench("62126")], { 1: "out" }, [{ t: "shop expects .99:50000, gets .99:62126", c: "is-out" }]), note: "<b>Conclusion.</b> The shop router drops the bench's packets, and both files stay empty." },
                    ];
                }
                return [
                    { stage: show([], {}, ["drop new packets from wan0"]), note: "Now the workshop router drops unsolicited packets." },
                    { stage: show([], {}, [{ t: "from .7:50000: dropped", c: "is-out" }]), note: "The laptop's first packet is dropped, and no line is kept." },
                    { stage: show([], {}, [{ t: "bench sends from port 50000", c: "is-act" }]), note: "The bench PC sends." },
                    { stage: show([bench("50000")], { 0: "act" }, ["pair is free"]), note: "The router keeps port <code>50000</code>." },
                    { stage: show([bench("50000")], { 0: "done" }, [{ t: "shop accepts .99:50000", c: "is-done" }]), note: "The shop router has a matching line, so the laptop receives it." },
                    { stage: show([bench("50000")], { 0: "done" }, [{ t: "laptop-again reaches the bench", c: "is-done" }]), note: "<b>Conclusion.</b> A dropped stray leaves no state, so the port stays free." },
                ];
            },
        };

        VIZ["t36-q-hairpin"] = {
            title: "The reply must come back through the router",
            legend: [["lg-act", "this packet"], ["lg-out", "rejected"], ["lg-done", "works"]],
            options: [{ value: "dst", label: "Destination rewritten only" }, { value: "both", label: "Source rewritten too" }],
            build(opt = "dst") {
                const actors = [{ id: "L", t: "Laptop", s: ".10.37" }, { id: "R", t: "Router", s: ".10.1" }, { id: "T", t: "Till", s: ".10.20" }];
                if (opt === "dst") {
                    return lanesFrames(actors, [
                        { note: "The laptop wants the till's page at the shop's public address." },
                        { from: "L", to: "R", t: "SYN to .7:8000", note: "The call goes to <code>198.51.100.7:8000</code>." },
                        { from: "R", to: "T", t: "SYN from .37", note: "Only the destination changes. The source stays <code>192.168.10.37</code>." },
                        { from: "T", to: "L", t: "SYN-ACK from .20", note: "The till answers the laptop directly. The router is not on this path." },
                        { at: "L", t: "who is .20?", k: "out", note: "The laptop called <code>198.51.100.7</code>, not <code>192.168.10.20</code>." },
                        { from: "L", to: "T", t: "RST", k: "out", note: "It resets the unknown connection." },
                        { hl: { L: "out" }, note: "<b>Conclusion.</b> The call times out, although every packet arrived." },
                    ]);
                }
                return lanesFrames(actors, [
                    { note: "The same call, with the source rewrite added." },
                    { from: "L", to: "R", t: "SYN to .7:8000", note: "The call goes to the public address." },
                    { from: "R", to: "T", t: "SYN from .1", note: "Destination becomes the till, source becomes <code>192.168.10.1</code>." },
                    { from: "T", to: "R", t: "SYN-ACK to .1", note: "The till answers the router." },
                    { from: "R", to: "L", t: "SYN-ACK from .7", note: "The router puts both addresses back." },
                    { from: "L", to: "T", t: "data flows", k: "done", keep: true, note: "The connection works and the laptop prints <code>till page</code>." },
                    { hl: { L: "done", T: "done" }, note: "<b>Conclusion.</b> Both directions pass the router, so it can rewrite both." },
                ]);
            },
        };

        VIZ["t36-q-relay"] = {
            title: "A port that changes per destination",
            legend: [["lg-act", "this packet"], ["lg-out", "rejected"], ["lg-done", "works"]],
            options: [{ value: "direct", label: "Direct attempt" }, { value: "turn", label: "Through TURN" }],
            build(opt = "direct") {
                if (opt === "direct") {
                    const actors = [{ id: "L", t: "Laptop NAT", s: "random ports" }, { id: "S", t: "STUN", s: "server" }, { id: "B", t: "Bench NAT", s: "port kept" }];
                    return lanesFrames(actors, [
                        { note: "The shop NAT picks a new port for each destination." },
                        { from: "L", to: "S", t: "from port 56086", note: "Towards the STUN server the laptop appears as port <code>56086</code>." },
                        { from: "S", to: "L", t: "you are :56086", note: "The server reports that port, and the bench PC learns it." },
                        { from: "B", to: "L", t: "to port 56086", lost: true, note: "The bench sends there. The shop NAT expects <code>46874</code> from the bench's address." },
                        { from: "L", to: "B", t: "from port 46874", lost: true, note: "The laptop sends from a new port. The bench NAT only allows <code>56086</code>." },
                        { hl: { L: "out", B: "out" }, note: "<b>Conclusion.</b> Neither direction opens, however often they retry." },
                    ]);
                }
                const actors = [{ id: "L", t: "Laptop", s: "shop" }, { id: "T", t: "TURN relay", s: "public" }, { id: "B", t: "Bench PC", s: "workshop" }];
                return lanesFrames(actors, [
                    { note: "Both sides connect out to the same relay, which any NAT allows." },
                    { from: "L", to: "T", t: "2 Mbit/s", note: "The laptop sends its stream to the relay." },
                    { from: "T", to: "B", t: "2 Mbit/s", note: "The relay passes it on to the bench PC." },
                    { from: "B", to: "T", t: "2 Mbit/s", note: "The bench PC sends its stream to the relay." },
                    { from: "T", to: "L", t: "2 Mbit/s", note: "The relay passes it on to the laptop." },
                    { at: "T", t: "in 4, out 4", k: "done", keep: true, note: "The relay receives <code>4 Mbit/s</code> and sends <code>4 Mbit/s</code>." },
                    { hl: { L: "done", B: "done" }, note: "<b>Conclusion.</b> The call works, and the relay pays for it in bandwidth." },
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
                    { from: "L", to: "W", t: "1400-byte packet", k: "done", note: "The data is sent again in smaller segments, at most <code>1340</code> data bytes each." },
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

    /* ---- 38. Neighbour Discovery, SLAAC and DHCPv6 */
    {
        VIZ["t38-neighbour-cache"] = {
            title: "One neighbour entry, from question to failure",
            legend: [["lg-act", "this step"], ["lg-done", "confirmed"], ["lg-out", "failed"]],
            build() {
                const actors = [{ id: "L", t: "Laptop", s: "no entry" }, { id: "R", t: "Router", s: "fe80::…:5301" }];
                return lanesFrames(actors, [
                    { note: "Asha's laptop has a packet for the router but no MAC address for it." },
                    { from: "L", to: "R", t: "NS to ff02::1:ff00:5301", state: { L: "INCOMPLETE" }, note: "It asks the router's solicited-node group and queues the packet." },
                    { from: "R", to: "L", t: "NA: 00:00:5e:00:53:01", state: { L: "REACHABLE" }, hl: { L: "done" }, note: "The answer is solicited, so the entry is <code>REACHABLE</code>." },
                    { at: "L", t: "time passes", state: { L: "STALE" }, hl: { L: "idle" }, note: "With no fresh proof the entry becomes <code>STALE</code>. Nothing is sent." },
                    { from: "L", to: "R", t: "data packet", state: { L: "DELAY" }, hl: { L: "act" }, note: "The laptop uses the old MAC at once, and starts a <code>5</code> s wait for proof." },
                    { at: "L", t: "5 s, no proof", state: { L: "PROBE" }, note: "No upper-layer progress, so it must ask." },
                    { from: "L", to: "R", t: "unicast NS", note: "The question goes straight to the known MAC." },
                    { from: "R", to: "L", t: "NA", state: { L: "REACHABLE" }, hl: { L: "done" }, note: "The router answers: <code>REACHABLE</code> again." },
                    { at: "R", t: "router switched off", k: "out", keep: true, hl: { R: "out", L: "idle" }, state: { L: "STALE, later" }, note: "Later the entry is STALE again and the router is off." },
                    { from: "L", to: "R", t: "3 probes, 1 s apart", lost: true, state: { L: "PROBE" }, hl: { L: "act" }, note: "After DELAY the laptop probes three times." },
                    { at: "L", t: "give up", k: "out", state: { L: "FAILED" }, hl: { L: "out" }, note: "<b>Conclusion.</b> The entry is checked only when used, and dies after unanswered probes." },
                ]);
            },
        };

        VIZ["t38-q-group"] = {
            title: "Who hears a solicitation for the laptop?",
            legend: [["lg-act", "asking"], ["lg-done", "takes it"], ["lg-idle", "ignores it"]],
            build() {
                const net = {
                    W: 680, H: 250,
                    nodes: {
                        till: { x: 90, y: 60, t: "Till", s: "ff00:5320", type: "host" },
                        sw: { x: 330, y: 60, t: "Switch", type: "switch" },
                        pc: { x: 580, y: 60, t: "Laptop", s: "ff00:5337", type: "host" },
                        r: { x: 330, y: 180, t: "Router", s: "ff00:5301", type: "router" },
                    },
                    links: [["till", "sw"], ["sw", "pc"], ["sw", "r"]],
                };
                return topoFrames(net, [
                    { n: { till: "act" }, note: "The till wants the MAC of <code>2001:db8:a:0:200:5eff:fe00:5337</code>." },
                    { n: { till: "act" }, pk: { at: "till", t: "tail 00:53:37" }, note: "It keeps the last 24 bits: <code>00:53:37</code>." },
                    { l: { "till-sw": "act" }, pk: { on: "till-sw", f: 0.5, t: "to ff00:5337" }, note: "The frame goes to <code>33:33:ff:00:53:37</code>, the group <code>ff02::1:ff00:5337</code>." },
                    { n: { pc: "done" }, l: { "sw-pc": "done" }, pk: { on: "sw-pc", f: 0.5, t: "NS", k: "done" }, note: "The laptop joined that group, so it takes the frame." },
                    { n: { pc: "done", r: "ghost" }, l: { "sw-r": "idle" }, note: "The router's groups end in other digits, so it ignores it. A snooping switch may not even send it there." },
                    { n: { pc: "act", till: "done" }, l: { "till-sw": "done", "sw-pc": "done" }, pk: { on: "till-sw", f: 0.5, t: "NA", k: "done" }, note: "<b>Conclusion.</b> The laptop answers the till directly. Only one device had to act." },
                ]);
            },
        };

        VIZ["t38-q-probe"] = {
            title: "From first packet to giving up",
            legend: [["lg-act", "now"], ["lg-out", "no answer"]],
            build() {
                const actors = [{ id: "L", t: "Laptop", s: "STALE" }, { id: "N", t: "Neighbour", s: "switched off" }];
                return lanesFrames(actors, [
                    { hl: { N: "out" }, note: "The entry is STALE. No timer runs." },
                    { from: "L", to: "N", t: "data packet", lost: true, time: "0 s", state: { L: "DELAY" }, note: "The first packet starts the clock." },
                    { from: "L", to: "N", t: "probe 1", lost: true, time: "5 s", state: { L: "PROBE" }, note: "Five seconds without proof: the first unicast solicitation." },
                    { from: "L", to: "N", t: "probe 2", lost: true, time: "6 s", note: "One second later, the second." },
                    { from: "L", to: "N", t: "probe 3", lost: true, time: "7 s", note: "The third is the last." },
                    { at: "L", t: "give up at 8 s", k: "out", state: { L: "FAILED" }, hl: { L: "out" }, note: "<b>Conclusion.</b> <code>5 + 3 × 1 = 8</code> seconds after the first packet." },
                ]);
            },
        };

        VIZ["t38-q-filter"] = {
            title: "What the router's ICMPv6 rule drops",
            legend: [["lg-act", "arriving"], ["lg-done", "accepted"], ["lg-out", "dropped"]],
            options: [{ value: "all", label: "Drop all ICMPv6" }, { value: "job", label: "Allow by job" }],
            build(opt = "all") {
                const cols = ["Message", "Job", "Verdict"];
                const list = [["NS (135)", "find the router"], ["RS (133)", "ask for an RA"], ["Too Big (2)", "path MTU"], ["Echo (128)", "test tool"]];
                const ok = opt === "job";
                const rows = (n) => list.map(([m, j], i) => [m, j, i < n ? (ok ? "accept" : "drop") : "?"]);
                const marks = (n) => Object.fromEntries(list.map((x, i) => [i, i < n - 1 ? (ok ? "done" : "out") : i === n - 1 ? "act" : "idle"]));
                const show = (n) => tableHTML("Router rules", cols, rows(n), marks(n));
                const notes = ok
                    ? ["A neighbour solicitation arrives with hop limit 255 and is accepted. The router answers.", "A solicitation from a new host is accepted, so it gets an RA at once.", "Packet Too Big is accepted and reaches the sender, which can use smaller packets.", "Echo works, so you can test."]
                    : ["The neighbour solicitation is dropped. Hosts cannot confirm the router's MAC.", "The router solicitation is dropped. New hosts wait for the periodic RA.", "Packet Too Big is dropped on its way through. The sender never learns, and large transfers stall.", "Echo is dropped too, so the usual test fails."];
                return [
                    { stage: show(0), note: ok ? "The rule accepts the types that each job needs." : "The rule drops every ICMPv6 packet to or through the router." },
                    ...notes.map((note, i) => ({ stage: show(i + 1), note })),
                    { stage: tableHTML("Router rules", cols, rows(4), Object.fromEntries(list.map((x, i) => [i, ok ? "done" : "out"]))), note: ok ? "<b>Conclusion.</b> Filter by type: the link keeps working and the rest can still be dropped." : "<b>Conclusion.</b> IPv4 keeps working while IPv6 fails, which hides the cause." },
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
                        dns: { x: 440, y: 40, t: "Resolver", s: "DNS64", type: "server" },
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
                    { at: "Laptop", t: "AAAA answer", time: "40 ms", note: "Both addresses are known. IPv6 goes first." },
                    { from: "Laptop", to: "IPv6 path", t: "SYN", lost: true, time: "40 ms", note: "The SYN vanishes. No error returns." },
                    { at: "Laptop", t: "waits, resends", k: "cmp", time: "…", note: "The program only waits while TCP repeats the SYN." },
                    { at: "Laptop", t: "gives up", k: "out", time: "≈131 s", note: "Linux gives up after about <code>131</code> seconds." },
                    { from: "Laptop", to: "IPv4 path", t: "SYN", time: "≈131 s", note: "Only now is IPv4 tried." },
                    { from: "IPv4 path", to: "Laptop", t: "SYN-ACK", k: "done", time: "≈131 s", note: "<b>Conclusion.</b> The connection opens after about <code>131 s</code>." },
                ]);
                return lanesFrames(actors, [
                    { at: "Laptop", t: "A answer", time: "15 ms", note: "The <code>A</code> answer is first. Wait up to <code>50 ms</code> for <code>AAAA</code>." },
                    { at: "Laptop", t: "AAAA answer", time: "40 ms", note: "The <code>AAAA</code> answer arrives in time." },
                    { from: "Laptop", to: "IPv6 path", t: "SYN", lost: true, time: "40 ms", note: "IPv6 gets the head start. The SYN vanishes." },
                    { at: "Laptop", t: "delay over", k: "cmp", time: "290 ms", note: "No reply after <code>250 ms</code>." },
                    { from: "Laptop", to: "IPv4 path", t: "SYN", time: "290 ms", note: "IPv4 starts while IPv6 is still open." },
                    { from: "IPv4 path", to: "Laptop", t: "SYN-ACK", k: "done", time: "314 ms", note: "The reply takes one round trip of <code>24 ms</code>." },
                    { at: "Laptop", t: "cancel IPv6", k: "done", time: "314 ms", note: "<b>Conclusion.</b> The user waits <code>314 ms</code>." },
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
                    { from: "D", to: "R", t: "64:ff9b::cb00:7114", note: "DNS64 now makes an address for <code>api</code>." },
                    { from: "R", to: "Laptop", t: "64:ff9b::cb00:7114", k: "done", note: "<b>Conclusion.</b> A change at the resolver shows only after older cached answers are gone." },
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
                    { stage: view("Neighbor Solicitation", {}), note: "A guest asks for, or re-checks, the router's MAC. The rules are read from the top." },
                    { stage: view("Neighbor Solicitation", { 1: "is-out" }), note: "The <code>icmp</code> line means IPv4 ICMP. It does not match ICMPv6." },
                    { stage: view("Neighbor Solicitation", { 4: "is-out" }), note: "Nothing matches, so the packet is dropped." },
                    { stage: view("Neighbor Advertisement", { 4: "is-out" }), note: "A guest's answer to the router's own question is dropped too, so the router cannot send to the guest." },
                    { stage: view("DHCPv6, udp 547", { 2: "is-cmp", 4: "is-out" }), note: "Port <code>547</code> is not in the list either." },
                    { stage: stackHTML(rowHTML("Packet", [{ t: "Neighbor Solicitation", c: "is-act" }]), codeHTML(["guest0: udp 547 (new)", "guest0: ipv6-icmp (new)", ...rules], { 1: "is-act" })), note: "<b>Conclusion.</b> Two inserted rules accept what IPv6 needs." },
                ];
            },
        };
    }

    /* ---- 40. Multicast, Broadcast and Anycast */
    {
        VIZ["t40-snooping"] = {
            title: "A snooping switch with and without a querier",
            legend: [["lg-act", "sending or acting"], ["lg-done", "wanted delivery"], ["lg-out", "unwanted copy"]],
            build() {
                const net = {
                    W: 680, H: 280,
                    nodes: {
                        laptop: { x: 80, y: 90, t: "Laptop", s: "port 2", type: "host" },
                        sw: { x: 340, y: 90, t: "Switch", s: "no groups", type: "switch" },
                        till: { x: 600, y: 90, t: "Till", s: "port 3", type: "host" },
                        spare: { x: 340, y: 220, t: "Spare device", s: "port 4", type: "host" },
                    },
                    links: [["laptop", "sw"], ["sw", "till"], ["sw", "spare"]],
                };
                const tbl = { sw: "239.1.2.3: port 3" };
                return topoFrames(net, [
                    { n: { till: "act" }, note: "The till wants group <code>239.1.2.3</code>. The switch knows no groups yet, and there is no querier." },
                    { n: { till: "act" }, l: { "sw-till": "act" }, pk: { on: "sw-till", f: 0.5, t: "report" }, note: "The till sends an IGMP report to join." },
                    { n: { sw: "act" }, s: tbl, note: "The switch snoops the report and notes port 3." },
                    { n: { laptop: "act", sw: "act" }, s: tbl, l: { "laptop-sw": "act" }, pk: { on: "laptop-sw", f: 0.5, t: "stream" }, note: "The laptop sends a datagram to the group." },
                    { n: { till: "done", spare: "out" }, s: tbl, l: { "sw-till": "done", "sw-spare": "out" }, pk: [{ on: "sw-till", f: 0.6, t: "stream", k: "done" }, { on: "sw-spare", f: 0.5, t: "copy", k: "out" }], note: "With no querier, this bridge still floods. Port 4 gets a copy it never asked for." },
                    { n: { sw: "act" }, s: tbl, pk: { at: "sw", t: "query" }, caps: [[340, 270, "querier switched on"]], note: "The switch becomes the querier and asks who wants which group." },
                    { n: { till: "act" }, s: tbl, l: { "sw-till": "act" }, pk: { on: "sw-till", f: 0.5, t: "report" }, note: "The till answers. The switch now trusts its list." },
                    { n: { laptop: "act", sw: "act" }, s: tbl, l: { "laptop-sw": "act" }, pk: { on: "laptop-sw", f: 0.5, t: "stream" }, note: "The laptop sends again." },
                    { n: { till: "done", spare: "idle" }, s: tbl, l: { "sw-till": "done" }, pk: { on: "sw-till", f: 0.6, t: "stream", k: "done" }, note: "Only port 3 gets it. Port 4 captures <code>0</code> packets." },
                    { n: { till: "act" }, s: tbl, l: { "sw-till": "act" }, pk: { on: "sw-till", f: 0.5, t: "leave" }, note: "The till stops listening and sends a leave." },
                    { n: { sw: "act" }, s: tbl, l: { "sw-till": "act" }, pk: { on: "sw-till", f: 0.5, t: "anyone?" }, note: "The querier asks that one group: is anybody left?" },
                    { n: { sw: "done" }, s: { sw: "no groups" }, note: "<b>Conclusion.</b> No answer, so the entry goes. Snooping works well only while a querier keeps asking." },
                ]);
            },
        };

        VIZ["t40-q-mac"] = {
            title: "Two groups, one MAC address",
            legend: [["lg-act", "looking now"], ["lg-done", "copied"], ["lg-out", "lost or unwanted"]],
            build() {
                const rows = [[["1110", 4], ["lost", 5], ["copied to MAC", 23]]];
                const bits = (label, lost, m) => rowHTML(label, fieldsHTML(rows, { values: { lost, "copied to MAC": "1.2.3" }, marks: m, ruler: false, W: 560 }));
                const both = (m, chips) => stackHTML(bits("239.1.2.3", "11110", m), bits("239.129.2.3", "11111", m), rowHTML("MAC", chips));
                return [
                    { stage: both({}, [{ t: "unknown", c: "is-ghost" }]), note: "Two groups with different IP addresses." },
                    { stage: both({ "1110": "act" }, [{ t: "unknown", c: "is-ghost" }]), note: "The first 4 bits, <code>1110</code>, only say that this is multicast." },
                    { stage: both({ lost: "out" }, [{ t: "unknown", c: "is-ghost" }]), note: "The next 5 bits are not copied. The two groups differ only there, in the last of the 5." },
                    { stage: both({ lost: "out", "copied to MAC": "done" }, [{ t: "unknown", c: "is-ghost" }]), note: "The last 23 bits are identical in both." },
                    { stage: both({ lost: "out", "copied to MAC": "done" }, [{ t: "01:00:5e:01:02:03", c: "is-act" }]), note: "Both groups become <code>01:00:5e:01:02:03</code>." },
                    { stage: stackHTML(rowHTML("Card", [{ t: "accepts both frames", c: "is-out" }]), rowHTML("IP layer", [{ t: "keeps 239.1.2.3", c: "is-done" }, { t: "drops 239.129.2.3", c: "is-out" }])), note: "<b>Conclusion.</b> The card cannot tell them apart. The IP layer drops the extra stream after it has used the link." },
                ];
            },
        };

        VIZ["t40-q-cameras"] = {
            title: "What one camera sends to three viewers",
            legend: [["lg-act", "sending"], ["lg-done", "delivered"], ["lg-out", "not wanted"]],
            options: [{ value: "uni", label: "Unicast" }, { value: "multi", label: "Multicast" }, { value: "broad", label: "Broadcast" }],
            build(opt = "uni") {
                const net = {
                    W: 680, H: 320,
                    nodes: {
                        cam: { x: 70, y: 140, t: "Camera", type: "host" },
                        sw: { x: 300, y: 140, t: "Switch", type: "switch" },
                        a: { x: 580, y: 40, t: "Laptop", type: "host" },
                        b: { x: 580, y: 120, t: "Till", type: "host" },
                        c: { x: 580, y: 200, t: "Office PC", type: "host" },
                        d: { x: 580, y: 280, t: "Other device", type: "host" },
                    },
                    links: [["cam", "sw"], ["sw", "a"], ["sw", "b"], ["sw", "c"], ["sw", "d"]],
                };
                const up = opt === "uni" ? "12 Mbit/s" : "4 Mbit/s";
                const total = opt === "uni" ? "4 cameras: 48 Mbit/s" : "4 cameras: 16 Mbit/s";
                const out = { "sw-a": "done", "sw-b": "done", "sw-c": "done" };
                if (opt === "broad") out["sw-d"] = "out";
                const first = opt === "uni" ? "The camera makes 3 copies, one for each viewer." : "The camera sends one copy.";
                const last = opt === "uni" ? "<b>Conclusion.</b> Unicast costs the camera one stream per viewer: 48 Mbit/s for four cameras."
                    : opt === "multi" ? "<b>Conclusion.</b> Multicast costs one stream per camera, and only members receive it: 16 Mbit/s."
                    : "<b>Conclusion.</b> Broadcast also sends 16 Mbit/s, but devices that never asked receive it too.";
                return topoFrames(net, [
                    { n: { cam: "act" }, note: "One camera, three viewers and one device that does not want video." },
                    { n: { cam: "act" }, l: { "cam-sw": "act" }, pk: { on: "cam-sw", t: opt === "uni" ? "3 copies" : "1 copy" }, s: { cam: up }, note: first },
                    { n: { sw: "act" }, s: { cam: up }, l: { "cam-sw": "act" }, note: opt === "multi" ? "The switch looks up which ports joined this group." : opt === "uni" ? "The switch sends each copy to the port of its MAC address." : "The switch floods the frame to every port." },
                    { n: { a: "done", b: "done", c: "done", d: opt === "broad" ? "out" : "idle" }, l: out, s: { cam: up, d: opt === "broad" ? "gets 4 Mbit/s" : "gets nothing" }, note: opt === "broad" ? "All four ports get the stream, wanted or not." : "Each viewer gets 4 Mbit/s from this camera." },
                    { n: { a: "done", b: "done", c: "done", d: opt === "broad" ? "out" : "idle" }, l: out, s: { cam: up, a: "4 cams: 16", b: "4 cams: 16", c: "4 cams: 16", d: opt === "broad" ? "4 cams: 16" : "gets nothing" }, note: "With all four cameras, each viewer receives <code>16</code> Mbit/s." },
                    { n: { cam: "done" }, l: out, s: { cam: up, d: opt === "broad" ? "gets 4 Mbit/s" : "gets nothing" }, caps: [[190, 300, total]], note: last },
                ]);
            },
        };

        VIZ["t40-q-anycast"] = {
            title: "A route change moves a client to another site",
            legend: [["lg-act", "traffic"], ["lg-done", "working"], ["lg-out", "broken"]],
            options: [{ value: "long", label: "Open connection" }, { value: "short", label: "New short request" }],
            build(opt = "long") {
                const net = {
                    W: 680, H: 290,
                    nodes: {
                        r1: { x: 90, y: 140, t: "R1", s: "client", type: "router" },
                        r2: { x: 380, y: 55, t: "R2", s: "site 2", type: "router" },
                        r3: { x: 580, y: 200, t: "R3", s: "site 3", type: "router" },
                    },
                    links: [["r1", "r2", "cost 10"], ["r2", "r3", "cost 10"], ["r1", "r3", "cost 30"]],
                };
                const cut = { "r1-r2": "out" };
                const common = [
                    { n: { r1: "act" }, note: "Both sites hold <code>192.0.2.153</code>. R1 prefers R2 at cost 10." },
                    { n: { r1: "act", r2: "done" }, l: { "r1-r2": "act" }, pk: { on: "r1-r2", t: "request" }, note: "A request goes to site 2." },
                ];
                const long = [
                    { n: { r2: "done" }, l: { "r1-r2": "done" }, s: { r2: "has the state" }, pk: { on: "r1-r2", t: "data", k: "done" }, note: "Site 2 sends data and remembers the connection." },
                    { l: cut, s: { r2: "has the state" }, note: "The link between R1 and R2 fails." },
                    { n: { r1: "act" }, l: { ...cut, "r1-r3": "act" }, s: { r2: "has the state", r3: "knows nothing" }, pk: { on: "r1-r3", t: "next data" }, note: "R1 now sends the same connection to site 3, at cost 30." },
                    { n: { r3: "out" }, l: { ...cut, "r1-r3": "out" }, s: { r2: "has the state", r3: "knows nothing" }, pk: { on: "r1-r3", t: "reset", k: "out" }, note: "Site 3 has no such connection and sends a reset." },
                    { n: { r1: "out" }, l: cut, s: { r1: "reset by peer" }, note: "<b>Conclusion.</b> The route moved, but the connection state did not." },
                ];
                const short = [
                    { n: { r1: "done", r2: "done" }, l: { "r1-r2": "done" }, pk: { on: "r1-r2", t: "answer", k: "done" }, note: "One answer, and the exchange is over. No state is left to lose." },
                    { l: cut, note: "The link between R1 and R2 fails." },
                    { n: { r1: "act" }, l: { ...cut, "r1-r3": "act" }, pk: { on: "r1-r3", t: "request" }, note: "The next request goes to site 3 at cost 30." },
                    { n: { r3: "done" }, l: { ...cut, "r1-r3": "done" }, pk: { on: "r1-r3", t: "answer", k: "done" }, note: "<b>Conclusion.</b> A new exchange works at the other site. The user notices nothing." },
                ];
                return topoFrames(net, common.concat(opt === "long" ? long : short));
            },
        };
    }

    /* ---- 41. Forwarding and Routing Tables in Depth */
    {
        VIZ["t41-lookup"] = {
            title: "One lookup on the shop router with two lines",
            legend: [["lg-act", "being read"], ["lg-done", "chosen"], ["lg-out", "no match"]],
            options: [{ value: "guest", label: "A guest's packet" }, { value: "staff", label: "A staff packet" }],
            build(opt = "guest") {
                const guest = opt === "guest";
                const src = guest ? "192.168.20.100" : "192.168.10.37";
                const rules = [["0", "all → local"], ["1000", ".20.0/24 → 100"], ["32766", "all → main"]];
                const main = [["default", "198.51.100.1 wan0"], ["192.168.10.0/24", "lan0"], ["192.168.20.0/24", "guest0"], ["198.51.100.0/24", "wan0"]];
                const hundred = [["default", "192.0.2.129 wan2"]];
                const show = (rm, name, rows, tm, extra) => stackHTML(
                    rowHTML("Packet", [{ t: "from " + src, c: "is-cmp" }, { t: "to 203.0.113.10", c: "is-cmp" }]),
                    sideHTML(tableHTML("Rules", ["Prio", "Rule"], rules, rm), tableHTML(name, ["Prefix", "Next hop"], rows, tm)),
                    rowHTML("Result", [{ t: extra[0], c: extra[1] || "is-act" }]));
                const t = guest ? "table 100" : "table main";
                const rows = guest ? hundred : main;
                const r = guest ? 1 : 2;
                const hop = guest ? "192.0.2.129" : "198.51.100.1";
                const dev = guest ? "wan2" : "wan0";
                const mac = guest ? "00:00:5e:00:53:a8" : "00:00:5e:00:53:a1";
                const nat = guest ? "192.0.2.130" : "198.51.100.7";
                const frames = [
                    { stage: show({}, "table main", main, {}, ["not decided", "is-ghost"]), note: `A packet from <code>${src}</code> arrives for forwarding.` },
                    { stage: show({ 0: "act" }, "table local", [["192.168.10.1", "this router"], ["192.168.20.1", "this router"]], {}, ["not for me", "is-out"]), note: "Rule <code>0</code>: is the destination one of the router's own addresses? No, so try the next rule." },
                ];
                if (guest) frames.push({ stage: show({ 0: "out", 1: "act" }, t, rows, {}, ["read table 100"]), note: "Rule <code>1000</code> matches the source. Table <code>100</code> is read." });
                else {
                    frames.push({ stage: show({ 0: "out", 1: "out" }, "table main", main, {}, ["rule 1000: wrong source", "is-out"]), note: "Rule <code>1000</code> is for guests only. It does not match." });
                    frames.push({ stage: show({ 0: "out", 1: "out", 2: "act" }, t, rows, {}, ["read table main"]), note: "Rule <code>32766</code> matches everyone. Table <code>main</code> is read." });
                }
                const done = guest ? { 0: "out", 1: "done" } : { 0: "out", 1: "out", 2: "done" };
                frames.push(
                    { stage: show(done, t, rows, { 0: "act" }, ["only default matches"]), note: "Longest-prefix match: only <code>default</code> contains <code>203.0.113.10</code>." },
                    { stage: show(done, t, rows, { 0: "done" }, [`next hop ${hop}, ${dev}`, "is-done"]), note: `The next hop is <code>${hop}</code> on <code>${dev}</code>. It is a neighbour, so no further lookup is needed.` },
                    { stage: show(done, t, rows, { 0: "done" }, [`MAC ${mac}`]), note: "The neighbour table gives the next hop's MAC for the new frame." },
                    { stage: show(done, t, rows, { 0: "done" }, ["TTL 64 → 63"]), note: "The router lowers TTL by one and updates the checksum." },
                    { stage: show(done, t, rows, { 0: "done" }, [`source → ${nat}, out ${dev}`, "is-done"]), note: `<b>Conclusion.</b> Rules picked the table, the prefix picked the route. NAT writes <code>${nat}</code> as the source on the way out.` });
                return frames;
            },
        };

        VIZ["t41-q-distance"] = {
            title: "Install per prefix, then longest match",
            legend: [["lg-cmp", "competes or matches"], ["lg-done", "wins"], ["lg-idle", "waiting"]],
            build() {
                const rows = [["A static", "10.20.0.0/16"], ["B OSPF 110", "10.20.1.0/24"], ["C RIP 120", "10.20.1.0/24"], ["D RIP 120", "10.20.1.0/28"], ["E static", "0.0.0.0/0"]];
                const show = (marks, dest, result) => stackHTML(tableHTML("Offered routes", ["Source", "Prefix"], rows, marks), rowHTML("Packet for", [{ t: dest, c: "is-act" }, { t: result, c: "is-done" }]));
                const m = (match, win) => Object.assign({ 2: "idle" }, ...match.map((i) => ({ [i]: i === win ? "done" : "cmp" })));
                return [
                    { stage: show({}, "none yet", "five offers"), note: "Five routes are offered. Two of them share a prefix." },
                    { stage: show({ 1: "cmp", 2: "cmp" }, "none yet", "same /24"), note: "B and C offer the same <code>/24</code>. Distance decides between them." },
                    { stage: show({ 1: "done", 2: "idle" }, "none yet", "B installed"), note: "OSPF's <code>110</code> beats RIP's <code>120</code>. C waits as a spare." },
                    { stage: show(m([0, 1, 3, 4], 3), "10.20.1.11", "D"), note: "A, B, D and E match. The <code>/28</code> is longest." },
                    { stage: show(m([0, 1, 4], 1), "10.20.1.200", "B"), note: "<code>.200</code> is outside the <code>/28</code>, so the <code>/24</code> wins." },
                    { stage: show(m([0, 4], 0), "10.20.7.7", "A"), note: "Only the <code>/16</code> and the default match." },
                    { stage: show(m([4], 4), "10.30.0.1", "E"), note: "<b>Conclusion.</b> Distance chose between B and C only. Prefix length chose everything else." },
                ];
            },
        };

        VIZ["t41-q-ecmp"] = {
            title: "Three downloads, two lines",
            legend: [["lg-act", "carrying now"], ["lg-done", "finished"]],
            build() {
                const net = {
                    W: 680, H: 250,
                    nodes: {
                        laptop: { x: 70, y: 110, t: "Laptop", type: "host" },
                        shop: { x: 230, y: 110, t: "Shop", type: "router" },
                        north: { x: 420, y: 62, t: "ISP", s: "NorthLine", type: "router" },
                        south: { x: 420, y: 180, t: "ISP 2", s: "SouthWave", type: "router" },
                        web: { x: 610, y: 110, t: "Web", type: "server" },
                    },
                    links: [["laptop", "shop"], ["shop", "north"], ["shop", "south"], ["north", "web"], ["south", "web"]],
                };
                const s = (n, so) => ({ north: n, south: so });
                const none = s("wan0: 888 B", "wan2: 0 B");
                return topoFrames(net, [
                    { n: { laptop: "act" }, s: none, note: "Before the test, <code>wan2</code> has received nothing." },
                    { n: { shop: "act" }, l: { "laptop-shop": "act" }, s: none, pk: { at: "shop", t: "hash 1" }, note: "Download 1 starts. The shop router hashes its addresses and ports." },
                    { n: { south: "act" }, l: { "shop-south": "act", "south-web": "act" }, s: none, pk: { at: "south", t: "flow 1" }, note: "The hash picks <code>wan2</code>. Every packet of this connection goes there." },
                    { n: { south: "done" }, s: s("wan0: 1042 B", "wan2: 5506358 B"), note: "Download 1 is over. It added about 5.5 MB to <code>wan2</code> only." },
                    { n: { shop: "act" }, l: { "laptop-shop": "act" }, s: s("wan0: 1042 B", "wan2: 5506358 B"), pk: { at: "shop", t: "hash 2" }, note: "Download 2 has a new source port, so it is hashed again." },
                    { n: { south: "done" }, l: { "shop-south": "act", "south-web": "act" }, s: s("wan0: 1084 B", "wan2: 11015468 B"), pk: { at: "south", t: "flow 2" }, note: "It lands on <code>wan2</code> as well." },
                    { n: { south: "done" }, l: { "shop-south": "act", "south-web": "act" }, s: s("wan0: 1084 B", "wan2: 16525182 B"), pk: { at: "south", t: "flow 3" }, note: "So does download 3. Nothing balances three flows for you." },
                    { n: { north: "cmp", south: "done" }, s: s("wan0: 1084 B", "wan2: 16525182 B"), note: "<b>Conclusion.</b> Each download used one line. Sharing shows only across many flows." },
                ]);
            },
        };

        VIZ["t41-q-rpf"] = {
            title: "The reverse-path check, strict and loose",
            legend: [["lg-act", "handles the packet"], ["lg-out", "drops it"], ["lg-done", "passes"]],
            options: [{ value: "strict", label: "rp_filter = 1 (strict)" }, { value: "loose", label: "rp_filter = 2 (loose)" }],
            build(opt = "strict") {
                const net = {
                    W: 680, H: 250,
                    nodes: {
                        laptop: { x: 70, y: 110, t: "Laptop", type: "host" },
                        shop: { x: 230, y: 110, t: "Shop", type: "router" },
                        north: { x: 420, y: 62, t: "ISP", type: "router" },
                        south: { x: 420, y: 180, t: "ISP 2", type: "router" },
                        web: { x: 610, y: 110, t: "Web", type: "server" },
                    },
                    links: [["laptop", "shop"], ["shop", "north"], ["shop", "south"], ["north", "web"], ["south", "web"]],
                };
                const cap = (t) => [[340, 242, t]];
                const frames = [
                    { n: { laptop: "act" }, pk: { at: "laptop", t: "request" }, caps: cap("request to 203.0.113.10"), note: "The laptop pings the website." },
                    { n: { north: "act" }, l: { "shop-north": "act" }, pk: { at: "north", t: "request" }, caps: cap("default: out wan0"), note: "The shop router sends it out <code>wan0</code>." },
                    { n: { web: "act" }, l: { "north-web": "act" }, pk: { at: "web", t: "request" }, caps: cap("the request arrives"), note: "The web server receives the request and answers." },
                    { n: { south: "act" }, l: { "south-web": "act" }, pk: { at: "south", t: "reply" }, caps: cap("return route via SouthWave"), note: "The reply comes back by the other provider." },
                    { n: { shop: "act" }, l: { "shop-south": "act" }, pk: { at: "shop", t: "reply" }, caps: cap("arrived on wan2"), note: "It enters the shop router on <code>wan2</code>." },
                ];
                if (opt === "strict") frames.push(
                    { n: { shop: "act" }, l: { "shop-north": "cmp" }, pk: { at: "shop", t: "check" }, caps: cap("best way to .10 is wan0"), note: "Strict check: the router would reach <code>203.0.113.10</code> by <code>wan0</code>, not <code>wan2</code>." },
                    { n: { shop: "out" }, l: { "shop-south": "out" }, pk: { at: "shop", t: "dropped", k: "out" }, caps: cap("counter goes up by 1"), note: "<b>Conclusion.</b> The reply is dropped silently, and only the counter shows it." });
                else frames.push(
                    { n: { shop: "act" }, l: { "shop-north": "cmp" }, pk: { at: "shop", t: "check" }, caps: cap("is there any way to .10? yes"), note: "Loose check: a route to the source exists, so the interface does not matter." },
                    { n: { laptop: "done" }, l: { "laptop-shop": "done" }, pk: { at: "laptop", t: "reply", k: "done" }, caps: cap("ping succeeds"), note: "<b>Conclusion.</b> Loose mode accepts the asymmetric reply." });
                return topoFrames(net, frames);
            },
        };
    }

    /* ---- 42. Routing Algorithms: Distance Vector and Link State */
    {
        /* moves the text of an upper node above it, clear of the link that runs downwards */
        const above = (x, y, id, steps) => steps.map((st) => {
            const s = { ...(st.s || {}) };
            const text = s[id];
            delete s[id];
            return { ...st, s, caps: text ? [[x, y, text]] : [] };
        });

        VIZ["t42-bellman-ford"] = {
            title: "Distance vector: every router's cost to E, round by round",
            legend: [["lg-act", "changed now"], ["lg-done", "final"], ["lg-cmp", "sending"]],
            build() {
                const net = {
                    W: 680, H: 290,
                    nodes: {
                        A: { x: 60, y: 130, t: "A", type: "router" },
                        B: { x: 250, y: 50, t: "B", type: "router" },
                        C: { x: 250, y: 215, t: "C", type: "router" },
                        D: { x: 450, y: 130, t: "D", type: "router" },
                        E: { x: 620, y: 130, t: "E", type: "router" },
                    },
                    links: [["A", "B", "4"], ["A", "C", "1"], ["B", "C", "2"], ["B", "D", "1"], ["C", "D", "5"], ["D", "E", "3"]],
                };
                const s = (a, b, c, d) => ({ A: a, B: b, C: c, D: d, E: "goal" });
                const said = (list) => list.map(([on, t, f]) => ({ on, t, f: f || 0.5, k: "cmp" }));
                return topoFrames(net, above(250, 14, "B", [
                    { n: { E: "done" }, s: s("-", "-", "-", "3 via E"), note: "Start: only D is linked to E. It knows cost <code>3</code>." },
                    { n: { D: "cmp" }, s: s("-", "-", "-", "3 via E"), pk: said([["D-B", "3"], ["D-C", "3"]]), note: "Round 1: D tells its neighbours <code>E costs 3</code>." },
                    { n: { B: "act", C: "act" }, s: s("-", "4 via D", "8 via D", "3 via E"), note: "B adds its link: 3 + 1 = <code>4</code>. C adds 3 + 5 = <code>8</code>." },
                    { n: { B: "cmp", C: "cmp" }, s: s("-", "4 via D", "8 via D", "3 via E"), pk: said([["B-A", "4"], ["C-A", "8"], ["B-C", "4"]]), note: "Round 2: B says 4 and C says 8, the values they had after round 1." },
                    { n: { A: "act", C: "act" }, s: s("8 via B", "4 via D", "6 via B", "3 via E"), note: "A takes 4 + 4 = <code>8</code> via B (C would give 9). C improves to 4 + 2 = <code>6</code> via B." },
                    { n: { C: "cmp" }, s: s("8 via B", "4 via D", "6 via B", "3 via E"), pk: said([["C-A", "6"]]), note: "Round 3: C now says <code>6</code>." },
                    { n: { A: "act" }, l: { "A-C": "act" }, s: s("7 via C", "4 via D", "6 via B", "3 via E"), note: "1 + 6 = <code>7</code> beats 8. A changes its next hop to C." },
                    { n: { A: "done", B: "done", C: "done", D: "done" }, s: s("7 via C", "4 via D", "6 via B", "3 via E"), note: "Round 4: the vectors are exchanged again and nothing changes." },
                    { n: { A: "done", B: "done", C: "done", D: "done", E: "done" }, l: { "A-C": "done", "B-C": "done", "B-D": "done", "D-E": "done" }, s: s("7 via C", "4 via D", "6 via B", "3 via E"), note: "<b>Conclusion.</b> The network has converged. A reaches E over C, B and D for <code>7</code>." },
                ]));
            },
        };

        VIZ["t42-count-to-infinity"] = {
            title: "Count to infinity: cost to 10.1.3.0/24",
            legend: [["lg-act", "this message"], ["lg-out", "lost or unreachable"], ["lg-idle", "earlier"]],
            build() {
                const actors = ["r1", "r2", "r3"];
                return lanesFrames(actors, [
                    { state: { r1: "3 via r2", r2: "2 via r3", r3: "1" }, note: "Steady state. The network is behind r3." },
                    { at: "r2", t: "link to r3 down", k: "out", keep: true, state: { r2: "16", r3: "cut off" }, note: "r2 loses its only real way there." },
                    { from: "r2", to: "r1", t: "cost 16", lost: true, note: "r2 reports the loss, but r1 does not hear it." },
                    { from: "r1", to: "r2", t: "cost 3", state: { r2: "4 via r1" }, note: "r1 still advertises <code>3</code>. r2 believes it and records <code>4</code>." },
                    { from: "r2", to: "r1", t: "cost 4", state: { r1: "5 via r2" }, note: "r1's next hop is r2, so r1 must accept the worse news: <code>5</code>." },
                    { from: "r1", to: "r2", t: "cost 5", state: { r2: "6 via r1" }, note: "r2 adds one again: <code>6</code>." },
                    { from: "r2", to: "r1", t: "cost 6", state: { r1: "7 via r2" }, note: "Packets for the network now bounce between r1 and r2." },
                    { at: "r1", t: "7 up to 14", k: "cmp", keep: true, state: { r1: "15 via r2", r2: "14 via r1" }, note: "The climb continues one step per message." },
                    { from: "r1", to: "r2", t: "cost 15", state: { r2: "16" }, note: "15 + 1 reaches <code>16</code>: unreachable." },
                    { from: "r2", to: "r1", t: "cost 16", state: { r1: "16" }, note: "r1 accepts it from its next hop." },
                    { hl: { r1: "out", r2: "out" }, note: "<b>Conclusion.</b> Only the small infinity stopped the count. Split horizon would have stopped r1 offering <code>3</code> to r2." },
                ]);
            },
        };

        VIZ["t42-q-dijkstra"] = {
            title: "From A to D: one step ahead against total cost",
            legend: [["lg-act", "looking now"], ["lg-done", "confirmed"], ["lg-out", "too expensive"]],
            options: [{ value: "greedy", label: "Cheapest link each time" }, { value: "dijkstra", label: "Dijkstra" }],
            build(opt = "greedy") {
                const net = {
                    W: 680, H: 260,
                    nodes: {
                        A: { x: 80, y: 120, t: "A", type: "router" },
                        B: { x: 330, y: 58, t: "B", type: "router" },
                        C: { x: 330, y: 190, t: "C", type: "router" },
                        D: { x: 580, y: 120, t: "D", type: "router" },
                    },
                    links: [["A", "B", "1"], ["A", "C", "4"], ["B", "C", "5"], ["B", "D", "9"], ["C", "D", "2"]],
                };
                if (opt === "greedy") {
                    return topoFrames(net, above(330, 18, "B", [
                        { n: { A: "act" }, s: { A: "total 0" }, note: "Stand at A." },
                        { n: { A: "done", B: "act" }, l: { "A-B": "act" }, s: { A: "total 0", B: "total 1" }, note: "Take the cheapest link, cost <code>1</code>." },
                        { n: { A: "done", B: "act" }, l: { "A-B": "done", "B-C": "cmp", "B-D": "cmp" }, s: { B: "total 1" }, note: "At B there are two new links: to C for <code>5</code> and to D for <code>9</code>." },
                        { n: { A: "done", B: "done", C: "act" }, l: { "A-B": "done", "B-C": "act" }, s: { B: "total 1", C: "total 6" }, note: "From B the cheapest new link costs <code>5</code>." },
                        { n: { A: "done", B: "done", C: "done", D: "act" }, l: { "A-B": "done", "B-C": "done", "C-D": "act" }, s: { B: "total 1", C: "total 6", D: "total 8" }, note: "One more link reaches D: total <code>8</code>." },
                        { n: { D: "out" }, l: { "A-B": "out", "B-C": "out", "C-D": "out" }, s: { D: "8, not best" }, note: "<b>Conclusion.</b> A to C to D costs only <code>6</code>. The cheap first link misled you." },
                    ]));
                }
                return topoFrames(net, above(330, 18, "B", [
                    { n: { A: "done" }, s: { A: "0", B: "-", C: "-", D: "-" }, note: "Confirm A at cost 0." },
                    { n: { A: "done", B: "act", C: "act" }, l: { "A-B": "act", "A-C": "act" }, s: { A: "0", B: "try 1", C: "try 4", D: "-" }, note: "Both neighbours become tentative." },
                    { n: { A: "done", B: "done", C: "cmp" }, l: { "A-B": "done" }, s: { A: "0", B: "1", C: "try 4", D: "-" }, note: "B has the smallest total, so it is confirmed." },
                    { n: { A: "done", B: "done", C: "cmp", D: "act" }, l: { "A-B": "done", "B-D": "act", "B-C": "act" }, s: { A: "0", B: "1", C: "try 4", D: "try 10" }, note: "From B: C would cost 6, so it stays 4. D is tentative at <code>10</code>." },
                    { n: { A: "done", B: "done", C: "done", D: "cmp" }, l: { "A-B": "done", "A-C": "done" }, s: { A: "0", B: "1", C: "4", D: "try 10" }, note: "C is now the smallest tentative: confirm it at <code>4</code>." },
                    { n: { A: "done", B: "done", C: "done", D: "act" }, l: { "A-B": "done", "A-C": "done", "C-D": "act" }, s: { A: "0", B: "1", C: "4", D: "try 6" }, note: "4 + 2 = <code>6</code> replaces 10." },
                    { n: { A: "done", B: "done", C: "done", D: "done" }, l: { "A-C": "done", "C-D": "done", "A-B": "done" }, s: { A: "0", B: "1", C: "4", D: "6 via C" }, note: "<b>Conclusion.</b> D costs <code>6</code>, and A's next hop for it is C." },
                ]));
            },
        };

        VIZ["t42-q-triangle"] = {
            title: "A three-router loop that poisoned reverse misses",
            legend: [["lg-act", "changes now"], ["lg-cmp", "stale"], ["lg-out", "lost or broken"]],
            build() {
                const net = {
                    W: 680, H: 280,
                    nodes: {
                        A: { x: 100, y: 55, t: "A", type: "router" },
                        B: { x: 100, y: 210, t: "B", type: "router" },
                        C: { x: 350, y: 130, t: "C", type: "router" },
                        D: { x: 590, y: 130, t: "D", type: "server" },
                    },
                    links: [["A", "B"], ["A", "C"], ["B", "C"], ["C", "D"]],
                };
                const s = (a, b, c) => ({ A: a, B: b, C: c });
                const cut = { "C-D": "out" };
                return topoFrames(net, above(100, 14, "A", [
                    { s: s("2 via C", "2 via C", "1"), note: "A and B both reach D through C at cost 2." },
                    { l: cut, n: { C: "act" }, s: s("2 via C", "2 via C", "16"), note: "The link to D fails. C marks it <code>16</code>." },
                    { l: { "C-D": "out", "B-C": "out" }, n: { A: "act", B: "cmp" }, s: s("16", "2 via C", "16"), pk: [{ on: "C-A", t: "16" }, { on: "C-B", t: "lost", k: "out" }], note: "A hears the bad news. B's copy is lost, so B stays stale." },
                    { l: cut, n: { A: "act", B: "cmp" }, s: s("3 via B", "2 via C", "16"), pk: { on: "B-A", t: "2" }, note: "B may tell A, because B learned D from C. A records <code>3</code>." },
                    { l: cut, n: { C: "act" }, s: s("3 via B", "2 via C", "4 via A"), pk: { on: "A-C", t: "3" }, note: "A may tell C. C records <code>4</code>." },
                    { l: cut, n: { B: "act" }, s: s("3 via B", "5 via C", "4 via A"), pk: { on: "C-B", t: "4" }, note: "C is B's next hop, so B must accept: <code>5</code>." },
                    { l: { "C-D": "out", "A-B": "act", "B-C": "act", "A-C": "act" }, s: s("3 via B", "5 via C", "4 via A"), note: "The next hops form a circle: A to B to C to A." },
                    { l: cut, n: { A: "out", B: "out", C: "out" }, s: s("16", "16", "16"), note: "<b>Conclusion.</b> The costs climb round the circle until all reach <code>16</code>." },
                ]));
            },
        };
    }

    /* ---- 43. OSPF and Interior Routing */
    {
        VIZ["t43-adjacency"] = {
            title: "R1 and R2 go from silence to Full",
            legend: [["lg-act", "this step"], ["lg-done", "Full"]],
            build() {
                const actors = [{ id: "R1", t: "R1", s: "Down" }, { id: "R2", t: "R2", s: "Down" }];
                return lanesFrames(actors, [
                    { state: { R1: "Down", R2: "Down" }, note: "R1 (ID <code>10.255.0.1</code>) and R2 (ID <code>10.255.0.2</code>) have heard nothing from each other." },
                    { from: "R1", to: "R2", t: "Hello, heard: none", state: { R2: "Init" }, note: "R2 hears R1 but is not in its list, so R2 is in <b>Init</b>." },
                    { from: "R2", to: "R1", t: "Hello, heard: .0.1", state: { R1: "2-Way" }, note: "R1 finds its own ID in the list. For R1, both directions work." },
                    { from: "R1", to: "R2", t: "Hello, heard: .0.2", state: { R2: "2-Way" }, note: "Now R2 sees itself too. On a point-to-point link they go on to copy databases." },
                    { from: "R1", to: "R2", t: "DD: I am master", state: { R1: "ExStart", R2: "ExStart" }, note: "Both claim to lead the copy. The DD packet also carries the MTU." },
                    { from: "R2", to: "R1", t: "DD: I am master", note: "R2 has the higher Router ID, so R2 is the <b>master</b> and R1 follows." },
                    { from: "R1", to: "R2", t: "DD: my LSA list", state: { R1: "Exchange", R2: "Exchange" }, note: "R1 lists what its database holds: headers only, not full entries." },
                    { from: "R2", to: "R1", t: "DD: my LSA list", note: "R2 lists its entries. R1 spots the ones it lacks or has in an older version." },
                    { from: "R1", to: "R2", t: "LS Request", state: { R1: "Loading" }, note: "R1 asks for those entries." },
                    { from: "R2", to: "R1", t: "LS Update", note: "R2 sends the full LSAs." },
                    { from: "R1", to: "R2", t: "LS Ack", state: { R1: "Full" }, note: "R1 confirms them. R2 asks R1 for anything it lacks in the same way." },
                    { hl: { R1: "done", R2: "done" }, state: { R1: "Full", R2: "Full" }, note: "<b>Conclusion.</b> Both hold the same database. Now SPF can use the link." },
                ]);
            },
        };

        VIZ["t43-q-mtu"] = {
            title: "An MTU mismatch stops the copy at ExStart",
            legend: [["lg-act", "this step"], ["lg-out", "rejected"], ["lg-done", "fixed"]],
            build() {
                const actors = [{ id: "R1", t: "R1", s: "MTU 1500" }, { id: "R2", t: "R2", s: "MTU 1400" }];
                return lanesFrames(actors, [
                    { note: "R2's interface was set to <code>1400</code>. R1 still has <code>1500</code>." },
                    { from: "R1", to: "R2", t: "Hello", note: "Hellos carry no MTU, so they pass." },
                    { from: "R2", to: "R1", t: "Hello", state: { R1: "ExStart · 1500", R2: "ExStart · 1400" }, note: "Each sees itself listed and starts the database copy." },
                    { from: "R1", to: "R2", t: "DD, MTU 1500", k: "out", lost: true, note: "<code>1500</code> is more than R2 can receive on this link. R2 rejects it." },
                    { from: "R2", to: "R1", t: "DD, MTU 1400", k: "out", lost: true, note: "BIRD on R1 also refuses the mismatch and logs it." },
                    { from: "R1", to: "R2", t: "DD, MTU 1500 (again)", k: "out", lost: true, note: "The first packet is repeated. Neither side moves past <b>ExStart</b>." },
                    { at: "R2", t: "set MTU 1500", state: { R2: "MTU 1500" }, note: "Fix: <code>ip link set to-r1 mtu 1500</code> on R2." },
                    { from: "R2", to: "R1", t: "DD, MTU 1500", state: { R1: "Exchange", R2: "Exchange" }, note: "The DD packets are accepted." },
                    { hl: { R1: "done", R2: "done" }, state: { R1: "Full", R2: "Full" }, note: "<b>Conclusion.</b> Stuck in ExStart or Exchange: compare the MTU first." },
                ]);
            },
        };

        VIZ["t43-q-cost"] = {
            title: "The reference bandwidth decides the path",
            legend: [["lg-act", "being added"], ["lg-done", "chosen"], ["lg-out", "not chosen"]],
            options: [{ value: "low", label: "Reference 100 Mbit/s" }, { value: "high", label: "Reference 100 Gbit/s" }],
            build(opt = "low") {
                const low = opt === "low";
                const net = {
                    W: 680, H: 250,
                    nodes: {
                        s: { x: 80, y: 80, t: "Shop", type: "router" },
                        m: { x: 340, y: 190, t: "Between", type: "router" },
                        w: { x: 600, y: 80, t: "Workshop", type: "router" },
                    },
                    links: [["s", "w", "100 Mbit/s"], ["s", "m", "1 Gbit/s"], ["m", "w", "1 Gbit/s"]],
                };
                const a = low ? "1" : "1000", b = low ? "1" : "100", sum = low ? "2" : "200";
                const ref = low ? "100" : "100000";
                return topoFrames(net, [
                    { note: `Two paths lead to the workshop. The reference is <code>${ref}</code> Mbit/s.` },
                    { n: { s: "act" }, note: "Each router adds the cost of every outgoing interface on the way." },
                    { l: { "s-w": "act" }, lt: { "s-w": `cost ${a}` }, note: `Path A: <code>${ref} / 100 = ${a}</code>.` },
                    { l: { "s-m": "act" }, lt: { "s-w": `cost ${a}`, "s-m": `cost ${b}` }, note: low ? "First link of B: <code>100 / 1000 = 0.1</code>, raised to the minimum <code>1</code>." : "First link of B: <code>100000 / 1000 = 100</code>." },
                    { l: { "m-w": "act" }, lt: { "s-w": `cost ${a}`, "s-m": `cost ${b}`, "m-w": `cost ${b}` }, note: `Second link of B also costs <code>${b}</code>. Path B totals <code>${sum}</code>.` },
                    low
                        ? { l: { "s-w": "done", "s-m": "out", "m-w": "out" }, lt: { "s-w": "cost 1", "s-m": "cost 1", "m-w": "cost 1" }, n: { s: "done", w: "done" }, note: "<b>Conclusion.</b> A wins, 1 against 2, although it is the slow link." }
                        : { l: { "s-w": "out", "s-m": "done", "m-w": "done" }, lt: { "s-w": "cost 1000", "s-m": "cost 100", "m-w": "cost 100" }, n: { s: "done", m: "done", w: "done" }, note: "<b>Conclusion.</b> B wins, 200 against 1000. Set the same reference on every router." },
                ]);
            },
        };

        VIZ["t43-q-dr"] = {
            title: "Who is DR when R8 joins and R7 fails",
            legend: [["lg-act", "changed now"], ["lg-done", "DR"], ["lg-cmp", "BDR"], ["lg-out", "failed"]],
            build() {
                const cols = ["Router", "Priority", "Role"];
                const rows = (r, p8) => [["R4", "1", r[0]], ["R5", "1", r[1]], ["R6", "1", r[2]], ["R7", "1", r[3]]].concat(p8 ? [["R8", "255", r[4]]] : []);
                const show = (r, p8, marks, note) => ({ stage: tableHTML("One shared LAN", cols, rows(r, p8), marks), note });
                const o = "DROther";
                return [
                    show([o, o, "BDR", "DR"], false, { 3: "done", 2: "cmp" }, "All have priority 1, so the highest Router IDs won: R7 is DR, R6 is BDR."),
                    show([o, o, "BDR", "DR", "joining"], true, { 4: "act", 3: "done", 2: "cmp" }, "R8 arrives with priority <code>255</code>."),
                    show([o, o, "BDR", "DR", o], true, { 4: "act", 3: "done", 2: "cmp" }, "R7 and R6 already hold the roles. R8 does not push them out."),
                    show([o, o, "BDR", "failed", o], true, { 3: "out", 2: "cmp" }, "R7 loses power. Its neighbours wait for the dead interval."),
                    show([o, o, "DR", "failed", o], true, { 3: "out", 2: "done" }, "The BDR, R6, becomes DR."),
                    show([o, o, "DR", "failed", "BDR"], true, { 3: "out", 2: "done", 4: "cmp" }, "A new BDR is elected. Priority <code>255</code> wins."),
                    show([o, o, "DR", o, "BDR"], true, { 3: "act", 2: "done", 4: "cmp" }, "R7 returns, and finds both roles taken."),
                    show([o, o, "DR", o, "BDR"], true, { 0: "act", 1: "act", 2: "done", 4: "cmp" }, "<b>Conclusion.</b> R6 stays DR. R4 and R5 are DROthers and stay at 2-Way with each other."),
                ];
            },
        };
    }

    /* ---- 44. BGP: Routing Between Networks */
    {
        VIZ["t44-path-vector"] = {
            title: "One prefix spreads through three networks",
            legend: [["lg-act", "sending or choosing"], ["lg-done", "in use"], ["lg-out", "rejected or down"]],
            build() {
                const net = {
                    W: 680, H: 290,
                    nodes: {
                        n: { x: 110, y: 70, t: "NorthLine", s: "AS 64500", type: "cloud" },
                        q: { x: 570, y: 70, t: "Quayside", s: "AS 64510", type: "cloud" },
                        s: { x: 340, y: 220, t: "SouthWave", s: "AS 64505", type: "cloud" },
                    },
                    links: [["n", "q"], ["q", "s"], ["s", "n"]],
                };
                const nt = (v) => ({ s: { n: v } });
                return topoFrames(net, [
                    { n: { q: "act" }, note: "Three sessions are up. Quayside holds <code>203.0.113.0/24</code> and will announce it." },
                    { n: { q: "act" }, l: { "n-q": "act" }, pk: { on: "n-q", f: 0.5, t: "path 64510" }, note: "Quayside tells NorthLine: reach this prefix through AS <code>64510</code>." },
                    { n: { q: "act" }, l: { "q-s": "act" }, pk: { on: "q-s", f: 0.5, t: "path 64510" }, note: "It tells SouthWave the same thing." },
                    { n: { n: "act" }, ...nt("best: 64510"), pk: { at: "n", t: "64510" }, note: "NorthLine has one path, so it is the best." },
                    { n: { s: "act" }, l: { "s-n": "act" }, ...nt("best: 64510"), pk: { on: "s-n", f: 0.5, t: "path 64505 64510" }, note: "SouthWave adds its own number and passes its best path to NorthLine." },
                    { n: { n: "done" }, l: { "n-q": "done" }, ...nt("best: 64510"), pk: { at: "n", t: "also 64505 64510", k: "cmp" }, note: "NorthLine now has two paths. Here the shorter one wins." },
                    { n: { n: "act" }, l: { "n-q": "act" }, pk: { on: "n-q", f: 0.45, t: "64500 64505 64510" }, note: "Suppose NorthLine offers its longer path, through SouthWave, to Quayside." },
                    { n: { q: "out" }, l: { "n-q": "out" }, pk: { at: "q", t: "own AS: reject", k: "out" }, note: "Quayside finds <code>64510</code>, its own number, in the path and ignores the route. No loop." },
                    { n: { n: "act" }, l: { "n-q": "out" }, ...nt("64510 lost"), lt: { "n-q": "link dead" }, note: "Later the direct link dies. When the session drops, NorthLine removes the paths it learned on it." },
                    { n: { n: "done", s: "done", q: "done" }, l: { "n-q": "out", "s-n": "done", "q-s": "done" }, ...nt("via 64505"), lt: { "n-q": "link dead" }, note: "The stored path through SouthWave takes over." },
                    { n: { n: "done", s: "done", q: "done" }, l: { "s-n": "done", "q-s": "done" }, lt: { "n-q": "link dead" }, s: { n: "via 64505" }, hide: ["n-q"], caps: [[340, 30, "traffic goes around"]], note: "<b>Conclusion.</b> The path list both prevents loops and records the way round a failure." },
                ]);
            },
        };

        VIZ["t44-q-bad-as"] = {
            title: "A wrong AS number, then the fix",
            legend: [["lg-act", "this step"], ["lg-out", "error"], ["lg-done", "working"]],
            build() {
                const actors = [{ id: "n", t: "NorthLine", s: "expects 64501" }, { id: "q", t: "Quayside", s: "is 64510" }];
                return lanesFrames(actors, [
                    { note: "A typing mistake told NorthLine that its neighbour is AS <code>64501</code>. Quayside is <code>64510</code>." },
                    { from: "q", to: "n", t: "TCP to port 179", note: "The TCP connection opens. The network is fine." },
                    { from: "q", to: "n", t: "OPEN, AS 64510", note: "Quayside sends its OPEN." },
                    { from: "n", to: "q", t: "OPEN, AS 64500", note: "NorthLine sends its OPEN too." },
                    { at: "n", t: "64510 ≠ 64501", k: "out", note: "NorthLine compares the number with its configuration." },
                    { from: "n", to: "q", t: "NOTIFICATION: Bad Peer AS", k: "out", state: { n: "Active", q: "Active" }, note: "It sends the error and closes. Both sides wait, then try again." },
                    { at: "n", t: "fix: as 64510", k: "done", state: { n: "expects 64510" }, note: "You correct the neighbour line and reload." },
                    { from: "q", to: "n", t: "OPEN and KEEPALIVE", k: "done", state: { n: "Established", q: "Established" }, note: "<b>Conclusion.</b> The error named the fault: the two sides must agree on each other's AS number." },
                ]);
            },
        };

        VIZ["t44-q-next-hop"] = {
            title: "What NEXT_HOP edge2 receives",
            legend: [["lg-act", "route being sent"], ["lg-done", "usable"], ["lg-out", "unreachable"]],
            options: [{ value: "keep", label: "Next hop unchanged" }, { value: "self", label: "Next-hop-self" }],
            build(opt = "keep") {
                const net = {
                    W: 680, H: 180,
                    nodes: {
                        p: { x: 90, y: 70, t: "NL", s: "192.0.2.1", type: "router" },
                        b: { x: 340, y: 70, t: "Border", s: "192.0.2.13", type: "router" },
                        e: { x: 590, y: 70, t: "edge2", s: "192.0.2.14", type: "router" },
                    },
                    links: [["p", "b", "eBGP"], ["b", "e", "iBGP"]],
                };
                const self = opt === "self";
                const hop = self ? "192.0.2.13" : "192.0.2.1";
                const k = self ? "done" : "out";
                return topoFrames(net, [
                    { n: { p: "act" }, note: "NorthLine holds <code>198.51.100.0/24</code>." },
                    { l: { "p-b": "act" }, pk: { on: "p-b", t: "via 192.0.2.1" }, note: "Over eBGP the next hop is NorthLine's address. The border router can reach it: it is on its link." },
                    { n: { b: "act" }, pk: { at: "b", t: self ? "rewrite it" : "keep it" }, note: self ? "The border router is told to put its own address in the next hop." : "For iBGP the border router leaves the next hop as it was." },
                    { l: { "b-e": "act" }, pk: { on: "b-e", t: "via " + hop }, note: "The route crosses the iBGP session with next hop <code>" + hop + "</code>." },
                    { n: { e: "act" }, pk: { at: "e", t: "reach " + hop + "?" }, note: "edge2 looks the next hop up in its own routing table." },
                    { n: { e: k }, l: { "b-e": k }, pk: { at: "e", t: self ? "installed" : "unreachable", k }, note: self ? "<b>Conclusion.</b> <code>192.0.2.13</code> is on the shared link, so the route is used." : "<b>Conclusion.</b> edge2 has no route to <code>192.0.2.1</code>, so it keeps the BGP route but cannot use it." },
                ]);
            },
        };

        VIZ["t44-q-hold"] = {
            title: "When does the hold timer end?",
            legend: [["lg-act", "now"], ["lg-out", "traffic lost"], ["lg-done", "restored"]],
            options: [{ value: "lab", label: "Test: hold 9 s" }, { value: "rfc", label: "Suggested: hold 90 s" }],
            build(opt = "lab") {
                const u = opt === "lab" ? 1 : 10;
                const s = (x) => x * u + " s";
                const pos = (t) => 0.04 + (t + 3) / 13 * 0.92;
                const bar = (a, b, label, state) => ({ at: pos(a), width: pos(b) - pos(a), label, state });
                const view = (ka, timer, lost, now) => timelineHTML(640, [
                    { label: "Keepalives", marks: ka },
                    { label: "Hold timer", marks: timer },
                    { label: "Traffic", marks: lost },
                ], [{ at: pos(-3), label: "-" + s(3) }, { at: pos(0), label: "cut" }, { at: pos(6), label: s(6) }, { at: pos(9), label: s(9) }], pos(now));
                const k = [bar(-3, -2.2, "KA", "n-done")];
                const k2 = [...k, bar(0.2, 1, "lost", "n-out")];
                return [
                    { stage: view(k, [], [], -2), note: "The link works. A keepalive arrives and restarts the hold timer." },
                    { stage: view(k, [bar(-3, 0, "running", "n-act")], [], 0), note: "The link dies. Here the last keepalive came almost <code>" + s(3) + "</code> earlier, which gives the shortest wait." },
                    { stage: view(k2, [bar(-3, 1, "running", "n-act")], [bar(0, 1, "lost", "n-out")], 1), note: "The next keepalive never arrives. Packets are still sent into the dead link." },
                    { stage: view(k2, [bar(-3, 6, "no news", "n-act")], [bar(0, 6, "lost", "n-out")], 6), note: "At <code>" + s(6) + "</code> after the cut, the full hold time has passed since the last message." },
                    { stage: view(k2, [bar(-3, 6, "expired", "n-out")], [bar(0, 6, "lost", "n-out"), bar(6, 10, "SouthWave", "n-done")], 7), note: "The session drops and the other path is installed." },
                    { stage: view(k2, [bar(-3, 6, "expired", "n-out")], [bar(0, 6, "always lost", "n-out"), bar(6, 9, "maybe lost", "n-cmp")], 9), note: "<b>Conclusion.</b> If the cut had come just after a keepalive, the wait would be <code>" + s(9) + "</code>. So loss lasts " + 6 * u + " to " + 9 * u + " seconds." },
                ];
            },
        };
    }

    /* ---- 45. BGP Path Selection, Policy and Traffic Engineering */
    {
        /* the three policy knobs on one map */
        VIZ["t45-knobs"] = {
            title: "Which way does the traffic go? Turn one setting at a time",
            legend: [["lg-act", "path in use"], ["lg-done", "reply path"], ["lg-cmp", "setting changed"]],
            build() {
                const net = {
                    W: 680, H: 290,
                    nodes: {
                        shop: { x: 70, y: 70, t: "Shop", s: "198.51.100.7", type: "host" },
                        nl: { x: 250, y: 70, t: "NL", s: "NorthLine", type: "router" },
                        q: { x: 580, y: 70, t: "Q", s: "Quayside", type: "router" },
                        sw: { x: 420, y: 210, t: "SW", s: "SouthWave", type: "router" },
                        far: { x: 130, y: 210, t: "Kestrel Net", s: "AS 64496", type: "cloud" },
                    },
                    links: [["shop", "nl"], ["nl", "q"], ["nl", "sw"], ["sw", "q"], ["far", "nl"], ["far", "sw"]],
                };
                const req = { "shop-nl": "act", "nl-q": "act" };
                const viaSW = { "shop-nl": "act", "nl-sw": "act", "sw-q": "act" };
                return topoFrames(net, [
                    { note: "Quayside (Q) announces <code>203.0.113.0/24</code> to NorthLine and SouthWave." },
                    { n: { nl: "act" }, l: req, caps: [[415, 40, "LOCAL_PREF 200 (customer)"]], note: "NorthLine prefers its customer: <code>200</code> direct, <code>100</code> via SouthWave." },
                    { n: { far: "act" }, l: { "far-sw": "act", "sw-q": "act" }, caps: [[280, 278, "2 AS against 2 AS"]], note: "Kestrel Net sees two paths of equal length. A later test picks SouthWave." },
                    { n: { q: "cmp" }, l: req, lt: { "nl-q": "prepend ×3" }, note: "Quayside prepends <code>64510</code> three times towards NorthLine." },
                    { n: { far: "act", q: "cmp" }, l: { "far-sw": "act", "sw-q": "act" }, lt: { "nl-q": "prepend ×3" }, caps: [[280, 278, "5 AS against 2 AS"]], note: "For Kestrel Net the NorthLine path is now clearly longer: <code>5</code> against <code>2</code>." },
                    { n: { nl: "act", q: "cmp" }, l: req, lt: { "nl-q": "prepend ×3" }, caps: [[415, 40, "still 200: length not read"]], note: "NorthLine does not move. <code>LOCAL_PREF</code> decides before the path length." },
                    { n: { q: "cmp", nl: "cmp" }, l: req, lt: { "nl-q": "tag 64500:80" }, caps: [[415, 40, "200 becomes 80"]], note: "Quayside now tags the route <code>64500:80</code>. NorthLine lowers the direct route to <code>80</code>." },
                    { n: { nl: "act" }, l: viaSW, lt: { "nl-q": "tag 64500:80" }, caps: [[415, 40, "direct 80, via SouthWave 100"]], note: "Requests from the shop now go through SouthWave." },
                    { n: { q: "act" }, l: { "shop-nl": "done", "nl-q": "done", "nl-sw": "act", "sw-q": "act" }, caps: [[415, 40, "replies stay direct"]], note: "Replies still use the direct link. Quayside chooses its own way out: the two directions differ." },
                    { n: { q: "cmp" }, l: { "shop-nl": "done", "nl-sw": "done", "sw-q": "done" }, caps: [[415, 40, "Quayside: 150 via SouthWave"]], note: "To move the replies, Quayside sets <code>LOCAL_PREF 150</code> on routes from SouthWave." },
                    { n: { nl: "done", q: "done" }, l: { "shop-nl": "done", "nl-sw": "done", "sw-q": "done" }, note: "<b>Conclusion.</b> Your own preference moves your sending. What arrives depends on what others prefer." },
                ]);
            },
        };

        VIZ["t45-q-decision"] = {
            title: "Cross out the losers one test at a time",
            legend: [["lg-act", "value compared"], ["lg-out", "removed"], ["lg-done", "winner"]],
            build() {
                const cols = ["Route", "Pref", "AS_PATH", "Origin", "MED", "Type"];
                const rows = [["A", "100", "64500", "IGP", "50", "eBGP"], ["B", "100", "64500", "IGP", "10", "eBGP"], ["C", "100", "64505 64500", "IGP", "none", "eBGP"], ["D", "90", "64500", "IGP", "0", "iBGP"]];
                const out = (marks, r) => { for (let c = 0; c < 6; c++) marks[r + "," + c] = "out"; };
                const show = (marks, chips) => stackHTML(tableHTML("edge1: routes to 198.51.100.0/24", cols, rows, marks), rowHTML("Still in", chips.map((t) => ({ t, c: "is-cmp" }))));
                const m = {};
                const frames = [{ stage: show({}, ["A", "B", "C", "D"]), note: "Four usable routes to one prefix." }];
                const push = (extra, chips, note) => frames.push({ stage: show(Object.assign({}, m, extra), chips), note });
                push({ "0,1": "act", "1,1": "act", "2,1": "act", "3,1": "act" }, ["A", "B", "C", "D"], "Test 1: highest <code>LOCAL_PREF</code>.");
                out(m, 3);
                push({}, ["A", "B", "C"], "D has <code>90</code>, so it is out.");
                push({ "0,2": "act", "1,2": "act", "2,2": "act" }, ["A", "B", "C"], "Next: shortest <code>AS_PATH</code>.");
                out(m, 2);
                push({}, ["A", "B"], "C has two AS numbers. It is out.");
                push({ "0,3": "act", "1,3": "act" }, ["A", "B"], "Origin: both <code>IGP</code>. No change.");
                push({ "0,4": "act", "1,4": "act" }, ["A", "B"], "MED: both come from AS <code>64500</code>, so they are compared.");
                out(m, 0);
                for (let c = 0; c < 6; c++) m["1," + c] = "done";
                push({}, ["B"], "<b>Conclusion.</b> B wins with MED <code>10</code>. No later test runs.");
                return frames;
            },
        };

        VIZ["t45-q-prepend"] = {
            title: "Which test decided on NorthLine's router?",
            legend: [["lg-act", "value compared"], ["lg-done", "chosen"], ["lg-out", "loses"]],
            build() {
                const cols = ["Route", "LOCAL_PREF", "AS_PATH"];
                const d = "64510", p = "64510 64510 64510 64510";
                const show = (pref, path, marks) => tableHTML("NorthLine: routes to 203.0.113.0/24", cols, [["direct", pref, path], ["via SouthWave", "100", "64505 64510"]], marks);
                return [
                    { stage: show("200", d, { "0,0": "done" }), note: "Before the change the direct route wins." },
                    { stage: show("200", p, { "0,2": "act" }), note: "Quayside prepends. The direct path now has <code>4</code> entries." },
                    { stage: show("200", p, { "0,1": "act", "1,1": "act" }), note: "NorthLine reads <code>LOCAL_PREF</code> first: <code>200</code> against <code>100</code>." },
                    { stage: show("200", p, { "0,0": "done", "0,1": "done", "1,1": "out" }), note: "The contest is over. The path column was never read." },
                    { stage: show("80", p, { "0,1": "act" }), note: "With community <code>64500:80</code>, NorthLine gives the direct route <code>80</code>." },
                    { stage: show("80", p, { "1,0": "done", "1,1": "done", "0,1": "out" }), note: "<b>Conclusion.</b> <code>100</code> beats <code>80</code>. The route moves because the preference changed." },
                ];
            },
        };

        VIZ["t45-q-leak"] = {
            title: "A route leak and its fix",
            legend: [["lg-act", "announcement or traffic"], ["lg-out", "leak"], ["lg-done", "correct path"]],
            build() {
                const net = {
                    W: 680, H: 270,
                    nodes: {
                        nl: { x: 110, y: 70, t: "NL", s: "NorthLine", type: "router" },
                        sw: { x: 570, y: 70, t: "SW", s: "SouthWave", type: "router" },
                        q: { x: 340, y: 200, t: "Q", s: "Quayside", type: "router" },
                    },
                    links: [["nl", "sw", "peering"], ["nl", "q"], ["q", "sw"]],
                };
                return topoFrames(net, [
                    { note: "NorthLine and SouthWave peer. Quayside is a customer of both." },
                    { n: { nl: "act" }, pk: { on: "nl-q", f: 0.5, t: "198.51.100.0/24" }, l: { "nl-q": "act" }, note: "NorthLine tells its customer how to reach NorthLine's prefix." },
                    { n: { q: "out" }, pk: { on: "q-sw", f: 0.5, t: "64510 64500", k: "out" }, l: { "q-sw": "out" }, note: "With export all, Quayside passes it up to SouthWave. This is the leak." },
                    { n: { sw: "act" }, l: { "q-sw": "out", "nl-sw": "cmp" }, caps: [[500, 140, "customer 200 beats peer 100"]], note: "SouthWave prefers the customer route, although it is longer." },
                    { n: { sw: "act", q: "out" }, pk: { on: "q-sw", f: 0.5, t: "traffic", k: "out" }, l: { "q-sw": "out", "nl-q": "out" }, note: "SouthWave's traffic to NorthLine now crosses Quayside's links." },
                    { n: { q: "act" }, l: { "q-sw": "act" }, pk: { on: "q-sw", f: 0.5, t: "203.0.113.0/24" }, note: "The fix: Quayside exports only its own prefix." },
                    { n: { sw: "done", nl: "done" }, l: { "nl-sw": "done" }, pk: { on: "nl-sw", f: 0.5, t: "traffic", k: "done" }, note: "<b>Conclusion.</b> SouthWave reaches NorthLine over the peering again." },
                ]);
            },
        };

        VIZ["t45-q-drain"] = {
            title: "Closing the NorthLine link: two ways",
            legend: [["lg-act", "this step"], ["lg-out", "lost"], ["lg-done", "safe"]],
            options: [{ value: "pull", label: "Just pull the cable" }, { value: "drain", label: "Drain first" }],
            build(opt = "pull") {
                const actors = [{ id: "n", t: "NorthLine" }, { id: "s", t: "SouthWave" }, { id: "q", t: "Quayside" }];
                if (opt === "pull") {
                    return lanesFrames(actors, [
                        { from: "n", to: "q", t: "requests (direct)", note: "Traffic from the shop uses the direct link." },
                        { at: "q", t: "cable pulled", k: "out", keep: true, note: "The link goes silent. NorthLine has not been told." },
                        { from: "n", to: "q", t: "requests", lost: true, note: "NorthLine still sends into the dead link." },
                        { at: "n", t: "hold timer ends", k: "cmp", note: "Up to <code>9 s</code> later the hold timer expires." },
                        { from: "n", to: "s", t: "requests", note: "Now NorthLine uses the path through SouthWave." },
                        { from: "s", to: "q", t: "requests", note: "<b>Conclusion.</b> The gap cost <code>9</code> of 30 pings in the test run." },
                    ]);
                }
                return lanesFrames(actors, [
                    { from: "n", to: "q", t: "requests (direct)", note: "Traffic from the shop uses the direct link." },
                    { from: "q", to: "n", t: "tag 65535:0", note: "Quayside tags its announcement: this link will close." },
                    { at: "n", t: "LOCAL_PREF 0", k: "act", keep: true, note: "NorthLine gives the direct route <code>0</code>, so SouthWave's <code>100</code> wins." },
                    { from: "n", to: "s", t: "requests", note: "New packets take SouthWave while the direct link still works." },
                    { from: "s", to: "q", t: "requests", note: "Quayside receives them from SouthWave." },
                    { at: "q", t: "disable session", k: "done", note: "Only now is the direct session closed. Nothing depends on it." },
                    { from: "n", to: "s", t: "requests", k: "done", note: "<b>Conclusion.</b> <code>30</code> of 30 pings arrived in the test run." },
                ]);
            },
        };
    }

    /* ---- 46. How the Internet Is Built and Governed */
    {
        VIZ["t46-paths"] = {
            title: "A direct link, and a spare path through a peer",
            legend: [["lg-act", "in use now"], ["lg-done", "delivered"], ["lg-out", "down"]],
            build() {
                const net = {
                    W: 680, H: 320,
                    nodes: {
                        pc: { x: 62, y: 210, t: "Laptop", s: "shop", type: "host" },
                        nl: { x: 215, y: 210, t: "NorthLine", s: "AS 64500", type: "switch" },
                        sw: { x: 340, y: 62, t: "SouthWave", s: "AS 64505", type: "switch" },
                        qs: { x: 470, y: 210, t: "Quayside", s: "AS 64510", type: "switch" },
                        web: { x: 618, y: 210, t: "Website", s: "203.0.113.10", type: "server" },
                    },
                    links: [["pc", "nl"], ["nl", "qs", "direct link"], ["nl", "sw"], ["sw", "qs"], ["qs", "web"]],
                };
                const cap = (t) => [[340, 305, t]];
                return topoFrames(net, [
                    { n: { nl: "act", qs: "act", sw: "act" }, caps: cap("three networks, three owners"), note: "Three networks, each with its own AS number. NorthLine and SouthWave are peers. Quayside buys from both, and the shop buys from NorthLine." },
                    { n: { pc: "act", nl: "act" }, l: { "pc-nl": "act" }, pk: { on: "pc-nl", t: "request" }, caps: cap("access: the shop pays NorthLine"), note: "The laptop can only hand its packet to its access provider." },
                    { n: { nl: "act", qs: "cmp" }, l: { "nl-qs": "act" }, pk: { on: "nl-qs", t: "path 64510", f: 0.5 }, caps: cap("path 1 learned: 64510"), note: "Quayside announces <code>203.0.113.0/24</code> to NorthLine over the direct link." },
                    { n: { sw: "act", nl: "cmp" }, l: { "nl-sw": "cmp", "sw-qs": "cmp" }, pk: { on: "nl-sw", t: "64505 64510", f: 0.5 }, caps: cap("path 2 learned: 64505 64510"), note: "SouthWave passes the same prefix on, and adds its own AS number to the path." },
                    { n: { nl: "act", qs: "act" }, l: { "nl-qs": "act" }, pk: { on: "nl-qs", t: "request" }, caps: cap("shorter AS path wins: direct"), note: "Both paths have the same preference, so NorthLine uses the shorter one." },
                    { n: { web: "done" }, l: { "nl-qs": "done", "qs-web": "done", "pc-nl": "done" }, pk: { at: "web", t: "request", k: "done" }, caps: cap("delivered without SouthWave"), note: "The packet arrives after two provider networks." },
                    { n: { nl: "cmp", qs: "cmp" }, l: { "nl-qs": "out" }, caps: cap("direct link down"), note: "The direct link fails. NorthLine sees its interface go down and ends the BGP session at once." },
                    { n: { nl: "act", sw: "act" }, l: { "nl-qs": "out", "nl-sw": "act" }, pk: { on: "nl-sw", t: "request", f: 0.5 }, caps: cap("spare path: 64505 64510"), note: "NorthLine already knows the second path and switches to it." },
                    { n: { sw: "act", qs: "act" }, l: { "nl-qs": "out", "sw-qs": "act" }, pk: { on: "sw-qs", t: "request", f: 0.5 }, caps: cap("SouthWave carries it onward"), note: "SouthWave takes traffic from its peer and hands it to its own customer, Quayside, which pays for that." },
                    { n: { web: "done", sw: "done" }, l: { "nl-qs": "out", "nl-sw": "done", "sw-qs": "done", "qs-web": "done" }, pk: { at: "web", t: "request", k: "done" }, caps: cap("delivered the long way"), note: "The website is still reachable, with one more hop." },
                    { n: { nl: "act", qs: "act" }, l: { "nl-qs": "act" }, caps: cap("direct link back"), note: "<b>Conclusion.</b> The direct path returns when the link does. A second path keeps you online, and somebody has agreed to carry it." },
                ]);
            },
        };

        VIZ["t46-q-exchange"] = {
            title: "What moves to the exchange, and what it saves",
            legend: [["lg-act", "step"], ["lg-done", "result"], ["lg-out", "wrong"]],
            build() {
                const s = (transit, ix, total, mt, note) => ({
                    stage: tableHTML("Per month", ["Part", "Mbit/s", "Credits"], [["Transit", transit[0], transit[1]], ["Exchange", ix[0], ix[1]], ["Total", "2000", total]], mt), note });
                return [
                    s(["2000", "2000"], ["0", "0"], "2000", { 0: "act" }, "Today all <code>2000</code> Mbit/s use transit at 1 credit each."),
                    s(["0", "0"], ["2000", "500"], "500", { 1: "out", 2: "out" }, "Wrong idea: move everything. The exchange does not reach every network."),
                    s(["1200", "?"], ["800", "?"], "?", { "0,1": "act", "1,1": "act" }, "Split first: only <code>800</code> Mbit/s goes to networks at the exchange."),
                    s(["1200", "1200"], ["800", "?"], "?", { 0: "act" }, "The other <code>1200</code> Mbit/s still costs 1200 credits of transit."),
                    s(["1200", "1200"], ["800", "500"], "1700", { 1: "act", "2,2": "done" }, "Add the fixed fee: <code>1200 + 500 = 1700</code>."),
                    s(["1200", "1200"], ["800", "500"], "1700", { "2,2": "done" }, "<b>Conclusion.</b> The saving is 300 credits. It breaks even at 500 Mbit/s of exchange traffic."),
                ];
            },
        };

        VIZ["t46-q-failover"] = {
            title: "The star moves to the spare path",
            legend: [["lg-act", "in use"], ["lg-cmp", "spare"], ["lg-out", "gone"]],
            build() {
                const show = (rows, marks, note) => ({ stage: tableHTML("NorthLine: 203.0.113.0/24", ["Use", "AS path", "Next hop"], rows, marks), note });
                const a = ["*", "64510", "192.0.2.2"], b = ["", "64505 64510", "192.0.2.6"];
                return [
                    show([a, b], {}, "Two paths are known for the same prefix."),
                    show([a, b], { "0,1": "cmp", "1,1": "cmp" }, "Read the AS paths: one AS on the direct path, two on the other."),
                    show([a, b], { 0: "act", 1: "cmp" }, "The star is on <code>64510</code>: same preference, shorter AS path."),
                    show([["*", "64510", "192.0.2.2"], b], { 0: "out", 1: "cmp" }, "The link on <code>eth1</code> goes down. The next hop <code>192.0.2.2</code> is no longer reachable."),
                    show([["", "removed", "-"], b], { 0: "out", 1: "cmp" }, "BIRD sees the interface fail, closes the session and removes the direct path."),
                    show([["", "removed", "-"], ["*", "64505 64510", "192.0.2.6"]], { 1: "act" }, "<b>Conclusion.</b> The star moves to the path through SouthWave."),
                ];
            },
        };

        VIZ["t46-q-depeer"] = {
            title: "What stops when two backbones stop peering",
            legend: [["lg-act", "being tested"], ["lg-done", "reachable"], ["lg-out", "no path"]],
            build() {
                const net = {
                    W: 680, H: 290,
                    nodes: {
                        e: { x: 190, y: 62, t: "East", type: "router" },
                        w: { x: 490, y: 62, t: "West", type: "router" },
                        a: { x: 90, y: 215, t: "A", s: "East only", type: "host" },
                        c: { x: 340, y: 215, t: "C", s: "both", type: "host" },
                        b: { x: 590, y: 215, t: "B", s: "West only", type: "host" },
                    },
                    links: [["e", "w", "peering"], ["a", "e"], ["c", "e"], ["c", "w"], ["b", "w"]],
                };
                return topoFrames(net, [
                    { l: { "e-w": "act" }, note: "Before the dispute, A reaches B through East, the peering link and West." },
                    { l: { "e-w": "out" }, lt: { "e-w": "closed" }, note: "East shuts the peering link." },
                    { n: { a: "done", c: "done" }, l: { "e-w": "out", "a-e": "done", "c-e": "done" }, lt: { "e-w": "closed" }, note: "A reaches C: C is East's own customer." },
                    { n: { b: "done", c: "done" }, l: { "e-w": "out", "b-w": "done", "c-w": "done" }, lt: { "e-w": "closed" }, note: "B reaches C through West in the same way." },
                    { n: { a: "act", c: "out" }, l: { "e-w": "out", "c-w": "out", "a-e": "act", "c-e": "act" }, lt: { "e-w": "closed" }, note: "C does not pass A's traffic on to West. A customer gives no transit to its providers." },
                    { n: { a: "out", b: "out" }, l: { "e-w": "out" }, lt: { "e-w": "closed" }, caps: [[340, 280, "A cannot reach B"]], note: "<b>Conclusion.</b> A and B have no path to each other. C still reaches both, because it has two providers." },
                ]);
            },
        };
    }

    /* ---- 47. Routing Security: Hijacks, Leaks and RPKI */
    {
        VIZ["t47-hijack"] = {
            title: "A wrong /25, and what it takes to stop it",
            legend: [["lg-act", "acting now"], ["lg-done", "delivered"], ["lg-out", "wrong or blocked"]],
            build() {
                const net = {
                    W: 680, H: 330,
                    nodes: {
                        pc: { x: 60, y: 90, t: "Laptop", type: "host" },
                        nl: { x: 230, y: 90, t: "NorthLine", s: "AS 64500", type: "host" },
                        q: { x: 570, y: 50, t: "Quayside", s: "has .10", type: "host" },
                        sw: { x: 570, y: 250, t: "SouthWave", s: "AS 64505", type: "host" },
                        k: { x: 270, y: 250, t: "Kestrel", s: "AS 64496", type: "host" },
                    },
                    links: [["pc", "nl"], ["nl", "q"], ["nl", "sw"], ["q", "sw"], ["nl", "k"], ["k", "sw"]],
                };
                const bad = { q: "has .10", k: "says: /25 is mine" };
                return topoFrames(net, [
                    { n: { q: "act" }, note: "Quayside announces <code>203.0.113.0/24</code>. The website is <code>203.0.113.10</code>." },
                    { l: { "pc-nl": "done", "nl-q": "done" }, n: { q: "done" }, pk: { on: "nl-q", f: 0.55, t: "to .10", k: "done" }, note: "A packet from the laptop goes NorthLine → Quayside." },
                    { n: { k: "out" }, s: bad, l: { "nl-k": "act", "k-sw": "act" }, pk: [{ on: "nl-k", f: 0.5, t: "/25", k: "out" }, { on: "k-sw", f: 0.5, t: "/25", k: "out" }], note: "By mistake, Kestrel announces <code>203.0.113.0/25</code> to both of its providers." },
                    { n: { nl: "out" }, s: { ...bad, nl: "/25 beats /24" }, note: "NorthLine now has both. For <code>.10</code> the <code>/25</code> is longer, so it wins." },
                    { n: { k: "out" }, s: bad, l: { "pc-nl": "act", "nl-k": "out" }, pk: { on: "nl-k", f: 0.55, t: "to .10", k: "out" }, note: "The packet goes to Kestrel, which has no website. It answers <code>!H</code>." },
                    { n: { nl: "act" }, s: { ...bad, nl: "drops Invalid" }, l: { "nl-k": "out" }, note: "NorthLine turns on origin validation. The <code>/25</code> from AS 64496 is Invalid." },
                    { n: { q: "act" }, s: { ...bad, nl: "drops Invalid", q: "still has /25" }, l: { "pc-nl": "act", "nl-q": "act" }, pk: { on: "nl-q", f: 0.55, t: "to .10", k: "act" }, note: "NorthLine sends the packet to Quayside. But Quayside's router still holds the <code>/25</code>." },
                    { n: { sw: "out", k: "out" }, s: { ...bad, nl: "drops Invalid", q: "still has /25" }, l: { "q-sw": "out", "k-sw": "out" }, pk: { on: "k-sw", f: 0.5, t: "to .10", k: "out" }, note: "So it goes Quayside → SouthWave → Kestrel. One careful network was not enough." },
                    { n: { q: "act" }, s: { ...bad, nl: "drops Invalid", q: "rejects /25" }, l: { "q-sw": "idle" }, note: "Quayside rejects any route from outside for its own block." },
                    { n: { q: "done" }, s: { ...bad, nl: "drops Invalid", q: "rejects /25" }, l: { "pc-nl": "done", "nl-q": "done" }, pk: { on: "nl-q", f: 0.55, t: "to .10", k: "done" }, note: "<b>Conclusion.</b> Delivery works again. Every router on the path must refuse the wrong route." },
                ]);
            },
        };

        VIZ["t47-q-rov"] = {
            title: "Validating five routes",
            legend: [["lg-act", "checking"], ["lg-done", "kept"], ["lg-out", "rejected"]],
            build() {
                const cols = ["Route", "Prefix", "Origin", "State"];
                const rows = [["A", "203.0.113.0/24", "64510", "?"], ["B", "203.0.113.0/25", "64496", "?"], ["C", "203.0.113.0/25", "64510", "?"], ["D", "198.51.100.0/24", "64500", "?"], ["E", "192.0.2.64/26", "64505", "?"]];
                const vrps = tableHTML("VRPs", ["Prefix", "maxLength", "AS"], [["203.0.113.0/24", "24", "64510"], ["192.0.2.64/26", "26", "64505"]], {});
                const marks = {};
                const show = (now) => {
                    const m = { ...marks };
                    if (now !== undefined) m[now] = "act";
                    return stackHTML(vrps, tableHTML("Routes", cols, rows.map((r) => r.slice()), m));
                };
                const out = [{ stage: show(), note: "Two VRPs and five routes. Take them one at a time." }];
                [["Valid", "done", "A is covered, the origin matches and <code>24 ≤ 24</code>: Valid."],
                    ["Invalid", "out", "B is covered by the <code>/24</code>, but the origin is wrong: Invalid."],
                    ["Invalid", "out", "C has the right origin, but <code>25</code> is above maxLength <code>24</code>: Invalid."],
                    ["NotFound", "done", "No VRP covers D: NotFound, so it is kept."],
                    ["Valid", "done", "E ends in 64505 with length 26: Valid, even though the path shows a leak."]].forEach(([state, mark, note], i) => {
                    out.push({ stage: show(i), note: "Now route " + rows[i][0] + ": is it covered, and do origin and length match?" });
                    rows[i][3] = state;
                    marks[i] = mark;
                    out.push({ stage: show(), note });
                });
                out.push({ stage: stackHTML(show(), rowHTML("Rejected", [{ t: "B", c: "is-out" }, { t: "C", c: "is-out" }])), note: "<b>Conclusion.</b> Cover first, then match origin and length. Only B and C are dropped." });
                return out;
            },
        };

        VIZ["t47-q-still-broken"] = {
            title: "Follow the packet, router by router",
            legend: [["lg-act", "deciding"], ["lg-done", "delivered"], ["lg-out", "wrong turn"]],
            options: [{ value: "one", label: "Only NorthLine filters" }, { value: "two", label: "Quayside filters too" }],
            build(opt = "one") {
                const net = {
                    W: 680, H: 300,
                    nodes: {
                        pc: { x: 60, y: 80, t: "Laptop", type: "host" },
                        nl: { x: 220, y: 80, t: "NorthLine", s: "only /24", type: "host" },
                        q: { x: 500, y: 80, t: "Quayside", type: "host" },
                        sw: { x: 500, y: 220, t: "SouthWave", type: "host" },
                        k: { x: 220, y: 220, t: "Kestrel", type: "host" },
                    },
                    links: [["pc", "nl"], ["nl", "q"], ["q", "sw"], ["sw", "k"]],
                };
                const s = opt === "one" ? { q: "/25 and /24", sw: "has the /25" } : { q: "only /24", sw: "has the /25" };
                const start = [
                    { s, note: "Kestrel still announces the <code>/25</code>. Start at the laptop with a packet for <code>.10</code>." },
                    { s, n: { nl: "act" }, l: { "pc-nl": "act" }, pk: { on: "pc-nl", t: ".10", k: "act" }, note: "NorthLine has dropped the Invalid <code>/25</code>. It only has the <code>/24</code>." },
                    { s, n: { q: "act" }, l: { "nl-q": "act" }, pk: { on: "nl-q", t: ".10", k: "act" }, note: "It follows the <code>/24</code> to Quayside, which decides again." },
                ];
                const rest = opt === "one" ? [
                    { s, n: { q: "out" }, pk: { at: "q", t: "/25 wins", k: "out" }, note: "Quayside's table has a <code>/25</code> from SouthWave. It is more specific than its own <code>/24</code>." },
                    { s, n: { sw: "act" }, l: { "q-sw": "out" }, pk: { on: "q-sw", t: ".10", k: "out" }, note: "The packet leaves for SouthWave." },
                    { s, n: { k: "out" }, l: { "sw-k": "out" }, pk: { on: "sw-k", t: ".10", k: "out" }, note: "SouthWave hands it to Kestrel." },
                    { s, n: { k: "out" }, pk: { at: "k", t: "!H", k: "out" }, note: "<b>Conclusion.</b> The website stays down although NorthLine filters correctly." },
                ] : [
                    { s, n: { q: "act" }, pk: { at: "q", t: "my block", k: "act" }, note: "Quayside rejected the outside <code>/25</code>. Its own <code>/24</code> is all it has." },
                    { s, n: { q: "done" }, pk: { at: "q", t: "deliver", k: "done" }, note: "It delivers the packet to the web server." },
                    { s, n: { q: "done", nl: "done" }, l: { "pc-nl": "done", "nl-q": "done" }, note: "<b>Conclusion.</b> The website answers again. SouthWave still needs its own filter for its other customers." },
                ];
                return topoFrames(net, start.concat(rest));
            },
        };
    }

    /* ---- 48. MPLS, Segment Routing and WAN Services */
    {
        VIZ["t48-label-switching"] = {
            title: "A ping crosses the provider on labels",
            legend: [["lg-act", "works now"], ["lg-done", "delivered"]],
            build() {
                const net = {
                    W: 680, H: 200,
                    nodes: {
                        ce1: { x: 50, y: 90, t: "CE shop", type: "router" },
                        pe1: { x: 166, y: 90, t: "PE1", type: "router" },
                        p1: { x: 282, y: 90, t: "P1", type: "router" },
                        p2: { x: 398, y: 90, t: "P2", type: "router" },
                        pe2: { x: 514, y: 90, t: "PE2", type: "router" },
                        ce2: { x: 630, y: 90, t: "CE mill", type: "router" },
                    },
                    links: [["ce1", "pe1"], ["pe1", "p1"], ["p1", "p2"], ["p2", "pe2"], ["pe2", "ce2"]],
                };
                const cap = (t) => [[340, 176, t]];
                return topoFrames(net, [
                    { pk: { at: "ce1", t: "IP" }, caps: cap("to 192.168.30.10"), note: "The shop router (CE) holds a plain IP packet for Bilal's bench." },
                    { n: { ce1: "act" }, l: { "ce1-pe1": "act" }, pk: { on: "ce1-pe1", t: "IP" }, caps: cap("no label yet"), note: "It sends the packet to PE1, the provider's edge router." },
                    { n: { pe1: "act" }, pk: { at: "pe1", t: "500" }, caps: cap("VRF lantern: push VPN label 500"), note: "PE1 looks in Lantern's table and pushes the <b>VPN label</b> <code>500</code>." },
                    { n: { pe1: "act" }, pk: { at: "pe1", t: "201 | 500" }, caps: cap("push transport label 201"), note: "It pushes the <b>transport label</b> <code>201</code> on top: the way to PE2." },
                    { n: { pe1: "act" }, l: { "pe1-p1": "act" }, pk: { on: "pe1-p1", t: "201 | 500" }, caps: cap("EtherType 0x8847, TTL 62"), note: "The frame goes to P1 with two labels." },
                    { n: { p1: "act" }, pk: { at: "p1", t: "302 | 500" }, caps: cap("table: 201 → 302, next P2"), note: "P1 reads only the top label and <b>swaps</b> it. It never reads the IP address." },
                    { n: { p1: "act" }, l: { "p1-p2": "act" }, pk: { on: "p1-p2", t: "302 | 500" }, caps: cap("TTL 61"), note: "The new number means something only to P2." },
                    { n: { p2: "act" }, pk: { at: "p2", t: "500" }, caps: cap("302 → pop"), note: "P2 is next to last, so it <b>pops</b> the outer label (PHP)." },
                    { n: { p2: "act" }, l: { "p2-pe2": "act" }, pk: { on: "p2-pe2", t: "500" }, caps: cap("TTL 60"), note: "PE2 receives only the VPN label." },
                    { n: { pe2: "act" }, pk: { at: "pe2", t: "IP" }, caps: cap("500 → pop, use VRF lantern"), note: "PE2 pops <code>500</code> and knows which customer and route this is." },
                    { n: { ce2: "done" }, l: { "pe2-ce2": "done" }, pk: { at: "ce2", t: "IP", k: "done" }, caps: cap("addresses unchanged"), note: "<b>Conclusion.</b> The workshop router gets an ordinary IP packet; the labels lived only inside the provider." },
                ]);
            },
        };

        VIZ["t48-q-labels"] = {
            title: "The reply: stack, size and TTL on each link",
            legend: [["lg-act", "this link"], ["lg-done", "done"]],
            build() {
                const links = ["CE mill → PE2", "PE2 → P2", "P2 → P1", "P1 → PE1", "PE1 → CE shop", "CE shop → laptop"];
                const vals = [["none", "84", "63"], ["401 | 600", "92", "62"], ["402 | 600", "92", "61"], ["600", "88", "60"], ["none", "84", "59"], ["none", "84", "58"]];
                const notes = ["The workshop router has taken one off the TTL: <code>64 → 63</code>.", "PE2 pushes <code>600</code>, then <code>401</code> on top: 8 more bytes.", "P2 swaps the top label <code>401</code> for <code>402</code>.", "P1 pops the outer label one hop early.", "PE1 pops <code>600</code> and sends plain IP.", "<b>Conclusion.</b> The laptop sees TTL <code>58</code>; no P router ever read the address."];
                const show = (n) => tableHTML("On the wire", ["Link", "Labels", "Bytes", "TTL"], links.map((l, i) => (i < n ? [l, ...vals[i]] : [l, "?", "?", "?"])), n ? Object.fromEntries(links.slice(0, n).map((_, i) => [i, i === n - 1 ? "act" : "done"])) : {});
                return [{ stage: show(0), note: "The bench sends an 84-byte reply with TTL <code>64</code>." }, ...notes.map((note, i) => ({ stage: show(i + 1), note }))];
            },
        };

        VIZ["t48-q-mtu"] = {
            title: "Find the largest packet that passes",
            legend: [["lg-act", "tested now"], ["lg-done", "passes"], ["lg-out", "lost"]],
            build() {
                const show = (rows, marks, strip) => stackHTML(strip, tableHTML("Tests", ["ping data", "IP packet", "result"], rows, marks));
                const a = ["1472", "1500", "lost"], b = ["1464", "1492", "reply"], c = ["1465", "1493", "lost"];
                const pkt = (size, state) => packetHTML([["IP + ICMP", "28 B"], ["data", size + " B", state]]);
                return [
                    { stage: show([], {}, pkt("?", "act")), note: "Small pings work, big copies hang. Change only the size." },
                    { stage: show([a], { 0: "out" }, pkt("1472", "out")), note: "A full 1500-byte packet is lost, and no error comes back." },
                    { stage: show([a, b], { 0: "out", 1: "done" }, pkt("1464", "done")), note: "Data <code>1464</code> gets a reply: 1492 bytes pass." },
                    { stage: show([a, b, c], { 0: "out", 1: "done", 2: "out" }, pkt("1465", "out")), note: "One byte more is lost. The limit is exactly <code>1492</code>." },
                    { stage: stackHTML(packetHTML([["label", "4 B", "act"], ["label", "4 B", "act"], ["IP packet", "1492 B", "done"]], { title: "one possible cause: a 1500-byte link" }), show([a, b, c], { 0: "out", 1: "done", 2: "out" }, pkt("1464", "done"))), note: "1500 − 8 fits two labels. PPPoE also takes 8, so ask the provider." },
                    { stage: stackHTML(rowHTML("Fix", [{ t: "provider carries 1500", c: "is-done" }, { t: "or set MTU 1492", c: "is-cmp" }]), show([a, b, c], { 0: "out", 1: "done", 2: "out" }, pkt("1464", "done"))), note: "<b>Conclusion.</b> A size limit with no error message is a path MTU black hole." },
                ];
            },
        };

        VIZ["t48-q-wan"] = {
            title: "2 GB from the workshop, two ways",
            legend: [["lg-act", "computed now"], ["lg-done", "meets the need"], ["lg-cmp", "compare"]],
            options: [{ value: "vpn", label: "Internet VPN" }, { value: "leased", label: "Leased line 10 Mbps" }],
            build(opt = "vpn") {
                const v = opt === "vpn";
                const d = v ? { inner: "1420", file: "1368", wire: "1480", rate: "9.24", secs: "1,732", min: "29 min" } : { inner: "1500", file: "1448", wire: "1500", rate: "9.65", secs: "1,658", min: "28 min" };
                const strip = (s) => packetHTML(v ? [["outer headers", "60 B", "cmp"], ["IP, TCP", "52 B"], ["file data", "1368 B", s]] : [["IP, TCP", "52 B"], ["file data", "1448 B", s]], { title: d.wire + "-byte IP packet" });
                const rows = (n) => [["file per packet", d.file + " B"], ["useful rate", d.rate + " Mbps"], ["16,000 Mb takes", d.secs + " s"], ["in minutes", d.min]].slice(0, n);
                const show = (n, s, marks) => stackHTML(strip(s), tableHTML("Result", ["Step", "Value"], rows(n), marks));
                return [
                    { stage: show(0, "idle", {}), note: v ? "The line sends 10 Mbps; the tunnel adds its own headers." : "The leased line also carries 10 Mbps, with no tunnel." },
                    { stage: show(0, "act", {}), note: v ? "A 1420-byte inner packet grows to <code>1480</code> bytes on the line." : "A full packet on the line is <code>1500</code> bytes." },
                    { stage: show(1, "act", { 0: "act" }), note: "Each packet carries <code>" + d.file + "</code> bytes of the file." },
                    { stage: show(2, "done", { 1: "act" }), note: "10 × " + d.file + " / " + d.wire + " = <code>" + d.rate + " Mbps</code>." },
                    { stage: show(3, "done", { 2: "act" }), note: "16,000 / " + d.rate + " = <code>" + d.secs + " s</code>." },
                    { stage: show(4, "done", { 3: "done" }), note: v ? "<b>Conclusion.</b> 29 minutes overnight is enough, so the cheap tunnel does the job." : "<b>Conclusion.</b> The costly line saves about one minute at the same speed." },
                ];
            },
        };
    }

    /* ---- 49. Gateway Redundancy and Fast Failure Detection */
    {
        VIZ["t49-takeover"] = {
            title: "Router 1 hangs and router 2 takes over",
            legend: [["lg-act", "active now"], ["lg-done", "takes over"], ["lg-out", "failed"], ["lg-idle", "waiting"]],
            build() {
                const net = {
                    W: 680, H: 280,
                    nodes: {
                        pc: { x: 70, y: 130, t: "Laptop", s: "gateway .254", type: "host" },
                        sw: { x: 260, y: 130, t: "Switch", type: "switch" },
                        r1: { x: 450, y: 50, t: "R1", s: ".1 prio 150", type: "router" },
                        r2: { x: 450, y: 210, t: "R2", s: ".2 prio 100", type: "router" },
                        net: { x: 610, y: 130, t: "Internet", type: "cloud" },
                    },
                    links: [["pc", "sw"], ["sw", "r1"], ["sw", "r2"], ["r1", "net"], ["r2", "net"]],
                };
                const up1 = { "pc-sw": "act", "sw-r1": "act", "r1-net": "act" };
                const up2 = { "pc-sw": "act", "sw-r2": "done", "r2-net": "done" };
                const dead = { "sw-r1": "out", "r1-net": "out" };
                return topoFrames(net, [
                    { n: { r1: "act" }, note: "Router 1 is Active, router 2 is Backup. The switch has learned the virtual MAC on router 1's port." },
                    { n: { r1: "act" }, l: up1, pk: { on: "sw-r1", f: 0.5, t: "data", k: "act" }, note: "The laptop sends to <code>00:00:5e:00:01:0a</code>, and router 1 forwards." },
                    { n: { r1: "act", r2: "cmp" }, pk: { on: "sw-r2", f: 0.5, t: "advert", k: "cmp" }, caps: [[190, 260, "countdown restarts: 3.61 s"]], note: "Every second router 1 advertises priority <code>150</code>. Router 2 restarts its countdown." },
                    { n: { r1: "out", r2: "cmp" }, l: dead, caps: [[190, 260, "countdown: 3.61 s"]], note: "Router 1 hangs. Its cable lights stay on, and it says no goodbye." },
                    { n: { r1: "out", r2: "cmp" }, l: { "pc-sw": "act", "sw-r1": "out", "r1-net": "out" }, pk: { on: "sw-r1", f: 0.6, t: "lost", k: "out" }, caps: [[190, 260, "countdown: 2 s left"]], note: "The laptop keeps sending to the same MAC. The packets are lost." },
                    { n: { r1: "out", r2: "act" }, l: dead, caps: [[190, 260, "countdown: 0"]], note: "After <code>3.61 s</code> of silence router 2's countdown ends." },
                    { n: { r1: "out", r2: "done", sw: "act" }, l: dead, pk: { on: "sw-r2", f: 0.5, t: "gratuitous ARP", k: "done" }, note: "Router 2 becomes Active. It advertises and sends a gratuitous ARP from the virtual MAC." },
                    { n: { r1: "out", r2: "done", sw: "done" }, l: dead, caps: [[190, 260, "virtual MAC is now on R2's port"]], note: "The switch learns the new port. The laptop's ARP entry does not change." },
                    { n: { r1: "out", r2: "done", pc: "done" }, l: { ...up2, ...dead }, pk: { on: "r2-net", f: 0.5, t: "data", k: "done" }, note: "Traffic flows again through router 2." },
                    { n: { r1: "out", r2: "done", pc: "done" }, l: { ...up2, ...dead }, caps: [[190, 260, "same IP, same MAC, new router"]], note: "<b>Conclusion.</b> The host keeps one gateway. The gap is the time the Backup needs to be sure." },
                ]);
            },
        };

        VIZ["t49-q-skew"] = {
            title: "Counting down to takeover at priority 200",
            legend: [["lg-act", "this step"], ["lg-done", "result"]],
            options: [{ value: "a", label: "Interval 100 cs" }, { value: "b", label: "Interval 10 cs" }],
            build(opt = "a") {
                const f = opt === "a"
                    ? { i: "100", three: "300", skew: "21.9", sum: "321.9", s: "3.22 s" }
                    : { i: "10", three: "30", skew: "2.2", sum: "32.2", s: "0.32 s" };
                const show = (rows, marks) => tableHTML("Router 2 waits", ["Part", "Value"], rows, marks);
                const a = ["interval", `${f.i} cs`], b = ["3 intervals", `${f.three} cs`], c = ["skew (56/256)", `${f.skew} cs`], d = ["down interval", `${f.sum} cs`];
                return [
                    { stage: show([a], { 0: "act" }), note: `The interval is <code>${f.i} cs</code>. Router 2 has priority <code>200</code>.` },
                    { stage: show([a, b], { 1: "act" }), note: "Three intervals pass without an advertisement." },
                    { stage: show([a, b, c], { 2: "act" }), note: "The skew time is <code>(256 − 200) / 256</code> of one interval." },
                    { stage: show([a, b, c, d], { 3: "act" }), note: "Add the two parts." },
                    { stage: show([a, b, c, d], { 3: "done" }), note: `A priority-200 Backup takes over after <code>${f.s}</code>.` },
                    { stage: stackHTML(show([a, b, c, d], { 3: "done" }), rowHTML("Takeover", [{ t: f.s, c: "is-done" }])), note: `<b>Conclusion.</b> The answer is ${f.s}, a little more than three intervals.` },
                ];
            },
        };

        VIZ["t49-q-uplink"] = {
            title: "Tracking turns a dead uplink into a takeover",
            legend: [["lg-act", "this step"], ["lg-out", "failed or lost"], ["lg-done", "working"]],
            options: [{ value: "no", label: "Without tracking" }, { value: "yes", label: "With weight -60" }],
            build(opt = "no") {
                const actors = ["Laptop", { id: "R1", t: "R1", s: "Active 150" }, { id: "R2", t: "R2", s: "Backup 100" }];
                const start = [
                    { note: "Router 1 is Active. Both routers have a line to the Internet." },
                    { at: "R1", t: "wan0 down", k: "out", keep: true, note: "Router 1's Internet line fails. Its LAN side is fine." },
                ];
                if (opt === "no") {
                    return lanesFrames(actors, [
                        ...start,
                        { from: "R1", to: "R2", t: "advert 150", note: "Router 1 keeps advertising priority <code>150</code>." },
                        { from: "Laptop", to: "R1", t: "ping", note: "The laptop sends to the virtual address." },
                        { from: "R1", to: "Laptop", t: "Net Unreachable", k: "out", keep: true, note: "Router 1 has no route and says so." },
                        { from: "R1", to: "R2", t: "advert 150", note: "Router 2 stays Backup, although its line works." },
                        { hl: { R1: "out" }, note: "<b>Conclusion.</b> VRRP alone does not move the role when only the uplink fails." },
                    ]);
                }
                return lanesFrames(actors, [
                    ...start,
                    { at: "R1", t: "150 - 60 = 90", state: { R1: "Active 90" }, note: "Tracking lowers router 1's priority to <code>90</code>." },
                    { from: "R1", to: "R2", t: "advert 90", note: "Router 2 ignores a lower priority. Its countdown keeps running." },
                    { from: "R2", to: "R1", t: "advert 100", k: "done", state: { R2: "Active 100" }, note: "The countdown from the last <code>150</code> ends, and router 2 takes over." },
                    { at: "R1", t: "becomes Backup", state: { R1: "Backup 90" }, note: "Router 1 hears a higher priority and steps back." },
                    { from: "Laptop", to: "R2", t: "ping", k: "done", hl: { R2: "done" }, note: "<b>Conclusion.</b> Traffic now leaves through router 2's line." },
                ]);
            },
        };

        VIZ["t49-q-split"] = {
            title: "How split brain starts and ends",
            legend: [["lg-act", "this step"], ["lg-out", "blocked"], ["lg-done", "healthy"]],
            build() {
                const actors = [{ id: "R1", t: "R1", s: "Active 150" }, { id: "Till", t: "Till", s: "captures" }, { id: "R2", t: "R2", s: "Backup 100" }];
                return lanesFrames(actors, [
                    { note: "Healthy: router 1 sends, router 2 listens." },
                    { from: "R1", to: "R2", t: "advert 150", note: "Router 2 hears it and stays quiet." },
                    { at: "R2", t: "blocks protocol 112", k: "out", keep: true, note: "A firewall rule on router 2 starts to drop incoming VRRP." },
                    { from: "R1", to: "R2", t: "advert 150", lost: true, note: "Router 1's advertisement no longer gets in." },
                    { at: "R2", t: "countdown ends", state: { R2: "Active 100" }, note: "After <code>3.61 s</code> router 2 is sure that router 1 is gone." },
                    { from: "R2", to: "Till", t: "advert 100", k: "out", note: "Router 2 sends too." },
                    { from: "R1", to: "Till", t: "advert 150", k: "out", note: "Router 1 still sends. The till sees two sources." },
                    { at: "R2", t: "rule removed", k: "done", note: "You remove the rule." },
                    { from: "R1", to: "R2", t: "advert 150", k: "done", state: { R2: "Backup 100" }, note: "<b>Conclusion.</b> Router 2 hears 150 again and returns to Backup. One source remains." },
                ]);
            },
        };
    }

    /* ---- 50. TCP Header, Options and State Machine */
    {
        VIZ["t50-life"] = {
            title: "One connection with both states at every step",
            legend: [["lg-act", "this segment"], ["lg-done", "finished"]],
            build() {
                const actors = [{ id: "L", t: "Laptop :58108" }, { id: "W", t: "Web :7001" }];
                return lanesFrames(actors, [
                    { state: { L: "CLOSED", W: "LISTEN" }, note: "The web server waits in <code>LISTEN</code>. The laptop has no connection yet." },
                    { from: "L", to: "W", t: "SYN seq 3114893844", time: "0 ms", state: { L: "SYN-SENT" }, note: "The laptop sends a SYN and moves to <code>SYN-SENT</code>." },
                    { from: "W", to: "L", t: "SYN-ACK seq 2645983346", time: "23 ms", state: { W: "SYN-RECV" }, note: "The server answers and acknowledges <code>3114893845</code>. It is now in <code>SYN-RECV</code>." },
                    { from: "L", to: "W", t: "ACK", state: { L: "ESTAB", W: "ESTAB" }, note: "The third segment completes the handshake." },
                    { from: "L", to: "W", t: "12 bytes: booking 481", note: "Data flows. The states do not change." },
                    { from: "L", to: "W", t: "FIN", time: "25 ms", state: { L: "FIN-WAIT-1" }, note: "The laptop's input ends, so it sends FIN." },
                    { from: "W", to: "L", t: "ACK of the FIN", time: "92 ms", state: { L: "FIN-WAIT-2", W: "CLOSE-WAIT" }, note: "The server's FIN is still to come. The laptop can still receive: a half-close." },
                    { from: "W", to: "L", t: "21 bytes: slot confirmed", time: "3.056 s", note: "About 3 seconds later the server sends its answer, and the laptop acknowledges it." },
                    { from: "W", to: "L", t: "FIN", state: { W: "LAST-ACK" }, note: "The server closes its direction and waits for the last ACK." },
                    { from: "L", to: "W", t: "ACK", state: { L: "TIME-WAIT", W: "CLOSED" }, note: "The server forgets at once. The laptop keeps waiting." },
                    { at: "L", t: "60 s timer", k: "cmp", keep: true, note: "<code>ss</code> showed <code>timer:(timewait,59sec,0)</code> here." },
                    { state: { L: "CLOSED" }, hl: { L: "done", W: "done" }, note: "<b>Conclusion.</b> The side that closed first paid the TIME-WAIT." },
                ]);
            },
        };

        VIZ["t50-q-decode"] = {
            title: "Cutting the SYN-ACK bytes into fields",
            legend: [["lg-act", "field being read"], ["lg-done", "read"]],
            build() {
                const rows = [
                    [["Source port", 16], ["Dest. port", 16]],
                    [["Sequence number", 32]],
                    [["Acknowledgement number", 32]],
                    [["Off", 4], ["Rsv", 4], ["Flags", 8], ["Window", 16]],
                    [["Checksum", 16], ["Urgent", 16]],
                ];
                const steps = [
                    ["Source port", "80", "<code>0050</code> is 80."],
                    ["Dest. port", "43356", "<code>a95c</code> is 43356, the laptop's port."],
                    ["Sequence number", "762834116", "<code>2d77ecc4</code> is the server's starting number."],
                    ["Acknowledgement number", "877313553", "<code>344abe11</code> is the laptop's start plus 1."],
                    ["Off", "10", "<code>a</code> = 10 words, so the header is 40 bytes."],
                    ["Flags", "ACK SYN", "<code>12</code> is binary 00010010: ACK and SYN."],
                    ["Window", "65160", "<code>fe88</code> is 65160. It is not scaled on a SYN."],
                    ["Checksum", "0x5e36", "<code>5e36</code> is the checksum and <code>0000</code> the urgent pointer."],
                ];
                const values = {}, marks = {};
                const frames = [{ stage: fieldsHTML(rows), note: "Skip the 20-byte IP header. Then lay the TCP fields over the bytes." }];
                steps.forEach(([name, value, note]) => {
                    Object.keys(marks).forEach((k) => (marks[k] = "done"));
                    values[name] = value;
                    marks[name] = "act";
                    frames.push({ stage: fieldsHTML(rows, { values, marks }), note });
                });
                marks["Checksum"] = "done";
                values["Urgent"] = "0";
                marks["Urgent"] = "done";
                frames.push({ stage: fieldsHTML(rows, { values, marks }), note: "<b>Conclusion.</b> A SYN-ACK from port 80 that answers exactly the laptop's SYN." });
                return frames;
            },
        };

        VIZ["t50-q-synrecv"] = {
            title: "The SYN-ACK is lost on the way back",
            legend: [["lg-act", "this segment"], ["lg-out", "lost"], ["lg-done", "fixed"]],
            build() {
                const actors = [{ id: "L", t: "Laptop" }, { id: "R", t: "Shop router" }, { id: "W", t: "Web :80" }];
                return lanesFrames(actors, [
                    { state: { L: "CLOSED", W: "LISTEN" }, note: "The laptop is about to open a connection through the shop router." },
                    { from: "L", to: "R", t: "SYN", state: { L: "SYN-SENT" }, note: "The SYN leaves the laptop." },
                    { from: "R", to: "W", t: "SYN", state: { W: "SYN-RECV" }, note: "It reaches the server, which records it in <code>SYN-RECV</code>." },
                    { from: "W", to: "R", t: "SYN-ACK", note: "The server answers." },
                    { from: "R", to: "L", t: "SYN-ACK", lost: true, note: "A rule on the router drops it. The laptop never sees it." },
                    { from: "L", to: "R", t: "SYN again", note: "The laptop's timer fires and it repeats the SYN." },
                    { from: "W", to: "R", t: "SYN-ACK again", note: "The server also repeats. Its counter read 3 retransmitted SYN-ACKs." },
                    { hl: { L: "cmp", W: "cmp" }, note: "<code>ss</code> shows <code>SYN-SENT</code> here and <code>SYN-RECV</code> there." },
                    { from: "W", to: "L", t: "rule removed: SYN-ACK", k: "done", state: { L: "ESTAB" }, note: "With the rule removed, the next SYN-ACK gets through. The laptop is now <code>ESTAB</code>." },
                    { from: "L", to: "W", t: "ACK", k: "done", state: { W: "ESTAB" }, note: "The third segment reaches the server, which leaves <code>SYN-RECV</code>." },
                    { hl: { L: "done", W: "done" }, note: "<b>Conclusion.</b> Two different states pointed to one lost direction." },
                ]);
            },
        };

        VIZ["t50-q-reset"] = {
            title: "A half-open connection meets its first byte",
            legend: [["lg-act", "this segment"], ["lg-out", "lost"], ["lg-done", "complete"]],
            build() {
                const actors = [{ id: "L", t: "Laptop :32918" }, { id: "W", t: "Web :7002" }];
                return lanesFrames(actors, [
                    { state: { L: "ESTAB", W: "ESTAB" }, note: "Both ends have an established connection." },
                    { at: "W", t: "record destroyed", k: "out", keep: true, state: { W: "CLOSED" }, note: "The server loses its record. No segment reaches the laptop." },
                    { at: "L", t: "still believes ESTAB", k: "cmp", keep: true, note: "Nothing tells the laptop. The connection is half-open." },
                    { from: "L", to: "W", t: "13 bytes, ack 3891262095", time: "3.000 s", note: "The laptop sends data." },
                    { from: "W", to: "L", t: "RST seq 3891262095", time: "3.023 s", k: "out", note: "No connection matches. The RST takes its sequence number from the ACK." },
                    { at: "L", t: "exact match: reset", k: "act", state: { L: "CLOSED" }, note: "It is exactly the byte the laptop expects, so the reset is accepted." },
                    { hl: { L: "done", W: "done" }, note: "<b>Conclusion.</b> A half-open connection is found only when someone sends." },
                ]);
            },
        };

        VIZ["t50-q-ports"] = {
            title: "Ports held in TIME-WAIT at 600 new connections per second",
            legend: [["lg-act", "one server: web1"], ["lg-done", "each of three servers"], ["lg-out", "no ports left"]],
            build() {
                const one = [[0, 0], [10, 6000], [20, 12000], [30, 18000], [40, 24000], [47, 28232], [60, 28232]];
                const three = [[0, 0], [10, 2000], [20, 4000], [30, 6000], [40, 8000], [47, 9400], [60, 12000]];
                const pic = (n, k, dots) => plotHTML({
                    W: 640, H: 250, xmax: 60, ymax: 32000, xt: [0, 20, 40, [60, "60 s"]], yt: [0, 12000, [28232, "28232"]], xl: "time", yl: "ports waiting",
                    series: [{ pts: one.slice(0, n), k: "act" }].concat(k ? [{ pts: three.slice(0, k), k: "done" }] : []),
                    lines: [[28232, "all ports", "out"]], dots: dots || [],
                });
                return [
                    { stage: pic(1), note: "Each closed connection parks one port for 60 seconds." },
                    { stage: pic(3), note: "All traffic to <code>web1</code>: 20 s gives <code>12000</code> waiting ports." },
                    { stage: pic(5), note: "At 40 s there are <code>24000</code>. None has been released yet." },
                    { stage: pic(6, 0, [[47, 28232, "out", "full"]]), note: "About 47 s in, the range is used up." },
                    { stage: pic(7, 0, [[47, 28232, "out", "full"]]), note: "New connections to <code>web1</code> now fail. Ports start to come free at 60 s, but only about <code>470</code> a second on average." },
                    { stage: pic(7, 7, [[47, 28232, "out", "full"]]), note: "Split over three servers, each destination peaks at <code>12000</code>." },
                    { stage: pic(7, 7, [[60, 12000, "done", "fits"]]), note: "<b>Conclusion.</b> Count ports per destination, or keep connections open." },
                ];
            },
        };
    }

    /* ---- 51. TCP Reliability: Retransmission, SACK and Timers */
    {
        VIZ["t51-sack"] = {
            title: "One segment is lost and SACK points at it",
            legend: [["lg-act", "this step"], ["lg-out", "lost"], ["lg-done", "complete"]],
            build() {
                return lanesFrames([{ id: "s", t: "Web server", s: "sender" }, { id: "l", t: "Asha's laptop", s: "receiver" }], [
                    { note: "The server has <code>20,280</code> bytes to send. The laptop has acknowledged the request side and waits." },
                    { from: "s", to: "l", t: "seq 1729:3177", note: "A full segment of <code>1448</code> bytes arrives." },
                    { from: "l", to: "s", t: "ack 3177", state: { l: "next: 3177" }, note: "The laptop asks for byte <code>3177</code> next." },
                    { from: "s", to: "l", t: "seq 3177:4625", lost: true, state: { s: "keeps a copy" }, note: "A router drops this one. Neither end is told." },
                    { from: "s", to: "l", t: "seq 4625:6073", note: "The next segment arrives. There is now a gap before it." },
                    { from: "l", to: "s", t: "ack 3177  sack 4625:6073", k: "cmp", note: "The ACK number cannot move. The SACK block says what arrived." },
                    { from: "s", to: "l", t: "seq 6073:7521", note: "More data keeps coming." },
                    { from: "l", to: "s", t: "ack 3177  sack 4625:7521", k: "cmp", note: "The same ACK number again, with a bigger block." },
                    { from: "s", to: "l", t: "seq 7521:8969", note: "A third segment lands after the gap." },
                    { from: "l", to: "s", t: "ack 3177  sack 4625:8969", k: "cmp", note: "Three segments have been reported beyond the hole." },
                    { at: "s", t: "3177 is lost", k: "act", state: { s: "repairing" }, note: "The evidence is enough. The server does not wait for any timer." },
                    { from: "s", to: "l", t: "seq 3177:4625 again", note: "Only the missing segment is sent again." },
                    { from: "l", to: "s", t: "ack 20281", k: "done", state: { l: "has all", s: "frees copies" }, note: "<b>Conclusion.</b> The gap closes, and one ACK covers everything that had been waiting." },
                ]);
            },
        };

        VIZ["t51-q-rto"] = {
            title: "SRTT, RTTVAR and RTO, one sample at a time",
            legend: [["lg-act", "changed now"], ["lg-done", "result"]],
            build() {
                const cols = ["Sample", "RTTVAR", "SRTT", "Formula"];
                const show = (rows, marks, chips) => stackHTML(tableHTML("Timer values (ms)", cols, rows, marks), rowHTML("Timer used", chips));
                const a = ["24", "12", "24", "72"], b = ["24", "9", "24", "60"], c = ["56", "14.75", "28", "87"];
                const one = [{ t: "1 s before any sample", c: "is-cmp" }];
                return [
                    { stage: show([], {}, one), note: "No sample yet, so the timer is <code>1 s</code>." },
                    { stage: show([a], { 0: "act" }, one), note: "First sample: SRTT is the sample and RTTVAR is half of it." },
                    { stage: show([a, b], { 1: "act" }, one), note: "A second equal sample shrinks the variation to <code>9</code>." },
                    { stage: show([a, b, ["56", "14.75", "", ""]], { "2,1": "act" }, one), note: "Third sample: variation first. <code>0.75×9 + 0.25×32 = 14.75</code>." },
                    { stage: show([a, b, c], { "2,2": "act", "2,3": "act" }, one), note: "Then the average, <code>28</code>, and the formula, <code>87</code>." },
                    { stage: show([a, b, c], { "2,3": "done" }, [{ t: "RFC: 1 s, 2 s, 4 s", c: "is-cmp" }]), note: "The RFC floor raises <code>87 ms</code> to one second." },
                    { stage: show([a, b, c], { "2,2": "done" }, [{ t: "RFC: 1 s, 2 s, 4 s", c: "is-cmp" }, { t: "Linux: 228, 456, 912 ms", c: "is-done" }]), note: "<b>Conclusion.</b> Linux adds at least 200 ms to the average, so its waits are far shorter." },
                ];
            },
        };

        VIZ["t51-q-holes"] = {
            title: "Finding the holes in an ACK with two SACK blocks",
            legend: [["lg-act", "looking here"], ["lg-done", "arrived"], ["lg-out", "missing"]],
            build() {
                const parts = [["1:3177", "acknowledged"], ["3177:4625", "1448"], ["4625:7521", "block 2"], ["7521:8969", "1448"], ["8969:20281", "block 1"]];
                const show = (k, line) => stackHTML(packetHTML(parts.map((p, i) => [p[0], p[1], k[i] || "idle"]), { title: "bytes the server has sent" }), rowHTML("Now", [{ t: line, c: "is-act" }]));
                return [
                    { stage: show([], "ack 3177, two blocks"), note: "The server holds a copy of all bytes from <code>3177</code> on." },
                    { stage: show(["done"], "ack 3177"), note: "The ACK number covers bytes 1 to 3176." },
                    { stage: show(["done", "idle", "idle", "idle", "act"], "block 1: 8969:20281"), note: "The first block is the one that just grew." },
                    { stage: show(["done", "idle", "act", "idle", "done"], "block 2: 4625:7521"), note: "The second block is an older island of data." },
                    { stage: show(["done", "out", "done", "out", "done"], "two gaps"), note: "What no ACK or block covers is missing: two ranges of <code>1448</code> bytes." },
                    { stage: show(["done", "act", "done", "out", "done"], "resend 3177:4625"), note: "The server resends the first hole." },
                    { stage: show(["done", "act", "done", "act", "done"], "resend 7521:8969"), note: "It resends the second <code>11 µs</code> later, without waiting a round trip." },
                    { stage: show(["done", "done", "done", "done", "done"], "ack 20281"), note: "<b>Conclusion.</b> SACK let both holes be repaired together." },
                ];
            },
        };

        VIZ["t51-q-dsack"] = {
            title: "Two ways to get a repeated segment",
            legend: [["lg-act", "this step"], ["lg-out", "lost"], ["lg-done", "complete"]],
            options: [{ value: "ack", label: "The ACK is lost" }, { value: "data", label: "The data is lost" }],
            build(opt = "ack") {
                const actors = [{ id: "l", t: "Laptop" }, { id: "s", t: "Server" }];
                const start = { note: "The laptop has one line of 12 bytes to send." };
                const wait = { at: "l", t: "no ACK: probe", k: "cmp", note: "No answer comes. After about 226 ms the laptop probes with the same bytes." };
                const rest = opt === "ack" ? [
                    { from: "l", to: "s", t: "seq 1:13", state: { s: "has 1-12" }, note: "The data arrives." },
                    { from: "s", to: "l", t: "ack 13", lost: true, note: "The ACK is dropped on the way back." },
                    wait,
                    { from: "l", to: "s", t: "seq 1:13", note: "The server receives bytes it already has." },
                    { from: "s", to: "l", t: "ack 13  sack 1:13", k: "done", state: { l: "data was safe" }, note: "<b>Conclusion.</b> A block below the ACK number says: received twice, so the copy was not needed." },
                ] : [
                    { from: "l", to: "s", t: "seq 1:13", lost: true, note: "The data is dropped on the way." },
                    { at: "s", t: "sees nothing", k: "idle", note: "The server receives nothing, so it has nothing to acknowledge." },
                    wait,
                    { from: "l", to: "s", t: "seq 1:13", state: { s: "has 1-12" }, note: "The server receives these bytes for the first time." },
                    { from: "s", to: "l", t: "ack 13", k: "done", state: { l: "data arrived" }, note: "<b>Conclusion.</b> A plain ACK with no duplicate block: the second copy was the one that was needed." },
                ];
                return lanesFrames(actors, [start, ...rest]);
            },
        };

        VIZ["t51-q-hang"] = {
            title: "Waiting for a dead server: two limits",
            legend: [["lg-act", "sent now"], ["lg-out", "no answer"], ["lg-done", "program knows"]],
            options: [{ value: "def", label: "Default settings" }, { value: "lim", label: "15 s limit in the program" }],
            build(opt = "def") {
                const steps = [["0 s", "sale sent", "The sale is written to the connection. The server is already dead."],
                    ["0.45 s", "sent 3 times", "The probe and the first timer copy have gone unanswered."],
                    ["1.8 s", "sent 5 times", "Each wait is twice the one before."],
                    ["7.2 s", "sent 7 times", "The gaps are now several seconds long."]];
                const end = opt === "def"
                    ? [["29 s", "sent 9 times", "The connection still says ESTAB."], ["5 min", "still trying", "By now each wait is at the 120 s ceiling, and stays there."], ["15 min+", "error", "<b>Conclusion.</b> Only now does the program hear of the failure."]]
                    : [["15 s", "error", "The limit expires. The program gets an error."], ["then", "reconnect", "<b>Conclusion.</b> It reconnects and resends the sale with the same sale number."]];
                const all = steps.concat(end);
                return all.map((s, i) => {
                    const rows = all.slice(0, i + 1).map((x) => [x[0], x[1]]);
                    const bad = x => x[1] === "error";
                    const marks = {};
                    marks[i] = bad(s) || s[1] === "reconnect" ? "done" : "act";
                    return { stage: tableHTML("Since the sale was sent", ["Time", "What happens"], rows, marks), note: s[2] };
                });
            },
        };
    }

    /* ---- 52. TCP Flow Control, Nagle and Delayed ACK */
    {
        VIZ["t52-zero"] = {
            title: "A receiver stops reading, then resumes",
            legend: [["lg-act", "this step"], ["lg-out", "window closed"], ["lg-done", "flowing again"]],
            build() {
                const actors = [{ id: "L", t: "Laptop", s: "sending" }, { id: "S", t: "Web server", s: "not reading" }];
                return lanesFrames(actors, [
                    { note: "The receiving program on the server is paused. The laptop has 5,000,000 bytes to send." },
                    { from: "L", to: "S", t: "data up to 74760", note: "Data flows. The kernel on the server accepts it into the receive buffer." },
                    { from: "S", to: "L", t: "ack 74761, win 20", note: "Room is running out: <code>20 × 1024 = 20,480</code> bytes are left." },
                    { from: "L", to: "S", t: "seq 74761:95241", note: "The laptop fills exactly that room, up to byte 95,240." },
                    { from: "S", to: "L", t: "ack 95241, win 0", k: "out", time: "0.19 s", state: { L: "persist timer" }, note: "The window is closed. The laptop starts its <b>persist timer</b>." },
                    { from: "L", to: "S", t: "probe", dash: true, time: "0.46 s", note: "The timer runs out. The laptop sends a probe to ask again." },
                    { from: "S", to: "L", t: "still win 0", k: "out", note: "The receiver must answer, even when nothing has changed." },
                    { from: "L", to: "S", t: "probes 2 to 5", dash: true, time: "7.84 s", state: { L: "backoff 5" }, note: "Probes go on, with gaps of 0.5, 1, 1.9 and 4 seconds." },
                    { at: "S", t: "program resumes", k: "done", state: { S: "reading" }, note: "Chen resumes the program. It reads, and the buffer empties." },
                    { from: "S", to: "L", t: "ack 95241, win 24", k: "done", time: "13.08 s", state: { L: "sending" }, note: "A window update announces 24,576 bytes of room." },
                    { from: "L", to: "S", t: "seq 95241:96689", k: "done", note: "<b>Conclusion.</b> The connection waited 13 seconds, lost nothing and carried on." },
                ]);
            },
        };

        VIZ["t52-q-shift"] = {
            title: "Finding the smallest shift that fills the path",
            legend: [["lg-act", "tried now"], ["lg-out", "too small"], ["lg-done", "enough"]],
            build() {
                const rows = [[0, "65,535", "6.6"], [1, "131,070", "13.1"], [2, "262,140", "26.2"], [3, "524,280", "52.4"], [4, "1,048,560", "100 (line)"]];
                const cols = ["Shift", "Window (bytes)", "Best Mbit/s"];
                const frames = [{ stage: tableHTML("Need 1,000,000 bytes", cols, []), note: "At 100 Mbit/s and 80 ms the path holds <code>1,000,000</code> bytes." }];
                rows.forEach((r, i) => {
                    const marks = {};
                    for (let j = 0; j < i; j++) marks[j] = "out";
                    marks[i] = i === 4 ? "done" : "act";
                    frames.push({ stage: tableHTML("Need 1,000,000 bytes", cols, rows.slice(0, i + 1).map((x) => x.map(String)), marks), note: i === 4 ? "Shift 4 passes 1,000,000 bytes. The line is now the limit." : `Shift ${r[0]} allows <code>${r[1]}</code> bytes per round trip: too small.` });
                });
                frames.push({ stage: stackHTML(tableHTML("Need 1,000,000 bytes", cols, rows.map((x) => x.map(String)), { 4: "done" }), rowHTML("Answer", [{ t: "shift 4", c: "is-done" }])), note: "<b>Conclusion.</b> Each step doubles the window. Four doublings are needed." });
                return frames;
            },
        };

        VIZ["t52-q-stuck"] = {
            title: "Following the queues to the culprit",
            legend: [["lg-act", "look here"], ["lg-out", "stuck"], ["lg-done", "fine"]],
            build() {
                const net = {
                    W: 680, H: 200,
                    nodes: {
                        pc: { x: 90, y: 80, t: "Laptop", s: "Send-Q 199672", type: "host" },
                        net: { x: 250, y: 80, t: "Path", type: "cloud" },
                        srv: { x: 430, y: 80, t: "Server TCP", s: "Recv-Q 95240", type: "server" },
                        app: { x: 600, y: 80, t: "Program", type: "host" },
                    },
                    links: [["pc", "net"], ["net", "srv"], ["srv", "app"]],
                };
                return topoFrames(net, [
                    { note: "The export stopped. Data waits somewhere between the laptop and the program." },
                    { n: { pc: "act" }, pk: { at: "pc", t: "persist" }, note: "The laptop runs the <code>persist</code> timer: it was told the window is zero." },
                    { n: { net: "done" }, l: { "pc-net": "done", "net-srv": "done" }, note: "Probes are answered, so the path works in both directions." },
                    { n: { srv: "act" }, note: "The server holds <code>95240</code> bytes that arrived and were not read." },
                    { n: { app: "out", srv: "cmp" }, l: { "srv-app": "out" }, t: { app: "Not reading" }, note: "Nothing takes the data out of the buffer. The fault is in the program." },
                    { n: { app: "done", srv: "done", pc: "done" }, l: { "srv-app": "done", "pc-net": "done", "net-srv": "done" }, t: { app: "Reading" }, s: { pc: "sending", srv: "draining" }, note: "<b>Conclusion.</b> Fix or unblock the program, and the window opens by itself." },
                ]);
            },
        };

        VIZ["t52-q-booking"] = {
            title: "One booking, three ways",
            legend: [["lg-act", "this step"], ["lg-cmp", "waiting"], ["lg-done", "answered"]],
            options: [{ value: "nagle", label: "Two writes" }, { value: "nodelay", label: "TCP_NODELAY" }, { value: "one", label: "One write" }],
            build(opt = "nagle") {
                const actors = ["Till", "Server"];
                const start = { note: "The till sends one booking of 39 bytes and waits for <code>saved</code>." };
                const end = (t, text) => ({ from: "Server", to: "Till", t: "saved", k: "done", time: t, note: text });
                const paths = {
                    nagle: [start,
                        { from: "Till", to: "Server", t: "18 bytes", time: "0 ms", note: "The first write leaves at once, because nothing is unacknowledged." },
                        { at: "Till", t: "holds 21 bytes", k: "cmp", keep: true, note: "Nagle holds the second write until an ACK arrives." },
                        { at: "Server", t: "delays ACK", k: "cmp", keep: true, note: "Half a request is no reason to reply, so the ACK is delayed." },
                        { from: "Server", to: "Till", t: "ACK", dash: true, time: "66 ms", note: "The delayed ACK arrives after about 66 ms." },
                        { from: "Till", to: "Server", t: "21 bytes", time: "66 ms", note: "Now the rest may go." },
                        end("88 ms", "<b>Conclusion.</b> 88 ms, mostly spent waiting.")],
                    nodelay: [start,
                        { from: "Till", to: "Server", t: "18 bytes", time: "0 ms", note: "The first write leaves." },
                        { from: "Till", to: "Server", t: "21 bytes", time: "0 ms", note: "With Nagle off, the second write follows at once." },
                        { at: "Server", t: "has both parts", note: "The server has the whole request after half a round trip." },
                        { from: "Server", to: "Till", t: "ACKs", dash: true, note: "The ACKs come back after one round trip." },
                        end("23 ms", "<b>Conclusion.</b> About one round trip, with two request segments.")],
                    one: [start,
                        { at: "Till", t: "joins 18 + 21", note: "The program builds the whole booking first." },
                        { from: "Till", to: "Server", t: "39 bytes", time: "0 ms", note: "One segment carries it all." },
                        { at: "Server", t: "replies", note: "The server can answer now, and the ACK rides on the reply." },
                        { at: "Till", t: "waits one round trip", k: "cmp", note: "The only waiting is the time on the path." },
                        end("23 ms", "<b>Conclusion.</b> About one round trip, with one request segment.")],
                };
                return lanesFrames(actors, paths[opt]);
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
                    { from: "Web server", to: "Laptop", t: "40 segments", time: "72 ms", k: "done", state: { "Web server": "sent 70 of 70" }, note: "<b>Conclusion.</b> Three round trips, 72 ms, plus about 5 ms to put the last 40 segments on the line: about 77 ms. Waiting, not bandwidth, sets the time." },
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

    /* ---- 54. BBR, ECN and Modern Congestion Control */
    {
        VIZ["t54-bbr-cycle"] = {
            title: "ProbeBW in BBR version 1: push, drain, cruise",
            legend: [["lg-act", "this phase"], ["lg-done", "earlier phase"]],
            build() {
                const gains = [1.25, 0.75, 1, 1, 1, 1, 1, 1];
                const frame = (from, to, path, pacing, bw, state, note) => ({
                    stage: stackHTML(
                        rowHTML("Gain", gains.map((g, i) => ({ t: String(g), c: i >= from && i <= to ? "is-act" : i < from ? "is-done" : "is-ghost" }))),
                        rowHTML("Sender", [`bw ${bw} Mbit/s`, pacing ? `pacing ${pacing} Mbit/s` : "pacing not yet"]),
                        rowHTML("Path", [{ t: `really has ${path} Mbit/s free`, c: "is-cmp" }, { t: state[0], c: state[1] }])),
                    note,
                });
                return [
                    frame(-1, -1, 100, 0, 100, ["queue empty", "is-done"], "Example values. BBR believes <code>bw</code> is 100 Mbit/s. Each cell is one phase, about one minimum RTT long."),
                    frame(0, 0, 100, 125, 100, ["queue grows", "is-out"], "Phase 1: push at <code>1.25 × bw</code>. The path has no more room, so the extra data waits in a queue."),
                    frame(1, 1, 100, 75, 100, ["queue drains", "is-done"], "Phase 2: <code>0.75 × bw</code>. The queue built by the push empties. The delivery rate never rose, so <code>bw</code> stays 100."),
                    frame(2, 2, 100, 100, 100, ["queue steady", "is-cmp"], "Phase 3: cruise at <code>1.0 × bw</code>. Data enters as fast as it leaves."),
                    frame(3, 7, 100, 100, 100, ["queue steady", "is-cmp"], "Phases 4 to 8: five more phases of cruising. Then the cycle starts again."),
                    frame(0, 0, 120, 125, 100, ["extra room used", "is-done"], "A later cycle. Another download has stopped and 120 Mbit/s is free. The push at 125 finds it."),
                    frame(1, 1, 120, 90, 120, ["no queue", "is-done"], "The ACKs showed 120 Mbit/s, so <code>bw</code> is now 120. Phase 2 sends at <code>0.75 × 120 = 90</code>."),
                    frame(2, 7, 120, 120, 120, ["queue steady", "is-cmp"], "Phases 3 to 8: cruise at the new rate."),
                    frame(8, 8, 120, 120, 120, ["found by probing", "is-done"], "<b>Conclusion.</b> The gains average <code>1.0</code> over 8 phases, and the one short push is how BBR finds new bandwidth."),
                ];
            },
        };

        VIZ["t54-ecn-loop"] = {
            title: "One CE mark, from router to sender (measured)",
            legend: [["lg-act", "this step"], ["lg-done", "finished"]],
            build() {
                const net = {
                    W: 680, H: 190,
                    nodes: {
                        web: { x: 80, y: 80, t: "Web server", s: "203.0.113.10", type: "server" },
                        isp: { x: 340, y: 80, t: "ISP", type: "router" },
                        pc: { x: 600, y: 80, t: "Laptop", s: "192.168.10.37", type: "host" },
                    },
                    links: [["web", "isp"], ["isp", "pc"]],
                };
                return topoFrames(net, [
                    { n: { web: "act" }, note: "The handshake agreed on ECN: <code>[SEW]</code> then <code>[S.E]</code>. The server now downloads to the laptop." },
                    { n: { web: "act" }, l: { "web-isp": "act" }, pk: { on: "web-isp", t: "ECT(0)", k: "act" }, note: "Data leaves marked <code>ECT(0)</code>: the sender can understand a mark." },
                    { n: { isp: "act" }, pk: { at: "isp", t: "set CE", k: "act" }, note: "The router signals congestion. It changes <code>ECT(0)</code> to <code>CE</code> instead of dropping." },
                    { n: { isp: "done" }, l: { "isp-pc": "act" }, pk: { on: "isp-pc", t: "CE", k: "act" }, note: "The packet, <code>seq 24102:25550</code>, travels on." },
                    { n: { pc: "act" }, pk: { at: "pc", t: "saw CE", k: "act" }, note: "The laptop notes the mark, at <code>97.473 ms</code>." },
                    { n: { pc: "act" }, l: { "isp-pc": "act" }, pk: { on: "isp-pc", t: "ACK + ECE", k: "act" }, note: "Every ACK now carries <code>ECE</code>: 14 of them in this capture." },
                    { n: { web: "act" }, l: { "web-isp": "act" }, pk: { on: "web-isp", t: "ACK + ECE", k: "act" }, note: "The first echo reaches the server. It cuts its window once. Nothing is resent." },
                    { n: { web: "act" }, l: { "web-isp": "act" }, pk: { on: "web-isp", t: "data + CWR", k: "act" }, note: "The next new data carries <code>CWR</code>: \"I have slowed down\"." },
                    { n: { pc: "act" }, l: { "isp-pc": "act" }, pk: { on: "isp-pc", t: "data + CWR", k: "act" }, note: "It reaches the laptop at <code>125.012 ms</code>, about 28 ms after the mark." },
                    { n: { pc: "done", web: "done" }, l: { "isp-pc": "done" }, pk: { on: "isp-pc", t: "ACK", k: "done" }, note: "<b>Conclusion.</b> The laptop stops setting <code>ECE</code>. One mark caused one window cut and no loss." },
                ]);
            },
        };

        VIZ["t54-q-echo"] = {
            title: "Why one mark is counted many times",
            legend: [["lg-out", "marked packet"], ["lg-act", "ACKed with ECE"], ["lg-done", "counted"]],
            build() {
                const show = (marks, router, ce) => stackHTML(rowHTML("Packet", [1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => ({ t: String(n), c: marks[i] || "" }))), rowHTML("Counters", [{ t: `marked by router: ${router}`, c: "is-cmp" }, { t: `delivered_ce: ${ce}`, c: ce ? "is-done" : "is-cmp" }]));
                const echo = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, i === 0 ? "is-out" : "is-act"]));
                const counted = Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i, "is-done"]));
                return [
                    { stage: show({}, 0, 0), note: "A simplified window of 8 packets is in flight." },
                    { stage: show({ 0: "is-out" }, 1, 0), note: "The router marks packet 1 only." },
                    { stage: show(echo(2), 1, 2), note: "The receiver sets <code>ECE</code> on its ACKs and keeps setting it. ACKs for packets 1 and 2 reach the sender, which counts both." },
                    { stage: show(echo(5), 1, 5), note: "Packets 3 to 5 are acknowledged with <code>ECE</code> too. The receiver has not seen a <code>CWR</code> yet." },
                    { stage: show(echo(8), 1, 8), note: "The whole window is echoed and counted. The sender's <code>CWR</code> is still on its way to the receiver." },
                    { stage: show(counted, 1, 8), note: "<b>Conclusion.</b> The sender counts every packet covered by an <code>ECE</code> ACK: one mark, eight counted." },
                ];
            },
        };

        VIZ["t54-q-fallback"] = {
            title: "The ECN SYN that never arrives",
            legend: [["lg-act", "this step"], ["lg-out", "lost"], ["lg-done", "complete"]],
            options: [{ value: "bad", label: "Box drops ECN SYNs" }, { value: "good", label: "Healthy path" }],
            build(opt = "bad") {
                const actors = ["Laptop", { id: "Box", t: "ISP router" }, "Web server"];
                const bad = opt === "bad";
                return lanesFrames(actors, bad ? [
                    { state: { Laptop: "tcp_ecn=1" }, note: "The laptop wants ECN on this connection." },
                    { from: "Laptop", to: "Box", t: "SYN [SEW]", lost: true, time: "0 s", note: "The SYN asks for ECN. The box drops it." },
                    { at: "Laptop", t: "waits 1 s", k: "cmp", keep: true, note: "No answer comes. The laptop's SYN timer runs." },
                    { from: "Laptop", to: "Box", t: "SYN [S]", time: "1.009 s", note: "The retry has no ECN flags." },
                    { from: "Box", to: "Web server", t: "SYN [S]", note: "The box lets a plain SYN pass." },
                    { from: "Web server", to: "Laptop", t: "SYN-ACK [S.]", time: "1.037 s", k: "done", note: "<b>Conclusion.</b> The connection works without ECN, one second late." },
                ] : [
                    { state: { Laptop: "tcp_ecn=1" }, note: "The laptop wants ECN on this connection." },
                    { from: "Laptop", to: "Box", t: "SYN [SEW]", time: "0 ms", note: "The SYN asks for ECN." },
                    { from: "Box", to: "Web server", t: "SYN [SEW]", note: "A healthy path leaves the flags alone." },
                    { at: "Web server", t: "accepts ECN", note: "The server's <code>tcp_ecn=2</code> accepts ECN when asked." },
                    { from: "Web server", to: "Laptop", t: "SYN-ACK [S.E]", note: "The answer carries <code>ECE</code> alone: yes." },
                    { hl: { Laptop: "done", "Web server": "done" }, state: { Laptop: "ECN on", "Web server": "ECN on" }, note: "<b>Conclusion.</b> ECN is agreed in one round trip, with no delay." },
                ]);
            },
        };
    }

    /* ---- 55. Queues, Bufferbloat and Active Queue Management */
    {
        VIZ["t55-codel"] = {
            title: "CoDel: a short burst passes, a standing queue is cut",
            legend: [["lg-act", "waiting time"], ["lg-out", "drop"], ["lg-done", "below target"]],
            build() {
                const pts = [[0, 2], [20, 30], [40, 14], [60, 3], [100, 6], [140, 20], [200, 24], [300, 23], [371, 20], [428, 14], [470, 4]];
                const drops = [[200, 24, "out", "drop 1"], [300, 23, "out", "drop 2"], [371, 20, "out", "drop 3"], [428, 14, "out", "drop 4"]];
                const show = (n, d, extra = []) => plotHTML({ W: 640, H: 240, xmax: 500, ymax: 34, xt: [0, 100, 200, 300, 400, [500, "500"]], yt: [0, 5, 30], xl: "time (ms)", yl: "wait (ms)", lines: [[5, "target 5 ms", "done"]], series: [{ pts: pts.slice(0, n), k: "act" }], dots: drops.slice(0, d).concat(extra) });
                return [
                    { stage: show(1, 0), note: "An example, not a measurement. Packets wait <code>2 ms</code>, below the <code>5 ms</code> target." },
                    { stage: show(2, 0), note: "A burst arrives. The wait jumps to <code>30 ms</code>. CoDel starts a <code>100 ms</code> timer and drops nothing." },
                    { stage: show(4, 0, [[60, 3, "done", "ok"]]), note: "By <code>60 ms</code> the burst has drained. The timer is cancelled: <b>no drop</b>." },
                    { stage: show(5, 0), note: "At <code>100 ms</code> an upload pushes the wait above the target again. A new timer starts." },
                    { stage: show(6, 0), note: "The wait keeps rising. CoDel still waits: this could be another burst." },
                    { stage: show(7, 1), note: "The wait never fell below the target for <code>100 ms</code>. CoDel drops one packet at <code>200 ms</code>." },
                    { stage: show(8, 2), note: "Still high, so the second drop comes <code>100 ms</code> later." },
                    { stage: show(9, 3), note: "The third comes after <code>100 / √2 = 71 ms</code>." },
                    { stage: show(10, 4), note: "The fourth comes after <code>100 / √3 = 58 ms</code>. The sender is slowing down." },
                    { stage: show(11, 4), note: "<b>Conclusion.</b> The wait is below the target, so dropping stops. Only the standing queue was punished." },
                ];
            },
        };

        VIZ["t55-q-backlog"] = {
            title: "From backlog bytes to waiting time",
            legend: [["lg-act", "computed now"], ["lg-done", "result"]],
            build() {
                const rows = [["waiting now", "801,004 bytes"], ["in bits", "6,408,032 bits"], ["link rate", "20,000,000 bit/s"], ["time to drain", "0.32 s"], ["ping then", "about 343 ms"]];
                const show = (n, mark) => stackHTML(packetHTML([["new packet", "joins last", "act"], ["530 packets ahead", "801,004 B", "cmp"], ["link", "20 Mbit/s"]], { title: "the queue" }), tableHTML("Sum", ["Step", "Value"], rows.slice(0, n), mark));
                return [
                    { stage: show(1, { 0: "act" }), note: "A new packet joins behind <code>801,004</code> bytes." },
                    { stage: show(2, { 1: "act" }), note: "A link sends bits, so multiply bytes by <code>8</code>." },
                    { stage: show(3, { 2: "act" }), note: "The link takes <code>20,000,000</code> of them each second." },
                    { stage: show(4, { 3: "act" }), note: "Bits divided by rate gives <code>0.32 s</code> of waiting." },
                    { stage: show(5, { 3: "done", 4: "act" }), note: "Add the empty path's <code>23 ms</code>." },
                    { stage: show(5, { 3: "done", 4: "done" }), note: "<b>Conclusion.</b> No packet was dropped, yet each one waits about a third of a second." },
                ];
            },
        };

        VIZ["t55-q-size"] = {
            title: "One upload, different buffers",
            legend: [["lg-act", "this buffer"], ["lg-done", "good"], ["lg-out", "too slow"]],
            options: [{ value: "big", label: "Grow the buffer" }, { value: "bdp", label: "Size for the path" }],
            build(opt = "big") {
                const show = (list, marks) => tableHTML("Buffer and delay", ["Buffer (bytes)", "Ping under load", "Upload", "Drops"], list, marks);
                if (opt === "big") {
                    const a = ["1,000,000", "313 ms", "18.9 Mbit/s", "35"];
                    return [
                        { stage: show([a], { 0: "act" }), note: "The measured start: a large buffer and <code>35</code> drops." },
                        { stage: show([a, ["4,000,000", "?", "?", "?"]], { 1: "act" }), note: "The proposal is four times larger. It was not run." },
                        { stage: show([a, ["4,000,000", "up to 1.6 s more", "?", "?"]], { "1,1": "out" }), note: "A full buffer of this size takes <code>1.6 s</code> to drain." },
                        { stage: show([a, ["4,000,000", "up to 1.6 s more", "no faster", "later"]], { "1,2": "cmp", "1,1": "out" }), note: "The line is the limit, so speed cannot rise." },
                        { stage: show([a, ["4,000,000", "up to 1.6 s more", "no faster", "later"]], { 1: "out" }), note: "Drops still come, only later, after more delay." },
                        { stage: show([["4,000,000", "up to 1.6 s more", "no faster", "later"]], { 0: "out" }), note: "<b>Conclusion.</b> A bigger buffer hides drops by making everyone wait." },
                    ];
                }
                const r = [["250,000", "98 ms", "18.9 Mbit/s", "14"], ["60,000", "39 ms", "18.9 Mbit/s", "8"], ["24,000", "26 ms", "18.2 Mbit/s", "44"]];
                return [
                    { stage: show([], {}), note: "The path needs one BDP: <code>20 Mbit/s × 24 ms = 60,000</code> bytes." },
                    { stage: show(r.slice(0, 1), { 0: "act" }), note: "At <code>250,000</code> bytes the delay is far lower and the speed the same." },
                    { stage: show(r.slice(0, 2), { 1: "act" }), note: "At one BDP the ping is <code>39 ms</code>." },
                    { stage: show(r, { 2: "act" }), note: "Below one BDP the delay falls again, but speed starts to slip." },
                    { stage: show(r, { 1: "done" }), note: "One BDP is a good starting point." },
                    { stage: show(r, { 1: "done", "2,2": "cmp" }), note: "<b>Conclusion.</b> Start near one BDP and measure. Better, let CoDel manage the delay." },
                ];
            },
        };

        VIZ["t55-q-burst"] = {
            title: "A burst of 100 packets meets a small queue",
            legend: [["lg-act", "arriving"], ["lg-done", "held or sent"], ["lg-out", "dropped"]],
            build() {
                const show = (sent, held, lost, waiting) => stackHTML(
                    rowHTML("Burst", [{ t: `${waiting} still to come`, c: waiting ? "is-act" : "is-ghost" }]),
                    rowHTML("Queue", [{ t: `about ${held} held`, c: held ? "is-done" : "is-ghost" }, { t: "room: about 32", c: "is-cmp" }]),
                    rowHTML("Sent", [{ t: `about ${sent}`, c: sent ? "is-done" : "is-ghost" }]),
                    rowHTML("Dropped", [{ t: `about ${lost}`, c: lost ? "is-out" : "is-ghost" }]));
                return [
                    { stage: show(0, 0, 0, 100), note: "A burst of <code>100</code> packets is about to arrive. The queue is empty." },
                    { stage: show(0, 32, 0, 68), note: "About <code>32</code> packets fit in <code>46,384</code> bytes." },
                    { stage: show(3, 32, 30, 35), note: "The rest arrive faster than the link sends. Most find no room." },
                    { stage: show(7, 32, 61, 0), note: "The burst is over. A few slipped in as places came free." },
                    { stage: show(39, 0, 61, 0), note: "The queue drains. About <code>39</code> of 100 get through, matching the <code>61%</code> loss." },
                    { stage: show(39, 0, 61, 0) + rowHTML("Until next burst", [{ t: "link idle most of the time", c: "is-cmp" }]), note: "<b>Conclusion.</b> A link can be mostly idle and still drop most of a burst." },
                ];
            },
        };

        VIZ["t55-q-place"] = {
            title: "Where the queue forms decides what you can manage",
            legend: [["lg-act", "sending"], ["lg-out", "queue builds"], ["lg-done", "empty queue"]],
            options: [{ value: "fast", label: "Shaper 100 Mbit/s" }, { value: "slow", label: "Shaper 18 Mbit/s" }],
            build(opt = "fast") {
                const net = {
                    W: 680, H: 190,
                    nodes: {
                        lap: { x: 70, y: 80, t: "Laptop", type: "host" },
                        rt: { x: 290, y: 80, t: "Router", type: "router" },
                        far: { x: 500, y: 80, t: "ISP", type: "router" },
                        web: { x: 620, y: 80, t: "Web", type: "server", w: 90 },
                    },
                    links: [["lap", "rt"], ["rt", "far"], ["far", "web"]],
                };
                const fast = opt === "fast";
                const rate = fast ? "100 Mbit/s" : "18 Mbit/s";
                const st = (o) => Object.assign({ caps: [[395, 160, `router sends up to ${rate}; next line 20 Mbit/s`]] }, o);
                const q = fast ? "far" : "rt";
                return topoFrames(net, [
                    st({ n: { lap: "act" }, l: { "lap-rt": "act" }, pk: { on: "lap-rt", t: "upload" }, note: `The upload starts. The shop router may send at <code>${rate}</code>.` }),
                    st({ n: { rt: "act" }, l: { "rt-far": "act" }, pk: { on: "rt-far", t: "data" }, note: fast ? "The router passes packets on as fast as they come." : "The router releases packets slightly slower than the line can take them." }),
                    st({ n: { [q]: "out" }, s: { [q]: "queue fills" }, pk: { at: q, t: "waiting", k: "out" }, note: fast ? "They pile up in the next box, which Chen cannot configure." : "So they pile up in the shop router, which Chen controls." }),
                    st({ n: { [q]: "out", rt: fast ? "done" : "act" }, s: fast ? { far: "queue full", rt: "queue empty" } : { rt: "2 queues", far: "queue empty" }, note: fast ? "The router's two queues stay empty, so their order does not matter." : "Its ping queue is served first, and the far box holds almost nothing." }),
                    st({ n: { lap: "cmp" }, s: fast ? { far: "drops 35", rt: "drops 0" } : { rt: "drops 16", far: "drops 0" }, pk: { at: "lap", t: fast ? "ping 317 ms" : "ping 27 ms", k: fast ? "out" : "done" }, note: fast ? "Ping averages <code>317 ms</code>." : "Ping averages <code>27 ms</code>." }),
                    st({ n: { [q]: fast ? "out" : "done" }, s: fast ? { far: "bottleneck" } : { rt: "bottleneck" }, note: fast ? "<b>Conclusion.</b> A smart queue in front of a fast link manages nothing." : "<b>Conclusion.</b> A little speed (17.0, not 18.9 Mbit/s) buys control of the queue." }),
                ]);
            },
        };
    }

    /* ---- 56. QoS: Marking, Shaping and Policing */
    {
        VIZ["t56-bucket"] = {
            title: "A token bucket meets a burst of 5 packets",
            legend: [["lg-act", "happening now"], ["lg-done", "sent"], ["lg-out", "dropped"], ["lg-cmp", "waiting"]],
            options: [{ value: "shape", label: "Shaper" }, { value: "police", label: "Policer" }],
            build(opt = "shape") {
                const shape = opt === "shape";
                const show = (time, tokens, queue, sent, lost, marks = {}, result = null) => stackHTML(
                    result ? rowHTML("Result", [result]) : rowHTML("Time", [{ t: time, c: "is-cmp" }]),
                    rowHTML("Tokens", [0, 1, 2].map((i) => ({ t: i < tokens ? "token" : "empty", c: i < tokens ? "is-act" : "is-ghost" }))),
                    panesHTML([
                        { title: shape ? "Queue" : "Arriving", items: queue.map((p) => ({ text: "packet " + p, cls: "is-cmp" })), empty: "empty", stack: true },
                        { title: "Sent", items: sent.map((p) => ({ text: "packet " + p, cls: marks[p] || "is-done" })), empty: "none", stack: true },
                        { title: "Dropped", items: lost.map((p) => ({ text: "packet " + p, cls: "is-out" })), empty: "none", stack: true },
                    ]));
                const f = [
                    { stage: show("start", 3, [], [], []), note: "The bucket holds <code>3</code> tokens. Each is worth one packet. One new token arrives every millisecond." },
                    { stage: show("0 ms", 3, [1, 2, 3, 4, 5], [], []), note: "Five packets arrive at the same instant." },
                    { stage: show("0 ms", 2, [2, 3, 4, 5], [1], [], { 1: "is-act" }), note: "Packet 1 takes a token and leaves." },
                    { stage: show("0 ms", 0, [4, 5], [1, 2, 3], [], { 2: "is-act", 3: "is-act" }), note: "Packets 2 and 3 take the other two. The bucket is empty." },
                ];
                if (shape) f.push(
                    { stage: show("0.5 ms", 0, [4, 5], [1, 2, 3], []), note: "No token yet. The shaper <b>keeps</b> packets 4 and 5." },
                    { stage: show("1 ms", 0, [5], [1, 2, 3, 4], [], { 4: "is-act" }), note: "A token arrives. Packet 4 takes it and leaves." },
                    { stage: show("2 ms", 0, [], [1, 2, 3, 4, 5], [], { 5: "is-act" }), note: "The next token lets packet 5 leave." },
                    { stage: show("5 ms", 3, [], [1, 2, 3, 4, 5], []), note: "During a quiet spell the bucket refills, but never above <code>3</code>." },
                    { stage: show("5 ms", 3, [], [1, 2, 3, 4, 5], [], {}, { t: "5 sent, 0 lost, up to 2 ms late", c: "is-done" }), note: "<b>Conclusion.</b> Shaping pays with delay and a queue, not with loss." });
                else f.push(
                    { stage: show("0 ms", 0, [], [1, 2, 3], [4, 5]), note: "No tokens: the policer <b>drops</b> packets 4 and 5 at once." },
                    { stage: show("1 ms", 1, [], [1, 2, 3], [4, 5]), note: "A token arrives, but the dropped packets are gone. The sender must resend them." },
                    { stage: show("5 ms", 3, [], [1, 2, 3], [4, 5]), note: "The bucket refills to <code>3</code> and stops there." },
                    { stage: show("5 ms", 3, [], [1, 2, 3], [4, 5], {}, { t: "3 sent at once, 2 lost", c: "is-out" }), note: "<b>Conclusion.</b> Policing adds no delay, but it pays with loss." });
                return f;
            },
        };

        VIZ["t56-q-drill"] = {
            title: "20 packets, a 10-packet bucket, 1.5 ms per new packet",
            legend: [["lg-act", "packets through"]],
            options: [{ value: "shape", label: "Shaper" }, { value: "police", label: "Policer" }],
            build(opt = "shape") {
                const graph = (pts, dots = []) => plotHTML({ xmax: 16, ymax: 22, xt: [0, 3, 6, 9, 12, [15, "15 ms"]], yt: [0, 10, 20], xl: "time", yl: "packets sent", lines: [[20, "", "done"]], series: [{ pts, k: "act" }], dots });
                const start = { stage: graph([[0, 0]]), note: "Twenty packets arrive at time 0. The bucket holds <code>15 000</code> bytes, enough for 10." };
                const ten = { stage: graph([[0, 0], [0, 10]], [[0, 10, "act", "10"]]), note: "Packets 1 to 10 use all the tokens and leave at once." };
                if (opt === "police") return [start, ten,
                    { stage: graph([[0, 0], [0, 10]], [[0, 10, "act", "10"], [1.5, 10, "out", "10 lost"]]), note: "Packets 11 to 20 find no tokens. They are dropped immediately." },
                    { stage: graph([[0, 0], [0, 10], [7.5, 10]], [[0, 10, "act", "10"], [1.5, 10, "out", "10 lost"]]), note: "New tokens arrive, but nothing is waiting to use them." },
                    { stage: graph([[0, 0], [0, 10], [15, 10]], [[0, 10, "act", "10"], [1.5, 10, "out", "10 lost"]]), note: "The count stays at 10 until the sender resends." },
                    { stage: graph([[0, 0], [0, 10], [16, 10]], [[0, 10, "act", "10"], [15, 10, "out", "still 10"]]), note: "<b>Conclusion.</b> The policer passed 10 and lost 10, with no waiting." }];
                const line = (n) => { const p = [[0, 0], [0, 10]]; for (let i = 1; i <= n; i++) p.push([1.5 * i, 10 + i]); return p; };
                return [start, ten,
                    { stage: graph(line(1), [[1.5, 11, "act", "11"]]), note: "After <code>1.5 ms</code> there are 1 500 new tokens. Packet 11 leaves." },
                    { stage: graph(line(4), [[6, 14, "act", "14"]]), note: "One packet every 1.5 ms. Packet 14 leaves at <code>6 ms</code>." },
                    { stage: graph(line(7), [[10.5, 17, "act", "17"]]), note: "Packet 17 leaves at <code>10.5 ms</code>. The queue is shrinking." },
                    { stage: graph(line(10), [[15, 20, "done", "20"]]), note: "<b>Conclusion.</b> The shaper sent all 20, the last at <code>15 ms</code>." }];
            },
        };

        VIZ["t56-q-queue"] = {
            title: "Where a marked ping waits",
            legend: [["lg-act", "marked ping"], ["lg-cmp", "upload"], ["lg-done", "sent"]],
            options: [{ value: "one", label: "One queue" }, { value: "two", label: "Two queues" }],
            build(opt = "one") {
                const up = (n) => Array.from({ length: n }, () => ({ text: "upload", cls: "is-cmp" }));
                const ping = { text: "ping EF", cls: "is-act" };
                const show = (first, rest, sent) => stackHTML(panesHTML([
                    ...(first === null ? [] : [{ title: "1:10 first", items: first, empty: "empty", stack: true }]),
                    { title: "1:30", items: rest, empty: "empty", stack: true },
                    { title: "On the line", items: sent, empty: "nothing", stack: true },
                ]));
                if (opt === "one") return [
                    { stage: show(null, up(4), []), note: "An upload keeps a long queue on the router. Only the front of it is drawn." },
                    { stage: show(null, [...up(4), ping], []), note: "The marked ping arrives and joins the <b>end</b>. No rule reads the mark." },
                    { stage: show(null, [...up(3), ping], [{ text: "upload", cls: "is-done" }]), note: "The front packet leaves first." },
                    { stage: show(null, [...up(1), ping], [{ text: "upload", cls: "is-done" }, { text: "upload", cls: "is-done" }]), note: "The ping creeps forward behind hundreds of packets." },
                    { stage: show(null, up(3), [{ text: "ping 359 ms", cls: "is-act" }]), note: "It leaves at last. The average round trip was <code>358.8 ms</code>." },
                    { stage: show(null, up(4), [{ text: "ping 359 ms", cls: "is-act" }]), note: "<b>Conclusion.</b> A mark with one queue changes nothing." },
                ];
                return [
                    { stage: show([], up(4), []), note: "Now the router has two queues and a filter on DSCP 46." },
                    { stage: show([ping], up(4), []), note: "The filter puts the marked ping in queue <code>1:10</code>." },
                    { stage: show([], up(4), [{ text: "ping EF", cls: "is-act" }]), note: "Queue 1:10 has higher priority, so the ping goes out next." },
                    { stage: show([], up(3), [{ text: "ping EF", cls: "is-done" }, { text: "upload", cls: "is-done" }]), note: "Then the upload carries on." },
                    { stage: show([], up(5), [{ text: "ping EF", cls: "is-done" }]), note: "The reply is timed. The upload queue is as long as before." },
                    { stage: show([], up(4), [{ text: "ping 23 ms", cls: "is-done" }]), note: "<b>Conclusion.</b> The average was <code>23.3 ms</code>, as on an idle line." },
                ];
            },
        };
    }

    /* ---- 57. TCP Connections at Scale */
    {
        VIZ["t57-queues"] = {
            title: "A queue of one fills up, as measured",
            legend: [["lg-act", "changes now"], ["lg-done", "with the program"], ["lg-out", "dropped"]],
            build() {
                const show = (syn, acc, prog, out, note) => ({
                    stage: stackHTML(
                        panesHTML([
                            { title: "SYN queue", items: syn, empty: "empty" },
                            { title: "Accept queue (holds 2)", items: acc, empty: "empty" },
                            { title: "Program", items: prog, empty: "no client" },
                        ]),
                        rowHTML("Dropped", out.length ? out : [{ t: "none", c: "is-ghost" }])),
                    note,
                });
                const a = (t) => ({ text: t, cls: "is-act" }), d = (t) => ({ text: t, cls: "is-done" }), drop = [{ t: "SYN of D", c: "is-out" }];
                return [
                    show([], [], [], [], "<code>nc -lk 8082</code> listens with a backlog of <code>1</code>. Such a queue holds two connections."),
                    show([a("A: SYN-RECV")], [], [], [], "Client A sends a SYN. The kernel stores it and answers with SYN-ACK."),
                    show([], [a("A: ESTAB")], [], [], "A sends the final ACK. A moves to the accept queue."),
                    show([], [], [a("serving A")], [], "The program accepts A. The queue is empty again."),
                    show([a("B: SYN-RECV")], [], [d("serving A")], [], "Client B starts while the program is busy with A."),
                    show([], [a("B: ESTAB")], [d("serving A")], [], "B finishes its handshake and waits."),
                    show([], ["B: ESTAB", a("C: ESTAB")], [d("serving A")], [], "C does the same. <code>Recv-Q</code> is now <code>2</code> and the queue is full."),
                    show([], ["B: ESTAB", "C: ESTAB"], [d("serving A")], drop, "D sends a SYN. It is dropped in silence and <code>ListenOverflows</code> rises."),
                    show([], ["B: ESTAB", "C: ESTAB"], [d("serving A")], [{ t: "SYN of D again", c: "is-out" }], "D resends after 1 second. The queue is still full, so this is dropped too."),
                    show([], [a("C: ESTAB")], [a("serving B")], [], "A leaves and the program accepts B. A place is free."),
                    show([], ["C: ESTAB", a("D: ESTAB")], [d("serving B")], [], "D's next SYN gets through, the handshake ends and D waits its turn."),
                    show([], [{ text: "C: waits", cls: "is-cmp" }, { text: "D: waits", cls: "is-cmp" }], [d("serving B")], [], "<b>Conclusion.</b> A full queue shows up as delay or timeout at the client, never as a refusal by default."),
                ].map((f, i, all) => i === all.length - 1 ? { stage: f.stage.replace(/serving B/, "still serving B"), note: f.note } : f);
            },
        };

        VIZ["t57-q-flood"] = {
            title: "Half-open entries: rate times time held",
            legend: [["lg-act", "this row"], ["lg-out", "over the limit"], ["lg-done", "fits"]],
            build() {
                const rows = [
                    ["real, early morning", "5 × 0.024 s", "0.12"],
                    ["real, sale peak", "600 × 0.024 s", "14"],
                    ["forged, slow", "9 × 63 s", "567"],
                    ["forged, this log", "4,000 × 63 s", "252,000"],
                ];
                const show = (n, marks, held, note) => ({
                    stage: stackHTML(tableHTML("This queue holds 512", ["SYNs per second", "rate × time", "entries wanted"], rows.slice(0, n), marks), rowHTML("Stored now", [held])),
                    note,
                });
                const s = (t, c) => ({ t, c });
                return [
                    show(0, {}, s("0 entries", "is-ghost"), "The listener on port <code>443</code> has a backlog of <code>511</code>, so its SYN queue holds <code>512</code> entries."),
                    show(1, { 0: "done" }, s("about 0", "is-done"), "A real client answers after one round trip, so its entry lasts about <code>24 ms</code>."),
                    show(2, { 1: "done" }, s("about 14", "is-done"), "Even the sale peak keeps only about <code>14</code> entries."),
                    show(3, { 2: "out" }, s("512, full", "is-out"), "A forged SYN is never completed and stays <code>63 s</code>. Nine per second are already too many."),
                    show(4, { 3: "out" }, s("512, full", "is-out"), "At <code>4,000</code> per second no sensible queue is long enough."),
                    show(4, { 3: "act" }, s("512 + none for cookies", "is-act"), "Beyond the limit the server sends cookies and stores nothing for them."),
                    show(4, { 0: "done", 1: "done", 2: "out", 3: "out" }, s("real visitors still get in", "is-done"), "<b>Conclusion.</b> A queue full of entries that never finish is a flood. Cookies, not a longer queue, keep the site open."),
                ];
            },
        };

        VIZ["t57-q-retry"] = {
            title: "Why the connection took three seconds",
            legend: [["lg-act", "this step"], ["lg-out", "dropped"], ["lg-done", "connected"]],
            build() {
                return lanesFrames(["Laptop", "Web server"], [
                    { state: { "Web server": "queue full" }, note: "The accept queue on port 8082 is full." },
                    { from: "Laptop", to: "Web server", t: "SYN", lost: true, time: "0 s", state: { Laptop: "SYN-SENT" }, note: "The first SYN is dropped. <code>ListenOverflows</code> is 1." },
                    { from: "Laptop", to: "Web server", t: "SYN again", lost: true, time: "1 s", note: "One second later the client resends. Dropped again." },
                    { from: "Laptop", to: "Web server", t: "SYN again", lost: true, time: "2 s", note: "The third SYN is dropped too. The counter is 3." },
                    { at: "Web server", t: "clients leave", k: "cmp", keep: true, time: "2.5 s", state: { "Web server": "queue empty" }, note: "The waiting clients leave. There is room now." },
                    { from: "Laptop", to: "Web server", t: "SYN again", time: "3 s", note: "The fourth SYN finds room." },
                    { from: "Web server", to: "Laptop", t: "SYN-ACK", state: { Laptop: "ESTAB" }, note: "The answer arrives one round trip later. The laptop is connected after 3.08 seconds." },
                    { from: "Laptop", to: "Web server", t: "ACK", note: "The final ACK puts the connection in the accept queue." },
                    { hl: { Laptop: "done", "Web server": "done" }, note: "<b>Conclusion.</b> The delay was three dropped SYNs, not a slow network." },
                ]);
            },
        };

        VIZ["t57-q-idle"] = {
            title: "A forgotten connection, and the same one with keepalive",
            legend: [["lg-act", "traffic"], ["lg-out", "dropped or gone"], ["lg-done", "healthy"]],
            options: [{ value: "none", label: "No keepalive" }, { value: "ka", label: "With keepalive" }],
            build(opt = "none") {
                const net = {
                    W: 680, H: 190,
                    nodes: {
                        pc: { x: 90, y: 80, t: "Screen", type: "host" },
                        r: { x: 340, y: 80, t: "Router", type: "router" },
                        web: { x: 590, y: 80, t: "Web server", type: "server" },
                    },
                    links: [["pc", "r"], ["r", "web"]],
                };
                const start = { n: { pc: "act", web: "act" }, l: { "pc-r": "act", "r-web": "act" }, s: { pc: "ESTAB", r: "entry: 20 s left", web: "ESTAB" }, pk: { on: "pc-r", t: "data" }, note: "The connection is open and the router holds an entry for it." };
                if (opt === "ka") {
                    return topoFrames(net, [
                        start,
                        { s: { pc: "ESTAB", r: "entry: 15 s left", web: "ESTAB" }, note: "Nothing to say. The router's timer counts down." },
                        { n: { pc: "act" }, l: { "pc-r": "act" }, s: { pc: "ESTAB", r: "entry: 20 s again", web: "ESTAB" }, pk: { on: "pc-r", t: "probe", k: "act" }, note: "After 5 quiet seconds the screen sends a keepalive probe. The entry is refreshed." },
                        { n: { web: "act" }, l: { "r-web": "act", "pc-r": "act" }, s: { pc: "ESTAB", r: "entry: 20 s", web: "ESTAB" }, pk: { on: "r-web", f: 0.5, t: "answer" }, note: "The server answers, so the screen knows the peer is alive." },
                        { n: { web: "act" }, l: { "r-web": "act" }, s: { pc: "ESTAB", r: "entry: 18 s", web: "ESTAB" }, pk: { on: "r-web", f: 0.6, t: "booking" }, note: "Much later the server has an update." },
                        { n: { pc: "done", web: "done", r: "done" }, l: { "pc-r": "done", "r-web": "done" }, s: { pc: "has update", r: "entry kept", web: "ESTAB" }, pk: { at: "pc", t: "booking", k: "done" }, note: "<b>Conclusion.</b> Probes more frequent than the idle limit keep the path open." },
                    ]);
                }
                return topoFrames(net, [
                    start,
                    { s: { pc: "ESTAB", r: "entry: 5 s left", web: "ESTAB" }, note: "Both ends stay silent. Silence costs nothing and tells nothing." },
                    { n: { r: "out" }, s: { pc: "ESTAB", r: "entry deleted", web: "ESTAB" }, note: "After 20 quiet seconds the router deletes the entry. Neither end is told." },
                    { n: { web: "act", r: "out" }, l: { "r-web": "act" }, s: { pc: "ESTAB", r: "no entry", web: "Send-Q 21" }, pk: { on: "r-web", f: 0.5, t: "booking" }, note: "The server sends a 21 byte update." },
                    { n: { r: "out" }, l: { "r-web": "out" }, s: { pc: "waiting", r: "dropped", web: "Send-Q 21" }, pk: { at: "r", t: "booking", k: "out" }, note: "The router sees new traffic from outside and drops it." },
                    { n: { web: "cmp", r: "out" }, l: { "r-web": "out" }, s: { pc: "waiting", r: "dropped", web: "resending" }, pk: { on: "r-web", f: 0.5, t: "again", k: "out" }, note: "The server resends with growing gaps, and each copy is dropped." },
                    { n: { pc: "out", web: "out" }, s: { pc: "ESTAB, silent", r: "no entry", web: "ESTAB, stuck" }, note: "<b>Conclusion.</b> Both ends say ESTAB, yet nothing can get through." },
                ]);
            },
        };
    }

    /* ---- 58. QUIC: A Transport Built on UDP */
    {
        VIZ["t58-handshake"] = {
            title: "One QUIC fetch of /bikes.json, datagram by datagram",
            legend: [["lg-act", "this datagram"], ["lg-done", "complete"]],
            build() {
                const C = "Laptop", S = "Server";
                return lanesFrames([{ id: C, t: "Asha's laptop" }, { id: S, t: "HTTP/3 server" }], [
                    { state: { [C]: "no connection", [S]: "UDP 443" }, note: "A new connection. The round trip is about <code>24 ms</code>." },
                    { from: C, to: S, t: "Initial: ClientHello (1200 B)", time: "0 ms", state: { [C]: "waiting" }, note: "The TLS <code>ClientHello</code> travels in the first packet, padded to <code>1200</code> bytes." },
                    { from: S, to: C, t: "Initial + Handshake (1252 B)", time: "24 ms", state: { [S]: "handshaking" }, note: "<code>ServerHello</code>, then the first part of the certificate flight." },
                    { from: S, to: C, t: "Handshake + 1-RTT (541 B)", note: "The rest of the flight, and five spare connection IDs from the server." },
                    { from: S, to: C, t: "1-RTT: stream 3 (41 B)", note: "The server opens its HTTP/3 control stream." },
                    { from: C, to: S, t: "Finished + GET (1200 B)", time: "27 ms", state: { [C]: "request sent" }, note: "Three packets in one datagram: the handshake ends and <code>GET /bikes.json</code> leaves on stream 0." },
                    { from: C, to: S, t: "PING + PADDING (1406 B)", note: "A probe to learn whether the path carries larger datagrams." },
                    { from: S, to: C, t: "HANDSHAKE_DONE (247 B)", time: "51 ms", state: { [S]: "confirmed", [C]: "confirmed" }, note: "The server confirms, acknowledges and sends a ticket for next time." },
                    { from: S, to: C, t: "stream 0: reply (394 B)", time: "51 ms", state: { [C]: "has the file" }, note: "The response: <code>356</code> bytes of stream data with <code>FIN</code>." },
                    { from: C, to: S, t: "CONNECTION_CLOSE (26 B)", state: { [C]: "closed", [S]: "draining" }, note: "Error <code>0x100</code> is HTTP/3 for no error." },
                    { hl: { [C]: "done", [S]: "done" }, note: "<b>Conclusion.</b> The request left after one round trip. The reply came after two." },
                ]);
            },
        };

        VIZ["t58-q-rtt"] = {
            title: "Round trips before the first byte, at 80 ms each",
            legend: [["lg-act", "this message"], ["lg-done", "complete"]],
            options: [{ value: "tcp", label: "TCP + TLS 1.3" }, { value: "quic", label: "QUIC" }],
            build(opt = "tcp") {
                const C = "Phone", S = "Server";
                const head = { note: "Dora's phone starts a new connection. One round trip is <code>80 ms</code>." };
                const steps = opt === "tcp" ? [
                    { from: C, to: S, t: "SYN", time: "0 ms", note: "TCP asks to connect." },
                    { from: S, to: C, t: "SYN-ACK", time: "80 ms", note: "Round trip 1 is over." },
                    { from: C, to: S, t: "ClientHello", time: "80 ms", note: "Now TLS can start." },
                    { from: S, to: C, t: "ServerHello … Finished", time: "160 ms", note: "Round trip 2 is over." },
                    { from: C, to: S, t: "Finished + GET", time: "160 ms", note: "The request can finally leave." },
                    { from: S, to: C, t: "reply", time: "240 ms", k: "done", keep: true, note: "<b>Conclusion.</b> Three round trips: <code>240 ms</code>." },
                ] : [
                    { from: C, to: S, t: "Initial: ClientHello", time: "0 ms", note: "Transport and TLS start together." },
                    { from: S, to: C, t: "ServerHello … Finished", time: "80 ms", note: "Round trip 1 is over." },
                    { from: C, to: S, t: "Finished + GET", time: "80 ms", note: "The request leaves with the last handshake message." },
                    { from: S, to: C, t: "reply", time: "160 ms", k: "done", keep: true, note: "Round trip 2 brings the first byte of the reply." },
                    { hl: { [C]: "done", [S]: "done" }, note: "<b>Conclusion.</b> Two round trips: <code>160 ms</code>, one less than TCP." },
                ];
                return lanesFrames([C, S], [head, ...steps]);
            },
        };

        VIZ["t58-q-hol"] = {
            title: "Packet 2 is lost: what reaches the browser?",
            legend: [["lg-act", "just arrived"], ["lg-done", "delivered"], ["lg-cmp", "waiting"], ["lg-out", "lost"]],
            options: [{ value: "tcp", label: "HTTP/2 over TCP" }, { value: "quic", label: "HTTP/3 over QUIC" }],
            build(opt = "tcp") {
                const q = opt === "quic";
                const names = ["A1", "B1", "C1", "A2", "B2", "C2"];
                const show = (st, note) => ({
                    stage: stackHTML(
                        rowHTML("Wire", names.map((n, i) => ({ t: `${i + 1}: ${n}`, c: st[i] ? "is-" + st[i] : "is-ghost" }))),
                        sideHTML(...["A", "B", "C"].map((f) => panesHTML([{ title: "File " + f, empty: "nothing", items: names.map((n, i) => ({ n, s: st[i] })).filter((x) => x.n[0] === f && x.s && x.s !== "out").map((x) => ({ text: x.n + (x.s === "cmp" ? " waits" : " usable"), cls: "is-" + x.s })) }])))
                    ),
                    note,
                });
                const w = q ? "done" : "cmp";
                return [
                    show([], "Six packets leave, two for each file."),
                    show(["done"], "Packet 1 arrives. <code>A1</code> is delivered."),
                    show(["done", "out"], "Packet 2 is lost. <code>B1</code> is missing."),
                    show(["done", "out", w], q ? "<code>C1</code> is in another stream, so it is delivered." : "<code>C1</code> is behind the gap in the byte stream, so it waits."),
                    show(["done", "out", w, w], q ? "<code>A2</code> arrives. File A is complete." : "<code>A2</code> waits too."),
                    show(["done", "out", w, w, "cmp"], q ? "<code>B2</code> waits for <code>B1</code>: same stream." : "<code>B2</code> waits."),
                    show(["done", "out", w, w, "cmp", w], q ? "<code>C2</code> arrives. File C is complete." : "<code>C2</code> waits. Five packets arrived, one is usable."),
                    show(["done", "done", "done", "done", "done", "done"], q ? "<b>Conclusion.</b> <code>B1</code> comes again in packet 7. Only file B had to wait." : "<b>Conclusion.</b> The resend fills the gap. All three files had to wait."),
                ];
            },
        };

        VIZ["t58-q-flow"] = {
            title: "A 64K window: send, stop, wait for credit",
            legend: [["lg-act", "sending now"], ["lg-cmp", "waiting"], ["lg-done", "complete"]],
            build() {
                const at = (rtt, state, note) => ({
                    stage: stackHTML(
                        sideHTML(tableHTML("After this round trip", ["Round trips", "Bytes received", "Time floor"], [[String(rtt), (rtt * 65536).toLocaleString("en-US"), (rtt * 24).toLocaleString("en-US") + " ms"]], { 0: state })),
                        plotHTML({ W: 640, H: 210, xmax: 80, ymax: 6, xt: [0, 20, 40, 60, 80], yt: [0, 3, 5], xl: "round trips", yl: "MB", lines: [[5.24, "file: 5,242,880 B", "out"]], series: [{ pts: [[0, 0], [rtt, rtt * 0.065536]], k: state === "done" ? "done" : "act" }] })
                    ),
                    note,
                });
                return [
                    at(0, "cmp", "The client grants <code>65,536</code> bytes of credit."),
                    at(1, "act", "One window arrives. The sender must stop until new credit comes."),
                    at(2, "act", "Each round trip brings one more window: <code>131,072</code> bytes."),
                    at(20, "act", "After 20 round trips only about 1.3 MB is here."),
                    at(40, "act", "Half way. At least <code>960 ms</code> have passed."),
                    at(60, "act", "Three quarters. The line is idle for most of every round trip."),
                    at(80, "done", "<b>Conclusion.</b> <code>80</code> windows need at least <code>1.92 s</code>. A window of 300,000 bytes or more would fill the line."),
                ];
            },
        };

        VIZ["t58-q-mtu"] = {
            title: "Which sizes get through a path that carries 1220 bytes",
            legend: [["lg-act", "on the way"], ["lg-done", "gets through"], ["lg-out", "dropped"]],
            build() {
                const net = {
                    W: 680, H: 150,
                    nodes: {
                        pc: { x: 80, y: 70, t: "Laptop", s: "192.168.10.37", type: "host" },
                        r: { x: 340, y: 70, t: "Path", type: "router" },
                        s: { x: 600, y: 70, t: "Server", s: "203.0.113.30", type: "server" },
                    },
                    links: [["pc", "r", "MTU 1500"], ["r", "s", "MTU 1220"]],
                };
                return topoFrames(net, [
                    { n: { pc: "act" }, note: "One link on the path now carries IP packets of at most <code>1220</code> bytes." },
                    { n: { pc: "act" }, l: { "pc-r": "act" }, pk: { on: "pc-r", t: "ping 1200 B" }, note: "A ping with 1172 bytes of data makes a <code>1200</code>-byte packet." },
                    { n: { s: "done" }, l: { "r-s": "done" }, pk: { at: "s", t: "1200 B", k: "done" }, note: "It fits, and the answer comes back." },
                    { n: { pc: "act" }, l: { "pc-r": "act" }, pk: { on: "pc-r", t: "Initial 1228 B" }, note: "A QUIC Initial is a <code>1228</code>-byte IP packet." },
                    { n: { r: "out" }, l: { "r-s": "out" }, pk: { at: "r", t: "dropped", k: "out" }, note: "It is 8 bytes too large and vanishes without any error message." },
                    { n: { pc: "cmp", r: "out" }, l: { "r-s": "out" }, pk: { at: "pc", t: "retry 1, 3, 4 s", k: "cmp" }, note: "The client repeats the same size. It may not go below 1200 bytes of UDP payload." },
                    { n: { pc: "out", r: "out" }, l: { "r-s": "out" }, s: { pc: "handshake timeout" }, note: "<b>Conclusion.</b> QUIC cannot run here until the path carries at least <code>1228</code> bytes." },
                ]);
            },
        };
    }

    /* ---- 59. QUIC in Operation and Other Transports */
    {
        VIZ["t59-migration"] = {
            title: "Dora's phone leaves the Wi-Fi, the connection stays",
            legend: [["lg-act", "moving now"], ["lg-done", "confirmed"], ["lg-out", "gone"]],
            build() {
                const net = {
                    W: 680, H: 270,
                    nodes: {
                        phone: { x: 70, y: 135, t: "Phone", s: "Dora", type: "host" },
                        wifi: { x: 250, y: 55, t: "Wi-Fi", s: "198.51.100.7", type: "router" },
                        mob: { x: 250, y: 215, t: "Mobile", s: "198.51.100.150", type: "cloud" },
                        lb: { x: 440, y: 135, t: "Balancer", s: "203.0.113.10", type: "switch" },
                        web: { x: 610, y: 135, t: "web2", s: "10.20.1.12", type: "server" },
                    },
                    links: [["phone", "wifi"], ["phone", "mob"], ["wifi", "lb"], ["mob", "lb"], ["lb", "web"]],
                };
                return topoFrames(net, [
                    { n: { phone: "act" }, note: "Dora books from her phone over HTTP/3. Two networks are in reach." },
                    { l: { "phone-wifi": "act", "wifi-lb": "act", "lb-web": "act" }, n: { web: "act" }, pk: { on: "wifi-lb", t: "ID a1" }, note: "Her packets carry connection ID <code>a1</code>. It names server 2, so the balancer picks web2." },
                    { l: { "phone-wifi": "out", "wifi-lb": "out" }, n: { wifi: "out" }, note: "Dora walks out of the shop. The Wi-Fi is gone." },
                    { n: { phone: "act", mob: "act" }, l: { "phone-mob": "act" }, hide: ["wifi"], pk: { on: "phone-mob", t: "ID b7" }, note: "The phone sends over mobile data with a fresh ID, <code>b7</code>, which web2 gave it earlier." },
                    { n: { lb: "act" }, l: { "mob-lb": "act" }, hide: ["wifi"], pk: { on: "mob-lb", t: "ID b7" }, note: "The source address is new. The balancer ignores that and reads the ID: server 2 again." },
                    { n: { web: "act" }, l: { "mob-lb": "act", "lb-web": "act" }, hide: ["wifi"], pk: { at: "web", t: "ID b7" }, note: "web2 finds the connection. The address is not yet trusted, so it sends only a little there." },
                    { l: { "mob-lb": "act", "lb-web": "act", "phone-mob": "act" }, hide: ["wifi"], pk: { on: "mob-lb", f: 0.55, t: "CHALLENGE" }, note: "web2 sends <code>PATH_CHALLENGE</code> with 8 random bytes to the new address." },
                    { l: { "mob-lb": "act", "lb-web": "act", "phone-mob": "act" }, hide: ["wifi"], pk: { on: "phone-mob", t: "RESPONSE" }, note: "The phone echoes them in <code>PATH_RESPONSE</code>. Only the real receiver could." },
                    { n: { web: "done", mob: "done" }, l: { "phone-mob": "done", "mob-lb": "done", "lb-web": "done" }, hide: ["wifi"], note: "The path is validated. web2 restarts its congestion window for the new path." },
                    { n: { phone: "done", web: "done" }, l: { "phone-mob": "done", "mob-lb": "done", "lb-web": "done" }, hide: ["wifi"], pk: { at: "phone", t: "booked", k: "done" }, note: "<b>Conclusion.</b> The addresses changed, the connection ID route did not, and no new handshake was needed." },
                ]);
            },
        };

        VIZ["t59-q-replay"] = {
            title: "A recorded first flight is sent again",
            legend: [["lg-act", "this step"], ["lg-out", "harmful or refused"], ["lg-done", "complete"]],
            options: [{ value: "all", label: "Accept every early request" }, { value: "safe", label: "Reads only" }],
            build(opt = "all") {
                const actors = ["Client", "Attacker", "Server"];
                const first = [
                    { note: "The customer returns with a ticket and wants to book." },
                    { from: "Client", to: "Server", t: "early: POST booking", note: "The booking leaves in the first flight." },
                    { at: "Attacker", t: "records it", k: "out", keep: true, note: "Someone on the path keeps a copy of the bytes." },
                ];
                return lanesFrames(actors, first.concat(opt === "all" ? [
                    { at: "Server", t: "books once", note: "The server accepts the early data and books." },
                    { from: "Attacker", to: "Server", t: "same bytes again", k: "out", keep: true, note: "The attacker sends the copy. The ticket is still valid." },
                    { at: "Server", t: "books again", k: "out", keep: true, note: "The server cannot know it is a copy. It books a second time." },
                    { hl: { Server: "out" }, note: "<b>Conclusion.</b> Encryption hid the booking but did not stop it running twice." },
                ] : [
                    { from: "Server", to: "Client", t: "425 Too Early", k: "out", note: "The server refuses to run a booking from early data." },
                    { from: "Attacker", to: "Server", t: "same bytes again", k: "out", keep: true, note: "The copy gets the same refusal. The attacker cannot finish a handshake." },
                    { from: "Client", to: "Server", t: "after handshake: POST", note: "The real client repeats the booking after the handshake." },
                    { at: "Server", t: "books once", k: "done", keep: true, note: "One booking is made." },
                    { hl: { Server: "done" }, note: "<b>Conclusion.</b> One round trip buys protection against replay." },
                ]));
            },
        };

        VIZ["t59-q-limit"] = {
            title: "A 4,800-byte flight against the three-times limit",
            legend: [["lg-act", "this step"], ["lg-cmp", "waiting"], ["lg-done", "complete"]],
            options: [{ value: "one", label: "Client sends 1200 B" }, { value: "two", label: "Client sends 2400 B" }],
            build(opt = "one") {
                const actors = ["Client", "Server"];
                if (opt === "two") {
                    return lanesFrames(actors, [
                        { note: "The server needs to send <code>4800</code> bytes." },
                        { from: "Client", to: "Server", t: "datagram 1, 1200 B", note: "The first half of a large ClientHello." },
                        { from: "Client", to: "Server", t: "datagram 2, 1200 B", note: "Now the server has received <code>2400</code> bytes." },
                        { at: "Server", t: "may send 7200", note: "Three times <code>2400</code> is <code>7200</code>." },
                        { from: "Server", to: "Client", t: "all 4800 B", k: "done", keep: true, note: "The whole flight goes at once." },
                        { hl: { Client: "done", Server: "done" }, note: "<b>Conclusion.</b> No extra round trip." },
                    ]);
                }
                return lanesFrames(actors, [
                    { note: "The server needs to send <code>4800</code> bytes." },
                    { from: "Client", to: "Server", t: "Initial, 1200 B", time: "0 ms", note: "The server has received <code>1200</code> bytes." },
                    { at: "Server", t: "may send 3600", note: "Three times <code>1200</code> is <code>3600</code>." },
                    { from: "Server", to: "Client", t: "3600 B", time: "12 ms", note: "The server sends up to the limit." },
                    { at: "Server", t: "waits: 1200 B left", k: "cmp", keep: true, note: "The rest must wait." },
                    { from: "Client", to: "Server", t: "Handshake ACK", time: "24 ms", note: "The reply proves the address. The limit ends." },
                    { from: "Server", to: "Client", t: "last 1200 B", k: "done", keep: true, time: "36 ms", note: "The rest arrives at about 48 ms instead of 24 ms." },
                    { hl: { Client: "done", Server: "done" }, note: "<b>Conclusion.</b> The large chain cost one extra round trip of about 24 ms." },
                ]);
            },
        };

        VIZ["t59-q-blocked"] = {
            title: "UDP 443 is dropped on the way",
            legend: [["lg-act", "this step"], ["lg-out", "lost"], ["lg-done", "works"]],
            build() {
                return lanesFrames(["Client", "Firewall", "Server"], [
                    { note: "The client knows the site offers HTTP/3 and tries QUIC." },
                    { from: "Client", to: "Firewall", t: "Initial 1200 B", lost: true, time: "0 s", note: "The first <code>Initial</code> is dropped." },
                    { at: "Client", t: "waits 1 s", k: "cmp", keep: true, note: "No reply. The probe timer is about 1 s." },
                    { from: "Client", to: "Firewall", t: "Initial again", lost: true, time: "1 s", note: "The repeat is dropped too." },
                    { at: "Client", t: "waits 2 s", k: "cmp", keep: true, note: "The wait doubles." },
                    { from: "Client", to: "Firewall", t: "Initial again", lost: true, time: "3 s", note: "Third try, same result." },
                    { from: "Client", to: "Server", t: "TCP 443 + TLS", note: "The client uses TCP, which the firewall allows." },
                    { from: "Server", to: "Client", t: "page, HTTP/2", k: "done", keep: true, note: "The page arrives over HTTP/2." },
                    { hl: { Client: "done" }, note: "<b>Conclusion.</b> The fallback hides the block. Only a capture or the protocol version shows it." },
                ]);
            },
        };
    }

    /* ---- 60. Network Performance: The Maths of Speed */
    {
        VIZ["t60-window"] = {
            title: "One window per round trip",
            legend: [["lg-act", "on the way now"], ["lg-cmp", "waiting"], ["lg-done", "complete"]],
            options: [{ value: "small", label: "65,535 byte window" }, { value: "big", label: "1.3 MB window" }],
            build(opt = "small") {
                const actors = ["Server", "Laptop"];
                const small = opt === "small";
                const size = small ? "65,535 B" : "1.3 MB";
                const data = (t, time, note) => ({ from: "Server", to: "Laptop", t, time, note });
                const ack = (time, note) => ({ from: "Laptop", to: "Server", t: "ACKs", time, note });
                return lanesFrames(actors, [
                    { state: { Server: "has data" }, note: `The path has <code>100</code> Mbit/s and a <code>104</code> ms round trip. The window is <code>${size}</code>.` },
                    data(`window 1: ${size}`, "0 ms", small ? "The server pushes out its whole window in about <code>5</code> ms." : "The server needs about <code>104</code> ms to push out this window."),
                    { at: "Server", t: small ? "window used up: waits" : "still sending", k: small ? "cmp" : "act", keep: true, note: small ? "It may send nothing more. The line stands idle for almost the whole round trip." : "Sending takes as long as the round trip, so there is no gap to wait in." },
                    ack("104 ms", "The first acknowledgements arrive after one round trip."),
                    data(`window 2: ${size}`, "104 ms", "The acknowledgements let the next window go."),
                    ack("208 ms", "Another round trip passes."),
                    data(`window 3: ${size}`, "208 ms", small ? "Three windows: under <code>200</code> kB sent in three turns." : "The data flows without a break."),
                    { hl: { Server: "done", Laptop: "done" }, note: small ? "<b>Conclusion.</b> <code>65,535 × 8 ÷ 0.104</code> = <code>5.0</code> Mbit/s on a <code>100</code> Mbit/s line." : "<b>Conclusion.</b> A window the size of the bandwidth-delay product can keep the line full." },
                ]);
            },
        };

        VIZ["t60-q-restore"] = {
            title: "Restoring 750 MB: line rate against window limit",
            legend: [["lg-act", "old tool, 5.04 Mbit/s"], ["lg-cmp", "a full line, 100 Mbit/s"]],
            build() {
                const graph = (n) => {
                    const t = [0, 60, 300, 600, 900, 1190].slice(0, n);
                    return plotHTML({ xmax: 1200, ymax: 750, xt: [0, 300, 600, 900, [1200, "1200"]], yt: [0, 375, 750], xl: "seconds", yl: "MB done",
                        series: [{ pts: t.map((s) => [s, Math.min(750, s * 12.5)]), k: "cmp", dash: true }, { pts: t.map((s) => [s, Math.min(750, s * 0.630)]), k: "act" }],
                        dots: n > 1 ? [[60, 750, "cmp", "60 s"]] : [] });
                };
                return [
                    { stage: graph(1), note: "The archive is <code>750</code> MB. Both curves start at zero." },
                    { stage: graph(2), note: "At line rate it would be done in <code>60</code> s. The old tool has moved about <code>38</code> MB." },
                    { stage: graph(3), note: "After <code>5</code> minutes the old tool has about <code>189</code> MB." },
                    { stage: graph(4), note: "After <code>10</code> minutes it is at about <code>378</code> MB, half way." },
                    { stage: graph(5), note: "After <code>15</code> minutes: about <code>567</code> MB." },
                    { stage: graph(6), note: "<b>Conclusion.</b> It finishes after about <code>1,190</code> s. The window, not the line, set the time." },
                ];
            },
        };

        VIZ["t60-q-booking"] = {
            title: "Three requests at 104 ms",
            legend: [["lg-act", "this step"], ["lg-done", "complete"]],
            options: [{ value: "new", label: "New connection each time" }, { value: "keep", label: "One open connection" }],
            build(opt = "new") {
                const keep = opt === "keep";
                const steps = [{ state: { Phone: "0 ms" }, note: "Dora's phone has the address already. Each arrow stands for one round trip of <code>104</code> ms." }];
                let ms = 0;
                const trip = (t, note) => {
                    ms += 104;
                    steps.push({ from: "Phone", to: "Website", t, note: `${note} Time so far: <code>${ms}</code> ms.`, state: { Phone: `${ms} ms` } });
                };
                [1, 2, 3].forEach((n) => {
                    if (!keep || n === 1) {
                        trip(`TCP handshake ${n}`, "One round trip to connect.");
                        trip(`TLS handshake ${n}`, "One round trip for TLS 1.3.");
                    }
                    trip(`request ${n}`, `Request <code>${n}</code> and its answer.`);
                });
                steps.push({ hl: { Phone: "done", Website: "done" }, note: keep ? "<b>Conclusion.</b> Five round trips, <code>520</code> ms." : "<b>Conclusion.</b> Nine round trips, <code>936</code> ms." });
                return lanesFrames(["Phone", "Website"], steps, { step: 30 });
            },
        };

        VIZ["t60-q-loss"] = {
            title: "Finding the ceiling that binds",
            legend: [["lg-act", "checked now"], ["lg-out", "the limit"], ["lg-done", "has room"]],
            build() {
                const show = (rows, marks) => tableHTML("Far server, RTT 104 ms", ["Check", "Result"], rows, marks);
                const a = ["speed test, near server", "93 Mbit/s"], b = ["far download, 1 flow", "1.36 Mbit/s"], c = ["ping loss", "1%"],
                    d = ["Mathis sum", "1.36 Mbit/s"], e = ["far download, 8 flows", "12.7 Mbit/s"], f = ["at 0.01% loss (sum)", "13.6 Mbit/s"];
                return [
                    { stage: show([a], { 0: "act" }), note: "The speed test reaches <code>93</code> Mbit/s, but only to a nearby server." },
                    { stage: show([a, b], { 1: "out" }), note: "The far download gets <code>1.36</code> Mbit/s." },
                    { stage: show([a, b, c], { 2: "act" }), note: "<code>ping</code> shows <code>1%</code> loss on the far path." },
                    { stage: show([a, b, c, d], { 1: "out", 3: "out" }), note: "The loss formula gives the same speed as the download." },
                    { stage: show([a, b, c, d, e], { 4: "done" }), note: "Eight flows move much more, so the pipe is not full." },
                    { stage: show([a, b, c, d, e, f], { 2: "out", 5: "done" }), note: "<b>Conclusion.</b> Fix the loss: one flow would gain about ten times." },
                ];
            },
        };
    }

    /* ---- 61. DNS Resolution in Depth */
    {
        VIZ["t61-cold-walk"] = {
            title: "A resolver with an empty cache finds www",
            legend: [["lg-act", "sent now"], ["lg-done", "answered"], ["lg-idle", "earlier"]],
            build() {
                const actors = [{ id: "L", t: "Laptop" }, { id: "R", t: "Resolver", s: "empty" }, { id: "O", t: "Root", s: ".201" }, { id: "T", t: ".example", s: ".202" }, { id: "N", t: "ns1", s: ".53" }];
                return lanesFrames(actors, [
                    { note: "The resolver was just restarted. It knows only its root hints. The laptop's query goes through the shop router, not shown." },
                    { from: "L", to: "R", t: "www A?", state: { R: "working" }, note: "The laptop asks for <code>www.lanterncycles.example</code> with RD set." },
                    { from: "R", to: "O", t: "NS? .", note: "Priming: ask a hinted address for the current root server list." },
                    { from: "R", to: "O", t: "NS? example.", note: "Minimised question: the root hears only <code>example.</code>" },
                    { from: "O", to: "R", t: "root NS list", k: "done", state: { R: "has root" }, note: "Priming answer, authoritative: <code>a.root-servers.example</code>." },
                    { from: "O", to: "R", t: "referral", k: "done", state: { R: "has .example" }, note: "A referral: NS records for <code>example</code> and glue. 250 bytes." },
                    { from: "R", to: "T", t: "NS? lanterncycles", note: "One label more, sent to the <code>.example</code> server." },
                    { from: "T", to: "R", t: "referral+glue", k: "done", state: { R: "has zone NS" }, note: "Names of <code>ns1</code> and <code>ns2</code> with their addresses. 297 bytes." },
                    { from: "R", to: "N", t: "www A?", note: "Only the zone's own server hears the full name and the real type." },
                    { from: "N", to: "R", t: "203.0.113.10", k: "done", state: { R: "has answer" }, note: "An authoritative answer with TTL <code>300</code>." },
                    { at: "R", t: "checks DNSSEC", note: "It also fetched the zones' signing keys to check the signatures." },
                    { from: "R", to: "L", t: "203.0.113.10", k: "done", hl: { L: "done" }, note: "The laptop gets one final answer." },
                    { hl: { R: "done" }, state: { R: "warm cache" }, note: "<b>Conclusion.</b> The next name in this zone needs one query: the root and TLD steps are cached." },
                ]);
            },
        };

        VIZ["t61-q-header"] = {
            title: "Reading flags 0x8703 bit by bit",
            legend: [["lg-act", "read now"], ["lg-done", "read"]],
            build() {
                const rows = [[["QR", 1], ["Opcode", 4], ["AA", 1], ["TC", 1], ["RD", 1], ["RA", 1], ["Z", 1], ["AD", 1], ["CD", 1], ["RCODE", 4]]];
                const values = {}, marks = {};
                const show = () => fieldsHTML(rows, { bits: 16, values, marks });
                const frames = [{ stage: show(), note: "<code>0x8703</code> is <code>1000 0111 0000 0011</code>. Lay the bits over the fields." }];
                [[["QR"], ["1"], "A response."], [["Opcode"], ["0000"], "A normal query."], [["AA"], ["1"], "The server owns the zone."],
                    [["TC"], ["1"], "Truncated: the reply did not fit."], [["RD"], ["1"], "The client's recursion wish, copied back."],
                    [["RA", "Z", "AD", "CD"], ["0", "0", "0", "0"], "No recursion offered, and no DNSSEC bits."], [["RCODE"], ["0011"], "Code <code>3</code> is NXDOMAIN."]].forEach(([names, vals, note]) => {
                    Object.keys(marks).forEach((k) => (marks[k] = "done"));
                    names.forEach((n, i) => { values[n] = vals[i]; marks[n] = "act"; });
                    frames.push({ stage: show(), note });
                });
                marks.RCODE = "done";
                frames.push({ stage: show(), note: "<b>Conclusion.</b> A cut NXDOMAIN from the zone's server: ask again over TCP." });
                return frames;
            },
        };

        VIZ["t61-q-tcp"] = {
            title: "The retry over TCP never gets through",
            legend: [["lg-act", "sent now"], ["lg-out", "dropped"]],
            build() {
                const actors = [{ id: "L", t: "Laptop" }, { id: "F", t: "Router", s: "new filter" }, { id: "N", t: "ns1", s: "203.0.113.53" }];
                return lanesFrames(actors, [
                    { note: "The router now has a filter between the laptop and <code>ns1</code>." },
                    { from: "L", to: "F", t: "UDP query", note: "The query goes out over UDP." },
                    { from: "F", to: "N", t: "UDP query", note: "UDP port 53 passes." },
                    { from: "N", to: "F", t: "TC set", note: "The answer is too big for 512 bytes, so TC is set." },
                    { from: "F", to: "L", t: "TC set", note: "The truncated reply arrives." },
                    { from: "L", to: "F", t: "TCP SYN", lost: true, note: "The laptop switches to TCP. The filter drops the SYN." },
                    { from: "L", to: "F", t: "SYN again", lost: true, note: "The SYN is resent. Again no SYN-ACK and no reset." },
                    { at: "L", t: "gives up", k: "out", hl: { L: "out" }, note: "<code>dig</code> reports a timeout." },
                    { hl: { F: "out", N: "done" }, note: "<b>Conclusion.</b> The server is healthy. The filter must allow TCP port 53 too." },
                ]);
            },
        };

        VIZ["t61-q-ndots"] = {
            title: "ndots:5 tries the suffixes first",
            legend: [["lg-act", "asked now"], ["lg-out", "no such name"], ["lg-done", "answer"]],
            options: [{ value: "plain", label: "Name without a dot at the end" }, { value: "dot", label: "Trailing dot" }],
            build(opt = "plain") {
                const actors = [{ id: "L", t: "Laptop" }, { id: "R", t: "192.168.10.1" }];
                const miss = (suffix, n) => [
                    { from: "L", to: "R", t: "api...example." + suffix, note: `Question ${n}: the name with <code>${suffix}</code> added.` },
                    { from: "R", to: "L", t: "NXDOMAIN", k: "out", note: "No such name." },
                ];
                const tail = [
                    { from: "L", to: "R", t: "api.lanterncycles.example.", note: "The name as written." },
                    { from: "R", to: "L", t: "203.0.113.20", k: "done", note: "The address arrives." },
                ];
                const end = opt === "dot" ? "<b>Conclusion.</b> One question: the trailing dot switches the search list off." : "<b>Conclusion.</b> Three questions for one address, and two were wasted.";
                return lanesFrames(actors, [
                    { note: opt === "dot" ? "The program asks for a name that ends with a dot." : "The name has 2 dots, fewer than <code>ndots:5</code>." },
                    ...(opt === "dot" ? [] : [...miss("bookings.home.arpa", 1), ...miss("home.arpa", 2)]),
                    ...(opt === "dot" ? [{ at: "L", t: "sees the final dot", k: "act", note: "The dot means the name is complete, so no suffix is tried." }] : []),
                    ...tail,
                    ...(opt === "dot" ? [{ at: "L", t: "has the address", k: "done", note: "The program can connect now." }] : []),
                    { hl: { L: "done" }, note: end },
                ]);
            },
        };

        VIZ["t61-q-stale"] = {
            title: "What the cache can still answer",
            legend: [["lg-done", "answered"], ["lg-cmp", "stale"], ["lg-out", "SERVFAIL"]],
            options: [{ value: "off", label: "Without serve-stale" }, { value: "on", label: "With serve-stale" }],
            build(opt = "off") {
                const on = opt === "on";
                const gone = on ? "stale, TTL 30" : "SERVFAIL";
                const k = on ? "cmp" : "out";
                const show = (time, rows, marks) => stackHTML(rowHTML("Time", [{ t: time, c: "is-act" }]), tableHTML("Client gets", ["Name", "Answer"], rows, marks));
                return [
                    { stage: show("13:59:45", [["www", "cached"], ["api", "cached"], ["h3", "not cached"]], {}), note: "Two names are in the cache. <code>h3</code> is not." },
                    { stage: show("14:00:00", [["www", "cached"], ["api", "cached"], ["h3", "not cached"]], { "0,0": "act", "1,0": "act" }), note: "Both authoritative servers stop answering." },
                    { stage: show("14:00:30", [["www", "cached"], ["api", "expired"], ["h3", "not cached"]], { 1: "act" }), note: "The TTL of <code>api</code> runs out." },
                    { stage: show("14:02:00", [["www", "TTL 60"], ["api", gone], ["h3", "SERVFAIL"]], { 0: "done", 1: k, 2: "out" }), note: "<code>www</code> is still fresh. <code>h3</code> cannot be answered at all." },
                    { stage: show("14:03:00", [["www", "expired"], ["api", gone], ["h3", "SERVFAIL"]], { 0: "act", 1: k, 2: "out" }), note: "Now <code>www</code> expires too." },
                    { stage: show("14:10:00", [["www", gone], ["api", gone], ["h3", "SERVFAIL"]], { 0: k, 1: k, 2: "out" }), note: on ? "<b>Conclusion.</b> Cached names keep working with old data." : "<b>Conclusion.</b> Once the TTLs run out, every name fails." },
                ];
            },
        };
    }

    /* ---- 62. DNS Records, Zones and Delegation */
    {
        VIZ["t62-change-flow"] = {
            title: "One new record travels to the secondary, but not to old caches",
            legend: [["lg-act", "this message"], ["lg-done", "up to date"]],
            build() {
                const actors = [{ id: "L", t: "Laptop" }, { id: "P", t: "Primary" }, { id: "S", t: "Secondary" }, { id: "R", t: "Resolver" }];
                return lanesFrames(actors, [
                    { state: { L: "Chen", P: "serial 001", S: "serial 001", R: "* → .10" }, note: "Both servers hold version <code>2026123001</code>. A resolver has cached the wildcard answer <code>203.0.113.10</code> for <code>tickets</code>." },
                    { from: "L", to: "P", t: "add tickets .20", note: "Chen sends a dynamic update, signed with <code>chen-key</code>." },
                    { at: "P", t: "serial → 002", k: "act", state: { P: "serial 002" }, note: "The primary adds the record and raises the serial." },
                    { from: "P", to: "S", t: "NOTIFY", note: "The primary tells the secondary that the zone changed." },
                    { from: "S", to: "P", t: "SOA?", note: "The secondary does not trust the hint. It asks for the SOA." },
                    { from: "P", to: "S", t: "serial 002", note: "<code>002</code> is newer than its own <code>001</code>." },
                    { from: "S", to: "P", t: "IXFR from 001", note: "It asks for the changes only, over TCP, signed with <code>xfer-key</code>." },
                    { from: "P", to: "S", t: "1 added record", state: { S: "serial 002" }, note: "Both authoritative servers now hold <code>tickets → 203.0.113.20</code>." },
                    { from: "L", to: "R", t: "tickets A?", note: "Chen looks the name up in the normal way." },
                    { from: "R", to: "L", t: ".10  TTL 282", k: "cmp", note: "The cache still answers with the old <code>.10</code>. <code>282</code> seconds remain." },
                    { hl: { P: "done", S: "done", R: "cmp" }, note: "<b>Conclusion.</b> Servers update in seconds. Caches update only when the TTL ends." },
                ]);
            },
        };

        VIZ["t62-q-refused"] = {
            title: "A resolver hides one broken name server",
            legend: [["lg-act", "asking"], ["lg-out", "refused"], ["lg-done", "answered"]],
            build() {
                const net = {
                    W: 680, H: 250,
                    nodes: {
                        c: { x: 80, y: 120, t: "Resolver", type: "server" },
                        p: { x: 250, y: 42, t: "Parent", type: "server" },
                        a: { x: 590, y: 60, t: "ns1.events", s: ".55", type: "server" },
                        b: { x: 590, y: 180, t: "ns2.events", s: ".56", type: "server" },
                    },
                    links: [["c", "p"], ["c", "a"], ["c", "b"]],
                };
                return topoFrames(net, [
                    { n: { c: "act" }, note: "A resolver needs a name in the child zone." },
                    { n: { p: "act" }, l: { "c-p": "act" }, pk: { on: "c-p", f: 0.5, t: "who?" }, note: "It asks the parent's server." },
                    { n: { p: "done", c: "act" }, l: { "c-p": "done" }, pk: { at: "c", t: "2 NS" }, note: "The referral lists two servers and their glue addresses." },
                    { n: { b: "act" }, l: { "c-b": "act" }, pk: { on: "c-b", f: 0.6, t: "SOA?" }, note: "Suppose it tries <code>ns2</code> first." },
                    { n: { b: "out" }, l: { "c-b": "out" }, pk: { on: "c-b", f: 0.4, t: "REFUSED", k: "out" }, note: "<code>ns2</code> does not serve the zone." },
                    { n: { a: "act", b: "out" }, l: { "c-a": "act", "c-b": "out" }, pk: { on: "c-a", f: 0.6, t: "SOA?" }, note: "The resolver tries the other server." },
                    { n: { a: "done", b: "out", c: "done" }, l: { "c-a": "done", "c-b": "out" }, pk: { at: "c", t: "answer", k: "done" }, note: "<code>ns1</code> answers, so users notice nothing." },
                    { n: { a: "done", b: "out" }, l: { "c-a": "done", "c-b": "out" }, note: "<b>Conclusion.</b> If <code>ns1</code> stops too, the zone is gone. Check each server, not only the answer." },
                ]);
            },
        };

        VIZ["t62-q-serial"] = {
            title: "The secondary compares serials, not records",
            legend: [["lg-act", "changed"], ["lg-out", "stale"], ["lg-done", "correct"]],
            build() {
                const show = (p, s, pm, sm, msg, k) => stackHTML(
                    sideHTML(tableHTML("Primary .55", ["serial", "bare name"], [p], pm), tableHTML("Secondary .56", ["serial", "bare name"], [s], sm)),
                    rowHTML("Now", [{ t: msg, c: k }]));
                return [
                    { stage: show(["001", ".10"], ["001", ".10"], {}, {}, "start", "is-cmp"), note: "Serials are shown by their last three digits." },
                    { stage: show(["002", ".10"], ["002", ".10"], { "0,0": "act" }, { "0,0": "act" }, "update added tickets", "is-cmp"), note: "An earlier update already made both servers <code>002</code>." },
                    { stage: show(["002", ".20"], ["002", ".10"], { "0,1": "act" }, {}, "hand edit + restart", "is-act"), note: "Chen changes the address and types <code>002</code> again." },
                    { stage: show(["002", ".20"], ["002", ".10"], {}, { "0,0": "act" }, "NOTIFY: 002 = 002", "is-act"), note: "The secondary compares: same number. It fetches nothing." },
                    { stage: show(["002", ".20"], ["002", ".10"], { "0,1": "done" }, { "0,1": "out" }, "two answers", "is-out"), note: "Visitors get <code>.20</code> or <code>.10</code>, depending on the server asked." },
                    { stage: show(["003", ".20"], ["002", ".10"], { "0,0": "act" }, { "0,1": "out" }, "serial raised", "is-act"), note: "Chen raises the serial to <code>003</code>." },
                    { stage: show(["003", ".20"], ["003", ".20"], { "0,1": "done" }, { "0,0": "done", "0,1": "done" }, "full zone sent", "is-done"), note: "The secondary sees a newer number and fetches the zone." },
                    { stage: show(["003", ".20"], ["003", ".20"], { 0: "done" }, { 0: "done" }, "servers agree", "is-done"), note: "<b>Conclusion.</b> No higher serial, no transfer." },
                ];
            },
        };

        VIZ["t62-q-host"] = {
            title: "When can the old name servers go?",
            legend: [["lg-act", "now"], ["lg-out", "fails"], ["lg-done", "safe"]],
            options: [{ value: "late", label: "Off at 21:00 or later" }, { value: "early", label: "Off at 20:05" }],
            build(opt = "late") {
                const cols = ["Time", "Parent says", "Resolver's NS copy", "Old servers"];
                const start = [
                    ["19:59", "old NS", "old, until 20:59", "on", "A resolver fetches the referral just before the change. It may keep it <code>3600</code> seconds."],
                    ["20:00", "new NS", "old, until 20:59", "on", "You change the parent. The resolver does not know."],
                ];
                const rows = start.concat(opt === "early" ? [
                    ["20:05", "new NS", "old, until 20:59", "off", "You switch the old servers off after only <code>300</code> seconds."],
                    ["20:10", "new NS", "old, until 20:59", "off", "The resolver needs a name it has not cached. It asks a server that is gone."],
                    ["20:30", "new NS", "old, until 20:59", "off", "Lookups through this resolver can fail, while others work."],
                    ["20:59", "new NS", "expired", "off", "<b>Conclusion.</b> The failures could last almost an hour. The parent's TTL decides."],
                ] : [
                    ["20:05", "new NS", "old, until 20:59", "on", "The resolver still asks the old servers, and they still answer."],
                    ["20:30", "new NS", "old, until 20:59", "on", "Apply any record change to the old and the new servers."],
                    ["20:59", "new NS", "expired", "on", "The last old copy runs out. The next referral lists the new servers."],
                    ["21:00+", "new NS", "new", "off", "<b>Conclusion.</b> Old servers go only after the parent's <code>3600</code> seconds, plus a margin."],
                ]);
                return rows.map((r, i) => {
                    const marks = {};
                    marks[i] = opt === "early" ? (i >= 2 ? "out" : "act") : (i === rows.length - 1 ? "done" : "act");
                    return { stage: tableHTML(opt === "early" ? "Old servers off at 20:05" : "Old servers kept", cols, rows.slice(0, i + 1).map((q) => q.slice(0, 4)), marks), note: r[4] };
                });
            },
        };
    }

    /* ---- 63. DNSSEC */
    {
        VIZ["t63-chain"] = {
            title: "A cold lookup, then validation from the root down",
            legend: [["lg-act", "this step"], ["lg-done", "trusted"]],
            build() {
                const actors = [{ id: "r", t: "Resolver", s: "anchor 37129" }, { id: "o", t: "Root" }, { id: "t", t: "example" }, { id: "z", t: "lanterncycles" }];
                return lanesFrames(actors, [
                    { note: "The resolver's cache is empty. It holds one thing it trusts: the root KSK, tag <code>37129</code>." },
                    { from: "r", to: "o", t: "where is example?", note: "The root answers with a referral for <code>example</code>, including its DS (247 bytes)." },
                    { from: "r", to: "t", t: "where is lantern…?", note: "<code>example</code> refers it onwards, with the DS for Lantern Cycles (273 bytes)." },
                    { from: "r", to: "z", t: "A of www?", note: "The zone answers <code>203.0.113.10</code> with an RRSIG. It is not yet trusted." },
                    { from: "r", to: "o", t: "DNSKEY of root?", note: "To check anything, it fetches the root's keys (376 bytes)." },
                    { at: "r", t: "root keys ok", k: "done", keep: true, state: { r: "trusts root" }, note: "The anchor <code>37129</code> verifies the root's key set. Then ZSK <code>57232</code> verifies the DS of <code>example</code>." },
                    { from: "r", to: "t", t: "DNSKEY of example?", note: "Now the keys of <code>example</code> (402 bytes)." },
                    { at: "r", t: "65215 matches DS", k: "done", keep: true, state: { r: "trusts example" }, note: "KSK <code>65215</code> matches the DS. ZSK <code>41722</code> verifies the DS of <code>lanterncycles.example</code>." },
                    { from: "r", to: "z", t: "DNSKEY of lantern?", note: "Last, the zone's own keys (444 bytes)." },
                    { at: "r", t: "53093 matches DS", k: "done", keep: true, state: { r: "trusts zone" }, note: "KSK <code>53093</code> matches the DS and signs the key set." },
                    { at: "r", t: "30344 signed the A", k: "done", keep: true, state: { r: "set AD" }, note: "ZSK <code>30344</code> verifies the address record." },
                    { hl: { r: "done", o: "done", t: "done", z: "done" }, note: "<b>Conclusion.</b> Every link was checked, so the reply carries <code>AD</code>. Keys and DS records are cached for next time." },
                ]);
            },
        };

        VIZ["t63-q-tamper"] = {
            title: "Finding the one bad record set",
            legend: [["lg-act", "checking"], ["lg-done", "passes"], ["lg-out", "fails"]],
            build() {
                const show = (rows, marks) => tableHTML("Checks", ["Test", "Result"], rows, marks);
                const a = ["api, plain", "SERVFAIL"], b = ["www, plain", "203.0.113.10"], c = ["api with +cd", "203.0.113.66"], d = ["RRSIG dates", "in range"], e = ["Signature over data", "does not verify"];
                return [
                    { stage: show([a], { 0: "out" }), note: "The API name gives <code>SERVFAIL</code> at the validating resolver." },
                    { stage: show([a, b], { 1: "done" }), note: "<code>www</code> resolves, so DS and keys of the zone are good." },
                    { stage: show([a, b, c], { 2: "act" }), note: "With checking off, the data appears: <code>.66</code>, not <code>.20</code>." },
                    { stage: show([a, b, c, d], { 3: "done" }), note: "The signature dates are fine." },
                    { stage: show([a, b, c, d, e], { 4: "out" }), note: "The signature was made for <code>203.0.113.20</code>, so it does not fit <code>.66</code>." },
                    { stage: show([a, b, c, d, e], { 2: "out", 4: "out" }), note: "<b>Conclusion.</b> The record was changed after signing. Restore it and sign again." },
                ];
            },
        };

        VIZ["t63-q-move"] = {
            title: "Moving a signed zone to new keys",
            legend: [["lg-act", "changed"], ["lg-done", "validates"], ["lg-out", "SERVFAIL"]],
            options: [{ value: "bad", label: "Name servers only" }, { value: "both", label: "Both DS records" }, { value: "off", label: "Unsigned gap" }],
            build(opt = "bad") {
                const f = (ds, key, res, k, note) => ({ stage: tableHTML("lanterncycles.example", ["Item", "Now"], [["DS at parent", ds], ["KSK served", key], ["Validating user", res]], { 2: k }), note });
                const start = f("53093", "53093", "secure", "done", "Before the move the DS matches the key.");
                if (opt === "bad") return [start,
                    f("53093", "53093", "secure", "act", "Chen copies the records. The new provider signs them with its own key, <code>19893</code>."),
                    f("53093", "19893", "cached: secure", "act", "The name servers change. Some caches still hold old data."),
                    f("53093", "19893", "SERVFAIL", "out", "A resolver fetches the new key. It does not match DS <code>53093</code>."),
                    f("53093", "19893", "SERVFAIL, all names", "out", "Every name in the zone is bogus for this user."),
                    f("53093", "19893", "non-validating: works", "act", "<b>Conclusion.</b> Changing name servers without the DS takes the zone down, but only for validating users.")];
                if (opt === "both") return [start,
                    f("53093 + 19893", "53093", "secure", "done", "Add the DS for the new key first. The old one still matches."),
                    f("53093 + 19893", "53093", "secure", "act", "Wait at least the DS TTL, <code>3600</code> s, so that every cache has both."),
                    f("53093 + 19893", "19893", "secure", "done", "Switch the name servers, with ZSKs shared between providers. The new key matches."),
                    f("53093 + 19893", "19893", "secure", "act", "Wait until the old provider's data has expired from caches."),
                    f("19893", "19893", "secure", "done", "<b>Conclusion.</b> Remove DS <code>53093</code>. A DS matched at every step.")];
                return [start,
                    f("none", "53093", "insecure", "act", "Remove the DS. The zone resolves without protection."),
                    f("none", "53093", "insecure", "cmp", "Wait more than <code>3600</code> s, until no cache holds the old DS."),
                    f("none", "19893", "insecure", "act", "Switch the name servers to the new provider."),
                    f("none", "19893", "insecure", "cmp", "Wait until the old name server list and the old keys have left every cache."),
                    f("19893", "19893", "secure", "done", "Publish the DS for the new key."),
                    f("19893", "19893", "secure again", "done", "<b>Conclusion.</b> The zone was never down, but it was unprotected for a while.")];
            },
        };

        VIZ["t63-q-expiry"] = {
            title: "Days left on signatures after the signer stops",
            legend: [["lg-act", "oldest"], ["lg-done", "newest"], ["lg-out", "expired"]],
            build() {
                const g = (day, note) => {
                    const left = (start) => Math.max(0, start - day);
                    const bar = (name, start) => [name, left(start) ? `${left(start)} ${left(start) === 1 ? "day" : "days"} left` : "expired"];
                    return { stage: stackHTML(rowHTML("Day", [{ t: `${day} after the stop`, c: "is-act" }]),
                        tableHTML("Signatures", ["Set", "State"], [bar("oldest", 5), bar("middle", 9), bar("newest", 14)],
                            { 0: left(5) ? "act" : "out", 1: left(9) ? "cmp" : "out", 2: left(14) ? "done" : "out" })), note };
                };
                return [
                    g(0, "The signer dies. Signatures have between 5 and 14 days left."),
                    g(3, "Everything still validates. Nothing looks wrong."),
                    g(4, "The oldest has <code>1</code> day left. An alert below 4 days would have fired already."),
                    g(5, "The oldest expires. Lookups that need it get <code>SERVFAIL</code>."),
                    g(9, "More sets fail."),
                    g(14, "<b>Conclusion.</b> Trouble starts after 5 days and all is expired after 14. Monitor the days left."),
                ];
            },
        };

        VIZ["t63-q-nsec"] = {
            title: "Fitting a name into the gaps",
            legend: [["lg-act", "asked"], ["lg-done", "proven by NSEC"], ["lg-out", "does not exist"]],
            build() {
                const show = (items, marks, label = "Sorted names") => rowHTML(label, chipsHTML(items, marks));
                return [
                    { stage: show(["apex", "_dmarc", "mx1", "ns1"], {}), note: "The two NSEC records name these four." },
                    { stage: show(["apex", "_dmarc", "mx1", "nosuch ?", "ns1"], { 3: "is-act" }), note: "<code>nosuch</code> would sort after <code>mx1</code> and before <code>ns1</code>." },
                    { stage: show(["apex", "_dmarc", "mx1", "nosuch", "ns1"], { 2: "is-done", 3: "is-out", 4: "is-done" }), note: "The NSEC says <code>ns1</code> follows <code>mx1</code> directly, so <code>nosuch</code> does not exist." },
                    { stage: show(["apex", "*", "_dmarc", "mx1", "ns1"], { 0: "is-done", 1: "is-out", 2: "is-done" }), note: "The apex NSEC jumps to <code>_dmarc</code>, so there is no wildcard <code>*</code>." },
                    { stage: show(["A", "RRSIG", "NSEC", "AAAA"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-out" }, "Types at mx1"), note: "The type list of <code>mx1</code> has no <code>AAAA</code>." },
                    { stage: show(["apex", "_dmarc", "mx1", "ns1"], { 1: "is-act", 2: "is-act", 3: "is-act" }), note: "<b>Conclusion.</b> The proof is complete, and it also revealed the names <code>_dmarc</code>, <code>mx1</code> and <code>ns1</code>." },
                ];
            },
        };
    }

    /* ---- 64. Encrypted DNS and DNS at Scale */
    {
        /* DoT on a new connection, against one plain query (times from a capture on the laptop) */
        VIZ["t64-dot-lookup"] = {
            title: "One lookup: plain DNS against DNS over TLS",
            legend: [["lg-act", "this step"], ["lg-done", "answer arrived"]],
            options: [{ value: "dot", label: "DoT, new connection" }, { value: "plain", label: "Plain DNS" }],
            build(opt = "dot") {
                const actors = [{ id: "L", t: "Laptop", s: "192.168.10.37" }, { id: "R", t: "Resolver", s: "203.0.113.153" }];
                if (opt === "plain") return lanesFrames(actors, [
                    { note: "Asha's laptop needs the address of <code>www.lanterncycles.example</code>." },
                    { from: "L", to: "R", t: "query (UDP 53)", time: "0 ms", note: "One datagram carries the question. Anyone on the path can read it." },
                    { at: "R", t: "sees name and asker", k: "cmp", keep: true, note: "The resolver learns the name, as it must to answer." },
                    { from: "R", to: "L", t: "203.0.113.10", time: "23 ms", note: "One datagram carries the answer, also readable." },
                    { at: "L", t: "uses address", k: "done", note: "No connection was set up and nothing has to be closed." },
                    { hl: { L: "done", R: "done" }, note: "<b>Conclusion.</b> One round trip, about <code>23 ms</code>, with no privacy and no proof of who answered." },
                ]);
                return lanesFrames(actors, [
                    { note: "The same question, now with DoT and no open connection." },
                    { from: "L", to: "R", t: "TCP SYN, port 853", time: "0 ms", note: "First a TCP connection." },
                    { from: "R", to: "L", t: "SYN-ACK", time: "23 ms", note: "One round trip is gone." },
                    { from: "L", to: "R", t: "TLS ClientHello", time: "23 ms", note: "The TLS handshake starts." },
                    { from: "R", to: "L", t: "hello + certificate", time: "46 ms", note: "The resolver proves its identity." },
                    { at: "L", t: "check certificate", k: "cmp", note: "In strict mode, a wrong name or unknown signer stops here." },
                    { from: "L", to: "R", t: "TLS Finished", time: "48 ms", note: "The handshake is complete." },
                    { from: "R", to: "L", t: "session tickets", time: "70 ms", note: "This <code>dig</code> run sent its query only after this arrived." },
                    { from: "L", to: "R", t: "encrypted query", time: "70 ms", note: "The name is now hidden from the path." },
                    { from: "R", to: "L", t: "encrypted answer", time: "93 ms", note: "The answer arrives at <code>93 ms</code>." },
                    { hl: { L: "done", R: "done" }, note: "<b>Conclusion.</b> A new connection cost about <code>93 ms</code> here. A reused one costs one round trip per query." },
                ]);
            },
        };

        VIZ["t64-q-split"] = {
            title: "Which resolver does the browser ask?",
            legend: [["lg-act", "asking"], ["lg-done", "knows the name"], ["lg-out", "does not"]],
            build() {
                const net = {
                    W: 680, H: 250,
                    nodes: {
                        pc: { x: 100, y: 125, t: "Helper's PC", s: "staff Wi-Fi", type: "host" },
                        rt: { x: 360, y: 55, t: "Router", s: "192.168.10.1", type: "router" },
                        pub: { x: 580, y: 185, t: "Resolver", s: "203.0.113.153", type: "server" },
                    },
                    links: [["pc", "rt"], ["pc", "pub"]],
                };
                const q = "stock?";
                return topoFrames(net, [
                    { n: { pc: "act" }, note: "The helper types <code>stock.lanterncycles.example</code>." },
                    { n: { pc: "act" }, l: { "pc-rt": "act" }, pk: { on: "pc-rt", f: 0.5, t: q }, note: "<code>dig @192.168.10.1</code> asks the shop router." },
                    { n: { rt: "done" }, l: { "pc-rt": "done" }, pk: { on: "pc-rt", f: 0.5, t: ".37", k: "done" }, note: "The router knows the inside name: <code>192.168.10.37</code>." },
                    { n: { pc: "act" }, l: { "pc-pub": "act" }, pk: { on: "pc-pub", f: 0.45, t: q }, note: "The browser uses its own DoH resolver instead." },
                    { n: { pub: "out" }, l: { "pc-pub": "out" }, pk: { on: "pc-pub", f: 0.55, t: "NXDOMAIN", k: "out" }, note: "The public zone has no such name." },
                    { n: { pc: "out", rt: "cmp" }, s: { pc: "server not found" }, note: "The browser never connects to port <code>8000</code>." },
                    { n: { pc: "act", rt: "done" }, l: { "pc-rt": "done" }, s: { pc: "uses the router" }, pk: { on: "pc-rt", f: 0.5, t: ".37", k: "done" }, note: "Point the browser at the network's resolver." },
                    { n: { pc: "done", rt: "done" }, s: { pc: "page opens" }, note: "<b>Conclusion.</b> The same name had two answers. The device chose the wrong one to ask." },
                ]);
            },
        };

        VIZ["t64-q-failover"] = {
            title: "Worst case for a DNS failover",
            legend: [["lg-act", "now"], ["lg-out", "broken"], ["lg-done", "recovered"]],
            build() {
                const at = (s) => s / 90;
                const frame = (dns, client, now, note) => ({
                    stage: timelineHTML(640, [{ label: "DNS", marks: dns }, { label: "Client", marks: client }],
                        [{ at: 0, label: "0 s" }, { at: at(30), label: "30 s" }, { at: 1, label: "90 s" }], at(now)),
                    note,
                });
                const c = (a, b, label, state) => ({ at: at(a), width: at(b - a), label, state });
                const checks = c(0, 30, "3 failed checks", "n-act");
                const swapped = c(30, 90, "gives standby", "n-done");
                return [
                    frame([], [], 0, "The API server dies at second <code>0</code>."),
                    frame([c(0, 10, "fail 1", "n-act")], [c(0, 10, "errors", "n-out")], 10, "First failed check. The client still uses the dead address."),
                    frame([c(0, 20, "fail 2", "n-act")], [c(0, 20, "errors", "n-out")], 20, "Second failed check."),
                    frame([checks], [c(0, 30, "errors", "n-out")], 30, "Third failed check, at most <code>30 s</code>. DNS now answers with the standby."),
                    frame([checks, swapped], [c(0, 89, "old address cached", "n-out")], 60, "A resolver cached the old answer just before the change. It keeps it for the TTL, <code>60 s</code>."),
                    frame([checks, swapped], [c(0, 90, "errors until here", "n-out")], 90, "<b>Conclusion.</b> <code>30 + 60 = 90</code> seconds in the worst well-behaved case."),
                ];
            },
        };

        VIZ["t64-q-rrl"] = {
            title: "20 queries against a limit of 5 per second",
            legend: [["lg-done", "answered"], ["lg-act", "truncated"], ["lg-out", "dropped"]],
            build() {
                const runs = [[8, "done", "answered"], [1, "act", "truncated"], [1, "out", "dropped"], [3, "done", "answered"], [1, "act", "truncated"], [1, "out", "dropped"], [3, "done", "answered"], [1, "act", "truncated"], [1, "done", "answered"]];
                const why = ["The first <code>8</code> get full replies.", "One reply is cut short (slip): the client may retry over TCP.", "The next one gets nothing.",
                    "Credit has returned: <code>3</code> more full replies.", "Over the limit again: a truncated reply.", "Then a dropped one.",
                    "<code>3</code> more are answered.", "A third truncated reply.", "The last query is answered."];
                const cells = [];
                const marks = {};
                const show = (n) => {
                    const count = (k) => Object.values(marks).filter((m) => m === "is-" + k).length;
                    const row = (from) => cellsHTML(Array.from({ length: 10 }, (_, i) => (from + i < n ? cells[from + i] : "")),
                        Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i, marks[from + i]]).filter(([, m]) => m)));
                    return stackHTML(rowHTML("1–10", row(0)), rowHTML("11–20", row(10)),
                        rowHTML("Count", [`answered ${count("done")}`, `truncated ${count("active")}`, `dropped ${count("out")}`]));
                };
                const frames = [{ stage: show(0), note: "Each cell is one query. <code>A</code> answered, <code>T</code> truncated, <code>D</code> dropped." }];
                runs.forEach(([len, state, word], r) => {
                    for (let i = 0; i < len; i++) {
                        marks[cells.length] = state === "act" ? "is-active" : "is-" + state;
                        cells.push(word[0].toUpperCase());
                    }
                    frames.push({ stage: show(cells.length), note: why[r] });
                });
                frames.push({ stage: stackHTML(show(20), rowHTML("Total", [{ t: "15 + 3 + 2 = 20", c: "is-done" }])), note: "<b>Conclusion.</b> The server is healthy: it limits repeats to one client block." });
                return frames;
            },
        };
    }

    /* ---- 65. HTTP Semantics and HTTP/1.1 */
    {
        VIZ["t65-framing"] = {
            title: "Finding where each response ends on one connection",
            legend: [["lg-act", "being read"], ["lg-done", "complete"], ["lg-cmp", "still waiting"]],
            build() {
                const parts = ["headers A", "14", "Sorry…↵", "0 + empty", "headers B", "274 bytes"];
                const show = (marks, got, rule) => stackHTML(
                    rowHTML("Byte stream", chipsHTML(parts, marks)),
                    tableHTML("What the client knows", ["Response", "Framing rule", "Content so far"], [
                        ["A  /slow", rule[0], got[0]], ["B  /bikes.json", rule[1], got[1]]], {}));
                const d = "is-done", a = "is-act", c = "is-cmp";
                const all = (n, last) => { const m = {}; parts.forEach((p, i) => (m[i] = i < n ? d : i === n ? last : c)); return m; };
                return [
                    { stage: show({ 0: c, 1: c, 2: c, 3: c, 4: c, 5: c }, ["-", "-"], ["?", "?"]), note: "Two responses arrive on one connection, back to back. Nothing outside the bytes marks where one ends." },
                    { stage: show(all(0, a), ["-", "-"], ["chunked", "?"]), note: "The headers of A end at the empty line. They say <code>Transfer-Encoding: chunked</code>." },
                    { stage: show(all(1, a), ["0 bytes", "-"], ["chunked", "?"]), note: "A size line: <code>14</code> in hexadecimal is <b>20</b> bytes." },
                    { stage: show(all(2, a), ["20 bytes", "-"], ["chunked", "?"]), note: "The client reads exactly 20 bytes, then the CRLF after them." },
                    { stage: show(all(3, a), ["20, done", "-"], ["chunked", "?"]), note: "Size <code>0</code> and an empty line end response A." },
                    { stage: show(all(4, a), ["20, done", "0 bytes"], ["chunked", "length 274"]), note: "The next byte starts the status line of B. Its headers say <code>Content-Length: 274</code>." },
                    { stage: show(all(5, a), ["20, done", "reading"], ["chunked", "length 274"]), note: "No size lines this time. The client counts 274 bytes." },
                    { stage: show(all(6, a), ["20, done", "274, done"], ["chunked", "length 274"]), note: "<b>Conclusion.</b> Both ends were found from the messages themselves, so the connection can be used again." },
                ];
            },
        };

        VIZ["t65-q-chunks"] = {
            title: "Adding up content and framing",
            legend: [["lg-act", "this chunk"], ["lg-done", "counted"]],
            build() {
                const cols = ["Size line", "Decimal", "On the wire"];
                const rows = [["6", "6", "11"], ["2e", "46", "52"], ["1", "1", "6"]];
                const show = (r, marks, content, wire) => stackHTML(tableHTML("One event", cols, r, marks),
                    rowHTML("Content", [{ t: content, c: "is-cmp" }]), rowHTML("Body on wire", [{ t: wire, c: "is-cmp" }]));
                return [
                    { stage: show([["6", "?", "?"], ["2e", "?", "?"], ["1", "?", "?"]], {}, "?", "?"), note: "Three size lines per event, written in base 16." },
                    { stage: show([rows[0], ["2e", "?", "?"], ["1", "?", "?"]], { 0: "act" }, "6", "11"), note: "<code>6</code> is 6 bytes. With size line and two CRLF it takes 1 + 2 + 6 + 2 = 11." },
                    { stage: show([rows[0], rows[1], ["1", "?", "?"]], { 0: "done", 1: "act" }, "6 + 46", "11 + 52"), note: "<code>2e</code> = 2 × 16 + 14 = 46 bytes, 52 on the wire." },
                    { stage: show(rows, { 0: "done", 1: "done", 2: "act" }, "53 per event", "69 per event"), note: "<code>1</code> is the single newline that ends the event." },
                    { stage: show(rows, { 0: "done", 1: "done", 2: "done" }, "3 × 53 = 159", "3 × 69 = 207"), note: "Three events have the same sizes." },
                    { stage: show(rows, { 0: "done", 1: "done", 2: "done" }, "159 bytes", "207 + 5 = 212"), note: "<b>Conclusion.</b> The last chunk <code>0</code> adds 5 bytes: 212 on the wire for 159 of content." },
                ];
            },
        };

        VIZ["t65-q-gateway"] = {
            title: "Who makes the 502 and the 504",
            legend: [["lg-act", "trying"], ["lg-out", "failed"], ["lg-done", "works"]],
            options: [{ value: "drop", label: "Packets are dropped" }, { value: "stop", label: "Web servers stopped" }],
            build(opt = "drop") {
                const actors = [{ id: "c", t: "Laptop" }, { id: "l", t: "Balancer" }, { id: "a", t: "app1" }, { id: "b", t: "app2" }];
                const stop = opt === "stop";
                return lanesFrames(actors, [
                    { note: stop ? "Both app servers are up, but nothing listens on port 80." : "Both app servers silently drop packets to port 80." },
                    { from: "c", to: "l", t: "GET /", note: "The request reaches the balancer. This hop works." },
                    stop ? { from: "l", to: "a", t: "connect", note: "The balancer tries <code>app1</code>." }
                        : { from: "l", to: "a", t: "connect", lost: true, note: "The connect to <code>app1</code> gets no answer." },
                    stop ? { from: "a", to: "l", t: "refused", k: "out", keep: true, note: "A refusal comes back at once." }
                        : { at: "l", t: "1 s passes", k: "cmp", keep: true, note: "The balancer gives up after 1 second." },
                    stop ? { from: "l", to: "b", t: "connect", note: "It tries <code>app2</code>." }
                        : { from: "l", to: "b", t: "connect", lost: true, note: "It tries <code>app2</code>. Silence again." },
                    stop ? { from: "b", to: "l", t: "refused", k: "out", keep: true, note: "Refused as well." }
                        : { at: "l", t: "1 more second", k: "cmp", keep: true, note: "Another second passes." },
                    { from: "l", to: "c", t: stop ? "502" : "504", k: "out", keep: true, note: stop ? "A bad or refused connection upstream gives <code>502</code>." : "No answer in time gives <code>504</code>, after about 2 s." },
                    { from: "c", to: "l", t: "GET / again", note: "The next request arrives soon after." },
                    { at: "l", t: "no live upstream", k: "out", keep: true, note: "Both servers are still marked as failed, so none is tried." },
                    { from: "l", to: "c", t: "502", k: "out", keep: true, note: "<b>Conclusion.</b> The code tells what the balancer saw, and its log tells why." },
                ]);
            },
        };

        VIZ["t65-q-hol"] = {
            title: "When does the list arrive?",
            legend: [["lg-act", "server working"], ["lg-done", "list arrived"], ["lg-cmp", "waiting"]],
            options: [{ value: "one", label: "One connection" }, { value: "two", label: "Two connections" }],
            build(opt = "one") {
                const two = opt === "two";
                const view = (lanes, now) => timelineHTML(640, lanes, [{ at: 0, label: "0" }, { at: 0.43, label: "1 s" }, { at: 0.86, label: "2 s" }], now);
                const rep = (w, s) => ({ at: 0.01, width: w, label: "/slow", state: s });
                const list = (at, s, label) => ({ at, width: 0.07, label, state: s });
                if (two) return [
                    { stage: view([{ label: "conn 1", marks: [] }, { label: "conn 2", marks: [] }], 0), note: "Each request gets its own connection." },
                    { stage: view([{ label: "conn 1", marks: [rep(0.2, "n-act")] }, { label: "conn 2", marks: [list(0.01, "n-act", "list")] }], 0.05), note: "Both transfers start at the same moment, each on its own connection." },
                    { stage: view([{ label: "conn 1", marks: [rep(0.25, "n-act")] }, { label: "conn 2", marks: [list(0.01, "n-cmp", "TLS")] }], 0.08), note: "Each connection does its own TCP and TLS setup before its request goes out." },
                    { stage: view([{ label: "conn 1", marks: [rep(0.45, "n-act")] }, { label: "conn 2", marks: [list(0.01, "n-done", "list")] }], 0.45), note: "The list is complete at <b>85 ms</b>, setup included." },
                    { stage: view([{ label: "conn 1", marks: [rep(0.89, "n-done")] }, { label: "conn 2", marks: [list(0.01, "n-done", "list")] }], 0.95), note: "The report follows at about 2.08 s." },
                    { stage: view([{ label: "conn 1", marks: [rep(0.89, "n-done")] }, { label: "conn 2", marks: [list(0.01, "n-done", "list")] }], 1), note: "<b>Conclusion.</b> A second setup buys a list that is about 2 s earlier." },
                ];
                return [
                    { stage: view([{ label: "conn 1", marks: [] }], 0), note: "Both requests use one connection." },
                    { stage: view([{ label: "conn 1", marks: [rep(0.2, "n-act")] }], 0.23), note: "The server starts the report." },
                    { stage: view([{ label: "conn 1", marks: [rep(0.55, "n-act")] }], 0.58), note: "The list is ready, but its answer may not pass the report." },
                    { stage: view([{ label: "conn 1", marks: [rep(0.75, "n-act")] }], 0.78), note: "Nothing can be sent to the client for the list yet." },
                    { stage: view([{ label: "conn 1", marks: [rep(0.9, "n-done")] }], 0.91), note: "The report is finished at about 2.11 s." },
                    { stage: view([{ label: "conn 1", marks: [rep(0.9, "n-done"), list(0.92, "n-done", "list")] }], 1), note: "<b>Conclusion.</b> The list arrives at about <b>2.14 s</b>: head-of-line blocking." },
                ];
            },
        };

        VIZ["t65-q-xff"] = {
            title: "Which entry can you believe?",
            legend: [["lg-act", "checking"], ["lg-done", "trusted"], ["lg-out", "not trusted"]],
            build() {
                const net = {
                    W: 680, H: 130,
                    nodes: {
                        s: { x: 90, y: 60, t: "Sender", s: "behind NAT", type: "host" },
                        l: { x: 340, y: 60, t: "Balancer", s: "203.0.113.100", type: "server" },
                        a: { x: 580, y: 60, t: "app1", s: "203.0.113.11", type: "server" },
                    },
                    links: [["s", "l"], ["l", "a"]],
                };
                return topoFrames(net, [
                    { n: { s: "act" }, pk: { on: "s-l", t: "XFF: .99" }, note: "The sender writes <code>X-Forwarded-For: 192.0.2.99</code> itself." },
                    { n: { l: "act" }, pk: { at: "l", t: "sees 198.51.100.7" }, note: "The balancer sees the connection come from <code>198.51.100.7</code>." },
                    { n: { l: "act" }, pk: { on: "l-a", t: ".99, .7" }, note: "It appends that address on the right and forwards." },
                    { n: { a: "act", l: "done" }, l: { "l-a": "done" }, caps: [[340, 122, "peer = your balancer: believe what it added"]], note: "The app checks the TCP peer first: it is your own proxy." },
                    { n: { a: "done", l: "done" }, caps: [[340, 122, "client = 198.51.100.7"]], note: "The rightmost entry is the first address that is not yours." },
                    { n: { a: "done", s: "out" }, caps: [[340, 122, "192.0.2.99 = only a claim"]], note: "<b>Conclusion.</b> Limit <code>198.51.100.7</code> and ignore the claim on the left." },
                ]);
            },
        };
    }

    /* ---- 66. HTTP Caching */
    {
        VIZ["t66-flow"] = {
            title: "One list, two visitors, one shared cache",
            legend: [["lg-act", "this step"], ["lg-done", "served from a copy"]],
            build() {
                const actors = [{ id: "A", t: "Asha" }, { id: "D", t: "Dora" }, { id: "C", t: "Cache", s: "empty" }, { id: "O", t: "Origin" }];
                return lanesFrames(actors, [
                    { note: "The shared cache holds nothing yet. The lifetime here is <code>20</code> seconds." },
                    { from: "A", to: "C", t: "GET bikes", note: "Asha asks for the bike list." },
                    { from: "C", to: "O", t: "GET bikes", note: "No copy, so this is a <b>MISS</b>. The cache asks the origin." },
                    { from: "O", to: "C", t: "200 + list", state: { C: "fresh copy" }, note: "The origin answers, and the cache stores the list." },
                    { from: "C", to: "A", t: "200 MISS", note: "Asha gets the list." },
                    { from: "D", to: "C", t: "GET bikes", note: "A moment later Dora asks for the same URL." },
                    { from: "C", to: "D", t: "200 HIT", k: "done", keep: true, note: "The copy is fresh: <b>HIT</b>. The origin is not asked." },
                    { at: "C", t: "20 s pass", k: "cmp", state: { C: "stale copy" }, note: "The copy is now stale." },
                    { from: "A", to: "C", t: "GET bikes", note: "Asha asks again." },
                    { from: "C", to: "O", t: "If-None-Match", note: "This cache is set to validate, so it asks whether tag <code>\"6b322510-112\"</code> is still current." },
                    { from: "O", to: "C", t: "304", state: { C: "fresh copy" }, note: "Nothing changed. No body is sent." },
                    { from: "C", to: "A", t: "200 + list", k: "done", note: "<b>Conclusion.</b> A fresh copy saves the trip to the origin, and a check saves the body." },
                ]);
            },
        };

        VIZ["t66-q-age"] = {
            title: "One age, two lifetimes",
            legend: [["lg-act", "being worked out"], ["lg-done", "still fresh"], ["lg-out", "stale"]],
            build() {
                const cols = ["Cache", "Lifetime", "Age", "Left"];
                const t = (rows, marks) => tableHTML("Freshness", cols, rows, marks);
                const s = (l, a, r) => ["Shared", l, a, r], b = (l, a, r) => ["Browser", l, a, r];
                return [
                    { stage: t([s("?", "?", "?"), b("?", "?", "?")], {}), note: "The response says <code>max-age=60, s-maxage=600</code> and <code>Age: 540</code>." },
                    { stage: t([s("600", "?", "?"), b("?", "?", "?")], { "0,1": "act" }), note: "A shared cache takes <code>s-maxage</code> first." },
                    { stage: t([s("600", "?", "?"), b("60", "?", "?")], { "1,1": "act" }), note: "A browser ignores <code>s-maxage</code> and takes <code>max-age</code>." },
                    { stage: t([s("600", "540", "?"), b("60", "540", "?")], { "0,2": "act", "1,2": "act" }), note: "Both count the same age." },
                    { stage: t([s("600", "540", "60 s"), b("60", "540", "?")], { 0: "done" }), note: "Shared: 600 − 540 leaves <code>60</code> seconds." },
                    { stage: t([s("600", "540", "60 s"), b("60", "540", "-480 s")], { 0: "done", 1: "out" }), note: "Browser: 60 − 540 is below zero, so the copy is stale." },
                    { stage: t([s("600", "600", "0 s"), b("60", "600", "stale")], { 0: "out", 1: "out" }), note: "<b>Conclusion.</b> After 60 more seconds both are stale. Lifetimes are per kind of cache, age is shared." },
                ];
            },
        };

        VIZ["t66-q-rename"] = {
            title: "Updating a file that browsers hold for a year",
            legend: [["lg-act", "this step"], ["lg-done", "new colour"], ["lg-out", "old colour"]],
            options: [{ value: "purge", label: "Purge the CDN" }, { value: "name", label: "New file name" }],
            build(opt = "purge") {
                const net = {
                    W: 680, H: 160,
                    nodes: { b: { x: 80, y: 70, t: "Asha", type: "host" }, c: { x: 340, y: 70, t: "CDN", type: "server" }, o: { x: 600, y: 70, t: "Origin", type: "server" } },
                    links: [["b", "c"], ["c", "o"]],
                };
                const s = (b, c, o) => ({ b, c, o });
                if (opt === "purge") return topoFrames(net, [
                    { s: s("style.css old", "style.css old", "style.css old"), note: "All three places hold the same file, fresh for a year." },
                    { n: { o: "act" }, s: s("style.css old", "style.css old", "style.css NEW"), note: "Chen uploads a new <code>style.css</code> to the origin." },
                    { n: { c: "act" }, s: s("style.css old", "empty", "style.css NEW"), note: "He purges the CDN. Its copy is gone." },
                    { n: { b: "out" }, s: s("style.css old", "empty", "style.css NEW"), pk: { at: "b", t: "no request", k: "out" }, note: "Asha's copy is still fresh, so her browser sends nothing." },
                    { n: { c: "act" }, l: { "c-o": "act" }, s: s("style.css old", "style.css NEW", "style.css NEW"), pk: { on: "c-o", t: "new visitor", k: "act" }, note: "A new visitor causes a miss, so the CDN fetches the new file." },
                    { n: { b: "out", c: "done" }, s: s("style.css old", "style.css NEW", "style.css NEW"), note: "<b>Conclusion.</b> A purge cannot reach a browser. She keeps the old colour." },
                ]);
                return topoFrames(net, [
                    { s: s("style.css old", "style.css old", "style.css old"), note: "The starting point is the same." },
                    { n: { o: "act" }, s: s("style.css old", "style.css old", "new hash file"), note: "The new content is uploaded under a new name with its own hash." },
                    { n: { o: "act" }, s: s("style.css old", "style.css old", "page links new"), note: "The page now links to the new name." },
                    { n: { b: "act" }, l: { "b-c": "act" }, s: s("style.css old", "old page purged", "page links new"), pk: { on: "b-c", t: "check page", k: "act" }, note: "The browser checks the page, as <code>no-cache</code> asks." },
                    { n: { b: "act", c: "act" }, l: { "c-o": "act" }, s: s("style.css old", "old page purged", "page links new"), pk: { on: "c-o", t: "new name", k: "act" }, note: "The new page names a file that no cache holds." },
                    { n: { b: "done", c: "done" }, s: s("new colour", "new file", "page links new"), note: "<b>Conclusion.</b> A new URL reaches every visitor without a purge of the file." },
                ]);
            },
        };

        VIZ["t66-q-private"] = {
            title: "What the cache key leaves out",
            legend: [["lg-act", "asks now"], ["lg-out", "leak"], ["lg-done", "correct"]],
            options: [{ value: "public", label: "public, max-age=60" }, { value: "private", label: "private, no-store" }],
            build(opt = "public") {
                const show = (who, rows, marks, got, state) => stackHTML(
                    rowHTML("Request", [{ t: who, c: "is-act" }]),
                    tableHTML("Shared cache", ["Key (URL)", "Stored body"], rows, marks),
                    rowHTML("Reply", [{ t: got, c: state }]));
                const row = ["/v1/demo/me", "Hello, Asha"];
                if (opt === "public") return [
                    { stage: show("none yet", [], {}, "none", "is-ghost"), note: "The cache is empty." },
                    { stage: show("Asha, user=Asha", [], {}, "asking origin", "is-cmp"), note: "Asha asks. This is a <b>MISS</b>." },
                    { stage: show("Asha, user=Asha", [row], { 0: "act" }, "Hello, Asha", "is-done"), note: "The answer is stored under the URL. The cookie is not part of the key." },
                    { stage: show("Dora, user=Dora", [row], { 0: "cmp" }, "comparing URL", "is-cmp"), note: "Dora asks for the same URL." },
                    { stage: show("Dora, user=Dora", [row], { 0: "act" }, "cache HIT", "is-act"), note: "The URL matches, so the cache answers without asking the origin." },
                    { stage: show("Dora, user=Dora", [row], { 0: "out" }, "Hello, Asha", "is-out"), note: "<b>Conclusion.</b> Dora receives Asha's page. The key missed the thing that made it differ." },
                ];
                return [
                    { stage: show("none yet", [], {}, "none", "is-ghost"), note: "Now the origin sends <code>private, no-store</code>." },
                    { stage: show("Asha, user=Asha", [], {}, "asking origin", "is-cmp"), note: "Asha asks, and the cache passes it on." },
                    { stage: show("Asha, user=Asha", [], {}, "Hello, Asha", "is-done"), note: "The answer goes to Asha and is not stored." },
                    { stage: show("Dora, user=Dora", [], {}, "asking origin", "is-cmp"), note: "Dora asks. There is nothing to match." },
                    { stage: show("Dora, user=Dora", [], {}, "origin reads cookie", "is-act"), note: "The origin builds the answer from Dora's cookie." },
                    { stage: show("Dora, user=Dora", [], {}, "Hello, Dora", "is-done"), note: "<b>Conclusion.</b> Each user's answer comes from the origin, so nothing can cross over." },
                ];
            },
        };

        VIZ["t66-q-stampede"] = {
            title: "600 requests arrive while the copy is being rebuilt",
            legend: [["lg-act", "waiting or working"], ["lg-out", "origin overloaded"], ["lg-done", "answered"]],
            options: [{ value: "off", label: "No protection" }, { value: "on", label: "Collapse misses" }],
            build(opt = "off") {
                const net = {
                    W: 680, H: 160,
                    nodes: { u: { x: 80, y: 70, t: "Visitors", type: "cloud" }, c: { x: 330, y: 70, t: "CDN", type: "server" }, o: { x: 600, y: 70, t: "Origin", type: "server" } },
                    links: [["u", "c"], ["c", "o"]],
                };
                const first = { n: { c: "done" }, l: { "u-c": "done" }, s: { c: "copy is fresh", o: "idle" }, pk: { on: "u-c", t: "600 per s", k: "done" }, note: "While the copy is fresh, the origin does nothing." };
                const gone = { n: { c: "cmp" }, s: { c: "copy expired", o: "idle" }, note: "After <code>20</code> seconds the copy expires. Building a new one takes 1 second." };
                if (opt === "off") return topoFrames(net, [
                    first, gone,
                    { n: { o: "act" }, l: { "c-o": "act" }, s: { c: "0.1 s: no copy", o: "60 running" }, pk: { on: "c-o", t: "60 misses", k: "act" }, note: "After 0.1 s, <code>60</code> requests have missed and gone to the origin." },
                    { n: { o: "act" }, l: { "c-o": "act" }, s: { c: "0.25 s: no copy", o: "150 running" }, pk: { on: "c-o", t: "150 misses", k: "act" }, note: "After a quarter of a second there are <code>150</code>." },
                    { n: { o: "out" }, l: { "c-o": "out" }, s: { c: "0.5 s: no copy", o: "300 running" }, pk: { on: "c-o", t: "300 misses", k: "out" }, note: "After half a second there are <code>300</code>." },
                    { n: { o: "out" }, l: { "c-o": "out" }, s: { c: "1 s: no copy", o: "600 running" }, pk: { on: "c-o", t: "600 misses", k: "out" }, note: "<b>Conclusion.</b> Each expiry sends about <code>600</code> requests to the origin, if it can still answer in 1 s." },
                ]);
                return topoFrames(net, [
                    first, gone,
                    { n: { o: "act" }, l: { "c-o": "act" }, s: { c: "locked", o: "1 running" }, pk: { on: "c-o", t: "1 miss", k: "act" }, note: "The first miss goes to the origin and locks the entry." },
                    { n: { c: "act", o: "act" }, s: { c: "599 waiting", o: "1 running" }, note: "The other <code>599</code> wait at the cache." },
                    { n: { c: "done" }, l: { "c-o": "done" }, s: { c: "new copy", o: "idle" }, pk: { on: "c-o", t: "1 answer", k: "done" }, note: "One answer comes back and is stored." },
                    { n: { c: "done", u: "done" }, l: { "u-c": "done" }, s: { c: "new copy", o: "idle" }, pk: { on: "u-c", t: "600 replies", k: "done" }, note: "<b>Conclusion.</b> All visitors are served, and the origin built the list once." },
                ]);
            },
        };
    }

    /* ---- 67. HTTP/2 */
    {
        VIZ["t67-mux"] = {
            title: "Three requests on one connection, as captured",
            legend: [["lg-act", "sent now"], ["lg-done", "stream complete"]],
            build() {
                const actors = [{ id: "L", t: "Laptop" }, { id: "W", t: "web" }];
                return lanesFrames(actors, [
                    { state: { L: "TLS done, h2", W: "TLS done, h2" }, note: "TLS is up and ALPN chose <code>h2</code>. No request has been sent." },
                    { from: "L", to: "W", t: "preface, SETTINGS", time: "54 ms", note: "The laptop sends the preface and its limits: <code>100</code> streams, a 10 MB window per stream." },
                    { from: "L", to: "W", t: "HEADERS 1: /slow", state: { L: "1 open" }, note: "Stream <code>1</code> asks for <code>/slow</code>. The header block is 44 bytes." },
                    { from: "L", to: "W", t: "HEADERS 3: /style.css", state: { L: "1, 3 open" }, note: "Stream <code>3</code> does not wait for stream 1. Its block is 14 bytes." },
                    { from: "L", to: "W", t: "HEADERS 5: /bikes.json", state: { L: "1, 3, 5 open" }, note: "Stream <code>5</code> follows at once, in 15 bytes." },
                    { from: "W", to: "L", t: "SETTINGS", time: "77 ms", state: { W: "working on 1" }, note: "The server states its own limits: <code>128</code> streams, a window of 65,536 bytes." },
                    { from: "W", to: "L", t: "HEADERS + DATA 3", state: { L: "1, 5 open" }, note: "Stream <code>3</code> is answered first and closes." },
                    { from: "W", to: "L", t: "HEADERS + DATA 5", state: { L: "1 open" }, note: "Stream <code>5</code> is complete too, while stream 1 is still waiting." },
                    { at: "W", t: "2 s of work for 1", k: "cmp", keep: true, note: "Only stream <code>1</code> is slow. The connection stays usable." },
                    { from: "W", to: "L", t: "HEADERS + DATA 1", time: "2.079 s", state: { L: "all closed", W: "idle" }, note: "The first request is answered last, with a 40-byte header block." },
                    { hl: { L: "done", W: "done" }, note: "<b>Conclusion.</b> Each response left when it was ready, not in the order of the requests." },
                ]);
            },
        };

        VIZ["t67-q-window"] = {
            title: "What a window allows in one round trip",
            legend: [["lg-act", "in flight"], ["lg-done", "fills the line"], ["lg-out", "line idle"]],
            build() {
                const pic = (items, marks) => panesHTML([{ title: "Stream window", items: [items[0]] }, { title: "Per 24 ms round trip", items: [items[1]] }, { title: "Ceiling", items: [{ text: items[2], cls: marks }] }]);
                return [
                    { stage: pic(["65,535 bytes", "nothing sent", "unknown"], "is-ghost"), note: "The client offers the default window of <code>65,535</code> bytes." },
                    { stage: pic(["65,535 bytes", "65,535 bytes", "not yet known"], "is-act"), note: "The server sends one window of DATA and then has no credit left." },
                    { stage: pic(["0 bytes left", "waits for credit", "line idle"], "is-out"), note: "It waits for WINDOW_UPDATE, which takes about one round trip to come back." },
                    { stage: pic(["65,535 bytes", "524,280 bits", "21.8 Mbit/s"], "is-out"), note: "524,280 bits every 0.024 s is about <code>21.8 Mbit/s</code>." },
                    { stage: pic(["300,000 bytes", "2,400,000 bits", "100 Mbit/s"], "is-done"), note: "With 300,000 bytes of credit, the line can be kept full." },
                    { stage: pic(["10,485,760 bytes", "far above the need", "line: 100 Mbit/s"], "is-done"), note: "<b>Conclusion.</b> curl offers 10 MB, so its window is not the limit." },
                ];
            },
        };

        VIZ["t67-q-rounds"] = {
            title: "41 requests: how many can wait at once?",
            legend: [["lg-act", "in flight"], ["lg-done", "answered"]],
            options: [{ value: "one", label: "HTTP/1.1, one connection" }, { value: "six", label: "HTTP/1.1, six" }, { value: "h2", label: "HTTP/2" }],
            build(opt = "one") {
                const per = opt === "one" ? 1 : opt === "six" ? 6 : 41;
                const rounds = Math.ceil(41 / per);
                const real = opt === "one" ? "1.064 s" : opt === "six" ? "0.258 s" : "0.152 s";
                const pic = (r, waiting, done) => stackHTML(
                    rowHTML("Round trip", [{ t: `${r} of ${rounds}`, c: "is-cmp" }]),
                    rowHTML("In flight", [{ t: `${waiting} request${waiting === 1 ? "" : "s"}`, c: waiting ? "is-act" : "is-ghost" }]),
                    rowHTML("Answered", [{ t: `${done} of 41`, c: done === 41 ? "is-done" : "is-cmp" }]),
                    rowHTML("Waiting time", [{ t: `${r * 24} ms`, c: "is-cmp" }]));
                const at = (r) => Math.min(41, r * per);
                const mid = Math.ceil(rounds / 2);
                const frames = [
                    { stage: pic(0, 0, 0), note: `At most <code>${per}</code> request${per > 1 ? "s" : ""} can be waiting at once.` },
                    { stage: pic(0, Math.min(per, 41), 0), note: "The first batch is sent." },
                    { stage: pic(1, 0, at(1)), note: rounds === 1 ? "One round trip later all the answers are back." : "One round trip later the first answers are back." },
                ];
                if (rounds > 2) {
                    frames.push({ stage: pic(mid, 0, at(mid)), note: `Half way: ${mid} round trips so far.` });
                    frames.push({ stage: pic(rounds - 1, 41 - at(rounds - 1), at(rounds - 1)), note: "The last batch goes out." });
                }
                if (rounds === 1) {
                    frames.splice(1, 1,
                        { stage: stackHTML(pic(0, 0, 0), rowHTML("Streams", [{ t: "one connection, limit 128", c: "is-act" }])), note: "One connection is set up once. The server allows <code>128</code> streams." },
                        { stage: stackHTML(pic(0, 41, 0), rowHTML("Streams", [{ t: "1, 3, 5 ... 81", c: "is-act" }])), note: "All 41 requests leave together, on streams 1 to 81." });
                    frames.push({ stage: stackHTML(pic(1, 0, 41), rowHTML("Streams", [{ t: "all closed", c: "is-done" }])), note: "All streams are closed. The connection stays open for more." });
                }
                if (rounds > 1) frames.push({ stage: pic(rounds, 0, 41), note: `All 41 are answered after ${rounds} round trips.` });
                frames.push({ stage: stackHTML(pic(rounds, 0, 41), rowHTML("Measured", [{ t: real, c: "is-done" }])), note: `<b>Conclusion.</b> ${rounds} round trip${rounds > 1 ? "s" : ""} of requests; the measured time was <code>${real}</code> including setup.` });
                return frames;
            },
        };

        VIZ["t67-q-goaway"] = {
            title: "Which streams may be sent again?",
            legend: [["lg-act", "this step"], ["lg-done", "safe"], ["lg-out", "closing"]],
            build() {
                const show = (rows, marks) => tableHTML("Streams on port 52400 (3 and 5 are imagined)", ["Stream", "State", "Retry?"], rows, marks);
                return [
                    { stage: show([["1", "waiting", "-"]], { 0: "act" }), note: "Stream <code>1</code> asked for <code>/slow</code>." },
                    { stage: show([["1", "waiting", "-"], ["3", "just sent", "-"], ["5", "just sent", "-"]], { 1: "act", 2: "act" }), note: "Imagine two more requests leave just before the reload." },
                    { stage: show([["1", "waiting", "-"], ["3", "above 1", "-"], ["5", "above 1", "-"]], { "1,1": "out", "2,1": "out" }), note: "GOAWAY arrives at 0.909 s: <code>Last-Stream-ID: 1</code>, <code>NO_ERROR</code>." },
                    { stage: show([["1", "may be in work", "no, wait"], ["3", "not processed", "yes"], ["5", "not processed", "yes"]], { "0,2": "cmp", "1,2": "done", "2,2": "done" }), note: "Streams above 1 were not processed. Stream 1 may have been." },
                    { stage: show([["1", "200 at 2.080 s", "not needed"], ["3", "not processed", "yes"], ["5", "not processed", "yes"]], { 0: "done" }), note: "Stream 1 still completes on the old connection." },
                    { stage: show([["1", "200 at 2.080 s", "not needed"], ["3", "move", "new connection"], ["5", "move", "new connection"]], { 1: "act", 2: "act" }), note: "New requests go on a new connection, where numbering starts again at 1." },
                    { stage: show([["1", "done", "not needed"], ["3", "done", "once"], ["5", "done", "once"]], { 0: "done", 1: "done", 2: "done" }), note: "<b>Conclusion.</b> The last stream identifier tells the client exactly what it may safely repeat." },
                ];
            },
        };

        VIZ["t67-q-hol"] = {
            title: "A gap in TCP stops every stream",
            legend: [["lg-act", "on the way"], ["lg-out", "lost"], ["lg-cmp", "waiting"], ["lg-done", "delivered"]],
            options: [{ value: "h2", label: "One HTTP/2 connection" }, { value: "h1", label: "Three HTTP/1.1 connections" }],
            build(opt = "h2") {
                const names = ["file 1", "file 2", "file 3"];
                const pic = (wire, buf, app) => {
                    const cell = (s) => ({ text: s[0], cls: s[1] });
                    return panesHTML([{ title: "Network", items: wire.map(cell), empty: "empty" }, { title: "TCP buffer", items: buf.map(cell), empty: "empty" }, { title: "Browser has", items: app.map(cell), empty: "nothing" }]);
                };
                const all = names.map((n) => [n, "is-act"]);
                const one = opt === "h2";
                return [
                    { stage: pic(all, [], []), note: one ? "Three files travel on one connection, one segment each." : "Each file travels on its own connection." },
                    { stage: pic([["file 1", "is-out"], ["file 2", "is-act"], ["file 3", "is-act"]], [], []), note: "The segment with file 1 is lost." },
                    one ? { stage: pic([], [["file 2 waits", "is-cmp"], ["file 3 waits", "is-cmp"]], []), note: "Files 2 and 3 arrived, but they sit behind the gap." }
                        : { stage: pic([], [], [["file 2", "is-done"], ["file 3", "is-done"]]), note: "Files 2 and 3 are on other connections, so they are delivered." },
                    { stage: pic([["file 1 again", "is-act"]], one ? [["file 2 waits", "is-cmp"], ["file 3 waits", "is-cmp"]] : [], one ? [] : [["file 2", "is-done"], ["file 3", "is-done"]]), note: "The sender notices the loss and sends file 1 again." },
                    { stage: pic([], [], names.map((n) => [n, "is-done"])), note: "The gap is filled." },
                    { stage: stackHTML(pic([], [], names.map((n) => [n, "is-done"])), rowHTML("Files delayed", [{ t: one ? "3 of 3" : "1 of 3", c: one ? "is-out" : "is-done" }])),
                        note: one ? "<b>Conclusion.</b> One loss delayed all three files." : "<b>Conclusion.</b> One loss delayed one file, at the price of three handshakes." },
                ];
            },
        };
    }

    /* ---- 68. HTTP/3 */
    {
        VIZ["t68-first-visit"] = {
            title: "The first HTTP/3 request, from DNS to answer",
            legend: [["lg-act", "this step"], ["lg-done", "complete"]],
            build() {
                const actors = [{ id: "d", t: "DNS" }, { id: "c", t: "Laptop" }, { id: "s", t: "h3 server" }];
                return lanesFrames(actors, [
                    { state: { c: "has a URL" }, note: "Asha opens <code>https://h3.lanterncycles.example/bikes.json</code>. The URL does not name a version." },
                    { from: "c", to: "d", t: "HTTPS record?", note: "The client asks DNS for the <code>HTTPS</code> record as well as the address." },
                    { from: "d", to: "c", t: "alpn=\"h3,h2\"", state: { c: "knows h3" }, note: "The record says that this name speaks <code>h3</code>. No TCP visit is needed." },
                    { from: "c", to: "s", t: "QUIC Initial: hello", time: "0 ms", state: { c: "handshake" }, note: "The first UDP datagram is 1200 bytes. It holds the TLS hello and offers ALPN <code>h3</code>." },
                    { from: "s", to: "c", t: "TLS + SETTINGS", time: "24 ms", state: { s: "stream 3 open" }, note: "The server finishes its side of TLS and already sends <code>SETTINGS</code> on its control stream, number 3." },
                    { from: "c", to: "s", t: "finished + SETTINGS", time: "26 ms", note: "The client finishes TLS and opens its control stream (2) and compression streams (6 and 10)." },
                    { from: "c", to: "s", t: "stream 0: GET", time: "26 ms", state: { c: "waiting" }, note: "The request is one <code>HEADERS</code> frame on stream 0, 53 bytes, sent together with the last handshake data." },
                    { at: "s", t: "reads the file", state: { s: "answering" }, note: "The server decodes the headers with QPACK and finds <code>/bikes.json</code>." },
                    { from: "s", to: "c", t: "stream 0: 200 + data", time: "51 ms", note: "<code>HEADERS</code> and <code>DATA</code> come back on the same stream, and the stream is closed." },
                    { hl: { c: "done", s: "done" }, state: { c: "has the list", s: "stream 0 done" }, note: "<b>Conclusion.</b> One round trip to connect, one to ask and answer: about 51 ms on a 24 ms path." },
                ]);
            },
        };

        VIZ["t68-q-discover"] = {
            title: "What the phone knows before it connects",
            legend: [["lg-act", "this step"], ["lg-done", "complete"]],
            options: [{ value: "alt", label: "Header only" }, { value: "dns", label: "HTTPS record" }],
            build(opt = "alt") {
                const actors = [{ id: "d", t: "DNS" }, { id: "c", t: "Dora's phone" }, { id: "s", t: "h3 server" }];
                if (opt === "dns") {
                    return lanesFrames(actors, [
                        { state: { c: "knows nothing" }, note: "Dora's first visit. The zone has an <code>HTTPS</code> record." },
                        { from: "c", to: "d", t: "HTTPS record?", note: "The phone asks for it with the address." },
                        { from: "d", to: "c", t: "alpn=\"h3,h2\"", state: { c: "knows h3" }, note: "The answer says that the server speaks <code>h3</code>." },
                        { from: "c", to: "s", t: "QUIC hello", note: "The first connection already uses UDP." },
                        { from: "s", to: "c", t: "handshake", note: "TLS completes inside QUIC." },
                        { from: "c", to: "s", t: "GET over HTTP/3", note: "The first request is HTTP/3." },
                        { hl: { c: "done" }, note: "<b>Conclusion.</b> A DNS record can bring HTTP/3 to the very first visit." },
                    ]);
                }
                return lanesFrames(actors, [
                    { state: { c: "knows nothing" }, note: "Dora's first visit. There is no <code>HTTPS</code> record." },
                    { from: "c", to: "s", t: "TCP + TLS", note: "The phone connects the usual way." },
                    { from: "c", to: "s", t: "GET over HTTP/2", note: "Visit (a) uses HTTP/2." },
                    { from: "s", to: "c", t: "200 + alt-svc", state: { c: "note: 30 days" }, note: "The response says <code>h3=\":443\"</code> with <code>ma=2592000</code>." },
                    { at: "c", t: "20 days pass", k: "cmp", keep: true, state: { c: "note: 10 left" }, note: "The stored note is still valid." },
                    { from: "c", to: "s", t: "QUIC hello", note: "Visit (b) can go straight to UDP 443, if the phone still holds the note." },
                    { from: "c", to: "s", t: "GET over HTTP/3", note: "The request travels on stream 0." },
                    { hl: { c: "done" }, note: "<b>Conclusion.</b> The header helps only from the next connection on." },
                ]);
            },
        };

        VIZ["t68-q-unreachable"] = {
            title: "A port with nobody behind it answers back",
            legend: [["lg-act", "this step"], ["lg-out", "refused"], ["lg-done", "found"]],
            build() {
                const actors = [{ id: "c", t: "Laptop" }, { id: "s", t: "www server", s: "nginx 1.24" }];
                return lanesFrames(actors, [
                    { note: "The web server listens on TCP 443 only." },
                    { from: "c", to: "s", t: "UDP 443, 1200 B", time: "0 ms", note: "Chen's HTTP/3 client sends its first packet." },
                    { from: "s", to: "c", t: "ICMP unreachable", k: "out", time: "24 ms", note: "The server answers that no program has that port open." },
                    { from: "c", to: "s", t: "UDP 443, 1200 B", time: "1 s", note: "This client tries again anyway." },
                    { from: "s", to: "c", t: "ICMP unreachable", k: "out", time: "1.03 s", note: "The same answer comes back." },
                    { at: "c", t: "no alt-svc, no record", k: "cmp", note: "Neither announcement exists for this name." },
                    { hl: { s: "done" }, note: "<b>Conclusion.</b> Nothing is blocked. This site does not offer HTTP/3." },
                ]);
            },
        };

        VIZ["t68-q-retire"] = {
            title: "Withdraw the announcement before the service",
            legend: [["lg-act", "changed now"], ["lg-cmp", "old copies remain"], ["lg-done", "safe"]],
            build() {
                const show = (rec, hdr, port, old, note) => ({
                    stage: stackHTML(
                        rowHTML("HTTPS record", [{ t: rec[0], c: rec[1] }]),
                        rowHTML("alt-svc header", [{ t: hdr[0], c: hdr[1] }]),
                        rowHTML("UDP 443", [{ t: port[0], c: port[1] }]),
                        rowHTML("Cached copies", [{ t: old[0], c: old[1] }])),
                    note,
                });
                const h3 = ['alpn="h3,h2"', ""], ma = ["ma=2592000", ""], open = ["open", ""];
                const h2 = ['alpn="h2"', "is-done"], clr = ["clear", "is-done"];
                return [
                    show(h3, ma, open, ["record 1 h, header 30 days", "is-cmp"], "Both announcements say <code>h3</code>, and clients keep copies of them."),
                    show(['alpn="h2"', "is-act"], ma, open, ["old record: up to 1 h", "is-cmp"], "First the DNS record stops naming <code>h3</code>."),
                    show(h2, ["clear", "is-act"], open, ["header notes: up to 30 days", "is-cmp"], "The server now sends <code>alt-svc: clear</code>. The port stays open."),
                    show(h2, clr, open, ["record copies expired", "is-done"], "After 3,600 s no resolver should still hold the old record."),
                    show(h2, clr, open, ["all notes expired", "is-done"], "After 30 days even a client that never came back has dropped its note."),
                    show(h2, clr, ["closed", "is-act"], ["none", "is-done"], "<b>Conclusion.</b> Stop announcing, wait out the caches, then close the port."),
                ];
            },
        };

        VIZ["t68-q-qpack"] = {
            title: "A lost table change and who waits for it",
            legend: [["lg-act", "this step"], ["lg-out", "lost"], ["lg-cmp", "blocked"], ["lg-done", "decoded"]],
            options: [{ value: "allow", label: "Blocked streams allowed" }, { value: "zero", label: "0 allowed" }],
            build(opt = "allow") {
                const allow = opt === "allow";
                const names = ["encoder stream", "stream 0", "stream 4", "stream 8"];
                const need = allow ? ["adds an entry", "uses new entry", "uses new entry", "static only"] : ["adds an entry", "written in full", "written in full", "static only"];
                const show = (v, note) => ({
                    stage: tableHTML(allow ? "Client allows blocked streams" : "Client allows none", ["Stream", "Content", "At the client"],
                        names.map((n, i) => [n, need[i], v[i][0]]), Object.fromEntries(v.map((x, i) => [i + ",2", x[1]]).filter((x) => x[1]))),
                    note,
                });
                const way = ["on the way", "act"], lost = ["lost", "out"], ok = ["decoded", "done"], blocked = ["blocked", "cmp"];
                const s04 = allow ? blocked : ok;
                return [
                    show([way, way, way, way], allow ? "The server adds a header to the table and uses it in two responses." : "The server may not use the new entry yet, so it writes the header out in full."),
                    show([lost, way, way, way], "The packet with the table change is lost."),
                    show([lost, s04, way, way], allow ? "Stream 0 arrives but points to an entry the client does not have." : "Stream 0 needs nothing from the table change, so it is decoded."),
                    show([lost, s04, s04, ok], allow ? "Stream 4 waits too. Stream 8 needs no new entry." : "Streams 4 and 8 are decoded as well."),
                    show([["sent again", "act"], s04, s04, ok], "QUIC sends the lost data again."),
                    show([["arrived", "done"], ok, ok, ok], "<b>Conclusion.</b> " + (allow ? "Streams 0 and 4 waited for another stream's data." : "Nothing waited; the price was a few more bytes.")),
                ];
            },
        };
    }

    /* ---- 69. WebSocket, SSE and Real-Time Channels */
    {
        VIZ["t69-life"] = {
            title: "The life of one WebSocket connection",
            legend: [["lg-act", "this step"], ["lg-done", "complete"]],
            build() {
                return lanesFrames([{ id: "c", t: "Laptop" }, { id: "s", t: "Web server" }], [
                    { state: { c: "no channel", s: "listening" }, note: "The laptop wants live updates. It must be the one to open the connection." },
                    { from: "c", to: "s", t: "TCP + TLS handshakes", note: "First the usual TCP and TLS handshakes on port <code>443</code>." },
                    { from: "c", to: "s", t: "GET /ws, Upgrade: websocket", state: { c: "asked" }, note: "An HTTP/1.1 request asks to switch protocols and carries a random key." },
                    { from: "s", to: "c", t: "101 Switching Protocols", state: { c: "open", s: "open" }, note: "The reply carries <code>Sec-WebSocket-Accept</code>. From now on the bytes are frames." },
                    { from: "c", to: "s", t: "text, masked, 21 B", note: "The laptop sends <code>hello from the laptop</code>. Client frames are masked." },
                    { from: "s", to: "c", t: "text, 27 B", note: "The echo comes back without a mask." },
                    { from: "s", to: "c", t: "text, 36 B: available 2", note: "About a second later the server speaks first. No request was needed." },
                    { from: "s", to: "c", t: "text, 36 B: available 1", note: "Another update, with only 2 bytes of frame header." },
                    { from: "s", to: "c", t: "text, 36 B: available 0", note: "The third update arrives." },
                    { from: "c", to: "s", t: "close 1000", state: { c: "closing" }, note: "The laptop starts the close with code <code>1000</code>." },
                    { from: "s", to: "c", t: "close 1000", state: { c: "closed", s: "closed" }, note: "The server answers with the same code, and TCP can end." },
                    { hl: { c: "done", s: "done" }, note: "<b>Conclusion.</b> One upgrade, then both sides send whenever they like until a close frame." },
                ]);
            },
        };

        VIZ["t69-q-cost"] = {
            title: "What one hour costs for 200 waiting customers",
            legend: [["lg-act", "new figure"], ["lg-done", "result"]],
            options: [{ value: "poll", label: "Poll every 5 s" }, { value: "sse", label: "SSE stream" }],
            build(opt = "poll") {
                const cols = ["Quantity", "Value"];
                const run = (rows, notes) => rows.map((r, i) => ({ stage: tableHTML(opt === "poll" ? "Polling" : "SSE", cols, rows.slice(0, i + 1), { [i]: i === rows.length - 1 ? "done" : "act" }), note: notes[i] }));
                if (opt === "poll") return run([
                    ["Customers", "200"], ["Time between polls", "5 s"], ["Requests per second", "40"], ["Polls per client per hour", "720"],
                    ["Bytes per poll", "672 B"], ["Per client per hour", "483,840 B"], ["All clients per hour", "about 97 MB"],
                ], ["200 customers keep the page open.", "Each asks every 5 seconds.", "<code>200 ÷ 5 = 40</code> requests a second.", "<code>3,600 ÷ 5 = 720</code>.",
                    "Request, reply headers and body: <code>96 + 302 + 274</code>.", "<code>720 × 672</code>.", "<b>Conclusion.</b> About 97 MB an hour, and almost all of it says nothing new."]);
                return run([
                    ["Customers", "200 open streams"], ["Comments per hour", "240"], ["Comment bytes", "720 B"], ["2 updates", "106 B"],
                    ["Opening exchange", "about 400 B"], ["Per client per hour", "about 1,226 B"], ["All clients per hour", "about 0.25 MB"],
                ], ["Each customer holds one stream open.", "One comment every 15 s: <code>3,600 ÷ 15 = 240</code>.", "<code>240 × 3 B</code>.", "<code>2 × 53 B</code>.",
                    "One request and its reply headers, once.", "<code>720 + 106 + 400</code>.", "<b>Conclusion.</b> About 0.25 MB an hour, and news arrives at once."]);
            },
        };

        VIZ["t69-q-frame"] = {
            title: "Decoding 88 82 85 7b f4 a5 86 93",
            legend: [["lg-act", "reading now"], ["lg-done", "read"]],
            build() {
                const bytes = ["88", "82", "85", "7b", "f4", "a5", "86", "93"];
                const show = (on, seen, rows) => stackHTML(chipsHTML(bytes, Object.fromEntries(bytes.map((b, i) => [i, on.includes(i) ? "is-act" : i < seen ? "is-done" : ""]))), tableHTML("Meaning", ["Field", "Value"], rows, rows.length ? { [rows.length - 1]: "act" } : {}));
                const r = [["FIN, opcode", "1, close"], ["MASK, length", "1, 2 bytes"], ["Sender", "client"], ["Masking key", "85 7b f4 a5"], ["86 XOR 85", "03"], ["93 XOR 7b", "e8"], ["Close code", "1000 normal"]];
                return [
                    { stage: show([], 0, []), note: "Eight bytes of TCP payload." },
                    { stage: show([0], 0, r.slice(0, 1)), note: "<code>88</code> = <code>1000 1000</code>: last fragment, opcode 8." },
                    { stage: show([1], 1, r.slice(0, 2)), note: "<code>82</code> = <code>1000 0010</code>: masked, 2 bytes of payload." },
                    { stage: show([1], 2, r.slice(0, 3)), note: "Only clients mask, so the client sent it." },
                    { stage: show([2, 3, 4, 5], 2, r.slice(0, 4)), note: "The next four bytes are the key." },
                    { stage: show([2, 6], 6, r.slice(0, 5)), note: "First payload byte XOR first key byte." },
                    { stage: show([3, 7], 7, r.slice(0, 6)), note: "Second payload byte XOR second key byte." },
                    { stage: show([6, 7], 6, r), note: "<b>Conclusion.</b> <code>0x03e8</code> is 1000: the client closed normally." },
                ];
            },
        };

        VIZ["t69-q-timeout"] = {
            title: "A quiet channel against a 60 s timer",
            legend: [["lg-act", "now"], ["lg-done", "alive"], ["lg-out", "cut"]],
            options: [{ value: "no", label: "No pings" }, { value: "ping", label: "Ping every 25 s" }],
            build(opt = "no") {
                const ping = opt === "ping";
                const x = (s) => 0.02 + s / 100;
                const frame = (now, marks, note) => ({ stage: timelineHTML(640, [{ label: "messages", marks }], [{ at: x(0), label: "0 s" }, { at: x(30), label: "30 s" }, { at: x(60), label: "60 s" }, { at: x(90), label: "90 s" }], x(now)), note });
                const m = (s, t, state) => ({ at: x(s), label: t, state });
                const last = m(3, "3", "n-done");
                if (!ping) return [
                    frame(0, [], "The limit is <code>60 s</code> of quiet."),
                    frame(3, [last], "The last change is sent at 3 s. The timer restarts."),
                    frame(30, [last], "Nothing happens for a long time. 27 s of quiet."),
                    frame(55, [last], "52 s of quiet. The channel still looks open."),
                    frame(63, [last, m(63, "X", "n-out")], "At <code>3 + 60 = 63 s</code> nginx closes. No close frame: the browser reports 1006."),
                    frame(80, [last, m(63, "X", "n-out")], "<b>Conclusion.</b> A drop after a fixed quiet time is a timer."),
                ];
                const p1 = m(28, "P", "n-act"), p2 = m(53, "P", "n-act"), p3 = m(78, "P", "n-act");
                return [
                    frame(0, [], "The same channel, with a ping 25 s after the last message."),
                    frame(3, [last], "The last change is sent at 3 s."),
                    frame(32, [last, p1], "Ping at 28 s. The timer restarts."),
                    frame(57, [last, p1, p2], "Ping at 53 s. Again only 25 s of quiet had passed."),
                    frame(63, [last, p1, p2], "63 s passes and nothing happens. The next limit is <code>53 + 60 = 113 s</code>."),
                    frame(82, [last, p1, p2, p3], "<b>Conclusion.</b> Pings shorter than the timer keep the channel open."),
                ];
            },
        };
    }

    /* ---- 70. The TLS 1.3 Handshake in Depth */
    {
        VIZ["t70-handshake"] = {
            title: "A full TLS 1.3 handshake and the keys it unlocks",
            legend: [["lg-act", "this step"], ["lg-done", "complete"]],
            build() {
                const actors = [{ id: "c", t: "Asha's laptop" }, { id: "s", t: "Web server" }];
                return lanesFrames(actors, [
                    { state: { c: "no keys", s: "no keys" }, note: "TCP is open. The laptop wants <code>/bikes.json</code>." },
                    { from: "c", to: "s", t: "ClientHello", time: "26 ms", state: { c: "2 shares sent" }, note: "Offers, the name, and shares for <code>X25519MLKEM768</code> and <code>secp256r1</code>. Readable." },
                    { at: "s", t: "picks secp256r1", state: { s: "has secret" }, note: "The server picks one suite and one share. It can now compute the shared secret." },
                    { from: "s", to: "c", t: "ServerHello", time: "50 ms", state: { s: "handshake keys", c: "handshake keys" }, note: "With the server's share the laptop computes the same secret. Both derive handshake keys." },
                    { from: "s", to: "c", t: "EncryptedExtensions", note: "From here the bytes are encrypted. This carries the chosen ALPN protocol." },
                    { from: "s", to: "c", t: "Certificate (1147 B)", note: "Leaf and intermediate. A watcher on the path cannot read them." },
                    { from: "s", to: "c", t: "CertificateVerify", note: "A signature over all messages so far. Only the private key holder can make it." },
                    { from: "s", to: "c", t: "Finished", note: "An HMAC over all messages so far." },
                    { at: "c", t: "checks all three", state: { c: "checking" }, note: "Certificate chain and name, signature, Finished. Any failure ends with an alert." },
                    { from: "c", to: "s", t: "Finished", time: "52 ms", state: { c: "data keys", s: "data keys" }, note: "The client's own check value. Both switch to application keys." },
                    { from: "c", to: "s", t: "GET /bikes.json", time: "52 ms", note: "The request leaves right behind Finished." },
                    { from: "s", to: "c", t: "tickets and reply", time: "74 ms", hl: { c: "done", s: "done" }, note: "<b>Conclusion.</b> The handshake took one round trip, and everything private was encrypted." },
                ]);
            },
        };

        VIZ["t70-q-retry"] = {
            title: "A wrong guess costs one round trip",
            legend: [["lg-act", "this step"], ["lg-out", "no fit"], ["lg-done", "complete"]],
            options: [{ value: "retry", label: "Share for X25519 only" }, { value: "fit", label: "Share for P-256 first" }],
            build(opt = "retry") {
                const actors = [{ id: "c", t: "Laptop" }, { id: "s", t: "Server", s: "accepts P-256" }];
                const start = { state: { c: "lists 2 groups" }, note: "The server accepts only P-256. The client lists X25519 and P-256." };
                if (opt === "fit") {
                    return lanesFrames(actors, [
                        start,
                        { from: "c", to: "s", t: "Hello + P-256 share", note: "The client guesses right." },
                        { at: "s", t: "share fits", k: "done", note: "The server can compute the secret at once." },
                        { from: "s", to: "c", t: "ServerHello, ...", note: "One exchange gives keys, certificate and Finished." },
                        { from: "c", to: "s", t: "Finished", note: "The client confirms." },
                        { hl: { c: "done", s: "done" }, state: { c: "secure", s: "secure" }, note: "<b>Conclusion.</b> A share that fits costs one round trip." },
                    ]);
                }
                return lanesFrames(actors, [
                    start,
                    { from: "c", to: "s", t: "Hello + X25519 share", time: "24 ms", note: "Only one share is sent." },
                    { at: "s", t: "no share fits", k: "out", note: "P-256 is listed, but there is no share for it." },
                    { from: "s", to: "c", t: "HelloRetryRequest", time: "48 ms", note: "The server names the group it wants: <code>secp256r1</code>." },
                    { from: "c", to: "s", t: "Hello + P-256 share", time: "49 ms", note: "A second ClientHello." },
                    { from: "s", to: "c", t: "ServerHello, ...", time: "73 ms", note: "Now the normal handshake continues." },
                    { hl: { c: "done", s: "done" }, state: { c: "secure", s: "secure" }, note: "<b>Conclusion.</b> The wrong guess added 24 ms, one round trip." },
                ]);
            },
        };

        VIZ["t70-q-bytes"] = {
            title: "Counting the client's Finished packet",
            legend: [["lg-act", "added now"], ["lg-cmp", "already counted"]],
            build() {
                const head = (s) => ["Eth+IP+TCP", "66 B", s];
                const ccs = (s) => ["ChangeCipherSpec", "6 B", s];
                const at = (parts, total, note) => ({ stage: stackHTML(packetHTML(parts, { title: "one frame" }), rowHTML("Total", [{ t: total, c: "is-act" }])), note });
                return [
                    at([head("act")], "66 bytes", "Start with the 66 bytes of Ethernet, IP and TCP headers."),
                    at([head("cmp"), ccs("act")], "72 bytes", "The dummy record: 5 header + 1."),
                    at([head("cmp"), ccs("cmp"), ["record header", "5 B", "act"]], "77 bytes", "The encrypted record has its own header."),
                    at([head("cmp"), ccs("cmp"), ["record header", "5 B", "cmp"], ["Finished", "52 B", "act"]], "129 bytes", "Then the message itself."),
                    at([head("cmp"), ccs("cmp"), ["record header", "5 B", "cmp"], ["Finished", "52 B", "cmp"], ["type", "1 B", "act"]], "130 bytes", "The real content type hides inside the encryption."),
                    at([head("cmp"), ccs("cmp"), ["record header", "5 B", "cmp"], ["Finished", "52 B", "cmp"], ["type", "1 B", "cmp"], ["tag", "16 B", "act"]], "146 bytes", "<b>Conclusion.</b> With the tag the frame is <code>146</code> bytes, as captured."),
                ];
            },
        };

        VIZ["t70-q-replay"] = {
            title: "The same early data, sent twice",
            legend: [["lg-act", "this step"], ["lg-out", "harm or refusal"], ["lg-done", "once"]],
            options: [{ value: "open", label: "Early data for everything" }, { value: "guard", label: "425 for bookings" }],
            build(opt = "open") {
                const actors = [{ id: "c", t: "Client" }, { id: "s", t: "Web server", s: "0 bookings" }];
                const first = { from: "c", to: "s", t: "Hello + early POST", note: "Ticket and request travel in the first flight." };
                if (opt === "open") {
                    return lanesFrames(actors, [
                        { note: "The client holds a ticket that allows early data." },
                        first,
                        { from: "s", to: "c", t: "201 Created", state: { s: "1 booking" }, note: "The server books at once." },
                        { from: "c", to: "s", t: "same bytes again", k: "out", note: "The same early data is sent again, as an attacker with a copy could." },
                        { from: "s", to: "c", t: "201 Created", k: "out", state: { s: "2 bookings" }, note: "The server accepts it a second time." },
                        { hl: { s: "out" }, note: "<b>Conclusion.</b> TLS did not stop the replay. One intent became two bookings." },
                    ]);
                }
                return lanesFrames(actors, [
                    { note: "The same client and ticket. The booking path now checks for early data." },
                    first,
                    { from: "s", to: "c", t: "425 Too Early", k: "out", note: "The server does not act on early data here." },
                    { from: "c", to: "s", t: "same bytes again", note: "A replay arrives." },
                    { from: "s", to: "c", t: "425 Too Early", k: "out", note: "It is refused too." },
                    { from: "c", to: "s", t: "POST after handshake", note: "The real client repeats the request after Finished." },
                    { from: "s", to: "c", t: "201 Created", k: "done", state: { s: "1 booking" }, hl: { s: "done" }, note: "<b>Conclusion.</b> The booking happens once." },
                ]);
            },
        };

        VIZ["t70-q-pq"] = {
            title: "The offer and the choice",
            legend: [["lg-act", "looked at now"], ["lg-done", "used for the key"], ["lg-out", "not used"]],
            build() {
                const nodes = {
                    h: { x: 20, y: 20, w: 190, h: 48, label: "X25519MLKEM768" },
                    p: { x: 20, y: 110, w: 190, h: 48, label: "secp256r1" },
                    s: { x: 260, y: 65, w: 160, h: 48, label: "Server picks" },
                    k: { x: 480, y: 65, w: 170, h: 48, label: "Session key" },
                };
                const edges = [{ a: "h", b: "s" }, { a: "p", b: "s" }, { a: "s", b: "k" }];
                const at = (st, note) => ({ stage: scene(680, 180, nodes, edges, st), note });
                return [
                    at({}, "The client offers two shares."),
                    at({ n: { h: "n-act", p: "n-act" }, e: { "h>s": "e-act", "p>s": "e-act" } }, "Both travel in the ClientHello."),
                    at({ n: { s: "n-act", h: "n-out" }, sub: { s: "OpenSSL 3.0.13", h: "not known" } }, "This library does not know group 4588."),
                    at({ n: { s: "n-act", p: "n-done", h: "n-out" }, e: { "p>s": "e-done" }, sub: { h: "not used" } }, "It picks secp256r1."),
                    at({ n: { p: "n-done", h: "n-out", k: "n-act" }, e: { "s>k": "e-act" }, sub: { k: "classical only", h: "not used" } }, "The key is built from the classical secret alone."),
                    at({ n: { h: "n-out", p: "n-done", k: "n-out" }, e: { "p>s": "e-done" }, sub: { k: "breakable later", h: "not used" } }, "<b>Conclusion.</b> Check what the server chose, not what the client offered."),
                ];
            },
        };
    }

    /* ---- 71. Certificates and PKI */
    {
        VIZ["t71-path"] = {
            title: "The laptop validates the website's certificate",
            legend: [["lg-act", "being checked"], ["lg-done", "passed"], ["lg-cmp", "waiting"], ["lg-out", "failed"]],
            options: [{ value: "full", label: "Server sends the chain" }, { value: "leaf", label: "Intermediate missing" }],
            build(opt = "full") {
                const show = (rows, marks, checks, cm) => stackHTML(
                    tableHTML("Path, leaf first", ["Depth", "Subject", "Signed by"], rows, marks),
                    rowHTML("Checks", checks.map((t, i) => ({ t, c: cm[i] || "is-ghost" }))));
                const leaf = ["0", "www (leaf)", "Issuing CA"], mid = ["1", "Issuing CA", "Root CA"], root = ["2", "Root CA", "itself"];
                const names = ["signature", "dates", "CA rights", "name"];
                if (opt === "leaf") {
                    return [
                        { stage: show([leaf], { 0: "act" }, names, {}), note: "The server sends only the leaf. Its issuer is the Issuing CA." },
                        { stage: show([leaf, ["1", "?", "?"]], { 0: "cmp", 1: "act" }, names, {}), note: "The laptop looks for the Issuing CA: not sent, and not in the trust store." },
                        { stage: show([leaf, ["1", "?", "?"]], { 0: "cmp", 1: "out" }, names, { 0: "is-out" }), note: "Without the issuer's public key the signature cannot be checked." },
                        { stage: show([leaf, ["1", "missing", "—"]], { 0: "out", 1: "out" }, names, { 0: "is-out" }), note: "The result is error <code>20</code>: unable to get local issuer certificate." },
                        { stage: show([leaf, mid, root], { 1: "act" }, names, {}), note: "The fix is on the server: send the leaf and then the Issuing CA." },
                        { stage: show([leaf, mid, root], { 0: "done", 1: "done", 2: "done" }, names, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "<b>Conclusion.</b> A hole in the path is a server fault, even if some clients can work around it." },
                    ];
                }
                return [
                    { stage: show([], {}, names, {}), note: "The laptop wants <code>www.lanterncycles.example</code>. It holds one root in <code>root.pem</code>." },
                    { stage: show([leaf], { 0: "act" }, names, {}), note: "The leaf arrives first. It names its issuer." },
                    { stage: show([leaf, mid], { 0: "cmp", 1: "act" }, names, {}), note: "The server also sends the Issuing CA. It is only a helper until checked." },
                    { stage: show([leaf, mid, root], { 0: "cmp", 1: "cmp", 2: "act" }, names, {}), note: "The path ends at the Root CA, which is in the trust store." },
                    { stage: show([leaf, mid, root], { 0: "cmp", 1: "act", 2: "done" }, names, { 0: "is-act" }), note: "The root's public key checks the signature on the Issuing CA." },
                    { stage: show([leaf, mid, root], { 0: "cmp", 1: "act", 2: "done" }, names, { 0: "is-done", 1: "is-done", 2: "is-act" }), note: "The Issuing CA is in date, says <code>CA:TRUE</code> and may sign certificates." },
                    { stage: show([leaf, mid, root], { 0: "act", 1: "done", 2: "done" }, names, { 0: "is-act" }), note: "The Issuing CA's public key checks the signature on the leaf." },
                    { stage: show([leaf, mid, root], { 0: "act", 1: "done", 2: "done" }, names, { 0: "is-done", 1: "is-act", 2: "is-done" }), note: "The leaf runs from 1 Dec 2026 to 1 Mar 2027. Today is 30 Dec 2026." },
                    { stage: show([leaf, mid, root], { 0: "act", 1: "done", 2: "done" }, names, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-act" }), note: "Now the name: <code>www.lanterncycles.example</code> is in the SAN." },
                    { stage: show([leaf, mid, root], { 0: "done", 1: "done", 2: "done" }, names, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "<b>Conclusion.</b> Chain and name pass. The handshake must still prove the private key." },
                ];
            },
        };

        VIZ["t71-q-wildcard"] = {
            title: "Five names against one wildcard certificate",
            legend: [["lg-act", "testing"], ["lg-done", "accepted"], ["lg-out", "refused"]],
            build() {
                const asked = [["www.lanterncycles.example", "3", "*"], ["api.lanterncycles.example", "3", "*"], ["lanterncycles.example", "2", "bare entry"], ["till.shop.lanterncycles.example", "4", "none"], ["203.0.113.10", "IP", "none"]];
                const why = ["<code>www</code> takes the place of the star.", "<code>api</code> takes the place of the star.", "Two labels: the star needs one more, but the second entry matches.", "Four labels: no entry has four.", "An IP address needs an IP entry. There is none."];
                const ok = [true, true, true, false, false];
                const show = (n, now) => tableHTML("SAN: *.lanterncycles.example, lanterncycles.example", ["Asked for", "Labels", "Entry"],
                    asked.slice(0, n).map((r, i) => (i === now ? [r[0], r[1], "?"] : r)),
                    Object.fromEntries(asked.slice(0, n).map((r, i) => [i, i === now ? "act" : ok[i] ? "done" : "out"])));
                const frames = [{ stage: show(0, -1), note: "Test each name against both entries, label by label." }];
                asked.forEach((r, i) => {
                    frames.push({ stage: show(i + 1, i), note: `Lay <code>${r[0]}</code> over the entries.` });
                    frames.push({ stage: show(i + 1, -1), note: why[i] });
                });
                frames.push({ stage: stackHTML(show(5, -1), rowHTML("Result", [{ t: "3 accepted", c: "is-done" }, { t: "2 refused", c: "is-out" }])), note: "<b>Conclusion.</b> A star is one DNS label, never more and never an address." });
                return frames;
            },
        };

        VIZ["t71-q-renew"] = {
            title: "A 60-day job against a 47-day certificate",
            legend: [["lg-done", "valid certificate"], ["lg-out", "expired"], ["lg-act", "job runs"]],
            options: [{ value: "fixed", label: "Every 60 days" }, { value: "share", label: "At two thirds" }],
            build(opt = "fixed") {
                const at = (d) => (d + 5) / 85;
                const span = (a, b) => (b - a) / 85;
                const line = (bars, job) => timelineHTML(640, [{ label: "Certificate", marks: bars }, { label: "Job", marks: job }],
                    [{ at: 0, label: "1 Apr" }, { at: at(31), label: "2 May" }, { at: at(47), label: "18 May" }, { at: at(60), label: "31 May" }]);
                const bar = (a, b, label, state) => ({ at: at(a), width: span(a, b), label, state });
                const dot = (d, label, state) => ({ at: at(d), label, state });
                if (opt === "share") {
                    return [
                        { stage: line([bar(0, 47, "47 days", "n-done")], [dot(0, "J", "n-done")]), note: "1 April: a new certificate, good until 18 May." },
                        { stage: line([bar(0, 47, "47 days", "n-done")], [dot(0, "J", "n-done"), dot(31, "J", "n-act")]), note: "Day 31, 2 May: the job renews. 16 days are still left." },
                        { stage: line([bar(0, 31, "old", "n-idle"), bar(31, 78, "new: 47 days", "n-done")], [dot(31, "J", "n-done")]), note: "The new certificate takes over after the server reloads." },
                        { stage: line([bar(0, 31, "old", "n-idle"), bar(31, 78, "new: 47 days", "n-done")], [dot(31, "J", "n-done"), dot(62, "J", "n-act")]), note: "The next renewal comes 31 days later, long before the end." },
                        { stage: stackHTML(line([bar(0, 31, "old", "n-idle"), bar(31, 78, "new: 47 days", "n-done")], [dot(31, "J", "n-done"), dot(62, "J", "n-done")]), rowHTML("Per year", [{ t: "about 12 certificates", c: "is-cmp" }])), note: "That is about 12 certificates a year, so no person should do it by hand." },
                        { stage: stackHTML(line([bar(0, 31, "old", "n-idle"), bar(31, 62, "second", "n-done"), bar(62, 80, "third", "n-done")], [dot(31, "J", "n-done"), dot(62, "J", "n-done")]), rowHTML("Outage", [{ t: "0 days", c: "is-done" }])), note: "<b>Conclusion.</b> A rule tied to the lifetime keeps working when the lifetime changes." },
                    ];
                }
                return [
                    { stage: line([bar(0, 47, "47 days", "n-done")], [dot(0, "J", "n-done")]), note: "1 April: the job runs and gets 47 days." },
                    { stage: line([bar(0, 47, "47 days", "n-act")], [dot(0, "J", "n-done")]), note: "Nothing is planned until day 60." },
                    { stage: line([bar(0, 47, "47 days", "n-done"), bar(47, 60, "expired", "n-out")], [dot(0, "J", "n-done")]), note: "18 May: the certificate ends. Every client now gets an error." },
                    { stage: line([bar(0, 47, "47 days", "n-done"), bar(47, 60, "expired", "n-out")], [dot(0, "J", "n-done"), dot(60, "J", "n-act")]), note: "31 May: the job finally runs." },
                    { stage: line([bar(0, 47, "47 days", "n-done"), bar(47, 60, "expired", "n-out"), bar(60, 80, "new", "n-done")], [dot(0, "J", "n-done"), dot(60, "J", "n-done")]), note: "The new certificate ends the outage, once the server has reloaded." },
                    { stage: stackHTML(line([bar(0, 47, "47 days", "n-done"), bar(47, 60, "expired", "n-out"), bar(60, 80, "new", "n-done")], [dot(60, "J", "n-done")]), rowHTML("Outage", [{ t: "13 days", c: "is-out" }])), note: "<b>Conclusion.</b> A fixed interval longer than the lifetime guarantees an outage." },
                ];
            },
        };

        VIZ["t71-q-revoked"] = {
            title: "What two clients check for a revoked certificate",
            legend: [["lg-act", "checking now"], ["lg-done", "passed"], ["lg-out", "rejects"], ["lg-idle", "not looked at"]],
            options: [{ value: "no", label: "Does not check" }, { value: "yes", label: "Checks revocation" }],
            build(opt = "no") {
                const rows = [["signature chain"], ["validity dates"], ["name in SAN"], ["revocation"]];
                const show = (marks, chips) => stackHTML(tableHTML("test.pem, serial 1000", ["Check"], rows, marks), rowHTML("Client", chips));
                const wait = [{ t: "deciding", c: "is-cmp" }];
                const frames = [
                    { stage: show({}, wait), note: "The CA has revoked serial <code>1000</code>. The server still presents it." },
                    { stage: show({ 0: "act" }, wait), note: "The signature still checks. Revocation changes nothing in the file." },
                    { stage: show({ 0: "done", 1: "act" }, wait), note: "The dates are fine: it was issued today for 90 days." },
                    { stage: show({ 0: "done", 1: "done", 2: "act" }, wait), note: "The name matches <code>test.lanterncycles.example</code>." },
                ];
                if (opt === "no") {
                    frames.push({ stage: show({ 0: "done", 1: "done", 2: "done", 3: "idle" }, wait), note: "Nothing asks about revocation, even though a list exists." });
                    frames.push({ stage: show({ 0: "done", 1: "done", 2: "done", 3: "idle" }, [{ t: "connects: 200", c: "is-out" }]), note: "<b>Conclusion.</b> A client that does not look accepts a revoked certificate." });
                } else {
                    frames.push({ stage: show({ 0: "done", 1: "done", 2: "done", 3: "act" }, wait), note: "The client looks up serial <code>1000</code> in the CRL or OCSP answer." });
                    frames.push({ stage: show({ 0: "done", 1: "done", 2: "done", 3: "out" }, [{ t: "rejects: revoked", c: "is-done" }]), note: "<b>Conclusion.</b> Only a client that checks, and gets the data, stops here." });
                }
                return frames;
            },
        };

        VIZ["t71-q-caa"] = {
            title: "The CA climbs the name tree looking for CAA",
            legend: [["lg-act", "asking"], ["lg-done", "record found"], ["lg-out", "refused"], ["lg-idle", "nothing there"]],
            build() {
                const net = {
                    W: 680, H: 230,
                    nodes: {
                        ca: { x: 100, y: 100, t: "backup-ca", type: "server" },
                        api: { x: 500, y: 50, t: "api.lanterncycles.example", type: "host", w: 230 },
                        apex: { x: 500, y: 160, t: "lanterncycles.example", type: "host", w: 230 },
                    },
                    links: [["ca", "api"], ["ca", "apex"]],
                };
                return topoFrames(net, [
                    { n: { ca: "act" }, note: "The CA is asked for <code>api.lanterncycles.example</code>." },
                    { n: { api: "act" }, l: { "ca-api": "act" }, pk: { on: "ca-api", f: 0.5, t: "CAA?" }, note: "It asks for CAA at the full name first." },
                    { n: { api: "idle" }, s: { api: "no CAA" }, pk: { on: "ca-api", f: 0.5, t: "empty", k: "cmp" }, note: "The answer is empty, so the search goes on." },
                    { n: { apex: "act" }, l: { "ca-apex": "act" }, s: { api: "no CAA" }, pk: { on: "ca-apex", f: 0.5, t: "CAA?" }, note: "It removes the left label and asks at <code>lanterncycles.example</code>." },
                    { n: { apex: "done" }, s: { api: "no CAA", apex: "issue: lantern-lab-ca" }, pk: { on: "ca-apex", f: 0.5, t: "1 record", k: "done" }, note: "Here is a record. It names only <code>lantern-lab-ca.example</code>." },
                    { n: { ca: "out", apex: "done" }, s: { api: "no CAA", apex: "issue: lantern-lab-ca", ca: "refuses" }, note: "<code>backup-ca.example</code> is not listed, so it must refuse." },
                    { n: { apex: "act" }, s: { api: "no CAA", apex: "two issue records" }, note: "Chen adds a second <code>issue</code> record at the parent." },
                    { n: { ca: "done", apex: "done" }, l: { "ca-apex": "done" }, s: { api: "no CAA", apex: "two issue records", ca: "may issue" }, note: "<b>Conclusion.</b> The closest CAA set up the tree decides, and it now lists both CAs." },
                ]);
            },
        };
    }

    /* ---- 72. TLS in Operation */
    {
        VIZ["t72-where-tls-ends"] = {
            title: "One request, three places TLS can end",
            legend: [["lg-act", "moving now"], ["lg-done", "encrypted leg"], ["lg-out", "readable leg"]],
            options: [{ value: "term", label: "Terminate" }, { value: "re", label: "Re-encrypt" }, { value: "pass", label: "Pass through" }],
            build(opt = "term") {
                const proxySub = { term: "key here", re: "key here", pass: "no key" }[opt];
                const net = {
                    W: 680, H: 190,
                    nodes: {
                        c: { x: 70, y: 80, t: "Client", s: "198.51.100.7", type: "host" },
                        p: { x: 340, y: 80, t: "Balancer", s: ".100 " + proxySub, type: "switch" },
                        w: { x: 610, y: 80, t: "Web server", s: "203.0.113." + (opt === "term" ? "11" : "10"), type: "server" },
                    },
                    links: [["c", "p", ""], ["p", "w", ""]],
                };
                const second = opt === "term" ? "out" : "done";
                const head = [
                    { n: { c: "act" }, note: "A client wants a page. The balancer stands in front of the web server." },
                    { n: { c: "act" }, l: { "c-p": "act" }, pk: { on: "c-p", t: "ClientHello" }, note: "The ClientHello carries the server name, readable on the way." },
                ];
                if (opt === "pass") {
                    return topoFrames(net, head.concat([
                        { n: { p: "act" }, pk: { at: "p", t: "reads SNI" }, note: "The balancer picks a server from the address, port and SNI. It has no key." },
                        { l: { "c-p": "done", "p-w": "act" }, pk: { on: "p-w", t: "ClientHello" }, note: "It forwards the same bytes to the web server." },
                        { n: { w: "act" }, l: { "c-p": "done", "p-w": "done" }, pk: { at: "w", t: "certificate" }, note: "The web server holds the key and completes the handshake with the client." },
                        { l: { "c-p": "done", "p-w": "act" }, pk: { on: "p-w", t: "encrypted" }, note: "The request passes the balancer as scrambled bytes." },
                        { n: { p: "cmp" }, l: { "c-p": "done", "p-w": "done" }, pk: { at: "p", t: "no path seen" }, note: "The balancer cannot read the path or add <code>X-Forwarded-For</code>." },
                        { n: { w: "done", c: "done" }, l: { "c-p": "done", "p-w": "done" }, note: "<b>Conclusion.</b> One TLS connection runs end to end. Only the web server can read." },
                    ]));
                }
                const tail = [
                    { n: { p: "act" }, l: { "c-p": "done" }, pk: { at: "p", t: "certificate" }, note: "The balancer answers with the certificate and ends this TLS connection." },
                    { n: { p: "act" }, l: { "c-p": "done" }, pk: { at: "p", t: "plain text" }, note: "It decrypts the request and can read the path, headers and cookies." },
                ];
                const middle = opt === "term" ? [
                    { n: { p: "cmp" }, l: { "c-p": "done" }, pk: { at: "p", t: "add headers" }, note: "It adds <code>X-Forwarded-For</code> and <code>X-Forwarded-Proto</code>." },
                    { l: { "c-p": "done", "p-w": "out" }, pk: { on: "p-w", t: "GET /", k: "out" }, note: "The second leg is plain HTTP. A capture there shows the request." },
                ] : [
                    { n: { w: "act" }, l: { "c-p": "done", "p-w": "act" }, pk: { on: "p-w", t: "new TLS", k: "act" }, note: "The balancer opens a second TLS connection and <b>must</b> verify the certificate and name." },
                    { l: { "c-p": "done", "p-w": "done" }, pk: { on: "p-w", t: "encrypted", k: "done" }, note: "The request crosses the second leg encrypted with other keys." },
                ];
                return topoFrames(net, head.concat(tail, middle, [
                    { n: { w: "done" }, l: { "c-p": "done", "p-w": second }, pk: { at: "w", t: "reply" }, note: "The web server answers. The client it sees is the balancer." },
                    { n: { c: "done", w: "done", p: "done" }, l: { "c-p": "done", "p-w": second }, note: opt === "term" ? "<b>Conclusion.</b> Routing by path works, but the second leg is readable." : "<b>Conclusion.</b> Both legs are encrypted, yet the balancer still reads everything." },
                ]));
            },
        };

        VIZ["t72-q-reload"] = {
            title: "New file on disk, old certificate in memory",
            legend: [["lg-act", "changed now"], ["lg-out", "expired"], ["lg-done", "good"]],
            build() {
                const show = (file, mem, marks, result, rk) => stackHTML(
                    tableHTML("The server", ["Place", "Serial", "Ends"], [["file on disk", file[0], file[1]], ["memory of nginx", mem[0], mem[1]]], marks),
                    rowHTML("Client", [{ t: result, c: rk }]));
                const old = ["031B...", "29 Dec 2026"], fresh = ["04D1...", "1 Mar 2027"];
                return [
                    { stage: show(old, old, { 1: "out" }, "certificate has expired", "is-out"), note: "Disk and memory both hold the old certificate." },
                    { stage: show(fresh, old, { 0: "act" }, "not tried yet", "is-ghost"), note: "Chen copies the new certificate and key over the files." },
                    { stage: show(fresh, old, { 1: "out" }, "certificate has expired", "is-out"), note: "The client still gets the old one. nginx read the files when it loaded." },
                    { stage: show(fresh, old, { "0,1": "cmp", "1,1": "cmp" }, "served 031B, file 04D1", "is-cmp"), note: "Comparing serial numbers shows that they differ." },
                    { stage: show(fresh, fresh, { 1: "act" }, "nginx -s reload", "is-act"), note: "A reload makes nginx read the files again." },
                    { stage: show(fresh, fresh, { 0: "done", 1: "done" }, "ok", "is-done"), note: "<b>Conclusion.</b> Renewal ends at the reload, and the check is what the server <b>serves</b>." },
                ];
            },
        };

        VIZ["t72-q-mtls"] = {
            title: "Why the refusal arrives after 'success'",
            legend: [["lg-act", "this step"], ["lg-out", "refused"], ["lg-done", "accepted"]],
            options: [{ value: "none", label: "No client certificate" }, { value: "good", label: "With till.pem" }],
            build(opt = "none") {
                const good = opt === "good";
                return lanesFrames(["Till", "API server"], [
                    { note: "The till connects to port 9444." },
                    { from: "Till", to: "API server", t: "ClientHello", note: "The handshake starts as usual." },
                    { from: "API server", to: "Till", t: "CertificateRequest + own cert", note: "The server proves itself and asks who the client is." },
                    { at: "Till", t: "server cert: OK", k: "done", keep: true, note: "The till checks the server. This is the <code>Verification: OK</code> line." },
                    { from: "Till", to: "API server", t: good ? "Certificate till-1" : "empty Certificate", note: good ? "The till sends its certificate and a signature." : "The till has nothing to send, so the list is empty." },
                    { from: "Till", to: "API server", t: "Finished", state: { Till: "done, it thinks" }, note: "For the till the handshake is now complete." },
                    { at: "API server", t: good ? "signed by Staff CA" : "certificate required", k: good ? "done" : "out", keep: true, note: "Only now does the server judge the client." },
                    { from: "API server", to: "Till", t: good ? "reply" : "alert 116", k: good ? "done" : "out", note: good ? "The request is answered." : "The alert reaches the till when it next reads." },
                    { hl: { Till: good ? "done" : "out", "API server": "done" }, note: good ? "<b>Conclusion.</b> Both sides proved who they are." : "<b>Conclusion.</b> Server check passed, client check failed: <code>curl</code> reports code 56." },
                ]);
            },
        };

        VIZ["t72-q-rtt"] = {
            title: "Round trips to the booking reply at 200 ms",
            legend: [["lg-act", "this step"], ["lg-done", "reply arrived"]],
            options: [{ value: "v12", label: "TLS 1.2" }, { value: "v13", label: "TLS 1.3" }, { value: "open", label: "Open connection" }],
            build(opt = "v13") {
                const trips = {
                    v12: [["SYN", "SYN-ACK"], ["ClientHello", "certificate"], ["key exchange", "Finished"], ["POST", "201"]],
                    v13: [["SYN", "SYN-ACK"], ["ClientHello", "ServerHello + cert"], ["Finished + POST", "201"]],
                    open: [["POST", "201"]],
                }[opt];
                const steps = [{ note: opt === "open" ? "The connection and its keys already exist." : "Nothing exists yet: no connection and no keys." }];
                if (opt === "open") {
                    steps.push({ at: "App", t: "TCP: already open", k: "done", keep: true, note: "No TCP round trip is needed." });
                    steps.push({ at: "Server", t: "TLS keys ready", k: "done", keep: true, note: "No TLS handshake is needed either." });
                }
                trips.forEach(([ask, reply], i) => {
                    const last = i === trips.length - 1;
                    steps.push({ from: "App", to: "Server", t: ask, time: i * 200 + " ms", note: "Round trip <code>" + (i + 1) + "</code> starts." });
                    steps.push({ from: "Server", to: "App", t: reply, time: (i + 1) * 200 + " ms", k: last ? "done" : "act", note: "The answer returns at <code>" + (i + 1) * 200 + " ms</code>." });
                });
                steps.push({ hl: { App: "done", Server: "done" }, note: "<b>Conclusion.</b> " + trips.length + (trips.length === 1 ? " round trip" : " round trips") + " × 200 ms = <code>" + trips.length * 200 + " ms</code>." });
                return lanesFrames(["App", "Server"], steps);
            },
        };
    }

    /* ---- 73. Email: SMTP, IMAP and Sender Authentication */
    {
        VIZ["t73-delivery"] = {
            title: "Dora's message travels to Asha",
            legend: [["lg-act", "has the message now"], ["lg-done", "done"], ["lg-cmp", "asked or waiting"]],
            build() {
                const net = {
                    W: 680, H: 260,
                    nodes: {
                        dora: { x: 62, y: 70, t: "Dora's app", type: "host" },
                        msa: { x: 232, y: 70, t: "Submission", s: "pedalpost", type: "server" },
                        mx: { x: 424, y: 70, t: "mx1", s: "203.0.113.25", type: "server" },
                        box: { x: 610, y: 70, t: "Mailbox", s: "service@", type: "server" },
                        dns: { x: 232, y: 196, t: "DNS", type: "cloud" },
                        asha: { x: 610, y: 196, t: "Asha's app", type: "host" },
                    },
                    links: [["dora", "msa"], ["msa", "mx"], ["mx", "box"], ["msa", "dns"], ["box", "asha"]],
                };
                return topoFrames(net, [
                    { n: { dora: "act" }, pk: { at: "dora", t: "message" }, note: "Dora writes to <code>service@lanterncycles.example</code> and presses send." },
                    { n: { dora: "act", msa: "cmp" }, l: { "dora-msa": "act" }, pk: { on: "dora-msa", t: "465" }, note: "Her app connects to the submission server over TLS and logs in." },
                    { n: { msa: "act" }, pk: { at: "msa", t: "queued" }, note: "The server answers <code>250</code>. From now on it is responsible, so Dora may close her phone." },
                    { n: { msa: "act", dns: "cmp" }, l: { "msa-dns": "act" }, pk: { on: "msa-dns", t: "MX?" }, note: "It asks the DNS for the MX of <code>lanterncycles.example</code>." },
                    { n: { msa: "act", dns: "done" }, l: { "msa-dns": "done" }, s: { msa: "MX 10 mx1" }, note: "The answer is <code>10 mx1.lanterncycles.example</code>, address <code>203.0.113.25</code>." },
                    { n: { msa: "act", mx: "cmp" }, l: { "msa-mx": "act" }, pk: { on: "msa-mx", t: "25" }, note: "It opens port 25 on <code>mx1</code> and sends the envelope and the message." },
                    { n: { mx: "act" }, pk: { at: "mx", t: "checks" }, note: "<code>mx1</code> checks SPF, DKIM and DMARC, and then answers <code>250</code> or refuses." },
                    { n: { mx: "act", box: "cmp" }, l: { "mx-box": "act" }, pk: { on: "mx-box", t: "deliver" }, note: "It accepts, and the delivery agent files the message." },
                    { n: { box: "act" }, pk: { at: "box", t: "stored" }, note: "The message waits in the mailbox. Asha is not needed yet." },
                    { n: { box: "act", asha: "cmp" }, l: { "box-asha": "act" }, pk: { on: "box-asha", t: "IMAP" }, note: "Later her app asks for new mail with IMAP." },
                    { n: { asha: "done", box: "done" }, pk: { at: "asha", t: "read", k: "done" }, note: "<b>Conclusion.</b> Each hop took over the message before the previous one let it go." },
                ]);
            },
        };

        VIZ["t73-q-lookups"] = {
            title: "Counting SPF lookups, record by record",
            legend: [["lg-act", "being counted"], ["lg-done", "counted"], ["lg-out", "over the limit"]],
            build() {
                const rows = [["top record", "mx a + 3 include", "5"], ["_spf.mailer", "3 include", "3"], ["_spf.helpdesk", "mx + 2 include", "3"], ["_spf.pay", "ip4 only", "0"]];
                const show = (n, marks, total, cls) => stackHTML(
                    tableHTML("Records the receiver opens", ["Record", "Lookup terms", "Cost"], rows.slice(0, n), marks),
                    rowHTML("Total", [{ t: total + " of 10", c: cls }]));
                return [
                    { stage: show(0, {}, 0, "is-cmp"), note: "The receiver starts with a budget of <code>10</code> lookups." },
                    { stage: show(1, { 0: "act" }, 5, "is-act"), note: "The top record costs <code>5</code>. <code>-all</code> is free." },
                    { stage: show(2, { 0: "done", 1: "act" }, 8, "is-act"), note: "Opening the mailer record adds its three includes." },
                    { stage: show(3, { 0: "done", 1: "done", 2: "out" }, 11, "is-out"), note: "The helpdesk record takes the total to <code>11</code>." },
                    { stage: show(4, { 2: "out", 3: "done" }, 11, "is-out"), note: "The pay record holds only <code>ip4:</code> terms and adds nothing." },
                    { stage: show(4, { 0: "out", 1: "out", 2: "out", 3: "out" }, 11, "is-out"), note: "<b>Conclusion.</b> A check that reaches the 11th lookup ends in <code>permerror</code>: count the whole tree, not the line you wrote." },
                ];
            },
        };

        VIZ["t73-q-align"] = {
            title: "Which domain did each check prove?",
            legend: [["lg-act", "checked now"], ["lg-done", "aligned"], ["lg-out", "not aligned"]],
            options: [{ value: "vendor", label: "As it is today" }, { value: "own", label: "Signed with our domain" }],
            build(opt = "vendor") {
                const own = opt === "own";
                const d = own ? "lanterncycles.example" : "mailer.example";
                const rows = [["From:", "lanterncycles.example"], ["MAIL FROM (SPF)", "bounces.mailer.example"], ["d= (DKIM)", d]];
                const show = (marks, v) => stackHTML(tableHTML("Domains in the message", ["Where", "Domain"], rows, marks), rowHTML("DMARC", [v]));
                const wait = { t: "not decided", c: "is-cmp" };
                return [
                    { stage: show({}, wait), note: "Three domains matter. DMARC compares the last two with the first." },
                    { stage: show({ 0: "act" }, wait), note: "The reader sees <code>lanterncycles.example</code>, so that record sets the policy." },
                    { stage: show({ 1: "act" }, wait), note: "SPF passes for <code>bounces.mailer.example</code>." },
                    { stage: show({ 1: "out" }, wait), note: "That is another organisation. SPF cannot help here." },
                    { stage: show({ 1: "out", 2: "act" }, wait), note: "DKIM verifies for <code>" + d + "</code>." },
                    { stage: show({ 1: "out", 2: own ? "done" : "out" }, own ? { t: "pass", c: "is-done" } : { t: "fail", c: "is-out" }),
                        note: own ? "<b>Conclusion.</b> <code>d=</code> matches the From domain, so DMARC passes although SPF does not align." : "<b>Conclusion.</b> Two passes, none aligned: DMARC fails." },
                ];
            },
        };

        VIZ["t73-q-forward"] = {
            title: "What survives a forwarder",
            legend: [["lg-act", "this step"], ["lg-done", "passes"], ["lg-out", "fails"]],
            options: [{ value: "plain", label: "Plain forward" }, { value: "list", label: "List adds a footer" }],
            build(opt = "plain") {
                const list = opt === "list";
                return lanesFrames([{ id: "l", t: "Lantern mx1" }, { id: "c", t: "Club server" }, { id: "r", t: "Receiver" }], [
                    { from: "l", to: "c", t: "signed message", note: "Lantern sends with a DKIM signature for its own domain." },
                    { at: "c", t: list ? "adds footer" : "no change", k: list ? "out" : "done", keep: true, note: list ? "The list adds a line, so the body changes." : "The club passes the body on as it is." },
                    { from: "c", to: "r", t: "forwarded", note: "The receiver sees the club's address as the sender." },
                    { at: "r", t: list ? "SPF: list only" : "SPF: fail", k: "out", keep: true, note: list ? "SPF can pass only for the list's domain, which does not align." : "The club's address is not in Lantern's SPF record." },
                    { at: "r", t: list ? "DKIM: fail" : "DKIM: pass", k: list ? "out" : "done", keep: true, note: list ? "The new body hash differs from <code>bh=</code>." : "The body hash still matches, and <code>d=</code> is Lantern." },
                    { at: "r", t: list ? "DMARC: fail" : "DMARC: pass", k: list ? "out" : "done", keep: true, note: list ? "<b>Conclusion.</b> Changing a signed message removes the last way to pass." : "<b>Conclusion.</b> An unchanged body lets DKIM carry the message through a forwarder." },
                ]);
            },
        };

        VIZ["t73-q-queue"] = {
            title: "One message, two MX hosts, one retry",
            legend: [["lg-act", "this step"], ["lg-out", "no answer"], ["lg-cmp", "temporary refusal"], ["lg-done", "accepted"]],
            build() {
                return lanesFrames([{ id: "s", t: "mx1", s: "sender" }, { id: "a", t: "mx-a", s: "preference 10" }, { id: "b", t: "mx-b", s: "preference 20" }], [
                    { note: "The order to <code>orders@parts.example</code> is in the queue of <code>mx1</code>.", hl: { s: "act" } },
                    { from: "s", to: "a", t: "connect", lost: true, time: "09:00", note: "The preferred host does not answer." },
                    { from: "s", to: "b", t: "send", note: "The sender tries preference <code>20</code>." },
                    { from: "b", to: "s", t: "451 4.7.1", k: "cmp", keep: true, note: "A 4xx answer means: not now, try later." },
                    { at: "s", t: "keep, wait 30 min", k: "cmp", keep: true, note: "The message stays in the queue." },
                    { from: "s", to: "a", t: "connect", lost: true, time: "09:30", note: "Preference 10 is tried first again and still times out." },
                    { from: "s", to: "b", t: "send", note: "Then preference 20." },
                    { from: "b", to: "s", t: "250 queued", k: "done", keep: true, note: "<b>Conclusion.</b> The order was delivered after one retry, with nothing done by hand." },
                ]);
            },
        };
    }

    /* ---- 74. SSH, Remote Access and File Transfer */
    {
        VIZ["t74-ssh-setup"] = {
            title: "Setting up an SSH connection",
            legend: [["lg-act", "this step"], ["lg-done", "complete"]],
            build() {
                const actors = [{ id: "c", t: "Laptop", s: "ssh" }, { id: "s", t: "web", s: "sshd :22" }];
                return lanesFrames(actors, [
                    { state: { c: "TCP open", s: "TCP open" }, note: "TCP is already connected to port <code>22</code>." },
                    { from: "c", to: "s", t: "SSH-2.0-OpenSSH_9.6p1", note: "Each side sends its version line in clear text." },
                    { from: "s", to: "c", t: "SSH-2.0-OpenSSH_9.6p1", note: "The server answers with its own version." },
                    { from: "s", to: "c", t: "algorithm list", note: "Both sides list the algorithms they support. This step is still readable." },
                    { from: "c", to: "s", t: "list + key share", note: "The client sends its list and its half of the key exchange." },
                    { from: "s", to: "c", t: "key share + host key + signature", note: "The server answers, signs the exchange with its <b>host key</b> and sends its own <code>New Keys</code>." },
                    { at: "c", t: "known_hosts: match", k: "done", keep: true, state: { c: "server OK" }, note: "The client checks the signature and compares the key with <code>known_hosts</code>." },
                    { from: "c", to: "s", t: "New Keys", state: { c: "encrypting", s: "encrypting" }, note: "Both sides switch on the new keys. Everything after this is encrypted." },
                    { from: "c", to: "s", t: "publickey + signature", dash: true, note: "Now you prove yourself: a signature made with your private key." },
                    { from: "s", to: "c", t: "success", dash: true, state: { s: "user OK" }, note: "The server found your public key in <code>authorized_keys</code>." },
                    { from: "c", to: "s", t: "open channel: run command", dash: true, note: "The connection layer opens a channel for the command." },
                    { from: "s", to: "c", t: "output, exit status", dash: true, hl: { c: "done", s: "done" }, note: "<b>Conclusion.</b> Server first, keys second, user third, then work." },
                ]);
            },
        };

        VIZ["t74-q-hostkey"] = {
            title: "A changed host key, handled safely",
            legend: [["lg-act", "changed now"], ["lg-out", "rejected"], ["lg-done", "verified"]],
            build() {
                const show = (rows, marks, items) => stackHTML(tableHTML("known_hosts on the laptop", ["Host", "Saved key"], rows, marks), panesHTML([{ title: "Checks", items, empty: "none yet" }]));
                const old = ["203.0.113.10", "OSsez…bTU"], neu = ["203.0.113.10", "k5/g…PqgMI"];
                const sent = { text: "sent: k5/g…", cls: "is-act" };
                return [
                    { stage: show([old], {}, []), note: "The laptop remembers the old key of the web server." },
                    { stage: show([old], { 0: "out" }, [{ text: "sent: k5/g…", cls: "is-out" }]), note: "The server now sends a different key, so SSH stops." },
                    { stage: show([old], { 0: "cmp" }, [sent, { text: "phone Quayside", cls: "is-act" }]), note: "Chen asks Quayside for the fingerprint by a route outside this connection." },
                    { stage: show([old], { 0: "cmp" }, [sent, { text: "they say: k5/g…", cls: "is-done" }]), note: "The two fingerprints match. The rebuild explains the change." },
                    { stage: show([], {}, [{ text: "old line removed", cls: "is-act" }]), note: "<code>ssh-keygen -R</code> removes only the entry for this host." },
                    { stage: show([neu], { 0: "done" }, [{ text: "key matches", cls: "is-done" }]), note: "<b>Conclusion.</b> The new key is saved after it was verified, and checking stays on." },
                ];
            },
        };

        VIZ["t74-q-authtries"] = {
            title: "Six attempts, seven keys",
            legend: [["lg-act", "offered now"], ["lg-out", "refused"], ["lg-done", "accepted"]],
            options: [{ value: "all", label: "Offer every agent key" }, { value: "one", label: "IdentitiesOnly" }],
            build(opt = "all") {
                const names = ["old-1", "old-2", "old-3", "old-4", "old-5", "old-6", "lantern"];
                const show = (marks, used) => stackHTML(rowHTML("Agent", names.map((t, i) => ({ t, c: marks[i] || "" }))), rowHTML("Tries", [{ t: `${used} of 6 used`, c: used >= 6 && !marks[6] ? "is-out" : "is-cmp" }]));
                if (opt === "one") {
                    return [
                        { stage: show({}, 0), note: "The agent holds seven keys." },
                        { stage: show({ 6: "is-cmp" }, 0), note: "The right key is last in the list, in seventh place." },
                        { stage: show({ 0: "is-ghost", 1: "is-ghost", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost", 5: "is-ghost" }, 0), note: "<code>IdentitiesOnly=yes</code> and <code>-i</code> leave out every key you did not name." },
                        { stage: show({ 0: "is-ghost", 1: "is-ghost", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost", 5: "is-ghost", 6: "is-act" }, 1), note: "The first offer is the right key, <code>lantern_ed25519</code>." },
                        { stage: show({ 0: "is-ghost", 1: "is-ghost", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost", 5: "is-ghost", 6: "is-done" }, 1), note: "The server finds it in <code>authorized_keys</code> and accepts it." },
                        { stage: stackHTML(show({ 0: "is-ghost", 1: "is-ghost", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost", 5: "is-ghost", 6: "is-done" }, 1), rowHTML("Limit", [{ t: "stays at 6", c: "is-done" }])), note: "<b>Conclusion.</b> One attempt of six, and the server setting did not change." },
                    ];
                }
                const frames = [{ stage: show({}, 0), note: "The server allows six attempts per connection." }];
                const marks = {};
                for (let i = 0; i < 6; i++) {
                    if (i) marks[i - 1] = "is-out";
                    marks[i] = "is-act";
                    frames.push({ stage: show(marks, i + 1), note: `The client offers <code>old-key-${i + 1}</code>. The server does not know it.` });
                }
                marks[5] = "is-out";
                marks[6] = "is-ghost";
                frames.push({ stage: show(marks, 6), note: "<b>Conclusion.</b> The server disconnects. The seventh key, the right one, is never offered." });
                return frames;
            },
        };

        VIZ["t74-q-forward"] = {
            title: "A local forward to the report page",
            legend: [["lg-act", "request"], ["lg-done", "answer"]],
            build() {
                const net = {
                    W: 680, H: 180,
                    nodes: {
                        pc: { x: 80, y: 80, t: "Laptop", s: "192.168.10.37", type: "host" },
                        web: { x: 350, y: 80, t: "web", s: "203.0.113.10", type: "server" },
                        db: { x: 600, y: 80, t: "database", s: "10.20.2.21", type: "server" },
                    },
                    links: [["pc", "web", "SSH :22"], ["web", "db", "HTTP :8080"]],
                };
                return topoFrames(net, [
                    { n: { pc: "act" }, caps: [[340, 165, "nothing forwarded yet"]], note: "The laptop has no route to <code>10.20.2.21</code>." },
                    { n: { pc: "act", web: "act" }, l: { "pc-web": "act" }, caps: [[340, 165, "laptop listens on 127.0.0.1:9090"]], note: "<code>ssh -L</code> logs in to web and opens a listener on the laptop." },
                    { n: { pc: "act" }, pk: { at: "pc", t: "GET :9090" }, caps: [[340, 165, "browser talks to its own machine"]], note: "The browser asks <code>127.0.0.1:9090</code>." },
                    { l: { "pc-web": "act" }, pk: { on: "pc-web", f: 0.5, t: "encrypted" }, caps: [[340, 165, "inside an SSH channel"]], note: "ssh carries the bytes to web inside the encrypted connection." },
                    { n: { web: "act" }, l: { "web-db": "act" }, pk: { on: "web-db", f: 0.5, t: "plain GET" }, caps: [[340, 165, "not protected by SSH"]], note: "web opens an ordinary TCP connection to the database's port <code>8080</code>." },
                    { n: { db: "done" }, l: { "web-db": "done" }, pk: { on: "web-db", f: 0.5, t: "report", k: "done" }, caps: [[340, 165, "rentals today: 40"]], note: "The page comes back." },
                    { n: { pc: "done" }, l: { "pc-web": "done" }, pk: { on: "pc-web", f: 0.5, t: "encrypted", k: "done" }, caps: [[340, 165, "stop ssh and the door closes"]], note: "<b>Conclusion.</b> Asha reads the page, and no port was opened to the Internet." },
                ]);
            },
        };

        VIZ["t74-q-ftp"] = {
            title: "Where the FTP transfer stops",
            legend: [["lg-act", "this step"], ["lg-out", "blocked"], ["lg-done", "complete"]],
            options: [{ value: "blocked", label: "Only port 21 allowed" }, { value: "open", label: "Passive range allowed" }],
            build(opt = "blocked") {
                const actors = [{ id: "c", t: "Client" }, { id: "f", t: "Firewall" }, { id: "s", t: "FTP server" }];
                const start = [
                    { state: { f: opt === "blocked" ? "allows 21" : "21 + range" }, note: "The client will log in and then fetch a file." },
                    { from: "c", to: "s", t: "USER, PASS (port 21)", note: "Commands go over the control connection." },
                    { from: "c", to: "s", t: "PASV", note: "The client asks for passive mode." },
                    { from: "s", to: "c", t: "227 (…,157,63)", note: "The server names port <code>157 × 256 + 63 = 40255</code>." },
                ];
                const end = opt === "blocked" ? [
                    { from: "c", to: "f", t: "SYN to 40255", lost: true, note: "The firewall drops the data connection." },
                    { at: "c", t: "waits, then gives up", k: "out", note: "<b>Conclusion.</b> Login worked, but the data port was never open, so curl times out." },
                ] : [
                    { from: "c", to: "s", t: "SYN to 40255", note: "Port 40255 is inside the allowed range." },
                    { from: "s", to: "c", t: "file data", dash: true, hl: { c: "done", s: "done" }, note: "<b>Conclusion.</b> The second connection gets through and the file arrives." },
                ];
                return lanesFrames(actors, start.concat(end));
            },
        };
    }

    /* ---- 75. Time, Voice and IoT Protocols */
    {
        VIZ["t75-ntp-exchange"] = {
            title: "One NTP exchange: four timestamps, two results",
            legend: [["lg-act", "this step"], ["lg-done", "result"]],
            build() {
                return lanesFrames([{ id: "c", t: "Client", s: "clock is behind" }, { id: "s", t: "Server", s: "reference" }], [
                    { note: "A client wants to know how wrong its clock is. The server's clock is taken as right." },
                    { at: "c", t: "T1 = 100.000", note: "The client notes its own time, <code>T1 = 100.000</code> s." },
                    { from: "c", to: "s", t: "request (T1)", note: "The request travels to UDP port <code>123</code>." },
                    { at: "s", t: "T2 = 100.060", note: "The server notes the arrival by <i>its</i> clock: <code>T2 = 100.060</code>." },
                    { at: "s", t: "T3 = 100.061", note: "It works for 1 ms and notes the send time, <code>T3 = 100.061</code>." },
                    { from: "s", to: "c", t: "reply (T1, T2, T3)", note: "The reply carries three times back." },
                    { at: "c", t: "T4 = 100.021", note: "The client notes the arrival by its own clock, <code>T4 = 100.021</code>." },
                    { at: "c", t: "delay = 0.020 s", k: "done", keep: true, note: "Delay: <code>(100.021 − 100.000) − (100.061 − 100.060) = 0.020</code> s." },
                    { at: "c", t: "offset = +0.050 s", k: "done", keep: true, note: "Offset: <code>(0.060 + 0.040) / 2 = +0.050</code> s. The client is behind." },
                    { hl: { c: "done", s: "done" }, note: "<b>Conclusion.</b> The server's holding time is removed, and the travel time is split in half." },
                ]);
            },
        };

        VIZ["t75-q-offset"] = {
            title: "Correcting the laptop's clock",
            legend: [["lg-act", "this step"], ["lg-out", "wrong way"], ["lg-done", "correct"]],
            options: [{ value: "four", label: "Four timestamps" }, { value: "copy", label: "Copy server time" }],
            build(opt = "four") {
                const actors = [{ id: "c", t: "Laptop" }, { id: "s", t: "Test server", s: "about 2.5 s ahead" }];
                const start = [
                    { note: "Times are shortened to the last digits: <code>744.116157</code> stands for <code>4007627744.116157</code>." },
                    { from: "c", to: "s", t: "T1 = 744.116157", note: "The request leaves the laptop." },
                    { at: "s", t: "T2 = 746.627951", note: "It arrives by the server's clock." },
                    { from: "s", to: "c", t: "T3 = 746.627992", note: "The reply leaves the server." },
                    { at: "c", t: "T4 = 744.140039", note: "The laptop captures the reply by its own clock." },
                ];
                const copy = [
                    { at: "c", t: "set clock to T3", k: "out", keep: true, note: "The laptop sets its clock to <code>746.627992</code>." },
                    { at: "c", t: "reply travel ignored", k: "out", keep: true, note: "Meanwhile the server's clock has moved on while the reply travelled." },
                    { hl: { c: "out" }, note: "<b>Conclusion.</b> The clock is still about <code>0.012</code> s behind." },
                ];
                const four = [
                    { at: "c", t: "T2 − T1 = 2.511794", note: "The first difference holds the offset plus the travel there." },
                    { at: "c", t: "T3 − T4 = 2.487953", note: "The second holds the offset minus the travel back." },
                    { at: "c", t: "offset = +2.499873", k: "done", keep: true, note: "Their average cancels the travel: <code>+2.499873</code> s." },
                    { at: "c", t: "delay = 0.023841", k: "done", keep: true, note: "The round trip without server work is <code>0.023841</code> s." },
                    { hl: { c: "done", s: "done" }, note: "<b>Conclusion.</b> Step the clock forward by about <code>2.5</code> s." },
                ];
                return lanesFrames(actors, start.concat(opt === "copy" ? copy : four));
            },
        };

        VIZ["t75-q-jitter"] = {
            title: "A jitter buffer plays each packet at a fixed time",
            legend: [["lg-act", "arrives now"], ["lg-done", "played"], ["lg-out", "too late"]],
            options: [{ value: "30", label: "Buffer 30 ms" }, { value: "50", label: "Buffer 50 ms" }],
            build(opt = "30") {
                const limit = Number(opt), travel = [12, 15, 11, 48, 22, 14];
                const rows = [], marks = {};
                const show = (note) => ({ stage: tableHTML("Play " + limit + " ms after sending", ["Packet", "Travel", "Result"], rows.map((r) => r.slice()), Object.assign({}, marks)), note });
                const frames = [show("Six packets leave 20 ms apart. Each is played <code>" + limit + "</code> ms after it was sent.")];
                travel.forEach((ms, i) => {
                    const late = ms > limit;
                    Object.keys(marks).forEach((k) => { if (marks[k] === "act") marks[k] = "done"; });
                    rows.push([String(i + 1), ms + " ms", late ? "late: dropped" : "played"]);
                    marks[i] = late ? "out" : "act";
                    frames.push(show("Packet " + (i + 1) + " took <code>" + ms + "</code> ms. " + (late ? "It missed its play time." : "It waits in the buffer until its turn.")));
                });
                Object.keys(marks).forEach((k) => { if (marks[k] === "act") marks[k] = "done"; });
                frames.push(show("<b>Conclusion.</b> " + (limit === 30 ? "A short buffer keeps delay low but drops packet 4." : "All six play, at the cost of 20 ms more delay.")));
                return frames;
            },
        };

        VIZ["t75-q-abr"] = {
            title: "The player picks a quality for each segment",
            legend: [["lg-act", "chosen"], ["lg-out", "does not fit"], ["lg-cmp", "fits"]],
            build() {
                const names = ["240p 0.51", "360p 1.17", "480p 2.82"], need = [0.51, 1.17, 2.82];
                const draw = (speed, limit, note) => {
                    let best = -1;
                    need.forEach((n, i) => { if (n <= limit) best = i; });
                    const items = names.map((n, i) => ({ text: n + " Mbit/s", cls: limit === 0 ? "" : i === best ? "is-act" : n && need[i] <= limit ? "is-cmp" : "is-out" }));
                    return { stage: stackHTML(rowHTML("Speed", [{ t: speed, c: "is-cmp" }]), panesHTML([{ title: "Ladder", items }])), note };
                };
                return [
                    draw("not measured yet", 0, "Three variants are listed in the master playlist. The player may use 80% of the measured speed."),
                    draw("4.0 → limit 3.2", 3.2, "Fast link: <code>2.82</code> fits, so the next segment is 480p."),
                    draw("1.5 → limit 1.2", 1.2, "The speed drops. <code>1.17</code> just fits: 360p."),
                    draw("0.9 → limit 0.72", 0.72, "Slower again: only 240p fits."),
                    draw("2.5 → limit 2.0", 2.0, "The speed recovers, but <code>2.82</code> is still too much: 360p."),
                    draw("480, 360, 240, 360", 2.0, "<b>Conclusion.</b> Quality follows the link, and playback does not have to stop."),
                ];
            },
        };
    }

    /* ---- 76. Firewalls in Depth */
    {
        VIZ["t76-hooks"] = {
            title: "One connection through the shop router's hooks",
            legend: [["lg-act", "packet is here"], ["lg-done", "passed"], ["lg-cmp", "state table"]],
            build() {
                const nodes = {
                    pre: { x: 10, y: 20, w: 130, h: 46, label: "prerouting" },
                    fwd: { x: 270, y: 20, w: 130, h: 46, label: "forward" },
                    post: { x: 530, y: 20, w: 140, h: 46, label: "postrouting" },
                    ct: { x: 200, y: 110, w: 270, h: 46, label: "state table" },
                };
                const edges = [{ a: "pre", b: "fwd" }, { a: "fwd", b: "post" }];
                const cols = ["", "source", "destination"];
                const out = [["on arrival", "192.168.10.37:56800", "203.0.113.10:443"]];
                const natted = out.concat([["on leaving", "198.51.100.7:56800", "203.0.113.10:443"]]);
                const back = [["on arrival", "203.0.113.10:443", "198.51.100.7:56800"]];
                const unnat = back.concat([["rewritten", "203.0.113.10:443", "192.168.10.37:56800"]]);
                const at = (title, rows, st, note) => ({ stage: stackHTML(scene(680, 200, nodes, edges, st), tableHTML(title, cols, rows, {})), note });
                const p = { n: { pre: "n-act" }, sub: { ct: "empty" } };
                return [
                    at("The SYN", out, { sub: { ct: "empty" } }, "The laptop sends a SYN to the website. It reaches the router on <code>lan0</code>."),
                    at("The SYN", out, p, "<b>prerouting:</b> conntrack looks the flow up and finds nothing. The state is <code>new</code>."),
                    at("The SYN", out, { n: { pre: "n-done", fwd: "n-act" }, e: { "pre>fwd": "e-act" }, sub: { ct: "empty" } }, "The destination is not the router, so the packet goes to <b>forward</b>."),
                    at("The SYN", out, { n: { fwd: "n-act" }, sub: { fwd: "lan0 to wan0: accept", ct: "empty" } }, "The rules are read from the top. <code>lan0</code> to <code>wan0</code> is accepted."),
                    at("The SYN", natted, { n: { fwd: "n-done", post: "n-act" }, e: { "fwd>post": "e-act" }, sub: { ct: "empty" } }, "<b>postrouting:</b> masquerade changes the source to <code>198.51.100.7</code>, after filtering."),
                    at("The SYN", natted, { n: { post: "n-done", ct: "n-cmp" }, sub: { ct: "entry stored, both ways" } }, "The packet leaves, and the entry is stored with the reply it expects."),
                    at("The SYN-ACK", back, { n: { pre: "n-act", ct: "n-cmp" }, sub: { ct: "match: reply direction" } }, "The answer arrives on <code>wan0</code> for the public address. The entry matches."),
                    at("The SYN-ACK", unnat, { n: { pre: "n-act", ct: "n-cmp" }, sub: { ct: "now established" } }, "Still in <b>prerouting</b>, the destination is changed back to the laptop."),
                    at("The SYN-ACK", unnat, { n: { pre: "n-done", fwd: "n-act" }, e: { "pre>fwd": "e-act" }, sub: { fwd: "established: accept", ct: "now established" } }, "<b>forward:</b> the first rule, <code>established,related accept</code>, lets it in."),
                    at("The SYN-ACK", unnat, { n: { pre: "n-done", fwd: "n-done", post: "n-done" }, e: { "pre>fwd": "e-done", "fwd>post": "e-done" }, sub: { ct: "now established" } }, "<b>Conclusion.</b> One rule allowed the start. The state entry handled the address and the reply."),
                ];
            },
        };

        VIZ["t76-q-dnat"] = {
            title: "Which destination does the filter see?",
            legend: [["lg-act", "here now"], ["lg-done", "passed"], ["lg-out", "dropped"]],
            options: [{ value: "public", label: "Match 198.51.100.7" }, { value: "inside", label: "Match 192.168.10.37" }],
            build(opt = "public") {
                const good = opt === "inside";
                const rule = good ? "daddr 192.168.10.37" : "daddr 198.51.100.7";
                const nodes = {
                    in: { x: 10, y: 20, w: 140, h: 46, label: "wan0" },
                    pre: { x: 180, y: 20, w: 140, h: 46, label: "dstnat" },
                    fwd: { x: 350, y: 20, w: 140, h: 46, label: "accept rule" },
                    end: { x: 520, y: 20, w: 150, h: 46, label: good ? "laptop" : "drop rule" },
                };
                const edges = [{ a: "in", b: "pre" }, { a: "pre", b: "fwd" }, { a: "fwd", b: "end" }];
                const at = (dst, st, note) => ({ stage: stackHTML(scene(680, 100, nodes, edges, st), rowHTML("Destination", [{ t: dst, c: "is-act" }]), rowHTML("Rule wants", [{ t: rule, c: "is-cmp" }])), note });
                const pub = "198.51.100.7:8000", inner = "192.168.10.37:8000";
                const frames = [
                    at(pub, { n: { in: "n-act" } }, "A SYN arrives for the public address, port <code>8000</code>."),
                    at(inner, { n: { in: "n-done", pre: "n-act" }, e: { "in>pre": "e-act" } }, "The translation rule rewrites the destination at priority <code>-100</code>."),
                    at(inner, { n: { pre: "n-done", fwd: "n-act" }, e: { "pre>fwd": "e-act" } }, "The filter at priority <code>0</code> now reads the inside address."),
                ];
                if (good) {
                    frames.push(at(inner, { n: { fwd: "n-done" }, sub: { fwd: "match" } }, "The rule matches and accepts the SYN."));
                    frames.push(at(inner, { n: { fwd: "n-done", end: "n-done" }, e: { "fwd>end": "e-done" } }, "The SYN leaves on <code>lan0</code> and reaches the laptop."));
                    frames.push(at(inner, { n: { in: "n-done", pre: "n-done", fwd: "n-done", end: "n-done" } }, "<b>Conclusion.</b> Write filter rules for the address after translation."));
                } else {
                    frames.push(at(inner, { n: { fwd: "n-out" }, sub: { fwd: "0 packets" } }, "The rule asks for the public address. It does not match."));
                    frames.push(at(inner, { n: { fwd: "n-idle", end: "n-out" }, e: { "fwd>end": "e-act" }, sub: { end: "3 packets" } }, "The packet falls to the drop rule for <code>wan0</code>. The client retries and times out."));
                    frames.push(at(inner, { n: { end: "n-out", fwd: "n-out" } }, "<b>Conclusion.</b> The old address is gone before the filter runs."));
                }
                return frames;
            },
        };

        VIZ["t76-q-idle"] = {
            title: "A quiet connection and a 10-second timer",
            legend: [["lg-act", "this step"], ["lg-out", "dropped"], ["lg-done", "complete"]],
            options: [{ value: "push", label: "Server speaks first" }, { value: "speak", label: "Laptop speaks first" }],
            build(opt = "push") {
                const actors = ["Laptop", { id: "R", t: "Router" }, { id: "S", t: "Server", s: "port 8081" }];
                const start = [
                    { state: { R: "no entry" }, note: "The router's established timer is <code>10 s</code> in this test." },
                    { from: "Laptop", to: "S", t: "watch bike 7", time: "0 s", state: { R: "entry, 10 s" }, note: "The laptop sends its request. The router has an entry." },
                    { from: "S", to: "Laptop", t: "watch bike 7", note: "The server echoes it back, and then both sides are quiet." },
                    { at: "R", t: "entry expires", k: "cmp", keep: true, state: { R: "no entry" }, note: "Ten quiet seconds pass. The router removes the entry. Neither end is told." },
                ];
                const rest = opt === "push" ? [
                    { from: "S", to: "R", t: "bike 7 is ready", lost: true, time: "20 s", note: "The news arrives for <code>198.51.100.7</code>. No entry matches, so the input chain drops it." },
                    { from: "S", to: "R", t: "retransmission", lost: true, note: "The server resends, with longer and longer waits. Each copy is dropped." },
                    { at: "Laptop", t: "nothing arrived", k: "out", note: "<b>Conclusion.</b> The outside cannot reopen a forgotten flow. Keepalives would have held it." },
                ] : [
                    { from: "Laptop", to: "R", t: "still there?", time: "20 s", state: { R: "new entry" }, note: "Data from inside passes the <code>lan0</code> to <code>wan0</code> rule. Linux picks the flow up again." },
                    { from: "R", to: "S", t: "still there?", note: "The server receives it on the same connection." },
                    { from: "S", to: "Laptop", t: "still there?", note: "The answer returns through the new entry." },
                    { hl: { Laptop: "done", S: "done" }, note: "<b>Conclusion.</b> It recovered only because the inside spoke first and pick-up was on." },
                ];
                return lanesFrames(actors, start.concat(rest));
            },
        };

        VIZ["t76-q-stateless"] = {
            title: "Four rules for two connections",
            legend: [["lg-act", "rule added"], ["lg-done", "working"], ["lg-out", "missing"]],
            build() {
                const cols = ["Dir", "From port", "To port"];
                const r = [["in", "any", "443"], ["out", "443", "1024-65535"], ["out", "32768-60999", "5432"], ["in", "5432", "32768-60999"]];
                const at = (n, marks, chips, note) => ({ stage: stackHTML(tableHTML("Web subnet ACL", cols, r.slice(0, n), marks), rowHTML("Result", chips)), note });
                return [
                    at(0, {}, [{ t: "all denied", c: "is-out" }], "A new list denies everything."),
                    at(1, { 0: "act" }, [{ t: "user request arrives", c: "is-act" }, { t: "reply lost", c: "is-out" }], "Allow requests in to port <code>443</code>. The answers still cannot leave."),
                    at(2, { 1: "act" }, [{ t: "website works", c: "is-done" }], "Allow replies out from port <code>443</code> to the users' temporary ports."),
                    at(3, { 2: "act" }, [{ t: "website works", c: "is-done" }, { t: "query answer lost", c: "is-out" }], "Allow the query out to the database. Its answer is still blocked."),
                    at(4, { 3: "act" }, [{ t: "website works", c: "is-done" }, { t: "database works", c: "is-done" }], "Allow the answer in, from port <code>5432</code> to the web server's temporary ports."),
                    at(4, { 0: "done", 1: "done", 2: "done", 3: "done" }, [{ t: "2 connections, 4 rules", c: "is-done" }], "<b>Conclusion.</b> Without state, each connection costs one rule for each direction."),
                ];
            },
        };
    }

    /* ---- 77. VPNs and Tunnels */
    {
        VIZ["t77-tunnel"] = {
            title: "A ping crosses the tunnel to Mill Lane",
            legend: [["lg-act", "working now"], ["lg-cmp", "outer packet"], ["lg-done", "arrived"]],
            build() {
                const net = {
                    W: 680, H: 170,
                    nodes: {
                        pc: { x: 62, y: 80, t: "Laptop", s: "192.168.10.37", type: "host" },
                        a: { x: 230, y: 80, t: "Shop", s: "198.51.100.7", type: "router" },
                        b: { x: 450, y: 80, t: "Mill", s: "198.51.100.99", type: "router" },
                        bn: { x: 618, y: 80, t: "Bench", s: "192.168.30.10", type: "host" },
                    },
                    links: [["pc", "a"], ["a", "b", "Internet"], ["b", "bn"]],
                };
                const inner = "inner: <code>192.168.10.37 → 192.168.30.10</code>";
                const outer = "outer: <code>198.51.100.7 → 198.51.100.99</code>";
                return topoFrames(net, [
                    { n: { pc: "act" }, pk: { at: "pc", t: "ping" }, note: `The laptop builds an 84-byte ping, ${inner}.` },
                    { l: { "pc-a": "act" }, pk: { on: "pc-a", t: "ping" }, note: "It goes to its gateway as any packet would." },
                    { n: { a: "act" }, pk: { at: "a", t: "route: wg0" }, note: "The shop router's route for <code>192.168.30.0/24</code> points into the tunnel." },
                    { n: { a: "act" }, pk: { at: "a", t: "encrypt", k: "cmp" }, note: "The destination is in the workshop peer's AllowedIPs. The whole packet is encrypted." },
                    { n: { a: "cmp" }, pk: { at: "a", t: "UDP 128 B", k: "cmp" }, note: `A UDP datagram wraps it, ${outer}.` },
                    { l: { "a-b": "act" }, pk: { on: "a-b", t: "locked box", k: "cmp" }, note: "Routers in between see the two public addresses, UDP port 51820 and the size." },
                    { n: { b: "act" }, pk: { at: "b", t: "check", k: "cmp" }, note: "The workshop router verifies and decrypts the message." },
                    { n: { b: "act" }, pk: { at: "b", t: "source ok" }, note: "The inner source <code>192.168.10.37</code> is in the shop peer's AllowedIPs, so it is accepted." },
                    { l: { "b-bn": "act" }, pk: { on: "b-bn", t: "ping" }, note: `The original packet leaves the tunnel, ${inner}.` },
                    { n: { bn: "done", pc: "done" }, pk: { at: "bn", t: "got it", k: "done" }, note: "<b>Conclusion.</b> Both hosts saw only private addresses. The reply takes the same steps backwards." },
                ]);
            },
        };

        VIZ["t77-q-mtu"] = {
            title: "A 1,400-byte packet meets a 1,400-byte path",
            legend: [["lg-act", "this step"], ["lg-out", "dropped"], ["lg-done", "fits"]],
            options: [{ value: "bad", label: "Tunnel MTU 1420" }, { value: "good", label: "Tunnel MTU 1340" }],
            build(opt = "bad") {
                const strip = (parts) => packetHTML(parts, { title: "what is on the way" });
                const net = (rows, marks) => tableHTML("Sizes (IP bytes)", ["Item", "Bytes"], rows, marks);
                const show = (parts, rows, marks) => stackHTML(strip(parts), net(rows, marks));
                const path = ["narrowest link", "1400"], mtu = ["tunnel MTU", opt === "bad" ? "1420" : "1340"];
                const inner = [["inner packet", "1400 B", "act"]];
                const outer = (k) => [["outer headers", "60 B", "cmp"], ["inner packet", "1400 B", k]];
                const first = [
                    { stage: show(inner, [path, mtu], {}), note: "The laptop sends <code>ping -s 1372</code>: a 1400-byte packet with DF set." },
                ];
                if (opt === "bad") return [...first,
                    { stage: show(inner, [path, mtu], { 1: "act" }), note: "The router compares it with the tunnel MTU: <code>1400 ≤ 1420</code>. It accepts." },
                    { stage: show(outer("act"), [path, mtu, ["outer packet", "1460"]], { 2: "act" }), note: "Wrapping adds 60 bytes, making 1460." },
                    { stage: show(outer("out"), [path, mtu, ["outer packet", "1460"]], { 0: "out", 2: "out" }), note: "The path takes 1400. The packet disappears." },
                    { stage: show([["no ICMP", "silence", "out"]], [path, mtu, ["outer packet", "1460"]], { 1: "out" }), note: "No message returns, so the sender never learns to send less." },
                    { stage: show([["ping 56 B data", "fits easily", "done"]], [path, mtu, ["small ping outer", "156"]], { 2: "done" }), note: "<b>Conclusion.</b> Small packets pass and large ones vanish: the tunnel claims more than the path gives." },
                ];
                const small = [["inner packet", "1340 B", "act"]];
                return [...first,
                    { stage: show(inner, [path, mtu], { 1: "out" }), note: "Now <code>1400 &gt; 1340</code>. The router refuses it." },
                    { stage: show([["ICMP frag needed", "mtu = 1340", "cmp"]], [path, mtu], { 1: "act" }), note: "It tells the sender the limit." },
                    { stage: show(small, [path, mtu], { 1: "act" }), note: "The sender now keeps to 1340 bytes." },
                    { stage: show([["outer headers", "60 B", "cmp"], ["inner packet", "1340 B", "act"]], [path, mtu, ["outer packet", "1400"]], { 2: "act" }), note: "Wrapped, that is exactly 1400." },
                    { stage: show([["delivered", "1400 B", "done"]], [path, mtu, ["outer packet", "1400"]], { 0: "done", 2: "done" }), note: "<b>Conclusion.</b> Tunnel MTU = path MTU − 60, on both ends." },
                ];
            },
        };

        VIZ["t77-q-allowed"] = {
            title: "Accepted as genuine, then dropped",
            legend: [["lg-act", "checking"], ["lg-out", "fails"], ["lg-done", "passes"]],
            build() {
                const show = (list, rows, marks) => sideHTML(panesHTML([{ title: "AllowedIPs for shop", items: list, empty: "nothing" }]), tableHTML("Workshop router", ["Check", "Result"], rows, marks));
                const one = [{ text: "10.8.0.1/32", cls: "" }];
                const two = [{ text: "10.8.0.1/32", cls: "" }, { text: "192.168.10.0/24", cls: "is-done" }];
                const r1 = ["datagram arrives", "128 B"], r2 = ["genuine?", "yes"], r3 = ["inner source", ".10.37"];
                return [
                    { stage: show(one, [], {}), note: "The list for the shop peer holds only the tunnel address." },
                    { stage: show(one, [r1], { 0: "act" }), note: "A datagram from the shop arrives on the public side." },
                    { stage: show(one, [r1, r2], { 1: "done" }), note: "Its check value is correct, and the received counter grows." },
                    { stage: show(one, [r1, r2, r3], { 2: "act" }), note: "Inside, the source is <code>192.168.10.37</code>." },
                    { stage: show(one, [r1, r2, r3, ["in the list?", "no: drop"]], { 3: "out" }), note: "No entry covers it. The packet never reaches <code>wg0</code>." },
                    { stage: show(two, [r1, r2, r3], { 2: "act" }), note: "Chen adds <code>192.168.10.0/24</code> and keeps the tunnel address." },
                    { stage: show(two, [r1, r2, r3, ["in the list?", "yes"]], { 3: "done" }), note: "<b>Conclusion.</b> A healthy handshake does not mean the inner addresses are allowed." },
                ];
            },
        };

        VIZ["t77-q-full"] = {
            title: "The full tunnel needs two more things at the shop",
            legend: [["lg-act", "probe is here"], ["lg-out", "blocked"], ["lg-done", "passes"]],
            build() {
                const net = {
                    W: 680, H: 170,
                    nodes: {
                        bn: { x: 62, y: 80, t: "Bench", s: ".30.10", type: "host" },
                        mill: { x: 220, y: 80, t: "Mill", type: "router" },
                        shop: { x: 420, y: 80, t: "Shop", type: "router" },
                        web: { x: 608, y: 80, t: "Website", s: "203.0.113.10", type: "server" },
                    },
                    links: [["bn", "mill"], ["mill", "shop", "tunnel"], ["shop", "web", "Internet"]],
                };
                return topoFrames(net, [
                    { n: { bn: "act" }, pk: { at: "bn", t: "probe" }, note: "The bench sends a probe to the website." },
                    { l: { "mill-shop": "act" }, pk: { on: "mill-shop", t: "probe", k: "cmp" }, note: "The workshop router now sends it into the tunnel." },
                    { n: { shop: "act" }, pk: { at: "shop", t: "from .30.10" }, note: "The shop router decrypts it. Hop 2, <code>10.8.0.1</code>, answers traceroute." },
                    { n: { shop: "out" }, l: { "shop-web": "out" }, pk: { at: "shop", t: "dropped", k: "out" }, note: "Forwarding from <code>wg0</code> to <code>wan0</code> has no accept rule." },
                    { n: { shop: "cmp" }, pk: { at: "shop", t: "rule added", k: "done" }, note: "Chen allows the forward." },
                    { n: { shop: "act" }, l: { "shop-web": "out" }, pk: { on: "shop-web", t: "from .30.10", k: "out" }, note: "Without NAT the source stays private, so no reply could return." },
                    { n: { shop: "act" }, l: { "shop-web": "act" }, pk: { on: "shop-web", t: "from .7", k: "cmp" }, note: "With masquerade it leaves as <code>198.51.100.7</code>." },
                    { n: { web: "done", bn: "done" }, l: { "shop-web": "done", "mill-shop": "done" }, pk: { at: "web", t: "reply", k: "done" }, note: "<b>Conclusion.</b> A gateway in a full tunnel must both forward and translate." },
                ]);
            },
        };
    }

    /* ---- 78. Proxies and Load Balancers */
    {
        VIZ["t78-l4-l7"] = {
            title: "Two requests on one connection",
            legend: [["lg-act", "this step"], ["lg-done", "answered"]],
            options: [{ value: "l4", label: "Layer 4" }, { value: "l7", label: "Layer 7" }],
            build(opt = "l4") {
                const actors = ["Laptop", { id: "lb", t: "Balancer" }, "app1", "app2"];
                if (opt === "l4") {
                    return lanesFrames(actors, [
                        { note: "The layer 4 balancer at <code>203.0.113.100</code> knows addresses and ports only." },
                        { from: "Laptop", to: "lb", t: "SYN port 80", note: "The laptop opens a connection." },
                        { at: "lb", t: "picks app1", state: { lb: "flow → app1" }, note: "The balancer picks a backend once, for the whole connection." },
                        { from: "lb", to: "app1", t: "SYN rewritten", note: "It rewrites the addresses and sends the same connection on." },
                        { from: "app1", to: "Laptop", t: "SYN-ACK", note: "The answer passes back through the balancer, which restores the addresses." },
                        { from: "Laptop", to: "app1", t: "request 1", note: "The handshake ends and request 1 goes to app1." },
                        { from: "app1", to: "Laptop", t: "reply 1", note: "app1 answers." },
                        { from: "Laptop", to: "app1", t: "request 2", state: { app2: "idle" }, note: "Request 2 uses the same connection, so it must go to app1 too." },
                        { from: "app1", to: "Laptop", t: "reply 2", note: "app2 has done nothing." },
                        { hl: { app1: "done", app2: "cmp" }, note: "<b>Conclusion.</b> Layer 4 spreads connections, not requests." },
                    ]);
                }
                return lanesFrames(actors, [
                    { note: "The layer 7 balancer ends the connection itself and reads HTTP." },
                    { from: "Laptop", to: "lb", t: "connect 8080", note: "The laptop's connection ends at the balancer." },
                    { from: "Laptop", to: "lb", t: "request 1", note: "The balancer receives the whole request." },
                    { at: "lb", t: "reads, picks app2", note: "It reads the request and picks a backend." },
                    { from: "lb", to: "app2", t: "request 1 + XFF", note: "On its own connection it adds <code>X-Forwarded-For: 198.51.100.7</code>." },
                    { from: "app2", to: "Laptop", t: "reply 1", note: "The reply returns through the balancer." },
                    { from: "Laptop", to: "lb", t: "request 2", note: "Request 2 arrives on the same client connection." },
                    { at: "lb", t: "reads, picks app1", note: "The balancer chooses again." },
                    { from: "lb", to: "app1", t: "request 2 + XFF", note: "This one goes to app1." },
                    { from: "app1", to: "Laptop", t: "reply 2", note: "The client sees one connection." },
                    { hl: { app1: "done", app2: "done" }, note: "<b>Conclusion.</b> Layer 7 spreads requests, at the price of two connections." },
                ]);
            },
        };

        VIZ["t78-q-detect"] = {
            title: "web2 dies just after a good probe",
            legend: [["lg-act", "happening now"], ["lg-out", "requests lost"], ["lg-done", "removed"]],
            build() {
                const at = (s) => 0.05 + s * 0.12;
                const probe = (s, label, state) => ({ at: at(s), label, state });
                const frame = (probes, lost, rest, now, note, over) => ({ stage: timelineHTML(640, [
                    { label: "Probes", marks: probes },
                    { label: "web2 share", marks: lost ? [{ at: at(0), width: lost * 0.12, label: `${lost * 200} lost`, state: "n-out" }] : [] },
                    { label: "web1 + 3", marks: rest ? [{ at: at(6), width: 0.2, label: over ? "300 > 250" : "300 each", state: over ? "n-out" : "n-act" }] : [] },
                ], [{ at: at(0), label: "0 s" }, { at: at(2), label: "2 s" }, { at: at(4), label: "4 s" }, { at: at(6), label: "6 s" }], at(now + 0.35)), note });
                const ok = probe(0, "ok", "n-done"), a = probe(2, "1", "n-out"), b = probe(4, "2", "n-out"), c = probe(6, "3", "n-out");
                return [
                    frame([ok], 0, false, 0, "A probe succeeds, and then <code>web2</code> loses power. It still gets 200 requests per second."),
                    frame([ok, a], 2, false, 2, "First failed probe at 2 s. One failure is not enough. About <code>400</code> requests are lost."),
                    frame([ok, a, b], 4, false, 4, "Second failure at 4 s. About <code>800</code> lost."),
                    frame([ok, a, b, c], 6, false, 6, "Third failure at 6 s: the server is marked down. About <code>1,200</code> lost."),
                    frame([ok, a, b, c], 6, true, 7.4, "The other two now share 600: <code>300</code> each, above their limit of 250."),
                    frame([ok, a, b, c], 6, true, 7.8, "<b>Conclusion.</b> Detection takes seconds, and the survivors need room. Plan 3 + 1 servers.", true),
                ];
            },
        };

        VIZ["t78-q-504"] = {
            title: "Both backends silently drop port 80",
            legend: [["lg-act", "this step"], ["lg-out", "no answer"]],
            build() {
                return lanesFrames(["Laptop", { id: "lb", t: "Balancer" }, "app1", "app2"], [
                    { note: "A firewall rule on both backends now drops port 80. The balancer does not know yet." },
                    { from: "Laptop", to: "lb", t: "request 1", time: "0 s", note: "The first request arrives." },
                    { from: "lb", to: "app1", t: "SYN", lost: true, note: "No answer from app1. The balancer waits its 1 s." },
                    { from: "lb", to: "app2", t: "SYN", lost: true, time: "1 s", state: { app1: "marked down" }, note: "It tries the next server. Silence again." },
                    { from: "lb", to: "Laptop", t: "504", k: "out", time: "2 s", state: { app2: "marked down" }, note: "Out of servers: <code>504</code> after 2.05 s." },
                    { from: "Laptop", to: "lb", t: "request 2", time: "next", note: "A second request arrives within 10 s." },
                    { at: "lb", t: "no live upstreams", k: "out", note: "Both are still marked unavailable, so nothing is tried." },
                    { from: "lb", to: "Laptop", t: "502", k: "out", note: "It answers <code>502</code> after 0.05 s." },
                    { hl: { app1: "out", app2: "out" }, note: "<b>Conclusion.</b> One dropped port produced both codes. Test the backends from the balancer." },
                ]);
            },
        };

        VIZ["t78-q-xff"] = {
            title: "Which X-Forwarded-For entry can you trust?",
            legend: [["lg-act", "being judged"], ["lg-done", "trusted"], ["lg-out", "only a claim"]],
            build() {
                const show = (rows, marks, peer) => stackHTML(rowHTML("TCP peer", [{ t: "203.0.113.100", c: peer }]), tableHTML("X-Forwarded-For, left to right", ["Entry", "Written by"], rows, marks));
                return [
                    { stage: show([["192.0.2.66", "?"], ["198.51.100.7", "?"]], {}, "is-cmp"), note: "The request arrives with two entries in the header." },
                    { stage: show([["192.0.2.66", "?"], ["198.51.100.7", "?"]], { 0: "act" }, "is-cmp"), note: "Taking the first entry is tempting. But who wrote it?" },
                    { stage: show([["192.0.2.66", "?"], ["198.51.100.7", "?"]], {}, "is-done"), note: "The TCP peer is your own balancer, so its additions are worth reading." },
                    { stage: show([["192.0.2.66", "?"], ["198.51.100.7", "your balancer"]], { 1: "act" }, "is-done"), note: "Start at the right. The balancer appended <code>198.51.100.7</code> from the real connection." },
                    { stage: show([["192.0.2.66", "the sender"], ["198.51.100.7", "your balancer"]], { 0: "out", 1: "done" }, "is-done"), note: "The entry to its left was already there when the request arrived." },
                    { stage: show([["192.0.2.66", "made up"], ["198.51.100.7", "client address"]], { 0: "out", 1: "done" }, "is-done"), note: "<b>Conclusion.</b> Use <code>198.51.100.7</code>, and remember it is a NAT address shared by the shop." },
                ];
            },
        };

        VIZ["t78-q-hash"] = {
            title: "1,000 URLs, a fourth server is added",
            legend: [["lg-act", "new server"], ["lg-out", "moved"], ["lg-done", "stayed"]],
            options: [{ value: "plain", label: "Plain hash" }, { value: "ring", label: "Consistent" }],
            build(opt = "plain") {
                const d = opt === "plain"
                    ? { three: [318, 334, 348], four: [250, 249, 250, 251], moved: 728 }
                    : { three: [336, 317, 347], four: [284, 228, 279, 209], moved: 209 };
                const show = (after, marks, chips) => stackHTML(tableHTML("URLs per server", ["Server", "3 servers", "4 servers"],
                    [0, 1, 2, 3].map((i) => [`s${i + 1}`, i < 3 ? d.three[i] : "—", after ? d.four[i] : "?"]), marks),
                    rowHTML("1,000 URLs", chips));
                const first = [
                    { stage: show(false, {}, [{ t: "none moved yet", c: "is-cmp" }]), note: "Three servers hold the 1,000 URLs." },
                    { stage: show(false, { 3: "act" }, [{ t: "s4 joins", c: "is-act" }]), note: "A fourth server is added. Which URLs change place?" },
                    { stage: show(true, { "3,2": "act" }, [{ t: `s4 takes ${d.four[3]}`, c: "is-act" }]), note: `The new server ends up with <code>${d.four[3]}</code> URLs.` },
                ];
                const moved = { stage: show(true, {}, [{ t: `${d.moved} moved`, c: "is-out" }, { t: `${1000 - d.moved} stayed`, c: "is-done" }]), note: `<code>${d.moved}</code> URLs changed server.` };
                if (opt === "plain") {
                    return [...first, moved,
                        { stage: show(true, { "0,2": "out", "1,2": "out", "2,2": "out" }, [{ t: "728 cache misses", c: "is-out" }]), note: "Old servers also swapped URLs between themselves. Each moved URL misses once." },
                        { stage: show(true, {}, [{ t: "origin gets the wave", c: "is-out" }]), note: "<b>Conclusion.</b> Plain hashing moves about three URLs in four when 3 becomes 4." }];
                }
                return [...first, moved,
                    { stage: show(true, { "0,2": "done", "1,2": "done", "2,2": "done" }, [{ t: "52 + 89 + 68 = 209", c: "is-done" }]), note: "The old servers only gave URLs away. None passed between them." },
                    { stage: show(true, {}, [{ t: "origin stays calm", c: "is-done" }]), note: "<b>Conclusion.</b> About one URL in five moved, at the cost of less even shares." }];
            },
        };
    }

    /* ---- 79. CDNs and the Edge */
    {
        VIZ["t79-request"] = {
            title: "One file, two visitors, one origin",
            legend: [["lg-act", "this step"], ["lg-done", "complete"], ["lg-out", "failed"]],
            build() {
                const actors = ["Asha", { id: "Edge", t: "Edge A", s: "empty" }, "Origin", "Dora"];
                return lanesFrames(actors, [
                    { note: "Edge A has no copy of <code>/stock.json</code>. Its lifetime is 5 seconds." },
                    { from: "Asha", to: "Edge", t: "GET stock", note: "Asha asks the edge, not the origin." },
                    { from: "Edge", to: "Origin", t: "GET stock", state: { Edge: "MISS" }, note: "Nothing is stored, so the edge asks the origin." },
                    { from: "Origin", to: "Edge", t: "200: 2 bikes", state: { Edge: "copy: 2" }, note: "The edge stores the answer." },
                    { from: "Edge", to: "Asha", t: "2 bikes (MISS)", note: "Asha gets it after both legs." },
                    { from: "Dora", to: "Edge", t: "GET stock", note: "Dora asks within 5 seconds." },
                    { from: "Edge", to: "Dora", t: "2 bikes (HIT)", state: { Edge: "HIT" }, note: "The stored copy answers. The origin hears nothing." },
                    { at: "Origin", t: "stock is now 0", k: "cmp", keep: true, note: "The stock changes at the origin. The edge does not know." },
                    { from: "Dora", to: "Edge", t: "GET stock", time: "+6 s", note: "After the lifetime, Dora asks again." },
                    { from: "Edge", to: "Dora", t: "2 bikes (STALE)", state: { Edge: "STALE" }, note: "This edge is set to answer at once with the old copy." },
                    { from: "Edge", to: "Origin", t: "changed?", note: "In the background it asks the origin." },
                    { from: "Origin", to: "Edge", t: "200: 0 bikes", state: { Edge: "copy: 0" }, note: "The new answer replaces the copy." },
                    { from: "Edge", to: "Asha", t: "0 bikes (HIT)", state: { Edge: "HIT" }, note: "<b>Conclusion.</b> Hits are fast, and a copy can lag behind the origin." },
                ]);
            },
        };

        VIZ["t79-q-ratio"] = {
            title: "Which answers came from storage?",
            legend: [["lg-act", "counting"], ["lg-done", "from storage"], ["lg-out", "waited for origin"]],
            build() {
                const cols = ["Result", "Count"];
                const rows = [["HIT", "27"], ["MISS", "29"], ["STALE", "5"], ["UPDATING", "19"]];
                const show = (marks, sum) => stackHTML(tableHTML("Edge A log", cols, rows, marks), rowHTML("So far", [{ t: sum, c: "is-cmp" }]));
                return [
                    { stage: show({}, "80 requests"), note: "Four results, 80 requests in total." },
                    { stage: show({ 0: "act" }, "HIT only: 27 / 80 = 33.75%"), note: "A fresh copy answered <code>27</code> times." },
                    { stage: show({ 0: "done", 2: "act" }, "27 + 5 = 32"), note: "<code>STALE</code> also came from storage." },
                    { stage: show({ 0: "done", 2: "done", 3: "act" }, "32 + 19 = 51"), note: "So did <code>UPDATING</code>." },
                    { stage: show({ 0: "done", 1: "out", 2: "done", 3: "done" }, "51 / 80 = 63.75%"), note: "Only the misses made a visitor wait for the origin." },
                    { stage: show({ 0: "done", 1: "out", 2: "done", 3: "done" }, "peak needs 350 / 600 = 58.3%"), note: "<b>Conclusion.</b> State what you count, and compare origin load with capacity." },
                ];
            },
        };

        VIZ["t79-q-cert"] = {
            title: "Which leg failed?",
            legend: [["lg-act", "this step"], ["lg-out", "failed"], ["lg-done", "working"]],
            build() {
                const actors = ["Visitor", "Edge", "Origin"];
                return lanesFrames(actors, [
                    { note: "Two legs, each with its own TLS connection." },
                    { from: "Visitor", to: "Edge", t: "TLS and GET /", note: "The first leg works: the edge certificate is valid." },
                    { from: "Edge", to: "Origin", t: "TLS hello", note: "Nothing is stored, so the edge opens the second leg." },
                    { from: "Origin", to: "Edge", t: "expired cert", k: "out", keep: true, note: "The origin presents an expired certificate." },
                    { at: "Edge", t: "verify fails", k: "out", keep: true, note: "The edge checks it, refuses, and logs <code>certificate has expired</code>." },
                    { from: "Edge", to: "Visitor", t: "502", k: "out", note: "The visitor gets <code>502</code>, made by the edge." },
                    { at: "Origin", t: "renew cert", k: "act", keep: true, note: "Renew the certificate on the origin and reload." },
                    { from: "Edge", to: "Origin", t: "TLS: verified", k: "done", keep: true, note: "A new handshake passes the check." },
                    { from: "Edge", to: "Visitor", t: "200", k: "done", note: "<b>Conclusion.</b> Fix the leg the log names, and keep verification on." },
                ]);
            },
        };

        VIZ["t79-q-tiers"] = {
            title: "Who asks the origin when a copy expires?",
            legend: [["lg-act", "asks the origin"], ["lg-cmp", "asks a tier"], ["lg-done", "answered"]],
            build() {
                const show = (chips, marks, per, hour) => stackHTML(
                    rowHTML("Edges", [{ t: "12 PoPs", c: marks[0] }]), rowHTML("Tier", [{ t: chips, c: marks[1] }]),
                    rowHTML("Origin", [{ t: `${per} per 300 s`, c: marks[2] }, { t: `${hour} per hour`, c: marks[2] }]));
                return [
                    { stage: show("none", ["", "is-ghost", ""], "?", "?"), note: "12 PoPs, lifetime <code>300</code> s, so 12 lifetimes in an hour." },
                    { stage: show("none", ["is-act", "is-ghost", "is-cmp"], "12", "144"), note: "Without a tier, every PoP fetches its own copy." },
                    { stage: show("3 upper PoPs", ["is-cmp", "is-act", ""], "?", "?"), note: "Now the edges ask one of 3 upper PoPs." },
                    { stage: show("3 upper PoPs", ["is-done", "is-act", "is-cmp"], "3", "36"), note: "Only those 3 ask the origin." },
                    { stage: show("1 shield", ["is-cmp", "is-act", ""], "?", "?"), note: "With one shield, all edges ask the same place." },
                    { stage: show("1 shield", ["is-done", "is-done", "is-done"], "1", "12"), note: "<b>Conclusion.</b> The number of caches that face the origin sets its load." },
                ];
            },
        };

        VIZ["t79-q-bypass"] = {
            title: "Going around a failed CDN",
            legend: [["lg-act", "this step"], ["lg-out", "failed"], ["lg-done", "working"]],
            build() {
                const actors = ["Visitor", { id: "CDN", t: "CDN" }, { id: "Origin", t: "Origin", s: "guard on" }];
                return lanesFrames(actors, [
                    { note: "The CDN stops answering. The origin is healthy, and its guard admits only the edges." },
                    { from: "Visitor", to: "CDN", t: "GET /", lost: true, note: "Visitors get nothing from the edge." },
                    { from: "Visitor", to: "Origin", t: "SYN 443", lost: true, note: "Repointing DNS alone would do this: the guard drops the visitor." },
                    { at: "Origin", t: "remove guard", k: "act", keep: true, state: { Origin: "guard off" }, note: "First open the firewall." },
                    { from: "Visitor", to: "Origin", t: "test: --resolve", k: "done", keep: true, note: "Then test from outside, before any DNS change. Check the certificate too." },
                    { at: "Visitor", t: "DNS changed", k: "act", keep: true, note: "Now point <code>www</code> at <code>203.0.113.10</code>. Stored answers live up to 300 s." },
                    { from: "Visitor", to: "Origin", t: "GET /", note: "New lookups go straight to the origin, which now takes all 600 requests per second." },
                    { from: "Origin", to: "Visitor", t: "200", k: "done", note: "<b>Conclusion.</b> Open, test, then repoint. Restore the guard after you move back." },
                ]);
            },
        };
    }

    /* ---- 80. Network Attacks and DDoS Defence */
    {
        VIZ["t80-reflect"] = {
            title: "Reflection, and where source filtering cuts it",
            legend: [["lg-act", "this step"], ["lg-out", "harm or drop"], ["lg-done", "safe"]],
            options: [{ value: "open", label: "No source filter" }, { value: "bcp38", label: "With BCP 38" }],
            build(opt = "open") {
                const net = { W: 680, H: 250,
                    nodes: {
                        a: { x: 70, y: 70, t: "Attacker", type: "host" },
                        e: { x: 230, y: 70, t: "Its ISP", type: "router" },
                        s: { x: 420, y: 70, t: "Open server", type: "server" },
                        v: { x: 600, y: 190, t: "Victim", type: "server" },
                    },
                    links: [["a", "e"], ["e", "s"], ["s", "v"]],
                };
                const q = "from: victim";
                if (opt === "bcp38") return topoFrames(net, [
                    { n: { e: "done" }, s: { e: "filters sources" }, note: "This time the attacker's provider checks source addresses." },
                    { n: { a: "act" }, l: { "a-e": "act" }, pk: { on: "a-e", t: q, k: "out" }, s: { e: "filters sources" }, note: "The attacker sends a question with the victim's address as source." },
                    { n: { e: "act" }, pk: { at: "e", t: q, k: "out" }, s: { e: "not yours?" }, note: "The provider asks whether that address belongs to this customer. It does not." },
                    { n: { e: "done" }, l: { "e-s": "out" }, s: { e: "dropped" }, note: "The packet is dropped at the edge. No server ever sees it." },
                    { n: { v: "done", e: "done" }, l: { "s-v": "idle" }, s: { e: "dropped", v: "quiet" }, note: "The victim receives nothing." },
                    { n: { s: "cmp", e: "done" }, s: { e: "dropped", s: "never asked" }, note: "<b>Conclusion.</b> A forged source stopped where it enters cannot be reflected." },
                ]);
                return topoFrames(net, [
                    { note: "An attacker, its provider, a server that answers anyone, and a victim." },
                    { n: { a: "act" }, pk: { at: "a", t: q, k: "out" }, note: "The attacker writes the victim's address as the source of a small question." },
                    { n: { e: "act" }, l: { "a-e": "act" }, pk: { on: "a-e", t: "50 B", k: "out" }, note: "The provider forwards it without checking the source." },
                    { n: { s: "act" }, l: { "e-s": "act" }, pk: { on: "e-s", t: "50 B", k: "out" }, note: "The server receives a question that looks as if the victim sent it." },
                    { n: { s: "act" }, pk: { at: "s", t: "444 B" }, s: { s: "builds answer" }, note: "It builds an answer of <code>444</code> bytes for a question of <code>50</code>." },
                    { l: { "s-v": "act" }, pk: { on: "s-v", t: "444 B", k: "out" }, note: "The answer goes to the address in the source field: the victim." },
                    { n: { v: "out" }, l: { "s-v": "out" }, s: { v: "line filling" }, note: "Repeated with many servers, the answers fill the victim's line." },
                    { n: { v: "out", a: "cmp" }, s: { v: "line full", a: "stays hidden" }, note: "<b>Conclusion.</b> The victim sees honest servers, not the attacker." },
                ]);
            },
        };

        VIZ["t80-q-arp"] = {
            title: "From two ARP answers to a closed port",
            legend: [["lg-act", "looking now"], ["lg-out", "false"], ["lg-done", "fixed"]],
            build() {
                const cols = ["IP", "MAC", "Port"];
                const show = (cache, cm, sw, sm) => sideHTML(tableHTML("Laptop's neighbour cache", ["IP", "MAC"], cache, cm), tableHTML("Switch MAC table", cols.slice(1), sw, sm));
                const good = [[".1", "…:01"]], bad = [[".1", "…:99"]];
                const sw = [["…:01", "port1"], ["…:99", "port4"]];
                return [
                    { stage: show(good, { 0: "done" }, sw, {}), note: "Normal: the laptop holds the router's true MAC." },
                    { stage: show(bad, { 0: "out" }, sw, {}), note: "A second device claims <code>192.168.10.1</code>. The cache changes." },
                    { stage: show(bad, { 0: "act" }, sw, { 0: "done" }), note: "The router's label confirms that <code>:01</code> is true, so <code>:99</code> is not." },
                    { stage: show(bad, { "0,1": "act" }, sw, { 1: "act" }), note: "The switch table says <code>:99</code> is on <code>port4</code>." },
                    { stage: show(bad, { 0: "out" }, [["…:01", "port1"], ["…:99", "shut"]], { 1: "out" }), note: "Chen shuts <code>port4</code> and looks at the device." },
                    { stage: show(good, { 0: "done" }, [["…:01", "port1"], ["…:99", "shut"]], { 0: "done" }), note: "<b>Conclusion.</b> The cache recovers. ARP inspection will stop the next claim at the port." },
                ];
            },
        };

        VIZ["t80-q-nat"] = {
            title: "Judging sources by behaviour",
            legend: [["lg-act", "looking now"], ["lg-out", "abusive"], ["lg-done", "normal"]],
            build() {
                const show = (marks, chip) => stackHTML(tableHTML("10 minutes of the log", ["Source", "Requests", "What it does"],
                    [["198.51.100.7", "2,400", "pages, images"], ["192.0.2.105", "900", "only logins"], ["others", "600", "mixed"]], marks),
                    rowHTML("Decision", [chip]));
                return [
                    { stage: show({}, { t: "none yet", c: "is-ghost" }), note: "Three sources. The first is much the busiest." },
                    { stage: show({ 0: "act" }, { t: "block it?", c: "is-act" }), note: "<code>198.51.100.7</code> is the shop router: many people behind one address." },
                    { stage: show({ 0: "done" }, { t: "keep .7", c: "is-done" }), note: "It loads pages and images, about <code>4</code> requests a second. That is normal use." },
                    { stage: show({ 0: "done", 1: "act" }, { t: "look closer", c: "is-act" }), note: "The second source sends only <code>POST /login</code>." },
                    { stage: show({ 0: "done", 1: "out" }, { t: "850 of 900 fail", c: "is-out" }), note: "<code>850</code> of <code>900</code> answers are <code>401</code>: password guessing." },
                    { stage: show({ 0: "done", 1: "out" }, { t: "limit /login, answer 429", c: "is-done" }), note: "<b>Conclusion.</b> Limit the abused action per source and per account, not the busiest address." },
                ];
            },
        };

        VIZ["t80-q-flood"] = {
            title: "Where 4 Gbit/s of flood can be stopped",
            legend: [["lg-act", "this step"], ["lg-out", "full or dropped"], ["lg-done", "healthy"]],
            options: [{ value: "local", label: "Filter on the server" }, { value: "flow", label: "Flowspec upstream" }, { value: "rtbh", label: "Black hole upstream" }],
            build(opt = "local") {
                const net = { W: 680, H: 220,
                    nodes: {
                        src: { x: 70, y: 80, t: "Senders", type: "cloud" },
                        q: { x: 300, y: 80, t: "Quayside", type: "router" },
                        srv: { x: 580, y: 80, t: "Servers", s: "API, web, DNS", type: "server" },
                    },
                    links: [["src", "q"], ["q", "srv", "port 1 Gbit/s"]],
                };
                const sale = { n: { srv: "done" }, l: { "q-srv": "done" }, pk: { on: "q-srv", t: "normal", k: "done" }, note: "On a normal day, requests use a small part of the port." };
                const flood = { n: { src: "out" }, l: { "src-q": "out" }, pk: { on: "src-q", t: "4 Gbit/s", k: "out" }, note: "A flood of <code>4 Gbit/s</code> arrives for the API address." };
                const full = { n: { q: "act" }, l: { "q-srv": "out" }, pk: { on: "q-srv", t: "1 of 4 fits", k: "out" }, note: "Only <code>1 Gbit/s</code> fits on the port. Three of four packets are lost, good ones too." };
                const tail = {
                    local: [
                        { n: { srv: "act" }, l: { "q-srv": "out" }, s: { srv: "drops UDP" }, note: "The server's firewall drops the flood that reaches it." },
                        { n: { srv: "out" }, l: { "q-srv": "out" }, s: { srv: "users fail" }, note: "<b>Conclusion.</b> The loss happened before the firewall, so users still fail." },
                    ],
                    flow: [
                        { n: { q: "act" }, l: { "src-q": "out" }, s: { q: "UDP 123: rate 0" }, note: "The provider installs one rule: UDP from port <code>123</code> to <code>.20</code>, rate <code>0</code>." },
                        { n: { q: "done", srv: "done" }, l: { "src-q": "out", "q-srv": "done" }, s: { q: "drops match", srv: "API, web, DNS up" }, note: "<b>Conclusion.</b> Only the matching packets die. The API, which uses TCP, keeps working." },
                    ],
                    rtbh: [
                        { n: { q: "act" }, l: { "src-q": "out" }, s: { q: "drops .20/32" }, note: "The provider discards every packet for <code>203.0.113.20</code>." },
                        { n: { q: "done", srv: "cmp" }, l: { "src-q": "out", "q-srv": "done" }, s: { q: "drops .20/32", srv: "web, DNS up" }, note: "<b>Conclusion.</b> Web and DNS recover. The API is off until the black hole is removed." },
                    ],
                }[opt];
                return topoFrames(net, [{ note: "The servers share one <code>1 Gbit/s</code> port." }, sale, flood, full, ...tail]);
            },
        };
    }

    /* ---- 81. Zero Trust, Segmentation and Access Control */
    {
        VIZ["t81-dot1x"] = {
            title: "802.1X: the port opens only after the server says yes",
            legend: [["lg-act", "message now"], ["lg-done", "port open"], ["lg-out", "refused"]],
            options: [{ value: "ok", label: "Certificate accepted" }, { value: "no", label: "Certificate refused" }],
            build(opt = "ok") {
                const actors = [{ id: "d", t: "Laptop", s: "supplicant" }, { id: "s", t: "Front AP", s: "authenticator" }, { id: "r", t: "RADIUS", s: "192.168.10.5" }];
                const end = opt === "ok" ? [
                    { from: "r", to: "s", t: "Accept, VLAN 10", k: "done", state: { r: "decided" }, note: "<b>Access-Accept</b> carries EAP-Success and the VLAN attributes." },
                    { from: "s", to: "d", t: "EAP-Success", k: "done", state: { s: "port open" }, note: "The AP opens the port and places it in VLAN <code>10</code>. On Wi-Fi the 4-way handshake follows." },
                    { hl: { d: "done", s: "done", r: "done" }, note: "<b>Conclusion.</b> The server decided, the AP enforced, and normal traffic flows only now." },
                ] : [
                    { from: "r", to: "s", t: "Access-Reject", k: "out", state: { r: "decided" }, note: "The certificate is expired or untrusted. The server sends <b>Access-Reject</b> with EAP-Failure." },
                    { from: "s", to: "d", t: "EAP-Failure", k: "out", state: { s: "still closed" }, note: "The AP passes the failure on. The port stays closed." },
                    { hl: { d: "out", s: "out" }, note: "<b>Conclusion.</b> A clear Reject means the request reached the server and was judged. Read its log for the reason." },
                ];
                return lanesFrames(actors, [
                    { state: { s: "port closed" }, note: "The laptop connects. Only EAPOL messages may pass." },
                    { from: "s", to: "d", t: "Request Identity", note: "The AP asks: who are you?" },
                    { from: "d", to: "s", t: "Response: asha", note: "The laptop answers over EAPOL." },
                    { from: "s", to: "r", t: "Access-Request", note: "The AP wraps the EAP message in RADIUS, UDP port <code>1812</code>." },
                    { from: "r", to: "s", t: "Access-Challenge", note: "The server starts EAP-TLS and asks for more." },
                    { from: "s", to: "d", t: "EAP-TLS start", note: "The AP relays it without judging." },
                    { from: "d", to: "r", t: "TLS in fragments", dash: true, note: "Several round trips carry the certificates both ways, through the AP." },
                    { at: "r", t: "checks certificate", state: { r: "deciding" }, note: "The server checks the client's certificate and its own policy." },
                    ...end,
                ]);
            },
        };

        VIZ["t81-q-reach"] = {
            title: "What a taken-over camera can reach",
            legend: [["lg-act", "taken over"], ["lg-out", "can be tried"], ["lg-done", "cut off"]],
            build() {
                const net = {
                    W: 680, H: 250,
                    nodes: {
                        cam: { x: 70, y: 120, t: "Camera", type: "host" },
                        r: { x: 300, y: 120, t: "Router", type: "router" },
                        st: { x: 550, y: 35, t: "Staff 12", s: "+ printer", type: "host" },
                        till: { x: 550, y: 105, t: "Tills 3", type: "host" },
                        g: { x: 550, y: 175, t: "Guests 30", type: "host" },
                        c3: { x: 200, y: 215, t: "Cameras 3", type: "host" },
                    },
                    links: [["cam", "r"], ["r", "st"], ["r", "till"], ["r", "g"], ["cam", "c3"]],
                };
                const all = (k) => ({ st: k, till: k, g: k, c3: k });
                const paths = (k) => ({ "r-st": k, "r-till": k, "r-g": k });
                return topoFrames(net, [
                    { n: { cam: "act" }, note: "One camera is taken over. 50 devices are connected." },
                    { n: { cam: "act", ...all("out") }, l: { "cam-r": "out", "cam-c3": "out", ...paths("out") }, caps: [[420, 235, "flat: 49 targets"]], note: "On a flat LAN all <code>49</code> others can be tried." },
                    { n: { cam: "act", r: "cmp", ...all("out") }, l: { "cam-r": "act", "cam-c3": "out" }, caps: [[420, 235, "zones: the router filters"]], note: "Now the zones exist. Traffic to another zone must pass the router." },
                    { n: { cam: "act", r: "act", st: "done", till: "done", g: "done", c3: "out" }, l: { "cam-r": "act", "cam-c3": "out", ...paths("done") }, caps: [[420, 235, "3 camera peers left"]], note: "The router drops it: <code>12 + 1 + 3 + 30 = 46</code> devices are cut off." },
                    { n: { cam: "act", ...all("done") }, l: { "cam-c3": "done", ...paths("done") }, caps: [[420, 235, "0 peers"]], note: "Isolated switch ports cut off the other <code>3</code> cameras, which the router never saw." },
                    { n: { cam: "act", r: "cmp", ...all("done") }, l: { "cam-r": "cmp" }, caps: [[420, 235, "only DHCP and DNS remain"]], note: "<b>Conclusion.</b> Two walls take the list from 49 devices to none, leaving the router's own DHCP and DNS." },
                ]);
            },
        };

        VIZ["t81-q-shadow"] = {
            title: "One packet walks the chain from the top",
            legend: [["lg-act", "checked now"], ["lg-out", "wrong rule"], ["lg-done", "right result"]],
            build() {
                const bad = ["iif vlan40 accept  (temporary)", "established,related accept", "invalid drop", "vlan50 to printer 9100 accept", "everything else: count", "policy drop"];
                const good = bad.slice(1);
                const pk = (t, c) => rowHTML("Packet", [{ t, c }]);
                const f = (lines, marks, t, c, note) => ({ stage: stackHTML(pk(t, c), codeHTML(lines, marks)), note });
                const p = "vlan40 → 192.168.50.20:5900";
                return [
                    f(bad, {}, p, "is-cmp", "A camera packet arrives on <code>vlan40</code>."),
                    f(bad, { 0: "is-act" }, p, "is-act", "The first rule asks only for the input port. It matches."),
                    f(bad, { 0: "is-out" }, "accepted", "is-out", "It accepts. The rules below are never checked."),
                    f(good, {}, p, "is-cmp", "Chen deletes the temporary rule by its handle. A new SYN arrives."),
                    f(good, { 0: "is-act" }, p, "is-act", "It is not part of an existing connection."),
                    f(good, { 2: "is-act" }, p, "is-act", "It is not invalid, and not from the tills."),
                    f(good, { 3: "is-act" }, p, "is-act", "The counting rule records it and gives no verdict."),
                    f(good, { 4: "is-done" }, "dropped", "is-done", "<b>Conclusion.</b> The chain policy drops it. Order decides, so remove the early accept."),
                ];
            },
        };

        VIZ["t81-q-silent"] = {
            title: "A wrong shared secret makes the server silent",
            legend: [["lg-act", "sent now"], ["lg-out", "discarded"], ["lg-done", "works"]],
            build() {
                const actors = [{ id: "s", t: "Front AP", s: ".60.11" }, { id: "r", t: "RADIUS", s: "192.168.10.5" }];
                return lanesFrames(actors, [
                    { note: "The AP has one secret for this server. The server has its own copy." },
                    { from: "s", to: "r", t: "Request id=7", time: "0 s", note: "The AP signs the request with its secret." },
                    { at: "r", t: "value differs", k: "out", keep: true, note: "The server computes a different Message-Authenticator and discards the packet." },
                    { from: "s", to: "r", t: "Request id=7", time: "3 s", note: "No answer, so the AP sends the same request again." },
                    { from: "s", to: "r", t: "Request id=7", time: "6 s", note: "And again. No Reject ever comes back." },
                    { at: "s", t: "secret corrected", k: "done", keep: true, note: "Chen sets the same secret on both sides." },
                    { from: "s", to: "r", t: "new request", note: "The check value now matches." },
                    { from: "r", to: "s", t: "Challenge", k: "done", note: "<b>Conclusion.</b> The server answers. Silence pointed at the path or the secret, not at Asha." },
                ]);
            },
        };

        VIZ["t81-q-dns"] = {
            title: "Which chain does each packet meet?",
            legend: [["lg-act", "on the way"], ["lg-out", "dropped"], ["lg-done", "passes"]],
            build() {
                const net = {
                    W: 680, H: 190,
                    nodes: {
                        till: { x: 80, y: 80, t: "Till", s: "192.168.50.20", type: "host" },
                        r: { x: 330, y: 80, t: "Router", s: "192.168.50.1", type: "router" },
                        api: { x: 590, y: 80, t: "API", s: "203.0.113.20", type: "server" },
                    },
                    links: [["till", "r"], ["r", "api"]],
                };
                return topoFrames(net, [
                    { n: { till: "act" }, note: "The till needs the address of the booking API." },
                    { n: { till: "act" }, l: { "till-r": "act" }, pk: { on: "till-r", t: "DNS ask" }, note: "It asks the router on port <code>53</code>. This packet is for the router itself." },
                    { n: { r: "out" }, l: { "till-r": "out" }, pk: { at: "r", t: "dropped", k: "out" }, caps: [[330, 170, "input chain: no rule"]], note: "The <code>input</code> chain has no rule for <code>vlan50</code>, so the policy drops it." },
                    { n: { r: "act" }, caps: [[330, 170, "input: allow 53 and 67"]], note: "Chen allows DNS and DHCP in the <code>input</code> chain." },
                    { n: { r: "done" }, l: { "till-r": "done" }, pk: { on: "till-r", f: 0.4, t: "answer", k: "done" }, note: "The name now resolves." },
                    { n: { api: "done", r: "done" }, l: { "till-r": "done", "r-api": "done" }, pk: { on: "r-api", t: "TCP 443", k: "done" }, caps: [[330, 170, "forward chain: already allowed"]], note: "<b>Conclusion.</b> Traffic through the router uses <code>forward</code>. Traffic to it uses <code>input</code>." },
                ]);
            },
        };
    }

    /* ---- 82. Data-Centre Networks */
    {
        VIZ["t82-vxlan"] = {
            title: "One frame from web1 to web2 inside VXLAN",
            legend: [["lg-act", "working now"], ["lg-done", "delivered"]],
            build() {
                const net = {
                    W: 680, H: 250,
                    nodes: {
                        w1: { x: 60, y: 190, t: "web1", s: "10.20.1.11", type: "server" },
                        l1: { x: 210, y: 190, t: "leaf1", s: ".255.11", type: "router" },
                        s1: { x: 210, y: 60, t: "spine1", type: "router" },
                        s2: { x: 470, y: 60, t: "spine2", type: "router" },
                        l2: { x: 470, y: 190, t: "leaf2", s: ".255.12", type: "router" },
                        w2: { x: 620, y: 190, t: "web2", s: "10.20.1.12", type: "server" },
                    },
                    links: [["w1", "l1"], ["l1", "s1"], ["l1", "s2"], ["l2", "s1"], ["l2", "s2"], ["l2", "w2"]],
                };
                const inner = [["inner Eth", "14 B", "cmp"], ["IP .1.11 to .1.12", "84 B", "cmp"]];
                const outer = (mac, ttl) => [[mac, "14 B", "idle"], ["IP TTL " + ttl, "20 B", "act"], ["UDP 42708-4789", "8 B", "act"], ["VNI 10010", "8 B", "act"], ...inner];
                const f = (st, pkt, title, note) => ({ stage: stackHTML(topoHTML(net, st), packetHTML(pkt, { title })), note });
                return [
                    f({ n: { w1: "act" } }, inner, "what web1 builds: 98 bytes", "<code>web1</code> pings <code>web2</code>. It thinks both are on one LAN."),
                    f({ n: { w1: "act" }, l: { "w1-l1": "act" }, pk: { on: "w1-l1", t: "frame" } }, inner, "on web1's cable: 98 bytes", "The plain Ethernet frame goes to <code>leaf1</code>."),
                    f({ n: { l1: "act" } }, inner, "leaf1 looks up the destination MAC", "<code>leaf1</code> finds <code>00:00:5e:00:53:12</code> behind VTEP <code>10.20.255.12</code>."),
                    f({ n: { l1: "act" } }, outer("to spine2", 64), "wrapped: 148 bytes", "It adds outer IP, UDP and VXLAN headers: <code>50</code> bytes more."),
                    f({ n: { l1: "act" }, l: { "l1-s2": "act" }, pk: { on: "l1-s2", t: "VXLAN" } }, outer("to spine2", 64), "leaf1 to spine2", "The hash of the outer header picks the path through <code>spine2</code>."),
                    f({ n: { s2: "act" } }, outer("to spine2", 64), "spine2 reads the outer IP only", "<code>spine2</code> routes to <code>10.20.255.12</code>. It never looks at the inner frame."),
                    f({ n: { s2: "act" }, l: { "l2-s2": "act" }, pk: { on: "l2-s2", t: "VXLAN" } }, outer("to leaf2", 63), "spine2 to leaf2", "The outer TTL drops to <code>63</code> and the outer MACs change."),
                    f({ n: { l2: "act" } }, inner, "unwrapped by leaf2", "<code>leaf2</code> removes the wrapper and checks the VNI <code>10010</code>."),
                    f({ n: { w2: "done" }, l: { "l2-w2": "done" }, pk: { on: "l2-w2", t: "frame", k: "done" } }, inner, "exactly the frame web1 sent", "<b>Conclusion.</b> <code>web2</code> gets the original frame, TTL untouched, as if both shared one switch."),
                ];
            },
        };

        VIZ["t82-q-oversub"] = {
            title: "Counting the rack in Gbps",
            legend: [["lg-act", "new value"], ["lg-done", "meets 2:1"], ["lg-out", "over 2:1"]],
            build() {
                const f = (up, label, mark, note) => ({ stage: stackHTML(barsHTML([1000, up], { 1: mark }), chipsHTML(["down 1000 Gbps", label], { 1: mark })), note });
                return [
                    { stage: stackHTML(barsHTML([1000], { 0: "is-act" }), chipsHTML(["40 x 25 = 1000 Gbps down"])), note: "The servers can send <code>1000</code> Gbps in total." },
                    f(400, "4 spines: 400 up = 2.5:1", "is-out", "Four uplinks give <code>400</code> Gbps. The ratio is above the target."),
                    f(300, "1 spine lost: 300 up = 3.3:1", "is-out", "With one spine down it becomes about <code>3.3:1</code>."),
                    f(500, "5 spines: 500 up = 2:1", "is-done", "A fifth spine reaches <code>2:1</code>."),
                    f(400, "5 spines, 1 lost: 400 = 2.5:1", "is-out", "But losing one of the five brings back <code>2.5:1</code>."),
                    f(500, "6 spines, 1 lost: 500 = 2:1", "is-done", "<b>Conclusion.</b> Six spines keep <code>2:1</code> even with one spine down."),
                ];
            },
        };

        VIZ["t82-q-hash"] = {
            title: "What the hash sees decides the spine",
            legend: [["lg-act", "choosing"], ["lg-done", "both spines used"], ["lg-out", "one spine only"]],
            build() {
                const head = ["outer source port", "policy 0", "policy 1"];
                const t = (rows, marks, note) => ({ stage: tableHTML("leaf1 path choice", head, rows, marks), note });
                return [
                    t([["54033", "?", "?"], ["47964", "?", "?"], ["40879", "?", "?"], ["36152", "?", "?"]], {}, "Four connections differ only in the outer source port."),
                    t([["54033", "spine2", "?"], ["47964", "spine2", "?"], ["40879", "spine2", "?"], ["36152", "spine2", "?"]], { "0,1": "out", "1,1": "out", "2,1": "out", "3,1": "out" }, "Policy <code>0</code> ignores ports: one key, so all four choose <code>spine2</code>."),
                    t([["54033", "spine2", "spine2"], ["47964", "spine2", "?"], ["40879", "spine2", "?"], ["36152", "spine2", "?"]], { "0,2": "act" }, "Policy <code>1</code> hashes the ports too. Port <code>54033</code> lands on <code>spine2</code>."),
                    t([["54033", "spine2", "spine2"], ["47964", "spine2", "spine2"], ["40879", "spine2", "?"], ["36152", "spine2", "?"]], { "1,2": "act" }, "Port <code>47964</code> also lands on <code>spine2</code>."),
                    t([["54033", "spine2", "spine2"], ["47964", "spine2", "spine2"], ["40879", "spine2", "spine1"], ["36152", "spine2", "?"]], { "2,2": "act" }, "Port <code>40879</code> goes to <code>spine1</code>."),
                    t([["54033", "spine2", "spine2"], ["47964", "spine2", "spine2"], ["40879", "spine2", "spine1"], ["36152", "spine2", "spine1"]], { "0,2": "done", "1,2": "done", "2,2": "done", "3,2": "done" }, "<b>Conclusion.</b> The route lookup now gives two ports per spine. Uplink byte counters show what traffic really does."),
                ];
            },
        };

        VIZ["t82-q-mtu"] = {
            title: "Finding the one small port",
            legend: [["lg-act", "being tested"], ["lg-done", "passes 1550"], ["lg-out", "drops"]],
            build() {
                const net = {
                    W: 680, H: 240,
                    nodes: {
                        l1: { x: 120, y: 120, t: "leaf1", type: "router" },
                        s1: { x: 340, y: 50, t: "spine1", type: "router" },
                        s2: { x: 340, y: 190, t: "spine2", type: "router" },
                        l2: { x: 560, y: 120, t: "leaf2", type: "router" },
                    },
                    links: [["l1", "s1"], ["l1", "s2"], ["s1", "l2"], ["s2", "l2"]],
                };
                return topoFrames(net, [
                    { n: { l2: "act" }, note: "Large pings vanish. The underlay should carry <code>1550</code> bytes everywhere." },
                    { l: { "l1-s2": "act", "s2-l2": "act" }, pk: { on: "l1-s2", t: "1500", k: "act" }, note: "A <code>1422</code>-byte ping makes a <code>1500</code>-byte outer packet. It fits everywhere." },
                    { n: { l2: "act" }, l: { "s1-l2": "done" }, pk: { on: "s1-l2", t: "1550", k: "done" }, note: "From <code>leaf2</code>, a <code>1550</code>-byte ping to spine1 is answered." },
                    { n: { l2: "act", s2: "out" }, l: { "s1-l2": "done", "s2-l2": "out" }, pk: { on: "s2-l2", t: "1550", k: "out" }, note: "The same ping to spine2 gets nothing." },
                    { n: { s2: "out" }, l: { "s1-l2": "done", "s2-l2": "out" }, s: { s2: "eth2 mtu 1500" }, note: "On <code>spine2</code>, <code>eth2</code> shows <code>mtu 1500</code>." },
                    { n: { s2: "done" }, l: { "s1-l2": "done", "s2-l2": "done" }, s: { s2: "eth2 mtu 1550" }, note: "<b>Conclusion.</b> Raise that one port to <code>1550</code> and the full-size ping answers." },
                ]);
            },
        };
    }

    /* ---- 83. Cloud Virtual Networks */
    {
        VIZ["t83-packet-life"] = {
            title: "One booking in the cloud plan, then one update download",
            legend: [["lg-act", "packet now"], ["lg-done", "arrived"], ["lg-out", "refused"]],
            build() {
                const net = {
                    W: 680, H: 270,
                    nodes: {
                        net: { x: 70, y: 80, t: "Internet", s: "Dora", type: "cloud" },
                        lb: { x: 250, y: 80, t: "Load balancer", s: "public subnet", type: "server", w: 120 },
                        web: { x: 440, y: 80, t: "web1", s: "10.20.1.11", type: "server" },
                        db: { x: 620, y: 80, t: "Database", s: "10.20.2.21", type: "server" },
                        nat: { x: 250, y: 200, t: "NAT gateway", s: "public subnet", type: "server", w: 120 },
                    },
                    links: [["net", "lb"], ["lb", "web"], ["web", "db"], ["web", "nat"], ["nat", "net"]],
                };
                return topoFrames(net, [
                    { note: "The plan: a load balancer and a NAT gateway face the Internet. <code>web1</code> and the database have private addresses only." },
                    { n: { net: "act" }, l: { "net-lb": "act" }, pk: { on: "net-lb", f: 0.5, t: "HTTPS :443", k: "act" }, note: "Dora's phone connects to the load balancer's public address on port <code>443</code>." },
                    { n: { lb: "act" }, pk: { at: "lb", t: "rule: allow 443" }, note: "The filter in front of the load balancer allows <code>443</code> from anywhere." },
                    { n: { web: "act" }, l: { "lb-web": "act" }, pk: { on: "lb-web", f: 0.5, t: "to .1.11", k: "act" }, note: "The load balancer picks <code>web1</code>. The route <code>10.20.0.0/16 local</code> carries the packet." },
                    { n: { db: "act" }, l: { "web-db": "act" }, pk: { on: "web-db", f: 0.5, t: "query", k: "act" }, note: "<code>web1</code> asks the database. Its filter allows only the web subnet." },
                    { n: { db: "done", web: "done", lb: "done", net: "done" }, l: { "net-lb": "done", "lb-web": "done", "web-db": "done" }, note: "The replies return the same way. Stateful filters let them pass without extra rules." },
                    { n: { web: "act", nat: "act" }, l: { "web-nat": "act" }, pk: { on: "web-nat", f: 0.5, t: "update", k: "act" }, note: "Later <code>web1</code> downloads an update. <code>0.0.0.0/0</code> points to the NAT gateway." },
                    { n: { nat: "act", net: "act" }, l: { "nat-net": "act" }, pk: { on: "nat-net", f: 0.5, t: "new source", k: "act" }, note: "The NAT gateway replaces the private source <code>10.20.1.11</code> with its own public address." },
                    { n: { web: "done", nat: "done", net: "done" }, l: { "nat-net": "done", "web-nat": "done" }, note: "The reply matches the remembered connection and is translated back to <code>10.20.1.11</code>." },
                    { n: { net: "out", nat: "out" }, l: { "nat-net": "out" }, pk: { at: "nat", t: "new: dropped", k: "out" }, note: "<b>Conclusion.</b> A stranger cannot start a connection through the NAT gateway. The only way in is the load balancer." },
                ]);
            },
        };

        VIZ["t83-q-routes"] = {
            title: "Matching destinations against the web subnet's table",
            legend: [["lg-act", "checking"], ["lg-done", "right target"], ["lg-out", "wrong target"]],
            build() {
                const routes = [["10.20.0.0/16", "local"], ["192.168.10.0/24", "VPN gateway"], ["0.0.0.0/0", "NAT gateway"]];
                const t = (rows, m) => tableHTML("Web subnet routes", ["Prefix", "Target"], rows, m);
                const d = (rows, m) => tableHTML("Packets", ["Destination", "Goes to"], rows, m);
                const a = ["10.20.2.21", "local"], b = ["192.168.10.37", "VPN gateway"], c = ["192.168.30.10", "NAT gateway"];
                return [
                    { stage: sideHTML(t(routes, {}), d([["?", "?"]], {})), note: "For each destination, find the longest prefix that contains it." },
                    { stage: sideHTML(t(routes, { 0: "act", 2: "cmp" }), d([a], { 0: "done" })), note: "<code>10.20.2.21</code> matches <code>/16</code> and <code>/0</code>. The <code>/16</code> is longer." },
                    { stage: sideHTML(t(routes, { 1: "act" }), d([a, b], { 1: "done" })), note: "<code>192.168.10.37</code> matches the shop route." },
                    { stage: sideHTML(t(routes, { 2: "act" }), d([a, b, c], { 2: "out" })), note: "<code>192.168.30.10</code> matches only <code>0.0.0.0/0</code>. It is sent towards the Internet and lost." },
                    { stage: sideHTML(t(routes.concat([["192.168.30.0/24", "VPN gateway"]]), { 3: "done" }), d([a, b, c], { 2: "out" })), note: "Add a route for the workshop through the VPN gateway." },
                    { stage: sideHTML(t(routes.concat([["192.168.30.0/24", "VPN gateway"]]), { 3: "act" }), d([a, b, ["192.168.30.10", "VPN gateway"]], { 2: "done" })), note: "<b>Conclusion.</b> The bench now uses the tunnel. The workshop needs a route back to <code>10.20.0.0/16</code> as well." },
                ];
            },
        };

        VIZ["t83-q-acl"] = {
            title: "The reply meets a stateless outbound list",
            legend: [["lg-act", "now"], ["lg-done", "allowed"], ["lg-out", "dropped"]],
            build() {
                const actors = [{ id: "c", t: "Dora's phone", s: "port 51514" }, { id: "a", t: "Subnet ACL", s: "stateless" }, { id: "s", t: "Test server", s: "port 443" }];
                return lanesFrames(actors, [
                    { note: "The ACL checks each packet alone, once on the way in and once on the way out." },
                    { from: "c", to: "a", t: "SYN to 443", note: "The request arrives: destination port <code>443</code>." },
                    { from: "a", to: "s", t: "rule 100 in ✓", k: "done", note: "Inbound rule 100 allows it." },
                    { from: "s", to: "a", t: "SYN-ACK to 51514", note: "The reply has destination port <code>51514</code>." },
                    { at: "a", t: "out: not 443", k: "out", note: "Outbound rule 100 does not match, so the <code>*</code> rule drops the reply. The phone keeps waiting." },
                    { at: "a", t: "add 1024-65535", note: "Chen allows outbound TCP to ports <code>1024-65535</code>." },
                    { from: "c", to: "a", t: "SYN retried", note: "The phone sends the SYN again." },
                    { from: "a", to: "s", t: "rule in ✓", k: "done", note: "Inbound, as before." },
                    { from: "s", to: "c", t: "SYN-ACK ✓", k: "done", note: "<b>Conclusion.</b> The reply leaves. A stateless list needs a rule for each direction of each flow." },
                ]);
            },
        };

        VIZ["t83-q-peering"] = {
            title: "Why the shop stops at the peering",
            legend: [["lg-act", "packet now"], ["lg-done", "works"], ["lg-out", "no path"]],
            build() {
                const net = {
                    W: 680, H: 260,
                    nodes: {
                        shop: { x: 80, y: 90, t: "Shop", s: "192.168.10.0/24", type: "host" },
                        web: { x: 340, y: 90, t: "Website net", s: "10.20.0.0/16", type: "server", w: 130 },
                        rep: { x: 590, y: 90, t: "Reports net", s: "10.60.0.0/16", type: "server", w: 130 },
                        hub: { x: 340, y: 200, t: "Hub", s: "transit hub", type: "router" },
                    },
                    links: [["shop", "web", "VPN"], ["web", "rep", "peering"], ["shop", "hub"], ["web", "hub"], ["rep", "hub"]],
                };
                const h = ["hub", "shop-hub", "web-hub", "rep-hub"];
                return topoFrames(net, [
                    { hide: h, note: "The shop has a VPN to one network. That network has a peering to another." },
                    { hide: h, l: { "shop-web": "act" }, pk: { on: "shop-web", f: 0.5, t: "to .1.11", k: "act" }, note: "A packet for <code>10.20.1.11</code> uses the VPN and arrives." },
                    { hide: h, l: { "shop-web": "done" }, pk: { at: "web", t: "to 10.60.4.9?" }, n: { web: "act" }, note: "A packet for <code>10.60.4.9</code> would have to pass through the website network and on over the peering." },
                    { hide: h, l: { "shop-web": "done", "web-rep": "out" }, n: { rep: "out" }, note: "The peering does not carry a third network's traffic by default. The shop gets no reply." },
                    { l: { "shop-hub": "act", "web-hub": "act", "rep-hub": "act" }, n: { hub: "act" }, note: "One fix: attach all three to a transit hub, with routes both ways." },
                    { n: { hub: "done", rep: "done", shop: "done" }, l: { "shop-hub": "done", "rep-hub": "done" }, pk: { on: "rep-hub", f: 0.5, t: "to .4.9", k: "done" }, note: "<b>Conclusion.</b> The hub is a router that is allowed to pass traffic between its attachments." },
                ]);
            },
        };
    }

    /* ---- 84. Container and Kubernetes Networking */
    {
        VIZ["t84-publish"] = {
            title: "A request to a published port, out and back",
            legend: [["lg-act", "working now"], ["lg-done", "answered"]],
            build() {
                const net = {
                    W: 680, H: 230,
                    nodes: {
                        pc: { x: 66, y: 80, t: "Laptop", s: "192.168.10.37", type: "host" },
                        r: { x: 236, y: 80, t: "Router", s: "198.51.100.7", type: "router" },
                        h: { x: 420, y: 80, t: "Host NAT", s: "203.0.113.10", type: "firewall" },
                        c: { x: 610, y: 80, t: "booking-a", s: "172.18.0.11", type: "server" },
                    },
                    links: [["pc", "r"], ["r", "h"], ["h", "c"]],
                };
                const f = (n, l, pk, src, dst, note) => ({ n, l, pk, caps: [[340, 170, "source " + src], [340, 195, "destination " + dst]], note });
                return topoFrames(net, [
                    f({ pc: "act" }, {}, { at: "pc", t: "request" }, "192.168.10.37", "203.0.113.10:8088", "Asha's laptop asks for port <code>8088</code> on the web server."),
                    f({ r: "act" }, { "pc-r": "act" }, { on: "pc-r", t: "request" }, "192.168.10.37", "203.0.113.10:8088", "The packet reaches the shop router first."),
                    f({ r: "act" }, { "r-h": "act" }, { on: "r-h", t: "request" }, "198.51.100.7:45622", "203.0.113.10:8088", "The router replaces the private source with its public address."),
                    f({ h: "act" }, {}, { at: "h", t: "8088 rule" }, "198.51.100.7:45622", "203.0.113.10:8088", "In <code>prerouting</code> the host matches its publish rule."),
                    f({ h: "act" }, { "h-c": "act" }, { on: "h-c", t: "to :80" }, "198.51.100.7:45622", "172.18.0.11:80", "Only the destination changes. The host records both forms."),
                    f({ c: "act" }, {}, { at: "c", t: "request" }, "198.51.100.7:45622", "172.18.0.11:80", "The container receives it and sees the real public source."),
                    f({ c: "act" }, { "h-c": "act" }, { on: "h-c", t: "reply", k: "done" }, "172.18.0.11:80", "198.51.100.7:45622", "The container answers. Its gateway is the host."),
                    f({ h: "act" }, {}, { at: "h", t: "rewrite" }, "203.0.113.10:8088", "198.51.100.7:45622", "Connection tracking turns the source back into the published address."),
                    f({ r: "act" }, { "r-h": "act" }, { on: "r-h", t: "reply", k: "done" }, "203.0.113.10:8088", "198.51.100.7:45622", "The reply looks as if the web server itself sent it."),
                    f({ pc: "done" }, { "pc-r": "done" }, { at: "pc", t: "200 OK", k: "done" }, "203.0.113.10:8088", "192.168.10.37", "<b>Conclusion.</b> The router rewrote the source and the host rewrote the destination; each undid its own change."),
                ]);
            },
        };

        VIZ["t84-q-egress"] = {
            title: "Why the reply does not come back",
            legend: [["lg-act", "this step"], ["lg-out", "lost"], ["lg-done", "works"]],
            options: [{ value: "no", label: "No masquerade" }, { value: "yes", label: "With masquerade" }],
            build(opt = "no") {
                const actors = [{ id: "c", t: "booking-a", s: "172.18.0.11" }, { id: "h", t: "Host", s: "203.0.113.10" }, { id: "r", t: "Resolver", s: ".153" }];
                const first = { from: "c", to: "h", t: "echo request", note: "The container sends the ping to its gateway, the host." };
                const rest = opt === "no" ? [
                    { from: "h", to: "r", t: "src 172.18.0.11", note: "The host forwards it unchanged." },
                    { at: "r", t: "no route to it", k: "out", keep: true, note: "The resolver knows no route to <code>172.18.0.0/24</code>." },
                    { from: "r", to: "h", t: "reply to gateway", lost: true, note: "The reply goes to the resolver's default gateway and is lost." },
                    { at: "c", t: "100% loss", k: "out", note: "<b>Conclusion.</b> The request arrived; only the way back was missing." },
                ] : [
                    { at: "h", t: "masquerade", keep: true, note: "The host rewrites the source and records it." },
                    { from: "h", to: "r", t: "src 203.0.113.10", note: "The resolver sees a neighbour it can answer." },
                    { from: "r", to: "h", t: "echo reply", note: "The reply comes to the host." },
                    { from: "h", to: "c", t: "dst 172.18.0.11", k: "done", note: "The host restores the container address." },
                    { at: "c", t: "ttl=63", k: "done", note: "<b>Conclusion.</b> Masquerade gives the reply a way home." },
                ];
                return lanesFrames(actors, [{ note: "The container pings the resolver with forwarding switched on." }, first, ...rest]);
            },
        };

        VIZ["t84-q-mtu"] = {
            title: "1500 bytes inside do not fit 1500 outside",
            legend: [["lg-act", "added now"], ["lg-out", "too big"], ["lg-done", "fits"]],
            build() {
                const strip = (parts, title) => packetHTML(parts, { title });
                const inner = ["inner IP", "1500 B"];
                return [
                    { stage: strip([[inner[0], inner[1], "cmp"]], "in the container: 1500"), note: "The container sends a full packet of <code>1500</code> bytes." },
                    { stage: strip([["Ethernet", "14 B", "act"], inner], "with inner header: 1514"), note: "The whole Ethernet frame is carried, so add 14." },
                    { stage: strip([["VXLAN", "8 B", "act"], ["Ethernet", "14 B"], inner], "1522"), note: "The VXLAN header with the VNI adds 8." },
                    { stage: strip([["UDP", "8 B", "act"], ["VXLAN", "8 B"], ["Ethernet", "14 B"], inner], "1530"), note: "UDP adds 8." },
                    { stage: strip([["IP", "20 B", "act"], ["UDP", "8 B"], ["VXLAN", "8 B"], ["Ethernet", "14 B"], inner], "1550"), note: "The outer IP header adds 20." },
                    { stage: strip([["IP", "20 B", "out"], ["UDP", "8 B", "out"], ["VXLAN", "8 B", "out"], ["Ethernet", "14 B", "out"], ["inner IP", "1500 B", "out"]], "1550 > 1500: dropped"), note: "The underlay allows <code>1500</code>, so the VXLAN port takes only <code>1450</code> inside. The host drops the frame with no error." },
                    { stage: strip([["IP", "20 B", "done"], ["UDP", "8 B", "done"], ["VXLAN", "8 B", "done"], ["Ethernet", "14 B", "done"], ["inner IP", "1450 B", "done"]], "1500: fits"), note: "<b>Conclusion.</b> Set the container MTU to <code>1450</code>, or raise the underlay to at least 1550." },
                ];
            },
        };

        VIZ["t84-q-hairpin"] = {
            title: "Calling a published port from the same bridge",
            legend: [["lg-act", "this step"], ["lg-out", "rejected"], ["lg-done", "works"]],
            options: [{ value: "bad", label: "Reply skips the NAT" }, { value: "good", label: "Reply passes the NAT" }],
            build(opt = "bad") {
                const actors = [{ id: "b", t: "booking-b", s: ".12" }, { id: "h", t: "Host NAT", s: ".10" }, { id: "a", t: "booking-a", s: ".11" }];
                const start = [
                    { note: "<code>booking-b</code> calls the published address of its neighbour." },
                    { from: "b", to: "h", t: "SYN to .10:8088", note: "The SYN goes to the gateway, the host." },
                    { from: "h", to: "a", t: "SYN to .11:80", note: "The host rewrites the destination and sends it back onto the bridge." },
                ];
                const rest = opt === "bad" ? [
                    { from: "a", to: "b", t: "SYN-ACK from .11:80", note: "<code>booking-a</code> answers its neighbour directly over the bridge." },
                    { at: "b", t: "never called .11", k: "out", keep: true, note: "<code>booking-b</code> expects an answer from <code>203.0.113.10:8088</code>." },
                    { from: "b", to: "a", t: "RST", k: "out", note: "<b>Conclusion.</b> The reply missed the NAT, so the connection is reset and retried until curl times out." },
                ] : [
                    { from: "a", to: "h", t: "SYN-ACK from .11:80", note: "The reply goes through the host's rules." },
                    { at: "h", t: "undo the DNAT", keep: true, note: "Connection tracking restores the source." },
                    { from: "h", to: "b", t: "SYN-ACK from .10:8088", k: "done", note: "<b>Conclusion.</b> The answer comes from the address that was called, so it is accepted." },
                ];
                return lanesFrames(actors, start.concat(rest));
            },
        };
    }

    /* ---- 85. Network Management, Monitoring and Automation */
    {
        VIZ["t85-watch-loop"] = {
            title: "How the monitoring station notices a fault",
            legend: [["lg-act", "happening now"], ["lg-out", "failed"], ["lg-done", "healthy again"]],
            build() {
                const actors = [{ id: "m", t: "Monitor", s: ".6" }, { id: "r", t: "Shop router" }, { id: "w", t: "Website" }, { id: "c", t: "Chen" }];
                return lanesFrames(actors, [
                    { note: "The monitoring station at <code>192.168.10.6</code> works on timers. Chen is busy elsewhere." },
                    { from: "m", to: "r", t: "SNMP GET", note: "It asks the router for the received-bytes counter of <code>wan0</code>." },
                    { from: "r", to: "m", t: "832", note: "The router answers <code>832</code>. One reading alone says nothing about rate." },
                    { from: "m", to: "r", t: "GET, 10 s later", note: "It asks again. A short gap here, to match the measured example." },
                    { from: "r", to: "m", t: "22003217", note: "The difference over 10 s is <b>17.6 Mb/s</b>. That is inside the usual range." },
                    { from: "m", to: "w", t: "HTTPS probe", note: "It also tests the website the way a staff member would." },
                    { from: "w", to: "m", t: "200 in 88 ms", note: "Status <code>200</code>, total <code>0.088</code> s. Healthy." },
                    { at: "r", t: "rule added", k: "out", keep: true, note: "Someone adds a firewall rule that drops staff HTTPS." },
                    { from: "m", to: "w", t: "probe 1", lost: true, note: "The next probe times out. One failure may be chance." },
                    { from: "m", to: "w", t: "probe 2", lost: true, note: "A second failure. The rule waits for three in a row." },
                    { from: "m", to: "w", t: "probe 3", lost: true, note: "Third failure in a row." },
                    { from: "m", to: "c", t: "ALERT", note: "The alert names what fails, from where and since when." },
                    { from: "c", to: "r", t: "diff, then undo", note: "Chen compares the rule set with Monday's copy and removes the added line." },
                    { from: "m", to: "w", t: "probe ok", k: "done", note: "<b>Conclusion.</b> The probe found what counters and ping would not, and the saved config showed the cause." },
                ]);
            },
        };

        VIZ["t85-q-wrap"] = {
            title: "A counter passes its maximum",
            legend: [["lg-act", "this step"], ["lg-out", "wrong"], ["lg-done", "result"]],
            options: [{ value: "naive", label: "Just subtract" }, { value: "wrap", label: "Add one turn" }],
            build(opt = "naive") {
                const t = (rows, marks) => tableHTML("ifInOctets", ["What", "Bytes"], rows, marks);
                const a = ["14:00", "4000000000"], b = ["14:05", "1200000000"], max = ["one turn", "4294967296"];
                const first = [
                    { stage: t([a], { 0: "act" }), note: "First reading, near the top of a 32-bit counter." },
                    { stage: t([a, b], { 1: "act" }), note: "Five minutes later the value is <b>smaller</b>." },
                    { stage: t([a, b], { "0,1": "cmp", "1,1": "cmp" }), note: "A counter only grows, so it restarted at 0, or the agent did. <code>sysUpTime</code> shows no restart." },
                ];
                if (opt === "naive") return first.concat([
                    { stage: t([a, b, ["14:05 − 14:00", "?"]], { 2: "act" }), note: "The naive tool takes the second reading minus the first." },
                    { stage: t([a, b, ["14:05 − 14:00", "−2800000000"]], { 2: "out" }), note: "Plain subtraction gives a negative number." },
                    { stage: stackHTML(t([a, b, ["14:05 − 14:00", "−2800000000"]], { 2: "out" }), rowHTML("Graph", [{ t: "impossible spike or gap", c: "is-out" }])), note: "<b>Conclusion.</b> A tool that ignores the wrap draws nonsense." },
                ]);
                return first.concat([
                    { stage: t([a, b, max], { 2: "cmp" }), note: "The counter restarts at 0 after <code>4294967295</code>." },
                    { stage: t([a, b, max, ["to the top", "294967296"]], { 3: "act" }), note: "Bytes from the first reading to the top: <code>294967296</code>." },
                    { stage: t([a, b, max, ["to the top", "294967296"], ["total", "1494967296"]], { 4: "act" }), note: "Add the <code>1200000000</code> counted after the restart." },
                    { stage: stackHTML(t([a, b, max, ["to the top", "294967296"], ["total", "1494967296"]], { 4: "done" }), rowHTML("Rate", [{ t: "39.9 Mb/s = 39.9 %", c: "is-done" }])), note: "<b>Conclusion.</b> Times 8, over 300 s: <b>39.9 %</b>. A 64-bit counter avoids this work." },
                ]);
            },
        };

        VIZ["t85-q-drift"] = {
            title: "One added rule stops staff HTTPS",
            legend: [["lg-act", "travelling"], ["lg-out", "dropped"], ["lg-done", "passes"]],
            build() {
                const net = {
                    W: 680, H: 250,
                    nodes: {
                        laptop: { x: 80, y: 60, t: "Laptop", s: "staff, lan0", type: "host" },
                        phone: { x: 80, y: 180, t: "Phone", s: "guest", type: "host" },
                        r: { x: 340, y: 120, t: "Router", type: "router" },
                        web: { x: 590, y: 120, t: "Web", s: "203.0.113.10", type: "server" },
                    },
                    links: [["laptop", "r"], ["phone", "r"], ["r", "web"]],
                };
                return topoFrames(net, [
                    { note: "Staff and guests enter the router through different interfaces." },
                    { n: { laptop: "act" }, l: { "laptop-r": "act" }, pk: { on: "laptop-r", t: "ping" }, note: "Asha's laptop sends a ping. It is not TCP." },
                    { n: { web: "done" }, l: { "laptop-r": "done", "r-web": "done" }, pk: { on: "r-web", t: "ping", k: "done" }, note: "The rule does not match, so the ping reaches the server. <code>0%</code> loss." },
                    { n: { laptop: "act" }, l: { "laptop-r": "act" }, pk: { on: "laptop-r", t: "TCP 443" }, note: "Now the browser starts a connection to port <code>443</code>." },
                    { n: { r: "out" }, pk: { at: "r", t: "dropped", k: "out" }, note: "From <code>lan0</code> to port 443: the added rule drops it. No reply goes back." },
                    { n: { laptop: "out" }, s: { laptop: "timed out" }, note: "The laptop retries, then gives up after the 5 s limit." },
                    { n: { phone: "done", web: "done" }, l: { "phone-r": "done", "r-web": "done" }, pk: { on: "r-web", t: "TCP 443", k: "done" }, note: "A guest enters on <code>guest0</code>, so the rule does not match." },
                    { n: { laptop: "done", r: "done", web: "done" }, l: { "laptop-r": "done", "r-web": "done" }, pk: { on: "r-web", t: "TCP 443", k: "done" }, note: "<b>Conclusion.</b> Remove the added line and staff HTTPS works again." },
                ]);
            },
        };

        VIZ["t85-q-alert"] = {
            title: "Two alert rules on the same twelve samples",
            legend: [["lg-act", "samples"], ["lg-out", "alert"]],
            options: [{ value: "any", label: "A: any sample" }, { value: "three", label: "B: three in a row" }],
            build(opt = "any") {
                const v = [35, 42, 91, 40, 38, 44, 85, 88, 93, 96, 90, 41];
                const graph = (n, dots) => plotHTML({ xmax: 12, ymax: 100, xt: [1, 3, 7, 9, 12], yt: [0, 50, 80, 100], xl: "minute", yl: "% used", lines: [[80, "limit 80", "out"]], series: [{ pts: v.slice(0, n).map((y, i) => [i + 1, y]), k: "act" }], dots });
                if (opt === "any") {
                    const d1 = [3, 91, "out", "page 1"], d2 = [7, 85, "out", "page 2"];
                    return [
                        { stage: graph(2, []), note: "Two quiet samples: 35 % and 42 %." },
                        { stage: graph(3, []), note: "Minute 3 is <code>91</code>, above the limit." },
                        { stage: graph(3, [d1]), note: "One sample is enough for Rule A, so it pages Chen at once." },
                        { stage: graph(6, [d1]), note: "Minute 4 is back to normal. The alert clears before he can look." },
                        { stage: graph(7, [d1, d2]), note: "Minute 7 is <code>85</code>: a second page." },
                        { stage: graph(11, [d1, d2]), note: "The line stays high until minute 11." },
                        { stage: graph(12, [d1, d2]), note: "<b>Conclusion.</b> Two pages, one of them for a burst that needed no action." },
                    ];
                }
                const d = [9, 93, "out", "page"];
                return [
                    { stage: graph(3, []), note: "Minute 3 is <code>91</code>: a count of one, not three." },
                    { stage: graph(6, []), note: "Minute 4 is low, so the count goes back to zero." },
                    { stage: graph(7, []), note: "Minute 7: count one." },
                    { stage: graph(8, []), note: "Minute 8: count two." },
                    { stage: graph(9, [d]), note: "Minute 9: three in a row. Now Chen is paged." },
                    { stage: graph(12, [d]), note: "<b>Conclusion.</b> One page for one real period, 2 minutes later than Rule A." },
                ];
            },
        };

        VIZ["t85-q-flows"] = {
            title: "From a total to a sender",
            legend: [["lg-act", "looking at"], ["lg-out", "suspect"], ["lg-done", "explained"]],
            build() {
                const counter = (c) => rowHTML("SNMP", [{ t: "wan0 sent: high 01:00 to 03:00", c }]);
                const flow = (rows, m) => tableHTML("Flow records", ["Source", "Destination", "Bytes"], rows, m);
                const a = ["192.168.40.11", "198.51.100.200:443", "16.9 GB"];
                return [
                    { stage: counter("is-act"), note: "The counter shows <b>how much</b> and <b>when</b>." },
                    { stage: stackHTML(counter("is-cmp"), flow([], {})), note: "Polling it more often adds detail in time, but never a name. Turn on flow export." },
                    { stage: stackHTML(counter("is-cmp"), flow([a], { 0: "act" })), note: "After one night, the records are added up and the largest total stands on top (illustration)." },
                    { stage: stackHTML(counter("is-cmp"), flow([a], { "0,0": "out" })), note: "<code>192.168.40.11</code> is in the camera subnet." },
                    { stage: stackHTML(counter("is-cmp"), flow([a], { "0,2": "act" }), rowHTML("Rate", [{ t: "about 18.8 Mb/s of 20", c: "is-act" }])), note: "16.9 GB in 2 hours nearly fills the upload." },
                    { stage: stackHTML(counter("is-done"), flow([a], { 0: "done" }), rowHTML("Next", [{ t: "planned? check change record", c: "is-done" }])), note: "<b>Conclusion.</b> The counter found the problem and the flow record found the sender." },
                ];
            },
        };
    }

    /* ---- 86. Packet Capture with tcpdump and Wireshark */
    {
        VIZ["t86-two-points"] = {
            title: "One dropped packet, seen from both ends",
            legend: [["lg-act", "this step"], ["lg-out", "lost"], ["lg-done", "repaired"]],
            build() {
                const actors = [{ id: "w", t: "Web server", s: "capturing" }, { id: "c", t: "Core router" }, { id: "l", t: "Laptop", s: "capturing" }];
                return lanesFrames(actors, [
                    { note: "Both ends run tcpdump. S times come from the server's clock, L times from the laptop's, so do not subtract one from the other. The core router will drop one data packet." },
                    { from: "w", to: "c", t: "seq 58174", time: "S 79 ms", note: "The server sends 1448 bytes starting at <code>58174</code>. Its file records them." },
                    { from: "c", to: "l", t: "seq 58174", lost: true, note: "The router throws the packet away. The laptop's file never gets it." },
                    { from: "w", to: "l", t: "later data", note: "Later data still arrives. There is now a hole in the laptop's file." },
                    { at: "l", t: "gap noticed", time: "L 102 ms", k: "cmp", keep: true, note: "Laptop label: <b>Previous segment not captured</b>." },
                    { from: "l", to: "w", t: "ACK 58174", time: "L 102 ms", note: "The laptop repeats that it still expects byte <code>58174</code>." },
                    { from: "w", to: "l", t: "seq 58174 again", time: "S 103 ms", note: "The server sends the bytes again. Its file now holds two copies: <b>Retransmission</b>." },
                    { at: "l", t: "one copy only", time: "L 129 ms", k: "cmp", keep: true, note: "The laptop sees these bytes once, and late: <b>Out-Of-Order</b>." },
                    { from: "l", to: "w", t: "ACK 126230", time: "L 129 ms", k: "done", keep: true, note: "The hole is filled, so one ACK covers all the data that was waiting." },
                    { hl: { w: "done", c: "out", l: "done" }, state: { w: "5415 packets", l: "5414 packets" }, note: "<b>Conclusion.</b> The sender's file has one packet more. The loss was between the two capture points." },
                ]);
            },
        };

        VIZ["t86-q-ring"] = {
            title: "A ring of ten files overwrites the oldest",
            legend: [["lg-act", "being written"], ["lg-done", "kept"], ["lg-out", "overwritten"]],
            build() {
                const cols = ["Setting", "Bytes per packet", "Bytes per second", "Ring lasts"];
                const full = ["full frames", "1530", "12.43 million", "80 s"];
                const cut = ["-s 96", "112", "0.91 million", "1,099 s"];
                const ring = (marks) => rowHTML("Files", cellsHTML([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], marks));
                const all = (s) => Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [i, s]));
                const show = (rows, marks, hl) => stackHTML(ring(marks), tableHTML("Line full, 8,127 frames a second", cols, rows, hl));
                return [
                    { stage: show([], {}), note: "Ten files of 100 million bytes each: 1,000,000,000 bytes in all." },
                    { stage: show([full], { 0: "is-active" }, { 0: "act" }), note: "With full frames, file 0 fills in about <code>8 s</code>." },
                    { stage: show([full], all("is-done"), { 0: "act" }), note: "After about <code>80 s</code> all ten files are full." },
                    { stage: show([full], Object.assign(all("is-done"), { 0: "is-out" }), { 0: "out" }), note: "File 0 is overwritten. A fault older than 80 s is gone." },
                    { stage: show([full, cut], all("is-done"), { 1: "act" }), note: "With <code>-s 96</code> each packet takes 112 bytes in the file." },
                    { stage: show([full, cut], all("is-done"), { "1,3": "done" }), note: "<b>Conclusion.</b> Cutting packets stretches the memory from 80 s to about 18 minutes." },
                ];
            },
        };

        VIZ["t86-q-drops"] = {
            title: "Holes made by the capture itself",
            legend: [["lg-act", "look here"], ["lg-out", "missing"], ["lg-done", "explained"]],
            build() {
                const show = (kernel, file, labels, m1, m2) => stackHTML(
                    sideHTML(tableHTML("Capture counters", ["Counter", "Packets"], kernel, m1), tableHTML("Labels in the file", ["Label", "Count"], labels, m2)),
                    rowHTML("Path", file));
                const k = [["received by filter", "4563"], ["captured", "2448"], ["dropped by kernel", "2115"]];
                const l = [["previous segment not captured", "190"], ["ACKed unseen segment", "71"]];
                const path = (a, b, c) => [{ t: "network", c: a }, { t: "small buffer", c: b }, { t: "file", c: c }];
                return [
                    { stage: show([], path("", "", ""), []), note: "Packets pass from the network through a capture buffer into the file." },
                    { stage: show(k.slice(0, 1), path("is-act", "", ""), []), note: "<code>4563</code> packets matched the filter." },
                    { stage: show(k.slice(0, 2), path("", "", "is-act"), []), note: "Only <code>2448</code> were stored." },
                    { stage: show(k, path("", "is-out", ""), [], { 2: "out" }), note: "<code>2115</code> were dropped in the buffer." },
                    { stage: show(k, path("", "is-out", "is-act"), l.slice(0, 1), { 2: "out" }, { 0: "act" }), note: "The file has gaps, so the analyser reports 190 missing segments." },
                    { stage: show(k, path("is-done", "is-out", ""), l, { 2: "out" }, { 1: "done" }), note: "The receiver acknowledged data that the file lacks. That data did arrive." },
                    { stage: show(k, path("is-done", "is-out", "is-cmp"), l, { 2: "out" }, { 0: "done", 1: "done" }), note: "<b>Conclusion.</b> Capture again until the drop counter is 0, then judge the network." },
                ];
            },
        };

        VIZ["t86-q-gaps"] = {
            title: "Where the waiting happens",
            legend: [["lg-act", "this step"], ["lg-cmp", "long wait"]],
            options: [{ value: "a", label: "Trace A" }, { value: "b", label: "Trace B" }, { value: "c", label: "Trace C" }],
            build(opt = "a") {
                const d = {
                    a: { t: ["0 ms", "23 ms", "1490 ms", "1515 ms", "1515 ms"], at: "Laptop", wait: "waits 1.47 s", end: "The client program was slow: the request left late." },
                    b: { t: ["0 ms", "403 ms", "404 ms", "807 ms", "808 ms"], at: "Network", wait: "0.4 s a round", end: "The network is slow: every exchange costs one long round trip." },
                    c: { t: ["0 ms", "27 ms", "61 ms", "94 ms", "2095 ms"], at: "Server", wait: "thinks 2.0 s", end: "The server was slow: it acknowledged quickly and answered late." },
                }[opt];
                const msg = (from, to, t, i, note) => ({ from, to, t, time: d.t[i], note });
                const C = "Laptop", S = "Server";
                const steps = [
                    { note: "The capture was taken on the laptop, so all times are the laptop's." },
                    msg(C, S, "SYN", 0, "The laptop asks for a connection."),
                    msg(S, C, "SYN-ACK", 1, `The reply arrives at <code>${d.t[1]}</code>. This is one round trip.`),
                ];
                if (opt === "a") steps.push({ at: C, t: d.wait, k: "cmp", keep: true, note: "Nothing is sent for 1.47 s, and it is the laptop's turn." });
                steps.push(msg(C, S, "request", 2, `The request leaves at <code>${d.t[2]}</code>.`));
                steps.push(msg(S, C, "ACK", 3, opt === "b" ? "The ACK needs another 0.4 s." : "The ACK comes one round trip later."));
                if (opt === "c") steps.push({ at: S, t: d.wait, k: "cmp", keep: true, note: "The server has the request but sends no answer yet." });
                steps.push(msg(S, C, "answer", 4, `The answer arrives at <code>${d.t[4]}</code>.`));
                steps.push({ hl: opt === "a" ? { Laptop: "cmp" } : opt === "c" ? { Server: "cmp" } : { Laptop: "done", Server: "done" }, note: "<b>Conclusion.</b> " + d.end });
                return lanesFrames([C, S], steps);
            },
        };

        VIZ["t86-q-nat"] = {
            title: "The same packet has two source addresses",
            legend: [["lg-act", "packet here"], ["lg-out", "filter misses"], ["lg-done", "filter matches"]],
            build() {
                const net = {
                    W: 680, H: 190,
                    nodes: {
                        pc: { x: 90, y: 70, t: "Laptop", s: "192.168.10.37", type: "host" },
                        r: { x: 340, y: 70, t: "Router", s: "lan0 | wan0", type: "router" },
                        web: { x: 590, y: 70, t: "Web", s: "203.0.113.10", type: "server" },
                    },
                    links: [["pc", "r", "lan0 side"], ["r", "web", "wan0 side"]],
                };
                return topoFrames(net, [
                    { note: "Chen wants the laptop's packets, and captures on <code>wan0</code>." },
                    { n: { pc: "act" }, l: { "pc-r": "act" }, pk: { on: "pc-r", t: "from .37" }, note: "On the inside the source is <code>192.168.10.37</code>." },
                    { n: { r: "act" }, pk: { at: "r", t: "rewrite" }, note: "The router rewrites the source to its public address." },
                    { n: { r: "act" }, l: { "r-web": "out" }, pk: { on: "r-web", t: "from 198.51.100.7", k: "act" }, note: "On <code>wan0</code> the packet no longer mentions the laptop, so <code>host 192.168.10.37</code> misses it." },
                    { n: { pc: "done" }, l: { "pc-r": "done" }, pk: { on: "pc-r", t: "match", k: "done" }, caps: [[340, 165, "lan0: host 192.168.10.37"]], note: "The same filter works on <code>lan0</code>." },
                    { n: { web: "done" }, l: { "r-web": "done" }, pk: { on: "r-web", t: "match", k: "done" }, caps: [[340, 165, "wan0: host 203.0.113.10 and tcp"]], note: "On <code>wan0</code>, filter on the server's address instead." },
                    { n: { r: "done" }, l: { "pc-r": "done", "r-web": "done" }, caps: [[340, 165, "same seq on both sides"]], note: "<b>Conclusion.</b> Write the filter for the addresses that exist at the capture point." },
                ]);
            },
        };
    }

    /* ---- 87. The Linux Network Stack and Its Tools */
    {
        /* One forwarded packet crosses the shop router */
        VIZ["t87-forward-path"] = {
            title: "A forwarded packet crosses the shop router",
            legend: [["lg-act", "packet is here"], ["lg-done", "passed"], ["lg-cmp", "hook it met"], ["lg-idle", "not visited"]],
            build() {
                const nodes = {
                    inn: { x: 10, y: 20, w: 140, h: 44, label: "lan0", sub: "frame arrives" },
                    pre: { x: 190, y: 20, w: 140, h: 44, label: "prerouting", sub: "hook 1" },
                    route: { x: 370, y: 20, w: 140, h: 44, label: "routing" },
                    input: { x: 530, y: 120, w: 140, h: 44, label: "input", sub: "to a program" },
                    fwd: { x: 370, y: 120, w: 140, h: 44, label: "forward" },
                    post: { x: 370, y: 220, w: 140, h: 44, label: "postrouting", sub: "about to leave" },
                    qd: { x: 190, y: 220, w: 140, h: 44, label: "qdisc", sub: "waits its turn" },
                    out: { x: 10, y: 220, w: 140, h: 44, label: "wan0", sub: "frame leaves" },
                };
                const edges = [{ a: "inn", b: "pre" }, { a: "pre", b: "route" }, { a: "route", b: "input" }, { a: "route", b: "fwd" }, { a: "fwd", b: "post" }, { a: "post", b: "qd" }, { a: "qd", b: "out" }];
                const order = ["inn", "pre", "route", "fwd", "post", "qd", "out"];
                const at = (i, note, sub = {}, extra = {}) => {
                    const n = { input: "n-ghost" }, e = {};
                    order.forEach((k, j) => {
                        if (j < i) n[k] = "n-done";
                        if (j === i) n[k] = "n-act";
                        if (j > 0 && j < i) e[order[j - 1] + ">" + k] = "e-done";
                        if (j > 0 && j === i) e[order[j - 1] + ">" + k] = "e-act";
                    });
                    Object.assign(n, extra);
                    return { stage: scene(680, 300, nodes, edges, { n, e, sub, caps: [[340, 290, "Laptop 192.168.10.37 → website 203.0.113.10"]] }), note };
                };
                const src = { out: "src 198.51.100.7" };
                return [
                    at(-1, "The laptop sends a ping to the website. Watch the stations inside the shop router."),
                    at(0, "The frame arrives on <code>lan0</code>. The driver passes it up, and <code>tcpdump</code> can see it here."),
                    at(1, "<b>prerouting</b> runs first. A port forward would change the destination here."),
                    at(2, "The routing decision: <code>203.0.113.10</code> is not one of the router's addresses."),
                    at(2, "Forwarding is allowed because <code>ip_forward = 1</code>. The route says: via <code>198.51.100.1</code> on <code>wan0</code>.", { route: "via 198.51.100.1" }),
                    at(3, "<b>forward</b>: the firewall accepts staff traffic going to the Internet."),
                    at(4, "<b>postrouting</b>: masquerade changes the source <code>192.168.10.37</code> to <code>198.51.100.7</code>.", { post: "new source" }),
                    at(5, "The packet waits in the queue of <code>wan0</code>.", { post: "new source" }),
                    at(6, "It leaves for NorthLine's router. TTL has gone from <code>64</code> to <code>63</code>.", { ...src }),
                    at(7, "<b>Conclusion.</b> A forwarded packet meets prerouting, forward and postrouting. It never meets input.", { ...src }, { pre: "n-cmp", fwd: "n-cmp", post: "n-cmp" }),
                ];
            },
        };

        /* Question 1: forwarding switched off */
        VIZ["t87-q-forward"] = {
            title: "Follow the ping to find where it stops",
            legend: [["lg-act", "packet"], ["lg-out", "dropped"], ["lg-done", "works"]],
            build() {
                const net = {
                    W: 680, H: 190,
                    nodes: {
                        pc: { x: 70, y: 80, t: "Laptop", s: "192.168.10.37", type: "host" },
                        r: { x: 340, y: 80, t: "Router", s: "shop", type: "router" },
                        web: { x: 610, y: 80, t: "Website", s: "203.0.113.10", type: "server" },
                    },
                    links: [["pc", "r", "lan0"], ["r", "web", "wan0"]],
                };
                return topoFrames(net, [
                    { note: "Ping to the router works, ping to the website does not. The router sits between them." },
                    { pk: { on: "pc-r", f: 0.5, t: "echo request" }, l: { "pc-r": "act" }, note: "The request arrives on <code>lan0</code>. The capture there shows it." },
                    { n: { r: "act" }, pk: { at: "r", t: "for me?" }, note: "The kernel sees that the destination is not itself." },
                    { n: { r: "out" }, s: { r: "ip_forward 0" }, pk: { at: "r", t: "dropped", k: "out" }, note: "<code>ip_forward = 0</code>, so the packet is dropped. No error goes back." },
                    { n: { r: "cmp" }, l: { "r-web": "out" }, s: { r: "ip_forward 0" }, note: "The capture on <code>wan0</code> shows <code>0</code> packets." },
                    { n: { r: "done" }, s: { r: "ip_forward 1" }, pk: { on: "r-web", f: 0.5, t: "echo request", k: "done" }, l: { "r-web": "done" }, note: "After <code>ip_forward=1</code> the request goes on." },
                    { n: { pc: "done", web: "done" }, s: { r: "ip_forward 1" }, l: { "pc-r": "done", "r-web": "done" }, note: "<b>Conclusion.</b> Seen on the way in and never on the way out means the router dropped it." },
                ]);
            },
        };

        /* Question 2: two ways to look up a name */
        VIZ["t87-q-hosts"] = {
            title: "curl and dig take different roads",
            legend: [["lg-act", "looking now"], ["lg-done", "correct"], ["lg-out", "wrong"]],
            build() {
                const nodes = {
                    curl: { x: 20, y: 20, w: 130, h: 44, label: "curl" },
                    dig: { x: 20, y: 130, w: 130, h: 44, label: "dig" },
                    hosts: { x: 275, y: 20, w: 150, h: 44, label: "/etc/hosts" },
                    dns: { x: 275, y: 130, w: 150, h: 44, label: "DNS server" },
                    till: { x: 520, y: 20, w: 140, h: 44, label: "Till", sub: "192.168.10.20" },
                    web: { x: 520, y: 130, w: 140, h: 44, label: "Website", sub: "203.0.113.10" },
                };
                const edges = [{ a: "curl", b: "hosts" }, { a: "dig", b: "dns" }, { a: "hosts", b: "till" }, { a: "dns", b: "web" }, { a: "hosts", b: "dns", label: "no line" }];
                const at = (st, note) => ({ stage: scene(680, 195, nodes, edges, { ...st, e: { "hosts>dns": "hide", ...st.e } }), note });
                return [
                    at({}, "Both commands look up the same name."),
                    at({ n: { dig: "n-act", dns: "n-act" }, e: { "dig>dns": "e-act" } }, "<code>dig</code> goes straight to the DNS server."),
                    at({ n: { dig: "n-done", dns: "n-done", web: "n-done" }, e: { "dns>web": "e-done" } }, "It answers <code>203.0.113.10</code>, which is correct."),
                    at({ n: { curl: "n-act", hosts: "n-act" }, e: { "curl>hosts": "e-act" } }, "<code>curl</code> asks the system library, which reads <code>/etc/hosts</code> first."),
                    at({ n: { hosts: "n-out", till: "n-out" }, e: { "hosts>till": "e-out" }, sub: { hosts: "test copy line" } }, "A left-over line gives the till's address. DNS is never asked."),
                    at({ n: { curl: "n-out", till: "n-out" }, e: { "hosts>till": "e-out" }, sub: { till: "refused" } }, "The till has no web server: <code>Connection refused</code>."),
                    at({ n: { curl: "n-done", hosts: "n-done", dns: "n-done", web: "n-done" }, e: { "curl>hosts": "e-done", "hosts>dns": "e-done", "dns>web": "e-done" }, }, "<b>Conclusion.</b> With the line deleted, the lookup falls through to DNS. Test names with <code>getent</code>."),
                ];
            },
        };

        /* Question 3: a listen queue with limit 4 */
        VIZ["t87-q-backlog"] = {
            title: "A listen queue with a limit of 4",
            legend: [["lg-act", "arrives"], ["lg-cmp", "waiting"], ["lg-out", "dropped"], ["lg-done", "accepted"]],
            build() {
                const show = (queue, marks, extra, note, limit = [{ t: "asked 511", c: "is-ghost" }, { t: "cap 4", c: "is-act" }, "limit = 4"]) => ({
                    stage: stackHTML(
                        rowHTML("Limit", limit),
                        rowHTML("Waiting", queue.length ? queue.map((q, i) => ({ t: q, c: marks[i] || "is-cmp" })) : ["empty"]),
                        rowHTML("Program", [extra]),
                    ),
                    note,
                });
                const froz = { t: "workers frozen", c: "is-ghost" };
                const q = ["c1", "c2", "c3", "c4", "c5"];
                return [
                    show([], {}, froz, "The program asked for 511, but <code>somaxconn</code> is <code>4</code>. The lower number wins."),
                    show(q.slice(0, 1), { 0: "is-act" }, froz, "The first connection waits. Nobody accepts it."),
                    show(q.slice(0, 3), { 2: "is-act" }, froz, "More arrive and wait."),
                    show(q.slice(0, 4), { 3: "is-act" }, froz, "Four are waiting, which equals the limit. In this test one more still got in."),
                    show(q, { 4: "is-act" }, froz, "Five are waiting: <code>Recv-Q 5</code>, <code>Send-Q 4</code>. Now the queue is full."),
                    show([...q, "c6"], { 5: "is-out" }, froz, "The next arrival is dropped, and <code>ListenOverflows</code> goes up."),
                    show([], {}, { t: "accepting again", c: "is-done" }, "The workers run again and take the waiting connections."),
                    show([], {}, { t: "Send-Q 511", c: "is-done" }, "<b>Conclusion.</b> Restore the cap to <code>4096</code>, restart, and the limit is the 511 the program asked for.", [{ t: "asked 511", c: "is-done" }, "cap 4096", { t: "limit = 511", c: "is-done" }]),
                ];
            },
        };
    }

    /* ---- 88. Troubleshooting Method and Classic Failure Signatures */
    {
        VIZ["t88-halve"] = {
            title: "Finding a dropped port by halving",
            legend: [["lg-act", "testing now"], ["lg-done", "cleared"], ["lg-out", "fault"]],
            build() {
                const names = ["1 name", "2 address + route", "3 TCP to port", "4 TLS", "5 HTTP"];
                const show = (m, result) => stackHTML(chipsHTML(names, m), rowHTML("Last result", [{ t: result[0], c: result[1] }]));
                return [
                    { stage: show({}, ["https://www...:8443 does not load", "is-out"]), note: "The symptom as a test: a request to port <code>8443</code> times out. Five layers could be at fault." },
                    { stage: show({ 2: "is-act" }, ["testing the middle", "is-act"]), note: "Start in the middle: open TCP to the port." },
                    { stage: show({ 2: "is-out", 3: "is-ghost", 4: "is-ghost" }, ["timed out: nothing came back", "is-out"]), note: "It times out. TLS and HTTP never started, so set them aside." },
                    { stage: show({ 0: "is-act", 2: "is-out", 3: "is-ghost", 4: "is-ghost" }, ["dig gives 203.0.113.10", "is-act"]), note: "Go down. The name resolves to <code>203.0.113.10</code>." },
                    { stage: show({ 0: "is-done", 1: "is-act", 2: "is-out", 3: "is-ghost", 4: "is-ghost" }, ["ping 203.0.113.10: replies", "is-done"]), note: "Ping answers, so the address and the route work both ways." },
                    { stage: show({ 0: "is-done", 1: "is-done", 2: "is-act", 3: "is-ghost", 4: "is-ghost" }, ["port 443 connects, 8080 refused", "is-act"]), note: "Compare with working ports. <code>443</code> connects. <code>8080</code> is refused at once." },
                    { stage: show({ 0: "is-done", 1: "is-done", 2: "is-out", 3: "is-ghost", 4: "is-ghost" }, ["only 8443 is silent", "is-out"]), note: "Only <code>8443</code> is silent. The SYN is being dropped." },
                    { stage: show({ 0: "is-done", 1: "is-done", 2: "is-out", 3: "is-ghost", 4: "is-ghost" }, ["next: firewall rules for 8443", "is-cmp"]), note: "<b>Conclusion.</b> A few tests left one suspect: a filter on port <code>8443</code>." },
                ];
            },
        };

        VIZ["t88-q-ports"] = {
            title: "Five ports, one destination",
            legend: [["lg-act", "used now"], ["lg-cmp", "TIME-WAIT"], ["lg-out", "refused by own host"], ["lg-done", "works"]],
            build() {
                const ports = ["40000", "40002", "40001", "40004", "40003"];
                const show = (n, cur, extra) => stackHTML(
                    tableHTML("Towards 203.0.113.10:80", ["Local port", "State"], ports.slice(0, n).map((p, i) => [p, i === cur ? "in use" : "TIME-WAIT"]),
                        Object.fromEntries(ports.slice(0, n).map((p, i) => [i, i === cur ? "act" : "cmp"]))),
                    rowHTML("Now", [{ t: extra[0], c: extra[1] }]));
                const frames = [{ stage: show(0, -1, ["range 40000-40004", "is-cmp"]), note: "The laptop may use only five local ports." }];
                ports.forEach((p, i) => frames.push({ stage: show(i + 1, i, [`fetch ${i + 1}: 200`, "is-done"]), note: `Fetch ${i + 1} uses port <code>${p}</code>. Earlier ones wait in TIME-WAIT.` }));
                frames.push({ stage: show(5, -1, ["fetch 6: cannot assign address", "is-out"]), note: "No port is left for this destination. No SYN is sent." });
                frames.push({ stage: show(5, -1, ["port 443: connects", "is-done"]), note: "<b>Conclusion.</b> Another destination port works, so the fault is on the laptop: port exhaustion." });
                return frames;
            },
        };

        VIZ["t88-q-idle"] = {
            title: "A forgotten connection",
            legend: [["lg-act", "this step"], ["lg-out", "dropped"], ["lg-done", "delivered"]],
            build() {
                const actors = ["Laptop", "Router", "Server"];
                return lanesFrames(actors, [
                    { state: { Laptop: "ESTAB", Router: "no entry", Server: "ESTAB" }, note: "The router will forget a quiet connection after <code>10</code> s." },
                    { from: "Laptop", to: "Server", t: "morning", k: "done", time: "0 s", state: { Router: "entry" }, note: "The first message passes and creates an entry." },
                    { from: "Server", to: "Laptop", t: "morning (echo)", k: "done", note: "The answer comes back." },
                    { at: "Router", t: "7 s: 3 s left", k: "cmp", note: "At 7 s the entry has 3 seconds left." },
                    { at: "Router", t: "entry gone", k: "out", keep: true, state: { Router: "no entry" }, note: "At 15 s there is no entry. Neither end knows." },
                    { from: "Laptop", to: "Router", t: "later (6 bytes)", lost: true, time: "20 s", note: "The router treats a mid-stream segment as invalid and drops it." },
                    { from: "Laptop", to: "Router", t: "resend", lost: true, time: "20.25 s", note: "No acknowledgement arrives, so the laptop sends again." },
                    { at: "Laptop", t: "Send-Q 6", k: "cmp", state: { Laptop: "ESTAB, stuck" }, note: "The laptop still says ESTAB, with 6 bytes unconfirmed." },
                    { hl: { Router: "out" }, note: "<b>Conclusion.</b> The middle box forgot. Keepalives more often than its timeout would have kept the entry." },
                ]);
            },
        };

        VIZ["t88-q-duplicate"] = {
            title: "Two machines, one address",
            legend: [["lg-act", "asking or answering"], ["lg-out", "intruder"], ["lg-done", "the real till"]],
            build() {
                const net = {
                    W: 680, H: 290,
                    nodes: {
                        lap: { x: 90, y: 130, t: "Laptop", s: ".10.37", type: "host" },
                        sw: { x: 330, y: 130, t: "Switch", type: "switch" },
                        till: { x: 580, y: 50, t: "Till :20", s: ".10.20, port 3", type: "host" },
                        ph: { x: 580, y: 215, t: "Phone :99", s: ".10.20, port 4", type: "host" },
                    },
                    links: [["lap", "sw"], ["sw", "till"], ["sw", "ph"]],
                };
                return topoFrames(net, [
                    { n: { till: "done", ph: "out" }, note: "Both the till and a phone use <code>192.168.10.20</code>." },
                    { n: { lap: "act" }, l: { "lap-sw": "act", "sw-till": "act", "sw-ph": "act" }, pk: { on: "lap-sw", t: "who has .20?" }, note: "The laptop asks by broadcast, so both machines hear it." },
                    { n: { ph: "out" }, l: { "sw-ph": "out", "lap-sw": "act" }, pk: { on: "lap-sw", t: "it is :99", k: "out" }, note: "The phone answers." },
                    { n: { till: "done" }, l: { "sw-till": "done", "lap-sw": "done" }, pk: { on: "lap-sw", t: "it is :20", k: "done" }, note: "The till answers too." },
                    { n: { lap: "act", ph: "out" }, s: { lap: "cache: .20 = :99" }, note: "The laptop keeps one MAC. Here it is <code>:99</code>, the wrong one." },
                    { n: { sw: "act", ph: "out" }, l: { "sw-ph": "out" }, note: "The switch table places <code>:99</code> on port 4." },
                    { n: { till: "done", ph: "idle" }, s: { ph: "new address" }, l: { "sw-till": "done", "lap-sw": "done" }, note: "<b>Conclusion.</b> Move the phone off <code>.20</code>. One address, one machine." },
                ]);
            },
        };

        VIZ["t88-q-slowdns"] = {
            title: "Where the five seconds go",
            legend: [["lg-act", "this step"], ["lg-out", "no answer"], ["lg-done", "answered"]],
            build() {
                const actors = ["Laptop", { id: "A", t: ".113.10", s: "no DNS" }, { id: "B", t: ".10.1", s: "DNS" }];
                return lanesFrames(actors, [
                    { note: "<code>resolv.conf</code> lists <code>203.0.113.10</code> first and <code>192.168.10.1</code> second." },
                    { from: "Laptop", to: "A", t: "A? www", lost: true, time: "0 s", note: "The first server drops the query." },
                    { at: "Laptop", t: "waits 5 s", k: "cmp", keep: true, note: "The resolver waits its default 5 seconds." },
                    { from: "Laptop", to: "B", t: "A? www", time: "5.0047 s", note: "Now it asks the second server." },
                    { from: "B", to: "Laptop", t: "203.0.113.10", k: "done", time: "5.0049 s", note: "The answer takes less than a millisecond." },
                    { at: "Laptop", t: "TCP, then TLS", k: "done", note: "The rest of the request takes under 0.1 s." },
                    { hl: { A: "out" }, note: "<b>Conclusion.</b> Total 5.09 s, of which 5.0 s is one dead DNS server." },
                ]);
            },
        };
    }

    /* ---- 89. Network Design, Capacity and Availability */
    {
        VIZ["t89-failures"] = {
            title: "Break one part at a time, then add a spare",
            legend: [["lg-act", "looked at now"], ["lg-out", "failed or cut off"], ["lg-done", "still works"]],
            build() {
                const net = {
                    W: 680, H: 250,
                    nodes: {
                        pc: { x: 70, y: 70, t: "Till", type: "host" },
                        sw: { x: 220, y: 70, t: "Switch", type: "switch" },
                        rt: { x: 370, y: 70, t: "Router", type: "router" },
                        nl: { x: 560, y: 70, t: "NorthLine", type: "cloud" },
                        mob: { x: 560, y: 185, t: "Mobile", type: "cloud" },
                    },
                    links: [["pc", "sw"], ["sw", "rt"], ["rt", "nl"], ["rt", "mob"]],
                };
                const solo = ["mob", "rt-mob"];
                return topoFrames(net, [
                    { hide: solo, note: "Today without a spare: the till reaches the Internet through one chain." },
                    { hide: solo, n: { sw: "out" }, l: { "pc-sw": "out", "sw-rt": "out" }, note: "The <b>switch</b> fails. The till is cut off. It is a single point of failure." },
                    { hide: solo, n: { rt: "out" }, l: { "sw-rt": "out", "rt-nl": "out" }, note: "The <b>router</b> fails. No gateway, no Internet, for every group." },
                    { hide: solo, n: { nl: "out" }, l: { "rt-nl": "out" }, note: "The <b>line</b> fails. The LAN works, but card payments stop." },
                    { hide: solo, n: { nl: "cmp" }, l: { "rt-nl": "act" }, caps: [[340, 150, "99.9% × 99.9% × 99.5% = 99.30%"]], note: "The line has the most downtime, so it gets the first spare." },
                    { n: { mob: "act" }, l: { "rt-mob": "act" }, note: "A mobile backup is added on <code>wan1</code>." },
                    { n: { nl: "out", mob: "done" }, l: { "rt-nl": "out", "rt-mob": "done", "pc-sw": "done", "sw-rt": "done" }, note: "The line fails again. New traffic takes the backup." },
                    { n: { rt: "out" }, l: { "rt-nl": "out", "rt-mob": "out" }, caps: [[340, 150, "both lines end in one router"]], note: "The router fails. Two lines do not help: they meet in one box." },
                    { n: { rt: "cmp", sw: "cmp" }, caps: [[340, 150, "with backup: 99.80%, about 18 hours a year"]], note: "Most of the remaining downtime is now router and switch." },
                    { n: { rt: "done", sw: "done" }, caps: [[340, 150, "spare on the shelf: repair in 1 h, not 8 h"]], note: "A spare router with the saved configuration shortens the repair." },
                    { n: { pc: "done", sw: "done", rt: "done", nl: "done", mob: "done" }, caps: [[340, 150, "biggest downtime first"]], note: "<b>Conclusion.</b> Find the single points, fix the worst one, then look again." },
                ]);
            },
        };

        VIZ["t89-q-availability"] = {
            title: "Which spare saves more hours?",
            legend: [["lg-act", "being added"], ["lg-done", "better"], ["lg-out", "the weak link"]],
            build() {
                const rows = (r, m) => tableHTML("Invented figures", ["Design", "Availability", "Hours down a year"], r, m);
                const base = ["no spare", "99.30%", "61"];
                const a = ["second switch", "99.40%", "53"];
                const b = ["mobile backup", "99.80%", "18"];
                return [
                    { stage: chipsHTML(["router 99.9%", "switch 99.9%", "line 99.5%"]), note: "Three parts in a row. The service needs all of them." },
                    { stage: chipsHTML(["router 99.9%", "switch 99.9%", "line 99.5%"], { 2: "is-out" }), note: "The line fails most: <code>0.5%</code> of the time, five times more than each box." },
                    { stage: rows([base], { 0: "act" }), note: "Multiplied together: <code>99.30%</code>." },
                    { stage: rows([base, a], { 1: "act" }), note: "Offer A makes the switch pair almost perfect, but the chain gains little." },
                    { stage: rows([base, a, b], { 2: "act" }), note: "Offer B turns the line into a pair at <code>99.995%</code>." },
                    { stage: rows([base, a, b], { 1: "cmp", 2: "done" }), note: "<b>Conclusion.</b> A modest spare beside the weakest part beats a good spare beside a strong one." },
                ];
            },
        };

        VIZ["t89-q-percentile"] = {
            title: "Sort the samples, throw away the top 432",
            legend: [["lg-act", "sale samples"], ["lg-out", "thrown away"], ["lg-done", "billed rate"]],
            options: [{ value: "one", label: "One sale day" }, { value: "two", label: "Two sale days" }],
            build(opt = "one") {
                const n = opt === "one" ? 288 : 576;
                const bill = opt === "one" ? 20 : 206;
                const curve = [[0, 206], [n, 206], [n, 20], [1000, 20]];
                const graph = (cut, dot) => plotHTML({
                    W: 640, H: 230, xmax: 1000, ymax: 250, xt: [0, 432, [1000, "rank"]], yt: [0, 20, 206], xl: "samples, highest first", yl: "Mbps",
                    series: cut ? [{ pts: curve, k: "act" }, { pts: [[432, 0], [432, 230]], k: "out", dash: true }] : [{ pts: curve, k: "act" }],
                    dots: dot ? [[433, bill, "done", "rank 433"]] : [],
                });
                return [
                    { stage: chipsHTML(["8,640 samples", "5 minutes each", "30 days"]), note: "A month of samples. Every one is a rate in Mbps." },
                    { stage: graph(false, false), note: `Sorted highest first. The sale gives <code>${n}</code> samples at 206 Mbps.` },
                    { stage: chipsHTML(["5% of 8,640 = 432", "432 × 5 min = 36 hours"], { 0: "is-act" }), note: "The highest 5% of a 30-day month is <code>432</code> samples." },
                    { stage: graph(true, false), note: "Everything left of the red line, ranks 1 to 432, is thrown away." },
                    { stage: graph(true, true), note: `The next one, rank 433, is <code>${bill} Mbps</code>.` },
                    { stage: stackHTML(graph(true, true), chipsHTML([`billed ${bill} Mbps`], { 0: "is-done" })), note: opt === "one" ? "<b>Conclusion.</b> 288 is less than 432, so the sale costs nothing extra." : "<b>Conclusion.</b> 576 is more than 432, so the whole month is billed at the sale rate." },
                ];
            },
        };

        VIZ["t89-q-failover"] = {
            title: "The open download cannot move to the new address",
            legend: [["lg-act", "this step"], ["lg-out", "lost or refused"], ["lg-done", "works"]],
            options: [{ value: "rst", label: "Laptop still sends" }, { value: "wait", label: "Laptop only waits" }],
            build(opt = "rst") {
                const actors = [{ id: "L", t: "Laptop" }, { id: "R", t: "Router" }, { id: "W", t: "Web server" }];
                const end = opt === "rst" ? [
                    { from: "L", to: "W", t: "ACK from .105", note: "The laptop acknowledges data. The router now sends it out with a new address." },
                    { from: "W", to: "L", t: "RST", k: "out", note: "The server knows no connection from <code>192.0.2.105</code>. It answers with a reset." },
                    { at: "L", t: "reset by peer", k: "out", keep: true, note: "curl ends with error 56." },
                ] : [
                    { from: "W", to: "R", t: "data to .7", lost: true, note: "The server resends to <code>198.51.100.7</code>. That address is cut off." },
                    { at: "L", t: "waits", k: "cmp", keep: true, note: "The laptop has nothing to send, so no reset ever comes back." },
                    { at: "L", t: "timed out", k: "out", keep: true, note: "After 20 seconds curl gives up with error 28." },
                ];
                return lanesFrames(actors, [
                    { state: { R: "uses wan0", W: "knows .7" }, note: "A download runs from <code>198.51.100.7:35120</code>." },
                    { from: "W", to: "L", t: "data", note: "Data flows to the laptop through the router." },
                    { at: "R", t: "wan0 down", k: "out", keep: true, state: { R: "uses wan1" }, note: "The main line is cut. The backup route takes over." },
                    ...end,
                    { from: "L", to: "W", t: "new request", k: "done", note: "A new connection starts from <code>192.0.2.105</code> and gets a <code>200</code>." },
                    { hl: { L: "done", W: "done" }, state: { W: "knows .105" }, note: "<b>Conclusion.</b> Failover rescues new connections, not open ones." },
                ]);
            },
        };
    }

    /* ---- 90. Case Study: The Lantern Cycles Sale-Day Outage */
    {
        VIZ["t90-timeline"] = {
            title: "The sale morning, replayed",
            legend: [["lg-act", "looking here"], ["lg-out", "broken"], ["lg-done", "fixed"]],
            build() {
                const net = {
                    W: 680, H: 270,
                    nodes: {
                        guest: { x: 60, y: 60, t: "Guests", type: "host" },
                        till: { x: 60, y: 160, t: "Till", type: "host" },
                        shop: { x: 200, y: 110, t: "Shop", type: "router" },
                        path: { x: 345, y: 110, t: "Path", type: "cloud" },
                        lb: { x: 485, y: 110, t: "Balancer", type: "firewall" },
                        w1: { x: 615, y: 40, t: "web1, web2", type: "server" },
                        w3: { x: 615, y: 120, t: "web3", type: "server" },
                        w4: { x: 615, y: 205, t: "web4", type: "server" },
                    },
                    links: [["guest", "shop"], ["till", "shop"], ["shop", "path"], ["path", "lb"], ["lb", "w1"], ["lb", "w3"], ["lb", "w4"]],
                };
                const sp = { w4: "not listed" };
                return topoFrames(net, [
                    { n: { w3: "out" }, s: { w3: "dead", w4: "not listed" }, l: { "lb-w4": "ghost" }, note: "<b>09:00</b> The sale opens. web3 has been dead since 08:55, unnoticed. web4 is not in the balancer's list." },
                    { n: { w3: "out", lb: "act" }, s: { w3: "dead", w4: "not listed" }, l: { "lb-w3": "out", "lb-w4": "ghost" }, note: "<b>09:06</b> Some fetches fail. About 1 in 3 go to the dead web3." },
                    { n: { w3: "out", w4: "done" }, s: { w3: "removed" }, l: { "lb-w3": "out", "lb-w4": "done" }, note: "<b>09:32</b> web3 out, web4 in, in one change. Three servers carry 200 each." },
                    { n: { path: "out" }, s: { path: "MTU 1400", w3: "removed" }, l: { "shop-path": "act", "path-lb": "out", "lb-w3": "out" }, note: "<b>10:08</b> A new path drops large packets. Pages connect, then hang." },
                    { n: { w1: "done", w4: "done", path: "cmp" }, s: { path: "MTU 1400", w1: "MSS 1360", w4: "MSS 1360", w3: "removed" }, l: { "lb-w3": "out", "path-lb": "done" }, note: "<b>10:40</b> The servers lower the MSS to <code>1360</code>. The hole stays, TCP now fits." },
                    { n: { till: "out", guest: "act", shop: "act" }, s: { till: "190 ms", guest: "uploading", w3: "removed" }, l: { "guest-shop": "act", "shop-path": "act", "lb-w3": "out" }, note: "<b>11:15</b> Guest uploads fill the line. The till's round trip is about <code>190 ms</code>." },
                    { n: { till: "done", shop: "done" }, s: { till: "22 ms", w3: "removed" }, l: { "guest-shop": "done", "shop-path": "done", "lb-w3": "out" }, note: "<b>11:40</b> A shaper with a shop class keeps the till at about <code>22 ms</code>." },
                    { n: { w1: "done", w4: "done", shop: "done", till: "done", path: "cmp" }, s: { path: "reported", w3: "repair later" }, l: { "lb-w3": "out" }, note: "<b>Conclusion.</b> Four faults, four places, each fixed and tested on its own." },
                ]);
            },
        };

        VIZ["t90-q-triage"] = {
            title: "Finding the dead server",
            legend: [["lg-act", "this step"], ["lg-out", "refused"], ["lg-done", "answered"]],
            build() {
                const a = ["Laptop", "Balancer", { id: "s1", t: "app1" }, { id: "s2", t: "app2" }];
                return lanesFrames(a, [
                    { note: "The practice balancer takes turns between app1 and app2." },
                    { from: "Laptop", to: "Balancer", t: "request 1", note: "The first fetch goes in." },
                    { from: "Balancer", to: "s1", t: "request 1", k: "done", note: "Its turn goes to app1: <code>200</code>." },
                    { from: "Laptop", to: "Balancer", t: "request 2", note: "The second fetch goes in." },
                    { from: "Balancer", to: "s2", t: "request 2", lost: true, note: "app2 refuses: nothing listens. The laptop sees <code>000</code>." },
                    { from: "Laptop", to: "s2", t: "curl direct", note: "Chen tests app2 without the balancer." },
                    { from: "s2", to: "Laptop", t: "refused, 23 ms", k: "out", note: "It refuses at once. <code>ss -tln</code> on app2 shows no listener." },
                    { hl: { s2: "out", s1: "done" }, note: "<b>Conclusion.</b> A regular pattern of failures points to one server. Test each one directly." },
                ]);
            },
        };

        VIZ["t90-q-pool"] = {
            title: "Three ways to treat web3",
            legend: [["lg-done", "fits"], ["lg-out", "over 250 or failing"], ["lg-cmp", "idle"]],
            options: [{ value: "swap", label: "Swap for web4" }, { value: "drop", label: "Just delete web3" }],
            build(opt = "swap") {
                const t = (rows, m) => tableHTML("Requests per second", ["Server", "Load", "State"], rows, m);
                const start = { stage: t([["web1", "200", "ok"], ["web2", "200", "ok"], ["web3", "200", "refused"], ["web4", "0", "not listed"]], { 2: "out", 3: "cmp" }), note: "At 600 per second, one third goes to the dead web3." };
                if (opt === "drop") return [
                    start,
                    { stage: t([["web1", "300", "over"], ["web2", "300", "over"], ["web4", "0", "not listed"]], { 0: "out", 1: "out", 2: "cmp" }), note: "Without web3 the two others get <code>300</code> each." },
                    { stage: t([["web1", "300", "250 served"], ["web2", "300", "250 served"], ["web4", "0", "not listed"]], { "0,2": "act", "1,2": "act" }), note: "Each can serve only <code>250</code>. The other 50 per second must wait." },
                    { stage: t([["web1", "300", "queue grows"], ["web2", "300", "queue grows"], ["web4", "0", "not listed"]], { 0: "out", 1: "out", 2: "cmp" }), note: "Each falls behind by 50 per second. A queue of 511 fills in about 10 s." },
                    { stage: t([["web1", "300", "drops SYNs"], ["web2", "300", "drops SYNs"], ["web4", "0", "idle spare"]], { 0: "out", 1: "out", 2: "cmp" }), note: "Visitors now wait or time out, while the spare sits idle." },
                    { stage: t([["web1 + web2", "600 asked", "500 possible"]], { 0: "out" }), note: "<b>Conclusion.</b> Removing alone moves the outage. It does not end it." },
                ];
                return [
                    start,
                    { stage: t([["web1", "200", "ok"], ["web2", "200", "ok"], ["web3", "200", "refused"], ["web4", "0", "tested"]], { 2: "out", 3: "act" }), note: "First test web4 directly. It answers." },
                    { stage: t([["web1", "200", "ok"], ["web2", "200", "ok"], ["web4", "200", "ok"]], { 2: "act" }), note: "One change: web3 out, web4 in." },
                    { stage: t([["web1", "200", "ok"], ["web2", "200", "ok"], ["web4", "200", "ok"]], { "0,1": "act", "1,1": "act", "2,1": "act" }), note: "The balancer now shares <code>600</code> over three live servers." },
                    { stage: t([["web1", "200", "ok"], ["web2", "200", "ok"], ["web4", "200", "ok"]], { 0: "done", 1: "done", 2: "done" }), note: "Each carries <code>200</code>, below <code>250</code>." },
                    { stage: t([["3 live servers", "600 asked", "750 possible"]], { 0: "done" }), note: "<b>Conclusion.</b> Replace the dead server in the same step, then repair it as the next spare." },
                ];
            },
        };

        VIZ["t90-q-mtu"] = {
            title: "The hello that never arrives",
            legend: [["lg-act", "this step"], ["lg-out", "lost"], ["lg-done", "arrives"]],
            options: [{ value: "bad", label: "Black hole" }, { value: "fix", label: "After the clamp" }],
            build(opt = "bad") {
                const a = ["Laptop", { id: "p", t: "Narrow path" }, { id: "s", t: "Web server" }];
                const head = [
                    { note: "The path carries at most 1,400 bytes per packet." },
                    { from: "Laptop", to: "s", t: "SYN, mss 1460", note: "A small SYN passes." },
                ];
                if (opt === "fix") return lanesFrames(a, [
                    ...head,
                    { from: "s", to: "Laptop", t: "SYN-ACK, mss 1360", k: "done", note: "The clamp makes the server offer <code>1360</code>." },
                    { from: "Laptop", to: "s", t: "1,348 data", note: "Each full packet is now at most 1,400 bytes." },
                    { from: "Laptop", to: "s", t: "the rest", note: "The rest of the ClientHello arrives too." },
                    { from: "s", to: "Laptop", t: "server flight", k: "done", note: "The handshake goes on. <code>big.bin</code> downloads in 0.6 s." },
                    { hl: { Laptop: "done", s: "done" }, note: "<b>Conclusion.</b> The hole stays, but TCP never sends anything too big for it." },
                ]);
                return lanesFrames(a, [
                    ...head,
                    { from: "s", to: "Laptop", t: "SYN-ACK, mss 1460", k: "done", note: "The answer passes: it is small too." },
                    { from: "Laptop", to: "p", t: "1,500 bytes", lost: true, note: "The first piece of the ClientHello is too big. It vanishes." },
                    { from: "Laptop", to: "s", t: "145-byte tail", note: "The small tail arrives, and the server says so with SACK." },
                    { from: "Laptop", to: "p", t: "1,500 again", lost: true, note: "The big piece is resent, and vanishes again." },
                    { at: "Laptop", t: "gives up", k: "out", keep: true, note: "After 4 s <code>curl</code> stops with a timeout." },
                    { hl: { p: "out" }, note: "<b>Conclusion.</b> Silence after a good connect, with small pings passing, means a black hole." },
                ]);
            },
        };

        VIZ["t90-q-uplink"] = {
            title: "Who waits on the shop's upload",
            legend: [["lg-act", "the till's packet"], ["lg-out", "waiting too long"], ["lg-done", "fast"]],
            options: [{ value: "one", label: "One queue" }, { value: "two", label: "Shop class first" }],
            build(opt = "one") {
                const q = (title, items) => panesHTML([{ title, items, empty: "empty" }]);
                const g = (n) => Array.from({ length: n }, () => ({ text: "guest data", cls: "is-cmp" }));
                if (opt === "one") return [
                    { stage: q("Upload queue", []), note: "The line is idle. A till ping takes about <code>24 ms</code>." },
                    { stage: q("Upload queue", g(1)), note: "A guest starts to upload a video." },
                    { stage: q("Upload queue", g(3)), note: "Guests upload. Their data fills the queue." },
                    { stage: q("Upload queue", [...g(3), { text: "till packet", cls: "is-act" }]), note: "The till's packet joins at the back." },
                    { stage: q("Upload queue", [...g(1), { text: "till packet", cls: "is-out" }]), note: "It waits while guest data leaves first." },
                    { stage: q("Upload queue", [{ text: "till: 190 ms", cls: "is-out" }]), note: "<b>Conclusion.</b> No loss, only delay: about <code>190 ms</code> per round trip." },
                ];
                const two = (s, gs) => panesHTML([{ title: "Shop class", items: s, empty: "empty" }, { title: "Guest class", items: gs, empty: "empty" }]);
                return [
                    { stage: two([], []), note: "Two classes, shaped to 19 Mbit/s in total." },
                    { stage: two([], g(1)), note: "A guest starts to upload. The data goes to the guest class." },
                    { stage: two([], g(3)), note: "Guests upload. Only their class fills." },
                    { stage: two([{ text: "till packet", cls: "is-act" }], g(3)), note: "The till's packet goes into the shop class." },
                    { stage: two([{ text: "till sent first", cls: "is-done" }], g(3)), note: "It leaves ahead of the guest data." },
                    { stage: two([], g(2)), note: "<b>Conclusion.</b> The till stays near <code>22 ms</code>, and guests still use the rest of the line." },
                ];
            },
        };
    }

    /* ---- 91. How to Approach Different Kinds of Networking Problems */
    {
        VIZ["t91-workflow"] = {
            title: "One symptom through the seven moves",
            legend: [["lg-act", "looked at now"], ["lg-done", "passed or fixed"], ["lg-out", "wrong"]],
            build() {
                const net = {
                    W: 680, H: 250,
                    nodes: {
                        pc: { x: 70, y: 70, t: "Laptop", s: "192.168.10.37", type: "host" },
                        till: { x: 70, y: 185, t: "Till", s: "192.168.10.20", type: "host" },
                        sw: { x: 225, y: 127, t: "Switch", type: "switch" },
                        gw: { x: 390, y: 70, t: "Router", s: "192.168.10.1", type: "router" },
                        no: { x: 390, y: 190, t: "No device", s: "192.168.10.2", type: "host" },
                        web: { x: 600, y: 70, t: "Web server", s: "203.0.113.10", type: "server" },
                    },
                    links: [["pc", "sw"], ["till", "sw"], ["sw", "gw"], ["gw", "web"], ["sw", "no"]],
                };
                const bad = { "sw-no": "out" };
                const head = (t) => [[340, 16, t]];
                return topoFrames(net, [
                    { n: { pc: "out" }, caps: head("Report: the booking page does not open"), note: "Asha says the booking page does not open on her laptop. The web server is not yet a suspect." },
                    { n: { pc: "out", till: "done" }, l: { "till-sw": "done", "sw-gw": "done", "gw-web": "done" }, caps: head("1. Clarify"), note: "<b>Clarify.</b> The till reaches the site over the same line. Only the laptop is affected." },
                    { n: { pc: "cmp", gw: "cmp", web: "cmp" }, l: { "pc-sw": "cmp", "sw-gw": "cmp", "gw-web": "cmp" }, caps: head("2. Baseline: gateway answers, web ping 24.4 ms"), note: "<b>Baseline.</b> On a healthy run the gateway answers and <code>ping 203.0.113.10</code> takes <code>24.4 ms</code> with <code>ttl=61</code>." },
                    { n: { pc: "act" }, l: { "pc-sw": "done" }, s: { pc: "link and address ok" }, caps: head("3. Locate the layer"), note: "<b>Locate.</b> The link shows <code>LOWER_UP</code> and the address is <code>192.168.10.37/24</code>. Next rung: the gateway." },
                    { n: { pc: "act", no: "out" }, l: bad, s: { pc: "via .10.2" }, caps: head("3. Locate: default route points at .2"), note: "<code>ip route</code> says <code>default via 192.168.10.2</code>. The shop router is <code>.1</code>." },
                    { n: { pc: "act", no: "out" }, l: { "pc-sw": "act", "sw-no": "out" }, s: { pc: "INCOMPLETE" }, pk: { on: "sw-no", f: 0.5, t: "ARP .2?", k: "out" }, caps: head("4. Test one thing"), note: "<b>Test.</b> Nobody answers for <code>.2</code>: <code>ip neigh</code> shows <code>INCOMPLETE</code>. A reply here would have disproved the idea." },
                    { n: { pc: "act", gw: "done" }, l: { "pc-sw": "act", "sw-gw": "act" }, s: { pc: "via .10.1" }, hide: ["no", "sw-no"], caps: head("5. Fix one thing"), note: "<b>Fix.</b> <code>ip route replace default via 192.168.10.1</code>. Nothing else changes." },
                    { n: { pc: "done", web: "done" }, l: { "pc-sw": "done", "sw-gw": "done", "gw-web": "done" }, s: { pc: "curl: 200" }, pk: { on: "gw-web", f: 0.5, t: "request", k: "done" }, hide: ["no", "sw-no"], caps: head("6. Verify"), note: "<b>Verify.</b> Repeat the failed test, then open the booking page itself. <code>curl</code> prints <code>200</code>." },
                    { n: { pc: "done" }, s: { pc: "note written" }, hide: ["no", "sw-no"], caps: head("7. Write down"), note: "<b>Write down.</b> Symptom, evidence, cause, fix, check. Then find where the wrong gateway came from." },
                    { n: { pc: "done", till: "done", gw: "done", web: "done" }, hide: ["no", "sw-no"], caps: head("Seven moves, one change"), note: "<b>Conclusion.</b> Each move removed suspects, and only one setting had to change." },
                ]);
            },
        };
    }

    /* ---- 92. Mental Models & Visualisation Guide */
    {
        VIZ["t92-one-fault"] = {
            title: "One complaint, one sketch after another",
            legend: [["lg-act", "looking here"], ["lg-done", "invariant holds"], ["lg-out", "stops here"]],
            build() {
                const list = (marks) => chipsHTML(["name", "line", "route", "rules", "NAT"], marks);
                const show = (pic, marks) => stackHTML(list(marks), pic);
                const done = (n, extra) => { const m = {}; for (let i = 0; i < n; i++) m[i] = "is-done"; return Object.assign(m, extra); };
                const tree = (marks) => tableHTML("DNS walk", ["asked", "answer"], [["root", "go to example"], ["example", "go to lanterncycles"], ["lanterncycles.example", "api 203.0.113.20"]], marks);
                const route = (marks) => tableHTML("Guest phone 192.168.20.100, to 203.0.113.20", ["line", "contains it?"], [["192.168.20.0/24", "no"], ["default via 192.168.20.1", "yes"]], marks);
                const nat = (rows, marks) => tableHTML("Router NAT table", ["sent by", "to", "reply to"], rows, marks);
                const row = [["192.168.20.100", "203.0.113.20:443", "198.51.100.7"]];
                const rules = (marks) => tableHTML("Forward chain, guest0 → wan0", ["rule", "action"], [["established,related", "accept"], ["invalid", "drop"], ["lan0 → wan0", "accept"], ["guest0 → wan0", "accept"]], marks);
                return [
                    { stage: show(rowHTML("Complaint", [{ t: "guest phone cannot book", c: "is-act" }]), {}), note: "Dora's phone on the guest Wi-Fi cannot reach <code>api</code>. Here you check an invented report on paper, one sketch at a time." },
                    { stage: show(tree({ 0: "act" }), { 0: "is-act" }), note: "Draw the DNS walk. Each referral must go closer to the name." },
                    { stage: show(tree({ 0: "done", 1: "done", 2: "done" }), done(1, {})), note: "The name gives <code>203.0.113.20</code>. This sketch holds." },
                    { stage: show(bitsHTML("192.168.20.100", 24, { title: "guest phone /24", net: "act", host: "idle" }), done(1, { 1: "is-act" })), note: "Draw the address bits. <code>203.0.113.20</code> is outside <code>192.168.20.0/24</code>, so the phone uses its gateway." },
                    { stage: show(route({ 1: "act" }), done(2, { 2: "is-act" })), note: "Draw the lookup. Only the default line contains the destination." },
                    { stage: show(rules({ 0: "cmp", 1: "cmp", 2: "cmp", 3: "act" }), done(3, { 3: "is-act" })), note: "Walk the rule ladder. The first matching line is <code>guest0 → wan0</code>: accept." },
                    { stage: show(nat(row, { 0: "act" }), done(4, { 4: "is-act" })), note: "Draw the NAT line: the packet as sent, and the reply expected at <code>198.51.100.7</code>." },
                    { stage: show(nat(row, { "0,2": "out" }), done(4, { 4: "is-out" })), note: "Suppose a capture shows requests leaving and no reply. The sketch says to look beyond the router next." },
                    { stage: show(rowHTML("Next check", [{ t: "seen: requests leave wan0", c: "is-done" }, { t: "capture at the server", c: "is-act" }]), done(4, { 4: "is-act" })), note: "<b>Conclusion.</b> Each sketch rules out one layer and names the next check." },
                ];
            },
        };
    }

    /* ---- 93. Tips, Heuristics & Common Pitfalls */
    {
        VIZ["t93-small-large"] = {
            title: "Small works, large hangs: finding the limit",
            legend: [["lg-act", "new result"], ["lg-done", "passes"], ["lg-out", "fails"]],
            build() {
                const tests = [
                    ["ping", "replies", "done", "A ping to the web server is answered. It proves only that small packets get there and back."],
                    ["/bikes.json", "274 bytes, ok", "done", "A small page over plain HTTP arrives: <code>274</code> bytes in under 0.1 s."],
                    ["/big.bin", "0 bytes in 8 s", "out", "A large file starts with <code>200</code> and then delivers nothing. Small works, large hangs."],
                    ["ping -s 1372", "2 of 2", "done", "With fragmenting forbidden (<code>-M do</code>), a packet of 1372 + 28 = <code>1400</code> bytes passes."],
                    ["ping -s 1472", "0 of 2", "out", "A packet of <code>1500</code> bytes vanishes and no error comes back. The limit lies between the two."],
                    ["MSS 1360", "download works", "done", "Clamping the MSS to <code>1360</code> on the shop router keeps each TCP packet within 1400 bytes."],
                ];
                const show = (n) => {
                    const rows = tests.slice(0, n).map((t) => [t[0], t[1]]);
                    const marks = {};
                    tests.slice(0, n).forEach((t, i) => { marks[i] = i === n - 1 ? "act" : t[2]; if (i === n - 1) marks[`${i},1`] = t[2]; });
                    return tableHTML("What each test showed", ["Test", "Result"], rows, marks);
                };
                const frames = [{ stage: show(0), note: "Small requests work, but a big download hangs. Write down what each test shows." }];
                tests.forEach((t, i) => frames.push({ stage: show(i + 1), note: t[3] }));
                const all = {};
                tests.forEach((t, i) => (all[i] = t[2]));
                frames.push({ stage: tableHTML("What each test showed", ["Test", "Result"], tests.map((t) => [t[0], t[1]]), all), note: "<b>Conclusion.</b> A passing ping or small page does not clear the path. Test the size that fails." });
                return frames;
            },
        };
    }

    /* ---- 94. Cheat Sheet, Templates & Where to Go Next */
    {
        VIZ["t94-first-byte"] = {
            title: "Count the round trips before the first byte",
            legend: [["lg-act", "this message"], ["lg-done", "first byte arrives"]],
            options: [
                { value: "tls12", label: "TLS 1.2" },
                { value: "tls13", label: "TLS 1.3" },
                { value: "quic", label: "QUIC, new" },
            ],
            build(opt = "tls12") {
                const tcp = ["TCP: SYN", "TCP: SYN-ACK", "The TCP handshake opens the connection."];
                const req = ["HTTP request", "first byte of reply", "The request goes out and the reply starts."];
                const trips = {
                    tls12: [tcp, ["TLS flight 1", "TLS reply 1", "TLS 1.2 needs a first exchange."], ["TLS flight 2", "TLS reply 2", "It needs a second one before any request."], req],
                    tls13: [tcp, ["TLS: ClientHello", "TLS: server flight", "TLS 1.3 needs one exchange."], req],
                    quic: [["QUIC handshake", "QUIC + TLS reply", "Transport and TLS share one handshake."], req],
                }[opt];
                const steps = [{ note: "DNS has answered. Each round trip on this path takes <code>104 ms</code>." }];
                trips.forEach(([out, back, note], i) => {
                    const last = i === trips.length - 1;
                    steps.push({ from: "Client", to: "Server", t: out, note: `Round trip <code>${i + 1}</code> starts. ${note}` });
                    steps.push({ from: "Server", to: "Client", t: back, k: last ? "done" : "act", keep: last, time: `${(i + 1) * 104} ms`, note: `Round trip <code>${i + 1}</code> ends at <code>${(i + 1) * 104} ms</code>.` });
                });
                const n = trips.length;
                steps.push({ hl: { Client: "done" }, state: { Client: `${n * 104} ms` }, note: `<b>Conclusion.</b> ${n} round trip${n > 1 ? "s" : ""} × 104 ms = <code>${n * 104} ms</code> to the first byte.` });
                return lanesFrames(["Client", "Server"], steps);
            },
        };
    }

});
