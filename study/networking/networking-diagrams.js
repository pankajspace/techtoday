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
        }, "Row order does not matter. The longest match wins; 0.0.0.0/0 is used only when nothing else fits.", "a"),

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
            s += arr(300, 64, 156, 100, "r") + note(214, 84, "other 4xx", "r", "end") + arr(420, 64, 560, 100, "a") + note(504, 84, "5xx or 429", "a");
            s += card2(40, 104, 220, 46, "do not retry", "the request itself is wrong", "r") + card2(450, 104, 230, 46, "safe to repeat?", "is the method idempotent", "p");
            s += arr(520, 154, 384, 188, "g") + note(420, 174, "GET, PUT, DELETE", "g", "end") + arr(610, 154, 610, 188, "a") + note(620, 176, "POST", "a");
            s += card2(250, 192, 220, 46, "retry", "with backoff and jitter", "g") + card2(490, 192, 212, 46, "retry only with a key", "an idempotency key", "a");
            return s + note(40, 172, "examples: 400, 401, 404") + note(40, 188, "a retry gets the same answer");
        }, "4xx: fix the request (429 excepted). 5xx and 429: back off, and repeat only what is safe.", "p"),

        /* ---- 11. TLS */
        "tls-certificate-chain": diagram("Trusting example.com — Follow the Signatures Up to a Root You Already Have", 252, () => {
            let s = panel(16, 12, 460, 150, "SENT BY THE SERVER", "b") + panel(500, 12, 204, 150, "ALREADY ON YOUR MACHINE", "g");
            s += card2(30, 60, 190, 50, "leaf certificate", "name: example.com", "b") + card2(272, 60, 190, 50, "intermediate CA", "vouches for the leaf", "b");
            s += card2(514, 60, 176, 50, "root CA", "in the trust store", "g");
            s += arr(222, 85, 268, 85, "a") + mid(246, 77, "signed by", "a", 9) + arr(464, 85, 510, 85, "a");
            s += mid(125, 132, "also check: name matches,", "", 9.6) + mid(125, 147, "not expired", "", 9.6);
            s += mid(367, 132, "leave this out and many", "r", 9.6) + mid(367, 147, "libraries reject the leaf", "r", 9.6);
            s += mid(602, 132, "never sent as proof:", "", 9.6) + mid(602, 147, "you trust it already", "", 9.6);
            return s + mid(360, 187, "every link holds → you are really talking to example.com", "g");
        }, "Identity comes from the chain. Skip the check and you have a private channel to a stranger.", "p"),

        /* ---- 12. Proxies */
        "l4-vs-l7-balancer": diagram("A Layer 4 Balancer Sees Addresses — a Layer 7 Balancer Reads the Request", 296, () => {
            let s = panel(14, 12, 338, 224, "LAYER 4: FORWARDS PACKETS", "b") + panel(368, 12, 338, 224, "LAYER 7: ENDS THE CONNECTION", "p");
            s += card2(34, 52, 298, 44, "10.0.0.7:51514 → :443", "all it reads: the 4-tuple", "b") + card2(388, 52, 298, 44, "GET /api/users", "decrypts TLS, reads the request", "p");
            s += arr(183, 100, 183, 122, "b") + arr(537, 100, 537, 122, "p");
            s += card(83, 126, 200, 30, "pick by 4-tuple", "b", 10.6) + card(437, 126, 200, 30, "pick by path", "p", 10.6);
            s += arr(150, 158, 98, 182, "b") + arr(216, 158, 268, 182, "s", "4 4") + arr(504, 158, 452, 182, "g") + arr(570, 158, 622, 182, "s", "4 4");
            s += card(34, 186, 128, 30, "backend 1", "g", 10.6) + card(204, 186, 128, 30, "backend 2", "s", 10.6);
            s += card(388, 186, 128, 30, "/api servers", "g", 10.6) + card(558, 186, 128, 30, "/img servers", "s", 10.6);
            return s;
        }, "L4: fast and blind to content. L7: routes by path, header or cookie, so it must hold the TLS key."),

        /* ---- 13. Debugging */
        "refused-vs-timeout": diagram("Connect to Port 443 — the Kind of Failure Tells You Where to Look", 290, () => {
            let s = card2(250, 14, 220, 46, "nc -vz host 443", "send a SYN and wait", "a");
            s += arr(300, 64, 140, 104, "g") + arr(360, 64, 360, 104, "r") + arr(420, 64, 580, 104, "r");
            s += note(196, 80, "SYN-ACK", "g", "end") + note(368, 88, "RST", "r") + note(524, 80, "silence", "r");
            s += card2(24, 108, 216, 46, "connected", "the port is open", "g") + card2(252, 108, 216, 46, "Connection refused", "a machine answered: no", "r") + card2(480, 108, 216, 46, "Connection timed out", "no answer at all", "r");
            s += arr(132, 158, 132, 176, "g") + arr(360, 158, 360, 176, "p") + arr(588, 158, 588, 176, "p");
            s += card2(24, 180, 216, 46, "go up the ladder", "TLS, then HTTP", "g") + card2(252, 180, 216, 46, "application problem", "nothing is listening there", "p") + card2(480, 180, 216, 46, "network problem", "firewall or wrong address", "p");
            return s;
        }, "Refused: you reached a machine. Timed out: something dropped the packet, or nobody is there.", "p"),

        /* ---- 15. Why layers */
        "layers-swap-independently": diagram("Replace One Layer and the Others Keep Working", 290, () => {
            const rows = [
                ["meaning", "HTTP/1.1", "HTTP/2", "HTTP/3"],
                ["reliability", "TCP", "QUIC over UDP", ""],
                ["reaching strangers", "IPv4", "IPv6", ""],
                ["sharing + signalling", "Ethernet", "Wi-Fi", "fibre"],
            ];
            let s = mid(108, 24, "problem it solves", "p") + mid(458, 24, "implementations that have come and gone or coexist");
            rows.forEach(([job, ...impls], i) => {
                const y = 34 + i * 50;
                s += card(24, y, 168, 34, job, "p", 10.6);
                const w = impls[2] ? 160 : 244;
                impls.filter(Boolean).forEach((m, j) => { s += card(210 + j * (w + 8), y, w, 34, m, i === 2 && j === 1 ? "a" : "b", 11); });
                if (i < 3) s += seg(210, y + 42, 706, y + 42, "s", "4 4");
            });
            return s + mid(458, 230, "dashed line = a fixed interface: swap IPv4 for IPv6 and HTTP does not change", "a");
        }, "Layers exist so each part can evolve on its own while the interface between them stays fixed."),

        /* ---- 16. OSI and TCP/IP */
        "osi-onto-tcp-ip": diagram("Seven OSI Layers Fold Into Four TCP/IP Layers", 306, () => {
            const osi = [["7 Application", "b"], ["6 Presentation", "a"], ["5 Session", "s"], ["4 Transport", "p"], ["3 Network", "g"], ["2 Data link", "b"], ["1 Physical", "b"]];
            const y = (i) => 34 + i * 30;
            let s = mid(114, 24, "OSI: the words") + mid(391, 24, "TCP/IP: what runs") + mid(615, 24, "who works here");
            osi.forEach(([name, k], i) => { s += card(24, y(i), 180, 26, name, k, 10.6); });
            const tcpip = [[0, 3, "Application", "b"], [3, 1, "Transport", "p"], [4, 1, "Internet", "g"], [5, 2, "Link", "b"]];
            tcpip.forEach(([start, n, name, k]) => {
                const h = n * 30 - 4;
                s += card(300, y(start), 182, h, name, k, 11.5);
                for (let i = start; i < start + n; i++) s += seg(208, y(i) + 13, 296, y(start) + h / 2, k, "", 1.2);
            });
            s += pill(530, y(1), 170, 26, "TLS: label is loose", "a") + pill(530, y(3), 170, 26, "L4 balancer: ports", "p");
            return s + pill(530, y(0), 170, 26, "L7 balancer: HTTP", "b") + pill(530, y(4), 170, 26, "router: IP address", "g") + pill(530, y(5), 170, 26, "switch: MAC address", "b");
        }, "Use OSI numbers to talk (L4, L7). Use the four TCP/IP layers to reason about real software."),

        /* ---- 17. Encapsulation */
        "header-overhead-small-vs-large": diagram("The Same 54 Header Bytes: 98% of a Keystroke, 3.6% of a Bulk Segment", 262, () => {
            let s = note(24, 30, "headers on every packet:", "w") + card(200, 16, 136, 24, "Ethernet 14", "a", 10.4) + card(340, 16, 136, 24, "IPv4 20", "a", 10.4) + card(480, 16, 136, 24, "TCP 20", "a", 10.4);
            s += note(24, 72, "SSH keystroke: 54 B of headers + 1 B of data = 55 B", "w");
            s += box(24, 82, 660, 30, "a", 4) + mid(354, 101, "headers 54 B = 98%", "a") + box(686, 82, 12, 30, "g", 2) + note(698, 128, "data 1 B", "g", "end");
            s += note(24, 148, "bulk segment: 54 B of headers + 1460 B of data = 1514 B", "w");
            s += box(24, 158, 24, 30, "a", 2) + box(50, 158, 648, 30, "g", 4) + mid(374, 177, "data 1460 B = 96.4%", "g") + note(24, 204, "headers 3.6%", "a");
            return s;
        }, "Overhead is per packet, so many tiny messages waste the link. Batch them when you can.", "a"),

        /* ---- 18. Bandwidth-delay product */
        "bdp-window-idle-pipe": diagram("A Small Window Leaves the Link Idle for Most of Each Round Trip", 256, () => {
            let s = note(24, 28, "100 Mbit/s link, 80 ms RTT: BDP = 12.5 MB/s × 0.08 s = 1 MB", "w");
            s += note(24, 62, "window 64 KB", "a") + note(696, 62, "64 KB per 80 ms = 6.5 Mbit/s", "r", "end");
            s += box(24, 72, 44, 34, "a", 3) + box(70, 72, 626, 34, "s", 3) + mid(383, 93, "idle for about 75 ms, waiting for the ACK", "r") + note(24, 120, "sending: 5 ms", "a");
            s += note(24, 148, "window 1 MB (= BDP)", "g") + note(696, 148, "1 MB per 80 ms = 100 Mbit/s", "g", "end");
            s += box(24, 158, 672, 34, "g", 3) + mid(360, 179, "sending for all 80 ms: the first ACK arrives as the window ends", "g");
            return s;
        }, "Throughput = window ÷ RTT. To fill the pipe, the data in flight must reach the BDP."),

        /* ---- 19. Ethernet */
        "ethernet-frame-fields": diagram("An Ethernet Frame — Addresses First, Payload in the Middle, Checksum Last", 196, () => {
            const f = [[18, 140, "destination MAC", "6 bytes", "g", "who gets it", "(this hop)"], [164, 140, "source MAC", "6 bytes", "b", "who sent it", "(this hop)"],
                [310, 84, "ethertype", "2 bytes", "p", "what is inside", "0x0800 = IPv4"], [400, 216, "payload", "46 to 1500 bytes", "a", "the IP packet", "lives here"], [622, 80, "FCS", "4 bytes", "r", "CRC-32:", "detects only"]];
            let s = "";
            f.forEach(([x, w, name, size, k, a, b]) => { s += card2(x, 34, w, 52, name, size, k) + mid(x + w / 2, 106, a, "w") + mid(x + w / 2, 121, b); });
            [[18, "byte 0"], [164, "6"], [310, "12"], [400, "14"], [622, "n"]].forEach(([x, t]) => { s += note(x, 24, t, "", "start", 9.4); });
            return s + note(702, 24, "n + 4", "", "end", 9.4);
        }, "14 bytes of header, then the payload, then 4 bytes of CRC. A damaged frame is just dropped."),

        "collision-vs-broadcast-domain": diagram("A Switch Splits Collision Domains but Keeps One Broadcast Domain", 290, () => {
            let s = panel(18, 12, 684, 218, "ONE BROADCAST DOMAIN", "a") + card2(260, 54, 200, 46, "switch", "full duplex ports", "b");
            ["A", "B", "C", "D"].forEach((h, i) => {
                const x = 40 + i * 166;
                s += box(x, 132, 142, 66, "g", 10) + card(x + 36, 142, 70, 28, h, i ? "b" : "a") + mid(x + 71, 188, "own collision domain", "g", 9.4);
            });
            s += arr(111, 140, 270, 100, "a") + arr(310, 104, 277, 128, "a", "4 4") + arr(410, 104, 443, 128, "a", "4 4") + arr(450, 100, 609, 128, "a", "4 4");
            s += note(150, 70, "A sends to", "a") + note(150, 85, "ff:ff:ff:ff:ff:ff", "a");
            return s + mid(360, 217, "the switch copies the broadcast to B, C and D", "a");
        }, "Switches ended collisions. Only VLANs, or a router between subnets, stop a broadcast.", "a"),

        /* ---- 20. Switching */
        "stp-blocks-one-link": diagram("Two Cables Make a Loop — Spanning Tree Blocks One to Break It", 290, () => {
            const side = (x, title, k, blocked) => {
                let s = panel(x, 12, 338, 196, title, k) + card(x + 20, 80, 100, 44, "switch 1", "b") + card(x + 218, 80, 100, 44, "switch 2", "b");
                s += curve(`M ${x + 76} 76 C ${x + 120} 42, ${x + 218} 42, ${x + 260} 76`, k);
                s += blocked ? seg(x + 76, 128, x + 116, 152, "s", "5 5") + seg(x + 222, 152, x + 262, 128, "s", "5 5") + pill(x + 119, 142, 100, 24, "blocked", "s")
                    : curve(`M ${x + 262} 128 C ${x + 218} 164, ${x + 120} 164, ${x + 78} 128`, "r");
                return s;
            };
            let s = side(14, "NO SPANNING TREE", "r", false) + mid(183, 112, "broadcast", "r") + mid(183, 186, "circles forever: no TTL at layer 2", "r", 10);
            return s + side(368, "WITH SPANNING TREE", "g", true) + mid(537, 112, "one path", "g") + mid(537, 186, "spare unblocks if the top link fails", "", 10) + mid(360, 225, "same wiring on both sides: only the port state differs", "w");
        }, "Spanning tree leaves exactly one active path. Spare cables wait until a link fails."),

        "vlan-trunk-tag": diagram("Two VLANs Share the Hardware — the Trunk Tags Each Frame to Keep Them Apart", 290, () => {
            let s = panel(18, 12, 250, 130, "SWITCH 1", "s") + panel(452, 12, 250, 130, "SWITCH 2", "s");
            [30, 464].forEach((x) => { s += card2(x, 54, 108, 46, "PCs", "VLAN 10", "b") + card2(x + 118, 54, 108, 46, "printers", "VLAN 20", "p") + mid(x + 113, 126, "no forwarding between VLANs", "r", 9.6); });
            s += arr(272, 77, 448, 77, "a") + mid(360, 66, "trunk", "a") + mid(360, 96, "carries 10 and 20", "a", 9.6);
            s += note(18, 170, "frame on the trunk (PC on switch 1 → PC on switch 2):", "w");
            [[18, 110, "dst MAC", "b"], [132, 110, "src MAC", "b"], [246, 150, "802.1Q: VLAN 10", "a"], [400, 70, "type", "b"], [474, 150, "payload", "b"], [628, 74, "FCS", "b"]].forEach(([x, w, l, k]) => { s += card(x, 180, w, 32, l, k, 10.6); });
            return s + mid(321, 230, "+4 bytes: largest frame 1518 → 1522", "a");
        }, "One VLAN = one broadcast domain = usually one subnet. Crossing VLANs needs a router.", "p"),

        /* ---- 21. ARP */
        "arp-frame-local-vs-remote": diagram("Local or Remote Changes the Destination MAC, Never the Destination IP", 286, () => {
            let s = card2(200, 12, 320, 46, "destination AND my_mask", "== my_network ? (10.0.0.0/24)", "p");
            const row = (y, k, ans, why, mac, owner, ip) =>
                note(24, y + 14, ans, k) + note(24, y + 30, why, "", "start", 9.6) +
                card2(236, y, 210, 40, "dst MAC " + mac, owner, k) + card2(452, y, 244, 40, "dst IP " + ip, "the real destination", "b");
            s += mid(341, 80, "Ethernet header", "a") + mid(574, 80, "IP header", "b");
            s += row(90, "g", "yes: ARP for 10.0.0.9", "frame goes straight to it", "cc:09", "10.0.0.9 itself", "10.0.0.9");
            s += row(146, "a", "no: ARP for 10.0.0.1", "frame goes to the gateway", "ee:01", "the router", "93.184.216.34");
            return s + mid(360, 215, "wrong mask: some local hosts look remote  •  wrong gateway: only local hosts work", "r", 10);
        }, "ARP finds the next hop. The MAC names that next hop; the IP still names the final target.", "p"),

        "gratuitous-arp-failover": diagram("Failover — One Gratuitous ARP Moves 10.0.0.50 to the Standby", 286, () => {
            const side = (x, title, k, mac, aK, aSub, bK, bSub) =>
                panel(x, 12, 338, 214, title, k) + card2(x + 70, 52, 198, 46, "client ARP cache", "10.0.0.50 → " + mac, k) +
                card2(x + 16, 160, 144, 50, "server A  aa:11", aSub, aK) + card2(x + 178, 160, 144, 50, "server B  bb:22", bSub, bK);
            let s = side(14, "BEFORE", "b", "aa:11", "g", "holds 10.0.0.50", "s", "standby") + arr(130, 101, 102, 156, "g") + note(128, 134, "traffic", "g");
            s += side(368, "AFTER A FAILS", "g", "bb:22", "r", "down", "g", "takes 10.0.0.50");
            s += arr(596, 156, 570, 102, "a", "5 4") + note(590, 122, "broadcast:", "a") + note(598, 137, "\"10.0.0.50 is", "a") + note(606, 151, "at bb:22\"", "a");
            return s;
        }, "Nobody asked, yet hosts and switches believe it. The same trust makes ARP spoofing possible.", "a"),

        /* ---- 22. IPv4 addressing */
        "private-range-clash": diagram("Two Companies Merge — the Same Private Block Cannot Be Linked", 270, () => {
            const side = (x, title, k, netA, netB, send, res1, res2) =>
                panel(x, 12, 338, 204, title, k) + card2(x + 14, 52, 130, 46, "company A", netA, "b") + card2(x + 194, 52, 130, 46, "company B", netB, "b") +
                seg(x + 148, 75, x + 190, 75, k, "5 4") + mid(x + 169, 67, "VPN", k) +
                pill(x + 64, 114, 210, 28, send, "a") + arr(x + 169, 146, x + 169, 160, k) + card2(x + 34, 164, 270, 42, res1, res2, k);
            return side(14, "BOTH PICKED THE DEFAULT", "r", "10.0.0.0/16", "10.0.0.0/16", "A sends to 10.0.0.5", "10.0.0.5 is in both", "never leaves company A") +
                side(368, "UNUSUAL BLOCKS", "g", "10.87.0.0/16", "10.42.0.0/16", "A sends to 10.42.0.5", "only company B has it", "one route: 10.42.0.0/16 → VPN");
        }, "Pick an unusual private block on day one. Overlapping networks need double NAT to link.", "a"),

        /* ---- 23. Subnetting */
        "vlsm-split-one-24": diagram("One /24, Split to Fit — a /25, a /26 and Two /27s", 262, () => {
            let s = note(40, 24, "the block you were given", "w") + card(40, 32, 640, 34, "10.0.4.0/24  =  256 addresses", "b");
            s += arr(360, 70, 360, 100, "p") + note(372, 90, "split by need", "p");
            [[40, 320, "/25 = 128", "126 hosts", ".0", "web: 100 hosts", "g"], [360, 160, "/26 = 64", "62 hosts", ".128", "office: 50", "a"],
                [520, 80, "/27 = 32", "30 hosts", ".192", "db: 20", "p"], [600, 80, "/27 = 32", "30 hosts", ".224", "ops: 10", "b"]]
                .forEach(([x, w, size, hosts, start, who, k]) => {
                    s += card2(x + 1, 106, w - 2, 50, size, hosts, k) + note(x + 2, 172, start, "w") + mid(x + w / 2, 190, who, k);
                });
            return s + note(680, 172, ".255", "w", "end");
        }, "Each block starts on a multiple of its own size and loses 2: its network and broadcast address."),

        /* ---- 24. IPv6 */
        "nat64-dns64-path": diagram("An IPv6-Only Phone Reaches an IPv4-Only Server", 292, () => {
            let s = card2(18, 30, 140, 180, "phone", "IPv6 only", "b");
            s += card2(476, 30, 226, 74, "DNS64", "finds only 93.184.216.34", "p");
            s += note(178, 44, "1. AAAA for example.com?", "a") + arr(162, 52, 472, 52, "a");
            s += arr(472, 88, 162, 88, "p") + note(178, 80, "2. answer: 64:ff9b::5db8:d822 (made up)", "p");
            s += card2(360, 150, 142, 54, "NAT64 gateway", "translates", "p") + card2(580, 150, 122, 54, "server", "93.184.216.34", "g");
            s += note(178, 168, "3. IPv6 packet", "a") + arr(162, 177, 356, 177, "a") + note(178, 196, "to 64:ff9b::5db8:d822");
            s += mid(541, 142, "4. IPv4", "g") + arr(506, 177, 576, 177, "g");
            return s + mid(360, 232, "5d.b8.d8.22 in hex = 93.184.216.34: the IPv4 address rides inside the IPv6 one");
        }, "DNS64 invents the address, NAT64 translates packets. Apps using an IPv4 literal need 464XLAT.", "g"),

        /* ---- 25. MTU */
        "mtu-black-hole": diagram("Block ICMP and a Too-Big Packet Vanishes Without a Word", 312, () => {
            const side = (x, title, k) => {
                let s = panel(x, 12, 338, 244, title, k);
                [[58, "sender"], [176, "router"], [288, "server"]].forEach(([dx, name]) => { s += mid(x + dx, 58, name, "w") + seg(x + dx, 66, x + dx, 246, "s", "3 5"); });
                return s + mid(x + 232, 76, "next link MTU 1400", "a", 9.4);
            };
            let s = side(14, "ICMP GETS BACK", "g") + side(368, "FIREWALL DROPS ICMP", "r");
            const L = (x, y, label, k) => mid(x + 117, y - 7, label, k, 9.6) + arr(x + 62, y, x + 172, y, k);
            s += L(14, 106, "1500, don't fragment", "a");
            s += mid(131, 135, "frag needed: 1400", "p", 9.6) + arr(186, 142, 76, 142, "p");
            s += L(14, 186, "resend as 1400", "g") + arr(194, 186, 298, 186, "g") + mid(246, 222, "delivered", "g");
            s += L(368, 106, "1500, don't fragment", "a");
            s += mid(498, 135, "ICMP blocked", "r", 9.6) + arr(540, 142, 466, 142, "r", "4 4") + txt(448, 147, "✕", P.r[0], 14);
            s += L(368, 186, "1500 again", "r") + L(368, 222, "1500 again ...", "r");
            return s;
        }, "Black hole: small requests work, large ones hang. ping -M do -s 1372 tests a 1400-byte path.", "r"),

        /* ---- 26. ICMP and traceroute */
        "traceroute-ttl-staircase": diagram("traceroute — Each Probe Is Built to Die One Hop Later", 280, () => {
            const X = [110, 206, 292, 378, 464];
            let s = "";
            ["you", "R1", "R2", "R4", "server"].forEach((n, i) => { s += card(X[i] - 34, 14, 68, 28, n, i === 4 ? "g" : "b", 11) + seg(X[i], 46, X[i], 224, "s", "3 5"); });
            s += note(534, 32, "what comes back");
            [["R1: time exceeded", "0.9 ms"], ["R2: time exceeded", "11 ms"], ["R4: time exceeded", "84 ms"], ["port unreachable", "86 ms: done"]].forEach(([who, rtt], i) => {
                const y = 70 + i * 44, k = i === 3 ? "g" : "a";
                s += note(18, y + 4, "TTL " + (i + 1), "w") + arr(X[0] + 4, y, X[i + 1] - 4, y, k);
                if (i < 3) s += txt(X[i + 1] + 10, y + 5, "✕", P.r[0], 14);
                s += note(518, y - 3, who, k) + note(518, y + 12, rtt);
            });
            return s;
        }, "The router that drops a probe must report it, and so reveals its address and round-trip time.", "a"),

        /* ---- 27. Routing */
        "router-forwarding-steps": diagram("One Router, One Packet — Six Steps, Then It Forgets", 306, () => {
            let s = note(18, 38, "frame arrives", "a") + card2(18, 48, 150, 46, "Ethernet", "aa:07 → ee:01", "a") + card2(18, 98, 150, 46, "IP, TTL 64", "to 93.184.216.34", "b");
            s += panel(220, 12, 280, 242, "ROUTER R1", "p");
            ["1. remove the Ethernet header", "2. check the IP checksum", "3. TTL 64 → 63", "4. longest match: /24 → R2", "5. ARP for next hop R2", "6. build a new frame, send"]
                .forEach((step, i) => { s += card(234, 50 + i * 33, 252, 27, step, i === 3 ? "a" : "p", 10.6); });
            s += note(552, 38, "frame leaves", "g") + card2(552, 48, 150, 46, "new Ethernet", "ee:02 → f2:01", "g") + card2(552, 98, 150, 46, "IP, TTL 63", "to 93.184.216.34", "b");
            s += arr(172, 96, 216, 96, "a") + arr(504, 96, 548, 96, "g");
            s += mid(627, 176, "bad checksum: drop", "r") + mid(627, 196, "TTL 0: drop, send", "r") + mid(627, 210, "ICMP time exceeded", "r");
            return s + mid(93, 176, "IP addresses stay,") + mid(93, 190, "MAC addresses change");
        }, "Every router makes one local decision. The full path is just those decisions added up.", "p"),

        /* ---- 28. RIP and OSPF */
        "rip-count-to-infinity": diagram("RIP — Network X Dies, and A and B Count Up to 16", 292, () => {
            let s = card(150, 14, 90, 32, "router A", "b") + card(320, 14, 90, 32, "router B", "b") + card(500, 14, 90, 32, "network X", "r");
            s += seg(244, 30, 316, 30, "b") + seg(414, 30, 496, 30, "r", "5 4") + txt(455, 26, "✕", P.r[0], 15) + mid(455, 50, "link dies", "r");
            const heads = ["before", "X dies", "update 1", "update 2", "update 3", "...", "end"];
            heads.forEach((h, i) => { s += mid(150 + i * 80 + 37, 80, h, i === 1 ? "r" : ""); });
            s += note(18, 112, "A's metric to X", "w") + note(18, 156, "B's metric to X", "w");
            s += cells(["2", "2", "2", "4", "4", "...", "16"], 150, 90, 80, { k: "b", hl: { 3: "a", 6: "r" } });
            s += cells(["1", "16", "3", "3", "5", "...", "16"], 150, 134, 80, { k: "b", hl: { 1: "r", 2: "a", 4: "a", 6: "r" } });
            s += note(230, 188, "B trusts A's old \"2\"", "a") + note(230, 204, "but A's route went through B", "a");
            return s + mid(360, 228, "amber = changed, each time by hearsay from the other router");
        }, "16 means unreachable, so RIP networks span at most 15 hops. Split horizon helps, not cures.", "r"),

        "ospf-shortest-path-by-cost": diagram("OSPF — Lowest Total Cost Wins, Not the Fewest Hops", 292, () => {
            let s = net({ R1: [60, 150, "R1", "a"], R2: [170, 70, "R2", "g"], R3: [330, 70, "R3", "g"], R4: [440, 150, "R4", "g"] },
                [["R1", "R2", "a"], ["R2", "R3", "a"], ["R3", "R4", "a"], ["R1", "R4", "s", "5 4"]], false, 22);
            s += mid(100, 100, "cost 1", "a") + mid(250, 58, "cost 1", "a") + mid(400, 100, "cost 1", "a") + mid(250, 140, "slow link: cost 10");
            s += mid(250, 196, "R1 → R4 via R2, R3: total 3", "g") + mid(250, 214, "R1 → R4 direct: total 10");
            s += panel(500, 14, 202, 220, "SAME MAP IN EVERY ROUTER", "p");
            ["R1: R2 = 1, R4 = 10", "R2: R1 = 1, R3 = 1", "R3: R2 = 1, R4 = 1", "R4: R3 = 1, R1 = 10"].forEach((l, i) => { s += card(512, 54 + i * 34, 178, 28, l, "p", 10.6); });
            return s + mid(601, 208, "then each runs Dijkstra", "p");
        }, "Each router floods its own links, so all share one map and compute their own shortest paths.", "g"),

        /* ---- 29. BGP */
        "bgp-customer-route-leak": diagram("A Route Leak — a Small Customer Becomes an Accidental Transit", 302, () => {
            const side = (x, title, k) => panel(x, 12, 338, 232, title, k) +
                card2(x + 14, 50, 130, 46, "AS 3356", "provider", "b") + card2(x + 194, 50, 130, 46, "AS 1299", "provider", "b") + card2(x + 84, 178, 170, 46, "AS 64500", "customer of both", "a");
            let s = side(14, "CORRECT", "g") + side(368, "LEAK", "r");
            s += arr(118, 174, 80, 100, "g") + arr(248, 174, 286, 100, "g");
            s += mid(183, 122, "announces only", "g") + mid(183, 136, "its own routes", "g") + mid(183, 156, "up to both");
            s += arr(450, 100, 466, 174, "a") + arr(608, 174, 640, 100, "r");
            s += mid(537, 116, "routes learned", "a") + mid(537, 130, "from 3356", "a") + mid(537, 148, "passed on", "r") + mid(537, 162, "to 1299", "r");
            s += note(376, 190, "1299's", "r") + note(376, 204, "traffic now", "r") + note(376, 218, "crosses it", "r");
            return s;
        }, "Customer routes go to everyone. Peer and provider routes go only to your customers.", "a"),

        /* ---- 30. NAT */
        "nat-inbound-needs-entry": diagram("Arriving at 203.0.113.5 — No Table Entry, No Delivery", 276, () => {
            let s = mid(123, 24, "packet from the internet") + mid(388, 24, "NAT table lookup", "p") + mid(607, 24, "what happens");
            [["reply to port 40001", "entry found", "to 10.0.0.7:51514", "g"], ["new connection to :22", "no entry", "dropped", "r"],
                ["reply after long silence", "entry timed out", "dropped, no warning", "r"], ["new connection to :8080", "port forward rule", "to 10.0.0.9:80", "g"]]
                .forEach(([pkt, look, out, k], i) => {
                    const y = 34 + i * 46;
                    s += card(18, y, 210, 34, pkt, "b", 11) + arr(232, y + 17, 290, y + 17, k) + card(294, y, 188, 34, look, "p", 11) +
                        arr(486, y + 17, 508, y + 17, k) + card(512, y, 190, 34, out, k, 11);
                });
            return s;
        }, "Idle entries expire (often 350 s on cloud NAT). Send keepalives, or forward a port for servers.", "p"),

        /* ---- 31. DHCP */
        "dhcp-relay-across-router": diagram("DHCP Relay — the Router Carries the Broadcast to a Far Server", 268, () => {
            let s = card2(18, 80, 140, 50, "new laptop", "no address yet", "b") + card2(284, 80, 150, 50, "router + relay", "10.0.2.1 on this LAN", "p") + card2(560, 80, 142, 50, "DHCP server", "10.0.0.1", "g");
            s += mid(221, 72, "1. broadcast", "a") + arr(162, 94, 280, 94, "a") + mid(497, 58, "2. unicast,", "p") + mid(497, 72, "\"from 10.0.2.1\"", "p") + arr(438, 94, 556, 94, "p");
            s += arr(556, 118, 438, 118, "g") + mid(497, 136, "3. offer", "g") + arr(280, 118, 162, 118, "g") + mid(221, 136, "4. offer", "g");
            s += mid(221, 30, "subnet 10.0.2.0/24") + mid(497, 30, "subnet 10.0.0.0/24") + seg(359, 14, 359, 74, "s", "4 5");
            s += note(342, 180, "server's pools:") + card(446, 160, 126, 30, "10.0.1.0/24", "s", 11) + card(576, 160, 126, 30, "10.0.2.0/24", "a", 11);
            return s + mid(639, 210, "← this pool", "a");
        }, "Routers do not forward broadcasts. The relay names the subnet, so the right pool answers.", "p"),

        /* ---- 32. Sockets: the two queues behind listen() */
        "listen-two-queues-full": diagram("A Full Accept Queue Means Your App Is Too Slow to accept()", 262, () => {
            let s = card2(18, 62, 108, 50, "client", "sends SYN", "b") + panel(166, 26, 160, 122, "SYN QUEUE", "b") + panel(366, 26, 170, 122, "ACCEPT QUEUE", "r") + card2(586, 62, 116, 50, "your app", "slow accept()", "a");
            s += card(182, 68, 128, 30, "half-open", "b", 10.6) + mid(246, 120, "handshake not done", "", 9.6) + mid(246, 134, "SYN+ACK sent", "", 9.6);
            s += card(382, 68, 138, 30, "512 of 512", "r", 11.4) + mid(451, 120, "handshake done,", "", 9.6) + mid(451, 134, "FULL", "r", 9.6);
            s += arr(130, 87, 162, 87, "b") + arr(330, 87, 362, 87, "a") + mid(346, 166, "final ACK moves it on", "a", 9.6) + arr(540, 87, 582, 87, "a");
            s += card(366, 178, 170, 28, "new one: dropped", "r", 10.6) + arr(451, 150, 451, 174, "r");
            return s + note(586, 134, "server CPU stays low", "", "start", 9.6) + note(18, 196, "client sees a random timeout or reset", "r");
        }, "Watch ss -lnt (Recv-Q near Send-Q) and ListenOverflows. The backlog is a queue depth.", "a"),

        /* ---- 33. UDP: message boundaries */
        "udp-keeps-message-boundaries": diagram("UDP Keeps Each Message Whole — TCP Hands You a Stream of Bytes", 250, () => {
            const side = (x, title, k, r1, r2, hk, line) =>
                panel(x, 12, 338, 182, title, k) + note(x + 16, 66, "you send") + card(x + 96, 48, 108, 30, "\"PING\"", "b") + card(x + 214, 48, 108, 30, "\"PONG\"", "b") +
                arr(x + 209, 82, x + 209, 104, k) + note(x + 16, 128, "they read") + card(x + 96, 110, 108, 30, r1, hk) + card(x + 214, 110, 108, 30, r2, hk) + mid(x + 169, 172, line, hk);
            return side(14, "UDP: DATAGRAMS", "b", "\"PING\"", "\"PONG\"", "g", "1 sendto() = 1 datagram = 1 recvfrom()") +
                side(368, "TCP: BYTE STREAM", "p", "\"PINGPO\"", "\"NG\"", "a", "one possible split: you must add framing");
        }, "With UDP a message arrives whole or not at all. With TCP you must mark where it ends.", "b"),

        /* ---- 34. TCP connections: why TIME_WAIT exists */
        "time-wait-answers-lost-ack": diagram("TIME_WAIT Stays Behind to Answer a Resent FIN", 310, () => {
            let s = card(120, 12, 160, 30, "closes first", "a") + card(440, 12, 160, 30, "other side", "b") + seg(200, 46, 200, 250, "s", "3 4") + seg(520, 46, 520, 250, "s", "3 4");
            s += arr(204, 58, 516, 72, "a") + mid(360, 58, "FIN", "a") + arr(516, 90, 204, 104, "b") + mid(360, 90, "ACK, then FIN", "b");
            s += seg(204, 128, 430, 138, "r", "5 4", 1.8) + mid(446, 143, "✕", "r", 14) + mid(320, 124, "final ACK is lost", "r");
            s += arr(516, 170, 204, 184, "b") + mid(360, 170, "FIN again (no ACK came)", "b") + arr(204, 210, 516, 224, "g") + mid(360, 210, "ACK again", "g");
            s += box(130, 122, 62, 112, "a") + note(186, 254, "TIME_WAIT, about 60 s", "a", "middle") + note(590, 158, "LAST_ACK:", "b") + note(590, 173, "waiting", "b") + note(590, 228, "CLOSED", "g");
            return s;
        }, "It also lets old duplicate packets die before the same ports are used again.", "a"),

        /* ---- 35. Reliability: Nagle meets delayed ACK */
        "nagle-delayed-ack-stall": diagram("Two Small Writes Can Stall 40 ms — Nagle Meets Delayed ACK", 308, () => {
            let s = card(150, 12, 150, 30, "sender (Nagle)", "p") + card(450, 12, 170, 30, "receiver (delayed ACK)", "p") + seg(225, 46, 225, 254, "s", "3 4") + seg(535, 46, 535, 254, "s", "3 4");
            s += note(18, 66, "write(header)", "w") + arr(229, 62, 531, 76, "b") + mid(380, 60, "header", "b");
            s += note(18, 104, "write(body)", "w") + note(18, 119, "held: header not", "r", "start", 9.6) + note(18, 133, "ACKed yet", "r", "start", 9.6);
            s += box(544, 76, 14, 84, "r", 3) + note(568, 108, "waits to", "r") + note(568, 123, "piggyback the", "r") + note(568, 138, "ACK: ~40 ms", "r");
            s += arr(531, 160, 229, 174, "a") + mid(380, 156, "ACK, sent late", "a");
            s += arr(229, 194, 531, 208, "b") + mid(380, 192, "body", "b") + arr(531, 228, 229, 242, "g") + mid(380, 226, "response", "g");
            return s;
        }, "Fix: write header and body in one call, or set TCP_NODELAY.", "g"),

        /* ---- 36. Flow control: zero window and the probe */
        "zero-window-probe": diagram("Window 0 Stops the Sender — a 1-Byte Probe Prevents Deadlock", 318, () => {
            let s = card(140, 12, 150, 30, "sender", "b") + card(440, 12, 150, 30, "receiver", "b") + seg(215, 46, 215, 262, "s", "3 4") + seg(515, 46, 515, 262, "s", "3 4");
            const msg = (y, toRight, label, k) => arr(toRight ? 219 : 511, y, toRight ? 511 : 219, y + 10, k) + mid(365, y - 1, label, k);
            s += msg(62, true, "data: 4000 bytes", "b") + msg(94, false, "ACK, window = 0", "r");
            s += note(526, 80, "app stopped", "r") + note(526, 95, "reading: buffer full", "r");
            s += note(18, 112, "must stop sending", "r") + seg(515, 140, 330, 147, "r", "5 4", 1.8) + mid(316, 151, "✕", "r", 14) + mid(420, 134, "window = 4000 (lost)", "r");
            s += note(526, 144, "app reads again", "g");
            s += note(18, 182, "probe timer fires", "a") + msg(178, true, "window probe: 1 byte", "a") + msg(210, false, "ACK, window = 4000", "g") + msg(242, true, "data flows again", "g");
            return s;
        }, "Without the probe both sides would wait forever. This is how backpressure reaches send().", "a"),

        /* ---- 37. Congestion: bufferbloat */
        "bufferbloat-full-buffer": diagram("Bufferbloat — a Full Buffer Adds Delay Long Before It Loses a Packet", 256, () => {
            const side = (x, title, k, fill, l1, l2, lk) => {
                let s = panel(x, 12, 338, 188, title, k) + mid(x + 169, 62, "router buffer 1 MB, link 10 Mbit/s", "", 9.6);
                for (let i = 0; i < 8; i++) s += box(x + 41 + i * 32, 76, 28, 34, i >= 8 - fill ? k : "s", 4);
                s += arr(x + 299, 93, x + 326, 93, k);
                return s + mid(x + 169, 132, l1, lk) + card(x + 49, 148, 240, 32, l2, lk, 11);
            };
            return side(14, "LOSS-BASED, BIG BUFFER", "r", 8, "queue full: about 800 ms to drain", "call ping about 820 ms", "r") +
                side(368, "BBR PACES AT LINK RATE", "g", 1, "queue kept nearly empty", "call ping about 20 ms", "g");
        }, "Same link, same download. High delay with zero loss is the sign of bufferbloat.", "a"),

        /* ---- 38. Tuning: find the binding constraint */
        "tcp-tuning-symptom-to-fix": diagram("Find the Constraint First — Each Symptom Points to One Fix", 296, () => {
            let s = card(270, 12, 180, 32, "what do you see?", "p");
            const cols = [["low, flat speed", "window < BDP", "bigger buffers"], ["200 ms+ spikes", "RTO timeouts", "find the loss"], ["~40 ms stalls", "Nagle + del. ACK", "TCP_NODELAY"], ["lag, zero loss", "bufferbloat", "fq_codel, BBR"], ["slow setup", "short connections", "reuse them"]];
            s += seg(81, 62, 637, 62, "s") + seg(360, 46, 360, 62, "s");
            cols.forEach(([a, b, c], i) => {
                const x = 17 + i * 139, cx = x + 64;
                s += arr(cx, 62, cx, 76, "s") + card(x, 80, 128, 34, a, "a", 10.4) + arr(cx, 116, cx, 134, "p") + card(x, 138, 128, 34, b, "p", 10.4) + arr(cx, 174, cx, 192, "g") + card(x, 196, 128, 34, c, "g", 10.4);
            });
            return s;
        }, "Measure, change one thing, measure again. The best fix is often reusing connections.", "p"),

        /* ---- 39. DNS caching */
        "dns-caches-expire-apart": diagram("Nothing Propagates — Each Cache Expires on Its Own Clock", 276, () => {
            const X = (t) => 170 + t * 0.88;
            let s = note(18, 22, "TTL = 300 s") + seg(X(260), 36, X(260), 196, "a", "4 4") + mid(X(260), 28, "record changed at 260 s", "a");
            [["resolver A", 0], ["resolver B", 120], ["resolver C", 250]].forEach(([who, t], i) => {
                const y = 46 + i * 48, end = t + 300;
                s += note(18, y + 15, who, "w") + note(18, y + 29, `asked at ${t} s`, "", "start", 9.6);
                s += box(X(t), y, X(end) - X(t), 32, "r", 5) + mid(X(t === 120 ? 345 : (t + end) / 2), y + 20, `old IP until ${end} s`, "r");
                s += box(X(end) + 2, y, 700 - X(end) - 2, 32, "g", 5) + mid((X(end) + 702) / 2, y + 20, "new", "g");
            });
            s += seg(170, 196, 700, 196, "s");
            [0, 100, 200, 300, 400, 500, 600].forEach((t) => { s += seg(X(t), 192, X(t), 200, "s") + mid(X(t), 213, `${t} s`, "", 9.4); });
            return s;
        }, "A record already served cannot be recalled. C fetched just before the change: old until 550 s.", "a"),

        /* ---- 40. HTTP caching */
        "http-cache-fresh-or-validate": diagram("Fresh Copy: No Request. Stale Copy: Ask Before Downloading Again", 282, () => {
            let s = card2(18, 46, 150, 50, "GET /app.js", "copy cached, ETag abc", "b") + arr(172, 71, 226, 71, "a") + card2(230, 46, 180, 50, "age < max-age?", "max-age=300", "p");
            s += arr(414, 71, 508, 71, "g") + mid(461, 63, "yes: fresh", "g") + card2(512, 46, 190, 50, "use the copy", "no request at all", "g");
            s += arr(320, 100, 320, 130, "a") + note(328, 119, "no: stale", "a") + card2(230, 134, 180, 50, "ask the server", "If-None-Match: abc", "a");
            s += arr(414, 148, 508, 138, "g") + mid(459, 131, "unchanged", "g", 9.6) + card2(512, 112, 190, 48, "304 Not Modified", "no body, use the copy", "g");
            s += arr(414, 170, 508, 190, "b") + mid(456, 200, "changed", "b", 9.6) + card2(512, 170, 190, 48, "200 OK", "new body and new ETag", "b");
            return s + note(18, 150, "304 saves bytes,") + note(18, 165, "not the round trip");
        }, "max-age avoids the request. An ETag only avoids the download.", "g"),

        /* ---- 41. HTTP/2 multiplexing */
        "http2-streams-interleaved": diagram("HTTP/2 Interleaves Frames — a Slow Response No Longer Blocks Others", 248, () => {
            let s = note(18, 22, "one connection, three requests: /api (slow), style.css, logo.png. Time goes right.");
            s += note(18, 62, "HTTP/1.1", "w") + note(18, 77, "in request order", "", "start", 9.6);
            s += card(150, 46, 340, 34, "/api: server still working", "r", 11) + card(494, 46, 100, 34, "style.css", "s", 11) + card(598, 46, 100, 34, "logo.png", "s", 11);
            s += mid(596, 96, "stuck behind /api", "r", 9.6);
            s += note(18, 138, "HTTP/2", "w") + note(18, 153, "frames by stream id", "", "start", 9.6);
            [["3 css", "g"], ["5 logo", "b"], ["3 css", "g"], ["5 logo", "b"]].forEach(([label, k], i) => { s += card(150 + i * 78, 122, 74, 34, label, k, 10.6); });
            s += card(494, 122, 100, 34, "1 api", "a", 10.6) + card(598, 122, 100, 34, "1 api", "a", 10.6);
            return s + mid(304, 174, "css and logo are done early", "g", 9.6) + mid(596, 174, "api arrives when ready", "a", 9.6);
        }, "All streams still share one TCP connection, so one lost packet stalls all of them.", "p"),

        /* ---- 42. HTTP/3 */
        "quic-connection-migration": diagram("Wi-Fi to Mobile — TCP Loses the Connection, QUIC Keeps It", 286, () => {
            const row = (y, title, k, before, after, result, rk) => {
                let s = note(18, y, title, k, "start", 11.5);
                s += note(18, y + 20, "on Wi-Fi", "", "start", 9.6) + note(268, y + 20, "moved to mobile", "a", "start", 9.6);
                s += card(18, y + 28, 210, 38, before, "b", 11) + arr(232, y + 47, 262, y + 47, "a") + card(268, y + 28, 210, 38, after, "a", 11);
                return s + arr(482, y + 47, 510, y + 47, rk) + card(516, y + 28, 186, 38, result, rk, 11);
            };
            return row(28, "TCP: known by the four-tuple", "b", "10.0.0.7:51514", "100.64.3.9:40022", "no match: broken", "r") +
                seg(18, 120, 702, 120, "s", "4 4") +
                row(146, "QUIC: known by a connection ID", "p", "10.0.0.7 · ID 7f3a", "100.64.3.9 · ID 7f3a", "same ID: continues", "g");
        }, "The address changes when you change networks. A connection ID inside the packet does not.", "p"),

        /* ---- 43. TLS termination */
        "tls-termination-choice": diagram("Where TLS Ends Decides What Stays Readable Inside", 270, () => {
            const row = (y, title, link, k, word) => {
                let s = note(18, y, title, "w", "start", 11.2);
                s += card(18, y + 12, 130, 42, "browser", "b") + card2(294, y + 12, 144, 42, "load balancer", "TLS ends here", "p") + card(572, y + 12, 130, 42, "your app", "b");
                s += arr(152, y + 33, 290, y + 33, "g") + mid(221, y + 25, "TLS: encrypted", "g", 9.6);
                return s + arr(442, y + 33, 568, y + 33, k) + mid(505, y + 25, link, k, 9.6) + mid(505, y + 49, word, k, 9.6);
            };
            return row(28, "Terminate only", "plain HTTP", "r", "readable") + seg(18, 108, 702, 108, "s", "4 4") +
                row(132, "Terminate, then re-encrypt", "new TLS", "g", "encrypted") +
                mid(360, 208, "the browser padlock covers only the first hop");
        }, "Both can be right. Choose on purpose: without re-encryption the inside network is plaintext.", "a"),

        /* ---- 44. Writing network code */
        "timeout-budget-shrinks": diagram("Each Layer Down Gets a Smaller Timeout Budget", 300, () => {
            const bar = (y, label, w, x, k, text) => note(18, y + 17, label, "w") + card(x, y, w, 26, text, k, 10.6);
            let s = note(18, 24, "Shrinking budgets", "g", "start", 11.5);
            s += bar(34, "user request", 540, 140, "g", "3 s") + bar(64, "service call", 360, 140, "g", "2 s") + bar(94, "database call", 180, 140, "g", "1 s");
            s += seg(18, 134, 702, 134, "s", "4 4") + note(18, 156, "Equal 3 s everywhere", "r", "start", 11.5);
            s += bar(168, "user request", 450, 140, "b", "3 s: gives up") + bar(198, "service call", 450, 190, "a", "3 s, started later");
            s += seg(590, 162, 590, 230, "r", "4 4") + card(594, 198, 46, 26, "waste", "r", 9.4);
            return s + mid(360, 246, "work after the caller has left produces a result nobody reads", "r");
        }, "Inner calls must end before the outer one does. Pass the remaining budget down.", "g"),

        "server-push-four-ways": diagram("Server Has News — Four Ways to Get It to the Client", 300, () => {
            const rows = [["Polling", 36], ["Long polling", 84], ["SSE", 132], ["WebSocket", 180]];
            const step = (x, y, w, h, label, k, size) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${C.bg}"/>` + pill(x, y, w, h, label, k, size);
            let s = mid(470, 22, "news is ready here", "a") + seg(470, 30, 470, 218, "a", "4 4");
            rows.forEach(([name, y]) => { s += note(18, y + 19, name, "w", "start", 11.2) + seg(132, y + 15, 702, y + 15, "s"); });
            [150, 262, 374].forEach((x) => { s += step(x, 40, 92, 22, "ask → none", "s", 9.4); });
            s += step(530, 40, 100, 22, "ask → news", "g", 9.4);
            s += step(150, 88, 60, 22, "ask", "b", 9.4) + step(230, 88, 190, 22, "server holds it", "p", 9.4) + step(476, 88, 80, 22, "← news", "g", 9.4);
            s += step(150, 136, 60, 22, "ask", "b", 9.4) + step(230, 136, 190, 22, "response stays open", "p", 9.4) + step(476, 136, 80, 22, "← news", "g", 9.4) + step(600, 136, 80, 22, "← more", "g", 9.4);
            s += step(150, 184, 74, 22, "upgrade", "b", 9.4) + step(300, 184, 80, 22, "chat →", "b", 9.4) + step(476, 184, 80, 22, "← news", "g", 9.4) + step(600, 184, 80, 22, "chat →", "b", 9.4);
            return s + mid(360, 240, "time →    blue = client sends, green = news arrives");
        }, "Use the simplest one that works. WebSocket is for when the client also talks often."),

        /* ---- 45. Health and capacity */
        "one-backend-dies-overload": diagram("At 70% Load, Losing One of Three Backends Overloads the Rest", 290, () => {
            const base = 214, full = 140;
            const bar = (x, pct, k, name) => {
                const h = full * pct / 100;
                return box(x, base - h, 70, h, k, 6) + mid(x + 35, base - h - 7, pct + "%", k, 11.4) + mid(x + 35, base + 17, name, "w");
            };
            let s = note(18, 22, "before: 3 × 70 = 210", "g") + note(424, 22, "after: 210 ÷ 2 = 105", "r");
            s += seg(18, base - full, 702, base - full, "r", "5 4") + note(702, base - full - 7, "100% capacity", "r", "end");
            s += bar(30, 70, "g", "A") + bar(120, 70, "g", "B") + bar(210, 70, "g", "C");
            s += arr(306, 150, 394, 150, "a") + mid(350, 138, "C dies", "a");
            s += bar(424, 105, "r", "A") + bar(514, 105, "r", "B") + card(604, 184, 70, 30, "dead", "s", 10.6) + mid(639, 231, "C", "");
            return s + seg(18, base, 702, base, "s");
        }, "Each survivor takes 50% more. Keep enough headroom to lose a node, or all of them fall.", "r"),

        /* ---- 46. Anycast */
        "anycast-one-ip-many-places": diagram("Anycast — One IP Address, Announced From Many Places", 274, () => {
            const cols = [[18, "user in Paris", "London edge"], [258, "user in Delhi", "Mumbai edge"], [498, "user in Lima", "São Paulo edge"]];
            let s = card(230, 14, 260, 34, "all connect to 203.0.113.10", "a");
            cols.forEach(([x, user, edge]) => {
                s += card(x, 82, 204, 34, user, "b") + arr(x + 102, 120, x + 102, 158, "g") + note(x + 112, 143, "nearest", "g");
                s += card2(x, 162, 204, 44, edge, "announces 203.0.113.10", "g");
                s += seg(360, 48, x + 102, 78, "s", "4 4");
            });
            return s;
        }, "BGP delivers each user to the closest copy of the same address. No per-user DNS answer needed.", "g"),

        /* ---- 47. Cloud */
        "security-group-vs-nacl-reply": diagram("Same Inbound Rule, Different Fate for the Reply", 304, () => {
            const side = (x, title, k) => panel(x, 12, 338, 240, title, k) +
                card2(x + 20, 52, 298, 44, "request → port 443", "inbound rule: allow 443", "g") +
                arr(x + 169, 100, x + 169, 126, "b") + card(x + 20, 130, 298, 32, "server answers to client port 51514", "b", 10.6);
            let s = side(14, "SECURITY GROUP: STATEFUL", "g") + side(368, "NETWORK ACL: STATELESS", "r");
            s += arr(183, 166, 183, 190, "g") + arr(537, 166, 537, 190, "r");
            s += card2(34, 194, 298, 44, "reply leaves", "it remembers the request", "g");
            return s + card2(388, 194, 298, 44, "reply blocked", "needs outbound 1024–65535", "r");
        }, "Connects but nothing comes back? Check the NACL's outbound rule for the return ports.", "a"),

        "k8s-request-to-pod": diagram("A Request Reaches a Pod Through Stable Names, Not Pod IPs", 280, () => {
            let s = card2(18, 30, 190, 52, "1. load balancer", "forwards to a node", "b") + card2(265, 30, 190, 52, "2. Ingress / Gateway", "picks by host and path", "p") + card2(512, 30, 190, 52, "3. Service", "ClusterIP 10.96.0.20", "a");
            s += arr(212, 56, 261, 56, "b") + arr(459, 56, 508, 56, "p");
            s += arr(607, 86, 607, 146, "a") + note(597, 112, "destination NAT:", "a", "end") + note(597, 128, "10.96.0.20 → 10.244.2.7", "a", "end");
            s += card2(512, 150, 190, 52, "4. CNI plugin", "carries it to the node", "b") + arr(508, 176, 459, 176, "g");
            s += card2(265, 150, 190, 52, "5. pod", "10.244.2.7", "g");
            s += card(18, 150, 190, 52, "other healthy pods", "s") + mid(360, 222, "pods come and go; the Service address stays");
            return s;
        }, "Call the Service, never a pod IP. Node rules swap in one healthy pod for each connection."),

        /* ---- 48. VPN */
        "vpn-packet-in-packet": diagram("A VPN Hides a Whole Packet Inside Another Packet", 272, () => {
            let s = note(18, 24, "what travels over the cafe Wi-Fi", "", "start", 10.6);
            s += box(18, 34, 684, 106, "a", 10);
            s += card2(32, 50, 150, 74, "outer IP + UDP", "to 203.0.113.9", "a") + card2(192, 50, 100, 74, "VPN header", "+ seal", "p");
            s += box(302, 50, 386, 74, "g", 9) + mid(495, 68, "encrypted inner packet", "g");
            s += card(314, 80, 128, 32, "IP to 10.0.0.8", "b", 10.6) + card(450, 80, 70, 32, "TCP", "b", 10.6) + card(528, 80, 148, 32, "your data", "b", 10.6);
            s += arr(120, 144, 120, 172, "a") + arr(495, 144, 495, 172, "g");
            s += card2(18, 176, 330, 44, "an observer reads only the outside", "you talk to a VPN server, and how much", "a");
            return s + card2(372, 176, 330, 44, "only the VPN server opens the inside", "then forwards it to 10.0.0.8", "g");
        }, "A tunnel is encapsulation once more, with encryption. Past the VPN server it protects nothing.", "p"),

        /* ---- 49. Phase timings */
        "phase-timing-shapes": diagram("Read the Shape of the Phase Times, Not One Number", 362, () => {
            const shape = (x, y, title, k, vals) => {
                let s = panel(x, y, 338, 144, title, k);
                const max = Math.max(...vals);
                ["DNS", "TCP", "TLS", "TTFB", "transfer"].forEach((n, i) => {
                    const by = y + 36 + i * 20, w = Math.max(4, Math.round(210 * vals[i] / max));
                    s += note(x + 14, by + 11, n, "w", "start", 9.6) + box(x + 76, by, w, 14, vals[i] > max / 2 ? k : "s", 3) + note(x + 82 + w, by + 11, vals[i] + " ms", "", "start", 9.4);
                });
                return s;
            };
            return shape(14, 10, "DNS LARGE: THE RESOLVER", "a", [900, 20, 25, 30, 10]) +
                shape(368, 10, "ONE RTT EACH: DISTANCE", "b", [21, 84, 92, 89, 10]) +
                shape(14, 162, "TTFB LARGE: YOUR APP", "r", [5, 20, 25, 900, 10]) +
                shape(368, 162, "TRANSFER LARGE: SIZE, WINDOW", "p", [5, 20, 25, 30, 900]);
        }, "Split the time first. The long bar names the place to look. Figures are examples.", "g"),

        /* ---- 51. Playbook */
        "capture-both-ends": diagram("Capture at Both Ends — Three Questions Locate the Fault", 300, () => {
            const rows = [["Did the request leave A?", "problem is on A"], ["Did it reach B?", "between: firewall, route"], ["Did B send a reply?", "problem is on B"]];
            let s = "";
            rows.forEach(([q, fault], i) => {
                const y = 14 + i * 64;
                s += card(70, y, 270, 36, q, "p") + arr(344, y + 18, 436, y + 18, "r") + mid(390, y + 11, "no", "r");
                s += card(440, y, 262, 36, fault, "r", 11) + arr(205, y + 40, 205, y + 60, "g") + note(215, y + 54, "yes", "g");
            });
            return s + card(70, 206, 270, 36, "reply lost on the way back", "a") + note(354, 228, "between them, B → A", "a");
        }, "A is the sender, B the receiver. A capture at each end beats any amount of discussion.", "a"),

        /* ---- Case study: the far-away shop */
        "case-edge-round-trips": diagram("An Edge Nearby Turns Five Long Round Trips Into Five Short Ones", 246, () => {
            const names = ["TCP", "TLS", "data 1", "data 2", "data 3"];
            let s = note(18, 24, "60 KB checkout page, new connection, from Sydney", "w", "start", 11);
            s += note(18, 56, "straight to Frankfurt: 5 × 280 ms = 1400 ms", "r");
            names.forEach((n, i) => (s += card(18 + i * 112, 66, 106, 34, n, i < 2 ? "p" : "r", 11)));
            s += note(18, 134, "from an edge in Sydney: 5 × 10 ms = 50 ms", "g");
            s += box(18, 144, 20, 34, "g", 4) + note(48, 165, "same five round trips, drawn to the same scale", "g");
            return s;
        }, "The edge does not remove round trips. It makes each one short.", "g"),

        /* ---- Mental models */
        "mm-count-crossings": diagram("Count the Crossings: Six Arrows Are Three Round Trips", 372, () => {
            let s = card(90, 12, 120, 30, "client", "b") + card(510, 12, 120, 30, "server", "g");
            s += seg(150, 46, 150, 312, "s", "4 4") + seg(570, 46, 570, 312, "s", "4 4");
            const rows = [["SYN", "a"], ["SYN-ACK", "a"], ["ACK + ClientHello", "p"], ["certificate + Finished", "p"], ["Finished + GET /", "b"], ["200 OK + page", "g"]];
            rows.forEach(([label, k], i) => {
                const y = 56 + i * 44, right = i % 2 === 0;
                s += arr(right ? 154 : 566, y, right ? 566 : 154, y + 30, k) + mid(360, y + 8, label, k);
            });
            ["TCP", "TLS 1.3", "HTTP"].forEach((n, i) => (s += note(584, 90 + i * 88, "RTT " + (i + 1), "w") + note(584, 105 + i * 88, n)));
            return s;
        }, "At 280 ms per round trip, this first small request takes about 840 ms.", "a"),

        "mm-address-on-arrows": diagram("Write the Addresses on Every Arrow — NAT Changes Them", 250, () => {
            let s = card2(18, 80, 134, 56, "laptop", "192.168.1.10", "b") + card2(293, 80, 134, 56, "NAT router", "203.0.113.5", "a") + card2(568, 80, 134, 56, "server", "93.184.216.34", "g");
            s += arr(156, 92, 289, 92, "b") + arr(431, 92, 564, 92, "a");
            s += arr(564, 126, 431, 126, "g") + arr(289, 126, 156, 126, "g");
            const lab = (x, y, from, to, k) => mid(x, y, "from " + from, k, 9.4) + mid(x, y + 13, "to " + to, k, 9.4);
            s += lab(222, 54, "…1.10:51514", "…216.34:443", "b") + lab(497, 54, "…113.5:40001", "…216.34:443", "a");
            s += lab(497, 150, "…216.34:443", "…113.5:40001", "g") + lab(222, 150, "…216.34:443", "…1.10:51514", "g");
            return s + mid(360, 190, "router table: 192.168.1.10:51514 ↔ 203.0.113.5:40001", "a");
        }, "The reply must undo the change in reverse. No table entry means no way back.", "a"),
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
