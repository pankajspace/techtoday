/* ==========================================================================
   TechToday - Networking Crash Course Animations
   Registers 29 interactive widgets onto window.COURSE_VIZ_PLUGINS before
   networking-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { VIZ, scene, cellsHTML, barsHTML, stackHTML, rowHTML } = api;

    /* Helper: register a node-edge scene animation cleanly */
    const registerScene = (key, title, legend, W, H, nodesObj, edgesList, steps) => {
        const edgeObjs = edgesList.map(([a, b, label]) => ({
            id: `${a}>${b}`,
            a,
            b,
            label: label || "",
            arrow: true,
        }));
        VIZ[key] = {
            title,
            legend,
            build() {
                return steps.map(([rawSt, note]) => {
                    const n = {};
                    const e = {};
                    Object.entries(rawSt).forEach(([k, v]) => {
                        if (k.includes("->")) e[k.replace("->", ">")] = v;
                        else n[k] = v;
                    });
                    return { stage: scene(W, H, nodesObj, edgeObjs, { n, e }), note };
                });
            },
        };
    };

    /* 1. Networking in One Picture: Encapsulation across Lantern Cycles */
    registerScene(
        "t01-encapsulation",
        "Packet Encapsulation Across the 5 Layers (Asha -> www.lanterncycles.example)",
        [["lg-act", "active layer"], ["lg-cmp", "forwarding"], ["lg-done", "complete"]],
        660, 120,
        {
            app: { x: 10, y: 26, w: 94, h: 46, label: "L5 App", sub: "HTTP GET" },
            tcp: { x: 118, y: 26, w: 94, h: 46, label: "L4 TCP", sub: "port :443" },
            ip: { x: 226, y: 26, w: 94, h: 46, label: "L3 IP", sub: ".37 -> .10" },
            mac: { x: 334, y: 26, w: 94, h: 46, label: "L2 Link", sub: "MAC :01" },
            rtr: { x: 442, y: 26, w: 96, h: 46, label: "Router", sub: "swaps MAC" },
            srv: { x: 552, y: 26, w: 98, h: 46, label: "Server", sub: "203.0.113.10" },
        },
        [["app", "tcp"], ["tcp", "ip"], ["ip", "mac"], ["mac", "rtr"], ["rtr", "srv"]],
        [
            [{ app: "n-act" }, "Browser creates <code>GET /bikes.json</code> at Layer 5 (Application)."],
            [{ app: "n-done", tcp: "n-act", "app->tcp": "e-act" }, "Layer 4 (TCP) adds source port <code>47628</code> and destination port <code>443</code>."],
            [{ app: "n-done", tcp: "n-done", ip: "n-act", "app->tcp": "e-done", "tcp->ip": "e-act" }, "Layer 3 (IP) stamps source <code>192.168.10.37</code> and destination <code>203.0.113.10</code>."],
            [{ app: "n-done", tcp: "n-done", ip: "n-done", mac: "n-act", "app->tcp": "e-done", "tcp->ip": "e-done", "ip->mac": "e-act" }, "Layer 2 (Ethernet) wraps the packet in a frame addressed to the shop router MAC <code>:01</code>."],
            [{ app: "n-done", tcp: "n-done", ip: "n-done", mac: "n-done", rtr: "n-cmp", "mac->rtr": "e-act" }, "Shop Router strips L2, checks L3 IP, decrements TTL, and writes a brand-new L2 MAC header toward NorthLine ISP."],
            [{ app: "n-done", tcp: "n-done", ip: "n-done", mac: "n-done", rtr: "n-done", srv: "n-done", "mac->rtr": "e-done", "rtr->srv": "e-done" }, "<b>Conclusion.</b> Encapsulation lets every layer evolve independently: L2 MAC changes every hop while L3 IP and L5 HTTP survive end to end."],
        ]
    );

    /* 2. Bandwidth, Latency & BDP */
    VIZ["t02-bdp-pipe"] = {
        title: "Filling the Pipe: 100 Mbps × 24 ms RTT = 300 KB BDP",
        legend: [["lg-act", "sending"], ["lg-cmp", "in flight"], ["lg-done", "pipe full"]],
        build() {
            const steps = [
                [[15, 0, 0, 0, 0], { 0: "is-act" }, "<code>t = 0 ms</code>: First 15 KB burst enters the 100 Mbps link (only 5% of the 300 KB BDP)."],
                [[30, 30, 0, 0, 0], { 0: "is-cmp", 1: "is-act" }, "<code>t = 24 ms</code> (1 RTT): First ACK returns; sender doubles in-flight bytes to 60 KB."],
                [[60, 60, 30, 0, 0], { 0: "is-cmp", 1: "is-cmp", 2: "is-act" }, "<code>t = 48 ms</code> (2 RTTs): 150 KB in flight — half of Lantern Cycles' 300 KB BDP."],
                [[60, 60, 60, 60, 0], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-act" }, "<code>t = 72 ms</code> (3 RTTs): 240 KB in flight; link throughput reaches 80 Mbps."],
                [[60, 60, 60, 60, 60], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }, "<code>t = 96 ms</code> (4 RTTs): 300 KB continuously in flight — the 100 Mbps pipe is 100% saturated."],
                [[60, 60, 60, 60, 60], { 0: "is-aux", 1: "is-aux", 2: "is-aux", 3: "is-aux", 4: "is-done" }, "<b>Conclusion.</b> Throughput reaches line rate only when bytes in flight &ge; <code>BDP = Bandwidth &times; RTT</code> (300 KB)."],
            ];
            return steps.map(([vals, st, note]) => ({
                stage: barsHTML(vals, st, { max: 65, labels: ["Slot 1", "Slot 2", "Slot 3", "Slot 4", "Slot 5"] }),
                note,
            }));
        },
    };

    /* 3. Ethernet Switch Learning */
    registerScene(
        "t03-switch-learning",
        "Switch Self-Learning on Lantern Cycles Shop Switch",
        [["lg-act", "sending"], ["lg-cmp", "flooding"], ["lg-done", "unicast"]],
        640, 210,
        {
            asha: { x: 20, y: 20, w: 130, h: 48, label: "Asha (:37)", sub: "Port 1" },
            sw: { x: 255, y: 80, w: 130, h: 52, label: "Shop Switch", sub: "MAC Table" },
            till: { x: 490, y: 20, w: 130, h: 48, label: "Till (:20)", sub: "Port 2" },
            prn: { x: 490, y: 140, w: 130, h: 48, label: "Printer (:50)", sub: "Port 3" },
        },
        [["asha", "sw"], ["sw", "till"], ["sw", "prn"], ["prn", "sw"], ["sw", "asha"]],
        [
            [{ asha: "n-act", sw: "n-idle" }, "MAC table is empty. Asha (<code>:37</code>) sends a frame to Printer (<code>:50</code>)."],
            [{ asha: "n-done", sw: "n-act", "asha->sw": "e-act" }, "Switch receives on Port 1 and records <code>:37 -> Port 1</code> in its MAC table."],
            [{ asha: "n-done", sw: "n-cmp", till: "n-cmp", prn: "n-cmp", "sw->till": "e-act", "sw->prn": "e-act" }, "<code>:50</code> is unknown, so the switch <b>floods</b> the frame out Port 2 and Port 3 (never back out Port 1)."],
            [{ asha: "n-idle", sw: "n-done", till: "n-out", prn: "n-act" }, "Till discards the frame (wrong MAC). Printer accepts it and prepares a reply to <code>:37</code>."],
            [{ sw: "n-act", prn: "n-done", "prn->sw": "e-act" }, "Reply arrives on Port 3. Switch learns <code>:50 -> Port 3</code> and finds <code>:37</code> on Port 1."],
            [{ asha: "n-done", sw: "n-done", prn: "n-done", till: "n-idle", "sw->asha": "e-done" }, "<b>Conclusion.</b> Switch unicasts future frames directly between Port 1 and Port 3 without disturbing Port 2."],
        ]
    );

    /* 4. IPv4 CIDR & Subnetting */
    VIZ["t04-subnet-mask"] = {
        title: "Splitting 192.168.10.0/24 into Four /26 Subnets (Block Size 64)",
        legend: [["lg-act", "matching /26"], ["lg-cmp", "mask check"], ["lg-done", "boundaries"]],
        build() {
            const blocks = [".0–.63", ".64–.127", ".128–.191", ".192–.255"];
            return [
                { stage: cellsHTML(blocks, {}, { 0: "Sub 0", 1: "Sub 1", 2: "Sub 2", 3: "Sub 3" }), note: "A <code>/24</code> (256 IPs) divides cleanly into four <code>/26</code> blocks of <code>2^6 = 64</code> addresses each." },
                { stage: cellsHTML(blocks, { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp" }, { 1: "target .100" }), note: "Where does camera IP <code>192.168.10.100/26</code> land? Check multiples of 64: 0, 64, 128, 192." },
                { stage: cellsHTML(blocks, { 0: "is-dim", 1: "is-active", 2: "is-dim", 3: "is-dim" }, { 1: "64..127" }), note: "<code>100</code> sits in block <code>64..127</code> — the other three blocks are outside this subnet." },
                { stage: cellsHTML([".64 Net", ".65 First", "... .100 ...", ".126 Last", ".127 Bcast"], { 0: "is-cmp", 2: "is-active", 4: "is-out" }), note: "Network = <code>.64</code> (all host bits 0), Broadcast = <code>.127</code> (all host bits 1)." },
                { stage: cellsHTML([".64 Net", ".65 First", "... .100 ...", ".126 Last", ".127 Bcast"], { 0: "is-out", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-out" }), note: "Usable hosts = <code>64 - 2 = 62</code> (<code>.65</code> through <code>.126</code>). The till at <code>.20</code> is in block 0!" },
                { stage: cellsHTML([".64 Net", ".65–.126 (62)", ".127 Bcast"], { 0: "is-cmp", 1: "is-done", 2: "is-out" }), note: "<b>Conclusion.</b> Always compute block size <code>2^(32 - prefix)</code> first; network IDs only start on multiples of that block size." },
            ];
        },
    };

    /* 5. ARP & Longest-Prefix Match */
    registerScene(
        "t05-arp-and-lpm",
        "Routing Lookup (Longest-Prefix Match) + ARP for Next Hop",
        [["lg-act", "checking"], ["lg-cmp", "matched"], ["lg-done", "forwarded"]],
        640, 205,
        {
            host: { x: 18, y: 78, w: 120, h: 48, label: "Asha .10.37", sub: "dst 203.0.113.10" },
            r1: { x: 205, y: 18, w: 165, h: 42, label: "192.168.10.0/24", sub: "no match" },
            r2: { x: 205, y: 80, w: 165, h: 42, label: "192.168.0.0/16", sub: "no match" },
            r3: { x: 205, y: 142, w: 165, h: 42, label: "0.0.0.0/0 (default)", sub: "via 192.168.10.1" },
            gw: { x: 455, y: 78, w: 165, h: 48, label: "Gateway .10.1", sub: "ARP -> MAC :01" },
        },
        [["host", "r1"], ["host", "r2"], ["host", "r3"], ["r3", "gw"]],
        [
            [{ host: "n-act" }, "Asha's OS needs to send a packet to <code>203.0.113.10</code>. It consults its routing table."],
            [{ host: "n-done", r1: "n-out", "host->r1": "e-act" }, "Check <code>192.168.10.0/24</code> (local LAN): does not match <code>203.0.113.10</code>."],
            [{ host: "n-done", r1: "n-out", r2: "n-out", "host->r2": "e-act" }, "Check <code>192.168.0.0/16</code>: does not match either."],
            [{ host: "n-done", r1: "n-out", r2: "n-out", r3: "n-cmp", "host->r3": "e-act" }, "Check default route <code>0.0.0.0/0</code>: matches! Next hop is gateway <code>192.168.10.1</code>."],
            [{ host: "n-done", r3: "n-done", gw: "n-act", "r3->gw": "e-act" }, "OS checks ARP cache for <code>192.168.10.1</code> (or broadcasts ARP Who-Has) and gets router MAC <code>:01</code>."],
            [{ host: "n-done", r3: "n-done", gw: "n-done", "r3->gw": "e-done" }, "<b>Conclusion.</b> Frame goes out with <code>dst MAC = :01</code> (router) and <code>dst IP = 203.0.113.10</code> (server)."],
        ]
    );

    /* 6. DHCP & NAT/PAT */
    registerScene(
        "t06-nat-translation",
        "Outbound & Return NAT/PAT Translation on Shop Router (198.51.100.7)",
        [["lg-act", "rewriting"], ["lg-cmp", "NAT table"], ["lg-done", "delivered"]],
        640, 200,
        {
            asha: { x: 18, y: 20, w: 145, h: 48, label: "Asha .10.37", sub: "port 50000" },
            till: { x: 18, y: 126, w: 145, h: 48, label: "Till .10.20", sub: "port 50000" },
            nat: { x: 242, y: 68, w: 162, h: 64, label: "Shop Router NAT", sub: "198.51.100.7" },
            srv: { x: 478, y: 68, w: 144, h: 64, label: "Web Server", sub: "203.0.113.10:443" },
        },
        [["asha", "nat"], ["till", "nat"], ["nat", "srv"], ["srv", "nat"]],
        [
            [{ asha: "n-act", till: "n-idle" }, "Asha (<code>192.168.10.37:50000</code>) opens HTTPS to <code>203.0.113.10:443</code>."],
            [{ asha: "n-done", nat: "n-act", "asha->nat": "e-act" }, "Router rewrites source to <code>198.51.100.7:50000</code> and saves <code>.37:50000 &lt;-&gt; :50000</code>."],
            [{ asha: "n-done", till: "n-act", nat: "n-cmp", "till->nat": "e-act" }, "Till (<code>192.168.10.20:50000</code>) connects at the exact same instant using colliding port <code>50000</code>!"],
            [{ till: "n-done", nat: "n-act", srv: "n-cmp", "nat->srv": "e-act" }, "PAT allocates free external port <code>50001</code> for the till (<code>.20:50000 &lt;-&gt; :50001</code>) and forwards both."],
            [{ nat: "n-cmp", srv: "n-done", "srv->nat": "e-act" }, "Server replies to <code>198.51.100.7:50001</code>; router looks up <code>50001</code> in its NAT table."],
            [{ asha: "n-done", till: "n-done", nat: "n-done", srv: "n-done" }, "<b>Conclusion.</b> Router rewrites destination back to <code>192.168.10.20:50000</code>; unsolicited inbound packets with no table entry are dropped."],
        ]
    );

    /* 7. IPv6 SLAAC */
    registerScene(
        "t07-ipv6-slaac",
        "IPv6 SLAAC Autoconfiguration via ICMPv6 Router Advertisement",
        [["lg-act", "active"], ["lg-cmp", "checking"], ["lg-done", "configured"]],
        640, 195,
        {
            host: { x: 20, y: 70, w: 155, h: 52, label: "New Laptop", sub: "fe80::a1b2" },
            rtr: { x: 245, y: 70, w: 160, h: 52, label: "Shop Router", sub: "fe80::1" },
            lan: { x: 470, y: 70, w: 150, h: 52, label: "LAN Multicast", sub: "ff02::1 / DAD" },
        },
        [["host", "rtr"], ["rtr", "host"], ["host", "lan"]],
        [
            [{ host: "n-act" }, "Interface comes up and immediately creates link-local address <code>fe80::a1b2</code> without any server."],
            [{ host: "n-done", rtr: "n-act", "host->rtr": "e-act" }, "Laptop sends ICMPv6 <b>Router Solicitation</b> to all-routers multicast <code>ff02::2</code>."],
            [{ host: "n-cmp", rtr: "n-done", "rtr->host": "e-act" }, "Router replies with <b>Router Advertisement</b>: prefix <code>2001:db8:10::/64</code> + gateway <code>fe80::1</code>."],
            [{ host: "n-act", rtr: "n-done" }, "Laptop combines prefix + random 64-bit privacy ID → <code>2001:db8:10::37</code>."],
            [{ host: "n-cmp", lan: "n-act", "host->lan": "e-act" }, "Laptop runs <b>DAD</b> (Duplicate Address Detection) via ICMPv6 Neighbor Solicitation on solicited-node multicast."],
            [{ host: "n-done", rtr: "n-done", lan: "n-done" }, "<b>Conclusion.</b> Zero replies means the address is unique — the host is online in IPv6 with no DHCP server or ARP broadcasts."],
        ]
    );

    /* 8. Ports & UDP Demultiplexing */
    registerScene(
        "t08-udp-demux",
        "UDP 0-RTT Datagram Delivery & Port Demultiplexing",
        [["lg-act", "sending"], ["lg-cmp", "socket lookup"], ["lg-done", "delivered"]],
        640, 200,
        {
            cli: { x: 20, y: 74, w: 146, h: 52, label: "Client App", sub: "UDP :42528" },
            wire: { x: 230, y: 74, w: 162, h: 52, label: "8-Byte UDP", sub: "No handshake" },
            dns: { x: 466, y: 20, w: 152, h: 48, label: "DNS Socket", sub: "port :53" },
            quic: { x: 466, y: 126, w: 152, h: 48, label: "QUIC Socket", sub: "port :443" },
        },
        [["cli", "wire"], ["wire", "dns"], ["wire", "quic"]],
        [
            [{ cli: "n-act" }, "Client calls <code>send()</code> immediately — zero SYN handshake, 0 RTT setup."],
            [{ cli: "n-done", wire: "n-act", "cli->wire": "e-act" }, "Kernel prepends only 8 bytes: <code>src=42528, dst=53, len, checksum</code>."],
            [{ wire: "n-cmp", dns: "n-act", "wire->dns": "e-act" }, "Server kernel inspects destination port <code>53</code> and queues the datagram for <code>named</code>."],
            [{ wire: "n-done", dns: "n-done", quic: "n-idle" }, "A second packet arrives with <code>dst=443</code> (QUIC/HTTP/3) on the exact same server IP."],
            [{ wire: "n-cmp", dns: "n-done", quic: "n-act", "wire->quic": "e-act" }, "Kernel delivers <code>dst=443</code> straight to the QUIC web server socket without touching DNS."],
            [{ cli: "n-done", wire: "n-done", dns: "n-done", quic: "n-done" }, "<b>Conclusion.</b> UDP gives 0-RTT speed and preserves message boundaries, leaving reliability to apps that want it (like QUIC)."],
        ]
    );

    /* 9. TCP Lifecycle */
    registerScene(
        "t09-tcp-lifecycle",
        "TCP 3-Way Handshake, Retransmission & Graceful FIN Teardown",
        [["lg-act", "sending"], ["lg-cmp", "waiting"], ["lg-done", "confirmed"]],
        640, 200,
        {
            cli: { x: 24, y: 72, w: 165, h: 56, label: "Asha Laptop", sub: "Client" },
            net: { x: 246, y: 72, w: 148, h: 56, label: "Network", sub: "24 ms RTT" },
            srv: { x: 452, y: 72, w: 165, h: 56, label: "Web Server", sub: "203.0.113.10:443" },
        },
        [["cli", "net"], ["net", "srv"], ["srv", "net"], ["net", "cli"]],
        [
            [{ cli: "n-act", net: "n-cmp", "cli->net": "e-act" }, "Step 1: Client enters <code>SYN-SENT</code> and sends <code>SYN (seq=1000)</code>."],
            [{ cli: "n-cmp", net: "n-done", srv: "n-act", "net->srv": "e-act" }, "Step 2: Server enters <code>SYN-RECEIVED</code> and replies <code>SYN-ACK (seq=5000, ack=1001)</code>."],
            [{ cli: "n-done", srv: "n-done", "cli->net": "e-done", "net->srv": "e-done" }, "Step 3: Client sends <code>ACK (ack=5001)</code> → both sides reach <code>ESTABLISHED</code> in 1 RTT."],
            [{ cli: "n-act", net: "n-out", srv: "n-cmp", "cli->net": "e-act" }, "Segment 2 drops on the wire; receiver sends 3 duplicate ACKs → sender fast-retransmits missing bytes."],
            [{ cli: "n-cmp", net: "n-act", srv: "n-done", "cli->net": "e-act", "srv->net": "e-act" }, "Both sides exchange <code>FIN</code> + <code>ACK</code> to close each half of the full-duplex stream cleanly."],
            [{ cli: "n-done", net: "n-done", srv: "n-done" }, "<b>Conclusion.</b> Closer waits 60s in <code>TIME-WAIT</code> to protect against stray delayed packets; abrupt failure sends <code>RST</code>."],
        ]
    );

    /* 10. DNS Walk */
    registerScene(
        "t10-dns-walk",
        "Recursive DNS Resolution for www.lanterncycles.example",
        [["lg-act", "querying"], ["lg-cmp", "referral"], ["lg-done", "cached"]],
        640, 215,
        {
            cli: { x: 16, y: 82, w: 112, h: 48, label: "Asha", sub: "stub resolver" },
            rec: { x: 176, y: 82, w: 132, h: 48, label: "Recursive", sub: "cache" },
            root: { x: 378, y: 16, w: 116, h: 46, label: "Root (.)", sub: "step 1" },
            tld: { x: 378, y: 84, w: 116, h: 46, label: "TLD .example", sub: "step 2" },
            auth: { x: 378, y: 152, w: 116, h: 46, label: "ns1.quayside", sub: "step 3" },
            ans: { x: 528, y: 82, w: 98, h: 48, label: "203.0.113.10", sub: "TTL 300s" },
        },
        [["cli", "rec"], ["rec", "root"], ["rec", "tld"], ["rec", "auth"], ["auth", "ans"]],
        [
            [{ cli: "n-act", rec: "n-cmp", "cli->rec": "e-act" }, "Asha asks her recursive resolver for <code>A www.lanterncycles.example</code>. Cache miss!"],
            [{ cli: "n-done", rec: "n-act", root: "n-cmp", "rec->root": "e-act" }, "Resolver asks a Root server <code>.</code> → referred to the <code>.example</code> TLD name servers."],
            [{ rec: "n-act", root: "n-done", tld: "n-cmp", "rec->tld": "e-act" }, "Resolver asks the <code>.example</code> TLD → referred to <code>ns1.quayside.example</code>."],
            [{ rec: "n-act", tld: "n-done", auth: "n-act", "rec->auth": "e-act" }, "Resolver asks authoritative <code>ns1.quayside.example</code> directly for <code>www</code>."],
            [{ rec: "n-done", auth: "n-done", ans: "n-act", "auth->ans": "e-act" }, "Authoritative server returns <code>203.0.113.10</code> with <code>TTL = 300s</code>; resolver caches it."],
            [{ cli: "n-done", rec: "n-done", root: "n-done", tld: "n-done", auth: "n-done", ans: "n-done" }, "<b>Conclusion.</b> The next customer gets an instant cache hit from the resolver for 300 seconds with zero root/TLD traffic."],
        ]
    );

    /* 11. HTTP Cache Flow */
    registerScene(
        "t11-http-cache-flow",
        "HTTP Cache-Control Freshness & ETag Conditional Revalidation",
        [["lg-act", "request"], ["lg-cmp", "validating"], ["lg-done", "hit / 304"]],
        640, 195,
        {
            br: { x: 20, y: 72, w: 146, h: 52, label: "Browser", sub: "GET /bikes.json" },
            cache: { x: 244, y: 72, w: 152, h: 52, label: "Local Cache", sub: "max-age=60" },
            srv: { x: 472, y: 72, w: 148, h: 52, label: "Origin Server", sub: "ETag \"bikes-v4\"" },
        },
        [["br", "cache"], ["cache", "srv"], ["srv", "cache"]],
        [
            [{ br: "n-act", cache: "n-out", "br->cache": "e-act" }, "<code>t = 0s</code>: Cold cache miss — browser forwards <code>GET /bikes.json</code> to origin."],
            [{ br: "n-done", cache: "n-cmp", srv: "n-act", "cache->srv": "e-act" }, "Origin responds <code>200 OK</code> (full JSON) with <code>Cache-Control: public, max-age=60</code> and <code>ETag: \"bikes-v4\"</code>."],
            [{ br: "n-act", cache: "n-done", "br->cache": "e-done" }, "<code>t = 30s</code>: Fresh hit! <code>30s &lt; 60s</code> — browser serves from RAM immediately (0 ms, 0 network bytes)."],
            [{ br: "n-act", cache: "n-cmp", "br->cache": "e-act" }, "<code>t = 90s</code>: Entry is stale (<code>90s &gt; 60s</code>). Browser sends <code>If-None-Match: \"bikes-v4\"</code>."],
            [{ cache: "n-cmp", srv: "n-act", "cache->srv": "e-act", "srv->cache": "e-done" }, "ETag still matches! Origin replies <code>304 Not Modified</code> with an empty body."],
            [{ br: "n-done", cache: "n-done", srv: "n-done" }, "<b>Conclusion.</b> Cache resets freshness for another 60s without re-downloading the body; mark private pages <code>private, no-store</code>."],
        ]
    );

    /* 12. TLS 1.3 Handshake */
    registerScene(
        "t12-tls-handshake",
        "TLS 1.3 (RFC 9846) 1-RTT Handshake & Forward-Secret Session Keys",
        [["lg-act", "flight"], ["lg-cmp", "key derivation"], ["lg-done", "encrypted"]],
        640, 195,
        {
            cli: { x: 20, y: 72, w: 158, h: 52, label: "Dora Browser", sub: "CA Trust Store" },
            wire: { x: 242, y: 72, w: 156, h: 52, label: "TLS 1.3 Channel", sub: "ECDHE + AEAD" },
            srv: { x: 462, y: 72, w: 158, h: 52, label: "www.lanterncycles", sub: "Cert + PrivKey" },
        },
        [["cli", "wire"], ["wire", "srv"], ["srv", "wire"], ["wire", "cli"]],
        [
            [{ cli: "n-act", wire: "n-act", "cli->wire": "e-act" }, "Flight 1: Browser sends <code>ClientHello</code> with SNI <code>www.lanterncycles.example</code> and its ECDHE key share."],
            [{ wire: "n-cmp", srv: "n-act", "wire->srv": "e-act" }, "Server picks cipher, generates its own ephemeral ECDHE share, and derives shared handshake keys."],
            [{ srv: "n-done", wire: "n-cmp", "srv->wire": "e-act" }, "Flight 2: Server returns <code>ServerHello</code> + encrypted Certificate, CertificateVerify signature, and Finished."],
            [{ cli: "n-cmp", wire: "n-done", "wire->cli": "e-act" }, "Browser derives identical keys, verifies CA signature chain, checks <code>SAN</code> matches hostname, and checks dates."],
            [{ cli: "n-act", wire: "n-done", srv: "n-act", "cli->wire": "e-done", "wire->srv": "e-done" }, "Browser sends <code>Finished</code> + encrypted <code>GET /bikes.json</code> in the very next flight (just 1 RTT total!)."],
            [{ cli: "n-done", wire: "n-done", srv: "n-done" }, "<b>Conclusion.</b> Ephemeral ECDHE guarantees forward secrecy; tampering with any encrypted byte fails AEAD integrity."],
        ]
    );

    /* 13. Stateful Firewall Evaluation */
    registerScene(
        "t13-firewall-eval",
        "nftables Top-Down Rule Evaluation & conntrack Table",
        [["lg-act", "evaluating"], ["lg-cmp", "state hit"], ["lg-done", "accepted"], ["lg-out", "dropped"]],
        640, 200,
        {
            pkt: { x: 16, y: 74, w: 112, h: 48, label: "Packet", sub: "inbound" },
            ct: { x: 162, y: 74, w: 132, h: 48, label: "1. conntrack", sub: "established?" },
            r443: { x: 332, y: 20, w: 136, h: 44, label: "2. tcp :443", sub: "accept" },
            r22: { x: 332, y: 80, w: 136, h: 44, label: "3. tcp :22", sub: "shop IP only" },
            drop: { x: 332, y: 140, w: 136, h: 44, label: "4. Policy DROP", sub: "default deny" },
            out: { x: 512, y: 74, w: 112, h: 48, label: "Verdict", sub: "accept / drop" },
        },
        [["pkt", "ct"], ["ct", "r443"], ["r443", "r22"], ["r22", "drop"], ["ct", "out"], ["r443", "out"], ["drop", "out"]],
        [
            [{ pkt: "n-act", ct: "n-cmp", "pkt->ct": "e-act" }, "Packet A: return traffic from <code>archive.ubuntu.com:443</code> arrives on ephemeral port <code>48120</code>."],
            [{ pkt: "n-done", ct: "n-done", out: "n-done", "ct->out": "e-done" }, "Matches <code>ct state established,related</code>! Immediately <b>ACCEPTED</b> without needing an inbound port rule."],
            [{ pkt: "n-act", ct: "n-idle", r443: "n-act", "pkt->ct": "e-act", "ct->r443": "e-act" }, "Packet B: new connection from Dora to TCP <code>:443</code>. Not in conntrack yet → checks Rule 2."],
            [{ pkt: "n-done", r443: "n-done", out: "n-done", "r443->out": "e-done" }, "Matches <code>tcp dport 443 accept</code>! Connection added to conntrack and accepted."],
            [{ pkt: "n-act", r443: "n-out", r22: "n-out", drop: "n-out", "r443->r22": "e-act", "r22->drop": "e-act" }, "Packet C: stranger scans TCP <code>:22</code> from unknown IP. Fails Rules 1–3 → hits default policy."],
            [{ drop: "n-out", out: "n-out", "drop->out": "e-act" }, "<b>Conclusion.</b> Stranger's scan is silently <b>DROPPED</b>. Top-down order + established-first + default-deny keeps hosts safe."],
        ]
    );

    /* 14. End-to-End Web Page Journey */
    registerScene(
        "t14-webpage-journey",
        "Complete End-to-End Lifecycle of https://www.lanterncycles.example/bikes.json",
        [["lg-act", "current phase"], ["lg-done", "completed"]],
        640, 195,
        {
            l2: { x: 14, y: 72, w: 108, h: 52, label: "1. DHCP/ARP", sub: "IP & GW MAC" },
            dns: { x: 140, y: 72, w: 108, h: 52, label: "2. DNS", sub: "203.0.113.10" },
            tcp: { x: 266, y: 72, w: 108, h: 52, label: "3. TCP+NAT", sub: "1 RTT (24ms)" },
            tls: { x: 392, y: 72, w: 108, h: 52, label: "4. TLS 1.3", sub: "1 RTT (24ms)" },
            http: { x: 518, y: 72, w: 108, h: 52, label: "5. HTTP GET", sub: "1 RTT -> 200" },
        },
        [["l2", "dns"], ["dns", "tcp"], ["tcp", "tls"], ["tls", "http"]],
        [
            [{ l2: "n-act" }, "Phase 1: Dora's device holds IP <code>192.168.10.37</code> (DHCP) and gateway MAC <code>:01</code> (ARP)."],
            [{ l2: "n-done", dns: "n-act", "l2->dns": "e-act" }, "Phase 2: DNS resolves <code>www.lanterncycles.example</code> → <code>203.0.113.10</code> (cached 300s)."],
            [{ l2: "n-done", dns: "n-done", tcp: "n-act", "l2->dns": "e-done", "dns->tcp": "e-act" }, "Phase 3: Shop router applies NAT; TCP 3-way handshake completes in <code>1 RTT (~24 ms)</code>."],
            [{ l2: "n-done", dns: "n-done", tcp: "n-done", tls: "n-act", "tcp->tls": "e-act" }, "Phase 4: TLS 1.3 verifies CA cert + SAN and derives forward-secret AES-GCM keys in <code>1 RTT (~24 ms)</code>."],
            [{ l2: "n-done", dns: "n-done", tcp: "n-done", tls: "n-done", http: "n-act", "tls->http": "e-act" }, "Phase 5: Browser sends encrypted <code>GET /bikes.json</code> and receives <code>200 OK</code> in <code>1 RTT (~24 ms)</code>."],
            [{ l2: "n-done", dns: "n-done", tcp: "n-done", tls: "n-done", http: "n-done", "l2->dns": "e-done", "dns->tcp": "e-done", "tcp->tls": "e-done", "tls->http": "e-done" }, "<b>Conclusion.</b> Cold load costs ~3 RTTs + DNS (~100 ms); keep-alive serves subsequent requests in 1 RTT (24 ms)."],
        ]
    );

    /* 15. Troubleshooting Ladder */
    registerScene(
        "t15-troubleshoot-flow",
        "Bottom-Up Troubleshooting: Isolating a DNS Outage in 4 Steps",
        [["lg-act", "testing"], ["lg-done", "healthy"], ["lg-out", "fault found"]],
        640, 195,
        {
            s1: { x: 16, y: 72, w: 108, h: 52, label: "ip addr", sub: "L1-L3 local" },
            s2: { x: 142, y: 72, w: 108, h: 52, label: "ping .10.1", sub: "gateway" },
            s3: { x: 268, y: 72, w: 108, h: 52, label: "ping .113.10", sub: "remote IP" },
            s4: { x: 394, y: 72, w: 108, h: 52, label: "dig domain", sub: "DNS" },
            s5: { x: 520, y: 72, w: 106, h: 52, label: "curl -v", sub: "TCP/TLS/HTTP" },
        },
        [["s1", "s2"], ["s2", "s3"], ["s3", "s4"], ["s4", "s5"]],
        [
            [{ s1: "n-act" }, "Asha reports \"the Internet is down\". Run Step 1: <code>ip -br addr</code> → <code>UP</code>, <code>192.168.10.37/24</code>."],
            [{ s1: "n-done", s2: "n-act", "s1->s2": "e-act" }, "Step 2: <code>ping 192.168.10.1</code> → replies in <code>0.4 ms</code>. Wi-Fi, switch, and ARP are healthy."],
            [{ s1: "n-done", s2: "n-done", s3: "n-act", "s1->s2": "e-done", "s2->s3": "e-act" }, "Step 3: <code>ping 203.0.113.10</code> → replies in <code>24 ms</code>. NAT and NorthLine ISP routing are healthy!"],
            [{ s1: "n-done", s2: "n-done", s3: "n-done", s4: "n-out", "s3->s4": "e-act" }, "Step 4: <code>dig www.lanterncycles.example</code> → <b>TIMEOUT</b>. Configured resolver IP is unreachable."],
            [{ s1: "n-done", s2: "n-done", s3: "n-done", s4: "n-act" }, "Test <code>dig @1.1.1.1 www.lanterncycles.example</code> → returns <code>203.0.113.10</code> immediately."],
            [{ s1: "n-done", s2: "n-done", s3: "n-done", s4: "n-done", s5: "n-done", "s4->s5": "e-done" }, "<b>Conclusion.</b> Fix the DNS resolver setting — bottom-up isolation proved Layers 1–3 healthy and pinpointed DNS in 15 seconds."],
        ]
    );

    /* 16. VLANs & RSTP */
    registerScene(
        "t16-vlan-stp",
        "802.1Q VLAN Tagging Across a Trunk & RSTP Failover",
        [["lg-act", "tagged frame"], ["lg-done", "active path"], ["lg-out", "blocked / cut"]],
        640, 205,
        {
            till: { x: 18, y: 20, w: 120, h: 46, label: "Till", sub: "VLAN 10" },
            gst: { x: 18, y: 136, w: 120, h: 46, label: "Guest Phone", sub: "VLAN 20" },
            swa: { x: 200, y: 78, w: 112, h: 48, label: "Switch A", sub: "802.1Q" },
            swb: { x: 378, y: 20, w: 112, h: 48, label: "Switch B", sub: "Root (active)" },
            swc: { x: 378, y: 136, w: 112, h: 48, label: "Backup Link", sub: "RSTP state" },
            rtr: { x: 526, y: 78, w: 100, h: 48, label: "Router", sub: "L3 Policy" },
        },
        [["till", "swa"], ["gst", "swa"], ["swa", "swb"], ["swa", "swc"], ["swb", "rtr"], ["swc", "rtr"]],
        [
            [{ till: "n-act", swa: "n-cmp", swc: "n-out", "till->swa": "e-act" }, "Till sends untagged frame; Switch A tags it <b>VLAN 10</b>. Backup path is RSTP-blocked to prevent loops."],
            [{ till: "n-done", swa: "n-done", swb: "n-act", swc: "n-out", "swa->swb": "e-act" }, "Tagged VLAN 10 frame crosses the active 802.1Q trunk to Switch B and onward to the Router."],
            [{ gst: "n-act", swa: "n-cmp", swc: "n-out", "gst->swa": "e-act" }, "Guest phone sends a broadcast on <b>VLAN 20</b> — Switch A never leaks it onto VLAN 10 ports."],
            [{ swa: "n-act", swb: "n-out", swc: "n-cmp" }, "Primary cable to Switch B is unplugged! RSTP detects link loss via BPDUs."],
            [{ swa: "n-done", swb: "n-out", swc: "n-act", rtr: "n-act", "swa->swc": "e-act", "swc->rtr": "e-act" }, "Within ~1 second, RSTP transitions the backup link from Discarding to Forwarding."],
            [{ till: "n-done", swa: "n-done", swc: "n-done", rtr: "n-done", "swa->swc": "e-done", "swc->rtr": "e-done" }, "<b>Conclusion.</b> VLANs isolate broadcast domains; RSTP keeps redundant topologies loop-free and heals cuts automatically."],
        ]
    );

    /* 17. PMTUD & Tunnel MSS */
    registerScene(
        "t17-pmtud-tunnel",
        "Path MTU Discovery Across Lantern Cycles' 1,420 B WireGuard Tunnel",
        [["lg-act", "probing"], ["lg-out", "too big / dropped"], ["lg-done", "fits tunnel"]],
        640, 195,
        {
            src: { x: 18, y: 72, w: 146, h: 52, label: "Bilal Laptop", sub: "MTU 1,500 (DF=1)" },
            wg: { x: 244, y: 72, w: 152, h: 52, label: "WireGuard GW", sub: "Tunnel MTU 1,420" },
            dst: { x: 472, y: 72, w: 148, h: 52, label: "Shop Server", sub: "192.168.10.20" },
        },
        [["src", "wg"], ["wg", "dst"], ["wg", "src"]],
        [
            [{ src: "n-act", wg: "n-idle", "src->wg": "e-act" }, "Small SSH packets (100 B) cross the 1,420 B WireGuard tunnel effortlessly."],
            [{ src: "n-act", wg: "n-out", "src->wg": "e-act" }, "<code>cat bigfile.log</code> sends a full <code>1,500 B</code> IP packet with <code>DF = 1</code>."],
            [{ src: "n-cmp", wg: "n-out" }, "WireGuard gateway cannot fit 1,500 B inside 1,420 B without fragmenting, so it drops the packet."],
            [{ src: "n-cmp", wg: "n-act", "wg->src": "e-act" }, "Gateway sends <b>ICMP Type 3 Code 4 (Fragmentation Needed, Next-Hop MTU = 1420)</b> back to Bilal."],
            [{ src: "n-act", wg: "n-done", dst: "n-act", "src->wg": "e-done", "wg->dst": "e-act" }, "Bilal's OS caches Path MTU = <code>1,420 B</code> (TCP MSS = <code>1,380 B</code>) and resends smaller segments."],
            [{ src: "n-done", wg: "n-done", dst: "n-done", "src->wg": "e-done", "wg->dst": "e-done" }, "<b>Conclusion.</b> Never block ICMP Frag-Needed / IPv6 Packet Too Big, and clamp TCP MSS to 1,380 B on VPN gateways."],
        ]
    );

    /* 18. BGP & RPKI Route Origin Validation */
    registerScene(
        "t18-bgp-rpki",
        "BGP Prefix Hijack Blocked by RPKI Route Origin Validation (RFC 6811)",
        [["lg-act", "announcing"], ["lg-done", "RPKI Valid"], ["lg-out", "RPKI Invalid"]],
        640, 205,
        {
            good: { x: 18, y: 20, w: 162, h: 48, label: "Quayside AS64510", sub: "203.0.113.0/24" },
            bad: { x: 18, y: 136, w: 162, h: 48, label: "Rogue AS64999", sub: "203.0.113.0/25!" },
            isp: { x: 248, y: 76, w: 150, h: 52, label: "NorthLine AS64500", sub: "RPKI Validator" },
            roa: { x: 454, y: 20, w: 168, h: 48, label: "Signed ROA", sub: "/24 max 24 -> 64510" },
            rib: { x: 454, y: 136, w: 168, h: 48, label: "BGP Routing Table", sub: "Accepted routes" },
        },
        [["good", "isp"], ["bad", "isp"], ["isp", "roa"], ["isp", "rib"]],
        [
            [{ good: "n-act", isp: "n-cmp", "good->isp": "e-act" }, "Quayside (<code>AS64510</code>) announces its legitimate prefix <code>203.0.113.0/24</code> via eBGP."],
            [{ good: "n-done", isp: "n-act", roa: "n-done", "isp->roa": "e-done" }, "NorthLine checks the RPKI ROA: origin <code>AS64510</code> and length <code>/24 &le; 24</code> → <b>Valid</b>."],
            [{ good: "n-done", isp: "n-done", rib: "n-done", "isp->rib": "e-done" }, "NorthLine installs <code>203.0.113.0/24 via AS64510</code> into its BGP table."],
            [{ bad: "n-out", isp: "n-act", "bad->isp": "e-act" }, "Rogue <code>AS64999</code> announces a more-specific <code>203.0.113.0/25</code> trying to hijack traffic via LPM!"],
            [{ bad: "n-out", isp: "n-cmp", roa: "n-act", "isp->roa": "e-act" }, "NorthLine validates against the ROA: wrong ASN (<code>64999</code>) AND <code>/25 &gt; maxLength 24</code> → <b>Invalid</b>!"],
            [{ good: "n-done", bad: "n-out", isp: "n-done", roa: "n-done", rib: "n-done" }, "<b>Conclusion.</b> RPKI ROV drops the Invalid rogue <code>/25</code> before it enters the table, keeping Lantern Cycles' traffic safe."],
        ]
    );

    /* 19. Anycast & VRRP Failover */
    registerScene(
        "t19-anycast-vrrp",
        "VRRP Virtual Gateway (192.168.10.1) Failover with BFD",
        [["lg-act", "failover"], ["lg-done", "active"], ["lg-out", "failed"]],
        640, 200,
        {
            lan: { x: 18, y: 74, w: 138, h: 52, label: "Shop LAN", sub: "GW 192.168.10.1" },
            r1: { x: 242, y: 20, w: 152, h: 48, label: "Router 1 (.2)", sub: "MASTER (prio 150)" },
            r2: { x: 242, y: 130, w: 152, h: 48, label: "Router 2 (.3)", sub: "BACKUP (prio 100)" },
            isp: { x: 472, y: 74, w: 148, h: 52, label: "NorthLine ISP", sub: "Internet" },
        },
        [["lan", "r1"], ["lan", "r2"], ["r1", "r2"], ["r1", "isp"], ["r2", "isp"]],
        [
            [{ lan: "n-done", r1: "n-done", r2: "n-idle", isp: "n-done", "lan->r1": "e-done", "r1->isp": "e-done" }, "Normal state: Router 1 owns VIP <code>192.168.10.1</code> and forwards all shop traffic."],
            [{ lan: "n-done", r1: "n-done", r2: "n-cmp", "r1->r2": "e-act" }, "Router 1 sends periodic VRRP / BFD heartbeats to Router 2."],
            [{ lan: "n-cmp", r1: "n-out", r2: "n-cmp" }, "Router 1's power supply fails! Heartbeats stop arriving at Router 2."],
            [{ lan: "n-cmp", r1: "n-out", r2: "n-act" }, "BFD detects the loss in <code>&lt;150 ms</code>; Router 2 promotes itself to <b>MASTER</b>."],
            [{ lan: "n-act", r1: "n-out", r2: "n-act", isp: "n-act", "lan->r2": "e-act", "r2->isp": "e-act" }, "Router 2 claims VIP <code>192.168.10.1</code> and broadcasts a gratuitous ARP so switches update their MAC table."],
            [{ lan: "n-done", r1: "n-out", r2: "n-done", isp: "n-done", "lan->r2": "e-done", "r2->isp": "e-done" }, "<b>Conclusion.</b> Every shop device keeps using <code>192.168.10.1</code> with zero manual reconfiguration."],
        ]
    );

    /* 20. TCP Congestion Control: CUBIC vs BBR (with options!) */
    VIZ["t20-cubic-vs-bbr"] = {
        title: "TCP Congestion Window (cwnd): CUBIC vs BBR",
        legend: [["lg-act", "growing"], ["lg-out", "loss / drop"], ["lg-done", "steady BDP"]],
        options: [
            { value: "cubic", label: "CUBIC (Loss-Based, Linux Default)" },
            { value: "bbr", label: "BBR (Rate & RTT Pacing)" },
        ],
        build(opt = "cubic") {
            if (opt === "bbr") {
                return [
                    { stage: barsHTML([10, 20, 0, 0, 0, 0], { 0: "is-act", 1: "is-act" }, { max: 100 }), note: "BBR <b>Startup</b>: doubles pacing rate each RTT to discover bottleneck bandwidth quickly." },
                    { stage: barsHTML([10, 20, 40, 80, 0, 0], { 2: "is-act", 3: "is-act" }, { max: 100 }), note: "Delivery rate plateaus at <code>BDP = 60</code> segments while RTT begins rising slightly (queue forming)." },
                    { stage: barsHTML([10, 20, 40, 80, 50, 0], { 3: "is-cmp", 4: "is-act" }, { max: 100 }), note: "BBR <b>Drain</b>: slows pacing briefly to empty the queue back to minimum RTT (no packet loss needed!)." },
                    { stage: barsHTML([10, 20, 40, 80, 50, 60], { 5: "is-done" }, { max: 100 }), note: "BBR <b>ProbeBW</b>: cruises steadily right at bottleneck bandwidth (<code>60</code>) with minimal queuing delay." },
                    { stage: barsHTML([60, 60, 72, 54, 60, 60], { 2: "is-act", 3: "is-cmp", 5: "is-done" }, { max: 100 }), note: "Periodic gentle probe up (<code>1.25x</code>) and drain (<code>0.75x</code>) checks if more bandwidth freed up." },
                    { stage: barsHTML([60, 60, 60, 60, 60, 60], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-done" }, { max: 100 }), note: "<b>Conclusion.</b> BBR keeps throughput near BDP while keeping router queues almost empty — resisting Wi-Fi loss and bufferbloat." },
                ];
            }
            return [
                { stage: barsHTML([10, 20, 0, 0, 0, 0], { 0: "is-act", 1: "is-act" }, { max: 100 }), note: "<b>Slow Start</b>: starts at <code>IW = 10</code> segments and doubles <code>cwnd</code> every RTT." },
                { stage: barsHTML([10, 20, 40, 80, 0, 0], { 2: "is-act", 3: "is-act" }, { max: 100 }), note: "<code>cwnd = 80</code> fills the link AND starts piling packets into the router's buffer." },
                { stage: barsHTML([10, 20, 40, 95, 0, 0], { 3: "is-out" }, { max: 100 }), note: "Router queue overflows at <code>Wmax = 95</code> → packet loss!" },
                { stage: barsHTML([10, 20, 40, 95, 66, 0], { 3: "is-out", 4: "is-cmp" }, { max: 100 }), note: "CUBIC cuts <code>cwnd</code> to <code>0.7 &times; Wmax = 66</code> (RFC 9438, gentler than Reno's <code>0.5x</code>)." },
                { stage: barsHTML([10, 20, 40, 95, 66, 86], { 4: "is-cmp", 5: "is-act" }, { max: 100 }), note: "CUBIC climbs quickly along its concave curve back toward <code>Wmax</code>, then flattens out." },
                { stage: barsHTML([40, 95, 66, 86, 94, 66], { 1: "is-out", 4: "is-done", 5: "is-cmp" }, { max: 100 }), note: "<b>Conclusion.</b> Loss-based CUBIC probes until a queue overflows; pair it with <code>fq_codel</code> AQM so queues stay shallow." },
            ];
        },
    };

    /* 21. HTTP/2 vs HTTP/3 (with options!) */
    VIZ["t21-http2-vs-http3"] = {
        title: "One Lost Packet on Stream 1: HTTP/2 (TCP) vs HTTP/3 (QUIC)",
        legend: [["lg-act", "in transit"], ["lg-out", "lost / stalled"], ["lg-done", "delivered"]],
        options: [
            { value: "h3", label: "HTTP/3 over QUIC (No Cross-Stream HOL)" },
            { value: "h2", label: "HTTP/2 over TCP (TCP HOL Blocking)" },
        ],
        build(opt = "h3") {
            if (opt === "h2") {
                return [
                    { stage: cellsHTML(["S1: HTML", "S2: CSS", "S3: JS", "S4: IMG"], { 0: "is-active", 1: "is-active", 2: "is-active", 3: "is-active" }), note: "HTTP/2 multiplexes 4 streams onto <b>one single TCP byte stream</b>." },
                    { stage: cellsHTML(["S1: LOST!", "S2: arr", "S3: arr", "S4: arr"], { 0: "is-out", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp" }), note: "A single packet belonging to Stream 1 drops on train Wi-Fi; S2, S3, S4 arrive safely at TCP." },
                    { stage: cellsHTML(["S1: wait", "S2: STALLED", "S3: STALLED", "S4: STALLED"], { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out" }), note: "TCP must deliver bytes strictly in order, so the kernel holds S2, S3, and S4 hostage in its receive buffer!" },
                    { stage: cellsHTML(["S1: dupACK", "S2: STALLED", "S3: STALLED", "S4: STALLED"], { 0: "is-active", 1: "is-out", 2: "is-out", 3: "is-out" }), note: "1 RTT wasted waiting for TCP to retransmit the missing S1 segment." },
                    { stage: cellsHTML(["S1: recvd", "S2: release", "S3: release", "S4: release"], { 0: "is-active", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "Retransmitted S1 finally arrives; TCP releases S1–S4 together to the browser." },
                    { stage: cellsHTML(["S1: done", "S2: done", "S3: done", "S4: done"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "<b>Conclusion.</b> HTTP/2 removes HTTP-level HOL blocking, yet a single lost TCP packet still freezes every multiplexed stream." },
                ];
            }
            return [
                { stage: cellsHTML(["S1: HTML", "S2: CSS", "S3: JS", "S4: IMG"], { 0: "is-active", 1: "is-active", 2: "is-active", 3: "is-active" }), note: "HTTP/3 sends 4 independent QUIC streams inside encrypted UDP packets." },
                { stage: cellsHTML(["S1: LOST!", "S2: arr", "S3: arr", "S4: arr"], { 0: "is-out", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "Packet for Stream 1 drops; packets for S2, S3, and S4 arrive cleanly." },
                { stage: cellsHTML(["S1: wait", "S2: DONE", "S3: DONE", "S4: DONE"], { 0: "is-out", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "QUIC delivers S2, S3, and S4 to the browser <b>immediately</b> — zero cross-stream blocking!" },
                { stage: cellsHTML(["S1: resend", "S2: DONE", "S3: DONE", "S4: DONE"], { 0: "is-active", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "Only Stream 1 waits 1 RTT for its lost frame to be retransmitted." },
                { stage: cellsHTML(["S1: recvd", "S2: DONE", "S3: DONE", "S4: DONE"], { 0: "is-cmp", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "Stream 1 recovers cleanly — and if Dora switches Wi-Fi to 5G, QUIC's Connection ID keeps all streams alive." },
                { stage: cellsHTML(["S1: DONE", "S2: DONE", "S3: DONE", "S4: DONE"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "<b>Conclusion.</b> HTTP/3 over QUIC isolates packet loss per stream, merges transport+TLS into 1 RTT, and survives network changes." },
            ];
        },
    };

    /* 22. Real-Time Protocols: SSE vs WebSocket */
    registerScene(
        "t22-ws-sse-flow",
        "WebSocket 101 Upgrade & Bidirectional Full-Duplex Messaging",
        [["lg-act", "sending"], ["lg-cmp", "upgrade"], ["lg-done", "full-duplex"]],
        640, 195,
        {
            cli: { x: 24, y: 72, w: 162, h: 52, label: "Shop Browser", sub: "Client" },
            chan: { x: 246, y: 72, w: 148, h: 52, label: "TCP :443", sub: "Same socket" },
            srv: { x: 454, y: 72, w: 162, h: 52, label: "Repair Server", sub: "/ws/repairs" },
        },
        [["cli", "chan"], ["chan", "srv"], ["srv", "chan"], ["chan", "cli"]],
        [
            [{ cli: "n-act", chan: "n-cmp", "cli->chan": "e-act" }, "Browser sends an HTTP/1.1 <code>GET /ws/repairs</code> with <code>Upgrade: websocket</code>."],
            [{ chan: "n-cmp", srv: "n-act", "chan->srv": "e-act" }, "Server validates <code>Sec-WebSocket-Key</code> and agrees to switch protocols."],
            [{ cli: "n-cmp", srv: "n-done", "srv->chan": "e-done", "chan->cli": "e-done" }, "Server replies <code>HTTP/1.1 101 Switching Protocols</code> — socket leaves HTTP mode forever."],
            [{ cli: "n-done", chan: "n-done", srv: "n-act", "srv->chan": "e-act", "chan->cli": "e-act" }, "Server pushes a 20-byte WebSocket frame: <code>{\"bike\":42,\"status\":\"ready\"}</code> with zero polling."],
            [{ cli: "n-act", chan: "n-done", srv: "n-done", "cli->chan": "e-act", "chan->srv": "e-act" }, "Simultaneously, Bilal sends an update frame back over the exact same full-duplex socket."],
            [{ cli: "n-done", chan: "n-done", srv: "n-done" }, "<b>Conclusion.</b> Use WebSocket for bidirectional channels; pick simpler <b>SSE</b> if only the server pushes events."],
        ]
    );

    /* 23. DNSSEC Chain Validation */
    registerScene(
        "t23-dnssec-chain",
        "DNSSEC Chain-of-Trust Verification from Root Anchor to A Record",
        [["lg-act", "verifying"], ["lg-done", "valid signature"], ["lg-out", "tampered -> SERVFAIL"]],
        640, 200,
        {
            root: { x: 18, y: 74, w: 120, h: 52, label: "Root Anchor", sub: "Trusted key" },
            tld: { x: 180, y: 74, w: 128, h: 52, label: ".example TLD", sub: "DS hash" },
            zone: { x: 350, y: 74, w: 132, h: 52, label: "lanterncycles", sub: "DNSKEY + RRSIG" },
            rec: { x: 520, y: 74, w: 106, h: 52, label: "A Record", sub: "203.0.113.10" },
        },
        [["root", "tld"], ["tld", "zone"], ["zone", "rec"]],
        [
            [{ root: "n-done" }, "Validating resolver starts with the hardcoded <b>Root Trust Anchor</b> public key."],
            [{ root: "n-done", tld: "n-act", "root->tld": "e-act" }, "Root signs the <code>DS</code> hash of <code>.example</code>'s key → TLD key is authentic."],
            [{ root: "n-done", tld: "n-done", zone: "n-act", "root->tld": "e-done", "tld->zone": "e-act" }, "<code>.example</code> holds the <code>DS</code> record hashing Lantern Cycles' <code>DNSKEY</code>."],
            [{ root: "n-done", tld: "n-done", zone: "n-done", rec: "n-act", "zone->rec": "e-act" }, "Resolver checks <code>RRSIG</code> over <code>A 203.0.113.10</code> using the verified <code>DNSKEY</code>."],
            [{ root: "n-done", tld: "n-done", zone: "n-done", rec: "n-out", "zone->rec": "e-act" }, "If a spoofed packet alters the IP to <code>198.51.100.66</code>, the <code>RRSIG</code> math fails → resolver returns <code>SERVFAIL</code>!"],
            [{ root: "n-done", tld: "n-done", zone: "n-done", rec: "n-done", "root->tld": "e-done", "tld->zone": "e-done", "zone->rec": "e-done" }, "<b>Conclusion.</b> Valid signature sets the <code>ad</code> flag; remember DNSSEC proves authenticity while DoH/DoT adds privacy."],
        ]
    );

    /* 24. PKI Certificate Chain Verification */
    registerScene(
        "t24-pki-verify",
        "Browser Verifying Lantern Cycles' X.509 fullchain.pem",
        [["lg-act", "checking"], ["lg-done", "verified"], ["lg-out", "missing -> fail"]],
        640, 195,
        {
            leaf: { x: 20, y: 72, w: 162, h: 52, label: "Leaf Cert", sub: "SAN: www.lantern..." },
            inter: { x: 238, y: 72, w: 162, h: 52, label: "Intermediate CA", sub: "Let's Encrypt E6" },
            root: { x: 456, y: 72, w: 164, h: 52, label: "Root CA Store", sub: "ISRG Root X1" },
        },
        [["leaf", "inter"], ["inter", "root"]],
        [
            [{ leaf: "n-act" }, "Server sends <code>fullchain.pem</code> containing both Leaf and Intermediate certificates."],
            [{ leaf: "n-done" }, "Check 1: Hostname <code>www.lanterncycles.example</code> matches Leaf's <code>SAN</code> and dates are valid."],
            [{ leaf: "n-done", inter: "n-act", "leaf->inter": "e-act" }, "Check 2: Verify Leaf's cryptographic signature using Intermediate CA's public key."],
            [{ leaf: "n-done", inter: "n-done", root: "n-act", "leaf->inter": "e-done", "inter->root": "e-act" }, "Check 3: Verify Intermediate CA's signature using <code>ISRG Root X1</code> from the OS trust store."],
            [{ leaf: "n-done", inter: "n-out", root: "n-idle" }, "What if nginx sent <code>cert.pem</code> only? Without the Intermediate, <code>curl</code> and mobile apps break the chain!"],
            [{ leaf: "n-done", inter: "n-done", root: "n-done", "leaf->inter": "e-done", "inter->root": "e-done" }, "<b>Conclusion.</b> Complete chain + valid SAN + CT log proof + ACME auto-renewal keep HTTPS green year-round."],
        ]
    );

    /* 25. CDN & L7 Load Balancer */
    registerScene(
        "t25-cdn-lb-flow",
        "CDN Edge Cache Hit vs Miss Through an L7 Load Balancer",
        [["lg-act", "request"], ["lg-done", "healthy / hit"], ["lg-out", "unhealthy drained"]],
        640, 210,
        {
            dora: { x: 16, y: 80, w: 102, h: 48, label: "Dora", sub: "Browser" },
            cdn: { x: 158, y: 80, w: 124, h: 48, label: "CDN PoP", sub: "Anycast 12ms" },
            lb: { x: 322, y: 80, w: 124, h: 48, label: "L7 Proxy", sub: "nginx" },
            a1: { x: 492, y: 18, w: 130, h: 46, label: "app-1", sub: "/healthz 200" },
            a2: { x: 492, y: 82, w: 130, h: 46, label: "app-2", sub: "/healthz 200" },
            a3: { x: 492, y: 146, w: 130, h: 46, label: "app-3", sub: "CRASHED" },
        },
        [["dora", "cdn"], ["cdn", "lb"], ["lb", "a1"], ["lb", "a2"], ["lb", "a3"]],
        [
            [{ dora: "n-act", cdn: "n-act", "dora->cdn": "e-act" }, "Dora requests <code>/logo.svg</code> → Anycast CDN PoP terminates TLS 12 ms away."],
            [{ dora: "n-done", cdn: "n-done", "dora->cdn": "e-done" }, "<b>Cache HIT!</b> CDN serves <code>/logo.svg</code> directly from edge RAM; origin sees zero traffic."],
            [{ dora: "n-act", cdn: "n-cmp", lb: "n-act", "dora->cdn": "e-act", "cdn->lb": "e-act" }, "Next, Dora submits <code>POST /bookings</code> (uncacheable) → CDN forwards to L7 Load Balancer."],
            [{ lb: "n-cmp", a1: "n-done", a2: "n-done", a3: "n-out" }, "LB health checks already marked <code>app-3</code> failed and drained it out of rotation."],
            [{ lb: "n-done", a1: "n-act", a2: "n-done", a3: "n-out", "lb->a1": "e-act" }, "L7 proxy adds <code>X-Forwarded-For</code> and routes the booking to healthy <code>app-1</code>."],
            [{ dora: "n-done", cdn: "n-done", lb: "n-done", a1: "n-done", a2: "n-done", a3: "n-out" }, "<b>Conclusion.</b> CDNs eliminate latency on cacheable assets while L7 health checks hide backend crashes from users."],
        ]
    );

    /* 26. SYN Flood & SYN Cookies */
    registerScene(
        "t26-syn-flood-cookies",
        "Surviving a TCP SYN Flood Using Stateless Linux SYN Cookies",
        [["lg-out", "spoofed flood"], ["lg-act", "cookie math"], ["lg-done", "legit client"]],
        640, 205,
        {
            bot: { x: 18, y: 20, w: 146, h: 48, label: "Botnet (100k/s)", sub: "Spoofed SYNs" },
            dora: { x: 18, y: 134, w: 146, h: 48, label: "Dora (Real)", sub: "Normal TCP" },
            srv: { x: 248, y: 76, w: 158, h: 52, label: "Linux Kernel", sub: "tcp_syncookies=1" },
            q: { x: 472, y: 76, w: 148, h: 52, label: "Accept Queue", sub: "Protected RAM" },
        },
        [["bot", "srv"], ["dora", "srv"], ["srv", "dora"], ["srv", "q"]],
        [
            [{ bot: "n-out", srv: "n-cmp", "bot->srv": "e-act" }, "Botnet blasts 100,000 spoofed <code>SYN</code> packets/s and never sends the final <code>ACK</code>."],
            [{ bot: "n-out", srv: "n-act" }, "SYN backlog fills — Linux automatically switches to stateless <b>SYN cookies</b> (allocating zero RAM per SYN!)."],
            [{ bot: "n-out", srv: "n-done" }, "Spoofed attackers never receive or reply to the cookie <code>SYN-ACK</code>; server memory stays completely flat."],
            [{ dora: "n-act", srv: "n-act", "dora->srv": "e-act" }, "Real customer Dora sends a normal <code>SYN</code>; kernel encodes handshake metadata into the <code>SYN-ACK</code> seq cookie."],
            [{ dora: "n-done", srv: "n-cmp", "srv->dora": "e-done", "dora->srv": "e-done" }, "Dora replies <code>ACK (ack = cookie + 1)</code>; kernel cryptographically verifies the cookie."],
            [{ bot: "n-out", dora: "n-done", srv: "n-done", q: "n-done", "srv->q": "e-done" }, "<b>Conclusion.</b> Kernel allocates a real socket for Dora and passes it to nginx while the SYN flood drops harmlessly."],
        ]
    );

    /* 27. Kubernetes Service & CNI Routing */
    registerScene(
        "t27-k8s-service-route",
        "Kubernetes Pod-to-Service Routing via ClusterIP & eBPF / kube-proxy",
        [["lg-act", "packet path"], ["lg-cmp", "DNAT / eBPF"], ["lg-done", "pod reached"]],
        640, 205,
        {
            fe: { x: 16, y: 76, w: 120, h: 52, label: "Frontend Pod", sub: "10.244.1.5" },
            dns: { x: 174, y: 16, w: 132, h: 44, label: "CoreDNS", sub: "bikes-api -> VIP" },
            svc: { x: 174, y: 80, w: 132, h: 48, label: "Service VIP", sub: "10.96.0.42:80" },
            cni: { x: 344, y: 80, w: 124, h: 48, label: "CNI / eBPF", sub: "Node 1 -> Node 2" },
            p1: { x: 504, y: 26, w: 120, h: 46, label: "API Pod 1", sub: "10.244.2.11:8080" },
            p2: { x: 504, y: 130, w: 120, h: 46, label: "API Pod 2", sub: "10.244.3.18:8080" },
        },
        [["fe", "dns"], ["fe", "svc"], ["svc", "cni"], ["cni", "p1"], ["cni", "p2"]],
        [
            [{ fe: "n-act", dns: "n-cmp", "fe->dns": "e-act" }, "Frontend Pod calls <code>http://bikes-api</code>; CoreDNS returns stable Service VIP <code>10.96.0.42</code>."],
            [{ fe: "n-done", dns: "n-done", svc: "n-act", "fe->svc": "e-act" }, "Packet leaves Frontend's network namespace via its <code>veth</code> pair toward <code>10.96.0.42:80</code>."],
            [{ svc: "n-cmp", cni: "n-act", "svc->cni": "e-act" }, "<code>kube-proxy</code> / eBPF intercepts the VIP and DNATs destination to healthy backend <code>10.244.2.11:8080</code>."],
            [{ cni: "n-done", p1: "n-act", "cni->p1": "e-act" }, "CNI routes the packet directly across nodes to Node 2's <code>veth</code> without double-NAT."],
            [{ p1: "n-done", p2: "n-idle" }, "Even if API Pod 1 restarts with a brand-new IP tomorrow, the Service VIP updates endpoints automatically."],
            [{ fe: "n-done", svc: "n-done", cni: "n-done", p1: "n-done", "fe->svc": "e-done", "svc->cni": "e-done", "cni->p1": "e-done" }, "<b>Conclusion.</b> Services decouple stable DNS/VIP names from ephemeral Pod IPs; lock down east-west traffic with NetworkPolicies."],
        ]
    );

    /* 28. Packet Forensics: Network vs App Delay */
    VIZ["t28-packet-forensics"] = {
        title: "Reading tcpdump Timestamps: Proving the Network Is Innocent",
        legend: [["lg-act", "wire event"], ["lg-out", "4.8s app think"], ["lg-done", "verdict"]],
        build() {
            const rows = (stMap) => stackHTML(
                rowHTML("t=0.00s", [{ t: "[S] SYN -> :443", c: stMap[0] || "" }]),
                rowHTML("t=0.02s", [{ t: "[S.] SYN-ACK (RTT 24 ms)", c: stMap[1] || "" }]),
                rowHTML("t=0.05s", [{ t: "[P.] GET /search -> ACK 0.05s", c: stMap[2] || "" }]),
                rowHTML("t=4.85s", [{ t: "[P.] HTTP 200 OK (4.80s later!)", c: stMap[3] || "" }])
            );
            return [
                { stage: rows({ 0: "is-act" }), note: "<code>t = 0.00s</code>: Client sends TCP <code>[S]</code> to <code>203.0.113.10:443</code>." },
                { stage: rows({ 0: "is-done", 1: "is-act" }), note: "<code>t = 0.024s</code>: Server returns <code>[S.]</code> in <code>24 ms</code> — network latency is completely healthy." },
                { stage: rows({ 0: "is-done", 1: "is-done", 2: "is-act" }), note: "<code>t = 0.05s</code>: Request arrives at server and kernel sends TCP <code>[.]</code> ACK immediately (0 retransmissions)." },
                { stage: rows({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-out" }), note: "<code>t = 0.05s -> 4.85s</code>: Complete silence for <b>4.80 seconds</b> while the backend app runs an unindexed query!" },
                { stage: rows({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-cmp" }), note: "<code>t = 4.85s</code>: Backend finally writes <code>200 OK</code>; client receives it 12 ms later." },
                { stage: rows({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }), note: "<b>Conclusion.</b> <code>tcpdump</code> timestamps prove the network cost 24 ms while the backend app cost 4,800 ms." },
            ];
        },
    };

    /* 29. Capacity & SPOF Elimination */
    registerScene(
        "t29-spof-failover",
        "N+1 Fleet Sizing: Surviving a Server Crash at 600 req/s Peak Load",
        [["lg-act", "shifting load"], ["lg-done", "within 250 cap"], ["lg-out", "crashed node"]],
        640, 200,
        {
            lb: { x: 18, y: 74, w: 124, h: 52, label: "Load Balancer", sub: "600 req/s peak" },
            n1: { x: 226, y: 12, w: 158, h: 40, label: "Server 1 (cap 250)", sub: "150 -> 200 req/s" },
            n2: { x: 226, y: 60, w: 158, h: 40, label: "Server 2 (cap 250)", sub: "150 -> 200 req/s" },
            n3: { x: 226, y: 108, w: 158, h: 40, label: "Server 3 (cap 250)", sub: "150 -> 200 req/s" },
            n4: { x: 226, y: 154, w: 158, h: 40, label: "Server 4 (N+1)", sub: "150 -> DOWN" },
            sla: { x: 460, y: 74, w: 160, h: 52, label: "99.99% Target", sub: "4.32 min/mo max" },
        },
        [["lb", "n1"], ["lb", "n2"], ["lb", "n3"], ["lb", "n4"], ["n1", "sla"], ["n2", "sla"], ["n3", "sla"]],
        [
            [{ lb: "n-act", n1: "n-done", n2: "n-done", n3: "n-done", n4: "n-done", "lb->n1": "e-done", "lb->n2": "e-done", "lb->n3": "e-done", "lb->n4": "e-done" }, "Normal peak (600 req/s): 4 servers (<code>3 + 1</code> spare) handle <code>150 req/s</code> each (60% utilised)."],
            [{ lb: "n-cmp", n1: "n-done", n2: "n-done", n3: "n-done", n4: "n-out" }, "Server 4 suffers a hardware crash right in the middle of Lantern Cycles' sale!"],
            [{ lb: "n-act", n1: "n-act", n2: "n-act", n3: "n-act", n4: "n-out", "lb->n1": "e-act", "lb->n2": "e-act", "lb->n3": "e-act" }, "Health check removes Server 4 and redistributes <code>600 / 3 = 200 req/s</code> to each surviving server."],
            [{ lb: "n-done", n1: "n-done", n2: "n-done", n3: "n-done", n4: "n-out", "n1->sla": "e-done", "n2->sla": "e-done", "n3->sla": "e-done" }, "<code>200 req/s &lt; 250 req/s</code> capacity — zero dropped requests, zero overload!"],
            [{ lb: "n-done", n1: "n-cmp", n2: "n-cmp", n3: "n-cmp", n4: "n-out", sla: "n-act" }, "With only <code>N = 3</code> servers (no spare), losing one would push <code>300 req/s</code> onto each survivor → cascading collapse."],
            [{ lb: "n-done", n1: "n-done", n2: "n-done", n3: "n-done", n4: "n-out", sla: "n-done" }, "<b>Conclusion.</b> Always provision <code>N + 1</code> capacity across independent failure domains to hit 99.9%–99.99% availability."],
        ]
    );
});
