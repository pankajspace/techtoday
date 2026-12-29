/* ==========================================================================
   Software Architecture Course - whiteboard SVG diagrams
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

    /* ==== Diagrams: "key": diagram(title, height, draw, takeaway, colour) */
    const DIAGRAMS = {
        /* ---- Topic 1: what architecture is */
        "decision-undo-scale": diagram("The More It Costs to Undo, the More Architectural the Decision", 316, () => {
            const steps = [
                ["rename a method", "minutes", "1 class", "b"],
                ["pick a sort order", "minutes", "1 class", "b"],
                ["add a cache", "days", "1 module", "a"],
                ["split one service", "weeks", "2 teams", "p"],
                ["change data owner", "months", "many teams", "p"],
            ];
            return note(30, 66, "Ask of every decision:") +
                note(30, 84, "who is affected?", "w") + note(30, 100, "what does undoing it cost?", "w") +
                steps.map(([label, cost, scope, k], i) => {
                    const x = 30 + i * 134, y = 176 - i * 28;
                    return card2(x, y, 124, 44, label, cost, k) + mid(x + 62, y + 60, scope, k, 9.6);
                }).join("") +
                arr(30, 246, 688, 246, "s") +
                note(30, 262, "design: decide fast", "b", "start", 10) +
                note(690, 262, "architecture: compare, write it down", "p", "end", 10);
        }, "Cheap to undo: decide fast. Expensive to undo: compare options and write down why.", "p"),

        /* ---- Topic 2: trade-offs */
        "topic-vs-queues-tradeoff": diagram("Topic or Queues for \"Order Placed\" — Each Gain Is Paid For With a Loss", 320, () => {
            const rowsY = [92, 133, 174];
            const names = ["Billing", "Email", "Fraud (new)"];
            const left = panel(18, 50, 336, 210, "TOPIC (PUBLISH / SUBSCRIBE)", "b") +
                card(30, 128, 78, 40, "Orders", "b") + arr(108, 148, 134, 148, "b") +
                pill(138, 131, 82, 34, "topic", "p") +
                names.map((n, i) => arr(220, 148, 248, rowsY[i] + 15, i === 2 ? "a" : "b", i === 2 ? "5 4" : "") +
                    card(252, rowsY[i], 90, 30, n, i === 2 ? "a" : "b", 10.4)).join("") +
                note(30, 228, "+ add Fraud: producer unchanged", "g") +
                note(30, 246, "- all three see every field", "r");
            const right = panel(366, 50, 336, 210, "QUEUES (POINT TO POINT)", "b") +
                card(378, 128, 78, 40, "Orders", "a") +
                names.map((n, i) => arr(456, 148, 482, rowsY[i] + 15, i === 2 ? "a" : "b", i === 2 ? "5 4" : "") +
                    pill(486, rowsY[i], 62, 30, "queue", i === 2 ? "a" : "p", 10) +
                    arr(548, rowsY[i] + 15, 596, rowsY[i] + 15, i === 2 ? "a" : "b", i === 2 ? "5 4" : "") +
                    card(600, rowsY[i], 90, 30, n, i === 2 ? "a" : "b", 10.4)).join("") +
                note(378, 228, "- add Fraud: change the producer", "r") +
                note(378, 246, "+ each gets only its own data", "g");
            return left + right;
        }, "Adding consumers often: topic. Sensitive data and few consumers: queues.", "a"),

        "same-options-two-winners": diagram("The Same Two Options Win in Different Contexts", 276, () => {
            const side = (x, title, weights, rows) =>
                panel(x, 50, 336, 166, title, "b") +
                mid(x + 168, 98, weights, "p", 10) +
                rows.map(([sum, total, win], i) => {
                    const y = 122 + i * 46, w = Math.round(total * 4.8);
                    return note(x + 16, y, sum, win ? "g" : "", "start", 10) +
                        box(x + 16, y + 7, w, 20, win ? "g" : "s", 5) +
                        txt(x + 16 + w / 2, y + 21, total, win ? C.text : C.muted, 10.6) +
                        (win ? note(x + 26 + w, y + 21, "<- wins", "g", "start", 10) : "");
                }).join("");
            return side(18, "MARKETING EVENTS", "weights: extend x5, privacy x1, monitor x1", [
                ["topic   5x5 + 1x1 + 1x2", 28, true],
                ["queues  5x2 + 1x5 + 1x4", 19, false],
            ]) + side(366, "MEDICAL RECORDS", "weights: extend x1, privacy x5, monitor x3", [
                ["topic   1x5 + 5x1 + 3x2", 16, false],
                ["queues  1x2 + 5x5 + 3x4", 39, true],
            ]);
        }, "There is no best option, only the best fit: change the weights and the winner changes.", "g"),

        /* ---- Topic 3: drivers */
        "sentence-to-drivers": diagram("One Briefing Sorts Into a Goal, Constraints and Characteristics", 342, () => {
            const heard = [
                ["we sell concert tickets", "b"], ["we are four people", "b"], ["card company audits us", "b"],
                ["open 10:00, gone by 10:05", "b"], ["\"a modern stack\"", "s"], ["\"maybe global one day\"", "s"],
            ];
            const bucket = (y, title, k, pills) => {
                let x = 420;
                return box(292, y, 410, 46, k, 9) + note(304, y + 27, title, k, "start", 10.2) +
                    pills.map(([label, w]) => {
                        const s = pill(x, y + 9, w, 28, label, k, 10.2);
                        x += w + 8;
                        return s;
                    }).join("");
            };
            const link = (i, y, k) => arr(240, 67 + i * 40, 288, y, k);
            return note(24, 44, "heard in the meeting", "", "start", 9.6) + note(292, 44, "what shapes the structure", "", "start", 9.6) +
                heard.map(([label, k], i) => pill(24, 52 + i * 40, 212, 30, label, k, 10.2)).join("") +
                bucket(52, "GOAL", "a", [["sell out, no public disaster", 196]]) +
                bucket(110, "CONSTRAINTS", "p", [["4 people", 74], ["card-industry rules", 140]]) +
                bucket(168, "CHARACTERISTICS", "g", [["elasticity", 86], ["consistency", 92], ["security", 74]]) +
                bucket(226, "NOT A DRIVER", "s", [["modern stack", 100], ["maybe global", 100]]) +
                link(0, 73, "a") + link(1, 128, "p") + link(2, 138, "p") + link(2, 186, "g") + link(3, 194, "g") +
                link(4, 244, "s") + link(5, 254, "s");
        }, "Drivers shape the structure: 1 goal, 2 constraints, 3 characteristics. Wishes stay out.", "g"),

        /* ---- Topic 4: quality attribute scenarios */
        "scenario-six-parts": diagram("A Quality Scenario Has Six Parts and Ends in a Number", 300, () =>
            pill(24, 58, 258, 28, "\"must be highly available\"", "s") +
            note(24, 106, "no number: cannot be tested", "r") +
            card2(24, 140, 120, 56, "a server", "1 source", "b") + arr(144, 168, 168, 168, "a") +
            card2(172, 140, 112, 56, "crashes", "2 stimulus", "a") + arr(284, 168, 306, 168, "a") +
            panel(310, 96, 170, 140, "3 ENVIRONMENT", "s") +
            card2(325, 142, 140, 52, "checkout", "4 artifact", "b") +
            mid(395, 220, "at peak load", "w", 10.4) +
            arr(480, 150, 508, 122, "p") +
            card2(512, 84, 184, 48, "keeps accepting orders", "5 response", "p") +
            arr(604, 132, 604, 164, "g") +
            box(512, 168, 184, 68, "g", 9, 1.8) +
            txt(604, 189, "< 0.1% failed requests", C.text, 11) + txt(604, 206, "recovered in 30 s", C.text, 11) +
            txt(604, 224, "6 measure", P.g[0], 9.4),
        "Source, stimulus, environment, artifact, response, measure: always a number with a unit.", "g"),

        /* ---- Topic 5: coupling, cohesion, connascence */
        "coupling-in-and-out": diagram("Ca Counts Who Depends on You, Ce Counts Whom You Depend On", 300, () =>
            mid(105, 64, "afferent: arrows coming in", "a", 10) + mid(620, 86, "efferent: arrows going out", "p", 10) +
            ["orders", "reports", "support"].map((n, i) =>
                card(40, 76 + i * 48, 130, 34, n, "b") + arr(170, 93 + i * 48, 296, 133 + i * 8, "a")).join("") +
            card2(300, 113, 130, 56, "billing", "Ca = 3, Ce = 2", "g") +
            ["tax rules", "payment vendor"].map((n, i) =>
                arr(430, 135 + i * 12, 546, 115 + i * 60, "p") + card(550, 98 + i * 60, 140, 34, n, "b")).join("") +
            mid(105, 226, "3 modules depend on billing:", "a") + mid(105, 241, "keep billing stable", "a") +
            mid(620, 226, "billing depends on 2:", "p") + mid(620, 241, "either can break it", "p"),
        "High Ca: change with care, many will notice. High Ce: many others can break you.", "a"),

        "connascence-ladder": diagram("Connascence — From Weak (Name) to Strong (Timing and Values)", 322, () => {
            const kinds = [
                ["name", "both say calculate_tax: a rename tool fixes it", "g"],
                ["type", "an amount is an integer in cents", "g"],
                ["meaning", "status = 3 means shipped: use a named constant", "a"],
                ["position", "order of arguments matters: use named fields", "a"],
                ["algorithm", "same password hash twice: move it to one place", "r"],
                ["timing, values", "must happen in order, or change together", "r"],
            ];
            return kinds.map(([kind, example, k], i) => {
                const y = 54 + i * 36, w = 118 + i * 30;
                return card(24, y, w, 28, kind, k, 11) + note(36 + w, y + 18, example, "", "start", 10);
            }).join("") +
                note(690, 72, "weakest", "g", "end", 10) + arr(668, 84, 668, 250, "s") + note(690, 268, "strongest", "r", "end", 10);
        }, "Make it weaker, keep strong kinds close together, and keep the number of places small.", "p"),

        /* ---- Topic 6: components and partitioning */
        "technical-vs-domain-cut": diagram("Add Gift Cards — Three Layers Change, or Mostly One Module", 322, () => {
            const left = panel(18, 50, 336, 212, "TECHNICAL CUT: BY KIND OF CODE", "b") +
                ["web pages", "business logic", "data access"].map((n, i) =>
                    card(36, 92 + i * 44, 240, 34, n, "a") + note(288, 113 + i * 44, "<- edit", "a", "start", 10)).join("") +
                mid(186, 246, "gift cards: all 3 layers change", "a");
            const right = panel(366, 50, 336, 212, "DOMAIN CUT: BY BUSINESS AREA", "b") +
                ["orders", "stock", "billing"].map((n, i) => {
                    const x = 382 + i * 104, k = i === 2 ? "a" : "s";
                    return box(x, 92, 96, 122, k) + txt(x + 48, 113, n, k === "s" ? C.muted : C.text, 11.5) +
                        ["page", "logic", "data"].map((part, j) => mid(x + 48, 142 + j * 24, part, k === "s" ? "" : "a", 10)).join("");
                }).join("") +
                mid(534, 246, "gift cards: mostly billing", "g");
            return left + right;
        }, "Cut along the kind of change you get most. For most systems that is business change.", "g"),

        /* ---- Topic 7: dependency direction */
        "swap-database-two-directions": diagram("Replace the Database — Edit the Rules, or Only Write a New Adapter", 304, () => {
            const left = panel(18, 50, 336, 196, "LAYERED: ARROWS POINT DOWN THE STACK", "b") +
                card(32, 108, 76, 44, "web", "b") + arr(108, 130, 132, 130, "s") +
                card(136, 108, 86, 44, "rules", "r") + arr(222, 130, 246, 130, "r") +
                card(250, 108, 92, 44, "database", "a") +
                mid(179, 172, "rules know the DB", "r", 10) + mid(296, 172, "replaced", "a", 10) +
                mid(186, 228, "new database: edit the rules", "r");
            const right = panel(366, 50, 336, 196, "PORTS AND ADAPTERS: ARROWS POINT IN", "b") +
                card(378, 108, 60, 44, "web", "b") + arr(438, 130, 462, 130, "s") +
                card2(466, 104, 104, 52, "rules", "port: get_rate", "g") +
                arr(594, 130, 574, 130, "a") + card(598, 108, 92, 44, "DB adapter", "a", 10.6) +
                mid(518, 176, "rules know nobody", "g", 10) + mid(644, 176, "replaced", "a", 10) +
                mid(534, 228, "new database: write a new adapter", "g");
            return left + right;
        }, "Point dependencies at the business rules, and technology at the edge becomes replaceable.", "g"),

        /* ---- Topic 8: bounded contexts */
        "product-three-meanings": diagram("One Word, Three Models — Only the Product ID Is Shared", 312, () => {
            const ctx = (x, title, fields) =>
                panel(x, 50, 216, 150, title, "b") +
                fields.map((fld, i) => pill(x + 14, 96 + (3 - fields.length) * 15 + i * 30, 188, 24, fld, "b", 10.4)).join("");
            return ctx(18, "PRODUCT IN CATALOG", ["name", "photos", "description"]) +
                ctx(252, "PRODUCT IN WAREHOUSE", ["weight", "shelf", "quantity"]) +
                ctx(486, "PRODUCT IN ACCOUNTING", ["tax class", "purchase cost"]) +
                card(290, 224, 140, 32, "product ID 42", "g") +
                arr(126, 204, 286, 236, "g") + arr(360, 204, 360, 220, "g") + arr(594, 204, 434, 236, "g") +
                note(24, 250, "no shared Product class", "", "start", 10) + note(696, 250, "each model stays small", "", "end", 10);
        }, "Each context keeps its own small model of the word. Only the ID connects them.", "g"),

        "shop-context-map": diagram("A Context Map Shows Who Adapts to Whom", 322, () =>
            note(40, 50, "our contexts", "", "start", 9.6) + note(690, 50, "the other side", "", "end", 9.6) +
            card(40, 62, 120, 38, "Catalog", "b") + arr(164, 81, 536, 81, "g") +
            mid(350, 73, "published language: ProductChanged", "g", 10) +
            card(540, 62, 150, 38, "Search", "b") +
            card(40, 112, 120, 90, "Ordering", "b") +
            arr(164, 131, 536, 131, "b") + mid(350, 123, "customer / supplier: plans are agreed", "b", 10) +
            card(540, 114, 150, 34, "Billing", "b") +
            arr(164, 183, 536, 183, "s") + mid(350, 175, "conformist: we accept their model", "", 10) +
            card2(540, 164, 150, 38, "Card provider", "external", "s") +
            card(40, 222, 120, 38, "Shipping", "b") + arr(164, 241, 276, 241, "p") +
            pill(280, 224, 180, 34, "anti-corruption layer", "p", 10.4) + arr(460, 241, 536, 241, "p") +
            card2(540, 222, 150, 38, "Parcel partner", "external", "s"),
        "Every arrow names a relationship: shared format, agreed, accepted as is, or translated.", "b"),

        /* ---- Topic 9: layered */
        "closed-and-open-layers": diagram("Closed Layers Must Not Be Skipped, an Open Layer May Be", 332, () => {
            const layers = [
                ["Presentation", "closed", "b"], ["Business logic", "closed", "b"], ["Shared services", "OPEN", "p"],
                ["Persistence", "closed", "b"], ["Database", "", "s"],
            ];
            return layers.map(([name, tag, k], i) =>
                card(200, 56 + i * 44, 320, 34, name, k) + note(508, 77 + i * 44, tag, k === "p" ? "p" : "", "end", 9.6)).join("") +
                curve("M 196 68 C 172 68, 172 110, 195 110", "g") +
                curve("M 196 124 C 136 124, 136 200, 195 200", "g") +
                curve("M 196 212 C 172 212, 172 249, 195 249", "g") +
                note(28, 150, "allowed:", "g", "start", 10) + note(28, 164, "go around the", "g", "start", 10) + note(28, 178, "open layer", "g", "start", 10) +
                curve("M 524 73 C 612 73, 612 205, 529 205", "r", "5 4") +
                note(600, 126, "not allowed:", "r", "start", 10) + note(600, 140, "skips a closed", "r", "start", 10) + note(600, 154, "layer", "r", "start", 10);
        }, "Every open layer adds coupling, so write down which layers are open and why.", "p"),

        /* ---- Topic 10: modular monolith */
        "module-call-vs-event": diagram("Two Ways for Modules to Talk — Direct Call or In-Process Event", 312, () => {
            const left = panel(18, 50, 336, 198, "DIRECT CALL", "b") +
                card(34, 125, 96, 44, "Orders", "b") + arr(130, 147, 196, 147, "a") + mid(164, 139, "calls", "a", 10) +
                card2(200, 121, 136, 52, "Billing", "public api", "b") +
                mid(186, 214, "simple and immediate", "g") + mid(186, 232, "Orders depends on Billing", "r");
            const right = panel(366, 50, 336, 198, "IN-PROCESS EVENT", "b") +
                card(380, 125, 70, 44, "Orders", "b") + arr(450, 147, 474, 147, "a") +
                pill(478, 133, 92, 28, "order placed", "a", 10) +
                ["Billing", "Stock", "Email"].map((n, i) =>
                    arr(570, 147, 594, 107 + i * 40, "a") + card(598, 92 + i * 40, 92, 30, n, "b", 10.6)).join("") +
                mid(534, 214, "Orders does not know who listens", "g") + mid(534, 232, "can share the same transaction", "g");
            return left + right;
        }, "Both stay inside one process: no network, and the same transaction is possible.", "b"),

        /* ---- Topic 13: C4 */
        "c4-two-zoom-levels": diagram("Zooming In Opens the One \"Shop\" Box Into Its Containers", 320, () => {
            const left = panel(18, 50, 226, 210, "LEVEL 1: CONTEXT", "s") +
                card2(80, 88, 102, 38, "Customer", "person", "s") +
                arr(131, 126, 131, 150, "b") + note(137, 142, "buys from", "b", "start", 9.6) +
                card2(80, 154, 102, 38, "Shop", "system", "a") +
                arr(131, 192, 131, 218, "b") + note(137, 209, "charges", "b", "start", 9.6) +
                card(80, 222, 102, 30, "Bank", "s");
            const right = panel(330, 50, 372, 210, "LEVEL 2: CONTAINERS INSIDE \"SHOP\"", "a") +
                card2(344, 110, 96, 48, "Web app", "React", "b") + arr(440, 134, 500, 134, "b") + mid(470, 126, "calls", "b", 9.6) +
                card2(504, 110, 76, 48, "API", "Node.js", "b") + arr(580, 134, 604, 134, "b") +
                card2(608, 110, 82, 48, "Database", "PostgreSQL", "b") + mid(628, 100, "reads, writes", "b", 9.6) +
                arr(542, 158, 542, 202, "b") + note(550, 184, "charges cards", "b", "start", 9.6) +
                card(491, 206, 102, 30, "Bank", "s") +
                mid(400, 196, "each box runs", "") + mid(400, 211, "on its own", "");
            return left + arr(244, 182, 326, 182, "a", "5 4") + mid(285, 172, "zoom in", "a") + right;
        }, "One level per picture: context is for everyone, containers for developers and operations.", "a"),

        /* ---- Topic 14: ADRs */
        "adr-status-lifecycle": diagram("An Accepted ADR Is Never Rewritten — a New One Replaces It", 304, () =>
            card2(24, 118, 128, 52, "proposed", "objections are cheap", "a") +
            arr(152, 144, 222, 144, "g") + mid(187, 136, "agreed", "g", 10) +
            card2(226, 118, 150, 52, "accepted", "ADR 7: use a queue", "g") +
            arr(376, 144, 498, 144, "p") + mid(437, 136, "mind changed", "p", 10) +
            card2(502, 118, 194, 52, "superseded by 31", "ADR 7 stays readable", "s") +
            card2(502, 52, 194, 46, "new ADR 31", "new context, new decision", "b") +
            arr(599, 98, 599, 114, "b") +
            arr(301, 170, 301, 202, "s") + note(309, 190, "no longer applies", "", "start", 10) +
            card(236, 206, 130, 32, "deprecated", "s") +
            note(24, 198, "Records are immutable:", "w") + note(24, 214, "only the status line", "") + note(24, 229, "is updated", ""),
        "Old records keep the history: why it was decided, and what made the team change its mind.", "p"),

        /* ---- Topic 15: workflow */
        "freshbox-workflow-loop": diagram("FreshBox Through the Loop — Each Step Feeds the Next", 336, () => {
            const step = (x, y, label, sub, k) => card2(x, y, 154, 54, label, sub, k);
            const top = [["1 understand", "8 devs, 4 months", "b"], ["2 drivers", "Thursday peak", "a"], ["3 borders", "4 contexts", "b"], ["4 options", "A, B, C", "p"]];
            const bottom = [["7 record, share", "ADRs, diagrams", "g"], ["6 test the risk", "load test, 1 day", "r"], ["5 compare", "B + queue", "g"]];
            return top.map((s, i) => step(24 + i * 173, 62, ...s) + (i < 3 ? arr(178 + i * 173, 89, 193 + i * 173, 89, "a") : "")).join("") +
                curve("M 620 116 C 620 150, 500 150, 466 182", "a") +
                bottom.map((s, i) => step(43 + i * 173, 186, ...s)).join("") +
                arr(389, 213, 374, 213, "a") + arr(216, 213, 201, 213, "a") +
                curve("M 100 186 C 70 160, 70 145, 92 120", "s", "5 4") +
                note(112, 148, "learned something new: go round again", "", "start", 10) +
                mid(360, 266, "about 40 orders/s at the peak: can one database take it?", "r");
        }, "A first pass takes days: pick drivers, compare options, attack the biggest risk, record.", "a"),

        /* ---- Topic 17: architecture quantum */
        "quantum-count-three-wirings": diagram("Same Four Services, Different Wiring, Different Quanta", 316, () => {
            const xs = [18, 250, 482];
            const svc = (px) => ["A", "B", "C", "D"].map((n, i) => card(px + 12 + i * 50, 98, 42, 30, n, "b")).join("");
            const shared = panel(xs[0], 50, 220, 204, "SHARED DATABASE", "r") + svc(xs[0]) +
                [0, 1, 2, 3].map((i) => arr(xs[0] + 33 + i * 50, 128, xs[0] + 80 + i * 20, 172, "r")).join("") +
                card(xs[0] + 55, 176, 110, 32, "one database", "r", 10.6) +
                mid(xs[0] + 110, 238, "1 quantum", "r", 12);
            const own = (px) => [0, 1, 2, 3].map((i) =>
                seg(px + 33 + i * 50, 128, px + 33 + i * 50, 148, "s") + card(px + 16 + i * 50, 148, 34, 24, "db", "s", 9.6)).join("");
            const sync = panel(xs[1], 50, 220, 204, "OWN DB, SYNC CALLS", "a") + svc(xs[1]) + own(xs[1]) +
                curve(`M ${xs[1] + 33} 98 C ${xs[1] + 50} 82, ${xs[1] + 66} 82, ${xs[1] + 81} 94`, "a") +
                curve(`M ${xs[1] + 87} 98 C ${xs[1] + 100} 82, ${xs[1] + 116} 82, ${xs[1] + 131} 94`, "a") +
                curve(`M ${xs[1] + 137} 98 C ${xs[1] + 150} 82, ${xs[1] + 166} 82, ${xs[1] + 181} 94`, "a") +
                mid(xs[1] + 110, 198, "each waits for the next", "a") +
                mid(xs[1] + 110, 222, "4 when deployed", "w", 11) + mid(xs[1] + 110, 240, "1 while a request runs", "a", 11);
            const async_ = panel(xs[2], 50, 220, 204, "OWN DB, ASYNC EVENTS", "g") + svc(xs[2]) + own(xs[2]) +
                [0, 1, 2, 3].map((i) => seg(xs[2] + 52 + i * 50, 128, xs[2] + 52 + i * 50, 186, "g", "4 3")).join("") +
                card(xs[2] + 20, 186, 180, 24, "events (broker)", "g", 10) +
                mid(xs[2] + 110, 238, "4 quanta", "g", 12);
            return shared + sync + async_;
        }, "Anything shared or waited for joins services into one quantum with one set of qualities.", "a"),

        /* ---- Topic 18: structure metrics */
        "main-sequence-plot": diagram("Distance From the Line A + I = 1 Shows Which Modules to Look At", 360, () => {
            const X = (i) => 90 + i * 360, Y = (a) => 270 - a * 210;
            const dot = (i, a, k) => `<circle cx="${X(i)}" cy="${Y(a)}" r="7" fill="${P[k][0]}"/>`;
            return seg(X(0), Y(0), X(1), Y(0), "s") + seg(X(0), Y(0), X(0), Y(1), "s") +
                seg(X(0), Y(1), X(1), Y(0), "g", "6 4") +
                note(X(0) - 8, Y(1) + 4, "1", "", "end") + note(X(0) - 8, Y(0) + 4, "0", "", "end") + note(X(1), Y(0) + 17, "1", "", "middle") +
                note(34, Y(0.5) + 4, "A", "w", "start", 12) + mid(X(0.5), Y(0) + 18, "I = instability", "w") +
                mid(X(0.5) + 18, Y(0.5) - 24, "A + I = 1", "g") +
                dot(0, 0, "r") + note(X(0) + 12, Y(0) - 26, "zone of pain", "r") + note(X(0) + 12, Y(0) - 11, "tax rules: D = 1", "r") +
                dot(1, 1, "r") + note(X(1) - 12, Y(1) - 2, "zone of uselessness", "r", "end") + note(X(1) - 12, Y(1) + 13, "unused: D = 1", "r", "end") +
                dot(0.4, 0.5, "a") + note(X(0.4) - 10, Y(0.5) + 16, "billing: D = 0.1", "a", "end") +
                dot(1, 0, "g") + note(X(1) - 4, Y(0) - 14, "leaf: D = 0", "g", "end") +
                card2(492, 74, 204, 56, "I = Ce / (Ca + Ce)", "billing: 2 / (3 + 2) = 0.4", "b") +
                card2(492, 142, 204, 56, "D = |A + I - 1|", "billing: |0.5 + 0.4 - 1|", "p") +
                note(492, 224, "tax rules: Ca 8, Ce 0, all", "") + note(492, 240, "concrete: everyone uses", "") + note(492, 256, "it and it is hard to extend", "");
        }, "Near the line is healthy. Far from it is a pointer to look at, not a grade.", "g"),

        /* ---- Topic 19: availability tactics */
        "availability-three-stages": diagram("Availability Tactics Act at Three Moments Around a Fault", 312, () =>
            card(24, 66, 110, 34, "healthy", "g") + arr(134, 83, 170, 83, "r") +
            card(174, 66, 130, 34, "server dies", "r") + arr(304, 83, 586, 83, "s") +
            mid(445, 74, "time the user can feel", "", 10) +
            card(590, 66, 106, 34, "healthy", "g") +
            [
                [24, "1 DETECT", "b", ["heartbeat", "timeout"], "\"is it broken?\""],
                [256, "2 RECOVER", "a", ["failover", "retry", "degrade"], "\"keep answering\""],
                [488, "3 PREVENT", "p", ["remove from service", "limit load"], "\"not again\""],
            ].map(([x, title, k, list, goal]) =>
                panel(x, 122, 208, 130, title, k) +
                list.map((t, i) => mid(x + 104, 171 + i * 18, t, "w", 11)).join("") +
                mid(x + 104, 238, goal, k)).join("") +
            arr(232, 188, 252, 188, "s") + arr(464, 188, 484, 188, "s"),
        "Find the slow stage first: it tells you which tactic is worth adding.", "a"),

        /* ---- Topic 20: flexibility break-even */
        "flexibility-break-even": diagram("Building Flexibility Early Pays Only Above a 43% Chance", 344, () => {
            const X = (p) => 80 + p * 480, Y = (d) => 260 - d * 24;
            return seg(X(0), Y(0), X(1), Y(0), "s") + seg(X(0), Y(0), X(0), Y(8), "s") +
                [0, 3, 8].map((d) => note(X(0) - 8, Y(d) + 4, d, "", "end")).join("") +
                note(24, 58, "expected days") +
                seg(X(0), Y(0), X(1), Y(8), "a", "", 2.4) + seg(X(0), Y(3), X(1), Y(4), "b", "", 2.4) +
                note(X(1) + 10, Y(8) + 4, "wait: p x 8", "a") + note(X(1) + 10, Y(4) + 4, "build now: 3 + p", "b") +
                seg(X(3 / 7), Y(0), X(3 / 7), Y(24 / 7), "g", "4 3") +
                `<circle cx="${X(3 / 7)}" cy="${Y(24 / 7)}" r="6" fill="${P.g[0]}"/>` +
                mid(X(3 / 7), Y(24 / 7) - 14, "break-even", "g") +
                mid(X(0), Y(0) + 17, "0%") + mid(X(3 / 7), Y(0) + 17, "p = 43%", "g") + mid(X(1), Y(0) + 17, "100%") +
                mid(X(0.29), 248, "keep it simple", "a") + mid(X(0.73), 248, "build it now", "b") +
                mid(X(0.5), 294, "chance that the change comes");
        }, "3 days now + 1 day later, or 8 days later: unlikely changes are not worth preparing for.", "g"),

        /* ---- Topic 21: trust boundaries */
        "shop-trust-boundaries": diagram("Every Arrow That Crosses a Trust Boundary Needs a Check", 322, () => {
            const zone = (x, w, title, k) => box(x, 50, w, 214, k, 10) + mid(x + w / 2, 70, title, k, 10.4);
            const num = (x, y, n, k) => `<circle cx="${x}" cy="${y}" r="10" fill="${C.bg}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x, y + 4, n, P[k][0], 10.6);
            return zone(18, 126, "INTERNET", "r") + zone(156, 154, "PUBLIC ZONE", "a") + zone(322, 208, "PRIVATE ZONE", "b") + zone(542, 160, "CARD ZONE", "p") +
                card(30, 104, 96, 40, "browser", "r") + card(186, 104, 96, 40, "gateway", "a") +
                card(366, 104, 96, 40, "orders", "b") + card(580, 104, 106, 40, "payment", "p") +
                card(366, 200, 96, 36, "database", "b") +
                arr(126, 124, 182, 124, "a") + num(150, 124, 1, "a") +
                arr(282, 124, 362, 124, "a") + num(316, 124, 2, "a") +
                arr(462, 124, 576, 124, "a") + num(536, 124, 3, "a") +
                arr(414, 144, 414, 196, "b") + num(414, 170, 4, "b") +
                mid(230, 182, "1, 2, 3 cross:", "a") + mid(230, 198, "check each one", "a") +
                mid(414, 254, "4: own account, few rights", "b") +
                mid(622, 182, "smallest zone for", "p") + mid(622, 198, "regulated data", "p");
        }, "Walk each crossing and ask the six STRIDE questions. Inside the network proves nothing.", "a"),

        /* ---- Topic 22: health checks */
        "liveness-vs-readiness": diagram("The Database Is Down — Two Health Answers Keep the App Out of a Loop", 320, () => {
            const left = panel(18, 50, 336, 210, "ONE MIXED CHECK", "r") +
                card(34, 100, 130, 40, "\"healthy?\"", "p") + arr(164, 120, 206, 120, "r") +
                card2(210, 96, 128, 48, "no", "database down", "r") +
                arr(274, 144, 274, 166, "r") + card(210, 170, 128, 36, "restart app", "r") +
                curve("M 210 188 C 110 188, 99 178, 99 144", "r") +
                mid(130, 208, "still down: again", "r") +
                mid(186, 242, "restart loop, database still down", "r");
            const right = panel(366, 50, 336, 210, "TWO SEPARATE CHECKS", "g") +
                card2(380, 96, 140, 48, "am I alive?", "process runs: yes", "g") + arr(520, 120, 550, 120, "g") +
                card(554, 100, 134, 40, "no restart", "g") +
                card2(380, 168, 140, 48, "am I ready?", "database: no", "a") + arr(520, 192, 550, 192, "a") +
                card(554, 172, 134, 40, "send no traffic", "a") +
                mid(534, 242, "database returns: traffic again", "g");
            return left + right;
        }, "Failed liveness means restart me. Failed readiness means send me no traffic for now.", "g"),

        /* ---- Topic 25: broker vs mediator */
        "broker-vs-mediator": diagram("Shipping Fails Silently — Only a Mediator Notices That Order 42 Stopped", 320, () => {
            const left = panel(18, 50, 336, 214, "BROKER: EACH REACTS", "r") +
                card(34, 98, 90, 40, "Orders", "b") + card(141, 98, 90, 40, "Payment", "b") + card(248, 98, 90, 40, "Shipping", "r") +
                arr(124, 118, 137, 118, "a") + arr(231, 118, 244, 118, "a") +
                mid(132, 160, "OrderPlaced", "a") + mid(238, 160, "PaymentTaken", "a") +
                mid(293, 188, "fails ✗", "r") +
                card(70, 206, 232, 40, "who knows it stopped? nobody", "s", 10.8);
            const right = panel(366, 50, 336, 214, "MEDIATOR: ONE CONDUCTOR", "g") +
                card2(454, 92, 160, 48, "Mediator", "order 42: paid", "a") +
                card(390, 196, 130, 40, "Payment", "g") + card(548, 196, 130, 40, "Shipping", "r") +
                arr(486, 142, 448, 192, "g") + arr(582, 142, 620, 192, "a") +
                mid(432, 164, "1. pay ✓", "g") + mid(642, 164, "2. ship ✗", "r") +
                mid(534, 254, "it knows: retry or refund", "g");
            return left + right;
        }, "A broker is faster and looser. A mediator can answer: where is order 42 right now?", "a"),

        /* ---- Topic 31: combining styles */
        "hybrid-styles-per-area": diagram("One Shop, Three Styles — Each Area Gets What Its Drivers Need", 330, () => {
            const need = (x, a, b) => mid(x, 74, a, "a") + mid(x, 90, b, "a");
            return need(130, "driver: simple, cheap,", "clear domains") + need(360, "driver: nightly import,", "one-way data flow") + need(590, "driver: extreme,", "sudden sale peaks") +
                card2(30, 108, 200, 56, "Ordering", "modular monolith", "b") +
                card2(260, 108, 200, 56, "Catalog import", "pipeline", "p") +
                card2(490, 108, 200, 56, "Flash sale", "space-based part", "g") +
                arr(130, 164, 130, 208, "a") + arr(360, 164, 360, 208, "a") + arr(590, 164, 590, 208, "a") +
                box(30, 212, 660, 40, "a") + txt(360, 236, "events between the areas: OrderPlaced, PriceChanged, ItemSold", C.text, 11.2);
        }, "Start with the simplest style that passes. Differ only where a driver demands it.", "b"),

        /* ---- Topic 32: granularity */
        "granularity-split-merge": diagram("Split the Letters, Keep SMS and Email — Weigh Both Lists", 340, () => {
            const left = panel(18, 50, 336, 126, "REASONS TO SPLIT", "a") +
                note(34, 102, "change/year: SMS 1, email 1, letter 8", "w") +
                note(34, 126, "load: SMS 200,000/min, letter 1/min", "w") +
                note(34, 154, "→ letter and SMS differ a lot", "a");
            const right = panel(366, 50, 336, 126, "REASONS TO STAY TOGETHER", "b") +
                note(382, 102, "shared address book", "w") +
                note(382, 126, "shared templates, change often", "w") +
                note(382, 154, "no shared transaction: no glue", "b");
            return left + right +
                arr(186, 178, 250, 208, "a") + arr(534, 178, 470, 208, "b") +
                card2(120, 212, 260, 52, "SMS + email service", "still share code and addresses", "b") +
                card2(420, 212, 180, 52, "Letter service", "split off", "g");
        }, "The right size is where the reasons to split and to stay together balance.", "g"),

        /* ---- Topic 33: table ownership */
        "table-ownership-three-cases": diagram("Count the Writers of a Table to Find Its Owner", 340, () => {
            const row = (y, writers, k, table, verdict, sub) =>
                writers.map((w, i) => pill(30 + i * 92, y + 9, 84, 30, w, k)).join("") +
                arr(34 + writers.length * 92, y + 24, 340, y + 24, k) +
                card(344, y + 4, 118, 40, table, k) + arr(462, y + 24, 488, y + 24, k) +
                card2(492, y, 210, 48, verdict, sub, k);
            return note(30, 62, "WHO WRITES") + note(344, 62, "TABLE") + note(492, 62, "ANSWER") +
                row(76, ["orders"], "g", "order", "single: orders owns", "billing only reads it") +
                row(146, ["orders", "billing", "catalog"], "p", "audit_log", "common: audit owns", "the others send messages") +
                row(216, ["catalog", "stock"], "r", "product", "joint: decide", "split, share, delegate, merge");
        }, "The writer is the owner. Two writers of one table mean the design is not finished.", "a"),

        /* ---- Topic 34: expand, migrate, contract */
        "expand-migrate-contract": diagram("Rename total to total_cents in Three Steps — Nobody Breaks", 340, () => {
            const row = (y, step, fields, k, b, s) =>
                card(18, y, 130, 44, step, "p") + arr(148, y + 22, 176, y + 22, "p") +
                card(180, y, 230, 44, fields, k, 11.2) + arr(410, y + 22, 438, y + 22, k) +
                card2(442, y, 126, 44, "Billing", b, k === "a" ? "a" : "g") + card2(576, y, 126, 44, "Shipping", s, k === "a" ? "b" : "g");
            return note(18, 62, "STEP") + note(180, 62, "THE PROVIDER SENDS") + note(442, 62, "CONSUMERS READ") +
                row(76, "1. expand", "total + total_cents", "b", "total", "total") +
                row(140, "2. migrate", "total + total_cents", "a", "total_cents", "still total") +
                row(214, "3. contract", "total_cents only", "g", "total_cents", "total_cents") +
                mid(360, 202, "move the consumers one by one, and check that nobody reads total", "a");
        }, "Add, move every consumer, then remove. Never rename in place.", "g"),

        /* ---- Topic 35: orchestration vs choreography */
        "workflow-lines-grow": diagram("Add Three Failure Cases — Only Choreography Grows New Lines", 350, () => {
            const left = panel(18, 50, 300, 232, "ORCHESTRATION: 4 LINES", "g") +
                net({
                    c: [168, 184, "C", "a"], o: [92, 122, "Ord", "b"], p: [244, 122, "Pay", "b"],
                    s: [92, 246, "Stk", "b"], h: [244, 246, "Shp", "b"],
                }, [["c", "o", "g"], ["c", "p", "g"], ["c", "s", "g"], ["c", "h", "g"]], false, 21) +
                mid(168, 122, "coordinator C", "a");
            const x = { o: 376, p: 472, s: 568, h: 664 };
            const node = (k, label) => `<circle cx="${x[k]}" cy="178" r="21" fill="${P.b[1]}" stroke="${P.b[0]}" stroke-width="1.8"/>` + txt(x[k], 182, label, C.text, 11.4);
            const right = panel(330, 50, 372, 232, "CHOREOGRAPHY: 3 + 5 = 8", "r") +
                node("o", "Ord") + node("p", "Pay") + node("s", "Stk") + node("h", "Shp") +
                arr(x.o + 22, 178, x.p - 26, 178, "g") + arr(x.p + 22, 178, x.s - 26, 178, "g") + arr(x.s + 22, 178, x.h - 26, 178, "g") +
                curve(`M ${x.p - 10} 158 C ${x.p - 30} 126, ${x.o + 30} 126, ${x.o + 10} 154`, "r", "5 4") +
                curve(`M ${x.s - 10} 198 C ${x.s - 30} 230, ${x.p + 30} 230, ${x.p + 8} 202`, "r", "5 4") +
                curve(`M ${x.s} 156 C ${x.s - 40} 90, ${x.o + 20} 90, ${x.o} 153`, "r", "5 4") +
                curve(`M ${x.h - 10} 198 C ${x.h - 30} 230, ${x.s + 30} 230, ${x.s + 8} 202`, "r", "5 4") +
                curve(`M ${x.h} 200 C ${x.h - 40} 262, ${x.p + 20} 262, ${x.p - 4} 204`, "r", "5 4") +
                mid(516, 272, "solid: happy path   dashed: undo messages", "");
            return left + right;
        }, "Draw the failures too. Many error cases favour one place that knows the steps.", "a"),

        /* ---- Topic 36: order of saga steps */
        "saga-step-order": diagram("The Lamp Is Out of Stock — Step Order Decides What You Must Undo", 320, () => {
            const bad = note(18, 68, "BAD ORDER", "r") +
                card(18, 80, 150, 44, "charge card ✓", "a") + arr(168, 102, 196, 102, "a") +
                card(200, 80, 150, 44, "ship ✓", "a") + arr(350, 102, 378, 102, "a") +
                card(382, 80, 150, 44, "check stock ✗", "r") + arr(532, 102, 560, 102, "r") +
                card2(564, 80, 138, 44, "undo two", "refund, recall", "r");
            const good = note(18, 164, "GOOD ORDER", "g") +
                card(18, 176, 150, 44, "reserve stock ✗", "r") + arr(168, 198, 196, 198, "s", "5 4") +
                card(200, 176, 150, 44, "charge card", "s") + arr(350, 198, 378, 198, "s", "5 4") +
                card(382, 176, 150, 44, "ship", "s") +
                card2(564, 176, 138, 44, "stop", "nothing to undo", "g") +
                mid(360, 244, "never ran", "") +
                curve("M 93 222 C 93 268, 633 268, 633 224", "g");
            return bad + good;
        }, "Easy to undo first, impossible to undo (a sent parcel) last.", "g"),

        /* ---- Topic 38: who has to act after a fix */
        "reuse-fix-effort": diagram("One Security Fix, 40 Services — How the Code Is Shared Sets the Work", 330, () => {
            const bar = (x, y, n, k) => box(x, y, Math.max(n * 5, 6), 22, k, 4) + note(x + Math.max(n * 5, 6) + 8, y + 15, n, k);
            const row = (y, name, sub, edits, deploys, k) =>
                card2(18, y, 160, 50, name, sub, k) + bar(196, y + 12, edits, k) + bar(456, y + 12, deploys, k);
            return note(196, 64, "PLACES TO EDIT") + note(456, 64, "DEPLOYMENTS") +
                row(76, "Copy", "no coupling", 40, 40, "r") +
                row(140, "Shared library", "versioned", 1, 40, "a") +
                row(204, "Shared service", "one network call", 1, 1, "g") +
                mid(360, 272, "the price of the last row: a bad change hits all 40 at once", "r");
        }, "Ask who must act when shared code changes, and how bad an old version is.", "b"),

        /* ---- Topic 40: ratchet */
        "ratchet-limit-only-falls": diagram("A Ratchet: Old Violations Are Tolerated, New Ones Fail the Build", 330, () => {
            const col = (x, name, found, limit, result, sub, k) =>
                mid(x + 100, 108, name, "w", 11) +
                card2(x, 118, 200, 46, `found ${found}`, `limit ${limit}`, "b") +
                arr(x + 100, 164, x + 100, 188, k) +
                card2(x, 192, 200, 52, result, sub, k);
            return pill(150, 54, 420, 30, "ADR 12: modules talk only through public interfaces", "p") +
                col(30, "build 1: freeze", 214, 214, "pass", "limit stays 214", "g") +
                col(260, "build 2: 5 repaired", 209, 214, "pass", "limit drops to 209", "g") +
                col(490, "build 3: 2 new ones", 211, 209, "FAIL", "limit stays 209", "r") +
                arr(232, 141, 256, 141, "s") + arr(462, 141, 486, 141, "s") +
                mid(360, 264, "211 is better than the start (214), and it still fails", "a");
        }, "The limit only moves down, so progress is never lost.", "g"),

        /* ---- Topic 41: utility tree */
        "risk-utility-tree": diagram("A Utility Tree Shows Which Scenarios to Analyse First", 316, () => {
            const rows = [
                ["performance", "search p95 < 400 ms at 5x load", "(H, M)", "b"],
                ["availability", "region fails, back within 15 minutes", "(H, H) first", "a"],
                ["modifiability", "new payment method in 3 days", "(M, L)", "b"],
                ["security", "stolen service key: no card data", "(H, H) first", "a"],
            ];
            return mid(78, 32, "root", "", 9.6) + mid(232, 32, "quality", "", 9.6) + mid(442, 32, "scenario with a number", "", 9.6) + mid(642, 32, "(importance, difficulty)", "", 9.6) +
                card(30, 122, 96, 42, "utility", "p") +
                rows.map(([q, s, r, k], i) => {
                    const y = 42 + i * 54;
                    return arr(126, 143, 164, y + 20, k) +
                        card(168, y, 128, 40, q, k, 11) +
                        arr(296, y + 20, 312, y + 20, k) +
                        card(316, y, 252, 40, s, k, 10.2) +
                        pill(580, y + 5, 124, 30, r, k, 10.4);
                }).join("");
        }, "Analyse the (H, H) scenarios first: they matter most and are the hardest.", "a"),

        /* ---- Topic 42: debt quadrant */
        "debt-quadrant": diagram("Sort Debt With Two Questions: On Purpose? Careful?", 318, () => {
            const cell = (x, y, quote, then, k) =>
                box(x, y, 278, 92, k, 9, 1.8) + mid(x + 139, y + 36, quote, "w", 10.6) + mid(x + 139, y + 66, then, k, 10.2);
            return mid(269, 36, "careless", "r", 11.4) + mid(559, 36, "careful", "g", 11.4) +
                note(24, 96, "on purpose", "w", "start", 11) + note(24, 196, "by accident", "w", "start", 11) +
                cell(130, 48, '"No time for design."', "training and reviews", "r") +
                cell(420, 48, '"We ship now, repair in May."', "plan the repayment, keep the date", "g") +
                cell(130, 150, '"What is a layer?"', "training and reviews", "r") +
                cell(420, 150, '"Now we know how to do it."', "normal: you learn while you build", "b") +
                mid(414, 262, "careless debt comes again unless the team learns", "");
        }, "Debt is not a sin. Careless debt and forgotten debt are the problem.", "b"),

        /* ---- Topic 44: moving a table */
        "table-move-phases": diagram("Move a Table in Phases, So There Is Always a Way Back", 330, () => {
            const rows = [
                ["start", "old", "old", "old", "-", "b"],
                ["expand", "old + new", "old", "old", "easy", "g"],
                ["switch", "old + new", "new", "new", "easy", "g"],
                ["remove", "new", "new", "new", "hard: wait", "r"],
            ];
            const heads = [[90, "phase"], [232, "app writes to"], [380, "app reads"], [502, "truth"], [632, "way back"]];
            return heads.map(([x, h]) => mid(x, 36, h, "", 10)).join("") +
                rows.map(([ph, w, r, t, back, k], i) => {
                    const y = 46 + i * 54;
                    return card(30, y, 120, 40, ph, "p") +
                        card(166, y, 132, 40, w, w === "old + new" ? "a" : "b") +
                        card(324, y, 112, 40, r, r === "new" ? "g" : "b") +
                        card(458, y, 88, 40, t, t === "new" ? "g" : "b") +
                        card(568, y, 128, 40, back, k === "b" ? "s" : k) +
                        (i < 3 ? seg(90, y + 40, 90, y + 54, "p") : "");
                }).join("") +
                mid(360, 272, "between expand and switch: backfill old rows in small portions, then verify", "a");
        }, "Switching reads is reversible while both tables are still written.", "g"),

        /* ---- Topic 45: handovers */
        "conway-handovers": diagram("Same 2 Days of Work: Team Borders Decide When It Is Live", 300, () => {
            const px = 28, x0 = 118;
            const bar = (x, y, days, label, k) => card(x, y, days * px - 3, 38, label, k, 10);
            return note(24, 46, "Teams by layer: UI team -> API team -> DB team, each with a queue", "w") +
                note(24, 80, "layers", "r", "start", 11) +
                bar(x0, 57, 5, "wait UI 5 d", "s") + bar(x0 + 5 * px, 57, 8, "wait API 8 d", "s") + bar(x0 + 13 * px, 57, 4, "wait DB 4 d", "s") + bar(x0 + 17 * px, 57, 2, "work", "g") +
                note(x0 + 19 * px - 3, 112, "19 days until live", "r", "end", 11) +
                note(24, 144, "One stream-aligned team: checkout team owns UI + API + table", "w") +
                note(24, 178, "streams", "g", "start", 11) +
                bar(x0, 155, 1, "1 d", "s") + bar(x0 + px, 155, 2, "work", "g") +
                note(x0 + 3 * px + 8, 178, "3 days until live", "g", "start", 11) +
                mid(360, 232, "share of time spent working: 2 of 19 days = 11%, 2 of 3 days = 67%", "a");
        }, "Fewer handovers, less waiting. Arrange teams the way the system should look.", "g"),

        /* ---- Topic 46: views */
        "arc42-three-views": diagram("One Picture Cannot Answer Three Questions", 316, () => {
            return panel(18, 20, 220, 236, "BUILDING BLOCKS", "b") +
                mid(128, 68, "what are the parts?", "w") +
                card(78, 80, 100, 34, "web", "b") + arr(128, 114, 128, 134, "b") +
                card(78, 138, 100, 34, "orders", "b") + arr(112, 172, 84, 196, "b") + arr(144, 172, 172, 196, "b") +
                card(36, 200, 86, 34, "billing", "b") + card(134, 200, 86, 34, "stock", "b") +
                panel(250, 20, 220, 236, "RUNTIME", "a") +
                mid(360, 68, "what happens in order?", "w") +
                ["web -> orders", "orders -> billing", "orders -> stock"].map((s, i) => card(284, 84 + i * 56, 152, 34, `${i + 1}. ${s}`, "a", 10.6) + (i < 2 ? arr(360, 118 + i * 56, 360, 136 + i * 56, "a") : "")).join("") +
                panel(482, 20, 220, 236, "DEPLOYMENT", "p") +
                mid(592, 68, "which machines?", "w") +
                box(500, 82, 184, 68, "p") + mid(592, 100, "app server", "p") + card(512, 108, 76, 32, "web", "b", 10.4) + card(596, 108, 76, 32, "orders", "b", 10.4) +
                arr(592, 150, 592, 178, "p") +
                box(500, 182, 184, 58, "p") + mid(592, 207, "database server", "p") + mid(592, 225, "one database", "");
        }, "Pick the view by the question: structure, sequence or machines.", "b"),

        /* ---- Topic 47: advice process */
        "advice-process-flow": diagram("The Advice Process: Ask, Listen, Then Decide Yourself", 300, () => {
            return card2(24, 100, 150, 60, "anyone", "needs a decision", "a") +
                arr(150, 100, 262, 60, "a") + arr(262, 86, 178, 118, "b", "5 4") +
                arr(150, 160, 262, 200, "a") + arr(262, 174, 178, 142, "b", "5 4") +
                card2(266, 42, 172, 60, "affected people", "live with the result", "b") +
                card2(266, 160, 172, 60, "experts", "know the topic", "b") +
                arr(174, 130, 470, 130, "p") + mid(344, 123, "after listening", "p") +
                card2(474, 100, 108, 60, "decides", "the asker", "p") +
                arr(582, 130, 602, 130, "g") +
                card2(606, 100, 90, 60, "ADR", "why", "g") +
                mid(99, 186, "solid: ask", "a") + mid(99, 204, "dashed: advice", "b") +
                mid(570, 196, "listen to all of it,", "w") + mid(570, 214, "no duty to obey", "w");
        }, "Decisions do not queue at the architect, and the reasons are written down.", "g"),

        /* ---- Topic 57: sentence to type */
        "sentence-to-type": diagram("A Complaint Names the Problem Type and the First Move", 316, () => {
            const rows = [
                ['"Marketing waits 3 weeks"', "type 2: change", "measure the waiting"],
                ['"At 18:00 checkout times out"', "type 3: load", "find the narrowest point"],
                ['"Shop and stock disagree"', "type 4: agree", "ask who owns the data"],
                ['"X needs a field, Y too"', "type 6: variants", "ask what is the same"],
            ];
            return mid(137, 36, "the sentence you hear", "", 10) + mid(384, 36, "problem type", "", 10) + mid(596, 36, "first move", "", 10) +
                rows.map(([s, t, m], i) => {
                    const y = 46 + i * 52;
                    return card(24, y, 226, 40, s, "b", 10.6) + arr(250, y + 20, 302, y + 20, "a") +
                        card(306, y, 156, 40, t, "p", 11) + arr(462, y + 20, 494, y + 20, "a") +
                        card(498, y, 198, 40, m, "g", 10.6);
                }).join("");
        }, "The type gives you the first question, never the answer.", "a"),

        /* ---- Topic 58: ink drop */
        "ink-drop-change": diagram("Ink Drop: A Good Change Stays Inside One Box", 298, () => {
            return panel(18, 20, 336, 222, "BEFORE: CUT BY LAYER", "r") +
                mid(186, 70, "change the orders field", "w") +
                ["ui  *", "logic  *", "table  *"].map((s, i) => card(116, 84 + i * 48, 140, 30, s, "r") + (i < 2 ? arr(186, 132 + i * 48, 186, 116 + i * 48, "r") : "")).join("") +
                mid(186, 232, "ink reaches all 3 boxes", "r") +
                panel(366, 20, 336, 222, "AFTER: CUT BY BUSINESS AREA", "g") +
                mid(534, 70, "change the orders field", "w") +
                card(382, 112, 96, 66, "orders  *", "a") + card(486, 112, 96, 66, "billing", "s") + card(590, 112, 96, 66, "stock", "s") +
                mid(430, 200, "ui, logic, table", "a", 9.6) + mid(534, 200, "untouched", "") + mid(638, 200, "untouched", "") +
                mid(534, 232, "ink stays in 1 box", "g");
        }, "Watch for shared tables: they connect boxes without a visible arrow.", "a"),

        /* ---- Topic 58: waiting line */
        "waiting-line-queue": diagram("Waiting Line: A Queue Cuts the Chain in Two", 300, () => {
            return note(24, 38, "Synchronous chain: each one holds the next one's hand", "r") +
                card(40, 52, 110, 40, "A", "b") + arr(150, 72, 280, 72, "r") + mid(215, 64, "waits", "r") +
                card(284, 52, 110, 40, "B", "b") + arr(394, 72, 524, 72, "r") + mid(459, 64, "waits", "r") +
                card(528, 52, 110, 40, "C  down", "r") +
                mid(360, 116, "C down, so B and A fail too. Availability = product of all.", "r") +
                note(24, 158, "With a queue between A and B", "g") +
                card(40, 172, 110, 40, "A", "g") + arr(150, 192, 280, 192, "g") + mid(215, 184, "puts in", "g") +
                card(284, 172, 110, 40, "queue", "a") + arr(394, 192, 524, 192, "s", "5 4") + mid(459, 184, "later", "") +
                card(528, 172, 110, 40, "B  down", "r") +
                mid(360, 236, "A no longer waits. B may be down and catches up later.", "g");
        }, "Synchronous: waiting times add up and availabilities multiply, so every link counts.", "b"),

        /* ---- Topic 59: utilisation */
        "utilisation-slowdown": diagram("Above 80% Busy, Waiting Time Explodes", 330, () => {
            const data = [[50, 2], [70, 3.3], [80, 5], [90, 10], [95, 20]];
            return note(24, 34, "total time = 1 / (1 - utilisation), in multiples of the pure working time", "p") +
                data.map(([u, f], i) => {
                    const x = 80 + i * 118, h = f * 10, y = 246 - h, k = u < 80 ? "g" : u === 80 ? "a" : "r";
                    return box(x, y, 84, h, k, 4) + mid(x + 42, y - 7, `${f}x`, "w", 11.4) + mid(x + 42, 264, `${u}% busy`, k);
                }).join("") +
                seg(60, 247, 660, 247, "s") +
                note(80, 120, "keep spare capacity:", "w") + note(80, 138, "stay below 70 to 80%", "w");
        }, "A nearly full system is not efficient: everything in it waits.", "r"),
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
