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
