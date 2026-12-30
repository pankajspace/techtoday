/* ==========================================================================
   AWS Course - whiteboard SVG diagrams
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

    /* ---- helpers of this course */
    /* Opaque patch, so that a line behind a label does not cross its letters */
    const patch = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${C.bg}"/>`;
    /* Pill on an opaque patch: for a step that sits on a lifeline */
    const solid = (x, y, w, h, label, k = "b", size = 9.8) => patch(x, y, w, h) + pill(x, y, w, h, label, k, size);
    /* Numbered circle for steps */
    const dot = (x, y, n, k = "a") => patch(x - 9, y - 9, 18, 18) + `<circle cx="${x}" cy="${y}" r="9.5" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.5"/>` + txt(x, y + 3.6, n, P[k][0], 10);
    /* Sequence lanes: [[x, name, colour]], dashed lifelines down to y2 */
    const lanes = (list, y2) => list.map(([x, name, k = "b"]) => pill(x - 66, 12, 132, 28, name, k) + seg(x, 42, x, y2, "s", "3 5", 1)).join("");
    /* Message between two lanes, with its label above the line */
    const msg = (x1, x2, y, label, k = "b", dash = "") =>
        arr(x1 + (x2 > x1 ? 3 : -3), y, x2 + (x2 > x1 ? -5 : 5), y, k, dash) + patch((x1 + x2) / 2 - label.length * 3.1 - 6, y - 16, label.length * 6.2 + 12, 13) + mid((x1 + x2) / 2, y - 6, label, k, 10.2);
    /* Arrow with a label: above a flat arrow, on an opaque patch in the middle of a steep one */
    const link = (x1, y1, x2, y2, label, k = "s", dash = "") => {
        const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, w = label.length * 6 + 10;
        return arr(x1, y1, x2, y2, k, dash) + (Math.abs(y2 - y1) < 3 ? mid(cx, cy - 8, label, k === "s" ? "" : k, 9.8) : patch(cx - w / 2, cy - 8, w, 15) + mid(cx, cy + 3.5, label, k === "s" ? "" : k, 9.8));
    };
    /* Container that nests: Region > VPC > Availability Zone > subnet. Title at the top left */
    const nest = (x, y, w, h, title, k = "s", dash = "") =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${P[k][0]}" fill-opacity="0.045" stroke="${P[k][0]}" stroke-opacity="0.8" stroke-width="1.4"${dash ? ` stroke-dasharray="${dash}"` : ""}/>` + txt(x + 11, y + 17, title, P[k][0], 10, "start");
    /* State of a life cycle: rounded card with a status light */
    const state = (x, y, w, h, name, sub = "", k = "b") =>
        box(x, y, w, h, k, h / 2, 1.8) + `<circle cx="${x + 17}" cy="${y + h / 2}" r="4.5" fill="${P[k][0]}"/>` +
        txt(x + w / 2 + 8, y + h / 2 + (sub ? -2 : 4), name, C.text, 11.2) + (sub ? txt(x + w / 2 + 8, y + h / 2 + 12, sub, P[k][0], 9.4) : "");
    /* Axis pair with its origin at the bottom left. ticks: values of the y axis, drawn as faint lines */
    const axis = (x, base, w, h, { max = 1, ticks = [], unit = "", yLabel = "", xLabel = "" } = {}) =>
        ticks.map((v) => { const y = base - (v / max) * h; return seg(x, y, x + w, y, "s", "2 5", 0.7) + note(x - 7, y + 3.5, `${v}${unit}`, "", "end", 9.4); }).join("") +
        seg(x, base, x + w, base, "s") + seg(x, base, x, base - h - 6, "s") + (yLabel ? note(x - 4, base - h - 14, yLabel, "", "start", 9.8) : "") + (xLabel ? note(x + w, base + 30, xLabel, "", "end", 9.8) : "");
    /* Columns drawn to scale in the same frame as axis(). list: [[label, value, colour, text]] */
    const bars = (x, base, w, h, list, max = Math.max(...list.map((r) => r[1]))) => list.map(([label, v, k = "b", text = v], i) => {
        const slot = w / list.length, bw = Math.min(64, slot * 0.6), bh = Math.max(2, (v / max) * h), bx = x + slot * (i + 0.5) - bw / 2;
        return box(bx, base - bh, bw, bh, k, 4) + mid(bx + bw / 2, base - bh - 7, text, k, 10.4) + mid(bx + bw / 2, base + 15, label, "", 9.8);
    }).join("");
    /* Horizontal bars drawn to scale, label on the left and value behind the bar */
    const hbars = (x, y, w, list, { max = Math.max(...list.map((r) => r[1])), labelW = 130, row = 34 } = {}) => list.map(([label, v, k = "b", text = v], i) => {
        const bw = Math.max(2, (v / max) * (w - labelW)), by = y + i * row;
        return note(x + labelW - 10, by + 15, label, "", "end", 10.2) + box(x + labelW, by, bw, 22, k, 4) + note(x + labelW + bw + 8, by + 15, text, k, "start", 10.2);
    }).join("");

    /* ==== Diagrams, in the order of the course */
    const DIAGRAMS = {
        /* ==== 1. What AWS Is and How You Talk to It */
        "t01-capacity": diagram("Bought for the Peak, or Rented as Needed", 300, () => {
            const panel1 = (x, title, k, heights) => {
                let s = nest(x, 12, 336, 226, title, "s");
                heights.forEach(([label, servers, colour, text], i) => {
                    const h = servers * 11;
                    const bx = x + 34 + i * 100;
                    s += box(bx, 188 - h, 70, h, colour) + mid(bx + 35, 182 - h, text, colour, 10.5) + mid(bx + 35, 206, label, "", 10);
                });
                return s;
            };
            let s = panel1(16, "Fixed: sized for the peak", "r", [["normal", 12, "s", "12 servers"], ["peak weeks", 12, "s", "12 servers"], ["after", 12, "s", "12 servers"]]);
            s += panel1(368, "Rented: follows demand", "g", [["normal", 3, "g", "3 servers"], ["peak weeks", 12, "a", "12 servers"], ["after", 3, "g", "3 servers"]]);
            return s + mid(184, 228, "9 of 12 mostly idle outside the peak", "r", 10.5) + mid(536, 228, "extra 9 paid only while running", "g", 10.5);
        }, "Peak is 5 times normal for about four weeks, so fixed capacity idles", "a"),

        "t01-billing": diagram("Does Idle Time Cost Money?", 290, () => {
            const col = (x, title, name, price, idle, k) =>
                nest(x, 14, 220, 214, title, "s") + card2(x + 20, 48, 180, 48, name, price, "b") +
                note(x + 20, 122, "you are billed", "") + card(x + 20, 132, 180, 30, idle[0], k, 11) +
                note(x + 20, 188, "at 3 a.m. with no traffic", "") + card(x + 20, 196, 180, 24, idle[1], k, 10.5);
            return col(16, "IaaS: a server", "EC2 m7g.large", "$0.0816 per hour", ["per hour it runs", "still $0.0816 an hour"], "a") +
                col(250, "Managed: a database", "RDS db.m7g.large", "$0.337 per hour, Multi-AZ", ["per hour it runs", "still $0.337 an hour"], "a") +
                col(484, "Serverless: a function", "Lambda get-parcel", "$0.20 per million calls", ["per call and run time", "no calls, no compute bill"], "g");
        }, "Ask of every service: what does it cost when nobody is using it?", "a"),

        "t01-kitepost": diagram("Four Jobs, a Handful of Services", 330, () => {
            const row = (y, job, parts) => {
                let s = note(18, y + 24, job, "") ;
                let x = 138;
                parts.forEach(([label, sub, k, w], i) => {
                    s += card2(x, y, w, 46, label, sub, k);
                    if (i < parts.length - 1) s += arr(x + w + 3, y + 23, x + w + 23, y + 23, "s");
                    x += w + 27;
                });
                return s;
            };
            return row(14, "Merchant portal", [["Shops", "browser", "s", 90], ["Load balancer", "portal-alb", "p", 116], ["EC2 servers", "portal-asg", "a", 116], ["RDS", "kitepost-billing", "b", 136]]) +
                row(80, "Scan ingest", [["Scanners", "depot, van", "s", 90], ["SQS queue", "scan-events", "p", 116], ["Lambda", "scan-ingest", "a", 116], ["DynamoDB", "Parcels", "b", 136]]) +
                row(146, "Tracking", [["Anyone", "parcel id", "s", 90], ["HTTP API", "kitepost-api", "p", 116], ["Lambda", "get-parcel", "a", 116], ["DynamoDB", "Parcels", "b", 136]]) +
                row(212, "Delivery proof", [["Driver", "phone", "s", 90], ["S3 bucket", "pod photos", "b", 116], ["Lambda", "notify-recipient", "a", 116], ["Recipient", "gets message", "g", 136]]);
        }, "Learn what each family does, then combine a few services per job", "g"),

        "t01-four-doors": diagram("Four Tools, One API", 320, () => {
            const tools = [["Console", "you click"], ["CLI", "aws sqs ..."], ["SDK", "your code"], ["CloudFormation", "a template"]];
            let s = "";
            tools.forEach(([name, sub], i) => {
                const y = 14 + i * 62;
                s += card2(20, y, 150, 48, name, sub, "b");
                s += curve(`M 173 ${y + 24} L 222 ${y + 24} L 222 131 L 276 131`, "a");
            });
            s += card2(280, 104, 170, 54, "Signed HTTPS", "CreateQueue", "a");
            s += arr(453, 131, 505, 131, "a");
            s += nest(490, 34, 214, 190, "Region us-east-1", "s") + card2(510, 104, 174, 54, "SQS endpoint", "sqs.us-east-1", "p");
            s += arr(597, 161, 597, 178, "g") + card(520, 182, 154, 30, "queue scan-events", "g", 10.5);
            return s + mid(365, 178, "same permissions", "", 10) + mid(365, 193, "for all four", "", 10);
        }, "If you can click it, there is an API call behind it that you can script", "p"),

        "t01-responsibility": diagram("Who Runs Each Layer", 330, () => {
            const layers = ["Data and access", "Your code / app", "Runtime, database", "Operating system", "Hardware, building"];
            const cols = [["EC2", ["you", "you", "you", "you", "AWS"]], ["RDS", ["you", "you", "shared", "AWS", "AWS"]],
                ["Lambda", ["you", "you", "AWS*", "AWS", "AWS"]], ["S3", ["you", "you", "AWS", "AWS", "AWS"]]];
            let s = "";
            layers.forEach((layer, i) => { s += note(16, 62 + i * 36, layer, ""); });
            cols.forEach(([name, owners], c) => {
                const x = 176 + c * 134;
                s += mid(x + 60, 24, name, "", 13);
                owners.forEach((owner, i) => {
                    s += card(x, 42 + i * 36, 120, 30, owner, owner === "you" ? "a" : owner === "shared" ? "p" : "g", 11);
                });
            });
            return s + note(176, 244, "* default: Lambda applies runtime updates.  S3 code row: the program that calls it.", "", "start", 10);
        }, "AWS takes over more layers as you go right. Data and access stay yours", "a"),

        "t01-pillars": diagram("One Choice, Two Pillars Pull Apart", 280, () => {
            let s = card2(20, 84, 180, 60, "One database", "$0.168 per hour", "s");
            s += link(203, 114, 297, 114, "add standby", "a");
            s += card2(300, 84, 180, 60, "Multi-AZ database", "$0.337 per hour", "b");
            s += curve("M 483 100 L 505 100 L 505 58 L 525 58", "g") + curve("M 483 128 L 505 128 L 505 178 L 525 178", "r");
            s += card2(528, 30, 176, 56, "Reliability", "better: a second copy", "g");
            s += card2(528, 150, 176, 56, "Cost", "worse: about double", "r");
            return s + mid(250, 190, "db.m7g.large, PostgreSQL, us-east-1", "", 10.5);
        }, "Name what you gain and what you pay, then decide for this workload", "p"),

        "t01-emulator": diagram("Same Code, Different Address", 270, () => {
            let s = card2(20, 84, 160, 56, "Your script", "CreateQueue", "b");
            s += curve("M 183 98 L 250 98 L 250 56 L 336 56", "a") + curve("M 183 126 L 250 126 L 250 170 L 336 170", "g");
            s += card2(340, 28, 170, 56, "AWS endpoint", "sqs.us-east-1", "a") + card2(340, 142, 170, 56, "Moto emulator", "on your machine", "g");
            s += arr(513, 56, 547, 56, "a") + arr(513, 170, 547, 170, "g");
            s += card2(550, 28, 154, 56, "Real queue", "real bill", "a") + card2(550, 142, 154, 56, "Pretend queue", "no bill", "g");
            return s;
        }, "An emulator is good for practice, never proof of AWS defaults or limits", "g"),

        /* ==== 2. Regions, Availability Zones and the Edge */
        "t02-region-map": diagram("A Region Holds Separate Zones; the Edge Sits Outside", 310, () => {
            let s = card2(16, 112, 92, 48, "Viewer", "Columbus", "b");
            s += card2(150, 112, 104, 48, "Edge PoP", "cache + DNS", "a");
            s += link(110, 136, 148, 136, "", "a") + link(256, 136, 298, 136, "", "a");
            s += nest(284, 48, 420, 196, "Region us-east-1", "p");
            ["a", "b", "c"].forEach((z, i) => {
                const x = 300 + i * 136;
                s += nest(x, 82, 116, 112, "us-east-1" + z, "b", "5 4");
                s += card(x + 14, 112, 88, 32, "data centre", "b", 10);
                s += card(x + 14, 152, 88, 32, "data centre", "b", 10);
            });
            s += seg(416, 138, 436, 138, "g") + seg(552, 138, 572, 138, "g");
            s += mid(494, 220, "green links: private fibre between zones", "g", 10.5);
            s += mid(202, 182, "over 700", "", 10) + mid(202, 196, "such sites", "", 10);
            return s;
        }, "Your app runs in a Region. The edge only brings answers closer to the viewer.", "g"),

        "t02-choose-region": diagram("Rules Remove Regions, Then Speed and Price Rank Them", 270, () => {
            let s = card2(16, 92, 110, 52, "34 Regions", "standard account", "s");
            s += card2(160, 92, 110, 52, "1. Law", "stay in Canada", "r");
            s += card2(304, 92, 110, 52, "2. Services", "all offered?", "r");
            s += card2(448, 92, 110, 52, "3. Latency", "measure it", "p");
            s += card2(592, 92, 110, 52, "4. Price", "per Region", "p");
            for (const x of [128, 272, 416, 560]) s += link(x, 118, x + 30, 118, "", "a");
            s += seg(160, 164, 414, 164, "r") + mid(287, 182, "remove: a Region fails or passes", "r", 11);
            s += seg(448, 164, 702, 164, "p") + mid(575, 182, "rank: better or worse", "p", 11);
            return s;
        }, "Never trade a legal rule for a few milliseconds or a few cents.", "a"),

        "t02-sla-bars": diagram("Two Zones Turn Hours of Allowed Downtime Into Minutes", 240, () => {
            let s = note(20, 62, "EC2 SLA: downtime allowed in a 730-hour month", "", "start", 11.5);
            s += hbars(20, 80, 580, [
                ["One server, 99.5%", 219, "r", "219 min"],
                ["Two zones, 99.99%", 4.4, "g", "4.4 min"],
            ], { max: 219, labelW: 150, row: 40 });
            s += note(20, 180, "A promise backed by service credits. Failures can still exceed it.", "", "start", 10.5);
            return s;
        }, "Spread servers over two or more zones: 219 minutes becomes 4.4.", "g"),

        "t02-az-ids": diagram("The Same Letter Can Be a Different Building", 290, () => {
            let s = panel(16, 48, 200, 180, "PRODUCTION 123456789012", "b");
            s += panel(504, 48, 200, 180, "DEVELOPMENT 111122223333", "b");
            const left = ["us-east-1a", "us-east-1b", "us-east-1c"];
            const ids = ["use1-az6", "use1-az1", "use1-az2"];
            ids.forEach((id, i) => {
                const y = 84 + i * 46;
                s += card(46, y, 140, 32, left[i], "b", 11);
                s += card(290, y, 140, 32, id, i === 0 ? "g" : "s", 11);
                s += card(534, y, 140, 32, left[[2, 0, 1][i]], "b", 11);
                s += seg(188, y + 16, 288, y + 16, i === 0 ? "g" : "s");
                s += seg(432, y + 16, 532, y + 16, i === 0 ? "g" : "s");
            });
            s += mid(360, 66, "physical zone", "", 11);
            return s;
        }, "use1-az6 is us-east-1a for one account and us-east-1c for the other. Match IDs.", "g"),

        "t02-places": diagram("Each Kind of Place Puts Something Different Near You", 300, () => {
            let s = card2(16, 114, 120, 52, "Region", "everything", "p");
            const places = [
                [48, "Edge location", "caches files, DNS", "city near the viewer", "a"],
                [96, "Local Zone", "some services", "near a large city", "b"],
                [144, "Wavelength", "servers, disks", "inside a 5G network", "b"],
                [192, "Outposts", "AWS rack", "your own building", "b"],
            ];
            places.forEach(([y, name, what, where, k]) => {
                s += curve(`M 138 140 L 190 140 L 190 ${y + 20} L 236 ${y + 20}`, k === "a" ? "a" : "s");
                s += card2(240, y, 210, 40, name, what, k);
                s += note(470, y + 24, where, "", "start", 11.5);
            });
            return s;
        }, "Edge: cached copies. The other three: your own servers, still run from a Region.", "a"),

        "t02-scope": diagram("The Size of a Service Decides What a Failure Removes", 280, () => {
            let s = "";
            const columns = [
                [16, "ZONAL", "r", ["EC2 server", "EBS disk"], "zone fails:", "it is gone"],
                [252, "REGIONAL", "g", ["S3 bucket", "DynamoDB table"], "zone fails:", "keeps working"],
                [488, "GLOBAL", "p", ["IAM", "Route 53"], "one for all", "Regions"],
            ];
            columns.forEach(([x, title, k, items, line1, line2]) => {
                s += panel(x, 48, 216, 180, title, k);
                items.forEach((item, i) => { s += card(x + 28, 82 + i * 42, 160, 32, item, "b", 11.5); });
                s += mid(x + 108, 190, line1, k, 11.5) + mid(x + 108, 208, line2, k, 11.5);
            });
            return s;
        }, "Zonal resources are yours to spread. Regional services spread themselves.", "g"),

        "t02-capacity": diagram("Three Zones Need Fewer Spare Servers Than Two", 290, () => {
            let s = panel(16, 48, 336, 186, "TWO ZONES: 4 SERVERS", "a");
            s += panel(368, 48, 336, 186, "THREE ZONES: 3 SERVERS", "g");
            const zone = (x, w, name, count, failed) => {
                let out = nest(x, 80, w, 108, name, failed ? "r" : "b", "5 4");
                for (let i = 0; i < count; i++) out += card(x + 12, 112 + i * 36, w - 24, 28, failed ? "lost" : "server", failed ? "r" : "b", 10.5);
                return out;
            };
            s += zone(30, 148, "1a", 2, true) + zone(190, 148, "1b", 2, false);
            s += zone(380, 98, "1a", 1, true) + zone(487, 98, "1b", 1, false) + zone(594, 98, "1c", 1, false);
            s += mid(184, 214, "2 left, $238.28 a month", "", 11.5);
            s += mid(536, 214, "2 left, $178.71 a month", "g", 11.5);
            return s;
        }, "Keep 2 servers after losing a zone: 3 zones cost $59.57 a month less.", "g"),

        /* ==== 3. Accounts, the Root User and the Console */
        "t03-account": diagram("One Account Is a Container, a Boundary and a Bill", 300, () => {
            let s = nest(16, 14, 450, 222, "kitepost-prod 123456789012", "p");
            s += card2(36, 56, 190, 50, "Container", "holds resources", "b");
            s += card2(36, 118, 190, 50, "Security boundary", "closed by default", "g");
            s += card2(36, 180, 190, 44, "Bill", "its own costs", "a");
            s += card(270, 62, 176, 38, "Parcels table", "b") + card(270, 116, 176, 38, "scan-events queue", "b") + card(270, 170, 176, 38, "photo bucket", "b");
            s += nest(540, 14, 164, 222, "kitepost-dev", "s");
            s += card2(554, 70, 136, 50, "Developer test", "111122223333", "s");
            s += link(550, 154, 470, 154, "", "r", "5 4") + mid(503, 134, "no access", "r", 10.5) + mid(503, 174, "unless granted", "r", 9.6);
            return s;
        }, "Separate accounts keep mistakes, quotas and costs apart", "p"),

        "t03-signup": diagram("Two Sign-Up Paths Give Different Things", 290, () => {
            let s = panel(16, 14, 336, 214, "ADVANCED (CLASSIC)", "b") + panel(368, 14, 336, 214, "NEW (LIMITED RELEASE)", "a");
            s += card2(36, 50, 296, 44, "Email + password", "payment and phone check", "b") + arr(184, 96, 184, 108, "b");
            s += card2(36, 112, 296, 44, "Standalone account", "has a root user", "p") + arr(184, 158, 184, 170, "b");
            s += card2(36, 174, 296, 44, "All services, every Region", "you control it all", "g");
            s += card2(388, 50, 296, 44, "AWS Builder ID", "Google, GitHub, email and more", "a") + arr(536, 96, 536, 108, "a");
            s += card2(388, 112, 296, 44, "Project with an account", "no root user", "p") + arr(536, 158, 536, 170, "a");
            s += card2(388, 174, 296, 44, "One assigned Region", "not every service", "s");
            return s;
        }, "Older material shows only the left path. This course uses it.", "b"),

        "t03-root": diagram("Root Is Locked Away, Daily Work Uses a Role", 300, () => {
            let s = nest(230, 14, 474, 228, "Account 123456789012", "s");
            s += card2(24, 56, 150, 50, "Root email", "group mailbox", "a") + link(178, 81, 266, 81, "rare", "a", "5 4");
            s += card2(270, 56, 170, 50, "Root user", "MFA, no access keys", "r") + link(444, 81, 516, 81, "only for", "r", "5 4");
            s += card2(520, 56, 170, 50, "Root-only tasks", "close, unlock", "s");
            s += card2(24, 170, 150, 50, "Maya, Tomas", "every day", "b") + link(178, 195, 266, 195, "sign in", "g");
            s += card2(270, 170, 170, 50, "Admin role", "short-lived session", "g") + link(444, 195, 516, 195, "do", "g");
            s += card2(520, 170, 170, 50, "Daily work", "build and operate", "b");
            return s;
        }, "If a task is not on the root-only list, do not use root", "r"),

        "t03-checklist": diagram("The First Day in Order", 290, () => {
            const row = (y, items, k) => items.map(([label, sub], i) => card2(24 + i * 232, y, 208, 52, label, sub, k) + (i < 2 ? arr(236 + i * 232, y + 26, 252 + i * 232, y + 26, k) : "")).join("");
            let s = note(24, 30, "1. Lock the root user", "r") + row(40, [["Root MFA", "two devices"], ["No root keys", "delete any"], ["Alias", "kitepost-prod"]], "r");
            s += note(24, 128, "2. Make sure someone hears about problems", "a") + row(138, [["Contacts", "billing, ops, security"], ["Billing access", "turn on as root"], ["Budget alert", "warns, no stop"]], "a");
            s += card(256, 200, 208, 34, "3. Admin identity", "g") + note(478, 221, "then stop using root", "g");
            return s;
        }, "Secure first, build second", "g"),

        "t03-console": diagram("The Console Shows One Region at a Time", 290, () => {
            let s = panel(16, 14, 330, 216, "CONSOLE: us-west-2 SELECTED", "a") + panel(374, 14, 330, 216, "CONSOLE: us-east-1 SELECTED", "g");
            s += card2(36, 52, 290, 44, "DynamoDB, Tables", "Region: Oregon", "a") + card2(36, 130, 290, 64, "No tables", "it looks deleted", "s");
            s += card2(394, 52, 290, 44, "DynamoDB, Tables", "Region: N. Virginia", "g") + card2(394, 130, 290, 64, "Parcels", "it was here all along", "b");
            s += link(348, 74, 390, 74, "", "g");
            return s;
        }, "Empty list? Check the account and the Region before anything else", "a"),

        "t03-arn": diagram("Read an ARN Field by Field", 270, () => {
            const xs = [96, 166, 256, 346, 466], ws = [66, 86, 86, 116, 238];
            const head = ["partition", "service", "Region", "account", "resource"];
            let s = head.map((h, i) => mid(xs[i] + ws[i] / 2, 36, h, "", 10.5)).join("");
            const row = (y, label, parts) => note(16, y + 24, label, "p") + parts.map(([text, k], i) => card(xs[i], y, ws[i], 40, text, k, 10.5)).join("");
            s += row(48, "Table", [["aws", "s"], ["dynamodb", "p"], ["us-east-1", "b"], ["123456789012", "a"], ["table/Parcels", "g"]]);
            s += row(108, "Photo", [["aws", "s"], ["s3", "p"], ["empty", "s"], ["empty", "s"], ["kitepost-pod-photos-…/KP-7F3K9Q.jpg", "g"]]);
            s += row(168, "Role", [["aws", "s"], ["iam", "p"], ["empty", "s"], ["123456789012", "a"], ["role/scan-ingest-role", "g"]]);
            return s;
        }, "Every ARN starts with arn: and has colons even where a field is empty", "p"),

        "t03-closing": diagram("A Closed Account Can Come Back for 90 Days", 250, () => {
            let s = state(24, 70, 170, 48, "Open", "resources run", "g");
            s += link(198, 94, 282, 94, "close", "a");
            s += state(286, 70, 170, 48, "Closed", "90 days", "a");
            s += link(460, 94, 544, 94, "day 90", "r");
            s += state(548, 70, 150, 48, "Gone", "content deleted", "r");
            s += curve("M 371 122 L 371 164 L 109 164 L 109 122", "g") + mid(240, 156, "reopen as root", "g", 10.5);
            s += mid(624, 142, "ID never reused", "r", 10.5);
            return s;
        }, "Save your data before you close: after 90 days nobody can get it back", "r"),

        /* ==== 4. IAM Basics: Users, Roles and Policies */
        "t04-two-checks": diagram("Every Call Passes Two Checks", 270, () => {
            let s = card2(20, 62, 124, 56, "Signed request", "s3:PutObject", "b") + link(146, 90, 196, 90, "", "a");
            s += card2(200, 62, 150, 56, "Authentication", "who are you?", "p") + link(352, 90, 402, 90, "known", "g");
            s += card2(406, 62, 150, 56, "Authorisation", "may you do it?", "p") + link(558, 90, 608, 90, "yes", "g");
            s += card2(612, 62, 92, 56, "S3", "saves it", "g");
            s += arr(275, 120, 275, 156, "r") + arr(481, 120, 481, 156, "r");
            s += card2(190, 160, 170, 46, "Refused", "bad or unknown signature", "r");
            s += card2(396, 160, 170, 46, "AccessDenied", "no policy allows it", "r");
            return s + mid(82, 140, "portal server", "", 9.6);
        }, "A valid identity is not enough: a policy must also allow the action on that resource", "p"),

        "t04-identities": diagram("Users Keep Keys, Roles Lend Them", 300, () => {
            let s = panel(16, 14, 222, 228, "IAM USER", "a") + panel(249, 14, 222, 228, "IAM GROUP", "s") + panel(482, 14, 222, 228, "IAM ROLE", "g");
            s += card2(46, 52, 162, 46, "tomas", "one identity", "a") + arr(127, 100, 127, 130, "a");
            s += card2(46, 134, 162, 46, "AKIA... + secret", "long-term key", "a") + mid(127, 206, "works until turned off", "a", 9.6) + mid(127, 224, "at most 2 keys", "", 9.6);
            s += card2(279, 52, 162, 46, "Developers", "only holds policies", "s") + arr(360, 130, 360, 100, "s");
            s += card2(279, 134, 162, 46, "users inside", "tomas, ...", "b") + mid(360, 206, "no sign-in, no calls", "", 9.6) + mid(360, 224, "no groups inside groups", "", 9.6);
            s += card2(512, 52, 162, 46, "scan-ingest-role", "trusted: Lambda", "g") + arr(593, 100, 593, 130, "g");
            s += card2(512, 134, 162, 46, "ASIA... + token", "temporary", "g") + mid(593, 206, "expires by itself", "g", 9.6) + mid(593, 224, "1 hour by default", "", 9.6);
            return s;
        }, "A leaked role session dies on its own; a leaked user key works until someone notices", "g"),

        "t04-statement": diagram("A Statement Applies Only When Every Line Matches", 290, () => {
            let s = panel(16, 14, 320, 218, "THE REQUEST", "b") + panel(384, 14, 320, 218, "THE STATEMENT: Effect Allow", "p");
            [["s3:GetObject", "Action s3:GetObject", 56], ["labels/M-1042/KP-7F3K9Q.pdf", "Resource labels/*", 112], ["sent over HTTPS", "SecureTransport is true", 168]].forEach(([left, right, y]) => {
                s += card(36, y, 280, 38, left, "b") + link(318, y + 19, 402, y + 19, "match", "g") + card(406, y, 276, 38, right, "g");
            });
            return s + mid(176, 224, "labels = kitepost-labels-123456789012", "", 9.6);
        }, "Three matches, so the Allow counts; one miss and the statement is ignored", "g"),

        "t04-two-sides": diagram("Two Places to Write a Permission", 280, () => {
            let s = panel(16, 14, 332, 208, "IDENTITY-BASED", "b") + panel(372, 14, 332, 208, "RESOURCE-BASED", "p");
            s += card2(100, 50, 164, 46, "portal-ec2-role", "policy sits here", "b") + arr(182, 98, 182, 140, "b") + card2(100, 144, 164, 46, "labels bucket", "named as Resource", "s");
            s += mid(182, 212, "says: what may I do?", "b", 10);
            s += card2(456, 50, 164, 46, "portal-ec2-role", "named as Principal", "s") + arr(538, 98, 538, 140, "p") + card2(456, 144, 164, 46, "labels bucket", "policy sits here", "p");
            return s + mid(538, 212, "says: who may use me?", "p", 10);
        }, "Same account: usually one Allow is enough. Across accounts: both sides must allow", "a"),

        "t04-three-rules": diagram("Deny First, Then Allow, Otherwise No", 300, () => {
            let s = card2(24, 40, 150, 50, "Request", "s3:DeleteObject", "b") + link(176, 65, 236, 65, "", "a");
            s += card2(240, 40, 180, 50, "A Deny matches?", "any policy", "p") + link(422, 65, 540, 65, "yes", "r");
            s += card2(544, 40, 160, 50, "Denied", "explicit deny", "r");
            s += link(330, 92, 330, 132, "", "a") + note(340, 116, "no", "");
            s += card2(240, 136, 180, 50, "An Allow matches?", "any policy", "p") + link(422, 161, 540, 161, "yes", "g");
            s += card2(544, 136, 160, 50, "Allowed", "explicit allow", "g");
            s += link(330, 188, 330, 208, "", "a") + note(340, 202, "no", "") + card(240, 212, 180, 32, "Denied: implicit", "r");
            return s;
        }, "A Deny cannot be outvoted: adding more Allows never changes the answer", "r"),

        "t04-who-gets-what": diagram("People and Programs Each Get a Role", 300, () => {
            let s = "";
            [["Tomas", "a person", "Identity Center", "sign in with MFA", "KitepostDeveloper", 26],
             ["Portal on EC2", "Node.js app", "Instance profile", "holds one role", "portal-ec2-role", 98],
             ["scan-ingest", "Lambda function", "Lambda", "assumes it", "scan-ingest-role", 170]].forEach(([who, sub, via, how, role, y]) => {
                s += card2(20, y, 150, 50, who, sub, "b") + link(172, y + 25, 236, y + 25, "", "a");
                s += card2(240, y, 170, 50, via, how, "p") + link(412, y + 25, 496, y + 25, "gets", "g");
                s += card2(500, y, 204, 50, role, "temporary credentials", "g");
            });
            return s;
        }, "No long-term key is stored anywhere: not in code, not in a file, not on the server", "g"),

        "t04-denied": diagram("The Message Names Who, What, Where and Why", 320, () => {
            let s = "";
            [["WHO", "assumed-role/portal-ec2-role/i-0f1e...", "expected identity?", "b", 16],
             ["WHAT", "s3:PutObject", "is the action listed?", "a", 76],
             ["WHERE", "...labels-123456789012/M-1042/KP-7F3K9Q.pdf", "does the ARN match?", "p", 136],
             ["WHY", "no identity-based policy allows it", "implicit: add an Allow", "r", 196]].forEach(([part, text, check, k, y]) => {
                s += pill(16, y + 11, 66, 26, part, k, 10) + card(94, y, 388, 48, text, k, 10.4) + link(484, y + 24, 524, y + 24, "", k) + card(528, y, 176, 48, check, "s", 10.2);
            });
            return s;
        }, "\"Explicit deny\" in the WHY line means: find the Deny, because a new Allow will not help", "r"),

        /* ==== 5. The CLI, the SDK and Credentials */
        "t05-signin-paths": diagram("Sign In and Let the Keys Expire", 300, () => {
            let s = "";
            const rows = [
                [58, "aws login", "browser sign-in", "temporary keys", "15 min, renewed to 12 h", "g", "g"],
                [122, "aws sso login", "Identity Center", "temporary keys", "for one account + role", "g", "g"],
                [186, "aws configure", "paste a key", "stored access key", "never expires: avoid", "r", "r"],
            ];
            rows.forEach(([y, cmd, how, kind, life, k, lk]) => {
                s += card2(20, y, 150, 50, cmd, how, "b");
                s += link(172, y + 25, 262, y + 25, "gives", lk);
                s += card2(266, y, 200, 50, kind, life, k);
                s += link(468, y + 25, 572, y + 25, "signs", lk);
            });
            s += card2(576, 58, 124, 178, "AWS API", "HTTPS", "p");
            return s;
        }, "Prefer keys that expire by themselves over a key stored in a file", "g"),

        "t05-two-files": diagram("Two Files, Two Ways to Name a Profile", 320, () => {
            let s = panel(16, 48, 344, 214, "~/.aws/config : settings", "b");
            s += card2(32, 78, 312, 44, "[default]", "region = us-east-1", "s");
            s += card2(32, 132, 312, 52, "[profile kitepost-dev]", "account 111122223333, role KitepostDeveloper", "b");
            s += card2(32, 204, 312, 44, "[sso-session kitepost]", "where to sign in", "p");
            s += arr(188, 186, 188, 200, "p");
            s += panel(376, 48, 328, 214, "~/.aws/credentials : keys only", "a");
            s += card2(392, 78, 296, 44, "[default]", "key id + secret", "s");
            s += card2(392, 132, 296, 52, "[kitepost-dev]", "no word 'profile' here", "a");
            s += mid(540, 214, "Keys for one profile in both files:", "", 11);
            s += mid(540, 232, "this file wins", "a", 12);
            return s;
        }, "config says [profile name]; credentials says [name]", "a"),

        "t05-chain": diagram("The SDK Stops at the First Place That Answers", 390, () => {
            let s = "";
            const items = [
                ["1", "environment variables", "stale exports answer here", "r"],
                ["2", "IAM Identity Center", "Tomas's laptop", "g"],
                ["3", "shared files", "", "s"],
                ["4", "aws login", "", "s"],
                ["5", "external program", "", "s"],
                ["6", "web identity token file", "", "s"],
                ["7", "container role", "route-planner task", "g"],
                ["8", "EC2 instance profile", "portal server", "g"],
            ];
            items.forEach(([n, label, who, k], i) => {
                const y = 48 + i * 35;
                s += dot(40, y + 14, n);
                s += card(64, y, 280, 29, label, k, 11.5);
                if (who) {
                    s += link(346, y + 14, 424, y + 14, "answers", k);
                    s += card(428, y, 272, 29, who, k, 11.5);
                }
            });
            s += note(428, 142, "Asked from the top, one by one.", "s", "start", 11);
            s += note(428, 162, "Nothing later is asked.", "s", "start", 11);
            return s;
        }, "A higher place hides every place below it", "a"),

        "t05-query-pipeline": diagram("The Server Filters First, Your Laptop Last", 270, () => {
            let s = nest(16, 48, 188, 130, "AWS service", "s");
            s += card2(30, 84, 160, 76, "server filter", "--filters, --prefix", "b");
            s += nest(268, 48, 436, 130, "your computer", "p");
            s += card2(282, 84, 130, 76, "whole answer", "2 photos", "b");
            s += card2(436, 84, 120, 76, "--query", "size > 400000", "p");
            s += card2(580, 84, 112, 76, "--output", "1 key, text", "g");
            s += link(194, 122, 278, 122, "network", "a");
            s += arr(414, 122, 434, 122, "p");
            s += arr(558, 122, 578, 122, "g");
            s += mid(108, 196, "less data is sent", "", 11);
            s += mid(486, 196, "data already sent is only hidden", "", 11);
            return s;
        }, "Filter at the service when you can; use --query to tidy what remains", "p"),

        "t05-text-trap": diagram("Text Output Runs the Query Once per Page", 290, () => {
            let s = card2(20, 62, 210, 48, "page 1", "KP-2M8XTD.pdf", "b");
            s += card2(20, 122, 210, 48, "page 2", "KP-7F3K9Q.pdf", "b");
            s += note(20, 196, "Query: Contents[0].Key", "p", "start", 11.5);
            s += note(20, 216, "meaning: the first key", "s", "start", 11);
            s += panel(270, 48, 434, 82, "--output json", "g");
            s += card(286, 80, 160, 36, "join pages", "g", 11.5);
            s += link(448, 98, 512, 98, "query", "g");
            s += card(516, 80, 172, 36, "1 key", "g", 11.5);
            s += panel(270, 140, 434, 82, "--output text", "r");
            s += card(286, 172, 160, 36, "query page 1, 2", "r", 11.5);
            s += link(448, 190, 512, 190, "print", "r");
            s += card(516, 172, 172, 36, "2 keys", "r", 11.5);
            s += arr(232, 86, 266, 92, "g");
            s += arr(232, 146, 266, 182, "r");
            return s;
        }, "With text output, 'the first' means the first of every page", "r"),

        "t05-sdk-call": diagram("What One send() Does for You", 290, () => {
            let s = card2(16, 92, 122, 56, "your code", "send(command)", "b");
            s += nest(168, 48, 372, 176, "the client", "p");
            s += card2(184, 80, 160, 46, "Region + keys", "from the chain", "p");
            s += card2(364, 80, 160, 46, "sign", "keys stay here", "p");
            s += card2(364, 160, 160, 46, "retry", "up to 3 tries", "a");
            s += card2(590, 80, 114, 46, "S3 API", "us-east-1", "g");
            s += arr(140, 120, 180, 104, "b");
            s += arr(346, 103, 360, 103, "p");
            s += link(526, 103, 586, 103, "HTTPS", "a");
            s += curve("M 646 128 L 646 183 L 530 183", "a", "5 4");
            s += note(560, 201, "retryable error", "a", "start", 10.5);
            s += card2(184, 160, 160, 46, "data or throw", "name, $metadata", "g");
            s += arr(362, 183, 348, 183, "g");
            s += curve("M 182 183 L 77 183 L 77 152", "g");
            return s;
        }, "You write the command; the client handles keys, signing, retries and errors", "p"),

        "t05-debug-tree": diagram("Start From the Message You See", 310, () => {
            let s = "";
            const rows = [
                [52, "must specify a region", "no Region found", "set region in the profile", "a"],
                [104, "InvalidClientTokenId", "wrong or old keys", "run: aws configure list", "r"],
                [156, "AccessDenied", "keys fine, no permission", "who am I? read the policy", "r"],
                [208, "only 1,000 results", "a page, not the list", "use a paginator", "p"],
            ];
            rows.forEach(([y, seen, cause, fix, k]) => {
                s += card(16, y, 196, 40, seen, k, 11.5);
                s += link(214, y + 20, 262, y + 20, "", k);
                s += card(266, y, 184, 40, cause, "s", 11.5);
                s += arr(452, y + 20, 500, y + 20, "g");
                s += card(504, y, 200, 40, fix, "g", 11.5);
            });
            return s;
        }, "Read the error name first, then check identity, Region and paging", "g"),

        /* ==== 6. EC2: Virtual Servers */
        "t06-type-name": diagram("An Instance Type Name Has Four Parts", 270, () => {
            let s = "";
            [["m", "series", "general purpose", "b", 40], ["7", "generation", "7th", "p", 210], ["g", "option", "Graviton (Arm)", "a", 380], [".large", "size", "2 vCPU, 8 GiB", "g", 550]].forEach(([part, label, meaning, colour, x]) => {
                s += card(x + 15, 16, 100, 56, part, colour, 24) + arr(x + 65, 74, x + 65, 106, colour) + card2(x, 110, 130, 54, label, meaning, colour);
            });
            return s + mid(360, 196, "m7g.large: Kitepost's portal server, $0.0816 an hour", "", 12);
        }, "Letters say what kind, the number how new, the word after the dot how big", "b"),

        "t06-launch": diagram("A Launch Combines Choices Into One Server", 330, () => {
            let s = "";
            [["AMI", "Amazon Linux 2023", "b"], ["Instance type", "m7g.large", "b"], ["Subnet", "10.20.10.0/24", "b"], ["Security group", "portal-sg", "p"]].forEach(([a, b, k], i) => {
                s += card2(20, 16 + i * 62, 170, 48, a, b, k) + arr(192, 40 + i * 62, 282, 100 + i * 20, k);
            });
            [["Root volume", "EBS disk", "b"], ["Instance profile", "portal-ec2-role", "p"], ["User data", "first-boot script", "a"]].forEach(([a, b, k], i) => {
                s += card2(530, 46 + i * 62, 170, 48, a, b, k) + arr(528, 70 + i * 62, 438, 110 + i * 20, k);
            });
            return s + card2(286, 96, 148, 84, "Instance", "us-east-1a", "g");
        }, "Change one choice and you get a different server: save them in a template", "g"),

        "t06-states": diagram("Only the Running State Costs Instance Money", 300, () => {
            let s = state(16, 50, 120, 46, "pending", "not billed", "s") + state(204, 50, 120, 46, "running", "billed", "a") + state(392, 50, 120, 46, "stopping", "not billed", "s") + state(580, 50, 124, 46, "stopped", "disk billed", "p");
            s += arr(138, 73, 200, 73, "a") + link(326, 73, 388, 73, "stop", "s") + arr(514, 73, 576, 73, "s");
            s += curve("M 642 48 L 642 24 L 76 24 L 76 46", "b") + mid(360, 17, "start: usually a new host", "b", 10.5);
            s += state(204, 170, 130, 46, "shutting-down", "not billed", "r") + state(420, 170, 130, 46, "terminated", "gone for good", "r");
            s += arr(264, 98, 264, 166, "r") + note(274, 136, "terminate", "r") + arr(336, 193, 416, 193, "r");
            s += curve("M 224 98 C 190 150 140 110 222 98", "b") + mid(120, 134, "reboot: same host", "b", 10.5);
            return s;
        }, "Hibernating is the exception: it is billed while stopping", "a"),

        "t06-connect": diagram("Three Ways In, and Only SSH Needs an Open Port", 320, () => {
            let s = nest(400, 12, 304, 250, "VPC, private subnet", "p");
            s += card2(548, 100, 140, 76, "Portal server", "no public IP", "b");
            s += card2(20, 34, 150, 46, "Session Manager", "browser or CLI", "g") + card2(20, 115, 150, 46, "Connect Endpoint", "IAM tunnel", "a") + card2(20, 196, 150, 46, "Plain SSH", "key file", "r");
            s += card2(230, 34, 130, 46, "Systems Manager", "AWS service", "g");
            s += arr(172, 57, 226, 57, "g") + curve("M 618 98 L 618 57 L 364 57", "g") + mid(490, 50, "agent calls out, 443", "g", 10.5);
            s += card(416, 115, 90, 46, "endpoint", "a") + link(172, 138, 412, 138, "open tunnel", "a") + arr(508, 138, 544, 138, "a");
            s += curve("M 172 219 L 618 219 L 618 180", "r", "5 4") + mid(390, 212, "needs port 22 and a public path", "r", 10.5);
            return s;
        }, "Prefer the green path: nothing is open towards the server", "g"),

        "t06-addresses": diagram("Stop and Start Changes an Automatic Public Address", 290, () => {
            let s = "";
            [["Before the stop", 16, false], ["After stop and start", 372, true]].forEach(([title, x, after]) => {
                s += panel(x, 14, 332, 212, title, "s");
                s += card2(x + 20, 48, 292, 44, "Private IPv4 (either server)", "10.20.0.25" + (after ? ", kept" : ""), "g");
                s += card2(x + 20, 106, 292, 44, "Server A: automatic public IPv4", after ? "203.0.113.77, a new one" : "203.0.113.10", after ? "r" : "b");
                s += card2(x + 20, 164, 292, 44, "Server B: Elastic IP instead", "203.0.113.200" + (after ? ", kept" : ""), "g");
            });
            return s;
        }, "Every public IPv4 costs $0.005 an hour, about $3.65 a month", "a"),

        /* ==== 7. EBS: Disks for Your Servers */
        "t07-three-storage": diagram("Pick by How the Software Reads the Data", 290, () => {
            let s = panel(14, 14, 224, 214, "BLOCK: EBS", "b") + panel(248, 14, 224, 214, "FILE: EFS", "p") + panel(482, 14, 224, 214, "OBJECT: S3", "g");
            s += card2(66, 50, 120, 46, "One server", "in one AZ", "b") + arr(126, 98, 126, 128, "b");
            s += cells(["0", "1", "2", "3", "4"], 46, 134, 32, { k: "b" });
            s += mid(126, 196, "numbered blocks of", "", 11) + mid(126, 212, "one raw disk", "", 11);
            s += card(260, 50, 92, 46, "Server A", "p") + card(368, 50, 92, 46, "Server B", "p");
            s += arr(306, 98, 340, 128, "p") + arr(414, 98, 380, 128, "p");
            s += card2(300, 132, 120, 44, "/reports", "shared folder", "p");
            s += mid(360, 196, "same files and folders", "", 11) + mid(360, 212, "for many servers", "", 11);
            s += card2(534, 50, 120, 46, "Any program", "web request", "g") + arr(594, 98, 594, 128, "g");
            s += card2(496, 132, 196, 44, "M-1042/KP-7F3K9Q.pdf", "key → whole object", "g");
            s += mid(594, 196, "stored and fetched", "", 11) + mid(594, 212, "as a whole", "", 11);
            return s;
        }, "A disk for one server, a folder for many, or objects for everyone", "g"),

        "t07-one-az": diagram("A Volume Cannot Reach Across Zones", 280, () => {
            let s = nest(14, 14, 692, 206, "Region us-east-1", "s");
            s += nest(30, 44, 320, 160, "us-east-1a", "b", "5 4") + nest(370, 44, 320, 160, "us-east-1b", "r", "5 4");
            s += card2(46, 82, 120, 50, "Instance", "report-1", "b") + card2(214, 82, 120, 50, "Volume", "500 GiB", "g");
            s += link(212, 107, 170, 107, "attach", "g");
            s += mid(190, 172, "same zone: works", "g", 12);
            s += card2(520, 82, 130, 50, "Another instance", "in 1b", "b");
            s += seg(516, 116, 336, 116, "r", "5 4") + patch(388, 104, 80, 24) + mid(428, 120, "✗ refused", "r", 12);
            s += mid(530, 172, "other zone: no attach", "r", 12);
            return s;
        }, "Volume and instance must share one Availability Zone", "r"),

        "t07-type-map": diagram("Choose a Type from the Access Pattern", 310, () => {
            let s = card(250, 16, 220, 40, "How is the disk read?", "s");
            s += curve("M 300 58 L 180 92", "b") + curve("M 420 58 L 540 92", "a");
            s += card2(70, 96, 220, 46, "Small, random", "database, boot disk → SSD", "b");
            s += card2(430, 96, 220, 46, "Large, sequential", "big files, logs → HDD", "a");
            s += arr(120, 144, 100, 176, "b") + arr(240, 144, 260, 176, "b") + arr(480, 144, 460, 176, "a") + arr(600, 144, 620, 176, "a");
            s += card2(20, 180, 160, 60, "gp3", "default choice", "g") + card2(192, 180, 160, 60, "io2", "lowest latency", "p");
            s += card2(372, 180, 160, 60, "st1", "read often", "a") + card2(544, 180, 160, 60, "sc1", "read rarely", "s");
            s += mid(100, 256, "3,000 IOPS included", "", 11) + mid(272, 256, "up to 256,000 IOPS", "", 11);
            s += mid(452, 256, "up to 500 MiB/s", "", 11) + mid(624, 256, "up to 250 MiB/s", "", 11);
            return s;
        }, "Start with gp3; HDD types cannot boot and dislike small reads", "g"),

        "t07-iops-size": diagram("The Same gp3 Volume Hits a Different Limit", 290, () => {
            let s = note(20, 28, "Operations per second (limit 3,000)", "b", "start", 12);
            s += hbars(20, 40, 680, [["16 KiB each", 3000, "g", "3,000: IOPS limit"], ["256 KiB each", 500, "a", "500"]], { max: 4000, labelW: 100, row: 34 });
            s += note(20, 140, "Data per second (limit 125 MiB/s)", "p", "start", 12);
            s += hbars(20, 152, 680, [["16 KiB each", 47, "a", "about 47 MiB/s"], ["256 KiB each", 125, "g", "125 MiB/s: throughput limit"]], { max: 200, labelW: 100, row: 34 });
            return s;
        }, "Throughput = IOPS × operation size; the first limit reached wins", "p"),

        "t07-lifetime": diagram("What Survives What Happens to the Server", 300, () => {
            let s = mid(250, 30, "Reboot", "", 13) + mid(414, 30, "Stop", "", 13) + mid(578, 30, "Terminate", "", 13);
            const rows = [["Instance store", ["kept", "lost", "lost"]], ["Root volume", ["kept", "kept", "deleted"]], ["Added data volume", ["kept", "kept", "kept"]], ["Snapshot, S3 object", ["kept", "kept", "kept"]]];
            rows.forEach(([label, values], row) => {
                const y = 44 + row * 46;
                s += card(20, y, 140, 36, label, "b", 11);
                values.forEach((value, column) => {
                    s += pill(176 + column * 164, y, 148, 36, value === "kept" ? "✓ kept" : "✗ " + value, value === "kept" ? "g" : "r", 12);
                });
            });
            s += mid(360, 240, "Root and data volume rows show the default DeleteOnTermination setting.", "", 11);
            return s;
        }, "If losing it would hurt, it must not live only on the server", "a"),

        "t07-snapshot-travel": diagram("A Snapshot Is How a Disk Moves", 300, () => {
            let s = nest(14, 14, 476, 228, "Region us-east-1", "s") + nest(512, 14, 194, 228, "Region us-west-2", "p");
            s += nest(30, 46, 150, 98, "us-east-1a", "b", "5 4") + nest(324, 46, 150, 98, "us-east-1b", "g", "5 4");
            s += card2(46, 78, 118, 48, "Volume", "500 GiB", "b") + card2(340, 78, 118, 48, "New volume", "500 GiB", "g");
            s += card2(184, 176, 136, 48, "Snapshot", "Regional, in S3", "a");
            s += curve("M 105 128 L 105 200 L 180 200", "a") + note(112, 192, "snapshot", "a", "start", 11);
            s += curve("M 322 190 L 399 190 L 399 130", "g") + note(406, 174, "restore", "g", "start", 11);
            s += card2(542, 150, 134, 48, "Snapshot copy", "first one is full", "p");
            s += curve("M 252 226 L 252 234 L 505 234 L 505 174 L 538 174", "p") + note(408, 228, "copy", "p", "start", 11);
            s += card2(550, 66, 118, 48, "New volume", "when needed", "s") + arr(609, 148, 609, 118, "s", "5 4");
            return s;
        }, "A volume stays in its zone; its snapshot can be rebuilt elsewhere", "a"),

        /* ==== 8. VPC Basics: Subnets, Routes and Gateways */
        "t08-cidr-sizes": diagram("Five Addresses of Every Subnet Are Not Yours", 300, () => {
            let s = note(24, 46, "10.20.0.0/24 = 256 addresses", "b");
            [".0", ".1", ".2", ".3"].forEach((label, i) => { s += card(24 + i * 46, 58, 42, 38, label, "r", 11); });
            s += card(212, 58, 434, 38, ".4 to .254: 251 addresses for you", "g") + card(650, 58, 46, 38, ".255", "r", 11);
            ["network", "router", "DNS", "future"].forEach((label, i) => { s += mid(45 + i * 46, 112, label, "r", 9.6); });
            s += mid(673, 112, "last", "r", 9.6);
            s += note(24, 144, "usable addresses by prefix length", "");
            s += hbars(24, 154, 560, [["/24", 251, "g", "251 of 256"], ["/26", 59, "b", "59 of 64"], ["/27", 27, "b", "27 of 32"], ["/28", 11, "a", "11 of 16"]], { max: 251, labelW: 50, row: 22 });
            return s;
        }, "Usable = 2^(32 - prefix) - 5, so the smallest subnet (/28) holds only 11", "b"),

        "t08-layout": diagram("Kitepost's VPC: Three Tiers in Three Zones", 330, () => {
            let s = nest(16, 10, 688, 262, "Region us-east-1", "s") + nest(30, 36, 660, 226, "VPC kitepost-prod 10.20.0.0/16", "p");
            ["a", "b", "c"].forEach((zone, i) => {
                const x = 44 + i * 214;
                s += nest(x, 62, 204, 190, `us-east-1${zone}`, "s", "5 4");
                s += card2(x + 12, 90, 180, 44, "public", `10.20.${i}.0/24`, "g");
                s += card2(x + 12, 144, 180, 44, "private app", `10.20.1${i}.0/24`, "b");
                s += card2(x + 12, 198, 180, 44, "private data", `10.20.2${i}.0/24`, "p");
            });
            return s;
        }, "A subnet never crosses a zone, so each tier is repeated in all three", "p"),

        "t08-longest-prefix": diagram("The Narrowest Matching Route Wins", 270, () => {
            let s = card2(24, 92, 140, 56, "Packet to", "10.30.4.7", "a");
            const rows = [[44, "10.20.0.0/16 → local", "s", "no match"], [100, "10.30.0.0/16 → peering", "g", "match, /16: wins"], [156, "0.0.0.0/0 → NAT", "b", "match, /0: loses"]];
            rows.forEach(([y, label, k, verdict]) => {
                s += card(260, y, 230, 40, label, k) + note(508, y + 24, verdict, k);
                s += arr(168, 120, 254, y + 20, k, k === "s" ? "5 4" : "");
            });
            return s;
        }, "Compare the number after the slash, not the order of the rows", "g"),

        "t08-public-private": diagram("One Route Makes the Difference", 270, () => {
            let s = panel(16, 14, 336, 190, "PUBLIC SUBNET 10.20.0.0/24", "g") + panel(368, 14, 336, 190, "PRIVATE DATA 10.20.20.0/24", "s");
            s += card(34, 52, 300, 34, "10.20.0.0/16 → local", "s") + card(34, 94, 300, 34, "0.0.0.0/0 → internet gateway", "g");
            s += card(386, 52, 300, 34, "10.20.0.0/16 → local", "s") + card(386, 94, 300, 34, "no default route", "r");
            s += card(100, 162, 168, 32, "internet", "b") + arr(184, 132, 184, 158, "g");
            s += card(452, 162, 168, 32, "internet", "s") + seg(536, 132, 536, 158, "r", "4 4") + note(548, 150, "no path", "r");
            return s;
        }, "Read the route table: 0.0.0.0/0 to an internet gateway means public", "g"),

        "t08-nat-path": diagram("The Source Address Changes Twice on the Way Out", 290, () => {
            let s = lanes([[90, "App server", "b"], [270, "NAT gateway", "a"], [450, "Internet gw", "g"], [630, "Partner API", "s"]], 228);
            s += msg(90, 270, 80, "from 10.20.10.25", "b") + msg(270, 450, 108, "from 10.20.0.50", "a") + msg(450, 630, 136, "from 203.0.113.10", "g");
            s += msg(630, 450, 168, "to 203.0.113.10", "s", "5 4") + msg(450, 270, 196, "to 10.20.0.50", "s", "5 4") + msg(270, 90, 224, "to 10.20.10.25", "s", "5 4");
            return s;
        }, "The partner only ever sees the Elastic IP; the reply is translated back step by step", "a"),

        "t08-nat-cost": diagram("What the Second and Third Gateway Cost", 250, () => {
            let s = note(24, 40, "per month, 100 GB through NAT, us-east-1", "");
            s += hbars(24, 58, 520, [["one shared", 42.33, "a", "$42.33"], ["one per AZ", 114, "g", "$114.00"]], { max: 114, labelW: 100, row: 40 });
            s += note(24, 166, "shared: cut off in all zones if 1a fails", "r") + note(380, 166, "per AZ: failure stays in one zone", "g");
            return s;
        }, "$71.67 a month more buys an outage that stops at the zone border", "g"),

        /* ==== 9. Security Groups and Network ACLs */
        "t09-layers": diagram("Two Firewalls at Two Different Places", 300, () => {
            let s = card2(16, 112, 96, 48, "portal-alb", "public subnet", "s");
            s += nest(150, 16, 554, 222, "VPC kitepost-prod 10.20.0.0/16", "p");
            s += nest(186, 46, 500, 178, "subnet 10.20.10.0/24", "g");
            s += pill(152, 118, 82, 36, "network ACL", "a", 9.6);
            s += link(114, 136, 148, 136, "", "a") + arr(236, 136, 262, 136, "a");
            s += nest(266, 82, 188, 104, "security group", "b", "5 4") + card2(286, 118, 148, 48, "portal server 1", "interface (ENI)", "b");
            s += nest(478, 82, 188, 104, "security group", "b", "5 4") + card2(498, 118, 148, 48, "portal server 2", "interface (ENI)", "b");
            s += curve("M 360 188 L 360 206 L 572 206 L 572 190", "g");
            s += mid(466, 219, "same subnet: the ACL is not asked", "g", 9.6);
            return s;
        }, "ACL: at the subnet border. Security group: on every interface, even inside the subnet", "p"),

        "t09-stateful": diagram("A Reply Needs a Rule Only at the Network ACL", 310, () => {
            let s = "";
            [[16, "SECURITY GROUP (stateful)", "b"], [368, "NETWORK ACL (stateless)", "a"]].forEach(([x, title, k]) => {
                s += panel(x, 14, 336, 232, title, k);
                s += note(x + 14, 58, "request: 203.0.113.25:51744 → :443", "");
                s += card(x + 14, 68, 308, 38, "inbound rule: allow 443", "g");
                s += note(x + 14, 132, "reply: :443 → 203.0.113.25:51744", "");
            });
            s += card2(30, 142, 308, 46, "no outbound rule is checked", "the connection is remembered", "g");
            s += mid(184, 216, "reply passes", "g", 12);
            s += card2(382, 142, 308, 46, "outbound rule must allow 51744", "nothing is remembered", "a");
            s += mid(536, 216, "no rule: reply dropped", "r", 12);
            return s;
        }, "Stateful: allow the request. Stateless: allow the request and the reply", "b"),

        "t09-chain": diagram("Each Layer Admits Only the Layer in Front", 270, () => {
            let s = card2(16, 66, 92, 52, "Internet", "anyone", "s");
            s += card2(186, 66, 120, 52, "alb-sg", "portal-alb", "b");
            s += card2(386, 66, 120, 52, "portal-sg", "portal servers", "b");
            s += card2(586, 66, 120, 52, "db-sg", "kitepost-billing", "b");
            s += link(110, 92, 182, 92, "443", "g") + link(308, 92, 382, 92, "3000", "g") + link(508, 92, 582, 92, "5432", "g");
            s += mid(246, 142, "from 0.0.0.0/0", "", 10) + mid(446, 142, "from alb-sg", "", 10) + mid(646, 142, "from portal-sg", "", 10);
            s += curve("M 62 120 L 62 190 L 646 190 L 646 160", "r", "5 4");
            s += mid(354, 182, "internet → port 5432: no rule matches, packet dropped", "r", 11);
            return s;
        }, "Name the group in front as the source; no server address appears in any rule", "g"),

        "t09-nacl-order": diagram("The Lowest Matching Number Decides", 300, () => {
            let s = note(200, 30, "inbound rules of the public subnets", "");
            [[40, "90", "deny 198.51.100.7/32, all traffic", "r"], [102, "100", "allow 0.0.0.0/0, all traffic", "g"], [164, "*", "deny everything else", "s"]].forEach(([y, number, text, k]) => {
                s += card(200, y, 70, 42, number, k) + card(278, y, 270, 42, text, k);
            });
            s += card2(16, 40, 132, 42, "198.51.100.7", "to port 443", "r") + arr(150, 61, 196, 61, "r");
            s += card2(16, 102, 132, 42, "203.0.113.25", "to port 443", "g") + arr(150, 123, 196, 123, "g");
            s += link(550, 61, 604, 61, "", "r") + card(608, 40, 96, 42, "dropped", "r");
            s += link(550, 123, 604, 123, "", "g") + card(608, 102, 96, 42, "allowed", "g");
            s += mid(374, 232, "rule 90 matches first, so rule 100 is never read for this address", "", 10.5);
            return s;
        }, "First match wins: give a deny a lower number than the allow it cuts into", "r"),

        "t09-ephemeral": diagram("Open the Whole Range That Your Clients Use", 290, () => {
            const left = 200, width = 490, at = (port) => left + (port / 65535) * width;
            let s = "";
            [["Linux (Amazon Linux)", 32768, 61000, "b"], ["Windows Server 2008+", 49152, 65535, "p"],
                ["ELB, NAT gateway, Lambda", 1024, 65535, "a"], ["rule that covers all", 1024, 65535, "g"]].forEach(([label, from, to, k], i) => {
                const y = 30 + i * 42;
                s += note(16, y + 18, label, "") + card(at(from), y, at(to) - at(from), 30, `${from}–${to}`, k, 10);
            });
            s += seg(left, 204, left + width, 204, "s");
            [0, 16384, 32768, 49152, 65535].forEach((port) => {
                s += seg(at(port), 204, at(port), 210, "s") + mid(at(port), 224, `${port}`, "", 9.6);
            });
            return s;
        }, "A reply goes to the port the client chose: 1024–65535 serves every kind of client", "g"),

        "t09-checklist": diagram("Check the Path in Order and Stop at the Gap", 250, () => {
            let s = "";
            [["1 instance", "running", "g"], ["2 gateway", "attached", "g"], ["3 route", "0.0.0.0/0", "g"], ["4 public IP", "none: stop", "r"]].forEach(([label, sub, k], i) => {
                s += card2(16 + i * 178, 30, 150, 52, label, sub, k);
                if (i < 3) s += arr(168 + i * 178, 56, 190 + i * 178, 56, k);
            });
            s += curve("M 625 84 L 625 108 L 91 108 L 91 128", "s", "5 4");
            [["5 group", "tcp 22"], ["6 network ACL", "both ways"], ["7 OS firewall", "on the server"], ["8 program", "listening"]].forEach(([label, sub], i) => {
                s += card2(16 + i * 178, 132, 150, 52, label, sub, "s");
                if (i < 3) s += arr(168 + i * 178, 158, 190 + i * 178, 158, "s", "5 4");
            });
            return s;
        }, "Steps 5 to 8 cannot matter while the packet has no address to arrive at", "r"),

        /* ==== 10. Load Balancers and Auto Scaling */
        "t10-one-vs-many": diagram("One Server Fails Whole, Three Fail by a Third", 300, () => {
            let s = panel(14, 52, 270, 188, "ONE SERVER", "r");
            s += card2(34, 136, 90, 48, "Browser", "", "b") + link(128, 160, 174, 160, "", "r");
            s += card2(178, 136, 86, 48, "Server", "died", "r");
            s += mid(149, 216, "portal is down", "r", 11.5);
            s += panel(298, 52, 408, 188, "THREE BEHIND A LOAD BALANCER", "g");
            s += card2(314, 136, 90, 48, "Browser", "", "b") + link(408, 160, 448, 160, "", "g");
            s += card2(452, 136, 96, 48, "ALB", "one name", "p");
            s += card2(604, 92, 88, 40, "Server 1", "", "g") + card2(604, 140, 88, 40, "Server 2", "died", "r")
                + card2(604, 188, 88, 40, "Server 3", "", "g");
            s += arr(552, 150, 600, 114, "g") + arr(552, 170, 600, 206, "g") + seg(552, 160, 600, 160, "s", "4 4");
            s += mid(464, 216, "2 of 3 keep serving", "g", 11.5);
            return s;
        }, "Add copies, not size: then one failure removes a share, not the service", "g"),

        "t10-alb-path": diagram("One Request Through Listener, Rule and Target Group", 330, () => {
            let s = card2(14, 138, 92, 48, "Browser", "/invoices", "b") + link(110, 162, 150, 162, "", "a");
            s += nest(154, 52, 276, 218, "portal-alb (public subnets)", "p");
            s += card2(166, 138, 106, 48, "Listener", "HTTPS 443", "a") + link(276, 162, 306, 162, "", "a");
            s += card2(310, 138, 108, 48, "Default rule", "forward", "p");
            s += link(422, 162, 468, 162, "", "a");
            s += nest(472, 52, 234, 218, "portal-tg, port 3000", "g");
            s += card2(520, 84, 172, 44, "Instance, AZ 1a", "healthy", "g");
            s += card2(520, 140, 172, 44, "Instance, AZ 1b", "gets this request", "a");
            s += card2(520, 196, 172, 44, "Instance, AZ 1c", "healthy", "g");
            s += seg(490, 106, 490, 218, "s") + seg(468, 162, 490, 162, "a") + arr(490, 106, 516, 106, "s")
                + arr(490, 162, 516, 162, "a") + arr(490, 218, 516, 218, "s");
            s += note(166, 248, "alb-sg: 443 from internet", "p", "start", 10.5);
            s += note(486, 260, "portal-sg: 3000 from alb-sg", "g", "start", 10.5);
            return s;
        }, "Listener takes it in, rule decides, target group picks a healthy server", "p"),

        "t10-health-states": diagram("Out After Two Failures, Back After Five Successes", 270, () => {
            let s = state(20, 100, 130, 44, "initial", "just registered", "s");
            s += link(154, 122, 286, 122, "1 good check", "g");
            s += state(290, 100, 130, 44, "healthy", "gets requests", "g");
            s += state(560, 100, 140, 44, "unhealthy", "gets none", "r");
            s += curve("M 390 96 L 390 70 L 610 70 L 610 96", "r") + mid(500, 62, "2 fails in a row", "r", 11);
            s += curve("M 610 148 L 610 176 L 390 176 L 390 148", "g") + mid(500, 194, "5 good in a row", "g", 11);
            s += note(20, 190, "every 30 s: GET /health", "p", "start", 11.5);
            s += note(20, 208, "no answer in 5 s = fail", "p", "start", 11.5);
            return s;
        }, "About 1 minute to drop a dead target, about 150 s to take it back", "g"),

        "t10-asg-size": diagram("Desired Capacity Moves Only Between Min and Max", 240, () => {
            const at = (n) => 40 + n * 53;
            let s = seg(at(0), 140, at(12), 140, "s");
            for (let n = 0; n <= 12; n++) {
                const inside = n >= 2;
                s += box(at(n) - 17, 100, 34, 30, n === 0 || n === 1 ? "s" : n <= 3 ? "g" : "b");
                s += mid(at(n), 156, String(n), inside ? "w" : "", 11);
            }
            s += note(at(2), 70, "min 2", "r", "middle", 12) + arr(at(2), 76, at(2), 96, "r");
            s += note(at(3) + 26, 56, "desired 3 (normal day)", "g", "start", 12) + curve("M " + (at(3) + 20) + " 54 L " + at(3) + " 54 L " + at(3) + " 96", "g");
            s += note(at(12), 70, "max 12", "a", "end", 12) + arr(at(12), 76, at(12), 96, "a");
            s += mid(360, 180, "instances in portal-asg", "", 11);
            return s;
        }, "Min keeps you available, max limits the bill, desired is what runs now", "b"),

        "t10-target-tracking": diagram("Add Instances Until Average CPU Is Under Target", 300, () => {
            const base = 214;
            const column = (x, height, label, k) => box(x, base - height * 1.2, 44, height * 1.2, k)
                + mid(x + 22, height < 60 ? base - height * 1.2 + 18 : base - height * 1.2 - 7, label, k, 11);
            let s = panel(14, 52, 290, 188, "BEFORE: 3 INSTANCES", "r");
            s += panel(318, 52, 388, 188, "AFTER: 5 INSTANCES", "g");
            for (let i = 0; i < 3; i++) s += column(56 + i * 80, 80, "80%", "r");
            for (let i = 0; i < 5; i++) s += column(340 + i * 62, 48, "48%", "g");
            s += seg(30, base - 60, 290, base - 60, "a", "5 4") + seg(330, base - 60, 692, base - 60, "a", "5 4");
            s += note(690, base - 66, "target 50%", "a", "end", 10.5);
            s += mid(159, 232, "3 x 80 / 50 = 4.8, round up to 5", "p", 11);
            s += mid(512, 232, "240 / 5 = 48% each", "g", 11);
            return s;
        }, "Same total work, shared by more servers: that is what scaling out does", "g"),

        "t10-stateless": diagram("State Outside Means Any Server Can Answer", 300, () => {
            let s = panel(14, 52, 300, 188, "SESSION IN MEMORY", "r");
            s += card2(34, 92, 118, 44, "Server A", "has s-81f2", "a") + card2(178, 92, 118, 44, "Server B", "knows nothing", "r");
            s += card2(100, 184, 130, 44, "Merchant", "next click", "b");
            s += arr(188, 180, 232, 140, "r") + note(222, 168, "sign in again", "r", "start", 10.5);
            s += panel(328, 52, 378, 188, "SESSION IN A SHARED TABLE", "g");
            s += card2(346, 92, 104, 44, "Server A", "no state", "g") + card2(465, 92, 104, 44, "Server B", "no state", "g")
                + card2(584, 92, 104, 44, "Server C", "no state", "g");
            s += card2(442, 184, 150, 44, "PortalSessions", "s-81f2 → M-1042", "b");
            s += arr(398, 140, 470, 180, "g") + arr(517, 140, 517, 180, "g") + arr(636, 140, 564, 180, "g");
            return s;
        }, "If losing an instance loses data, the data is in the wrong place", "g"),

        /* ==== 11. S3: Object Storage */
        "t11-keys": diagram("Folders Are Only How Keys Are Spelled", 300, () => {
            let s = nest(16, 12, 340, 228, "Bucket: one flat list of keys", "b");
            ["2026/12/01/KP-2M8XTD.jpg", "2026/12/02/KP-7F3K9Q.jpg", "2027/01/05/KP-4QW8RT.jpg"].forEach((k, i) => {
                s += card(34, 56 + i * 52, 300, 38, k, i < 2 ? "a" : "s", 11);
            });
            s += nest(444, 12, 260, 228, "Reply to the list call", "p");
            s += card2(462, 58, 224, 50, "2026/12/01/", "a CommonPrefix", "g") + card2(462, 120, 224, 50, "2026/12/02/", "a CommonPrefix", "g");
            s += mid(574, 206, "2027/... does not match", "") + mid(574, 222, "the prefix, so it is left out", "");
            s += link(360, 101, 440, 101, "list", "a");
            s += mid(400, 122, "Prefix", "", 10) + mid(400, 136, "2026/12/", "", 10) + mid(400, 154, "Delimiter /", "", 10);
            return s;
        }, "A prefix is the start of a name; no folder exists to create, move or rename", "g"),

        "t11-az": diagram("Durability Is Not Availability", 300, () => {
            let s = nest(16, 12, 468, 228, "Region us-east-1: S3 Standard", "s");
            [32, 180, 328].forEach((x, i) => {
                s += nest(x, 48, 136, 108, "Zone " + "abc"[i], "b", "5 4") + card2(x + 12, 90, 112, 48, "data of", "the photo", "g");
            });
            s += mid(250, 184, "Stored redundantly across 3 or more zones", "");
            s += mid(250, 206, "S3 checks stored data with checksums", "");
            s += card2(500, 30, 204, 84, "Durability 11 nines", "the photo still exists", "g");
            s += card2(500, 138, 204, 84, "Availability 99.99%", "you can fetch it now", "a");
            return s;
        }, "10 million objects x 0.000000001% a year = one lost object in 10,000 years", "g"),

        "t11-classes": diagram("Cheaper to Keep, Dearer or Slower to Read", 300, () => {
            let s = note(24, 24, "storage price per GB-month, us-east-1", "") + note(530, 24, "reading it", "");
            const rows = [["Standard", 0.023, "g", "$0.023", "ms, no GB fee"], ["Standard-IA", 0.0125, "b", "$0.0125", "ms, $0.01 per GB"],
                ["One Zone-IA", 0.01, "b", "$0.01", "ms, $0.01, 1 zone"], ["Glacier Instant", 0.004, "p", "$0.004", "ms, $0.03 per GB"],
                ["Glacier Flexible", 0.0036, "a", "$0.0036", "restore: min to 12 h"], ["Deep Archive", 0.00099, "a", "$0.00099", "restore: 9 to 48 h"]];
            s += hbars(24, 40, 430, rows.map((r) => [r[0], r[1], r[2], r[3]]), { max: 0.023, labelW: 108, row: 32 });
            rows.forEach((r, i) => { s += note(530, 40 + i * 32 + 16, r[4], ""); });
            return s;
        }, "Pick the class by how often you read it and how long you can wait", "a"),

        "t11-access": diagram("One Allow and No Deny", 320, () => {
            let s = card2(16, 100, 130, 52, "Portal role", "GetObject label", "b");
            s += card2(214, 100, 130, 52, "Any Deny?", "both policies", "p");
            s += card2(414, 100, 130, 52, "Any Allow?", "IAM or bucket", "p");
            s += card2(604, 100, 100, 52, "Allowed", "200", "g");
            s += arr(148, 126, 210, 126, "a") + link(346, 126, 410, 126, "no", "a") + link(546, 126, 600, 126, "yes", "g");
            s += card2(214, 204, 130, 48, "403", "Deny wins", "r") + card2(414, 204, 130, 48, "403", "nothing allows", "r");
            s += arr(279, 154, 279, 200, "r") + note(288, 180, "yes", "r") + arr(479, 154, 479, 200, "r") + note(488, 180, "no", "r");
            s += card2(214, 20, 130, 48, "Bucket policy", "Deny plain HTTP", "s") + card2(414, 20, 130, 48, "IAM policy", "Allow GetObject", "s");
            s += arr(279, 70, 279, 96, "s", "5 4") + arr(479, 70, 479, 96, "s", "5 4");
            return s;
        }, "Same account: either policy may allow. Another account: both must. A Deny always wins", "p"),

        "t11-presign": diagram("The Phone Gets a Link, Not a Key", 310, () => {
            let s = lanes([[110, "Driver phone"], [360, "Your API", "p"], [610, "S3", "g"]], 254);
            s += msg(110, 360, 78, "1. may I upload KP-7F3K9Q?", "b");
            s += solid(296, 94, 128, 30, "2. check, sign", "p");
            s += msg(360, 110, 152, "3. URL: PUT, this key, 300 s", "g", "5 4");
            s += msg(110, 610, 192, "4. PUT the 400 KB photo", "a");
            s += msg(610, 110, 232, "5. 200 OK", "g", "5 4");
            return s;
        }, "The photo never passes through your servers, and the phone holds no AWS keys", "g"),

        "t11-lifecycle": diagram("One Photo's 18 Months", 270, () => {
            let s = state(30, 72, 150, 50, "Standard", "day 0 to 30", "g");
            s += state(285, 72, 180, 50, "Glacier Instant", "day 30 to 548", "p");
            s += state(570, 72, 120, 50, "Deleted", "day 548", "r");
            s += link(184, 97, 281, 97, "day 30", "a") + link(469, 97, 566, 97, "day 548", "a");
            s += mid(105, 150, "busy: viewed often", "") + mid(375, 150, "rare: claims only", "") + mid(630, 150, "window is over", "");
            s += mid(105, 176, "480 GB held", "") + mid(375, 176, "8,160 GB held", "") + mid(630, 176, "0 GB", "");
            s += mid(360, 36, "upload, then the rule does the rest", "");
            return s;
        }, "$11.04 + $32.64 storage + $24.00 moves + $6.00 uploads = $73.68 a month", "g"),

        /* ==== 12. RDS: Managed Relational Databases */
        "t12-managed": diagram("RDS Takes Over the Server Work, Not the Data Work", 326, () => {
            let s = note(214, 48, "Database on EC2", "", "middle", 11) + note(494, 48, "Database on RDS", "", "middle", 11);
            [["Hardware", 1], ["OS patches", 0], ["DB patches", 0], ["Backups", 0], ["Tables, queries", 2], ["Who may connect", 2]].forEach(([job, kind], i) => {
                const y = 60 + i * 34;
                s += note(40, y + 18, job, "", "start", 11);
                s += card(144, y, 140, 28, kind === 1 ? "AWS" : "you", kind === 1 ? "g" : "a", 11);
                s += card(424, y, 140, 28, kind === 2 ? "you" : "AWS", kind === 2 ? "a" : "g", 11);
            });
            return s;
        }, "Managed removes patching and backup chores; your schema and access rules stay yours", "g"),

        "t12-create": diagram("The Database Sits in Private Data Subnets", 330, () => {
            let s = nest(16, 12, 540, 260, "VPC kitepost-prod 10.20.0.0/16", "p");
            s += nest(32, 42, 164, 214, "app subnet 10.20.10.0/24", "g") + card2(48, 116, 132, 52, "Portal on EC2", "portal-sg", "b");
            s += nest(264, 42, 276, 214, "db-sg: 5432 from portal-sg", "a", "5 4");
            s += nest(280, 70, 244, 78, "data subnet 1a 10.20.20.0/24", "g") + card2(316, 100, 172, 40, "Primary", "endpoint leads here", "b");
            s += nest(280, 168, 244, 78, "data subnet 1b 10.20.21.0/24", "g") + card2(316, 198, 172, 40, "Standby", "no queries", "s");
            s += link(184, 122, 312, 122, "5432", "a");
            s += arr(480, 142, 480, 194, "p") + note(470, 162, "sync copy", "p", "end", 10);
            s += card2(576, 92, 128, 56, "Secrets Manager", "master password", "p");
            return s + note(640, 168, "RDS stores and", "", "middle", 9.6) + note(640, 182, "rotates it", "", "middle", 9.6);
        }, "No public address: only servers in portal-sg reach port 5432", "a"),

        "t12-standby-replica": diagram("A Standby Waits, a Replica Answers Reads", 310, () => {
            let s = panel(16, 12, 336, 242, "MULTI-AZ: STAY UP", "g") + panel(368, 12, 336, 242, "READ REPLICA: READ MORE", "b");
            s += card(36, 52, 116, 36, "Portal", "s") + card2(36, 136, 116, 48, "Primary", "AZ 1a", "b") + card2(222, 136, 110, 48, "Standby", "AZ 1b", "s");
            s += arr(94, 90, 94, 132, "b") + link(154, 160, 218, 160, "sync", "g");
            s += note(184, 214, "no endpoint, no queries", "r", "middle", 10) + note(184, 232, "failover is automatic", "g", "middle", 10);
            s += card(388, 52, 116, 36, "Portal", "s") + card2(388, 136, 116, 48, "Primary", "writes", "b");
            s += card(574, 52, 110, 36, "Reports", "p") + card2(574, 136, 110, 48, "Replica", "read only", "b");
            s += arr(446, 90, 446, 132, "b") + arr(629, 90, 629, 132, "p") + link(506, 160, 570, 160, "async", "a", "5 4");
            s += note(536, 214, "may lag behind", "a", "middle", 10) + note(536, 232, "promotion is manual", "a", "middle", 10);
            return s;
        }, "Synchronous copy protects commits; asynchronous copy serves reads that may be old", "p"),

        "t12-pitr": diagram("Point-in-Time Recovery Replays Logs Onto a Snapshot", 300, () => {
            let s = note(20, 48, "kitepost-billing", "b", "start", 11) + seg(152, 106, 168, 106, "s");
            s += card2(40, 84, 108, 44, "Snapshot", "03:00", "g");
            for (let i = 0; i < 11; i += 1) s += box(172 + i * 34, 98, 24, 16, "b");
            s += mid(330, 86, "logs sent to S3 every 5 minutes", "b", 10);
            s += card2(556, 84, 108, 44, "bad DELETE", "10:00", "r");
            s += curve("M 94 132 L 94 198 L 196 198", "g") + seg(481, 118, 481, 172, "a", "5 4") + mid(481, 190, "stop at 09:59", "a", 10);
            s += card2(200, 174, 210, 48, "new instance", "snapshot + logs to 09:59", "g");
            return s + note(540, 196, "new endpoint;", "", "start", 10) + note(540, 212, "production untouched", "", "start", 10);
        }, "Restore creates a second database; you choose the second to stop at", "g"),

        "t12-stop": diagram("A Stopped Database Comes Back After 7 Days", 270, () => {
            let s = state(30, 70, 150, 44, "available", "hours billed", "g") + state(300, 70, 120, 44, "stopping", "minutes or more", "s");
            s += state(540, 70, 150, 44, "stopped", "storage billed", "a");
            s += link(182, 92, 296, 92, "you stop", "b") + arr(422, 92, 536, 92, "s");
            s += curve("M 615 116 L 615 172 L 424 172", "r") + state(300, 150, 120, 44, "starting", "by RDS", "r");
            s += curve("M 298 172 L 105 172 L 105 118", "g") + note(625, 148, "7 days", "r", "start", 11);
            return s;
        }, "Stopping pauses instance hours for at most 7 days, never the storage bill", "a"),

        "t12-cost": diagram("Multi-AZ Roughly Doubles the Database Bill", 250, () => {
            let s = note(24, 46, "db.m7g.large with 100 GB gp3, per month", "", "start", 11);
            s += hbars(24, 62, 672, [["Single-AZ", 134.14, "b", "$134.14"], ["Multi-AZ", 269.01, "a", "$269.01"], ["Multi-AZ + replica", 403.15, "p", "$403.15"]], { max: 520, labelW: 150, row: 36 });
            return s;
        }, "Standby and replica are each paid like a whole instance with its own storage", "b"),

        /* ==== 13. DynamoDB Basics */
        "t13-item": diagram("One Table, Items With Different Attributes", 290, () => {
            let s = nest(16, 14, 688, 218, "Table Parcels", "s");
            s += nest(34, 44, 320, 174, "item: summary", "b") + nest(366, 44, 320, 174, "item: one scan", "g");
            const rows = (x, list) => list.map(([name, value, k], i) =>
                pill(x, 72 + i * 28, 96, 22, name, k, 10) + txt(x + 108, 87 + i * 28, value, C.ink || "#e8eaf0", 10.5, "start")).join("");
            s += rows(46, [["parcelId", "KP-7F3K9Q", "a"], ["sk", "META", "a"], ["merchantId", "M-1042", "s"], ["createdAt", "2026-12-01T08:02:11Z", "s"], ["status", "DELIVERED", "s"]]);
            s += rows(378, [["parcelId", "KP-7F3K9Q", "a"], ["sk", "SCAN#2026-12-02T05:48:37Z", "a"], ["depotId", "DEP-CMH", "s"], ["scannerId", "SCN-0419", "s"], ["status", "AT_DEPOT", "s"]]);
            return s;
        }, "Amber is the key, required in every item; all other attributes are free", "a"),

        "t13-partitions": diagram("The Partition Key Picks the Partition", 300, () => {
            let s = card2(16, 48, 120, 44, "KP-7F3K9Q", "parcelId", "a") + card2(16, 176, 120, 44, "KP-2M8XTD", "parcelId", "b");
            s += card2(196, 108, 110, 52, "hash", "function", "p");
            s += curve("M 140 70 L 251 70 L 251 104", "a") + curve("M 140 198 L 251 198 L 251 164", "b");
            s += nest(440, 20, 264, 128, "partition A", "a");
            ["META", "SCAN#2026-12-01T14:40:52Z", "SCAN#2026-12-01T21:15:03Z"].forEach((t, i) => { s += pill(456, 50 + i * 30, 232, 24, t, "a", 10); });
            s += nest(440, 160, 264, 80, "partition B", "b") + pill(456, 190, 232, 24, "META", "b", 10) + txt(688, 232, "sorted by sk", "#8b93a7", 9.6, "end");
            s += curve("M 310 122 L 370 122 L 370 80 L 436 80", "a") + curve("M 310 146 L 370 146 L 370 202 L 436 202", "b");
            return s;
        }, "One partition key value goes to one place, so a Query need not look anywhere else", "a"),

        "t13-consistency": diagram("A Read Right After a Write", 290, () => {
            let s = lanes([[140, "App", "b"], [520, "Parcels table", "a"]], 232);
            s += msg(140, 520, 72, "write OUT_FOR_DELIVERY", "a") + msg(520, 140, 100, "success", "g", "5 4");
            s += msg(140, 520, 134, "read (eventual)", "b") + msg(520, 140, 162, "may be old: AT_DEPOT", "r", "5 4");
            s += msg(140, 520, 196, "read (ConsistentRead: true)", "b") + msg(520, 140, 224, "OUT_FOR_DELIVERY", "g", "5 4");
            return s + note(556, 140, "1 unit per 8 KB", "") + note(556, 202, "2 units per 8 KB", "");
        }, "Eventual is cheaper; ask for a strong read when the latest write must be seen", "b"),

        "t13-condition": diagram("A Condition Refuses the Second Create", 270, () => {
            let s = card2(16, 46, 176, 48, "PutItem", "merchant M-1042", "b") + card2(16, 146, 176, 48, "PutItem", "merchant M-0077", "b");
            s += card2(282, 96, 170, 52, "Condition", "attribute_not_exists", "p");
            s += curve("M 196 70 L 367 70 L 367 92", "g") + curve("M 196 170 L 367 170 L 367 152", "r");
            s += mid(274, 62, "1st: no item yet", "g", 10) + mid(274, 186, "2nd: item exists", "r", 10);
            s += card2(544, 96, 160, 52, "KP-7F3K9Q", "stays M-1042", "g");
            s += link(456, 122, 540, 122, "true", "g") + card(544, 176, 160, 38, "refused: 2nd", "r") + curve("M 420 152 L 420 195 L 540 195", "r") + mid(486, 187, "false", "r", 10);
            return s;
        }, "The check and the write are one step, so two writers cannot both create the parcel", "g"),

        "t13-query-scan": diagram("Query Reads One Collection, Scan Reads Everything", 290, () => {
            let s = panel(16, 14, 336, 214, "Query KP-7F3K9Q", "g") + panel(368, 14, 336, 214, "Scan with a filter", "r");
            const grid = (x, hit, rest) => {
                let g = "";
                for (let row = 0; row < 5; row++) for (let col = 0; col < 8; col++) {
                    const mine = row === 2 && col < 6;
                    g += box(x + col * 34, 46 + row * 24, 28, 18, mine ? hit : rest);
                }
                return g;
            };
            s += grid(50, "g", "s") + grid(402, "g", "r");
            s += mid(184, 186, "reads 6 KB: 1 read unit", "g", 11.5) + mid(536, 186, "reads 6.9 GB: 900,000 units", "r", 11.5);
            s += mid(184, 210, "green = read and returned", "", 9.6) + mid(536, 210, "red = read, then thrown away", "", 9.6);
            return s;
        }, "30 days of parcels: the same answer costs about 900,000 times more with a Scan", "r"),

        "t13-units": diagram("Sizes Are Rounded Up to Units", 270, () => {
            let s = note(16, 30, "write units for one write of an item", "");
            s += hbars(16, 46, 520, [["scan item 0.6 KB", 1, "g", "1 unit"], ["summary 1.2 KB", 2, "g", "2 units"], ["photo 400 KB", 400, "r", "400 units"]], { max: 400, labelW: 150, row: 40 });
            s += note(16, 186, "read units: one Query of 6 KB, rounded up to 8 KB", "") + pill(16, 196, 150, 24, "eventual: 1", "g") + pill(178, 196, 150, 24, "strong: 2", "a");
            return s;
        }, "Keep items small and keep photos in S3: you pay for every started kilobyte", "a"),

        /* ==== 14. Lambda: Functions Without Servers */
        "t14-anatomy": diagram("Set-Up Runs Once, the Handler Runs Every Time", 264, () => {
            let s = nest(16, 14, 688, 188, "One execution environment of get-parcel", "s");
            s += nest(32, 44, 220, 142, "Init: runs once", "p");
            s += card2(46, 76, 192, 44, "DynamoDB client", "new DynamoDBClient({})", "p");
            s += card2(46, 130, 192, 44, "table name", "process.env.TABLE_NAME", "p");
            s += nest(276, 44, 412, 142, "Handler: runs for every event", "g");
            [["call 1", "KP-7F3K9Q", 290], ["call 2", "KP-2M8XTD", 424], ["call 3", "KP-7F3K9Q", 558]].forEach(([name, parcel, x]) => {
                s += card2(x, 80, 116, 48, name, parcel, "g");
            });
            s += arr(408, 104, 420, 104, "g") + arr(542, 104, 554, 104, "g");
            return s + mid(482, 156, "all three calls reuse the same client", "", 10.5);
        }, "Put slow set-up outside the handler, so warm calls skip it", "p"),

        "t14-triggers": diagram("Four Triggers, Three Ways of Calling", 338, () => {
            const rows = [
                ["API request", "HTTP API kitepost-api", "b", "calls and waits", "get-parcel", "synchronous", 18],
                ["Queue", "SQS scan-events", "a", "batch of up to 10", "scan-ingest", "Lambda polls", 84],
                ["New photo", "S3 bucket", "p", "hands over", "photo-resize", "asynchronous", 150],
                ["Timer", "EventBridge Scheduler", "p", "hands over", "nightly report", "asynchronous", 216],
            ];
            let s = "";
            for (const [from, detail, k, label, fn, how, y] of rows) {
                s += card2(28, y, 190, 50, from, detail, k) + link(222, y + 25, 496, y + 25, label, k, label === "hands over" ? "5 4" : "");
                s += card2(500, y, 192, 50, fn, how, "g");
            }
            return s;
        }, "The trigger sets the event shape and who tries again after an error", "a"),

        "t14-doors": diagram("Two Policies: Who Gets In, What Goes Out", 270, () => {
            let s = card2(20, 84, 130, 50, "API Gateway", "kitepost-api", "b");
            s += card2(194, 72, 134, 74, "Resource policy", "who may call", "a");
            s += card2(372, 84, 130, 50, "get-parcel", "the function", "g");
            s += arr(154, 109, 190, 109, "a") + arr(332, 109, 368, 109, "a");
            s += nest(354, 44, 166, 164, "Execution role", "p");
            s += mid(437, 160, "what the function", "", 10) + mid(437, 175, "may do", "", 10);
            s += card2(566, 44, 138, 50, "Parcels table", "GetItem", "b") + card2(566, 150, 138, 50, "CloudWatch Logs", "PutLogEvents", "b");
            s += curve("M 506 100 L 540 100 L 540 69 L 562 69", "p") + curve("M 506 118 L 540 118 L 540 175 L 562 175", "p");
            return s;
        }, "Inbound is the resource policy. Outbound is the execution role.", "p"),

        "t14-memory": diagram("More Memory Also Means More CPU", 256, () => {
            let s = note(24, 30, "memory setting", "") + note(190, 30, "share of one vCPU (MB ÷ 1,769)", "");
            s += hbars(70, 46, 560, [["128 MB", 7, "r", "7%"], ["512 MB", 29, "a", "29%"], ["1,024 MB", 58, "a", "58%"], ["1,769 MB", 100, "g", "1 vCPU"]], { max: 115, labelW: 100, row: 38 });
            return s;
        }, "128 MB is the default and the slowest setting", "a"),

        "t14-coldwarm": diagram("A Cold Call Pays for Set-Up, a Warm Call Does Not", 244, () => {
            let s = note(24, 46, "Cold", "r", "start", 12);
            s += card2(90, 22, 128, 46, "Get code", "download", "r") + card2(230, 22, 128, 46, "Start runtime", "Node.js", "r");
            s += card2(370, 22, 128, 46, "Init", "outside handler", "p") + card2(510, 22, 128, 46, "Handler", "your event", "g");
            s += arr(220, 45, 227, 45, "r") + arr(360, 45, 367, 45, "r") + arr(500, 45, 507, 45, "g");
            s += note(24, 128, "Warm", "g", "start", 12);
            s += card2(510, 104, 128, 46, "Handler", "your event", "g");
            s += seg(90, 127, 502, 127, "s", "5 4") + patch(206, 118, 180, 18) + mid(296, 131, "already set up", "", 10.5);
            s += seg(90, 172, 498, 172, "r") + seg(90, 166, 90, 178, "r") + seg(498, 166, 498, 178, "r");
            s += mid(294, 190, "the cold start: under 100 ms to over 1 s", "r", 10.5);
            return s;
        }, "Typically under 1% of calls are cold, but those callers wait longer", "r"),

        "t14-bill": diagram("Kitepost's Monthly Lambda Estimate", 270, () => {
            let s = note(24, 28, "scan-ingest + get-parcel, x86, 30 days", "");
            s += hbars(50, 46, 560, [
                ["requests", 3.07, "b", "$3.07"],
                ["duration", 4.00, "p", "$4.00"],
                ["list price", 7.07, "a", "$7.07"],
                ["after free", 2.87, "g", "$2.87"],
            ], { max: 8.2, labelW: 120, row: 38 });
            s += note(170, 208, "free: all 240,000 GB-s and 1 million of 15.36 million requests", "", "start", 10.5);
            return s;
        }, "Requests $0.20 per million; duration $0.0000166667 per GB-second", "g"),

        /* ==== 15. SQS and SNS: Queues and Notifications */
        "t15-decouple": diagram("A Queue Keeps the Scanner Away from a Slow Database", 290, () => {
            let s = panel(16, 14, 688, 90, "WITHOUT A QUEUE", "r");
            s += card2(40, 46, 130, 44, "Scanner", "waits", "r") + link(174, 68, 326, 68, "scan", "r") + card2(330, 46, 110, 44, "API", "waits", "r");
            s += link(444, 68, 546, 68, "write", "r") + card2(550, 46, 140, 44, "Database", "slow today", "r");
            s += panel(16, 116, 688, 112, "WITH QUEUE scan-events", "g");
            s += card2(34, 158, 100, 44, "Scanner", "accepted", "g") + link(138, 180, 206, 180, "scan", "g") + card2(210, 158, 80, 44, "API", "", "g");
            s += link(294, 180, 362, 180, "send", "g") + card2(366, 158, 120, 44, "scan-events", "backlog waits", "a");
            s += link(490, 180, 586, 180, "when ready", "a", "5 4") + card2(590, 158, 100, 44, "Database", "slow today", "r");
            return s;
        }, "The scanner waits only for the send; the slow write happens later", "g"),

        "t15-states": diagram("The Three Places a Message Can Be", 290, () => {
            let s = state(40, 100, 150, 48, "Visible", "waiting in the queue", "b");
            s += state(300, 100, 150, 48, "In flight", "hidden from others", "a");
            s += state(560, 100, 140, 48, "Deleted", "gone for good", "g");
            s += link(194, 124, 296, 124, "receive", "a") + link(454, 124, 556, 124, "delete", "g");
            s += curve("M 375 96 L 375 52 L 115 52 L 115 96", "r", "5 4") + mid(245, 44, "timeout ends, not deleted", "r", 10.5);
            s += arr(115, 204, 115, 152, "b") + mid(115, 220, "send", "b", 10.5);
            return s + mid(375, 180, "default 30 s, at most 12 h", "", 10.5);
        }, "Receiving only hides a message; your delete is what removes it", "a"),

        "t15-timeout": diagram("A 30-Second Timeout on a 45-Second Job Sends Twice", 310, () => {
            const x = (t) => 130 + t * 7;
            let s = note(20, 70, "Worker A", "b") + note(20, 126, "Message", "a") + note(20, 182, "Worker B", "p");
            s += card(x(0), 48, 315, 36, "A works for 45 s", "b");
            s += card(x(0), 104, 210, 36, "hidden 30 s", "a") + card(x(30), 104, 210, 36, "visible, then hidden again", "r");
            s += card(x(30), 160, 315, 36, "B repeats it: text 2", "r");
            [0, 30, 45, 75].forEach((t) => { s += seg(x(t), 204, x(t), 212, "s") + mid(x(t), 228, `${t} s`, "", 10.5); });
            s += seg(x(0), 208, x(75), 208, "s");
            s += dot(x(45), 66, "✓") + mid(x(45) + 66, 70, "A sends text 1", "g", 10.5);
            return s;
        }, "Set the timeout above the slowest normal run, and expect repeats anyway", "r"),

        "t15-polling": diagram("One Quiet Minute: Many Short Asks or Three Long Ones", 280, () => {
            let s = panel(16, 14, 688, 92, "SHORT POLLING, one call a second: 60 calls, all empty", "r");
            for (let i = 0; i < 60; i += 1) s += box(36 + i * 10.8, 52, 7, 34, "r");
            s += panel(16, 118, 688, 100, "LONG POLLING, wait 20 s: 3 calls", "g");
            [0, 1, 2].forEach((i) => { s += card(36 + i * 217, 156, 210, 36, "one call waits 20 s", "g"); });
            return s + mid(360, 212, "a message that arrives ends the wait at once", "", 10.5);
        }, "Each call is a request you pay for, empty or not", "g"),

        "t15-dlq": diagram("Five Failed Receives, Then the Message Is Set Aside", 270, () => {
            let s = nest(16, 14, 440, 186, "queue scan-events, maxReceiveCount 5", "b");
            s += card2(34, 52, 150, 46, "bad message", "{ broken json", "r");
            [1, 2, 3, 4, 5].forEach((n, i) => { s += card2(34 + i * 82, 128, 72, 46, `try ${n}`, "fails", "r"); });
            s += link(460, 150, 536, 150, "6th time", "a");
            s += card2(540, 120, 164, 60, "scan-events-dlq", "kept 14 days", "a");
            s += arr(622, 116, 622, 90, "p") + card2(540, 40, 164, 46, "Alarm", "DLQ above 0", "p");
            return s;
        }, "The bad message stops looping, and a person can look at it", "a"),

        "t15-fanout": diagram("One Publish Reaches Each Queue, Filtered per Subscription", 300, () => {
            let s = card2(20, 104, 120, 48, "Producer", "publishes", "b") + link(144, 128, 226, 128, "1 copy", "b");
            s += card2(230, 98, 150, 60, "SNS topic", "parcel-delivered", "p");
            [["delivered-billing", "all parcels", 32, "g"], ["delivered-notify", "all parcels", 104, "g"], ["delivered-oakline", "M-1042 only", 176, "a"]].forEach(([name, sub, y, k]) => {
                s += card2(540, y, 164, 48, name, sub, k) + curve(`M 384 128 L 460 128 L 460 ${y + 24} L 536 ${y + 24}`, k);
            });
            return s + mid(305, 206, "KP-2M8XTD (M-0077):", "", 10.5) + mid(305, 224, "filtered out for Oakline", "r", 10.5);
        }, "The producer knows one topic; each team owns its queue and its filter", "p"),

        "t15-choose": diagram("Pick by Who Needs the Message", 300, () => {
            let s = card2(20, 108, 150, 52, "New message", "who needs it?", "p");
            [["one worker does a job", "SQS queue", 24, "b"], ["many just hear it", "SNS topic", 80, "a"], ["many, none may miss it", "topic + a queue each", 136, "g"], ["order per parcel matters", "FIFO type", 192, "p"]].forEach(([when, pick, y, k]) => {
                s += curve(`M 174 134 L 204 134 L 204 ${y + 22} L 236 ${y + 22}`, k);
                s += card(240, y, 210, 44, when, "s") + arr(454, y + 22, 496, y + 22, k) + card(500, y, 200, 44, pick, k);
            });
            return s;
        }, "Queue for work, topic for news, both for news that must not be lost", "g"),

        /* ==== 16. Route 53 and CloudFront Basics */
        "t16-dns-lookup": diagram("A Resolver Asks Once, Then Remembers", 320, () => {
            let s = card2(16, 112, 116, 52, "Browser", "needs an IP", "b");
            s += card2(232, 112, 144, 52, "Resolver", "keeps answers", "a");
            s += link(134, 126, 228, 126, "1 ask", "a") + link(228, 150, 134, 150, "5 IPs", "g");
            s += card2(530, 20, 174, 50, "Root servers", "who knows .example?", "s");
            s += card2(530, 108, 174, 50, ".example servers", "who has kitepost?", "s");
            s += card2(530, 196, 174, 50, "Route 53", "kitepost.example zone", "p");
            s += link(380, 118, 526, 48, "2", "s") + link(380, 138, 526, 134, "3", "s") + link(380, 158, 526, 214, "4", "a");
            s += note(16, 200, "Question: portal.kitepost.example", "");
            s += note(16, 220, "Answer is cached for the TTL: 60 s", "");
            s += note(16, 240, "Then steps 2 to 4 may run again", "");
            return s;
        }, "While the answer is cached, the resolver does not ask Route 53 again", "b"),

        "t16-alias-apex": diagram("At the Top of a Domain, Use an Alias", 300, () => {
            let s = panel(16, 14, 336, 222, "CNAME AT THE APEX", "r") + panel(368, 14, 336, 222, "ALIAS AT THE APEX", "g");
            s += card2(36, 54, 296, 46, "kitepost.example", "already has NS and SOA records", "s");
            s += arr(184, 104, 184, 134, "r") + card2(36, 138, 296, 46, "CNAME → cloudfront.net name", "no other record allowed beside it", "r");
            s += mid(184, 214, "refused", "r", 12);
            s += card2(388, 54, 296, 46, "kitepost.example  A  alias", "sits beside NS and SOA", "b");
            s += arr(536, 104, 536, 134, "g") + card2(388, 138, 296, 46, "Route 53 answers with IPs", "of the distribution, free query", "g");
            return s + mid(536, 214, "works at the apex", "g", 12);
        }, "An alias is an A or AAAA record that Route 53 fills in from the AWS resource", "g"),

        "t16-failover": diagram("Route 53 Switches the Answer When the Primary Fails", 320, () => {
            let s = card2(16, 108, 140, 56, "Route 53", "portal.kitepost", "p");
            s += card2(290, 30, 190, 58, "portal-alb", "PRIMARY, checked", "g");
            s += card2(290, 180, 190, 58, "Maintenance page", "SECONDARY, CloudFront", "a");
            s += link(158, 122, 286, 62, "healthy", "g") + link(158, 150, 286, 208, "if failed", "a", "5 4");
            s += card2(548, 30, 156, 58, "Health check", "/health every 30 s", "b");
            s += arr(544, 59, 486, 59, "b");
            s += note(500, 118, "3 failures in a row", "r") + note(500, 138, "about 90 s to detect", "");
            s += note(500, 208, "no check: used", "") + note(500, 224, "when primary fails", "");
            return s;
        }, "Check the balancer's own name, or the check would follow the failover to the backup", "a"),

        "t16-oac": diagram("Only CloudFront May Read the Bucket", 320, () => {
            let s = card2(16, 66, 100, 52, "Viewer", "browser", "b");
            s += card2(166, 66, 120, 52, "Edge", "near viewer", "a");
            s += card2(336, 66, 140, 52, "Regional cache", "bigger", "a");
            s += nest(512, 40, 192, 100, "private bucket", "g") + card2(528, 68, 160, 52, "kitepost-web", "us-east-1", "g");
            s += link(118, 92, 162, 92, "", "a") + link(288, 92, 332, 92, "", "a") + link(478, 92, 524, 92, "signed", "g");
            s += mid(226, 140, "on a miss: ask on →", "", 10);
            s += card2(166, 184, 310, 52, "Bucket policy allows", "cloudfront.amazonaws.com + your distribution ARN", "p");
            s += curve("M 66 122 L 66 254 L 608 254 L 608 144", "r", "5 4");
            s += patch(250, 246, 190, 16) + mid(345, 258, "direct request: 403 refused", "r", 11);
            return s;
        }, "The viewer can reach the files only through the distribution", "g"),

        "t16-cache-life": diagram("One Copy, Fetched Once, Served Many Times", 270, () => {
            const x = (t) => 50 + t * 6.4;
            let s = note(16, 30, "one edge location, max-age = 60 s", "");
            s += seg(x(0), 110, x(95), 110, "s");
            s += box(x(0), 118, x(60) - x(0), 26, "g") + mid((x(0) + x(60)) / 2, 135, "copy is fresh", "g", 11);
            s += box(x(61), 118, x(95) - x(61), 26, "g") + mid((x(61) + x(95)) / 2, 135, "fresh again", "g", 11);
            [[0, "Miss", "r"], [5, "Hit", "g"], [40, "Hit", "g"], [59, "Hit", "g"], [90, "Hit", "g"]].forEach(([t, w, k]) => {
                s += seg(x(t), 98, x(t), 116, k) + mid(x(t), 90, w, k, 11) + mid(x(t), 164, `${t} s`, "", 10);
            });
            s += seg(x(61), 66, x(61), 116, "a") + mid(x(61) + 6, 56, "61 s: check with S3", "a", 11);
            return s + mid(x(47), 196, "S3 is asked twice for six viewer requests", "", 11);
        }, "A longer max-age means fewer trips to the origin and slower updates", "a"),

        "t16-cost": diagram("Data Out Is the Largest Line", 270, () => {
            let s = note(16, 30, "tracking site, one month: 2,880 GB and 72 million requests", "");
            s += hbars(16, 52, 600, [["data out", 157.76, "a", "$157.76"], ["HTTPS requests", 62, "b", "$62.00"], ["hosted zone", 0.5, "p", "$0.50"], ["alias queries", 0, "g", "$0.00"]], { labelW: 130, max: 180, row: 36 });
            return s;
        }, "The first 1,024 GB and 10 million requests each month cost nothing", "g"),

        /* ==== 17. CloudWatch: Metrics, Logs and Alarms */
        "t17-signals": diagram("Numbers Raise the Alarm, Text Explains It", 290, () => {
            let s = card2(16, 66, 118, 48, "scan-events", "SQS queue", "b") + card2(16, 160, 118, 48, "scan-ingest", "Lambda", "b");
            s += nest(220, 40, 266, 190, "CloudWatch", "s");
            s += card2(232, 66, 110, 48, "Metrics", "numbers", "p") + card2(232, 160, 110, 48, "Logs", "lines of text", "p");
            s += card2(370, 66, 104, 48, "Alarm", "has a state", "a") + card2(370, 160, 104, 48, "Dashboard", "graphs", "g");
            s += link(136, 90, 228, 90, "age: 95 s", "b") + link(136, 184, 228, 184, "ERROR", "b");
            s += arr(344, 90, 366, 90, "a") + curve("M 308 116 L 308 138 L 422 138 L 422 156", "g");
            s += link(476, 90, 586, 90, "state change", "a") + card2(590, 66, 114, 48, "Maya", "SNS email", "a");
            s += card2(590, 160, 114, 48, "Tomas", "searches logs", "g");
            s += curve("M 287 210 L 287 220 L 540 220 L 540 184 L 586 184", "g", "5 4");
            return s;
        }, "The metric tells you that something is wrong; the log tells you why", "p"),

        "t17-metric-name": diagram("Namespace, Name and Dimensions Pick One Line of Numbers", 300, () => {
            let s = card2(16, 110, 120, 48, "Kitepost", "namespace", "s") + card2(176, 110, 144, 48, "LabelBuildTime", "metric name", "p");
            s += arr(138, 134, 172, 134, "s");
            s += card2(370, 62, 150, 48, "label-maker", "Function =", "b") + card2(370, 160, 150, 48, "photo-resize", "Function =", "s");
            s += curve("M 322 126 L 344 126 L 344 86 L 366 86", "b") + curve("M 322 142 L 344 142 L 344 184 L 366 184", "s", "5 4");
            s += panel(548, 40, 156, 190, "ONE PERIOD", "g");
            s += mid(626, 82, "180  200  220", "w", 11) + mid(626, 100, "2400 ms", "r", 11);
            s += seg(564, 116, 688, 116, "s");
            s += mid(626, 138, "SampleCount 4", "w", 10.5) + mid(626, 160, "Average 750", "a", 10.5) + mid(626, 182, "Maximum 2400", "r", 10.5);
            s += mid(626, 212, "one bucket, statistics", "", 9.4);
            s += arr(522, 86, 544, 86, "b");
            return s + mid(445, 228, "a separate metric", "", 9.6);
        }, "Each dimension value is a separate metric; the average of 750 ms describes no real build", "a"),

        "t17-ec2-agent": diagram("EC2 Sees the CPU From Outside; Memory Needs the Agent Inside", 300, () => {
            let s = nest(16, 40, 384, 196, "EC2 instance m7g.large (portal)", "s");
            s += nest(32, 118, 352, 106, "Operating system (Amazon Linux 2023)", "b", "5 4");
            s += card2(48, 158, 150, 46, "memory, disk", "inside the guest", "b") + card2(232, 158, 136, 46, "CloudWatch agent", "you install it", "a");
            s += arr(200, 181, 228, 181, "a");
            s += card(48, 68, 320, 34, "CPU, network, status checks", "p", 11);
            s += card2(528, 60, 176, 48, "AWS/EC2", "free, every 5 min", "g") + card2(528, 158, 176, 48, "CWAgent", "custom, billed", "a");
            s += link(370, 85, 524, 85, "sent by AWS", "g") + link(370, 181, 524, 181, "mem_used_percent", "a");
            return s;
        }, "No agent, no memory or disk-space graph: the default EC2 list does not contain them", "a"),

        "t17-alarm-states": diagram("An Alarm Is a State Machine; Only the Arrows Send Messages", 290, () => {
            let s = state(250, 46, 220, 44, "INSUFFICIENT_DATA", "every new alarm", "s");
            s += state(80, 170, 180, 44, "OK", "within threshold", "g") + state(460, 170, 180, 44, "ALARM", "outside threshold", "r");
            s += curve("M 270 94 L 170 166", "g") + curve("M 450 94 L 550 166", "r");
            s += note(96, 122, "data, not breaching", "g") + note(520, 122, "data, breaching", "r");
            s += arr(264, 182, 456, 182, "r") + arr(456, 204, 264, 204, "g");
            s += mid(360, 173, "3 of 5 above 60 s", "r", 10.5) + mid(360, 222, "fewer than 3 of 5", "g", 10.5);
            s += mid(360, 127, "no data at all with 'missing'", "", 9.6) + arr(360, 111, 360, 95, "s", "5 4");
            return s;
        }, "An action runs once when the state changes, not every minute that it stays bad", "r"),

        "t17-log-tree": diagram("Retention Belongs to the Group, Not the Stream", 300, () => {
            let s = nest(16, 40, 688, 198, "Log group /aws/lambda/scan-ingest   retention: 30 days", "p");
            [["Stream: copy 1", 68], ["Stream: copy 2", 154]].forEach(([name, y], index) => {
                s += nest(36, y, 648, 70, name, "b", "5 4");
                const events = index === 0 ? ["INFO stored KP-7F3K9Q", "INFO stored KP-2M8XTD"] : ["ERROR unknown status", "INFO stored KP-7F3K9Q"];
                events.forEach((text, i) => { s += card(52 + i * 312, y + 26, 296, 32, text, text.startsWith("ERROR") ? "r" : "s", 10.5); });
            });
            return s;
        }, "Without a setting, a group keeps every event for ever and you keep paying for it", "p"),

        "t17-log-cost": diagram("One Log Level Decides the Ingestion Bill", 270, () => {
            let s = note(24, 56, "GB ingested in 30 days (320,000 scans a day)", "");
            s += hbars(24, 76, 520, [["DEBUG, 5 KB a scan", 48, "r", "48 GB"], ["INFO, 0.5 KB a scan", 4.8, "g", "4.8 GB"]], { labelW: 150, max: 48, row: 46 });
            s += pill(600, 78, 104, 28, "$24.00", "r", 12) + pill(600, 124, 104, 28, "$2.40", "g", 12);
            s += mid(652, 176, "at $0.50 per GB", "");
            return s + mid(300, 192, "peak month (5 times the scans): $120 against $12", "a", 10.5);
        }, "Set the level and the retention before the first busy month, not after the bill", "a"),

        /* ==== 18. Costs, the Free Tier and Support */
        "t18-four-meters": diagram("One Service Call Can Turn Several Meters", 300, () => {
            let s = "";
            [["TIME", "hours it exists", "m7g.large server", "$0.0816 an hour", "a"],
             ["STORAGE", "GB kept a month", "S3 Standard", "$0.023 per GB", "b"],
             ["REQUESTS", "calls you make", "HTTP API", "$1.00 a million", "p"],
             ["TRANSFER", "GB that move", "out to internet", "$0.09 per GB", "r"]].forEach(([title, unit, example, price, k], i) => {
                const x = 16 + i * 174;
                s += panel(x, 62, 162, 178, title, k) + mid(x + 81, 106, unit, "", 11);
                s += card(x + 14, 126, 134, 36, example, k, 11) + pill(x + 14, 184, 134, 30, price, k, 11);
            });
            s += mid(184, 46, "runs even when idle", "a", 11) + mid(619, 46, "after 100 GB free", "r", 11);
            return s;
        }, "Price every design by its four meters: time, storage, requests, transfer", "p"),

        "t18-transfer-map": diagram("Direction Decides the Price of a Byte", 330, () => {
            let s = card2(16, 112, 110, 56, "Internet", "users, phones", "s");
            s += nest(196, 40, 344, 232, "Region us-east-1", "s") + nest(212, 72, 130, 182, "AZ a", "b", "5 4") + nest(394, 72, 130, 182, "AZ b", "b", "5 4");
            s += card2(224, 120, 106, 48, "Server", "10.20.10.x", "b") + card2(406, 120, 106, 48, "Database", "10.20.20.x", "b");
            s += link(130, 126, 220, 126, "in: $0", "g") + link(220, 162, 130, 162, "out: $0.09", "r");
            s += arr(334, 134, 402, 134, "a") + arr(402, 154, 334, 154, "a") + mid(368, 188, "$0.01 per GB", "a", 10) + mid(368, 204, "at each end", "a", 10);
            s += card2(600, 112, 104, 56, "us-west-2", "Oregon", "p") + link(544, 140, 596, 140, "", "p") + mid(622, 190, "$0.02 per GB", "p", 11) + mid(622, 206, "sender pays", "", 10);
            s += mid(76, 204, "first 100 GB", "", 10) + mid(76, 218, "a month free", "", 10);
            return s;
        }, "In is free; out, across zones and across Regions cost money", "r"),

        "t18-bill-bars": diagram("Most of Kitepost's Bill Is Charged by the Hour", 320, () => {
            let s = note(20, 44, "by meter, total $828.04 a month", "") +
                hbars(16, 58, 390, [["time", 571.43, "a", "$571.43"], ["requests", 94.39, "p", "$94.39"], ["storage", 83.82, "b", "$83.82"], ["data", 76.5, "r", "$76.50"], ["other", 1.9, "s", "$1.90"]], { max: 571.43, labelW: 76, row: 30 });
            s += panel(454, 48, 250, 198, "LARGEST SINGLE LINES", "a");
            [["database, Multi-AZ", "$246.01"], ["3 portal servers", "$178.70"], ["3 NAT gateways", "$98.55"], ["photos in S3", "$73.68"]].forEach(([name, cost], i) => {
                s += note(470, 98 + i * 36, name, "") + txt(690, 98 + i * 36, cost, "#e8eaed", 12, "end");
            });
            return s;
        }, "Turning off or shrinking what runs all day saves more than trimming requests", "a"),

        "t18-free-plans": diagram("The Free Plan Ends, the Paid Plan Continues", 300, () => {
            let s = panel(16, 12, 338, 228, "FREE ACCOUNT PLAN", "g") + panel(366, 12, 338, 228, "PAID ACCOUNT PLAN", "a");
            const side = (x, k, first, second, third, end, sub) => card(x, 50, 306, 34, first, "b", 11.5) + arr(x + 153, 86, x + 153, 96, "s") +
                card(x, 100, 306, 34, second, k, 11.5) + arr(x + 153, 136, x + 153, 146, "s") + card(x, 150, 306, 30, third, "s", 11) + card2(x, 188, 306, 42, end, sub, k === "g" ? "r" : "g");
            s += side(32, "g", "$100 credit, up to $100 earned", "no charges, some services blocked", "6 months or credits used up", "account closes", "content kept 90 days, upgrade restores");
            s += side(382, "a", "$100 credit, up to $100 earned", "all services, pay as you go", "credits are spent first", "account stays open", "you pay beyond the credits");
            return s;
        }, "Always-free monthly allowances apply on both plans", "g"),

        "t18-alert-lag": diagram("An Alert Arrives Hours After the Money Is Spent", 280, () => {
            let s = card2(16, 66, 142, 56, "Usage", "log bytes arrive", "a") + link(162, 94, 200, 94, "", "s");
            s += card2(204, 66, 142, 56, "Billing data", "usage priced", "b") + link(350, 94, 388, 94, "", "s");
            s += card2(392, 66, 142, 56, "Budget check", "against $900", "p") + link(538, 94, 576, 94, "", "s");
            s += card2(580, 66, 124, 56, "Email", "to Priya", "g");
            s += seg(16, 156, 704, 156, "r") + seg(16, 148, 16, 164, "r") + seg(704, 148, 704, 164, "r");
            s += mid(360, 178, "budget data updates up to 3 times a day, typically 8 to 12 hours apart", "r", 11.5);
            s += mid(360, 202, "spending continues during all of this", "", 11);
            return s;
        }, "Set alerts below the limit and on the forecast, not only at 100 percent", "a"),

        "t18-support-plans": diagram("Pay More to Get a Person Sooner", 320, () => {
            let s = "";
            [["Basic", "$0", "no technical cases", "s", 180], ["Business Support+", "$29 minimum", "under 30 min", "b", 140],
             ["Enterprise", "$5,000 minimum", "under 15 min", "p", 100], ["Unified Operations", "by requirement", "5 min", "g", 60]].forEach(([name, price, time, k, y], i) => {
                const x = 16 + i * 174;
                s += card(x, y, 164, 36, name, k, 12) + mid(x + 82, y + 56, price, "", 11) + mid(x + 82, y + 74, time, k === "s" ? "r" : k, 11);
            });
            s += note(16, 44, "time = first response, business-critical outage", "", "start", 10.5);
            return s;
        }, "Price is per month; Basic cannot open a technical case", "b"),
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
