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
