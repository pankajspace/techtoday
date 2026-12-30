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
                r1: [216, 50, "Shop", "a", "NAT", "router"],
                r2: [360, 50, "ISP", "a", "NorthLine", "router"],
                r3: [504, 50, "Core", "a", "Quayside", "router"],
                web: [648, 50, "Web", "g", ".113.10", "server"],
            }, [["pc", "r1", "link 1", "b"], ["r1", "r2", "link 2", "b"], ["r2", "r3", "link 3", "b"], ["r3", "web", "link 4", "b"]]) +
            table(30, 110, [["Captured on", 130], ["MAC from → to", 150], ["IP from", 150], ["IP to", 150], ["TTL", 70]], [
                ["link 1", "..37 → ..01", "192.168.10.37", "203.0.113.10", "64"],
                ["link 2", "..07 → ..a1", "198.51.100.7", "203.0.113.10", "63"],
                ["link 4", "..b2 → ..10", "198.51.100.7", "203.0.113.10", "61"],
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

    /* ---- 11. DHCP: Getting an Address Automatically */
    {
        DIAGRAMS["d11-dora"] = diagram("Four Messages Take a Phone From No Address to a Lease", 310, () =>
            seq([["Phone", "b"], ["Server .10.1", "g"]], [
                [0, 1, "DISCOVER (broadcast): any server?", "a"],
                [1, 0, "OFFER: take 192.168.10.100", "b"],
                [0, 1, "REQUEST (broadcast): I take it", "a"],
                [1, 0, "ACK: yours for 12 hours", "g"],
                ["note", 0, "now uses .100", "g"],
            ], { x: 150, X: 570 }), "The phone uses the address only after the ACK", "g");

        DIAGRAMS["d11-lease-clock"] = diagram("A 12-Hour Lease Is Extended Long Before It Ends", 250, () =>
            card(30, 70, 330, 44, "use the address", "g") + card(360, 70, 247, 44, "ask the same server", "a") + card(607, 70, 83, 44, "ask any", "r") +
            seg(30, 58, 30, 132, "s") + seg(360, 58, 360, 132, "s") + seg(607, 58, 607, 132, "s") + seg(690, 58, 690, 132, "s") +
            mid(40, 146, "0 h", "w", 11.5) + mid(360, 146, "T1 = 6 h", "a", 11.5) + mid(600, 146, "T2 = 10 h 30", "r", 11) + mid(683, 162, "12 h", "r", 11.5) +
            mid(52, 40, "ACK", "g", 11.5) + mid(360, 40, "unicast REQUEST", "a", 11.5) + mid(622, 40, "broadcast", "r", 11.5) +
            mid(360, 176, "an ACK at any point starts a new 12 hours", "", 11), "No ACK by 12 h: stop using the address and send DISCOVER again", "a");

        DIAGRAMS["d11-reservation"] = diagram("A Reservation Follows the MAC Address, Not the Machine", 250, () => {
            const cols = [["MAC that asks", 200], ["Address given", 140], ["Why", 130]];
            return table(125, 20, cols, [
                ["00:00:5e:00:53:37", "192.168.10.37", "reserved"],
                ["f2:9c:4a:11:7d:03", "192.168.10.100", "from the pool"],
            ], { title: "ASHA'S LAPTOP, TWO DIFFERENT MACs", hl: { 0: "g", 1: "a" } }) +
                card(125, 130, 470, 40, "second row: the same laptop with a randomised MAC", "a");
        }, "Change the MAC and the server sees a new device", "a");

        DIAGRAMS["d11-no-server"] = diagram("A 169.254 Address Means That Nobody Answered", 260, () =>
            panel(14, 12, 336, 180, "A SERVER ANSWERS", "g") + card(34, 56, 296, 32, "address 192.168.10.100 /24", "g") + card(34, 96, 296, 32, "gateway 192.168.10.1", "g") + card(34, 136, 296, 32, "DNS 192.168.10.1", "g") +
            panel(370, 12, 336, 180, "SILENCE (Windows and others)", "r") + card(390, 56, 296, 32, "own pick: 169.254.x.x /16", "a") + card(390, 96, 296, 32, "no gateway", "r") + card(390, 136, 296, 32, "no DNS server", "r"),
            "Link-local reaches neighbours on the same link and nothing beyond", "r");

        DIAGRAMS["d11-two-servers"] = diagram("Two Servers Answer and the Client Believes One of Them", 280, () =>
            topo({
                phone: [100, 116, "Phone", "a", "asks everyone", "host"],
                sw: [350, 116, "Switch", "s", "", "switch"],
                real: [610, 54, "Shop router", "g", "offers 192.168.10.100", "router"],
                rogue: [610, 168, "Spare router", "r", "offers 192.168.1.144", "router"],
            }, [
                ["phone", "sw", "DISCOVER", "a", { arrow: true }],
                ["sw", "real", "", "g"],
                ["sw", "rogue", "", "r"],
            ]), "The client often takes the first OFFER, right or wrong", "r");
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
            arr(440, 146, 632, 156, "a") + tag(536, 146, "ACK, question", "a") +
            arr(632, 168, 440, 178, "g") + tag(536, 168, "ACK, answer", "g") +
            note(538, 198, "+ 1 ACK and 3 to close", "", "middle") +
            note(538, 216, "answer at 48 ms", "a", "middle"),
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

    /* ---- 18. DNS: Names to Addresses */
    {
        DIAGRAMS["d18-name-tree"] = diagram("Read a Name From Right to Left", 310, () => {
            const lines = seg(360, 46, 190, 72, "s") + seg(360, 46, 360, 72, "s") + seg(360, 46, 540, 72, "a") +
                seg(540, 106, 540, 136, "a") + seg(540, 170, 420, 204, "a") + seg(540, 170, 540, 204, "s") + seg(540, 170, 650, 204, "s");
            return lines + card(312, 12, 96, 34, ". (root)", "a") +
                card(140, 72, 100, 34, "org", "s") + card(310, 72, 100, 34, "uk", "s") + card(490, 72, 100, 34, "example", "a") +
                card(460, 136, 160, 34, "lanterncycles", "a") +
                card(372, 204, 96, 34, "www", "g") + card(492, 204, 96, 34, "api", "b") + card(604, 204, 92, 34, "mx1", "b") +
                note(18, 29, "root", "", "start", 11) + note(18, 92, "TLD", "", "start", 11) + note(18, 156, "domain", "", "start", 11) + note(18, 224, "names in the zone", "", "start", 11);
        }, "www.lanterncycles.example. = www, in lanterncycles, in example, under the root", "a");

        DIAGRAMS["d18-roles"] = diagram("Only the Resolver Walks the Tree", 300, () =>
            topo({
                pc: [70, 110, "Laptop", "b", "stub", "host"],
                r: [220, 110, "Router", "b", "forwarder", "router"],
                res: [396, 110, "Resolver", "a", ".153, cache", "server"],
                root: [630, 40, "Root", "s", ".201", "server"],
                tld: [630, 120, ".example", "s", ".202", "server"],
                ns: [630, 200, "ns2", "g", ".54, the zone", "server"],
            }, [
                ["pc", "r", "ask", "b", { arrow: true }],
                ["r", "res", "ask", "b", { arrow: true }],
                ["res", "root", "1", "a", { arrow: true }],
                ["res", "tld", "2", "a", { arrow: true }],
                ["res", "ns", "3", "a", { arrow: true }],
            ]), "Clients ask one question; the resolver asks as many as it needs", "a");

        DIAGRAMS["d18-walk"] = diagram("Three Questions Find One Address", 376, () =>
            seq([["Laptop", "b"], ["Resolver", "a"], ["Root", "s"], [".example", "s"], ["ns2", "g"]], [
                [0, 1, "A www?", "b"],
                [1, 2, "example?", "a"],
                [2, 1, "ask .202", "s"],
                [1, 3, "lanterncycles?", "a"],
                [3, 1, "ask ns1 or ns2", "s"],
                [1, 4, "A www?", "a"],
                [4, 1, "203.0.113.10", "g"],
                [1, 0, "203.0.113.10", "g"],
            ], { x: 80, X: 640, w: 110 }), "Referrals point lower down; only the zone's server gives the address", "g");

        DIAGRAMS["d18-ttl"] = diagram("A Cached Answer Ages Until It Is Fetched Again", 290, () =>
            plot(70, 34, 610, 150, {
                xmax: 450, ymax: 340, xt: [0, 100, 200, [300, "300 s"], 400], yt: [0, 100, 200, 300], xl: "time", yl: "TTL left",
                series: [[[[0, 300], [300, 0]], "a"], [[[300, 0], [300, 300]], "s", "4 4"], [[[300, 300], [450, 150]], "g"]],
                marks: [[7, 293, "293 after 7 s", "a", 60, -8], [300, 300, "fetched again: 300", "g", 0, -12]],
            }), "A change can stay unseen for up to one TTL", "r");

        DIAGRAMS["d18-failures"] = diagram("No Reply and a Bad Status Are Different Faults", 310, () =>
            card(270, 12, 180, 34, "Did a reply arrive?", "a") +
            arr(268, 30, 150, 66, "r") + tag(205, 46, "no", "r") + card2(20, 70, 200, 46, "Timeout", "server, path, port 53", "r") +
            arr(452, 30, 500, 66, "g") + tag(482, 46, "yes", "g") + card(420, 70, 180, 34, "Read status", "a") +
            seg(510, 104, 510, 122, "s") + seg(96, 122, 624, 122, "s") +
            arr(96, 122, 96, 154, "s") + arr(272, 122, 272, 154, "s") + arr(448, 122, 448, 154, "s") + arr(624, 122, 624, 154, "s") +
            card2(16, 158, 160, 50, "NXDOMAIN", "no such name", "r") + card2(192, 158, 160, 50, "SERVFAIL", "could not get it", "r") +
            card2(368, 158, 160, 50, "REFUSED", "wrong server to ask", "r") + card2(544, 158, 160, 50, "NOERROR", "check ANSWER count", "g") +
            mid(624, 230, "0 = no such type", "p", 11),
        "Silence: check reachability. A status: check names and zones", "p");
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
            card(14, 40, 158, 44, "Signed by a CA?", "b") + card(192, 40, 158, 44, "Chain to a root?", "b") +
            card(370, 40, 158, 44, "Dates include now?", "b") + card(548, 40, 158, 44, "Name in the SAN?", "b") +
            arr(174, 62, 188, 62, "g") + arr(352, 62, 366, 62, "g") + arr(530, 62, 544, 62, "g") +
            mid(360, 24, "yes moves right, no stops the connection", "") +
            arr(93, 86, 93, 126, "r") + arr(271, 86, 271, 126, "r") + arr(449, 86, 449, 126, "r") + arr(627, 86, 627, 126, "r") +
            tag(93, 106, "no", "r") + tag(271, 106, "no", "r") + tag(449, 106, "no", "r") + tag(627, 106, "no", "r") +
            card2(14, 130, 158, 50, "self-signed", "no CA vouches", "r") + card2(192, 130, 158, 50, "local issuer", "intermediate or root", "r") +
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

    /* ---- 22. What Happens When You Open a Web Page */
    {
        DIAGRAMS["d22-ready"] = diagram("DHCP Gave the Settings, the Page Load Must Find the Rest", 290, () =>
            panel(14, 12, 336, 214, "ALREADY ON THE LAPTOP", "g") +
            card(34, 54, 296, 34, "address 192.168.10.37/24", "g") + card(34, 96, 296, 34, "gateway 192.168.10.1", "g") +
            card(34, 138, 296, 34, "DNS server 192.168.10.1", "g") + card(34, 180, 296, 34, "URL: https, port 443, path /", "g") +
            panel(370, 12, 336, 214, "STILL TO BE FOUND", "a") +
            card(390, 54, 296, 34, "1. gateway's MAC (ARP)", "a") + card(390, 96, 296, 34, "2. site's IP address (DNS)", "a") +
            card(390, 138, 296, 34, "3. a connection (TCP)", "a") + card(390, 180, 296, 34, "4. keys and identity (TLS)", "a"),
        "Settings come from DHCP; everything about this site is found now", "a");

        DIAGRAMS["d22-path"] = diagram("Three Routers on the Way, One Change of Source Address", 270, () =>
            topo({
                pc: [70, 60, "Laptop", "b", "192.168.10.37", "host"],
                r: [222, 60, "Router", "p", "NAT", "router"],
                isp: [362, 60, "ISP", "b", "NorthLine", "router"],
                core: [498, 60, "Core", "b", "Quayside", "router"],
                web: [642, 60, "Web server", "g", "203.0.113.10", "server"],
            }, [["pc", "r", "", "a", { arrow: true }], ["r", "isp", "", "a", { arrow: true }], ["isp", "core", "", "a", { arrow: true }], ["core", "web", "", "a", { arrow: true }]]) +
            note(70, 134, "source", "", "middle", 10) + note(70, 150, "192.168.10.37", "b", "middle", 11) + note(70, 168, "TTL 64", "b", "middle", 11) +
            note(292, 134, "source", "", "middle", 10) + note(292, 150, "198.51.100.7", "p", "middle", 11) + note(292, 168, "TTL 63", "p", "middle", 11) +
            note(642, 134, "source", "", "middle", 10) + note(642, 150, "198.51.100.7", "g", "middle", 11) + note(642, 168, "TTL 61", "g", "middle", 11) +
            note(360, 200, "destination stays 203.0.113.10:443, new MAC addresses on every link", "", "middle", 11.5),
        "NAT changes the source once; every router lowers the TTL", "p");

        DIAGRAMS["d22-reuse"] = diagram("Only the First File Pays for the Setup", 236, () => {
            const px = 4.6, x0 = 140;
            const bar = (x, y, ms, label, k) => card(x0 + x * px, y, ms * px - 3, 32, label, k, 10.5);
            return note(20, 45, "first file", "w", "start", 12) + bar(0, 24, 29.9, "DNS 30", "p") + bar(29.9, 24, 22.7, "TCP 23", "b") + bar(52.6, 24, 28.2, "TLS 28", "b") + bar(80.8, 24, 26.1, "GET 26", "g") +
                note(x0 + 106.9 * px, 76, "106.9 ms", "g", "end", 11) +
                note(20, 113, "next file", "w", "start", 12) + bar(0, 92, 22.8, "GET 23", "g") + note(x0 + 22.8 * px + 8, 113, "/style.css: 22.8 ms", "g", "start", 11) +
                note(360, 156, "same connection: no lookup, no handshakes", "", "middle", 11.5);
        }, "Reuse saves about three round trips on every further file");

        DIAGRAMS["d22-waterfall"] = diagram("Four Waits of About a Round Trip Make Up the 107 ms", 290, () => {
            const x0 = 160, px = 4.4;
            const row = (i, name, from, to, k, text) => note(20, 37 + i * 38, name, "w", "start", 12) + box(x0 + from * px, 20 + i * 38, Math.max((to - from) * px, 4), 28, k, 4) +
                note(x0 + Math.max(to * px, from * px + 4) + 8, 38 + i * 38, text, k, "start", 11);
            return row(0, "ARP (local)", 0, 0.05, "s", "0.05 ms") + row(1, "DNS lookup", 0.05, 29.7, "p", "29.7 ms") + row(2, "TCP handshake", 29.9, 52.6, "b", "22.7 ms") +
                row(3, "TLS handshake", 52.6, 80.8, "b", "28.2 ms") + row(4, "request, reply", 80.8, 106.9, "g", "26.1 ms") +
                note(x0, 216, "0", "", "middle", 11) + note(x0 + 106.9 * px, 216, "106.9 ms", "", "middle", 11);
        }, "Fewer or shorter round trips make a small page faster; more bandwidth barely does", "a");
    }

    /* ---- 23. Everyday Troubleshooting */
    {
        DIAGRAMS["d23-ladder"] = diagram("Seven Checks, Read From the Bottom Up", 322, () => {
            const rows = [["7 Application", "curl", "right answer?"], ["6 Port", "nc -zv", "service accepts?"], ["5 Name", "dig", "name to address?"],
                ["4 By address", "ping 203.0.113.10", "path works?"], ["3 Gateway", "ip route, ping", "router answers?"], ["2 Address", "ip -br addr", "usable address?"], ["1 Link", "ip -br link", "connected?"]];
            return rows.map((r, i) => {
                const y = 10 + i * 36, k = i < 1 ? "g" : i < 4 ? "p" : "b";
                return card(70, y, 160, 30, r[0], k) + card(250, y, 220, 30, r[1], "s") + note(490, y + 19, r[2], "", "start", 11.5);
            }).join("") + arr(40, 256, 40, 14, "a") + note(40, 270, "climb", "a", "middle", 10.5);
        }, "Stop at the first rung that fails, and dig there", "a");

        DIAGRAMS["d23-link-address"] = diagram("No Signal and No Address Look Different", 250, () =>
            panel(14, 12, 338, 176, "CABLE OUT", "r") + card(34, 54, 298, 32, "link: DOWN, NO-CARRIER", "r") + card(34, 94, 298, 32, "address: still shown", "s") +
            card(34, 134, 298, 32, "routes: marked linkdown", "s") +
            panel(368, 12, 338, 176, "NO ADDRESS", "a") + card(388, 54, 298, 32, "link: UP", "g") + card(388, 94, 298, 32, "address: none", "a") +
            card(388, 134, 298, 32, "routes: none", "a"),
            "Read the link line first, then the address line", "p");

        DIAGRAMS["d23-outside"] = diagram("Silence or an Error: Both Point Past Your Own Network", 312, () =>
            seq([["Laptop", "b"], ["Shop router", "g"], ["NorthLine", "a"], ["Web server", "s"]], [
                [0, 1, "echo request", "b"],
                [1, 2, "echo request", "b"],
                [2, 3, "lost on the way", "r", { lost: true }],
                ["gap", "a different fault"],
                [0, 2, "echo request", "b"],
                [2, 0, "Net Unreachable", "r"],
            ], { x: 90, X: 630 }), "The shop router answers, so the fault is farther out", "r");

        DIAGRAMS["d23-dns"] = diagram("Ask Your Own Server, Then Ask Another", 270, () =>
            card(230, 10, 260, 34, "dig name", "b") + arr(360, 46, 360, 68, "a") +
            card(230, 72, 260, 34, "own server answers?", "p") + arr(228, 89, 176, 89, "g") + tag(202, 80, "yes", "g") + card(14, 72, 158, 34, "DNS works", "g") +
            arr(360, 108, 360, 142, "r") + tag(360, 127, "no", "r") +
            card(230, 146, 260, 34, "dig @other answers?", "p") + arr(228, 163, 176, 163, "a") + tag(202, 154, "yes", "a") + card(14, 146, 158, 34, "fix own server", "a") +
            arr(492, 163, 540, 163, "r") + tag(516, 154, "no", "r") + card(544, 146, 162, 34, "path or name", "r"),
            "A second server splits the problem in two", "p");

        DIAGRAMS["d23-port"] = diagram("Refused, Timed Out and 503 Are Three Different Faults", 248, () =>
            panel(14, 12, 222, 174, "REFUSED", "r") + card(34, 54, 182, 30, "connect (SYN)", "b") + arr(125, 86, 125, 108, "r") + card(34, 112, 182, 30, "reset comes back", "r") + mid(125, 166, "nothing listens", "", 11) +
            panel(249, 12, 222, 174, "TIMED OUT", "a") + card(269, 54, 182, 30, "connect (SYN)", "b") + arr(360, 86, 360, 108, "a", "5 4") + card(269, 112, 182, 30, "silence", "a") + mid(360, 166, "something drops it", "", 11) +
            panel(484, 12, 222, 174, "503", "p") + card(504, 54, 182, 30, "connect, then ask", "b") + arr(595, 86, 595, 108, "p") + card(504, 112, 182, 30, "status 503", "p") + mid(595, 166, "application says no", "", 11),
            "What came back tells you where to look next");
    }

    /* ---- 24. Basic Recap */
    {
        DIAGRAMS["d24-path"] = diagram("One Request Crosses Three Routers", 250, () =>
            topo({
                pc: [68, 58, "Laptop", "b", "192.168.10.37", "host"],
                sw: [196, 58, "Switch", "s", "shop LAN", "switch"],
                r: [318, 58, "Router", "p", "NAT", "router"],
                isp: [426, 58, "ISP", "b", "NorthLine", "router"],
                core: [530, 58, "Core", "b", "Quayside", "router"],
                web: [648, 58, "Web server", "g", "203.0.113.10", "server"],
            }, [["pc", "sw", "", "a", { arrow: true }], ["sw", "r", "", "a", { arrow: true }], ["r", "isp", "", "a", { arrow: true }], ["isp", "core", "", "a", { arrow: true }], ["core", "web", "", "a", { arrow: true }]]) +
            panel(14, 108, 222, 78, "SWITCH", "s") + mid(125, 166, "reads MAC addresses", "w", 11.5) +
            panel(249, 108, 222, 78, "ROUTERS", "p") + mid(360, 166, "read IP, lower TTL", "w", 11.5) +
            panel(484, 108, 222, 78, "SERVER", "g") + mid(595, 166, "reads all layers", "w", 11.5),
        "The IP destination stays; MAC addresses change at every router", "p");

        DIAGRAMS["d24-names"] = diagram("Each Kind of Name Answers One Question", 236, () => {
            const col = (x, q, value, how, k) => mid(x + 77, 32, q, "w", 12) + (value.includes("\n") ? card2(x, 46, 154, 44, ...value.split("\n"), k) : card(x, 46, 154, 44, value, k, 11)) + mid(x + 77, 116, how, k, 11);
            return col(14, "Which site?", "www.\nlanterncycles.example", "you type it", "s") + col(193, "Which machine?", "203.0.113.10", "found by DNS", "p") +
                col(372, "Which next device?", "00:00:5e:00:53:01", "found by ARP", "b") + col(551, "Which program?", "port 443", "from https", "g") +
                arr(170, 68, 189, 68, "a") + arr(349, 68, 368, 68, "a") + arr(528, 68, 547, 68, "a") +
                note(360, 154, "the MAC shown is the shop router, the first next device", "", "middle", 11);
        }, "Name, address, next hop, port: a fault in one has its own symptom", "a");

        DIAGRAMS["d24-ladder"] = diagram("Seven Checks, Climbed From the Bottom", 336, () => {
            const rows = [["7 application", "curl", "g"], ["6 port", "nc -zv", "g"], ["5 name", "dig", "p"], ["4 Internet by IP", "ping", "b"], ["3 gateway", "ip route, ping", "b"], ["2 address", "ip -br addr", "s"], ["1 link", "ip -br link", "s"]];
            return rows.map(([name, cmd, k], i) => card(170, 12 + i * 38, 190, 32, name, k, 11.5) + card(372, 12 + i * 38, 190, 32, cmd, "s", 11)).join("") +
                arr(140, 270, 140, 16, "a") + note(128, 148, "climb", "", "end", 11.5);
        }, "The first check that fails is where you dig", "a");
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
            "The drop is silent: every port on the path needs the same MTU", "r");

        DIAGRAMS["d25-mac-bits"] = diagram("Two Bits of the First Byte Say Group and Local", 250, () =>
            mid(360, 26, "address f2:9c:4a:11:7d:03, first byte f2", "", 12) +
            fields([[["1", 1, "s"], ["1", 1, "s"], ["1", 1, "s"], ["1", 1, "s"], ["0", 1, "s"], ["0", 1, "s"], ["1", 1, "a"], ["0", 1, "g"]]], 120, 42, 480, { bits: 8, ruler: false, h: 40 }) +
            arr(510, 132, 510, 88, "a") + card2(380, 136, 160, 46, "U/L = 1", "chosen locally", "a") +
            arr(622, 132, 576, 88, "g") + card2(552, 136, 156, 46, "I/G = 0", "one card", "g") +
            mid(190, 154, "highest bit on the left,", "", 10.5) + mid(190, 170, "lowest bit on the right", "", 10.5),
            "Second hex digit 2, 6, A or E: one card with a locally chosen address");
    }

    /* ---- 26. Switching Loops and Spanning Tree */
    {
        DIAGRAMS["d26-loop"] = diagram("One Broadcast Becomes Two Copies That Never Stop", 310, () =>
            topo({
                sw1: [360, 50, "sw1", "a", "", "switch"],
                sw2: [150, 190, "sw2", "b", "", "switch"],
                sw3: [570, 190, "sw3", "b", "", "switch"],
                pc1: [600, 50, "pc1", "s", "sends once", "host"],
            }, [
                ["pc1", "sw1", "one ARP", "a", { arrow: true }],
                ["sw1", "sw2", "copy 1", "r", { arrow: true }],
                ["sw2", "sw3", "copy 1 →  ← copy 2", "r"],
                ["sw1", "sw3", "copy 2", "r", { arrow: true }],
            ]) + note(360, 236, "test bench, links limited to 1 Mbit/s: about 5,970 copies a second reach pc3", "r", "middle", 11),
        "No hop counter in Ethernet: a copy circles until a link is cut", "r");

        DIAGRAMS["d26-roles"] = diagram("One Port Is Blocked and the Triangle Becomes a Tree", 320, () =>
            topo({
                sw1: [360, 52, "sw1", "g", "", "switch"],
                sw2: [140, 210, "sw2", "b", "8000.…53:52", "switch"],
                sw3: [580, 210, "sw3", "b", "8000.…53:53", "switch"],
            }, [
                ["sw1", "sw2", "cost 2", "g"],
                ["sw1", "sw3", "cost 2", "g"],
                ["sw2", "sw3", "spare cable", "r", { dash: true }],
            ]) + note(360, 22, "ROOT 1000.…53:51", "g", "middle", 11.5) +
            tag(280, 82, "designated", "g") + tag(440, 82, "designated", "g") +
            tag(166, 170, "root port", "a") + tag(554, 170, "root port", "a") +
            tag(232, 230, "designated", "g") + tag(486, 230, "BLOCKED", "r"),
        "Each switch keeps one way to the root; only sw3's port to sw2 waits");

        DIAGRAMS["d26-bpdu"] = diagram("A Configuration BPDU: Who Is Root and How Far", 270, () =>
            packet([["protocol", "2 B", "s"], ["version", "1 B", "s"], ["type", "1 B", "s"], ["flags: none", "1 B", "p"], ["root ID 1000.…53:51", "8 B", "g", 3]], 18, 14, 684) +
            packet([["root path cost 2", "4 B", "a"], ["bridge ID 8000.…53:52", "8 B", "b", 2], ["port ID 8002", "2 B", "b"]], 18, 80, 684) +
            packet([["message age ~1 s", "2 B", "p"], ["max age 6 s", "2 B", "p"], ["hello 1 s", "2 B", "p"], ["forward delay 4 s", "2 B", "p"]], 18, 146, 684),
        "35 bytes: the root's timers travel with its name", "g");

        DIAGRAMS["d26-timers"] = diagram("Classic Recovery Adds Up Whole Timers", 200, () =>
            hbars(20, 24, 680, [["STP, link down", 30, "a", "15 + 15 = 30 s"], ["STP, silent loss", 50, "r", "20+15+15 = 50 s"], ["RSTP, silent loss", 6, "g", "3 hellos = 6 s"]], { labelW: 140, textW: 140 }),
        "Default timers; RSTP reacts to a link that goes down in milliseconds", "p");

        DIAGRAMS["d26-guards"] = diagram("Guards Sit Where No Better Root Should Appear", 320, () =>
            topo({
                root: [360, 50, "root", "g", "priority 4096", "switch"],
                acc: [360, 170, "access switch", "b", "", "switch"],
                pc: [110, 170, "till", "s", "", "host"],
                other: [610, 170, "other's switch", "s", "not yours", "switch"],
            }, [
                ["root", "acc", "uplink", "g"],
                ["pc", "acc", "", "a"],
                ["acc", "other", "", "r"],
            ]) + tag(235, 140, "edge + BPDU guard", "a") + tag(485, 140, "root guard", "r") +
            note(110, 224, "any BPDU here: port off", "a", "middle", 10.5) + note(610, 242, "better root claim: blocked", "r", "middle", 10.5),
        "Edge for speed, guards for safety; never on your real uplinks", "a");
    }

    /* ---- 27. VLANs and Trunks */
    {
        DIAGRAMS["d27-broadcast"] = diagram("A VLAN Keeps a Broadcast Inside Its Group", 250, () => {
            const side = (x, title, k, colours, heard) => panel(x, 12, 340, 176, title, k) + card(x + 110, 52, 120, 30, "switch", "b") +
                ["till", "guest", "staff A", "staff B"].map((n, i) => {
                    const cx = x + 46 + i * 83;
                    return arr(x + 170, 84, cx, 116, heard[i] ? "a" : "s", heard[i] ? "" : "4 4") + card(cx - 36, 120, 72, 30, n, colours[i]) +
                        note(cx, 168, heard[i] === 2 ? "sends" : heard[i] ? "hears it" : "silent", "", "middle", 10);
                }).join("");
            return side(14, "ONE FLAT LAN", "r", ["b", "b", "a", "b"], [1, 1, 2, 1]) + side(366, "TILL, GUEST, STAFF VLANS", "g", ["p", "s", "a", "a"], [0, 0, 2, 1]);
        }, "A broadcast from staff A reaches only ports in the same VLAN", "g");

        DIAGRAMS["d27-tag"] = diagram("The Tag Is 4 Bytes After the Source MAC", 250, () =>
            packet([["Dst MAC", "6 B", "b"], ["Src MAC", "6 B", "b"], ["Tag", "4 B", "a"], ["EtherType", "2 B", "b"], ["Data", "46 to 1500 B", "s", 2], ["FCS", "4 B", "b"]], 18, 12, 684) +
            note(360, 92, "inside the 4-byte tag", "", "middle", 11) +
            fields([[["TPID = 0x8100", 16, "a"], ["PCP", 3, "p"], ["D", 1, "r"], ["VID (VLAN number)", 12, "g"]]], 18, 108, 684),
            "12 bits of VLAN number give IDs 1 to 4094", "b");

        DIAGRAMS["d27-trunk-path"] = diagram("The Tag Exists Only on the Trunk", 210, () =>
            topo({
                a: [70, 70, "Staff A", "b", "access port", "host"],
                s1: [250, 70, "Switch 1", "a", "", "switch"],
                s2: [470, 70, "Switch 2", "a", "", "switch"],
                b: [650, 70, "Staff B", "b", "access port", "host"],
            }, [
                ["a", "s1", "no tag", "s", { arrow: true }],
                ["s1", "s2", "tag 10", "a", { arrow: true }],
                ["s2", "b", "no tag", "s", { arrow: true }],
            ]) + note(70, 138, "98 bytes", "", "middle", 11) + note(360, 138, "102 bytes", "a", "middle", 11) + note(650, 138, "98 bytes", "", "middle", 11),
            "Devices on access ports never see tags", "g");

        DIAGRAMS["d27-svi"] = diagram("Route in a Router, or Inside the Switch", 250, () =>
            panel(14, 12, 340, 178, "ROUTER ON A STICK", "a") + card2(104, 52, 160, 42, "router", "eth0.10 and eth0.20", "a") +
            card(104, 140, 160, 30, "layer 2 switch", "b") + arr(158, 138, 158, 98, "a") + arr(210, 96, 210, 136, "a") +
            note(148, 122, "in: 10", "a", "end", 10) + note(220, 122, "out: 20", "a", "start", 10) +
            panel(366, 12, 340, 178, "LAYER 3 SWITCH", "g") + card2(456, 52, 160, 42, "switch routes", "SVI 10 and SVI 20", "g") +
            card(390, 140, 120, 30, "VLAN 10 host", "b") + card(562, 140, 120, 30, "VLAN 20 host", "b") + arr(450, 138, 500, 98, "g") + arr(570, 96, 622, 136, "g"),
            "On a stick, every routed packet crosses one link twice", "p");

        DIAGRAMS["d27-hop"] = diagram("Double Tagging Slips Through an Untagged Native VLAN", 270, () =>
            topo({
                x: [70, 62, "Attacker", "r", "native VLAN 10", "host"],
                s1: [270, 62, "Switch 1", "b", "removes outer", "switch"],
                s2: [470, 62, "Switch 2", "b", "obeys inner", "switch"],
                t: [650, 62, "Target", "a", "VLAN 50", "host"],
            }, [["x", "s1", "", "r", { arrow: true }], ["s1", "s2", "", "r", { arrow: true }], ["s2", "t", "", "r", { arrow: true }]]) +
            packet([["outer", "tag 10", "r"], ["inner", "tag 50", "p"], ["data", "", "b"]], 80, 128, 170, { h: 30 }) +
            packet([["inner", "tag 50", "p"], ["data", "", "b"]], 300, 128, 140, { h: 30 }) +
            packet([["data", "no tag", "b"]], 540, 128, 90, { h: 30 }) +
            note(360, 196, "one way only: no reply comes back", "r", "middle", 11),
            "Fix: native VLAN 999 with no devices in it, or tag it too", "r");
    }

    /* ---- 28. Link Aggregation and Switch Hardening */
    {
        DIAGRAMS["d28-lag"] = diagram("A Bundle Uses the Cable That Spanning Tree Would Block", 230, () =>
            panel(14, 12, 336, 156, "TWO SEPARATE LINKS", "r") + card(34, 72, 90, 60, "switch A", "b") + card(240, 72, 90, 60, "switch B", "b") +
            seg(124, 86, 240, 86, "g") + tag(182, 77, "carries data", "g") + seg(124, 118, 240, 118, "r", "5 4") + tag(182, 138, "blocked by STP", "r") +
            panel(370, 12, 336, 156, "ONE LAG", "g") + card(390, 72, 90, 60, "switch A", "b") + card(596, 72, 90, 60, "switch B", "b") +
            seg(480, 86, 596, 86, "g") + seg(480, 118, 596, 118, "g") + tag(538, 77, "carries data", "g") + tag(538, 138, "carries data", "g"),
        "Spanning tree sees a bundle as one link, so both cables work", "g");

        DIAGRAMS["d28-lacp"] = diagram("LACP Forms a Bundle and Keeps Checking It", 312, () =>
            seq([["Switch A", "b"], ["Switch B", "b"]], [
                [0, 1, "LACPDU on each cable: I am A", "a"],
                [1, 0, "LACPDU on each cable: I am B", "a"],
                ["note", 0, "same partner on both cables", "p"],
                ["note", 1, "both cables join", "g"],
                [1, 0, "repeat every 1 s (fast)", "s", { dash: "5 4" }],
                ["gap", "B stays silent for 3 intervals: A drops the member"],
            ], { x: 150, X: 570 }),
        "Fast rate: 3 s to notice. Slow rate (every 30 s): 90 s", "p");

        DIAGRAMS["d28-hash"] = diagram("The Hash Picks One Cable per Conversation", 260, () =>
            card2(16, 20, 150, 46, "laptop ...:37", "result 0", "b") + card2(16, 82, 150, 46, "till ...:20", "result 1", "a") + card2(16, 144, 150, 46, "phone ...:99", "result 0", "b") +
            card2(250, 76, 160, 58, "switch hashes", "src XOR dst XOR type", "p") +
            arr(168, 43, 246, 92, "b") + arr(168, 105, 246, 105, "a") + arr(168, 167, 246, 118, "b") +
            arr(412, 90, 556, 60, "b") + tag(484, 64, "cable 1", "b") + arr(412, 120, 556, 150, "a") + tag(484, 148, "cable 2", "a") +
            card2(560, 36, 144, 46, "laptop, phone", "share it", "b") + card2(560, 126, 144, 46, "till", "alone", "a"),
        "Traffic to the router ...:01. Load plays no part in the choice", "p");

        DIAGRAMS["d28-checks"] = diagram("Three Checks at the Door of an Untrusted Port", 280, () =>
            card(16, 80, 100, 44, "frame in", "b") + arr(118, 102, 140, 102, "b") +
            card2(144, 76, 150, 52, "DHCP server", "message?", "p") + arr(296, 102, 318, 102, "g") + tag(307, 66, "no", "g") +
            card2(322, 76, 150, 52, "ARP pair not in", "the table?", "p") + arr(474, 102, 496, 102, "g") + tag(485, 66, "no", "g") +
            card2(500, 76, 130, 52, "too many", "broadcasts?", "p") + arr(632, 102, 654, 102, "g") + tag(643, 66, "no", "g") + card(658, 80, 48, 44, "pass", "g") +
            arr(219, 130, 219, 166, "r") + arr(397, 130, 397, 166, "r") + arr(565, 130, 565, 166, "r") +
            tag(240, 148, "yes", "r") + tag(418, 148, "yes", "r") + tag(586, 148, "yes", "r") +
            card(169, 170, 100, 34, "drop", "r") + card(347, 170, 100, 34, "drop", "r") + card(515, 170, 100, 34, "drop", "r") +
            note(360, 30, "port4 table: 192.168.10.100 = 00:00:5e:00:53:99", "a", "middle", 12),
        "Trusted ports (router, servers) skip the first two checks");

        DIAGRAMS["d28-dot1x"] = diagram("802.1X: The Port Opens Only After the Server Says Yes", 344, () =>
            seq([["Device", "b"], ["Switch", "a"], ["RADIUS server", "g"]], [
                ["note", 1, "port: unauthorised", "r"],
                [1, 0, "EAPOL: who are you?", "a"],
                [0, 1, "EAPOL: my identity", "b"],
                [1, 2, "RADIUS Access-Request", "a"],
                [2, 0, "challenge and proof, relayed", "p", { dash: "5 4" }],
                [2, 1, "Access-Accept", "g"],
                ["note", 1, "port: authorised", "g"],
            ], { x: 100, X: 620 }),
        "EAPOL on the cable, RADIUS behind the switch; other traffic waits", "p");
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

    /* ---- 31. Mobile, Satellite and Other Wireless Networks */
    {
        DIAGRAMS["d31-cellular-path"] = diagram("Your Packets Cross a Radio, Then the Operator's Core", 270, () =>
            topo({
                ue: [70, 70, "Dora's phone", "a", "one IP address", "host"],
                bs: [230, 70, "gNB", "b", "radio on a mast", "ap"],
                upf: [390, 70, "UPF", "p", "forwards data", "router"],
                net: [535, 70, "Internet", "s", "", "cloud"],
                web: [656, 70, "Website", "g", "", "server"],
                amf: [230, 165, "AMF", "s", "access, movement", "switch"],
                smf: [390, 165, "SMF", "s", "sessions", "switch"],
            }, [
                ["ue", "bs", "radio", "a"], ["bs", "upf", "tunnel", "p"], ["upf", "net", "", "b"], ["net", "web", "", "b"],
                ["bs", "amf", "", "s", { dash: true }], ["upf", "smf", "", "s", { dash: true }], ["amf", "smf", "", "s", { dash: true }],
            ]), "Solid line: your data. Dashed line: the control messages that set it up");

        DIAGRAMS["d31-gtp-wrap"] = diagram("The Phone's Packet Rides Inside the Operator's Packet", 240, () =>
            note(18, 24, "On the radio: the phone's own packet", "b", "start", 11.5) +
            packet([["IP from the phone", "20 B", "b"], ["TCP and data", "up to 1444 B", "b", 2]], 18, 32, 684) +
            note(18, 108, "Between mast and gateway (1500-byte link)", "a", "start", 11.5) +
            packet([["Outer IP", "20 B", "a"], ["UDP 2152", "8 B", "a"], ["GTP-U + TEID", "8 B", "p"], ["the phone's whole packet", "up to 1464 B", "b", 3]], 18, 116, 684),
            "36 bytes of wrapping at least, so the inner packet must be smaller", "a");

        DIAGRAMS["d31-orbit-rtt"] = diagram("Height Sets the Least Possible Delay", 190, () =>
            hbars(20, 20, 680, [["GEO 35,786 km", 477.5, "r", "477.5 ms"], ["MEO 8,062 km", 107.6, "a", "107.6 ms"], ["LEO 550 km", 7.3, "g", "7.3 ms"]], { h: 24, gap: 14, labelW: 130 }),
            "Round trip over four radio legs, satellite overhead; real values are higher", "p");

        DIAGRAMS["d31-short-range"] = diagram("Pick a Radio by Data and Distance", 300, () =>
            card(250, 10, 220, 34, "What must it carry?", "a") +
            arr(300, 46, 120, 84, "b") + arr(360, 46, 360, 84, "b") + arr(420, 46, 600, 84, "b") +
            tag(190, 66, "sound", "b") + tag(360, 66, "readings, nearby", "b") + tag(530, 66, "readings, far", "b") +
            card2(20, 88, 200, 48, "Bluetooth Classic", "headset, about 10 m", "b") +
            card2(260, 88, 200, 48, "Battery powered", "tiny data", "p") +
            card2(500, 88, 200, 48, "LoRaWAN", "kilometres, below 1 GHz", "g") +
            arr(300, 138, 120, 180, "p") + arr(360, 138, 360, 180, "p") + arr(420, 138, 600, 180, "p") +
            card2(20, 184, 200, 48, "BLE", "phone talks to it", "g") +
            card2(260, 184, 200, 48, "Zigbee", "mesh, needs a hub", "g") +
            card2(500, 184, 200, 48, "Thread", "IPv6 mesh, border router", "g"),
            "None of these is for browsing: they save power or add range by sending little");

        DIAGRAMS["d31-backup-paths"] = diagram("One Router, Two Ways Out", 280, () =>
            topo({
                pc: [70, 115, "Laptop", "b", "192.168.10.37", "host"],
                r: [235, 115, "Router", "a", "shop", "router"],
                isp: [420, 55, "ISP", "b", "NorthLine", "router"],
                mob: [420, 180, "Mobile", "p", "100.64.31.1", "router"],
                web: [640, 115, "Website", "g", "203.0.113.10", "server"],
            }, [
                ["pc", "r", "", "b"], ["r", "isp", "wan0, metric 0", "a"], ["r", "mob", "wan1, metric 200", "p", { dash: true }],
                ["isp", "web", "sees 198.51.100.7", "a"], ["mob", "web", "sees 192.0.2.105", "p", { dash: true }],
            ]), "The backup waits; when used, the website sees a different address", "p");
    }

    /* ---- 32. The IPv4 Header, Fragmentation and Path MTU */
    {
        DIAGRAMS["d32-header"] = diagram("A Plain IPv4 Header Is Five Rows of 32 Bits", 264, () =>
            fields([
                [["Version", 4, "b"], ["IHL", 4, "b"], ["DSCP", 6, "p"], ["ECN", 2, "p"], ["Total length", 16, "b"]],
                [["Identification", 16, "a"], ["Flags", 3, "a"], ["Fragment offset", 13, "a"]],
                [["TTL", 8, "r"], ["Protocol", 8, "b"], ["Header checksum", 16, "s"]],
                [["Source address", 32, "g"]],
                [["Destination address", 32, "g"]],
            ], 18, 14, 684, { h: 34 }), "20 bytes without options; the amber row is used for fragmentation", "a");

        DIAGRAMS["d32-4000"] = diagram("4,000 Bytes Become Three Packets on a 1,500-Byte Link", 290, () =>
            note(18, 18, "original datagram: 4000 bytes", "", "start", 11.5) +
            packet([["IP header", "20", "s", 1.3], ["data", "3980 bytes", "b", 9]], 18, 26, 684) +
            note(18, 102, "after fragmentation", "", "start", 11.5) +
            packet([["IP", "20", "s", 2], ["data 0–1479", "offset 0, MF 1", "a", 6]], 18, 110, 232) +
            packet([["IP", "20", "s", 2], ["data 1480–2959", "offset 185, MF 1", "a", 6]], 262, 110, 232) +
            packet([["IP", "20", "s", 1.6], ["2960–3979", "offset 370, MF 0", "g", 4]], 506, 110, 196) +
            note(134, 186, "1500 bytes", "a", "middle", 11) + note(378, 186, "1500 bytes", "a", "middle", 11) + note(604, 186, "1040 bytes", "g", "middle", 11),
        "Two extra headers: 4040 bytes on the wire. Offset = byte position ÷ 8", "a");

        DIAGRAMS["d32-decision"] = diagram("A Router With a Narrower Link Has Two Choices", 290, () =>
            card(260, 14, 200, 38, "1500 bytes, next MTU 1400", "b", 11.5) + arr(360, 54, 360, 74, "a") +
            card(290, 78, 140, 36, "DF bit set?", "a") +
            arr(288, 96, 184, 140, "b") + tag(232, 112, "no", "b") + arr(432, 96, 536, 140, "a") + tag(490, 112, "yes", "a") +
            card2(60, 144, 250, 48, "Cut into fragments", "1396 + 124 bytes", "b") +
            card2(410, 144, 250, 48, "Drop the packet", "ICMP type 3 code 4", "r") +
            note(185, 214, "destination rebuilds", "", "middle", 11) + note(535, 214, "sender learns mtu 1400", "g", "middle", 11),
        "Modern hosts set DF, so the right-hand branch is the normal one", "g");

        DIAGRAMS["d32-blackhole"] = diagram("Small Packets Pass, Full-Size Packets Vanish", 270, () =>
            topo({
                web: [84, 80, "Web", "b", "203.0.113.10", "server"],
                core: [290, 80, "Core", "b", "192.0.2.2", "router"],
                isp: [460, 80, "ISP", "b", "198.51.100.1", "router"],
                pc: [636, 80, "Laptop", "b", "192.168.10.37", "host"],
            }, [["web", "core", "", "b"], ["core", "isp", "max 1400", "r", { dash: "5 4" }], ["isp", "pc", "", "b"]]) +
            card(60, 150, 280, 34, "1500-byte data: dropped, no ICMP", "r", 11.5) + card(380, 150, 280, 34, "handshake and headers: pass", "g", 11.5),
        "The connection opens, then hangs: a black hole", "r");

        DIAGRAMS["d32-clamp"] = diagram("The Router Lowers the MSS While the Connection Opens", 280, () =>
            seq([["Laptop", "b"], ["Shop router", "p"], ["Web", "g"]], [
                [0, 1, "SYN mss 1460", "b"],
                [1, 2, "SYN mss 1360", "a"],
                [2, 1, "SYN-ACK mss 1460", "g"],
                [1, 0, "SYN-ACK mss 1360", "a"],
            ], { x: 90, X: 630 }), "Both ends now send segments that fit 1400: 1360 + 40", "g");
    }

    /* ---- 33. Address Planning: VLSM, Aggregation and Special Ranges */
    {
        DIAGRAMS["d33-vlsm"] = diagram("Largest First Leaves No Gaps in the Workshop /24", 250, () => {
            const X = (a) => 20 + a * 2.65625;
            const part = (a, n, k, label) => box(X(a), 40, n * 2.65625 - 2, 48, k, 4) + (label ? mid(X(a + n / 2), 68, label, k, 11.5) : "");
            return note(20, 28, "192.168.30.0/24", "", "start", 12) + part(0, 64, "a", "/26 bench") + part(64, 32, "g", "/27 office") + part(96, 32, "g", "/27 guests") +
                part(128, 8, "p", "") + part(136, 4, "b", "") + part(140, 116, "s", "free: 116") +
                note(X(0), 104, ".0", "", "start") + note(X(64), 104, ".64", "") + note(X(96), 104, ".96", "") + note(700, 104, ".255", "", "end") +
                arr(X(132), 150, X(132), 94, "p") + mid(X(132) - 70, 140, "/29 test rigs .128", "p", 11.5) + arr(X(138), 166, X(138), 94, "b") + mid(X(138) + 34, 180, "/30 link .136", "b", 11.5);
        }, "Each block starts on a multiple of its own size", "g");

        DIAGRAMS["d33-bits"] = diagram("Count the Shared Leading Bits to Find the Summary", 270, () =>
            table(150, 14, [["Block", 190], ["Third octet in bits", 230]], [
                ["192.168.16.0/24", "00010 000"], ["192.168.17.0/24", "00010 001"], ["...", "00010 ..."], ["192.168.23.0/24", "00010 111"],
            ], { rowH: 26 }) +
            pill(150, 164, 420, 28, "shared: 8 + 8 + 5 = 21 bits  →  192.168.16.0/21", "g"),
            "Three bits differ, so the summary holds 2 × 2 × 2 = 8 blocks", "g");

        DIAGRAMS["d33-discard"] = diagram("Without a Discard Route a Summary Can Loop", 260, () =>
            panel(14, 12, 336, 190, "DEFAULT ROUTE ONLY", "r") + card(34, 76, 100, 40, "up", "b") + card(230, 76, 100, 40, "site", "b") +
            curve("M 130 74 Q 182 58 232 74", "r") + curve("M 232 120 Q 182 154 132 120", "r") + mid(182, 62, "/16", "r", 11) + mid(182, 156, "default", "r", 11) + mid(182, 184, "10.20.9.9 bounces until TTL 0", "r", 11) +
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
                note(20, 190, "A part of an octet is drawn as a whole one. 192.0.2/24, 198.18/15 and 198.51.100/24 are not drawn", "", "start", 10.5);
        }, "Most of the line is ordinary public space: special blocks have their own rules", "b");

        DIAGRAMS["d33-plan"] = diagram("One Block per Site Makes One Route per Site", 250, () =>
            card(270, 12, 180, 34, "10.0.0.0/8", "b") +
            [["Harbour Street", "10.31.0.0/16", "a"], ["Mill Lane", "10.32.0.0/16", "a"], ["Next site", "10.33.0.0/16", "s"], ["Hosting", "10.20.0.0/16", "g"]].map(([t, s, k], i) => seg(360, 48, 96 + i * 176, 76, "s") + card2(20 + i * 176, 78, 152, 46, t, s, k)).join("") +
            seg(96, 126, 96, 140, "s") + card(20, 142, 152, 24, ".10 staff", "a") + card(20, 168, 152, 24, ".20 guests, .50 tills", "a") +
            seg(272, 126, 272, 140, "s") + card(196, 142, 152, 24, ".10 staff", "a") +
            seg(624, 126, 624, 140, "s") + card(548, 142, 152, 24, ".1 web, .2 database", "g"),
            "Proposal: second number = site, third number = purpose", "g");
    }

    /* ---- 34. ICMP in Depth */
    {
        DIAGRAMS["d34-message"] = diagram("One ICMP Header Serves Echo and Errors", 300, () =>
            fields([
                [["Type", 8, "a"], ["Code", 8, "a"], ["Checksum", 16, "s"]],
                [["Depends on the type (32 bits)", 32, "p"]],
            ], 18, 12, 684) +
            note(18, 110, "ECHO", "g", "start", 11) + packet([["type 8 / 0", "1 byte", "a"], ["code 0", "1 byte", "a"], ["checksum", "2 bytes", "s"], ["identifier, sequence", "4 bytes", "p"], ["your data", "echoed back", "g", 2]], 18, 116, 684, { h: 28 }) +
            note(18, 180, "ERROR", "r", "start", 11) + packet([["type 3 / 11", "1 byte", "a"], ["reason", "1 byte", "a"], ["checksum", "2 bytes", "s"], ["unused or MTU", "4 bytes", "p"], ["your dropped packet", "IP header + ports + more", "r", 2]], 18, 186, 684, { h: 28 }),
        "The first 4 bytes always mean the same; an error carries a quote of your packet", "a");

        DIAGRAMS["d34-send-or-not"] = diagram("A Router Asks Before It Reports", 280, () =>
            card(16, 40, 110, 44, "drop packet", "r") + arr(128, 62, 158, 62, "a") +
            card2(162, 36, 150, 52, "ICMP error?", "or bcast, fragment", "p") + arr(314, 62, 358, 62, "a") + tag(336, 50, "no", "g") +
            card2(362, 36, 150, 52, "Budget left?", "rate limit", "p") + arr(514, 62, 558, 62, "g") + tag(536, 50, "yes", "g") +
            card2(562, 36, 142, 52, "Send error", "to the source", "g") +
            arr(237, 90, 237, 146, "r") + tag(237, 118, "yes", "r") + card2(150, 150, 174, 48, "Stay silent", "never report", "s") +
            arr(437, 90, 437, 146, "r") + tag(437, 118, "no", "r") + card2(350, 150, 174, 48, "Stay silent", "count it only", "s"),
        "Silence can be a rule or a limit, so it does not prove that nothing happened", "p");

        DIAGRAMS["d34-redirect"] = diagram("A Redirect Teaches the Laptop a Shortcut", 320, () =>
            seq([["Laptop .37", "b"], ["Shop router .1", "a"], ["Second router .2", "g"]], [
                [0, 1, "echo, seq 2", "b"],
                [1, 2, "forwards it anyway", "a"],
                [1, 0, "redirect: use .2", "p"],
                [0, 2, "next packet goes direct", "g"],
                ["note", 0, "cached 300 s", "p"],
            ], { x: 110, X: 610 }), "The packet is not lost; only the next ones take the better first hop", "p");

        DIAGRAMS["d34-variants"] = diagram("Same Path, Three Probes, Three Answers", 280, () => {
            const cols = [["Probe", 150], ["Hops 1 to 3", 120], ["Hop 4 (web)", 140], ["At the end the web says", 230]];
            return table(40, 20, cols, [
                ["UDP 33434+", "answer", "* dropped", "(port unreachable)"],
                ["ICMP echo (-I)", "answer", "* dropped", "(echo reply)"],
                ["TCP 443 (-T)", "answer", "23.3 ms", "SYN-ACK"],
            ], { hl: { "0,2": "r", "1,2": "r", 2: "g" }, rowH: 34 }) +
            note(360, 182, "Test rule on the core router: drop UDP 33434-33534 and echo to the web server", "", "middle", 11);
        }, "Trace with the protocol and port that your real traffic uses", "g");

        DIAGRAMS["d34-ecmp"] = diagram("One Hop Number, Two Routers", 290, () =>
            topo({
                lap: [60, 110, "Laptop", "b", "", "host"],
                nl: [220, 110, "ISP", "a", "hashes the flow", "router"],
                ra: [390, 52, "RA", "g", "192.0.2.10", "router"],
                rb: [390, 172, "RB", "p", "192.0.2.18", "router"],
                core: [540, 110, "Core", "b", "192.0.2.2", "router"],
                web: [650, 110, "Web", "g", "", "server"],
            }, [
                ["lap", "nl", "", "b"],
                ["nl", "ra", "flow A", "g", { arrow: true }],
                ["nl", "rb", "flow B", "p", { arrow: true }],
                ["ra", "core", "", "g"],
                ["rb", "core", "", "p"],
                ["core", "web", "", "b"],
            ]), "Traceroute hop 3 can show either router, or both on one line", "a");
    }

    /* ---- 35. DHCP in Depth */
    {
        DIAGRAMS["d35-message"] = diagram("The Server's Answer Lives in Fixed Fields Plus Options", 342, () =>
            fields([
                [["op 1", 8, "b"], ["htype 1", 8, "b"], ["hlen 1", 8, "b"], ["hops 1", 8, "b"]],
                [["xid: matches reply to request (4 bytes)", 32, "a"]],
                [["secs 2", 16, "b"], ["flags 2", 16, "b"]],
                [["ciaddr: address the client already uses", 32, "b"]],
                [["yiaddr: the address offered to you", 32, "g"]],
                [["siaddr: next server, for network boot", 32, "s"]],
                [["giaddr: relay agent, 0.0.0.0 if none", 32, "p"]],
                [["chaddr: client hardware address (16 bytes)", 32, "b"]],
                [["sname 64 bytes + file 128 bytes, for network boot", 32, "s"]],
                [["options: cookie, type, mask, router, DNS, lease ...", 32, "g"]],
            ], 18, 10, 684, { h: 25 }), "236 fixed bytes, a 4-byte cookie, then options of any length");

        DIAGRAMS["d35-states"] = diagram("A Client Asks One Server First and Anyone Later", 300, () =>
            card(18, 40, 128, 40, "INIT", "s") + arr(148, 60, 204, 60, "a") + tag(176, 30, "DISCOVER", "a") +
            card(208, 40, 128, 40, "SELECTING", "b") + arr(338, 60, 394, 60, "a") + tag(366, 30, "REQUEST", "a") +
            card(398, 40, 128, 40, "REQUESTING", "b") + arr(528, 60, 570, 60, "g") + tag(549, 30, "ACK", "g") +
            card(574, 40, 128, 40, "BOUND", "g") +
            arr(638, 82, 638, 156, "a") + note(626, 112, "T1: unicast to its server", "a", "end") +
            card(574, 160, 128, 40, "RENEWING", "a") + arr(572, 180, 468, 180, "a") + tag(520, 160, "T2", "a") +
            card(338, 160, 128, 40, "REBINDING", "r") + note(402, 218, "broadcast to any server", "r", "middle") +
            arr(336, 180, 90, 180, "r", "5 4") + tag(214, 160, "lease over or NAK", "r") + arr(82, 176, 82, 84, "r", "5 4") +
            note(360, 138, "ACK while renewing or rebinding: back to BOUND", "g", "middle"),
            "T1 = 50% of the lease, T2 = 87.5%: defaults the server may change", "p");

        DIAGRAMS["d35-relay"] = diagram("The Relay's Address Tells the Server Which Pool to Use", 270, () =>
            topo({
                guest: [90, 80, "Guest", "b", "00:..:c8", "host"],
                relay: [360, 80, "Relay", "a", "shop router", "router"],
                server: [625, 80, "Server", "g", "192.168.10.20", "server"],
            }, [["guest", "relay", "broadcast", "b"], ["relay", "server", "unicast", "a"]]) +
            card(150, 146, 420, 32, "relay adds giaddr = 192.168.20.1", "p") +
            card(150, 184, 420, 32, "server picks the 192.168.20.x pool", "g"),
            "Renewals skip the relay: client to server must be routed and allowed", "a");

        DIAGRAMS["d35-conflict"] = diagram("A Check Before the Offer Stops a Duplicate Address", 270, () =>
            panel(14, 12, 336, 196, "PING CHECK ON", "g") + card(34, 56, 296, 32, "server pings .100", "b") + arr(182, 90, 182, 108, "a") +
            card(34, 110, 296, 32, "an echo reply comes back", "a") + arr(182, 144, 182, 162, "g") + card(34, 164, 296, 32, "offers .101 instead", "g") +
            panel(370, 12, 336, 196, "PING CHECK OFF", "r") + card(390, 56, 296, 32, "server trusts its own list", "b") + arr(538, 90, 538, 108, "r") +
            card(390, 110, 296, 32, "offers .100", "a") + arr(538, 144, 538, 162, "r") + card(390, 164, 296, 32, "two machines use .100", "r"),
            "The list only knows its own leases, not addresses typed by hand", "a");

        DIAGRAMS["d35-redundancy"] = diagram("A Split Range Shares Nothing, Failover Shares the Leases", 270, () =>
            panel(14, 12, 336, 196, "SPLIT SCOPE", "b") + card2(34, 56, 140, 56, "Server A", ".100 to .149", "b") + card2(190, 56, 140, 56, "Server B", ".150 to .199", "a") +
            note(182, 140, "two ranges, two lease lists", "", "middle") + note(182, 166, "A dies: only B's range is left", "r", "middle") +
            panel(370, 12, 336, 196, "FAILOVER", "g") + card2(390, 56, 120, 56, "Server A", "same range", "b") + card2(566, 56, 120, 56, "Server B", "same range", "a") +
            seg(512, 84, 564, 84, "g") + note(538, 130, "TCP 647", "g", "middle") + note(538, 156, "one lease list, kept on both", "", "middle") + note(538, 182, "A dies: B knows every lease", "g", "middle"),
            "A split needs spare room on each side; failover needs a matched pair", "p");
    }

    /* ---- 36. NAT in Depth and NAT Traversal */
    {
        DIAGRAMS["d36-mapping"] = diagram("One Socket, Two Destinations, One Port or Two", 250, () =>
            panel(14, 12, 340, 176, "PORT KEPT", "g") + card(30, 90, 116, 40, "laptop :50000", "b") +
            arr(148, 100, 214, 74, "g") + arr(148, 120, 214, 148, "g") + card2(218, 52, 124, 46, "web .10", "sees :50000", "g") + card2(218, 126, 124, 46, "resolver .153", "sees :50000", "g") +
            panel(366, 12, 340, 176, "masquerade random", "r") + card(382, 90, 116, 40, "laptop :50000", "b") +
            arr(500, 100, 566, 74, "r") + arr(500, 120, 566, 148, "r") + card2(570, 52, 124, 46, "web .10", "sees :56086", "r") + card2(570, 126, 124, 46, "resolver .153", "sees :63538", "r"),
        "A port learned from one server is only useful if the next one sees it too", "p");

        DIAGRAMS["d36-ports"] = diagram("A Port Runs Out per Destination", 230, () =>
            table(60, 16, [["Laptop port", 130], ["Destination", 250], ["Outside port", 180]], [
                ["50001", "203.0.113.10:3478", "40001"],
                ["50002", "203.0.113.10:3478", "40000"],
                ["50003", "203.0.113.10:3478", "none: dropped"],
                ["50004", "203.0.113.153:3478", "40000 again"],
            ], { hl: { 2: "r", "3,2": "g" }, title: "OUTSIDE PORTS ALLOWED: 40000 AND 40001" }),
        "The limit is per destination address and port, not for the whole NAT", "a");

        DIAGRAMS["d36-hairpin"] = diagram("A Hairpin Needs the Source Rewritten Too", 270, () =>
            panel(14, 12, 340, 196, "DESTINATION ONLY", "r") +
            card(30, 62, 90, 34, "laptop .37", "b") + card(244, 62, 90, 34, "till .20", "b") + card(137, 140, 90, 34, "router", "s") +
            arr(100, 100, 150, 136, "a") + arr(214, 136, 264, 100, "a") + arr(240, 72, 124, 72, "r") + note(182, 62, "reply goes direct", "r", "middle") + note(182, 198, "laptop answers with a reset", "r", "middle") +
            panel(366, 12, 340, 196, "BOTH REWRITTEN", "g") +
            card(382, 62, 90, 34, "laptop .37", "b") + card(596, 62, 90, 34, "till .20", "b") + card(489, 140, 90, 34, "router", "g") +
            arr(440, 100, 492, 136, "a") + arr(560, 136, 612, 100, "a") + arr(636, 100, 582, 150, "g") + arr(486, 150, 414, 100, "g") + note(534, 198, "reply returns through router", "g", "middle"),
        "The till must see the router as the caller, or it replies around it", "a");

        DIAGRAMS["d36-punch"] = diagram("Each Outgoing Packet Opens the Way for the Other Side", 330, () =>
            seq([["Laptop", "b"], ["Shop NAT", "a"], ["Mill NAT", "a"], ["Bench PC", "b"]], [
                [0, 1, "laptop sends", "b"],
                [1, 2, "no line yet", "r", { lost: true }],
                [3, 2, "bench sends", "b"],
                [2, 1, "matches", "g"],
                [1, 0, "delivered", "g"],
                [0, 3, "laptop sends again", "g"],
            ], { x: 90, X: 630, step: 32 }), "Only the first packet is lost, if neither NAT changes its port", "g");

        DIAGRAMS["d36-ice"] = diagram("A Relayed Path Scores Far Below Any Direct One", 190, () =>
            hbars(20, 24, 680, [["host", 2130706431, "g", "2,130,706,431"], ["server-reflexive", 1694498815, "b", "1,694,498,815"], ["relayed", 16777215, "r", "16,777,215"]], { labelW: 130, textW: 110 }),
        "ICE checks the highest priority pairs first; the relay is the last resort", "p");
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

    /* ---- 38. Neighbour Discovery, SLAAC and DHCPv6 */
    {
        DIAGRAMS["d38-solicited-node"] = diagram("The Last 24 Bits Pick the Group", 270, () =>
            card2(18, 20, 330, 48, "fe80::200:5eff:fe00:5320", "till, link-local", "b") + card2(372, 20, 330, 48, "2001:db8:a:0:200:5eff:fe00:5320", "till, global", "b") +
            arr(183, 70, 300, 98, "p") + arr(537, 70, 420, 98, "p") + card2(250, 102, 220, 46, "00:53:20", "last 24 bits of both", "p") +
            arr(300, 150, 200, 165, "a") + card2(30, 168, 300, 44, "ff02::1:ff00:5320", "solicited-node group", "a") + card2(390, 168, 300, 44, "33:33:ff:00:53:20", "Ethernet destination", "g") +
            arr(332, 190, 386, 190, "g"),
        "Two addresses with the same tail share one group and one MAC", "a");

        DIAGRAMS["d38-cache-states"] = diagram("An Entry Is Tested Only When It Is Used", 290, () =>
            card2(20, 28, 180, 46, "INCOMPLETE", "3 questions, 1 s apart", "p") + card2(270, 28, 180, 46, "REACHABLE", "about 30 s", "g") + card2(520, 28, 180, 46, "STALE", "waits for traffic", "s") +
            arr(202, 51, 266, 51, "g") + tag(234, 40, "answer", "g") + arr(452, 51, 516, 51, "s") + tag(484, 40, "time", "") +
            card2(520, 150, 180, 46, "DELAY", "5 s for proof", "a") + card2(270, 150, 180, 46, "PROBE", "3 unicast, 1 s apart", "a") + card2(20, 150, 180, 46, "FAILED", "gave up", "r") +
            arr(610, 76, 610, 146, "a") + note(602, 116, "you send", "a", "end") + arr(516, 173, 454, 173, "a") + tag(486, 162, "no proof", "a") +
            arr(266, 173, 204, 173, "r") + tag(235, 162, "silence", "r") + arr(360, 146, 360, 78, "g") + note(352, 116, "answer", "g", "end") +
            arr(548, 148, 440, 78, "g") + note(490, 104, "proof", "g", "start") +
            arr(110, 76, 110, 146, "r") + note(118, 116, "no answer", "r", "start"),
        "STALE is normal: nothing is checked until you send", "g");

        DIAGRAMS["d38-ra-flags"] = diagram("The RA Flags Decide Who Gives What", 230, () =>
            table(30, 16, [["Flags set", 150], ["Address from", 260], ["DNS from", 250]], [["A", "SLAAC", "RDNSS in the RA"], ["A + O", "SLAAC", "DHCPv6 (stateless)"], ["M", "DHCPv6 (stateful)", "DHCPv6"], ["M + A", "SLAAC and DHCPv6", "DHCPv6"]], { hl: { 0: "g" }, rowH: 28 }),
        "Default router: always from the RA, never from DHCPv6", "a");

        DIAGRAMS["d38-dhcpv6"] = diagram("Four Messages Give a Recorded Address", 260, () =>
            seq([["Client", "b"], ["Server", "g"]], [
                [0, 1, "Solicit → ff02::1:2 (port 547)", "b"],
                [1, 0, "Advertise → client (port 546)", "g"],
                [0, 1, "Request", "a"],
                [1, 0, "Reply: address, lifetimes, DNS", "g"],
            ], { x: 120, X: 600 }), "Rapid Commit shortens this to Solicit and Reply", "p");

        DIAGRAMS["d38-filter"] = diagram("Block All ICMPv6 and the Link Stops", 260, () =>
            panel(14, 12, 336, 180, "DROP ALL ICMPv6", "r") + card(34, 56, 296, 30, "NS / NA: router not found", "r") + card(34, 94, 296, 30, "RS / RA: no new address", "r") + card(34, 132, 296, 30, "Packet Too Big: large data lost", "r") +
            panel(370, 12, 336, 180, "ALLOW BY JOB", "g") + card(390, 56, 296, 30, "NS, NA, RS, RA with hop limit 255", "g") + card(390, 94, 296, 30, "error types 1, 2, 3, 4", "g") + card(390, 132, 296, 30, "echo and group reports", "g"),
        "Filter by message type, never the whole protocol", "p");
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

    /* ---- 40. Multicast, Broadcast and Anycast */
    {
        DIAGRAMS["d40-four-ways"] = diagram("Four Ways to Choose Who Receives a Packet", 340, () => {
            const one = (x, y, title, k, got, words) => {
                let s = panel(x, y, 338, 128, title, k) + card(x + 14, y + 62, 72, 34, "sender", "a");
                ["A", "B", "C"].forEach((n, i) => {
                    const cy = y + 36 + i * 30;
                    const yes = got.includes(n);
                    s += card(x + 190, cy, 134, 24, n + (yes ? words : ": nothing"), yes ? "g" : "s");
                    if (yes) s += arr(x + 90, y + 79, x + 186, cy + 12, "g");
                });
                return s;
            };
            return one(14, 10, "UNICAST: one", "b", ["B"], ": gets it") + one(368, 10, "BROADCAST: all", "a", ["A", "B", "C"], ": gets it") +
                one(14, 148, "MULTICAST: members", "p", ["A", "C"], ": member") + one(368, 148, "ANYCAST: nearest copy", "g", ["A"], ": nearest");
        }, "Anycast: A, B and C share one address, and routing delivers to one of them", "g");

        DIAGRAMS["d40-broadcast-reach"] = diagram("A Broadcast Stays on Its Own Side of the Router", 290, () =>
            topo({
                laptop: [80, 60, "Laptop", "a", ".37 sends", "host"],
                sw: [300, 60, "Switch", "a", "floods", "switch"],
                till: [300, 180, "Till", "g", "gets it", "host"],
                spare: [80, 180, "Spare port 4", "g", "gets it", "host"],
                router: [500, 60, "R", "b", "gets it, stops", "router"],
                guest: [640, 180, "Guest phone", "s", "hears nothing", "host"],
            }, [
                ["laptop", "sw", "ff:ff:…", "a", { arrow: true }],
                ["sw", "till", "", "g", { arrow: true }],
                ["sw", "spare", "", "g", { arrow: true }],
                ["sw", "router", "copy", "g", { arrow: true }],
                ["router", "guest", "no", "r", { dash: true }],
            ]), "Staff LAN 192.168.10.0/24 hears it; guest network 192.168.20.0/24 does not", "a");

        DIAGRAMS["d40-mac-map"] = diagram("Only 23 Bits of the Group Reach the MAC Address", 290, () =>
            note(18, 20, "IPv4 group 239.129.2.3 (32 bits)", "b", "start", 12) +
            fields([[["1110", 4, "s"], ["lost: 5", 5, "r"], ["low 23 bits: copied", 23, "g"]]], 18, 28, 684, { ruler: false }) +
            arr(470, 80, 470, 130, "g") + tag(470, 108, "copy 23 bits", "g") +
            note(18, 124, "Ethernet MAC (48 bits)", "b", "start", 12) +
            fields([[["01:00:5e then a 0 bit (25, fixed)", 25, "b"], ["the same 23 bits", 23, "g"]]], 18, 134, 684, { bits: 48, ruler: false }) +
            note(360, 196, "239.1.2.3 and 239.129.2.3 both give 01:00:5e:01:02:03", "a", "middle", 12),
        "5 bits are lost, so 32 groups share one MAC address", "r");

        DIAGRAMS["d40-igmp"] = diagram("A Host Joins, Answers Queries and Leaves", 344, () =>
            seq([["Till", "a"], ["Querier", "b"]], [
                [0, 1, "report: I want 239.1.2.3", "a", { time: "join" }],
                [1, 0, "general query: who wants what?", "b", { time: "125 s" }],
                [0, 1, "report: still 239.1.2.3", "a", { time: "≤10 s" }],
                [0, 1, "leave 239.1.2.3", "r", { time: "later" }],
                [1, 0, "query for 239.1.2.3 only", "b"],
                ["note", 1, "no answer: stop sending", "p"],
            ], { x: 150, X: 590, step: 34 }), "Queries keep the list fresh; a leave shortens the wait", "p");

        DIAGRAMS["d40-anycast"] = diagram("One Address on Two Routers, Cost Picks One", 300, () =>
            topo({
                r1: [120, 120, "R1", "a", "client", "router"],
                r2: [380, 50, "R2", "g", "192.0.2.153", "router"],
                r3: [600, 160, "R3", "b", "192.0.2.153", "router"],
            }, [
                ["r1", "r2", "cost 10", "g", { arrow: true }],
                ["r2", "r3", "cost 10", "s"],
                ["r1", "r3", "cost 30", "s", { dash: true }],
            ]) + note(360, 220, "R1 → R2: cost 10  |  R1 → R3: 20 via R2, 30 direct", "a", "middle", 12),
        "R1 sends to R2. If R2 is out of reach, the same address leads to R3", "g");
    }

    /* ---- 41. Forwarding and Routing Tables in Depth */
    {
        DIAGRAMS["d41-planes"] = diagram("Many Candidates Go In, One Route per Prefix Comes Out", 270, () =>
            panel(14, 12, 440, 196, "CONTROL PLANE: builds", "p") +
            card(28, 56, 120, 32, "static: /16", "b") + card(28, 100, 120, 32, "OSPF: /24", "b") + card(28, 144, 120, 32, "RIP: /24", "b") +
            arr(150, 72, 196, 100, "s") + arr(150, 116, 196, 116, "s") + arr(150, 160, 196, 132, "s") +
            card2(200, 88, 110, 56, "RIB", "all 3 offers", "p") + arr(312, 116, 332, 116, "a") +
            card2(336, 88, 106, 56, "best", "per prefix", "a") + arr(444, 116, 484, 116, "a") +
            panel(470, 12, 236, 196, "DATA PLANE: reads", "g") +
            card2(488, 66, 200, 56, "FIB", "/16 static, /24 OSPF", "g") + arr(588, 124, 588, 148, "g") +
            card2(488, 152, 200, 44, "send", "interface + next-hop MAC", "g"),
        "The RIP /24 stays in the RIB as a spare. Packets never see it.", "p");

        DIAGRAMS["d41-resolve"] = diagram("A Far Next Hop Is Looked Up Until It Names a Neighbour", 230, () =>
            card2(14, 30, 210, 64, "203.0.113.0/24", "next hop 10.0.0.9", "b") + arr(226, 62, 252, 62, "a") +
            card2(256, 30, 208, 64, "10.0.0.9/32", "via 10.1.1.2, eth1", "p") + arr(466, 62, 492, 62, "g") +
            card2(496, 30, 210, 64, "203.0.113.0/24", "via 10.1.1.2, eth1", "g") +
            note(119, 122, "1. route from BGP", "", "middle", 11) + note(360, 122, "2. look up the next hop", "", "middle", 11) + note(601, 122, "3. installed in the FIB", "", "middle", 11),
        "The repeat happens when the table is built, not for every packet", "g");

        DIAGRAMS["d41-ecmp"] = diagram("A Hash Pins Each Flow to One Path", 262, () =>
            card2(14, 34, 176, 52, "connection 1", "source port 40001", "a") + card2(14, 126, 176, 52, "connection 2", "source port 40003", "b") +
            arr(192, 60, 272, 94, "a") + arr(192, 152, 272, 118, "b") +
            card2(276, 74, 150, 64, "hash", "addresses, ports", "p") +
            arr(428, 90, 516, 60, "a") + arr(428, 122, 516, 152, "b") +
            card2(520, 34, 186, 52, "wan2 SouthWave", "all of connection 1", "a") + card2(520, 126, 186, 52, "wan0 NorthLine", "all of connection 2", "b"),
        "Same fields, same path: one connection never uses two lines", "a");

        DIAGRAMS["d41-policy"] = diagram("Rules Choose the Table, and the Table Chooses the Path", 270, () =>
            table(14, 14, [["Priority", 70], ["Rule", 220]], [["0", "from all: table local"], ["1000", "from .20.0/24: table 100"], ["32766", "from all: table main"]], { title: "ip rule (read top down)", hl: { 1: "a", 2: "b" } }) +
            arr(306, 82, 362, 58, "a") + arr(306, 108, 362, 154, "b") +
            card2(366, 30, 150, 56, "table 100", "default", "a") + card2(366, 130, 150, 56, "table main", "default", "b") +
            arr(518, 58, 556, 58, "a") + arr(518, 158, 556, 158, "b") +
            card2(560, 30, 146, 56, "SouthWave", "guests", "a") + card2(560, 130, 146, 56, "NorthLine", "everyone else", "b"),
        "If a table has no match, the next rule is tried", "p");

        DIAGRAMS["d41-asym"] = diagram("Strict Checking Drops a Reply on the Other Line", 290, () =>
            topo({
                shop: [110, 112, "Shop", "p", "best way back: wan0", "router"],
                north: [350, 52, "ISP", "b", "NorthLine", "router"],
                south: [350, 172, "ISP 2", "a", "SouthWave", "router"],
                core: [600, 112, "Core", "b", "return route: /32", "router"],
            }, [
                ["shop", "north", "wan0: request", "b", { arrow: true }],
                ["north", "core", "", "b", { arrow: true }],
                ["core", "south", "", "a", { arrow: true }],
                ["south", "shop", "wan2: reply", "r", { arrow: true }],
            ]), "rp_filter 1: the reply came in on wan2, not wan0, so it is dropped", "r");
    }

    /* ---- 42. Routing Algorithms: Distance Vector and Link State */
    {
        DIAGRAMS["d42-graph"] = diagram("The Cheapest Path to E Uses Four Links", 300, () =>
            topo({
                A: [70, 120, "A", "a", "", "router"],
                B: [260, 50, "B", "a", "", "router"],
                C: [260, 190, "C", "a", "", "router"],
                D: [460, 120, "D", "a", "", "router"],
                E: [640, 120, "E", "g", "", "router"],
            }, [["A", "B", "4", "s", { dash: "5 4" }], ["A", "C", "1", "a"], ["C", "B", "2", "a"], ["B", "D", "1", "a"], ["C", "D", "5", "s", { dash: "5 4" }], ["D", "E", "3", "a"]]),
        "A to E: 1 + 2 + 1 + 3 = 7. Through A-B it would be 8, through C-D 9", "a");

        DIAGRAMS["d42-horizon"] = diagram("What r2 Tells r1 About r1's Own LAN", 250, () =>
            panel(14, 12, 222, 170, "NO PROTECTION", "r") + card(34, 62, 182, 34, "10.1.1.0/24 = 2", "r") + note(125, 126, "r1 may believe it", "", "middle", 11) + note(125, 146, "after losing its LAN", "", "middle", 11) +
            panel(249, 12, 222, 170, "SPLIT HORIZON", "a") + card(269, 62, 182, 34, "line left out", "s") + note(360, 126, "nothing to believe", "", "middle", 11) + note(360, 146, "84-byte message", "", "middle", 11) +
            panel(484, 12, 222, 170, "POISONED REVERSE", "g") + card(504, 62, 182, 34, "10.1.1.0/24 = 16", "g") + note(595, 126, "says: not via me", "", "middle", 11) + note(595, 146, "124-byte message", "", "middle", 11),
        "Poisoned reverse costs bytes and breaks a two-router loop at once", "g");

        DIAGRAMS["d42-flood"] = diagram("A New LSA Is Forwarded Once, Then Stops", 290, () =>
            topo({
                r2: [360, 50, "r2", "a", "", "router"],
                r1: [170, 170, "r1", "b", "stores, forwards", "router"],
                r3: [550, 170, "r3", "b", "stores, forwards", "router"],
            }, [["r2", "r1", "new: seq 3", "a", { arrow: true }], ["r2", "r3", "new: seq 3", "a", { arrow: true }], ["r1", "r3", "same seq: dropped", "r", { dash: "5 4" }]]),
        "The sequence number tells new from already seen", "p");

        DIAGRAMS["d42-spt"] = diagram("The Shortest-Path Tree of Router A", 250, () =>
            topo({
                A: [70, 70, "A", "a", "0", "router"],
                C: [220, 70, "C", "g", "1", "router"],
                B: [370, 70, "B", "g", "3", "router"],
                D: [520, 70, "D", "g", "4", "router"],
                E: [660, 70, "E", "g", "7", "router"],
            }, [["A", "C", "1", "g", { arrow: true }], ["C", "B", "2", "g", { arrow: true }], ["B", "D", "1", "g", { arrow: true }], ["D", "E", "3", "g", { arrow: true }]]) +
            note(360, 154, "not in the tree: A-B (4) and C-D (5)", "", "middle", 11.5) + note(360, 176, "number under each router = total cost from A", "", "middle", 10.5),
        "Every destination starts with the same next hop: C", "g");

        DIAGRAMS["d42-path"] = diagram("A Route That Comes Home Is Refused", 280, () =>
            seq([["Quayside 64510", "g"], ["NorthLine 64500", "b"], ["SouthWave 64505", "b"]], [
                [0, 1, "path: 64510", "a"],
                [1, 2, "path: 64500 64510", "a"],
                [2, 0, "path: 64505 64500 64510", "r"],
                ["note", 0, "sees 64510: reject", "r"],
            ], { x: 110, X: 610, w: 170 }), "Own AS number in the path means a loop", "r");
    }

    /* ---- 43. OSPF and Interior Routing */
    {
        DIAGRAMS["d43-states"] = diagram("Seven States Lead From Silence to a Shared Database", 260, () =>
            card2(14, 30, 140, 52, "Down", "nothing heard", "s") + arr(156, 56, 188, 56, "a") +
            card2(192, 30, 140, 52, "Init", "one direction", "b") + arr(334, 56, 366, 56, "a") +
            card2(370, 30, 140, 52, "2-Way", "both directions", "b") + arr(512, 56, 544, 56, "a") +
            card2(548, 30, 158, 52, "ExStart", "pick the master", "a") + arr(627, 84, 627, 122, "a") +
            card2(548, 126, 158, 52, "Exchange", "list the LSAs", "a") + arr(544, 152, 512, 152, "a") +
            card2(370, 126, 140, 52, "Loading", "fetch the gaps", "a") + arr(366, 152, 332, 152, "a") +
            card2(188, 126, 140, 52, "Full", "same database", "g") +
            note(440, 104, "DROther pairs stop at 2-Way", "", "middle", 10.6),
        "Only Full neighbours exchange routing information through this link", "g");

        DIAGRAMS["d43-dr"] = diagram("A Designated Router Cuts the Number of Adjacencies", 300, () =>
            panel(14, 12, 336, 222, "FULL MESH: 6", "r") +
            net({ a: [94, 90, "R4", "b"], b: [270, 90, "R5", "b"], c: [94, 190, "R6", "b"], d: [270, 190, "R7", "b"] },
                [["a", "b", "r"], ["a", "c", "r"], ["a", "d", "r"], ["b", "c", "r"], ["b", "d", "r"], ["c", "d", "r"]], false, 22) +
            panel(370, 12, 336, 222, "DR AND BDR: 5", "g") +
            net({ a: [450, 90, "R4", "b"], b: [626, 90, "R5", "b"], c: [450, 190, "BDR", "p"], d: [626, 190, "DR", "g"] },
                [["a", "c", "p"], ["b", "c", "p"], ["a", "d", "g"], ["b", "d", "g"], ["c", "d", "g"]], false, 22) +
            note(538, 80, "2-Way only", "", "middle", 10),
        "10 routers: 45 adjacencies in a full mesh, 17 with DR and BDR", "g");

        DIAGRAMS["d43-cost"] = diagram("Two Cheap Hops Beat One Expensive Hop", 300, () =>
            topo({
                r1: [110, 80, "R1", "a", "", "router"],
                r2: [360, 190, "R2", "b", "", "router"],
                r3: [610, 80, "R3", "g", "10.1.3.0/24", "router"],
            }, [["r1", "r3", "cost 30", "s", { dash: "5 4" }], ["r1", "r2", "cost 10", "a"], ["r2", "r3", "cost 10", "a"]]) +
            note(360, 40, "direct: 30 + 1 = 31 (backup)", "", "middle", 11.5) +
            note(360, 232, "via R2: 10 + 10 + 1 = 21 (used)", "w", "middle", 11.5),
        "Add the outgoing cost of each link, then the cost of the subnet", "g");

        DIAGRAMS["d43-areas"] = diagram("One Summary at the Border Hides Four Subnets", 270, () =>
            panel(14, 12, 270, 192, "AREA 1", "b") + panel(436, 12, 270, 192, "AREA 0 (BACKBONE)", "g") +
            card2(32, 56, 110, 52, "inner", "4 subnets", "b") + note(40, 134, "10.20.0.0/24", "", "start", 11) + note(40, 152, "10.20.1.0/24", "", "start", 11) + note(40, 170, "10.20.2.0/24", "", "start", 11) + note(40, 188, "10.20.3.0/24", "", "start", 11) +
            seg(144, 82, 306, 82, "b") +
            card2(310, 56, 100, 52, "abr", "summarises", "p") +
            arr(412, 82, 574, 82, "g") + card2(578, 56, 110, 52, "core", "1 route for 4", "g") +
            note(570, 140, "10.20.0.0/22", "w", "middle", 12.5) + note(570, 164, "one type 3 LSA", "", "middle", 11) +
            note(360, 140, "4 type 3 LSAs", "", "middle", 10.6) + note(360, 156, "become 1", "", "middle", 10.6),
        "Changes inside area 1 that leave the summary alone stay out of area 0", "p");

        DIAGRAMS["d43-failures"] = diagram("The Neighbour State Tells You Where to Look", 300, () => {
            const row = (y, state, look, k) => card(34, y, 170, 36, state, k) + arr(206, y + 18, 270, y + 18, k) + card(274, y, 412, 36, look, "b");
            return row(14, "not listed", "cable, OSPF on the port, area, timers, key", "r") +
                row(60, "Init", "one-way: a filter drops protocol 89", "r") +
                row(106, "2-Way", "normal between DROthers", "g") +
                row(152, "ExStart, Exchange", "MTU differs on the two ends", "a") +
                row(198, "Full, no route", "costs, areas, summaries, filters", "p");
        }, "Check both ends: each side reports only what it hears", "a");
    }

    /* ---- 44. BGP: Routing Between Networks */
    {
        DIAGRAMS["d44-three-networks"] = diagram("Three Networks, Three BGP Sessions", 300, () =>
            topo({
                n: [120, 62, "NorthLine", "b", "AS 64500", "cloud"],
                q: [600, 62, "Quayside", "a", "AS 64510", "cloud"],
                s: [360, 178, "SouthWave", "b", "AS 64505", "cloud"],
            }, [
                ["n", "q", "eBGP · 192.0.2.0/30", "s"],
                ["n", "s", "", "s"],
                ["q", "s", "", "s"],
            ]) + tag(212, 140, "192.0.2.4/30", "s") + tag(508, 140, "192.0.2.8/30", "s") +
            pill(14, 130, 130, 26, "198.51.100.0/24", "b") + pill(576, 130, 130, 26, "203.0.113.0/24", "a") + pill(424, 200, 130, 26, "192.0.2.64/26", "b"),
        "Each AS announces its own prefix, and may pass on what it learns");

        DIAGRAMS["d44-session"] = diagram("A Session Comes First, Routes Come After", 376, () =>
            seq([["NorthLine · 64500", "b"], ["Quayside · 64510", "a"]], [
                [1, 0, "TCP SYN to port 179", "s"],
                [0, 1, "SYN-ACK", "s"],
                [1, 0, "OPEN: AS 64510, hold 9 s", "a"],
                [0, 1, "OPEN: AS 64500, hold 9 s", "b"],
                [0, 1, "KEEPALIVE (19 bytes)", "g"],
                [1, 0, "KEEPALIVE (19 bytes)", "g"],
                ["note", 0, "Established", "g"],
                [1, 0, "UPDATE: 203.0.113.0/24", "p"],
            ], { x: 150, X: 570 }), "No UPDATE is allowed before the state is Established", "g");

        DIAGRAMS["d44-update"] = diagram("One UPDATE From Quayside: 47 Bytes", 236, () =>
            note(18, 22, "header and lengths", "", "start", 11) +
            packet([["Header", "19 B", "s", 2], ["Withdrawn length", "2 B", "s", 2], ["Attribute length", "2 B", "s", 2]], 18, 28, 684) +
            note(18, 100, "three attributes, then the prefix they describe", "", "start", 11) +
            packet([["ORIGIN IGP", "4 B", "b", 2], ["AS_PATH 64510", "9 B", "a", 3], ["NEXT_HOP 192.0.2.2", "7 B", "p", 3], ["203.0.113.0/24", "4 B", "g", 2]], 18, 106, 684),
        "19 + 2 + 2 + 4 + 9 + 7 + 4 = 47 bytes, as in the capture", "a");

        DIAGRAMS["d44-next-hop"] = diagram("Over iBGP the Next Hop Does Not Change", 270, () => {
            const side = (x, title, k, hop, verdict) => panel(x, 12, 340, 196, title, k) +
                card(x + 14, 58, 86, 34, "NorthLine", "b") + card(x + 128, 58, 80, 34, "Border", "b") + card(x + 240, 58, 86, 34, "edge2", k) +
                arr(x + 102, 75, x + 124, 75, "s") + arr(x + 210, 75, x + 236, 75, "a") +
                mid(x + 57, 110, "192.0.2.1", "", 10.5) + mid(x + 168, 110, "192.0.2.13", "", 10.5) + mid(x + 283, 110, "192.0.2.14", "", 10.5) +
                pill(x + 60, 124, 220, 26, "next hop " + hop, k) + mid(x + 170, 180, verdict, k, 12);
            return side(14, "UNCHANGED", "r", "192.0.2.1", "edge2: unreachable") + side(366, "NEXT-HOP-SELF", "g", "192.0.2.13", "edge2: installed");
        }, "A route is usable only if its next hop can be reached", "p");

        DIAGRAMS["d44-reflector"] = diagram("Four Routers: Full Mesh or One Reflector", 290, () =>
            panel(14, 12, 340, 218, "FULL MESH · 6 sessions", "b") +
            net({ a: [90, 80, "R1", "b"], b: [278, 80, "R2", "b"], c: [90, 190, "R3", "b"], d: [278, 190, "R4", "b"] },
                [["a", "b", "s"], ["a", "c", "s"], ["a", "d", "s"], ["b", "c", "s"], ["b", "d", "s"], ["c", "d", "s"]], false, 20) +
            panel(366, 12, 340, 218, "REFLECTOR · 3 sessions", "g") +
            net({ r: [536, 82, "RR", "a"], x: [436, 190, "C1", "g"], y: [536, 190, "C2", "g"], z: [636, 190, "C3", "g"] },
                [["r", "x", "s"], ["r", "y", "s"], ["r", "z", "s"]], false, 20),
        "A mesh grows as n(n-1)/2; a reflector needs one session per client", "g");
    }

    /* ---- 45. BGP Path Selection, Policy and Traffic Engineering */
    {
        DIAGRAMS["d45-decision"] = diagram("The Tests Run in Order and Stop at the First Winner", 252, () => {
            const top = [["LOCAL_PREF", "highest", "a"], ["AS_PATH", "shortest", "b"], ["ORIGIN", "IGP first", "b"], ["MED", "lowest, same AS", "b"]];
            const low = [["eBGP / iBGP", "eBGP wins", "b"], ["Inner cost", "lowest", "b"], ["Identifier", "lowest, then address", "b"]];
            let out = note(18, 22, "1. Only usable routes enter: next hop reachable, no own AS in the path", "", "start", 11);
            top.forEach(([t, s, k], i) => {
                out += card2(18 + i * 180, 38, 140, 46, t, s, k);
                if (i < 3) out += arr(160 + i * 180, 61, 194 + i * 180, 61, "s") + note(178 + i * 180, 54, "tie", "", "middle", 10);
            });
            out += seg(628, 86, 628, 104, "s") + seg(628, 104, 88, 104, "s") + arr(88, 104, 88, 124, "s") + tag(358, 108, "still tied", "");
            low.forEach(([t, s, k], i) => {
                out += card2(18 + i * 180, 128, 140, 46, t, s, k);
                if (i < 2) out += arr(160 + i * 180, 151, 194 + i * 180, 151, "s") + note(178 + i * 180, 144, "tie", "", "middle", 10);
            });
            return out + card2(558, 128, 140, 46, "One best path", "installed, exported", "g") + arr(520, 151, 554, 151, "g");
        }, "A difference at one test ends the contest: later tests are never read", "a");

        DIAGRAMS["d45-exports"] = diagram("A Customer Must Not Join Its Two Providers", 262, () => {
            const side = (x, title, k, leak) => panel(x, 12, 336, 192, title, k) +
                card(x + 16, 56, 112, 34, "NorthLine", "b") + card(x + 208, 56, 112, 34, "SouthWave", "b") +
                seg(x + 132, 73, x + 204, 73, "s") + note(x + 168, 66, "peers", "", "middle", 10) +
                card(x + 112, 150, 112, 34, "Quayside", "a") +
                arr(x + 134, 146, x + 68, 94, "g") + arr(x + 202, 146, x + 268, 94, "g") +
                (leak ? curve(`M ${x + 72} 94 Q ${x + 168} 160 ${x + 264} 96`, "r", "5 4") + tag(x + 168, 108, "198.51.100.0/24 leaks", "r")
                    : note(x + 168, 118, "203.0.113.0/24 only", "g", "middle", 11));
            return side(14, "EXPORT ALL", "r", true) + side(370, "OWN PREFIX ONLY", "g", false) +
                note(182, 197, "customer offers a provider's route", "r", "middle", 10) + note(538, 197, "providers reach each other directly", "g", "middle", 10);
        }, "Routes from a provider or a peer go to customers only", "p");

        DIAGRAMS["d45-prepend"] = diagram("Prepending Moves Distant Networks, Not Your Own Provider", 272, () => {
            const cols = [["Path", 290], ["LOCAL_PREF", 110], ["Length", 80]];
            return table(18, 14, cols, [["via NorthLine: 64500 64510 64510 64510 64510", "100", "5"], ["via SouthWave: 64505 64510", "100", "2 ← wins"]], { title: "KESTREL NET: preference is equal", hl: { "1,2": "g" } }) +
                table(18, 116, cols, [["direct: 64510 64510 64510 64510", "200 ← wins", "not read"], ["via SouthWave: 64505 64510", "100", "not read"]], { title: "NORTHLINE: Quayside is its customer", hl: { "0,1": "g", "0,2": "s", "1,2": "s" } }) +
                note(604, 60, "traffic moves", "g", "start", 12) + note(604, 162, "traffic stays", "r", "start", 12);
        }, "Length is compared only when LOCAL_PREF is equal", "a");

        DIAGRAMS["d45-designs"] = diagram("Each Step Up Survives a Bigger Failure", 268, () => {
            const p = (x, title, k) => panel(x, 12, 220, 196, title, k);
            return p(14, "ONE LINK", "r") + card(64, 56, 120, 32, "Provider", "b") + seg(124, 90, 124, 130, "s") + card(64, 132, 120, 32, "You", "a") +
                note(124, 184, "any failure = offline", "r", "middle", 11) +
                p(250, "TWO LINKS, ONE ISP", "a") + card(300, 56, 120, 32, "Provider", "b") + seg(330, 90, 330, 130, "s") + seg(390, 90, 390, 130, "s") + card(300, 132, 120, 32, "You", "a") +
                note(360, 184, "survives a link or router", "a", "middle", 11) +
                p(486, "TWO PROVIDERS", "g") + card(496, 56, 92, 32, "NorthLine", "b") + card(604, 56, 92, 32, "SouthWave", "b") +
                seg(542, 90, 576, 130, "s") + seg(650, 90, 616, 130, "s") + card(536, 132, 120, 32, "You + own AS", "g") +
                note(596, 184, "survives a whole provider", "g", "middle", 11);
        }, "Shared ducts, power or buildings can still fail both lines at once", "r");

        DIAGRAMS["d45-damping"] = diagram("Three Flaps Silence a Route for About 28 More Minutes", 300, () =>
            plot(70, 34, 610, 170, {
                xmax: 40, ymax: 3000, xt: [0, 4, 10, 20, 32, [40, "40 min"]], yt: [0, 750, 2000, 3000], xl: "time", yl: "penalty",
                lines: [[2000, "suppress above 2000", "r"], [750, "reuse below 750", "g"]],
                series: [[[[0, 0], [0, 1000], [2, 912], [2, 1912], [4, 1743], [4, 2743], [8, 2279], [12, 1894], [16, 1575], [20, 1309], [24, 1089], [28, 905], [32.1, 750], [36, 626], [40, 521]], "a"]],
                marks: [[4, 2743, "2743", "r", 22, -4], [32.1, 750, "usable again", "g", 4, 18]],
            }), "Penalty halves every 15 minutes: suppressed from minute 4 to about minute 32", "p");
    }

    /* ---- 46. How the Internet Is Built and Governed */
    {
        DIAGRAMS["d46-tiers"] = diagram("Customers Pay Upwards, Equals Swap Sideways", 330, () =>
            topo({
                t1: [200, 42, "Tier 1 A", "p", "", "router"],
                t2: [520, 42, "Tier 1 B", "p", "", "router"],
                r1: [200, 134, "Transit ISP", "b", "", "router"],
                r2: [520, 134, "Transit ISP", "b", "", "router"],
                c1: [100, 232, "Access ISP", "a", "homes, shops", "server"],
                c2: [360, 232, "Hosting", "g", "websites", "server"],
                c3: [620, 232, "Access ISP", "a", "homes, shops", "server"],
            }, [
                ["t1", "t2", "peering: no payment", "g", { dash: "5 4" }],
                ["r1", "r2", "peering", "g", { dash: "5 4" }],
                ["r1", "t1", "pays", "a", { arrow: true }],
                ["r2", "t2", "pays", "a", { arrow: true }],
                ["c1", "r1", "pays", "a", { arrow: true }],
                ["c2", "r1", "pays", "a", { arrow: true }],
                ["c2", "r2", "pays", "a", { arrow: true }],
                ["c3", "r2", "pays", "a", { arrow: true }],
            ]), "Solid arrow: the customer pays. Dashed line: peers swap traffic");

        DIAGRAMS["d46-ixp"] = diagram("One Exchange Port Replaces Many Private Links", 300, () => {
            const pts = (x) => [[x + 60, 70], [x + 276, 70], [x + 60, 196], [x + 276, 196]];
            const boxes = (x) => pts(x).map((p, i) => card(p[0] - 36, p[1] - 15, 72, 30, "Net " + "ABCD"[i], "b")).join("");
            const L = pts(14), R = pts(370);
            const hw = 36, hh = 15;
            const link = (p, q, k) => {
                const dx = q[0] - p[0], dy = q[1] - p[1];
                const t = Math.min(dx ? (hw + 2) / Math.abs(dx) : 1, dy ? (hh + 2) / Math.abs(dy) : 1);
                return seg(p[0] + dx * t, p[1] + dy * t, q[0] - dx * t, q[1] - dy * t, k);
            };
            const mesh = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2]].map(([i, j]) => link(L[i], L[j], "a")).join("");
            const star = R.map((p) => {
                const dx = 538 - p[0], dy = 133 - p[1];
                const t = Math.min((hw + 2) / Math.abs(dx), (hh + 2) / Math.abs(dy));
                const u = Math.min(54 / Math.abs(dx), 19 / Math.abs(dy));
                return seg(p[0] + dx * t, p[1] + dy * t, 538 - dx * u, 133 - dy * u, "g");
            }).join("");
            return panel(14, 12, 336, 226, "PRIVATE LINKS: 6", "a") + mesh + boxes(14) +
                panel(370, 12, 336, 226, "AT AN EXCHANGE: 4 PORTS", "g") + star + boxes(370) + card(486, 116, 104, 34, "IXP switch", "g");
        }, "With 50 networks: 1225 private links, or 50 ports", "g");

        DIAGRAMS["d46-numbers"] = diagram("Numbers Are Handed Down, So They Never Collide", 330, () =>
            card2(270, 14, 180, 44, "IANA", "master lists", "p") +
            ["AFRINIC", "APNIC", "ARIN", "LACNIC", "RIPE NCC"].map((n, i) => arr(360, 60, 80 + i * 140, 104, "p") + card(20 + i * 140, 108, 120, 34, n, "b")).join("") +
            arr(360, 144, 360, 170, "b") + note(372, 162, "each registry serves its region", "", "start") +
            card(250, 174, 220, 34, "Provider or large network", "a") + arr(360, 210, 360, 232, "a") +
            card(250, 236, 220, 34, "You: shop, home, server", "g"),
        "An address block has one holder, recorded in a registry", "p");

        DIAGRAMS["d46-rfc-path"] = diagram("A Draft Earns Each Step to Standard", 270, () =>
            card2(20, 24, 180, 46, "Internet-Draft", "no status", "s") + arr(202, 47, 262, 47, "b") +
            card2(266, 24, 180, 46, "Working group", "rough consensus", "b") + arr(448, 47, 508, 47, "b") +
            card2(512, 24, 188, 46, "IETF Last Call", "2 weeks or more", "a") + arr(606, 72, 606, 130, "a") +
            card2(512, 134, 188, 46, "IESG approval", "published as RFC", "p") + arr(510, 157, 450, 157, "p") +
            card2(266, 134, 180, 46, "Proposed Standard", "widely used", "g") + arr(264, 157, 204, 157, "g") +
            card2(20, 134, 180, 46, "Internet Standard", "gets an STD number", "g") +
            note(234, 200, "needs 2 independent implementations", "", "middle"),
        "Many major protocols stay at Proposed Standard", "g");

        DIAGRAMS["d46-history"] = diagram("From One Research Network to Many Commercial Ones", 270, () => {
            const top = [["1969", "ARPANET starts", "b"], ["1983", "TCP/IP", "b"], ["1986", "NSFNET", "b"], ["1989", "BGP, Web idea", "a"]];
            const low = [["1995", "NSFNET ends", "a"], ["1998", "ICANN formed", "p"], ["2011", "IPv4 pool empty", "r"]];
            return top.map((m, i) => card2(16 + i * 178, 30, 154, 48, m[0], m[1], m[2]) + (i < 3 ? arr(172 + i * 178, 54, 190 + i * 178, 54, "s") : "")).join("") +
                curve("M 627 80 Q 627 112 360 112 Q 105 112 105 138", "s") +
                low.map((m, i) => card2(28 + i * 260, 142, 154, 48, m[0], m[1], m[2]) + (i < 2 ? arr(184 + i * 260, 166, 284 + i * 260, 166, "s") : "")).join("");
        }, "The protocols stayed open while the operators changed", "a");
    }

    /* ---- 47. Routing Security: Hijacks, Leaks and RPKI */
    {
        DIAGRAMS["d47-longest-match"] = diagram("A /25 Takes Half of a /24", 262, () =>
            note(20, 30, "Quayside announces 203.0.113.0/24 (addresses .0 to .255)", "g", "start", 12) +
            card(20, 40, 680, 34, "203.0.113.0/24  →  Quayside (AS 64510)", "g") +
            note(20, 104, "Kestrel announces 203.0.113.0/25 (only .0 to .127)", "r", "start", 12) +
            card(20, 114, 338, 34, "203.0.113.0/25  →  Kestrel (wins)", "r") +
            card(362, 114, 338, 34, ".128 to .255 still go to Quayside", "g") +
            mid(189, 172, ".10 web, .20 api, .25 mail, .53 DNS", "r", 11.5) +
            mid(531, 172, ".153 resolver", "g", 11.5),
        "A router always uses the longest matching prefix, whoever announced it", "r");

        DIAGRAMS["d47-leak"] = diagram("A Customer Turns Into a Path Between Two Providers", 300, () =>
            topo({
                nl: [150, 62, "NorthLine", "b", "AS 64500", "host"],
                sw: [570, 62, "SouthWave", "b", "AS 64505", "host"],
                k: [360, 182, "Kestrel", "r", "customer of both", "host"],
            }, [
                ["nl", "sw", "peers: direct path", "s", { dash: true }],
                ["sw", "k", "1. provider sends", "a", { arrow: true }],
                ["k", "nl", "2. leaked up", "r", { arrow: true }],
            ]),
        "Provider routes may go to customers only, never to another provider", "r");

        DIAGRAMS["d47-rov"] = diagram("Two Questions Give the Three States", 300, () =>
            card(230, 14, 260, 40, "Does any VRP cover the prefix?", "p") +
            arr(230, 34, 110, 92, "s") + tag(160, 62, "no", "s") +
            card(20, 96, 180, 44, "NotFound: keep", "s") +
            arr(360, 56, 360, 92, "a") + tag(360, 76, "yes", "a") +
            card(220, 96, 280, 44, "Same origin, length ≤ maxLength?", "p") +
            arr(290, 142, 210, 186, "g") + tag(248, 164, "yes", "g") +
            arr(430, 142, 510, 186, "r") + tag(472, 164, "no", "r") +
            card(110, 190, 200, 44, "Valid: keep", "g") +
            card(410, 190, 220, 44, "Invalid: drop (your policy)", "r"),
        "The origin is the last AS in the path; the path itself is not checked", "p");

        DIAGRAMS["d47-otc"] = diagram("The OTC Mark Gives the Leak Away", 280, () =>
            seq([["SouthWave", "b"], ["Kestrel", "s"], ["NorthLine", "g"]], [
                [0, 1, "192.0.2.64/26 + OTC 64505", "a"],
                ["note", 1, "no roles set here", "s"],
                [1, 2, "leaks it, OTC still on it", "r"],
                ["note", 2, "from a customer: leak", "r"],
                ["gap", "NorthLine keeps only the direct path from SouthWave"],
            ], { x: 110, X: 610 }), "A route with OTC must never arrive from a customer", "g");

        DIAGRAMS["d47-gtsm"] = diagram("Only a Direct Neighbour Can Arrive With TTL 255", 260, () =>
            topo({
                n: [90, 56, "Neighbour", "g", "sends TTL 255", "host"],
                us: [630, 56, "Your router", "b", "", "host"],
                far: [90, 160, "Stranger", "r", "sends TTL 255", "host"],
                h1: [270, 160, "Router", "s", "", "host"],
                h2: [450, 160, "Router", "s", "", "host"],
            }, [
                ["n", "us", "arrives with 255: accept", "g", { arrow: true }],
                ["far", "h1", "255", "r", { arrow: true }],
                ["h1", "h2", "254", "r", { arrow: true }],
                ["h2", "us", "arrives 253: drop", "r", { arrow: true }],
            ]),
        "Each router on the way lowers TTL by one, so it cannot arrive as 255", "g");
    }

    /* ---- 48. MPLS, Segment Routing and WAN Services */
    {
        DIAGRAMS["d48-label-entry"] = diagram("One Label Entry Is Four Bytes", 220, () =>
            note(360, 14, "32 bits", "", "middle", 10.6) +
            fields([[["Label", 20, "a"], ["TC", 3, "p"], ["S", 1, "g"], ["TTL", 8, "b"]]], 18, 24, 684) +
            packet([["Ethernet", "type 0x8847", "s"], ["Label 201", "S = 0", "a"], ["Label 500", "S = 1", "a"], ["IP header", "unchanged", "b"], ["Data", "", "b", 2]], 18, 96, 684, { h: 34 }),
        "Each extra label costs 4 bytes; routers read the top one only", "a");

        DIAGRAMS["d48-label-path"] = diagram("Labels Change at Every Hop, IP Addresses Do Not", 270, () =>
            topo({
                ce1: [62, 70, "CE shop", "b", "", "router"],
                pe1: [190, 70, "PE1", "a", "push", "router"],
                p1: [305, 70, "P1", "a", "swap", "router"],
                p2: [420, 70, "P2", "a", "pop", "router"],
                pe2: [535, 70, "PE2", "a", "pop", "router"],
                ce2: [658, 70, "CE mill", "b", "", "router"],
            }, [["ce1", "pe1", "", "b", { arrow: true }], ["pe1", "p1", "", "a", { arrow: true }], ["p1", "p2", "", "a", { arrow: true }], ["p2", "pe2", "", "a", { arrow: true }], ["pe2", "ce2", "", "b", { arrow: true }]]) +
            pill(92, 130, 70, 24, "IP", "b") + pill(212, 130, 70, 24, "201 | 500", "a") + pill(327, 130, 70, 24, "302 | 500", "a") + pill(442, 130, 70, 24, "500", "a") + pill(562, 130, 70, 24, "IP", "b") +
            note(360, 180, "labels on the link: outer | inner. CE mill = the workshop router", "", "middle", 10.6) +
            note(360, 196, "source 192.168.10.37 and destination 192.168.30.10 on every link", "", "middle", 10.6),
        "Outer label finds the exit router; inner label finds the customer");

        DIAGRAMS["d48-vrf"] = diagram("Same Private Address, Two Customers, Two Tables", 270, () =>
            card2(16, 30, 170, 50, "Lantern Cycles", "192.168.10.0/24", "b") + card2(16, 130, 170, 50, "Another customer", "192.168.10.0/24", "s") +
            panel(236, 8, 220, 196, "PE1", "a") +
            card2(256, 50, 180, 50, "VRF lantern", "RD 64500:48", "b") + card2(256, 138, 180, 50, "VRF other", "RD 64500:77", "s") +
            arr(188, 55, 252, 68, "b") + arr(188, 155, 252, 163, "s") +
            card2(520, 84, 180, 56, "Shared backbone", "P routers: labels only", "p") +
            arr(440, 75, 516, 100, "b") + arr(440, 163, 516, 124, "s"),
        "The RD makes the routes unique; the route target decides who imports them", "g");

        DIAGRAMS["d48-segments"] = diagram("Two Segments Bend the Path", 300, () =>
            topo({
                a: [80, 70, "A", "a", "ingress", "router"],
                b: [360, 70, "B", "s", "", "router"],
                d: [640, 70, "D", "g", "16004", "router"],
                c: [220, 170, "C", "a", "16003", "router"],
                e: [500, 170, "E", "a", "", "router"],
            }, [["a", "b", "shortest", "s", { dash: true }], ["b", "d", "shortest", "s", { dash: true }], ["a", "c", "", "a", { arrow: true }], ["c", "e", "", "a", { arrow: true }], ["e", "d", "", "a", { arrow: true }]]) +
            pill(30, 130, 100, 24, "16003 | 16004", "a") + pill(310, 140, 100, 24, "16004", "a") +
            note(360, 232, "C is reached: its segment is finished and removed (early popping not shown)", "", "middle", 10.6),
        "Only A holds the choice; C, E and D just follow the next number", "a");

        DIAGRAMS["d48-overlay"] = diagram("Who Can Read Your Addresses?", 270, () =>
            panel(14, 8, 336, 204, "MPLS VPN", "b") +
            packet([["labels", "added", "a"], ["192.168.10.37 > .30.10", "your packet", "b", 2]], 26, 52, 312, { h: 34 }) +
            note(182, 130, "the provider routes your prefixes", "", "middle", 10.6) +
            note(182, 148, "and can read the content", "r", "middle", 10.6) +
            panel(370, 8, 336, 204, "INTERNET VPN", "g") +
            packet([["198.51.100.7 > .99", "outer", "b", 2], ["encrypted", "your packet", "g", 2]], 382, 52, 312, { h: 34 }) +
            note(538, 130, "the provider sees two public addresses", "", "middle", 10.6) +
            note(538, 148, "and cannot read the content", "g", "middle", 10.6),
        "Private routing and secrecy are two different things", "p");
    }

    /* ---- 49. Gateway Redundancy and Fast Failure Detection */
    {
        DIAGRAMS["d49-virtual-pair"] = diagram("Two Routers Share One Gateway Address", 300, () =>
            topo({
                pc: [80, 112, "Laptop", "b", "gateway = .254", "host"],
                sw: [250, 112, "Switch", "s", "", "switch"],
                r1: [430, 52, "R1", "a", "", "router"],
                r2: [430, 172, "R2", "s", "", "router"],
                net: [630, 112, "Internet", "b", "", "cloud"],
            }, [
                ["pc", "sw", "", "a", { arrow: true }],
                ["sw", "r1", "", "a", { arrow: true }],
                ["sw", "r2", "", "s", { dash: "5 4" }],
                ["r1", "net", "", "a", { arrow: true }],
                ["r2", "net", "", "s", { dash: "5 4" }],
            ]) + note(466, 30, "ACTIVE  .1  prio 150", "a", "start", 11) + note(466, 200, "BACKUP  .2  prio 100", "", "start", 11) +
            card(14, 184, 320, 34, "virtual IP 192.168.10.254 · MAC 00:00:5e:00:01:0a", "p", 10.6),
            "Hosts point at the virtual address, never at .1 or .2", "g");

        DIAGRAMS["d49-timing"] = diagram("The Backup Waits 3.61 s of Silence", 310, () =>
            seq([["R1 (.1)", "a"], ["R2 (.2)", "b"], ["LAN", "s"]], [
                [0, 1, "advert prio 150", "a", { time: "0 s" }],
                ["note", 0, "router 1 hangs", "r"],
                ["gap", "silence: 3 x 1 s + 0.61 s"],
                [1, 2, "advert prio 100", "g", { time: "3.61 s" }],
                [1, 2, "gratuitous ARP", "g"],
            ], { x: 140, X: 620 }), "Three missed intervals plus the skew time, then R2 takes the role", "a");

        DIAGRAMS["d49-tracking"] = diagram("A Lost Uplink Drops the Priority Below R2", 280, () =>
            panel(14, 12, 336, 204, "NO TRACKING", "r") + card2(34, 56, 140, 46, "R1 wan0 down", "prio stays 150", "r") + card2(196, 56, 134, 46, "R2 line fine", "prio 100", "s") +
            card(34, 124, 296, 32, "R1 stays Active", "r") + card(34, 168, 296, 32, "traffic is dropped at R1", "r") +
            panel(370, 12, 336, 204, "wan0 weight -60", "g") + card2(390, 56, 140, 46, "R1 wan0 down", "150 - 60 = 90", "r") + card2(552, 56, 134, 46, "R2 line fine", "prio 100", "g") +
            card(390, 124, 296, 32, "90 < 100, so R2 becomes Active", "g") + card(390, 168, 296, 32, "traffic leaves through R2", "g"),
            "VRRP sees the LAN only; tracking tells it about the uplink", "a");

        DIAGRAMS["d49-split"] = diagram("Blocked Adverts Make Two Active Routers", 290, () =>
            topo({
                r1: [130, 60, "R1", "a", "", "router"],
                r2: [590, 60, "R2", "r", "", "router"],
                sw: [360, 60, "Switch", "s", "", "switch"],
                till: [360, 170, "Till", "b", "hears both", "host"],
            }, [
                ["r1", "sw", "prio 150", "a", { arrow: true }],
                ["r2", "sw", "prio 100", "r", { arrow: true }],
                ["sw", "till", "", "b", { arrow: true }],
            ]) + note(130, 112, "ACTIVE", "a", "middle", 11.5) + note(590, 112, "also ACTIVE", "r", "middle", 11.5) + note(590, 130, "drops incoming VRRP", "r", "middle", 10.6),
            "One source sending protocol 112 is healthy; two that keep sending are not", "r");

        DIAGRAMS["d49-bfd"] = diagram("BFD Misses Three Packets and Reports It", 310, () =>
            seq([["NorthLine", "s"], ["Shop router", "b"], ["Routing", "p"]], [
                [0, 1, "control packet", "b", { time: "0 ms" }],
                [0, 1, "lost", "r", { lost: true, time: "300 ms" }],
                [0, 1, "lost", "r", { lost: true, time: "600 ms" }],
                [0, 1, "lost", "r", { lost: true, time: "900 ms" }],
                [1, 2, "session Down", "r", { time: "900 ms" }],
                ["note", 2, "remove route", "p"],
            ], { x: 140, X: 620 }), "Detection time = multiplier 3 x interval 300 ms = 900 ms", "a");
    }

    /* ---- 50. TCP Header, Options and State Machine */
    {
        DIAGRAMS["d50-header"] = diagram("The First 20 Bytes of a Real SYN", 264, () =>
            fields([
                [["Source port 43356", 16, "b"], ["Destination port 80", 16, "b"]],
                [["Sequence number 877313552", 32, "a"]],
                [["Acknowledgement number 0 (ACK flag not set)", 32, "s"]],
                [["Offset 10", 4, "p"], ["Rsv", 3, "s"], ["AE", 1, "s"], ["CW", 1, "s"], ["EC", 1, "s"], ["UR", 1, "s"], ["AK", 1, "s"], ["PS", 1, "s"], ["RS", 1, "s"], ["SY", 1, "g"], ["FI", 1, "s"], ["Window 64240", 16, "b"]],
                [["Checksum 0x7bdc", 16, "b"], ["Urgent pointer 0", 16, "s"]],
            ], 18, 12, 684),
        "Offset 10 = 40 bytes: 20 fixed, then 20 of options. Only the SYN bit is set.", "g");

        DIAGRAMS["d50-options"] = diagram("Five Items Fill 20 Bytes of Options", 190, () =>
            packet([["MSS 1460", "4 bytes", "a", 4], ["SACK ok", "2", "b", 2], ["Timestamps", "10 bytes", "g", 10], ["NOP", "1", "s", 2], ["Scale 10", "3", "p", 3]], 18, 30, 684) +
            note(18, 104, "Kinds: 2, 4, 8, 1, 3. Each side announces its own values on its SYN.", "", "start", 11.5),
        "Offered only on a SYN. Missing from either SYN means not used (MSS is one-sided).", "p");

        DIAGRAMS["d50-states"] = diagram("Who Closes First Decides the Path", 452, () => {
            const st = (x, y, t, k, w = 112) => card(x, y, w, 30, t, k, 11);
            return st(304, 10, "CLOSED", "s") +
                st(140, 66, "LISTEN", "b") + st(468, 66, "SYN-SENT", "b") +
                st(140, 130, "SYN-RECEIVED", "b") + st(304, 186, "ESTABLISHED", "g") +
                st(140, 242, "FIN-WAIT-1", "a") + st(468, 242, "CLOSE-WAIT", "p") +
                st(18, 302, "FIN-WAIT-2", "a") + st(262, 302, "CLOSING", "a") + st(468, 302, "LAST-ACK", "p") +
                st(140, 358, "TIME-WAIT", "a") + st(468, 358, "CLOSED", "s") + st(304, 358, "CLOSED", "s") +
                arr(302, 28, 228, 62, "b") + note(150, 40, "server opens", "", "start", 10.5) +
                arr(418, 28, 494, 62, "b") + note(468, 40, "send SYN", "", "start", 10.5) +
                arr(196, 98, 196, 126, "b") + note(188, 116, "get SYN", "", "end", 10) +
                arr(466, 90, 256, 132, "s", "5 4") + tag(352, 108, "bare SYN (both opened)", "s") +
                arr(522, 98, 420, 188, "g") + note(482, 150, "get SYN-ACK", "", "start", 10) +
                arr(220, 162, 302, 192, "g") + note(266, 166, "get ACK", "", "start", 10) +
                arr(160, 162, 160, 238, "a") + note(152, 204, "close", "", "end", 10) +
                arr(306, 216, 232, 240, "a") + note(280, 238, "close: FIN", "", "start", 10) +
                arr(418, 216, 492, 240, "p") + note(460, 222, "get FIN", "", "start", 10) +
                arr(140, 264, 90, 298, "a") + note(102, 272, "ACK", "", "end", 10) +
                arr(236, 274, 296, 298, "a") + note(276, 284, "get FIN", "", "start", 10) +
                arr(196, 274, 196, 354, "a") + note(204, 340, "FIN+ACK", "", "start", 10) +
                arr(74, 334, 140, 364, "a") + note(72, 358, "get FIN", "", "end", 10) +
                arr(318, 334, 256, 364, "a") + note(292, 356, "ACK", "", "start", 10) +
                arr(524, 274, 524, 298, "p") + note(532, 290, "close: FIN", "", "start", 10) +
                arr(524, 334, 524, 354, "p") + note(532, 348, "get ACK", "", "start", 10) +
                arr(254, 380, 300, 380, "s") + note(196, 404, "after 2 × MSL", "", "middle", 10);
        }, "Left: you close first and end in TIME-WAIT. Right: the peer closes first.", "a");

        DIAGRAMS["d50-simul"] = diagram("Two SYNs Cross and Make One Connection", 290, () =>
            seq([["192.0.2.1", "b"], ["192.0.2.2", "g"]], [
                [0, 1, "SYN seq 2085666781", "a"],
                [1, 0, "SYN seq 4204695768", "a"],
                [0, 1, "SYN-ACK, ack 4204695769", "g"],
                [1, 0, "SYN-ACK, ack 2085666782", "g"],
                ["gap", "both ends: SYN-RECV, then ESTAB"],
            ], { x: 150, X: 570 }),
        "Each SYN-ACK repeats its own sequence number. One connection results.", "g");

        DIAGRAMS["d50-rst"] = diagram("An Arriving RST Must Name the Right Byte", 240, () =>
            note(360, 22, "You expect byte 3891262095 next. Your window is 64512 bytes.", "", "middle", 12) +
            card(18, 40, 200, 36, "below 3891262095", "s") + card(222, 40, 80, 36, "exact", "g") + card(306, 40, 214, 36, "inside the window", "a") + card(524, 40, 178, 36, "3891326607 and up", "s") +
            arr(118, 80, 118, 112, "r") + arr(262, 80, 262, 112, "g") + arr(413, 80, 413, 112, "a") + arr(613, 80, 613, 112, "r") +
            card(52, 116, 132, 36, "dropped", "r") + card(196, 116, 132, 36, "reset", "g") + card(344, 116, 140, 36, "challenge ACK", "a") + card(548, 116, 132, 36, "dropped", "r"),
        "A forger who cannot see the traffic has to hit one number, not a range.", "a");
    }

    /* ---- 51. TCP Reliability: Retransmission, SACK and Timers */
    {
        DIAGRAMS["d51-byte-map"] = diagram("One Reply Is Cut Into Numbered Pieces", 210, () =>
            packet([["headers", "1:281", "p", 1.4], ["281:1729", "1448", "b"], ["1729:3177", "1448", "b"], ["3177:4625", "1448", "a"], ["…", "10 more", "s", 0.7], ["19105:20281", "1176", "g", 1.2]], 18, 30, 684) +
            note(360, 112, "seq a:b = bytes a up to, but not including, b", "", "middle", 11.5) +
            note(360, 134, "ack 3177 = bytes 1 to 3176 are here, send 3177 next", "a", "middle", 11.5),
        "280 header bytes + 20,000 file bytes = bytes 1 to 20280");

        DIAGRAMS["d51-scoreboard"] = diagram("The Sender Keeps a Score for Every Piece", 232, () =>
            note(20, 24, "After the drop of 3177:4625, as the SACKs come in:", "", "start", 11.5) +
            card2(18, 38, 130, 52, "1:3177", "acknowledged", "g") + card2(160, 38, 130, 52, "3177:4625", "missing", "r") +
            card2(302, 38, 130, 52, "4625:6073", "SACKed", "a") + card2(444, 38, 130, 52, "6073:7521", "SACKed", "a") + card2(586, 38, 116, 52, "7521 …", "SACKed", "a") +
            arr(225, 134, 225, 96, "r") + card(110, 136, 230, 34, "send only this one again", "r") +
            card(380, 136, 300, 34, "then the ACK jumps to 20281", "g") + arr(344, 153, 376, 153, "g"),
        "SACK turns \"something is missing\" into \"exactly this is missing\"", "a");

        DIAGRAMS["d51-tail"] = diagram("A Hole in the Middle Is Cheap, a Lost Tail Is Not", 264, () =>
            panel(14, 12, 336, 190, "LOST IN THE MIDDLE", "g") + card(34, 52, 140, 30, "3177 lost", "r") + card(196, 52, 134, 30, "later ones land", "b") +
            arr(264, 84, 264, 106, "a") + card(60, 108, 240, 30, "SACK reports the gap", "a") + arr(180, 140, 180, 158, "g") + card(60, 160, 240, 30, "resent at once: 84 ms", "g") +
            panel(370, 12, 336, 190, "LOST AT THE END", "r") + card(390, 52, 140, 30, "19105 lost", "r") + card(552, 52, 134, 30, "nothing follows", "s") +
            arr(538, 84, 538, 106, "r") + card(416, 108, 240, 30, "236 ms of silence", "r") + arr(536, 140, 536, 158, "a") + card(416, 160, 240, 30, "probe: 339 ms in all", "a"),
        "Same 20,000 bytes, 72 ms without loss", "p");

        DIAGRAMS["d51-rto"] = diagram("How One Sample Becomes a Timer", 236, () =>
            card2(18, 30, 120, 52, "new sample", "40 ms", "a") + arr(140, 56, 164, 56, "p") +
            card2(168, 30, 160, 52, "RTTVAR (first)", "¾×12 + ¼×16 = 13", "p") + arr(330, 56, 354, 56, "p") +
            card2(358, 30, 170, 52, "SRTT", "⅞×24 + ⅛×40 = 26", "p") + arr(530, 56, 554, 56, "p") +
            card2(558, 30, 144, 52, "formula", "26 + 4×13 = 78", "p") +
            arr(600, 86, 530, 124, "b") + arr(660, 86, 660, 124, "g") +
            card2(400, 126, 180, 46, "RFC 6298", "raised to 1 s", "b") + card2(592, 126, 110, 46, "Linux", "about 226 ms", "g") +
            note(20, 130, "Before this sample:", "", "start", 11.5) + note(20, 150, "SRTT 24, RTTVAR 12", "", "start", 11.5),
        "Update the variation before the average, because it uses the old average", "p");

        DIAGRAMS["d51-backoff"] = diagram("Each Silence Doubles the Next Wait", 268, () =>
            note(20, 20, "Time before each further copy of the same 12 bytes", "", "start", 11.5) +
            hbars(20, 32, 680, [["probe", 0.22, "a", "0.22 s"], ["timer 1", 0.23, "b", "0.23 s"], ["timer 2", 0.47, "b", "0.47 s"], ["timer 3", 0.9, "b", "0.90 s"], ["timer 4", 1.79, "b", "1.8 s"], ["timer 5", 3.55, "b", "3.6 s"], ["timer 6", 7.17, "b", "7.2 s"], ["timer 7", 14.34, "r", "14.3 s"]], { h: 17, gap: 6 }),
        "Linux gives up only after about 15 minutes at the default settings", "r");
    }

    /* ---- 52. TCP Flow Control, Nagle and Delayed ACK */
    {
        DIAGRAMS["d52-edge"] = diagram("The Window Closes When the ACK Catches the Right Edge", 250, () => {
            const x = (b) => 130 + b / 100000 * 540;
            const row = (y, label, ack, win, k) => note(18, y + 15, label, "", "start", 11.5) + box(x(0), y, x(ack) - x(0), 22, "s", 3) +
                (win ? box(x(ack), y, x(ack + win) - x(ack), 22, k, 3) : "") + note(x(ack) - 6, y + 15, "ACK " + ack, "w", "end", 10.6) +
                (win > 0 ? mid((x(ack) + x(ack + win)) / 2, y + 15, "window " + win.toLocaleString("en-US"), "w", 10.6) : "");
            return note(x(95241), 24, "right edge ≈ 95,241", "a", "end", 11.5) + seg(x(95241), 32, x(95241), 182, "a", "5 4") +
                row(42, "at 71 ms", 30409, 64512, "b") + row(78, "at 118 ms", 74761, 20480, "p") + row(114, "at 193 ms", 95241, 0, "r") +
                note(x(95241) + 8, 129, "win 0", "r", "start", 11) + note(130, 166, "grey: received, not read by the program", "", "start", 10.6);
        }, "Nobody reads, so the ACK number moves up and the right edge stands still", "r");

        DIAGRAMS["d52-probes"] = diagram("Probes Back Off While the Window Stays at Zero", 320, () =>
            seq([["Laptop", "b"], ["Web server", "g"]], [
                [1, 0, "ack 95241, win 0", "r", { time: "0.19 s" }],
                [0, 1, "probe 1", "a", { time: "0.46 s", dash: true }],
                [0, 1, "probe 2, 3, 4", "a", { time: "0.96–3.9 s", dash: true }],
                [0, 1, "probe 5", "a", { time: "7.84 s", dash: true }],
                [1, 0, "win 24: room again", "g", { time: "13.08 s" }],
                [0, 1, "seq 95241:96689", "b", { time: "13.08 s" }],
            ], { x: 180, X: 600 }), "Each probe got win 0 back; the gap grew 0.5, 1, 1.9, 4 s", "a");

        DIAGRAMS["d52-sws"] = diagram("Waiting for a Full Segment Saves Headers", 236, () =>
            note(18, 26, "announce every 10 bytes freed: 10 of 62 bytes are data (16%)", "r", "start", 11.5) +
            packet([["headers", "52 bytes", "s", 4], ["data", "10", "r", 1]], 18, 36, 340) +
            note(18, 114, "announce when a full segment fits: 1448 of 1500 bytes are data (97%)", "g", "start", 11.5) +
            packet([["headers", "52 bytes", "s", 1], ["data", "1448 bytes", "g", 6]], 18, 124, 684),
        "The receiver keeps the window shut until it can open it by a useful amount", "g");

        DIAGRAMS["d52-nagle"] = diagram("Nagle Asks Two Questions Before It Sends", 270, () =>
            card(40, 20, 220, 38, "full segment ready?", "b") + arr(264, 39, 436, 39, "g") + tag(350, 36, "yes", "g") + card(440, 20, 240, 38, "send it now", "g") +
            arr(150, 62, 150, 98, "b") + tag(150, 84, "no", "b") +
            card(40, 102, 220, 38, "anything unacknowledged?", "b") + arr(264, 121, 436, 121, "g") + tag(350, 118, "no", "g") + card(440, 102, 240, 38, "send it now, however small", "g") +
            arr(150, 144, 150, 166, "a") + tag(150, 160, "yes", "a") +
            card(40, 170, 300, 38, "collect writes until the ACK arrives", "a"),
        "With nothing on the way, even one byte leaves at once", "a");

        DIAGRAMS["d52-stall"] = diagram("Nagle and Delayed ACK Wait for Each Other", 320, () =>
            seq([["Laptop", "b"], ["Server", "g"]], [
                [0, 1, "write 1: 18 bytes", "b", { time: "0 ms" }],
                ["note", 0, "holds 21 B", "r"],
                ["note", 1, "delays ACK", "r"],
                [1, 0, "ACK only", "a", { time: "66 ms", dash: true }],
                [0, 1, "write 2: 21 bytes", "b", { time: "66 ms" }],
                [1, 0, "saved", "g", { time: "88 ms" }],
            ], { x: 160, X: 560 }), "88 ms = round trip + about 43 ms of delayed ACK + round trip", "r");

        DIAGRAMS["d52-offload"] = diagram("One Block in the Capture, Three Segments on the Wire", 240, () =>
            note(18, 26, "capture on the sender sees", "", "start", 11.5) +
            packet([["headers", "", "s", 1], ["data", "4344 bytes", "p", 6]], 18, 36, 684) +
            arr(360, 94, 360, 114, "a") + note(372, 108, "card splits it (TSO)", "a", "start", 11) +
            packet([["header", "", "s"], ["data", "1448", "g", 2], ["header", "", "s"], ["data", "1448", "g", 2], ["header", "", "s"], ["data", "1448", "g", 2]], 18, 122, 684),
        "3 × 1448 = 4344: no packet on the wire is longer than the MTU");

        DIAGRAMS["d52-hol"] = diagram("One Missing Segment Holds Back Seven That Arrived", 210, () =>
            cells([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 60, 40, 60, { k: "a", hl: { 0: "g", 1: "g", 2: "r" }, h: 40 }) +
            note(120, 108, "readable now", "g", "middle", 11.5) + note(210, 108, "lost", "r", "middle", 11.5) +
            note(450, 108, "arrived, but waiting: 7 × 1448 = 10,136 bytes", "a", "middle", 11.5) +
            note(360, 138, "segment numbers, each 1448 bytes", "", "middle", 10.6),
        "The program gets 3 to 10 together, after segment 3 is sent again", "r");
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

    /* ---- 54. BBR, ECN and Modern Congestion Control */
    {
        DIAGRAMS["d54-signals"] = diagram("Each Algorithm Listens at a Different Point", 300, () =>
            plot(70, 34, 610, 160, {
                xmax: 10, ymax: 10, xt: [[2, "little data"], [5, "path full"], [8.5, "queue full"]], yt: [0, 5, 10], xl: "data in flight", yl: "level",
                series: [[[[0, 0], [5, 6], [10, 6]], "g"], [[[0, 2], [5, 2], [8.5, 9], [10, 9]], "a"]],
                marks: [[3, 3.6, "delivery rate", "g", -36, -10], [2, 2, "RTT", "a", 0, 16], [5, 6, "BBR aims here", "g", -10, -14], [6, 4, "Vegas: RTT rising", "a", 62, 4], [8.5, 9, "Loss: CUBIC, Reno", "r", -40, -10]],
            }), "An ECN mark is sent by the router, whenever its queue management decides", "p");

        DIAGRAMS["d54-bbr-model"] = diagram("BBR Turns Two Measurements into Two Controls", 260, () =>
            card2(20, 30, 190, 52, "bw: highest rate", "98.5 Mbit/s", "g") +
            card2(20, 130, 190, 52, "min_rtt: lowest RTT", "21.4 ms", "a") +
            arr(214, 56, 266, 92, "g") + arr(214, 156, 266, 118, "a") +
            card2(270, 80, 170, 52, "BDP = bw × min_rtt", "263 kB, 182 segments", "p") +
            arr(444, 92, 506, 58, "p") + arr(444, 118, 506, 156, "p") +
            card2(510, 30, 190, 52, "Pacing rate", "pacing_gain × bw", "b") +
            card2(510, 130, 190, 52, "Cap in flight", "cwnd_gain × BDP", "b"),
        "Values read from ss during one download on the 100 Mbit/s shop line", "g");

        DIAGRAMS["d54-bbr-cycle"] = diagram("BBR Version 1 Pushes, Drains, Then Cruises", 280, () =>
            plot(70, 34, 610, 140, {
                xmax: 8, ymax: 1.5, xt: [0, 1, 2, 3, 4, 5, 6, 7, [8, "8 phases"]], yt: [0, 0.75, 1, [1.25, "1.25"]], xl: "time (in minimum RTTs)", yl: "pacing gain",
                lines: [[1, "", "s"]],
                series: [[[[0, 1.25], [1, 1.25], [1, 0.75], [2, 0.75], [2, 1], [8, 1]], "a"]],
                marks: [[0.5, 1.25, "probe", "a", 10, -8], [1.5, 0.75, "drain", "g", 6, 16], [5, 1, "cruise", "b", 0, -10]],
            }), "One push of 1.25 and one drain of 0.75 average out to 1", "a");

        DIAGRAMS["d54-ecn-seq"] = diagram("One Mark Travels Forward, the Echo Travels Back", 372, () =>
            seq([["Laptop", "b"], ["ISP router", "p"], ["Web server", "g"]], [
                [0, 2, "SYN, ECE + CWR  [SEW]", "b"],
                [2, 0, "SYN-ACK, ECE  [S.E]", "g"],
                [2, 1, "data, ECT(0)", "g"],
                ["note", 1, "sets CE", "a"],
                [1, 0, "data, CE", "a"],
                [0, 2, "ACK with ECE (repeated)", "a"],
                ["note", 2, "cuts cwnd", "a"],
                [2, 0, "data, CWR", "g"],
            ], { x: 120, X: 600 }), "No packet is lost and none is sent again", "g");

        DIAGRAMS["d54-scalable"] = diagram("DCTCP Cuts as Deep as the Congestion Is Bad", 240, () =>
            hbars(30, 18, 660, [["before", 100, "b", "100 segments"], ["alpha 0.1", 95, "g", "95"], ["alpha 0.5", 75, "a", "75"], ["alpha 1", 50, "r", "50"], ["Reno, any mark", 50, "r", "50"]], { labelW: 110, textW: 90 }),
        "A few marks mean a small cut, many marks mean a halving", "a");
    }

    /* ---- 55. Queues, Bufferbloat and Active Queue Management */
    {
        DIAGRAMS["d55-where-wait"] = diagram("Packets Wait in Front of the Slow Link", 250, () =>
            topo({
                lap: [80, 66, "Laptop", "b", "socket, qdisc", "host"],
                rt: [320, 66, "Shop router", "a", "queue fills here", "router"],
                isp: [600, 66, "ISP", "b", "its own queue", "router"],
            }, [
                ["lap", "rt", "fast LAN", "b", { arrow: true }],
                ["rt", "isp", "20 Mbit/s", "a", { arrow: true }],
            ]) + note(320, 136, "arrives fast, leaves slowly: the bytes pile up", "a", "middle", 10.5) +
            cells(["1514", "1514", "1514", "1514", "1514"], 195, 148, 50, { k: "a" }) +
            note(455, 167, "leaves next →", "", "start", 10.5),
        "No slower link ahead, no standing queue", "a");

        DIAGRAMS["d55-buffer-delay"] = diagram("A Bigger Buffer Adds Delay, Not Speed", 250, () =>
            note(40, 22, "ping during an upload (idle: 23 ms)", "", "start", 11) +
            hbars(40, 34, 640, [
                ["24,000 B", 26, "g", "26 ms · 18.2 Mbit/s"],
                ["60,000 B", 39, "g", "39 ms · 18.9 Mbit/s"],
                ["250,000 B", 98, "a", "98 ms · 18.9 Mbit/s"],
                ["1,000,000 B", 313, "r", "313 ms · 18.9 Mbit/s"],
            ], { labelW: 110, textW: 150, h: 26, gap: 12 }),
        "Around one BDP (60,000 bytes) the line is already full", "g");

        DIAGRAMS["d55-red"] = diagram("RED Drops More as the Average Queue Grows", 300, () =>
            plot(70, 34, 610, 160, {
                xmax: 80, ymax: 1, xt: [0, [20, "20 (low)"], 40, [60, "60 (high)"], [80, "80"]], yt: [0, [0.1, "0.1"], [1, "1.0"]],
                xl: "average queue (packets)", yl: "drop chance",
                series: [[[[0, 0], [20, 0], [60, 0.1]], "a"], [[[60, 0.1], [60, 1], [80, 1]], "r"]],
                marks: [[40, 0.05, "0.05 at 40", "a", -10, -14], [70, 1, "drop all", "r", 0, 18]],
            }),
        "Example settings: low 20, high 60, MaxP 0.1", "p");

        DIAGRAMS["d55-codel"] = diagram("CoDel Drops Only When the Delay Stays High", 300, () =>
            plot(70, 34, 610, 160, {
                xmax: 470, ymax: 30, xt: [0, [100, "100"], [200, "200"], [271, "271"], [328, "328 ms"]], yt: [0, [5, "5"], [30, "30 ms"]],
                xl: "time since the delay passed 5 ms", yl: "waiting time",
                lines: [[5, "target 5 ms", "g"]],
                series: [[[[0, 5], [40, 18], [100, 24], [200, 23], [271, 20], [328, 14], [378, 4]], "a"]],
                marks: [[100, 24, "drop 1", "r", 0, -12], [200, 23, "drop 2", "r", 0, -12], [271, 20, "drop 3", "r", 0, -12], [328, 14, "drop 4", "r", 14, -12]],
            }),
        "Gaps shrink as interval / √count: 100, 71, 58 ms", "a");

        DIAGRAMS["d55-two-queues"] = diagram("A Queue of Its Own Protects Small Traffic", 250, () =>
            panel(14, 12, 336, 166, "ONE SHARED QUEUE", "r") +
            cells(["up", "up", "up", "up", "ping"], 32, 66, 46, { hl: { 4: "a" } }) +
            note(32, 122, "← ping waits behind the upload", "r", "start", 10.5) +
            note(182, 160, "ping: 313 ms", "r", "middle", 13) +
            panel(370, 12, 336, 166, "TWO QUEUES", "g") +
            cells(["ping"], 388, 54, 46, { hl: { 0: "g" } }) +
            note(446, 73, "served first", "g", "start", 10.5) +
            cells(["up", "up", "up", "up", "up"], 388, 100, 46, { k: "b" }) +
            note(538, 160, "ping: 22 ms", "g", "middle", 13),
        "Same upload, same 1,000,000-byte upload queue", "g");
    }

    /* ---- 56. QoS: Marking, Shaping and Policing */
    {
        DIAGRAMS["d56-pipeline"] = diagram("Five Steps Turn One Stream Into Ranked Queues", 240, () =>
            card2(16, 66, 108, 56, "1 Classify", "port 5004?", "b") + arr(126, 94, 152, 94, "a") +
            card2(156, 66, 108, 56, "2 Mark", "DSCP 46", "p") + arr(266, 94, 292, 94, "a") +
            card2(296, 66, 108, 56, "3 Meter", "over rate?", "p") + arr(406, 94, 432, 94, "a") +
            card2(436, 66, 128, 56, "4 Act", "police or shape", "r") + arr(566, 94, 592, 94, "a") +
            card2(596, 66, 108, 56, "5 Schedule", "which first", "g") +
            note(70, 146, "what is it?", "", "middle") + note(210, 146, "write it down", "", "middle") + note(350, 146, "count bytes", "", "middle") + note(500, 146, "drop or delay", "", "middle") + note(650, 146, "onto the link", "", "middle"),
        "Classify once at the edge; later devices just read the mark", "a");

        DIAGRAMS["d56-marks"] = diagram("One Byte in the IP Header, Three Bits in the VLAN Tag", 250, () =>
            note(18, 22, "IP header byte, EF shown: 101110 00 = 0xb8", "a", "start", 11.5) +
            fields([[["DSCP = 101110 (46)", 6, "a"], ["ECN 00", 2, "s"]]], 18, 32, 684, { bits: 8 }) +
            note(18, 118, "802.1Q VLAN tag (layer 2): D = drop eligible; gone with the tag", "p", "start", 11.5) +
            fields([[["TPID", 16, "s"], ["PCP", 3, "p"], ["D", 1, "s"], ["VLAN ID", 12, "b"]]], 18, 128, 684),
        "DSCP travels with the packet; PCP only with the tag", "a");

        DIAGRAMS["d56-wmm"] = diagram("Top Three Bits Put Voice in the Video Queue", 244, () =>
            card2(20, 72, 150, 56, "EF packet", "DSCP 101110", "a") +
            arr(172, 88, 256, 48, "r") + arr(172, 112, 256, 152, "g") +
            note(176, 52, "shortcut", "r") + note(176, 156, "RFC 8325", "g") +
            card2(260, 22, 170, 52, "top bits 101", "UP 5", "r") + arr(432, 48, 512, 48, "r") + card2(516, 22, 184, 52, "AC_VI", "video queue", "r") +
            card2(260, 126, 170, 52, "table lookup", "UP 6", "g") + arr(432, 152, 512, 152, "g") + card2(516, 126, 184, 52, "AC_VO", "voice queue", "g"),
        "Configure an explicit DSCP-to-UP table on the access point", "a");

        DIAGRAMS["d56-bucket"] = diagram("Same Bucket, Same 5 Packets: Delay or Drop", 270, () =>
            panel(14, 12, 336, 190, "SHAPER: keeps the excess", "g") +
            cells(["1", "2", "3"], 34, 62, 40, { k: "g" }) + note(166, 80, "sent at 0 ms", "g") +
            cells(["4"], 34, 108, 40, { k: "a" }) + note(86, 126, "sent at 1 ms", "a") +
            cells(["5"], 34, 154, 40, { k: "a" }) + note(86, 172, "sent at 2 ms", "a") +
            panel(370, 12, 336, 190, "POLICER: drops the excess", "r") +
            cells(["1", "2", "3"], 390, 62, 40, { k: "g" }) + note(522, 80, "sent at 0 ms", "g") +
            cells(["4", "5"], 390, 122, 40, { k: "r" }) + note(482, 140, "lost, no wait", "r"),
        "Bucket holds 3 packets; 1 new packet's worth of tokens per ms", "a");

        DIAGRAMS["d56-queues"] = diagram("A Marked Packet Skips the Upload Queue", 260, () =>
            card2(16, 82, 130, 52, "shop router", "filter on DSCP", "p") +
            arr(148, 96, 206, 48, "a") + arr(148, 120, 206, 164, "b") +
            note(210, 22, "1:10, served first (EF)", "a", "start", 11) +
            cells(["EF"], 210, 30, 54, { k: "a" }) +
            note(210, 138, "1:30, everything else", "b", "start", 11) +
            cells(["up", "up", "up", "up", "up", "web"], 210, 146, 54, { k: "b" }) +
            arr(268, 48, 560, 94, "a") + arr(540, 164, 560, 124, "b") +
            card2(564, 82, 140, 52, "wan0 line", "19 Mbit/s", "g") +
            note(360, 199, "marked ping 23 ms, unmarked 340 ms", "g", "middle", 11.5),
        "Both pings share one line; only the order of sending differs", "a");

        DIAGRAMS["d56-trust"] = diagram("A Mark Lasts Until a Network Rewrites It", 220, () =>
            topo({
                pc: [70, 70, "Laptop", "b", "sends 0x0", "host"],
                r: [240, 70, "Shop", "a", "sets 0xb8", "router"],
                isp: [460, 70, "ISP", "r", "bleaches", "router"],
                web: [650, 70, "Web", "s", "gets 0x0", "server"],
            }, [
                ["pc", "r", "tos 0x0", "b", { arrow: true }],
                ["r", "isp", "tos 0xb8", "a", { arrow: true }],
                ["isp", "web", "tos 0x0", "r", { arrow: true }],
            ]) + note(360, 148, "ISP = NorthLine's router, with a test rule that bleaches", "", "middle"),
        "Each network decides what a mark means inside its own walls", "a");
    }

    /* ---- 57. TCP Connections at Scale */
    {
        DIAGRAMS["d57-two-queues"] = diagram("A Connection Waits Twice Before the Program Sees It", 240, () =>
            card(14, 56, 92, 44, "SYN arrives", "b") + arr(108, 78, 146, 78, "a") +
            panel(150, 22, 160, 112, "SYN QUEUE", "a") + card(166, 66, 128, 26, "SYN-RECV", "a") + note(230, 116, "half-open requests", "", "middle") +
            arr(312, 78, 388, 78, "g") + tag(350, 62, "final ACK", "g") +
            panel(392, 22, 160, 112, "ACCEPT QUEUE", "g") + card(408, 66, 128, 26, "ESTAB", "g") + note(472, 116, "length = backlog", "", "middle") +
            arr(554, 78, 602, 78, "p") + tag(578, 62, "accept", "p") + card(606, 56, 100, 44, "Program", "p") +
            note(230, 156, "full: cookie or drop", "r", "middle") + note(472, 156, "full: SYN dropped", "r", "middle"),
        "The kernel fills both queues; only the program empties the second one", "a");

        DIAGRAMS["d57-cookie"] = diagram("A SYN Cookie Keeps the State in the Number", 270, () =>
            panel(14, 12, 336, 196, "NORMAL", "b") + card(34, 56, 110, 32, "SYN", "b") + arr(146, 72, 200, 72, "b") + card(204, 56, 126, 32, "entry stored", "a") +
            card(34, 106, 110, 32, "SYN-ACK y", "b") + card(34, 156, 110, 32, "ACK y+1", "b") + arr(146, 172, 200, 172, "b") + card(204, 156, 126, 32, "find entry", "g") +
            panel(370, 12, 336, 196, "WITH A COOKIE", "g") + card(390, 56, 110, 32, "SYN", "b") + arr(502, 72, 556, 72, "p") + card(560, 56, 126, 32, "stores nothing", "s") +
            card(390, 106, 110, 32, "SYN-ACK c", "p") + note(504, 126, "c = made from a secret", "p", "start") +
            card(390, 156, 110, 32, "ACK c+1", "b") + arr(502, 172, 556, 172, "g") + card(560, 156, 126, 32, "check, build", "g"),
        "A forged source never sends c+1, so it never costs the server memory", "g");

        DIAGRAMS["d57-port-budget"] = diagram("Rate Times 60 Seconds Must Fit in 28,232 Ports", 300, () =>
            plot(84, 36, 590, 170, {
                xmax: 90, ymax: 40000, xt: [0, 30, 47, 60, [90, "90 s"]], yt: [0, [12000, "12,000"], [28232, "28,232"], [40000, "40,000"]], xl: "time", yl: "ports held",
                lines: [[28232, "all client ports: 28,232", "r"]],
                series: [[[[0, 0], [47, 28232], [90, 28232]], "r"], [[[0, 0], [60, 12000], [90, 12000]], "g"]],
                marks: [[47, 28232, "600/s: full at 47 s", "r", -96, -10], [60, 12000, "200/s: levels off at 12,000", "g", -30, -12]],
            }), "A new connection per request, closed by the client, each port held for 60 s", "r");

        DIAGRAMS["d57-half-open"] = diagram("The Router Forgot, but Both Ends Say ESTAB", 250, () =>
            topo({
                laptop: [90, 84, "Laptop", "a", "ESTAB, waiting", "host"],
                router: [360, 84, "Router", "r", "entry deleted", "router"],
                web: [620, 84, "Web server", "a", "ESTAB, 21 bytes queued", "server"],
            }, [
                ["laptop", "router", "silent", "s", { dash: true }],
                ["web", "router", "data, resent", "r", { arrow: true }],
            ]) + note(360, 166, "no entry: treated as new traffic from outside, dropped", "r", "middle"),
        "An idle limit in the middle breaks a connection without telling either end", "r");

        DIAGRAMS["d57-tfo"] = diagram("The Second Visit Puts the Request in the SYN", 410, () =>
            seq([["Laptop", "b"], ["Web server", "g"]], [
                ["gap", "first visit"],
                [0, 1, "SYN + cookie request", "b", { time: "0 ms" }],
                [1, 0, "SYN-ACK + cookie", "p", { time: "28 ms" }],
                [0, 1, "GET /bikes.json", "b"],
                [1, 0, "200 OK", "g", { time: "52 ms" }],
                ["gap", "next connection"],
                [0, 1, "SYN + cookie + GET", "a", { time: "0 ms" }],
                [1, 0, "SYN-ACK, then 200 OK", "g", { time: "26 ms" }],
            ], { x: 160, X: 580 }), "One round trip saved, but a repeated SYN can repeat the request", "a");
    }

    /* ---- 58. QUIC: A Transport Built on UDP */
    {
        DIAGRAMS["d58-hol"] = diagram("One Lost Packet: TCP Stops All Files, QUIC Stops One", 268, () =>
            panel(14, 12, 336, 196, "TCP: ONE BYTE STREAM", "r") +
                cells(["A1", "B1", "C1", "A2", "B2", "C2"], 38, 74, 48, { hl: { 0: "g", 1: "r", 2: "a", 3: "a", 4: "a", 5: "a" } }) +
                note(110, 132, "lost", "r", "middle") + note(62, 152, "delivered", "g", "middle") + note(230, 132, "arrived, but must wait", "a", "middle") +
                mid(182, 188, "usable: 1 of 6 packets", "r") +
            panel(370, 12, 336, 196, "QUIC: ONE STREAM PER FILE", "g") +
                note(390, 72, "file A", "") + cells(["A1", "A2"], 448, 54, 62, { hl: { 0: "g", 1: "g" } }) + note(590, 72, "complete", "g") +
                note(390, 112, "file B", "") + cells(["B1", "B2"], 448, 94, 62, { hl: { 0: "r", 1: "a" } }) + note(590, 112, "waits", "a") +
                note(390, 152, "file C", "") + cells(["C1", "C2"], 448, 134, 62, { hl: { 0: "g", 1: "g" } }) + note(590, 152, "complete", "g") +
                mid(538, 188, "usable: 4 of 6 packets", "g"),
        "Order is kept inside a stream, not between streams", "g");

        DIAGRAMS["d58-cid"] = diagram("The Address Changes, the ID Still Finds the Connection", 250, () =>
            topo({
                wifi: [110, 50, "Phone, Wi-Fi", "b", "address 1", "host"],
                mob: [110, 150, "Same phone, mobile", "a", "address 2", "host"],
                net: [350, 100, "Internet", "s", "", "cloud"],
                srv: [590, 100, "Server", "g", "issued IDs X and Y", "server"],
            }, [
                ["wifi", "net", "ID X", "b", { arrow: true, dash: "5 4" }],
                ["mob", "net", "ID Y", "a", { arrow: true }],
                ["net", "srv", "", "a", { arrow: true }],
            ]), "TCP would need a new connection: its name is the addresses and ports");

        DIAGRAMS["d58-datagram"] = diagram("One 1200-Byte Datagram Holds Three Packets", 214, () =>
            note(18, 24, "Datagram 5, laptop → server", "") +
            packet([["Initial", "ACK", "b", 1.4], ["Handshake", "ACK, Finished", "p", 1.6], ["1-RTT (short header)", "new IDs, control streams, GET, PADDING 829 B", "a", 2.6]], 18, 36, 684, { h: 40 }) +
            card(18, 106, 200, 34, "long header: has Length", "b") + card(230, 106, 200, 34, "long header: has Length", "p") + card(442, 106, 260, 34, "no Length: must be last", "a"),
        "A datagram holding an Initial is padded to at least 1200 bytes");

        DIAGRAMS["d58-flow"] = diagram("A Small Window Makes a Fast Line Slow", 190, () =>
            hbars(30, 24, 660, [["64K window", 3.39, "r", "3.4 s"], ["256K window", 1.07, "a", "1.1 s"], ["16M window", 0.64, "g", "0.64 s"]], { h: 24, gap: 14 }),
        "Same 5 MB file, same line: only the receiver's window changed", "r");

        DIAGRAMS["d58-pto"] = diagram("No Answer: the Probe Timer Doubles", 196, () =>
            seg(78, 80, 99, 80, "s") + seg(155, 80, 253, 80, "s") + seg(309, 80, 561, 80, "s") + seg(617, 80, 642, 80, "s") +
            pill(26, 66, 48, 28, "0 s", "a") + pill(103, 66, 48, 28, "1 s", "a") + pill(257, 66, 48, 28, "3 s", "a") + pill(565, 66, 48, 28, "7 s", "a") + pill(646, 66, 48, 28, "8 s", "r") +
            note(88, 52, "wait 1 s", "p", "middle") + note(204, 52, "wait 2 s", "p", "middle") + note(435, 52, "wait 4 s", "p", "middle") +
            note(50, 114, "Initial", "", "middle") + note(127, 114, "probe", "", "middle") + note(281, 114, "probe", "", "middle") + note(589, 114, "probe", "", "middle") + note(670, 114, "gives up", "r", "middle"),
        "Each silent wait is twice as long as the one before", "a");
    }

    /* ---- 59. QUIC in Operation and Other Transports */
    {
        DIAGRAMS["d59-replay"] = diagram("Early Data Can Be Sent Twice", 310, () =>
            seq([["Client", "b"], ["Attacker", "r"], ["Server", "g"]], [
                [0, 2, "Initial + 0-RTT booking", "b"],
                ["note", 1, "records the bytes", "r"],
                ["note", 2, "books 1", "a"],
                [1, 2, "same bytes again", "r"],
                ["note", 2, "books 2", "r"],
            ], { x: 100, X: 620 }), "Send early only what is harmless to run twice", "r");

        DIAGRAMS["d59-amplification"] = diagram("The Server May Send Three Times What It Got", 210, () =>
            hbars(20, 24, 680, [
                ["client sent", 1200, "b", "1200 B"],
                ["server may send", 3600, "a", "3600 B"],
                ["test server sent", 1835, "g", "1835 B"],
                ["large chain needs", 4800, "r", "4800 B"],
            ], { max: 4800, labelW: 130, h: 22, gap: 12 }), "Above the limit the server waits for the client: one more round trip", "p");

        DIAGRAMS["d59-cid-routing"] = diagram("Route on the Connection ID, Not the Address", 270, () =>
            panel(14, 12, 336, 196, "HASH OF ADDRESSES", "r") +
            card(34, 58, 120, 34, "new port", "a") + arr(156, 75, 196, 75, "a") + card(200, 58, 130, 34, "balancer", "b") +
            arr(265, 94, 265, 138, "r") + card2(200, 142, 130, 46, "web3", "never saw it", "r") +
            card2(34, 142, 120, 46, "web2", "has the state", "s") +
            panel(370, 12, 336, 196, "READ THE CONNECTION ID", "g") +
            card(390, 58, 120, 34, "new port", "a") + arr(512, 75, 552, 75, "a") + card(556, 58, 130, 34, "balancer", "b") +
            arr(621, 94, 621, 138, "g") + card2(556, 142, 130, 46, "web2", "server 2 in ID", "g") +
            card2(390, 142, 120, 46, "web3", "not chosen", "s"),
        "The ID carries the server number; the address is free to change", "g");

        DIAGRAMS["d59-policing"] = diagram("Drop the Whole Flow, Not Random Packets", 260, () =>
            panel(14, 12, 336, 188, "DROP SOME PACKETS", "r") +
            card(34, 58, 296, 32, "handshake gets through", "b") + arr(182, 92, 182, 108, "r") +
            card(34, 112, 296, 32, "data loses packets", "r") + arr(182, 146, 182, 162, "r") +
            card(34, 166, 296, 28, "slow page, no fallback", "r") +
            panel(370, 12, 336, 188, "BLOCK THE FLOW", "g") +
            card(390, 58, 296, 32, "no handshake reply", "b") + arr(538, 92, 538, 108, "g") +
            card(390, 112, 296, 32, "client tries TCP", "a") + arr(538, 146, 538, 162, "g") +
            card(390, 166, 296, 28, "page loads", "g"),
        "A clean block is kinder than a lossy one", "g");

        DIAGRAMS["d59-transports"] = diagram("Where Each Transport Sits", 290, () =>
            card(14, 16, 170, 34, "HTTP/3", "s") + arr(99, 52, 99, 72, "a") +
            card2(14, 76, 170, 46, "QUIC", "inside UDP", "a") + arr(99, 124, 99, 146, "a") +
            card2(14, 150, 170, 46, "UDP", "protocol 17", "b") +
            card2(202, 76, 160, 46, "MPTCP", "several subflows", "p") + arr(282, 124, 282, 146, "p") +
            card2(202, 150, 160, 46, "TCP", "protocol 6", "b") +
            card2(380, 150, 150, 46, "SCTP", "protocol 132", "b") +
            card2(548, 150, 158, 46, "DCCP", "protocol 33", "s") +
            card(14, 204, 692, 28, "IP", "g") +
            note(543, 90, "NATs and firewalls pass TCP and UDP", "", "middle", 10.6) +
            note(543, 108, "other numbers are often lost", "r", "middle", 10.6),
        "A new transport inside UDP needs no new router and no new kernel", "a");
    }

    /* ---- 60. Network Performance: The Maths of Speed */
    {
        DIAGRAMS["d60-three-limits"] = diagram("The Lowest Ceiling Sets the Speed", 236, () =>
            note(24, 24, "Far server: RTT 104 ms, 256 KB buffer, 1% loss", "", "start", 12) +
            hbars(24, 40, 672, [["link rate", 100, "b", "100 Mbit/s"], ["window ÷ RTT", 25.6, "p", "25.6 Mbit/s"], ["loss formula", 1.36, "r", "1.36 Mbit/s"]], { h: 30, gap: 14, max: 100, labelW: 130, textW: 110 }) +
            pill(380, 140, 260, 28, "flow gets about 1.36 Mbit/s", "r"),
        "One flow goes no faster than its smallest ceiling", "a");

        DIAGRAMS["d60-window-wait"] = diagram("A Small Window Leaves the Line Idle", 344, () =>
            seq([["Server", "g"], ["Laptop", "b"]], [
                [0, 1, "one window of data", "a", { time: "0 ms" }],
                ["gap", "server has used its window: it waits"],
                [1, 0, "ACKs arrive", "b", { time: "104 ms" }],
                [0, 1, "next window", "a", { time: "104 ms" }],
                ["gap", "waits again"],
                [1, 0, "ACKs arrive", "b", { time: "208 ms" }],
            ], { x: 150, X: 590 }), "At most one window per round trip: 65,535 B per 104 ms is 5.0 Mbit/s", "p");

        DIAGRAMS["d60-mathis"] = diagram("100 Times Less Loss Gives 10 Times the Speed", 224, () =>
            note(24, 24, "Mathis estimate for one Reno flow: RTT 100 ms, segments of 1,460 bytes", "", "start", 12) +
            hbars(24, 42, 672, [["loss 1%", 1.42, "r", "1.42 Mbit/s"], ["loss 0.01%", 14.2, "a", "14.2 Mbit/s"], ["loss 0.0001%", 142, "g", "142 Mbit/s"]], { h: 30, gap: 14, max: 142, labelW: 120, textW: 110 }),
        "Speed follows 1 ÷ √loss: twice the speed needs four times less loss", "p");

        DIAGRAMS["d60-round-trips"] = diagram("Each Layer of Setup Costs a Round Trip", 318, () =>
            note(24, 24, "Round trips from a new or open connection to the first byte (DNS not counted)", "", "start", 12) +
            hbars(24, 40, 672, [["HTTPS, TLS 1.2", 4, "r", "4"], ["HTTPS, TLS 1.3", 3, "a", "3"], ["plain HTTP", 2, "b", "2"], ["QUIC, new", 2, "b", "2"], ["QUIC, 0-RTT", 1, "g", "1"], ["open connection", 1, "g", "1"]], { h: 24, gap: 10, max: 4, labelW: 140, textW: 50 }),
        "Multiply by the RTT: at 104 ms, 4 trips are 416 ms and 1 trip is 104 ms", "a");

        DIAGRAMS["d60-percentiles"] = diagram("The Average Hides the Slow Tail", 290, () =>
            plot(70, 34, 610, 156, {
                xmax: 100, ymax: 80, xt: [0, 25, 50, 75, [100, "100"]], yt: [0, 20, 40, 60, 80], xl: "ping number, sorted by time", yl: "ms",
                lines: [[25.9, "", "p"]],
                series: [[[[1, 21.5], [10, 22.5], [30, 22.6], [50, 22.7], [60, 22.8], [70, 23.7], [80, 24.6], [90, 29.4], [93, 34.8], [95, 41.9], [97, 52.1], [98, 66.5], [99, 69.5], [100, 76.4]], "a"]],
                marks: [[20, 25.9, "average 25.9 ms", "p", 0, -18], [50, 22.7, "p50 22.7", "b", 0, 22], [95, 41.9, "p95 41.9", "a", -46, -6], [99, 69.5, "p99 69.5", "r", -48, -4]],
            }), "Half the pings took 22.7 ms or less, but the slowest took 76.4 ms", "r");
    }

    /* ---- 61. DNS Resolution in Depth */
    {
        DIAGRAMS["d61-message"] = diagram("One Header Layout for Every Message", 268, () =>
            note(18, 20, "the 12-byte header, 32 bits per row", "", "start", 11) +
            fields([
                [["ID  a79c", 16, "b"], ["Flags  8180", 16, "a"]],
                [["QDCOUNT  1", 16, "p"], ["ANCOUNT  1", 16, "g"]],
                [["NSCOUNT  0", 16, "s"], ["ARCOUNT  0", 16, "s"]],
            ], 18, 30, 684) +
            note(18, 160, "the whole 59-byte answer", "", "start", 11) +
            packet([["header", "12 B", "a", 1.2], ["question: www.lanterncycles.example A IN", "31 B", "b", 3], ["answer", "16 B", "g", 1.6]], 18, 168, 684, { h: 28 }),
            "The four counts say how many entries each following part holds");

        DIAGRAMS["d61-glue"] = diagram("A Referral Names the Next Server and Gives Its Address", 320, () =>
            topo({
                res: [100, 150, "Resolver", "a", ".153", "server"],
                root: [480, 46, "Root", "b", "203.0.113.201", "server"],
                tld: [480, 136, ".example", "b", "203.0.113.202", "server"],
                ns: [480, 226, "ns1", "g", "203.0.113.53", "server"],
            }, [
                ["res", "root", "1. go to .202", "p", { arrow: true, at: 0.55 }],
                ["res", "tld", "2. go to .53", "p", { arrow: true, at: 0.62 }],
                ["res", "ns", "3. 203.0.113.10", "g", { arrow: true, at: 0.6 }],
            ]) + note(640, 50, "referral", "p", "middle", 11) + note(640, 140, "referral + glue", "p", "middle", 11) + note(640, 230, "answer, AA", "g", "middle", 11),
            "Each step is closer to the name. Only the last server owns the answer", "g");

        DIAGRAMS["d61-truncation"] = diagram("Too Big for UDP Means Ask Again Over TCP", 312, () =>
            seq([["Laptop", "b"], ["ns1", "g"]], [
                [0, 1, "UDP: A? nosuch, I take 512 bytes", "b"],
                [1, 0, "UDP: NXDOMAIN, TC set, 57 bytes", "r"],
                [0, 1, "TCP handshake", "s", { dash: true }],
                [0, 1, "TCP: the same question, 2 + 57 bytes", "b"],
                [1, 0, "TCP: full answer, 2 + 564 bytes", "g"],
            ], { x: 160, X: 560, step: 36 }), "Block TCP port 53 and step three never completes", "r");

        DIAGRAMS["d61-stale"] = diagram("An Expired Answer Can Still Save the Day", 290, () =>
            plot(70, 34, 610, 150, {
                xmax: 120, ymax: 60, xt: [0, 30, 60, 90, [120, "120 s"]], yt: [0, 30, 60], xl: "seconds since api was fetched", yl: "TTL in reply",
                series: [[[[0, 60], [60, 0]], "a"], [[[65, 30], [120, 30]], "p", "5 4"]],
                marks: [[20, 40, "fresh: counts down", "a", 70, -6], [65, 30, "stale: TTL 30", "p", 40, -16]],
            }), "Stale data is a fallback, used only when the zone's servers do not answer", "p");

        DIAGRAMS["d61-client"] = diagram("A Program's Lookup Passes Three Gates", 236, () =>
            card2(14, 48, 120, 52, "Program", "getaddrinfo", "b") + arr(136, 74, 164, 74, "a") +
            card2(168, 48, 140, 52, "1. /etc/hosts", "listed? stop", "a") + arr(310, 74, 338, 74, "a") +
            card2(342, 48, 170, 52, "2. search + ndots", "which names to try", "p") + arr(514, 74, 542, 74, "a") +
            card2(546, 48, 160, 52, "3. nameserver", "192.168.10.1", "g") +
            card(150, 128, 176, 34, "dig skips gate 1", "r") + card(346, 128, 162, 34, "dig skips gate 2", "r") +
            card2(546, 120, 160, 50, "silent?", "wait 5 s, try next", "r") + arr(626, 102, 626, 116, "r"),
            "dig tests only the last gate. getent goes through all three", "r");
    }

    /* ---- 62. DNS Records, Zones and Delegation */
    {
        DIAGRAMS["d62-delegation"] = diagram("A Zone Ends Where a Delegation Starts", 320, () =>
            card(270, 12, 180, 32, "root  .", "s") + arr(360, 46, 360, 60, "s") +
            card(270, 64, 180, 32, "example", "s") + arr(360, 98, 360, 112, "s") +
            card2(230, 116, 260, 46, "zone lanterncycles.example", "www, api, shop, NS events", "b") +
            arr(360, 166, 360, 206, "a") + seg(40, 186, 330, 186, "r", "6 5") + seg(390, 186, 680, 186, "r", "6 5") +
            note(40, 178, "zone cut", "r", "start", 11) + note(390, 178, "NS + glue live above the line", "a", "start", 10.5) +
            card2(230, 210, 260, 46, "zone events.lanterncycles.example", "SOA, NS, spring, tickets, *", "g") +
            note(506, 234, "ns1 .55, ns2 .56", "g", "start", 10.5) + note(506, 140, "ns1 .53, ns2 .54", "b", "start", 10.5),
        "One domain, two zones: the parent points down, the child holds the true records", "g");

        DIAGRAMS["d62-soa"] = diagram("Four SOA Timers Run on Very Different Scales", 220, () =>
            hbars(20, 18, 680, [
                ["negative caching", 300, "p", "300 s = 5 min"],
                ["retry", 900, "a", "900 s = 15 min"],
                ["refresh", 7200, "b", "7200 s = 2 h"],
                ["expire", 1209600, "r", "14 days"],
            ], { labelW: 130, textW: 110 }) + note(20, 146, "Bars to scale: the first three are slivers beside expire.", "", "start", 10.5),
        "Expire is the safety net: a secondary can lose its primary for up to 14 days", "a");

        DIAGRAMS["d62-wildcard"] = diagram("The Wildcard Answers Only for Names That Do Not Exist", 300, () =>
            card(260, 12, 200, 34, "Does the name exist?", "a") +
            arr(300, 48, 180, 82, "g") + tag(228, 66, "yes", "g") + arr(420, 48, 540, 82, "p") + tag(492, 66, "no", "p") +
            card2(70, 86, 220, 46, "use its own records", "no such type: no data", "g") +
            card2(430, 86, 220, 46, "closest existing parent", "has a * child?", "p") +
            arr(500, 134, 430, 168, "g") + tag(455, 150, "yes", "g") + arr(580, 134, 630, 168, "r") + tag(618, 150, "no", "r") +
            card2(320, 172, 200, 46, "answer from *", "any.old → .10", "g") + card2(560, 172, 146, 46, "NXDOMAIN", "tickets.spring", "r") +
            note(70, 160, "spring, asked for A:", "g", "start", 11) + note(70, 178, "it exists with TXT only → no data", "", "start", 10.5),
        "An existing name, even one with no record of that type, blocks the wildcard", "p");

        DIAGRAMS["d62-transfer"] = diagram("A Change Reaches the Secondary in Three Steps", 344, () =>
            seq([["Chen's laptop", "b"], ["Primary .55", "a"], ["Secondary .56", "g"]], [
                [0, 1, "update add tickets (signed)", "a"],
                ["note", 1, "serial 001 → 002", "p"],
                [1, 2, "1. NOTIFY", "a"],
                [2, 1, "2. SOA?  (answer: 002)", "b"],
                [2, 1, "3. IXFR? I have 001", "b"],
                [1, 2, "one added record", "g"],
                ["note", 2, "serial 002", "g"],
            ], { x: 90, X: 630, step: 30 }), "NOTIFY is only a hint: the secondary checks the serial itself", "g");

        DIAGRAMS["d62-overlap"] = diagram("Old Name Servers Must Outlive the Old Delegation", 240, () => {
            const x = (t) => 170 + t * 7;   /* minutes after 20:00 */
            let s = seg(x(0), 24, x(0), 150, "a", "5 4") + note(x(0), 18, "parent changed", "a", "middle", 11);
            s += note(18, 56, "old NS cached", "r", "start", 11.5) + card(x(0), 40, x(60) - x(0), 28, "up to 3600 s", "r");
            s += note(18, 108, "old servers", "g", "start", 11.5) + card(x(0), 92, x(70) - x(0), 28, "keep answering, same data", "g");
            s += seg(x(0), 150, x(70), 150, "s");
            [[0, "20:00"], [60, "21:00"], [70, "margin"]].forEach(([m, t]) => { s += seg(x(m), 146, x(m), 154, "s") + note(x(m), 170, t, "", "middle", 10.5); });
            return s;
        }, "The parent's TTL sets the earliest time, not the zone's 300 s", "g");
    }

    /* ---- 63. DNSSEC */
    {
        DIAGRAMS["d63-rrsig"] = diagram("The Signature Carries Its Own Dates and Key Number", 290, () =>
            fields([
                [["Type covered: A", 16, "b"], ["Algorithm: 13", 8, "p"], ["Labels: 3", 8, "s"]],
                [["Original TTL: 300 seconds", 32, "b"]],
                [["Expiration: 2027-12-01 00:00 UTC", 32, "r"]],
                [["Inception: 2026-12-01 00:00 UTC", 32, "g"]],
                [["Key tag: 30344", 16, "a"], ["Signer: lanterncycles.example.", 16, "a"]],
                [["Signature over these fields and the A records", 32, "p"]],
            ], 18, 14, 684, { h: 32 }), "Outside the two dates the signature counts for nothing", "r");

        DIAGRAMS["d63-chain"] = diagram("One Trust Anchor Vouches for the Whole Path", 292, () => {
            const col = (x, title, ksk, zsk, what, k) =>
                panel(x, 12, 208, 210, title, "b") + card2(x + 16, 50, 176, 44, ksk, "signs the key set", "p") + arr(x + 104, 96, x + 104, 108, "p") +
                card2(x + 16, 112, 176, 44, zsk, "signs the data", "b") + arr(x + 104, 158, x + 104, 170, "b") + card(x + 16, 174, 176, 34, what, k);
            return col(14, "ROOT", "KSK 37129", "ZSK 57232", "DS: example 65215", "a") +
                col(256, "example", "KSK 65215", "ZSK 41722", "DS: lantern 53093", "a") +
                col(498, "lanterncycles.example", "KSK 53093", "ZSK 30344", "www A 203.0.113.10", "g") +
                arr(208, 180, 270, 80, "a") + arr(450, 180, 512, 80, "a") + note(118, 236, "trust anchor: KSK 37129", "p", "middle", 10.5);
        }, "Each DS, signed by the parent, is a hash of the child's KSK", "g");

        DIAGRAMS["d63-nsec"] = diagram("NSEC Links the Names, So a Gap Is a Proof", 266, () =>
            card2(14, 76, 100, 44, "apex", "A NS SOA …", "b") + arr(116, 98, 134, 98, "a") + card(138, 76, 92, 44, "_dmarc", "b") + arr(232, 98, 250, 98, "s") +
            card(254, 76, 50, 44, "…", "s") + arr(306, 98, 324, 98, "s") + card2(328, 76, 100, 44, "mx1", "A", "a") + arr(430, 98, 478, 98, "a") +
            card(482, 76, 80, 44, "ns1", "a") + arr(564, 98, 582, 98, "s") + card(586, 76, 34, 44, "…", "s") + arr(622, 98, 634, 98, "s") + card(638, 76, 68, 44, "www", "b") +
            curve("M 672 122 Q 370 204 66 126", "s", "5 4") + tag(370, 188, "last name points back to the apex", "s") +
            card(374, 14, 160, 32, "nosuch: in this gap", "r") + arr(454, 48, 454, 92, "r") +
            note(125, 62, "* sorts here", "r", "middle", 10.5), "A signed gap says: no name exists between these two", "p");

        DIAGRAMS["d63-states"] = diagram("Three Outcomes Come From Two Questions", 276, () =>
            card(250, 14, 220, 40, "Does the parent have a DS?", "p") +
            arr(300, 56, 160, 94, "s") + tag(220, 74, "no, proven", "s") + arr(420, 56, 540, 94, "a") + tag(490, 74, "yes", "a") +
            card2(50, 98, 220, 46, "INSECURE", "plain answer, no AD", "s") +
            card(400, 98, 280, 40, "Do signatures verify, in date?", "p") +
            arr(480, 140, 420, 170, "g") + tag(440, 154, "yes", "g") + arr(600, 140, 640, 170, "r") + tag(630, 154, "no", "r") +
            card2(320, 174, 190, 46, "SECURE", "answer with AD", "g") + card2(540, 174, 166, 46, "BOGUS", "SERVFAIL, no data", "r"),
        "Unsigned still resolves; wrongly signed does not", "r");

        DIAGRAMS["d63-roll"] = diagram("Keep the Old Key Until the Old DS Has Expired", 232, () =>
            table(30, 14, [["Step", 250], ["DS at the parent", 190], ["KSKs in the child", 220]], [
                ["1. start", "old", "old"],
                ["2. add new KSK, wait DNSKEY TTL", "old", "old + new"],
                ["3. change the DS, wait DS TTL", "new", "old + new"],
                ["4. remove the old KSK", "new", "new"],
            ], { hl: { "1,2": "a", "2,1": "a", "3,2": "g" }, rowH: 30 }), "In every step at least one DS matches a published key", "g");
    }

    /* ---- 64. Encrypted DNS and DNS at Scale */
    {
        DIAGRAMS["d64-transports"] = diagram("The Same DNS Message Travels in Four Wrappers", 310, () => {
            const col = (x, title, stack, k, port) => mid(x + 79, 22, title, k, 13) + layers(x, 34, 158, stack, { h: 30 }) + pill(x + 29, 220, 100, 22, port, k);
            return col(14, "Plain DNS", [["DNS", "", "g"], ["UDP", "", "b"], ["IP", "", "s"]], "r", "port 53") +
                col(192, "DoT", [["DNS", "", "g"], ["TLS", "", "a"], ["TCP", "", "b"], ["IP", "", "s"]], "a", "TCP 853") +
                col(370, "DoH", [["DNS", "", "g"], ["HTTP", "", "p"], ["TLS", "", "a"], ["TCP", "", "b"], ["IP", "", "s"]], "a", "TCP 443") +
                col(548, "DoQ", [["DNS", "", "g"], ["QUIC + TLS", "", "a"], ["UDP", "", "b"], ["IP", "", "s"]], "a", "UDP 853");
        }, "Same question inside; the wrapper decides who can read or block it", "a");

        DIAGRAMS["d64-who-sees"] = diagram("Encryption Changes Who Can Read the Name", 260, () =>
            table(19, 14, [["Method", 150], ["Path near you", 170], ["Resolver or proxy", 190], ["Target", 172]], [
                ["Plain DNS", "who + name", "who + name", "no separate one"],
                ["DoT or DoH", "who only", "who + name", "no separate one"],
                ["Oblivious DoH", "who only", "who only", "name only"],
            ], { rowH: 34, hl: { "0,1": "r", "1,1": "g", "1,2": "a", "2,2": "g", "2,3": "a" } }) +
            note(360, 168, "“name” means the DNS question. The next connection can still show it (IP address, SNI).", "", "middle", 11),
        "Someone must read the question to answer it; Oblivious DoH keeps “who” and “what” apart", "p");

        DIAGRAMS["d64-geodns"] = diagram("GeoDNS Answers the Resolver, Not the User", 250, () =>
            topo({
                ph: [80, 80, "Phone", "b", "in region B", "host"],
                rs: [340, 80, "Resolver", "a", "in region A", "server"],
                au: [620, 80, "Authoritative", "p", "picks by asker", "server"],
            }, [
                ["ph", "rs", "asks", "b", { arrow: true }],
                ["rs", "au", "asks", "a", { arrow: true }],
            ]) + card(60, 142, 280, 34, "without ECS: answer for region A", "r") + card(380, 142, 280, 34, "with ECS: sees part of phone’s address", "g"),
        "Client Subnet passes a prefix such as /24, so the answer can fit the user", "g");

        DIAGRAMS["d64-rebinding"] = diagram("Rebinding: One Name, First Public and Then Private", 340, () =>
            seq([["Browser", "b"], ["Attacker DNS + web", "r"], ["Printer .50", "s"]], [
                [0, 1, "address of name?", "b"],
                [1, 0, "public address, short TTL", "r"],
                [1, 0, "page with a script", "r"],
                ["gap", "TTL runs out"],
                [0, 1, "address of same name?", "b"],
                [1, 0, "192.168.10.50", "r"],
                [0, 2, "script sends requests", "r"],
            ], { x: 100, X: 620, w: 150, step: 30 }), "Block private addresses in public answers, and check the Host header inside", "g");

        DIAGRAMS["d64-amplification"] = diagram("A Small Spoofed Query Makes a Large Reply", 270, () =>
            topo({
                at: [90, 60, "Attacker", "r", "fakes source", "host"],
                ns: [370, 60, "Name server", "b", "203.0.113.53", "server"],
                vi: [630, 60, "Victim", "s", "never asked", "host"],
            }, [
                ["at", "ns", "62 B", "r", { arrow: true }],
                ["ns", "vi", "472 B", "r", { arrow: true }],
            ]) + hbars(60, 140, 600, [["Query", 62, "a", "62 bytes"], ["Reply", 472, "r", "472 bytes"]], { labelW: 80 }),
        "472 ÷ 62 = 7.6 times; rate limits and source filtering shrink the harm", "r");
    }

    /* ---- 65. HTTP Semantics and HTTP/1.1 */
    {
        DIAGRAMS["d65-redirects"] = diagram("Pick a Redirect by Two Questions", 270, () =>
            note(300, 24, "METHOD MAY BECOME GET", "a", "middle", 11.5) + note(556, 24, "METHOD IS KEPT", "g", "middle", 11.5) +
            note(90, 72, "permanent move", "", "middle", 11.5) + note(90, 132, "temporary move", "", "middle", 11.5) +
            card(180, 44, 240, 48, "301 Moved Permanently", "a") + card(436, 44, 240, 48, "308 Permanent Redirect", "g") +
            card(180, 104, 240, 48, "302 Found", "a") + card(436, 104, 240, 48, "307 Temporary Redirect", "g") +
            card(180, 164, 240, 40, "303 See Other: then GET", "p") + card(436, 164, 240, 40, "304: not a move at all", "s"),
        "Use 308 or 307 when a POST must stay a POST", "g");

        DIAGRAMS["d65-conditional"] = diagram("One Validator, Two Very Different Answers", 250, () =>
            card2(18, 70, 190, 52, "Client has a copy", 'ETag "6b322510-112"', "b") +
            card2(264, 70, 190, 52, "Server compares", "If-None-Match", "p") +
            card2(512, 20, 190, 52, "304 Not Modified", "no content sent", "g") +
            card2(512, 122, 190, 52, "200 OK", "new file, new ETag", "a") +
            arr(210, 96, 260, 96, "b") + arr(456, 86, 508, 50, "g") + arr(456, 106, 508, 146, "a") +
            tag(482, 58, "same", "g") + tag(482, 134, "differs", "a"),
        "A 304 saves the bytes of the file, not the round trip", "p");

        DIAGRAMS["d65-framing"] = diagram("How a Receiver Finds the End of a Response", 330, () =>
            card(30, 14, 300, 40, "HEAD, 1xx, 204 or 304?", "b") + card(470, 14, 220, 40, "no body", "g") +
            card(30, 80, 300, 40, "Transfer-Encoding: chunked?", "b") + card(470, 80, 220, 40, "read until size 0", "g") +
            card(30, 146, 300, 40, "Content-Length?", "b") + card(470, 146, 220, 40, "read that many bytes", "g") +
            card(30, 212, 300, 40, "none of these", "s") + card(470, 212, 220, 40, "read until close", "r") +
            arr(332, 34, 466, 34, "g") + tag(400, 34, "yes", "g") + arr(332, 100, 466, 100, "g") + tag(400, 100, "yes", "g") +
            arr(332, 166, 466, 166, "g") + tag(400, 166, "yes", "g") + arr(332, 232, 466, 232, "r") +
            arr(180, 56, 180, 76, "b") + note(192, 70, "no", "", "start") + arr(180, 122, 180, 142, "b") + note(192, 136, "no", "", "start") +
            arr(180, 188, 180, 208, "b") + note(192, 202, "no", "", "start"),
        "Read-until-close cannot show that a body was cut off", "r");

        DIAGRAMS["d65-pipelining"] = diagram("A Slow First Answer Holds Back a Fast Second One", 312, () =>
            seq([["Laptop", "b"], ["Web server", "g"]], [
                [0, 1, "GET /slow", "b", { time: "0 s" }],
                [0, 1, "GET /bikes.json", "b"],
                ["note", 1, "list ready, must wait", "r"],
                ["gap", "2 seconds of work on /slow"],
                [1, 0, "200  Sorry for the wait.", "a", { time: "2 s" }],
                [1, 0, "200  274 bytes of JSON", "g"],
            ], { x: 150, X: 570 }), "HTTP/1.1 answers in the order of the requests", "r");

        DIAGRAMS["d65-hops"] = diagram("A Proxy Ends One Connection and Starts Another", 220, () =>
            topo({
                c: [90, 66, "Laptop", "b", "via NAT", "host"],
                l: [360, 66, "Balancer", "a", "203.0.113.100", "server"],
                a: [630, 66, "app1", "g", "203.0.113.11", "server"],
            }, [["c", "l", "connection 1", "b", { arrow: true }], ["l", "a", "connection 2", "a", { arrow: true }]]) +
            note(360, 138, "app1 sees peer 203.0.113.100", "", "middle", 11) +
            note(360, 156, "X-Forwarded-For: 198.51.100.7", "a", "middle", 11.5),
        "Hop-by-hop fields stop at the proxy; end-to-end fields go on", "p");
    }

    /* ---- 66. HTTP Caching */
    {
        DIAGRAMS["d66-caches"] = diagram("Two Kinds of Cache Sit Between You and the Origin", 236, () =>
            topo({
                a: [90, 58, "Asha", "b", "browser cache", "host"],
                d: [90, 134, "Dora", "b", "browser cache", "host"],
                c: [370, 96, "CDN cache", "a", "shared by all", "server"],
                o: [630, 96, "Origin", "g", "owns the content", "server"],
            }, [
                ["a", "c", "", "b", { arrow: true }],
                ["d", "c", "", "b", { arrow: true }],
                ["c", "o", "on a miss", "a", { arrow: true }],
            ]) + note(90, 22, "PRIVATE: one user", "b", "middle") + note(370, 40, "SHARED: many users", "a", "middle"),
        "A personal page may sit in a private cache, never in a shared one");

        DIAGRAMS["d66-validate"] = diagram("A 304 Sends Headers Instead of the File", 280, () =>
            seq([["Cache", "a"], ["Origin", "g"]], [
                ["note", 0, "copy is stale", "p"],
                [0, 1, "GET /bikes.json, If-None-Match: \"6b322510-112\"", "a"],
                [1, 0, "304 Not Modified, no body", "g"],
                ["note", 0, "reuse stored body", "g"],
                ["gap", "if the file had changed: 200 with the new body"],
            ], { x: 150, X: 570 }), "163 bytes came back instead of 512, after the same round trip");

        DIAGRAMS["d66-stale"] = diagram("One Header Gives a Copy Three Lives", 250, () =>
            note(18, 24, "Origin works", "g", "start", 11.5) +
            card(150, 34, 130, 40, "fresh: use it", "g") + card(290, 34, 200, 40, "old copy + refresh", "a") + card(500, 34, 200, 40, "wait for origin", "b") +
            note(18, 60, "age of copy", "", "start") +
            note(18, 108, "Origin fails", "r", "start", 11.5) +
            card(150, 118, 130, 40, "fresh: use it", "g") + card(290, 118, 260, 40, "old copy still served", "a") + card(560, 118, 140, 40, "error", "r") +
            mid(150, 176, "0 s", "", 10.5) + mid(284, 92, "5 s", "", 10.5) + mid(495, 92, "15 s", "", 10.5) + mid(284, 176, "5 s", "", 10.5) + mid(555, 176, "65 s", "", 10.5),
        "5 + 10 and 5 + 60: each stale window starts when freshness ends");

        DIAGRAMS["d66-vary"] = diagram("Vary Splits One URL Into Several Copies", 220, () =>
            card(18, 34, 190, 40, "Accept-Language: en", "b") + card(18, 100, 190, 40, "Accept-Language: fr", "p") +
            arr(212, 54, 266, 54, "b") + arr(212, 120, 266, 120, "p") +
            table(270, 26, [["URL", 150], ["Accept-Language", 130], ["Stored body", 150]], [
                ["/v1/demo/vary", "en", "language=en"],
                ["/v1/demo/vary", "fr", "language=fr"],
            ], { title: "SHARED CACHE", rowH: 44, hl: { 0: "b", 1: "p" } }),
        "More header values mean more copies and fewer hits", "a");

        DIAGRAMS["d66-policy"] = diagram("Two Questions Choose the Header", 296, () =>
            card(250, 14, 220, 40, "Different per user?", "p") +
            arr(250, 40, 140, 82, "r") + tag(195, 58, "yes", "r") + card2(20, 86, 240, 48, "account, bookings", "private, no-store", "r") +
            arr(470, 40, 540, 82, "g") + tag(505, 58, "no", "g") + card(430, 86, 220, 40, "Name has a hash?", "p") +
            arr(480, 130, 390, 164, "g") + tag(435, 144, "yes", "g") + card2(260, 168, 240, 48, "style.acb3a727.css", "max-age=31536000", "g") +
            arr(600, 130, 620, 164, "a") + tag(610, 144, "no", "a") + card2(520, 168, 180, 48, "pages, lists", "no-cache or short", "a"),
        "Long lifetimes are safe only when new content gets a new name");
    }

    /* ---- 67. HTTP/2 */
    {
        DIAGRAMS["d67-start"] = diagram("HTTP/2 Is Chosen Inside the TLS Handshake", 312, () =>
            seq([["Laptop", "b"], ["web server", "g"]], [
                [0, 1, "ClientHello: ALPN h2, http/1.1", "a"],
                [1, 0, "server flight: ALPN h2 chosen", "a"],
                [0, 1, "24-byte preface + SETTINGS", "p"],
                [0, 1, "HEADERS, stream 1: GET", "b"],
                [1, 0, "SETTINGS, then the response", "g"],
            ]), "ALPN adds no round trip. No ALPN offered means no h2.", "g");

        DIAGRAMS["d67-frame"] = diagram("Every Frame Names Its Length and Its Stream", 270, () =>
            fields([[["Length = 14", 24, "a"], ["Type = 1", 8, "b"]], [["Flags = 0x05", 8, "p"], ["R", 1, "s"], ["Stream identifier = 3 (31 bits)", 23, "g"]],
                [["stream (cont.)", 8, "g"], ["payload: 14 bytes start here", 24, "s"]]], 18, 14, 684, { bits: 32 }) +
            mid(360, 150, "On the wire: 00 00 0e | 01 | 05 | 00 00 00 03, then 14 payload bytes", "a", 12) +
            mid(360, 176, "type 1 = HEADERS; flags 0x05 = END_STREAM + END_HEADERS; R is 1 reserved bit", "", 11),
        "9 bytes of header, then the payload. Stream 0 is the connection itself.");

        DIAGRAMS["d67-hpack"] = diagram("After One Request, a Header Line Costs One Byte", 270, () =>
            panel(14, 12, 326, 190, "STREAM 1: 44-BYTE BLOCK", "b") +
            card(30, 56, 294, 30, ":authority: www.lanterncycles.example", "b", 10.6) +
            card(30, 94, 294, 30, "user-agent: curl/8.5.0", "b", 10.6) +
            card(30, 132, 294, 30, "accept: */*", "b", 10.6) +
            mid(177, 184, "text is sent once and remembered", "", 11) +
            panel(380, 12, 326, 190, "STREAM 3: 14-BYTE BLOCK", "g") +
            card(396, 56, 294, 30, "c0 = entry 64 (:authority)", "g", 11) +
            card(396, 94, 294, 30, "bf = entry 63 (user-agent)", "g", 11) +
            card(396, 132, 294, 30, "be = entry 62 (accept)", "g", 11) +
            mid(543, 184, "one byte points to the line", "", 11) +
            arr(342, 109, 376, 109, "a"),
        "Both ends must keep the same table, so a capture must start with the connection.", "p");

        DIAGRAMS["d67-hol"] = diagram("One Lost Segment Holds Back Streams That Lost Nothing", 262, () =>
            note(18, 26, "sent in this order", "", "start", 11) +
            card(18, 36, 170, 40, "seg A: stream 1", "r") + card(198, 36, 170, 40, "seg B: stream 3", "b") + card(378, 36, 170, 40, "seg C: stream 5", "b") +
            mid(103, 96, "lost", "r", 12) + mid(283, 96, "arrived", "g", 12) + mid(463, 96, "arrived", "g", 12) +
            panel(188, 110, 374, 82, "PHONE'S TCP BUFFER: WAITING FOR A", "a") +
            card(208, 148, 160, 32, "B waits", "a") + card(382, 148, 160, 32, "C waits", "a") +
            card(580, 130, 124, 44, "browser gets 0", "r", 11) + arr(564, 152, 576, 152, "r"),
        "TCP delivers in order, so the gap blocks all streams until A is resent.", "r");

        DIAGRAMS["d67-coalesce"] = diagram("Same Certificate and Address: One Connection May Serve Both", 290, () =>
            topo({
                laptop: [90, 112, "Browser", "b", "", "host"],
                a: [540, 56, "203.0.113.10", "g", "www and shop", "server"],
                b: [540, 164, "203.0.113.20", "a", "api", "server"],
            }, [
                ["laptop", "a", "1 connection", "g", { arrow: true }],
                ["laptop", "b", "another one", "a", { arrow: true }],
            ]) + mid(360, 214, "one certificate lists www, shop and api", "", 11),
        "A different address normally means a new connection. A wrong guess gets 421.", "p");
    }

    /* ---- 68. HTTP/3 */
    {
        DIAGRAMS["d68-streams"] = diagram("Each Request Has Its Own Stream", 306, () =>
            card2(18, 60, 130, 70, "Laptop", "192.168.10.37", "b") + card2(572, 60, 130, 70, "h3 server", "203.0.113.30", "g") +
            note(360, 22, "REQUEST STREAMS (both ways)", "", "middle", 11) +
            card(220, 32, 280, 30, "stream 0: /bikes.json", "a") + card(220, 68, 280, 30, "stream 4: /style.css", "a") + card(220, 104, 280, 30, "stream 8: /logo.svg", "a") +
            seg(150, 95, 216, 47, "a") + seg(150, 95, 216, 83, "a") + seg(150, 95, 216, 119, "a") +
            seg(504, 47, 570, 95, "a") + seg(504, 83, 570, 95, "a") + seg(504, 119, 570, 95, "a") +
            note(360, 164, "ONE-WAY STREAMS", "", "middle", 11) +
            card(18, 174, 330, 30, "client: control 2, encoder 6, decoder 10", "p") + card(372, 174, 330, 30, "server: control 3", "p") +
            note(360, 230, "All of them share one QUIC connection on UDP port 443", "", "middle", 11),
        "Order is kept inside a stream, never between streams");

        DIAGRAMS["d68-qpack"] = diagram("Compression That Does Not Force an Order", 280, () =>
            panel(14, 12, 336, 204, "HPACK (HTTP/2)", "s") +
            card(34, 58, 296, 32, "block 1: adds an entry", "b") + arr(182, 92, 182, 110, "b") + card(34, 114, 296, 32, "block 2: uses that entry", "b") +
            note(182, 174, "Blocks must be read in order.", "", "middle", 11) + note(182, 194, "TCP gives that order.", "", "middle", 11) +
            panel(370, 12, 336, 204, "QPACK (HTTP/3)", "g") +
            card(390, 58, 296, 32, "encoder stream: adds an entry", "p") + card(390, 114, 296, 32, "request stream: points to it", "a") + arr(538, 92, 538, 110, "p", "5 4") +
            note(538, 174, "Entry missing? Only that stream waits.", "", "middle", 11) + note(538, 194, "Default allows no waiting at all.", "", "middle", 11),
        "Table changes have their own stream, so request streams stay independent");

        DIAGRAMS["d68-discover"] = diagram("Two Ways to Learn That HTTP/3 Is There", 300, () =>
            panel(14, 12, 336, 222, "ALT-SVC HEADER", "b") +
            card(44, 56, 276, 34, "1. visit over TCP (HTTP/2)", "b") + arr(182, 92, 182, 106, "b") +
            card2(44, 110, 276, 46, "2. response says alt-svc", "h3=\":443\"; ma=2592000", "a") + arr(182, 158, 182, 172, "a") +
            card(44, 176, 276, 34, "3. next connection uses QUIC", "g") +
            panel(370, 12, 336, 222, "HTTPS DNS RECORD", "g") +
            card(400, 56, 276, 34, "1. look up the name", "b") + arr(538, 92, 538, 106, "b") +
            card2(400, 110, 276, 46, "2. DNS answers type 65", "1 . alpn=\"h3,h2\"", "a") + arr(538, 158, 538, 172, "a") +
            card(400, 176, 276, 34, "3. first connection uses QUIC", "g"),
        "The record works from the first visit; the header only from the next one", "g");

        DIAGRAMS["d68-versions"] = diagram("One Lost Packet, Two Outcomes", 272, () =>
            panel(14, 12, 336, 196, "HTTP/2: one TCP stream", "r") +
            card(34, 56, 296, 34, "bikes.json: packet lost", "r") + card(34, 100, 296, 34, "style.css: arrived, waits", "s") + card(34, 144, 296, 34, "logo.svg: arrived, waits", "s") +
            panel(370, 12, 336, 196, "HTTP/3: three QUIC streams", "g") +
            card(390, 56, 296, 34, "stream 0 bikes.json: waits", "r") + card(390, 100, 296, 34, "stream 4 style.css: delivered", "g") + card(390, 144, 296, 34, "stream 8 logo.svg: delivered", "g"),
        "Both repeat the lost data; only HTTP/2 makes the others wait for it", "a");

        DIAGRAMS["d68-start"] = diagram("Round Trips Before the First Byte (104 ms Path)", 190, () =>
            hbars(20, 24, 680, [["HTTP/2, new", 312, "r", "312 ms"], ["HTTP/3, new", 208, "a", "208 ms"], ["HTTP/3, 0-RTT", 104, "g", "104 ms"]], { labelW: 130 }),
        "Computed as 3, 2 and 1 round trips; 0-RTT only if the server accepts it", "g");
    }

    /* ---- 69. WebSocket, SSE and Real-Time Channels */
    {
        DIAGRAMS["d69-ways"] = diagram("Who Waits, and Where", 330, () =>
            panel(14, 12, 224, 256, "POLLING", "r") + panel(248, 12, 224, 256, "LONG POLLING", "a") + panel(482, 12, 224, 256, "STREAM (SSE)", "g") +
            [0, 1, 2].map((i) => arr(40, 62 + i * 68, 208, 80 + i * 68, "b") + arr(208, 90 + i * 68, 40, 108 + i * 68, i === 2 ? "g" : "s") + tag(124, 71 + i * 68, "any news?", "b") + tag(124, 99 + i * 68, i === 2 ? "yes: ready" : "no", i === 2 ? "g" : "s")).join("") +
            arr(274, 62, 442, 80, "b") + tag(358, 71, "any news?", "b") + seg(442, 84, 442, 200, "a", "5 4") + note(432, 140, "server holds it", "a", "end") + arr(442, 204, 274, 222, "g") + tag(358, 213, "ready", "g") + arr(274, 232, 442, 250, "b") + tag(358, 241, "ask again", "b") +
            arr(508, 62, 676, 80, "b") + tag(592, 71, "one request", "b") + arr(676, 100, 508, 118, "g") + tag(592, 109, "event 1", "g") + arr(676, 150, 508, 168, "g") + tag(592, 159, "event 2", "g") + arr(676, 200, 508, 218, "g") + tag(592, 209, "event 3", "g"),
        "The longer the server may hold on, the fewer empty answers you pay for", "g");

        DIAGRAMS["d69-resume"] = diagram("The Event ID Lets a New Stream Carry On", 376, () =>
            seq([["Browser", "b"], ["Server", "g"]], [
                [0, 1, "GET /events", "b"],
                [1, 0, "id: 1  data: available 2", "g"],
                [1, 0, "id: 2  data: available 1", "g"],
                ["gap", "connection lost, browser waits"],
                [0, 1, "GET /events  Last-Event-ID: 2", "a"],
                [1, 0, "id: 3  data: available 0", "g"],
                ["note", 1, "sends what was missed", "p"],
            ], { x: 160, X: 560 }), "The server must replay from the ID: the browser only reports it", "a");

        DIAGRAMS["d69-frame"] = diagram("Close 1000 in Both Directions", 250, () =>
            note(18, 22, "Client to server: 8 bytes = 6 of header + 2 of payload", "b", "start") +
            packet([["88", "FIN, close", "a"], ["82", "mask, len 2", "a"], ["85 7b f4 a5", "masking key", "p", 2], ["86 93", "masked 1000", "b"]], 18, 32, 684) +
            note(18, 122, "Server to client: 4 bytes = 2 of header + 2 of payload", "g", "start") +
            packet([["88", "FIN, close", "a"], ["02", "no mask, len 2", "a"], ["03 e8", "1000 in clear", "g", 3]], 18, 132, 684),
        "Only the client masks: that is how you tell the direction", "b");

        DIAGRAMS["d69-idle"] = diagram("The Quiet Timer Restarts With Every Message", 230, () =>
            seg(60, 90, 660, 90, "s") + [[60, "0 s"], [135, "1 s"], [210, "2 s"], [285, "3 s"], [660, "8 s"]].map(([x, t]) => seg(x, 84, x, 96, "s") + mid(x, 112, t, "")).join("") +
            [135, 210, 285].map((x) => card(x - 30, 42, 60, 28, "update", "g")).join("") + card(630, 42, 60, 28, "cut", "r") +
            arr(289, 134, 656, 134, "r") + note(472, 154, "5 s with nothing to read", "r") + note(60, 154, "limit set to 5 s for the test", "", "start"),
        "Measured: closed after 8.09 s = 3 s of updates + 5 s of quiet", "r");

        DIAGRAMS["d69-choose"] = diagram("Choose by Who Has News and How Soon", 290, () =>
            card(250, 14, 220, 38, "Both sides send often?", "p") +
            arr(300, 54, 180, 100, "g") + tag(234, 76, "yes", "g") + card(60, 104, 220, 38, "WebSocket", "g") +
            arr(420, 54, 530, 100, "s") + tag(480, 76, "no", "s") + card(430, 104, 220, 38, "Is a minute late fine?", "p") +
            arr(490, 144, 400, 192, "g") + tag(444, 168, "yes", "g") + card(290, 196, 190, 38, "Polling", "b") +
            arr(590, 144, 610, 192, "s") + tag(603, 168, "no", "s") + card(520, 196, 180, 38, "SSE", "g") +
            note(60, 172, "upgrade blocked? long polling", "", "start"),
        "Start with the simplest channel that meets the delay you need", "g");
    }

    /* ---- 70. The TLS 1.3 Handshake in Depth */
    {
        DIAGRAMS["d70-flight"] = diagram("Who Says What, and Which Keys Protect It", 408, () =>
            seq([["Asha's laptop", "b"], ["Web server", "g"]], [
                [0, 1, "ClientHello", "s", { time: "clear" }],
                [1, 0, "ServerHello", "s", { time: "clear" }],
                [1, 0, "EncryptedExtensions", "p", { time: "hs keys" }],
                [1, 0, "Certificate", "p", { time: "hs keys" }],
                [1, 0, "CertificateVerify", "p", { time: "hs keys" }],
                [1, 0, "Finished", "p", { time: "hs keys" }],
                [0, 1, "Finished", "p", { time: "hs keys" }],
                [0, 1, "request", "g", { time: "app keys" }],
                [1, 0, "ticket, reply", "g", { time: "app keys" }],
            ], { x: 160, X: 620 }), "Only the two hello messages can be read on the wire", "a");

        DIAGRAMS["d70-hello"] = diagram("One ClientHello, Two Packets", 250, () =>
            note(20, 26, "Record on the wire: 5 header + 4 + 1584 = 1593 bytes", "", "start", 12) +
            packet([["X25519MLKEM768 share", "1216 B", "a", 4], ["secp256r1", "65 B", "b", 1.4], ["all the rest", "312 B", "s", 1.8]], 18, 38, 684) +
            note(20, 124, "Sent by TCP as", "", "start", 12) +
            card2(18, 134, 540, 46, "segment 1", "1448 bytes of TLS data", "p") + card2(568, 134, 134, 46, "segment 2", "145 bytes", "p"),
        "The server cannot answer until both segments have arrived", "a");

        DIAGRAMS["d70-schedule"] = diagram("Three Secrets, Stepped Like a Ladder", 318, () =>
            card(18, 18, 200, 38, "PSK from a ticket, or zeros", "s") + arr(222, 37, 262, 37, "s") + card(266, 18, 190, 38, "Early Secret", "b") + arr(460, 37, 500, 37, "b") + card(504, 18, 198, 38, "early data key", "s") +
            arr(361, 58, 361, 96, "p") +
            card(18, 100, 200, 38, "key exchange result", "a") + arr(222, 119, 262, 119, "a") + card(266, 100, 190, 38, "Handshake Secret", "p") + arr(460, 119, 500, 119, "p") + card(504, 100, 198, 38, "handshake keys, 2 ways", "p") +
            arr(361, 140, 361, 178, "p") +
            card(266, 182, 190, 38, "Main Secret", "g") + arr(460, 201, 500, 201, "g") + card(504, 182, 198, 38, "data keys, 2 ways", "g") +
            arr(361, 222, 361, 232, "g") + card(266, 234, 190, 26, "resumption secret", "g", 11),
        "No key exchange result, no handshake keys: that is where forward secrecy comes from", "a");

        DIAGRAMS["d70-record"] = diagram("A 52-Byte Finished Message Becomes a 74-Byte Record", 190, () =>
            packet([["header", "5 B", "s", 1.3], ["Finished message", "52 B", "a", 4], ["type", "1 B", "p", 1], ["tag", "16 B", "g", 1.6]], 18, 34, 684) +
            mid(100, 24, "readable", "") + mid(470, 24, "encrypted and protected", "") +
            note(20, 116, "5 + 52 + 1 + 16 = 74 bytes", "a", "start", 13),
        "Each unpadded record costs 22 extra bytes with these cipher suites", "g");

        DIAGRAMS["d70-resume"] = diagram("Resumption Saves Bytes, 0-RTT Saves a Round Trip", 270, () =>
            panel(14, 12, 336, 196, "BYTES READ IN THE HANDSHAKE", "b") +
            hbars(28, 70, 310, [["full", 1509, "s", "1509 B"], ["resumed", 245, "g", "245 B"]], { labelW: 66, textW: 60, max: 1509 }) +
            mid(182, 176, "no certificate on resumption", "") +
            panel(370, 12, 336, 196, "REPLY ARRIVES AFTER", "g") +
            hbars(384, 70, 310, [["full", 74, "s", "74 ms"], ["0-RTT", 49, "a", "49 ms"]], { labelW: 66, textW: 60, max: 74 }) +
            mid(538, 176, "same GET, new connection", ""),
        "0-RTT buys one round trip and gives up replay protection", "a");
    }

    /* ---- 71. Certificates and PKI */
    {
        DIAGRAMS["d71-three-certs"] = diagram("Each Level of the Chain Has Fewer Rights", 250, () =>
            panel(14, 14, 216, 160, "ROOT CA", "p") + note(122, 78, "signs itself", "", "middle", 11) + note(122, 100, "CA:TRUE", "p", "middle", 12) +
                note(122, 122, "2026 to 2036", "", "middle", 11) + note(122, 148, "in the trust store", "g", "middle", 11) +
            panel(252, 14, 216, 160, "ISSUING CA", "a") + note(360, 78, "signed by the root", "", "middle", 11) + note(360, 100, "CA:TRUE, pathlen:0", "a", "middle", 12) +
                note(360, 122, "2026 to 2031", "", "middle", 11) + note(360, 148, "signs leaves only", "a", "middle", 11) +
            panel(490, 14, 216, 160, "LEAF (www)", "b") + note(598, 78, "signed by issuing CA", "", "middle", 11) + note(598, 100, "CA:FALSE", "b", "middle", 12) +
                note(598, 122, "1 Dec 26 to 1 Mar 27", "", "middle", 11) + note(598, 148, "signs no certificates", "r", "middle", 11) +
            arr(232, 94, 248, 94, "p") + arr(470, 94, 486, 94, "a"),
        "A leaf key cannot create new certificates, because CA is FALSE");

        DIAGRAMS["d71-wildcard"] = diagram("A Wildcard Stands for Exactly One Label", 260, () => {
            const row = (y, parts, k, verdict) => {
                let x = 190, out = "";
                parts.forEach(([t, w, c]) => { out += card(x, y, w, 30, t, c, 11); x += w + 6; });
                return out + note(600, y + 19, verdict, k, "start", 12);
            };
            return note(20, 33, "SAN entry", "", "start", 12) + card(276, 14, 70, 30, "*", "a", 13) + card(352, 14, 130, 30, "lanterncycles", "s", 11) + card(488, 14, 80, 30, "example", "s", 11) +
                note(20, 85, "asked: api", "", "start", 12) + row(66, [["—", 80, "s"], ["api", 70, "g"], ["lanterncycles", 130, "g"], ["example", 80, "g"]], "g", "match") +
                note(20, 129, "asked: bare domain", "", "start", 12) + row(110, [["—", 80, "s"], ["nothing", 70, "r"], ["lanterncycles", 130, "b"], ["example", 80, "b"]], "r", "no match") +
                note(20, 173, "asked: till.shop", "", "start", 12) + row(154, [["till", 80, "r"], ["shop", 70, "b"], ["lanterncycles", 130, "b"], ["example", 80, "b"]], "r", "no match");
        }, "List the bare domain as its own SAN entry if you need it");

        DIAGRAMS["d71-lifetimes"] = diagram("Maximum Public Certificate Life Is Shrinking", 230, () =>
            hbars(24, 20, 672, [
                ["before Mar 2026", 398, "s", "398 days"],
                ["Mar 2026: now", 200, "a", "200 days"],
                ["Mar 2027", 100, "b", "100 days"],
                ["Mar 2029", 47, "r", "47 days"],
            ], { h: 26, gap: 14, max: 398, labelW: 140, textW: 90 }), "Renewal by hand stops being practical: automate it", "r");

        DIAGRAMS["d71-acme"] = diagram("ACME: Prove Control, Then Ask", 344, () =>
            seq([["ACME client", "b"], ["CA", "g"]], [
                [0, 1, "order: www, api", "b"],
                [1, 0, "challenge: token", "g"],
                ["note", 0, "publishes the answer", "p"],
                [0, 1, "ready, check it", "b"],
                [0, 1, "CSR: public key + names", "a"],
                [1, 0, "certificate and chain", "g"],
                ["note", 0, "installs and reloads", "p"],
            ], { x: 140, X: 580 }), "The private key is made on your server and never sent to the CA");

        DIAGRAMS["d71-revocation"] = diagram("A Revoked Certificate Passes Unless You Look", 244, () =>
            panel(14, 12, 336, 170, "NO LOOKUP", "r") + card(34, 62, 130, 40, "test.pem", "b") + arr(168, 82, 200, 82, "r") + card(204, 62, 128, 40, "signature, dates", "b") +
                arr(268, 106, 268, 128, "r") + card(204, 132, 128, 34, "OK: accepted", "r") +
            panel(370, 12, 336, 170, "CRL CHECK", "g") + card(390, 62, 130, 40, "test.pem 1000", "b") + arr(524, 82, 556, 82, "g") + card(560, 62, 128, 40, "1000 listed?", "p") +
                arr(624, 106, 624, 128, "g") + card(560, 132, 128, 34, "yes: error 23", "g"),
        "Revocation works only for clients that fetch and obey it", "r");
    }

    /* ---- 72. TLS in Operation */
    {
        DIAGRAMS["d72-three-ways"] = diagram("Where TLS Ends Decides Who Can Read", 320, () => {
            const row = (y, name, mid, sub, l, lk, r, rk) =>
                note(14, y + 22, name, "w", "start", 12) +
                card(130, y, 100, 36, "Client", "b") + arr(232, y + 18, 336, y + 18, lk) + tag(284, y + 12, l, lk) +
                card2(340, y, 136, 44, mid, sub, "a") + arr(478, y + 18, 582, y + 18, rk) + tag(530, y + 12, r, rk) +
                card(586, y, 120, 36, "Web server", "b");
            return row(24, "Terminate", "Proxy", "holds the key", "TLS", "g", "plain", "r") +
                row(104, "Re-encrypt", "Proxy", "holds a key", "TLS 1", "g", "TLS 2", "g") +
                row(184, "Pass through", "Proxy", "no key", "TLS", "g", "same TLS", "g");
        }, "A proxy that holds a key can read and change the request", "a");

        DIAGRAMS["d72-mtls"] = diagram("In Mutual TLS the Client Signs Too", 344, () =>
            seq([["Till", "b"], ["API server", "g"]], [
                [0, 1, "ClientHello", "b"],
                [1, 0, "ServerHello, CertificateRequest,", "g"],
                [1, 0, "Certificate, CertificateVerify, Finished", "g"],
                [0, 1, "Certificate: CN=till-1", "a"],
                [0, 1, "CertificateVerify, Finished", "a"],
                [0, 1, "GET /", "b"],
                [1, 0, "hello CN=till-1", "g"],
            ], { x: 150, X: 570 }), "No certificate: the server refuses (alert 116, or HTTP 400 from nginx)", "p");

        DIAGRAMS["d72-hsts"] = diagram("HSTS Leaves Only the First Visit Exposed", 330, () =>
            seq([["Browser", "b"], ["Network", "s"], ["Website", "g"]], [
                ["gap", "first visit, nothing remembered"],
                [0, 2, "http:// request (readable)", "r"],
                [2, 0, "301 to https://", "r"],
                [0, 2, "https:// request", "g"],
                [2, 0, "reply + max-age=31536000", "g"],
                ["gap", "next visit, within 365 days"],
                [0, 2, "https:// at once, no port 80", "g"],
            ], { x: 110, X: 610 }), "Only the preload list protects the very first visit", "a");

        DIAGRAMS["d72-rtt-cost"] = diagram("Every Saved Round Trip Saves About 200 ms", 210, () =>
            hbars(20, 24, 680, [
                ["TLS 1.2, new", 811, "r", "811 ms"],
                ["TLS 1.3, new", 624, "a", "624 ms"],
                ["open connection", 202, "g", "about 202 ms"],
            ], { h: 24, gap: 14, labelW: 130, textW: 100 }) + note(360, 144, "first two measured; the open connection is computed", "", "middle", 10.5),
        "Measured with about 202 ms round trip, GET /bikes.json", "a");

        DIAGRAMS["d72-debug"] = diagram("Find the First Question With the Answer No", 330, () => {
            const row = (y, q, no, hint) =>
                card(30, y, 260, 40, q, "b") + arr(292, y + 20, 366, y + 20, "r") + tag(329, y + 14, "no", "r") +
                card2(370, y, 320, 44, no, hint, "r");
            return row(14, "1. Does TCP connect?", "Not TLS", "refused or timed out") +
                arr(160, 56, 160, 72, "g") +
                row(76, "2. Does TLS complete?", "Versions, port or SNI", "alert 70, wrong version number") +
                arr(160, 118, 160, 134, "g") +
                row(138, "3. Certificate accepted?", "Dates, name or chain", "codes 9, 10, 20, 21, 62") +
                arr(160, 180, 160, 196, "g") +
                row(200, "4. Request answered?", "Client cert or proxy", "alert 116, HTTP 400 or 502");
        }, "Read the exact text: it says which check failed", "g");
    }

    /* ---- 73. Email: SMTP, IMAP and Sender Authentication */
    {
        DIAGRAMS["d73-path"] = diagram("SMTP Pushes the Message and IMAP Fetches It", 260, () =>
            topo({
                dora: [66, 76, "Dora's app", "b", "writes (MUA)", "host"],
                msa: [236, 76, "Submission", "p", "pedalpost (MSA)", "server"],
                mx: [426, 76, "mx1", "a", "Lantern (MTA)", "server"],
                box: [630, 76, "Mailbox", "g", "stored (MDA)", "server"],
                asha: [630, 168, "Asha's app", "b", "", "host"],
            }, [
                ["dora", "msa", "465", "a", { arrow: true }],
                ["msa", "mx", "SMTP 25", "a", { arrow: true }],
                ["mx", "box", "deliver", "g", { arrow: true }],
            ]) + arr(630, 148, 630, 118, "b") + note(562, 136, "IMAP: fetch", "b", "end", 11.5) +
            note(330, 156, "push: SMTP, hop by hop", "a", "middle", 11),
        "Three pushes, one fetch: sender and reader need not be online together", "g");

        DIAGRAMS["d73-smtp"] = diagram("Four Commands Carry One Message, and Each Gets an Answer", 440, () =>
            seq([["Client", "b"], ["mx1", "g"]], [
                [1, 0, "220 greeting", "g"],
                [0, 1, "EHLO laptop.home.arpa", "b"],
                [1, 0, "250 list of extensions", "g"],
                [0, 1, "MAIL FROM: envelope sender", "a"],
                [1, 0, "250 2.1.0", "g"],
                [0, 1, "RCPT TO: envelope recipient", "a"],
                [1, 0, "250 2.1.5", "g"],
                [0, 1, "DATA", "a"],
                [1, 0, "354 send it", "p"],
                [0, 1, "headers, body, then a dot", "a"],
            ], { x: 140, X: 580 }), "The 250 after the dot moves responsibility to mx1", "g");

        DIAGRAMS["d73-tls"] = diagram("Opportunistic TLS Can Be Stripped Without Anyone Noticing", 268, () =>
            panel(14, 12, 336, 196, "OFFER ARRIVES", "g") +
            card(34, 58, 296, 30, "server: 250-STARTTLS", "g") + arr(182, 90, 182, 104, "g") +
            card(34, 108, 296, 30, "client: STARTTLS, then handshake", "g") + arr(182, 140, 182, 154, "g") +
            card(34, 158, 296, 30, "message travels encrypted", "g") +
            panel(370, 12, 336, 196, "OFFER REMOVED ON THE WAY", "r") +
            card(390, 58, 296, 30, "attacker deletes 250-STARTTLS", "r") + arr(538, 90, 538, 104, "r") +
            card(390, 108, 296, 30, "client sees no offer", "r") + arr(538, 140, 538, 154, "r") +
            card(390, 158, 296, 30, "message travels in clear text", "r"),
        "MTA-STS or required TLS turns the second case into a delay", "a");

        DIAGRAMS["d73-envelope"] = diagram("The Envelope and the Letter Can Name Different Senders", 250, () =>
            panel(14, 12, 336, 178, "ENVELOPE (servers use it)", "a") +
            card2(34, 58, 296, 52, "MAIL FROM", "bounce@newsletter.example", "a") +
            card2(34, 122, 296, 52, "RCPT TO", "service@lanterncycles.example", "b") +
            panel(370, 12, 336, 178, "LETTER (people see it)", "r") +
            card2(390, 58, 296, 52, "From:", "asha@lanterncycles.example", "r") +
            card2(390, 122, 296, 52, "To:", "service@lanterncycles.example", "b"),
        "SMTP does not require the two senders to match", "r");

        DIAGRAMS["d73-alignment"] = diagram("DMARC Passes Only for a Domain That Matches the From Line", 252, () =>
            panel(14, 12, 336, 180, "VENDOR'S DOMAIN", "r") +
            card2(34, 56, 296, 46, "From:", "lanterncycles.example", "b") +
            card2(34, 108, 296, 46, "SPF and DKIM pass for", "mailer.example", "s") +
            note(182, 176, "no match: DMARC fail", "r", "middle", 12) +
            panel(370, 12, 336, 180, "YOUR OWN d=", "g") +
            card2(390, 56, 296, 46, "From:", "lanterncycles.example", "b") +
            card2(390, 108, 296, 46, "DKIM passes for", "lanterncycles.example", "g") +
            note(538, 176, "match: DMARC pass", "g", "middle", 12),
        "One passing and aligned check is enough", "g");
    }

    /* ---- 74. SSH, Remote Access and File Transfer */
    {
        DIAGRAMS["d74-layers"] = diagram("Three SSH Layers Share One TCP Connection", 250, () =>
            note(160, 24, "channels", "", "middle") + card(40, 34, 110, 30, "shell", "g") + card(160, 34, 110, 30, "file copy", "g") + card(280, 34, 110, 30, "forward", "g") +
            layers(40, 74, 640, [["Connection", "splits it into channels", "g"], ["User auth", "proves who you are", "p"], ["Transport", "proves the server, encrypts", "a"], ["TCP", "port 22, one connection", "b"]], { h: 24 }),
        "The server is proved before you send anything about yourself", "a");

        DIAGRAMS["d74-hostkey"] = diagram("The Client Has Three Answers to a Host Key", 270, () =>
            card2(235, 14, 250, 46, "server sends its host key", "look up 203.0.113.10", "a") +
            arr(290, 62, 130, 120, "g") + arr(360, 62, 360, 120, "a") + arr(430, 62, 590, 120, "r") +
            tag(190, 92, "same key", "g") + tag(360, 92, "no entry", "a") + tag(535, 92, "other key", "r") +
            card2(30, 126, 200, 52, "continue", "no question", "g") + card2(260, 126, 200, 52, "ask you", "compare fingerprint", "a") + card2(490, 126, 200, 52, "stop", "verify first", "r"),
        "A changed key means a rebuilt server or someone in the middle", "r");

        DIAGRAMS["d74-jump"] = diagram("A Jump Host Relays a Connection It Cannot Read", 260, () =>
            topo({
                pc: [80, 100, "Laptop", "b", "192.168.10.37", "host"],
                web: [360, 100, "web", "a", "203.0.113.10", "server"],
                db: [630, 100, "database", "g", "10.20.2.21", "server"],
            }, [["pc", "web", "outer SSH", "a"], ["web", "db", "plain TCP relay", "s"]]) +
            curve("M 90 74 Q 360 -6 620 74", "g", "6 4") + tag(360, 36, "inner SSH, end to end", "g") +
            note(360, 184, "the database sees the caller as 10.20.2.1 (web)", "", "middle"),
        "Your private key stays on the laptop", "g");

        DIAGRAMS["d74-forwarding"] = diagram("The Flag Tells You Which End Listens", 290, () => {
            const row = (y, flag, l, lk, r, rk, dir) => card(20, y, 60, 46, flag, "p") + card2(96, y, 230, 46, l[0], l[1], lk) +
                (dir > 0 ? arr(332, y + 23, 440, y + 23, "a") : arr(440, y + 23, 332, y + 23, "a")) + tag(386, y + 23, "SSH", "a") + card2(446, y, 254, 46, r[0], r[1], rk);
            return note(211, 20, "laptop", "", "middle") + note(573, 20, "web server", "", "middle") +
                row(30, "-L", ["listens :9090", "your program connects"], "a", ["connects out", "to 10.20.2.21:8080"], "g", 1) +
                row(96, "-R", ["connects out", "to 127.0.0.1:8000"], "g", ["listens :9100", "on 127.0.0.1"], "a", -1) +
                row(162, "-D", ["listens :1080", "SOCKS proxy"], "a", ["connects out", "wherever the program asks"], "g", 1);
        }, "Amber box listens, green box makes the onward connection", "a");

        DIAGRAMS["d74-ftp"] = diagram("Active FTP Asks the Server to Call Back Through NAT", 280, () => {
            const side = (x, title, k, first, result, rk, back) => panel(x, 12, 340, 208, title, k) + card(x + 16, 62, 90, 40, "client", "b") + card(x + 234, 62, 90, 40, "server", "b") +
                arr(x + 110, 82, x + 230, 82, "b") + tag(x + 170, 70, "control :21", "b") +
                (back ? arr(x + 230, 138, x + 110, 138, rk, "6 4") : arr(x + 110, 138, x + 230, 138, rk)) + tag(x + 170, 124, "data", rk) +
                note(x + 170, 170, first, "", "middle") + note(x + 170, 196, result, rk, "middle", 11.5);
            return side(14, "ACTIVE", "r", "PORT 192,168,10,37,171,249", "425: private address unreachable", "r", true) +
                side(366, "PASSIVE", "g", "227 (203,0,113,10,174,119)", "client opens port 44663: works", "g", false);
        }, "Behind NAT, use passive mode, or better SFTP", "g");
    }

    /* ---- 75. Time, Voice and IoT Protocols */
    {
        DIAGRAMS["d75-ntp-four"] = diagram("Four Timestamps Give Delay and Offset", 300, () =>
            seq([["Client", "b"], ["Server", "g"]], [
                [0, 1, "request: T1 = 100.000", "a"],
                ["note", 1, "T2 = 100.060 in, T3 = 100.061 out", "p"],
                [1, 0, "reply: carries T1, T2, T3", "a"],
                ["note", 0, "T4 = 100.021", "p"],
                ["gap", "delay 0.020 s · offset +0.050 s"],
            ], { x: 150, X: 570, w: 140 }), "Subtract the server's holding time; split the rest between both ways", "g");

        DIAGRAMS["d75-rtp-header"] = diagram("Twelve Bytes Tell Where Each Piece Belongs", 230, () =>
            fields([
                [["V=2", 2, "s"], ["P", 1, "s"], ["X", 1, "s"], ["CC", 4, "s"], ["M", 1, "s"], ["Type = 0", 7, "p"], ["Sequence number: 1944", 16, "a"]],
                [["Timestamp: 3774296374 (+160 per packet)", 32, "g"]],
                [["SSRC (source): 0x75f12ab4", 32, "b"]],
            ], 18, 12, 684) + packet([["IP", "20 B", "s"], ["UDP", "8 B", "s"], ["RTP", "12 B", "a"], ["sound, 20 ms", "160 B", "g", 3]], 18, 120, 684, { h: 28 }), "200 bytes, 50 times a second = 80 kbit/s each way");

        DIAGRAMS["d75-ice"] = diagram("ICE Tries Direct First and Keeps a Relay", 300, () =>
            topo({
                a: [80, 130, "Caller", "b", "behind NAT", "host"],
                stun: [360, 45, "STUN server", "p", "tells public address", "server"],
                turn: [360, 195, "TURN server", "s", "relays media", "server"],
                b: [640, 130, "Callee", "b", "behind NAT", "host"],
            }, [
                ["a", "stun", "1. ask", "p", { dash: "5 4", arrow: true }],
                ["a", "b", "2. direct path", "g"],
                ["a", "turn", "3. fallback", "a", { dash: "5 4" }],
                ["turn", "b", "relayed", "a", { dash: "5 4" }],
            ]), "Port 3478. The relay always costs bandwidth, so it is the last choice", "p");

        DIAGRAMS["d75-mqtt"] = diagram("Sensor and Readers Never Talk Directly", 270, () =>
            topo({
                c: [90, 110, "Charger 1", "b", "publishes", "host"],
                br: [360, 110, "Broker", "a", "keeps last value", "server"],
                d: [630, 55, "Dashboard", "g", "subscribed", "host"],
                p: [630, 165, "Bilal's phone", "g", "subscribed", "host"],
            }, [
                ["c", "br", "31.5", "a", { arrow: true }],
                ["br", "d", "copy", "g", { arrow: true }],
                ["br", "p", "copy", "g", { arrow: true }],
            ]), "One publish, any number of subscribers. The broker must stay up");

        DIAGRAMS["d75-hls-ladder"] = diagram("Each Step Up in Quality Needs More Bandwidth", 200, () =>
            hbars(30, 22, 660, [["240p", 0.51, "b", "0.51 Mbit/s"], ["360p", 1.17, "b", "1.17 Mbit/s"], ["480p", 2.82, "a", "2.82 Mbit/s"]], { labelW: 80, textW: 110, h: 24, gap: 14 }), "The player picks a step per 4-second segment, from its measured speed", "g");
    }

    /* ---- 76. Firewalls in Depth */
    {
        DIAGRAMS["d76-depth"] = diagram("Each Kind of Firewall Reads Further Into the Same Packet", 270, () =>
            packet([["IP header", "addresses", "b", 2], ["TCP header", "ports, flags", "b", 2], ["HTTP request", "inside TLS", "s", 4]], 190, 14, 506) +
            note(24, 36, "one packet", "", "start", 11) +
            card(24, 86, 150, 34, "stateless", "b") + seg(190, 103, 436, 103, "b") + note(445, 107, "each packet alone", "b", "start", 11) +
            card(24, 128, 150, 34, "stateful", "a") + seg(190, 145, 436, 145, "a") + note(445, 149, "plus a flow table", "a", "start", 11) +
            card(24, 170, 150, 34, "application-aware", "g") + seg(190, 187, 696, 187, "g") + note(690, 205, "must be able to decrypt", "g", "end", 10),
        "Reading further costs more work, and encryption hides the inside", "p");

        DIAGRAMS["d76-hooks"] = diagram("The Destination Changes Before the Filter, the Source After It", 280, () =>
            card2(14, 20, 140, 46, "prerouting", "dstnat -100", "p") + card2(188, 20, 116, 46, "routing", "for me or not?", "s") +
            card2(348, 20, 140, 46, "forward", "filter 0", "a") + card2(550, 20, 150, 46, "postrouting", "srcnat 100", "p") +
            arr(156, 43, 184, 43, "a") + arr(306, 43, 344, 43, "a") + arr(490, 43, 546, 43, "a") +
            card2(188, 114, 116, 46, "input", "filter 0", "b") + card2(550, 114, 150, 46, "output", "filter 0", "b") +
            arr(246, 68, 246, 110, "b") + arr(625, 112, 625, 70, "b") +
            card(348, 176, 140, 34, "local program", "g") + arr(306, 150, 344, 186, "b") + arr(490, 186, 546, 152, "b") +
            note(84, 86, "packets arrive here", "", "middle", 10.5) + note(625, 182, "packets leave above", "", "middle", 10.5),
        "A forwarded packet never touches input or output", "a");

        DIAGRAMS["d76-asym"] = diagram("A Reply That Takes Another Path Finds No Entry", 270, () =>
            topo({
                lap: [80, 105, "Client", "b", "inside", "host"],
                fa: [360, 45, "Firewall A", "g", "writes the entry", "firewall"],
                fb: [360, 165, "Firewall B", "r", "has no entry", "firewall"],
                srv: [640, 105, "Server", "b", "outside", "server"],
            }, [
                ["lap", "fa", "1 request", "g", { arrow: true }],
                ["fa", "srv", "request", "g", { arrow: true }],
                ["srv", "fb", "2 reply", "r", { arrow: true }],
                ["fb", "lap", "dropped", "r", { dash: true }],
            ]), "Keep both directions on one firewall, or share the state between them", "r");

        DIAGRAMS["d76-zones"] = diagram("Rules Sit Between Zones: Guests Get Out, Not Across", 290, () =>
            topo({
                staff: [90, 50, "Staff", "g", "VLAN 10", "host"],
                guest: [90, 180, "Guests", "a", "VLAN 20", "host"],
                r: [360, 115, "Router", "p", "shop router", "router"],
                net1: [620, 115, "Internet", "b", "starts nothing", "cloud"],
            }, [
                ["staff", "r", "out: yes", "g", { arrow: true }],
                ["guest", "r", "out: web, DNS", "a", { arrow: true }],
                ["r", "net1", "replies return", "g"],
            ]) + arr(90, 134, 90, 92, "r", "5 4") + note(104, 117, "guest to staff: drop", "r", "start", 11),
        "Write the policy per pair of zones, then turn each pair into a rule", "g");

        DIAGRAMS["d76-cloud"] = diagram("A Stateless Filter Needs a Second Rule for the Way Back", 260, () =>
            panel(14, 12, 336, 178, "STATEFUL (security group)", "g") +
            card(34, 62, 296, 34, "in: allow to port 443", "g") + card(34, 108, 296, 34, "reply: allowed by state", "s") +
            note(182, 170, "one rule written", "g", "middle", 11) +
            panel(370, 12, 336, 178, "STATELESS (network ACL)", "a") +
            card(390, 62, 296, 34, "in: allow to port 443", "a") + card(390, 108, 296, 34, "out: allow to ports 1024-65535", "a") +
            note(538, 170, "two rules written", "a", "middle", 11),
        "Forget the return rule and every request times out", "r");
    }

    /* ---- 77. VPNs and Tunnels */
    {
        DIAGRAMS["d77-wrap"] = diagram("One Packet Travels Inside Another", 262, () =>
            note(18, 20, "INNER PACKET (what the laptop sent)", "b", "start", 10.5) +
            packet([["IP header", "20 B: .10.37 → .30.10", "b", 2], ["ICMP ping", "64 B", "b", 2]], 190, 28, 510, { h: 32 }) +
            arr(445, 82, 445, 100, "p") + note(455, 96, "pad to 96 B, encrypt, add a check value", "p", "start", 10.5) +
            note(18, 116, "OUTER PACKET (what the Internet sees)", "a", "start", 10.5) +
            packet([["Outer IP", "20 B", "a", 1.3], ["UDP", "8 B", "a", 0.8], ["WireGuard", "16 B", "p", 1.2], ["encrypted inner packet", "96 B", "s", 2.6], ["check", "16 B", "p", 0.8]], 18, 124, 684, { h: 36 }) +
            note(18, 196, "198.51.100.7 → 198.51.100.99      total 156 bytes for an 84-byte ping", "", "start", 11),
            "Routers on the path read only the outer headers");

        DIAGRAMS["d77-allowed"] = diagram("AllowedIPs Is Checked in Both Directions", 288, () =>
            panel(14, 12, 336, 206, "SENDING: destination", "a") +
            card(34, 58, 296, 34, "packet to 192.168.30.10", "b") + arr(182, 94, 182, 112, "a") +
            card2(34, 116, 296, 46, "inside 192.168.30.0/24?", "that peer's list", "p") + arr(182, 164, 182, 178, "g") +
            card(34, 182, 296, 30, "encrypt for that peer", "g") +
            panel(370, 12, 336, 206, "RECEIVING: source", "a") +
            card(390, 58, 296, 34, "decrypted: from 192.168.10.37", "b") + arr(538, 94, 538, 112, "a") +
            card2(390, 116, 296, 46, "inside 192.168.10.0/24?", "this peer's list", "p") + arr(538, 164, 538, 178, "g") +
            card(390, 182, 296, 30, "yes: forward.  no: drop silently", "g"),
            "Same list, two jobs: where to send, and whom to believe", "a");

        DIAGRAMS["d77-handshake"] = diagram("One Round Trip, Then Data", 360, () =>
            seq([["Shop router", "b"], ["Workshop router", "g"]], [
                [0, 1, "handshake initiation, 148 B", "a"],
                [1, 0, "handshake response, 92 B", "a"],
                ["note", 0, "session keys ready", "p"],
                [0, 1, "data: ping, 128 B", "b"],
                [1, 0, "data: reply, 128 B", "g"],
                ["gap", "quiet: the workshop sends every 25 s"],
                [1, 0, "keepalive, 32 B", "s", { dash: true }],
            ], { x: 140, X: 580 }), "Sizes are UDP payload bytes; unanswered initiations repeat about every 5 s");

        DIAGRAMS["d77-esp"] = diagram("Tunnel Mode Adds a New IP Header, Transport Mode Does Not", 300, () =>
            note(18, 20, "ORIGINAL", "b", "start", 10.5) +
            packet([["IP header", "A → B", "b", 1.2], ["TCP and data", "payload", "b", 3]], 130, 26, 420, { h: 30 }) +
            note(18, 92, "TRANSPORT", "a", "start", 10.5) +
            packet([["IP header", "A → B", "b", 1.2], ["ESP", "SPI, seq", "p", 1], ["TCP and data", "encrypted", "s", 3], ["trailer, check", "ESP", "p", 1.3]], 130, 98, 572, { h: 30 }) +
            note(18, 164, "TUNNEL", "a", "start", 10.5) +
            packet([["New IP", "GW → GW", "a", 1], ["ESP", "SPI, seq", "p", 0.9], ["IP header", "A → B", "s", 1.1], ["TCP and data", "encrypted", "s", 2.4], ["trailer, check", "ESP", "p", 1.3]], 130, 170, 572, { h: 30 }) +
            note(130, 236, "grey = encrypted", "", "start", 10.5),
            "Gateways use tunnel mode, so the real addresses are hidden inside");

        DIAGRAMS["d77-split"] = diagram("Split Sends Chosen Blocks Into the Tunnel, Full Sends All", 290, () =>
            panel(14, 12, 336, 212, "SPLIT", "b") +
            card(34, 58, 296, 32, "workshop router", "b") +
            arr(100, 92, 100, 138, "g") + arr(264, 92, 264, 138, "s") +
            card2(34, 142, 140, 46, "tunnel", "shop blocks", "g") + card2(190, 142, 140, 46, "local line", "all else", "s") +
            note(182, 212, "website: direct", "", "middle", 11) +
            panel(370, 12, 336, 212, "FULL", "a") +
            card(390, 58, 296, 32, "workshop router", "b") +
            arr(538, 92, 538, 138, "a") +
            card2(430, 142, 216, 46, "tunnel", "everything", "a") +
            note(538, 212, "website: via the shop, one hop more", "", "middle", 11),
            "Full gives one place to filter; split saves the shop's line", "p");
    }

    /* ---- 78. Proxies and Load Balancers */
    {
        DIAGRAMS["d78-proxy-kinds"] = diagram("Who Is in the Middle, and Who Chose It", 300, () => {
            const row = (y, name, a, b, c, l1, l2, k) => note(20, y + 4, name, k, "start", 11.5) +
                card(20, y + 14, 130, 34, a, "b") + arr(152, y + 31, 282, y + 31, k) + tag(217, y + 24, l1, k) +
                card(286, y + 14, 148, 34, b, k) + arr(436, y + 31, 566, y + 31, k) + tag(501, y + 24, l2, k) + card(570, y + 14, 130, 34, c, "b");
            return row(14, "FORWARD: the client chose it", "laptop", "forward proxy", "any website", "set up to use", "as itself", "a") +
                row(90, "REVERSE: the site owner chose it", "laptop", "reverse proxy", "web1, web2, web3", "thinks: website", "picks one", "g") +
                row(166, "TRANSPARENT: the network chose it", "laptop", "intercepting proxy", "website", "redirected", "relays", "p");
        }, "Ask who it works for: the client, the server, or the owner of the network", "p");

        DIAGRAMS["d78-l4-l7"] = diagram("Layer 4 Rewrites One Connection, Layer 7 Makes Two", 300, () =>
            panel(14, 10, 692, 108, "LAYER 4: one TCP connection, addresses rewritten", "a") +
            card2(34, 54, 160, 46, "198.51.100.7", "shop, public", "b") + card2(280, 54, 160, 46, "203.0.113.100:80", "rewrites", "a") + card2(526, 54, 160, 46, "203.0.113.11:80", "app1", "g") +
            arr(196, 77, 276, 77, "a") + arr(442, 77, 522, 77, "a") +
            panel(14, 128, 692, 108, "LAYER 7: two TCP connections, request read in between", "g") +
            card2(34, 172, 160, 46, "198.51.100.7", "connection 1 ends →", "b") + card2(280, 172, 160, 46, "203.0.113.100:8080", "reads HTTP", "p") + card2(526, 172, 160, 46, "203.0.113.12:80", "connection 2", "g") +
            arr(196, 195, 276, 195, "b") + arr(442, 195, 522, 195, "g"),
        "Layer 4 chooses once per connection, layer 7 once per request", "a");

        DIAGRAMS["d78-hash-moved"] = diagram("Adding One Server: Most Keys Move, or One in Five", 210, () =>
            note(20, 24, "URLs that changed server when 3 servers became 4 (of 1,000)", "", "start", 11.5) +
            hbars(20, 44, 680, [["plain hash", 728, "r", "728 moved"], ["consistent", 209, "g", "209 moved"], ["all keys", 1000, "s", "1,000"]], { max: 1000, h: 26, gap: 12 }),
        "A moved key is a cache miss: consistent hashing keeps most of the cache", "g");

        DIAGRAMS["d78-client-address"] = diagram("Two Ways to Tell the Backend Who the Client Is", 260, () =>
            note(20, 20, "X-Forwarded-For: a header inside the HTTP request (layer 7 only)", "a", "start", 11.5) +
            packet([["TCP from balancer", "203.0.113.100", "s"], ["GET / HTTP/1.1", "request line", "b"], ["X-Forwarded-For: 198.51.100.7", "added by balancer", "a", 2]], 20, 30, 680) +
            note(20, 114, "PROXY protocol: one line before the first byte of the connection (any TCP)", "g", "start", 11.5) +
            packet([["TCP from balancer", "203.0.113.100", "s"], ["PROXY TCP4 198.51.100.7 …", "sent once", "g", 2], ["the client's own bytes", "unchanged", "b"]], 20, 124, 680),
        "The receiver must expect it, and believe it only from your own balancer", "p");

        DIAGRAMS["d78-gateway-errors"] = diagram("Read the Code, Then the Balancer's Log", 250, () =>
            card(240, 12, 240, 34, "error from the balancer", "b") +
            arr(300, 48, 122, 82, "r") + arr(360, 48, 360, 82, "a") + arr(420, 48, 598, 82, "p") +
            card2(22, 86, 200, 48, "502", "bad or no answer", "r") + card2(260, 86, 200, 48, "503", "no capacity now", "a") + card2(498, 86, 200, 48, "504", "too slow or silent", "p") +
            arr(122, 136, 122, 150, "r") + arr(360, 136, 360, 150, "a") + arr(598, 136, 598, 150, "p") +
            card(22, 154, 200, 34, "crash? HTTP on TLS port?", "s") + card(260, 154, 200, 34, "health checks? queue?", "s") + card(498, 154, 200, 34, "timeout? DROP rule?", "s"),
        "Products differ: check the log before trusting the number", "a");
    }

    /* ---- 79. CDNs and the Edge */
    {
        DIAGRAMS["d79-path"] = diagram("The Edge Splits One Long Trip Into Two Legs", 220, () =>
            topo({
                pc: [90, 80, "Laptop", "b", "Asha", "host"],
                edge: [340, 80, "Edge A", "a", "192.0.2.170", "server"],
                origin: [620, 80, "Origin", "g", "203.0.113.10", "server"],
            }, [
                ["pc", "edge", "ping 3 ms", "a", { arrow: true }],
                ["edge", "origin", "about 21 ms more", "s", { arrow: true, dash: "5 4" }],
            ]) + note(215, 138, "every request", "a", "middle", 11) + note(480, 138, "only on a miss or a check", "", "middle", 11),
        "A hit never crosses the long leg");

        DIAGRAMS["d79-times"] = diagram("A Hit Saves the Long Leg Entirely", 180, () =>
            hbars(40, 20, 640, [["Direct", 75, "r", "75 ms"], ["Edge miss", 34, "a", "34 ms"], ["Edge hit", 13, "g", "13 ms"]], { labelW: 130 }),
        "Time to first byte of /bikes.json over a new HTTPS connection");

        DIAGRAMS["d79-routing"] = diagram("DNS Chooses by Name, Anycast Chooses by Route", 270, () =>
            panel(14, 12, 336, 200, "DNS ROUTING", "b") + card2(34, 58, 130, 44, "resolver north", "asks www", "b") + card2(196, 58, 134, 44, "answer: PoP 1", "address 1", "g") + arr(166, 80, 192, 80, "a") +
            card2(34, 124, 130, 44, "resolver south", "asks www", "b") + card2(196, 124, 134, 44, "answer: PoP 2", "address 2", "g") + arr(166, 146, 192, 146, "a") +
            note(182, 196, "failover waits for TTLs", "r", "middle", 11) +
            panel(370, 12, 336, 200, "ANYCAST", "a") + card2(390, 92, 100, 44, "routers", "BGP choice", "p") + card2(580, 58, 106, 44, "PoP 1", "same IP", "g") + card2(580, 124, 106, 44, "PoP 2", "same IP", "s") +
            arr(492, 106, 576, 82, "a") + arr(492, 124, 576, 144, "s", "5 4") + note(538, 196, "failover waits for routing", "r", "middle", 11),
        "DNS sees the resolver's address; anycast follows routing policy, not the map", "p");

        DIAGRAMS["d79-tiers"] = diagram("A Shield Turns Many Misses Into One", 270, () =>
            card(30, 20, 150, 40, "edge PoP 1", "b") + card(30, 90, 150, 40, "edge PoP 2", "b") + card(30, 160, 150, 40, "edge PoP 3", "b") +
            card2(300, 84, 140, 52, "shield PoP", "upper tier", "a") + card2(560, 84, 130, 52, "origin", "yours", "g") +
            arr(182, 40, 296, 94, "a") + arr(182, 110, 296, 110, "a") + arr(182, 180, 296, 126, "a") + arr(442, 110, 556, 110, "g") +
            note(240, 54, "3 misses", "a", "middle", 11) + note(499, 98, "1 request", "g", "middle", 11),
        "Only the last cache layer talks to the origin", "a");

        DIAGRAMS["d79-guard"] = diagram("Only the Edge May Reach the Origin", 270, () =>
            topo({
                user: [80, 60, "Visitor", "b", "", "host"],
                bad: [80, 170, "Attacker", "r", "", "host"],
                edge: [290, 55, "Edge", "a", "192.0.2.170", "server"],
                fw: [500, 120, "Firewall", "r", "port 443", "firewall"],
                origin: [644, 120, "Origin", "g", "203.0.113.10", "server"],
            }, [
                ["user", "edge", "HTTPS", "a", { arrow: true }],
                ["edge", "fw", "allowed", "g", { arrow: true }],
                ["bad", "fw", "direct: dropped", "r", { arrow: true, dash: "5 4" }],
                ["fw", "origin", "", "g", { arrow: true }],
            ]), "Allow the edge networks, drop the rest, and add a second check", "g");
    }

    /* ---- 80. Network Attacks and DDoS Defence */
    {
        DIAGRAMS["d80-local"] = diagram("The Switch Port Is Where a Local Lie Stops", 268, () =>
            topo({
                other: [90, 52, "Unknown device", "r", "port4  …:99", "host"],
                sw: [300, 96, "Switch", "p", "checks ARP", "switch"],
                laptop: [520, 52, "Laptop", "b", ".37", "host"],
                router: [520, 150, "Router", "g", ".1  …:01", "router"],
            }, [["other", "sw", "", "r", { arrow: true }], ["sw", "laptop", "", "b"], ["sw", "router", "", "g"]]) +
            card2(20, 134, 270, 46, "claims: .1 is at …:99", "lease table says .100: DROP", "r"),
        "Check claims at the port, before any neighbour can believe them", "g");

        DIAGRAMS["d80-bcp38"] = diagram("A Forged Source Dies at the First Honest Router", 250, () =>
            note(18, 24, "shop line: its addresses are 198.51.100.0/24", "", "start", 11) +
            card2(18, 40, 210, 46, "source 198.51.100.7", "own address", "b") + arr(230, 63, 290, 63, "g") +
            card2(294, 40, 160, 46, "NorthLine edge", "is it yours?", "p") + arr(456, 63, 516, 63, "g") + card(520, 40, 180, 46, "forwarded", "g") +
            card2(18, 120, 210, 46, "source 203.0.113.99", "someone else's", "r") + arr(230, 143, 290, 143, "r") +
            card2(294, 120, 160, 46, "NorthLine edge", "is it yours?", "p") + arr(456, 143, 516, 143, "r") + card(520, 120, 180, 46, "dropped: 3 packets", "r"),
        "BCP 38 protects others from your network; you rely on others to do the same", "p");

        DIAGRAMS["d80-reflect"] = diagram("A Small Question Becomes a Big Answer to Someone Else", 250, () =>
            topo({
                a: [90, 66, "Attacker", "r", "forges source", "host"],
                s: [360, 66, "Open server", "a", "honest, but open", "server"],
                v: [630, 66, "Victim", "b", "asked nothing", "server"],
            }, [["a", "s", "50 bytes", "r", { arrow: true }], ["s", "v", "444 bytes", "r", { arrow: true }]]) +
            card(40, 130, 300, 38, "source written: the victim", "r") + card(380, 130, 300, 38, "data ratio: 444 ÷ 50 = 8.9", "p"),
        "No handshake over UDP: the server cannot tell who really asked", "r");

        DIAGRAMS["d80-cookie"] = diagram("With a Cookie the Server Remembers Nothing Until the ACK", 300, () =>
            seq([["Client", "b"], ["Server", "g"]], [
                [0, 1, "SYN", "b"],
                ["note", 1, "stores nothing", "p"],
                [1, 0, "SYN-ACK, seq = cookie", "g"],
                [0, 1, "ACK = cookie + 1", "b"],
                ["note", 1, "cookie checks out: build state", "g"],
            ], { x: 150, X: 570 }), "A forged SYN costs one reply and no memory; some TCP options suffer", "a");

        DIAGRAMS["d80-rtbh"] = diagram("A Black Hole Upstream Saves the Line and Gives Up One Address", 280, () =>
            topo({
                src: [70, 70, "Senders", "r", "many", "cloud"],
                isp: [260, 70, "ISP", "a", "NorthLine", "router"],
                core: [470, 70, "Core", "b", "Quayside", "router"],
                web: [640, 70, "Web", "g", "203.0.113.10", "server"],
            }, [["src", "isp", "", "r", { arrow: true }], ["isp", "core", "rest of /24", "g", { arrow: true }], ["core", "web", "", "g", { arrow: true }]]) +
            arr(260, 116, 260, 146, "r") + card(160, 150, 200, 38, "drop 203.0.113.20/32", "r") +
            curve("M 468 122 Q 420 196 366 172", "p", "5 4") + note(482, 168, "BGP request:", "p", "start", 11) + note(482, 184, "community 65535:666", "p", "start", 11),
        "The attacked address goes dark for everyone, so the others stay up", "r");
    }

    /* ---- 81. Zero Trust, Segmentation and Access Control */
    {
        DIAGRAMS["d81-flat-vs-zones"] = diagram("One Wall Leaves the Inside Open", 250, () =>
            panel(14, 12, 336, 176, "FLAT INSIDE", "r") + card(34, 62, 96, 34, "camera", "r") + arr(132, 79, 232, 79, "r") + card(236, 62, 96, 34, "till", "b") +
            tag(182, 70, "direct", "r") + note(182, 140, "the outside wall never sees it", "", "middle", 10.6) +
            panel(370, 12, 336, 176, "ZONES", "g") + card(390, 62, 96, 34, "camera", "r") + arr(488, 79, 524, 79, "a") + card(528, 62, 66, 34, "router", "p") +
            seg(596, 79, 618, 79, "s", "5 4") + card(622, 62, 68, 34, "till", "b") + note(561, 118, "no rule: drop", "r", "middle", 11) +
            note(538, 150, "traffic between zones meets a rule", "", "middle", 10.6),
        "Filter between inside zones, not only at the Internet edge", "g");

        DIAGRAMS["d81-zones"] = diagram("Each Zone Gets Only Its Listed Paths", 320, () =>
            topo({
                staff: [90, 54, "staff 10", "b", "laptop", "host"],
                cam: [90, 204, "cameras 40", "r", "4 devices", "host"],
                r: [360, 128, "router", "p", "", "router"],
                net: [630, 54, "Internet", "s", "API .20", "cloud"],
                guest: [630, 204, "guests 20", "b", "up to 30", "host"],
                till: [360, 222, "tills 50", "a", "3 tills", "host"],
            }, [
                ["staff", "r", "", "b"],
                ["cam", "r", "", "r", { dash: true }],
                ["r", "net", "", "g"],
                ["guest", "r", "", "g"],
                ["till", "r", "", "a"],
            ]) +
            tag(222, 80, "Internet, cameras 443", "b") + tag(222, 178, "starts nothing", "r") + tag(496, 80, "allowed out", "g") +
            tag(496, 178, "Internet only", "g") + tag(360, 176, "API 443, print 9100", "a"),
        "Anything not listed is dropped at the router", "p");

        DIAGRAMS["d81-micro"] = diagram("A Host Firewall Stops an Inside Machine", 260, () =>
            panel(14, 12, 692, 186, "TWO INSIDE MACHINES TRY THE DATABASE", "s") +
            card2(34, 62, 150, 44, "web1", "10.20.1.11", "g") + card2(34, 130, 150, 44, "other machine", "also inside", "r") +
            card2(440, 92, 150, 52, "database", "10.20.2.21", "b") +
            arr(186, 84, 436, 108, "g") + tag(310, 92, "booking data: accept", "g") +
            arr(186, 152, 436, 130, "r") + tag(310, 146, "host rule: drop", "r") +
            note(650, 122, "own rules", "p", "middle", 11),
        "The rule sits on the database itself, so being inside is not enough", "p");

        DIAGRAMS["d81-radius"] = diagram("A RADIUS Request Is a Header and a List of Attributes", 290, () =>
            fields([
                [["Code = 1", 8, "a"], ["Identifier = 7", 8, "p"], ["Length = 80", 16, "g"]],
                [["Authenticator (16 bytes, these 4 rows)", 32, "b"]],
            ], 18, 12, 684) +
            note(18, 116, "attributes, size in bytes (type, length, value):", "", "start", 11) +
            packet([["User-Name", "6", "s"], ["NAS-IP-Address", "6", "s", 1.4], ["Calling-Station-Id", "19", "s", 1.7]], 18, 126, 684, { h: 30 }) +
            packet([["EAP-Message", "11", "a"], ["Message-Authenticator", "18", "g", 1.6]], 18, 180, 684, { h: 30 }),
        "20 header + 6 + 6 + 19 + 11 + 18 = 80 bytes", "a");

        DIAGRAMS["d81-mgmt"] = diagram("Management Has Its Own Path", 270, () =>
            topo({
                chen: [90, 66, "Chen", "g", "192.168.60.10", "host"],
                m: [340, 66, "VLAN 60", "g", "management", "switch"],
                sw: [610, 40, "switch", "p", "", "switch"],
                ap: [610, 110, "APs .11 .12", "p", "", "ap"],
                user: [90, 172, "staff, guests", "r", "", "host"],
            }, [
                ["chen", "m", "SSH 22, HTTPS 443", "g", { arrow: true }],
                ["m", "sw", "", "g", { arrow: true }],
                ["m", "ap", "", "g", { arrow: true }],
                ["user", "m", "", "r", { dash: true }],
            ]) + tag(218, 126, "no path: dropped", "r"),
        "Only the management zone may open a login to the network gear", "g");
    }

    /* ---- 82. Data-Centre Networks */
    {
        DIAGRAMS["d82-shapes"] = diagram("A Tree Climbs to the Core; Leaf-Spine Is Always Leaf, Spine, Leaf", 318, () =>
            panel(14, 12, 340, 244, "THREE TIERS", "s") +
            topo({ c: [184, 76, "Core", "b", "", "switch"], g1: [100, 142, "Aggreg. 1", "b", "", "switch"], g2: [268, 142, "Aggreg. 2", "b", "", "switch"],
                a1: [100, 208, "Access 1", "a", "", "switch"], a2: [268, 208, "Access 2", "a", "", "switch"] },
                [["c", "g1", "", "a"], ["c", "g2", "", "a"], ["g1", "a1", "", "a"], ["g2", "a2", "", "a"], ["g1", "a2", "", "s", { dash: "5 4" }], ["g2", "a1", "", "s", { dash: "5 4" }]]) +
            mid(184, 240, "dashed: blocked by spanning tree", "s", 10.6) +
            panel(366, 12, 340, 244, "LEAF-SPINE", "g") +
            topo({ s1: [456, 86, "Spine 1", "b", "", "switch"], s2: [616, 86, "Spine 2", "b", "", "switch"],
                l1: [456, 196, "Leaf 1", "a", "", "switch"], l2: [616, 196, "Leaf 2", "a", "", "switch"] },
                [["l1", "s1", "", "a"], ["l1", "s2", "", "a"], ["l2", "s1", "", "a"], ["l2", "s2", "", "a"]]) +
            mid(536, 240, "every link carries traffic", "g", 10.6),
        "Grow a fabric sideways: one more spine or one more leaf", "g");

        DIAGRAMS["d82-oversub"] = diagram("Lose One Spine of Six and the Ratio Grows From 2:1 to 2.4:1", 232, () =>
            note(18, 30, "One leaf: 48 server ports x 25 Gbps, uplinks of 100 Gbps", "", "start", 11.5) +
            hbars(18, 50, 684, [["servers can send", 1200, "b", "1200 Gbps"], ["6 spines up", 600, "g", "600 Gbps = 2:1"], ["5 spines up", 500, "a", "500 Gbps = 2.4:1"]],
                { h: 26, gap: 14, max: 1200, labelW: 130, textW: 130 }),
        "Ratio = server bandwidth / uplink bandwidth", "a");

        DIAGRAMS["d82-fabric"] = diagram("The Test Fabric: Routed Links, One AS for the Spines", 338, () =>
            topo({ s1: [220, 56, "spine1", "b", "10.20.255.1", "router"], s2: [500, 56, "spine2", "b", "10.20.255.2", "router"],
                l1: [220, 176, "leaf1", "a", "", "router"], l2: [500, 176, "leaf2", "a", "", "router"],
                w1: [70, 176, "web1", "g", "10.20.1.11", "server"], w2: [650, 176, "web2", "g", "10.20.1.12", "server"] },
                [["l1", "s1", "", "s"], ["l1", "s2", "", "s"], ["l2", "s1", "", "s"], ["l2", "s2", "", "s"], ["w1", "l1", "", "g"], ["w2", "l2", "", "g"]]) +
            mid(360, 40, "both spines: AS 65000", "b", 11.5) +
            mid(220, 226, "10.20.255.11, AS 65001", "a", 11) + mid(500, 226, "10.20.255.12, AS 65002", "a", 11) +
            mid(360, 254, "each link a /31 from 10.20.254.0 up; one BGP session per link", "", 10.6),
        "Two spines give two equal paths between the leaves", "g");

        DIAGRAMS["d82-vxlan"] = diagram("VXLAN Puts 50 Bytes in Front of the Inner IP Packet", 248, () =>
            note(18, 30, "what leaf1 sends to the spine", "", "start", 11.5) +
            packet([["outer Eth", "14 B", "s", 1], ["outer IP", "20 B", "a", 1.3], ["UDP 4789", "8 B", "a", 1.2], ["VXLAN", "8 B", "p", 1], ["inner Eth", "14 B", "g", 1.2], ["inner IP packet", "84 B", "b", 2]], 18, 44, 684) +
            mid(360, 130, "outer IP 20 + UDP 8 + VXLAN 8 + inner Ethernet 14 = 50 bytes of overhead", "a", 11.5) +
            mid(360, 152, "ping: outer IP length 134 = 84 + 50; frame on the wire 148", "", 11) +
            mid(360, 172, "VNI 10010 is inside the VXLAN header", "p", 11),
        "The fabric reads only the outer headers", "p");

        DIAGRAMS["d82-mtu"] = diagram("A 1500-Byte Server Packet Needs 1550 Bytes in the Underlay", 262, () =>
            panel(14, 12, 336, 190, "UNDERLAY LEFT AT 1500", "r") +
            card(34, 58, 296, 34, "server packet 1500 + 50 = 1550", "b") +
            card(34, 104, 296, 34, "link accepts 1500: too big", "r") +
            mid(182, 166, "servers must drop to 1450", "r", 12) +
            panel(370, 12, 336, 190, "UNDERLAY SET TO 1550", "g") +
            card(390, 58, 296, 34, "server packet 1500 + 50 = 1550", "b") +
            card(390, 104, 296, 34, "link accepts 1550: passes", "g") +
            mid(538, 166, "servers keep 1500", "g", 12),
        "Set it on every link, then test every link", "a");
    }

    /* ---- 83. Cloud Virtual Networks */
    {
        DIAGRAMS["d83-design"] = diagram("Three Kinds of Subnet, Three Levels of Exposure", 300, () =>
            card(14, 40, 100, 36, "Internet", "s") + card(14, 176, 100, 36, "Shop (VPN)", "s") +
            panel(140, 12, 566, 226, "VIRTUAL NETWORK 10.20.0.0/16", "b") +
            panel(158, 58, 164, 104, "PUBLIC", "a") + card2(170, 102, 140, 46, "Load balancer", "10.20.0.0/24", "a") +
            panel(342, 58, 164, 104, "WEB (private)", "b") + card2(354, 102, 140, 46, "web1–web3", "10.20.1.0/24", "b") +
            panel(526, 58, 164, 104, "DATA (private)", "g") + card2(538, 102, 140, 46, "database .2.21", "10.20.2.0/24", "g") +
            card(342, 176, 164, 36, "VPN gateway", "p") +
            arr(118, 64, 168, 112, "a") + arr(312, 125, 350, 125, "a") + arr(496, 125, 534, 125, "g") +
            arr(118, 194, 336, 194, "p") + arr(424, 172, 424, 154, "p"),
        "Only the public subnet faces the Internet", "a");

        DIAGRAMS["d83-reserved"] = diagram("A Cloud /24 Gives You 251 Addresses, Not 254", 210, () =>
            card2(20, 40, 92, 56, ".0", "network", "r") + card2(116, 40, 92, 56, ".1", "gateway", "r") +
            card2(212, 40, 92, 56, ".2", "DNS use", "r") + card2(308, 40, 92, 56, ".3", "DNS / future", "r") +
            card2(408, 40, 196, 56, ".4 to .254", "251 usable: yours", "g") + card2(608, 40, 92, 56, ".255", "broadcast", "r") +
            mid(360, 122, "256 addresses − 5 kept by the provider = 251", "w", 12),
        "Count 5 lost in every cloud subnet, however small", "p");

        DIAGRAMS["d83-route-choice"] = diagram("The Longest Matching Prefix Picks the Target", 270, () =>
            table(18, 12, [["Prefix", 150], ["Target", 130]], [["10.20.0.0/16", "local"], ["192.168.10.0/24", "VPN gateway"], ["0.0.0.0/0", "NAT gateway"]], { title: "WEB SUBNET ROUTES" }) +
            table(392, 12, [["Destination", 150], ["Goes to", 150]], [["10.20.2.21", "local"], ["192.168.10.37", "VPN gateway"], ["198.51.100.7", "NAT gateway"], ["192.168.30.10", "NAT gateway"]], { title: "PACKETS", hl: { 3: "r" } }) +
            note(392, 180, "192.168.30.10 has no route of its own: it is lost", "r", "start", 11),
        "Every address matches /0, so a missing route fails quietly", "r");

        DIAGRAMS["d83-filters"] = diagram("Stateless Needs a Reply Rule, Stateful Remembers", 260, () =>
            panel(14, 12, 340, 184, "STATELESS (network ACL)", "r") +
            card(34, 62, 130, 32, "in: to 443 ✓", "g") + card(194, 62, 140, 32, "server", "b") +
            card(34, 116, 130, 32, "out: no rule", "r") + card(194, 116, 140, 32, "reply from 443", "b") +
            arr(166, 78, 190, 78, "g") + arr(190, 132, 168, 132, "r") + mid(184, 176, "client times out", "r", 12) +
            panel(366, 12, 340, 184, "STATEFUL (security group, NSG)", "g") +
            card(386, 62, 130, 32, "in: to 443 ✓", "g") + card(546, 62, 140, 32, "server", "b") +
            card(386, 116, 130, 32, "known flow ✓", "g") + card(546, 116, 140, 32, "reply from 443", "b") +
            arr(518, 78, 542, 78, "g") + arr(542, 132, 520, 132, "g") + mid(536, 176, "client gets 200", "g", 12),
        "Stateless: write the request rule and the reply rule", "p");

        DIAGRAMS["d83-peering"] = diagram("A Peers With B, B With C, and A Cannot Reach C", 240, () =>
            card2(30, 90, 160, 52, "Network A", "10.20.0.0/16", "b") + card2(280, 90, 160, 52, "Network B", "10.60.0.0/16", "b") + card2(530, 90, 160, 52, "Network C", "10.70.0.0/16", "b") +
            seg(194, 116, 276, 116, "g") + tag(235, 116, "peering", "g") + seg(444, 116, 526, 116, "g") + tag(485, 116, "peering", "g") +
            curve("M 110 86 Q 360 -14 606 84", "r", "5 4") + tag(360, 36, "no path A → C", "r") +
            mid(360, 172, "A reaches B. B reaches C. That is all.", "w", 12),
        "For many networks use a transit hub instead of a chain", "r");
    }

    /* ---- 84. Container and Kubernetes Networking */
    {
        DIAGRAMS["d84-host"] = diagram("One Host, Two Containers, One Software Switch", 300, () =>
            panel(14, 8, 540, 232, "CONTAINER HOST: WEB SERVER 203.0.113.10", "s") +
            topo({
                a: [100, 90, "booking-a", "b", "172.18.0.11", "host"],
                b: [100, 180, "booking-b", "b", "172.18.0.12", "host"],
                br: [290, 135, "br-shop", "a", "172.18.0.1", "switch"],
                r: [460, 135, "route", "p", "forward + NAT", "router"],
                net: [640, 135, "network", "s", "", "cloud"],
            }, [
                ["a", "br", "veth-a", "b"], ["b", "br", "veth-b", "b"], ["br", "r", "", "a"], ["r", "net", "eth0", "g"],
            ]), "Containers switch among themselves; the host routes everything else", "g");

        DIAGRAMS["d84-publish"] = diagram("Publishing a Port Rewrites Only the Destination", 250, () => {
            const cols = [["Direction", 150], ["Source", 230], ["Destination", 230]];
            return note(55, 20, "OUTSIDE THE HOST", "a", "start", 11) +
                table(55, 28, cols, [["request", "198.51.100.7:45622", "203.0.113.10:8088"], ["reply", "203.0.113.10:8088", "198.51.100.7:45622"]], { hl: { "0,2": "a", "1,1": "a" } }) +
                note(55, 118, "ON THE CONTAINER BRIDGE", "g", "start", 11) +
                table(55, 126, cols, [["request", "198.51.100.7:45622", "172.18.0.11:80"], ["reply", "172.18.0.11:80", "198.51.100.7:45622"]], { hl: { "0,2": "g", "1,1": "g" } });
        }, "The host remembers the pair and undoes the change on the reply", "a");

        DIAGRAMS["d84-vxlan"] = diagram("VXLAN Puts a Whole Frame Inside UDP", 240, () =>
            note(18, 22, "WHAT THE CONTAINER SENDS", "b", "start", 11) +
            packet([["Ethernet", "14 B", "b"], ["IP + data", "up to 1450 B", "b", 3]], 270, 30, 432) +
            note(18, 106, "WHAT CROSSES THE UNDERLAY", "a", "start", 11) +
            packet([["Ethernet", "not in MTU", "s"], ["outer IP", "20 B", "a"], ["UDP 4789", "8 B", "a"], ["VXLAN 84", "8 B", "p"], ["Ethernet", "14 B", "b"], ["IP + data", "up to 1450 B", "b", 2.2]], 18, 116, 684),
            "20 + 8 + 8 + 14 = 50 bytes, so 1450 inside fills 1500 outside", "p");

        DIAGRAMS["d84-service"] = diagram("A ClusterIP Exists Only as a Rewrite Rule", 290, () =>
            topo({
                c: [90, 120, "client Pod", "b", "asks booking", "host"],
                rule: [330, 120, "node rule", "p", "from kube-proxy", "router"],
                p1: [600, 60, "Pod on node1", "g", "10.244.1.5:8080", "server"],
                p2: [600, 180, "Pod on node2", "g", "10.244.2.7:8080", "server"],
            }, [
                ["c", "rule", "10.96.40.10:80", "a", { arrow: true }],
                ["rule", "p1", "picked", "g", { arrow: true }],
                ["rule", "p2", "or this one", "s", { arrow: true, dash: "5 4" }],
            ]), "Chosen once per connection; no interface owns 10.96.40.10", "p");

        DIAGRAMS["d84-dns"] = diagram("ndots:5 Turns One Outside Name Into Four Questions", 270, () =>
            table(30, 16, [["Order", 70], ["Name asked (A record)", 430], ["Answer", 160]], [
                ["1", "api.lanterncycles.example.lantern.svc.cluster.local.", "NXDomain"],
                ["2", "api.lanterncycles.example.svc.cluster.local.", "NXDomain"],
                ["3", "api.lanterncycles.example.cluster.local.", "NXDomain"],
                ["4", "api.lanterncycles.example.", "203.0.113.20"],
            ], { rowH: 30, hl: { "0,2": "r", "1,2": "r", "2,2": "r", 3: "g" } }) +
            note(360, 190, "With A and AAAA: 8 questions. With a trailing dot: only line 4.", "", "middle", 11.5),
            "Fewer than 5 dots: the search suffixes are tried first", "r");
    }

    /* ---- 85. Network Management, Monitoring and Automation */
    {
        DIAGRAMS["d85-utilisation"] = diagram("Two Counter Readings Make One Rate", 260, () =>
            card2(14, 30, 190, 56, "13:58:32", "received 832 B", "b") + card2(14, 112, 190, 56, "13:58:42", "received 22,003,217 B", "b") +
            arr(206, 58, 256, 94, "a") + arr(206, 140, 256, 104, "a") +
            card2(260, 71, 180, 56, "subtract", "22,002,385 B in 10 s", "p") + arr(442, 99, 476, 99, "a") +
            card2(480, 71, 226, 56, "× 8 ÷ 10 s", "17.6 Mb/s = 17.6 % of 100", "g") +
            note(360, 190, "A counter only grows. The rate is the difference between two readings.", "", "middle", 11),
        "utilisation = byte difference × 8 ÷ (seconds × link speed)", "g");

        DIAGRAMS["d85-snmp"] = diagram("The Manager Polls, and the Device Can Speak First", 344, () =>
            seq([["Manager", "b"], ["Agent (router)", "g"]], [
                [0, 1, "GET counter (UDP 161)", "b"],
                [1, 0, "Response: 22003217", "g"],
                ["note", 1, "a link goes down", "r"],
                [1, 0, "Trap (UDP 162), no answer", "a"],
                [1, 0, "Inform (UDP 162)", "p"],
                [0, 1, "Response: received", "g"],
                ["gap", "a lost trap is never noticed: keep polling too"],
            ], { x: 150, X: 570 }), "Traps and informs shorten the delay. Polling finds what they miss.", "a");

        DIAGRAMS["d85-flow"] = diagram("Thousands of Packets Become One Record", 270, () =>
            card2(14, 40, 160, 56, "one download", "4,388 packets", "b") + arr(176, 68, 224, 68, "a") +
            card2(228, 40, 160, 56, "router", "counts per flow", "p") + arr(390, 68, 438, 68, "a") +
            card2(442, 40, 264, 56, "flow record, request", "741 packets, 41,091 B", "g") +
            card2(442, 112, 264, 56, "flow record, reply", "3,647 packets, 5,449,449 B", "g") + arr(390, 84, 438, 140, "a") +
            note(20, 140, "Kept: addresses, ports, protocol, totals", "", "start", 11) +
            note(20, 164, "Not kept: the page that was sent", "r", "start", 11),
        "A flow record says who talked to whom and how much, not what was said", "g");

        DIAGRAMS["d85-baseline"] = diagram("The Same 60 % Is Normal at Noon and Strange at Night", 300, () =>
            plot(70, 36, 610, 160, {
                xmax: 24, ymax: 100, xt: [[0, "00:00"], [6, "06:00"], [12, "12:00"], [18, "18:00"], [24, "24:00"]], yt: [0, 50, 100], xl: "time of day", yl: "line used, %",
                series: [[[[0, 10], [6, 10], [9, 50], [12, 75], [15, 70], [18, 45], [21, 15], [24, 10]], "b", "5 4"], [[[0, 3], [2, 4], [3, 60], [4, 4], [6, 4], [9, 35], [12, 60], [15, 52], [18, 30], [21, 6], [24, 3]], "a"]],
                marks: [[3, 60, "03:00: 60 %, odd", "r", 8, -6], [12, 60, "12:00: 60 %, normal", "g", 10, 16]],
            }), "Dashed: usual upper level for that hour (illustration). Solid: today.", "p");

        DIAGRAMS["d85-commit"] = diagram("A Confirmed Commit Undoes Itself If You Are Cut Off", 330, () =>
            seq([["Chen", "b"], ["Device", "g"]], [
                [0, 1, "commit, confirm within 120 s", "a", { time: "0 s" }],
                [1, 0, "ok: new rules are live", "g"],
                ["note", 1, "timer runs", "p"],
                [0, 1, "confirm", "r", { lost: true }],
                ["note", 1, "no confirm in time", "r"],
                ["note", 1, "old config is back", "g"],
                [0, 1, "Chen can connect again", "g", { time: "after 120 s" }],
            ], { x: 160, X: 560 }), "A mistake that locks you out lasts at most as long as the timer", "g");
    }

    /* ---- 86. Packet Capture with tcpdump and Wireshark */
    {
        DIAGRAMS["d86-capture-points"] = diagram("Where You Stand Decides What You See", 300, () =>
            topo({
                pc: [70, 70, "Laptop", "b", "192.168.10.37", "host"],
                sw: [220, 70, "Switch", "s", "", "switch"],
                r: [400, 70, "Router", "a", "NAT", "router"],
                web: [640, 70, "Web", "b", "203.0.113.10", "server"],
                till: [220, 190, "Till", "r", "sees none of it", "host"],
            }, [
                ["pc", "sw", "", "a"],
                ["sw", "r", "lan0", "a"],
                ["r", "web", "wan0", "a"],
                ["sw", "till", "", "s", { dash: "5 4" }],
            ]) +
            note(310, 135, "source .10.37", "b", "middle", 11) + note(520, 135, "source 198.51.100.7", "a", "middle", 11) +
            card(360, 180, 340, 40, "Mirror port: the switch copies frames to you", "p", 11.5),
        "A switch hides others' traffic; a router's two sides show what changed", "a");

        DIAGRAMS["d86-line-anatomy"] = diagram("One Line Answers Six Questions", 270, () =>
            card(18, 14, 684, 34, "00:00:00.070441 IP 192.168.10.37.50104 > 203.0.113.10.80: Flags [P.], seq 1:101, ack 1, length 100", "s", 11.2) +
            card2(18, 72, 220, 52, "when", "00:00:00.070441", "b") + card2(250, 72, 220, 52, "from whom", "192.168.10.37 port 50104", "b") + card2(482, 72, 220, 52, "to whom", "203.0.113.10 port 80", "b") +
            card2(18, 140, 220, 52, "what kind", "[P.] data + ACK", "a") + card2(250, 140, 220, 52, "which bytes", "1 to 100", "g") + card2(482, 140, 220, 52, "how much", "length 100", "g"),
        "seq 1:101 stops before 101, so it carries 101 − 1 = 100 bytes", "g");

        DIAGRAMS["d86-two-filters"] = diagram("Two Filter Languages, Two Effects", 260, () =>
            panel(14, 12, 336, 180, "CAPTURE FILTER", "r") +
            card(34, 56, 296, 32, "tcp port 80", "b") + arr(182, 90, 182, 108, "r") + card2(34, 112, 296, 44, "file holds 12 of 48", "the other 36 are gone", "r") +
            note(182, 176, "tcpdump, tshark -f", "", "middle", 10.5) +
            panel(370, 12, 336, 180, "DISPLAY FILTER", "g") +
            card(390, 56, 296, 32, "tcp.port == 80", "b") + arr(538, 90, 538, 108, "g") + card2(390, 112, 296, 44, "screen shows 12 of 48", "file still holds 48", "g") +
            note(538, 176, "Wireshark, tshark -Y", "", "middle", 10.5),
        "Unsure? Capture wider and filter on screen", "a");

        DIAGRAMS["d86-server-gap"] = diagram("The Long Gap Sits Between the ACK and the Answer", 330, () =>
            seq([["Laptop", "b"], ["Web server", "g"]], [
                [0, 1, "SYN", "b", { time: "0 ms" }],
                [1, 0, "SYN-ACK", "b", { time: "27 ms" }],
                [0, 1, "GET /slow", "a", { time: "61 ms" }],
                [1, 0, "ACK of the request", "b", { time: "94 ms" }],
                ["note", 1, "working: about 2 s", "r"],
                [1, 0, "200 OK", "g", { time: "2095 ms" }],
            ], { x: 150, X: 600 }), "Round trip 27 ms, answer after 2.03 s: look at the server, not the line", "r");

        DIAGRAMS["d86-io-graph"] = diagram("After One Lost Packet, the Rate Climbs Back Slowly", 290, () =>
            plot(70, 34, 610, 150, {
                xmax: 2, ymax: 1000, xt: [0, 0.5, 1, 1.5, [2, "2 s"]], yt: [0, 500, 1000], xl: "time", yl: "kB per 0.25 s",
                series: [[[[0.25, 361], [0.5, 460], [0.75, 637], [1, 672], [1.25, 702], [1.5, 695], [1.75, 831], [2, 896]], "a"]],
                marks: [[0.25, 361, "loss at 0.1 s", "r", 62, 14]],
            }), "An I/O graph turns thousands of packets into one shape", "p");
    }

    /* ---- 87. The Linux Network Stack and Its Tools */
    {
        DIAGRAMS["d87-receive-path"] = diagram("A Frame Climbs From the Card to the Program", 250, () =>
            card2(18, 24, 150, 46, "NIC", "receive queues", "b") + arr(172, 47, 190, 47, "a") +
            card2(194, 24, 150, 46, "Driver + NAPI", "batches", "b") + arr(348, 47, 366, 47, "a") +
            card2(370, 24, 150, 46, "XDP", "may drop early", "p") + arr(524, 47, 542, 47, "a") +
            card2(546, 24, 156, 46, "GRO", "joins segments", "b") + arr(624, 74, 624, 116, "a") +
            card2(546, 120, 156, 46, "Capture tap", "tcpdump copy", "a") + arr(542, 143, 524, 143, "a") +
            card2(370, 120, 150, 46, "Firewall hooks", "may drop", "r") + arr(366, 143, 348, 143, "a") +
            card2(194, 120, 150, 46, "Routing", "for me?", "p") + arr(190, 143, 172, 143, "a") +
            card2(18, 120, 150, 46, "Socket", "program reads", "g"),
        "A capture can show a packet that the firewall drops a moment later", "a");

        DIAGRAMS["d87-hooks"] = diagram("The Routing Decision Picks Which Hooks a Packet Meets", 310, () =>
            card(18, 40, 100, 36, "arrives", "s") + arr(122, 58, 150, 58, "b") +
            card(154, 40, 116, 36, "prerouting", "b") + arr(274, 58, 302, 58, "b") +
            card2(306, 34, 110, 48, "routing", "for me?", "p") +
            arr(420, 58, 474, 58, "g") + tag(447, 46, "yes", "g") + card(478, 40, 96, 36, "input", "g") + arr(578, 58, 602, 58, "g") + card(606, 40, 96, 36, "program", "s") +
            arr(361, 86, 361, 144, "a") + tag(361, 116, "no", "a") + card(306, 148, 110, 36, "forward", "a") +
            card(606, 100, 96, 36, "output", "b") + arr(654, 80, 654, 96, "b") +
            arr(361, 188, 361, 208, "a") + curve("M 602 118 Q 440 118 410 208", "b") +
            card(306, 212, 110, 36, "postrouting", "b") + arr(302, 230, 248, 230, "b") + card(154, 212, 90, 36, "leaves", "s"),
        "Traffic passing through never meets input: filter it at forward", "g");

        DIAGRAMS["d87-interfaces"] = diagram("Each Virtual Interface Has a Different Thing at the Other End", 300, () =>
            card(18, 20, 140, 34, "veth0", "b") + arr(162, 37, 268, 37, "a") + card(272, 20, 140, 34, "veth1, its twin", "g") + note(430, 41, "a cable in software", "", "start", 11) +
            card(18, 66, 140, 34, "br0 (bridge)", "b") + arr(162, 83, 268, 83, "a") + card(272, 66, 140, 34, "its ports", "g") + note(430, 87, "a switch in software", "", "start", 11) +
            card(18, 112, 140, 34, "tun0 / tap0", "b") + arr(162, 129, 268, 129, "a") + card(272, 112, 140, 34, "a program", "p") + note(430, 133, "IP packets / Ethernet frames", "", "start", 11) +
            card(18, 158, 140, 34, "eth0.10, mv0", "b") + arr(162, 175, 268, 175, "a") + card(272, 158, 140, 34, "one parent card", "g") + note(430, 179, "a tag / an extra MAC", "", "start", 11) +
            card(18, 204, 140, 34, "bond0", "b") + arr(162, 221, 268, 221, "a") + card(272, 204, 140, 34, "several cards", "g") + note(430, 225, "backup or more capacity", "", "start", 11),
        "To debug a virtual interface, find out what is at its other end", "p");

        DIAGRAMS["d87-name-lookup"] = diagram("A Program and dig Do Not Ask the Same Way", 240, () =>
            card(18, 36, 110, 36, "program", "b") + arr(132, 54, 162, 54, "a") +
            card2(166, 30, 150, 48, "nsswitch.conf", "files dns", "p") + arr(320, 54, 366, 54, "a") + tag(343, 42, "1st", "a") +
            card2(370, 30, 140, 48, "/etc/hosts", "a line wins", "a") + arr(514, 54, 578, 54, "s", "5 4") + tag(546, 42, "no line", "s") +
            card2(582, 30, 120, 48, "DNS server", "resolv.conf", "g") +
            card(18, 122, 110, 36, "dig, host", "b") + curve("M 132 140 Q 642 150 642 84", "g") + tag(390, 158, "straight to DNS: skips /etc/hosts", "g"),
        "getent shows what programs see; dig shows what DNS says", "a");
    }

    /* ---- 88. Troubleshooting Method and Classic Failure Signatures */
    {
        DIAGRAMS["d88-halve"] = diagram("One Test in the Middle Halves the Search", 300, () =>
            card2(240, 14, 240, 46, "TCP connect to port 443", "the middle test", "a") +
            arr(300, 64, 190, 104, "g") + arr(420, 64, 530, 104, "r") + tag(225, 84, "connects", "g") + tag(495, 84, "fails", "r") +
            card2(40, 108, 290, 46, "Path and port are fine", "look up: TLS, HTTP, app", "g") +
            card2(390, 108, 290, 46, "Read the error", "look down: port, path, route", "r") +
            arr(535, 158, 535, 186, "r") +
            card(390, 190, 140, 34, "refused: listener", "b") + card(540, 190, 140, 34, "silence: path", "b") +
            arr(185, 158, 185, 186, "g") + card(40, 190, 290, 34, "certificate, status code, logs", "b"),
        "Whichever way it goes, half of the suspects are cleared", "g");

        DIAGRAMS["d88-endings"] = diagram("Each Error Is a Different Thing Coming Back", 288, () => {
            const row = (y, sent, back, k, name) => card(20, y, 180, 34, sent, "b") + arr(204, y + 17, 262, y + 17, k) +
                card(266, y, 230, 34, back, k) + arr(500, y + 17, 534, y + 17, k) + card(538, y, 162, 34, name, k);
            return row(12, "SYN to :8080", "RST comes back", "a", "refused") +
                row(58, "SYN to :8443", "nothing, again and again", "r", "timed out") +
                row(104, "ARP for .50", "no ARP reply", "r", "no route to host") +
                row(150, "connect, no route", "nothing is even sent", "p", "net unreachable") +
                row(196, "data on open link", "RST in mid-stream", "a", "reset by peer");
        }, "A reply from the far end proves the path both ways", "a");

        DIAGRAMS["d88-stale"] = diagram("The Zone Has Changed, the Cache Has Not Yet", 250, () =>
            topo({
                lap: [90, 80, "Laptop", "b", "asks", "host"],
                res: [360, 80, "Resolver", "r", "cache: .10", "server"],
                auth: [630, 80, "Authoritative", "g", "zone: .40", "server"],
            }, [
                ["lap", "res", "answer .10", "r", { arrow: false }],
                ["res", "auth", "not asked yet", "s", { dash: true }],
            ]) + card(230, 140, 260, 34, "268 s left on the old answer", "a"),
        "The resolver asks again only when its own timer runs out", "a");

        DIAGRAMS["d88-asym"] = diagram("The Firewall Sees Only Half of the Connection", 290, () =>
            topo({
                lap: [60, 70, "Laptop", "b", ".10.37", "host"],
                a: [200, 70, "Shop", "b", "router", "router"],
                b: [520, 70, "Mill Lane", "b", "router", "router"],
                bench: [660, 70, "Bench", "b", ".30.10", "host"],
                fw: [360, 180, "Firewall", "r", "no SYN seen", "firewall"],
            }, [
                ["lap", "a", "", "b"],
                ["a", "b", "1. SYN, direct line", "g", { arrow: true }],
                ["b", "fw", "2. SYN-ACK", "r", { arrow: true }],
                ["fw", "a", "dropped", "r", { dash: true }],
                ["b", "bench", "", "b"],
            ]), "Keep both directions on the same firewall, or share its state", "r");

        DIAGRAMS["d88-forgot"] = diagram("The Entry Expires While Both Ends Still Trust It", 344, () =>
            seq([["Laptop", "b"], ["Router", "a"], ["Server", "g"]], [
                [0, 2, "morning (entry made)", "g", { time: "0 s" }],
                ["note", 1, "10 s quiet: forgotten", "r"],
                [0, 1, "later", "r", { lost: true, time: "20 s" }],
                [0, 1, "later, again", "r", { lost: true, time: "20.25 s" }],
                [0, 1, "later, again", "r", { lost: true, time: "20.49 s" }],
                ["gap", "resends continue, further apart"],
            ], { x: 120, X: 620 }), "Keepalive below the shortest idle timeout prevents this", "a");
    }

    /* ---- 89. Network Design, Capacity and Availability */
    {
        DIAGRAMS["d89-layers"] = diagram("The Shop Is a Collapsed Core: One Router, Two Layers", 300, () =>
            panel(14, 8, 180, 228, "ACCESS", "b") + panel(230, 8, 260, 228, "DISTRIBUTION + CORE", "a") + panel(526, 8, 180, 228, "OUTSIDE", "s") +
            card(34, 52, 140, 34, "front AP", "b") + card(34, 102, 140, 34, "PoE switch", "b") + card(34, 152, 140, 34, "back AP", "b") +
            card2(270, 88, 180, 60, "shop router", "routes, filters, NAT", "a") +
            card2(546, 88, 140, 60, "NorthLine", "the Internet", "s") +
            arr(178, 69, 266, 100, "s") + arr(178, 119, 266, 119, "s") + arr(178, 169, 266, 138, "s") + arr(454, 118, 542, 118, "a") +
            mid(104, 210, "devices plug in here", "", 11) + mid(360, 190, "one box, one failure domain", "r", 11),
        "Small sites merge the upper layers; the router becomes the part to protect", "a");

        DIAGRAMS["d89-series-parallel"] = diagram("A Backup Line Lifts the Weakest Link", 290, () =>
            card2(30, 78, 140, 56, "shop router", "99.9%", "b") + arr(174, 106, 216, 106, "s") + card2(220, 78, 140, 56, "switch", "99.9%", "b") +
            arr(364, 100, 436, 60, "s") + arr(364, 112, 436, 152, "s") +
            card2(440, 30, 160, 56, "NorthLine line", "99.5%", "a") + card2(440, 126, 160, 56, "mobile backup", "99%", "g") +
            mid(520, 107, "either one is enough", "", 11) + mid(653, 107, "pair: 99.995%", "g", 11) +
            mid(195, 160, "in series: need both", "", 11) +
            mid(360, 214, "0.999 × 0.999 × 0.99995 = 99.80%, about 18 hours down a year", "p", 12.5),
        "Without the backup: 99.30%, about 61 hours a year", "r");

        DIAGRAMS["d89-capacity"] = diagram("Without a Guest Limit the Busy Hour Does Not Fit", 250, () =>
            note(40, 22, "download in Mbps, two years ahead", "", "start", 11.5) +
            hbars(40, 36, 640, [["no limit", 94.4, "r", "94.4"], ["target 70%", 70, "s", "70"], ["guests capped", 63.2, "g", "63.2"]], { h: 24, gap: 14, max: 100, labelW: 130, textW: 60 }) +
            note(40, 172, "upload: 14.8 without a limit, 11.7 with it, target 14", "p", "start", 12),
        "Limit guests to 1 Mbps down and 0.1 up, or buy a bigger line", "g");

        DIAGRAMS["d89-percentile"] = diagram("One Sale Day Is Thrown Away With the Top 5%", 300, () =>
            plot(78, 40, 590, 150, {
                xmax: 1000, ymax: 250, xt: [0, [288, "288"], [432, "432"], [1000, "rank"]], yt: [0, 20, 206], xl: "samples, highest first (first 1,000 of 8,640)", yl: "Mbps",
                series: [[[[0, 206], [288, 206], [288, 20], [1000, 20]], "a"], [[[432, 0], [432, 230]], "r", "5 4"]],
                marks: [[140, 206, "sale day", "a"], [640, 20, "billed: 20 Mbps", "g", 0, -16], [432, 150, "cut: top 432 go", "r", 66, 0]],
            }), "288 high samples are fewer than 432, so the bill stays at 20 Mbps", "g");

        DIAGRAMS["d89-design"] = diagram("Two Switches Split the Failure Domain in Half", 330, () =>
            topo({
                nl: [210, 40, "NorthLine", "b", "main line", "cloud"],
                mob: [510, 40, "Mobile", "s", "backup, wan1", "cloud"],
                rt: [360, 112, "router", "a", "", "router"],
                a: [180, 184, "switch A", "b", "120 W", "switch"],
                b: [540, 184, "switch B", "g", "120 W", "switch"],
            }, [
                ["nl", "rt", "", "b"], ["mob", "rt", "", "s", { dash: true }], ["rt", "a", "", "b"], ["rt", "b", "", "g"],
            ]) + card(60, 226, 240, 34, "4 cameras, 1 AP, 3 tills", "b") + card(420, 226, 240, 34, "4 cameras, 1 AP, 3 tills", "g") +
            seg(180, 214, 180, 226, "b") + seg(540, 214, 540, 226, "g"),
        "One dead switch costs half, not all. Each switch draws 91.6 W of 120", "a");
    }

    /* ---- 90. Case Study: The Lantern Cycles Sale-Day Outage */
    {
        DIAGRAMS["d90-map"] = diagram("Four Faults in Four Different Places", 300, () =>
            topo({
                guest: [70, 50, "Guests", "r", "uploading", "host"],
                till: [70, 150, "Till", "b", "slow", "host"],
                shop: [215, 100, "Shop", "a", "", "router"],
                path: [370, 100, "New path", "r", "MTU 1400", "cloud"],
                lb: [515, 100, "Balancer", "a", "no checks", "firewall"],
                w1: [645, 30, "web1", "g", "", "server"],
                w3: [645, 100, "web3", "r", "dead", "server"],
                w4: [645, 180, "web4", "s", "not listed", "server"],
            }, [
                ["guest", "shop", "4", "r"],
                ["till", "shop", "", "b"],
                ["shop", "path", "", "a"],
                ["path", "lb", "3", "r"],
                ["lb", "w1", "", "g"],
                ["lb", "w3", "1", "r"],
                ["lb", "w4", "2", "s", { dash: true }],
            ]), "Numbers 1 to 4 are the faults: each sits on a different part of the path", "r");

        DIAGRAMS["d90-load"] = diagram("Removing the Dead Server Moves Its Load to the Others", 300, () =>
            note(30, 26, "Requests per second on each server. The limit is 250.", "") +
            hbars(30, 46, 660, [["web3 listed, dead", 200, "b", "200 each, 200 refused"], ["web3 removed", 300, "r", "300: too many"], ["web4 in its place", 200, "g", "200: fits"], ["limit of one", 250, "a", "250"]], { labelW: 150, textW: 150, max: 320, h: 26, gap: 18 }),
            "2 × 250 = 500 is less than 600: replace, do not only remove", "r");

        DIAGRAMS["d90-blackhole"] = diagram("Small Packets Pass, Full Ones Vanish Without a Word", 280, () =>
            seq([["Laptop", "b"], ["New path", "r"], ["Web server", "g"]], [
                [0, 2, "SYN, 60 bytes", "g"],
                [2, 0, "SYN-ACK", "g"],
                [0, 1, "1,500-byte packet", "r", { lost: true }],
                [0, 2, "145-byte tail", "g"],
                ["note", 0, "resends, resends ...", "r"],
            ], { x: 100, X: 620 }), "No 'Frag needed' comes back, so the sender never learns the limit", "r");

        DIAGRAMS["d90-uplink"] = diagram("One Shared Queue Against a Queue per Group", 250, () =>
            panel(14, 12, 336, 170, "BEFORE: ONE QUEUE", "r") + cells(["guest", "guest", "guest", "till"], 34, 70, 68, { hl: { 3: "r" } }) + note(34, 130, "the till waits its turn", "r") + note(34, 160, "ping about 190 ms", "r") +
            panel(370, 12, 336, 170, "AFTER: TWO CLASSES", "g") + note(390, 70, "shop, goes first", "g") + cells(["till"], 390, 80, 68, { hl: { 0: "g" } }) + note(390, 138, "guests", "") + cells(["guest", "guest", "guest"], 450, 120, 68) + note(390, 170, "ping about 22 ms", "g"),
            "Shape below the line rate, then decide who goes first", "g");

        DIAGRAMS["d90-redesign"] = diagram("The New Design Removes Each Single Point", 300, () =>
            topo({
                v: [80, 110, "Visitors", "b", "203.0.113.10", "cloud"],
                a: [260, 60, "Balancer A", "g", "health checks", "firewall"],
                b: [260, 170, "Balancer B", "s", "VRRP standby", "firewall"],
                w1: [470, 30, "web1", "g", "", "server"],
                w2: [470, 90, "web2", "g", "", "server"],
                w3: [470, 150, "web3", "g", "", "server"],
                w4: [470, 210, "web4", "g", "", "server"],
                db: [645, 120, "Database", "a", "still one", "server"],
            }, [
                ["v", "a", "", "g"], ["v", "b", "", "s", { dash: true }],
                ["a", "w1", "", "g"], ["a", "w2", "", "g"], ["a", "w3", "", "g"], ["a", "w4", "", "g"],
                ["w1", "db", "", "a"], ["w2", "db", "", "a"], ["w3", "db", "", "a"], ["w4", "db", "", "a"],
            ]), "Four servers carry 150 each, and 200 each when one of them dies", "g");
    }

    /* ---- 91. How to Approach Different Kinds of Networking Problems */
    {
        DIAGRAMS["d91-workflow"] = diagram("Seven Moves, With a Loop Back When the Check Fails", 250, () => {
            const top = [["1 Clarify", "who, what, since when", "b"], ["2 Baseline", "what is normal", "b"], ["3 Locate", "which layer", "a"], ["4 Test", "one theory", "a"]];
            const low = [["5 Fix", "one change", "p"], ["6 Verify", "user's own action", "g"], ["7 Write down", "cause and fix", "g"]];
            let s = top.map((c, i) => card2(14 + i * 178, 20, 154, 48, c[0], c[1], c[2])).join("");
            s += [0, 1, 2].map((i) => arr(170 + i * 178, 44, 188 + i * 178, 44, "a")).join("");
            s += arr(625, 70, 625, 122, "a");
            s += low.map((c, i) => card2(548 - i * 178, 126, 154, 48, c[0], c[1], c[2])).join("");
            s += arr(544, 150, 528, 150, "a") + arr(366, 150, 350, 150, "a");
            s += arr(447, 122, 447, 72, "r", "5 4") + note(437, 101, "check failed: locate again", "r", "end", 10.5);
            return s;
        }, "Change one thing at a time, so you know what helped", "g");

        DIAGRAMS["d91-tree"] = diagram("Six Questions Sort a Complaint Into Its Family", 336, () => {
            const rows = [
                ["Is nothing broken yet?", "design, drill, explain, read"],
                ["Do names fail?", "name resolution"],
                ["Does nothing connect?", "cannot connect, or blocked"],
                ["Only some users or devices?", "works for some"],
                ["Does it come and go?", "intermittent"],
                ["Is it slow, or failing under load?", "slow, or capacity"],
            ];
            return rows.map((r, i) => {
                const y = 10 + i * 45;
                return card(40, y, 250, 30, r[0], "b") + arr(294, y + 15, 396, y + 15, "g") + tag(344, y + 12, "yes", "g") + card(400, y, 280, 30, r[1], i ? "a" : "p") +
                    (i < 5 ? arr(165, y + 32, 165, y + 43, "s") + note(175, y + 42, "no", "", "start", 9.6) : "");
            }).join("");
        }, "Take the first yes, then test whether that family really fits", "a");

        DIAGRAMS["d91-ladder"] = diagram("The Words on the Screen Point to a Rung", 340, () => {
            const rows = [
                ["Application", "4xx, 5xx, cert error", "request, server, TLS", "g"],
                ["Port", "refused / timed out", "service or filter", "a"],
                ["Name", "could not resolve host", "DNS", "p"],
                ["Far address", "Net Unreachable, silence", "beyond the gateway", "a"],
                ["Gateway", "Host Unreachable (own)", "ARP, next hop", "b"],
                ["Address", "Network is unreachable", "address or route", "b"],
                ["Link", "NO-CARRIER", "cable or Wi-Fi", "s"],
            ];
            return rows.map((r, i) => {
                const y = 10 + i * 38;
                return card(60, y, 130, 32, r[0], r[3]) + card(210, y, 250, 32, r[1], "s") + arr(464, y + 16, 496, y + 16, "a") + note(506, y + 20, r[2], "", "start", 11.5);
            }).join("") + arr(34, 270, 34, 14, "a") + note(34, 280, "up", "a", "middle", 10.5);
        }, "An answer higher up proves the rungs beneath it on that path", "g");
    }

    /* ---- 92. Mental Models & Visualisation Guide */
    {
        DIAGRAMS["d92-which-sketch"] = diagram("Pick the Sketch From the Question", 330, () => {
            const rows = [["Where does it go?", "hop path", "b"], ["Which line wins?", "number line, lookup", "p"], ["Why slow?", "ladder, timeline, sawtooth, bucket", "a"], ["Who is allowed?", "table, rule ladder", "r"], ["Which way between networks?", "AS graph", "g"], ["Will it stay up?", "availability blocks", "g"]];
            return rows.map(([q, s, k], i) => { const y = 12 + i * 44; return card(40, y, 250, 34, q, "s") + arr(294, y + 17, 366, y + 17, k) + card(370, y, 310, 34, s, k); }).join("");
        }, "One question, one sketch, one invariant", "p");

        DIAGRAMS["d92-hop-sketch"] = diagram("On Each Link the MACs Are New and the Destination IP Is Not", 330, () =>
            topo({
                pc: [64, 40, "Laptop", "b", "TTL 64", "host"],
                r: [216, 40, "Shop", "a", "NAT here", "router"],
                isp: [360, 40, "ISP", "b", "", "router"],
                core: [500, 40, "Core", "b", "", "router"],
                web: [650, 40, "Web", "g", "TTL 61", "server"],
            }, [["pc", "r", "", "a", { arrow: true }], ["r", "isp", "", "a", { arrow: true }], ["isp", "core", "", "a", { arrow: true }], ["core", "web", "", "a", { arrow: true }]]) +
            table(28, 108, [["captured at", 130], ["MAC from → to", 150], ["source IP", 160], ["destination IP", 130], ["TTL", 94]], [
                ["laptop", "..53:37 → ..53:01", "192.168.10.37", "203.0.113.10", "64"],
                ["router WAN side", "..53:07 → ..53:a1", "198.51.100.7", "203.0.113.10", "63"],
                ["web server", "..53:b2 → ..53:10", "198.51.100.7", "203.0.113.10", "61"],
            ], { hl: { "0,1": "b", "1,1": "b", "2,1": "b", "1,2": "a", "0,3": "g", "1,3": "g", "2,3": "g" } }) +
            note(360, 230, "Blue: new on every link. Amber: changed by NAT. Green: never changed.", "", "middle", 11.5),
        "Draw both address pairs under every link", "a");

        DIAGRAMS["d92-line-and-lookup"] = diagram("Cut the Line, Then Take the Longest Match", 330, () => {
            const X = (n) => 40 + n * 2.5;
            let s = note(40, 24, "192.168.30.70/26: cuts every 64", "p", "start", 12);
            [[0, 64, "s"], [64, 128, "a"], [128, 192, "s"], [192, 256, "s"]].forEach(([a, b, k]) => { s += card(X(a), 34, X(b) - X(a) - 3, 32, a + " – " + (b - 1), k, 11.5); });
            s += arr(X(70), 96, X(70), 70, "a") + note(X(70), 110, ".70 → block .64, usable .65 – .126", "a", "start", 11.5);
            s += table(130, 130, [["route", 190], ["contains .10?", 130], ["length", 90]], [["203.0.113.0/28", "yes  ← wins", "/28"], ["203.0.113.0/24", "yes", "/24"], ["default", "yes", "/0"]], { hl: { 0: "g" }, title: "LOOKUP FOR 203.0.113.10" });
            return s;
        }, "A block starts on a multiple of its size; the longest prefix wins", "p");

        DIAGRAMS["d92-timeline-bucket"] = diagram("A Hole Holds the ACK, a Full Bucket Holds Every Packet", 330, () =>
            seq([["Sender", "b"], ["Receiver", "g"]], [
                [0, 1, "seq 1729:3177", "b"],
                [1, 0, "ack 3177", "g"],
                [0, 1, "seq 3177:4625", "r", { lost: true }],
                [0, 1, "seq 4625:6073", "b"],
                [1, 0, "ack 3177 again", "a"],
            ], { x: 90, X: 340 }) +
            panel(450, 12, 256, 250, "QUEUE AS A BUCKET", "a") +
            arr(578, 54, 578, 90, "b") + note(588, 74, "fast side in", "b", "start", 11) +
            box(508, 94, 140, 100, "s") + card(514, 120, 128, 68, "801,004 B", "a") +
            arr(578, 196, 578, 218, "g") + note(578, 234, "out at 20 Mbit/s", "g", "middle", 11.5) +
            note(578, 252, "wait 0.32 s", "r", "middle", 12),
        "ACK = next byte missing; wait = bytes × 8 ÷ rate", "a");

        DIAGRAMS["d92-graph-blocks"] = diagram("Arrows Show Who Pays, Blocks Show What Must Work", 340, () =>
            panel(14, 12, 312, 262, "AS GRAPH", "b") +
            card(30, 68, 118, 36, "NorthLine 64500", "b", 11) + card(192, 68, 118, 36, "SouthWave 64505", "b", 11) +
            seg(150, 86, 190, 86, "p", "5 4") + note(170, 62, "peers", "p", "middle", 11) +
            card(108, 190, 124, 36, "Quayside 64510", "a", 11) +
            arr(146, 188, 92, 108, "a") + arr(194, 188, 248, 108, "a") +
            note(170, 150, "pays both", "a", "middle", 11) + note(170, 250, "arrow: customer → provider", "", "middle", 11) +
            panel(340, 12, 366, 262, "AVAILABILITY BLOCKS", "g") +
            card(352, 118, 76, 40, "router", "b", 11) + arr(430, 138, 446, 138, "s") + card(448, 118, 76, 40, "switch", "b", 11) +
            card(566, 68, 126, 36, "line 99.5%", "g", 11) + card(566, 172, 126, 36, "backup 99%", "g", 11) +
            seg(526, 138, 546, 138, "s") + seg(546, 86, 546, 190, "s") + arr(546, 86, 562, 86, "s") + arr(546, 190, 562, 190, "s") +
            note(440, 180, "99.9% each", "", "middle", 11) +
            note(523, 240, "no backup 99.30% → with backup 99.80%", "g", "middle", 11.5),
        "A row needs every part; side by side needs one", "g");
    }

    /* ---- 93. Tips, Heuristics & Common Pitfalls */
    {
        DIAGRAMS["d93-test-claims"] = diagram("A Passing Test Covers Only Its Own Step", 300, () => {
            const rows = [["curl -si URL", "one request and its answer", "g"], ["openssl s_client -verify_hostname", "certificate and name", "p"], ["nc -zv host 443", "the port accepts connections", "b"], ["ping host", "small ICMP there and back", "a"]];
            return rows.map(([cmd, claim, k], i) => card(70, 14 + i * 56, 270, 40, cmd, k) + arr(344, 34 + i * 56, 396, 34 + i * 56, k) + card(400, 14 + i * 56, 250, 40, claim, k)).join("") +
                arr(40, 222, 40, 18, "s") + note(52, 232, "higher up", "");
        }, "A pass lower down says nothing about the steps above it", "a");

        DIAGRAMS["d93-mtu"] = diagram("The Same 1500 Bytes, Two Ways to Fill Them", 230, () =>
            note(18, 24, "ping -s 1472 (ICMP)", "a") + packet([["IPv4", "20 B", "b", 1.3], ["ICMP", "8 B", "p", 1], ["data", "1472 B", "a", 6]], 18, 32, 684) +
            note(18, 112, "full TCP segment, no options", "g") + packet([["IPv4", "20 B", "b", 1.3], ["TCP", "20 B", "p", 1.3], ["data (MSS)", "1460 B", "g", 6]], 18, 120, 684),
        "Headers come out of the 1500, so ping -s is not the packet size", "p");
    }

    /* ---- 94. Cheat Sheet, Templates & Where to Go Next */
    {
        DIAGRAMS["d94-round-trips"] = diagram("Fewer Set-up Trips Mean an Earlier First Byte", 250, () =>
            note(14, 20, "round trips before the first byte, at 104 ms each", "", "start", 11) +
            hbars(14, 36, 692, [
                ["TLS 1.2", 4, "r", "4 → 416 ms"],
                ["TLS 1.3", 3, "a", "3 → 312 ms"],
                ["QUIC, new", 2, "b", "2 → 208 ms"],
                ["connection reused", 1, "g", "1 → 104 ms"],
            ], { h: 24, gap: 12, max: 4, labelW: 140, textW: 110 }),
        "Count the trips first, then multiply by the round-trip time", "g");

        DIAGRAMS["d94-command-ladder"] = diagram("Each Question Has Its Own First Command", 340, () => {
            const rows = [
                ["Are packets what I think?", "tcpdump", "p"],
                ["Does TLS and HTTP work?", "curl -v, openssl", "b"],
                ["Does the port open?", "nc -zv, ss", "b"],
                ["Does the name resolve?", "dig", "b"],
                ["Can I reach the far address?", "ping, traceroute", "b"],
                ["Do I have address and route?", "ip -br addr, ip route", "b"],
                ["Is the link up?", "ip -br link", "a"],
            ];
            return rows.map(([q, c, k], i) => card(24, 14 + i * 38, 300, 32, q, k) + arr(328, 30 + i * 38, 386, 30 + i * 38, "s") + card(390, 14 + i * 38, 306, 32, c, "g")).join("");
        }, "Start at the bottom and stop at the first question answered with no", "a");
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
