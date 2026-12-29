/* ==========================================================================
   Low Level Design Course - whiteboard SVG diagrams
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

    /* UML diamond: filled = composition (the owner end of the line) */
    const dia = (x, y, k = "b") =>
        `<path d="M ${x} ${y} l 8 -6 l 8 6 l -8 6 z" fill="${P[k][0]}" stroke="${P[k][0]}" stroke-width="1.4"/>`;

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
        /* ---- Topic 1: what LLD is */
        "schema-change-one-module": diagram("One JSON Key Renamed: 4 Modules Edited vs 1", 300, () => {
            const mods = ["OrderReader", "OrderValidator", "OrderPricer", "OrderWriter"];
            return panel(18, 14, 336, 230, "SPLIT BY TIME STEPS", "r") +
                card2(34, 112, 116, 44, "JSON change", "line_items → lines", "a") +
                mods.map((m, i) => card2(206, 50 + i * 46, 132, 38, m, "reads raw keys: edit", "r") +
                    arr(154, 134, 202, 69 + i * 46, "r")).join("") +
                mid(92, 180, "4 edits, 4 re-tests", "r") +
                panel(366, 14, 336, 230, "SPLIT BY SECRET", "g") +
                card2(382, 112, 116, 44, "JSON change", "line_items → lines", "a") +
                card2(554, 54, 132, 38, "Order", "untouched", "s") +
                card2(554, 115, 132, 38, "OrderSerializer", "owns JSON keys: edit", "g") +
                card2(554, 176, 132, 38, "TaxPolicy", "untouched", "s") +
                arr(502, 134, 550, 134, "a") +
                mid(440, 180, "1 edit, 1 re-test", "g");
        }, "Split by what may change, not by run order: each change then has exactly one owner", "g"),

        /* ---- Topic 2: requirements and invariants */
        "auction-prompt-to-spec": diagram("One Vague Prompt Becomes Five Short Lists", 326, () => {
            const rows = [
                ["Actors", "b", ["Seller, Bidder, Clock"]],
                ["Core verbs", "b", ["createAuction · placeBid", "closeAuction · getHighestBid"]],
                ["Invariants", "p", ["bid > highest · seller cannot bid", "no bids once now >= endTime"]],
                ["Contention", "a", ["two bids on one auction", "in the final second"]],
                ["Out of scope", "s", ["payment (behind a port), UI"]],
            ];
            return card2(18, 116, 150, 50, "\"Design an auction\"", "the vague prompt", "a") +
                seg(172, 141, 212, 141, "a") + seg(212, 34, 212, 242, "a") +
                rows.map(([label, k, lines], i) => {
                    const y = 14 + i * 52;
                    return arr(212, y + 20, 250, y + 20, "a") + card(254, y, 124, 40, label, k) +
                        lines.map((s, j) => note(392, y + (lines.length === 1 ? 24 : 16 + j * 16), s, k === "s" ? "" : k === "b" ? "w" : k)).join("");
                }).join("");
        }, "Write the invariants before any class: they decide where the checks and locks go", "p"),

        "auction-three-checks-timeline": diagram("Every Bid Meets the Same Three Checks; Only One Gets Through", 268, () => {
            const bids = [
                ["now = 50", "buyer-1", "bids 1200", "accepted", "1200 > 1000", "g", "highest 1200"],
                ["now = 60", "seller-1", "bids 1500", "rejected", "seller cannot bid", "r", "still 1200"],
                ["now = 80", "buyer-2", "bids 1100", "rejected", "1100 <= 1200", "r", "still 1200"],
                ["now = 100", "buyer-2", "bids 1300", "rejected", "100 >= end_ts", "r", "still 1200"],
            ];
            return mid(66, 70, "the bid") + mid(66, 132, "the check") + mid(66, 146, "that decides") +
                card(22, 176, 88, 32, "start 1000", "s", 10.6) +
                seg(551, 24, 551, 162, "r", "4 4") + mid(551, 18, "end_ts = 100", "r", 9.6) +
                bids.map(([t, who, bid, verdict, why, k, after], i) => {
                    const cx = 196 + i * 142;
                    return mid(cx, 34, t) + card2(cx - 64, 44, 128, 44, who, bid, "b") + arr(cx, 92, cx, 108, k) +
                        card2(cx - 64, 112, 128, 44, verdict, why, k) + (i === 0 ? arr(cx, 160, cx, 172, "g") : "") +
                        card(cx - 64, 176, 128, 32, after, i === 0 ? "g" : "s", 10.6);
                }).join("");
        }, "An invariant is a check every command must pass; a rejected bid leaves the auction untouched", "p"),

        /* ---- Topic 3: deep modules */
        "deep-vs-shallow-module": diagram("Deep Module: Four Calls on Top, All the Hard Work Hidden Below", 310, () => {
            const hidden = ["disk blocks", "page cache", "permissions", "journaling"];
            const layers = ["Controller", "Service", "Manager", "Repo"];
            return panel(18, 14, 336, 242, "DEEP: UNIX FILE I/O", "g") +
                pill(106, 52, 160, 28, "open read write close", "a", 10) +
                note(96, 70, "interface", "a", "end") +
                box(106, 86, 160, 156, "g") +
                note(96, 168, "hidden", "g", "end") +
                hidden.map((s, i) => mid(186, 116 + i * 34, s, "w", 11)).join("") +
                panel(366, 14, 336, 242, "SHALLOW: 4 PASS-THROUGH LAYERS", "r") +
                layers.map((s, i) => card(386, 52 + i * 44, 296, 28, `${s}.cancel(id, ctx)`, "r", 10.6) +
                    (i < 3 ? arr(534, 82 + i * 44, 534, 92 + i * 44, "r") : "")).join("") +
                mid(534, 236, "same signature 4 times, nothing hidden", "r");
        }, "Depth = work hidden ÷ interface to learn. Merge layers that hide nothing.", "g"),

        "config-one-call-four-hidden-steps": diagram("One Call on Top, Four Jobs Hidden Below: get_int(\"port\") Returns 8080", 268, () => {
            const steps = [
                ["strip # comment", "\"port = 8080\"", "p"],
                ["split on =", "key port, value \"8080\"", "p"],
                ["apply overrides", "none for port: skipped", "s"],
                ["int() or default", "int(\"8080\") = 8080", "p"],
            ];
            return card2(18, 18, 214, 46, "cfg.get_int(\"port\", 3000)", "all the caller writes", "a") +
                mid(385, 45, "the caller sees only this row") +
                card2(538, 18, 164, 46, "8080", "an int, ready to use", "g") +
                box(18, 84, 684, 128, "p", 10) + mid(360, 105, "HIDDEN INSIDE ConfigStore", "p", 10.6) +
                arr(104, 68, 104, 120, "a") + arr(614, 120, 614, 70, "g") +
                steps.map(([label, sub, k], i) => card2(34 + i * 170, 124, 140, 46, label, sub, k) +
                    (i < 3 ? arr(178 + i * 170, 147, 200 + i * 170, 147, "a") : "")).join("") +
                note(34, 196, "stored line: \"port = 8080 # web\"") +
                note(684, 196, "no \"timeout\" line: get_int(\"timeout\", 30) = 30", "", "end");
        }, "A deep module: one small method to learn, four jobs done for you. Callers never parse a line.", "g"),

        /* ---- Topic 4: OOP and GRASP */
        "grasp-decision-ladder": diagram("Where Does This Method Go? Ask Five Questions in Order", 322, () => {
            const rows = [
                ["A domain class already holds the data?", "Information Expert", "Order.total() sums its LineItems"],
                ["Class B contains or owns A?", "Creator", "Order.add_item() creates LineItem"],
                ["Behaviour varies by type or policy?", "Polymorphism", "TaxPolicy interface, one class per rule"],
                ["Would it add SQL or email to the domain?", "Pure Fabrication", "OrderRepository, EmailNotifier"],
                ["Two classes too tightly coupled?", "Indirection", "Mediator, Adapter, EventBus"],
            ];
            return rows.map(([q, a, eg], i) => {
                const y = 14 + i * 54;
                return card(18, y, 322, 36, q, "p", 10.6) +
                    arr(344, y + 18, 406, y + 18, "g") + mid(375, y + 11, "yes", "g", 9.4) +
                    card2(410, y, 292, 36, a, eg, "g") +
                    (i < 4 ? arr(60, y + 38, 60, y + 50, "s") + note(70, y + 49, "no", "", "start", 9.4) : "");
            }).join("");
        }, "Start with who holds the data; add a new class only when a domain class would get polluted", "p"),

        "subclasses-double-parts-add-one": diagram("Three Optional Features: 8 Truck Subclasses, or 1 Truck Plus 3 Parts", 294, () => {
            const steps = [["Truck only", 1, 1], ["+ Electric", 2, 2], ["+ Autonomous", 4, 3], ["+ Discounted", 8, 4]];
            const base = 206, u = 19;
            const bar = (x, n, k) => box(x, base - n * u, 42, n * u, k, 5) + mid(x + 21, base - n * u - 7, n, k, 11.5);
            return box(22, 58, 14, 14, "r", 3) + note(44, 70, "subclasses", "r") + note(44, 85, "one per combination", "", "start", 9.6) +
                box(22, 112, 14, 14, "g", 3) + note(44, 124, "composed parts", "g") + note(44, 139, "one per feature", "", "start", 9.6) +
                note(22, 180, "classes you write") + note(22, 194, "(bars to scale)", "", "start", 9.6) +
                seg(176, base, 700, base, "s") +
                steps.map(([label, sub, parts], i) => {
                    const cx = 236 + i * 130;
                    return bar(cx - 46, sub, "r") + bar(cx + 4, parts, "g") + mid(cx, base + 18, label, i === 0 ? "" : "w");
                }).join("") +
                note(574, 40, "ElectricAutonomousDiscountedTruck", "r", "end", 9.6) + note(574, 54, "is one of these 8", "", "end", 9.6);
        }, "Subclasses multiply: 1, 2, 4, 8. Composed parts add: 1, 2, 3, 4. Keep inheritance for true is-a.", "g"),

        /* ---- Topic 5: UML in practice */
        "parking-lot-class-view": diagram("Class View: Who Owns What, and Who Depends on the Interface", 262, () =>
            card(30, 40, 150, 44, "ParkingLot") + card(285, 40, 150, 44, "ParkingFloor") + card(540, 40, 150, 44, "ParkingSpot") +
            dia(180, 62, "b") + seg(196, 62, 285, 62, "b") + mid(240, 54, "owns 1..*", "b", 9.6) +
            dia(435, 62, "b") + seg(451, 62, 540, 62, "b") + mid(495, 54, "owns 1..*", "b", 9.6) +
            arr(105, 84, 105, 136, "a") + note(115, 114, "uses", "a") +
            card2(20, 140, 190, 46, "SpotAllocationStrategy", "«interface»", "p") +
            card2(300, 140, 190, 46, "NearestSpotStrategy", "one way to pick a spot", "g") +
            arr(300, 163, 214, 163, "g", "5 4") + mid(256, 155, "implements", "g", 9.6) +
            dia(528, 150, "b") + note(550, 154, "part dies with owner", "", "start", 9.6) +
            arr(520, 176, 542, 176, "g", "5 4") + note(550, 180, "implements a contract", "", "start", 9.6),
            "Class view answers: what exists, who owns it, and do arrows point toward the interface?", "b"),

        "seat-hold-sequence": diagram("Sequence View: the Seat Is Locked Before the Card Is Charged", 300, () => {
            const X = [90, 270, 450, 630];
            const names = ["Buyer", "BookingService", "SeatLockStore", "PaymentGateway"];
            return names.map((s, i) => card(X[i] - 74, 14, 148, 32, s, i === 2 ? "a" : i === 3 ? "p" : "b", 11) +
                seg(X[i], 46, X[i], 236, "s", "4 5", 1.2)).join("") +
                arr(94, 78, 266, 78, "b") + mid(180, 70, "1. hold(S1)", "w") +
                arr(274, 112, 446, 112, "a") + mid(360, 104, "2. tryLock(S1)", "a") +
                note(458, 116, "OK, TTL = 5 min", "g") +
                arr(94, 148, 266, 148, "b") + mid(180, 140, "3. confirm()", "w") +
                arr(274, 182, 626, 182, "p") + mid(360, 174, "4. charge card", "p") +
                arr(266, 218, 94, 218, "g", "5 4") + mid(180, 210, "5. Ticket", "g");
        }, "Sequence view shows order over time: lock first, pay second, so two buyers cannot both pay", "a"),

        "seat-state-machine": diagram("State View: a Seat Can Only Move Along the Drawn Arrows", 280, () =>
            card(40, 64, 150, 46, "AVAILABLE", "b") + card(285, 64, 150, 46, "LOCKED", "a") + card(530, 64, 150, 46, "BOOKED", "g") +
            arr(194, 87, 281, 87, "a") + mid(238, 79, "hold()", "a") +
            arr(439, 87, 526, 87, "g") + mid(483, 79, "pay()", "g") +
            curve("M 330 114 C 330 176, 115 176, 115 116", "s", "5 4") + mid(222, 178, "timeout / release", "", 10.4) +
            curve("M 115 60 C 115 6, 605 6, 605 58", "r", "5 4") + mid(360, 44, "pay() without hold(): no arrow, so reject", "r", 10) +
            arr(605, 114, 605, 158, "s") + note(615, 140, "cancel()", "", "start") +
            card(530, 162, 150, 40, "CANCELLED", "s"),
            "State view lists every legal move; a transition with no arrow must raise an error", "g"),

        /* ---- Topic 6: domain modeling */
        "aggregate-root-one-door": diagram("Rich Aggregate: Every Change Goes Through the Root's Checks", 326, () =>
            panel(18, 14, 336, 256, "ANEMIC: ANYONE WRITES FIELDS", "r") +
            card2(32, 54, 180, 44, "OrderService", "order.items.append(x)", "b") +
            note(32, 114, "no check: status == DRAFT?", "r") +
            card2(32, 138, 180, 44, "RefundService", "order.status = \"REFUNDED\"", "b") +
            note(32, 198, "no check: was it PAID?", "r") +
            card2(256, 90, 86, 56, "Order", "public fields", "r") +
            arr(216, 80, 252, 104, "r") + arr(216, 156, 252, 132, "r") +
            mid(186, 246, "every caller must remember every rule", "r") +
            panel(366, 14, 336, 256, "RICH: ONE GUARDED DOOR", "g") +
            card(380, 132, 80, 40, "Callers", "b") + arr(464, 152, 492, 152, "a") +
            panel(496, 50, 192, 206, "ORDER (ROOT)", "g") +
            [["add_item(sku, money, qty)", "status == DRAFT, qty > 0"], ["mark_paid(receipt)", "total == receipt.amount"], ["refund()", "status == PAID"]]
                .map(([cmd, rule], i) => mid(592, 104 + i * 54, cmd, "w", 10.4) + mid(592, 121 + i * 54, rule, "p", 9.6) +
                    (i < 2 ? seg(510, 136 + i * 54, 674, 136 + i * 54, "g", "2 4", 1) : "")).join(""),
            "Outside code holds only the root and calls its commands, so no caller can skip a rule", "g"),

        "entity-vs-value-object": diagram("Entity: Same ID, Same Thing. Value Object: Same Values, Equal.", 306, () => {
            const pair = (x, y, a, b, sign, k, kc) => card2(x, y, 126, 46, a[0], a[1], kc) + txt(x + 153, y + 28, sign, P[k][0], 15) + card2(x + 180, y, 126, 46, b[0], b[1], kc);
            return panel(18, 14, 336, 236, "ENTITY: COMPARED BY ID", "b") +
                pair(33, 50, ["User u-7", "alice@old.com"], ["User u-7", "alice@new.com"], "==", "g", "b") +
                mid(186, 116, "email changed, id kept: the same user", "g") +
                pair(33, 138, ["User u-7", "name: Alice"], ["User u-9", "name: Alice"], "!=", "r", "b") +
                mid(186, 204, "same name, other id: a different user", "r") +
                mid(186, 232, "an entity may change over time", "", 9.6) +
                panel(366, 14, 336, 236, "VALUE OBJECT: COMPARED BY VALUE", "p") +
                pair(381, 50, ["Money", "500 \"USD\""], ["Money", "500 \"USD\""], "==", "g", "p") +
                mid(534, 116, "same values: equal, swap one for the other", "g") +
                pair(381, 138, ["Money", "500 \"USD\""], ["Money", "500 \"EUR\""], "!=", "r", "p") +
                mid(534, 204, "one value differs: not equal", "r") +
                mid(534, 232, "a value never changes: add() returns a new one", "", 9.6);
        }, "Track an entity by its id. Compare a value object field by field, and never change it in place.", "p"),

        /* ---- Topic 7: type-driven design */
        "payment-flags-vs-tagged-types": diagram("Tagged Types: a Failed Payment Has No Slot for a Receipt", 304, () => {
            const fields = [["status", "FAILED", "b"], ["paid_at", "10:02", "r"], ["failure_reason", "null", "r"], ["refund_id", "null", "s"]];
            const types = [["PendingPayment", "amount", "b"], ["CapturedPayment", "amount, paid_at, receipt_id", "b"],
                ["FailedPayment", "amount, reason: nothing else fits", "a"], ["RefundedPayment", "amount, receipt_id, refund_id", "b"]];
            return panel(18, 14, 336, 236, "ONE RECORD, FOUR LOOSE FIELDS", "r") +
                fields.map(([f, v, k], i) => card(34, 54 + i * 38, 146, 30, f, "s", 10.6) + card(186, 54 + i * 38, 152, 30, v, k)).join("") +
                mid(186, 226, "FAILED, yet paid and no reason: allowed", "r") +
                panel(366, 14, 336, 236, "FOUR TYPES, ONLY VALID FIELDS", "g") +
                types.map(([t, f, k], i) => card2(382, 52 + i * 48, 304, 40, t, f, k)).join("");
        }, "Give each state its own type with only its fields; wrong combinations cannot be built", "g"),

        "parse-at-the-boundary": diagram("Parse Once at the Edge: the Core Only Ever Sees EmailAddress", 272, () =>
            mid(93, 28, "untrusted input") + mid(276, 28, "boundary") + mid(543, 28, "domain core: typed values only") +
            card2(18, 50, 150, 46, "\" Alice@Example.COM \"", "raw str from HTTP", "a") +
            card2(18, 150, 150, 46, "\"bob\"", "raw str from HTTP", "a") +
            box(206, 40, 140, 166, "p") +
            mid(276, 64, "EmailAddress", "w", 11) + mid(276, 80, ".parse()", "w", 11) +
            seg(218, 92, 334, 92, "p", "2 4", 1) +
            mid(276, 114, "strip + lower", "p") + mid(276, 136, "needs \"@\"", "p") + mid(276, 158, "needs \".\" after @", "p") +
            mid(276, 190, "the only check", "", 9.6) +
            arr(172, 73, 202, 73, "a") + arr(172, 173, 202, 173, "a") +
            arr(350, 73, 380, 73, "g") + arr(350, 173, 380, 173, "r") +
            card2(384, 50, 150, 46, "EmailAddress", "\"alice@example.com\"", "g") +
            card2(384, 150, 150, 46, "ValueError", "Invalid email: 'bob'", "r") +
            arr(538, 73, 570, 73, "g") +
            card2(574, 50, 128, 46, "send_receipt()", "no re-check", "g") +
            card2(574, 150, 128, 46, "send_receipt()", "never called", "s"),
            "Validation returns True and forgets. Parsing returns a new type that carries the proof.", "p"),

        /* ---- Topic 8: contracts and SOLID */
        "solid-as-contract-rules": diagram("SOLID: Each Letter Is a Rule About a Contract", 322, () => {
            const rows = [
                ["S  one reason", "one class, one set of invariants", "tax rules apart from HTML report", "b"],
                ["O  extend", "new class, same stable contract", "add a DiscountStrategy", "b"],
                ["L  substitute", "accept no less, promise no less", "ReadOnlyFile.write() throws: broken", "r"],
                ["I  small roles", "no method a subtype cannot do", "ReadableStore / WritableStore", "b"],
                ["D  invert", "domain owns it, database obeys", "OrderRepository interface", "b"],
            ];
            return mid(83, 24, "principle") + mid(298, 24, "what the contract demands") + mid(570, 24, "example") +
                rows.map(([letter, rule, ex, k], i) => {
                    const y = 34 + i * 46;
                    return card(18, y, 130, 36, letter, k === "r" ? "r" : "a") + arr(152, y + 18, 170, y + 18, "a") +
                        card(174, y, 248, 36, rule, "p", 10.6) + arr(426, y + 18, 434, y + 18) +
                        card(438, y, 264, 36, ex, k === "r" ? "r" : "g", 10.2);
                }).join("");
        }, "A subtype is safe only if every caller of the base contract still works without changes", "p"),

        /* ---- Topic 9: APIs and errors */
        "unusual-case-three-answers": diagram("An Unusual Case Has Three Possible Answers", 310, () => {
            const rows = [
                ["Has a clean, natural meaning?", "remove(\"absent\")", "no-op, no error", "define it away", "g"],
                ["A business \"no\" to branch on?", "seat already taken", "SeatAlreadyTaken / Result", "typed outcome", "a"],
                ["A bug in the calling code?", "list(limit = -1)", "raise at the boundary", "fail fast", "r"],
            ];
            return card(30, 14, 250, 34, "call meets an unusual case", "b", 10.8) + arr(155, 52, 155, 64, "a") +
                rows.map(([q, ex, result, name, k], i) => {
                    const y = 68 + i * 66;
                    return card2(30, y, 250, 46, q, "e.g. " + ex, "p") +
                        (i < 2 ? arr(155, y + 50, 155, y + 62, "s") + note(164, y + 60, "no") : "") +
                        arr(284, y + 23, 420, y + 23, k) + mid(352, y + 16, "yes", k) +
                        card2(424, y, 278, 46, name, result, k);
                }).join("");
        }, "Remove the error if you can; if not, make the caller see it clearly. Never hide it.", "p"),

        /* ---- Topic 10: boundaries */
        "hexagon-arrows-point-inward": diagram("Every Dependency Points Inward, to a Core With No I/O", 330, () => {
            return card2(18, 96, 150, 50, "HTTP / CLI", "driving adapter", "b") +
                arr(172, 121, 204, 121, "a") +
                box(208, 14, 306, 252, "a", 12) + mid(361, 36, "IMPERATIVE SHELL: BookingService", "a", 10.6) +
                card2(232, 84, 258, 74, "FUNCTIONAL CORE", "pure rules: decide, 0 I/O", "g") +
                mid(361, 62, "1 load state  2 call core  3 save", "w") +
                arr(300, 68, 300, 80, "a") +
                mid(361, 180, "returns new state + events", "g") +
                card2(232, 200, 258, 48, "Ports owned by the core", "Repository · PaymentGateway · Clock", "p") +
                card2(552, 160, 150, 46, "InMemoryRepo", "used in tests", "b") +
                card2(552, 222, 150, 46, "PostgresRepo", "used in prod", "b") +
                arr(550, 183, 494, 214, "b", "5 4") + arr(550, 245, 494, 232, "b", "5 4") +
                note(552, 146, "implements the port") +
                note(18, 176, "Request objects and") + note(18, 191, "DB cursors stop at") + note(18, 206, "the adapters.");
        }, "Swap Postgres for an in-memory fake and the core does not change by one line", "g"),

        /* ---- Topic 11: pattern choice */
        "variation-picks-the-pattern": diagram("Ask What Changes on Its Own; the Answer Picks the Pattern", 372, () => {
            const rows = [
                ["nothing yet", "one tax formula", "plain function", "g"],
                ["the algorithm", "hourly or flat fee", "Strategy", "a"],
                ["rules per phase", "IDLE vs HAS_MONEY", "State", "a"],
                ["which class to build", "kind = \"CAR\"", "Factory / Registry", "a"],
                ["who reacts", "email + analytics", "Observer", "a"],
                ["stacked extras", "retry + logging", "Decorator", "a"],
                ["actions to replay", "undo a chess move", "Command", "a"],
            ];
            return card2(18, 140, 160, 56, "What changes", "on its own here?", "p") + seg(182, 168, 206, 168, "p") +
                seg(206, 30, 206, 294, "p") +
                rows.map(([what, ex, pattern, k], i) => {
                    const y = 14 + i * 44;
                    return arr(206, y + 16, 224, y + 16, "p") + card(228, y, 176, 32, what, "b", 10.6) +
                        mid(478, y + 20, ex) + arr(548, y + 16, 558, y + 16, k) + card(562, y, 140, 32, pattern, k === "g" ? "g" : "a", 10.6);
                }).join("");
        }, "No real variation, no pattern: every pattern costs one more level of indirection", "p"),

        /* ---- Topic 12: vending machine */
        "vending-two-states-guarded": diagram("Two States, and Stock Only Drops Through a Guarded dispense()", 322, () => {
            return card2(30, 100, 160, 62, "IDLE", "waiting for a choice", "b") +
                card2(470, 100, 210, 62, "ACCEPTING_MONEY", "balance: 25 → 50 → 75", "a") +
                curve("M 150 96 C 230 30, 420 30, 508 96", "a") + mid(330, 38, "select_item(\"A1\")  [stock > 0]", "a") +
                curve("M 640 96 C 640 50, 712 60, 712 100 C 712 122, 700 126, 686 128", "a") + note(702, 46, "insert_coin(25)", "a", "end") +
                arr(466, 131, 196, 131, "r") + mid(330, 121, "cancel(): refund all coins", "r") +
                curve("M 540 166 C 450 250, 220 250, 130 168", "g") + mid(335, 210, "dispense()", "g", 11) +
                mid(335, 246, "[paid >= 65 and change possible]  stock - 1, give 10", "g") +
                note(30, 70, "cancel() here: no-op");
        }, "Check money, stock and change first; change nothing until all three pass", "g"),

        /* ---- Topic 13: parking lot */
        "smallest-fit-free-pools": diagram("Smallest Fit: Try the Smallest Free Pool That Can Hold the Vehicle", 300, () => {
            const pools = [["SMALL pool", "empty", "s", 190], ["MEDIUM pool", "F1-07, F2-03", "b", 366], ["LARGE pool", "F1-01", "b", 542]];
            const rows = [
                ["BIKE", ["skip: empty", "gets F1-07", "kept free"], ["s", "g", "s"]],
                ["CAR", ["too small", "gets F1-07", "kept free"], ["r", "g", "s"]],
                ["TRUCK", ["too small", "too small", "gets F1-01"], ["r", "r", "g"]],
            ];
            return mid(84, 40, "arriving alone", "a") + mid(84, 54, "try left → right") +
                pools.map(([name, free, k, x]) => card2(x, 14, 160, 48, name, free, k)).join("") +
                rows.map(([v, cellsText, keys], i) => {
                    const y = 82 + i * 52;
                    return card(30, y, 108, 38, v, "a") + arr(142, y + 19, 186, y + 19, "a") +
                        cellsText.map((s, j) => card(190 + j * 176, y, 160, 38, s, keys[j], 10.8)).join("");
                }).join("");
        }, "A heap per spot size finds the spot in O(log S), and bikes do not waste truck spots", "g"),

        /* ---- Topic 14: board game */
        "one-move-four-owners": diagram("One Move, One Job Each: X Plays (2,2) on a 3×3 Board", 310, () => {
            const grid = [["X", "O", ""], ["O", "X", ""], ["", "", "X"]];
            return card2(18, 20, 160, 46, "Player X", "chooses (2,2)", "a") + arr(182, 43, 262, 43, "a") + mid(222, 34, "move") +
                card2(266, 20, 190, 46, "GameEngine", "is it X's turn? game on?", "p") +
                arr(300, 70, 150, 110, "a") + arr(361, 70, 361, 110, "a") + arr(422, 70, 572, 110, "a") +
                card2(18, 114, 210, 44, "1  Board", "cell free? place X", "b") +
                card2(256, 114, 210, 44, "2  WinEvaluator", "diag: 2 → 3 = N", "p") +
                card2(492, 114, 210, 44, "3  History stack", "push Move(X,2,2)", "b") +
                grid.map((row, r) => row.map((v, c) => card(78 + c * 32, 164 + r * 30, 28, 26, v, r === c ? "g" : v ? "b" : "s", 11)).join("")).join("") +
                arr(361, 162, 361, 196, "g") + card2(272, 200, 178, 46, "status = WON", "no more moves accepted", "g") +
                mid(597, 182, "undo() pops it and") + mid(597, 198, "lowers the counters");
        }, "The board never checks for a winner and the player never writes to the board", "g"),

        /* ---- Topic 16: thread-safe classes */
        "thread-safety-ladder-four-steps": diagram("Safety Ladder: Stop at the First Step That Works", 312, () => {
            const steps = [
                ["1 IMMUTABLE", "frozen Bounds(20,40)", "0 locks", "g"],
                ["2 CONFINED", "1 owner thread", "0 locks", "g"],
                ["3 GUARDED", "one lock per invariant", "lock", "a"],
                ["4 ATOMICS / CAS", "lock-free counter", "very subtle", "r"],
            ];
            return note(18, 26, "safest, easiest", "g") + note(702, 26, "hardest to get right", "r", "end") +
                arr(130, 22, 540, 22, "s") +
                steps.map(([name, ex, cost, k], i) => {
                    const x = 18 + i * 173, y = 172 - i * 40;
                    return card2(x, y, 165, 52, name, ex, k) + box(x, y + 58, 165, 250 - y - 58, "s", 6, 1) + mid(x + 82, y + 74, cost, k);
                }).join("");
        }, "Climb only when the step below cannot meet the need: no shared writes beats any lock", "g"),

        /* ---- Topic 17: synchronization */
        "one-lock-vs-striped-locks": diagram("Three Writers, Three Keys: One Lock vs Striped Locks", 300, () => {
            const writers = [["T1 key A", 0], ["T2 key B", 1], ["T3 key C", 2]];
            return panel(18, 14, 336, 230, "ONE COARSE LOCK", "r") +
                writers.map(([label, i]) => card(34, 60 + i * 52, 100, 34, label, i ? "s" : "a", 10.6) +
                    arr(138, 77 + i * 52, 204, 129, i ? "r" : "a", i ? "5 4" : "")).join("") +
                card2(208, 106, 130, 46, "1 lock", "held by T1", "a") +
                mid(186, 226, "T2 and T3 wait: 1 at a time", "r") +
                panel(366, 14, 336, 230, "4 STRIPE LOCKS", "g") +
                writers.map(([label, i]) => card(382, 48 + i * 44, 100, 34, label, "a", 10.6) + arr(486, 65 + i * 44, 546, 65 + i * 44, "g") +
                    card(550, 48 + i * 44, 136, 34, "stripe " + i, "g", 10.6)).join("") +
                card(550, 180, 136, 34, "stripe 3: idle", "s", 10.4) +
                mid(450, 232, "all 3 run at once", "g");
        }, "stripe = hash(key) % M: different stripes run in parallel; the same stripe still waits", "g"),

        /* ---- Topic 18: optimistic concurrency and idempotency */
        "occ-second-writer-conflicts": diagram("Optimistic Writes: Both Read v3, Only the First Commit Wins", 306, () => {
            return mid(110, 26, "Writer A", "a") + mid(360, 26, "Row (version)", "b") + mid(610, 26, "Writer B", "p") +
                card(300, 36, 120, 30, "v = 3", "b") +
                card(30, 76, 160, 30, "read: v3", "a") + card(530, 76, 160, 30, "read: v3", "p") +
                arr(296, 56, 194, 86, "s", "4 4") + arr(424, 56, 526, 86, "s", "4 4") +
                card(30, 130, 160, 30, "CAS(3 → 4)", "a") + arr(194, 145, 296, 145, "g") + card(300, 130, 120, 30, "v = 4", "g") +
                mid(110, 180, "COMMIT", "g", 11) + arr(360, 164, 360, 188, "s") +
                card(530, 192, 160, 30, "CAS(3 → 4)", "p") + arr(526, 207, 424, 207, "r") + card(300, 192, 120, 30, "v is 4, not 3", "r", 10.4) +
                mid(610, 242, "CONFLICT: read again", "r", 11);
        }, "No lock is held while thinking; the version check at write time stops the lost update", "p"),

        "idempotency-key-replay": diagram("Retry With the Same Key: the Card Is Charged Once", 284, () => {
            return mid(95, 26, "Client", "a") + mid(360, 26, "PaymentService", "p") + mid(622, 26, "Idempotency store", "b") +
                card(20, 40, 150, 32, "charge K-9, 50", "a") + arr(174, 56, 272, 56, "a") +
                card(276, 40, 168, 32, "K-9 new: charge", "p") + arr(448, 56, 540, 56, "g") +
                card2(544, 36, 158, 44, "K-9 saved", "TX-1, amt 50", "g") +
                arr(272, 100, 174, 100, "r", "5 4") + mid(224, 92, "reply lost", "r") +
                card(20, 140, 150, 32, "retry K-9, 50", "a") + arr(174, 156, 272, 156, "a") +
                card(276, 140, 168, 32, "K-9 seen: no charge", "p", 10.6) + curve("M 680 84 L 680 156 L 448 156", "b") + mid(494, 148, "TX-1", "b") +
                arr(360, 176, 360, 188, "g") + mid(360, 206, "returns the saved TX-1 to the client", "g") +
                mid(596, 106, "written together with", "") + mid(596, 121, "the charge", "");
        }, "Same key, same payload: replay the result. Same key, new amount: reject with 409.", "g"),

        /* ---- Topic 19: deadlocks and backpressure */
        "lock-order-breaks-the-cycle": diagram("Lock in ID Order and the Waiting Cycle Cannot Form", 300, () => {
            return panel(18, 14, 336, 230, "ARGUMENT ORDER: DEADLOCK", "r") +
                card2(34, 60, 126, 44, "T1: A → B", "holds A", "a") + card2(212, 60, 126, 44, "T2: B → A", "holds B", "p") +
                card(34, 170, 126, 34, "lock A", "a") + card(212, 170, 126, 34, "lock B", "p") +
                arr(97, 166, 97, 108, "a") + arr(275, 166, 275, 108, "p") +
                arr(150, 108, 232, 166, "r", "5 4") + arr(222, 108, 140, 166, "r", "5 4") +
                mid(186, 228, "each waits for the other, forever", "r") +
                panel(366, 14, 336, 230, "SORTED ORDER: A, THEN B", "g") +
                card2(382, 60, 126, 44, "T1: A → B", "holds A, then B", "g") + card2(560, 60, 126, 44, "T2: B → A", "waits for A", "s") +
                card(382, 170, 126, 34, "lock A", "g") + card(560, 170, 126, 34, "lock B", "g") +
                arr(430, 166, 430, 108, "g") + arr(564, 170, 490, 108, "g") +
                arr(622, 108, 508, 166, "s", "5 4") +
                mid(534, 228, "T1 finishes, then T2 runs", "g");
        }, "Every thread sorts the IDs first: no one can hold B while waiting for A", "g"),

        "bounded-queue-backpressure": diagram("Queue Full at 3: Choose What Happens to Job 7", 290, () => {
            const opts = [
                ["block", "producer waits for a free slot", "pipelines", "b"],
                ["reject", "QueueFullError → HTTP 429 / 503", "web requests", "a"],
                ["drop oldest", "job 4 is thrown away, 7 goes in", "metrics", "r"],
            ];
            return card2(18, 100, 130, 48, "Producer", "sends job 7", "a") + arr(152, 124, 186, 124, "a") +
                mid(250, 88, "queue, max_size = 3") + cells(["6", "5", "4"], 190, 108, 42, { k: "p" }) +
                arr(316, 124, 340, 124, "g") + mid(250, 162, "slow consumer takes 4 next") +
                opts.map(([name, what, use, k], i) => {
                    const y = 30 + i * 70;
                    return card2(424, y, 278, 48, name, what, k) + note(424, y + 62, "fits " + use);
                }).join("") +
                seg(344, 124, 384, 124, "s") + seg(384, 54, 384, 194, "s") +
                [54, 124, 194].map((y) => arr(384, y, 420, y, "s")).join("") +
                mid(250, 210, "no limit: memory grows until the crash", "r");
        }, "Always bound the queue and say what happens when it is full", "a"),

        /* ---- Topic 20: events and resilience */
        "circuit-breaker-three-states": diagram("A Circuit Breaker Has Three States and One Probe Out of OPEN", 290, () =>
            card2(30, 60, 170, 54, "CLOSED", "calls go through", "g") +
            card2(520, 60, 170, 54, "OPEN", "fail fast, no call", "r") +
            card2(275, 180, 170, 54, "HALF_OPEN", "let 1 probe through", "a") +
            arr(204, 76, 516, 76, "r") + mid(360, 68, "3rd failure in a row (threshold = 3)", "r") +
            curve("M 605 118 C 605 190, 540 206, 451 206", "a") + mid(628, 180, "cooldown of", "a") + mid(628, 195, "30 s is over", "a") +
            curve("M 271 206 C 180 206, 115 190, 115 120", "g") + mid(92, 180, "probe", "g") + mid(92, 195, "succeeds", "g") +
            curve("M 410 176 C 420 130, 450 100, 516 98", "r", "5 4") + mid(382, 134, "probe fails:", "r") + mid(382, 149, "open again", "r"),
        "While OPEN the dead service gets no traffic, and the callers' threads stay free", "a"),

        "outbox-relay-crash-safe": diagram("Outbox: Save the Order and Its Event in One Transaction", 292, () =>
            panel(18, 24, 260, 178, "ONE DATABASE TRANSACTION", "g") +
            card2(36, 68, 224, 44, "orders", "O-7 → confirmed", "b") +
            card2(36, 136, 224, 44, "outbox", "E-1 OrderConfirmed, unsent", "p") +
            card2(336, 136, 130, 44, "Relay", "reads unsent", "a") +
            arr(264, 158, 332, 158, "a") +
            card2(548, 136, 154, 44, "Receiver", "remembers E-1", "g") +
            arr(470, 150, 544, 150, "a") + mid(507, 142, "send E-1", "a") +
            arr(470, 170, 544, 170, "r", "5 4") + mid(507, 188, "again?", "r") +
            mid(499, 70, "the relay can crash after sending, before marking E-1 sent", "r") +
            mid(499, 90, "so E-1 may arrive twice", "r") +
            mid(625, 214, "second E-1 is ignored", "g"),
        "A crash can delay the event but never lose it; receivers skip IDs they have already seen", "g"),

        /* ---- Topic 21: in-memory cache */
        "sharded-cache-lru-lfu": diagram("One Key Goes to One Shard; Its Policy Picks Who Is Evicted", 318, () =>
            card2(18, 98, 112, 48, "get(\"u42\")", "the key", "a") + arr(134, 122, 166, 122, "a") +
            card2(170, 98, 138, 48, "hash(key) % 16", "say it gives 2", "p") + arr(312, 122, 344, 122, "a") +
            ["shard 0", "shard 1", "shard 2", "shard 15"].map((s, i) => card(348, 40 + i * 48, 88, 34, s, i === 2 ? "a" : "s")).join("") +
            mid(380, 228, "own lock, store, policy") +
            seg(440, 153, 453, 153, "a") + seg(453, 74, 453, 199, "a") + arr(453, 74, 463, 74, "a") + arr(453, 199, 463, 199, "a") +
            panel(466, 18, 236, 112, "IF POLICY = LRU", "b") +
            cells(["C", "B", "A"], 514, 58, 50, { hl: { 2: "r" } }) +
            mid(537, 108, "newest", "b") + mid(637, 108, "evict next", "r") +
            panel(466, 140, 236, 118, "IF POLICY = LFU", "p") +
            note(480, 193, "freq 1", "p") + card(540, 176, 60, 28, "k1", "r") + card(628, 176, 60, 28, "k3", "p") + arr(624, 190, 604, 190, "p") +
            note(480, 231, "freq 3", "p") + card(540, 214, 60, 28, "k2", "p") +
            mid(670, 231, "evict k1", "r") +
            mid(170, 190, "A hit on a key in shard 2 never") + mid(170, 206, "waits for a lock of shard 0"),
        "LRU evicts the oldest use; LFU evicts the oldest key in the lowest count: both O(1)", "b"),

        /* ---- Topic 22: rate limiter */
        "rate-limit-three-algorithms": diagram("Three Limiters Remember Different Things About Past Requests", 344, () =>
            panel(18, 14, 222, 270, "TOKEN BUCKET", "g") +
            mid(129, 66, "cap 5, refill 1 per second") +
            cells(["●", "●", "○", "○", "○"], 37, 84, 38, { k: "s", hl: { 0: "g", 1: "g" } }) +
            mid(129, 140, "2 tokens left", "g") + mid(129, 176, "request takes 1", "w") + mid(129, 194, "→ allow, 1 left", "g") +
            mid(129, 236, "stores 2 numbers:") + mid(129, 252, "tokens, last_ts") + mid(129, 270, "bursts up to 5", "a") +
            panel(249, 14, 222, 270, "SLIDING WINDOW LOG", "b") +
            mid(360, 66, "limit 3 per 10 s, now = 20") +
            cells(["8", "12", "15", "19"], 278, 84, 42, { hl: { 0: "s" } }) +
            mid(296, 140, "drop", "r") + mid(381, 140, "keep 3", "b") +
            mid(360, 176, "8 <= 20 − 10: removed", "w") + mid(360, 194, "3 in window → reject 20", "r") +
            mid(360, 236, "stores one timestamp") + mid(360, 252, "per allowed request") + mid(360, 270, "exact, more memory", "a") +
            panel(480, 14, 222, 270, "SLIDING COUNTER", "p") +
            mid(591, 66, "limit 10, 25% into window") +
            card2(496, 82, 90, 44, "previous", "8", "s") + card2(596, 82, 90, 44, "current", "3", "p") +
            mid(591, 150, "weight of previous: 75%", "w") + mid(591, 176, "8 × 0.75 + 3 = 9", "p") + mid(591, 194, "9 < 10 → allow", "g") +
            mid(591, 236, "stores 2 counters") + mid(591, 252, "per key") + mid(591, 270, "close to exact", "a"),
        "Token bucket allows bursts, the log is exact, the counter is cheap and nearly exact", "p"),

        /* ---- Topic 23: logging */
        "async-log-pipeline-two-sinks": diagram("The App Thread Only Queues the Record; a Flusher Does the Slow I/O", 320, () =>
            panel(18, 14, 684, 100, "APP THREAD (returns in microseconds)", "a") +
            card2(32, 54, 176, 46, "logger.error", "\"db down\", host db1", "a") + arr(212, 77, 252, 77, "a") +
            card2(256, 54, 160, 46, "level filter", "ERROR >= INFO", "p") + arr(420, 77, 460, 77, "a") +
            card2(464, 54, 224, 46, "LogRecord", "immutable, then return", "b") +
            curve("M 576 104 L 576 134 L 186 134 L 186 152", "a") +
            panel(18, 156, 684, 112, "BACKGROUND THREAD", "g") +
            card2(32, 202, 190, 46, "bounded queue", "cap = 1024", "a") + arr(226, 225, 260, 225, "g") +
            card2(264, 202, 120, 46, "flusher", "batches", "g") +
            arr(388, 214, 448, 206, "g") + arr(388, 236, 448, 246, "g") +
            card(452, 190, 236, 30, "ConsoleSink: text", "b", 10.6) +
            card(452, 232, 236, 30, "AlertSink: JSON, ERROR only", "r", 10.6),
        "Queue full? Drop DEBUG and INFO, count the drops, keep ERROR: never block or run out of memory", "a"),

        /* ---- Topic 24: task scheduler */
        "scheduler-heap-dispatch-workers": diagram("The Dispatcher Sleeps Until the Top of the Heap Is Due", 318, () =>
            mid(125, 28, "min-heap, now = 10", "b") +
            card2(70, 40, 110, 46, "J2", "run_at 12", "a") +
            card2(18, 122, 100, 46, "J1", "run_at 15", "b") + card2(132, 122, 100, 46, "J3", "run_at 30", "b") +
            seg(104, 90, 68, 118, "b") + seg(146, 90, 182, 118, "b") +
            arr(184, 62, 286, 62, "a") + mid(235, 52, "peek top", "a") +
            card2(290, 40, 150, 46, "Dispatcher", "cond.wait(2)", "p") +
            arr(444, 62, 500, 62, "g") + mid(472, 52, "at 12", "g") +
            card2(504, 40, 198, 46, "bounded ready queue", "J2", "g") +
            arr(603, 90, 603, 122, "g") +
            panel(504, 126, 198, 106, "WORKERS 1..W", "g") +
            card(520, 170, 74, 34, "W1: J2", "g") + card(612, 170, 74, 34, "W2 idle", "s", 10.4) +
            card2(266, 148, 198, 46, "schedule(J4, delay 1)", "run_at 11 → new top", "a") +
            arr(365, 144, 365, 90, "a") + mid(420, 120, "notify()", "a") +
            mid(365, 224, "cancel(J1) only sets a flag;") + mid(365, 240, "it is skipped when popped"),
        "Only workers run callbacks, so one slow task never delays the next due task", "g"),

        /* ---- Topic 25: pub/sub */
        "topic-log-group-offsets": diagram("One Append-Only Log; Each Group Keeps Its Own Bookmark", 310, () =>
            note(24, 92, "topic", "b") + note(24, 108, "\"orders\"", "b") +
            ["Ord1", "Ord2", "Ord3", "Ord4"].map((m, i) => mid(146 + i * 96, 68, "offset " + i) + card(102 + i * 96, 76, 88, 40, m, "b")).join("") +
            card(486, 76, 88, 40, "next", "s") +
            card2(596, 74, 106, 44, "publish", "appends at 4", "a") + arr(592, 96, 578, 96, "a") +
            card2(152, 160, 180, 46, "group billing", "next_offset = 1", "p") + arr(242, 156, 242, 120, "p") +
            card2(360, 160, 180, 46, "group email", "next_offset = 3", "g") + arr(434, 156, 434, 120, "g") +
            curve("M 400 210 L 400 230 L 150 230 Q 140 230 140 220 L 140 122", "r", "5 4") + mid(360, 250, "email: reset_offset 0 replays all", "r") +
            mid(620, 178, "reading never") + mid(620, 194, "deletes a message"),
        "A slow group lags behind without blocking the publisher or the other groups", "b"),

        /* ---- Topic 26: rules engine */
        "spec-tree-then-rule-pipeline": diagram("A Spec Tree Answers Yes or No; the Pipeline Applies the Discounts", 340, () =>
            mid(170, 24, "cart $120, not VIP, first order", "w") +
            seg(150, 72, 90, 108, "g") + seg(190, 72, 242, 108, "g") + seg(222, 142, 186, 184, "s") + seg(262, 142, 292, 184, "g") +
            card2(125, 38, 90, 38, "AND", "true", "g") +
            card2(28, 108, 126, 38, "MinCart(100)", "true", "g") +
            card2(200, 108, 90, 38, "OR", "true", "g") +
            card2(128, 184, 100, 38, "IsVIP", "false", "s") +
            card2(246, 184, 100, 38, "FirstOrder", "true", "g") +
            mid(186, 252, "eligibility only: no money changes here") +
            seg(366, 24, 366, 270, "s", "4 4") +
            card(440, 30, 200, 34, "subtotal $120", "b") + arr(540, 68, 540, 90, "a") +
            card2(440, 94, 200, 46, "Rule 1: 15%, max $30", "spec true → −$18", "g") + arr(540, 144, 540, 166, "a") +
            card2(440, 170, 200, 46, "Rule 2: $5, stackable", "spec true → −$5", "g") + arr(540, 220, 540, 232, "a") +
            card(440, 236, 200, 34, "breakdown: total $97", "a") +
            mid(676, 122, "102", "a") + mid(676, 198, "97", "a"),
        "Keep the question, the discount and the stacking policy apart, and report every applied rule", "p"),

        /* ---- Topic 27: elevator */
        "hall-call-dispatch-costs": diagram("Hall Call at Floor 6 Going UP: the Lowest Cost Car Wins", 320, () =>
            card2(18, 100, 120, 48, "HallButton", "floor 6, UP", "a") + arr(142, 124, 170, 124, "a") +
            card2(174, 100, 130, 48, "Dispatcher", "scores each car", "p") +
            seg(308, 124, 330, 124, "s") + seg(330, 52, 330, 208, "s") +
            arr(330, 52, 356, 52, "g") + arr(330, 130, 356, 130, "s") + arr(330, 208, 356, 208, "s") +
            card2(360, 28, 190, 48, "Car A: at 3, UP", "cost 6 − 3 = 3", "g") + note(560, 56, "← picked", "g") +
            card2(360, 106, 190, 48, "Car B: at 10, IDLE", "cost 10 − 6 = 4", "s") +
            card2(360, 184, 190, 48, "Car C: at 7, DOWN to 2", "cost 5 + 4 = 9", "s") +
            panel(560, 90, 142, 116, "CAR A STOPS", "b") +
            mid(631, 138, "up_stops (min)", "b") + mid(631, 154, "5, 6, 8", "w") +
            mid(631, 178, "down_stops (max)", "p") + mid(631, 194, "2", "w") +
            mid(160, 190, "A car in MAINTENANCE or") + mid(160, 206, "overloaded is skipped"),
        "The dispatcher only picks a car; each car orders its own stops and sweeps with LOOK", "b"),

        /* ---- Topic 28: movie booking */
        "seat-hold-late-payment": diagram("A Payment That Arrives After the Hold Expired Must Be Refunded", 308, () => {
            const X = (t) => 120 + t * 0.92;
            return note(20, 62, "Seat A1", "w") +
                card(X(0), 40, X(300) - X(0) - 4, 36, "HELD by U1, exp = 300", "a") +
                card(X(301), 40, X(520) - X(301) - 4, 36, "HELD by U2, exp = 601", "p") +
                card(X(520), 40, 100, 36, "BOOKED U2", "g") +
                seg(X(0), 100, 696, 100, "s") +
                [[0, "t = 0"], [300, "300"], [520, "520"]].map(([t, s]) => seg(X(t), 95, X(t), 105, "s") + mid(X(t), 122, s)).join("") +
                note(20, 160, "User 1", "a") + note(20, 222, "User 2", "p") +
                card2(120, 136, 130, 42, "try_hold A1", "t = 0", "a") + arr(150, 132, 150, 82, "a") +
                card2(300, 200, 130, 42, "try_hold A1", "t = 301", "p") + arr(X(301) + 10, 196, X(301) + 10, 82, "p") +
                card2(424, 136, 146, 42, "confirm (late)", "t = 302 → reject", "r") + arr(484, 132, 450, 82, "r", "5 4") +
                arr(574, 157, 586, 157, "r") + card(590, 140, 62, 34, "refund", "r") +
                card2(562, 200, 140, 42, "confirm", "t = 520 < 601", "g") + arr(672, 196, 672, 82, "g") +
                mid(186, 222, "at t >= 300 the hold is dead");
        }, "Check expiry and owner inside the lock at confirm time; never trust the earlier hold", "r"),

        /* ---- Topic 29: interval reservation */
        "half-open-interval-overlap": diagram("Half-Open [start, end): Touching Stays Are Fine, Crossing Ones Clash", 300, () => {
            const X = (d) => 150 + (d - 1) * 100;
            return seg(X(1), 36, X(6), 36, "s") + [1, 2, 3, 4, 5, 6].map((d) => seg(X(d), 32, X(d), 42, "s") + mid(X(d), 24, "day " + d)).join("") +
                note(20, 70, "A [1, 4)", "b") + card(X(1), 48, 296, 34, "Guest A: nights 1, 2, 3", "b") +
                note(20, 124, "B [4, 6)", "g") + card(X(4), 102, 196, 34, "Guest B: nights 4, 5", "g") +
                mid(300, 124, "4 < 4 is false → no overlap", "g") +
                note(20, 196, "C [3, 5)", "r") + card(X(3), 174, 196, 34, "Guest C: nights 3, 4", "r") +
                mid(230, 196, "3 < 4 and 1 < 5 → clash", "r") +
                mid(450, 228, "C is rejected: night 3 is already taken by A", "r");
        }, "Overlap means a.start < b.end and b.start < a.end; checkout day equals next check-in day", "g"),

        /* ---- Topic 30: ride hailing */
        "ride-grid-search-and-trip-fsm": diagram("Search Only the 3×3 Cells Around the Rider, Then Track the Trip", 334, () => {
            let grid = "";
            for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) grid += box(33 + c * 74, 46 + r * 62, 72, 60, r === 1 && c === 1 ? "a" : "b", 4, 1.2);
            return grid +
                mid(143, 126, "rider (5,5)", "a", 9.4) + mid(143, 142, "D1 (2,3)", "g", 9.4) + mid(143, 158, "D3 (8,9)", "g", 9.4) +
                mid(143, 250, "cell_size 10: rider in cell (0,0)") + mid(143, 266, "D2 (50,50) is never looked at", "r") +
                seg(290, 24, 290, 270, "s", "4 4") +
                card2(316, 70, 110, 46, "REQUESTED", "waiting", "b") + arr(430, 93, 452, 93, "a") +
                card2(456, 70, 110, 46, "ASSIGNED", "D1 claimed", "a") + arr(570, 93, 592, 93, "a") +
                card2(596, 70, 108, 46, "IN_PROGRESS", "riding", "p") +
                mid(441, 56, "assign", "a") + mid(581, 56, "start", "a") +
                arr(650, 120, 650, 182, "g") + mid(674, 154, "end", "g") +
                card2(596, 186, 108, 46, "COMPLETED", "D1 free again", "g") +
                arr(371, 120, 430, 182, "r", "5 4") + arr(511, 120, 462, 182, "r", "5 4") +
                mid(445, 144, "cancel", "r") +
                card2(384, 186, 130, 46, "CANCELLED", "releases driver", "r") +
                mid(505, 258, "claiming D1 is atomic: one trip per driver", "w");
        }, "The grid limits who is checked; the trip state machine limits what can happen next", "b"),

        /* ---- Topics 31-41 */
        "delivery-order-lifecycle": diagram("A Paid Order Either Moves Forward or Gets Refunded", 270, () =>
            card2(20, 46, 112, 46, "CREATED", "pizza at $12", "b") + arr(134, 69, 154, 69, "a") +
            card2(158, 46, 112, 46, "PAID", "price frozen", "a") + arr(272, 69, 292, 69, "a") +
            card2(296, 46, 112, 46, "PREPARING", "kitchen", "a") + arr(410, 69, 430, 69, "a") +
            card2(434, 46, 112, 46, "PICKED_UP", "courier", "a") + arr(548, 69, 568, 69, "a") +
            card2(572, 46, 128, 46, "DELIVERED", "bill still $12", "g") +
            mid(144, 34, "pay") + mid(282, 34, "accept") + mid(420, 34, "pick up") + mid(558, 34, "deliver") +
            arr(214, 96, 214, 154, "r") + note(224, 128, "reject or timeout", "r") +
            card2(150, 158, 128, 46, "REFUNDED", "auto refund $12", "r") +
            seg(372, 96, 372, 130, "p", "5 4") + seg(364, 130, 512, 130, "p", "5 4") +
            arr(364, 130, 364, 154, "p", "5 4") + arr(512, 130, 512, 154, "p", "5 4") +
            note(522, 134, "OrderAccepted event", "p") +
            card2(300, 158, 128, 46, "CourierMatcher", "find a courier", "p") +
            card2(442, 158, 140, 46, "CustomerNotifier", "tell the customer", "p"),
        "Each actor moves the order one step; side effects listen to events", "a"),

        "splitwise-net-balances": diagram("Settle Net Balances, Not Every IOU", 300, () =>
            panel(18, 14, 300, 232, "3 IOUs IN A CIRCLE", "s") +
            net({ A: [168, 82, "A", "b"], B: [236, 170, "B", "b"], C: [100, 170, "C", "b"] }, [["A", "B", "a"], ["B", "C", "a"], ["C", "A", "a"]], true) +
            mid(232, 120, "$10", "a") + mid(168, 188, "$10", "a") + mid(108, 120, "$10", "a") +
            mid(168, 216, "each: +10 and -10 = 0") + mid(168, 234, "0 transfers needed", "g") +
            panel(334, 14, 368, 232, "TWO DEBTORS, ONE CREDITOR", "g") +
            card2(352, 64, 116, 46, "Deb1", "net -600", "r") + card2(352, 150, 116, 46, "Deb2", "net -400", "r") +
            card2(568, 107, 116, 46, "Cred", "net +1000", "g") +
            arr(472, 87, 564, 120, "g") + arr(472, 173, 564, 140, "g") +
            mid(522, 88, "pays 600", "g") + mid(522, 180, "pays 400", "g") +
            mid(518, 224, "-600 - 400 + 1000 = 0", "w"),
        "Balances always add up to 0, and U people need at most U - 1 transfers", "g"),

        "ledger-append-reversal": diagram("Fix a Wrong Transfer by Adding an Entry, Not Editing", 280, () => {
            const row = (y, id, a, b, ab, bb, k) =>
                card(20, y, 150, 40, id, k) + card(184, y, 120, 40, a, k) + card(316, y, 120, 40, b, k) +
                card(490, y, 100, 40, ab, "b") + card(600, y, 100, 40, bb, "b");
            return mid(95, 34, "ledger entry") + mid(244, 34, "Alice leg") + mid(376, 34, "Bob leg") +
                mid(540, 34, "Alice has") + mid(650, 34, "Bob has") +
                card(20, 46, 150, 40, "start", "s") + card(490, 46, 100, 40, "2000", "b") + card(600, 46, 100, 40, "1000", "b") +
                row(100, "#42 pay", "-500", "+500", "1500", "1500", "a") +
                row(154, "#43 reverse", "+500", "-500", "2000", "1000", "p") +
                mid(310, 216, "#42 is still there, so the history explains every cent", "g") +
                seg(463, 40, 463, 196, "s", "4 4");
        }, "Legs of one entry add up to 0; posted rows are never updated or deleted", "g"),

        "atm-greedy-gets-stuck": diagram("Paying $60 from {50: 1, 20: 3}: Greedy Fails", 290, () =>
            panel(18, 14, 336, 222, "GREEDY: BIGGEST NOTE FIRST", "r") +
            card(34, 70, 80, 38, "need 60", "b") + arr(118, 89, 144, 89, "a") +
            card(148, 70, 70, 38, "take 50", "a") + arr(222, 89, 248, 89, "r") +
            card(252, 70, 86, 38, "10 left", "r") +
            mid(186, 144, "no 10 note, and a 20 is too big") + mid(186, 172, "REFUSED, although cash is there", "r") +
            panel(366, 14, 336, 222, "BACKTRACK: TRY SKIPPING 50", "g") +
            card(382, 70, 80, 38, "need 60", "b") + arr(466, 89, 480, 89, "g") +
            card(484, 70, 56, 38, "20", "g") + card(548, 70, 56, 38, "20", "g") + card(612, 70, 56, 38, "20", "g") +
            mid(534, 144, "20 + 20 + 20 = 60") + mid(534, 172, "PAID: 50 stays in the cassette", "g"),
        "Greedy can miss a valid plan; bounded DP or backtracking finds it if one exists", "a"),

        "chess-pinned-rook-filter": diagram("A Pinned Rook: Try the Move, Test the King, Undo", 300, () => {
            const row = ["wK", "wR", "", "", "bR"];
            let s = mid(134, 30, "row 0 of the board");
            row.forEach((v, i) => { s += card(34 + i * 40, 42, 36, 34, v || "·", i === 0 ? "b" : i === 1 ? "a" : i === 4 ? "r" : "s", 11) + mid(52 + i * 40, 94, "c" + i); });
            return s + card2(272, 36, 190, 46, "Stage 1: Rook moves", "geometry only", "p") + arr(236, 59, 268, 59, "a") +
                arr(330, 86, 200, 126, "a") + arr(405, 86, 520, 126, "a") +
                card2(100, 130, 200, 46, "to (1,1)", "leaves row 0", "a") +
                card2(420, 130, 200, 46, "to (0,2)", "stays on row 0", "a") +
                arr(200, 180, 200, 196, "r") + arr(520, 180, 520, 196, "g") +
                card2(100, 200, 200, 46, "king in check? yes", "undo, drop the move", "r") +
                card2(420, 200, 200, 46, "king in check? no", "undo, keep the move", "g") +
                mid(360, 228, "Stage 2");
        }, "Pieces know only how they walk; one king-safety filter handles every pin", "p"),

        "fs-tree-composable-search": diagram("One Tree Walk, Any Filter: .log AND Size >= 1000", 296, () =>
            card2(296, 14, 128, 44, "/", "folder", "a") +
            seg(330, 58, 208, 100, "a") + seg(390, 58, 520, 100, "s") +
            card2(144, 102, 128, 44, "logs/", "folder", "a") +
            card2(456, 102, 140, 44, "README.md", "1500 B: not .log", "s") +
            seg(180, 146, 114, 188, "a") + seg(236, 146, 312, 188, "s") +
            card2(46, 190, 136, 44, "app.log", "2048 B: match", "g") +
            card2(244, 190, 136, 44, "tiny.log", "100 B: too small", "s") +
            panel(430, 168, 270, 72, "spec", "p") +
            mid(565, 222, "Ext(.log) & MinSize(1000)", "p", 11),
        "Folders and files share one node type; the filter is passed in, not hard-coded", "g"),

        "editor-undo-redo-stacks": diagram("Undo Moves a Command Across; a New Edit Clears Redo", 290, () => {
            const row = (y, step, text, undo, redo, k) =>
                note(20, y + 24, step, "w") + card(140, y, 80, 38, text, "b") + card(240, y, 260, 38, undo, k) +
                card(520, y, 180, 38, redo, redo === "empty" ? "s" : "p");
            return mid(180, 30, "text") + mid(370, 30, "undo_stack") + mid(610, 30, "redo_stack") +
                row(42, "2 inserts", "Hi!", 'ins(0,"Hi")  ins(2,"!")', "empty", "a") +
                row(94, "undo()", "Hi", 'ins(0,"Hi")', 'ins(2,"!")', "a") +
                row(146, "type ?", "Hi?", 'ins(0,"Hi")  ins(2,"?")', "empty", "g") +
                mid(360, 214, "the old \"!\" can no longer be redone: history took a new branch", "r");
        }, "Each command stores only its own change and knows how to reverse it", "a"),

        "vote-toggle-deltas": diagram("One Vote per User: the Score Changes by the Difference", 250, () =>
            card2(60, 80, 130, 46, "no vote", "0", "s") +
            card2(300, 80, 130, 46, "upvote", "+1", "g") +
            card2(540, 80, 130, 46, "downvote", "-1", "r") +
            arr(194, 92, 296, 92, "g") + mid(245, 80, "up: +1", "g") +
            arr(296, 116, 194, 116, "s") + mid(245, 134, "up again: -1") +
            arr(434, 92, 536, 92, "r") + mid(485, 80, "down: -2", "r") +
            arr(536, 116, 434, 116, "g") + mid(485, 134, "up: +2", "g") +
            curve("M 110 130 C 150 190, 560 190, 605 131", "r") + mid(360, 192, "down from no vote: -1", "r"),
        "Store votes[(user, post)]; delta = new value - old value, so no double count", "p"),

        "test-double-ladder": diagram("Prefer the Highest Rung That Can Do the Job", 290, () => {
            const rows = [["1. Real domain objects", "no double needed", "g"], ["2. In-memory Fakes", "behave like the real port", "g"],
                ["3. Stubs", "canned reply, e.g. 503", "a"], ["4. Interaction mocks", "break on refactor", "r"]];
            return rows.map(([a, b, k], i) => card(60, 24 + i * 52, 250, 40, a, k) + card(326, 24 + i * 52, 250, 40, b, k)).join("") +
                arr(624, 34, 624, 214, "s") + mid(656, 110, "more") + mid(656, 126, "brittle");
        }, "Test what the code does through its interface, not which methods it called", "g"),

        "expand-contract-charge-api": diagram("Change charge(cents) in 3 Releases, Breaking No One", 290, () => {
            const col = (x, title, k) => panel(x, 14, 216, 228, title, k);
            return col(18, "v1: LEGACY", "s") + col(252, "v2: EXPAND + MIGRATE", "a") + col(486, "v3: CONTRACT", "g") +
                card2(48, 60, 156, 46, "old callers", "charge(500)", "b") + arr(126, 110, 126, 166, "s") +
                card2(48, 170, 156, 46, "charge(cents)", "the only method", "s") +
                card2(266, 60, 88, 46, "old", "charge", "b") + card2(366, 60, 88, 46, "moved", "new API", "g") +
                arr(310, 110, 310, 126, "a") + card2(266, 130, 136, 36, "charge(cents)", "logs deprecated", "a") +
                arr(334, 170, 334, 188, "a") + arr(430, 110, 430, 188, "g") +
                card2(266, 192, 188, 42, "charge_money", "one real logic", "g") +
                card2(516, 60, 156, 46, "all callers", "Money(500)", "g") + arr(594, 110, 594, 166, "g") +
                card2(516, 170, 156, 46, "charge_money", "old one removed", "g");
        }, "Remove the old method only after telemetry shows zero callers", "a"),

        "lld-six-step-workflow": diagram("Six Steps, Shown on Movie Seat Booking", 270, () =>
            card2(20, 34, 200, 52, "1. Scope + verbs", "hold, confirm, cancel", "b") + arr(224, 60, 256, 60, "a") +
            card2(260, 34, 200, 52, "2. Invariants", "never sell A1 twice", "r") + arr(464, 60, 496, 60, "a") +
            card2(500, 34, 200, 52, "3. What will change", "pricing rule", "p") + arr(600, 90, 600, 138, "a") +
            card2(500, 142, 200, 52, "4. Data + ports", "seat map, Clock", "p") + arr(496, 168, 464, 168, "a") +
            card2(260, 142, 200, 52, "5. Vertical slice", "hold → confirm runs", "g") + arr(256, 168, 224, 168, "a") +
            card2(20, 142, 200, 52, "6. Attack it", "two users, retries", "a") +
            mid(360, 214, "first pick the archetype: here, booking under contention"),
        "Invariants come before classes: they decide the boundaries and the locks", "b"),

        "secret-box-deep-vs-shallow": diagram("Deep Box: Small Lid, Secrets Inside", 290, () =>
            panel(18, 14, 336, 222, "GOOD: TALL AND NARROW", "g") +
            card(126, 54, 120, 30, "2 methods", "a") + box(126, 90, 120, 134, "g") +
            mid(186, 122, "hidden:", "g") + mid(186, 146, "storage layout", "w") + mid(186, 168, "price formula", "w") + mid(186, 190, "vendor SDK", "w") +
            panel(366, 14, 336, 222, "SMELL: WIDE AND SHALLOW", "r") +
            card(386, 54, 296, 30, "12 pass-through methods", "r") + box(386, 90, 296, 40, "r") +
            mid(534, 114, "thin: leaks its internal format", "w") +
            arr(450, 172, 450, 135, "r") + arr(534, 172, 534, 135, "r") + arr(618, 172, 618, 135, "r") +
            card(402, 176, 86, 32, "caller A", "s") + card(492, 176, 86, 32, "caller B", "s") + card(582, 176, 86, 32, "caller C", "s") +
            mid(534, 226, "all 3 must know the format", "r"),
        "One volatile decision lives in one box; if 3 boxes change, it has leaked", "g"),

        "aggregate-vault-id-only": diagram("Go Through the Root; Point to Other Vaults by ID", 290, () =>
            `<rect x="170" y="30" width="220" height="200" rx="12" fill="none" stroke="#e0af68" stroke-width="1.8" stroke-dasharray="7 5"/>` +
            `<rect x="480" y="30" width="220" height="200" rx="12" fill="none" stroke="#8cc8ff" stroke-width="1.8" stroke-dasharray="7 5"/>` +
            mid(280, 52, "Order vault", "a") + mid(590, 52, "Customer vault", "b") +
            card2(20, 66, 110, 46, "caller", "add item", "b") + arr(134, 89, 196, 89, "g") +
            card2(200, 66, 160, 46, "Order (root)", "the only door", "a") + arr(280, 116, 280, 160, "a") +
            card(200, 164, 160, 40, "OrderLine[]", "a") +
            arr(75, 184, 154, 184, "r", "5 4") + mid(75, 172, "edit a line", "r") + mid(75, 206, "directly: NO", "r") +
            card2(510, 66, 160, 46, "Customer (root)", "id = c7", "b") +
            arr(364, 89, 506, 89, "p", "5 4") + mid(435, 76, "customer_id", "p") + mid(435, 108, '"c7"', "p"),
        "Rules stay true inside one vault; vaults share only IDs, never objects", "a"),

        "seat-contention-timeline": diagram("Hold Under the Lock, Pay Outside It", 330, () => {
            const lane = (x, label, k) => card(x - 70, 14, 140, 32, label, k) + seg(x, 50, x, 272, "s", "4 4");
            const msg = (y, x1, x2, s, k) => arr(x1, y, x2, y, k) + mid((x1 + x2) / 2, y - 7, s, k);
            return lane(130, "Thread A", "a") + lane(360, "Seat A1", "b") + lane(590, "Thread B", "p") +
                msg(80, 134, 356, "lock(A1)", "a") + msg(112, 134, 356, "hold(exp = 60)", "a") + msg(144, 134, 356, "unlock(A1)", "a") +
                box(56, 160, 148, 92, "s") + mid(130, 202, "slow payment") + mid(130, 220, "no lock held") +
                msg(188, 586, 364, "lock(A1)", "p") + msg(220, 586, 364, "sees HELD: fail", "r") + msg(252, 586, 364, "unlock(A1)", "p");
        }, "Keep the lock only for check-and-change; the HELD state protects the seat", "b"),

        "machine-coding-60-minutes": diagram("A 60-Minute Round: Most Time Goes to Running Code", 240, () => {
            const parts = [[0, 7, "scope", "b"], [7, 15, "sketch", "p"], [15, 40, "build the working slice", "g"], [40, 52, "edge cases", "a"], [52, 60, "verify", "b"]];
            const X = (m) => 30 + m * 11;
            return parts.map(([a, b, s, k]) => card(X(a), 60, X(b) - X(a) - 3, 56, s, k, 11) + mid((X(a) + X(b)) / 2, 138, b - a + " min", k)).join("") +
                [0, 7, 15, 40, 52, 60].map((m) => mid(X(m), 46, m)).join("") +
                mid(360, 172, "from minute 15 on, run a driver script every 10 minutes", "w");
        }, "Working core first, extensions second: something should always run", "g"),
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
