/* ==========================================================================
   Networking Course - whiteboard SVG diagrams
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
        /* ---- 1. What a network actually is */
        "frame-rewritten-each-hop": diagram("Every Hop Rewrites the Outer Frame — the Inside Never Changes", 252, () => {
            const hops = [["hop 1", "laptop → R1", "aa:07 → ee:01"], ["hop 2", "R1 → R2", "ee:02 → f2:01"], ["hop 3", "R2 → server", "f2:02 → 5e:34"]];
            let s = mid(198, 24, "Ethernet: this hop only", "a") + mid(363, 24, "IP: which machine") + mid(514, 24, "TCP: which program") + mid(637, 24, "HTTP: the message");
            hops.forEach(([hop, who, macs], i) => {
                const y = 36 + i * 50;
                s += note(18, y + 15, hop, "w") + note(18, y + 29, who, "", "start", 9.6);
                s += card(132, y, 132, 36, macs, "a", 11) + card(270, y, 186, 36, "10.0.0.7 → 93.184.216.34", "b", 11);
                s += card(462, y, 104, 36, ":51514 → :443", "b", 11) + card(572, y, 130, 36, "GET /index.html", "b", 11);
            });
            return s + mid(198, 190, "new MAC pair at every hop", "a") + mid(486, 190, "identical on all three hops: end to end", "g");
        }, "The outer header is local and temporary. The inner headers travel end to end, untouched.", "a"),

        "four-layers-what-each-adds": diagram("Four Layers — Each One Adds One Address and One Job", 272, () => {
            const rows = [
                ["4. Application", "gives the bytes a meaning", "URL, host name", "HTTP, DNS, TLS"],
                ["3. Transport", "program to program", "port :443", "TCP, UDP"],
                ["2. Network", "machine to machine, any distance", "IP 93.184.216.34", "IP"],
                ["1. Link", "device to device, same segment", "MAC ee:01", "Ethernet, Wi-Fi"],
            ];
            let s = mid(28, 24, "debug", "a") + arr(28, 208, 28, 36, "a");
            s += mid(120, 24, "layer") + mid(319, 24, "what it moves") + mid(520, 24, "addressed by", "p") + note(598, 24, "examples");
            rows.forEach(([name, job, addr, ex], i) => {
                const y = 34 + i * 46;
                s += card(52, y, 136, 38, name, "b") + box(194, y, 250, 38, "s") + mid(319, y + 23, job, "w");
                s += pill(450, y + 4, 140, 30, addr, "p") + note(598, y + 23, ex);
            });
            return s;
        }, "A lower layer failing looks like a higher one failing. Debug bottom up: link, IP, port, request."),

        /* ---- 2. The link layer */
        "switch-learns-then-forwards": diagram("A Switch Learns From the Source, Forwards by the Destination", 284, () => {
            const side = (x, title, k, inLine, learn, look, lookK, ports) => {
                let s = panel(x, 12, 338, 208, title, k) + mid(x + 169, 60, inLine);
                s += card(x + 14, 72, 140, 32, learn, "p", 10.6) + card(x + 162, 72, 162, 32, look, lookK, 10.6);
                s += mid(x + 84, 120, "1. learn the source", "p", 9.6) + mid(x + 243, 120, "2. look up the destination", lookK, 9.6);
                ports.forEach(([host, what, pk], i) => {
                    const px = x + 14 + i * 79;
                    s += mid(px + 36, 144, `port ${i + 1}`, "", 9.4) + card(px, 150, 73, 32, host, pk) + mid(px + 36, 198, what, pk === "s" ? "" : pk, 9.6);
                });
                return s;
            };
            return side(14, "FRAME 1: A → C, TABLE EMPTY", "b", "in on port 1: aa:07 → cc:09", "aa:07 → port 1", "cc:09 unknown: flood", "r",
                [["A", "sender", "a"], ["B", "flooded", "b"], ["C", "takes it", "g"], ["D", "flooded", "b"]]) +
                side(368, "FRAME 2: C → A, A IS KNOWN", "g", "in on port 3: cc:09 → aa:07", "cc:09 → port 3", "aa:07 known: port 1", "g",
                    [["A", "delivered", "g"], ["B", "silent", "s"], ["C", "sender", "a"], ["D", "silent", "s"]]);
        }, "Unknown destination: flood every other port. Known destination: one port only."),

        "arp-local-or-gateway": diagram("Who Do I ARP For? Mask the Destination First", 300, () => {
            let s = note(40, 34, "I am 10.0.0.7/24", "w") + note(40, 48, "mask 255.255.255.0") + arr(160, 37, 216, 37, "s");
            s += card2(220, 14, 280, 46, "dst AND 255.255.255.0", "same as my network 10.0.0.0 ?", "p");
            s += arr(300, 64, 190, 100, "g") + arr(420, 64, 530, 100, "a");
            s += note(228, 80, "yes: same network", "g", "end") + note(492, 80, "no: different network", "a");
            s += card2(40, 104, 290, 46, "dst 10.0.0.9", "10.0.0.9 AND mask = 10.0.0.0", "b") + card2(390, 104, 290, 46, "dst 93.184.216.34", "AND mask = 93.184.216.0", "b");
            s += arr(185, 154, 185, 184, "g") + arr(535, 154, 535, 184, "a");
            s += card2(40, 188, 290, 46, "ARP for 10.0.0.9 itself", "frame goes to its MAC cc:09", "g") + card2(390, 188, 290, 46, "ARP for gateway 10.0.0.1", "frame goes to router MAC ee:01", "g");
            return s;
        }, "Same network: ARP for the destination itself. Different network: ARP for the default gateway.", "p"),

        /* ---- 3. IP addresses and subnets */
        "cidr-prefix-anatomy": diagram("10.0.4.57/24 — 24 Network Bits, 8 Host Bits, and Everything Else Follows", 228, () => {
            const oct = ["00001010 = 10", "00000000 = 0", "00000100 = 4", "00111001 = 57"];
            let s = note(18, 48, "10.0.4.57", "w") + note(18, 62, "/24") + mid(326, 22, "network: first 24 bits", "b") + mid(618, 22, "host: last 8 bits", "a");
            oct.forEach((o, i) => { s += card(110 + i * 146, 32, 140, 36, o, i < 3 ? "b" : "a", 11); });
            [132, 360, 588].forEach((cx) => { s += arr(618, 72, cx + (618 - cx) * 0.06, 114, "a"); });
            s += card2(24, 120, 216, 46, "network 10.0.4.0", "host bits all 0", "p") + card2(252, 120, 216, 46, "broadcast 10.0.4.255", "host bits all 1", "p");
            return s + card2(480, 120, 216, 46, "254 usable hosts", "2^8 - 2 = .1 to .254", "g");
        }, "Host bits all 0 = the network address. All 1 = broadcast. Everything between is a host."),

        "prefix-bit-halves-block": diagram("Every Extra Prefix Bit Halves the Block", 262, () => {
            const rows = [[24, 254], [25, 126], [26, 62], [27, 30], [28, 14], [29, 6], [30, 2]];
            let s = note(18, 22, "prefix") + note(84, 22, "host bits") + note(170, 22, "usable hosts, drawn to scale");
            rows.forEach(([p, n], i) => {
                const y = 30 + i * 25, w = Math.max(3, Math.round(n * 440 / 254));
                s += note(18, y + 14, `/${p}`, "w", "start", 11.5) + note(84, y + 14, `${32 - p} bits`);
                s += box(170, y, w, 19, i === 0 ? "b" : "a", Math.min(4, w / 2)) + note(170 + w + 10, y + 14, String(n), i === 0 ? "b" : "a", "start", 11);
            });
            return s + note(430, 110, "one more network bit", "a") + note(430, 126, "= one less host bit") + note(430, 142, "= half the addresses");
        }, "Usable hosts = 2^(host bits) - 2. /24 gives 254, /26 gives 62, /30 gives just 2."),

        "dhcp-dora-lease": diagram("DHCP — Four Messages Turn 0.0.0.0 Into a Full Set of Settings", 296, () => {
            let s = card2(180, 12, 140, 42, "new laptop", "no address yet", "b") + card2(530, 12, 140, 42, "DHCP server", "10.0.0.1", "b");
            s += seg(250, 58, 250, 236, "s", "4 5") + seg(600, 58, 600, 236, "s", "4 5");
            const msgs = [
                ["1 DISCOVER  0.0.0.0 → 255.255.255.255 (broadcast)", 1, "a"],
                ["2 OFFER  10.0.0.42 + mask + gateway + DNS", -1, "p"],
                ["3 REQUEST  I take 10.0.0.42 (broadcast)", 1, "a"],
                ["4 ACK  lease committed for 24 h", -1, "g"],
            ];
            msgs.forEach(([label, dir, k], i) => {
                const y = 92 + i * 42;
                s += mid(425, y - 8, label, k) + (dir > 0 ? arr(254, y, 594, y, k) : arr(596, y, 256, y, k));
            });
            s += card2(18, 70, 150, 44, "0.0.0.0", "cannot talk yet", "s") + arr(93, 118, 93, 184, "s", "4 4") + card2(18, 190, 150, 44, "10.0.0.42/24", "gateway, DNS, 24 h", "g");
            return s;
        }, "D-O-R-A. The address is borrowed, not owned: the laptop renews at 50% of the lease.", "g"),
        /* ---- 4. Routing and NAT */
        "longest-prefix-wins": diagram("Routing 93.184.216.34 — the Longest Matching Prefix Wins", 256, () => {
            const rows = [["10.0.0.0/24", "no match", "LAN", "s"], ["93.184.0.0/16", "16 bits", "R3", "b"], ["93.184.216.0/24", "24 bits: wins", "R2", "a"], ["0.0.0.0/0", "0 bits", "R2", "b"]];
            let s = card2(18, 114, 150, 46, "packet", "dst 93.184.216.34", "a") + arr(172, 137, 204, 137, "a");
            s += card2(208, 114, 150, 46, "R1 routing table", "compare every row", "p") + arr(362, 137, 388, 137, "a");
            s += mid(458, 22, "prefix") + mid(580, 22, "bits matched") + mid(679, 22, "next hop");
            rows.forEach(([prefix, bits, hop, k], i) => {
                const y = 32 + i * 44, win = k === "a";
                s += card(392, y, 132, 34, prefix, k, 11) + mid(580, y + 21, bits, k === "s" ? "" : k) + card(656, y, 46, 34, hop, win ? "g" : "s", 11);
            });
            return s + mid(188, 196, "a longer prefix = a more specific route") + mid(188, 92, "R1 knows only the next hop", "p");
        }, "Row order does not matter. The most specific prefix wins; 0.0.0.0/0 matches all and loses every tie.", "a"),

        "nat-rewrites-source": diagram("NAT Swaps the Source on the Way Out and Swaps It Back on the Reply", 302, () => {
            let s = card2(18, 96, 150, 46, "laptop", "10.0.0.7:51514", "b") + card2(285, 96, 150, 46, "NAT router", "public 203.0.113.5", "p") + card2(552, 96, 150, 46, "web server", "93.184.216.34:443", "b");
            s += arr(172, 109, 281, 109, "a") + arr(439, 109, 548, 109, "a") + arr(548, 131, 439, 131, "g") + arr(281, 131, 172, 131, "g");
            s += note(18, 62, "going out", "a") + pill(131, 44, 190, 28, "src 10.0.0.7:51514", "a") + pill(399, 44, 190, 28, "src 203.0.113.5:40001", "a");
            s += note(18, 190, "coming back", "g") + pill(131, 172, 190, 28, "dst 10.0.0.7:51514", "g") + pill(399, 172, 190, 28, "dst 203.0.113.5:40001", "g");
            s += seg(360, 146, 360, 208, "p", "4 4") + card(190, 212, 340, 30, "NAT table: 10.0.0.7:51514 = 203.0.113.5:40001", "p", 10.6);
            return s;
        }, "The reply finds the laptop only because the router remembered the swap. No table entry: dropped.", "p"),

        /* ---- 5. Ports, sockets and the two transports */
        "four-tuple-one-port-many-sockets": diagram("One Port, Three Connections — the Four-Tuple Keeps Them Apart", 266, () => {
            const rows = [["1.2.3.4:51514", "client A", "fd 4", "b"], ["5.6.7.8:44120", "client B", "fd 5", "b"], ["1.2.3.4:51520", "client A again: new source port", "fd 6", "a"]];
            let s = card2(290, 76, 140, 56, "9.9.9.9:443", "one listening port", "p");
            rows.forEach(([remote, who, fd, k], i) => {
                const y = 22 + i * 60;
                s += card2(18, y, 200, 44, remote, who, k) + arr(222, y + 22, 286, 92 + i * 12, k);
                s += arr(434, 92 + i * 12, 498, y + 22, k) + card2(502, y, 200, 44, `socket ${fd}`, `remote ${remote}`, "g");
            });
            return s + mid(360, 202, "four-tuple = (src ip, src port, dst ip, dst port)", "p");
        }, "Only one of the four fields has to differ. The server is limited by memory, not by 65535 ports."),

        "udp-vs-tcp-one-loss": diagram("Same Five Messages, Same Lost Packet — Two Different Outcomes", 270, () => {
            const side = (x, title, k, got, hl, line1, line2, lk) =>
                panel(x, 12, 338, 194, title, k) + note(x + 14, 66, "sent") + cells(["1", "2", "3", "4", "5"], x + 92, 46, 46, { h: 30 }) +
                mid(x + 169, 99, "network drops 4, swaps 2 and 3") + note(x + 14, 136, "app reads") + cells(got, x + 92, 116, 46, { k: "g", hl, h: 30 }) +
                mid(x + 169, 170, line1, lk) + mid(x + 169, 186, line2, "", 9.6);
            return side(14, "UDP: NO PROMISES", "b", ["1", "3", "2", "5", "-"], { 1: "a", 2: "a", 4: "r" }, "4 is gone, 2 and 3 are swapped", "nobody is told: your code must cope", "r") +
                side(368, "TCP: ORDERED AND COMPLETE", "p", ["1", "2", "3", "4", "5"], {}, "4 is resent, 5 waits for it", "the app sees a pause, never a gap", "g");
        }, "One decision separates them: who handles loss. UDP: your code. TCP: the kernel, and you wait."),

        /* ---- 6. The TCP connection */
        "tcp-states-both-sides": diagram("TCP States on Both Sides — and What a Pile-Up in Each One Means", 274, () => {
            const row = (y, states, events) => states.map(([name, k], i) =>
                card(20 + i * 116, y, 100, 34, name, k, 10.4) + (i < 5 ? arr(122 + i * 116, y + 17, 132 + i * 116, y + 17, "s") + mid(128 + i * 116, y + 50, events[i], "", 9.6) : "")).join("");
            let s = note(20, 24, "side that opens, then closes first (client)", "w") + mid(186, 46, "stuck here: SYNs are dropped", "a", 9.6) + mid(534, 46, "many here: reuse connections", "a", 9.6);
            s += row(54, [["CLOSED", "s"], ["SYN_SENT", "a"], ["ESTABLISHED", "g"], ["FIN_WAIT_1, 2", "b"], ["TIME_WAIT", "a"], ["CLOSED", "s"]], ["send SYN", "get SYN+ACK", "send FIN", "get ACK, FIN", "wait ~60 s"]);
            s += note(20, 136, "other side (server)", "w");
            s += row(146, [["LISTEN", "s"], ["SYN_RCVD", "b"], ["ESTABLISHED", "g"], ["CLOSE_WAIT", "r"], ["LAST_ACK", "b"], ["CLOSED", "s"]], ["get SYN", "get ACK", "get FIN", "app close()", "get ACK"]);
            return s + mid(418, 214, "stuck here: your app never called close()", "r", 9.6);
        }, "SYN_SENT piling up: firewall. CLOSE_WAIT: missing close(). TIME_WAIT: too many short connections.", "a"),

        "keepalive-one-handshake": diagram("Keep-Alive Pays the Handshake Once — a New Connection Pays It Every Time", 264, () => {
            const X = 196, bar = (i, y, label, k) => card(X + i * 80, y, 76, 30, label, k, 10.6);
            let s = note(X, 24, "3 requests, drawn to scale: handshake = 1 round trip = 80 ms, each GET = 80 ms");
            s += note(18, 58, "new connection", "w") + note(18, 72, "for every request", "", "start", 9.6);
            [0, 1, 2].forEach((i) => { s += bar(i * 2, 42, "handshake", "a") + bar(i * 2 + 1, 42, `GET ${i + 1}`, "b"); });
            s += note(X, 90, "480 ms, 3 handshakes, 3 sockets left in TIME_WAIT for ~60 s", "r");
            s += note(18, 132, "keep-alive", "w") + note(18, 146, "one connection reused", "", "start", 9.6);
            s += bar(0, 116, "handshake", "a") + [1, 2, 3].map((i) => bar(i, 116, `GET ${i}`, "b")).join("");
            s += card(X + 320, 116, 156, 30, "160 ms saved", "g", 10.6);
            s += note(X, 164, "320 ms, 1 handshake, 1 socket that closes once at the end", "g");
            s += seg(X, 182, X + 480, 182, "s");
            for (let t = 0; t <= 480; t += 80) s += seg(X + t, 178, X + t, 186, "s") + mid(X + t, 200, t === 480 ? "480 ms" : t, "", 9.6);
            return s;
        }, "Reuse the connection: one handshake for many requests, and no pile of sockets in TIME_WAIT.", "g"),

        /* ---- 7. Reliability */
        "cumulative-ack-hole": diagram("One Lost Segment Pins the ACK — Three Duplicates Trigger the Resend", 256, () => {
            const rows = [
                ["1000 arrives", "in order", ["1000", "", "", "", ""], { 0: "g" }, "ACK 2000", "b"],
                ["3000, 4000, 5000 arrive", "2000 was lost on the way", ["1000", "hole", "3000", "4000", "5000"], { 0: "g", 1: "r", 2: "b", 3: "b", 4: "b" }, "ACK 2000 x3", "a"],
                ["2000 is resent", "the hole is filled", ["1000", "2000", "3000", "4000", "5000"], { 0: "g", 1: "g", 2: "g", 3: "g", 4: "g" }, "ACK 6000", "g"],
            ];
            let s = note(18, 22, "what arrives") + mid(368, 22, "receiver's buffer, by first byte number") + mid(641, 22, "ACK sent back");
            rows.forEach(([what, sub, list, hl, ack, k], i) => {
                const y = 34 + i * 60;
                s += note(18, y + 15, what, "w") + note(18, y + 29, sub, "", "start", 9.6) + cells(list, 196, y, 70, { k: "s", hl, h: 34 });
                s += arr(544, y + 17, 576, y + 17, k) + pill(580, y + 2, 122, 30, ack, k);
            });
            return s + mid(438, 142, "received, but stuck behind the hole", "b", 9.6);
        }, "A cumulative ACK names the next byte wanted. Three duplicates = resend that byte now, no timer.", "g"),

        "fast-retransmit-vs-rto-cost": diagram("A Timeout Stalls the Connection Far Longer Than a Fast Retransmit", 248, () => {
            const rows = [
                ["3 duplicate ACKs", "fast retransmit, window halves", 50, "about 50 ms = 1 RTT", "g"],
                ["timer fires (RTO)", "window drops to 1 segment", 250, "250 ms", "a"],
                ["resend lost too", "RTO doubles", 500, "500 ms", "r"],
                ["lost again", "RTO doubles again", 1000, "1 s", "r"],
            ];
            let s = note(18, 22, "how the loss is noticed") + note(232, 22, "wait before the resend, drawn to scale (RTT 50 ms)");
            rows.forEach(([what, sub, ms, label, k], i) => {
                const y = 34 + i * 40, w = Math.round(ms * 0.43);
                s += note(18, y + 10, what, "w") + note(18, y + 23, sub, "", "start", 9.6) + box(232, y, w, 24, k, 5) + note(232 + w + 10, y + 16, label, k, "start", 11);
            });
            return s;
        }, "A p50 of 5 ms with a p99 near 200 ms or 1 s is a retransmission timeout, not slow code.", "a"),
        /* ---- 8. Flow control and congestion control */
        "two-windows-smaller-wins": diagram("Two Windows Limit the Sender — Only the Smaller One Counts", 274, () => {
            let s = card2(18, 100, 150, 50, "sender", "in flight: min(6, 4) = 4", "a") + card2(285, 100, 150, 50, "network", "guarded by cwnd", "b") + card2(552, 100, 150, 50, "receiver", "guarded by rwnd", "b");
            s += arr(172, 125, 281, 125, "a") + arr(439, 125, 548, 125, "a") + mid(226, 117, "data", "a", 9.6) + mid(494, 117, "data", "a", 9.6);
            s += curve("M 627 96 C 627 34, 93 34, 93 94", "p") + mid(360, 30, "rwnd = 6 segments: free space in the receiver's buffer, sent in every ACK", "p");
            s += curve("M 360 154 C 360 200, 93 200, 93 156", "p") + mid(250, 212, "cwnd = 4 segments: the sender's own guess, learned from loss", "p");
            return s + note(452, 184, "flow control: protects the receiver", "", "start", 9.6) + note(452, 200, "congestion control: protects the network", "", "start", 9.6);
        }, "Throughput = window / RTT. A 64 KB window on a 100 ms path tops out at about 5 Mbit/s."),

        "cwnd-sawtooth": diagram("cwnd Climbs Until a Packet Drops, Halves, Then Climbs Again", 268, () => {
            const v = [1, 2, 4, 8, 16, 32, 64, 32, 33, 34, 35, 36, 18, 19, 20, 21];
            const px = (i) => 70 + i * 41.3, py = (n) => Math.round((190 - n * 150 / 64) * 10) / 10;
            const dot = (i, k) => `<circle cx="${px(i)}" cy="${py(v[i])}" r="4" fill="${P[k][0]}"/>`;
            let s = seg(60, 30, 60, 192) + seg(60, 192, 702, 192) + note(18, 22, "cwnd (segments)") + mid(600, 208, "round trips (one RTT each)");
            s += note(52, 44, "64", "", "end") + note(52, 119, "32", "", "end") + note(52, 190, "1", "", "end");
            for (let i = 0; i < 15; i++) {
                const drop = i === 6 || i === 11, k = drop ? "r" : i < 6 ? "p" : "b";
                s += seg(px(i), py(v[i]), px(i + 1), py(v[i + 1]), k, drop ? "4 4" : "", 2);
            }
            v.forEach((n, i) => { s += dot(i, i === 6 || i === 11 ? "r" : i < 6 ? "p" : "b"); });
            s += note(84, 100, "slow start", "p") + note(84, 114, "doubles every round trip", "p", "start", 9.6);
            s += note(330, 44, "loss at 64: halve to 32", "r") + note(536, 98, "loss at 36: halve to 18", "r");
            return s + note(356, 134, "then +1 per round trip", "b") + note(600, 168, "and again", "b");
        }, "Loss is the only feedback. The sender finds the limit by going past it: the sawtooth.", "p"),

        /* ---- 9. DNS */
        "dns-delegation-tree": diagram("www.example.com — Each Server Knows Only the Next Level Down", 304, () => {
            let s = card2(18, 70, 160, 46, "recursive resolver", "asks one level at a time", "p") + card2(18, 186, 160, 44, "browser", "asks the resolver once", "b") + arr(98, 182, 98, 120, "b");
            s += arr(182, 78, 386, 36, "p", "4 4") + arr(182, 93, 396, 92, "p", "4 4") + arr(182, 108, 376, 150, "p", "4 4");
            s += note(196, 38, "1 who runs .com?", "p") + note(250, 80, "2 who runs example.com?", "p", "start", 9.6) + note(190, 152, "3 where is www?", "p");
            s += seg(472, 48, 556, 74) + seg(490, 36, 656, 74) + seg(470, 108, 574, 134) + seg(484, 168, 596, 194);
            s += arr(440, 48, 440, 72, "a") + arr(440, 108, 440, 132, "a") + arr(440, 168, 440, 192, "g");
            s += card(390, 16, 100, 32, ". (root)", "a") + card(400, 76, 80, 32, "com", "a") + card(520, 76, 80, 32, "org", "s") + card(620, 76, 80, 32, "net", "s");
            s += card(380, 136, 120, 32, "example.com", "a") + card(530, 136, 110, 32, "google.com", "s");
            s += card(350, 196, 180, 32, "www = 93.184.216.34", "g") + card(560, 196, 80, 32, "mail", "s");
            return s + mid(440, 244, "the answer, cached for its TTL of 300 s", "g", 9.6);
        }, "No server holds the whole catalogue. Each one refers you one level down; the last one answers.", "a"),

        "dns-ttl-lower-first": diagram("Lower the TTL a Full TTL Before the Change, Not on the Day", 260, () => {
            let s = seg(440, 34, 440, 180, "s", "4 4") + mid(440, 26, "record changes here", "w") + arr(200, 180, 702, 180, "s") + mid(660, 196, "time");
            s += note(18, 62, "change on the day", "w") + note(18, 76, "TTL is still 3600 s", "", "start", 9.6);
            s += box(444, 50, 220, 30, "r") + mid(554, 69, "old IP still served: up to 1 h", "r");
            s += note(18, 138, "lower the TTL first", "w") + note(18, 152, "3600 s to 60 s, then wait", "", "start", 9.6);
            s += note(216, 116, "TTL lowered here", "a") + box(216, 126, 220, 30, "a") + mid(326, 145, "wait 1 h: old copies expire", "a");
            return s + box(444, 126, 8, 30, "g", 3) + note(460, 145, "60 s later all see the new IP", "g");
        }, "A TTL already handed out cannot be withdrawn. Lower it first, wait one old TTL, then change.", "g"),

        /* ---- 10. HTTP */
        "hol-blocking-moves-down": diagram("Head-of-Line Blocking Moves Down the Stack, Then Disappears", 278, () => {
            const col = (x, title, k, bands, line1, lk, line2) =>
                panel(x, 12, 220, 200, title, k) + bands.map(([label, bk], i) => card(x + 14, 52 + i * 40, 192, 32, label, bk, 10.4)).join("") +
                mid(x + 110, 184, line1, lk) + mid(x + 110, 199, line2, "", 9.4);
            return col(14, "HTTP/1.1", "b", [["HTTP: 1 request at a time", "r"], ["TLS", "s"], ["TCP", "s"]], "blocked in HTTP", "r", "so browsers open 6 connections") +
                col(250, "HTTP/2", "b", [["HTTP/2: many streams", "g"], ["TLS", "s"], ["TCP: one ordered stream", "r"]], "blocked in TCP", "r", "1 lost packet stalls all streams") +
                col(486, "HTTP/3", "g", [["HTTP/3: many streams", "g"], ["QUIC: order per stream", "g"], ["UDP", "s"]], "not blocked", "g", "a loss stalls only its own stream");
        }, "Each version removes the blocking from one layer. HTTP/3 ends it by replacing TCP with QUIC."),

        "http-retry-decision": diagram("Retry or Not? The Status Code Decides First, the Method Second", 304, () => {
            let s = card2(250, 14, 220, 46, "the request failed", "what is the status code?", "p");
            s += arr(300, 64, 156, 100, "r") + note(214, 84, "4xx", "r", "end") + arr(420, 64, 560, 100, "a") + note(504, 84, "5xx or 429", "a");
            s += card2(40, 104, 220, 46, "do not retry", "the request itself is wrong", "r") + card2(450, 104, 230, 46, "safe to repeat?", "is the method idempotent", "p");
            s += arr(520, 154, 384, 188, "g") + note(420, 174, "GET, PUT, DELETE", "g", "end") + arr(610, 154, 610, 188, "a") + note(620, 176, "POST", "a");
            s += card2(250, 192, 220, 46, "retry", "with backoff and jitter", "g") + card2(490, 192, 212, 46, "retry only with a key", "an idempotency key", "a");
            return s + note(40, 172, "examples: 400, 401, 404") + note(40, 188, "a retry gets the same answer");
        }, "4xx: fix the request. 5xx and 429: retry with backoff, but only what is safe to repeat.", "p"),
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
