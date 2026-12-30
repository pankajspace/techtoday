/* ==========================================================================
   Networking Course - whiteboard SVG diagrams
   Fills every <div class="cs-diagram" data-cs-diagram="key"></div>.
   Same visual language as study/dsa/dsa-my-diagrams.js. No dependencies.
   ========================================================================== */
(() => {
    const F = 'font-family="ui-monospace,SFMono-Regular,Consolas,monospace"';
    const C = { bg: "#0d1116", text: "#f3f8fc", muted: "#94a0ad" };
    /* One-letter colour key -> [stroke/label colour, fill, marker name] */
    const P = {
        b: ["#8cc8ff", "rgba(140,200,255,0.12)", "blue"],
        a: ["#e0af68", "rgba(224,175,104,0.12)", "amber"],
        g: ["#73c991", "rgba(115,201,145,0.14)", "green"],
        p: ["#c586c0", "rgba(197,134,192,0.12)", "purple"],
        r: ["#f7768e", "rgba(247,118,142,0.12)", "red"],
        s: ["#8ea0b5", C.bg, "slate"],
    };
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    /* ---- primitives */
    const box = (x, y, w, h, k = "b", rx = 7, sw = 1.6) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="${sw}"/>`;
    const txt = (x, y, s, fill = C.text, size = 11, anchor = "middle") =>
        `<text x="${x}" y="${y}" fill="${fill}" ${F} font-size="${size}" font-weight="700" text-anchor="${anchor}">${esc(s)}</text>`;
    /* Free text. k: "" muted, "w" white, or a colour key */
    const note = (x, y, s, k = "", anchor = "start", size = 10.4) => txt(x, y, s, k === "w" ? C.text : k ? P[k][0] : C.muted, size, anchor);
    const mid = (x, y, s, k = "", size = 10.4) => note(x, y, s, k, "middle", size);
    /* Box with one centred label, or a label and a coloured sub-label */
    const card = (x, y, w, h, label, k = "b", size = 11.5) => box(x, y, w, h, k) + txt(x + w / 2, y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size);
    const card2 = (x, y, w, h, label, sub, k = "b") =>
        box(x, y, w, h, k, 9, 1.8) + txt(x + w / 2, y + h / 2 - 3, label, C.text, 11.2) + txt(x + w / 2, y + h / 2 + 12, sub, P[k][0], 9.4);
    /* Titled region that groups other shapes */
    const panel = (x, y, w, h, title, k = "b") =>
        box(x, y, w, h, k, 10) + txt(x + w / 2, y + 21, title, P[k][0], 10.6) +
        `<line x1="${x + 12}" y1="${y + 30}" x2="${x + w - 12}" y2="${y + 30}" stroke="${P[k][0]}" stroke-opacity="0.35"/>`;
    const pill = (x, y, w, h, label, k = "b", size = 10.6) => box(x, y, w, h, k, 7, 1.4) + txt(x + w / 2, y + h / 2 + 4, label, P[k][0], size);

    /* ---- connectors: leave a 4px gap before the target box */
    const seg = (x1, y1, x2, y2, k = "s", dash = "", sw = 1.6) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${P[k][0]}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    const arr = (x1, y1, x2, y2, k = "s", dash = "") => seg(x1, y1, x2, y2, k, dash, 1.8).replace("/>", ` marker-end="url(#arr-${P[k][2]})"/>`);
    const curve = (d, k = "g", dash = "") =>
        `<path d="${d}" fill="none" stroke="${P[k][0]}" stroke-width="1.8"${dash ? ` stroke-dasharray="${dash}"` : ""} marker-end="url(#arr-${P[k][2]})"/>`;

    /* ---- composites */
    /* Row of cells. opts: { k, hl: { index: colour }, idx: show indices above, h } */
    const cells = (list, x, y, cw, { k = "b", hl = {}, idx = false, h = 32 } = {}) =>
        list.map((v, i) => card(x + i * cw, y, cw - 6, h, v, hl[i] || k, 11.8) + (idx ? mid(x + i * cw + (cw - 6) / 2, y - 7, i, "", 9.4) : "")).join("");
    /* nodes: { id: [x, y, label, colour] }, edges: [[from, to, colour, dash]] */
    const net = (nodes, edges, directed = false, r = 18) => edges.map(([a, b, k = "s", dash = ""]) => {
        const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
        const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        return (directed ? arr : seg)(x1 + ux * r, y1 + uy * r, x2 - ux * (r + (directed ? 4 : 0)), y2 - uy * (r + (directed ? 4 : 0)), k, dash);
    }).join("") + Object.values(nodes).map(([x, y, label, k = "b"]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x, y + 4, label, C.text, 11.4)).join("");

    /* ---- frame: 720 wide, arrow markers with unique ids, takeaway strip at the bottom */
    let uid = 0;
    const diagram = (title, H, draw, takeaway, k = "b") => ({
        title,
        render() {
            const id = `dg${++uid}-arr-`;
            const defs = Object.values(P).map(([col, , name]) =>
                `<marker id="arr-${name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${col}"/></marker>`).join("");
            const inner = `<defs>${defs}</defs>` + draw() + pill(18, H - 44, 684, 32, takeaway, k);
            return `<svg viewBox="0 0 720 ${H}" width="720" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(`${title}. ${takeaway}`)}">` +
                inner.replace(/id="arr-/g, `id="${id}`).replace(/url\(#arr-/g, `url(#${id}`) + "</svg>";
        },
    });

    /* ---- course helpers: shapes a networking course draws many times */
    const fail = (message) => {
        throw new Error(message);
    };
    const STAGE = "#080a0d"; /* the colour behind the drawing */
    const nOf = (s) => [...String(s)].length;
    /* Largest size from max down to 9px at which the text fits the width */
    const fit = (s, w, max = 11.5) => {
        const size = Math.min(max, (w - 8) / (Math.max(1, nOf(s)) * 0.602));
        return size >= 9 ? Math.floor(size * 10) / 10 : 0;
    };
    const need = (s, w, max) => fit(s, w, max) || fail(`"${s}" does not fit ${Math.round(w)}px: use at most ${Math.floor((w - 8) / 5.42)} characters`);
    /* A label inside a box: one line, or two lines when one does not fit */
    const inBox = (x, y, w, h, s, fill = C.text, max = 11.5) => {
        const one = fit(s, w, max);
        const words = String(s).split(" ");
        if (one >= 10 || words.length === 1 || h < 28) return txt(x + w / 2, y + h / 2 + 4, s, fill, one || need(s, w, max));
        let best = null;
        for (let i = 1; i < words.length; i++) {
            const pair = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
            const size = Math.min(fit(pair[0], w, max), fit(pair[1], w, max));
            if (!best || size > best.size) best = { pair, size };
        }
        if (one >= best.size) return txt(x + w / 2, y + h / 2 + 4, s, fill, one || need(s, w, max));
        return txt(x + w / 2, y + h / 2 - 2, best.pair[0], fill, best.size) + txt(x + w / 2, y + h / 2 + 10, best.pair[1], fill, best.size);
    };
    /* Text on a patch of the stage colour, for a label that sits on a line */
    const tag = (x, y, s, k = "", size = 10) => {
        const w = nOf(s) * size * 0.602 + 10;
        return `<rect x="${(x - w / 2).toFixed(1)}" y="${y - 11}" width="${w.toFixed(1)}" height="15" fill="${STAGE}"/>` + mid(x, y, s, k, size);
    };

    /* Header layout to scale: rows of [label, bits, colour]; each row adds up to `bits`. Height: 14 + rows * h */
    const fields = (rows, x, y, W, { bits = 32, h = 32, ruler = true } = {}) => {
        const unit = W / bits;
        let s = "";
        if (ruler) {
            for (let b = 0; b < bits; b += 8) s += mid(x + (b + 0.5) * unit, y + 8, b, "", 9);
            s += mid(x + (bits - 0.5) * unit, y + 8, bits - 1, "", 9);
        }
        rows.forEach((row, r) => {
            const sum = row.reduce((total, [, width]) => total + width, 0);
            if (sum !== bits) fail(`fields: row ${r + 1} has ${sum} bits, not ${bits}`);
            let at = 0;
            row.forEach(([label, width, k = "s"]) => {
                const [bx, by, bw] = [x + at * unit, y + (ruler ? 14 : 0) + r * h, width * unit];
                s += box(+bx.toFixed(1), by, +(bw - 2).toFixed(1), h - 3, k, 3, 1.3) + inBox(bx, by, bw - 2, h - 3, label, k === "s" ? C.muted : C.text, 11);
                at += width;
            });
        });
        return s;
    };

    /* A frame or packet as a strip of parts: [label, size below, colour, weight]. Fills the width W. Height: h + 18 */
    const packet = (parts, x, y, W, { h = 36 } = {}) => {
        const natural = parts.map(([label, below = "", , weight = 1]) => Math.max(nOf(label) * 6.7 + 16, nOf(below) * 5.9 + 10, 40) * weight);
        const total = natural.reduce((a, b) => a + b, 0);
        const scale = W / total;
        let at = x;
        return parts.map(([label, below = "", k = "b"], i) => {
            const w = natural[i] * scale;
            const s = box(+at.toFixed(1), y, +(w - 3).toFixed(1), h, k, 4, 1.5) + txt(at + (w - 3) / 2, y + h / 2 + 4, label, k === "s" ? C.muted : C.text, need(label, w - 3)) +
                (below ? mid(at + (w - 3) / 2, y + h + 14, below, "", 9.6) : "");
            at += w;
            return s;
        }).join("");
    };

    /* Message sequence. actors: [[label, colour], …] numbered from 0; time runs down.
       rows: [from, to, label, colour, { dash, lost, time }] | ["note", actor, text, colour] | ["gap", text]
       Height of the drawing: y + 58 + rows * step */
    const seq = (actors, rows, { x = 90, X = 630, y = 12, step = 32, w = 140 } = {}) => {
        const at = (i) => (actors[i] ? x + ((X - x) * i) / Math.max(1, actors.length - 1) : fail(`seq: no actor ${i}`));
        const bw = Math.min(w, actors.length > 1 ? (X - x) / (actors.length - 1) - 12 : w);
        const end = y + 50 + rows.length * step;
        let s = actors.map(([label, k = "b"], i) => seg(at(i), y + 34, at(i), end, "s", "3 5", 1.2) + box(at(i) - bw / 2, y, bw, 32, k) + inBox(at(i) - bw / 2, y, bw, 32, label)).join("");
        rows.forEach((row, r) => {
            const ry = y + 66 + r * step;
            if (row[0] === "gap") {
                s += tag((x + X) / 2, ry, row[1]);
                return;
            }
            if (row[0] === "note") {
                const [, i, text, k = "p"] = row;
                const tw = nOf(text) * 10.2 * 0.602 + 16;
                const nx = Math.min(Math.max(at(i) - tw / 2, 14), 706 - tw);
                s += `<rect x="${nx}" y="${ry - 15}" width="${tw}" height="22" rx="6" fill="${STAGE}"/>` + pill(nx, ry - 15, tw, 22, text, k, 10.2);
                return;
            }
            const [from, to, label, k = "b", o = {}] = row;
            const [x1, x2] = [at(from), at(to)];
            const dir = x2 > x1 ? 1 : -1;
            if (o.lost) {
                const e = x1 + (x2 - x1) * 0.62;
                s += seg(x1 + 4 * dir, ry, e, ry, "r", "5 4") + seg(e - 6, ry - 6, e + 6, ry + 6, "r", "", 2.2) + seg(e - 6, ry + 6, e + 6, ry - 6, "r", "", 2.2);
            } else s += arr(x1 + 4 * dir, ry, x2 - 4 * dir, ry, k, o.dash ? "5 4" : "");
            const stop = o.lost ? x1 + (x2 - x1) * 0.62 - 6 * dir : x2; /* a lost message is labelled before the cross */
            s += tag((x1 + stop) / 2, ry - 7, label, o.lost ? "r" : k === "s" ? "" : k, need(label, Math.abs(stop - x1) - 6, 10.4));
            if (o.time) s += note(Math.min(...actors.map((_, i) => at(i))) - 8, ry + 3, o.time, "", "end", 9.4);
        });
        return s;
    };

    /* Network map. nodes: { id: [x, y, label, colour, sub, type] } with x, y = centre
       types: host, server, switch, router (round), firewall, ap, cloud
       links: [from, to, label, colour, { dash, arrow, at }]; `at` moves the label along the link (0 to 1) */
    const SHAPE = { host: [108, 34, 8], server: [108, 38, 3], switch: [104, 26, 3], router: [52, 52, 26], firewall: [100, 34, 0], ap: [84, 30, 15], cloud: [128, 46, 23] };
    const topo = (nodes, links) => {
        const get = (id) => nodes[id] || fail(`topo: no node "${id}"`);
        const shape = (n) => SHAPE[n[5] || "host"] || fail(`topo: unknown type "${n[5]}"`);
        const border = (A, B, pad) => {
            const [w, h] = shape(A);
            const [dx, dy] = [B[0] - A[0], B[1] - A[1]];
            const d = Math.hypot(dx, dy) || 1;
            const t = (A[5] === "router" ? (w / 2) / d : Math.min(w / 2 / Math.abs(dx || 1e-9), h / 2 / Math.abs(dy || 1e-9))) + pad / d;
            return [+(A[0] + dx * t).toFixed(1), +(A[1] + dy * t).toFixed(1)];
        };
        return links.map(([a, b, label = "", k = "s", o = {}]) => {
            const [x1, y1] = border(get(a), get(b), 1);
            const [x2, y2] = border(get(b), get(a), o.arrow ? 4 : 1);
            const f = o.at ?? 0.5;
            return (o.arrow ? arr : seg)(x1, y1, x2, y2, k, o.dash ? "5 4" : "", 1.8) + (label ? tag(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f + 4, label, k === "s" ? "" : k) : "");
        }).join("") + Object.values(nodes).map((n) => {
            const [x, y, label, k = "b", sub = ""] = n;
            const [w, h, rx] = shape(n);
            return box(x - w / 2, y - h / 2, w, h, k, rx, 1.7) + (n[5] === "firewall" ? seg(x - w / 2 + 6, y - h / 2, x - w / 2 + 6, y + h / 2, k, "", 2.4) : "") +
                inBox(x - w / 2, y - h / 2, w, h, label) + (sub ? tag(x, y + h / 2 + 14, sub) : "");
        }).join("");
    };

    /* State table (ARP, MAC, NAT, routes). cols: [[name, width], …]; hl: { 0: "a" } a row, { "0,1": "g" } a cell
       Height: (title ? 20 : 0) + 24 + rows * rowH */
    const table = (x, y, cols, rows, { hl = {}, rowH = 26, title = "" } = {}) => {
        const total = cols.reduce((sum, [, w]) => sum + w, 0);
        let s = title ? txt(x + total / 2, y + 11, title, C.text, 11) : "";
        const top = y + (title ? 20 : 0);
        Object.keys(hl).forEach((key) => {
            const [r, c = 0] = String(key).split(",").map(Number);
            if (!rows[r] || !cols[c]) fail(`table: no cell "${key}"`);
        });
        let cx = x;
        cols.forEach(([name, w], c) => {
            s += mid(cx + w / 2, top + 15, name, "", need(name, w, 10));
            rows.forEach((row, r) => {
                if (row.length !== cols.length) fail(`table: row ${r} has ${row.length} cells, not ${cols.length}`);
                const k = hl[`${r},${c}`] || hl[r] || "s";
                const v = String(row[c]);
                s += box(cx, top + 22 + r * rowH, w - 3, rowH - 3, k, 3, 1.2) + (v ? txt(cx + (w - 3) / 2, top + 22 + r * rowH + (rowH - 3) / 2 + 4, v, C.text, need(v, w - 3, 11)) : "");
            });
            cx += w;
        });
        return s;
    };

    /* Protocol layers, top layer first: [label, note on the right, colour]. Height: list * (h + 5) */
    const layers = (x, y, w, list, { h = 32 } = {}) => list.map(([label, right = "", k = "b"], i) => {
        const ly = y + i * (h + 5);
        if ((nOf(label) * 11.2 + nOf(right) * 9.8) * 0.602 + 34 > w) fail(`layers: "${label}" and "${right}" do not fit ${w}px`);
        return box(x, ly, w, h, k) + txt(x + 12, ly + h / 2 + 4, label, C.text, 11.2, "start") + (right ? note(x + w - 12, ly + h / 2 + 4, right, k === "s" ? "" : k, "end", 9.8) : "");
    }).join("");

    /* Horizontal bars to scale: [label, value, colour, text after the bar]. Height: list * (h + gap) */
    const hbars = (x, y, w, list, { h = 20, gap = 10, max = Math.max(...list.map((b) => b[1])), labelW = 120, textW = 90 } = {}) =>
        list.map(([label, value, k = "b", text = value], i) => {
            const by = y + i * (h + gap);
            const bw = Math.max(2, ((w - labelW - textW) * value) / max);
            return note(x + labelW - 10, by + h / 2 + 4, label, "", "end", need(label, labelW, 10.4)) + box(x + labelW, by, +bw.toFixed(1), h, k, 3, 1.3) +
                note(+(x + labelW + bw + 8).toFixed(1), by + h / 2 + 4, text, k === "s" ? "" : k, "start", need(text, textW, 10.4));
        }).join("");

    /* Graph. xt, yt: ticks, as 5 or [5, "5 s"]; series: [points, colour, dash]; marks: [x, y, text, colour, dx, dy]; lines: [y, text, colour] */
    const plot = (x, y, w, h, { xmax, ymax, xt = [], yt = [], xl = "", yl = "", series = [], marks = [], lines = [] }) => {
        const PX = (v) => +(x + (w * v) / xmax).toFixed(1);
        const PY = (v) => +(y + h - (h * v) / ymax).toFixed(1);
        const tick = (t) => (Array.isArray(t) ? t : [t, t]);
        return seg(x, y + h, x + w, y + h) + seg(x, y - 6, x, y + h) +
            xt.map(tick).map(([v, t]) => mid(PX(v), y + h + 14, t, "", 9.4)).join("") +
            yt.map(tick).map(([v, t]) => note(x - 7, PY(v) + 3, t, "", "end", 9.4)).join("") +
            (xl ? mid(x + w / 2, y + h + 29, xl, "", 10) : "") + (yl ? note(x - 4, y - 12, yl, "", "start", 10) : "") +
            lines.map(([v, t, k = "s"]) => seg(x, PY(v), x + w, PY(v), k, "5 5", 1.2) + note(x + w, PY(v) - 5, t, k === "s" ? "" : k, "end", 9.8)).join("") +
            series.map(([pts, k = "a", dash = ""]) => `<path d="M ${pts.map(([a, b]) => `${PX(a)} ${PY(b)}`).join(" L ")}" fill="none" stroke="${P[k][0]}" stroke-width="2"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`).join("") +
            marks.map(([a, b, t, k = "a", dx = 0, dy = -10]) => `<circle cx="${PX(a)}" cy="${PY(b)}" r="4" fill="${P[k][0]}"/>` + tag(PX(a) + dx, PY(b) + dy, t, k, 9.8)).join("");
    };

    /* The 32 bits of an IPv4 address: network bits in one colour, host bits slate. Width: 32 * w + 24. Height: 44 */
    const bitrow = (x, y, ip, prefix, { w = 19, net: netK = "a", host = "s" } = {}) => ip.split(".").map(Number).map((o, i) => {
        if (!(o >= 0 && o <= 255)) fail(`bitrow: "${ip}" is not an IPv4 address`);
        const ox = x + i * (8 * w + 8);
        return mid(ox + 4 * w, y + 11, o, "w", 11.4) + [...o.toString(2).padStart(8, "0")].map((bit, b) => {
            const k = i * 8 + b < prefix ? netK : host;
            return box(ox + b * w, y + 18, w - 2, 24, k, 3, 1.2) + mid(ox + b * w + (w - 2) / 2, y + 34, bit, k === "s" ? "" : k, 10.6);
        }).join("");
    }).join("");

    /* ==== Diagrams, topic by topic */
    const DIAGRAMS = {};

    /* ---- 1. What a Network Is */
    {
        DIAGRAMS["d01-lantern-map"] = diagram("The Whole Lantern Cycles Network on One Map", 340, () =>
            note(14, 16, "SHOP, Harbour Street", "a", "start", 11) + note(470, 16, "NorthLine (ISP)", "p", "middle", 11) + note(706, 16, "HOSTING: Quayside", "g", "end", 11) +
            topo({
                pc: [70, 46, "Laptop", "b", ".10.37", "host"],
                till: [70, 110, "Till", "b", ".10.20", "host"],
                prn: [70, 174, "Printer", "b", ".10.50", "host"],
                sw: [214, 110, "Switch", "s", "staff LAN", "switch"],
                gw: [342, 110, "Shop", "a", ".10.1", "router"],
                isp: [470, 110, "ISP", "p", "198.51.100.1", "router"],
                core: [636, 110, "Core", "g", "192.0.2.2", "router"],
                web: [636, 214, "Web", "g", "203.0.113.10", "server"],
                ns: [492, 214, "Names, mail", "g", "203.0.113.0/24", "server"],
                guest: [290, 222, "Guest Wi-Fi", "s", "192.168.20.0/24", "host"],
            }, [
                ["pc", "sw", "", "b"], ["till", "sw", "", "b"], ["prn", "sw", "", "b"], ["sw", "gw", "", "b"],
                ["gw", "isp", "line", "a"], ["isp", "core", "core link", "p"], ["core", "web", "", "g"], ["core", "ns", "", "g"], ["gw", "guest", "", "s"],
            ]), "Shop .10.x is 192.168.10.x. Laptop to web: 3 routers, about 24 ms there and back");

        DIAGRAMS["d01-client-server"] = diagram("The Client Asks and the Server Answers", 260, () =>
            seq([["Laptop: client", "b"], ["Web: server", "g"]], [
                ["note", 1, "waits on port 80", "g"],
                [0, 1, "GET /bikes.json from port 47628", "b"],
                [1, 0, "200, 274 bytes, to port 47628", "g"],
                ["gap", "connection setup and closing not shown"],
            ], { x: 170, X: 550, w: 150 }), "The client starts; the server waits at a known port");

        DIAGRAMS["d01-network-of-networks"] = diagram("Three Networks, Each With Its Own Owner", 230, () =>
            panel(14, 14, 208, 154, "SHOP LAN", "a") + card2(34, 62, 168, 46, "Run by the shop", "192.168.10.0/24", "a") + note(118, 138, "step 1: 192.168.10.1", "", "middle", 10.5) +
            panel(256, 14, 208, 154, "NORTHLINE", "p") + card2(276, 62, 168, 46, "Run by the ISP", "NorthLine's routers", "p") + note(360, 138, "step 2: 198.51.100.1", "", "middle", 10.5) +
            panel(498, 14, 208, 154, "QUAYSIDE", "g") + card2(518, 62, 168, 46, "Run by the host", "203.0.113.0/24", "g") + note(602, 130, "step 3: 192.0.2.2", "", "middle", 10.5) + note(602, 150, "step 4: 203.0.113.10", "", "middle", 10.5) +
            arr(224, 90, 252, 90, "s") + arr(466, 90, 494, 90, "s"),
        "Each owner runs only its own part. 192.0.2.2 is Quayside's border router", "p");

        DIAGRAMS["d01-circuit-vs-packet"] = diagram("A Reserved Slot Sits Idle, a Shared Link Does Not", 270, () =>
            panel(14, 12, 336, 196, "CIRCUIT: FIXED SLOTS", "r") + note(34, 66, "A is sending, B and C are quiet", "", "start", 10.5) +
            cells(["A", "B", "C", "A", "B", "C"], 34, 82, 48, { hl: { 0: "a", 3: "a", 1: "s", 2: "s", 4: "s", 5: "s" }, h: 36 }) +
            note(182, 150, "4 of 6 slots carry nothing", "r", "middle", 11.5) +
            panel(370, 12, 336, 196, "PACKETS: ON DEMAND", "g") + note(390, 66, "A is sending, B and C are quiet", "", "start", 10.5) +
            cells(["A", "A", "A", "A", "A", "A"], 390, 82, 48, { hl: { 0: "a", 1: "a", 2: "a", 3: "a", 4: "a", 5: "a" }, h: 36 }) +
            note(538, 150, "6 of 6 slots carry A", "g", "middle", 11.5),
        "Sharing on demand uses idle capacity, but it promises no share", "a");

        DIAGRAMS["d01-best-effort"] = diagram("Five of Twenty Probes Never Come Back", 210, () =>
            note(24, 24, "Reply to probe number", "", "start", 11) +
            cells(Array.from({ length: 20 }, (_, i) => String(i + 1)), 20, 46, 34, { hl: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i, i >= 11 && i <= 15 ? "r" : "g"])), h: 36 }) +
            note(207, 108, "11 answered", "g", "middle", 11.5) + note(479, 108, "12 to 16 lost", "r", "middle", 11.5) + note(632, 108, "4 answered", "g", "middle", 11.5) +
            note(360, 138, "15 of 20 received = 25% loss, and no error message", "", "middle", 11.5),
        "IP does not report a lost packet. The ends must notice the gap", "r");
    }

    /* ---- 2. Packets and Layers */
    {
        DIAGRAMS["d02-two-models"] = diagram("Seven OSI Layers Fit Into Four TCP/IP Layers", 336, () => {
            const osi = [["7 Application", "g"], ["6 Presentation", "g"], ["5 Session", "g"], ["4 Transport", "a"], ["3 Network", "b"], ["2 Data link", "p"], ["1 Physical", "p"]];
            let out = note(150, 20, "OSI (reference)", "", "middle", 11.5) + note(422, 20, "TCP/IP (the Internet)", "", "middle", 11.5) + note(626, 20, "Examples", "", "middle", 11.5);
            osi.forEach(([t, k], i) => { out += card(50, 30 + i * 34, 200, 30, t, k, 12); });
            [[30, 98, "Application", "g", "HTTP, DNS"], [132, 30, "Transport", "a", "TCP, UDP"], [166, 30, "Internet", "b", "IP, ICMP"], [200, 64, "Link", "p", "Ethernet, Wi-Fi"]].forEach(([y, h, t, k, ex]) => {
                out += card(322, y, 200, h, t, k, 12.5) + note(626, y + h / 2 + 4, ex, "w", "middle", 11.5) + arr(254, y + h / 2, 318, y + h / 2, k);
            });
            return out;
        }, "Same jobs, grouped differently. People borrow the OSI numbers: layer 2, 3, 4 and 7.");

        DIAGRAMS["d02-encapsulation"] = diagram("Each Layer Puts One More Header in Front", 284, () =>
            note(18, 30, "application: message", "", "start", 11) + packet([["HTTP request", "100 bytes", "g"]], 462, 12, 240, { h: 30 }) +
            note(18, 80, "transport: segment = 132", "", "start", 11) + packet([["TCP", "32", "a"]], 362, 62, 100, { h: 30 }) + packet([["HTTP request", "100", "g"]], 462, 62, 240, { h: 30 }) +
            note(18, 130, "internet: packet = 152", "", "start", 11) + packet([["IP", "20", "b"]], 282, 112, 80, { h: 30 }) + packet([["TCP", "32", "a"]], 362, 112, 100, { h: 30 }) + packet([["HTTP request", "100", "g"]], 462, 112, 240, { h: 30 }) +
            note(18, 180, "link: frame = 166", "", "start", 11) + packet([["Ethernet", "14", "p"]], 192, 162, 90, { h: 30 }) + packet([["IP", "20", "b"]], 282, 162, 80, { h: 30 }) + packet([["TCP", "32", "a"]], 362, 162, 100, { h: 30 }) + packet([["HTTP request", "100", "g"]], 462, 162, 240, { h: 30 }) +
            note(702, 220, "sizes in bytes; the 4-byte check value at the end is not shown", "", "end", 10),
            "The receiver removes them in the opposite order: Ethernet, IP, TCP");

        DIAGRAMS["d02-demux"] = diagram("Each Header Names Who Gets the Rest", 270, () =>
            card2(16, 66, 160, 52, "Ethernet", "type field", "p") + card2(286, 66, 150, 52, "IPv4", "protocol field", "b") + card2(544, 66, 160, 52, "TCP", "destination port", "a") +
            arr(178, 92, 282, 92, "a") + tag(230, 86, "0x0800", "a") + arr(438, 92, 540, 92, "a") + tag(489, 86, "6", "a") +
            arr(96, 120, 96, 158, "s") + tag(96, 143, "0x0806", "s") + card(36, 162, 120, 34, "ARP", "s") +
            arr(361, 120, 361, 158, "s") + tag(361, 143, "17", "s") + card(301, 162, 120, 34, "UDP", "s") +
            arr(624, 120, 624, 158, "a") + tag(624, 143, "80", "a") + card2(544, 162, 160, 44, "web server", "gets the HTTP data", "g") +
            note(360, 34, "a frame arrives and is opened from left to right", "", "middle", 11.5),
            "No guessing: every header says what follows it", "g");

        DIAGRAMS["d02-devices"] = diagram("A Device Opens Only the Headers Its Job Needs", 300, () => {
            let out = topo({
                pc: [68, 50, "Laptop", "g", "192.168.10.37", "host"],
                sw: [212, 50, "Switch", "p", "", "switch"],
                r1: [362, 50, "Shop", "b", "router", "router"],
                r2: [506, 50, "Onward", "b", "2 routers", "router"],
                web: [652, 50, "Web", "g", "203.0.113.10", "server"],
            }, [["pc", "sw", "", "s"], ["sw", "r1", "", "s"], ["r1", "r2", "", "s"], ["r2", "web", "", "s"]]);
            const stacks = [[68, 4], [212, 1], [362, 2], [506, 2], [652, 4]];
            const names = [["link", "p"], ["internet", "b"], ["transport", "a"], ["application", "g"]];
            stacks.forEach(([cx, n]) => {
                for (let i = 0; i < n; i++) out += card(cx - 54, 210 - i * 29, 108, 25, names[i][0], names[i][1], 11);
            });
            out += note(362, 148, "+ NAT and filter", "", "middle", 10) + note(362, 162, "look at ports", "", "middle", 10);
            return out;
        }, "Switch: up to layer 2. Router: up to layer 3. Hosts: all layers.");

        DIAGRAMS["d02-hop-changes"] = diagram("MAC Addresses Change on Every Link, the Data Does Not", 262, () =>
            table(18, 12, [["field", 132], ["shop LAN", 184], ["NorthLine link", 184], ["server link", 184]], [
                ["source MAC", "..:53:37", "..:53:07", "..:53:b2"],
                ["destination MAC", "..:53:01", "..:53:a1", "..:53:10"],
                ["source IP", "192.168.10.37", "198.51.100.7", "198.51.100.7"],
                ["destination IP", "203.0.113.10", "203.0.113.10", "203.0.113.10"],
                ["TTL", "64", "63", "61"],
                ["data", "100 bytes", "100 bytes", "100 bytes"],
            ], { hl: { 0: "p", 1: "p", "2,2": "a", "2,3": "a", 4: "b", 5: "g" }, rowH: 26 }),
            "MACs: new each link. Source IP: changed once, by NAT. Data: unchanged.");
    }

    /* ---- 3. Bandwidth, Latency and Loss */
    {
        DIAGRAMS["d03-bottleneck"] = diagram("The Narrowest Link Sets the Speed of the Whole Path", 210, () =>
            topo({
                pc: [70, 60, "Laptop", "b", "", "host"],
                r: [240, 60, "Router", "a", "shop", "router"],
                isp: [440, 60, "NorthLine", "b", "", "cloud"],
                web: [650, 60, "Server", "g", "", "server"],
            }, [
                ["pc", "r", "1 Gbps", "b", { arrow: true }],
                ["r", "isp", "20 Mbps", "r", { arrow: true }],
                ["isp", "web", "1 Gbps", "b", { arrow: true }],
            ]) + note(321, 122, "bottleneck", "r", "middle", 11.5), "Upload path, example rates: the result can be no more than 20 Mbps", "r");

        DIAGRAMS["d03-four-delays"] = diagram("One Packet Pays Four Delays at Every Hop", 200, () =>
            card2(18, 40, 150, 58, "1. Processing", "very small", "s") + arr(170, 69, 186, 69, "a") +
            card2(190, 40, 150, 58, "2. Queuing", "1.8 ms", "r") + arr(342, 69, 358, 69, "a") +
            card2(362, 40, 150, 58, "3. Transmission", "0.6 ms", "a") + arr(514, 69, 530, 69, "a") +
            card2(534, 40, 168, 58, "4. Propagation", "1.0 ms", "b") +
            mid(265, 122, "3 packets ahead", "", 10.5) + mid(437, 122, "1,500 B at 20 Mbps", "", 10.5) + mid(618, 122, "200 km of fibre", "", 10.5),
            "Total for this hop: 1.8 + 0.6 + 1.0 = 3.4 ms", "g");

        DIAGRAMS["d03-send-vs-travel"] = diagram("A Faster Link Shrinks Sending Time, Not Travel Time", 290, () =>
            note(20, 22, "SEND 1,500 bytes (size ÷ rate)", "a", "start", 11.5) +
            hbars(20, 32, 680, [["at 10 Mbps", 1200, "a", "1,200 µs"], ["at 100 Mbps", 120, "a", "120 µs"], ["at 1,000 Mbps", 12, "a", "12 µs"]], { max: 5000, labelW: 130 }) +
            note(20, 144, "TRAVEL through fibre (distance ÷ speed)", "b", "start", 11.5) +
            hbars(20, 154, 680, [["100 km", 500, "b", "500 µs"], ["1,000 km", 5000, "b", "5,000 µs"]], { max: 5000, labelW: 130 }),
            "Over long distances, travel time dominates and more bandwidth cannot remove it", "p");

        DIAGRAMS["d03-queue-ping"] = diagram("An Upload Fills the Queue and Every Ping Waits", 300, () =>
            plot(70, 34, 610, 160, {
                xmax: 10, ymax: 350, xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], yt: [0, 100, 200, 300], xl: "ping number", yl: "RTT, ms",
                series: [[[[1, 327], [2, 291], [3, 190], [4, 165], [5, 164], [6, 164], [7, 165], [8, 167], [9, 167], [10, 168]], "r"]],
                lines: [[24, "idle: about 24 ms", "g"]], marks: [[1, 327, "327 ms", "r", 30, 0], [6, 164, "about 165 ms", "r", 0, -12]],
            }), "Same path, same pings: the upload adds only waiting time", "r");

        DIAGRAMS["d03-loss-hops"] = diagram("Real Loss Stays Until the Destination", 210, () =>
            topo({
                a: [80, 66, "Hop 1", "g", "0% loss", "router"],
                b: [260, 66, "Hop 2", "g", "0% loss", "router"],
                c: [460, 66, "Hop 3", "r", "7% loss", "router"],
                d: [640, 66, "Website", "r", "6% loss", "server"],
            }, [
                ["a", "b", "", "g", { arrow: true }],
                ["b", "c", "drops here", "r", { arrow: true }],
                ["c", "d", "", "b", { arrow: true }],
            ]), "Look for the first hop where loss starts and then continues to the end", "a");
    }

    /* ---- 4. Ethernet and MAC Addresses */
    {
        DIAGRAMS["d04-media"] = diagram("Distance and Surroundings Pick the Cable", 300, () =>
            card(250, 12, 220, 36, "How long is the run?", "p") +
            seg(360, 52, 360, 74, "s") + seg(124, 74, 596, 74, "s") +
            arr(124, 74, 124, 118, "a") + arr(360, 74, 360, 118, "a") + arr(596, 74, 596, 118, "a") +
            tag(124, 96, "up to 100 m", "a") + tag(360, 96, "a few hundred m", "a") + tag(596, 96, "kilometres", "a") +
            card2(24, 122, 200, 52, "Twisted pair", "Cat6 or Cat6A, RJ45", "g") +
            card2(260, 122, 200, 52, "Multimode fibre", "10GBASE-SR: 400 m (OM4)", "g") +
            card2(496, 122, 200, 52, "Single-mode fibre", "10GBASE-LR: 10 km", "g") +
            note(124, 198, "cheap, plugs into any laptop", "", "middle") +
            note(360, 198, "inside a building", "", "middle") +
            note(596, 198, "between sites", "", "middle"),
        "Copper stops at 100 m. Past that, add a switch or use fibre.", "g");

        DIAGRAMS["d04-frame"] = diagram("A Frame Is Five Fields in a Fixed Order", 240, () =>
            note(18, 22, "Layout, with sizes in bytes", "", "start") +
            packet([["Destination", "6", "a", 1.3], ["Source", "6", "a", 1.1], ["Type", "2", "p", 0.8], ["Payload", "46 to 1500", "b", 2.4], ["FCS", "4", "g", 0.8]], 18, 32, 684) +
            note(18, 112, "The laptop's ping to the till", "", "start") +
            packet([["..:53:20", "till", "a", 1.3], ["..:53:37", "laptop", "a", 1.1], ["0x0800", "IPv4", "p", 0.8], ["IP packet", "84", "b", 2.4], ["check", "4", "g", 0.8]], 18, 122, 684),
        "Header 14 bytes + payload + check 4 bytes", "a");

        DIAGRAMS["d04-sizes"] = diagram("Short Payloads Are Padded and Long Ones Stop at 1500", 240, () =>
            note(18, 22, "Smallest: an ARP request = 64 bytes", "", "start") +
            packet([["Header", "14", "a", 1], ["ARP", "28", "b", 1.6], ["Padding", "18", "s", 1.2], ["FCS", "4", "g", 0.9]], 18, 32, 440) +
            note(18, 112, "Largest untagged: a full frame = 1518 bytes", "", "start") +
            packet([["Header", "14", "a", 1], ["Payload (the MTU)", "1500", "b", 6], ["FCS", "4", "g", 0.9]], 18, 122, 684),
        "MTU counts the payload only: 1500 + 14 + 4 = 1518", "p");

        DIAGRAMS["d04-first-byte"] = diagram("The First Byte Tells What Kind of Address It Is", 300, () =>
            card(250, 12, 220, 34, "Is it all f?", "p") +
            arr(474, 29, 526, 29, "g") + tag(500, 18, "yes", "g") + card2(530, 10, 172, 44, "Broadcast", "everyone", "g") +
            arr(360, 50, 360, 82, "s") + tag(360, 66, "no", "s") +
            card(240, 86, 240, 34, "Is the 2nd digit odd?", "p") +
            arr(484, 103, 526, 103, "g") + tag(505, 92, "yes", "g") + card2(530, 82, 172, 44, "Multicast", "a group", "g") +
            arr(360, 124, 360, 156, "s") + tag(360, 140, "no", "s") +
            card(240, 160, 240, 34, "Is it 2, 6, a or e?", "p") +
            arr(484, 177, 526, 177, "a") + tag(505, 166, "yes", "a") + card2(530, 156, 172, 44, "Unicast, local", "software chose", "a") +
            arr(236, 177, 194, 177, "b") + tag(215, 166, "no", "b") + card2(18, 156, 172, 44, "Unicast", "assigned block", "b"),
        "f2:9c:4a:11:7d:03 has 2 as its second digit: chosen by software", "a");

        DIAGRAMS["d04-bad-frame"] = diagram("A Damaged Frame Disappears Without a Word", 320, () =>
            seq([["Laptop", "b"], ["Switch", "s"], ["Server", "g"]], [
                [0, 1, "frame, damaged on the way", "r"],
                ["note", 1, "FCS wrong: drop", "r"],
                ["gap", "nobody is told"],
                ["note", 0, "TCP: no reply", "p"],
                [0, 2, "same data, new frame", "a"],
                [2, 0, "TCP: got it", "g"],
            ], { x: 110, X: 610 }), "Ethernet detects. TCP, higher up, repairs.", "r");
    }

    /* ---- 5. Switches and the Local Network */
    {
        DIAGRAMS["d05-hub-switch"] = diagram("A Hub Repeats to Everyone, a Switch Chooses One Port", 290, () => {
            const side = (x, title, k, mid_, hit) => panel(x, 12, 340, 218, title, k) +
                topo({
                    pc: [x + 60, 90, "Laptop", "a", "", "host"],
                    d: [x + 170, 138, mid_, k, "", "switch"],
                    till: [x + 280, 90, "Till", "g", "", "host"],
                    rt: [x + 60, 194, "Router", hit ? "s" : "r", "", "server"],
                    sp: [x + 280, 194, "Spare", hit ? "s" : "r", "", "host"],
                }, [
                    ["pc", "d", "", "a", { arrow: true }],
                    ["d", "till", "", "g", { arrow: true }],
                    ["d", "rt", "", hit ? "s" : "r", { arrow: !hit, dash: hit ? "5 4" : "" }],
                    ["d", "sp", "", hit ? "s" : "r", { arrow: !hit, dash: hit ? "5 4" : "" }],
                ]) + note(x + 170, 195, hit ? "1 copy" : "3 copies", k, "middle", 11.5);
            return side(14, "HUB: NO ADDRESSES READ", "r", "Hub", false) + side(366, "SWITCH: TILL IS KNOWN", "g", "Switch", true);
        }, "The switch keeps the other ports free for other conversations", "g");

        DIAGRAMS["d05-decision"] = diagram("Every Frame Gets One Learn Step and One Decision", 300, () =>
            card2(14, 90, 150, 50, "Frame arrives", "on port 2", "b") + arr(166, 115, 188, 115, "a") +
            card2(192, 90, 150, 50, "1. Learn", "source → port 2", "p") + arr(344, 115, 366, 115, "a") +
            card2(370, 90, 140, 50, "2. Look up", "destination", "a") +
            arr(512, 100, 552, 42, "a") + arr(512, 110, 552, 98, "a") + arr(512, 120, 552, 154, "g") + arr(512, 130, 552, 210, "s") +
            card2(556, 16, 150, 48, "broadcast", "flood", "a") +
            card2(556, 74, 150, 48, "not in table", "flood", "a") +
            card2(556, 132, 150, 48, "other port", "forward there", "g") +
            card2(556, 190, 150, 48, "arrival port", "filter (drop)", "s") +
            note(267, 170, "a new or refreshed table entry", "", "middle", 10.5),
        "Learn from the source, decide by the destination, flood when unsure", "p");

        DIAGRAMS["d05-ageing"] = diagram("Silence Removes an Entry, the Next Frame Brings It Back", 230, () =>
            card2(14, 40, 160, 54, "Entry learned", "…53:20 on port 3", "g") + arr(176, 67, 196, 67, "a") +
            card2(200, 40, 140, 54, "Till silent", "for 300 s", "s") + arr(342, 67, 362, 67, "a") +
            card2(366, 40, 140, 54, "Entry removed", "aged out", "r") + arr(508, 67, 528, 67, "a") +
            card2(532, 40, 174, 54, "Frame for …53:20", "flooded", "a") +
            curve("M 619 98 Q 619 140 360 140 Q 94 140 94 98", "g") +
            tag(360, 140, "till replies: learned again", "g"),
        "Linux bridge default: an unused entry lasts 300 s", "a");

        DIAGRAMS["d05-broadcast-domain"] = diagram("A Broadcast Reaches the Whole Switch and Stops at the Router", 290, () =>
            panel(14, 12, 452, 218, "STAFF LAN 192.168.10.0/24", "a") + panel(520, 12, 186, 218, "GUEST 192.168.20.0/24", "s") +
            topo({
                pc: [80, 100, "Laptop", "a", ".37 asks", "host"],
                sw: [232, 100, "Switch", "a", "", "switch"],
                till: [80, 184, "Till", "a", "hears it", "host"],
                sp: [232, 184, "Spare", "a", "hears it", "host"],
                rt: [494, 100, "Router", "r", "stops it", "router"],
                g: [614, 184, "Guest", "s", "hears nothing", "host"],
            }, [
                ["pc", "sw", "", "a", { arrow: true }],
                ["sw", "till", "", "a", { arrow: true }],
                ["sw", "sp", "", "a", { arrow: true }],
                ["sw", "rt", "broadcast", "a", { arrow: true }],
                ["rt", "g", "", "s", { dash: "5 4" }],
            ]), "Each router port ends one broadcast domain and starts another", "a");

        DIAGRAMS["d05-switch-router"] = diagram("A Switch Keeps the Frame, a Router Writes a New One", 280, () =>
            note(18, 26, "Laptop → switch", "b", "start", 11.5) +
            packet([["to …53:01", "destination MAC", "a"], ["from …53:37", "source MAC", "a"], ["to 203.0.113.10", "destination IP", "b", 2]], 170, 12, 536) +
            note(18, 100, "Switch → router", "b", "start", 11.5) +
            packet([["to …53:01", "same", "a"], ["from …53:37", "same", "a"], ["to 203.0.113.10", "same", "b", 2]], 170, 86, 536) +
            note(18, 174, "Last router → web", "g", "start", 11.5) +
            packet([["to …53:10", "new", "g"], ["from …53:b2", "new", "g"], ["to 203.0.113.10", "same destination IP", "b", 2]], 170, 160, 536),
        "MAC addresses last one link; the destination IP lasts the whole journey", "g");
    }

    /* ---- 6. Wi-Fi Basics */
    {
        DIAGRAMS["d06-ap-bridge"] = diagram("The Access Point Joins Radio Devices to the Cable", 260, () =>
            topo({
                lap: [80, 56, "Laptop", "b", "Lantern-Staff", "host"],
                pho: [80, 150, "Phone", "b", "Lantern-Staff", "host"],
                ap: [290, 100, "AP", "a", "radio + cable", "ap"],
                sw: [460, 100, "Switch", "s", "", "switch"],
                rt: [630, 100, "Router", "g", "192.168.10.1", "router"],
            }, [
                ["lap", "ap", "radio", "a", { dash: true }],
                ["pho", "ap", "radio", "a", { dash: true }],
                ["ap", "sw", "cable", "s"],
                ["sw", "rt", "cable", "s"],
            ]), "Dashed lines are radio. After the access point it is ordinary Ethernet.");

        DIAGRAMS["d06-channels"] = diagram("At 2.4 GHz Channels 1, 6 and 11 Stay Apart", 270, () => {
            const x = (mhz) => 40 + (mhz - 2400) * 8.4;
            const ch = (c, f, y, k, label) => card(x(f - 10), y, 168, 36, label, k);
            return ch(1, 2412, 20, "g", "channel 1") + ch(6, 2437, 20, "g", "channel 6") + ch(11, 2462, 20, "g", "channel 11") +
                ch(3, 2422, 92, "r", "channel 3 (overlaps)") + seg(40, 158, 680, 158, "s") +
                [2402, 2422, 2447, 2472].map((f) => seg(x(f), 154, x(f), 162, "s") + mid(x(f), 178, f + " MHz", "", 10)).join("") +
                note(360, 198, "each block is about 20 MHz wide; channel numbers are only 5 MHz apart", "", "middle", 10.5);
        }, "Same channel: take turns. Partly overlapping: interfere.", "g");

        DIAGRAMS["d06-airtime"] = diagram("The Same 5 MB Holds the Air 40 Times Longer", 190, () =>
            hbars(30, 34, 660, [["Laptop, 400 Mbps", 0.105, "g", "0.105 s"], ["Tablet, 10 Mbps", 4.19, "r", "4.19 s"]], { h: 30, gap: 18, labelW: 140, textW: 70 }),
        "Time on air = bits ÷ rate (example rates, overhead left out)", "r");

        DIAGRAMS["d06-wpa"] = diagram("WPA3 Takes Away Guessing at Home", 260, () =>
            panel(14, 12, 336, 182, "WPA2-PERSONAL", "r") + card(34, 62, 130, 34, "record join", "b") + arr(168, 79, 196, 79, "r") + card(200, 62, 132, 34, "guess at home", "r") +
            note(182, 130, "network not needed", "", "middle", 11) + note(182, 152, "guesses limited by computing", "", "middle", 11) +
            panel(370, 12, 336, 182, "WPA3-PERSONAL (SAE)", "g") + card(390, 62, 130, 34, "one guess", "b") + arr(524, 79, 552, 79, "g") + card(556, 62, 132, 34, "live exchange", "g") +
            note(538, 130, "a recording does not help", "", "middle", 11) + note(538, 152, "every guess must talk to the AP", "", "middle", 11),
        "A long passphrase still matters with both", "p");

        DIAGRAMS["d06-guest"] = diagram("Guests Reach the Internet but Not the Till", 280, () =>
            topo({
                gu: [90, 62, "Guest", "b", "192.168.20.100", "host"],
                till: [90, 170, "Till", "s", "192.168.10.20", "host"],
                rt: [350, 100, "Router", "a", "firewall", "router"],
                net: [610, 62, "Internet", "g", "", "cloud"],
            }, [
                ["gu", "rt", "guest Wi-Fi", "a"],
                ["till", "rt", "staff LAN", "s"],
                ["rt", "net", "allowed", "g", { arrow: true }],
            ]) + card(430, 150, 250, 40, "guest → staff: blocked", "r"), "A second name is not enough: the firewall does the separating");
    }

    /* ---- 7. IPv4 Addresses and Subnet Masks */
    {
        DIAGRAMS["d07-bits"] = diagram("Asha's Address Is 32 Bits Read as Four Numbers", 210, () =>
            mid(360, 26, "192 . 168 . 10 . 37", "a", 20) + bitrow(44, 46, "192.168.10.37", 24) + note(360, 122, "4 octets × 8 bits = 32 bits", "", "middle", 11.5),
        "First 24 bits: the network. Last 8 bits: this host", "g");

        DIAGRAMS["d07-places"] = diagram("Add the Place Values That Hold a One", 210, () =>
            note(20, 40, "place value", "", "start", 11) + cells([128, 64, 32, 16, 8, 4, 2, 1], 130, 24, 56, { k: "s" }) +
            note(20, 88, "bits of 37", "", "start", 11) + cells([0, 0, 1, 0, 0, 1, 0, 1], 130, 72, 56, { k: "b", hl: { 2: "a", 5: "a", 7: "a" } }) +
            arr(360, 112, 360, 122, "a") + card(240, 126, 240, 30, "32 + 4 + 1 = 37", "g"),
        "Eight places: 128 down to 1. All ones make 255", "p");

        DIAGRAMS["d07-and"] = diagram("The Mask Keeps the Network Bits and Clears the Rest", 252, () => {
            const cols = [["", 110], ["octet 1", 108], ["octet 2", 108], ["octet 3", 108], ["octet 4", 108]];
            return table(90, 14, cols, [
                ["address", "192", "168", "10", "37"],
                ["mask /24", "255", "255", "255", "0"],
                ["network", "192", "168", "10", "0"],
            ], { hl: { 1: "p", "2,1": "g", "2,2": "g", "2,3": "g", "2,4": "s" } }) +
                note(360, 140, "last octet in bits:  00100101  AND  00000000  =  00000000", "p", "middle", 11.5) +
                note(360, 162, "a 255 keeps the octet, a 0 clears it", "", "middle", 11);
        }, "Network = address AND mask", "g");

        DIAGRAMS["d07-range"] = diagram("A /24 Has 256 Addresses and 254 for Devices", 208, () =>
            card2(18, 30, 160, 56, "192.168.10.0", "network address", "r") +
            card2(194, 30, 332, 56, ".1  to  .254", "254 usable host addresses", "g") +
            card2(542, 30, 160, 56, "192.168.10.255", "broadcast address", "r") +
            note(98, 108, "host bits all 0", "", "middle", 11) + note(360, 108, "router .1, laptop .37, till .20", "", "middle", 11) + note(622, 108, "host bits all 1", "", "middle", 11),
        "2^8 = 256 addresses, minus the two ends = 254", "g");

        DIAGRAMS["d07-special"] = diagram("The First Numbers Tell You the Kind of Address", 310, () => {
            let s = "";
            [["starts with 127 ?", "loopback: this machine", "p"], ["starts with 169.254 ?", "link-local: self-picked", "r"],
                ["10, 172.16–31 or 192.168 ?", "private: inside only", "a"]].forEach(([q, a, k], i) => {
                const y = 14 + i * 62;
                s += card(60, y, 250, 36, q, "b") + arr(312, y + 18, 418, y + 18, k) + tag(364, y + 18, "yes", k) + card(422, y, 250, 36, a, k);
                s += arr(185, y + 38, 185, y + 58, "s") + note(195, y + 52, "no", "", "start", 10.5);
            });
            return s + card(60, 200, 250, 36, "public (or other reserved)", "g");
        }, "Private and public are about where the address can travel", "g");
    }

    /* ---- 8. Subnetting with CIDR */
    {
        DIAGRAMS["d08-slash"] = diagram("A /26 Keeps 26 Bits for the Network", 250, () =>
            bitrow(44, 14, "192.168.30.70", 26) +
            panel(44, 76, 306, 108, "NETWORK: 26 BITS", "a") + mid(197, 132, "192.168.30.64/26", "a", 16) + mid(197, 160, "host bits set to 0", "", 11) +
            panel(370, 76, 306, 108, "HOST: 6 BITS", "b") + mid(523, 132, "000110 = 6", "b", 16) + mid(523, 160, "64 + 6 = 70", "", 11),
            "Network part picks the block, host part picks the seat in it", "a");

        DIAGRAMS["d08-split"] = diagram("The /24 Is Cut Into Four Blocks of 64", 230, () => {
            const b = [["0 to 63", "b"], ["64 to 127", "a"], ["128 to 191", "b"], ["192 to 255", "b"]];
            return b.map(([t, k], i) => card2(20 + i * 171, 60, 167, 56, `.${i * 64}/26`, t, k)).join("") +
                note(20, 40, "192.168.30.0/24", "", "start", 12) +
                arr(222, 150, 222, 120, "a") + mid(222, 164, ".70 is in this block", "a", 12);
        }, "Every block starts on a multiple of 64", "a");

        DIAGRAMS["d08-halving"] = diagram("Each Extra Bit Halves the Block", 270, () =>
            card2(20, 16, 680, 46, "192.168.30.0/24", "256 addresses", "b") +
            card2(20, 84, 336, 46, ".0/25", "128 addresses", "p") + card2(364, 84, 336, 46, ".128/25", "128 addresses", "p") +
            [0, 64, 128, 192].map((n, i) => card2(20 + i * 172, 152, 164, 46, `.${n}/26`, "64 addresses", "g")).join("") +
            seg(188, 66, 188, 80, "s") + seg(532, 66, 532, 80, "s") + seg(102, 134, 102, 148, "s") + seg(274, 134, 274, 148, "s") + seg(446, 134, 446, 148, "s") + seg(618, 134, 618, 148, "s"),
            "Borrow 1 bit: 2 blocks. Borrow 2 bits: 4 blocks", "p");

        DIAGRAMS["d08-small"] = diagram("A Two-Ended Link Needs Only Two Addresses", 270, () =>
            panel(14, 12, 224, 196, "/30", "s") + card(34, 52, 184, 28, ".0 network", "s") + card(34, 84, 184, 28, ".1 NorthLine end", "g") + card(34, 116, 184, 28, ".2 far end", "g") + card(34, 148, 184, 28, ".3 broadcast", "s") + mid(126, 196, "192.0.2.0/30", "", 11) +
            panel(248, 12, 224, 196, "/31", "g") + card(268, 84, 184, 28, ".6 pc-a", "g") + card(268, 116, 184, 28, ".7 pc-b", "g") + mid(360, 196, "192.0.2.6/31", "", 11) +
            panel(482, 12, 224, 196, "/32", "p") + card(502, 100, 184, 28, ".6 this host only", "p") + mid(594, 196, "192.0.2.6/32", "", 11),
            "/30 spends 4 addresses, /31 spends 2, /32 is one host", "g");

        DIAGRAMS["d08-summary"] = diagram("Four Neighbouring /24 Blocks Become One /22", 250, () =>
            [0, 1, 2, 3].map((n) => card2(20 + n * 172, 20, 164, 50, `10.20.${n}.0/24`, `third: 000000${(n >> 1) & 1}${n & 1}`, "b") + arr(102 + n * 172, 74, 102 + n * 172, 108, "a")).join("") +
            card2(20, 112, 680, 54, "10.20.0.0/22", "shared third-octet bits: 000000", "g") +
            mid(360, 184, "10.20.0.0 to 10.20.3.255", "", 12),
            "Same leading bits, no gaps, power-of-two count: one route", "g");
    }

    /* ---- 9. ARP and the Default Gateway */
    {
        DIAGRAMS["d09-local-or-remote"] = diagram("The Mask Picks Whom to Ask For", 290, () =>
            card2(230, 14, 260, 46, "Destination address", "laptop is 192.168.10.37/24", "b") +
            arr(360, 62, 360, 78, "p") +
            card2(230, 82, 260, 46, "First 24 bits equal?", "compare with 192.168.10", "p") +
            arr(286, 130, 178, 168, "g") + arr(434, 130, 542, 168, "a") +
            tag(208, 146, "yes: local", "g") + tag(516, 146, "no: remote", "a") +
            card2(40, 172, 270, 46, "ARP for the destination", "till: who has 192.168.10.20?", "g") +
            card2(410, 172, 270, 46, "ARP for the gateway", "website: who has 192.168.10.1?", "a"),
        "A computer only ever asks for addresses on its own network", "g");

        DIAGRAMS["d09-arp-exchange"] = diagram("One Broadcast Question, One Private Answer", 320, () =>
            seq([["Laptop .37", "b"], ["Other device", "s"], ["Till .20", "g"]], [
                [0, 1, "who has .20?", "a", { dash: true }],
                [0, 2, "who has .20? (broadcast)", "a"],
                ["note", 1, "not mine: drop", "s"],
                [2, 0, ".20 is at ..53:20", "g"],
                [0, 2, "ping, to ..53:20", "b"],
            ]), "Everyone hears the question, only the owner of the address answers", "a");

        DIAGRAMS["d09-arp-packet"] = diagram("An ARP Message Holds Two Address Pairs", 300, () =>
            fields([
                [["Hardware type: 1", 16, "s"], ["Protocol: 0x0800", 16, "s"]],
                [["MAC size: 6", 8, "s"], ["IP size: 4", 8, "s"], ["Operation: 1 or 2", 16, "p"]],
                [["Sender MAC (first 4 bytes)", 32, "b"]],
                [["Sender MAC (last 2)", 16, "b"], ["Sender IP (first 2)", 16, "g"]],
                [["Sender IP (last 2)", 16, "g"], ["Target MAC (first 2)", 16, "a"]],
                [["Target MAC (last 4 bytes)", 32, "a"]],
                [["Target IP", 32, "g"]],
            ], 18, 8, 684, { h: 28 }), "28 bytes. In a request the target MAC is the unknown part", "b");

        DIAGRAMS["d09-neigh-states"] = diagram("An Entry Is Checked Only When You Use It Again", 290, () =>
            card(16, 30, 140, 40, "INCOMPLETE", "a") + arr(158, 50, 230, 50, "g") + tag(194, 36, "reply", "g") +
            card(234, 30, 140, 40, "REACHABLE", "g") + arr(376, 50, 540, 50, "s") + tag(458, 36, "15–45 s quiet", "s") +
            card(544, 30, 140, 40, "STALE", "b") + arr(614, 72, 614, 148, "a") + tag(614, 110, "used again", "a") +
            card(544, 152, 140, 40, "DELAY", "a") + arr(540, 172, 378, 172, "a") + tag(459, 158, "5 s, no sign", "a") +
            card(234, 152, 140, 40, "PROBE", "p") + arr(304, 150, 304, 74, "g") + tag(304, 112, "reply", "g") +
            arr(230, 172, 160, 172, "r") + tag(196, 158, "silence", "r") +
            card(16, 152, 140, 40, "FAILED", "r") + arr(86, 72, 86, 148, "r") + tag(86, 110, "3 tries", "r") +
            note(360, 216, "a confirmation during DELAY (a TCP ACK, for example) leads straight back to REACHABLE", "", "middle"),
        "STALE is normal: the old MAC is used while Linux checks it", "b");

        DIAGRAMS["d09-hop-by-hop"] = diagram("New MAC Addresses per Link, Same Destination IP", 280, () =>
            topo({
                pc: [70, 50, "Laptop", "b", ".10.37", "host"],
                r1: [260, 50, "Shop", "a", "NAT", "router"],
                r2: [450, 50, "ISP x2", "a", "two routers", "router"],
                web: [640, 50, "Web", "g", ".113.10", "server"],
            }, [["pc", "r1", "link 1", "b"], ["r1", "r2", "link 2", "b"], ["r2", "web", "last link", "b"]]) +
            table(30, 110, [["Captured on", 130], ["MAC from → to", 150], ["IP from", 150], ["IP to", 150], ["TTL", 70]], [
                ["link 1", "..37 → ..01", "192.168.10.37", "203.0.113.10", "64"],
                ["link 2", "..07 → ..a1", "198.51.100.7", "203.0.113.10", "63"],
                ["last link", "..b2 → ..10", "198.51.100.7", "203.0.113.10", "61"],
            ], { hl: { "0,1": "a", "1,1": "a", "2,1": "a", "0,3": "g", "1,3": "g", "2,3": "g" } }),
        "The source IP changes only because of NAT at the shop router", "a");
    }

    /* ---- 10. Routers and Routing Tables */
    {
        DIAGRAMS["d10-three-routers"] = diagram("Three Routers Join Four Networks", 220, () =>
            topo({
                laptop: [70, 70, "Laptop", "b", "192.168.10.37", "host"],
                shop: [216, 70, "Shop", "a", "192.168.10.1", "router"],
                isp: [360, 70, "ISP", "a", "198.51.100.1", "router"],
                core: [504, 70, "Core", "a", "192.0.2.2", "router"],
                web: [648, 70, "Web", "g", "203.0.113.10", "server"],
            }, [["laptop", "shop", "", "a", { arrow: true }], ["shop", "isp", "", "a", { arrow: true }], ["isp", "core", "", "a", { arrow: true }], ["core", "web", "", "g", { arrow: true }]]) +
            note(143, 132, "staff LAN", "b", "middle") + note(288, 132, "shop line", "", "middle") + note(432, 132, "core link", "", "middle") + note(576, 132, "hosting LAN", "g", "middle"),
        "Each router knows only the next step, not the whole road", "a");

        DIAGRAMS["d10-read-line"] = diagram("Each Word of a Route Answers One Question", 200, () =>
            card2(18, 20, 196, 50, "192.168.10.0/24", "which addresses?", "a") +
            card2(226, 20, 108, 50, "dev eth0", "which exit?", "b") +
            card2(346, 20, 132, 50, "proto kernel", "who added it?", "p") +
            card2(490, 20, 212, 50, "src 192.168.10.37", "which source address?", "g") +
            card2(18, 86, 316, 50, "default via 192.168.10.1", "all other addresses, through this next hop", "a") +
            card2(346, 86, 356, 50, "scope link", "directly on this cable: no router needed", "s"),
        "No via means deliver directly; via means hand it to a router", "a");

        DIAGRAMS["d10-longest"] = diagram("The Longest Matching Prefix Wins", 250, () =>
            panel(14, 12, 336, 176, "TO 203.0.113.10", "g") +
            card(34, 52, 296, 30, "/28  via router  ← wins", "g") + card(34, 90, 296, 30, "/24  blackhole  (matches)", "s") + card(34, 128, 296, 30, "default  (matches)", "s") +
            panel(370, 12, 336, 176, "TO 203.0.113.20", "r") +
            card(390, 52, 296, 30, "/28  covers .0 to .15: no match", "s") + card(390, 90, 296, 30, "/24  blackhole  ← wins", "r") + card(390, 128, 296, 30, "default  (matches)", "s"),
        "Same table, two addresses: the most specific line that matches decides", "a");

        DIAGRAMS["d10-ttl"] = diagram("TTL Drops by One at Every Router", 220, () =>
            topo({
                laptop: [70, 80, "Laptop", "b", "sends", "host"],
                shop: [216, 80, "Shop", "a", "−1", "router"],
                isp: [360, 80, "ISP", "a", "−1", "router"],
                core: [504, 80, "Core", "a", "−1", "router"],
                web: [648, 80, "Web", "g", "receives", "server"],
            }, [["laptop", "shop", "", "a", { arrow: true }], ["shop", "isp", "", "a", { arrow: true }], ["isp", "core", "", "a", { arrow: true }], ["core", "web", "", "a", { arrow: true }]]) +
            pill(118, 20, 50, 22, "64", "b") + pill(263, 20, 50, 22, "63", "a") + pill(408, 20, 50, 22, "62", "a") + pill(551, 20, 50, 22, "61", "g"),
        "At zero the router discards the packet, so a loop cannot last for ever", "p");

        DIAGRAMS["d10-way-back"] = diagram("A Missing Return Route Looks Like Silence", 250, () =>
            seq([["Laptop", "b"], ["Core router", "a"], ["Web server", "g"]], [
                [0, 1, "echo request", "b"],
                [1, 2, "echo request", "b"],
                [2, 1, "echo reply", "g"],
                ["note", 1, "no route back", "r"],
            ], { x: 110, X: 610 }), "The request worked; the reply was dropped, and the laptop only sees a timeout", "r");
    }

    /* ---- 12. NAT and Private Addresses */
    {
        DIAGRAMS["d12-rewrite"] = diagram("Only the Private End of the Packet Is Rewritten", 270, () =>
            note(18, 24, "Going out: the source changes", "a", "start", 12) +
            card2(18, 34, 250, 52, "from 192.168.10.37:50000", "to 203.0.113.10:80", "b") + arr(272, 60, 442, 60, "a") + tag(357, 52, "router", "a") +
            card2(446, 34, 256, 52, "from 198.51.100.7:50000", "to 203.0.113.10:80", "a") +
            note(18, 122, "Coming back: the destination changes", "g", "start", 12) +
            card2(446, 132, 256, 52, "from 203.0.113.10:80", "to 198.51.100.7:50000", "b") + arr(442, 158, 272, 158, "g") + tag(357, 150, "router", "g") +
            card2(18, 132, 250, 52, "from 203.0.113.10:80", "to 192.168.10.37:50000", "g") +
            note(360, 206, "the website's end, 203.0.113.10:80, is never touched", "", "middle", 11), "Out: rewrite the source. Back: rewrite the destination.", "g");

        DIAGRAMS["d12-table"] = diagram("Same Port Inside, Different Ports Outside", 250, () =>
            card2(18, 26, 180, 52, "Laptop .37", "port 50000", "b") + card2(18, 110, 180, 52, "Till .20", "port 50000", "b") +
            card(290, 56, 130, 76, "Shop router", "a") +
            arr(202, 52, 286, 80, "b") + arr(202, 136, 286, 108, "b") +
            arr(424, 80, 508, 52, "g") + arr(424, 108, 508, 136, "p") +
            card2(512, 26, 190, 52, "198.51.100.7", "port 50000 (kept)", "g") + card2(512, 110, 190, 52, "198.51.100.7", "port 15799 (new)", "p") +
            note(360, 184, "both go to 203.0.113.10 port 80", "", "middle", 11), "A port is changed only when keeping it would make two replies look alike", "p");

        DIAGRAMS["d12-inbound"] = diagram("A Packet Gets In Only When the Table Has a Line", 250, () =>
            panel(14, 12, 336, 176, "REPLY", "g") + card(34, 54, 130, 34, "from website", "b") + arr(168, 71, 196, 71, "g") + card(200, 54, 130, 34, "line found", "g") +
            arr(265, 92, 265, 130, "g") + card(200, 134, 130, 34, "to the laptop", "g") +
            panel(370, 12, 336, 176, "NEW CALL FROM OUTSIDE", "r") + card(390, 54, 130, 34, "to port 8000", "b") + arr(524, 71, 552, 71, "r") + card(556, 54, 130, 34, "no line", "r") +
            arr(621, 92, 621, 130, "r") + card(556, 134, 130, 34, "dropped", "r"), "Whoever speaks first from inside opens the way for the answers", "a");

        DIAGRAMS["d12-forward"] = diagram("A Fixed Rule Sends Port 8000 to One Laptop", 312, () =>
            seq([["Caller", "b"], ["Router", "a"], ["Laptop", "g"]], [
                [0, 1, "to 198.51.100.7:8000", "b"],
                ["note", 1, "rule: 8000 goes to .37", "p"],
                [1, 2, "to 192.168.10.37:8000", "a"],
                [2, 1, "from 192.168.10.37:8000", "g"],
                [1, 0, "from 198.51.100.7:8000", "g"],
                ["gap", "the caller never sees the private address"],
            ], { x: 110, X: 610 }), "The destination is rewritten on the way in; the reply gets the public address back", "a");

        DIAGRAMS["d12-cgnat"] = diagram("With Carrier-Grade NAT, Two Routers Translate", 220, () =>
            card2(14, 40, 140, 56, "Dora's phone", "private address", "b") + arr(158, 68, 190, 68, "a") +
            card2(194, 40, 150, 56, "Home router", "NAT number 1", "a") + arr(348, 68, 380, 68, "a") +
            card2(384, 40, 150, 56, "Provider NAT", "NAT number 2", "r") + arr(538, 68, 570, 68, "a") +
            card2(574, 40, 132, 56, "Website", "sees 192.0.2.77", "g") +
            note(363, 126, "between them: 100.72.14.9, from 100.64.0.0/10", "p", "middle", 12) + seg(363, 100, 363, 112, "p", "4 3"),
            "You can forward ports on your router, but not on the provider's", "r");
    }

    /* ---- 13. IPv6 Basics */
    {
        DIAGRAMS["d13-shorten"] = diagram("Two Rules Turn 39 Characters Into 13", 270, () =>
            note(18, 18, "full form, 39 characters", "", "start") + cells(["2001", "0db8", "000a", "0000", "0000", "0000", "0000", "0001"], 72, 26, 72, { k: "b" }) +
            note(18, 92, "rule 1: drop leading zeros", "", "start") + cells(["2001", "db8", "a", "0", "0", "0", "0", "1"], 72, 100, 72, { k: "b", hl: { 1: "a", 2: "a", 3: "a", 4: "a", 5: "a", 6: "a", 7: "a" } }) +
            note(18, 166, "rule 2: one run of zero groups becomes ::  (13 characters)", "", "start") + cells(["2001", "db8", "a", "::", "1"], 180, 174, 72, { k: "g", hl: { 3: "p" } }),
        "You can see 4 groups in 2001:db8:a::1, so :: stands for the other 4", "g");

        DIAGRAMS["d13-prefix"] = diagram("The Shop's Address Splits Into Three Parts", 220, () =>
            note(18, 20, "2001:db8:a:0:200:5eff:fe00:5337   (Asha's laptop)", "w", "start", 12.5) +
            packet([["site prefix", "56 bits: 2001:db8:a:00", "b", 1.2], ["network", "8 bits: 00", "a", 0.8], ["interface ID", "64 bits: 0200:5eff:fe00:5337", "g", 1.6]], 18, 40, 684) +
            note(18, 122, "first 64 bits = the LAN, 2001:db8:a::/64", "a", "start") + note(702, 122, "last 64 bits = one interface", "g", "end"),
        "A /56 site can number 256 networks, each a /64", "p");

        DIAGRAMS["d13-scopes"] = diagram("A Link-Local Address Stops at the Router", 250, () =>
            topo({
                pc: [90, 80, "Laptop", "b", "fe80::…:5337", "host"],
                r: [320, 80, "Router", "a", "fe80::…:5301", "router"],
                isp: [490, 80, "Internet", "s", "", "cloud"],
                web: [640, 80, "Web", "g", "2001:db8:10::10", "server"],
            }, [["pc", "r", "one link", "a"], ["r", "isp", "", "s"], ["isp", "web", "", "s"]]) +
            arr(90, 140, 312, 140, "a") + note(200, 158, "fe80:: reaches this far", "a", "middle") +
            arr(90, 176, 636, 176, "g") + note(470, 169, "global address goes all the way", "g", "middle"),
        "Routers never forward a packet with a link-local source or destination", "a");

        DIAGRAMS["d13-slaac"] = diagram("One Advertisement Gives the Laptop Its Address", 344, () =>
            seq([["Laptop", "b"], ["Router", "a"]], [
                ["note", 0, "makes fe80:: address, checks it", "p"],
                [0, 1, "Router Solicitation: any router?", "b"],
                [1, 0, "Advertisement: 2001:db8:a::/64", "a"],
                ["note", 0, "prefix + interface ID", "p"],
                ["note", 0, "checks it is not taken", "p"],
                ["note", 0, "default router = fe80::…:5301", "g"],
            ], { x: 170, X: 550, w: 150 }), "No server keeps a list: the laptop builds the address itself", "g");

        DIAGRAMS["d13-nat"] = diagram("IPv6 Keeps the Address and Relies on a Firewall", 270, () =>
            panel(14, 12, 336, 196, "IPv4 WITH NAT", "p") +
            card(34, 58, 296, 34, "from 192.168.10.37", "b") + arr(182, 94, 182, 112, "p") +
            card(34, 116, 296, 34, "router rewrites to 198.51.100.7", "p") + note(182, 180, "unasked packets find no table entry", "", "middle") +
            panel(370, 12, 336, 196, "IPv6, NO NAT", "g") +
            card(390, 58, 296, 34, "from 2001:db8:a:…:5337", "b") + arr(538, 94, 538, 112, "g") +
            card(390, 116, 296, 34, "firewall checks, source unchanged", "g") + note(538, 180, "unasked packets refused by a rule you set", "", "middle"),
        "No NAT does not mean open: the router still needs a stateful firewall", "g");
    }

    /* ---- 14. ICMP, Ping and Traceroute */
    {
        DIAGRAMS["d14-message"] = diagram("A Ping Is 84 Bytes: IP Header, ICMP Header, Data", 262, () =>
            packet([["IP header", "20 bytes", "s", 1.3], ["ICMP header", "8 bytes", "a", 1.2], ["data", "56 bytes", "b", 2]], 18, 14, 684) +
            note(18, 92, "Inside the 8-byte ICMP header of an echo message:", "", "start", 11.5) +
            fields([
                [["Type: 8 or 0", 8, "a"], ["Code: 0", 8, "a"], ["Checksum", 16, "s"]],
                [["Identifier: 64065", 16, "g"], ["Sequence: 1", 16, "g"]],
            ], 18, 104, 684),
        "Type 8 asks, type 0 answers. Identifier and sequence pair each reply with its request.");

        DIAGRAMS["d14-reply-ttl"] = diagram("The Reply Lost Three Steps of TTL on the Way Home", 186, () =>
            topo({
                web: [66, 62, "Web", "g", "sends TTL 64", "server"],
                core: [228, 62, "Core", "b", "192.0.2.2", "router"],
                isp: [368, 62, "ISP", "b", "198.51.100.1", "router"],
                gw: [508, 62, "Shop", "b", "192.168.10.1", "router"],
                pc: [652, 62, "Laptop", "a", "reads ttl=61", "host"],
            }, [
                ["web", "core", "64", "g", { arrow: true }],
                ["core", "isp", "63", "a", { arrow: true }],
                ["isp", "gw", "62", "a", { arrow: true }],
                ["gw", "pc", "61", "a", { arrow: true }],
            ]), "64 sent − 61 received = 3 routers, if the sender started at 64", "g");

        DIAGRAMS["d14-who-says-no"] = diagram("The \"From\" Address Tells You Who Complained", 270, () =>
            topo({
                pc: [70, 54, "Laptop", "b", "192.168.10.37", "host"],
                gw: [250, 54, "Shop", "b", "192.168.10.1", "router"],
                isp: [430, 54, "ISP", "b", "198.51.100.1", "router"],
                core: [620, 54, "Core", "b", "192.0.2.2", "router"],
            }, [["pc", "gw", "", "s"], ["gw", "isp", "", "s"], ["isp", "core", "", "s"]]) +
            card2(8, 122, 160, 56, "Host Unreachable", "LAN: no ARP reply", "r") +
            card2(180, 122, 160, 56, "Time exceeded", "TTL hit 0 here", "r") +
            card2(352, 122, 160, 56, "Net Unreachable", "no route from here", "r") +
            card2(528, 122, 180, 56, "Host Unreachable", "host did not answer", "r"),
        "Read the address first: it says how far your packet got", "a");

        DIAGRAMS["d14-probes"] = diagram("Each TTL Makes One More Router Speak", 384, () =>
            seq([["Laptop", "b"], ["Shop router", "s"], ["NorthLine", "s"], ["Core router", "s"], ["Web", "g"]], [
                [0, 1, "TTL 1", "a"],
                [1, 0, "time exceeded", "r"],
                [0, 2, "TTL 2", "a"],
                [2, 0, "time exceeded", "r"],
                [0, 3, "TTL 3", "a"],
                [3, 0, "time exceeded", "r"],
                [0, 4, "TTL 4", "a"],
                [4, 0, "port unreachable", "g"],
            ], { x: 70, X: 650, w: 112 }), "Time exceeded means keep going; port unreachable means arrived");

        DIAGRAMS["d14-stars"] = diagram("Where the Stars Are Changes What They Mean", 282, () =>
            panel(14, 12, 336, 206, "STARS, THEN ANSWERS", "g") +
            card(34, 58, 296, 30, "1  192.168.10.1  answers", "b") +
            card(34, 94, 296, 30, "2  * * *", "s") +
            card(34, 130, 296, 30, "3  192.0.2.2  answers", "g") +
            mid(182, 190, "packets pass hop 2: path works", "g", 11) +
            panel(370, 12, 336, 206, "STARS TO THE END", "r") +
            card(390, 58, 296, 30, "3  192.0.2.2  answers", "b") +
            card(390, 94, 296, 30, "4  *", "r") +
            card(390, 130, 296, 30, "5  *  and so on", "r") +
            mid(538, 190, "stopped or filtered: try -I or -T", "r", 11),
        "Judge a star by what comes after it", "a");
    }

    /* ---- 15. Ports and Sockets */
    {
        DIAGRAMS["d15-demux"] = diagram("The Port Number Picks the Program", 272, () =>
            card2(18, 74, 190, 54, "arriving packet", "to 203.0.113.10 : 443", "a") + arr(212, 101, 262, 101, "a") +
            panel(268, 12, 436, 196, "WEB SERVER 203.0.113.10", "b") +
            card2(288, 56, 130, 46, "operating system", "reads the port", "p") +
            arr(422, 70, 512, 68, "s") + arr(422, 82, 512, 114, "a") + arr(400, 106, 512, 164, "s") +
            card2(516, 48, 172, 40, "port 80", "nginx (HTTP)", "s") +
            card2(516, 100, 172, 40, "port 443 ← chosen", "nginx (HTTPS)", "a") +
            card2(516, 152, 172, 40, "port 5201", "iperf3", "s"),
        "The address finds the computer; the port finds the program", "g");

        DIAGRAMS["d15-ranges"] = diagram("Three Ranges, and Where Linux Takes Client Ports", 226, () =>
            note(18, 24, "IANA ranges", "b", "start", 11.5) +
            card2(18, 34, 190, 48, "System 0–1023", "well-known services", "g") +
            card2(214, 34, 318, 48, "User 1024–49151", "registered services", "b") +
            card2(538, 34, 166, 48, "Dynamic", "49152–65535", "p") +
            note(18, 116, "Linux default client ports (not to scale)", "a", "start", 11.5) +
            card(390, 126, 230, 34, "32768–60999 = 28,232 ports", "a") +
            seg(390, 84, 390, 124, "a", "4 4") + seg(620, 84, 620, 124, "a", "4 4"),
        "Linux client ports overlap the user range and the dynamic range", "a");

        DIAGRAMS["d15-five-tuple"] = diagram("One Server Port, Three Connections", 210, () =>
            table(30, 16, [["Protocol", 80], ["Client address", 150], ["Client port", 110], ["Server address", 150], ["Server port", 110]], [
                ["TCP", "198.51.100.7", "40998", "203.0.113.10", "80"],
                ["TCP", "198.51.100.7", "41004", "203.0.113.10", "80"],
                ["TCP", "198.51.100.7", "48860", "203.0.113.10", "80"],
            ], { hl: { "0,2": "a", "1,2": "a", "2,2": "a" }, title: "WHAT THE WEB SERVER SEES" }),
        "Only the client port differs, and that is enough to keep them apart", "g");

        DIAGRAMS["d15-listen-connected"] = diagram("The Listener Stays; Each Client Gets Its Own Socket", 268, () =>
            card2(24, 80, 204, 54, "listening socket", "port 80, any peer", "p") +
            arr(232, 92, 418, 40, "g") + arr(232, 107, 418, 107, "g") + arr(232, 122, 418, 174, "g") +
            tag(322, 66, "new client", "g") + tag(322, 107, "new client", "g") + tag(322, 148, "new client", "g") +
            card2(422, 16, 274, 48, "connected socket", "port 80 ↔ 198.51.100.7:40998", "g") +
            card2(422, 83, 274, 48, "connected socket", "port 80 ↔ 198.51.100.7:41004", "g") +
            card2(422, 150, 274, 48, "connected socket", "port 80 ↔ 198.51.100.7:48860", "g"),
        "Every connected socket keeps local port 80", "b");

        DIAGRAMS["d15-bind-address"] = diagram("The Listening Address Decides Who Can Connect", 262, () =>
            panel(14, 12, 340, 188, "LISTEN ON 127.0.0.1:8081", "r") +
            card(34, 58, 112, 34, "laptop", "b") + arr(150, 75, 214, 75, "r") + card2(218, 52, 118, 46, "203.0.113.10", "refused", "r") +
            card(34, 138, 112, 34, "server itself", "b") + arr(150, 155, 214, 155, "g") + card2(218, 132, 118, 46, "127.0.0.1", "accepted", "g") +
            panel(366, 12, 340, 188, "LISTEN ON 0.0.0.0:8081", "g") +
            card(386, 58, 112, 34, "laptop", "b") + arr(502, 75, 566, 75, "g") + card2(570, 52, 118, 46, "203.0.113.10", "accepted", "g") +
            card(386, 138, 112, 34, "server itself", "b") + arr(502, 155, 566, 155, "g") + card2(570, 132, 118, 46, "127.0.0.1", "accepted", "g"),
        "0.0.0.0 means every IPv4 address of the machine", "a");
    }

    /* ---- 16. UDP */
    {
        DIAGRAMS["d16-header"] = diagram("The Whole UDP Header Is Four Numbers", 220, () =>
            fields([
                [["Source port: 45611", 16, "b"], ["Destination port: 9999", 16, "a"]],
                [["Length: 22", 16, "p"], ["Checksum", 16, "g"]],
            ], 18, 12, 684) +
            packet([["UDP header", "8 bytes", "a"], ["data: 2 bikes ready", "14 bytes", "b", 2]], 18, 102, 684, { h: 30 }),
        "Length counts header and data: 8 + 14 = 22", "a");

        DIAGRAMS["d16-boundaries"] = diagram("UDP Keeps Your Message Edges and TCP Does Not", 250, () =>
            note(20, 37, "two writes", "", "start") + card(170, 16, 140, 34, "bike=2", "b") + card(340, 16, 140, 34, "&day=3", "p") + note(510, 37, "6 + 6 bytes", "", "start") +
            note(20, 101, "over UDP", "g", "start") + card(170, 80, 140, 34, "bike=2", "g") + card(340, 80, 140, 34, "&day=3", "g") + note(510, 101, "2 datagrams", "g", "start") +
            note(20, 165, "over TCP", "", "start") + card(170, 144, 310, 34, "bike=2&day=3", "s") + note(510, 165, "1 stream of 12", "", "start") +
            arr(240, 54, 240, 76, "g") + arr(410, 54, 410, 76, "g"),
        "With UDP one send is one datagram: it arrives whole or not at all", "g");

        DIAGRAMS["d16-udp-vs-tcp"] = diagram("One Lookup: 2 Packets over UDP, 10 over TCP", 300, () =>
            panel(14, 12, 336, 224, "UDP: 2 PACKETS", "g") +
            card(34, 58, 90, 30, "Laptop", "b") + card(240, 58, 90, 30, "Server", "g") +
            arr(84, 108, 276, 126, "a") + tag(180, 112, "question, 66 B", "a") +
            arr(276, 150, 84, 168, "g") + tag(180, 154, "answer, 166 B", "g") +
            note(182, 214, "answer at 24 ms", "g", "middle") +
            panel(370, 12, 336, 224, "TCP: 10 PACKETS", "a") +
            card(390, 58, 90, 30, "Laptop", "b") + card(596, 58, 90, 30, "Server", "g") +
            arr(440, 102, 632, 112, "s") + tag(536, 102, "SYN", "") +
            arr(632, 124, 440, 134, "s") + tag(536, 124, "SYN, ACK", "") +
            arr(440, 146, 632, 156, "a") + tag(536, 146, "ACK + question", "a") +
            arr(632, 168, 440, 178, "g") + tag(536, 168, "ACK, then answer", "g") +
            note(538, 198, "then 4 more lines to close", "", "middle") +
            note(538, 216, "answer at 47 ms", "a", "middle"),
        "For one short question, the connection costs more than the message", "a");

        DIAGRAMS["d16-fragment"] = diagram("One Byte Too Many Makes Two Packets", 240, () =>
            note(20, 30, "one datagram: 8 + 1473 = 1481 bytes, but one packet holds 1480 after the IP header", "", "start") +
            packet([["UDP header", "8", "a"], ["data", "1473 bytes", "b", 4]], 18, 42, 684, { h: 30 }) +
            note(20, 112, "packet 1: 1500 bytes", "g", "start") +
            packet([["IP", "20", "s"], ["UDP header", "8", "a"], ["data", "1472 bytes", "b", 4]], 18, 120, 500, { h: 30 }) +
            note(544, 112, "packet 2: 21 bytes", "r", "start") +
            packet([["IP", "20", "s"], ["data", "1 byte", "r"]], 542, 120, 160, { h: 30 }),
        "Lose either packet and the whole datagram is lost", "r");

        DIAGRAMS["d16-answers"] = diagram("Three Things Can Come Back, and One Is Unclear", 230, () =>
            card(260, 14, 200, 36, "you send a datagram", "a") +
            arr(300, 54, 130, 92, "g") + arr(360, 54, 360, 92, "r") + arr(420, 54, 590, 92, "s") +
            card2(30, 96, 200, 46, "a reply", "open and working", "g") + card2(260, 96, 200, 46, "ICMP unreachable", "nothing listens", "r") + card2(490, 96, 200, 46, "nothing", "cannot tell", "s") +
            note(590, 162, "lost, filtered or ignored", "", "middle"),
        "Only a reply proves that a UDP service works", "g");
    }

    /* ---- 17. TCP: Reliable Connections */
    {
        DIAGRAMS["d17-byte-stream"] = diagram("TCP Keeps the Byte Order, Not Your Message Edges", 270, () =>
            note(20, 34, "writes", "", "start") + card(150, 16, 130, 34, "bike=2", "b") + card(330, 16, 130, 34, "&day=3", "p") + note(480, 37, "6 + 6 bytes", "", "start") +
            arr(215, 54, 290, 90, "s") + arr(395, 54, 320, 90, "s") +
            note(20, 112, "one stream", "", "start") + card(150, 94, 310, 34, "bike=2&day=3", "a") + note(480, 115, "12 bytes, in order", "", "start") +
            arr(250, 132, 232, 168, "s") + arr(400, 132, 410, 168, "s") +
            note(20, 190, "reads", "", "start") + card(150, 172, 200, 34, "bike=2&d", "g") + card(360, 172, 100, 34, "ay=3", "g") + note(480, 193, "8 + 4 bytes", "", "start"),
        "A program must mark where each message ends: TCP will not do it", "a");

        DIAGRAMS["d17-handshake"] = diagram("Three Segments Open a Connection", 290, () =>
            seq([["Client", "b"], ["Server", "g"]], [
                [0, 1, "SYN  seq x", "a", { time: "0 ms" }],
                [1, 0, "SYN, ACK  seq y  ack x+1", "a"],
                [0, 1, "ACK  ack y+1", "a", { time: "25 ms" }],
                [0, 1, "data  seq x+1", "b", { time: "25 ms" }],
                ["note", 1, "established", "g"],
            ], { x: 180, X: 560 }), "Each side sends its own starting number and gets it confirmed", "g");

        DIAGRAMS["d17-retransmit"] = diagram("A Lost Segment Is Sent Again", 260, () =>
            seq([["Laptop", "b"], ["Web server", "g"]], [
                [0, 1, "bytes 1:101", "b", { lost: true, time: "24 ms" }],
                ["note", 0, "no ACK comes", "p"],
                [0, 1, "bytes 1:101 again", "a", { time: "254 ms" }],
                [1, 0, "ACK 101", "g", { time: "278 ms" }],
            ], { x: 180, X: 560 }), "The sender keeps a copy until the ACK arrives", "a");

        DIAGRAMS["d17-window"] = diagram("The Window Slides as ACKs Arrive", 270, () => {
            const c = ["1-1000", "1001-", "2001-", "3001-", "4001-", "5001-"];
            const lab = ["1", "1001", "2001", "3001", "4001", "5001"];
            return note(20, 22, "window 4000: bytes 1001-5000 may be in flight (ACK 1001 seen)", "", "start") +
                cells(lab, 66, 32, 98, { hl: { 0: "g", 1: "a", 2: "a", 3: "a", 4: "a" } }) +
                note(115, 90, "confirmed", "g", "middle") + note(360, 90, "sent, not yet confirmed", "a", "middle") + note(605, 90, "must wait", "", "middle") +
                note(20, 122, "ACK 2001 arrives: the window moves one segment to the right", "", "start") +
                cells(lab, 66, 132, 98, { hl: { 0: "g", 1: "g", 2: "a", 3: "a", 4: "a", 5: "p" } }) +
                note(213, 190, "confirmed", "g", "middle") + note(605, 190, "may go now", "p", "middle");
        }, "Each box is 1000 bytes, labelled with its first byte", "a");

        DIAGRAMS["d17-failures"] = diagram("The Answer to Your SYN Names the Fault", 270, () =>
            card(270, 14, 180, 36, "you send SYN", "a") +
            arr(300, 54, 130, 92, "g") + arr(360, 54, 360, 92, "r") + arr(420, 54, 590, 92, "s") +
            card2(30, 96, 200, 46, "SYN, ACK back", "port open", "g") + card2(260, 96, 200, 46, "RST back", "refused", "r") + card2(490, 96, 200, 46, "nothing back", "timed out", "s") +
            note(130, 168, "a program listens", "g", "middle") + note(360, 168, "host answers, nothing", "", "middle") + note(360, 184, "listens (or rejected)", "", "middle") +
            note(590, 168, "dropped, host down,", "", "middle") + note(590, 184, "no route or too busy", "", "middle"),
        "Refused is an answer. Timed out is silence.", "p");
    }

    /* ---- 19. HTTP Basics */
    {
        DIAGRAMS["d19-url"] = diagram("A URL Has Parts With Different Jobs", 236, () =>
            [[18, 74, "https", "p", "scheme"], [96, 232, "www.lanterncycles.example", "b", "host"], [332, 56, ":443", "b", "port"], [392, 106, "/bikes.json", "a", "path"], [502, 106, "?type=city", "a", "query"], [612, 90, "#prices", "s", "fragment"]]
                .map(([x, w, t, k, under]) => card(x, 16, w, 40, t, k) + note(x + w / 2, 74, under, "", "middle", 11)).join("") +
            card2(18, 92, 320, 56, "Finds the server", "host and port", "b") + card2(352, 92, 236, 56, "Sent in the request", "path and query", "a") + card2(600, 92, 102, 56, "Stays here", "not sent", "s"),
        "Scheme picks the rules; the browser keeps the fragment to itself");

        DIAGRAMS["d19-messages"] = diagram("Request and Response Share One Shape", 290, () =>
            panel(14, 12, 338, 214, "REQUEST (laptop to server)", "a") +
            card(28, 52, 310, 32, "GET /bikes.json HTTP/1.1", "a") + card(28, 92, 310, 32, "Host: kiosk.lanterncycles.example", "b") +
            card(28, 132, 310, 32, "empty line", "s") + card(28, 172, 310, 32, "no body for this GET", "s") +
            panel(368, 12, 338, 214, "RESPONSE (server to laptop)", "g") +
            card(382, 52, 310, 32, "HTTP/1.1 200 OK", "g") + card(382, 92, 310, 32, "Content-Length: 274", "b") +
            card(382, 132, 310, 32, "empty line", "s") + card(382, 172, 310, 32, "body: 274 bytes of JSON", "p"),
        "Start line, headers, empty line, then the body if there is one");

        DIAGRAMS["d19-status"] = diagram("The First Digit Tells You Where to Look", 260, () =>
            card(260, 14, 200, 34, "status code", "b") +
            arr(300, 50, 98, 96, "g") + arr(340, 50, 272, 96, "a") + arr(390, 50, 448, 96, "r") + arr(420, 50, 622, 96, "r") +
            card2(18, 100, 160, 52, "2xx", "it worked", "g") + card2(192, 100, 160, 52, "3xx", "follow Location", "a") +
            card2(366, 100, 160, 52, "4xx", "check the request", "r") + card2(540, 100, 162, 52, "5xx", "check server side", "r") +
            note(98, 176, "200, 201, 204", "", "middle", 11) + note(272, 176, "301, 302, 304", "", "middle", 11) +
            note(446, 176, "401, 403, 404", "", "middle", 11) + note(621, 176, "500, 503, 504", "", "middle", 11),
        "1xx is interim: a final code still follows");

        DIAGRAMS["d19-cookie"] = diagram("A Cookie Carries Memory Inside Each Request", 280, () =>
            seq([["Laptop", "b"], ["Web server", "g"]], [
                [0, 1, "GET /login", "b"],
                [1, 0, "200, Set-Cookie: session=9f2c4e", "a"],
                ["note", 0, "stores the cookie", "p"],
                [0, 1, "GET /, Cookie: session=9f2c4e", "a"],
                [1, 0, "200, the page", "g"],
            ], { x: 130, X: 590 }), "The protocol forgets; the request reminds the server every time", "a");

        DIAGRAMS["d19-versions"] = diagram("Same Meaning, Different Carriers", 270, () =>
            card(180, 14, 360, 32, "methods, status codes, headers", "p") +
            arr(250, 48, 126, 68, "s") + arr(360, 48, 360, 68, "s") + arr(470, 48, 594, 68, "s") +
            layers(18, 72, 216, [["HTTP/1.1", "text", "a"], ["TLS", "if https", "s"], ["TCP", "", "b"], ["IP", "", "s"]]) +
            layers(252, 72, 216, [["HTTP/2", "binary", "a"], ["TLS", "", "s"], ["TCP", "", "b"], ["IP", "", "s"]]) +
            layers(486, 72, 216, [["HTTP/3", "binary", "a"], ["QUIC", "TLS inside", "g"], ["UDP", "", "b"], ["IP", "", "s"]]),
        "Changing the version changes the transport, not what a 404 means");
    }

    /* ---- 20. TLS and HTTPS Basics */
    {
        DIAGRAMS["d20-three-promises"] = diagram("The Same Booking, Without and With TLS", 270, () =>
            panel(14, 12, 336, 196, "PLAIN HTTP", "r") +
            card(34, 58, 90, 34, "Dora", "b") + card(240, 58, 90, 34, "Server", "b") + arr(126, 75, 236, 75, "r") + tag(181, 66, "readable", "r") +
            card(34, 112, 296, 30, "Privacy: anyone on the path reads it", "r") +
            card(34, 148, 296, 30, "Integrity: changes go unnoticed", "r") +
            card(34, 184, 296, 18, "Identity: anyone can answer", "r", 10) +
            panel(370, 12, 336, 196, "HTTPS (HTTP INSIDE TLS)", "g") +
            card(390, 58, 90, 34, "Dora", "b") + card(596, 58, 90, 34, "Server", "g") + arr(482, 75, 592, 75, "g") + tag(537, 66, "scrambled", "g") +
            card(390, 112, 296, 30, "Privacy: only the two ends can read", "g") +
            card(390, 148, 296, 30, "Integrity: a changed bit is detected", "g") +
            card(390, 184, 296, 18, "Identity: certificate proves the name", "g", 10),
        "Three promises: privacy, integrity and identity", "g");

        DIAGRAMS["d20-chain"] = diagram("Trust Flows From a Root You Already Have", 250, () =>
            panel(14, 12, 214, 176, "ON THE LAPTOP", "s") + card2(34, 70, 174, 50, "Lantern Lab Root CA", "in the trust store", "g") +
            panel(246, 12, 460, 176, "SENT BY THE SERVER", "b") + card2(266, 70, 190, 50, "Lantern Lab Issuing CA", "intermediate", "p") +
            card2(504, 70, 182, 50, "www certificate", "leaf: 1 Dec to 1 Mar", "a") +
            arr(210, 95, 262, 95, "g") + arr(458, 95, 500, 95, "p") +
                mid(476, 168, "each arrow means: signs", ""),
        "A missing link anywhere in the chain means the laptop cannot trust the leaf", "a");

        DIAGRAMS["d20-handshake"] = diagram("One Round Trip of TLS, Then the Request", 376, () =>
            seq([["Asha's laptop", "b"], ["Web server", "g"]], [
                [0, 1, "TCP SYN", "s", { time: "0 ms" }],
                [1, 0, "TCP SYN, ACK", "s", { time: "23 ms" }],
                [0, 1, "ClientHello: key shares, name", "a", { time: "26 ms" }],
                [1, 0, "ServerHello: key share", "a", { time: "50 ms" }],
                [1, 0, "certificate, proof, Finished (encrypted)", "p"],
                [0, 1, "Finished", "p", { time: "52 ms" }],
                [0, 1, "GET /bikes.json (encrypted)", "g"],
                [1, 0, "200 OK (encrypted)", "g", { time: "74 ms" }],
            ], { x: 130, X: 610 }), "TCP 1 round trip + TLS 1 + request 1: about 3 × 24 ms", "g");

        DIAGRAMS["d20-what-is-seen"] = diagram("HTTPS Hides the Content, Not the Conversation", 270, () =>
            panel(14, 12, 336, 198, "VISIBLE ON THE PATH", "r") +
            card(34, 56, 296, 30, "IP addresses and port 443", "r") + card(34, 94, 296, 30, "name in SNI: www.lanterncycles.example", "r") +
            card(34, 132, 296, 30, "the DNS lookup (if unencrypted)", "r") + card(34, 170, 296, 30, "packet sizes and times", "r") +
            panel(370, 12, 336, 198, "HIDDEN INSIDE TLS", "g") +
            card(390, 56, 296, 30, "path: /bikes.json", "g") + card(390, 94, 296, 30, "headers and cookies", "g") +
            card(390, 132, 296, 30, "request and reply bodies", "g") + card(390, 170, 296, 30, "status code", "g"),
        "Someone watching learns where you went, not what you said there", "a");

        DIAGRAMS["d20-error-checks"] = diagram("Four Checks, Four Different Errors", 310, () =>
            card(14, 40, 158, 44, "Chain to a root?", "b") + card(192, 40, 158, 44, "Signed by a CA?", "b") +
            card(370, 40, 158, 44, "Dates include now?", "b") + card(548, 40, 158, 44, "Name in the SAN?", "b") +
            arr(174, 62, 188, 62, "g") + arr(352, 62, 366, 62, "g") + arr(530, 62, 544, 62, "g") +
            mid(360, 24, "yes moves right, no stops the connection", "") +
            arr(93, 86, 93, 126, "r") + arr(271, 86, 271, 126, "r") + arr(449, 86, 449, 126, "r") + arr(627, 86, 627, 126, "r") +
            tag(93, 106, "no", "r") + tag(271, 106, "no", "r") + tag(449, 106, "no", "r") + tag(627, 106, "no", "r") +
            card2(14, 130, 158, 50, "local issuer", "intermediate or root", "r") + card2(192, 130, 158, 50, "self-signed", "no CA vouches", "r") +
            card2(370, 130, 158, 50, "expired / not yet", "server or your clock", "r") + card2(548, 130, 158, 50, "no name matches", "wrong name or site", "r") +
            card(214, 198, 292, 34, "all four pass: connection continues", "g"),
        "Read the exact error text: it tells you which check failed", "a");
    }

    /* ---- 21. Firewall Basics */
    {
        DIAGRAMS["d21-where"] = diagram("A Network Firewall Guards the Edge, a Host Firewall Guards One Machine", 270, () =>
            topo({
                net: [76, 70, "Internet", "s", "", "cloud"],
                fw: [260, 70, "Shop router", "r", "network firewall", "firewall"],
                sw: [430, 70, "Switch", "b", "no filtering", "switch"],
                lap: [620, 46, "Laptop", "g", "host firewall too", "host"],
                till: [620, 140, "Till", "b", "192.168.10.20", "host"],
            }, [["net", "fw", "", "s"], ["fw", "sw", "", "b"], ["sw", "lap", "", "g"], ["sw", "till", "", "b"]]) +
            note(260, 142, "filters what crosses the edge", "r", "middle", 11) +
            note(430, 190, "laptop ↔ till never reaches the router", "w", "middle", 11),
        "Traffic between two devices on one switch is filtered only by their own firewalls", "a");

        DIAGRAMS["d21-chains"] = diagram("Where a Packet Is Going Decides Which Rules Read It", 300, () =>
            panel(170, 12, 390, 228, "SHOP ROUTER", "s") +
            card(16, 66, 120, 36, "packet in", "b") + card(190, 66, 130, 36, "for whom?", "p") +
            card(400, 66, 140, 36, "forward chain", "a") + card(590, 66, 114, 36, "packet out", "b") +
            card(190, 152, 130, 36, "input chain", "b") + card(400, 152, 140, 36, "output chain", "p") +
            arr(140, 84, 186, 84, "b") + arr(324, 84, 396, 84, "a") + note(360, 74, "others", "a", "middle", 10.5) +
            arr(544, 84, 586, 84, "a") + arr(255, 106, 255, 148, "b") + note(265, 132, "the router", "b", "start", 10.5) +
            arr(540, 170, 640, 108, "p") + note(470, 214, "sent by the router itself", "p", "middle", 10.5) +
            note(255, 214, "to its own programs", "b", "middle", 10.5),
        "Rules in input do nothing for traffic that only passes through", "a");

        DIAGRAMS["d21-first-match"] = diagram("The First Matching Rule Decides and Later Rules Are Never Read", 300, () =>
            card(16, 40, 150, 40, "TCP to port 22", "a") + arr(170, 60, 216, 60, "a") +
            card(220, 14, 300, 32, "1. accept known connections", "b") + card(220, 70, 300, 32, "2. accept ports 80, 443", "b") +
            card(220, 126, 300, 32, "3. drop all from wan0", "r") + card(220, 182, 300, 32, "4. accept port 22", "s") +
            arr(370, 48, 370, 66, "a") + arr(370, 104, 370, 122, "a") +
            note(536, 34, "no match: go on", "", "start", 11) + note(536, 90, "no match: go on", "", "start", 11) +
            note(536, 146, "match: stop here", "r", "start", 11.5) + note(536, 202, "shadowed: never read", "", "start", 11.5),
        "A rule placed after a catch-all has no effect", "r");

        DIAGRAMS["d21-state"] = diagram("One Rule Lets the Laptop Start, and the State Entry Lets the Answer In", 312, () =>
            seq([["Laptop", "b"], ["Shop router", "r"], ["Web server", "g"]], [
                [0, 1, "SYN to port 443", "a"],
                ["note", 1, "rule: lan0 → wan0, note it", "p"],
                [1, 2, "SYN", "a"],
                [2, 1, "SYN-ACK", "g"],
                ["note", 1, "fits the entry: accept", "g"],
                [1, 0, "SYN-ACK", "g"],
            ], { x: 90, X: 630, w: 150 }), "You write rules for who may start; the state table covers the answers", "g");

        DIAGRAMS["d21-drop-reject"] = diagram("Silence Makes the Client Wait, an Error Ends the Attempt at Once", 270, () =>
            panel(12, 12, 228, 196, "drop", "r") + panel(246, 12, 228, 196, "reject", "a") + panel(480, 12, 228, 196, "reject with tcp reset", "p") +
            card(30, 56, 192, 28, "SYN", "b") + card(30, 92, 192, 28, "SYN again (1 s later)", "b") + card(30, 128, 192, 28, "SYN again", "b") +
            note(126, 180, "nothing returns: timed out", "r", "middle", 11) +
            card(264, 56, 192, 28, "SYN", "b") + card(264, 92, 192, 28, "← ICMP port unreachable", "a") +
            note(360, 180, "at once: refused", "a", "middle", 11) +
            card(498, 56, 192, 28, "SYN", "b") + card(498, 92, 192, 28, "← TCP RST", "p") +
            note(594, 180, "at once: refused", "p", "middle", 11),
        "The words on the client tell you whether anything answered", "a");
    }

    /* ---- 25. Ethernet in Depth */
    {
        DIAGRAMS["d25-wire"] = diagram("A Full Frame Costs 1538 Byte-Times to Send", 230, () =>
            packet([["Preamble", "7", "s"], ["SFD", "1", "s"], ["Header", "14", "b"], ["Payload", "1500", "g", 3], ["FCS", "4", "p"], ["Gap", "12", "s"]], 18, 34, 684, { h: 44 }) +
            seg(18, 116, 702, 116, "s") + mid(360, 134, "7 + 1 + 14 + 1500 + 4 + 12 = 1538", "b", 12) +
            mid(360, 154, "a capture shows header and payload: 1514 bytes", "", 10.5),
            "Payload share is 1500 ÷ 1538 = 97.5%");

        DIAGRAMS["d25-type-length"] = diagram("One Field, Two Meanings: the Value Decides", 260, () =>
            card(250, 14, 220, 40, "2 bytes after source", "a", 12) +
            arr(290, 58, 175, 100, "b") + tag(220, 80, "1500 or less", "b") +
            arr(430, 58, 545, 100, "g") + tag(500, 80, "1536 or more", "g") +
            card2(60, 104, 220, 46, "Length (802.3)", "0026 = 38 bytes", "b") + card2(440, 104, 220, 46, "EtherType", "0800 = IPv4", "g") +
            arr(170, 154, 170, 168, "b") + card(60, 172, 220, 28, "LLC header says what", "b", 11) +
            arr(550, 154, 550, 168, "g") + card(440, 172, 220, 28, "payload follows", "g", 11),
            "1501 to 1535 have no defined meaning");

        DIAGRAMS["d25-mismatch"] = diagram("Forcing One End Leaves the Other in Half Duplex", 232, () =>
            panel(14, 12, 336, 160, "BOTH AUTOMATIC", "g") +
            card2(30, 60, 120, 46, "End 1: auto", "100 full", "g") + arr(154, 74, 210, 74, "g") + arr(210, 94, 154, 94, "g") + card2(214, 60, 120, 46, "End 2: auto", "100 full", "g") +
            mid(182, 140, "both offer, both choose", "", 10.5) +
            panel(370, 12, 336, 160, "ONE END FORCED", "r") +
            card2(386, 60, 120, 46, "Forced", "100 full", "a") + arr(510, 83, 566, 83, "r", "5 4") + card2(570, 60, 120, 46, "Auto", "100 half", "r") +
            mid(538, 130, "no offer arrives: auto senses", "", 10.5) + mid(538, 146, "the speed, guesses half", "", 10.5),
            "Set both ends to automatic; the link light does not show a mismatch", "a");

        DIAGRAMS["d25-jumbo"] = diagram("One Port Left at 1500 Stops Every Jumbo Frame", 220, () =>
            topo({
                pc: [80, 70, "Laptop", "g", "mtu 9000", "host"],
                p2: [260, 70, "port2", "g", "mtu 9000", "switch"],
                p1: [440, 70, "port1", "g", "mtu 9000", "switch"],
                rt: [630, 70, "Router", "r", "lan0 mtu 1500", "router"],
            }, [
                ["pc", "p2", "9000 B", "a", { arrow: true }],
                ["p2", "p1", "9000 B", "a", { arrow: true }],
                ["p1", "rt", "dropped", "r", { arrow: true }],
            ]) + mid(350, 134, "port1 and port2 are inside one switch", "", 10.5),
            "A switch drops silently: every port on the path needs the same MTU", "r");

        DIAGRAMS["d25-mac-bits"] = diagram("Two Bits of the First Byte Say Group and Local", 250, () =>
            mid(360, 26, "address f2:9c:4a:11:7d:03, first byte f2", "", 12) +
            fields([[["1", 1, "s"], ["1", 1, "s"], ["1", 1, "s"], ["1", 1, "s"], ["0", 1, "s"], ["0", 1, "s"], ["1", 1, "a"], ["0", 1, "g"]]], 120, 42, 480, { bits: 8, ruler: false, h: 40 }) +
            arr(510, 132, 510, 88, "a") + card2(380, 136, 160, 46, "U/L = 1", "chosen locally", "a") +
            arr(622, 132, 576, 88, "g") + card2(552, 136, 156, 46, "I/G = 0", "one card", "g") +
            mid(190, 154, "highest bit on the left,", "", 10.5) + mid(190, 170, "lowest bit on the right", "", 10.5),
            "Second hex digit 2, 6, A or E: one card with a locally chosen address");
    }

    /* ---- 29. Wi-Fi in Depth */
    {
        DIAGRAMS["d29-turn"] = diagram("One Turn Costs Waiting Before and After the Data", 230, () => {
            const parts = [[20, 110, "other frame", "s", "channel busy"], [134, 92, "DIFS", "p", "34 µs"], [230, 118, "backoff", "a", "n × 9 µs"],
                [352, 170, "data frame", "b", "length ÷ rate"], [526, 76, "SIFS", "p", "16 µs"], [606, 94, "ACK", "g", "from receiver"]];
            return parts.map(([x, w, t, k, s]) => card2(x, 40, w, 52, t, s, k)).join("") +
                note(289, 116, "random, 0 to CW slots", "", "middle", 10.5) + note(564, 116, "shorter than DIFS", "", "middle", 10.5) +
                arr(20, 140, 696, 140, "s") + mid(358, 158, "time (5 GHz values; widths not to scale)", "", 10);
        }, "The ACK waits only SIFS, so nobody can slip in between", "g");

        DIAGRAMS["d29-rts"] = diagram("The CTS Silences the Station the Sender Cannot Hear", 312, () =>
            seq([["Laptop", "b"], ["Access point", "a"], ["Office PC", "s"]], [
                [0, 1, "RTS: I need this long", "a"],
                [1, 0, "CTS: go ahead", "g"],
                [1, 2, "same CTS heard", "p", { dash: true }],
                ["note", 2, "sets NAV, waits", "r"],
                [0, 1, "data", "b"],
                [1, 0, "ACK", "g"],
            ]), "The PC never hears the laptop, but it does hear the access point", "g");

        DIAGRAMS["d29-frame"] = diagram("A Frame to or From the Internet Uses Three Addresses", 236, () => {
            const row = (y, a1, a2, a3) => packet([["Control", "2 B", "s", 1.1], ["Duration", "2 B", "s", 1.1], [a1, "address 1: 6 B", "a", 1.8],
                [a2, "address 2: 6 B", "b", 1.8], [a3, "address 3: 6 B", "g", 1.8], ["rest", "body + FCS", "s", 1.2]], 18, y, 684, { h: 32 });
            return note(18, 22, "laptop → AP (To DS)", "", "start", 11) + row(30, "BSSID", "laptop", "router") +
                note(18, 108, "AP → laptop (From DS)", "", "start", 11) + row(116, "laptop", "BSSID", "router");
        }, "Address 1 receives on air, address 2 sends on air, address 3 is the far end", "b");

        DIAGRAMS["d29-ofdma"] = diagram("OFDMA Lets Small Frames Share One Turn", 280, () => {
            let s = panel(14, 12, 336, 202, "ONE DEVICE PER TURN", "r") + panel(370, 12, 336, 202, "OFDMA: ONE SCHEDULED TURN", "g");
            ["till", "phone", "laptop", "camera"].forEach((n, i) => {
                s += card(30, 52 + i * 38, 100, 30, "wait", "s") + card(138, 52 + i * 38, 96 + 0, 30, n, "b");
                s += card(480, 52 + i * 38, 206, 30, n + " (own unit)", "g");
            });
            return s + card(390, 52, 80, 144, "wait once", "s") + note(292, 122, "4 waits", "r", "middle", 11.5);
        }, "Vertical in the right box = slices of the channel width, used at the same time", "g");

        DIAGRAMS["d29-rates"] = diagram("The Same Channel Runs 13 Times Faster Up Close", 260, () =>
            hbars(30, 24, 660, [["MCS 9 (256-QAM)", 433.3, "g", "433.3 Mbps"], ["MCS 7 (64-QAM)", 325, "g", "325 Mbps"], ["MCS 4 (16-QAM)", 195, "b", "195 Mbps"],
                ["MCS 3 (16-QAM)", 130, "b", "130 Mbps"], ["MCS 1 (QPSK)", 65, "a", "65 Mbps"], ["MCS 0 (BPSK)", 32.5, "r", "32.5 Mbps"]], { h: 22, gap: 9, labelW: 140, textW: 90 }),
        "Wi-Fi 5, one stream, 80 MHz, short guard interval: weaker link, lower MCS", "p");
    }

    /* ---- 30. Wi-Fi Security and Roaming */
    {
        DIAGRAMS["d30-four-way"] = diagram("Four Messages Build the Same Key on Both Sides", 344, () =>
            seq([["Laptop", "b"], ["Access point", "a"]], [
                ["note", 0, "has the PMK", "s"],
                [1, 0, "1: ANonce", "b"],
                ["note", 0, "computes PTK", "p"],
                [0, 1, "2: SNonce + MIC", "a"],
                ["note", 1, "PTK, checks MIC", "p"],
                [1, 0, "3: group key + MIC", "a"],
                [0, 1, "4: confirm", "g"],
            ], { x: 150, X: 570 }), "Only nonces, addresses and check values cross the air, never the passphrase", "g");

        DIAGRAMS["d30-transition"] = diagram("One Old Device Keeps Offline Guessing Possible", 270, () =>
            card(260, 14, 200, 38, "one passphrase", "p") +
            arr(300, 56, 190, 86, "s") + arr(420, 56, 530, 86, "s") +
            panel(14, 90, 336, 116, "OLD TABLET JOINS WITH WPA2", "r") + card(34, 140, 130, 38, "recorded", "b") + arr(168, 159, 196, 159, "r") + card(200, 140, 132, 38, "guess at home", "r") +
            panel(370, 90, 336, 116, "LAPTOP JOINS WITH SAE", "g") + card(390, 140, 130, 38, "recorded", "b") + arr(524, 159, 552, 159, "g") + card(556, 140, 132, 38, "no offline test", "g"),
        "Transition mode is a bridge for old devices: plan its end", "a");

        DIAGRAMS["d30-enterprise"] = diagram("The Access Point Relays, the RADIUS Server Decides", 250, () =>
            topo({
                sup: [100, 80, "Laptop", "b", "supplicant", "host"],
                ap: [360, 80, "AP", "a", "authenticator", "ap"],
                rad: [620, 80, "RADIUS", "g", "192.168.10.5", "server"],
            }, [
                ["sup", "ap", "EAPOL (radio)", "a", { dash: true }],
                ["ap", "rad", "UDP 1812", "g"],
            ]) + card(60, 140, 260, 38, "EAP runs from laptop to server", "p") + card(400, 140, 260, 38, "Access-Accept opens the port", "g"),
        "Each user has their own credential, so one can be removed alone", "g");

        DIAGRAMS["d30-isolation"] = diagram("Only the AP Can Separate Two Guests", 290, () =>
            panel(14, 12, 336, 218, "NO ISOLATION", "r") + card(34, 60, 100, 36, "Dora .100", "b") + card(230, 60, 100, 36, "Guest .101", "b") +
            card(132, 134, 100, 36, "AP", "a") + arr(96, 98, 150, 130, "r") + arr(216, 130, 270, 100, "r") + mid(182, 194, "frame passes guest to guest", "r", 11) + mid(182, 212, "router not involved", "", 10.5) +
            panel(370, 12, 336, 218, "CLIENT ISOLATION", "g") + card(390, 60, 100, 36, "Dora .100", "b") + card(586, 60, 100, 36, "Guest .101", "s") +
            card(488, 134, 100, 36, "AP", "g") + arr(452, 98, 506, 130, "r") + mid(538, 194, "AP drops it", "g", 11) + mid(538, 212, "only the uplink is open", "", 10.5),
        "A router rule cannot block what never reaches the router", "a");

        DIAGRAMS["d30-roam"] = diagram("802.11r Removes the Repeated Sign-In From a Move", 240, () => {
            const step = (x, y, w, t, k) => card(x, y, w, 36, t, k);
            return note(16, 30, "Without 802.11r (Enterprise)", "r", "start", 12) +
                step(16, 40, 104, "scan", "s") + step(132, 40, 104, "authenticate", "b") + step(248, 40, 104, "reassociate", "b") + step(364, 40, 160, "802.1X sign-in", "r") + step(536, 40, 168, "4-way handshake", "r") +
                note(16, 108, "With 802.11r", "g", "start", 12) +
                step(16, 118, 104, "scan", "s") + step(132, 118, 160, "auth + new keys", "g") + step(304, 118, 170, "reassoc + keys", "g") + step(486, 118, 100, "data", "a") +
                note(16, 176, "802.11k shortens the scan. 802.11v suggests where to go.", "", "start", 11);
        }, "Four messages replace a full sign-in; the client still picks the moment", "g");
    }

    /* ---- 33. Address Planning: VLSM, Aggregation and Special Ranges */
    {
        DIAGRAMS["d33-vlsm"] = diagram("Largest First Leaves No Gaps in the Workshop /24", 250, () => {
            const X = (a) => 20 + a * 2.65625;
            const part = (a, n, k, label) => box(X(a), 40, n * 2.65625 - 2, 48, k, 4) + (label ? mid(X(a + n / 2), 68, label, k, 11.5) : "");
            return note(20, 28, "192.168.30.0/24", "", "start", 12) + part(0, 64, "a", "/26 bench") + part(64, 32, "g", "/27 office") + part(96, 32, "g", "/27 guests") +
                part(128, 8, "p", "") + part(136, 4, "b", "") + part(140, 116, "s", "free: 116") +
                note(X(0), 104, ".0", "", "start") + note(X(64), 104, ".64", "") + note(X(96), 104, ".96", "") + note(X(128), 104, ".128", "") + note(700, 104, ".255", "", "end") +
                arr(X(132), 150, X(132), 94, "p") + mid(X(132) - 60, 140, "/29 test rigs", "p", 11.5) + arr(X(138), 166, X(138), 94, "b") + mid(X(138) + 34, 180, "/30 router link", "b", 11.5);
        }, "Each block starts on a multiple of its own size", "g");

        DIAGRAMS["d33-bits"] = diagram("Count the Shared Leading Bits to Find the Summary", 270, () =>
            table(150, 14, [["Block", 190], ["Third octet in bits", 230]], [
                ["192.168.16.0/24", "00010 000"], ["192.168.17.0/24", "00010 001"], ["...", "00010 ..."], ["192.168.23.0/24", "00010 111"],
            ], { rowH: 26 }) +
            pill(150, 164, 420, 28, "shared: 8 + 8 + 5 = 21 bits  →  192.168.16.0/21", "g"),
            "Three bits differ, so the summary holds 2 × 2 × 2 = 8 blocks", "g");

        DIAGRAMS["d33-discard"] = diagram("Without a Discard Route a Summary Can Loop", 260, () =>
            panel(14, 12, 336, 190, "DEFAULT ROUTE ONLY", "r") + card(34, 76, 100, 40, "up", "b") + card(230, 76, 100, 40, "site", "b") +
            curve("M 130 72 Q 182 40 232 72", "r") + curve("M 232 120 Q 182 154 132 120", "r") + mid(182, 44, "/16", "r", 11) + mid(182, 156, "default", "r", 11) + mid(182, 184, "10.20.9.9 bounces until TTL 0", "r", 11) +
            panel(370, 12, 336, 190, "PLUS UNREACHABLE /16", "g") + card(390, 76, 100, 40, "up", "b") + card(586, 76, 100, 40, "site", "g") +
            arr(494, 96, 582, 96, "g") + mid(538, 86, "/16", "g", 11) + mid(636, 140, "refuses here", "g", 11) + mid(538, 184, "the used /24 still wins", "g", 11),
            "Discard what the summary covers and no longer route matches", "a");

        DIAGRAMS["d33-space"] = diagram("Special Blocks Along the First Octet", 260, () => {
            const X = (a) => 20 + a * 2.65625;
            const part = (a, n, k) => box(X(a), 70, Math.max(n * 2.65625 - 1, 5), 40, k, 1);
            const up = (a, y, text, k, anchor) => seg(X(a + 0.5), y + 4, X(a + 0.5), 68, k) + note(X(a + 0.5), y, text, k, anchor || "middle", 11);
            const down = (a, y, text, k, anchor) => seg(X(a + 0.5), 112, X(a + 0.5), y - 12, k) + note(X(a + 0.5), y, text, k, anchor || "middle", 11);
            return box(20, 70, 680, 40, "b", 2) + part(0, 1, "r") + part(10, 1, "g") + part(100, 1, "p") + part(127, 1, "r") + part(169, 1, "a") + part(172, 1, "g") + part(192, 1, "g") + part(203, 1, "a") + part(224, 16, "p") + part(240, 16, "s") +
                mid(X(232), 94, "224/4", "p", 11) + mid(X(248), 94, "240/4", "s", 11) +
                up(0, 54, "0/8", "r", "start") + up(10, 30, "10/8 private", "g", "start") + up(100, 54, "100.64/10 shared", "p") + up(127, 30, "127/8 loopback", "r") + up(172, 54, "172.16/12 private", "g") + up(232, 30, "multicast", "p") + up(248, 54, "reserved", "s") +
                down(169, 136, "169.254/16 link-local", "a", "end") + down(192, 160, "192.168/16 private", "g") + down(203, 136, "203.0.113/24 docs", "a", "start") +
                note(20, 190, "Widths show first octets: a part of an octet is drawn as a whole one", "", "start", 10.5);
        }, "Blue is ordinary public space: everything else has its own rules", "b");

        DIAGRAMS["d33-plan"] = diagram("One Block per Site Makes One Route per Site", 250, () =>
            card(270, 12, 180, 34, "10.0.0.0/8", "b") +
            [["Harbour Street", "10.31.0.0/16", "a"], ["Mill Lane", "10.32.0.0/16", "a"], ["Next site", "10.33.0.0/16", "s"], ["Hosting", "10.20.0.0/16", "g"]].map(([t, s, k], i) => seg(360, 48, 96 + i * 176, 76, "s") + card2(20 + i * 176, 78, 152, 46, t, s, k)).join("") +
            seg(96, 126, 96, 140, "s") + card(20, 142, 152, 24, ".10 staff", "a") + card(20, 168, 152, 24, ".20 guests, .50 tills", "a") +
            seg(272, 126, 272, 140, "s") + card(196, 142, 152, 24, ".10 staff", "a") +
            seg(624, 126, 624, 140, "s") + card(548, 142, 152, 24, ".1 web, .2 database", "g"),
            "Proposal: second number = site, third number = purpose", "g");
    }

    /* ---- 37. IPv6 Addressing and Header in Depth */
    {
        DIAGRAMS["d37-header"] = diagram("The IPv6 Header Is Always 40 Bytes", 268, () =>
            fields([
                [["Version", 4, "a"], ["Traffic class", 8, "p"], ["Flow label (20 bits)", 20, "p"]],
                [["Payload length (16)", 16, "b"], ["Next header (8)", 8, "a"], ["Hop limit (8)", 8, "r"]],
                [["Source address: 128 bits = 16 bytes", 32, "g"]],
                [["Destination address: 128 bits = 16 bytes", 32, "g"]],
            ], 18, 12, 684, { h: 34 }) +
            mid(360, 180, "4 + 4 bytes of control fields, then 16 + 16 bytes of addresses", "", 11.5),
        "No checksum, no options, no fragment fields: a router reads one fixed shape", "g");

        DIAGRAMS["d37-chain"] = diagram("Each Header Names the Next One", 222, () => {
            const h = (x, w, title, len, nxt, k) => card2(x, 40, w, 54, title, len, k) + pill(x + 8, 104, w - 16, 22, nxt, "a");
            return h(18, 140, "IPv6", "40 bytes", "next = 0", "b") + arr(160, 67, 190, 67, "a") +
                h(194, 140, "Hop-by-Hop", "8 bytes", "next = 44", "p") + arr(336, 67, 366, 67, "a") +
                h(370, 140, "Fragment", "8 bytes", "next = 17", "p") + arr(512, 67, 542, 67, "a") +
                card2(546, 40, 156, 54, "UDP + data", "upper layer", "g") + pill(554, 104, 140, 22, "17 = UDP", "g") +
                mid(360, 146, "The Next Header value of one box tells you how to read the box after it", "", 11.5);
        }, "A filter that reads only the first Next Header sees 0 here, not UDP", "a");

        DIAGRAMS["d37-frag"] = diagram("The Source Cuts 2008 Bytes Into Two Fragments", 278, () =>
            note(18, 22, "Before: one datagram of 2008 bytes (8 UDP header + 2000 data)", "", "start", 11.5) +
            packet([["UDP header + data", "2008 bytes: too big for MTU 1500", "r"]], 18, 32, 684) +
            arr(230, 90, 230, 112, "p") + arr(560, 90, 560, 112, "p") +
            note(18, 130, "Fragment 1: offset 0, M = 1", "", "start", 11.5) +
            packet([["IPv6", "40", "b", 1], ["Frag", "8", "p", 0.8], ["first part", "1448 bytes", "a", 4]], 18, 138, 424) +
            note(458, 130, "Fragment 2: offset 1448, M = 0", "", "start", 11.5) +
            packet([["IPv6", "40", "b", 1], ["Frag", "8", "p", 1], ["rest", "560 bytes", "a", 1.6]], 458, 138, 244),
        "Both carry identification 0x5a17c0de, so the receiver can join them", "g");

        DIAGRAMS["d37-types"] = diagram("The First Bits Decide the Type", 300, () => {
            const rows = [
                ["0000 … 0001", "::1/128", "loopback: this machine", "s"],
                ["001", "2000::/3", "global unicast: routed on the Internet", "g"],
                ["1111 110", "fc00::/7", "unique local: your own sites", "p"],
                ["1111 1110 10", "fe80::/10", "link-local: one link only", "a"],
                ["1111 1111", "ff00::/8", "multicast: a group", "b"],
            ];
            return note(98, 18, "starts with (bits)", "", "middle", 10.5) + note(264, 18, "range", "", "middle", 10.5) + note(520, 18, "meaning", "", "middle", 10.5) +
                rows.map(([bits, range, what, k], i) => {
                    const y = 28 + i * 42;
                    return card(18, y, 160, 32, bits, "s") + arr(180, y + 16, 200, y + 16, k) + card(204, y, 120, 32, range, k) + card(340, y, 362, 32, what, k);
                }).join("");
        }, "Read the first hex digits and you know how far the packet can go", "a");

        DIAGRAMS["d37-subnet"] = diagram("Each Hex Digit Splits a Block Into 16", 310, () => {
            const rows = [["/48", "2001:db8:10::", "the whole site", "b"], ["/52", "2001:db8:10:[1]000::", "16 blocks", "p"],
                ["/56", "2001:db8:10:[1c]00::", "256 blocks", "p"], ["/60", "2001:db8:10:[1c5]0::", "4,096 blocks", "p"], ["/64", "2001:db8:10:[1c5e]::", "65,536 LANs", "g"]];
            return note(320, 18, "[ ] = the digits that now name the block", "", "middle", 11) +
                rows.map(([len, addr, count, k], i) => {
                    const y = 28 + i * 44;
                    return card(18, y, 76, 34, len, k) + card(110, y, 420, 34, addr, k) + card(546, y, 156, 34, count, k);
                }).join("");
        }, "Lengths that are multiples of 4 can be read straight off the address", "g");
    }

    /* ---- 39. Running IPv4 and IPv6 Together */
    {
        DIAGRAMS["d39-dual-stack"] = diagram("Dual Stack Is Two Separate Paths to One Name", 270, () =>
            topo({
                lap: [80, 105, "Laptop", "a", "both families", "host"],
                r: [330, 105, "Shop router", "b", "", "router"],
                v4: [620, 50, "Website", "g", "203.0.113.10", "server"],
                v6: [620, 160, "Website", "p", "2001:db8:10::10", "server"],
            }, [
                ["lap", "r", "", "s"],
                ["r", "v4", "IPv4: source rewritten", "b", { arrow: true }],
                ["r", "v6", "IPv6: source kept", "p", { arrow: true }],
            ]) + note(80, 190, "192.168.10.37", "b", "middle") + note(80, 206, "2001:db8:a:…", "p", "middle"),
        "Each path has its own routes, rules and faults", "a");

        DIAGRAMS["d39-eyeballs"] = diagram("A Dead IPv6 Path Costs a Quarter Second", 300, () =>
            seq([["Laptop", "a"], ["Over IPv6", "p"], ["Over IPv4", "b"]], [
                [0, 1, "SYN", "p", { lost: true, time: "30 ms" }],
                ["note", 0, "250 ms passes", "a"],
                [0, 2, "SYN", "b", { time: "280 ms" }],
                [2, 0, "SYN-ACK", "g", { time: "304 ms" }],
                ["gap", "IPv6 attempt is cancelled"],
            ], { x: 130, X: 620 }), "The second attempt starts by the clock, without waiting for a failure", "g");

        DIAGRAMS["d39-tunnel"] = diagram("A 6in4 Tunnel Wraps the Whole IPv6 Packet", 220, () =>
            note(18, 24, "Inside the shop", "", "start") +
            packet([["IPv6 header", "40 B", "p"], ["ICMPv6 data", "16 B", "b"]], 138, 32, 564, { h: 34 }) +
            note(18, 100, "In the tunnel: 76 bytes", "", "start") +
            packet([["IPv4, protocol 41", "20 B", "a"], ["IPv6 header", "40 B", "p"], ["ICMPv6 data", "16 B", "b"]], 18, 108, 684, { h: 34 }),
        "20 extra bytes: a 1500-byte path leaves 1480 for the IPv6 packet", "a");

        DIAGRAMS["d39-nat64"] = diagram("DNS64 Invents the Address, NAT64 Translates", 300, () =>
            topo({
                dns: [360, 46, "Resolver, DNS64", "p", "", "server"],
                ph: [80, 150, "Phone", "a", "IPv6 only", "host"],
                nat: [360, 150, "NAT64", "b", "keeps a table", "router"],
                api: [630, 150, "api", "g", "203.0.113.20", "server"],
            }, [
                ["ph", "dns", "AAAA?", "p"],
                ["ph", "nat", "IPv6", "a", { arrow: true }],
                ["nat", "api", "IPv4", "g", { arrow: true }],
            ]) + mid(360, 222, "64:ff9b:: + cb00:7114 (= 203.0.113.20)", "p", 12),
        "The last 32 bits of the invented address are the IPv4 address", "p");

        DIAGRAMS["d39-mostly"] = diagram("One IPv6-Mostly Segment, Two Kinds of Device", 250, () =>
            card(250, 14, 220, 40, "DHCPv4: asks for 108?", "a") +
            arr(300, 56, 190, 100, "g") + tag(236, 78, "yes", "g") +
            arr(420, 56, 530, 100, "b") + tag(484, 78, "no", "b") +
            card2(40, 104, 300, 52, "IPv6 only", "IPv4-only servers via NAT64", "g") +
            card2(380, 104, 300, 52, "Normal IPv4 lease", "plus IPv6 if it can", "b") +
            mid(360, 180, "Same cable, same Wi-Fi, same router advertisements", "", 11),
        "The device and the DHCP server decide together, one device at a time", "g");
    }

    /* ---- 53. Congestion Control: Slow Start to CUBIC */
    {
        DIAGRAMS["d53-two-windows"] = diagram("Two Windows, and the Smaller One Wins", 250, () =>
            card2(20, 24, 210, 52, "Receiver: rwnd", "65 160 B, in the header", "b") +
            card2(20, 116, 210, 52, "Sender: cwnd", "14 480 B, private", "a") +
            arr(234, 50, 306, 86, "b") + arr(234, 142, 306, 106, "a") +
            card2(310, 70, 150, 52, "min(cwnd, rwnd)", "the send limit", "p") +
            arr(464, 96, 524, 96, "g") +
            card2(528, 70, 172, 52, "14 480 B in flight", "10 segments", "g"),
        "Here the network window is the limit, not the receiver", "a");

        DIAGRAMS["d53-doubling"] = diagram("Slow Start Doubles the Window Each Round Trip", 236, () =>
            hbars(30, 16, 660, [["round trip 1", 10, "a", "10 segments"], ["round trip 2", 20, "a", "20"], ["round trip 3", 40, "a", "40"], ["round trip 4", 80, "a", "80"], ["round trip 5", 160, "a", "160"]], { labelW: 100, textW: 90 }),
        "One extra segment per ACK: the window of 10 brings back enough ACKs to make 20", "a");

        DIAGRAMS["d53-halving"] = diagram("Reno Halves, Then Climbs One Segment per Round Trip", 310, () =>
            plot(70, 34, 620, 170, {
                xmax: 13, ymax: 1600, xt: [0, 2, 4, 6, 8, 10, [12, "12 s"]], yt: [0, 500, 1000, 1500], xl: "time", yl: "cwnd (segments)",
                lines: [[850, "path full: about 850", "g"]],
                series: [[[[0.6, 10], [1.1, 40], [1.35, 160], [1.6, 1033], [1.85, 1522], [2.1, 1098], [2.35, 549], [4.9, 573], [7.4, 598], [9.9, 622], [12.6, 650]], "a"]],
                marks: [[1.85, 1522, "1522", "r", 16, -2], [2.35, 549, "549", "r", 14, 14], [12.6, 650, "650", "a", -6, -10]],
            }), "Ten seconds later the window has gained only 101 segments", "r");

        DIAGRAMS["d53-loss-response"] = diagram("The Kind of Loss Signal Decides How Far You Fall", 290, () =>
            card(270, 16, 180, 36, "A segment is lost", "a") +
            arr(310, 54, 190, 96, "b") + tag(232, 74, "3 duplicate ACKs", "b") +
            arr(410, 54, 530, 96, "r") + tag(490, 74, "timer expires", "r") +
            card2(60, 100, 260, 48, "Fast retransmit", "ssthresh = half of FlightSize", "b") +
            card2(400, 100, 260, 48, "Retransmit on timeout", "ssthresh = half of FlightSize", "r") +
            arr(190, 152, 190, 172, "b") + arr(530, 152, 530, 172, "r") +
            card2(60, 176, 260, 48, "Carry on near ssthresh", "congestion avoidance", "g") +
            card2(400, 176, 260, 48, "cwnd = 1 segment", "slow start again", "r"),
        "Figures are Reno's; CUBIC cuts to 0.7 instead of 0.5", "a");

        DIAGRAMS["d53-cubic"] = diagram("CUBIC Rushes Back, Waits at the Old Maximum, Then Probes", 310, () => {
            const curve = [];
            for (let t = 0; t <= 14; t += 0.5) curve.push([t, 0.4 * Math.pow(t - 9.55, 3) + 1160]);
            return plot(70, 34, 620, 170, {
                xmax: 14, ymax: 1300, xt: [0, 2, 4, 6, 8, [9.55, "K"], 12, [14, "14 s"]], yt: [0, 400, [812, "812"], [1160, "Wmax"]], xl: "time since the cut", yl: "cwnd (segments)",
                lines: [[1160, "", "r"]], series: [[curve, "a"]],
                marks: [[2.1, 991, "measured 991", "g", 44, 16], [6.3, 1146, "measured 1146", "g", 22, 24], [13, 1177, "probing", "p", -6, -14]],
            });
        }, "Concave up to Wmax, flat around K, convex beyond", "g");
    }


    /* Node: export for check-diagrams.js. Browser: fill the placeholders. */
    if (typeof document === "undefined") {
        module.exports = DIAGRAMS;
        return;
    }
    document.querySelectorAll(".cs-diagram[data-cs-diagram]").forEach((el) => {
        const spec = DIAGRAMS[el.dataset.csDiagram];
        if (!spec) return console.error(`Unknown diagram: ${el.dataset.csDiagram}`);
        el.innerHTML = `<div class="cs-diagram-title">${esc(spec.title)}</div><div class="cs-diagram-stage">${spec.render()}</div>`;
    });
})();
