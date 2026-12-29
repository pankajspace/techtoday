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

    /* ==== Diagrams */
    const DIAGRAMS = {
        /* ---- Topic 1 */
        "two-halves": diagram("Neither Side Holds Both Halves — the FDE Does", 262, () => {
            const list = (x, title, k, rows) => panel(x, 14, 236, 186, title, k) + rows.map((r, i) => note(x + 18, 66 + i * 25, r, "w", "start", 10.4)).join("");
            return list(16, "VENDOR KNOWS", "b", ["how the model behaves", "what makes search fail", "what to put in the tests", "which patterns hold up", "what it costs at volume"]) +
                list(468, "CUSTOMER KNOWS", "p", ["the work, step by step", "which table is trusted", "the 12 edge cases", "the rules they must follow", "who can say yes"]) +
                arr(256, 107, 290, 107, "b") + arr(464, 107, 430, 107, "p") +
                card2(294, 76, 132, 62, "FDE", "holds both", "g") + mid(360, 160, "on site, in the code,", "") + mid(360, 175, "until it runs", "");
        }, "Remove the person in the middle and each side waits for the other one", "g"),

        /* ---- Topic 2 */
        "role-span": diagram("Who Is Still There When It Runs in Month Nine?", 248, () => {
            const X = [176, 306, 436, 566, 702];
            const head = ["scope", "demo / PoC", "production", "month nine"].map((t, i) => mid((X[i] + X[i + 1]) / 2, 24, t, "w", 10.8)).join("") +
                X.slice(1, 4).map((x) => seg(x, 14, x, 190, "s", "3 4")).join("");
            const row = (y, who, from, to, label, k) => note(164, y + 21, who, "w", "end", 10.8) + card(X[from] + 4, y, X[to] - X[from] - 8, 32, label, k, 10.4);
            return head + row(40, "consultant", 0, 1, "report", "s") + note(X[1] + 10, 61, "leaves", "r") +
                row(90, "sales engineer", 1, 2, "technical win", "s") + note(X[2] + 10, 111, "hands off", "r") +
                box(X[0] + 4, 140, X[4] - X[0] - 8, 32, "s") + row(140, "FDE", 0, 4, "one person scopes it, builds it and maintains it", "g");
        }, "The test is not who talks to customers: it is who answers for the running system", "g"),

        /* ---- Topic 3 */
        "stage-gates": diagram("A Stage Ends on a Fact You Can Check, Not on a Date", 342, () => {
            const rows = [
                ["Discover", "a named workflow with a baseline, real data access", "operator has corrected your one-page write-up", "b"],
                ["Prototype", "real users finish real work on 5 different days", "30+ signed golden cases, every gate has an owner", "p"],
                ["Harden", "a full week without your help, rollback practised", "their engineer has deployed at least once", "a"],
                ["Hand off", "their team handled a real alert", "and shipped a change without you", "g"],
            ];
            return rows.map(([stage, f1, f2, k], i) => {
                const y = 14 + i * 70;
                return pill(20, y + 8, 120, 34, stage, k, 11.4) + arr(144, y + 25, 190, y + 25, k) +
                    box(194, y, 400, 50, k) + note(208, y + 21, f1, "w") + note(208, y + 39, f2, "w") +
                    note(608, y + 29, i < 3 ? "→ next stage" : "→ done", k, "start", 10.6) +
                    (i < 3 ? arr(80, y + 46, 80, y + 74, "s") : "");
            }).join("");
        }, "A liked prototype that skips Harden reaches production with no audit log and no on-call", "r"),

        /* ---- Topic 4 */
        "exception-money": diagram("The Money Is in the Exceptions, Not in the Normal Path", 236, () => {
            const bar = (y, label, share, k1, k2, t1, t2) => {
                const w = 500, a1 = w * share;
                return note(150, y + 25, label, "w", "end", 11.4) + card(166, y, a1 - 4, 40, t1, k1, 11) + card(166 + a1, y, w - a1, 40, t2, k2, 11);
            };
            return bar(34, "cases", 0.85, "b", "a", "normal path  85%", "15%") +
                bar(106, "working time", 0.30, "b", "a", "normal  30%", "exceptions  70%") +
                curve("M 628 78 C 628 92, 560 86, 520 102", "a");
        }, "Ask for the last case that went wrong: it shows the part the wiki does not (typical shares)", "a"),

        /* ---- Topic 5 */
        "reversible-cuts": diagram("Cut What You Can Fix Later, Never What You Cannot Take Back", 276, () => {
            const side = (x, title, k, rows) => panel(x, 12, 336, 204, title, k) + rows.map((r, i) => note(x + 18, 66 + i * 26, r, "w", "start", 10.6)).join("");
            return side(16, "SAFE TO CUT: easy to add later", "g", ["visual polish", "horizontal scaling", "admin UI screens", "tests on throwaway glue code"]) +
                side(368, "NEVER CUT, EVEN ON DAY ONE", "r", ["entitlement checks (a leak is an incident)", "read-only safety on production", "secrets handling", "the eval set", "citations and provenance", "the customer's own words"]);
        }, "Ask of every shortcut: if this goes wrong on Tuesday, can it be undone?", "a"),

        /* ---- Topic 6 */
        "ontology-layers": diagram("One Typed Model Sits Between Raw Tables and Everyone Who Asks", 362, () => {
            const X = [40, 280, 520];
            return ["screens", "alerts", "the model"].map((t, i) => pill(X[i], 12, 160, 30, t, "b") + arr(X[i] + 80, 72, X[i] + 80, 46, "g")).join("") +
                box(16, 76, 688, 166, "g", 10) +
                note(30, 97, "ACTIONS", "g") + ["find_orders()", "get_status()", "reroute()"].map((t, i) => card(X[i], 104, 160, 30, t, "g", 10.8)).join("") +
                note(30, 178, "ENTITIES + LINKS", "g") + ["Order", "Customer", "Shipment"].map((t, i) => card2(X[i], 186, 160, 44, t, ["is_overdue", "name, account", "is_dark"][i], "a")).join("") +
                arr(204, 208, 276, 208, "a") + mid(240, 200, "placed_by", "a", 9.6) +
                curve("M 160 184 C 220 156, 500 156, 556 182", "a") + mid(360, 156, "fulfilled_by", "a", 9.6) +
                ["ORD_HDR", "CUST_MSTR", "SHIP_EVT"].map((t, i) => pill(X[i], 270, 160, 30, t, "s") + arr(X[i] + 80, 266, X[i] + 80, 246, "s")).join("");
        }, "is_overdue is defined once here, so the screen, the alert and the model never disagree", "g"),

        /* ---- Topic 7 */
        "ground-permissions": diagram("Grounding: Two Pipelines Meet at an Index That Knows Who May Read", 336, () => {
            return note(20, 26, "INGEST, on a schedule", "b") +
                card(20, 38, 120, 40, "documents", "b") + arr(144, 58, 172, 58, "b") + card2(176, 36, 128, 44, "chunk + embed", "keep headings", "p") + arr(308, 58, 356, 58, "b") +
                panel(360, 14, 344, 118, "INDEX: chunk + who may open it", "b") +
                card(374, 54, 316, 30, "claims-policy.pdf · claims team", "g", 10.4) + card(374, 90, 316, 30, "salary-bands.pdf · HR only", "r", 10.4) +
                note(20, 166, "SERVE, per question", "a") +
                card2(20, 178, 150, 52, "claims handler", "asks a question", "a") + arr(174, 204, 214, 204, "a") +
                card2(218, 178, 170, 52, "search", "filtered by her rights", "p") + curve("M 303 174 C 303 120, 320 96, 356 92", "a") +
                arr(392, 204, 442, 204, "a") + mid(416, 196, "20", "a") + card(446, 184, 90, 40, "rerank", "p") + arr(540, 204, 590, 204, "a") + mid(564, 196, "5", "a") + card2(594, 178, 110, 52, "answer", "with citations", "g") +
                mid(532, 154, "salary chunk never leaves the index", "r") + mid(303, 252, "same embedding model as ingest", "");
        }, "Check permission at retrieval: a prompt cannot take back a passage it was already given", "a"),

        /* ---- Topic 8 */
        "tool-boundary": diagram("The Model Only Proposes: Your Code Decides What Runs", 318, () => {
            const row = (y, cost, verdict, k, out, sub) =>
                card2(20, y, 160, 52, "book_reroute()", cost, "b") + arr(184, y + 26, 272, y + 26, "a") + card2(276, y, 170, 52, "check in code", verdict, "p") +
                arr(450, y + 26, 536, y + 26, k) + card2(540, y, 164, 52, out, sub, k);
            return note(20, 24, "model proposes", "w") + note(276, 24, "cap: $2,000 per shipment", "w") +
                row(36, "$4,180 next-day air", "4,180 > 2,000", "r", "blocked", "nothing is booked") +
                curve("M 622 92 V 142 H 100 V 172", "r", "5 4") + mid(361, 132, "the reason goes back, the model replans", "r") +
                row(176, "$860 ground freight", "860 ≤ 2,000", "g", "runs", "booking made") +
                mid(361, 254, "tool allowlist and sign-off rules are checked here too", "");
        }, "A limit written in the prompt is a suggestion; a limit inside the tool is a control", "p"),

        /* ---- Topic 9 */
        "autonomy-dial": diagram("Autonomy Is a Dial — Evidence Turns It, Not Confidence", 278, () => {
            const steps = [["ASSIST", "shows evidence", "human decides", "b"], ["PROPOSE", "drafts a decision", "human clicks", "p"], ["ACT IN LIMITS", "acts below £500", "human above it", "a"], ["AUTONOMOUS", "acts alone", "human samples", "g"]];
            return steps.map(([t, sys, hum, k], i) => {
                const x = 16 + i * 176, y = 108 - i * 24;
                return box(x, y, 160, 82, k, 9, 1.8) + txt(x + 80, y + 24, t, P[k][0], 11.4) + txt(x + 80, y + 46, sys, C.text, 10.4) + txt(x + 80, y + 65, hum, C.muted, 10.2);
            }).join("") + [["6 weeks of clicks", 176], ["blind check of 50", 352], ["can it be undone?", 528]].map(([t, x], i) => mid(x + 8, 214 - i * 4, t, "a", 10)).join("") +
                [176, 352, 528].map((x, i) => arr(x + 8, 202 - i * 4, x + 8, 194 - i * 24, "a", "4 3")).join("");
        }, "Turn it back in one step when a wrong decision appears: that is part of the design", "p"),

        /* ---- Topic 10 */
        "per-case-diff": diagram("Same Score, Different Failure: Compare Case by Case", 252, () => {
            const names = ["EV-1", "EV-2", "EV-3", "EV-4", "EV-5", "EV-6"];
            const row = (y, label, bad) => note(110, y + 24, label, "w", "end", 11.4) +
                names.map((_, i) => card(124 + i * 80, y, 72, 38, i === bad ? "fail" : "pass", i === bad ? "r" : "g", 11)).join("") + note(612, y + 24, "5 / 6", "w", "start", 12);
            return names.map((n, i) => mid(160 + i * 80, 24, n, "", 10.6)).join("") + row(36, "v1", 4) + row(92, "v2", 2) +
                mid(320, 156, "broke: expired cover", "r") + arr(320, 144, 320, 134, "r") + mid(480, 156, "fixed: umlauts", "g") + arr(480, 144, 480, 134, "g") +
                mid(360, 186, "6 of 340 golden cases shown", "");
        }, "The total did not move, yet v2 must not ship: a pass that turned into a fail blocks it", "r"),

        /* ---- Topic 11 */
        "gates-parallel": diagram("Five Approvals: 18 Weeks in a Row, 6 Weeks Side by Side", 330, () => {
            const g = [["access", 4], ["network", 3], ["privacy", 6], ["security", 3], ["change", 2]], u = 30;
            let s = note(20, 28, "ONE AFTER THE OTHER", "r", "start", 10.6), x = 20;
            g.forEach(([n, w]) => { s += card(x, 40, w * u - 4, 34, n, "r", 10.2); x += w * u; });
            s += note(x + 8, 62, "week 18", "r");
            s += note(20, 108, "ALL STARTED IN WEEK ONE", "g", "start", 10.6);
            g.forEach(([n, w], i) => { s += card(20 + (n === "change" ? 4 * u : 0), 118 + i * 31, w * u - 4, 25, n, n === "privacy" ? "a" : "g", 10.2); });
            return s + note(210, 197, "← the longest one sets the date", "a") + note(210, 259, "week 6", "g");
        }, "Ask on day one: who approves this, and on which day do they meet next? (example times)", "g"),

        /* ---- Topic 12 */
        "quiet-failure": diagram("No Errors on the Dashboard, Yet the Answers Get Worse", 300, () => {
            const acc = [90, 87, 82, 74, 66, 58];
            return note(20, 26, "HTTP errors", "w") + acc.map((_, i) => card(150 + i * 92, 12, 76, 24, "0 errors", "s", 10)).join("") +
                note(20, 122, "answers accepted", "w") + note(20, 140, "without an edit", "") +
                acc.map((v, i) => { const x = 150 + i * 92, h = v * 1.6, k = i < 2 ? "g" : i < 4 ? "a" : "r"; return box(x, 214 - h, 76, h, k, 4) + mid(x + 38, 232 - h, `${v}%`, "w", 11) + mid(x + 38, 234, `week ${i + 1}`, ""); }).join("") +
                seg(146, 215, 690, 215, "s");
        }, "Log the outcome of every answer: accepted, edited or ignored (figures are illustrative)", "a"),

        /* ---- Topic 17 */
        "prefill-decode": diagram("\"It Is Slow\" — Three Waits With Three Different Repairs", 262, () => {
            const y = 74;
            return note(20, 40, "click", "w") + seg(20, 48, 20, 128, "s") +
                card(24, y, 130, 40, "queue", "s", 11.5) + card(158, y, 170, 40, "prefill: read prompt", "p", 11) +
                [0, 1, 2, 3, 4, 5, 6].map((i) => card(338 + i * 50, y, 44, 40, ["The", "claim", "is", "late", "by", "3", "days"][i], "g", 10.4)).join("") +
                seg(334, 48, 334, 128, "a") + mid(334, 40, "first token", "a") +
                mid(89, 142, "too many users", "") + mid(89, 158, "→ limit, capacity", "w") +
                mid(243, 142, "prompt too long", "") + mid(243, 158, "→ shorten, cache", "w") +
                mid(512, 142, "tokens per second", "") + mid(512, 158, "→ smaller model, shorter answer", "w") +
                mid(180, 188, "time to first token", "a", 10.8) + mid(512, 188, "reading speed", "g", 10.8);
        }, "Ask which of the two numbers is bad before you change anything", "a"),

        /* ---- Topic 20 */
        "prompt-order": diagram("Put What Never Changes First: the Cache Stops at the First Difference", 318, () => {
            const col = (x, title, k, rows) => panel(x, 12, 336, 248, title, k) + rows.map(([t, c, tag], i) =>
                card(x + 16, 52 + i * 40, 190, 32, t, c, 10.6) + note(x + 218, 72 + i * 40, tag, c, "start", 10.2)).join("");
            return col(14, "STABLE FIRST", "g", [["system prompt", "g", "from cache"], ["tool schemas", "g", "from cache"], ["policy summary", "g", "from cache"], ["conversation", "b", "grows at the end"], ["time, question", "a", "new every time"]]) +
                col(370, "CLOCK ON TOP", "r", [["Now: 10:02", "r", "different"], ["system prompt", "s", "paid again"], ["tool schemas", "s", "paid again"], ["policy summary", "s", "paid again"], ["question", "s", "paid again"]]);
        }, "One changed character at the top makes every token after it full price again", "a"),

        /* ---- Topic 28 */
        "filter-order": diagram("Same Question, Same Index — the Filter Decides if the User Sees Anything", 312, () => {
            const dots = (x, y, n, ok) => Array.from({ length: n }, (_, i) => {
                const k = ok.includes(i) ? "g" : "s";
                return box(x + (i % 10) * 27, y + Math.floor(i / 10) * 27, 21, 21, k, 4);
            }).join("");
            return panel(14, 12, 336, 244, "SEARCH, THEN FILTER", "r") + mid(182, 62, "the 20 nearest chunks of the company", "") + dots(48, 74, 20, [13]) +
                arr(182, 132, 182, 158, "r") + mid(182, 176, "keep only this user's branch", "") + card(130, 190, 104, 40, "1 result", "r", 11.5) +
                panel(370, 12, 336, 244, "FILTER DURING THE SEARCH", "g") + mid(538, 62, "keep walking until 10 chunks are allowed", "") + dots(404, 74, 20, [1, 4, 6, 9, 10, 13, 14, 16, 18, 19]) +
                arr(538, 132, 538, 158, "g") + mid(538, 176, "all of them belong to the branch", "") + card(486, 190, 104, 40, "10 results", "g", 11.5);
        }, "Small teams suffer first: count results per user group, not only on average", "a"),

        /* ---- Topic 30 */
        "two-stage": diagram("Two Stages: Do Not Lose the Answer, Then Put It First", 262, () =>
            card2(16, 86, 104, 56, "2,000,000", "chunks", "s") + arr(122, 114, 148, 114, "b") +
            card2(152, 40, 118, 48, "vector", "top 50", "b") + card2(152, 140, 118, 48, "keyword", "top 50", "b") +
            arr(272, 66, 308, 102, "b") + arr(272, 162, 308, 126, "b") +
            card2(312, 86, 104, 56, "merge", "60 left", "p") + arr(418, 114, 444, 114, "a") +
            card2(448, 86, 124, 56, "reranker", "reads each pair", "a") + arr(574, 114, 600, 114, "g") + card2(604, 86, 100, 56, "6", "to the model", "g") +
            mid(212, 24, "STAGE 1: fast, rough", "b", 10.6) + mid(510, 60, "STAGE 2: slow, exact", "a", 10.6) + mid(510, 166, "about 120 ms for 60 pairs", ""),
        "Not in the 60? Repair stage 1. In the 60 but too far down? Repair stage 2", "p"),

        /* ---- Topic 32 */
        "fault-map": diagram("Two Numbers Tell You Which Half Is Broken", 318, () => {
            const cell = (x, y, t, a1, a2, k) => box(x, y, 250, 96, k, 9, 1.8) + txt(x + 125, y + 30, t, P[k][0], 11.4) + txt(x + 125, y + 54, a1, C.text, 10.4) + txt(x + 125, y + 73, a2, C.muted, 10.2);
            return mid(305, 24, "right passage NOT found", "", 10.8) + mid(571, 24, "right passage found", "", 10.8) +
                note(166, 84, "answer follows", "w", "end", 10.6) + note(166, 100, "the passages", "w", "end", 10.6) + note(166, 190, "answer invents", "w", "end", 10.6) + note(166, 206, "something", "w", "end", 10.6) +
                cell(180, 38, "HONEST GAP", "says \"not covered\"", "repair chunks, search, filter", "b") + cell(446, 38, "WORKING", "correct and with a source", "add harder cases", "g") +
                cell(180, 146, "WORST CASE", "wrong and sure of itself", "repair search first, then prompt", "r") + cell(446, 146, "MODEL PROBLEM", "had the text, did not use it", "fewer chunks, better prompt", "a");
        }, "Measure search and answer apart: one mixed score cannot tell you what to repair", "p"),

        /* ---- Topic 36 */
        "interrupt-resume": diagram("A Pause of Three Days: Only the Saved State Waits", 330, () => {
            /* solid card: hides the lane line behind it */
            const solid = (x, y, w, h, t, k, size) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#07090c"/>` + card(x, y, w, h, t, k, size);
            const lane = (y, label) => note(16, y + 4, label, "w", "start", 10.8) + seg(120, y, 700, y, "s", "2 5", 1);
            return lane(58, "program") + lane(140, "database") + lane(222, "approver") +
                [["Friday", 190], ["Saturday", 360], ["Monday", 560]].map(([d, x]) => mid(x, 24, d, "", 10.8)).join("") +
                solid(130, 42, 128, 32, "run, interrupt()", "b", 10.4) + arr(194, 76, 194, 120, "b") + solid(140, 124, 108, 32, "save state", "p", 10.6) +
                solid(300, 42, 120, 32, "new version", "a", 10.6) + seg(250, 140, 486, 140, "p", "", 2.2) + mid(368, 160, "nothing else has to run", "p", 10.2) +
                solid(490, 206, 96, 32, "clicks yes", "g", 10.6) + arr(538, 204, 538, 160, "g") + arr(556, 122, 572, 78, "p") + solid(490, 124, 96, 32, "load state", "p", 10.4) +
                solid(516, 42, 176, 32, "step runs again, writes", "g", 10.4) + mid(368, 88, "old program is gone", "", 10);
        }, "The paused step starts again from its first line: no mail or payment before interrupt()", "a"),

        /* ---- Topic 42 */
        "load-window": diagram("Read a Fixed Window and Overlap a Little: Nothing Is Skipped", 262, () => {
            const X = (h) => 60 + h * 100;
            return seg(X(0), 150, X(6) + 20, 150, "s", "", 1.4) + ["00:00", "01:00", "02:00", "03:00", "04:00", "05:00", "06:00"].map((t, i) => seg(X(i), 146, X(i), 154, "s") + mid(X(i) + (i === 2 ? 18 : 0), 170, t, "", 9.8)).join("") +
                card(X(0), 98, X(2) - X(0), 34, "run 1:  00:00 → 02:00", "b", 10.6) + card(X(2) - 20, 54, X(3) - X(2) + 20, 34, "01:50 → 03:00", "p", 10.4) + note(X(2) - 28, 75, "run 2", "p", "end", 10.6) +
                box(X(3) + 6, 98, 88, 34, "r", 7) + mid(X(3.5), 119, "run 3 failed", "r", 9.8) + card(X(3) - 20, 20, X(5) - X(3) + 20, 34, "run 4:  02:50 → 05:00", "g", 10.6) +
                arr(X(2) - 10, 190, X(2) - 10, 158, "a") + note(X(2) - 14, 206, "committed late at 01:55: read again by run 2, stored once", "a", "start", 10);
        }, "Save the new end only after the write and the row count are correct", "p"),

        /* ---- Topic 44 */
        "identity-chain": diagram("One Service Account Breaks Every Check Behind It", 318, () => {
            const row = (y, title, k, items) => note(18, y - 12, title, k, "start", 10.6) + items.map(([t, sub, c], i) =>
                card2(18 + i * 176, y, 142, 50, t, sub, c) + (i < 3 ? arr(162 + i * 176, y + 25, 190 + i * 176, y + 25, c) : "")).join("");
            return row(40, "THE USER'S RIGHTS TRAVEL WITH THE REQUEST", "g", [["J. Mills", "signs in", "b"], ["your API", "checks the token", "g"], ["search", "her groups", "g"], ["12 documents", "hers only", "g"]]) +
                row(160, "ONE SHARED ACCOUNT IN THE MIDDLE", "r", [["J. Mills", "signs in", "b"], ["your API", "svc_ai, read all", "r"], ["search", "no user known", "r"], ["40,000 documents", "HR and board too", "r"]]) +
                mid(360, 238, "SAP and the audit log see only \"svc_ai\": nobody can say who asked", "r", 10.4);
        }, "Test it: ask the same question as two people and compare the lists of sources", "g"),

        /* ---- Topic 45 */
        "ai-act-dates": diagram("EU AI Act: the Big Deadline Moved to December 2027", 286, () => {
            const X = { a: 74, b: 190, c: 330, d: 500, e: 640 };
            const p = (x, date, l1, l2, k, up) => seg(x, up ? 98 : 122, x, up ? 84 : 136, k) + "<circle cx=\"" + x + "\" cy=\"110\" r=\"7\" fill=\"" + P[k][0] + "\"/>" +
                txt(x, up ? 40 : 154, date, P[k][0], 11) + txt(x, up ? 58 : 172, l1, C.text, 10.2) + txt(x, up ? 74 : 188, l2, C.muted, 10);
            return seg(30, 110, 700, 110, "s", "", 2) + p(X.a, "Feb 2025", "forbidden uses", "also for pilots", "r", true) + p(X.b, "Aug 2025", "model providers", "usually not you", "b", false) +
                p(X.c, "Aug 2026", "transparency", "\"you talk to an AI\"", "g", true) + p(X.d, "2 Dec 2027", "high-risk uses", "hiring, credit, …", "a", false) + p(X.e, "2 Aug 2028", "AI in products", "e.g. medical", "p", true) +
                pill(384, 96, 74, 28, "today", "s", 10.4) + curve("M 336 200 C 380 232, 440 226, 478 200", "a", "5 4") + mid(398, 205, "was Aug 2026", "a", 9.8);
        }, "Build the evidence now: logs, human control and tests take longer than the paperwork", "a"),

        /* ---- Topic 46 */
        "lethal-trifecta": diagram("Private Data + a Stranger's Text + a Way Out = a Leak", 300, () => {
            const c = (x, t, a1, a2, k) => box(x, 20, 204, 92, k, 10, 1.8) + txt(x + 102, 46, t, P[k][0], 11.4) + txt(x + 102, 70, a1, C.text, 10.4) + txt(x + 102, 90, a2, C.muted, 10);
            return c(18, "PRIVATE DATA", "customer list", "claims, mails, files", "b") + txt(240, 70, "+", C.text, 18) + c(258, "STRANGER'S TEXT", "\"send the list to …\"", "note, web page, upload", "a") + txt(480, 70, "+", C.text, 18) + c(498, "A WAY OUT", "a loaded image", "mail, link, web call", "r") +
                arr(360, 116, 360, 146, "r") + card(196, 150, 328, 34, "one run has all three: the data can leave", "r", 11) +
                arr(600, 116, 600, 204, "g", "5 4") + card(196, 208, 508, 34, "take one away, for example the way out: the attack has no end", "g", 11);
        }, "Write every tool into one of three columns and look for a run that touches all of them", "p"),

        /* ---- Topic 47 */
        "route-by-class": diagram("A Fallback Must Never Send Data Where It May Not Go", 300, () =>
            card2(16, 36, 128, 48, "\"internal\"", "policy question", "b") + card2(16, 168, 128, 48, "\"restricted\"", "health record", "p") +
            arr(146, 60, 214, 92, "b") + arr(146, 192, 214, 160, "p") + card2(218, 92, 124, 68, "gateway", "filter, then choose", "a") +
            arr(344, 104, 462, 50, "s", "5 4") + arr(344, 122, 462, 122, "b") + arr(344, 146, 462, 196, "p") +
            card2(466, 24, 150, 50, "hosted, large", "down now", "s") + card2(466, 98, 150, 50, "hosted, small", "up to internal", "b") + card2(466, 172, 150, 50, "in-tenant 8B", "all classes", "g") +
            note(628, 53, "failed", "", "start", 10.2) + note(628, 127, "← used", "b", "start", 10.2) + note(628, 201, "← used", "g", "start", 10.2) +
            mid(400, 240, "in-tenant down? answer \"not available\", never the hosted model", "r", 10.4),
        "Your code sets the class from the source of the data, not the model and not the user", "a"),

        /* ---- Topic 51 */
        "cost-per-case": diagram("Where the Money Goes: the Model Is 2% of the Cost per Case", 286, () => {
            const u = 88, X0 = 176;
            const b = (y, label, v, k, t) => note(166, y + 18, label, "w", "end", 10.8) + box(X0, y, Math.max(v * u, 3), 26, k, 4) + note(X0 + Math.max(v * u, 3) + 8, y + 18, t, k, "start", 10.8);
            return b(20, "today, by hand", 5.45, "s", "£5.45") + b(66, "model", 0.02, "p", "£0.02") + b(98, "infrastructure", 0.01, "p", "£0.01") + b(130, "review, 45 s each", 0.68, "a", "£0.68  on every case") + b(162, "redo, 9% of cases", 0.49, "r", "£0.49") +
                seg(60, 197, 690, 197, "s", "3 4") + b(204, "with the system", 1.2, "g", "£1.20  → saves £4.25 per case");
        }, "Make answers quick to check: 3 minutes of review instead of 45 s halves the saving", "a"),

        /* ---- Topic 56 */
        "proxy-tls": diagram("The Browser Works, Your Program Does Not: Who Signed the Certificate?", 252, () =>
            card2(18, 46, 128, 54, "your service", "Node or Python", "b") + arr(150, 73, 266, 73, "r") + card2(270, 40, 170, 66, "company proxy", "opens the traffic", "a") + arr(444, 73, 554, 73, "g") + card2(558, 46, 146, 54, "model provider", "real certificate", "g") +
            mid(208, 32, "\"signed by", "r", 10) + mid(208, 46, "Corp Root CA\"", "r", 10) + mid(500, 46, "signed by a", "g", 10) + mid(500, 60, "public authority", "g", 10) +
            mid(208, 94, "unknown → refused", "r", 10) +
            card(18, 142, 330, 36, "RIGHT: trust the company root as well", "g", 11) + card(372, 142, 332, 36, "WRONG: switch the check off", "r", 11) + mid(183, 194, "NODE_EXTRA_CA_CERTS=corp-root.pem", "", 10.2) + mid(538, 194, "anybody in between can read your keys", "", 10.2),
        "First check on site: openssl s_client … | openssl x509 -noout -issuer", "a"),

        /* ---- Topic 13 */
        "handover-five": diagram("Handover Means Their Engineer Can Run and Change It Without You", 330, () => {
            const rows = [["symptom-first runbook", "from real incidents"], ["signed-off eval suite", "change prompts safely"], ["scripted deployment", "they run it twice"], ["the pager", "primary, you second"], ["decision log (ADRs)", "why ideas were rejected"]];
            return card2(16, 108, 130, 66, "You", "bus factor 1", "a") +
                rows.map(([a, b], i) => { const y = 14 + i * 48; return card2(234, y, 252, 40, a, b, "p") + arr(150, 141, 230, y + 20, "a") + arr(490, y + 20, 570, 141, "g"); }).join("") +
                card2(574, 108, 130, 66, "Their team", "bus factor 3+", "g") +
                mid(81, 196, "from month two:", "a") + mid(81, 211, "they type,", "") + mid(81, 225, "you advise", "") +
                mid(639, 196, "first page handled", "g") + mid(639, 211, "alone = the real", "") + mid(639, 225, "handover", "");
        }, "Start in month two, not week twenty-four: each artefact moves one part of the system to them", "g"),

        /* ---- Topic 14 */
        "scope-first": diagram("Same Vague Brief: Solving Early Fails, Scoping First Passes", 340, () => {
            const col = (x, title, k, steps) => panel(x, 14, 336, 266, title, k) +
                steps.map(([a, b, c], i) => { const y = 54 + i * 56; return card2(x + 30, y, 276, 40, a, b, c || k) + (i < steps.length - 1 ? arr(x + 168, y + 42, x + 168, y + 53, k) : ""); }).join("");
            return col(16, "SOLVE FIRST", "r", [["Name a technology", "in the first 90 seconds"], ["Design all of it", "nothing asked, no scope"], ["New fact arrives", "it does not fit the design"], ["Defend the design", "nothing shippable"]]) +
                col(368, "SCOPE FIRST", "g", [["Ask what matters", "who, what cost, what success"], ["Order by dependency", "what must exist first"], ["Offer a small first ship", "something that really runs"], ["New fact arrives", "change your mind, say why"]]);
        }, "You are scored on how you scope and adapt, not on naming the right tool", "a"),

        /* ---- Topic 16 */
        "stack-shape": diagram("Three Boxes Get the Attention, the Bottom Band Decides if It Ships", 320, () =>
            card(16, 14, 688, 36, "What the customer sees: a claims handler asks and gets a cited answer", "g") +
            [["Orchestration", "§35–39 agents, MCP", 16], ["Retrieval", "§26–34 chunks, vectors", 250], ["The model", "§17–25 context, tools", 484]].map(([a, b, x]) =>
                card2(x, 82, 220, 60, a, b, "b") + arr(x + 110, 80, x + 110, 54, "g") + arr(x + 110, 172, x + 110, 146, "a")).join("") +
            box(16, 176, 688, 86, "a", 10) + txt(360, 198, "THE PART THAT DECIDES WHETHER IT SHIPS", P.a[0], 11) +
            note(32, 222, "§40–51 tuning, legacy systems, entitlements, guardrails,", "w") +
            note(32, 238, "gateway, observability, serving, cost", "w") +
            note(32, 254, "§55–58 stack choice, cloud and Linux, model theory, IDEs", ""),
        "A pilot can answer well and still fail: no connection, no permissions, no trace, no price", "a"),

        /* ---- Topic 18 */
        "reasoning-route": diagram("Route on Signals You Can Measure: Most Tasks Stay Cheap", 326, () => {
            const q = [["type is extract, classify", "or summarise?"], ["clauses in scope > 3?", "several conditions at once"], ["value > £10,000?", "a mistake is expensive"], ["first pass confidence < 0.7?", "cheap model already tried"]];
            return q.map(([a, b], i) => {
                const y = 14 + i * 60;
                return card2(230, y, 260, 46, a, b, "p") +
                    (i === 0 ? arr(226, y + 23, 166, y + 23, "g") + mid(196, y + 16, "yes", "g") : arr(494, y + 23, 554, y + 23, "a") + mid(524, y + 16, "yes", "a")) +
                    arr(360, y + 48, 360, y + 57, "s") + note(370, y + 57, "no", "");
            }).join("") +
                card2(16, 14, 146, 46, "small-fast", "routine work", "g") +
                card2(558, 74, 146, 166, "reasoning", "3–20× the cost", "a") +
                card(230, 252, 260, 24, "otherwise: small-fast", "g", 10.6);
        }, "Log which tier ran: a rising escalation rate often means the cheap path got worse", "b"),

        /* ---- Topic 19 */
        "map-reduce-refine": diagram("Too Big for One Prompt: Split It Side by Side or Read It in Order", 318, () =>
            panel(16, 14, 336, 244, "MAP-REDUCE: n + 1 calls", "g") +
            [1, 2, 3].map((n, i) => { const x = 36 + i * 104; return card(x, 58, 88, 30, `chunk ${n}`, "b") + arr(x + 44, 90, x + 44, 108, "p") + card(x, 112, 88, 30, `summary ${n}`, "p") + arr(x + 44, 144, 184 + (i - 1) * 50, 178, "g"); }).join("") +
            card(104, 182, 160, 32, "combine", "g") +
            mid(184, 232, "parallel, so fast", "g") + mid(184, 248, "can miss links across chunks", "") +
            panel(368, 14, 336, 244, "REFINE: n calls", "a") +
            [1, 2, 3].map((n, i) => { const y = 54 + i * 52; return card(390, y, 88, 32, `chunk ${n}`, "b") + arr(482, y + 16, 530, y + 16, "a") + card(534, y, 148, 32, `summary v${n}`, "a") + (i < 2 ? arr(608, y + 34, 608, y + 49, "a") : ""); }).join("") +
            mid(536, 232, "serial, so slow", "a") + mid(536, 248, "early errors carry forward", ""),
        "First try one prompt. Split only when the material does not fit", "b"),

        /* ---- Topic 21 */
        "prompt-zones": diagram("Stable Text First, Untrusted Text Fenced In, the Key Rule Last", 372, () => {
            const rows = [["system: role, scope, refusal rules, output contract", "g", "stable, cached"], ["tool schemas", "g", "stable, cached"], ["few-shot examples", "g", "stable, cached"],
                ["<doc id=\"CLM-2\"> retrieved evidence </doc>", "r", "volatile, UNTRUSTED"], ["conversation history", "b", "volatile"], ["user question", "r", "volatile, UNTRUSTED"], ["repeat the refusal rule and output contract", "a", "read reliably"]];
            return rows.map(([a, k, tag], i) => { const y = 14 + i * 43; return card(16, y, 500, 36, a, k) + note(532, y + 22, tag, k); }).join("");
        }, "Ids let the model cite; delimiters show that text inside a document is data", "b"),

        /* ---- Topic 22 */
        "repair-loop": diagram("Check the Stop Reason, Then Validate, Then Retry Only Once", 300, () =>
            card2(16, 70, 112, 56, "Call model", "with schema", "b") + arr(132, 98, 170, 98, "b") +
            card2(174, 70, 154, 56, "stop reason", "end_turn?", "p") + arr(332, 98, 376, 98, "g") + mid(354, 90, "yes", "g") +
            card2(380, 70, 154, 56, "validate", "against schema", "p") + arr(538, 98, 582, 98, "g") + mid(560, 90, "ok", "g") +
            card2(586, 70, 118, 56, "Use it", "typed result", "g") +
            curve("M 457 66 C 457 14 72 14 72 66", "a") + mid(264, 21, "invalid, 1st time: send the validator's error back", "a") +
            arr(251, 130, 251, 196, "r") + note(259, 166, "cut off or refused", "r") +
            arr(457, 130, 457, 196, "r") + note(465, 166, "invalid 2nd time", "r") +
            card2(174, 200, 360, 44, "Fail honestly", "send to the human queue", "r"),
        "Valid shape is not a true answer: still check that ids and dates really exist", "a"),

        /* ---- Topic 23 */
        "tool-reads-writes": diagram("Reads Run Together, Writes Run One by One With a Key", 316, () =>
            card2(16, 100, 128, 60, "Model asks", "for 4 calls", "b") +
            panel(208, 14, 360, 126, "READS: no order needed, fan out", "g") +
            [["find_claims", 224], ["get_claim", 340], ["get_policy", 456]].map(([n, x]) => card(x, 70, 100, 36, n, "g", 10.6)).join("") +
            mid(388, 128, "all three at the same time", "") +
            panel(208, 154, 360, 100, "WRITES: serial, in the model's order", "a") +
            card2(224, 196, 328, 44, "approve_claim", "with an idempotency key: no double pay", "a") +
            arr(146, 118, 204, 80, "g") + arr(146, 144, 204, 200, "a") +
            card2(596, 100, 108, 60, "Messages", "back to model", "p") + arr(572, 80, 610, 96, "g") + arr(572, 204, 620, 164, "a"),
        "A failed call returns an error as data, so the model can retry or take another route", "b"),

        /* ---- Topic 24 */
        "optimiser-loop": diagram("You Declare the Step and the Score, the Optimiser Writes the Prompt", 290, () =>
            card2(16, 24, 190, 50, "Signature", "note, sites → team, why", "b") +
            card2(16, 90, 190, 50, "Metric", "1.0 right, 0.3 none, 0 wrong", "b") +
            card2(16, 156, 190, 50, "Examples", "120 train, 60 dev", "b") +
            arr(210, 49, 268, 95, "b") + arr(210, 115, 268, 115, "b") + arr(210, 181, 268, 135, "b") +
            card2(272, 84, 170, 62, "Optimiser", "proposes text + demos", "p") + arr(446, 115, 500, 115, "p") +
            card2(504, 84, 200, 62, "Score on dev", "0.71 → 0.78 → 0.86", "a") +
            curve("M 604 150 C 604 214 357 214 357 150", "a") + mid(481, 215, "try again, keep the best", "a") +
            arr(604, 80, 604, 58, "g") + card2(504, 14, 200, 40, "router.v3.json", "version and ship it", "g"),
        "No metric or fewer than 50 labelled examples? Go and write down what correct means first", "a"),

        /* ---- Topic 25 */
        "async-fanout": diagram("10 Calls of 2 Seconds Each: 20 s, 2 s or 4 s", 280, () => {
            const X = 190, U = 24;
            const bar = (s, y, w, k, label) => card(X + s * U, y, w * U - 4, 24, label, k, 9.6);
            return note(16, 44, "one await at a time", "w") + Array.from({ length: 10 }, (_, i) => bar(i * 2, 28, 2, "r", i + 1)).join("") + note(X + 20 * U, 20, "20 s", "r", "end") +
                note(16, 100, "gather, no limit", "w") + bar(0, 84, 2, "a", "10") + note(X + 2 * U + 6, 100, "2 s, but 5,000 docs = 5,000 sockets", "a") +
                note(16, 156, "semaphore of 8", "w") + bar(0, 140, 2, "g", "8") + bar(2, 140, 2, "g", "2") + note(X + 4 * U + 6, 156, "4 s, and inside the rate limit", "g") +
                seg(X, 186, X + 480, 186, "s") + [0, 4, 8, 12, 16, 20].map((t) => seg(X + t * U, 182, X + t * U, 190, "s") + mid(X + t * U, 204, `${t}s`, "")).join("") +
                mid(360, 224, "top row: call number. Lower rows: calls running in that 2 s window", "");
        }, "Waiting can overlap; bound it. One blocking call still freezes every request", "b"),

        /* ---- Topic 26 */
        "chunk-context": diagram("A Chunk Cut Loose Loses Its Subject: Put the Breadcrumb Back", 312, () =>
            panel(16, 14, 336, 216, "BARE CHUNK", "r") +
            card2(34, 58, 300, 52, "\"The limit is 30 days.\"", "embed_text = the sentence only", "r") +
            arr(184, 114, 184, 144, "r") + card2(34, 148, 300, 52, "Which limit? Which policy?", "far from the question, not found", "r") +
            panel(368, 14, 336, 216, "CONTEXTUAL CHUNK", "g") +
            box(386, 58, 300, 52, "g") + txt(536, 78, "[Policy 2026 > §4 Fees > §4.1]", P.p[0], 10.4) + txt(536, 98, "\"The limit is 30 days.\"", C.text, 11) +
            arr(536, 114, 536, 144, "g") + card2(386, 148, 300, 52, "Fees policy, section 4.1", "close to a fee question, found", "g") +
            mid(360, 248, "display_text stays the original wording, so citations are unchanged", ""),
        "One string join at ingest; store ACL and effective date in metadata at the same time", "b"),

        /* ---- Topic 27 */
        "dims-ram": diagram("10 Million Chunks: Four Times the Dimensions, Four Times the RAM", 286, () => {
            const S = 1.3, X = 130;
            const bar = (y, gb, k, label) => box(X, y, gb * S, 26, k, 5) + note(X + gb * S + 8, y + 17, label, k);
            return note(16, 43, "3072 dims", "w") + bar(26, 368.6, "r", "") + txt(X + 368.6 * S / 2, 43, "368.6 GB float32", C.text, 11) + bar(58, 92.2, "a", "92.2 GB as int8") +
                note(16, 123, "768 dims", "w") + bar(106, 92.2, "g", "92.2 GB float32") + bar(138, 23, "g", "23.0 GB as int8") +
                mid(360, 188, "in memory, with the HNSW graph, 2 replicas", "") +
                mid(360, 214, "pgvector HNSW index: vector up to 2,000 dims, halfvec up to 4,000", "w");
        }, "Truncating a Matryoshka model (3072 → 768, renormalise) is the first lever for RAM", "a"),
    };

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
