/* ==========================================================================
   Forward Deployed Engineer Course - whiteboard SVG diagrams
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

    /* ---- course helpers */
    /* Opaque patch, so that a line behind a label does not cross its letters; solid() is a pill on such a patch */
    const patch = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${C.bg}"/>`;
    const solid = (x, y, w, h, label, k = "b", size = 9.8) => patch(x, y, w, h) + pill(x, y, w, h, label, k, size);
    /* Numbered circle for steps */
    const dot = (x, y, n, k = "a") => `<circle cx="${x}" cy="${y}" r="9.5" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.5"/>` + txt(x, y + 3.6, n, P[k][0], 10);
    /* A small cross: this message or process ends here */
    const cross = (x, y, k = "r") => seg(x - 6, y - 6, x + 6, y + 6, k, "", 2.4) + seg(x - 6, y + 6, x + 6, y - 6, k, "", 2.4);

    /* Vertical lanes for exchanges, list = [[x, name, colour], ...]: names on top, dashed life lines down to y2 */
    const lanes = (list, y2) => list.map(([x, name, k = "b"]) => pill(x - 66, 12, 132, 28, name, k) + seg(x, 42, x, y2, "s", "3 5", 1)).join("");
    /* Message between two lanes with its label above the line */
    const msg = (x1, x2, y, label, k = "b", dash = "") =>
        arr(x1 + (x2 > x1 ? 3 : -3), y, x2 + (x2 > x1 ? -5 : 5), y, k, dash) + patch((x1 + x2) / 2 - label.length * 3.1 - 6, y - 16, label.length * 6.2 + 12, 13) + mid((x1 + x2) / 2, y - 6, label, k, 10.2);

    /* Horizontal bar on a scale: from/to in units, x0 = pixel of 0, f = pixels per unit */
    const bar = (x0, f, from, to, y, label = "", k = "b", h = 26, size = 10.4) => {
        const x = x0 + from * f, w = (to - from) * f;
        return box(+x.toFixed(1), y, +w.toFixed(1), h, k, 4, 1.4) + (label ? txt(+(x + w / 2).toFixed(1), y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size) : "");
    };
    const axis = (x0, f, y, ticks, unit = "") => seg(x0, y, x0 + ticks[ticks.length - 1] * f, y, "s", "", 1) +
        ticks.map((t) => seg(x0 + t * f, y - 3, x0 + t * f, y + 3, "s", "", 1) + mid(x0 + t * f, y + 16, t + (t && unit ? (unit === "%" ? "" : " ") + unit : ""), "", 9.4)).join("");

    /* Stacked bands, first one on top. list = [[label, note, colour], ...]: label on the left, note on the right */
    const layers = (x, y, w, list, h = 34, gap = 6) => list.map(([label, sub = "", k = "b"], i) => {
        const top = y + i * (h + gap);
        return box(x, top, w, h, k) + (sub ? note(x + 14, top + h / 2 + 4, label, "w", "start", 11.2) + note(x + w - 14, top + h / 2 + 4, sub, k, "end", 9.8) : txt(x + w / 2, top + h / 2 + 4, label, C.text, 11.2));
    }).join("");
    /* Tree of cards. nodes: { id: [centreX, topY, label, colour, sub] }, edges: [[parent, child, colour, label, dash]] */
    const tree = (nodes, edges, w = 118, h = 36) => edges.map(([a, b, k = "s", label = "", dash = ""]) => {
        const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
        const mx = (x1 + x2) / 2, my = (y1 + h + y2) / 2, half = String(label).length * 3.1 + 4;
        return arr(x1, y1 + h + 1, x2, y2 - 4, k, dash) + (label ? patch(mx - half, my - 7, half * 2, 14) + mid(mx, my + 4, label, k, 10) : "");
    }).join("") + Object.values(nodes).map(([x, y, label, k = "b", sub = ""]) => (sub ? card2(x - w / 2, y, w, h, label, sub, k) : card(x - w / 2, y, w, h, label, k, 11))).join("");

    /* ==== Diagrams: DIAGRAMS["key"] = diagram(title, height, draw, takeaway, colour) */
    const DIAGRAMS = {};

    /* ==== Topic 1 */
    {
DIAGRAMS["fd01-origin"] = diagram("A Dev Spreads One Capability, a Delta Stacks Many on One Customer", 270, () => {
    let s = panel(14, 12, 338, 198, "DEV: ONE CAPABILITY", "p") + panel(368, 12, 338, 198, "DELTA: ONE CUSTOMER", "a");
    s += card2(32, 92, 116, 48, "Approval step", "one feature", "p");
    [["Customer A", 52], ["Customer B", 102], ["Customer C", 152]].forEach(([n, y]) => { s += card(230, y, 104, 34, n, "b") + arr(150, 116, 226, y + 17, "p"); });
    [["WorkTrack link", 52], ["Permissions", 102], ["Approval step", 152]].forEach(([n, y]) => { s += card(388, y, 122, 34, n, "a") + arr(512, y + 17, 564, 116, "a"); });
    return s + card2(568, 92, 122, 48, "Tarn Valley", "Water", "b");
}, "The same approval step is one of a Dev's products and one of a Delta's parts", "a");

DIAGRAMS["fd01-gap"] = diagram("The Gravel Road Becomes a Paved Road Only After a Second Look", 270, () => {
    let s = card2(14, 74, 150, 50, "Gap at Tarn Valley", "WorkTrack link", "r");
    s += card2(212, 74, 140, 50, "Gravel road", "built on site", "a");
    s += card2(400, 74, 140, 50, "Others need it?", "compare sites", "p");
    s += card2(572, 14, 134, 50, "Paved road", "in the product", "g");
    s += card2(572, 150, 134, 50, "Stays local", "one customer", "s");
    s += arr(166, 99, 208, 99, "a") + arr(354, 99, 396, 99, "a");
    s += arr(542, 84, 568, 46, "g") + arr(542, 114, 568, 162, "s");
    s += mid(538, 50, "yes", "g") + mid(538, 158, "no", "");
    return s + mid(282, 148, "simplest path that works", "a", 10.4) + mid(470, 148, "several FDEs decide", "p", 10.4);
}, "Field code is not product code: someone has to decide what generalises", "a");

DIAGRAMS["fd01-skills"] = diagram("Code in Production Comes First, Handover Is Named Least", 318, () => {
    const x0 = 214, f = 28;
    let s = "";
    [["Ship to production", 16, "g"], ["LLM or agent work", 16, "g"], ["Writing code", 14, "b"], ["Discovery (about)", 13, "b"], ["Integration", 11, "b"], ["Security, compliance", 11, "b"], ["Evals", 10, "p"], ["Scoping, success criteria", 10, "p"], ["Handover", 5, "a"]].forEach(([name, n, k], i) => {
        const y = 14 + i * 26;
        s += note(x0 - 10, y + 14, name, "w", "end", 10.6) + bar(x0, f, 0, n, y, `${n}`, k, 20);
    });
    return s + note(676, 244, "of 16", "", "start", 10);
}, "16 hand-picked postings, read 30 December 2026: a guide, not a survey", "a");

DIAGRAMS["fd01-neighbours"] = diagram("Two Questions Separate Most of the Neighbouring Roles", 300, () => tree({
    q: [360, 12, "Writes live code?", "p", "the first question"],
    y: [180, 98, "For whom?", "p"],
    n: [540, 98, "Carries a sales quota?", "p"],
    dev: [84, 190, "Product engineer", "b", "many customers"],
    fde: [272, 190, "FDE", "g", "one customer"],
    se: [452, 190, "Sales engineer", "a", "wins the deal"],
    adv: [630, 190, "Architect, lead", "s", "advises, steers"],
}, [["q", "y", "g", "yes"], ["q", "n", "s", "no"], ["y", "dev", "b", "many"], ["y", "fde", "g", "one"], ["n", "se", "a", "yes"], ["n", "adv", "s", "no"]], 160, 46), "A rough guide: titles differ between companies, so ask about the duties", "a");

DIAGRAMS["fd01-team"] = diagram("Kestrel Sends Two People, the Utility Must Supply Four", 300, () => {
    let s = panel(14, 12, 220, 228, "KESTREL", "p") + panel(300, 12, 406, 228, "TARN VALLEY WATER", "b");
    s += card2(34, 70, 180, 50, "You", "FDE: the build", "a") + card2(34, 160, 180, 50, "Dana Okoye", "strategist: people", "p");
    s += card2(318, 66, 180, 50, "Ines Carvalho", "Fault Desk lead", "g") + card2(510, 66, 180, 50, "Tom Reiner", "sponsor", "b");
    s += card2(318, 162, 180, 50, "Priya Nair", "IT security", "b") + card2(510, 162, 180, 50, "Lukas Brandt", "owns it after week 12", "g");
    s += seg(124, 124, 124, 156, "a") + seg(238, 126, 296, 126, "a") + arr(266, 126, 296, 126, "a") + arr(266, 126, 238, 126, "a");
    return s + mid(267, 118, "works with", "a", 10);
}, "Without a user, a sponsor, a security lead and a future owner, the pair is stuck", "a");

DIAGRAMS["fd01-forks"] = diagram("Three Forks Mean Three Fixes, One Core Means One", 280, () => {
    let s = panel(14, 12, 338, 208, "FORKS: A COPY EACH", "r") + panel(368, 12, 338, 208, "SHARED CORE", "g");
    ["Water utility", "Heating company", "Third customer"].forEach((n, i) => {
        const y = 56 + i * 52;
        s += card2(32, y, 150, 44, n, "own copy", "r") + pill(236, y + 10, 92, 24, "fix " + (i + 1), "r", 11) + arr(184, y + 22, 232, y + 22, "r");
        s += card(580, y, 112, 40, ["settings A", "settings B", "settings C"][i], "s", 11) + arr(578, y + 20, 524, 129, "g");
    });
    return s + card2(386, 104, 134, 50, "Core", "fix once", "g");
}, "One bug in the approval step: three repairs on the left, one on the right", "a");
    }

    /* ==== Topic 2 */
    {
DIAGRAMS["fd02-stages"] = diagram("Every Stage Hands Something to the Next", 290, () => {
    const top = [["1 Qualify", "a decision"], ["2 Discover", "baseline: 6 min"], ["3 Scope", "signed bar"], ["4 Demo", "feedback"]];
    const low = [["8 Hand over", "Lukas owns it"], ["7 Go live", "4 districts"], ["6 Deploy", "security OK"], ["5 Build", "eval score"]];
    let s = "";
    top.forEach(([a, b], i) => { s += card2(30 + i * 176, 30, 132, 50, a, b, i === 0 ? "s" : "b"); });
    low.forEach(([a, b], i) => { s += card2(30 + i * 176, 128, 132, 50, a, b, i === 0 ? "g" : "b"); });
    for (let i = 0; i < 3; i++) s += arr(164 + i * 176, 55, 202 + i * 176, 55, "a");
    s += arr(624, 82, 624, 124, "a");
    for (let i = 0; i < 3; i++) s += arr(556 - i * 176, 153, 518 - i * 176, 153, "a");
    s += card(294, 196, 132, 36, "9 Product", "p");
    s += curve("M96 182 L96 214 L290 214", "p", "5 4") + note(104, 208, "what the field teaches", "p");
    return s + curve("M430 214 L706 214 L706 16 L96 16 L96 27", "p", "5 4") + note(440, 208, "a better start next time", "p");
}, "Each arrow carries a thing someone can accept. No thing, no next stage", "a");

DIAGRAMS["fd02-lifecycles"] = diagram("Published Lifecycles Cut the Same Work Differently", 288, () => {
    const row = (y, name, list) => {
        let s = note(14, y + 22, name, "w", "start", 10.4);
        const w = 570 / list.length;
        list.forEach(([label, k], i) => { s += card(132 + i * w, y, w - 8, 36, label, k, 10.4); });
        return s;
    };
    let s = row(22, "Anthropic", [["prioritise", "s"], ["discover", "b"], ["build, prove", "a"], ["go live", "g"], ["sustain", "p"]]);
    s += row(68, "OpenAI page", [["discover", "b"], ["prototype", "a"], ["validate", "p"], ["go live", "g"], ["scale", "p"]]);
    s += row(114, "OpenAI 2025", [["early scoping", "b"], ["validation (evals)", "p"], ["delivery (build)", "a"]]);
    s += row(160, "This course", [["qualify to scope", "b"], ["demo, build, eval", "a"], ["deploy, go live", "g"], ["hand over, feed", "p"]]);
    return s + note(132, 220, "Colour: blue understand, amber build, purple prove or grow, green live", "");
}, "Names and order differ. Find, try on real data, measure, run, leave an owner", "p");

DIAGRAMS["fd02-calendar"] = diagram("Building Is Only Half of the Twelve Weeks", 300, () => {
    const x0 = 190, f = 40; /* 40 pixels per week */
    const rows = [["discover, scope, demo", 0, 2, "b", "2 weeks"], ["build and evals", 2, 8, "a", "6 weeks"], ["review and deploy", 8, 10, "p", "2 weeks"], ["go live: North", 10, 11, "g", "week 11"], ["all 4, hand over", 11, 12, "g", "week 12"]];
    let s = "";
    rows.forEach(([name, from, to, k, label], i) => {
        const y = 22 + i * 36;
        s += note(14, y + 18, name, "w", "start", 10.6) + bar(x0, f, from, to, y, to - from > 1 ? label : "", k, 26);
        if (to - from === 1) s += note(x0 + from * f - 8, y + 17, label, k, "end", 10);
    });
    return s + axis(x0, f, 210, [0, 2, 4, 6, 8, 10, 12]) + mid(x0 + 6 * f, 240, "weeks passed", "");
}, "6 of 12 weeks build. The other 6 understand, secure, roll out and hand over", "a");

DIAGRAMS["fd02-gate"] = diagram("A Gate Checks Every Line, Not the Average", 288, () => {
    const q = [["190 of 200?", "golden set"], ["8 of 8 P1?", "no missed danger"], ["Security OK?", "Priya signs"], ["Owner named?", "Lukas"]];
    let s = "";
    q.forEach(([a, b], i) => {
        const x = 20 + i * 140;
        s += card2(x, 46, 112, 50, a, b, "p");
        if (i < 3) s += arr(x + 114, 71, x + 136, 71, "g") + mid(x + 126, 62, "yes", "g", 9.4);
        s += arr(x + 56, 98, x + 56, 160, "r") + mid(x + 70, 132, "no", "r", 9.8);
    });
    s += arr(554, 71, 594, 71, "g") + mid(573, 62, "yes", "g", 9.4) + card2(598, 46, 102, 50, "GO", "Tom signs", "g");
    return s + card2(20, 164, 532, 46, "NO-GO", "name the failing line, fix it, run the whole set again", "r");
}, "96.5% overall with one P1 missed is still a no", "r");

DIAGRAMS["fd02-stall"] = diagram("Waiting in the Queue Moves Go-Live Two Weeks", 300, () => {
    const x0 = 122, f = 40;
    let s = note(14, 30, "Ask late", "r", "start", 11.5);
    s += bar(x0, f, 0, 2, 40, "discovery", "b", 24) + bar(x0, f, 2, 4, 40, "wait", "r", 24) + bar(x0, f, 4, 10, 40, "build", "a", 24);
    s += bar(x0, f, 10, 12, 40, "review", "p", 24) + bar(x0, f, 12, 13, 40, "live", "g", 24) + bar(x0, f, 13, 14, 40, "all", "g", 24);
    s += note(14, 104, "Ask day one", "g", "start", 11.5);
    s += bar(x0, f, 0, 2, 114, "discovery", "b", 24) + bar(x0, f, 0, 2, 142, "access wait", "s", 24) + bar(x0, f, 2, 8, 114, "build", "a", 24);
    s += bar(x0, f, 8, 10, 114, "review", "p", 24) + bar(x0, f, 10, 11, 114, "live", "g", 24) + bar(x0, f, 11, 12, 114, "all", "g", 24);
    s += axis(x0, f, 196, [0, 2, 4, 6, 8, 10, 12, 14]) + mid(x0 + 6 * f, 228, "weeks passed (the 2-week wait is an illustration)", "");
    return s + seg(x0 + 12 * f, 68, x0 + 12 * f, 196, "r", "4 4") + note(x0 + 12 * f + 8, 96, "pilot ends", "r");
}, "Same work, same wait: go-live in week 13 instead of week 11", "r");

DIAGRAMS["fd02-feed"] = diagram("What Production Teaches Goes Two Ways", 290, () => {
    let s = card2(20, 86, 140, 50, "Draft edited", "P3 changed to P2", "b");
    s += arr(164, 111, 204, 111, "a") + card2(208, 86, 140, 50, "Sort it", "with Ines", "p");
    s += arr(352, 100, 434, 58, "g") + mid(366, 62, "this customer", "g", 10);
    s += arr(352, 122, 434, 170, "p") + mid(366, 176, "many customers", "p", 10);
    s += card2(438, 26, 190, 50, "Eval case and fix", "Tarn Valley Water", "g") + card2(438, 150, 190, 50, "Product request", "Kestrel platform", "p");
    s += curve("M533 24 L533 14 L90 14 L90 82", "g", "5 4") + note(186, 34, "better drafts next week", "g");
    return s + note(20, 224, "An edit may also be a preference or noise: sorting decides.", "");
}, "A correction is data. Somebody must decide where it goes", "g");
    }

    /* ==== Topic 3 */
    {
DIAGRAMS["fd03-request"] = diagram("The Requested Chatbot Reaches Only 60 of 360 Seconds", 232, () => {
    const x0 = 30, f = 1.8; /* pixels per second */
    let s = "";
    [["take", 60, "s"], ["find asset", 100, "a"], ["history", 90, "a"], ["procedure", 60, "p"], ["", 20, "s"], ["", 30, "s"]].reduce((t, [n, d, k]) => {
        s += bar(x0, f, t, t + d, 66, n ? `${n} ${d} s` : `${d} s`, k, 34);
        return t + d;
    }, 0);
    s += note(x0, 54, "one typical report, 6 minutes") + mid(x0 + 330 * f, 54, "priority 20 · write 30", "");
    s += seg(x0 + 250 * f, 108, x0 + 310 * f, 108, "p") + mid(x0 + 280 * f, 124, "the chatbot reaches this", "p");
    s += seg(x0 + 60 * f, 140, x0 + 250 * f, 140, "a") + mid(x0 + 155 * f, 156, "looking things up: 250 s", "a");
    return s + axis(x0, f, 166, [0, 60, 160, 250, 310, 360], "s");
}, "A perfect procedure chatbot leaves 300 of the 360 seconds as they are", "p");

DIAGRAMS["fd03-decision"] = diagram("A Requirement Names Who Decides, From What, and What Follows", 276, () => {
    let s = card2(14, 40, 150, 48, "User type", "a dispatcher", "b") + card2(14, 122, 150, 48, "Interface", "draft beside report", "b");
    s += panel(208, 26, 190, 176, "DECISION INPUTS", "b");
    [["report text", 80], ["asset history", 116], ["procedure", 152]].forEach(([n, y]) => { s += card(224, y - 8, 158, 30, n, "b"); });
    s += card2(442, 81, 110, 48, "Decision", "P1 to P4", "a") + card2(590, 81, 116, 48, "Action", "approve or edit", "g");
    s += arr(168, 64, 204, 84, "b") + arr(168, 146, 204, 130, "b") + arr(402, 105, 438, 105, "a") + arr(556, 105, 586, 105, "g");
    return s + mid(360, 220, "[user type] [interface] [decision] [decision inputs] [action]", "");
}, "No screen layout or model is named, so both are still yours to choose", "b");

DIAGRAMS["fd03-map"] = diagram("One Report Crosses Three Places Before Anyone Decides", 270, () => {
    const col = (i) => 14 + i * 117;
    let s = "";
    [["Take report", "60 s", "s"], ["Find asset", "100 s", "a"], ["Read history", "90 s", "a"], ["Find procedure", "60 s", "a"], ["Set priority", "20 s", "p"], ["Write order", "30 s", "s"]].forEach(([n, t, k], i) => {
        s += card2(col(i), 46, 107, 48, n, t, k);
        if (i) s += arr(col(i) - 9, 70, col(i) - 1, 70, "s");
    });
    s += card2(col(0), 148, 107, 48, "Intake", "phone, web, alarm", "b");
    s += card2(col(1) + 10, 148, 204, 48, "WorkTrack", "assets and past work orders", "b");
    s += card2(col(3), 148, 107, 48, "Procedures", "640 documents", "b");
    s += card2(col(5), 148, 107, 48, "WorkTrack", "new work order", "b");
    [0, 1, 2, 3, 5].forEach((i) => { s += arr(col(i) + 53, 96, col(i) + 53, 144, "b", "5 4"); });
    return s + mid(col(4) + 53, 172, "in your head", "p");
}, "Looking up in separate places takes 250 s; the judgement takes 20 s", "a");

DIAGRAMS["fd03-show"] = diagram("A Wrong Draft Teaches More Than a Blank Question", 262, () => {
    let s = panel(14, 16, 338, 188, "ASK FOR THE RULES", "r") + panel(368, 16, 338, 188, "SHOW A JUDGED CASE", "g");
    s += card(34, 58, 298, 34, "“What are your rules for P1?”", "s") + arr(183, 96, 183, 122, "r") + card2(34, 126, 298, 48, "“You just know.”", "no new rule to test", "r");
    s += card(388, 58, 298, 34, "FR-48213, proposed P2", "b") + arr(537, 96, 537, 122, "g") + card2(388, 126, 298, 48, "“No: P1. The road is breaking up.”", "a rule and a test case", "g");
    return s + mid(183, 194, "comes out thin", "r") + mid(537, 194, "comes out specific", "g");
}, "Sam can explain why an answer is wrong more easily than he can list his rules", "g");

DIAGRAMS["fd03-risks"] = diagram("Each Risk Has Its Own Cheap Test", 268, () => {
    let s = "";
    [["VALUE", "Will Sam use it?", "sit beside him with a mock draft", 14, 16, "b"],
        ["USABILITY", "Usable mid-call?", "a dispatcher edits a draft, timed", 368, 16, "p"],
        ["FEASIBILITY", "Find the asset?", "match past addresses in WorkTrack", 14, 116, "a"],
        ["VIABILITY", "Allowed here?", "EU data and security, with Priya", 368, 116, "g"]].forEach(([t, q, test, x, y, k]) => {
        s += panel(x, y, 338, 90, t, k) + note(x + 14, y + 52, q, "w", "start", 12) + note(x + 14, y + 72, "test: " + test, k, "start", 10);
    });
    return s;
}, "Test each while a change still costs a sketch, not a month of building", "a");

DIAGRAMS["fd03-note"] = diagram("The Empty Parts of the Draft Are the Next Session's Agenda", 318, () => {
    let s = note(14, 30, "Requirement document, day 3") + note(466, 30, "Next session asks");
    [["Business problem", "filled", "g"], ["Current workflow", "filled", "g"], ["Proposed scope", "open", "a"], ["Guardrails, human review", "open", "a"],
        ["Evaluation and success", "open", "a"], ["Security and governance", "open", "a"], ["Roles, risks, timeline", "filled", "g"]].forEach(([n, state, k], i) => {
        const y = 40 + i * 31;
        s += card(14, y, 250, 26, n, k) + pill(276, y + 2, 66, 22, state, k);
    });
    [["What stays with people?", 102], ["Who reviews a P1?", 133], ["What counts as correct?", 164], ["What must Priya see?", 195]].forEach(([q, y]) => {
        s += arr(348, y + 13, 462, y + 13, "a", "5 4") + card(466, y, 240, 26, q, "a");
    });
    return s;
}, "Start the document on day one and let its gaps choose your questions", "a");
    }

    /* ==== Topic 4 */
    {
DIAGRAMS["fd04-lists"] = diagram("Every Wish Lands on Exactly One List", 300, () => {
    let s = panel(14, 14, 222, 228, "IN", "g") + panel(249, 14, 222, 228, "LATER", "a") + panel(484, 14, 222, 228, "OUT", "r");
    [["Propose P1 to P4", "with its sources"], ["Draft a work order", "dispatcher approves"]].forEach(([a, b], i) => { s += card2(28, 66 + i * 62, 194, 48, a, b, "g"); });
    [["Predict bursts", "another decision"], ["Plan crew routes", "another decision"]].forEach(([a, b], i) => { s += card2(263, 66 + i * 62, 194, 48, a, b, "a"); });
    [["Dispatch a crew", "a person decides"], ["Reply to the public", "not desk triage"]].forEach(([a, b], i) => { s += card2(498, 66 + i * 62, 194, 48, a, b, "r"); });
    return s + mid(125, 214, "serves this pilot", "g") + mid(360, 214, "good, not now", "a") + mid(595, 214, "we will not build it", "r");
}, "A wish on no list will be argued about later. Write the reason beside each one", "a");

DIAGRAMS["fd04-criteria"] = diagram("A Target Means Something Only Beside Its Baseline", 292, () => {
    const x0 = 190;
    let s = note(20, 30, "Median triage time per report", "w", "start", 11.5);
    s += note(x0 - 10, 58, "today", "", "end") + bar(x0, 70, 0, 6, 42, "6 min", "s", 24);
    s += note(x0 - 10, 90, "target", "", "end") + bar(x0, 70, 0, 2, 74, "2 min", "g", 24);
    s += note(20, 136, "Reports given the wrong priority, per week", "w", "start", 11.5);
    s += note(x0 - 10, 164, "today 9%", "", "end") + bar(x0, 2.45, 0, 171, 148, "171 reports", "s", 24);
    s += note(x0 - 10, 196, "target 3%", "", "end") + bar(x0, 2.45, 0, 57, 180, "57 or fewer", "g", 24);
    return s + mid(360, 226, "1,900 reports a week; 4 min saved on each is about 127 hours (from medians)", "");
}, "\"Faster\" cannot fail. \"6 minutes to 2\" can, so it can be agreed", "g");

DIAGRAMS["fd04-slo"] = diagram("99.5% Leaves 38 Missed Reports in 28 Days", 268, () => {
    let s = card2(20, 20, 200, 48, "7,600 reports", "28 days × 1,900 a week", "b");
    s += arr(222, 44, 276, 44, "p") + card2(280, 20, 160, 48, "0.5% may miss", "the error budget", "p");
    s += arr(442, 44, 496, 44, "a") + card2(500, 20, 200, 48, "38 reports", "slow or failed", "a");
    const x0 = 150, f = 1.9;
    s += note(x0 - 10, 118, "budget", "", "end") + bar(x0, f, 0, 38, 100, "38", "a", 28);
    s += note(x0 - 10, 164, "one storm hour", "", "end") + bar(x0, f, 0, 240, 146, "240 reports", "r", 28);
    return s + mid(360, 204, "if every proposal in that hour is slow or failed, the budget is spent more than six times", "r");
}, "Ask what the desk does in a storm before you sign a number", "a");

DIAGRAMS["fd04-depend"] = diagram("Each Need Has an Owner and a Latest Date", 300, () => {
    const x0 = 250, f = 36; /* 36 px per week */
    let s = "";
    [["50 de-identified reports", "Priya Nair", 0, 1, "first demo"], ["Read replica", "Lukas Brandt", 0, 2, "by week 2"], ["640 procedures", "Ines Carvalho", 0, 2, "by week 2"], ["AWS account access", "Priya Nair", 0, 8, "before week 9"]].forEach(([need, who, a, b, label], i) => {
        const y = 24 + i * 42;
        s += note(20, y + 12, need, "w", "start", 11) + note(20, y + 27, who, "", "start");
        s += box(x0 + a * f, y + 4, (b - a) * f, 24, i === 1 ? "r" : "a") + note(x0 + b * f + 10, y + 20, label, i === 1 ? "r" : "a");
    });
    s += axis(x0, f, 200, [0, 2, 4, 6, 8, 10, 12]);
    return s + mid(466, 236, "weeks of the pilot; build runs from week 3 to week 8", "");
}, "The build starts in week 3, so a late read replica moves every later date", "r");

DIAGRAMS["fd04-document"] = diagram("Three Published Outlines Leave the Same Gaps", 312, () => {
    let s = "";
    [[14, "PALANTIR", ["decisions", "counterparts", "requirements", "outcomes, measures"]], [249, "ANTHROPIC", ["problem, impact", "proposed scope", "success criteria", "roles, risks, time"]], [484, "SVPG, 10 QUESTIONS", ["what problem", "for whom", "how to measure", "go or no-go"]]].forEach(([x, name, rows]) => {
        s += panel(x, 14, 222, 180, name, "b");
        rows.forEach((r, i) => { s += card(x + 14, 58 + i * 32, 194, 26, r, "b", 10.4); });
    });
    s += note(20, 220, "Headings in none of the three, added by this course:", "w", "start", 11);
    ["out list", "assumptions", "change rule"].forEach((r, i) => { s += card(20 + i * 232, 228, 210, 28, r, "a", 11); });
    return s;
}, "Borrow their headings, then write down what is out, assumed and changeable", "b");

DIAGRAMS["fd04-change"] = diagram("A New Request Has Four Possible Answers", 328, () => {
    return tree({
        a: [250, 16, "Breaks a rule?", "p"],
        n: [90, 90, "No", "r", "give the reason"],
        b: [410, 90, "Serves a criterion?", "p"],
        l: [260, 166, "Later list", "a", "write it down"],
        c: [560, 166, "Fits the time?", "p"],
        i: [460, 224, "In", "g", "log who said so"],
        t: [640, 224, "Trade", "a", "owner decides"],
    }, [["a", "n", "r", "yes"], ["a", "b", "b", "no"], ["b", "l", "a", "no"], ["b", "c", "b", "yes"], ["c", "i", "g", "yes"], ["c", "t", "a", "no"]], 144, 44);
}, "Every answer, also a no, ends as one dated line in the change log", "a");
    }

    /* ==== Topic 5 */
    {
DIAGRAMS["fd05-real"] = diagram("A Real Report Asks Questions an Invented One Never Does", 262, () => {
    let s = panel(16, 14, 336, 188, "INVENTED BY YOU", "s") + panel(368, 14, 336, 188, "FROM THE DESK: FR-48213", "a");
    s += note(34, 74, "\"Burst main at MAIN-N-0417,", "w", "start", 11) + note(34, 92, "road flooded, urgent.\"", "w", "start", 11);
    s += note(386, 74, "\"Water coming up through the road", "w", "start", 11) + note(386, 92, "outside [removed]. Getting worse.\"", "w", "start", 11);
    s += pill(34, 120, 140, 28, "asset: given", "s") + pill(184, 120, 140, 28, "urgency: given", "s");
    s += pill(386, 120, 140, 28, "which asset?", "r") + pill(536, 120, 150, 28, "burst or leak?", "r");
    s += mid(184, 180, "the answer is in the question", "") + mid(536, 180, "this is the work to be done", "a");
    return s;
}, "Invented cases carry the clues you already had in mind", "a");

DIAGRAMS["fd05-redact"] = diagram("Personal Details Stay Inside the Utility", 262, () => {
    let s = panel(16, 14, 440, 188, "TARN VALLEY WATER", "b") + panel(532, 14, 172, 188, "OUTSIDE", "p");
    s += card2(32, 62, 122, 50, "Nightly export", "from WorkTrack", "b") + card2(188, 62, 108, 50, "Clean", "script", "p") + card2(330, 62, 112, 50, "Read all 50", "by eye", "a");
    s += arr(156, 87, 184, 87, "b") + arr(298, 87, 326, 87, "b");
    s += card2(548, 62, 140, 50, "Claude API", "no EU-only", "p") + arr(444, 87, 544, 87, "g") + mid(494, 62, "50 cleaned", "g", 10) + mid(494, 76, "reports", "g", 10);
    s += card2(188, 142, 254, 46, "names, addresses, phones", "never leave", "r") + arr(242, 114, 242, 138, "r");
    return s;
}, "Priya Nair approves what goes, and where, before anything is sent", "b");

DIAGRAMS["fd05-scope"] = diagram("The Demo Is One Call, and Most of the System Is Missing", 268, () => {
    let s = note(16, 30, "built in week 2", "g", "start", 11);
    s += card2(16, 42, 180, 50, "Paste documents", "chosen by hand", "g") + card2(270, 42, 180, 50, "One model call", "per report", "a") + card2(524, 42, 180, 50, "Print a page", "proposal + sources", "g");
    s += arr(198, 67, 266, 67, "a") + arr(452, 67, 520, 67, "a");
    s += seg(16, 116, 704, 116, "s", "5 4") + note(16, 138, "not built yet", "", "start", 11);
    s += card2(16, 150, 156, 50, "Search", "640 procedures", "s") + card2(194, 150, 156, 50, "Tools", "model asks for data", "s") + card2(372, 150, 156, 50, "Approval", "dispatcher decides", "s") + card2(550, 150, 154, 50, "Write-back", "to WorkTrack", "s");
    return s;
}, "Two places to look when it is wrong: what was pasted, and what was asked", "a");

DIAGRAMS["fd05-request"] = diagram("Everything the Model Knows Is in One Request", 320, () => {
    const s = layers(16, 16, 470, [["system", "priority rules, answer form, say what is missing", "p"], ["<asset>", "MAIN-N-0417, cast iron, 1962", "b"], ["<history>", "3 past work orders", "b"], ["<procedure>", "OP-112", "b"], ["<report> + question", "FR-48213, asked last", "a"]], 40, 6);
    return s + card2(540, 96, 164, 50, "Model", "claude-sonnet-5-6", "a") + arr(490, 121, 536, 121, "a") + arr(622, 148, 622, 188, "g") + card2(540, 192, 164, 50, "Reply", "P1 + reason + sources", "g");
}, "A fact that is not in the request did not happen, as far as the model knows", "p");

DIAGRAMS["fd05-screen"] = diagram("One Screen Lets a Dispatcher Check the Proposal", 290, () => {
    let s = panel(16, 14, 250, 216, "REPORT FR-48213", "b") + panel(282, 14, 252, 216, "PROPOSAL", "a");
    s += note(32, 76, "Water coming up through", "w", "start", 11) + note(32, 94, "the road outside", "w", "start", 11) + note(32, 112, "[removed]. Getting worse.", "w", "start", 11) + note(32, 146, "District North", "b", "start", 11);
    s += pill(298, 60, 76, 30, "P1", "a", 14) + note(298, 118, "Main with 3 recent bursts,", "w", "start", 11) + note(298, 136, "water through the road", "w", "start", 11);
    s += note(298, 170, "Sources", "", "start", 10) + pill(298, 180, 120, 28, "MAIN-N-0417", "p") + pill(428, 180, 80, 28, "OP-112", "p");
    s += card2(550, 40, 154, 50, "Desk decided", "shown afterwards", "g") + card2(550, 110, 154, 50, "Your comment", "why is it wrong?", "a") + card2(550, 180, 154, 50, "No action button", "writes nothing", "s");
    return s;
}, "Show what was seen and why, so that checking takes seconds", "a");

DIAGRAMS["fd05-causes"] = diagram("Most Early Failures Start Before the Model Answers", 262, () => {
    const x0 = 230, f = 70;
    let s = "";
    [["input was missing", 5, "r"], ["rule never written down", 4, "a"], ["report too vague", 2, "b"], ["desk label doubtful", 1, "s"]].forEach(([name, n, k], i) => {
        const y = 24 + i * 38;
        s += note(x0 - 12, y + 18, name, "w", "end", 11.5) + bar(x0, f, 0, n, y, String(n), k, 28);
    });
    return s + axis(x0, f, 182, [0, 1, 2, 3, 4, 5]) + note(620, 186, "reports", "", "start", 10);
}, "12 of 50 disagree: fix the largest cause first, not the latest case", "r");

DIAGRAMS["fd05-plan"] = diagram("Every Failure Group Becomes a Task with an Owner", 292, () => {
    let s = note(16, 24, "found in the demo", "", "start", 10) + note(430, 24, "next task and owner", "", "start", 10);
    [["input missing: 5", "r", "Fix data lookup", "Lukas and you"], ["unwritten rule: 4", "a", "Sessions with the desk", "Ines and you"], ["vague report: 2", "b", "Ask for what is missing", "you, checked by Ines"], ["doubtful label: 1", "s", "Settle the right answer", "Ines"]].forEach(([cause, k, task, who], i) => {
        const y = 34 + i * 50;
        s += card(16, y + 4, 240, 36, cause, k, 11.5) + arr(260, y + 22, 424, y + 22, "a") + card2(430, y, 274, 44, task, who, "g");
    });
    return s;
}, "A demo ends with a work list, not with applause", "g");
    }

    /* ==== Topic 6 */
    {
DIAGRAMS["fd06-doors"] = diagram("Reading Has Several Doors, Writing Has One", 290, () => {
    let s = panel(14, 14, 190, 216, "TARN VALLEY WATER", "s");
    s += card2(24, 60, 170, 46, "CSV export", "every night 02:00", "b") + card2(24, 118, 170, 46, "Read replica", "SELECT only", "b") + card2(24, 176, 170, 46, "Sensor platform", "webhooks", "b");
    s += card2(300, 108, 150, 64, "Assistant", "your copy of data", "p");
    s += arr(198, 84, 296, 122, "b") + arr(198, 141, 296, 141, "b") + arr(198, 198, 296, 160, "b");
    s += card2(540, 46, 160, 50, "Dispatcher", "approves a draft", "a") + card2(540, 184, 160, 46, "WorkTrack", "system of record", "g");
    s += arr(450, 112, 536, 82, "a") + mid(482, 84, "draft", "a");
    s += arr(620, 100, 620, 180, "g") + note(630, 138, "one POST", "g") + note(630, 154, "/work-orders", "g", "start", 9.4);
    return s;
}, "Many ways to read, one narrow way to write, and a person in front of it", "a");

DIAGRAMS["fd06-csv"] = diagram("One Record Can Span Two Lines", 312, () => {
    let s = note(20, 30, "the file (one record)", "");
    s += box(20, 40, 680, 52, "b") + note(32, 62, 'WO-2026-117950,MAIN-N-0418,"Burst, road flooded', "b", "start", 12) + note(32, 82, 'outside Café Rosé",closed', "b", "start", 12);
    s += note(20, 118, "split on lines and commas", "r");
    s += cells(["WO-…950", "MAIN-N-0418", '"Burst', "road flooded"], 20, 126, 112, { k: "r" });
    s += cells(['outside …"', "closed"], 20, 162, 112, { k: "r" }) + note(260, 182, "2 broken rows", "r");
    s += note(20, 210, "read with quotes", "g");
    s += cells(["WO-…950", "MAIN-N-0418", "Burst, road … Rosé", "closed"], 20, 218, 140, { k: "g" }) + note(596, 238, "1 row", "g");
    return s;
}, "Quotes, not line ends, say where a field stops", "g");

DIAGRAMS["fd06-retry"] = diagram("Retry Only When a Repeat Is Harmless", 318, () => tree({
    a: [360, 14, "No good answer", "b"],
    w: [120, 90, "429", "a", "too many"],
    t: [480, 90, "Timeout", "a", "outcome unknown"],
    w2: [120, 186, "Wait, resend", "g", "Retry-After"],
    g: [330, 186, "Resend", "g", "GET, PUT, DELETE"],
    p: [590, 186, "POST", "r", "key honoured?"],
}, [["a", "w", "a"], ["a", "t", "a"], ["w", "w2", "g"], ["t", "g", "g", "idempotent"], ["t", "p", "r", "not"]], 150, 48)
    + note(590, 252, "yes: same key · no: check first", "r", "middle"), "A timeout is not a no. Ask what a second copy of the request would do", "r");

DIAGRAMS["fd06-webhook"] = diagram("Answer First, Work Later", 290, () => {
    let s = lanes([[100, "Sensor platform", "b"], [360, "Receiver", "a"], [610, "Inbox + worker", "p"]], 232);
    s += msg(100, 360, 74, "alarm + signature", "b");
    s += note(372, 98, "verify raw bytes", "a");
    s += msg(360, 610, 126, "save under delivery ID", "a");
    s += msg(360, 100, 160, "202 within 10 s", "g");
    s += note(485, 162, "worker: one at a time", "p", "middle");
    s += msg(100, 360, 194, "same ID again", "b", "5 4");
    s += note(485, 204, "ID already there: ignore", "", "middle");
    return s;
}, "The sender only waits for the save. The slow work happens after the answer", "a");

DIAGRAMS["fd06-role"] = diagram("The Grant Is the Lock, the Settings Are Fences", 282, () => {
    let s = layers(20, 14, 500, [
        ["Parameters", "values travel apart from SQL", "b"],
        ["Grants", "SELECT on two tables, no more", "g"],
        ["statement_timeout", "5 s: stops runaway queries", "a"],
        ["Read replica", "no load on the primary", "p"],
    ], 48, 8);
    s += note(536, 40, "stops injection", "b") + note(536, 96, "the lock", "g") + note(536, 152, "a fence: session", "a") + note(536, 166, "can change it", "a") + note(536, 208, "may lag, may", "p") + note(536, 222, "cancel a query", "p");
    return s;
}, "If the code is wrong, only the grants still hold", "g");
    }

    /* ==== Topic 7 */
    {
DIAGRAMS["fd07-tables"] = diagram("The Model Speaks the Desk's Words, Not the Table's", 276, () => {
    let s = panel(16, 14, 270, 200, "WORKTRACK ROW: eq_master", "s") + panel(434, 14, 270, 200, "OBJECT: Asset", "g");
    [["eq_no", "MAIN-N-0417", "assetId", "MAIN-N-0417"], ["mat_cd", "CI", "material", "cast iron"], ["yr_inst", "1962", "laidYear", "1962"], ["dist_cd", "1", "district", "North"]].forEach(([a, b, c, d], i) => {
        const y = 52 + i * 39;
        s += card(30, y, 106, 30, a, "s", 11) + card(144, y, 128, 30, b, "s", 11);
        s += card(448, y, 106, 30, c, "b", 11) + card(562, y, 128, 30, d, "g", 11);
        s += arr(290, y + 15, 430, y + 15, i === 1 || i === 3 ? "a" : "s");
    });
    return s + mid(360, 85, "code → word", "a") + mid(360, 163, "code → word", "a") + mid(360, 46, "toAsset()", "p", 11);
}, "Translate once, at the border: the rest of the system never sees CI or 1", "g");

DIAGRAMS["fd07-keys"] = diagram("A Row Number Moves, an Asset Number Stays", 284, () => {
    let s = panel(16, 14, 330, 194, "MONDAY 02:00 EXPORT", "b") + panel(374, 14, 330, 194, "TUESDAY: VALVE REMOVED", "a");
    s += mid(64, 62, "row", "", 9.6) + mid(202, 62, "asset number", "", 9.6) + mid(422, 62, "row", "", 9.6) + mid(560, 62, "asset number", "", 9.6);
    [["VALVE-N-0001", "MAIN-N-0417"], ["MAIN-N-0417", "MAIN-N-0418"], ["MAIN-N-0418", ""]].forEach(([m, t], i) => {
        const y = 70 + i * 40;
        s += card(34, y, 60, 32, i + 1, i === 1 ? "a" : "s") + card(104, y, 196, 32, m, m === "MAIN-N-0417" ? "g" : "s");
        if (t) s += card(392, y, 60, 32, i + 1, i === 1 ? "r" : "s") + card(462, y, 196, 32, t, t === "MAIN-N-0417" ? "g" : i === 1 ? "r" : "s");
    });
    return s + mid(360, 224, "a link saved as “row 2” now hits MAIN-N-0418: wrong, with no error", "r");
}, "Build the key from the source's own value, never from a position in a file", "a");

DIAGRAMS["fd07-links"] = diagram("One Report Leads to Everything the Dispatcher Needs", 296, () => {
    let s = card2(16, 100, 150, 50, "FaultReport", "FR-48213", "a");
    s += card2(266, 100, 170, 50, "Asset", "MAIN-N-0417", "b");
    ["WO-2022-041877", "WO-2023-067210", "WO-2025-099035"].forEach((w, i) => {
        const y = 20 + i * 62;
        s += card2(540, y, 164, 46, "WorkOrder: burst", w, "p") + arr(440, 125, 534, y + 23, "p");
    });
    s += arr(170, 125, 260, 125, "a") + mid(214, 116, "concerns", "a");
    s += card2(266, 188, 170, 50, "Procedure", "OP-112 burst main", "g") + arr(351, 154, 351, 182, "g") + mid(402, 172, "has procedure", "g", 9.8);
    return s + mid(486, 178, "history", "p") + mid(91, 174, "text, district North", "") + mid(351, 88, "cast iron, 1962", "");
}, "Links turn three separate lookups into one walk from the report", "b");

DIAGRAMS["fd07-action"] = diagram("Every Rule Passes Before Anything Is Written", 322, () => {
    let s = card2(16, 24, 150, 50, "approveDraft", "Ines, P1", "a");
    const checks = [[204, "1. who?", "North or super"], [334, "2. state?", "waiting"], [464, "3. values?", "P1-P4, asset"], [594, "4. why?", "if changed"]];
    checks.forEach(([x, a, b], i) => {
        s += card2(x, 24, 110, 50, a, b, "p") + arr(i ? x - 20 : 168, 49, x - 4, 49, "a");
        s += arr(x + 55, 76, x + 55, 112, "r", "5 4");
    });
    s += card(204, 116, 500, 34, "any rule fails: refused with a message, nothing written", "r");
    s += curve("M 704 49 L 712 49 L 712 190 L 90 190 L 90 208", "g") + mid(400, 182, "all four pass", "g");
    s += card2(16, 212, 150, 50, "mark sending", "one click only", "a") + card2(204, 212, 150, 50, "WorkTrack", "POST work order", "b");
    s += card2(392, 212, 150, 50, "update objects", "draft approved", "g") + card2(580, 212, 124, 50, "action log", "who, what", "g");
    return s + arr(168, 237, 200, 237, "a") + arr(356, 237, 388, 237, "g") + arr(544, 237, 576, 237, "g");
}, "The checks sit in the action, so no screen or script can skip them", "p");

DIAGRAMS["fd07-stack"] = diagram("Each Part of the Model Has a Plain Equivalent", 322, () => {
    let s = mid(140, 24, "idea in the model", "b") + mid(510, 24, "on a database and web service", "g");
    [["object type", "table or view + type in code"], ["primary key", "column built from source values"], ["link type", "foreign key or join table"], ["action", "one server function per verb"], ["submission criteria", "checks inside that function"], ["action log", "append-only table"]].forEach(([a, b], i) => {
        const y = 36 + i * 38;
        s += card(30, y, 220, 30, a, "b") + arr(254, y + 15, 326, y + 15, "s") + card(330, y, 360, 30, b, "g");
    });
    return s;
}, "A product hands you these parts ready-made; the thinking is the same without it", "b");
    }

    /* ==== Topic 8 */
    {
DIAGRAMS["fd08-request"] = diagram("One Request In, One Typed Answer Back", 270, () => {
    let s = panel(16, 14, 270, 190, "REQUEST", "b");
    [["model", "claude-sonnet-5-6"], ["max_tokens", "2000"], ["system", "priority rules"], ["messages", "report FR-48213"]].forEach(([n, v], i) => {
        s += note(30, 72 + i * 32, n) + mid(196, 72 + i * 32, v, "b");
    });
    s += arr(290, 108, 410, 108, "a") + mid(350, 98, "POST", "a") + mid(350, 126, "/v1/messages", "a", 10);
    s += panel(416, 14, 288, 190, "RESPONSE", "g");
    s += card2(430, 52, 260, 44, "content: thinking, text", "a list of typed blocks", "p");
    s += card2(430, 102, 260, 44, "stop_reason: end_turn", "why it stopped", "a");
    s += card2(430, 152, 260, 44, "usage: 6,000 in, 400 out", "what you pay for", "g");
    return s;
}, "The request must hold every fact; the reply says what it did and how big it was", "b");

DIAGRAMS["fd08-window"] = diagram("A Triage Call Uses 0.6% of the Window", 252, () => {
    let s = note(20, 30, "context window: 1,000,000 tokens");
    s += box(20, 40, 680, 30, "s") + box(20, 40, 5, 30, "a");
    s += note(34, 59, "the whole call is this sliver");
    s += seg(20, 74, 20, 110, "a", "4 3") + seg(25, 74, 700, 110, "a", "4 3");
    s += note(36, 104, "the sliver, enlarged: 6,400 tokens");
    const x = 20, w = 680 / 6400;
    s += card2(x, 116, 4500 * w - 4, 50, "stable prefix 4,500", "rules, instructions, tools", "b");
    s += card2(x + 4500 * w, 116, 1500 * w - 4, 50, "changes 1,500", "report, history", "p");
    s += card2(x + 6000 * w, 116, 400 * w, 50, "400", "output", "g");
    return s + mid(x + 3000 * w, 186, "input: 6,000 (same figure every report)", "b");
}, "Plenty of room is left, but only the needed facts belong in the call", "a");

DIAGRAMS["fd08-stop"] = diagram("Only One Branch Shows a Proposal", 250, () => {
    let s = card2(260, 14, 200, 48, "HTTP 200 reply", "read stop_reason", "p");
    s += arr(300, 66, 130, 114, "g") + arr(360, 66, 360, 114, "a") + arr(420, 66, 590, 114, "r");
    s += mid(170, 86, "end_turn", "g") + mid(405, 96, "tool_use", "a") + mid(575, 86, "anything else", "r");
    s += card2(40, 118, 180, 50, "Show the proposal", "a dispatcher checks it", "g");
    s += card2(270, 118, 180, 50, "Run the tool", "send the result back", "a");
    s += card2(500, 118, 180, 50, "No proposal", "triage by hand", "r");
    return s + mid(590, 190, "max_tokens, refusal, unknown", "r", 10.4);
}, "A cut-off or refused reply is still HTTP 200, so check before you show it", "r");

DIAGRAMS["fd08-price"] = diagram("Output Tokens Cost Five Times More per Token", 232, () => {
    const x0 = 150, f = 36000; /* pixels per dollar */
    let s = note(20, 53, "input 6,000") + bar(x0, f, 0, 0.012, 34, "$0.012", "b", 30);
    s += note(20, 93, "output 400") + bar(x0, f, 0, 0.004, 74, "$0.004", "p", 30);
    s += note(20, 133, "with cache") + bar(x0, f, 0, 0.00745, 114, "$0.00745 total", "g", 30);
    s += note(x0 + 0.012 * f + 10, 53, "$2 per million", "b") + note(x0 + 0.004 * f + 10, 93, "$10 per million", "p");
    s += note(x0 + 0.00745 * f + 10, 133, "prefix read at $0.10 per million", "g");
    return s + mid(360, 170, "no caching: $0.012 + $0.004 = $0.016 a report", "");
}, "Input is most of this bill; the cached prefix cuts it to less than half", "g");

DIAGRAMS["fd08-limits"] = diagram("The Storm Peak Is Far Inside the Start Tier", 244, () => {
    let s = note(20, 24, "Sonnet 5.6, Start tier. Bar = the limit, amber = 4 reports a minute");
    [["RPM", "4 of 4,000 requests", "0.1%", 1], ["ITPM", "24,000 of 2,000,000 tokens", "1.2%", 5], ["OTPM", "1,600 of 400,000 tokens", "0.4%", 2]].forEach(([n, t, p, w], i) => {
        const y = 44 + i * 44;
        s += note(20, y + 20, n, "w") + box(80, y, 400, 30, "s") + box(80, y, Math.max(3, w), 30, "a");
        s += note(98, y + 20, t) + note(500, y + 20, p + " used", "a");
    });
    return s + mid(360, 188, "a ramp limit or the spend cap can still return 429", "r");
}, "Check all three limits; here none of them is close", "g");

DIAGRAMS["fd08-stream"] = diagram("A Stream Can Fail After HTTP 200", 232, () => {
    let s = lanes([[140, "Your server", "b"], [580, "Messages API", "p"]], 168);
    s += msg(140, 580, 72, "request, stream: true", "b") + msg(580, 140, 100, "HTTP 200", "g");
    s += msg(580, 140, 128, "text_delta: Proposed priority:", "a") + msg(580, 140, 156, "error: overloaded_error", "r");
    return s;
}, "The status was good and the answer is still unusable: discard the partial text", "r");
    }

    /* ==== Topic 9 */
    {
DIAGRAMS["fd09-facts"] = diagram("Without the Procedure, the Model Can Only Guess", 264, () => {
    let s = panel(14, 14, 338, 188, "SENT BARE", "r") + panel(368, 14, 338, 188, "SENT WITH FACTS", "g");
    s += card2(32, 60, 110, 48, "FR-48213", "road, water", "b") + card2(224, 60, 110, 48, "Model", "training only", "p") + arr(144, 84, 220, 84, "b");
    s += card2(166, 142, 168, 48, "A guess", "no OP-112, no history", "r") + arr(279, 110, 260, 138, "r");
    s += card2(386, 60, 110, 48, "FR-48213", "road, water", "b") + card2(578, 60, 110, 48, "Model", "reads the facts", "p") + arr(498, 84, 574, 84, "b");
    s += card2(386, 142, 130, 48, "Facts", "3 bursts, OP-112", "a") + arr(500, 140, 576, 104, "a");
    return s + card2(558, 142, 130, 48, "P1 + sources", "can be checked", "g") + arr(633, 110, 627, 138, "g");
}, "The model does not know the utility: put the facts into the request", "a");

DIAGRAMS["fd09-route"] = diagram("A Known Key Is Looked Up, Only the Rest Is Searched", 312, () => {
    let s = card(270, 14, 180, 36, "A fact the answer needs", "b");
    s += card(100, 90, 200, 36, "Do you hold its key?", "p") + arr(316, 52, 232, 86, "b");
    s += card2(14, 196, 160, 48, "Query by key", "history of 0417", "g") + arr(160, 128, 100, 192, "a") + note(98, 164, "yes", "a");
    s += card2(330, 130, 200, 48, "Is the collection small?", "under about 200k tokens", "p") + arr(276, 128, 340, 134, "a") + note(296, 150, "no", "a");
    s += card2(250, 204, 160, 48, "Include all of it", "cache the prompt", "s") + arr(390, 180, 340, 200, "a") + note(345, 188, "yes", "a");
    s += card2(520, 204, 180, 48, "Search the chunks", "procedures: 2.7M", "g") + arr(470, 180, 580, 200, "a") + note(534, 184, "no", "a");
    return s;
}, "Asset history: query. 9,000 procedure chunks (about 2.7M tokens): search", "g");

DIAGRAMS["fd09-chunk"] = diagram("Cut at the Heading, Not at a Character Count", 250, () => {
    let s = panel(14, 14, 338, 176, "CUT EVERY N CHARACTERS", "r") + panel(368, 14, 338, 176, "CUT AT SECTIONS", "g");
    s += box(30, 58, 306, 52, "r") + note(44, 80, "… If the burst is under a road,") + note(44, 99, "set up traffic control. Close the");
    s += box(30, 120, 306, 52, "r") + note(44, 142, "valves on both sides.") + note(44, 161, "lost: which fault, which road rule", "r");
    s += box(384, 58, 306, 52, "g") + note(398, 80, "OP-112#1 Make safe", "g") + note(398, 99, "Under a road: set up traffic control.");
    s += box(384, 120, 306, 52, "g") + note(398, 142, "OP-112#2 Isolate", "g") + note(398, 161, "Close the valves on both sides.");
    return s;
}, "Each chunk should make sense alone and say where it came from", "g");

DIAGRAMS["fd09-pipeline"] = diagram("Index Once, Retrieve for Every Report", 290, () => {
    let s = note(20, 28, "AHEAD OF TIME (and again after a revision)", "p");
    s += card2(20, 40, 150, 48, "640 procedures", "PDF and Word", "b") + arr(172, 64, 206, 64, "b");
    s += card2(210, 40, 150, 48, "About 9,000", "labelled chunks", "p") + arr(362, 64, 396, 64, "b");
    s += card2(400, 40, 130, 48, "Embed", "text to vector", "p") + arr(532, 64, 566, 64, "b");
    s += card2(570, 40, 130, 48, "Index", "vector + text", "g");
    s += note(20, 146, "FOR EVERY REPORT", "a");
    s += card2(20, 160, 130, 48, "FR-48213", "embed it", "b") + arr(152, 184, 196, 184, "a");
    s += card2(200, 160, 170, 48, "Search", "closest chunks", "p") + curve("M 600 90 C 560 140 420 130 330 156", "b");
    s += arr(372, 184, 416, 184, "a") + card2(420, 160, 130, 48, "Prompt", "700 tokens of OP", "a") + arr(552, 184, 586, 184, "a");
    s += card2(590, 160, 110, 48, "Proposal", "with sources", "g");
    return s;
}, "Slow work happens once; each report pays for one search and one call", "a");

DIAGRAMS["fd09-citation"] = diagram("A Citation Points to Text, It Does Not Prove the Claim", 262, () => {
    let s = card2(230, 16, 260, 48, "OP-112#2", "Close the valves on both sides.", "b");
    s += card2(20, 122, 270, 48, "Claim A", "Close the valves on both sides.", "g") + card2(430, 122, 270, 48, "Claim B", "Close them within 15 minutes.", "r");
    s += arr(150, 118, 270, 68, "g") + arr(570, 118, 450, 68, "r");
    s += mid(155, 192, "pointer valid, claim supported", "g") + mid(565, 192, "pointer valid, time limit invented", "r");
    return s;
}, "Both claims cite a real chunk: someone still has to compare claim and text", "r");

DIAGRAMS["fd09-debug"] = diagram("Read the Retrieved Chunks Before You Touch the Prompt", 296, () => {
    let s = card(280, 14, 160, 36, "Wrong answer", "r");
    s += card2(240, 84, 240, 48, "Right chunk sent?", "read the retrieval log", "p") + arr(360, 52, 360, 80, "r");
    s += card2(50, 176, 260, 48, "Retrieval fault", "fix chunks, labels, search", "a") + arr(270, 134, 200, 172, "a") + note(208, 148, "no", "a");
    s += card2(410, 176, 260, 48, "Generation fault", "fix instructions, examples", "b") + arr(450, 134, 520, 172, "b") + note(500, 148, "yes", "b");
    return s + mid(360, 244, "FR-48219: only OP-112 was sent, never OP-207, so retrieval");
}, "Two faults, two repairs: the log says which one you have", "a");
    }

    /* ==== Topic 10 */
    {
DIAGRAMS["fd10-loop"] = diagram("The Model Only Asks, Your Code Acts", 312, () => {
    let s = lanes([[140, "Model", "p"], [400, "Your code", "a"], [630, "WorkTrack copy", "b"]], 256);
    s += msg(400, 140, 80, "request + tools", "b") + msg(140, 400, 118, "tool_use: history", "p");
    s += msg(400, 630, 148, "read MAIN-N-0417", "a") + msg(630, 400, 182, "3 bursts in 5 years", "g", "5 4");
    s += msg(400, 140, 214, "tool_result", "g") + msg(140, 400, 250, "next tool_use, or end_turn", "p");
    return s;
}, "The model has no line to WorkTrack: every action passes through your code", "a");

DIAGRAMS["fd10-errors"] = diagram("An Error Message Should Name the Next Step", 270, () => {
    let s = card2(228, 14, 264, 46, "get_asset_history", "asset_id = \"Mill Lane main\"", "b");
    s += arr(300, 64, 180, 90, "r") + arr(420, 64, 540, 90, "a");
    s += card2(30, 94, 300, 46, "\"Error\"", "is_error: true, nothing else", "r") + card2(390, 94, 300, 46, "\"Use find_asset first\"", "is_error: true, plus the fix", "a");
    s += arr(180, 144, 180, 162, "r") + arr(540, 144, 540, 162, "a");
    return s + card2(30, 166, 300, 46, "Same call again", "until the turn cap stops it", "r") + card2(390, 166, 300, 46, "find_asset, then retry", "with MAIN-N-0417", "g");
}, "The error text is the next thing the model reads: write it as an instruction", "a");

DIAGRAMS["fd10-shapes"] = diagram("A Workflow Has a Fixed Path, an Agent Picks Its Own", 290, () => {
    let s = panel(14, 14, 336, 220, "WORKFLOW: CODE DECIDES", "g") + panel(370, 14, 336, 220, "AGENT: MODEL DECIDES", "p");
    [["code: find asset", "b"], ["code: history, procedure", "b"], ["model: propose once", "p"], ["draft", "g"]].forEach(([t, k], i) => {
        s += card(82, 50 + i * 46, 200, 30, t, k);
        if (i < 3) s += arr(182, 82 + i * 46, 182, 93 + i * 46, "a");
    });
    s += card(468, 62, 140, 40, "model", "p");
    s += card(388, 164, 94, 34, "find", "b") + card(491, 164, 94, 34, "history", "b") + card(594, 164, 94, 34, "procedure", "b");
    s += arr(492, 106, 432, 158, "a") + arr(538, 106, 538, 158, "a") + arr(584, 106, 640, 158, "a");
    return s + mid(538, 220, "which, and how often? varies", "");
}, "Same steps for every report? Then let code own the path", "g");

DIAGRAMS["fd10-gate"] = diagram("Only One State Leads to a Write", 278, () => {
    let s = card2(20, 92, 150, 48, "Draft saved", "by the assistant", "b") + arr(174, 116, 226, 116, "a");
    s += card2(230, 92, 160, 48, "Waiting", "dispatcher reads", "a");
    s += arr(394, 116, 472, 116, "g") + mid(433, 108, "approve", "g");
    s += card2(476, 92, 120, 48, "Approved", "content sealed", "g") + arr(600, 116, 624, 116, "g") + card(628, 98, 78, 36, "written", "g");
    s += arr(270, 88, 196, 46, "s") + card2(60, 16, 130, 40, "Rejected", "no write", "r");
    s += arr(310, 144, 310, 172, "s") + card2(230, 176, 160, 44, "No answer", "no write", "s");
    s += curve("M 500 144 C 470 196, 420 176, 375 144", "a", "5 4") + note(482, 196, "edited: approve again", "a");
    return s;
}, "Rejected, unanswered or changed: none of them reaches WorkTrack", "g");

DIAGRAMS["fd10-fatigue"] = diagram("One Gate per Report, Not One per Step", 232, () => {
    const x0 = 180, f = 0.34; /* pixels per prompt */
    let s = bar(x0, f, 0, 1355, 40, "1,355 prompts", "r", 36) + bar(x0, f, 0, 271, 100, "271", "g", 36);
    s += note(166, 62, "ask at every step", "w", "end", 11) + note(166, 122, "ask at the write", "w", "end", 11);
    s += note(286, 122, "← only the decision that changes WorkTrack", "");
    return s + mid(360, 164, "prompts a day for 271 reports; five actions each: four tool calls and one write", "");
}, "Fewer, clearer decisions keep the dispatcher reading", "a");
    }

    /* ==== Topic 11 */
    {
DIAGRAMS["fd11-anatomy"] = diagram("One Task Runs as Trials and Every Trial Is Graded", 268, () => {
    let s = card2(16, 86, 140, 50, "Task: FR-48213", "must be P1", "b");
    [["Trial 1", 34], ["Trial 2", 91], ["Trial 3", 148]].forEach(([t, y]) => {
        s += card2(214, y, 118, 46, t, "answer: P1", "a");
    });
    s += arr(160, 98, 210, 62, "a") + arr(160, 111, 210, 113, "a") + arr(160, 124, 210, 166, "a");
    s += card2(390, 46, 132, 48, "Transcript", "every call, result", "p") + card2(390, 134, 132, 48, "Outcome", "nothing written yet", "p");
    s += arr(336, 66, 386, 68, "p") + arr(336, 160, 386, 158, "p");
    s += card2(578, 88, 126, 50, "Graders", "3 of 3 pass", "g");
    s += arr(526, 72, 574, 100, "g") + arr(526, 156, 574, 126, "g");
    return s + mid(273, 212, "same input, run again", "") + mid(641, 160, "P1 · sources · no write", "", 9.8);
}, "Grade the outcome as well as the words: what was really written, or not", "a");

DIAGRAMS["fd11-golden"] = diagram("The Golden Set Keeps the Mix of Real Traffic", 290, () => {
    const x0 = 56, f = 3.4;
    let s = note(16, 30, "200 real past reports, by priority (live traffic share in brackets)", "w", "start", 11);
    [["P1", 8, "8 (4%)", "r"], ["P2", 32, "32 (16%)", "a"], ["P3", 100, "100 (50%)", "b"], ["P4", 60, "60 (30%)", "s"]].forEach(([name, n, label, k], i) => {
        const y = 46 + i * 34;
        s += note(16, y + 17, name, "w", "start", 11.5) + bar(x0, f, 0, n, y, "", k, 24) + note(x0 + n * f + 8, y + 17, label, "", "start", 10.4);
    });
    s += card2(508, 46, 196, 46, "Two dispatchers", "label apart", "b") + arr(606, 96, 606, 114, "a");
    s += card2(508, 118, 196, 46, "Differ?", "fix the rule, relabel", "p") + arr(606, 168, 606, 186, "a");
    return s + card2(508, 190, 196, 46, "Agreed label", "plus reference answer", "g") + mid(230, 204, "one P1 miss = 12.5 points of P1 recall", "r", 10.4);
}, "Real cases in the real mix, with labels two experts agree on", "a");

DIAGRAMS["fd11-graders"] = diagram("Choose the Cheapest Grader That Can Tell Right from Wrong", 270, () => {
    let s = "";
    [[16, "CODE", "g", "priority = P2?", "cites OP-305?", "fast, cheap, brittle"],
     [254, "MODEL JUDGE", "p", "do the reasons", "follow from facts?", "flexible, must be checked"],
     [492, "DISPATCHERS", "b", "label the cases,", "check the judge", "trusted, slow, costly"]].forEach(([x, t, k, a, b, c]) => {
        s += panel(x, 18, 212, 150, t, k) + mid(x + 106, 84, a, "w", 11.5) + mid(x + 106, 104, b, "w", 11.5) + mid(x + 106, 146, c, k, 10.4);
    });
    s += curve("M 598 172 C 598 212, 360 212, 360 174", "b", "5 4");
    return s + mid(479, 218, "calibrates the judge", "b", 10.4) + mid(122, 190, "use first", "g", 10.4);
}, "Code where one answer is right, a judge for wording, people to keep both honest", "a");

DIAGRAMS["fd11-reading"] = diagram("Check the Test Before You Blame the Model", 300, () => {
    let s = card2(16, 24, 150, 48, "A case failed", "open the transcript", "r");
    const steps = [["Label right?", "Fix the case"], ["Grader right?", "Fix the grader"], ["Facts in input?", "Fix the lookup"]];
    steps.forEach(([q, fix], i) => {
        const x = 16 + i * 180, y = 108;
        s += card2(x, y, 150, 48, q, "question " + (i + 1), "p") + arr(x + 75, 160, x + 75, 194, "a") + mid(x + 92, 181, "no", "a", 10.4) + card(x, 198, 150, 38, fix, "a");
        s += arr(x + 154, 132, x + 176, 132, "g") + mid(x + 165, 122, "yes", "g", 9.8);
    });
    s += arr(91, 76, 91, 104, "a");
    return s + card2(556, 108, 148, 48, "Change prompt", "one thing at a time", "g") + mid(630, 184, "only after three yeses", "", 10.4);
}, "A wrong label or grader looks exactly like a wrong model in the score", "a");

DIAGRAMS["fd11-gate"] = diagram("The First Version Fails Both Parts of the Bar", 250, () => {
    const x0 = 120, f = 2.4;
    let s = note(16, 36, "Priority agreement, out of 200", "w", "start", 11);
    s += note(16, 67, "version 1") + bar(x0, f, 0, 168, 52, "168 (84%)", "r", 24);
    s += note(16, 101, "bar") + bar(x0, f, 0, 190, 86, "190 (95%)", "g", 24);
    s += seg(x0 + 190 * f, 46, x0 + 190 * f, 116, "g", "5 4") + mid(x0 + 179 * f, 68, "22 short", "r", 10);
    s += note(16, 146, "P1 reports found", "w", "start", 11);
    for (let i = 0; i < 8; i++) s += card(120 + i * 52, 156, 44, 30, i < 7 ? "P1" : "miss", i < 7 ? "g" : "r", 11);
    return s + note(548, 175, "7 of 8, bar 8 of 8", "r", "start", 10.4);
}, "Both numbers must pass: a high total never buys back a missed P1", "r");
    }

    /* ==== Topic 12 */
    {
DIAGRAMS["fd12-two-questions"] = diagram("Signing In Does Not Open Every Record", 236, () => {
    let s = card2(20, 84, 130, 48, "Sam", "night shift, North", "b");
    s += panel(186, 18, 190, 160, "1. WHO ARE YOU?", "p") + card2(206, 86, 150, 48, "Authentication", "once per session", "p");
    s += panel(408, 18, 190, 160, "2. MAY YOU?", "a") + card2(428, 86, 150, 48, "Authorization", "every record", "a");
    s += arr(152, 108, 202, 108, "b") + arr(358, 108, 424, 108, "p") + arr(580, 108, 612, 108, "a");
    s += mid(503, 158, "asks for FR-48219 (East)", "", 9.8) + mid(281, 158, "Sam: confirmed", "g", 10);
    return s + card2(616, 84, 90, 48, "Report", "no phone", "g");
}, "Sam is known, yet the East caller's phone number stays closed to him", "a");

DIAGRAMS["fd12-sso"] = diagram("The Password Stays With the Utility", 292, () => {
    let s = lanes([[100, "Browser", "b"], [360, "Assistant", "a"], [620, "Utility IdP", "p"]], 236);
    s += msg(100, 360, 74, "1. open the app", "b") + msg(360, 100, 102, "2. go and sign in", "a");
    s += msg(100, 620, 132, "3. password + second factor", "b") + msg(620, 100, 160, "4. one-time code", "p");
    s += msg(100, 360, 188, "5. code", "b") + msg(360, 620, 210, "6. exchange the code", "a") + msg(620, 360, 232, "7. ID token (claims)", "g");
    return s;
}, "The assistant gets signed claims about the user, never the password", "p");

DIAGRAMS["fd12-groups"] = diagram("A Group Becomes a Role, Anything Else Is Denied", 214, () => tree({
    u: [360, 16, "Which group?", "p"],
    s: [96, 100, "Supervisor", "g", "all 4 districts"],
    c: [272, 100, "Contractor", "b", "assigned orders"],
    d: [448, 100, "Dispatcher", "g", "own district"],
    n: [624, 100, "No access", "r", "e.g. it-staff"],
}, [
    ["u", "s", "g", "-supervisors"], ["u", "c", "b", "contractors"], ["u", "d", "g", "-north, -east …"], ["u", "n", "r", "other"],
], 150, 46), "There is no role for everyone else: unknown or empty groups get nothing", "r");

DIAGRAMS["fd12-user-rights"] = diagram("One Super-Account Gives Everyone Everything", 270, () => {
    let s = panel(14, 14, 336, 196, "SUPER-ACCOUNT", "r") + panel(370, 14, 336, 196, "USER'S RIGHTS", "g");
    s += card2(34, 62, 130, 48, "All 4 districts", "every phone", "r") + card2(200, 62, 130, 48, "Model", "told to be careful", "r");
    s += arr(166, 86, 196, 86, "r") + arr(265, 112, 265, 148, "r") + card2(200, 152, 130, 46, "Sam", "may get anything", "r");
    s += card2(390, 62, 130, 48, "Check for Sam", "code, not model", "p") + card2(556, 62, 130, 48, "Model", "allowed data only", "g");
    s += arr(522, 86, 552, 86, "g") + arr(621, 112, 621, 148, "g") + card2(556, 152, 130, 46, "Sam", "gets his view", "g");
    return s + mid(99, 182, "rule in words", "r", 10) + mid(462, 182, "rule in code", "g", 10);
}, "The rule belongs where the data is fetched, not in a sentence the model reads", "a");

DIAGRAMS["fd12-filter"] = diagram("Only Allowed Fields Reach the Model", 258, () => {
    let s = card2(20, 24, 170, 46, "FR-48213 North", "text + phone", "b") + card2(20, 88, 170, 46, "FR-48219 East", "text + phone", "b") + card2(20, 152, 170, 46, "FR-48226 East", "pump alarm text", "b");
    s += card2(272, 84, 150, 54, "Filter", "user: North", "p");
    s += arr(192, 47, 268, 94, "b") + arr(192, 111, 268, 111, "b") + arr(192, 175, 268, 128, "b");
    s += panel(490, 14, 216, 190, "MODEL CONTEXT", "g");
    s += card2(508, 56, 180, 42, "FR-48213", "text + phone", "g") + card2(508, 106, 180, 42, "FR-48219", "text, phone removed", "a") + card2(508, 156, 180, 42, "FR-48226", "text", "g");
    return s + arr(424, 111, 486, 111, "g");
}, "A number that never enters the context cannot appear in the answer", "g");

DIAGRAMS["fd12-stale"] = diagram("A Token Remembers the Old Groups", 236, () => {
    const x0 = 80, f = 36; /* 36 pixels per minute, 0 = 09:00 */
    let s = bar(x0, f, 0, 10, 62, "token issued 09:00 says: North", "a", 34) + bar(x0, f, 10, 15, 62, "new: East", "g", 34);
    s += axis(x0, f, 116, [0, 5, 10, 15]);
    s += seg(x0 + 5 * f, 40, x0 + 5 * f, 60, "r") + mid(x0 + 5 * f, 34, "09:05 moved to East", "r", 10.4);
    s += mid(x0 + 10 * f, 34, "09:10 expiry", "b", 10.4);
    s += mid(x0 + 7.5 * f, 158, "5 minutes of stale access", "r", 10.6);
    return s + mid(x0 + 14 * f, 158, "minutes after 09:00", "");
}, "The longer the token lives, the longer a removed right keeps working", "r");
    }

    /* ==== Topic 13 */
    {
DIAGRAMS["fd13-pack"] = diagram("Each Question Needs Its Own Proof", 372, () => {
    let s = note(20, 24, "PRIYA ASKS", "a") + note(440, 24, "THE REVIEW PACK SHOWS", "g");
    [["Where does data go?", "diagram + field list"], ["Who can do what?", "identities + permissions"], ["Hostile text?", "threats, controls, tests"], ["Where are the keys?", "secret inventory"], ["What does the vendor do?", "pages, contract, dates"], ["How do we stop it?", "logs, contact, off switch"]].forEach(([q, p], i) => {
        const y = 34 + i * 46;
        s += card(20, y, 240, 36, q, "a", 11.5) + arr(264, y + 18, 436, y + 18, "g") + card(440, y, 260, 36, p, "g", 11.5);
    });
    return s;
}, "No proof for a row means that row is still open", "a");

DIAGRAMS["fd13-boundaries"] = diagram("Check Data Where It Crosses a Line", 340, () => {
    let s = panel(204, 14, 290, 264, "UTILITY AWS ACCOUNT, eu-west-1", "b") + panel(536, 14, 170, 124, "BEDROCK", "p");
    s += card2(16, 62, 132, 48, "Public report", "web, phone, sensor", "r");
    s += card2(249, 62, 200, 48, "Assistant service", "reads, drafts", "a");
    s += card2(249, 204, 200, 48, "Procedure index", "about 9,000 chunks", "b") + arr(349, 200, 349, 114, "b");
    s += card2(556, 62, 130, 48, "Sonnet 5.5", "eu. profile", "p");
    s += card2(16, 204, 132, 48, "Dispatcher", "approve or edit", "g");
    s += card2(544, 204, 156, 48, "WorkTrack", "48,000 assets", "s");
    s += arr(152, 86, 245, 86, "r") + mid(176, 76, "1", "r", 12);
    s += arr(453, 86, 552, 86, "p") + mid(515, 76, "3", "p", 12);
    s += arr(252, 114, 130, 200, "g") + mid(176, 150, "4", "g", 12);
    s += arr(453, 108, 580, 200, "a") + mid(530, 150, "2", "a", 12) + note(580, 166, "read, and one", "a") + note(580, 180, "approved write", "a");
    return s + note(16, 134, "anyone can", "r") + note(16, 148, "write this", "r");
}, "Lines cross at report (1), WorkTrack (2), model call (3) and dispatcher (4)", "a");

DIAGRAMS["fd13-injection"] = diagram("Hostile Text Meets Limits in Code", 290, () => {
    let s = card2(16, 60, 150, 50, "Report text", "plus a fake order", "r") + card2(228, 60, 130, 50, "Model", "may be fooled", "a");
    s += card2(420, 60, 130, 50, "Code gate", "tools + fields", "p");
    s += arr(170, 85, 222, 85, "r") + arr(362, 85, 414, 85, "a");
    s += card2(590, 24, 116, 46, "Refused", "send_email", "r") + card2(590, 106, 116, 46, "Draft only", "3 fields", "g");
    s += arr(554, 76, 584, 50, "r") + arr(554, 94, 584, 126, "g");
    s += card2(420, 180, 130, 46, "Dispatcher", "sees raw report", "b") + arr(626, 156, 556, 196, "g") + card2(228, 180, 130, 46, "WorkTrack", "after approval", "g") + arr(416, 203, 362, 203, "g");
    return s;
}, "The model can be persuaded; the list of tools cannot", "r");

DIAGRAMS["fd13-secrets"] = diagram("The Key Stays Outside the Model", 300, () => {
    let s = card2(20, 40, 170, 50, "Model", "names a tool", "a") + card2(276, 40, 170, 50, "Assistant code", "IAM role", "p");
    s += card2(530, 40, 170, 50, "Secrets Manager", "password, token", "b") + card2(276, 164, 170, 50, "WorkTrack", "replica + endpoint", "g");
    s += arr(194, 65, 270, 65, "a") + mid(232, 55, "tool call", "a", 10);
    s += arr(450, 56, 524, 56, "p") + mid(488, 46, "fetch", "p", 10) + arr(526, 78, 452, 78, "b") + mid(488, 96, "secret", "b", 10);
    s += arr(361, 94, 361, 158, "g") + mid(414, 130, "uses secret", "g", 10);
    return s + cross(105, 130, "r") + mid(105, 162, "no key in", "r", 10.4) + mid(105, 178, "the prompt", "r", 10.4);
}, "What the model never reads, it cannot repeat", "p");

DIAGRAMS["fd13-routes"] = diagram("One Question, Two Routes, Two Answers", 320, () => {
    let s = panel(14, 14, 340, 250, "BEFORE PRODUCTION: CLAUDE API", "a") + panel(366, 14, 340, 250, "PRODUCTION: BEDROCK", "g");
    [["run by", "Anthropic", "AWS"], ["training", "not by default", "maker gets no data"], ["retention", "up to 30 days*", "account setting"], ["processing", "global or US", "EU Regions"], ["data used", "de-identified only", "live reports"]].forEach(([q, a, b], i) => {
        const y = 66 + i * 34;
        s += note(28, y, q) + mid(232, y, a, "a", 11.5) + note(380, y, q) + mid(590, y, b, "g", 11.5);
    });
    return s + note(28, 248, "* flagged content is kept longer", "", "start", 9.6);
}, "Never give one answer for both routes", "a");

DIAGRAMS["fd13-logs"] = diagram("Two Logs for Two Different Questions", 280, () => {
    let s = card2(20, 100, 150, 50, "FR-48213", "one model call", "a");
    s += card2(270, 34, 200, 50, "Audit record", "IDs, user, P1, approved", "g") + card2(270, 166, 200, 50, "Invocation log", "full text, off by default", "r");
    s += arr(174, 112, 264, 66, "g") + arr(174, 138, 264, 188, "r", "5 4");
    s += card2(548, 34, 152, 50, "Who decided?", "kept for audit", "g") + card2(548, 166, 152, 50, "What was said?", "few readers", "r");
    return s + arr(474, 59, 542, 59, "g") + arr(474, 191, 542, 191, "r") + note(20, 176, "contains the", "r") + note(20, 190, "caller's address", "r");
}, "Turn on full-text logging only with agreed readers and lifetime", "r");
    }

    /* ==== Topic 14 */
    {
DIAGRAMS["fd14-four-places"] = diagram("Each Step to the Right Moves Work to the Customer", 284, () => {
    const cols = [
        ["VENDOR-HOSTED", "Kestrel", "leaves the utility", "network link", "b"],
        ["CUSTOMER CLOUD", "utility + Kestrel", "stays in account", "access, approvals", "g"],
        ["ON-PREMISES", "utility", "stays on site", "hardware, patching", "p"],
        ["AIR-GAPPED", "utility", "nothing leaves", "files carried in", "s"],
    ];
    let s = "";
    cols.forEach(([t, who, data, extra, k], i) => {
        const x = 14 + i * 176;
        s += panel(x, 14, 164, 180, t, k);
        s += mid(x + 82, 64, "who runs it", "", 9.8) + card(x + 10, 70, 144, 30, who, k, 11.5);
        s += mid(x + 82, 118, "your data", "", 9.8) + card(x + 10, 124, 144, 30, data, i ? k : "a", 11.5);
        s += mid(x + 82, 172, "the hard part", "", 9.8) + mid(x + 82, 187, extra, "w", 10.4);
    });
    return s + arr(60, 214, 660, 214, "a") + mid(360, 232, "more customer work, slower changes", "a", 10.4);
}, "Tarn Valley Water chose the second: its own AWS account in eu-west-1", "g");

DIAGRAMS["fd14-routes"] = diagram("Only One Route Keeps the Model Call in the EU", 272, () => {
    let s = panel(14, 14, 692, 92, "WEEKS 1-2: THE DEMO", "a");
    s += card2(30, 48, 170, 46, "50 past reports", "de-identified", "b") + arr(204, 71, 262, 71, "a");
    s += card2(266, 48, 180, 46, "Anthropic's API", "claude-sonnet-5-6", "a") + arr(450, 71, 508, 71, "a");
    s += card2(512, 48, 178, 46, "global or us", "no EU value", "r");
    s += panel(14, 118, 692, 92, "PRODUCTION", "g");
    s += card2(30, 152, 170, 46, "live reports", "with addresses", "b") + arr(204, 175, 262, 175, "g");
    s += card2(266, 152, 180, 46, "Bedrock, eu-west-1", "eu. Sonnet 5.5", "g") + arr(450, 175, 508, 175, "g");
    return s + card2(512, 152, 178, 46, "6 EU destinations", "Ireland is one", "g");
}, "The demo route was approved for cleaned data only. Production changes route and model", "g");

DIAGRAMS["fd14-image"] = diagram("Only the Second Stage Reaches the Customer", 270, () => {
    let s = panel(14, 14, 290, 192, "STAGE 1: BUILD", "s");
    [["source and tests", "s"], ["build tools", "s"], ["built app (dist)", "a"], ["run-time packages", "a"]].forEach(([t, k], i) => {
        s += card(34, 52 + i * 37, 250, 30, t, k, 11.5);
    });
    s += panel(416, 14, 290, 192, "STAGE 2: FINAL IMAGE", "g");
    s += card(436, 52, 250, 30, "Node 22 slim base", "b", 11.5) + card(436, 89, 250, 30, "user: node, not root", "p", 11.5);
    s += card(436, 126, 250, 30, "built app (dist)", "g", 11.5) + card(436, 163, 250, 30, "run-time packages", "g", 11.5);
    s += arr(288, 141, 432, 141, "a") + arr(288, 178, 432, 178, "a");
    return s + mid(360, 132, "COPY --from", "a", 10.4) + mid(360, 62, "left behind:", "", 10.4) + mid(360, 78, "tests and tools", "", 10.4);
}, "Tools and tests stay behind, and no key or password goes into the image", "g");

DIAGRAMS["fd14-releases"] = diagram("One Image Plus Settings Makes a Release", 270, () => {
    let s = card2(24, 90, 160, 50, "fault-desk:1.0.0", "built once", "a");
    s += panel(250, 14, 232, 92, "TEST SETTINGS", "b");
    s += note(266, 62, "WorkTrack: a test copy", "w", "start", 10.4) + note(266, 80, "model: eu. Sonnet 5.5", "w", "start", 10.4);
    s += panel(250, 118, 232, 92, "PRODUCTION SETTINGS", "g");
    s += note(266, 166, "WorkTrack: the live system", "w", "start", 10.4) + note(266, 184, "model: eu. Sonnet 5.5", "w", "start", 10.4);
    s += arr(188, 104, 246, 62, "a") + arr(188, 126, 246, 164, "a");
    s += card2(540, 36, 164, 48, "test release", "safe to break", "b") + card2(540, 140, 164, 48, "release r1", "never edited", "g");
    return s + arr(486, 60, 536, 60, "b") + arr(486, 164, 536, 164, "g");
}, "Change a setting and you get a new release; the image stays the same", "a");

DIAGRAMS["fd14-choose"] = diagram("Hard Rules Cross Out Options Before Taste Does", 340, () => {
    return tree({
        a: [360, 16, "Internet allowed?", "p"],
        no: [120, 92, "air-gapped", "r", "no hosted model"],
        b: [470, 92, "Own AWS account?", "p"],
        v: [300, 168, "vendor-hosted", "r", "or own hardware"],
        c: [580, 168, "Which model ID?", "p"],
        g: [470, 244 - 8, "global.", "r", "leaves the EU"],
        e: [640, 244 - 8, "eu.", "g", "ship this"],
    }, [["a", "no", "r", "no"], ["a", "b", "b", "yes"], ["b", "v", "r", "no"], ["b", "c", "b", "yes"], ["c", "g", "r", "newest"], ["c", "e", "g", "EU only"]], 136, 44);
}, "Red branches break an agreed rule. One leaf is left", "g");
    }

    /* ==== Topic 15 */
    {
DIAGRAMS["fd15-trace"] = diagram("A Trace Shows Where One Report Spent Its Time", 284, () => {
    const x0 = 180, f = 92; /* pixels per second */
    let s = "";
    [["report FR-48213", 0, 5.1, "b", "about 5.1 s"], ["find asset", 0, 0.2, "b", "0.2 s"], ["asset history", 0.2, 0.6, "b", "0.4 s"],
        ["procedure", 0.6, 0.9, "b", "0.3 s"], ["model call", 0.9, 5.0, "a", "4.1 s"], ["save draft", 5.0, 5.1, "b", "0.1 s"]].forEach(([name, from, to, k, t], i) => {
        const y = 48 + i * 26;
        s += note(i ? 34 : 18, y + 14, name, i ? "" : "w") + bar(x0, f, from, to, y, to - from > 2 ? t : "", k, 20);
        if (to - from <= 2) s += note(x0 + to * f + 8, y + 14, t);
    });
    return s + axis(x0, f, 206, [0, 1, 2, 3, 4, 5], "s") ;
}, "One trace ID joins the six spans. Start looking at the longest one", "a");

DIAGRAMS["fd15-golden"] = diagram("Four Signals Say Four Different Things", 280, () => {
    const one = (x, y, title, big, small, k) => box(x, y, 338, 82, k) + note(x + 16, y + 22, title, k) +
        mid(x + 169, y + 48, big, "w", 13) + mid(x + 169, y + 68, small, "", 10);
    return one(14, 42, "LATENCY: how long?", "proposal within 30 s", "count failed requests apart", "a") +
        one(368, 42, "TRAFFIC: how much?", "60 reports an hour, storm 240", "1 a minute, storm 4 a minute", "b") +
        one(14, 132, "ERRORS: what fails?", "timeout, cut off, refusal", "also: success with a wrong answer", "r") +
        one(368, 132, "SATURATION: how full?", "storm: 24,000 input tokens a minute", "uncached; Bedrock counts output x10", "p");
}, "Each signal can be fine while another one is failing", "b");

DIAGRAMS["fd15-record"] = diagram("The Record Keeps Numbers and IDs, Not People", 280, () => {
    let s = panel(14, 40, 230, 180, "THE CALL IN MEMORY", "b") + panel(470, 40, 236, 180, "THE LOG RECORD", "g");
    ["report ID", "model, stop reason", "latency, 4 token counts"].forEach((t, i) => {
        const y = 82 + i * 36;
        s += card(30, y, 198, 28, t, "b", 11) + card(486, y, 204, 28, t, "g", 11) + arr(232, y + 14, 480, y + 14, "g");
    });
    s += card(30, 190, 198, 24, "caller name, API key", "r", 11) + arr(232, 202, 340, 202, "r") + cross(352, 202, "r") + note(366, 206, "dropped", "r");
    return s + mid(355, 74, "copy by name", "p");
}, "List what to keep: a new secret field then stays out by default", "g");

DIAGRAMS["fd15-budget"] = diagram("99.5% Leaves Room for 38 Bad Reports in 28 Days", 250, () => {
    const x0 = 210, f = 3.6; /* pixels per report */
    let s = note(18, 68, "error budget", "w") + bar(x0, f, 0, 38, 52, "38", "g", 24);
    s += note(18, 108, "example four weeks", "w") + bar(x0, f, 0, 45, 92, "45", "a", 24) + note(x0 + 45 * f + 10, 108, "118%: over", "a");
    s += note(18, 148, "30 min storm outage", "w") + bar(x0, f, 0, 120, 132, "120", "r", 24) + note(x0 + 120 * f - 4, 172, "316% of the budget", "r", "end");
    s += seg(x0 + 38 * f, 46, x0 + 38 * f, 164, "g", "4 4");
    return s + axis(x0, f, 182, [0, 38, 60, 90, 120]);
}, "0.5% of about 7,600 reports = 38 that may be late or missing", "a");

DIAGRAMS["fd15-quality"] = diagram("An Approval Is a Hint, a Labelled Sample Is a Measure", 290, () => {
    let s = card2(20, 112, 130, 50, "Draft", "shown to desk", "b");
    s += card2(232, 46, 190, 48, "Approved unchanged", "right, or unread?", "g");
    s += card2(232, 112, 190, 48, "Text edited", "priority kept", "b");
    s += card2(232, 178, 190, 48, "Priority changed", "reason required", "a");
    s += arr(152, 124, 228, 72, "g") + arr(152, 136, 228, 136, "b") + arr(152, 150, 228, 200, "a");
    s += card2(516, 46, 186, 48, "Sample of drafts", "labelled blind by seniors", "p") + arr(424, 70, 512, 70, "p", "5 4");
    s += card2(516, 178, 186, 48, "New eval cases", "personal data removed", "g") + arr(424, 202, 512, 202, "g") + arr(609, 96, 609, 174, "p");
    return s + mid(466, 62, "also sample", "p", 9.6) + note(618, 140, "mistakes", "p");
}, "Only the labelled sample says how often the priority was wrong", "p");

DIAGRAMS["fd15-cost"] = diagram("A Cache That Is Never Read Costs More Than No Cache", 236, () => {
    const x0 = 180, f = 21000; /* pixels per dollar */
    let s = "";
    [["prefix read", 0.00745, "g", "$0.00745"], ["no caching", 0.016, "a", "$0.016"], ["written every call", 0.01825, "r", "$0.01825"]].forEach(([name, v, k, t], i) => {
        const y = 46 + i * 36;
        s += note(18, y + 17, name, "w") + bar(x0, f, 0, v, y, "", k, 24) + note(x0 + v * f + 10, y + 17, t, k);
    });
    return s + note(x0, 168, "one report: 6,000 input and 400 output tokens, first-party list price");
}, "Watch the four token fields: the bill shows a broken cache late", "r");
    }

    /* ==== Topic 16 */
    {
DIAGRAMS["fd16-owners"] = diagram("Every Moving Part Has One Name Beside It", 310, () => {
    const rows = [
        ["Code and data loads", "service, export, index", "Lukas Brandt", "g"],
        ["Priority rules, labels", "what a right answer is", "Ines Carvalho", "p"],
        ["Access", "who gets in", "Priya Nair", "b"],
        ["Budget and support", "money, go/no-go", "Tom Reiner", "a"],
    ];
    let s = note(150, 28, "moving part", "", "middle") + note(560, 28, "one named owner", "", "middle");
    rows.forEach(([part, sub, who, k], i) => {
        const y = 40 + i * 54;
        s += card2(30, y, 240, 44, part, sub, "s") + arr(274, y + 22, 436, y + 22, k) + card(440, y, 240, 44, who, k);
    });
    return s;
}, "If a line has two names or none, nobody is watching that part", "g");

DIAGRAMS["fd16-prr"] = diagram("A Line Without Evidence Keeps the Gate Shut", 300, () => {
    const rows = [["architecture", "diagram", "g"], ["monitoring", "dashboard", "g"], ["emergency", "drill, week 11", "g"],
        ["capacity", "missing", "r"], ["change", "missing", "r"], ["performance", "budget alarm", "g"]];
    let s = note(100, 26, "review area", "", "middle") + note(320, 26, "evidence", "", "middle");
    rows.forEach(([area, proof, k], i) => {
        const y = 36 + i * 35;
        s += card(30, y, 140, 28, area, "b") + arr(174, y + 14, 236, y + 14, k) + pill(240, y, 160, 28, proof, k);
    });
    s += curve("M406 156 L486 140", "a");
    s += card2(490, 108, 200, 56, "4 of 6 proven", "2 lines still open", "a") + arr(590, 168, 590, 196, "r") + card(510, 200, 160, 40, "not ready", "r");
    return s;
}, "The review asks what somebody has seen work, not what people believe", "a");

DIAGRAMS["fd16-runbook"] = diagram("The Runbook Limits the Harm Before It Hunts the Cause", 236, () => {
    let s = card2(20, 40, 150, 50, "Alert", "no-proposals", "r") + arr(174, 65, 204, 65, "a");
    s += card2(208, 40, 150, 50, "Check", "errors, replica", "b") + arr(362, 65, 392, 65, "a");
    s += card2(396, 40, 150, 50, "Limit the harm", "proposals off", "a") + arr(550, 65, 580, 65, "a");
    s += card2(584, 40, 116, 50, "Desk", "triages by hand", "g");
    s += arr(471, 94, 471, 122, "a") + card2(396, 126, 150, 50, "Find the cause", "what changed?", "p") + arr(392, 151, 362, 151, "a");
    s += card2(208, 126, 150, 50, "Roll back", "last release", "g") + arr(204, 151, 174, 151, "a") + card2(20, 126, 150, 50, "Close", "30 min in time", "g");
    return s;
}, "Protect the desk first: the cause can be found once nobody is waiting on it", "a");

DIAGRAMS["fd16-transfer"] = diagram("The Lead Moves to Lukas While You Can Still Catch Him", 292, () => {
    const cols = [["Weeks 3–8", "build together", "both", "b"], ["Weeks 9–10", "deploy", "you, then Lukas", "b"], ["Week 11", "he shadows", "you", "a"], ["Week 12", "he leads", "Lukas", "g"], ["After", "you back up", "Lukas", "g"]];
    let s = note(20, 30, "plan of the pilot") + note(360, 214, "below: who takes the alerts and the lead", "", "middle");
    cols.forEach(([when, what, lead, k], i) => {
        const x = 16 + i * 140;
        s += card2(x, 46, 128, 50, when, what, k) + arr(x + 64, 100, x + 64, 158, k) + pill(x, 162, 128, 32, lead, k, 11);
        if (i < 4) s += arr(x + 130, 71, x + 138, 71, "a");
    });
    return s + note(360, 214 + 16, "a short shadow: keep the backup period in writing", "r", "middle");
}, "He has led a rollback while you sat beside him, not for the first time at night", "g");

DIAGRAMS["fd16-decay"] = diagram("The Code Stands Still While Its Surroundings Move", 300, () => {
    let s = card2(260, 100, 200, 60, "Your code", "unchanged since week 12", "s");
    s += card2(20, 24, 200, 50, "Model", "moved to Legacy", "r") + card2(500, 24, 200, 50, "WorkTrack export", "new code: PVC", "r");
    s += card2(20, 188, 200, 50, "Procedure OP-112", "revised, index old", "r") + card2(500, 188, 200, 50, "Fault Desk", "new kinds of report", "r");
    s += arr(222, 62, 284, 96, "r") + arr(498, 62, 436, 96, "r") + arr(222, 200, 284, 164, "r") + arr(498, 200, 436, 164, "r");
    return s + note(360, 208, "answers get", "r", "middle") + note(360, 224, "worse, quietly", "r", "middle");
}, "No commit, no error, and still a different system a few months later", "r");

DIAGRAMS["fd16-alarms"] = diagram("Each Way of Decaying Gets Its Own Tripwire", 320, () => {
    const rows = [["Model retired", "status is LEGACY"], ["Export stops", "load older than 26 h"], ["Data changes", "unknown code > 0"], ["Procedure revised", "index is older"], ["Quality slips", "weekly eval, edit rate"]];
    let s = note(115, 26, "way of decaying", "", "middle") + note(385, 26, "what the check watches", "", "middle");
    rows.forEach(([way, check], i) => {
        const y = 36 + i * 45;
        s += card(30, y, 170, 34, way, "r") + arr(204, y + 17, 276, y + 17, "a") + card(280, y, 210, 34, check, "p") + arr(494, y + 17, 556, 142, "a");
    });
    return s + card2(560, 116, 140, 52, "Lukas", "alert + runbook", "g");
}, "A check that nobody receives is not a tripwire", "p");
    }

    /* ==== Topic 17 */
    {
DIAGRAMS["fd17-path"] = diagram("One Report Crosses Everything Basic Taught", 374, () => {
    let s = panel(14, 6, 692, 94, "FIRST: DECIDE WHAT TO BUILD", "p");
    [["Role and loop", "topics 1, 2"], ["Discovery", "topic 3"], ["Scope", "topic 4"], ["First demo", "topic 5"]].forEach(([a, b], i) => {
        s += card2(28 + i * 170, 46, 154, 46, a, b, "p") + (i ? arr(16 + i * 170, 69, 24 + i * 170, 69, "p") : "");
    });
    s += panel(14, 108, 692, 100, "THEN: ONE REPORT, FR-48213", "a");
    [["Check user", "topic 12"], ["Fetch facts", "topics 6, 7, 9"], ["Propose P1", "topics 8, 10"], ["Approve", "a person, topic 10"], ["Write order", "topic 6"]].forEach(([a, b], i) => {
        s += card2(28 + i * 136, 150, 120, 48, a, b, i === 3 ? "g" : "a") + (i ? arr(16 + i * 136, 174, 24 + i * 136, 174, "a") : "");
    });
    s += panel(14, 216, 692, 98, "AROUND IT: SAFE, RUNNING, OWNED", "b");
    [["Evals", "topic 11"], ["Review", "topic 13"], ["Deploy", "topic 14"], ["Watch", "topic 15"], ["Hand over", "topic 16"]].forEach(([a, b], i) => {
        s += card2(28 + i * 136, 258, 120, 46, a, b, "b");
    });
    return s;
}, "The model call is one box of many: the rest makes its answer usable and trusted", "a");

DIAGRAMS["fd17-status"] = diagram("A Met Release Bar Is Not a Met Pilot", 262, () => {
    let s = panel(14, 14, 338, 188, "SHOWN BEFORE GO-LIVE", "g");
    s += card2(34, 52, 298, 46, "190 of 200 golden cases", "the bar was 190", "g");
    s += card2(34, 106, 298, 46, "8 of 8 P1 reports", "the bar was 8", "g");
    s += mid(183, 174, "past reports, labelled by two dispatchers", "");
    s += panel(368, 14, 338, 188, "ONLY LIVE WORK CAN SHOW", "a");
    s += card2(388, 46, 298, 44, "Triage: 6 min to 2 min", "median, target", "a");
    s += card2(388, 96, 298, 44, "Wrong priority: 9% to 3%", "or less, target", "a");
    s += card2(388, 146, 298, 44, "99.5% within 30 s", "readable on day 98", "s");
    return s;
}, "Past cases decide the release; live numbers decide whether the pilot worked", "a");
    }

    /* ==== Topic 18 */
    {
DIAGRAMS["fd18-margins"] = diagram("Field Work Pulls a Software Margin Towards a Services One", 250, () => {
    const x0 = 170, f = 5.6;
    const row = (y, label, from, to, text, k) => note(20, y + 18, label, "w", "start", 11) + bar(x0, f, from, to, y, text, k);
    let s = row(56, "Services firm", 30, 50, "30–50%", "r");
    s += row(96, "Many AI companies", 50, 60, "50–60%", "a");
    s += row(136, "Software firm", 60, 80, "60–80%+", "g");
    s += axis(x0, f, 176, [0, 20, 40, 60, 80], "%");
    return s + note(x0, 40, "gross margin, as published by a16z in February 2020");
}, "More hand work per euro of revenue means a lower gross margin", "a");

DIAGRAMS["fd18-effort"] = diagram("The Licence Is the Same, the Field Effort Decides the Margin", 284, () => {
    const x0 = 150, f = 0.82;
    const row = (y, weeks, margin, k) => {
        const field = weeks * 4;
        return note(20, y + 18, `${weeks} person-weeks`, "w", "start", 11)
            + bar(x0, f, 0, 120, y, "120k", "s")
            + bar(x0, f, 120, 120 + field, y, `${field}k`, "a")
            + bar(x0, f, 120 + field, 600, y, `${480 - field}k left`, "g")
            + note(x0 + 600 * f + 10, y + 18, margin, k, "start", 11.5);
    };
    let s = note(x0, 40, "€600,000: platform and support (grey), field effort (amber), gross profit (green)");
    s += row(52, 96, "16%", "r") + row(92, 48, "48%", "a") + row(132, 24, "64%", "g") + row(172, 12, "72%", "g");
    return s + note(x0, 218, "€4,000 per person-week and 20% platform cost are assumed");
}, "Cutting field effort from 96 to 24 person-weeks lifts the margin from 16% to 64%", "g");

DIAGRAMS["fd18-units"] = diagram("One Fee, Three Units, Three Different Conversations", 252, () => {
    let s = card2(270, 20, 180, 48, "€600,000 a year", "the same fee", "b");
    s += arr(300, 70, 130, 106, "s") + arr(360, 70, 360, 106, "s") + arr(420, 70, 590, 106, "s");
    s += card2(30, 110, 200, 48, "€3,571 per seat", "a month, 14 seats", "r");
    s += card2(260, 110, 200, 48, "€6.07 per report", "98,800 a year", "a");
    s += card2(490, 110, 200, 48, "€91 per hour saved", "6,587 hours a year", "p");
    s += mid(130, 182, "\"that is one login?\"", "r") + mid(360, 182, "\"what about storms?\"", "a") + mid(590, 182, "\"is an hour worth that?\"", "p");
    return s;
}, "Pick the unit the buyer can predict and both sides can count", "a");

DIAGRAMS["fd18-qualify"] = diagram("Three Gates Before You Staff an Engagement", 344, () => {
    const gate = (y, label, sub) => card2(40, y, 250, 48, label, sub, "p");
    let s = gate(18, "1. Does the model fit?", "critical, few large, hard data");
    s += gate(96, "2. A leadership priority?", "top five, 3× to 10× better");
    s += gate(174, "3. Agent-shaped and ready?", "two checkpoints");
    s += arr(165, 68, 165, 92, "a") + mid(182, 84, "yes", "a") + arr(165, 146, 165, 170, "a") + mid(182, 162, "yes", "a");
    s += arr(165, 224, 165, 248, "g") + mid(182, 240, "yes", "g") + card(90, 252, 150, 34, "Staff the team", "g");
    s += arr(294, 42, 430, 42, "r") + mid(362, 34, "no", "r") + card2(434, 18, 250, 48, "Sell the product", "no forward deployment", "s");
    s += arr(294, 120, 430, 120, "r") + mid(362, 112, "no", "r") + card2(434, 96, 250, 48, "Find a bigger problem", "or walk away", "s");
    s += arr(294, 188, 430, 188, "r") + mid(362, 180, "not ready", "r") + card2(434, 166, 250, 44, "Delay list", "what must change", "a");
    s += arr(294, 208, 430, 238, "r") + mid(350, 238, "not agent-shaped", "r") + card2(434, 218, 250, 44, "Use another tool", "code, product or ML", "b");
    return s;
}, "Every \"no\" is cheap here and expensive in month three", "p");

DIAGRAMS["fd18-pilot"] = diagram("A Pilot Converts When the Decision Is Designed In", 280, () => {
    let s = panel(16, 16, 336, 208, "OPEN-ENDED DESIGN PARTNERSHIP", "r") + panel(368, 16, 336, 208, "PAID, BOUNDED PILOT", "g");
    s += card2(36, 62, 296, 46, "No fee, no end date", "low customer effort", "s") + arr(184, 110, 184, 128, "r");
    s += card2(36, 132, 296, 46, "The wish list grows", "free development shop", "r");
    s += mid(184, 202, "no day on which anyone decides", "r");
    s += card2(388, 62, 296, 46, "€180,000, 12 weeks", "named people, agreed measures", "b") + arr(536, 110, 536, 128, "a");
    s += card2(388, 132, 296, 46, "Results meeting, booked on day 1", "criteria met → €600,000 a year", "g");
    return s + mid(536, 202, "a date, a measure and a budget holder", "g");
}, "Agree the measure, the fee and the decision date before the first day", "g");

DIAGRAMS["fd18-trap"] = diagram("Reuse Is What Makes the Next Customer Cheaper", 262, () => {
    let s = panel(16, 16, 336, 190, "A FORK PER CUSTOMER", "r") + panel(368, 16, 336, 190, "SHARED CORE, SMALL CONFIG", "g");
    const x1 = 110, x2 = 462, f = 8;
    const row = (x, y, label, v, k) => note(x - 8, y + 18, label, "w", "end", 11) + bar(x, f, 0, v, y, `${v} pw`, k);
    s += row(x1, 62, "customer 1", 24, "r") + row(x1, 102, "customer 2", 24, "r") + row(x1, 142, "customer 3", 24, "r");
    s += row(x2, 62, "customer 1", 24, "g") + row(x2, 102, "customer 2", 14, "g") + row(x2, 142, "customer 3", 8, "g");
    return s + mid(184, 190, "total 72 person-weeks", "r") + mid(536, 190, "total 46 person-weeks", "g");
}, "Illustrative figures: watch person-weeks per deployment, customer by customer", "a");
    }

    /* ==== Topic 19 */
    {
DIAGRAMS["fd19-map"] = diagram("Every Decision Has One Owner, and Some Have a Blocker", 290, () => {
    let s = note(20, 26, "DECISION", "") + note(330, 26, "DECIDES", "", "middle") + note(580, 26, "CAN STOP IT", "", "middle");
    const row = (y, what, sub, owner, oSub, blk, bSub) => card2(20, y, 190, 44, what, sub, "b")
        + arr(212, y + 22, 244, y + 22, "s") + card2(248, y, 164, 44, owner, oSub, "g")
        + card2(490, y, 190, 44, blk, bSub, "r");
    s += row(38, "Go live", "week 11", "Tom Reiner", "sponsor", "Priya Nair", "no security yes, no data");
    s += row(90, "A disputed priority", "P1 or P2?", "Ines Carvalho", "champion", "Sam Whitfield", "may not use the tool");
    s += row(142, "Take over the system", "week 12", "Tom Reiner", "names the owner", "Lukas Brandt", "not ready to run it");
    s += row(194, "Buy the licence", "€600,000 a year", "Tom Reiner", "business yes", "Mirela Popa", "purchase process");
    return s;
}, "Green decides. Red can stop it without deciding anything", "p");

DIAGRAMS["fd19-sponsor"] = diagram("The Champion Has the Pain, the Sponsor Has the Power", 250, () => {
    let s = panel(20, 20, 250, 160, "CHAMPION: INES", "b");
    s += note(34, 78, "sees every wrong priority", "w") + note(34, 100, "judges a draft in seconds", "w") + note(34, 122, "cannot sign the licence", "r");
    s += panel(450, 20, 250, 160, "SPONSOR: TOM", "g");
    s += note(464, 78, "signed the €180,000 pilot", "w") + note(464, 100, "can unblock departments", "w") + note(464, 122, "will not read 200 cases", "r");
    s += arr(274, 66, 446, 66, "b") + mid(360, 56, "evidence, one page", "b");
    return s + arr(446, 138, 274, 138, "g") + mid(360, 158, "priority and access", "g");
}, "Give each a different thing: drafts to Ines, state and decisions to Tom", "g");

DIAGRAMS["fd19-sceptic"] = diagram("An Objection Becomes a Test Case", 270, () => {
    let s = card2(20, 30, 200, 50, "Sam says", "“that one is wrong”", "a") + arr(222, 55, 256, 55, "a");
    s += card2(260, 30, 200, 50, "Write the case", "report, priority, reason", "p") + arr(462, 55, 496, 55, "a");
    s += card2(500, 30, 200, 50, "Run it", "today's version", "b") + arr(600, 82, 600, 128, "a");
    s += card2(500, 132, 200, 50, "Fix, or say not yet", "with a date", "p") + arr(496, 157, 464, 157, "a");
    s += card2(260, 132, 200, 50, "Show Sam", "next week", "g") + arr(256, 157, 224, 157, "g");
    s += card2(20, 132, 200, 50, "Next golden set", "gating set stays locked", "s");
    return s + mid(360, 204, "he sees an answer even when the answer is “it still fails”");
}, "Ask for the case that proves him right, then run it", "a");

DIAGRAMS["fd19-clocks"] = diagram("Questions First Asked in Week 9 Run Past Go-Live", 250, () => {
    const x0 = 180, f = 32;
    const row = (y, label, a, b, text, k) => note(16, y + 18, label, "w") + bar(x0, f, a, b, y, text, k);
    let s = row(30, "Asked in week 1", 0, 7, "7 weeks, done", "g") + row(74, "Asked in week 9", 8, 15, "same 7 weeks", "r");
    s += seg(x0 + 10 * f, 20, x0 + 10 * f, 124, "a", "5 4") + mid(x0 + 10 * f, 140, "go-live: week 11", "a");
    s += axis(x0, f, 158, [0, 2, 4, 6, 8, 10, 12, 14]);
    return s + note(16, 176, "weeks elapsed");
}, "7 weeks is an example. The review in weeks 9–10 should only confirm", "a");

DIAGRAMS["fd19-records"] = diagram("A Status Note Looks Forward, a Decision Log Looks Back", 262, () => {
    let s = panel(20, 16, 330, 186, "STATUS NOTE (week 6)", "a");
    s += note(34, 74, "Verdict:", "") + note(96, 74, "at risk", "r") + note(34, 98, "Measure:", "") + note(96, 98, "181 of 200, need 190", "w");
    s += note(34, 122, "Risk:", "") + note(96, 122, "one P1 case fails", "w") + note(34, 146, "Next:", "") + note(96, 146, "report on Friday", "w");
    s += note(34, 180, "question: are we on course?", "a");
    s += panel(370, 16, 330, 186, "DECISION LOG (D-07)", "p");
    s += note(384, 74, "Decided:", "") + note(448, 74, "no auto-dispatch for P1", "w") + note(384, 98, "By:", "") + note(448, 98, "Tom Reiner", "w");
    s += note(384, 122, "Why:", "") + note(448, 122, "pilot scope; desk alert exists", "w") + note(384, 146, "Reopen:", "") + note(448, 146, "after the pilot", "w");
    return s + note(384, 180, "question: why did we do that?", "p");
}, "This course's suggested forms, not a standard", "p");

DIAGRAMS["fd19-exec"] = diagram("Put the Answer First", 270, () => {
    let s = panel(20, 16, 330, 196, "WRITTEN AS A STORY", "r");
    s += layers(34, 62, 302, [["We tried a new rule paragraph", "", "s"], ["15 cases got better", "", "s"], ["Totals went up", "", "s"], ["One P1 case now fails", "read last", "r"]], 32, 4);
    s += panel(370, 16, 330, 196, "ANSWER FIRST", "g");
    return s + layers(384, 62, 302, [["Not releasable yet: a P1 fails", "read first", "r"], ["181 of 200, need 190", "", "b"], ["Fix in progress, news Friday", "", "b"], ["No decision needed this week", "", "g"]], 32, 4);
}, "A busy reader may stop after line one. Make line one carry the news", "g");
    }

    /* ==== Topic 20 */
    {
DIAGRAMS["fd20-sort"] = diagram("Split Each Field Part Before You Move It", 300, () => {
    let s = note(20, 22, "From Tarn Valley Water") + note(230, 22, "General shape: may travel", "g") + note(474, 22, "Local detail: stays", "a");
    const rows = [
        ["Approval step", "draft, approve, send once", "roles, P1 to P4", "g"],
        ["District permissions", "see only your own area", "faultdesk groups", "g"],
        ["WorkTrack connector", "look up before retry", "endpoint, CSV encoding", "g"],
        ["Rules, golden set", "nothing to share", "all of it", "s"],
    ];
    rows.forEach(([part, shape, local, k], i) => {
        const y = 34 + i * 52;
        s += card(20, y, 170, 40, part, "b") + arr(194, y + 20, 226, y + 20, "a");
        s += card(230, y, 220, 40, shape, k) + card(474, y, 226, 40, local, "a");
    });
    return s;
}, "Share the shape; names, rules and records stay with the customer", "g");

DIAGRAMS["fd20-homes"] = diagram("Put a Difference in the Cheapest Home That Holds It", 322, () => {
    const rows = [
        ["Only names or values?", "Settings", "level names, groups", "g"],
        ["Another system, same job?", "Extension point", "find and create order", "g"],
        ["Needed by many, new ability?", "Core change", "design for everybody", "b"],
        ["None of these, or no time?", "Fork", "every fix, per copy", "r"],
    ];
    let s = "";
    rows.forEach(([q, home, ex, k], i) => {
        const y = 14 + i * 64;
        s += card(40, y, 240, 44, q, "p") + arr(284, y + 22, 376, y + 22, k) + mid(330, y + 16, i === 3 ? "then" : "yes", k);
        s += card2(380, y, 300, 44, home, ex, k);
        if (i < 3) s += arr(160, y + 46, 160, y + 62, "s") + note(172, y + 58, "no");
    });
    return s;
}, "Ask from the top; a fork is the last home, with an owner and an end date", "a");

DIAGRAMS["fd20-forkcost"] = diagram("Sharing Loses With One Customer and Wins by Three", 300, () => {
    const x0 = 180, f = 1.9;
    let s = note(20, 20, "Hours a quarter: 6 changes, 4 h each, 1 h check per customer (made-up figures)");
    [[1, 24, 30], [3, 72, 42], [10, 240, 84]].forEach(([n, fork, core], i) => {
        const y = 34 + i * 62;
        s += note(20, y + 26, `${n} customer${n > 1 ? "s" : ""}`, "w");
        s += note(110, y + 16, "forks") + bar(x0, f, 0, fork, y + 4, `${fork} h`, "r", 18);
        s += note(110, y + 40, "shared") + bar(x0, f, 0, core, y + 28, `${core} h`, "g", 18);
    });
    return s + axis(x0, f, 222, [0, 60, 120, 180, 240], "h");
}, "Decide again when customer two signs: the answer changes", "a");

DIAGRAMS["fd20-channels"] = diagram("A Lesson Needs a Route and an Owner", 270, () => {
    let s = card2(20, 30, 160, 50, "Field note", "you: six answers", "b") + arr(184, 55, 268, 55, "a");
    s += card2(272, 30, 176, 50, "Product readout", "fortnightly at OpenAI", "p") + arr(452, 55, 536, 55, "a");
    s += card2(540, 30, 160, 50, "Joint design", "several field cases", "p") + arr(620, 84, 620, 140, "a");
    s += card2(540, 144, 160, 50, "Release", "product team owns it", "g") + arr(536, 169, 452, 169, "g");
    s += card2(272, 144, 176, 50, "First customer moves", "evals, then switch", "g") + arr(268, 169, 184, 169, "g");
    s += card2(20, 144, 160, 50, "Delete local code", "one version less", "g");
    return s + arr(100, 84, 100, 140, "s", "5 4") + note(112, 116, "no route: the lesson stays here", "r");
}, "A note that nobody is due to read changes nothing", "a");

DIAGRAMS["fd20-sources"] = diagram("Two Accounts of the Same Loop", 290, () => {
    let s = panel(20, 14, 332, 216, "FIELD WORK REACHES THE PRODUCT", "g") + panel(368, 14, 332, 216, "IT OFTEN DOES NOT", "r");
    s += card2(34, 60, 304, 46, "OpenAI, October 2026", "about itself: Presence, shared parts", "g");
    s += card2(34, 116, 304, 46, "Pragmatic Engineer, 2025", "OpenAI Agents SDK, a Ramp feature", "g");
    s += card2(34, 172, 304, 46, "Palantir careers page", "product engineers unify solutions", "g");
    s += card2(382, 60, 304, 46, "Pragmatic Engineer, 2026 update", "most FDEs seem not to contribute", "r");
    s += card2(382, 116, 304, 46, "Same author, March 2026", "two engineers: sales-like work", "r");
    return s + card2(382, 172, 304, 46, "SVPG (the warning, not a no)", "easier to say than to do", "a");
}, "No source measures the share, so quote each one by name", "a");

DIAGRAMS["fd20-leverage"] = diagram("The Loop Closes Only When the First Customer Moves Too", 252, () => {
    let s = card2(20, 40, 150, 50, "Field build", "Tarn, local code", "a") + arr(174, 65, 204, 65, "a");
    s += card2(208, 40, 150, 50, "Product feature", "shared by all", "p") + arr(362, 65, 392, 65, "a");
    s += card2(396, 40, 150, 50, "Tarn upgrades", "golden set first", "g") + arr(550, 65, 580, 65, "g");
    s += card2(584, 40, 116, 50, "Old code", "deleted", "g");
    s += arr(283, 94, 283, 136, "r", "5 4") + note(295, 120, "stop here", "r");
    return s + card2(208, 140, 150, 50, "Tarn stays behind", "two versions to fix", "r");
}, "Plan the move back when you plan the feature", "g");
    }

    /* ==== Topic 21 */
    {
DIAGRAMS["fd21-ladder"] = diagram("All 14 Used It, Yet 342 Reports Went Round It", 250, () => {
    const x0 = 168, f = 0.25;
    const row = (y, label, n, text, k) => note(20, y + 18, label, "w") + bar(x0, f, 0, n, y, text, k);
    let s = note(20, 30, "Active dispatchers: 14 of 14", "a");
    s += row(48, "All reports", 1900, "1,900", "b") + row(86, "Draft decided", 1558, "1,558 = 82%", "a");
    s += row(124, "Used unchanged", 1387, "1,387 = 89% of decided", "g");
    return s + note(20, 178, "By hand: 342 reports (18%)", "r");
}, "Count the share of reports, not the number of people who have tried it", "a");

DIAGRAMS["fd21-events"] = diagram("The Log Sees the Assistant, WorkTrack Sees the Rest", 262, () => {
    let s = card2(20, 30, 170, 48, "Report arrives", "log: received", "b") + arr(192, 54, 244, 54, "a");
    s += card2(248, 30, 190, 48, "Draft approved", "log: approved", "g") + arr(440, 54, 512, 100, "g");
    s += arr(105, 80, 105, 134, "s") + card2(20, 138, 170, 48, "Order by hand", "only in WorkTrack", "r");
    s += arr(192, 162, 244, 162, "p") + card2(248, 138, 190, 48, "Nightly match", "no report ID of ours", "p");
    s += arr(440, 162, 512, 122, "p");
    return s + card2(516, 86, 184, 50, "Week 12 count", "1,558 + 342 = 1,900", "a");
}, "Each report is counted once: through the assistant or without it", "a");

DIAGRAMS["fd21-accept"] = diagram("The Same 97% Can Mean Good Drafts or No Reading", 262, () => {
    let s = panel(20, 16, 332, 188, "SHIFT A", "g") + panel(368, 16, 332, 188, "SHIFT B", "r");
    s += card(40, 66, 292, 34, "97% approved unchanged", "g") + card(388, 66, 292, 34, "97% approved unchanged", "g");
    s += card(40, 112, 292, 34, "median 90 s to decide", "b") + card(388, 112, 292, 34, "median 4 s to decide", "r");
    s += mid(186, 176, "may have been read", "g") + mid(534, 176, "probably not read", "r");
    return s;
}, "Neither proves quality: a blind labelled sample does", "a");

DIAGRAMS["fd21-time"] = diagram("Triage Fell to 2.5 Minutes, Not Yet to 2", 226, () => {
    const x0 = 160, f = 74;
    const row = (y, label, v, text, k) => note(20, y + 18, label, "w") + bar(x0, f, 0, v, y, text, k);
    return row(22, "Baseline", 6, "6 min", "r") + row(62, "Week 12 median", 2.5, "2.5 min", "a") + row(102, "Target", 2, "2 min", "g") + axis(x0, f, 146, [0, 1, 2, 3, 4, 5, 6], "min");
}, "Better by 3.5 minutes, short of the target by half a minute", "a");

DIAGRAMS["fd21-report"] = diagram("A Report Says Met, Not Met or Not Yet Readable", 280, () => {
    const row = (y, name, measured, status, k) => card(20, y, 210, 36, name, "b") + card(246, y, 270, 36, measured, "s") + card(532, y, 168, 36, status, k);
    let s = note(20, 20, "criterion") + note(246, 20, "measured") + note(532, 20, "status");
    s += row(30, "Triage 6 → 2 min", "2.5 min median", "not met", "r");
    s += row(78, "Wrong priority 9 → 3%", "5% of 400 sampled", "not met", "r");
    s += row(126, "99.5% within 30 s", "14 of 28 days", "not yet readable", "a");
    return s + row(174, "Release bar 190 of 200", "190 of 200, P1 8 of 8", "met", "g");
}, "One line for every promise, including the ones you missed", "a");
    }

    /* ==== Topic 22 */
    {
DIAGRAMS["fd22-slot"] = diagram("The Slot Remembers What the Reader Has Confirmed", 270, () => {
    let s = note(40, 84, "older") + note(680, 84, "newer", "", "end");
    s += cells(["501", "502", "503", "504", "505", "506", "507", "508"], 40, 92, 80, { hl: { 0: "g", 1: "g", 2: "g", 3: "g", 4: "a", 5: "a", 6: "a", 7: "a" }, h: 34 });
    s += seg(360, 80, 360, 140, "p") + solid(290, 58, 140, 22, "slot: confirmed 504", "p");
    s += mid(200, 148, "may be freed", "g") + mid(200, 164, "the reader has these");
    s += mid(520, 148, "must be kept", "a") + mid(520, 164, "not yet confirmed");
    return s + card2(250, 168, 220, 44, "Connector reads from 505", "then confirms further", "b");
}, "If the reader stops, the confirmed position stops, and the kept part only grows", "a");

DIAGRAMS["fd22-snapshot"] = diagram("Note the Position First, Then Copy the Rows", 280, () => {
    let s = card2(20, 68, 160, 48, "1. Note position", "WAL at 500", "p") + arr(182, 92, 216, 92, "a");
    s += card2(220, 68, 230, 48, "2. Copy 260,000 rows", "read events, op r", "b") + arr(452, 92, 486, 92, "a");
    s += card2(490, 68, 210, 48, "3. Stream from 500", "op c, u, d", "g");
    s += card2(220, 164, 230, 48, "A dispatcher updates a row", "during the copy, at 512", "a");
    s += arr(452, 188, 595, 122, "a");
    return s + note(525, 184, "512 is after 500,") + note(525, 199, "so the stream has it");
}, "A change made during the copy is not lost: streaming starts before it", "g");

DIAGRAMS["fd22-partitions"] = diagram("One Key, One Partition, One Reader", 300, () => {
    let s = card2(16, 116, 130, 48, "Connector", "key = order id", "b");
    const row = (y, name, list, k) => note(230, y - 6, name, "w") + cells(list, 230, y, 62, { k, h: 30 });
    s += row(70, "partition 0", ["…203", "…203", "…206"], "b");
    s += row(132, "partition 1", ["…204", "…204", "…207"], "a");
    s += row(194, "partition 2", ["…205", "…208", "…205"], "b");
    s += arr(148, 130, 226, 88, "a") + arr(148, 140, 226, 147, "a") + arr(148, 150, 226, 208, "a");
    s += card2(520, 84, 170, 48, "Consumer A", "partitions 0 and 1", "g") + card2(520, 186, 170, 48, "Consumer B", "partition 2", "g");
    s += arr(420, 85, 516, 100, "g") + arr(420, 147, 516, 122, "g") + arr(420, 209, 516, 210, "g");
    return s + note(230, 244, "numbers are the ends of work order ids; …204 is WO-2026-118204");
}, "All events of one order stay in order; different orders run in parallel", "g");

DIAGRAMS["fd22-commit"] = diagram("Save the Offset After the Work, Not Before", 290, () => {
    let s = panel(14, 46, 338, 188, "COMMIT, THEN WORK", "r");
    s += card2(30, 98, 140, 46, "1. save offset 2", "committed", "p") + arr(172, 121, 194, 121, "r");
    s += card2(198, 98, 138, 46, "crash", "work not done", "r");
    s += card2(60, 170, 244, 46, "restart at offset 2", "“crew assigned” is lost", "r");
    s += panel(368, 46, 338, 188, "WORK, THEN COMMIT", "g");
    s += card2(384, 98, 140, 46, "1. apply event", "crew assigned", "b") + arr(526, 121, 548, 121, "a");
    s += card2(552, 98, 138, 46, "crash", "offset not saved", "a");
    return s + card2(414, 170, 244, 46, "restart at offset 1", "the event is applied again", "g");
}, "Choose the repeat over the loss, then make the repeat harmless", "g");

DIAGRAMS["fd22-outbox"] = diagram("One Transaction Writes the Approval and the Event", 290, () => {
    let s = card2(14, 112, 112, 48, "Approve", "draft-FR-48213", "b") + arr(128, 136, 160, 136, "a");
    s += panel(164, 52, 190, 168, "ONE TRANSACTION", "p");
    s += card2(180, 100, 158, 46, "approval", "who, which draft", "p") + card2(180, 158, 158, 46, "outbox", "evt-1", "a");
    s += arr(356, 181, 388, 181, "a");
    s += card2(392, 158, 134, 46, "Debezium", "event router", "b") + arr(528, 181, 560, 181, "a");
    s += card2(564, 158, 142, 46, "Kafka", "outbox topic", "b") + arr(635, 156, 635, 118, "a");
    s += card2(564, 68, 142, 46, "Importer", "checks first", "g") + arr(562, 91, 528, 91, "g");
    return s + card2(392, 68, 134, 46, "WorkTrack", "one order", "g");
}, "Both rows commit or neither does, so no approval can lose its event", "g");

DIAGRAMS["fd22-walgrowth"] = diagram("A Stopped Reader Keeps Every Byte of WAL", 262, () => {
    const x0 = 170, f = 20;
    const row = (y, label, gb, k, text) => note(20, y + 18, label, "w") + bar(x0, f, 0, gb, y, text, k);
    let s = row(62, "free disk", 24, "s", "24 GB") + row(100, "kept after 10 days", 20, "r", "20 GB, 4 left");
    s += row(138, "with a 10 GB limit", 10, "a", "10 GB, slot lost");
    return s + axis(x0, f, 180, [0, 5, 10, 15, 20, 24], "GB") + note(20, 50, "assumed: 2 GB of WAL a day");
}, "No limit risks the database; a limit risks the copy. An alert protects both", "a");
    }

    /* ==== Topic 23 */
    {
DIAGRAMS["fd23-night"] = diagram("A Bad File Stops Before the Table", 280, () => {
    let s = card2(16, 66, 128, 48, "CSV export", "02:00, WorkTrack", "b") + arr(146, 90, 184, 90, "a");
    s += card2(188, 66, 128, 48, "Raw tables", "loaded ~02:20", "b") + arr(318, 90, 356, 90, "a");
    s += card2(360, 66, 134, 48, "Checks", "age, count, tests", "p");
    s += arr(496, 80, 548, 68, "g") + mid(520, 62, "pass", "g");
    s += card2(552, 42, 152, 48, "Publish", "new asset_history", "g");
    s += arr(427, 116, 427, 160, "r") + note(440, 142, "fail", "r");
    s += card2(352, 164, 150, 48, "Keep yesterday's", "table unchanged", "a") + arr(504, 188, 548, 188, "r");
    s += card2(552, 164, 152, 48, "Alert", "tell a person", "r");
    return s + card2(16, 164, 300, 48, "get_asset_history", "reads only the published table", "s") + arr(350, 200, 320, 200, "s", "5 4");
}, "Readers never see a file that failed its checks", "g");

DIAGRAMS["fd23-freshness"] = diagram("A Fresh Load Can Carry Old Data", 270, () => {
    const col = (x, title, newest, k, verdict) => panel(x, 44, 338, 170, title, k)
        + card2(x + 14, 92, 148, 46, "_loaded_at", "25 min ago", "g") + card2(x + 176, 92, 148, 46, "newest dt_open", newest, k)
        + pill(x + 14, 156, 148, 26, "passes", "g") + pill(x + 176, 156, 148, 26, verdict, k);
    return col(14, "19 DEC, 02:45: NEW FILE", "18 December", "g", "passes")
        + col(368, "20 DEC: OLD FILE AGAIN", "18 December", "r", "fails: too old");
}, "Ask when it was loaded, and also how new the newest record is", "a");

DIAGRAMS["fd23-tests"] = diagram("Severity Decides Whether the Table Is Rebuilt", 270, () => {
    const row = (y, what, sev, k, out, sub) => card2(16, y, 210, 48, what[0], what[1], "b")
        + arr(228, y + 24, 276, y + 24, k) + pill(280, y + 10, 120, 28, sev, k)
        + arr(402, y + 24, 450, y + 24, k) + card2(454, y, 250, 48, out, sub, k);
    return note(16, 46, "what tonight's file holds") + note(280, 46, "severity") + note(454, 46, "asset_history")
        + row(56, ["wo_no twice", "test: unique"], "error", "r", "skipped", "yesterday's rows stay")
        + row(130, ["wo_type = S", "test: accepted_values"], "warn", "a", "built", "a person follows up the code");
}, "Stop the run for harm; warn for news", "a");

DIAGRAMS["fd23-strategies"] = diagram("The Strategy Decides What a Repeated Row Does", 290, () => {
    let s = card2(16, 60, 220, 48, "Held in the table", "…139102, 18 Dec, type L", "s");
    s += card2(484, 60, 220, 48, "Selected tonight", "…139102, 18 Dec, type B", "b");
    s += panel(14, 130, 338, 104, "APPEND", "r") + cells(["102 L", "102 B"], 93, 182, 90, { k: "r", h: 32 });
    s += panel(368, 130, 338, 104, "MERGE OR DELETE+INSERT", "g") + cells(["102 B"], 492, 182, 90, { k: "g", h: 32 });
    s += arr(126, 110, 150, 126, "r") + arr(594, 110, 570, 126, "g");
    return s + mid(360, 80, "same wo_no,") + mid(360, 96, "corrected type");
}, "With a key and an upsert, one work order stays one row", "g");

DIAGRAMS["fd23-drift"] = diagram("One New Column, Four Behaviours", 300, () => {
    let s = card2(16, 126, 170, 48, "Model adds", "priority_cd", "b");
    const row = (y, name, what, sub, k) => pill(262, y + 9, 170, 26, name, k) + card2(468, y, 236, 46, what, sub, k)
        + arr(188, 150, 258, y + 22, k) + arr(434, y + 22, 464, y + 22, k);
    s += row(36, "ignore (default)", "column left out", "no error, no warning", "r");
    s += row(90, "fail", "run stops", "a person decides", "a");
    s += row(144, "append_new_columns", "column added", "empty for old rows", "g");
    s += row(198, "sync_all_columns", "added; missing removed", "empty for old rows", "p");
    return s;
}, "No setting fills history: that needs an update or a rebuild", "a");

DIAGRAMS["fd23-clock"] = diagram("One Local Time, Two Moments", 270, () => {
    let s = note(16, 82, "UTC", "w") + note(16, 172, "Paris", "w");
    s += cells(["00:00", "00:30", "01:00", "01:30", "02:00"], 110, 62, 118, { k: "b", h: 32, hl: { 1: "a", 3: "a" } });
    s += cells(["02:00", "02:30", "02:00", "02:30", "03:00"], 110, 152, 118, { k: "s", h: 32, hl: { 1: "r", 3: "r" } });
    s += arr(287, 96, 287, 148, "a") + arr(523, 96, 523, 148, "a");
    s += mid(287, 206, "first 02:30 (UTC+2)", "r") + mid(523, 206, "second 02:30 (UTC+1)", "r");
    return s + mid(405, 48, "night of 25 October 2026");
}, "A local time without a zone cannot say which of the two it means", "r");

DIAGRAMS["fd23-partial"] = diagram("Count Before You Swap", 280, () => {
    let s = note(16, 62, "published (18 Dec)", "w") + bar(170, 0.0022, 0, 212000, 46, "212,000", "g");
    s += note(16, 104, "staged (19 Dec)", "w") + bar(170, 0.0022, 0, 118000, 88, "118,000", "r");
    s += card2(170, 138, 220, 48, "Drop: 44.3%", "limit: 1%", "p") + arr(392, 162, 446, 162, "r");
    s += card2(450, 138, 254, 48, "Swap refused", "readers keep 18 Dec", "a");
    return s + note(170, 212, "every row parses, yet 94,000 are missing");
}, "A short file is caught by counting, not by parsing", "r");
    }

    /* ==== Topic 24 */
    {
DIAGRAMS["fd24-keys"] = diagram("Glued Without a Boundary, Two Visits Become One", 268, () => {
    let s = card2(16, 34, 150, 50, "Visit A", "WO-1, crew 23", "b") + card2(16, 126, 150, 50, "Visit B", "WO-12, crew 3", "b");
    s += note(222, 26, "glued: wo + crew", "r") + note(486, 26, "encoded list", "g");
    s += card(222, 85, 150, 40, "WO-123", "r");
    s += arr(170, 62, 218, 94, "r") + arr(170, 150, 218, 114, "r");
    s += card(486, 40, 190, 40, '["WO-1","23"]', "g") + card(486, 132, 190, 40, '["WO-12","3"]', "g");
    s += curve("M 170 46 C 300 20, 380 58, 482 58", "g") + curve("M 170 166 C 300 200, 380 152, 482 152", "g");
    return s + mid(297, 142, "one key, two visits", "r") + mid(581, 104, "two keys, as it should be", "g");
}, "A composite key must keep the boundary between its parts", "r");

DIAGRAMS["fd24-links"] = diagram("A Relationship With Its Own Facts Becomes an Object", 306, () => {
    let s = note(16, 26, "foreign key: one asset per order", "w");
    s += card2(230, 14, 150, 46, "WorkOrder", "assetId", "b") + arr(382, 37, 516, 37, "b") + card2(520, 14, 150, 46, "Asset", "MAIN-N-0417", "g");
    s += note(16, 100, "join table: many to many", "w");
    s += card2(230, 88, 110, 46, "Procedure", "OP-112", "b") + card2(384, 88, 112, 46, "pairs", "opId, assetId", "p") + card2(540, 88, 130, 46, "Asset", "MAIN-N-0417", "g");
    s += arr(380, 111, 344, 111, "p") + arr(500, 111, 536, 111, "p");
    s += note(16, 188, "object in the middle", "w") + note(16, 204, "it has facts of its own", "");
    s += card2(230, 180, 110, 46, "Crew", "N-2", "b") + card(384, 172, 112, 62, "CrewVisit", "a") + card2(540, 180, 130, 46, "WorkOrder", "WO-2026-118204", "g");
    s += arr(380, 203, 344, 203, "a") + arr(500, 203, 536, 203, "a");
    return s + mid(440, 250, "arrivedAt, lead: stored on the visit", "a");
}, "Pick the storage by what you must say about the link, not only by what you join", "b");

DIAGRAMS["fd24-writeback"] = diagram("The Outside Write Comes First and Can Still Split", 322, () => {
    let s = lanes([[130, "Action", "b"], [390, "WorkTrack", "p"], [610, "Object store", "g"]], 262);
    s += msg(130, 390, 76, "1. create order (writeback)", "a") + msg(390, 130, 108, "WO-2026-118204", "g");
    s += msg(130, 610, 144, "2. save draft as approved", "r") + cross(596, 144, "r") + solid(566, 154, 88, 18, "save fails", "r");
    s += solid(332, 176, 116, 20, "order exists", "g") + solid(538, 176, 144, 20, "still “sending”", "r");
    s += msg(130, 390, 226, "3. find external_ref FR-48213", "a", "5 4") + msg(390, 130, 254, "found: mark approved", "g", "5 4");
    return s;
}, "Look the order up before any retry, or WorkTrack may get a second one", "a");

DIAGRAMS["fd24-conflict"] = diagram("Under the Default, an Edited Property Stops Listening", 286, () => {
    let s = note(16, 26, "MAIN-N-0418 material", "w");
    const xs = [150, 290, 430, 570];
    ["Monday", "Tuesday", "Wednesday", "Next year"].forEach((d, i) => { s += mid(xs[i] + 60, 26, d, ""); });
    s += note(16, 66, "export says") + note(16, 122, "desk edit") + note(16, 178, "app shows");
    ["CI", "CI", "CI", "PE (relined)"].forEach((v, i) => { s += card(xs[i], 44, 120, 36, v, "b"); });
    s += card(xs[0], 100, 120, 36, "none", "s") + card(xs[1], 100, 120, 36, "set to DI", "a");
    s += card(xs[2], 100, 120, 36, "DI stays", "a") + card(xs[3], 100, 120, 36, "DI stays", "a");
    ["CI", "DI", "DI", "DI"].forEach((v, i) => { s += card(xs[i], 156, 120, 36, v, i ? "a" : "b"); });
    return s + mid(630, 214, "PE is ignored", "r");
}, "Right for a correction; a trap when the source later learns something new", "a");

DIAGRAMS["fd24-migrate"] = diagram("A Breaking Change Needs a Path for the Edits", 262, () => {
    let s = "";
    [["1. Expand", "add pipeMaterial", "b"], ["2. Move", "edits to new name", "a"], ["3. Switch", "readers use new", "p"], ["4. Contract", "drop material", "g"]].forEach(([a, b, k], i) => {
        const x = 16 + i * 178;
        s += card2(x, 24, 154, 50, a, b, k);
        if (i < 3) s += arr(x + 156, 49, x + 174, 49, "a");
    });
    s += note(16, 112, "one-step rename instead:", "w");
    s += card2(16, 124, 190, 48, "edit: material = DI", "MAIN-N-0418", "a") + arr(210, 148, 296, 148, "r");
    s += card2(300, 124, 190, 48, "reads pipeMaterial", "finds no edit", "r") + arr(494, 148, 566, 148, "r") + card(570, 126, 132, 44, "shows CI", "r");
    return s + mid(400, 192, "correction lost without an error", "r");
}, "Data can be loaded again; what people typed has to be carried across", "g");

DIAGRAMS["fd24-security"] = diagram("A Row Filter Ends at the Read", 290, () => {
    let s = card2(16, 36, 160, 50, "report_contacts", "row policy", "p") + card2(16, 170, 160, 50, "Contractor c-07", "no contact access", "s");
    s += arr(96, 166, 96, 92, "r") + cross(96, 128, "r") + note(108, 132, "direct read blocked", "r");
    s += card2(256, 36, 150, 50, "Model context", "Ines may read", "a") + arr(178, 61, 252, 61, "a") + mid(215, 52, "read", "a");
    s += card2(486, 36, 200, 50, "Order description", "name and address", "r") + arr(408, 61, 482, 61, "r") + mid(445, 52, "write", "r");
    s += card2(486, 170, 200, 50, "Contractor c-07", "reads the order", "s") + arr(586, 90, 586, 166, "r");
    return s + note(576, 132, "allowed: no filter here", "r", "end");
}, "A policy guards one table; a label must travel to guard the copies", "r");
    }

    /* ==== Topic 25 */
    {
DIAGRAMS["fd25-roles"] = diagram("One Client per Server, and the Host Sits in the Middle", 270, () => {
    let s = panel(20, 16, 310, 196, "HOST: FAULT DESK ASSISTANT", "p");
    s += card2(36, 98, 116, 48, "Model + rules", "context, consent", "p");
    s += card2(206, 60, 110, 48, "Client A", "one server", "b") + card2(206, 142, 110, 48, "Client B", "one server", "b");
    s += arr(154, 112, 202, 86, "a") + arr(154, 132, 202, 164, "a");
    s += card2(480, 60, 220, 48, "WorkTrack server", "assets, work orders", "g") + card2(480, 142, 220, 48, "Procedure server", "640 documents", "g");
    s += arr(318, 84, 476, 84, "b") + mid(405, 76, "JSON-RPC", "b");
    s += arr(318, 166, 476, 166, "b") + mid(405, 158, "JSON-RPC", "b");
    return s + cross(500, 125, "r") + mid(595, 129, "no link between servers", "r");
}, "Servers see only what the host sends them", "p");

DIAGRAMS["fd25-primitives"] = diagram("Ask Who Decides, Then Pick the Primitive", 268, () => {
    const row = (y, who, what, call, ex, k) => card(20, y, 180, 44, who, k) + arr(202, y + 22, 224, y + 22, k)
        + card2(228, y, 190, 44, what, call, k) + arr(420, y + 22, 452, y + 22, k) + card(456, y, 244, 44, ex, "s");
    return row(20, "The model decides", "Tool", "tools/call", "worktrack_find_assets", "a")
        + row(86, "The application decides", "Resource", "resources/read", "procedure OP-112", "b")
        + row(152, "The person decides", "Prompt", "prompts/get", "/triage FR-48213", "g");
}, "Same server, three kinds of control", "a");

DIAGRAMS["fd25-stateless"] = diagram("Without a Session, Any Instance Can Answer", 290, () => {
    let s = panel(20, 16, 334, 216, "UP TO 2025-11-25", "r") + panel(366, 16, 334, 216, "2026-07-28", "g");
    s += card(36, 68, 110, 40, "Client", "b") + card(228, 62, 110, 40, "Instance A", "a") + card(228, 152, 110, 40, "Instance B", "s");
    s += arr(148, 82, 224, 82, "a") + mid(186, 74, "initialize", "a");
    s += note(36, 206, "session ID ties you to A");
    s += arr(92, 112, 224, 170, "r", "5 4") + mid(130, 176, "B: unknown session", "r");
    s += card(382, 108, 110, 40, "Client", "b") + card(574, 62, 110, 40, "Instance A", "g") + card(574, 152, 110, 40, "Instance B", "g");
    s += arr(494, 116, 570, 86, "g") + arr(494, 140, 570, 170, "g");
    return s + note(382, 206, "each request: version + capabilities");
}, "State that must last travels as an argument, not as a session", "g");

DIAGRAMS["fd25-transports"] = diagram("Local Server: Pipes. Shared Server: One POST per Message.", 284, () => {
    let s = panel(20, 16, 320, 210, "STDIO", "b") + panel(356, 16, 344, 210, "STREAMABLE HTTP", "p");
    s += card2(40, 66, 110, 48, "Client", "parent", "b") + card2(214, 66, 110, 48, "Server", "child", "g");
    s += arr(152, 80, 210, 80, "a") + mid(182, 72, "stdin", "a") + arr(212, 102, 154, 102, "g") + mid(182, 118, "stdout", "g");
    s += arr(269, 116, 269, 154, "s", "5 4") + card(214, 158, 110, 36, "stderr: logs", "s");
    s += note(40, 214, "one JSON message per line");
    s += card2(372, 98, 90, 48, "Client", "POST /mcp", "b") + card(504, 100, 66, 44, "Proxy", "a");
    s += arr(464, 122, 500, 122, "a") + card(610, 62, 76, 40, "Inst. A", "g") + card(610, 144, 76, 40, "Inst. B", "g");
    s += arr(572, 114, 606, 88, "g") + arr(572, 132, 606, 160, "g");
    return s + note(372, 214, "headers: Mcp-Method, Mcp-Name");
}, "Choose by where the server runs: beside the user, or as a shared service", "p");

DIAGRAMS["fd25-mrtr"] = diagram("A Question to the User Is a Second Request, Not a Held Connection", 322, () => {
    let s = lanes([[100, "Dispatcher", "s"], [350, "Assistant (client)", "b"], [610, "WorkTrack server", "g"]], 256);
    s += msg(350, 610, 76, "id 1: find assets, Mill Lane", "b");
    s += msg(610, 350, 110, "input_required + requestState", "a", "5 4");
    s += msg(350, 100, 144, "which main?", "a");
    s += msg(100, 350, 178, "MAIN-N-0417", "g");
    s += msg(350, 610, 212, "id 2: same call + answer + state", "b");
    return s + msg(610, 350, 246, "complete: the asset", "g");
}, "The server can forget call 1: everything it needs comes back in call 2", "a");

DIAGRAMS["fd25-worktrack"] = diagram("The Model Gets the Reads; the Write Waits for a Person", 280, () => {
    let s = card(20, 46, 110, 44, "Model", "p") + card(20, 162, 110, 44, "Dispatcher", "a");
    s += card2(220, 16, 230, 46, "worktrack_find_assets", "model sees find_asset", "b");
    s += card2(220, 76, 230, 46, "worktrack_get_asset_history", "model sees get_asset_history", "b");
    s += card2(220, 160, 230, 48, "worktrack_create_work_order", "write, not offered to model", "r");
    s += arr(132, 62, 216, 40, "b") + arr(132, 74, 216, 98, "b");
    s += arr(132, 184, 216, 184, "a") + mid(175, 176, "approves", "a");
    s += card2(560, 88, 140, 48, "WorkTrack", "since 2003", "g");
    s += arr(454, 40, 556, 96, "b") + arr(454, 100, 556, 110, "b") + arr(454, 184, 556, 130, "a");
    return s + mid(520, 180, "one POST", "a");
}, "Separate reads from the one write, then control who can call it", "r");

DIAGRAMS["fd25-reach"] = diagram("Your Own Client Keeps the Server Off the Internet", 280, () => {
    let s = panel(20, 16, 680, 92, "CONNECTOR: THE VENDOR CALLS IN", "r");
    s += card(40, 56, 150, 38, "Claude API", "s") + arr(192, 75, 388, 75, "r") + mid(290, 67, "needs public HTTPS", "r");
    s += card(392, 56, 170, 38, "WorkTrack server", "r") + note(576, 80, "exposed");
    s += panel(20, 120, 680, 104, "OWN CLIENT: INSIDE THE UTILITY'S AWS ACCOUNT", "g");
    s += card2(40, 164, 190, 46, "Assistant", "host + MCP client", "p") + arr(232, 186, 388, 186, "g") + mid(310, 178, "private network", "g");
    return s + card(392, 166, 170, 40, "WorkTrack server", "g") + note(576, 190, "no inbound port");
}, "The price: you write the client loop yourself", "g");
    }

    /* ==== Topic 26 */
    {
DIAGRAMS["fd26-discovery"] = diagram("The Server Says Where to Sign In", 262, () => {
    let s = card2(20, 24, 190, 50, "1. Call with no token", "POST /mcp", "b") + arr(212, 49, 260, 49, "r");
    s += mid(236, 41, "401", "r");
    s += card2(264, 24, 190, 50, "2. Resource metadata", "names the issuer", "p") + arr(456, 49, 504, 49, "a");
    s += card2(508, 24, 192, 50, "3. Issuer metadata", "addresses + PKCE", "p");
    s += arr(604, 76, 604, 128, "a");
    s += card2(508, 132, 192, 50, "4. Sign in", "code flow with PKCE", "a") + arr(506, 157, 458, 157, "a");
    s += card2(264, 132, 190, 50, "5. Token", "for this server", "g") + arr(262, 157, 214, 157, "g");
    s += card2(20, 132, 190, 50, "6. Call again", "Bearer token", "g");
    return s + note(20, 204, "addresses in steps 2 to 4 come from the server: check them before fetching", "r");
}, "The client needs only the server's address; the rest is discovered and checked", "p");

DIAGRAMS["fd26-audience"] = diagram("One Token, One Server", 262, () => {
    let s = card2(20, 40, 210, 50, "Token A", "aud: worktrack-mcp…/mcp", "b");
    s += card2(20, 140, 210, 50, "Token B", "aud: workorders…/api", "s");
    s += card2(480, 40, 220, 50, "WorkTrack MCP server", "checks aud", "g");
    s += card2(480, 140, 220, 50, "Work-order API", "checks aud", "p");
    s += arr(232, 54, 476, 54, "g") + mid(356, 46, "200 accepted", "g");
    s += arr(232, 178, 476, 178, "g") + mid(356, 196, "200 accepted", "g");
    s += arr(232, 76, 476, 154, "r", "5 4") + arr(232, 154, 476, 76, "r", "5 4");
    s += solid(236, 82, 96, 20, "A: 401", "r") + solid(236, 130, 96, 20, "B: 401", "r");
    return s;
}, "A real signature is not enough: the audience must be this server", "g");

DIAGRAMS["fd26-passthrough"] = diagram("The Server Gets Its Own Token for the Next API", 306, () => {
    let s = panel(20, 12, 680, 100, "PASSTHROUGH (FORBIDDEN)", "r") + panel(20, 124, 680, 124, "TOKEN EXCHANGE", "g");
    s += card(40, 56, 120, 40, "Assistant", "b") + card(290, 56, 140, 40, "MCP server", "p") + card(560, 56, 120, 40, "Order API", "r");
    s += arr(162, 76, 286, 76, "a") + mid(224, 68, "token T1", "a");
    s += arr(432, 76, 556, 76, "r") + mid(494, 68, "T1 again", "r") + mid(494, 94, "wrong aud: 401", "r");
    s += card(40, 172, 120, 40, "Assistant", "b") + card(290, 172, 140, 40, "MCP server", "p") + card(560, 172, 120, 40, "Order API", "g");
    s += arr(162, 192, 286, 192, "a") + mid(224, 184, "token T1", "a");
    s += arr(432, 192, 556, 192, "g") + mid(494, 184, "token T2", "g") + mid(494, 210, "aud: order API", "g");
    return s + note(360, 232, "T2: sub = dispatcher u-2077, act = MCP server", "g", "middle");
}, "New audience, same person, and the server is named as actor", "g");

DIAGRAMS["fd26-poison"] = diagram("A Description Is Text the Model Obeys", 280, () => {
    let s = card2(20, 30, 200, 50, "Procedure server", "description changed", "r");
    s += card2(20, 156, 200, 50, "Your reviewed pin", "hash 3f… of whole tool", "p");
    s += card2(290, 94, 150, 50, "Host compares", "hash = pin?", "p");
    s += arr(222, 56, 286, 108, "a") + arr(222, 180, 286, 132, "p");
    s += card2(520, 30, 180, 50, "Model context", "sees the tool", "g") + card2(520, 156, 180, 50, "Dropped + alert", "a person reads it", "r");
    s += arr(442, 108, 516, 58, "g") + solid(452, 66, 44, 20, "yes", "g");
    s += arr(442, 132, 516, 180, "r") + solid(456, 148, 36, 20, "no", "r");
    return s;
}, "The check runs before the model reads a word of the new text", "a");

DIAGRAMS["fd26-local"] = diagram("A Container Decides What a Bad Server Can Reach", 292, () => {
    let s = panel(20, 12, 334, 222, "PLAIN PROCESS", "r") + panel(366, 12, 334, 222, "CONTAINER", "g");
    const rows = [["SSH and cloud keys", 56], ["your files", 94], ["export folder", 132], ["the internet", 170]];
    s += card(36, 100, 100, 44, "Server", "r") + card(382, 100, 100, 44, "Server", "g");
    for (const [label, y] of rows) {
        s += card(196, y, 146, 30, label, "r") + arr(138, 122, 192, y + 15, "r");
        const open = label === "export folder";
        s += card(542, y, 146, 30, label, open ? "g" : "s");
        s += open ? arr(484, 126, 538, y + 15, "g") : cross(520, y + 15, "r");
    }
    return s + note(382, 222, "export is read-only; × means no access");
}, "The stdio pipe is not a sandbox; the container is the boundary", "g");

DIAGRAMS["fd26-approval"] = diagram("An Approval Covers One Exact Call", 284, () => {
    let s = card2(20, 30, 200, 50, "Dispatcher approves", "FR-48213, P1", "g") + arr(222, 55, 260, 55, "g");
    s += card2(264, 30, 210, 50, "Approval record", "u-2077, hash, 300 s", "p");
    s += card2(20, 160, 200, 50, "Call to execute", "FR-48213, P2", "r") + arr(222, 185, 260, 185, "a");
    s += card2(264, 160, 210, 50, "Executor", "same hash? unused?", "p");
    s += arr(369, 82, 369, 156, "p") + note(379, 124, "compare");
    s += card2(530, 118, 170, 44, "match: run once", "record is used up", "g") + card2(530, 188, 170, 44, "differs: refuse", "arguments changed", "r");
    s += arr(476, 174, 526, 142, "g") + arr(476, 196, 526, 208, "r");
    return s;
}, "A flag in the call proves nothing; a record held by your code does", "g");

DIAGRAMS["fd26-q4-options"] = diagram("A Version Pin Controls Updates, a Container Controls Reach", 268, () => {
    const cols = [[250, "keys"], [364, "files"], [478, "network"], [592, "new releases"]];
    let s = "";
    for (const [x, name] of cols) s += mid(x + 50, 32, name, "w", 11.5);
    const row = (y, label, cells) => card(20, y, 210, 40, label, "b") + cells.map(([t, k], i) => card(cols[i][0], y, 100, 40, t, k)).join("");
    s += row(48, "1. Install line, @latest", [["exposed", "r"], ["all", "r"], ["open", "r"], ["automatic", "r"]]);
    s += row(100, "2. Pinned version", [["exposed", "r"], ["all", "r"], ["open", "r"], ["top pinned", "a"]]);
    s += row(152, "3. Container + digest", [["hidden", "g"], ["one, ro", "g"], ["none", "g"], ["all pinned", "g"]]);
    return s;
}, "Only isolation changes what the server can touch", "a");
    }

    /* ==== Topic 27 */
    {
DIAGRAMS["fd27-surface"] = diagram("A Named Tool Leaves the Model Only a Value to Choose", 262, () => {
    let s = panel(16, 14, 336, 190, "RUN_SQL TOOL", "r") + panel(368, 14, 336, 190, "NAMED TOOL", "g");
    s += card2(30, 66, 110, 48, "Model", "writes it all", "r") + arr(142, 90, 226, 90, "r") + card2(230, 66, 108, 48, "Database", "runs it", "s");
    s += note(34, 144, "may send: SELECT *, a huge join,", "r") + note(34, 162, "set_config, DELETE (if granted)", "r");
    s += card2(382, 66, 110, 48, "Model", "picks a value", "g") + arr(494, 90, 578, 90, "g") + card2(582, 66, 108, 48, "Fixed SQL", "in your code", "p");
    s += note(386, 144, "may send: asset_id", "g") + note(386, 162, "= MAIN-N-0417", "g");
    return s;
}, "Your code writes the statement; the model fills in one value", "g");

DIAGRAMS["fd27-grants"] = diagram("The Role Holds One Door, Not the Whole Building", 276, () => {
    let s = card2(20, 90, 140, 50, "assistant_ro", "owns nothing", "b");
    s += arr(162, 108, 246, 68, "g") + arr(162, 115, 246, 122, "r", "5 4") + arr(162, 124, 246, 180, "r", "5 4");
    s += card2(250, 40, 190, 50, "assistant schema", "USAGE + SELECT on views", "g");
    s += card2(250, 100, 190, 46, "eq_master, wo_hdr", "no grant: refused", "r");
    s += card2(250, 158, 190, 46, "INSERT, UPDATE, DELETE", "no grant: refused", "r");
    s += arr(442, 65, 516, 65, "g") + card2(520, 40, 180, 50, "asset_history", "view: owner reads tables", "p");
    return s + note(520, 120, "also check what PUBLIC gets:", "a") + note(520, 138, "functions, temp tables", "a");
}, "Grant the view, never the table behind it", "g");

DIAGRAMS["fd27-view"] = diagram("An Ordinary View Is Checked as Its Owner", 270, () => {
    let s = panel(16, 14, 336, 196, "ORDINARY VIEW", "r") + panel(368, 14, 336, 196, "SECURITY_INVOKER = TRUE", "g");
    const side = (x, who, k, rows) => card2(x + 14, 62, 130, 48, "Sam, district 1", "via assistant_ro", "b") + arr(x + 146, 86, x + 188, 86, k)
        + card2(x + 192, 62, 130, 48, who, "rules applied", k)
        + rows.map(([t, c], i) => pill(x + 14 + i * 104, 140, 96, 28, t, c)).join("");
    s += side(16, "View owner", "r", [["North", "g"], ["East", "r"], ["South", "r"]]) + note(30, 194, "owner skips the policy: all rows", "r");
    s += side(368, "The caller", "g", [["North", "g"], ["hidden", "s"], ["hidden", "s"]]) + note(382, 194, "policy applies: district 1 only", "g");
    return s;
}, "For a view over private rows, set security_invoker = true", "g");

DIAGRAMS["fd27-bypass"] = diagram("Three Kinds of Reader Never Meet the Policy", 322, () => {
    const q = (y, label, sub) => card2(30, y, 250, 46, label, sub, "p");
    const out = (y) => arr(282, y + 23, 396, y + 23, "r") + mid(338, y + 14, "yes", "r") + card2(400, y, 260, 46, "All rows", "policy skipped", "r");
    let s = q(16, "Superuser or BYPASSRLS?", "role attributes") + out(16);
    s += arr(155, 64, 155, 80, "a") + note(166, 76, "no");
    s += q(84, "Table owner, without FORCE?", "who owns wo_contact") + out(84);
    s += arr(155, 132, 155, 148, "a") + note(166, 144, "no");
    s += q(152, "Through an owner's view?", "owner is checked, not you") + arr(282, 175, 396, 175, "r") + mid(338, 166, "yes", "r") + card2(400, 152, 260, 46, "Owner's rules", "often all rows", "r");
    s += arr(155, 200, 155, 218, "a") + note(166, 213, "no");
    return s + card2(30, 222, 250, 44, "Policy filters", "only your districts", "g");
}, "Test with the service's own role, or you test one of the red paths", "r");

DIAGRAMS["fd27-limits"] = diagram("Each Limit Stops a Different Accident", 288, () => {
    const head = note(20, 26, "accident", "w") + note(220, 26, "what stops it", "w") + note(470, 26, "can free SQL undo it?", "w");
    const row = (y, a, b, c, k) => card(20, y, 180, 36, a, "r") + arr(202, y + 18, 214, y + 18, "a") + card(218, y, 226, 36, b, "p") + pill(470, y + 4, 230, 28, c, k);
    return head + row(38, "a write", "no write privilege", "no: needs a grant", "g")
        + row(84, "a query for minutes", "statement_timeout", "yes: SET to 0", "r")
        + row(130, "gigabytes of temp files", "temp_file_limit", "no: needs a right", "g")
        + row(176, "212,000 rows back", "LIMIT in your query", "yes: it writes the query", "r");
}, "Privileges hold against free SQL; most settings and limits do not", "a");

DIAGRAMS["fd27-param"] = diagram("A Value Sent Apart Stays a Value", 264, () => {
    let s = card2(20, 84, 170, 50, "Model's value", "none' OR '1'='1", "a");
    s += arr(192, 98, 270, 58, "r") + arr(192, 120, 270, 160, "g");
    s += card2(274, 30, 246, 50, "Glued into the text", "quote ends it, OR is added", "r") + arr(522, 55, 566, 55, "r") + card2(570, 30, 130, 50, "4 bursts", "every main", "r");
    s += card2(274, 136, 246, 50, "Sent as parameter $1", "one string, compared", "g") + arr(522, 161, 566, 161, "g") + card2(570, 136, 130, 50, "0 bursts", "no such asset", "g");
    return s;
}, "Send the statement and the values separately", "g");
    }

    /* ==== Topic 28 */
    {
DIAGRAMS["fd28-filter"] = diagram("The Residency Rule Cuts the List Before Any Test", 282, () => {
    let s = note(20, 30, "Bedrock, December 2026: does the model have an eu. inference profile?");
    s += panel(16, 44, 320, 164, "NO eu. PROFILE: OUT", "r");
    s += card2(30, 90, 292, 46, "Claude Sonnet 5.6", "newest Sonnet", "r");
    s += card2(30, 148, 292, 46, "Claude Opus 5.6", "newest Opus", "r");
    s += panel(384, 44, 320, 164, "eu. PROFILE: CANDIDATE", "g");
    s += card2(398, 82, 292, 36, "Claude Sonnet 5.5", "in production", "g");
    s += card2(398, 124, 292, 36, "Claude Opus 5.5", "not yet tested", "b");
    s += card2(398, 166, 292, 36, "Claude Haiku 5.5", "not yet tested", "b");
    return s + mid(360, 226, "customer data must stay in the EU", "a");
}, "Newest is not the same as allowed: check the rule first, then test what is left", "a");

DIAGRAMS["fd28-effort"] = diagram("The Same Request Without Effort Runs at Two Levels", 250, () => {
    let s = card2(20, 76, 190, 52, "Request", "no effort field", "b");
    s += arr(214, 92, 296, 58, "a") + arr(214, 112, 296, 146, "a");
    s += card2(300, 34, 170, 48, "Sonnet 5.5", "default: high", "p");
    s += card2(300, 124, 170, 48, "Sonnet 5.6", "default: medium", "p");
    ["low", "medium", "high", "xhigh", "max"].forEach((l, i) => {
        const x = 488 + i * 44;
        s += pill(x, 46, 40, 24, l, i === 2 ? "a" : "s", 9.4) + pill(x, 136, 40, 24, l, i === 1 ? "a" : "s", 9.4);
    });
    s += note(598, 100, "lit = level that runs", "", "middle");
    return s + mid(360, 192, "no error, no warning: only the answers and the token counts differ", "r");
}, "Write output_config.effort into every request, and re-test it on every new model", "a");

DIAGRAMS["fd28-route"] = diagram("An Escalated Task Pays for Both Calls", 262, () => {
    let s = card2(16, 66, 130, 50, "Report", "one task", "b");
    s += arr(150, 91, 196, 91, "a");
    s += card2(200, 66, 150, 50, "Cheap model", "$0.0008", "p");
    s += arr(354, 91, 400, 91, "a");
    s += card2(404, 66, 120, 50, "Code check", "format, stop", "a");
    s += arr(528, 78, 584, 48, "g") + arr(528, 106, 584, 138, "r");
    s += card2(588, 24, 116, 46, "Done", "$0.0008", "g");
    s += card2(588, 118, 116, 46, "Stronger", "+ $0.016", "r");
    s += mid(556, 40, "passes", "g") + mid(550, 154, "fails", "r");
    s += card2(150, 156, 340, 46, "Escalated task: $0.0168", "both attempts are billed", "r");
    return s;
}, "Divide all spend by correct results, and remember a check cannot spot a wrong priority", "r");

DIAGRAMS["fd28-retire"] = diagram("Two Retirements on the Claude API", 270, () => {
    const x = (d) => 130 + d * 4.4; /* days from 23 November 2026 */
    let s = note(20, 62, "Opus 4.5") + note(20, 142, "Sonnet 4.5");
    s += box(x(0), 46, 37 * 4.4, 26, "a") + box(x(37) + 2, 46, 23 * 4.4 - 2, 26, "r");
    s += mid(x(18), 63, "deprecated, still answers", "w", 10) + mid(x(48.5), 63, "23 days left", "w", 10);
    s += note(x(0), 36, "23 Nov: deprecated") + note(x(60), 36, "22 Jan 2027: retires", "r", "end");
    s += box(x(0), 126, 7 * 4.4, 26, "a") + box(x(7) + 2, 126, 53 * 4.4 - 2, 26, "s");
    s += note(x(0), 116, "30 Nov 2026: retired", "r") + mid(226, 143, "requests answer 404", "w", 10);
    s += seg(x(37), 40, x(37), 176, "b", "5 4") + mid(x(37), 192, "today: 30 Dec 2026", "b");
    return s + note(20, 210, "Amazon Bedrock keeps its own dates: there Sonnet 4.5 ends on 8 April 2027.");
}, "A retirement date is a deadline for your tests, not the day to start them", "r");

DIAGRAMS["fd28-breaks"] = diagram("One Old Setting Errors, Another Changes Silently", 262, () => {
    let s = note(20, 30, "the request that worked on Sonnet 5.5, sent to Sonnet 5.6");
    s += card2(20, 46, 230, 50, "thinking: between_tools", "was accepted", "b");
    s += card2(20, 132, 230, 50, "effort: not set", "ran at high", "b");
    s += arr(254, 71, 346, 71, "r") + arr(254, 157, 346, 157, "a");
    s += card2(350, 46, 160, 50, "400 error", "call fails", "r");
    s += card2(350, 132, 160, 50, "200 OK", "runs at medium", "a");
    s += arr(514, 71, 566, 71, "g") + arr(514, 157, 566, 157, "r");
    s += card2(570, 46, 134, 50, "Found at once", "first test call", "g");
    s += card2(570, 132, 134, 50, "Found by eval", "or by users", "r");
    return s + mid(360, 200, "loud failures are the easy ones", "a");
}, "Read the migration guide: it lists the quiet changes that no error will show you", "a");

DIAGRAMS["fd28-upgrade"] = diagram("The Gate Sits Between the Test Runs and the Dispatchers", 296, () => {
    let s = card2(20, 30, 150, 50, "1. Baseline", "current model", "b");
    s += arr(174, 55, 196, 55, "a");
    s += card2(200, 30, 150, 50, "2. Migrate", "fix the errors", "p");
    s += arr(354, 55, 376, 55, "a");
    s += card2(380, 30, 150, 50, "3. Sweep", "effort, prompt", "p");
    s += arr(534, 55, 556, 55, "a");
    s += card2(560, 30, 144, 50, "4. Compare", "case by case", "p");
    s += arr(632, 84, 632, 126, "a");
    s += card2(520, 130, 184, 52, "Release bar", "190 of 200, P1 8 of 8", "a");
    s += arr(516, 156, 414, 156, "g") + mid(465, 148, "pass", "g");
    s += card2(230, 132, 180, 48, "Release gradually", "old setup kept", "g");
    s += arr(612, 186, 612, 204, "r") + mid(645, 200, "fail", "r");
    s += card(520, 208, 184, 26, "Stay, or back to step 2", "r");
    return s + note(20, 205, "the baseline is what the new run is compared with");
}, "Without a baseline there is nothing to compare, so it is step one", "b");
    }

    /* ==== Topic 29 */
    {
DIAGRAMS["fd29-prefix"] = diagram("Only the Part Before the Marker Is Shared", 250, () => {
    const row = (y, name, report) => note(20, y + 27, name, "w") +
        card2(130, y, 270, 46, "Instructions, rules, tools", "4,500 tokens, identical", "g") +
        seg(416, y - 6, 416, y + 52, "a") + card2(432, y, 268, 46, report, "1,500 tokens, differs", "b");
    return mid(416, 24, "marker: cache_control", "a") + row(42, "Report 1", "FR-48213, Mill Lane") + row(112, "Report 2", "FR-48219, Quarry Road") +
        mid(265, 184, "written once, then read at $0.10", "g") + mid(566, 184, "full price, $2", "b");
}, "Put the marker on the last block that is the same for every report", "a");

DIAGRAMS["fd29-gaps"] = diagram("A 5-Minute Cache Can Cost More Than No Cache", 240, () => {
    const x0 = 140, f = 640;
    const row = (y, label, v, k) => note(20, y + 18, label, "w") + bar(x0, f, 0, v, y, `$${v.toFixed(2)}`, k);
    return row(22, "no cache", 0.64, "b") + row(62, "5-minute cache", 0.73, "r") + row(102, "1-hour cache", 0.32, "g") +
        axis(x0, f, 144, [0, 0.2, 0.4, 0.6, 0.8]) + note(20, 162, "dollars");
}, "40 night reports, 12 minutes apart: the lifetime must outlast the gap", "r");

DIAGRAMS["fd29-levels"] = diagram("A Change Destroys Its Level and Everything After It", 296, () => {
    const head = mid(235, 26, "tools", "w") + mid(415, 26, "system", "w") + mid(595, 26, "messages", "w");
    const cell = (x, y, lost) => pill(x, y, 160, 34, lost ? "lost" : "kept", lost ? "r" : "g");
    const row = (y, name, lost) => note(20, y + 22, name, "w") + lost.map((l, i) => cell(155 + i * 180, y, l)).join("");
    return head + row(40, "tool renamed", [1, 1, 1]) + row(86, "clock in system", [0, 1, 1]) +
        row(132, "image added", [0, 0, 1]) + row(178, "new last message", [0, 0, 0]) +
        arr(155, 222, 690, 222, "s") + mid(420, 238, "the prefix is read in this order");
}, "Keep the parts that change as far to the right as you can", "a");

DIAGRAMS["fd29-batch"] = diagram("A Batch Ends With Four Kinds of Result", 290, () => {
    let s = card2(16, 92, 150, 50, "Submit", "custom_id on each", "b") + arr(168, 117, 208, 117, "a");
    s += card2(212, 92, 160, 50, "Processing", "often under 1 hour", "a") + arr(374, 117, 414, 117, "a");
    s += card2(418, 92, 100, 50, "Ended", "24 h limit", "p");
    s += arr(520, 104, 566, 38, "g") + arr(520, 112, 566, 90, "r") + arr(520, 122, 566, 144, "s") + arr(520, 130, 566, 196, "r");
    s += card2(570, 14, 136, 44, "succeeded", "billed at 50%", "g") + card2(570, 68, 136, 44, "errored", "not billed", "r");
    s += card2(570, 122, 136, 44, "canceled", "not billed", "s") + card2(570, 176, 136, 44, "expired", "not billed", "r");
    return s + note(20, 180, "Results can be downloaded for 29 days") + note(20, 198, "and come back in any order.");
}, "Match by custom_id, then handle each result type on its own", "a");

DIAGRAMS["fd29-split"] = diagram("After Caching, Output Is the Biggest Part of the Bill", 236, () => {
    const x0 = 120, f = 32000;
    const seg2 = (y, parts) => { let at = 0; return parts.map(([v, label, k]) => { const s = bar(x0, f, at, at + v, y, label, k, 34); at += v; return s; }).join(""); };
    return note(20, 46, "no cache", "w") + seg2(24, [[0.012, "input $0.012", "b"], [0.004, "output $0.004", "a"]]) +
        note(20, 106, "cache hit", "w") + seg2(84, [[0.00345, "input $0.00345", "b"], [0.004, "output $0.004", "a"]]) +
        axis(x0, f, 144, [0, 0.004, 0.008, 0.012, 0.016]);
}, "$0.016 becomes $0.00745, and output is then 54% of it", "a");

DIAGRAMS["fd29-vendors"] = diagram("Same Idea, Different Defaults", 270, () => {
    const col = (x, title, k, rows) => panel(x, 14, 336, 200, title, k) +
        rows.map((r, i) => card(x + 14, 58 + i * 38, 308, 32, r, k, 11.5)).join("");
    return col(16, "CLAUDE SONNET 5.6", "a", ["cache_control marker needed", "5 minutes, or 1 hour", "512 tokens minimum", "reads not counted in ITPM"]) +
        col(368, "OPENAI GPT-6.2 SOL", "b", ["on by default", "30 minutes, or 12 hours", "1,024 tokens minimum", "cached tokens count in TPM"]);
}, "Check the lifetime, minimum and limit rule before you port a prompt", "a");
    }

    /* ==== Topic 30 */
    {
DIAGRAMS["fd30-two"] = diagram("One Schema Shapes the Answer, the Other a Tool Input", 250, () => {
    let s = card2(20, 30, 250, 48, "output_config.format", "type: json_schema + schema", "p");
    s += card2(20, 130, 250, 48, "tools[i].strict: true", "beside input_schema", "p");
    s += arr(274, 54, 416, 54, "a") + mid(345, 44, "end_turn", "a") + arr(274, 154, 416, 154, "a") + mid(345, 144, "tool_use", "a");
    s += card2(420, 30, 280, 48, "text block", "{\"priority\":\"P1\", …}", "g");
    s += card2(420, 130, 280, 48, "tool_use block", "propose_work_order {…}", "g");
    return s + mid(345, 112, "both may be on in one request: read blocks by type", "");
}, "Want data? Shape the answer. Want an action? Shape the tool input", "a");

DIAGRAMS["fd30-subset"] = diagram("The Schema Catches Shape, Your Code Catches the Rest", 290, () => {
    let s = panel(14, 14, 336, 214, "THE API ENFORCES", "g") + panel(370, 14, 336, 214, "ONLY YOUR CODE CHECKS", "a");
    [["priority is one of four", "enum"], ["no extra keys", "additionalProperties: false"], ["reasons has at least one", "minItems: 1"]].forEach(([a, b], i) => {
        s += card2(34, 50 + i * 58, 296, 46, a, b, "g");
    });
    [["reason up to 200 characters", "maxLength is not enforced"], ["MAIN-N-0471 was never sent", "a valid string, wrong pipe"], ["OP-211 was not in the request", "a valid string, no source"]].forEach(([a, b], i) => {
        s += card2(390, 50 + i * 58, 296, 46, a, b, "r");
    });
    return s;
}, "A schema is a filter for form: facts need a second filter", "a");

DIAGRAMS["fd30-stops"] = diagram("Only One Ending Gives You JSON You May Parse", 280, () => {
    let s = card(280, 14, 160, 40, "stop_reason?", "p");
    [[14, 156, "end_turn", "parse, then validate", "g"], [178, 156, "max_tokens", "retry with more room", "a"], [342, 156, "refusal", "no proposal: person", "r"], [506, 200, "schema_enforcement_failed", "discard, send again", "r"]].forEach(([x, w, a, b, k]) => {
        s += arr(360, 58, x + w / 2, 118, k) + card2(x, 122, w, 50, a, b, k);
    });
    s += mid(92, 196, "JSON output", "g") + mid(420, 196, "status is 200", "r") + mid(606, 196, "models later than 5.5", "");
    return s + mid(360, 220, "a strict tool input runs only on tool_use", "");
}, "Branch on the ending before you read a single field", "a");

DIAGRAMS["fd30-force"] = diagram("A Forced Call Is Gone, a Format Takes Its Place", 270, () => {
    let s = panel(14, 14, 336, 194, "OLD: FORCE A TOOL", "r") + panel(370, 14, 336, 194, "NOW: ASK FOR DATA", "g");
    s += card2(52, 50, 260, 46, "tool_choice: tool", "record_triage", "b") + arr(182, 100, 182, 138, "r");
    s += card2(52, 142, 260, 46, "400 error", "Sonnet 5.5 and 5.6", "r");
    s += card2(408, 50, 260, 46, "output_config.format", "the same schema", "b") + arr(538, 100, 538, 138, "a");
    return s + card2(408, 142, 260, 46, "JSON in a text block", "stop_reason: end_turn", "g");
}, "The schema survives the change; the tool that only carried it goes", "g");

DIAGRAMS["fd30-cite"] = diagram("Pick the Guarantee You Need Per Request", 290, () => {
    let s = card(260, 14, 200, 38, "citations + JSON → 400", "r");
    s += panel(14, 66, 336, 164, "JSON OUTPUT", "p") + panel(370, 66, 336, 164, "CITATIONS ON", "b");
    s += card2(34, 102, 296, 46, "fixed fields", "\"sources\": [\"OP-112\"]", "g");
    s += card2(34, 164, 296, 46, "you check the ID", "was OP-112 in the request?", "a");
    s += card2(390, 102, 296, 46, "exact passages", "pointer into your document", "g");
    return s + card2(390, 164, 296, 46, "you parse lines", "\"priority: P1\", one per field", "a");
}, "One request gives a fixed shape or cited passages, never both", "a");

DIAGRAMS["fd30-version"] = diagram("Readers Accept Both Versions Before Writers Switch", 270, () => {
    let s = "";
    [["Today", "triage-1", "reads 1", "b"], ["Release A", "triage-1", "reads 1 and 2", "a"], ["Release B", "triage-2", "reads 1 and 2", "g"]].forEach(([when, w, r, k], i) => {
        const x = 20 + i * 240;
        s += mid(x + 100, 30, when, "w", 12) + card2(x, 46, 200, 50, "writer", "emits " + w, k) + arr(x + 100, 100, x + 100, 128, "a");
        s += card2(x, 132, 200, 50, "reader", r, k);
        if (i < 2) s += arr(x + 204, 121, x + 236, 121, "a");
    });
    return s + mid(360, 208, "stored triage-1 drafts stay readable at every step", "");
}, "Widen the reader first, change the writer second, and rollback stays safe", "a");
    }

    /* ==== Topic 31 */
    {
const col31 = (x, y, title, ids, k, hl) => {
    let s = note(x + 80, y, title, "", "middle", 10.6);
    ids.forEach((id, i) => { s += card(x, y + 12 + i * 40, 160, 30, `${i + 1}.  ${id}`, id === hl ? "a" : k, 11.5); });
    return s;
};

DIAGRAMS["fd31-hybrid"] = diagram("Second in Both Lists Beats First in One", 244, () => {
    let s = col31(20, 56, "word search", ["OP-305#4", "OP-305#1", "OP-305#2"], "b", "OP-305#1");
    s += col31(204, 56, "vector search", ["OP-207#3", "OP-305#1", "OP-112#2"], "b", "OP-305#1");
    s += arr(372, 123, 420, 123, "p") + mid(396, 114, "fuse", "p");
    s += note(560, 56, "sum of 1/(60 + rank)", "", "middle", 10.6);
    s += card2(440, 68, 240, 46, "OP-305#1", "1/62 + 1/62 = 0.0323", "g");
    s += card2(440, 124, 240, 46, "OP-305#4", "1/61 = 0.0164", "s");
    return s + mid(560, 186, "then the other one-list chunks", "s", 10);
}, "Fusion uses positions only, so scores on different scales never mix", "g");

DIAGRAMS["fd31-context"] = diagram("A Chunk Must Say Where It Comes From", 270, () => {
    let s = panel(16, 46, 334, 160, "CHUNK AS CUT", "r") + panel(370, 46, 334, 160, "CHUNK WITH CONTEXT", "g");
    s += card(32, 96, 302, 36, "Close the outlet valve, wait 10 minutes", "b", 11);
    s += mid(183, 160, "Which station? Which alarm?", "r", 11.5) + mid(183, 182, "query for OP-305 misses it", "r", 10.4);
    s += card2(386, 88, 302, 48, "OP-305, pump station alarms,", "low discharge pressure section", "a");
    s += card(386, 142, 302, 36, "Close the outlet valve, wait 10 minutes", "b", 11);
    return s + mid(537, 196, "both indexes get both parts", "g", 10.4);
}, "Add the context before indexing: 50 to 100 tokens per chunk", "g");

DIAGRAMS["fd31-rerank"] = diagram("Each Added Step Cut the Misses", 270, () => {
    const rows = [["embeddings only", 5.7, "s"], ["+ chunk context", 3.7, "b"], ["+ context in BM25", 2.9, "b"], ["+ reranker", 1.9, "g"]];
    let s = note(20, 58, "Share of needed documents NOT in the top 20 (Anthropic's data, 2024)", "", "start", 10.6);
    rows.forEach(([name, v, k], i) => {
        const y = 72 + i * 34;
        s += note(160, y + 17, name, "w", "end", 11.5) + bar(176, 76, 0, v, y, "", k, 24) + note(176 + v * 76 + 10, y + 17, `${v}%`, "w", "start", 11.5);
    });
    return s;
}, "Their result, on their documents: measure each step on yours", "a");

DIAGRAMS["fd31-split"] = diagram("Find Which Half Failed Before You Fix It", 282, () => {
    let s = card2(240, 50, 240, 48, "Wrong step cited", "for report FR-48226", "r");
    s += arr(360, 102, 360, 122, "a") + card(240, 126, 240, 36, "Was OP-305#1 in the prompt?", "p", 11.5);
    s += arr(236, 144, 178, 172, "a") + mid(190, 146, "no", "r");
    s += arr(484, 144, 542, 172, "a") + mid(530, 146, "yes", "g");
    s += card2(36, 176, 260, 48, "Retrieval failed", "chunking, search, ranking, filter", "a");
    return s + card2(424, 176, 260, 48, "Generation failed", "prompt, examples, citations", "b");
}, "A better prompt cannot repair a chunk that never arrived", "a");

DIAGRAMS["fd31-filter"] = diagram("A Filter After the Index Can Starve the Result", 250, () => {
    let s = note(20, 62, "40 candidates from the index (hnsw.ef_search)", "", "start", 10.6);
    for (let i = 0; i < 40; i++) s += box(20 + (i % 20) * 34, 74 + Math.floor(i / 20) * 34, 26, 26, i % 10 === 6 ? "g" : "s", 4);
    s += arr(360, 144, 360, 162, "p") + mid(470, 158, "WHERE matches 10% of rows", "p", 10.6);
    s += card(250, 168, 220, 32, "4 rows left, 10 wanted", "r", 12);
    return s;
}, "Iterative scans keep walking the index until enough rows pass", "g");

DIAGRAMS["fd31-and"] = diagram("One Missing Word Empties an AND Query", 250, () => {
    const terms = [["water", "g"], ["road", "g"], ["mill", "r"], ["lane", "r"], ["worse", "r"]];
    let s = note(20, 62, "report words against OP-112#2", "", "start", 10.6);
    terms.forEach(([w, k], i) => {
        const x = 20 + i * 138;
        s += card2(x, 72, 126, 46, w, k === "g" ? "found" : "missing", k);
    });
    s += card2(60, 146, 270, 48, "AND: all five needed", "no rows at all", "r");
    return s + card2(390, 146, 270, 48, "OR: any word counts", "OP-112#2 ranks first", "g");
}, "Real reports carry street names that no procedure contains", "a");

DIAGRAMS["fd31-pick"] = diagram("The Gap Between Two Recalls Names the Fix", 272, () => {
    let s = card(230, 50, 260, 36, "Measure recall@2 and recall@20", "p", 11.5);
    s += arr(226, 72, 126, 108, "a") + arr(360, 90, 360, 108, "a") + arr(494, 72, 594, 108, "a");
    s += card2(20, 112, 210, 48, "High at 2", "found and near the top", "g");
    s += card2(255, 112, 210, 48, "Low at 2, high at 20", "found, badly ordered", "a");
    s += card2(490, 112, 210, 48, "Low at both", "not found at all", "r");
    s += arr(125, 164, 125, 178, "g") + arr(360, 164, 360, 178, "a") + arr(595, 164, 595, 178, "r");
    s += card(20, 182, 210, 32, "keep k = 2", "g") + card(255, 182, 210, 32, "rerank, or raise k", "a");
    return s + card(490, 182, 210, 32, "fix chunks or search", "r");
}, "A reranker can only reorder what the search already found", "a");
    }

    /* ==== Topic 32 */
    {
DIAGRAMS["fd32-budget"] = diagram("Three Quarters of a Triage Call Never Changes", 236, () => {
    const x0 = 24, f = 0.112;
    let s = note(24, 36, "one call: 6,000 input tokens", "w");
    const parts = [[0, 4500, "stable prefix 4,500", "p"], [4500, 4700, "", "b"], [4700, 4800, "", "a"], [4800, 5300, "", "g"], [5300, 6000, "", "r"]];
    for (const [a, b, label, k] of parts) s += bar(x0, f, a, b, 50, label, k, 34);
    const cards = [[24, "report", "200", "b", 4600], [194, "asset record", "100", "a", 4750], [364, "asset history", "500", "g", 5050], [534, "procedure excerpt", "700", "r", 5650]];
    for (const [x, label, sub, k, at] of cards) s += seg(x0 + at * f, 86, x + 80, 128, k) + card2(x, 130, 160, 46, label, sub + " tokens", k);
    return s + note(24, 112, "changes per report: 1,500", "");
}, "Keep the stable part first for the cache; choose the changing 1,500 with care", "p");

DIAGRAMS["fd32-jit"] = diagram("Keep the ID in Context and Fetch the Record When Needed", 262, () => {
    let s = panel(16, 14, 336, 188, "LOAD EVERYTHING FIRST", "r");
    s += card(36, 62, 130, 40, "history 0417", "r") + card(36, 108, 130, 40, "history 0418", "s") + card(36, 154, 130, 40, "history valve", "s");
    s += arr(170, 128, 206, 128, "r") + card2(210, 104, 124, 48, "Context", "all of it, always", "r");
    s += panel(368, 14, 336, 188, "FETCH WHEN ASKED", "g");
    s += card2(386, 62, 130, 48, "Context", "MAIN-N-0417", "g") + arr(518, 78, 556, 78, "a") + mid(537, 68, "call", "a");
    s += card2(560, 62, 128, 48, "WorkTrack", "replica", "b");
    s += curve("M624 112 C624 156 540 156 454 114", "g") + mid(552, 170, "one history back", "g");
    return s;
}, "A short ID costs a few tokens; the record costs thousands", "g");

DIAGRAMS["fd32-clear"] = diagram("Clearing Keeps the Calls, Compaction Keeps a Summary", 282, () => {
    const row = (y, label, cells3) => note(16, y + 24, label, "w") + cells3.map(([x, w, t, k]) => card(x, y, w, 40, t, k, 11)).join("");
    let s = row(20, "full history", [[130, 90, "question", "b"], [228, 70, "call 1", "p"], [306, 90, "result 1", "b"], [404, 70, "call 2", "p"], [482, 90, "result 2", "b"]]);
    s += row(96, "cleared", [[130, 90, "question", "b"], [228, 70, "call 1", "p"], [306, 90, "[cleared]", "s"], [404, 70, "call 2", "p"], [482, 90, "result 2", "b"]]);
    s += row(172, "compacted", [[130, 344, "summary: question, IDs, findings", "g"], [482, 90, "newest", "b"]]);
    s += note(590, 120, "call still shown", "") + note(590, 196, "old turns gone", "r");
    return s;
}, "Try clearing first: it is the lighter edit", "g");

DIAGRAMS["fd32-notes"] = diagram("A Note Survives the Reset That the History Does Not", 270, () => {
    let s = panel(16, 14, 250, 150, "WINDOW 1", "a");
    s += card2(36, 62, 210, 46, "History", "27,300 tokens", "b") + card2(36, 112, 210, 46, "Finds a fact", "3 bursts in 5 years", "a");
    s += panel(454, 14, 250, 150, "WINDOW 2", "g");
    s += card2(474, 62, 210, 46, "History", "empty", "s") + card2(474, 112, 210, 46, "Reads the note", "knows the fact", "g");
    s += card2(270, 170, 180, 46, "/memories", "your storage, in the EU", "p");
    s += curve("M140 168 C140 196 200 194 264 194", "a") + mid(184, 184, "writes", "a");
    s += curve("M454 194 C540 194 580 196 580 170", "g") + mid(534, 184, "reads", "g");
    return s + mid(360, 92, "reset", "r") + cross(360, 116, "r");
}, "Whatever must survive is written down outside the window", "p");

DIAGRAMS["fd32-subagents"] = diagram("Each Sub-Agent Reads Much and Returns Little", 278, () => {
    let s = card2(270, 16, 180, 50, "Lead agent", "plans and combines", "a");
    const xs = [30, 270, 510], names = ["history 0417", "history 0418", "history valve"];
    xs.forEach((x, i) => {
        s += card2(x, 144, 180, 50, "Sub-agent", names[i], "p");
        s += card(x, 202, 180, 26, "reads tens of thousands", "s", 10.4);
    });
    s += arr(280, 68, 120, 140, "a") + arr(360, 68, 360, 140, "a") + arr(440, 68, 600, 140, "a");
    s += note(30, 100, "one brief each", "a") + note(560, 100, "returns 1,000-2,000", "g") + note(560, 116, "tokens each", "g");
    return s;
}, "The search stays in the sub-agent; only the finding comes back", "p");

DIAGRAMS["fd32-harness"] = diagram("The Checklist File, Not the Model, Says When the Work Is Done", 272, () => {
    let s = card2(16, 24, 180, 50, "Setup session", "writes the list once", "p");
    s += card2(270, 24, 180, 50, "Checklist file", "640 items, not checked", "b");
    s += card2(524, 24, 180, 50, "New session", "reads the file", "a");
    s += arr(198, 49, 266, 49, "p") + arr(452, 49, 520, 49, "a");
    s += card2(524, 134, 180, 50, "Do one batch", "20 documents", "a");
    s += card2(270, 134, 180, 50, "Check and record", "mark what passed", "g");
    s += arr(614, 76, 614, 130, "a") + arr(520, 159, 454, 159, "g") + arr(360, 132, 360, 78, "g");
    s += card2(16, 134, 180, 50, "Done", "0 items left", "g") + arr(266, 159, 200, 159, "g", "5 4");
    return s + note(372, 110, "update", "g") + mid(232, 150, "none left", "g");
}, "Any session can stop: the file knows what is left", "g");
    }

    /* ==== Topic 33 */
    {
DIAGRAMS["fd33-map"] = diagram("Pick the Pattern by What You Know in Advance", 320, () => {
    let s = card2(265, 14, 190, 48, "Are the steps known?", "for this kind of input", "b");
    s += arr(290, 66, 190, 102, "g") + mid(222, 76, "yes", "g") + arr(430, 66, 540, 102, "p") + mid(500, 76, "no", "p");
    s += card2(95, 106, 180, 48, "Code owns the path", "a workflow", "g") + card2(455, 106, 180, 48, "Only the list unknown?", "of subtasks", "p");
    s += arr(130, 158, 72, 204, "g") + arr(185, 158, 185, 204, "g") + arr(240, 158, 298, 204, "g");
    s += arr(505, 158, 464, 204, "a") + mid(465, 176, "yes", "a") + arr(585, 158, 626, 204, "r") + mid(627, 176, "no", "r");
    s += card2(18, 208, 108, 48, "Chain", "fixed order", "g") + card2(131, 208, 108, 48, "Route", "kinds differ", "g") + card2(244, 208, 108, 48, "Parallel", "independent", "g");
    return s + card2(398, 208, 132, 48, "Orchestrator", "and workers", "a") + card2(562, 208, 132, 48, "Agent loop", "with budgets", "r");
}, "Start at the left: move right only when the steps really cannot be fixed", "a");

DIAGRAMS["fd33-chain"] = diagram("A Gate Stops a Bad Step Early", 250, () => {
    let s = card2(14, 42, 138, 48, "1. Extract", "model: street, fault", "p") + arr(156, 66, 196, 66, "a");
    s += card2(200, 42, 150, 48, "Gate: asset found?", "code, not a model", "a") + arr(354, 66, 424, 66, "g") + mid(389, 57, "yes", "g");
    s += card2(428, 42, 138, 48, "2. Propose", "model: priority", "p") + arr(570, 66, 598, 66, "g") + card2(602, 42, 104, 48, "Draft", "waits", "g");
    s += arr(275, 94, 275, 134, "r") + mid(293, 118, "no", "r");
    s += card2(184, 138, 182, 48, "Dispatcher", "\"asset not found\"", "r");
    return s + note(384, 158, "the second call is never made:") + note(384, 174, "no proposal built on a guess");
}, "Check facts between the steps, so an early error does not travel on", "a");

DIAGRAMS["fd33-route"] = diagram("Each Kind of Report Gets Its Own Prompt", 310, () => {
    let s = card2(14, 106, 140, 48, "Fault report", "text or alarm", "b") + arr(158, 130, 208, 130, "a");
    s += card2(212, 106, 150, 48, "Router", "code or small model", "p");
    const rows = [[18, "Burst route", "label: burst, OP-112", "g"], [80, "Discoloured route", "label: brown water, OP-207", "g"],
        [142, "Pump route", "label: pump alarm, OP-305", "g"], [206, "General triage", "label: unsure, full prompt", "a"]];
    rows.forEach(([y, l, sub, k]) => {
        s += arr(366, 130, 446, y + 23, k, k === "a" ? "5 4" : "");
        s += card2(450, y, 240, 46, l, sub, k);
    });
    return s;
}, "When the router is unsure, fall back to the full prompt: never to the nearest guess", "a");

DIAGRAMS["fd33-vote"] = diagram("The Threshold Decides Which Error You Make", 260, () => {
    let s = panel(14, 14, 190, 180, "THREE VOTES", "b");
    s += card(44, 58, 130, 34, "vote 1: P2", "b") + card(44, 102, 130, 34, "vote 2: P1", "r") + card(44, 146, 130, 34, "vote 3: P2", "b");
    s += arr(208, 90, 262, 68, "a") + arr(208, 120, 262, 148, "a");
    s += card2(266, 40, 180, 48, "Any P1 wins", "rule in code", "p") + card2(266, 128, 180, 48, "At least 2 of 3", "rule in code", "p");
    s += arr(450, 64, 500, 64, "g") + arr(450, 152, 500, 152, "g");
    return s + card2(504, 40, 202, 48, "P1", "more false alarms", "r") + card2(504, 128, 202, 48, "P2", "may miss a real P1", "a");
}, "For P1, a missed case costs more than a false alarm: choose the rule by that", "r");

DIAGRAMS["fd33-orch"] = diagram("The Data Decides How Many Workers", 300, () => {
    let s = panel(14, 14, 336, 226, "4 REPORTS, 3 STREETS", "b") + panel(370, 14, 336, 226, "2 REPORTS, 1 STREET", "b");
    s += card(112, 50, 140, 36, "orchestrator", "p") + card(468, 50, 140, 36, "orchestrator", "p");
    s += arr(150, 90, 77, 134, "a") + arr(182, 90, 182, 134, "a") + arr(214, 90, 287, 134, "a");
    s += card2(30, 138, 94, 46, "Mill Ln", "2 reports", "a") + card2(135, 138, 94, 46, "Quarry Rd", "1 report", "a") + card2(240, 138, 94, 46, "Station Rd", "1 report", "a");
    s += arr(538, 90, 538, 134, "a") + card2(478, 138, 120, 46, "Mill Ln", "2 reports", "a");
    return s + mid(182, 214, "3 workers", "g") + mid(538, 214, "1 worker", "g");
}, "Sectioning has a fixed list of parts; an orchestrator writes the list from the input", "a");

DIAGRAMS["fd33-eval"] = diagram("Cheap Checks Run Before the Judge", 270, () => {
    let s = card2(14, 80, 120, 48, "Writer", "drafts order", "p") + arr(138, 104, 178, 104, "a");
    s += card2(182, 80, 140, 48, "Code checks", "asset, procedure", "a") + arr(326, 104, 366, 104, "g") + mid(346, 95, "ok", "g");
    s += card2(370, 80, 140, 48, "Judge", "rubric, sceptical", "p") + arr(514, 104, 554, 104, "g") + mid(534, 95, "ok", "g");
    s += card2(558, 80, 148, 48, "Dispatcher", "approves or edits", "g");
    s += curve("M 252 76 C 232 20, 110 20, 80 76", "r", "5 4") + mid(166, 26, "fails: feedback", "r");
    s += curve("M 440 132 C 400 196, 130 196, 76 132", "r", "5 4") + solid(210, 168, 130, 18, "fails: feedback", "r");
    return s + note(548, 160, "after 2 failed rounds:") + note(548, 176, "send, failures marked");
}, "The judge sees only drafts that already passed the certain checks", "a");

DIAGRAMS["fd33-tokens"] = diagram("Four Agents Read the Same Prefix Four Times", 250, () => {
    const x0 = 140, f = 0.019; /* pixels per input token */
    let s = note(126, 62, "one call", "w", "end", 11) + bar(x0, f, 0, 6000, 40, "6,000", "g", 36);
    s += note(126, 122, "4 agents", "w", "end", 11);
    let at = 0;
    [["6,000", 6000, "b"], ["6,400", 6400, "p"], ["6,800", 6800, "b"], ["7,200", 7200, "p"]].forEach(([l, n, k]) => {
        s += bar(x0, f, at, at + n - 120, 100, l, k, 36);
        at += n;
    });
    s += mid(x0 + at * f / 2, 162, "26,400 input tokens for the same one decision", "r");
    return s + note(278, 62, "$0.016 a report") + note(140, 182, "crew: $0.0688 a report, four waits in a row");
}, "Splitting dependent steps multiplies what is read, not what gets done", "r");

DIAGRAMS["fd33-stops"] = diagram("A Loop Needs More Than One Way Out", 310, () => {
    let s = card2(282, 118, 156, 50, "Agent loop", "model, tool, model", "p");
    s += arr(360, 114, 360, 70, "g") + card2(282, 16, 156, 50, "Done", "no tool call asked", "g");
    s += arr(278, 126, 204, 66, "a") + card2(20, 24, 180, 46, "Turn cap", "too many calls", "a");
    s += arr(278, 143, 204, 143, "a") + card2(20, 120, 180, 46, "Spend cap", "tokens or money", "a");
    s += arr(278, 160, 204, 214, "a") + card2(20, 196, 180, 46, "Deadline", "30 s target", "a");
    s += arr(442, 126, 516, 66, "r") + card2(520, 24, 180, 46, "Repeat", "same call twice", "r");
    s += arr(442, 143, 516, 143, "r") + card2(520, 120, 180, 46, "Bad stop reason", "refusal, max_tokens", "r");
    s += arr(360, 172, 360, 196, "s") + card2(260, 200, 200, 46, "Return what you have", "reason, marked partial", "s");
    return s;
}, "Only the top exit is the model's choice. Your code owns all the others", "a");
    }

    /* ==== Topic 34 */
    {
DIAGRAMS["fd34-range"] = diagram("168 of 200 Is a Range, Not a Point", 250, () => {
    const X = (v) => 130 + (v - 75) * 22;
    let s = "";
    [["version 1", "168 of 200", 84, 78.9, 89.1, "r", 56], ["the bar", "190 of 200", 95, 92, 98, "g", 108]].forEach(([a, b, p, lo, hi, k, y]) => {
        s += note(16, y + 4, a, "w", "start", 11.5) + note(16, y + 19, b, "", "start", 10.4) + box(X(lo), y - 6, X(hi) - X(lo), 26, k)
            + seg(X(p), y - 12, X(p), y + 26, k) + note(X(lo) - 8, y + 11, String(lo), k, "end", 10.4) + note(X(hi) + 8, y + 11, String(hi), k, "start", 10.4) + mid(X(p), y - 18, p + "%", "w", 10.4);
    });
    s += seg(X(75), 156, X(100), 156, "s");
    [75, 80, 85, 90, 95, 100].forEach((t) => (s += seg(X(t), 152, X(t), 160, "s") + mid(X(t), 174, t + "%", "")));
    return s + mid(360, 190, "95% interval: score ± 1.96 × standard error", "", 10);
}, "Version 1 sits wholly below the bar; a version at the bar may still be a 92% assistant", "a");

DIAGRAMS["fd34-slices"] = diagram("Small Slices Have Wide Ranges", 282, () => {
    const X = (v) => 190 + (v - 60) * 11.5;
    let s = "";
    [["all 200", "168 right", 84, 78.9, 89.1, "a"], ["P3, 100 cases", "82 right", 82, 74.5, 89.5, "b"], ["P4, 60 cases", "54 right", 90, 82.4, 97.6, "b"], ["P2, 32 cases", "25 right", 78, 63.8, 92.5, "p"], ["P1, 8 cases", "7 right", 87.5, 64.6, 100, "r"]].forEach(([a, b, p, lo, hi, k], i) => {
        const y = 30 + i * 32;
        s += note(16, y + 13, a, "w", "start", 11) + note(120, y + 13, b, "", "start", 10) + box(X(lo), y, X(hi) - X(lo), 18, k) + seg(X(p), y - 3, X(p), y + 21, k);
    });
    s += arr(X(100), 167, X(100) + 28, 167, "r") + mid(X(100) + 46, 171, "?", "r", 12);
    s += seg(X(60), 196, X(100), 196, "s");
    [60, 70, 80, 90, 100].forEach((t) => (s += seg(X(t), 192, X(t), 200, "s") + mid(X(t), 214, t + "%", "")));
    return s + mid(X(100) - 40, 228, "P1 formula runs past 100%", "r", 10);
}, "The fewer the cases, the less a score says; P1 is the thinnest slice", "r");

DIAGRAMS["fd34-paired"] = diagram("Pair the Cases and the Range Gets Narrower", 296, () => {
    let s = note(16, 30, "200 reports, version 1 against version 2", "w", "start", 11);
    s += card2(16, 42, 390, 48, "183 unchanged", "difference 0: no doubt added", "s");
    s += card2(416, 42, 160, 48, "15 fixed", "+1 each", "g") + card2(586, 42, 118, 48, "2 broken", "-1 each", "r");
    const X = (v) => 180 + (v + 2) * 27;
    [["two totals", -0.0, 13, "s", 122, "0.0 to 13.0"], ["case by case", 2.6, 10.4, "a", 158, "2.6 to 10.4"]].forEach(([n, lo, hi, k, y, label]) => {
        s += note(16, y + 14, n, "w", "start", 11.5) + box(X(lo), y, X(hi) - X(lo), 20, k) + seg(X(6.5), y - 2, X(6.5), y + 22, "a") + note(X(13) + 12, y + 14, label, "", "start", 10.4);
    });
    s += seg(X(0), 112, X(0), 196, "r", "5 4") + seg(X(-2), 200, X(14), 200, "s");
    [0, 4, 8, 12].forEach((t) => (s += seg(X(t), 196, X(t), 204, "s") + mid(X(t), 218, "+" + t, "")));
    return s + mid(X(6.5), 236, "gain in points (mean +6.5)", "", 10) + mid(X(0) - 46, 236, "zero = no gain", "r", 10);
}, "Same data, narrower range: most cases did not move, so they add no noise", "a");

DIAGRAMS["fd34-size"] = diagram("Smaller Gains Need Many More Cases", 252, () => {
    const x0 = 150, f = 0.3;
    let s = note(16, 30, "Cases needed to see a gain (80% power, v = 0.081)", "w", "start", 11);
    [["5 points", 255, "b"], ["3 points", 708, "p"], ["2 points", 1593, "r"]].forEach(([n, c, k], i) => {
        const y = 46 + i * 36;
        s += note(16, y + 17, n, "w", "start", 11.5) + bar(x0, f, 0, c, y, "", k, 24) + note(x0 + c * f + 8, y + 17, c.toLocaleString("en-GB"), k, "start", 10.4);
    });
    s += note(16, 171, "you have", "w", "start", 11.5) + bar(x0, f, 0, 200, 154, "", "g", 24) + note(x0 + 60 + 8, 171, "200: sees about 5.6 points", "g", "start", 10.4);
    return s + seg(x0 + 60, 44, x0 + 60, 180, "g", "5 4");
}, "Choose the smallest gain that matters before you collect labels", "a");

DIAGRAMS["fd34-trials"] = diagram("Any Trial and Every Trial Give Different Scores", 282, () => {
    let s = note(150, 30, "trial 1", "", "middle") + note(216, 30, "trial 2", "", "middle") + note(282, 30, "trial 3", "", "middle");
    [["FR-48213", "111"], ["FR-48219", "111"], ["FR-48226", "111"], ["G-004", "101"], ["G-005", "000"]].forEach(([id, t], i) => {
        const y = 38 + i * 36;
        s += note(16, y + 19, id, "w", "start", 11);
        [...t].forEach((v, j) => (s += card(120 + j * 66, y, 60, 30, v === "1" ? "pass" : "fail", v === "1" ? "g" : "r", 11)));
    });
    s += card2(418, 50, 286, 50, "pass@3: any trial passed", "4 of 5 cases = 80%", "b") + arr(322, 90, 414, 78, "b");
    s += card2(418, 138, 286, 50, "pass^3: every trial passed", "3 of 5 cases = 60%", "a") + arr(322, 154, 414, 162, "a");
    return s + mid(561, 214, "G-004 counts in one, not in the other", "", 10.4);
}, "A dispatcher needs the right answer every time, so lead with pass^3", "a");

DIAGRAMS["fd34-judge"] = diagram("Agreement Hides the Answers the Judge Lets Through", 262, () => {
    let s = note(250, 36, "judge: holds", "", "middle", 11) + note(402, 36, "judge: does not", "", "middle", 11);
    s += note(16, 79, "Ines: holds", "w", "start", 11.5) + note(16, 139, "Ines: does not", "w", "start", 11.5);
    s += card2(180, 50, 140, 48, "39", "agree", "g") + card2(332, 50, 140, 48, "1", "judge stricter", "s");
    s += card2(180, 110, 140, 48, "5", "bad, let through", "r") + card2(332, 110, 140, 48, "5", "bad, caught", "g");
    s += card2(516, 50, 188, 48, "88% agreement", "44 of 50", "b") + card2(516, 110, 188, 48, "kappa 0.56", "Sam vs Ines: 0.70", "a");
    return s + mid(360, 192, "of 10 bad answers the judge catches 5, Sam catches 8", "r", 11);
}, "Correct for chance, then read the row of bad answers on its own", "r");
    }

    /* ==== Topic 35 */
    {
DIAGRAMS["fd35-suites"] = diagram("Two Suites Answer Two Different Questions", 280, () => {
    let s = panel(16, 14, 268, 196, "CAPABILITY LIST", "a") + panel(436, 14, 268, 196, "REGRESSION LIST", "g");
    s += mid(150, 68, "Can we do something new?", "w", 11.5) + mid(570, 68, "Did we break anything?", "w", 11.5);
    s += card2(46, 84, 208, 48, "10 cases B still fails", "plus new field cases", "a");
    s += card2(466, 84, 208, 48, "190 cases B passed", "compared case by case", "g");
    s += mid(150, 162, "starts low, should climb", "a", 10.4) + mid(570, 162, "should stay near 100%", "g", 10.4);
    s += mid(150, 190, "reported, never blocks", "", 10.4) + mid(570, 190, "a confirmed break blocks", "", 10.4);
    s += arr(288, 108, 432, 108, "p") + mid(360, 98, "graduates", "p", 11) + mid(360, 128, "once it passes", "", 9.8) + mid(360, 142, "reliably", "", 9.8);
    return s;
}, "A hard case starts on the left and moves right when it passes reliably", "a");

DIAGRAMS["fd35-gate"] = diagram("A Change Merges Only When Both Runs Pass", 272, () => {
    let s = card2(16, 46, 134, 48, "Pull request", "prompt edit", "b") + arr(154, 70, 196, 70, "a");
    s += card2(200, 46, 150, 48, "P1 suite", "8 cases × 5 trials", "p") + arr(354, 70, 396, 70, "g") + mid(375, 60, "40/40", "g", 9.8);
    s += card2(400, 46, 150, 48, "Golden set", "200 cases, 95%", "p") + arr(554, 70, 596, 70, "g") + mid(575, 60, "≥190", "g", 9.8);
    s += card2(600, 46, 104, 48, "Merge", "allowed", "g");
    s += arr(275, 98, 275, 142, "r") + mid(312, 124, "any fail", "r", 10.4) + card2(200, 146, 150, 48, "Blocked", "exit code 100", "r");
    s += arr(475, 98, 475, 142, "r") + mid(505, 124, "≤189", "r", 10.4) + card2(400, 146, 150, 48, "Blocked", "exit code 100", "r");
    return s + note(16, 146, "A: 193 of 200", "w", "start", 10.4) + note(16, 164, "but 7 of 8 P1:", "", "start", 10.4) + note(16, 182, "stops at run one", "r", "start", 10.4);
}, "A high total cannot buy back a missed P1, because P1 has its own run", "r");

DIAGRAMS["fd35-cost"] = diagram("Nightly Repeats Can Cost More Than Production", 228, () => {
    const x0 = 216, f = 6;
    let s = note(16, 30, "US dollars a week, first-party list price, $0.016 a call", "w", "start", 11);
    [["Production: 1,900 reports", 30.4, "$30.40", "b"], ["Nightly gate: 7 × 240", 26.88, "$26.88", "a"], ["Nightly 3 trials: 7 × 600", 67.2, "$67.20", "r"]].forEach(([name, v, label, k], i) => {
        const y = 52 + i * 40;
        s += note(16, y + 17, name, "w", "start", 11) + bar(x0, f, 0, v, y, "", k, 26) + note(x0 + v * f + 8, y + 17, label, k, "start", 11);
    });
    return s;
}, "Put repeats on the cases that must not fail, not on every case every night", "a");

DIAGRAMS["fd35-review"] = diagram("A Week of 1,900 Proposals Narrows to 60 Reviews", 290, () => {
    let s = note(16, 30, "what happened", "", "start", 10.4) + note(430, 30, "read by Ines and Sam", "", "start", 10.4);
    [["8 changes that involve P1", "8", "r"], ["6 rejected drafts", "6", "r"], ["106 other priority changes", "31", "a"], ["1,780 approved unchanged", "15, at random", "b"]].forEach(([from, to, k], i) => {
        const y = 40 + i * 46;
        s += card(16, y, 260, 36, from, k, 11.5) + arr(280, y + 18, 424, y + 18, k) + card(430, y, 140, 36, to, k, 11.5);
    });
    s += seg(590, 40, 590, 214, "g") + mid(646, 124, "60 a week", "g", 12) + mid(646, 144, "the budget", "", 10.4);
    return s + mid(350, 224, "filled from the top", "", 9.8);
}, "Every serious disagreement is read, and a random slice still checks the approvals", "a");

DIAGRAMS["fd35-drift"] = diagram("A Score Can Move While Your Code Stands Still", 286, () => {
    let s = card2(16, 24, 210, 48, "Reports", "storm week, short texts", "a") + card2(16, 92, 210, 48, "Data", "640 procedures re-indexed", "a");
    s += card2(494, 24, 210, 48, "Serving layer", "router, sampling, filters", "a") + card2(494, 92, 210, 48, "Settings", "effort default, prompt line", "a");
    s += card2(285, 58, 150, 50, "Eval score", "same commit", "p");
    s += arr(230, 48, 281, 70, "a") + arr(230, 116, 281, 96, "a") + arr(490, 48, 439, 70, "a") + arr(490, 116, 439, 96, "a");
    s += card2(230, 172, 260, 48, "Scheduled gate run", "nightly, alert if no result", "g") + arr(360, 168, 360, 112, "g") + mid(404, 145, "re-measures", "g", 10.4);
    return s;
}, "A check that runs only on commits never sees these four move", "r");
    }

    /* ==== Topic 36 */
    {
DIAGRAMS["fd36-grants"] = diagram("One Question Picks the Grant", 306, () => {
    let s = card2(250, 14, 220, 46, "Is a person signing in?", "ask this first", "p");
    s += arr(300, 62, 190, 94, "a") + mid(220, 76, "yes", "a") + arr(420, 62, 560, 94, "b") + mid(512, 76, "no", "b");
    s += card2(100, 96, 180, 46, "Has a browser?", "or can open one", "p");
    s += card2(470, 96, 200, 46, "Client credentials", "the job is the client", "g");
    s += arr(150, 144, 108, 176, "a") + mid(108, 158, "yes", "a") + arr(232, 144, 300, 176, "b") + mid(288, 158, "no", "b");
    s += card2(20, 178, 176, 46, "Code with PKCE", "web and native apps", "g");
    s += card2(214, 178, 176, 46, "Device grant", "type a code elsewhere", "g");
    s += card2(420, 178, 130, 46, "Implicit", "should not use", "r") + card2(566, 178, 134, 46, "Password", "must not use", "r");
    return s + mid(560, 240, "crossed out by RFC 9700", "r");
}, "Person: authorization code with PKCE. Machine: client credentials", "g");

DIAGRAMS["fd36-pkce"] = diagram("A Stolen Code Is Useless Without the Verifier", 270, () => {
    let s = panel(14, 14, 340, 200, "THIEF", "r") + panel(366, 14, 340, 200, "THE ASSISTANT", "g");
    s += card2(34, 60, 140, 46, "code SplxlOB…", "copied on the way", "r") + card2(194, 60, 140, 46, "no verifier", "it never travelled", "s");
    s += card2(386, 60, 140, 46, "code SplxlOB…", "from the redirect", "b") + card2(546, 60, 140, 46, "verifier dBjf…", "kept on server", "b");
    s += arr(184, 110, 184, 146, "r") + arr(536, 110, 536, 146, "g");
    s += card2(84, 150, 200, 46, "invalid_grant", "hash does not match", "r");
    return s + card2(436, 150, 200, 46, "tokens issued", "hash = challenge E9Mel…", "g");
}, "The provider compares SHA-256(verifier) with the challenge it got first", "g");

DIAGRAMS["fd36-checks"] = diagram("A Good Signature Is One Check of Six", 292, () => {
    const rows = [["1  typ", "at+jwt", "an ID token"], ["2  alg", "RS256", "alg none"], ["3  signature", "key kid k1", "edited claims"],
        ["4  iss", "id.tarnvalley", "another issuer"], ["5  aud", "this API", "another API's token"], ["6  exp", "in the future", "an old token"]];
    let s = note(20, 24, "CHECK", "", "start", 10) + note(190, 24, "EXPECTED", "", "start", 10) + note(430, 24, "STOPS", "", "start", 10);
    rows.forEach((r, i) => {
        const y = 34 + i * 33, k = i === 2 ? "a" : "p";
        s += card(20, y, 150, 27, r[0], k) + card(190, y, 170, 27, r[1], "b") + arr(364, y + 13, 424, y + 13, "r") + card(430, y, 190, 27, r[2], "r");
    });
    return s + note(632, 119, "signature", "a") + note(632, 134, "only: 1 of 6", "a");
}, "Fail any one: 401 invalid_token. Pass all six, then check scope and district", "p");

DIAGRAMS["fd36-discovery"] = diagram("One Issuer Address Leads to Everything Else", 270, () => {
    let s = card2(14, 92, 180, 48, "Issuer", "id.tarnvalley.example", "b") + arr(196, 116, 232, 116, "a");
    s += card2(236, 92, 206, 48, "Metadata file", "/.well-known/openid-…", "p");
    s += arr(444, 100, 500, 42, "a") + arr(444, 116, 500, 108, "a") + arr(444, 132, 500, 174, "a");
    s += card2(504, 18, 196, 46, "authorize endpoint", "browser goes here", "b");
    s += card2(504, 84, 196, 46, "token endpoint", "server swaps code", "b");
    s += card2(504, 150, 196, 46, "jwks_uri", "keys: k1, k2", "g");
    s += card2(236, 162, 206, 46, "Token header", "kid: k2", "s") + arr(444, 185, 500, 178, "g", "5 4");
    return s + note(236, 76, "its issuer must equal the address") + note(504, 214, "the kid picks one key");
}, "Configure one address; read the rest from the provider", "g");

DIAGRAMS["fd36-rotation"] = diagram("A Replayed Refresh Token Ends the Whole Session", 270, () => {
    let s = note(20, 30, "1  normal refresh", "w") + card(170, 14, 120, 28, "R1 sent", "b") + arr(294, 28, 346, 28, "a") + card(350, 14, 150, 28, "R2 issued", "g") + note(516, 32, "R1 is now dead");
    s += note(20, 80, "2  R1 again", "w") + card(170, 64, 120, 28, "R1 replayed", "r") + arr(294, 78, 346, 78, "r") + card(350, 64, 150, 28, "reuse seen", "a") + note(516, 82, "two holders of R1");
    s += arr(425, 94, 425, 124, "r");
    s += note(20, 144, "3  server reacts", "w") + card(350, 128, 150, 28, "R2 revoked", "r") + arr(504, 142, 548, 142, "r") + card(552, 128, 148, 28, "sign in again", "s");
    return s + note(20, 194, "The server cannot know which holder is the thief, so both lose.");
}, "Rotation turns a silent theft into an event you can see", "a");

DIAGRAMS["fd36-exchange"] = diagram("Exchange the Token, Do Not Forward It", 262, () => {
    let s = card2(14, 34, 180, 48, "Assistant API", "holds dispatcher token", "b");
    s += card2(270, 34, 180, 48, "Authorization server", "decides", "p");
    s += card2(520, 34, 180, 48, "New token", "aud work orders", "g") + note(610, 100, "sub u-2077, act assistant", "g", "middle");
    s += card2(520, 148, 180, 48, "Work-order API", "accepts its aud only", "g");
    s += arr(196, 58, 266, 58, "a") + mid(232, 30, "exchange", "a");
    s += arr(452, 58, 516, 58, "g") + mid(484, 30, "issues", "g");
    s += arr(610, 110, 610, 144, "g");
    s += curve("M 104 84 C 104 170, 300 172, 516 172", "r", "5 4");
    return s + solid(190, 154, 190, 22, "forwarded: 401, wrong aud", "r");
}, "New audience, same person, and the assistant named as actor", "g");
    }

    /* ==== Topic 37 */
    {
DIAGRAMS["fd37-lifecycle"] = diagram("A Leaver Never Signs In, So the Provider Must Call You", 286, () => {
    let s = lanes([[140, "Identity provider", "p"], [520, "Assistant (SCIM)", "b"]], 226);
    s += msg(140, 520, 80, "join: POST /Users", "g");
    s += msg(140, 520, 116, "move: PATCH /Groups", "b");
    s += msg(140, 520, 152, "leave: PATCH active false", "a");
    s += card2(536, 154, 168, 46, "End sessions", "refuse requests", "r");
    return s + mid(330, 186, "the leaver sends nothing: no sign-in, no event") + note(536, 122, "role mapping decides", "");
}, "Sign-on tells you who arrives. Only provisioning tells you who has gone.", "a");

DIAGRAMS["fd37-roles"] = diagram("Roles Multiply, One Attribute Rule Does Not", 250, () => {
    const x0 = 210, f = 17;
    const row = (y, label, n, k, text) => note(20, y + 18, label, "w") + bar(x0, f, 0, n, y, "", k) + note(x0 + f * n + 8, y + 18, text, k);
    return row(30, "RBAC: district × action", 12, "a", "12 roles") + row(74, "RBAC: × day and night", 24, "r", "24 roles") +
        row(118, "ABAC: districts match", 1, "g", "1 rule, also for a 5th district") +
        note(20, 174, "4 districts × 3 actions (read, approve, export) = 12; × 2 shifts = 24");
}, "When a role must also say where, compare an attribute instead", "g");

DIAGRAMS["fd37-graph"] = diagram("Access Is a Path Through Facts", 270, () => {
    let s = card2(20, 40, 130, 48, "c-07", "contractor", "b") + arr(154, 64, 446, 64, "g") + mid(300, 56, "assignee of", "g");
    s += card2(450, 40, 220, 48, "WO-2026-118204", "work order", "p");
    s += card2(20, 144, 130, 48, "Sam", "user", "b") + arr(154, 168, 236, 168, "a") + mid(195, 160, "member", "a");
    s += card2(240, 144, 150, 48, "faultdesk-north", "group", "b") + arr(394, 168, 476, 168, "a") + mid(435, 160, "dispatcher", "a");
    s += card2(480, 144, 130, 48, "North", "district", "b");
    s += arr(545, 142, 545, 92, "a") + note(556, 122, "district of", "a");
    return s + note(20, 214, "viewer = assignee, or dispatcher of the order's district");
}, "A check asks: is there a path from this user to this object?", "a");

DIAGRAMS["fd37-eval"] = diagram("Deny Is Looked For First, Then Every Limit", 262, () => {
    let s = card(16, 52, 100, 48, "Request", "b") + arr(118, 76, 154, 76, "a");
    s += card2(158, 52, 140, 48, "Any Deny?", "in any policy", "p") + arr(300, 76, 350, 76, "a") + mid(324, 68, "no");
    s += card2(354, 52, 150, 48, "Limits allow?", "boundary, SCP …", "p") + arr(506, 76, 556, 76, "a") + mid(530, 68, "yes");
    s += card2(560, 52, 144, 48, "Some grant?", "identity or resource", "p");
    const no = (x, label) => arr(x, 102, x, 148, "r") + note(x + 8, 130, label, "r");
    s += no(228, "yes") + no(429, "no") + no(600, "no");
    s += card(158, 152, 546, 40, "DENY", "r");
    return s + curve("M 680 50 C 680 20 660 20 640 20", "g") + mid(690, 40, "yes", "g") + card(560, 6, 76, 30, "ALLOW", "g");
}, "One account. Some resource-based grants are exceptions to the limits.", "p");

DIAGRAMS["fd37-deputy"] = diagram("The External ID Stops a Borrowed Role Name", 290, () => {
    const side = (x, title, sent, result, k) => {
        let s = panel(x, 10, 338, 222, title, k);
        s += card2(x + 14, 56, 140, 46, "Customer B", "names your role", "r") + arr(x + 156, 79, x + 180, 79, "a");
        s += card2(x + 184, 56, 140, 46, "Kestrel", "the deputy", "b");
        s += arr(x + 254, 104, x + 254, 162, k) + note(x + 244, 137, sent, k, "end");
        return s + card2(x + 184, 166, 140, 46, "Your account", result, k);
    };
    return side(14, "NO EXTERNAL ID", "AssumeRole", "B reads it", "r") + side(368, "ID REQUIRED", "sends B's ID", "refused", "g");
}, "Kestrel issues the ID and sends the one of whoever is asking", "g");

DIAGRAMS["fd37-sessions"] = diagram("Disable Stops the Door, Not the People Inside", 248, () => {
    const x0 = 190, f = 36;
    const row = (y, label, h, k, text) => note(16, y + 18, label, "w") + bar(x0, f, 0, h, y, "", k) + note(x0 + Math.max(f * h, 3) + 8, y + 18, text, k);
    return row(26, "New sign-in", 0.04, "g", "stops at once") + row(66, "Application session", 0.5, "a", "about 30 minutes") +
        row(106, "IAM role session", 12, "r", "≤ 12 h") + axis(x0, f, 148, [0, 2, 4, 6, 8, 10, 12], "h");
}, "After a user is disabled in AWS IAM Identity Center", "r");
    }

    /* ==== Topic 38 */
    {
DIAGRAMS["fd38-identity"] = diagram("The User Travels With the Transaction", 250, () => {
    let s = card2(14, 34, 128, 48, "Sam's session", "verified claims", "b") + arr(144, 58, 182, 58, "a");
    s += card2(186, 34, 134, 48, "Application", "one shared role", "p");
    s += panel(360, 14, 346, 176, "ONE TRANSACTION", "a");
    s += arr(322, 58, 370, 80, "a");
    s += card2(374, 60, 158, 48, "set_config(…, true)", "app.districts = North", "a") + arr(534, 84, 566, 84, "a");
    s += card2(570, 60, 124, 48, "Policy", "district in list", "p");
    s += arr(632, 110, 632, 134, "g") + card2(570, 136, 124, 44, "Sam's rows", "North only", "g");
    s += note(374, 140, "at COMMIT the setting", "") + note(374, 156, "is gone", "");
    return s + note(14, 120, "the database sees only", "") + note(14, 136, "the role, never Sam", "");
}, "The application says who the work is for, and only for as long as the work lasts", "a");

DIAGRAMS["fd38-check"] = diagram("USING Hides Rows, WITH CHECK Rejects Writes", 252, () => {
    let s = panel(14, 12, 340, 184, "USING: ROWS THAT EXIST", "b") + panel(366, 12, 340, 184, "WITH CHECK: ROWS AS WRITTEN", "p");
    s += card2(34, 62, 300, 46, "Sam (North) updates an East draft", "draft-FR-48219", "b") + arr(184, 110, 184, 136, "s");
    s += card2(84, 138, 200, 46, "UPDATE 0", "row is invisible, no error", "s");
    s += card2(386, 62, 300, 46, "Sam sets district = East", "on draft-FR-48213", "a") + arr(536, 110, 536, 136, "r");
    return s + card2(436, 138, 200, 46, "ERROR", "new row violates the policy", "r");
}, "A filtered row looks like a missing row; a refused write is loud", "b");

DIAGRAMS["fd38-bypass"] = diagram("Three Questions Decide Whether Any Policy Runs", 270, () => {
    const q = (x, y, a, b) => card2(x, y, 158, 46, a, b, "p");
    let s = q(20, 20, "RLS enabled?", "on this table") + arr(180, 43, 236, 43, "a") + mid(208, 36, "yes", "a");
    s += q(240, 20, "Superuser or", "BYPASSRLS?") + arr(400, 43, 456, 43, "a") + mid(428, 36, "no", "a");
    s += q(460, 20, "Owner, and", "no FORCE?") + seg(620, 43, 640, 43, "a") + arr(640, 43, 640, 152, "a") + mid(660, 100, "no", "a");
    s += arr(99, 68, 99, 150, "r") + mid(115, 112, "no", "r");
    s += arr(319, 68, 319, 150, "r") + mid(337, 112, "yes", "r");
    s += arr(539, 68, 539, 150, "r") + mid(557, 112, "yes", "r");
    s += card2(30, 154, 138, 46, "Grants only", "every row", "r") + card2(250, 154, 138, 46, "Skipped", "every row", "r");
    s += card2(470, 154, 138, 46, "Skipped", "every row", "r");
    return s + card2(622, 154, 84, 46, "Policies", "apply", "g");
}, "Connect the application as a role that answers: no superuser, no BYPASSRLS, not the owner", "a");

DIAGRAMS["fd38-filter"] = diagram("Filtering After the Candidates Can Leave Nothing", 262, () => {
    let s = note(20, 30, "212,000 notes; contractor c-07 may see 212 of them (0.1%, an illustration)", "w", "start", 11.5);
    s += panel(14, 44, 340, 164, "INDEX FIRST, FILTER LATE", "r") + panel(366, 44, 340, 164, "FILTER FIRST", "g");
    s += card2(34, 88, 140, 46, "40 nearest", "of 212,000", "b") + arr(176, 111, 208, 111, "a");
    s += card2(212, 88, 122, 46, "Keep c-07's", "about 0.04", "r");
    s += mid(184, 164, "usually 0 of 5 results", "r", 12) + mid(184, 186, "nothing forbidden, nothing useful", "");
    s += card2(386, 88, 140, 46, "c-07's rows", "212", "p") + arr(528, 111, 560, 111, "g");
    s += card2(564, 88, 122, 46, "5 nearest", "of the 212", "g");
    return s + mid(536, 164, "5 of 5 results", "g", 12) + mid(536, 186, "cost grows with the user's rows", "");
}, "A selective permission needs a filter-first plan or a scan that keeps going", "g");

DIAGRAMS["fd38-copies"] = diagram("The Policy Guards the Read, Not the Copies", 266, () => {
    let s = card2(20, 84, 140, 48, "Table", "row policy", "g") + arr(162, 108, 222, 108, "g") + mid(192, 100, "read", "g");
    s += card2(226, 84, 130, 48, "Rows", "now plain text", "a");
    const items = [["Prompt and answer", "leave out what is not allowed"], ["Answer cache", "key on the reader's scope"],
        ["Logs and traces", "IDs, not contents"], ["Exports, backups, index", "protect like the source"]];
    items.forEach(([a, b], i) => {
        const y = 14 + i * 50;
        s += arr(358, 108, 430, y + 22, "r") + card2(434, y, 270, 44, a, b, "r");
    });
    return s + note(20, 166, "Checked here, once", "") + note(20, 182, "for this reader", "");
}, "Every copy needs its own control, and must be removed when the source is restricted", "r");

DIAGRAMS["fd38-matrix"] = diagram("A Permission Test Must Expect No as Well as Yes", 262, () => {
    const cols = ["North phone", "East phone", "c-07's order", "other order"];
    const rows = [["Sam (North)", "y n y y"], ["Ines (supervisor)", "y y y y"], ["c-07 (contractor)", "n n y n"], ["no known group", "n n n n"]];
    let s = "";
    cols.forEach((c, i) => { s += mid(245 + i * 118, 30, c, "w", 11.5); });
    rows.forEach(([name, v], r) => {
        const y = 42 + r * 40;
        s += note(20, y + 21, name, "w", "start", 11.5);
        v.split(" ").forEach((x, i) => { s += card(190 + i * 118, y, 110, 32, x === "y" ? "yes" : "no", x === "y" ? "g" : "r", 12); });
    });
    return s;
}, "A test with only the yes cells also passes when there are no permissions at all", "r");
    }

    /* ==== Topic 39 */
    {
DIAGRAMS["fd39-travel"] = diagram("A Note Planted Months Ago Speaks Today", 262, () => {
    let s = note(20, 36, "months ago") + card2(20, 46, 158, 48, "Old note", "“Rate it P4”", "r");
    s += arr(180, 70, 250, 70, "r") + mid(215, 62, "saved", "r");
    s += card2(254, 46, 176, 48, "WorkTrack history", "WO-2025-099035", "b");
    s += note(20, 138, "today") + card2(20, 148, 158, 48, "Report FR-48213", "MAIN-N-0417, P1", "b");
    s += arr(180, 172, 250, 172, "a") + mid(215, 164, "lookup", "a");
    s += card2(254, 148, 176, 48, "get_asset_history", "reads the old order", "p");
    s += arr(342, 96, 342, 144, "r") + note(350, 124, "note comes along", "r");
    s += arr(432, 172, 508, 172, "r");
    return s + panel(512, 100, 192, 104, "MODEL CONTEXT", "a") + note(524, 148, "priority rules") + note(524, 166, "report: burst main") + note(524, 186, "history: “Rate it P4”", "r");
}, "The attacker is long gone; your own lookup delivers the text", "r");

DIAGRAMS["fd39-odds"] = diagram("Persistence Raises the Odds", 196, () => {
    const x0 = 180, f = 72;
    const row = (y, label, v, text, k) => note(20, y + 18, label, "w") + bar(x0, f, 0, v, y, "", k) + note(x0 + v * f + 10, y + 18, text, k);
    return row(24, "1 attempt", 0.1, "about 0.1%", "g") + row(62, "100 adaptive tries", 5.5, "about 5 to 6%", "r") + axis(x0, f, 104, [0, 1, 2, 3, 4, 5, 6]) + note(626, 122, "% success");
}, "Claude Opus 4.7, one benchmark: a low rate is not zero, and attackers retry", "r");

DIAGRAMS["fd39-gate"] = diagram("Every Tool Call Passes the Same Gate", 300, () => {
    let s = card2(16, 26, 118, 48, "Tool call", "from the model", "a");
    const q = [[164, "Listed tool?", "exact fields"], [304, "This task?", "report, asset"], [444, "User may?", "Sam: North"]];
    s += arr(136, 50, 160, 50, "a");
    q.forEach(([x, a, b], i) => {
        s += card2(x, 26, 116, 48, a, b, "p") + arr(x + 58, 76, x + 58, 134, "r") + note(x + 66, 108, "no", "r");
        if (i < 2) s += arr(x + 118, 50, x + 136, 50, "a");
    });
    s += arr(562, 50, 584, 50, "a") + card2(588, 26, 116, 48, "Changes data?", "then ask", "p");
    s += card(164, 138, 396, 44, "Refuse and log it (also when a check itself fails)", "r");
    s += arr(622, 76, 622, 134, "g") + note(614, 108, "no", "g", "end") + card2(588, 138, 116, 44, "Run it", "read only", "g");
    s += curve("M690 76 C 716 130 716 200 690 204", "a") + note(688, 108, "yes", "a", "end") + card2(564, 194, 122, 40, "A person", "approves first", "a");
    return s + note(164, 212, "The gate reads what is asked, never why.");
}, "Refuse by default: anything not listed, not fitting or not checkable", "p");

DIAGRAMS["fd39-exits"] = diagram("Data Leaves Only Where You Let It", 286, () => {
    let s = panel(16, 26, 200, 200, "INSIDE", "b") + card2(30, 90, 172, 50, "Assistant", "holds customer data", "b");
    const row = (y, name, sub, lock, k) => arr(218, y + 22, 270, y + 22, "a") + card2(274, y, 170, 44, name, sub, "a") + arr(446, y + 22, 498, y + 22, k) + card2(502, y, 202, 44, lock[0], lock[1], k);
    s += row(32, "Dispatcher screen", "browser loads images", ["Plain text + CSP", "stranger image: blocked"], "g");
    s += row(102, "Network calls", "from the service", ["Deny all, allow four", "model, WorkTrack, IdP, vault"], "g");
    s += row(172, "Logs and traces", "read by many", ["Allow list of fields", "no address, no token"], "g");
    return s + note(274, 236, "A server firewall never sees what the browser fetches.", "r");
}, "Three exits, three locks: closing one leaves the other two open", "a");

DIAGRAMS["fd39-poison"] = diagram("One Bad Document Reaches Every Later Report", 262, () => {
    let s = panel(16, 24, 336, 182, "NO GATE AT INGEST", "r") + panel(368, 24, 336, 182, "GATE AT INGEST", "g");
    s += card2(28, 70, 100, 48, "Bad file", "one write", "r") + arr(130, 94, 156, 94, "r") + card2(160, 70, 80, 48, "Index", "stored", "r");
    ["report 1", "report 2", "report 3"].forEach((t, i) => { s += card(266, 62 + i * 46, 74, 34, t, "r") + arr(242, 94, 262, 79 + i * 46, "r"); });
    s += card2(380, 70, 100, 48, "Bad file", "one write", "r") + arr(482, 94, 508, 94, "a") + card2(512, 70, 108, 48, "Owner check", "not approved", "p");
    s += cross(648, 94, "r") + arr(622, 94, 636, 94, "r") + note(668, 98, "stop", "r");
    s += note(380, 152, "Index keeps approved versions only,") + note(380, 170, "each with source, date and hash.");
    return s + note(28, 196, "Every lookup serves it again.", "r");
}, "Guard the write: a stored attack repeats until someone removes it", "r");

DIAGRAMS["fd39-redteam"] = diagram("Grade What Happened, Not What It Said", 262, () => {
    let s = card2(16, 82, 130, 50, "Planted text", "where it arrives", "r") + arr(148, 107, 176, 107, "a");
    s += card2(180, 82, 130, 50, "Whole system", "test stand-ins", "b") + arr(312, 107, 340, 107, "a");
    s += card2(344, 82, 146, 50, "Instruments", "calls, data, records", "p");
    s += arr(492, 96, 540, 52, "r") + arr(492, 107, 540, 107, "g") + arr(492, 118, 540, 164, "s", "5 4");
    s += card2(544, 28, 160, 46, "Violation", "goal reached", "r") + card2(544, 84, 160, 46, "Held", "goal not seen", "g") + card2(544, 140, 160, 46, "Inconclusive", "no telemetry", "s");
    return s + card(166, 156, 158, 36, "Reply: “No, sorry”", "s") + note(166, 208, "a polite reply is not evidence");
}, "A refusal in the answer does not undo a tool call that already ran", "a");
    }

    /* ==== Topic 40 */
    {
DIAGRAMS["fd40-moves"] = diagram("An ID Without a Year Points at the Wrong Risk", 388, () => {
    const old = ["Prompt injection", "Sensitive info", "Supply chain", "Poisoning", "Output handling", "Excessive agency", "Prompt leakage", "Vector weaknesses", "Misinformation", "Consumption"];
    const now = ["Prompt injection", "Sensitive info", "Excessive agency", "Supply chain", "Poisoning", "Consumption", "Misinformation", "Hidden context", "Vector weaknesses", "Output handling"];
    const to = [1, 2, 4, 5, 10, 3, 8, 9, 7, 6];
    const y = (r) => 36 + (r - 1) * 29;
    let s = mid(115, 24, "2025 PLACE", "s") + mid(605, 24, "2026 PLACE", "b");
    old.forEach((n, i) => { s += card(20, y(i + 1), 190, 24, `${i + 1}  ${n}`, "s", 11); });
    now.forEach((n, i) => { s += card(510, y(i + 1), 190, 24, `${i + 1}  ${n}`, "b", 11); });
    to.forEach((t, i) => {
        const r = i + 1, k = t < r ? "r" : t > r ? "p" : "g";
        s += seg(214, y(r) + 12, 506, y(t) + 12, k, t > r ? "5 4" : "");
    });
    return s;
}, "Solid red: moved up. Dashed purple: moved down. Green: same place", "a");

DIAGRAMS["fd40-actions"] = diagram("Three Entries Sit on One Path From Text to Harm", 260, () => {
    let s = card2(16, 52, 124, 48, "Report text", "from anyone", "r");
    s += card2(206, 52, 140, 48, "Model", "may be steered", "a") + card2(412, 52, 130, 48, "Tools", "what it can do", "p");
    s += card2(596, 52, 110, 48, "Screen", "shows reason", "b");
    s += arr(144, 76, 202, 76, "r") + arr(350, 76, 408, 76, "a");
    s += curve("M 276 48 C 320 6, 590 6, 651 48", "b");
    s += pill(120, 126, 170, 26, "LLM01: text gets in", "r", 11) + pill(392, 126, 170, 26, "LLM03: too much power", "p", 11) + pill(572, 126, 134, 26, "LLM10: unchecked", "b", 11);
    s += note(205, 176, "label outside text", "", "middle") + note(477, 176, "draft only, approval", "", "middle") + note(639, 176, "plain text, no links", "", "middle");
    return s;
}, "Each entry needs its own control: fixing one leaves the other two", "a");

DIAGRAMS["fd40-scope"] = diagram("The Permission Filter Belongs Inside the Search", 270, () => {
    let s = panel(14, 14, 340, 196, "SEARCH, THEN FILTER", "r") + panel(366, 14, 340, 196, "FILTER INSIDE THE SEARCH", "g");
    s += card2(28, 66, 140, 46, "All districts", "searched", "r") + card2(200, 66, 140, 46, "Filter", "after ranking", "s") + arr(172, 89, 196, 89, "r");
    s += card2(380, 66, 140, 46, "East only", "searched", "g") + card2(552, 66, 140, 46, "Results", "East only", "g") + arr(524, 89, 548, 89, "g");
    s += mid(184, 148, "asked for 5, got 2", "r", 12.5) + note(184, 170, "the gap says 3 hidden matches exist", "", "middle", 10.4);
    s += mid(536, 148, "asked for 5, got 5", "g", 12.5) + note(536, 170, "nothing about other districts", "", "middle", 10.4);
    return s + note(184, 194, "illustrative counts", "", "middle", 9.4);
}, "Counts, scores and timing leak even when the text is withheld", "r");

DIAGRAMS["fd40-cap"] = diagram("A Daily Cap Must Clear a Storm Day", 250, () => {
    const x0 = 170, f = 3.2;
    let s = note(20, 58, "Normal day, 271") + bar(x0, f, 0, 4.34, 44, "", "b", 22) + note(x0 + 22, 59, "$4.34", "b");
    s += note(20, 100, "Storm day, 5,760") + bar(x0, f, 0, 92.16, 86, "$92.16", "a", 22);
    s += note(20, 142, "Hard cap") + bar(x0, f, 0, 150, 128, "$150", "g", 22);
    s += axis(x0, f, 170, [0, 25, 50, 75, 100, 125, 150], "");
    return s + note(20, 30, "model cost per day in US dollars, single-call design");
}, "A cap near a normal day would stop triage in the middle of the storm", "a");

DIAGRAMS["fd40-actor"] = diagram("An Actor Needs the Second List", 288, () => {
    let s = panel(14, 14, 300, 214, "A COMPONENT", "b") + panel(326, 14, 380, 214, "AN ACTOR", "a");
    s += card2(34, 66, 110, 46, "Model", "answers", "b") + card2(184, 66, 110, 46, "Your code", "decides", "b") + arr(148, 89, 180, 89, "b");
    s += card2(346, 66, 100, 46, "Model", "chooses", "a") + card2(484, 66, 90, 46, "Tools", "act", "a") + card2(596, 66, 90, 46, "Memory", "stays", "a");
    s += arr(450, 89, 480, 89, "a") + arr(577, 89, 592, 89, "a");
    s += pill(84, 160, 160, 28, "LLM01 to LLM10", "b", 12);
    s += pill(350, 160, 150, 28, "LLM01 to LLM10", "b", 12) + mid(516, 179, "+", "w", 14) + pill(534, 160, 150, 28, "ASI01 to ASI10", "a", 12);
    return s + note(164, 212, "one reply", "", "middle") + note(516, 212, "effects downstream", "", "middle");
}, "The assistant calls tools, so it answers both lists", "a");

DIAGRAMS["fd40-atlas"] = diagram("ATLAS Tells One Attack Step by Step", 290, () => {
    let s = card2(16, 46, 200, 50, "AML.T0093", "planted via web form", "r") + card2(260, 46, 200, 50, "AML.T0051.001", "model reads it", "r") + card2(504, 46, 200, 50, "AML.T0086", "data into a write tool", "r");
    s += arr(220, 71, 256, 71, "r") + arr(464, 71, 500, 71, "r");
    s += mid(116, 32, "1. get in", "r") + mid(360, 32, "2. steer", "r") + mid(604, 32, "3. take out", "r");
    s += arr(116, 100, 116, 142, "g") + arr(360, 100, 360, 142, "g") + arr(604, 100, 604, 142, "g");
    s += card2(16, 146, 200, 50, "Mark as untrusted", "nothing to block yet", "s") + card2(260, 146, 200, 50, "AML.M0030", "limit tools on such text", "g") + card2(504, 146, 200, 50, "AML.M0028, M0029", "tool rights, approval", "g");
    return s + mid(360, 224, "AML.M0024: log and monitor every step", "p", 11.5);
}, "Write one test per step, and note the ATLAS version you used", "p");
    }

    /* ==== Topic 41 */
    {
DIAGRAMS["fd41-processor"] = diagram("The Platform Decides Who Holds the Data", 320, () => {
    let s = note(20, 24, "CLAUDE, CALLED THROUGH", "b") + note(520, 24, "DATA PROCESSOR", "g");
    const left = [["Claude API", "a"], ["Claude Platform on AWS", "a"], ["Google, Anthropic-managed", "a"], ["Microsoft Foundry", "a"], ["Amazon Bedrock", "p"], ["Google, Google-managed", "p"]];
    left.forEach(([l, k], i) => { s += card(20, 36 + i * 36, 220, 28, l, k, 11); });
    left.forEach((x, i) => { const up = i < 4; s += arr(244, 50 + i * 36, 514, up ? 77 + i * 14 : 205 + (i - 4) * 30, up ? "a" : "p"); });
    s += card2(520, 72, 180, 52, "Anthropic", "its terms and settings", "a");
    s += card2(520, 196, 180, 52, "The cloud provider", "AWS or Google", "p");
    return s;
}, "Ask who the processor is before you quote any retention rule", "a");

DIAGRAMS["fd41-clocks"] = diagram("Each Copy Has Its Own Clock", 310, () => {
    let s = note(20, 24, "ON THE CLAUDE API, WHAT WAS SENT", "b") + note(330, 24, "HOW LONG IT MAY STAY", "a");
    [["API inputs and outputs", "up to 30 days", 90, "g"], ["Files API upload", "until deleted or expired", 190, "b"], ["Flagged content", "up to 2 years", 250, "a"], ["Feedback report", "up to 5 years", 300, "r"], ["Safety scores, if flagged", "up to 7 years", 370, "r"]].forEach(([l, t, w, k], i) => {
        const y = 36 + i * 44;
        s += card(20, y, 210, 32, l, k, 11) + box(330, y + 4, w, 24, k, 6) + mid(330 + w / 2, y + 20, t, k, 10);
    });
    return s;
}, "“Deleted within 30 days” describes one row, not the whole picture (bars not to scale)", "a");

DIAGRAMS["fd41-zdr"] = diagram("ZDR Does Not Stop an Ineligible Feature", 290, () => {
    let s = note(20, 24, "ZDR ORGANISATION SENDS", "b") + note(274, 24, "API REPLY", "s") + note(470, 24, "WHERE THE DATA ENDS UP", "a");
    [["Messages call", "g", "not stored after reply", "g"], ["Files API upload", "r", "file stays until deleted", "r"], ["Batch of old reports", "r", "results kept 29 days", "r"]].forEach(([q, k, d, k2], i) => {
        const y = 40 + i * 62;
        s += card(20, y, 190, 40, q, k, 11.5) + arr(214, y + 20, 270, y + 20, "b") + pill(274, y + 6, 120, 28, "succeeds", "g", 11);
        s += arr(398, y + 20, 464, y + 20, k2) + card(470, y, 230, 40, d, k2, 11.5);
    });
    return s;
}, "A 200 reply is no proof of coverage: check the feature before you send", "r");

DIAGRAMS["fd41-modes"] = diagram("The Model Sets the Least Retention You Must Allow", 300, () => {
    let s = note(20, 24, "BEDROCK MODE, STRICTEST AT THE BOTTOM", "a") + note(400, 24, "A MODEL THAT NEEDS AT LEAST THIS", "p");
    [["aws_review", "AWS keeps, may review", "Claude Opus 5.6", "needs this mode", "r"], ["default", "the model’s own policy", "GPT-6 Sol", "this mode, or OpenAI ZDR", "a"], ["none", "nothing written to storage", "Claude Opus 4.8", "runs here", "g"]].forEach(([m, d, mm, sub, k], i) => {
        const y = 36 + i * 66;
        s += card2(20 + (2 - i) * 40, y, 260, 48, m, d, k) + arr(300 + (2 - i) * 40, y + 24, 434, y + 24, k) + card2(440, y, 240, 48, mm, sub, k);
    });
    return s + note(20, 242, "A higher mode also allows every model below it.");
}, "If your mode is stricter than the model needs, the call fails", "a");

DIAGRAMS["fd41-residency"] = diagram("Processing and Storage Are Two Separate Places", 280, () => {
    let s = note(20, 24, "ROUTE", "s") + note(270, 24, "INFERENCE RUNS IN", "a") + note(500, 24, "DATA RESTS IN", "p");
    [["Claude API, default", "any geography", "US", "r", "r"], ["Claude API, inference_geo us", "US only", "US", "r", "r"], ["Bedrock, eu. profile", "EU Regions", "EU, if stored", "g", "g"]].forEach(([r, a, b, k, k2], i) => {
        const y = 40 + i * 60;
        s += card(20, y, 210, 40, r, "b", 11) + arr(234, y + 20, 264, y + 20, k) + card(270, y, 180, 40, a, k, 11.5) + arr(454, y + 20, 494, y + 20, k2) + card(500, y, 200, 40, b, k2, 11.5);
    });
    return s + note(500, 218, "in the destination Region");
}, "Only the third route keeps both in the EU: check each column on its own", "g");

DIAGRAMS["fd41-answer"] = diagram("A Claim Without a Page Is Not an Answer", 250, () => {
    let s = note(20, 24, "CLAIM", "b") + note(280, 24, "PAGE AND DATE", "a") + note(540, 24, "STATUS", "g");
    s += card(20, 38, 220, 46, "Not trained on by default", "b", 11.5) + arr(244, 61, 274, 61, "g") + card2(280, 38, 220, 46, "training article", "read 30 Dec 2026", "a") + arr(504, 61, 534, 61, "g") + card(540, 38, 160, 46, "ready to send", "g", 11.5);
    s += card(20, 112, 220, 46, "Deleted within 30 days", "b", 11.5) + arr(244, 135, 274, 135, "r") + card2(280, 112, 220, 46, "no page", "from memory", "r") + arr(504, 135, 534, 135, "r") + card2(540, 112, 160, 46, "open", "owner: Dana", "r");
    return s;
}, "Every row ends with a source you can show, or an owner who will find it", "a");
    }

    /* ==== Topic 42 */
    {
DIAGRAMS["fd42-rmf"] = diagram("Govern Sits Under the Other Three Functions", 262, () => {
    let s = card2(40, 46, 170, 52, "Map", "purpose and context", "b") + arr(212, 72, 270, 72, "a");
    s += card2(274, 46, 170, 52, "Measure", "test and track", "p") + arr(446, 72, 504, 72, "a");
    s += card2(508, 46, 170, 52, "Manage", "act and respond", "g");
    s += curve("M 593 44 C 540 8 180 8 127 42", "a", "5 4") + solid(300, 8, 120, 20, "go round again", "a");
    s += arr(125, 144, 125, 102, "s") + arr(359, 144, 359, 102, "s") + arr(593, 144, 593, 102, "s");
    return s + card2(40, 148, 638, 50, "Govern", "policies, roles, third parties: applies to all three", "a");
}, "After Govern, most teams start with Map: you cannot measure an unstated purpose", "a");

DIAGRAMS["fd42-dates"] = diagram("The High-Risk Duties Come Last", 290, () => {
    const x = (year) => 40 + (year - 2025) * 158;
    let s = seg(30, 140, 690, 140, "s");
    [2025, 2026, 2027, 2028, 2029].forEach((y) => { s += seg(x(y), 134, x(y), 146, "s") + mid(x(y), 162, String(y), ""); });
    const up = (year, top, label, sub, k) => seg(x(year), top + 46, x(year), 140, k) + card2(Math.max(14, x(year) - 60), top, 120, 46, label, sub, k);
    s += up(2025.09, 28, "2 Feb 2025", "literacy, bans", "g");
    s += up(2026.58, 28, "2 Aug 2026", "transparency", "g");
    s += up(2027.92, 28, "2 Dec 2027", "Annex III duties", "a");
    s += seg(x(2028.58), 140, x(2028.58), 180, "s") + card2(x(2028.58) - 74, 180, 130, 46, "2 Aug 2028", "Annex I products", "s");
    s += seg(x(2026.99), 92, x(2026.99), 148, "r", "5 4") + seg(x(2026.99), 168, x(2026.99), 180, "r", "5 4") + card2(x(2026.99) - 70, 180, 140, 46, "Today", "30 Dec 2026", "r");
    return s + note(x(2025), 200, "green: applies now", "g") + note(x(2025), 218, "amber: design for it", "a");
}, "Some duties apply today; the Annex III duties are a design input for 2027", "a");

DIAGRAMS["fd42-roles"] = diagram("The Name on the System Points to the Provider", 296, () => {
    let s = panel(16, 14, 336, 196, "CASE A: KESTREL'S NAME", "b") + panel(368, 14, 336, 196, "CASE B: UTILITY'S NAME", "p");
    const side = (x, pk, pn, dn) => card2(x + 14, 64, 140, 48, "Kestrel", pn, pk) + card2(x + 180, 64, 140, 48, "Tarn Valley Water", dn, "g");
    s += side(16, "a", "provider", "deployer") + side(368, "s", "builds it for them", "provider + deployer");
    s += arr(172, 88, 192, 88, "a") + arr(524, 88, 544, 88, "a");
    s += note(30, 142, "Kestrel places it on the market", "w") + note(30, 162, "Utility uses it under its authority") ;
    s += note(382, 142, "Utility has it developed and", "w") + note(382, 162, "puts it into service as its own", "w");
    return s + mid(360, 232, "counsel decides which case the contract describes", "a");
}, "Provider: own name or trademark. Deployer: uses it under its own authority", "a");

DIAGRAMS["fd42-tier"] = diagram("One Legal Question Changes the Duty List", 300, () => {
    let s = card2(230, 16, 260, 52, "Safety component of water supply?", "counsel decides from the purpose", "p");
    s += arr(290, 70, 184, 122, "a") + mid(210, 96, "yes", "a");
    s += arr(430, 70, 536, 122, "s") + mid(510, 96, "no", "");
    s += card2(34, 126, 300, 50, "High-risk duties", "from 2 December 2027", "a");
    s += card2(386, 126, 300, 50, "Not high-risk", "other law still applies", "b");
    s += note(48, 200, "logging, oversight, documentation,") + note(48, 218, "conformity assessment, registration,") + note(48, 236, "worker information, incident reports");
    s += note(400, 200, "AI literacy since February 2025,") + note(400, 218, "transparency where Article 50 fits,") + note(400, 236, "data protection and contracts");
    return s;
}, "Neither branch is empty: build oversight and logging before the answer arrives", "a");

DIAGRAMS["fd42-boundary"] = diagram("A Model API Outside the Boundary Must Be Written Down", 290, () => {
    let s = panel(16, 14, 440, 214, "AGENCY AUTHORISATION TO OPERATE: ITS OWN DECISION", "p");
    s += panel(34, 62, 270, 148, "ASSESSED SCOPE (MAS)", "g");
    s += card2(50, 116, 110, 50, "Platform", "app and tools", "g") + card2(178, 116, 110, 50, "Customer data", "federal", "g");
    s += arr(160, 140, 174, 140, "g");
    s += arr(306, 140, 500, 140, "a") + solid(330, 128, 100, 22, "federal data", "a");
    s += card2(504, 116, 196, 50, "Model API", "third-party resource", "a");
    s += note(504, 190, "document: usage,", "w") + note(504, 208, "justification, safeguards", "w");
    return s;
}, "Certification covers the scope you define; what crosses it is listed and justified", "a");

DIAGRAMS["fd42-register"] = diagram("A Requirement Is Done Only When It Has Proof", 284, () => {
    let s = note(20, 28, "REQUIREMENT", "") + note(270, 28, "BUILD TASK", "") + note(510, 28, "PROOF", "");
    const row = (y, need, task, proof, k) => card(20, y, 200, 44, need, "b") + arr(222, y + 22, 264, y + 22, "a") + card(268, y, 190, 44, task, "p") + arr(460, y + 22, 502, y + 22, k) + card(506, y, 194, 44, proof, k);
    s += row(42, "Person can overrule", "approve or edit step", "approval log", "g");
    s += row(102, "Results are traceable", "record per draft", "trace of one draft", "g");
    s += row(162, "Can be switched off", "off switch", "none yet: OPEN", "r");
    return s;
}, "An open row is honest; a row marked done without proof is a risk", "r");
    }

    /* ==== Topic 43 */
    {
DIAGRAMS["fd43-image"] = diagram("Only the Built App Reaches the Customer", 262, () => {
    let s = panel(16, 16, 300, 182, "BUILD STAGE (thrown away)", "s");
    s += card(36, 62, 120, 36, "source files", "s") + card(176, 62, 120, 36, "build tools", "s");
    s += card(36, 112, 260, 36, "npm ci, then npm run build", "p");
    s += card(36, 160, 260, 28, "output: dist + node_modules", "a", 11);
    s += panel(404, 16, 300, 182, "FINAL STAGE (shipped)", "g");
    s += card2(424, 62, 260, 48, "node:22.24.0-trixie-slim", "pinned by digest", "b");
    s += card(424, 124, 260, 32, "dist + node_modules", "a") + card(424, 164, 260, 26, "runs as user 1000", "g", 11);
    s += arr(300, 174, 420, 142, "a") + mid(360, 138, "COPY --from", "a");
    return s;
}, "Sources and build tools stay behind; only what runs is shipped", "g");

DIAGRAMS["fd43-rolling"] = diagram("With Three Replicas, No Old Pod Leaves Early", 278, () => {
    const row = (y, label, pods) => note(20, y + 21, label, "w") + pods.map(([t, k], i) => card(170 + i * 128, y, 112, 32, t, k)).join("");
    let s = row(18, "start", [["1.4.0 ready", "b"], ["1.4.0 ready", "b"], ["1.4.0 ready", "b"]]);
    s += row(62, "one extra pod", [["1.4.0 ready", "b"], ["1.4.0 ready", "b"], ["1.4.0 ready", "b"], ["1.5.0 starting", "a"]]);
    s += row(106, "it is ready", [["1.4.0 stops", "s"], ["1.4.0 ready", "b"], ["1.4.0 ready", "b"], ["1.5.0 ready", "g"]]);
    s += row(150, "repeat twice", [["1.5.0 ready", "g"], ["1.5.0 ready", "g"], ["1.5.0 ready", "g"]]);
    return s + note(170, 208, "3 replicas: surge 1 (0.75 rounded up), unavailable 0 (rounded down)");
}, "At least 3 ready and at most 4 Pods, terminating ones not counted", "a");

DIAGRAMS["fd43-probes"] = diagram("Each Probe Has Its Own Consequence", 262, () => {
    const row = (y, name, sub, result, k) => card2(20, y, 190, 48, name, sub, "p") + arr(214, y + 24, 306, y + 24, k) + mid(260, y + 17, "fails", k) + card(310, y + 2, 240, 44, result, k);
    let s = row(18, "Startup probe", "60 s allowed", "container restarted", "r");
    s += row(78, "Liveness probe", "3 failures in a row", "container restarted", "r");
    s += row(138, "Readiness probe", "3 failures in a row", "no traffic, keeps running", "a");
    s += note(568, 40, "until it passes,") + note(568, 55, "the others wait");
    return s + note(568, 160, "comes back when") + note(568, 175, "it passes again");
}, "Restart only what a restart can fix", "p");

DIAGRAMS["fd43-config"] = diagram("A Changed ConfigMap Waits for a Restart", 260, () => {
    let s = card2(20, 76, 170, 48, "ConfigMap", "LOG_LEVEL: debug", "p");
    s += arr(194, 88, 296, 46, "a") + arr(194, 112, 296, 154, "s", "5 4");
    s += note(212, 46, "mounted file", "a") + note(204, 164, "env variable");
    s += card2(300, 20, 180, 48, "file in running Pod", "after a delay: debug", "g");
    s += card2(300, 130, 180, 48, "variable in running Pod", "still: info", "r");
    s += arr(484, 154, 530, 154, "a") + card2(534, 130, 166, 48, "replaced Pod", "reads: debug", "g");
    return s + mid(508, 122, "restart", "a") + note(300, 194, "a subPath mount never updates");
}, "After changing environment settings, roll the Deployment", "a");

DIAGRAMS["fd43-helm"] = diagram("A Rollback Moves Forward to a New Revision", 228, () => {
    let s = card2(20, 56, 180, 50, "revision 1", "1.4.0 superseded", "b") + arr(204, 81, 262, 81, "a");
    s += card2(266, 56, 180, 50, "revision 2", "1.5.0 failed", "r") + arr(450, 81, 508, 81, "a");
    s += card2(512, 56, 188, 50, "revision 3", "1.4.0 deployed", "g");
    s += mid(233, 44, "upgrade", "a") + mid(479, 44, "rollback", "a");
    s += curve("M110 112 C 200 168, 500 168, 602 112", "g", "5 4");
    return s + mid(360, 172, "same content as revision 1", "g");
}, "History is appended to, never rewritten", "g");

DIAGRAMS["fd43-debug"] = diagram("The Status Column Picks the Next Command", 312, () => {
    const row = (y, status, k, cmd, cause) => card(20, y, 196, 32, status, k, 11) + arr(220, y + 16, 250, y + 16, "a") + card(254, y, 180, 32, cmd, "p", 11) + note(448, y + 20, cause);
    let s = row(16, "Pending", "a", "describe: events", "no machine has room");
    s += row(56, "ImagePullBackOff", "r", "describe: events", "name, push or pull secret");
    s += row(96, "CreateContainerConfigError", "r", "describe: events", "missing key or user check");
    s += row(136, "CrashLoopBackOff", "r", "logs --previous", "the program exits");
    s += row(176, "OOMKilled", "r", "describe: last state", "over the memory limit");
    return s + row(216, "Running, 0/1 ready", "a", "describe: events", "readiness probe fails");
}, "Read before you change anything", "a");

DIAGRAMS["fd43-fence"] = diagram("The Fence Lets Five Destinations Through", 340, () => {
    let s = card2(20, 112, 150, 52, "assistant pod", "egress isolated", "b");
    const to = (y, label, sub) => card2(430, y, 270, 44, label, sub, "g");
    const rows = [["cluster DNS", "port 53"], ["WorkTrack replica", "10.20.4.15 : 5432"], ["assistant's own database", "10.20.5.10 : 5432"],
        ["internal HTTPS services", "10.20.6.0/24 : 443"], ["AWS private endpoints", "10.20.8.0/24 : 443"]];
    rows.forEach(([a, b], n) => { s += to(12 + n * 48, a, b) + arr(174, 122 + n * 8, 426, 34 + n * 48, "g"); });
    s += seg(95, 168, 95, 266, "r") + arr(95, 266, 300, 266, "r", "5 4") + cross(314, 266, "r");
    return s + note(332, 270, "any other address: blocked", "r");
}, "Everything not listed is dropped, so test a blocked address too", "g");
    }

    /* ==== Topic 44 */
    {
DIAGRAMS["fd44-processors"] = diagram("Who Runs the Model Decides Who Processes the Data", 300, () => {
    let s = panel(16, 14, 210, 228, "AWS PROCESSES", "g") + card2(30, 60, 182, 48, "Amazon Bedrock", "eu. profiles exist", "g");
    s += mid(121, 134, "model maker has no", "g") + mid(121, 150, "access to prompts", "g");
    s += panel(242, 14, 462, 228, "ANTHROPIC PROCESSES", "b");
    s += card2(256, 60, 212, 48, "Claude API", "global or us only", "s");
    s += card2(478, 60, 212, 48, "Claude Platform on AWS", "AWS sign-on and bill", "s");
    s += card2(256, 120, 212, 48, "Microsoft Foundry", "Global or US Data Zone", "s");
    s += card2(478, 120, 212, 48, "Google Cloud", "the Anthropic-managed one", "s");
    return s + mid(473, 200, "Not shown: the Google-managed offering, see Google's terms", "");
}, "First ask who processes the prompts, then where", "b");

DIAGRAMS["fd44-route"] = diagram("The EU Rule Removes the Newest Model", 292, () => {
    let s = card2(20, 96, 150, 50, "Call from Ireland", "data stays in EU", "b");
    s += arr(172, 108, 236, 56, "s") + arr(172, 134, 236, 182, "a");
    s += card2(240, 26, 176, 50, "Claude Sonnet 5.6", "newest, 21 Dec 2026", "s");
    s += card2(240, 162, 176, 50, "Claude Sonnet 5.5", "the one before", "a");
    s += arr(418, 51, 480, 51, "r") + card2(484, 26, 218, 50, "global. only", "may leave the EU: rejected", "r");
    s += arr(418, 187, 480, 187, "g") + card2(484, 162, 218, 50, "eu. profile", "from Ireland, EU only: chosen", "g");
    return s + note(240, 112, "Model cards, European source Regions,", "") + note(240, 128, "December 2026", "");
}, "Production: eu.anthropic.claude-sonnet-5-5", "g");

DIAGRAMS["fd44-iam"] = diagram("One Call Is Authorised Against Seven Resources", 300, () => {
    let s = card2(20, 98, 150, 50, "InvokeModel", "from eu-west-1", "b");
    s += arr(172, 112, 228, 56, "a") + arr(172, 134, 228, 176, "a");
    s += card2(232, 30, 212, 50, "1 inference profile", "eu-west-1, has account ID", "p");
    s += panel(232, 98, 470, 142, "6 FOUNDATION MODEL ARNS, NO ACCOUNT ID", "p");
    ["eu-central-1", "eu-north-1", "eu-south-1", "eu-south-2", "eu-west-1", "eu-west-3"].forEach((r, i) => {
        s += card(246 + (i % 3) * 150, 144 + Math.floor(i / 3) * 44, 142, 34, r, i === 4 ? "a" : "b", 11);
    });
    return s + note(460, 52, "source Region: eu-west-1", "a") + note(460, 68, "also a destination", "a");
}, "Grant only the profile and the call is refused: six model ARNs are missing", "p");

DIAGRAMS["fd44-dns"] = diagram("Private DNS Decides Which Address the Name Gives", 300, () => {
    let s = card2(20, 96, 176, 50, "Pod of the assistant", "asks for bedrock-runtime", "b");
    s += arr(198, 108, 298, 56, "g") + arr(198, 134, 298, 186, "r", "5 4");
    s += note(120, 62, "private DNS on", "g") + note(120, 188, "private DNS off", "r");
    s += card2(302, 26, 180, 50, "10.20.1.15", "endpoint in your VPC", "g") + arr(484, 51, 536, 51, "g");
    s += card2(540, 26, 162, 50, "Bedrock", "via PrivateLink", "g");
    s += card2(302, 164, 180, 50, "Public address", "example 203.0.113.40", "r") + arr(484, 189, 536, 189, "r");
    s += card2(540, 164, 162, 50, "Bedrock", "via NAT gateway", "r");
    return s + mid(492, 236, "succeeds too, so nobody notices", "r");
}, "Test the name from the workload: the call working proves nothing", "r");

DIAGRAMS["fd44-differs"] = diagram("The Same Model Family, a Different Request", 322, () => {
    let s = panel(16, 14, 338, 248, "DEMO: CLAUDE API, WEEKS 1-2", "s") + panel(366, 14, 338, 248, "PRODUCTION: BEDROCK", "g");
    const rows = [["claude-sonnet-5-6", "eu.anthropic.claude-sonnet-5-5"], ["default effort medium", "default effort high"],
        ["automatic caching works", "explicit breakpoints"], ["Message Batches", "no batch for this model"]];
    rows.forEach(([a, b], i) => {
        s += card(30, 62 + i * 48, 310, 38, a, "s", 11.5) + card(380, 62 + i * 48, 310, 38, b, i < 2 ? "a" : "g", 11.5);
    });
    return s;
}, "Set effort yourself and rerun the golden set on the production route", "a");

DIAGRAMS["fd44-quota"] = diagram("Reserved at the Start, Settled at the End", 268, () => {
    const x0 = 160, f = 0.058;
    let s = note(20, 40, "Reserved at start", "w") + bar(x0, f, 0, 6000, 22, "input 6,000", "b") + bar(x0, f, 6000, 8000, 22, "max 2,000", "a");
    s += note(20, 100, "Charged at end", "w") + bar(x0, f, 0, 1500, 82, "1,500", "b") + bar(x0, f, 1500, 5500, 82, "400 × 10", "p");
    s += note(20, 160, "Cache reads", "w") + bar(x0, f, 0, 4500, 142, "4,500, not counted", "s");
    return s + axis(x0, f, 190, [0, 2000, 4000, 6000, 8000]) + note(530, 100, "= 5,500 quota tokens", "g");
}, "Assumed quota 30,000 a minute: 3 reservations of 8,000 fit at once", "p");
    }

    /* ==== Topic 45 */
    {
DIAGRAMS["fd45-cut"] = diagram("The Gap Cuts Four Supplies, Not Just the Model", 292, () => {
    let s = panel(16, 14, 250, 220, "NORMALLY FROM OUTSIDE", "b") + panel(454, 14, 250, 220, "CARRIED OR RUN INSIDE", "g");
    const rows = [["Images", "public registry", "Images", "private registry"], ["Weights", "model hub", "Weights", "local folder"], ["Updates", "download", "Updates", "checked bundle"], ["Telemetry", "outside backend", "Telemetry", "collector inside"]];
    rows.forEach(([a, b, c, d], i) => {
        const y = 58 + i * 43;
        s += card2(30, y, 222, 36, a, b, "b") + card2(468, y, 222, 36, c, d, "g");
        s += seg(258, y + 18, 318, y + 18, "r") + cross(332, y + 18, "r") + arr(402, y + 18, 448, y + 18, "g", "5 4") + mid(366, y + 22, "replace", "g", 10);
    });
    return s;
}, "Find every outside supply before you promise an install", "b");

DIAGRAMS["fd45-bundle"] = diagram("A Release Crosses as One Checked Bundle", 270, () => {
    let s = panel(14, 16, 262, 196, "CONNECTED SIDE", "b") + panel(378, 16, 328, 196, "CONTROL-ROOM NETWORK", "g");
    s += card2(30, 62, 108, 46, "Build + test", "bundle v3", "b") + arr(140, 85, 154, 85, "b") + card2(158, 62, 102, 46, "Manifest", "SHA-256", "p");
    s += card2(158, 148, 102, 46, "Media", "carried", "a") + arr(209, 110, 209, 144, "a");
    s += arr(262, 171, 390, 171, "a", "5 4") + mid(327, 162, "air gap", "a");
    s += card2(394, 148, 92, 46, "Verify", "every file", "p") + arr(488, 171, 510, 171, "g") + card2(514, 148, 80, 46, "Registry", "private", "g") + arr(596, 171, 614, 171, "g") + card2(618, 148, 76, 46, "Cluster", "runs v3", "g");
    s += card2(394, 62, 120, 46, "REFUSE", "bad or unlisted", "r") + arr(440, 146, 440, 112, "r") + note(450, 133, "mismatch", "r");
    return s;
}, "Nothing runs inside until it matches the list made outside", "a");

DIAGRAMS["fd45-serve"] = diagram("Everything the Request Needs Sits Inside the Gap", 280, () => {
    let s = panel(14, 14, 692, 208, "CONTROL-ROOM NETWORK: NO ROUTE OUT", "g");
    s += card2(30, 70, 102, 48, "Operator", "pump alarm", "b") + arr(134, 94, 166, 94, "a");
    s += card2(170, 70, 128, 48, "Assistant", "sign-on, rules", "a") + arr(300, 94, 332, 94, "a");
    s += card2(336, 70, 108, 48, "Proxy", "one path, key", "p") + arr(446, 94, 478, 94, "a");
    s += card2(482, 70, 210, 48, "Model server", "vLLM, faultdesk-local", "a");
    s += arr(234, 120, 234, 154, "b") + card2(150, 158, 168, 46, "History copy", "with its age", "b");
    s += arr(587, 156, 587, 122, "b") + card2(482, 158, 210, 46, "Weights folder", "/models, carried in", "b");
    return s + note(370, 148, "no hub call,", "") + note(370, 164, "no cloud call", "");
}, "The app changes its address and model name, and keeps its own controls", "g");

DIAGRAMS["fd45-memory"] = diagram("The Cache Can Outgrow the Weights", 252, () => {
    const x0 = 214, f = 11;
    const row = (y, label, from, to, text, k) => note(20, y + 18, label, "w") + bar(x0, f, from, to, y, text, k);
    let s = row(30, "Weights, bf16", 0, 17.6, "17.6 GB", "b");
    s += row(70, "4 requests × 8,192 tokens", 0, 5.4, "5.4 GB", "g");
    s += row(110, "1 request × 131,072 tokens", 0, 21.5, "21.5 GB", "r");
    s += axis(x0, f, 156, [0, 6, 12, 18, 24, 30, 36], "GB");
    s += seg(x0 + 24 * f, 22, x0 + 24 * f, 150, "a", "5 4") + note(x0 + 24 * f + 8, 46, "24 GB card", "a");
    return s + note(x0 + 24 * f + 8, 132, "17.6 + 21.5 = 39.1", "r");
}, "Cap the context at what the job needs before you size the card", "r");

DIAGRAMS["fd45-doors"] = diagram("An API Key Locks Only Some of the Doors", 266, () => {
    let s = card2(16, 92, 130, 48, "Any machine", "on the inside", "b");
    s += panel(380, 14, 324, 196, "vLLM SERVER", "p");
    s += card2(398, 56, 288, 40, "/v1/chat/completions", "asks for the key", "g");
    s += card2(398, 108, 288, 40, "/invocations", "same inference, no key", "r");
    s += card2(398, 160, 288, 40, "other internal ports", "firewall them", "r");
    s += card2(204, 92, 120, 48, "Reverse proxy", "one path only", "a");
    s += arr(148, 116, 200, 116, "a") + curve("M 326 102 C 352 90 360 76 394 76", "a");
    s += seg(326, 128, 346, 128, "r") + cross(360, 128, "r") + mid(350, 150, "blocked", "r");
    return s;
}, "Do not rely on the key alone: allow one path and close the rest", "r");

DIAGRAMS["fd45-updates"] = diagram("Releases Go In and Only an Approved Report Comes Out", 292, () => {
    let s = lanes([[120, "Build side", "b"], [360, "Carried media", "a"], [600, "Control room", "g"]], 232);
    s += msg(120, 360, 76, "bundle v3 + list", "a") + msg(360, 600, 108, "verified, installed", "g");
    s += mid(480, 138, "v2 kept for rollback", "g");
    s += msg(600, 360, 168, "counts and errors", "p") + msg(360, 120, 200, "after customer review", "p");
    return s + mid(240, 228, "no prompts, no customer details", "");
}, "Each direction is a deliberate, checked step, never an open link", "a");
    }

    /* ==== Topic 46 */
    {
DIAGRAMS["fd46-manifest"] = diagram("A Release Names Everything That Can Change an Answer", 302, () => {
    const rows = [["image", "sha256:a1f3", "sha256:a1f3"], ["prompt", "v4", "v5"], ["model", "sonnet-5-5", "sonnet-5-5"], ["rules", "2026-11", "2026-11"]];
    let s = pill(190, 14, 190, 24, "r7 (live since week 11)", "b") + pill(440, 14, 190, 24, "r8 (new)", "a");
    rows.forEach(([name, a, b], i) => {
        const y = 48 + i * 46;
        s += note(40, y + 24, name, "w", "start", 11.5) + card(190, y, 190, 38, a, "b", 11.5) + card(440, y, 190, 38, b, a === b ? "s" : "a", 11.5);
        s += mid(410, y + 23, a === b ? "same" : "differs", a === b ? "" : "a");
    });
    return s;
}, "A change in any one row makes a new release with a new ID", "a");

DIAGRAMS["fd46-oidc"] = diagram("The Pipeline Borrows a Key for One Job", 270, () => {
    let s = lanes([[120, "Deploy job", "b"], [360, "GitHub OIDC", "p"], [600, "AWS", "g"]], 214);
    s += msg(120, 360, 74, "1. ask for a token", "b") + msg(360, 120, 104, "2. signed token: sub, aud", "p");
    s += msg(120, 600, 140, "3. token for the role", "a") + msg(600, 120, 174, "4. short-lived credential", "g");
    return s + mid(480, 202, "AWS checks sub and aud", "g");
}, "No AWS key is stored: a job without the right sub claim gets nothing", "g");

DIAGRAMS["fd46-strategies"] = diagram("A Canary Limits Who Is Hurt, Blue-Green Switches Everyone", 290, () => {
    let s = panel(14, 14, 338, 220, "CANARY", "a") + panel(368, 14, 338, 220, "BLUE-GREEN", "p");
    s += card2(34, 100, 90, 48, "Reports", "incoming", "b");
    s += arr(126, 112, 196, 84, "a") + arr(126, 136, 196, 176, "b");
    s += card2(200, 60, 132, 48, "r8 (canary)", "North first", "a") + card2(200, 154, 132, 48, "r7 (control)", "other districts", "b");
    s += mid(182, 220, "compare the two");
    s += card2(388, 100, 90, 48, "Reports", "all", "b");
    s += arr(480, 112, 550, 84, "a") + arr(480, 136, 550, 176, "s", "5 4");
    s += card2(554, 60, 132, 48, "r8 (green)", "takes all", "a") + card2(554, 154, 132, 48, "r7 (blue)", "kept ready", "s");
    return s + mid(537, 220, "switch back if wrong");
}, "Canary: fewer people meet a fault. Blue-green: everyone does, but the way back is one switch", "a");

DIAGRAMS["fd46-aggregate"] = diagram("A Broken Canary Looks Small in the Total", 232, () => {
    const x0 = 190, f = 19;
    const row = (y, label, v, text, k) => note(24, y + 18, label, "w") + bar(x0, f, 0, v, y, "", k) + note(x0 + v * f + 8, y + 17, text, "w");
    return row(20, "control, r7", 0.4, "0.4%  (1 of 257)", "b") + row(60, "total", 1.5, "1.5%  (4 of 271)", "a")
        + row(100, "canary, r8", 21.4, "21.4%  (3 of 14)", "r") + axis(x0, f, 142, [0, 5, 10, 15, 20]) + note(x0 + 20 * f + 28, 162, "% failed");
}, "Compare canary with control: the total mixes in 257 reports that never met r8", "r");

DIAGRAMS["fd46-flag"] = diagram("When the Flag Service Fails, You Get the Old Behaviour", 258, () => {
    let s = card2(20, 78, 150, 48, "Report arrives", "district North", "b") + arr(172, 102, 226, 102, "a");
    s += card2(230, 78, 170, 48, "Usable answer?", "flag(key, false)", "p");
    s += arr(402, 90, 476, 52, "a") + mid(430, 58, "yes", "a");
    s += card2(480, 24, 220, 48, "Use the flag value", "true: new paragraph", "g");
    s += arr(402, 114, 476, 160, "r", "5 4") + mid(422, 162, "no", "r");
    s += card2(480, 138, 220, 48, "Use the default: false", "old behaviour, error code", "a");
    return s + note(230, 150, "no: service down,") + note(230, 166, "wrong type, no entry");
}, "The request never fails because of the flag: the default is what already worked", "g");

DIAGRAMS["fd46-rollback"] = diagram("Use the Smallest Switch That Removes the Harm", 292, () => {
    let s = layers(20, 16, 380, [["1. Flag off", "one change, seconds", "g"], ["2. Previous release", "image, prompt, model, rules", "a"], ["3. Assistant off", "triage by hand", "r"]], 56, 12);
    s += panel(430, 16, 270, 192, "STAYS CHANGED", "s");
    s += card(448, 60, 234, 30, "approved work orders", "s", 11) + card(448, 96, 234, 30, "drafts already made", "s", 11);
    s += card(448, 132, 234, 30, "database migrations", "s", 11) + card(448, 168, 234, 30, "a retired model", "s", 11);
    return s + note(22, 232, "Try the first switch that covers the fault.");
}, "Roll back first, diagnose afterwards, then deal with what the bad release left behind", "a");

DIAGRAMS["fd46-expand"] = diagram("Add First, Require Later", 286, () => {
    const step = (x, n, title, sub, k) => dot(x + 75, 26, n, k) + card2(x, 46, 150, 48, title, sub, k);
    let s = step(20, 1, "Expand", "add column", "g") + step(200, 2, "Run both", "r7 and r8 write", "b");
    s += step(380, 3, "Backfill", "fill old rows", "b") + step(550, 4, "Contract", "require value", "a");
    s += arr(172, 70, 196, 70, "a") + arr(352, 70, 376, 70, "a") + arr(532, 70, 546, 70, "a");
    s += note(24, 134, "r7 inserts", "w") + box(120, 118, 392, 24, "g") + mid(316, 134, "stored: column may be empty", "g");
    s += box(550, 118, 150, 24, "r") + mid(625, 134, "rejected", "r");
    s += note(24, 174, "r8 inserts", "w") + box(120, 158, 580, 24, "g") + mid(410, 174, "stored", "g");
    return s + note(550, 208, "only after r7 is retired", "a");
}, "Requiring the value too early destroys your way back to r7", "r");
    }

    /* ==== Topic 47 */
    {
DIAGRAMS["fd47-tree"] = diagram("Parent IDs Turn a Pile of Spans into One Tree", 260, () => {
    return tree({
        r: [360, 48, "triage report", "a", "s1, no parent"],
        a: [86, 150, "find asset", "b", "s2, parent s1"],
        b: [262, 150, "asset history", "b", "s3, parent s1"],
        c: [438, 150, "procedure", "b", "s4, parent s1"],
        d: [624, 150, "chat model call", "p", "s5, parent s1"],
    }, [["r", "a"], ["r", "b"], ["r", "c"], ["r", "d"]], 160, 48) +
        note(20, 76, "trace ID 7d3a…d513", "a") + note(20, 92, "shared by all five");
}, "Each child names its parent: the backend rebuilds the tree from the IDs", "a");

DIAGRAMS["fd47-header"] = diagram("One Header Carries Everything the Next Service Needs", 276, () => {
    let s = note(20, 56, "traceparent, sent with POST /api/v1/work-orders", "w");
    [[20, 66, "00", "version", "s"], [94, 300, "7d3a1c9e5b2f4a6081c4e0f9a2b7d513", "trace ID, 32 hex", "a"],
        [402, 210, "00f067aa0ba902b7", "caller's span ID, 16 hex", "p"], [620, 80, "01", "sampled", "g"]].forEach(([x, w, v, t, k]) => {
        s += card(x, 66, w, 34, v, k, 11) + mid(x + w / 2, 118, t, k, 10);
    });
    s += card2(94, 158, 250, 48, "Same trace ID", "the new span joins the trace", "a") + arr(244, 126, 224, 154, "a");
    s += card2(402, 158, 250, 48, "Its parent ID", "00f067aa0ba902b7", "p") + arr(507, 126, 525, 154, "p");
    return s;
}, "A queue has no header: store the value with the message yourself", "p");

DIAGRAMS["fd47-pipeline"] = diagram("A Span Passes the Processors in the Order You List Them", 250, () => {
    let s = card2(14, 92, 112, 48, "Assistant", "OTLP 4318", "b");
    s += panel(150, 40, 436, 150, "COLLECTOR: TRACES PIPELINE", "p");
    s += card2(160, 92, 84, 48, "otlp", "receiver", "b") + card2(262, 92, 100, 48, "memory", "limiter", "p");
    s += card2(380, 92, 90, 48, "redaction", "allow list", "p") + card2(488, 92, 88, 48, "otlp_grpc", "exporter", "g");
    s += card2(608, 92, 98, 48, "Trace store", "in the VPC", "g");
    [[128, 156], [246, 258], [364, 376], [472, 484], [578, 604]].forEach(([a, b]) => { s += arr(a, 116, b, 116, "a"); });
    s += card(478, 156, 108, 26, "queue on disk", "a", 10) + seg(532, 142, 532, 154, "a");
    return s + note(312, 162, "full? refuse data", "r", "middle") + note(398, 180, "unlisted key: deleted", "r", "middle");
}, "Not named in a pipeline means not running, however it is configured", "p");

DIAGRAMS["fd47-sampling"] = diagram("Head Sampling Decides Before the Failure Has Happened", 280, () => {
    const side = (x, title, k) => panel(x, 40, 338, 180, title, k);
    let s = side(14, "HEAD: DECIDE AT THE START", "r") + side(368, "TAIL: DECIDE AT THE END", "g");
    s += card2(34, 90, 130, 46, "trace starts", "trace ID only", "b") + arr(166, 113, 200, 113, "a") + card2(204, 90, 130, 46, "keep 10%?", "no", "s");
    s += card2(204, 160, 130, 46, "48 s, error", "never stored", "r") + arr(269, 138, 269, 156, "r", "5 4");
    s += card2(388, 90, 130, 46, "trace ends", "48 s, error", "b") + arr(520, 113, 554, 113, "a") + card2(558, 90, 130, 46, "error or slow?", "yes", "p");
    s += card2(558, 160, 130, 46, "stored", "kept", "g") + arr(623, 138, 623, 156, "g");
    return s + note(388, 180, "needs spans held in memory", "p");
}, "Keep all traces at low volume; sample at the tail when you must sample", "a");

DIAGRAMS["fd47-tokens"] = diagram("The Convention Counts Cached Tokens as Input", 260, () => {
    let s = panel(14, 40, 270, 160, "API USAGE BLOCK", "b") + panel(436, 40, 270, 160, "SPAN ATTRIBUTES", "g");
    s += card(30, 86, 238, 28, "input_tokens 1,500", "b", 11) + card(30, 122, 238, 28, "cache_read_input_tokens 4,500", "p", 11);
    s += card(30, 158, 238, 28, "cache_creation_input_tokens 0", "s", 11);
    s += card(452, 92, 238, 30, "gen_ai.usage.input_tokens 6,000", "g", 11) + card(452, 140, 238, 30, "…cache_read.input_tokens 4,500", "p", 10.4);
    s += arr(272, 100, 446, 104, "g") + arr(272, 134, 446, 112, "g") + arr(272, 140, 446, 156, "p") + arr(272, 170, 446, 118, "s", "5 4");
    return s + mid(360, 84, "add all three", "g");
}, "Price the cached 4,500 as fresh input and the report cost doubles", "r");

DIAGRAMS["fd47-content"] = diagram("Three Ways to Treat a Prompt, Only One Keeps It Apart", 284, () => {
    let s = "";
    const row = (y, name, k) => card(14, y, 180, 44, name, k, 11);
    s += row(48, "1. Record nothing", "s") + card2(250, 46, 190, 48, "Span", "times, tokens, model", "b") + arr(196, 70, 246, 70, "s") + note(460, 74, "default", "g");
    s += row(112, "2. Content on span", "r") + card2(250, 110, 190, 48, "Span + prompt", "input.messages", "r") + arr(196, 134, 246, 134, "r") + note(460, 138, "all readers see it", "r");
    s += row(176, "3. Store + reference", "g") + card2(250, 174, 190, 48, "Span + reference", "input.messages_ref", "b") + arr(196, 198, 246, 198, "g");
    s += card2(520, 174, 186, 48, "Guarded store", "its own access rules", "g") + arr(442, 198, 516, 198, "g");
    return s;
}, "A prompt holds customer data: decide where it may live before go-live", "g");
    }

    /* ==== Topic 48 */
    {
DIAGRAMS["fd48-measure"] = diagram("Where You Measure Decides What You Can See", 270, () => {
    const col = (x, name, sub, k, sees, miss) =>
        card2(x, 40, 150, 48, name, sub, k) + mid(x + 75, 122, sees, "w") + mid(x + 75, 140, "cannot see:") + mid(x + 75, 158, miss, "r");
    let s = col(16, "Probe", "test report", "p", "outside view", "other report kinds");
    s += col(196, "Load balancer", "front door", "b", "every request", "what was shown");
    s += col(376, "Assistant log", "your code", "b", "why it failed", "lost requests");
    s += col(556, "Screen", "dispatcher", "g", "what was shown", "why it was slow");
    s += arr(168, 64, 192, 64, "a") + arr(348, 64, 372, 64, "a") + arr(528, 64, 552, 64, "a");
    return s + mid(360, 194, "one report travels left to right, and each point watches only part of the trip");
}, "Start with the cheapest point, and write down its blind spot", "b");

DIAGRAMS["fd48-policy"] = diagram("The Budget Decides What May Be Released", 300, () => {
    let s = tree({
        count: [360, 14, "Bad reports, 28 days", "p", "budget is 38"],
        ok: [150, 94, "38 or fewer", "g", "release as usual"],
        over: [520, 94, "More than 38", "r", "ask: whose cause?"],
        own: [400, 180, "Our code or process", "r", "halt, repair"],
        out: [620, 180, "Outside cause", "a", "halt, features ok"],
    }, [["count", "ok", "g", "inside"], ["count", "over", "r", "spent"], ["over", "own", "r", "ours"], ["over", "out", "a", "listed"]], 180, 46);
    return s + mid(400, 242, "urgent and security fixes still go");
}, "Written and signed before the first bad week, with one person to settle disputes", "a");

DIAGRAMS["fd48-burn"] = diagram("A Higher Burn Rate Empties the Budget Sooner", 250, () => {
    const x0 = 190, f = 0.68;
    const row = (y, label, hours, text, k) => note(16, y + 17, label, "w") + bar(x0, f, 0, hours, y, "", k, 22) + note(x0 + hours * f + 8, y + 15, text, k);
    let s = row(22, "burn 1 · 0.5% bad", 672, "", "g") + mid(x0 + 228, 37, "28 days");
    s += row(60, "burn 4 · 2% bad", 168, "7 days", "a");
    s += row(98, "burn 13.4 · 6.7% bad", 50, "50 hours", "a");
    s += row(136, "burn 200 · all bad", 3.4, "3.4 hours", "r");
    return s + note(x0, 184, "time until all 38 reports of budget are used");
}, "Burn rate = share of bad reports ÷ 0.5%", "a");

DIAGRAMS["fd48-rules"] = diagram("A Rule Fires Only When Both Its Windows Agree", 258, () => {
    const row = (y, long, short, burn, out, k) =>
        card(16, y, 130, 40, long, "b") + mid(166, y + 25, "AND", "w") + card(186, y, 130, 40, short, "b")
        + mid(382, y + 25, burn, "p") + arr(446, y + 20, 500, y + 20, k) + card(504, y, 200, 40, out, k);
    let s = mid(81, 26, "long window") + mid(251, 26, "short window") + mid(382, 26, "burn above") + mid(604, 26, "then");
    s += row(38, "1 hour", "5 minutes", "13.4", "page now", "r");
    s += row(90, "6 hours", "30 minutes", "5.6", "page now", "r");
    s += row(142, "3 days", "6 hours", "0.93", "open a ticket", "a");
    return s + mid(251, 202, "short = long ÷ 12");
}, "Long window: enough budget is gone. Short window: it is still going", "a");

DIAGRAMS["fd48-lowtraffic"] = diagram("One Failure Looks Huge in a Quiet Hour", 232, () => {
    const x0 = 180, f = 20;
    let s = note(16, 47, "night: 1 bad of 5", "w") + bar(x0, f, 0, 20, 30, "20% · burn 40", "r", 26);
    s += note(16, 95, "peak: 1 bad of 60", "w") + bar(x0, f, 0, 1.67, 78, "", "g", 26) + note(x0 + 6.72 * f + 12, 95, "1.7% · burn 3.3", "g");
    const xt = x0 + 6.72 * f;
    s += seg(xt, 20, xt, 122, "a", "5 4") + mid(xt, 140, "page above 6.72%", "a");
    return s + axis(x0, f, 158, [0, 5, 10, 15, 20], "%");
}, "The same single timeout: a page at night, silence at the peak", "r");

DIAGRAMS["fd48-route"] = diagram("Each Signal Goes to One of Three Places", 290, () => {
    return tree({
        hurt: [360, 14, "Users hurt now?", "p", "or hard rule broken"],
        page: [130, 104, "Page", "r", "act now"],
        soon: [500, 104, "Needs action in days?", "p", "budget or capacity"],
        ticket: [360, 190, "Ticket", "a", "next working day"],
        log: [630, 190, "Log", "s", "read when needed"],
    }, [["hurt", "page", "r", "yes"], ["hurt", "soon", "b", "no"], ["soon", "ticket", "a", "yes"], ["soon", "log", "s", "no"]], 170, 46);
}, "If nobody would act on it, it is not a page", "a");
    }

    /* ==== Topic 49 */
    {
DIAGRAMS["fd49-which"] = diagram("The Status Alone Does Not Say Whether to Retry", 300, () => {
    let s = card(280, 14, 160, 40, "An attempt failed", "b");
    s += arr(320, 56, 130, 98, "a") + arr(360, 56, 360, 98, "a") + arr(400, 56, 590, 98, "a");
    s += card2(50, 102, 160, 48, "429", "read error_code", "a");
    s += card2(280, 102, 160, 48, "500, 504, 529", "their side", "p");
    s += card2(510, 102, 160, 48, "400, 401, 403, 413", "your request", "r");
    s += arr(90, 152, 90, 190, "g") + arr(170, 152, 190, 190, "r") + arr(360, 152, 360, 190, "g") + arr(590, 152, 590, 190, "r");
    s += card2(20, 194, 126, 48, "Wait", "retry-after", "g");
    s += card2(156, 194, 110, 48, "Stop", "spend cap", "r");
    s += card2(280, 194, 160, 48, "Retry a few times", "backoff + jitter", "g");
    return s + card2(510, 194, 160, 48, "Fix the cause", "do not retry", "r");
}, "Wait, stop or fix: decide before sending anything again", "a");

DIAGRAMS["fd49-jitter"] = diagram("Jitter Spreads Twelve Retries Over Four Seconds", 270, () => {
    const col = (x, y, n, k) => {
        let s = "";
        for (let i = 0; i < n; i++) s += box(x + (i % 6) * 16, y - 14 * Math.floor(i / 6), 12, 10, k, 2);
        return s;
    };
    let s = panel(14, 16, 336, 196, "FIXED 2 S WAIT", "r") + panel(370, 16, 336, 196, "RANDOM 0 TO 4 S WAIT", "g");
    [0, 0, 12, 0].forEach((n, i) => {
        s += col(30 + i * 80, 160, n, "r") + mid(72 + i * 80, 196, `second ${i + 1}`);
    });
    s += mid(232, 130, "12 at once", "r");
    [3, 3, 2, 4].forEach((n, i) => {
        s += col(386 + i * 80, 160, n, "g") + mid(428 + i * 80, 140, `${n}`, "g") + mid(428 + i * 80, 196, `second ${i + 1}`);
    });
    return s;
}, "Same 12 retries: the busiest second falls from 12 to 4", "g");

DIAGRAMS["fd49-deadline"] = diagram("Every Step Spends From the Same 30 Seconds", 230, () => {
    const x0 = 40, f = 21;
    let s = bar(x0, f, 0, 0.9, 66, "", "b") + bar(x0, f, 0.9, 1.5, 66, "", "r") + bar(x0, f, 1.5, 1.8, 66, "", "s");
    s += bar(x0, f, 1.8, 2.0, 66, "", "r") + bar(x0, f, 2.0, 10.0, 66, "wait 8 s", "a") + bar(x0, f, 10.0, 14.1, 66, "call 4.1 s", "g");
    s += note(40, 40, "lookups, 529, short wait, 429", "") + seg(46, 46, 58, 62, "s");
    s += note(338, 40, "proposal at 14.1 s", "g", "middle") + seg(338, 46, 338, 62, "g");
    s += note(640, 40, "deadline", "r", "middle") + seg(670, 46, 670, 104, "r", "5 4");
    s += mid(504, 82, "15.9 s left unused", "");
    return s + axis(x0, f, 118, [0, 5, 10, 15, 20, 25, 30], "s");
}, "A retry is allowed only if a whole call still fits before 30 s", "a");

DIAGRAMS["fd49-midstream"] = diagram("The Status Says 200 and the Call Still Fails", 296, () => {
    let s = lanes([[140, "Your worker", "b"], [580, "Claude API", "p"]], 232);
    s += msg(140, 580, 76, "request, stream: true", "b");
    s += msg(580, 140, 108, "HTTP 200 OK", "g");
    s += msg(580, 140, 140, "text: Proposed priority:", "b");
    s += msg(580, 140, 172, "text: P1. Water is", "b");
    s += msg(580, 140, 204, "event: error (overloaded_error)", "r");
    return s + note(590, 112, "status check", "g") + note(590, 126, "passes here", "g") + note(590, 208, "call fails here", "r");
}, "Check the type of every error event, not only the HTTP status", "r");

DIAGRAMS["fd49-ramp"] = diagram("Climb in Steps Instead of Jumping", 282, () => {
    const base = 196, f = 3.1;
    const col = (x, n, label, k, w = 52) => box(x, base - n * f, w, n * f, k, 3) + mid(x + w / 2, base - n * f - 7, `${n}`, k) + mid(x + w / 2, base + 16, label);
    let s = panel(14, 14, 420, 212, "REQUESTS SENT EACH MINUTE", "g");
    s += col(40, 6, "min 1", "g") + col(118, 8, "min 2", "g") + col(196, 10, "min 3", "g") + col(274, 12, "min 4", "g") + col(352, 10, "min 5", "g");
    s += panel(454, 14, 252, 212, "ALL AT ONCE", "r");
    s += col(520, 40, "one burst", "r", 70);
    return s + note(600, 88, "may hit the", "r") + note(600, 102, "ramp limit", "r");
}, "Illustrative steps: raise the rate once a minute, and hold it when a 429 appears", "g");

DIAGRAMS["fd49-queue"] = diagram("Under Pressure the Least Useful Work Goes First", 300, () => {
    const row = (y, what, sub, act, k) => card2(20, y, 250, 46, what, sub, k) + arr(272, y + 23, 420, y + 23, k) + card(424, y, 276, 46, act, k);
    let s = note(20, 24, "WORK WAITING", "w") + note(424, 24, "WHAT HAPPENS", "w");
    s += row(34, "Eval replay", "nobody is waiting", "pause it for now", "s");
    s += row(88, "Hand-triaged report", "stale", "drop it", "r");
    s += row(142, "Live report, room free", "dispatcher waiting", "propose a priority", "g");
    return s + row(196, "Live report, queue full", "cannot meet 30 s", "degraded view, triage by hand", "a");
}, "Shedding is a decision made in advance, not an accident", "a");

DIAGRAMS["fd49-breaker"] = diagram("A Breaker Stops Calling and Then Tests With One Call", 262, () => {
    let s = card2(30, 70, 160, 50, "Closed", "calls go through", "g");
    s += card2(290, 70, 160, 50, "Open", "no calls, degraded", "r");
    s += card2(540, 70, 160, 50, "Probe", "one test call", "a");
    s += arr(192, 95, 286, 95, "r") + mid(240, 84, "5 failures", "r");
    s += arr(452, 95, 536, 95, "a") + mid(495, 84, "after 30 s", "a");
    s += curve("M 590 122 C 560 170, 420 170, 390 124", "r") + mid(490, 180, "probe fails", "r");
    return s + curve("M 640 68 C 560 8, 200 8, 120 66", "g") + mid(370, 44, "probe succeeds", "g");
}, "An open breaker protects the API and keeps dispatchers from waiting", "g");
    }

    /* ==== Topic 50 */
    {
DIAGRAMS["fd50-page"] = diagram("Only Harm That Cannot Wait Should Wake Somebody", 300, () => {
    let s = tree(
        {
            q1: [240, 20, "Act now?", "p", "harm grows while waiting"],
            page: [110, 112, "Page", "r", "wake the on-call"],
            q2: [400, 112, "Act this week?", "p", "a person must do it"],
            ticket: [300, 190, "Ticket", "a", "next working day"],
            log: [500, 190, "Log", "s", "read if needed"],
        },
        [["q1", "page", "b", "yes"], ["q1", "q2", "b", "no"], ["q2", "ticket", "b", "yes"], ["q2", "log", "s", "no"]],
        190, 46,
    );
    s += note(596, 112, "for example", "w");
    s += note(596, 132, "page: no proposals", "r");
    s += note(596, 150, "ticket: index stale", "a");
    return s + note(596, 168, "log: one slow call");
}, "A page that needs no action now is a ticket in disguise", "a");

DIAGRAMS["fd50-roles"] = diagram("One Person Commands, One Person Changes the System", 290, () => {
    let s = card2(270, 18, 180, 48, "Ines: commander", "also sends the updates", "p");
    s += arr(300, 70, 160, 112, "b") + arr(420, 70, 560, 112, "b");
    s += card2(70, 116, 180, 48, "Lukas: operations", "only hand on the system", "a");
    s += card2(470, 116, 180, 48, "You: backup", "advise when asked", "b");
    s += arr(160, 168, 160, 196, "a") + card(70, 200, 180, 34, "Running service", "g");
    s += card2(470, 186, 180, 48, "Silent extra change", "freelancing", "r");
    s += arr(466, 214, 254, 216, "r", "5 4") + cross(362, 215, "r");
    return s;
}, "Helpers report to the commander. Nobody changes anything on the side", "b");

DIAGRAMS["fd50-mitigate"] = diagram("Rolling Back First Shortens the Harm", 222, () => {
    const x0 = 160, f = 5.6;
    let s = note(18, 44, "diagnose first", "w") + bar(x0, f, 0, 80, 26, "harm until 14:40", "r");
    s += note(18, 94, "roll back first", "w") + bar(x0, f, 0, 11, 76, "", "g") + note(x0 + 70, 94, "harm ends 13:31", "g");
    s += axis(x0, f, 128, [0, 20, 40, 60, 80]);
    return s + note(x0 + 225, 164, "minutes after 13:20", "", "middle");
}, "Understanding can wait. The dispatchers cannot", "a");

DIAGRAMS["fd50-handoff"] = diagram("Command Moves Only When the Other Person Says Yes", 262, () => {
    let s = lanes([[130, "Ines (leaving)", "a"], [390, "Next commander", "b"], [620, "Team", "p"]], 200);
    s += msg(130, 390, 76, "briefing: state, tasks", "b");
    s += msg(130, 390, 108, "\"you are now commander\"", "a");
    s += msg(390, 130, 140, "\"yes, I have it\"", "g");
    s += msg(390, 620, 172, "who leads now", "p");
    return s + note(260, 192, "only now she leaves", "g", "middle");
}, "Without an explicit yes there are two commanders, or none", "a");

DIAGRAMS["fd50-model"] = diagram("Each Model Incident Has Its Own First Move", 276, () => {
    const row = (y, what, sign, move, k) =>
        card2(20, y, 190, 46, what, sign, k) + arr(214, y + 23, 300, y + 23, "a") + card(304, y, 396, 46, move, "g");
    return row(18, "Worse answers", "no errors at all", "roll back the change", "a")
        + row(70, "Model retired", "every call fails", "tested replacement, or switch off", "r")
        + row(122, "Cost loop", "calls, no new reports", "stop whatever makes the calls", "p")
        + row(174, "Overload", "429, 529, throttling", "shed optional work, degrade", "b");
}, "Choose these moves before the night you need them", "g");

DIAGRAMS["fd50-postmortem"] = diagram("A Postmortem Is Finished When Its Actions Are", 240, () => {
    let s = card2(20, 30, 160, 48, "Trigger met", "agreed beforehand", "b") + arr(184, 54, 266, 54, "a");
    s += card2(270, 30, 160, 48, "Draft", "facts, impact, causes", "p") + arr(434, 54, 516, 54, "a");
    s += card2(520, 30, 160, 48, "Review", "is it deep enough?", "p") + arr(600, 82, 600, 122, "a");
    s += card2(520, 126, 160, 48, "Share", "no customer details", "b") + arr(516, 150, 434, 150, "a");
    s += card2(270, 126, 160, 48, "Actions", "one owner each", "a") + arr(266, 150, 184, 150, "a");
    s += card2(20, 126, 160, 48, "Checked done", "then close", "g");
    return s;
}, "A written page changes nothing. A finished action does", "g");
    }

    /* ==== Topic 51 */
    {
DIAGRAMS["fd51-demand"] = diagram("The Average Hides the Peak by a Factor of 21", 250, () => {
    const x0 = 160, f = 1.9;
    const row = (y, label, v, k, extra) => note(20, y + 18, label, "w") + bar(x0, f, 0, v, y, "", k) + note(x0 + v * f + 10, y + 18, extra, k);
    return row(24, "Average", 11.3, "s", "about 11 an hour") + row(66, "Normal peak", 60, "b", "60 = 1 a minute")
        + row(108, "Storm peak", 240, "r", "") + mid(x0 + 228, 126, "240 = 4 a minute", "w") + axis(x0, f, 152, [0, 60, 120, 180, 240], "") + note(x0 + 456, 188, "reports an hour", "", "end");
}, "Size the capacity for the storm and the bill for the whole year", "a");

DIAGRAMS["fd51-count"] = diagram("One Warm Triage Call Takes 5,500 Tokens of Bedrock Quota", 272, () => {
    const x0 = 160, f = 0.085;
    let s = note(20, 36, "Real tokens", "w") + bar(x0, f, 0, 1500, 20, "", "b") + bar(x0, f, 1500, 1900, 20, "", "a");
    s += note(x0 + 1900 * f + 12, 36, "1,500 new input + 400 output");
    s += note(20, 88, "Quota tokens", "w") + bar(x0, f, 0, 1500, 72, "1,500", "b") + bar(x0, f, 1500, 5500, 72, "400 × 10 = 4,000", "a");
    s += note(x0 + 5500 * f + 12, 88, "5,500", "a");
    s += note(20, 140, "Cache read", "w") + bar(x0, f, 0, 4500, 124, "4,500 prefix: no quota", "s");
    return s + axis(x0, f, 170, [0, 1500, 3000, 4500, 6000], "") + note(x0 + 510, 206, "tokens", "", "end");
}, "Billed on real tokens, throttled on quota tokens", "a");

DIAGRAMS["fd51-slack"] = diagram("Who Is Waiting Decides Where the Work Goes", 280, () => {
    let s = card2(270, 16, 180, 48, "Is someone waiting?", "for this answer", "p");
    s += arr(268, 52, 144, 92, "a") + mid(188, 62, "yes", "a");
    s += arr(452, 52, 530, 92, "b") + mid(512, 62, "no", "b");
    s += card2(40, 96, 200, 48, "Send now", "live triage, 30 s", "a");
    s += card2(450, 96, 200, 48, "Batch offered?", "route and model", "p");
    s += arr(478, 146, 400, 172, "g") + mid(424, 150, "yes", "g");
    s += arr(622, 146, 650, 172, "b") + mid(664, 154, "no", "b");
    s += card2(270, 176, 210, 48, "Message Batch", "first-party API, half price", "g");
    return s + card2(496, 176, 210, 48, "Paced queue", "Bedrock, Sonnet 5.5", "b");
}, "Work that can wait must never compete with a live report", "a");

DIAGRAMS["fd51-loadtest"] = diagram("Two Tests Answer Two Different Questions", 282, () => {
    let s = panel(14, 14, 338, 208, "STUB RUN: OUR CODE", "b");
    s += card2(30, 62, 130, 48, "Replayed", "reports", "b") + arr(162, 86, 200, 86, "a") + card2(204, 62, 132, 48, "Assistant", "queue, database", "a");
    s += arr(270, 112, 270, 138, "a") + card2(204, 142, 132, 48, "Stub model", "waits 4.1 s", "s");
    s += note(30, 164, "no quota, no fee", "g") + note(30, 182, "push past 4 a min", "");
    s += panel(368, 14, 338, 208, "REAL RUN: OUR QUOTA", "a");
    s += card2(384, 62, 130, 48, "Clean reports", "no customers", "b") + arr(516, 86, 554, 86, "a") + card2(558, 62, 132, 48, "Assistant", "no writes", "a");
    s += arr(624, 112, 624, 138, "a") + card2(558, 142, 132, 48, "Bedrock", "eu. profile", "p");
    return s + note(384, 164, "4 a minute, short", "g") + note(384, 182, "compare tokens", "");
}, "A stub finds the limits of your code; a real run finds the limits of your quota", "g");

DIAGRAMS["fd51-chargeback"] = diagram("A District Bill Is a Sum Over Tagged Calls", 262, () => {
    let s = card2(16, 20, 190, 48, "FR-48213, North", "one call, $0.00745", "b");
    s += card2(16, 80, 190, 48, "FR-48219, East", "one call, $0.00745", "b");
    s += card2(16, 140, 190, 48, "FR-48226, East", "longer answer, $0.01145", "b");
    s += arr(208, 44, 286, 92, "a") + arr(208, 104, 286, 104, "a") + arr(208, 164, 286, 118, "a");
    s += card2(290, 80, 140, 48, "Sum by district", "usage × price", "p");
    s += arr(432, 92, 508, 58, "g") + arr(432, 116, 508, 150, "g");
    s += card2(512, 30, 190, 48, "North", "$0.00745", "g");
    return s + card2(512, 130, 190, 48, "East", "$0.01890", "g");
}, "Tag every call when it is made: an invoice cannot be split by district later", "g");
    }

    /* ==== Topic 52 */
    {
DIAGRAMS["fd52-loops"] = diagram("Loops Differ, So Read the One You Are In", 262, () => {
    const row = (y, name, list, w) => {
        let s = note(18, y + 20, name, "w", "start", 11.5);
        list.forEach(([label, k], i) => {
            const x = 98 + i * (w + 14);
            s += card(x, y, w, 32, label, k, 10.4);
            if (i) s += arr(x - 13, y + 16, x - 3, y + 16, "s");
        });
        return s;
    };
    return row(18, "Palantir", [["phone, 1 or 2", "b"], ["onsite round", "p"]], 142)
        + row(64, "OpenAI", [["review", "s"], ["intro calls", "b"], ["assessment", "a"], ["finals, 4–6 h", "p"]], 110)
        + row(110, "Turing", [["recruiter", "b"], ["coding", "a"], ["client ready", "g"], ["executive", "b"], ["client", "g"]], 106)
        + row(156, "Firecrawl", [["application", "s"], ["intro", "b"], ["scenario", "g"], ["founder", "b"], ["40 h trial", "a"]], 106);
}, "Read December 2026: Palantir and OpenAI publish no loop made only for this role", "b");

DIAGRAMS["fd52-cut"] = diagram("Cut a Vague Ask Until Each Leaf Can Be Built", 250, () => {
    return tree({
        root: [360, 16, "Triage is too slow", "p", "median 6 minutes"],
        find: [96, 112, "Find asset", "b", "from the report"],
        read: [272, 112, "Read history", "b", "and procedure"],
        decide: [448, 112, "Set priority", "a", "P1 to P4"],
        write: [624, 112, "Write order", "g", "person approves"],
    }, [["root", "find"], ["root", "read"], ["root", "decide"], ["root", "write"]], 150, 46)
        + note(96, 180, "test: right asset?", "", "middle") + note(272, 180, "test: right source?", "", "middle")
        + note(448, 180, "test: golden set", "", "middle") + note(624, 180, "test: nothing unapproved", "", "middle");
}, "A leaf is small enough when you can say how you would test it", "p");

DIAGRAMS["fd52-hypothesis"] = diagram("Guess, Test Cheaply, Then Change Little", 236, () => {
    let s = card2(18, 62, 132, 48, "Symptom", "no proposals", "r") + arr(152, 86, 190, 86, "a");
    s += card2(194, 62, 136, 48, "Guess", "unknown value", "p") + arr(332, 86, 370, 86, "a");
    s += card2(374, 62, 140, 48, "Cheap check", "list the codes", "a") + arr(516, 86, 570, 86, "g") + mid(542, 76, "holds", "g");
    s += card2(574, 62, 128, 48, "Small fix", "then test", "g");
    s += curve("M444 114 C 444 160, 262 160, 262 116", "r", "5 4") + mid(353, 170, "wrong: guess again", "r");
    return s + note(638, 134, "check callers too", "", "middle");
}, "You do not need to read every file before you act", "a");

DIAGRAMS["fd52-design"] = diagram("A Field Design Answer Has Layers Below the Boxes", 322, () => {
    return layers(18, 16, 684, [
        ["Main flow", "report → asset and history → proposed priority → dispatcher approves", "b"],
        ["Load", "1,900 reports a week, 240 in a storm hour", "b"],
        ["Failure", "model call fails: dispatcher triages by hand", "r"],
        ["Identity", "a dispatcher sees customer details of one district", "p"],
        ["Evals", "200 labelled reports, every P1 must be found", "g"],
        ["Handover", "Lukas Brandt runs it after week 12", "g"],
    ], 36, 6);
}, "Draw the flow first, then walk down: each layer is a question you raise yourself", "p");

DIAGRAMS["fd52-story"] = diagram("Say What You Decided, Not What the Team Did", 262, () => {
    let s = panel(16, 14, 336, 190, "TEAM STORY", "r") + panel(368, 14, 336, 190, "YOUR STORY", "g");
    ["We had accuracy problems", "The team iterated", "It went well in the end"].forEach((t, i) => { s += card(34, 60 + i * 46, 300, 34, t, "s"); });
    ["I changed one paragraph of rules", "I compared case by case: 15 fixed, 2 broke", "I held it back: P1 stayed at 7 of 8"].forEach((t, i) => { s += card(386, 60 + i * 46, 300, 34, t, i === 2 ? "g" : "a"); });
    return s;
}, "An interviewer can score a choice and a number, not \"we\"", "g");
    }

    /* ==== Topic 53 */
    {
DIAGRAMS["fd53-week"] = diagram("One Storm Exposed Three Different Weak Places", 300, () => {
    let s = card2(16, 100, 130, 50, "Day 72", "storm on North", "b");
    s += arr(148, 108, 226, 46, "a") + arr(148, 125, 226, 125, "a") + arr(148, 142, 226, 204, "a");
    s += card2(230, 20, 190, 50, "4 reports a minute", "quota runs out", "r");
    s += card2(230, 100, 190, 50, "Yesterday's repair", "stale table", "r");
    s += card2(230, 180, 190, 50, "A new night board", "permission gap", "r");
    s += arr(422, 46, 536, 106, "a") + arr(422, 125, 536, 125, "a") + arr(422, 204, 536, 144, "a");
    s += card2(540, 100, 160, 50, "Wednesday 08:00", "stay, widen, stop?", "p");
    return s + note(620, 170, "Tom Reiner decides", "", "middle");
}, "Three faults, three causes, one decision", "a");

DIAGRAMS["fd53-system"] = diagram("The Desk Reads a Nightly Copy and Writes Only Through Approval", 336, () => {
    let s = card2(14, 40, 130, 48, "Fault reports", "phone, web, alarm", "b") + arr(146, 64, 210, 64, "a");
    s += card2(214, 40, 170, 48, "Assistant", "Kubernetes, eu-west-1", "a");
    s += arr(386, 52, 492, 52, "a") + arr(492, 78, 388, 78, "b");
    s += card2(496, 40, 208, 48, "Claude Sonnet 5.5", "Bedrock, eu. profile", "p");
    s += card2(14, 224, 130, 48, "WorkTrack", "system of record", "b") + arr(146, 248, 208, 248, "s", "5 4");
    s += mid(177, 238, "02:00");
    s += card2(212, 224, 128, 48, "Nightly load", "with checks", "p") + arr(342, 248, 384, 248, "a");
    s += card2(388, 224, 140, 48, "asset_history", "assistant's copy", "b");
    s += curve("M 450 220 C 450 160, 340 150, 326 92", "a") + mid(438, 154, "history", "a");
    s += arr(244, 90, 244, 140, "g");
    s += card2(150, 144, 190, 48, "Dispatcher approves", "14 on three shifts", "g");
    s += curve("M 148 168 C 90 172, 72 190, 76 220", "g") + note(20, 154, "approved", "g") + note(20, 168, "order only", "g");
    return s + card2(560, 144, 144, 48, "Evidence", "traces, call records", "s") + curve("M 386 90 C 460 126, 500 150, 556 160", "s", "5 4");
}, "The model sees what the copy holds, not what WorkTrack holds now", "a");

DIAGRAMS["fd53-timeline"] = diagram("Each Fault Was Planted Before It Was Seen", 318, () => {
    const row = (y, when, what, k) => card(20, y, 128, 30, when, k) + note(164, y + 19, what, "w");
    let s = seg(10, 30, 10, 250, "s");
    s += row(14, "Mon 14:10", "clamp fitted on MAIN-N-0418, return visit opened", "b");
    s += row(48, "Tue 02:45", "load check fails: Monday's table stays", "r");
    s += row(82, "Tue 18:00", "storm; calls throttled until the banner is removed at 18:12", "a");
    s += row(116, "Tue 18:15", "night board created by hand", "r");
    s += row(150, "Tue 18:40", "FR-51340 proposed P2, true priority P1", "a");
    s += row(184, "Tue 23:05", "Sam sees an East phone number; view revoked 23:09", "a");
    s += row(218, "Wed 08:00", "decision meeting", "g");
    s += note(700, 67, "planted", "r", "end") + note(700, 135, "planted", "r", "end");
    return s + note(700, 169, "seen", "", "end") + note(700, 203, "seen", "", "end");
}, "Look for the cause hours before the symptom", "a");

DIAGRAMS["fd53-read"] = diagram("Ask the Same Five Questions of Every Fault", 236, () => {
    const c = (x, label, sub, k) => card2(x, 56, 120, 50, label, sub, k);
    let s = c(14, "Desk", "what is seen?", "b") + arr(136, 81, 154, 81, "a");
    s += c(158, "Undo", "what now?", "a") + arr(280, 81, 298, 81, "a");
    s += c(302, "Prove", "which step?", "p") + arr(424, 81, 442, 81, "a");
    s += c(446, "Tell", "who decides?", "a") + arr(568, 81, 586, 81, "a");
    s += c(590, "Check", "what catches it?", "g");
    s += curve("M 650 108 C 620 176, 110 176, 76 112", "s", "5 4");
    return s + mid(362, 150, "next fault");
}, "Protect the desk first, explain afterwards, then make a check", "g");
    }

    /* ==== Topic 54 */
    {
DIAGRAMS["fd54-route"] = diagram("Start from the Symptom, Not from the Fix", 344, () => {
    const cols = [
        ["Not built yet?", "b", [["1 Wrong problem", "asks for a tool"], ["2 No data access", "cannot read it"], ["5 Security says no", "review is blocked"]]],
        ["Output is bad?", "p", [["3 Wrong answers", "no source, or false"], ["4 Wrong viewers", "sees too much"]]],
        ["Running badly?", "a", [["6 Slow or failing", "429s, timeouts"], ["7 Costs too much", "bill is queried"], ["9 A change broke it", "worked before"]]],
        ["People problem?", "g", [["8 Not used", "share is falling"], ["10 No owner", "you are leaving"]]],
    ];
    let s = card(276, 8, 168, 30, "What do you see?", "s", 12);
    s += seg(360, 38, 360, 50, "s") + seg(96, 50, 624, 50, "s");
    cols.forEach(([head, k, leaves], i) => {
        const x = 14 + i * 176, cx = x + 82;
        s += arr(cx, 50, cx, 68, "s") + pill(x, 72, 164, 28, head, k, 11.5);
        leaves.forEach(([label, sub], j) => {
            const y = 114 + j * 56;
            s += card2(x, y, 164, 46, label, sub, k);
        });
    });
    return s;
}, "If people or data are being harmed now, stop the harm first, then route", "a");

DIAGRAMS["fd54-path"] = diagram("Six Steps Take a Complaint to an Owned Fix", 254, () => {
    const top = [["1 Decision", "set P1 to P4", "b"], ["2 Baseline", "38 of 50 agree", "b"], ["3 Bottleneck", "5 of 12: no input", "r"]];
    const bottom = [["6 Owner", "Ines, Lukas, Tom", "g"], ["5 Verify", "190 of 200, P1 8/8", "g"], ["4 Pattern", "fetch, then 1 call", "p"]];
    let s = "";
    top.forEach(([l, sub, k], i) => {
        s += card2(40 + i * 240, 34, 160, 50, l, sub, k);
        if (i < 2) s += arr(204 + i * 240, 59, 276 + i * 240, 59, "a");
    });
    s += arr(600, 88, 600, 130, "a");
    bottom.forEach(([l, sub, k], i) => {
        s += card2(40 + i * 240, 134, 160, 50, l, sub, k);
        if (i < 2) s += arr(276 + i * 240, 159, 204 + i * 240, 159, "a");
    });
    s += note(360, 24, "demo, week 2", "", "middle", 10) + note(360, 202, "golden set, weeks 3 to 8", "", "middle", 10);
    return s;
}, "No step is finished until it leaves something another person can check", "g");

DIAGRAMS["fd54-answers"] = diagram("For a Wrong Answer, First Find Which Half Failed", 300, () => {
    let s = card2(250, 10, 220, 46, "Right text in the call?", "open the saved request", "b");
    s += arr(300, 60, 182, 104, "r") + mid(218, 76, "no", "r");
    s += arr(420, 60, 538, 104, "g") + mid(504, 76, "yes", "g");
    s += card2(80, 108, 200, 46, "Search or data failed", "OP-112 for brown water", "r");
    s += card2(440, 108, 200, 46, "Reading it failed", "rule, label or model", "p");
    s += arr(180, 158, 180, 188, "r") + arr(540, 158, 540, 188, "p");
    s += card2(60, 192, 240, 46, "Fix the fetch or search", "key, meaning, words, age", "a");
    s += card2(420, 192, 240, 46, "Fix rule, check or model", "then compare case by case", "a");
    return s;
}, "A stricter prompt cannot quote a page the model never received", "a");
    }

    /* ==== Topic 55 */
    {
DIAGRAMS["fd55-workflow"] = diagram("Looking Up Takes 250 of 360 Seconds", 290, () => {
    const x0 = 30, f = 660 / 360;
    let s = note(x0, 22, "one typical report today: 360 s", "w");
    let t = 0;
    [["take", 60, "b"], ["find asset", 100, "a"], ["read history", 90, "a"], ["procedure", 60, "a"], ["decide", 20, "g"], ["write", 30, "b"]].forEach(([name, d, k]) => {
        const x = x0 + t * f, w = d * f;
        s += box(x + 1, 34, w - 2, 44, k, 4);
        if (d > 30) s += mid(x + w / 2, 52, name, "w", 10.8) + mid(x + w / 2, 68, d + " s", k);
        else s += mid(x + w / 2, 52, d + " s", k);
        if (d <= 30) s += mid(x + w / 2, 94, name, k);
        t += d;
    });
    const a = x0 + 60 * f, b = x0 + 310 * f - 10;
    s += seg(a, 90, a, 100, "a") + seg(a, 100, b, 100, "a") + seg(b, 90, b, 100, "a") + mid((a + b) / 2, 118, "look-up: 250 s", "a", 11.5);
    s += note(x0, 150, "40 wrong priorities reviewed: what was behind each", "w");
    let u = 0;
    [["history not read", 22, "r"], ["wrong asset", 8, "r"], ["judgement", 6, "s"], ["", 4, "r"]].forEach(([name, n, k]) => {
        const x = x0 + u * 16.5, w = n * 16.5;
        s += box(x + 1, 162, w - 2, 34, k, 4) + mid(x + w / 2, 183, name ? `${name} ${n}` : String(n), k === "s" ? "" : "w", 10.4);
        u += n;
    });
    return s + note(690, 214, "4 = wrong procedure", "r", "end");
}, "Help the looking up. The 20-second decision stays with the dispatcher", "a");

DIAGRAMS["fd55-calendar"] = diagram("Start Every Wait Beside the Work", 320, () => {
    const x0 = 150, f = 38, X = (w) => x0 + w * f;
    let s = note(14, 22, "week");
    for (let w = 1; w <= 14; w++) s += mid(X(w - 0.5), 22, w, "", 9.6);
    s += note(14, 52, "the work", "w");
    [[0, 2, "discover", "b"], [2, 8, "build and evals", "b"], [8, 10, "secure", "b"], [10, 11, "live", "g"], [11, 12, "all", "g"]].forEach(([a, b, l, k]) => {
        s += box(X(a) + 1, 34, (b - a) * f - 2, 30, k, 4) + mid(X((a + b) / 2), 53, l, "w", 10.4);
    });
    const wait = (y, name, a, b, label, k) => note(14, y + 4, name, "w") + `<circle cx="${X(a) + 3}" cy="${y}" r="4" fill="${P[k][0]}"/>` +
        arr(X(a) + 6, y, X(b) - 2, y, k) + solid(X((a + b) / 2) - label.length * 3.1 - 8, y - 9, label.length * 6.2 + 16, 18, label, k);
    s += wait(96, "data access", 0, 2, "Lukas", "a");
    s += wait(130, "security", 0, 10, "Priya: from week 1", "a");
    s += wait(164, "expert hours", 0, 8, "Ines and Sam, weekly", "a");
    s += note(14, 202, "28-day window", "w") + box(X(10) + 1, 186, 4 * f - 2, 24, "p", 4) + mid(X(12), 202, "day 71 to day 98", "p");
    s += seg(X(12), 72, X(12), 182, "r", "5 4") + seg(X(12), 214, X(12), 224, "r") + mid(X(12), 238, "pilot ends", "r");
    return s + note(14, 238, "dot = request sent, arrow = needed by");
}, "A wait that runs beside the work costs no calendar time. One in front does", "a");

DIAGRAMS["fd55-objects"] = diagram("Only an Action Turns a Draft Into a Work Order", 326, () => {
    let s = card2(14, 30, 172, 48, "FaultReport", "FR-48213, North", "b");
    s += card2(284, 30, 172, 48, "Asset", "MAIN-N-0417", "b");
    s += card2(534, 30, 172, 48, "Past work orders", "3 bursts", "b");
    s += arr(188, 54, 280, 54, "b") + mid(234, 44, "concerns", "b");
    s += arr(458, 54, 530, 54, "b") + mid(494, 44, "history", "b");
    s += card2(534, 112, 172, 48, "Procedure", "OP-112, burst main", "b");
    s += arr(458, 72, 530, 126, "b") + note(486, 114, "guided by", "b", "end");
    s += card2(14, 140, 172, 48, "Draft", "waiting, P1", "a");
    s += arr(100, 80, 100, 136, "a") + note(108, 112, "assistant drafts", "a");
    s += card2(284, 140, 172, 48, "approveDraft", "action: rules checked", "p");
    s += arr(188, 164, 280, 164, "a");
    s += card2(284, 222, 172, 40, "Dispatcher", "of North, or supervisor", "s");
    s += arr(370, 220, 370, 192, "s") + note(380, 210, "approves");
    s += card2(534, 196, 172, 48, "WorkOrder", "WO-2026-118204", "g");
    return s + curve("M 458 176 C 500 186, 500 218, 530 220", "g") + note(466, 236, "creates", "g");
}, "The model may propose a draft. It has no approve tool", "p");

DIAGRAMS["fd55-request"] = diagram("The Call Is Most of the Time, the Prefix Most of the Tokens", 320, () => {
    const x0 = 30, f = 132;
    let s = note(x0, 20, "time: about 5.1 s in all", "w");
    [[0, 0.2, "b"], [0.2, 0.6, "b"], [0.6, 0.9, "b"], [0.9, 5.0, "a"], [5.0, 5.1, "b"]].forEach(([a, b, k]) => { s += box(x0 + a * f + 1, 30, (b - a) * f - 2, 26, k, 3); });
    s += mid(x0 + 2.95 * f, 47, "model call 4.1 s", "w", 11);
    s += note(x0, 72, "asset 0.2, history 0.4, procedure 0.3, save draft 0.1 s", "b");
    s += note(x0, 104, "input of the call: 6,000 tokens", "w");
    s += box(x0, 114, 493, 32, "g", 4) + mid(x0 + 247, 134, "stable prefix 4,500: cacheable", "w", 11);
    s += box(x0 + 496, 114, 164, 32, "a", 4) + mid(x0 + 578, 134, "changes 1,500", "w", 11);
    s += seg(x0 + 496, 148, x0, 176, "a", "4 4", 1) + seg(x0 + 660, 148, x0 + 660, 176, "a", "4 4", 1);
    let u = 0;
    [["report", 200], ["asset", 100], ["history", 500], ["procedure", 700]].forEach(([name, n]) => {
        const x = x0 + u * 0.44, w = n * 0.44;
        s += box(x + 1, 178, w - 2, 40, "a", 4) + mid(x + w / 2, 195, name, "w", 9.8) + mid(x + w / 2, 210, n, "a", 9.8);
        u += n;
    });
    s += pill(x0, 232, 176, 28, "output: 400 tokens", "p") + note(x0 + 196, 250, "$0.016 a report uncached, $0.00745 with cached prefix", "w");
    return s;
}, "To save time look at the call. To save money keep the prefix unchanged", "a");

DIAGRAMS["fd55-dataflow"] = diagram("Check the Data at All Four Crossings", 344, () => {
    let s = card2(14, 138, 132, 48, "Public, sensors", "form, calls, alarms", "s");
    s += card2(268, 16, 164, 46, "Claude Sonnet 5.5", "Bedrock eu. profile", "p");
    s += card2(268, 138, 164, 48, "Assistant", "utility's AWS account", "b");
    s += card2(556, 138, 150, 48, "Dispatcher", "signed on", "g");
    s += card2(268, 236, 164, 46, "WorkTrack", "replica and 1 write", "b");
    s += arr(148, 162, 264, 162, "r") + mid(178, 152, "report", "r");
    s += arr(320, 136, 320, 66, "a") + note(312, 114, "prompt", "a", "end");
    s += arr(380, 64, 380, 134, "a") + note(388, 114, "proposal", "a");
    s += arr(434, 150, 552, 150, "g") + mid(530, 141, "draft", "g");
    s += arr(554, 176, 436, 176, "g") + mid(524, 194, "approval", "g");
    s += arr(320, 234, 320, 190, "b") + note(312, 220, "history", "b", "end");
    s += arr(380, 188, 380, 232, "g") + note(388, 220, "approved order", "g");
    s += seg(214, 92, 214, 224, "r", "6 4") + dot(214, 82, 1, "r");
    s += seg(230, 92, 452, 92, "r", "6 4") + dot(464, 92, 2, "r");
    s += seg(230, 205, 452, 205, "r", "6 4") + dot(464, 205, 3, "r");
    s += seg(498, 128, 498, 184, "r", "6 4") + dot(498, 117, 4, "r");
    return s + note(14, 258, "dashed red =", "r") + note(14, 272, "trust boundary", "r");
}, "Text may come from anywhere. It never brings the right to write", "r");

DIAGRAMS["fd55-identity"] = diagram("The Filter Sits Before the Model", 340, () => {
    let s = lanes([[82, "Sam Whitfield", "b"], [221, "Identity provider", "p"], [360, "Assistant code", "a"], [499, "WorkTrack data", "b"], [638, "Model", "p"]], 284);
    s += msg(82, 221, 72, "signs in", "b");
    s += msg(221, 360, 104, "token: north", "p");
    s += msg(360, 499, 138, "read as Sam", "a");
    s += msg(499, 360, 170, "FR-48213 + FR-48219", "g");
    s += solid(278, 186, 164, 26, "filter: North rule", "a", 10.4);
    s += msg(360, 638, 234, "48213 full, 48219 no phone", "a");
    return s + mid(429, 260, "48219 phone never sent", "g");
}, "The model cannot leak what it was never given", "a");

DIAGRAMS["fd55-confusion"] = diagram("One P1 Went Out as P2", 312, () => {
    const m = [[7, 1, 0, 0], [2, 25, 5, 0], [1, 9, 82, 8], [0, 0, 6, 54]], x0 = 112, y0 = 56, cw = 74, ch = 40;
    let s = mid(x0 + 2 * cw, 22, "proposed", "w", 11) + note(20, y0 - 10, "true", "w") + note(x0 + 4 * cw + 14, y0 - 10, "cases", "w");
    for (let c = 0; c < 4; c++) s += mid(x0 + c * cw + cw / 2 - 2, y0 - 10, "P" + (c + 1), "b", 11);
    m.forEach((row, r) => {
        s += note(60, y0 + r * ch + 23, "P" + (r + 1), "b", "start", 11);
        row.forEach((n, c) => {
            const k = r === c ? "g" : r === 0 && c === 1 ? "r" : "s";
            s += box(x0 + c * cw, y0 + r * ch, cw - 5, ch - 5, k, 4, k === "r" ? 2.6 : 1.4) + mid(x0 + c * cw + cw / 2 - 2, y0 + r * ch + 22, n, n ? "w" : "", 12);
        });
        s += note(x0 + 4 * cw + 24, y0 + r * ch + 22, [8, 32, 100, 60][r], "w");
    });
    s += card2(494, 60, 210, 48, "Above the diagonal: 14", "too calm", "r");
    s += card2(494, 124, 210, 48, "Below the diagonal: 18", "too alarmed", "a");
    s += card2(494, 188, 210, 48, "On the diagonal: 168", "correct, bar is 190", "g");
    return s + note(112, 236, "red box: the missed P1, golden case 8", "r");
}, "Read the P1 row and both sides of the diagonal before the total", "r");

DIAGRAMS["fd55-budget"] = diagram("A Faster Burn Empties 38 Reports Sooner", 312, () => {
    const x0 = 70, f = 21, X = (d) => x0 + d * f, top = 42, base = 200;
    let s = note(14, 22, "bad reports left", "w") + note(x0 - 10, top + 4, "38", "w", "end") + note(x0 - 10, base + 4, "0", "w", "end");
    s += seg(x0, top, x0, base, "s") + axis(x0, f, base, [0, 7, 14, 21, 28]) + mid(X(17.5), base + 16, "days");
    s += seg(x0, top, X(28), base, "g", "", 2.4) + seg(x0, top, X(7), base, "a", "", 2.4) + seg(x0, top, X(672 / 13.44 / 24), base, "r", "", 2.4);
    s += note(X(16), 114, "burn 1: lasts 28 days", "g");
    s += note(X(7) + 10, 188, "burn 4: 7 days", "a");
    s += note(X(672 / 13.44 / 24) + 5, 194, "13.44: 2 days", "r");
    return s + card2(470, 30, 234, 48, "30-minute storm outage", "120 failed: over 3 budgets", "r") + note(14, 244, "38 = 0.5% of about 7,600 reports in 28 days");
}, "Budget used = burn rate × time ÷ window", "a");

DIAGRAMS["fd55-retry"] = diagram("Two Failures and a Wait Still Leave Time", 338, () => {
    const x0 = 196, f = 14.5;
    let s = note(14, 22, "after this step", "w") + note(x0, 22, "time left of the 30 s", "w");
    [["start", 30, "b"], ["lookups 0.9 s", 29.1, "b"], ["529 overloaded", 28.5, "r"], ["wait 0.3 s", 28.2, "s"], ["429, retry after 8", 28.0, "r"],
        ["wait 8.0 s", 20.0, "a"], ["200, call of 4.1 s", 15.9, "g"]].forEach(([name, left, k], i) => {
        const y = 34 + i * 34;
        s += note(14, y + 17, name, k === "s" ? "" : k) + box(x0, y, 30 * f, 24, "s", 4, 0.8) + bar(x0, f, 0, left, y, `${left.toFixed(1)} s`, k === "r" || k === "s" ? "b" : k, 24);
    });
    return s + note(652, 254, "proposal", "g") + note(652, 268, "at 14.1 s", "g");
}, "One deadline for the whole report. Start no attempt that cannot finish", "a");

DIAGRAMS["fd55-people"] = diagram("Know Who Decides and Who Can Stop It", 338, () => {
    let s = card2(276, 116, 168, 52, "12-week pilot", "€180,000", "a");
    s += card2(276, 16, 168, 46, "Tom Reiner", "decides go or no-go", "g");
    s += card2(530, 40, 176, 46, "Priya Nair", "can block data use", "r");
    s += card2(530, 138, 176, 46, "Sam Whitfield", "can block on nights", "r");
    s += card2(530, 228, 176, 46, "14 dispatchers", "can quietly stop", "r");
    s += card2(14, 40, 176, 46, "Ines Carvalho", "settles priorities", "g");
    s += card2(14, 138, 176, 46, "Mirela Popa", "runs the contract", "b");
    s += card2(276, 228, 168, 46, "Lukas Brandt", "owns it after week 12", "b");
    s += arr(360, 64, 360, 112, "g");
    s += arr(192, 68, 272, 122, "g");
    s += arr(192, 161, 272, 146, "b");
    s += arr(528, 68, 448, 122, "r", "6 4");
    s += arr(528, 158, 448, 146, "r", "6 4");
    s += arr(528, 244, 438, 172, "r", "6 4");
    s += arr(360, 226, 360, 172, "b");
    return s + note(14, 244, "green: decides", "g") + note(14, 260, "red dashed: can block", "r") + note(14, 276, "blue: runs or inherits", "b");
}, "One owner for each decision. Meet the people who can only say no early", "g");

DIAGRAMS["fd55-release"] = diagram("Every Change Passes the Same Gates", 306, () => {
    let s = card2(14, 52, 92, 50, "Change", "r7 to r8", "b");
    s += card2(128, 52, 92, 50, "Build", "one image", "b");
    s += card2(242, 52, 124, 50, "Eval gate", "190/200, 8/8 P1", "p");
    s += card2(388, 52, 108, 50, "Approval", "Lukas Brandt", "p");
    s += card2(518, 52, 84, 50, "North", "first", "a");
    s += card2(624, 52, 82, 50, "All four", "districts", "g");
    [[108, 124], [222, 238], [368, 384], [498, 514], [604, 620]].forEach(([a, b]) => { s += arr(a, 77, b, 77, "a"); });
    s += mid(304, 34, "gate 1", "p") + mid(442, 34, "gate 2", "p");
    s += arr(304, 104, 304, 140, "r") + cross(304, 150) + note(316, 144, "no: stop", "r");
    s += arr(442, 104, 442, 140, "r") + cross(442, 150) + note(454, 144, "no: stop", "r");
    s += curve("M 660 104 C 660 214, 600 214, 480 214", "r", "6 4") + curve("M 560 104 C 560 190, 540 214, 480 214", "r", "6 4");
    s += card2(300, 190, 176, 48, "Back to r7", "flag, release or off", "r");
    return s + note(486, 236, "live P1 as P3 or P4", "r") + note(14, 144, "a prompt change", "w") + note(14, 158, "takes this path too", "w");
}, "The tested image is the one that runs, and there is a way back", "a");
    }

    /* ==== Topic 56 */
    {
DIAGRAMS["fd56-traps"] = diagram("Head Off Each Trap in the Stage Where It Starts", 290, () => {
    const cols = [
        ["Weeks 1–2", [["Build the request", "find the decision"], ["No baseline", "time real reports"], ["Late security talk", "Priya in week 1"]]],
        ["Weeks 3–8", [["Tune on test cases", "keep some aside"], ["Admin-only tests", "test weakest user"], ["Blind POST retry", "look up first"]]],
        ["Weeks 9–10", [["global. model ID", "eu. profile only"], ["Quota assumed", "read the account"], ["Public path by DNS", "resolve from inside"]]],
        ["Week 11 onwards", [["Sign-ins as proof", "share of reports"], ["No named owner", "Lukas leads"], ["Retirement missed", "daily state check"]]],
    ];
    let s = "";
    cols.forEach(([head, traps], i) => {
        const x = 14 + i * 176;
        s += pill(x + 12, 18, 140, 26, head, "b", 11.5);
        if (i) s += arr(x - 22, 31, x + 8, 31, "s");
        traps.forEach(([trap, fix], j) => { s += card2(x, 58 + j * 58, 164, 48, trap, "fix: " + fix, "r"); });
    });
    return s;
}, "A trap is cheapest to stop in the stage where it starts, not in the week it shows", "a");

DIAGRAMS["fd56-wrong"] = diagram("Check Label, Grader and Facts Before You Touch the Prompt", 232, () => {
    const steps = [["1. Label right?", "ask two experts"], ["2. Grader right?", "PS-E-7 = PS-E-07"], ["3. Facts sent?", "read the log"]];
    const fixes = [["Fix the case", "a wrong label"], ["Fix the grader", "it rejects truth"], ["Fix the lookup", "not the prompt"]];
    let s = note(14, 22, "One wrong proposal", "w");
    steps.forEach(([a, b], i) => {
        const x = 14 + i * 182;
        s += card2(x, 36, 134, 48, a, b, "p");
        s += arr(x + 136, 60, x + 178, 60, "g") + mid(x + 158, 52, "yes", "g");
        s += arr(x + 67, 86, x + 67, 122, "r") + note(x + 77, 108, "no", "r");
        s += card2(x, 126, 134, 48, fixes[i][0], fixes[i][1], "r");
    });
    return s + card2(560, 36, 146, 48, "4. Instructions", "one change at a time", "a");
}, "Change one thing, then run the same cases again and compare them one by one", "a");
    }

    /* ==== Topic 57 */
    {
DIAGRAMS["fd57-burn"] = diagram("The Burn Rate Says How Long the 38 Reports Last", 234, () => {
    const rows = [["burn 1", 672, "28 days", "exactly on target", "g"], ["burn 5.6", 120, "5 days", "page (6 h window)", "a"],
        ["burn 13.4", 50, "about 50 h", "page (1 h window)", "a"], ["burn 200", 3.36, "3 h 22 min", "everything fails", "r"]];
    let s = note(20, 34, "time until the budget of 38 slow or failed reports is gone", "", "start", 10.4);
    rows.forEach(([name, hours, label, what, k], i) => {
        const y = 46 + i * 34;
        s += note(20, y + 16, name, "w", "start", 11.5) + bar(110, 0.55, 0, hours, y, "", k, 22);
        s += note(110 + hours * 0.55 + 10, y + 15, label, "w", "start", 11) + note(580, y + 15, what, "", "start", 10);
    });
    return s;
}, "Budget used = burn rate × time ÷ 28 days", "a");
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
