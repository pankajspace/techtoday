/* ==========================================================================
   Networking Crash Course - whiteboard SVG diagrams
   Fills every <div class="cs-diagram" data-cs-diagram="key"></div>.
   Same visual language as study/dsa/dsa-my-diagrams.js. No dependencies.
   ========================================================================== */
(() => {
    const F = 'font-family="ui-monospace,SFMono-Regular,Consolas,monospace"';
    const C = { bg: "#0d1116", text: "#f3f8fc", muted: "#94a0ad" };
    const P = {
        b: ["#8cc8ff", "rgba(140,200,255,0.12)", "blue"],
        a: ["#e0af68", "rgba(224,175,104,0.12)", "amber"],
        g: ["#73c991", "rgba(115,201,145,0.14)", "green"],
        p: ["#c586c0", "rgba(197,134,192,0.12)", "purple"],
        r: ["#f7768e", "rgba(247,118,142,0.12)", "red"],
        s: ["#8ea0b5", C.bg, "slate"],
    };
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    const box = (x, y, w, h, k = "b", rx = 7, sw = 1.6) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="${sw}"/>`;
    const txt = (x, y, s, fill = C.text, size = 11, anchor = "middle") =>
        `<text x="${x}" y="${y}" fill="${fill}" ${F} font-size="${size}" font-weight="700" text-anchor="${anchor}">${esc(s)}</text>`;
    const note = (x, y, s, k = "", anchor = "start", size = 10) =>
        txt(x, y, s, k === "w" ? C.text : k ? P[k][0] : C.muted, size, anchor);
    const mid = (x, y, s, k = "", size = 10) => note(x, y, s, k, "middle", size);
    const card = (x, y, w, h, label, k = "b", size = 10.8) =>
        box(x, y, w, h, k) + txt(x + w / 2, y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size);
    const card2 = (x, y, w, h, label, sub, k = "b", s1 = 10.6, s2 = 9.2) =>
        box(x, y, w, h, k, 8, 1.7) +
        txt(x + w / 2, y + h / 2 - 3, label, C.text, s1) +
        txt(x + w / 2, y + h / 2 + 12, sub, P[k][0], s2);
    const panel = (x, y, w, h, title, k = "b") =>
        box(x, y, w, h, k, 10) +
        txt(x + w / 2, y + 20, title, P[k][0], 10.2) +
        `<line x1="${x + 12}" y1="${y + 29}" x2="${x + w - 12}" y2="${y + 29}" stroke="${P[k][0]}" stroke-opacity="0.35"/>`;
    const pill = (x, y, w, h, label, k = "b", size = 10.2) =>
        box(x, y, w, h, k, 7, 1.4) + txt(x + w / 2, y + h / 2 + 4, label, P[k][0], size);

    const seg = (x1, y1, x2, y2, k = "s", dash = "", sw = 1.6) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${P[k][0]}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    const arr = (x1, y1, x2, y2, k = "s", dash = "") =>
        seg(x1, y1, x2, y2, k, dash, 1.8).replace("/>", ` marker-end="url(#arr-${P[k][2]})"/>`);
    const curve = (d, k = "g", dash = "") =>
        `<path d="${d}" fill="none" stroke="${P[k][0]}" stroke-width="1.8"${dash ? ` stroke-dasharray="${dash}"` : ""} marker-end="url(#arr-${P[k][2]})"/>`;

    /* Sequence-lane helper */
    const lanes = (cols, topY, botY) => cols.map(([x, w, label, sub, k]) =>
        card2(x - w / 2, topY, w, 40, label, sub, k, 10.4, 9.1) +
        seg(x, topY + 42, x, botY, k, "4 4", 1.3)
    ).join("");
    const msg = (x1, x2, y, label, k = "b", dash = "") => {
        const dir = x2 > x1 ? 1 : -1;
        return arr(x1 + dir * 4, y, x2 - dir * 6, y, k, dash) +
            mid((x1 + x2) / 2, y - 6, label, k, 9.5);
    };

    let uid = 0;
    const diagram = (title, H, draw, takeaway, k = "b") => ({
        title,
        render() {
            const id = `ndg${++uid}-arr-`;
            const defs = Object.values(P)
                .map(([col, , name]) =>
                    `<marker id="arr-${name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${col}"/></marker>`
                )
                .join("");
            const inner = `<defs>${defs}</defs>` + draw() + pill(18, H - 44, 684, 32, takeaway, k);
            return `<svg viewBox="0 0 720 ${H}" width="720" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(`${title}. ${takeaway}`)}">` +
                inner.replace(/id="arr-/g, `id="${id}`).replace(/url\(#arr-/g, `url(#${id}`) +
                "</svg>";
        },
    });

    const DIAGRAMS = {
        /* 1. Networking in One Picture */
        "net-one-picture": diagram("Networking in One Picture — Lantern Cycles Across the 5 Layers", 300, () => {
            let s = panel(18, 12, 684, 96, "PHYSICAL PATH: SHOP LAN -> ISP -> HOSTING", "b");
            s += card2(30, 48, 114, 46, "Asha Laptop", "192.168.10.37", "a", 10.2, 9.1);
            s += arr(146, 71, 166, 71, "a");
            s += card2(170, 48, 102, 46, "Shop Switch", "L2 (MAC)", "b", 10.2, 9.1);
            s += arr(274, 71, 294, 71, "b");
            s += card2(298, 48, 114, 46, "Shop Router", "L3 + NAT", "p", 10.2, 9.1);
            s += arr(414, 71, 434, 71, "p");
            s += card2(438, 48, 112, 46, "NorthLine ISP", "198.51.100.1", "s", 10.2, 9.1);
            s += arr(552, 71, 572, 71, "g");
            s += card2(576, 48, 114, 46, "Web Server", "203.0.113.10", "g", 10.2, 9.1);

            s += panel(18, 122, 684, 120, "5-LAYER ENCAPSULATION (EACH LAYER ADDS ITS OWN HEADER)", "p");
            const layers = [
                ["L5 App", "HTTP GET", "g"],
                ["L4 Trans", "TCP :443", "a"],
                ["L3 Net", "IP .37->.10", "p"],
                ["L2 Link", "MAC :37->:01", "b"],
                ["L1 Phys", "Bits / Wire", "s"],
            ];
            layers.forEach(([l, sub, col], i) => {
                const x = 32 + i * 134;
                s += card2(x, 166, 120, 56, l, sub, col, 10.4, 9.2);
                if (i < 4) s += arr(x + 122, 194, x + 132, 194, col);
            });
            return s;
        }, "L2 MAC changes at every hop  •  L3 IP stays end-to-end (except NAT)  •  L4 ports pick the app", "b"),

        /* 2. Bandwidth, Latency, Jitter and Packet Loss */
        "net-latency-bdp": diagram("Bandwidth Is Width, Latency Is Length, BDP Is Bytes in Flight", 268, () => {
            let s = panel(18, 12, 332, 196, "FOUR DELAY COMPONENTS (ONE WAY)", "b");
            const bars = [
                ["Propagation", 210, "12 ms (fibre)", "a"],
                ["Queuing", 145, "0-80 ms (load)", "r"],
                ["Transmission", 60, "0.12 ms (1500B)", "b"],
                ["Processing", 36, "<0.05 ms", "s"],
            ];
            bars.forEach(([lbl, w, val, k], i) => {
                const y = 50 + i * 38;
                s += note(30, y + 18, lbl, "w", "start", 9.6);
                s += box(116, y + 4, w, 22, k, 5, 1.4);
                s += note(w >= 120 ? 122 : 116 + w + 8, y + 19, val, k, "start", 9.2);
            });
            s += panel(368, 12, 334, 196, "LANTERN CYCLES BDP CALCULATION", "g");
            s += card2(390, 52, 130, 46, "Bandwidth", "100 Mbps", "b");
            s += mid(536, 79, "×", "w", 14);
            s += card2(552, 52, 130, 46, "Round Trip", "24 ms RTT", "a");
            s += arr(536, 102, 536, 130, "g");
            s += card2(390, 136, 292, 56, "BDP = 300,000 bytes (300 KB)", "Must stay in flight to fill 100 Mbps", "g", 10.6, 9.4);
            return s;
        }, "Small web pages are latency-bound (RTT count)  •  Large transfers need window >= BDP", "g"),

        /* 3. Ethernet, MAC Addresses, Switches and Wi-Fi */
        "net-switch-mac-table": diagram("Switch Self-Learning — Learn Source MAC, Forward Known, Flood Unknown", 272, () => {
            let s = card2(20, 32, 130, 48, "Asha (:37)", "Port 1 sends", "a");
            s += card2(20, 128, 130, 48, "Till (:20)", "Port 2 (known)", "g");
            s += arr(152, 56, 226, 86, "a");
            s += mid(182, 56, "src :37", "a", 9.3);

            s += panel(230, 20, 240, 184, "SHOP SWITCH MAC TABLE", "p");
            s += card(246, 58, 208, 28, "MAC :37 -> Port 1 (learned)", "a", 9.8);
            s += card(246, 94, 208, 28, "MAC :20 -> Port 2 (cached)", "g", 9.8);
            s += card(246, 130, 208, 28, "MAC :50 -> (unknown!)", "r", 9.8);
            s += mid(350, 182, "300s aging timer per entry", "", 9.3);

            s += arr(472, 96, 548, 56, "g");
            s += mid(514, 62, "unicast", "g", 9.2);
            s += card2(552, 32, 148, 48, "Known dst :20", "Sent to Port 2 only", "g");

            s += arr(472, 138, 548, 152, "r", "5 4");
            s += mid(510, 166, "flood", "r", 9.2);
            s += card2(552, 128, 148, 48, "Unknown / ff:ff", "Flooded all ports", "r");
            return s;
        }, "Wired Ethernet is full-duplex switched  •  Wi-Fi is half-duplex shared radio (CSMA/CA)", "p"),

        /* 4. IPv4 Addresses, CIDR and Subnetting */
        "net-cidr-split": diagram("CIDR Splits 32 Bits into Network Prefix + Host ID (192.168.10.100/26)", 256, () => {
            let s = panel(18, 14, 684, 86, "32-BIT ADDRESS SPLIT AT /26 (BLOCK SIZE = 2^6 = 64)", "b");
            s += card2(32, 48, 444, 42, "Network Prefix (26 bits fixed)", "192.168.10.01xxxxxx", "p", 10.6, 9.4);
            s += card2(484, 48, 204, 42, "Host ID (6 bits)", "000000 .. 111111", "a", 10.6, 9.4);

            s += arr(120, 102, 120, 130, "p");
            s += arr(360, 102, 360, 130, "g");
            s += arr(600, 102, 600, 130, "r");

            s += card2(20, 134, 200, 62, "Network Address", "192.168.10.64 (all 0s)", "p", 10.4, 9.3);
            s += card2(240, 134, 240, 62, "62 Usable Hosts", "192.168.10.65 - .126", "g", 10.4, 9.3);
            s += card2(500, 134, 200, 62, "Broadcast Address", "192.168.10.127 (all 1s)", "r", 10.4, 9.3);
            return s;
        }, "Usable hosts = 2^(32 - prefix) - 2  •  /26 boundaries only start at .0, .64, .128, .192", "p"),

        /* 5. ARP, Default Gateway and Routing Tables */
        "net-arp-routing-lpm": diagram("Same Subnet Uses ARP Direct; Off-Subnet Uses Default Gateway (LPM)", 272, () => {
            let s = card2(18, 86, 128, 52, "Asha Laptop", "192.168.10.37/24", "a");
            s += arr(148, 98, 224, 58, "g");
            s += mid(182, 62, ".50 local", "g", 9.2);
            s += arr(148, 126, 224, 162, "p");
            s += mid(180, 164, ".10 remote", "p", 9.2);

            s += panel(228, 14, 474, 88, "PATH A: SAME SUBNET (192.168.10.0/24 DIRECT)", "g");
            s += card2(242, 48, 208, 44, "ARP Broadcast", "Who has .50? -> :50", "g", 10.2, 9.2);
            s += arr(452, 70, 488, 70, "g");
            s += card2(492, 48, 196, 44, "Printer 192.168.10.50", "dst MAC = :50", "g", 10.2, 9.2);

            s += panel(228, 118, 474, 94, "PATH B: OFF-SUBNET (0.0.0.0/0 LONGEST-PREFIX MATCH)", "p");
            s += card2(242, 154, 208, 46, "ARP Gateway .1", "dst IP=.10, dst MAC=:01", "p", 10.2, 9.2);
            s += arr(452, 177, 488, 177, "p");
            s += card2(492, 154, 196, 46, "Shop Router (.1)", "TTL-1 -> 198.51.100.1", "b", 10.2, 9.2);
            return s;
        }, "Routers always pick the longest matching /prefix  •  TTL prevents infinite routing loops", "g"),

        /* 6. DHCP and NAT */
        "net-dhcp-nat": diagram("DHCP Leases Private IPs (DORA); NAT/PAT Shares One Public IP via Ports", 276, () => {
            let s = panel(16, 12, 316, 204, "DHCP LEASE (UDP 67/68)", "b");
            const dora = [
                ["1. Discover", "0.0.0.0 -> broadcast", "a"],
                ["2. Offer", "Router offers .10.37", "b"],
                ["3. Request", "Client accepts .10.37", "p"],
                ["4. ACK", "24h lease + GW + DNS", "g"],
            ];
            dora.forEach(([lbl, sub, k], i) => {
                s += card2(30, 46 + i * 41, 288, 35, lbl, sub, k, 10.1, 9.1);
            });

            s += panel(348, 12, 356, 204, "NAT / PAT TABLE (PUBLIC 198.51.100.7)", "p");
            s += card2(362, 48, 148, 46, "Asha .10.37", "src port 50000", "a", 10.0, 9.1);
            s += arr(512, 71, 542, 71, "a");
            s += card2(546, 48, 144, 46, "198.51.100.7", "port 50000", "g", 10.0, 9.1);

            s += card2(362, 106, 148, 46, "Till .10.20", "src port 50000", "b", 10.0, 9.1);
            s += arr(512, 129, 542, 129, "b");
            s += card2(546, 106, 144, 46, "198.51.100.7", "port 50001", "g", 10.0, 9.1);

            s += card(362, 166, 328, 36, "Unsolicited inbound -> DROPPED (no entry)", "r", 9.7);
            return s;
        }, "PAT disambiguates colliding internal ports  •  CGNAT (100.64.0.0/10) adds a second ISP NAT", "p"),

        /* 7. IPv6 Essentials */
        "net-ipv6-anatomy": diagram("IPv6: 128 Bits Split Cleanly at /64 with ICMPv6 SLAAC (No ARP)", 268, () => {
            let s = panel(18, 12, 684, 88, "2001:0db8:0010:0000:0000:0000:0000:0010  ->  2001:db8:10::10/64", "b");
            s += card2(30, 46, 200, 44, "Global Prefix (48b)", "2001:db8:10", "p", 10.2, 9.2);
            s += card2(238, 46, 130, 44, "Subnet (16b)", "0000", "b", 10.2, 9.2);
            s += card2(376, 46, 312, 44, "Interface ID (64 bits)", "::10 (SLAAC random privacy ID)", "g", 10.2, 9.2);

            s += panel(18, 114, 684, 96, "KEY IPv6 MECHANISMS (FIXED 40-BYTE HEADER)", "g");
            s += card2(32, 150, 204, 48, "Link-Local fe80::/10", "Auto on every NIC", "a", 10.2, 9.2);
            s += card2(256, 150, 208, 48, "ICMPv6 NDP + SLAAC", "Replaces ARP & DHCP", "g", 10.2, 9.2);
            s += card2(484, 150, 204, 48, "No Router Frag", "Min MTU = 1,280 B", "r", 10.2, 9.2);
            return s;
        }, "Use :: at most once  •  Never block ICMPv6 (it breaks NDP, SLAAC and Path MTU Discovery)", "b"),

        /* 8. Ports, Sockets and UDP */
        "net-ports-udp": diagram("5-Tuple Demultiplexes Apps; UDP Uses Only an 8-Byte Header", 268, () => {
            let s = panel(18, 12, 344, 198, "5-TUPLE DEMULTIPLEXING ON .10", "b");
            s += card2(30, 50, 134, 44, "Tab 1 :47628", "TCP -> :443", "a", 10.0, 9.1);
            s += card2(30, 104, 134, 44, "Tab 2 :47629", "TCP -> :443", "g", 10.0, 9.1);
            s += card2(30, 156, 134, 42, "DNS :51020", "UDP -> :53", "p", 10.0, 9.1);
            s += arr(166, 72, 214, 84, "a");
            s += arr(166, 126, 214, 106, "g");
            s += arr(166, 177, 214, 177, "p");
            s += card2(218, 60, 130, 68, "nginx :443", "2 separate sockets", "b", 10.2, 9.1);
            s += card2(218, 152, 130, 46, "named :53", "UDP socket", "p", 10.2, 9.1);

            s += panel(380, 12, 322, 198, "UDP HEADER (8 B) VS TCP (20 B)", "p");
            s += card(394, 52, 142, 34, "Src Port (16b)", "p", 9.8);
            s += card(544, 52, 142, 34, "Dst Port (16b)", "p", 9.8);
            s += card(394, 94, 142, 34, "Length (16b)", "b", 9.8);
            s += card(544, 94, 142, 34, "Checksum (16b)", "b", 9.8);
            s += card2(394, 140, 292, 54, "Zero Handshake (0 RTT)", "Great for DNS, QUIC, Voice/Video", "g", 10.3, 9.2);
            return s;
        }, "Linux ephemeral ports: 32,768-60,999  •  Keep UDP payloads < 1,200 B to avoid IP fragmentation", "p"),

        /* 9. TCP: Handshake, Reliability and Teardown */
        "net-tcp-handshake-teardown": diagram("TCP Lifecycle — 3-Way Handshake (1 RTT), Byte ACKs & 4-Way FIN", 300, () => {
            let s = lanes([
                [150, 180, "Asha Laptop", "192.168.10.37:47628", "a"],
                [570, 180, "Web Server", "203.0.113.10:443", "b"],
            ], 12, 244);
            s += msg(150, 570, 74, "1. SYN (seq=1000)", "a");
            s += msg(570, 150, 102, "2. SYN-ACK (seq=5000, ack=1001)", "b");
            s += msg(150, 570, 130, "3. ACK (ack=5001) -> ESTABLISHED", "g");
            s += msg(150, 570, 160, "Data (1,460 B) <-> Cumulative ACK / SACK", "p");
            s += msg(150, 570, 190, "FIN -> ACK  |  Server FIN -> ACK", "s");
            s += card(34, 206, 232, 30, "TIME-WAIT (60s on closer)", "r", 9.7);
            s += card(454, 206, 232, 30, "CLOSED immediately", "g", 9.7);
            return s;
        }, "RFC 9293: RST kills abruptly (Connection refused)  •  Piling CLOSE-WAIT = app forgot close()", "g"),

        /* 10. DNS: Turning Names into Addresses */
        "net-dns-resolution": diagram("DNS Resolution — Recursive Resolver Walks Root -> TLD -> Authoritative", 282, () => {
            let s = card2(18, 96, 128, 52, "Asha Laptop", "asks www...", "a");
            s += arr(148, 114, 204, 114, "a");
            s += arr(204, 132, 148, 132, "g");
            s += mid(176, 106, "query", "a", 9.2);
            s += mid(176, 146, ".113.10", "g", 9.2);

            s += card2(208, 86, 150, 72, "Recursive Resolver", "caches by TTL (300s)", "p", 10.3, 9.1);

            s += arr(360, 96, 488, 44, "b");
            s += mid(418, 56, "1. root?", "b", 9.2);
            s += card2(492, 18, 210, 48, "Root Server (.)", "Refer to .example TLD", "s", 10.2, 9.1);

            s += arr(360, 122, 488, 122, "b");
            s += mid(424, 114, "2. .example?", "b", 9.2);
            s += card2(492, 96, 210, 48, "TLD Server (.example)", "Refer to ns1.quayside", "b", 10.2, 9.1);

            s += arr(360, 146, 488, 196, "g");
            s += mid(418, 186, "3. www?", "g", 9.2);
            s += card2(492, 174, 210, 48, "Authoritative (ns1)", "A 203.0.113.10 (300s)", "g", 10.2, 9.1);
            return s;
        }, "Lower TTL 24h before IP changes  •  Allow TCP 53 as well as UDP 53 for large replies", "p"),

        /* 11. HTTP: Requests, Responses and Caching */
        "net-http-caching": diagram("HTTP Caching — Freshness (max-age) Skips Origin; ETag Uses 304", 272, () => {
            let s = panel(18, 14, 212, 198, "1. COLD REQUEST (t=0s)", "b");
            s += card2(32, 52, 184, 46, "GET /bikes.json", "No cached copy", "b", 10.1, 9.1);
            s += arr(124, 100, 124, 128, "b");
            s += card2(32, 132, 184, 64, "200 OK (full body)", "max-age=60, ETag \"v4\"", "g", 10.1, 9.1);

            s += panel(254, 14, 212, 198, "2. FRESH HIT (t=30s)", "g");
            s += card2(268, 52, 184, 46, "GET /bikes.json", "30s < 60s max-age", "g", 10.1, 9.1);
            s += arr(360, 100, 360, 128, "g");
            s += card2(268, 132, 184, 64, "Served Locally!", "0 ms network, 0 bytes", "g", 10.1, 9.1);

            s += panel(490, 14, 212, 198, "3. REVALIDATE (t=90s)", "a");
            s += card2(504, 52, 184, 46, "If-None-Match: \"v4\"", "Stale -> check origin", "a", 10.1, 9.1);
            s += arr(596, 100, 596, 128, "a");
            s += card2(504, 132, 184, 64, "304 Not Modified", "Empty body; refresh 60s", "p", 10.1, 9.1);
            return s;
        }, "GET/PUT/DELETE are idempotent  •  Use Cache-Control: private, no-store on personal data", "g"),

        /* 12. TLS and HTTPS: Encryption and Identity */
        "net-tls13-handshake": diagram("TLS 1.3 (RFC 9846) — Key Exchange + Server Identity in 1 RTT", 286, () => {
            let s = lanes([
                [150, 184, "Dora Browser", "Verifies CA + SAN", "a"],
                [570, 184, "www.lanterncycles", "Holds private key", "b"],
            ], 12, 232);
            s += msg(150, 570, 74, "1. ClientHello (SNI, ciphers, ECDHE key share)", "a");
            s += msg(570, 150, 108, "2. ServerHello (ECDHE share -> both derive keys)", "p");
            s += msg(570, 150, 140, "{Encrypted: Cert + Signature + Finished}", "b");
            s += msg(150, 570, 174, "3. {Client Finished + Encrypted HTTP GET}", "g");
            s += msg(570, 150, 206, "{Encrypted HTTP 200 OK (AEAD AES-GCM)}", "g");
            return s;
        }, "Forward secrecy is mandatory  •  Cert SAN must match requested hostname exactly", "p"),

        /* 13. Firewalls and Packet Filtering Basics */
        "net-stateful-firewall": diagram("Stateful Firewall — conntrack Allows Replies First, Default-Deny Bottom", 262, () => {
            let s = card2(16, 86, 110, 52, "Incoming", "Packet", "a");
            s += arr(128, 112, 156, 112, "a");
            s += card2(160, 78, 148, 68, "1. conntrack", "established,related?", "g", 10.2, 9.1);
            s += arr(234, 76, 234, 38, "g");
            s += card(164, 12, 140, 24, "ACCEPT reply", "g", 9.8);

            s += arr(310, 112, 344, 112, "b");
            s += mid(327, 104, "new", "b", 9.1);
            s += card2(348, 78, 166, 68, "2. Ordered Rules", "tcp :443 | :22 shop", "b", 10.2, 9.1);
            s += arr(431, 76, 431, 38, "g");
            s += card(361, 12, 140, 24, "ACCEPT match", "g", 9.8);

            s += arr(516, 112, 550, 112, "r");
            s += mid(533, 104, "else", "r", 9.1);
            s += card2(554, 78, 148, 68, "3. Policy DROP", "Default deny all", "r", 10.2, 9.1);
            s += mid(360, 186, "Top-to-bottom first match  •  DROP = silent; REJECT = instant RST/ICMP", "", 9.6);
            return s;
        }, "Put ct state established,related accept at the top or outbound replies get dropped", "r"),

        /* 14. End-to-End: Opening a Web Page */
        "net-open-webpage-e2e": diagram("Every Packet Behind One URL — 5 Layers, ~3 Cold RTTs (~100 ms)", 296, () => {
            let s = lanes([
                [112, 150, "Dora Browser", "192.168.10.37", "a"],
                [360, 164, "Router + Resolver", "NAT + DNS Cache", "p"],
                [608, 158, "www.lanterncycles", "203.0.113.10:443", "g"],
            ], 12, 242);
            s += msg(112, 360, 74, "1. DHCP + ARP (.1 -> :01)", "s");
            s += msg(112, 360, 104, "2. DNS A? -> 203.0.113.10", "p");
            s += msg(112, 608, 138, "3. TCP SYN / SYN-ACK / ACK (via NAT, 1 RTT)", "b");
            s += msg(112, 608, 174, "4. TLS 1.3 ClientHello / ServerHello+Cert (1 RTT)", "a");
            s += msg(112, 608, 210, "5. Encrypted GET /bikes.json -> 200 OK (1 RTT)", "g");
            return s;
        }, "Keep-alive reuses the open TCP+TLS socket so repeat requests take 1 RTT (24 ms)", "g"),

        /* 15. Everyday Network Troubleshooting */
        "net-troubleshoot-ladder": diagram("Bottom-Up Isolation — 5 Quick Checks Pinpoint the Exact Broken Layer", 282, () => {
            const steps = [
                ["1. ip addr/route", "Link down / 169.254?", "Fix Wi-Fi / DHCP", "b"],
                ["2. ping .10.1", "Gateway fails?", "Fix cable / ARP", "b"],
                ["3. ping .113.10", "Remote IP fails?", "traceroute ISP/FW", "p"],
                ["4. dig domain", "Name fails?", "Fix DNS resolver", "a"],
                ["5. ss / curl -v", "Port/TLS/5xx?", "Check bind & cert", "g"],
            ];
            let s = "";
            steps.forEach(([cmd, q, fix, k], i) => {
                const y = 14 + i * 44;
                s += card(20, y, 176, 34, cmd, k, 10.2);
                s += arr(198, y + 17, 238, y + 17, k);
                s += card(242, y, 200, 34, q, "s", 10.0);
                s += arr(444, y + 17, 496, y + 17, "r");
                s += mid(470, y + 11, "YES", "r", 9.1);
                s += card(500, y, 200, 34, fix, "g", 10.0);
                if (i < 4) s += arr(108, y + 34, 108, y + 42, "s");
            });
            return s;
        }, "Works on localhost but fails remotely? Run ss -tlnp and check for 127.0.0.1 vs 0.0.0.0", "b"),

        /* 16. VLANs, Spanning Tree and Link Aggregation */
        "net-vlans-stp-lag": diagram("802.1Q Trunks Isolate VLAN 10 & 20; RSTP Blocks Loops", 278, () => {
            let s = card2(20, 26, 136, 46, "Staff Till", "VLAN 10 (access)", "b");
            s += card2(20, 146, 136, 46, "Guest AP", "VLAN 20 (access)", "a");
            s += arr(158, 49, 212, 82, "b");
            s += arr(158, 169, 212, 136, "a");

            s += card2(216, 72, 120, 74, "Switch A", "802.1Q tag", "p");
            s += seg(338, 92, 456, 92, "g", "", 2.4);
            s += mid(397, 82, "Trunk (10+20)", "g", 9.3);
            s += seg(338, 128, 456, 128, "r", "5 4", 1.8);
            s += mid(397, 146, "RSTP Blocked", "r", 9.3);
            s += card2(458, 72, 120, 74, "Switch B", "Root Bridge", "p");

            s += arr(580, 109, 610, 109, "g");
            s += card2(614, 62, 90, 94, "L3 Router", "FWPolicy", "g", 10.0, 9.1);
            s += mid(360, 210, "LACP bonds multiple parallel links (active-active; 1 TCP flow = 1 link)", "", 9.5);
            return s;
        }, "VLANs isolate L2 broadcast domains  •  Traffic between VLAN 10 and 20 must pass L3 firewall", "p"),

        /* 17. MTU, Path MTU Discovery, Fragmentation and ICMP */
        "net-mtu-pmtud": diagram("PMTUD Black Hole — Blocked ICMP Frag-Needed Stalls 1,500 B Packets", 272, () => {
            let s = panel(16, 12, 336, 200, "WORKING PMTUD (ICMP ALLOWED)", "g");
            s += card2(30, 50, 134, 44, "Sender DF=1", "sends 1,500 B", "b", 10.0, 9.1);
            s += arr(166, 72, 206, 72, "b");
            s += card2(210, 50, 128, 44, "VPN Router", "MTU = 1,420 B", "p", 10.0, 9.1);
            s += arr(206, 114, 166, 114, "g");
            s += mid(186, 106, "ICMP", "g", 9.1);
            s += card(30, 102, 134, 28, "Need Frag 1420", "g", 9.4);
            s += card2(30, 146, 308, 48, "Sender shrinks to 1,420 B (MSS 1,380)", "Large transfers flow cleanly!", "g", 10.0, 9.2);

            s += panel(368, 12, 336, 200, "PMTUD BLACK HOLE (ICMP BLOCKED)", "r");
            s += card2(382, 50, 134, 44, "Sender DF=1", "sends 1,500 B", "b", 10.0, 9.1);
            s += arr(518, 72, 558, 72, "r");
            s += card2(562, 50, 128, 44, "VPN Router", "drops >1,420", "r", 10.0, 9.1);
            s += card(382, 102, 308, 28, "Firewall DROPS ICMP Type 3 Code 4", "r", 9.6);
            s += card2(382, 146, 308, 48, "Ping/SYN pass, big files HANG!", "Fix: allow ICMP + clamp MSS 1380", "a", 10.0, 9.2);
            return s;
        }, "Ethernet MTU 1,500 -> TCP MSS 1,460 (IPv4) / 1,440 (IPv6)  •  WireGuard 1,420 -> MSS 1,380", "r"),

        /* 18. Interior Routing (OSPF) and Internet Routing (BGP) */
        "net-ospf-vs-bgp": diagram("OSPF Picks Lowest Link Cost Inside One AS; BGP Uses Policy & RPKI", 274, () => {
            let s = panel(16, 12, 316, 202, "INSIDE ONE ORG: OSPF (IGP)", "b");
            s += card(34, 96, 68, 34, "R1", "a", 10.6);
            s += card(140, 48, 68, 34, "R2", "g", 10.6);
            s += card(140, 144, 68, 34, "R3", "s", 10.6);
            s += card(246, 96, 68, 34, "R4", "g", 10.6);
            s += seg(102, 104, 140, 68, "g", "", 2);
            s += seg(208, 68, 246, 104, "g", "", 2);
            s += seg(102, 122, 140, 158, "s", "4 4", 1.5);
            s += seg(208, 158, 246, 122, "s", "4 4", 1.5);
            s += mid(174, 196, "Dijkstra: cost 10+10 < 100", "g", 9.4);

            s += panel(348, 12, 356, 202, "INTERNET: BGP-4 + RPKI (EGP)", "p");
            s += card2(362, 52, 144, 48, "NorthLine", "AS64500 (ISP)", "b", 10.2, 9.2);
            s += arr(508, 76, 542, 76, "g");
            s += card2(546, 52, 144, 48, "Quayside", "AS64510 (203.0.113/24)", "g", 10.2, 9.1);
            s += card2(362, 118, 144, 46, "Rogue AS64999", "announces /25!", "r", 10.0, 9.1);
            s += arr(508, 141, 542, 141, "r", "4 3");
            s += card2(546, 118, 144, 46, "RPKI ROV", "INVALID -> DROP", "r", 10.0, 9.1);
            s += mid(526, 196, "Tie-break: LOCAL_PREF -> AS_PATH -> MED", "p", 9.4);
            return s;
        }, "OSPF = fast link-state inside an AS  •  BGP = policy + AS_PATH across ASes (TCP 179)", "p"),

        /* 19. Multicast, Anycast and Gateway Redundancy */
        "net-anycast-vrrp": diagram("Anycast Steers Users to Nearest Edge; VRRP Protects the Gateway", 274, () => {
            let s = panel(16, 12, 336, 202, "ANYCAST (SAME IP, MANY CITIES)", "g");
            s += card2(30, 52, 116, 44, "Dora (UK)", "asks 1.1.1.1", "a", 10.0, 9.1);
            s += arr(148, 74, 192, 74, "g");
            s += card2(196, 52, 142, 44, "London PoP", "1.1.1.1 (12 ms)", "g", 10.0, 9.1);
            s += card2(30, 116, 116, 44, "User (JP)", "asks 1.1.1.1", "b", 10.0, 9.1);
            s += arr(148, 138, 192, 138, "g");
            s += card2(196, 116, 142, 44, "Tokyo PoP", "1.1.1.1 (8 ms)", "g", 10.0, 9.1);
            s += mid(184, 194, "BGP routes to closest healthy site", "g", 9.4);

            s += panel(368, 12, 336, 202, "VRRP FIRST-HOP REDUNDANCY", "b");
            s += card2(384, 52, 138, 46, "Router 1 (.2)", "MASTER active", "g", 10.0, 9.1);
            s += card2(552, 52, 138, 46, "Router 2 (.3)", "BACKUP ready", "s", 10.0, 9.1);
            s += arr(524, 75, 548, 75, "a", "4 3");
            s += card2(422, 126, 228, 48, "Virtual GW 192.168.10.1", "Shared VIP + Virtual MAC", "p", 10.1, 9.1);
            s += arr(453, 100, 496, 124, "g");
            s += arr(621, 100, 576, 124, "s", "4 4");
            s += mid(536, 196, "Pair VRRP with BFD for <150 ms failover", "b", 9.4);
            return s;
        }, "Unicast 1:1  •  Broadcast 1:all  •  Multicast 1:group  •  Anycast 1:nearest", "g"),

        /* 20. TCP Flow Control, Congestion Control and Bufferbloat */
        "net-tcp-congestion": diagram("TCP Congestion Control — Slow Start, CUBIC (0.7x) vs BBR Pacing", 272, () => {
            let s = panel(18, 12, 434, 200, "CONGESTION WINDOW (cwnd) OVER TIME", "b");
            s += seg(50, 188, 434, 188, "s");
            s += seg(50, 48, 50, 188, "s");
            s += note(56, 58, "cwnd", "", "start", 9.3);
            s += note(396, 202, "time ->", "", "start", 9.3);
            /* BDP line */
            s += seg(50, 102, 430, 102, "g", "5 4", 1.3);
            s += note(354, 96, "BDP (BBR)", "g", "start", 9.2);
            /* CUBIC path */
            s += `<polyline points="54,182 88,164 114,124 136,72 150,118 190,94 235,88 272,68 286,114 335,90 385,82" fill="none" stroke="#e0af68" stroke-width="2.2"/>`;
            s += mid(94, 178, "Slow Start", "a", 9.1);
            s += mid(188, 70, "loss -> 0.7x", "r", 9.2);
            s += mid(344, 72, "CUBIC curve", "a", 9.2);

            s += panel(468, 12, 234, 200, "LIMITERS & QUEUES", "p");
            s += card2(482, 50, 206, 44, "In-Flight Cap", "min(rwnd, cwnd)", "p", 10.1, 9.2);
            s += card2(482, 104, 206, 44, "Bufferbloat", "Huge FIFO = 500ms lag", "r", 10.1, 9.2);
            s += card2(482, 158, 206, 42, "fq_codel + ECN", "Linux default AQM", "g", 10.1, 9.2);
            return s;
        }, "CUBIC reacts to packet loss (RFC 9438)  •  BBR paces at bottleneck rate without filling queues", "a"),

        /* 21. HTTP/2, QUIC and HTTP/3 */
        "net-http-evolution": diagram("HTTP/1.1 -> HTTP/2 (TCP HOL) -> HTTP/3 over QUIC (Independent Streams)", 276, () => {
            let s = panel(16, 12, 214, 204, "HTTP/1.1 (TCP)", "s");
            s += card(30, 52, 186, 30, "Conn 1: GET /index", "b", 9.6);
            s += card(30, 90, 186, 30, "Conn 2: GET /app.js", "b", 9.6);
            s += card(30, 128, 186, 30, "Conn 3..6: assets", "s", 9.6);
            s += mid(123, 192, "6 TCP + TLS sockets", "", 9.3);

            s += panel(252, 12, 216, 204, "HTTP/2 (1 TCP)", "a");
            s += card(266, 52, 188, 30, "S1 [X LOST PACKET]", "r", 9.6);
            s += card(266, 90, 188, 30, "S2 [STALLED by TCP]", "r", 9.6);
            s += card(266, 128, 188, 30, "S3 [STALLED by TCP]", "r", 9.6);
            s += mid(360, 192, "1 loss blocks all streams", "r", 9.3);

            s += panel(490, 12, 214, 204, "HTTP/3 (QUIC / UDP)", "g");
            s += card(504, 52, 186, 30, "S1 [X retransmit S1]", "a", 9.6);
            s += card(504, 90, 186, 30, "S2 [delivers fine!]", "g", 9.6);
            s += card(504, 128, 186, 30, "S3 [delivers fine!]", "g", 9.6);
            s += mid(597, 192, "1-RTT TLS + Conn ID", "g", 9.3);
            return s;
        }, "QUIC combines transport + TLS 1.3 in 1 RTT and migrates cleanly from Wi-Fi to 5G", "g"),

        /* 22. WebSockets, SSE and Real-Time Protocols */
        "net-realtime-compare": diagram("Real-Time Protocols — Match Direction & Latency Tolerance", 268, () => {
            let s = panel(16, 14, 214, 196, "SSE (ONE-WAY PUSH)", "g");
            s += card2(30, 52, 186, 44, "HTTP/2 or HTTP/3", "text/event-stream", "g", 10.0, 9.1);
            s += card2(30, 108, 186, 42, "Server -> Client", "Auto-reconnect built in", "b", 10.0, 9.1);
            s += mid(123, 186, "Dashboards, AI tokens", "g", 9.3);

            s += panel(252, 14, 216, 196, "WEBSOCKET (FULL DUPLEX)", "p");
            s += card2(266, 52, 188, 44, "HTTP 101 Upgrade", "Persistent TCP/TLS", "p", 10.0, 9.1);
            s += card2(266, 108, 188, 42, "Client <-> Server", "2-14 B binary frames", "a", 10.0, 9.1);
            s += mid(360, 186, "Chat, games, collab", "p", 9.3);

            s += panel(490, 14, 214, 196, "WEBRTC (LIVE MEDIA)", "a");
            s += card2(504, 52, 186, 44, "UDP / SRTP", "Skip late frames", "a", 10.0, 9.1);
            s += card2(504, 108, 186, 42, "ICE: STUN + TURN", "Punches / relays NAT", "b", 10.0, 9.1);
            s += mid(597, 186, "Voice & video calls", "a", 9.3);
            return s;
        }, "Default to SSE for one-way server updates; use WebSocket for 2-way; WebRTC for audio/video", "p"),

        /* 23. DNS in Depth: DNSSEC, DoT/DoH and Operations */
        "net-dnssec-doh": diagram("DoH/DoT Encrypts Your Query; DNSSEC Signs Records Back to Root", 272, () => {
            let s = panel(16, 14, 276, 196, "PRIVACY: CLIENT <-> RESOLVER", "b");
            s += card2(30, 52, 248, 44, "DoT :853 | DoH :443 | DoQ :853", "Hides queries from Wi-Fi/ISP", "b", 9.8, 9.1);
            s += arr(154, 98, 154, 128, "b");
            s += card2(30, 132, 248, 60, "Validating Resolver", "Checks signatures -> ad flag", "p", 10.1, 9.1);

            s += arr(294, 162, 326, 162, "p");

            s += panel(330, 14, 374, 196, "AUTHENTICITY: DNSSEC CHAIN OF TRUST", "g");
            s += card2(344, 50, 160, 44, "Root Trust Anchor", "Hardcoded public key", "g", 10.0, 9.1);
            s += arr(506, 72, 534, 72, "g");
            s += card2(538, 50, 152, 44, ".example DS", "Hashes child key", "g", 10.0, 9.1);
            s += arr(614, 96, 614, 128, "g");
            s += card2(344, 132, 346, 60, "lanterncycles.example: DNSKEY + RRSIG", "Tampered A record -> SERVFAIL", "a", 9.8, 9.2);
            return s;
        }, "DNSSEC = authenticity (not encrypted)  •  DoH/DoT = privacy (not authoritative proof)", "g"),

        /* 24. TLS 1.3 Internals, PKI and Certificates in Operation */
        "net-pki-chain": diagram("X.509 Chain of Trust — Server Must Send Leaf + Intermediate (fullchain)", 266, () => {
            let s = card2(20, 42, 194, 62, "Root CA (ISRG Root X1)", "Pre-installed in OS/Browser", "g", 10.0, 9.1);
            s += arr(216, 73, 258, 73, "g");
            s += mid(237, 63, "signs", "g", 9.1);
            s += card2(262, 42, 194, 62, "Intermediate CA (E6)", "Sent by server in fullchain", "p", 10.0, 9.1);
            s += arr(458, 73, 500, 73, "p");
            s += mid(479, 63, "signs", "p", 9.1);
            s += card2(504, 42, 196, 62, "Leaf Cert (90d ACME)", "SAN: www.lanterncycles", "a", 10.0, 9.1);

            s += panel(20, 126, 680, 82, "PRODUCTION CHECKS ON EVERY HANDSHAKE", "b");
            s += card(34, 162, 154, 32, "1. Chain to Root", "g", 9.8);
            s += card(200, 162, 154, 32, "2. SAN matches", "g", 9.8);
            s += card(366, 162, 154, 32, "3. Not expired", "g", 9.8);
            s += card(532, 162, 154, 32, "4. CT Log proof", "g", 9.8);
            return s;
        }, "Automate renewal via ACME  •  Guard TLS 1.3 0-RTT against replay on non-idempotent POSTs", "p"),

        /* 25. Proxies, Load Balancers and CDNs */
        "net-lb-cdn": diagram("CDN Edge Serves Hits Locally; L7 Load Balancer Routes Misses to Healthy Apps", 276, () => {
            let s = card2(16, 86, 102, 52, "Dora", "Browser", "a");
            s += arr(120, 112, 148, 112, "a");
            s += card2(152, 74, 144, 76, "CDN Anycast PoP", "TLS + Cache (12ms)", "g", 10.1, 9.1);
            s += arr(298, 112, 344, 112, "b", "5 4");
            s += mid(321, 102, "miss", "b", 9.1);

            s += card2(348, 74, 144, 76, "L7 Reverse Proxy", "nginx /healthz", "p", 10.1, 9.1);
            s += arr(494, 92, 550, 44, "g");
            s += arr(494, 112, 550, 112, "g");
            s += arr(494, 134, 550, 182, "r", "4 4");

            s += card2(554, 18, 148, 48, "app-1 (200 OK)", "10.0.1.11:8080", "g", 10.0, 9.1);
            s += card2(554, 88, 148, 48, "app-2 (200 OK)", "10.0.1.12:8080", "g", 10.0, 9.1);
            s += card2(554, 158, 148, 48, "app-3 (FAILED)", "Drained by LB", "r", 10.0, 9.1);
            return s;
        }, "L4 routes fast by IP/port  •  L7 terminates TLS & routes HTTP  •  502 = refused, 504 = timeout", "g"),

        /* 26. VPNs, Tunnels, Network Attacks and Zero Trust */
        "net-vpn-zero-trust": diagram("WireGuard Wraps Private Packets; Zero Trust Authenticates Every Request", 280, () => {
            let s = panel(16, 12, 688, 92, "WIREGUARD SITE-TO-SITE TUNNEL (UDP 51820, MTU 1,420)", "p");
            s += card2(30, 46, 178, 46, "Outer IP + UDP", "198.51.100.99 -> .7", "b", 10.0, 9.1);
            s += card2(216, 46, 156, 46, "WG ChaCha20", "Encrypted payload", "p", 10.0, 9.1);
            s += card2(380, 46, 310, 46, "Inner Private Packet", "192.168.30.12 -> 192.168.10.20", "g", 10.0, 9.1);

            s += panel(16, 118, 332, 102, "OLD CASTLE-AND-MOAT", "r");
            s += card2(30, 154, 134, 52, "VPN Border", "Check once", "a", 10.0, 9.1);
            s += arr(166, 180, 198, 180, "r");
            s += card2(202, 154, 132, 52, "Flat LAN", "Lateral movement!", "r", 10.0, 9.1);

            s += panel(364, 118, 340, 102, "ZERO TRUST (VERIFY EVERY HOP)", "g");
            s += card2(378, 154, 136, 52, "User / Service", "mTLS + Token", "g", 10.0, 9.1);
            s += arr(516, 180, 550, 180, "g");
            s += card2(554, 154, 136, 52, "API / DB", "Least privilege", "g", 10.0, 9.1);
            return s;
        }, "SYN cookies survive SYN floods statelessly  •  Anycast scrubbing absorbs UDP amp DDoS", "p"),

        /* 27. Data-Centre, Cloud VPC and Kubernetes Networking */
        "net-cloud-k8s-stack": diagram("Modern Fabrics: Spine-Leaf ECMP, Cloud VPC Subnets & K8s Services", 276, () => {
            let s = panel(16, 12, 214, 204, "SPINE-LEAF (L3 ECMP)", "b");
            s += card(32, 50, 82, 28, "Spine 1", "p", 9.6);
            s += card(132, 50, 82, 28, "Spine 2", "p", 9.6);
            s += seg(73, 78, 73, 128, "b");
            s += seg(73, 78, 173, 128, "b");
            s += seg(173, 78, 73, 128, "b");
            s += seg(173, 78, 173, 128, "b");
            s += card(32, 130, 82, 28, "Leaf 1", "b", 9.6);
            s += card(132, 130, 82, 28, "Leaf 2", "b", 9.6);
            s += mid(123, 192, "All links active (no STP)", "b", 9.2);

            s += panel(252, 12, 216, 204, "CLOUD VPC", "a");
            s += card2(266, 48, 188, 44, "Public Subnet", "IGW + ALB + NAT GW", "a", 9.8, 9.1);
            s += arr(360, 94, 360, 122, "g");
            s += card2(266, 126, 188, 44, "Private Subnet", "App + DB (no pub IP)", "g", 9.8, 9.1);
            s += mid(360, 192, "SG stateful / NACL stateless", "a", 9.1);

            s += panel(490, 12, 214, 204, "KUBERNETES CNI", "g");
            s += card2(504, 48, 186, 44, "Service ClusterIP", "Stable VIP + DNS", "p", 9.8, 9.1);
            s += arr(597, 94, 550, 124, "g");
            s += arr(597, 94, 644, 124, "g");
            s += card(504, 128, 86, 36, "Pod A", "g", 9.8);
            s += card(604, 128, 86, 36, "Pod B", "g", 9.8);
            s += mid(597, 192, "veth + netns + eBPF", "g", 9.2);
            return s;
        }, "Plan non-overlapping VPC CIDRs  •  Add default-deny K8s NetworkPolicies", "b"),

        /* 28. Packet Capture and the Linux Network Stack */
        "net-tcpdump-signatures": diagram("Four Classic Packet Signatures — Network Fault vs Application Fault", 272, () => {
            const quad = (x, y, title, line1, line2, k) =>
                panel(x, y, 336, 94, title, k) +
                note(x + 14, y + 54, line1, "w", "start", 9.6) +
                note(x + 14, y + 76, line2, k, "start", 9.5);
            let s = quad(16, 12, "1. CLOSED PORT (REFUSED)", "t=0.000  [S]   -> server:9000", "t=0.024  [R.]  <- server (app down)", "a");
            s += quad(368, 12, "2. FIREWALL DROP (TIMEOUT)", "t=0.000  [S]   -> server:9001", "t=1.0, 3.0, 7.0s  [S] (no reply!)", "r");
            s += quad(16, 118, "3. MTU BLACK HOLE", "SYN/ACK ok -> first 1500B pkt", "Zero ACKs; retransmits forever", "p");
            s += quad(368, 118, "4. SLOW BACKEND APP", "t=0.05s  GET -> server ACK 0.05s", "t=4.85s  200 OK (network innocent!)", "g");
            return s;
        }, "Always run tcpdump -nn (exclude port 22 over SSH)  •  Check ss -ti for rtt, cwnd, Recv-Q", "b"),

        /* 29. Network Design, Capacity and Availability */
        "net-design-availability": diagram("Series Links Multiply Downtime; Parallel Redundancy Multiplies Uptime", 270, () => {
            let s = panel(16, 12, 688, 92, "SERIES PATH (SINGLE POINT OF FAILURE: 0.995 × 0.995 = 99.00%)", "r");
            s += card2(30, 48, 150, 44, "Single ISP", "99.5% uptime", "r", 10.0, 9.1);
            s += arr(182, 70, 224, 70, "r");
            s += card2(228, 48, 150, 44, "Single Router", "99.5% uptime", "r", 10.0, 9.1);
            s += arr(380, 70, 422, 70, "r");
            s += card2(426, 48, 262, 44, "Combined: 99.00%", "~7.2 hours down / month", "r", 10.0, 9.1);

            s += panel(16, 118, 688, 96, "PARALLEL REDUNDANCY (N+1: 1 - 0.005^2 = 99.9975%)", "g");
            s += card(30, 152, 136, 24, "ISP A (NorthLine)", "g", 9.6);
            s += card(30, 182, 136, 24, "ISP B (Diverse)", "g", 9.6);
            s += arr(168, 164, 210, 174, "g");
            s += arr(168, 194, 210, 184, "g");
            s += card2(214, 154, 156, 48, "VRRP Routers", "Active + Backup", "b", 10.0, 9.1);
            s += arr(372, 178, 412, 178, "g");
            s += card2(416, 154, 272, 48, "N+1 Fleet (3 + 1 servers)", "Survives 1 failure at peak load", "g", 10.0, 9.1);
            return s;
        }, "99.9% = 43.2 min/mo  •  99.99% = 4.32 min/mo  •  Watch correlated SPOFs (same duct/DB)", "g"),
    };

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
