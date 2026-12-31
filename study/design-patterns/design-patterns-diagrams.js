/* ==========================================================================
   Design Patterns Course - whiteboard SVG diagrams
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
        /* ---- 1. What a design pattern is */
        "pattern-vs-library-framework": diagram("A Pattern Is an Idea You Write Again — Not Code You Import", 290, () => {
            let s = panel(18, 14, 216, 220, "LIBRARY", "b") + panel(252, 14, 216, 220, "FRAMEWORK", "b") + panel(486, 14, 216, 220, "PATTERN", "g");
            s += card2(46, 58, 160, 44, "your code", "checkout.py", "a") + arr(126, 102, 126, 146, "a") + note(136, 128, "calls");
            s += card2(46, 150, 160, 44, "requests.get()", "library code", "b") + mid(126, 218, "code you call");
            s += card2(280, 58, 160, 44, "FastAPI", "framework code", "b") + arr(360, 102, 360, 146, "a") + note(370, 128, "calls");
            s += card2(280, 150, 160, 44, "your handler", "@app.get(\"/orders\")", "a") + mid(360, 218, "code that calls you");
            s += pill(524, 54, 140, 30, "idea: Observer", "p");
            s += arr(570, 84, 548, 124, "p", "4 3") + arr(618, 84, 640, 124, "p", "4 3");
            s += card2(498, 128, 92, 48, "Python", "your code", "a") + card2(598, 128, 92, 48, "TypeScript", "your code", "a");
            s += mid(594, 202, "same idea, written twice,") + mid(594, 218, "zero shared lines");
            return s;
        }, "Library: you call it. Framework: it calls you. Pattern: you write it again, adapted each time.", "g"),

        "gof-catalog-by-purpose": diagram("The GoF Catalog — 23 Patterns, Only 4 Rely on Inheritance", 292, () => {
            const rows = [
                ["Creational", "how objects get created", 5, 1, "Factory Method"],
                ["Structural", "how objects are put together", 7, 1, "Adapter (class form)"],
                ["Behavioural", "how objects split up work", 11, 2, "Interpreter, Template Method"],
            ];
            let s = "";
            rows.forEach(([name, what, total, byClass, names], r) => {
                const y = 22 + r * 60;
                s += note(18, y + 14, name, "w", "start", 11.5) + note(18, y + 29, what, "", "start", 9.4);
                for (let i = 0; i < total; i++) s += box(196 + i * 40, y, 34, 28, i < byClass ? "a" : "b", 6);
                s += note(196 + total * 40 + 6, y + 19, String(total), "w", "start", 13);
                s += note(196, y + 44, names, "a", "start", 9.8);
            });
            s += box(196, 204, 20, 16, "a", 4) + note(224, 216, "class scope: fixed by inheritance", "a");
            s += box(458, 204, 20, 16, "b", 4) + note(486, 216, "object scope: set up at runtime", "b");
            return s;
        }, "5 + 7 + 11 = 23. Only 4 work through inheritance: the book clearly prefers composition.", "b"),

        /* ---- 2. Coupling, cohesion and change */
        "change-firewall": diagram("An Interface Is a Firewall for Change — Moving from Stripe to Adyen", 270, () => {
            const callers = ["OrderService", "RefundService", "InvoiceJob", "Renewals"];
            let s = panel(14, 12, 338, 202, "CALLERS WIRED TO THE VENDOR", "r") + panel(368, 12, 338, 202, "CALLERS BEHIND AN INTERFACE", "g");
            callers.forEach((c, i) => {
                const y = 52 + i * 33;
                s += pill(28, y, 122, 25, c, "r") + arr(150, y + 12, 208, 100 + i * 8, "r");
                s += pill(382, y, 122, 25, c, "s") + arr(504, y + 12, 546, 78 + i * 6, "s");
            });
            s += card2(212, 90, 126, 46, "AdyenClient", "was StripeClient", "a");
            s += mid(183, 203, "4 files edited, plus their tests", "r");
            s += card2(550, 62, 142, 46, "PaymentGateway", "interface: charge()", "p");
            s += arr(621, 146, 621, 112, "g", "4 3") + note(630, 133, "implements");
            s += card2(550, 150, 142, 40, "AdyenGateway", "the one new file", "g");
            s += mid(537, 203, "callers untouched: 1 new file, 1 line in main()", "g", 9.6);
            return s;
        }, "The vendor's names stop at the interface, so the change stops there too.", "g"),

        "coupling-ladder": diagram("Six Kinds of Coupling — The Less a Caller Knows, the Safer the Change", 280, () => {
            const rows = [
                ["Content", "cart._items.append(x)", "reaches into private fields", "r"],
                ["Common (global)", "CONFIG[\"tax\"] = 0.2", "shares one mutable global", "r"],
                ["Control", "save(order, fast=True)", "knows the callee's branches", "a"],
                ["Stamp", "ship_cost(order)", "gets fields it never uses", "a"],
                ["Data", "ship_cost(weight, zip)", "passes only plain values", "g"],
                ["Message", "emit(\"order.paid\")", "shares only the message", "g"],
            ];
            let s = "";
            rows.forEach(([kind, code, knows, k], i) => {
                const y = 22 + i * 33;
                s += pill(18, y, 128, 26, kind, k) + card(158, y, 196, 26, code, k, 10.8) + note(368, y + 17, knows, k);
            });
            s += mid(650, 30, "worst", "r") + arr(650, 40, 650, 196, "s") + mid(650, 212, "best", "g");
            return s;
        }, "Move code down the ladder: pass plain values, or send a message to an interface.", "g"),

        "cohesion-one-job": diagram("High Cohesion — Each Change Request Lands in One Small Module", 270, () => {
            const asks = ["new tax rule", "new email text", "new warehouse"];
            const jobs = ["validate order", "send email", "update stock"];
            const mods = ["OrderValidator", "ReceiptMailer", "StockUpdater"];
            let s = panel(14, 12, 338, 202, "LOW COHESION: ONE MODULE, THREE JOBS", "r") + panel(368, 12, 338, 202, "HIGH COHESION: ONE JOB EACH", "g");
            s += box(194, 50, 146, 132, "r") + mid(267, 68, "OrderManager", "w", 11.2);
            asks.forEach((a, i) => {
                const y = 80 + i * 32;
                s += pill(26, y, 120, 24, a, "a") + arr(146, y + 12, 200, y + 12, "r") + pill(204, y, 126, 24, jobs[i], "r");
                s += pill(380, y - 22 + i * 10, 120, 24, a, "a") + arr(500, y - 10 + i * 10, 546, y - 10 + i * 10, "g") + card(550, y - 24 + i * 10, 144, 28, mods[i], "g", 10.8);
            });
            s += mid(183, 203, "3 reasons to change, 1 file", "r") + mid(537, 203, "1 reason to change per file", "g");
            return s;
        }, "Test: describe the module in one sentence without \"and\". If you can't, split it.", "g"),

        /* ---- 3. Composition, delegation and inheritance */
        "inheritance-multiplies-bars": diagram("Two Axes of Change — Inheritance Multiplies Classes, Composition Adds Them", 276, () => {
            let s = box(28, 20, 20, 14, "r", 4) + note(56, 31, "a subclass per combination: M x N", "r");
            s += box(28, 42, 20, 14, "g", 4) + note(56, 53, "one class per value: M + N", "g");
            [2, 3, 4, 5].forEach((n, i) => {
                const x = 60 + i * 165, mul = n * n, add = n + n;
                s += box(x, 196 - mul * 6, 50, mul * 6, "r", 5) + mid(x + 25, 188 - mul * 6, mul, "r", 12);
                s += box(x + 58, 196 - add * 6, 50, add * 6, "g", 5) + mid(x + 83, 188 - add * 6, add, "g", 12);
                s += mid(x + 54, 213, `${n} formats x ${n} deliveries`, n === 3 ? "w" : "", 9.6);
            });
            s += seg(40, 197, 690, 197, "s");
            return s;
        }, "At 3 x 3 the Report example needs 9 subclasses or 6 small classes. The gap grows with every axis value.", "b"),

        "fragile-base-double-count": diagram("Fragile Base Class — add_all(3 items) Counts 6 by Inheriting, 3 by Wrapping", 300, () => {
            let s = panel(14, 12, 338, 230, "INHERITANCE: OVERRIDE add AND add_all", "r") + panel(368, 12, 338, 230, "COMPOSITION: HOLD A Collection", "g");
            s += seg(100, 78, 100, 84, "s", "3 4") + seg(100, 110, 100, 168, "s", "3 4") + seg(270, 78, 270, 200, "s", "3 4");
            s += card(30, 50, 140, 26, "CountingCollection", "b", 10.4) + card(215, 50, 110, 26, "Collection", "b", 10.4);
            s += pill(46, 86, 108, 22, "added += 3", "a");
            s += arr(100, 130, 266, 130, "a") + mid(185, 124, "super().add_all(items)");
            s += arr(270, 160, 104, 160, "r") + mid(185, 154, "self.add(item) x 3", "r");
            s += pill(36, 170, 128, 22, "added += 1, x 3", "r");
            s += pill(60, 206, 246, 26, "added = 6, not 3", "r", 11.5);
            s += seg(454, 78, 454, 84, "s", "3 4") + seg(454, 110, 454, 200, "s", "3 4") + seg(624, 78, 624, 142, "s", "3 4") + seg(624, 168, 624, 200, "s", "3 4");
            s += card(389, 50, 130, 26, "CountingWrapper", "b", 10.4) + card(569, 50, 110, 26, "Collection", "b", 10.4);
            s += pill(400, 86, 108, 22, "added += 3", "a");
            s += arr(454, 130, 620, 130, "a") + mid(539, 124, "inner.add_all(items)");
            s += pill(552, 144, 144, 22, "its own add() x 3", "s") + mid(539, 186, "no call comes back");
            s += pill(414, 206, 246, 26, "added = 3", "g", 11.5);
            return s;
        }, "A subclass depends on how the parent calls itself. A wrapper depends only on public methods.", "g"),

        "mro-super-next-in-line": diagram("super() Means the Next Class in the MRO — Not \"My Parent\"", 316, () => {
            const rows = [["Invoice", "no save() of its own", "b"], ["Validated", "adds \"validate\"", "a"], ["Audited", "adds \"audit\"", "a"], ["Model", "adds \"write row\"", "a"]];
            const back = [["back to the caller", 150], ["[\"validate\", \"audit\", \"write row\"]", 246], ["[\"audit\", \"write row\"]", 172], ["[\"write row\"]", 112]];
            const hop = ["first save() in the MRO", "super().save()", "super().save()"];
            let s = pill(200, 10, 300, 26, "class Invoice(Validated, Audited, Model)", "p") + note(510, 27, "this order is the MRO");
            rows.forEach(([name, sub, k], i) => {
                const y = 50 + i * 58;
                s += card2(200, y, 160, 34, name, sub, k) + pill(400, y + 4, back[i][1], 26, back[i][0], "g", 10.2);
                if (i < 3) s += arr(232, y + 37, 232, y + 54, "a") + note(244, y + 50, hop[i], "a", "start", 9.8);
                if (i > 0) s += arr(364, y + 17, 396, y + 17, "g") + arr(430, y + 2, 430, y - 24, "g");
            });
            s += pill(30, 54, 130, 26, "Invoice().save()", "a") + arr(164, 67, 196, 67, "a");
            s += card(40, 176, 110, 34, "object", "s") + arr(196, 136, 126, 172, "s", "4 4");
            s += mid(95, 230, "Validated's only parent,") + mid(95, 244, "yet super() skips it");
            return s;
        }, "super() follows Invoice.__mro__: the first mixin in the class header is the outermost layer.", "p"),

        /* ---- 4. Singleton */
        "double-checked-lock": diagram("Double-Checked Locking — The Second Check Stops Thread B Building Another Settings", 298, () => {
            const A = 43, B = 487, w = 190;
            let s = card(58, 14, 160, 26, "Thread A", "b") + card(290, 14, 140, 26, "Settings._instance", "p", 10.4) + card(502, 14, 160, 26, "Thread B", "b");
            s += pill(A, 54, w, 24, "1. is None? yes", "a") + pill(B, 54, w, 24, "1. is None? yes", "a") + pill(310, 54, 100, 24, "None", "s");
            s += pill(A, 86, w, 24, "2. takes the lock", "p") + pill(B, 86, w, 24, "2. waits for the lock", "s");
            s += pill(A, 118, w, 24, "3. re-check: still None", "a");
            s += pill(A, 150, w, 24, "4. creates Settings", "g") + arr(233, 162, 300, 162, "g") + pill(304, 150, 112, 24, "Settings #1", "g");
            s += seg(360, 80, 360, 148, "s", "3 4");
            s += pill(A, 182, w, 24, "5. releases the lock", "s") + pill(B, 182, w, 24, "3. gets the lock", "p");
            s += curve("M 360 176 L 360 226 L 483 226", "g") + pill(B, 214, w, 24, "4. re-check: set, so skip", "g");
            s += mid(138, 232, "both threads return Settings #1", "g");
            return s;
        }, "Without the re-check inside the lock, Thread B would build a second Settings.", "g"),

        "module-loaded-twice": diagram("One File, Two Module Objects — Each Gets Its Own \"Single\" Instance", 264, () => {
            let s = box(26, 40, 150, 154, "b") + mid(101, 112, "app/config.py", "w", 11.4) + mid(101, 130, "one file on disk", "b", 9.6);
            s += arr(176, 62, 326, 62, "a") + mid(251, 54, "python app/config.py");
            s += arr(176, 172, 326, 172, "a") + mid(251, 164, "import app.config");
            s += card2(330, 40, 150, 44, "__main__", "module object 1", "a") + card2(330, 150, 150, 44, "app.config", "module object 2", "a");
            s += arr(480, 62, 530, 62, "g") + arr(480, 172, 530, 172, "r");
            s += card2(534, 40, 160, 44, "values #1", "load_settings() ran", "g") + card2(534, 150, 160, 44, "values #2", "it ran again", "r");
            s += mid(512, 112, "same code, two names in sys.modules,", "r") + mid(512, 128, "so two separate instances", "r");
            return s;
        }, "\"One instance\" means one per module object. Never run the singleton's file as a script.", "r"),

        /* ---- 5. Dependency injection */
        "di-lifetimes-nested": diagram("Three Lifetimes — One per App, One per Request, One per resolve()", 306, () => {
            let s = panel(18, 12, 684, 238, "CONTAINER: LIVES AS LONG AS THE APP", "s");
            s += card2(285, 48, 150, 40, "Database", "singleton", "b");
            s += panel(34, 100, 326, 140, "REQUEST 1 SCOPE", "a") + panel(376, 100, 310, 140, "REQUEST 2 SCOPE", "a");
            s += card2(122, 138, 150, 40, "UnitOfWork #1", "scoped", "a") + card2(456, 138, 150, 40, "UnitOfWork #2", "scoped", "a");
            s += card2(44, 194, 146, 38, "OrderService a", "transient", "p") + card2(204, 194, 146, 38, "OrderService b", "transient", "p");
            s += card2(458, 194, 146, 38, "OrderService c", "transient", "p");
            s += arr(126, 194, 166, 182, "s") + arr(268, 194, 228, 182, "s") + arr(531, 194, 531, 182, "s");
            s += arr(262, 138, 316, 92, "b") + arr(466, 138, 404, 92, "b");
            return s;
        }, "a is not b  •  a.uow is b.uow  •  a.uow is not c.uow  •  a.uow.db is c.uow.db", "b"),

        "injection-forms-timeline": diagram("Three Ways to Hand In a Collaborator — When Is the Object Ready?", 272, () => {
            let s = note(160, 20, "object created") + note(700, 20, "time →", "", "end");
            s += pill(18, 30, 126, 28, "Constructor", "g") + card(160, 30, 540, 28, "ready from the moment it exists", "g");
            s += note(160, 74, "OrderService(db): the default, every dependency listed in one place");
            s += pill(18, 92, 126, 28, "Setter", "a") + card(160, 92, 206, 28, "incomplete: db is None", "r", 10.8) + card(372, 92, 328, 28, "ready after set_db(db)", "g");
            s += note(160, 136, "OrderService() then svc.set_db(db): only for optional collaborators");
            s += pill(18, 154, 126, 28, "Parameter", "b") + card(160, 154, 162, 28, "holds no clock", "s", 10.8) + card(328, 154, 204, 28, "render(tpl, clock=clock)", "a", 10.8) + card(538, 154, 162, 28, "holds no clock", "s", 10.8);
            s += note(160, 198, "the collaborator visits for one call: use when one method needs it");
            return s;
        }, "Default to the constructor: the object can never exist without what it needs.", "g"),

        /* ---- 6. Factory Method */
        "factory-method-report-job": diagram("Factory Method — run() Is Written Once, a Subclass Picks the Writer", 254, () => {
            let s = panel(18, 12, 230, 186, "ReportJob.run(rows)", "b");
            s += card(32, 50, 202, 32, "1. writer = create_writer()", "a", 10.6) + arr(133, 82, 133, 98, "s");
            s += card(32, 102, 202, 32, "2. writer.write(row) per row", "b", 10.6) + arr(133, 134, 133, 150, "s");
            s += card(32, 154, 202, 32, "3. return writer.getvalue()", "b", 10.6);
            s += arr(234, 60, 286, 52, "a", "4 3") + arr(234, 72, 286, 136, "a", "4 3");
            s += card2(290, 30, 180, 44, "CsvReportJob", "returns CsvWriter()", "g") + arr(470, 52, 498, 52, "g");
            s += card2(502, 30, 200, 44, "CSV bytes", "sku,qty | A-17,2 | B-02,1", "g");
            s += card2(290, 118, 180, 44, "JsonLinesReportJob", "returns JsonLinesWriter()", "g") + arr(470, 140, 498, 140, "g");
            s += card2(502, 118, 200, 44, "JSON Lines bytes", "{\"sku\": \"A-17\", \"qty\": 2, ...}", "g");
            s += mid(496, 188, "same loop, same error handling: only step 1 differs");
            return s;
        }, "The base class never names CsvWriter or JsonLinesWriter. A new format is one new subclass.", "g"),

        "three-kinds-of-factory": diagram("Three Things Called \"Factory\" — Only One Is the GoF Pattern", 290, () => {
            let s = panel(18, 14, 216, 220, "SIMPLE FACTORY", "b") + panel(252, 14, 216, 220, "STATIC FACTORY METHOD", "b") + panel(486, 14, 216, 220, "GoF FACTORY METHOD", "g");
            s += pill(36, 54, 180, 26, "make_sender(\"sms\")", "a") + arr(126, 80, 126, 98, "a");
            s += card2(36, 102, 180, 42, "registry lookup", "{\"sms\": SmsSender}", "p") + arr(126, 144, 126, 162, "g");
            s += card(56, 166, 140, 28, "SmsSender()", "g") + mid(126, 218, "a function picks by input");
            s += pill(266, 54, 188, 26, "Money.from_cents(1250)", "a") + pill(266, 86, 188, 26, "Money.parse(\"12.50 GBP\")", "a", 10.2);
            s += arr(360, 112, 360, 162, "g") + note(370, 141, "two names");
            s += card(285, 166, 150, 28, "Money", "g") + mid(360, 218, "named constructors, one class");
            s += pill(504, 54, 180, 26, "ReportJob.run()", "a") + arr(594, 80, 594, 98, "a");
            s += card2(504, 102, 180, 42, "create_writer()", "overridden by a subclass", "p") + arr(594, 144, 594, 162, "g");
            s += card(524, 166, 140, 28, "CsvWriter()", "g") + mid(594, 218, "a subclass picks by overriding");
            return s;
        }, "Use the first two freely. The GoF pattern needs a base class whose algorithm creates something.", "b"),

        /* ---- 7. Builder */
        "builder-same-steps-two-outputs": diagram("Builder — One Director, the Same Four Steps, Two Different Documents", 290, () => {
            const steps = ["title(\"Weekly sales\")", "section(\"By region\")", "table(sales)", "note(\"2 regions reported\")"];
            const md = ["# Weekly sales", "## By region", "| EU | 1200 |", "> 2 regions reported"];
            const html = ["<h1>Weekly sales</h1>", "<h2>By region</h2>", "<td>EU</td><td>1200</td>", "<p class='note'>2 regions...</p>"];
            let s = panel(18, 12, 220, 222, "MarkdownBuilder", "b") + panel(262, 12, 196, 222, "ReportDirector: THE ORDER", "p") + panel(482, 12, 220, 222, "HtmlBuilder", "b");
            steps.forEach((step, i) => {
                const y = 50 + i * 34;
                s += card(270, y, 180, 26, step, "a", 10) + arr(266, y + 13, 242, y + 13, "a") + arr(454, y + 13, 478, y + 13, "a");
                s += card(28, y, 200, 26, md[i], "b", 10.4) + card(492, y, 200, 26, html[i], "b", 9.8);
            });
            s += pill(270, 196, 180, 26, "builder.result()", "p") + arr(266, 209, 242, 209, "g") + arr(454, 209, 478, 209, "g");
            s += pill(28, 196, 200, 26, "str: Markdown", "g") + pill(492, 196, 200, 26, "str: HTML, escaped", "g");
            return s;
        }, "Swap the builder: the same four calls give a different document. The director never changes.", "g"),

        "fluent-builder-build-gate": diagram("Fluent Builder — Steps Set One Field Each, build() Checks Them Together", 320, () => {
            const steps = (y, list) => list.map((step, i) => pill(18, y + i * 26, 204, 22, step, "a", 10.2)).join("");
            let s = panel(262, 12, 196, 252, "build() SEES EVERY FIELD", "p");
            ["url is present", "GET has no body", "timeout > 0"].forEach((rule, i) => (s += pill(276, 58 + i * 36, 168, 26, rule, "p")));
            s += mid(360, 196, "rules that span fields") + mid(360, 210, "are checked here, once");
            s += note(18, 28, "POST with a body", "w") + steps(38, [".method(\"post\")", ".url(\"/orders\")", ".json({\"sku\": \"A-17\"})", ".timeout(5)"]);
            s += arr(226, 88, 258, 88, "a") + arr(462, 88, 498, 88, "g");
            s += card2(502, 66, 200, 44, "Request (frozen)", "all 3 rules pass", "g") + mid(602, 128, "a separate, read-only object");
            s += note(18, 166, "GET with a body", "w") + steps(176, [".url(\"/orders\")", ".json({\"sku\": \"A-17\"})", ".method(\"get\")"]);
            s += arr(226, 213, 258, 213, "a") + arr(462, 213, 498, 213, "r");
            s += card2(502, 191, 200, 44, "ValueError", "GET requests cannot have a body", "r") + mid(602, 253, "no half-valid Request escapes", "r");
            return s;
        }, "A step sees one field. Only build() sees them all, so cross-field rules live there.", "g"),

        /* ---- 8. Adapter */
        "adapter-translates-charge": diagram("Adapter — charge(4250, \"USD\") Becomes make_payment(42.5, \"usd\"), and Back", 254, () => {
            let s = panel(246, 14, 228, 184, "LegacyPayAdapter", "p");
            s += mid(120, 35, "OUR SIDE: PaymentGateway", "b", 10.6) + mid(600, 35, "THEIR SIDE: LegacyPayClient", "", 10.6);
            s += card2(18, 58, 204, 44, "charge(4250, \"USD\")", "our units: integer cents", "a") + arr(222, 80, 254, 80, "a");
            s += card2(258, 58, 204, 44, "4250 / 100 = 42.5", "\"USD\".lower() = \"usd\"", "p") + arr(462, 80, 494, 80, "a");
            s += card2(498, 58, 204, 44, "make_payment(42.5, \"usd\")", "their units: float dollars", "a");
            s += arr(600, 102, 600, 134, "s") + mid(360, 124, "translates calls, units, errors", "p");
            s += card2(498, 138, 204, 44, "{\"status\": \"OK\"}", "\"ref\": \"LP-4250\"", "b") + arr(498, 160, 466, 160, "g");
            s += card2(258, 138, 204, 44, "status dict → Charge", "DECLINED → raise CardDeclined", "p") + arr(258, 160, 226, 160, "g");
            s += card2(18, 138, 204, 44, "Charge(\"LP-4250\", 4250)", "our type, our errors", "g");
            return s;
        }, "Unit bugs hide here: 4250 cents sent as dollars would charge 100 times too much.", "a"),

        "object-vs-class-adapter": diagram("Object Adapter Holds the Adaptee — Class Adapter Inherits It and Leaks Its Methods", 270, () => {
            let s = panel(14, 12, 338, 202, "OBJECT ADAPTER: THE DEFAULT", "g") + panel(368, 12, 338, 202, "CLASS ADAPTER", "a");
            s += pill(26, 78, 72, 26, "caller", "b") + arr(98, 91, 138, 91, "g");
            s += box(130, 48, 208, 66, "g") + mid(234, 66, "LegacyPayAdapter", "w", 11) + pill(142, 78, 184, 26, "charge(cents, cur)", "g");
            s += arr(234, 114, 234, 138, "s") + note(244, 131, "holds");
            s += card2(130, 142, 208, 40, "LegacyPayClient", "make_payment(): not exposed", "s");
            s += mid(183, 203, "callers can reach only charge()", "g");
            s += pill(380, 92, 72, 26, "caller", "b") + arr(452, 100, 492, 92, "g") + arr(452, 110, 492, 124, "r", "4 3");
            s += box(484, 48, 208, 104, "a") + mid(588, 66, "LegacyPayClassAdapter", "w", 10.6);
            s += pill(496, 78, 184, 26, "charge(cents, cur)", "g") + pill(496, 112, 184, 26, "make_payment(usd, cur)", "r");
            s += mid(588, 172, "extends LegacyPayClient");
            s += mid(537, 203, "inherited methods let callers go round it", "r");
            return s;
        }, "Prefer the object adapter: it fits any adaptee subclass and exposes only the target interface.", "g"),

        /* ---- 9. Facade */
        "facade-publish-video": diagram("Facade — One publish() Call Runs Five Steps in the Right Order", 286, () => {
            const parts = [["ObjectStore", "1. put(original)"], ["Transcoder", "2. to_renditions(raw)"], ["Thumbnailer", "3. frame_at(raw, 3.0)"], ["Cdn", "4. publish(keys)"], ["Notifier", "5. followers(url)"]];
            let s = card(18, 96, 112, 34, "controller", "b") + arr(130, 113, 196, 113, "a") + mid(163, 105, "publish()", "a", 9.8);
            s += box(200, 28, 150, 170, "p") + mid(275, 104, "VideoPublishing", "w", 11.2) + mid(275, 122, "owns the order", "p", 9.6) + mid(275, 137, "and the clean-up", "p", 9.6);
            parts.forEach(([name, call], i) => {
                const y = 28 + i * 35, k = i === 4 ? "g" : "a";
                s += arr(350, y + 15, 506, y + 15, k) + mid(428, y + 9, call, k, 9.6) + card(510, y, 192, 30, name, "b");
            });
            s += note(18, 220, "a step fails → delete the stored keys, newest first, then raise again", "r");
            s += note(702, 220, "step 5 runs only after 1-4 succeed", "g", "end");
            return s;
        }, "Callers make 1 call instead of 5. The order and the clean-up live in one place.", "g"),

        "facade-adapter-mediator": diagram("Facade, Adapter, Mediator — Which Way Do the Calls Go?", 290, () => {
            const two = (x1, y1, x2, y2, k) => arr(x1, y1, x2, y2, k).replace("/>", ` marker-start="url(#arr-${P[k][2]})"/>`);
            let s = panel(18, 14, 216, 220, "FACADE", "g") + panel(252, 14, 216, 220, "ADAPTER", "b") + panel(486, 14, 216, 220, "MEDIATOR", "p");
            s += pill(81, 52, 90, 24, "caller", "b") + arr(126, 76, 126, 92, "a") + card(66, 96, 120, 28, "Facade", "g");
            s += arr(100, 124, 64, 150, "a") + arr(126, 124, 126, 150, "a") + arr(152, 124, 188, 150, "a");
            s += card(32, 154, 56, 26, "A", "s") + card(98, 154, 56, 26, "B", "s") + card(164, 154, 56, 26, "C", "s");
            s += mid(126, 202, "one-way: it invents") + mid(126, 218, "a simpler interface");
            s += pill(315, 52, 90, 24, "caller", "b") + arr(360, 76, 360, 92, "a") + card2(285, 96, 150, 40, "Adapter", "implements Target", "b");
            s += arr(360, 136, 360, 150, "a") + card(300, 154, 120, 26, "Adaptee", "s");
            s += mid(360, 202, "one-way: it fits an") + mid(360, 218, "interface that exists");
            s += pill(506, 52, 70, 24, "A", "b") + pill(612, 52, 70, 24, "B", "b") + card(534, 100, 120, 28, "Mediator", "p") + pill(559, 156, 70, 24, "C", "b");
            s += two(550, 80, 570, 96, "p") + two(638, 80, 618, 96, "p") + two(594, 132, 594, 152, "p");
            s += mid(594, 202, "two-way: colleagues call") + mid(594, 218, "it, and it calls them");
            return s;
        }, "Facade simplifies, adapter converts, mediator coordinates. Only the mediator gets called back.", "b"),

        /* ---- 10. Decorator */
        "io-decorator-stack": diagram("open(\"data.csv\") Is Already a Decorator Stack — Three Layers, One Interface", 252, () => {
            let s = card(18, 90, 98, 34, "f.read()", "a") + arr(116, 107, 136, 107, "a");
            s += box(140, 18, 440, 178, "b", 10) + note(156, 40, "TextIOWrapper", "w", "start", 11.2) + note(564, 40, "adds: bytes → text", "p", "end");
            s += box(172, 52, 376, 112, "b", 10) + note(188, 73, "BufferedReader", "w", "start", 11.2) + note(532, 73, "adds: buffering", "p", "end");
            s += box(204, 84, 312, 48, "g", 10) + mid(360, 104, "FileIO", "w", 11.2) + mid(360, 121, "the real work: raw system calls", "g", 9.6);
            s += arr(144, 107, 168, 107, "a") + arr(176, 107, 200, 107, "a");
            s += arr(516, 107, 544, 107, "g") + arr(548, 107, 576, 107, "g") + arr(580, 107, 604, 107, "g");
            s += card(608, 90, 94, 34, "text: str", "g");
            s += mid(360, 184, "every layer offers the same read() and close(), and forwards inwards");
            return s;
        }, "gzip.open() adds one more layer, decompression, and the caller's code does not change.", "b"),

        "decorator-order-checksum": diagram("Same Two Decorators, Different Order — a Different Checksum", 318, () => {
            const stack = (x, first, second, file, result, k) => {
                let t = pill(x + 70, 46, 198, 24, "write(25 bytes of CSV)", "a") + arr(x + 169, 70, x + 169, 82, "a");
                t += card2(x + 50, 86, 238, 38, first[0], first[1], first[2]) + arr(x + 169, 124, x + 169, 134, "a");
                t += card2(x + 50, 138, 238, 38, second[0], second[1], second[2]) + arr(x + 169, 176, x + 169, 186, "a");
                t += card(x + 74, 190, 190, 26, file, "s", 10.2) + pill(x + 16, 228, 306, 26, result, k);
                return t;
            };
            const sum = (what) => ["ChecksumSink", what, "p"], zip = ["GzipSink", "compresses, then forwards", "b"];
            let s = panel(14, 12, 338, 252, "ChecksumSink(GzipSink(FileSink))", "g") + panel(368, 12, 338, 252, "GzipSink(ChecksumSink(FileSink))", "a");
            s += stack(14, sum("hashes the 25 CSV bytes"), zip, "FileSink: orders.csv.gz", "csv sha256: fb4e9b18...", "g");
            s += stack(368, zip, sum("hashes the compressed bytes"), "FileSink: orders2.csv.gz", "file sha256: a57373c9... (varies by zlib)", "a");
            return s;
        }, "Outside gzip it hashes what the reader will see. Inside gzip it hashes what is stored on disk.", "b"),

        /* ---- 11. Strategy */
        "strategy-table-picks-compressor": diagram("The Table Picks the Strategy — ResponseWriter Never Asks Which One", 296, () => {
            const rows = [["\"text/html\"", "Gzip(level=9)", "a"], ["\"application/json\"", "Gzip(level=6)", "s"], ["\"image/png\"", "Identity()", "s"]];
            let s = card2(18, 78, 150, 50, "encode(body)", "\"text/html\", 1200 B", "a") + arr(168, 103, 196, 103, "a");
            s += panel(200, 14, 296, 180, "BY_CONTENT_TYPE (selection)", "p");
            rows.forEach(([ct, strat, k], i) => {
                const y = 56 + i * 44;
                s += card(212, y, 140, 32, ct, k, 10.4) + arr(346 + 6, y + 16, 368, y + 16, k) + card(372, y, 112, 32, strat, k, 10.4);
            });
            s += curve("M 484 72 C 512 72 500 103 532 103", "a");
            s += card2(536, 78, 166, 50, "compress(body)", "same call for all", "g");
            s += arr(619, 128, 619, 160, "g") + card2(544, 164, 150, 46, "(\"gzip\", payload)", "43 bytes", "g");
            s += mid(348, 214, "a new content type = one new row; the context is untouched") + mid(348, 231, "image/png is already compressed, so its strategy does nothing");
            return s;
        }, "Selection lives in one table; the context only holds the interface and calls compress().", "b"),

        /* ---- 12. Observer */
        "observer-weak-method-lists": diagram("A Deleted Observer Stays Silent — Its Method Was Held Weakly", 292, () => {
            const stage = (x, title, k, fnSub, fk, weakSub, wk, out1, out2, k2) => {
                let t = panel(x, 14, 338, 216, title, k);
                t += card2(x + 14, 90, 96, 46, "price", "Observable", "p");
                t += arr(x + 110, 102, x + 144, 76, fk) + arr(x + 110, 124, x + 144, 150, wk);
                t += card2(x + 148, 54, 176, 44, "_functions", fnSub, fk);
                t += card2(x + 148, 128, 176, 44, "_methods", weakSub, wk);
                t += mid(x + 169, 198, out1, k2) + mid(x + 169, 216, out2, k2);
                return t;
            };
            return stage(14, "price.set(899), badge alive", "g", "log lambda (strong)", "a", "weak → badge.render", "a", "prints: log: price changed by -100", "then: badge: 999 -> 899", "g") +
                stage(368, "after del badge and stop_log()", "s", "empty: lambda removed", "s", "dead ref: dropped", "s", "price.set(799)", "prints nothing", "");
        }, "A weak method reference does not keep the observer alive; a strong one would leak it.", "b"),

        /* ---- 13. Command */
        "command-macro-rollback": diagram("A Failed Macro Undoes the Finished Steps — Balance Returns to 50", 284, () => {
            const rows = [
                ["start", "nothing done", "50", "1", "[ ]", "s"],
                ["Debit(30).execute()", "succeeds", "20", "1", "[Debit]", "a"],
                ["Reserve(2).execute()", "out of stock: raises", "20", "1", "[Debit]", "r"],
                ["Debit(30).undo()", "rollback, newest first", "50", "1", "[ ]", "g"],
            ];
            let s = mid(116, 24, "step") + mid(316, 24, "what happens") + mid(456, 24, "wallet") + mid(546, 24, "stock A-17") + mid(646, 24, "_done");
            rows.forEach(([step, what, w, st, done, k], i) => {
                const y = 34 + i * 50;
                s += card(18, y, 196, 34, step, k, 10.6) + mid(316, y + 21, what, k === "s" ? "" : k);
                s += card(418, y, 76, 34, w, k, 12) + card(508, y, 76, 34, st, "s", 12) + card(598, y, 96, 34, done, k === "r" ? "a" : k, 10.6);
                if (i < 3) s += arr(116, y + 34, 116, y + 47, rows[i + 1][5]);
            });
            return s;
        }, "Each command carries its own inverse, so the macro can be all-or-nothing.", "g"),

        /* ---- 14. State */
        "subscription-transition-table": diagram("Only Listed (State, Event) Pairs Move — the Rest Raise an Error", 326, () => {
            let s = card2(30, 40, 130, 48, "TRIALING", "start", "b") + card2(296, 40, 130, 48, "ACTIVE", "paying", "g") + card2(560, 40, 130, 48, "PAST_DUE", "payment owed", "a");
            s += arr(160, 64, 292, 64, "g") + mid(226, 40, "convert [has card]", "g") + mid(226, 55, "/ welcome email", "p", 9.6);
            s += arr(426, 52, 556, 52, "a") + mid(492, 28, "payment_failed", "a") + mid(492, 43, "/ dunning email", "p", 9.6);
            s += arr(560, 78, 430, 78, "g") + mid(492, 96, "payment_succeeded", "g");
            s += card2(296, 184, 130, 48, "CANCELLED", "final: no way out", "s");
            s += arr(361, 88, 361, 180, "r") + note(369, 132, "cancel", "r") + note(369, 148, "/ exit survey", "p", "start", 9.6);
            s += curve("M 95 88 C 95 175 190 208 292 208", "r") + mid(126, 190, "cancel", "r");
            s += curve("M 625 88 C 625 175 530 208 430 208", "r") + mid(596, 190, "cancel", "r");
            s += mid(361, 258, "CANCELLED + convert is not in the table → InvalidTransition");
            return s;
        }, "The table is the whole machine: you can print it, test it and spot a missing pair.", "b"),

        /* ---- 16. Reading class diagrams: sequence diagram */
        "sequence-checkout-total": diagram("A Sequence Diagram Reads Top to Bottom — Who Calls Whom, in Order", 292, () => {
            const lanes = [[110, "client", "a"], [360, "Checkout", "b"], [610, "ShippingRule", "p"]];
            let s = lanes.map(([x, n, k]) => card(x - 70, 14, 140, 32, n, k) + seg(x, 46, x, 236, "s", "4 4", 1.2)).join("");
            s += arr(110, 84, 356, 84, "a") + mid(235, 76, "1. total(cart)", "a");
            s += arr(360, 120, 606, 120, "a") + mid(485, 112, "2. cost(cart)", "a");
            s += arr(610, 162, 364, 162, "g", "6 5") + mid(485, 154, "3. returns 4.80", "g");
            s += arr(360, 204, 114, 204, "g", "6 5") + mid(235, 196, "4. returns 46.80", "g");
            s += note(624, 96, "time", "") + arr(636, 106, 636, 212, "s");
            s += mid(235, 232, "solid = call, dashed = return") + mid(485, 232, "Checkout waits for the answer");
            return s;
        }, "Each column is one object's lifeline; each arrow is one method call or its return.", "b"),

        /* ---- 17. SRP */
        "srp-split-by-actor": diagram("Split by Actor — Each Group's Change Lands in One Class", 296, () => {
            const actors = [["finance", "tax rules"], ["design team", "page layout"], ["DBA", "table schema"]];
            let s = panel(14, 12, 224, 228, "BEFORE: one class", "r") + panel(252, 12, 454, 228, "AFTER: one actor per class", "g");
            actors.forEach(([who], i) => {
                const y = 54 + i * 60;
                s += card(26, y, 88, 32, who, "a", 10) + arr(114, y + 16, 138, 130 + (i - 1) * 24, "r");
                s += card(266, y, 108, 32, who, "a", 10.4) + arr(374, y + 16, 412, y + 16, "g");
            });
            s += box(142, 80, 84, 100, "r") + txt(184, 100, "Invoice") + mid(184, 124, "total()") + mid(184, 144, "to_pdf()") + mid(184, 164, "save()");
            [["Invoice", "net(), total()"], ["InvoiceRenderer", "to_text()"], ["InvoiceRepository", "save()"]].forEach(([n, m], i) => {
                s += card2(416, 48 + i * 60, 274, 44, n, m, "g");
            });
            s += mid(126, 224, "3 actors edit 1 file", "r");
            return s;
        }, "A module answers to one actor, and total() can be tested without a database or PDF library.", "g"),

        /* ---- 18. DIP */
        "dip-arrow-flips": diagram("Dependency Inversion Flips the Arrow — the Detail Now Depends on the Policy", 296, () => {
            let s = panel(14, 12, 270, 228, "BEFORE", "r") + panel(298, 12, 408, 228, "AFTER", "g");
            s += card2(64, 54, 170, 46, "ReportService", "business policy", "b") + arr(149, 100, 149, 160, "r") + note(159, 134, "imports", "r");
            s += card2(64, 164, 170, 46, "PostgresClient", "storage detail", "a");
            s += box(310, 44, 384, 96, "p", 8) + note(322, 62, "domain (inner layer), owns both", "p");
            s += card2(322, 78, 150, 46, "ReportService", "business policy", "b") + arr(472, 101, 526, 101, "g") + mid(499, 93, "uses", "g");
            s += card2(530, 78, 152, 46, "ReportStore", "«interface»", "p");
            s += card2(530, 174, 152, 46, "PostgresReportStore", "adapter, outer layer", "a");
            s += arr(606, 174, 606, 128, "g", "6 5") + note(598, 160, "implements", "g", "end");
            s += mid(410, 186, "swap in an in-memory store") + mid(410, 202, "for tests: policy unchanged");
            return s;
        }, "The high-level module defines the interface it needs; the low-level one plugs into it.", "g"),

        /* ---- 19. Abstract Factory */
        "abstract-factory-one-choice": diagram("Choose the Factory Once — the Whole Family Follows", 312, () => {
            let s = card2(18, 90, 132, 50, "app code", "asks 3 things", "b");
            s += arr(150, 115, 178, 115, "a") + card2(182, 90, 150, 50, "CloudFactory", "«interface»", "p");
            s += mid(92, 164, "blob_store()") + mid(92, 180, "queue(name)") + mid(92, 196, "secrets()");
            s += panel(378, 12, 156, 228, "LocalFactory", "g") + panel(548, 12, 156, 228, "AwsFactory", "s");
            [["InMemoryBlobStore", "S3BlobStore"], ["InMemoryQueue", "SqsQueue"], ["EnvSecretStore", "SecretsManagerStore"]].forEach(([a, b], i) => {
                const y = 56 + i * 58;
                s += card(388, y, 136, 40, a, "g", 10.2) + card(558, y, 136, 40, b, "s", 10.2);
            });
            s += arr(332, 115, 374, 115, "a") + mid(257, 68, "picked once, at startup", "a") + mid(257, 164, "tests: LocalFactory") + mid(257, 180, "production: AwsFactory");
            s += mid(360, 260, "no path leads to a mixed pair such as S3BlobStore + InMemoryQueue");
            return s;
        }, "New family: one new factory class. New product kind: every factory must change.", "b"),

        /* ---- 20. Prototype */
        "shallow-vs-deep-clone": diagram("Set beta = True on the Clone — a Shallow Copy Changes the Template Too", 292, () => {
            let s = panel(14, 12, 338, 228, "SHALLOW: copy.copy", "r") + panel(368, 12, 338, 228, "DEEP: copy.deepcopy", "g");
            s += card(30, 66, 110, 34, "enterprise", "b") + card(30, 158, 110, 34, "acme (clone)", "a", 10.8);
            s += card2(198, 102, 140, 50, "features", "beta: True", "r");
            s += arr(140, 83, 194, 116, "r") + arr(140, 175, 194, 138, "a");
            s += mid(183, 222, "one shared dict: template is changed", "r");
            s += card(384, 66, 110, 34, "enterprise", "b") + card(384, 158, 110, 34, "acme (clone)", "a", 10.8);
            s += card2(552, 58, 140, 50, "features", "beta: False", "g") + card2(552, 150, 140, 50, "features (new)", "beta: True", "a");
            s += arr(494, 83, 548, 83, "g") + arr(494, 175, 548, 175, "a");
            s += mid(537, 222, "two dicts: template is untouched", "g");
            return s;
        }, "Deep-copy what can change; share on purpose only what is read-only, like the template cache.", "g"),
        /* ---- 21. Bridge */
        "bridge-two-axes": diagram("Bridge — Alert Calls send(), Whichever Channel It Holds", 300, () => {
            let s = panel(18, 14, 240, 228, "WHAT you send", "b") + panel(462, 14, 240, 228, "HOW it is sent", "p");
            ["Alert", "Digest", "Reminder"].forEach((n, i) => { s += card(58, 62 + i * 52, 160, 34, n, i === 0 ? "a" : "b"); });
            ["EmailChannel", "SmsChannel", "SlackChannel", "PushChannel"].forEach((n, i) => { s += card(502, 56 + i * 44, 160, 32, n, i === 1 ? "g" : "b", 11); });
            s += arr(218, 79, 498, 116, "a") + mid(360, 68, "self.channel.send(to,", "a") + mid(360, 83, "subject, body)", "a");
            s += mid(360, 142, "the bridge: one reference", "w") + mid(360, 159, "Alert(SmsChannel(), incident)", "g");
            s += mid(360, 200, "a new channel = 1 class,") + mid(360, 216, "usable by all 3 notifications");
            return s;
        }, "3 notifications + 4 channels = 7 classes that cover all 12 combinations, not 12 classes.", "g"),

        /* ---- 22. Composite */
        "composite-price-rollup": diagram("kit.price() — Children Answer First, Then Each Bundle Discounts", 312, () => {
            let s = card2(250, 14, 220, 50, "Bundle: Starter kit", "10% off → 59.44", "g");
            s += card2(70, 110, 180, 48, "Product: Keyboard", "25.00", "b") + card2(430, 110, 220, 48, "Bundle: Audio", "5% off → 41.04", "a");
            s += card2(330, 204, 180, 48, "Product: Headset", "30.00", "b") + card2(526, 204, 176, 48, "Product: Stand", "13.20", "b");
            s += arr(160, 106, 290, 68, "g") + mid(176, 80, "25.00", "g");
            s += arr(540, 106, 430, 68, "g") + mid(544, 80, "41.04", "g");
            s += arr(420, 200, 500, 162, "a") + mid(424, 180, "30.00", "a");
            s += arr(614, 200, 580, 162, "a") + mid(638, 180, "13.20", "a");
            s += note(18, 202, "(30.00 + 13.20) × 0.95 = 41.04", "a") + note(18, 222, "(25.00 + 41.04) × 0.90 = 59.44", "g");
            s += note(18, 248, "the client makes one call: kit.price()");
            return s;
        }, "Leaf or bundle, the call is the same price(); only the bundle asks its children.", "b"),

        /* ---- 23. Flyweight */
        "flyweight-shared-styles": diagram("100,000 Markers, Only 2 Style Objects", 300, () => {
            let s = panel(18, 14, 278, 228, "extrinsic: one per marker", "b") + panel(462, 14, 240, 228, "intrinsic: shared", "g");
            const rows = [["store 0  51.50000, -0.12", 56, "p"], ["store 1  51.50001, -0.12", 100, "a"], ["store 7  51.50007, -0.12", 144, "a"]];
            rows.forEach(([label, y]) => { s += card(34, y, 246, 32, label, "b", 10.6); });
            s += mid(157, 196, "... 99,997 more markers") + mid(157, 222, "each: position, label, style ref", "b");
            s += card2(486, 56, 192, 58, "MarkerStyle blue", "pin, Inter, 24 KB icon", "b") + card2(486, 144, 192, 58, "MarkerStyle red", "pin, Inter, 24 KB icon", "a");
            s += arr(280, 72, 482, 80, "b") + arr(280, 116, 482, 162, "a") + arr(280, 160, 482, 180, "a");
            s += mid(379, 62, "style", "b") + mid(379, 190, "style", "a");
            s += mid(582, 224, "immutable: never edited", "g");
            return s;
        }, "What repeats is stored once and shared; what differs stays with each marker.", "g"),

        /* ---- 24. Proxy */
        "proxy-guard-then-load": diagram("Two Proxies Guard One Report — It Loads Only When Allowed and Used", 292, () => {
            let s = card2(18, 80, 110, 50, "client", "export_pdf()", "a");
            s += card2(184, 80, 160, 50, "AccessProxy", "who may call?", "p") + card2(394, 80, 134, 50, "LazyProxy", "loaded yet?", "p") + card2(578, 80, 124, 50, "Report", "40 MB", "g");
            s += arr(128, 105, 180, 105, "a") + arr(344, 105, 390, 105, "a") + arr(528, 105, 574, 105, "a");
            s += mid(264, 40, "has \"reports:export\": pass on", "g") + mid(264, 58, "same interface as Report");
            s += mid(551, 40, "first use: load it", "a") + mid(551, 58, "later: reuse it");
            s += arr(264, 130, 264, 172, "r") + note(274, 154, "permission missing", "r");
            s += card(184, 176, 160, 34, "PermissionError", "r");
            s += mid(461, 194, "nothing is loaded on this path");
            s += mid(360, 234, "the client cannot tell a proxy from the real object by its methods");
            return s;
        }, "A proxy keeps the same interface and decides if, and when, the real object is reached.", "b"),

        /* ---- 25. Template Method */
        "template-run-skeleton": diagram("run() Fixes the Order — PriceImport Only Fills In the Steps", 342, () => {
            let s = mid(150, 22, "BatchJob.run()  (never overridden)", "w") + mid(526, 22, "PriceImport, 3 input rows", "w");
            const rows = [
                ["before()", "hook", "s", "not overridden: does nothing"],
                ["fetch()", "abstract", "a", "returns A-1,9.99 / bad row / B-2,4.50"],
                ["process(item)", "abstract", "a", "stores A-1 = 999, B-2 = 450"],
                ["on_error(item, exc)", "hook", "s", "default: prints skipped 'bad row'"],
                ["after(ok, failed)", "hook", "g", "imported 2 prices, 1 rejected"],
            ];
            rows.forEach(([step, kind, k, what], i) => {
                const y = 32 + i * 49;
                s += card2(50, y, 200, 35, step, kind, k === "s" ? "s" : k);
                if (i < 4) s += arr(150, y + 35, 150, y + 46, "b");
                s += arr(250, y + 18, 346, y + 18, k, k === "s" ? "5 4" : "") + card(350, y, 352, 35, what, k, 10.4);
            });
            s += mid(360, 283, "for each item: try process(item), and on an exception call on_error, then go on");
            return s;
        }, "The base class owns the order and the error handling; subclasses cannot skip them.", "b"),

        /* ---- 26. Chain of Responsibility */
        "chain-expense-approval": diagram("A 12,000 Travel Expense Walks the Chain Until Someone May Approve", 270, () => {
            const links = [[18, "team lead", "up to 500", "s"], [198, "manager", "up to 5,000", "s"], [378, "finance director", "up to 50,000", "g"], [558, "the board", "up to 1,000,000", "s"]];
            let s = links.map(([x, n, lim, k]) => card2(x, 74, 144, 54, n, lim, k)).join("");
            s += arr(90, 30, 90, 70, "a") + note(100, 42, "handle(12,000 travel)", "a");
            s += arr(162, 101, 194, 101, "a") + arr(342, 101, 374, 101, "a") + arr(522, 101, 554, 101, "s", "5 4");
            s += mid(90, 148, "too big: pass on", "a") + mid(270, 148, "too big: pass on", "a");
            s += mid(450, 148, "✓ approves, stops", "g") + mid(630, 148, "not reached");
            s += mid(360, 184, "same 12,000 but category \"gifts\": the director may not, so the board decides", "p");
            s += mid(360, 204, "over 1,000,000: the last link has no successor, so it rejects", "r");
            return s;
        }, "The caller only knows the head of the chain; each link handles it or passes it on.", "b"),

        /* ---- 27. Iterator */
        "iterator-stops-early": diagram("Looking for the First Key > 5 — the Iterator Stops at 6", 310, () => {
            const t = { 8: [250, 40, "8", "s"], 3: [150, 108, "3", "a"], 10: [350, 108, "10", "s"], 1: [90, 178, "1", "a"], 6: [210, 178, "6", "g"], 14: [410, 178, "14", "s"] };
            let s = net(t, [[8, 3], [8, 10], [3, 1], [3, 6, "a"], [10, 14, "s", "4 4"]]);
            s += mid(90, 220, "next() → 1", "a") + mid(150, 76, "next() → 3", "a") + mid(214, 220, "next() → 6 ✓", "g");
            s += mid(380, 220, "never visited");
            s += panel(478, 14, 224, 214, "iterator's saved stack", "p");
            [["start", "[8, 3, 1]"], ["after 1", "[8, 3]"], ["after 3", "[8, 6]"], ["after 6", "[8]"]].forEach(([when, st], i) => {
                const y = 56 + i * 40;
                s += note(496, y + 20, when) + card(570, y, 114, 30, st, i === 3 ? "g" : "p");
            });
            s += mid(260, 250, "in-order: each next() does just enough work for one value");
            return s;
        }, "The iterator remembers its place, so work stops as soon as the caller stops asking.", "g"),

        /* ---- 28. Mediator */
        "mediator-country-change": diagram("Change Country to DE — One Field Reports, the Form Updates the Rest", 292, () => {
            let s = card2(18, 100, 150, 52, "country field", "GB → DE", "a");
            s += card2(254, 92, 168, 68, "CheckoutForm", "the mediator", "p");
            s += arr(168, 126, 250, 126, "a") + mid(211, 92, "changed(", "a") + mid(211, 107, "self)", "a");
            const out = [["options", "[standard, express] → [standard]"], ["shipping field", "express → standard"], ["tax_rate", "0.20 → 0.19"], ["postcode field", "validated again for DE"]];
            out.forEach(([n, v], i) => {
                const y = 14 + i * 58;
                s += card2(486, y, 216, 46, n, v, "g") + arr(422, 108 + i * 12, 482, y + 23, "p");
            });
            s += mid(200, 196, "no field holds a reference") + mid(200, 213, "to any other field");
            return s;
        }, "Five widgets: up to 10 direct links between peers, but only 5 links to a mediator.", "b"),

        /* ---- 29. Memento */
        "memento-undo-restore": diagram("Undo Puts Back a Saved Snapshot — No Inverse Logic Needed", 292, () => {
            let s = mid(104, 24, "step") + mid(352, 24, "Editor (originator): text, cursor") + mid(596, 24, "History (caretaker)");
            const rows = [
                ["checkpoint()", "\"\", 0", "[ m1 ]", "s"],
                ["type(\"Hello\")", "\"Hello\", 5", "[ m1 ]", "b"],
                ["checkpoint()", "\"Hello\", 5", "[ m1, m2 ]", "p"],
                ["type(\", world\")", "\"Hello, world\", 12", "[ m1, m2 ]", "a"],
                ["undo()", "\"Hello\", 5", "[ m1 ]", "g"],
            ];
            rows.forEach(([step, ed, st, k], i) => {
                const y = 34 + i * 40;
                s += card(28, y, 152, 30, step, k, 10.6) + card(244, y, 216, 30, ed, k === "p" ? "b" : k, 11) + card(530, y, 132, 30, st, k === "p" || k === "g" ? k : "s", 11);
            });
            s += curve("M 530 129 C 490 129 500 209 464 209", "g") + note(474, 162, "m2", "g");
            return s;
        }, "History only stores and returns snapshots; only the Editor can read what is inside.", "g"),
        /* ---- 30. Visitor */
        "visitor-expression-problem": diagram("Visitor Makes a New Operation Cheap and a New Node Type Costly", 292, () => {
            let s = note(20, 30, "node type", "", "start") + mid(225, 30, "Show", "b") + mid(355, 30, "Evaluate", "b") + mid(485, 30, "TypeCheck (new)", "g");
            ["Num", "Var", "Add", "Mul"].forEach((n, i) => {
                const y = 40 + i * 34, m = "visit_" + n.toLowerCase();
                s += card(20, y, 110, 28, n, "a") + card(165, y, 120, 28, m, "b", 10.6) + card(295, y, 120, 28, m, "b", 10.6) + card(425, y, 120, 28, m, "g", 10.6);
            });
            s += card(20, 182, 110, 28, "Neg (new)", "r") + card(165, 182, 120, 28, "edit!", "r") + card(295, 182, 120, 28, "edit!", "r") + card(425, 182, 120, 28, "edit!", "r");
            s += note(560, 82, "new column:", "g") + note(560, 98, "1 new class,", "g") + note(560, 114, "no node edited", "g");
            s += note(560, 188, "new row: edit", "r") + note(560, 204, "every visitor", "r");
            s += mid(355, 232, "each cell is picked by two types: node.accept(v), then v.visit_add(node)", "p");
            return s;
        }, "Stable node types, new operations arriving: Visitor. New types arriving: use methods.", "b"),

        /* ---- 31. Interpreter */
        "interpreter-rule-tree": diagram("A Rule Is a Tree — Each Node Asks Its Children for True or False", 356, () => {
            let s = card2(18, 18, 190, 46, "context (ctx)", "plan \"pro\", seats 3", "p") + mid(113, 80, "trial false", "p");
            s += card2(285, 16, 150, 44, "And", "true and true → true", "g");
            s += card2(110, 108, 170, 44, "Cmp", "plan == \"pro\" → true", "g") + card2(440, 108, 170, 44, "Or", "false or true → true", "g");
            s += card2(330, 196, 170, 44, "Cmp", "seats > 5 → false", "r") + card2(540, 196, 160, 44, "Not", "not false → true", "g");
            s += card2(530, 264, 180, 40, "Cmp", "trial == true → false", "r");
            s += arr(320, 60, 228, 104) + arr(400, 60, 492, 104) + arr(492, 152, 432, 192) + arr(556, 152, 605, 192) + arr(620, 240, 620, 260);
            s += note(20, 196, "Cmp: a leaf, reads ctx") + note(20, 214, "And / Or / Not: hold") + note(20, 232, "other rules");
            return s;
        }, "evaluate(ctx) walks down the tree; the answers come back up. No eval() anywhere.", "g"),

        /* ---- 32. Null Object, Value Object & Specification */
        "nothing-here-choice": diagram("\"Nothing Here\" Has Four Honest Answers — Pick by What Absence Means", 318, () => {
            const rows = [
                ["absence is a bug", "raise an error", "get_order(id)", "r"],
                ["normal, caller must decide", "return None", "find_user_by_email()", "a"],
                ["normal, doing nothing is right", "return a Null Object", "NoDiscount", "g"],
                ["the answer is a list", "return []", "new user's orders", "b"],
            ];
            let s = card2(18, 106, 130, 52, "no value", "what now?", "p");
            rows.forEach(([why, what, ex, k], i) => {
                const y = 18 + i * 60;
                s += arr(148, 132, 176, y + 22, k) + card(180, y, 200, 44, why, "s", 10.4);
                s += arr(380, y + 22, 404, y + 22, k) + card(408, y, 166, 44, what, k, 10.4) + note(582, y + 26, ex, k, "start", 9.4);
            });
            return s;
        }, "A Null Object that hides a real failure (a fake payment gateway) is a bug: raise.", "r"),

        /* ---- 33. Repository & Unit of Work */
        "outbox-crash-gap": diagram("Save the Order and the Event in One Transaction", 290, () => {
            let s = panel(14, 12, 222, 220, "PUBLISH FIRST", "r") + panel(249, 12, 222, 220, "COMMIT FIRST", "r") + panel(484, 12, 222, 220, "OUTBOX", "g");
            s += card(40, 52, 170, 32, "publish event", "a") + arr(125, 84, 125, 108) + card(40, 112, 170, 32, "commit fails", "r") + mid(125, 180, "others act on an order", "r") + mid(125, 196, "that does not exist", "r");
            s += card(275, 52, 170, 32, "commit order", "b") + arr(360, 84, 360, 108) + card(275, 112, 170, 32, "crash", "r") + mid(360, 180, "event never sent:", "r") + mid(360, 196, "nobody hears of it", "r");
            s += card2(510, 52, 170, 46, "one transaction", "order + outbox row", "g") + arr(595, 98, 595, 122, "g") + card2(510, 126, 170, 46, "relay", "publish, mark sent", "a");
            s += mid(595, 196, "crash before marking:", "a") + mid(595, 212, "the event is sent again", "a");
            return s;
        }, "Delivery is at least once, so consumers must ignore repeated events.", "a"),

        /* ---- 34. Functional Patterns */
        "functional-core-shell": diagram("Decide in a Pure Core — Do the I/O in a Thin Shell Around It", 282, () => {
            let s = panel(14, 14, 692, 212, "IMPERATIVE SHELL: database, clock, email", "a");
            s += card2(34, 66, 180, 48, "1. read the database", "trialEnds = 1 Mar", "a") + card2(34, 136, 180, 48, "2. read the clock", "today = 28 Feb", "a");
            s += panel(260, 56, 200, 142, "PURE CORE", "p") + mid(360, 112, "shouldRemind(", "w") + mid(360, 128, "trialEnds, today)", "w") + mid(360, 160, "1 day left → true", "g") + mid(360, 182, "no I/O, no clock", "p");
            s += arr(214, 90, 256, 112, "a") + arr(214, 160, 256, 142, "a") + arr(460, 126, 502, 126, "g");
            s += card2(506, 102, 180, 48, "3. send the email", "\"ends tomorrow\"", "g");
            return s;
        }, "Test the core with plain values, no mocks. The shell has almost no logic to test.", "g"),

        /* ---- 35. Anti-Patterns */
        "rule-of-three": diagram("Extract the Abstraction on the Third Case, Not the First", 272, () => {
            const rows = [
                ["1st: CSV export", "just write it", "exportCsv()", "b"],
                ["2nd: JSON export", "duplicate it, wincing", "exportCsv()  exportJson()", "a"],
                ["3rd: XML export", "now extract", "Exporter: csv, json, xml", "g"],
            ];
            let s = mid(95, 26, "request") + mid(286, 26, "what to do") + mid(520, 26, "code afterwards");
            rows.forEach(([req, act, code, k], i) => {
                const y = 36 + i * 48;
                s += card(20, y, 150, 36, req, k, 10.8) + arr(170, y + 18, 196, y + 18, k) + card(200, y, 172, 36, act, k, 10.8) + arr(372, y + 18, 398, y + 18, k) + card(402, y, 236, 36, code, k, 10.4);
            });
            s += note(20, 200, "too early: an interface for one case is speculative", "r") + note(20, 216, "too late: ten copies, and a fix must be made ten times", "r");
            return s;
        }, "YAGNI: add the seam when the case really arrives, not when you imagine it.", "b"),

        /* ---- 36. Refactoring Toward Patterns */
        "strangler-fig-stages": diagram("Strangler Fig — Move One Feature at a Time Behind a Router", 278, () => {
            const stages = [["START", [0, 0, 0]], ["HALFWAY", [1, 0, 0]], ["END", [1, 1, 1]]];
            const names = ["payments", "search", "cart"];
            let s = "";
            stages.forEach(([title, moved], i) => {
                const x = 14 + i * 235;
                s += panel(x, 12, 222, 208, title, i === 2 ? "g" : "b") + card(x + 61, 50, 100, 28, "router", "p");
                const old = moved.filter((m) => !m).length, neu = 3 - old;
                s += arr(x + 90, 78, x + 62, 100, old ? "a" : "s", old ? "" : "4 3") + arr(x + 132, 78, x + 160, 100, neu ? "g" : "s", neu ? "" : "4 3");
                s += card(x + 12, 104, 96, 28, old ? "old system" : "deleted", old ? "a" : "s", 10.4) + card(x + 114, 104, 96, 28, "new system", neu ? "g" : "s", 10.4);
                let o = 0, n = 0;
                names.forEach((f, j) => {
                    if (moved[j]) s += mid(x + 162, 152 + 20 * n++, f, "g");
                    else s += mid(x + 60, 152 + 20 * o++, f, "a");
                });
            });
            return s;
        }, "Users keep being served the whole time; the last step deletes the old system.", "g"),

        /* ---- 37. Patterns and Testability */
        "seams-swap-doubles": diagram("A Seam Lets a Test Swap Every Outside Part — the Class Is Unchanged", 290, () => {
            let s = mid(100, 24, "in production", "a") + mid(360, 24, "same code", "p") + mid(618, 24, "in the test", "g");
            const rows = [
                ["Postgres users", "users", "InMemoryUsers (fake)"],
                ["real email API", "mailer", "RecordingMailer (spy)"],
                ["system clock", "clock", "FixedClock (stub)"],
                ["real audit log", "audit_log", "None (dummy)"],
            ];
            s += panel(270, 34, 180, 200, "TrialReminder", "p");
            rows.forEach(([real, seam, fake], i) => {
                const y = 76 + i * 40;
                s += card(20, y, 160, 30, real, "a", 10.6) + arr(180, y + 15, 280, y + 15, "a") + card(284, y, 152, 30, seam, "p", 10.8);
                s += arr(528, y + 15, 440, y + 15, "g", "4 3") + card(532, y, 174, 30, fake, "g", 10.2);
            });
            return s;
        }, "Pass dependencies in: the test needs no network, no database and no waiting.", "g"),

        /* ---- 39. Pattern-Recognition Playbook */
        "design-question-order": diagram("In a Design Question, the Pattern Comes Fourth, Not First", 352, () => {
            const rows = [
                ["1. restate with an example", "upload a photo → 3 sizes appear", "b"],
                ["2. list what will change", "new image formats", "b"],
                ["3. write the simplest version", "one resize() function", "b"],
                ["4. add a seam, name roles", "Resizer = Strategy, UploadJob = Context", "a"],
                ["5. walk through one change", "add WebP: 1 class + 1 line", "g"],
                ["6. say the cost", "one more file; no plugin system yet", "p"],
            ];
            let s = "";
            rows.forEach(([step, ex, k], i) => {
                const y = 12 + i * 50;
                s += card(60, y, 250, 32, step, k, 10.8) + card(360, y, 300, 32, ex, k === "b" ? "s" : k, 10.4) + seg(310, y + 16, 360, y + 16, k, "4 3");
                if (i < 5) s += arr(185, y + 32, 185, y + 46);
            });
            return s;
        }, "Name a pattern only after you know which change it has to absorb.", "a"),
        /* ---- Case study: order notifications */
        "case-notify-path": diagram("Save First, Send Later, and Keep Vendors at the Edge", 292, () => {
            let s = panel(14, 14, 210, 212, "ONE TRANSACTION", "g");
            s += card2(34, 62, 170, 48, "orders", "A-1 paid", "b") + card2(34, 140, 170, 48, "outbox", "evt-7 unsent", "a");
            s += card2(266, 62, 170, 48, "relay", "reads unsent rows", "p") + curve("M204 164 C240 164 232 86 262 86", "a");
            s += card2(266, 140, 170, 48, "route table", "paid → email", "p") + arr(351, 110, 351, 136, "p");
            s += card2(500, 30, 200, 44, "Retry", "3 tries", "b") + card2(500, 90, 200, 44, "circuit breaker", "fail fast", "b") + card2(500, 150, 200, 44, "EmailAdapter", "key evt-7:email", "a");
            s += curve("M436 164 C470 164 460 52 496 52", "a") + arr(600, 74, 600, 86, "a") + arr(600, 134, 600, 146, "a") + arr(600, 194, 600, 208, "g") + mid(600, 224, "vendor SDK", "g");
            return s;
        }, "A crash leaves the row unsent, so it is sent again with the same key.", "g"),

        /* ---- Mental models */
        "mm-one-door": diagram("Callers Know the Door, Never What Is Behind It", 260, () => {
            let s = card(30, 50, 150, 40, "checkout", "b") + card(30, 140, 150, 40, "invoices", "b");
            s += card2(272, 84, 176, 62, "Sender", "send(to, text, key)", "p");
            s += arr(180, 70, 268, 104) + arr(180, 160, 268, 126);
            s += card(540, 30, 160, 36, "EmailAdapter", "a") + card(540, 97, 160, 36, "SmsAdapter", "a") + card(540, 164, 160, 36, "FakeSender", "g");
            s += arr(540, 48, 452, 100, "a", "4 3") + arr(540, 115, 452, 115, "a", "4 3") + arr(540, 182, 452, 132, "g", "4 3");
            return s;
        }, "A new vendor is a new box on the right. The left side does not change.", "g"),

        "mm-rings": diagram("Same Interface at Every Ring, and the Order Matters", 310, () => {
            let s = panel(80, 14, 620, 232, "Logging: one line per message", "b");
            s += panel(120, 56, 540, 176, "Retry: network errors only", "a");
            s += panel(170, 98, 440, 118, "CircuitBreaker: per attempt", "p");
            s += card2(280, 146, 220, 52, "EmailAdapter", "send(to, text, key)", "g");
            s += arr(20, 172, 276, 172, "g") + note(22, 190, "send()", "g");
            return s;
        }, "Logging outside retry logs once per message. Inside, once per attempt.", "a"),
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
