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
            let s = card2(22, 112, 100, 48, "portal-alb", "public subnet", "s");
            s += nest(8, 16, 704, 222, "VPC kitepost-prod 10.20.0.0/16", "p");
            s += nest(186, 46, 500, 178, "subnet 10.20.10.0/24", "g");
            s += pill(152, 118, 82, 36, "network ACL", "a", 9.6);
            s += link(124, 136, 148, 136, "", "a") + arr(236, 136, 262, 136, "a");
            s += nest(266, 82, 188, 104, "portal-sg", "b", "5 4") + card2(286, 118, 148, 48, "portal server 1", "interface (ENI)", "b");
            s += nest(478, 82, 188, 104, "portal-sg", "b", "5 4") + card2(498, 118, 148, 48, "portal server 2", "interface (ENI)", "b");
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
            [[40, "90", "deny 198.51.100.99/32, all traffic", "r"], [102, "100", "allow 0.0.0.0/0, all traffic", "g"], [164, "*", "deny everything else", "s"]].forEach(([y, number, text, k]) => {
                s += card(200, y, 70, 42, number, k) + card(278, y, 270, 42, text, k);
            });
            s += card2(16, 40, 132, 42, "198.51.100.99", "to port 443", "r") + arr(150, 61, 196, 61, "r");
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
            ["2026/12/01/KP-2M8XTD.jpg", "2026/12/02/KP-7F3K9Q.jpg", "thumbnails/KP-7F3K9Q.jpg"].forEach((k, i) => {
                s += card(34, 56 + i * 52, 300, 38, k, i < 2 ? "a" : "s", 11);
            });
            s += nest(444, 12, 260, 228, "Reply to the list call", "p");
            s += card2(462, 58, 224, 50, "2026/12/01/", "a CommonPrefix", "g") + card2(462, 120, 224, 50, "2026/12/02/", "a CommonPrefix", "g");
            s += mid(574, 206, "thumbnails/... does not", "") + mid(574, 222, "match, so it is left out", "");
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
            s += card2(370, 62, 150, 48, "label-maker", "Function dimension", "b") + card2(370, 160, 150, 48, "(no dimension)", "holds no data", "s");
            s += curve("M 322 126 L 344 126 L 344 86 L 366 86", "b") + curve("M 322 142 L 344 142 L 344 184 L 366 184", "s", "5 4");
            s += panel(548, 40, 156, 190, "ONE PERIOD", "g");
            s += mid(626, 82, "180  200  220", "w", 11) + mid(626, 100, "2400 ms", "r", 11);
            s += seg(564, 116, 688, 116, "s");
            s += mid(626, 138, "SampleCount 4", "w", 10.5) + mid(626, 160, "Average 750", "a", 10.5) + mid(626, 182, "Maximum 2400", "r", 10.5);
            s += mid(626, 212, "one bucket, statistics", "", 9.4);
            s += arr(522, 86, 544, 86, "b");
            return s + mid(445, 228, "a different metric", "", 9.6);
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
            s += note(128, 122, "not breaching", "g") + note(520, 122, "breaching", "r");
            s += arr(264, 182, 456, 182, "r") + arr(456, 204, 264, 204, "g");
            s += mid(360, 173, "3 of 5 above 60 s", "r", 10.5) + mid(360, 222, "fewer than 3 of 5", "g", 10.5);
            s += curve("M 112 168 L 112 68 L 244 68", "s", "5 4") + note(116, 58, "no data ('missing')", "");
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

        /* ==== 20. How an API Call Works: Signing, Throttling and Retries */
        "t20-anatomy": diagram("One Call: Endpoint, Action, Signature, Request ID", 280, () => {
            let s = card2(16, 92, 150, 60, "Your code", "AWS SDK signs", "a");
            s += nest(424, 46, 280, 172, "Region us-east-1", "s");
            s += card2(470, 92, 188, 60, "DynamoDB endpoint", "dynamodb.us-east-1…", "b");
            s += link(170, 106, 466, 106, "POST / over HTTPS", "a");
            s += mid(295, 76, "action: GetItem", "a", 10.5);
            s += link(466, 140, 170, 140, "", "g");
            s += mid(295, 158, "200 + item", "g", 10.5) + mid(295, 174, "x-amzn-RequestId", "g", 10.5);
            s += mid(564, 178, "checks the signature,", "") + mid(564, 194, "then IAM, then runs it", "");
            return s;
        }, "Every console click, CLI command and SDK method ends as a signed call like this one", "b"),

        "t20-sign-steps": diagram("Five Steps From Request to Signature", 290, () => {
            let s = card2(16, 56, 128, 54, "1. Canonical", "exact 6 parts", "b");
            s += link(148, 83, 186, 83, "", "b");
            s += card2(190, 56, 128, 54, "2. Hash it", "SHA-256", "p");
            s += link(322, 83, 360, 83, "", "p");
            s += card2(364, 56, 150, 54, "3. String to sign", "time, scope, hash", "b");
            s += link(518, 83, 556, 83, "", "a");
            s += card2(560, 56, 144, 54, "4. HMAC", "key from secret", "a");
            s += curve("M 632 114 L 632 150 L 362 150 L 362 170", "a");
            s += card2(236, 174, 252, 54, "5. Authorization header", "key ID, scope, signature", "g");
            s += mid(108, 196, "The secret key itself", "") + mid(108, 212, "is never sent", "");
            s += card2(554, 174, 150, 54, "AWS", "repeats 1 to 4", "p");
            s += link(492, 201, 550, 201, "", "g");
            return s;
        }, "AWS rebuilds the same text; if one byte differs, the signature does not match", "p"),

        "t20-signing-key": diagram("Each HMAC Step Narrows What the Key Can Do", 330, () => {
            const rows = [["\"AWS4\" + secret", "every day, Region, service", "r"], ["+ 20261202", "one day", "a"], ["+ us-east-1", "one day, one Region", "a"], ["+ dynamodb", "one service too", "a"], ["+ aws4_request", "signing key", "g"]];
            let s = "";
            rows.forEach(([step, scope, k], i) => {
                const y = 14 + i * 52;
                s += card(60 + i * 28, y, 190, 38, step, k, 11.5) + note(300 + i * 28, y + 23, scope, "", "start", 11);
                if (i < 4) s += arr(100 + i * 28, y + 40, 100 + i * 28, y + 50, "a");
            });
            return s;
        }, "A leaked signing key is far weaker than a leaked secret key", "g"),

        "t20-presigned": diagram("Same Signature Method, Two Places to Carry It", 290, () => {
            let s = panel(16, 14, 336, 216, "HEADER: your own calls", "b") + panel(368, 14, 336, 216, "QUERY: a presigned URL", "a");
            s += card(36, 52, 296, 36, "Authorization: AWS4-HMAC-SHA256 …", "b", 10.5);
            s += card(36, 96, 296, 36, "X-Amz-Date: 20261202T163144Z", "b", 10.5);
            s += note(36, 162, "Sent by your SDK", "") + note(36, 184, "Must arrive within 5 minutes", "") + note(36, 206, "The holder of the key sends it", "");
            s += card(388, 52, 296, 36, "…jpg?X-Amz-Signature=…", "a", 10.5);
            s += card(388, 96, 296, 36, "&X-Amz-Expires=900", "a", 10.5);
            s += note(388, 162, "Opened by anyone with the link", "") + note(388, 184, "Valid 900 s here, at most 7 days", "") + note(388, 206, "No AWS keys needed to use it", "");
            return s;
        }, "A presigned URL is a bearer token: keep its lifetime short", "a"),

        "t20-error-tree": diagram("Retry Only What Can Change", 310, () => {
            let s = card(280, 14, 160, 40, "A call failed", "s");
            s += curve("M 300 56 L 300 74 L 122 74 L 122 96", "a") + arr(360, 58, 360, 96, "a") + curve("M 420 56 L 420 74 L 598 74 L 598 96", "r");
            s += card2(32, 100, 180, 56, "Throttled", "SlowDown, …", "a");
            s += card2(270, 100, 180, 56, "Transient", "HTTP 500 to 504", "a");
            s += card2(508, 100, 180, 56, "Your request", "AccessDenied, …", "r");
            s += arr(122, 160, 122, 188, "a") + arr(360, 160, 360, 188, "a") + arr(598, 160, 598, 188, "r");
            s += card2(32, 192, 180, 56, "Retry", "base wait 1,000 ms", "g");
            s += card2(270, 192, 180, 56, "Retry", "base wait 50 ms", "g");
            s += card2(508, 192, 180, 56, "Do not retry", "fix it, then send", "r");
            return s;
        }, "The same wrong request gets the same answer: fix it instead of repeating it", "r"),

        "t20-token-bucket": diagram("A Burst Empties the Bucket, the Refill Sets Your Pace", 290, () => {
            const max = 60;
            let s = axis(70, 196, 300, 140, { max, ticks: [20, 40, 60], yLabel: "calls accepted", xLabel: "" });
            s += bars(70, 196, 300, 140, [["second 0", 50, "g", "50"], ["second 1", 5, "a", "5"], ["second 11", 50, "g", "50"]], max);
            s += card2(440, 40, 250, 56, "Bucket: 50 tokens", "full again after 10 s idle", "b");
            s += card2(440, 110, 250, 56, "Refill: 5 per second", "your steady pace", "p");
            s += mid(565, 192, "60, 10 and 60 calls were sent", "");
            return s;
        }, "Above the refill rate you only borrow from the bucket until it is empty", "a"),

        "t20-backoff": diagram("Throttling Waits Start 20 Times Longer", 310, () => {
            let s = note(24, 28, "Transient errors, base 50 ms", "b") + note(372, 28, "Throttling errors, base 1,000 ms", "a");
            s += hbars(24, 44, 320, [["retry 1", 0.05, "b", "50 ms"], ["retry 2", 0.1, "b", "100 ms"], ["retry 3", 0.2, "b", "200 ms"], ["retry 4", 0.4, "b", "400 ms"], ["retry 5", 0.8, "b", "800 ms"], ["retry 6", 1.6, "b", "1.6 s"]], { max: 24, labelW: 62, row: 30 });
            s += hbars(372, 44, 330, [["retry 1", 1, "a", "1 s"], ["retry 2", 2, "a", "2 s"], ["retry 3", 4, "a", "4 s"], ["retry 4", 8, "a", "8 s"], ["retry 5", 16, "a", "16 s"], ["retry 6", 20, "r", "20 s cap"]], { max: 24, labelW: 62, row: 30 });
            s += mid(360, 250, "Longest wait; jitter picks a random time between 0 and this. Both panels share one scale.", "");
            return s;
        }, "The default 3 attempts use only the first two bars", "a"),

        "t20-idempotency": diagram("The Token Turns a Lost Answer Into a Safe Retry", 300, () => {
            let s = lanes([[150, "Script"], [540, "EC2", "p"]], 244);
            s += msg(150, 540, 76, "RunInstances + token", "a");
            s += solid(470, 90, 140, 30, "launches 1", "g");
            s += msg(540, 250, 138, "answer lost", "r", "5 4");
            s += note(226, 142, "✗", "r", "start", 16);
            s += msg(150, 540, 180, "same call, same token", "a");
            s += msg(540, 150, 220, "same instance, nothing new", "g");
            return s;
        }, "Create the token before the first try and reuse it on every retry", "g"),

        /* ==== 21. IAM Policy Evaluation */
        "t21-order": diagram("Seven Checks, and Any One of Them Can Say No", 300, () => {
            let s = "";
            const top = [["1 Any Deny?", "every policy", "r"], ["2 RCP", "resource ceiling", "p"], ["3 SCP", "principal ceiling", "p"], ["4 Resource", "may grant", "g"]];
            top.forEach(([a, b, k], i) => {
                s += card2(20 + i * 176, 48, 152, 50, a, b, k);
                if (i < 3) s += arr(174 + i * 176, 73, 192 + i * 176, 73, "s");
            });
            const bottom = [["7 Session", "session ceiling", "p"], ["6 Boundary", "identity ceiling", "p"], ["5 Identity", "must grant", "g"]];
            bottom.forEach(([a, b, k], i) => {
                s += card2(196 + i * 176, 144, 152, 50, a, b, k);
                if (i < 2) s += arr(368 + i * 176 - 2, 169, 352 + i * 176, 169, "s");
            });
            s += curve("M 624 100 L 624 122 L 624 122 L 624 140", "s") + arr(194, 169, 176, 169, "g");
            s += card2(20, 144, 152, 50, "Allow", "every gate open", "g");
            s += note(20, 218, "1: a matching Deny ends it. 2, 3, 5, 6, 7: no Allow ends it.", "r", "start", 11.5);
            s += note(20, 236, "4: a grant here can stand in for step 5.", "g", "start", 11.5);
            return s;
        }, "A Deny anywhere wins; a ceiling never grants; something must say Allow", "p"),

        "t21-grant": diagram("The Name in the Bucket Policy Decides if the Boundary Counts", 300, () => {
            let s = mid(360, 46, "Bucket policy allows the read; the boundary allows DynamoDB only", "", 11);
            [["user ARN", "user/tomas", "boundary skipped", "allowed", "g"], ["role ARN", "role/portal-ec2-role", "boundary applies", "denied", "r"], ["session ARN", "assumed-role/…", "boundary skipped", "allowed", "g"]].forEach(([kind, name, mid1, result, k], i) => {
                const x = 24 + i * 232;
                s += card2(x, 58, 208, 48, kind, name, "b");
                s += arr(x + 104, 108, x + 104, 130, k);
                s += card(x + 24, 132, 160, 34, mid1, k === "r" ? "r" : "s", 11);
                s += arr(x + 104, 168, x + 104, 190, k);
                s += card(x + 44, 192, 120, 36, result, k, 12);
            });
            return s;
        }, "A grant to a role ARN stays under the boundary; to a user or session it does not", "a"),

        "t21-cross": diagram("Cross-Account Access Needs a Yes on Both Sides", 250, () => {
            let s = nest(16, 40, 320, 130, "Development 111122223333", "s") + nest(384, 40, 320, 130, "Production 123456789012", "p");
            s += card2(30, 82, 132, 54, "report-builder", "role", "b") + card2(184, 82, 138, 54, "Identity policy", "Allow GetObject", "g");
            s += card2(398, 82, 138, 54, "Bucket policy", "names the role", "g") + card2(558, 82, 132, 54, "Photo", "pod-photos", "b");
            s += arr(164, 109, 180, 109, "a") + arr(324, 109, 394, 109, "a") + arr(538, 109, 554, 109, "a");
            s += mid(176, 160, "evaluation 1: yes?", "g", 11) + mid(544, 160, "evaluation 2: yes?", "g", 11);
            return s + mid(360, 186, "one missing Allow on either side = AccessDenied", "r", 11);
        }, "Two accounts, two evaluations; both must return Allow", "g"),

        "t21-notaction": diagram("Allow with NotAction Grants What You Never Listed", 290, () => {
            let s = "";
            [[16, "Allow + NotAction iam:*", "r", "granted", "a"], [368, "Deny + NotAction iam:*", "p", "blocked", "r"]].forEach(([x, title, k, word, k2], i) => {
                s += panel(x, 40, 336, 184, title, k);
                s += card2(x + 16, 82, 90, 46, "IAM", "not touched", "s");
                ["S3", "EC2", "DynamoDB"].forEach((name, j) => { s += card2(x + 122, 72 + j * 42, 92, 36, name, word, k2); });
                s += card2(x + 228, 114, 92, 46, "New service", word, k2);
                s += mid(x + 168, 216, i === 0 ? "everything else is granted" : "everything else is denied; nothing granted", "", 10.5);
            });
            return s;
        }, "NotAction means all but the list, including services that do not exist yet", "r"),

        "t21-missing": diagram("A Missing Key Flips Meaning with the Operator", 290, () => {
            let s = card2(16, 108, 170, 56, "Request", "has no such key", "s");
            [["StringEquals", "false: no match", "r"], ["StringNotEquals", "true", "g"], ["StringEqualsIfExists", "true", "g"], ["ForAnyValue", "false: no match", "r"], ["ForAllValues", "true", "a"]].forEach(([op, result, k], i) => {
                const y = 40 + i * 40;
                s += curve(`M 188 136 L 222 136 L 222 ${y + 16} L 256 ${y + 16}`, "s");
                s += card(260, y, 220, 32, op, "b", 11.5) + arr(482, y + 16, 516, y + 16, k) + card(520, y, 180, 32, result, k, 11.5);
            });
            return s;
        }, "Ask what each condition does when the key is absent", "a"),

        "t21-deputy": diagram("Trust the Service Only for Your Own Bucket", 270, () => {
            let s = card2(16, 50, 210, 52, "Our bucket", "account 123456789012", "g");
            s += card2(16, 150, 210, 52, "Stranger's bucket", "account 999999999999", "r");
            s += card2(300, 100, 120, 54, "Amazon S3", "s3.amazonaws.com", "b");
            s += card2(520, 100, 184, 54, "photo-resize", "checks Source keys", "p");
            s += curve("M 228 76 L 360 76 L 360 96", "g") + curve("M 228 176 L 360 176 L 360 158", "r");
            s += link(422, 127, 516, 127, "invoke", "b");
            s += mid(612, 88, "our account: allowed", "g", 11) + mid(612, 176, "other account: refused", "r", 11);
            return s;
        }, "aws:SourceArn and aws:SourceAccount name the resource behind a service call", "g"),

        "t21-boundary": diagram("The Effective Permissions Are the Overlap", 260, () => {
            let s = note(20, 66, "Identity policy", "b", "start", 12) + note(20, 112, "Boundary", "p", "start", 12) + note(20, 170, "Effective", "g", "start", 12);
            ["S3", "DynamoDB", "IAM", "SQS"].forEach((name, i) => {
                const x = 160 + i * 138;
                const inId = i < 3, inBound = i !== 2, ok = inId && inBound;
                s += card(x, 46, 120, 34, inId ? name : "none", inId ? "b" : "s", 12);
                s += card(x, 92, 120, 34, inBound ? name : "none", inBound ? "p" : "s", 12);
                s += arr(x + 60, 128, x + 60, 146, ok ? "g" : "r", ok ? "" : "5 4");
                s += card(x, 150, 120, 38, ok ? `${name} works` : `${name} denied`, ok ? "g" : "r", 12);
            });
            return s + mid(360, 204, "IAM: boundary silent. SQS: identity policy silent.", "", 11);
        }, "A boundary grants nothing and an identity policy cannot exceed it", "p"),

        "t21-abac": diagram("One Statement Serves Every Team by Comparing Tags", 270, () => {
            let s = card2(16, 108, 180, 56, "Developer session", "tag team=portal", "b");
            s += card2(280, 108, 160, 56, "One policy", "ResourceTag = team", "p");
            s += card2(530, 48, 174, 54, "Server A", "tag team=portal", "g") + card2(530, 168, 174, 54, "Server B", "tag team=routing", "r");
            s += arr(198, 136, 276, 136, "a");
            s += curve("M 442 124 L 486 124 L 486 75 L 526 75", "g") + curve("M 442 150 L 486 150 L 486 195 L 526 195", "r", "5 4");
            s += mid(616, 120, "tags equal: allowed", "g", 11) + mid(616, 154, "tags differ: denied", "r", 11);
            return s;
        }, "ABAC is only as safe as the right to change tags", "a"),

        "t21-limits": diagram("Policy Size Limits in Characters", 290, () => {
            return hbars(20, 48, 560, [["Inline, per user", 2048, "s", "2,048"], ["Trust policy", 2048, "s", "2,048 (up to 8,192)"], ["Inline, per group", 5120, "b", "5,120"], ["RCP", 5120, "p", "5,120"], ["Managed policy", 6144, "a", "6,144"], ["Inline, per role", 10240, "g", "10,240"], ["SCP", 10240, "p", "10,240"]], { max: 14000, labelW: 130, row: 27 });
        }, "A managed policy holds 6,144 characters, white space not counted", "a"),

        "t21-denial": diagram("The Last Line of the Message Tells You What to Change", 280, () => {
            let s = card2(190, 44, 340, 48, "AccessDenied", "who, action, resource, because …", "s");
            s += curve("M 280 94 L 280 108 L 180 108 L 180 122", "r") + curve("M 440 94 L 440 108 L 540 108 L 540 122", "a");
            s += card2(30, 124, 300, 46, "with an explicit deny in a … policy", "a Deny statement matched", "r");
            s += card2(390, 124, 300, 46, "because no … policy allows", "nothing matched in that type", "a");
            s += arr(180, 172, 180, 186, "r") + arr(540, 172, 540, 186, "a");
            s += card(60, 188, 240, 28, "narrow or remove the Deny", "g", 11.5) + card(420, 188, 240, 28, "add an Allow to that type", "g", 11.5);
            return s;
        }, "Only one reason is named; after one fix another may appear", "r"),

        /* ==== 22. Roles, STS and Cross-Account Access */
        "t22-two-policies": diagram("One Role, Two Questions", 300, () => {
            let s = nest(14, 44, 320, 194, "role photo-audit-role (prod)", "s");
            s += card2(30, 74, 288, 60, "Trust policy: WHO may assume", "account 111122223333", "p");
            s += card2(30, 164, 288, 60, "Permissions policy: WHAT it may do", "s3:GetObject on photos", "b");
            s += card2(394, 120, 120, 58, "STS", "AssumeRole", "a");
            s += card2(566, 56, 140, 52, "Tomas", "dev account", "b");
            s += card2(566, 180, 140, 56, "Temporary keys", "expire in 1 hour", "g");
            s += arr(322, 106, 390, 136, "p") + arr(322, 192, 390, 162, "b");
            s += arr(562, 92, 500, 116, "a") + note(486, 84, "asks", "a", "start", 11);
            s += arr(500, 182, 562, 204, "g") + note(482, 208, "issues", "g", "start", 11);
            return s;
        }, "The trust policy opens the door; the permissions policy decides what happens inside", "p"),

        "t22-durations": diagram("The Shortest Limit Wins", 280, () => {
            let s = note(20, 62, "Longest session STS grants (hours)", "s", "start", 12);
            s += hbars(20, 82, 630, [
                ["User, role max 12 h", 12, "g", "12 h"],
                ["Default, nothing set", 1, "b", "1 h"],
                ["Role assumes role", 1, "r", "1 h cap"],
                ["Shortest you can ask", 0.25, "s", "15 min"],
            ], { max: 12, labelW: 170, row: 36 });
            return s;
        }, "Ask above the limit and the call fails; chaining stops at 1 hour", "a"),

        "t22-oidc": diagram("A Token Instead of a Stored Key", 320, () => {
            let s = lanes([[110, "Deploy job", "b"], [360, "GitHub", "s"], [610, "AWS STS", "p"]], 254);
            s += msg(110, 360, 84, "1. give me a token", "b");
            s += msg(360, 110, 114, "2. token: aud, sub", "s", "5 4");
            s += msg(110, 610, 148, "3. AssumeRoleWithWebIdentity", "a");
            s += solid(468, 164, 240, 30, "4. signature, aud, sub match?", "p");
            s += msg(610, 110, 224, "5. keys for github-deploy", "g", "5 4");
            s += note(130, 248, "no key stored in GitHub", "g", "start", 11);
            return s;
        }, "The trust policy must pin sub, or anyone's repository could be let in", "g"),

        "t22-compute": diagram("The Service Fetches the Keys for You", 320, () => {
            let s = "";
            const row = (y, place, how, role, k) => card2(16, y, 196, 58, place, how, k)
                + link(214, y + 29, 326, y + 29, "", k) + card2(330, y, 190, 58, role, "assumed for you", "p")
                + link(522, y + 29, 576, y + 29, "", "g") + card2(580, y, 124, 58, "keys", "expiring", "g");
            s += row(50, "EC2 portal server", "instance metadata", "portal-ec2-role", "b");
            s += row(122, "Lambda scan-ingest", "environment variables", "scan-ingest-role", "a");
            s += row(194, "Outside server", "X.509 certificate", "Roles Anywhere role", "s");
            return s;
        }, "No access key in code or on disk; the SDK reads temporary keys and renews them", "g"),

        "t22-passrole": diagram("A Wide PassRole Is a Ladder to Administrator", 320, () => {
            let s = panel(14, 44, 338, 218, "PASSROLE ON *", "r") + panel(368, 44, 338, 218, "PASSROLE ON ONE ROLE", "g");
            s += card2(92, 80, 182, 44, "Developer", "may create functions", "b");
            s += arr(183, 126, 183, 152, "r") + card2(92, 154, 182, 44, "new function", "admin-automation", "r");
            s += arr(183, 200, 183, 214, "r") + pill(62, 216, 242, 30, "developer code can do anything", "r", 11);
            s += card2(446, 80, 182, 44, "Developer", "may create functions", "b");
            s += arr(537, 126, 537, 152, "r") + card2(446, 154, 182, 44, "admin-automation", "not in Resource", "s");
            s += arr(537, 200, 537, 214, "g") + pill(416, 216, 242, 30, "PassRole refused", "g", 11);
            return s;
        }, "Name the roles a person may pass and the service that may receive them", "r"),

        "t22-cross": diagram("Swap Your Identity, or Be Let In as Yourself", 320, () => {
            let s = panel(14, 44, 338, 218, "ASSUME A ROLE", "a") + panel(368, 44, 338, 218, "RESOURCE POLICY", "b");
            s += card2(34, 78, 140, 46, "Developer", "dev account", "b");
            s += link(104, 126, 104, 166, "", "a") + note(112, 150, "AssumeRole", "a", "start", 11);
            s += card2(34, 168, 140, 46, "photo-audit-role", "prod session", "a");
            s += link(176, 191, 228, 191, "", "a") + card2(232, 168, 106, 46, "photos", "prod", "g");
            s += note(34, 242, "dev permissions set aside", "r", "start", 11);
            s += card2(388, 100, 140, 46, "Developer", "stays dev", "b");
            s += link(530, 123, 586, 123, "", "b") + card2(590, 100, 100, 46, "photos", "prod", "g");
            s += note(590, 166, "bucket policy", "p", "start", 11) + note(590, 182, "names the role", "p", "start", 11);
            s += note(388, 242, "keeps dev permissions too", "g", "start", 11);
            return s;
        }, "Across accounts both sides must allow, whichever way you choose", "a"),

        "t22-deputy": diagram("The External ID Says Who the Deputy Works For", 320, () => {
            let s = card2(16, 60, 172, 52, "Another customer", "gives Kitepost's ARN", "r");
            s += card2(274, 60, 172, 52, "RouteWatch", "the deputy", "s");
            s += card2(532, 60, 172, 52, "Kitepost role", "trust policy", "p");
            s += link(190, 86, 270, 86, "", "r");
            s += link(448, 86, 528, 86, "", "r");
            s += card2(274, 140, 172, 52, "sends the ID", "of that customer: 67890", "r");
            s += card2(532, 140, 172, 52, "expects", "kp-7Qd2-routewatch", "p");
            s += arr(360, 114, 360, 136, "r") + arr(618, 114, 618, 136, "p");
            s += pill(466, 214, 238, 32, "IDs differ: AccessDenied", "g", 12);
            s += arr(360, 194, 462, 226, "r") + arr(618, 194, 600, 210, "p");
            return s;
        }, "The vendor picks a different ID per customer, so a borrowed ARN is useless", "g"),

        "t22-intersection": diagram("A Session Policy Cuts, It Never Adds", 290, () => {
            let s = card(16, 52, 200, 40, "Role policy", "b") + card(260, 52, 200, 40, "Session policy", "p");
            s += card(504, 52, 200, 40, "The session", "g");
            s += pill(16, 106, 200, 30, "GetObject", "b", 12) + pill(16, 144, 200, 30, "PutObject", "b", 12);
            s += pill(16, 182, 200, 30, "ListBucket", "b", 12);
            s += pill(260, 106, 200, 30, "GetObject", "p", 12) + pill(260, 144, 200, 30, "DeleteObject", "p", 12);
            s += pill(504, 106, 200, 30, "GetObject", "g", 12);
            s += link(462, 121, 500, 121, "", "g");
            s += note(504, 164, "DeleteObject: not in role", "r", "start", 11);
            s += note(504, 184, "PutObject: not in session", "r", "start", 11);
            return s;
        }, "Effective permissions are what both lists contain", "p"),

        "t22-revoke": diagram("Revoking Cuts by Issue Time, Not by Expiry", 290, () => {
            const at = (minute) => 120 + (minute - 13 * 60 - 30) * 4;   // 13:30 is at x=120
            let s = seg(at(14 * 60 + 10), 56, at(14 * 60 + 10), 206, "r", "5 4");
            s += note(at(14 * 60 + 10) + 6, 62, "revoke 14:10", "r", "start", 11);
            s += note(16, 100, "old keys", "s", "start", 12) + note(16, 168, "new keys", "s", "start", 12);
            s += box(at(13 * 60 + 40), 82, at(14 * 60 + 10) - at(13 * 60 + 40), 30, "b");
            s += box(at(14 * 60 + 10), 82, at(14 * 60 + 40) - at(14 * 60 + 10), 30, "r");
            s += mid(at(13 * 60 + 55), 101, "work", "b", 11) + mid(at(14 * 60 + 25), 101, "denied", "r", 11);
            s += note(at(13 * 60 + 40), 130, "issued 13:40", "s", "start", 11);
            s += note(at(14 * 60 + 40), 130, "expiry 14:40", "s", "end", 11);
            s += box(at(14 * 60 + 20), 150, at(15 * 60 + 20) - at(14 * 60 + 20), 30, "g");
            s += mid(at(14 * 60 + 50), 169, "work", "g", 11);
            s += note(at(14 * 60 + 20), 198, "issued 14:20", "s", "start", 11);
            return s;
        }, "Deny everything where aws:TokenIssueTime is before the moment you choose", "r"),

        /* ==== 23. Organizations, SCPs and IAM Identity Center */
        "t23-blast": diagram("One Account or Four: How Far a Mistake Reaches", 270, () => {
            let s = panel(16, 40, 320, 170, "ONE ACCOUNT", "r");
            s += card2(32, 100, 100, 46, "Bad script", "from dev", "r");
            s += card2(214, 72, 108, 42, "Dev table", "deleted", "r") + card2(214, 140, 108, 42, "Parcels", "deleted", "r");
            s += arr(134, 115, 210, 93, "r") + arr(134, 131, 210, 160, "r");
            s += panel(352, 40, 352, 170, "SEPARATE ACCOUNTS", "g");
            s += nest(364, 72, 158, 124, "kitepost-dev", "r", true) + card2(376, 100, 134, 38, "Bad script", "", "r");
            s += card2(376, 150, 134, 38, "Dev table", "deleted", "r");
            s += nest(564, 72, 128, 124, "kitepost-prod", "g") + card2(576, 122, 104, 44, "Parcels", "safe", "g");
            s += seg(543, 68, 543, 188, "s", "5 4") + mid(543, 202, "wall", "s");
            s += arr(443, 140, 443, 147, "r");
            return s;
        }, "An account is a wall: by default nothing inside it reaches another account", "g"),

        "t23-tree": diagram("The Kitepost Organization and Where Rules Attach", 330, () => {
            let s = card2(280, 40, 160, 46, "Root", "SCPs attach here", "p");
            s += card2(24, 40, 200, 46, "Management account", "111111111111, no SCP", "r");
            s += seg(226, 63, 278, 63, "s", "5 4");
            s += seg(360, 88, 360, 104, "s") + seg(170, 104, 530, 104, "s") + arr(170, 104, 170, 120, "s") + arr(530, 104, 530, 120, "s");
            s += card2(90, 124, 160, 46, "Security OU", "rules for this branch", "a");
            s += card2(450, 124, 160, 46, "Workloads OU", "rules for this branch", "a");
            s += arr(170, 172, 170, 198, "s");
            s += card2(80, 202, 180, 50, "kitepost-security", "444455556666", "b");
            s += seg(530, 172, 530, 186, "s") + seg(420, 186, 640, 186, "s") + arr(420, 186, 420, 198, "s") + arr(640, 186, 640, 198, "s");
            s += card2(342, 202, 156, 50, "kitepost-prod", "123456789012", "b");
            s += card2(562, 202, 140, 50, "kitepost-dev", "111122223333", "b");
            return s;
        }, "A rule on a node covers everything below it; the management account stays outside", "p"),

        "t23-ceiling": diagram("An SCP Is a Ceiling, Not a Key", 260, () => {
            let s = panel(16, 40, 340, 160, "IDENTITY POLICY ALLOWS", "b");
            s += panel(204, 72, 340, 130, "SCPs ALLOW", "p");
            s += card2(32, 118, 148, 56, "iam:CreateUser", "granted only", "r");
            s += card2(216, 118, 128, 56, "s3:PutObject", "both: works", "g");
            s += card2(374, 118, 154, 56, "ec2:RunInstances", "ceiling only", "r");
            s += note(560, 110, "only the middle", "g") + note(560, 128, "works", "g");
            return s;
        }, "Effective permissions = what IAM grants AND what every SCP level allows", "p"),

        "t23-levels": diagram("Every Level Must Allow, Any Level Can Deny", 300, () => {
            let s = note(16, 58, "iam:CreateRole with an allow list on the account", "p");
            s += card2(16, 68, 150, 46, "root", "allow", "g") + link(170, 91, 232, 91, "", "s");
            s += card2(236, 68, 170, 46, "Workloads OU", "allow", "g") + link(410, 91, 472, 91, "", "s");
            s += card2(476, 68, 150, 46, "kitepost-dev", "no allow", "r");
            s += note(640, 95, "blocked", "r");
            s += note(16, 150, "s3:CreateBucket in eu-west-1 with a Region lock on the OU", "p");
            s += card2(16, 160, 150, 46, "root", "allow", "g") + link(170, 183, 232, 183, "", "s");
            s += card2(236, 160, 170, 46, "Workloads OU", "DENY", "r") + link(410, 183, 472, 183, "", "s", "5 4");
            s += card2(476, 160, 150, 46, "kitepost-dev", "not reached", "s");
            s += note(640, 187, "blocked", "r");
            return s;
        }, "A missing allow or one deny anywhere on the path blocks the call", "r"),

        "t23-guardrails": diagram("Three Guardrails and Where They Sit", 320, () => {
            let s = nest(16, 40, 688, 220, "Root: deny-leave and protect-audit", "p");
            s += nest(36, 84, 200, 160, "Security OU", "s");
            s += card2(54, 140, 164, 56, "kitepost-security", "inherits 2 rules", "b");
            s += nest(256, 84, 432, 160, "Workloads OU: region-lock", "a");
            s += card2(278, 140, 180, 56, "kitepost-prod", "inherits 3 rules", "b");
            s += card2(486, 140, 180, 56, "kitepost-dev", "inherits 3 rules", "b");
            s += note(278, 226, "allowed Regions: us-east-1, us-west-2", "a");
            return s;
        }, "Rules add up going down: an account gets every rule above it", "a"),

        "t23-scp-rcp": diagram("SCP Guards Who Asks, RCP Guards What Is Asked For", 290, () => {
            let s = panel(16, 40, 336, 190, "SCP: OUR PRINCIPALS", "p");
            s += card2(32, 96, 120, 52, "Our role", "kitepost-dev", "b") + card2(216, 96, 120, 52, "Any bucket", "even outside", "s");
            s += link(154, 122, 214, 122, "call", "r", "5 4");
            s += mid(184, 180, "the SCP follows the caller", "p");
            s += mid(184, 204, "outsiders are not covered", "");
            s += panel(368, 40, 336, 190, "RCP: OUR RESOURCES", "a");
            s += card2(384, 96, 120, 52, "Any caller", "even outside", "s") + card2(568, 96, 120, 52, "Our bucket", "member acct", "b");
            s += link(506, 122, 566, 122, "call", "r", "5 4");
            s += mid(536, 180, "the RCP follows the resource", "a");
            s += mid(536, 204, "only listed services", "");
            return s;
        }, "SCP caps identities of members; RCP caps resources of members. Neither grants.", "p"),

        "t23-root": diagram("A Root Session Is Short and Narrow", 250, () => {
            let s = card2(16, 80, 170, 56, "kitepost-security", "delegated admin", "p");
            s += card2(284, 80, 110, 56, "STS", "us-east-1", "a");
            s += card2(502, 80, 202, 56, "kitepost-dev root", "S3UnlockBucketPolicy", "g");
            s += link(188, 108, 280, 108, "AssumeRoot", "a");
            s += link(396, 108, 498, 108, "temp keys", "g");
            s += pill(502, 148, 202, 28, "900 seconds at most", "r");
            s += note(16, 176, "Task policy: this session can unlock a bucket policy and nothing else.", "p");
            return s;
        }, "No root password needed: ask for root only when a task needs it", "g"),

        "t23-permission-sets": diagram("One Group, One Permission Set per Account, One Role Each", 300, () => {
            let s = card2(16, 112, 130, 52, "Developers", "group", "b");
            s += card2(206, 52, 190, 52, "KitepostDeveloper", "permission set, 8 h", "p");
            s += card2(206, 172, 190, 52, "KitepostReadOnly", "permission set, 1 h", "p");
            s += arr(148, 128, 202, 84, "s") + arr(148, 148, 202, 194, "s");
            s += card2(504, 52, 200, 52, "kitepost-dev", "AWSReservedSSO_… role", "g");
            s += card2(504, 172, 200, 52, "kitepost-prod", "AWSReservedSSO_… role", "g");
            s += link(398, 78, 500, 78, "assigned to", "a") + link(398, 198, 500, 198, "assigned to", "a");
            return s;
        }, "Assignment = group + permission set + account. Identity Center makes the role.", "p"),

        "t23-endings": diagram("Removing Access Does Not Cancel Keys Already Issued", 270, () => {
            const x = (hour) => 150 + (hour - 14) * 130;
            let s = seg(150, 196, 670, 196, "s");
            [14, 15, 16, 17, 18].forEach((h) => { s += seg(x(h), 192, x(h), 200, "s") + mid(x(h), 214, h + ":00", ""); });
            s += note(16, 66, "new sign-ins", "") + pill(150, 50, 104, 26, "stop at 14:00", "g");
            s += note(16, 110, "app sessions", "") + box(150, 94, x(14.5) - 150, 26, "a") + note(x(14.5) + 8, 111, "end within 30 min", "a");
            s += note(16, 154, "role keys", "") + box(150, 138, x(17) - 150, 26, "r") + note(x(17) + 8, 155, "until 17:00", "r");
            s += mid(340, 155, "signed in 09:00 + 8 h", "w");
            return s;
        }, "Keys live until expiry; to cut them now, add an explicit deny", "r"),

        /* ==== 24. KMS and Envelope Encryption */
        "t24-key-types": diagram("Choose a Customer Managed Key When You Need Control", 290, () => {
            let s = "";
            [[16, "Customer managed", "alias/kitepost-photos", "g", ["you set the policy", "you rotate and delete", "$1 a month + requests", "can share across accounts"]],
             [256, "AWS managed", "aws/s3, aws/ebs", "a", ["you can only view it", "rotates every year", "no monthly fee", "cannot share"]],
             [496, "AWS owned", "in a service account", "s", ["you cannot see it", "you cannot audit it", "free", "no quota use for you"]]].forEach(([x, title, sub, k, lines]) => {
                s += panel(x, 16, 208, 214, title.toUpperCase(), k) + mid(x + 104, 62, sub, k, 11);
                lines.forEach((line, i) => { s += card(x + 14, 78 + i * 36, 180, 28, line, k, 10.5); });
            });
            return s;
        }, "More control means a key you own, pay for and must look after", "g"),

        "t24-envelope": diagram("Only the Small Data Key Goes to KMS", 330, () => {
            let s = card2(24, 44, 130, 52, "App", "holds the photo", "b") + card2(540, 44, 156, 52, "KMS", "KMS key stays inside", "p");
            s += link(158, 58, 536, 58, "1  GenerateDataKey", "a") + link(536, 84, 158, 84, "2  data key: plain + locked", "p");
            s += card2(24, 130, 150, 52, "photo 400 KB", "never sent to KMS", "b") + card2(224, 130, 150, 52, "plain data key", "32 bytes", "a") + card2(424, 130, 150, 52, "locked data key", "safe to store", "g");
            s += arr(89, 100, 89, 126, "b") + curve("M 89 184 L 89 206 L 196 206 L 196 214", "b") + curve("M 299 184 L 299 206 L 204 206 L 204 214", "a");
            s += card2(124, 216, 150, 48, "3  AES-256-GCM", "then erase the key", "a") + card2(424, 214, 272, 52, "S3 object", "ciphertext + locked data key", "g");
            s += link(278, 240, 420, 240, "4  ciphertext", "g") + arr(499, 186, 499, 210, "g");
            return s;
        }, "Lose the locked data key and the photo is lost: store them together", "a"),

        "t24-context": diagram("The Context Must Match Exactly", 260, () => {
            let s = card2(24, 84, 190, 56, "locked data key", "bound to KP-7F3K9Q", "b");
            s += card2(282, 30, 200, 50, "Decrypt", "parcelId = KP-7F3K9Q", "g") + card2(282, 146, 200, 50, "Decrypt", "parcelId = KP-2M8XTD", "r");
            s += curve("M 218 100 L 248 100 L 248 55 L 278 55", "g") + curve("M 218 124 L 248 124 L 248 171 L 278 171", "r");
            s += link(486, 55, 556, 55, "match", "g") + link(486, 171, 556, 171, "differs", "r");
            s += card2(560, 30, 144, 50, "data key", "returned", "g") + card2(560, 146, 144, 50, "Refused", "InvalidCiphertext", "r");
            return s;
        }, "The context is not secret: it shows in CloudTrail, so put no personal data in it", "p"),

        "t24-access": diagram("Three Ways to Say Yes, One Way to Say No", 320, () => {
            let s = card2(16, 108, 130, 52, "Request", "kms:Decrypt", "b") + card2(194, 108, 130, 52, "Any Deny?", "key, IAM, SCP", "p");
            s += arr(150, 134, 190, 134, "b") + card2(194, 206, 130, 46, "Refused", "Deny wins", "r") + link(259, 164, 259, 202, "yes", "r");
            s += card2(396, 30, 190, 50, "Key policy names you", "direct Allow", "g") + card2(396, 108, 190, 52, "Key policy names account", "and IAM allows you", "g") + card2(396, 188, 190, 50, "A grant covers it", "one key, one grantee", "g");
            s += curve("M 328 122 L 362 122 L 362 55 L 392 55", "g") + arr(328, 134, 392, 134, "g") + curve("M 328 146 L 362 146 L 362 213 L 392 213", "g");
            s += mid(345, 114, "no", "g", 10);
            s += card2(624, 108, 80, 52, "Allowed", "any one", "g") + curve("M 590 55 L 664 55 L 664 104", "g") + arr(590, 134, 620, 134, "g") + curve("M 590 213 L 664 213 L 664 164", "g");
            return s;
        }, "No yes from any of the three means no, even for the root user", "p"),

        "t24-cross-account": diagram("Cross-Account Use Needs Both Sides", 290, () => {
            let s = nest(16, 20, 300, 212, "security 444455556666", "s") + nest(404, 20, 300, 212, "kitepost-prod 123456789012", "p");
            s += card2(36, 58, 260, 46, "role claims-review", "calls Decrypt with the key ARN", "b") + card2(36, 156, 260, 56, "IAM policy", "Allow kms:Decrypt on that ARN", "g");
            s += card2(424, 58, 260, 46, "KMS key (customer managed)", "not aws/s3, not aws/ebs", "a") + card2(424, 156, 260, 56, "Key policy", "Allow 444455556666 to Decrypt", "g");
            s += link(300, 81, 420, 81, "request", "b") + arr(166, 152, 166, 108, "g") + arr(554, 152, 554, 108, "g");
            return s + mid(360, 180, "both must", "g", 11) + mid(360, 196, "say yes", "g", 11);
        }, "The key's account says who can; the caller's account says who does", "g"),

        "t24-rotation": diagram("New Data Uses New Material, Old Data Keeps Old", 290, () => {
            let s = nest(16, 20, 688, 112, "one key: same id, ARN, policy and alias", "p");
            [["material 1", "2026", 40, "s"], ["material 2", "2027", 268, "s"], ["material 3", "2028, current", 496, "a"]].forEach(([name, year, x, k]) => {
                s += card2(x, 60, 184, 52, name, year, k);
            });
            s += arr(228, 86, 264, 86, "p") + arr(456, 86, 492, 86, "p");
            [["photo A", "made in 2026", 40, "g"], ["photo B", "made in 2027", 268, "g"], ["photo C", "made in 2028", 496, "g"]].forEach(([name, year, x, k]) => {
                s += card2(x, 180, 184, 46, name, year, "b") + arr(x + 92, 116, x + 92, 176, k);
            });
            return s + note(140, 152, "opens A", "g") + note(368, 152, "opens B", "g") + note(596, 152, "opens C", "g");
        }, "Nothing is re-encrypted; KMS picks the material that made each ciphertext", "a"),

        "t24-states": diagram("Disable Is Reversible, Deletion Is Not", 280, () => {
            let s = state(24, 90, 130, 46, "Enabled", "works", "g") + state(282, 90, 140, 46, "Disabled", "all use fails", "a") + state(540, 90, 160, 46, "PendingDeletion", "7 to 30 days", "r");
            s += link(158, 102, 278, 102, "DisableKey", "a") + link(278, 126, 158, 126, "EnableKey", "g");
            s += link(426, 102, 536, 102, "schedule", "r") + link(536, 126, 426, 126, "cancel", "g");
            s += curve("M 89 86 L 89 42 L 620 42 L 620 86", "r") + mid(354, 34, "ScheduleKeyDeletion", "r", 10);
            s += state(540, 180, 160, 46, "Deleted", "data is lost", "r") + arr(620, 140, 620, 176, "r");
            return s + mid(352, 190, "cancel returns a key to Disabled,", "", 11) + mid(352, 208, "then EnableKey", "", 11);
        }, "Disable first: it gives the same errors as deletion, and you can undo it", "r"),

        "t24-bucket-key": diagram("A Bucket Key Turns Many KMS Calls into Few", 300, () => {
            let s = panel(16, 16, 336, 224, "WITHOUT A BUCKET KEY", "r") + panel(368, 16, 336, 224, "WITH A BUCKET KEY", "g");
            ["photo 1", "photo 2", "photo 3"].forEach((name, i) => {
                const y = 58 + i * 56;
                s += card(32, y, 88, 38, name, "b") + link(124, y + 19, 238, y + 19, "KMS call", "r") + card(242, y, 90, 38, "KMS", "p");
                s += card(586, y, 98, 38, name, "b") + arr(506, 133, 582, y + 19, "g");
            });
            s += card2(384, 108, 118, 50, "bucket key", "short-lived", "g") + card(384, 190, 118, 34, "KMS", "p") + arr(443, 186, 443, 162, "g");
            return s + note(512, 212, "rare call", "g") + mid(184, 228, "one call per object", "r", 10.5);
        }, "Up to 99% lower KMS request cost; the context becomes the bucket ARN", "g"),

        /* ==== 27. VPC Design: Addressing, NAT and IPv6 */
        "t27-address-plan": diagram("Four Networks, Four Ranges, No Overlap", 310, () => {
            let s = card2(24, 76, 200, 50, "kitepost-prod", "10.20.0.0/16", "b");
            s += card2(260, 76, 200, 50, "kitepost-dev", "10.30.0.0/16", "b");
            s += card2(496, 76, 200, 50, "recovery, us-west-2", "10.40.0.0/16", "b");
            s += card2(496, 186, 200, 50, "office", "192.168.0.0/16", "p");
            s += card2(24, 186, 200, 50, "new VPC proposal", "10.20.0.0/16", "r");
            s += arr(124, 182, 124, 130, "r", "5 4") + note(136, 160, "overlaps prod: peering refused", "r");
            s += card2(260, 186, 200, 50, "new VPC: free range", "10.50.0.0/16", "g");
            return s;
        }, "Networks that may ever be connected need ranges that do not overlap", "b"),

        "t27-subnet-map": diagram("Nine Subnets Use Only a Sliver of the /16", 320, () => {
            const x0 = 24, w = 672;
            const at = (n) => x0 + (n * w) / 256;
            let s = note(24, 78, "10.20.0.0/16 = 256 blocks of /24 (third octet 0 to 255)", "");
            s += box(x0, 88, w, 34, "s");
            [[0, "b"], [10, "a"], [20, "p"]].forEach(([n, k]) => { s += box(at(n), 88, at(3) - at(0), 34, k); });
            s += mid(at(140), 110, "free: 247 blocks", "");
            s += txt(at(0), 136, "0", "#94a3b8", 9.6, "start") + txt(at(11.5), 136, "10", "#94a3b8", 9.6, "middle") + txt(at(21.5), 136, "20", "#94a3b8", 9.6, "middle") + txt(at(256), 136, "255", "#94a3b8", 9.6, "end");
            [["public", "b", ["10.20.0.0/24", "10.20.1.0/24", "10.20.2.0/24"], 24], ["private app", "a", ["10.20.10.0/24", "10.20.11.0/24", "10.20.12.0/24"], 252], ["private data", "p", ["10.20.20.0/24", "10.20.21.0/24", "10.20.22.0/24"], 480]].forEach(([name, k, list, x]) => {
                s += nest(x, 148, 216, 112, name, k);
                list.forEach((cidr, i) => { s += card(x + 14, 174 + i * 28, 188, 22, `${cidr}  1${"abc"[i]}`, k, 9.6); });
            });
            return s;
        }, "Each /24 has 251 usable addresses; leave wide gaps for new tiers", "g"),

        "t27-route-tables": diagram("The Route Table Defines the Tier", 300, () => {
            let s = "";
            [["Public subnets", "10.20.0-2.0/24", "0.0.0.0/0", "internet gateway", "b", 24], ["App subnets", "10.20.10-12.0/24", "0.0.0.0/0", "NAT gateway", "a", 252], ["Data subnets", "10.20.20-22.0/24", "no default route", "stays in the VPC", "p", 480]].forEach(([name, range, dest, target, k, x]) => {
                s += nest(x, 70, 216, 170, name, k) + mid(x + 108, 108, range, "");
                s += card(x + 16, 120, 184, 34, "10.20.0.0/16 → local", "s", 10);
                s += card2(x + 16, 168, 184, 52, dest, k === "p" ? target : `→ ${target}`, k === "p" ? "r" : "g");
            });
            return s;
        }, "Same VPC, three route tables: the default route is what differs", "a"),

        "t27-nat-modes": diagram("Zonal: One Gateway per Zone. Regional: One per VPC", 330, () => {
            let s = panel(16, 56, 336, 218, "ZONAL: 3 gateways", "a") + panel(368, 56, 336, 218, "REGIONAL: 1 gateway", "g");
            ["1a", "1b", "1c"].forEach((az, i) => {
                const y = 96 + i * 56;
                s += card2(30, y, 108, 40, `app ${az}`, "own route table", "b");
                s += card2(230, y, 108, 40, `NAT ${az}`, "public subnet", "a");
                s += arr(142, y + 20, 226, y + 20, "a");
                s += card2(382, y, 108, 40, `app ${az}`, "same route", "b");
                s += arr(494, y + 20, 570, 152 + (i - 1) * 12, "g");
            });
            s += card2(574, 126, 116, 52, "Regional NAT", "no public subnet", "g");
            s += mid(632, 204, "expands with", "") + mid(632, 219, "your interfaces", "");
            return s;
        }, "Regional NAT: one route entry for every zone. Private NAT still needs zonal", "g"),

        "t27-nat-ports": diagram("Addresses Set the Ceiling per Destination", 290, () => {
            let s = note(24, 76, "simultaneous connections to one destination", "");
            s += hbars(24, 92, 640, [["1 address", 55000, "r", "55,000"], ["2 (EIP default)", 110000, "a", "110,000"], ["3 addresses", 165000, "g", "165,000"], ["8 (zonal maximum)", 440000, "g", "440,000"], ["demand at peak", 130000, "p", "130,000"]], { max: 480000, labelW: 140, row: 30 });
            return s;
        }, "55,000 per address per destination; a regional NAT allows 32 addresses a zone", "a"),

        "t27-ipv6-paths": diagram("Three Ways Out of a Private Subnet", 320, () => {
            let s = card2(24, 138, 120, 52, "Task", "dual-stack or v6", "b");
            s += card2(262, 68, 150, 48, "NAT gateway", "IPv4 NAT", "a") + card2(496, 68, 200, 48, "IPv4 server", "via internet gateway", "s");
            s += card2(262, 140, 150, 48, "Egress-only GW", "no translation", "g") + card2(496, 140, 200, 48, "IPv6 server", "replies only", "s");
            s += card2(262, 212, 150, 48, "NAT gateway", "NAT64", "p") + card2(496, 212, 200, 48, "IPv4-only server", "name resolved by DNS64", "s");
            s += curve("M 100 134 L 100 92 L 258 92", "a") + note(112, 84, "0.0.0.0/0", "a");
            s += arr(148, 164, 258, 164, "g") + note(166, 156, "::/0", "g");
            s += curve("M 100 194 L 100 236 L 258 236", "p") + note(112, 228, "64:ff9b::/96", "p");
            s += arr(416, 92, 492, 92, "a") + arr(416, 164, 492, 164, "g") + arr(416, 236, 492, 236, "p");
            return s;
        }, "IPv6 needs its own routes; nothing outside can start a connection", "g"),

        "t27-nat-cost": diagram("The Free S3 Endpoint Beats Removing Gateways", 280, () => {
            let s = note(24, 76, "monthly cost, 3,000 GB from three zones, 2,400 GB of it to S3", "");
            s += hbars(24, 92, 640, [["3 NAT gateways", 244.5, "r", "$244.50"], ["1 NAT gateway", 211.5, "a", "$211.50"], ["3 NAT + S3 endpoint", 136.5, "g", "$136.50"], ["1 NAT + S3 endpoint", 71.5, "p", "$71.50"]], { max: 270, labelW: 160, row: 32 });
            return s;
        }, "Take S3 off NAT first; one gateway saves more money but loses a zone's safety", "g"),

        "t27-flow-reply": diagram("ACCEPT Then REJECT Points at the Network ACL", 280, () => {
            let s = lanes([[110, "Portal", "b"], [360, "Data subnet ACL", "a"], [610, "Database", "p"]], 222);
            s += msg(110, 360, 100, "from 49152 to 5432", "g") + msg(360, 610, 130, "inbound rule: ACCEPT", "g");
            s += msg(610, 360, 176, "reply to 49152", "b") + msg(360, 110, 206, "no outbound rule: REJECT", "r", "5 4");
            return s;
        }, "A stateless ACL must allow the reply to the client's temporary port", "r"),

        /* ==== 28. Private Access: VPC Endpoints and PrivateLink */
        "t28-paths": diagram("Two Ways from a Private Subnet to S3", 300, () => {
            let s = nest(16, 12, 516, 226, "VPC 10.20.0.0/16", "p");
            s += nest(30, 40, 196, 184, "private app subnet", "g") + card2(48, 110, 150, 52, "Portal server", "10.20.10.0/24", "b");
            s += nest(246, 40, 140, 82, "public subnet", "s") + card(258, 68, 116, 40, "NAT gateway", "a");
            s += card(402, 68, 118, 40, "Internet GW", "s");
            s += card(300, 162, 190, 44, "Gateway endpoint", "g");
            s += card(580, 108, 120, 52, "Amazon S3", "b");
            s += curve("M 123 108 L 123 88 L 254 88", "a") + arr(378, 88, 398, 88, "a") + curve("M 522 88 L 640 88 L 640 104", "a");
            s += curve("M 123 164 L 123 184 L 296 184", "g") + curve("M 494 184 L 640 184 L 640 164", "g");
            s += mid(580, 76, "$0.045 per GB", "a", 10) + mid(580, 202, "free", "g", 11);
            return s;
        }, "Same bucket, two paths: the endpoint path has no NAT and no per-GB charge", "g"),

        "t28-gateway": diagram("The Longest Prefix Sends S3 Traffic to the Endpoint", 310, () => {
            let s = panel(16, 14, 330, 240, "ROUTE TABLE, PRIVATE SUBNET", "p");
            s += card2(32, 56, 298, 48, "10.20.0.0/16", "target: local", "b");
            s += card2(32, 118, 298, 48, "S3 prefix list (pl-…)", "target: vpce-… (added by AWS)", "g");
            s += card2(32, 180, 298, 48, "0.0.0.0/0", "target: NAT gateway", "a");
            s += card2(476, 56, 224, 48, "to 10.20.20.15", "database in the VPC", "b");
            s += card2(476, 118, 224, 48, "to S3 in us-east-1", "most specific: prefix list", "g");
            s += card2(476, 180, 224, 48, "to S3 in us-west-2", "not in the us-east-1 list", "a");
            s += arr(474, 80, 334, 80, "b") + arr(474, 142, 334, 142, "g") + arr(474, 204, 334, 204, "a");
            return s;
        }, "The endpoint route covers one Region only; everything else still follows 0.0.0.0/0", "g"),

        "t28-interface": diagram("One Interface Endpoint, One Network Card per Zone", 320, () => {
            let s = nest(16, 12, 500, 250, "VPC kitepost-prod 10.20.0.0/16", "p");
            [["us-east-1a", "10.20.10.40", 40], ["us-east-1b", "10.20.11.40", 112], ["us-east-1c", "10.20.12.40", 184]].forEach(([zone, ip, y]) => {
                s += nest(30, y, 472, 64, zone, "g") + card(50, y + 22, 130, 32, "portal server", "b", 11) + card(330, y + 22, 156, 32, `card ${ip}`, "a", 11);
                s += link(184, y + 38, 326, y + 38, "TCP 443", "a");
                s += seg(490, y + 38, 540, y + 38, "g");
            });
            s += seg(540, 78, 540, 222, "g") + arr(540, 150, 584, 150, "g");
            s += card2(588, 124, 112, 52, "Amazon SQS", "AWS service", "b");
            s += mid(575, 250, "PrivateLink", "g", 11);
            return s;
        }, "3 zones × $0.01 × 730 hours = $21.90 a month, before the $0.01 per GB", "a"),

        "t28-dns": diagram("Private DNS Changes the Answer, Not the Code", 300, () => {
            let s = panel(16, 14, 336, 230, "PRIVATE DNS OFF", "r") + panel(368, 14, 336, 230, "PRIVATE DNS ON", "g");
            [[34, "r"], [386, "g"]].forEach(([x, k]) => {
                s += card2(x, 46, 300, 46, "SDK asks for", "sqs.us-east-1.amazonaws.com", "b") + arr(x + 150, 94, x + 150, 118, k);
            });
            s += card2(34, 122, 300, 46, "answer: public address", "of the SQS service", "r") + arr(184, 170, 184, 190, "r") + card(34, 194, 300, 36, "goes by NAT, or nowhere", "r", 11.5);
            s += card2(386, 122, 300, 46, "answer: 10.20.10.40, 10.20.11.40", "from the hidden private zone", "g") + arr(536, 170, 536, 190, "g") + card(386, 194, 300, 36, "goes to the endpoint", "g", 11.5);
            return s;
        }, "Private DNS needs both VPC switches: enableDnsSupport and enableDnsHostnames", "g"),

        "t28-policy": diagram("A Request Passes Several Gates", 290, () => {
            let s = card2(16, 96, 110, 52, "Portal", "GetObject", "b");
            [["Identity policy", "role may?", 158], ["Endpoint policy", "door allows?", 302], ["Bucket policy", "bucket refuses?", 446]].forEach(([a, b, x]) => {
                s += card2(x, 96, 112, 52, a, b, "p");
            });
            s += card2(590, 96, 110, 52, "Photo", "returned", "g");
            s += arr(128, 122, 154, 122, "b") + arr(272, 122, 298, 122, "b") + arr(416, 122, 442, 122, "b") + arr(560, 122, 586, 122, "g");
            s += card(238, 190, 240, 40, "AccessDenied", "r");
            s += curve("M 214 150 L 214 210 L 234 210", "r", "5 4") + arr(358, 150, 358, 186, "r", "5 4") + curve("M 502 150 L 502 210 L 482 210", "r", "5 4");
            s += mid(360, 60, "every gate must let the request through", "", 11);
            return s;
        }, "An endpoint policy can only narrow access; it never grants what IAM did not grant", "p"),

        "t28-cost": diagram("An Interface Endpoint Pays Off Only with Traffic", 320, () => {
            const max = 100;
            let s = note(20, 30, "dollars per month, one service", "");
            s += axis(70, 226, 420, 170, { max, ticks: [25, 50, 75, 100], xLabel: "" });
            s += bars(70, 226, 420, 170, [["NAT 100 GB", 4.5, "a", "4.50"], ["EP 100 GB", 22.9, "g", "22.90"], ["NAT 626 GB", 28.17, "a", "28.17"], ["EP 626 GB", 28.16, "g", "28.16"], ["NAT 2,000", 90, "a", "90.00"], ["EP 2,000", 41.9, "g", "41.90"]], max);
            s += card2(520, 60, 180, 52, "NAT, already running", "$0.045 per GB", "a") + card2(520, 124, 180, 52, "Endpoint, 3 AZs", "$21.90 + $0.01 per GB", "g");
            s += card(520, 188, 180, 36, "equal near 626 GB", "p", 11);
            return s;
        }, "Below about 626 GB a month NAT is cheaper; above it the three-zone endpoint wins", "a"),

        "t28-service": diagram("One Service Shared Through a One-Way Door", 310, () => {
            let s = nest(16, 12, 270, 240, "Oakline VPC 10.20.0.0/16", "s") + nest(434, 12, 270, 240, "Kitepost VPC 10.20.0.0/16", "p");
            s += card2(36, 54, 230, 48, "Oakline's app", "account 999988887777", "b") + card2(36, 176, 230, 52, "Interface endpoint", "private IP in Oakline's VPC", "a");
            s += card2(454, 54, 230, 48, "Tracking servers", "see the NLB's address", "b") + card2(454, 176, 230, 52, "Network Load Balancer", "endpoint service", "g");
            s += arr(151, 106, 151, 172, "a") + arr(569, 172, 569, 106, "g") + arr(270, 202, 450, 202, "a");
            s += mid(360, 190, "PrivateLink", "a", 11) + mid(360, 224, "one way only", "", 10);
            s += card(292, 90, 136, 52, "ranges overlap: OK", "g", 10.5);
            return s;
        }, "The consumer starts every connection; the provider cannot call back", "g"),

        "t28-debug": diagram("Start with the Symptom", 320, () => {
            let s = card(250, 14, 220, 40, "Call through an endpoint fails", "b", 11.5);
            s += card(60, 84, 220, 40, "Timeout: packets lost", "a", 11.5) + card(440, 84, 220, 40, "AccessDenied: policy said no", "r", 11);
            s += curve("M 250 34 L 170 34 L 170 80", "a") + curve("M 470 34 L 550 34 L 550 80", "r");
            [["endpoint SG: 443 in?", "private DNS and VPC DNS on?", "S3: route table attached?"], ["endpoint policy", "bucket or queue policy", "identity policy"]].forEach((list, side) => {
                const x = side ? 440 : 60, k = side ? "r" : "a";
                list.forEach((label, i) => {
                    const y = 148 + i * 42;
                    s += card(x, y, 220, 32, `${i + 1}. ${label}`, "s", 11) + arr(x + 110, y - (i ? 8 : 22), x + 110, y - 2, k);
                });
            });
            return s;
        }, "Timeout means the network; AccessDenied means a policy", "r"),

        "t28-bucket": diagram("Both Conditions Must Be True for the Deny", 310, () => {
            let s = card(20, 16, 200, 36, "who and which path", "s", 11.5) + card(250, 16, 140, 36, "portal role?", "p", 11.5) + card(408, 16, 140, 36, "outside endpoint?", "p", 11.5) + card(566, 16, 134, 36, "result", "s", 11.5);
            [["portal via endpoint", "yes", "no", "not denied", "g"], ["portal via NAT", "yes", "yes", "Deny", "r"], ["Maya in console", "no", "yes", "not denied", "g"]].forEach(([who, a, b, result, k], i) => {
                const y = 72 + i * 58;
                s += card(20, y, 200, 42, who, "b", 11.5) + card(250, y, 140, 42, a, a === "yes" ? "a" : "s") + card(408, y, 140, 42, b, b === "yes" ? "a" : "s") + card(566, y, 134, 42, result, k);
            });
            return s;
        }, "A Deny with two conditions hits only callers that match both", "r"),

        /* ==== 29. Connecting Networks: Peering, Transit Gateway, VPN and Direct Connect */
        "t29-peering": diagram("Peering Never Passes Traffic On", 270, () => {
            let s = card2(30, 110, 150, 60, "Dev", "10.30.0.0/16", "b") + card2(285, 110, 150, 60, "Prod", "10.20.0.0/16", "b") + card2(540, 110, 150, 60, "Reporting", "10.50.0.0/16", "b");
            s += seg(180, 140, 285, 140, "g") + seg(435, 140, 540, 140, "g") + mid(232, 130, "peered", "g") + mid(487, 130, "peered", "g");
            s += curve("M 105 108 L 105 58 L 615 58 L 615 106", "r", "5 4") + mid(360, 48, "dev to reporting through prod: dropped", "r", 11);
            s += mid(360, 196, "needs its own third peering, or a Transit Gateway", "", 10.5);
            return s;
        }, "Being connected to a neighbour does not connect you to the neighbour's neighbours", "r"),

        "t29-attach": diagram("One Interface in Every Zone That Sends Traffic", 320, () => {
            let s = nest(16, 12, 500, 248, "prod VPC 10.20.0.0/16", "p");
            [["us-east-1a", "10.20.255.0/28", 30], ["us-east-1b", "10.20.255.16/28", 192], ["us-east-1c", "no attachment", 354]].forEach(([az, sub, x], i) => {
                s += nest(x, 42, 148, 204, az, "b", "5 4") + card2(x + 12, 74, 124, 48, "App server", `10.20.${10 + i}.0/24`, "b");
                s += i < 2 ? card2(x + 12, 176, 124, 52, "TGW interface", sub, "g") : card2(x + 12, 176, 124, 52, "none", sub, "r");
                s += i < 2 ? arr(x + 74, 124, x + 74, 172, "g") : arr(x + 74, 124, x + 74, 172, "r", "5 4") + note(x + 82, 152, "lost", "r");
            });
            s += card2(590, 176, 114, 52, "Transit", "Gateway", "a");
            s += curve("M 104 230 L 104 254 L 560 254 L 560 214 L 586 214", "g") + seg(266, 230, 266, 254, "g");
            return s;
        }, "A zone without an attachment subnet cannot reach the Transit Gateway at all", "r"),

        "t29-segments": diagram("Dev and Prod Cannot Meet: Neither Table Lists the Other", 310, () => {
            let s = nest(190, 12, 340, 240, "Transit Gateway route tables", "p");
            s += card2(215, 46, 290, 52, "rt-prod", "192.168/16, 10.40/16 (static)", "b") + card2(215, 118, 290, 52, "rt-office", "10.20/16, 10.30/16", "g") + card2(215, 190, 290, 52, "rt-dev", "192.168/16", "b");
            s += card2(14, 46, 120, 52, "Prod VPC", "10.20/16", "b") + card2(14, 190, 120, 52, "Dev VPC", "10.30/16", "b") + card2(586, 118, 120, 52, "Office VPN", "192.168/16", "g");
            s += link(136, 72, 211, 72, "reads", "a") + link(136, 216, 211, 216, "reads", "a") + link(584, 144, 509, 144, "reads", "a");
            return s + mid(74, 140, "no line for", "r") + mid(74, 154, "each other", "r");
        }, "Association picks the table you read; what is not listed there is unreachable", "p"),

        "t29-tunnels": diagram("One VPN Connection Is Two Tunnels in Two Zones", 280, () => {
            let s = card2(20, 100, 150, 60, "Office firewall", "203.0.113.25", "b");
            s += nest(400, 12, 190, 210, "AWS", "s") + nest(414, 42, 162, 76, "zone a", "b", "5 4") + nest(414, 134, 162, 76, "zone b", "b", "5 4");
            s += card2(428, 68, 134, 40, "endpoint 1", "public IP 1", "g") + card2(428, 160, 134, 40, "endpoint 2", "public IP 2", "g");
            s += card2(616, 100, 90, 60, "TGW", "or VGW", "a");
            s += curve("M 172 115 L 290 88 L 424 88", "g") + curve("M 172 145 L 290 180 L 424 180", "g");
            s += mid(320, 78, "IPsec tunnel 1", "g") + mid(320, 198, "IPsec tunnel 2", "g");
            s += arr(566, 88, 612, 115, "s") + arr(566, 180, 612, 146, "s");
            return s + mid(300, 134, "up to 1.25 Gbps each", "", 10.5);
        }, "Configure both tunnels: AWS maintenance can take one down at any time", "g"),

        "t29-dx": diagram("The Virtual Interface Type Chooses What You Reach", 330, () => {
            let s = card2(14, 112, 108, 60, "Office router", "BGP", "b");
            s += card2(172, 112, 108, 60, "DX location", "AWS router", "a");
            s += link(124, 142, 170, 142, "fibre", "a");
            s += card2(378, 22, 128, 52, "DX gateway", "global", "p") + card2(572, 22, 132, 52, "Transit Gateway", "all VPCs", "g");
            s += card2(378, 116, 128, 52, "VGW", "one gateway", "p") + card2(572, 116, 132, 52, "One VPC", "10.20/16", "g");
            s += card2(572, 210, 132, 52, "S3 and others", "public endpoints", "g");
            s += curve("M 226 110 L 226 48 L 374 48", "a") + arr(282, 142, 374, 142, "a") + curve("M 226 174 L 226 236 L 568 236", "a");
            s += arr(508, 48, 568, 48, "a") + arr(508, 142, 568, 142, "a");
            return s + mid(302, 40, "transit VIF", "a") + mid(328, 132, "private VIF", "a") + mid(400, 228, "public VIF", "a");
        }, "Transit VIF for Transit Gateways, private VIF for VPCs, public VIF for public endpoints", "a"),

        "t29-resiliency": diagram("Count the Locations, Not Only the Cables", 300, () => {
            const loc = (x, y, w, h, name, n) => {
                let out = nest(x, y, w, h, name, "p");
                for (let i = 0; i < n; i++) out += card(x + 10, y + 30 + i * 34, w - 20, 28, `device ${i + 1}`, "b", 10);
                return out;
            };
            let s = panel(14, 12, 220, 226, "DEV AND TEST", "s") + loc(64, 66, 120, 104, "location A", 2);
            s += mid(124, 200, "survives a device", "a") + mid(124, 218, "not a location", "r");
            s += panel(250, 12, 220, 226, "HIGH: 99.9%", "b") + loc(262, 66, 94, 70, "loc. A", 1) + loc(366, 66, 94, 70, "loc. B", 1);
            s += mid(360, 200, "survives a location", "g") + mid(360, 218, "one link left in it", "a");
            s += panel(486, 12, 220, 226, "MAXIMUM: 99.99%", "g") + loc(498, 66, 94, 104, "loc. A", 2) + loc(602, 66, 94, 104, "loc. B", 2);
            return s + mid(596, 200, "survives a location", "g") + mid(596, 218, "and a device", "g");
        }, "SLA figures apply only when every condition of the Direct Connect SLA is met", "g"),

        "t29-priority": diagram("Equal Prefix on a Transit Gateway: Static First", 320, () => {
            let s = mid(360, 26, "most specific prefix always wins first; ties are broken in this order", "", 10.5);
            [["1  static route", "typed by hand", "a"], ["2  VPC", "propagated CIDR", "b"], ["3  Direct Connect gateway", "BGP", "g"], ["4  Site-to-Site VPN", "BGP: the backup", "s"]].forEach(([name, sub, k], i) => {
                s += card2(190 + i * 0, 40 + i * 56, 340, 44, name, sub, k);
                if (i < 3) s += arr(360, 85 + i * 56, 360, 94 + i * 56, "s");
            });
            s += note(546, 62, "a static VPN route", "r") + note(546, 76, "beats Direct Connect", "r");
            return s + note(546, 176, "preferred link", "g") + note(546, 232, "shown only when", "") + note(546, 246, "DX withdraws", "");
        }, "Back up Direct Connect with a BGP VPN, never with a static route", "r"),

        "t29-choose": diagram("Pick the Smallest Connection That Meets the Need", 330, () => {
            let s = card(264, 14, 192, 34, "What must connect?", "p");
            const xs = [14, 154, 294, 434, 574];
            [["one service", "PrivateLink", "g"], ["2-3 VPCs", "Peering", "g"], ["many, or segments", "Transit Gateway", "g"], ["a laptop", "Client VPN", "g"], ["a building", "see below", "a"]].forEach(([need, pick, k], i) => {
                s += curve(`M 360 50 L 360 70 L ${xs[i] + 66} 70 L ${xs[i] + 66} 94`, "s");
                s += card2(xs[i], 98, 132, 54, pick, need, k);
            });
            s += card2(410, 202, 140, 54, "Site-to-Site VPN", "soon, moderate", "g") + card2(566, 202, 140, 54, "Direct Connect", "steady, heavy", "g");
            s += curve("M 640 154 L 640 180 L 480 180 L 480 198", "a") + curve("M 640 154 L 640 198", "a");
            return s + note(30, 232, "Direct Connect needs a backup:", "") + note(30, 248, "a second DX or a VPN", "");
        }, "If one service is all you need, do not join the whole networks", "g"),

        /* ==== 30. Load Balancers in Depth */
        "t30-nodes-zones": diagram("Uneven Zones Hurt Only With Cross-Zone Off", 320, () => {
            let s = "";
            [["Cross-zone on", 14, "g", "10%", "10%"], ["Cross-zone off", 366, "r", "25%", "6.25%"]].forEach(([title, x, k, a, b]) => {
                s += panel(x, 10, 340, 250, title, k);
                s += card(x + 40, 44, 110, 34, "Node in AZ a", "p") + card(x + 190, 44, 110, 34, "Node in AZ b", "p");
                s += mid(x + 95, 96, "gets 50%", "") + mid(x + 245, 96, "gets 50%", "");
                s += nest(x + 14, 108, 126, 142, "AZ a: 2", k === "r" ? "r" : "b", "5 4") + nest(x + 154, 108, 172, 142, "AZ b: 8", "b", "5 4");
                for (let i = 0; i < 2; i++) s += card(x + 24, 136 + i * 46, 106, 38, a + " each", k);
                for (let i = 0; i < 8; i++) s += card(x + 164 + (i % 2) * 80, 136 + Math.floor(i / 2) * 27, 72, 22, b, k === "r" ? "b" : "g", 9.6);
            });
            return s;
        }, "With cross-zone off, keep the same number of targets in every enabled zone", "a"),

        "t30-rules": diagram("Rules Are Checked by Priority and the First Match Wins", 320, () => {
            let s = card2(14, 100, 178, 56, "GET /api/shipments", "old.kitepost.example", "b") + arr(196, 128, 236, 62, "a");
            const rows = [["10: path /api/*", "match: forward portal-api", "g", 40], ["20: host old.kitepost…", "never checked", "s", 102],
                ["30: path /healthz", "never checked", "s", 164], ["default rule", "forward portal-web", "s", 226]];
            rows.forEach(([name, result, k, y], i) => {
                s += card(240, y, 190, 40, name, k === "g" ? "g" : "s") + card(500, y, 204, 40, result, k);
                s += arr(434, y + 20, 496, y + 20, k === "g" ? "g" : "s", k === "g" ? "" : "5 4");
                if (i < 3) s += arr(335, y + 42, 335, y + 58, "s", "5 4");
            });
            return s + note(14, 190, "lowest number first", "s") + note(14, 208, "stop at the first match", "s");
        }, "Give the most specific rules the lowest numbers, or a broad rule swallows them", "p"),

        "t30-health-timing": diagram("Detection Takes a Minute, Recovery Takes Longer", 270, () => {
            let s = note(14, 30, "ALB defaults: check every 30 s, 2 failures out, 5 successes back", "") ;
            s += hbars(20, 60, 640, [["mark unhealthy", 60, "r", "about 60 s (2 x 30)"], ["mark healthy", 150, "g", "about 150 s (5 x 30)"],
                ["drain on removal", 300, "a", "up to 300 s"]], { max: 390, labelW: 130, row: 44 });
            return s + note(20, 208, "New target: one passing check is enough", "g");
        }, "A broken target still gets requests for about a minute, so clients need retries", "a"),

        "t30-keepalive": diagram("A 502 Is Often a Keepalive Race", 320, () => {
            let s = lanes([[140, "Client"], [360, "ALB (idle 60 s)", "p"], [590, "Node (idle 5 s)", "a"]], 262);
            s += msg(140, 360, 74, "request 1", "b") + msg(360, 590, 96, "forward", "b") + msg(590, 360, 122, "200", "g");
            s += solid(530, 140, 120, 26, "idle 5 s: close", "r");
            s += msg(140, 360, 190, "request 2", "b") + msg(360, 590, 212, "same connection", "r") + msg(360, 140, 248, "502 Bad Gateway", "r");
            return s + note(152, 154, "fix: keepalive above 60 s", "g");
        }, "The target's keepalive must be longer than the load balancer's idle timeout", "r"),

        "t30-nlb-alb": diagram("An NLB in Front Gives an ALB Fixed Addresses", 290, () => {
            let s = card2(14, 100, 140, 56, "Oakline firewall", "allows 2 addresses", "s");
            s += nest(196, 16, 508, 214, "VPC kitepost-prod", "p");
            s += card2(214, 58, 128, 52, "NLB node 1a", "fixed address 1", "a") + card2(214, 148, 128, 52, "NLB node 1b", "fixed address 2", "a");
            s += arr(156, 118, 210, 84, "a") + arr(156, 138, 210, 174, "a");
            s += card2(400, 100, 122, 58, "portal-alb", "HTTP rules, TLS", "p");
            s += arr(344, 84, 396, 114, "a") + arr(344, 174, 396, 144, "a") + mid(372, 133, "TCP 443", "a", 9.4);
            s += card(570, 58, 118, 36, "portal 1a", "b") + card(570, 111, 118, 36, "portal 1b", "b") + card(570, 164, 118, 36, "portal 1c", "b");
            s += arr(524, 115, 566, 76, "b") + arr(524, 129, 566, 129, "b") + arr(524, 144, 566, 182, "b");
            return s + mid(546, 216, "HTTP :3000", "b", 9.6);
        }, "Use the alb target type when you need both fixed addresses and path routing", "g"),

        "t30-gwlb": diagram("A Gateway Load Balancer Inserts Appliances Into the Path", 310, () => {
            let s = nest(14, 16, 330, 230, "Application VPC", "p") + nest(376, 16, 330, 230, "Appliance VPC", "s");
            s += card2(32, 54, 130, 48, "Internet", "gateway", "s") + card2(32, 172, 130, 48, "Application", "server", "b");
            s += card2(196, 108, 130, 56, "GWLB endpoint", "route table target", "a");
            s += card2(394, 108, 110, 56, "GWLB", "picks by flow", "p");
            s += card(562, 62, 126, 40, "Firewall 1", "g") + card(562, 170, 126, 40, "Firewall 2", "g");
            s += curve("M 164 78 L 261 78 L 261 104", "a") + curve("M 261 168 L 261 196 L 166 196", "a");
            s += arr(328, 136, 390, 136, "a") + arr(506, 128, 558, 86, "a") + arr(506, 148, 558, 188, "g", "5 4");
            return s + mid(620, 138, "GENEVE 6081", "a", 9.6) + mid(212, 66, "1 in", "a", 9.6) + mid(212, 214, "3 to app", "a", 9.6) + mid(358, 124, "2", "a", 9.6);
        }, "Every packet of one flow goes to the same appliance, in both directions", "p"),

        "t30-errors": diagram("The Code Tells You Where to Look", 300, () => {
            let s = card2(14, 100, 110, 50, "Client", "gets 5xx", "b") + card2(230, 100, 120, 50, "Load balancer", "HTTPCode_ELB", "p");
            s += arr(228, 125, 128, 125, "r");
            [["502", "connection broke or bad reply", "check keepalive, port, TLS", 26, "r"], ["503", "no target to use", "check registration", 102, "a"],
                ["504", "no answer in time", "check 10 s connect, idle timeout", 178, "a"]].forEach(([code, why, check, y, k]) => {
                s += card(410, y, 46, 54, code, k) + card2(466, y, 240, 54, why, check, k) + arr(352, 125, 406, y + 27, k);
            });
            return s + note(14, 186, "Errors from your own code are", "s") + note(14, 204, "counted as HTTPCode_Target", "s");
        }, "Separate load balancer errors from target errors before changing anything", "r"),

        "t30-lcu": diagram("Only the Largest of the Four Dimensions Is Billed", 260, () => {
            let s = note(14, 28, "portal-alb, busiest hour, LCUs needed", "");
            s += hbars(20, 52, 620, [["new connections", 0.2, "s", "0.2"], ["active connections", 0.2, "s", "0.2"],
                ["processed bytes", 2, "a", "2.0: billed"], ["rule evaluations", 0.25, "s", "0.25"]], { max: 2.4, labelW: 140, row: 34 });
            return s + note(20, 202, "2 x $0.008 x 730 h = $11.68 a month, plus $16.43 for the hours", "a");
        }, "To cut the LCU charge, reduce the dimension that is largest, here the bytes", "g"),

        /* ==== 31. Route 53 in Depth */
        "t31-delegation": diagram("Each Level Only Says Who to Ask Next", 320, () => {
            let s = card2(20, 128, 118, 52, "Resolver", "asks in steps", "b");
            s += card2(250, 34, 200, 48, "Root servers", "who runs .example?", "s");
            s += card2(250, 92, 200, 48, ".example servers", "who runs kitepost.example?", "s");
            s += card2(250, 150, 200, 52, "kitepost.example zone", "account 123456789012", "p");
            s += card2(496, 206, 206, 52, "dev.kitepost.example", "account 111122223333", "g");
            s += link(142, 140, 246, 58, "1", "b") + link(142, 150, 246, 116, "2", "b") + link(142, 162, 246, 176, "3", "b");
            s += curve("M 450 180 L 598 180 L 598 202", "a") + note(462, 172, "NS record: go there", "a", "start", 10);
            s += note(462, 60, "each answer is cached", "") + note(462, 118, "for its own TTL", "");
            return s + note(250, 236, "4 name servers per zone", "p", "start", 10.5);
        }, "Delete the NS record when you delete the child zone, or someone else may claim it", "r"),

        "t31-policies": diagram("Ask What the Answer Should Depend On", 330, () => {
            let s = card(270, 22, 180, 38, "The answer depends on?", "s");
            const cols = [[20, "share of traffic", ["Weighted", "95 / 5 canary"], "a"],
                [160, "health only", ["Failover", "primary, standby"], "g"],
                [300, "speed", ["Latency", "fastest Region"], "b"],
                [440, "caller's place", ["Geolocation", "Geoproximity"], "p"],
                [580, "address or zone", ["IP-based", "AZ-affinity"], "p"]];
            s += seg(80, 90, 640, 90, "s") + seg(360, 60, 360, 90, "s");
            cols.forEach(([x, question, names, k], i) => {
                s += arr(x + 60, 90, x + 60, 112, "s") + pill(x, 116, 120, 30, question, "s", 10);
                s += arr(x + 60, 148, x + 60, 166, k);
                if (i < 3) s += card2(x, 170, 120, 52, names[0], names[1], k);
                else s += card(x, 170, 120, 30, names[0], k) + card(x, 208, 120, 30, names[1], k);
            });
            return s + note(20, 260, "Several values, no rule: Simple (no checks) or Multivalue (up to 8 healthy)", "", "start", 11);
        }, "Weighted splits, failover protects, latency is for speed, geolocation is for rules", "g"),

        "t31-geo": diagram("The Smallest Matching Place Wins", 320, () => {
            let s = note(20, 36, "Query from", "") + note(470, 36, "Record that answers", "");
            const rows = [["Ohio, USA", "US state: Ohio", "g", "g"], ["Texas, USA", "Country: United States", "b", "b"],
                ["Canada", "Continent: North America", "p", "p"], ["unmapped address", "Default", "a", "a"]];
            rows.forEach(([from, record, k], i) => {
                const y = 46 + i * 52;
                s += card(20, y, 150, 36, from, "s") + arr(174, y + 18, 462, y + 18, k) + card(466, y, 234, 36, record, k);
            });
            s += note(196, 58, "beats country and continent", "g", "start", 10);
            s += note(196, 110, "no Texas record: next size up", "b", "start", 10);
            s += note(196, 162, "no Canada record: next size up", "p", "start", 10);
            return s + note(196, 214, "nothing matches: use Default", "a", "start", 10);
        }, "Without a default record, unmatched callers get no answer at all", "r"),

        "t31-health": diagram("More Than 18% of Checkers Is Enough", 300, () => {
            let s = "";
            [[20, 3, "3 of 16 say healthy", "18.75% is more than 18%", "Healthy", "g"],
                [368, 2, "2 of 16 say healthy", "12.5% is not more than 18%", "Unhealthy", "r"]].forEach(([x, good, title, rule, verdict, k]) => {
                s += panel(x, 16, 332, 222, title, k);
                for (let i = 0; i < 16; i++) {
                    const cx = x + 22 + (i % 8) * 37, cy = 58 + Math.floor(i / 8) * 42;
                    s += box(cx, cy, 30, 30, i < good ? "g" : "r") + mid(cx + 15, cy + 19, i < good ? "ok" : "no", "w", 10);
                }
                s += mid(x + 166, 166, rule, "", 11) + card(x + 96, 182, 140, 38, verdict, k);
            });
            return s;
        }, "A few isolated checkers cannot take a working endpoint out of service", "g"),

        "t31-failover-time": diagram("Failover Time Is Detection Plus Cache", 310, () => {
            let s = note(20, 34, "30 s checks, 3 failures, TTL 60 s", "");
            const scale = 3.8, x0 = 90;
            const bar = (y, detect, label) => {
                let part = card(x0, y, detect * scale, 34, `detect ${detect} s`, "r") + card(x0 + detect * scale, y, 60 * scale, 34, "cache 60 s", "a");
                part += note(x0 + (detect + 60) * scale + 10, y + 22, label, "g", "start", 12);
                return part;
            };
            s += note(20, 66, "default", "") + bar(44, 90, "150 s");
            s += note(20, 140, "fast", "") + note(20, 110, "10 s checks, 3 failures, TTL 60 s", "") + bar(118, 30, "90 s");
            s += arr(x0, 194, x0 + 160 * scale, 194, "s");
            [0, 30, 60, 90, 120, 150].forEach((t) => {
                s += seg(x0 + t * scale, 190, x0 + t * scale, 198, "s") + mid(x0 + t * scale, 214, `${t} s`, "", 10);
            });
            return s + note(20, 244, "Tracking may be down 900 s (RTO 15 minutes): both fit", "g", "start", 11);
        }, "A model, not a promise: caches that ignore the TTL and open connections add time", "a"),

        "t31-hybrid": diagram("Endpoints Are the Doors Between Office and VPC DNS", 330, () => {
            let s = nest(14, 14, 190, 258, "Office 192.168.0.0/16", "s") + nest(248, 14, 458, 258, "VPC kitepost-prod 10.20.0.0/16", "p");
            s += card2(34, 120, 150, 56, "Office DNS", "forwards names", "b");
            s += card2(266, 62, 140, 52, "Inbound endpoint", "2 IPs, port 53", "g");
            s += card2(266, 196, 140, 52, "Outbound endpoint", "rule: corp names", "a");
            s += card2(468, 126, 98, 56, "Resolver", "10.20.0.2", "p");
            s += card2(596, 62, 98, 52, "Private zone", "db record", "g");
            s += card2(596, 196, 98, 52, "Portal", "EC2", "b");
            s += curve("M 108 116 L 108 88 L 262 88", "g") + note(28, 70, "db.kitepost.example?", "g", "start", 10.5);
            s += curve("M 410 88 L 490 88 L 490 122", "g") + curve("M 540 126 L 540 88 L 592 88", "g");
            s += curve("M 592 222 L 530 222 L 530 186", "a") + curve("M 490 186 L 490 222 L 410 222", "a");
            s += curve("M 262 222 L 108 222 L 108 180", "a") + note(28, 250, "corp.kitepost.example?", "a", "start", 10.5);
            return s;
        }, "Green: the office asks about AWS. Amber: the VPC asks about the office", "p"),

        "t31-dnssec": diagram("The Parent Vouches for the Child's Key", 310, () => {
            let s = nest(14, 16, 204, 232, ".example (parent)", "s") + nest(244, 16, 462, 232, "kitepost.example (your zone)", "p");
            s += card2(34, 104, 164, 56, "DS record", "fingerprint of the KSK", "a");
            s += card2(264, 104, 130, 56, "KSK", "your KMS key", "g");
            s += card2(424, 104, 120, 56, "ZSK", "Route 53 keeps it", "b");
            s += card2(572, 104, 118, 56, "Records", "A, AAAA, ...", "b");
            s += arr(202, 132, 260, 132, "a") + arr(398, 132, 420, 132, "g") + arr(548, 132, 568, 132, "b");
            s += mid(231, 94, "matches", "a", 10) + mid(409, 94, "signs", "g", 10) + mid(558, 94, "signs", "b", 10);
            s += note(34, 190, "add it last", "a", "start", 10.5) + note(34, 206, "remove it first", "r", "start", 10.5);
            return s + note(264, 190, "ECC_NIST_P256, created in us-east-1", "g", "start", 10.5);
        }, "A DS record without working signatures makes the whole domain fail to resolve", "r"),

        "t31-planes": diagram("An us-east-1 Outage Stops Edits, Not Answers", 320, () => {
            let s = panel(16, 16, 250, 236, "CONTROL PLANE", "r") + panel(296, 16, 408, 236, "DATA PLANE", "g");
            s += card2(36, 58, 210, 54, "Record changes", "API in us-east-1: down", "r");
            s += card2(36, 134, 210, 54, "Accelerated recovery", "us-west-2 copy, ~60 min", "a");
            s += note(36, 214, "optional, turn on before", "", "start", 10.5);
            s += card2(316, 58, 170, 54, "Health checkers", "worldwide", "g");
            s += card2(514, 58, 172, 54, "Name servers", "200+ locations", "g");
            s += card2(316, 156, 170, 54, "Routing control", "5-Region cluster", "g");
            s += card2(514, 156, 172, 54, "Resolvers", "your users", "b");
            s += arr(490, 85, 510, 85, "g") + arr(600, 116, 600, 152, "g") + curve("M 486 183 L 500 183 L 500 104 L 510 104", "g");
            return s;
        }, "Build failover from health checks and switches, never from edits made during the outage", "g"),

        /* ==== 32. CloudFront in Depth */
        "t32-layers": diagram("Three Caches Stand Between a Viewer and the Origin", 290, () => {
            let s = card2(16, 96, 92, 52, "Viewer", "Ohio", "b");
            s += card2(148, 96, 116, 52, "Edge location", "750+ worldwide", "a");
            s += card2(304, 96, 116, 52, "Regional cache", "larger, longer", "a");
            s += card2(460, 96, 110, 52, "Origin Shield", "optional", "s");
            s += card2(610, 96, 94, 52, "S3 bucket", "origin", "g");
            s += arr(110, 122, 144, 122, "a") + arr(266, 122, 300, 122, "a") + arr(422, 122, 456, 122, "a") + arr(572, 122, 606, 122, "a");
            s += mid(127, 84, "GET", "a") + mid(283, 84, "miss", "a") + mid(439, 84, "miss", "a") + mid(589, 84, "miss", "a");
            s += curve("M 206 94 L 206 52 L 62 52 L 62 92", "g") + mid(134, 40, "hit: answered here", "g");
            s += curve("M 206 150 L 206 200 L 657 200 L 657 152", "p", "5 4");
            return s + mid(430, 190, "POST, PUT, DELETE and dynamic requests skip the regional cache", "p");
        }, "Each layer that hits saves a trip to everything behind it", "g"),

        "t32-origins": diagram("Lock Every Origin So Only CloudFront Gets In", 330, () => {
            let s = card2(16, 118, 110, 56, "CloudFront", "distribution", "a");
            s += card2(360, 34, 160, 50, "S3 bucket", "private", "g") + note(534, 56, "bucket policy names", "") + note(534, 72, "your distribution", "");
            s += nest(344, 98, 360, 78, "VPC kitepost-prod, private subnet", "p") + card2(360, 126, 160, 40, "internal ALB", "", "g") + note(534, 150, "no public address", "");
            s += nest(344, 190, 360, 80, "public subnet", "s") + card2(360, 218, 160, 40, "portal-alb", "", "b") + note(534, 236, "prefix list only +", "") + note(534, 252, "secret header", "");
            s += curve("M 72 116 L 72 58 L 356 58", "g") + mid(228, 48, "OAC: signed request", "g");
            s += arr(130, 146, 356, 146, "g") + mid(236, 136, "VPC origin", "g");
            s += curve("M 72 176 L 72 238 L 356 238", "b") + mid(228, 228, "HTTPS over the internet", "b");
            return s;
        }, "If viewers can reach the origin directly, every CloudFront rule can be skipped", "r"),

        "t32-behaviours": diagram("The First Matching Pattern Takes the Request", 320, () => {
            let s = note(16, 26, "checked from top to bottom", "");
            const rows = [["1  /api/*", "portal-alb, no caching", "b"], ["2  /private/*", "signed URLs only", "p"], ["3  *.js", "web, cache 1 year", "g"], ["4  * (default)", "web, cache briefly", "s"]];
            rows.forEach(([pattern, use, k], i) => {
                const y = 40 + i * 54;
                s += card(250, y, 140, 40, pattern, k) + arr(394, y + 20, 440, y + 20, k) + card(444, y, 190, 40, use, k);
            });
            s += card(16, 94, 150, 40, "/private/map.js", "a") + arr(168, 114, 246, 114, "a");
            s += card(16, 202, 150, 40, "/APP.JS", "a") + arr(168, 222, 246, 222, "a");
            s += mid(91, 154, "stops at 2, never sees *.js", "a", 9.6) + mid(91, 260, "case differs: default", "a", 9.6);
            return s;
        }, "Order is a security rule: strict paths above broad ones", "p"),

        "t32-policies": diagram("The Key Names the Copy; Other Values Only Inform", 300, () => {
            let s = panel(16, 14, 220, 220, "VIEWER SENDS", "b") + panel(252, 14, 220, 220, "CACHE KEY", "g") + panel(488, 14, 216, 220, "ORIGIN RECEIVES", "p");
            s += card(36, 56, 180, 36, "path /parcels/KP-7F3K9Q", "b", 10.4) + card(36, 104, 180, 36, "country header: US", "b", 10.4) + card(36, 152, 180, 36, "User-Agent: iPhone", "s", 10.4);
            s += card(272, 56, 180, 36, "path", "g") + mid(362, 120, "not in the key", "") + mid(362, 168, "not in the key", "");
            s += card(508, 56, 176, 36, "path", "g") + card(508, 104, 176, 36, "country", "p") + mid(596, 168, "viewer's value dropped", "r");
            s += arr(218, 74, 268, 74, "g") + arr(454, 74, 504, 74, "g") + curve("M 218 122 L 244 122 L 244 140 L 480 140 L 480 122 L 504 122", "p");
            return s + note(266, 218, "set by the cache policy", "") + note(502, 218, "origin request policy: extra", "");
        }, "Every extra value in the key splits one copy into many", "r"),

        "t32-ttl": diagram("The Policy Clamps What the Origin Asks For", 290, () => {
            let s = note(16, 26, "cache policy: minimum 60 s, maximum 600 s", "");
            s += mid(160, 56, "origin sends", "w", 10.4) + mid(500, 56, "edge keeps it for", "w", 10.4);
            [["max-age=10", "60 s (raised)", "r", 68], ["max-age=300", "300 s (as asked)", "g", 118], ["max-age=3600", "600 s (capped)", "a", 168]].forEach(([ask, got, k, y]) => {
                s += card(80, y, 160, 36, ask, "b") + arr(244, y + 18, 396, y + 18, k) + card(400, y, 200, 36, got, k);
            });
            return s + mid(320, 226, "no-store with minimum 60: still cached 60 s", "r");
        }, "A minimum above 0 overrides private and no-store", "r"),

        "t32-signed": diagram("The Application Signs, the Edge Verifies", 310, () => {
            let s = lanes([[90, "Browser"], [300, "portal-alb", "p"], [500, "Edge", "a"], [650, "Photo bucket", "g"]], 250);
            s += msg(90, 300, 76, "may I see the photo?", "b") + msg(300, 90, 108, "signed URL, 5 minutes", "p");
            s += msg(90, 500, 144, "GET with signature", "a");
            s += solid(430, 156, 140, 30, "check with public key", "a");
            s += msg(500, 650, 204, "OAC read", "g") + msg(500, 90, 236, "photo", "g");
            return s;
        }, "The bucket stays private; the private key never leaves your application", "g"),

        "t32-edge": diagram("Four Places for Code, Two Kinds of Function", 300, () => {
            let s = card2(16, 100, 110, 52, "Viewer", "", "b") + card2(306, 100, 110, 52, "Edge cache", "", "a") + card2(594, 100, 110, 52, "Origin", "", "g");
            s += arr(130, 114, 302, 114, "a") + arr(302, 140, 130, 140, "s") + arr(420, 114, 590, 114, "a") + arr(590, 140, 420, 140, "s");
            s += card(148, 42, 140, 34, "viewer request", "p") + card(148, 176, 140, 34, "viewer response", "p");
            s += card(436, 42, 140, 34, "origin request", "b") + card(436, 176, 140, 34, "origin response", "b");
            s += seg(218, 78, 218, 110, "p", "5 4") + seg(218, 144, 218, 172, "p", "5 4") + seg(506, 78, 506, 110, "b", "5 4") + seg(506, 144, 506, 172, "b", "5 4");
            s += mid(218, 232, "Functions or Lambda@Edge", "p") + mid(506, 232, "Lambda@Edge only, on a miss", "b");
            return s;
        }, "Viewer events run on every request; origin events only when the cache misses", "p"),

        "t32-errors": diagram("The Status Code Says Which Side of the Edge Broke", 320, () => {
            let s = card2(16, 30, 120, 48, "Viewer", "", "b") + card2(300, 30, 120, 48, "CloudFront", "", "a") + card2(584, 30, 120, 48, "Origin", "", "g");
            s += arr(140, 54, 296, 54, "a") + arr(424, 54, 580, 54, "a");
            [["403", "refused", "policy, WAF, country,", "signature, wrong path", 16, "r"], ["502", "bad talk", "certificate, port,", "DNS, bad function reply", 190, "r"], ["503", "no capacity", "origin or edge full,", "function throttled", 364, "a"], ["504", "no answer", "blocked, unreachable,", "slower than 30 s", 538, "a"]].forEach(([code, word, a, b, x, k]) => {
                s += box(x, 112, 166, 120, k) + mid(x + 83, 142, code, "w", 18) + mid(x + 83, 164, word, k) + mid(x + 83, 192, a, "", 9.6) + mid(x + 83, 210, b, "", 9.6);
            });
            return s + mid(360, 252, "error responses are cached for 10 s by default", "p");
        }, "Read the code first, then look at that side's logs", "b"),

        /* ==== 33. Protecting the Edge: WAF, Shield and Global Accelerator */
        "t33-threats": diagram("Each Kind of Attack Has Its Own Layer of Defence", 312, () => {
            let s = card2(16, 46, 176, 42, "Packet flood", "3 million UDP/s", "r");
            s += card2(16, 106, 176, 42, "Request flood", "40 lookups/s", "r") + card2(16, 156, 176, 42, "Injection", "' OR 1=1 --", "r") + card2(16, 206, 176, 42, "Bots", "password guessing", "r");
            s += card2(300, 46, 150, 42, "Shield", "layers 3 and 4", "p");
            s += card2(300, 106, 150, 142, "AWS WAF", "layer 7: each request", "p");
            s += card2(560, 106, 144, 142, "Kitepost", "CloudFront, ALB", "g");
            s += link(194, 67, 296, 67, "dropped", "r") + arr(194, 127, 296, 127, "r") + arr(194, 177, 296, 177, "r") + arr(194, 227, 296, 227, "r");
            s += link(452, 177, 556, 177, "what passes", "g");
            return s;
        }, "Shield handles floods of packets; only WAF reads what a request says", "p"),

        "t33-evaluation": diagram("The First Allow or Block Wins", 300, () => {
            let s = card2(12, 70, 96, 52, "Request", "from the web", "b");
            s += card2(142, 70, 122, 52, "Priority 0", "office: Allow", "p");
            s += card2(298, 70, 122, 52, "Priority 10", "trial: Count", "p");
            s += card2(454, 70, 122, 52, "Priority 20", "rate: Block", "p");
            s += card2(610, 70, 98, 52, "Default", "Allow", "s");
            s += arr(110, 96, 138, 96, "b") + arr(266, 96, 294, 96, "b") + arr(422, 96, 450, 96, "b") + arr(578, 96, 606, 96, "b");
            s += arr(203, 124, 203, 176, "g") + card2(142, 180, 122, 48, "Allowed", "stops here", "g");
            s += arr(359, 124, 359, 176, "a", "5 4") + card2(298, 180, 122, 48, "Counted", "goes on", "a");
            s += arr(515, 124, 515, 176, "r") + card2(454, 180, 122, 48, "403", "stops here", "r");
            s += arr(659, 124, 659, 176, "g") + card2(610, 180, 98, 48, "Allowed", "no match", "g");
            s += mid(236, 154, "match", "g", 10) + mid(390, 154, "match", "a", 10) + mid(546, 154, "match", "r", 10) + mid(360, 48, "rules run from the lowest priority number", "");
            return s;
        }, "An Allow rule skips every later rule, the rate limit included", "a"),

        "t33-rate": diagram("A Limit Counts the Last 60 Seconds, per Address", 290, () => {
            let s = note(20, 44, "lookups in one 60-second window, limit 300", "");
            s += hbars(20, 60, 520, [["person", 6, "g", "6 passes"], ["depot office", 120, "g", "120 passes"], ["the limit", 300, "a", "300 = 5 per second"], ["scraper", 2400, "r", "2,400 limited"]], { max: 2400, labelW: 100, row: 38 });
            s += note(20, 222, "scraper: 40 per second x 60 s = 2,400, eight times the limit", "r");
            return s;
        }, "Set the limit above your busiest honest caller and far below an abuser", "a"),

        "t33-oversize": diagram("Attack Text Beyond the Inspection Limit Is Not Seen", 280, () => {
            let s = note(40, 50, "a 40 KB request body through CloudFront, default limit 16 KB", "");
            s += box(40, 72, 256, 54, "b") + mid(168, 96, "inspected by WAF", "b") + mid(168, 114, "first 16 KB", "", 10);
            s += box(296, 72, 384, 54, "s") + mid(420, 96, "not inspected", "") + mid(420, 114, "the other 24 KB", "", 10);
            s += pill(540, 84, 116, 30, "bad payload", "r", 10.5);
            s += txt(40, 144, "0", "#8b96a8", 10, "start") + txt(296, 144, "16 KB", "#8b96a8", 10, "middle") + txt(680, 144, "40 KB", "#8b96a8", 10, "end");
            s += arr(360, 152, 360, 176, "a") + card2(196, 180, 328, 42, "Your code", "receives all 40 KB, payload too", "a");
            return s;
        }, "Block bodies over your expected size, or check the whole body in your code", "r"),

        "t33-shield": diagram("Standard Is Automatic; Advanced Is Bought and Aimed", 312, () => {
            let s = panel(16, 40, 330, 214, "SHIELD STANDARD", "b") + panel(374, 40, 330, 214, "SHIELD ADVANCED", "p");
            [["$0 a month", "b"], ["on for every account", "b"], ["common layer 3 and 4 floods", "b"], ["nothing to set up", "b"]].forEach(([t, k], i) => { s += card(34, 70 + i * 44, 294, 34, t, k, 11); });
            [["$3,000 a month, 1-year term", "a"], ["you add each resource", "a"], ["reports, health-based detection", "p"], ["response team, cost credits", "p"]].forEach(([t, k], i) => { s += card(392, 70 + i * 44, 294, 34, t, k, 11); });
            return s;
        }, "Subscribing alone protects nothing extra: resources must be added", "p"),

        "t33-design": diagram("One Public Door, Private Everything Else", 318, () => {
            let s = card2(16, 82, 92, 46, "Users", "and bots", "b");
            s += nest(126, 30, 166, 224, "AWS edge", "s") + card2(142, 58, 134, 40, "Route 53", "DNS", "b") + card2(142, 120, 134, 52, "CloudFront", "+ WAF, Shield", "a");
            s += nest(312, 30, 392, 224, "Region us-east-1", "s") + nest(328, 58, 222, 182, "VPC, private subnets", "p");
            s += card2(344, 122, 90, 48, "ALB", "internal", "g") + card2(454, 122, 82, 48, "EC2", "portal", "g");
            s += card2(566, 190, 124, 44, "S3 bucket", "site, via OAC", "g");
            s += arr(110, 112, 138, 134, "a") + arr(278, 146, 340, 146, "a") + arr(436, 146, 450, 146, "a");
            s += curve("M 209 174 L 209 214 L 562 214", "a");
            s += mid(384, 190, "VPC origin", "a", 9.8);
            return s;
        }, "There is no public address behind CloudFront for an attacker to aim at", "g"),

        "t33-accelerator": diagram("Users Keep Two Addresses While Regions Change Behind Them", 300, () => {
            let s = card2(16, 108, 116, 52, "Client", "allows 2 IPs", "b");
            s += card2(196, 108, 150, 52, "Nearest edge", "2 static IPv4", "a");
            s += link(134, 134, 192, 134, "TCP", "b");
            s += nest(480, 36, 224, 90, "us-east-1, dial 100", "g") + card2(500, 66, 184, 46, "ALB portal-alb", "healthy", "g");
            s += nest(480, 146, 224, 90, "us-west-2, dial 0", "s") + card2(500, 176, 184, 46, "ALB recovery", "standby", "s");
            s += curve("M 348 122 L 414 122 L 414 88 L 496 88", "g") + curve("M 348 146 L 414 146 L 414 200 L 496 200", "s", "5 4");
            s += mid(414, 76, "AWS network", "g", 10) + mid(414, 218, "if east fails", "", 10);
            return s;
        }, "The edge ends the client's TCP connection and opens a new one to a Region", "a"),

        "t33-cost": diagram("The Subscription Dwarfs the Rest", 270, () => {
            let s = note(20, 46, "monthly fees in us-east-1, before data transfer", "");
            s += hbars(20, 64, 680, [["WAF web ACL", 17.64, "g", "$17.64"], ["Accelerator", 25.55, "a", "$25.55"], ["Shield Advanced", 3000, "r", "$3,000"]], { max: 3700, labelW: 120, row: 46 });
            s += note(20, 214, "WAF: 4 rule entries, 14.4 million lookups, rates in force until January 2027", "");
            return s;
        }, "Turn on the cheap layers first; decide Shield Advanced on risk, not habit", "a"),

        /* ==== 34. EC2 in Depth: Instance Types, Nitro and Metadata */
        "t34-families": diagram("The Letter Says How Much Memory Comes With Each vCPU", 300, () => {
            let s = note(40, 50, "all three: 2 vCPUs, Graviton3", "");
            [["c7g.large", 4, "C compute", "$0.0725 / h", "a"], ["m7g.large", 8, "M general", "$0.0816 / h", "b"], ["r7g.large", 16, "R memory", "$0.1071 / h", "p"]].forEach(([name, gib, kind, price, k], i) => {
                const y = 68 + i * 56;
                s += card2(24, y, 150, 44, name, kind, k);
                s += box(188, y + 8, gib * 22, 28, k) + txt(188 + gib * 11, y + 26, `${gib} GiB`, "#fff", 11.5, "middle");
                s += note(590, y + 26, price, "", "start", 12);
            });
            return s;
        }, "Buy the shape that matches what runs out: CPU, or memory", "b"),

        "t34-nitro": diagram("Nitro Moves the Input and Output Work off the Customer's CPUs", 322, () => {
            let s = nest(16, 14, 336, 244, "Traditional host", "s") + nest(368, 14, 336, 244, "Nitro host", "g");
            s += card2(32, 50, 146, 48, "Instance", "your software", "b") + card2(190, 50, 146, 48, "Instance", "another tenant", "b");
            s += card2(32, 124, 304, 56, "Hypervisor and helper OS", "CPU, memory, network, disks", "a");
            s += card(32, 204, 304, 40, "Host CPUs do all of it", "r");
            s += card2(384, 50, 146, 48, "Instance", "your software", "b") + card2(542, 50, 146, 48, "Instance", "another tenant", "b");
            s += card2(384, 124, 304, 56, "Nitro hypervisor (small)", "only CPU and memory", "g");
            s += card(384, 204, 304, 40, "Nitro cards: network, EBS, NVMe", "p");
            return s;
        }, "Less code on the host: near bare-metal speed and a smaller target to attack", "g"),

        "t34-credits": diagram("Credits Fill While Quiet and Drain While Busy", 300, () => {
            let s = card2(24, 100, 150, 56, "Earning", "12 credits / hour", "g") + link(178, 128, 268, 128, "fills", "g");
            s += nest(272, 62, 176, 132, "Bank, t3.micro", "b") + card2(292, 98, 136, 56, "max 288", "24 h of earnings", "b");
            s += link(452, 128, 542, 128, "drains", "a") + card2(546, 100, 150, 56, "Full load", "120 credits / hour", "a");
            s += card(150, 210, 190, 32, "Standard: slow to 10%", "s") + card(380, 210, 190, 32, "Unlimited: borrow, pay", "r");
            s += curve("M 330 196 L 270 206", "s") + curve("M 390 196 L 450 206", "r") + mid(360, 208, "empty?", "");
            return s;
        }, "Above the baseline you spend savings; when they end, the mode decides", "a"),

        "t34-ami": diagram("Each End State of an AMI Stops Something Different", 290, () => {
            let s = state(24, 66, 140, 44, "available", "normal", "g") + link(168, 88, 278, 88, "deprecate", "a");
            s += state(282, 66, 150, 44, "deprecated", "hidden in lists", "a") + link(436, 88, 546, 88, "disable", "r");
            s += state(550, 66, 146, 44, "disabled", "can be undone", "r");
            s += card(24, 132, 140, 44, "launches: yes", "g") + card2(282, 132, 150, 44, "by id: yes", "templates too", "a") + card(550, 132, 146, 44, "launches: no", "r");
            s += card2(150, 196, 420, 42, "Deregister: image deleted for good", "snapshots stay and are still billed", "s");
            return s;
        }, "Hiding is not stopping, and deleting an image does not delete its snapshots", "a"),

        "t34-imds": diagram("Version 2 Asks for a Token Before It Hands Out Anything", 320, () => {
            let s = lanes([[190, "App on instance", "b"], [530, "IMDS", "p"]], 260);
            s += msg(190, 530, 80, "PUT /latest/api/token (TTL)", "a");
            s += msg(530, 190, 112, "session token", "g", "5 4");
            s += msg(190, 530, 148, "GET role credentials + token", "a");
            s += msg(530, 190, 180, "temporary credentials", "g", "5 4");
            s += msg(190, 530, 222, "plain GET, no token", "r");
            s += msg(530, 190, 252, "401 Unauthorized", "r", "5 4");
            return s;
        }, "A forged GET has no token, so it gets nothing when version 2 is required", "g"),

        "t34-placement": diagram("Placement Groups Trade Closeness for Isolation", 298, () => {
            const vm = (x, y, label, k) => card(x, y, 40, 28, label, k, 10);
            let s = panel(16, 14, 220, 222, "Cluster", "a") + panel(250, 14, 220, 222, "Spread", "g") + panel(484, 14, 220, 222, "Partition", "p");
            s += nest(46, 62, 160, 108, "racks close by", "a", "5 4") + vm(62, 92, "A", "a") + vm(106, 92, "B", "a") + vm(150, 92, "C", "a") + vm(84, 130, "D", "a") + vm(128, 130, "E", "a");
            ["A", "B", "C"].forEach((n, i) => { const x = 266 + i * 66; s += nest(x, 62, 58, 108, `rack ${i + 1}`, "g", "5 4") + vm(x + 9, 104, n, "g"); });
            ["1", "2", "3"].forEach((n, i) => { const x = 498 + i * 66; s += nest(x, 62, 60, 108, `part ${n}`, "p", "5 4") + vm(x + 10, 92, "A", "p") + vm(x + 10, 128, "B", "p"); });
            s += mid(126, 194, "lowest latency", "") + mid(126, 212, "one zone", "");
            s += mid(360, 194, "one failure, one instance", "") + mid(360, 212, "7 running per zone", "");
            s += mid(594, 194, "for replicated systems", "") + mid(594, 212, "7 partitions per zone", "");
            return s;
        }, "Close together is fast and fails together; apart is safe and a little slower", "p"),

        "t34-status": diagram("Which Check Failed Says Whose Turn It Is", 290, () => {
            let s = nest(16, 14, 440, 218, "Physical host: system check", "a") + nest(36, 52, 400, 164, "Your instance: instance check", "b");
            s += card2(56, 92, 170, 48, "Boot, memory", "file system, kernel", "b") + card2(246, 92, 170, 48, "Application check", "your HTTP path", "p");
            s += card(56, 154, 360, 44, "Fails here: you fix it, then reboot", "r");
            s += card2(520, 92, 176, 48, "EBS volume", "attached EBS check", "g") + link(516, 116, 440, 116, "I/O", "g");
            s += card2(470, 164, 226, 52, "Host fails: stop and start", "or automatic recovery", "a");
            return s;
        }, "System check: AWS's side. Instance check: your side. Recovery acts on the first only", "a"),

        "t34-reach": diagram("A Connection Must Pass Every Layer on the Way In", 270, () => {
            const layers = [["Route", "and address", "s"], ["Network ACL", "in and out", "p"], ["Security group", "your IP, port", "p"], ["OS firewall", "on the server", "b"], ["Login", "user, key", "g"]];
            let s = "";
            layers.forEach(([a, b, k], i) => {
                const x = 16 + i * 142;
                s += card2(x, 70, 120, 56, a, b, k) + (i < 4 ? arr(x + 122, 98, x + 138, 98, "a") : "") + dot(x + 60, 46, i + 1);
            });
            s += seg(16, 146, 562, 146, "r") + mid(289, 168, "blocked at 1 to 4: it times out", "r");
            s += seg(584, 146, 704, 146, "g") + mid(644, 168, "Permission denied", "g");
            s += mid(360, 198, "check the state and status checks first", "");
            return s;
        }, "Timeout means the network; denied means the login", "r"),

        /* ==== 36. Auto Scaling in Depth */
        "t36-target": diagram("Target Tracking Shares the Same Work Over More Instances", 290, () => {
            const max = 100;
            let s = note(40, 28, "before: 3 instances, 80% each", "a") + note(400, 28, "after: 5 instances, 48% each", "g");
            s += axis(60, 196, 250, 140, { max, ticks: [50, 100], unit: "%" }) + bars(60, 196, 250, 140, [["1", 80, "r"], ["2", 80, "r"], ["3", 80, "r"]], max);
            s += axis(420, 196, 260, 140, { max, ticks: [50, 100], unit: "%" }) + bars(420, 196, 260, 140, [["1", 48, "g"], ["2", 48, "g"], ["3", 48, "g"], ["4", 48, "g"], ["5", 48, "g"]], max);
            
            s += mid(362, 110, "3 × 80 / 50", "p", 11) + mid(362, 128, "= 4.8 → 5", "p", 11) + mid(362, 148, "target 50%", "", 10) + mid(362, 164, "(dashed grid line)", "", 9.6);
            return s;
        }, "Needed = current × metric ÷ target, rounded up", "g"),

        "t36-policies": diagram("Several Policies Propose a Size and the Largest One Wins", 280, () => {
            let s = card2(24, 24, 190, 48, "Predictive forecast", "proposes 8", "a");
            s += card2(24, 92, 190, 48, "Target tracking", "proposes 5", "b");
            s += card2(24, 160, 190, 48, "Scheduled minimum", "floor 6", "b");
            s += card2(330, 92, 120, 48, "Largest", "max(8, 5, 6)", "p");
            s += arr(218, 48, 326, 104, "a") + arr(218, 116, 326, 116, "s") + arr(218, 184, 326, 130, "s");
            s += card2(542, 92, 154, 48, "Desired 8", "within 2 to 12", "g");
            s += link(454, 116, 538, 116, "set", "g");
            return s;
        }, "A policy never lowers what another one still needs", "p"),

        "t36-thrash": diagram("Thresholds Too Close Make the Group Flap", 300, () => {
            let s = nest(16, 14, 336, 228, "in below 50% (bad)", "r") + nest(368, 14, 336, 228, "in below 35% (good)", "g");
            [[40, 50, "r", "50% line"], [392, 35, "g", "35% line"]].forEach(([x, line, k, label]) => {
                s += axis(x + 20, 208, 280, 140, { max: 80, ticks: [20, 40, 60, 80], unit: "%" });
                s += bars(x + 20, 208, 280, 140, [["3 inst.", 62, "a", "62%"], ["4 inst.", 46, k, ""]], 80);
                s += mid(x + 230, 176, "46%", k, 12);
                const y = 208 - 140 * line / 80;
                s += seg(x + 20, y, x + 300, y, k, "5 4") + note(x + 132, y - 7, label, k);
            });
            s += mid(184, 52, "46 < 50: remove one again", "r", 10.5) + mid(536, 52, "46 > 35: stays at 4", "g", 10.5);
            return s;
        }, "Scale out above 60%; keep the scale-in line well below the value after scale-out", "a"),

        "t36-health": diagram("The Grace Period Covers the Time the App Needs to Start", 290, () => {
            const x = (t) => 130 + t * 1.5;
            let s = note(24, 46, "application", "b") + box(x(0), 30, x(90) - x(0), 30, "a") + box(x(90), 30, x(340) - x(90), 30, "g");
            s += mid(x(45), 50, "starting", "a", 10.5) + mid(x(200), 50, "ready from 90 s", "g", 10.5);
            s += note(24, 116, "grace 0 s", "r") + box(x(0), 100, x(60) - x(0), 30, "s") + mid(x(30), 120, "booting", "", 10.5) + pill(x(60), 100, 190, 30, "terminated at 60 s", "r", 11);
            s += note(24, 184, "grace 300 s", "g") + box(x(0), 168, x(300) - x(0), 30, "p") + mid(x(150), 188, "failed checks ignored", "p", 10.5);
            s += pill(x(300), 168, 80, 30, "kept", "g", 11);
            [0, 90, 300].forEach((t) => { s += seg(x(t), 212, x(t), 220, "s") + mid(x(t), 234, `${t} s`, "", 10); });
            s += seg(x(0), 212, x(340), 212, "s");
            return s;
        }, "CLI and SDK default grace is 0: set it yourself", "r"),

        "t36-lifecycle": diagram("Hooks Pause an Instance on the Way In and Out", 290, () => {
            let s = state(24, 40, 130, 44, "Pending", "launched", "s");
            s += state(294, 40, 140, 44, "Pending:Wait", "set up software", "p");
            s += state(566, 40, 130, 44, "InService", "serving", "g");
            s += state(566, 168, 130, 44, "Terminating", "drained", "a");
            s += state(294, 168, 140, 44, "Terminating:Wait", "save the logs", "p");
            s += state(24, 168, 130, 44, "Terminated", "gone", "s");
            s += link(158, 62, 290, 62, "launch hook", "p") + link(438, 62, 562, 62, "CONTINUE", "g");
            s += arr(631, 88, 631, 164, "a") + note(560, 130, "scale in", "a");
            s += link(562, 190, 438, 190, "stop hook", "p") + link(290, 190, 158, 190, "done", "s");
            s += mid(364, 112, "ABANDON here: terminate and replace", "r", 10.5);
            s += arr(364, 88, 364, 100, "r");
            return s + mid(360, 232, "Heartbeat timeout: 3,600 s by default", "", 10.5);
        }, "Billing starts at launch, also while the instance waits in a hook", "p"),

        "t36-scalein": diagram("Zone Balance First, Then the Oldest Configuration", 280, () => {
            let s = "";
            [["us-east-1a", ["v1", "v2", "v2"], 24], ["us-east-1b", ["v2", "v2"], 256], ["us-east-1c", ["v2", "v2"], 488]].forEach(([az, list, x], zone) => {
                s += nest(x, 24, 208, 120, `${az}: ${list.length}`, zone ? "s" : "a");
                list.forEach((v, i) => { s += card(x + 14 + i * 62, 68, 56, 46, v, zone === 0 && i === 0 ? "r" : "b"); });
            });
            s += mid(52, 134, "removed", "r", 10.5);
            s += pill(60, 172, 270, 30, "1. zone with the most instances: 1a", "a", 11);
            s += pill(390, 172, 270, 30, "2. in 1a, oldest template version: v1", "p", 11);
            s += arr(334, 187, 386, 187, "s");
            return s + mid(360, 222, "7 instances become 6: zones 2, 2, 2", "g", 11);
        }, "The termination policy chooses only inside the fullest zone", "a"),

        "t36-refresh": diagram("Checkpoints Stop the Rollout So You Can Look", 290, () => {
            let s = "";
            [["start", 0, 30], ["checkpoint 25%", 3, 82], ["checkpoint 50%", 6, 134], ["100%", 12, 186]].forEach(([label, fresh, y]) => {
                s += note(24, y + 22, label, fresh === 12 ? "g" : "");
                for (let i = 0; i < 12; i++) s += card(150 + i * 45, y, 39, 34, i < fresh ? "v2" : "v1", i < fresh ? "g" : "s", 11);
            });
            return s + mid(420, 240, "3 at a time with minimum healthy 75%; each pause 600 s here, 3,600 s by default", "", 10.5);
        }, "Cancel or roll back at a pause, before most of the fleet has changed", "g"),

        "t36-peak": diagram("A Scheduled Floor Carries the Morning Before Any Alarm Fires", 300, () => {
            const x = (i) => 80 + i * 110, y = (n) => 204 - n * 15;
            const line = (values, k, dash) => values.slice(1).map((v, i) => seg(x(i), y(values[i]), x(i + 1), y(v), k, dash)).join("");
            let s = axis(80, 204, 440, 160, { max: 10.666, ticks: [2, 6, 10], yLabel: "instances" });
            ["06:00", "07:00", "08:00", "09:00", "10:00"].forEach((t, i) => { s += mid(x(i), 222, t, "", 10); });
            s += line([3, 6, 9, 10, 10], "g") + line([2, 3, 5, 8, 10], "r", "6 4") + [0, 1, 2, 3].map((i) => seg(x(i), y([6, 6, 9, 10, 10][i]) - 4, x(i + 1), y([6, 6, 9, 10, 10][i + 1]) - 4, "p", "2 3")).join("");
            s += note(548, 70, "needed (solid)", "g") + note(548, 98, "reactive: late (dashed)", "r") + note(548, 126, "floor 6 (dotted)", "p");
            return s + mid(624, 160, "illustrative morning", "", 10);
        }, "Schedule what you know; let target tracking handle the rest", "p"),

        /* ==== 37. Containers: ECR, ECS and Fargate */
        "t37-objects": diagram("One Image Becomes Two Running Tasks", 300, () => {
            let s = card2(16, 100, 150, 56, "ECR repository", "route-planner:v41", "b");
            s += link(168, 128, 218, 128, "used by", "b");
            s += card2(222, 100, 150, 56, "Task definition", "route-planner:1", "p");
            s += link(374, 128, 432, 128, "run by", "p");
            s += nest(436, 44, 268, 196, "cluster kitepost", "s");
            s += card2(452, 76, 236, 46, "Service route-planner", "desired count 2", "a");
            s += arr(510, 124, 510, 162, "a") + arr(630, 124, 630, 162, "a");
            s += card2(452, 166, 112, 56, "Task A", "us-east-1a", "g");
            s += card2(576, 166, 112, 56, "Task B", "us-east-1b", "g");
            s += note(16, 190, "Same blueprint, two copies.", "s");
            return s;
        }, "A definition describes; a task runs; a service keeps the count", "g"),

        "t37-ecr": diagram("Life of an Image in ECR", 280, () => {
            let s = state(16, 70, 130, 44, "Pushed", "tag v41", "b");
            s += link(148, 92, 218, 92, "scan", "b");
            s += state(222, 70, 130, 44, "Scanned", "findings", "p");
            s += link(354, 92, 424, 92, "deploy", "g");
            s += state(428, 70, 130, 44, "In use", "pulled by tasks", "g");
            s += state(16, 156, 150, 44, "Untagged", "tag moved away", "a");
            s += link(168, 178, 262, 178, "14 days", "r");
            s += state(266, 156, 130, 44, "Expired", "deleted", "r");
            s += state(428, 156, 130, 44, "Archived", "$0.04 GB-mo", "s");
            s += arr(493, 116, 493, 152, "s", "5 4") + note(502, 138, "old rule", "s");
            s += note(570, 92, "$0.10 per", "s") + note(570, 108, "GB-month", "s");
            return s;
        }, "Preview lifecycle rules: a deleted image cannot be pulled again", "r"),

        "t37-taskdef": diagram("What Lives Inside One Task", 300, () => {
            let s = nest(16, 44, 500, 196, "Task: 1 vCPU, 2 GB (hard limits)", "p");
            s += card2(34, 78, 220, 60, "planner (essential)", "port 8080, image v41", "g");
            s += card2(276, 78, 222, 60, "helper (optional)", "for example a log router", "s");
            s += card2(34, 160, 220, 56, "Network card (ENI)", "one private IP, shared", "b");
            s += card2(276, 160, 222, 56, "Scratch disk 20 GiB", "gone when the task stops", "a");
            s += note(534, 92, "Containers talk", "s") + note(534, 110, "over localhost.", "s");
            s += note(534, 152, "Essential stops,", "r") + note(534, 170, "task stops.", "r");
            return s;
        }, "Containers in one task share the network, the disk and the fate", "p"),

        "t37-roles": diagram("Two Roles for Two Different Programs", 300, () => {
            let s = panel(16, 42, 336, 196, "STARTS THE TASK", "b");
            s += card2(32, 78, 140, 50, "Fargate agent", "run by AWS", "b");
            s += card2(196, 78, 140, 50, "Execution role", "not for your code", "p");
            s += link(172, 103, 192, 103, "", "p");
            s += card(32, 156, 92, 40, "Pull image", "b") + card(138, 156, 92, 40, "Write logs", "b") + card(244, 156, 92, 40, "Get secrets", "b");
            s += arr(102, 130, 78, 152, "b") + arr(102, 130, 176, 152, "b") + arr(102, 130, 280, 152, "b");
            s += panel(368, 42, 336, 196, "RUNS YOUR CODE", "g");
            s += card2(384, 78, 140, 50, "planner code", "AWS SDK", "g");
            s += card2(548, 78, 140, 50, "Task role", "least privilege", "p");
            s += link(524, 103, 544, 103, "", "p");
            s += card2(440, 156, 192, 46, "S3 route-plans bucket", "s3:PutObject", "a");
            s += arr(454, 130, 490, 152, "g");
            return s;
        }, "AccessDenied in your code means: check the task role", "a"),

        "t37-capacity": diagram("Base Keeps a Floor, Weight Splits the Rest", 280, () => {
            let s = note(16, 52, "base 2 on FARGATE, weights FARGATE 1 : FARGATE_SPOT 3", "p");
            const row = (y, label, onDemand, spot) => {
                let t = note(16, y + 19, label, "s");
                for (let i = 0; i < onDemand + spot; i++) {
                    const spotTask = i >= onDemand;
                    t += card(96 + i * 60, y, 54, 30, spotTask ? "Spot" : "OD", spotTask ? "a" : "g");
                }
                return t;
            };
            s += row(70, "2 tasks", 2, 0);
            s += row(122, "6 tasks", 3, 3);
            s += row(174, "10 tasks", 4, 6);
            return s;
        }, "If Spot is reclaimed, the on-demand tasks keep serving", "g"),

        "t37-network": diagram("Each Task Has Its Own Address and Firewall", 320, () => {
            let s = card2(16, 138, 110, 50, "Portal", "portal-sg", "b");
            s += nest(148, 42, 556, 218, "VPC kitepost-prod 10.20.0.0/16", "p");
            s += card2(168, 138, 148, 50, "planner-alb", "planner-alb-sg", "a");
            s += link(128, 163, 164, 163, "", "b");
            s += nest(390, 72, 296, 82, "private app subnet 10.20.10.0/24", "b", "5 4");
            s += nest(390, 164, 296, 82, "private app subnet 10.20.11.0/24", "b", "5 4");
            s += card2(440, 102, 196, 42, "Task A: own ENI", "planner-sg, :8080", "g");
            s += card2(440, 194, 196, 42, "Task B: own ENI", "planner-sg, :8080", "g");
            s += curve("M 318 152 L 364 152 L 364 123 L 436 123", "a");
            s += curve("M 318 174 L 364 174 L 364 215 L 436 215", "a");
            s += note(168, 214, "target type: ip", "s");
            return s;
        }, "planner-sg allows 8080 only from planner-alb-sg", "b"),

        "t37-strategies": diagram("Who Gets the New Version, and When", 310, () => {
            const chart = (x, y, title, points, k) => {
                let t = note(x, y - 10, title, k);
                t += seg(x, y + 70, x + 300, y + 70, "s") + seg(x, y, x, y + 70, "s");
                for (let i = 1; i < points.length; i++) {
                    t += seg(x + points[i - 1][0], y + 70 - points[i - 1][1] * 0.6, x + points[i][0], y + 70 - points[i][1] * 0.6, k);
                }
                t += note(x + 306, y + 14, "100%", "s") + note(x + 306, y + 74, "0%", "s");
                return t;
            };
            let s = chart(20, 68, "Rolling: share grows with tasks", [[0, 0], [80, 0], [80, 33], [160, 33], [160, 67], [240, 67], [240, 100], [300, 100]], "b");
            s += chart(372, 68, "Blue/green: all at once, then bake", [[0, 0], [110, 0], [110, 100], [300, 100]], "g");
            s += chart(20, 176, "Linear: equal steps (10% by default)", [[0, 0], [30, 0], [30, 10], [57, 10], [57, 20], [84, 20], [84, 30], [111, 30], [111, 40], [138, 40], [138, 50], [165, 50], [165, 60], [192, 60], [192, 70], [219, 70], [219, 80], [246, 80], [246, 90], [273, 90], [273, 100], [300, 100]], "p");
            s += chart(372, 176, "Canary: 5% first, wait, then all", [[0, 0], [40, 0], [40, 5], [180, 5], [180, 100], [300, 100]], "a");
            return s;
        }, "Smaller first steps mean fewer users hit by a bad release", "g"),

        "t37-stopped": diagram("Where a Task Failed Tells You What to Check", 300, () => {
            let s = card2(270, 40, 180, 46, "Task STOPPED", "read stoppedReason", "r");
            s += curve("M 360 88 L 360 104 L 130 104 L 130 124", "s");
            s += arr(360, 88, 360, 124, "s");
            s += curve("M 360 88 L 360 104 L 590 104 L 590 124", "s");
            s += card2(30, 128, 200, 46, "Never ran", "CannotPull, ResourceInit", "a");
            s += card2(260, 128, 200, 46, "Ran, then died", "OutOfMemory, exit code", "a");
            s += card2(490, 128, 200, 46, "Failed health checks", "ELB or container", "a");
            s += arr(130, 176, 130, 192, "g") + arr(360, 176, 360, 192, "g") + arr(590, 176, 590, 192, "g");
            s += card2(30, 196, 200, 46, "tag, execution role,", "route to ECR, secrets", "g");
            s += card2(260, 196, 200, 46, "container logs,", "memory size", "g");
            s += card2(490, 196, 200, 46, "grace period, port,", "security group, path", "g");
            return s;
        }, "The console keeps stopped tasks for 1 hour: save the events", "r"),

        /* ==== 38. Kubernetes on AWS: EKS */
        "t38-planes": diagram("AWS Runs the Brain, You Run the Machines", 320, () => {
            let s = nest(16, 12, 688, 92, "AWS-managed control plane (EKS)", "p");
            ["AZ a", "AZ b", "AZ c"].forEach((az, i) => {
                s += card2(40 + i * 224, 42, 192, 48, az, i < 2 ? "API server + etcd" : "etcd", "p");
            });
            s += nest(16, 140, 688, 120, "Kitepost VPC 10.20.0.0/16 (your account)", "s");
            ["10.20.10.0/24", "10.20.11.0/24", "10.20.12.0/24"].forEach((cidr, i) => {
                const x = 40 + i * 224;
                s += nest(x, 166, 192, 84, `subnet ${cidr}`, "g") + card2(x + 16, 194, 160, 46, "Node", "kubelet + pods", "b");
            });
            s += arr(360, 108, 360, 136, "a") + note(372, 126, "network interfaces in your subnets", "a");
            return s;
        }, "You never log in to the top box; everything in the lower box is on your bill", "p"),

        "t38-compute": diagram("Less Work for You Means Less Control", 304, () => {
            let s = "";
            const columns = [
                ["Self-managed", "nodes", ["node AMI", "scaling", "patching", "upgrades"], "b"],
                ["Managed node", "groups", ["start patching", "scaling setup", "start upgrades", "no extra fee"], "b"],
                ["EKS Auto", "Mode", ["NodePool rules", "your pods", "fee per instance", "nodes ≤ 21 days"], "a"],
                ["AWS", "Fargate", ["Fargate profile", "pod requests", "no DaemonSets", "no GPU or EBS"], "g"],
            ];
            columns.forEach(([a, b, lines, k], i) => {
                const x = 18 + i * 174;
                s += card2(x, 16, 162, 50, a, b, k) + panel(x, 78, 162, 130, "you deal with", "s");
                lines.forEach((line, j) => { s += mid(x + 81, 126 + j * 22, line, "", 11); });
            });
            s += arr(40, 232, 680, 232, "a") + note(40, 224, "more control, more work", "b") + note(680, 224, "less work, less control", "g", "end");
            return s;
        }, "Start with the least work that still lets your pods do what they must", "g"),

        "t38-ips": diagram("One Node Runs Out of Addresses Before CPU", 300, () => {
            let s = nest(16, 12, 372, 224, "m7g.large: 3 interfaces × 10 addresses", "b");
            [0, 1, 2].forEach((i) => {
                const y = 46 + i * 52;
                s += note(32, y + 22, `ENI ${i + 1}`, "b") + box(84, y, 26, 34, "a");
                for (let j = 0; j < 9; j++) s += box(114 + j * 29, y, 26, 34, "g");
            });
            s += note(32, 220, "amber = the node's own, green = pod slot (27)", "");
            s += note(412, 34, "pods per node", "");
            s += hbars(402, 52, 292, [["secondary IPs", 29, "r", "29"], ["prefix mode", 110, "g", "110 (cap)"]], { max: 150, labelW: 98, row: 46 });
            s += mid(548, 170, "29 = 3 × (10 − 1) + 2", "p", 12);
            s += mid(548, 196, "+ 2 pods use the node's address", "", 10.5);
            s += mid(548, 216, "prefix: each slot is a /28 (16)", "", 10.5);
            return s;
        }, "Count pod slots per node and free addresses per subnet, not only CPU and memory", "a"),

        "t38-endpoint": diagram("Narrow or Close the Public Door", 300, () => {
            const side = (x, title, k) => panel(x, 14, 336, 224, title, k);
            let s = side(16, "Default", "r") + side(368, "Better", "g");
            s += card(116, 52, 136, 36, "anyone", "r") + link(184, 90, 184, 132, "internet", "r") + card2(108, 136, 152, 46, "API server", "public: on", "r");
            s += card(108, 196, 152, 34, "nodes", "b") + arr(184, 194, 184, 186, "b");
            s += card(388, 52, 136, 36, "office range", "b") + card(548, 52, 136, 36, "anyone else", "s");
            s += link(456, 90, 500, 132, "allowed", "g") + arr(616, 90, 592, 116, "r", "4 4") + mid(636, 114, "blocked", "r", 10.5);
            s += card2(460, 136, 160, 46, "API server", "public + private", "g");
            s += card(460, 196, 160, 34, "nodes (VPC)", "b") + arr(540, 194, 540, 186, "g") ;
            return s;
        }, "Turn private access on; allow only your own public CIDR ranges, or none", "g"),

        "t38-identity": diagram("A Pod Gets Its Own Short-Lived Keys", 310, () => {
            let s = lanes([[90, "Pod SDK", "b"], [270, "Agent on node", "p"], [450, "EKS Auth", "p"], [630, "DynamoDB", "g"]], 250);
            s += msg(90, 270, 80, "1. need credentials", "b");
            s += msg(270, 450, 112, "2. AssumeRoleForPodIdentity", "p");
            s += msg(450, 270, 148, "3. temporary keys of the role", "g", "5 4");
            s += msg(270, 90, 184, "4. hands them over", "g", "5 4");
            s += msg(90, 630, 228, "5. Query Parcels, signed with those keys", "a");
            return s;
        }, "No stored keys in the image: the SDK finds them through the default credential chain", "g"),

        "t38-versions": diagram("Each Version Has a Clock", 304, () => {
            // months counted from January 2026; 36 months over 560 px
            const x = (month) => 96 + month * 560 / 36;
            let s = "";
            ["2026", "2027", "2028", "2029"].forEach((year, i) => { s += seg(x(i * 12), 36, x(i * 12), 46, "s") + mid(x(i * 12), 30, year, "", 11); });
            [["1.34", 9, 11.05, 23.05], ["1.35", 0.85, 14.85, 26.85], ["1.36", 5.05, 19.05, 31.05], ["1.37", 9, 23, 35]].forEach(([name, from, standard, end], i) => {
                const y = 54 + i * 44;
                s += note(30, y + 17, name, "b");
                s += box(x(from), y, x(standard) - x(from), 26, "g") + box(x(standard), y, x(end) - x(standard), 26, "r");
                s += mid((x(from) + x(standard)) / 2, y + 17, i ? "standard $0.10" : "std", "g", 10);
                s += mid((x(standard) + x(end)) / 2, y + 17, "extended $0.60", "r", 10);
            });
            s += arr(x(11.97), 250, x(11.97), 228, "a") + note(x(11.97) + 10, 244, "today: 30 Dec 2026", "a");
            return s;
        }, "After 14 months the fee is six times higher; after 26 months AWS upgrades it", "r"),

        "t38-cost": diagram("The Cluster Fee Is Small Until the Version Ages", 250, () => {
            let s = note(24, 32, "one month (730 hours), one cluster", "");
            s += hbars(24, 52, 672, [
                ["3 × m7g.large", 178.70, "b", "$178.70"],
                ["fee, standard", 73, "g", "$73.00"],
                ["fee, extended", 438, "r", "$438.00"],
                ["XL tier adds", 1204.5, "p", "$1,204.50"],
            ], { max: 1350, labelW: 130, row: 34 });
            return s;
        }, "Keep the version current: that line alone saves $365 a month per cluster", "g"),

        "t38-ingress": diagram("An Ingress Becomes a Real Load Balancer", 280, () => {
            let s = card2(20, 24, 150, 50, "Ingress", "YAML you apply", "p") + link(172, 49, 270, 49, "watches", "p");
            s += card2(274, 24, 170, 50, "LB Controller", "runs in the cluster", "p") + curve("M 359 76 L 359 100 L 250 100 L 250 136", "p");
            s += mid(298, 92, "creates", "p", 10.5);
            s += card2(20, 140, 110, 50, "Caller", "in the VPC", "b") + link(132, 165, 186, 165, "", "a");
            s += card2(190, 140, 124, 50, "Internal ALB", "target-type: ip", "a");
            s += nest(428, 96, 272, 134, "pods of Service route-planner", "s");
            s += card2(452, 126, 224, 40, "pod 10.20.10.41:3000", "", "g") + card2(452, 178, 224, 40, "pod 10.20.11.27:3000", "", "g");
            s += arr(316, 156, 448, 146, "a") + arr(316, 176, 448, 198, "a");
            return s;
        }, "With ip targets the ALB skips the node and sends each request straight to a pod", "a"),

        /* ==== 39. Lambda in Depth: Execution, Cold Starts and Concurrency */
        "t39-lifecycle": diagram("One Init, Many Invokes", 290, () => {
            let s = state(20, 100, 120, 44, "Init", "your setup, 10 s", "p");
            s += link(142, 122, 214, 122, "ready", "a");
            s += state(218, 100, 130, 44, "Invoke", "one event", "a");
            s += link(350, 122, 428, 122, "done", "b");
            s += state(432, 100, 120, 44, "Frozen", "nothing runs", "b");
            s += link(554, 122, 602, 122, "idle", "s");
            s += state(606, 100, 98, 44, "Shutdown", "removed", "s");
            s += curve("M 492 98 L 492 62 L 283 62 L 283 96", "g") + mid(388, 54, "next event: thaw, no Init", "g");
            s += arr(283, 146, 283, 182, "r") + note(292, 168, "crash or timeout", "r");
            s += state(218, 186, 130, 44, "Reset", "/tmp is kept", "r");
            s += curve("M 216 208 L 80 208 L 80 148", "r", "5 4") + note(20, 232, "Init again, inside the next call", "r");
            return s;
        }, "Only the first event of an environment pays for Init, unless the environment was reset", "p"),

        "t39-reuse": diagram("Each Environment Has Its Own Memory", 290, () => {
            let s = card2(16, 92, 130, 48, "3 lookups", "2 overlap", "b");
            s += nest(210, 12, 494, 100, "Environment A of get-parcel", "a");
            s += card2(226, 46, 144, 48, "client", "built once", "g") + card2(386, 46, 144, 48, "/tmp", "rates.json", "b") + card2(546, 46, 142, 48, "served", "2 requests", "a");
            s += nest(210, 128, 494, 100, "Environment B of get-parcel", "p");
            s += card2(226, 162, 144, 48, "client", "built again", "g") + card2(386, 162, 144, 48, "/tmp", "empty", "s") + card2(546, 162, 142, 48, "served", "1 request", "p");
            s += curve("M 80 90 L 80 62 L 206 62", "a") + curve("M 80 142 L 80 178 L 206 178", "p");
            return s;
        }, "A variable or a file in /tmp is a private cache of one environment, never shared state", "b"),

        "t39-memory": diagram("More Memory: Less Time, Sometimes the Same Price", 300, () => {
            let s = note(24, 30, "seconds per label", "b") + note(384, 30, "GB-seconds per label (the bill)", "a");
            s += hbars(24, 44, 300, [["256 MB", 6, "s", "6.0 s"], ["512 MB", 3, "b", "3.0 s"], ["1,024 MB", 1.5, "g", "1.5 s"], ["1,769 MB", 1.2, "b", "1.2 s"], ["3,008 MB", 1.15, "b", "1.15 s"]], { max: 6, labelW: 68, row: 34 });
            s += hbars(384, 44, 290, [["256 MB", 1.5, "s", "1.50"], ["512 MB", 1.5, "s", "1.50"], ["1,024 MB", 1.5, "g", "1.50"], ["1,769 MB", 2.07, "a", "2.07"], ["3,008 MB", 3.38, "r", "3.38"]], { max: 3.38, labelW: 68, row: 34 });
            return s + mid(360, 236, "label-maker, example timings");
        }, "Measure before you choose: the fastest cheap setting here is 1,024 MB", "g"),

        "t39-concurrency": diagram("Overlap Decides How Many Environments You Need", 300, () => {
            const x = (t) => 130 + t * 56;
            let s = "";
            [["Env 1", 40], ["Env 2", 90], ["Env 3", 140]].forEach(([name, y]) => { s += note(24, y + 21, name, "") + seg(130, y + 40, 690, y + 40, "s", "3 4"); });
            s += pill(x(0), 42, 3 * 56 - 4, 28, "request 1", "a") + pill(x(1), 92, 3 * 56 - 4, 28, "request 2", "b") + pill(x(2), 142, 3 * 56 - 4, 28, "request 3", "p");
            s += pill(x(4), 42, 3 * 56 - 4, 28, "request 4", "a") + pill(x(6), 92, 3 * 56 - 4, 28, "request 5", "b");
            s += seg(x(2.5), 180, x(2.5), 206, "r") + note(x(2.5) + 8, 210, "at this moment: 3 in flight", "r");
            s += arr(130, 228, 690, 228, "s") + note(640, 244, "time", "");
            return s + note(x(5.4), 161, "4 and 5 reuse warm ones", "g");
        }, "Five requests, three environments: count what overlaps, not what arrives in total", "a"),

        "t39-pool": diagram("One Regional Quota, Divided", 290, () => {
            let s = nest(16, 12, 688, 156, "Account quota in us-east-1: 1,000 concurrent executions", "s");
            s += card2(32, 46, 170, 58, "label-maker", "reserved 50", "a") + card2(216, 46, 170, 58, "get-parcel", "reserved 100", "g") + card2(400, 46, 288, 58, "All other functions", "share 850", "b");
            s += mid(117, 128, "cap: never more", "a") + mid(301, 128, "guarantee and cap", "g") + mid(544, 128, "first come, first served", "b") + mid(544, 150, "at least 100 must stay here", "");
            s += card2(32, 184, 280, 44, "2,500 label events", "wait and are retried", "a") + arr(117, 182, 117, 136, "a");
            s += card2(408, 184, 280, 44, "Over a limit", "429, metric Throttles", "r");
            return s;
        }, "Reserved concurrency is free: it guarantees a share and also limits it", "g"),

        "t39-alias": diagram("Callers Use the Name, You Move the Pointer", 270, () => {
            let s = card2(20, 92, 130, 52, "API Gateway", "calls :live", "b") + link(152, 118, 242, 118, "invoke", "b");
            s += card2(246, 92, 130, 52, "Alias live", "a pointer", "a");
            s += curve("M 378 108 L 420 108 L 420 56 L 496 56", "g") + note(428, 48, "95%", "g");
            s += curve("M 378 128 L 420 128 L 420 150 L 496 150", "a") + note(428, 142, "5%", "a");
            s += card2(500, 30, 200, 52, "Version 1", "old code, frozen", "g") + card2(500, 124, 200, 52, "Version 2", "new code, frozen", "a");
            s += card2(246, 172, 130, 44, "$LATEST", "no traffic", "s");
            return s;
        }, "To roll back, set the weight to nothing: versions never change", "a"),

        "t39-vpc": diagram("A VPC Function Reaches Only What the VPC Routes", 330, () => {
            let s = nest(16, 10, 508, 262, "VPC kitepost-prod 10.20.0.0/16", "p");
            s += nest(32, 44, 476, 130, "private app subnets", "g") + nest(32, 188, 220, 72, "data subnets", "b", "5 4") + nest(268, 188, 240, 72, "public subnet", "s", "5 4");
            s += card2(48, 92, 130, 52, "invoice-export", "private address", "a") + card2(228, 92, 110, 52, "RDS Proxy", "pool", "p");
            s += link(180, 118, 224, 118, "", "a");
            s += card2(92, 210, 144, 40, "kitepost-billing", "PostgreSQL", "b") + curve("M 283 146 L 283 180 L 170 180 L 170 206", "b");
            s += card2(326, 210, 124, 40, "NAT gateway", "$0.045 / h", "a");
            s += curve("M 130 90 L 130 76 L 388 76 L 388 206", "a");
            s += card2(568, 208, 136, 44, "Accounting API", "internet", "r") + arr(452, 230, 564, 230, "a");
            s += card2(568, 56, 136, 44, "DynamoDB, S3", "gateway endpoint", "g") + curve("M 160 90 L 160 62 L 564 62", "g");
            return s;
        }, "No NAT, no internet: a public subnet gives a function no public address", "r"),

        "t39-families": diagram("Pick the Family by the Shape of the Work", 330, () => {
            let s = "";
            [["An event to handle", "Event Function", "up to 30 minutes", "g"], ["A web server app", "Web Function", "many requests per copy", "b"], ["Steady heavy load", "Managed Instances", "EC2 in your account", "p"], ["Steps and long waits", "Durable function", "up to 1 year", "a"], ["A sandbox session", "MicroVM", "up to 8 hours", "s"]].forEach(([work, family, detail, k], i) => {
                const y = 10 + i * 52;
                s += card(16, y, 200, 42, work, "s") + arr(218, y + 21, 286, y + 21, k) + card(290, y, 200, 42, family, k) + note(506, y + 25, detail, k);
            });
            return s;
        }, "Start with an Event Function; move only when the work has another shape", "g"),

        /* ==== 40. Lambda Event Sources, Retries and Failure Handling */
        "t40-models": diagram("Who Retries Depends on How the Function Was Called", 300, () => {
            let s = "";
            [["Synchronous", 24, "API Gateway", "waits", "get-parcel", "caller retries", "b"],
             ["Asynchronous", 104, "S3 upload", "leaves", "internal queue", "Lambda retries", "a"],
             ["Event source mapping", 184, "scan-events", "is polled", "poller, batch", "SQS returns it", "p"]].forEach(([title, y, from, label, to, who, k]) => {
                s += note(20, y, title, "", "start", 10.5) + card(20, y + 10, 140, 40, from, "b") + link(164, y + 30, 296, y + 30, label, k);
                s += card(300, y + 10, 140, 40, to, k) + arr(444, y + 30, 516, y + 30, k) + pill(520, y + 14, 180, 32, who, "g");
            });
            return s;
        }, "Ask first how it was called: that names who retries a failure", "p"),

        "t40-async": diagram("Three Attempts, Then the Event Needs a Home", 290, () => {
            let s = note(20, 28, "photo-resize fails on KP-7F3K9Q.jpg", "");
            [["minute 0", 20], ["minute 1", 200], ["minute 3", 380]].forEach(([label, x], i) => {
                s += card2(x, 48, 130, 52, `attempt ${i + 1}`, "error", "r") + mid(x + 65, 120, label, "");
            });
            s += link(154, 74, 196, 74, "1 min", "s") + link(334, 74, 376, 74, "2 min", "s");
            s += curve("M 514 74 L 610 74 L 610 146", "a") + card2(520, 150, 180, 52, "on-failure queue", "event + reason", "g");
            s += curve("M 445 128 L 445 176 L 344 176", "r", "5 4") + card2(160, 150, 180, 52, "no destination", "event discarded", "r");
            return s + mid(360, 224, "throttles and 5xx errors are different: retried for up to 6 hours", "a");
        }, "Without a destination or DLQ, the third failure throws the event away", "r"),

        "t40-visibility": diagram("Hidden for 60 s, Function Limit 10 s", 270, () => {
            let s = note(20, 28, "message received at 0 s", "");
            s += note(20, 66, "function timeout", "") + box(160, 50, 90, 26, "b") + mid(205, 67, "10 s", "");
            s += note(20, 116, "visibility 60 s", "") + box(160, 100, 540, 26, "g") + mid(430, 117, "hidden: no second reader (6 × 10 s)", "");
            s += note(20, 176, "visibility 5 s", "") + box(160, 160, 45, 26, "r") + mid(182, 177, "5 s", "");
            s += seg(205, 160, 205, 192, "r") + note(214, 177, "visible again while the first copy still runs", "r");
            return s + seg(160, 202, 700, 202, "s") + mid(160, 217, "0 s", "") + mid(250, 217, "10 s", "") + mid(694, 217, "60 s", "");
        }, "Visibility timeout: at least 6 × function timeout, plus the batch window", "g"),

        "t40-scaling": diagram("Ten Concurrent Batches Are Far Above Peak Arrival", 250, () => {
            let s = note(20, 28, "scans per second, one batch of 10 takes 0.2 s (assumed)", "");
            s += hbars(20, 56, 680, [["arriving at peak", 44, "a", "44 /s"], ["1 concurrent batch", 50, "b", "50 /s"], ["10 concurrent batches", 500, "g", "500 /s"]], { max: 560, labelW: 150, row: 38 });
            return s + mid(360, 190, "80,000 waiting scans clear in about 3 minutes at 500 /s", "g");
        }, "Maximum concurrency protects the database and still leaves room to catch up", "b"),

        "t40-shard": diagram("One Bad Record: Stalled Shard or Small Loss", 290, () => {
            let s = panel(16, 12, 336, 218, "DEFAULTS", "r") + panel(368, 12, 336, 218, "BISECT + 2 RETRIES", "g");
            s += card(36, 52, 190, 34, "records 0 to 99", "r") + curve("M 230 62 L 262 62 L 262 80 L 230 80", "r") + note(270, 75, "retry", "r");
            s += card(36, 112, 190, 34, "records 100+", "s") + arr(131, 108, 131, 90, "s") + note(36, 172, "they wait until the batch expires", "r", "start", 10.5);
            s += note(36, 196, "IteratorAge keeps rising", "r", "start", 10.5);
            s += card(388, 52, 190, 34, "records 0 to 99", "a") + arr(483, 90, 483, 108, "a") + card(388, 112, 190, 34, "split until only 37", "a");
            s += arr(483, 150, 483, 168, "a") + card(388, 172, 190, 34, "37 to destination", "r") + note(590, 133, "99 done", "g") + note(590, 193, "shard moves", "g");
            return s;
        }, "Set retries, age, bisect and a destination on every stream mapping", "r"),

        "t40-idempotency": diagram("Only the Attempt That Claims the Key Sends", 290, () => {
            let s = note(20, 28, "key: delivered#KP-7F3K9Q", "");
            s += state(20, 90, 140, 44, "no record", "first delivery", "s") + link(164, 112, 286, 112, "claim", "a");
            s += state(290, 90, 140, 44, "IN_PROGRESS", "lease 60 s", "a") + link(434, 112, 556, 112, "sent", "g");
            s += state(560, 90, 140, 44, "COMPLETED", "removed by TTL", "g");
            s += curve("M 330 90 L 330 56 L 390 56 L 390 86", "s", "5 4") + mid(360, 48, "lease ran out: claim again", "");
            s += card2(250, 180, 220, 48, "second copy", "busy: try again later", "r") + arr(360, 176, 360, 140, "r");
            s += card2(520, 180, 180, 48, "late repeat", "already done: delete", "b") + arr(630, 176, 630, 140, "b");
            return s;
        }, "The check and the claim are one conditional write, so there is no gap", "g"),

        "t40-loop": diagram("Which Loops Does Lambda Stop?", 260, () => {
            let s = panel(16, 12, 336, 188, "THROUGH SQS", "g") + panel(368, 12, 336, 188, "THROUGH DYNAMODB", "r");
            [[36, "queue", "g"], [388, "table", "r"]].forEach(([x, name, k]) => {
                s += card(x, 62, 100, 44, name, "b") + card(x + 196, 62, 100, 44, "function", "p");
                s += arr(x + 104, 74, x + 192, 74, k) + arr(x + 192, 94, x + 104, 94, k);
            });
            s += mid(184, 150, "stopped after about 16 calls", "g") + mid(184, 176, "RecursiveInvocationsDropped", "");
            s += mid(536, 150, "not detected: keeps running", "r") + mid(536, 176, "alarm on invocations and cost", "");
            return s;
        }, "To stop a runaway now, set reserved concurrency to 0", "r"),

        /* ==== 41. API Gateway */
        "t41-products": diagram("Pick the Product by the Features You Cannot Live Without", 300, () => {
            const col = (x, title, price, lines, k) => {
                let s = panel(x, 12, 220, 228, title, k) + pill(x + 14, 46, 192, 26, price, k, 11);
                lines.forEach((line, i) => { s += note(x + 16, 100 + i * 24, line, ""); });
                return s;
            };
            return col(16, "HTTP API", "$1.00 per million", ["JWT, IAM, Lambda auth", "CORS setting", "auto-deploy", "route throttling", "choose this first"], "g")
                + col(250, "REST API", "$3.50 per million", ["API keys, usage plans", "validation, caching", "WAF, resource policy", "private and edge types", "canary, execution logs"], "p")
                + col(484, "WebSocket API", "$1.00 per million messages", ["stays connected", "server can push", "$connect, $disconnect", "2 h max, 10 min idle", "128 KB messages"], "b");
        }, "Both HTTP and REST APIs serve HTTP; they differ in features and price", "g"),

        "t41-path": diagram("One Request Crosses Four Gates Before Your Code Runs", 290, () => {
            let s = card2(16, 92, 92, 52, "Client", "GET /parcels", "b");
            s += nest(134, 16, 420, 170, "API Gateway: kitepost-api", "p");
            [["Route", "most specific"], ["Throttle", "token bucket"], ["Authoriser", "who calls?"], ["Integration", "AWS_PROXY"]].forEach(([a, b], i) => {
                const x = 146 + i * 102;
                s += card2(x, 92, 86, 52, a, b, i === 3 ? "a" : "p");
                if (i < 3) s += arr(x + 86, 118, x + 99, 118, "a");
            });
            s += card2(588, 92, 116, 52, "Lambda", "get-parcel", "g");
            s += arr(108, 118, 142, 118, "a") + link(538, 118, 584, 118, "event", "a");
            s += curve("M 646 148 L 646 212 L 62 212 L 62 150", "g");
            s += mid(354, 204, "response: statusCode, headers, body (a string)", "g", 10.5);
            s += mid(294, 66, "may answer 404 or 429", "r", 10) + mid(394, 172, "may answer 401 or 403", "r", 10);
            return s;
        }, "A request refused at a gate never reaches the function and leaves no function log", "r"),

        "t41-stages": diagram("A Stage Points at a Snapshot, and a Canary Splits Its Traffic", 300, () => {
            let s = card2(24, 100, 130, 52, "REST API", "your draft", "s");
            s += state(286, 46, 150, 44, "Deployment 7", "old snapshot", "b");
            s += state(286, 166, 150, 44, "Deployment 8", "new snapshot", "a");
            s += arr(158, 116, 282, 72, "s") + link(158, 138, 282, 184, "deploy", "a");
            s += card2(562, 46, 140, 44, "Stage prod", "/prod", "g") + card2(562, 166, 140, 44, "Stage dev", "/dev", "p");
            s += link(558, 68, 440, 68, "90%", "g");
            s += curve("M 562 82 L 500 82 L 500 176 L 440 176", "a", "5 4") + note(508, 122, "canary 10%", "a");
            s += link(558, 196, 440, 196, "100%", "p");
            return s + mid(360, 238, "Editing the draft changes no stage until you deploy (REST)");
        }, "A bad deployment reaches 1 request in 10, and you can drop it without a redeploy", "a"),

        "t41-throttle": diagram("Limits Stack from the Caller Inwards", 300, () => {
            const rows = [
                [16, 688, "AWS Regional limit: set by AWS for everyone", "s"],
                [70, 580, "Account: 10,000 rps, burst 5,000, shared by all APIs", "p"],
                [124, 472, "Stage and route: lookup 500 rps, burst 1,000", "a"],
                [178, 364, "Usage plan per key: 50 rps (REST only)", "b"],
            ];
            let s = "";
            rows.forEach(([y, w, label, k]) => { s += card((720 - w) / 2, y, w, 40, label, k, 11.5); });
            s += arr(30, 214, 30, 66, "r") + note(40, 140, "429", "r");
            return s + mid(360, 236, "checked from the bottom row up", "");
        }, "Set a route limit so one noisy route cannot drain the bucket that every API shares", "a"),

        "t41-authorizers": diagram("Choose the Authoriser by What the Caller Holds", 290, () => {
            let s = card2(254, 14, 212, 50, "What does the caller send?", "with each request", "s");
            const opts = [[16, "AWS credentials", "IAM (SigV4)", "execute-api:Invoke", "b"],
                [256, "A signed JWT", "JWT authoriser", "iss, aud, exp, scope", "g"],
                [496, "Anything else", "Lambda authoriser", "your code decides", "p"]];
            opts.forEach(([x, has, name, detail, k]) => {
                s += curve(`M 360 66 L 360 86 L ${x + 104} 86 L ${x + 104} 106`, k);
                s += card(x, 110, 208, 36, has, k, 11.5);
                s += arr(x + 104, 148, x + 104, 168, k) + card2(x, 172, 208, 50, name, detail, k);
            });
            return s;
        }, "An API key is none of these: it counts usage and proves nothing", "r"),

        "t41-cors": diagram("The Browser Asks First, Then Reads Only What Is Allowed", 310, () => {
            let s = lanes([[120, "Browser"], [400, "kitepost-api", "p"], [620, "get-parcel", "g"]], 248);
            s += msg(120, 400, 82, "OPTIONS (preflight)", "a");
            s += msg(400, 120, 118, "allow origin, methods, headers", "p", "5 4");
            s += msg(120, 400, 154, "GET + Origin", "a");
            s += msg(400, 620, 186, "event", "b");
            s += msg(620, 400, 214, "200 + body", "g", "5 4");
            s += msg(400, 120, 242, "200 + Allow-Origin", "g", "5 4");
            return s;
        }, "An HTTP API answers the preflight itself: the function never sees OPTIONS", "p"),

        "t41-timeouts": diagram("How Long the Front Door Waits", 260, () => {
            return hbars(24, 34, 560, [
                ["REST API", 29, "a", "29 s (can be raised)"],
                ["HTTP API", 30, "r", "30 s (fixed)"],
                ["ALB idle default", 60, "b", "60 s (can be raised)"],
                ["REST streaming", 900, "g", "900 s"],
            ], { max: 1250, labelW: 140, row: 40 });
        }, "A 4-minute export does not fit a buffered call: return 202 and use a queue", "a"),

        "t41-errors": diagram("The Status Code Tells You Which Gate to Inspect", 310, () => {
            const rows = [["401 / 403", "authoriser, policy, WAF, API key", "p"], ["429", "throttle or usage plan quota", "a"],
                ["500", "cannot invoke: permission, Lambda throttle", "r"], ["502", "function failed or wrong shape", "r"],
                ["504", "REST: integration too slow or failed", "s"]];
            let s = "";
            rows.forEach(([code, cause, k], i) => {
                const y = 14 + i * 49;
                s += card(120, y, 110, 38, code, k, 13) + arr(234, y + 19, 290, y + 19, k) + card(294, y, 400, 38, cause, k, 11.5);
            });
            s += note(16, 58, "gateway", "p") + note(16, 184, "backend side", "r");
            return s;
        }, "401, 403 and 429 never reach your code, so look in the access log, not the function log", "b"),

        /* ==== 42. Cognito: Sign-In for Your Users */
        "t42-two-halves": diagram("A User Pool Gives Tokens, an Identity Pool Gives AWS Keys", 300, () => {
            let s = nest(16, 38, 336, 200, "User pool: who is this?", "b") + nest(368, 38, 336, 200, "Identity pool: what in AWS?", "p");
            s += card2(32, 76, 120, 48, "Shop user", "signs in", "b") + card2(216, 76, 120, 48, "User pool", "3 tokens", "b");
            s += link(154, 100, 212, 100, "password", "b");
            s += card2(216, 168, 120, 48, "Your API", "checks token", "g");
            s += arr(276, 126, 276, 164, "g") + note(266, 150, "access token", "", "end", 9.6);
            s += card2(384, 76, 128, 48, "Identity pool", "no passwords", "p") + card2(560, 76, 128, 48, "AWS keys", "for 1 hour", "a");
            s += arr(338, 100, 380, 100, "p") + arr(514, 100, 556, 100, "a");
            s += note(360, 26, "ID token", "p", "middle", 9.6) + arr(360, 32, 360, 96, "p", "3 3");
            s += card2(560, 168, 128, 48, "Amazon S3", "upload photo", "g") + arr(624, 126, 624, 164, "a");
            return s;
        }, "Most web apps need only the left half; the right half is for direct AWS calls", "b"),

        "t42-tokens": diagram("Three Tokens, Three Jobs, Three Lifetimes", 286, () => {
            let s = "";
            [["ID token", "who the user is", "email, aud", "for your app", "1 hour (5 min to 1 day)", "b"],
             ["Access token", "what is allowed", "scope, client_id", "for your API", "1 hour (5 min to 1 day)", "a"],
             ["Refresh token", "get new tokens", "no new sign-in", "only to Cognito", "30 days (1 h to 10 y)", "p"]].forEach(([name, job, claims, to, life, k], i) => {
                const x = 16 + i * 234;
                s += panel(x, 14, 220, 214, name.toUpperCase(), k) + mid(x + 110, 66, job, k, 11.5) + mid(x + 110, 92, claims, "", 10.4);
                s += pill(x + 30, 112, 160, 30, to, k, 10.6) + mid(x + 110, 176, "default life", "", 9.6) + mid(x + 110, 198, life, k, 10.8);
            });
            return s;
        }, "Send the access token to APIs; keep the refresh token away from them", "a"),

        "t42-checks": diagram("Five Checks Before You Trust One Claim", 290, () => {
            let s = "";
            const checks = [["Signature", "key by kid"], ["Issuer", "iss = pool"], ["App client", "client_id"], ["Purpose", "token_use"], ["Time", "exp ahead"]];
            checks.forEach(([name, sub], i) => {
                const x = 16 + i * 141;
                s += card2(x, 58, 124, 52, `${i + 1} ${name}`, sub, "p");
                if (i < 4) s += arr(x + 126, 84, x + 137, 84, "p");
                s += arr(x + 62, 112, x + 62, 150, "r", "5 4");
            });
            s += card(16, 154, 688, 34, "any check fails: 401, and nothing in the token is used", "r", 11);
            s += note(16, 34, "token arrives", "b") + arr(78, 40, 78, 54, "b");
            s += card(520, 198, 164, 32, "all pass", "g", 11.5) + curve("M 706 84 L 712 84 L 712 214 L 688 214", "g");
            return s + note(508, 219, "then read scope and cognito:groups", "g", "end");
        }, "Decoding is not checking: an edited token decodes fine and fails the signature", "r"),

        "t42-doors": diagram("The API Checks a Token, the Load Balancer Runs the Sign-In", 310, () => {
            let s = nest(16, 14, 688, 104, "api.kitepost.example", "a") + nest(16, 130, 688, 122, "portal.kitepost.example", "b");
            s += card2(30, 50, 130, 48, "Phone app", "has a token", "b") + link(162, 74, 298, 74, "access token", "a");
            s += card2(302, 50, 130, 48, "API Gateway", "JWT authorizer", "a") + link(434, 74, 556, 74, "claims", "g");
            s += card2(560, 50, 130, 48, "Function", "trusts claims", "g");
            s += card2(30, 172, 130, 48, "Browser", "no token yet", "b") + link(162, 196, 298, 196, "HTTPS", "b");
            s += card2(302, 172, 130, 48, "portal-alb", "session cookie", "a") + link(434, 196, 556, 196, "signed claims", "g");
            s += card2(560, 172, 130, 48, "Portal app", "verifies signer", "g");
            s += card(304, 224, 126, 22, "Cognito sign-in", "p", 9.6) + seg(367, 221, 367, 224, "p");
            return s;
        }, "Both doors check before your code runs; the app must still check who may see what", "a"),

        "t42-identity": diagram("One Token In, One Role Out", 300, () => {
            let s = card2(16, 92, 116, 52, "Driver app", "ID token", "b") + link(134, 118, 200, 118, "GetId", "b");
            s += card2(204, 92, 130, 52, "Identity pool", "picks a role", "p");
            s += card2(410, 36, 150, 52, "Signed-in role", "upload photos", "g") + card2(410, 164, 150, 52, "Guest role", "almost nothing", "s");
            s += curve("M 336 106 L 372 106 L 372 62 L 406 62", "g") + curve("M 336 130 L 372 130 L 372 190 L 406 190", "s", "5 4");
            s += note(380, 100, "token", "g", "start", 9.6) + note(380, 160, "no token", "", "start", 9.6);
            s += card2(596, 36, 108, 52, "AWS keys", "1 hour", "a") + arr(562, 62, 592, 62, "a");
            s += card2(596, 164, 108, 52, "Amazon S3", "PutObject", "a") + arr(650, 90, 650, 160, "a");
            return s + note(204, 232, "trust policy: aud = this pool, amr = authenticated", "p");
        }, "The device never holds long-lived keys; the role decides what the keys can do", "g"),

        "t42-federation": diagram("Many Ways In, One Kind of Token Out", 290, () => {
            let s = "";
            [["Local password", "Birchwood user", 24], ["Google", "social", 92], ["Company SAML", "Oakline staff", 160]].forEach(([a, b, y]) => {
                s += card2(16, y, 150, 50, a, b, "b") + curve(`M 168 ${y + 25} L 210 ${y + 25} L 210 117 L 262 117`, "b");
            });
            s += card2(266, 86, 160, 62, "User pool", "maps to one profile", "p") + link(428, 117, 530, 117, "same tokens", "a");
            s += card2(534, 86, 170, 62, "Kitepost API", "trusts one issuer", "g");
            return s + mid(346, 176, "MFA of a federated user: the provider's job", "", 10);
        }, "Adding a provider changes the pool, not the API that checks the tokens", "p"),

        "t42-price": diagram("200,000 Users a Month: the Plan Sets the Bill", 250, () => {
            let s = hbars(40, 40, 520, [["Lite", 955, "g", "$955"], ["Essentials", 2850, "a", "$2,850"], ["Plus", 4000, "p", "$4,000"]], { labelW: 110, row: 40, max: 4000 });
            return s + note(40, 180, "Lite and Essentials: first 10,000 users free. Plus: no free tier.", "");
        }, "You pay per active user, so ask first who really needs an account", "a"),

        /* ==== 43. Choosing a Compute Service */
        "t43-limits": diagram("Run Time Rules Some Services Out", 330, () => {
            let s = note(24, 46, "longest time one run may last", "");
            const rows = [
                ["Event Function", "30 minutes", 70, "r"],
                ["Lambda Managed Instances", "90 minutes, async and queue calls", 120, "a"],
                ["ECS Managed Instances", "machine replaced after about 14 days", 250, "a"],
                ["durable function", "1 year, mostly waiting; each call still 30 min", 320, "p"],
                ["Fargate task", "no fixed limit; AWS may retire a task", 420, "g"],
                ["Batch job", "no timeout unless you set one", 420, "g"],
            ];
            rows.forEach(([name, text, width, k], i) => {
                const y = 58 + i * 36;
                s += note(24, y + 17, name, "", "start", 11) + box(200, y + 2, width, 22, k);
                if (width < 200) s += note(208 + width, y + 17, text, "", "start", 10.5);
                else s += mid(200 + width / 2, y + 17, text, "w", 10.2);
            });
            return s;
        }, "A 40-minute job cannot be one Event Function call, whatever the price", "r"),

        "t43-ladder": diagram("Each Step Right Hands AWS One More Job", 300, () => {
            const columns = [["EC2", "b"], ["Managed Inst.", "b"], ["Fargate", "g"], ["Lambda", "g"]];
            const jobs = [
                ["your code", ["you", "you", "you", "you"]],
                ["scaling rules", ["you", "you", "you", "AWS"]],
                ["OS patching", ["you", "AWS", "AWS", "AWS"]],
                ["pick machines", ["you", "shared", "AWS", "AWS"]],
            ];
            let s = "";
            columns.forEach(([name, k], i) => { s += card(152 + i * 138, 40, 130, 30, name, k); });
            jobs.forEach(([job, who], row) => {
                const y = 82 + row * 36;
                s += note(24, y + 19, job, "", "start", 11.5);
                who.forEach((owner, i) => {
                    s += pill(172 + i * 138, y + 2, 90, 26, owner, owner === "you" ? "a" : owner === "AWS" ? "g" : "p");
                });
            });
            s += arr(160, 242, 690, 242, "s") + mid(425, 233, "less of your work, less of your control", "");
            return s;
        }, "Less work to run it also means less control over how it runs", "g"),

        "t43-containers": diagram("Choose an Orchestrator, Then Capacity", 320, () => {
            let s = nest(16, 38, 500, 100, "1. orchestrator: who keeps containers running", "p");
            s += card2(36, 72, 220, 50, "ECS", "AWS-native, less to run", "p") + card2(276, 72, 220, 50, "EKS", "Kubernetes API and tools", "p");
            s += nest(16, 176, 688, 82, "2. capacity: where they run", "b");
            s += card2(36, 206, 196, 42, "Fargate", "no servers, no GPU", "g");
            s += card2(250, 206, 214, 42, "Managed Instances", "AWS runs your EC2", "b");
            s += card2(482, 206, 204, 42, "your own EC2", "full control", "b");
            s += arr(380, 140, 380, 172, "p") + note(392, 154, "then", "p");
            s += card2(544, 56, 160, 66, "Express Mode", "ECS web app, one call", "a");
            s += note(546, 142, "shortcut: a Fargate", "a") + note(546, 157, "service plus its ALB", "a");
            return s;
        }, "EKS also charges $73 a month per cluster before any work runs", "p"),

        "t43-batch": diagram("A Queue Holds Jobs Until Capacity Exists", 300, () => {
            let s = card2(16, 100, 132, 54, "submit", "array size 3", "a");
            s += card2(190, 100, 132, 54, "job queue", "priority 1", "p");
            s += nest(364, 46, 340, 182, "compute environment: Fargate, max 12 vCPU", "b");
            ["index 0: DEP-CMH", "index 1: DEP-PIT", "index 2: DEP-CLE"].forEach((text, i) => {
                s += card2(440, 76 + i * 48, 210, 40, text, "4 vCPU, 8 GB", "g");
            });
            s += link(152, 127, 186, 127, "", "a") + link(326, 127, 360, 127, "", "p");
            s += card2(16, 182, 306, 46, "job definition", "image route-planner, 4 vCPU, 2 attempts", "s");
            s += arr(256, 180, 256, 158, "s", "5 4");
            return s;
        }, "No room in the compute environment or quota means the job stays RUNNABLE", "a"),

        "t43-crossover": diagram("The Cheaper Side Changes With the Load", 300, () => {
            const max = 100;
            let s = axis(80, 204, 280, 150, { max, ticks: [25, 50, 75, 100], unit: "", yLabel: "$ a month", xLabel: "normal: 14.4 M" });
            s += bars(80, 204, 280, 150, [["Lambda", 19.68, "g", "$19.68"], ["Fargate", 51.24, "s", "$51.24"]], max);
            s += axis(420, 204, 280, 150, { max, ticks: [25, 50, 75, 100], unit: "", yLabel: "$ a month", xLabel: "peak: 72 M" });
            s += bars(420, 204, 280, 150, [["Lambda", 98.4, "r", "$98.40"], ["Fargate", 51.24, "g", "$51.24"]], max);
            return s;
        }, "Equal at about 37 million requests a month, with these sizes and prices", "a"),

        "t43-migrate": diagram("Keep the Logic Apart From the Wrapper", 280, () => {
            let s = nest(16, 44, 300, 150, "today: Lambda", "p");
            s += card2(36, 76, 260, 42, "handler(event)", "reads pathParameters", "p");
            s += card2(36, 138, 260, 42, "describeParcel", "the business rule", "g");
            s += arr(166, 120, 166, 134, "p");
            s += nest(404, 44, 300, 150, "later: container", "b");
            s += card2(424, 76, 260, 42, "web server route", "reads the URL", "b");
            s += card2(424, 138, 260, 42, "describeParcel", "the same code", "g");
            s += arr(554, 120, 554, 134, "b");
            s += link(320, 159, 400, 159, "unchanged", "g");
            return s;
        }, "Only the thin outer layer is rewritten when the service changes", "g"),

        "t43-decide": diagram("Ask Hard Limits First, Price Last", 330, () => {
            let s = card(20, 56, 180, 40, "needs the OS or GPU?", "p") + card(270, 56, 180, 40, "does the work end?", "p") + card(520, 56, 180, 40, "over 30 minutes?", "p");
            s += link(204, 76, 266, 76, "no", "p") + link(454, 76, 516, 76, "yes", "p");
            s += link(110, 100, 110, 176, "yes", "a") + link(360, 100, 360, 176, "no", "a");
            s += card2(20, 180, 180, 50, "EC2", "or Managed Instances", "b");
            s += card2(270, 180, 180, 50, "containers or Lambda", "a service that waits", "g");
            s += link(570, 100, 530, 176, "yes", "a") + link(650, 100, 650, 176, "no", "a");
            s += card2(470, 180, 112, 50, "Batch", "or a task", "g") + card2(596, 180, 108, 50, "Lambda", "event call", "g");
            s += mid(360, 256, "then compare the whole monthly bill at normal and peak load", "", 11.5);
            return s;
        }, "A limit removes a choice; price only ranks the choices that are left", "p"),

        "t43-beanstalk": diagram("The Policy Decides How Much Stays Up", 300, () => {
            const rows = [
                ["AllAtOnce", 0, 0, "0 serving"],
                ["Rolling", 2, 0, "2 serving"],
                ["ExtraBatch", 4, 0, "4 serving"],
                ["Immutable", 4, 4, "4 serving, 4 new"],
            ];
            let s = note(24, 46, "lowest serving capacity during a deployment of 4", "");
            rows.forEach(([name, serving, extra, label], i) => {
                const y = 60 + i * 44;
                s += note(24, y + 20, name, "", "start", 11.5);
                for (let n = 0; n < 4; n++) s += box(130 + n * 40, y + 4, 32, 26, n < serving ? "g" : "r");
                for (let n = 0; n < extra; n++) s += box(320 + n * 40, y + 4, 32, 26, "b");
                s += note(500, y + 22, label, "", "start", 11.5);
            });
            s += note(130, 244, "green serving, red out", "") + note(320, 244, "blue: new set", "b");
            return s;
        }, "Full capacity during a deployment costs extra instances for a while", "g"),

        /* ==== 44. S3 Data Management: Storage Classes, Lifecycle, Versioning and Replication */
        "t44-classes": diagram("Each Cheaper Class Adds a Condition", 344, () => {
            let s = nest(16, 10, 688, 188, "Read at once: milliseconds", "g") + nest(16, 206, 688, 82, "Restore first: minutes to 48 hours", "a");
            const head = (y) => note(34, y, "class", "") + mid(318, y, "$ per GB-month", "") + mid(448, y, "minimum days", "") + mid(568, y, "minimum size", "") + mid(662, y, "zones", "");
            const row = (y, name, price, days, size, zones, k) => pill(32, y - 13, 222, 21, name, k, 10.4) + mid(318, y + 1, price, "w", 10.6) + mid(448, y + 1, days, "w", 10.6) + mid(568, y + 1, size, "w", 10.6) + mid(662, y + 1, zones, "w", 10.6);
            s += head(48);
            s += row(70, "Standard", "$0.023", "none", "none", "3+", "b");
            s += row(96, "Intelligent-Tiering", "$0.023 → 0.004", "none", "none", "3+", "b");
            s += row(122, "Standard-IA", "$0.0125", "30", "128 KB", "3+", "p");
            s += row(148, "One Zone-IA", "$0.01", "30", "128 KB", "1", "r");
            s += row(174, "Glacier Instant Retrieval", "$0.004", "90", "128 KB", "3+", "p");
            s += row(244, "Glacier Flexible Retrieval", "$0.0036", "90", "+40 KB", "3+", "a");
            s += row(270, "Glacier Deep Archive", "$0.00099", "180", "+40 KB", "3+", "a");
            return s;
        }, "Lower price per GB means more days, bytes, fees or waiting that you must accept", "p"),

        "t44-it": diagram("Down With Silence, Up With One Read", 330, () => {
            let s = nest(16, 10, 688, 112, "Automatic, read in milliseconds", "g");
            s += state(34, 50, 170, 44, "Frequent Access", "$0.023", "b") + state(274, 50, 170, 44, "Infrequent Access", "$0.0125", "p") + state(514, 50, 174, 44, "Archive Instant", "$0.004", "p");
            s += link(208, 72, 270, 72, "30 days", "s") + link(448, 72, 510, 72, "90 days", "s");
            s += nest(16, 182, 688, 88, "Optional, you switch them on: restore before reading", "a", "5 4");
            s += state(274, 214, 170, 44, "Archive Access", "$0.0036, from 90 d", "a") + state(514, 214, 174, 44, "Deep Archive Access", "$0.00099, from 180 d", "a");
            s += arr(601, 126, 601, 178, "a", "5 4") + note(470, 156, "longer silence", "a") + arr(448, 236, 510, 236, "a", "5 4");
            s += curve("M 570 98 L 570 108 L 119 108 L 119 98", "g") + patch(250, 100, 190, 16) + mid(345, 112, "one GetObject: back up", "g", 10);
            return s + mid(150, 148, "days are counted", "") + mid(150, 164, "from the last access", "");
        }, "No retrieval fee, but $0.0025 per 1,000 objects a month to watch them", "g"),

        "t44-waterfall": diagram("Lifecycle Only Moves Objects Down", 336, () => {
            const names = [["Standard", "b"], ["Standard-IA", "p"], ["Intelligent-Tiering", "p"], ["One Zone-IA", "r"], ["Glacier Instant", "p"], ["Glacier Flexible", "a"], ["Deep Archive", "a"]];
            const exits = ["to all six below", "to all five below", "One Zone-IA and Glaciers", "Flexible or Deep only", "Flexible or Deep only", "Deep Archive only", "no way out"];
            let s = "";
            names.forEach(([name, k], i) => {
                const x = 16 + i * 46, y = 12 + i * 38;
                s += card(x, y, 176, 30, name, k, 10.8) + note(x + 188, y + 19, exits[i], "");
                if (i < 6) s += curve(`M ${x + 20} ${y + 33} L ${x + 20} ${y + 53} L ${x + 42} ${y + 53}`, "s");
            });
            s += arr(692, 250, 692, 40, "r", "5 4") + note(540, 80, "up: never by rule", "r") + note(540, 98, "restore, then copy", "");
            return s;
        }, "To bring data back to a warmer class you copy it yourself", "r"),

        "t44-lock": diagram("Who Can Destroy a Locked Version", 300, () => {
            const col = (x, title, k, lines, who, whoKind) => {
                let s = panel(x, 12, 220, 228, title, k);
                lines.forEach((line, i) => { s += mid(x + 110, 66 + i * 20, line, "w", 10.4); });
                s += card2(x + 18, 160, 184, 56, who[0], who[1], whoKind);
                return s;
            };
            return col(16, "GOVERNANCE", "a", ["ends on a date", "may be lengthened", "header can bypass it"], ["may delete", "s3:BypassGovernanceRetention"], "a")
                + col(250, "COMPLIANCE", "r", ["ends on a date", "may be lengthened", "cannot be shortened"], ["nobody", "not even the root user"], "r")
                + col(484, "LEGAL HOLD", "p", ["no end date", "apart from retention", "bypass has no effect"], ["whoever can remove it", "s3:PutObjectLegalHold"], "p");
        }, "Try governance first: a compliance lock cannot be taken back", "r"),

        "t44-replication": diagram("Copies New Writes, Not Your Deletes or Your Past", 320, () => {
            let s = nest(16, 10, 270, 250, "us-east-1: photo bucket", "b") + nest(434, 10, 270, 250, "us-west-2: replica", "g");
            s += card2(36, 46, 230, 44, "new photo version", "written after the rule", "b") + card2(454, 46, 230, 44, "REPLICA", "same version ID", "g");
            s += link(270, 68, 450, 68, "copied, later", "g");
            s += card2(36, 108, 230, 40, "older photos", "from before the rule", "s") + card2(36, 156, 230, 40, "delete with a version ID", "permanent", "r") + card2(36, 204, 230, 40, "lifecycle actions", "expire, transition", "s");
            [128, 176, 224].forEach((y) => { s += seg(270, y, 330, y, "r", "5 4") + note(338, y + 4, "✕ stays", "r"); });
            s += card2(454, 108, 230, 40, "no delete arrives", "the copy survives", "g") + card2(454, 180, 230, 56, "needs its own rule", "to expire at day 548", "a");
            return s;
        }, "A replica protects against losing a Region, not against every mistake", "a"),

        "t44-restore": diagram("The Cheaper the Archive, the Longer the Wait", 290, () => {
            return note(16, 24, "Longest typical restore time, in hours (objects under 250 MB)", "")
                + hbars(16, 40, 640, [["Flexible, Expedited", 0.1, "g", "5 min"], ["Flexible, Standard", 5, "a", "5 h"], ["Flexible, Bulk (free)", 12, "a", "12 h"], ["Deep, Standard", 12, "p", "12 h"], ["Deep, Bulk", 48, "r", "48 h"]], { max: 48, labelW: 150, row: 34 })
                + note(16, 232, "Deep Archive has no Expedited tier. Glacier Instant Retrieval needs no restore.", "");
        }, "Start the restore early: the wait is part of your recovery time", "a"),

        "t44-batch": diagram("List Once, Then Act on the List", 270, () => {
            let s = card2(16, 40, 150, 56, "Labels bucket", "millions of keys", "b") + card2(232, 40, 150, 56, "Inventory report", "daily or weekly", "p")
                + card2(448, 40, 256, 56, "Manifest (CSV)", "the objects to act on", "p");
            s += link(170, 68, 228, 68, "lists", "b") + link(386, 68, 444, 68, "filter", "p");
            s += card2(448, 156, 256, 56, "Batch Operations job", "one operation: copy, restore, tag", "a") + card2(120, 156, 250, 56, "Completion report", "what failed, and why", "g");
            s += link(576, 100, 576, 152, "", "p") + note(584, 130, "input", "") + link(444, 184, 374, 184, "writes", "g");
            return s;
        }, "No delete operation exists in Batch: deletion is lifecycle's job", "p"),

        "t44-backfill": diagram("Old Objects Need Their Own Trip", 290, () => {
            let s = lanes([[120, "us-east-1"], [380, "S3", "p"], [620, "us-west-2", "g"]], 228);
            s += note(250, 70, "rule switched on", "a") + seg(20, 80, 700, 80, "a", "5 4");
            s += msg(120, 380, 106, "new PUT", "b") + msg(380, 620, 132, "live rule copies it", "g");
            s += msg(120, 380, 178, "Batch Replication job", "a") + msg(380, 620, 204, "old and FAILED objects", "a");
            s += note(140, 150, "written before the rule:", "") + note(140, 228, "waits until a job runs", "");
            return s;
        }, "After adding a rule, decide at once whether to backfill what already exists", "a"),

        /* ==== 45. S3 Security and Access Control */
        "t45-gates": diagram("A Request Passes Every Gate or Stops at One", 300, () => {
            let s = card2(16, 76, 90, 52, "Request", "GetObject", "b");
            const gates = [[122, "Org rules", "SCP, RCP"], [222, "Caller", "IAM policy"], [322, "Network", "endpoint"], [422, "Bucket", "policy, BPA"], [522, "Key", "if SSE-KMS"]];
            gates.forEach(([x, name, sub]) => {
                s += card2(x, 76, 84, 52, name, sub, "p") + seg(x + 42, 130, x + 42, 164, "r", "4 3");
            });
            [106, 206, 306, 406, 506].forEach((x) => { s += arr(x + 1, 102, x + 14, 102, "a"); });
            s += arr(608, 102, 620, 102, "g") + card(624, 82, 80, 40, "200 OK", "g");
            s += seg(164, 164, 564, 164, "r", "4 3") + arr(364, 164, 364, 184, "r") + card(294, 188, 140, 40, "403 AccessDenied", "r", 11);
            s += mid(360, 52, "an explicit Deny, or a needed Allow that is missing, ends the request", "");
            return s;
        }, "Deny anywhere wins; every side that needs an Allow must give one", "p"),

        "t45-bpa": diagram("Two Settings Stop New Mistakes, Two Disarm Old Ones", 290, () => {
            let s = mid(270, 50, "new requests are refused", "") + mid(540, 50, "existing grants lose effect", "");
            s += card(16, 66, 96, 70, "ACLs", "s") + card(16, 148, 96, 70, "Policies", "s");
            s += card2(132, 66, 270, 70, "BlockPublicAcls", "a public ACL upload fails", "a");
            s += card2(416, 66, 288, 70, "IgnorePublicAcls", "old public ACLs are ignored", "g");
            s += card2(132, 148, 270, 70, "BlockPublicPolicy", "saving a public policy fails", "a");
            s += card2(416, 148, 288, 70, "RestrictPublicBuckets", "only AWS services and owner account", "g");
            return s;
        }, "None of the four deletes a policy or ACL: switch one off and the old grant is back", "a"),

        "t45-oac": diagram("The Bucket Answers CloudFront and Nobody Else", 270, () => {
            let s = card2(16, 60, 112, 52, "Visitor", "browser", "b") + link(130, 86, 236, 86, "HTTPS", "a");
            s += card2(240, 60, 180, 52, "CloudFront", "E1KITEPOSTWEB", "p") + link(422, 86, 526, 86, "signed (OAC)", "g");
            s += card2(530, 60, 174, 52, "Private bucket", "kitepost-web-…", "g");
            s += card2(16, 160, 112, 52, "Anyone", "direct URL", "s");
            s += curve("M 130 186 L 617 186 L 617 116", "r", "5 4") + mid(330, 178, "straight to the bucket: 403", "r");
            s += mid(360, 140, "policy: Allow cloudfront.amazonaws.com when AWS:SourceArn is this distribution", "", 10);
            return s;
        }, "Block Public Access stays on: a service limited by source ARN is not public", "g"),

        "t45-access-points": diagram("One Bucket, a Separate Door for Each Job", 290, () => {
            let s = card2(16, 52, 124, 48, "Claims team", "reads", "b") + card2(16, 160, 124, 48, "Upload function", "writes", "b");
            s += nest(236, 40, 200, 74, "access point", "p") + card2(248, 66, 176, 38, "pod-claims", "", "p");
            s += nest(236, 148, 200, 74, "access point, VPC only", "p") + card2(248, 174, 176, 38, "pod-drivers", "", "p");
            s += link(142, 76, 232, 76, "policy A", "a") + link(142, 184, 232, 184, "policy B", "a");
            s += card2(528, 100, 176, 60, "Photo bucket", "delegates to doors", "g");
            s += curve("M 438 76 L 480 76 L 480 118 L 524 118", "g") + curve("M 438 184 L 480 184 L 480 142 L 524 142", "g");
            return s;
        }, "Both the door's policy and the bucket's policy must allow; the bucket name still works", "p"),

        "t45-encryption": diagram("SSE-KMS Adds a Second Permission to Every Read", 290, () => {
            let s = panel(16, 36, 336, 196, "SSE-S3 (default)", "g") + panel(368, 36, 336, 196, "SSE-KMS", "a");
            s += card2(34, 80, 120, 46, "Reader", "s3:GetObject", "b") + link(156, 103, 208, 103, "", "g") + card2(212, 80, 124, 46, "S3 decrypts", "own keys", "g");
            s += card2(34, 160, 302, 46, "Result: plain bytes", "one permission is enough", "g") + arr(274, 128, 274, 156, "g");
            s += card2(386, 80, 120, 46, "Reader", "s3:GetObject", "b") + link(508, 103, 560, 103, "", "a") + card2(564, 80, 122, 46, "KMS key", "kms:Decrypt", "a");
            s += card2(386, 160, 300, 46, "Result: plain bytes or 403", "both permissions are needed", "a") + arr(625, 128, 625, 156, "a");
            return s;
        }, "Writers need kms:GenerateDataKey, readers kms:Decrypt; aws/s3 cannot be shared", "a"),

        "t45-expiry": diagram("A Link Dies with the Credentials That Signed It", 270, () => {
            let s = note(16, 52, "longest life of a presigned URL, in hours", "");
            s += hbars(16, 72, 688, [["IAM user keys", 168, "r", "168 h (7 days)"], ["S3 console", 12, "a", "12 h"], ["EC2 instance role", 6, "b", "about 6 h"], ["Role session (default)", 1, "g", "1 h"]], { labelW: 160, max: 200, row: 32 });
            return s;
        }, "Ask for less than the limit: minutes, and sign at the moment of use", "b"),

        "t45-403": diagram("The Error Text Tells You Where to Look", 300, () => {
            let s = card(270, 40, 180, 40, "403 AccessDenied", "r");
            s += curve("M 300 82 L 300 100 L 124 100 L 124 118", "a") + arr(360, 82, 360, 118, "a") + curve("M 420 82 L 420 100 L 596 100 L 596 118", "a");
            s += card2(24, 122, 200, 52, "explicit deny in …", "a Deny matched", "p") + card2(260, 122, 200, 52, "because no … allows", "an Allow is missing", "p");
            s += card2(496, 122, 200, 52, "no policy named", "check further", "p");
            s += arr(124, 176, 124, 196, "g") + arr(360, 176, 360, 196, "g") + arr(596, 176, 596, 196, "g");
            s += card2(24, 200, 200, 48, "Edit that Deny", "or the request", "g") + card2(260, 200, 200, 48, "Add the Allow", "on the named side", "g");
            s += card2(496, 200, 200, 48, "Key, KMS, owner", "missing key + no list", "g");
            return s;
        }, "Without s3:ListBucket a key that does not exist also answers 403", "r"),

        "t45-logs": diagram("Data Events Are for Evidence, Access Logs for Traffic", 290, () => {
            let s = panel(16, 36, 336, 196, "CloudTrail data events", "b") + panel(368, 36, 336, 196, "Server access logs", "s");
            [["off until a trail selects them", "b"], ["$0.10 per 100,000 events", "a"], ["to S3, also another account", "b"], ["says who signed the call", "b"]].forEach(([text, k], i) => {
                s += card(34, 72 + i * 38, 300, 30, text, k, 10.5);
            });
            [["off until set on the bucket", "s"], ["delivery to S3 has no charge", "g"], ["within a few hours", "s"], ["best effort: may miss records", "r"]].forEach(([text, k], i) => {
                s += card(386, 72 + i * 38, 300, 30, text, k, 10.5);
            });
            return s;
        }, "Neither one records the past: switch logging on before you need it", "b"),

        /* ==== 46. S3 Performance, Uploads, Events and Websites */
        "t46-prefix": diagram("Spread the First Characters to Spread the Load", 290, () => {
            let s = panel(14, 36, 336, 190, "DATE KEYS: ONE PREFIX", "r");
            s += card2(30, 70, 140, 40, "2026/12/02/…", "today's photo", "b") + card2(30, 118, 140, 40, "2026/12/02/…", "next photo", "b");
            s += card2(30, 166, 140, 40, "2026/12/02/…", "and the next", "b");
            s += card2(236, 112, 100, 52, "prefix 2026/", "3,500 writes/s", "r");
            s += arr(174, 90, 232, 126, "r") + arr(174, 138, 232, 138, "r") + arr(174, 186, 232, 150, "r");
            s += panel(370, 36, 336, 190, "HASH CHARACTER: 16 PREFIXES", "g");
            s += card2(386, 70, 160, 40, "thumbnails/8/…", "KP-7F3K9Q", "b") + card2(386, 118, 160, 40, "thumbnails/a/…", "KP-2M8XTD", "b");
            s += mid(466, 190, "… 0 to f", "");
            s += card2(596, 70, 96, 40, "slice 8", "3,500/s", "g") + card2(596, 118, 96, 40, "slice a", "3,500/s", "g");
            s += arr(550, 90, 592, 90, "g") + arr(550, 138, 592, 138, "g");
            s += mid(644, 190, "16 slices", "g") + mid(644, 208, "56,000/s", "g");
            return s;
        }, "The split is gradual: ramp up, and retry 503 with growing pauses", "a"),

        "t46-multipart": diagram("A Big File Travels as Numbered Parts", 300, () => {
            let s = card2(16, 100, 110, 52, "Export job", "5.76 GB", "b");
            s += card2(166, 100, 140, 52, "1. Create", "gives upload id", "p") + arr(130, 126, 162, 126, "a");
            s += nest(344, 38, 198, 200, "2. UploadPart, parallel", "s");
            s += card(360, 68, 166, 32, "part 1 · 100 MB", "g") + card(360, 106, 166, 32, "part 2 · 100 MB", "g");
            s += card(360, 144, 166, 32, "part 41 · failed, resent", "r", 11) + card(360, 188, 166, 32, "part 58 · 60 MB", "g");
            s += arr(310, 126, 340, 126, "a");
            s += card2(578, 100, 126, 52, "3. Complete", "part list + ETags", "p") + arr(546, 126, 574, 126, "a");
            s += card2(578, 186, 126, 46, "one object", "scans/2026-12", "g") + arr(641, 156, 641, 182, "g");
            return s;
        }, "Only the failed part is sent again; unfinished uploads stay billed", "a"),

        "t46-conditional": diagram("A Condition Turns a Silent Overwrite into an Error", 330, () => {
            let s = lanes([[120, "Worker A", "b"], [360, "S3 manifest", "p"], [600, "Worker B", "b"]], 268);
            s += msg(360, 120, 76, "read: etag v1", "b", "5 4") + msg(360, 600, 104, "read: etag v1", "b", "5 4");
            s += msg(120, 360, 144, "PUT If-Match v1", "g");
            s += msg(360, 120, 172, "200, now v2", "g", "5 4");
            s += msg(600, 360, 212, "PUT If-Match v1", "r");
            s += msg(360, 600, 244, "412: read again", "r", "5 4");
            return s;
        }, "Without If-Match, B's write would cover A's and nobody would know", "r"),

        "t46-upload": diagram("PUT Signs One Request, POST Signs a Set of Rules", 300, () => {
            let s = panel(14, 36, 336, 196, "PRESIGNED PUT", "b");
            s += card2(34, 68, 296, 46, "fixed: method, bucket, key", "plus headers you sign", "b");
            s += card2(34, 124, 296, 46, "If-None-Match: *", "create only, no overwrite", "g");
            s += card2(34, 180, 296, 40, "size range", "cannot be set", "r");
            s += panel(370, 36, 336, 196, "PRESIGNED POST", "p");
            s += card2(390, 68, 296, 46, "key starts with 2026/12/02/", "Content-Type image/jpeg", "p");
            s += card2(390, 124, 296, 46, "content-length-range", "1 byte to 2 MiB", "g");
            s += card2(390, 180, 296, 40, "sent as", "a multipart/form-data form", "s");
            return s;
        }, "Need a size limit? Use POST. A simple upload of one key? Use PUT", "g"),

        "t46-events": diagram("Direct for One Simple Job, EventBridge for Many", 310, () => {
            let s = card2(16, 112, 130, 56, "Photo bucket", "object created", "b");
            s += card2(232, 46, 150, 46, "Direct", "prefix + suffix", "a");
            s += card2(232, 186, 150, 46, "EventBridge", "all events", "p");
            s += curve("M 80 108 L 80 69 L 226 69", "a") + curve("M 80 172 L 80 209 L 226 209", "p");
            s += card(478, 40, 226, 30, "SQS standard queue", "s") + card(478, 76, 226, 30, "SNS standard topic", "s");
            s += card(478, 112, 226, 30, "Lambda function", "s");
            s += arr(386, 69, 474, 55, "a") + arr(386, 69, 474, 91, "a") + arr(386, 69, 474, 127, "a");
            s += card(478, 166, 226, 30, "rule: keys under 2026/", "p") + card(478, 202, 226, 30, "rule: big objects", "p");
            s += arr(386, 209, 474, 181, "p") + arr(386, 209, 474, 217, "p");
            s += mid(590, 252, "rules can have several targets", "");
            return s;
        }, "Either way: at least once, and order is not guaranteed", "a"),

        "t46-website": diagram("A Private Bucket Behind CloudFront Beats a Public Website Bucket", 300, () => {
            let s = panel(14, 36, 692, 92, "WEBSITE ENDPOINT", "r");
            s += card2(34, 66, 110, 46, "Browser", "", "b") + card2(550, 66, 136, 46, "Public bucket", "anyone can read", "r");
            s += link(148, 89, 546, 89, "http:// only, no TLS", "r");
            s += panel(14, 140, 692, 100, "CLOUDFRONT + OAC", "g");
            s += card2(34, 174, 110, 46, "Browser", "", "b") + card2(294, 174, 136, 46, "CloudFront", "cache, TLS", "p");
            s += card2(550, 174, 136, 46, "Private bucket", "public access off", "g");
            s += link(148, 197, 290, 197, "https://", "g") + link(434, 197, 546, 197, "signed", "g");
            return s;
        }, "Turn on website hosting only when plain HTTP and public files are fine", "g"),

        "t46-kinds": diagram("Start in a General Purpose Bucket and Leave Only for a Reason", 320, () => {
            let s = card2(16, 110, 170, 60, "General purpose", "bucket: the default", "g");
            const rows = [["need ms latency", "Express One Zone (1 AZ)", "a"], ["need tables", "S3 Tables (Iceberg)", "b"],
                ["need similarity search", "S3 Vectors", "p"], ["need file access", "Mountpoint or S3 Files", "b"]];
            rows.forEach(([why, what, colour], index) => {
                const y = 40 + index * 56;
                s += card(268, y, 176, 36, why, "s") + card(516, y, 188, 36, what, colour, 11.5);
                s += arr(448, y + 18, 512, y + 18, colour) + curve(`M 190 140 L 228 140 L 228 ${y + 18} L 264 ${y + 18}`, "s");
            });
            return s;
        }, "S3 Select and Object Lambda are closed to new customers", "r"),

        "t46-loop": diagram("Break the Loop with a Prefix the Filter Cannot Match", 300, () => {
            let s = panel(14, 36, 336, 196, "LOOP", "r");
            s += card2(30, 100, 126, 52, "bucket", "suffix .jpg", "b") + card2(212, 100, 122, 52, "photo-resize", "Lambda", "p");
            s += curve("M 93 96 L 93 74 L 273 74 L 273 96", "r") + mid(183, 88, "event", "r");
            s += curve("M 273 156 L 273 184 L 93 184 L 93 156", "r") + mid(183, 202, "writes another .jpg", "r");
            s += panel(370, 36, 336, 196, "GUARDED", "g");
            s += card2(386, 100, 126, 52, "bucket", "filter prefix 20", "b") + card2(568, 100, 122, 52, "photo-resize", "Lambda", "p");
            s += curve("M 449 96 L 449 74 L 629 74 L 629 96", "g") + mid(539, 88, "2026/… only", "g");
            s += curve("M 629 156 L 629 184 L 449 184 L 449 156", "g") + mid(539, 202, "writes thumbnails/…", "g");
            s += mid(539, 222, "no event: the chain ends", "g");
            return s;
        }, "Loop detection stops after about 16 rounds: a safety net only", "r"),

        /* ==== 49. Aurora */
        "t49-architecture": diagram("Compute and Storage Are Separate Layers", 320, () => {
            let s = "";
            [["us-east-1a", "Writer", "reads + writes", "a", 24], ["us-east-1b", "Reader", "reads", "b", 252], ["us-east-1c", "Reader", "reads", "b", 480]].forEach(([az, role, sub, k, x]) => {
                s += nest(x, 10, 216, 98, az, "s", "5 4") + card2(x + 40, 44, 136, 48, role, sub, k);
                s += arr(x + 108, 96, x + 108, 180, k);
            });
            s += note(142, 138, "log records", "a", "start", 10) + note(370, 138, "page reads", "b", "start", 10);
            s += nest(16, 156, 688, 106, "", "p") + mid(360, 252, "One cluster volume: grows by itself", "p", 11);
            [24, 252, 480].forEach((x) => {
                s += card(x + 52, 196, 50, 40, "copy", "g") + card(x + 114, 196, 50, 40, "copy", "g");
            });
            return s;
        }, "Add or remove an instance and the data stays where it is", "p"),

        "t49-quorum": diagram("What You Can Lose and Still Work", 280, () => {
            let s = note(196, 24, "1a", "", "middle") + note(276, 24, "1b", "", "middle") + note(356, 24, "1c", "", "middle");
            [["All healthy", 0, "writes yes", "reads yes", "g", 40], ["One zone lost", 2, "writes yes", "reads yes", "g", 96], ["Zone + 1 copy", 3, "writes NO", "reads yes", "r", 152]].forEach(([label, lost, w, r, k, y]) => {
                s += note(24, y + 25, label, "", "start", 11.5);
                for (let i = 0; i < 6; i++) {
                    const x = 164 + Math.floor(i / 2) * 80 + (i % 2) * 34;
                    s += card(x, y, 30, 40, i < lost ? "✕" : "✓", i < lost ? "r" : "g");
                }
                s += pill(420, y + 7, 70, 26, `${6 - lost} of 6`, "s") + pill(508, y + 7, 92, 26, w, k) + pill(608, y + 7, 92, 26, r, "g");
            });
            return s;
        }, "Writes need 4 copies (playbook figure); reads survive the loss of 3", "g"),

        "t49-failover": diagram("Tiers Decide Who Becomes the Writer", 300, () => {
            let s = panel(16, 12, 320, 228, "BEFORE", "s") + panel(384, 12, 320, 228, "AFTER THE WRITER FAILS", "g");
            [[36, [["1 writer · 1a", "tier 0", "a"], ["2 reader · 1b", "tier 0", "b"], ["3 reader · 1c", "tier 15, reports", "b"]]],
             [404, [["1 failed · 1a", "rejoins as a reader", "r"], ["2 writer · 1b", "promoted", "g"], ["3 reader · 1c", "stays a reader", "b"]]]].forEach(([x, rows]) => {
                rows.forEach(([label, sub, k], i) => { s += card2(x, 52 + i * 62, 280, 48, label, sub, k); });
            });
            s += arr(340, 126, 380, 126, "a");
            return s;
        }, "A same-size reader in another zone, tier 0 or 1, is your failover target", "g"),

        "t49-endpoints": diagram("Each Job Has Its Own Name to Connect To", 300, () => {
            let s = "";
            [["Save an invoice", "cluster endpoint", "a", 20], ["Show invoice list", "reader endpoint", "b", 98], ["Month-end report", "custom: reports", "p", 176]].forEach(([job, ep, k, y]) => {
                s += card(16, y, 146, 44, job, "s") + arr(166, y + 22, 222, y + 22, k) + card(226, y, 160, 44, ep, k);
            });
            s += card2(540, 20, 164, 44, "1 writer", "1a", "a") + card2(540, 98, 164, 44, "2 reader", "1b", "b") + card2(540, 176, 164, 44, "3 reader", "1c, reports", "p");
            s += arr(390, 42, 536, 42, "a") + arr(390, 114, 536, 118, "b") + arr(390, 126, 536, 192, "b") + arr(390, 208, 536, 208, "p");
            s += note(398, 34, "follows the writer", "a", "start", 9.6) + note(398, 101, "per connection", "b", "start", 9.6);
            return s;
        }, "An instance endpoint names one machine and does not follow a failover", "a"),

        "t49-serverless": diagram("Capacity Follows the Working Day", 300, () => {
            const max = 4;
            let s = axis(70, 204, 600, 150, { max, ticks: [1, 2, 3, 4], unit: "", yLabel: "ACUs", xLabel: "" });
            s += bars(70, 204, 600, 150, [["03:00", 0, "s", "paused"], ["09:00", 1, "b", "wake 15 s"], ["11:00", 3, "a", "3"], ["14:00", 2, "b", "2"], ["17:00", 1.5, "b", "1.5"], ["18:30", 0.5, "s", "0.5 idle"], ["23:00", 0, "s", "paused"]], max);
            return s + note(690, 30, "max 4, min 0", "", "end");
        }, "Minimum 0 means no compute charge while paused; storage is still billed (sample day)", "b"),

        "t49-global": diagram("A Second Region a Moment Behind", 290, () => {
            let s = nest(16, 12, 290, 218, "us-east-1 (primary)", "a") + nest(414, 12, 290, 218, "us-west-2 (read-only)", "s");
            s += card2(40, 48, 242, 48, "Writer", "takes all writes", "a") + card2(438, 48, 242, 48, "Reader", "local reads", "b");
            s += card2(40, 164, 242, 48, "Cluster volume", "6 copies", "g") + card2(438, 164, 242, 48, "Cluster volume", "6 copies", "g");
            s += arr(161, 100, 161, 160, "a") + arr(559, 160, 559, 100, "b");
            s += arr(286, 188, 434, 188, "p", "5 4");
            s += mid(360, 176, "asynchronous", "p", 10) + mid(360, 208, "typically < 1 s", "p", 10);
            return s;
        }, "Switchover: planned, no loss. Failover: Region down, typically seconds of writes lost", "a"),

        "t49-clone": diagram("A Clone Stores Only What Changes", 310, () => {
            let s = card2(170, 14, 240, 46, "Source cluster", "billing", "b");
            [["page 1", 60, "s"], ["page 2", 220, "s"], ["page 3", 380, "b"]].forEach(([p, x, k]) => { s += card(x, 118, 110, 40, p, k); });
            s += card(540, 118, 150, 40, "page 3, changed", "p") + card2(300, 204, 240, 46, "Clone", "test a schema change", "p");
            s += arr(220, 64, 125, 114, "b") + arr(290, 64, 278, 114, "b") + arr(360, 64, 430, 114, "b");
            s += arr(320, 200, 130, 162, "p") + arr(390, 200, 292, 162, "p") + arr(500, 200, 600, 162, "p");
            s += note(690, 108, "clone's own copy", "p", "end", 10.5) + note(24, 214, "pages 1 and 2:", "", "start", 10.5);
            return s + note(24, 232, "shared, stored once", "", "start", 10.5);
        }, "No data is copied at creation; you pay only for pages that start to differ", "p"),

        "t49-iocost": diagram("I/O Decides Which Plan Is Cheaper", 310, () => {
            const max = 800;
            let s = axis(80, 212, 610, 160, { max, ticks: [200, 400, 600, 800], unit: "", yLabel: "US$ per month", xLabel: "" });
            s += bars(80, 212, 610, 160, [["Std, 300M I/O", 482.96, "g", "$482.96"], ["I/O-Opt, 300M", 569.14, "s", "$569.14"], ["Std, 1,500M I/O", 722.96, "r", "$722.96"], ["I/O-Opt, 1,500M", 569.14, "g", "$569.14"]], max);
            return s + note(690, 22, "2 x db.r7g.large, 200 GB", "", "end");
        }, "The two plans cost the same near 731 million I/O requests a month", "a"),

        "t49-choose": diagram("Pick the Engine First, Then the Need", 310, () => {
            let s = card(260, 10, 200, 40, "MySQL or PostgreSQL?", "p");
            s += link(260, 30, 164, 30, "no", "s") + card(20, 10, 140, 40, "RDS", "b");
            s += arr(360, 54, 360, 90, "g") + note(370, 76, "yes", "g");
            s += card2(210, 94, 300, 48, "Need fast failover, readers,", "global copies or clones?", "p");
            s += link(210, 118, 164, 118, "no", "s") + card(20, 98, 140, 40, "RDS", "b");
            s += arr(360, 146, 360, 182, "g") + note(370, 168, "yes", "g");
            s += card(260, 186, 200, 40, "Is the load steady?", "p");
            s += link(260, 206, 164, 206, "yes", "g") + card2(16, 184, 144, 46, "Aurora", "provisioned", "g");
            s += link(464, 206, 556, 206, "no", "a") + card2(560, 184, 144, 46, "Aurora", "serverless", "a");
            return s;
        }, "Aurora is worth its price when you use what the shared volume gives you", "g"),

        /* ==== 52. DynamoDB Streams, TTL, Global Tables and Backups */
        "t52-stream-record": diagram("One Update, Four View Types", 300, () => {
            let s = card2(16, 108, 170, 52, "UpdateItem", "KP-7F3K9Q, META", "a");
            s += nest(226, 14, 478, 228, "stream record: MODIFY. What does it carry?", "s");
            const rows = [["KEYS_ONLY", "parcelId + sk", "", "b"], ["NEW_IMAGE", "", "DELIVERED", "g"],
                ["OLD_IMAGE", "OUT_FOR_DELIVERY", "", "p"], ["NEW_AND_OLD_IMAGES", "OUT_FOR_DELIVERY", "DELIVERED", "a"]];
            s += mid(466, 54, "before", "", 10.5) + mid(622, 54, "after", "", 10.5);
            rows.forEach(([name, before, after, k], i) => {
                const y = 64 + i * 43;
                s += pill(240, y, 156, 30, name, k, 10);
                if (name === "KEYS_ONLY") s += pill(408, y, 280, 30, "key only: no item data", "s", 10);
                else {
                    s += pill(408, y, 134, 30, before || "not kept", before ? k : "s", 10);
                    s += pill(554, y, 134, 30, after || "not kept", after ? k : "s", 10);
                }
            });
            s += link(190, 134, 222, 134, "", "a");
            return s;
        }, "Keep both images when a consumer must know what changed, not only what is there now", "a"),

        "t52-consumers": diagram("Two Ways to Carry the Changes Away", 310, () => {
            let s = card2(16, 108, 110, 52, "Parcels", "table", "a");
            s += card2(190, 40, 176, 56, "DynamoDB Streams", "24 h, ordered per item", "b");
            s += card2(190, 180, 176, 56, "Kinesis stream", "up to 1 year", "p");
            s += curve("M 71 104 L 71 68 L 186 68", "b") + curve("M 71 164 L 71 208 L 186 208", "p");
            s += nest(448, 14, 256, 108, "at most 2 readers per shard", "b");
            s += card(464, 44, 224, 30, "Lambda: notify", "b", 10.5) + card(464, 82, 224, 30, "Lambda: depot count", "b", 10.5);
            s += curve("M 370 68 L 408 68 L 408 59 L 460 59", "b") + curve("M 408 68 L 408 97 L 460 97", "b");
            s += nest(448, 140, 256, 108, "5 readers, 20 with fan-out", "p");
            s += card(464, 170, 224, 30, "Lambda, Firehose, Flink", "p", 10.5) + note(464, 228, "may repeat or reorder", "r", "start", 10.5);
            s += curve("M 370 208 L 408 208 L 408 185 L 460 185", "p");
            return s;
        }, "Streams for triggers; Kinesis for longer history or more readers", "b"),

        "t52-cdc": diagram("The Writer Writes, the Stream Does the Rest", 290, () => {
            let s = card2(16, 100, 116, 52, "scan-ingest", "one write", "b") + card2(184, 100, 104, 52, "Parcels", "table", "a");
            s += card2(340, 100, 96, 52, "stream", "old + new", "s");
            s += link(136, 126, 180, 126, "", "a") + link(292, 126, 336, 126, "", "a");
            s += card2(508, 34, 196, 56, "if now DELIVERED", "publish to parcel-delivered", "g");
            s += card2(508, 168, 196, 56, "count per depot", "marker + ADD 1 in one step", "p");
            s += curve("M 388 96 L 388 62 L 504 62", "g") + curve("M 388 156 L 388 196 L 504 196", "p");
            s += mid(446, 52, "Lambda 1", "g", 10) + mid(446, 214, "Lambda 2", "", 10);
            return s;
        }, "A new reaction is a new consumer; the code that writes scans does not change", "g"),

        "t52-ttl": diagram("Expired Is Not the Same as Deleted", 270, () => {
            let s = "";
            s += box(40, 126, 230, 28, "g") + box(270, 126, 300, 28, "r") + box(570, 126, 110, 28, "s");
            s += mid(155, 144, "valid", "g", 11) + mid(420, 144, "expired, still readable", "r", 11) + mid(625, 144, "gone", "", 11);
            s += seg(270, 96, 270, 122, "a") + seg(570, 96, 570, 122, "a");
            s += mid(270, 86, "expireAt 16:00", "w", 11) + mid(570, 86, "TTL deletes it", "w", 11);
            s += mid(155, 186, "08:00 sign-in", "", 10.5) + mid(420, 186, "hours, often days", "", 10.5);
            s += pill(330, 30, 260, 28, "your code must check expireAt", "a", 10.5) + curve("M 420 62 L 420 122", "a");
            return s;
        }, "TTL frees storage eventually; only your own check ends a session on time", "r"),

        "t52-conflict": diagram("Last Writer Wins Takes the Whole Item", 320, () => {
            let s = lanes([[180, "us-east-1 replica", "b"], [540, "us-west-2 replica", "p"]], 262);
            s += solid(96, 62, 168, 30, "status = DELIVERED", "g") + mid(312, 82, "16:31:44", "", 10.5);
            s += solid(456, 98, 168, 30, "note = gate code", "a") + mid(408, 118, "16:31:45", "", 10.5);
            s += note(548, 146, "status still old", "r", "start", 10);
            s += msg(180, 540, 170, "replicate (older)", "s", "5 4") + msg(540, 180, 204, "replicate (newer wins)", "a", "5 4");
            s += solid(96, 222, 168, 30, "OUT_FOR_DELIVERY", "r") + solid(456, 222, 168, 30, "OUT_FOR_DELIVERY", "r");
            s += mid(360, 241, "both converge", "", 10.5);
            return s;
        }, "The newer item replaces the older one; attributes are never merged", "r"),

        "t52-mrsc": diagram("Where Is the Write When You Get Success?", 310, () => {
            let s = nest(14, 14, 338, 236, "MREC: eventual (default)", "s") + nest(368, 14, 338, 236, "MRSC: strong", "s");
            s += card2(30, 56, 130, 50, "us-east-1", "has the write", "g") + card2(206, 56, 130, 50, "us-west-2", "not yet", "r");
            s += link(164, 81, 202, 81, "", "a", "5 4");
            s += card(30, 130, 306, 28, "success returned now, copy follows", "a", 10.5);
            s += card(30, 170, 306, 28, "Region lost here: write can be missing", "r", 10.5) + mid(183, 226, "RPO above zero", "r", 11.5);
            s += card2(384, 56, 130, 50, "us-east-1", "has the write", "g") + card2(560, 56, 130, 50, "us-west-2", "replica: has it", "g");
            s += link(518, 81, 556, 81, "", "g");
            s += card(384, 130, 306, 28, "success only after a second Region", "g", 10.5);
            s += card(384, 170, 306, 28, "third Region: replica or witness", "p", 10.5) + mid(537, 226, "RPO zero, slower writes", "g", 11.5);
            return s;
        }, "Zero data loss is bought with a cross-Region wait on every write", "g"),

        "t52-restore": diagram("A Restore Builds a New Table Beside the Old One", 300, () => {
            let s = card2(16, 44, 170, 56, "Parcels", "damaged at 10:00", "r");
            s += card2(274, 44, 170, 56, "PITR backups", "every second, 35 days", "b");
            s += card2(532, 44, 170, 56, "Parcels-restored", "state of 09:59", "g");
            s += link(190, 72, 270, 72, "", "s", "5 4") + link(448, 72, 528, 72, "restore", "g");
            s += card2(274, 164, 170, 56, "repair script", "only if still wrong", "p");
            s += curve("M 617 104 L 617 192 L 448 192", "g") + curve("M 270 192 L 101 192 L 101 104", "a");
            s += mid(186, 182, "copy good values", "", 10.5) + mid(540, 182, "read", "", 10.5);
            s += mid(360, 244, "Newer real scans stay in Parcels", "g", 11);
            return s;
        }, "Restore never overwrites: you decide what to copy back", "a"),

        "t52-dax": diagram("Two Caches That Do Not Talk to Each Other", 310, () => {
            let s = card2(16, 108, 110, 52, "App", "DAX client", "b");
            s += nest(184, 14, 300, 236, "DAX cluster, in the VPC", "s");
            s += card2(204, 46, 260, 70, "item cache (GetItem)", "META: DELIVERED (refreshed)", "g");
            s += card2(204, 156, 260, 70, "query cache (Query)", "old list, up to 5 minutes", "r");
            s += card2(580, 108, 124, 52, "Parcels", "table", "a");
            s += curve("M 71 104 L 71 81 L 200 81", "g") + curve("M 71 164 L 71 191 L 200 191", "r");
            s += mid(126, 71, "update", "g", 10) + mid(126, 208, "query", "r", 10);
            s += curve("M 468 81 L 642 81 L 642 104", "g") + mid(540, 71, "write through", "g", 10);
            s += mid(540, 200, "not asked", "r", 10);
            return s;
        }, "A write through DAX fixes the item cache only; a cached Query stays stale", "r"),

        /* ==== 53. Caching with ElastiCache */
        "t53-path": diagram("A Hit Stops at the Cache and a Miss Goes On to the Database", 280, () => {
            let s = card2(24, 98, 130, 52, "get-parcel", "Lambda", "b") + card2(302, 40, 130, 52, "Cache", "parcel:KP-7F3K9Q", "g");
            s += card2(302, 164, 130, 52, "Parcels table", "source of truth", "p");
            s += curve("M 100 94 L 100 58 L 298 58", "a") + mid(200, 50, "1. GET", "a", 10.5);
            s += curve("M 298 76 L 130 76 L 130 94", "g") + mid(214, 91, "hit: done", "g", 10.5);
            s += curve("M 100 154 L 100 190 L 298 190", "r") + mid(200, 182, "2. miss: Query", "r", 10.5);
            s += arr(367, 160, 367, 96, "a", "5 4") + note(377, 132, "3. copy with a TTL", "a", "start", 10.5);
            s += panel(528, 40, 168, 176, "THREE TRIPS", "s");
            ["miss asks the cache", "database answers", "copy is stored"].forEach((line, i) => {
                s += note(540, 92 + i * 34, `${i + 1}. ${line}`, "", "start", 10.5);
            });
            return s;
        }, "Only a repeat read within the TTL gains anything", "g"),

        "t53-deploy": diagram("Serverless Grows by Itself and Node-Based Is What You Sized", 300, () => {
            let s = panel(16, 14, 336, 228, "SERVERLESS", "g") + panel(368, 14, 336, 228, "NODE-BASED", "b");
            s += card(108, 50, 152, 34, "one endpoint", "g") + arr(184, 88, 184, 108, "g");
            s += box(44, 112, 280, 46, "s") + mid(184, 132, "capacity managed by AWS", "w", 11) + mid(184, 148, "data in 3 zones", "", 9.6);
            s += mid(184, 182, "pay: GB-hours + ECPUs", "g", 11) + mid(184, 202, "smallest bill: 100 MB (Valkey)", "", 10.5);
            s += mid(184, 222, "you may set min and max", "", 10.5);
            ["primary", "replica", "replica"].forEach((role, i) => {
                s += card2(384 + i * 104, 60, 96, 52, role, `AZ ${"abc"[i]}`, i === 0 ? "a" : "b");
            });
            s += mid(536, 140, "you choose type, count, zones", "", 10.5);
            s += mid(536, 182, "pay: every node-hour", "b", 11) + mid(536, 202, "used or idle", "", 10.5);
            return s + mid(536, 222, "needed for durability", "", 10.5);
        }, "Start serverless; choose nodes for steady, well-filled or special setups", "g"),

        "t53-shards": diagram("Keys Are Split Over Shards and Each Shard Has a Copy Elsewhere", 310, () => {
            let s = card(250, 14, 220, 34, "client with cluster support", "a");
            s += nest(16, 92, 688, 156, "cluster mode enabled: 3 shards", "s");
            ["parcel:KP-7F3K9Q", "parcel:KP-2M8XTD", "session:abc123"].forEach((key, i) => {
                const x = 30 + i * 224;
                s += nest(x, 118, 212, 116, `shard ${i + 1}`, "p", "5 4");
                s += card2(x + 10, 144, 92, 46, "primary", `AZ ${"abc"[i]}`, "a") + card2(x + 110, 144, 92, 46, "replica", `AZ ${"bca"[i]}`, "b");
                s += mid(x + 106, 216, key, "", 10);
                s += arr(360, 50, x + 106, 90, "a");
            });
            return s;
        }, "Writes go to the primary; the replica takes over in another zone", "p"),

        "t53-durability": diagram("Synchronous Waits for the Log and Asynchronous Replies First", 300, () => {
            let s = "";
            [[20, "SYNCHRONOUS", "g"], [370, "ASYNCHRONOUS", "a"]].forEach(([x, title, k]) => {
                [[52, "client", "b"], [165, "primary", "b"], [278, "log", "p"]].forEach(([dx, name, kind]) => {
                    s += card(x + dx - 40, 20, 80, 32, name, kind) + seg(x + dx, 56, x + dx, 188, "s", "3 5");
                });
                s += mid(x + 165, 210, title, k, 11.5);
            });
            s += seg(360, 16, 360, 244, "s", "5 4");
            s += msg(72, 185, 92, "1. write", "b") + msg(185, 298, 122, "2. store", "p") + msg(298, 185, 150, "3. stored", "p") + msg(185, 72, 178, "4. OK", "g");
            s += msg(422, 535, 92, "1. write", "b") + msg(535, 422, 122, "2. OK", "a") + msg(535, 648, 160, "3. store later", "p", "5 4");
            s += mid(185, 228, "no acknowledged write lost", "g", 11) + mid(185, 244, "writes: single-digit ms", "", 10.5);
            return s + mid(535, 228, "up to 10 s of writes can be lost", "r", 11) + mid(535, 244, "writes: microseconds", "", 10.5);
        }, "Choose sync when a lost write is unacceptable, async when speed matters more", "p"),

        "t53-neighbours": diagram("Choose by What the Data Is and Where It Comes From", 300, () => {
            let s = card(246, 14, 228, 36, "Where is the real copy?", "p");
            s += curve("M 300 52 L 300 66 L 170 66 L 170 88", "b") + curve("M 420 52 L 420 66 L 556 66 L 556 88", "a");
            s += card(76, 92, 188, 36, "in another database", "b") + card(462, 92, 188, 36, "only in memory", "a");
            s += arr(556, 132, 556, 186, "a") + note(566, 162, "must not be lost", "a", "start", 10);
            s += card2(466, 190, 180, 50, "MemoryDB", "durable database", "a");
            s += curve("M 120 130 L 120 186", "b") + curve("M 220 130 L 220 160 L 332 160 L 332 186", "b");
            s += note(128, 148, "SQL or any", "", "start", 10) + mid(280, 154, "DynamoDB calls", "", 10);
            s += card2(34, 190, 172, 50, "ElastiCache", "your cache code", "g") + card2(236, 190, 192, 50, "DynamoDB caching", "or DAX", "g");
            return s;
        }, "A cache copies a database; MemoryDB is the database", "p"),

        "t53-race": diagram("A Slow Reader Can Put the Old Value Back", 320, () => {
            let s = lanes([[90, "reader"], [280, "scan-ingest"], [470, "cache", "g"], [640, "database", "p"]], 262);
            s += msg(90, 640, 74, "1. miss, so read", "b") + msg(640, 90, 104, "2. OUT_FOR_DELIVERY", "p");
            s += msg(280, 640, 142, "3. write DELIVERED", "a") + msg(280, 470, 178, "4. delete key", "a");
            s += msg(90, 470, 220, "5. store OUT_FOR_DELIVERY", "r");
            return s + pill(496, 228, 112, 26, "now stale", "r", 10.5);
        }, "A TTL bounds the damage; a version check prevents it", "r"),

        "t53-memory": diagram("A Full Node Evicts by Policy, Not by Importance", 300, () => {
            let s = note(24, 30, "memory of one node", "") + box(24, 42, 504, 36, "g") + box(528, 42, 168, 36, "s");
            s += mid(276, 65, "usable for data: 75%", "w", 11.5) + mid(612, 65, "reserved: 25%", "w", 11.5);
            s += note(24, 106, "when the 75% is full:", "a");
            [[24, "volatile-lru", "default", "only keys with a TTL", "can be evicted", "a"],
                [252, "allkeys-lru", "for pure caches", "any key can go:", "least recently used", "g"],
                [480, "noeviction", "data must stay", "nothing is removed:", "writes get OOM", "r"]].forEach(([x, name, sub, one, two, k]) => {
                s += card2(x, 118, 216, 50, name, sub, k) + box(x, 178, 216, 58, "s") + mid(x + 108, 202, one, "w", 10.5) + mid(x + 108, 221, two, "w", 10.5);
            });
            return s;
        }, "Set a TTL on every cached key, or volatile-lru has nothing to evict", "a"),

        "t53-cost": diagram("At Kitepost's Volume the Cache Costs More Than the Reads It Saves", 290, () => {
            let s = note(24, 30, "US dollars in a normal 30-day month", "");
            s += hbars(24, 52, 610, [["reads saved at 90% hits", 1.62, "g", "$1.62"], ["serverless Valkey + ECPUs", 6.19, "a", "$6.19"],
                ["2 x cache.t4g.micro", 18.69, "a", "$18.69"], ["2 x cache.m7g.large", 184.54, "r", "$184.54"]], { max: 184.54, labelW: 176, row: 36 });
            return s + mid(360, 222, "DynamoDB read bill today: 14.4 million x $0.125 per million = $1.80", "", 10.5);
        }, "Reads saved can never exceed the $1.80 read bill itself", "r"),

        /* ==== 54. Choosing a Database */
        "t54-decision-tree": diagram("Ask About the Work, Then Name the Database", 330, () => {
            const rows = [
                ["Find words inside text?", "OpenSearch", "a search copy", "p"],
                ["Totals over long history?", "Redshift / Athena", "read by column", "p"],
                ["Is the question about links?", "Neptune", "graph", "b"],
                ["Joins or new questions?", "RDS, Aurora, DSQL", "relational", "b"],
            ];
            let s = "";
            rows.forEach(([q, name, sub, k], i) => {
                const y = 40 + i * 46;
                s += card(30, y, 250, 34, q, "a") + link(282, y + 17, 416, y + 17, "yes", "g") + card(420, y, 170, 34, name, k) + txt(600, y + 21, sub, "#64748b", 10, "start");
                if (i < 3) s += arr(155, y + 34, 155, y + 44, "s") + txt(166, y + 43, "no", "#64748b", 9.4, "start");
            });
            s += arr(155, 212, 155, 228, "s") + txt(166, 224, "no", "#64748b", 9.4, "start");
            s += card(30, 232, 250, 34, "Every question has a key", "g") + link(282, 249, 416, 249, "then", "g") + card(420, 232, 270, 34, "DynamoDB", "g");
            return s;
        }, "The questions choose the database; one application may answer yes more than once", "g"),

        "t54-oltp-olap": diagram("One Row or One Column: the Layout Follows the Question", 280, () => {
            let s = panel(16, 34, 338, 188, "ROW STORE (OLTP)", "b") + panel(366, 34, 338, 188, "COLUMN STORE (OLAP)", "p");
            const data = [["I-1", "M-1042", "40"], ["I-2", "M-0077", "25"], ["I-3", "M-1042", "35"]];
            data.forEach((r, i) => {
                s += cells(r, 75, 68 + i * 34, 72, { hl: i === 0 ? { 0: "a", 1: "a", 2: "a" } : {} });
            });
            s += mid(185, 192, "show invoice I-1: one row, one place", "a", 10.5);
            ["id", "merchant", "amount"].forEach((name, j) => {
                s += txt(422, 89 + j * 34, name, "#64748b", 10, "end") + cells(data.map((r) => r[j]), 432, 68 + j * 34, 72, { hl: j === 2 ? { 0: "g", 1: "g", 2: "g" } : {} });
            });
            s += mid(535, 192, "total amount: read one column only", "g", 10.5);
            return s + mid(185, 212, "a total reads all 9 values", "", 9.6) + mid(535, 212, "a total reads 3 values", "", 9.6);
        }, "Fetching whole records wants rows; totals over many records want columns", "p"),

        "t54-relational": diagram("Three Relational Choices, Three Ways to Hold the Data", 290, () => {
            let s = panel(16, 34, 218, 196, "RDS", "b") + panel(250, 34, 218, 196, "AURORA", "p") + panel(484, 34, 220, 196, "AURORA DSQL", "g");
            s += card(36, 68, 178, 34, "one instance", "b") + arr(125, 104, 125, 126, "b") + card(36, 130, 178, 34, "its own EBS volume", "s");
            s += mid(125, 190, "6 engines", "", 10.5) + mid(125, 210, "you size the instance", "", 10);
            s += card(264, 68, 90, 34, "writer", "p") + card(364, 68, 90, 34, "readers", "p") + arr(309, 104, 340, 126, "p") + arr(409, 104, 378, 126, "p");
            s += card(264, 130, 190, 34, "one shared volume", "s") + mid(359, 190, "MySQL or PostgreSQL", "", 10.5) + mid(359, 210, "up to 15 readers", "", 10);
            s += card(504, 68, 180, 34, "one endpoint", "g") + arr(594, 104, 594, 126, "g") + card(504, 130, 180, 34, "no instances to see", "s");
            s += mid(594, 190, "PostgreSQL-compatible", "", 10.5) + mid(594, 210, "3,000 rows per write tx", "r", 10);
            return s;
        }, "Pick by engine (RDS), shared storage and readers (Aurora) or serverless limits (DSQL)", "b"),

        "t54-families": diagram("Purpose-Built Stores, Each With Its Home Question", 290, () => {
            const items = [
                ["Key-value: DynamoDB", "get item KP-7F3K9Q", "b"], ["In-memory: ElastiCache", "same answer, in microseconds", "a"],
                ["Document: DocumentDB", "find JSON by any field", "b"], ["Graph: Neptune", "who is linked to whom?", "p"],
                ["Wide-column: Keyspaces", "Cassandra application (CQL)", "b"], ["Time series: InfluxDB", "readings over time", "g"],
            ];
            let s = "";
            items.forEach(([name, question, k], i) => {
                s += card2(30 + (i % 2) * 340, 42 + Math.floor(i / 2) * 64, 320, 50, name, question, k);
            });
            return s;
        }, "Each one is strong at its own question and weaker at the others", "g"),

        "t54-redshift": diagram("A Leader Plans, Slices Work in Parallel", 310, () => {
            let s = card2(16, 112, 104, 48, "Client", "SQL", "s") + link(122, 136, 190, 136, "query", "b") + card2(194, 112, 116, 48, "Leader node", "plans", "p");
            [["Compute node 1", 40], ["Compute node 2", 144]].forEach(([name, y]) => {
                s += nest(368, y, 336, 94, name, "b");
                [["slice 1", 382], ["slice 2", 544]].forEach(([slice, x]) => {
                    s += card(x, y + 30, 146, 24, slice, "s", 10) + pill(x, y + 60, 68, 22, "Nov: read", "g", 9.4) + pill(x + 74, y + 60, 72, 22, "Jan: skip", "s", 9.4);
                });
                s += arr(312, 136, 364, y + 47, "p");
            });
            return s + mid(360, 256, "each block keeps its lowest and highest value, so a date filter skips blocks", "", 10.5);
        }, "Slices scan at the same time; only the named columns and matching blocks are read", "p"),

        "t54-kitepost-map": diagram("Kitepost: Three Owners, Rebuildable Copies", 320, () => {
            let s = txt(20, 36, "OWNERS (source of truth)", "#64748b", 10, "start") + txt(470, 36, "COPIES (can be rebuilt)", "#64748b", 10, "start");
            s += card2(20, 48, 230, 52, "kitepost-billing (RDS)", "merchants, shipments, invoices", "b");
            s += card2(20, 116, 230, 52, "DynamoDB", "parcels, scans, sessions", "b");
            s += card2(20, 184, 230, 52, "S3", "photos, label PDFs (files)", "s");
            s += card2(470, 48, 230, 52, "Redshift", "reports", "p");
            s += card2(470, 116, 230, 52, "OpenSearch", "address search", "p");
            s += card2(470, 184, 230, 52, "ElastiCache", "tracking answers", "a");
            s += link(254, 74, 466, 74, "zero-ETL", "p", "5 4") + link(254, 136, 466, 136, "export + streams", "p", "5 4") + curve("M 254 154 L 420 154 L 420 210 L 466 210", "a", "5 4");
            return s + mid(360, 228, "filled on a cache miss", "a", 9.6);
        }, "Change a fact only at its owner; dashed arrows are copies that arrive late", "g"),

        "t54-dms": diagram("Copy First, Catch Up, Then Switch", 270, () => {
            let s = txt(20, 52, "Old database", "#64748b", 10.5, "start") + txt(20, 112, "DMS task", "#64748b", 10.5, "start") + txt(20, 178, "Application", "#64748b", 10.5, "start");
            s += pill(120, 38, 470, 24, "stays the source of truth", "s", 10) + pill(600, 38, 100, 24, "retired later", "s", 9.4);
            s += card(120, 92, 180, 34, "1  full load", "b") + card(308, 92, 130, 34, "2  cached changes", "p") + card(446, 92, 144, 34, "3  CDC", "a");
            s += pill(120, 164, 470, 24, "writes to the old database", "b", 10) + pill(600, 164, 100, 24, "writes to RDS", "g", 9.4);
            s += seg(595, 30, 595, 196, "r", "5 4") + mid(595, 212, "cut over: stop, drain the lag, repoint", "r", 10);
            return s;
        }, "The only outage is the short cut-over; before it, both databases run side by side", "a"),

        /* ==== 57. Step Functions: Workflows */
        "t57-orchestration": diagram("One Coordinator, or Services That React", 300, () => {
            let s = panel(16, 12, 336, 224, "ORCHESTRATION", "a") + panel(368, 12, 336, 224, "CHOREOGRAPHY", "b");
            s += card2(108, 48, 152, 44, "Step Functions", "knows the order", "a");
            [["reserve slot", 30], ["charge", 134], ["make label", 238]].forEach(([label, x], i) => {
                s += arr(184, 96, x + 46, 152, "a") + card(x, 156, 92, 38, label, "b") + dot(x + 46, 212, i + 1);
            });
            s += card2(470, 48, 132, 44, "ParcelDelivered", "an event", "p");
            s += arr(520, 96, 448, 152, "b") + arr(552, 96, 624, 152, "b");
            s += card2(388, 156, 120, 44, "billing", "reacts alone", "b") + card2(564, 156, 120, 44, "messaging", "reacts alone", "b");
            return s + mid(536, 222, "neither knows the other");
        }, "Coordinate when order and undo matter; publish an event when the steps are independent", "a"),

        "t57-standard-express": diagram("Two Workflow Types with Different Promises", 300, () => {
            let s = panel(16, 12, 336, 228, "STANDARD (default)", "g") + panel(368, 12, 336, 228, "EXPRESS", "p");
            ["runs up to 1 year", "exactly-once workflow run", "pay per state transition", "history kept 90 days", "callbacks and .sync jobs"].forEach((text, i) => {
                s += card(32, 46 + i * 37, 304, 30, text, "g");
            });
            ["runs up to 5 minutes", "async: at-least-once", "sync: at-most-once", "pay per run, time, memory", "history only in CloudWatch Logs"].forEach((text, i) => {
                s += card(384, 46 + i * 37, 304, 30, text, "p");
            });
            return s;
        }, "The type is fixed at creation: decide by duration, repeats and waiting", "g"),

        "t57-data-flow": diagram("Output Travels One Step, a Variable Travels Far", 300, () => {
            let s = card2(24, 66, 132, 52, "Charge", "returns ch-204", "a") + card2(212, 66, 132, 52, "MakeLabel", "fails", "r");
            s += card2(400, 66, 132, 52, "Catch", "moves on", "s") + card2(564, 66, 132, 52, "Refund", "reads $chargeId", "g");
            s += arr(158, 92, 208, 92, "b") + arr(346, 92, 396, 92, "r") + arr(534, 92, 560, 92, "b");
            s += mid(183, 56, "Output", "b") + mid(183, 134, "parcelId") + mid(372, 56, "error", "r");
            s += curve("M 90 122 L 90 188 L 250 188", "p") + card2(254, 164, 212, 48, "variable chargeId", "set by Assign in Charge", "p");
            s += curve("M 470 188 L 630 188 L 630 122", "p");
            return s + mid(360, 232, "Output reaches only the next state; a variable can be read by any later state");
        }, "Keep the payload small: store what later states need in variables", "p"),

        "t57-retry": diagram("Three Retries, Then the Catch Takes Over", 260, () => {
            let s = seg(40, 120, 590, 120, "s");
            [[60, "try 1", "0 s"], [150, "retry 1", "2 s"], [300, "retry 2", "6 s"], [560, "retry 3", "14 s"]].forEach(([x, label, at]) => {
                s += dot(x, 120, "x") + mid(x, 98, label, "r") + mid(x, 146, at);
            });
            s += mid(105, 70, "wait 2 s", "a") + mid(225, 70, "wait 4 s", "a") + mid(430, 70, "wait 8 s", "a");
            s += arr(560, 156, 560, 178, "r") + card(496, 180, 130, 30, "Catch: Refund", "g");
            s += note(40, 40, "IntervalSeconds 2, BackoffRate 2, MaxAttempts 3 (times ignore how long each try takes)", "");
            return s + note(40, 192, "JitterStrategy FULL: each wait is random between 0 and the value shown", "");
        }, "Retries run first; only when they are used up does the catcher choose a new state", "a"),

        "t57-patterns": diagram("How Long the State Waits Depends on the Suffix", 330, () => {
            let s = "";
            [[20, "no suffix", "request-response", "b"], [255, ".sync", "run a job", "p"], [490, ".waitForTaskToken", "callback", "a"]].forEach(([x, suffix, name, k]) => {
                s += panel(x, 12, 210, 250, name.toUpperCase(), k) + mid(x + 105, 52, suffix, k, 12);
            });
            s += card(50, 68, 150, 34, "publish to SNS", "b") + arr(125, 104, 125, 140, "b") + card(50, 142, 150, 34, "HTTP answer", "b") + arr(125, 178, 125, 214, "b") + card(50, 216, 150, 34, "next state", "g");
            s += card(285, 68, 150, 34, "start ECS task", "p") + arr(360, 104, 360, 140, "p") + card(285, 142, 150, 34, "job finishes", "p") + arr(360, 178, 360, 214, "p") + card(285, 216, 150, 34, "next state", "g");
            s += card(520, 68, 150, 34, "send token", "a") + arr(595, 104, 595, 140, "a", "5 4") + card(520, 142, 150, 34, "SendTaskSuccess", "a") + arr(595, 178, 595, 214, "a") + card(520, 216, 150, 34, "next state", "g");
            return s + mid(360, 278, "A callback or job wait has no default timeout: set TimeoutSeconds");
        }, "Pick the pattern by what must be true before the next state starts", "p"),

        "t57-saga": diagram("Every Step Forward Has a Step Back", 320, () => {
            let s = card(24, 56, 152, 42, "ReserveSlot", "g") + card(264, 56, 152, 42, "Charge", "g") + card(504, 56, 152, 42, "MakeLabel fails", "r");
            s += arr(178, 77, 260, 77, "g") + arr(418, 77, 500, 77, "g");
            s += card(24, 164, 152, 42, "ReleaseSlot", "a") + card(264, 164, 152, 42, "Refund", "a") + card(24, 228, 152, 36, "Failed (Fail)", "s");
            s += seg(100, 100, 100, 162, "s", "5 4") + seg(340, 100, 340, 162, "s", "5 4");
            s += mid(146, 134, "undone by") + mid(386, 134, "undone by");
            s += curve("M 580 100 L 580 185 L 420 185", "r") + mid(610, 146, "Catch", "r");
            s += arr(262, 185, 180, 185, "a") + arr(100, 208, 100, 224, "a");
            s += note(24, 40, "forward: local transactions", "") + note(440, 214, "backward: newest first", "a");
            return s + note(196, 244, "a declined card in Charge skips Refund: catch to ReleaseSlot", "");
        }, "Undo only what succeeded, newest first, and make each undo safe to repeat", "a"),

        "t57-distributed-map": diagram("One Parent, Many Children, Each with Its Own History", 320, () => {
            let s = card2(20, 98, 132, 54, "S3 manifest", "40,000 ids", "b") + card2(200, 98, 132, 54, "Parent", "Standard", "a");
            s += arr(154, 125, 196, 125, "b");
            s += nest(376, 14, 190, 250, "400 child runs", "p", "5 4");
            [["child 1", "100 ids"], ["child 2", "100 ids"], ["child 3", "100 ids"]].forEach(([label, sub], i) => {
                s += card2(396, 46 + i * 54, 150, 44, label, sub, "p") + arr(334, 125, 392, 68 + i * 54, "a");
            });
            s += mid(471, 214, "... child 400") + mid(471, 244, "100 at a time", "a");
            s += card2(596, 98, 108, 54, "S3 results", "ResultWriter", "g") + arr(568, 125, 592, 125, "g");
            return s + mid(266, 180, "limits: 256 KiB,") + mid(266, 196, "25,000 events") + mid(266, 236, "batch size: ItemBatcher");
        }, "Batching 100 ids per child cuts 40,000 children to 400", "p"),

        "t57-redrive": diagram("Redrive Starts at the Step That Failed", 280, () => {
            let s = note(24, 36, "first run: stopped with no catch", "");
            s += card(24, 48, 150, 40, "ReserveSlot ok", "g") + card(214, 48, 150, 40, "Charge ok", "g") + card(404, 48, 150, 40, "MakeLabel failed", "r");
            s += arr(176, 68, 210, 68, "g") + arr(366, 68, 400, 68, "g") + card(594, 48, 102, 40, "not reached", "s");
            s += note(24, 126, "redrive: within 14 days, same definition", "a");
            s += card(24, 140, 150, 40, "result kept", "s") + card(214, 140, 150, 40, "result kept", "s") + card(404, 140, 150, 40, "MakeLabel runs", "a") + card(594, 140, 102, 40, "then Done", "g");
            s += arr(556, 160, 590, 160, "a") + arr(176, 160, 210, 160, "s") + arr(366, 160, 400, 160, "a");
            return s + mid(360, 208, "If a catch had led to Fail, a redrive would only enter Fail again");
        }, "A redrive saves finished work: the slot is not reserved and the card not charged twice", "a"),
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
