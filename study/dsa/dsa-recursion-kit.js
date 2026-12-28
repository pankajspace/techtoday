/* ==========================================================================
   TechToday - Recursion animations on the DSA Course page
   recursion/recursion-viz.js was written for the Recursion Course, whose study
   script has a few drawing helpers that dsa-study.js does not have. This file
   supplies them and registers those animations with the DSA page.
   Load order: recursion/recursion-viz.js, this file, dsa-study.js.
   ========================================================================== */

(window.DSA_VIZ_PLUGINS = window.DSA_VIZ_PLUGINS || []).push((api) => {
    const { esc, svgHTML } = api;

    const edgeId = (e) => e.id || `${e.a}>${e.b}`;

    /* Where the line from box a towards box b leaves a's border. */
    const borderPt = (a, b, pad = 0) => {
        const ax = a.x + a.w / 2;
        const ay = a.y + a.h / 2;
        const dx = b.x + b.w / 2 - ax;
        const dy = b.y + b.h / 2 - ay;
        if (Math.abs(dx) * a.h >= Math.abs(dy) * a.w) {
            const sx = Math.sign(dx) || 1;
            return [ax + sx * (a.w / 2 + pad), ay + (dy * (a.w / 2 + pad)) / Math.abs(dx || 1)];
        }
        const sy = Math.sign(dy) || 1;
        return [ax + (dx * (a.h / 2 + pad)) / Math.abs(dy || 1), ay + sy * (a.h / 2 + pad)];
    };

    const linkHTML = (A, B, state = "e-idle", label = "", off = 0, dash = false) => {
        let [x1, y1] = borderPt(A, B, 2);
        let [x2, y2] = borderPt(B, A, 4);
        const len = Math.hypot(x2 - x1, y2 - y1) || 1;
        let ny = 0;
        if (off) {
            const nx = (-(y2 - y1) / len) * off;
            ny = ((x2 - x1) / len) * off;
            x1 += nx;
            x2 += nx;
            y1 += ny;
            y2 += ny;
        }
        const a = Math.atan2(y2 - y1, x2 - x1);
        const hx = x2 - 9 * Math.cos(a);
        const hy = y2 - 9 * Math.sin(a);
        const wing = 5;
        const da = dash ? ' stroke-dasharray="6 5"' : "";
        let s =
            `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${state}"${da}/>` +
            `<path d="M${(hx - wing * Math.sin(a)).toFixed(1)} ${(hy + wing * Math.cos(a)).toFixed(1)} ` +
            `L${x2.toFixed(1)} ${y2.toFixed(1)} L${(hx + wing * Math.sin(a)).toFixed(1)} ${(hy - wing * Math.cos(a)).toFixed(1)}" class="${state}"/>`;
        if (label) {
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;
            const flat = Math.abs(x2 - x1) >= Math.abs(y2 - y1);
            // A line pushed below its twin carries its label underneath, so paired labels never collide.
            const below = ny > 0 && flat;
            s += flat
                ? capHTML(mx, below ? my + 15 : my - 7, label)
                : capHTML(mx + 8, my + 4, label, "start");
        }
        return s;
    };

    const classHTML = (n, state = "n-idle", sub = "", label = n.label) => {
        const { x, y, w, h } = n;
        const ghost = state === "n-ghost";
        const cls = ghost ? "n-idle" : state;
        const dash = n.iface || ghost ? ' stroke-dasharray="6 4"' : "";
        const dark = !ghost && state !== "n-idle" ? " n-label-dark" : "";
        let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="${cls}" stroke-width="2"${dash}/>`;
        if (n.iface) {
            s += `<text x="${x + w / 2}" y="${y + 13}" class="n-label${dark}" style="font-size:10px">\u00abinterface\u00bb</text>`;
            s += `<text x="${x + w / 2}" y="${y + h / 2 + 7}" class="n-label${dark}">${esc(label)}</text>`;
        } else if (ghost) {
            s += `<text x="${x + w / 2}" y="${y + h / 2 + 4}" class="n-sub">${esc(label)}</text>`;
        } else {
            s += `<text x="${x + w / 2}" y="${y + h / 2}" class="n-label${dark}">${esc(label)}</text>`;
        }
        if (sub) s += `<text x="${x + w / 2}" y="${y + h + 15}" class="n-sub">${esc(sub)}</text>`;
        return s;
    };

    const headlineHTML = (x, y, text, anchor = "middle") =>
        `<text x="${x}" y="${y}" class="vz-text" style="text-anchor:${anchor}">${esc(text)}</text>`;

    const scene = (W, H, nodes, edges, st = {}) => {
        const ns = st.n || {};
        const es = st.e || {};
        const shown = (id) => (ns[id] ?? nodes[id].state ?? "n-idle") !== "hide";
        let s = "";
        edges.forEach((e) => {
            const key = edgeId(e);
            const state = es[key] ?? e.state ?? "e-idle";
            if (state === "hide" || !shown(e.a) || !shown(e.b)) return;
            const label = st.elabel?.[key] ?? e.label ?? "";
            s += linkHTML(nodes[e.a], nodes[e.b], state, label, e.off || 0, e.dash);
        });
        Object.entries(nodes).forEach(([id, n]) => {
            const state = ns[id] ?? n.state ?? "n-idle";
            if (state === "hide") return;
            s += classHTML(n, state, st.sub?.[id] ?? n.sub ?? "", st.label?.[id] ?? n.label);
        });
        (st.caps || []).forEach(([x, y, text, anchor]) => (s += headlineHTML(x, y, text, anchor)));
        return svgHTML(W, H, s);
    };

    const chipHTML = (item) => {
        const it = typeof item === "string" ? { t: item } : item;
        return `<span class="chip${it.c ? ` ${it.c}` : ""}">${esc(it.t)}</span>`;
    };
    /* here a row takes a list of chips; the helper of the same name in dsa-study.js takes finished HTML */
    const rowHTML = (label, items) =>
        `<div class="vrow"><span class="vrow-label">${esc(label)}</span><div class="chips">${items.map(chipHTML).join("")}</div></div>`;

    (window.COURSE_VIZ_PLUGINS || []).forEach((register) => register({ ...api, scene, rowHTML }));
});
